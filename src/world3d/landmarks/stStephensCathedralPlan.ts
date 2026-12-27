import type { Landmark, LandmarkSolid } from './registry.ts';

// St Stephen's Cathedral in Vienna, metres; z to the west front (the Riesentor), x to the south, where the
// great tower stands. The plan (hall nave with four gables a side, three-ended choir, both towers' stages
// with their buttresses, the Roman towers, west chapels, porches and low rooms) and the stages' tops follow
// the tiles' building parts (scripts/landmark-plan.mjs); south tower 136.4 m, north tower 68.3, Roman
// towers about 65, roof 38 m high as published; walls' height, storeys, windows by eye.
export const ST_STEPHEN = {
  /** outer walls' half width, their top, the roofs' eaves half width */
  half: 18.5, wall: 22.4, eave: 18.75, out: 3.5,
  nave: { from: -15.9, first: 0.7, to: 39.4, lines: [10.3, 20.2, 30.1], ridge: 60, west: 51.3, hip: 6 },
  gables: { half: 4.4, foot: 22.9, top: 36 },
  choir: { to: -39.4, lines: [-34.6, -27.6, -20.7], ridge: 48, hip: 8 },
  /** the choir's three ends: corners from the south round to the north, the points their roofs run up to */
  ends: {
    middle: [[7.5, -41.6], [7.5, -46.3], [3.2, -52.6], [-3.2, -52.6], [-7.5, -46.3], [-7.5, -41.6]],
    side: [[18.5, -39.4], [15.5, -43.9], [10.1, -43.9], [7.5, -41.6]],
    tips: [[0, 34.3, -35.7], [12.3, 30.6, -36.9]],
  },
  /** the great towers' square stages: centre, half side low and high, tops; how far the buttresses stand out in each */
  south: { x: 23.9, z: -4.8, half: [6.5, 5.7], tops: [15.5, 31, 46, 61], out: [4.3, 2.8, 1.8] },
  north: { x: -25.7, z: -4.8, half: [6.4, 6.4], tops: [18, 36, 53], out: [4.2, 2.7, 1.5] },
  /** the south tower's eight-sided storeys (apothem, top), the spire's tip */
  octagon: [[4.9, 78], [4.3, 92]], helm: 132.6, high: 136.4,
  cap: { r: 4.6, top: 59.6, high: 68.9 },
  roman: { x: 9.7, z: 48.7, r: 4, square: 31, oct: 50.5, top: 65.5 },
  front: 52.7, porch: { half: 5.3, z: 54.5, top: 10 },
  chapels: { x: 21.9, z0: 39.5, z1: 52.5, eaves: 24, ridge: 38 },
  /** low rooms against the walls: x0, z0, x1, z1, eaves, ridge */
  annexes: [[18.5, 7.4, 30, 29.2, 4.8, 7.6], [-33.6, 7.4, -18.5, 29.2, 4.8, 7.8], [18.5, -28.6, 25.4, -14, 4.6, 7], [-25.8, -27, -18.5, -14, 4.4, 6.8], [7.2, -50.3, 15.8, -43.6, 4.2, 6], [-16, -53.8, -7.2, -43.6, 4.2, 6.2]],
  /** the Singertor's and the Bischofstor's porches */
  doors: { z: 33.7, half: 2.6, out: 23.4, top: 7.2 },
} as const;

const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const pair = (s: number, a: number, b: number, z0: number, z1: number) => box(Math.min(s * a, s * b), z0, Math.max(s * a, s * b), z1);
const oct = (x: number, z: number, r: number): [number, number][] => Array.from({ length: 8 }, (_, k) => { const a = (k + 0.5) * Math.PI / 4, q = r / Math.cos(Math.PI / 8); return [x + Math.cos(a) * q, z + Math.sin(a) * q]; });

export function stStephensSolids(): LandmarkSolid[] {
  const S = ST_STEPHEN, N = S.nave, K = S.choir, P = S.chapels, D = S.doors, out: LandmarkSolid[] = [];
  const add = (ring: readonly (readonly [number, number])[], base: number, top: number) => out.push({ rings: [ring.map(([x, z]): [number, number] => [x, z])], base, top });
  add(box(-S.half, N.from, S.half, S.front), 0, S.wall + 1);
  add(box(-S.half, K.to, S.half, N.from), 0, S.wall + 1);
  // the roofs in steps
  for (const [w, base, top] of [[14.6, S.wall + 1, 32], [10, 32, 42], [5.2, 42, 52]] as const) add(box(-w, N.from, w, N.west - (top - S.wall) / 37.6 * N.hip), base, top);
  for (const [w, base, top] of [[13.6, S.wall + 1, 32], [7, 32, 42]] as const) add(box(-w, K.to + (top - S.wall) / 25.6 * K.hip, w, N.from), base, top);
  add(S.ends.middle, 0, S.wall + 2);
  for (const s of [-1, 1]) {
    add(S.ends.side.map(([x, z]) => [s * x, z] as const).concat([[s * 7.5, K.to]]), 0, S.wall + 2);
    for (const z of N.lines) add(pair(s, S.half, S.half + S.out - 0.6, z - 0.8, z + 0.8), 0, S.wall);
    for (const z of K.lines) add(pair(s, S.half, S.half + 1.8, z - 0.8, z + 0.8), 0, S.wall);
    for (const z of [5.5, 15.25, 25.15, 34.8]) add(pair(s, 13, S.half, z - 2.6, z + 2.6), S.wall + 1, 31);
    add(pair(s, S.half, P.x, P.z0, P.z1), 0, P.eaves + 1);
    add(pair(s, 13.7, P.x - 2, P.z0 + 3, P.z1 - 3), P.eaves + 1, 33);
    add(box(s * S.roman.x - S.roman.r, S.roman.z - S.roman.r, s * S.roman.x + S.roman.r, S.front), S.wall + 1, S.roman.square + 1);
    add(oct(s * S.roman.x, S.roman.z, S.roman.r), S.roman.square + 1, S.roman.oct + 2);
    add(oct(s * S.roman.x, S.roman.z, 1.9), S.roman.oct + 2, 59.5);
    add(pair(s, S.half, D.out, D.z - D.half, D.z + D.half), 0, D.top + 0.8);
  }
  // the Riesentor's porch: two sides and what is over the mouth; the choir's end buttresses
  add(box(-3.5, S.front, 3.5, S.porch.z), 8.6, S.porch.top + 1);
  for (const s of [-1, 1]) {
    add(pair(s, 3.5, S.porch.half, S.front, S.porch.z), 0, S.porch.top + 1);
    add(pair(s, 2.8, 4.4, -54.3, -51.5), 0, S.wall);
    add(pair(s, 15.3, 16.9, -45.5, -42.4), 0, S.wall);
  }
  add(box(-S.roman.x, S.front - 1.6, S.roman.x, S.front), S.wall + 1, S.roman.square + 1);
  for (const T of [S.south, S.north] as const) {
    const s = Math.sign(T.x), tops = T.tops, h = T.half[0];
    tops.forEach((top, i) => add(box(T.x - T.half[i < 3 ? 0 : 1], T.z - T.half[i < 3 ? 0 : 1], T.x + T.half[i < 3 ? 0 : 1], T.z + T.half[i < 3 ? 0 : 1]), i ? tops[i - 1] : 0, top + (i + 1 < tops.length ? 0 : 1)));
    T.out.forEach((o, i) => { for (const k of [-1, 1]) {
      const base = i ? tops[i - 1] : 0, c = h - 1;
      add(box(T.x + k * c - 1, T.z - h - o, T.x + k * c + 1, T.z + h + o), base, tops[i]);
      add(pair(s, Math.abs(T.x) + h - 1, Math.abs(T.x) + h + o, T.z + k * c - 1, T.z + k * c + 1), base, tops[i]);
    } });
    // the porch between the outer buttresses
    const [a, b] = [Math.abs(T.x) + h, Math.abs(T.x) + h + 3.4];
    add(pair(s, a, b, T.z - 2.9, T.z + 2.9), 9.4, 13);
    add(pair(s, a, b, T.z - h + 2, T.z - 2.9), 0, 13);
    add(pair(s, a, b, T.z + 2.9, T.z + h - 2), 0, 13);
  }
  const H = S.south;
  S.octagon.forEach(([r, top], i) => add(oct(H.x, H.z, r), i ? S.octagon[0][1] : H.tops[3], top));
  [[3.5, 102], [2.4, 112], [1.4, 122], [0.8, 131]].forEach(([r, top], i, all) => add(oct(H.x, H.z, r), i ? all[i - 1][1] : 92, top));
  add(oct(S.north.x, S.north.z, S.cap.r), S.north.tops[2], 63);
  add(oct(S.north.x, S.north.z, 1.1), 63, 67.5);
  for (const [x0, z0, x1, z1, eaves, ridge] of S.annexes) add(box(x0, z0, x1, z1), 0, (eaves + ridge) / 2);
  return out;
}

export const ST_STEPHENS_ENTRY: Landmark = {
  id: 'st_stephens_cathedral',
  name: 'Собор Святого Стефана',
  city: 'Vienna',
  country: 'Austria',
  sourceRefs: [
    'OpenFreeMap tile (OSM building parts): anchor, turn, outline of the nave, choir, towers\' stages, gables, chapels, porches and low rooms (landmarks/stStephensCathedralPlan)',
    'Wikipedia, Stephansdom (German) and St. Stephen\'s Cathedral, Vienna (English): about 109 by 72 m, south tower 136.4 m, north tower 68.3 m with its Renaissance cap, Roman towers about 65 m, roof about 38 m high with 230-250 thousand glazed tiles in zigzags, the double-headed eagle on the choir\'s south side, two eagles on its north; walls\' height, storeys, windows, the tiles\' rhythm and colours by eye',
  ],
  dimensionsMeters: [72, ST_STEPHEN.high, 110],
  anchor: [16.373189, 48.208461],
  heading: -125.5 * Math.PI / 180,
  bounds: [-37, -3, -55.5, 36, ST_STEPHEN.high, 56],
  lods: [460, 1500],
  clear: box(-38, -56, 37, 57),
  collider: stStephensSolids(),
  status: 'review_needed',
  assetRequests: [],
};
