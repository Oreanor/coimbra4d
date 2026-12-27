import type { LandmarkSolid } from './registry.ts';

// The Leaning Tower of Pisa, metres, upright in its own frame and then tipped about its foot
// towards +z (south). Storeys at the heights of the tiles' building parts; 15.5 m across, 3.97°.
export const PISA = {
  lean: 3.97 * Math.PI / 180, r: 7.75, core: 6.15, loggia: 7.3,
  /** the floors of the six loggias, the belfry's floor and its top */
  floors: [12.4, 18.4, 24.2, 30, 35.8, 41.6, 47.6], bell: 5.75, bellTop: 55.9,
} as const;

/** The tipped shaft in short upright slices, each standing where the tower is at that height. */
export function pisaSolids(): LandmarkSolid[] {
  const P = PISA, out: LandmarkSolid[] = [], s = Math.sin(P.lean), c = Math.cos(P.lean);
  const levels = [0, 6, ...P.floors, 51.8, P.bellTop];
  for (let i = 0; i < levels.length - 1; i++) {
    const [y0, y1] = [levels[i], levels[i + 1]], r = y0 >= P.floors[6] ? P.bell + 0.4 : P.r, z = (y0 + y1) / 2 * s;
    out.push({ rings: [Array.from({ length: 16 }, (_, k): [number, number] => [Math.cos(k * Math.PI / 8) * r, z + Math.sin(k * Math.PI / 8) * r])], base: y0 * c, top: y1 * c });
  }
  return out;
}
