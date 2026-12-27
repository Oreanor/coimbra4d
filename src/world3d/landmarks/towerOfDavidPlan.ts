import { boundsOf, groundOn, type P2 } from './fortPlan.ts';
import { MOUNT_HEADING, mountPlace } from './jerusalemMountPlan.ts';
import type { Opening } from './parts.ts';
import type { Landmark, LandmarkSolid } from './registry.ts';

// The Citadel by the Jaffa Gate: towers and ranges round a court, on the lines of the map. Everything is written in
// the plan of the Mount (jerusalemMountPlan: x east, z south, metres) and moved to the model's middle in the court; heights are over the ground before the gatehouse (seat).
// Rings run round so that the outside is on the right hand: the south side eastwards, the east side northwards.

export const CITADEL_ZERO: P2 = [-712, 92];
const r2 = (v: number) => Math.round(v * 100) / 100;
/** One tower or range. `look`, a letter for each side (from corner i to the next): o looks out (battlements), c looks
 *  into the court, - leans on a neighbour. `slope`: how far each side's sloping foot stands out, and up to what height. */
export type Block = { id: string; ring: P2[]; h: number; foot: number; look: string; slope?: { out: number[]; up: number }; mouth?: { side: number; way: Opening } };
/** The passage of the gate: in from the south of the gatehouse, then to the left into the court. In the gatehouse's own
 *  measure (u along its south front from the left corner, v into it). */
export const PASSAGE = { u0: 4.6, u1: 9.6, v0: 6.9, v1: 11.9, end: -14.4, ceil: 5.4, lip: 1.2 } as const;
const G0: P2 = [-680.4, 78.6], E1: P2 = [0.9827, -0.1851], E2: P2 = [-0.1851, -0.9827];
export const inGate = (u: number, v: number): P2 => [r2(G0[0] + E1[0] * u + E2[0] * v), r2(G0[1] + E1[1] * u + E2[1] * v)];
const WAY = { half: 2.1, y0: -4, spring: 2.9, rise: 1.95 };
const P = PASSAGE;
/** Along the west front of the south-west bastion (a) and into it (b). */
export const inBastion = (a: number, b: number): P2 => [r2(-759.4 - 0.25 * a + 0.968 * b), r2(110.8 + 0.968 * a + 0.25 * b)];

export const BLOCKS: readonly Block[] = [
  // the great north-east tower on its Herodian foot, "Tower of David"
  { id: 'david', ring: [[-703.8, 64.1], [-684.3, 59.4], [-688, 42.4], [-707.5, 47.1]], h: 20.5, foot: -5, look: 'oooo', slope: { out: [0, 2.6, 1.3, 0], up: 3.4 } },
  { id: 'north', ring: [[-726.9, 70.5], [-708.3, 58.3], [-705.1, 58.3], [-707.5, 47.1], [-727.6, 52.1], [-722.5, 58.3], [-734.5, 69.4], [-731.7, 74.2]], h: 9.6, foot: -7, look: 'cc-o---c' },
  { id: 'north_west', ring: [[-737.5, 44.1], [-748, 55.1], [-734.5, 69.4], [-722.5, 58.3], [-727.6, 52.1]], h: 14.5, foot: -8, look: 'ooooo', slope: { out: [0.7, 3, 0, 0, 0], up: 3 } },
  { id: 'west', ring: [[-734.5, 69.4], [-749.2, 113.4], [-745.2, 111.5], [-744, 106], [-731.7, 74.2]], h: 7.6, foot: -10, look: 'o-cc-', slope: { out: [2.4, 0, 0, 0, 0], up: -1 } },
  { id: 'south_west', ring: [[-759.4, 110.8], [-766.6, 138.7], [-751.2, 144.7], [-746, 151.9], [-738.5, 141.9], [-735.4, 134.1], [-739.2, 126.9], [-748.3, 121.7], [-745.8, 113.5], [-749.2, 113.4]], h: 9, foot: -14, look: 'ooooo-cc-o', slope: { out: [2.6, 2.6, 0, 0, 0, 0, 0, 0, 0, 0], up: -2 } },
  { id: 'south', ring: [[-735.4, 134.1], [-720.4, 140.1], [-722, 134.8], [-739.2, 126.9]], h: 8.2, foot: -8, look: 'o-c-' },
  { id: 'south_east', ring: [[-720.4, 140.1], [-714.5, 134.5], [-707, 128.5], [-702.8, 122.1], [-699.7, 109.2], [-703, 104], [-709.2, 119.2], [-722, 134.8]], h: 10.6, foot: -6, look: 'oooo-cc-' },
  { id: 'east_tower', ring: [[-699.7, 109.2], [-688.8, 111.2], [-685.4, 100.6], [-684, 94], [-698.9, 94], [-703, 104]], h: 14.6, foot: -4, look: 'oooooo', slope: { out: [0, 1.6, 1.6, 0, 0, 0], up: 3 } },
  { id: 'east', ring: [[-684, 94], G0, inGate(0, P.v0), inGate(P.end, P.v0), [-694.5, 77.4], [-693.9, 81], [-696.3, 87.6], [-698.9, 94]], h: 9.8, foot: -5, look: 'o--cccc-' },
  { id: 'inner', ring: [inGate(P.end, P.v1), inGate(0, P.v1), [-684.3, 59.4], [-700.5, 63.3]], h: 9.8, foot: -5, look: '---c' },
  { id: 'gatehouse', ring: [G0, [-666.6, 76], [-666.1, 69.3], [-669.3, 57.6], [-679.8, 60.5], [-683.9, 59.6]], h: 12.6, foot: -4, look: 'oooooo', mouth: { side: 0, way: { u: (P.u0 + P.u1) / 2 - 7.02, ...WAY } } },
];
/** The room over the end of the passage, with the arch into the court. */
export const OVER_PASSAGE = { ring: [inGate(P.end, P.v0), inGate(0, P.v0), inGate(0, P.v1), inGate(P.end, P.v1)] as P2[], h: 9.8, way: { u: 0, ...WAY } };
/** The outer gate at the street end of the bridge over the moat, and the bridge's walls. */
export const OUTER_GATE = { x: -657.3, z: 89.5, nx: 0.995, nz: -0.1, half: 4.2, deep: 2.4, h: 6.8, way: { u: 0, half: 2.2, y0: -4, spring: 3, rise: 2 } } as const;
export const BRIDGE_WALLS: readonly P2[][] = [[[-659.3, 87], [-666.4, 86.2]], [[-658.9, 92.4], [-670, 91.6], [-683.4, 91.4]]];
/** The minaret of the mosque in the south-west bastion: a square foot, a round shaft, one gallery. */
export const MINARET = { at: inBastion(22, 5.4), foot: 3, y0: 8.4, base: 15, r: 2.15, gallery: 26.4, drum: 30.5, dome: 32.7, top: 35 } as const;
/** The hall beside it, standing over the bastion's walk, with a low dome. */
export const HALL = { ring: [inBastion(6, 14), inBastion(6, 4), inBastion(17, 4), inBastion(17, 14)] as P2[], h: 12.4, y0: 8.4, dome: inBastion(11.5, 9), r: 3 } as const;
/** Low walls on the falling ground, [x, z, ground over the zero]: the edge of the moat on the street's side, the terrace over the road in the west. */
export const EDGES: readonly { line: readonly [number, number, number][]; h: number; t: number; foot: number }[] = [
  { line: [[-688, 42.4, 0.14], [-678, 38.9, 0.44], [-672.2, 40.9, 0.25], [-672, 45.3, 0.18], [-664.8, 44.5, 0.02], [-662.35, 55.1, -0.28], [-659.9, 65.7, -0.07], [-658.05, 72.5, 0.13], [-656.2, 79.3, 0.26], [-656.9, 86.7, 0.4]], h: 1.15, t: 0.6, foot: -3 },
  { line: [[-656.7, 92.3, 0.58], [-659.23, 100.33, 0.71], [-661.77, 108.37, 0.83], [-664.3, 116.4, 0.84], [-672.15, 120.05, 0.41], [-680, 123.7, 0.03], [-687.85, 127.35, -0.33], [-695.7, 131, -0.74], [-699.8, 137.67, -1.15], [-703.9, 144.33, -1.62], [-708, 151, -2.04], [-716, 149.87, -3.18], [-724, 148.73, -4.14], [-732, 147.6, -5.12], [-743.5, 150.5, -6.89]], h: 1.15, t: 0.6, foot: -3 },
  { line: [[-754.3, 58, -4.9], [-756.64, 66.14, -5.77], [-758.98, 74.28, -6.49], [-761.32, 82.42, -7.19], [-763.66, 90.56, -7.9], [-766, 98.7, -8.7], [-769.9, 105.4, -9.58], [-773.8, 112.1, -10.38], [-775.87, 121.9, -10.96], [-777.93, 131.7, -11.72], [-780, 141.5, -12.44], [-773, 143.75, -11.26], [-766, 146, -10.08]], h: 1, t: 0.7, foot: -3.5 },
];
/** The ground about the Citadel over the zero, as it lies in the game. */
export const citadelGround = groundOn({ x0: -786, z0: 30, step: 12, nx: 12, heights: [-6.36, -4.88, -3.67, -2.46, -1.45, -0.76, -0.06, 0.15, 0.41, 0.67, -0.03, -0.47, -7.28, -5.84, -4.62, -3.33, -2.36, -1.6, -0.64, -0.22, 0.11, 0.41, 0.06, -0.31, -8.17, -6.76, -5.46, -4.15, -3.28, -2.19, -1.13, -0.8, -0.24, 0.14, -0.16, -0.32, -9.08, -7.66, -6.34, -4.91, -3.77, -2.65, -1.68, -1.01, -0.33, -0.13, -0.11, -0.01, -9.96, -8.6, -7.06, -5.57, -4.44, -3.18, -2.07, -1.33, -0.53, -0.05, 0.13, 0.3, -10.81, -9.22, -7.65, -6.23, -4.87, -3.5, -2.5, -1.56, -0.51, -0.18, 0.1, 0.55, -11.55, -9.96, -8.25, -6.61, -5.23, -3.83, -2.62, -1.54, -0.49, -0.06, 0.46, 0.75, -12.3, -10.46, -8.57, -7.02, -5.55, -4, -2.87, -1.72, -0.48, 0.1, 0.68, 1.1, -12.76, -10.84, -8.91, -7.28, -5.72, -4.22, -2.94, -1.54, -0.44, 0.2, 1.04, 1.35, -13.29, -11.3, -9.21, -7.63, -6.03, -4.31, -2.86, -1.42, -0.24, 0.61, 1.45, 1.67, -13.68, -11.58, -9.58, -7.88, -6.04, -4.39, -2.91, -1.22, -0.1, 0.78, 1.84, 2.1, -13.93, -11.83, -9.76, -7.9, -6.05, -4.33, -2.64, -0.95, 0.07, 1.18, 2.17, 2.39] });
/** What the digs left standing in the court: the oldest town wall with two towers, a round tower, walls of rooms. */
export const band = (a: P2, b: P2, t: number): P2[] => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / l * t / 2, z = (b[0] - a[0]) / l * t / 2; return [[a[0] + x, a[1] + z], [b[0] + x, b[1] + z], [b[0] - x, b[1] - z], [a[0] - x, a[1] - z]].map(([p, q]): P2 => [r2(p), r2(q)]); };
export const ROUND_TOWER = { x: -698.6, z: 80.3, r: 4.6, h: 3.6 } as const;
export const RUINS: readonly { a: P2; b: P2; t: number; top: number }[] = [
  { a: [-708.4, 82.8], b: [-713, 85], t: 2.6, top: 2.3 }, { a: [-712.6, 84.6], b: [-718.6, 89.8], t: 2.8, top: 2.7 }, { a: [-718.2, 89.4], b: [-728.8, 100.6], t: 2.8, top: 1.9 }, { a: [-728.6, 100.2], b: [-734, 112], t: 2.6, top: 1 },
  { a: [-715.5, 85.6], b: [-720.8, 91.6], t: 5.6, top: 3.3 }, { a: [-725.4, 96.2], b: [-730.4, 102.6], t: 5.4, top: 2.4 },
  { a: [-712, 97], b: [-706.6, 108.6], t: 0.9, top: 1.5 }, { a: [-718.5, 104], b: [-709.5, 107.8], t: 0.9, top: 1.7 }, { a: [-722.5, 113], b: [-714, 116.6], t: 0.9, top: 1.6 }, { a: [-718.6, 104], b: [-722.6, 113.2], t: 0.9, top: 1.3 },
];

/** The ring with every side moved out by its own measure, corners kept where the moved sides meet. */
export function spread(ring: readonly P2[], out: readonly number[]): P2[] {
  const n = ring.length, line = ring.map((a, i) => { const b = ring[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l; return { x: a[0] - dz * out[i], z: a[1] + dx * out[i], dx, dz }; });
  return ring.map((_, i) => { const p = line[(i + n - 1) % n], q = line[i], c = p.dx * q.dz - p.dz * q.dx; if (Math.abs(c) < 0.05) return [r2(q.x), r2(q.z)]; const t = ((q.x - p.x) * q.dz - (q.z - p.z) * q.dx) / c; return [r2(p.x + p.dx * t), r2(p.z + p.dz * t)]; });
}
/** How high the breast wall stands over the walk, and its merlons. */
export const TOPS = { breast: 0.9, merlon: 2 } as const;
/** The walls of the gatehouse either side of the passage, as solids. */
const gatehouse = (): P2[][] => { const g = inGate, b = BLOCKS.find((q) => q.id === 'gatehouse')!.ring; return [[b[0], g(P.u0, 0), g(P.u0, P.v0), g(0, P.v0)], [g(P.u1, 0), b[1], b[2], g(15.35, P.v1), g(P.u1, P.v1)], [g(0, P.v1), g(15.35, P.v1), b[3], b[4], b[5]]]; };
const LIP = (P.u1 - P.u0) / 2 - WAY.half;

function solids(old: boolean): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], add = (ring: readonly P2[], base: number, top: number, lift?: number) => { out.push({ rings: [ring.map(([x, z]): P2 => [r2(x - CITADEL_ZERO[0]), r2(z - CITADEL_ZERO[1])])], base, top: r2(top), ...(lift == null ? {} : { lift }) }); };
  const g = inGate, up = TOPS.breast;
  for (const b of BLOCKS) {
    if (b.id === 'gatehouse') { for (const r of gatehouse()) add(r, b.foot, b.h + up); add(b.ring, P.ceil, b.h + up); }
    else add(b.ring, b.foot, b.h + up);
    // the sloping foot in steps of 2.4 m, each as far out as the slope is at its top
    if (b.slope) { const { out: q, up: top } = b.slope, n = b.ring.length; for (let y = top - 2.4; y > Math.max(b.foot + 1, -12); y -= 2.4) { const s = spread(b.ring, q.map((v) => v * (top - y) / 5)); q.forEach((o, i) => { if (o) add([b.ring[i], s[i], s[(i + 1) % n], b.ring[(i + 1) % n]], b.foot, y); }); } }
  }
  // the cheeks of the two arches, and the room over the passage
  for (const s of [0, 1]) { const u = s ? P.u1 - LIP : P.u0, v = s ? P.v1 - LIP : P.v0; add([g(u, 0), g(u + LIP, 0), g(u + LIP, P.lip), g(u, P.lip)], -4, P.ceil); add([g(P.end, v), g(P.end + P.lip, v), g(P.end + P.lip, v + LIP), g(P.end, v + LIP)], -4, P.ceil); }
  add(OVER_PASSAGE.ring, P.ceil, OVER_PASSAGE.h + up);
  { const o = OUTER_GATE, at = (u: number, d: number): P2 => [o.x + o.nz * u + o.nx * d, o.z - o.nx * u + o.nz * d], d = o.deep / 2; for (const s of [-1, 1]) add([at(s * o.way.half, -d), at(s * o.half, -d), at(s * o.half, d), at(s * o.way.half, d)], -4, o.h + 1.4); add([at(-o.way.half, -d), at(o.way.half, -d), at(o.way.half, d), at(-o.way.half, d)], o.way.spring + o.way.rise * 0.8, o.h + 1.4); }
  for (const w of BRIDGE_WALLS) for (let i = 0; i + 1 < w.length; i++) add(band(w[i], w[i + 1], 0.6), -3, 0.9);
  add(HALL.ring, HALL.y0, HALL.h); if (!old) { const [x, z] = MINARET.at, q = (h: number): P2[] => [[x - h, z - h], [x + h, z - h], [x + h, z + h], [x - h, z + h]]; add(q(MINARET.foot), MINARET.y0, MINARET.base); add(q(MINARET.r), MINARET.base, MINARET.drum); }
  for (const e of EDGES) for (let i = 0; i + 1 < e.line.length; i++) { const [a, b] = [e.line[i], e.line[i + 1]]; add(band([a[0], a[1]], [b[0], b[1]], e.t), e.foot, e.h, r2((a[2] + b[2]) / 2)); }
  if (old) return out;
  { const t = ROUND_TOWER; add(Array.from({ length: 8 }, (_, i): P2 => [t.x + Math.cos(i * Math.PI / 4) * t.r, t.z + Math.sin(i * Math.PI / 4) * t.r]), -3, t.h, r2(citadelGround(t.x, t.z))); }
  for (const w of RUINS) add(band(w.a, w.b, w.t), -3, w.top - 0.3, r2(citadelGround((w.a[0] + w.b[0]) / 2, (w.a[1] + w.b[1]) / 2)));
  return out;
}
const local = (ring: readonly P2[]): [number, number][] => ring.map(([x, z]) => [r2(x - CITADEL_ZERO[0]), r2(z - CITADEL_ZERO[1])]);
/** The Citadel's entry; `old`: about 1545, before the minaret of 1635-1655 and with nothing dug out in the court. */
export function citadelEntry(old = false): Landmark {
  const collider = solids(old), bounds = boundsOf(collider, 1.6, old ? 24 : MINARET.top + 0.2);
  // the sloping feet and the low walls reach deeper on the falling ground in the west
  bounds[1] = -18; bounds[5] = r2(bounds[5] + 2);
  return {
    id: 'tower_of_david', name: 'Башня Давида', city: 'Jerusalem', country: 'Jerusalem', anchor: mountPlace(...CITADEL_ZERO), heading: MOUNT_HEADING, seat: [r2(-673.4 - CITADEL_ZERO[0]), r2(79.5 - CITADEL_ZERO[1])],
    clear: local([[-737.5, 43], [-749, 55], [-737, 70], [-751, 110], [-760.5, 109.8], [-768, 139.4], [-752, 146], [-746, 153], [-737, 143], [-735, 135.5], [-720, 141.4], [-706, 129.6], [-701.6, 122], [-699, 110.6], [-687.6, 112.4], [-679.4, 80], [-665.5, 77], [-665, 69], [-668.5, 56.3], [-683, 58], [-687, 41], [-708, 45.8], [-727, 50.6]]),
    bounds, dimensionsMeters: [bounds[3] - bounds[0], bounds[4] - bounds[1], bounds[5] - bounds[2]].map((v) => Math.round(v * 10) / 10) as [number, number, number],
    collider, lods: [300, 1000],
    sourceRefs: [
      'OpenStreetMap ways 126781855, 54484258 (outline of the Citadel and its court), 290669977 (edge of the moat), 511655205 (terrace in the west), 279685569 (bridge), 279685571 (old town wall in the court), read through its public interface; the round tower in the court from the tile 14/9795/6665',
      'Wikipedia, Tower of David and Tower of David (northeast tower): the north-east tower stands on a foot of Herod\'s time, about sixteen courses of it are to be seen; rebuilt by the Mamluks in 1310, the Ottoman gate and works of 1537-1541, the minaret of 1635-1655 beside the mosque',
      'Israel Ministry of Foreign Affairs, Jerusalem: The Citadel: the old foot of the north-east tower is about 22 by 18 m and stands some 20 m high; the hexagonal hall of the entrance; the walls and towers dug out in the court',
      'By eye: the height of every tower and range over the court, battlements, loopholes, windows and doors in the court, the outer gate, the form and place of the minaret within the south-west bastion, the hall with the low dome beside it',
      'Simplified: the moat has the height of the street behind its edge wall (the relief has no moat); the low walls follow the ground of the game, sampled when the model was made; the hexagonal hall is a plain passage that turns once; of the digs only the lines of the main walls',
    ],
    assetRequests: [], status: 'review_needed',
  };
}
export const TOWER_OF_DAVID_ENTRY: Landmark = citadelEntry();
