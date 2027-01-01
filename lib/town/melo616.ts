import type { CompoundRoof, House, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, wallOf, type Front } from './castro479.ts';
import { d, roll, w } from './flores483.ts';
import { line, type Wall } from './saragoca510.ts';
import { balusters, dormer, front, oval, poly, rails } from './bandeira540.ts';
import { plan, rise, turned, type Line } from './surveyKit.ts';

// Rua Fernando de Melo from the Avenida Marnoco e Sousa down to the lower street, 2026 (ticket 616).
// Panoramas of 2022–2026 (the villa in scaffolding: 2009), orthophoto of 2025, DGT heights of 2024. What was seen from where: sites/coimbra-timeline/dossiers/today/rua-fernando-de-melo/README.md
// Along a wall in metres from its left end; heights are over the sea.

const CONVENT = 1481523669, WHITE = 792699592, GATE = 1132054422, RED = 1291649088, SHED = 395822931, NOOK = 790678607, STORE = 933331023, GARAGE = 759244144, CORNER = 824412416, ROSE = 822354538, SHOPS = 1217586326, GREY = 1912396031;
const MANSARD = 770008633, YELLOW = 1176361961, HIDDEN = 1402183915, NARROW = 218275074, LOGGIA = 603041542, ANNEX = 1444928115, LEAN = 519378940, ARCADE = 1917061516, KEEP = 76582509;
/** First corner and number of corners: the plots these notes were taken on. */
const PLOTS: Record<number, readonly [number, number, number]> = {
  [CONVENT]: [830.6, 342.2, 12], [WHITE]: [898.6, 357.8, 6], [GATE]: [881.7, 360.1, 4], [RED]: [873, 374.7, 4], [SHED]: [876.2, 375.6, 4], [NOOK]: [877.6, 378.8, 6], [STORE]: [809.2, 369.2, 4], [GARAGE]: [815.6, 350, 4], [CORNER]: [805.5, 352.8, 6],
  [ROSE]: [773.2, 319.5, 4], [SHOPS]: [763, 320, 14], [GREY]: [748.4, 315.4, 6], [MANSARD]: [776.8, 343.2, 4], [YELLOW]: [765.4, 339.5, 4], [HIDDEN]: [755.8, 336.8, 4], [NARROW]: [744, 332.2, 4], [LOGGIA]: [735.3, 329.5, 6], [ANNEX]: [734.4, 340, 4], [LEAN]: [757.2, 350.9, 4], [ARCADE]: [883.1, 393.4, 4], [KEEP]: [897.2, 411.6, 12],
};
/** The plan counts the balconies in: laser and panoramas have these two fronts one to three metres behind it. */
const PLACED: Record<number, P[]> = {
  [SHOPS]: [[762.9, 318.4], [768.9, 320.3], [769.55, 319.8], [770.55, 316.65], [771.75, 317.04], [772.9, 313.4], [774.1, 309.9], [775, 307.2], [774.1, 306.3], [766.3, 303.5], [765.9, 304], [764.5, 303.5], [760.4, 316.3], [762.7, 317.2]],
  [GREY]: [[749.3, 312.4], [756.26, 314.76], [755.84, 315.99], [759.8, 317.33], [764.5, 304.4], [761.8, 303.5], [762.2, 302.6], [754, 299.9]],
};
const starts = (r: P[] | undefined, x: number, z: number, n: number) => r?.length === n && r[0][0] === x && r[0][1] === z;
const known = (h: House) => { const p = PLOTS[h.seed]; return !!p && starts(h.outline, ...p); };
const done = (h: House) => { const b = PLACED[h.seed]; return b ? starts(h.outline, b[0][0], b[0][1], b.length) : known(h); };
export const melo616Seeds = Object.keys(PLOTS).map(Number);

export function meloPlot(h: House): House {
  if (!known(h) || h.lidar?.compound) return h;
  const r = PLACED[h.seed] ?? h.outline!, k = plan(r), c: P = [r.reduce((s, p) => s + p[0], 0) / r.length, r.reduce((s, p) => s + p[1], 0) / r.length];
  const roof = (eaves: number, ridge: number, slopes: RoofPlane[], more: Partial<CompoundRoof> = {}): House['lidar'] => ({ eaves, ridge, compound: { slopes, groups: [slopes.map((_, i) => i)], ...more } });
  /** A plane through a height at one point, climbing so much to the east and so much to the south. */
  const at = (x: number, z: number, y: number, east: number, south: number): RoofPlane => [east, south, y + east * (r[0][0] - x) + south * (r[0][1] - z)];
  /** The plane over one wall: its height there and its climb. */
  const over = (e: number, y: number, by: number): RoofPlane => rise(r[0], [r[e], r[(e + 1) % r.length]], c, y, by);
  const stack = (x0: number, z0: number, x1: number, z1: number, top: number) => ({ ring: turned([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]), plane: [0, 0, top] as RoofPlane, chimney: true });
  const own = { ...h, outline: r, front: undefined, ...(PLACED[h.seed] ? { eaves: undefined, land: h.seed === GREY && h.land ? [h.land[0], h.land[0], h.land[0], ...h.land.slice(1)] as House['land'] : h.land } : {}) };
  switch (h.seed) {
    // Three hipped wings of their own height; the middle one dies into the ridges of the other two.
    case CONVENT: {
      const wing = (ring: P[], ys: readonly (readonly [number, number])[]) => { const m: P = [0, 1].map(j => ring.reduce((s, p) => s + p[j], 0) / ring.length) as unknown as P; return ys.map(([y, by], i) => rise(r[0], [ring[i], ring[(i + 1) % ring.length]], m, y, by)); };
      const E: P[] = [[830.6, 342.2], [852.9, 349], [858.4, 331.3], [836.5, 324.6]], W: P[] = [[803.3, 330], [816, 334.1], [819.2, 313.5], [809.2, 310.4]], mid: P = [825, 328];
      const lines: [Line, number, number][] = [[[[816.9, 330.9], [832.4, 335.9]], 125.2, .467], [[[816.9, 320.8], [829.7, 324.9]], 125.35, .342], [[[812.5, 322], [815, 314]], 125.5, 5], [[[843, 337], [845.5, 329]], 125.5, 5]];
      const slopes = [...wing(E, [[124.72, .43], [124.88, .45], [124.7, .433], [125.4, .444]]), ...wing(W, [[125.09, .509], [124.73, .42], [124.88, .427], [125.21, .505]]), ...lines.map(([l, y, by]) => rise(r[0], l, mid, y, by))];
      return { ...own, floor: 111.3, floors: 5, lidar: { eaves: 125, ridge: 128.6, compound: { slopes, groups: [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11]] } } };
    }
    case WHITE: return { ...own, floor: 119.2, land: h.land?.map(v => Array.isArray(v) ? v.map(w => w + h.floor - 119.2) : v + h.floor - 119.2) as House['land'], lidar: roof(122.8, 122.8, [[0, 0, 122.8]], { finish: 'gravel' }) };
    // Not three storeys but a low tiled car shelter behind a black gate.
    case GATE: return { ...own, floor: 119.03, floors: 1, lidar: roof(122.2, 122.9, [over(1, 122.33, .305), over(3, 122.29, .158)]) };
    case RED: return { ...own, floors: 1, lidar: roof(121.9, 122.5, [at(873.1, 380.2, 122.17, .188, .054)], { finish: 'red' }) };
    case SHED: return { ...own, floors: 1, lidar: roof(121.8, 122.5, [at(879.3, 374.8, 122.14, -.129, .113)]) };
    case NOOK: return { ...own, floors: 1, lidar: roof(122.3, 122.9, [at(878, 378, 122.62, -.1, .08)]) };
    case STORE: return { ...own, floor: 112.4, floors: 1, lidar: roof(114.2, 115.9, [over(0, 114.22, .513), over(1, 114.17, .566), over(2, 114.88, .435), over(3, 115.47, .077)]) };
    case GARAGE: return { ...own, floor: 111.25, floors: 1, lidar: roof(114.3, 116.1, [over(0, 114.1, .42), over(1, 114.73, .6), over(3, 114.29, .45)]) };
    case CORNER: return { ...own, floors: 2, lidar: roof(119.1, 121.5, [over(0, 118.89, .561), over(1, 119.5, .35), over(4, 119.51, .58), over(5, 119.04, .529)], { caps: [stack(798.6, 353.4, 799.5, 354.3, 121.9)] }) };
    case ROSE: return { ...own, floors: 2, lidar: roof(117, 120.9, [over(0, 117.27, .64), over(2, 116.65, .6)]) };
    // Two flat-topped dormers let into the slope over the street.
    case SHOPS: return { ...own, floors: 4, lidar: roof(117, 120.3, [over(0, 117.25, .46), over(8, 116.76, .435)], { caps: [[-.8, .5], [4.2, 5.5]].map(([a, b]) => ({ ring: k.box(a, b, 1.9, 4.9), plane: [0, 0, 119.5] as RoofPlane, dormer: true })) }) };
    case GREY: return { ...own, floors: 4, lidar: roof(116.8, 119.35, [over(0, 117.04, .417), over(6, 116.63, .344), over(7, 116.8, .46)], { caps: [stack(761.7, 307.1, 762.5, 309.9, 121.3)] }) };
    // Since the works of 2025–26 a steep red metal storey stands on the walls; the top is still that of the laser.
    case MANSARD: return { ...own, floors: 2, lidar: roof(115.15, 118.4, [...[0, 1, 3].map(e => over(e, 115.15, 2.6)), over(0, 116.93, .292), over(1, 117.23, .351), over(2, 117.2, .364), over(3, 117.01, .295)], { finish: 'red' }) };
    case YELLOW: return { ...own, floors: 2, lidar: roof(114.6, 117.3, [over(0, 114.56, .526), over(2, 115.8, .464)]) };
    case HIDDEN: return { ...own, floors: 2, lidar: roof(113.6, 117.3, [over(0, 113.3, .74), over(1, 113.83, .64), over(2, 115, .5), over(3, 113.3, .64)]) };
    case NARROW: return { ...own, floors: 2, lidar: roof(111.8, 115.4, [over(0, 111.65, .482), over(2, 112.28, .513)]) };
    case LOGGIA: return { ...own, floors: 3, lidar: roof(112.8, 115.6, [over(0, 112.69, .501), over(1, 113.18, .551), over(2, 113.33, .59), over(5, 112.86, .495)]) };
    case ANNEX: return { ...own, floors: 3, lidar: roof(112.2, 113, [at(731.7, 340.8, 112.54, -.064, .15)]) };
    case LEAN: return { ...own, floors: 1, lidar: roof(111.3, 112.9, [at(756.2, 348.4, 112.01, -.267, -.1)]) };
    // A lower roof over the corner loggia, and three chimneys.
    case ARCADE: return { ...own, floors: 2, lidar: roof(129, 132.9, [over(0, 130.1, .5), over(1, 128.95, .42), over(2, 129.31, .51), over(3, 129.19, .367), over(1, 129.75, .38), rise(r[0], [[885.3, 386.4], [905, 392.6]], [896, 386], 128.9, 40)], { groups: [[0, 1, 2, 3], [4, 2, 3, 5]], caps: [stack(892.3, 385.1, 893.8, 386.8, 134.2), stack(887.5, 383.3, 889.2, 384.7, 132.8)] }) };
    // Flat over the rounded wing with the tower, tiled behind it.
    case KEEP: return { ...own, floors: 3, lidar: { eaves: 129, ridge: 132.1, compound: { slopes: [rise(r[0], [[880, 401.5], [893, 405.9]], [884, 409], 129.65, .535), rise(r[0], [[875.8, 410.7], [890.8, 415.7]], [884, 409], 129.12, .6), rise(r[0], [[880, 398.4], [875.8, 410.7]], [884, 409], 128.3, .481), rise(r[0], [[890.8, 415.7], [893.6, 405]], [884, 409], 128.9, .587), [0, 0, 129.5], rise(r[0], [[892.6, 409.8], [893.5, 403.4]], [896, 407.5], 129.5, 60), [0, 0, 129.3], rise(r[0], [[880.9, 399.5], [890, 402.6]], [886, 396], 129.3, 60)], groups: [[0, 1, 2, 3], [4, 5], [6, 7]] } } };
  }
  return h;
}

type Sketch = { floor: number; tops: number[]; holes: Hole[]; more?: Record<number, Hole[]>; look: Partial<Look>; draw?: NonNullable<Parameters<typeof front>[0]['draw']>; length: number };
/** Holes at heights over the sea, put into the storeys they belong to, from left to right. */
const split = (floor: number, tops: readonly number[], holes: readonly Hole[]) => {
  const base = tops.map((_, i) => i ? tops[i - 1] : floor), rows: Hole[][] = tops.map(() => []);
  for (const o of holes) rows[Math.max(0, base.findLastIndex(b => b <= o.y0 + .35))].push(o);
  return { rows: rows.map(row => row.sort((a, b) => a.u - b.u)), base };
};
/** front() hangs a storey on its lowest balcony: the other walls have to follow. */
const lifted = (base: readonly number[], rows: readonly Hole[][]) => base.map((b, i) => { const feet = rows[i].filter(o => o.balcony && !o.flush).map(o => o.y0 - .03); return feet.length ? Math.max(b, Math.min(...feet)) : b; });
export const made = ({ floor, tops, holes, more = {}, look, draw, length }: Sketch): Front => front({ length, look, draw,
  floors: tops.map((t, i) => t - (i ? tops[i - 1] : floor)),
  rows: split(floor, tops, holes).rows.map(row => row.map(o => ({ ...o, y0: o.y0 - floor, y1: o.y1 - floor }))),
  more: Object.fromEntries(Object.entries(more).map(([e, list]) => { const { rows, base: even } = split(floor, tops, list), base = lifted(even, split(floor, tops, holes).rows); return [e, rows.map((row, i) => row.map(o => ({ ...o, y0: Math.max(0, o.y0 - base[i]), y1: o.y1 - base[i] })))]; })) });
export const door = (u: number, half: number, y0: number, y1: number, colour: string, more: Partial<Hole> = {}): Hole => ({ ...d(u, half, y1, { colour, fanlight: false, ...more }), y0, surveyedEntry: true });
export const pane = (u: number, half: number, y0: number, y1: number): Hole => ({ u, half, y0, y1, pane: 'shop', own: true });
export const long = (r: readonly P[], e = 0) => { const [a, b] = [r[e], r[(e + 1) % r.length]]; return Math.hypot(b[0] - a[0], b[1] - a[1]); };

/** Masonry along a line in the street, from top to top where the street falls; `back` is a point behind it. */
export type Run = { kit: MeshKit; detail: number; back: P };
export const wall = ({ kit, back }: Run, a: P, b: P, foot: readonly [number, number], top: readonly [number, number], colour: string, cope = 'limeAsh') => {
  const q = wallOf(kit, [a, b, back], 0), flip = Math.hypot(q.point(0)[0] - a[0], q.point(0)[1] - a[1]) > .01, [f0, f1] = flip ? [foot[1], foot[0]] : foot, [t0, t1] = flip ? [top[1], top[0]] : top;
  kit.material = colour; poly(kit, q, [[0, f0], [q.l, f1], [q.l, t1], [0, t0]], -.12, .12);
  kit.material = cope; poly(kit, q, [[-.03, t0], [q.l + .03, t1], [q.l + .03, t1 + .09], [-.03, t0 + .09]], -.17, .17);
  return { q, at: (u: number) => t0 + (t1 - t0) * u / q.l };
};
/** A fence of uprights on such a wall, in level bays of two metres and a half. */
export const fenced = (run: Run, a: P, b: P, foot: readonly [number, number], top: readonly [number, number], height: number, colour: string, cope?: string, bars = 'iron') => {
  const { q, at } = wall(run, a, b, foot, top, colour, cope), n = Math.max(1, Math.round(q.l / 2.5)); run.kit.material = bars;
  for (let i = 0; i < n; i++) { const u = q.l * i / n, v = q.l * (i + 1) / n, y = Math.max(at(u), at(v)) + .05; rails(q, u, v, y, y + height, 0, run.detail, .15); }
};
/** A square post with a pyramid on it. */
export const post = ({ kit }: Run, [x, z]: P, foot: number, top: number, colour: string, half = .2) => {
  const q = wallOf(kit, [[x - half, z], [x + half, z], [x, z - 1]], 0); kit.material = colour; q.slab(0, 2 * half, foot, top - .28, -half, half); q.slab(-.05, 2 * half + .05, top - .28, top - .2, -half - .05, half + .05);
  for (let i = 0; i < 3; i++) { const t = .05 + half * i / 3; q.slab(t, 2 * half - t, top - .2 + .07 * i, top - .13 + .07 * i, -half + t, half - t); }
};
/** Two leaves between posts: plain sheet below, bars above, or sheet to the top. */
export const leaves = ({ kit, back, detail }: Run, a: P, b: P, foot: number, top: number, sheet: number, colour: string) => {
  const q = wallOf(kit, [a, b, back], 0); kit.material = colour; q.slab(.04, q.l / 2 - .01, foot, sheet, -.03, .03); q.slab(q.l / 2 + .01, q.l - .04, foot, sheet, -.03, .03);
  if (top > sheet + .1) rails(q, .04, q.l - .04, sheet, top, 0, detail, .12);
};

/** House of nuns: cream walls of three and four rows under a broad hipped roof, a chapel behind the pilaster, a door under a turreted balcony. */
function convent(h: House): Front {
  const six = { frame: 'white', grid: [3, 3] as const }, two = { frame: 'white', grid: [2, 3] as const }, low = { frame: 'white', grid: [2, 2] as const };
  const r = h.outline!, L = long(r), M = 15.5, mid = [.4, 3.05, 5.95, 8.7, 11.35, 14];
  // Yard sides: nothing of them is seen from a street, plain windows stand for what is there
  const yard = (l: number): Hole[] => { const n = Math.floor(l / 2.8); return Array.from({ length: n }, (_, i) => l * (i + .5) / n).flatMap(u => [w(u, .5, 115.8, 117, low), w(u, .5, 117.9, 119.1, two), w(u, .5, 120.4, 121.6, two)]); };
  const south = [-1.5, .95, 3.65, 6.15, 8.75, 11.5].map(u => u + 2);
  return made({ length: L, floor: h.floor, tops: [115, 117.3, 119.75, 124.9],
    holes: [...[-2.4, -1, .4].map(u => w(u + 3.3, .6, 115.75, 116.6, low)), ...[3.4, 4.75, 6.1, 7.4].map(u => w(u + 2, .58, 115.8, 116.7, low)), w(12.9, .6, 115.9, 117, low), ...[-2.4, -1, .4].map(u => w(u + 3.3, .6, 117.8, 119, six)), ...[3.6, 5.9, 8.4, 10.9].map(u => w(u + 2, .52, 117.9, 119.1, two)), ...south.map(u => w(u, .44, 120.4, 121.25, low)), ...[15.7, 18, 20.3].flatMap(u => [w(u, .5, 117.9, 119.1, two), w(u, .44, 120.4, 121.25, low)])],
    more: {
      10: [...[.68, 2, 5.95].map(u => w(u, .32, 112.55, 113.55, low)), ...[.58, 2.04, 3.48, 4.9, 6.3, 7.7].map(u => w(u, .55, 115.55, 116.87, six)), door(11.3, .75, 115.1, 117.1, 'timberDark'), w(14.4, .5, 115.9, 117.05, low), ...mid.filter((_, i) => i !== 4).map(u => w(u, .5, 118.95, 120.4, two)), w(11.33, .46, 118.1, 120.4, { frame: 'white', grid: [2, 4] }), ...mid.map(u => w(u, .5, 122, 123.05, low))],
      11: [w(.35, .33, 116.6, 117.8, two), w(1.2, .36, 116.6, 117.8, two), w(2.7, .4, 116.6, 117.8, two), w(.3, .3, 119, 121.1, two), w(1.2, .33, 119, 121.1, two), w(2.7, .33, 119, 121.1, two), w(1.13, .38, 122.1, 124.1, two)].map(o => ({ ...o, u: o.u + .7 })),
      8: [...[2.8, 5.2, 7.6].flatMap(u => [w(u, .55, 117.95, 119.15, two), w(u, .48, 121.9, 123, low)]), door(5.3, .85, 111.5, 113.95, 'doorRed', { rise: .5, blind: true }), w(1.9, .2, 112.7, 113.8, { frame: 'white', grid: [1, 2] }), w(8.7, .2, 112.7, 113.8, { frame: 'white', grid: [1, 2] })],
      9: [door(.9, .38, 111.5, 113.3, 'timberDark')],
      ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map(e => [e, yard(long(r, e))])),
    },
    look: { wall: 'limeButter', band: 'limeAsh', wide: .1, frame: 'white' },
    draw: ({ kit, side, f, detail }) => {
      const run: Run = { kit, detail, back: [840, 320] }, m = side(10), c = side(8), t = side(9);
      kit.material = 'limeAsh'; for (const q of [f, side(1), m, c, t, side(7), side(11)]) { q.slab(0, q.l, 124.45, 124.62, -.02, .12); q.slab(0, q.l, 124.75, 124.95, -.02, .22); }
      // Chapel: round-headed door in a stone frame that runs up in an ogee to a four-lobed light; a strip of stone on both its edges
      const stone = 'limeAsh'; kit.material = stone; c.block(4.05, 4.42, 111.4, 114, 0, .14); c.block(6.18, 6.55, 111.4, 114, 0, .14);
      for (const k of [-1, 1]) for (const q of [[[1.25, 113.9], [.88, 113.9], [.8, 114.5], [1.05, 115]], [[1.05, 115], [.8, 114.5], [.45, 114.75], [.7, 115.9]], [[.7, 115.9], [.45, 114.75], [0, 114.85], [0, 116]], [[.7, 115.9], [.42, 115.9], [.42, 117], [.62, 116.9]]] as const) poly(kit, c, q.map(([u, y]) => [5.3 + k * u, y] as const), 0, .14);
      poly(kit, c, [[4.68, 116.85], [5.92, 116.85], [5.3, 117.45]], 0, .14);
      for (const [x, y] of [[-.19, 0], [.19, 0], [0, .19], [0, -.19]]) { kit.material = stone; poly(kit, c, oval(5.3 + x, 116.4 + y, .3, .3, 10), 0, .1); kit.material = 'glass'; poly(kit, c, oval(5.3 + x, 116.4 + y, .2, .2, 10), .1, .12); }
      kit.material = stone; c.block(0, .6, h.foot - .5, 124.4, 0, .09); c.block(9.95, 10.85, h.foot - .5, 124.4, 0, .09); for (let i = 0; i < 4; i++) c.slab(3.4, 7.2, 110.4, 111.45 - .2 * i, .02 + .35 * i, .02 + .35 * (i + 1));
      kit.material = stone; c.block(11.15, 11.75, 114.3, 121.9, 0, .06); kit.material = 'glass'; c.panel(11.27, 11.63, 114.45, 121.75, .07);
      // The balcony: a stone tray between two little pointed turrets, shield above the door; steps down to the yard
      kit.material = 'limeWarm'; m.block(10.35, 10.55, 115.1, 117.5, 0, .12); m.block(12.05, 12.25, 115.1, 117.5, 0, .12); m.slab(10, 13, 117.5, 117.95, 0, .85);
      for (const u of [10.15, 12.85]) { m.slab(u - .2, u + .2, 117.3, 119.2, .5, .9); m.slab(u - .14, u + .14, 119.2, 119.6, .56, .84); m.slab(u - .07, u + .07, 119.6, 120.05, .63, .77); }
      if (detail < 2) { balusters(m, 10.35, 12.65, 117.95, .72, detail, .85, .28); poly(kit, m, oval(11.33, 121.2, .32, .42, 10), 0, .12); }
      for (let i = 0; i < 8; i++) m.slab(10.2, 12.4, 112.5, 115.1 - .24 * i, .02 + .3 * i, .02 + .3 * (i + 1));
      // Along the street: fence to the chapel, iron gate under a hoop, then the wall that climbs to nearly five feet over the pavement
      const x = (u: number): P => [803 + .952 * u, 334 + .305 * u], wm = 'limeFaint';
      fenced(run, [799.6, 331], [805.3, 312.5], [107.7, 107.5], [110.3, 110.3], .5, wm); fenced(run, x(-4.4), x(4), [107.8, 109.5], [109.95, 110.5], .8, wm); fenced(run, x(4), x(9.5), [109.5, 110.7], [110.55, 110.9], .8, wm); wall(run, [799.6, 331], x(-4.4), [107.7, 107.8], [110.3, 110], wm);
      post(run, x(9.65), 110.5, 111.95, wm); post(run, x(11.55), 110.5, 112.5, wm, .25); leaves(run, x(9.85), x(11.3), 110.75, 111.7, 111, 'iron');
      const g = wallOf(kit, [x(9.65), x(11.55), run.back], 0); kit.material = 'iron'; for (let i = 0; i < 8; i++) { const a = Math.PI * i / 8, b = Math.PI * (i + 1) / 8, p = (v: number, s: number) => [g.l / 2 - s * Math.cos(v), 112 + .8 * s * Math.sin(v)] as const; poly(kit, g, [p(a, .92), p(b, .92), p(b, .98), p(a, .98)], -.03, .03); }
      wall(run, x(11.8), x(16.3), [110.6, 111.2], [112.2, 112.4], wm); wall(run, x(16.3), x(20.9), [111.2, 111.7], [112.5, 114.55], wm); wall(run, x(20.9), x(29), [111.7, 113], [114.55, 114.8], wm); wall(run, x(29), x(36.5), [113, 114], [114.8, 115.75], wm); wall(run, x(36.5), x(52.5), [113.9, 116.4], [115.75, 117.9], wm);
      // On to the green gates of the yard beside the white block, bars crossed over plain sheet, a white post at its corner
      wall(run, x(52.5), x(70.6), [116.3, 118.4], [118.7, 120.9], wm); const g0: P = [870.4, 355.8], g1: P = [873, 356.8], gw = wallOf(kit, [g0, g1, run.back], 0); post(run, [873.3, 356.95], 118.3, 121.5, wm, .27);
      kit.material = 'shutter'; gw.slab(.04, gw.l / 2 - .02, 118.45, 120.2, -.03, .03); gw.slab(gw.l / 2 + .02, gw.l - .04, 118.45, 120.2, -.03, .03); for (let i = 0; i <= 4; i++) { const u = .06 + (gw.l - .12) * i / 4; gw.slab(u - .03, u + .03, 120.2, 121.35, -.03, .03); } gw.slab(.04, gw.l - .04, 121.3, 121.36, -.03, .03);
      if (detail < 2) for (let i = 0; i < 8; i++) { const a = .06 + (gw.l - .12) * i / 8, b = a + (gw.l - .12) / 8; for (const y of [120.2, 120.77]) { poly(kit, gw, [[a, y], [a + .04, y], [b, y + .57], [b - .04, y + .57]], -.015, .015); poly(kit, gw, [[b - .04, y], [b, y], [a + .04, y + .57], [a, y + .57]], -.015, .015); } }
    } });
}

/** White box of one storey: by its corner a shallow niche with glass in wooden frames on both sides of a leaf of pale laths that lie level and swell a little at one edge; its end by the green gates is blind. */
function white(h: House): Front {
  return made({ length: long(h.outline!), floor: h.floor, tops: [122.8], holes: [], more: { 3: [], 4: [{ u: 2.7, half: 2.55, y0: 119.2, y1: 122.3, pane: 'loggia', own: true, colour: 'limeCream' }], 5: [] }, look: { wall: 'white', band: 'limeGrey', wide: .04, frame: 'limeSmoke', loggiaOpen: true },
    draw: ({ kit, side, detail }) => {
      const s = side(4), n = side(0), g = side(1);
      for (const q of [s, side(3), n, g, side(5), side(2)]) { kit.material = 'limeGrey'; q.slab(0, q.l, 122.8, 122.92, -.3, .06); }
      // The niche is half a metre deep: a wall of wood and glass at its back, pale stone round it
      kit.material = 'limeCream'; s.slab(.15, 5.25, 119.2, 122.3, -1.12, -.5); s.slab(.15, 5.25, 119.2, 119.42, -.5, .02); s.block(5.3, 5.75, h.foot - .3, 122.3, 0, .01); s.block(0, 6.5, h.foot - .3, 119.2, 0, .03);
      for (const [u, v] of [[.35, 1.5], [4.2, 4.95]]) {
        kit.material = 'glass'; s.slab(u, v, 119.42, 122.28, -.5, -.44); kit.material = 'timberHoney';
        for (const [p, q] of [[u, u + .09], [v - .09, v]]) s.slab(p, q, 119.42, 122.28, -.5, -.36); for (const y of [119.42, 121.38, 122.19]) s.slab(u, v, y, y + .09, -.5, -.36);
      }
      // The laths: a box with its front in the plane of the wall, two leaves, the right edge in a slow wave
      const edge = (y: number) => 4.2 + .05 * Math.sin((y - 119.2) * 2.1), rows = detail < 1 ? 36 : detail < 2 ? 18 : 1, by = 3.06 / rows; kit.material = rows > 1 ? 'timberPale' : 'timberHoney'; s.slab(1.5, 4.14, 119.22, 122.28, -.5, rows > 1 ? -.01 : .03); kit.material = 'timberHoney'; s.slab(1.47, 1.5, 119.22, 122.28, -.5, -.01);
      if (rows > 1) for (let i = 0; i < rows; i++) { const y = 119.22 + by * i, e1 = edge(y); s.slab(1.48, 2.83, y, y + by * .68, -.02, .03); s.slab(2.85, e1, y, y + by * .68, -.02, .03); }
      // The glazed walk round the yard
      kit.material = 'limeDark'; n.block(.4, n.l - .4, 119.75, 122.4, 0, .02); g.block(.4, g.l - .4, 119.75, 122.4, 0, .02);
      for (const q of [n, g]) { const c = Math.round(q.l / 2.4); for (let i = 0; i < c; i++) { const a = .5 + (q.l - 1) * i / c; kit.material = 'glass'; q.panel(a + .05, a + (q.l - 1) / c - .05, 119.85, 122.3, .03); } }
    } });
}
/** Car shelter: a black gate between stone posts; the second gate beside it opens the yard behind. */
function gate(h: House): Front {
  return made({ length: long(h.outline!), floor: h.floor, tops: [122.25], holes: [], more: { 1: [], 2: [], 3: [] }, look: { wall: 'limeFaint', band: 'limeGrey', wide: .05, frame: 'white' },
    draw: ({ kit, f, detail }) => {
      kit.material = 'limeGrey'; f.block(.02, .3, h.foot - .3, 121.25, 0, .16); f.block(3.2, 3.5, h.foot - .3, 121.25, 0, .16); kit.material = 'iron'; f.block(.3, 3.2, h.foot, 121, .02, .07);
      if (detail < 1) { kit.material = 'limeDark'; for (let u = .5; u < 3.2; u += .3) f.block(u, u + .02, h.foot + .1, 120.95, .07, .08); }
      const run: Run = { kit, detail, back: [890, 370] };
      wall(run, [880.3, 364.7], [879.8, 365.7], [118.4, 118.4], [120.7, 120.7], 'white'); leaves(run, [879.75, 365.8], [878.4, 368.3], 118.5, 121, 121, 'iron'); wall(run, [878.3, 368.5], [877.5, 370], [118.5, 118.6], [120.6, 120.6], 'white');
      post(run, [878.35, 368.4], 118.3, 121.2, 'limeGrey', .15); wall(run, [877.5, 370], [873.2, 374.6], [118.6, 119], [120.6, 120.9], 'white');
    } });
}
/** Garage in the street wall: brown leaves under a parapet that hides its tiles; the wall goes on uphill from it. */
function garage(h: House): Front {
  const L = long(h.outline!);
  return made({ length: L, floor: h.floor, tops: [114.3], holes: [], more: { 1: [], 2: [], 3: [] }, look: { wall: 'limeFaint', band: 'limeAsh', wide: .1, frame: 'timber' },
    draw: ({ kit, f, detail }) => {
      kit.material = 'limeFaint'; f.slab(0, L, 114, 114.6, -.25, .02); f.slab(2.1, 4.75, 114.6, 114.75, -.25, .02); kit.material = 'limeAsh'; f.slab(-.06, L + .06, 113.98, 114.12, -.02, .16); f.block(2, 5.05, h.foot, 113.5, 0, .05);
      for (let i = 0; i < 4; i++) { const a = 2.15 + .69 * i; kit.material = 'timberDark'; f.block(a - .01, a + .68, 111.1, 113.35, .04, .05); kit.material = 'limeOchre'; f.block(a + .01, a + .66, 111.1, 113.33, .05, .08); if (detail < 1) { kit.material = 'timber'; f.block(a + .1, a + .57, 111.25, 112.2, .08, .1); f.block(a + .1, a + .57, 112.35, 113.2, .08, .1); } }
      const run: Run = { kit, detail, back: [840, 380] };
      wall(run, [815.6, 350], [821.5, 351.85], [111, 111.7], [113.45, 113.9], 'white'); wall(run, [821.5, 351.85], [841, 358], [111.5, 113.8], [113.9, 115.9], 'white'); wall(run, [841, 358], [869, 366.8], [113.8, 117.8], [115.9, 119.9], 'white');
    } });
}
/** White modern house on the corner: a broad window that turns the corner on a slab, a brown door under a thin canopy. */
function corner(h: House): Front {
  const r = h.outline!, L = long(r), steel = { frame: 'limeGrey', pane: 'plain' as const };
  return made({ length: L, floor: h.floor, tops: [114.95, 119.1],
    holes: [w(3, .5, 113.4, 114.1, { ...steel, grid: [2, 1] }), door(4.26, .45, 112.1, 114.02, 'limeOchre'), roll(8.65, 1.05, 112.37, 114.28, 1.1, { rollerFinish: 'limeGrey', frame: 'limeGrey', grid: [2, 1] }), roll(3.53, .73, 115.9, 118.05, 1, { rollerFinish: 'limeGrey', frame: 'limeGrey', grid: [2, 1] }), w(9.1, 1.25, 115.93, 117.75, { ...steel, grid: [3, 1] })],
    more: { 1: [roll(1.25, .95, 112.4, 114.2, 1.1, { rollerFinish: 'limeGrey', frame: 'limeGrey', grid: [2, 1] }), w(7.8, .55, 112.5, 113.8, { ...steel, grid: [2, 1] }), w(1.4, 1.25, 115.93, 117.75, { ...steel, grid: [3, 1] }), w(6.5, .75, 116.3, 117.85, { ...steel, grid: [2, 1] })] },
    look: { wall: 'white', band: 'limeAsh', wide: .05, frame: 'limeGrey' },
    draw: ({ kit, f, side, detail }) => {
      const s = side(1); kit.material = 'limeAsh'; f.slab(7.2, L + .45, 115.68, 115.88, 0, .45); s.slab(0, 3, 115.68, 115.88, 0, .45); f.slab(7.2, L + .45, 117.8, 117.95, 0, .45); s.slab(0, 3, 117.8, 117.95, 0, .45); f.slab(.9, 5.15, 114.35, 114.52, 0, 1);
      kit.material = 'limeGrey'; f.slab(3.6, 4.95, 110.9, 112.1, 0, .9); f.slab(3.6, 4.95, 110.9, 111.8, .9, 1.25); f.slab(3.6, 4.95, 110.8, 111.45, 1.25, 1.6);
      const run: Run = { kit, detail, back: [800, 356] }, x = (u: number): P => [808 - .954 * u, 347.5 - .301 * u], c = 'limeSmoke';
      wall(run, [810.1, 348.2], x(4.1), [109.6, 109.5], [111.9, 111.5], c); post(run, x(4.1), 109.5, 112.4, c); leaves(run, x(4.3), x(5.25), 109.9, 112, 110.7, 'iron'); wall(run, x(5.3), x(7.1), [109.4, 109.2], [112.35, 112.35], c);
      const bend: P[] = [x(7.1), x(13.4), x(16.2), [791.3, 343.1], [790.3, 344.4], [789.9, 346], [787, 356]];
      for (let i = 0; i + 1 < bend.length; i++) { const y = i ? 111.35 : 110.66; wall(run, bend[i], bend[i + 1], [108.9, 108.8], [y, y], c); if (i) continue; const q = wallOf(kit, [bend[i], bend[i + 1], run.back], 0); kit.material = 'iron'; q.slab(0, q.l, 110.75, 111.3, -.02, .02); }
    } });
}

/** Rose front of three bays, the red door up its steps in the middle. */
function rose(h: House): Front {
  const L = 11.48, us = [2.5, 5.16, 7.88], white = { frame: 'white', grid: [2, 3] as const };
  return made({ length: L, floor: h.floor, tops: [112.15, 117.1], holes: [w(us[0], .5, 110, 111.5, white), door(us[1], .5, 108.95, 111.55, 'doorCrimson', { fanlight: true, entryLeaf: 'lowFanlight' }), w(us[2], .5, 110, 111.5, white), ...us.map(u => w(u, .5, 113, 114.85, white))],
    look: { wall: 'limeBlush', band: 'limeFaint', wide: .15, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      kit.material = 'limeAsh'; f.block(0, 4.5, h.foot - .4, 108.75, 0, .05); f.block(5.85, L, h.foot - .4, 108.75, 0, .05); line(kit, f, 'limeFaint', 112, 112.2, .06); line(kit, f, 'limeFaint', 116.5, 116.75, .14);
      kit.material = 'limeFaint'; for (const u of [0, L - .35]) f.block(u, u + .35, 108.75, 116.5, 0, .05);
      kit.material = 'limeGrey'; for (let i = 0; i < 7; i++) f.slab(4.45, 5.87, 106.9, 108.92 - .24 * i, .05 + .3 * i, .05 + .3 * (i + 1));
      for (const u of [us[0], us[2]]) { kit.material = 'limeFaint'; f.block(u - .5, u + .5, 107.85, 108.5, .05, .08); kit.material = 'dark'; f.block(u - .4, u + .4, 107.95, 108.4, .08, .09); }
      const run: Run = { kit, detail, back: [780, 315] }, x = (u: number): P => [772.1 + .951 * u, 324.4 + .31 * u], st = 'limeGrey';
      post(run, x(-1.5), 106.2, 109.05, st); fenced({ ...run, back: [780, 320] }, x(-1.5), [772.95, 319.6], [106.5, 106.7], [107.3, 107.3], .8, st); fenced(run, x(-1.3), x(2.25), [106.3, 106.9], [107.5, 107.95], 1.05, 'white'); post(run, x(2.43), 106.9, 110.05, st); fenced(run, x(2.6), x(6), [106.9, 107.3], [108.76, 108.85], .9, 'white'); post(run, x(6.17), 107, 110.08, st); post(run, x(7.58), 107.1, 110.1, st); leaves(run, x(6.37), x(7.38), 107.45, 109.85, 108.1, 'iron');
      fenced(run, x(7.8), x(13.6), [107.2, 108.1], [108.7, 109], .95, 'white'); post(run, x(13.8), 107.8, 111, st, .25); fenced(run, [785.3, 328.5], [789.2, 314], [107.7, 107.7], [109.3, 109.5], .7, 'white');
    } });
}

/** Shops below, three rows of French windows and lights above, the western bay a metre back. */
function shops(h: House): Front {
  const r = h.outline!, L = long(r), dark = { frame: 'timber', grid: [2, 1] as const }, balcony = { ...dark, grid: [2, 2] as const, balcony: 'iron' as const };
  const rows = [[108.13, 110.12, 109.1, 110.07], [110.95, 112.95, 111.7, 112.73], [113.8, 115.65, 114.3, 115.3]] as const;
  return made({ length: L, floor: h.floor, tops: [107.9, 110.7, 113.6, 117],
    holes: [door(1.33, .4, 106, 107.55, 'timber', { glazed: true }), { ...pane(2.57, .68, 106, 107.55), colour: 'limeSand' }, door(4.3, .36, 106, 107.55, 'timber', { glazed: true }), { ...pane(5.6, .64, 106, 107.55), colour: 'limeSand' }, ...rows.flatMap(([a, b, c, e]) => [w(2, .55, a, b, balcony), w(4.32, .64, c, e, dark)])],
    more: { 12: [door(.5, .38, 106, 107.55, 'timber', { glazed: true }), { ...pane(1.7, .62, 106, 107.55), colour: 'limeSand' }, ...[[108.05, 110.2], [110.95, 112.9], [113.9, 115.95]].map(([a, b]) => w(1.3, .95, a, b, { ...dark, grid: [3, 1] }))],
      1: [], 2: [], 3: [], 4: [], 5: [] },
    look: { wall: 'limeSand', band: 'limeFaint', wide: .08, frame: 'timber' },
    draw: ({ kit, f, side, detail }) => {
      const s = side(12); for (const y of [107.72, 110.55, 113.45]) for (const q of [f, s]) { kit.material = 'limeFaint'; q.block(0, q.l, y, y + .2, 0, .07); }
      kit.material = 'limeFaint'; for (const y of [108.05, 110.87, 113.72]) s.slab(.1, 2.46, y - .18, y, 0, .75); kit.material = 'iron'; for (const y of [108.05, 110.87, 113.72]) rails(s, .1, 2.44, y, y + .95, .7, detail);
      kit.material = 'limeFaint'; for (const u of [0, L - .2]) f.block(u, u + .2, 107.9, 116.7, 0, .05);
      // A niche in the eastern corner: steps along the flank to the side door, two slits of glass above it, the roof over all
      const t = side(2), b = side(3), rise = 10; kit.material = 'limeFaint'; for (const q of [side(1), t]) for (const y of [107.72, 110.55, 113.45]) q.block(0, q.l, y, y + .2, 0, .05);
      kit.material = 'limeGrey'; for (let i = 0; i < rise; i++) t.slab(.15 + .3 * i, i === rise - 1 ? t.l : .15 + .3 * (i + 1), h.foot - .3, 106.85 + .145 * (i + 1), .02, .95); poly(kit, t, [[.15, 106.85], [t.l, 108.3], [t.l, 109.1], [.15, 107.65]], .95, 1.05);
      kit.material = 'timberDark'; b.block(.1, .88, 108.3, 110.1, 0, .05); kit.material = 'glass'; b.panel(.18, .8, 108.45, 110, .07); for (const [y0, y1] of [[110.75, 112.6], [113.05, 114.95]]) for (const u of [.12, .68]) { kit.material = 'timberDark'; b.block(u - .03, u + .3, y0 - .03, y1 + .03, 0, .03); kit.material = 'glass'; b.panel(u, u + .27, y0, y1, .05); }
      kit.material = 'tile'; poly(kit, t, [[-.5, 117.3], [t.l + .1, 119], [t.l + .1, 119.14], [-.5, 117.44]], -.05, 1.9); kit.material = 'limeFaint'; poly(kit, t, [[-.5, 117.24], [t.l, 118.93], [t.l, 118.99], [-.5, 117.3]], -.05, 1.86);
      // The yard before the shops: an old low wall with posts and three pairs of iron gates on the pavement, a wall towards the grey house that climbs to the front
      const run: Run = { kit, detail, back: [768, 311] }, x = (u: number): P => [772.1 + .951 * u, 324.4 + .31 * u], old = 'limeGrey';
      for (const [u, top] of [[-13.2, 107.05], [-11.6, 107.1], [-9.3, 107.05], [-8.6, 107.3], [-6.1, 107.5], [-4.3, 107.6]] as const) post(run, x(u), 105.5, top, old, .2);
      wall(run, x(-13), x(-11.8), [105.5, 105.5], [106.85, 106.85], old); wall(run, x(-9.1), x(-8.8), [105.6, 105.6], [106.9, 106.9], old); for (const [a, b, y] of [[-11.4, -9.5, 105.85], [-8.4, -6.3, 106], [-5.9, -4.5, 106.2], [-4.05, -1.75, 106.35]] as const) leaves(run, x(a), x(b), y, y + 1.1, y + .3, 'iron');
      wall({ ...run, back: [750, 318] }, x(-11.7), [760.55, 317.2], [105.5, 105.7], [106.85, 107.75], old);
    } });
}
/** Grey front of four levels: balconies over its left two thirds, the right third forward of them with one shuttered window to a floor. */
function grey(h: House): Front {
  const r = h.outline!, L = long(r), R = long(r, 2), steel = { frame: 'white', grid: [3, 2] as const }, blind = (u: number, half: number, y0: number, y1: number, drop: number): Hole => roll(u, half, y0, y1, drop, { rollerFinish: 'limeAsh', frame: 'white', grid: [2, 1] });
  return made({ length: L, floor: h.floor, tops: [107.4, 110.35, 113.3, 117],
    holes: [door(1.6, .5, 105.2, 107.1, 'limeDark'), blind(5.9, .8, 105.5, 107, 1), blind(5.6, .8, 107.45, 109.8, 1), w(2.3, .85, 110.4, 112.75, steel), w(5.6, .95, 110.4, 112.75, steel), w(2.3, .85, 113.35, 115.7, steel), blind(5.6, .95, 113.35, 115.7, 1)],
    more: { 1: [], 2: [blind(R / 2, .7, 105.6, 106.6, 1), blind(R / 2, .7, 108.3, 109.75, .9), blind(R / 2, .7, 111.5, 112.9, .9), blind(R / 2, .7, 114.5, 115.9, .6)] },
    look: { wall: 'limeSmoke', band: 'limeAsh', wide: .1, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const shelf = (a: number, b: number, y: number, out: number) => { kit.material = 'limeAsh'; f.slab(a, b, y - .2, y, 0, out); kit.material = 'ironWhite'; rails(f, a + .03, b - .03, y, y + .95, out - .06, detail, .15); for (const u of [a + .05]) f.slab(u - .02, u + .02, y + .88, y + .95, 0, out - .05); };
      shelf(-.05, 7.34, 113.3, 1.45); shelf(-.05, 7.34, 110.35, 1.45); shelf(4, 7.34, 107.4, 1.45);
      const e = side(2); kit.material = 'limeGrey'; for (const [a, b] of [[0, R / 2 - .82], [R / 2 + .82, R]]) e.block(a, b, h.foot - .4, 116.7, 0, .03); for (const [a, b] of [[h.foot - .4, 105.48], [106.72, 108.18], [109.87, 111.38], [113.02, 114.38], [116.02, 116.7]]) e.block(R / 2 - .82, R / 2 + .82, a, b, 0, .03);
      kit.material = 'limeDark'; f.slab(-.1, 7.34, 116.75, 116.95, 0, 1.4);
      // Balustrade of stout posts on the street wall, open at the drive
      const run: Run = { kit, detail, back: [755, 308] }, x = (u: number): P => [746.5 + .953 * u, 318.6 + .302 * u];
      for (let i = 0; i < 4; i++) { const a = .45 + 2.15 * i, q = wallOf(kit, [x(a), x(a + 2.15), run.back], 0); kit.material = 'limeGrey'; q.slab(0, q.l, 103.9 + .2 * i, 105.3, -.12, .12); balusters(q, .15, q.l - .15, 105.3, 0, detail, .46, .3); }
      for (const i of [0, 1, 4]) post(run, x(.45 + 2.15 * i), 103.9 + .2 * i, 106.15, 'limeGrey', .22);
    } });
}

/** Rebuilt in 2025–26: mauve panels between white bands, a red metal storey with four dormers. */
function mansard(h: House): Front {
  const L = 11.99, us = [2.1, 4.15, 6.1, 8.65], frame = { frame: 'white', grid: [2, 3] as const };
  return made({ length: L, floor: h.floor, tops: [111.4, 115.15], holes: [...us.map((u, i) => i === 1 ? door(u, .52, 107.95, 110.5, 'white', { fanlight: true, entryLeaf: 'lowFanlight' }) : w(u, .5, 108.95, 110.45, frame)), ...us.map(u => w(u, .5, 112.4, 114, frame))], more: { 1: [], 2: [2, 4.6, 7.2].flatMap(u => [w(u, .5, 108.95, 110.45, frame), w(u, .5, 112.4, 114, frame)]) },
    look: { wall: 'white', band: 'white', wide: .1, frame: 'white' },
    draw: ({ kit, f, around, detail }) => {
      kit.material = 'limeMauve'; for (const [a, b] of [[.75, 6.95], [7.85, 11.6]]) { around(a, b, 108.05 - h.floor, 110.45 - h.floor, .03); f.block(a, b, 110.9, 112.15, 0, .03); around(a, b, 112.35 - h.floor, 114.05 - h.floor, .03); f.block(a, b, 114.35, 114.8, 0, .03); }
      kit.material = 'limeAsh'; f.block(0, 3.55, h.foot - .5, 107.9, 0, .05); f.block(4.75, L, h.foot - .5, 107.9, 0, .05); f.slab(3.5, 4.8, 107, 107.92, 0, .7); f.slab(3.5, 4.8, 107, 107.6, .7, 1.05);
      kit.material = 'red'; f.slab(-.1, L, 115, 115.16, 0, .3); f.slab(.05, .15, 108, 115, .05, .15);
      for (const u of us) dormer(kit, f, u, .66, 115.3, 116.98, .02, detail, { wall: 'white', peak: 0, tile: 'red', deep: 1.3 });
      // White wall with a dark fence, posts under pyramids, stepping down the hill past both houses
      const run: Run = { kit, detail, back: [768, 345] }, a = (u: number): P => [790 - .958 * u, 342.5 - .287 * u], b = (u: number): P => [775 - .953 * u, 338 - .302 * u], W = 'white';
      wall(run, [789, 346], a(1.5), [108.9, 108.8], [110.6, 110.2], W); fenced(run, a(1.5), a(8.7), [108.8, 108.3], [109.75, 109.3], .9, W); post(run, a(8.94), 107.9, 111, W, .25); fenced(run, a(9.2), a(12.2), [108, 107.7], [109, 109], .8, W); post(run, a(12.39), 107.5, 110.25, W, .24); fenced(run, a(12.6), a(15.4), [107.7, 107.3], [108.5, 108.5], .8, W); post(run, a(15.6), 107, 109.5, W, .22); post(run, a(17.35), 106.7, 109.5, W, .22); leaves(run, a(15.85), a(17.1), 107.05, 109.1, 107.8, 'limeDark');
      fenced(run, b(2), b(5.7), [106.9, 106.5], [108, 108], .8, W); post(run, b(5.9), 106.3, 109, W, .22); post(run, b(7.55), 106.1, 109, W, .22); leaves(run, b(6.15), b(7.3), 106.4, 108.6, 107.1, 'limeDark'); fenced(run, b(7.8), b(10.55), [106.2, 105.9], [107.55, 107.5], .75, W);
    } });
}
/** Small house under a bowed attic with yellow panels; what stands left of it is behind a tree. */
function yellow(h: House): Front {
  const L = 7.15, brown = { frame: 'timber', grid: [2, 3] as const };
  return made({ length: L, floor: h.floor, tops: [110.9, 114.6], holes: [door(4.33, .45, 107.3, 109.7, 'doorMaroon', { fanlight: true, entryLeaf: 'lowFanlight' }), w(4.23, .45, 111.9, 113.65, brown), w(6.16, .49, 111.9, 113.65, brown)], more: { 3: [] },
    look: { wall: 'limeOld', band: 'limeHoney', wide: .1, frame: 'timber' },
    draw: ({ kit, f, detail }) => {
      const a = 2.75, c = 4.95; kit.material = 'limeFaded'; f.slab(a, L, 114.5, 115.3, -.25, .03); poly(kit, f, [[3.95, 115.3], [5.95, 115.3], [5.75, 115.5], [5.4, 115.62], [c, 115.66], [4.5, 115.62], [4.15, 115.5]], -.25, .03);
      kit.material = 'limeDark'; f.slab(a - .06, L + .06, 114.45, 114.58, -.02, .2); f.slab(a - .05, 3.95, 115.3, 115.4, -.3, .1); f.slab(5.95, L + .05, 115.3, 115.4, -.3, .1); f.slab(4.15, 5.75, 115.6, 115.7, -.3, .1);
      if (detail < 2) { kit.material = 'limeHoney'; for (const [p, q] of [[3, 3.8], [4.5, 5.4], [6.1, 6.95]]) f.block(p, q, 114.72, 115.18, .03, .06); f.block(L - .35, L, 113.7, 114.45, 0, .05); f.block(a, a + .3, 113.7, 114.45, 0, .05); }
      kit.material = 'limeGrey'; f.slab(3.75, 4.9, 106, 107.3, 0, .8);
      const run: Run = { kit, detail, back: [762, 345] }, b = (u: number): P => [775 - .953 * u, 338 - .302 * u], Y = 'limeHoney';
      post(run, b(10.75), 105.7, 108.4, Y); post(run, b(12.4), 105.5, 108.3, Y); leaves(run, b(10.97), b(12.2), 105.85, 108, 106.6, 'limeDark'); fenced(run, b(12.6), b(13.75), [105.6, 105.4], [107, 107], .7, 'limeDark'); post(run, b(13.9), 105.2, 107.9, Y);
      // The old grey wall of the next garden, and its last posts where the white wall begins
      fenced(run, b(14.1), b(17.85), [105.4, 104.9], [106.95, 106.9], .7, 'limeDark'); post(run, b(18), 104.6, 107.7, 'limeDark', .22);
    } });
}
/** Its front stands behind two trees: only the wall, the eaves and the garden wall are known. */
function hidden(h: House): Front {
  const b = (u: number): P => [775 - .953 * u, 338 - .302 * u], L = long(h.outline!), white = { frame: 'white', grid: [2, 2] as const };
  return made({ length: L, floor: h.floor, tops: [109, 113.5], holes: [...[2.1, 9.5].map(u => w(u, .5, 106.2, 107.9, white)), door(5.8, .55, 105, 107.9, 'timber', { fanlight: true }), ...[2.1, 5.8, 9.5].map(u => w(u, .5, 110.3, 111.9, white))],
    look: { wall: 'limeButter', band: 'limeFaint', wide: .14, frame: 'white' },
    draw: ({ kit, f, detail }) => {
      kit.material = 'limeGrey'; f.slab(5.1, 6.5, 104, 105, 0, .6);
      const run: Run = { kit, detail, back: [748, 345] }, D = 'limeDark';
      fenced(run, b(18.2), b(20), [104.9, 104.6], [106.6, 106.5], .7, 'white'); post(run, b(20.2), 104.3, 107.3, D, .22); post(run, b(21.6), 104.2, 107.2, D, .22); leaves(run, b(20.4), b(21.4), 104.7, 106.9, 105.3, 'doorMaroon'); wall(run, b(21.8), b(25.3), [104.5, 104], [106.4, 106.2], 'white', D); fenced(run, b(25.3), b(30.2), [104, 103.5], [105.7, 105.6], .7, 'white', D); post(run, b(30.4), 103.2, 106.5, D, .25);
    } });
}
/** Tall grey front of one room's width: garage below, two shuttered windows, a shaped head; stairs up the western side. */
function narrow(h: House): Front {
  const r = h.outline!, L = long(r), white = { frame: 'white', grid: [2, 2] as const };
  return made({ length: L, floor: h.floor, tops: [107.4, 111.7], holes: [w(2.75, .46, 108.8, 110.25, white), w(4.62, .46, 108.8, 110.25, white)], more: { 1: [door(8.2, .45, 107.45, 109.5, 'white')] },
    look: { wall: 'limeAsh', band: 'limeFaint', wide: .1, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      kit.material = 'limeFaint'; f.block(2.2, 5.35, h.foot - .2, 106.75, 0, .05); kit.material = 'limeSmoke'; f.block(2.35, 5.2, h.foot - .2, 106.6, .05, .08); if (detail < 1) { kit.material = 'limeDark'; for (let y = 103.5; y < 106.5; y += .32) f.block(2.35, 5.2, y, y + .02, .08, .09); }
      line(kit, f, 'limeFaint', 107.2, 107.4, .08); line(kit, f, 'limeFaint', 111.35, 111.55, .1);
      kit.material = 'doorGreen'; for (const u of [2.75, 4.62]) for (const s of [-1, 1]) { const c = u + s * .7; f.block(c - .22, c + .22, 108.75, 110.3, .0, .06); }
      kit.material = 'limeGrey'; f.slab(0, L, 111.55, 112.1, -.2, .02); poly(kit, f, [[1.6, 112.1], [L - 1.6, 112.1], [L - 2.1, 112.4], [L / 2, 112.55], [2.1, 112.4]], -.2, .02); kit.material = 'limeFaint'; f.slab(-.03, 1.6, 112.1, 112.18, -.24, .06); f.slab(L - 1.6, L + .03, 112.1, 112.18, -.24, .06);
      const s = side(1), n = 16; kit.material = 'limeFaint'; for (let i = 0; i < n; i++) s.slab(.6 + .34 * i, .6 + .34 * (i + 1), h.foot, 103.75 + .23 * (i + 1), .02, 1.05); s.slab(.6 + .34 * n, 9, h.foot, 107.42, .02, 1.05);
      // Its parapet is plastered masonry, white as the steps
      poly(kit, s, [[.6, 103.75], [.6 + .34 * n, 107.2], [.6 + .34 * n, 108.35], [.6, 104.85]], .95, 1.08); s.slab(.6 + .34 * n, 9, 107.2, 108.35, .95, 1.08); kit.material = 'limeAsh'; poly(kit, s, [[.58, 104.85], [.6 + .34 * n, 108.35], [.6 + .34 * n, 108.43], [.58, 104.93]], .91, 1.12); s.slab(.6 + .34 * n, 9.03, 108.35, 108.43, .91, 1.12);
      // Balusters before the yard, open at the drive
      const run: Run = { kit, detail, back: [742, 340] }, b = (u: number): P => [775 - .953 * u, 338 - .302 * u];
      for (let i = 0; i < 2; i++) { const q = wallOf(kit, [b(30.7 + 1.7 * i), b(32.4 + 1.7 * i), run.back], 0); kit.material = 'limeFaint'; q.slab(0, q.l, 103, 104.75 - .15 * i, -.12, .12); balusters(q, .1, q.l - .1, 104.75 - .15 * i, 0, detail, .7, .28); } post(run, b(34.2), 102.8, 105.5, 'limeFaint');
    } });
}
/** White house at the foot of the street; two storeys of open loggia at its upper corner, one over the other. */
function loggia(h: House): Front {
  const L = long(h.outline!), E = long(h.outline!, 5), white = { frame: 'white', grid: [2, 2] as const }, open = (u: number, half: number, y0: number, y1: number): Hole => ({ u, half, y0, y1, pane: 'loggia', own: true, colour: 'white' });
  return made({ length: L, floor: h.floor, tops: [105.3, 108.7, 112.65],
    holes: [w(5, .42, 102.95, 104.3, white), w(7.35, .42, 102.95, 104.3, white), open(1.2, .9, 105.4, 108.1), w(5, .45, 106.35, 107.8, white), w(7.35, .45, 106.35, 107.8, white), open(1.2, .9, 108.75, 111.95), w(5, .42, 109.85, 111.6, white), w(7.35, .42, 109.85, 111.6, white)],
    more: { 5: [open(E - 1.5, 1.2, 105.4, 108.1), open(E - 1.5, 1.2, 108.75, 111.95), w(4, .42, 109.85, 111.6, white), w(4, .42, 106.35, 107.8, white)], 2: [], 4: [] },
    look: { wall: 'white', band: 'limeAsh', wide: .12, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const e = side(5); line(kit, f, 'limeAsh', 112.2, 112.4, .12); kit.material = 'limeAsh'; f.block(0, L, h.foot - .4, 102.85, 0, .05); for (const y of [105.4, 108.75]) { f.slab(.15, 2.3, y - .18, y, 0, .18); e.slab(E - 2.8, E - .15, y - .18, y, 0, .18); }
      kit.material = 'limeFaint'; balusters(f, .3, 2.1, 108.75, .06, detail, .85, .22); for (const y of [105.4, 108.75]) balusters(e, E - 2.7, E - .3, y, .06, detail, .85, .22); for (const u of [5, 7.35]) f.block(u - .5, u + .5, 108.95, 109.6, 0, .04);
      kit.material = 'doorMaroon'; f.block(.85, 1.6, 105.4, 107.7, -.02, .03); kit.material = 'limeGrey'; const n = 12; for (let i = 0; i < n; i++) f.slab(.35, 2.05, h.foot - .3, 105.38 - .22 * i, .02 + .28 * i, .02 + .28 * (i + 1));
      if (detail < 2) { kit.material = 'iron'; for (const u of [.38, 2.02]) for (let i = 0; i < n; i++) { const y = 105.38 - .22 * i, at = .1 + .28 * i; f.slab(u - .012, u + .012, y, y + .92, at - .012, at + .012); f.slab(u - .02, u + .02, y + .8, y + .98, at - .09, at + .2); } }
      // Rusty gate of the drive next door, its posts white
      const run: Run = { kit, detail, back: [732, 340] }, b = (u: number): P => [775 - .953 * u, 338 - .302 * u]; post(run, b(38.2), 102.3, 105.3, 'limeFaint'); leaves(run, b(34.45), b(38), 102.9, 105, 103.3, 'doorMaroon');
      // On to the corner of the street: balusters on a low wall, a rusty wicket, a plain wall
      { const q = wallOf(kit, [b(38.4), b(41.5), run.back], 0); kit.material = 'limeFaint'; q.slab(0, q.l, 102.2, 103.65, -.12, .12); balusters(q, .1, q.l - .1, 103.65, 0, detail, .85, .28); } post(run, b(41.7), 102.1, 105, 'limeFaint'); leaves(run, b(41.9), b(43), 102.85, 104.7, 103.3, 'doorMaroon'); post(run, b(43.2), 102, 104.95, 'limeFaint'); wall(run, b(43.4), b(51), [102.2, 101.6], [104.4, 103.85], 'limeFaint'); wall(run, b(51), b(58.6), [101.6, 101.2], [103.85, 103.3], 'limeFaint'); post(run, b(58.7), 101.2, 103.7, 'limeFaint');
    } });
}

/** White villa: loggia over arches at the south-east corner, green louvred shutters, a tall chimney from the ground up. */
function arcade(h: House): Front {
  const r = h.outline!, L = long(r), E = long(r, 1), green = { frame: 'white', grid: [2, 2] as const }, open = (u: number, half: number, y0: number, y1: number, rise = 0): Hole => ({ u, half, y0, y1, rise, pane: 'loggia', own: true, colour: 'white' });
  const shut = (kit: MeshKit, f: Wall, u: number, half: number, y0: number, y1: number, detail: number) => { kit.material = 'doorGreen'; for (const s of [-1, 1]) { const c = u + s * (half + .32); f.block(c - .28, c + .28, y0 - .04, y1 + .04, .02, .07); if (detail < 1) for (let y = y0 + .1; y < y1; y += .16) f.block(c - .22, c + .22, y, y + .03, .07, .09); } };
  return made({ length: L, floor: h.floor, tops: [126, 129.5],
    holes: [w(3.2, .5, 122.6, 124.1, green), w(10.8, .55, 123.2, 125.2, green), open(18.9, 1, 120.7, 124.4, .85), w(3.2, .5, 127, 128.75, green), w(9.9, .5, 127, 128.75, green), w(13.1, .5, 127, 128.75, green), open(18.9, 1.2, 126.85, 128.55)],
    more: { 1: [open(2.6, 1.35, 120.7, 124.3, .95), open(6.2, 1.35, 120.7, 124.3, .95), w(9.9, .85, 123.2, 125.2, green), open(2.75, 1.45, 126.85, 128.55), open(6.2, 1.45, 126.85, 128.55), w(9.9, .6, 126.45, 128.75, { ...green, grid: [2, 3] })] },
    look: { wall: 'limeFaint', band: 'limeFaint', wide: .06, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const e = side(1); for (const [u, a, b] of [[3.2, 127, 128.75], [9.9, 127, 128.75], [13.1, 127, 128.75], [10.8, 123.2, 125.2]]) shut(kit, f, u, .52, a, b, detail); shut(kit, e, 9.9, .62, 126.45, 128.75, detail); shut(kit, e, 9.9, .87, 123.2, 125.2, detail);
      kit.material = 'limeFaint'; f.slab(14.45, 16.1, h.foot - .3, 132.1, -.5, .45); kit.material = 'limeGrey'; f.slab(14.3, 16.25, 132.1, 132.3, -.65, .6); kit.material = 'limeFaint'; for (const u of [14.5, 15.85]) f.slab(u, u + .2, 132.3, 132.7, -.45, .4); kit.material = 'tile'; f.slab(14.3, 16.25, 132.7, 132.85, -.65, .6);
      kit.material = 'tile'; poly(kit, f, [[9.3, 126.25], [12.3, 126.25], [11.6, 126.75], [10, 126.75]], 0, .8);
      kit.material = 'limeAsh'; e.slab(8.6, 11.2, 126.2, 126.42, 0, .85); kit.material = 'iron'; rails(e, 8.65, 11.15, 126.42, 127.4, .78, detail); kit.material = 'limeFaint'; e.block(.1, 7.9, 126.1, 126.85, 0, .1); f.block(17.5, L, 126.1, 126.85, 0, .1);
      const run: Run = { kit, detail, back: [895, 392] }, x = (u: number): P => [906.5 + .292 * u, 407 - .956 * u], F = 'limeFaint';
      post(run, x(6.3), 119.5, 121.7, F); leaves(run, x(6.5), x(9), 119.75, 121.4, 121.4, 'doorGreen'); post(run, x(9.2), 119.5, 121.7, F); wall(run, x(9.4), x(14.2), [119.5, 119.4], [120.9, 120.9], F); post(run, x(14.4), 119.4, 121.3, F); wall(run, x(14.6), x(15.3), [119.4, 119.4], [120.9, 120.9], F); post(run, x(15.5), 119.4, 121.75, F); post(run, x(17.3), 119.4, 121.75, F); leaves(run, x(15.7), x(17.1), 119.6, 121.4, 121.4, 'doorGreen'); wall(run, x(17.5), x(23), [119.4, 119.4], [120.9, 121], F);
      // Ivy over the wall and in a bow over the door
      const ivy = wallOf(kit, [x(9.4), x(23), run.back], 0), from = (u: number) => Math.hypot(ivy.point(0)[0] - x(9.4)[0], ivy.point(0)[1] - x(9.4)[1]) < .1 ? u - 9.4 : 23 - u; kit.material = 'hedge';
      for (const [p, q, y0, y1] of [[9.4, 13.9, 120.75, 121.75], [13.9, 15.3, 120.9, 122], [15.3, 17.5, 121.75, 122.35], [17.5, 19, 120.9, 122], [19, 22.6, 120.6, 121.5]]) ivy.slab(Math.min(from(p), from(q)), Math.max(from(p), from(q)), y0, y1, -.35, .3);
    } });
}
/** White villa with a stone tower: a round-cornered flat wing with two balconies, its terrace over the cellar, the tiled body behind. */
function keep(h: House): Front {
  const r = h.outline!, L = long(r), S = long(r, 10), green = { frame: 'white', grid: [2, 3] as const };
  return made({ length: L, floor: h.floor, tops: [123.5, 126.4, 129.5], holes: [w(2.6, .6, 120.9, 122.4, { frame: 'limeDark', grid: [2, 1] }), w(2.3, .65, 123.55, 125.6, green), w(2.65, .6, 126.5, 128.8, green)],
    more: { 11: [], 10: [w(S - 2.6, .6, 120.9, 122.4, { frame: 'limeDark', grid: [2, 1] }), w(S - 2.9, .6, 123.55, 125.3, green), w(S - 2.9, .6, 126.3, 128.35, green)].filter(o => o.u > .7) },
    look: { wall: 'white', band: 'white', wide: .08, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const s = side(10), leaf = (q: Wall, u: number, half: number, y0: number, y1: number) => { kit.material = 'doorGreen'; for (const k of [-1, 1]) { const c = u + k * (half + .3); q.block(c - .27, c + .27, y0, y1, .02, .07); } };
      leaf(f, 2.65, .62, 126.5, 128.8); leaf(f, 2.3, .67, 123.55, 125.6); leaf(s, S - 2.9, .62, 126.3, 128.35);
      const tray = (q: Wall, a: number, b: number, y: number, out: number) => { kit.material = 'limeAsh'; for (const [k, m] of [[0, 1], [.14, .9]]) q.slab(a + k, b - k, y - .16 - k, y - k, 0, out * m); kit.material = 'iron'; rails(q, a + .05, b - .05, y, y + .95, out - .07, detail); for (const u of [a + .05, b - .05]) q.slab(u - .02, u + .02, y + .88, y + .95, 0, out - .06); };
      tray(f, 1.1, 4.3, 126.45, .8); tray(s, Math.max(.05, S - 4.1), S - 1.6, 126.25, .75);
      // Flat roof behind a light rail
      const t = side(11); kit.material = 'limeAsh'; f.slab(0, 5, 129.45, 129.65, -.3, .12); t.slab(0, t.l, 129.45, 129.65, -.3, .12); kit.material = 'iron'; rails(f, .1, 4.1, 129.65, 130.35, -.1, detail); rails(t, .1, t.l - .1, 129.65, 130.35, -.1, detail);
      // The tower: courses of stone, a neck, the crown of blocks; a scroll leans on it from the roof
      kit.material = 'stoneOld'; f.slab(4.95, 6.95, h.foot - .4, 132.2, -1.9, .22); kit.material = 'stone'; f.slab(4.85, 7.05, 132.2, 132.45, -2, .32); f.slab(4.72, 7.18, 132.45, 133.2, -2.15, .45);
      for (const u of [4.72, 5.55, 6.36]) for (const at of [-2.15, -1.28, -.37]) f.slab(u, u + .82 - .24, 133.2, 133.75, at, at + .6);
      if (detail < 1) { kit.material = 'stoneDark'; for (let y = 120.4; y < 132.2; y += .55) f.block(4.95, 6.95, y, y + .025, .22, .23); }
      kit.material = 'stoneOld'; poly(kit, f, [[4.1, 129.65], [4.95, 129.65], [4.95, 131.5], [4.75, 131.45], [4.55, 130.5]], -1.1, -.8);
      // Terrace over the cellar before the south wing
      const u: P = [(r[0][0] - r[11][0]) / t.l, (r[0][1] - r[11][1]) / t.l], a = r[11], deck = wallOf(kit, [[a[0] + u[0] * t.l, a[1] + u[1] * t.l], [r[10][0] + u[0] * 4.4, r[10][1] + u[1] * 4.4], r[10]], 0);
      kit.material = 'limeAsh'; deck.slab(0, deck.l, 123.1, 123.5, -4.1, 0); kit.material = 'limeFaint'; for (const p of [.1, deck.l / 2, deck.l - .4]) deck.slab(p, p + .3, h.foot - .3, 123.1, -.4, -.1); deck.slab(0, deck.l, 123.5, 124.2, -.14, 0);
      const run: Run = { kit, detail, back: [890, 406] }, x = (v: number): P => [904.3 + .279 * v, 414.5 - .96 * v], F = 'limeCream';
      wall(run, x(-6), x(-1.9), [119.5, 119.5], [120.5, 120.5], F); post(run, x(-1.7), 119.5, 121.3, F, .25); post(run, x(1.15), 119.5, 121.3, F, .2); leaves(run, x(-1.4), x(.9), 119.75, 121.05, 119.85, 'iron'); wall(run, x(1.4), x(8.6), [119.5, 119.5], [120.35, 120.35], F);
      const q = wallOf(kit, [x(1.5), x(8.5), run.back], 0); kit.material = 'hedge'; q.slab(0, q.l, 120.44, 121.35, -.35, .1);
    } });
}
/** Masonry without an opening. */
const blank = (colour: string, top: number) => (h: House): Front => made({ length: long(h.outline!), floor: h.floor, tops: [top], holes: [], more: Object.fromEntries(h.outline!.map((_, i) => [i, []]).slice(1)), look: { wall: colour }, draw: () => {} });

/** Back part of the narrow house; only its upper corner can be seen. */
const annex = (h: House): Front => made({ length: long(h.outline!), floor: h.floor, tops: [106.6, 109.4, 112.3], holes: [], more: { 1: [], 2: [106.6, 109.4].map(y => w(2.1, .45, y + .9, y + 2.3, { frame: 'white', grid: [2, 2] })), 3: [] }, look: { wall: 'limeAsh', band: 'limeFaint', wide: .1, frame: 'white' } });

const make: Record<number, (h: House) => Front> = { [CONVENT]: convent, [WHITE]: white, [GATE]: gate, [GARAGE]: garage, [CORNER]: corner, [ROSE]: rose, [SHOPS]: shops, [GREY]: grey, [MANSARD]: mansard, [YELLOW]: yellow, [HIDDEN]: hidden, [NARROW]: narrow, [LOGGIA]: loggia, [ARCADE]: arcade, [KEEP]: keep,
  [RED]: blank('limeFaint', 122), [SHED]: blank('limeFaint', 122), [NOOK]: blank('limeFaint', 122.4), [STORE]: blank('limeFaint', 114.3), [ANNEX]: annex, [LEAN]: blank('limeFaint', 111.6) };
export function melo616(h: House, look: Look): Look {
  if (!make[h.seed] || !done(h) || h.front) return look;
  const own = { ...dress(h, look, make[h.seed](h)), seam: undefined, parapet: undefined };
  return h.seed === MANSARD ? { ...own, openEaves: undefined, roof: { ...own.roof, over: .05 } } : own;
}
