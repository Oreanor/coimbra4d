import type { Landmark, LandmarkSolid } from './registry.ts';

// The Prophet's Mosque in Medina, metres: +x east, +z south (the prayer wall is the southern one). The
// outline, the minarets, the Green Dome and the pavilions are the tiles' (scripts/landmark-plan.mjs);
// the heights are published ones: a hall 12.55 m high, sliding domes 3.55 m over the roof.

export type P = [number, number];
export type Box = readonly [x0: number, z0: number, x1: number, z1: number];
export const HALL = { roof: 13.1, crest: 14.6, ring: [[191.7, -181.6], [191.7, -171.3], [224.8, -171.3], [224.8, -162.6], [231.9, -162.6], [231.9, -157.7], [238.4, -157.7], [238.4, -146.3], [235.7, -146.3], [236.2, -99.1], [239.5, -99.6], [239.5, -90.9], [228.6, -90.9], [228.6, -73.5], [240.6, -73.5], [240.6, -46.9], [229.2, -46.9], [229.2, -26.9], [243.3, -26.9], [243.3, -14.4], [239.5, -14.4], [239.5, 25.8], [242.2, 25.8], [242.2, 33.4], [230.8, 33.4], [231.3, 57.8], [222.1, 57.8], [222.1, 54.6], [184.1, 55.1], [184.1, 62.2], [149.4, 62.2], [149.4, 54], [72.3, 54], [72.3, 58.9], [77.7, 58.9], [77.7, 110.5], [-16.8, 111], [-16.8, 52.4], [-73.8, 52.4], [-73.8, 63.8], [-111.8, 63.8], [-111.8, 53.5], [-161.7, 54], [-161.7, 48.1], [-173.7, 48.1], [-173.7, 29.1], [-169.9, 29.1], [-169.9, -11.1], [-173.7, -11.1], [-173.7, -30.7], [-161.7, -30.7], [-161.7, -47.5], [-173.7, -47.5], [-173.7, -77.3], [-162.8, -77.3], [-162.8, -89.8], [-172.6, -89.8], [-172.6, -111], [-168.8, -111], [-168.8, -145.2], [-171.5, -145.2], [-171.5, -162], [-159, -162], [-159, -169.6], [-123.2, -169.6], [-123.2, -174.5], [-127.5, -174.5], [-127.5, -180], [-111.2, -180], [-111.2, -177.2], [-70, -177.8], [-70, -180.5], [-53.7, -181], [-53.7, -176.7], [-58, -176.7], [-58, -167.5], [-2.1, -168], [-2.1, -171.3], [2.2, -171.3], [2.2, -180.5], [12.5, -180.5], [12.5, -177.2], [51.6, -177.2], [51.6, -181.6], [59.2, -181.6], [59.8, -170.7], [123.8, -170.7], [123.8, -181], [133.6, -181], [133.6, -178.9], [177.6, -178.9], [177.6, -181]] as P[] } as const;
/** The Ottoman prayer hall in the south, its red stone walls, its lead domes; the two courts north of it, each under six umbrellas. */
export const OLD_HALL: Box = [-16.8, 52.4, 77.7, 110.7];
export const COURTS: readonly Box[] = [[3, 8.5, 57, 44.5], [3, -42, 57, -6]];
export const COURT_SHADES = { w: 17.2, d: 17.6, y: 11.6 } as const;
/** The Green Dome over its square room, the smaller silver one by the prayer wall [x, z, radius]. */
export const GREEN = { x: 62.4, z: 84.7, room: [51.6, 73.6, 73.4, 95.8] as Box, r: 7.6, base: 14.4, drum: 3.6, rise: 8.88 } as const;
export const SILVER = { x: 39.8, z: 95.8, r: 4.6, base: 13, drum: 2, rise: 4.4 } as const;
/** The sliding domes: middles, half a side of the square bases (the dome within is 14.7 m wide). */
export const SLIDING = { half: 8.9, r: 7.35, rise: 3.55, at: [
  ...[-140, -95, -50].flatMap((x) => [-20, 25].map((z): P => [x, z])), ...[110, 155, 205].flatMap((x) => [-20, 25].map((z): P => [x, z])),
  ...[-140, -84, -28, 90, 148, 205].map((x): P => [x, -75]), ...[-140, -84, -28, 32.5, 90, 148, 205].flatMap((x) => (x === 32.5 ? [-118] : [-130]).map((z): P => [x, z])),
  [32.5, -86], [32.5, -148],
] as P[] } as const;
/** Doorway blocks standing over the wall [box, the way they look]. */
export const PORTALS: readonly [Box, P][] = [
  [[-111.8, 45, -73.8, 63.8], [0, 1]], [[149.4, 45, 184.1, 62.2], [0, 1]], [[2.2, -180.9, 59.4, -163], [0, -1]], [[-111, -180, -70, -163], [0, -1]], [[133.6, -181, 177.6, -163], [0, -1]],
  [[-173.7, -77.3, -160, -47.5], [-1, 0]], [[-173.7, -30.7, -160, -11.1], [-1, 0]], [[227, -73.5, 240.6, -46.9], [1, 0]], [[227, -26.9, 243.3, -14.4], [1, 0]],
];
export const PORTAL_TOP = 18.5;
/** The six of 103.89 m, the two of the first Saudi building, the two of the old hall. */
export const NEW_MINARETS: readonly P[] = [[-160.1, 38.9], [-159.1, -155.8], [226.4, 40.8], [226.4, -157.2], [65.3, -166.9], [0.7, -168]];
export const SAUDI_MINARETS: readonly P[] = [[76, -65.2], [-13, -65.4]];
export const MAIN_MINARET: P = [72.7, 100.8], SALAM_MINARET: P = [-7.2, 101.8];

const inside = (x: number, z: number, r: readonly P[]) => { let h = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) h = !h; } return h; };
/** The map's small houses over the stairs down to the car park, in the courts: they stand in the open, without an umbrella over them. */
const EXITS: readonly P[] = [
  [-287, -280], [-287, -225], [-286, -178], [-290, 124], [-287, 23], [-286, -78], [-215, -78], [-217, 25], [-221, 122], [-2, -226], [-221, -176], [-219, -224], [-114, -224],
  [185, -226], [282, -226], [71, -226], [281, -23], [279, -103], [179, 161], [80, 162], [-21, 160], [-122, 161], [-221, 161], [-120, 229], [-220, 229], [-19, 229], [81, 229], [181, 229],
];
/** The umbrellas of the outer courts, 25.5 m square: [x, z, height], next ones by turns 14.4 and 15.3 m high, their edges over one another. */
export const SHADE = { half: 12.75, step: 25.8 } as const;
export const SHADES: readonly [number, number, number][] = Array.from({ length: 24 }, (_, i) => -281 + i * SHADE.step).flatMap((x, i) => Array.from({ length: 20 }, (_, j) => 223.2 - j * SHADE.step).flatMap((z, j): [number, number, number][] => {
  if (z < -250) return [];
  if (x > 250 && (z > 121 || z < -200) || x > 300 && z > -10) return [];
  if (EXITS.some(([a, b]) => Math.max(Math.abs(a - x), Math.abs(b - z)) < SHADE.step / 2)) return [];
  const e = SHADE.half - 0.6; for (const u of [-1, 0, 1]) for (const v of [-1, 0, 1]) if (inside(x + u * e, z + v * e, HALL.ring)) return [];
  return [[x, z, (i + j) % 2 ? 15.3 : 14.4]];
}));

const FLOOR = 601, F: P[] = [[-312, -290], [-100, -290], [100, -290], [330, -290], [345, -150], [345, 30], [335, 150], [270, 250], [100, 252], [-100, 252], [-312, 250], [-312, 100], [-312, -100]];
const RIM: [number, number, number][] = [[-390, -370, 602.2], [-100, -390, 606.5], [120, -390, 611], [410, -370, 614.4], [420, -200, 609.5], [420, 0, 604.6], [420, 180, 599.7], [400, 330, 603.5], [200, 330, 601.2], [-100, 330, 604], [-390, 330, 605.3], [-400, 180, 600], [-400, -100, 601.4]];
/** The height data have the building's roof in them: a flat floor under the mosque and its courts, eased into the town round it. */
export const MEDINA_LEVEL: [number, number, number][][] = [F.map(([x, z]) => [x, z, FLOOR]), ...F.map((a, i): [number, number, number][] => { const j = (i + 1) % F.length; return [[a[0], a[1], FLOOR], [F[j][0], F[j][1], FLOOR], RIM[j], RIM[i]]; })];

const boxRing = ([x0, z0, x1, z1]: Box): P[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const around = ([x, z]: P, h: number): P[] => boxRing([x - h, z - h, x + h, z + h]);
export function prophetsMosqueSolids(): LandmarkSolid[] {
  const out: LandmarkSolid[] = [{ rings: [HALL.ring, ...COURTS.map(boxRing)], base: -3, top: HALL.roof }], put = (r: P[], base: number, top: number) => out.push({ rings: [r], base, top });
  for (const p of SLIDING.at) put(around(p, SLIDING.half), HALL.roof - 1, HALL.roof + 3);
  for (const [b] of PORTALS) put(boxRing(b), HALL.roof - 1, PORTAL_TOP);
  put(around([GREEN.x, GREEN.z], GREEN.r), HALL.roof - 1, 24); put(around([SILVER.x, SILVER.z], SILVER.r * 0.85), HALL.roof - 1, 18);
  for (const p of NEW_MINARETS) { put(around(p, 3.2), 10, 82); put(around(p, 1.6), 82, 98); }
  for (const p of SAUDI_MINARETS) put(around(p, 3), 10, 62);
  put(around(MAIN_MINARET, 2.7), 10, 40); put(around(SALAM_MINARET, 2.6), 10, 34);
  for (const [x, z] of SHADES) put(around([x, z], 0.75), -2, 12);
  return out;
}

export const PROPHETS_MOSQUE_ENTRY: Landmark = {
  id: 'prophets_mosque',
  name: 'Мечеть Пророка',
  city: 'Medina',
  country: 'Saudi Arabia',
  sourceRefs: [
    'OpenFreeMap tiles 14/9994/7050 and its neighbours (OSM outline 0-13 m, ten minarets, the room and drum of the Green Dome, the small dome): landmarks/prophetsMosquePlan',
    'ar.wikipedia.org (المسجد النبوي): hall 12.55 m, 27 sliding domes 14.7 m wide, 3.55 m over the roof; six minarets 103.89 m: square base 5.5 m wide to 27 m, octagon 21 m, cylinders 18 and 15 m, a crescent of 6.7 m; Green Dome 8.88 m high; 250 umbrellas, open at 14.40 and 15.30 m. SL Rasch: umbrellas 25.5 m square',
    'By eye: which bays hold the sliding domes, the two inner courts, the doorway blocks, the heights of the four older minarets, the grid of the umbrellas (not each in its own place; none over the stairs\' houses)',
    'The relief data hold the roof: a floor at 601 m is set under the mosque and its courts',
  ],
  dimensionsMeters: [417, 104, 293],
  anchor: [39.61083, 24.46833],
  heading: 0,
  bounds: [-296, -4, -284, 328, 105, 238],
  lods: [480, 1700],
  clear: [[-178, -185], [247, -185], [247, 66], [82, 66], [82, 115], [-21, 115], [-21, 68], [-178, 68]],
  level: MEDINA_LEVEL,
  collider: prophetsMosqueSolids(),
  status: 'review_needed',
  assetRequests: [],
};
