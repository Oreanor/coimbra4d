import type { Landmark, LandmarkSolid } from './registry.ts';
import type { PastLook } from './past.ts';
import { FOOT, LIFT, ST_MARKS_BASILICA_ENTRY, TOWER, inTower } from './stMarksBasilicaPlan.ts';
import { box, groundOf, lot, ringAt, wallSolids, type P, type Tree } from './oldPlan.ts';

// St Mark's about 1100, in today's frame (stMarksBasilicaPlan): Doge Contarini's church of bare brick,
// consecrated in 1094, before the marble, the mosaics outside, the horses and the tall lead domes; the
// first campanile without its bell storey and spire; a small green square cut by a canal, with an
// orchard beyond it.

/** Today's ground over the anchor's, every 20 m from x -180, z -60. */
export const marcoGround = groundOf(-180, -60, 20, [
  [-3.9, -3.7, -3.6, -3.3, -2.9, -2.9, -3.2, -3.4, -3, -2.4, -1.8, -1.4, -1.3, -1.5, -1.8],
  [-3, -3, -2.9, -2.7, -2.5, -2.5, -2.8, -2.8, -2.3, -1.5, -0.8, -0.5, -0.6, -0.9, -1.2],
  [-2.2, -2.2, -2.3, -2.3, -2.2, -2.2, -2.3, -2.1, -1.4, -0.6, 0, 0.2, -0.1, -0.4, -0.8],
  [-1.6, -1.7, -2.1, -2.2, -2, -1.9, -1.7, -1.4, -0.7, 0, 0.4, 0.4, 0.2, -0.2, -0.5],
  [-1.5, -1.7, -2.1, -2.2, -1.9, -1.5, -1.1, -0.7, -0.2, 0.3, 0.5, 0.5, 0.3, -0.1, -0.5],
  [-1.9, -2.1, -2.4, -2.2, -1.8, -1.2, -0.8, -0.4, 0, 0.4, 0.6, 0.6, 0.4, 0.1, -0.4],
  [-2.5, -2.6, -2.7, -2.4, -1.8, -1.2, -0.7, -0.3, 0.1, 0.3, 0.5, 0.6, 0.5, 0.1, -0.7],
  [-3.1, -3.1, -3.1, -2.6, -2.1, -1.4, -1, -0.6, -0.3, 0, 0.1, 0.1, -0.1, -0.7, -1.7],
]);
const g = marcoGround;
/** Roofs of the arms; the porch before the west arm: x0, z0, x1, z1, height. */
export const ARMS = 17.2;
export const PORCH = [-44.8, -25, -34, 24, 12.6] as const;
export const CROSS: readonly (readonly [number, number, number, number])[] = [[-39.4, -21.6, -12, 20.8], [-12.8, -31, 12.4, 30], [12, -13.4, 26.4, 13.6]];
/** The walls by their middles, the way they look, half their length, the vaults that end over them [along the face to its right seen from outside, half width], how deep these run. */
export type Face = { x: number; z: number; nx: number; nz: number; half: number; vaults: readonly (readonly [number, number])[]; deep: number };
export const FACES: readonly Face[] = [
  { x: -39.4, z: -0.4, nx: -1, nz: 0, half: 21.2, vaults: [[-17.8, 2.7], [-10.5, 3.1], [0, 4.6], [10.5, 3.1], [17.8, 2.7]], deep: 11 },
  { x: -26.1, z: -21.6, nx: 0, nz: -1, half: 13.3, vaults: [[-8.7, 3.4], [0, 3.4], [8.7, 3.4]], deep: 12 }, { x: -26.1, z: 20.8, nx: 0, nz: 1, half: 13.3, vaults: [[-8.7, 3.4], [0, 3.4], [8.7, 3.4]], deep: 12 },
  { x: -0.2, z: -31, nx: 0, nz: -1, half: 12.6, vaults: [[-8.9, 3], [0, 4.6], [8.9, 3]], deep: 4.5 }, { x: -0.2, z: 30, nx: 0, nz: 1, half: 12.6, vaults: [[-8.9, 3], [0, 4.6], [8.9, 3]], deep: 3.5 },
  { x: -12.8, z: -26.3, nx: -1, nz: 0, half: 4.7, vaults: [[0, 3.6]], deep: 6 }, { x: -12.8, z: 25.4, nx: -1, nz: 0, half: 4.6, vaults: [[0, 3.6]], deep: 6 },
  { x: 12.4, z: -22.2, nx: 1, nz: 0, half: 8.8, vaults: [[-4.4, 3.4], [4.4, 3.4]], deep: 6 }, { x: 12.4, z: 21.8, nx: 1, nz: 0, half: 8.2, vaults: [[-4.1, 3.4], [4.1, 3.4]], deep: 6 },
  { x: 19.4, z: -13.4, nx: 0, nz: -1, half: 7, vaults: [[0, 4.4]], deep: 6 }, { x: 19.4, z: 13.6, nx: 0, nz: 1, half: 7, vaults: [[0, 4.4]], deep: 6 },
  { x: 26.4, z: 0.1, nx: 1, nz: 0, half: 13.5, vaults: [[0, 4.6]], deep: 5 },
];
/** The west front's five doors along the wall from its middle (z -0.5) [offset seen from outside, half width, spring]. */
export const DOORS: readonly (readonly [number, number, number])[] = [[-18.9, 2.6, 5.4], [-10.9, 2.9, 5.6], [0, 4.1, 6], [10.9, 2.9, 5.6], [18.9, 2.6, 5.4]];
/** The three apses [x, z, radius, height of the wall]. */
export const APSES: readonly (readonly [number, number, number, number])[] = [[26.4, 0.1, 6.6, 14.4], [26.4, -10.2, 2.7, 9.6], [26.4, 10.4, 2.7, 9.6]];
/** The low domes: x, z, radius of the drum, how much higher than the rest. */
export const LOW_DOMES: readonly (readonly [number, number, number, number])[] = [[-0.2, -0.2, 7.3, 1.4], [-19.4, -0.3, 6.8, 0.2], [-0.2, -20.4, 6, 0], [-0.2, 20.2, 6, 0], [18.4, 0.1, 6.4, 0.2]];
export const LOW = { drum: 22.4, shell: 6 } as const;
export const OLD_TOWER = { h: 40, top: 43.6 } as const;
/** The canal about 60 m from the church, its bridge; the orchard behind it. */
export const CANAL = { x0: -109, x1: -102, z0: -19, z1: 56, bridge: [3, 13] } as const;
export const ORCHARD = { box: [-148, 0, -115, 48] as const, trees: Array.from({ length: 24 }, (_, k): Tree => { const r = 1.8 + lot(k + 7) * 0.7; return [-144 + (k % 4) * 8.4 + lot(k + 0.3) * 1.6, 5 + Math.floor(k / 4) * 7.8 + lot(k + 0.6) * 1.4, r, r * 2 + 1.7 + lot(k + 0.9)]; }) } as const;

function solids(): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], put = (r: P[], base: number, top: number, lift: number = LIFT) => out.push({ rings: [r], base, top, lift });
  put(box(PORCH[0], PORCH[1], PORCH[2], PORCH[3]), FOOT, PORCH[4]);
  for (const [x0, z0, x1, z1] of CROSS) put(box(x0, z0, x1, z1), FOOT, ARMS);
  for (const f of FACES) for (const [u, half] of f.vaults) { const c: P = [f.x - f.nz * u, f.z + f.nx * u], ax = -f.nz * half * 0.8, az = f.nx * half * 0.8; put([[c[0] - ax, c[1] - az], [c[0] + ax, c[1] + az], [c[0] + ax - f.nx * f.deep, c[1] + az - f.nz * f.deep], [c[0] - ax - f.nx * f.deep, c[1] - az - f.nz * f.deep]], ARMS - 0.5, ARMS + half * 0.75); }
  for (const [x, z, r, h] of APSES) put(ringAt(x, z, r, 10), FOOT, h);
  for (const [x, z, r, up] of LOW_DOMES) { put(ringAt(x, z, r, 12), ARMS - 0.5, LOW.drum + up + 1.6); put(ringAt(x, z, r * 0.65, 8), LOW.drum, LOW.drum + up + 4.6); }
  const h = TOWER.half + 0.2;
  put([inTower(-h, -h), inTower(h, -h), inTower(h, h), inTower(-h, h)], FOOT, OLD_TOWER.h + 1.5, TOWER.lift);
  const C = CANAL;
  for (const [a, b] of [[C.z0, C.bridge[0]], [C.bridge[1], C.z1]]) { for (const x of [C.x0, C.x1]) out.push(...wallSolids([[x, a], [x, b]], 0.3, 0.7, g, 16)); }
  for (const z of [C.z0, C.z1]) out.push(...wallSolids([[C.x0, z], [C.x1, z]], 0.3, 0.7, g, 16));
  const [x0, z0, x1, z1] = ORCHARD.box;
  out.push(...wallSolids([[x0, z0], [x1, z0], [x1, z1], [x0, z1], [x0, z0]], 0.35, 0.9, g, 14));
  for (const [x, z, , th] of ORCHARD.trees) out.push({ rings: [ringAt(x, z, 0.35, 5)], base: -1, top: th * 0.6, lift: g(x, z) });
  return out;
}

export const ST_MARKS_BASILICA_PAST: PastLook[] = [
  {
    of: 'st_marks_basilica', year: 1100, about: true,
    shows: [{
      id: 'st_marks_basilica@1100', name: 'Кирпичный собор Святого Марка', city: 'Venice', country: 'Italy', anchor: ST_MARKS_BASILICA_ENTRY.anchor, heading: ST_MARKS_BASILICA_ENTRY.heading,
      sourceRefs: [
        'en.wikipedia.org/wiki/St_Mark%27s_Basilica: the church consecrated in 1094 was bare brick with rows of receding arches, round windows, niches; five low brick domes with sixteen windows each; the porch on the west side only; its look follows Antonio Pellanda\'s reconstruction of the west front (1881)',
        'en.wikipedia.org/wiki/St_Mark%27s_Campanile: about 40 m under Doge Selvo (1071 to 1084), no bell storey or spire yet; en.wikipedia.org/wiki/Piazza_San_Marco: open ground some 60 m deep up to the Rio Baratario, an orchard of San Zaccaria, before Doge Ziani laid out the square in the 1170s',
        'Guesses: the heights of the brick arms and domes, the windows of the sides, the tower\'s low roof, the canal\'s exact line and the size of the orchard; the Gothic palace next door, built later, stays as it is',
      ],
      dimensionsMeters: [181, 46, 88], bounds: [-149, -8, -33, 34, 46, 57], lods: [380, 1500], clear: ST_MARKS_BASILICA_ENTRY.clear, clearRings: ST_MARKS_BASILICA_ENTRY.clearRings, collider: solids(), status: 'review_needed', assetRequests: [],
    }],
  },
];
export const ST_MARKS_BASILICA_PAST_ENTRIES: Record<string, Landmark> = Object.fromEntries(ST_MARKS_BASILICA_PAST.flatMap((l) => l.shows).map((s) => [s.id, s]));
