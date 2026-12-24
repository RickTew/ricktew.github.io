// The Clarity Page's server half (24 Dec 2026). A Clarity Page lists facts, point by point; people agree to a
// point, ask a question, or offer a change. This keeps their marks. The points themselves are not here: the page
// is encrypted on its own address, and only a fingerprint (sha-256) of the wording comes with each mark, so a
// later change of the wording never carries an old agreement along.
//
//   POST {action:'read', page, token}
//     -> {ok, people, owner_side, for_both, locked_at, marks}
//   POST {action:'mark', page, token, by, both?, name?, word, items:[{p, h?, kind, body?, t?, re?}]}
//     -> {ok, saved, at}
//
// The token sits inside the encrypted page, so only someone who opened the page has it. Each person has a sign word of
// their own (with a shared one, either could sign as the other), kept as PBKDF2, and ten wrong tries in fifteen minutes shut signing for that page for a while.
// Secrets used, already on the project: RESEND_API_KEY, CONTACT_FROM. No name, price or place belongs in this file.
const ORIGINS = ['https://ricktew.com', 'https://www.ricktew.com', 'http://localhost:8080', 'http://127.0.0.1:8080'];
const MAIL_TO = 'hi@ricktew.com';
const KINDS = ['agree', 'question', 'change', 'answer', 'suggest'];
const ROUNDS = 200000, TRIES = 10, TRY_MINUTES = 15, PER_HOUR = 200;

type Person = { k: string; label: string; side: string; word: string };
type Page = { id: string; token_hash: string; people: Person[]; sides: Record<string, { salt: string; hash: string }>; owner_side: string; for_both: boolean; locked_at: string | null };
type Item = { p: string; h: string; kind: string; body: string; t: string; re: number };

const cors = (o: string | null) => ({
  'Access-Control-Allow-Origin': o && ORIGINS.includes(o) ? o : ORIGINS[0],
  'Access-Control-Allow-Headers': 'content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Vary': 'Origin',
});
const out = (b: unknown, s: number, o: string | null) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors(o), 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const hex = (b: ArrayBuffer) => Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join('');
const enc = new TextEncoder();
const sha = async (s: string) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const same = (a: string, b: string) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ (b.charCodeAt(i) || 0); return d === 0; };
async function pbkdf2(word: string, salt: string) {
  const k = await crypto.subtle.importKey('raw', enc.encode(word), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: ROUNDS }, k, 256));
}
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\u0000/g, '').trim().slice(0, max) : '');
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

async function db(path: string, init: RequestInit = {}) {
  const url = (Deno.env.get('SUPABASE_URL') || '').replace(/\/$/, ''), key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  const r = await fetch(`${url}/rest/v1/${path}`, { ...init, headers: { Authorization: `Bearer ${key}`, apikey: key, 'Content-Type': 'application/json', ...(init.headers || {}) } });
  if (!r.ok) throw new Error(`db ${r.status}`);
  return r;
}
const count = async (path: string) => Number(((await db(path, { method: 'HEAD', headers: { Prefer: 'count=exact' } })).headers.get('content-range') || '/x').split('/')[1]);

async function mail(subject: string, lines: string[]) {
  const key = Deno.env.get('RESEND_API_KEY'), from = Deno.env.get('CONTACT_FROM');
  if (!key || !from) throw new Error('mail_not_configured');
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from, to: [MAIL_TO], subject: subject.replace(/[\r\n<>&"'`]+/g, ' ').slice(0, 180), text: lines.join('\n\n'),
      html: `<div style="font-family:system-ui,sans-serif;font-size:15px;white-space:pre-wrap">${lines.map(esc).join('<br><br>')}</div>`,
      // for a person, never for an agent that answers by itself (RFC 3834)
      headers: { 'Auto-Submitted': 'auto-generated', 'X-Clarity-Page': 'mark' },
    }),
  });
  if (!r.ok) throw new Error(`resend ${r.status}`);
}

Deno.serve(async (req) => {
  const o = req.headers.get('origin');
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(o) });
  if (req.method !== 'POST') return out({ error: 'post_only' }, 405, o);
  if (!o || !ORIGINS.includes(o)) return out({ error: 'forbidden' }, 403, o);
  let p: Record<string, unknown>;
  try { const raw = await req.text(); if (raw.length > 60000) throw 0; p = JSON.parse(raw); } catch { return out({ error: 'bad_request' }, 400, o); }
  try {
    const id = str(p.page, 40), token = str(p.token, 100);
    if (!/^[a-z0-9-]{2,40}$/.test(id) || token.length < 20) return out({ error: 'bad_request' }, 400, o);
    const page = (await (await db(`clarity_pages?id=eq.${id}&select=*`)).json())[0] as Page | undefined;
    if (!page || !same(await sha(token), page.token_hash)) return out({ error: 'not_found' }, 404, o);

    if (p.action === 'read') {
      // a mark that landed in the moment the page was locked does not count
      const until = page.locked_at ? `&created_at=lte.${encodeURIComponent(page.locked_at)}` : '';
      const marks = await (await db(`clarity_marks?page_id=eq.${id}&select=id,re,point,point_hash,person,signed_by,kind,body,typed_name,created_at&order=id.desc&limit=1000${until}`)).json();
      marks.reverse();
      return out({ ok: true, people: page.people.map((x) => ({ k: x.k, label: x.label, side: x.side })), owner_side: page.owner_side, for_both: page.for_both, locked_at: page.locked_at, marks }, 200, o);
    }
    if (p.action !== 'mark') return out({ error: 'bad_request' }, 400, o);
    if (page.locked_at) return out({ error: 'locked' }, 409, o);

    const by = page.people.find((x) => x.k === p.by), word = str(p.word, 60).toLowerCase().replace(/[^a-z0-9]/g, '');
    const name = str(p.name, 100).replace(/\s+/g, ' ');
    const items: Item[] = (Array.isArray(p.items) ? p.items : []).slice(0, 80).map((x: Record<string, unknown>) => ({ p: str(x?.p, 3), h: str(x?.h, 64), kind: str(x?.kind, 10), body: str(x?.body, 2000), t: str(x?.t, 120), re: Number.isSafeInteger(x?.re) ? x.re as number : 0 }));
    if (!by || !word || !items.length) return out({ error: 'bad_request' }, 400, o);
    for (const i of items) {
      if (!KINDS.includes(i.kind) || !/^([0-9]{1,3}|new)$/.test(i.p)) return out({ error: 'bad_request' }, 400, o);
      if (i.kind === 'agree' ? !/^[0-9a-f]{64}$/.test(i.h) || i.p === 'new' || name.length < 3 : i.body.length < 2) return out({ error: 'bad_request' }, 400, o);
      if (i.kind === 'answer' && by.side !== page.owner_side) return out({ error: 'bad_request' }, 400, o);
    }
    const since = (m: number) => encodeURIComponent(new Date(Date.now() - m * 60000).toISOString());
    if (await count(`clarity_marks?page_id=eq.${id}&created_at=gte.${since(60)}&select=id`) >= PER_HOUR) return out({ error: 'wait' }, 429, o);
    const tried = (await (await db('clarity_tries', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ page_id: id }) })).json())[0] as { id: number };
    if (await count(`clarity_tries?page_id=eq.${id}&created_at=gte.${since(TRY_MINUTES)}&select=id`) > TRIES) return out({ error: 'wait' }, 429, o);
    const side = page.sides[by.word];
    if (!side || !same(await pbkdf2(word, side.salt), side.hash)) return out({ error: 'word' }, 401, o);
    await db(`clarity_tries?id=eq.${tried.id}`, { method: 'DELETE' });
    for (const i of items.filter((x) => x.kind === 'answer')) { // it must answer something that was said under that point
      if (!i.re || !(await count(`clarity_marks?page_id=eq.${id}&id=eq.${i.re}&point=eq.${i.p}&kind=in.(question,change,suggest)&select=id`))) return out({ error: 'bad_request' }, 400, o);
    }
    // one person for both: only after the buyers said so in writing, and never on the side that keeps the page
    const both = p.both === true;
    if (both && (!page.for_both || by.side === page.owner_side)) return out({ error: 'bad_request' }, 400, o);
    const old = await (await db(`clarity_marks?page_id=eq.${id}&kind=eq.agree&select=point,point_hash,person&order=id.desc&limit=1000`)).json() as { point: string; point_hash: string; person: string }[];
    const rows = [];
    for (const i of items) {
      const who = i.kind === 'agree' && both ? page.people.filter((x) => x.side === by.side) : [by];
      for (const w of who) {
        if (i.kind === 'agree' && old.some((m) => m.point === i.p && m.point_hash === i.h && m.person === w.k)) continue;
        rows.push({ page_id: id, point: i.p, point_hash: i.h || null, person: w.k, signed_by: by.k, kind: i.kind, re: i.kind === 'answer' ? i.re : null, body: i.kind === 'agree' ? null : i.body, typed_name: name || null });
      }
    }
    if (rows.length) await db('clarity_marks', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(rows) });
    const at = new Date().toISOString();
    if (rows.length && by.side !== page.owner_side) {
      const agreed = items.filter((i) => i.kind === 'agree'), said = items.filter((i) => i.kind !== 'agree');
      const what = { question: 'asked a question', change: 'offered a change', suggest: 'suggested a point' } as Record<string, string>;
      try {
        await mail(`Clarity Page: ${by.label} ${said.length ? what[said[0].kind] : `agreed to ${agreed.length} point${agreed.length === 1 ? '' : 's'}`}`, [
          `Page: ${id}`, `From: ${by.label}${both ? ', for both' : ''}${name ? ` (typed name: ${name})` : ''}`,
          ...said.map((i) => `${i.p === 'new' ? 'A new point' : `Point ${i.p}: ${i.t}`}\n${i.body}`),
          ...(agreed.length ? [`Agreed: ${agreed.map((i) => `${i.p} ${i.t}`).join('; ')}`] : []),
        ]);
      } catch (e) { console.log('ricktew-clarity mail', String(e).slice(0, 200)); } // the mark is saved and shows on the page
    }
    return out({ ok: true, saved: rows.length, at }, 200, o);
  } catch (e) {
    console.log('ricktew-clarity error', String(e).slice(0, 300));
    return out({ error: 'server' }, 500, o);
  }
});
