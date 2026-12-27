import type { Landmark, LandmarkSolid } from './registry.ts';

// Himeji Castle, metres; +x to the east, +z to the south, where the court before the great keep
// lies. The keep, the ring of small keeps and corridors behind it, the yagura and the gate follow
// the tiles' building outlines (scripts/landmark-plan.mjs). Published: the stone base 14.85 m, the
// keep 31.5 m over it, its floors 13 x 10, 11 x 8, 9 x 6 and 7 x 5 ken, the gables of every side.

/** A storey: half its walls along and across the ridge, their foot, the tiles' edge at the eaves and how far it stands out, where the roof ends (the wall above, or the ridge). */
export type Storey = { hu: number; hv: number; y: number; eaves: number; out: number; top: number };
/** A tower of storeys on a sloping stone base; `a` turns its ridge from east; `foot`: how far the base spreads at the ground. */
export type Tower = { x: number; z: number; a: number; base: number; foot: number; storeys: Storey[] };
const storey = (hu: number, hv: number, y: number, eaves: number, out: number, top: number): Storey => ({ hu, hv, y, eaves, out, top });

export const KEEP: Tower = {
  x: 0, z: 0, a: 0, base: 14.85, foot: 3.8,
  storeys: [
    storey(13, 10.5, 14.85, 18.8, 2.1, 20.5), storey(13, 10.5, 20.5, 23.4, 2.1, 26), storey(11, 8.3, 26, 28.1, 2.1, 30.8),
    storey(9, 6.3, 30.8, 33.3, 2.1, 35.9), storey(7, 5, 35.9, 38.9, 2.3, 44.3),
  ],
};
/** the small keeps: west, north-west (Inui), east; three roofs each */
export const SMALL_KEEPS: readonly Tower[] = [
  { x: -27.6, z: -2.4, a: 0, base: 9.5, foot: 1.6, storeys: [storey(5.2, 4.3, 9.5, 12.9, 1.3, 14.1), storey(4.7, 3.8, 14.1, 16.6, 1.3, 18.4), storey(3.7, 2.9, 18.4, 20.9, 1.4, 24)] },
  { x: -29.8, z: -20.2, a: 0, base: 10.4, foot: 1.8, storeys: [storey(6.4, 5.5, 10.4, 14, 1.3, 15.3), storey(5.8, 4.9, 15.3, 18, 1.3, 20.2), storey(4.4, 3.6, 20.2, 22.9, 1.5, 26.5)] },
  { x: 4.9, z: -25.7, a: Math.PI / 2, base: 10.4, foot: 1.6, storeys: [storey(3.9, 4.4, 10.4, 13.8, 1.2, 14.9), storey(3.5, 4, 14.9, 17.4, 1.2, 19.1), storey(2.7, 3.2, 19.1, 21.6, 1.3, 24.6)] },
];

/** A white range of one or two storeys on a stone base: middle, half length and depth, turn, the base's top, eaves, ridge; `skirt`: a lean-to roof between its storeys. */
export type Range = { x: number; z: number; hu: number; hv: number; a: number; base: number; eaves: number; ridge: number; foot: number; skirt?: number; hipped?: boolean };
const deg = Math.PI / 180;
export const RANGES: readonly Range[] = [
  // the corridors that join the keeps, the kitchen in their court
  { x: -11.3, z: -25.7, hu: 12.3, hv: 2.9, a: 0, base: 9.6, eaves: 15.4, ridge: 18, foot: 1.2, skirt: 12.6 },
  { x: -28, z: -10.6, hu: 4.4, hv: 3.9, a: Math.PI / 2, base: 9.6, eaves: 15.4, ridge: 18, foot: 1.2, skirt: 12.6 },
  { x: 6.2, z: -17, hu: 5.2, hv: 3, a: Math.PI / 2, base: 9.6, eaves: 15.4, ridge: 18, foot: 1.2, skirt: 12.6 },
  { x: -18.4, z: 0.6, hu: 5.6, hv: 1.9, a: 0, base: 5.2, eaves: 13.2, ridge: 15, foot: 0 },
  { x: -17, z: -18, hu: 4.1, hv: 3.6, a: 0, base: 0.8, eaves: 8, ridge: 10.6, foot: 0, skirt: 4.6 },
  // the long yagura beside the Bizen gate, the turret over the way up from the east
  { x: 24.4, z: 3.8, hu: 8, hv: 3.3, a: -2.6 * deg, base: 1.6, eaves: 7.9, ridge: 10.8, foot: 0.4, skirt: 4.9 },
  { x: 40.4, z: 5, hu: 3.6, hv: 4.3, a: -21 * deg, base: 1, eaves: 7.2, ridge: 10.4, foot: 0.3, skirt: 4.4, hipped: true },
  { x: 35, z: -19.8, hu: 3.1, hv: 2.7, a: -11 * deg, base: 1, eaves: 4.8, ridge: 7.4, foot: 0.3, hipped: true },
  // the yagura along the north edge, the one to the west
  { x: -30.8, z: -46.3, hu: 3.9, hv: 4, a: -22 * deg, base: 1, eaves: 7.4, ridge: 10.8, foot: 0.3, skirt: 4.5, hipped: true },
  { x: -18.5, z: -44.6, hu: 8, hv: 2.6, a: -8.9 * deg, base: 1, eaves: 4.6, ridge: 7, foot: 0.3 },
  { x: -4.6, z: -41.5, hu: 7.4, hv: 3.3, a: 10 * deg, base: 1, eaves: 4.6, ridge: 7.6, foot: 0.3 },
  { x: 8, z: -45.4, hu: 7.4, hv: 3.3, a: 19 * deg, base: 1, eaves: 4.6, ridge: 7.6, foot: 0.3 },
  { x: 19.6, z: -45.6, hu: 4.1, hv: 4.1, a: -23 * deg, base: 1, eaves: 7.6, ridge: 11.2, foot: 0.3, skirt: 4.6, hipped: true },
  { x: 34, z: -35.4, hu: 9, hv: 3.5, a: -46 * deg, base: 1, eaves: 4.8, ridge: 7.8, foot: 0.3 },
  { x: -43.6, z: -17, hu: 3.9, hv: 3.1, a: Math.PI / 2, base: 1, eaves: 4.8, ridge: 7.6, foot: 0.3, hipped: true },
];

/** The terrace all of it stands on, its edge at the ground; the castle hill falls away round it. */
export const TERRACE: readonly [number, number][] = [
  [-49, -23], [-39, -44], [-33, -53.5], [16, -54.5], [27.5, -48.5], [46, -33], [46.6, 2], [43, 12], [24, 56], [2, 62], [-30, 58], [-54, 30], [-53, 14],
];
export const FOOT = -20;

/** A gate: middle, the turn of its ridge (the way leads across it), half the passage, half the whole width and depth, the lintel, eaves, ridge. */
export type Gate = { x: number; z: number; a: number; pass: number; half: number; deep: number; lintel: number; eaves: number; ridge: number };
export const CASTLE_GATES: readonly Gate[] = [
  { x: 29, z: 12, a: 90 * deg, pass: 2.2, half: 3.4, deep: 3.2, lintel: 4, eaves: 7, ridge: 9.6 },
  { x: 19.6, z: 56.2, a: 15.3 * deg, pass: 2.2, half: 3.6, deep: 2.4, lintel: 4, eaves: 7, ridge: 9.4 },
];

/** White walls with a tiled coping: along the terrace's edge and from the Bizen gate down the way to it. */
export const WALLS: readonly [[number, number], [number, number]][] = [
  [[15.6, 57.2], [2, 60.9]], [[2, 60.9], [-29.6, 57]], [[-29.6, 57], [-52.9, 29.7]], [[-52.9, 29.7], [-52, 14]], [[-52, 14], [-48, -22]], [[-48, -22], [-38.2, -43]],
  [[23.4, 54.6], [41.9, 11.9]], [[45.4, 0.4], [45, -32.4]], [[26, 16], [13.6, 56.6]], [[45, -32.4], [43, -30.6]],
];
export const WALL = { thick: 0.55, top: 2.7 } as const;

/** The stairs from the south gate: a landing, then down along the terrace's wall to the west. */
export const STAIRS = { landing: [[16.5, 57.9], [23.6, 56], [25.4, 62.4], [18.2, 64.4]] as [number, number][], from: [17.3, 61.2] as [number, number], along: [-0.965, 0.263] as [number, number], half: 3.1, length: 37, drop: 16, steps: 32 } as const;

const rot = (x: number, z: number, a: number, u: number, v: number): [number, number] => [x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a)];
const block = (x: number, z: number, a: number, u0: number, v0: number, u1: number, v1: number): [number, number][] => [rot(x, z, a, u0, v0), rot(x, z, a, u1, v0), rot(x, z, a, u1, v1), rot(x, z, a, u0, v1)];
const about = (t: { x: number; z: number; a: number }, hu: number, hv: number) => block(t.x, t.z, t.a, -hu, -hv, hu, hv);

export function himejiCastleSolids(): LandmarkSolid[] {
  const out: LandmarkSolid[] = [{ rings: [[...TERRACE]], base: FOOT, top: 0.15 }];
  for (const t of [KEEP, ...SMALL_KEEPS]) {
    const s = t.storeys[0];
    out.push({ rings: [about(t, s.hu + t.foot, s.hv + t.foot)], base: 0, top: t.base * 0.3 });
    out.push({ rings: [about(t, s.hu + t.foot * 0.35, s.hv + t.foot * 0.35)], base: t.base * 0.3, top: t.base });
    for (const [i, p] of t.storeys.entries()) {
      const last = i === t.storeys.length - 1;
      out.push({ rings: [about(t, p.hu, p.hv)], base: p.y, top: last ? (p.eaves + p.top) / 2 : p.top });
      if (last) out.push({ rings: [about(t, p.hu * 0.8, 0.8)], base: (p.eaves + p.top) / 2, top: p.top });
    }
  }
  for (const r of RANGES) out.push({ rings: [about(r, r.hu + r.foot * 0.5, r.hv + r.foot * 0.5)], base: 0, top: (r.eaves + r.ridge) / 2 });
  for (const g of CASTLE_GATES) {
    for (const s of [-1, 1]) out.push({ rings: [block(g.x, g.z, g.a, Math.min(s * g.pass, s * g.half), -g.deep, Math.max(s * g.pass, s * g.half), g.deep)], base: 0, top: g.eaves });
    out.push({ rings: [about(g, g.half, g.deep)], base: g.lintel, top: (g.eaves + g.ridge) / 2 });
  }
  for (const [p, q] of WALLS) {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]), a = -Math.atan2(q[1] - p[1], q[0] - p[0]);
    out.push({ rings: [block((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, a, -l / 2, -WALL.thick / 2, l / 2, WALL.thick / 2)], base: 0, top: WALL.top });
  }
  const S = STAIRS, a = -Math.atan2(S.along[1], S.along[0]);
  out.push({ rings: [[...S.landing]], base: FOOT, top: 0.15 });
  for (let i = 0; i < 16; i++) out.push({ rings: [block(S.from[0], S.from[1], a, i * S.length / 16, -S.half, (i + 1) * S.length / 16, S.half)], base: FOOT, top: 0.15 - (i + 0.5) * S.drop / 16 });
  return out;
}

export const HIMEJI_CASTLE_ENTRY: Landmark = {
  id: 'himeji_castle',
  name: 'Замок Химэдзи',
  city: 'Himeji',
  country: 'Japan',
  sourceRefs: [
    'OpenFreeMap tile 14/14322/6498 (OSM buildings): anchor, turn, the outlines of the keep, the corridors, the yagura and the Bizen gate (landmarks/himejiCastlePlan)',
    'ja.wikipedia.org, 姫路城: stone base 14.85 m, keep 31.5 m, the floors in ken, which gables stand on which side of which roof, three roofs to each small keep',
    'By eye: the heights of the single storeys and of the small keeps, the terrace (its outline along the paths of the map), the stairs, walls and windows',
  ],
  dimensionsMeters: [111, 46.4, 134],
  anchor: [134.694019, 34.839331],
  // +z to the court on the south
  heading: -5.6 * deg,
  bounds: [-60, FOOT, -60.5, 52.5, 46.5, 75.3],
  lods: [380, 1300],
  clear: [[-50, -24], [-41, -45], [-34, -55], [16, -56], [28.5, -50], [47.5, -34], [48, 3], [44, 13], [25, 57], [24, 66], [16, 67], [2, 63.5], [-30.5, 59.5], [-55, 30], [-54.5, 14]],
  collider: himejiCastleSolids(),
  status: 'review_needed',
  assetRequests: [],
};
