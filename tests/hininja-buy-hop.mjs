// The course's buy step (/hininja/buy/): which links go on to the checkout, which stop. No network.
// Run: node tests/hininja-buy-hop.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const html = readFileSync(new URL('../hininja/buy/index.html', import.meta.url), 'utf8');
const code = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const go = (search) => {
  const msg = { innerHTML: '' }; let to = '';
  vm.runInNewContext(code, { URLSearchParams, encodeURIComponent, document: { getElementById: () => msg },
    location: { search, replace: (u) => { to = u; } } });
  return to ? to.split('/buy')[1] : 'STOP';
};
const G = 'sku=HIN-GNS-2W', T = '&cur=thb';
const cases = [
  // old course links never reach the checkout
  [`?${G}`, 'STOP'], [`?${G}&p=2`, 'STOP'], [`?${G}&p=1&weeks=2`, 'STOP'], [`?${G}&p=33`, 'STOP'], [`?${G}&p=`, 'STOP'],
  [`?${G}&src=gns&weeks=2`, 'STOP'], [`?${G}&p=2&p=3`, 'STOP'], [`?${G}&p=2&bed=2`, 'STOP'], [`?${G}&p=%203`, 'STOP'],
  // the 2027 list goes on, with p=3 kept
  [`?${G}&p=3`, `?${G}&p=3${T}`], [`?${G}&p=3&weeks=2`, `?${G}&weeks=2&p=3${T}`], [`?${G}&p=3&p=2`, 'STOP'],
  [`?${G}&p=3&months=1&pay=deposit&src=ninja`, `?${G}&src=ninja&months=1&p=3&pay=deposit${T}`],
  // the bed
  ...['1', '2', '4', '8', '12'].map((b) => [`?${G}&p=3&weeks=2&bed=${b}`, `?${G}&weeks=2&p=3&bed=${b}${T}`]),
  ...['0', '3', '5', '11', '13', '22', '112', '-1', '1.5', 'x', ''].map((b) => [`?${G}&p=3&weeks=2&bed=${b}`, 'STOP']),   // never a stay without the bed the link named
  ...['weeks=9', 'weeks=2&days=5', 'months=4', 'weeks=2&pay=half', 'weeks=2&bed=2&bed=4', 'weeks=1&weeks=2'].map((x) => [`?${G}&p=3&${x}`, 'STOP']),
  // the real links on martialartcamp.com/ninja (that chat, 28 Dec 2026): same values out, in this page's order
  ...[['days=1&p=3', 'days=1&p=3'], ['days=4&p=3', 'days=4&p=3'], ['weeks=1&p=3', 'weeks=1&p=3'],
    ['weeks=1&bed=1&p=3', 'weeks=1&p=3&bed=1'], ['weeks=1&days=2&bed=1&p=3', 'weeks=1&days=2&p=3&bed=1'],
    ['weeks=2&days=4&p=3&pay=full', 'weeks=2&days=4&p=3&pay=full'], ['weeks=2&p=3&pay=deposit', 'weeks=2&p=3&pay=deposit'],
    ['weeks=2&bed=2&p=3&pay=deposit', 'weeks=2&p=3&bed=2&pay=deposit'], ['months=1&bed=4&p=3&pay=deposit', 'months=1&p=3&bed=4&pay=deposit'],
    ['months=2&bed=8&p=3&pay=deposit', 'months=2&p=3&bed=8&pay=deposit'], ['months=3&bed=12&p=3&pay=full', 'months=3&p=3&bed=12&pay=full'],
  ].flatMap(([i, o]) => ['ricktew-plan', 'ricktew-plan-insta', 'gns-gads-Cj0KCQiA_x-9'].map((c) => [`?${G}&src=${c}&${i}`, `?${G}&src=${c}&${o}${T}`])),
  // live-in (30 Dec 2026): one stay, never a bed, ?pay only from 2 weeks up, and where they sleep rides on
  ...[['days=1&p=4&sleep=later', 'days=1&p=4&sleep=later'], ['days=4&p=4', 'days=4&p=4'], ['weeks=1&p=4&sleep=dorm', 'weeks=1&p=4&sleep=dorm'],
    ['weeks=2&p=4&sleep=own&pay=deposit', 'weeks=2&p=4&pay=deposit&sleep=own'], ['months=1&p=4&sleep=dorm&pay=full', 'months=1&p=4&pay=full&sleep=dorm'],
    ['months=2&p=4&sleep=later&pay=deposit', 'months=2&p=4&pay=deposit&sleep=later'], ['months=3&p=4&pay=full&sleep=own', 'months=3&p=4&pay=full&sleep=own'],
  ].flatMap(([i, o]) => ['ricktew-ninja', 'gns-gads-Cj0KCQiA_x-9'].map((c) => [`?${G}&src=${c}&${i}`, `?${G}&src=${c}&${o}${T}`])),
  ...['', 'weeks=1&days=1', 'weeks=2&months=1', 'weeks=3', 'weeks=8', 'days=5', 'months=4', 'weeks=2&bed=2', 'weeks=1&bed=1', 'weeks=1&pay=deposit', 'days=2&pay=full',
    'weeks=2&pay=half', 'weeks=2&sleep=hotel', 'weeks=2&sleep=', 'weeks=2&sleep=dorm&sleep=own', 'weeks=2&p=3', 'weeks=1&weeks=2'].map((x) => [`?${G}&p=4&${x}`, 'STOP']),
  [`?${G}&p=3&weeks=2&sleep=dorm`, 'STOP'],   // training only has no sleeping answer
  // the arrival date rides on (2 Jan 2027); a broken one is left out and never stops a sale, and it never goes along with another product
  [`?${G}&src=ninja&weeks=1&p=3&arrive=2027-04-05`, `?${G}&src=ninja&weeks=1&p=3&arrive=2027-04-05${T}`],
  [`?${G}&months=1&p=4&sleep=own&pay=full&arrive=2027-12-31`, `?${G}&months=1&p=4&pay=full&sleep=own&arrive=2027-12-31${T}`],
  ...['', '5 April', '2027-4-5', '2027-13-45x', '1999-04-05', '2027-04-05%26pay=full', '2027-04-05&arrive=2027-04-06'].map((d) => [`?${G}&p=3&weeks=1&arrive=${d}`, `?${G}&weeks=1&p=3${T}`]),
  ['?sku=AIN-MAMAMIA&arrive=2027-04-05', `?sku=AIN-MAMAMIA${T}`],
  ['?sku=AIN-MAMAMIA&p=4', `?sku=AIN-MAMAMIA${T}`],
  // everything else as before
  ['?sku=AIN-MAMAMIA&src=x', `?sku=AIN-MAMAMIA&src=x${T}`], ['?sku=AIN-MAMAMIA&p=2', `?sku=AIN-MAMAMIA&p=2${T}`],
  ['?sku=WJA-HOME-1M', `?sku=WJA-HOME-1M${T}`], ['?sku=hin-gns-2w&p=3', 'STOP'], ['', 'STOP'],
];
let bad = 0;
for (const [q, want] of cases) { const got = go(q); if (got !== want) { bad++; console.log(`FAIL ${q}\n  want ${want}\n  got  ${got}`); } }
console.log(`${cases.length - bad} of ${cases.length} pass`); process.exit(bad ? 1 : 0);
