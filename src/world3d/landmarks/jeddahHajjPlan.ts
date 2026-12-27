import type { Landmark, LandmarkSolid } from './registry.ts';

// One of the two halves of the Hajj terminal in Jeddah, metres: five modules in a row along z, each
// of 7 × 3 tents; +x to the mall between the halves, -x to the aircraft. The other half is the same
// field turned about. The rows' ends follow the tiles' outlines (scripts/landmark-plan.mjs).

export const HAJJ = {
  /** a tent's side, tents across and along a module, modules, from one module's middle to the next */
  tent: 44, across: 7, along: 3, modules: 5, step: 147,
  /** the fabric: at the pylons, in the middle of an edge, at the top ring; the ring's radius */
  corner: 20, sag: 18.6, ring: 33, hole: 2.45,
  /** the steel pylons: height, half width at the foot and at the top; how far in from the edge they stand */
  pylon: 45, foot: 1.25, tip: 0.5, inset: 1.3, pair: 3.8,
  /** the low halls on the aircraft's side: from, to, half length, height */
  hall: { x0: -147, x1: -80, half: 48, top: 6.6 },
} as const;

type P2 = [number, number];
const H = HAJJ, HX = H.across * H.tent / 2, HM = H.along * H.tent / 2;
/** Half the field across and along. */
export const HAJJ_HALF: P2 = [HX, 2 * H.step + HM];
/** The modules' middles along z, and the tents' middles. */
export const hajjModules = () => Array.from({ length: H.modules }, (_, i) => (i - (H.modules - 1) / 2) * H.step);
export const hajjTents = () => hajjModules().flatMap((m) => Array.from({ length: H.along }, (_, j) => m + (j - 1) * H.tent).flatMap((z) =>
  Array.from({ length: H.across }, (_, i): P2 => [-HX + (i + 0.5) * H.tent, z])));
/** The pylons at the tents' corners; `pair` the second one of those round the field's edge, further in. */
export function hajjPylons() {
  const out: { x: number; z: number; pair: P2[] }[] = [], [ex, ez] = HAJJ_HALF;
  const pull = (v: number, e: number) => Math.sign(v) * (Math.abs(v) - (Math.abs(Math.abs(v) - e) < 0.1 ? H.inset : 0));
  for (const m of hajjModules()) for (let j = 0; j <= H.along; j++) for (let i = 0; i <= H.across; i++) {
    const x0 = -HX + i * H.tent, z0 = m - HM + j * H.tent, x = pull(x0, ex), z = pull(z0, ez), pair: P2[] = [];
    const dx = x === x0 ? 0 : -Math.sign(x) * H.pair, dz = z === z0 ? 0 : -Math.sign(z) * H.pair;
    if (dx) pair.push([x + dx, z]);
    if (dz) pair.push([x, z + dz]);
    if (dx && dz) pair.push([x + dx, z + dz]);
    out.push({ x, z, pair });
  }
  return out;
}

const box = (x0: number, z0: number, x1: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export function hajjSolids(): LandmarkSolid[] {
  const out: LandmarkSolid[] = [];
  for (const { x, z, pair } of hajjPylons()) {
    const xs = [x, ...pair.map((p) => p[0])], zs = [z, ...pair.map((p) => p[1])];
    out.push({ rings: [box(Math.min(...xs) - H.foot, Math.min(...zs) - H.foot, Math.max(...xs) + H.foot, Math.max(...zs) + H.foot)], base: 0, top: H.pylon });
  }
  for (const m of hajjModules()) {
    out.push({ rings: [box(H.hall.x0, m - H.hall.half, H.hall.x1, m + H.hall.half)], base: 0, top: H.hall.top });
    out.push({ rings: [box(-HX, m - HM, HX, m + HM)], base: H.sag - 0.3, top: 23 });
  }
  for (const [x, z] of hajjTents()) out.push({ rings: [box(x - 9, z - 9, x + 9, z + 9)], base: 23, top: H.ring + 0.6 });
  return out;
}

const refs = [
  'OpenFreeMap tiles 14/9973/7179 and 7180 (OSM buildings, 0-5 m, cut by the tiles\' edge): places, turns, 310 x 725 m each half, the roads between and beside (landmarks/jeddahHajjPlan)',
  'Wikipedia, Hajj Terminal: tents 45 m square, 16 ft ring hung 33 m up, pylons 45 m tall and 2.5 m to 1 m thick, 440 of them; the.akdn: modules of 21 tents, two halves of five modules, single pylons inside, ladder-like pairs at the edges; tents drawn 44 m to stay within the outline; the fabric\'s height at the pylons and the low halls by eye',
];
const half = (id: string, anchor: [number, number], turn: number, part?: string): Landmark => ({
  id, ...(part ? { part } : { hub: 'airport' as const }),
  name: 'Терминал хаджа в Джидде',
  city: 'Jeddah',
  country: 'Saudi Arabia',
  sourceRefs: refs,
  dimensionsMeters: [HAJJ_HALF[0] * 2, H.pylon, HAJJ_HALF[1] * 2],
  anchor,
  heading: turn * Math.PI / 180,
  bounds: [-HAJJ_HALF[0] - 0.2, -3, -HAJJ_HALF[1] - 0.2, HAJJ_HALF[0] + 0.2, H.pylon + 0.1, HAJJ_HALF[1] + 0.2],
  lods: [430, 1500],
  clear: box(-HAJJ_HALF[0], -HAJJ_HALF[1], HAJJ_HALF[0], HAJJ_HALF[1]),
  collider: hajjSolids(),
  status: 'review_needed',
  assetRequests: [],
});
/** The west half; the east one is a piece of it, turned about. Both are drawn by buildJeddahHajj. */
export const JEDDAH_HAJJ_ENTRY = half(/* id: 'jeddah_hajj' */ 'jeddah_hajj', [39.136732, 21.698501], 19.7);
export const JEDDAH_HAJJ_EAST_ENTRY = half(/* id: 'jeddah_hajj_east' */ 'jeddah_hajj_east', [39.141466, 21.700114], 200.2, 'jeddah_hajj');
