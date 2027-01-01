// Today's houses round the hill, as the map has them (OpenStreetMap by way of OpenMapTiles vector tiles, © OpenStreetMap contributors, ODbL):
// their outlines in metres from the forum, how many floors where the map says, and the year each was built;
// and what of the town was built over about 1880, off a plan of that time that has every block of houses in black.
// THE FILE IN data/ HAS BEEN CORRECTED SINCE (25.12.2026): years and floors by census, plans and air photos, houses gone and new, and `ages` beside them:
// sites/coimbra-timeline/data-in/AGES.md, apply_outlines_changes.py. What this program makes anew has only the guess of `builtIn` and goes through those again,
// so it does not write over a file that has `ages` (--anew: do it all the same).
// FROM No. 8491 ON (26.12.2026) come the houses of the wing to the east and south (lib/reach.ts), off OpenStreetMap itself and not the tiles, which cut a house at their edge:
// sites/coimbra-timeline/data-in/wing-fetch-osm.py, wing-outlines.mjs, wing-ages.py, wing-apply.mjs; how: wing-AGES.md. This program still makes the round town only.
//   node --experimental-strip-types scripts/town/outlines.mjs <folder with v-14-x-y.pbf> <picture of the plan>   ->   data/outlines.json.gz
// { note, zones: [name, …], houses: [[built, floors, zone, x0, z0, x1, z1, …], …], ages: [[from, to, grade, since, made], …], parts: { no: no of its house }, use: { no: what it is },
// stood: { no: [year, why] }: on this plot a house stood in that year, though the likeliest year of today's walls is later (sites/coimbra-timeline/data-in/join-1934.mjs),
// blocks: { x0, z0, w, h, bits } }: places in decimetres; floors below 0
// are a guess after the neighbours; every ring runs from the left to the right of a face as one stands before it (as the engine's facade does);
// manner: { no: year }: from that year on the walls are drawn in its manner, whenever they were built: the fronts of 2026 were checked against photographs
// before the city's cards corrected the year of the house (data-in/alta-years-1144.py).
// blocks: a bit for every square metre, row by row from the north, set where a house stood.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { VectorTile } from '@mapbox/vector-tile';
import { PbfReader } from 'pbf';
import sharp from 'sharp';
import { tileAt } from '../../src/world3d/mercator.ts';
import { fromLngLat, toLngLat } from './ground.mjs';
import { SHEETS, laid } from './trace/fits.mjs';

/** m from the forum; the smallest thing kept, m² */
const REACH = 1700, LEAST = 12;
export const area = (r) => { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
export const middle = (r) => {
  const [ox, oz] = r[0]; let a = 0, x = 0, z = 0;
  for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length], px = p[0] - ox, pz = p[1] - oz, qx = q[0] - ox, qz = q[1] - oz, c = px * qz - qx * pz; a += c; x += (px + qx) * c; z += (pz + qz) * c; }
  return Math.abs(a) < 1e-6 ? [ox, oz] : [ox + x / (3 * a), oz + z / (3 * a)];
};
export const inside = (r, x, z) => { let on = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) on = !on; return on; };
/** Drops the corners that are on a straight line, or nearly. */
export function plain(ring, off = 0.3) {
  const r = ring.slice();
  for (let i = 0, kept = 0; kept < r.length && r.length > 3;) {
    const a = r[(i + r.length - 1) % r.length], b = r[i % r.length], c = r[(i + 1) % r.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1e-6;
    if (Math.abs((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / l < off || Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.5) { r.splice(i % r.length, 1); i = i % r.length; kept = 0; } else { i = (i + 1) % r.length; kept++; }
  }
  return r;
}
/** 0..1 from a place: the same in every run. */
export const luck = (x, z, n = 0) => { let h = Math.imul(Math.round(x * 10) + 40000, 374761393) ^ Math.imul(Math.round(z * 10) + 40000, 668265263) ^ Math.imul(n + 1, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 2 ** 32; };

/**
 * The parts of the town that differ in age, the first that holds a house is its own. Drawn by eye along today's streets, good to a house or two.
 * `old`: what still stands there is mostly older than the survey of 1873. The dates of the later ones: the avenida Sá da Bandeira and its streets
 * were laid out over the orchard of Santa Cruz from 1889; the rest is a guess by the look of the plan.
 */
export const ZONES = [
  { id: 'baixa', old: true, ring: [[-470, -205], [-310, -240], [-250, -235], [-250, -185], [-262, 100], [-296, 215], [-330, 190], [-392, 178], [-425, 95], [-470, 40], [-487, -60], [-505, -115]] },
  { id: 'erva', old: true, ring: [[-470, -300], [-440, -345], [-395, -330], [-312, -240], [-330, -225], [-475, -208]] },
  { id: 'sofia', old: true, ring: [[-440, -345], [-425, -440], [-250, -240], [-312, -240], [-395, -330]] },
  { id: 'hill', old: true, ring: [[-250, -185], [-105, -212], [35, -182], [48, -20], [-15, 70], [-130, 95], [-190, 150], [-160, 215], [-60, 262], [60, 262], [60, 300], [-60, 318], [-235, 235], [-296, 215], [-262, 100]] },
  { id: 'montarroio', old: true, ring: [[-255, -355], [-60, -355], [110, -375], [110, -290], [-150, -292], [-255, -300]] },
  { id: 'santaclara', old: true, ring: [[-785, 640], [-600, 500], [-570, 530], [-690, 650], [-560, 940], [-600, 985], [-730, 780], [-840, 690], [-840, 930], [-1040, 930], [-1010, 760], [-960, 670]] },
  { id: 'riverside', ring: [[-640, -430], [-440, -345], [-475, -208], [-505, -115], [-487, -60], [-425, 95], [-392, 178], [-440, 140], [-640, -40], [-760, -260]] },
  { id: 'estrela', ring: [[-330, 190], [-235, 235], [-60, 318], [60, 420], [120, 560], [40, 600], [-330, 240]] },
  { id: 'orchard', ring: [[-105, -212], [110, -290], [250, -290], [470, -130], [620, -110], [620, -60], [340, 20], [35, -182]] },
  { id: 'alta', ring: [[35, -182], [340, 20], [330, 170], [240, 290], [60, 300], [60, 262], [-60, 262], [-160, 215], [-190, 150], [-130, 95], [-15, 70], [48, -20]] },
  { id: 'cumeada', ring: [[340, 20], [620, -60], [900, -60], [900, 420], [540, 420], [440, 260], [330, 170]] },
  { id: 'north', ring: [[-425, -440], [-255, -355], [110, -375], [250, -290], [470, -130], [620, -110], [900, -300], [900, -640], [-300, -640]] },
  { id: 'outer', ring: null },
];
/** The new faculties of the upper town, by the years they were opened (Rosmaninho 2006): they stand where the plan of 1880 has blocks of houses. */
const OPENED = [[49, 191, 1951], [130, 70, 1956], [33, 81, 1956], [140, 195, 1975]];
/**
 * A year for a house, by the user's rule: the low ones are old, the tall ones new, corrected by the quarter; and by the plan of about 1880:
 * `dark`, how much of its ground was built over then, 0..1 (none: the plan does not reach it).
 */
export function builtIn(zone, floors, size, m, dark) {
  const sure = OPENED.find(([x, z]) => size > 2500 && Math.hypot(x - m[0], z - m[1]) < 12); if (sure) return sure[2];
  const a = luck(...m, 1), b = luck(...m, 2), between = (from, to) => Math.round(from + (to - from) * b), old = dark >= 0.5, young = dark < 0.25;
  if (zone.id === 'alta' && !old) return size > 700 || floors > 4 ? between(1945, 1968) : between(1885, 1935); // the faculties, 1942-1969
  if (old || (zone.old && !young)) {
    // tall and narrow is what the old merchants' houses are, tall and wide came later
    if (floors >= 7 || (size > 230 && floors >= 5)) return between(1925, 1992);
    if (size > 900 && !old) return between(1930, 1980);
    if (a < 0.05) return between(1950, 1985);
    if (a < 0.13) return between(1886, 1932);
    // few were left as they were in the 16th century, most are of the 18th and the first half of the 19th
    return zone.id === 'baixa' || zone.id === 'hill' ? Math.round(1610 + 255 * Math.sqrt(b)) : between(1700, 1870);
  }
  if (floors >= 8) return between(1968, 2006);
  if (floors >= 5) return between(1955, 1998);
  if (size > 900) return between(1955, 2008);
  if (zone.old) return a < 0.35 ? between(1945, 1985) : between(1886, 1936);
  if (zone.id === 'orchard') return a < 0.12 ? between(1950, 1980) : between(1890, 1933);
  if (zone.id === 'riverside') return a < 0.4 ? between(1950, 1985) : between(1888, 1936);
  if (zone.id === 'estrela') return a < 0.25 ? between(1950, 1985) : between(1886, 1936);
  if (zone.id === 'cumeada') return a < 0.35 ? between(1948, 1985) : between(1905, 1946);
  if (zone.id === 'north') return a < 0.45 ? between(1948, 1985) : between(1908, 1947);
  if (floors >= 3) return between(1950, 2004);
  return a < 0.12 && !young ? between(1840, 1910) : a < 0.35 ? between(1915, 1950) : between(1950, 1998);
}
const FILE = new URL('../../data/outlines.json.gz', import.meta.url), read = (file) => JSON.parse(gunzipSync(readFileSync(file)).toString());
/** Was a place built over about 1880? 1 yes, 0 no, -1: the plan does not say. */
export function readBlocks(file = FILE) { return asked(read(file).blocks); }
function asked({ x0, z0, w, h, bits }) { const on = Buffer.from(bits, 'base64'); return (x, z) => { const i = Math.floor(x - x0), j = Math.floor(z - z0), k = j * w + i; return i < 0 || j < 0 || i >= w || j >= h ? -1 : on[k >> 3] >> (k & 7) & 1; }; }
/**
 * The houses of data/outlines.json.gz with their rings in metres; `sure`: the map gives the floors; `old`: in a part of the town mostly older than 1873;
 * `since`: the year of the oldest plan or photo with a house on this ground, where that is older than the house; `age`: between which years it was built, and how surely.
 * `then`: its ring in the year of a plan that shows it without what was built on later (data-in/join-1934-vector.mjs);
 * `use`: what a building is that is no dwelling (of the wing: hall, school, garages, church); `part`: the number of the house it is a piece of, tall or low.
 * @returns {{ built: number, since: number, stood?: number, plot?: true, manner?: number, then?: { year: number, ring: [number, number][] }, age?: import('../../lib/town/city.ts').Age, floors: number, sure: boolean, zone: string, old: boolean, use?: string, part?: number, ring: [number, number][], m: [number, number], size: number }[]}
 */
export function readOutlines(file = FILE) {
  const { zones, houses, ages, parts = {}, use = {}, stood = {}, then = {}, manner = {} } = read(file), pairs = (flat) => Array.from({ length: flat.length / 2 }, (_, i) => [flat[2 * i] / 10, flat[2 * i + 1] / 10]);
  return houses.map(([built, floors, zone, ...flat], n) => { const ring = []; for (let i = 0; i < flat.length; i += 2) ring.push([flat[i] / 10, flat[i + 1] / 10]); const [from, to, grade, since, made] = ages?.[n] ?? []; return { built, since: since || 0, ...(stood[n] ? { stood: stood[n][0] } : {}), ...(stood[n]?.[1] === 'plot' ? { plot: true } : {}), ...(manner[n] ? { manner: manner[n] } : {}), ...(then[n] ? { then: { year: then[n][0], ring: pairs(then[n].slice(1)) } } : {}), ...(grade ? { age: made ? [from, to, grade, made] : [from, to, grade] } : {}), floors: Math.abs(floors), sure: floors > 0, zone: zones[zone], old: !!ZONES[zone].old, ...(use[n] ? { use: use[n] } : {}), ...(n in parts ? { part: parts[n] } : {}), ring, m: middle(ring), size: Math.abs(area(ring)) }; });
}

/**
 * The black of the plan "Planta toponímica da cidade de Coimbra" on squares of a metre (fits.mjs, alvao: 3 m off): it has the iron bridge (1875) and the market
 * (1867), not yet the avenida (1889). Lines, trees and letters are cleared away, the white mark written across the picture is filled from its sides.
 */
async function blocksOf(picture) {
  const [x0, z0, x1, z1] = [-820, -560, 500, 400], w = x1 - x0, h = z1 - z0, n = w * h, { back } = laid(SHEETS.alvao), { data, info } = await sharp(picture).removeAlpha().greyscale().raw().toBuffer({ resolveWithObject: true }), grey = new Float32Array(n);
  for (let k = 0; k < n; k++) { const [u, v] = back([x0 + k % w + 0.5, z0 + Math.floor(k / w) + 0.5]), a = u - 0.5, b = v - 0.5, p = Math.floor(a), q = Math.floor(b), s = a - p, t = b - q, at = (i, j) => data[((q + j) * info.width + p + i) * info.channels]; grey[k] = (at(0, 0) * (1 - s) + at(1, 0) * s) * (1 - t) + (at(0, 1) * (1 - s) + at(1, 1) * s) * t; }
  const near = (k, r, f) => { const i = k % w, j = Math.floor(k / w); for (let b = Math.max(0, j - r); b <= Math.min(h - 1, j + r); b++) for (let a = Math.max(0, i - r); a <= Math.min(w - 1, i + r); a++) f(b * w + a, (a - i) ** 2 + (b - j) ** 2); };
  const dark = Float32Array.from(grey, (g, k) => { let mark = false; near(k, 2, (m, d) => { if (d < 6 && grey[m] >= 236) mark = true; }); return mark ? NaN : g < 105 ? 1 : 0; });
  for (let more = true; more;) { const next = []; for (let k = 0; k < n; k++) if (dark[k] !== dark[k]) { let sum = 0, of = 0; near(k, 1, (m) => { if (dark[m] === dark[m]) { sum += dark[m]; of++; } }); if (of) next.push([k, sum / of]); } for (const [k, v] of next) dark[k] = v; more = next.length > 0; }
  let on = Uint8Array.from(dark, (v) => v > 0.5 ? 1 : 0);
  for (const r of [2, 2, 3]) on = Uint8Array.from(on, (_, k) => { let sum = 0; near(k, r, (m) => { sum += on[m]; }); return sum > (2 * r + 1) ** 2 / 2 ? 1 : 0; });
  // no houses: the four pavilions of the market of 1867, where the orchard of Santa Cruz was before it, and the college of São Bento, here 8 m off its place;
  // and the rows of trees along the river, which Goullart's survey of 1873-74 draws as such
  for (const ring of [[[-122, -292], [-50, -302], [-46, -246], [-118, -236]], [[208, 220], [278, 179], [334, 228], [267, 287]], [[-330, 266], [-262, 266], [-222, 294], [-130, 357], [-60, 402], [-330, 402]]]) for (let k = 0; k < n; k++) if (inside(ring, x0 + k % w, z0 + Math.floor(k / w))) on[k] = 0;
  const bits = Buffer.alloc(Math.ceil(n / 8)); on.forEach((v, k) => { if (v) bits[k >> 3] |= 1 << (k & 7); });
  return { x0, z0, w, h, bits: bits.toString('base64') };
}

if (process.argv[1]?.replaceAll('\\', '/').endsWith('scripts/town/outlines.mjs')) {
  if (read(FILE).ages && !process.argv.includes('--anew')) { console.error('data/outlines.json.gz has years and floors corrected since, and the houses of the wing: not written over (--anew: all the same)'); process.exit(1); }
  const [,, land, picture] = process.argv, blocks = await blocksOf(picture), wasBuilt = asked(blocks); let all = [];
  for (const file of readdirSync(land).filter((n) => /^v-14-\d+-\d+\.pbf$/.test(n))) {
    const [x, y] = file.slice(5, -4).split('-').map(Number), layer = new VectorTile(new PbfReader(new Uint8Array(readFileSync(`${land}/${file}`)))).layers.building;
    for (let i = 0; layer && i < layer.length; i++) {
      const it = layer.feature(i), g = it.toGeoJSON(x, y, 14).geometry;
      for (const [outer] of g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []) {
        const r = plain(outer.slice(0, -1).map(fromLngLat)), m = middle(r), a = area(r);
        if (Math.abs(a) < LEAST || Math.hypot(...m) > REACH) continue;
        const own = tileAt(...toLngLat(m), 14); // a house on the edge is in both tiles: the one with its middle has it whole
        if (own.x !== x || own.y !== y) continue;
        all.push({ ring: a > 0 ? r.reverse() : r, m, size: Math.abs(a), levels: Math.round((it.properties.render_height ?? 5) / 3.66), known: (it.properties.render_height ?? 5) !== 5, parts: !!it.properties.hide_3d });
      }
    }
  }
  // the parts of a building lie inside its outline: they give it their height, and go
  all.sort((p, q) => q.size - p.size);
  const cell = 40, cells = new Map(), key = (x, z) => `${Math.floor(x / cell)}/${Math.floor(z / cell)}`, kept = [];
  for (const h of all) {
    const whole = (cells.get(key(...h.m)) ?? []).find((w) => inside(w.ring, ...h.m));
    if (whole) { if (h.known && h.size > whole.size * 0.25) { whole.levels = whole.known ? Math.max(whole.levels, h.levels) : h.levels; whole.known = true; } continue; }
    kept.push(h);
    const xs = h.ring.map((p) => p[0]), zs = h.ring.map((p) => p[1]);
    for (let i = Math.floor(Math.min(...xs) / cell); i <= Math.floor(Math.max(...xs) / cell); i++) for (let j = Math.floor(Math.min(...zs) / cell); j <= Math.floor(Math.max(...zs) / cell); j++) { const k = `${i}/${j}`; cells.set(k, [...(cells.get(k) ?? []), h]); }
  }
  // no height on the map: as high as the houses next to it, a little less in the yards
  const near = new Map(); for (const h of kept) { const k = key(...h.m); near.set(k, [...(near.get(k) ?? []), h]); }
  // (but a narrow one that touches no other is a pavilion, a kiosk, a shed: one floor, whatever stands round it)
  const to = (p, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t); };
  const reach = (h) => Math.max(...h.ring.map((p) => Math.hypot(p[0] - h.m[0], p[1] - h.m[1]))), touch = (a, b) => [[a, b], [b, a]].some(([x, y]) => x.ring.some((p) => y.ring.some((q, k) => to(p, q, y.ring[(k + 1) % y.ring.length]) < 1)));
  const widthOf = ({ ring, size }) => { const s = ring.reduce((sum, p, k) => { const q = ring[(k + 1) % ring.length]; return sum + Math.hypot(q[0] - p[0], q[1] - p[1]); }, 0) / 2; return (s - Math.sqrt(Math.max(0, s * s - 4 * size))) / 2; };
  const alone = (h) => widthOf(h) < 6 && !kept.some((o) => o !== h && Math.hypot(o.m[0] - h.m[0], o.m[1] - h.m[1]) < reach(o) + reach(h) + 1 && touch(h, o));
  const houses = kept.map((h) => {
    let floors = Math.max(1, h.levels);
    if (!h.known) {
      const [i, j] = [Math.floor(h.m[0] / cell), Math.floor(h.m[1] / cell)], round = [-1, 0, 1].flatMap((p) => [-1, 0, 1].flatMap((q) => near.get(`${i + p}/${j + q}`) ?? [])).filter((o) => o.known && Math.hypot(o.m[0] - h.m[0], o.m[1] - h.m[1]) < 45).map((o) => o.levels).sort((p, q) => p - q);
      const usual = round.length > 2 ? round[Math.floor(round.length * (0.25 + 0.4 * luck(...h.m, 3)))] : 1 + (luck(...h.m, 3) > 0.6 ? 1 : 0);
      floors = -(h.size < 26 || alone(h) ? 1 : h.size > 700 ? Math.min(2, usual) : Math.max(1, Math.min(4, usual)));
    }
    const zone = ZONES.findIndex((z) => !z.ring || inside(z.ring, ...h.m)), xs = h.ring.map((p) => p[0]), zs = h.ring.map((p) => p[1]); let on = 0, of = 0;
    for (let x = Math.min(...xs) + 0.5; x < Math.max(...xs); x++) for (let z = Math.min(...zs) + 0.5; z < Math.max(...zs); z++) if (inside(h.ring, x, z)) { const v = wasBuilt(x, z); if (v >= 0) { of++; on += v; } }
    return [builtIn(ZONES[zone], Math.abs(floors), h.size, h.m, of ? on / of : undefined), floors, zone, ...h.ring.flatMap((p) => p.map((v) => Math.round(v * 10)))];
  });
  const file = gzipSync(JSON.stringify({ note: 'Outlines and floors: OpenStreetMap contributors, ODbL, through OpenMapTiles. Years built: a guess (scripts/town/outlines.mjs). Blocks: Planta toponímica da cidade de Coimbra, about 1875-1888, Centro Português de Fotografia, PT/CPF/ALV/002271, CC BY-SA 4.0.', zones: ZONES.map((z) => z.id), houses, blocks }), { level: 9 });
  writeFileSync(FILE, file);
  console.log(`${houses.length} houses, ${Math.round(file.length / 1024)} KB`);
  for (const [i, z] of ZONES.entries()) { const own = houses.filter((h) => h[2] === i), before = (y) => own.filter((h) => h[0] <= y).length; console.log(z.id.padEnd(11), own.length, 'by 1873', before(1873), 'by 1934', before(1934), 'floors known', own.filter((h) => h[1] > 0).length); }
}
