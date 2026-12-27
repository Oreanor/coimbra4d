import type { Landmark, LandmarkSolid } from './registry.ts';
import { box, solid } from './americanPlan.ts';

// The Washington Monument, metres; +z south, +x east, to the door and the Capitol; y = 0 the ground at its foot.
// Published (National Park Service, Wikipedia): 555 ft high (169.05 m by the survey of 2014); the shaft 55 ft 1.5 in
// square at the foot, 34 ft 5 in at the top, 500 ft high, the pyramid over it 55 ft; the marble changes its colour at
// 150 ft, where work stopped from 1854 to 1877; two windows in each face of the pyramid; fifty flags in a ring.

export const MONUMENT = {
  foot: 8.4, head: 5.25, shaft: 152.3, top: 169.05, change: 46, windows: 153.9,
  /** the glass lobby before the door: [x0, z0, x1, z1], height */
  lobby: { box: [8.2, -4.65, 19, 4.65] as [number, number, number, number], h: 4 },
  flags: { n: 50, r: 32.2, h: 7.6 },
} as const;
/** Half the shaft's side at a height. */
export const shaftHalf = (y: number) => MONUMENT.foot + (MONUMENT.head - MONUMENT.foot) * y / MONUMENT.shaft;

export function washingtonMonumentSolids(): LandmarkSolid[] {
  const M = MONUMENT, out: LandmarkSolid[] = [], put = (h: number, a: number, b: number) => out.push(solid(box(-h, -h, h, h), a, b));
  for (let i = 0; i < 8; i++) put(shaftHalf(i * M.shaft / 8), i * M.shaft / 8, (i + 1) * M.shaft / 8);
  for (let i = 0; i < 5; i++) put(M.head * (1 - i / 5), M.shaft + (M.top - M.shaft) * i / 5, M.shaft + (M.top - M.shaft) * (i + 1) / 5);
  out.push(solid(box(...M.lobby.box), 0, M.lobby.h));
  return out;
}

export const WASHINGTON_MONUMENT_ENTRY: Landmark = {
  id: 'washington_monument',
  name: 'Монумент Вашингтона',
  city: 'Washington',
  country: 'United States',
  sourceRefs: [
    'OpenFreeMap tile 14/4686/6268 (OSM): anchor, turn, the foot, the glass lobby, the ring of flags (landmarks/washingtonMonumentPlan)',
    'National Park Service, Washington Monument; Wikipedia, Washington Monument: 169.05 m, foot 55 ft 1.5 in, top of the shaft 34 ft 5 in at 500 ft, change of marble at about 150 ft, eight windows, fifty flags',
    'By eye: the lobby\'s height and frames, the flagpoles\' height, joints between the courses',
  ],
  dimensionsMeters: [16.8, 169.05, 16.8],
  anchor: [-77.035242, 38.889475],
  heading: 0,
  bounds: [-35.6, -3.2, -35.6, 35.6, 169.4, 35.6],
  lods: [700, 2600],
  clear: box(-10, -10, 20, 10),
  collider: washingtonMonumentSolids(),
  status: 'review_needed',
  assetRequests: [],
};
