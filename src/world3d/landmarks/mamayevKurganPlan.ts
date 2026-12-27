import type { Landmark, LandmarkSolid } from './registry.ts';

// The memorial on Mamayev Kurgan below the Motherland (1967, sculptor E. V. Vuchetich): four pieces on the way up to her.
// The soldier of "Stand to the death" in his round pool, the flight between the two walls in ruins, the Hall of Military
// Glory, the Mother's grief by her pond. One axis runs from the pool up through the walls, bearing 297°: +z down along it.

const AXIS = 63 * Math.PI / 180;

/** The soldier: a rock out of the water, and he out of the rock, drawn `size` times life. */
export const SOLDIER = { foot: -4, top: 16.5, size: 8.6, rock: 7.6 } as const;

/** The walls: either side of the flight, `x` their inner and outer faces; the ground between them climbs from `low` to `high` (metres above the sea). */
export const RUINS = {
  x0: 14.2, x1: 20.4, half: 23, foot: -7,
  low: { z: 21, h: 69.5 }, high: { z: -22, h: 75.5 },
  /** their broken tops over the middle of the flight, from the upper end down */
  tops: [
    [[-23, 8.2], [-20, 9.6], [-15, 9.2], [-12, 11.4], [-7, 10.6], [-3, 12.2], [2, 11.4], [6, 13.2], [10, 12.4], [13, 14.8], [18, 15.2], [21, 14], [23, 12.4]],
    [[-23, 7.6], [-19, 9], [-14, 10.4], [-10, 9.4], [-5, 11.6], [0, 11], [4, 12.8], [9, 12], [12, 13.6], [16, 13], [19, 15.4], [23, 14.6]],
  ] as readonly (readonly (readonly [z: number, y: number])[])[],
} as const;
/** The flight's ground over the middle of it. */
export const climb = (z: number) => {
  const { low, high } = RUINS, k = (high.h - low.h) / (high.z - low.z), at = Math.max(high.z, Math.min(low.z, z));
  return at * k;
};
export const ruinTop = (side: 0 | 1, z: number) => {
  const line = RUINS.tops[side];
  for (let i = 1; i < line.length; i++) if (z <= line[i][0]) { const [a, b] = [line[i - 1], line[i]]; return a[1] + (b[1] - a[1]) * (z - a[0]) / (b[0] - a[0]); }
  return line[line.length - 1][1];
};

/** The hall: a plain drum, one doorway, a round opening in the roof over the hand with the eternal flame. */
export const HALL = { r: 19.6, wall: 1.5, top: 13.5, ceiling: 11.8, eye: 5.6, door: { half: 3.2, top: 5.6 }, step: { r: 7, top: 0.45 }, hand: 6.4 } as const;

/** The mother bent over her son: a rock at the pond's edge, `size` times life. */
export const GRIEF = { foot: -4, top: 11, size: 7, rock: 1.9 } as const;

const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const round = (r: number, n = 20, x = 0, z = 0): [number, number][] => Array.from({ length: n }, (_, k) => [x + Math.cos(k / n * Math.PI * 2) * r, z + Math.sin(k / n * Math.PI * 2) * r]);

export function soldierSolids(): LandmarkSolid[] {
  return [
    { rings: [round(6, 12)], base: 0, top: 3 },
    { rings: [round(4.4, 12)], base: 0, top: SOLDIER.rock },
    { rings: [round(2.4, 10)], base: SOLDIER.rock, top: 13.6 },
    { rings: [round(1, 8)], base: 13.6, top: SOLDIER.top },
  ];
}

export function ruinsSolids(): LandmarkSolid[] {
  const R = RUINS, out: LandmarkSolid[] = [];
  for (const side of [0, 1] as const) for (let i = 0; i < 8; i++) {
    const s = side ? 1 : -1, z0 = -R.half + R.half * i / 4, z1 = z0 + R.half / 4;
    out.push({ rings: [box(Math.min(s * R.x0, s * R.x1), z0, Math.max(s * R.x0, s * R.x1), z1)], base: 0, top: Math.min(ruinTop(side, z0), ruinTop(side, (z0 + z1) / 2), ruinTop(side, z1)) });
  }
  return out;
}

export function hallSolids(): LandmarkSolid[] {
  const H = HALL, gap = Math.asin(H.door.half / H.r), n = 32;
  const arc = (r: number): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI / 2 + gap + (Math.PI * 2 - 2 * gap) * i / n; return [Math.cos(a) * r, Math.sin(a) * r]; });
  return [
    { rings: [[...arc(H.r), ...arc(H.r - H.wall).reverse()]], base: 0, top: H.top },
    { rings: [box(-H.door.half - 0.2, H.r - H.wall - 0.4, H.door.half + 0.2, H.r)], base: H.door.top, top: H.top },
    { rings: [round(H.r, 32), round(H.eye, 16)], base: H.ceiling, top: H.top - 0.8 },
    { rings: [round(H.step.r, 16)], base: 0, top: H.step.top },
    { rings: [round(1.3, 8)], base: 0, top: H.hand },
  ];
}

export function griefSolids(): LandmarkSolid[] {
  return [
    { rings: [round(6.6, 12, 0, 0.4)], base: 0, top: GRIEF.rock },
    { rings: [round(4.1, 12, 0, 0.5)], base: 0, top: 6.4 },
    { rings: [round(2.2, 10)], base: 6.4, top: 10.4 },
  ];
}

const common = { part: 'the_motherland_calls', city: 'Volgograd', country: 'Russia', status: 'review_needed' as const, assetRequests: [] };
const MAP = 'OpenFreeMap tiles 14/10218/5644 and 14/10219/5644 (OSM)';

export const SOLDIER_ENTRY: Landmark = {
  ...common, id: 'mamayev_soldier', name: 'Стоять насмерть!',
  sourceRefs: [`${MAP}: the round pool, its middle the anchor`, 'Height 16.5 m as published (stalingrad-battle.ru and others); pose and proportions from photographs'],
  dimensionsMeters: [13, SOLDIER.top, 13],
  anchor: [44.54187, 48.740734],
  heading: AXIS,
  bounds: [-7, SOLDIER.foot, -7, 7, SOLDIER.top, 7],
  lods: [260, 900],
  clear: [[-8, -8], [8, -8], [8, 8], [-8, 8]],
  collider: soldierSolids(),
};

export const RUINS_ENTRY: Landmark = {
  ...common, id: 'mamayev_walls', name: 'Стены-руины',
  sourceRefs: [`${MAP}: the two walls' points, the steps between them (anchor in the middle, turn)`, 'Walls 46 m long, up to 18 m high as published (znanierussia.ru); the distance between them follows the map, the reliefs are by eye'],
  dimensionsMeters: [44, 24, 48],
  anchor: [44.541093, 48.740995],
  heading: AXIS,
  bounds: [-22, RUINS.foot, -24.5, 22, 16.5, 24.5],
  lods: [260, 900],
  clear: [[-21, -24], [21, -24], [21, 24], [-21, 24]],
  // the flight is the model's own: the map draws a footpath up the middle
  grounds: [{ from: [0, -22], to: [0, 22], half: 13.8 }],
  // one even slope between the two squares
  level: [[[-25, -28, 75.8], [25, -28, 75.8], [25, RUINS.high.z, RUINS.high.h], [-25, RUINS.high.z, RUINS.high.h]],
    [[-25, RUINS.high.z, RUINS.high.h], [25, RUINS.high.z, RUINS.high.h], [25, RUINS.low.z, RUINS.low.h], [-25, RUINS.low.z, RUINS.low.h]],
    [[-25, RUINS.low.z, RUINS.low.h], [25, RUINS.low.z, RUINS.low.h], [25, 28, 68.9], [-25, 28, 68.9]]],
  collider: ruinsSolids(),
};

export const HALL_ENTRY: Landmark = {
  ...common, id: 'mamayev_hall', name: 'Зал Воинской славы',
  sourceRefs: [`${MAP}: the round outline, 39 m across, the path that leads in from the south-west`, 'Plain drum, one doorway, the round opening over the hand with the flame from photographs; 13.5 m high by the map\'s 12 and the photographs'],
  dimensionsMeters: [2 * HALL.r + 0.6, HALL.top, 2 * HALL.r + 0.6],
  anchor: [44.539078, 48.74238],
  // the doorway looks down to the Square of Sorrow
  heading: -35 * Math.PI / 180,
  bounds: [-HALL.r - 0.3, -5, -HALL.r - 0.3, HALL.r + 0.3, HALL.top, HALL.r + 0.3],
  lods: [260, 900],
  clear: [[-22, -22], [22, -22], [22, 22], [-22, 22]],
  // two low walls by its way out, which the map takes for houses
  clearRings: [[[-3, -36], [25, -36], [25, -27], [-3, -27]]],
  grounds: [{ from: [0, -19], to: [0, 19], half: 18 }],
  // it stands on a level cut into the hill
  level: [Array.from({ length: 16 }, (_, i) => [21.5 * Math.cos(i / 8 * Math.PI), 21.5 * Math.sin(i / 8 * Math.PI), 86.8] as const)],
  collider: hallSolids(),
};

export const GRIEF_ENTRY: Landmark = {
  ...common, id: 'mamayev_grief', name: 'Скорбь матери',
  sourceRefs: [`${MAP}: the pond with the bay she sits in and the stepping stones to her feet`, 'Height 11 m as published (ganiko.org); masses from photographs'],
  dimensionsMeters: [17, GRIEF.top, 15.2],
  anchor: [44.538288, 48.74147],
  heading: 95 * Math.PI / 180,
  bounds: [-8.5, GRIEF.foot, -7.6, 8.5, GRIEF.top, 7.6],
  lods: [260, 900],
  clear: [[-7, -7], [7, -7], [7, 6], [-7, 6]],
  collider: griefSolids(),
};
