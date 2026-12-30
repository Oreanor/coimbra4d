// Whether every building stands on its ground: the land before its front and round its walls against its ground floor, in each year it is there. What is
// more than 1.2 m off has to say why (`floorFrom` in data/monuments.json: on the forum's vaults, on another's roof, measured), and where the land has been
// cut back for a building the hill may not stand up its walls; the ground of a street, a square or a neighbour that stands higher may: that is
// not dug away (scripts/land.mjs). And no street may lie in a pit dug for a building beside it.
//   node --experimental-strip-types scripts/town/floors.mjs [1185 1777 …] [--from=folder with built years; none: public/]
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { CITY_ORIGIN, NEAR_ZOOM } from '../../cities/active.ts';
import { YEARS, waterIn } from '../../lib/town/years.ts';
import { oldLand } from '../oldLand.mjs';
import { PUBLIC, groundOf } from './ground.mjs';

/** how far a floor may be off the ground without a word, m: a few steps, and what the relief of 7 m is unsure by */
export const LOOSE = 1.2;
const UNASKED = 'not asked';
/** how far out from its door and from its walls the ground is asked, m; and how near another building the ground is that one's matter */
const DOOR = 0.5, OUT = 1.5, NEXT = 3;
/** how far from the edge of a street or a square, or from a higher neighbour, the land keeps their height, m: the 8 of scripts/land.mjs and half a pixel of the relief */
const KEPT = 12;

/** m from a place to a building's walls, 0 inside them */
function offWalls({ at, turn, size: [w, d] }, x, z) {
  const a = turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), dx = x - at[0], dz = z - at[1], out = dx * ox + dz * oz;
  return Math.hypot(Math.max(0, Math.abs(dz * ox - dx * oz) - w / 2), Math.max(0, out, -d - out));
}
/** m from a place to the edge of a street or a square, 0 on it */
function offStreet({ kind, line, width }, x, z) {
  const square = kind === 'square'; let far = Infinity, odd = false;
  for (let i = square ? 0 : 1; i < line.length; i++) {
    const [a, b] = line.at(i - 1), [c, d] = line[i], t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2 || 1)));
    far = Math.min(far, Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t)); if (b > z !== d > z && x < (c - a) * (z - b) / (d - b) + a) odd = !odd;
  }
  return square && odd ? 0 : Math.max(0, far - (square ? 0 : width / 2));
}
/** What is amiss with one building whose floor is known. `others`: the buildings of the year; `cut`: whether `ground` is the land as it was made ready for the town, not the bare hill; `streets`: those of the year. */
export function amiss(m, ground, others = [], cut = false, streets = []) {
  const [w, d] = m.size, a = m.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), at = (u, v) => [m.at[0] - oz * u + ox * v, m.at[1] + ox * u + oz * v];
  const along = (from, to, point) => { const n = Math.max(2, Math.ceil(Math.abs(to - from) / 6)); return Array.from({ length: n + 1 }, (_, i) => point(from + (to - from) * i / n)); };
  const [w0, d0] = [w / 2 + OUT, d + OUT], over = (p) => ground(...p) - m.floor, near = others.filter((o) => o !== m && offWalls(o, ...at(0, -d / 2)) < (w + d) / 2 + NEXT);
  const places = [...along(-w / 2, w / 2, (u) => at(u, OUT)), ...along(-w / 2, w / 2, (u) => at(u, -d0)), ...along(0, -d, (v) => at(-w0, v)), ...along(0, -d, (v) => at(w0, v))].filter((p) => !near.some((o) => offWalls(o, ...p) < NEXT)), round = places.map(over);
  const door = at(0, DOOR), before = near.some((o) => offWalls(o, ...door) === 0) ? 0 : over(door), high = Math.max(...round), low = Math.min(...round), said = [], far = (h) => `${Math.abs(h).toFixed(1)} m ${h < 0 ? 'under' : 'over'} its floor`;
  if (!m.floorFrom && Math.abs(before) > LOOSE) said.push(`the ground before its front is ${far(before)}`);
  if (!m.floorFrom && round.length && high < -LOOSE) said.push(`it hangs: the highest ground round it is ${far(high)}`);
  if (!m.floorFrom && round.length && low > LOOSE) said.push(`it is sunk: the lowest ground round it is ${far(low)}`);
  // (cut back or not: this no reason excuses)
  if (cut && d >= 12 && m.look?.pad !== false && high > LOOSE) { const hill = Math.max(...places.filter((p) => !streets.some((s) => s.kind !== 'bridge' && offStreet(s, ...p) < KEPT) && !others.some((o) => o.floor > m.floor && offWalls(o, ...p) < KEPT)).map(over)); if (hill > LOOSE) said.push(`the hill stands up its wall: ground ${far(hill)}`); }
  // (walls that touch others all round: nothing was asked, which is not the same as nothing amiss)
  if (cut && !round.length) said.push(`${UNASKED}: other buildings stand all round it`);
  return said;
}

/** How deep a street has been dug at the worst, m, and where; `bare`: the hill before the town was put on it, undefined where it is not known. Asked is what lies as near a building as the land is cut back for it (scripts/land.mjs), and not what lies inside one. */
export function dug(way, ground, bare, buildings) {
  let deep = 0, at;
  for (let i = 1; i < way.line.length; i++) {
    const [a, b] = way.line[i - 1], [c, d] = way.line[i], n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / 4));
    for (let k = 0; k <= n; k++) { const x = a + (c - a) * k / n, z = b + (d - b) * k / n, was = bare(x, z); if (was === undefined || was - ground(x, z) <= deep) continue; const off = Math.min(...buildings.map((m) => offWalls(m, x, z))); if (off > 0 && off < 15) { deep = was - ground(x, z); at = [Math.round(x), Math.round(z)]; } }
  }
  return { deep, at };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), folder = args.find((v) => v.startsWith('--from='))?.slice(7) ?? PUBLIC, asked = args.filter((v) => /^\d+$/.test(v)).map(Number);
  const why = new Map(JSON.parse(readFileSync(new URL('../../data/monuments.json', import.meta.url), 'utf8')).map((m) => [m.id, m.floorFrom]));
  let bad = 0;
  for (const { id, year } of YEARS) {
    if (asked.length && !asked.includes(year) || !existsSync(`${folder}/${id}/town.json.gz`)) continue;
    const { monuments, streets } = JSON.parse(gunzipSync(readFileSync(`${folder}/${id}/town.json.gz`)).toString()), ground = await groundOf(`${folder}/${id}/dem/${NEAR_ZOOM}`);
    const list = monuments.flatMap((m) => amiss({ ...m, floorFrom: why.get(m.id) }, ground, monuments.filter((o) => o.id !== m.id), true, streets).map((what) => `  ${m.id} (floor ${m.floor}): ${what}`));
    const land = oldLand(CITY_ORIGIN, year), water = waterIn(year) + 0.5;
    // (within 110 m of the river the land is its strand, whatever the hill was: scripts/land.mjs)
    const strand = (x, z) => [30, 70, 110].some((r) => Array.from({ length: 16 }, (_, i) => i * Math.PI / 8).some((a) => ground(x + Math.cos(a) * r, z + Math.sin(a) * r) < water));
    const bare = (x, z) => { const on = land.onHill(x, z); return on && on.counts >= 0.5 && !strand(x, z) ? land.laid(x, z, land.risen(on.h, land.valley(x, z))) : undefined; };
    for (const way of streets) if (way.kind !== 'bridge' && way.kind !== 'square') { const { deep, at } = dug(way, ground, bare, monuments); if (deep > LOOSE) list.push(`  ${way.id}: dug ${deep.toFixed(1)} m into the street at [${at}]`); }
    console.log(`${year}: ${monuments.length} buildings, ${list.filter((v) => !v.includes(UNASKED)).length} amiss, ${monuments.filter((m) => why.get(m.id)).length} off the ground for a given reason`); for (const line of list) console.log(line);
    bad += list.filter((v) => !v.includes(UNASKED)).length;
  }
  if (bad) process.exitCode = 1;
}
