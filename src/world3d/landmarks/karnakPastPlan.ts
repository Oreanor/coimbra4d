import type { Landmark, LandmarkSolid } from './registry.ts';
import type { PastLook } from './past.ts';
import { EGYPT_ENTRIES, hallColumns, reliefAt } from './egyptPlan.ts';

// Karnak about 1200 before our era, in the first years of Sety II, on the plan of today's ruins (egyptPlan's frame:
// +x from the river into the temple, z = 7.5 the way through it). Which walls stood, how long, deep and high they
// were: Digital Karnak (UCLA / UC Santa Cruz), pages of the features; places and turns: OSM's outlines of the ruins,
// which fit those lengths within a metre. The first pylon, the great court, the temples of Ramesses III, Khonsu and
// Opet, the kiosk of Taharqo did not stand yet: the second pylon is the front. Guesses are marked so.

export type Ring = [number, number][];
type Box = [x0: number, z0: number, x1: number, z1: number];
export const ringOf = ([x0, z0, x1, z1]: Box): Ring => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

const RELIEF = { x0: -260, z0: -140, step: 20, nx: 31, heights: [-0.6,0.5,0.2,-0.3,-0.9,-1.4,-1.9,-1.9,-2.7,-2.9,-3.7,-3.9,-3,-2.9,-3.1,-3.6,-3.3,-2.6,-2.5,-3.5,-4.4,-4.4,-4.5,-5.1,-3.6,-2.5,-2.4,-2.5,-2.2,-2,-2.7,-1.8,-0.8,-0.9,-1.4,-1.9,-1.9,-1.9,-2,-2.9,-2.9,-3.3,-3.9,-3.4,-2.9,-3.4,-4.3,-5.2,-5.1,-4.9,-5.1,-5.9,-6.7,-6.8,-7.1,-5.4,-4.1,-3.1,-2.9,-2.9,-2.9,-2.9,-3.4,-2.9,-2.4,-1.9,-2,-2.5,-2.3,-1.9,-2.7,-2.9,-3.9,-4.1,-3.1,-2.9,-3.1,-4.6,-5.8,-5.9,-6.3,-5.9,-6,-6.9,-7,-6.9,-5.7,-4.6,-3.2,-2.9,-2.9,-2.9,-2.9,-3.9,-3.9,-2.9,-2.5,-2.9,-2.9,-2.8,-2.5,-3.1,-3.6,-4.3,-4.4,-2.8,-2.2,-2.7,-4.3,-5.4,-6.3,-6.9,-6.4,-5.9,-5.9,-5.8,-5.6,-4.5,-3.9,-3,-2.1,-2.2,-2.7,-2.2,-3.9,-4.2,-3.5,-2.9,-2.9,-2.9,-2.9,-2.9,-3.6,-4.4,-5.1,-4.5,-2.9,-1.3,-1.7,-3.7,-4.9,-5.9,-6.9,-6.9,-5.9,-5.8,-4.9,-4,-3.8,-3,-2.9,-2.6,-1.9,-1.9,-1.9,-3.8,-4.9,-4,-3,-2.8,-2.9,-2.9,-2.9,-3.1,-4.1,-4.9,-4.7,-2.4,-0.8,-0.6,-2.7,-4.3,-5.4,-6.2,-6.4,-6.2,-5.9,-5.1,-4.4,-4.1,-3.2,-2.9,-2.9,-2.7,-2.3,-2,-4.3,-4.9,-4.4,-3.5,-2.4,-2.4,-2.9,-2.9,-2.9,-3.1,-3.3,-3.2,-1.8,-0.3,0.1,-1.6,-3.7,-4.9,-5.9,-5.9,-5.9,-5,-4.9,-4.9,-4.1,-2.9,-2.9,-2.9,-2.9,-2.9,-2.8,-4.5,-4.9,-4,-3.3,-2,-2,-2.9,-2.9,-2.6,-2.1,-2,-1.4,-1.3,0,0,-1.5,-3.7,-5.3,-6.4,-6.5,-6.2,-5.5,-5.5,-5.3,-4.3,-3.3,-2.9,-3,-2.9,-2.9,-2.9,-3.4,-4.3,-3.8,-2.8,-1.9,-1.9,-2.3,-2.1,-1.9,-1.9,-1.6,-1,-0.6,0.7,0.2,-1.5,-4.1,-6.6,-7.5,-7,-6.4,-5.9,-5.9,-5.8,-4.8,-4,-3.7,-3.7,-2.9,-2.8,-2.3,-1.7,-3,-2.7,-2.2,-1.9,-1.9,-1.9,-1.9,-1.9,-1.8,-1.3,-0.9,-0.8,0,-0.9,-2.2,-4.4,-6.6,-7.9,-7.5,-6.8,-6.5,-6.3,-5.9,-5.4,-4.9,-4.8,-4.5,-4,-2.8,-2,-1.2,-2,-1.7,-1.2,-1.3,-1.9,-1.9,-1.9,-1.9,-1.9,-2.3,-2.3,-2.1,-2.2,-3,-4,-5.4,-6.7,-7.8,-7.8,-7,-6.9,-6.9,-6,-5.8,-4.9,-4.9,-4.6,-3.9,-2.7,-1.9,-0.2,-0.9,-0.7,-0.8,-0.9,-1.8,-1.9,-2.7,-2,-2,-2.9,-3,-3.4,-4,-5,-5.9,-6.5,-6.9,-7,-6.9,-6.9,-6.9,-6.9,-6.7,-5.9,-4.6,-4.1,-3.4,-3,-2.4,-1.9,0.9,0.6,0.4,0.6,0.1,-0.7,-1.7,-2.4,-2.2,-1.9,-2.5,-3.5,-4.2,-5.5,-5.9,-5.9,-6.7,-6.9,-6.9,-6.7,-6.2,-6.8,-7.6,-7.9,-6.1,-3.3,-2.2,-1.6,-1.1,-0.6,-1.2,1.4,1.9,1.6,1.3,1.1,1,-0.3,-1.7,-1.4,-1.8,-2,-3,-3.4,-4.1,-4.8,-5,-6.1,-6.8,-6.9,-6.6,-5.9,-6.3,-7.3,-7.2,-5.2,-1.9,-0.6,0,1,0.9,-0.2,2.1,2.1,2.1,1.8,0.8,1.1,0.7,0,-0.1,-0.4,-1.1,-2.3,-2.6,-3.4,-3.3,-3.4,-4.6,-5.3,-5.9,-6.5,-6,-5.9,-6.1,-5.6,-4.1,-1.1,0.9,1.6,2.9,2.5,1.7,2.1,2.1,1.7,0.5,-0.5,-0.1,0.8,0.2,0.1,0.1,0,-1,-1.9,-2,-2.2,-1.8,-2.4,-2.8,-4.5,-5.6,-5.3,-5.9,-5.9,-5.9,-5,-2.1,1,2.3,3.1,3.1,2.3,2.1,2,0.9,-1,-2.3,-2.4,-1.4,-0.8,-0.7,0,-0.6,-1.5,-1.9,-1.9,-1.9,-1.2,-1.1,-0.6,-2.2,-4,-4.7,-5.3,-5.8,-6.8,-5.9,-2.6,0.9,2.6,3.1,2.5,2,1.4,1.1,0.8,-1.3,-3.5,-5,-4.9,-4.2,-2.2,-1.2,-1.6,-1.9,-1.9,-1.7,-1.2,-0.7,-0.8,0.1,-0.3,-2.3,-3.3,-4.2,-5.5,-7.1,-6.7,-3,0.9,2.9,3.1,2.9,2.4,0.6,0.2,0.4,-1.2,-3.8,-6.1,-6.2,-5.1,-2.9,-2,-2.6,-2.5,-1.6,-0.5,0.2,0.5,0.3,0.2,0.1,-1,-1.7,-3,-4.5,-6.1,-6.7,-3.7,-0.3,2.3,3.8,3,1.9,0.1,0.1,-0.2,-1.6,-3.8,-5.4,-4.7,-3.5,-2.2,-1.9,-2.8,-2.7,-1.2,0.3,1.8,2.3,1.9,1,0.1,0,-0.2,-0.9,-2.5,-4.4,-5.3,-5.1,-3,-1.3,1.2,1.7,0.9,0.1,0.1,0,-1.3,-3.6,-3.8,-2.5,-0.7,-0.5,-1.2,-2,-1.8,-0.7,0.8,2.4,3.1,3,1.9,0.5,0.1,0.1,0.1,-1.4,-3.5,-5.5,-6.4,-6.2,-4.2,-1.3,-0.4,-0.2,0.1,0.2,0.4,-0.9,-2.5,-2.7,-1.6,-0.4,-0.1,-0.8,-1.7,-1.7,-0.2,0.6,1.9,2.2,2.9,2.5,1,0.6,0.9,0,-1.2,-3,-5.1,-6.2,-6.9,-5.3,-2.9,-1.1,-0.8,0.6,1.2,1.6,0.9,-0.4,-1.2,-1.9,-2,-1.5,-1.5,-1.8,-1.7,-1.4,-0.9,-0.4,0.3,1.6,2.1,1.6,1.3,1.1,0.4,-1.3,-2.6,-3.5,-4.8,-6.4,-5.3,-2.7,-0.3,0.3,0.5,1.5,2.1,1.5,0.5,-1.4,-2.7,-3.2,-3,-3.3,-3,-2.5,-2.1,-1.9,-1.8,-0.9,1,2,2.2,2.1,1.9,0.3,-1.1,-1.4,-2,-3.5,-5.1,-4.8,-2.6,-0.2,1.1,-0.7,-0.1,0.6,0.6,0.2,-1.6,-3.7,-3.9,-3.9,-3.9,-3.9,-3.3,-2.6,-1.8,-1,-0.2,1.1,2.1,3.1,2.5,1.4,0.2,-0.4,-0.7,-0.9,-2.4,-4.5,-4.3,-3.1,-1.2,0.5,-1.5,-0.9,-0.8,-0.9,-1.2,-2.5,-3.5,-3.9,-3.9,-3.8,-3.9,-2.6,-2,-1.5,-0.9,1,2.1,2.7,3,2.4,0.9,0.8,1,0.7,0.2,-0.7,-3.1,-4,-3.6,-2.5,-1.7,-2.1,-1,-0.9,-0.9,-1,-1.6,-2.9,-3.5,-3,-2.6,-2,-1.4,-1.2,-1.3,-0.5,1.7,3.1,3.1,2.5,1.1,0,0.6,0.8,0.8,1.1,0.4,-1.1,-2.6,-3.6,-3.8,-3.4] };
/** the lake's bed by itself, closer */
const LAKE_RELIEF = { x0: 100, z0: 90, step: 10, nx: 15, heights: [-6.9,-6.9,-6.9,-6.9,-6.7,-6.8,-6.9,-7,-7.2,-7.5,-7.5,-7.1,-6.1,-4.8,-4.1,-6.9,-6.9,-6.7,-6.5,-6.2,-6.3,-6.8,-7.1,-7.6,-7.9,-7.9,-7.2,-6.1,-4.7,-3.3,-6.9,-6.9,-6.5,-6,-5.9,-6,-6.6,-7.1,-7.6,-7.9,-7.9,-7.3,-5.8,-4.2,-2.6,-6.9,-6.9,-6.6,-6.1,-5.9,-5.9,-6.3,-6.8,-7.3,-7.6,-7.2,-6.6,-5.2,-3.6,-1.9,-6.6,-6.7,-6.8,-6.3,-5.9,-5.9,-6,-6.5,-6.7,-6.6,-6.2,-5.7,-4.7,-2.7,-1,-5.9,-6.2,-6.5,-6.2,-6,-5.9,-5.9,-6.1,-6.1,-5.9,-5.6,-5,-4.1,-2.5,-1.1,-5.3,-5.9,-6,-5.9,-5.8,-5.9,-5.9,-5.9,-5.9,-5.8,-5.3,-4.9,-4.4,-3.3,-1.7,-4.5,-5.3,-5.6,-5.4,-5.3,-5.7,-5.9,-5.9,-5.9,-6,-5.9,-5.7,-5,-3.8,-2.1,-3.5,-4.3,-5,-4.9,-5,-5.5,-5.9,-5.9,-6,-6.3,-6.7,-6.3,-5.5,-4.1,-2.4,-2.2,-3.3,-4,-4.5,-4.7,-5.1,-5.3,-5.5,-5.8,-6.4,-6.8,-6.5,-5.9,-4.4,-2.6,-1.1,-2.2,-3,-3.7,-4,-4.3,-4.6,-5,-5.7,-6.6,-6.9,-7,-6.1,-4.7,-2.9] };
/** the ground over the anchor's (m) */
export const karnakPastGround = (x: number, z: number) => reliefAt(RELIEF, x, z);
export const lakeGround = (x: number, z: number) => reliefAt(LAKE_RELIEF, x, z);

/** Where a part stands and which way its front looks: deg 0 to +z, 90 to +x. */
export type Spot = { x: number; z: number; deg: number };
/** A point of a part's own frame (u to the right along the front seen from behind it, v out of the front) on the plan. */
export const put = (s: Spot, u: number, v: number): [number, number] => {
  const a = s.deg * Math.PI / 180, c = Math.cos(a), n = Math.sin(a);
  return [s.x + u * c + v * n, s.z - u * n + v * c];
};
export const putBox = (s: Spot, u0: number, v0: number, u1: number, v1: number): Ring => [put(s, u0, v0), put(s, u1, v0), put(s, u1, v1), put(s, u0, v1)];

/** A pylon: half its length and depth at the foot, half the way through, the towers' height, the gate's between them, its opening, how many masts before each tower. */
export type Pylon = { name: string; spot: Spot; half: number; deep: number; gap: number; h: number; gate: number; open: number; masts: number };
export const AXIS = 7.5;
export const LEAN = 0.062;
export const PYLONS = {
  // the gate of the second is given as 29.5 m, its towers are lost: a little over it (guess)
  2: { name: 'II', spot: { x: -20.25, z: AXIS, deg: -90 }, half: 55, deep: 7.2, gap: 4.7, h: 32, gate: 28.5, open: 20.5, masts: 4 },
  3: { name: 'III', spot: { x: 45.4, z: AXIS, deg: -90 }, half: 46.5, deep: 5.4, gap: 3.9, h: 28, gate: 22, open: 15, masts: 0 },
  4: { name: 'IV', spot: { x: 61.6, z: AXIS, deg: -90 }, half: 31.3, deep: 3.6, gap: 3.4, h: 23.5, gate: 18, open: 12.5, masts: 0 },
  5: { name: 'V', spot: { x: 91, z: AXIS, deg: -90 }, half: 18.2, deep: 3.6, gap: 3, h: 17.5, gate: 14, open: 9.5, masts: 0 },
  6: { name: 'VI', spot: { x: 106, z: AXIS, deg: -90 }, half: 7.9, deep: 2.1, gap: 2.4, h: 12.5, gate: 10, open: 7, masts: 0 },
  7: { name: 'VII', spot: { x: 46.4, z: 121.7, deg: 0 }, half: 31.7, deep: 5.4, gap: 3.4, h: 26, gate: 17.5, open: 12, masts: 1 },
  8: { name: 'VIII', spot: { x: 48.5, z: 170.1, deg: 0 }, half: 23.9, deep: 4.7, gap: 2.6, h: 21, gate: 15, open: 10.5, masts: 2 },
  9: { name: 'IX', spot: { x: 58.6, z: 253.4, deg: 5 }, half: 32.8, deep: 5.95, gap: 3.1, h: 26.1, gate: 18.5, open: 13, masts: 3 },
  10: { name: 'X', spot: { x: 71.8, z: 351.6, deg: 3.3 }, half: 33.4, deep: 5.9, gap: 3.2, h: 21, gate: 15.6, open: 11, masts: 2 },
} as const satisfies Record<number, Pylon>;

/** The columned hall between the second and the third: columns by hallColumns; roofs of the sides and of the middle, their walls. */
export const HALL = { x: [-13.2, 40.4], z: [-45, 60], wall: 2.4, side: { beam: 13.6, roof: 15.2, top: 16.2 }, nave: { off: 10.9, beam: 21, roof: 22.6, top: 23.8 }, door: { x: 13.5, half: 2, h: 7 } } as const;
export { hallColumns };

/** Stone walls with nothing on their run but a door or two: ends, height, thickness; doors by the way from the first end (m), 4 m wide. */
export type Run = { a: [number, number]; b: [number, number]; h: number; thick: number; doors?: number[] };
export const DOOR = { half: 2, h: 5.2 } as const;
export const RUNS: { inner: Run[]; south: Run[] } = {
  // the girdle Thutmose III built round the heart of the temple, carved outside under Ramesses II
  inner: [
    { a: [50.8, -37.4], b: [236.6, -37.4], h: 9.6, thick: 2.4 }, { a: [50.8, 56.6], b: [236.6, 56.6], h: 9.6, thick: 2.4, doors: [51] },
    { a: [235.4, -36.2], b: [235.4, 55.4], h: 9.6, thick: 2.4 },
  ],
  // the courts between the southern pylons (heights by eye)
  south: [
    { a: [26, 60], b: [26, 116.4], h: 9, thick: 3 }, { a: [70, 60], b: [70, 116.4], h: 9, thick: 3 },
    { a: [25.6, 127], b: [25.6, 165.6], h: 8, thick: 2.4, doors: [20] }, { a: [71.4, 127], b: [71.4, 165.6], h: 8, thick: 2.4 },
    { a: [26.4, 174.8], b: [28.6, 250.6], h: 7.5, thick: 2.2 }, { a: [70.6, 174.8], b: [85.4, 245.4], h: 7.5, thick: 2.2, doors: [36] },
    { a: [33, 261.5], b: [40.6, 347.8], h: 7.5, thick: 2.2, doors: [42] }, { a: [89.6, 256.8], b: [99, 277.4], h: 7.5, thick: 2.2 }, { a: [104.6, 319], b: [103.6, 344], h: 7.5, thick: 2.2 },
  ],
};

/** Flat-roofed blocks of rooms: a box, its height; `front`: pillars before that side. */
export type Block = { box: Box; h: number; front?: 'w' | 'e' };
export const BLOCKS: Block[] = [
  // the hall of Thutmose I and III round the obelisks of Hatshepsut, in two halves by the way
  { box: [65.4, -24, 87.4, 3.6], h: 12.6 }, { box: [65.4, 11.4, 87.4, 39], h: 12.6 },
  // courts and store rooms by the fifth and sixth pylons, the boat's shrine, the palace of Maat
  { box: [95, -28, 135, -1.6], h: 8.4 }, { box: [95, 16.6, 135, 43], h: 8.4 }, { box: [113, 4, 130.4, 11], h: 7.4, front: 'w' },
  // the temple of the Middle Kingdom, of white limestone
  { box: [147, -12.5, 186, 27.5], h: 7, front: 'w' },
  // the Akhmenu of Thutmose III, its pillared hall raised over the rooms round it
  { box: [191, -24.5, 231, 53], h: 8.2 },
];
export const FESTIVAL = { box: [193, -10, 206.4, 34] as Box, h: 11 };
/** the bridge of roof over the way between the two halves of the obelisks' hall */
export const LINK = { box: [70.5, 3.6, 86, 11.4] as Box, y: [9.4, 11.8] as const };

/** The temple against the back wall and that of the "hearing ear" by the eastern gate. */
export const CONTRA = { box: [236.6, -0.3, 244.8, 15.3] as Box, h: 6.4 };
export const EASTERN = { box: [265, -5.5, 290.5, 26.5] as Box, h: 7.2 };

/** Obelisks: middle, height, half side at the foot. One of each pair of Thutmose I and Hatshepsut still stands; the others by their bases, some places by eye. */
export const OBELISKS = [
  { x: 54.2, z: 14, h: 21.7, r: 0.95 }, { x: 54.2, z: 1, h: 21.7, r: 0.95 }, { x: 54.2, z: 23, h: 28, r: 1.2 }, { x: 54.2, z: -8, h: 28, r: 1.2 },
  { x: 69, z: 0.6, h: 29.6, r: 1.25 }, { x: 69, z: 14.4, h: 29.6, r: 1.25 }, { x: 242, z: -7.5, h: 28, r: 1.2 }, { x: 242, z: 22.5, h: 28, r: 1.2 },
  { x: 259, z: 10.5, h: 33, r: 1.45 },
  { x: 35.5, z: 131.5, h: 26, r: 1.15 }, { x: 57.3, z: 131.5, h: 26, r: 1.15 },
] as const;

/** Before the front: the triple shrine Sety II had just built for the gods' boats, its front to the south; the rams; the quay. */
export const SHRINE = { spot: { x: -99, z: -21.8, deg: 0 } as Spot, half: 10.5, deep: 8.2, h: 7.1 };
export const RAMS = { from: -192, to: -40, pitch: 4, off: 8.6 } as const;
export const QUAY = { box: [-214, -0.5, -200, 15.5] as Box, h: 1.3, obelisks: [[-201.5, 1.4], [-201.5, 13.6]] as [number, number][] };
/** Standing kings: foot, height, which way they look (deg as in Spot). */
export const COLOSSI = [
  { x: -31.4, z: -1.2, h: 11, deg: -90 }, { x: -31.4, z: 16.2, h: 11, deg: -90 },
  { x: 41, z: 178, h: 9, deg: 0 }, { x: 56, z: 178, h: 9, deg: 0 }, { x: 61.6, z: 362.5, h: 15, deg: 3.3 }, { x: 80.4, z: 361.5, h: 15, deg: 3.3 },
] as const;
/** The jubilee house of Amenhotep II as Horemheb rebuilt it: a row of square pillars to the court. */
export const EDIFICE = { spot: { x: 110.8, z: 298.2, deg: -98.5 } as Spot, half: 18.5, deep: 10, h: 6.6, pillars: 14 };

/** The sacred lake: the outer edge of its steps (OSM's outline). */
export const LAKE = { ring: [[104.6, 96.8], [237.4, 106], [233, 187], [104.6, 175.4]] as Ring, kerb: 1.5, steps: 5, rim: 1.3, water: 0.45 };
/** A point of the lake: s, t from 0 to 1 along and across, `inset` metres in from the edge. */
export function lakeAt(s: number, t: number, inset = 0): [number, number] {
  const [a, b, c, d] = LAKE.ring, u = (inset + s * (130 - 2 * inset)) / 130, w = (inset + t * (80 - 2 * inset)) / 80;
  const mix = (p: [number, number], q: [number, number], k: number): [number, number] => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
  return mix(mix(a, b, u), mix(d, c, u), w);
}

/** The mud-brick wall of Thutmose III's time, still in use: 6 m thick, a bastion every 17 m. Where it ran on the north and the south is known only roughly. */
export const BRICK = { h: 10, half: 3, bay: 17, out: 1.6, bastion: 3.4,
  lines: [
    [[-19, -50], [-19, -112], [293, -112], [293, 7]], [[293, 14], [293, 206], [245, 236], [92, 250.2]], [[26, 256], [-19, 246], [-19, 65]],
  ] as Ring[],
  /** ways through: on which line and leg, how far along (m), half their width */
  gates: [{ line: 0, leg: 1, at: 131, half: 2.6 }, { line: 1, leg: 0, at: 60, half: 2.6 }, { line: 2, leg: 1, at: 90, half: 2.6 }], gate: 6.4,
};
/** The wall cut into rigid pieces between its bastions: from, to, the ground under each; `gate`: a way through in its middle. */
export type BrickPiece = { a: [number, number]; b: [number, number]; out: [number, number]; lift: number; gate: number };
export const brickPieces = (): BrickPiece[] => BRICK.lines.flatMap((line, l) => line.slice(1).flatMap((to, leg) => {
  const from = line[leg], dx = to[0] - from[0], dz = to[1] - from[1], len = Math.hypot(dx, dz), ux = dx / len, uz = dz / len;
  const at = (d: number): [number, number] => [from[0] + ux * d, from[1] + uz * d], cuts = [0], gates = BRICK.gates.filter((g) => g.line === l && g.leg === leg);
  const stops = [...gates.flatMap((g) => [g.at - 6, g.at + 6]), len];
  for (const s of stops) { const start = cuts[cuts.length - 1], n = Math.max(1, Math.round((s - start) / BRICK.bay)); for (let i = 1; i <= n; i++) cuts.push(start + (s - start) * i / n); }
  return cuts.slice(1).map((d, i) => {
    const e = cuts[i], m = at((d + e) / 2), gate = gates.find((g) => Math.abs(g.at - (d + e) / 2) < 0.1);
    return { a: at(e), b: at(d), out: [uz, -ux] as [number, number], lift: karnakPastGround(...m), gate: gate ? gate.half : 0 };
  });
}));

/** the ground a pylon, a wall, a block stands level on */
export const liftOf = (x: number, z: number) => karnakPastGround(x, z);
const mid = (b: readonly number[]): [number, number] => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];

export function pylonSolids(p: Pylon, lift: number): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], n = 3;
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const y0 = p.h * i / n, y1 = p.h * (i + 1) / n, d = LEAN * (y0 + y1) / 2, u0 = p.gap, u1 = p.half - d;
    out.push({ rings: [putBox(p.spot, s > 0 ? u0 : -u1, -p.deep + d, s > 0 ? u1 : -u0, p.deep - d)], base: i ? y0 : -8, top: y1, lift });
  }
  out.push({ rings: [putBox(p.spot, -p.gap, -p.deep, p.gap, p.deep)], base: p.open, top: p.gate, lift });
  return out;
}
export function runPieces(r: Run) {
  const dx = r.b[0] - r.a[0], dz = r.b[1] - r.a[1], len = Math.hypot(dx, dz), spot: Spot = { x: (r.a[0] + r.b[0]) / 2, z: (r.a[1] + r.b[1]) / 2, deg: -Math.atan2(dz, dx) * 180 / Math.PI };
  const doors = (r.doors ?? []).map((d) => d - len / 2).sort((p, q) => p - q);
  const walls: [number, number][] = []; let from = -len / 2;
  for (const d of doors) { walls.push([from, d - DOOR.half]); from = d + DOOR.half; }
  walls.push([from, len / 2]);
  return { spot, len, doors, walls };
}
export function runSolids(r: Run, lift: number): LandmarkSolid[] {
  const { spot, doors, walls } = runPieces(r), t = r.thick / 2;
  return [...walls.map(([u0, u1]): LandmarkSolid => ({ rings: [putBox(spot, u0, -t, u1, t)], base: -8, top: r.h, lift })),
    ...doors.map((d): LandmarkSolid => ({ rings: [putBox(spot, d - DOOR.half, -t, d + DOOR.half, t)], base: DOOR.h, top: r.h, lift }))];
}
const solid = (b: Box, top: number, lift: number, base = -8): LandmarkSolid => ({ rings: [ringOf(b)], base, top, lift });
const square = (x: number, z: number, r: number): Box => [x - r, z - r, x + r, z + r];
export const runLift = (r: Run) => liftOf((r.a[0] + r.b[0]) / 2, (r.a[1] + r.b[1]) / 2);
const pylonLift = (p: Pylon) => liftOf(p.spot.x, p.spot.z);
const obelisk = (o: { x: number; z: number; h: number; r: number }, lift = liftOf(o.x, o.z)) => solid(square(o.x, o.z, o.r * 1.5), o.h, lift);

/** the obelisks round Hatshepsut's hall stand on its floor */
export const obeliskLift = (o: { x: number; z: number }) => o.x === 69 ? liftOf(...mid(BLOCKS[0].box)) : liftOf(o.x, o.z);

function frontSolids(): LandmarkSolid[] {
  const H = HALL, lift = liftOf(13.6, AXIS), [x0, x1] = H.x, [z0, z1] = H.z, D = H.door, out = [...pylonSolids(PYLONS[2], pylonLift(PYLONS[2])), ...pylonSolids(PYLONS[3], pylonLift(PYLONS[3]))];
  for (const [a, b] of [[z0, z0 + H.wall], [z1 - H.wall, z1]]) out.push(solid([x0, a, D.x - D.half, b], H.side.top + 1.4, lift), solid([D.x + D.half, a, x1, b], H.side.top + 1.4, lift), solid([D.x - D.half, a, D.x + D.half, b], H.side.top + 1.4, lift, D.h));
  for (const [a, b] of [[z0, AXIS - H.nave.off - 1], [AXIS + H.nave.off + 1, z1]]) out.push(solid([x0, a, x1, b], H.side.top, lift, H.side.beam));
  out.push(solid([x0, AXIS - H.nave.off - 1, x1, AXIS + H.nave.off + 1], H.nave.top, lift, H.nave.beam));
  for (const s of [-1, 1]) out.push(solid([x0, AXIS + s * H.nave.off - 1, x1, AXIS + s * H.nave.off + 1], H.nave.top, lift, H.side.beam));
  for (const c of hallColumns()) out.push(solid(square(c.x, c.z, c.r), c.h > 15 ? H.nave.beam : H.side.beam, lift));
  const S = SHRINE, sl = liftOf(S.spot.x, S.spot.z);
  out.push({ rings: [putBox(S.spot, -S.half, -S.deep, S.half, S.deep)], base: -8, top: S.h, lift: sl });
  for (const s of [-1, 1]) for (let x: number = RAMS.from; x <= RAMS.to; x += 16) { const to = Math.min(RAMS.to, x + 12), z = AXIS + s * RAMS.off; out.push(solid([x - 0.8, z - 1.9, to + 0.8, z + 1.9], 2.6, liftOf((x + to) / 2, z))); }
  out.push(solid(QUAY.box, QUAY.h, liftOf(...mid(QUAY.box))));
  for (const [x, z] of QUAY.obelisks) out.push(solid(square(x, z, 0.5), 5, liftOf(...mid(QUAY.box))));
  for (const c of COLOSSI.slice(0, 2)) out.push(solid(square(c.x, c.z, c.h * 0.15), c.h, liftOf(c.x, c.z)));
  return out;
}
function innerSolids(): LandmarkSolid[] {
  const out = [4, 5, 6].flatMap((n) => pylonSolids(PYLONS[n as 4], pylonLift(PYLONS[n as 4])));
  for (const r of RUNS.inner) out.push(...runSolids(r, runLift(r)));
  for (const b of BLOCKS) out.push(solid(b.box, b.h, liftOf(...mid(b.box))));
  out.push(solid(FESTIVAL.box, FESTIVAL.h, liftOf(...mid(BLOCKS[6].box))), solid(LINK.box, LINK.y[1], liftOf(...mid(BLOCKS[0].box)), LINK.y[0]));
  for (const c of [CONTRA, EASTERN]) out.push(solid(c.box, c.h, liftOf(...mid(c.box))));
  for (const o of OBELISKS.slice(0, 9)) out.push(obelisk(o, obeliskLift(o)));
  return out;
}
function southSolids(): LandmarkSolid[] {
  const out = [7, 8, 9, 10].flatMap((n) => pylonSolids(PYLONS[n as 7], pylonLift(PYLONS[n as 7])));
  for (const r of RUNS.south) out.push(...runSolids(r, runLift(r)));
  for (const o of OBELISKS.slice(9)) out.push(obelisk(o));
  for (const c of COLOSSI.slice(2)) out.push(solid(square(c.x, c.z, c.h * 0.15), c.h, liftOf(c.x, c.z)));
  const E = EDIFICE;
  out.push({ rings: [putBox(E.spot, -E.half, -E.deep, E.half, E.deep)], base: -8, top: E.h, lift: liftOf(E.spot.x, E.spot.z) });
  // the kerb of the lake, in pieces that follow the ground
  for (const [n, at] of [[13, (k: number, i: number) => lakeAt(k, 0, i)], [13, (k: number, i: number) => lakeAt(k, 1, i)], [8, (k: number, i: number) => lakeAt(0, k, i)], [8, (k: number, i: number) => lakeAt(1, k, i)]] as [number, (k: number, i: number) => [number, number]][])
    for (let i = 0; i < n; i++) { const ring = [at(i / n, 0), at((i + 1) / n, 0), at((i + 1) / n, LAKE.kerb), at(i / n, LAKE.kerb)] as Ring; out.push({ rings: [ring], base: -3, top: LAKE.rim, lift: lakeGround((ring[0][0] + ring[2][0]) / 2, (ring[0][1] + ring[2][1]) / 2) }); }
  return out;
}
function brickSolids(): LandmarkSolid[] {
  return brickPieces().flatMap((p): LandmarkSolid[] => {
    const len = Math.hypot(p.b[0] - p.a[0], p.b[1] - p.a[1]), ux = (p.b[0] - p.a[0]) / len, uz = (p.b[1] - p.a[1]) / len, [nx, nz] = p.out, h = BRICK.half;
    const part = (d0: number, d1: number, base: number): LandmarkSolid => ({ rings: [[[d0, -h], [d1, -h], [d1, h], [d0, h]].map(([d, o]) => [p.a[0] + ux * d + nx * o, p.a[1] + uz * d + nz * o] as [number, number])], base, top: BRICK.h, lift: p.lift });
    return p.gate ? [part(0, len / 2 - p.gate, -8), part(len / 2 + p.gate, len, -8), part(len / 2 - p.gate, len / 2 + p.gate, BRICK.gate)] : [part(0, len, -8)];
  });
}
export const karnakPastSolids = () => [...frontSolids(), ...innerSolids(), ...southSolids(), ...brickSolids()];

const today = EGYPT_ENTRIES.find((l) => l.id === 'karnak')!;
type Part = { piece?: string; collider: LandmarkSolid[]; low: number; top: number; lods: [number, number]; clear?: Ring; clearRings?: Ring[]; about: string };
const SOURCES = [
  'Digital Karnak (UCLA / UC Santa Cruz, digitalkarnak.ucsc.edu): what stood in the 19th Dynasty; pylons II (towers 46.4 by 14.6 m, gate 29.5 m), III (28 m high), IV (62.6 by 10.5, 23.5 m), V (36.4 by 7.7), VI (15.7 by 4.2, 12.5 m), VII (63.2 by 10.6, 26 m), VIII (47.7 by 9.3, 21 m), IX (65.6 by 11.9, 26.1 m), X (66.6 by 12, 21 m); the hall 103 by 52 m, 24 m high; the Akhmenu 77.5 by 40 m; Sety II\'s shrine 21 by 16.5 by 7.1 m; the lake 128 by 83 m; the brick wall 6 m thick with a bastion every 17 m',
  'OpenFreeMap tiles and Nominatim (OSM): the places and turns of the pylons, walls and the lake',
];
function part({ piece, low, top, clear, about, ...rest }: Part): Landmark {
  const all = rest.collider.flatMap((s) => s.rings[0]), xs = all.map((p) => p[0]), zs = all.map((p) => p[1]), r = (v: number, up: number) => Math.round(v) + up;
  const bounds: Landmark['bounds'] = [r(Math.min(...xs), -3), low, r(Math.min(...zs), -3), r(Math.max(...xs), 3), top, r(Math.max(...zs), 3)];
  return { id: `karnak@-1200${piece ? `-${piece}` : ''}`, name: today.name, city: today.city, country: today.country, anchor: today.anchor, heading: today.heading, sourceRefs: [...SOURCES, about],
    dimensionsMeters: [bounds[3] - bounds[0], top, bounds[5] - bounds[2]], bounds, clear: clear ?? [], ...rest, status: 'review_needed', assetRequests: [] };
}

export const KARNAK_PAST: PastLook[] = [{
  of: 'karnak', year: -1200, about: true,
  shows: [
    part({ collider: frontSolids(), low: -14, top: 41, lods: [320, 1000], clear: ringOf([-242, -236, 82, 376]), clearRings: [ringOf([82, -140, 338, 376])],
      about: 'guesses: the height of the second pylon\'s towers, the pictures on them and all colours, the rams already standing here (Digital Karnak has Pinedjem bring them about 1050, others Ramesses II), the size of the two colossi, the quay' }),
    part({ piece: 'inner', collider: innerSolids(), low: -16, top: 34, lods: [260, 900], about: 'guesses: the heights of the rooms, the girdle wall and pylon V; the obelisks but two are by their bases, some places by eye' }),
    part({ piece: 'south', collider: southSolids(), low: -14, top: 34, lods: [280, 950], about: 'guesses: the heights of the court walls, the colossi; the lake keeps today\'s ground, its water lies over it' }),
    part({ piece: 'wall', collider: brickSolids(), low: -16, top: 14, lods: [240, 800], about: 'guesses: where the wall ran north and south, its height, its gates' }),
  ],
}];
