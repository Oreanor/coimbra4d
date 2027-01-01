import type { CompoundRoof, House, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, wallOf, type Front } from './castro479.ts';
import { roll, w } from './flores483.ts';
import { door, fenced, leaves, long, made, post, wall, type Run } from './melo616.ts';
import { coat } from './nicolau594.ts';
import { poly, rails } from './bandeira540.ts';
import { bush } from './guarda571.ts';
import { rise, turned } from './surveyKit.ts';
import { GARDEN, LOW, RIM, SUNK, TURN, TURN_TOP } from './augustoYard.ts';

// Travessa Augusto Matos and Travessa Salgueiro Maia, 2026 (ticket 581): two pairs of white houses by the upper lane, a house with a loggia and its sheds by the lower.
// Street panoramas of January 2022 (lower lane) and June 2026 (upper lane), laser of 2024, orthophoto of 2025: sites/coimbra-timeline/dossiers/today/travessa-augusto-matos/README.md
// Heights are over the sea. Walls no street sees carry plain assumed windows or none.

const LEAN = 2092056427, LONG = 1830193644, SHED = 550532592, OCHRE = 1237789824, GARAGE = 1204630479, GREEN = 1086061710, SLATE = 765237779, SHUTTERS = 412134117, PORCH = 1654770665;
/** First corner and number of corners: the plots these notes were taken on. */
const PLOTS: Record<number, readonly [number, number, number]> = { [LEAN]: [-1278.2, 808.4, 4], [LONG]: [-1286, 828.8, 6], [SHED]: [-1287.6, 834.2, 8], [OCHRE]: [-1301, 832.5, 4], [GARAGE]: [-1301, 847.6, 6], [GREEN]: [-1356.1, 848.8, 6], [SLATE]: [-1367.1, 838.9, 4], [SHUTTERS]: [-1360.8, 849.5, 4], [PORCH]: [-1375.3, 840.3, 4] };
/** The map has the edge of the eaves, and the southern pair two metres too near the lane. Walls by two panoramas and the laser; each front of the pairs has a part set back under the same eave. */
const PLACED: Record<number, P[]> = {
  [LONG]: [[-1285.47, 827.4], [-1282.27, 828.3], [-1279.1, 819.8], [-1277.7, 820.2], [-1276.8, 818.4], [-1281.4, 816.6]],
  [SHED]: [[-1287.9, 836], [-1292.9, 836.9], [-1293.7, 841.2], [-1295.5, 840.7], [-1294.5, 838.2], [-1296.6, 838.6], [-1298.7, 844.8], [-1290.9, 847.1]],
  [GREEN]: [[-1357, 850.95], [-1360.3, 851.75], [-1357.35, 865.4], [-1349.2, 863.5], [-1352.3, 852.3], [-1356.45, 853.15]],
  [SLATE]: [[-1367.35, 837.92], [-1363.35, 837.24], [-1363.48, 836.5], [-1359.59, 835.84], [-1361.35, 826.2], [-1369.1, 827.5]],
  [SHUTTERS]: [[-1360.3, 851.75], [-1363.48, 852.55], [-1363.26, 853.42], [-1366.24, 854.16], [-1363.2, 867], [-1357.35, 865.55]],
  [PORCH]: [[-1375.42, 838.29], [-1371.17, 837.58], [-1371.01, 838.57], [-1367.35, 837.95], [-1369.5, 824.9], [-1377.65, 826.2]],
};
const near = (r: P[] | undefined, x: number, z: number, n: number) => r?.length === n && Math.hypot(r[0][0] - x, r[0][1] - z) < 1;
const starts = (r: P[] | undefined, x: number, z: number, n: number) => r?.length === n && r[0][0] === x && r[0][1] === z;
const known = (h: House) => { const p = PLOTS[h.seed]; return !!p && near(h.outline, ...p); };
const done = (h: House) => { const b = PLACED[h.seed]; return b ? starts(h.outline, b[0][0], b[0][1], b.length) : known(h); };
export const augusto581Seeds = Object.keys(PLOTS).map(Number);

export type Plane = (x: number, z: number) => number;
/** A plane at height `y` along the line a-b, climbing `by` towards `c`, as a function of the place. */
const sloped = (a: P, b: P, c: P, y: number, by: number): Plane => { const [p, q, o] = rise([0, 0], [a, b], c, y, by); return (x, z) => o + p * x + q * z; };
/** The two slopes of each gabled house: over the lane and over the garden. */
const SLOPES: Record<number, () => Record<string, Plane>> = {
  [SLATE]: () => { const r = PLACED[SLATE]; return { street: sloped(r[0], r[1], r[4], 106.8, .275), yard: sloped(r[4], r[5], r[0], 106.65, .33) }; },
  [PORCH]: () => { const r = PLACED[PORCH]; return { street: sloped(r[2], r[3], r[4], 108.55, .33), yard: sloped(r[4], r[5], r[0], 108.05, .36) }; },
  [SHUTTERS]: () => { const r = PLACED[SHUTTERS]; return { street: sloped(r[0], r[1], r[4], 107.25, .37), yard: sloped(r[4], r[5], r[0], 106.85, .35) }; },
  [GREEN]: () => { const r = PLACED[GREEN]; return { street: sloped(r[0], r[1], r[2], 106.35, .36), low: sloped(r[4], r[5], r[2], 106.2, .35), yard: sloped(r[2], r[3], r[0], 106.3, .34) }; },
};
const COPE = 98.12;

export function augustoPlot(h: House): House {
  if (!known(h) || h.front || PLACED[h.seed] && done(h) && h.lidar?.compound) return h;
  const r = PLACED[h.seed] ?? h.outline!, o = r[0], of = (f: Plane): RoofPlane => { const y = f(o[0], o[1]); return [f(o[0] + 1, o[1]) - y, f(o[0], o[1] + 1) - y, y]; };
  const roof = (eaves: number, ridge: number, sets: RoofPlane[][], more: Partial<CompoundRoof> = {}): House['lidar'] => { let n = 0; return { eaves, ridge, compound: { slopes: sets.flat(), groups: sets.map(s => s.map(() => n++)), ...more } }; };
  const stack = (x: number, z: number, top: number, a = .35, b = .35) => ({ ring: turned([[x - a, z - b], [x + a, z - b], [x + a, z + b], [x - a, z + b]]), plane: [0, 0, top] as RoofPlane, chimney: true });
  const own: House = { ...h, outline: r, eaves: undefined, beside: undefined }, floored = (floor: number, floors: number, ground: readonly number[]): House => ({ ...own, floor, floors, foot: Math.min(h.foot, ...ground) - .2, land: ground.map(y => Math.round((y - floor) * 100) / 100) });
  switch (h.seed) {
    case LEAN: return { ...floored(91.9, 1, [91.2, 92, 94.7, 94.6]), lidar: roof(95.1, 96.7, [[of(sloped(r[0], r[1], r[2], 95.1, .325))]]) };
    case LONG: return { ...floored(95.1, 1, [95, 95.3, 95.6, 95.5, 95.5, 92.4]), lidar: roof(96.4, 97.8, [[of(sloped(r[5], r[0], r[2], 96.4, .42))]]) };
    case SHED: return { ...floored(94.4, 1, [95.2, 94.4, 94.3, 94.1, 94.1, 93.9, 94.4, 96.4]), lidar: roof(96.5, 98.1, [[of((x, z) => 96.5 + .14 * (x + 1297) + .11 * (z - 839.5))]], { finish: 'limeSmoke' }) };
    case OCHRE: return { ...floored(94.3, 2, [93.6, 94.7, 93, 90.9]), lidar: roof(100.45, 102.55, [[of(sloped(r[0], r[1], r[2], 100.45, .415)), of(sloped(r[2], r[3], r[0], 100.2, .42))]]) };
    case GARAGE: return { ...floored(93.9, 1, [94.3, 93.9, 93.4, 93, 94, 94.2]), lidar: roof(97.05, 97.7, [[of((_, z) => 97.1 + .065 * (z - 838.5))]], { finish: 'red' }) };
    case SLATE: { const s = SLOPES[SLATE](), line = (q: 1 | -1) => sloped([-1369, 834.6], [-1359, 832.95], [-1364, 833.8 + 5 * q], 106.5, 40);
      return { ...floored(98.05, 3, [98.2, 98.1, 98.1, 98, 96.8, 97.2]), lidar: roof(106.65, 109.1, [[of(s.street), of(line(1))], [of(s.yard), of(line(-1))]], { finish: 'slate', caps: [stack(-1360.1, 835.1, 109.1, .3, .3), stack(-1360.1, 829.7, 109.5, .34, .5)] }) }; }
    case PORCH: { const s = SLOPES[PORCH](); return { ...floored(101.5, 2, [101, 101, 101, 100.6, 98.1, 99]), lidar: roof(108.05, 110.4, [[of(s.street), of(s.yard)]], { finish: 'slate', caps: [stack(-1374.5, 837, 110.8, .32, .4), stack(-1377.5, 827.6, 110.3, .32, .4)] }) }; }
    case SHUTTERS: { const s = SLOPES[SHUTTERS](); return { ...floored(97.9, 3, [100.3, 100.5, 100.5, 100.6, 98, 97.9]), lidar: roof(106.85, 109.6, [[of(s.street), of(s.yard)]], { caps: [stack(-1365, 862.4, 110.2, .28, .28), stack(-1361.9, 865, 110.1, .36, .3), stack(-1358.9, 861, 109.9, .24, .24)] }) }; }
    case GREEN: { const s = SLOPES[GREEN](), edge = sloped([-1356.35, 851], [-1353.2, 864.4], [-1360, 858], 106, 40);
      return { ...floored(97.65, 3, [100.1, 100.3, 97.6, 97.6, 99.2, 99.8]), lidar: roof(106.25, 108.4, [[of(s.street), of(s.yard), of(edge)], [of(s.low), of(s.yard)]], { caps: [stack(-1356.2, 853.9, 109.9, .28, .38), stack(-1353.6, 857, 108.9, .22, .22)] }) }; }
  }
  return h;
}

/** A piece of roof that stands out over the walls: tiles above, a white soffit below, a gutter or a board along its edge. */
export const deck = (kit: MeshKit, at: Plane, ring: readonly P[], top: string, edge: string, under = 'white', thick = .17) => {
  const p = ([x, z]: P, d: number) => v3(x, at(x, z) + d, z), c = ring.reduce((s, q) => [s[0] + q[0] / ring.length, s[1] + q[1] / ring.length] as P, [0, 0] as P);
  kit.material = top; kit.fan(ring.map(q => p(q, .08)), v3(0, 1, 0)); kit.material = under; kit.fan(ring.map(q => p(q, .08 - thick)), v3(0, -1, 0));
  kit.material = edge; ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; kit.quad(p(a, .08 - thick), p(b, .08 - thick), p(b, .08), p(a, .08), v3((a[0] + b[0]) / 2 - c[0], 0, (a[1] + b[1]) / 2 - c[1])); });
};
type Wall = ReturnType<typeof wallOf>;
/** A stair along a wall, from height y0 at u0 to y1 at u1, solid down to `foot` or a slab of steps. */
export const flight = (q: Wall, u0: number, u1: number, y0: number, y1: number, d0: number, d1: number, n: number, foot?: number) => { for (let i = 0; i < n; i++) { const a = u0 + (u1 - u0) * i / n, b = u0 + (u1 - u0) * (i + 1) / n, y = y0 + (y1 - y0) * (i + 1) / n; q.slab(Math.min(a, b), Math.max(a, b), foot ?? y - .32, y, d0, d1); } };
/** A railing that climbs with a stair: a rail, or several, and a post at every metre. */
export const climbing = (kit: MeshKit, q: Wall, u0: number, u1: number, y0: number, y1: number, d: number, heights: readonly number[], detail: number, step = 1) => {
  for (const y of heights) poly(kit, q, [[u0, y0 + y - .05], [u1, y1 + y - .05], [u1, y1 + y], [u0, y0 + y]], d - .02, d + .02);
  const n = Math.max(1, Math.round(Math.abs(u1 - u0) / (detail ? 1.2 : step))), high = heights[heights.length - 1]; for (let i = 0; i <= n; i++) { const t = i / n, u = u0 + (u1 - u0) * t, y = y0 + (y1 - y0) * t; q.slab(u - .018, u + .018, y, y + high - .03, d - .018, d + .018); }
};
/** Level bars between posts, as on the green balcony. */
const level = (q: Wall, a: number, b: number, y: number, heights: readonly number[], d: number) => { for (const v of heights) q.slab(a, b, y + v - .045, y + v, d - .02, d + .02); const n = Math.max(1, Math.round((b - a) / 1.1)); for (let i = 0; i <= n; i++) { const u = a + (b - a) * i / n; q.slab(Math.max(a, u - .02), Math.min(b, u + .02), y, y + heights[heights.length - 1], d - .02, d + .02); } };
const shift = (a: P, n: P, d: number): P => [a[0] + n[0] * d, a[1] + n[1] * d];
/** The eaves of a pair: a straight one over a front with a part set back, one over the garden, and the overhang of the free gable. `s` runs along the street front from its free end. */
function overhang(kit: MeshKit, r: readonly P[], street: Plane, yard: Plane, free: readonly [P, P], party: readonly [P, P], out: number, lap: number, deep: number, ridge: P, tile: string, edge: string) {
  const [a, b] = free, [c, d] = party, u: P = (([x, z]) => { const l = Math.hypot(x, z); return [x / l, z / l]; })([a[0] - c[0], a[1] - c[1]]), n: P = (([x, z]) => { const l = Math.hypot(x, z); return [x / l, z / l]; })([a[0] - b[0], a[1] - b[1]]);
  void r;
  deck(kit, street, [c, a, shift(a, n, out), shift(c, n, out)], tile, edge); deck(kit, yard, [d, b, shift(b, n, -out), shift(d, n, -out)], tile, edge);
  // over the part set back
  if (deep) deck(kit, street, [a, shift(a, n, -deep), shift(shift(a, u, -4.2), n, -deep), shift(a, u, -4.2)], tile, edge);
  const g: P = ridge; deck(kit, street, [shift(a, n, out), shift(shift(a, n, out), u, lap), shift(g, u, lap), g], tile, edge); deck(kit, yard, [g, shift(g, u, lap), shift(shift(b, n, -out), u, lap), shift(b, n, -out)], tile, edge);
}
const bare = (r: readonly P[]) => Object.fromEntries(r.map((_, i) => [i, [] as Hole[]]).slice(1));
const SMALL = { frame: 'white', grid: [2, 1] as const }, LATTICE = { frame: 'white', grid: [6, 3] as const }, LEAVES = { frame: 'white', grid: [6, 5] as const }, BROWN = { frame: 'timberDark', grid: [3, 1] as const };
const shades = (u0: number, u1: number, y0: number, y1: number, drop = 1, frame = 'white'): Hole => roll((u0 + u1) / 2, (u1 - u0) / 2, y0, y1, drop, { frame, grid: [2, 1], rollerFinish: 'limeFaint' });
const span = (u0: number, u1: number, y0: number, y1: number, more: Partial<Hole> = SMALL): Hole => w((u0 + u1) / 2, (u1 - u0) / 2, y0, y1, more);

/** The end of the lane: a level place on a concrete wall with a grey railing, and the low ground before it. */
function turning(kit: MeshKit, detail: number) {
  const on = (m: string) => { kit.material = m; }, inside: P = [-1352, 845], [a, b, c, d] = TURN, up = (p: P, y: number) => v3(p[0], y, p[1]);
  on('asphalt'); kit.fan([up(a, TURN_TOP + .16), up([-1352, a[1]], TURN_TOP), up(b, TURN_TOP), up(c, TURN_TOP), up([-1352, d[1]], TURN_TOP), up(d, TURN_TOP + .16)], v3(0, 1, 0));
  // laid on for 0.7 m beneath the edge of the land round it
  on('lawn'); for (const q of LOW) kit.fan(q.filter((p, k) => !k || p !== q[k - 1]).map(([x, z, y]) => v3(x, y, z)), v3(0, 1, 0));
  for (const [p, q] of RIM) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n: P = [(q[1] - p[1]) / l * .7, (p[0] - q[0]) / l * .7], out = ([x, z]: readonly [number, number, number]) => Math.hypot(x + n[0] + 1349.5, z + n[1] - 839) > Math.hypot(x - n[0] + 1349.5, z - n[1] - 839) ? 1 : -1, t = out([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0]); kit.quad(v3(p[0], p[2], p[1]), v3(q[0], q[2], q[1]), v3(q[0] + n[0] * t, q[2] - .05, q[1] + n[1] * t), v3(p[0] + n[0] * t, p[2] - .05, p[1] + n[1] * t), v3(0, 1, 0)); }
  for (const [p, q, foot] of [[[-1356.6, 841.3], b, 95.6], [b, c, 95.6], [c, [-1349.4, 849.1], 96]] as const) {
    const w = wallOf(kit, [p as P, q as P, inside], 0); on('concrete'); w.slab(0, w.l, foot, 99.75, -.12, .13); on('limeSmoke'); w.slab(0, w.l, 100.62, 100.68, -.03, .03); w.slab(0, w.l, 99.86, 99.9, -.02, .02);
    const n = Math.round(w.l / (detail === 2 ? 1 : detail ? .5 : .16)); for (let i = 0; i <= n; i++) { const u = w.l * i / n, t = detail ? .02 : i % 9 ? .009 : .025; w.slab(Math.max(0, u - t), Math.min(w.l, u + t), 99.75, 100.62, -t, t); }
  }
  if (detail < 2) for (const [x, z, r, y] of [[-1354, 839.4, 1.2, 3.2], [-1352, 838.2, 1.3, 2.6], [-1354, 836.4, 1.3, 3], [-1351.6, 835.4, 1.2, 2.3], [-1349.8, 833.6, 1, 1.9]] as const) bush(kit, x, z, 96.4, r, y);
}
/** Dark lid on two stones over the mouth of a chimney. */
export const lid = (kit: MeshKit, x: number, z: number, y: number, a: number, b: number) => { const q = wallOf(kit, [[x - a - .1, z], [x + a + .1, z], [x, z - 3]], 0); kit.material = 'limeFaint'; q.slab(.12, .24, y - .02, y + .22, -b, b); q.slab(2 * a - .04, 2 * a + .08, y - .02, y + .22, -b, b); kit.material = 'slateDark'; q.slab(0, 2 * a + .2, y + .22, y + .3, -b - .1, b + .1); };

/** Eastern house of the northern pair: a wall in two planes, balconies on both floors of the part set back, the garden two metres under the lane. */
function slate(h: House): Front {
  const r = h.outline!, L = long(r), s = SLOPES[SLATE]();
  return made({ length: L, floor: h.floor, tops: [100.6, 103.8, 106.75], holes: [span(1.22, 3.05, 100.72, 102.9, LEAVES), span(1.22, 3.05, 104.87, 105.95, LATTICE)],
    more: { ...bare(r), 2: [door(1.2, .55, 98.1, 100.1, 'dark'), span(.45, 2.15, 100.72, 102.88, LEAVES), span(.45, 2.15, 103.95, 105.85, LEAVES)], 3: [door(5.6, .5, 101.45, 103.5, 'timber')], 4: [span(1.2, 2.5, 101.6, 102.8), span(4.8, 6.1, 101.6, 102.8), span(1.2, 2.5, 104.8, 105.9), span(4.8, 6.1, 104.8, 105.9)] },
    look: { wall: 'white', band: 'white', wide: .05, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const b = side(2), e = side(3), run: Run = { kit, detail, back: [-1363, 830] }, on = (m: string) => { kit.material = m; };
      overhang(kit, r, s.street, s.yard, [[-1359.47, 836.58], r[4]], [r[0], r[5]], .85, 1.05, .76, [-1360.05, 833.15], 'slate', 'slateDark');
      // The step between the two halves of the roof
      const top = (x: number, z: number) => v3(x, s.yard(x, z), z), low = (x: number, z: number) => v3(x, s.street(x, z), z); on('white'); kit.quad(low(-1368.1, 834.4), low(-1360.1, 833.12), top(-1360.1, 833.12), top(-1368.1, 834.4), v3(.16, 0, .98));
      on('white'); f.slab(.6, 3.75, 100.42, 100.6, 0, .85); b.slab(-.05, b.l + .1, 100.42, 100.6, 0, 1.25); b.slab(-.05, b.l + .1, 103.66, 103.84, 0, 1.25); on('limeTerra'); f.slab(.65, 3.7, 100.6, 100.66, 0, .8); b.slab(0, b.l + .05, 100.6, 100.66, 0, 1.2);
      on('iron'); rails(f, .65, 3.7, 100.66, 101.5, .8, detail, .16); for (const y of [100.66, 103.84]) rails(b, 0, b.l + .05, y, y + .88, 1.2, detail, .16);
      // Up along the end wall to the door on the other side: a few steps and a landing on a white wall
      on('limeAsh'); flight(e, -.1, 1.5, 100.6, 101.42, 0, 1.1, 5, 97); e.slab(1.5, 6.6, 97, 101.42, 0, 1.1); on('iron'); climbing(kit, e, -.1, 1.5, 100.65, 101.42, 1.06, [.9], detail, .16); rails(e, 1.5, 6.55, 101.42, 102.32, 1.06, detail, .16);
      if (detail < 2) for (const [q, u, y] of [[b, 2.75, 102.9], [b, 2.75, 105.9], [f, .45, 102.7]] as const) { on('timberDark'); q.block(u - .06, u + .06, y - .28, y, .05, .18); }
      lid(kit, -1360.1, 835.1, 109.1, .3, .3); lid(kit, -1360.1, 829.7, 109.5, .34, .5);
      // The floor of the sunk garden and its bank towards the neighbour
      on('lawn'); kit.fan(GARDEN.map(([x, z]) => v3(x, SUNK, z)), v3(0, 1, 0)); wall(run, GARDEN[0], [-1367.35, 837.95], [97.7, 97.7], [101.1, 101.1], 'limeGrey', 'limeGrey'); wall(run, GARDEN[1], [-1358.35, 836], [97.7, 97.7], [99.7, 99.3], 'limeGrey', 'limeGrey');
      if (detail < 2) for (const [x, z, a, y] of [[-1365, 841.6, 1, 3.1], [-1363.6, 842.3, .8, 2.7], [-1360.6, 841.2, 1.15, 3], [-1359, 842, .7, 2.6]] as const) bush(kit, x, z, SUNK - .1, a, y);
      // Low wall, green iron, the pillar of the meters, gates of the walk and of the drive
      const p = (u: number): P => [-1369.8 + .9885 * u, 844.4 - .1502 * u], g = 'limeGrey'; fenced(run, p(3.45), p(7.6), [97.6, 97.6], [101.45, 101.25], .32, g, g, 'ironGreen'); fenced(run, p(7.6), p(10.45), [97.6, 97.6], [101.25, 101.05], .32, g, g, 'ironGreen'); post(run, p(7.6), 99.6, 101.75, g, .17);
      on(g); const m = wallOf(kit, [p(10.45), p(11.35), run.back], 0); m.slab(0, m.l, 97.6, 101.5, -.2, .2); leaves(run, p(11.45), p(12.3), 99.9, 101.35, 100.6, 'ironGreen'); post(run, p(12.38), 99.4, 101.35, g, .12); leaves(run, p(12.5), p(13.85), 99.8, 101.4, 100.4, 'ironGreen'); post(run, p(13.97), 99.3, 101.4, g, .15);
    } });
}

/** Western house of the northern pair: a balcony with flowers over a porch of stone and grey tiles, white turned bars along the lane. */
function porch(h: House): Front {
  const r = h.outline!, L = long(r), s = SLOPES[PORCH](), stone = 'limeSand', low = [door(1, .3, 101.5, 103.95, 'timberDark'), shades(2.46, 3.81, 101.9, 104, 1)], high = [span(.35, .82, 106.25, 106.9, { frame: 'timberDark', grid: [1, 1] }), span(2.47, 3.79, 104.72, 106.5, { frame: 'timberDark', grid: [3, 1] })];
  return made({ length: L, floor: h.floor, tops: [104.55, 108.5], holes: [...low, ...high],
    more: { ...bare(r), 2: [span(.5, 1.9, 102, 103.7, BROWN), span(.86, 2.45, 105.96, 107.05, BROWN)], 4: [shades(.9, 2.2, 102.5, 103.7, .4), shades(5.6, 7.1, 102.5, 103.7, .3), door(1.6, .8, 104.6, 106.7, 'timberDark'), shades(5.6, 7.1, 105.7, 106.95, 1)] },
    look: { wall: 'white', band: 'white', wide: .04, frame: 'timberDark' },
    draw: ({ kit, f, side, detail }) => {
      const n = side(4), run: Run = { kit, detail, back: [-1372, 830] }, on = (m: string) => { kit.material = m; };
      overhang(kit, r, s.street, s.yard, [[-1375.28, 839.28], r[5]], [r[3], r[4]], .9, .9, 1, [-1376.55, 832.5], 'slate', 'slateDark');
      lid(kit, -1374.5, 837, 110.8, .32, .4); lid(kit, -1377.5, 827.6, 110.3, .32, .4);
      // Stone on the walls of the porch and on the pier of the balcony
      coat(kit, f, stone, 1.32, L - .02, 101.5, 104.5, low, .05); on(stone); f.block(1.05, 1.32, 101.5, 108.1, 0, .2); if (detail < 2) { on('limeTan'); for (let y = 101.95; y < 104.4; y += .45) for (const [a, b] of [[1.32, 2.4], [3.87, L - .02]]) f.block(a, b, y, y + .02, .05, .06); }
      // The balcony: a white tray with boxes of flowers, a light rail over it
      on('white'); f.slab(1.1, 4.95, 104.5, 104.62, 0, 1.55); f.slab(1.1, 4.95, 104.62, 105.6, 1.43, 1.55); f.slab(1.1, 1.2, 104.62, 105.6, 0, 1.43); on('ironWhite'); rails(f, 1.12, 4.93, 105.6, 106.05, 1.49, detail, .5);
      if (detail < 2) { on('hedge'); for (let i = 0; i < 9; i++) f.slab(1.3 + i * .39, 1.56 + i * .39, 105.6 - .2 * (i % 3), 105.82 + .08 * (i % 2), 1.4, 1.68); }
      const roof: Plane = (x, z) => { const [a, c] = [f.point(0, 0), f.point(0, 1)], d = (x - a[0]) * (c[0] - a[0]) + (z - a[1]) * (c[1] - a[1]); return 105.05 - .29 * d; };
      deck(kit, roof, [f.point(-.9, .05), f.point(L, .05), f.point(L, 1.1), f.point(6.15, 1.1), f.point(6.15, 3), f.point(-1.3, 3), f.point(-1.3, .05)], 'slate', 'slateDark', 'timberHoney');
      on('white'); f.slab(-.45, 6, 97.9, 101.38, 0, 2.5); on('limeTerra'); f.slab(-.45, 6, 101.38, 101.5, 0, 2.5); on(stone); f.slab(-.42, -.05, 101.5, 104.2, 1.5, 2.45); f.slab(4.5, 4.85, 101.5, 104.2, 2.1, 2.45);
      on('limeTerra'); for (let i = 0; i < 4; i++) f.slab(-.3, 1, 100, 101.38 - .15 * i, 2.5 + .3 * i, 2.5 + .3 * (i + 1)); on('ironWhite'); rails(f, 1.1, 5.95, 101.5, 102.4, 2.42, detail, .17);
      const end = wallOf(kit, [f.point(5.95, 2.42), f.point(5.95, 1.05), f.point(3, 1)], 0); rails(end, 0, end.l, 101.5, 102.4, 0, detail, .17); const way = wallOf(kit, [f.point(-.32, 2.5), f.point(-.32, 3.7), f.point(2, 3)], 0), flip = Math.hypot(way.point(0)[0] - f.point(-.32, 2.5)[0], way.point(0)[1] - f.point(-.32, 2.5)[1]) > .1; climbing(kit, way, flip ? way.l : 0, flip ? 0 : way.l, 101.5, 100.9, 0, [.9], detail, .17);
      // Terrace at the back: the laser has it, no street sees it
      on('white'); n.slab(.1, 3, 104.42, 104.58, 0, 1.7); on('iron'); rails(n, .12, 2.98, 104.58, 105.5, 1.65, detail, .18);
      // White wall with turned bars, a walk gate, the hedge towards the next garden
      const p = (u: number): P => [-1369.8 + .9885 * u, 844.4 - .1502 * u], white = 'white'; fenced(run, p(-7.5), p(-4.4), [100.6, 100.6], [102.3, 102.1], .65, white, white, 'ironWhite'); leaves(run, p(-4.2), p(-3.35), 101.3, 102.65, 101.9, 'ironWhite'); fenced(run, p(-3.2), p(.05), [100.4, 100.2], [101.95, 101.9], .6, white, white, 'ironWhite'); fenced(run, p(.05), p(3.35), [100.2, 97.6], [101.75, 101.6], .6, white, white, 'ironWhite');
      for (const [u, y] of [[-4.35, 102.85], [-3.22, 102.85], [.05, 102.6], [3.37, 102.3]]) post(run, p(u), 100, y, white, .18);
      if (detail === 2) return;
      on('hedge'); const hedge = wallOf(kit, [[-1377.6, 845.2], [-1376.9, 840.6], [-1370, 842]], 0); for (let i = 0; i < 4; i++) hedge.slab(hedge.l * i / 4, hedge.l * (i + 1) / 4, 100.5, 102.9 + .15 * (i % 2), -.5, .4); for (const [x, z, a, y] of [[-1368.9, 841.4, 1.3, 4.1], [-1371.6, 842.6, .7, 1.5], [-1370.2, 842.8, .5, .9]] as const) bush(kit, x, z, 100.7, a, y);
    } });
}

/** Western house of the southern pair: green louvred shutters, a black balcony in the part set back, a tiled porch towards the garden. */
function shutters(h: House): Front {
  const r = h.outline!, L = long(r), s = SLOPES[SHUTTERS](), green = 'doorGreen', leaf = (u0: number, u1: number, y0: number, y1: number): Hole => w((u0 + u1) / 2, (u1 - u0) / 2, y0, y1, { pane: 'shutter', colour: green, frame: 'white' });
  return made({ length: L, floor: h.floor, tops: [100.75, 103.8, 107.2], holes: [leaf(1, 2.31, 102.1, 103.15), span(1.02, 1.65, 104.82, 105.85, { frame: 'white', grid: [1, 1] })],
    more: { ...bare(r), 2: [door(1.15, .5, 100.85, 103.1, green), span(.62, 1.27, 103.95, 105.85, { frame: 'white', grid: [1, 2] })], 4: [door(1.1, .5, 98, 100.1, green), shades(3.4, 4.9, 98.9, 100.1, .5), door(1.3, .55, 101.05, 103, 'timber'), span(3.2, 4.8, 101.6, 102.9), span(3.5, 4.3, 104.8, 105.9)] },
    look: { wall: 'white', band: 'white', wide: .04, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const b = side(2), n = side(4), run: Run = { kit, detail, back: [-1361, 860] }, on = (m: string) => { kit.material = m; }, louvre = (q: Wall, u0: number, u1: number, y0: number, y1: number) => { on(green); q.block(u0, u1, y0, y1, .03, .08); if (!detail) { on('ironGreen'); for (let y = y0 + .1; y < y1 - .08; y += .09) q.block(u0 + .06, u1 - .06, y, y + .025, .08, .095); } };
      overhang(kit, r, s.street, s.yard, [[-1366.44, 853.3], r[4]], [r[0], r[5]], .6, .9, .88, [-1365.15, 859.6], 'tile', green);
      louvre(f, .4, 1.01, 104.8, 105.87); louvre(f, 1.66, 2.29, 104.8, 105.87); louvre(b, 1.29, 1.92, 103.9, 105.87); louvre(n, 2.85, 3.46, 104.8, 105.92); louvre(n, 4.34, 4.95, 104.8, 105.92);
      on('iron'); rails(f, 1, 2.4, 104.5, 104.75, .28, detail, .12); if (detail < 2) { on('limeMadder'); f.slab(1.1, 1.65, 104.56, 104.7, .05, .25); f.slab(1.72, 2.3, 104.56, 104.7, .05, .25); }
      on('white'); b.slab(-.02, 2.55, 103.66, 103.84, 0, 1.45); on('iron'); rails(b, .02, 2.51, 103.84, 104.74, 1.4, detail, .13); { const e = wallOf(kit, [b.point(2.51, 1.4), b.point(2.51, 0), b.point(0, .5)], 0); rails(e, 0, e.l, 103.84, 104.74, 0, detail, .13); }
      // Porch over the garden: a slab on piers, a lean-to of tiles over it
      on('limeAsh'); n.slab(.2, n.l - .1, 100.68, 100.95, 0, 2.4); for (const u of [.25, n.l / 2, n.l - .4]) { n.slab(u, u + .28, 97.2, 100.68, 2.1, 2.38); n.slab(u, u + .2, 100.95, 103.15, 2.14, 2.34); } on('iron'); rails(n, .25, n.l - .15, 100.95, 101.85, 2.34, detail, .16);
      const lean: Plane = (x, z) => { const a = n.point(0, 0), c = n.point(0, 1); return 104.15 - .36 * ((x - a[0]) * (c[0] - a[0]) + (z - a[1]) * (c[1] - a[1])); }; deck(kit, lean, [n.point(.05, 0), n.point(n.l, 0), n.point(n.l, 2.6), n.point(.05, 2.6)], 'tile', green);
      // Panel and tank of hot water on the slope over the garden
      if (detail < 2) { const x = -1363.5, z = 862.9, y = s.yard(x, z), q = wallOf(kit, [[x - .9, z + .9], [x + .9, z + .45], [x, z - 2]], 0); on('slateDark'); poly(kit, q, [[.1, y - .1], [1.75, y - .1], [1.75, y + .05], [.1, y + .05]], -.2, .9); on('limeSmoke'); q.slab(.1, 1.75, y + .75, y + 1.2, -.75, -.3); q.slab(.2, .26, y, y + .8, -.7, -.3); q.slab(1.6, 1.66, y, y + .8, -.7, -.3); }
      // Along the lane
      const A: P = [-1360.7, 850.1], B: P = [-1363.65, 850.6], C: P = [-1366.85, 851.2], g = 'limeFaint'; fenced(run, A, B, [99.6, 99.8], [101.05, 101.2], .72, g, g, 'iron'); fenced(run, B, C, [99.8, 100.1], [101.2, 101.45], .72, g, g, 'iron'); leaves(run, [-1367, 851.25], [-1368, 851.45], 100.6, 102.1, 101.3, 'ironGreen'); for (const [p, y] of [[A, 102.05], [B, 102.1], [C, 102.3]] as const) post(run, p, 99.6, y, g, .16);
      const gap = wallOf(kit, [[-1360.55, 850.2], [-1360.3, 851.7], [-1364, 851]], 0); on('doorGreen'); gap.slab(0, gap.l, 99.8, 102.4, -.04, .04);
      if (detail < 2) for (const [x, z, a, y] of [[-1361.3, 851, .45, 1.9], [-1364.4, 852, .8, 2.7], [-1365.6, 852.5, .75, 2.5], [-1362.6, 851.3, .4, 1.6]] as const) bush(kit, x, z, 100.3, a, y);
    } });
}

/** Eastern house of the southern pair: over a garage door a long green balcony, its stair turning on a landing; three floors of trays towards the gardens. */
function green(h: House): Front {
  const r = h.outline!, L = long(r), s = SLOPES[GREEN](), edge = 'limeSmoke', E = long(r, 3);
  return made({ length: L, floor: h.floor, tops: [100.05, 103, 106.3], holes: [shades(.9, 2.55, 100.45, 102.47, 1), span(.94, 2.51, 103.05, 104.88, { frame: 'timberDark', grid: [2, 1] })],
    more: { ...bare(r), 2: [door(2.3, 1.15, 97.7, 99.76, 'doorGreen'), span(3.7, 4.4, 99.05, 99.76, { frame: 'timberDark', grid: [2, 1] }), door(6, .85, 97.7, 99.78, 'doorGreen'), ...[100.15, 103.05].flatMap((y, i) => [shades(.35, 1.5, y + 1, y + 2.1, i ? 1 : .35), door(2.02, .37, y, y + 2.1, 'timberDark'), shades(2.88, 4.33, y + .95, y + 2.1, i ? .1 : .4, 'timberDark'), shades(5.6, 7.05, y + 1, y + 2.1, i ? .3 : .45, 'timberDark')])],
      3: [[99.24, 99.8], [101.64, 102.22], [104.44, 105], [106.7, 107.24]].map(([a, b], i) => shades(4.6, 5.4, a, b, i === 1 || i === 2 ? .4 : .02, 'timberDark')), 4: [shades(.92, 2.37, 101.4, 102.45, 1), shades(.92, 2.37, 104.08, 105.1, .25, 'timberDark')] },
    look: { wall: 'limeFaint', band: 'limeFaint', wide: .04, frame: 'timberDark' },
    draw: ({ kit, f, side, detail }) => {
      const back = side(2), end = side(3), cut = side(4), run: Run = { kit, detail, back: [-1355, 860] }, on = (m: string) => { kit.material = m; }, iron = 'ironGreen';
      // Eaves: the western half stands higher, the lower one runs on over the set-back part to the gable
      const n: P = [-.236, -.972], u: P = [.972, -.236], m: P = [-1356.35, 851], k: P = [-1352.65, 852.3];
      deck(kit, s.street, [r[1], r[0], shift(shift(r[0], u, .55), n, 0), shift(shift(r[0], u, .55), n, .7), shift(r[1], n, .7)], 'tile', edge); deck(kit, s.street, [shift(r[0], u, .55), r[0], [-1355.1, 858.1], shift([-1355.1, 858.1], u, .5)], 'tile', edge); void m; void k;
      deck(kit, s.low, [r[5], r[4], shift(r[4], n, .6), shift(r[5], n, .6)], 'tile', edge); deck(kit, s.yard, [r[2], r[3], shift(r[3], n, -.55), shift(r[2], n, -.55)], 'tile', edge);
      const top: P = [-1350.75, 857.9]; deck(kit, s.low, [shift(r[4], n, .6), shift(shift(r[4], n, .6), u, .3), shift(top, u, .3), top], 'tile', edge); deck(kit, s.yard, [top, shift(top, u, .3), shift(shift(r[3], n, -.55), u, .3), shift(r[3], n, -.55)], 'tile', edge);
      turning(kit, detail);
      // Bare plaster in the gable, a joint over the ground floor
      on('limeSmoke'); poly(kit, end, [[0, 105.9], [E, 106.05], [E, 106.2], [E * .505, 108.1], [0, 106.3]].map(([a, y]) => [a, y] as const), 0, .012); on('limeGrey'); end.block(0, E, 101.47, 101.52, 0, .02); on('white'); end.block(4.5, 5.5, 106.6, 106.66, 0, .05);
      // Balcony over the garage and its stair: up to a landing by the lane, back along the wall
      on('limeAsh'); f.slab(-.2, L, 102.88, 103.24, 0, 1.2); on(iron); level(f, -.15, L - .05, 103.24, [.18, .36, .54], 1.15); if (detail < 2) for (let i = 0; i < 4; i++) { on('doorGreen'); f.slab(.25 + i * .78, .72 + i * .78, 103.3, 103.45, .9, 1.1); on('hedge'); f.slab(.28 + i * .78, .69 + i * .78, 103.45, 103.65, .92, 1.08); }
      const q = wallOf(kit, [[-1357.15, 850.7], [-1352.1, 849.5], [-1354, 856]], 0), near = Math.hypot(q.point(0)[0] + 1357.15, q.point(0)[1] - 850.7) < .1, x = (a: number) => near ? a : q.l - a, put = (a: number, b: number, y0: number, y1: number, d0: number, d1: number) => q.slab(Math.min(x(a), x(b)), Math.max(x(a), x(b)), y0, y1, d0, d1);
      on('limeAsh'); flight(q, x(0), x(3.4), 103.24, 101.85, -.95, 0, 8); put(3.4, 4.9, 101.6, 101.85, -.95, 1.05); on('limeDark'); put(3.55, 4.75, 98.9, 101.6, -.9, .95); on('limeAsh'); flight(q, x(.75), x(3.4), 99.9, 101.85, .1, 1.05, 10); on(iron);
      climbing(kit, q, x(0), x(3.4), 103.3, 101.95, -.02, [.3, .5, .7, .9], detail, .8); climbing(kit, q, x(.75), x(3.4), 100.05, 101.9, 1, [.3, .5, .7, .9], detail, .8); level(q, Math.min(x(3.4), x(4.88)), Math.max(x(3.4), x(4.88)), 101.85, [.3, .5, .7, .9], 1); { const e = wallOf(kit, [q.point(x(4.86), -.9), q.point(x(4.86), 1), q.point(x(2), 0)], 0); level(e, 0, e.l, 101.85, [.3, .5, .7, .9], 0); }
      // Trays towards the gardens
      for (const [y0, y1] of [[99.9, 101.15], [102.85, 104.1]]) { on('limeFaint'); back.slab(.02, 4.83, y0, y0 + .2, 0, 1.3); back.slab(.02, 4.83, y0 + .2, y1, 1.18, 1.3); back.slab(4.71, 4.83, y0 + .2, y1, 0, 1.18); back.slab(.02, .14, y0 + .2, y1, 0, 1.18); }
      // Along the lane: a wall gone grey with a low green rail, two gates
      const g = 'limeDark', at = (v: number): P => [v, 850.15 - .19 * (v + 1361)]; fenced(run, at(-1360.5), at(-1356.75), [99.4, 99.1], [100.95, 100.8], .3, g, g, iron); leaves(run, at(-1356.55), at(-1355.66), 99.7, 101.15, 100.5, iron); fenced(run, at(-1355.45), at(-1352.5), [99, 98.7], [100.75, 100.6], .25, g, g, iron); leaves(run, at(-1352.35), at(-1349.3), 99.3, 100.75, 99.9, iron);
      for (const v of [-1356.65, -1355.55, -1352.43, -1349.2]) post(run, at(v), 98.6, v < -1355 ? 101.3 : 100.95, g, .13);
      if (detail < 2) for (const [x1, z1, a, y] of [[-1356.3, 850.3, .5, 1.5], [-1358.6, 850.45, .35, .9], [-1354, 851.5, .4, 2]] as const) bush(kit, x1, z1, 99.9, a, y);
    } });
}

/** House with a loggia: rough ochre plaster, a white band between its floors, the door of the upper one at the end wall over a stair. */
function ochre(h: House): Front {
  const r = h.outline!, L = long(r), E = long(r, 1), up = [shades(1.25, 2.55, 98.4, 99.6), { u: 5.27, half: 1.37, y0: 97.45, y1: 99.72, pane: 'loggia', own: true } as Hole, shades(9.4, 10.8, 98.4, 99.6)], low = [shades(1.5, 2.4, 95.25, 96.3), door(4.25, .35, 94, 96.38, 'timberDark'), shades(5.6, 6.45, 95.25, 96.3), shades(8.1, 8.95, 95.25, 96.3)];
  const side1 = [door(.97, .48, 97.45, 99.45, 'white'), shades(2.63, 4.15, 98.35, 99.45)];
  return made({ length: L, floor: h.floor, tops: [97.4, 100.35], holes: [...low, ...up], more: { ...bare(r), 1: side1, 2: [1.8, 5.5, 9.2].map(u => span(u - .55, u + .55, 98.4, 99.5)), 3: [] }, look: { wall: 'limeFaded', band: 'white', wide: .05, frame: 'white', loggiaOpen: true },
    draw: ({ kit, f, side, detail }) => {
      const e = side(1), on = (m: string) => { kit.material = m; };
      coat(kit, f, 'white', 0, L, 97.06, 97.44, up, .035); on('white'); f.block(0, .32, 93.2, 100.3, 0, .03); f.block(L - .3, L, 94, 100.3, 0, .03); e.block(0, .28, 94, 100.3, 0, .03); e.block(E - .3, E, 92, 100.3, 0, .03); coat(kit, f, 'limeWarm', .32, L - .3, 93.2, 94.85, low, .03);
      // Shutter boxes on the lower windows
      on('white'); for (const o of [low[0], low[2], low[3]]) { f.block(o.u - o.half - .03, o.u + o.half + .1, o.y1, o.y1 + .16, 0, .14); f.block(o.u - o.half - .06, o.u + o.half + .06, o.y0 - .05, o.y0, 0, .08); }
      on('limeMadder'); if (detail < 2) for (let i = 0; i < 5; i++) f.block(3.98 + i * .12, 4.05 + i * .12, 95.3, 96.25, -.1, .01);
      on('limeAsh'); f.slab(3.45, 8, 97.12, 97.4, 0, .75); on('iron'); rails(f, 3.5, 7.95, 97.4, 98.35, .7, detail, .15); for (const u of [3.5, 7.95]) { const q = wallOf(kit, [f.point(u, 0), f.point(u, .7), f.point(u < 5 ? 5 : 6, .3)], 0); rails(q, 0, q.l, 97.4, 98.35, 0, detail, .15); }
      if (!detail) for (let i = 0; i < 8; i++) { const u = 3.78 + i * .555; poly(kit, f, [[u, 97.75], [u + .1, 97.9], [u, 98.05], [u - .1, 97.9]], .69, .71); }
      // Stair straight out from the door between an iron rail and a white parapet
      const a = e.point(.97, 0), b = e.point(.97, 4.2), s = wallOf(kit, [a, b, e.point(3, 2)], 0), flip = Math.hypot(s.point(0)[0] - a[0], s.point(0)[1] - a[1]) > .1, x = (v: number) => flip ? s.l - v : v, n = 13, half = .5, foot = 94.3, slab = (p: number, q: number, y0: number, y1: number, d0: number, d1: number) => s.slab(Math.min(x(p), x(q)), Math.max(x(p), x(q)), y0, y1, d0, d1);
      on('limeAsh'); slab(0, .7, foot, 97.42, -half, half); for (let i = 1; i < n; i++) slab(.7 + (i - 1) * 3.5 / (n - 1), .7 + i * 3.5 / (n - 1), foot, 97.42 - i * .18, -half, half);
      const inner = (() => { const p = e.point(1.47, .5), c = s.point(s.l / 2, half), d = s.point(s.l / 2, -half); return Math.hypot(p[0] - c[0], p[1] - c[1]) < Math.hypot(p[0] - d[0], p[1] - d[1]) ? 1 : -1; })(), band = (d: number, t: number) => [Math.min(inner * d, inner * (d + t)), Math.max(inner * d, inner * (d + t))] as const, [w0, w1] = band(half, .14);
      on('white'); poly(kit, s, [[x(0), foot], [x(4.2), foot], [x(4.2), 96.1], [x(.7), 98.3], [x(0), 98.3]], w0, w1); slab(4.1, 4.55, foot, 96.35, ...band(half - .05, .45)); on('iron'); climbing(kit, s, x(.7), x(4.15), 97.42, 95.3, -inner * (half - .04), [.9], detail, .14); rails(s, Math.min(x(0), x(.7)), Math.max(x(0), x(.7)), 97.42, 98.32, -inner * (half - .04), detail, .14);
    } });
}

/** Long store behind the tall ochre wall of a yard: tiles along its top, a red foot. */
const store = (h: House): Front => { const r = h.outline!; return made({ length: long(r), floor: h.floor, tops: [97.1], holes: [], more: bare(r), look: { wall: 'ochre', band: 'ochre', wide: .03 }, draw: ({ kit, side, detail }) => {
  for (const k of [1, 2, 3]) { const q = side(k); kit.material = 'ochre'; q.slab(k === 1 ? 0 : -.01, q.l, 94.6, COPE, -.22, 0); kit.material = 'limeTerra'; q.block(0, q.l, 94.4, 96, 0, .07); kit.material = 'tile'; q.slab(-.02, q.l + .02, COPE, COPE + .07, -.3, .1); if (detail) continue; const n = Math.round(q.l / .24); for (let i = 0; i < n; i++) { const u = q.l * (i + .5) / n; q.slab(u - .07, u + .07, COPE + .07, COPE + .13, -.3, .12); } }
} }); };
/** Lean-to beyond it: only its roof is known, the door is assumed. */
const lean = (h: House): Front => { const r = h.outline!; return made({ length: long(r), floor: h.floor, tops: [95.1], holes: [door(6.3, .45, 91.95, 93.9, 'timberWorn')], more: bare(r), look: { wall: 'limeCream', band: 'limeCream', wide: .03 }, draw: () => {} }); };

/** Shed of sheet iron with rusty doors, the patched walls of its yard to either side. */
function shed(h: House): Front {
  const r = h.outline!; return made({ length: long(r), floor: h.floor, tops: [96.7], holes: [], more: bare(r), look: { wall: 'limeWarm', band: 'limeWarm', wide: .02 }, draw: ({ kit, f, detail }) => {
    const run: Run = { kit, detail, back: [-1290, 842] }, on = (m: string) => { kit.material = m; };
    for (const [a, b] of [[1.3, 2.75], [2.8, 4.25]]) { on('sheetRust'); f.block(a, b, 94.5, 96.5, .02, .07); on('rust'); f.block(a, b, 95.35, 95.43, .07, .1); f.block(a, b, 94.5, 94.6, .07, .1); } on('brickPale'); f.block(4.3, 4.65, 94, 96.75, 0, .12); f.block(.9, 1.25, 94.3, 96.8, 0, .12);
    // To the garage: a grey stump with a gate, then a wall with a course of bare brick
    wall(run, [-1293, 836.9], [-1296.1, 837.6], [93.6, 93.5], [95.85, 95.7], 'limeWarm', 'brickOrange'); wall(run, [-1296.1, 837.6], [-1297.15, 837.82], [93.5, 93.5], [95.55, 95.55], 'limeGrey', 'limeGrey'); on('dark'); const g = wallOf(kit, [[-1297.2, 837.85], [-1298.1, 838.03], run.back], 0); g.slab(0, g.l, 93.85, 95.35, -.03, .03);
    // Up the lane: the same wall holds the gardens, old stone beyond a rusty wicket
    wall(run, [-1287.7, 835.95], [-1282.6, 835], [94.2, 94.9], [96.7, 97.1], 'limeWarm', 'limeGrey'); on('sheetRust'); const k = wallOf(kit, [[-1282.5, 834.98], [-1281.5, 834.85], [-1282, 840]], 0); k.slab(0, k.l, 95.3, 96.95, -.03, .03); wall(run, [-1281.4, 834.85], [-1277, 834.4], [95, 95.5], [97.3, 97.9], 'stoneDark', 'stoneDark'); wall(run, [-1277, 834.4], [-1273, 833.7], [95.5, 96], [97.9, 98.3], 'stoneDark', 'stoneDark');
    if (detail < 2) for (const [x, z, a, y] of [[-1294.6, 838, .75, 2.9], [-1295.2, 837.9, .5, 2.4], [-1296.5, 838.1, .3, 2.2]] as const) bush(kit, x, z, 93.8, a, y);
  } });
}

/** Garage with a grey-blue gate; a ledge of concrete and a parapet hide its red sheet roof from the lane. */
function garage(h: House): Front {
  const r = h.outline!, plain = 'limeCream', gate: Hole = { u: 2.1, half: 1.15, y0: 93.95, y1: 95.95, pane: 'door', colour: 'limeSlate', surveyedEntry: true, fanlight: false } as Hole, lit = span(5.05, 6.35, 94.97, 95.95, { frame: 'white', grid: [2, 1] });
  return made({ length: long(r), floor: h.floor, tops: [97.1], holes: [], more: { ...bare(r), 1: [gate, lit], 2: [span(3, 3.9, 95.2, 96.1)] }, look: { wall: plain, band: plain, wide: .03, frame: 'white' }, draw: ({ kit, f, side, detail }) => {
    const n = side(1), on = (m: string) => { kit.material = m; }; on(plain); n.slab(0, n.l, 96.8, 97.75, -.15, 0); f.slab(4.5, f.l, 96.9, 97.75, -.15, 0); on('limeAsh'); n.slab(-.35, n.l + .05, 96.63, 96.84, 0, .38); n.slab(-.02, n.l + .02, 97.75, 97.8, -.18, .03); n.block(5, 6.4, 94.9, 94.97, 0, .07); on('limeIce'); n.block(.9, .95, 93.9, 95.98, 0, .02);
    on('ironWhite'); for (const u of [.25, 4.22]) n.block(u, u + .09, 93.7, 96.63, 0, .09); on('white'); n.block(5.05, 6.35, 95.95, 96.12, 0, .05); if (detail < 2) { on('slateDark'); for (const u of [1.6, 2.35, 2.9]) n.block(u, u + .02, 94, 95.93, -.1, .012); }
  } });
}

const make: Record<number, (h: House) => Front> = { [LEAN]: lean, [LONG]: store, [SHED]: shed, [OCHRE]: ochre, [GARAGE]: garage, [GREEN]: green, [SLATE]: slate, [SHUTTERS]: shutters, [PORCH]: porch };
const PAIRS = new Set([GREEN, SLATE, SHUTTERS, PORCH]);

export function augusto581(h: House, look: Look): Look {
  const front = make[h.seed];
  if (!front || !done(h) || h.front) return look;
  const own = { ...dress(h, look, front(h)), seam: undefined, parapet: undefined };
  // The pairs draw their own eaves, straight over walls in two planes
  return PAIRS.has(h.seed) ? { ...own, roof: { ...own.roof, over: .03, under: 'white' } } : h.seed === OCHRE ? { ...own, roof: { ...own.roof, over: .42, under: 'limeWarm' } } : own;
}
