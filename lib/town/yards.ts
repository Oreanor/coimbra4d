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
/** the town is charted this far from the forum, m, and so much round it */
export const REACH = 1950;
const ROUND = 44;
/** a house's own ground goes back from it so far at most, m */
const DEEP = 24;

/** How the yards of a year are kept: the share of them that is paved, those with a garden behind, and what of these is vines or, today, lawn. */
export function habitsOf(year: number) {
  if (year < 500) return { paved: 0.4, garden: 0.5, vines: 0.2, lawn: 0 };
  if (year < 1400) return { paved: 0.03, garden: 0.55, vines: 0.25, lawn: 0 };
  if (year < 1600) return { paved: 0.05, garden: 0.6, vines: 0.25, lawn: 0 };
  if (year < 1850) return { paved: 0.14, garden: 0.62, vines: 0.25, lawn: 0 };
  if (year < 1920) return { paved: 0.4, garden: 0.6, vines: 0.2, lawn: 0.04 };
  if (year < 1960) return { paved: 0.55, garden: 0.55, vines: 0.12, lawn: 0.15 };
  return { paved: 0.9, garden: 0.34, vines: 0.06, lawn: 0.6 };
}

/** Paint earth and gravel into the ground up to and around the graded roadway, unless it has pavements or kerbs. */
export function inLand(way: Pick<Street, 'kind' | 'width' | 'line'>, year: number) {
  if (way.kind === 'bridge' || way.kind === 'steps') return false;
  const { way: of, side, rims } = pavingOf(way, year);
  return (of === 'earth' || of === 'gravel') && !side && !rims && way.line.every(([x, z]) => Math.max(Math.abs(x), Math.abs(z)) < REACH);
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
const inside = (x: number, z: number, ring: readonly P[]) => { let odd = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a = ring[i], b = ring[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) odd = !odd; } return odd; };

/** What stands on a plot: its outline (its front's middle, the way it looks, its width and depth, or a ring), and how its ground is kept. */
type Lot = { at: P; turn: number; w: number; d: number; ring?: readonly P[]; /** trodden so far round it, m */ yard: number; paved: number; grows: number; /** its beds' direction and what they are, as the chart has it */ rows: number; /** its garden: so far behind the house, and past it to either side, m */ deep: number; side: number; /** a house with grounds */ great?: boolean };

/** Great houses that had grounds of their own; a church, a palace or a school stands in the open. */
const GROUNDS = /^(college|loios|saoBento|colegioNovo|inquisition|artesCollege|jeronimoHouse|jeronimoDormitory|monastery|celas|santaClaraVelha|santaClaraNova|santaAna|santaCruz|saoFrancisco|bishopsPalace|romanDomus|hospital|plainRange|donasConvent|queensPalace|queensHospice|santaClaraVelhaSmall)$/;

/** The ground of a town. */
export function yardsOf(town: Town, most = MOST): Yards {
  const { year, houses, monuments, streets, walls } = town, quarters = town.quarters ?? [], habit = habitsOf(year), /** today asphalt ends at a kerb, and what is not paved is green */ laid = year >= 1950, loose = laid ? 0.2 : 1, rim = laid ? 0.35 : 1;
  const plan = pavingsOf(streets, year, town.quarters);
  const ways = streets.filter((s) => s.kind !== 'bridge'), soft = ways.filter((s) => inLand(s, year)), all: P[] = [...houses.map((h) => h.at), ...monuments.map((m) => m.at), ...soft.flatMap((s) => s.line)].filter((p) => Math.max(Math.abs(p[0]), Math.abs(p[1])) < REACH);
  if (!all.length) return { x0: 0, z0: 0, cell: 1, wide: 1, high: 1, data: new Uint8Array([0, 128, 255, 0]) };
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const [x, z] of all) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  x0 -= ROUND; z0 -= ROUND; x1 += ROUND; z1 += ROUND;
  const cell = Math.max(FINEST, Math.sqrt((x1 - x0) * (z1 - z0) / most)), wide = Math.ceil((x1 - x0) / cell), high = Math.ceil((z1 - z0) / cell), n = wide * high;
  /** calls `at(place, x, z)` for the places of a box and so much round it */
  const over = (ax: number, az: number, bx: number, bz: number, more: number, at: (k: number, x: number, z: number) => void) => {
    const i0 = Math.max(0, Math.floor((ax - more - x0) / cell)), i1 = Math.min(wide - 1, Math.floor((bx + more - x0) / cell)), j0 = Math.max(0, Math.floor((az - more - z0) / cell)), j1 = Math.min(high - 1, Math.floor((bz + more - z0) / cell));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) at(j * wide + i, x0 + (i + 0.5) * cell, z0 + (j + 0.5) * cell);
  };

  // ---- how much of a town it is: whole in a close quarter, less where it is loosely built; it ends softly ----
  const BIG = 8, gw = Math.ceil((x1 - x0) / BIG) + 2, gh = Math.ceil((z1 - z0) / BIG) + 2, kind = new Int16Array(gw * gh).fill(-1); let town01 = new Float32Array(gw * gh);
  quarters.forEach((q, n) => {
    if (q.kind === 'farms') return;
    const xs = q.outline.map((p) => p[0]), zs = q.outline.map((p) => p[1]), a = (v: number, o: number) => Math.floor((v - o) / BIG);
    for (let j = Math.max(0, a(Math.min(...zs), z0)); j <= Math.min(gh - 1, a(Math.max(...zs), z0) + 1); j++) for (let i = Math.max(0, a(Math.min(...xs), x0)); i <= Math.min(gw - 1, a(Math.max(...xs), x0) + 1); i++)
      if (inside(x0 + i * BIG, z0 + j * BIG, q.outline)) { kind[j * gw + i] = n; town01[j * gw + i] = q.kind === 'town' ? 1 : 0.35 + 0.65 * Math.min(1, q.built / 0.6); }
  });
  for (let pass = 0; pass < 2; pass++) {
    const next = new Float32Array(gw * gh);
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { let sum = 0, m = 0; for (let b = Math.max(0, j - 1); b <= Math.min(gh - 1, j + 1); b++) for (let a = Math.max(0, i - 1); a <= Math.min(gw - 1, i + 1); a++) { sum += town01[b * gw + a]; m++; } next[j * gw + i] = sum / m; }
    town01 = next;
  }
  const townAt = (x: number, z: number) => { const u = (x - x0) / BIG, v = (z - z0) / BIG, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * gw + i; return (town01[k] * (1 - a) + town01[k + 1] * a) * (1 - b) + (town01[k + gw] * (1 - a) + town01[k + gw + 1] * a) * b; };
  // (most of the chart is open country: it is known for a whole square at once)
  const some = new Uint8Array(gw * gh); for (let k = 0; k + gw + 1 < some.length; k++) some[k] = town01[k] + town01[k + 1] + town01[k + gw] + town01[k + gw + 1] > 0.02 ? 1 : 0;
  const quarterAt = (x: number, z: number): (typeof quarters)[number] | undefined => { const i = Math.round((x - x0) / BIG), j = Math.round((z - z0) / BIG); return i < 0 || j < 0 || i >= gw || j >= gh ? undefined : quarters[kind[j * gw + i]]; };

  // ---- whose ground a place is, and how far it is to his wall ----
  const wall = new Float32Array(n).fill(DEEP), whose = new Int32Array(n).fill(-1), lots: Lot[] = [];
  const rowsOf = (turn: number, seed: number, what: number) => (Math.round((((turn + (lot(seed, 3) < 0.8 ? 0 : 90)) % 180 + 180) % 180) / 180 * 64) % 64) << 2 | what;
  const growsIn = (seed: number) => { const t = lot(seed, 4); return t < habit.lawn ? 3 : t < habit.lawn + habit.vines ? 1 : t < habit.lawn + habit.vines + 0.14 ? 2 : 0; };
  for (const h of houses) {
    const farm = h.kind === 'farm', apart = quarterAt(...h.at)?.kind !== 'town', s = h.seed;
    const domestic = farm || h.kind === 'house' && (!laid || h.floors <= 2);
    const garden = (!laid || domestic) && lot(s, 5) < habit.garden * (apart || farm ? 1.2 : 1);
    lots.push({ at: h.at, turn: h.turn, w: h.w, d: h.d, ring: h.outline, yard: (farm ? 5 : apart ? 2.6 : 2) + lot(s, 1) * (farm ? 5 : 4.5), paved: lot(s, 2) < habit.paved * (farm ? 0.3 : 1) ? 1 : 0, grows: garden ? 1 : 0, rows: rowsOf(h.turn, s, growsIn(s)), deep: 13 + lot(s, 12) * 9, side: lot(s, 11) * (farm || apart ? 6 : 1.5) });
  }
  // (a great house's court is larger, and sooner paved; what lies on the land without cutting it is a garden or a yard itself)
  for (const m of monuments) { if (m.look?.pad === false) continue; const s = Math.round(m.at[0] * 7 + m.at[1] * 131) + 99991; lots.push({ at: m.at, turn: m.turn, w: m.size[0], d: m.size[1], ring: m.outline, yard: 5 + lot(s, 1) * 5, paved: lot(s, 2) < 0.15 + habit.paved ? 1 : 0, grows: GROUNDS.test(m.kind) ? 1 : 0, rows: rowsOf(m.turn, s, growsIn(s)), deep: 20, side: 2, great: true }); }
  lots.forEach(({ at: [ax, az], turn, w, d, ring }, id) => {
    const a = turn * Math.PI / 180, s = Math.sin(a), c = Math.cos(a), far = Math.hypot(w / 2, d) + 1, take = (k: number, off: number) => { if (off < wall[k]) { wall[k] = off; whose[k] = id; } };
    if (ring && ring.length > 2) {
      const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]), m = ring.length, e = new Float64Array(m * 5);
      ring.forEach((p, i) => { const q = ring[(i + 1) % m], dx = q[0] - p[0], dz = q[1] - p[1]; e.set([p[0], p[1], dx, dz, 1 / (dx * dx + dz * dz || 1)], i * 5); });
      over(Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs), DEEP * 0.7, (k, x, z) => {
        let least = Infinity;
        for (let i = 0; i < m * 5; i += 5) { const px = x - e[i], pz = z - e[i + 1], t = clamp((px * e[i + 2] + pz * e[i + 3]) * e[i + 4]), qx = px - e[i + 2] * t, qz = pz - e[i + 3] * t; least = Math.min(least, qx * qx + qz * qz); }
        least = Math.sqrt(least); if (least < wall[k]) take(k, inside(x, z, ring) ? 0 : least);
      });
    } else over(ax - far, az - far, ax + far, az + far, DEEP, (k, x, z) => { const px = x - ax, pz = z - az, u = Math.abs(px * c + pz * s) - w / 2, out = px * s - pz * c, v = Math.max(out, -out - d); take(k, u <= 0 && v <= 0 ? 0 : Math.hypot(Math.max(0, u), Math.max(0, v))); });
  });
  // a convent's close: its plots lie along its longest side, some forty metres by thirty, vines, beds and grass under fruit trees
  const closes = new Map(quarters.filter((q) => q.id.startsWith('cerca')).map((q) => {
    let long = 0, turn = 0; q.outline.forEach((a, i) => { const b = q.outline[(i + 1) % q.outline.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > long) { long = l; turn = Math.atan2(b[0] - a[0], a[1] - b[1]); } });
    return [q, { s: Math.sin(turn), c: Math.cos(turn), turn: turn * 180 / Math.PI }] as const;
  }));
  // the foot of a town wall is walked along, not lived in
  const foot = new Float32Array(n).fill(9);
  const along = (line: readonly P[], closed: boolean, more: number, see: (k: number, off: number, x: number, z: number) => void) => {
    for (let i = 0; i < line.length - (closed ? 0 : 1); i++) {
      const p = line[i], q = line[(i + 1) % line.length], dx = q[0] - p[0], dz = q[1] - p[1], l = 1 / (dx * dx + dz * dz || 1);
      over(Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1]), more, (k, x, z) => { const t = clamp(((x - p[0]) * dx + (z - p[1]) * dz) * l); see(k, Math.hypot(x - p[0] - dx * t, z - p[1] - dz * t), x, z); });
    }
  };
  for (const w of walls) if (w.kind !== 'aqueduct') along(w.line, !!w.closed, w.thick / 2 + 7, (k, off) => { foot[k] = Math.min(foot[k], Math.max(0, off - w.thick / 2)); });

  // ---- the ways: how far to their edge, less than 0 on them ----
  const way = new Float32Array(n).fill(9), stones = new Uint8Array(n);
  const within = (line: readonly P[], see: (k: number, off: number) => void) => {
    const xs = line.map((p) => p[0]), zs = line.map((p) => p[1]), rim = new Map<number, number>();
    along(line, true, 7, (k, off) => { rim.set(k, Math.min(off, rim.get(k) ?? 9)); });
    over(Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs), 0, (k, x, z) => { if (inside(x, z, line)) rim.set(k, -(rim.get(k) ?? 7)); });
    for (const [k, off] of rim) see(k, off);
  };
  for (const s of ways) {
    const { way: of, middle, worn = 0 } = plan.get(s)!, half = s.width / 2, gravel = of !== 'earth';
    const take = (k: number, off: number, mid: number) => { if (off < way[k]) { way[k] = off; if (off < 0) stones[k] = gravel || middle === 'gravel' && mid < worn ? 1 : 0; } };
    if (s.kind !== 'square') { along(s.line, false, half + 7, (k, off) => take(k, off - half, off / half)); continue; }
    if (s.line.length >= 3) within(s.line, (k, off) => take(k, off, 1));
  }
  // (and what a building has paved round itself: nothing grows through its own steps, drives and courts)
  for (const m of monuments) { const ring = pavedOf(m); if (ring.length > 2) within(ring, (k, off) => { if (off < way[k]) { way[k] = off; if (off < 0) stones[k] = 1; } }); }

  // ---- put together ----
  const looks = lots.map(({ turn }) => ({ s: Math.sin(turn * Math.PI / 180), c: Math.cos(turn * Math.PI / 180) }));
  const data = new Uint8Array(n * 4), put = (k: number, bare: number, what: number, edge: number, rows: number) => { data[k * 4] = bare * 255 + 0.5; data[k * 4 + 1] = what * 255 + 0.5; data[k * 4 + 2] = Math.max(0, Math.min(255, 128.5 + edge * 16)); data[k * 4 + 3] = rows; };
  for (let j = 0, k = 0; j < high; j++) for (let i = 0; i < wide; i++, k++) {
    const x = x0 + (i + 0.5) * cell, z = z0 + (j + 0.5) * cell, off = wall[k], to = way[k];
    if (to < 0) { put(k, 1, stones[k] ? 0.25 : 0.5, to, 0); continue; }
    let own: Lot | undefined = whose[k] < 0 ? undefined : lots[whose[k]];
    // (under a roof, or in the court of a great house)
    if (own && off === 0) { put(k, 1, own.paved ? 0 : 0.42, 0, own.rows); continue; }
    const known = some[Math.floor((z - z0) / BIG) * gw + Math.floor((x - x0) / BIG)];
    if (!known && !own && to > 2 && foot[k] > 4) { put(k, 0, 0.5, 8, 0); continue; }
    const town = known ? townAt(x, z) : 0;
    const lived = Math.max(town, own ? 1 - smooth(9, 21, off) : 0), small = rough(x / 4.7, z / 4.7), wide01 = rough(x / 19, z / 19);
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
  if (year === 2026) {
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
        const xs = ring.map(p => p[0]), zs = ring.map(p => p[1]);
        over(Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs), 0, (k, x, z) => {
          if (whose[k] !== id || way[k] <= 0 || !inside(x, z, ring)) return;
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
