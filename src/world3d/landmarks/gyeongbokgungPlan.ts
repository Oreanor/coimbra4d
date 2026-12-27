import { hallSolids, stairSolids, turnBox, type Hall, type Stairs } from './eastPlan.ts';
import type { Landmark, LandmarkSolid } from './registry.ts';

// Gyeongbokgung, metres; +x to the east, +z to the south, where the Gwanghwamun gate stands; the
// anchor lies on the axis in the south of the throne hall's court. Drawn here: Gwanghwamun with the
// palace wall beside it, the throne hall Geunjeongjeon on its two terraces inside the corridor
// court with its two gates, the pavilion Gyeonghoeru in its pond. The other halls stay the map's
// own houses. Outlines from the tiles (scripts/landmark-plan.mjs), heights published where known.
// The ground over the anchor's differs from place to place (relief on), so every part has a `lift`.

type P2 = [number, number];
type Placed = Hall & { ground: number };
/** What all the roofs share: Korean eaves bend along their whole length, and so does the ridge. */
const HANG = { sag: 0.36, flare: 0.45, thick: 0.42 };

// ---- the throne hall ----
export const COURT_FOOT = -5;
/** Its two terraces: outlines and tops. */
export const TERRACES = [{ x0: -27.5, x1: 25.4, z0: -109.6, z1: -54.1, top: 1.25 }, { x0: -21.8, x1: 21.4, z0: -105.2, z1: -61.1, top: 2.7 }] as const;
export const THRONE: Placed = {
  x: 0, z: -90, ground: 2.1, floor: 3.2, hu: 15.35, hv: 10.6, bays: [5, 5], inset: [0, 0, 0, 0], r: 0.42, head: 8.6, beam: 0.9, plate: 11.4, eaves: 10.9, out: 3.8,
  upper: { hu: 13.7, hv: 9, foot: 13.5, plate: 16.8, eaves: 16.3, out: 4.3 }, top: 23.4, ridge: 11.6, gable: 0.48, crest: [0.75, 1.1], bow: 0.35, endSize: 1.9, ...HANG, lift: 1.25, reach: 17, thick: 0.5, doors: [5, 3],
};
export type Flight = Stairs & { ground: number; low: number };
/** The steps up the terraces: on the axis, and one to either side. */
export const FLIGHTS: readonly Flight[] = [
  { x: 0, z: TERRACES[0].z1, a: 0, half: 4.4, run: 5.6, y0: 1.25, y1: 0, ground: 2.1, low: -2.4 },
  { x: 0, z: TERRACES[1].z1, a: 0, half: 4.4, run: 3.4, y0: 2.7, y1: 1.25, ground: 2.1, low: 2.1 },
  { x: TERRACES[0].x1, z: -73.6, a: Math.PI / 2, half: 1.3, run: 3.8, y0: 1.25, y1: 0, ground: 2.1, low: 0.6 },
  { x: TERRACES[1].x1, z: -73.6, a: Math.PI / 2, half: 1.3, run: 3.2, y0: 2.7, y1: 1.25, ground: 2.1, low: 2.1 },
  { x: TERRACES[0].x0, z: -73.6, a: -Math.PI / 2, half: 1.3, run: 3.8, y0: 1.25, y1: 0, ground: 2.1, low: -1.6 },
  { x: TERRACES[1].x0, z: -73.6, a: -Math.PI / 2, half: 1.3, run: 3.2, y0: 2.7, y1: 1.25, ground: 2.1, low: 2.1 },
];

// ---- the corridors round its court ----
/** Half the depth of a corridor, the wall outside, the open bays, the floor, the column's head, the ceiling, eaves, ridge, how far the eaves stand out. */
export const CORRIDOR = { half: 4.4, wall: 0.5, bay: 4.2, floor: 0.4, head: 3.4, plate: 3.95, eaves: 3.85, ridge: 6.6, out: 1.2, r: 0.25 } as const;
/** A length of corridor: its middle line from `a` to `b`, the court to the right of one walking along it, the ground at both ends; how much further the roof runs; a gable wall at either end. */
export type Corridor = { a: P2; b: P2; g0: number; g1: number; r0?: number; r1?: number; end0?: boolean; end1?: boolean };
const west = -53.9, east = 52.1, north = -127, south = -0.1, C = CORRIDOR.half;
/** A side of the court: its stations (x, z, ground) in order, what happens at its first end and at its last. */
const line = (points: [number, number, number][], first: { more?: number; gable?: boolean }, last: { more?: number; gable?: boolean }): Corridor[] => points.slice(1).map(([x, z, g], i): Corridor => ({
  a: [points[i][0], points[i][1]], b: [x, z], g0: points[i][2], g1: g, ...(i === 0 && { r0: first.more, end0: first.gable }), ...(i === points.length - 2 && { r1: last.more, end1: last.gable }),
}));
const gable = { gable: true }, on = { more: C };
export const CORRIDORS: readonly Corridor[] = [
  ...line([[west, south + C, -4.5], [west, -32, -3], [west, -62, -2.9], [west, -92, -2.1], [west, north - C, -0.1]], gable, gable),
  ...line([[east, north - C, 6.9], [east, -92, 3.1], [east, -62, 0.2], [east, -32, -0.6], [east, south + C, -3]], gable, gable),
  ...line([[west + C, north, 0], [-27, north, 2.4], [-7.4, north, 6.4]], on, gable),
  ...line([[6.2, north, 7.6], [26, north, 8.5], [east - C, north, 7]], gable, on),
  ...line([[-11, south, -0.4], [-30, south, -2.2], [west + C, south, -4.3]], gable, on),
  ...line([[east - C, south, -2.9], [30, south, -1.1], [10.6, south, 0]], on, gable),
];
/** Geunjeongmun, two storeys, and the small gate to the north; both open at the ground. */
export const COURT_GATES: readonly Placed[] = [
  {
    x: -0.3, z: 1.1, ground: 0, floor: 0.12, foot: -4, hu: 7.7, hv: 3.9, bays: [3, 2], inset: [2.2, 0, 2.2, 0], pass: 2.3, r: 0.34, head: 5.6, beam: 0.7, plate: 7.7, eaves: 7.3, out: 2.6,
    upper: { hu: 6.6, hv: 2.9, foot: 9, plate: 11.1, eaves: 10.7, out: 2.7 }, top: 14, ridge: 4.2, crest: [0.6, 0.75], bow: 0.2, endSize: 1.3, ...HANG, lift: 0.85, reach: 8, doors: [3, 3],
  },
  {
    x: -0.6, z: -126.9, ground: 7.3, floor: 0.12, foot: -4, hu: 4.6, hv: 3.2, bays: [3, 2], inset: [1.6, 0, 1.6, 0], pass: 1.9, r: 0.28, head: 4.4, beam: 0.6, plate: 6, eaves: 5.7, out: 1.8,
    top: 8.7, ridge: 4.2, gable: 0.45, crest: [0.5, 0.6], bow: 0.15, endSize: 1, ...HANG, lift: 0.6, reach: 5, doors: [3, 3],
  },
];
/** The walls that close the slits between the gates and the corridors: x from, to, z, ground, top. */
export const FILLS = [[-11, -8, 1.1, -0.2, 5.15], [7.4, 10.6, 1.1, 0, 4.95], [-7.4, -5.2, -126.9, 6.8, 4.35], [4, 6.2, -126.9, 7.5, 3.65]] as const;

// ---- Gwanghwamun ----
export const GATE = {
  ground: -3.1, foot: -6, x: -4.15, z: 201.5, hu: 14.45, hv: 5.75, top: 7,
  /** its three arches: middle from the gate's axis, half width, springing line, rise */
  ways: [[-7.7, 2.2, 2.7, 2.15], [0, 2.72, 2.65, 2.65], [7.7, 2.2, 2.7, 2.15]] as readonly (readonly [number, number, number, number])[],
} as const;
export const GATE_HALL: Placed = {
  x: GATE.x, z: GATE.z, ground: GATE.ground, floor: 7.25, hu: 11.6, hv: 3.6, bays: [3, 2], inset: [0, 0, 0, 0], r: 0.32, head: 10.4, beam: 0.6, plate: 12.2, eaves: 11.8, out: 2.8,
  upper: { hu: 10.3, hv: 2.7, foot: 13.1, plate: 14.9, eaves: 14.5, out: 3 }, top: 17.2, ridge: 7.8, crest: [0.6, 0.8], bow: 0.25, endSize: 1.4, ...HANG, lift: 0.95, reach: 12, doors: [3, 3],
};
/** The palace wall to either side, with the ground at even distances. */
export const WALL = { half: 0.9, top: 4.2, foot: -5 } as const;
export const WALLS: readonly { a: P2; b: P2; ground: readonly number[] }[] = [
  { a: [-150, 198.3], b: [GATE.x - GATE.hu, 198.3], ground: [-5, -3.4, -0.3, 1, -0.9] },
  { a: [GATE.x + GATE.hu, 198.3], b: [135, 198.3], ground: [-5.4, -6.6, -6.6, -7.4, -8.2] },
];
/** The railings of the forecourt (woldae) before the gate, and the two haetae. */
export const RAILS: readonly { a: P2; b: P2; g0: number; g1: number }[] = [
  { a: [-17, 208.8], b: [-17, 229], g0: -1.8, g1: -3.6 }, { a: [-17, 229], b: [-17, 249.4], g0: -3.6, g1: -6 },
  { a: [11.3, 208.8], b: [11.3, 229], g0: -5, g1: -3.3 }, { a: [11.3, 229], b: [11.3, 249.4], g0: -3.3, g1: -3.9 },
];
export const HAETAE = [{ x: -21.5, z: 245.6, ground: -5.6 }, { x: 15.8, z: 245.6, ground: -3.8 }] as const;

// ---- the pavilion in the pond ----
export const ISLAND = { ground: 12.9, foot: -17, x0: -114.3, x1: -76, z0: -239.6, z1: -193.8, top: 1.3 } as const;
/** Bridges come to the island from the east at these z (the map draws them). */
export const BRIDGES = [-195.9, -215.3, -234.7] as const;
export const BANQUET: Placed = {
  x: -95.2, z: -220.3, ground: ISLAND.ground, floor: 6.7, hu: 17.2, hv: 14.25, bays: [7, 5], inset: [4.9, 4.9, 4.9, 4.9], r: 0.36, head: 10.6, beam: 0.8, plate: 12.7, eaves: 12.2, out: 3.4,
  top: 20.6, ridge: 13, gable: 0.42, crest: [0.8, 1.15], bow: 0.4, endSize: 1.9, ...HANG, sag: 0.4, lift: 1.35, reach: 19, thick: 0.5, doors: [3, 3],
};
/** The stone posts under it: from the island's top to the floor beams; the outer ones square, the inner round. */
export const POSTS = { top: 6, half: 0.48 } as const;
export function banquetPosts(): { x: number; z: number; outer: boolean }[] {
  const out: { x: number; z: number; outer: boolean }[] = [], B = BANQUET;
  for (let i = 0; i <= 7; i++) for (let j = 0; j <= 5; j++) out.push({ x: B.x - B.hu + i * 2 * B.hu / 7, z: B.z - B.hv + j * 2 * B.hv / 5, outer: i === 0 || i === 7 || j === 0 || j === 5 });
  return out;
}

const rect = (x0: number, z0: number, x1: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
/** A line's length, turn and middle. */
export function along(a: P2, b: P2) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { len, a: -Math.atan2(b[1] - a[1], b[0] - a[0]), x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2 };
}
/** Ground between even stations, `t` 0…1. */
export function stationGround(g: readonly number[], t: number) {
  const f = Math.min(g.length - 1.0001, Math.max(0, t * (g.length - 1))), i = Math.floor(f);
  return g[i] + (g[i + 1] - g[i]) * (f - i);
}

export function gyeongbokgungSolids(): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], K = CORRIDOR;
  TERRACES.forEach((t, i) => out.push({ rings: [rect(t.x0, t.z0, t.x1, t.z1)], base: i === 0 ? COURT_FOOT - 1 : TERRACES[0].top, top: t.top, lift: THRONE.ground }));
  for (const f of FLIGHTS) stairSolids(f, COURT_FOOT - 1, f.ground).forEach((s, i, all) => out.push({ ...s, lift: f.ground + (f.low - f.ground) * (i + 0.5) / all.length }));
  for (const h of [THRONE, ...COURT_GATES, GATE_HALL, BANQUET]) out.push(...hallSolids(h, h.ground));
  for (const c of CORRIDORS) {
    const m = along(c.a, c.b), n = Math.max(1, Math.round(m.len / K.bay)), at = (u: number) => c.g0 + (c.g1 - c.g0) * u / m.len;
    // the wall outside, the open row of columns towards the court, the roof over both
    for (let i = 0; i < 2; i++) {
      const [u0, u1] = [i * m.len / 2, (i + 1) * m.len / 2], lift = at((u0 + u1) / 2);
      out.push({ rings: [turnBox(c.a[0], c.a[1], m.a, u0, -K.half, u1, -K.half + K.wall)], base: COURT_FOOT, top: K.plate, lift });
      out.push({ rings: [turnBox(c.a[0], c.a[1], m.a, u0, -K.half - K.out, u1, K.half + K.out)], base: K.head, top: (K.eaves + K.ridge) / 2, lift });
    }
    for (let i = 0; i <= n; i++) { const u = i * m.len / n; out.push({ rings: [turnBox(c.a[0], c.a[1], m.a, u - K.r, K.half - 0.6, u + K.r, K.half - 0.1)], base: 0, top: K.head, lift: at(u) }); }
    for (const [open, u, s] of [[c.end0, 0, 1], [c.end1, m.len, -1]] as const) if (open) out.push({ rings: [turnBox(c.a[0], c.a[1], m.a, Math.min(u, u + s * 0.5), -K.half, Math.max(u, u + s * 0.5), K.half)], base: COURT_FOOT, top: K.plate, lift: at(u) });
  }
  for (const [x0, x1, z, lift, top] of FILLS) out.push({ rings: [rect(x0, z - 0.3, x1, z + 0.3)], base: COURT_FOOT, top, lift });
  const G = GATE;
  let from: number = G.x - G.hu;
  for (const [u, half, spring, rise] of G.ways) {
    out.push({ rings: [rect(from, G.z - G.hv, G.x + u - half, G.z + G.hv)], base: G.foot, top: G.top, lift: G.ground });
    out.push({ rings: [rect(G.x + u - half, G.z - G.hv, G.x + u + half, G.z + G.hv)], base: spring + rise * 0.8, top: G.top, lift: G.ground });
    from = G.x + u + half;
  }
  out.push({ rings: [rect(from, G.z - G.hv, G.x + G.hu, G.z + G.hv)], base: G.foot, top: G.top, lift: G.ground });
  for (const w of WALLS) {
    const m = along(w.a, w.b), n = 6;
    for (let i = 0; i < n; i++) out.push({ rings: [turnBox(w.a[0], w.a[1], m.a, i * m.len / n, -WALL.half, (i + 1) * m.len / n, WALL.half)], base: WALL.foot, top: WALL.top + 0.6, lift: stationGround(w.ground, (i + 0.5) / n) });
  }
  for (const r of RAILS) out.push({ rings: [rect(r.a[0] - 0.25, r.a[1], r.a[0] + 0.25, r.b[1])], base: -2, top: 1, lift: (r.g0 + r.g1) / 2 });
  for (const h of HAETAE) out.push({ rings: [rect(h.x - 1.1, h.z - 1.6, h.x + 1.1, h.z + 1.6)], base: -2, top: 3.4, lift: h.ground });
  const I = ISLAND, B = BANQUET;
  out.push({ rings: [rect(I.x0, I.z0, I.x1, I.z1)], base: I.foot, top: I.top, lift: I.ground });
  for (const p of banquetPosts()) out.push({ rings: [rect(p.x - POSTS.half, p.z - POSTS.half, p.x + POSTS.half, p.z + POSTS.half)], base: I.top, top: POSTS.top, lift: I.ground });
  out.push({ rings: [rect(B.x - B.hu - 1.1, B.z - B.hv - 1.1, B.x + B.hu + 1.1, B.z + B.hv + 1.1)], base: POSTS.top, top: B.floor, lift: I.ground });
  return out;
}

export const GYEONGBOKGUNG_ENTRY: Landmark = {
  id: 'gyeongbokgung',
  name: 'Дворец Кёнбоккун',
  city: 'Seoul',
  country: 'South Korea',
  sourceRefs: [
    'OpenFreeMap tiles 14/13970/6343 and 6344 (OSM buildings, paths, water): turn, the outlines of the throne hall, its terraces, the corridors, Gwanghwamun, the forecourt, the island and the bridges (landmarks/gyeongbokgungPlan)',
    'ko.wikipedia.org, 광화문: 19 m, of it 7 m the stone base, three arches, 3 x 2 bays on two floors, hipped roof; forecourt 48.7 x 29.7 m; encykorea.aks.ac.kr: the arches 18 x 17.5 and 14.5 x 16 cheok',
    'dh.aks.ac.kr, encykorea.aks.ac.kr, 근정전 and 경회루: throne hall 30 x 21 m, 5 x 5 bays, two storeys, hip-and-gable; Gyeonghoeru 34.4 x 28.5 m, 21.5 m tall, 7 x 5 bays, 48 stone posts of 4.7 m, the outer ones square',
    'Terrain tiles (terrarium): how far each part lies over the ground at the anchor',
    'By eye: the throne hall\'s height (26 m with its terraces, as OSM has it), the heights of terraces, eaves, corridors and the two court gates, the palace wall, colours',
  ],
  dimensionsMeters: [285, 26, 489],
  anchor: [126.976951, 37.577736],
  heading: -2.2 * Math.PI / 180,
  bounds: [-151.5, ISLAND.foot - 0.5, -242, 136.5, 26.7, 250.5],
  lods: [520, 1500],
  // the throne hall's court with its corridors and gates
  clear: rect(-12, -133, 11, 8),
  clearRings: [rect(-30.5, 193.5, 22, 209), rect(-114.5, -240, -76, -201)],
  collider: gyeongbokgungSolids(),
  status: 'review_needed',
  assetRequests: [],
};
