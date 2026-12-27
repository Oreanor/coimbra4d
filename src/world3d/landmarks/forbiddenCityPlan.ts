import { hallSolids, stairSolids, turnBox, type Hall, type Stairs } from './eastPlan.ts';
import type { Landmark, LandmarkSolid } from './registry.ts';

// The Forbidden City, metres; +x to the east, +z to the south, where the Meridian Gate stands; the
// anchor lies on the axis in the court of the Hall of Supreme Harmony. Drawn here: the Meridian
// Gate, the Gate of Supreme Harmony with the gates beside it, the three great halls on their
// terrace, the city wall with its other gates and corner towers. The small courts stay the map's
// own houses. Outlines from the tiles (scripts/landmark-plan.mjs), heights published where known.
// The ground over the anchor's differs from place to place (relief on), so every part has a `lift`.

type P2 = [number, number];
/** how deep the walls and terraces go */
export const FOOT = -6;
const quarter = Math.PI / 2;

/** What all the roofs share: how they hang. */
const HANG = { sag: 0.42, lift: 0.75, reach: 5.5, flare: 0.5, thick: 0.45 };
type Placed = Hall & { ground: number };

// ---- the three great halls on the triple terrace (8.13 m) ----
export type Tier = { xb: number; xw: number; xp: number; z: readonly [number, number, number, number, number] };
export const TERRACE: { ground: number; step: number; tiers: readonly Tier[] } = {
  ground: 5.2, step: 2.71,
  /** each tier from the ground up: half widths of the blocks, of the waist between them, of the front; then z from north to south: the north block's edges, the south block's, the front's */
  tiers: [
    { xb: 65.8, xw: 35.8, xp: 44, z: [-303, -222.2, -192.8, -109.5, -73.3] },
    { xb: 58.8, xw: 28, xp: 38.5, z: [-296.3, -227.2, -186.7, -114.8, -82.8] },
    { xb: 53.4, xw: 22, xp: 32.8, z: [-290.8, -232.2, -181.4, -121, -90.2] },
  ],
};
export const TERRACE_TOP = TERRACE.step * 3;
const floor = TERRACE_TOP + 0.4;
export const TAIHE: Placed = {
  x: 0.2, z: -149.5, ground: TERRACE.ground, floor, hu: 30, hv: 16.7, bays: [11, 5], inset: [3.4, 0, 0, 0], r: 0.52, head: 14.6, beam: 1.15, plate: 17.4, eaves: 16.9, out: 3.5,
  upper: { hu: 26.6, hv: 13.3, foot: 20.1, plate: 23.1, eaves: 22.6, out: 3.4 }, top: 31.4, ridge: 15.6, crest: [1, 1.5], endSize: 2.9, ...HANG, lift: 1, reach: 7, thick: 0.55, doors: [7, 1],
};
export const ZHONGHE: Placed = {
  x: 0.6, z: -214, ground: TERRACE.ground, floor, hu: 10.9, hv: 10.9, bays: [5, 5], inset: [3.2, 3.2, 3.2, 3.2], r: 0.36, head: 12.9, beam: 0.8, plate: 14.9, eaves: 14.5, out: 2.5,
  top: 24, ridge: 0, crest: [0.8, 0.9], ...HANG, doors: [3, 3],
};
export const BAOHE: Placed = {
  x: 0.8, z: -272.9, ground: TERRACE.ground, floor, hu: 23.4, hv: 10.9, bays: [9, 5], inset: [3, 0, 0, 0], r: 0.44, head: 13.3, beam: 0.95, plate: 15.8, eaves: 15.3, out: 3,
  upper: { hu: 19.9, hv: 7.4, foot: 18, plate: 20.3, eaves: 19.9, out: 2.5 }, top: 26.6, ridge: 18.4, gable: 0.4, crest: [0.8, 1.1], endSize: 2.3, ...HANG, lift: 0.85, doors: [5, 1],
};

// ---- the Gate of Supreme Harmony on its platform, the gates beside it, the gates beside the terrace ----
export const GATE_BASE = { x0: -28.6, x1: 28, z0: 50.8, z1: 80.4, top: 3.44 } as const;
export const TAIHEMEN: Placed = {
  x: -0.3, z: 65.4, ground: 3.7, floor: 3.6, hu: 24.2, hv: 10.4, bays: [9, 4], inset: [15.6, 0, 0, 0], r: 0.4, head: 8.7, beam: 0.9, plate: 11, eaves: 10.5, out: 3,
  upper: { hu: 20.9, hv: 7.1, foot: 13.1, plate: 15.2, eaves: 14.8, out: 2.7 }, top: 21, ridge: 18.6, gable: 0.42, crest: [0.8, 1.05], endSize: 2.2, ...HANG, doors: [3, 3],
};
const sideGate = (x: number, z: number, ground: number): Placed => ({
  x, z, ground, floor: 0.15, hu: 9.3, hv: 5.6, bays: [5, 2], inset: [3, 0, 3, 0], pass: 2.6, foot: -4, r: 0.32, head: 5.1, beam: 0.75, plate: 7, eaves: 6.6, out: 2.4,
  top: 12.9, ridge: 8.2, gable: 0.42, crest: [0.7, 0.9], endSize: 1.8, ...HANG, lift: 0.65, doors: [5, 5],
});
export const SIDE_GATES: readonly Placed[] = [
  sideGate(63.1, 65.5, 2.7), sideGate(-63.5, 64.8, -4.6),
  sideGate(77, -137, 1.7), sideGate(-79.4, -137.5, 3.3), sideGate(76.4, -273.1, -0.4), sideGate(-79.3, -272.4, 1.1),
];
/** The galleries that join the Gate of Supreme Harmony to the gates beside it: x from, to, their middle, depth, eaves, ridge. */
export const LINKS = [{ x0: 28.4, x1: 53.6, z: 65.9, ground: 3 }, { x0: -53.8, x1: -29, z: 65.9, ground: -1 }] as const;
export const LINK = { half: 3.4, eaves: 4.6, ridge: 7.4, out: 1.1 } as const;

/** Red walls under yellow tiles: from, to, the foot they stand on, the ground there. */
export const RED_WALL = { half: 0.55, top: 4.4 } as const;
export const RED_WALLS: readonly { a: P2; b: P2; y: number; ground: number }[] = [-1, 1].flatMap((s) => [
  ...[-137.7, -271.5].flatMap((z) => [[z > -200 ? 30 : 23.6, 53, 8.13], [53, 58.4, 5.42], [58.4, 67.6, 2.71]].map(([x0, x1, y]) => ({ a: [s * x0, z] as P2, b: [s * x1, z] as P2, y, ground: TERRACE.ground }))),
]);

// ---- the Meridian Gate: a red platform round three sides of its square, five pavilions on it ----
export const MERIDIAN = {
  ground: 12.5, foot: -14, top: 12, x0: -61, x1: 63.9, z0: 216.5, z1: 244, wingWest: -40, wingEast: 39.8, zs: 324.5,
  /** the three ways through; square outside, vaulted behind */
  ways: [-13.3, -0.5, 13.2], half: [2.5, 2.8, 2.5], square: 3.1, spring: 5.4, rise: 2.5, head: 8.3,
} as const;
const pavilion = (x: number, z: number, k: number): Placed => ({
  x, z, ground: MERIDIAN.ground, floor: 12.6, hu: 9.5 * k, hv: 9.5 * k, bays: [5, 5], inset: [1.9, 1.9, 1.9, 1.9], r: 0.34, head: 16.7, beam: 0.75, plate: 18.6, eaves: 18.2, out: 2.4,
  upper: { hu: 6.8 * k, hv: 6.8 * k, foot: 20.7, plate: 22.7, eaves: 22.3, out: 2.3 }, top: 28.8, ridge: 0, crest: [0.7, 0.8], ...HANG, doors: [3, 3],
});
export const MERIDIAN_HALL: Placed = {
  x: 1.3, z: 230.6, ground: MERIDIAN.ground, floor: 12.9, hu: 30, hv: 11.4, bays: [9, 5], inset: [2.6, 0, 0, 0], r: 0.44, head: 18.2, beam: 0.95, plate: 20.7, eaves: 20.2, out: 2.6,
  upper: { hu: 27.3, hv: 8.7, foot: 23, plate: 25.7, eaves: 25.3, out: 3.2 }, top: 34.8, ridge: 17.2, crest: [0.85, 1.2], endSize: 2.4, ...HANG, lift: 0.95, reach: 6.5, doors: [7, 1],
};
export const PAVILIONS: readonly Placed[] = [pavilion(-49.3, 229, 1), pavilion(52.2, 229.2, 1), pavilion(-50.6, 312.8, 0.92), pavilion(51.8, 313, 0.92)];
/** The galleries over the wings and the short ones beside the hall: middle, half length, half depth, turn, bays. */
export const WINGS = [
  { x: -50.6, z: 270.4, hu: 30.6, hv: 6.2, a: quarter, bays: 13 }, { x: 51.8, z: 270.7, hu: 30.8, hv: 6.2, a: -quarter, bays: 13 },
] as const;
export const WING = { floor: 12.5, head: 15.8, plate: 16.7, eaves: 16.4, ridge: 20, out: 1.4 } as const;

// ---- the city wall, 10 m, its three other gates and the four corner towers ----
export const CITY_WALL = { top: 10, foot: FOOT, base: 4.1, crown: 3.3 } as const;
/** Its lines, with the ground over the anchor's at even distances along each. */
export const CITY_WALLS: readonly { a: P2; b: P2; ground: readonly number[] }[] = [
  { a: [-345.3, -713.5], b: [-26, -718], ground: [-3, 1.5, -0.5, -0.8, 4.2] },
  { a: [25.6, -719.2], b: [346.7, -722.4], ground: [4.5, -3, -1.8, 0, 3] },
  { a: [372.3, -697.4], b: [374.6, 81.4], ground: [2.6, -2.8, -4.6, -4.6, -2.4, -2.8, -5, -6, -4.8] },
  { a: [374.6, 133.6], b: [374.5, 210.3], ground: [-2.6, -1.8] },
  { a: [-370.6, -687.3], b: [-369.5, 87.6], ground: [-2, 0, -1, -6, -4.8, 3.6, 4.2, 0.6, 4.8] },
  { a: [-369.4, 136.7], b: [-369.7, 219.3], ground: [2.6, 0.4] },
  { a: [-344.6, 243.8], b: [-60.9, 240.2], ground: [-0.4, 0.4, -0.2, -0.4, 8] },
  { a: [63.8, 238.3], b: [350.7, 235.4], ground: [8.5, 0, -1.6, -3, -1.2] },
];
/** A city gate: its platform, the way through it (along its front's normal), the turn of its front. */
export type CityGate = { x: number; z: number; a: number; hu: number; hv: number; ways: readonly number[]; ground: number; hall: Placed };
export const CITY_WAY = { half: 2.6, spring: 4, rise: 2.5 } as const;
const cityGate = (x: number, z: number, a: number, hu: number, hv: number, way: number, ground: number, hx: number, hz: number, deep: number): CityGate => ({
  x, z, a, hu, hv, ways: [way - 10, way, way + 10], ground,
  hall: {
    x: hx, z: hz, a, ground, floor: 10.5, hu: 19.5, hv: deep, bays: [7, 3], inset: [1.8, 1.8, 1.8, 1.8], r: 0.38, head: 14.6, beam: 0.8, plate: 16.7, eaves: 16.3, out: 2.7,
    upper: { hu: 16.9, hv: deep - 2.6, foot: 18.6, plate: 20.8, eaves: 20.4, out: 2.5 }, top: 28, ridge: 12.4, crest: [0.8, 1], endSize: 2.2, ...HANG, doors: [3, 3],
  },
});
export const CITY_GATES: readonly CityGate[] = [
  cityGate(-0.2, -709, Math.PI, 25.8, 13.1, 0.7, 5.9, 0, -708.9, 8.9),
  cityGate(365.9, 107.5, quarter, 26.3, 12.1, 2.6, -3.9, 366, 107.3, 7.6),
  cityGate(-358.7, 112.2, -quarter, 24.8, 14.1, 0.8, 4.6, -359.8, 112.5, 7.6),
];
/** The ramps up to the gates' platforms, along the wall: outline, which way they climb (+1: towards +x or +z). */
export const RAMPS: readonly { x0: number; z0: number; x1: number; z1: number; up: 1 | -1; top: number; ground: number }[] = [
  { x0: 63.8, z0: 227, x1: 91.4, z1: 234.5, up: -1, top: 12, ground: MERIDIAN.ground - 3 }, { x0: -86, z0: 229.5, x1: -60.9, z1: 236.6, up: 1, top: 12, ground: MERIDIAN.ground - 3 },
  { x0: 25.5, z0: -715.2, x1: 49.5, z1: -707.6, up: -1, top: 10, ground: 4.5 }, { x0: -51.9, z0: -713.9, x1: -26, z1: -707, up: 1, top: 10, ground: 4.5 },
  { x0: 363, z0: 56.6, x1: 370.6, z1: 81.3, up: 1, top: 10, ground: -4 }, { x0: 363.4, z0: 133.7, x1: 370.5, z1: 157.4, up: -1, top: 10, ground: -3 },
];
export type Corner = { x0: number; z0: number; x1: number; z1: number; tx: number; tz: number; ground: number };
export const CORNERS: readonly Corner[] = [
  { x0: 346.6, z0: -725.7, x1: 375.6, z1: -697.3, tx: 364.2, tz: -715.6, ground: 2.8 },
  { x0: -373.8, z0: -716.9, x1: -345.2, z1: -687.1, tx: -363.1, tz: -705.5, ground: -3 },
  { x0: 350.6, z0: 210.2, x1: 377.7, z1: 238.1, tx: 366.2, tz: 226.8, ground: -1.6 },
  { x0: -373, z0: 219.2, x1: -344.6, z1: 247.3, tx: -361.9, tz: 237.2, ground: 0 },
];
/** A corner tower: the cross's core and its arms (half width, reach), its floor, the eaves of the arms and of the core, the ridges, the ball's top. */
export const CORNER_TOWER = { core: 4.3, arm: 3.1, reach: 6.6, floor: 10.4, head: 13.9, eaves: 15.4, ridge: 19.6, mid: 18.6, foot: 20.2, upper: 21, top: 25, ball: 27.5 } as const;

/** The flights of the terrace: from tier to tier up the axis, south and north; the lowest go on down to the court. */
export type Flight = Stairs & { ground: number; low: number; ramp: number };
export const FLIGHTS: readonly Flight[] = [[-90.2, -84.2], [-82.8, -75.2], [-73.3, -60], [-290.8, -295.9], [-296.3, -302.5], [-303, -315]].flatMap(([z0, z1], i) => {
  const y = TERRACE_TOP - (i % 3) * TERRACE.step, last = i % 3 === 2;
  return [[-0.6, 4.7, 1.5], [-12.3, 2.5, 0], [11.1, 2.5, 0]].map(([x, half, ramp]) => ({ x, z: z0, a: i < 3 ? 0 : Math.PI, half, run: Math.abs(z1 - z0), y0: y, y1: y - TERRACE.step, step: 0.55, ground: TERRACE.ground, low: last ? (i < 3 ? 1.4 : 2.4) : TERRACE.ground, ramp }));
});
/** Those of the Gate of Supreme Harmony. */
export const GATE_FLIGHTS: readonly Flight[] = [[GATE_BASE.z1, 0], [GATE_BASE.z0, Math.PI]].flatMap(([z, a]) => [[-1, 3.4, 1.1], [-8, 1.6, 0], [6, 1.6, 0]].map(([x, half, ramp]) => ({ x, z, a, half, run: 10.6, y0: GATE_BASE.top, y1: 0, ground: TAIHEMEN.ground, low: TAIHEMEN.ground, ramp })));

/** A tier's outline. */
export function tierOutline(t: Tier): P2[] {
  const { xb, xw, xp, z: [n, a, b, c, s] } = t;
  return [[-xb, n], [xb, n], [xb, a], [xw, a], [xw, b], [xb, b], [xb, c], [xp, c], [xp, s], [-xp, s], [-xp, c], [-xb, c], [-xb, b], [-xw, b], [-xw, a], [-xb, a]];
}
/** The ground over the anchor's along a city wall, `t` 0…1. */
export function wallGround(g: readonly number[], t: number) {
  const f = Math.min(g.length - 1.0001, Math.max(0, t * (g.length - 1))), i = Math.floor(f);
  return g[i] + (g[i + 1] - g[i]) * (f - i);
}

const rect = (x0: number, z0: number, x1: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

export function forbiddenCitySolids(): LandmarkSolid[] {
  const out: LandmarkSolid[] = [];
  TERRACE.tiers.forEach((t, i) => out.push({ rings: [tierOutline(t)], base: i === 0 ? FOOT : i * TERRACE.step, top: (i + 1) * TERRACE.step, lift: TERRACE.ground }));
  for (const f of [...FLIGHTS, ...GATE_FLIGHTS]) stairSolids(f, FOOT, f.ground).forEach((s, i, all) => out.push({ ...s, lift: f.ground + (f.low - f.ground) * (i + 0.5) / all.length }));
  out.push({ rings: [rect(GATE_BASE.x0, GATE_BASE.z0, GATE_BASE.x1, GATE_BASE.z1)], base: FOOT, top: GATE_BASE.top, lift: TAIHEMEN.ground });
  for (const h of [TAIHE, ZHONGHE, BAOHE, TAIHEMEN, ...SIDE_GATES, MERIDIAN_HALL, ...PAVILIONS, ...CITY_GATES.map((g) => g.hall)]) out.push(...hallSolids(h, h.ground));
  for (const l of LINKS) out.push({ rings: [rect(l.x0, l.z - LINK.half, l.x1, l.z + LINK.half)], base: FOOT, top: (LINK.eaves + LINK.ridge) / 2, lift: l.ground });
  for (const w of RED_WALLS) out.push({ rings: [rect(Math.min(w.a[0], w.b[0]), w.a[1] - RED_WALL.half, Math.max(w.a[0], w.b[0]), w.a[1] + RED_WALL.half)], base: w.y, top: w.y + RED_WALL.top + 0.8, lift: w.ground });
  const M = MERIDIAN;
  let from: number = M.x0;
  M.ways.forEach((x, i) => {
    out.push({ rings: [rect(from, M.z0, x - M.half[i], M.z1)], base: M.foot, top: M.top, lift: M.ground }, { rings: [rect(x - M.half[i], M.z0, x + M.half[i], M.z1)], base: M.spring + M.rise * 0.8, top: M.top, lift: M.ground });
    from = x + M.half[i];
  });
  out.push({ rings: [rect(from, M.z0, M.x1, M.z1)], base: M.foot, top: M.top, lift: M.ground });
  for (const [x0, x1] of [[M.x0, M.wingWest], [M.wingEast, M.x1]]) out.push({ rings: [rect(x0, M.z1, x1, M.zs)], base: M.foot, top: M.top, lift: M.ground });
  for (const w of WINGS) out.push({ rings: [turnBox(w.x, w.z, w.a, -w.hu, -w.hv, w.hu, w.hv)], base: M.top, top: (WING.eaves + WING.ridge) / 2, lift: M.ground });
  for (const w of CITY_WALLS) {
    const l = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]), n = Math.max(2, Math.round(l / 40)), a = -Math.atan2(w.b[1] - w.a[1], w.b[0] - w.a[0]);
    for (let i = 0; i < n; i++) out.push({ rings: [turnBox(w.a[0], w.a[1], a, i * l / n, -CITY_WALL.base, (i + 1) * l / n, CITY_WALL.base)], base: CITY_WALL.foot, top: CITY_WALL.top, lift: wallGround(w.ground, (i + 0.5) / n) });
  }
  for (const g of CITY_GATES) {
    let u = -g.hu;
    for (const w of g.ways) {
      out.push({ rings: [turnBox(g.x, g.z, g.a, u, -g.hv, w - CITY_WAY.half, g.hv)], base: FOOT, top: CITY_WALL.top, lift: g.ground });
      out.push({ rings: [turnBox(g.x, g.z, g.a, w - CITY_WAY.half, -g.hv, w + CITY_WAY.half, g.hv)], base: CITY_WAY.spring + CITY_WAY.rise * 0.8, top: CITY_WALL.top, lift: g.ground });
      u = w + CITY_WAY.half;
    }
    out.push({ rings: [turnBox(g.x, g.z, g.a, u, -g.hv, g.hu, g.hv)], base: FOOT, top: CITY_WALL.top, lift: g.ground });
  }
  for (const r of RAMPS) for (let i = 0; i < 6; i++) {
    const t = r.up > 0 ? i : 5 - i, along = r.x1 - r.x0 > r.z1 - r.z0, at = (k: number) => along ? r.x0 + (r.x1 - r.x0) * k / 6 : r.z0 + (r.z1 - r.z0) * k / 6;
    out.push({ rings: [along ? rect(at(i), r.z0, at(i + 1), r.z1) : rect(r.x0, at(i), r.x1, at(i + 1))], base: FOOT, top: 0.5 + (r.top - 0.5) * (t + 0.5) / 6, lift: r.ground });
  }
  const T = CORNER_TOWER;
  for (const c of CORNERS) {
    out.push({ rings: [rect(c.x0, c.z0, c.x1, c.z1)], base: FOOT, top: CITY_WALL.top, lift: c.ground });
    for (const [w, d] of [[T.reach, T.arm], [T.arm, T.reach]]) out.push({ rings: [rect(c.tx - w, c.tz - d, c.tx + w, c.tz + d)], base: CITY_WALL.top, top: (T.eaves + T.ridge) / 2, lift: c.ground });
    out.push({ rings: [rect(c.tx - T.core, c.tz - T.core, c.tx + T.core, c.tz + T.core)], base: CITY_WALL.top, top: (T.upper + T.top) / 2, lift: c.ground });
  }
  return out;
}

export const FORBIDDEN_CITY_ENTRY: Landmark = {
  id: 'forbidden_city',
  name: 'Запретный город',
  city: 'Beijing',
  country: 'China',
  sourceRefs: [
    'OpenFreeMap tile 14/13489/6207 (OSM buildings and paths): turn, the outlines of the halls and their upper roofs, the terrace, the gates, walls, corner towers and the ways through (landmarks/forbiddenCityPlan)',
    'zh.wikipedia.org, 北京故宫, 太和殿, 保和殿, 午门 (北京), 神武门: walls 10 m; Hall of Supreme Harmony 26.92 m over a terrace of 8.13 m, 11 x 5 bays; Hall of Preserving Harmony 29.5 m, 9 x 5 bays; Gate of Supreme Harmony 23.8 m, 9 bays; Meridian Gate on 12 m, hall 60 x 25 m, 13 bays to each wing; Gate of Divine Might 31 m; corner towers 27.5 m',
    'Terrain tiles (terrarium): how far each part lies over the ground at the anchor',
    'By eye: the heights of single eaves, the Hall of Central Harmony, the pavilions and galleries of the Meridian Gate, the side gates, stairs, colours',
  ],
  dimensionsMeters: [752, 38, 1051],
  anchor: [116.390871, 39.914552],
  heading: 2 * Math.PI / 180,
  bounds: [-375.5, MERIDIAN.foot, -727.5, 379.5, 38.2, 325.5],
  lods: [900, 2200],
  // the terrace with its halls and the gates beside it
  clear: rect(-92.3, -318, 91.9, -55),
  clearRings: [
    rect(-76.6, 36, 76.1, 95), // the Gate of Supreme Harmony and those beside it
    rect(-98, 215, 98, 245), rect(-62, 245, 65, 326), // the Meridian Gate, its ramps
    rect(-58, -726, 57, -698), rect(353, 49, 379, 164.5), rect(-373.5, 86, -344, 138), // the north, east and west gates
    rect(346, -727, 376.5, -697), rect(-374.5, -717.5, -345, -686.5), rect(350, 209.5, 378.5, 247), rect(-373.8, 219, -344, 248), // the corners
    rect(-346, -726, 347, -712.5), rect(369, -698, 379, 211), rect(-374.5, -690, -365.5, 222), rect(-345, 232, -92, 246), rect(97, 232, 351, 242), // the walls
  ],
  collider: forbiddenCitySolids(),
  status: 'review_needed',
  assetRequests: [],
};
