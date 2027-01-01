import { coimbraYards } from '../../cities/coimbra/yards.ts';
import { legacyId } from '#city-defaults';
export { habitsOf } from '../../cities/coimbra/yards.ts';
import { gridVisitor, plotGrid, quarterGrid, type Plot } from './yardGeometry.ts';
import { boxOf, inRing } from '../../src/geometry/planar.ts';
import { yardReach } from '../reach.ts';
import type { P, Street, Town } from './city.ts';
import { pavingOf, pavingsOf } from './paving.ts';

// What lies between the houses. Outside the observed courtyards of 2026 it is a rule. By the doors and along the ways the ground is trodden bare; behind a house is its yard,
// earth or stones by its time, and further back, where the block is deep enough, a kitchen garden or a few vines, as wide as the house or a little wider and set square to it; what nobody uses
// is thin grass with bare patches: no field begins or ends in it for no reason. Only a convent's close is worked from wall to wall, in large plots with paths between. (An ordinary house had at its back a quintal with vegetables and beasts: Trindade, A casa corrente em Coimbra, p. 74; between the houses
// lay walled plots with trees, cortinhais, and ruined ones: papers of the 14th and 15th centuries in Campos 2020.) Which house has what is made up, and is the same each time.
//
// It is one chart over the town, worked out from its houses, ways and walls as it comes in (town.worker.ts), and read by the shader of the land
// (lib/looks/yards.ts, ground.ts) and by the meadow, which leaves the yards bare. The chart also supplies the worn
// verges of the roads and covers the unpaved squares.

/** Four bytes a place, `wide` × `high` of them, `cell` m apart, the first one's middle half a cell in from (`x0`, `z0`), m from the forum:
 *  how bare the ground is trodden; what it is: 0 paved, 64 gravel, 128 earth, 255 a garden; how far to the next wall or way, 1/16 m, 128 at its edge, less on a way;
 *  and in a garden which way its beds run (6 bits, half a turn) and what grows there (2 bits: GROWS). */
export type Yards = { x0: number; z0: number; cell: number; wide: number; high: number; data: Uint8Array };
export const GROWS = ['beds', 'vines', 'fallow', 'lawn'] as const;

/** places on the chart at most; the finest it is drawn, m */
const MOST = 3_600_000, FINEST = 1;
export const REACH = yardReach();
const ROUND = 44;
/** a house's own ground goes back from it so far at most, m */
const DEEP = 24;

/** Paint earth and gravel into the ground up to and around the graded roadway, unless it has pavements or kerbs. */
export function inLand(way: Pick<Street, 'kind' | 'width' | 'line'>, year: number, cityId?: string) {
  if (way.kind === 'bridge' || way.kind === 'steps') return false;
  const { way: of, side, rims } = pavingOf(way, year);
  return (of === 'earth' || of === 'gravel') && !side && !rims && way.line.every(([x, z]) => Math.max(Math.abs(x), Math.abs(z)) < yardReach(cityId));
}

const clamp = (v: number, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lot = (seed: number, n: number) => { let h = Math.imul(seed ^ Math.imul(n + 1, 0x9e3779b1), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 2 ** 32; };
/** A smooth noise about nought, −0.5 … 0.5, its knots a metre apart. */
const KNOTS = Float32Array.from({ length: 4096 }, (_, i) => lot(i, 7) - 0.5);
function rough(x: number, z: number) {
  const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), p = i & 63, q = i + 1 & 63, r = (j & 63) << 6, s = (j + 1 & 63) << 6;
  return (KNOTS[p + r] * (1 - a) + KNOTS[q + r] * a) * (1 - b) + (KNOTS[p + s] * (1 - a) + KNOTS[q + s] * a) * b;
}

/** What stands on a plot: its outline (its front's middle, the way it looks, its width and depth, or a ring), and how its ground is kept. */
type Lot = Plot & {
  yard: number;
  paved: boolean;
  grows: boolean;
  /** Garden direction and crop, packed into one byte. */
  rows: number;
  deep: number;
  side: number;
  great?: boolean;
};

function yardRules(town: Town) {
  if (!town.yards && (!town.cityId || town.cityId === legacyId)) return coimbraYards(town.year);
  const habit = town.yards ?? { paved: 0, garden: 0, vines: 0, lawn: 0, fallow: 0, laid: false };
  return {
    habit, gardenShare: () => habit.garden, pavingShare: () => habit.paved,
    surveyed: !!town.yardCover, isClose: () => false, hasGrounds: () => false,
  };
}

function lotsOf(town: Town, quarterAt: ReturnType<typeof quarterGrid>['quarterAt']) {
  const lots: Lot[] = [];
  const { habit, gardenShare, pavingShare, surveyed, isClose, hasGrounds } = yardRules(town);
  const { laid } = habit;
  function rowsOf(turn: number, seed: number, crop: number) {
    const angle = turn + (lot(seed, 3) < 0.8 ? 0 : 90);
    const direction = Math.round(((angle % 180 + 180) % 180) / 180 * 64) % 64;
    return (direction << 2) | crop;
  }
  function growsIn(seed: number) {
    const t = lot(seed, 4);
    if (t < habit.lawn) return 3;
    if (t < habit.lawn + habit.vines) return 1;
    return t < habit.lawn + habit.vines + habit.fallow ? 2 : 0;
  }

  // (a yard with a wall of its own, scripts/town/cortinhais.mjs, has something growing in it)
  const walled = new Set(town.walls.filter((w) => w.id.startsWith('cortinhal-')).map((w) => +w.id.slice(10)));
  // House indices also identify the surveyed courtyards in the final overlay.
  for (const h of town.houses) {
    const farm = h.kind === 'farm', apart = quarterAt(...h.at)?.kind !== 'town', s = h.seed;
    const garden = lot(s, 5) < gardenShare(h, apart) || walled.has(s);
    lots.push({
      at: h.at, turn: h.turn, w: h.w, d: h.d, ring: h.outline,
      yard: (farm ? 5 : apart ? 2.6 : 2) + lot(s, 1) * (farm ? 5 : 4.5),
      paved: lot(s, 2) < pavingShare(farm) && !walled.has(s),
      grows: garden, rows: rowsOf(h.turn, s, growsIn(s)),
      deep: 13 + lot(s, 12) * 9, side: lot(s, 11) * (farm || apart ? 6 : 1.5),
    });
  }
  for (const m of town.monuments) {
    if (m.look?.pad === false) continue;
    const s = Math.round(m.at[0] * 7 + m.at[1] * 131) + 99991;
    lots.push({
      at: m.at, turn: m.turn, w: m.size[0], d: m.size[1], ring: m.outline,
      yard: 5 + lot(s, 1) * 5, paved: lot(s, 2) < 0.15 + habit.paved,
      grows: hasGrounds(m.kind), rows: rowsOf(m.turn, s, growsIn(s)),
      deep: 20, side: 2, great: true,
    });
  }
  return { lots, habit, laid, rowsOf, growsIn, surveyed, isClose };
}

/** Signed distance to paving (negative on the road), surface and wall clearance. */
function roadCoverage(town: Town, ways: Street[], n: number, over: ReturnType<typeof gridVisitor>) {
  const plan = pavingsOf(town.streets, town.year, town.quarters);
  const foot = new Float32Array(n).fill(9);
  const way = new Float32Array(n).fill(9), stones = new Uint8Array(n);

  type Visit = (k: number, distance: number) => void;
  function along(line: readonly P[], closed: boolean, margin: number, visit: Visit) {
    for (let i = 0; i < line.length - (closed ? 0 : 1); i++) {
      const [x0, z0] = line[i], [x1, z1] = line[(i + 1) % line.length];
      const dx = x1 - x0, dz = z1 - z0, inverse = 1 / (dx * dx + dz * dz || 1);
      over(Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1), margin, (k, x, z) => {
        const t = clamp(((x - x0) * dx + (z - z0) * dz) * inverse);
        visit(k, Math.hypot(x - x0 - dx * t, z - z0 - dz * t));
      });
    }
  }

  function within(ring: readonly P[], visit: Visit) {
    const rim = new Map<number, number>();
    along(ring, true, 7, (k, off) => rim.set(k, Math.min(off, rim.get(k) ?? 9)));
    over(...boxOf(ring), 0, (k, x, z) => {
      if (inRing(x, z, ring)) rim.set(k, -(rim.get(k) ?? 7));
    });
    for (const [k, off] of rim) visit(k, off);
  }

  function take(k: number, off: number, paved: boolean) {
    if (off < way[k]) {
      way[k] = off;
      if (off < 0) stones[k] = paved ? 1 : 0;
    }
  }

  for (const w of town.walls) {
    if (w.kind === 'aqueduct') continue;
    const half = w.thick / 2;
    along(w.line, !!w.closed, half + 7, (k, off) => {
      foot[k] = Math.min(foot[k], Math.max(0, off - half));
    });
  }
  for (const street of ways) {
    const { way: surface, middle, worn = 0 } = plan.get(street)!;
    const half = street.width / 2;
    const paved = (mid: number) => surface !== 'earth' || (middle === 'gravel' && mid < worn);
    if (street.kind !== 'square') {
      along(street.line, false, half + 7, (k, off) => take(k, off - half, paved(off / half)));
    } else if (street.line.length >= 3) {
      within(street.line, (k, off) => take(k, off, paved(1)));
    }
  }
  for (const monument of town.monuments) {
    const ring = pavedOf(monument);
    if (ring.length > 2) within(ring, (k, off) => take(k, off, true));
  }
  return { foot, way, stones };
}

/** The ground of a town. */
export function yardsOf(town: Town, most = MOST): Yards {
  const { year, houses, monuments, streets, quarters = [] } = town;
  const reach = yardReach(town.cityId);
  const ways = streets.filter(s => s.kind !== 'bridge'), soft = ways.filter(s => inLand(s, year, town.cityId));
  const all: P[] = [...houses.map(h => h.at), ...monuments.map(m => m.at), ...soft.flatMap(s => s.line)]
    .filter(([x, z]) => Math.max(Math.abs(x), Math.abs(z)) < reach);
  if (!all.length) return { x0: 0, z0: 0, cell: 1, wide: 1, high: 1, data: new Uint8Array([0, 128, 255, 0]) };
  const [x0, z0, x1, z1] = boxOf(all, ROUND);
  const width = x1 - x0, height = z1 - z0;
  let cell = Math.max(FINEST, Math.sqrt(width * height / most));
  // Rounding both sides up can exceed the pixel budget. Preserve legacy sampling.
  if (reach === Infinity && Math.ceil(width / cell) * Math.ceil(height / cell) > most) {
    const cols = Math.max(1, Math.min(most, Math.round(width / cell)));
    const rows = Math.max(1, Math.floor(most / cols));
    cell = Math.max(width / cols, height / rows) * (1 + Number.EPSILON);
  }
  const wide = Math.ceil(width / cell), high = Math.ceil(height / cell), n = wide * high;
  const over = gridVisitor({ x0, z0, cell, wide, high });
  const { townAt, quarterAt } = quarterGrid(quarters, x0, z0, width, height);

  const { lots, habit, laid, rowsOf, growsIn, surveyed, isClose } = lotsOf(town, quarterAt);
  const loose = laid ? 0.2 : 1, rim = laid ? 0.35 : 1;
  const { wall, whose, looks } = plotGrid(lots, n, DEEP, over);
  // a convent's close: its plots lie along its longest side, some forty metres by thirty, vines, beds and grass under fruit trees
  const closes = new Map(quarters.filter((q) => isClose(q.id)).map((q) => {
    let long = 0, turn = 0; q.outline.forEach((a, i) => { const b = q.outline[(i + 1) % q.outline.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > long) { long = l; turn = Math.atan2(b[0] - a[0], a[1] - b[1]); } });
    return [q, { s: Math.sin(turn), c: Math.cos(turn), turn: turn * 180 / Math.PI }] as const;
  }));
  const { foot, way, stones } = roadCoverage(town, ways, n, over);

  // ---- put together ----
  const data = new Uint8Array(n * 4);
  function put(k: number, bare: number, what: number, edge: number, rows: number) {
    data[k * 4] = bare * 255 + 0.5;
    data[k * 4 + 1] = what * 255 + 0.5;
    data[k * 4 + 2] = clamp(128.5 + edge * 16, 0, 255);
    data[k * 4 + 3] = rows;
  }
  for (let j = 0, k = 0; j < high; j++) for (let i = 0; i < wide; i++, k++) {
    const x = x0 + (i + 0.5) * cell, z = z0 + (j + 0.5) * cell, off = wall[k], to = way[k];
    if (to < 0) { put(k, 1, stones[k] ? 0.25 : 0.5, to, 0); continue; }
    const own: Lot | undefined = whose[k] < 0 ? undefined : lots[whose[k]];
    // (under a roof, or in the court of a great house)
    if (own && off === 0) { put(k, 1, own.paved ? 0 : 0.42, 0, own.rows); continue; }
    const density = townAt(x, z);
    if (density === null && !own && to > 2 && foot[k] > 4) { put(k, 0, 0.5, 8, 0); continue; }
    const lived = Math.max(density ?? 0, own ? 1 - smooth(9, 21, off) : 0), small = rough(x / 4.7, z / 4.7), wide01 = rough(x / 19, z / 19);
    let bare = 0, what = 0.5, rows = own ? own.rows : 0;
    if (lived > 0.02) {
      // nobody's: trodden bare by the walls and the ways, and grass further off; no patches of either for no reason. Today it is all grass
      bare = laid ? 0.12 * lived : lived * clamp(0.86 - 0.62 * smooth(2.5, 12, Math.min(off, to + 1, foot[k] + 2)) + wide01 * 0.3 + small * 0.16, 0.12, 0.9);
      const yard = own?.yard ?? 0, close = closes.size ? closes.get(quarterAt(x, z)!) : undefined;
      // where the ground is worked: behind the house, square to it, and in a close all of it; its edges are soft, for nobody digs to the inch
      let worked = 0;
      if (close && (!own || own.great || off > yard)) {
        const u = x * close.s - z * close.c, v = x * close.c + z * close.s, i = Math.floor(u / 41), j = Math.floor(v / 31), seed = Math.imul(i + 512, 7919) ^ Math.imul(j + 512, 104729), t = lot(seed, 9), path = Math.min(u - i * 41, 41 - (u - i * 41), v - j * 31, 31 - (v - j * 31));
        worked = lot(seed, 5) < 0.9 ? smooth(0.6, 1.8, path + small * 0.8) : 0; rows = rowsOf(close.turn, seed, t < 0.42 ? 2 : t < 0.42 + habit.vines ? 1 : growsIn(seed));
      } else if (own?.grows) {
        const { s, c } = looks[whose[k]], px = x - own.at[0], pz = z - own.at[1], u = Math.abs(px * c + pz * s), back = pz * c - px * s;
        worked = smooth(0, 1.4 * rim, Math.min(own.w / 2 + own.side - u, back - own.d, own.d + own.deep - back) + (small * 0.45 + wide01 * 0.65) * loose);
      }
      const door = own ? 1 - smooth(yard - 1.3 * rim, yard + 1.6 * rim, off + (small * 3.4 + wide01 * 2) * loose) : 0;
      if (worked > 0 && lived > 0.3) {
        // the garden begins behind the yard and keeps off the way; its beds are dug, and between them one walks
        const dug = worked * smooth(yard + 0.4 * rim, yard + 2.2 * rim, off + small * 1.6 * loose) * smooth(rim, 2.6 * rim, to + small * loose) * smooth(1.6, 3, foot[k]) * smooth(0.3, 0.6, lived);
        what = 0.5 + 0.5 * dug; bare = Math.max(bare * (1 - dug), dug * 0.8);
      }
      if (door > 0) { bare = Math.max(bare, door); what = own!.paved ? Math.min(what, 0.5 - 0.5 * smooth(0.45, 0.8, door)) : what; }
      bare = Math.max(bare, (1 - smooth(0.7 * rim, 3.2 * rim, to + small * 2.2 * loose)) * smooth(0.02, 0.4, lived), (1 - smooth(0.8, 3, foot[k] + small * 2)) * 0.9);
    }
    // along a country road only its own verge
    bare = Math.max(bare, 1 - smooth(-0.3, 1.5, to + small * 1.3));
    if (to < 0.8 && what < 0.6) what = Math.min(what, 0.42);
    put(k, bare, what, Math.min(to, off, foot[k]), rows);
  }
  if (surveyed) {
    // The DGT cells are sampled in world coordinates. Never project a patch
    // onto a street, named building, wall or a recently changed footprint.
    for (const [west, north, length] of town.yardCover ?? []) {
      const east = west + Math.abs(length);
      over(west, north, east, north + 1, 0, (k, x, z) => {
        if (x < west || x >= east || z < north || z >= north + 1) return;
        if (way[k] < 2 || foot[k] < 1.5 || wall[k] < 1 || whose[k] < 0 || lots[whose[k]].great) return;
        // Corroborated greenery suppresses paving and invented beds. A bare
        // surface may be gravel or stone. Keep existing paving if present.
        if (length > 0) put(k, 0.12, 0.5, Math.min(way[k], foot[k], wall[k]), 0);
        else if (data[k * 4 + 1] > 45) put(k, 1, 0.35, Math.min(way[k], foot[k], wall[k]), 0);
      });
    }
    // A cut in a single building was treated as under its roof above. Give
    // it the clearance of the INNER walls, also used by the meadow shader.
    houses.forEach(({ courts }, id) => {
      if (!courts) return;
      for (const ring of courts.rings) {
        over(...boxOf(ring), 0, (k, x, z) => {
          if (whose[k] !== id || way[k] <= 0 || !inRing(x, z, ring)) return;
          let edge = Math.min(way[k], foot[k]);
          ring.forEach(([a, b], i) => {
            const [u, v] = ring[(i + 1) % ring.length], dx = u - a, dz = v - b;
            const t = clamp(((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1));
            edge = Math.min(edge, Math.hypot(x - a - t * dx, z - b - t * dz));
          });
          if (courts.ground === 'green') put(k, 0.15, 0.5, edge, 0);
          else if (courts.ground === 'paved') put(k, 1, 0, edge, 0);
          else put(k, 0.85, 0.42, edge, 0);
        });
      }
    });
  }
  // Observed ground and courtyards can split a previously usable plot.
  tidy(data, wide, high, cell);
  // (a built road goes on past the chart: its dusty verge thins out before that)
  const thin = Math.ceil(14 / cell);
  for (let j = 0; j < high; j++) for (let i = 0; i < wide; i++) { const d = Math.min(i, j, wide - 1 - i, high - 1 - j); if (d < thin) data[(j * wide + i) * 4] *= d / thin; else if (i === thin && wide > 2 * thin) i = wide - 1 - thin; }
  return { x0, z0, cell, wide, high, data };
}
/** The ground a building draws and paves itself, m from the forum: its `look.paved`, "x,z x,z …" in its own metres, x to the right as one looks at its front, z out from it. */
export function pavedOf({ at, turn, look }: Pick<Town['monuments'][number], 'at' | 'turn' | 'look'>): P[] {
  if (typeof look?.paved !== 'string') return [];
  const a = turn * Math.PI / 180, s = Math.sin(a), c = Math.cos(a);
  return look.paved.trim().split(/\s+/).map((p) => { const [x, z] = p.split(',').map(Number); return [at[0] - x * c + z * s, at[1] - x * s - z * c]; });
}
/** No garden smaller than this is worth a fence, m² */
const SCRAP = 45;
/** Between two gardens one walks; and what other yards and ways have left of a garden, too small to dig, is grass. */
function tidy(data: Uint8Array, wide: number, high: number, cell: number) {
  const is = (k: number) => data[k * 4 + 1] > 200, n = wide * high, kept = new Uint8Array(n), queue: number[] = [];
  const clear = (k: number, bare: number) => {
    data[k * 4] = Math.min(data[k * 4], bare);
    data[k * 4 + 1] = 128; data[k * 4 + 3] = 0;
  };
  // A filtered sample used to retain the fringe even after the centre
  // had been erased. Only solid plots contribute to the filtered mask.
  for (let k = 0; k < n; k++) {
    if (!is(k)) { if (data[k * 4 + 1] > 128) clear(k, 90); continue; }
    const different = (other: number) => is(other) && data[k * 4 + 3] !== data[other * 4 + 3];
    if ((k % wide < wide - 1 && different(k + 1)) || (k < n - wide && different(k + wide))) clear(k, 150);
  }
  // Opening the mask with a small square removes thin tails and necks
  // before counting areas. Never expand across a path or surveyed cell.
  const span = Math.max(2, Math.ceil(3 / cell));
  for (let j = 0; j <= high - span; j++) for (let i = 0; i <= wide - span; i++) {
    const k = j * wide + i;
    if (!is(k)) continue;
    let fits = true;
    for (let z = 0; fits && z < span; z++) for (let x = 0; x < span; x++) {
      if (!is(k + z * wide + x)) { fits = false; break; }
    }
    if (fits) for (let z = 0; z < span; z++) kept.fill(1, k + z * wide, k + z * wide + span);
  }
  for (let k = 0; k < n; k++) if (!kept[k] && is(k)) clear(k, 60);
  const visit = (k: number) => { if (kept[k]) { kept[k] = 0; queue.push(k); } };
  for (let from = 0; from < n; from++) {
    if (!kept[from]) continue;
    queue.length = 0; visit(from);
    for (let m = 0; m < queue.length; m++) {
      const k = queue[m], i = k % wide;
      if (i > 0) visit(k - 1);
      if (i + 1 < wide) visit(k + 1);
      if (k >= wide) visit(k - wide);
      if (k < n - wide) visit(k + wide);
    }
    if (queue.length * cell * cell >= SCRAP) for (const k of queue) data[k * 4 + 1] = 255;
    else for (const k of queue) clear(k, 60);
  }
}
/** The chart's memory, to be handed over instead of copied. */
export const handedYards = ({ data }: Yards) => [data.buffer];
