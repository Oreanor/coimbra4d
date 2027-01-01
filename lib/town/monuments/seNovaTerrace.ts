import type { MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Builder } from '../build.ts';
import { UP, v3, type Detail } from './medievalKit.ts';

/*
 * seNovaTerrace: the grass bank between Rua de São João and the square before the New Cathedral, with a broad stair at either end, from about 1956 (ticket 1182).
 *   KNOWN: heights and lines by the laser of 2024 and the air photograph of 2025, to about 0.3 m; the look by the postcard delcampe-239423858, when the concrete
 *     was new, and by street views of 2015 and 2026: a white wall with a grey coping along the pavement, two flights to each stair with a landing between, sloping
 *     copings at their sides, a low wall along the square.
 *   GUESS: the year. The slides of Florence Arquin of the early 1950s show the old steps, with São João before its front was altered; the postcard shows the altered one.
 *   The steps are counted on the postcard: seventeen to each flight of both stairs. The lowest turn round the end of the wall in a curve; those of the north stair
 *     go down into the pavement, which rises there.
 * Its own frame (turn 260.3): x along the wall to the south, 0 in the middle, z out towards the street, 0 at the wall; heights over the pavement, 91.06 m.
 * Everything: sites/coimbra-timeline/dossiers/year-1960/se-nova-stairs.md
 */
type Rect = readonly [x0: number, z0: number, x1: number, z1: number];
const TOP = 5.76, BACK = -9.8, BED = 14.6, END = 24.9, NORTH = -34, SOUTH = 31.5, FRONT = 1.66, KERB = 5.2, DEEP = -22;
/** The pavement: level before the wall, rising to the north. */
export const walkAt = (x: number) => (x > -10 ? 0 : (-10 - x) * 0.045);
/** The two stairs are alike: foot, landing, head; seventeen steps to a flight, the lowest before the wall in part. */
const FOOT = 2.3, RUN = 0.3, FLIGHT = 17, LAND = FOOT - FLIGHT * RUN, NEXT = -4.9, MID = 2.94, ROUND = 0.8;
/** Where the walls beside a stair have their face: the long one in the middle, those of the small lawns at the ends. */
const faceAt = (x: number) => (x === -END ? 1.3 : x === END ? -0.2 : 0);
/** How far a step with its front at z runs on round the end of the wall at x. */
const beside = (x: number, z: number) => (z > Math.max(0, faceAt(x)) + 0.02 ? z * 0.7 : 0);
export type Tread = { box: Rect; y: number };
export const STEPS: readonly Tread[] = [-1, 1].flatMap((s) => {
  const [a, b] = s < 0 ? [-END, -BED] : [BED, END], up = (NEXT - BACK) / FLIGHT, out: Tread[] = [];
  for (let i = 0; i < FLIGHT; i++) out.push({ box: [a, i === FLIGHT - 1 ? NEXT : FOOT - (i + 1) * RUN, b, FOOT - i * RUN], y: MID * (i + 1) / FLIGHT });
  for (let i = 0; i < FLIGHT; i++) out.push({ box: [a, NEXT - (i + 1) * up, b, NEXT - i * up], y: MID + (TOP - MID) * (i + 1) / FLIGHT });
  return out;
});
/** The ends of the lowest steps, round the corners of the walls: from the wall to the front of the step. */
export const ENDS: readonly Tread[] = STEPS.flatMap(({ box: [a, , b, z], y }) => [a, b].flatMap((x, i): Tread[] => { const w = beside(x, z); return w ? [{ box: i ? [x, faceAt(x), x + w, z] : [x - w, faceAt(x), x, z], y }] : []; }));
/** The three slopes of grass: their edge by the street and by the square, and the height at each. */
const LAWNS: readonly { box: Rect; low: number; high: number; wall: number }[] = [
  { box: [-BED, BACK, BED, 0], low: FRONT, high: 4.5, wall: 1.85 },
  { box: [NORTH, BACK, -END, 1.3], low: 1.15, high: 5, wall: 1.45 },
  { box: [END, BACK, SOUTH, -0.2], low: FRONT, high: 5, wall: 1.85 },
];
const grass = (l: (typeof LAWNS)[number], z: number) => l.low + (l.high - l.low) * (l.box[3] - z) / (l.box[3] - l.box[1]);
/** What one walks on, for solids.ts. */
export const SE_FLOORS: readonly Tread[] = [
  ...STEPS, ...ENDS, { box: [NORTH, DEEP, SOUTH, BACK], y: TOP },
  ...LAWNS.flatMap((l) => Array.from({ length: 10 }, (_, i) => { const h = (l.box[3] - l.box[1]) / 10, z = l.box[1] + i * h; return { box: [l.box[0], z, l.box[2], z + h] as Rect, y: grass(l, z + h / 2) }; })),
  ...Array.from({ length: 13 }, (_, i) => { const x = NORTH + i * 5.04; return { box: [x, 0, x + 5.04, KERB] as Rect, y: walkAt(x + 2.52) }; }),
];

/** A wall of concrete with its coping, from one point to another, its top sloping as it may. */
function wall(kit: MeshKit, a: readonly [number, number, number], b: readonly [number, number, number], foot: number, thick: number, cap: number, detail: Detail, face = 'white') {
  const [dx, dz] = [b[0] - a[0], b[2] - a[2]], l = Math.hypot(dx, dz), n = v3(dz / l, 0, -dx / l), t = thick / 2;
  const p = (q: readonly [number, number, number], s: number, y: number) => v3(q[0] + n.x * s, y, q[2] + n.z * s), c = cap ? 0.16 : 0, u = v3(dx / l, 0, dz / l);
  kit.material = face;
  for (const s of [-1, 1]) kit.quad(p(a, s * t, foot), p(b, s * t, foot), p(b, s * t, b[1] - c), p(a, s * t, a[1] - c), n.clone().multiplyScalar(s));
  for (const [q, s] of [[a, -1], [b, 1]] as const) kit.quad(p(q, -t, foot), p(q, t, foot), p(q, t, q[1] - c), p(q, -t, q[1] - c), u.clone().multiplyScalar(s));
  kit.material = 'stone'; const w = t + (detail === 2 ? 0 : cap), up = v3(0, 1, 0);
  kit.quad(p(a, -w, a[1]), p(b, -w, b[1]), p(b, w, b[1]), p(a, w, a[1]), up);
  if (!c) return;
  for (const s of [-1, 1]) { kit.quad(p(a, s * w, a[1] - c), p(b, s * w, b[1] - c), p(b, s * w, b[1]), p(a, s * w, a[1]), n.clone().multiplyScalar(s)); if (detail < 2) kit.quad(p(a, s * t, a[1] - c), p(b, s * t, b[1] - c), p(b, s * w, b[1] - c), p(a, s * w, a[1] - c), v3(0, -1, 0)); }
  for (const [q, s] of [[a, -1], [b, 1]] as const) kit.quad(p(q, -w, q[1] - c), p(q, w, q[1] - c), p(q, w, q[1]), p(q, -w, q[1]), u.clone().multiplyScalar(s));
}

export const seNovaTerrace: Builder = (kit, _it, ground, detail) => {
  const flat = ([x0, z0, x1, z1]: Rect, y: number | ((x: number, z: number) => number)) => { const h = (x: number, z: number) => v3(x, typeof y === 'number' ? y : y(x, z), z); kit.quad(h(x0, z0), h(x1, z0), h(x1, z1), h(x0, z1), UP); };
  const low = (x: number, z: number) => Math.min(ground(x, z) - 0.6, -0.5);
  // the pavement along the street and the strip of the square behind the low wall: both lie where the relief runs the step between them together
  kit.material = 'marble'; flat([-10, 0, SOUTH, KERB], 0); flat([NORTH, -0.9, -10, KERB], (x) => walkAt(x)); flat([BED, -0.9, SOUTH, 0], 0); kit.material = 'cobbles'; flat([NORTH, DEEP, SOUTH, BACK], TOP);
  kit.material = 'stone';
  for (const [x0, x1] of [[-10, SOUTH], [NORTH, -10]]) kit.quad(v3(x0, walkAt(x0), KERB), v3(x1, walkAt(x1), KERB), v3(x1, low(x1, KERB), KERB), v3(x0, low(x0, KERB), KERB), v3(0, 0, 1));
  for (const [x, s] of [[NORTH, -1], [SOUTH, 1]] as const) {
    const a = walkAt(x), g = Math.min(low(x, BACK), low(x, 0)), l = LAWNS[s < 0 ? 1 : 2], z = l.box[3];
    kit.material = 'white'; for (const [z0, h0, z1, h1] of [[DEEP, TOP, BACK, TOP], [BACK, l.high, z, l.low], [z, a, KERB, a]]) kit.quad(v3(x, g, z0), v3(x, g, z1), v3(x, h1, z1), v3(x, h0, z0), v3(s, 0, 0));
  }
  kit.material = 'stone'; kit.quad(v3(NORTH, TOP, DEEP), v3(SOUTH, TOP, DEEP), v3(SOUTH, low(SOUTH, DEEP), DEEP), v3(NORTH, low(NORTH, DEEP), DEEP), v3(0, 0, -1));
  // the grass and the walls round it
  for (const l of LAWNS) {
    const [x0, z0, x1, z1] = l.box;
    kit.material = 'lawn'; flat(l.box, (_x, z) => grass(l, z));
    wall(kit, [x0, l.wall, z1 - 0.18], [x1, l.wall, z1 - 0.18], -0.5, 0.36, 0.05, detail);
    wall(kit, [x0, TOP + 0.45, z0], [x1, TOP + 0.45, z0], 4, 0.4, 0.05, detail, 'concrete');
  }
  // the stairs: treads and risers, from afar two slopes with a landing
  for (const s of [-1, 1]) {
    const own = STEPS.filter((t) => Math.sign(t.box[0] + t.box[2]) === s), [a, b] = s < 0 ? [-END, -BED] : [BED, END];
    kit.material = 'limeOld';
    if (detail === 2) { flat([a, LAND, b, FOOT], (_x, z) => MID * (FOOT - z) / (FOOT - LAND)); flat([a, NEXT, b, LAND], MID); flat([a, BACK, b, NEXT], (_x, z) => MID + (TOP - MID) * (NEXT - z) / (NEXT - BACK)); for (const x of [a, b]) kit.tri(v3(x, -0.4, FOOT), v3(x, -0.4, 0), v3(x, 1.3, 0), v3(x === a ? -1 : 1, 0, 0)); }
    else {
      // from a little farther off two steps are drawn as one
      const pairs = detail ? own.filter((_, i) => i % 2 === 1) : own; let from = -0.3, edge = FOOT;
      for (const t of pairs) {
        const z0 = t.box[1], path: [number, number][] = [];
        kit.material = 'limeOld'; flat([a, z0, b, edge], t.y);
        for (const [x, e] of [[a, -1], [b, 1]] as const) {
          const w = beside(x, edge), f = faceAt(x), r = Math.min(ROUND, w, edge - f), n = detail ? 2 : 5;
          const turn: [number, number][] = w ? [[x + e * w, f], ...Array.from({ length: n + 1 }, (_, i): [number, number] => { const q = i / n * Math.PI / 2; return [x + e * (w - r + r * Math.cos(q)), edge - r + r * Math.sin(q)]; }), [x, edge]] : [[x, edge]];
          for (let i = 1; i < turn.length; i++) kit.tri(v3(x, t.y, f), v3(turn[i - 1][0], t.y, turn[i - 1][1]), v3(turn[i][0], t.y, turn[i][1]), UP);
          path.push(...(e < 0 ? turn : turn.toReversed()));
        }
        kit.material = 'concrete';
        for (let i = 1; i < path.length; i++) { const [p, q] = [path[i - 1], path[i]], dx = q[0] - p[0], dz = q[1] - p[1]; if (Math.hypot(dx, dz) > 1e-6) kit.quad(v3(p[0], from, p[1]), v3(q[0], from, q[1]), v3(q[0], t.y, q[1]), v3(p[0], t.y, p[1]), v3(-dz, 0, dx).normalize()); }
        from = t.y; edge = z0;
      }
    }
    // the copings beside the steps follow them: up, level, up
    for (const x of [a, b]) {
      const h = 0.42, z = faceAt(x) - 0.02, over = (v: number) => (v > LAND ? MID * (FOOT - v) / (FOOT - LAND) : v > NEXT ? MID : MID + (TOP - MID) * (NEXT - v) / (NEXT - BACK)), slope = (v: number) => over(v) + h, line = [z, LAND, NEXT, BACK];
      for (let i = 1; i < 4; i++) wall(kit, [x, slope(line[i - 1]), line[i - 1]], [x, slope(line[i]), line[i]], -0.5, 0.44, 0, detail, 'concrete');
    }
  }
};
export const SE_NOVA_TERRACE_KINDS: Record<string, Builder> = { seNovaTerrace };
