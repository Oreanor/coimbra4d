import type { LandmarkSolid } from './registry.ts';
import type { PastLook } from './past.ts';
import { COLOSSEUM as C, archHalf, bays, colosseumSolids, halfOval, type Bay } from './colosseumPlan.ts';

// The Colosseum in two other years, in today's own frame (colosseumPlan): about 100, whole, with its marble seats,
// the statues in its arches and the awning on its masts; and about 1750, as Piranesi drew it, before the brick
// buttresses, its arena filled with earth, a cross and fourteen little chapels round it, grass on the walls.

type Row = readonly [number, number, number];
/** The banks of seats when whole: half axes and height of each edge from the arena up; a level pair is a walk, an upright one a wall. */
export const CAVEA = {
  podium: [43, 26, 3.8] as Row,
  /** each tier: from, to, how many rows */
  tiers: [
    { from: [45, 28, 3.8] as Row, to: [56, 39.6, 12.6] as Row, rows: 14, stuff: 'marble' },
    { from: [57.6, 41.2, 15.4] as Row, to: [68.6, 52.4, 25.8] as Row, rows: 16, stuff: 'seats' },
    { from: [70.6, 54.4, 31.2] as Row, to: [76, 60, 35.8] as Row, rows: 7, stuff: 'wood' },
  ],
  /** the colonnade over the last seats: the line of its columns, their foot, the roof's low and high edge */
  porch: { a: 78.6, b: 61.8, foot: 35.8, eaves: 43.2, ridge: 45.4 },
  /** over this height the seats run on across the way in along the long axis */
  bridge: 9,
} as const;

/** The awning: masts round the rim, a ring of rope over the arena; the cloths drawn over the south, where the sun comes from. */
export const AWNING = { mast: 54.5, ring: { a: 47, b: 30, y: 37 }, cloth: [0.04, 0.46] as const };

/** The game's ground inside, over the anchor's (m): every ten metres from the middle, x across and z down. The hill is
 *  not level there, and what lies on the arena follows it. */
const GROUND = [
  [-1.6, -2, -2.2, -2.7, -3.1, -3.6, -4, -4.5, -4.9, -5.2, -5.5], [-1.1, -1.4, -1.7, -2.1, -2.5, -2.8, -3, -3.3, -3.8, -4.2, -4.7],
  [-0.7, -0.9, -1, -1.2, -1.5, -1.7, -1.9, -2.3, -2.8, -3.3, -3.8], [0, 0, -0.1, -0.2, -0.5, -0.6, -0.8, -1.2, -1.7, -2.2, -2.6],
  [0.8, 0.8, 0.8, 0.7, 0.6, 0.5, 0.4, 0, -0.4, -1, -1.4], [1.6, 1.7, 1.8, 1.8, 1.9, 1.8, 1.6, 1.3, 0.8, 0.3, -0.3],
  [2.4, 2.8, 2.9, 3, 3.1, 3.1, 2.8, 2.6, 2.1, 1.6, 0.9], [3.3, 3.8, 4, 4.2, 4.3, 4.3, 4.1, 3.8, 3.5, 2.9, 2.1],
  [4.2, 4.7, 5.2, 5.3, 5.5, 5.6, 5.4, 5.1, 4.8, 4.1, 3.2],
];
export function arenaGround(x: number, z: number) {
  const u = Math.min(9.999, Math.max(0, (x - C.x) / 10 + 5)), v = Math.min(7.999, Math.max(0, (z - C.z) / 10 + 4)), i = Math.floor(u), j = Math.floor(v), p = u - i, q = v - j;
  return (GROUND[j][i] * (1 - p) + GROUND[j][i + 1] * p) * (1 - q) + (GROUND[j + 1][i] * (1 - p) + GROUND[j + 1][i + 1] * p) * q;
}

/** The arena of 1750: earth and grass a little over the ground, a cross in the middle, the chapels round the edge. */
export const CHAPELS = { y: 0.2, count: 14, a: 38, b: 21.5 };
export const chapelsAt = () => Array.from({ length: CHAPELS.count }, (_, k) => {
  const t = (k + 0.5) / CHAPELS.count * Math.PI * 2, x = C.x + CHAPELS.a * Math.cos(t), z = C.z + CHAPELS.b * Math.sin(t);
  const l = Math.hypot(C.x - x, (C.z - z) * 1.7);
  return { x, z, nx: (C.x - x) / l, nz: (C.z - z) * 1.7 / l };
});

function wholeSolids(): LandmarkSolid[] {
  const out: LandmarkSolid[] = [];
  const inward = (b: Bay, u: number, d: number): [number, number] => [b.x + b.nz * u - b.nx * d, b.z - b.nx * u - b.nz * d];
  const all = Array.from({ length: C.bays }, (_, k) => k), crown = C.arches[0][1] + C.half;
  for (const [wall, top] of [[C.outer, C.top], [C.second, C.floors[2]]] as const) {
    const list = bays(wall.a, wall.b);
    // the piers: the halves of two neighbours in one
    for (const k of all) {
      const b = list[k], next = list[(k + 1) % C.bays];
      out.push({ rings: [[inward(b, -archHalf(k), 0), b.to, inward(next, archHalf(k + 1), 0), inward(next, archHalf(k + 1), wall.thick), inward(b, -archHalf(k), wall.thick)]], base: 0, top: crown });
    }
    for (let i = 0; i < C.bays; i += 5) {
      const run = all.slice(i, i + 5).map((k) => list[k]);
      out.push({ rings: [[run[0].from, ...run.map((b) => b.to), ...[inward(run[0], run[0].half, wall.thick), ...run.map((b) => inward(b, -b.half, wall.thick))].reverse()]], base: crown, top });
    }
  }
  const [low, middle, high] = CAVEA.tiers;
  const at = (tier: typeof low | typeof middle | typeof high, f: number): Row => [0, 1, 2].map((i) => tier.from[i] + (tier.to[i] - tier.from[i]) * f) as unknown as Row;
  const steps: Row[] = [[43, 26, 3.8], at(low, 0.35), at(low, 0.7), [57, 40.4, 15.4], at(middle, 0.35), at(middle, 0.7), [70, 53.8, 31.2], at(high, 0.5)];
  steps.forEach(([a, b, y], i) => {
    const next = steps[i + 1] ?? [C.second.a - 2, C.second.b - 2, 0];
    for (const s of [1, -1]) out.push({ rings: [[...halfOval(a, b, s, 14), ...halfOval(next[0], next[1], s, 14).reverse()]], base: 0, top: y });
    // over the way in
    if (y > CAVEA.bridge) for (const e of [1, -1]) {
      const x0 = C.x + e * a, x1 = C.x + e * next[0];
      out.push({ rings: [[[x0, C.z - C.way], [x1, C.z - C.way], [x1, C.z + C.way], [x0, C.z + C.way]]], base: C.wayTop, top: y });
    }
  });
  return out;
}

const shared = {
  name: 'Колизей', city: 'Rome', country: 'Italy', heading: 0, anchor: [0, 0] as [number, number],
  lods: [380, 1200] as [number, number], clear: [], status: 'review_needed' as const, assetRequests: [],
};

/** (the frame is today's entry's: the registry hands it over, so that the two never part) */
export const colosseumPast = (frame: { anchor: [number, number]; heading: number }): PastLook[] => [
  {
    of: 'colosseum', year: 100, about: true,
    shows: [{
      ...shared, ...frame, id: 'colosseum@100',
      sourceRefs: ['Today\'s plan and storeys (landmarks/colosseumPlan) carried round the whole oval; the banks of seats, the walls between them, the colonnade over the last seats and the masts after the usual reconstruction of the section (Hülsen, Cozzo); how much of the awning was drawn, the statues and the shields\' number by eye'],
      dimensionsMeters: [C.outer.a * 2, AWNING.mast, C.outer.b * 2],
      bounds: [C.x - 96, -3, C.z - 78.5, C.x + 96, AWNING.mast + 0.5, C.z + 78.5],
      collider: wholeSolids(),
    }],
  },
  {
    of: 'colosseum', year: 1750, about: true,
    shows: [{
      ...shared, ...frame, id: 'colosseum@1750',
      sourceRefs: ['Today\'s ruin (landmarks/colosseum) without Stern\'s and Valadier\'s brickwork of 1807-1827; after Piranesi\'s and Eckersberg\'s views: earth over the arena, the cross and the fourteen chapels of 1749, plants on the walls; where each plant grows is a guess'],
      dimensionsMeters: [C.outer.a * 2, C.top, C.outer.b * 2],
      bounds: [C.x - 96, -3, C.z - 78.5, C.x + 96, C.top + 3, C.z + 78.5],
      collider: [
        ...colosseumSolids().filter((s) => s.top !== C.cellarTop),
        ...chapelsAt().map(({ x, z }): LandmarkSolid => ({ rings: [[[x - 1.1, z - 1.1], [x + 1.1, z - 1.1], [x + 1.1, z + 1.1], [x - 1.1, z + 1.1]]], base: -1, top: 4.4, lift: arenaGround(x, z) })),
        { rings: [[[C.x - 1.6, C.z - 1.6], [C.x + 1.6, C.z - 1.6], [C.x + 1.6, C.z + 1.6], [C.x - 1.6, C.z + 1.6]]], base: -1, top: 2, lift: arenaGround(C.x, C.z) },
      ],
    }],
  },
];
