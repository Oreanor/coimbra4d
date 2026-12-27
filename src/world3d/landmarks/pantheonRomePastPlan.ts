import type { PastLook } from './past.ts';
import { PANTHEON, PANTHEON_ROME_ENTRY, pantheonFountain, pantheonHouse } from './pantheonRomePlan.ts';
import type { Landmark, LandmarkSolid } from './registry.ts';

// The Pantheon new (about 126), at the head of its long colonnaded court, and about 1700 with the two bell towers. In
// the frame of today's model (pantheonRomePlan.ts); the court follows today's ground.

type P2 = [number, number];
const box = (x0: number, z0: number, x1: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** The ground over the anchor's (terrarium DEM z14): rows along z from 40, columns along x from −40, both every 20 m. */
const GROUND = [
  [0.3, -1, -1.7, -1.5, -0.7], [0.4, -0.8, -1.5, -1.1, -0.3], [0.7, -0.3, -0.7, -0.4, 0.3], [1, 0.2, -0.1, 0.1, 0.7],
  [1.3, 0.7, 0.5, 0.6, 1.2], [2, 1.5, 1.4, 1.5, 2], [3.1, 2.4, 2.3, 2.5, 2.8],
];
export function courtGround(x: number, z: number) {
  const u = Math.min(3.999, Math.max(0, (x + 40) / 20)), v = Math.min(5.999, Math.max(0, (z - 40) / 20)), i = Math.floor(u), k = Math.floor(v), a = u - i, b = v - k;
  return (GROUND[k][i] * (1 - a) + GROUND[k][i + 1] * a) * (1 - b) + (GROUND[k + 1][i] * (1 - a) + GROUND[k + 1][i + 1] * a) * b;
}

/**
 * The court: colonnades on three sides, `x` and `z1` their inner lines, `wall` and `end` the walls behind. Gaps in the
 * walls stand where today's streets run: `gates` along z on either side, `lanes` along x in the far end.
 */
export const COURT = {
  x: 27, z0: 58.2, z1: 149, wall: 34.4, end: 155.6, step: 90.8 / 27, r: 0.45, top: 7.4, beam: 8.7, ridge: 11.2,
  gates: [83.6, 108.6], lanes: [-23.4, 23.4], half: 3.3, lintel: 5.6,
  gate: { half: 7.6, z0: 147.6, z1: 156.4, arch: 4.3, spring: 5.6, top: 13.6 },
  arch: { z: 122, half: 5.6, deep: 2, opening: 2.9, spring: 5.4, top: 12.2 },
} as const;
/** The columns' feet: down both sides, then across the far end, leaving out those that would stand in a street. */
export function courtColumns(): P2[] {
  const C = COURT, out: P2[] = [];
  for (const s of [-1, 1]) for (let k = 0; k <= 27; k++) { const z = C.z0 + k * C.step; if (Math.abs(z - C.gates[1]) > 1.6) out.push([s * C.x, z]); }
  for (let k = 1; k < 16; k++) { const x = -C.x + k * C.x / 8; if (Math.abs(x) > C.gate.half + 0.5 && Math.abs(Math.abs(x) - 23.4) > 1.6) out.push([x, C.z1]); }
  return out;
}
/** The back walls' stretches between the gaps: along z (both sides) and along x (the far end). */
export const courtWalls = () => {
  const C = COURT, h = C.half, cut = (from: number, to: number, holes: readonly number[]): P2[] => { const out: P2[] = []; let a = from; for (const g of holes) { out.push([a, g - h]); a = g + h; } return [...out, [a, to]]; };
  return { side: cut(C.z0 - 1.2, C.end, C.gates), far: [...cut(-C.wall, -C.gate.half, [C.lanes[0]]), ...cut(C.gate.half, C.wall, [C.lanes[1]])] };
};

function courtSolids(): LandmarkSolid[] {
  const C = COURT, out: LandmarkSolid[] = [], { gate: g, arch: a } = C;
  const add = (ring: P2[], base: number, top: number) => { const n = ring.length; out.push({ rings: [ring], base, top, lift: courtGround(ring.reduce((s, p) => s + p[0], 0) / n, ring.reduce((s, p) => s + p[1], 0) / n) }); };
  for (const [x, z] of courtColumns()) add(box(x - 0.45, z - 0.45, x + 0.45, z + 0.45), -2, C.top);
  const { side, far } = courtWalls(), y = C.ridge - 0.8;
  for (const s of [-1, 1]) {
    for (const [z0, z1] of side) add(box(Math.min(s * C.wall, s * (C.wall + 0.8)), z0, Math.max(s * C.wall, s * (C.wall + 0.8)), z1), -3, C.ridge);
    for (const z of C.gates) add(box(Math.min(s * C.wall, s * (C.wall + 0.8)), z - C.half, Math.max(s * C.wall, s * (C.wall + 0.8)), z + C.half), C.lintel, C.ridge);
    // the roofs over the walks, in stretches as the ground climbs
    for (let k = 0; k < 4; k++) { const l = (C.end - C.z0) / 4; add(box(Math.min(s * (C.x - 0.6), s * C.wall), C.z0 - 1 + k * l, Math.max(s * (C.x - 0.6), s * C.wall), C.z0 - 1 + (k + 1) * l), C.top, y); }
    add(box(s > 0 ? g.half : -C.x, C.z1 - 0.6, s > 0 ? C.x : -g.half, C.end), C.top, y);
    add(box(Math.min(s * C.lanes[1] - C.half, s * C.lanes[1] + C.half), C.end, Math.max(s * C.lanes[1] - C.half, s * C.lanes[1] + C.half), C.end + 0.8), C.lintel, C.ridge);
    // the great gate's piers, the arch's
    add(box(Math.min(s * g.arch, s * g.half), g.z0, Math.max(s * g.arch, s * g.half), g.z1), -3, g.top);
    add(box(Math.min(s * a.opening, s * a.half), a.z - a.deep, Math.max(s * a.opening, s * a.half), a.z + a.deep), -3, a.top);
  }
  for (const [x0, x1] of far) add(box(x0, C.end, x1, C.end + 0.8), -3, C.ridge);
  add(box(-g.arch, g.z0, g.arch, g.z1), g.spring + g.arch - 0.6, g.top); add(box(-a.opening, a.z - a.deep, a.opening, a.z + a.deep), a.spring + a.opening - 0.4, a.top);
  return out;
}

/** The floor over the anchor's ground in 126: five steps over the court. */
export const LEVEL_126 = -0.65;
export const PANTHEON_126: Landmark = {
  ...PANTHEON_ROME_ENTRY, id: 'pantheon_rome@126',
  sourceRefs: [
    'The house itself as measured today (see pantheon_rome); five steps of 1.32 m, a court with porticoes on three sides with grey granite columns smaller than the front\'s, travertine paving, gilt bronze tiles on the dome, an eagle in a wreath on the gable after the holes of its pins, statues of Augustus and Agrippa in the two niches, plaster over the drum, an arch in the square: it.wikipedia.org/wiki/Pantheon_(Roma)',
    'The original court longer than today\'s square and ringed with porticoes: laboratorioroma.it/il-pantheon.html; paving found on three sides of the square: info.roma.it',
    'Guesses: the court\'s length (100 m) and width (54 m between the columns), the columns\' size and spacing, the far gate, the shape and place of the arch, the plaster\'s colour; the gaps in the walls follow today\'s streets; the great hall of Neptune behind is left out',
  ],
  dimensionsMeters: [70.8, 50.7, 191.9], bounds: [-35.4, -5, -34.4, 35.4, 45.7, 157.5], lods: [320, 1200],
  // the houses in the court, and two beside it that reach into its walks
  clearRings: [[[-38, 50.5], [38, 50.5], [38, 157.5], [-38, 157.5]], [[50, 79], [55, 79], [55, 84.5], [50, 84.5]], [[-42, 98], [-37.5, 98], [-37.5, 103], [-42, 103]]],
  collider: [...pantheonHouse(LEVEL_126), ...courtSolids()],
};

/** The bell towers over the ends of the portico's roof, against the block behind: middle, half side, storeys. */
export const BELLS = { x: 14.6, z: 35.2, half: 2.3, y0: 18, floor: 26.2, arch: 29.3, top: 31.6, cap: 34.4 } as const;
export const PANTHEON_1700: Landmark = {
  ...PANTHEON_ROME_ENTRY, id: 'pantheon_rome@1700',
  sourceRefs: [
    'The house as measured today (see pantheon_rome); two bell towers over the ends of the gable, built in 1626-1632, pulled down in 1883: it.wikipedia.org/wiki/Pantheon_(Roma), structurae.net/en/media/37448 (a stereo view before 1883)',
    'The fountain of 1575 without the obelisk, set on it in 1711: en.wikipedia.org/wiki/Piazza_della_Rotonda',
    'Guesses: the towers\' sizes (4.6 m a side, 34 m to the cap), taken by eye against the gable; the fountain\'s cup',
  ],
  collider: [
    ...pantheonHouse(), ...pantheonFountain(false),
    ...[-1, 1].map((s): LandmarkSolid => ({ rings: [box(s * BELLS.x - BELLS.half, BELLS.z - BELLS.half, s * BELLS.x + BELLS.half, BELLS.z + BELLS.half)], base: BELLS.y0, top: BELLS.top + 1.4, lift: PANTHEON.level })),
  ],
};

export const PANTHEON_ROME_PAST: PastLook[] = [
  { of: 'pantheon_rome', year: 126, about: true, shows: [PANTHEON_126] },
  { of: 'pantheon_rome', year: 1700, about: true, shows: [PANTHEON_1700] },
];
