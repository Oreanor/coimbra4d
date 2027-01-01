import type { CompoundRoof, House, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, wallOf, type Front } from './castro479.ts';
import { roll, w } from './flores483.ts';
import { poly, rails } from './bandeira540.ts';
import { door, fenced, leaves, long, made, pane, post, wall, type Run } from './melo616.ts';
import { inset, plan, rise } from './surveyKit.ts';
import { arc, band, curve } from './evenBand.ts';

// Rua Nicolau Chanterenne, the second part: 30 houses, 2026 (ticket 594). Three brick blocks over garages, villas in gardens on the slope, rows of garages behind.
// Panoramas of September and June 2026 and March 2022, orthophoto of 2025, DGT heights of 2024. What was seen from where: sites/coimbra-timeline/dossiers/today/rua-nicolau-chanterenne/nicolau-594.md
// Along a wall in metres from its first corner; heights are over the sea.

type Wall = ReturnType<typeof wallOf>;
type Cap = NonNullable<CompoundRoof['caps']>[number];
const BRICK_E = 881509377, BRICK_M = 370570037, BRICK_W = 1218080505, YELLOW = 1995216804, WHITE = 499437164, CREAM = 186242478, PAIR = 1081736125, VILLA = 1967482828, PEACH = 565782809, ROSY = 12503431, LATTICE = 640214557, LEMON = 1619734870, GABLE = 441334657;
/** First corner and number of corners: the plots these notes were taken on. */
const PLOTS: Record<number, readonly [number, number, number]> = {
  [BRICK_E]: [448.4, -586.2, 4], [BRICK_M]: [412.9, -574.8, 4], [BRICK_W]: [379.1, -557.1, 4], [YELLOW]: [347.7, -563, 4], [WHITE]: [352.2, -552.9, 4], [CREAM]: [415.2, -555.7, 11], [PAIR]: [392.8, -541.5, 4], [VILLA]: [367.7, -528.3, 4],
  [PEACH]: [349.9, -519.7, 4], [ROSY]: [323.9, -512.8, 4], [LATTICE]: [298.4, -560.7, 9], [LEMON]: [305.2, -542.9, 4], [GABLE]: [269.2, -528.3, 4],
};
/** Garages, sheds and decks under flat roofs: first corner, number of corners, floor, top, the wall with the doors and how many. Floors are those of the yard before the doors, which the map often put on the slope above. */
const SHEDS: Record<number, Shed> = {
  125841312: [481.3, -622.3, 4, 107.38, 111, 2, 14, true], 135266710: [436.6, -612.7, 4, 107.12, 110.6, 2, 13, true], 20548521: [395.5, -597.2, 6, 104.09, 108.75, 4, 11, true],
  996663755: [410.6, -531.5, 4, 105.3, 107.8, 1, 2], 1274241484: [399.6, -531.1, 4, 105.1, 107.3, 2, 1], 631215251: [358.6, -502.3, 5, 103.6, 106, 0, 6], 596105887: [339.4, -494.6, 5, 103.55, 106, 0, 3], 1217766392: [317.6, -486.8, 4, 103.5, 106, 2, 4],
  2074642203: [324, -531.3, 4, 101.1, 103.5, 2, 2], 1777234074: [325.3, -552.5, 4, 96.5, 99.25, 3, 2], 1248480006: [357.2, -578.5, 4, 99.42, 102], 1180611653: [340.8, -578, 4, 97.1, 99.65, 2, 6], 511697021: [333.1, -593.1, 10, 96.23, 99.8],
  1819323175: [304.8, -588.5, 5, 93.25, 95.45], 1898753958: [264.7, -563.4, 4, 92.9, 95.75],
};
const starts = (r: P[] | undefined, x: number, z: number, n: number) => r?.length === n && r[0][0] === x && r[0][1] === z;
const known = (h: House) => { const p = PLOTS[h.seed] ?? SHEDS[h.seed]; return !!p && starts(h.outline, p[0], p[1], p[2]); };
export const nicolau594Seeds = [...Object.keys(PLOTS), ...Object.keys(SHEDS)].map(Number);
/** The corner house stands behind the line of the map on both streets. */
const cream = (r: P[]) => inset(r, r.map((_, i) => i === 0 ? 1.5 : i === 10 ? 1.3 : 0)).map(([x, z]) => [Math.round(x * 100) / 100, Math.round(z * 100) / 100] as P);
/** A plane so steep that it stands for a wall between two levels of roof. */
const STEEP = 40;
/** Where the wings of the brick blocks end: height over the sea of the first, and how much lower the other two stand down the street. */
const DOWN: Record<number, number> = { [BRICK_E]: 0, [BRICK_M]: -1.7, [BRICK_W]: -3.1 };
const ease = (v: number) => Math.round(v * 100) / 100;

export function nicolau594House(h: House): House {
  if (!known(h) || h.lidar?.compound || h.front) return h;
  const r = h.seed === CREAM ? cream(h.outline!) : h.outline!, f = plan(r), from = (k: number) => plan(r, k);
  const roof = (eaves: number, ridge: number, slopes: RoofPlane[], more: Partial<CompoundRoof> = {}): House['lidar'] => ({ eaves, ridge, compound: { slopes, groups: [slopes.map((_, i) => i)], ...more } });
  const over = (e: number, y: number, by: number) => from(e).pitch(y, by, 0, r[0]), stack = (u: number, v: number, top: number, a = .4, b = .4, g = f): Cap => ({ ring: g.box(u - a, u + a, v - b, v + b), plane: [0, 0, top], chimney: true });
  /** The same by its place on the orthophoto. */
  const seen = (x: number, z: number, top: number, a = .4, b = .4, g = f): Cap => { const [o, t] = [g.at(0, 0), g.at(1, 0)], n = g.at(0, 1), d = [x - o[0], z - o[1]]; return stack(d[0] * (t[0] - o[0]) + d[1] * (t[1] - o[1]), d[0] * (n[0] - o[0]) + d[1] * (n[1] - o[1]), top, a, b, g); };
  const shed = SHEDS[h.seed];
  if (shed) {
    const up = (v: number) => ease(v + h.floor - shed[3]), land = h.land?.map(v => Array.isArray(v) ? v.map(up) : up(v)) as House['land'];
    return { ...h, floor: shed[3], floors: 1, ...(land && { land }), lidar: roof(shed[4], shed[4], [[0, 0, shed[4]]], { finish: 'gravel' }) };
  }
  switch (h.seed) {
    // Low slopes from front to back over the wings, a taller middle with the stairs and the lifts.
    case BRICK_E: case BRICK_M: case BRICK_W: {
      const y = 124.2 + DOWN[h.seed], k = 2 * .75 / from(1).l, m = 2 * .45 / from(1).l, [a, b] = h.seed === BRICK_E ? [8.4, 21] : [9.5, 22], mid = y + 2.7;
      const end = (e: number, d: number) => from(e).pitch(y - STEEP * d, STEEP, 0, r[0]);
      return { ...h, floors: 5, lidar: { eaves: y, ridge: mid + .45, compound: { slopes: [over(0, y, k), over(2, y, k), over(0, mid, m), over(2, mid, m), end(3, a), end(1, f.l - b)], groups: [[0, 1], [2, 3, 4, 5]], finish: 'white' } } };
    }
    case YELLOW: return { ...h, floors: 6, lidar: { ...h.lidar!, planes: undefined, compound: { slopes: h.lidar!.planes!, groups: [h.lidar!.planes!.map((_, i) => i)], caps: [seen(339.5, -557.6, 117.6), seen(341.6, -557.1, 117.6, .3, .3)] } } };
    case WHITE: return { ...h, floors: 4, lidar: roof(114.4, 117.2, [over(0, 114.4, .5), over(1, 114.4, .5), over(2, 114.4, .5)], { caps: [seen(360.5, -566.1, 118, .5, .5), seen(358.3, -564.3, 117.9, .3, .3)] }) };
    case CREAM: return { ...h, outline: r, floors: 4, lidar: roof(116.5, 119.7, [over(0, 116.5, .47), over(1, 116.6, .42), rise(r[0], [r[1 + 1], r[8]], r[0], 116.9, .45), over(8, 116.5, .45), over(9, 116.6, .47), over(10, 116.6, .45)], { caps: [stack(3.3, 9.6, 120.9, .5, .7)] }) };
    case PAIR: return { ...h, floors: 3, lidar: roof(115, 117.5, [0, 1, 2, 3].map(e => over(e, 115, .4)), { caps: [seen(391.4, -527.4, 118), seen(387.7, -526.1, 118)] }) };
    case VILLA: return { ...h, floors: 3, lidar: roof(114.3, 117.1, [over(0, 114.3, .5), over(1, 114.3, .53), over(2, 114.3, .5), over(3, 114.3, .53)], { caps: [seen(368.6, -514, 117.4, .7, .5), seen(366.9, -510.9, 116.9, .5, .4)] }) };
    case PEACH: return { ...h, floors: 3, lidar: roof(113.1, 116.1, [0, 1, 2, 3].map(e => over(e, 113.15, .44)), { caps: [{ ...seen(341.2, -509.3, 118, .5, .5), finish: 'white' }] }) };
    case ROSY: return { ...h, floors: 3, lidar: roof(112.9, 115.8, [0, 1, 2, 3].map(e => over(e, 112.95, .44))) };
    // One roof over both halves of the long house, hipped at either end.
    case LATTICE: return { ...h, floors: 6, lidar: roof(112.4, 115.4, [over(2, 112.45, .4), over(3, 112.45, .4), over(0, 112.35, .4), over(1, 112.5, .42)], { caps: [[280.5, -560.9], [283.8, -560.8], [287.8, -556.7], [292.5, -556.8], [295.3, -555.3], [299.8, -553.4]].map(([x, z]) => ({ ...seen(x, z, 116.1, .55, .35, from(2)), finish: 'white' as const })) }) };
    case LEMON: return { ...h, floors: 5, lidar: roof(112.3, 115.3, [over(0, 112.45, .42), over(1, 112.3, .5), over(2, 112, .42)], { caps: [seen(312.5, -549.2, 115.6, .35, 1.3)] }) };
    case GABLE: return { ...h, floors: 2, lidar: roof(108.9, 110.9, [over(1, 108.95, .51), over(3, 108.95, .51)], { finish: 'tile' }) };
  }
  return h;
}

// ---- what fronts are made of ----
/** Plaster of a second colour laid round the openings. */
export const coat = (kit: MeshKit, f: Wall, colour: string, u0: number, u1: number, y0: number, y1: number, holes: readonly Hole[], by = .025) => {
  kit.material = colour; const near = holes.filter(o => o.u + o.half > u0 && o.u - o.half < u1 && o.y1 > y0 && o.y0 < y1), cuts = [...new Set([y0, y1, ...near.flatMap(o => [o.y0, o.y1])].filter(y => y >= y0 && y <= y1))].sort((a, b) => a - b);
  for (let i = 1; i < cuts.length; i++) { const [a, b] = [cuts[i - 1], cuts[i]], m = (a + b) / 2; let at = u0; if (b - a < .01) continue;
    for (const o of near.filter(o => o.y0 < m && o.y1 > m).sort((p, q) => p.u - q.u)) { if (o.u - o.half > at + .01) f.block(at, o.u - o.half, a, b, 0, by); at = Math.max(at, o.u + o.half); } if (u1 > at + .01) f.block(at, u1, a, b, 0, by); }
};
/** A balcony like a tray: its floor, a solid front and cheeks, a rail over it where there is one. */
export const tray = (kit: MeshKit, f: Wall, u0: number, u1: number, y0: number, y1: number, deep: number, colour: string, detail: number, rail = 0, iron = 'iron') => {
  kit.material = colour; f.slab(u0, u1, y0 - .16, y0, 0, deep); f.slab(u0, u1, y0, y1, deep - .1, deep); f.slab(u0, u0 + .1, y0, y1, 0, deep - .1); f.slab(u1 - .1, u1, y0, y1, 0, deep - .1);
  if (rail) { kit.material = iron; rails(f, u0 + .03, u1 - .03, y1, y1 + rail, deep - .05, detail, .2); }
};
/** A garage door of sheet, on the face of the wall and down to whatever ground there is. */
export const gateOn = (kit: MeshKit, f: Wall, a: number, b: number, y0: number, y1: number, colour: string, detail: number, by = .03) => {
  kit.material = colour; f.block(a, b, y0, y1, by, by + .03); kit.material = 'limeDark'; if (detail < 2) for (let y = y1 - .5; y > y0 + .2; y -= .5) f.block(a, b, y, y + .025, by + .03, by + .04);
};
/** A bay or a balcony with its corners cut off: a band of wall, or of glass, along its three sides. */
const facets = (kit: MeshKit, f: Wall, u0: number, u1: number, y0: number, y1: number, deep: number, cut: number, colour: string, thick = .1) => {
  const line = [f.point(u0, 0), f.point(u0 + cut, deep), f.point(u1 - cut, deep), f.point(u1, 0)], inside = f.point((u0 + u1) / 2, -2); kit.material = colour;
  for (let i = 0; i < 3; i++) { const q = wallOf(kit, [line[i], line[i + 1], inside], 0); q.slab(0, q.l, y0, y1, -thick, 0); }
};
/** Its floor or its lid. */
const shelf = (kit: MeshKit, f: Wall, u0: number, u1: number, y0: number, y1: number, deep: number, cut: number, colour: string) => { kit.material = colour; const n = 4; f.slab(u0 + cut, u1 - cut, y0, y1, 0, deep); for (let i = 0; i < n; i++) { const a = cut * i / n, b = cut * (i + 1) / n, d = deep * (i + .5) / n; f.slab(u0 + a, u0 + b, y0, y1, 0, d); f.slab(u1 - b, u1 - a, y0, y1, 0, d); } };
/** Plain windows for the sides that no street shows. */
export const rear = (l: number, sills: readonly number[], step = 3.2): Hole[] => { const n = Math.floor(l / step); return Array.from({ length: n }, (_, i) => l * (i + .5) / n).flatMap(u => sills.map(y => w(u, .55, y, y + 1.1, TWO))); };
export const TWO = { frame: 'white', grid: [2, 1] as const }, FRENCH = { frame: 'white', grid: [2, 2] as const };
export const win = (a: number, b: number, y0: number, y1: number, more: Partial<Hole> = TWO): Hole => w((a + b) / 2, (b - a) / 2, y0, y1, more);
export const shut = (a: number, b: number, y0: number, y1: number, drop = .5): Hole => roll((a + b) / 2, (b - a) / 2, y0, y1, drop, { frame: 'white', grid: [2, 1], rollerFinish: 'limeCream' });

const plot = (h: House) => { const r = h.outline!; return { r, L: long(r), c: [0, 1].map(k => r.reduce((s, p) => s + p[k], 0) / r.length) as unknown as P }; };
/** A path or a bridge from the street to a door: a slab between two lines, with a rail on either side. */
export const bridge = (run: Run, a: P, b: P, half: number, y0: number, y1: number, colour: string, iron?: string) => {
  const q = wallOf(run.kit, [a, b, run.back], 0), flip = Math.hypot(q.point(0)[0] - a[0], q.point(0)[1] - a[1]) > .01, [s, e] = flip ? [y1, y0] : [y0, y1]; run.kit.material = colour; poly(run.kit, q, [[0, s - .25], [q.l, e - .25], [q.l, e], [0, s]], -half, half);
  if (iron) for (const d of [-half + .06, half - .06]) { run.kit.material = iron; const n = Math.max(1, Math.round(q.l / 2)); for (let i = 0; i < n; i++) { const u = q.l * i / n, v = q.l * (i + 1) / n, y = s + (e - s) * (i + .5) / n; rails(q, u, v, y, y + .95, d, run.detail, .2); } }
};

/** A chimney drawn with the house: `v` metres in from the wall; a hood of tiles over it or a flat lid. */
const flue = (kit: MeshKit, f: Wall, u: number, v: number, y0: number, y1: number, a: number, b: number, colour: string, tiled = false) => {
  kit.material = colour; f.slab(u - a, u + a, y0, y1, -v - b, -v + b); kit.material = tiled ? 'tile' : 'limeGrey';
  for (let i = 0; i < (tiled ? 3 : 1); i++) f.slab(u - a - .12 + .16 * i, u + a + .12 - .16 * i, y1 + .1 * i, y1 + .1 * (i + 1), -v - b - .12 + .16 * i, -v + b + .12 - .16 * i);
};
/** The parapets of a bridge, solid or of concrete balusters, under a pale coping, and the posts at the street. */
const sides = (run: Run, a: P, b: P, half: number, y0: number, y1: number, colour: string, cope: string, solid = true, posts?: string) => {
  const { kit, detail } = run, q = wallOf(kit, [a, b, run.back], 0), flip = Math.hypot(q.point(0)[0] - a[0], q.point(0)[1] - a[1]) > .01, [s, e] = flip ? [y1, y0] : [y0, y1], n = solid ? 1 : Math.round(q.l / (detail > 1 ? .8 : .2));
  for (const d of [-half, half - .12]) {
    const face = (u: number, v: number, lo: number, hi: number) => { const y = (w: number) => s + (e - s) * w / q.l; poly(kit, q, [[u, y(u) + lo], [v, y(v) + lo], [v, y(v) + hi], [u, y(u) + hi]], d, d + .12); };
    kit.material = colour; if (solid) face(0, q.l, 0, .85); else { face(0, q.l, 0, .1); for (let i = 0; i < n; i++) face(q.l * i / n, q.l * i / n + .08, .1, .78); }
    kit.material = cope; face(0, q.l, solid ? .85 : .78, .95);
    if (posts) { const u = flip ? q.l - .25 : .25, [x, z] = q.point(u, d + .06); post(run, [x, z], y0 - .6, y0 + 1.35, posts, .24); }
  }
};
/** An open balcony: its floor and a rail of bars on three sides. */
const perch = (kit: MeshKit, f: Wall, u0: number, u1: number, y: number, deep: number, slab: string, iron: string, detail: number, high = .95) => {
  kit.material = slab; f.slab(u0, u1, y - .16, y, 0, deep); kit.material = iron; rails(f, u0 + .03, u1 - .03, y + .02, y + high, deep - .05, detail, .14);
  for (const u of [u0 + .03, u1 - .06]) { f.slab(u, u + .03, y + high - .04, y + high, 0, deep - .05); f.slab(u, u + .03, y + .08, y + .11, 0, deep - .05); if (detail < 2) for (let d = .1; d < deep - .1; d += .16) f.slab(u, u + .02, y + .1, y + high - .04, d, d + .02); }
};

// ---- the fronts ----
/** Brick over green garage doors: balconies of grey concrete with green rails, a green glass stair in the middle, white uprights, all alike on both sides of it. */
function brick(h: House): Front {
  const { L } = plot(h), s = DOWN[h.seed], y = (v: number) => v + s, M = L / 2, both = (o: Hole) => [o, { ...o, u: L - o.u }], floors = [111.4, 114.35, 117.2, 120.15], green = 'gateGreen';
  const holes = [door(13.25, .9, h.floor + .05, y(110.65), 'limeDark'), pane(L - 13.25, .9, h.floor + .4, y(110.65)),
    ...floors.flatMap(v => [...both(win(1.5, 3.4, y(v + .1), y(v + 2.35), FRENCH)), ...both(win(4, 5.7, y(v + .9), y(v + 2.35)))])];
  const side = (l: number) => floors.flatMap(v => [win(1.6, 2.8, y(v + 1), y(v + 2.2)), win(l - 2.8, l - 1.6, y(v + 1), y(v + 2.2))]);
  return made({ length: L, floor: h.floor, tops: [111.3, 114.25, 117.1, 120.05, 124.2].map(y), holes, more: { 1: side(long(h.outline!, 1)), 2: rear(L, floors.map(v => y(v + 1))), 3: side(long(h.outline!, 3)) },
    look: { wall: 'terracotta', band: 'terracotta', wide: .02, frame: 'white' },
    draw: ({ kit, f, side: at, detail }) => {
      const pair = (a: number, b: number, draw: (u0: number, u1: number) => void) => { draw(a, b); draw(L - b, L - a); };
      for (const [u, half] of [[2.02, 1.15], [4.72, 1.08], [7.4, 1.05]] as const) pair(u - half, u + half, (a, b) => gateOn(kit, f, a, b, h.foot - .8, y(110.3), green, detail));
      // Strips of brick with one window on a floor, standing out over the cones
      pair(9.1, 11.35, (a, b) => { kit.material = 'terracotta'; f.slab(a, b, y(111.4), y(123.55), 0, .6); for (const v of floors) { const m = (a + b) / 2; kit.material = 'white'; f.block(m - .62, m + .62, y(v + 1.22), y(v + 2.4), .6, .63); kit.material = 'glass'; for (const e of [-.29, .29]) f.block(m + e - .25, m + e + .25, y(v + 1.3), y(v + 2.32), .63, .65); } });
      for (const v of floors) pair(.9, 6.05, (a, b) => { tray(kit, f, a, b, y(v), y(v + .75), 1.05, 'limeSmoke', detail, .42, green); });
      // White uprights, the dark cones under the brick strips
      kit.material = 'white'; pair(.35, .85, (a, b) => f.slab(a, b, y(111.3), y(124), 0, 1.1)); pair(6.1, 6.6, (a, b) => f.slab(a, b, y(111.3), y(123.3), 0, 1.1)); pair(12.1, 12.45, (a, b) => f.slab(a, b, y(111.3), y(125.6), 0, .55)); f.slab(M - .12, M + .12, y(111.5), y(125.6), 0, .4);
      kit.material = 'plasterDark'; for (let i = 0; i < 4; i++) pair(9.15 + .22 * i, 10.95 - .22 * i, (a, b) => f.slab(a, b, y(111.1 - .27 * i), y(111.38 - .27 * i), 0, .85 - .2 * i));
      // Glass over the stairs between green posts
      kit.material = 'azulejoEmerald'; f.block(12.45, L - 12.45, y(111.6), y(125.6), 0, .05); for (const v of floors) for (const m of [(12.45 + M) / 2, (L - 12.45 + M) / 2]) for (const e of [-.72, .72]) { kit.material = 'limeAsh'; f.block(m + e - .5, m + e + .5, y(v + .95), y(v + 2.05), .05, .125); kit.material = 'glass'; for (const k of [-.23, .23]) f.block(m + e + k - .19, m + e + k + .19, y(v + 1.03), y(v + 1.97), .125, .135); } kit.material = 'ironGreen'; for (let i = 0; i <= 14; i++) f.slab(12.45, L - 12.45, y(111.6 + i), y(111.68 + i), .05, .12); if (detail < 2) for (let u = 12.9; u < L - 12.5; u += .62) f.slab(u - .03, u + .03, y(111.6), y(125.6), .05, .1);
      kit.material = 'sheetTar'; for (const q of [f, at(1), at(2), at(3)]) q.slab(0, q.l, y(123.55), y(124.35), -.1, .12);
      // On the sides a white bay between strips of green glass
      for (const q of [at(1), at(3)]) { const m = q.l / 2; kit.material = 'white'; q.slab(m - 2.1, m + 2.1, y(111.5), y(123.5), 0, .55); kit.material = 'ironGreen'; for (const e of [-1, 1]) q.block(m + e * 1.35 - .4, m + e * 1.35 + .4, y(112), y(123), .55, .59); }
    } });
}

/** Yellow half of the double house below the street: trays of balconies, a glazed bay of many sides over the door, two bridges to it. */
function yellow(h: House): Front {
  const { r, L, c } = plot(h), rows = [[112.6, 113.6], [109.8, 110.82], [106.85, 107.92], [104.35, 105.2]] as const;
  const street = [...rows.flatMap(([a, b]) => [win(4.32, 6.04, a, b), win(12.52, 14.28, a, b)]), ...rows.slice(0, 3).flatMap(([a, b]) => [win(1.9, 2.9, a - .7, b, FRENCH), win(15.5, 16.6, a - .7, b, FRENCH)]), door(9.1, .75, 103.6, 105.9, 'timberDark')];
  return made({ length: L, floor: h.floor, tops: [100.4, 103.25, 106.05, 108.9, 111.75, 113.9], holes: rear(L, [98.3, 101.4, 104.3, 107.1, 110, 112.5]), more: { 1: rear(long(r, 1), [104.3, 107.1, 110, 112.5], 4), 2: street, 3: [] },
    look: { wall: 'limePrimrose', band: 'white', wide: .08, frame: 'white' },
    draw: ({ kit, side, detail }) => {
      const f = side(2); coat(kit, f, 'limeFaint', 3.6, 11.75, 100, 113.85, street);
      for (const y of [111.85, 108.9, 105.95]) { tray(kit, f, 1.45, 3.35, y, y + .95, .9, 'limePrimrose', detail); tray(kit, f, 15.1, 16.9, y, y + .95, .9, 'limePrimrose', detail); }
      for (const y of [111.7, 108.85]) { shelf(kit, f, 6.7, 11.65, y - .18, y, 1.5, 1.2, 'limeFaint'); facets(kit, f, 6.7, 11.65, y, y + 1, 1.5, 1.2, 'limeFaint'); facets(kit, f, 6.75, 11.6, y + 1, Math.min(113.75, y + 2.45), 1.45, 1.2, 'glass', .04); kit.material = 'white'; for (const u of [7.95, 9.17, 10.4]) f.slab(u - .04, u + .04, y + 1, Math.min(113.75, y + 2.45), 1.42, 1.5); }
      shelf(kit, f, 6.7, 11.65, 113.7, 113.9, 1.5, 1.2, 'limeFaint');
      const run: Run = { kit, detail, back: c }; for (const [a, b, y] of [[[349.3, -537.9], [344.6, -548], 103.5], [[347, -537.1], [342.3, -547.2], 103.4]] as [P, P, number][]) { bridge(run, a, b, .6, y, 103.6, 'limeRose'); sides(run, a, b, .6, y, 103.6, 'panelBrown', 'limeAsh', true, 'stone'); }
      fenced(run, [335.6, -533.9], [346.2, -536.8], [101.4, 102.2], [103.5, 103.7], .5, 'limeSmoke');
    } });
}

/** White half: two balconies with cut corners on every floor, a white bridge to the door. */
function white(h: House): Front {
  const { r, L, c } = plot(h), rows = [[112.6, 113.75], [109.8, 110.94], [106.85, 108], [104, 105.1]] as const;
  const holes = [...rows.slice(0, 3).flatMap(([a, b]) => [win(2.6, 5.2, a - .7, b, { frame: 'white', grid: [3, 2] }), win(12.9, 15.5, a - .7, b, { frame: 'white', grid: [3, 2] }), win(6.9, 8.5, a, b), win(9.7, 10.8, a, b)]), win(2.9, 5, ...rows[3]), win(13, 15.2, ...rows[3]), door(8.3, .6, 103.35, 105.6, 'timberDark')];
  return made({ length: L, floor: h.floor, tops: [106.05, 108.9, 111.75, 114.4], holes, more: { 1: rear(long(r, 1), [107.1, 110, 112.6], 4), 2: rear(L, [104, 107.1, 110, 112.6]), 3: [] },
    look: { wall: 'white', band: 'limeAsh', wide: .07, frame: 'white' },
    draw: ({ kit, f, detail }) => {
      for (const y of [111.8, 108.95, 106.05]) for (const [a, b] of [[1.25, 6.5], [11.7, 17]] as const) { shelf(kit, f, a, b, y - .18, y, 1.3, 1.1, 'white'); facets(kit, f, a, b, y, y + 1.05, 1.3, 1.1, 'white'); }
      const run: Run = { kit, detail, back: c }; bridge(run, [364.2, -545.6], [360, -555.4], .8, 103.7, 103.35, 'limeAsh'); sides(run, [364.2, -545.6], [360, -555.4], .8, 103.7, 103.35, 'limeFaint', 'limeAsh', true, 'stone');
      wall(run, [350.3, -538.3], [363.2, -544.3], [102, 102.6], [103.9, 104.3], 'limeFaint'); wall(run, [365.3, -545.3], [374, -549.4], [102.8, 103.2], [104.4, 104.8], 'limeFaint');
    } });
}

/** Cream corner house: balconies along both streets with a strip of bars over a low parapet, a pier before the staircase windows, the door up a short bridge. */
function creamy(h: House): Front {
  const { r, L, c } = plot(h), levels = [107.65, 110.5, 113.35] as const, E = long(r, 9), brown = { frame: 'timberDark', grid: [2, 1] as const }, doors = { frame: 'timberDark', grid: [2, 1] as const, rollerFinish: 'limeAsh' };
  const open = (a: number, b: number, y: number, drop = .45) => roll((a + b) / 2, (b - a) / 2, y + .08, y + 2.1, drop, doors);
  const front = levels.flatMap((y, i) => [open(1.4, 2.8, y, .9 - .3 * i), open(3.4, 4.7, y), open(6.9, 8.3, y, .7), win(9.5, 10.6, y + 1.1, y + 2, brown)]).concat([win(1.6, 2.8, 105.95, 107.1, brown), win(3.4, 4.7, 105.95, 107.1, brown), win(6.9, 8.3, 105.95, 107.1, brown)]);
  const side = levels.flatMap((y, i) => [roll(1.58, .68, y + 1.05, y + 2.05, [1, .8, 0][i], doors), open(3.3, 4.2, y, [1, .9, .1][i]), open(6.25, 7.5, y, [1, .2, .5][i]), open(8.2, 9.45, y, [1, .2, .5][i])]);
  return made({ length: L, floor: h.floor, tops: [107.6, 110.45, 113.3, 116.55], holes: front, more: { 1: rear(long(r, 1), levels.map(y => y + 1), 4), 9: side, 10: [door(4.4, .6, 107.1, 109.4, 'timberDark'), ...levels.slice(1).map(y => win(3.7, 5.1, y + .9, y + 2, brown))], ...Object.fromEntries([2, 3, 4, 5, 6, 7, 8].map(i => [i, i === 8 ? rear(long(r, 8), levels.map(y => y + 1), 4) : []])) },
    look: { wall: 'limeCream', band: 'limeCream', wide: .05, frame: 'timberDark' },
    draw: ({ kit, f, side: at, detail }) => {
      const q = at(9), g = at(10); for (const y of levels) { tray(kit, f, .05, 9, y, y + .55, 1, 'limeAsh', detail, .42); tray(kit, q, 3.05, 11.6, y, y + .55, 1, 'limeAsh', detail, .42); }
      kit.material = 'limeCream'; q.slab(2.55, 3, 105, 116.5, 0, 1); kit.material = 'limeAsh'; g.slab(3.4, 5.4, 109.7, 109.85, 0, 1.3);
      const run: Run = { kit, detail, back: c }, a = g.point(4.4, 0), b = g.point(4.4, 4.6); bridge(run, [b[0], b[1]], [a[0], a[1]], .8, 106.6, 107.1, 'limeAsh'); sides(run, [b[0], b[1]], [a[0], a[1]], .8, 106.6, 107.1, 'limeSmoke', 'limeSmoke', false);
      wall(run, [401.5, -551], [413.6, -557.1], [104.8, 105.6], [105.75, 106.5], 'limeCream', 'limeSmoke'); wall(run, [424.6, -554.8], [435.6, -543], [106.5, 108.6], [109, 110.6], 'limeAsh');
    } });
}

/** Two dwellings side by side, yellow and cream, between dark red pilasters: loggias at their outer side, boxes of balconies in the second. */
function couple(h: House): Front {
  const { r, L, c } = plot(h), rows = [[112.7, 113.5], [109.8, 110.75], [106.95, 108]] as const, levels = [111.25, 108.5, 105.65] as const;
  const holes = [...rows.flatMap(([a, b]) => [win(5.2, 6.35, a, b), shut(7.5, 8.7, a, b), win(9.45, 10.6, a, b), win(15.75, 17.1, a, b), win(18.15, 19.95, a, b)]), ...levels.flatMap(y => [win(1.7, 3.2, y + .08, y + 2.1, FRENCH), win(12.5, 14.5, y + .08, y + 2.1, FRENCH)])];
  return made({ length: L, floor: h.floor, tops: [108.4, 111.15, 115], holes, more: { 1: rear(long(r, 1), [106.5, 109.5, 112.4], 4), 2: rear(L, [106.5, 109.5, 112.4]), 3: rear(long(r, 3), [106.5, 109.5, 112.4], 4) },
    look: { wall: 'limePrimrose', band: 'white', wide: .07, frame: 'white' },
    draw: ({ kit, f, detail }) => {
      coat(kit, f, 'limeCream', 11.3, L, 103.5, 114.9, holes);
      for (const y of levels) { tray(kit, f, 1.4, 4.35, y, y + .95, .9, 'limePrimrose', detail); tray(kit, f, 12.1, 14.9, y, y + .95, .9, 'limeCream', detail); tray(kit, f, 15.38, 17.26, y, y + 1.05, .7, 'limeCream', detail); }
      kit.material = 'limeCrimson'; for (const [a, b] of [[.75, 1.15], [10.9, 11.3], [L - .5, L - .1]]) f.slab(a, b, 103.5, 114.85, 0, .25);
      const run: Run = { kit, detail, back: c }; fenced(run, [371.3, -535.4], [381.6, -540.5], [103.1, 103.9], [104.5, 105], .8, 'limeAsh'); leaves(run, [381.9, -540.7], [383.3, -541.4], 104, 105.7, 104.5, 'iron'); fenced(run, [383.6, -541.5], [391.5, -545.4], [104, 104.4], [105.1, 105.6], .8, 'limeAsh');
    } });
}

/** White villa with green shutters: a stone porch under an open arch, grilles on the lower windows, a balcony over the porch. */
function villa(h: House): Front {
  const { r, L, c } = plot(h), G = 'doorGreen', leaf = { frame: 'white', grid: [2, 2] as const };
  const holes = [win(3.4, 4.56, 111.4, 112.56, leaf), win(3.35, 4.55, 108.73, 109.78, leaf), win(3.35, 4.55, 106, 107, leaf), win(7.9, 8.85, 110.12, 112.15, FRENCH), win(7.9, 8.85, 107.3, 109.5, FRENCH), win(6.99, 7.61, 105.98, 106.92, leaf), win(8.1, 8.72, 105.98, 106.92, leaf), win(9.2, 9.8, 105.98, 106.92, leaf)];
  return made({ length: L, floor: h.floor, tops: [107.25, 110.05, 114.2], holes, more: { 1: [win(3, 4.1, 111.3, 112.5, leaf), win(9, 10.1, 111.3, 112.5, leaf), win(3, 4.1, 108.6, 109.8, leaf), win(9, 10.1, 108.6, 109.8, leaf)], 2: rear(L, [108.6, 111.3]), 3: [door(8, .5, 107.27, 109.35, 'timberDark'), win(4, 5.1, 108.6, 109.8, leaf), win(10, 11.1, 111.3, 112.5, leaf)] },
    look: { wall: 'white', band: 'stone', wide: .1, frame: 'white' },
    draw: ({ kit, f, side, detail }) => {
      const leavesAt = (q: Wall, a: number, b: number, y0: number, y1: number) => { kit.material = G; const k = (b - a) / 2; q.slab(a - k - .05, a - .05, y0, y1, 0, .06); q.slab(b + .05, b + k + .05, y0, y1, 0, .06); };
      leavesAt(f, 3.4, 4.56, 111.4, 112.56); leavesAt(f, 7.9, 8.85, 110.15, 112.15); leavesAt(f, 7.9, 8.85, 107.32, 109.5); for (const y of [111.3, 108.6]) for (const [a, b] of [[3, 4.1], [9, 10.1]]) leavesAt(side(1), a, b, y, y + 1.2);
      kit.material = 'limeGrey'; f.block(5.72, 5.95, 107.6, 113.2, 0, .1); f.block(10.35, 10.58, 107.6, 113.2, 0, .1); f.block(5.72, 10.58, 113, 113.25, 0, .1);
      kit.material = 'iron'; for (const y of [108.68, 105.95]) rails(f, 3.25, 4.65, y, y + 1.15, .16, detail, .13); for (const u of [6.99, 8.1, 9.2]) rails(f, u - .04, u + .66, 105.96, 106.94, .1, detail, .12);
      // Curls of the ironwork: over the rails of both balconies and in the window grilles
      if (detail < 2) { const ring = (u: number, y: number, k: number, d: number) => band(kit, f, arc(u, y, k - .018, 0, 2 * Math.PI, 8), arc(u, y, k, 0, 2 * Math.PI, 8), d - .02, d, false); for (let u = 6.3; u < 10.4; u += .33) ring(u, 110.94, .1, .82); for (let u = 6.1; u < 11.4; u += .33) ring(u, 108.11, .1, 1.97); for (const y of [109.3, 106.6]) for (let u = 3.5; u < 4.6; u += .3) ring(u, y, .11, .19); }
      perch(kit, f, 6.1, 10.45, 110.1, .85, 'limeGrey', 'iron', detail);
      // Blue and white tiles on the wall behind the lower balcony
      for (const [u, v] of [[5.98, 7.34], [9.41, 10.33]]) { kit.material = 'azulejoBlue'; f.block(u, v, 107.3, 108.35, 0, .03); kit.material = 'azulejoWhite'; if (detail < 2) { for (let x = u + .15; x < v - .05; x += .15) f.block(x - .012, x + .012, 107.3, 108.35, .03, .035); for (let y = 107.45; y < 108.3; y += .15) f.block(u, v, y - .012, y + .012, .03, .035); } }
      // The porch: two stone piers, a flat arch, the balcony on it
      const a = 5.95, b = 11.5, under = curve(6.95, 10.25, detail > 1 ? 6 : 14, u => 105.95 + .78 * Math.max(0, 1 - ((u - 8.6) / 1.65) ** 2) ** .6); kit.material = 'stone'; f.slab(a, 6.95, 103.3, 107.05, 0, 1.9); f.slab(10.25, b, 103.3, 107.05, 0, 1.9); band(kit, f, under, under.map(([u]) => [u, 107.05] as const), 1.5, 1.9);
      // Big blocks: the joints of the piers and of the arch
      if (detail < 2) { kit.material = 'limeTan'; for (const [u, v] of [[a, 6.95], [10.25, b]]) for (let y = 103.75, i = 0; y < 107; y += .42, i++) { f.block(u, v, y - .015, y + .015, 1.9, 1.91); const m = u + (v - u) * (i % 2 ? .36 : .62); f.block(m - .015, m + .015, y, Math.min(107.04, y + .42), 1.9, 1.91); } for (let i = 1; i < 8; i++) { const u = 6.95 + 3.3 * i / 8, y = 105.95 + .78 * Math.max(0, 1 - ((u - 8.6) / 1.65) ** 2) ** .6, k = (u - 8.6) * .12; poly(kit, f, [[u - .015, y], [u + .015, y], [u + .015 + k, 107.04], [u - .015 + k, 107.04]], 1.9, 1.91); } }
      perch(kit, f, a - .05, b + .05, 107.27, 2, 'limeGrey', 'iron', detail);
      // White chimney under a hood of tiles over the eave next to no. 1187
      { const o = f.point(0, 0), t = f.point(1, 0), d = [367.9 - o[0], -525.9 - o[1]], u = d[0] * (t[0] - o[0]) + d[1] * (t[1] - o[1]), v = Math.sqrt(Math.max(0, d[0] ** 2 + d[1] ** 2 - u ** 2)); flue(kit, f, u, v, 113.9, 116.85, .6, .6, 'white', true); }
      // A terrace over a low garage on that side, red steps up from the street beside it
      const g = side(3), e = 12.6; kit.material = 'white'; g.slab(3, e, 102.9, 107.1, 0, 3.6); g.slab(e - .12, e, 107.1, 108.05, 0, 3.6); g.slab(3, e, 107.1, 108.05, 3.48, 3.6); kit.material = 'limeTerra'; g.slab(3, e - .12, 107.1, 107.14, 0, 3.48); kit.material = 'timberDark'; g.slab(e, e + .03, 104.3, 106.4, .6, 3);
      kit.material = 'terracotta'; for (let i = 0; i < 9; i++) g.slab(16.6 - .5 * (i + 1), 16.6 - .5 * i, 103.2, 104 + .17 * (i + 1), 3.9, 5.2);
      const run: Run = { kit, detail, back: c }; const p: P = [353, -526.55], w: P = [354.1, -527.05]; post(run, p, 102.4, 104.5, 'stone', .2); leaves(run, p, w, 103.1, 104.35, 103.15, 'iron'); post(run, w, 102.4, 104.55, 'stone', .2); fenced(run, w, [369.6, -533.9], [102.3, 103.3], [104.45, 104.9], .55, 'white', 'limeSmoke');
      // The gate stands at the border of no. 1063; stone steps climb from it beside a low wall
      const m: P = [355.6, -518.6], on = (t: number, o = 0): P => [353.55 + (m[0] - 353.55) * t + o, -526.5 + (m[1] + 526.5) * t], N = 12; for (let i = 0; i < N; i++) { const q = wallOf(kit, [on((i + .2) / N, -.6), on((i + .2) / N, .6), c], 0); kit.material = 'stone'; q.slab(0, q.l, 102.6, 103.2 + .17 * (i + 1), -.75, 0); }
      for (const o of [-.75, .75]) wall(run, on(.06, o), on(1, o), [102.8, 104], [103.95, 105.75], 'limeSmoke', 'stone');
    } });
}

type Floors = readonly (readonly [number, number])[];
/** Flats on both sides of a stair: one half is given, the other stands turned about. */
const flats = (o: { wall: string; band: string; rows: Floors; levels: readonly number[]; tops: number[]; wins: readonly (readonly [number, number])[]; loggia: readonly [number, number]; box?: readonly [number, number]; slot: readonly [number, number, number, number]; ajar: readonly [number, number, number]; louvre: boolean; /** solid parapets and their colour; none: bars */ tray?: string; stacks: readonly (readonly [number, number, number])[]; fence: (run: Run) => void }) => (h: House): Front => {
  const { r, L, c } = plot(h), M = (o.slot[0] + o.slot[1]) / 2, turn = (u: number) => 2 * M - u, pairs = (a: number, b: number) => [[a, b], [turn(b), turn(a)]] as const, keep = (a: number, b: number) => a > .3 && b < L - .3;
  const holes = [...o.rows.flatMap(([y0, y1], i) => o.wins.flatMap(([a, b]) => pairs(a, b)).filter(([a, b]) => keep(a, b)).map(([a, b], k) => (i + k) % 3 ? win(a, b, y0, y1) : shut(a, b, y0, y1, .6))), ...o.levels.flatMap(y => pairs(o.loggia[0] + .8, o.loggia[1] - .6).map(([a, b]) => win(a, b, y + .08, y + 2.1, FRENCH))), door(o.ajar[0], .5, o.ajar[1], o.ajar[2], 'limeDark')].sort((a, b) => a.u - b.u);
  return made({ length: L, floor: h.floor, tops: o.tops, holes, more: { 1: rear(long(r, 1), o.rows.map(([y]) => y), 4), 2: rear(L, o.rows.map(([y]) => y)), 3: rear(long(r, 3), o.rows.map(([y]) => y), 4) }, look: { wall: o.wall, band: o.band, wide: .07, frame: 'white' },
    draw: ({ kit, f, detail }) => {
      for (const y of o.levels) { for (const [a, b] of pairs(...o.loggia)) if (o.tray) tray(kit, f, a, b, y, y + 1.05, 1, o.tray, detail); else perch(kit, f, a, b, y, 1, 'white', 'limeGrey', detail); if (o.box) for (const [a, b] of pairs(...o.box)) tray(kit, f, a, b, y, y + 1.1, .7, o.tray ?? o.band, detail); }
      // The stair behind a tall slot: fins in the one house, a pane in the other
      const [a, b, y0, y1] = o.slot; kit.material = o.band; f.slab(a - .15, a, y0 - .2, y1 + .15, 0, .18); f.slab(b, b + .15, y0 - .2, y1 + .15, 0, .18); f.slab(a, b, y1, y1 + .15, 0, .18); kit.material = 'glass'; f.block(a, b, y0, y1, 0, .03); kit.material = o.louvre ? o.band : 'white'; for (let y = y0; y < y1; y += o.louvre ? (detail < 2 ? .28 : .84) : .9) f.slab(a, b, y, y + (o.louvre ? .12 : .06), .03, o.louvre ? .16 : .08);
      kit.material = o.band; f.slab(o.ajar[0] - 1, o.ajar[0] + 1, o.ajar[2] + .05, o.ajar[2] + .2, 0, 1.1);
      // Two brick chimneys at the ends of the roof
      const p = f.point(0, 0), t = f.point(1, 0); for (const [x, z, top] of o.stacks) { const d = [x - p[0], z - p[1]], u = d[0] * (t[0] - p[0]) + d[1] * (t[1] - p[1]); flue(kit, f, u, Math.sqrt(Math.max(0, d[0] ** 2 + d[1] ** 2 - u ** 2)), 113, top - .1, .35, .5, 'brick'); }
      o.fence({ kit, detail, back: c });
    } });
};
const peach = flats({ wall: 'limePeach', band: 'limeFaint', rows: [[105.8, 107.1], [108.42, 109.76], [111.3, 112.5]], levels: [104.65, 107.45, 110.2], tops: [107.3, 110.05, 113.1], wins: [[16.55, 17.52], [18.4, 19.31], [19.82, 20.76]], loggia: [13.1, 16.18], box: [18.34, 20.2], slot: [11, 12.83, 106.5, 113], ajar: [11.9, 103.5, 106.05], louvre: true, tray: 'limePeach', stacks: [[332.8, -504.3, 115.8], [349.2, -509.4, 116]],
  fence: run => { const a: P = [349.2, -524.9], b: P = [326.6, -519.2], n = 9, on = (t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; fenced(run, a, b, [102.4, 102], [103.9, 103.6], .8, 'limeSand'); for (let i = 0; i <= n; i++) post(run, on(i / n), 102.1, 104.95 - .3 * i / n, 'stone', .2); } });
const rosy = flats({ wall: 'limeBlush', band: 'white', rows: [[104.9, 106], [107.72, 108.78], [110.37, 111.55]], levels: [104, 106.7, 109.35], tops: [106.6, 109.25, 112.9], wins: [[16.5, 17.65], [18.72, 19.8]], loggia: [12.9, 15.62], slot: [10.9, 12.7, 105.9, 111.3], ajar: [12.05, 103, 105.3], louvre: false, stacks: [[303.2, -503.3, 115.4], [321.5, -503, 116.3]],
  fence: run => { fenced(run, [325, -518.1], [314.2, -518.3], [102, 101.9], [103.5, 103.5], .5, 'white'); leaves(run, [314, -518.3], [312.8, -518.3], 102.4, 104.2, 103, 'iron'); fenced(run, [312.6, -518.3], [304.8, -518.4], [101.9, 101.8], [103.5, 103.5], .5, 'white'); } });

/** Long house under the street: glazed loggias between white lattices in the west half, windows and open balconies in the east half. */
function lattice(h: House): Front {
  const { r, L, c } = plot(h), levels = [103.6, 106.5, 109.45] as const, bays = [[1, 2.8], [4.45, 7.92], [9.7, 11.55], [13.3, 15.5]] as const, screens = [[2.85, 4.4], [7.98, 9.62], [11.62, 13.2]] as const;
  const west = levels.flatMap((y, i) => [...bays.map(([a, b]) => pane((a + b) / 2, (b - a) / 2, y + .9, Math.min(112.25, y + 2.65))), win(16.8, 18.28, [104.5, 107.55, 110.42][i], [105.65, 108.7, 111.72][i])]), east = levels.flatMap((y, i) => [win(2.6, 4.14, [104.55, 107.42, 110.4][i], [105.6, 108.6, 111.68][i]), win(5.52, 7.02, [104.55, 107.42, 110.4][i], [105.6, 108.6, 111.68][i]), win(9.2, 11, y + .08, y + 2.2, FRENCH)]);
  return made({ length: L, floor: h.floor, tops: [97.7, 100.6, 103.5, 106.4, 109.35, 112.35], holes: rear(L, [95, 98.7, 101.6, 104.5, 107.4, 110.4]), more: { 1: rear(long(r, 1), [101.6, 104.5, 107.4, 110.4], 4), 2: west, 3: east, 4: [], 5: [], 6: [], 7: [], 8: [] },
    look: { wall: 'limeGreen', band: 'white', wide: .07, frame: 'white' },
    draw: ({ kit, side, detail }) => {
      const f = side(2), g = side(3); for (const y of levels) for (const [a, b] of bays) { kit.material = 'limeFaint'; f.slab(a, b, y - .15, y + .88, 0, .2); }
      for (const [a, b] of screens) { kit.material = 'limeGreen'; f.block(a, b, 101.2, 112.3, 0, .02); kit.material = 'ironWhite'; f.slab(a, a + .08, 101.2, 112.3, .05, .2); f.slab(b - .08, b, 101.2, 112.3, .05, .2); const by = detail > 1 ? 1 : .34; for (let y = 101.4; y < 112.2; y += by) f.slab(a, b, y, y + .07, .1, .17); if (detail < 2) for (let u = a + .35; u < b - .1; u += .34) f.slab(u, u + .05, 101.2, 112.3, .1, .17); }
      for (const y of levels) tray(kit, g, 8.5, 11.55, y, y + .98, 1, 'limeFaint', detail);
      const run: Run = { kit, detail, back: c }; wall(run, [281, -538.5], [307.4, -530.6], [100.2, 100.8], [102.5, 102.9], 'limeSmoke'); kit.material = 'hedge'; const q = wallOf(kit, [[281, -538.5], [307.4, -530.6], c], 0), n = Math.round(q.l / .9); for (let i = 0; i < n; i++) if (detail < 2 || i % 2) q.slab(q.l * i / n, q.l * (i + 1) / n + .05, 102.5, 103.7 + .2 * Math.sin(i * 1.9), -.75, -.2);
      bridge(run, [309.2, -530.6], [307.2, -541.2], .6, 102.4, 101.4, 'limeAsh', 'gateGreen');
    } });
}

/** Yellow end house: open balconies against its neighbour, a stair bay with slots, two windows on a floor. */
function lemon(h: House): Front {
  const { r, L, c } = plot(h), levels = [103.4, 106.25, 109.15] as const, holes = levels.flatMap((y, i) => [win(.7, 2.2, y + .08, y + 2.2, FRENCH), win(7, 8.5, [104.4, 107.3, 110.2][i], [105.5, 108.56, 111.6][i]), win(9.53, 11.05, [104.4, 107.3, 110.2][i], [105.5, 108.56, 111.6][i])]).concat([door(5.17, .38, 102.4, 104.6, 'limeDark')]);
  return made({ length: L, floor: h.floor, tops: [100.5, 103.3, 106.2, 109.1, 112.35], holes, more: { 1: rear(long(r, 1), [104.4, 107.3, 110.2], 4), 2: rear(L, [101.5, 104.4, 107.3, 110.2]), 3: [] },
    look: { wall: 'limePrimrose', band: 'white', wide: .07, frame: 'white' },
    draw: ({ kit, f, detail }) => {
      for (const y of levels) tray(kit, f, .05, 3, y, y + 1, 1, 'limeFaint', detail);
      kit.material = 'limePrimrose'; f.slab(3.5, 3.72, 101, 112.2, 0, .8); f.slab(5.4, 5.62, 104.7, 112.2, 0, .8); f.slab(3.72, 5.4, 104.7, 112.2, 0, .7); kit.material = 'glass'; for (const y of [105.5, 108.4, 110.8]) for (let i = 0; i < 3; i++) f.block(3.95, 5.2, y + .32 * i, y + .2 + .32 * i, .7, .73);
      const run: Run = { kit, detail, back: c }; wall(run, [310.2, -530.3], [320, -529.6], [100.4, 101], [102.9, 103], 'limeSmoke');
    } });
}

/** Small house with its gable to the street. */
function gabled(h: House): Front {
  const { r, L } = plot(h), leaf = { frame: 'white', grid: [2, 2] as const };
  return made({ length: L, floor: h.floor, tops: [106.4, 108.95], holes: [win(1.3, 2.5, 104.7, 105.9, leaf), win(L - 2.5, L - 1.3, 104.7, 105.9, leaf), win(L / 2 - .5, L / 2 + .5, 107.5, 108.6, leaf)], more: { 1: rear(long(r, 1), [104.7], 3.5), 2: [], 3: rear(long(r, 3), [106.8], 3.5) }, look: { wall: 'limeFaint', band: 'limeAsh', wide: .1, frame: 'white' }, draw: () => {} });
}

/** A row of garages, or the blind walls of a deck: its doors, green in brick or grey in render, and a rim of concrete. */
export type Shed = readonly [x: number, z: number, n: number, floor: number, top: number, edge?: number, doors?: number, brick?: boolean];
export function garages(h: House, shed: Shed = SHEDS[h.seed]): Front {
  const [, , n, floor, top, edge, count = 0, red] = shed, r = h.outline!, high = Math.min(top - .4, floor + 2.3);
  return made({ length: long(r), floor, tops: [top], holes: [], more: Object.fromEntries(Array.from({ length: n - 1 }, (_, i) => [i + 1, []])), look: { wall: red ? 'terracotta' : 'limeAsh', band: 'limeGrey', wide: .04, frame: 'limeGrey' },
    draw: ({ kit, f, side, detail }) => {
      for (let i = 0; i < n; i++) { const q = i ? side(i) : f; kit.material = 'concrete'; q.slab(0, q.l, top - .22, top + .12, -.15, i === edge ? .3 : .06); if (i !== edge) continue; const by = q.l / count; for (let k = 0; k < count; k++) { const u = by * (k + .5), half = Math.min(1.2, by / 2 - .18); gateOn(kit, q, u - half, u + half, h.foot - .5, high, red ? 'gateGreen' : 'limeSmoke', detail, 0); } }
    } });
}

const make: Record<number, (h: House) => Front> = { [BRICK_E]: brick, [BRICK_M]: brick, [BRICK_W]: brick, [YELLOW]: yellow, [WHITE]: white, [CREAM]: creamy, [PAIR]: couple, [VILLA]: villa, [PEACH]: peach, [ROSY]: rosy, [LATTICE]: lattice, [LEMON]: lemon, [GABLE]: gabled };
export function nicolau594(h: House, look: Look): Look {
  const draw = make[h.seed] ?? (SHEDS[h.seed] && ((g: House) => garages(g))); if (!draw || h.front || !h.lidar?.compound) return look;
  const p = PLOTS[h.seed] ?? SHEDS[h.seed], own = h.seed === CREAM ? h.outline?.length === 11 : starts(h.outline, p[0], p[1], p[2]);
  return own ? { ...dress(h, look, draw(h)), seam: undefined, parapet: undefined } : look;
}
