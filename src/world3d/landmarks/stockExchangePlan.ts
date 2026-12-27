import type { Landmark, LandmarkSolid } from './registry.ts';

// The old Stock Exchange on the Spit of Vasilyevsky Island, metres: x along the building to the Neva,
// z along its front. The podium with its stairs, side ramps and the hall follow the tiles' outline;
// 10 by 14 columns 11.35 m high are published; what is above them is measured off photographs.

export const EXCHANGE = {
  /** the granite podium; at both ends a flight of stairs between two blocks, on the long sides ramps up to a landing */
  podium: { x: 47.7, z: 35.4, top: 3.4 },
  stairs: { half: 19.9, out: 54.4, block: 29 },
  ramps: { out: 42, from: 33.7, landing: 10.6 },
  /** the colonnade: axes of its corner columns, the step between columns */
  order: { x: 40.625, z: 28.125, step: 6.25, r: 1.15, top: 14.75 },
  beam: { x: 41.7, z: 29.2, top: 18.1, attic: 19.1 },
  hall: { x: 34.3, z: 22.2, eaves: 24.2, ridge: 30 },
  /** the great half-round window in either gable: its middle, the pane's radius, the rays' */
  arch: { y: 18.3, pane: 7.1, step: 8.2, rays: 10.5 },
  /** the plinth before that window, on which the figures sit: out of the hall's wall */
  group: { d0: 4.3, d1: 6.7, half: 8.3, top: 20.1 },
  lantern: { x: 6.9, z: 5.8, top: 32 },
} as const;

const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const both = (x: number, z: number) => box(-x, -z, x, z);

export function exchangeSolids(): LandmarkSolid[] {
  const E = EXCHANGE, P = E.podium, S = E.stairs, R = E.ramps, O = E.order, out: LandmarkSolid[] = [];
  out.push({ rings: [both(P.x, P.z)], base: -3, top: P.top });
  for (const s of [-1, 1]) {
    const x = (a: number, b: number): [number, number] => s > 0 ? [a, b] : [-b, -a];
    const [w0, w1] = x(P.x, S.out);
    for (const t of [-1, 1]) out.push({ rings: [box(w0, t > 0 ? S.half : -S.block, w1, t > 0 ? S.block : -S.half)], base: -3, top: P.top });
    // the stairs, in three
    for (let i = 0; i < 3; i++) {
      const [a, b] = x(P.x + (S.out - P.x) * i / 3, P.x + (S.out - P.x) * (i + 1) / 3);
      out.push({ rings: [box(a, -S.half, b, S.half)], base: -3, top: P.top * (2.5 - i) / 3 });
    }
    const z0 = s > 0 ? P.z : -R.out, z1 = s > 0 ? R.out : -P.z;
    out.push({ rings: [box(-R.landing, z0, R.landing, z1)], base: -3, top: P.top });
    for (const t of [-1, 1]) for (let i = 0; i < 4; i++) {
      const a = t * (R.landing + (R.from - R.landing) * i / 4), b = t * (R.landing + (R.from - R.landing) * (i + 1) / 4);
      out.push({ rings: [box(Math.min(a, b), z0, Math.max(a, b), z1)], base: -3, top: P.top * (3.5 - i) / 4 });
    }
  }
  const column = (x: number, z: number) => out.push({ rings: [box(x - O.r, z - O.r, x + O.r, z + O.r)], base: P.top, top: O.top });
  for (let i = 0; i < 14; i++) for (const s of [-1, 1]) column(-O.x + i * O.step, s * O.z);
  for (let i = 1; i < 9; i++) for (const s of [-1, 1]) column(s * O.x, -O.z + i * O.step);
  const H = E.hall, B = E.beam;
  out.push({ rings: [both(H.x, H.z)], base: P.top, top: H.eaves }, { rings: [both(H.x, H.z / 2)], base: H.eaves, top: (H.eaves + H.ridge) / 2 + 0.6 });
  out.push({ rings: [both(B.x + 0.9, B.z + 0.9)], base: O.top, top: B.top + 0.4 });
  return out;
}

export const STOCK_EXCHANGE_ENTRY: Landmark = {
  id: 'spb_stock_exchange',
  name: 'Биржа',
  city: 'Saint Petersburg',
  country: 'Russia',
  sourceRefs: ['OpenFreeMap tile 14/9571/4762 (OSM building parts): outline of the podium, stairs, ramps, hall and lantern (landmarks/stockExchangePlan); 44 Doric columns, 10 by 14, 11.35 m high as published; entablature, gables and windows measured off photographs, the two groups of figures by eye'],
  dimensionsMeters: [108.8, EXCHANGE.lantern.top, 84],
  anchor: [30.3046032, 59.9434858],
  heading: 31.05 * Math.PI / 180,
  bounds: [-54.6, -3, -42.3, 54.6, EXCHANGE.lantern.top, 42.3],
  lods: [300, 950],
  clear: [[-55, -43], [55, -43], [55, 43], [-55, 43]],
  collider: exchangeSolids(),
  status: 'review_needed',
  assetRequests: [],
};
