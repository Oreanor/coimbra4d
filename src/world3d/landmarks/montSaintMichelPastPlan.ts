import { MONT, MONT_HALLS, MONT_HOUSES, MONT_PARISH, MONT_SAINT_MICHEL_ENTRY, MONT_WORKS, montSaintMichelSolids, rockRing, rockRows } from './montSaintMichelPlan.ts';
import type { PastLook } from './past.ts';
import { groundOf, rangeSolids, type P2, type Range } from './rangePlan.ts';
import type { LandmarkSolid } from './registry.ts';

// Mont-Saint-Michel in two years of its past, in the frame of today's model (montSaintMichelPlan), on the same rock:
// about 1180, the Romanesque abbey church in its full length with Robert de Torigni's two west towers, before the
// Merveille, the walls and the Gothic choir; and 1875, the abbey of today under the squat square tower of 1602.
// Heights of the churches are over the church's floor.

export const MONT_OLD = {
  /** the square tower on the crossing from 1602 to 1892: half side, foot, cornice, the flat of its roof, the lamp's top, the tip */
  pavilion: { half: 6.3, foot: 13, storey: 27.4, top: 35, roof: 40.6, lamp: 43.4, tip: 46.4 },
  /** the nave's seven bays: the three western ones were pulled down after 1776 */
  bays: [6, 11.75, 17.5, 23.25, 29, 34.75, 40.5, 46.25],
  /** the two towers before the west front, the porch between them */
  west: { x: 7.2, z: 50.3, half: 3.9, foot: -1, storeys: [9, 17, 25.4], tip: 34, porch: { half: 3.3, z: 53.4, top: 8, lean: 10.6 } },
  /** Bernard du Bec's tower on the crossing */
  crossing: { half: 6, foot: 13, storeys: [26, 34.4], tip: 46 },
  /** the Romanesque choir: half widths of the vessel and of the aisles, where they end, the apse's radius, the small apses' */
  choir: { half: 5.1, aisle: 9.9, end: -15.5, apse: -17, r: 4.9, small: 2.3 },
} as const;

/** The abbey's houses about 1180: the monks' walk and dormitory north of the nave, which still stand, and Robert de Torigni's hostelry on the south, which fell in 1817. */
export const MONT_OLD_HALLS: readonly Range[] = [
  ...MONT_HALLS.filter((r) => r.id === 'dormitory' || r.id === 'promenoir'),
  { id: 'hostelry', q: [[22.5, 24.4], [21, 47], [11.9, 47], [11.9, 24.4]], hill: [14, 14, 17, 17], eaves: 37, ridge: 44, ends: ['gable', 'gable'], lit: '013' },
];
/** The masses under the church: its terraces of today, the south aisle's and the choir's crypts. */
export const MONT_OLD_WORKS: readonly { ring: P2[]; foot: number; top: number }[] = [
  ...MONT_WORKS.slice(0, 3),
  { ring: [[8, 23.6], [8, 56], [11.8, 56], [11.8, 23.6]], foot: 9, top: MONT.floor - 0.04 },
  { ring: [[-10.7, -6.4], [-10.7, -17.2], [-5.4, -22.8], [5.4, -22.8], [10.7, -17.2], [10.7, -6.4]], foot: 12, top: MONT.floor - 0.06 },
];
/** The village: fewer and lower houses on the places of today's. */
export const MONT_OLD_HOUSES: readonly Range[] = [
  ...MONT_HOUSES.filter((h, i) => i % 3 !== 0 && i !== 26 && i !== 31).map((h): Range => ({ ...h, ends: ['gable', 'gable'], eaves: Math.max(Math.max(...h.hill) + 2.4, h.eaves - 2.6), ridge: Math.max(Math.max(...h.hill) + 2.4, h.eaves - 2.6) + (h.ridge - h.eaves) * 1.1 })),
  { ...MONT_PARISH, eaves: MONT_PARISH.eaves - 1.5, ridge: MONT_PARISH.ridge - 1 },
];

/** The bare top of the rock where later buildings stand: rings of points [x, level, z] from the abbey's foot of today up to the church, `n` to a stretch as in rockRows. */
export function summitRows(n: number): [number, number, number][][] {
  const foot = rockRows(n)[0], rise = [[1, 0], [0.84, 6.5], [0.64, 14.5], [0.44, 21], [0.2, 24]];
  return rise.map(([k, up], j) => foot.map(([x, y, z], i): [number, number, number] => {
    const zc = Math.max(-10, Math.min(44, z)), bump = j && j < 4 ? Math.sin(i * 12.9 / n + j * 4.1) * 1.3 : 0;
    return [-2 + (x + 2) * k, Math.min(38, y + up + bump), zc + (z - zc) * k];
  }));
}

const box = (x0: number, z0: number, x1: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const round = (x: number, z: number, r: number, n = 8): P2[] => Array.from({ length: n }, (_, k) => [x + Math.cos((k + 0.5) / n * Math.PI * 2) * r, z + Math.sin((k + 0.5) / n * Math.PI * 2) * r]);

function solids1180(): LandmarkSolid[] {
  const O = MONT_OLD, F = MONT.floor, N = MONT.nave, A = MONT.arm, C = O.choir, W = O.west, T = O.crossing, out: LandmarkSolid[] = [], west = O.bays[7];
  const add = (ring: P2[], base: number, top: number) => out.push({ rings: [ring], base, top });
  for (const y of [-34, -27, -20, -13, -6, 1, 7]) add(rockRing(y), MONT.deep, y);
  const S = summitRows(2); for (const [j, top] of [[1, 15], [2, 24], [3, 31]]) add(S[j].map(([x, , z]) => [x, z]), 4, top);
  for (const w of MONT_OLD_WORKS) add([...w.ring], w.foot - 3, w.top);
  for (const r of MONT_OLD_HALLS) for (const s of rangeSolids(r)) add(s.rings[0], s.base + groundOf(r), s.top + groundOf(r));
  add(box(-N.aisle, A.half, N.aisle, west), F - 1, F + N.lean - 1);
  for (const [w, base, top] of [[1, 0, N.eaves], [0.5, N.eaves, 22]] as const) { add(box(-N.half * w, C.apse, N.half * w, west), F + base, F + top); add(box(-A.end, -A.half * w, A.end, A.half * w), F + base, F + top); }
  add(box(-C.aisle, C.end, C.aisle, -A.half), F - 1, F + 10);
  add(round(0, C.apse, C.r), F - 1, F + 15);
  for (const s of [-1, 1]) { add(round(s * 7.5, C.end, C.small, 6), F - 1, F + 6); add(box(s * W.x - W.half, W.z - W.half, s * W.x + W.half, W.z + W.half), F - 1, F + W.storeys[2] + 1.5); }
  add(box(-W.porch.half, west - 0.5, W.porch.half, W.porch.z), F - 1, F + W.porch.top);
  add(box(-T.half, -T.half, T.half, T.half), F, F + T.storeys[1] + 1); add(round(0, 0, 3.4), F + T.storeys[1] + 1, F + 40.5);
  for (const r of MONT_OLD_HOUSES) out.push(...rangeSolids(r));
  return out;
}

const P = MONT_OLD.pavilion, { sourceRefs: _today, ...FRAME } = MONT_SAINT_MICHEL_ENTRY;

export const MONT_SAINT_MICHEL_PAST: PastLook[] = [
  {
    of: 'mont_saint_michel', year: 1180, about: true,
    shows: [{
      ...FRAME,
      id: 'mont_saint_michel@1180',
      sourceRefs: [
        'E. Corroyer, Description de l\'abbaye du Mont Saint-Michel (1877, archive.org): the nave of seven bays (found in the digs of 1875), the open timber roof, the two towers and the porch set before the west front by Robert de Torigni about 1180, his hostelry on the south (fell in 1817), Bernard du Bec\'s tall tower on the crossing; the lost choir can only be drawn after Cerisy-la-Forêt, as he says',
        'French Wikipedia, Abbaye du Mont-Saint-Michel: floor 78.6 m, nave walls 17 m high, dates; the four standing bays and the transept as in today\'s model',
        'Guesses: heights and roofs of the three towers, the choir\'s bays, the hostelry\'s height, the bare rock where the Merveille and the lodgings stand today; the village is a choice of today\'s plots under thatch, its palisade is not drawn',
      ],
      dimensionsMeters: [218, 126, 268],
      bounds: [-108, -46, -166, 135, 91, 128],
      collider: solids1180(),
    }],
  },
  {
    of: 'mont_saint_michel', year: 1875,
    shows: [{
      ...FRAME,
      id: 'mont_saint_michel@1875',
      sourceRefs: [
        'As today\'s model but for the crossing: E. Corroyer, Description de l\'abbaye (1877), written before the works, has "the massive square pavilion" built in 1602 after the lightning of 1594 and still standing; it was taken down in 1892, the needle of 1897 took its place',
        'The pavilion\'s height (a little over the choir\'s ridge), its low roof and the lamp on it by eye after views of the 1870s; no published measure was found',
        'The causeway came in 1879: the roads stay today\'s',
      ],
      dimensionsMeters: [232, 127, 284],
      bounds: [-108, -46, -166, 135, 91, 128],
      collider: montSaintMichelSolids([[box(-P.half, -P.half, P.half, P.half), 0, P.top + 1], [round(0, 0, 3.6), P.top + 1, P.roof], [round(0, 0, 1.3, 6), P.roof, P.lamp]]),
    }],
  },
];
