import type { LandmarkSolid } from './registry.ts';
import type { PastLook } from './past.ts';
import { ARLES as A, ARLES_CLEAR, BAYS, box, halfRing, joint, ringSolids, seatSolids, spoke, tier, towerSolid, type Point, type SeatBand, type Step } from './arlesArenaPlan.ts';

// The amphitheatre of Arles in two other years, in today's own frame (arlesArenaPlan): about 100, new, its third
// storey and all its seats in place; and about 1700, walled up into a fortress, with a little town inside it.

const N = A.bays;

/** About 100: the entablature over the upper arches, the attic over it, the masts behind the attic. */
export const WHOLE = { frieze: [16.1, 17.1], top: 21.9, thick: 1.2, mast: 25.6 } as const;
/** The seats in four banks, a wall with doors between each two; the last bank lies over the vaults of the upper gallery. */
export const SEATS_WHOLE: { foot: number; bands: readonly SeatBand[] } = {
  foot: 2.6,
  bands: [
    { to: [0.9, 2.6], stuff: 'trim' }, { to: [4.3, 4.1], stuff: 'marble', rows: 4 }, { to: [4.6, 4.1], stuff: 'trim' }, { to: [4.6, 5.1], stuff: 'stone' }, { to: [5.2, 5.1], stuff: 'trim' },
    { to: [10.8, 7.7], stuff: 'seats', rows: 8 }, { to: [11.1, 7.7], stuff: 'trim' }, { to: [11.1, 9.7], stuff: 'stone' }, { to: [11.8, 9.7], stuff: 'trim' },
    { to: [18.9, 13.2], stuff: 'seats', rows: 10 }, { to: [19.2, 13.2], stuff: 'trim' }, { to: [19.2, 14.6], stuff: 'stone' }, { to: [19.8, 14.6], stuff: 'trim' },
    { to: [31.2, 20.2], stuff: 'seats', rows: 14 }, { to: [32.2, 20.2], stuff: 'trim' },
  ],
};
const STEPS_WHOLE: readonly Step[] = [[0, 2.6], [2.6, 3.8], [4.6, 5.3], [7.6, 7], [11.1, 9.9], [14.8, 11.8], [19.2, 15.2], [23.4, 17.3]];
/** The boxes of honour in the middle of both long sides: how far out they reach, half their width. */
export const BOX = { from: 0.7, to: 4.4, half: 4.2, floor: 4.2, roof: 7.4 } as const;

function wholeSolids(): LandmarkSolid[] {
  const out = [...ringSolids(17), ...seatSolids(STEPS_WHOLE, 27)];
  // the last rows, on the vaults of the upper gallery
  for (const s of [1, -1]) out.push({ rings: [[...halfRing(...tier(26.9), s, 16, 0), ...halfRing(...tier(32.2), s, 16, 0).reverse()]], base: 15.9, top: 19.6 });
  // the attic all the way round
  for (let k = 0; k < N; k += 5) out.push({ rings: [[...Array.from({ length: 6 }, (_, i) => joint(k + i, 0)), ...Array.from({ length: 6 }, (_, i) => joint(k + 5 - i, -WHOLE.thick))]], base: 17, top: WHOLE.top });
  return out;
}

/** The town: which bays lanes come in by, and the two streets. The round one lies a little to the east of the building's middle. */
export const TOWN = {
  ways: [0, 12, 38] as readonly number[], gate: { half: 2.15, spring: 3.4 },
  street: { z: 3.1, inner: { a: 37.8, b: 23.2 }, outer: { a: 42.2, b: 27.6 } },
  /** the walled-up rim, and where a lean-to of tiles covers its vaults */
  top: 15.6, leanTo: (k: number) => (k > 46 && k < 58) || (k > 38 && k < 43),
  towers: [...A.towers, { k: 30, half: 4.1, top: 26 }],
  cross: [16.5, 6.6] as Point, well: [-15, -14.5] as Point,
} as const;

/** A steady scatter: the same town for everyone. */
const pick = (k: number, salt: number) => { const s = Math.sin(k * 127.1 + salt * 311.7) * 43758.5453; return s - Math.floor(s); };

/**
 * A house on four corners, the first two its front, left to right as seen from the street's side or right to left.
 * `ridge`: along the front, across it, a lean-to rising to the back, or a flat top with battlements; `low`: its front
 * is hidden up to here by the house before it; `lane`: its side walls (after the front's end, before its start) look
 * on a lane.
 */
export type House = { plan: [Point, Point, Point, Point]; eaves: number; rise: number; ridge: 'along' | 'across' | 'lean' | 'flat'; low: number; tone: number; lane?: [boolean, boolean]; open?: boolean };

const mix = (p: Point, q: Point, t: number): Point => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

/** The wedge-shaped plots between the round street and the walls, each two or three houses deep, climbing the old seats. */
function wedges(): House[] {
  const out: House[] = [], { street, ways } = TOWN;
  const foot = (j: number): Point => { const [x, z] = spoke(j, street.outer.a, street.outer.b); return [x, z + street.z]; };
  const back = (j: number): Point => { const k = Math.floor(j), t = j - k, p = joint(k, -A.gallery); return t ? mix(p, joint(k + 1, -A.gallery), t) : p; };
  ways.forEach((way, w) => {
    const from = way + 1, to = w + 1 < ways.length ? ways[w + 1] : N + ways[0];
    // plots a bay and a half wide, more or less
    const cuts = [from];
    for (let j = from; to - j > 2.4;) { j += pick(j * 2, 1) > 0.6 ? 2 : pick(j * 2, 1) > 0.25 ? 1.5 : 1; cuts.push(j); }
    if (to - cuts[cuts.length - 1] < 0.9) cuts.pop();
    cuts.push(to);
    for (let i = 0; i < cuts.length - 1; i++) {
      const [j0, j1] = [cuts[i], cuts[i + 1]], id = Math.round((j0 % N) * 2), [a0, a1, b0, b1] = [foot(j0), foot(j1), back(j0), back(j1)];
      const first = 0.34 + pick(id, 2) * 0.08, second = 0.68 + pick(id, 3) * 0.07, lane: [boolean, boolean] = [i === cuts.length - 2, i === 0];
      const at = (s: number, e: number): House['plan'] => [mix(a0, b0, s), mix(a1, b1, s), mix(a1, b1, e), mix(a0, b0, e)];
      const e1 = 5.6 + Math.floor(pick(id, 4) * 3) * 1.3, e2 = Math.max(e1 + 0.8, 8 + pick(id, 5) * 2.4), e3 = 10.4 + pick(id, 6) * 2.6;
      out.push({ plan: at(0, first), eaves: e1, rise: 1.4 + pick(id, 7) * 0.7, ridge: 'along', low: 0, tone: Math.floor(pick(id, 8) * 5), lane });
      out.push({ plan: at(first, second), eaves: e2, rise: 1.5, ridge: pick(id, 9) > 0.7 ? 'lean' : 'along', low: e1 + 1, tone: Math.floor(pick(id, 10) * 5), lane });
      // under the walls: more houses, or a bare plot of the old seats (most of them to the north-west and south-west)
      const west = j0 % N > 39 && j0 % N < 58, yard = pick(id, 11) < (west ? 0.5 : 0.14);
      out.push(yard ? { plan: at(second, 1), eaves: 7.4, rise: 0, ridge: 'flat', low: 7.4, tone: 5, lane, open: true }
        : { plan: at(second, 1), eaves: e3, rise: 1.6, ridge: pick(id, 12) > 0.45 ? 'lean' : 'along', low: e2 + 0.8, tone: Math.floor(pick(id, 13) * 5), lane });
    }
  });
  return out;
}

/** The blocks on the arena, after the cadastral plan of 1830: corners in turn, how many houses along the first side and across it. */
const BLOCKS: { ring: [Point, Point, Point, Point]; along: number; deep: number; high?: number }[] = [
  { ring: [[29.5, -2.4], [36.6, -2.4], [32.4, -8.6], [27.8, -8]], along: 1, deep: 1, high: 7 },
  { ring: [[25.5, -8.4], [15.5, -12.6], [20.4, -16.2], [30.4, -10.5]], along: 2, deep: 1 },
  { ring: [[1.2, -7.2], [19.3, 2.2], [23.3, -5], [6.6, -13.2]], along: 3, deep: 2 },
  { ring: [[-5, -12.6], [0, -10.6], [4.8, -15.6], [-2, -19.6]], along: 1, deep: 1, high: 11.5 },
  { ring: [[36.6, 2.4], [28.6, 2.4], [27, 8.4], [34, 11.4]], along: 1, deep: 1, high: 8.4 },
  { ring: [[26.3, 9.2], [19.6, 11.2], [27.6, 18.5], [33.2, 12.9]], along: 1, deep: 2 },
  { ring: [[18, 12.6], [4, 21.6], [8, 25.5], [25.8, 19.8]], along: 3, deep: 1 },
  { ring: [[-5, -6.6], [8, -0.2], [7.2, 7.2], [-5, 7.8]], along: 2, deep: 2 },
  { ring: [[-14, -11], [-5, -6.6], [-5, 7.8], [-15, 7.6]], along: 1, deep: 3 },
  { ring: [[-27, -7.6], [-14, -11], [-15, 7.6], [-24, 4]], along: 2, deep: 2 },
  { ring: [[-7, 11.8], [9, 11.8], [1, 19.4], [-7, 22]], along: 2, deep: 1 },
  { ring: [[-17, 11.8], [-7, 11.8], [-7, 24.6], [-17, 23.4]], along: 1, deep: 2 },
  { ring: [[-28, 9.2], [-17, 11.8], [-17, 23.4], [-27.4, 18.4]], along: 2, deep: 2 },
  { ring: [[-31, 11.6], [-30.4, 1.4], [-36.4, -2.4], [-35.4, 8.4]], along: 2, deep: 1 },
];
function blocks(): House[] {
  const out: House[] = [];
  BLOCKS.forEach(({ ring: [a, b, c, d], along, deep, high }, n) => {
    const p = (u: number, v: number): Point => mix(mix(a, b, u), mix(d, c, u), v);
    for (let i = 0; i < along; i++) for (let j = 0; j < deep; j++) {
      const id = 200 + n * 9 + i * 3 + j, [u0, u1, v0, v1] = [i / along, (i + 1) / along, j / deep, (j + 1) / deep], back = deep > 1 && j === deep - 1;
      // the last row looks out the other way
      const plan: House['plan'] = back ? [p(u1, v1), p(u0, v1), p(u0, v0), p(u1, v0)] : [p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1)];
      const ends: [boolean, boolean] = [i === along - 1, i === 0];
      out.push({ plan, eaves: high ?? 5.4 + pick(id, 4) * 3.6, rise: high === 11.5 ? 0 : 1.4 + pick(id, 7) * 0.6, ridge: high === 11.5 ? 'flat' : pick(id, 9) > 0.8 ? 'across' : 'along', low: 0, tone: Math.floor(pick(id, 8) * 5), lane: back ? [ends[1], ends[0]] : ends });
    }
  });
  return out;
}

/** Houses leaning on the walls from outside: a long row to the north-east, three before the east tower, a few to the south-east. */
function lodgers(): House[] {
  const out: House[] = [];
  for (const [from, to, deep] of [[2, 11, 4.6], [14, 17, 3.2], [19, 25, 4.8]]) for (let k = from; k < to; k++) {
    if (pick(k, 14) < 0.12) continue;
    const e = 5 + pick(k, 15) * 3.4, d = deep * (0.85 + pick(k, 16) * 0.25);
    out.push({ plan: [joint(k + 1, d), joint(k, d), joint(k, 0.02), joint(k + 1, 0.02)], eaves: e, rise: 2 + pick(k, 17), ridge: 'lean', low: 0, tone: Math.floor(pick(k, 18) * 5), lane: [true, true] });
  }
  return out;
}
export const HOUSES: readonly House[] = [...wedges(), ...blocks(), ...lodgers()];

/** The church of Saint-Genès on the old upper seats, and the bell gable of Saint-Michel beside the west tower. */
export const CHURCH = { k: 43.5, half: 3.9, from: 1, to: 13.5, eaves: 15.2, ridge: 18 } as const;
/** The frame of the church: its middle line runs in from the walls. */
export function churchAt(u: number, d: number): Point {
  const b = BAYS[43], n = [b.nx, b.nz], [x, z] = joint(44, -A.gallery);
  return [x + n[1] * u - n[0] * d, z - n[0] * u - n[1] * d];
}

export function townSolids(): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], { ways, gate, top } = TOWN, crown = gate.spring + gate.half;
  const run = (from: number, to: number): Point[] => { const j = Array.from({ length: to - from + 1 }, (_, i) => from + i); return [...j.map((k) => joint(k, 0)), ...j.reverse().map((k) => joint(k, -A.gallery))]; };
  ways.forEach((way, w) => {
    const to = w + 1 < ways.length ? ways[w + 1] : N + ways[0];
    for (let k = way + 1; k < to; k += 5) out.push({ rings: [run(k, Math.min(k + 5, to))], base: 0, top });
    const b = BAYS[way], at = (u: number, d: number): Point => [b.x + b.nz * u + b.nx * d, b.z - b.nx * u + b.nz * d];
    out.push({ rings: [run(way, way + 1)], base: crown, top });
    out.push({ rings: [[joint(way, 0), at(gate.half, 0), at(gate.half, -A.gallery), joint(way, -A.gallery)]], base: 0, top: crown });
    out.push({ rings: [[joint(way + 1, 0), at(-gate.half, 0), at(-gate.half, -A.gallery), joint(way + 1, -A.gallery)]], base: 0, top: crown });
  });
  for (const h of HOUSES) out.push({ rings: [h.plan], base: 0, top: h.eaves + h.rise * 0.6 });
  for (const t of TOWN.towers) out.push(towerSolid(t.k, t.half, t.top));
  const { half, from, to, eaves } = CHURCH;
  out.push({ rings: [[churchAt(-half, from), churchAt(half, from), churchAt(half, to), churchAt(-half, to)]], base: 6, top: eaves + 1.5 });
  const [cx, cz] = TOWN.cross, [wx, wz] = TOWN.well;
  out.push({ rings: [box(cx - 1.3, cz - 1.3, cx + 1.3, cz + 1.3)], base: 0, top: 1.4 }, { rings: [box(wx - 1, wz - 1, wx + 1, wz + 1)], base: 0, top: 1 });
  return out;
}

const shared = {
  name: 'Амфитеатр в Арле', city: 'Arles', country: 'France', lods: [360, 1100] as [number, number], clear: ARLES_CLEAR,
  // the ticket office of today beside the south-west side
  clearRings: [[[-54, -40], [-28, -48], [-28, -62], [-54, -62]] as Point[]], status: 'review_needed' as const, assetRequests: [],
};
const CAG = 'S. Zugmeyer in Carte archéologique de la Gaule: Arles, Crau, Camargue (2008), p. 273-283';

/** (the frame is today's entry's: the registry hands it over, so that the two never part) */
export const arlesArenaPast = (frame: { anchor: [number, number]; heading: number }): PastLook[] => [
  {
    of: 'arles_amphitheatre', year: 100, about: true,
    shows: [{
      ...shared, ...frame, id: 'arles_amphitheatre@100',
      sourceRefs: [`${CAG}: end of the first century; the section of the four banks of seats, their walls, the boxes on the short axis, the attic some 21 m up. The arena lies level with the street here and some 4 m lower in truth, so the lower banks are flatter; the attic's face, its brackets and masts are taken from the twin at Nîmes, the canopies over the boxes are a guess`],
      dimensionsMeters: [138.6, WHOLE.mast, 109.6],
      bounds: [-70.5, -3, -56.2, 70.5, WHOLE.mast + 0.2, 56.2],
      collider: wholeSolids(),
    }],
  },
  {
    of: 'arles_amphitheatre', year: 1700, about: true,
    shows: [{
      ...shared, ...frame, id: 'arles_amphitheatre@1700',
      sourceRefs: [`${CAG}: the arches walled up, four towers on the axes, 212 houses and two churches inside, cleared in 1823-1851; J. Peytret's print of 1666 (reissued in 1686): the round backs of the vaults along the rim, stretches of tiles over them, houses leaning on the outside, the cross in the square, a house with battlements`,
        'The cadastral plan of 1830: the street from the north gate, the round street, the blocks on the arena and the two open places; the heights of the houses, their windows and colours, and where the lanes to the east and south-west broke through are guesses'],
      dimensionsMeters: [138.6, 30.6, 113],
      bounds: [-70.5, -3, -56.2, 73.6, 30.8, 59.2],
      collider: townSolids(),
    }],
  },
];
