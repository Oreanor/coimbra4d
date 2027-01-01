// The trees of today's streets and squares that the crowns off the air photograph of 2023 do not have (data-in/crowns.py passes by what is small, pale or over the edge of a street).
//   node --experimental-strip-types --no-warnings street_trees.mjs <measured.json> [--write]   -> entries `street-tree-…` of data/greens.json
// <measured.json> is that of street_trees.py: x, z of a tree on the map (© OpenStreetMap contributors, ODbL, 25.12.2026), the radius of its crown in 2025, its middle, the radius in 2023, its genus.
// The kinds are off pictures, group by group: dossiers/era-details-2026.md, ticket 1308.
import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { SPECIES } from '../../../cities/coimbra/flora.ts';
import { sown } from '../../../lib/town/greens.ts';
import { box, bySquares, inside2, offLine, piecesBy, planOf } from '../../../scripts/town/landIndex.mjs';
import { monumentCourts } from '../../../scripts/town/courts.mjs';
import { roadRadius } from '../../../scripts/town/plantClearance.mjs';
const root = new URL('../../../', import.meta.url), J = (f) => JSON.parse(readFileSync(new URL(f, root), 'utf8')), Z = (f) => JSON.parse(gunzipSync(readFileSync(new URL(f, root)))), YEAR = 2026;
const spec = Object.fromEntries(SPECIES.map((s) => [s.id, s]));
/** name, box of the town, the kind, the width of a crown where the photograph gives none (in the shade of houses), the least and the most it may be, what the kind rests on */
const GROUPS = [
  ['navarro', [-300, 285, -10, 545], 'lime', 3.8, 3.2, 5, 'young trees of a narrow crown in the planted strip by the kerb, 6 to 8 m high on the street panorama of 2026; lime or another of that shape (three of them were navarro-young-trees, by Codex, 26.12.2026)', (x, z) => offLine(x, z, [-279, 291.6], [-134, 427]) < 2.6 || offLine(x, z, [-134, 427], [-14, 539]) < 2.6],
  ['navarro-west', [-495, 130, -380, 232], 'ash', 3.2, 2.8, 4.5, 'young thin trees in a row on the quay, about 5 m high on the street panorama of 2026; kind a guess'],
  ['terreiro-da-erva', [-462, -370, -400, -298], 'cherry', 3.6, 3, 7, 'low round crowns close together in the paving; kind a guess'],
  ['rua-larga', [80, 115, 170, 142], 'ash', 5, 4, 7, 'open crowns, yellow in autumn, 7 to 9 m high: photograph of Rua Larga in 2024 in the library (salatinas-5); kind a guess'],
  ['trindade-coelho', [480, -390, 600, -340], 'lime', 5, 4, 10.5, 'limes along the street on the panorama of 2026'],
  ['alexandre-herculano', [452, 20, 518, 210], 'cherry', 4.6, 3.8, 7, 'low trees with round leaves, 4 to 6 m high, on the street panorama; drawn in the shape of a cherry'],
  ['praca-da-republica-north', [474, -98, 570, -78], 'ash', 6, 5, 9, 'maples of 8 to 10 m in squares of the pavement on the street panorama of 2025; drawn in the shape of an ash', (x, z) => z < -85 || x > 550],
  ['praca-da-republica-planes', [440, -98, 560, -10], 'plane', 14, 11, 16, 'great planes round the square, panoramas of 2025 and 2026', (x, z) => z > -85],
  ['sa-da-bandeira', [375, -125, 441, -70], 'plane', 13, 11, 16, 'planes: the map says Platanus'],
  ['oliveira-matos', [388, 15, 430, 64], 'lime', 7, 5, 10, 'kind a guess'],
  ['inquisicao', [-275, -370, -250, -338], 'lime', 7, 6, 9, 'one row with broad crowns before the houses; kind a guess'],
  ['botanico-alameda', [470, 370, 520, 556], 'lime', 3, 2.6, 10.5, 'limes: the map says Tilia; the gaps are planted anew'],
  ['seminario', [455, 570, 550, 600], 'lime', 9, 5, 11, 'limes: the map says Tilia for two'],
  ['venancio-rodrigues', [515, 100, 600, 122], 'ash', 7, 4, 12, 'ashes, or trees with such fine leaves, on both sides: street panorama of 2026'],
  ['aeminium', [-585, 30, -550, 64], 'ash', 3, 2.8, 4, 'young trees; kind a guess'], ['rua-das-ras', [-465, 12, -448, 40], 'orange', 3, 2.6, 4.2, 'small crowns; kind a guess'],
  ['eca-de-queiros', [480, -246, 506, -220], 'cherry', 5, 4, 7, 'kind a guess'], ['mercado', [-98, -294, -42, -279], 'lime', 7, 6, 10, 'kind a guess'],
  ['sofia-north', [-562, -580, -547, -566], 'lime', 7, 5, 10, 'kind a guess'], ['antonio-jose-de-almeida', [280, -455, 305, -446], 'cherry', 3.6, 3, 5, 'kind a guess'],
  ['romal', [-368, 54, -344, 61], 'lime', 8, 6, 10.5, 'kind a guess'], ['gabriel-pereira', [550, -476, 566, -468], 'cherry', 5, 4, 7, 'kind a guess'], ['joao-porto-east', [574, -368, 595, -357], 'cherry', 4.5, 4, 7, 'kind a guess'],
];
const greens = J('data/greens.json').filter((g) => !g.id.startsWith('street-tree-')), list = J('data/streets.json'), streets = (Array.isArray(list) ? list : Object.values(list)[0]).filter((s) => (s.from ?? 0) <= YEAR && (s.to ?? 9999) > YEAR), town = Z('public/today/town.json.gz');
const tall = (id, size) => (spec[id]?.height ?? 0) * size > 2.2, old = J('data/greens.json').filter((g) => g.id.startsWith('street-tree-')).flatMap((g) => g.at);
/** the trees that the built town has (not those of this list) */
function built() {
  const b = gunzipSync(readFileSync(new URL('public/today/plants.bin.gz', root))), h = b.readUInt32LE(0), per = h >>> 24, n = h & 0xffffff, out = [];
  for (let i = 0; i < n; i++) { const s = SPECIES[b[4 + 6 * n + i] >> 3], x = b.readInt16LE(4 + 2 * i) / per, z = b.readInt16LE(4 + 2 * n + 2 * i) / per; if (tall(s.id, b[4 + 7 * n + i] / 127) && !old.some(([u, v]) => Math.hypot(u - x, v - z) < 0.3)) out.push([x, z]); }
  return out;
}
const here = [...built(), ...sown(greens, streets, YEAR, 5000).filter((p) => p.green.onSquare && tall(p.id, p.size)).map((p) => [p.x, p.y])];
const roads = piecesBy(streets.filter((w) => w.kind !== 'square'), (w) => roadRadius(w, YEAR, true)), walls = piecesBy(town.walls, (w) => w.thick / 2 + 0.5), solids = bySquares([...town.houses.map((h) => [h.outline ?? box(h)]), ...town.monuments.filter((m) => !m.look?.open).map((m) => [planOf(m), monumentCourts(m), m.id])].map(([r, c, id]) => ({ r, c, id, x0: Math.min(...r.map((p) => p[0])) - 1.2, x1: Math.max(...r.map((p) => p[0])) + 1.2, y0: Math.min(...r.map((p) => p[1])) - 1.2, y1: Math.max(...r.map((p) => p[1])) + 1.2 })), (o) => [o.x0, o.y0, o.x1, o.y1]);
const edge = (r, x, y) => r.reduce((m, p, i) => Math.min(m, offLine(x, y, p, r[(i + 1) % r.length])), Infinity), why = (x, y) => roads(x, y).some(([a, b, far]) => offLine(x, y, a, b) < far) ? 'road' : walls(x, y).some(([a, b, far]) => offLine(x, y, a, b) < far) ? 'wall' : solids(x, y).some((o) => x > o.x0 && x < o.x1 && y > o.y0 && y < o.y1 && !o.c?.some((c) => inside2(x, y, c)) && (inside2(x, y, o.r) || edge(o.r, x, y) < 1.2)) ? 'house' : '';
/** the nearest place a stem may stand, within so far */
function free(x, y, most = 3.6) { if (!why(x, y)) return [x, y, 0]; for (let r = 0.2; r <= most; r += 0.2) for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12, u = x + r * Math.cos(a), v = y + r * Math.sin(a); if (!why(u, v)) return [u, v, r]; } return null; }
const trees = JSON.parse(readFileSync(process.argv[2], 'utf8')), used = new Set(), out = []; let moved = 0;
for (const [name, [x0, z0, x1, z1], kind, usual, least, most, basis, also] of GROUPS) {
  const sizes = new Map(), log = { have: 0, lost: {}, far: 0 }, full = spec[kind].height * spec[kind].spread;
  for (const [i, [x, z, r25, , , r23]] of trees.entries()) {
    if (used.has(i) || x < x0 || x > x1 || z < z0 || z > z1 || also && !also(x, z)) continue; used.add(i);
    // (two planes of the square, broad in 2023, are dots in 2025: felled and planted anew. Elsewhere a crown not found in 2025 has gone brown, and that of 2023 is taken)
    const r = Math.min(r25 > 1.5 ? r25 : Math.max(r25, r23), 8), anew = name === 'praca-da-republica-planes' && r25 <= 1.5 && r23 >= 4, wide = anew ? 3.6 : Math.min(most, Math.max(least, r ? 2 * r : usual)); if (anew) log.anew = (log.anew ?? 0) + 1;
    if (here.some(([a, b]) => Math.hypot(a - x, b - z) < Math.max(2.4, wide * 0.32))) { log.have++; continue; }
    const at = free(x, z); if (!at) { const k = why(x, z) + ' ' + solids(x, z).filter((o) => x > o.x0 - 4 && x < o.x1 + 4 && z > o.y0 - 4 && z < o.y1 + 4 && (inside2(x, z, o.r) || edge(o.r, x, z) < 4)).map((o) => o.id ?? 'house').join('+'); log.lost[k] = (log.lost[k] ?? 0) + 1; continue; } if (at[2]) moved++; log.far = Math.max(log.far, at[2]);
    const size = Math.max(0.15, Math.round(wide / full * 10) / 10 || 0.15); sizes.set(size, [...sizes.get(size) ?? [], [Math.round(at[0] * 10) / 10, Math.round(at[1] * 10) / 10]]); here.push([x, z]);
  }
  console.log(name, [...sizes].map(([s, l]) => `${kind} ${s} × ${l.length}`).join(', ') || '—', JSON.stringify(log));
  for (const [size, at] of [...sizes].sort((a, b) => a[0] - b[0])) out.push({ id: `street-tree-${name}-${String(size).replace('.', '')}`, kind: 'trees', onSquare: true, at, species: [[kind, 1]], size, from: 2024, trust: 'known', source: `places © OpenStreetMap contributors, ODbL (25.12.2026); there, and as broad, on the DGT orthophoto of 2025; ${basis}. dossiers/era-details-2026.md` });
}
console.log('trees', out.reduce((n, g) => n + g.at.length, 0), 'entries', out.length, 'moved off a roadway or a wall', moved);
if (process.argv.includes('--write')) {
  const p = new URL('data/greens.json', root), s = readFileSync(p, 'utf8'), lines = s.split('\n').filter((l) => !l.includes('{"id": "street-tree-')), i = lines.findIndex((l) => l.includes('{"id": "portagem-trees-2018"')); if (i < 0) throw new Error('no portagem-trees-2018');
  lines.splice(i, 0, ...out.map((g) => JSON.stringify(g).replace(/("[a-zA-Z]+"):/g, '$1: ').replace(/,("[a-zA-Z]+": )/g, ', $1').replace(/(\d),(-?\d)/g, '$1, $2').replace(/\],\[/g, '], [') + ',')); const t = lines.join('\n'); JSON.parse(t); const tmp = new URL('data/greens.json.tmpx', root); writeFileSync(tmp, t); renameSync(tmp, p); console.log('written');
}
