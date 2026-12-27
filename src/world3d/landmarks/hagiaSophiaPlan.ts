import type { Landmark, LandmarkSolid } from './registry.ts';

// Hagia Sophia, metres; x along the church to the apse, z to the south-west (the square before the
// Blue Mosque), the great dome over the middle. The body, the dome's square and drum, the half domes,
// the four great buttresses, the flying ones at the west and the minarets stand on the tiles' building
// parts (OSM, turned into this frame by scripts/landmark-plan.mjs). 55.6 m to the dome's crown inside,
// 40 windows and 40 ribs, the minarets 66.5 and 63 m.
type Pt = [number, number];
type Box = [number, number, number, number];

/** A minaret: its square foot's half side, where the foot ends and the shaft begins, the shaft's radius, the balcony, the cone's foot, the tip. */
export type Minaret = { x: number; z: number; kind: 'sinan' | 'brick' | 'bayezid'; half: number; foot: number; neck: number; r: number; balcony: number; cone: number; top: number };

export const HAGIA = {
  /**
   * The church's floor over the anchor's ground, and how deep its walls go under it: on the map's relief the ground
   * falls 7 m to the west front and rises 4 m to the apse, so the floor lies between, the walls reach down to it.
   */
  level: -2, foot: -8,
  /** the outer walls (aisles, galleries, inner narthex): eaves, and how high the roofs lean on the church */
  body: [-49.5, -37.4, 38.5, 36.8] as Box, eaves: 20.6, lean: 26.2,
  /** the bays under the half domes: |x| from … to, half width, top */
  bays: { x0: 18, x1: 38.5, z: 22.4, top: 28.4 },
  /** the square the dome stands on, the arch in its long sides */
  base: [-20, -22.9, 20, 22.9] as Box, baseTop: 40.2, arch: { half: 10.5, spring: 28.9, rise: 9.6 },
  /** the great buttresses: |x| of the middle, half width; the inner block, the outer one lower by a step */
  towers: { x: 15, hx: 3.7, z0: 20, z1: 31, z2: 37.7, top: 35.6, step: 30.6 },
  /** the buttresses' lower parts and the other masses against the long sides: box, eaves, ridge */
  spurs: [
    { box: [-19.3, 37.4, -10.7, 50.1] as Box, top: 17, ridge: 19.4 }, { box: [9.7, 37.4, 19.4, 47.6] as Box, top: 17, ridge: 19.8 },
    { box: [-5.8, 36.7, 2.3, 48.3] as Box, top: 9, ridge: 11 }, { box: [26.5, 36.6, 38.8, 47.6] as Box, top: 11.5, ridge: 14 },
    { box: [10.4, -55, 20.6, -37.3] as Box, top: 17, ridge: 19.8 }, { box: [-21.7, -49.6, -7.5, -37.3] as Box, top: 15.5, ridge: 18.4 },
    { box: [-4, -46.8, 10.5, -37.3] as Box, top: 8, ridge: 10.4 }, { box: [-40.4, -49.4, -33.8, -37.3] as Box, top: 10.5, ridge: 12.6 },
    { box: [38.4, -22.2, 50.9, -7.4] as Box, top: 7.5, ridge: 9.8, level: 2 }, { box: [53.8, -36, 62.9, -14.9] as Box, top: 5, ridge: 6.8, level: 3 },
  ],
  half: { x: 18.9, r: 16.3, foot: 28, spring: 33.6, top: 40.4 },
  /** the little half domes at the corners of the bays */
  exedra: { x: 26, z: 14, r: 6.3, spring: 30.2, top: 33.4 },
  apse: { x: 37.6, r: 7.2, top: 27.6, peak: 30 },
  drum: { r: 18.9, wall: 17.3, foot: 41, spring: 45.6 }, dome: { r: 16.9, top: 56.2 }, top: 60.4,
  narthex: [-57, -35.3, -49.5, 29.5] as Box, narthexTop: 8.2, narthexLean: 11,
  /** the flying buttresses over the narthex: z of each; the pier's |x|, half width, top; where the arch meets the wall */
  flyers: { z: [23.4, 9.6, 2.6, -4.7, -12, -26.8], x0: -61.4, x1: -57, hz: 1.25, top: 12, wall: 18 },
  baptistery: { x: -27, z: 54, half: 8, cut: 3.2, top: 8.6, dome: 14.2 }, treasury: { x: 30, z: -51.2, r: 7.6, top: 10.4, dome: 14, level: 2 },
  minarets: [
    { x: -53, z: 33.4, kind: 'sinan', half: 3.75, foot: 25, neck: 31, r: 2.35, balcony: 50, cone: 57.5, top: 66.5 },
    { x: -53.6, z: -39.1, kind: 'sinan', half: 3.75, foot: 25, neck: 31, r: 2.35, balcony: 50, cone: 57.5, top: 66.5 },
    { x: 43.7, z: 32.9, kind: 'brick', half: 3.8, foot: 16, neck: 21, r: 1.75, balcony: 49, cone: 55.4, top: 63.2 },
    { x: 52.4, z: -39.8, kind: 'bayezid', half: 3.7, foot: 20, neck: 27, r: 1.55, balcony: 49, cone: 55.2, top: 63.2 },
  ] as Minaret[],
} as const;

/** What stood in one time or another (hagiaSophiaPastPlan); today everything of HAGIA does. */
export type HagiaParts = {
  spurs: readonly { box: Box; top: number; ridge: number; level?: number }[];
  flyers: readonly number[];
  minarets: readonly Minaret[];
  dome: { spring: number; top: number };
};
const TODAY: HagiaParts = { spurs: HAGIA.spurs, flyers: HAGIA.flyers.z, minarets: HAGIA.minarets, dome: { spring: HAGIA.drum.spring, top: HAGIA.dome.top } };

const box = (x0: number, z0: number, x1: number, z1: number): Pt[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const round = (x: number, z: number, r: number, n = 16): Pt[] => Array.from({ length: n }, (_, k) => [x + Math.cos((k + 0.5) / n * Math.PI * 2) * r, z + Math.sin((k + 0.5) / n * Math.PI * 2) * r]);

export function hagiaSophiaSolids(parts: HagiaParts = TODAY): LandmarkSolid[] {
  const H = HAGIA, out: LandmarkSolid[] = [], T = H.towers, h = H.half, F = H.flyers;
  const add = (ring: Pt[], base: number, top: number, lift: number = HAGIA.level) => out.push({ rings: [ring], base: base || HAGIA.foot, top, lift });
  add(box(...H.body), 0, 23);
  add(box(...H.narthex), 0, 9.5);
  for (const s of parts.spurs) add(box(...s.box), 0, (s.top + s.ridge) / 2, s.level ?? H.level);
  for (const s of [-1, 1]) {
    add(box(Math.min(s * H.bays.x0, s * H.bays.x1), -H.bays.z, Math.max(s * H.bays.x0, s * H.bays.x1), H.bays.z), 0, H.bays.top + 0.8);
    add(round(s * h.x, 0, h.r), H.bays.top, h.spring);
    add(round(s * h.x, 0, h.r * 0.75), h.spring, 38.4);
    for (const t of [-1, 1]) {
      add(round(s * H.exedra.x, t * H.exedra.z, H.exedra.r * 0.95, 8), H.bays.top, 32);
      const z = (a: number, b: number): [number, number] => [Math.min(t * a, t * b), Math.max(t * a, t * b)], [i0, i1] = z(T.z0, T.z1), [o0, o1] = z(T.z1, T.z2);
      add(box(s * T.x - T.hx, i0, s * T.x + T.hx, i1), 0, T.top + 1);
      add(box(s * T.x - T.hx, o0, s * T.x + T.hx, o1), 0, T.step + 1);
    }
  }
  add(box(...H.base), 20, H.baseTop + 0.6);
  const { spring, top } = parts.dome, mid = Math.round((spring + (top - spring) * 0.566) * 10) / 10;
  add(round(0, 0, H.drum.r), H.baseTop, spring + 0.6);
  add(round(0, 0, 14.4), spring, mid);
  add(round(0, 0, 8.6), mid, top - 1.2);
  add(round(H.apse.x, 0, H.apse.r, 8), 0, H.apse.top + 1);
  for (const z of parts.flyers) {
    add(box(F.x0, z - F.hz, F.x1, z + F.hz), 0, F.top);
    // the arch over the narthex roof
    add(box(F.x1, z - F.hz * 0.8, H.narthex[2], z + F.hz * 0.8), 11, F.wall - 2);
  }
  const B = H.baptistery, R = H.treasury;
  add([[-1, -0.6], [-0.6, -1], [0.6, -1], [1, -0.6], [1, 0.6], [0.6, 1], [-0.6, 1], [-1, 0.6]].map(([u, v]): Pt => [B.x + u * B.half, B.z + v * B.half]), 0, B.top);
  add(round(B.x, B.z, 5), B.top, B.dome - 1);
  add(round(R.x, R.z, R.r, 12), 0, R.top, R.level);
  add(round(R.x, R.z, 5), R.top, R.dome - 1, R.level);
  for (const m of parts.minarets) {
    add(box(m.x - m.half, m.z - m.half, m.x + m.half, m.z + m.half), 0, m.foot + 2);
    add(round(m.x, m.z, m.r + 0.2, 8), m.foot + 2, m.balcony - 1);
    add(round(m.x, m.z, m.r + 1, 8), m.balcony - 1, m.balcony + 1.4);
    add(round(m.x, m.z, m.r * 0.8, 8), m.balcony + 1.4, m.cone + 3);
  }
  return out;
}

export const HAGIA_SOPHIA_ENTRY: Landmark = {
  id: 'hagia_sophia',
  name: 'Собор Святой Софии',
  city: 'Istanbul',
  country: 'Turkey',
  sourceRefs: [
    'OpenFreeMap tiles (OSM building parts): anchor, turn, the body, the dome\'s square and drum, the half domes, buttresses, flying buttresses and minarets with their widths and most heights (landmarks/hagiaSophiaPlan)',
    'en.wikipedia: 55.6 m to the crown of the dome inside, about 31 m across, 40 windows and 40 ribs, 82 x 73 m; which minaret stands where and of what',
    'Çarhoğlu, Usta, Korkmaz 2013 (dergipark.org.tr 254775, as quoted by a search): the minarets 66.55 and 63.20 m, their shafts 4.7, 3.3 and 3.1 m thick; the lower annexes\' heights and the windows of the long walls by eye',
  ],
  dimensionsMeters: [125, 66.5, 121.6],
  anchor: [28.980048, 41.008527],
  // +x to the apse (the south-east), +z to the square on the south-west
  heading: -33.3 * Math.PI / 180,
  bounds: [-61.7, -8, -59.2, 63.3, 66.5, 62.4],
  lods: [380, 1200],
  // the church with everything built against it; the sultans' tombs to the south stay
  clear: [[-72, -56], [22, -60], [39, -60], [64, -45], [64, -13], [52, -13], [52, 40], [40, 49], [-16, 56], [-18, 64], [-36, 64], [-48, 56], [-72, 45]],
  collider: hagiaSophiaSolids(),
  status: 'review_needed',
  assetRequests: [],
};
