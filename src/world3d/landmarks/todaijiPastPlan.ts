import type { Hall } from './eastPlan.ts';
import type { PastLook } from './past.ts';
import type { Landmark, LandmarkSolid } from './registry.ts';
import {
  MIDDLE_GATE, NANDAIMON_ENTRY, TODAIJI_ENTRY, greatHallSolids, lanternSolid, middleGateSolids, nandaimonSolids, runSolids,
  type GreatHall, type MiddleGate, type Run,
} from './todaijiPlan.ts';

// Todai-ji in 764, the year the finial was raised on its eastern pagoda, in the frame of today's hall
// (todaijiPlan): the first Great Buddha Hall, eleven bays wide, its closed corridor, and the two pagodas
// of seven storeys. Records give the hall's and its base's outlines (290 by 170 and 326 by 206 shaku of
// 0.295 m); the pagoda is the reconstruction published by the Nara institute in 2024.

type P2 = [number, number];
const SHAKU = 0.295;

// ---- the first hall ----
const F = 3.4, HU = 145 * SHAKU, HV = 85 * SHAKU, UU = 125 * SHAKU, UV = 65 * SHAKU;
const HALL_764: Hall = {
  x: 0, z: 0, floor: F, hu: HU, hv: HV, bays: [11, 7], inset: [0, 0, 0, 0], r: 0.62, head: F + 8.8, beam: 1, plate: F + 11.6, eaves: F + 10.8, out: 5.6,
  upper: { hu: UU, hv: UV, foot: F + 16, plate: F + 24, eaves: F + 23.2, out: 6.6 },
  top: F + 41.4, ridge: 20, crest: [1.4, 1.5], bow: 0.2, endSize: 4.6, sag: 0.3, lift: 1, reach: 14, flare: 0.5, thick: 0.85, doors: [7, 3],
};
/** Lines of columns from half the bays, the middle one first (shaku). */
const lines = (half: readonly number[]) => { const out: number[] = []; let u = 0; for (const [i, b] of half.entries()) { u += i ? b : b / 2; out.push(u * SHAKU); } return [...out.map((v) => -v).reverse(), ...out]; };
export const FIRST: GreatHall = {
  hall: HALL_764,
  base: { low: [51.4, 33.4], lowTop: F - 1.2, up: [48.1, 30.4], foot: -5.5 },
  stairs: [-15, 0, 15].flatMap((x) => [{ x, z: 30.4, a: 0, half: 4, run: 2.2, y0: F, y1: F - 1.2 }, { x, z: 33.4, a: 0, half: 4, run: 3, y0: F - 1.2, y1: 0.3 + x * 0.03 }]),
  us: lines([30, 30, 30, 30, 20, 20]), vs: lines([26, 26, 26, 20]), upperUs: lines([30, 30, 30, 30, 20]), upperVs: lines([26, 26, 26]),
  post: 'red', green: true, step: 2.95,
};

// ---- the corridor and its two gates ----
const WX = -75.1, EX = 72.3, NZ = -56, MZ = 22, SZ = 125.6, G = MIDDLE_GATE;
/** The northern gate, a guess: today's middle gate over again. */
export const NORTH_GATE: MiddleGate = { ...G, z: NZ, ground: -1, steps: G.steps.map((s) => ({ ...s, z: s.z - G.z + NZ })) };
export const RUNS_764: readonly Run[] = [
  { a: [WX, -61.2], b: [WX, 130.8], ground: [-2.3, -2.3, -2.5, -2.6, -2.7, -2.8, -2.8, -2.8, -2.8, -2.7, -2.6, -2.5, -2.2, -1.7, -1.2, -0.6, 0.1, 1.3, 1.8, 2.8, 2.8], gables: true },
  { a: [EX, -61.2], b: [EX, 130.8], ground: [2.7, 2.7, 2.7, 2.9, 3.1, 3.4, 3.8, 4.2, 4.3, 4.2, 4, 3.6, 2.9, 2.2, 1.7, 1.2, 0.8, 0.6, 1.1, 2.4, 2.4], gables: true },
  { a: [WX, NZ], b: [-12.3, NZ], ground: [-2.3, -2.1, -1.7, -1.3, -1.2, -1.3, -1.4, -1] },
  { a: [EX, NZ], b: [10.7, NZ], ground: [2.7, 2.2, 1.8, 1.3, 0.6, -0.1, -0.7] },
  { a: [WX, MZ], b: [-51.4, MZ], ground: [-2.7, -2.3, -1.7] },
  { a: [EX, MZ], b: [51.4, MZ], ground: [4.3, 2.6, 2.1] },
  { a: [WX, SZ], b: [-12.3, SZ], ground: [2.8, 3.2, 3.5, 3.1, 1.9, 0.8, 0.2, 0.7] },
  { a: [EX, SZ], b: [10.7, SZ], ground: [2.4, 1.8, 1.7, 1.8, 2.4, 2.1, 0.7] },
];

// ---- the pagodas ----
/** Half widths of the seven storeys, their heights, the bays on a side. */
export const PAGODA = {
  half: [52, 48, 44, 40, 36, 32, 28].map((w) => w * SHAKU / 2), rise: [28, 19.6, 19.4, 19.2, 19, 18.8, 18.6].map((h) => h * SHAKU),
  bays: [[12, 10, 10], [11, 9.25, 9.25], [10, 8.5, 8.5], [9, 7.75, 7.75]].map(lines),
  even: [[4, 4], [5, 4], [6, 3]] as const,
  out: 4.3, podium: 11.8, floor: 1.9, foot: -7, r: 0.35, stairs: 2.6, total: 230.8 * SHAKU, body: 142.6 * SHAKU,
} as const;
const P = PAGODA;
/** The foot of each storey over the ground. */
export const storeyFeet = P.rise.map((_, i) => P.floor + P.rise.slice(0, i).reduce((a, b) => a + b, 0));

const square = (h: number): P2[] => [[-h, -h], [h, -h], [h, h], [-h, h]];
function pagodaSolids(): LandmarkSolid[] {
  const out: LandmarkSolid[] = [{ rings: [square(P.podium)], base: P.foot, top: P.floor, lift: 0 }];
  P.half.forEach((h, i) => { const y = storeyFeet[i], up = i ? 3.3 : 5.6; out.push({ rings: [square(h)], base: y, top: y + up, lift: 0 }, { rings: [square(h + P.out - i * 0.12)], base: y + up, top: y + up + 1.4, lift: 0 }); });
  out.push({ rings: [square(1.2)], base: P.floor + P.body, top: P.floor + P.total, lift: 0 });
  for (const s of [-1, 1]) for (const e of [0, 1]) { const a = P.podium, b = P.podium + P.stairs, w = 2.2, box: P2[] = [[-w, s * a], [w, s * a], [w, s * b], [-w, s * b]]; out.push({ rings: [e ? box.map(([u, v]): P2 => [v, u]) : box], base: P.foot, top: P.floor / 2, lift: 0 }); }
  return out;
}
function solids(): LandmarkSolid[] {
  const out = [...greatHallSolids(FIRST), lanternSolid()];
  for (const r of RUNS_764) runSolids(r, out);
  middleGateSolids(G, out); middleGateSolids(NORTH_GATE, out);
  return out;
}

const place = { city: 'Nara', country: 'Japan', heading: 0, status: 'review_needed', assetRequests: [] as string[] } as const;
const [lng, lat] = TODAIJI_ENTRY.anchor, PLACES = { west: -221, east: 219.5 }, PZ = 201;
const pagoda = (side: 'east' | 'west'): Landmark => ({
  ...place, id: `todaiji@764-${side}`, name: side === 'east' ? 'Тодай-дзи: восточная пагода' : 'Тодай-дзи: западная пагода',
  sourceRefs: [
    'Reconstruction followed: Nabunken Monograph 104 (2024), nabunken.go.jp/english/monograph/104.html: seven storeys from 52 to 28 shaku wide, 230.8 shaku (68 m) to the jewel, the finial 88.2 of it; five, four and three bays; red timbers, white walls, green window bars. Older proposals made it 100 m',
    'The western one stood by the same years and burned in 934; it is drawn the same. The podium 24 m square: news of the excavation of 2015',
    'Place, a guess: no source found gives it but "east and west before the hall", with earthen platforms left (ja.wikipedia.org, 東大寺). The western one stands on the only rise of that size in the terrain tiles there, 221 m west of the hall\'s middle and 201 m south; the eastern one mirrors it over the axis, where the terrain shows no rise. Either may be tens of metres off. The walled courts round the pagodas are left out',
  ],
  dimensionsMeters: [29, 70, 29], anchor: [lng + PLACES[side] / (111194.9 * Math.cos(lat * Math.PI / 180)), lat - PZ / 111194.9],
  bounds: [-16, -8, -16, 16, 71, 16], lods: [520, 1600], clear: square(16), collider: pagodaSolids(),
});

export const TODAIJI_PAST: PastLook[] = [{
  of: 'todaiji', year: 764,
  shows: [{
    ...place, id: 'todaiji@764', name: 'Тодай-дзи: первый Зал Большого Будды',
    sourceRefs: [
      'Reconstruction followed: the measures in the temple\'s records as given by Nabunken (sitereports.nabunken.go.jp, article 122505): the hall 290 by 170 shaku, its base 326 by 206, 156 shaku tall (the other reading is 126); eleven bays, from ja.wikipedia.org, 東大寺',
      'The corridor went right round the hall, with a gate in the north too (ja.wikipedia.org); it is drawn on the lines of today\'s, the northern side 56 m behind the hall\'s middle, a guess',
      'Guesses: how the 290 and 170 shaku part into bays, the heights of both eaves, the roof\'s pitch, the gates (as today\'s), the gilt shibi, colours by the pagoda\'s. The lecture hall and the monks\' houses to the north are left out',
    ],
    dimensionsMeters: [158, 50, 202], anchor: TODAIJI_ENTRY.anchor,
    bounds: [-81.5, -7.5, -72, 78.5, 51.2, 136.5], lods: [620, 1800],
    clear: TODAIJI_ENTRY.clear, clearRings: [...(TODAIJI_ENTRY.clearRings ?? []), [[-81, -68], [78, -68], [78, 34], [-81, 34]]],
    collider: solids(),
  }, {
    ...NANDAIMON_ENTRY, id: 'todaiji@764-nandaimon', part: undefined, name: 'Тодай-дзи: первые Большие Южные ворота',
    sourceRefs: ['The first gate fell in a storm in 962 and is not known: today\'s, on its place, painted red as the temple\'s other timbers were (a guess); see todaijiPlan'],
    collider: nandaimonSolids(),
  }, pagoda('east'), pagoda('west')],
}];
