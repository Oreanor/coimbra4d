import type { CompoundRoof, House, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, wallOf, type Front } from './castro479.ts';
import { balusters, poly, rails } from './bandeira540.ts';
import { turned as lathe } from '../../src/world3d/landmarks/parts.ts';
import { door, leaves, long, made, post, wall, type Run } from './melo616.ts';
import { coat, gateOn, shut, TWO, win } from './nicolau594.ts';
import { turned } from './surveyKit.ts';

// Beco da Misericórdia: 26 houses, sheds and yards, 2026 (ticket 593). A lane three metres and a half wide between low houses on the west and the back walls of Rua Guilherme Gomes Fernandes on the east.
// Panoramas of September 2026 (the southern end: August 2009), orthophoto of 2025, DGT heights of 2024. What was seen from where: sites/coimbra-timeline/dossiers/today/beco-da-misericordia/README.md
// Places are metres along the lane to the south (s) and across it to the west (t); heights are over the sea.

type Wall = ReturnType<typeof wallOf>;
type At = readonly [s: number, t: number];
const A: P = [-354.2, -791], LONG = Math.hypot(64.8, 121.8), U: P = [64.8 / LONG, 121.8 / LONG], V: P = [-U[1], U[0]];
const at = (s: number, t: number): P => [A[0] + s * U[0] + t * V[0], A[1] + s * U[1] + t * V[1]];
const cm = (r: readonly At[]) => r.map(([s, t]) => at(s, t).map(v => Math.round(v * 100) / 100) as unknown as P);

const GABLE = 990434348, TERRACE = 906681265, BROWN = 202773445, COURT = 754864120, ROOM = 1742239345, WHITE = 528492603, PALE = 582824073, LONGER = 214035047, CREAM = 1681071685, NOTCH = 437561999, CEMENT = 603817607, FLATS = 1653037168,
  STRIP = 230535092, NOOK = 196861651, STORE = 1676701309, TALL = 50302798, EAST = 821588984, ROUGH = 920155056, DECK = 1093771494, SHED = 451777013, SLAB = 287642586, TWICE = 1524924314, CANOPY = 2100768037, TILED = 1308233468, LOWER = 2089849475, SUNK = 1740445682;

/** A plane of roof: its height at a place, then its rise per metre to the south and to the west. */
type Slope = readonly [y: number, s: number, t: number, south: number, west: number];
type Body = { /** first corner and number of corners of the plan these notes were taken on */ was: readonly [number, number, number]; ring: readonly At[]; floor: number; floors: number; /** land at the corners */ ground: number | readonly number[]; roofs: readonly (readonly Slope[])[]; finish?: CompoundRoof['finish']; /** where the storeys end, if not at the lowest edge of the roof */ storeys?: number; stacks?: readonly (readonly [s: number, t: number, top: number, half?: number, deep?: number])[] };
/** So steep that it stands for a wall between two levels: roof only south, north, west or east of a line. */
const STEEP = 40, south = (s: number, y: number): Slope => [y, s, 0, STEEP, 0], north = (s: number, y: number): Slope => [y, s, 0, -STEEP, 0], west = (t: number, y: number): Slope => [y, 0, t, 0, STEEP], east = (t: number, y: number): Slope => [y, 0, t, 0, -STEEP];
const level = (y: number): Slope => [y, 0, 0, 0, 0];
/** The lane itself. */
const LANE: readonly At[] = [[-10, 97.6], [0, 97.5], [10, 97.3], [20, 97.05], [30, 96.85], [40, 96.6], [50, 96.35], [60, 96.1], [70, 95.8], [80, 95.3], [90, 94.5], [100, 93.6], [120, 90], [140, 87.7]];
const lane = (s: number) => { const i = Math.max(1, LANE.findIndex(p => p[0] >= s)), [a, b] = [LANE[i - 1], LANE[i]]; return a[1] + (b[1] - a[1]) * (s - a[0]) / (b[0] - a[0]); };

const BODIES: Record<number, Body> = {
  // The gable house at the corner, and its two garages under a flat roof.
  [GABLE]: { was: [-351.9, -781.4, 6], ring: [[17.9, 2.7], [1.8, 2.3], [.95, 3.2], [1, 9], [9.5, 9.2], [9.5, 10], [17.9, 10]], floor: 97.4, floors: 1, ground: [97.1, 97.45, 97.5, 97.45, 97.2, 97.1, 97],
    roofs: [[[101.1, 1, 0, .32, 0], [101.1, 9.5, 0, -.32, 0], north(9.5, 100.6)], [[100.6, 0, 3, 0, .01], south(9.5, 100.6)]] },
  [TERRACE]: { was: [-361, -782.3, 4], ring: [[9.7, 9.7], [4.2, 10], [4.2, 18.1], [9.9, 17.8]], floor: 97.3, floors: 1, ground: [97.1, 97.2, 97.2, 97.1], roofs: [[level(100.25)], [level(102.3), south(8.9, 100.25)]] },
  // Four roofs in a row like the teeth of a saw: each slopes along the lane, the ridges stand on the party walls.
  [BROWN]: { was: [-346.5, -770.9, 4], ring: [[21.6, 2.7], [17.9, 2.7], [17.9, 13.4], [21.6, 13.3]], floor: 97.1, floors: 1, ground: [97, 97.1, 97.05, 97], roofs: [[[100.6, 17.9, 0, -.26, 0], west(3.3, 100)], [level(100.1), east(3.35, 100.1)]], finish: 'tile' },
  [COURT]: { was: [-344.2, -766.4, 8], ring: [[26.9, 2.7], [21.6, 2.7], [21.6, 5.3], [23.7, 5.3], [23.7, 14.9], [27.5, 14.9]], floor: 97, floors: 1, ground: [96.9, 97, 97, 97, 97, 96.9], roofs: [[[99.55, 23.7, 0, .27, 0], south(23.2, 99)], [level(99.9), east(5.3, 99.9), north(24.4, 99.9)], [level(100.1), east(3.3, 100.1)]], finish: 'tile' },
  [ROOM]: { was: [-356, -762.7, 4], ring: [[27.6, 14.9], [23.7, 14.9], [23.7, 19.5], [27.6, 19.4]], floor: 97, floors: 1, ground: 97, roofs: [[[100.6, 23.7, 0, .2, 0]]], finish: 'tile' },
  [WHITE]: { was: [-345.1, -761.4, 4], ring: [[31.1, 2.8], [26.9, 2.7], [27.3, 11.6], [31.1, 11.7]], floor: 96.95, floors: 1, ground: [96.75, 96.9, 96.9, 96.8], roofs: [[[100.35, 27, 0, -.25, 0], west(3.4, 99.9)], [[100.05, 0, 2.8, 0, -.2]]], finish: 'tile' },
  [PALE]: { was: [-349.2, -756.8, 4], ring: [[32.9, 11.7], [27.4, 11.6], [27.8, 17.3], [32.9, 17.2]], floor: 96.5, floors: 1, ground: 96.6, roofs: [[[99, 28, 0, -.24, 0]]], finish: 'white' },
  [LONGER]: { was: [-342.3, -756.3, 8], ring: [[36.9, 2.9], [31.1, 2.8], [31.1, 11.7], [32.9, 11.7], [32.9, 19.3], [36.9, 19.2]], floor: 96.8, floors: 1, ground: [96.65, 96.75, 96.6, 96.6, 96.6, 96.6], roofs: [[[98.95, 31.6, 0, .19, 0], west(6.6, 98.9)], [[99.3, 33, 12, .2, .15], west(11, 98.9)], [[100, 0, 2.8, 0, -.22]]], finish: 'tile' },
  [CREAM]: { was: [-341.4, -751.8, 4], ring: [[41.4, 2.9], [36.9, 2.9], [36.9, 18.6], [41.4, 18.6]], floor: 96.6, floors: 1, ground: [96.5, 96.65, 96.5, 96.4], roofs: [[[99.4, 36.9, 9, -.3, .02], west(6.6, 98.3)], [[100.4, 36.9, 16, -.1, 0], west(14.7, 98.6)], [[99.85, 0, 2.9, 0, -.24]]], finish: 'tile', stacks: [[38.3, 8.3, 101.1]] },
  [NOTCH]: { was: [-339.9, -746.9, 4], ring: [[43.6, 2.9], [41.4, 2.9], [41.4, 18.6], [46.4, 18.6], [46.4, 4.2], [43.6, 4.2]], floor: 96.5, floors: 1, ground: [96.5, 96.5, 96.4, 96.3, 96.45, 96.5], roofs: [[[98.15, 42, 9, .34, .02], west(7.2, 98.2)], [[99.6, 42, 16, .2, 0], west(15.2, 98.6)], [[99.8, 0, 2.9, 0, -.24]]], finish: 'tile', stacks: [[45.9, 14.6, 101.3]] },
  // The roof of this house is new: in the panorama of 2026 it falls in one plane from end to end, where the laser of 2024 had a second ridge.
  [CEMENT]: { was: [-333.2, -744.9, 4], ring: [[60.2, 4.4], [55.6, 4.3], [55.6, 3], [46.4, 2.8], [46.4, 13.8], [51.4, 13.8], [51.4, 9], [60.2, 8.8]], floor: 96.3, floors: 1, ground: [96.1, 96.2, 96.2, 96.4, 95.8, 95.8, 95.8, 95.9], roofs: [[[99.85, 46.4, 0, -.18, 0], north(55.5, 98.4), east(9, 99.3)], [[99.6, 46.4, 0, -.27, 0], west(8.8, 98.2)], [[98.35, 0, 4.4, 0, .5], [99.25, 0, 6.3, 0, -.38], [98.4, 60.2, 0, -.6, 0], [98.5, 55.6, 0, .6, 0]]], finish: 'tile', stacks: [[54.4, 8, 100.3]] },
  [FLATS]: { was: [-323.6, -753.2, 4], ring: [[53.65, -23.5], [47.8, -23.5], [47.7, -9.8], [56.4, -9.6], [56.4, -22.4], [53.65, -22.4]], floor: 88.4, floors: 4, ground: [88.3, 88.5, 88.4, 88.1, 88.2, 88.3], roofs: [[[100.95, 0, -23.5, 0, .5], [100.95, 56.4, 0, -.48, 0], [100.95, 0, -9.7, 0, -.5]]], finish: 'tile', stacks: [[49.9, -13.6, 104.4, .45, .35]] },
  [STRIP]: { was: [-336, -736.7, 4], ring: [[57.9, 9.3], [56.5, 9.4], [56.5, 17.1], [57.9, 17.3]], floor: 95.7, floors: 1, ground: 95.7, roofs: [[level(97.75)]], finish: 'white' },
  [NOOK]: { was: [-337.3, -730.8, 4], ring: [[61.1, 13.4], [57.9, 13.3], [57.9, 17.3], [61.1, 17.1]], floor: 95.7, floors: 1, ground: 95.7, roofs: [[[97.85, 57.9, 0, .1, 0]]], finish: 'tile' },
  [STORE]: { was: [-338.2, -730.4, 6], ring: [[61.1, 14.3], [61.1, 17.1], [65.5, 16.9], [65.3, 13.1], [63.7, 13.3], [63.5, 14.6]], floor: 95.7, floors: 1, ground: 95.7, roofs: [[level(97.95)]], finish: 'white' },
  [TALL]: { was: [-338.2, -724.9, 4], ring: [[65.5, 16.9], [59.5, 17.2], [59.5, 19.3], [65.4, 19.4]], floor: 95.6, floors: 2, ground: 95.7, roofs: [[level(101.95)]], finish: 'white' },
  [ROUGH]: { was: [-329.1, -720.3, 4], ring: [[74.3, 4.7], [65.2, 4.7], [65.5, 18.4], [74.4, 18.4]], floor: 95.8, floors: 1, ground: [95.6, 95.9, 95.7, 95.6], roofs: [[[99.9, 0, 4.7, 0, -.24], east(12.2, 98)], [level(97.95), west(11.6, 97.9)]] },
  [EAST]: { was: [-320.2, -735.8, 4], ring: [[64.9, -9], [64.9, -4.1], [70.2, -4.1], [70.2, -9]], floor: 89.5, floors: 1, ground: [89.4, 90, 92.6, 91], roofs: [[[91.65, 64.9, 0, .24, 0]]], finish: 'gravel' },
  [SHED]: { was: [-311.3, -723.1, 4], ring: [[82.6, -11.2], [80.3, -11.3], [80.1, -6], [82.6, -6]], floor: 89.2, floors: 1, ground: [87.8, 88, 89.6, 89.4], roofs: [[[92.3, 0, -6, 0, .05]]], finish: 'tile' },
  [SLAB]: { was: [-312.2, -719.7, 4], ring: [[88.8, -9.5], [82.9, -9.5], [82.7, -4.9], [88.8, -4.8]], floor: 87.9, floors: 1, ground: [87.6, 87.6, 89.6, 89.4], roofs: [[level(90.5)]], finish: 'white' },
  // At the lane a terrace with a roofed corner, the house itself behind it.
  [TWICE]: { was: [-318.9, -705.2, 8], storeys: 100.3, ring: [[94.6, 3.9], [84.2, 4.3], [84.3, 22.9], [92.7, 22.9], [92.7, 9.5], [94.6, 9.5]], floor: 94.6, floors: 2, ground: [94.1, 95, 94.6, 94.5, 94.2, 94],
    roofs: [[level(98.35)], [[100.3, 0, 22.9, 0, -.43], [99.5, 0, 9.5, 0, .5], west(9.4, 98.3)]] },
  [CANOPY]: { was: [-306.5, -706.8, 4], ring: [[106.6, -6.2], [96.3, -6.1], [96.7, -2.7], [106.7, -3.3]], floor: 90.5, floors: 1, ground: [90.4, 90.4, 91.8, 91.4], roofs: [[level(92.8)]], finish: 'white' },
  [TILED]: { was: [-294.9, -681.6, 4], ring: [[123.9, -7.4], [118.6, -7.2], [118.7, -.9], [124.2, -1]], floor: 88, floors: 1, ground: [85.2, 87.6, 90, 87.9], roofs: [[[91.3, 118.6, 0, -.14, 0]]], finish: 'tile' },
  [LOWER]: { was: [-295.8, -666, 8], ring: [[137.6, 1.3], [133.6, 1.3], [134.1, 14], [139.4, 13.7], [139.5, 11.9], [135.6, 12.2], [135.4, 7.4], [137.6, 7.3]], floor: 87.75, floors: 1, ground: 87.6, roofs: [[[91.2, 133.6, 0, -.45, 0], east(7.4, 89.6)], [level(93.4), west(7.4, 90)]], finish: 'tile' },
  [SUNK]: { was: [-283.5, -645.1, 6], ring: [[161.6, 5.9], [156.2, -.4], [153.7, -.3], [154.3, 6.1], [156, 6], [158.5, 8.7]], floor: 84.2, floors: 1, ground: [85.8, 85.9, 87.3, 87.4, 86.2, 86], roofs: [[[86.75, 0, 0, 0, -.07]]], finish: 'tile' },
};
export const misericordia593Seeds = [...Object.keys(BODIES), String(DECK)].map(Number);
/** The cut of a plot moves by some decimetres when a road beside it changes. */
const known = (h: House) => { const w = BODIES[h.seed]?.was, r = h.outline; return !!w && r?.length === w[2] && Math.hypot(r[0][0] - w[0], r[0][1] - w[1]) < 1; };

export function misericordia593House(h: House): House {
  if (!known(h) || h.front) return h;
  const b = BODIES[h.seed], outline = cm(b.ring), [o] = outline, g = b.ground;
  const plane = ([y, s, t, ds, dt]: Slope): RoofPlane => { const a = ds * U[0] + dt * V[0], c = ds * U[1] + dt * V[1], p = at(s, t); return [a, c, y + a * (o[0] - p[0]) + c * (o[1] - p[1])]; };
  const slopes = b.roofs.flat().map(plane); let n = 0; const groups = b.roofs.map(r => r.map(() => n++));
  const caps = b.stacks?.map(([s, t, top, half = .35, deep = .3]) => ({ ring: turned([at(s - half, t - deep), at(s + half, t - deep), at(s + half, t + deep), at(s - half, t + deep)]), plane: [0, 0, top] as RoofPlane, chimney: true }));
  const heights = b.ring.map(([s, t]) => Math.max(...b.roofs.map(r => Math.min(...r.map(([y, s0, t0, ds, dt]) => y + ds * (s - s0) + dt * (t - t0))))));
  return { ...h, outline, floor: b.floor, floors: b.floors, foot: Math.min(b.floor, ...(typeof g === 'number' ? [g] : g)) - .2, eaves: undefined, adjoining: undefined, open: undefined, beside: undefined, land: outline.map((_, i) => Math.round(((typeof g === 'number' ? g : g[i]) - b.floor) * 100) / 100),
    lidar: { eaves: b.storeys ?? Math.min(...heights), ridge: Math.max(...heights), compound: { slopes, groups, ...(b.finish && { finish: b.finish }), ...(caps && { caps }) } } };
}

// ---- what fronts are made of ----
/** Metres along a wall, from its left end seen from outside, for a place in the lane's own measures. */
const on = (r: readonly P[], k: number) => {
  const a = r[k], b = r[(k + 1) % r.length], l = long(r, k), c = [0, 1].map(j => r.reduce((s, p) => s + p[j], 0) / r.length); let n: P = [(b[1] - a[1]) / l, (a[0] - b[0]) / l]; if ((c[0] - a[0]) * n[0] + (c[1] - a[1]) * n[1] > 0) n = [-n[0], -n[1]];
  const e: P = [n[1], -n[0]], p = (b[0] - a[0]) * e[0] + (b[1] - a[1]) * e[1] > 0 ? a : b; return (s: number, t: number) => { const q = at(s, t); return (q[0] - p[0]) * e[0] + (q[1] - p[1]) * e[1]; };
};
type Cut = readonly [from: number, to: number, y0: number, y1: number];
/** From one place to another along the lane, or across it, in the order of the wall. */
const spans = (r: readonly P[], k: number, across = false) => { const u = on(r, k); return (a: number, b: number): [number, number] => { const v = across ? [u(0, a), u(0, b)] : [u(a, 0), u(b, 0)]; return [Math.min(...v), Math.max(...v)]; }; };
const blind = (n: number) => Object.fromEntries(Array.from({ length: n - 1 }, (_, i) => [i + 1, [] as Hole[]]));
const runOf = (kit: MeshKit, detail: number, s: number, t: number): Run => ({ kit, detail, back: at(s, t) });
/** The last row of tiles over the lane, where the roof comes level to the wall. */
const lip = (kit: MeshKit, f: Wall, a: number, b: number, y: number, detail: number) => { kit.material = 'tile'; f.slab(a, b, y - .02, y + .08, -.3, .15); if (detail < 2) { kit.material = 'tileOld'; const n = Math.round((b - a) / .24); for (let i = 0; i < n; i++) { const u = a + (b - a) * i / n; f.slab(u, u + .12, y + .02, y + .11, -.3, .17); } } };
/** Turned balusters between two rails: round near by, square posts farther off. */
const turnedRow = (kit: MeshKit, f: Wall, a: number, b: number, y: number, d: number, detail: number, high: number) => {
  if (detail) return balusters(f, a, b, y, d, detail, high, .3); f.slab(a, b, y, y + .1, d - .13, d + .13); f.slab(a, b, y + high - .12, y + high, d - .15, d + .15); const n = Math.max(1, Math.round((b - a) / .27)), h = high - .22;
  for (let i = 0; i < n; i++) { const [x, z] = f.point(a + (b - a) * (i + .5) / n, d); lathe(kit, x, z, ([[.07, 0], [.045, .1], [.085, .3], [.07, .48], [.035, .66], [.06, .8], [.045, .88], [.07, 1]] as [number, number][]).map(([r, t]) => [r, y + .1 + h * t]), 7); }
};
/** Two roller boxes of one colour with the wood round them: brown shutters let down to the sill. */
const brown = (a: number, b: number, y0: number, y1: number, drop = 1): Hole => ({ ...shut(a, b, y0, y1, drop), frame: 'timberDark', rollerFinish: 'timberDark', rollerSlit: 'sheetTar' } as Hole);
const plainLook = (colour: string, band = colour): Partial<Look> => ({ wall: colour, band, wide: .05, frame: 'white' });

// ---- the east side: the back walls of the plots of Rua Guilherme Gomes Fernandes ----
const EASTERN = -1.3;
const back = (run: Run, a: number, b: number, top: readonly [number, number], colour: string, cope: string, t = EASTERN) => wall(run, at(a, t), at(b, t), [lane(a) - 2.4, lane(b) - 2.4], top, colour, cope);
/** Cast posts with slabs between them, a string course half way up. */
const panels = (run: Run, a: number, b: number, top: readonly [number, number], colour: string, step: number, t = EASTERN) => {
  const { q, at: high } = back(run, a, b, top, colour, 'limeDark', t), n = Math.max(1, Math.round((b - a) / step)); run.kit.material = 'limeDark';
  poly(run.kit, q, [[0, high(0) - .85], [q.l, high(q.l) - .85], [q.l, high(q.l) - .75], [0, high(0) - .75]], -.15, .15);
  for (let i = 0; i <= n; i++) { const u = Math.min(q.l - .17, Math.max(.17, q.l * i / n)); q.slab(u - .17, u + .17, high(u) - 3, high(u) + .14, -.17, .17); q.slab(u - .22, u + .22, high(u) + .14, high(u) + .24, -.22, .22); }
};
/** A wall with a frieze of zigzags between small posts under its heavy coping. */
const zigzag = (run: Run, a: number, b: number, top: readonly [number, number]) => {
  const low = [top[0] - .98, top[1] - .98] as const, { q, at: y } = back(run, a, b, low, 'rubbleDark', 'limeDark'), n = Math.round(q.l / .9), { kit } = run; kit.material = 'limeDark';
  for (let i = 0; i <= n; i++) { const u = Math.min(q.l - .05, q.l * i / n), v = q.l * (i + .5) / n, w = q.l * (i + 1) / n; q.slab(Math.max(0, u - .05), u + .05, y(u) + .05, y(u) + .52, -.06, .06); if (i === n) break; if (run.detail < 2) q.slab(v - .05, v + .05, y(v) + .05, y(v) + .52, -.06, .06);
    for (const [p, r] of [[u + .05, v], [w - .05, v]]) poly(kit, q, [[p - .05, y(p) + .09], [p + .05, y(p) + .09], [r + .05, y(r) + .5], [r - .05, y(r) + .5]], -.05, .05); }
  poly(kit, q, [[0, y(0) + .5], [q.l, y(q.l) + .5], [q.l, y(q.l) + .98], [0, y(0) + .98]], -.13, .13);
};

// ---- the west side, from the north ----
/** Cream house with its gable to the lane and a brown garage door to Rua da Misericórdia; south of it two dark garages under a flat edge. */
function gable(h: House): Front {
  const r = h.outline!, u = spans(r, 0), n = spans(r, 2, true), plinth = 'sheetTar', w = u(4.7, 5.75), d = u(6.75, 7.45), entry = door((d[0] + d[1]) / 2, .34, 97.45, 99.25, 'timberDark');
  return made({ length: long(r), floor: h.floor, tops: [100.55], holes: [entry], more: blind(r.length), look: plainLook('limeCream', 'limeCream'),
    draw: ({ kit, f, side, detail }) => {
      const [g0, g1] = u(9.5, 17.9), [e0, e1] = u(1.8, 9.5), corner = side(1), yard = side(2);
      // The upper window stands in the triangle over the eaves, where the wall takes no opening.
      kit.material = 'timberDark'; f.block(w[0] - .05, w[1] + .05, 100.6, 101.65, 0, .05); if (detail < 2) { kit.material = 'timberWorn'; for (let y = 100.7; y < 101.55; y += .09) for (const [a, b] of [[w[0] + .05, (w[0] + w[1]) / 2 - .03], [(w[0] + w[1]) / 2 + .03, w[1] - .05]]) f.block(a, b, y, y + .05, .05, .065); } kit.material = 'limeRose'; f.slab(w[0] - .1, w[1] + .1, 100.52, 100.6, 0, .1);
      coat(kit, f, plinth, e0, e1, 96.8, 97.85, [entry], .03); coat(kit, corner, plinth, 0, corner.l, 96.8, 97.85, [], .03);
      // Rim of tiles on the slopes of the gable
      const m = u(5.25, 5.25)[0]; for (const s of [f, side(3)]) { const mid = s === f ? m : s.l / 2, [a, b] = s === f ? [e0, e1 + .25] : [-.15, s.l + .15], foot = (v: number) => 102.46 - .32 * Math.abs(v - mid); kit.material = 'tile'; poly(kit, s, [[a, foot(a)], [mid, 102.46], [mid, 102.52], [a, foot(a) + .06]], -.3, .025); poly(kit, s, [[mid, 102.46], [b, foot(b)], [b, foot(b) + .06], [mid, 102.52]], -.3, .025); }
      // Garages: a deep edge of sheet over two gates with a small pane in each
      kit.material = 'limeGrey'; f.slab(g0, g1, 97, 100.72, 0, .05); kit.material = 'limeSmoke'; f.slab(g0 - .03, g1 + .03, 100.72, 100.84, -.3, .1); for (const [a, b] of [u(10, 13.2), u(14.1, 17.3)]) { kit.material = 'timberDark'; f.block(a, b, 97, 99.65, .05, .08); kit.material = 'sheetTar'; if (detail < 2) for (let y = 99.12; y > 97.2; y -= .53) f.block(a, b, y, y + .02, .08, .085); for (const t of [.25, .7]) { const c = b - (b - a) * t; kit.material = 'graniteDark'; f.block(c - .28, c + .28, 99.17, 99.52, .08, .1); kit.material = 'glass'; f.block(c - .23, c + .23, 99.21, 99.48, .1, .11); } }
      kit.material = 'timberDark'; f.slab(e0 - .12, e0 - .03, 97.1, 100.95, .05, .15); f.slab(e0 - .19, e0 + .04, 100.95, 101.12, .02, .22);
      // Rua da Misericórdia
      const [a, b] = n(4, 6.4), [c0, c1] = n(3.2, 9); coat(kit, yard, 'limeButter', 0, yard.l, 97.85, 101, [], .02); coat(kit, corner, 'limeButter', 0, corner.l, 97.85, 101, [], .02); kit.material = plinth; yard.block(c0, a, 96.8, 97.85, 0, .035); yard.block(b, c1, 96.8, 97.85, 0, .035); kit.material = 'doorMaroon'; yard.block(a, b, 97, 99.6, 0, .05); kit.material = 'timberDark'; for (const v of [a - .06, b]) yard.slab(v, v + .06, 97, 99.95, 0, .09); yard.slab(a - .06, b + .06, 99.6, 99.68, 0, .09); yard.slab(a - .06, b + .06, 99.9, 99.98, 0, .09);
      kit.material = 'glass'; yard.block(a, b, 99.68, 99.9, 0, .05); if (detail < 2) { kit.material = 'timberDark'; for (let v = a + .2; v < b - .05; v += .2) yard.block(v, v + .02, 97, 99.6, .05, .06); }
      kit.material = 'timberDark'; yard.slab(-.1, yard.l + .1, 101, 101.12, 0, .14); const p = n(8.2, 8.2)[0]; yard.slab(p - .05, p + .05, 97.3, 101, .02, .12);
      // Over the yard the roof runs on past the gable as a light sheet on dark struts; under it a small window, a guard of iron, a slit lower down
      { const s = side(3), v = on(r, 3), m = v(5.25, 9.1), q = (d: number, y: number) => [v(d, 9.1), y] as [number, number], pitch = (d: number) => 102.42 - .32 * Math.abs(d - 5.25), out = 1.9; kit.material = 'limeAsh'; for (const [a, b] of [[1.05, 5.25], [5.25, 6.1]]) poly(kit, s, [q(a, pitch(a) - .05), q(b, pitch(b) - .05), q(b, pitch(b)), q(a, pitch(a))], 0, out);
        kit.material = 'tile'; for (const [a, b] of [[1, 5.25], [5.25, 6.1]]) poly(kit, s, [q(a, pitch(a)), q(b, pitch(b)), q(b, pitch(b) + .05), q(a, pitch(a) + .05)], .03, out); kit.material = 'timberDark';
        for (const d of [1.3, 2.3, 3.3, 4.3, 5.2]) { const u = v(d, 9.1), y = pitch(d) - .06; s.slab(u - .05, u + .05, y - .13, y, 0, out - .1); s.slab(u - .05, u + .05, y - 1.05, y - .1, 0, .1); const w = wallOf(kit, [s.point(u, 0), s.point(u, 1.3), s.point(u + 1, .5)], 0), flip = Math.hypot(w.point(0)[0] - s.point(u, 0)[0], w.point(0)[1] - s.point(u, 0)[1]) > .5, x = (k: number) => flip ? w.l - k : k; poly(kit, w, [[x(0), y - 1], [x(0), y - .86], [x(1.05), y - .12], [x(1.19), y - .12]], -.05, .05); }
        kit.material = 'white'; s.block(m - .1, m + .55, 101.05, 101.75, 0, .04); kit.material = 'glass'; s.block(m - .04, m + .49, 101.11, 101.69, .04, .05); kit.material = 'timberDark'; const n0 = v(3.4, 9.1); s.block(n0 - .17, n0 + .17, 98.6, 99.5, 0, .04); kit.material = 'glass'; s.block(n0 - .12, n0 + .12, 98.65, 99.45, .04, .05); }
      // East side: the corner gate, an ochre wall
      const run = runOf(kit, detail, 6, -9); post(run, at(1.8, EASTERN), 96.9, 99.5, 'limeAsh'); leaves(run, at(1.8, EASTERN), at(3.7, EASTERN), 97.3, 99.1, 98.2, 'gateGreen'); post(run, at(3.9, EASTERN), 96.9, 99.5, 'limeAsh'); back(run, 4.1, 12.3, [99.25, 99.2], 'ochre', 'limeTan');
    } });
}
/** Yard behind a cream wall with two arched gates; over it a terrace with dark beams that carry a light roof. */
function terrace(h: House): Front {
  const r = h.outline!, k = 1;
  return made({ length: long(r), floor: h.floor, tops: [100.2], holes: [], more: blind(4), look: plainLook('limeButter'),
    draw: ({ kit, f, side, detail }) => {
      const face = side(k), W = 'limeButter'; for (const e of [1, 2]) { const s = side(e); kit.material = W; s.slab(0, e === 2 ? 4 : s.l, 100.1, 100.95, -.15, .02); kit.material = 'limeSmoke'; s.slab(0, e === 2 ? 4 : s.l, 100.95, 101.01, -.19, .05); }
      // A room at the back; along the western end a shallow roof in one plane on dark beams, low to the east, high on the next house; a guard of iron at the other end
      const deep = (to: number) => -(to - 4.2), beam = (u0: number, u1: number, y0: number, y1: number, a: number, b: number) => face.slab(u0, u1, y0, y1, deep(b), deep(a)), L = face.l, low = 5.5, rise = (u: number) => 102.2 + .45 * (u - low) / (L - low);
      kit.material = 'timberDark'; for (const a of [4.5, 6.6, 8.6]) { beam(low + .25, low + .4, 100.2, rise(low + .3) - .1, a, a + .15); for (const k of [-1, 1]) poly(kit, face, [[low + .32, 101.45], [low + .32, 101.58], [low + .32 + k * (k > 0 ? .6 : .25), rise(low + .3) - .12], [low + .2 + k * (k > 0 ? .6 : .25), rise(low + .3) - .12]], deep(a + .12), deep(a)); }
      beam(low + .24, low + .41, rise(low) - .12, rise(low), 4.1, 8.95); for (let i = 0; i < 6; i++) { const a = 4.2 + .9 * i; poly(kit, face, [[low, rise(low) - .02], [L, rise(L) - .02], [L, rise(L) + .1], [low, rise(low) + .1]], deep(a + .11), deep(a)); }
      kit.material = 'limeAsh'; poly(kit, face, [[low - .15, rise(low - .15) + .1], [L, rise(L) + .1], [L, rise(L) + .13], [low - .15, rise(low - .15) + .13]], deep(9.1), deep(3.95)); kit.material = 'tile'; poly(kit, face, [[low - .15, rise(low - .15) + .13], [L, rise(L) + .13], [L, rise(L) + .2], [low - .15, rise(low - .15) + .2]], deep(9.1), deep(3.95)); kit.material = 'timberDark'; beam(low - .25, low - .13, rise(low) + .03, rise(low) + .15, 3.95, 9.1);
      kit.material = 'iron'; rails(face, .05, 1.1, 100.96, 101.75, -.05, detail, .16);
      const pane = (a: number, b: number, y0: number, y1: number) => { kit.material = 'white'; face.block(a, b, y0, y1, deep(8.9), deep(8.9) + .04); kit.material = 'glass'; face.block(a + .08, b - .08, y0 + .08, y1 - .08, deep(8.9) + .04, deep(8.9) + .05); }; pane(1.2, 2, 100.9, 101.7); pane(6.4, 7.3, 100.3, 102);
      // Chimney behind the blank wall: a cream shaft, slots on all sides under a flat lid
      const [cs, ct] = [9.35, 14.4], shaft = (b: number, y0: number, y1: number) => { const q = wallOf(kit, [at(cs - b, ct + b), at(cs - b, ct - b), at(cs + 2, ct)], 0); q.slab(0, q.l, y0, y1, -2 * b, 0); }; kit.material = W; shaft(.27, 100.2, 103.7); shaft(.31, 103.94, 104.04); kit.material = 'dark'; shaft(.2, 103.7, 103.94);
      kit.material = W; for (const a of [-.22, .22]) for (const b of [-.22, .22]) { const q = wallOf(kit, [at(cs + a - .05, ct + b + .05), at(cs + a - .05, ct + b - .05), at(cs + 2, ct)], 0); q.slab(0, q.l, 103.7, 103.94, -.1, 0); }
      // The garden wall: tiles on its back, two arches with brown gates
      const run = runOf(kit, detail, 6, 13), q = wallOf(kit, [at(1.3, 9), at(1.5, 18.2), run.back], 0), up = (u: number) => 99.6 + .5 * Math.max(0, (1.6 - u) / 1.6) ** 1.5, gates: [number, number][] = [14.9, 11.2].map(t => { const u = Math.abs(t - (q.point(0)[1] < q.point(1)[1] ? 9 : 18.2)); return [u - .5, u + .5] as [number, number]; }).sort((a, b) => a[0] - b[0]);
      let from = 0; for (const [a, b] of [...gates, [q.l, q.l] as [number, number]]) { kit.material = W; const n = Math.max(1, Math.round((a - from) / .8)); for (let i = 0; i < n; i++) { const u0 = from + (a - from) * i / n, u1 = from + (a - from) * (i + 1) / n; poly(kit, q, [[u0, 96.9], [u1, 96.9], [u1, up(u1)], [u0, up(u0)]], -.13, .13); } kit.material = 'sheetTar'; if (a > from) q.slab(from, a, 96.9, 97.7, .0, .15);
        if (b > a) { kit.material = W; const m = (a + b) / 2, N = detail < 2 ? 8 : 4; for (let i = 0; i < N; i++) { const u0 = a + (b - a) * i / N, u1 = a + (b - a) * (i + 1) / N, y = (u: number) => 99 + .32 * Math.sqrt(Math.max(0, 1 - ((u - m) / (b - m)) ** 2)); poly(kit, q, [[u0, y(u0)], [u1, y(u1)], [u1, up(u1)], [u0, up(u0)]], -.13, .13); } kit.material = 'doorMaroon'; q.slab(a, b, 97.1, 98.75, -.06, -.01); kit.material = 'iron';
          // The eastern gate ends in spikes, the western one in two scrolls
          if (a < q.l / 2) { const n = detail < 2 ? 7 : 3; for (let i = 0; i < n; i++) { const u = a + (b - a) * (i + .5) / n; poly(kit, q, [[u - .025, 98.75], [u + .025, 98.75], [u + .025, 98.92], [u, 99.02], [u - .025, 98.92]], -.05, -.02); } q.slab(a, b, 98.8, 98.83, -.05, -.02); }
          else if (detail < 2) for (const k of [-1, 1]) { const c = (a + b) / 2, turn: [number, number][] = []; for (let i = 0; i <= 12; i++) { const t = i / 12 * 1.6 * Math.PI, e = .1 - .05 * i / 12; turn.push([c + k * (.13 + e * Math.cos(t)), 98.87 + e * Math.sin(t)]); } turn.unshift([c + k * .46, 98.77]); for (let i = 1; i < turn.length; i++) { const [p, o] = [turn[i - 1], turn[i]]; poly(kit, q, [[p[0], p[1] - .014], [o[0], o[1] - .014], [o[0], o[1] + .014], [p[0], p[1] + .014]], -.05, -.025); } }
        } from = b; }
      // (round tiles laid across its back, each the cap over the gap between two others)
      kit.material = 'tile'; const n = Math.round(q.l / (detail < 2 ? .29 : .9)); for (let i = 0; i < n; i++) { const u0 = q.l * i / n, u1 = q.l * (i + 1) / n, y = up((u0 + u1) / 2), h = (u1 - u0) / 2, m = (u0 + u1) / 2; if (detail > 1) q.slab(u0, u1, y - .02, y + .1, -.22, .22); else { q.slab(u0, u1, y - .02, y + .02, -.2, .2); poly(kit, q, [0, 1, 2, 3, 4, 5].map(k => [m - h * .92 * Math.cos(k * Math.PI / 5), y + .02 + .12 * Math.sin(k * Math.PI / 5)] as [number, number]), -.23, .23); } }
    } });
}
/** White house with a rosy brown foot: a blank wall under tiles, a chimney with slots of brick at the edge of the lane. */
function foot(h: House): Front {
  const r = h.outline!;
  return made({ length: long(r), floor: h.floor, tops: [99.5], holes: [], more: blind(4), look: plainLook('limeFaint'),
    draw: ({ kit, f, detail }) => {
      coat(kit, f, 'graniteRose', 0, f.l, 96.6, 97.55, [], .03); lip(kit, f, 0, f.l, 100.15, detail);
      const [c, e] = spans(r, 0)(18.6, 19.6); kit.material = 'limeFaint'; f.slab(c, e, 99.6, 101.1, -1.5, -.9); kit.material = 'brickOrange'; for (const d of [-1.5, -1.08]) f.slab(c, e, 101.1, 101.14, d, d + .18); for (let i = 0; i < 5; i++) { const u = c + (e - c - .12) * i / 4; f.slab(u, u + .12, 101.1, 101.42, -1.5, -.9); } kit.material = 'limeFaint'; f.slab(c - .02, e + .02, 101.42, 101.48, -1.52, -.88); kit.material = 'tile'; f.slab(c - .08, e + .08, 101.48, 101.58, -1.58, -.82);
      panels(runOf(kit, detail, 18, -9), 12.3, 23.9, [99.1, 99], 'limeSmoke', 5.8); const run = runOf(kit, detail, 18, -9); kit.material = 'limeDark'; for (const s of [12.6, 17.9, 23.4]) { const [x, z] = at(s, EASTERN), q = wallOf(kit, [[x - .04, z], [x + .04, z], [x, z - 1]], 0); q.slab(0, .08, 99, 100.3, -.04, .04); }
    } });
}
/** The southern half of the same front: a narrow dark door, a window of two lights. */
function second(h: House): Front {
  const r = h.outline!, u = spans(r, 0), w = u(24.9, 25.75), d = u(21.7, 22.4), holes = [win(w[0], w[1], 97.95, 99.2, { frame: 'limeSmoke', grid: [2, 1] }), door((d[0] + d[1]) / 2, .35, 97.1, 99.3, 'timberDark')];
  return made({ length: long(r), floor: h.floor, tops: [99.45], holes, more: blind(r.length), look: { ...plainLook('limeFaint'), room: .1 },
    draw: ({ kit, f, detail }) => { coat(kit, f, 'graniteRose', 0, f.l, 96.5, 97.45, holes, .03); lip(kit, f, 0, f.l, 100.1, detail); kit.material = 'limeRose'; f.slab(w[0] - .06, w[1] + .06, 97.86, 97.95, 0, .1); } });
}
/** Long white front with a grey foot, cut in two by the door with three strips of glass. */
const grey = (right: boolean) => (h: House): Front => {
  const r = h.outline!, u = spans(r, 0), b = u(28.45, 29.65), d = u(31.25, 32.1), w = [u(32.7, 33.6), u(35, 36)];
  const holes = right ? [win(b[0], b[1], 97.1, 98.62)] : [...w.map(([p, q]) => shut(p, q, 97.45, 98.7, 1)), door((d[0] + d[1]) / 2, .42, 96.95, 98.85, 'limeGrey')];
  return made({ length: long(r), floor: h.floor, tops: [99], holes, more: blind(r.length), look: plainLook('limeFaint'),
    draw: ({ kit, f, detail }) => {
      coat(kit, f, 'limeSmoke', 0, f.l, 96.3, 97.3, holes, .03); lip(kit, f, 0, f.l, right ? 100.1 : 100, detail);
      if (right) { // A cage of rusty bars stands before the window.
        kit.material = 'latticeRust'; for (const y of [97.02, 98.64]) f.slab(b[0] - .05, b[1] + .05, y, y + .06, 0, .2); for (const v of [b[0] - .05, b[1]]) f.slab(v, v + .05, 97.02, 98.7, 0, .2); if (detail < 2) for (let i = 1; i < 7; i++) { const v = b[0] + (b[1] - b[0]) * i / 7; f.slab(v - .012, v + .012, 97.08, 98.64, .17, .2); }
        // East side: a pink wall with a pale edge, a green door in a grey frame
        const run = runOf(kit, detail, 30, -9), gate = (a: number, e: number, y: readonly [number, number]) => back(run, a, e, y, 'limeDamask', 'limeGrey'); gate(23.9, 30.5, [98.95, 98.9]); gate(32.4, 38.5, [98.9, 98.8]); const { q } = back(run, 30.5, 32.4, [99, 98.98], 'limeGrey', 'limeGrey'), m = q.l / 2; kit.material = 'gateGreen'; for (const k of [-.14, .12]) q.slab(m - .36, m + .36, 96.6, 98.5, k, k + .02);
      } else { const g = d[0] + .08, n = (d[1] - d[0] - .16) / 3; kit.material = 'limeCream'; for (let i = 0; i < 3; i++) f.block(g + n * i + .03, g + n * (i + 1) - .03, 97.25, 98.75, -.1, -.03); kit.material = 'limeDark'; for (let i = 0; i < 3; i++) f.block(g + n * i + .05, g + n * (i + 1) - .05, 97.28, 98.72, -.03, -.02); }
    } });
};
/** Cream front with brown shutters let down over its windows. */
const shutters = (south: boolean) => (h: House): Front => {
  const r = h.outline!, u = spans(r, 0), w = (south ? [[41.95, 42.9]] : [[36.95 + .25, 38.2], [39.7, 40.8]]).map(([a, b]) => u(a, b)), holes = w.map(([a, b]) => brown(a, b, 97.1, 98.25, south ? .6 : 1)), x = south ? spans(r, 4)(44.1, 44.95) : null;
  const inner = x ? [door((x[0] + x[1]) / 2, .42, 96.55, 98.5, 'limeGrey')] : [];
  return made({ length: long(r), floor: h.floor, tops: [98.35], holes, more: south ? { ...blind(r.length), 4: inner } : blind(r.length), look: plainLook('limeCream'),
    draw: ({ kit, f, side, detail }) => {
      lip(kit, f, 0, f.l, south ? 99.8 : 99.85, detail); kit.material = 'limeAsh'; for (const [a, b] of w) f.slab(a - .08, b + .08, 97, 97.1, 0, .12);
      if (south) { // The way in, in the notch before the cement house
        const q = side(4); coat(kit, q, 'limeFaint', 0, q.l, 96.2, 99.4, inner, .02); zigzag(runOf(kit, detail, 43, -9), 38.5, 48.3, [98.75, 98.5]); const run = runOf(kit, detail, 43, -9); post(run, at(48.5, EASTERN), 95.5, 98.9, 'limeDark', .24); }
    } });
};
/** Cement house under repair: one slope from end to end with a red edge, new white windows; south of it a shed clad in sheets under a tiled roof, then an old wall of a garden. */
function cement(h: House): Front {
  const r = h.outline!, u = spans(r, 2), w = [u(48.15, 49), u(49.95, 50.8)], holes = w.map(([a, b]) => win(a, b, 96.95, 98.1)), C = 'limeDark';
  return made({ length: long(r), floor: h.floor, tops: [98.15], holes: [], more: { ...blind(r.length), 2: holes }, look: plainLook('limeSmoke', 'limeSmoke'),
    draw: ({ kit, f, side, detail }) => {
      const s = side(2), y = (v: number) => 98.24 + .18 * v; kit.material = 'limeGrey'; poly(kit, s, [[0, y(0) - .35], [s.l, y(s.l) - .95], [s.l, y(s.l)], [0, y(0)]], 0, .015); kit.material = 'brickRed'; poly(kit, s, [[-.1, y(0) - .17], [s.l + .1, y(s.l) - .17], [s.l + .1, y(s.l) + .07], [-.1, y(0) + .07]], -.3, .17);
      kit.material = 'limeGrey'; f.slab(0, f.l, 96, 98.32, 0, .05); if (detail < 2) { kit.material = C; for (let v = 1.2; v < f.l; v += 1.2) f.block(v, v + .02, 96, 98.3, .05, .056); }
      const run = runOf(kit, detail, 62, 12); wall(run, at(60.2, 4.3), at(65.2, 4.6), [95.6, 95.5], [98.6, 98.4], 'rubbleDark', 'limeDark');
      // East side: rubble with a row of hollow bricks on it
      const e = runOf(kit, detail, 55, -9); back(e, 48.7, 62, [97.75, 97.35], 'rubbleGrey', 'brickOrange'); } });
}
/** Dark rough-cast front of one tall storey: a gate of bars at its northern end, two rollers, a bench of stone. */
function rough(h: House): Front {
  const r = h.outline!, u = spans(r, 0), w = [u(69.9, 70.9), u(72.1, 73.1)], holes = w.map(([a, b]) => shut(a, b, 96.9, 98.05, 1)), d = u(65.5, 66.4), C = 'limeDark';
  return made({ length: long(r), floor: h.floor, tops: [98], holes, more: blind(4), look: plainLook(C),
    draw: ({ kit, f, detail }) => {
      kit.material = C; poly(kit, f, [[0, 99.2], [f.l, 99.2], [f.l, 100.55], [0, 99.95]], -.25, .012); kit.material = 'limeSmoke'; poly(kit, f, [[0, 99.95], [f.l, 100.55], [f.l, 100.6], [0, 100]], -.3, .03); for (const [a, b] of w) f.slab(a - .1, b + .1, 96.78, 96.9, 0, .14);
      kit.material = 'limeAsh'; f.block(d[0] - .22, d[1] + .22, 95.5, 98.2, 0, .03); kit.material = 'sheetTar'; f.block(d[0], d[1], 95.6, 98.05, .03, .05); kit.material = 'doorGreen'; f.block(d[0], d[1], 95.6, 96.45, .05, .07); rails(f, d[0], d[1], 96.45, 98.05, .08, detail, .13); const b = u(66.9, 68)[0]; kit.material = 'limeSmoke'; f.slab(b, b + 1.1, 95.4, 96.2, 0, .42);
      panels(runOf(kit, detail, 70, -9), 62, 80.5, [97.5, 97], 'rubbleGrey', 2.3, -1); } });
}
/** White house of two floors over the garden wall of Rua Alto da Conchada (conchada582Fences.ts): yellow frames, iron guards, green shutters; to the lane a terrace on a blank wall with ribbons of small panes, its northern corner roofed. */
function twice(h: House): Front {
  const r = h.outline!, u = spans(r, 0), v = spans(r, 2), us = [[85.65, 86.6], [88.05, 89.05], [90.5, 91.45]].map(([a, b]) => v(a, b)), ribbon = [u(84.4, 87.7), u(88.5, 91.4)], open = u(84.5, 87.1);
  const upper = us.map(([a, b]) => win(a, b, 98.6, 99.65, { frame: 'white', grid: [2, 2] })), lower = [0, 2].map(i => ({ ...shut(us[i][0], us[i][1], 96.2, 97.5, 1), rollerFinish: 'doorGreen' } as Hole)), mid = us[1];
  const holes: Hole[] = [...ribbon.map(([a, b]) => win(a, b, 96.6, 97.05, { frame: 'white', grid: [6, 1] }))];
  return made({ length: long(r), floor: h.floor, tops: [97.8, 100.3], holes, more: { ...blind(r.length), 2: [...upper, ...lower, win(mid[0] - .05, mid[0] + .3, 96.4, 97.4)], 3: [win(3.4, 4.3, 98.2, 99.5)] }, look: { ...plainLook('limeFaint', 'limeButter'), wide: .14, loggiaOpen: true },
    draw: ({ kit, f, side, detail }) => {
      const s = side(2), G = 'doorGreen', W = 'limeFaint'; kit.material = 'limeButter'; for (const a of [0, s.l - .3]) s.block(a, a + .3, 94.5, 100.2, 0, .04); kit.material = G; s.slab(-.15, s.l + .15, 100.2, 100.34, 0, .22); for (const a of [-.1, s.l + .02]) s.slab(a, a + .09, 94.6, 100.2, .02, .12); kit.material = 'limeButter'; s.block(mid[1] - .72, mid[1] + .06, 94.6, 97.5, 0, .03); kit.material = 'sheetTar'; s.block(mid[1] - .64, mid[1] - .02, 94.7, 97.4, .03, .05); kit.material = 'iron'; rails(s, mid[1] - .62, mid[1] - .04, 95, 97.35, .08, detail, .12); for (const [a, b] of us) rails(s, a, b, 98.62, 99.1, .05, detail, .12);
      // The terrace: turned balusters, a pillar at the roofed corner, green gutters
      const [o0, o1] = open, edge = side(5); kit.material = W; f.slab(0, o0 - .25, 98.3, 98.45, -.15, .1); edge.slab(0, edge.l, 98.3, 98.45, -.15, .1); turnedRow(kit, f, .1, o0 - .3, 98.45, -.02, detail, .8); turnedRow(kit, edge, .1, edge.l - .1, 98.45, -.02, detail, .8); f.slab(o0, o1, 98.3, 98.45, -.1, .1); turnedRow(kit, f, o0, o1, 98.45, .03, detail, .7);
      // The corner stands open on both sides: white pillars, a ceiling of boards on beams, tiles that fall to the lane
      { const v = spans(r, 5, true), x = (t: number) => { const [a] = v(t, t); return a; }, d = (to: number) => -(94.6 - to), top = (t: number) => 100.12 + .09 * (t - 4), cover = (y0: number, y1: number, a: number, b: number, t0 = 3.75) => poly(kit, edge, [[x(t0), top(t0) + y0], [x(9.5), top(9.5) + y0], [x(9.5), top(9.5) + y1], [x(t0), top(t0) + y1]], d(a), d(b));
        kit.material = W; f.slab(o0 - .25, o0, 98.3, 100.12, -.3, 0); f.slab(o1, f.l, 98.3, 100.12, -.3, 0); edge.slab(Math.min(x(9.1), x(9.45)), Math.max(x(9.1), x(9.45)), 98.3, 100.55, d(87.05), d(87.3)); kit.material = 'timberPale'; cover(.1, .13, 84.3, 87.35); kit.material = 'timberWorn'; for (const a of [84.4, 85.35, 86.3, 87.2]) cover(-.02, .1, a, a + .12, 3.95); f.slab(o0 - .25, f.l, 100, 100.14, -.22, -.08);
        kit.material = 'tile'; cover(.13, .2, 84.25, 87.45); if (detail < 2) { kit.material = 'tileOld'; for (let a = 84.3; a < 87.3; a += .24) cover(.2, .25, a, a + .12, 3.7); } }
      kit.material = G; { const v = spans(r, 5, true), x = (t: number) => v(t, t)[0]; poly(kit, edge, [[x(3.75), 100.14], [x(9.5), 100.66], [x(9.5), 100.78], [x(3.75), 100.26]], -7.15, -7.03); } f.slab(o0 - .2, o0 - .1, 94.6, 100.2, .02, .12); for (const [a, b] of ribbon) { f.slab(a - .05, b + .05, 96.52, 96.58, 0, .05); } const dd = u(92.5, 93.5); kit.material = G; f.block(dd[0] - .07, dd[1] + .07, 93.8, 96.37, 0, .03); kit.material = 'white'; f.block(dd[0], dd[1], 93.8, 96.3, .03, .05);
      const l = u(92.2, 94.5); kit.material = 'white'; f.block(l[0], l[1], 96.55, 97.05, 0, .05); kit.material = 'glass'; for (let i = 0; i < 5; i++) f.block(l[0] + .06 + (l[1] - l[0] - .06) * i / 5, l[0] + (l[1] - l[0] - .06) * (i + 1) / 5, 96.61, 96.99, .05, .06);
      panels(runOf(kit, detail, 90, -9), 80.5, 96.5, [97, 95.5], 'rubbleGrey', 3.2, -1); } });
}
/** The other half of the white flats: three windows over three under green rollers, balconies in the cut southern corner; to the lane a long balcony and two narrow columns of glass. */
function flats(h: House): Front {
  const r = h.outline!, u = spans(r, 0), b = spans(r, 2), n = spans(r, 4), F = [[98.45, 99.7], [95.5, 96.75], [92.4, 93.7], [89.4, 90.65]] as const, green = (o: Hole) => ({ ...o, rollerFinish: 'doorGreen' } as Hole);
  const main = F.flatMap(([a, c], i) => [u(51.2, 52.4), u(48.85, 50.25)].map(([p, q], k) => i === 0 || i === 3 ? shut(p, q, a, c, i ? .9 : .95) : green(shut(p, q, a, c, i === 1 ? (k ? .3 : .5) : .95))));
  const [c0, c1] = n(54.2, 55.3), corner = [98, 95, 91.9].map((y, i) => i ? green(shut(c0, c1, y, y + 2.15, i === 2 ? .5 : .25)) : shut(c0, c1, y, y + 2.15, 1)).concat(shut(c0, c1, 89.3, 90.6, .9)), flank = [win(6.4, 7, 98.6, 99.3), win(6.4, 7, 95.7, 96.4), win(6.4, 7, 92.6, 93.3)];
  const rear = [b(50.6, 52), b(53.4, 54.8)].flatMap(([p, q], i) => [shut(p, q, 97.75, 99.85, 1), i ? green(shut(p, q, 94.75, 96.8, .95)) : win(p, q, 94.75, 96.8, { frame: 'white', grid: [3, 3] }), win(p + .1, q - .1, 91.9, 93.2)]).concat([98.9, 95.8].map(y => win(...b(48.1, 49.5), y, y + 1.4, { frame: 'white', grid: [2, 2] })));
  return made({ length: long(r), floor: h.floor, tops: [91.3, 94.4, 97.4, 100.9], holes: main, more: { ...blind(r.length), 2: rear, 3: flank, 4: corner }, look: { ...plainLook('limeFaint', 'limeButter'), wide: .1 },
    draw: ({ kit, f, side, detail }) => {
      const q = side(4); for (const y of [97.85, 94.85, 91.75]) { kit.material = 'limeAsh'; q.slab(0, q.l, y - .14, y, 0, 1.45); kit.material = 'ironWhite'; rails(q, .05, q.l - .05, y, y + .9, 1.4, detail, .13); q.slab(.02, .05, y + .85, y + .9, 0, 1.4); if (detail < 2) for (let d = .15; d < 1.35; d += .16) q.slab(.02, .045, y, y + .88, d, d + .025); }
      // Tiles over the cut corner
      kit.material = 'tile'; for (let i = 0; i < 4; i++) q.slab(-.1, q.l, 100.75, 101.5 - .17 * i, .42 * i, .42 * (i + 1)); kit.material = 'limeButter'; q.slab(-.1, q.l, 100.68, 100.76, 0, 1.68); for (const e of [0, 2, 3]) { const s = side(e); s.slab(e === 0 ? 0 : -.4, s.l + (e === 3 ? .4 : 0), 100.82, 100.97, 0, .45); }
      const s = side(3); kit.material = 'limeAsh'; s.block(4.3, 5.5, 89.5, 99.6, 0, .05); kit.material = 'glass'; s.block(4.42, 5.38, 89.7, 99.5, .05, .06); kit.material = 'white'; if (detail < 2) for (let y = 89.9; y < 99.4; y += .32) s.block(4.42, 5.38, y, y + .06, .06, .075);
      // Balcony of the top floor to the lane
      const k = side(2), [a, c] = b(50, 56.4); kit.material = 'limeAsh'; k.slab(a, c, 97.45, 97.6, 0, 1.15); kit.material = 'ironWhite'; rails(k, a + .03, c - .03, 97.6, 98.5, 1.1, detail, .14); for (const v of [a, c - .04]) k.slab(v, v + .04, 98.45, 98.5, 0, 1.1); kit.material = 'limeAsh'; k.slab((a + c) / 2 - .75, (a + c) / 2 + .75, 97.6, 98.55, 1.02, 1.14);
      // Yard to Rua Guilherme Gomes Fernandes: a low wall with a rail between posts, a gate to the passage on the south
      const run = runOf(kit, detail, 52, -15), line = (v: number) => at(v, -29 - .147 * (v - 47.9)); { const { q: g, at: y } = wall(run, line(48), line(53.9), [88.6, 88.2], [90.2, 90], 'limeAsh', 'limeSmoke'); kit.material = 'ironWhite'; for (let i = 0; i < 3; i++) { const a0 = g.l * i / 3, a1 = g.l * (i + 1) / 3, top = Math.max(y(a0), y(a1)) + .07; rails(g, a0, a1, top, top + .5, 0, detail, .14); } } for (const p of [47.8, 54, 57.4]) post(run, line(p), 88, 90.7, 'limeDark', .22); leaves(run, line(54.2), line(57.2), 88.9, 90.4, 89, 'ironWhite');
    } });
}

/** What no street shows: bare walls in the colour the air photograph has for them. */
const bare = (colour: string, top: number, doors?: readonly [edge: number, from: number, to: number, y0: number, y1: number, colour: string], sills?: readonly [edge: number, y: number]) => (h: House): Front => {
  const r = h.outline!, n = r.length, l = sills ? long(r, sills[0]) : 0, more = { ...blind(n), ...(sills && { [sills[0]]: [win(l * .3 - .5, l * .3 + .5, sills[1], sills[1] + 1), win(l * .7 - .5, l * .7 + .5, sills[1], sills[1] + 1)] }) };
  return made({ length: long(r), floor: h.floor, tops: top - h.floor > 4 ? [h.floor + 3, top] : [top], holes: [], more, look: plainLook(colour), draw: doors && (({ kit, side }) => { const [e, a, b, y0, y1, paint] = doors, s = side(e); kit.material = paint; s.block(a, b, y0, y1, 0, .04); }) });
};
/** Nothing but posts under a sheet of white: the shed on the terrace. */
const canopy = bare('limeAsh', 92.75, [0, 3, 6.5, 90.5, 92.5, 'limeDark']);

const make: Record<number, (h: House) => Front> = { [GABLE]: gable, [TERRACE]: terrace, [BROWN]: foot, [COURT]: second, [WHITE]: grey(true), [LONGER]: grey(false), [CREAM]: shutters(false), [NOTCH]: shutters(true), [CEMENT]: cement, [ROUGH]: rough, [TWICE]: twice, [FLATS]: flats,
  [ROOM]: bare('limeCream', 100.6), [PALE]: bare('limeCream', 97.7), [STRIP]: bare('limeAsh', 97.7, [0, .25, 1.1, 95.7, 97.5, 'gateGreen']), [NOOK]: bare('limeAsh', 97.8, [0, .9, 1.8, 95.7, 97.6, 'timberPale']), [STORE]: bare('limeAsh', 97.9), [TALL]: bare('limeFaint', 101.9, undefined, [0, 99.6]), [EAST]: bare('limeSmoke', 91.55, [0, 1, 1.9, 89.5, 91.4, 'timberPale']),
  [SHED]: bare('limeDark', 91.9, [0, .7, 1.6, 89.2, 91.1, 'timberPale']), [SLAB]: bare('limeAsh', 90.4, [0, 1, 3.4, 87.8, 90, 'gateGreen']), [CANOPY]: canopy, [TILED]: bare('limeCream', 90.4, [0, 1, 1.9, 88, 90, 'timberPale'], undefined), [LOWER]: bare('limeCream', 89.3, [0, 1.4, 2.3, 87.6, 89.3, 'timberPale']), [SUNK]: bare('limeCream', 86.3) };
/** White front of the house whose other half is a deck: its body is measured with Rua Alto da Conchada, the windows to the lane are set on its wall here. */
const deck = (kit: MeshKit, r: readonly P[], detail: number) => {
  const f = wallOf(kit, r, 0), u = spans(r, 0), W = 'white'; for (const [s0, s1, y0, y1, drop] of [[79.45, 80.55, 96.95, 98.2, .15], [81.75, 82.75, 96.95, 98.15, .5], [74.9, 75.8, 97, 98.2, 1]] as const) { const [a, b] = u(s0, s1), m = (a + b) / 2, y = y1 - (y1 - y0) * drop; kit.material = W; f.block(a, b, y0, y1, 0, .03); kit.material = 'glass'; if (drop < 1) for (const [p, q] of [[a + .07, m - .04], [m + .04, b - .07]]) f.block(p, q, y0 + .07, y - .02, .03, .04); kit.material = 'limeAsh'; f.slab(a - .1, b + .1, y0 - .09, y0, 0, .13); if (detail < 2) { kit.material = 'limeGrey'; for (let v = y + .06; v < y1 - .03; v += .1) f.block(a + .05, b - .05, v, v + .02, .03, .036); } }
  kit.material = 'doorGreen'; const line = (a: number, b: number, y: number) => { const [p, q] = u(a, b); f.slab(p, q, y - .14, y, .02, .2); }, pipe = (s: number, y0: number, y1: number) => { const a = u(s, s)[0]; f.slab(a - .05, a + .05, y0, y1, .02, .12); };
  // (two roofs, each with its gutter; the upper one empties on the lower)
  line(74.2, 78.9, 99.72); line(78.7, 83.8, 98.72); pipe(78.75, 98.72, 99.6); pipe(83.5, 95, 98.6);
};
export function misericordia593(h: House, look: Look): Look {
  if (h.seed === DECK) { const r = h.outline, { wingFront, holes } = look; if (!r || h.front || !h.lidar?.parts) return look; return { ...look, holes: (s, i, l) => s.edge === 0 || s.first ? [] : holes(s, i, l), wingFront: (f, heights, top, detail) => { wingFront?.(f, heights, top, detail); if (top > 97 && top < 99.3) deck(f.kit, r, detail); } }; }
  const draw = make[h.seed]; if (!draw || h.front || !h.lidar?.compound || !BODIES[h.seed]) return look;
  return { ...dress(h, look, draw(h)), seam: undefined, parapet: undefined };
}
