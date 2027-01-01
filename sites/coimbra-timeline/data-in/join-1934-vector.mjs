// Which of today's later houses are drawn in 1934: the town plan of that year in lines (plan34-vector.json, by plan34_vector.py) instead of the small picture of it (ticket 342). It can be run again.
//   node --no-warnings sites/coimbra-timeline/data-in/join-1934-vector.mjs [--dry]   ->   `stood` and `then` of data/outlines.json.gz, join-1934-vector.json (every house: kept, cut back or taken out, and why)
// After join-1934.mjs, whose reasons 'map', 'neighbours' and 'undated' are asked anew here; 'plan' (the coloured plan of Santa Clara, read by itself) and `since` (the large sheets) stay.
//   a drawn house under half of the outline and more: it stays, reason 'lines'; `then` { no: [1934, x, z, ...] }, in tenths of a metre: its ring in that year, where a part was built on later
//   less than that, but the outline cut back fits a drawn house: it stays, cut back
//   nothing drawn, or a large sheet itself (sheets-1934.json) shows open ground: taken out. No plan reaches it: it stays as it was, undated (the owner's word of 26.12.2026)
import { readFileSync, writeFileSync, renameSync } from 'node:fs'; import { gunzipSync, gzipSync } from 'node:zlib';
const HERE = new URL('./', import.meta.url), FILE = new URL('../../../data/outlines.json.gz', HERE), R = (f) => JSON.parse(readFileSync(new URL(f, HERE), 'utf8')), raw = readFileSync(FILE), O = JSON.parse(gunzipSync(raw)), LOG = 'join-1934-vector.json';
const { shares, then: cut } = R('plan34-vector.json'), SHEETS = R('sheets-1934.json').houses, before = (() => { try { return R(LOG).houses; } catch { return {}; } })();
for (const [n, c] of Object.entries(before)) if (c.was && !O.stood[n]) O.stood[n] = c.was; else if (c.was && O.stood[n][1] === 'lines') O.stood[n] = c.was; // (an earlier run is undone first)
// other buildings stood here: the soap works of Santa Clara (ticket 347) under the houses of 1996-2000, and a large house at Calhabé under a strip of 2003
const OTHER = { 1752: 'soap works', 3194: 'soap works', 2962: 'soap works', 3172: 'soap works', 3051: 'soap works', 1711: 'soap works', 8015: 'soap works', 2842: 'another, larger building' };
// one house of the same row of 1996-2000, on the ground of the soap works too, that the census alone had put in 1798 (the works closed in the 1990s: Gaspar 2013, p. 127)
{ const n = 1748, a = O.ages[n]; O.houses[n][0] = 1997; O.ages[n] = [1991, 2000, 'B', 0, a[4]]; }
// two small houses by today's gate of the Conchada (ticket 344): in 1934 the wall and the garden before the old gate were there, so they are later
for (const n of [5554, 8007]) { const a = O.ages[n]; O.houses[n][0] = 1940; O.ages[n] = [1935, 1945, a[2], 0, a[4]]; }
// read on the sheets themselves by the reviewer: two narrow houses inside a closed row, and three on the sheet of the Alta, read too coarsely to tell a pale roof from a yard
const NARROW = [5233, 5436], COARSE = [4412, 5633, 5675];
const size = (f) => { let s = 0; for (let i = 0; i < f.length; i += 2) s += f[i] * f[(i + 3) % f.length] - f[(i + 2) % f.length] * f[i + 1]; return Math.abs(s) / 2; };
const log = {}, count = {}, tell = (k) => { count[k] = (count[k] ?? 0) + 1; }; O.then = {};
// (a strip under four metres deep is the edge of another building, not a house)
const deep = (f) => { let l = 0; for (let i = 0; i < f.length; i += 2) l = Math.max(l, Math.hypot(f[(i + 2) % f.length] - f[i], f[(i + 3) % f.length] - f[i + 1])); return size(f) / l; };
const trim = (n) => { const c = cut[n]; if (!c || c[0] < 0.6 || size(c.slice(1)) < 25 || (deep(c.slice(1)) < 4 && !NARROW.includes(n))) return false; O.then[n] = [1934, ...c.slice(1).map((v) => Math.round(v * 10))]; return true; };
for (const n of Object.keys(O.stood).map(Number)) {
  const was = O.stood[n], v = shares[n], put = (what, why) => { log[n] = { was, now: what, share: v, why }; tell(`${was[1]}: ${what}`); };
  if (n in OTHER) { delete O.stood[n]; put('out', OTHER[n]); continue; }
  if (was[1] === 'plan') { if (v >= 0.5) trim(n); tell('plan: kept'); continue; }
  if (v === undefined) { tell(`${was[1]}: no plan`); continue; }
  if (SHEETS[n] < 0.25 && !COARSE.includes(n)) { delete O.stood[n]; put('out', `open ground on the large sheet (${SHEETS[n]})`); continue; }
  const cutBack = v >= 0.25 && trim(n);
  if (v >= 0.5 || cutBack) { O.stood[n] = [1934, 'lines']; put(cutBack ? 'cut back' : 'kept', 'drawn on the plan of 1934'); }
  else { delete O.stood[n]; put('out', 'no house drawn here on the plan of 1934'); }
}
// (and those the large sheets have, in the shape of the lines)
O.houses.forEach(([built], n) => { const since = O.ages[n]?.[3]; if (built > 1934 && since > 0 && since <= 1941 && !O.stood[n] && shares[n] >= 0.5 && trim(n)) tell('since: cut back'); });
console.log(count, '| stood', Object.keys(O.stood).length, '| then', Object.keys(O.then).length);
if (!process.argv.includes('--dry')) { if (!readFileSync(FILE).equals(raw)) throw new Error('outlines.json.gz was written meanwhile'); const f = new URL('../../../data/outlines.json.gz.join', HERE); writeFileSync(f, gzipSync(JSON.stringify(O), { level: 9 })); renameSync(f, FILE); writeFileSync(new URL(LOG, HERE), JSON.stringify({ note: 'By join-1934-vector.mjs, ticket 342: houses built later than 1934 that were drawn in 1934. was: [year, reason] before; share: of the outline on a drawn house.', houses: log }).replace(/"(\d+)":\{"was"/g, '\n"$1":{"was"')); }
