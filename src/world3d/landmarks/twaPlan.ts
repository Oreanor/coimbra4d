import type { Landmark, LandmarkSolid } from './registry.ts';

// The TWA Flight Center at Kennedy airport, metres; +z to the drop-off road (west), -z to the
// field. The outline of the roof and of the low wings follows the tiles' building outline
// (scripts/landmark-plan.mjs). The four concrete shells are given here as a formula, so that the
// collider and the model are one shape.

type P2 = [number, number];
type P3 = [number, number, number];

export const TWA = {
  /** where the four shells meet */
  joint: [0, 12.6, -8],
  /** the heads of the piers: the front pair and the back pair (x of the right one) */
  front: [19.5, 5.8, 11.5], back: [31, 5.8, -31],
  /** the middle of each shell's free edge: the wings, the beak over the road, the field side */
  wing: [47.6, 20.5, -10], beak: [0, 8.7, 23.2], field: [0, 11.6, -44.6],
  /** the shells' depth at the joint and at the free edge */
  thick: [1.15, 0.8],
  /** the low wings: front and back lines, left and right, from the hall outwards */
  low: [
    { front: [[-20, 12.5], [-30, 16.2], [-41.6, 19.9], [-54.7, 25.7], [-64.7, 31.7], [-75.6, 39.4]], back: [[-27, -17], [-44.7, -15.7], [-53.9, -8.3], [-63.2, 0.5], [-71, 11.5], [-77, 27.5]] },
    { front: [[20, 12.5], [30, 16.2], [41, 19.4], [53.9, 24.5], [66, 31.6], [74.6, 37.9]], back: [[27, -20], [38.5, -21.8], [50.7, -34.6], [62, -22.4], [70.4, -8.4], [77, 6]] },
  ] as { front: P2[]; back: P2[] }[],
  lowTop: 5.6, top: 20.6,
} as const;

/** The shells: 0 the right wing, 1 the field side, 2 the left wing, 3 the beak. */
export const SHELLS = [0, 1, 2, 3] as const;
export type Shell = (typeof SHELLS)[number];
const mirror = (p: readonly number[], s: number): P3 => [p[0] * s, p[1], p[2]];
/** A shell's two pier heads and the middle of its free edge. */
function corners(k: Shell): { b0: P3; b1: P3; tip: P3; bulge: number } {
  const T = TWA;
  if (k === 0) return { b0: mirror(T.front, 1), b1: mirror(T.back, 1), tip: mirror(T.wing, 1), bulge: 2.1 };
  if (k === 1) return { b0: mirror(T.back, 1), b1: mirror(T.back, -1), tip: mirror(T.field, 1), bulge: 1.7 };
  if (k === 2) return { b0: mirror(T.back, -1), b1: mirror(T.front, -1), tip: mirror(T.wing, -1), bulge: 2.1 };
  return { b0: mirror(T.front, -1), b1: mirror(T.front, 1), tip: mirror(T.beak, 1), bulge: 1.1 };
}

/** The top of a shell: u from one pier to the other, v from the joint out to the free edge. */
export function twaShell(k: Shell, u: number, v: number): P3 {
  const { b0, b1, tip, bulge } = corners(k), J = TWA.joint;
  // the edges along the skylights: straight in plan, dropping faster towards the pier, set back from the slit's middle
  const seam = (b: P3, side: number): P3 => {
    const dx = b[0] - J[0], dz = b[2] - J[2], l = Math.hypot(dx, dz), gap = side * (0.22 + 0.65 * Math.sin(Math.PI * Math.min(1, v)) ** 2);
    return [J[0] + dx * v - dz / l * gap, J[1] + (b[1] - J[1]) * v ** 1.7, J[2] + dz * v + dx / l * gap];
  };
  const e0 = seam(b0, -1), e1 = seam(b1, 1);
  const edge = (i: 0 | 2) => { const c = 2 * tip[i] - (b0[i] + b1[i]) / 2; return (1 - u) ** 2 * b0[i] + 2 * u * (1 - u) * c + u ** 2 * b1[i]; };
  const f: P3 = [edge(0), b0[1] + (tip[1] - b0[1]) * Math.max(0, Math.sin(Math.PI * u)) ** 0.8, edge(2)];
  const at = (i: 0 | 1 | 2) => (1 - u) * e0[i] + u * e1[i] + v * (f[i] - (1 - u) * b0[i] - u * b1[i]);
  return [at(0), at(1) + bulge * Math.sin(Math.PI * u) * Math.sin(Math.PI * Math.min(1, v)), at(2)];
}
export const twaDepth = (v: number) => TWA.thick[0] + (TWA.thick[1] - TWA.thick[0]) * v;

/** How far out under a shell the glass stands, at its foot and at its head: well back in the middle, drawn out to the piers at both ends. */
export function twaGlass(k: Shell, u: number) {
  const m = k === 3 ? [0.6, 0.64] : k === 1 ? [0.8, 0.88] : [0.6, 0.72], e = Math.abs(2 * u - 1) ** 3;
  return { foot: m[0] + (0.95 - m[0]) * e, head: m[1] + (0.95 - m[1]) * e };
}
/** A point of the glass's foot. */
export const twaFoot = (k: Shell, u: number): P2 => { const p = twaShell(k, u, twaGlass(k, u).foot); return [p[0], p[2]]; };
/** A pier: the middle of its foot and its turn (its broad side along the line between its shells). */
export const twaPier = (front: boolean, s: number): { foot: P2; head: P3; a: number } => {
  const h = mirror(front ? TWA.front : TWA.back, s), dx = h[0] - TWA.joint[0], dz = h[2] - TWA.joint[2], l = Math.hypot(dx, dz);
  return { foot: [h[0] + dx / l * 0.6, h[2] + dz / l * 0.6], head: h, a: Math.atan2(dz, dx) };
};

const turned = (x: number, z: number, a: number, hu: number, hv: number): P2[] =>
  [[-hu, -hv], [hu, -hv], [hu, hv], [-hu, hv]].map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), z + u * Math.sin(a) + v * Math.cos(a)]);

export function twaSolids(): LandmarkSolid[] {
  const out: LandmarkSolid[] = [];
  // the hall inside the glass, all round
  const hall: P2[] = [];
  for (const k of SHELLS) for (let i = 0; i < 8; i++) hall.push(twaFoot(k, i / 8));
  out.push({ rings: [hall], base: 0, top: 6.5 });
  for (const f of [true, false]) for (const s of [-1, 1]) { const p = twaPier(f, s); out.push({ rings: [turned(p.foot[0], p.foot[1], p.a, 1.6, 2.3)], base: 0, top: 6.2 }); }
  for (const w of TWA.low) for (let i = 0; i < w.front.length - 1; i++) out.push({ rings: [[w.front[i], w.front[i + 1], w.back[i + 1], w.back[i]]], base: 0, top: TWA.lowTop });
  // the shells overhead, in pieces: a car passes under the beak and the wings
  const us = [0, 0.14, 0.32, 0.5, 0.68, 0.86, 1], vs = [0.05, 0.35, 0.68, 1];
  for (const k of SHELLS) for (let i = 0; i < us.length - 1; i++) for (let j = 0; j < vs.length - 1; j++) {
    const p = [twaShell(k, us[i], vs[j]), twaShell(k, us[i + 1], vs[j]), twaShell(k, us[i + 1], vs[j + 1]), twaShell(k, us[i], vs[j + 1])], y = p.map((q) => q[1]);
    out.push({ rings: [p.map((q): P2 => [q[0], q[2]])], base: Math.max(4.9, Math.min(...y) - twaDepth(vs[j])), top: Math.max(...y) });
  }
  return out;
}

const box = (x0: number, z0: number, x1: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export const TWA_ENTRY: Landmark = {
  id: 'jfk_twa',
  hub: 'airport',
  name: 'Терминал TWA в аэропорту Кеннеди',
  city: 'New York',
  country: 'United States',
  sourceRefs: [
    'OpenFreeMap tile 14/4834/6164 (OSM building "TWA", 0-14 m): anchor, turn, the roof\'s edge, the low wings (landmarks/twaPlan)',
    'Wikipedia, TWA Flight Center, and MIT (Structural investigation of the Trans World Airlines Flight Center): four shells on four Y-shaped piers, 310 x 220 ft, the skylights between; the wings\' tips 75 ft over the lower ground of the field side, taken as 20.5 m over the road; the curves of the shells, the piers and the glass by eye',
  ],
  dimensionsMeters: [154.6, TWA.top, 84.4],
  anchor: [-73.777797, 40.645793],
  // +z to the drop-off road (a little south of west), +x south
  heading: -85.6 * Math.PI / 180,
  bounds: [-78, -3, -45, 78, TWA.top + 0.4, 40.3],
  lods: [320, 1100],
  clear: box(-40, -40, 40, 30),
  collider: twaSolids(),
  status: 'review_needed',
  assetRequests: [],
};
