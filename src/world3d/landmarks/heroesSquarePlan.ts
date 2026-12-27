import type { Landmark, LandmarkSolid } from './registry.ts';

// Heroes' Square on Mamayev Kurgan (1967): the long pool, on its left as one climbs the wall unfurled like a banner over
// four broad steps, on its right six pairs of figures on a low terrace. The frame is the memorial's own: +z down the
// axis towards the walls in ruins, +x to the terrace; the origin is the middle of the pool.

export const HEROES = {
  foot: -3,
  pool: { x: 12.4, z: 41.2 },
  /** the paving ends here */
  end: 52,
  /** the steps climb from x0 to x1, each `rise` high, with gaps for the walks across */
  steps: { x0: -17.6, x1: -26, count: 4, rise: 0.3, walks: [-20.5, -3, 17, 36] },
  /** broad steps from the paving's lower end down to the flight between the walls */
  way: { count: 6, rise: 0.3, run: 0.72 },
  platform: -39,
  banner: { x: -36.4, z0: -50.5, z1: 46, thick: 1.1 },
  terrace: { x0: 17.6, x1: 31, top: 1.5, stairs: [-39.3, -21, -2.5, 16, 35], half: 1.7 },
  groups: { x: 22, z: [44, 25.5, 6.8, -11.6, -30.2, -47.6], half: 2, pedestal: 1, size: 2.25 },
} as const;
export const PLATFORM = HEROES.steps.count * HEROES.steps.rise;

/** The banner's top edge over the platform: it swells and sinks like cloth, higher towards the hall. */
export const bannerTop = (z: number) => {
  const { z0, z1 } = HEROES.banner, t = (z - z0) / (z1 - z0);
  return 8 - 0.9 * t + 0.45 * Math.sin(t * Math.PI * 5 + 0.6) * (0.5 + 0.5 * t);
};

const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

export function heroesSolids(): LandmarkSolid[] {
  const H = HEROES, S = H.steps, out: LandmarkSolid[] = [], run = (S.x0 - S.x1) / S.count, { x, z } = H.pool, edge = 0.45;
  for (let i = 0; i < H.way.count; i++) out.push({ rings: [box(S.x0, H.end + H.way.run * i, H.terrace.x0, H.end + H.way.run * (i + 1))], base: H.foot, top: 0.1 - H.way.rise * (i + 1) });
  // the paving round the pool and the pool's kerb: driven over
  for (const rings of [[box(S.x0, -H.end, H.terrace.x0, -z)], [box(S.x0, z, H.terrace.x0, H.end)], [box(S.x0, -z, -x, z)], [box(x, -z, H.terrace.x0, z)]]) out.push({ rings, base: 0, top: 0.1 });
  for (const rings of [[box(-x - edge, -z - edge, x + edge, -z)], [box(-x - edge, z, x + edge, z + edge)], [box(-x - edge, -z, -x, z)], [box(x, -z, x + edge, z)]]) out.push({ rings, base: 0, top: 0.38 });
  for (let i = 0; i < S.count; i++) out.push({ rings: [box(i + 1 < S.count ? S.x0 - run * (i + 1) : H.platform, -H.end, S.x0 - run * i, H.end)], base: 0, top: S.rise * (i + 1) });
  const B = H.banner;
  for (let i = 0; i < 8; i++) {
    const z0 = B.z0 + (B.z1 - B.z0) * i / 8, z1 = B.z0 + (B.z1 - B.z0) * (i + 1) / 8;
    out.push({ rings: [box(B.x - B.thick, z0, B.x + B.thick, z1)], base: 0, top: PLATFORM + bannerTop((z0 + z1) / 2) - 0.3 });
  }
  out.push({ rings: [box(H.terrace.x0, -H.end, H.terrace.x1, H.end)], base: 0, top: H.terrace.top });
  const G = H.groups, top = H.terrace.top + G.pedestal;
  for (const z of G.z) out.push({ rings: [box(G.x - G.half, z - G.half, G.x + G.half, z + G.half)], base: 0, top }, { rings: [box(G.x - 1.2, z - 1.4, G.x + 1.2, z + 1.4)], base: top, top: top + 3.6 });
  return out;
}

export const HEROES_ENTRY: Landmark = {
  part: 'the_motherland_calls', id: 'mamayev_heroes', name: 'Площадь Героев', city: 'Volgograd', country: 'Russia', status: 'review_needed', assetRequests: [],
  sourceRefs: ['OpenFreeMap tile 14/10219/5644 (OSM): the pool 25 by 82 m, the walk round it, the point of the banner wall', 'Esri World Imagery, turned along the axis: the steps with their four walks, the wall 96 m long, the five stairs between the six pedestals',
    'Figures and the wall\'s edge from photographs; heights by eye (people beside them), the wall about 8 m. The inscription is left out'],
  dimensionsMeters: [71, 9.6, 104],
  anchor: [44.540073, 48.741369],
  heading: 63 * Math.PI / 180,
  bounds: [HEROES.platform - 0.3, HEROES.foot, -HEROES.end - 0.3, HEROES.terrace.x1 + 0.3, 9.8, HEROES.end + 4.6],
  lods: [300, 1000],
  // (only the map's own statues and houses on the square; the pool is the map's)
  clear: [[-40, -53], [32, -53], [32, 53], [-40, 53]],
  grounds: [{ from: [-3.5, -52], to: [-3.5, 52], half: 35.5 }],
  // one level square cut into the hill; the low ground runs on for a cell of the relief (25 m) past the paving, so that no slope lies over it; beyond that the hill is left as it is
  level: [
    [[-66, -80, 76.4], [33, -80, 76.4], [33, 54, 76.4], [-66, 54, 76.4]],
    [[33, -80, 76.4], [57, -80, 77.4], [57, 54, 75.4], [33, 54, 76.4]],
  ],
  collider: heroesSolids(),
};
