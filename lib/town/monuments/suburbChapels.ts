import { DOWN, UP, facade, latin, rect, swept, turned, v3, type MeshKit } from './medievalKit.ts';
import { flat, flight, hole, hood, pierced, tiled, under, wing, type Box } from './medievalParts.ts';
import type { Builder } from '../build.ts';

// Three chapels of the outskirts that still stand: Santa Comba on its hill beyond Celas, São Sebastião in Olivais and the round São Romão below the Calçada do Gato.
// Sources, measures and guesses: sites/coimbra-timeline/dossiers/suburb-chapels/README.md.

type P2 = readonly [number, number];
/** Round openings of a bell wall that begin at its foot. */
type Arch = { u: number; half: number; spring: number };
/**
 * A free wall for bells between z0 and z1, from u0 to u1: its top a line of points left to right, its arches cut through with their reveals.
 * One upright strip after another, so that an arch may reach up into the gable.
 */
function bellWall(kit: MeshKit, [z0, z1]: P2, foot: number, top: readonly P2[], arches: readonly Arch[], n: number, reveal: string, ends = true) {
  const wall = kit.material, at = (line: readonly P2[], u: number) => { for (let i = 1; i < line.length; i++) if (u <= line[i][0] + 1e-9) { const [a, b] = [line[i - 1], line[i]]; return b[0] - a[0] < 1e-9 ? b[1] : a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0]); } return line[line.length - 1][1]; };
  const curves = arches.map((o) => Array.from({ length: n + 1 }, (_, i): P2 => { const t = Math.PI * (1 - i / n); return [o.u + o.half * Math.cos(t), o.spring + o.half * Math.sin(t)]; }));
  const us = [...new Set([...top.map(([u]) => u), ...curves.flat().map(([u]) => u)].map((u) => +u.toFixed(5)))].sort((a, b) => a - b);
  for (let i = 1; i < us.length; i++) {
    const a = us[i - 1], b = us[i], m = (a + b) / 2, k = arches.findIndex((o) => Math.abs(m - o.u) < o.half), low = (u: number) => k < 0 ? foot : at(curves[k], u);
    for (const [z, s] of [[z1, 1], [z0, -1]] as const) kit.quad(v3(a, low(a), z), v3(b, low(b), z), v3(b, at(top, b), z), v3(a, at(top, a), z), v3(0, 0, s));
  }
  for (let i = 1; i < top.length; i++) { const [a, b] = [top[i - 1], top[i]]; kit.quad(v3(...a, z1), v3(...b, z1), v3(...b, z0), v3(...a, z0), v3(a[1] - b[1], b[0] - a[0], 0)); }
  if (ends) for (const [p, s] of [[top[0], -1], [top[top.length - 1], 1]] as const) kit.quad(v3(p[0], foot, z0), v3(p[0], foot, z1), v3(...p, z1), v3(...p, z0), v3(s, 0, 0));
  kit.material = reveal;
  for (const [k, o] of arches.entries()) {
    for (const s of [-1, 1]) kit.quad(v3(o.u + s * o.half, foot, z0), v3(o.u + s * o.half, foot, z1), v3(o.u + s * o.half, o.spring, z1), v3(o.u + s * o.half, o.spring, z0), v3(-s, 0, 0));
    for (let i = 1; i <= n; i++) { const [a, b] = [curves[k][i - 1], curves[k][i]]; kit.quad(v3(...a, z1), v3(...b, z1), v3(...b, z0), v3(...a, z0), v3(o.u - (a[0] + b[0]) / 2, o.spring - (a[1] + b[1]) / 2, 0)); }
  }
  kit.material = wall;
}
const bell = (kit: MeshKit, x: number, z: number, y: number, r: number) => { kit.material = 'bronze'; turned(kit, x, z, [[r, y], [r * 0.66, y + r * 0.8], [r * 0.5, y + r * 1.6], [0, y + r * 1.8]], 8); };

/**
 * Santa Comba as made anew about 1612: a nave of 6 by 12.3 m, a plain round door, a porch on a parapet with two square pillars and Doric columns, up four steps.
 * look: bells, the belfry of the 18th century on the right of the gable, a low arch and a higher one under one small gable between scrolls; porch: 'whole', or 'lost',
 * its platform, two half columns and the pale mark of its roof on the front; annex: the small house against its north side.
 * The colours of the walls before the photographs and the porch's roof are guesses.
 */
const combaChapel: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, W = w / 2, look = it.look ?? {}, eaves = h - 1.4, lost = look.porch === 'lost', near = detail === 0, X = 2.55, P = 3, BAY = -0.85, low = 0.85, head = 2.75, thick = 0.32;
  const foot = under(ground, [look.annex ? -7.4 : -W, -d, W, 3]), f = facade(kit, 0, 0, 0, 1), way = hole(0, 1.35, 0.02, 2.15), wall = lost ? 'plaster' : 'white', leaf = lost ? 'slate' : 'door';
  // the front: where the porch leaned on it, it kept its lime
  kit.material = wall;
  if (near) { f.panel(-W, -X, foot, head, 0); f.panel(X, W, foot, head, 0); kit.material = 'white'; f.wall(-X, X, foot, head, [way], 10, { depth: 0.35, reveal: 'stone', back: leaf }); kit.material = wall; f.panel(-W, W, head, eaves, 0); }
  else pierced(f, -W, W, foot, eaves, [[way]], detail, { back: leaf });
  hood(f, way, 0.2, 0.03, detail, 'stone', true);
  if (near) { kit.material = 'iron'; f.block(-0.02, 0.02, 0.04, 2.1, -0.35, -0.32); }
  kit.material = 'white'; facade(kit, W, -d / 2, 1, 0).panel(-d / 2, d / 2, foot, eaves, 0); facade(kit, -W, -d / 2, -1, 0).panel(-d / 2, d / 2, foot, eaves, 0); facade(kit, 0, -d, 0, -1).panel(-W, W, foot, eaves, 0);
  // the altar's shallow swelling of the south wall
  if (detail < 2) { swept(kit, rect(W - 0.05, -7.4, W + 0.22, -5.8), [[0, foot], [0, eaves - 0.35]]); }
  tiled(kit, [-W, -d, W, -0.35], eaves, h - 0.15, 'z', detail, { wall: 'white', tile: 'tileOld', over: 0.2 });
  // the front stands a little over the roof behind it, under its own row of tiles
  const slope = (h - eaves) / W, belfry = 0.72, ledge = h - 0.7; kit.material = wall;
  // (under the arches of the belfry the gable is cut down to the ledge)
  const gable: P2[] = [[-W, eaves], [W, eaves], ...(look.bells ? [[(h - ledge) / slope, ledge], [1.02, ledge], [1.02, h - 1.02 * slope]] as P2[] : []), [0, h]];
  for (const [z, s] of [[0, 1], [-0.4, -1]] as const) kit.fan(gable.map((p) => v3(...p, z)), v3(0, 0, s));
  kit.material = 'tileOld';
  for (const s of [-1, 1]) {
    const e = s > 0 && look.bells ? 1.02 : W + 0.18, y = h - e * slope, T = 0.08;
    kit.quad(v3(0, h + T, 0.1), v3(s * e, y + T, 0.1), v3(s * e, y + T, -0.46), v3(0, h + T, -0.46), v3(s * slope, 1, 0));
    if (detail < 2) { kit.quad(v3(0, h, 0.1), v3(s * e, y, 0.1), v3(s * e, y + T, 0.1), v3(0, h + T, 0.1), v3(0, 0, 1)); kit.quad(v3(0, h, -0.46), v3(s * e, y, -0.46), v3(s * e, y + T, -0.46), v3(0, h + T, -0.46), v3(0, 0, -1)); kit.quad(v3(s * e, y, 0.1), v3(s * e, y + T, 0.1), v3(s * e, y + T, -0.46), v3(s * e, y, -0.46), v3(s, 0, 0)); kit.quad(v3(0, h, 0.1), v3(s * e, y, 0.1), v3(s * e, y, 0), v3(0, h, 0), DOWN); if (e > W) kit.quad(v3(s * W, eaves, 0), v3(s * e, y, 0), v3(s * e, y, -0.46), v3(s * W, eaves, -0.46), DOWN); }
  }
  if (look.bells) {
    // measured on the photograph of 2025: the block to the corner, the ledge, two unlike arches, the gable over both, the scrolls
    const F = 0.03, T = -0.43, L = ledge + 0.07, u0 = 1.02, u1 = 2.72, side = L + 0.72, peak: P2 = [1.87, L + 1.2], zc = (F + T) / 2, D = (F - T) / 2;
    const arches: Arch[] = [{ u: 1.44, half: 0.16, spring: L + 0.53 }, { u: 2.24, half: 0.23, spring: L + 0.7 }];
    kit.material = wall; for (const [z, s] of [[0, 1], [-0.4, -1]] as const) kit.quad(v3(belfry, h - belfry * slope, z), v3(W, eaves, z), v3(W, ledge, z), v3(belfry, ledge, z), v3(0, 0, s)); for (const [x, y, s] of [[belfry, h - belfry * slope, -1], [W, eaves, 1]] as const) facade(kit, x, zc, s, 0).panel(-0.2, 0.2, y, ledge, 0);
    kit.material = 'stoneOld'; kit.box((belfry + W) / 2 + 0.01, zc, ledge, L, (W - belfry) / 2 + 0.05, D + 0.05);
    bellWall(kit, [T, F], L, [[u0, side], peak, [u1, side]], detail < 2 ? arches : [], near ? 8 : 4, 'brick');
    const roll = (x: number, z0: number, z1: number) => { const ring = (z: number, r: number) => Array.from({ length: 10 }, (_, i) => v3(x + r * Math.cos(i * Math.PI / 5), L + 0.15 + r * Math.sin(i * Math.PI / 5), z)); kit.loft(ring(z0, 0.145), ring(z1, 0.145), [true, true]); kit.loft(ring(z1, 0.06), ring(z1 + 0.03, 0.05), [false, true]); };
    // on the left the scroll lies on the face of the gable
    if (near) roll(u0 - 0.15, -0.02, 0.05);
    if (detail < 2) for (const [x, s] of [[u1, 1]] as const) {
      // on the right it stands free: its web, and near by the roll itself
      const line: P2[] = [[x, L + 0.44], [x + s * 0.07, L + 0.3], [x + s * 0.27, L + 0.2], [x + s * 0.27, L]];
      for (const [z, k] of [[F - 0.04, 1], [T + 0.04, -1]] as const) kit.fan([v3(x, L, z), ...line.map((p) => v3(...p, z))], v3(0, 0, k));
      for (let i = 1; i < line.length; i++) { const [a, b] = [line[i - 1], line[i]]; kit.quad(v3(...a, F - 0.04), v3(...b, F - 0.04), v3(...b, T + 0.04), v3(...a, T + 0.04), v3(Math.abs(b[1] - a[1]) * s, Math.abs(b[0] - a[0]), 0)); }
      if (near) roll(x + s * 0.15, T, F);
    }
    if (near) {
      // the coping, a small gable and two flat piers before each arch
      const bar = (a: P2, b: P2, z: number, w: number, t: number) => kit.beam(v3(...a, z), v3(...b, z), w, t, v3(b[1] < a[1] ? 0.5 : -0.5, 1, 0), [true, true]);
      for (const s of [-1, 1]) bar([peak[0], peak[1] + 0.03], [peak[0] + s * 0.92, side - 0.01], zc, D * 2 + 0.1, 0.08);
      for (const [o, rise] of [[arches[0], 0.2], [arches[1], 0.17]] as const) for (const s of [-1, 1]) {
        const e = o.half + 0.17, y = o.spring + o.half + 0.05; bar([o.u, y + rise * 0.55], [o.u + s * e, y - rise * 0.75], F + 0.03, 0.1, 0.06);
        const x = o.u + s * (o.half + 0.075); kit.box(x, F, L, o.spring - 0.04, 0.05, 0.035, [false, true]); kit.box(x, F, o.spring - 0.04, o.spring + 0.02, 0.075, 0.05);
      }
      if (!lost) { bell(kit, arches[0].u, zc, L + 0.2, 0.11); bell(kit, arches[1].u, zc, L + 0.26, 0.17); }
    }
  }
  if (detail < 2 && !lost) { kit.material = 'stone'; latin(kit, 0, -0.2, h, 0.6, detail, 0); }
  // the porch: its platform and the parapet, open at the left bay of the front, where the steps begin
  const IN = P - 1.36, body = lost ? 'rough' : 'white';
  for (const b of [[-X, 0, X, IN], [BAY, IN, X, P]] as Box[]) { kit.material = body; swept(kit, rect(...b), [[0, foot], [0, 0]], false); kit.material = 'paving'; flat(kit, b, 0); }
  flight(facade(kit, 0, IN, 0, 1), (BAY - X + thick) / 2, (BAY + X - thick) / 2, 0, ground, detail, { landing: 0.02, side: 0, rise: 0.18 });
  if (detail < 2) {
    kit.material = body; for (const b of [[BAY, P - thick, X, P], [X - thick, 0, X, P - thick], [-X, 0, -X + thick, IN]] as Box[]) swept(kit, rect(...b), [[0, 0], [0, low]]);
    swept(kit, rect(-X, IN, -X + thick, P), [[0, foot], [0, low]]);
    // the hollow under it breathes through a hole in the front
    if (near && lost) { kit.material = 'dark'; f.panel(0.02, 0.85, -0.62, -0.12, P + 0.012); }
  }
  const column = (x: number, z: number, half = false) => { kit.material = 'stoneOld'; if (detail) { kit.box(x, z, low, head, 0.15, half ? 0.09 : 0.15, [false, true]); return; } turned(kit, x, z, [[0.2, low], [0.2, low + 0.1], [0.165, low + 0.17], [0.145, 2.48], [0.17, 2.53], [0.15, 2.58], [0.2, 2.66], [0.2, head]], 10); };
  if (detail < 2) for (const s of [-1, 1]) column(s * (X - 0.16), 0.1, true);
  if (lost) { if (detail < 2) { kit.material = 'white'; if (near) f.panel(-X, X, head - 0.04, head, 0.012); kit.tri(f.at(-X, head, 0.012), f.at(X, head, 0.012), f.at(0, 4.3, 0.012), f.out); } }
  else {
    kit.material = 'stoneOld'; for (const s of [-1, 1]) kit.box(s * (X - 0.17), P - 0.17, low, head, 0.155, 0.155, [false, true]);
    if (detail < 2) { for (const x of [-0.85, 0.85]) column(x, P - 0.16); for (const s of [-1, 1]) column(s * (X - 0.16), P / 2); }
    kit.material = 'timber'; kit.box(0, P - 0.16, head, 2.92, X, 0.14, [true, true]); for (const s of [-1, 1]) kit.box(s * (X - 0.14), P / 2 - 0.1, head, 2.92, 0.14, P / 2 - 0.1, [true, true]);
    tiled(kit, [-X, 0.02, X, P], 2.92, 4.2, 'z', detail, { ends: ['open', 'gable'], wall: 'white', tile: 'tileOld', over: 0.2 });
  }
  if (look.annex) {
    const A = -7.4, hi = eaves - 0.3, lo = 2.95, g = facade(kit, (A - W) / 2, -0.5, 0, 1), half = (-W - A) / 2; kit.material = 'plaster';
    pierced(g, -half, half, foot, lo, [[hole(0.9, 0.85, 0, 2, 0)]], detail, { back: 'dark' });
    for (const [z, s] of [[-0.5, 1], [-d, -1]] as const) { const e = facade(kit, 0, z, 0, s); kit.material = 'plaster'; if (s < 0) e.panel(W, -A, foot, lo, 0); kit.tri(e.at(A * s, lo, 0), e.at(-W * s, lo, 0), e.at(-W * s, hi, 0), e.out); }
    facade(kit, A, (-0.5 - d) / 2, -1, 0).panel(-(d - 0.5) / 2, (d - 0.5) / 2, foot, lo, 0);
    kit.material = 'tileOld'; const t = (hi - lo) / (-W - A), y = lo - 0.2 * t + 0.05, z0 = -d - 0.1, z1 = -0.35, T = 0.12; kit.quad(v3(-W, hi + 0.05, z1), v3(A - 0.2, y, z1), v3(A - 0.2, y, z0), v3(-W, hi + 0.05, z0), v3(-t, 1, 0));
    if (detail < 2) { kit.quad(v3(A - 0.2, y - T, z0), v3(A - 0.2, y - T, z1), v3(A - 0.2, y, z1), v3(A - 0.2, y, z0), v3(-1, 0, 0)); for (const [z, s] of [[z0, -1], [z1, 1]] as const) kit.quad(v3(-W, hi + 0.05 - T, z), v3(A - 0.2, y - T, z), v3(A - 0.2, y, z), v3(-W, hi + 0.05, z), v3(0, 0, s)); kit.quad(v3(A - 0.2, y - T, z0), v3(A - 0.2, y - T, z1), v3(A, y - T, z1), v3(A, y - T, z0), DOWN); }
  }
};

/**
 * The ground before São Sebastião as it is today, off the laser of 2024 and the photograph of 2012: an upper terrace beside the porch, beds one lower than the other behind white
 * walls, and between them the stairs: eight high old steps, the first five spreading, a landing, nine steps, a long landing, six that spread to the street. Levels from the door's sill.
 */
export type Level = { ring: readonly P2[]; y: number };
const box = (x0: number, z0: number, x1: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export const SEBASTIAO_STEPS: readonly (Level & { half: number; z: number; old?: boolean })[] = [
  ...[1.36, 1.88, 2.41, 2.93, 3.42, 1.9, 1.9, 1.9].map((half, i) => ({ half, z: 1.3 + 0.6 * i, y: -0.03 - 0.28 * i, old: true })),
  { half: 1.9, z: 7.4, y: -2.27, old: true },
  ...Array.from({ length: 8 }, (_, i) => ({ half: 1.75, z: 7.87 + 0.47 * i, y: -2.49 - 0.22 * i })),
  ...[1.9, 2.29, 2.7, 3.11, 3.55, 3.95].map((half, i) => ({ half, z: 16.4 + 0.45 * i, y: -4.25 - 0.2 * i })),
].map((s) => ({ ...s, ring: box(-s.half, 0, s.half, s.z) }));
/** `walls`: the corners whose side to the next one carries a low white wall, and its height over the bed. */
export const SEBASTIAO_BEDS: readonly (Level & { walls: readonly number[]; high: number; top?: string })[] = [
  { ring: box(-9.2, -8, -3.6, 0), y: -0.8, walls: [], high: 0 }, { ring: box(-9.2, 0, -1.95, 5.2), y: -1.65, walls: [2], high: 0.12 },
  { ring: box(3.6, -8, 10.2, 0), y: -0.3, walls: [], high: 0 }, { ring: box(1.95, 0, 10.2, 5.2), y: -1.5, walls: [2], high: 0.12 },
  { ring: box(-6.2, 5.2, -1.95, 8.8), y: -2.75, walls: [], high: 0 }, { ring: [[-1.95, 8.8], [-1.95, 15.6], [-3.9, 14.8], [-5.93, 8.8]], y: -3.38, walls: [0, 1, 2], high: 0.46 }, { ring: [[-6.2, 5.2], [-6.2, 8], [-9.2, 5.9], [-9.2, 5.2]], y: -3.3, walls: [1], high: 0.35 },
  { ring: box(1.95, 5.2, 6.4, 11), y: -2.72, walls: [2], high: 0.36 }, { ring: [[1.95, 11], [6.4, 11], [6.4, 11.6], [4.6, 14.6], [1.95, 15.6]], y: -3.38, walls: [2, 3, 4], high: 0.46 }, { ring: [[6.4, 5.2], [10.2, 5.2], [10.2, 7.5], [9, 10.9], [6.4, 11]], y: -2.85, walls: [1, 2, 3], high: 0.25 },
];
function sebastiaoStairs(kit: MeshKit, foot: number, detail: number) {
  const last = SEBASTIAO_STEPS.length - 1;
  for (const [i, s] of SEBASTIAO_STEPS.entries()) {
    // from afar a few long treads, very far a plain ramp of the flights
    if (detail === 1 && i % 3 !== 2 && ![8, 17, last].includes(i) || detail === 2 && ![4, 8, 17, last].includes(i)) continue;
    kit.material = s.old ? 'stoneOld' : 'stoneDark'; const y0 = i === last ? foot : s.y - (detail ? 2.2 : 0.75); kit.box(0, s.z / 2, y0, s.y, s.half, s.z / 2, [false, true]);
  }
  for (const [i, { ring, y, walls, high }] of SEBASTIAO_BEDS.entries()) {
    if (detail > 1 && ![1, 3, 5, 8].includes(i)) continue;
    kit.material = 'white'; swept(kit, ring.map(([x, z]): [number, number] => [x, z]), [[0, foot], [0, y]], false);
    kit.material = 'lawn'; kit.fan(ring.map(([x, z]) => v3(x, y, z)), UP);
    if (detail > 1) continue;
    kit.material = 'white';
    // each wall between its side of the bed and the same side 0.2 m in, so that they meet at the corners
    const n = ring.length, turn = Math.sign(ring.reduce((sum, [a, b], i) => { const [c, e] = ring[(i + 1) % n]; return sum + a * e - c * b; }, 0));
    const out = ring.map(([a, b], i): P2 => { const [c, e] = ring[(i + 1) % n], l = Math.hypot(c - a, e - b); return [turn * (e - b) / l, -turn * (c - a) / l]; });
    const inner = ring.map(([a, b], i): P2 => { const p = out[(i + n - 1) % n], q = out[i], k = 0.2 / (1 + p[0] * q[0] + p[1] * q[1]); return [a - (p[0] + q[0]) * k, b - (p[1] + q[1]) * k]; });
    for (const k of walls) {
      const m = (k + 1) % n, [a, b, c, e] = [ring[k], ring[m], inner[m], inner[k]], up = y + high, [nx, nz] = out[k], dir = v3(b[0] - a[0], 0, b[1] - a[1]);
      const face = (p: P2, q: P2, to: ReturnType<typeof v3>) => kit.quad(v3(p[0], y, p[1]), v3(q[0], y, q[1]), v3(q[0], up, q[1]), v3(p[0], up, p[1]), to);
      face(a, b, v3(nx, 0, nz)); face(c, e, v3(-nx, 0, -nz)); face(b, c, dir); face(e, a, dir.clone().negate()); kit.quad(v3(a[0], up, a[1]), v3(b[0], up, b[1]), v3(c[0], up, c[1]), v3(e[0], up, e[1]), UP);
    }
  }
  if (detail < 2) for (const s of [-1, 1]) {
    // the white cheeks of the middle flight: level at the landing, then down with the steps
    const line: P2[] = [[5.2, -1.62], [7.4, -1.74], [11.5, -3.75], [11.9, -3.75]], x0 = s * 1.74, x1 = s * 1.96; kit.material = 'white';
    for (let i = 1; i < line.length; i++) { const [a, b] = [line[i - 1], line[i]]; for (const [x, k] of [[x0, -s], [x1, s]]) kit.quad(v3(x, foot, a[0]), v3(x, foot, b[0]), v3(x, b[1], b[0]), v3(x, a[1], a[0]), v3(k, 0, 0)); kit.quad(v3(x0, a[1], a[0]), v3(x1, a[1], a[0]), v3(x1, b[1], b[0]), v3(x0, b[1], b[0]), v3(0, 1, 0)); }
    const [z, y] = line[line.length - 1]; kit.quad(v3(x0, foot, z), v3(x1, foot, z), v3(x1, y, z), v3(x0, y, z), v3(0, 0, 1)); kit.quad(v3(x0, foot, 5.2), v3(x1, foot, 5.2), v3(x1, -1.62, 5.2), v3(x0, -1.62, 5.2), v3(0, 0, -1));
  }
}

/**
 * São Sebastião in Olivais: a closed porch under a roof of three slopes with a wide round arch, behind it the higher gable of the nave with a cross, a bell in an arch on its left.
 * look: glass, the iron and glass door of today with its curtains and gilt cross; stair, the terraces and flights before it; rooms, the later rooms at the back, all as they are today.
 * Before that all but the nave, the porch and the chancel is unknown.
 */
const sebastiaoChapel: Builder = (kit, it, ground, detail) => {
  const [w, , h] = it.size, W = w / 2, look = it.look ?? {}, near = detail === 0, P = -3.4, N = -15.6, C = -21.4, low = 3.7, eaves = h - 1.5;
  const foot = under(ground, [look.stair ? -9.2 : -W, look.rooms ? -26 : C, look.stair ? 10.2 : W, look.stair ? 18.7 : 1]), f = facade(kit, 0, 0, 0, 1), way = hole(0, 2.36, 0, 2.93);
  const walls = (b: Box, y: number, skip = '') => { kit.material = 'white'; for (const [s, k] of [[-1, 'l'], [1, 'r']] as const) if (!skip.includes(k)) facade(kit, s < 0 ? b[0] : b[2], (b[1] + b[3]) / 2, s, 0).panel(-(b[3] - b[1]) / 2, (b[3] - b[1]) / 2, foot, y, 0); if (!skip.includes('b')) facade(kit, (b[0] + b[2]) / 2, b[1], 0, -1).panel(-(b[2] - b[0]) / 2, (b[2] - b[0]) / 2, foot, y, 0); };
  kit.material = 'white';
  if (near) f.wall(-W, W, foot, low, [way], 14, { depth: 0.4, reveal: 'white', back: look.glass ? 'blue' : 'door' }); else pierced(f, -W, W, foot, low, [[way]], detail, { back: look.glass ? 'blue' : 'door' });
  if (look.glass && near) {
    // curtains behind the panes: the frame, the double door, the gilt cross on it
    const bar = (u0: number, u1: number, y0: number, y1: number, d = -0.33) => f.block(u0, u1, y0, y1, -0.39, d), crown = (u: number) => way.spring + Math.sqrt(way.half ** 2 - u * u) - 0.01;
    kit.material = 'iron'; for (const u of [-1.15, -0.87, -0.58, -0.29, 0, 0.29, 0.58, 0.87, 1.15]) { const t = [0.58, 0, 1.15].includes(Math.abs(u)) ? 0.028 : 0.01; bar(u - t, u + t, 0, crown(Math.min(way.half, Math.abs(u) + t))); }
    for (const [u0, u1, y] of [[-1.15, -0.58, 0.77], [0.58, 1.15, 0.77], [-1.15, -0.58, 1.88], [0.58, 1.15, 1.88], [-0.58, 0.58, 1.33]]) bar(u0, u1, y - 0.015, y + 0.015);
    kit.material = 'gold'; bar(-0.035, 0.035, 1.35, 2.86, -0.3); bar(-0.53, 0.53, 2.28, 2.35, -0.3); bar(-0.15, 0.15, 1.3, 1.46, -0.3);
  }
  walls([-W, P, W, 0], low, 'b'); walls([-W, N, W, P], eaves);
  // the porch's roof leans on the nave: three slopes that all but meet, white under the eaves
  const o = 0.16, y = low + 0.02, top = h - 0.6, a = v3(-W - o, y, o), b = v3(W + o, y, o), c = v3(W + o, y, P), e = v3(-W - o, y, P), t0 = v3(-0.5, top, P), t1 = v3(0.5, top, P);
  kit.material = 'tile'; kit.quad(a, b, t1, t0, v3(0, 1, 0.5)); kit.tri(b, c, t1, v3(0.6, 1, 0)); kit.tri(a, e, t0, v3(-0.6, 1, 0));
  if (detail < 2) {
    const T = 0.1, down = (p: typeof a) => v3(p.x, p.y - T, p.z); for (const [p, q, n] of [[a, b, v3(0, 0, 1)], [b, c, v3(1, 0, 0)], [e, a, v3(-1, 0, 0)]] as const) kit.quad(down(p), down(q), q, p, n);
    kit.material = 'white'; for (const s of [[-W - o, 0, W + o, o], [-W - o, P, -W, 0], [W, P, W + o, 0]] as Box[]) flat(kit, s, y - T, DOWN);
  }
  if (near) { kit.material = 'tilePale'; for (const [p, q] of [[a, t0], [b, t1]]) kit.beam(p.clone().setY(p.y + 0.03), q.clone().setY(q.y + 0.03), 0.2, 0.1, UP, [true, false]); }
  kit.material = 'white'; const g = facade(kit, 0, P, 0, 1); g.panel(-W, W, low - 0.2, eaves, 0);
  tiled(kit, [-W, N, W, P], eaves, h, 'z', detail, { wall: 'white', tile: 'tile', over: 0.25 });
  walls([-2.5, C, 2.5, N], eaves - 0.6); tiled(kit, [-2.5, C, 2.5, N + 0.05], eaves - 0.6, h - 0.8, 'z', detail, { wall: 'white', tile: 'tile', over: 0.2 });
  if (detail < 2) {
    kit.material = 'stoneDark'; kit.box(0, P - 0.12, h - 0.02, h + 0.2, 0.13, 0.13); latin(kit, 0, P - 0.12, h + 0.2, 0.78, detail, 0);
    // the bell in a round arch of stone between white shoulders, over the left slope of the nave
    const x = -2.43, y0 = eaves - 0.1, spring = h - 0.52, R = 0.57, r = 0.3, S = h - 0.25, zs: P2 = [P - 0.4, P + 0.03], n = near ? 10 : 4, m = Math.sqrt(R * R - (S - spring) ** 2);
    const crown = Array.from({ length: n + 1 }, (_, i): P2 => { const u = -m + 2 * m * i / n; return [x + u, spring + Math.sqrt(R * R - u * u)]; });
    kit.material = 'stoneOld'; bellWall(kit, zs, y0, crown, [{ u: x, half: r, spring }], n, 'stoneOld', false);
    kit.material = 'white'; for (const s of [-1, 1]) { const p: P2[] = [[x + s * m, S], [x + s * 0.76, S]], q: P2[] = [[x + s * 0.76, S - 0.12], [x + s * 0.62, S - 0.4], [x + s * 0.62, S - 0.42]]; if (s < 0) { bellWall(kit, zs, S - 0.12, [p[1], p[0]], [], n, 'white'); bellWall(kit, zs, y0, [q[1], [x - m, S - 0.12]], [], n, 'white'); } else { bellWall(kit, zs, S - 0.12, p, [], n, 'white'); bellWall(kit, zs, y0, [[x + m, S - 0.12], q[1]], [], n, 'white'); } kit.quad(v3(x + s * 0.62, S - 0.12, zs[0]), v3(x + s * 0.76, S - 0.12, zs[0]), v3(x + s * 0.76, S - 0.12, zs[1]), v3(x + s * 0.62, S - 0.12, zs[1]), DOWN); }
    kit.material = 'iron'; latin(kit, x, P - 0.185, spring + R, 0.42, detail, 0);
    if (near) { kit.material = 'timberDark'; kit.box(x, P - 0.185, spring - 0.32, spring - 0.18, r, 0.06, [true, true]); bell(kit, x, P - 0.185, spring - 0.66, 0.17); }
  }
  if (look.rooms) {
    // irregular rooms of the 20th century on both sides of the chancel, one storey under low roofs
    for (const b of [[2.5, -24.3, 6.1, N], [-5.6, -26, -2.5, N], [-2.5, -26, 2.5, C], [-9.6, -26.2, -5.6, -23.8]] as Box[]) { walls(b, 3, ''); kit.material = 'white'; facade(kit, (b[0] + b[2]) / 2, b[3], 0, 1).panel(-(b[2] - b[0]) / 2, (b[2] - b[0]) / 2, foot, 3, 0); tiled(kit, b, 3, 3.9, b[3] - b[1] > b[2] - b[0] ? 'z' : 'x', detail, { wall: 'white', tile: 'tile', over: 0.2 }); }
  }
  if (look.stair) sebastiaoStairs(kit, foot, detail); else flight(f, 0, 1.5, 0.05, ground, detail, { landing: 0.5 });
};

/**
 * São Romão, the round chapel of a farm: a drum under a cone of tiles, its door in a stone frame under a small gable, over it an oval window lying on its side.
 * Its middle, the cone and the eaves are off the laser of 2024, the front off the photograph of 2017. u runs along the wall from the middle of the door.
 * look: house, the farm house at its back, whose shape is a guess; ruin, what is left of that house on the left. (The shed on the right is a house of the town.)
 */
const romaoChapel: Builder = (kit, it, ground, detail) => {
  const [w, , h] = it.size, R = w / 2, look = it.look ?? {}, near = detail === 0, eaves = h - 1.85, over = 0.2, deep = 0.32;
  const foot = under(ground, [-R, -w, R, 0.6]), P = (u: number, y: number, r = R) => v3(r * Math.sin(u / R), y, r * Math.cos(u / R) - R), N = (u: number) => v3(Math.sin(u / R), 0, Math.cos(u / R));
  type Line = (u: number) => number; const even: (y: number) => Line = (y) => () => y;
  /** A piece of stone bent to the wall, from radius r0 out to r1, between two lines over the points us. */
  const slab = (us: readonly number[], lo: Line, hi: Line, r0: number, r1: number) => {
    for (let i = 1; i < us.length; i++) {
      const a = us[i - 1], b = us[i], n = N((a + b) / 2); kit.quad(P(a, lo(a), r1), P(b, lo(b), r1), P(b, hi(b), r1), P(a, hi(a), r1), n);
      if (near) for (const [y, up] of [[lo, DOWN], [hi, UP]] as const) kit.quad(P(a, y(a), r0), P(b, y(b), r0), P(b, y(b), r1), P(a, y(a), r1), up);
    }
    if (detail < 2) for (const [u, k] of [[us[0], -1], [us[us.length - 1], 1]] as const) kit.quad(P(u, lo(u), r0), P(u, lo(u), r1), P(u, hi(u), r1), P(u, hi(u), r0), v3(k * Math.cos(u / R), 0, -k * Math.sin(u / R)));
  };
  const span = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n), n = near ? 10 : 4;
  const D = 0.64, spring = 2.19, crown: Line = (u) => spring + 0.17 * (1 - (u / D) ** 2), Y = 3.6, A = 0.3, B = 0.19, oval = (a: number, b: number, s: number): Line => (u) => Y + s * b * Math.sqrt(Math.max(0, 1 - (u / a) ** 2));
  const door = span(-D, D, n), eye = Array.from({ length: n + 1 }, (_, i) => -A * Math.cos(Math.PI * i / n)), half = Math.PI * R;
  const us = detail === 2 ? span(-half, half, 12) : [...new Set([...span(-half, -D, near ? 20 : 9), ...door, ...eye, ...span(D, half, near ? 20 : 9)].map((u) => +u.toFixed(5)))].sort((a, b) => a - b);
  // the drum, its door and window cut through it
  for (let i = 1; i < us.length; i++) {
    const a = us[i - 1], b = us[i], m = (a + b) / 2, cuts: [Line, Line][] = detail === 2 ? [] : [...(Math.abs(m) < D ? [[even(0), crown]] : []), ...(Math.abs(m) < A ? [[oval(A, B, -1), oval(A, B, 1)]] : [])] as [Line, Line][];
    let low = even(foot); kit.material = 'white';
    for (const [lo, hi] of [...cuts, [even(eaves), even(eaves)] as [Line, Line]]) { kit.quad(P(a, low(a)), P(b, low(b)), P(b, lo(b)), P(a, lo(a)), N(m)); low = hi; }
    for (const [k, [lo, hi]] of cuts.entries()) {
      kit.material = 'stone'; for (const [y, up] of [[lo, UP], [hi, DOWN]] as const) { const r1 = R + (k ? 0.05 : 0.06); kit.quad(P(a, y(a), R - deep), P(b, y(b), R - deep), P(b, y(b), r1), P(a, y(a), r1), up); }
      kit.material = k ? 'dark' : 'wine'; kit.quad(P(a, lo(a), R - deep), P(b, lo(b), R - deep), P(b, hi(b), R - deep), P(a, hi(a), R - deep), N(m));
    }
  }
  if (detail === 2) { kit.material = 'wine'; slab([-D, 0, D], even(0), even(2.25), R, R + 0.03); }
  else {
    kit.material = 'stone'; for (const s of [-1, 1]) kit.quad(P(s * D, 0, R - deep), P(s * D, 0, R + 0.06), P(s * D, spring, R + 0.06), P(s * D, spring, R - deep), v3(-s, 0, 0));
    // the frame, its head swelling over the arch, with a keystone and small ears; above a strip of wall the cornice; the small gable, its field a little back; the ring of the window
    const F = D + 0.25, G = 1.03, head = 2.72, peak = 3.27, rake: Line = (u) => head + 0.1 + (peak - head - 0.1) * (1 - Math.abs(u) / G), r1 = R + 0.06;
    const top: Line = (u) => 2.445 + 0.15 * Math.max(0, 1 - (u / D) ** 2);
    for (const s of [-1, 1]) slab(s < 0 ? [-F, -D] : [D, F], even(0), top, R, r1); slab(door, crown, top, R, r1); slab([-0.085, 0, 0.085], even(2.27), even(2.61), R, R + 0.12);
    if (near) { slab([-F - 0.04, -D, ...door.slice(1, -1), D, F + 0.04], (u) => top(u) - 0.05, top, R, R + 0.1); for (const s of [-1, 1]) slab(s < 0 ? [-F - 0.04, -F] : [F, F + 0.04], even(1.96), even(2.4), R, r1); }
    slab(span(-G, G, near ? 8 : 4), even(head), even(head + 0.1), R, R + 0.2); slab([-G, -G / 2, 0, G / 2, G], even(head + 0.1), rake, R, r1);
    if (near) for (const s of [-1, 1]) slab(s < 0 ? [-G - 0.04, -G / 2, 0] : [0, G / 2, G + 0.04], (u) => rake(u) - 0.02, (u) => rake(u) + 0.08, R, R + 0.18);
    const [a, b] = [A + 0.13, B + 0.13], ring = Array.from({ length: n + 1 }, (_, i) => -a * Math.cos(Math.PI * i / n)), hollow = (s: number): Line => (u) => Math.abs(u) < A ? oval(A, B, s)(u) : Y, all = [...new Set([...ring, -A, A, ...eye].map((u) => +u.toFixed(5)))].sort((x, y) => x - y);
    slab(all, oval(a, b, -1), hollow(-1), R, R + 0.05); slab(all, hollow(1), oval(a, b, 1), R, R + 0.05);
    slab([-F, 0, F], even(-0.14), even(0), R - deep, R + 0.12);
    // two leaves of three panels each; today a plain board on the left and a small one under the eaves
    if (near) {
      kit.material = 'dark'; slab([-0.012, 0.012], even(0.02), even(2.33), R - deep, R - deep + 0.012); kit.material = 'wine';
      for (const s of [-1, 1]) for (const [y0, y1] of [[0.12, 0.72], [0.84, 1.42], [1.54, 2.02]]) slab(span(s * 0.33 - 0.2, s * 0.33 + 0.2, 1), even(y0), even(y1), R - deep, R - deep + 0.035);
      if (!look.house) { kit.material = 'limeGrey'; slab(span(-1.7, -1, 2), even(1.15), even(1.85), R, R + 0.03); slab(span(-1.56, -1.14, 2), even(3.55), even(3.85), R, R + 0.03); }
    }
  }
  // the cone: its tiles a hand thick, white under the eaves; a ball of stone and an iron cross
  const k = near ? 36 : detail ? 20 : 12, E = R + over, at = (i: number, r: number, y: number) => { const t = 2 * Math.PI * i / k; return v3(r * Math.sin(t), y, r * Math.cos(t) - R); };
  for (let i = 0; i < k; i++) {
    const t = 2 * Math.PI * (i + 0.5) / k, out = v3(Math.sin(t), 0, Math.cos(t)); kit.material = 'tileOld';
    kit.tri(at(i, E, eaves), at(i + 1, E, eaves), v3(0, h, -R), v3(out.x * 0.6, 1, out.z * 0.6)); if (detail < 2) kit.quad(at(i, E, eaves - 0.1), at(i + 1, E, eaves - 0.1), at(i + 1, E, eaves), at(i, E, eaves), out);
    kit.material = 'white'; kit.quad(at(i, R - 0.02, eaves - 0.1), at(i + 1, R - 0.02, eaves - 0.1), at(i + 1, E, eaves - 0.1), at(i, E, eaves - 0.1), DOWN);
    if (near) { kit.material = 'tilePale'; kit.beam(at(i, E, eaves + 0.02), at(i, 0.3, h - 0.16), 0.07, 0.04, UP, [true, false]); }
  }
  if (detail < 2) {
    kit.material = 'stone'; turned(kit, 0, -R, [[0.2, h - 0.12], [0.16, h + 0.06], [0.09, h + 0.12], [0.17, h + 0.27], [0.12, h + 0.4], [0.02, h + 0.45]], near ? 10 : 6);
    kit.material = 'iron'; latin(kit, 0, -R, h + 0.43, 1, detail, 0);
  }
  // the altar's arch joins it to the farm house behind
  kit.material = 'plaster'; swept(kit, rect(-1.4, look.house ? -6.35 : -6.2, 1.4, -5.3), [[0, foot], [0, 3.1]]);
  if (look.house) wing(kit, [-7, -13, 8.6, -6.3], 3.7, 5.4, ground, detail, { wall: 'white', tile: 'tileOld', rows: [[1.7, 2.9, 0.45]] });
  if (look.ruin && detail < 2) {
    // a rough wall with a doorway, broken off at the top, and the beginning of the one that ran back from it
    const wall = (us: readonly P2[], lo: number) => { kit.material = 'rough'; for (let i = 1; i < us.length; i++) { const [a, b] = [us[i - 1], us[i]]; for (const [z, s] of [[-7.2, 1], [-7.7, -1]] as const) kit.quad(v3(a[0], lo, z), v3(b[0], lo, z), v3(b[0], b[1], z), v3(a[0], a[1], z), v3(0, 0, s)); kit.quad(v3(a[0], a[1], -7.2), v3(b[0], b[1], -7.2), v3(b[0], b[1], -7.7), v3(a[0], a[1], -7.7), UP); } };
    const base = under(ground, [-7, -11, 1.6, -7]), end = (x: number, lo: number, hi: number, s: number) => kit.quad(v3(x, lo, -7.7), v3(x, lo, -7.2), v3(x, hi, -7.2), v3(x, hi, -7.7), v3(s, 0, 0));
    wall([[-6.9, 2.9], [-6.2, 3.35], [-5, 3.4], [-4.3, 3.5]], base); wall([[-4.3, 3.5], [-3.2, 3.55]], 2.75); wall([[-3.2, 3.55], [-2, 3.5], [0, 3.3], [1.6, 3.4]], base); wall([[-4.3, 1], [-3.2, 1]], base);
    end(-6.9, base, 2.9, -1); end(1.6, base, 3.4, 1); end(-4.3, 1, 2.75, 1); end(-3.2, 1, 2.75, -1); flat(kit, [-4.3, -7.7, -3.2, -7.2], 2.75, DOWN);
    swept(kit, rect(-6.9, -9.4, -6.4, -7.65), [[0, base], [0, 2.7]]); swept(kit, rect(-6.9, -10.9, -6.4, -9.4), [[0, base], [0, 1.9]]);
    if (near) { kit.material = 'timberWorn'; kit.box(-3.75, -7.45, 1, 1.85, 0.54, 0.03); }
  }
};

export const SUBURB_CHAPELS: Record<string, Builder> = { combaChapel, sebastiaoChapel, romaoChapel };
