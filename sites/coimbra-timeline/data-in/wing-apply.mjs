// Puts the houses of the wing (wing-osm.json, with the years and floors of wing-ages.json, and over them those looked at one by one: wing-checked.json) after the 8491 of the round town in data/outlines.json.gz.
// The first 8491 stay as they are, number by number; whatever came after them is replaced, so this can be run again.
// A house that is tall in one place and low in another is cut into pieces of one height (wing-split.mjs): the largest of its own height keeps its number, the others come after the last house
// and are named in `parts` ({ number of the piece: number of its house }); so 'how many houses' is asked without them. `use` says of the large ones that are no dwellings what they are.
//   node --no-warnings --experimental-strip-types sites/coimbra-timeline/data-in/wing-apply.mjs [file to write instead]
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gunzipSync, gzipSync } from 'node:zlib';
import { split, without } from './wing-split.mjs';
import { inside } from '../../../scripts/town/outlines.mjs';
const OLD = 8491, at = (f) => fileURLToPath(new URL(f, import.meta.url)), FILE = at('../../../data/outlines.json.gz'), read = (f) => JSON.parse(readFileSync(at(f), 'utf8'));
const file = JSON.parse(gunzipSync(readFileSync(FILE)).toString()), wing = read('wing-osm.json').houses, ages = existsSync(at('wing-ages.json')) ? read('wing-ages.json') : null, checked = read('wing-checked.json').houses, outer = file.zones.indexOf('outer');
if (file.houses.length < OLD || file.ages.length !== file.houses.length) throw new Error('not the file this was made for');
const aged = new Map(ages?.ways.map((w, i) => [w, ages.houses[i]]));
for (const [way, [from, to, year, grade, since, floors]] of Object.entries(checked)) { const h = wing.find((o) => o.way === way); if (!h) { console.log('checked, but not on the map:', way); continue; } aged.set(way, [from, to, year, grade, since, 0, floors ?? aged.get(way)?.[6] ?? h.floors ?? -1]); }
const bare = wing.filter((h) => !aged.has(h.way)).length; if (bare) console.log('WITHOUT years and floors yet:', bare, '(run wing-ages.py again)');
file.houses.length = file.ages.length = OLD;
/** What a building that is no dwelling is, as far as its walls and roof go: a hall (shops, sheds, sports: high, few windows), a school (and what is built like one: ribbons of windows, a flat roof), garages, a church. */
const useOf = (h) => /^(garages?|carport|roof|shed|parking)$/.test(h.kind) ? 'garages' : /^(church|chapel)$/.test(h.kind) ? 'church' : h.size < 200 ? null
  : /^(retail|industrial|warehouse|transportation|service|hangar|barn|farm_auxiliary|shop:doityourself|shop:variety_store|leisure:|fire_station|man_made)/.test(h.kind) || /Pavilh|Oficina|Gin[áa]s/.test(h.name ?? '') || (h.kind === 'commercial' && (h.floors ?? 1) < 3) ? 'hall'
  : /^(school|university|kindergarten|college|hospital|public|civic|office|amenity:(clinic|police))/.test(h.kind) ? 'school' : null;
const ringOf = (r) => r.flatMap((p) => p.map((v) => Math.round(v * 10))), parts = {}, use = {}, later = [];
const boxOf = (r) => [Math.min(...r.map((p) => p[0])), Math.min(...r.map((p) => p[1])), Math.max(...r.map((p) => p[0])), Math.max(...r.map((p) => p[1]))], size = (r) => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
/** m² that two outlines share */
const both = (r, q) => { const a = boxOf(r), b = boxOf(q), x0 = Math.max(a[0], b[0]), z0 = Math.max(a[1], b[1]), x1 = Math.min(a[2], b[2]), z1 = Math.min(a[3], b[3]); if (x1 - x0 < 0.6 || z1 - z0 < 0.6) return 0; const s = Math.max(0.25, Math.min(x1 - x0, z1 - z0) / 24); let n = 0; for (let x = x0 + s / 2; x < x1; x += s) for (let z = z0 + s / 2; z < z1; z += s) if (inside(r, x, z) && inside(q, x, z)) n++; return n * s * s; };
// (what the round town has already of a building that goes on over the old limit, and shops under the roof of a filling station)
const old = file.houses.slice(0, OLD).map((h) => Array.from({ length: (h.length - 3) / 2 }, (_, i) => [h[3 + i * 2] / 10, h[4 + i * 2] / 10])).filter((r) => Math.hypot(...r[0]) > 1560), dropped = [];
const clear = (h, ring) => { const on = [...old, ...(h.kind === 'roof' ? wing.filter((o) => o !== h && o.kind !== 'roof').map((o) => o.ring) : [])].filter((q) => both(ring, q) > 8); return on.length ? without(ring, on) : ring; };
for (const [i, h] of wing.entries()) {
  // [from, to, likeliest, grade, since or 0, made over or 0, floors (below 0: a guess)]
  const [from, to, year, grade, since, over, floors] = aged.get(h.way) ?? [null, 2026, 1975, 'E', 0, 0, h.floors ?? (h.size > 60 && !/shed|garage|roof/.test(h.kind) ? -2 : -1)];
  const no = OLD + i, age = [from, to, grade, since, over], cut = h.parts && split(h.ring, Math.abs(floors), h.parts), is = checked[h.way]?.[6] || (checked[h.way]?.[5] < -1 ? null : useOf(h)); if (is) use[no] = is;
  file.houses.push([year, cut && Math.abs(floors) !== cut[0].floors ? cut[0].floors : floors, outer, ...ringOf(clear(h, cut ? cut[0].ring : h.ring) ?? h.ring)]); file.ages.push(age);
  for (const p of cut?.slice(1) ?? []) { const ring = clear(h, p.ring); if (ring && size(ring) > 25) later.push({ no, row: [year, p.own && floors < 0 ? -p.floors : p.floors, outer, ...ringOf(ring)], age, is: is === 'hall' && Math.abs(p.floors) > 3 && Math.abs(p.floors) >= Math.abs(floors) + 3 ? null : is }); else dropped.push(no); }
}
for (const p of later) { const no = file.houses.push(p.row) - 1; file.ages.push([...p.age]); parts[no] = p.no; if (p.is) use[no] = p.is; }
file.parts = parts; file.use = use;
if (!/wing-outlines/.test(file.note)) file.note += ' From no. 8491 on, the wing to the east and south: OpenStreetMap, 26.12.2026, sites/coimbra-timeline/data-in/wing-outlines.mjs, wing-ages.py, wing-apply.mjs.';
const out = gzipSync(JSON.stringify(file), { level: 9 }); writeFileSync(process.argv[2] ?? FILE, out);
console.log(`${OLD} + ${wing.length} houses and ${later.length} pieces of them, ${Math.round(out.length / 1024)} KB; floors on the map ${wing.filter((h) => h.floors).length}`);
