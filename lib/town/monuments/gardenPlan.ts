// The Botanical Garden on its slope: where its levels lie and how high, as numbers only. The builders (botanicGarden.ts) draw them, scripts/land.mjs keeps the
// land under them and stands the plants on them. Metres from the forum, z south; heights over the sea.
// Lines and levels: the laser survey of 2024 (DGT, 0.5 m), good to some 0.3 m; the drawing of 1857 has the same levels, so they serve for every year since.
// The plans they were compared with are in sites/coimbra-timeline/dossiers/jardim-botanico.md.

export type P2 = readonly [number, number];
/** [z, value] with z rising; between two of them it runs straight. */
export type Line = readonly P2[];
/** A level piece of the garden: from its west edge to its east edge (x at a z), and how high it lies there. */
export type Deck = { id: string; from: number; to?: number; w: Line; e: Line; y: Line };

export const on = (line: Line, z: number) => {
  if (line.length < 2) return line[0][1];
  let i = 1; while (i < line.length - 1 && line[i][0] < z) i++;
  const [a, b] = [line[i - 1], line[i]], t = b[0] - a[0] < 1e-6 ? 1 : Math.max(0, Math.min(1, (z - a[0]) / (b[0] - a[0])));
  return a[1] + (b[1] - a[1]) * t;
};
const line = (...p: number[]): Line => Array.from({ length: p.length / 2 }, (_, i) => [p[2 * i], p[2 * i + 1]] as const);
const level = (y: number) => line(0, y);

// The long walls, from north to south, and the railing: x at a z.
export const WALL_C = line(258.5, 385.6, 515.3, 446.7), WALL_B = line(266, 403.5, 511.5, 461), WALL_A = line(273, 422, 535, 480), WALL_U = line(279, 439.5, 545, 495);
export const RAILING_NORTH: readonly P2[] = [[446.2, 277.1], [460.5, 342.4]], RAILING_SOUTH: readonly P2[] = [[461.9, 348.8], [506.2, 568.7]];
const RAILING = line(277.1, 446.2, 342.4, 460.5, 348.8, 461.9, 568.7, 506.2);
const at = (wall: Line, ...zs: number[]) => zs.flatMap((z) => { const [[z0, x0], [z1, x1]] = [wall[0], wall[wall.length - 1]]; return [z, x0 + (x1 - x0) * (z - z0) / (z1 - z0)]; });

export const Y_C = line(258, 79.1, 285, 78.6, 300, 78.35, 372, 78.3, 415, 78.5, 435, 78.9, 460, 79.6, 480, 80, 512, 80.7);
export const Y_B = line(266, 81.2, 285, 80.95, 345, 81.5, 415, 82.1, 460, 82.9, 512, 83.9);
export const Y_A = line(273, 83, 285, 83.5, 335, 84.3, 415, 85.2, 460, 86, 500, 86.8, 535, 87.4);
export const Y_U = line(277, 85.45, 300, 85.9, 345, 86.5, 390, 87.1, 440, 88, 500, 89, 546, 89.8, 569, 90.15);
/** The square, the walk and the parterres round it, the terrace of the glasshouse. */
export const SQUARE = 73, WALK = 76, HOUSE = 78.3;

/** The corners of the square within its walls: north-west, north-east, south-east, south-west. */
export const CORNERS: readonly P2[] = [[313.5, 335], [390.5, 315.7], [412.7, 403.7], [335.6, 423.1]];
const [NW, NE, SE, SW] = CORNERS.map(([x, z]): P2 => [z, x]);
/** The half-round bay opposite the portico, north to south. */
export const RECESS = line(347.5, 406.8, 348.5, 411.5, 352, 415.5, 358.5, 418, 364, 416.5, 367.5, 412.5, 368.5, 411.8);

export const DECKS: readonly Deck[] = [
  { id: 'square', from: 1774, w: [NE, NW, SW], e: [NE, SE, SW], y: level(SQUARE) },
  { id: 'bastion', from: 1791, w: line(401.7, 323, 424.5, 328.6), e: line(401.7, 328.9, 423.1, 334.2, 424.5, 328.6), y: level(SQUARE) },
  { id: 'north-parterre', from: 1801, w: [[302, 395.9], [303, 388], [321.6, 312], NW], e: [[302, 395.9], [315.7, 399.2], [315.71, 390.5], NW], y: level(WALK) },
  { id: 'walk', from: 1801, w: [NE, SE], e: line(...at(WALL_C, 315.7, 403.7)), y: level(WALK) },
  { id: 'south-parterre', from: 1801, w: [SE, SW, [437, 338]], e: line(...at(WALL_C, 403.7, 412.3), 412.7, 421, 437, 338), y: level(WALK) },
  { id: 'south-west', from: 1801, w: line(429, 371, 437, 338, 444, 341), e: line(429, 371, 437, 375, 444, 341), y: level(79.4) },
  { id: 'glasshouse-terrace', from: 1855, w: line(283, 382, 299, 313, 299.2, 302, 300, 290, 310, 290, 322, 300), e: line(283, 382, 292, 386, 292.01, 393.6, 302, 395.9, 303, 388, 321.6, 312, 322, 311.5), y: level(HOUSE) },
  { id: 'behind-glasshouse', from: 1855, w: line(274, 381, 292.6, 301, 299, 313), e: line(274, 381, 279.4, 383, 283, 382, 299, 313), y: level(80.4) },
  { id: 'landing', from: 1855, w: line(279.4, 382.6, 292, 386), e: line(...at(WALL_C, 279.4, 292)), y: level(80.8) },
  { id: 'walk-top', from: 1855, w: line(262, 379, 274, 381, 279.4, 382.6), e: line(...at(WALL_C, 262, 279.4)), y: level(84.2) },
  // the ground above the walls on the north, towards the college of São Bento and the aqueduct
  { id: 'grove', from: 1855, w: line(262, 379, 281, 298, 292.6, 301), e: line(262, 379, 274, 381, 292.6, 301), y: level(84.2) },
  { id: 'north-strip', from: 1822, w: line(254.4, 382, 261, 385.6, 266.5, 403.4, 273, 421.9, 279, 439.4), e: line(254.4, 382, 277.1, 446.2, 279, 439.5), y: line(254, 84.4, 262, 84.8, 279, 85.4) },
  // outside the garden's north wall, 10 m of the bank the aqueduct stands on: the third terrace lies five metres lower close behind the wall, and the drawn land, whose
  // points are up to twenty metres apart, cannot fall so fast: a pit would come out under the arches. Its height is the hill's own (laser survey, good to some 0.3 m)
  { id: 'verge', from: 1822, w: line(246.4, 389.3, 255.7, 386, 271.3, 430), e: line(246.4, 389.3, 256.6, 418.2, 266.1, 431.8, 271.3, 430), y: line(246, 84.95, 252, 84.75, 257, 84.6, 272, 84.6) },
  { id: 'recess', from: 1822, w: line(...at(WALL_C, 347.5, 368.5)), e: RECESS, y: level(76.2) },
  { id: 'c', from: 1822, w: [...line(...at(WALL_C, 261, 347.4)), ...RECESS, ...line(...at(WALL_C, 368.6, 412.3))], e: line(261, 386.4, ...at(WALL_B, 266.5, 412.3)), y: Y_C },
  { id: 'c-south', from: 1822, w: line(...at(WALL_C, 412.3), 412.7, 421, 429, 371, 450, 381.5, 476, 393, 523.5, 402.5), e: line(...at(WALL_B, 412.3, 511.4), 523.5, 402.5), y: Y_C },
  { id: 'b', from: 1822, w: line(...at(WALL_B, 266.5, 511.4)), e: line(266.5, 403.7, ...at(WALL_A, 273, 511.4)), y: Y_B },
  { id: 'south-1', from: 1822, w: line(511.4, 460.9, 523.5, 402.5, 546, 409.5), e: line(...at(WALL_A, 511.4, 534.5), 534.6, 478, 539.5, 446, 546, 409.5), y: level(84.1) },
  { id: 'a-north', from: 1822, w: line(...at(WALL_A, 273, 341.5)), e: line(273, 422, ...at(WALL_U, 279, 337), 341.5, 437.2), y: Y_A },
  { id: 'forecourt', from: 1822, w: line(337, 451.6, 341.5, 437.2, 361, 441.5), e: line(...at(WALL_U, 337, 359.5), 361, 441.5), y: Y_U },
  { id: 'a-south', from: 1822, w: line(359.5, 456.3, 361, 441.5, ...at(WALL_A, 361.1, 534.5)), e: line(...at(WALL_U, 359.5, 534.5)), y: Y_A },
  { id: 'south-2', from: 1822, w: line(534.5, 479.8, 539.5, 446, 546, 409.5, 558, 412), e: line(...at(WALL_U, 534.5, 545.5), 552.5, 449, 558, 412), y: level(87.6) },
  { id: 'upper-walk', from: 1822, w: line(277.1, 446.1, ...at(WALL_U, 279, 545.5)), e: line(277.1, 446.2, 342.4, 460.5, 348.8, 461.9, 545.5, 501.5), y: Y_U },
  { id: 'south-3', from: 1822, w: line(545.5, 495.1, 552.5, 449, 558, 412, 580, 415), e: line(...at(RAILING.slice(2), 545.5, 568.7), 575.3, 456.8, 580, 415), y: level(90.2) },
];
export const deck = (id: string) => DECKS.find((d) => d.id === id)!;
export const standing = (d: Deck, year: number) => d.from <= year && year < (d.to ?? Infinity);
export const under = (d: Deck, x: number, z: number) => z >= d.w[0][0] && z <= d.w[d.w.length - 1][0] && x >= on(d.w, z) && x <= on(d.e, z);

/** x0 z0 x1 z1 of all of it. */
export const GARDEN_BOX = [285, 246, 510, 585] as const;
// The two upper flights of the north walk cut into the south edges of their landings.
const wallLength = Math.hypot(WALL_C[1][1] - WALL_C[0][1], WALL_C[1][0] - WALL_C[0][0]);
export const NORTH_UP: P2 = [(WALL_C[0][1] - WALL_C[1][1]) / wallLength, (WALL_C[0][0] - WALL_C[1][0]) / wallLength];
export const NORTH_FLIGHTS = [
  { landing: deck('walk-top'), foot: [386.6, 280.2], half: 3.2, low: 80.8, high: 84.2, run: 6.4, steps: 20, cheeks: true },
  { landing: deck('landing'), foot: [389.9, 292.2], half: 2.9, low: HOUSE, high: 80.8, run: 3.9, steps: 11, cheeks: false },
] as const;
/** How high the garden's floor lies at a place in a year; null: there the land is as it is. */
export function gardenLevel(x: number, z: number, year: number): number | null {
  if (x < GARDEN_BOX[0] || x > GARDEN_BOX[2] || z < GARDEN_BOX[1] || z > GARDEN_BOX[3]) return null;
  for (const { landing, foot, half, low, high, run, steps } of NORTH_FLIGHTS) {
    const dx = x - foot[0], dz = z - foot[1], along = dx * NORTH_UP[0] + dz * NORTH_UP[1];
    if (along > run || Math.abs(dz * NORTH_UP[0] - dx * NORTH_UP[1]) > half || !standing(landing, year)) continue;
    if (along >= 0) return low + (high - low) * Math.min(steps, 1 + Math.floor(steps * along / run)) / steps;
    if (under(landing, x, z)) return low; // the oblique foot leaves a corner below the first riser
  }
  for (const d of DECKS) if (standing(d, year) && under(d, x, z)) return on(d.y, z);
  return null;
}

/** The garden's own axes: `u` across the terraces to the east, `v` down the long walks to the south, from the middle of the pool. */
export const POOL: P2 = [363, 369.3], TILT = 14 * Math.PI / 180, COS = Math.cos(TILT), SIN = Math.sin(TILT);
export const place = (u: number, v: number): P2 => [POOL[0] + u * COS + v * SIN, POOL[1] - u * SIN + v * COS];
export const across = (x: number, z: number): P2 => [(x - POOL[0]) * COS - (z - POOL[1]) * SIN, (x - POOL[0]) * SIN + (z - POOL[1]) * COS];

/** The ring beds of 1891-96, radii from the middle of the pool; the outermost ring is cut straight at the sides. */
export const RINGS = { beds: [[11.2, 15.7], [17.7, 29], [31, 40.6]] as const, corners: 42.4, half: [35.8, 41.6] as const, axis: [1.95, 2.25] as const, diagonal: 1 };
/** Straight beds across the square, till 1891: how far apart, how broad, from what distance off the pool. */
export const STRIPS = { step: 2.02, wide: 1.3, first: 3.2, last: 41.6, side: 36, clear: 10 };

/** The ring beds between their paths, each as an inner and an outer edge of as many points, in the garden's own axes; `inset` m in from their kerbs. */
export function ringBeds(inset = 0, n = 4): { ring: number; inner: P2[]; outer: P2[] }[] {
  const [U, V] = [RINGS.half[0] - inset, RINGS.half[1] - inset], box = (a: number) => Math.min(U / Math.abs(Math.cos(a) || 1e-9), V / Math.abs(Math.sin(a) || 1e-9)), out: ReturnType<typeof ringBeds> = [], Q = Math.PI / 2;
  // (the path along `u` is the broader; a path keeps its breadth, so its edge is at another angle at every radius)
  const edge = (a: number, r: number, side: number, diagonal: boolean) => a + side * Math.asin(Math.min(1, ((diagonal ? RINGS.diagonal : RINGS.axis[Math.round(a / Q) % 2 ? 0 : 1]) + inset) / r));
  RINGS.beds.forEach(([r0, r1], ring) => {
    const parts = ring ? 8 : 4, step = 2 * Math.PI / parts;
    for (let k = 0; k < parts; k++) {
      const diagonal = (j: number) => ring > 0 && j % 2 === 1, arc = (r: number) => { const a = edge(k * step, r, 1, diagonal(k)), b = edge((k + 1) * step, r, -1, diagonal(k + 1)); return Array.from({ length: n + 1 }, (_, i): P2 => { const t = a + (b - a) * i / n, q = Math.min(r, box(t)); return [Math.cos(t) * q, Math.sin(t) * q]; }); };
      out.push({ ring, inner: arc(r0 + inset), outer: arc(r1 - inset) });
    }
  });
  const r = RINGS.corners + inset, a0 = Math.acos(U / (r + 0.4)), a1 = Math.asin(V / (r + 0.4)), corner = Math.atan2(V, U), turns = [a0, (a0 + corner) / 2, corner, (corner + a1) / 2, a1];
  for (const [su, sv] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) out.push({ ring: 3, inner: turns.map((t) => [su * Math.cos(t) * r, sv * Math.sin(t) * r]), outer: turns.map((t) => [su * Math.cos(t) * box(t), sv * Math.sin(t) * box(t)]) });
  return out;
}
/** The strips of a square with straight beds: each from u to u at its v, in the garden's own axes. */
export function strips(): [v: number, u0: number, u1: number][] {
  const out: [number, number, number][] = [], { step, first, last, side, clear } = STRIPS;
  for (const s of [-1, 1]) for (let v = first; v <= last; v += step) { const u = Math.max(2.1, v < clear ? Math.sqrt(clear * clear - v * v) : 0); out.push([s * v, u, side], [s * v, -side, -u]); }
  return out;
}

/** The seats in the parapet, by their places along the north, the east and the south wall. */
export const NICHES: readonly (readonly P2[])[] = [
  [[318.9, 333.4], [326.2, 331.6], [333.4, 329.8], [340.8, 328], [362.9, 322.4], [369.6, 320.8], [377, 318.9], [384.5, 317]],
  [[392.4, 321.9], [394.5, 330.3], [396.6, 339], [398.7, 347.5], [404.6, 371.7], [406.7, 380.1], [408.8, 388.6], [410.9, 397.2]],
  [[340.9, 421.7], [348.2, 419.9], [355.5, 418], [362.9, 416.2], [384.2, 410.8], [391.6, 408.9], [398.7, 407.1], [406.4, 405.1]],
];
