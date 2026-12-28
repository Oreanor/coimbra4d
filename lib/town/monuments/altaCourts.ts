import { PORTICO_LEVEL, ruinTreads } from './forumPlan.ts';

// Local metres, relative to each monument's own entrance, not the
// complex origin. Only the open-air part is cut out of the roof solid.
type Box = readonly [number, number, number, number];
export const jesusWest: Box = [-32.8, -42, -10.8, -8.7];
export const jesusEast: Box = [2.4, -42, 31.7, -8.7];
export const reception: Box = [-10.2, -42, 13.3, -13.8];
export const sacristy: Box = [-0.9, -26.9, 9.2, -10.6];
export const artesYard = (w: number, d: number, inset: number): Box =>
  [-w / 2 + inset, -d + inset, w / 2 - inset, -inset];

type Court = { box: Box; level: number };
const layouts: Record<string, Court[]> = {
  'jesus-college': [{ box: jesusWest, level: 0.04 }, { box: jesusEast, level: 0.04 }],
  'se-nova-cloister': [{ box: reception, level: 0.045 }],
  'se-nova-sacristy': [{ box: sacristy, level: 0.04 }],
  'artes': [{ box: artesYard(76, 72, 16.7), level: 0.04 }],
  'artes-1911': [{ box: artesYard(76, 72, 16.7), level: 0.04 }],
  'sao-jeronimo': [{ box: [3, -13.6, 16.4, -4], level: 0.04 }],
  'sao-jeronimo-1720': [{ box: [3, -13.6, 16.4, -4], level: 0.04 }],
  'sao-joao-cloister': [{ box: [-6.1, -16.4, 6.1, -2.7], level: 0.03 }],
  // Offset of the bishop's hall in forumHill.ts is (12.4, 14.6).
  'bishops-palace-old': [{ box: [-12, -36.1, 25.1, -0.3], level: 0.05 }],
  'forum': [{ box: [-10.3, -24.1, 14.36, -10.4], level: -0.2 }],
  'forum-late': [
    { box: [-10.3, -24.1, 14.36, -10.4], level: 0 },
    { box: [-14.35, -4.85, 18.87, -0.94], level: PORTICO_LEVEL },
  ],
  // Low masonry in 1000 no longer counts as a building. The galleries
  // still support the whole platform, not just its former central court.
  'forum-ruin': [
    { box: [-31.1, -34.5, 31.1, -4.85], level: -0.06 },
    { box: [-31.1, -4.85, -23.5, 0], level: -0.06 },
    { box: [23.2, -4.85, 31.1, 0], level: -0.06 },
    { box: [-23.5, -4.85, 23.2, 0], level: PORTICO_LEVEL },
    ...ruinTreads.map(({a,b,level})=>({box:[-1.45,a,1.45,b] as Box,level})),
  ],
};
export const altaCourts = (id: string): Court[] | undefined => Object.hasOwn(layouts, id) ? layouts[id] : undefined;

export function aroundCourts(outer: Box, courts: Court[]) {
  let parts = [outer];
  for (const { box: [l, t, r, b] } of courts) {
    parts = parts.flatMap(([x, z, X, Z]): Box[] => {
      if (x >= r || X <= l || z >= b || Z <= t) return [[x, z, X, Z]];
      const a = Math.max(x, l), c = Math.min(X, r);
      return ([[x, z, a, Z], [c, z, X, Z], [a, z, c, t], [a, b, c, Z]] as Box[])
        .filter(([x0, z0, x1, z1]) => x1 - x0 > 1e-6 && z1 - z0 > 1e-6);
    });
  }
  return parts;
}

// The church shares the rear of the second Trindade court. In the
// college frame the long side runs from z=-20.73 to -20.49. Fit the
// back of the 3.025 m walk to that face, leaving a masonry return.
export const trindadeBack = -20.6;
export const trindadeCourtEdge = -17.2;
// EastRange closes only the stretches outside the six-bay walk.
// Local x of the natural-history range, including both returns.
export const receptionReturn = [-44.1,-10] as const;

// The cloister and the dormitory are drawn in frames that differ by
// 8.1 degrees. The cloister supplies the back wall and ceiling below
// the floor of the dormitory where the two ranges overlap.
export const dormitoryOverlap: Box = [20.4,-3.52,40.2,.35];
