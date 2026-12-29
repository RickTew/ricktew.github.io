// ricktew.com contact form. The server half of the mailbox on
// /aininja/ (kata: ~/Dev/digitaldojo/packs/mailbox.md): the site shows a form, this
// holds the address.
//
// Why a server exists at all for a static GitHub Pages site: the whole
// point of the form is that the destination address appears NOWHERE the
// browser can read it. A click-to-mail link, or an address printed as text,
// is handed to every harvester that crawls the page. The destination lives
// in a function secret and only here.
//
// One action, one function:
//   POST {name, email, subject, message, website, elapsedMs, source, sku?,
//         adCampaign?, adClick?} -> {ok:true}
//
// It ALWAYS answers {ok:true}. A dropped submission looks exactly like an
// accepted one, because telling a bot which check tripped is telling its
// operator how to fix it by morning. Every drop is written to the log
// instead, so a real person eaten by the spam heuristics is recoverable
// rather than invisible. Read the drops with:
//
//   select timestamp, event_message from function_logs
//   where event_message like '%ricktew-contact drop%'
//
// (Supabase dashboard -> Edge Functions -> ricktew-contact -> Logs.)
// Supabase keeps these logs 7 days on Pro, so a drop not read within the
// week is gone: read it weekly, never on a calendar longer than that.
//
// Secrets required. Set them with:
//   supabase secrets set --project-ref <ref> CONTACT_TO=... CONTACT_FROM=...
//
//   RESEND_API_KEY   the sending key, restricted to the site's own domain
//   CONTACT_TO       where mail lands: the Ninja Agent's mailbox
//   CONTACT_FROM     a verified no-reply sender on the site's own domain
//
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by the runtime;
// the send cap below uses them to count messages in the gate table.
//
// NONE of those three values is written down in this repo, which is PUBLIC
// and is served by GitHub Pages. Naming the destination in a comment here
// would hand it to exactly the harvesters this whole pattern exists to
// starve, and it would do it in a file anyone can fetch. If you need to know
// what they are set to, read them from the project, not from the source.
// With any of them unset the form STILL confirms to the visitor and the
// whole message is written to the log, because a contact form that shows a
// red error to a paying customer is worse than one that quietly queues.
//
// Where the mail goes: CONTACT_TO is the Ninja Agent's mailbox, which
// TEWBEDO's inbound webhook files as a ticket for that agent (support-agent,
// draft-first). TEWBEDO takes the ticket contact from Reply-To when the
// From is one of our own domains, which is exactly this case, so the
// agent's reply reaches the visitor and not this machine.

// The nonsense check is the kit's file, copied in verbatim from
// ~/Dev/digitaldojo/kits/mailbox/gauntlet.ts. Fix it THERE and re-copy;
// a local edit here is how this install drifted one point too shy in the
// first place and let four probe bots through in one night (12 Sep 2026).
import { gauntletScore } from './gauntlet.ts';

const ALLOWED_ORIGINS = [
  'https://ricktew.com',
  'https://www.ricktew.com',
  // the AI Ninja pages moved to tewbedo.com (Rick, 29 Oct 2026: TEWBEDO takes aininja)
  'https://tewbedo.com',
  'https://www.tewbedo.com',
  // the GNS page moved to NerdHostel keeps its "Send it to Rick" box (Rick's click, 23 Oct 2026)
  'https://www.nerdhostel.com',
  'https://nerdhostel.com',
  // the course page moves to martialartcamp.com/camps/ninja with its three mails unchanged (Rick's picks in the
  // martialartcamp.com chat, 31 Oct 2026, after the /hininja/ hand-over)
  'https://martialartcamp.com',
  'https://www.martialartcamp.com',
  'http://localhost:8080',
  'http://127.0.0.1:8080',
  'http://localhost:5500',
  'http://127.0.0.1:5500',
  'http://localhost:3000',
];

/** The subject list the form offers. Anything else is coerced to Other, so
 *  the mail subject line can never carry attacker-chosen text. */
const SUBJECTS: Record<string, string> = {
  hours: 'Hours back: the inbox, the bookings, the admin',
  build: 'Build me something',
  dojo: 'Your Dojo or R2 Managed Hosting',
  slot: 'A mailbox or an answer box like this',
  hininja: 'The HI Ninja side',
  paid: 'Paid by PromptPay',
  site: 'A Bangkok site find',
  samui: 'A Samui Roadmap question',
  course: 'A Ninja Course request',
  plan: 'An HI Ninja training plan',
  other: 'Something else',
};

/** A training plan from the Ninja Menu on /hininja/ (25 Oct 2026, Rick: "the goal is
 *  to get them to fill in the quiz and be led to the CTA purchase booking asap ... we
 *  need to keep track of it"). The visitor picks what they want to learn, the page
 *  posts subject "plan" with the picks in the message, then sends them on to the
 *  checkout. The mail reads "HI Ninja plan: <name>" and is marked Auto-Submitted with
 *  X-HI-Plan, so the Ninja Agent does not answer it while they are paying; Rick builds
 *  the Sensei Seminar from it and replies by hand. */
const PLAN_VIA = 'the Ninja Menu on the course page'; // was ricktew.com/hininja/; the menu lives on martialartcamp.com/camps/ninja too until the forward (31 Oct 2026)

/** A place found for NinjaGym Bangkok (24 Oct 2026, Rick: "if we find information
 *  about a place can we have a section to put it in"; his pick "A box to type a find
 *  in"). The box on /partners/locations/ posts subject "site". The mail reads
 *  "Bangkok site find: <place>" and is marked Auto-Submitted with X-Site-Find, so the
 *  Ninja Agent does not answer it; TEWBEDO checks the find and sends it on.
 *  Rick, the same evening: "we do not need your name and email just ask about the
 *  location": a site find carries the place in "name" and no email (no Reply-To). */
const SITE_VIA = 'the location search on ricktew.com/partners/locations/';

/** A question from the Samui Roadmap (12 Dec 2026, Rick: "we should create an agent or
 *  have Kuno available to ask questions (it goes to email in tewbedo)"). The private page
 *  at /partners/samui/ posts subject "samui". The mail reads "Samui Roadmap: <name>", with
 *  Reply-To the sender, and is marked Auto-Submitted with X-Samui-Roadmap, so the Ninja
 *  Agent does not draft an answer to a business deal; Rick answers it himself. */
/** Reserve a spot on the Ninja Course section of the home page (29 Dec 2026): live-in, a private group or a
 *  school, talked through before anything is paid. The mail reads "Ninja Course Request: <name>", the words
 *  TEWBEDO sorts the camp page's requests on, with Reply-To the sender. Auto-Submitted with X-Ninja-Course,
 *  so the Ninja Agent does not promise a bed or a date; Rick answers it himself. */
const COURSE_VIA = 'Reserve a spot on ricktew.com/ninja';
const SAMUI_VIA = 'the Samui Roadmap page on ricktew.com/partners/samui/';
/** Rick's own mailbox, not the Ninja Agent's (14 Dec 2026, Rick's pick "Send it to hi@ricktew.com"):
 *  TEWBEDO replies from the address a mail arrived on, and aininja@ signs as "The Ninja Agent",
 *  so his own answers to the family went out under the agent's name. */
const SAMUI_TO = 'hi@ricktew.com';

/** The PromptPay Paid press (17 Oct 2026, Rick: "I am allowing our promptpay
 *  option for those living in thailand to buy our services"; the Dojo's kit,
 *  kits/promptpay/). The card pages /aininja/shop/promptpay/ and
 *  /hininja/promptpay/ post subject "paid" with one of these SKUs, and the
 *  mail's subject reads "Paid PromptPay <SKU>: <name>" so it sorts as a
 *  payment to check at the bank, not a question. Fixed list, same reason as
 *  SUBJECTS: a "paid" with any other SKU is an ordinary "Something else".
 *  The SKUs and their baht prices live in /assets/promptpay.js; a new one
 *  goes in both. */
const PAID_SKUS = ['AIN-MAMAMIA', 'AIN-SPA-BOOKING', 'HIN-GNS-2W'];

/** Where the visitor came from, carried by ?src=<key> on the link they
 *  clicked (play zero, item 3: a source on the record a message creates,
 *  so conversations can be counted by channel from the mails alone). Fixed
 *  list, same reason as SUBJECTS; anything else is "direct". */
const SOURCES: Record<string, string> = {
  client: 'A client note',
  note: 'A personal note',
  gym: 'The gym floor',
  linkedin: 'LinkedIn',
  group: 'A Koh Samui group',
  referral: 'A referral',
  x: 'X',
  facebook: 'Facebook',
  instagram: 'Instagram',
  youtube: 'YouTube',
  contra: 'Contra',
  gns: 'The GNS page',
  // NerdHostel links its guests to the HI Ninja page (Rick, 25 Oct 2026: "we parnter with nerdhostel ... and nerdhostel does it back the same to us but for the training")
  nerdhostel: 'NerdHostel',
  gads: 'Google Ads',
  direct: 'Direct, no source on the link',
};

/** An ad click (the HI Ninja ads land on /gns/; Rick's pick 21 Oct 2026,
 *  "Count on our side", no Google tag). With source "gads" the page posts the
 *  campaign id (cid={campaignid} in the ad's final URL suffix) and Google's
 *  click id as "gclid:<id>" (or gbraid / wbraid). Both are held to a fixed
 *  shape, kept only with source "gads", and written into the mail as a line
 *  plus X-Ad-Campaign and X-Ad-Click, which TEWBEDO reads to report the lead
 *  back to the ad account. Anything off the shape is left out, never an error. */
const AD_CAMPAIGN = /^[0-9]{1,20}$/;
const AD_CLICK = /^(gclid|gbraid|wbraid):[A-Za-z0-9_-]{1,190}$/;

const MAX = { name: 100, email: 200, message: 5000 };

/** How soon after the form appears a submission is assumed to be a machine.
 *  Nobody reads four fields and types a message in under three seconds. */
const MIN_FILL_MS = 3000;

function corsHeaders(origin: string | null) {
  const allowed = origin && ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
  };
}

function json(body: unknown, status: number, origin: string | null) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(origin), 'Content-Type': 'application/json' },
  });
}

/** The visitor's text is a stranger's document going into a mail Rick opens.
 *  Raw, it lets anyone on the internet write markup, links and hidden text
 *  into a message that arrives looking like it came from the business.
 *  Every visitor-supplied character passes through here at the point of use. */
function esc(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Mail headers are line-based, so a newline in a header value is an
 *  injection point. Nothing interpolated into From/Reply-To/Subject keeps
 *  its line breaks. */
function oneLine(s: string, limit: number) {
  return s.replace(/[\r\n]+/g, ' ').trim().slice(0, limit);
}

function looksLikeEmail(s: string) {
  return /^[^\s@,;:<>"']+@[^\s@,;:<>"']+\.[^\s@,;:<>"']{2,}$/.test(s);
}


/** One line per dropped or unsent message, holding the whole thing, so a
 *  real person the gauntlet ate can still be answered. Cut at 20,000
 *  characters like the Intake's: a real message (5,000 at most) always fits,
 *  and an oversized body cannot write itself into the log whole. */
function logDrop(reason: string, fields: Record<string, unknown>) {
  console.log('ricktew-contact drop', JSON.stringify({ reason, ...fields }).slice(0, 20000));
}

// ---- The send cap (16 Oct 2026; atomic since 27 Oct 2026, the Dojo's second pass) ----
// Every accepted question draws the Ninja Agent's reply to the address typed,
// so a script that got past the gauntlet could aim our own mail at any inbox.
// The counts live in the Intake's gate table, one row per accepted message, a
// hashed visitor and the time. Never the raw IP: the hash is keyed with the
// service key, so the table cannot be turned back into addresses.
//
// One call to the database function aininja_gate_hit counts and records the
// row inside one transaction, under a lock per door, so a parallel burst
// counts itself. (Until 27 Oct the count and the insert were separate calls,
// and every request in a burst read the count from before the burst.)
//
// Two doors:
//   'mailbox'  questions, which the Ninja Agent answers. Five an hour per
//              visitor. The first hundred of the day go as usual; from the
//              hundred and first to the three hundredth the mail still reaches
//              Rick, marked Auto-Submitted, so the Ninja Agent sends nothing to
//              the typed address and filling the day no longer silences a real
//              message. Past three hundred, a drop.
//   'notice'   paid, plan and site, which are marked Auto-Submitted anyway and
//              never draw a reply. Ten an hour per visitor, three hundred a
//              day, counted apart, so a flood of questions never silences a
//              Paid press.
// If the gate cannot be read the message is dropped like an acceptance, the
// whole of it in the log: an unreadable count fails closed (the kata's rule).
const CAPS = {
  mailbox: { perVisitorHour: 5, replyDay: 100, perDay: 300 },
  notice: { perVisitorHour: 10, replyDay: 0, perDay: 300 },
};
const NOTICES = ['paid', 'plan', 'site', 'samui', 'course'];
const HELD_LINE = 'More than 100 messages came in today, so the Ninja Agent did not answer this one. Answer it by hand if it is real.';
// A question with a link in it is held for a person too (3 Nov 2026, the Digital Dojo's
// note carried by TEWBEDO: the kit's gauntlet now counts links on every message, and its
// INSTALL step 6 holds a message whose tells include `link` wherever a stranger's words go
// on to a desk that answers by itself, as this mailbox's do). Before that, a message of 120
// characters or more was never scored for links, so a long, link-filled, phishing-shaped
// message reached the Ninja Agent like any other. It still reaches Rick, whole; only the
// automatic answer waits for him.
const HELD_LINK_LINE = 'It has a link in it, so the Ninja Agent did not answer it. Answer it by hand if it is real.';
const heldLine = (why: 'day' | 'link') => (why === 'link' ? HELD_LINK_LINE : HELD_LINE);

function sb() {
  const url = Deno.env.get('SUPABASE_URL');
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) throw new Error('gate_not_configured');
  return { url: url.replace(/\/$/, ''), headers: { Authorization: `Bearer ${key}`, apikey: key } };
}
async function visitorHash(req: Request) {
  const ip = (req.headers.get('cf-connecting-ip') || req.headers.get('x-real-ip') ||
    (req.headers.get('x-forwarded-for') || '').split(',')[0] || '').trim() || 'unknown';
  const pepper = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || 'ricktew-contact';
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${pepper}|${ip}`));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}
async function passCap(door: 'mailbox' | 'notice', visitor: string): Promise<'ok' | 'held' | 'visitor' | 'day'> {
  const s = sb();
  const c = CAPS[door];
  const res = await fetch(`${s.url}/rest/v1/rpc/aininja_gate_hit`, {
    method: 'POST', headers: { ...s.headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      p_door: door, p_ip_hash: visitor, p_intake: '', p_hour: c.perVisitorHour,
      p_sheet: 0, p_soft_day: c.replyDay, p_day: c.perDay, p_bucket_bytes: 0,
    }),
  });
  if (!res.ok) throw new Error(`gate ${res.status}`);
  const answer = await res.json();
  if (answer === 'ok' || answer === 'held' || answer === 'visitor' || answer === 'day') return answer;
  throw new Error(`gate answer ${String(answer).slice(0, 40)}`);
}

/** "campaign 123, gclid Cj0..." for the mail; "0" is a click whose link had no cid. */
function adLine(f: { adCampaign: string; adClick: string }) {
  return `campaign ${f.adCampaign === '0' ? 'not on the link' : f.adCampaign}, ` +
    (f.adClick ? f.adClick.replace(':', ' ') : 'no click id');
}

// The AI Ninja pages moved to tewbedo.com (TEWBEDO, 29 Oct 2026, Rick's pick "new
// address, old keeps working"): a letter from there goes to its own mailbox and
// leaves from the same no-reply name on tewbedo.com. Every other origin is unchanged.
const TEWBEDO_ORIGINS = ['https://tewbedo.com', 'https://www.tewbedo.com'];
function mailRoute(origin: string | null, to?: string, from?: string) {
  if (!origin || !TEWBEDO_ORIGINS.includes(origin) || !to || !from) return { to, from, tewbedo: false };
  return { to: 'aininja@tewbedo.com', from: from.replace(/@ricktew\.com(>?)\s*$/i, '@tewbedo.com$1'), tewbedo: true };
}

async function sendMail(f: {
  name: string; email: string; subjectLabel: string; message: string; sourceLabel: string; sku: string;
  adCampaign: string; adClick: string; site: boolean; plan: boolean; samui: boolean; course: boolean; held: '' | 'day' | 'link'; origin: string | null;
}) {
  const key = Deno.env.get('RESEND_API_KEY');
  const route = mailRoute(f.origin, Deno.env.get('CONTACT_TO'), Deno.env.get('CONTACT_FROM'));
  const { from, tewbedo } = route;
  const to = f.samui || f.course ? SAMUI_TO : route.to;
  if (!key || !to || !from) throw new Error('mail_not_configured');

  const via = f.sku ? 'the PromptPay card on ricktew.com' : f.site ? SITE_VIA : f.plan ? PLAN_VIA : f.samui ? SAMUI_VIA : f.course ? COURSE_VIA : tewbedo ? 'the mailbox on tewbedo.com/aininja/' : 'the mailbox on ricktew.com/aininja/';
  const row = (label: string, value: string) =>
    `<tr><td style="padding:4px 12px 4px 0;color:#666;vertical-align:top">${label}</td>` +
    `<td style="padding:4px 0">${value}</td></tr>`;

  // esc() on every visitor-supplied value, at the point of use.
  //
  // Deliberately NO click-to-mail link on the visitor's address. The kata's
  // href wall exists because two installs markup-escaped the text copy and
  // left the href copy free to pre-fill the owner's compose window. Rick
  // answers from the TEWBEDO inbox, not from a mail client, so the link has
  // no job here and the whole class of bug is removed rather than handled.
  const html =
    `<table style="font-family:system-ui,sans-serif;font-size:14px">` +
    row(f.site ? 'Place' : 'From', esc(f.name)) +
    (f.email ? row('Email', esc(f.email)) : '') +
    row('About', esc(f.subjectLabel)) +
    row('Via', via) +
    row('Source', esc(f.sourceLabel)) +
    (f.adCampaign ? row('Ad', esc(adLine(f))) : '') +
    (f.held ? row('Held', heldLine(f.held)) : '') +
    `</table>` +
    `<hr style="border:none;border-top:1px solid #ddd;margin:16px 0">` +
    `<div style="font-family:system-ui,sans-serif;font-size:15px;white-space:pre-wrap">` +
    esc(f.message) +
    `</div>`;

  const text =
    `${f.site ? 'Place' : 'From'}: ${f.name}\n${f.email ? `Email: ${f.email}\n` : ''}About: ${f.subjectLabel}\n` +
    `Via: ${via}\nSource: ${f.sourceLabel}\n` +
    (f.adCampaign ? `Ad: ${adLine(f)}\n` : '') + (f.held ? `Held: ${heldLine(f.held)}\n` : '') + `\n${f.message}\n`;

  // An ad lead is a real question, so it is NOT marked Auto-Submitted: the
  // Ninja Agent answers it like any other. The X-Ad headers only label it.
  // A held question (past the day's hundred, or with a link in it) IS marked, so the Ninja Agent
  // sends nothing to the typed address; TEWBEDO's guard skips any mail
  // carrying Auto-Submitted, and the thread waits for Rick.
  const headers: Record<string, string> = {
    ...(f.sku ? { 'Auto-Submitted': 'auto-generated', 'X-PromptPay-Sku': f.sku } : {}),
    ...(f.site ? { 'Auto-Submitted': 'auto-generated', 'X-Site-Find': 'bangkok' } : {}),
    ...(f.plan ? { 'Auto-Submitted': 'auto-generated', 'X-HI-Plan': 'hininja' } : {}),
    ...(f.samui ? { 'Auto-Submitted': 'auto-generated', 'X-Samui-Roadmap': 'question' } : {}),
    ...(f.course ? { 'Auto-Submitted': 'auto-generated', 'X-Ninja-Course': 'request' } : {}),
    ...(f.held ? { 'Auto-Submitted': 'auto-generated', 'X-Mailbox-Held': f.held } : {}),
    ...(f.adCampaign ? { 'X-Ad-Campaign': f.adCampaign } : {}),
    ...(f.adClick ? { 'X-Ad-Click': f.adClick } : {}),
  };

  // The subject label comes from a fixed list, so it can never carry
  // attacker-chosen text. The NAME can, and the subject is the one place
  // visitor text is never escaped at a point of use: a header is not markup,
  // and whatever files this mail renders that string again somewhere else.
  // Strip anything markup-shaped from the subject copy only; the body keeps
  // the full name, escaped.
  const subjectName = f.name.replace(/[<>&"'`]/g, ' ').replace(/\s+/g, ' ').trim() || 'no name';

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from,
      to: [to],
      // Reply-to is the visitor. TEWBEDO reads this to set the ticket
      // contact, so The Ninja Agent's reply reaches the person who wrote in.
      ...(f.email ? { reply_to: oneLine(f.email, MAX.email) } : {}),
      subject: oneLine(f.sku ? `Paid PromptPay ${f.sku}: ${subjectName}` : f.site ? `Bangkok site find: ${subjectName}` : f.plan ? `HI Ninja plan: ${subjectName}` : f.samui ? `Samui Roadmap: ${subjectName}` : f.course ? `Ninja Course Request: ${subjectName}` : `AI Ninja ${f.subjectLabel}: ${subjectName}`, 180),
      html,
      text,
      // A Paid notice is for Rick to check at the bank, not for the Ninja
      // Agent to answer: Auto-Submitted is the standard "do not auto-reply"
      // mark (RFC 3834), the one the Intake's mail carries, which TEWBEDO's
      // auto-reply guard already treats as "do not answer"; the subject's
      // "Paid PromptPay" prefix is its second signal.
      ...(Object.keys(headers).length ? { headers } : {}),
    }),
  });
  if (!res.ok) {
    throw new Error(`resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
  }
}

Deno.serve(async (req) => {
  const origin = req.headers.get('origin');
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders(origin) });
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405, origin);
  if (origin && !ALLOWED_ORIGINS.includes(origin)) {
    return json({ error: 'forbidden_origin' }, 403, origin);
  }

  let p: Record<string, unknown>;
  try {
    p = await req.json();
  } catch {
    return json({ error: 'bad_request' }, 400, origin);
  }

  // No Origin header at all: not a browser. Every browser sends Origin on a
  // cross-site JSON POST, and the page (including its in-page agent tool) is
  // this endpoint's only legitimate caller. A script replaying the POST does
  // not send one unless its operator thought to. Found 12 Sep 2026: 221
  // POSTs in a day against 10 preflights, from a German residential proxy
  // pool rotating browsers from 2002 to 2012 in the user agent. Answered as
  // an acceptance and logged, like every other drop, so the day the operator
  // adds the header shows up in the log and nowhere else.
  if (!origin) {
    logDrop('no_origin', {
      name: typeof p.name === 'string' ? p.name : '',
      email: typeof p.email === 'string' ? p.email : '',
      message: typeof p.message === 'string' ? p.message : '',
    });
    return json({ ok: true }, 200, origin);
  }

  const str = (v: unknown) => (typeof v === 'string' ? v : '');
  const name = str(p.name).trim();
  const emailIn = str(p.email).trim();
  const sku = PAID_SKUS.includes(str(p.sku)) ? str(p.sku) : '';
  const subjectKey = SUBJECTS[str(p.subject)] && (str(p.subject) !== 'paid' || sku) ? str(p.subject) : 'other';
  const subjectLabel = SUBJECTS[subjectKey];
  const paidSku = subjectKey === 'paid' ? sku : '';
  const isSite = subjectKey === 'site';
  const email = emailIn;
  const sourceKey = SOURCES[str(p.source)] ? str(p.source) : 'direct';
  const sourceLabel = SOURCES[sourceKey];
  const adCampaign = sourceKey === 'gads' && AD_CAMPAIGN.test(str(p.adCampaign)) ? str(p.adCampaign) : '';
  const adClick = adCampaign && AD_CLICK.test(str(p.adClick)) ? str(p.adClick) : '';
  const message = str(p.message).trim();
  const trap = str(p.website).trim();
  const elapsedMs = typeof p.elapsedMs === 'number' ? p.elapsedMs : -1;

  const seen = { name, email, subject: subjectKey, source: sourceKey, message, ...(paidSku ? { sku: paidSku } : {}),
    ...(adCampaign ? { adCampaign } : {}), ...(adClick ? { adClick } : {}) };

  // Browser validation is a courtesy to humans; the endpoint is what is
  // actually exposed, so required is re-checked here.
  if (!name || (!email && !isSite) || !message) {
    logDrop('missing_required', seen);
    return json({ ok: true }, 200, origin);
  }
  if (email && !looksLikeEmail(email)) {
    logDrop('bad_email', seen);
    return json({ ok: true }, 200, origin);
  }
  if (name.length > MAX.name || email.length > MAX.email || message.length > MAX.message) {
    logDrop('too_long', seen);
    return json({ ok: true }, 200, origin);
  }

  // The gauntlet, three cheap checks, no puzzle for a real visitor to solve.
  if (trap) {
    logDrop('trap_field', { ...seen, trap });
    return json({ ok: true }, 200, origin);
  }
  // elapsedMs is measured entirely in the visitor's browser (now minus when
  // the form appeared), so a wrong device clock cannot fail an honest
  // person. A missing or negative value means we simply do not know, and
  // "do not know" never drops anyone.
  if (elapsedMs >= 0 && elapsedMs < MIN_FILL_MS) {
    logDrop('too_fast', { ...seen, elapsedMs });
    return json({ ok: true }, 200, origin);
  }
  const verdict = gauntletScore({ name, email, message });
  if (verdict.drop) {
    logDrop('nonsense', { ...seen, score: verdict.score, tells: verdict.tells });
    return json({ ok: true }, 200, origin);
  }

  // The cap counts only messages that passed every wall above, so a bot's
  // rejected junk never uses up a real person's allowance. The row is written
  // before the send goes. If the gate cannot be read, the message is dropped
  // like an acceptance with the whole of it in the log: a broken count must
  // not open the door to mailing any address a stranger types.
  // A question with a link waits for Rick (see HELD_LINK_LINE); paid, plan and site
  // notices are marked Auto-Submitted already and never draw an answer.
  let held: '' | 'day' | 'link' = !NOTICES.includes(subjectKey) && verdict.tells.includes('link') ? 'link' : '';
  try {
    const cap = await passCap(NOTICES.includes(subjectKey) ? 'notice' : 'mailbox', await visitorHash(req));
    if (cap === 'visitor' || cap === 'day') {
      logDrop(cap === 'visitor' ? 'rate_visitor' : 'rate_day', seen);
      return json({ ok: true }, 200, origin);
    }
    if (cap === 'held') held = 'day';
  } catch (e) {
    logDrop('gate_unavailable', { ...seen, error: e instanceof Error ? e.message : String(e) });
    return json({ ok: true }, 200, origin);
  }

  try {
    await sendMail({ name, email, subjectLabel, message, sourceLabel, sku: paidSku, adCampaign, adClick, site: subjectKey === 'site', plan: subjectKey === 'plan', samui: subjectKey === 'samui', course: subjectKey === 'course', held, origin });
  } catch (e) {
    // The mail pipe being down must never reach the visitor. They get the
    // same confirmation and the message survives in the log. Note the SDK
    // shape lesson from the kata: Resend RETURNS an API rejection rather
    // than throwing it, so the fetch above checks res.ok and throws itself.
    logDrop('unsent', { ...seen, error: e instanceof Error ? e.message : String(e) });
  }

  return json({ ok: true }, 200, origin);
});
