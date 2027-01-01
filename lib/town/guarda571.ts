import { Vector3 } from 'three';
import type { CompoundRoof, House, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { turned as round } from '../../src/world3d/landmarks/parts.ts';
import { dress, wallOf, type Front } from './castro479.ts';
import { roll, w } from './flores483.ts';
import { dormer, oval, poly, rails } from './bandeira540.ts';
import { door, fenced, leaves, long, made, pane, post, wall, type Run } from './melo616.ts';
import { rise, turned } from './surveyKit.ts';

// Avenida da Guarda Inglesa from the roundabout north, 2026 (ticket 571): the old row, two rose blocks, the stone flats round a court, the white hall over the road.
// Panoramas of June 2023, June 2025 and September 2026, orthophoto of 2025, DGT heights of 2024. What was seen from where: sites/coimbra-timeline/dossiers/today/avenida-da-guarda-inglesa/houses-571.md
// Along a wall in metres from its left end; heights are over the sea.

const HUT = 711419601, HALL = 1340812090, COURT = 1019122461, ROSE_N = 96479807, ROSE_S = 1291730504, GABLE = 21842245, GLASS = 1005728221, OCHRE = 1479467744, WORKS = 833414587, SHED = 830158427;
/** First corner and number of corners: the plots these notes were taken on. */
const PLOTS: Record<number, readonly [number, number, number]> = {
  [HUT]: [-1012.7, 60.4, 4], [HALL]: [-1061.1, 61.4, 12], [COURT]: [-1108.1, 87.3, 16], [ROSE_N]: [-1077.8, 135.5, 8], [ROSE_S]: [-1069.3, 156.2, 8],
  [GABLE]: [-1054.7, 169, 5], [GLASS]: [-1048.9, 165.9, 4], [OCHRE]: [-1048.3, 179.5, 4], [WORKS]: [-1039.6, 194.1, 8], [SHED]: [-1058.8, 192.7, 6],
};
/** The plan runs on over the low yard: laser and panorama have the gable five metres south of its corner. The northern rose block stands in line with its twin, two metres behind the corner of the plan. */
const PLACED: Record<number, P[]> = { [GABLE]: [[-1054.7, 169], [-1060.85, 158.7], [-1069.9, 163.5], [-1063.4, 174.5]],
  [ROSE_N]: [[-1079.5, 136.5], [-1090, 117.3], [-1099.4, 122.5], [-1093.9, 132.5], [-1098.5, 135.2], [-1096.2, 139.8], [-1091.2, 137.1], [-1088.4, 141.6]] };
const starts = (r: P[] | undefined, x: number, z: number, n: number) => r?.length === n && r[0][0] === x && r[0][1] === z;
/** The cut of a plot moves by some decimetres when a road beside it changes, as it did when the stairs of the footbridge left the map. */
const near = (r: P[] | undefined, x: number, z: number, n: number) => r?.length === n && Math.hypot(r[0][0] - x, r[0][1] - z) < 1;
const known = (h: House) => { const p = PLOTS[h.seed]; return !!p && near(h.outline, ...p); };
const done = (h: House) => { const b = PLACED[h.seed]; return b ? starts(h.outline, b[0][0], b[0][1], b.length) : known(h); };
export const guarda571Seeds = Object.keys(PLOTS).map(Number);

export function guardaPlot(h: House): House {
  if (!known(h) || h.lidar?.compound) return h;
  const r = PLACED[h.seed] ?? h.outline!;
  const roof = (eaves: number, ridge: number, slopes: RoofPlane[], more: Partial<CompoundRoof> = {}): House['lidar'] => ({ eaves, ridge, compound: { slopes, groups: [slopes.map((_, i) => i)], ...more } });
  /** A plane through a height at one point, climbing so much to the east and so much to the south. */
  const at = (x: number, z: number, y: number, east: number, south: number): RoofPlane => [east, south, y + east * (r[0][0] - x) + south * (r[0][1] - z)];
  /** A wall between two levels of roof, as steep as the roofs allow. */
  const step = (a: P, b: P, inside: P, y: number): RoofPlane => rise(r[0], [a, b], inside, y, 40);
  const own = { ...h, outline: r, front: undefined, ...(PLACED[h.seed] ? { eaves: undefined, land: undefined } : {}), ...(h.seed === ROSE_S && h.land ? { land: [-.2, ...h.land.slice(1)] as House['land'] } : {}) };
  switch (h.seed) {
    case HUT: return { ...own, floors: 1, lidar: roof(23.6, 23.6, [[0, 0, 23.6]], { finish: 'gravel' }) };
    // White sheeting: two long slopes, the lower north-west block under one, a flat terrace to the stadium with a low box on it.
    case HALL: {
      const slopes = [at(-1044.2, 56.9, 28.61, .044, .081), at(-1041.5, 65.7, 28.79, -.049, -.085), step([-1057, 58.6], [-1033.9, 46.4], [-1042, 62], 23.72), step([-1033.9, 46.4], [-1025, 63.2], [-1042, 62], 23.72),
        at(-1052.7, 48.6, 26.43, .065, .108), step([-1048.8, 38.1], [-1044.7, 45.8], [-1055, 48], 23.72), step([-1057, 58.6], [-1033.9, 46.4], [-1055, 48], 27.4), [0, 0, 23.72] as RoofPlane];
      return { ...own, floors: 2, lidar: { eaves: 28.3, ridge: 29.1, compound: { slopes, groups: [[0, 1, 2, 3], [4, 5, 6], [7]], finish: 'white', caps: [{ ring: turned([[-1027.2, 57.4], [-1020.4, 53.7], [-1017.9, 58.5], [-1024.7, 62.2]]), plane: [0, 0, 26.74], finish: 'white' }] } } };
    }
    // The top storey stands back from the avenue.
    case COURT: return { ...own, floors: 4, lidar: { eaves: 34, ridge: 37, compound: { slopes: [[0, 0, 37], step([-1114.7, 90.5], [-1121.9, 77.6], [-1126, 86], 34), [0, 0, 34], step([-1123.8, 97], [-1110, 89.2], [-1122, 86], 25), [0, 0, 25]], groups: [[0, 1, 3], [2, 3], [4]], finish: 'gravel',
      caps: [[[-1132.6, 83.3], [-1125.4, 87.3], [-1127.6, 91.2], [-1134.8, 87.2], 40.3]].map(c => ({ ring: turned(c.slice(0, 4) as unknown as P[]), plane: [0, 0, c[4]] as unknown as RoofPlane, finish: 'white' as const })) } } };
    // (storeys are counted on the street wall, the one behind the terrace is drawn with its parapet)
    case ROSE_N: case ROSE_S: {
      const k = wallLine(r), yard = step(r[2], r[7], k(10, 5), h.seed === ROSE_S ? 29.2 : 27.6); // (of the wing at the back only the stair head rises to the roof)
      const south = h.seed === ROSE_S, [a, b] = south ? [r[6], r[3]] : [r[3], r[6]], low = south ? 29.2 : 27.6, off = (p: P, q: P, n: number): P => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l * n, (q[1] - p[1]) / l * n]; };
      const x = off(a, b, 2.7), z = off(r[3], r[4], 2.6), head: P[] = [a, [a[0] + x[0], a[1] + x[1]], [a[0] + x[0] + z[0], a[1] + x[1] + z[1]], [a[0] + z[0], a[1] + z[1]]];
      return { ...own, floors: 3, lidar: { eaves: 30.2, ridge: 33.3, compound: { slopes: [[0, 0, 33.25], step(k(0, 2.9), k(20, 2.9), k(10, 8), 30.2), yard, [0, 0, 30.2], [0, 0, low]], groups: [[0, 1, 2], [3, 2], [4]], finish: 'gravel', caps: [{ ring: turned(head), plane: [0, 0, 34.1], finish: 'gravel' }] } } };
    }
    case GABLE: return { ...own, floor: 20.9, floors: 2, lidar: roof(28.6, 32, [at(-1058.9, 165, 29.64, -.404, .226), at(-1064.1, 167.5, 30.85, .453, -.262)]) };
    case GLASS: return { ...own, floor: 20.8, floors: 1, lidar: roof(24.6, 24.6, [[0, 0, 24.6]], { finish: 'gravel' }) };
    case OCHRE: return { ...own, floor: 20.9, floors: 3, lidar: { ...h.lidar!, planes: undefined, compound: { slopes: h.lidar!.planes!, groups: [h.lidar!.planes!.map((_, i) => i)] } } };
    // Gutted in 2025, a new red mansard with four dormers by September 2026; the laser still has the old roof.
    case WORKS: {
      const c: P = [-1048, 189], e = (i: number, y: number, by: number) => rise(r[0], [r[i], r[(i + 1) % 8]], c, y, by);
      return { ...own, floor: 20.9, floors: 2, lidar: roof(29, 31.5, [e(0, 29, 2.3), e(0, 30.9, .12), e(6, 29.3, .5)], { finish: 'tile' }) };
    }
    case SHED: return { ...own, floor: 24.6, floors: 1, lidar: roof(26.3, 28.4, [at(-1054.9, 194.3, 27.37, -.208, .161)]) };
  }
  return h;
}
/** A point so far along the street wall and so far behind it. */
const wallLine = (r: readonly P[]) => { const [a, b] = r, l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l, s = (r[2][0] - a[0]) * z - (r[2][1] - a[1]) * x > 0 ? 1 : -1; return (u: number, v: number): P => [a[0] + x * u + s * z * v, a[1] + z * u - s * x * v]; };
const loggia = (u: number, half: number, y0: number, y1: number, colour: string): Hole => ({ u, half, y0, y1, pane: 'loggia', own: true, colour });
/** A shop front set back, its glass down to the threshold; `clear` takes the board off its foot. */
export const shopAt = (u: number, half: number, y0: number, y1: number, recess: number, colour: string): Hole => ({ ...pane(u, half, y0, y1), recess, colour });
export const clear = (kit: MeshKit, q: ReturnType<typeof wallOf>, o: Hole, y0: number) => {
  const d = o.recess!, l = o.u - o.half, r = o.u + o.half, t = o.half * .66; kit.material = 'glass'; q.block(l + .05, r - .05, y0 + .07, y0 + .57, -d + .055, -d + .065);
  kit.material = o.colour!; q.block(l, r, y0, y0 + .07, -d, -d + .1); for (const u of o.half > 1 ? [l, l + t, r - t, r] : [l, r]) q.block(Math.max(l, u - .05), Math.min(r, u + .05), y0, y0 + .6, -d + .05, -d + .1);
};
/** A rounded bush of eight sides. */
export const bush = (kit: MeshKit, x: number, z: number, y: number, r: number, high = r * 1.3, n = 8) => {
  kit.material = 'hedge'; const rings = [[.75, 0], [1, .4], [.8, .75], [.3, 1]] as const, at = (i: number, k: number) => { const a = 2 * Math.PI * i / n; return new Vector3(x + r * rings[k][0] * Math.cos(a), y + high * rings[k][1], z + r * rings[k][0] * Math.sin(a)); };
  for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) { const m = 2 * Math.PI * (i + .5) / n; kit.quad(at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1), new Vector3(Math.cos(m), .5 * k, Math.sin(m))); }
  for (let i = 1; i < n - 1; i += 2) kit.quad(at(0, 3), at(i, 3), at(i + 1, 3), at((i + 2) % n, 3), new Vector3(0, 1, 0));
};
const blank = (colour: string, top: number) => (h: House): Front => made({ length: long(h.outline!), floor: h.floor, tops: [top], holes: [], more: Object.fromEntries(h.outline!.map((_, i) => [i, []]).slice(1)), look: { wall: colour }, draw: () => {} });

/** White sports hall behind its railing: blind walls, one window by the corner, a joint over the lower storey. */
function hall(h: House): Front {
  const r = h.outline!, grey = { frame: 'limeGrey', grid: [2, 2] as const }, bare: Record<number, Hole[]> = {}; for (let i = 1; i < 12; i++) bare[i] = [];
  const E = long(r, 4);
  return made({ length: long(r), floor: h.floor, tops: [24.28, 28.3], holes: [], more: { ...bare, 4: [.4, .6, .8].map(t => w(E * t, .8, 21.7, 23, grey)), 10: [pane(11.6, 1.5, 20.8, 23.3)], 11: [w(3.4, .6, 25, 27.6, grey)] },
    look: { wall: 'white', band: 'limeGrey', wide: .04, frame: 'limeGrey' },
    draw: ({ kit, side, detail }) => {
      for (const i of [0, 1, 10, 11]) { const q = side(i); kit.material = 'limeGrey'; q.block(0, q.l, 24.26, 24.31, 0, .02); }
      // Joints of the sheeting, over both slopes
      const north = (x: number, z: number) => 28.61 + .044 * (x + 1044.2) + .081 * (z - 56.9), south = (x: number, z: number) => 28.79 - .049 * (x + 1041.5) - .085 * (z - 65.7), top = (x: number, z: number) => Math.min(north(x, z), south(x, z));
      if (detail < 2) { kit.material = 'limeDark'; for (const t of [.2, .4, .6, .8]) { const a: P = [-1056.5 + 22.6 * t, 59.6 - 12.2 * t], n = 8; for (let i = 0; i < n; i++) { const p = (k: number): P => [a[0] + 8.7 * k / n, a[1] + 16.4 * k / n], q = wallOf(kit, [p(i), p(i + 1), [-1100, 90]], 0), f = (j: number) => top(...p(j)), flip = Math.hypot(q.point(0)[0] - p(i)[0], q.point(0)[1] - p(i)[1]) > .01, [y0, y1] = flip ? [f(i + 1), f(i)] : [f(i), f(i + 1)]; poly(kit, q, [[0, y0], [q.l, y1], [q.l, y1 + .06], [0, y0 + .06]], -.12, .12); } } }
      const run: Run = { kit, detail, back: [-1050, 60] }; fenced(run, [-1088, 42], [-1056, 104], [20.2, 20.2], [21.05, 21.05], 1.15, 'limeGrey');
    } });
}

/** Flats faced with white stone: red loggias between broad pillars, balconies bent round the court, shops under them. */
function court(h: House): Front {
  const r = h.outline!, L = long(r), red = 'limeMadder', levels = [[25.85, 27.75], [28.7, 30.6], [31.5, 33.5]] as const, small = { frame: 'white', grid: [2, 1] as const };
  const bay = (u: number, half: number) => levels.map(([a, b]) => loggia(u, half, a, b, 'white')), e = [1, 2, 3, 4, 5, 6].map(i => long(r, i));
  const storeys = [25.2, 28.2, 31.05, 34], shops = [shopAt(2.5, 1.5, 20.9, 24.4, 1.2, 'limeDark'), shopAt(6.3, 1.7, 20.9, 24.4, 1.2, 'limeDark')], inner = { 2: shopAt(e[1] / 2, e[1] / 2 - .5, 20.9, 24.4, .9, 'limeDark'), 4: shopAt(e[3] / 2, e[3] / 2 - .4, 20.9, 24.4, .4, 'limeAsh'), 5: shopAt(e[4] / 2, e[4] / 2 - .3, 20.9, 24.4, .4, 'limeAsh') };
  const wide = { 4: levels.map(([a, b]) => shopAt(e[3] / 2, e[3] / 2 - .4, a, b, .3, 'limeAsh')), 5: levels.map(([a, b]) => shopAt(e[4] / 2, e[4] / 2 - .3, a, b, .3, 'limeAsh')) };
  /** Open right through: the front draws what is behind. */
  const open = (u: number, half: number, y0: number, y1: number): Hole => ({ u, half, y0, y1, pane: 'dark', own: true, through: true });
  const back = (i: number) => { const l = long(r, i) - (i === 12 ? 2.8 : 0), n = Math.floor(l / 3); return Array.from({ length: n }, (_, k) => l * (k + .5) / n).flatMap(u => levels.map(([a, b]) => w(u, .6, a + .4, b, small))); };
  return made({ length: L, floor: h.floor, tops: [25.2, 28.2, 31.05, 34],
    holes: [...shops, open(10.9, 2.2, 20.9, 24.4), ...bay(2.5, 1.6), ...[0, 1, 2].map(i => open(5.925, 1.175, storeys[i] + .01, i < 2 ? storeys[i + 1] - .01 : 33.5)), ...bay(11.3, 1.5)],
    more: {
      1: [open(1.8, 1.05, 20.9, 24.4), open(4.4, 1.05, 20.9, 24.4), ...bay(e[0] / 2, e[0] / 2 - .45)], 2: [inner[2], ...bay(e[1] / 2, e[1] / 2 - .35)],
      3: levels.flatMap(([a, b]) => [w(1.6, .4, a + .3, b - .3, small), w(3.8, .4, a + .3, b - .3, small)]),
      4: [inner[4], ...wide[4]], 5: [inner[5], ...wide[5]], 6: [], 7: [],
      ...Object.fromEntries([8, 9, 10, 11, 12].map(i => [i, back(i)])), 13: [], 14: [], 15: [],
    },
    look: { wall: 'white', band: 'limeAsh', wide: .04, frame: 'white', /** no glass from afar on the blind south wall */ stripTop: 26 },
    draw: ({ kit, f, side: plain, detail }) => {
      // (three walls turn their backs to the middle of this bent plan: each has its own point inside)
      const within: Record<number, P> = { 4: [-1136, 80], 6: [-1143, 74], 9: [-1142, 76] }, side = (i: number) => within[i] ? wallOf(kit, [r[i], r[i + 1], within[i]], 0) : plain(i);
      // Parapet, then the slabs that carry the balconies
      const walls = [f, ...[1, 2, 3, 4, 5, 6].map(i => side(i))]; kit.material = 'white'; for (const q of [f, side(1), side(15)]) q.slab(0, q.l, 33.9, 35, -.25, .02); for (const i of [2, 3, 4, 5, 6, 8, 9, 10, 11]) { const q = side(i); q.slab(0, q.l, 36.9, 37.3, -.25, .02); }
      // (to the south the upper storeys end over the low roof, and the parapets with them)
      const mid: P = [-1120, 87]; for (const [a, b, y0, y1] of [[[-1110.05, 89.2], [-1114.3, 91.63], 33.9, 35], [[-1114.3, 91.63], [-1123.7, 96.95], 36.9, 37.3], [[-1123.7, 96.95], [-1129, 87.8], 36.9, 37.3]] as [P, P, number, number][]) { const q = wallOf(kit, [a, b, mid], 0); q.slab(0, q.l, y0, y1, -.25, .02); }
      for (const q of walls) { kit.material = 'limeAsh'; q.block(0, q.l, 24.66, 24.7, .01, .03); q.block(0, q.l, 25.7, 25.74, .01, .03); }
      // The tall slot beside the first loggias: open, red inside, a white sill and rails at its foot
      kit.material = 'white'; f.slab(4.75, 7.1, 24.8, 25.85, -1.6, 0); f.slab(4.75, 7.1, 33.5, 34, -1.6, 0); kit.material = red; f.slab(4.7, 7.15, 25.85, 33.5, -1.68, -1.6); for (const u of [4.68, 7.1]) f.slab(u, u + .07, 25.85, 33.5, -1.6, -.03); kit.material = 'iron'; rails(f, 4.75, 7.1, 25.85, 26.8, -.05, detail, .5);
      // Red wall at the back of every loggia, a broad window in it
      const deep = (q: typeof f, a: number, b: number) => { kit.material = red; for (const [i, [, y1]] of levels.entries()) { const y = storeys[i] + .02, l = a + (b - a) * .3, r = b - (b - a) * .12; for (const [p, o, y0, yt] of [[a, l, y, y1], [r, b, y, y1], [l, r, y1 - .3, y1]]) q.block(p, o, y0, yt, -1.14, -1.03); } };
      deep(f, .9, 4.1); deep(f, 9.8, 12.8); deep(side(1), .45, e[0] - .45); deep(side(2), .35, e[1] - .35);
      const guard = (q: typeof f, a: number, b: number) => { for (const [y] of levels) { kit.material = 'white'; q.block(a, b, y - .05, y + .45, .01, .05); kit.material = 'iron'; rails(q, a, b, y + .45, y + .95, .03, detail, .6); } };
      guard(f, .9, 4.1); guard(f, 9.8, 12.8);
      // Round the court the balconies run in smooth bows: hollow at the first corner, full at the second
      const bow = (a: P, v: P, b: P, by: number) => {
        const m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = Math.hypot(m[0] - v[0], m[1] - v[1]), s = by < 0 ? -1 : 1, n: P = [(m[0] - v[0]) / d * s, (m[1] - v[1]) / d * s], top: P = by < 0 ? [2 * (v[0] + n[0] * -by) - m[0], 2 * (v[1] + n[1] * -by) - m[1]] : [v[0] + n[0] * by, v[1] + n[1] * by];
        const at = (t: number): P => [0, 1].map(j => (1 - t) ** 2 * a[j] + 2 * t * (1 - t) * top[j] + t * t * b[j]) as unknown as P, parts = detail > 1 ? 4 : 12;
        for (let i = 0; i < parts; i++) { const q = wallOf(kit, [at(i / parts), at((i + 1) / parts), mid], 0); for (const y of storeys.slice(0, 3)) { kit.material = 'white'; q.slab(-.01, q.l + .01, y - .25, y + 1.1, -.12, 0); q.slab(-.01, q.l + .01, y - .25, y, -1.2, -.1); kit.material = 'iron'; rails(q, 0, q.l, y + 1.1, y + 1.55, -.06, detail, .5); } }
      };
      bow(side(1).point(.45, .06), r[2], side(2).point(e[1] - .35, .06), .1); bow(side(4).point(.3, .06), r[5], side(5).point(e[4] - .2, .06), -.45);
      // Shops behind white piers; the corner is an open hall with glass on one side and a door at its back
      for (const o of shops) clear(kit, f, o, 20.9); for (const i of [2, 4, 5] as const) clear(kit, side(i), inner[i], 20.9); for (const i of [4, 5] as const) for (const [n, o] of wide[i].entries()) clear(kit, side(i), o, levels[n][0]);
      const D = 5.5; kit.material = 'limeAsh'; f.slab(8.6, L - .05, 20.7, 20.92, -D, -.02); kit.material = 'white'; f.slab(8.6, L - .05, 24.4, 24.65, -D, -.02); f.slab(8.55, L - .1, 20.9, 24.4, -D - .1, -D); f.slab(8.55, 8.68, 20.9, 24.4, -.5, -.02); f.slab(8.55, 8.68, 20.9, 24.4, -D, -D + .5); f.slab(13.1, 13.5, 20.9, 24.4, -.6, -.02); f.slab(13.5, L - .1, 20.9, 24.4, -.6, -.5); for (const [a, b] of [[.1, .75], [2.85, 3.35], [5.45, 5.65]]) side(1).slab(a, b, 20.9, 24.4, -.35, -.02);
      kit.material = 'glass'; f.slab(8.58, 8.62, 20.9, 24.4, -D + .5, -.5); kit.material = 'limeDark'; for (let i = 0; i < 4; i++) f.slab(8.6, 8.68, 20.9, 24.4, -.55 - 1.45 * i, -.5 - 1.45 * i); f.slab(8.6, 8.68, 20.9, 21, -D + .5, -.5); f.slab(10.4, 11.5, 20.92, 23.1, -D, -D + .04); kit.material = 'glass'; f.slab(10.52, 11.38, 21.1, 23, -D + .04, -D + .05);
      if (detail < 1) { kit.material = 'limeAsh'; for (let y = 21.5; y < 24.6; y += .6) for (const u of [.02, 4.15, 8.05, 12.2]) f.block(u, u + (u < 1 ? .9 : .5), y, y + .02, .01, .02); }
      // Terrace wall south of the flats with the steps up to the slope, two more walls above it, rails on all three, bushes between them
      const run: Run = { kit, detail, back: [-1120, 100] }, a: P = [-1109, 91], b: P = [-1106.2, 103.5]; fenced(run, a, b, [20.3, 20.3], [25.1, 25.1], .9, 'white', 'limeAsh', 'limeGrey');
      const up: Run = { kit, detail, back: [-1140, 110] }; fenced(up, [-1122.4, 99.6], [-1117.6, 110.5], [24, 25], [28.2, 30.4], .9, 'white', 'limeAsh', 'limeGrey'); wall({ ...up, back: [-1115, 130] }, [-1117.6, 110.5], [-1111.8, 112.2], [24.6, 24.6], [30.4, 28.4], 'white'); fenced(up, [-1130.6, 103.6], [-1126.5, 116.5], [29, 30.5], [34.9, 37.6], .9, 'white', 'limeAsh', 'limeGrey');
      if (detail < 2) for (const [x, z, y, s] of [[-1111.5, 96.5, 22.1, .9], [-1113.5, 99.3, 23.3, 1.1], [-1111, 102.5, 24, .8], [-1114.6, 104.2, 25.4, 1.2], [-1112, 107.6, 25.1, 1], [-1123.5, 105, 27.9, 1.1], [-1124.8, 108.6, 30, 1.3], [-1121.3, 110.2, 29.3, .9], [-1127, 106.6, 30.5, .9]]) bush(kit, x, z, y, s);
      const q = wallOf(kit, [a, b, run.back], 0), flip = Math.hypot(q.point(0)[0] - a[0], q.point(0)[1] - a[1]) > .01, n = 20; kit.material = 'limeAsh';
      for (let i = 0; i < n; i++) { const u = 3.5 + 8.5 * i / n, v = u + 8.5 / n; q.slab(flip ? q.l - v : u, flip ? q.l - u : v, 20.3, 20.95 + .18 * i, .12, 1.5); }
    } });
}

/** Rose render over a storey of pale tiles: long windows with half-drawn shutters, shops at one end, the garage at the other. `turn` puts the garage at the left. */
const rose = (turn: boolean) => (h: House): Front => {
  const r = h.outline!, L = long(r), x = (u: number) => turn ? L - u : u, cream = { frame: 'limeCream', rollerFinish: 'limeCream', grid: [3, 1] as const };
  const span = (a: number, b: number) => [x((a + b) / 2), (b - a) / 2] as const, strip = (a: number, b: number, y0: number, y1: number, drop = .5) => roll(...span(a, b), y0, y1, drop, cream);
  const shops = ([[1.25, 3.45], [4.4, 8.35], [9.3, 11.2]] as const).map(([a, b]) => shopAt(...span(a, b), 21, 23.9, .12, 'limeCream'));
  const back = (i: number) => { const l = long(r, i); return l < 4 ? [] : [l * .3, l * .7].flatMap(u => [w(u, .6, 25.6, 26.9, cream), w(u, .6, 28.6, 29.9, cream)]); };
  return made({ length: L, floor: h.floor, tops: [24, 27.7, 30.2],
    holes: [...shops, door(...span(12.45, 13.35), 21, 23.9, 'limeDark'), strip(14.75, 17.6, 22.85, 23.9, .9),
      w(...span(1.35, 3.45), 25.9, 26.9, cream), strip(4.4, 8.3, 25.9, 26.9), strip(9.25, 11.25, 25.9, 26.9), strip(14.8, 17.65, 25.9, 26.9), w(...span(1.35, 3.45), 28.65, 29.7, cream), strip(4.4, 8.35, 28.65, 29.7), strip(9.25, 11.25, 28.65, 29.7), strip(14.8, 17.7, 28.65, 29.7)],
    more: Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map(i => [i, i === (turn ? 7 : 1) ? [] : back(i)])),
    look: { wall: 'limeMadder', band: 'limeCream', wide: .05, frame: 'limeCream' },
    draw: ({ kit, f, side, detail }) => {
      const pale = (a: number, b: number, y0: number, y1: number) => { const [u, k] = span(a, b); f.block(u - k, u + k, y0, y1, 0, .03); }; kit.material = 'limeCream';
      let at = 0; for (const [a, b, y] of [[1.25, 3.45, 21], [4.4, 8.35, 21], [9.3, 11.2, 21], [12.45, 13.35, 21], [14.75, 17.6, 22.85], [18.6, 20.95, 20.4]]) { pale(at, a, 20.4, 23.97); if (y > 21.1) pale(a, b, 20.4, y); at = b; } pale(at, L, 20.4, 23.97); pale(0, L, 23.9, 24);
      for (const o of shops) clear(kit, f, o, 21);
      kit.material = 'limeSmoke'; { const [u, k] = span(18.6, 20.95); f.block(u - k, u + k, 20.5, 23.9, .01, .04); if (detail < 1) { kit.material = 'limeGrey'; for (let y = 21; y < 23.8; y += .45) f.block(u - k, u + k, y, y + .03, .04, .05); } }
      if (detail < 1) { kit.material = 'limeAsh'; for (const y of [21.6, 22.35, 23.1]) for (const [a, b] of [[0, 1.2], [3.5, 4.35], [8.4, 9.25], [11.25, 12.4], [13.4, 14.7], [17.7, 18.5]]) { const [u, k] = span(a, b); f.block(u - k, u + k, y, y + .02, .03, .035); } }
      // Parapets: of the terrace on the street, of the storey behind it
      kit.material = 'limeMadder'; f.slab(0, L, 30.1, 31.3, -.2, 0); kit.material = 'limeGrey'; f.slab(0, L, 31.3, 31.37, -.24, .05); for (const i of [1, 2, 3, 4, 5, 6, 7]) { const q = side(i), street = i === 1 || i === 7; if (i === (turn ? 7 : 1) || i === 3 || i === 4 || i === 5 || q.l < 5) continue; const u0 = i === 7 ? 0 : street ? 3 : 0, u1 = i === 7 ? q.l - 3 : q.l; kit.material = 'limeMadder'; q.slab(u0, u1, 33.2, 34.05, -.2, .01); kit.material = 'limeGrey'; q.slab(u0, u1, 34.05, 34.12, -.24, .05); }
      kit.material = 'limeMadder'; f.slab(0, L, 33.2, 34.05, -3.1, -2.9); kit.material = 'limeGrey'; for (const u of [x(.12), x(11.85)]) f.slab(u - .05, u + .05, 20.6, 31.1, .03, .13);
    } });
};

/** Old cream house with its gable to the yard: three arched windows, a tiled slope, the low yard building and gates at its foot. */
function gable(h: House): Front {
  const r = h.outline!, L = long(r), old = { frame: 'white', grid: [2, 3] as const };
  return made({ length: L, floor: h.floor, tops: [25.3, 28.7],
    holes: [w(2.8, .42, 26.5, 28.1, { ...old, rise: .22 }), { ...w(6.1, .45, 25.45, 28.1, { ...old, rise: .22 }), balcony: 'iron' } as Hole, w(9.3, .42, 26.5, 28.1, { ...old, rise: .22 })],
    more: { 1: [w(2.2, .47, 26.1, 27.75, old), door(4.65, .45, 25.3, 27.75, 'oxblood'), w(7.4, .5, 26.1, 27.75, old)], 2: [3, 7, 10].map(u => w(u, .42, 26.3, 27.8, old)), 3: [] },
    look: { wall: 'limeFaint', band: 'limeAsh', wide: .14, frame: 'white' },
    draw: ({ kit, side, detail }) => {
      const g = side(1); kit.material = 'limeAsh'; for (const [a, b, c, e] of [[1.95, 3.95, 28.2, 28.26], [1.95, 3.95, 29.94, 30], [1.95, 2.01, 28.2, 30], [3.89, 3.95, 28.2, 30]]) g.block(a, b, c, e, 0, .03);
      kit.material = 'limeAsh'; poly(kit, g, oval(4.85, 30.5, .32, .32), 0, .03); kit.material = 'glass'; poly(kit, g, oval(4.85, 30.5, .22, .22), .03, .05);
      // The low building of the yard along the gable, its door, the iron gate, the white fence up to the rose block
      const q = wallOf(kit, [[-1063.4, 154.4], [-1071.1, 158.5], [-1060, 165]], 0), back = wallOf(kit, [[-1060.85, 158.7], [-1069.9, 163.5], [-1055, 150]], 0); void back;
      const near = Math.hypot(q.point(0)[0] + 1063.4, q.point(0)[1] - 154.4) < .1, u = (v: number) => near ? v : q.l - v, box = (a: number, b: number, y0: number, y1: number, d0: number, d1: number) => q.slab(Math.min(u(a), u(b)), Math.max(u(a), u(b)), y0, y1, d0, d1);
      kit.material = 'limeFaint'; box(3.3, 8.7, 20.3, 23.95, -4.9, -1); kit.material = 'tile'; box(3.15, 8.75, 23.95, 24.12, -4.95, -.8);
      const run: Run = { kit, detail, back: [-1064, 165] }, s: P = [-1060.85, 158.7], c: P = [-1063.4, 154.4], n: P = [-1069.3, 156.2], on = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      wall(run, s, c, [20.4, 20.4], [24.15, 24.15], 'limeFaint', 'tile'); wall(run, c, on(c, n, .17), [20.4, 20.4], [24.15, 24.15], 'limeFaint', 'tile');
      const e = wallOf(kit, [s, c, run.back], 0), m = near ? e.l / 2 : e.l / 2; kit.material = 'limeAsh'; e.block(m - .6, m + .6, 20.6, 23.65, .12, .17); kit.material = 'oxblood'; e.block(m - .45, m + .45, 20.6, 23.5, .17, .2);
      leaves(run, on(c, n, .19), on(c, n, .47), 20.8, 23.6, 21.9, 'iron'); post(run, on(c, n, .52), 20.4, 24.75, 'limeFaint', .28); wall(run, on(c, n, .56), on(c, n, .99), [20.5, 20.5], [24.5, 24.5], 'white', 'limeGrey');
    } });
}

/** Steel footbridge over the avenue (ticket 1238), drawn with the glass room beside its stairs: two ribbed girders, slightly arched, on a column at each kerb; stairs of two flights along both pavements. */
const crossing = (kit: MeshKit, detail: number) => {
  const A: P = [-1049.7, 160.3], B: P = [-1029.4, 148.8], q = wallOf(kit, [A, B, [-1060, 130]], 0), rise = (u: number) => .3 * (1 - (2 * u / q.l - 1) ** 2), n = 12, half = .85;
  const beam = (w: typeof q, a: number, b: number, lo: (u: number) => number, hi: (u: number) => number, d0: number, d1: number) => poly(kit, w, [[a, lo(a)], [b, lo(b)], [b, hi(b)], [a, hi(a)]], d0, d1);
  for (let i = 0; i < n; i++) {
    const a = q.l * i / n, b = q.l * (i + 1) / n; kit.material = 'limeSmoke';
    for (const d of [-half, half]) { beam(q, a, b, u => 27.15 + rise(u), u => 28.6 + rise(u), d - .03, d + .03); beam(q, a, b, u => 28.6 + rise(u), u => 28.7 + rise(u), d - .1, d + .1); beam(q, a, b, u => 27.1 + rise(u), u => 27.2 + rise(u), d - .1, d + .1); }
    kit.material = 'limeDark'; beam(q, a, b, u => 27.35 + rise(u), u => 27.5 + rise(u), -half, half);
    if (detail < 2) { const y = rise(a); for (const d of [-half, half]) { const s = Math.sign(d); q.slab(Math.max(0, a - .05), a + .05, 27.2 + y, 28.6 + y, Math.min(d, d + s * .14), Math.max(d, d + s * .14)); } q.slab(Math.max(0, a - .06), a + .06, 27 + y, 27.2 + y, -half - .3, half + .3); }
  }
  for (const [foot, sign] of [[A, 1], [B, -1]] as const) {
    // A round column with its crosshead and the landing behind the girders
    const c: P = [foot[0] + .9 * sign * (B[0] - A[0]) / q.l, foot[1] + .9 * sign * (B[1] - A[1]) / q.l]; kit.material = 'limeSmoke'; round(kit, c[0], c[1], [[.27, 20.3], [.27, 26.8]], detail > 1 ? 6 : 10);
    const x = wallOf(kit, [A, B, [-1060, 130]], 0), at = Math.hypot(x.point(0)[0] - foot[0], x.point(0)[1] - foot[1]) < .1 ? .9 : q.l - .9; x.slab(at - .25, at + .25, 26.7, 27.12, -1.25, 1.25);
    // The stairs run off south along the pavement: two flights of eighteen steps with a landing on a post
    const top: P = [foot[0] - sign * .75, foot[1] + sign * .45], end: P = [top[0] + 6.25, top[1] + 11.45], w = wallOf(kit, [top, end, [top[0] - 20, top[1] + 10]], 0), back = Math.hypot(w.point(0)[0] - top[0], w.point(0)[1] - top[1]) > .1, U = (u: number) => back ? w.l - u : u;
    const span = (a: number, b: number): [number, number] => [Math.min(U(a), U(b)), Math.max(U(a), U(b))], F = (w.l - 2.4) / 2, H = 6.5 / 2, y = (u: number) => u < 1.2 ? 27.5 : u < 1.2 + F ? 27.5 - H * (u - 1.2) / F : u < 2.4 + F ? 27.5 - H : 27.5 - H - H * (u - 2.4 - F) / F;
    const slope = (a: number, b: number, lo: number, hi: number, d0: number, d1: number) => { const [s, e] = span(a, b), v = (p: number) => y(back ? w.l - p : p); beam(w, s, e, p => v(p) + lo, p => v(p) + hi, d0, d1); };
    const parts = [[0, 1.2], [1.2, 1.2 + F], [1.2 + F, 2.4 + F], [2.4 + F, w.l]] as const;
    for (const [i, [a, b]] of parts.entries()) {
      kit.material = 'limeDark'; for (const d of [-.8, .8]) slope(a, b, -.28, .04, d - .04, d + .04);
      if (i % 2) { const k = 18; for (let j = 0; j < k; j++) { const [s, e] = span(a + (b - a) * j / k, a + (b - a) * (j + 1) / k), t = y(a + (b - a) * (j + 1) / k); w.slab(s, e + .03, t - .04, t, -.78, .78); } } else { const [s, e] = span(a, b); w.slab(s, e, y(a) - .12, y(a), -.78, .78); }
      if (detail > 1) continue; kit.material = 'limeSmoke';
      for (const d of [-.8, .8]) { slope(a, b, 1, 1.06, d - .03, d + .03); if (detail < 1) { slope(a, b, .5, .53, d - .015, d + .015); const k = Math.max(1, Math.round((b - a) / .45)); for (let j = 0; j <= k; j++) { const p = Math.min(w.l - .03, Math.max(.03, U(a + (b - a) * j / k))), t = y(back ? w.l - p : p); w.slab(p - .02, p + .02, t, t + 1, d - .02, d + .02); } } }
    }
    const m = w.point(U(1.8 + F), 0); kit.material = 'limeSmoke'; round(kit, m[0], m[1], [[.2, 20.3], [.2, 27.5 - H - .25]], detail > 1 ? 6 : 10); { const [s, e] = span(1.4 + F, 2.2 + F); w.slab(s, e, 27.5 - H - .3, 27.5 - H - .12, -.8, .8); }
  }
};

/** Glass dining room before the old house: a dark fascia on thin posts, planters along its foot. */
function glass(h: House): Front {
  const r = h.outline!, L = long(r), E = long(r, 1), S = long(r, 3);
  const run = (l: number) => Array.from({ length: Math.round(l / 1.8) }, (_, i, all = Math.round(l / 1.8)) => pane(.35 + (l - .7) * (i + .5) / all, (l - .7) / all / 2 - .05, 20.95, 24));
  return made({ length: L, floor: h.floor, tops: [24.6], holes: run(L), more: { 1: run(E).slice(0, -1), 2: [], 3: run(S) }, look: { wall: 'limeDark', band: 'limeDark', wide: .02, frame: 'limeDark' },
    draw: ({ kit, f, side, detail }) => {
      crossing(kit, detail);
      kit.material = 'limeDark'; for (const q of [f, side(1), side(3)]) q.slab(-.15, q.l + .15, 24.05, 24.85, -.1, .25);
      for (const [q, a, b] of [[f, .3, L / 2 - .5], [f, L / 2 + .5, L - .2], [side(1), .3, E - .3]] as const) { kit.material = 'timberDark'; q.slab(a, b, 20.6, 21.2, .7, 1.3); const n = Math.round((b - a) / (detail > 1 ? 1.2 : .6)); for (let i = 0; i < n; i++) { const [x, z] = q.point(a + (b - a) * (i + .5) / n, 1); bush(kit, x, z, 21.15, .36, .62 + .16 * Math.sin(i * 2.3), detail > 1 ? 4 : 6); } }
    } });
}

/** Ochre house of three storeys: a balcony in the middle of both upper floors, windows on broad sills beside it. */
function ochre(h: House): Front {
  const r = h.outline!, L = long(r), old = { frame: 'white', grid: [2, 2] as const }, rail = (u: number, y0: number, y1: number): Hole => ({ ...w(u, .6, y0, y1, { frame: 'white', grid: [2, 3] }), balcony: 'iron' } as Hole);
  const shops = [2.2, 9.75].map(u => shopAt(u, .95, 22.35, 24.1, .15, 'timberDark'));
  return made({ length: L, floor: h.floor, tops: [24.7, 27.75, 30.66],
    holes: [...shops, door(5.75, 1.25, 20.95, 24, 'limeDark', { own: true, blind: true }), w(2.3, .65, 25.8, 27.1, old), rail(5.85, 24.85, 27.1), w(9.65, .65, 25.8, 27.1, old), w(2.3, .65, 28.7, 29.95, old), rail(5.85, 27.9, 29.95), w(9.65, .65, 28.7, 29.95, old)],
    more: { 1: [], 2: [2.6, 6, 9.6].flatMap(u => [w(u, .5, 25.8, 27.1, old), w(u, .5, 28.7, 29.95, old)]), 3: [] },
    look: { wall: 'ochre', band: 'limeAsh', wide: .1, frame: 'white' },
    draw: ({ kit, f, side }) => {
      const e = Math.min(...(h.lidar?.compound?.slopes ?? []).map(p => p[2]), 31.4); // the eave of the laser, at the first corner
      kit.material = 'limeAsh'; f.slab(-.05, L + .05, e - .32, e - .14, -.1, .22); f.slab(-.05, L + .05, e - .14, e + .02, -.1, .34); for (const q of [side(1), side(3)]) q.slab(0, 1.2, e - .32, e - .14, -.1, .1);
      for (const u of [2.3, 9.65]) for (const y of [25.8, 28.7]) f.slab(u - 1.05, u + 1.05, y - .3, y - .1, 0, .32);
      // The shop windows below stand in stone
      for (const o of shops) { clear(kit, f, o, 22.35); kit.material = 'limeAsh'; const a = o.u - .95, b = o.u + .95; f.block(a - .2, b + .2, 24.1, 24.32, 0, .05); f.block(a - .2, b + .2, 22.13, 22.35, 0, .08); f.block(a - .2, a, 22.35, 24.1, 0, .05); f.block(b, b + .2, 22.35, 24.1, 0, .05); }
      f.block(.02, .3, 20.6, 31.2, 0, .04); f.block(L - .3, L - .02, 20.6, 31.2, 0, .04);
    } });
}

/** House in works: the four windows in stone of the green front of 2025, the red mansard of 2026, the white stair block against its neighbour. */
function works(h: House): Front {
  const r = h.outline!, L = long(r), x = (u: number) => L - u, sash = { frame: 'white', grid: [2, 3] as const };
  return made({ length: L, floor: h.floor, tops: [25.2, 29],
    holes: [w(x(14.05), .5, 22.6, 24.5, sash), door(x(11.8), .55, 20.95, 24.5, 'limeDark'), w(x(8.1), .5, 22.6, 24.5, sash), door(x(5.7), .5, 20.95, 24.5, 'limeDark'), ...[14.05, 11.8, 8.05, 5.7].map(u => w(x(u), .52, 26.35, 28.05, sash))],
    more: Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map(i => [i, i === 2 ? [w(3, .5, 26.3, 27.8, sash)] : []])),
    look: { wall: 'white', band: 'limeAsh', wide: .16, frame: 'white' },
    draw: ({ kit, f, detail }) => {
      kit.material = 'limeAsh'; f.slab(0, L - 2.6, 28.86, 29.04, -.05, .2); for (const u of [13.7, 11.1, 7.2, 4.75]) dormer(kit, f, x(u), .72, 29.12, 31, -.1, detail, { wall: 'limeGrey', frame: 'limeSmoke', peak: 0, tile: 'limeGrey', deep: 2.6 });
      kit.material = 'white'; f.slab(L - 2.6, L, 28.9, 30.95, -8, 0);
    } });
}

const make: Record<number, (h: House) => Front> = { [HUT]: blank('white', 23.6), [HALL]: hall, [COURT]: court, [ROSE_N]: rose(true), [ROSE_S]: rose(false), [GABLE]: gable, [GLASS]: glass, [OCHRE]: ochre, [WORKS]: works, [SHED]: blank('limeFaint', 26.5) };
export function guarda571(h: House, look: Look): Look {
  if (!make[h.seed] || !done(h) || h.front) return look;
  return { ...dress(h, look, make[h.seed](h)), seam: undefined, parapet: undefined };
}
