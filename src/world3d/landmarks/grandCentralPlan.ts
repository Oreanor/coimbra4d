import type { Landmark, LandmarkSolid } from './registry.ts';

// Grand Central Terminal, metres; z to 42nd Street, x along it to the east. The outline of the
// tiles (121 × 104 m) holds the Park Avenue Viaduct as well, which the map draws itself: the head
// building stands inside the viaduct's loop (its decks' inner edges at x −49.9 and 46.9, z 37.5).
// 94 m of front, the three arches (18 × 10 m), the 4 m dial and the 14.6 m group over it as published.
export const GCT = {
  /** the head building: the ends of the front, the middle with the arches standing out of it, the back */
  x0: -48.5, x1: 45.5, front: 33, back: -33, mid: -1.5, half: 31, step: 1.6,
  /** the lower part over the platforms, to MetLife's foot */
  rear: { z0: -51.4, top: 21 },
  /** the terrace storey, the columns, the entablature, the attic */
  base: 7.4, capital: 26, cornice: 30, attic: 34,
  arch: { half: 5, sill: 8.4, spring: 20.4, pitch: 17.2 },
  /** the main concourse, over the roofs */
  hall: { x0: -40, x1: 37, z0: -22, z1: 13, wall: 37, ridge: 40.4 },
  clock: { y: 34.4, r: 2 }, top: 47,
} as const;

const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

export function grandCentralSolids(): LandmarkSolid[] {
  const G = GCT, H = G.hall, m = G.mid;
  return [
    { rings: [box(G.x0, G.back, G.x1, G.front)], base: 0, top: G.attic },
    { rings: [box(m - G.half, G.front, m + G.half, G.front + G.step)], base: 0, top: G.attic },
    // the columns before the arches, on their ledge
    { rings: [box(m - G.half, G.front + G.step, m + G.half, G.front + 3.4)], base: 0, top: G.base },
    { rings: [box(m - G.half, G.front + G.step, m + G.half, G.front + 3.4)], base: G.capital, top: G.cornice },
    { rings: [box(G.x0, G.rear.z0, G.x1, G.back)], base: 0, top: G.rear.top },
    { rings: [box(H.x0, H.z0, H.x1, H.z1)], base: G.attic, top: (H.wall + H.ridge) / 2 },
    { rings: [box(m - 9, G.front - 3, m + 9, G.front + 1.6)], base: G.attic, top: 41 },
    { rings: [box(m - 2, G.front - 2.5, m + 2, G.front + 1)], base: 41, top: G.top - 1 },
  ];
}

export const GRAND_CENTRAL_ENTRY: Landmark = {
  id: 'grand_central',
  hub: 'station',
  name: 'Центральный вокзал Нью-Йорка',
  city: 'New York',
  country: 'United States',
  sourceRefs: [
    'OpenFreeMap tile 14/4825/6157 (OSM building and roads): anchor, turn, the outline and the viaduct round it (landmarks/grandCentralPlan); front 94 m, arches 18 × 10 m, dial 4 m, sculpture 14.6 m as published; the dressing, the rear and the concourse roof by eye',
  ],
  dimensionsMeters: [96, GCT.top + 3.2, 89.8],
  anchor: [-73.97728, 40.75265],
  // +z to 42nd Street (south-south-west), +x to Lexington Avenue
  heading: -29.1 * Math.PI / 180,
  bounds: [-49.5, -3, -52.2, 46.5, GCT.top + 0.2, 37.6],
  lods: [320, 1100],
  clear: box(-62, -52, 60, 53),
  collider: grandCentralSolids(),
  status: 'review_needed',
  assetRequests: [],
};
