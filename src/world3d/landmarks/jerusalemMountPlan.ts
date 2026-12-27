import type { Landmark, LandmarkSolid } from './registry.ts';
import type { P2 } from './rangePlan.ts';

// The great walled platform in the east of the old town of Jerusalem, one plan for the four models on it
// (domeOfTheRock, westernWall, alAqsaMosque, mountWalls). One frame for all: metres, x along the south wall
// to the east, z along the west wall to the south, zero 6 m east of the Dome's middle; every model has the
// same turn and only its own zero, so a point of the plan is the same place in all of them.
// Outlines follow the tiles (scripts/landmark-plan.mjs); levels are metres over the sea in the height data's terms.

const ORIGIN: [number, number] = [35.23535, 31.77805], DEGREE = 111_194.9, TURN = 10 * Math.PI / 180;
export const MOUNT_HEADING = TURN;
/** A point of the plan on the map: lng, lat. */
export function mountPlace(x: number, z: number): [number, number] {
  const c = Math.cos(TURN), s = Math.sin(TURN);
  return [ORIGIN[0] + (x * c + z * s) / (DEGREE * Math.cos(ORIGIN[1] * Math.PI / 180)), ORIGIN[1] + (x * s - z * c) / DEGREE];
}
/** A ring of the plan in the frame of a model whose zero is at `o`. */
export const from = (o: P2, ring: readonly P2[]): P2[] => ring.map(([x, z]) => [Math.round((x - o[0]) * 100) / 100, Math.round((z - o[1]) * 100) / 100]);
export const box = (x0: number, z0: number, x1: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

export const MOUNT = {
  /** the wide lower court; the square at the foot of the Western Wall; the upper platform's floor over the court */
  court: 739, square: 725, upper: 4,
  /** the retaining walls' outer face, from the north-west corner by the west and the south round to the north-east one */
  wall: [[-113.4, -244], [-113.4, 249.1], [41.5, 248.8], [69.2, 248.9], [167.1, 251.7], [183.6, 17.8], [189.3, -61.5], [193.2, -112], [193.9, -125.1], [201.1, -195.4], [202.2, -218]] as P2[],
  /** how far in from the outer face the models carry the court's floor over the falling ground (the height data smear 8 m further in) */
  band: 27,
  /** the middle of the Dome; the raised platform's corners from the north-west by the north */
  dome: [-5.6, 2.8] as P2, platform: [[-65, -102.5], [91, -95.5], [65, 68], [-62.5, 68]] as P2[],
} as const;

type Corner = readonly [x: number, z: number, height: number];
/** The true ground, rings in the plan's frame, later ones over earlier ones: the height data hold the walls and roofs smeared over 30 m. */
export const MOUNT_GROUND: readonly (readonly Corner[])[] = (() => {
  const H = MOUNT.court, Q = MOUNT.square, out: Corner[][] = [];
  const strip = (a: Corner[], b: Corner[]) => { for (let i = 0; i < a.length - 1; i++) out.push([a[i], a[i + 1], b[i + 1], b[i]]); };
  // east: a flat berm under the wall, then down to the valley
  const e0: Corner[] = [[194, -198, 732.5], [184, -125, 731], [180, -70, 730], [174.5, 18, 729], [167, 126, 724], [158.5, 243, 714]];
  const e1: Corner[] = [[213, -204, 732.5], [203, -125, 731], [199.5, -70, 730], [192.5, 18, 728.5], [184.5, 126, 723], [176, 262, 712.5]];
  const e2: Corner[] = [[240, -210, 729.5], [240, -125, 721], [240, -70, 717], [236, 18, 713.5], [226, 126, 710], [214, 270, 697]];
  strip(e0, e1); strip(e1, e2);
  // south, from the archaeological garden up to the old gates and down to the south-east corner
  const s0: Corner[] = [[-104.5, 240, 718], [-60, 240, 722], [-20, 240, 727], [20, 240, 727], [62, 240, 725], [110, 241, 720], [158.5, 243, 714]];
  const s1: Corner[] = [[-104.5, 259, 717.5], [-60, 259, 721.5], [-20, 259, 726.5], [20, 259, 726], [62, 259, 723.5], [110, 260, 718.5], [176, 262, 712.5]];
  const s2: Corner[] = [[-108, 305, 720], [-60, 305, 720.5], [-20, 305, 718], [20, 305, 715], [62, 305, 711], [110, 305, 706.5], [180, 305, 698]];
  strip(s0, s1); strip(s1, s2); out.push([[176, 262, 712.5], [214, 270, 697], [180, 305, 698]]);
  // west: the square before the wall and the garden south of it; the slope behind them up to the upper town
  const w0: Corner[] = [[-104.5, 96, Q], [-104.5, 168, Q], [-104.5, 182, 720], [-104.5, 259, 717.5], [-108, 305, 720]];
  const w1: Corner[] = [[-172, 96, Q], [-172, 168, Q], [-172, 190, 725.5], [-172, 259, 728], [-172, 305, 727.5]];
  const w2: Corner[] = [[-199, 96, 734], [-199, 168, 733], [-199, 190, 732], [-199, 259, 731.5], [-199, 305, 734]];
  const w3: Corner[] = [[-240, 96, 747], [-240, 168, 752], [-240, 190, 751], [-240, 259, 746.5], [-240, 305, 745]];
  strip(w0, w1); strip(w1, w2); strip(w2, w3);
  // north of the square up to the street of the Chain, along the west wall, and by the north wall up to the street outside
  const n0: Corner[] = [[-104.5, 96, Q], [-140, 96, Q], [-172, 96, Q], [-199, 96, 734], [-240, 96, 747]], n1: Corner[] = [[-104.5, 86, H], [-140, 80, H], [-172, 72, 741], [-199, 68, 743], [-240, 64, 749.5]];
  strip(n0, n1);
  strip([[-104.5, 86, H], [-122, 60, H], [-122, -60, H], [-122, -140, H], [-122, -250, H]], [[-172, 72, 741], [-172, 60, 743.5], [-172, -60, 743.5], [-172, -140, 745], [-172, -250, 750]]);
  const u0: Corner[] = [[-172, -250, 750], [-122, -250, H], [-20, -243, H], [60, -238, H], [140, -232, H], [201, -226, H]];
  const u1: Corner[] = [[-172, -276, 754], [-122, -276, 750], [-20, -278, 746], [60, -279, 743], [140, -279, 740], [200, -280, 737.5]];
  const u2: Corner[] = [[-172, -325, 761.5], [-122, -325, 760], [-20, -325, 753], [60, -325, 747.5], [140, -325, 742.5], [205, -325, 741.5]];
  strip(u0, u1); strip(u1, u2); out.push([[201, -226, H], [200, -280, 737.5], [240, -280, 734.5], [240, -210, 729.5], [213, -204, 732.5]]);
  // under the models' own floors the ground falls from the court to the walls' feet
  strip([[186, -196, H], [175.5, -122, H], [171, -64, H], [166, 18, H], [159, 126, H], [150, 232, H]], e0);
  strip([[-96, 232, H], [-60, 232, H], [-20, 232, H], [20, 232, H], [62, 232, H], [108, 232, H], [150, 232, H]], s0);
  strip([[-96, 86, H], [-96, 96, H], [-96, 168, H], [-96, 182, H], [-96, 232, H]], [[-104.5, 86, H], ...w0.slice(0, 3), [-104.5, 240, 718]]);
  // the court itself, short of its walls: their models carry the floor on
  out.push([[-122, -250, H], [-20, -243, H], [60, -238, H], [140, -232, H], [201, -226, H], [200, -207, H], [186, -196, H], [175.5, -122, H], [171, -64, H], [166, 18, H], [150, 232, H], [-96, 232, H], [-96, 86, H], [-122, 84, H]]);
  // the square before the Western Wall lies level right to the wall: the ground's grid is 33 m a cell, so the low ground runs a cell on
  // under the court and climbs to it over the next one (mountWallsPlan carries the court's floor over both)
  out.push([[-104.5, 90, Q], [-76, 90, Q], [-76, 182, Q], [-104.5, 182, Q]], [[-76, 90, Q], [-40, 80, H], [-40, 192, H], [-76, 182, Q]],
    [[-104.5, 90, Q], [-104.5, 56, H], [-40, 56, H], [-40, 80, H], [-76, 90, Q]], [[-104.5, 182, Q], [-76, 182, Q], [-40, 192, H], [-40, 222, H], [-96, 222, H], [-96, 182, Q]]);
  return out;
})();
/** The same rings in a model's frame, for its `level`. */
export const mountGround = (o: P2): NonNullable<Landmark['level']> => MOUNT_GROUND.map((ring) => ring.map(([x, z, h]) => [Math.round((x - o[0]) * 100) / 100, Math.round((z - o[1]) * 100) / 100, h] as const));

/** Solids of a model on the plan, added in the plan's coordinates, `lift` metres over the model's own zero. */
export function mountSolids(o: P2, lift = 0) {
  const out: LandmarkSolid[] = [];
  return { out, add: (ring: readonly P2[], base: number, top: number) => { out.push({ rings: [from(o, ring)], base: Math.round((base + lift) * 100) / 100, top: Math.round((top + lift) * 100) / 100 }); } };
}

/** A portico along the court: its front from `a` to `b` (the court on the right), bays, depth back to a wall with gates [along the front, half width, open]. */
export type Riwaq = { a: P2; b: P2; bays: number; depth: number; gates?: readonly (readonly [u: number, half: number, open: boolean])[] };
export const RIWAQ = { cap: 2.9, top: 5.6, pier: 0.55, wall: 0.8 } as const;
/** The solids of a portico, in the plan's coordinates: piers, the wall behind with its open gates, the roof. */
export function riwaqSolids(r: Riwaq, y: number, add: (ring: readonly P2[], base: number, top: number) => void, down = 0) {
  const W = RIWAQ, l = Math.hypot(r.b[0] - r.a[0], r.b[1] - r.a[1]), ux = (r.b[0] - r.a[0]) / l, uz = (r.b[1] - r.a[1]) / l;
  const strip = (u0: number, u1: number, d0: number, d1: number): P2[] => [[u0, d0], [u1, d0], [u1, d1], [u0, d1]].map(([u, d]) => [r.a[0] + ux * u - uz * d, r.a[1] + uz * u + ux * d]);
  for (let i = 0; i <= r.bays; i++) { const u = 0.3 + (l - 0.6) * i / r.bays; add(strip(u - W.pier, u + W.pier, -0.5, 0.5), y, y + W.cap + 0.4); }
  let u = 0; for (const g of [...(r.gates ?? []).filter((g) => g[2]), null]) { const e = g ? g[0] - g[1] : l; add(strip(u, e, -r.depth, -r.depth + W.wall), y - down, y + W.top); if (g) u = g[0] + g[1]; }
  add(strip(0, l, -r.depth, 0.5), y + W.top - 0.9, y + W.top);
}
