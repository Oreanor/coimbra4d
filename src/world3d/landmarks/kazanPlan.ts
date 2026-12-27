import type { LandmarkSolid } from './registry.ts';

// The Kazan Cathedral, metres; z to Nevsky Prospect, x to the west door. The body, the arms of
// the colonnade (parts of one ring round a point on the square) and the gates at their ends
// follow the tiles' building outline (scripts/landmark-plan.mjs); 71.5 m to the cross.
export const KAZAN = {
  /** the nave with the west cross-piece, the transept: x0, z0, x1, z1 */
  nave: [-25.4, -16.5, 42, 14.5], west: [41.2, -20, 47.4, 18.6], transept: [-15.6, -26.9, 14.2, 31],
  apse: { x: -25.4, z: -1.2, r: 7.6 },
  base: 1.2, capital: 13.4, cornice: 16.8, attic: 21,
  /** the porticoes of the transept (half width, how far out) and of the west door */
  north: { half: 13.8, out: 8.6 }, south: { half: 12.4, out: 9 }, door: { half: 15.2, out: 5.8 },
  arms: { x: -0.4, z: 72, rows: [43.7, 47, 50.3, 53.6], r0: 42.6, r1: 54.7, from: 0.3, to: 1.2, count: 12 }, column: 0.72,
  /** the gates at the ends: x of the middle, half sizes, the passage's half width */
  gates: { x: 50.6, z0: 52, z1: 78.8, hx: 8.6, pass: 3.7, top: 21.6 },
  podium: 13.4, podiumTop: 24.6, drum: 9.3, drumTop: 43, dome: 9.6, domeTop: 55.2, lanternTop: 63.6, top: 71.5,
} as const;

const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const round = (r: number, x = 0, z = 0): [number, number][] => Array.from({ length: 12 }, (_, k) => [x + Math.cos(k * Math.PI / 6) * r, z + Math.sin(k * Math.PI / 6) * r]);

/** A point of the ring the arms lie on: `a` radians from its nearest point to the church, `s` the side. */
export const armPoint = (r: number, a: number, s: number): [number, number] => [KAZAN.arms.x + s * Math.sin(a) * r, KAZAN.arms.z - Math.cos(a) * r];
export function armColumns(s: number): [number, number][] {
  const A = KAZAN.arms;
  return A.rows.flatMap((r) => Array.from({ length: A.count }, (_, i) => armPoint(r, A.from + (i + 0.5) / A.count * (A.to - A.from), s)));
}

export function kazanSolids(): LandmarkSolid[] {
  const K = KAZAN, out: LandmarkSolid[] = [], A = K.arms, G = K.gates;
  for (const b of [K.nave, K.west, K.transept]) out.push({ rings: [box(b[0], b[1], b[2], b[3])], base: 0, top: K.attic });
  out.push({ rings: [round(K.apse.r, K.apse.x, K.apse.z)], base: 0, top: K.cornice });
  const porch = (ring: [number, number][]) => out.push({ rings: [ring], base: 0, top: K.base }, { rings: [ring], base: K.capital, top: 20 });
  const col = (x: number, z: number, top: number = K.capital) => { const r = K.column + 0.1; out.push({ rings: [box(x - r, z - r, x + r, z + r)], base: 0, top }); };
  porch(box(-0.7 - K.north.half, 31, -0.7 + K.north.half, 31 + K.north.out)); porch(box(-0.7 - K.south.half, -26.9 - K.south.out, -0.7 + K.south.half, -26.9));
  porch(box(47.4, -0.7 - K.door.half, 47.4 + K.door.out, -0.7 + K.door.half));
  for (let i = 0; i < 6; i++) {
    const at = (half: number) => -0.7 - half + 1 + i * (half - 1) * 2 / 5;
    col(at(K.north.half), 31 + K.north.out - 1); col(at(K.south.half), -26.9 - K.south.out + 1); col(47.4 + K.door.out - 1, at(K.door.half));
  }
  for (const s of [-1, 1]) {
    // the arms: columns to walk (and drive) between, the entablature overhead
    for (const [x, z] of armColumns(s)) col(x, z);
    for (let i = 0; i < 4; i++) {
      const a = A.from - 0.02 + i * (A.to - A.from + 0.04) / 4, b = a + (A.to - A.from + 0.04) / 4;
      out.push({ rings: [[armPoint(A.r0, a, s), armPoint(A.r0, b, s), armPoint(A.r1, b, s), armPoint(A.r1, a, s)]], base: K.capital, top: 18.2 });
    }
    const x = s * G.x;
    for (const t of [-1, 1]) out.push({ rings: [box(Math.min(x + t * G.pass, x + t * G.hx), G.z0, Math.max(x + t * G.pass, x + t * G.hx), G.z1)], base: 0, top: G.top });
    out.push({ rings: [box(x - G.hx, G.z0, x + G.hx, G.z1)], base: 11.5, top: G.top });
  }
  out.push({ rings: [round(K.podium)], base: K.attic, top: K.podiumTop });
  out.push({ rings: [round(K.drum + 1)], base: K.podiumTop, top: 48 });
  out.push({ rings: [round(6)], base: 48, top: K.domeTop });
  out.push({ rings: [round(2)], base: K.domeTop, top: K.lanternTop });
  return out;
}
