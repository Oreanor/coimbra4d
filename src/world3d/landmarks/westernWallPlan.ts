import { box, from, MOUNT, MOUNT_HEADING, mountPlace, mountSolids, riwaqSolids, type Riwaq } from './jerusalemMountPlan.ts';
import type { P2 } from './rangePlan.ts';
import type { Landmark, LandmarkSolid } from './registry.ts';

// The Western Wall with the square at its foot, and what stands behind it on the edge of the court: the portico,
// the ramp's gate, the museum's halls and the minaret of the south-west corner. Metres, in the plan of the
// whole Mount (jerusalemMountPlan); heights over the square (the court lies 14 m above it).
export const COURT = MOUNT.court - MOUNT.square;
export const KOTEL = {
  /** the face; the stretch the model builds; the open part before which people stand, and where the garden begins */
  x: -113.4, north: 100, south: 249.1, open: [109, 155.2], garden: 166.5,
  /** courses over the square: seven of the first builders, four later ones, small ones to the top */
  great: 7.6, middle: 11.2, top: 19, inner: -86.4,
  /** the partition across the square, the low wall along it (x), its two ways through (z) */
  partition: 136, fence: -140.5, ways: [[112, 118], [144, 148]] as readonly (readonly [number, number])[],
  /** the spring of a fallen arch near the south-west corner */
  spring: [221.5, 236.7],
} as const;
/** The covered timber way up to the gate: its middle line with the floor's height; how wide. */
export const RAMP: readonly (readonly [x: number, z: number, y: number])[] = [[-172.6, 226, 2.3], [-165.5, 213.7, 3.2], [-162.4, 168, 6.6], [-147.3, 159, 8.6], [-118.5, 157.6, 12.2], [-113.4, 164.5, 13.95]];
export const RAMP_HALF = 1.6, RAMP_ROOF = 2.7;
/** The museum's halls on the corner: outline, top over the court. */
export const HALLS: readonly { plan: P2[]; top: number }[] = [
  { plan: box(-102.6, 174.2, -90.5, 229.3), top: 7 }, { plan: box(-113, 229.2, -77.7, 248.7), top: 8 }, { plan: box(-113, 173.8, -107, 229.2), top: 4.6 },
];
export const CORNER_MINARET = { x: -100, z: 238.5, half: 2.4, top: 24 } as const;
export const BEHIND: Riwaq = { a: [-104.6, 164], b: [-104.6, 100.1], bays: 13, depth: 8.2 };

/** The model's zero on the plan: in the square. */
export const ZERO: P2 = [-139, 150];
const O = ZERO;
function solids(): LandmarkSolid[] {
  const { out, add } = mountSolids(O), K = KOTEL;
  // the retaining wall and the court's floor behind it, then the wall's upper part
  add(box(K.x, K.north, K.inner, K.south), -4, COURT + 0.04);
  add(box(K.x, K.north, K.x + 1.2, 163), COURT, K.top); add(box(K.x, 166, K.x + 1.2, K.south), COURT, K.top);
  for (const h of HALLS) add(h.plan, COURT, COURT + h.top);
  { const m = CORNER_MINARET; add(box(m.x - m.half, m.z - m.half, m.x + m.half, m.z + m.half), COURT + 7, COURT + m.top); }
  riwaqSolids(BEHIND, COURT, add);
  // the square (its paving is the map's): the low wall with two ways through, the partition
  let z: number = K.open[0]; for (const [a, b] of [...K.ways, [K.open[1], 0]]) { add(box(K.fence - 0.3, z, K.fence + 0.3, a), 0, 1.1); z = b; }
  add(box(K.fence, K.partition - 0.12, K.x, K.partition + 0.12), 0, 2); add(box(K.fence, K.open[1] - 0.3, K.x, K.open[1] + 0.3), 0, 1.5);
  // the timber way: solid to the ground while it is low, then a floor overhead on posts
  for (let i = 0; i < RAMP.length - 1; i++) {
    const [ax, az, ay] = RAMP[i], [bx, bz, by] = RAMP[i + 1], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / 6)), nx = -(bz - az) / l * (RAMP_HALF + 0.1), nz = (bx - ax) / l * (RAMP_HALF + 0.1);
    for (let k = 0; k < n; k++) { const p = (t: number): P2 => [ax + (bx - ax) * t, az + (bz - az) * t], [p0, p1] = [p(k / n), p((k + 1) / n)], y = ay + (by - ay) * k / n, y1 = ay + (by - ay) * (k + 1) / n; add([[p0[0] - nx, p0[1] - nz], [p1[0] - nx, p1[1] - nz], [p1[0] + nx, p1[1] + nz], [p0[0] + nx, p0[1] + nz]], y < 4.6 ? -2 : y - 0.5, y1 + RAMP_ROOF + 0.3); }
  }
  for (const [x, z] of rampPosts()) add(box(x - 0.35, z - 0.35, x + 0.35, z + 0.35), -0.4, 3);
  add(box(K.x - 1.8, K.spring[0], K.x, K.spring[1]), 5, 9.6);
  return out;
}
/** Where the timber way's posts stand, in pairs, once it is high enough. */
export function rampPosts(): P2[] {
  const out: P2[] = [];
  for (let i = 1; i < RAMP.length - 1; i++) { const [ax, az, ay] = RAMP[i], [bx, bz, by] = RAMP[i + 1], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / 7)); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; if (ay + (by - ay) * t < 4.6 || bx > -114) continue; for (const s of [-1, 1]) out.push([ax + (bx - ax) * t - (bz - az) / l * 1.3 * s, az + (bz - az) * t + (bx - ax) / l * 1.3 * s]); } }
  return out;
}

export const WESTERN_WALL_ENTRY: Landmark = {
  id: 'western_wall',
  name: 'Западная стена',
  city: 'Jerusalem',
  country: 'Jerusalem',
  sourceRefs: [
    'OpenFreeMap tile 14/9795/6665 (OSM buildings and ways): the line of the wall, its south-west corner, the portico and halls behind it, the way up to the gate (landmarks/jerusalemMountPlan)',
    'Wikipedia, Western Wall: the wall is 488 m long with what later houses hide, 19 m of it stand over the square, 28 courses in sight, the lowest seven of the first builders, four above them of the 7th–8th centuries, small stones over those; the open stretch is 57 m long, begun about 19 BC',
    'Wikipedia, Minarets of Al-Aqsa: the south-west minaret, square, about 23 m',
    'By eye: the square\'s level (725 m over the sea, from the height data away from houses, with 739 m for the court), heights of the courses, the low walls of the square, the timber way\'s heights and posts, the spring of the fallen arch, the halls\' heights, where exactly the minaret stands, tufts of green in the joints',
  ],
  dimensionsMeters: [92, 41, 150],
  anchor: mountPlace(...O),
  heading: MOUNT_HEADING,
  // by the court over it, the same for all on the Mount: the middle of the Dome
  seat: [...from(O, [[...MOUNT.dome]])[0], COURT],
  bounds: [-36.5, -11, -51, 62, COURT + CORNER_MINARET.top + 0.5, 100],
  lods: [300, 950],
  clear: from(O, box(-114.6, 99, -86, 250)),
  clearRings: [from(O, box(-144, 163, -122, 176))],
  collider: solids(),
  status: 'review_needed',
  assetRequests: [],
};
