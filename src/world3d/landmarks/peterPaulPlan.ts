import type { LandmarkSolid } from './registry.ts';

// The Peter and Paul Fortress, metres; x along the island to the St Peter Gate, z to the Neva.
// The wall's outer and inner lines are the tiles' own outline of the fortress a little evened
// out (scripts/landmark-plan.mjs ... rings), the gates are where its roads go through; the
// houses inside stay the map's. The cathedral stands 122.5 m to the angel's cross.

type P = [number, number];

/** The outer line, the way round it goes past the river last: six bastions and the walls between. */
export const OUTER: readonly P[] = [
  [-263.8, -145.3], [-166.5, -149.2], [-159.8, -140.3], [-161.9, -134.7], [-184.7, -125.1], [-174.5, -105.6],
  [-29.5, -150.8], [-29.3, -169], [-42, -168.8], [-45.6, -173.8], [46.7, -229.2], [102.7, -178.8], [104.1, -172.8], [97.3, -168.4], [82.4, -173.9], [77.9, -154.9],
  [194.7, -96], [208.1, -112.1], [196.1, -124.2], [200.9, -131.5], [299.7, -115.1], [269.9, -55.2], [236.8, -53.9],
  [220.3, 44.6], [247, 58.5], [252.2, 124.9], [164.7, 124.9], [148.4, 93.2],
  [24.3, 127.3], [29.5, 167.6], [-25.6, 204.1], [-82.3, 162.8], [-80.5, 132.2],
  [-197.7, 83.8], [-215.3, 114.1], [-290.8, 103.6], [-256.5, 22], [-247.8, 33.5], [-230.2, 28.7],
  [-224.1, -59.9], [-249.7, -74.2],
];

export const INNER: readonly P[] = [
  [-208.8, -126.1], [-185.8, -80.2], [-11.3, -134.1], [-8.8, -174.4], [38, -198.6], [59.3, -189.3], [54.5, -146.2],
  [201.3, -77.2], [222.3, -101.6], [252.2, -96.2], [258.1, -87.7], [252.7, -77.3], [219.5, -75.1],
  [207, -0.2], [197.5, 62.2], [223.8, 75.8], [223.9, 99], [177.7, 99.3], [161.8, 69.5],
  [1.4, 114.3], [4.7, 156.3], [-24.3, 175.2], [-58.3, 152.2], [-55.1, 120.9],
  [-207.3, 58.3], [-214.8, 46.3], [-210.1, -11.7], [-206.1, -72.4], [-230, -86.9], [-231.2, -126.3],
];

/** A way through the wall: a point of it at the outer line, the direction in, and the gatehouse round it. */
export type Gate = { name: 'nikolsky' | 'kronverk' | 'petrovsky' | 'nevsky' | 'vasilievsky'; at: P; into: P; width: number; top: number };
const gate = (name: Gate['name'], from: P, to: P, width: number, top: number): Gate => {
  const l = Math.hypot(to[0] - from[0], to[1] - from[1]);
  return { name, at: from, into: [(to[0] - from[0]) / l, (to[1] - from[1]) / l], width, top };
};
export const GATES: readonly Gate[] = [
  gate('nikolsky', [-102.1, -125.2], [-97.8, -110.1], 6.4, 11.6), gate('kronverk', [100.9, -143.5], [93, -127], 6, 11.6),
  gate('petrovsky', [227.9, 8.8], [206.3, 5.4], 8.6, 12.4), gate('nevsky', [56, 118.7], [50.9, 100.3], 7, 11.6),
  gate('vasilievsky', [-227.4, -13.1], [-210.1, -11.7], 6, 11.6),
];

export const FORT = {
  wall: 9.4, parapet: 10.8, /** half a passage's width, where its arch springs */ pass: 2.7, spring: 3,
  z: -24.5,
  cathedral: { x0: -12, x1: 35.6, half: 14.4, base: 1, capital: 13, cornice: 15.4, roof: 20.5 },
  tower: { x: -19.5, hx: 7.5, first: 15.4, second: 27, third: 38.5, clock: 48, dome: 55, lantern: 63, spire: 67, tip: 111, top: 122.5 },
  cupola: { x: 21, r: 5, base: 19.5, drum: 30, dome: 35.5, top: 46 },
  vault: { x: 70, z: -48.9, h: 9.9, wall: 14, drum: 22, dome: 31, top: 42 },
  flag: { x: -26, z: 187, r: 2.4, top: 24 },
} as const;

/** Where the line `shift` metres beside a gate's middle crosses a closed line, nearest to `depth` metres in: the edge and the point. */
function crossing(line: readonly P[], g: Gate, shift: number, depth: number) {
  const [dx, dz] = g.into, ox = g.at[0] - dz * shift, oz = g.at[1] + dx * shift;
  let best = { edge: -1, along: 0, point: [0, 0] as P, off: Infinity };
  for (let i = 0; i < line.length; i++) {
    const a = line[i], b = line[(i + 1) % line.length], ex = b[0] - a[0], ez = b[1] - a[1], det = ex * dz - ez * dx;
    if (Math.abs(det) < 1e-9) continue;
    const t = ((ox - a[0]) * dz - (oz - a[1]) * dx) / det, p: P = [a[0] + ex * t, a[1] + ez * t];
    const k = (p[0] - ox) * dx + (p[1] - oz) * dz, off = Math.abs(k - depth);
    if (t >= 0 && t <= 1 && off < best.off) best = { edge: i, along: t, point: p, off };
  }
  return best;
}

/** The way along a closed line from one crossing to the next. */
function between(line: readonly P[], a: ReturnType<typeof crossing>, b: ReturnType<typeof crossing>) {
  const out: P[] = [a.point];
  for (let i = a.edge; i !== b.edge; i = (i + 1) % line.length) out.push(line[(i + 1) % line.length]);
  out.push(b.point);
  return out;
}

/** How far a gate goes through the wall, between its lines (m). */
export const gateDepth = (g: Gate) => {
  const a = crossing(OUTER, g, 0, 0).point, b = crossing(INNER, g, 0, 20).point;
  return { from: a, length: Math.hypot(b[0] - a[0], b[1] - a[1]) };
};

/** The wall from gate to gate: five closed outlines, `outer` of whose points are the outer line's. */
export function wallSections(): { ring: P[]; outer: number }[] {
  return GATES.map((g, i) => {
    const h = GATES[(i + 1) % GATES.length], w = FORT.pass + 0.5;
    // both lines go round the same way, so a gate is left on one side of it and reached on the other
    const outer = between(OUTER, crossing(OUTER, g, -w, 0), crossing(OUTER, h, w, 0));
    const inner = between(INNER, crossing(INNER, g, -w, 20), crossing(INNER, h, w, 20));
    return { ring: [...outer, ...inner.reverse()], outer: outer.length };
  });
}

const box = (x0: number, z0: number, x1: number, z1: number): P[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const round = (x: number, z: number, r: number): P[] => Array.from({ length: 8 }, (_, k) => [x + Math.cos((k + 0.5) * Math.PI / 4) * r, z + Math.sin((k + 0.5) * Math.PI / 4) * r]);

/** A box in a gate's own frame: `u` across it, `v` metres in from the outer line. */
export function gateBox(g: Gate, u0: number, u1: number, v0: number, v1: number): P[] {
  const { from } = gateDepth(g), [dx, dz] = g.into;
  return [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => [from[0] - dz * u + dx * v, from[1] + dx * u + dz * v] as P);
}

export function peterPaulSolids(): LandmarkSolid[] {
  const F = FORT, C = F.cathedral, T = F.tower, D = F.cupola, V = F.vault, out: LandmarkSolid[] = [];
  for (const s of wallSections()) out.push({ rings: [s.ring], base: 0, top: F.parapet });
  for (const g of GATES) {
    const { length } = gateDepth(g), a = -1.2, b = length + 0.6;
    out.push({ rings: [gateBox(g, -g.width, -F.pass, a, b)], base: 0, top: g.top }, { rings: [gateBox(g, F.pass, g.width, a, b)], base: 0, top: g.top });
    out.push({ rings: [gateBox(g, -F.pass, F.pass, a, b)], base: F.spring + F.pass * 0.8, top: g.top });
  }
  out.push({ rings: [box(C.x0, F.z - C.half, C.x1, F.z + C.half)], base: 0, top: 17 });
  out.push({ rings: [box(T.x - T.hx, F.z - C.half, C.x0, F.z + C.half)], base: 0, top: T.first });
  out.push({ rings: [box(T.x - 6, F.z - 7.4, T.x + 6, F.z + 7.4)], base: T.first, top: T.second });
  out.push({ rings: [box(T.x - 5, F.z - 5, T.x + 5, F.z + 5)], base: T.second, top: T.clock });
  out.push({ rings: [round(T.x, F.z, 3.6)], base: T.clock, top: T.lantern }, { rings: [round(T.x, F.z, 1.4)], base: T.lantern, top: 92 });
  out.push({ rings: [round(D.x, F.z, D.r)], base: 17, top: D.drum + 3 });
  out.push({ rings: [box(V.x - V.h, V.z - V.h, V.x + V.h, V.z + V.h)], base: 0, top: V.wall }, { rings: [round(V.x, V.z, 6.4)], base: V.wall, top: V.dome - 3 });
  out.push({ rings: [box(C.x1, -46.5, V.x - V.h, -38.9)], base: 0, top: 7 });
  out.push({ rings: [round(F.flag.x, F.flag.z, F.flag.r)], base: F.wall, top: F.flag.top - 4 });
  return out;
}
