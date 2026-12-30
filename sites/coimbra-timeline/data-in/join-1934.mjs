// Puts into data/outlines.json.gz what plans, neighbours, cards and the eye say against the share-out of the census (PENDING-OUTLINES.md, 26.12.2026). It can be run again.
//   node --no-warnings sites/coimbra-timeline/data-in/join-1934.mjs [--dry]   ->   data/outlines.json.gz, join-1934.json (every house changed: what it was, what it is, why)
// The owner's rule: a plan of the time has the house: it is drawn; it shows none there: it is not; no plan reaches it: undated, and it does not vanish if it is old by its looks.
// `stood` { no: [year, why] }: a house stood on this plot in that year, though the likeliest year of today's walls is later. No year is claimed for it. why:
//   'plan'       the coloured plan of 1932-34, Santa Clara (plan_santa_clara.py), half of the outline and more on a drawn house, or by eye
//   'map'        the map of the town about 1934 (Calmeiro 2021, fig. 13; plan34_round.py), more than .55 of it (.7 where the census alone said "after 1934")
//   'neighbours' between proved houses of its kind (teeth.py)
//   'undated'    no plan speaks clearly; up to three floors, 30 to 400 m2, by a street that was there
// WHAT COMES AFTER: wing-apply.mjs and apply_outlines_changes.py make the file anew without this: run this one after them.
// THEN: join-1934-vector.mjs, which asks the same plan of 1934 in lines and takes back what the small map here marked wrongly (ticket 342).
import { readFileSync, writeFileSync, renameSync } from 'node:fs'; import { gunzipSync, gzipSync } from 'node:zlib';
const HERE = new URL('./', import.meta.url), FILE = new URL('../../../data/outlines.json.gz', HERE), R = (f) => JSON.parse(readFileSync(new URL(f, HERE), 'utf8')), raw = readFileSync(FILE), O = JSON.parse(gunzipSync(raw)), H = O.houses, A = O.ages, LOG = 'join-1934.json';
const log = (() => { try { return R(LOG); } catch { return { note: 'By join-1934.mjs: houses of data/outlines.json.gz changed after the ages were reckoned. was, now: [built, floors, [from, to, grade, since, made]].', houses: {} }; } })();
// (what an earlier run did is undone first, so that the same comes out)
for (const [n, c] of Object.entries(log.houses)) if (c.was) { if (H[n][0] === c.now[0]) H[n][0] = c.was[0]; if (H[n][1] === c.now[1]) H[n][1] = c.was[1]; A[n] = c.was[2]; } // (a number changed since by another hand stays)
log.houses = {}; delete O.stood;
const ROUND = 8491, stood = {}, SC = new Map(R('plan-santa-clara-1934.json').houses), MAP = R('round-plan34.json').houses, was = (n) => [H[n][0], H[n][1], JSON.parse(JSON.stringify(A[n]))];
const ringOf = (h) => Array.from({ length: (h.length - 3) / 2 }, (_, k) => [h[3 + 2 * k] / 10, h[4 + 2 * k] / 10]), sizeOf = (r) => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const set = (n, { built = H[n][0], floors = H[n][1], age = A[n] }, why) => { const w = log.houses[n]?.was ?? was(n); H[n][0] = built; H[n][1] = floors; A[n] = age; log.houses[n] = { at: ringOf(H[n])[0], was: w, now: was(n), why }; };
const stands = (n) => H[n][0] <= 1934 || (A[n][3] > 0 && A[n][3] <= 1941 && !(A[n][0] > 1934)), mark = (n, why) => { if (stands(n) || stood[n]) return false; stood[n] = [1934, why]; log.houses[n] = { ...log.houses[n], at: ringOf(H[n])[0], stood: 1934, why: log.houses[n]?.why ? `${log.houses[n].why}; ${why}` : why }; return true; };

// ── by the cards, the papers and the eye (no: what) ── places looked up by the cards on 26.12.2026
const age = (n, from, to, grade, since = A[n][3]) => [from, to, grade, since, A[n][4]];
const BY_CARD = [
  [1154, { built: 1850, floors: 3, age: age(1154, 1840, 1859, 'A') }, 'card palacete-bandeira-de-neiva: built 1840-1859, three floors'],
  [3318, { built: 1715, age: age(3318, 1701, 1728, 'A') }, 'card palacio-dos-correios-mores: rebuilt 1701-1728, arms of 1723'],
  [2155, { built: 1850, age: age(2155, 1530, 1880, 'B') }, 'card largo-da-se-velha-30: a dwelling of the 16th century, enclosed in the 19th by the house one sees'],
  [5840, { built: 1772, age: age(5840, 1100, 1772, 'B') }, 'card rua-do-norte-25-27: on the plan of 1772'],
  [3199, { age: age(3199, 1600, 1874, 'B') }, 'card rua-joao-jacinto-23: a house on the plan of 1873-74'],
  [1692, { built: 1550, age: age(1692, 1500, 1600, 'B') }, 'card casa-das-cruzes: 16th century'],
  [698, { built: 1825, age: age(698, 1821, 1854, 'B') }, 'card casa-do-patio-da-inquisicao-24: after 1821, on the plan of 1854'],
  [4054, { built: 1700, age: age(4054, 1600, 1800, 'B') }, 'card casa-do-registo-da-trindade: 17th or 18th century'],
  [1977, { built: 1892, age: age(1977, 1890, 1892, 'B') }, 'card casa-da-viscondessa-de-seabra: plans of 1892; its place is likely, not sure'],
  [1920, { built: 1897, age: age(1920, 1890, 1900, 'B') }, 'card casa-de-joao-francisco-dos-santos: about 1897; its place is likely, not sure'],
  [2791, { built: 1700, age: age(2791, 1500, 1899, 'B') }, 'card hotel-comercio: stood when the inn moved in, 1899; 1700 is a guess of the card'],
  [3281, { age: age(3281, 1500, 1866, 'B') }, 'card hotel-central: stood in 1866'],
  [1244, { age: age(1244, 1800, 1861, 'B') }, 'card hotel-mondego: begins early in the 19th century'],
  [376, { built: 1750, age: age(376, 1650, 1834, 'B') }, 'card quinta-de-sao-jeronimo: the main house, begun in the 18th century'],
  [2757, { built: 1700, age: age(2757, 1600, 1834, 'B') }, 'card quinta-de-sao-jeronimo: the older house of the monks'],
  [4669, { built: 1750, age: age(4669, 1600, 1834, 'B') }, 'card quinta-de-sao-jeronimo: its chapel'],
  [12389, { built: 1700, age: age(12389, 1600, 1820, 'E') }, 'card quinta-das-varandas: 17th century; its place is likely, not sure'],
  [2609, { built: 1900, floors: 3, age: age(2609, null, 1934, 'B') }, 'the abandoned house at Guarda Inglesa: on the map of about 1934; by its looks of the late 19th or early 20th century; three floors (seen-2026.json)'],
  [4252, { built: 1950, floors: 3, age: age(4252, 1935, 1970, 'E', 1934) }, 'Rua Padre Antonio Vieira 44: a house there on the plan of 1934; this one by its looks of the middle of the 20th century (seen-2026.json)'],
  [7197, { age: age(7197, null, 2007, 'B', 1880) }, 'the plot behind Casa Medieval: built over on the plan of about 1880, which lies some 6 m to the west here (looked at)'],
  [7272, { age: age(7272, null, 1960, 'B', 1880) }, 'as its neighbour 7197'],
];
for (const [n, to, why] of BY_CARD) set(n, to, why); mark(4252, 'plan');
const carded = new Set(BY_CARD.map((c) => c[0]));

// ── Santa Clara by the plan of 1932-34; between .15 and .5 by eye ──
const EYE = { yes: [457, 1149, 3902, 4304], no: [112, 529, 992, 1028, 1778, 2710, 3656, 4204, 4464, 5076, 5158, 6289, 6538, 6582, 6622, 6744, 6843, 7016, 7380, 7424, 7431, 7493, 7563, 7721, 7962] }, plan = new Map([...SC].map(([n, s]) => [n, EYE.yes.includes(n) || (s >= 0.5 && !EYE.no.includes(n)) ? true : EYE.no.includes(n) || s < 0.15 ? false : null]));
let yes = 0, no = 0; for (const [n, on] of plan) { if (carded.has(n)) continue; if (on) yes += mark(n, 'plan'); else if (on === false && stands(n)) { const [, to, , , made] = A[n]; set(n, { built: 1950, age: [1935, Math.max(to ?? 0, 1970), 'B', 0, made] }, 'the plan of 1932-34 shows no house here: later than 1934, in what year is not known'); no++; } }

// ── the neighbours, the map of about 1934, and the undated ──
const count = { neighbours: 0, map: 0, census: 0, undated: 0 }, left = { empty: [], unclear: [], big: [] };
for (const [n] of R('teeth-1934.json').teeth) if (plan.get(n) !== false) count.neighbours += mark(n, 'neighbours');
const STREETS = JSON.parse(readFileSync(new URL('../../../data/streets.json', HERE), 'utf8')).filter((s) => s.from <= 1934 && (s.to ?? 9999) > 1934), near = (r) => STREETS.some((s) => s.line.some((b, i) => { if (!i) return false; const a = s.line[i - 1], dx = b[0] - a[0], dz = b[1] - a[1]; return r.some(([x, z]) => { const t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < s.width / 2 + 12; }); }));
const undated = new Set(R('undated-1934.json').houses.map((v) => v[0]).filter((n) => n < ROUND));
for (let n = 0; n < ROUND; n++) {
  if (stands(n) || stood[n] || plan.has(n) || carded.has(n) || n in (O.parts ?? {})) continue; const m = MAP[n], r = ringOf(H[n]), size = sizeOf(r), floors = Math.abs(H[n][1]);
  if (size < 30 && !(m < 0.2)) { if (undated.has(n)) left.unclear.push(n); continue; } // (a shed is less than the map can tell)
  if (undated.has(n)) { if (m > 0.55) { if (size > 600) left.big.push(n); else count.map += mark(n, 'map'); } else if (m < 0.2) left.empty.push(n); else if (floors <= 3 && size >= 30 && size <= 400 && near(r)) count.undated += mark(n, 'undated'); else left.unclear.push(n); }
  else if ('CDE'.includes(A[n][2]) && m >= 0.7) { if (size > 420 || floors > 4) left.big.push(n); else count.census += mark(n, 'map'); }
}

// ── drawn till now by likelihood alone, though the map shows none: it is not drawn (the owner, 26.12.2026: "if it is on the plan you draw it, if not, not") ──
// (the map leaves out sheds, so none under 40 m2; a house whose years end before 1934, or which stood by an air photograph or a card, stays)
const later = { empty: 0, tall: 0 };
for (let n = 0; n < ROUND; n++) {
  if (plan.has(n) || carded.has(n) || stood[n] || n in (O.parts ?? {}) || H[n][0] > 1934 || !(H[n][0] > 0)) continue; const [from, to, grade, since, made] = A[n], m = MAP[n], floors = Math.abs(H[n][1]);
  if (!'CDE'.includes(grade) || (to ?? 9999) <= 1934 || (since > 0 && since <= 1941)) continue;
  const put = (why) => set(n, { built: 1950, age: [Math.max(from ?? 0, 1935), Math.max(to ?? 0, 1970), 'B', 0, made] }, why);
  if (m <= 0.05 && sizeOf(ringOf(H[n])) >= 40) { put('the map of about 1934 shows no house here: later than 1934, in what year is not known'); later.empty++; }
  else if (floors >= 6 && (to ?? 9999) >= 1945) { put('six floors and more, and no proof of its age: taken for later than 1934'); later.tall++; if (m > 0.55) mark(n, 'map'); }
}
console.log('later than 1934 after all', JSON.stringify(later));
O.stood = stood; log.left = { note: 'undated houses left out of 1934: empty: the map shows no house there; unclear: neither plan nor looks speak for it; big: the map has a house there, but today’s is too large to be drawn for it', ...left };
if (!/`stood`|join-1934/.test(O.agesNote ?? '')) O.agesNote = `${O.agesNote}. stood: sites/coimbra-timeline/data-in/join-1934.mjs`;
console.log('by cards and eye', BY_CARD.length, '| Santa Clara: now stands', yes, 'no more', no, '|', JSON.stringify(count), '| left', Object.entries(left).map(([k, l]) => `${k} ${l.length}`).join(', '));
if (!process.argv.includes('--dry')) { if (!readFileSync(FILE).equals(raw)) throw new Error('outlines.json.gz was written meanwhile'); const f = new URL('../../../data/outlines.json.gz.join', HERE); writeFileSync(f, gzipSync(JSON.stringify(O), { level: 9 })); renameSync(f, FILE); writeFileSync(new URL(LOG, HERE), JSON.stringify(log).replace(/"(\d+)":\{"at"/g, '\n"$1":{"at"')); }
