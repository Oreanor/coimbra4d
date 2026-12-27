import type { Landmark, LandmarkSolid } from './registry.ts';

// Buckingham Palace, metres; z to the Mall (the east front), x to Constitution Hill (north-west),
// the middle of the east front and of the quadrangle at x = 0. The ranges follow the tiles'
// building parts (scripts/landmark-plan.mjs). The front is 108 m long and 24 m high; before it
// the forecourt with its railings and three gates, and the Victoria Memorial, 25 m.

type Ring = [number, number][];
export const box = (x0: number, z0: number, x1: number, z1: number): Ring => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

export const BUCKINGHAM = {
  foot: -3,
  /** Webb's Portland stone towards the Mall: rusticated ground storey, giant order, cornice, balustrade */
  east: { ground: 6.2, order: 6.9, capital: 16.6, frieze: 18.4, cornice: 19.1, rail: 20.5, z: 44.5, back: 30.6 },
  /** the middle of the east range, with the way through under the balcony */
  mid: { half: 9.6, z0: 27.9, z1: 47, way: 2.3, spring: 3.2, balcony: 6.6, deep: 2.1 },
  end: { x0: 40.3, x1: 53.8, z0: 22.3, z1: 46.1 },
  /** Nash's Bath stone round the quadrangle and to the garden; the middle has an attic storey more */
  bath: { ground: 5.3, order: 5.9, capital: 14.3, frieze: 15.7, cornice: 16.2, rail: 17.5, attic: 21.6, top: 23.4 },
  bow: { x: 0.5, z: -73.6, r: 7.1, rail: 21 },
  /** the grand entrance: a carriage porch of paired columns, a second order over it, a gable */
  porch: { half: 8.3, z0: -41.1, z1: -30.1, floor: 5.8, order: 6.4, capital: 13.8, frieze: 15.4, rise: 3.3, pairs: [2.7, 7.2], rows: [-31.3, -37.2] },
  low: { cornice: 5.6, rail: 6.3 },
  /** the forecourt's railings and its gates: [x, half the way] */
  court: { z: 86.5, half: 62, side: 70, turn: 78.5, back: 24.6, top: 3.6, gates: [[-47.3, 3], [0, 3.2], [47.3, 3]] },
  memorial: { x: 0, z: 143.8, r: 16, top: 1.8, basin: 19.2, height: 25 },
  pole: 33,
} as const;

/** A part of the palace: its box, its dress and the sides dressed: f +z, r +x, b −z, l −x; in capitals the plain court dress. */
export type Part = { x0: number; z0: number; x1: number; z1: number; dress: 'bath' | 'tall' | 'mid' | 'low'; sides: string };
const part = (x0: number, z0: number, x1: number, z1: number, dress: Part['dress'], sides: string): Part => ({ x0, z0, x1, z1, dress, sides });

export const PARTS: readonly Part[] = [
  // the middle of the garden side, between the garden and the quadrangle, and its wings
  part(-26.9, -73.4, 28.1, -41.1, 'tall', 'bFRL'), part(-52.9, -72.1, -26.9, -44.9, 'bath', 'bl'), part(28.1, -72.1, 54.2, -46.1, 'bath', 'br'),
  // the quadrangle's north and south ranges, each with its middle brought forward
  part(40.8, -46.1, 54.2, 22.3, 'bath', 'RL'), part(36.4, -18.4, 40.8, 4, 'bath', 'LFB'),
  part(-48, -25.8, -39.6, 22.3, 'bath', 'RL'), part(-39.6, -18.2, -35.8, 3.9, 'bath', 'RFB'), part(-51.5, 10.9, -48, 22.3, 'bath', 'LB'),
  // the glazed passages in the quadrangle's corners
  part(28.1, -46.1, 40.8, -38.9, 'low', 'F'), part(36.4, -38.9, 40.8, -18.4, 'low', 'L'), part(-39.6, -44.9, -26.9, -38.8, 'low', 'F'), part(-39.6, -38.8, -37.2, -18.2, 'low', 'R'),
  part(36.5, 4, 40.8, 30.6, 'low', 'L'), part(-39.6, 3.9, -37, 30.6, 'low', 'R'),
  // the ballroom's block and what stands round the Ambassadors' Court
  part(-84.5, -77, -63.9, -40.4, 'tall', 'blF'), part(-63.9, -70.3, -52.9, -40.4, 'bath', 'B'), part(-83.2, -40.4, -39.6, -25.8, 'bath', 'FL'),
  part(-61.3, -26, -48, 10.9, 'low', 'L'), part(-92.9, 11.5, -51.5, 24.3, 'low', 'FLB'),
  part(-109, -75.7, -95.5, -40.6, 'mid', 'LFBR'), part(-95.5, -70.4, -84.5, -59, 'mid', 'FB'), part(-91.8, -59, -84.5, -44, 'mid', 'LF'), part(-102.2, -40.6, -83.2, -26.1, 'low', 'FLR'),
  part(-123.2, -97.2, -115.9, -81.5, 'low', 'LFBR'), part(-115.9, -97.2, -102.9, -88, 'low', 'FB'), part(-102.9, -97.1, -92.4, -75.7, 'low', 'BL'), part(-92.4, -95.3, -71.7, -77, 'low', 'B'), part(-71.7, -90.9, -65.5, -77, 'low', 'B'), part(-65.5, -77.3, -52.9, -70.3, 'low', 'R'),
  // to Constitution Hill
  part(54.2, -19, 55, 20, 'low', 'R'), part(53.8, 20, 86.8, 24, 'low', 'FB'), part(86.8, 16, 92.4, 24, 'low', 'FRBL'),
];
/** Bays brought forward on giant columns, on the garden fronts (z −1) and the ballroom's: middle, half width, the wall behind, how far out. */
export const ACCENTS = [
  { x: -23.5, half: 3.4, z: -73.4, out: 1.9 }, { x: 24.8, half: 3.4, z: -73.4, out: 1.9 }, { x: -49.7, half: 3.3, z: -72.1, out: 3.2 }, { x: 50.8, half: 3.4, z: -72.1, out: 3 },
  { x: -80.6, half: 3.4, z: -77, out: 1.6 }, { x: -67.8, half: 3.4, z: -77, out: 1.6 },
] as const;
/** Nash's two garden pavilions in the shape of Ionic temples, gable to the garden. */
export const TEMPLES = [[54.2, -96, 67.4, -65.7], [-65.5, -95.3, -52.5, -77.3]] as const;

export const topOf = (dress: Part['dress']) => dress === 'tall' ? BUCKINGHAM.bath.top : dress === 'bath' ? BUCKINGHAM.bath.rail : dress === 'mid' ? 11.6 : BUCKINGHAM.low.rail;

/** The runs of the forecourt's railings, the gates left out. */
export function railRuns(): [readonly [number, number], readonly [number, number]][] {
  const C = BUCKINGHAM.court, out: [readonly [number, number], readonly [number, number]][] = [];
  let from = -C.half as number;
  for (const [x, w] of C.gates) { out.push([[from, C.z], [x - w - 1.4, C.z]]); from = x + w + 1.4; }
  out.push([[from, C.z], [C.half, C.z]]);
  for (const s of [-1, 1]) out.push([[s * C.half, C.z], [s * C.side, C.turn]], [[s * C.side, C.turn], [s * C.side, C.back]]);
  return out;
}

const circle = (x: number, z: number, r: number, n: number): Ring => Array.from({ length: n }, (_, k) => [x + Math.cos((k + 0.5) / n * 2 * Math.PI) * r, z + Math.sin((k + 0.5) / n * 2 * Math.PI) * r]);

export function buckinghamPalaceSolids(): LandmarkSolid[] {
  const B = BUCKINGHAM, E = B.east, M = B.mid, D = B.end, P = B.porch, C = B.court, V = B.memorial, out: LandmarkSolid[] = [];
  const put = (ring: Ring, base: number, top: number) => out.push({ rings: [ring], base, top });
  for (const p of PARTS) put(box(p.x0, p.z0, p.x1, p.z1), B.foot, topOf(p.dress));
  for (const a of ACCENTS) put(box(a.x - a.half, a.z - a.out, a.x + a.half, a.z), B.foot, B.bath.cornice);
  for (const [x0, z0, x1, z1] of TEMPLES) put(box(x0, z0, x1, z1), B.foot, 6.5);
  put(circle(B.bow.x, B.bow.z, B.bow.r, 16), B.foot, B.bow.rail);
  // the east range, open under its middle
  for (const s of [-1, 1]) {
    const pair = (a: number, b: number): [number, number] => s > 0 ? [a, b] : [-b, -a];
    const [a0, a1] = pair(M.half, D.x0), [b0, b1] = pair(D.x0, D.x1), [c0, c1] = pair(M.way, M.half);
    put(box(a0, E.back, a1, E.z), B.foot, E.rail);
    put(box(b0, D.z0, b1, D.z1), B.foot, E.rail);
    put(box(c0, M.z0, c1, M.z1), B.foot, E.rail);
  }
  put(box(-M.way, M.z0, M.way, M.z1), M.spring + 1.4, E.rail);
  put(box(-6.6, M.z1, 6.6, M.z1 + M.deep), 6, 7.6);
  // the grand entrance stands on its columns
  for (const z of P.rows) for (const x of P.pairs) for (const s of [-1, 1]) put(box(s * x - 1.05, z - 0.5, s * x + 1.05, z + 0.5), B.foot, P.floor);
  put(box(-P.half, P.z0, P.half, P.z1), 4.9, P.frieze + 1);
  // the railings and the gates' piers
  for (const [p, q] of railRuns()) {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = (p[1] - q[1]) / l * 0.3, nz = (q[0] - p[0]) / l * 0.3;
    put([[p[0] - nx, p[1] - nz], [q[0] - nx, q[1] - nz], [q[0] + nx, q[1] + nz], [p[0] + nx, p[1] + nz]], -2, C.top);
  }
  for (const [x, w] of C.gates) for (const s of [-1, 1]) put(box(x + s * (w + 0.75) - 0.75, C.z - 0.75, x + s * (w + 0.75) + 0.75, C.z + 0.75), -2, 5.4);
  // the memorial: its steps and basins, the pedestal, the pylon, the four bronze groups
  put(circle(V.x, V.z, V.r, 20), -2, V.top);
  for (const s of [-1, 1]) put(s > 0 ? box(V.x + 10, V.z - 7.5, V.x + V.basin, V.z + 7.5) : box(V.x - V.basin, V.z - 7.5, V.x - 10, V.z + 7.5), -2, 1.4);
  put(circle(V.x, V.z, 5.4, 8), V.top, 9);
  put(box(V.x - 2, V.z - 2, V.x + 2, V.z + 2), 9, V.height - 3);
  for (const s of [-1, 1]) for (const t of [-1, 1]) put(box(V.x + s * 9.2 - 1.3, V.z + t * 9.2 - 1.3, V.x + s * 9.2 + 1.3, V.z + t * 9.2 + 1.3), V.top, 6.4);
  return out;
}

export const BUCKINGHAM_PALACE_ENTRY: Landmark = {
  id: 'buckingham_palace',
  name: 'Букингемский дворец',
  city: 'London',
  country: 'United Kingdom',
  sourceRefs: [
    'OpenFreeMap tile 14/8185/5448 (OSM building parts and roads): anchor, turn, every range, the bow, the porch, the gates\' places, the memorial (landmarks/buckinghamPalacePlan)',
    'en.wikipedia.org/wiki/Buckingham_Palace: the front 108 m long, 24 m high; the Victoria Memorial 25 m high, 32 m across; Historic England 1239087 (through a search summary): the garden front with five accents and a bow of five windows, the quadrangle\'s portico of four columns over the archway; storeys, orders, railings and sculpture by eye',
  ],
  dimensionsMeters: [215.6, 24, 144.5],
  anchor: [-0.142328, 51.501132],
  // +z to the Mall, +x to Constitution Hill
  heading: 123.4 * Math.PI / 180,
  bounds: [-125, -3.2, -98.5, 94, 34.5, 164],
  lods: [420, 1400],
  clear: box(-124.5, -98, 93.5, 48),
  clearRings: [box(-24, 128, 24, 160)],
  collider: buckinghamPalaceSolids(),
  status: 'review_needed',
  assetRequests: [],
};
