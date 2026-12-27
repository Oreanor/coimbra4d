import type { LandmarkSolid } from './registry.ts';

// The Brandenburg Gate, metres; x along the gate, z to Pariser Platz. The rows of columns, the
// walls between the passages and the side houses are where the tiles' building parts have them
// (scripts/landmark-plan.mjs); 26 m to the top of the quadriga.
export const GATE = {
  hx: 16.8, hz: 6, rows: [3.4, 9.2, 15.3], columnZ: 4.4, r: 0.88, wallZ: 3.2, wall: 0.85,
  capital: 13.6, cornice: 17, attic: 20.2, top: 26,
  /** the side houses: a range beside the gate and one running out to the square, half sizes */
  wings: [{ x: 24.9, z: 0, hx: 8, hz: 5.5 }, { x: 25.6, z: 14.3, hx: 5.9, hz: 8.8 }], wingTop: 9.6, wingRoof: 12.4,
} as const;

const box = (x: number, z: number, hx: number, hz: number): [number, number][] => [[x - hx, z - hz], [x + hx, z - hz], [x + hx, z + hz], [x - hx, z + hz]];

/** The columns and walls stand apart: a car goes through any of the five passages. */
export function gateSolids(): LandmarkSolid[] {
  const G = GATE, out: LandmarkSolid[] = [];
  for (const s of [-1, 1]) {
    for (const x of G.rows) {
      out.push({ rings: [box(s * x, 0, G.wall, G.wallZ)], base: 0, top: G.capital });
      for (const z of [-G.columnZ, G.columnZ]) out.push({ rings: [box(s * x, z, G.r, G.r)], base: 0, top: G.capital });
    }
    for (const w of G.wings) out.push({ rings: [box(s * w.x, w.z, w.hx, w.hz)], base: 0, top: G.wingTop + 1.4 });
  }
  out.push({ rings: [box(0, 0, G.hx, G.hz)], base: G.capital, top: G.cornice });
  out.push({ rings: [box(0, 0, 15.6, 3.6)], base: G.cornice, top: 19 });
  out.push({ rings: [box(0, 0, 5, 5)], base: G.cornice, top: G.attic });
  out.push({ rings: [box(0, 0.6, 2.6, 2.6)], base: G.attic, top: 24 });
  return out;
}
