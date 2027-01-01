import { ShapeUtils, Vector2 } from 'three';
import { swept, turned } from '../../../src/world3d/landmarks/parts.ts';
import { v3, type MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../build.ts';
import { mould } from './bronze.ts';
import { lakeDolphin } from './lakeDolphinCast.ts';

/**
 * The fountain on the island of the round lake, and the four beds and runnels at its foot (ticket 1290, dossiers/sereia-lake-fountain.md).
 *   KNOWN: the post with its scrolls, the slab, the four dolphins tail up, the urn and the beds: photographs of 24 August 1974 and of 2014, sizes by the island, 6.2 m across.
 *   The urn is whole in 1974 and broken in Craveiro 2011 and the photograph of 2014. Sheet 11 of the plan of 1934 has the bare island.
 *   GUESS: the year it was set there, 1940, and the year the urn broke, 1990; its turn, by the axis of the garden; the quarter turned from both cameras is like the rest.
 */
export const FOUNTAIN = { from: 1940, broken: 1990, turn: 3.5 * Math.PI / 180, slab: 1.385, die: 2.18, top: 2.475, urn: 3.16 } as const;
type Frame = (x: number, y: number, z: number) => ReturnType<typeof v3>;
type Pair = [number, number];

/** A round of masonry on a square plan: [out of the axis, height]; its under side is closed. */
function square(kit: MeshKit, hx: number, hz: number, profile: Pair[], a: number) {
  const c = Math.cos(a), s = Math.sin(a), r = ([x, z]: Pair): Pair => [x * c - z * s, x * s + z * c];
  const plan: Pair[] = [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]].map((p) => r(p as Pair)), [o, y] = profile[0];
  swept(kit, plan, profile);
  kit.fan([[-hx - o, -hz - o], [hx + o, -hz - o], [hx + o, hz + o], [-hx - o, hz + o]].map((p) => { const [x, z] = r(p as Pair); return v3(x, y, z); }), v3(0, -1, 0));
}
/** A cross with a square in its middle: what the plinth, the slab and its mouldings are cut to. */
function crossed(kit: MeshKit, core: number, arm: number, reach: number, profile: Pair[], a: number) {
  square(kit, core, core, profile, a);
  const up = profile.map(([o, y]): Pair => [o, y + 0.004]);
  square(kit, reach, arm, up, a); square(kit, arm, reach, up.map(([o, y]): Pair => [o, y + 0.002]), a);
}

/** The bracket under each dolphin: a pilaster that rolls out into a scroll. [out of the axis, height] */
const SCROLL: Pair[] = [[0.2, 1.2], [0.6, 1.2], [0.642, 1.15], [0.657, 1.08], [0.645, 1], [0.6, 0.925], [0.535, 0.875], [0.465, 0.845], [0.4, 0.8], [0.35, 0.72], [0.322, 0.6], [0.305, 0.42], [0.315, 0.32], [0.345, 0.27], [0.2, 0.27]];
const PLAIN: Pair[] = [[0.2, 1.2], [0.61, 1.2], [0.657, 1.08], [0.6, 0.91], [0.4, 0.8], [0.315, 0.55], [0.33, 0.27], [0.2, 0.27]];
function bracket(kit: MeshKit, at: Frame, detail: Detail) {
  const path = detail ? PLAIN : SCROLL, w = 0.155, tris = ShapeUtils.triangulateShape(path.map(([r, y]) => new Vector2(r, y)), []), o = at(0, 0, 0), dir = (x: number, y: number, z: number) => at(x, y, z).sub(o);
  for (const s of [-1, 1]) for (const t of tris) { const [a, b, c] = t.map((i) => at(s * w, path[i][1], path[i][0])); kit.tri(a, b, c, dir(s, 0, 0)); }
  for (let i = 0; i + 1 < path.length - 1; i++) { const [[r0, y0], [r1, y1]] = [path[i], path[i + 1]]; kit.quad(at(-w, y0, r0), at(w, y0, r0), at(w, y1, r1), at(-w, y1, r1), dir(0, r1 - r0, y0 - y1)); }
  if (detail) return;
  // the scroll itself on both cheeks, a leaf under the slab and the two reeds down its face
  for (const s of [-1, 1]) {
    volute(kit, at, s, w, 1.045, 0.5, 0.15, 0.04, 26);
    for (let i = 3; i < 8; i++) kit.beam(at(s * 0.06, SCROLL[i][1], SCROLL[i][0]), at(s * 0.06, SCROLL[i + 1][1], SCROLL[i + 1][0]), 0.05, 0.03, dir(0, 0.3, 1));
  }
  // (the leaf: seven broad lobes that lap over each other and spread from the middle, under a roll)
  for (let i = -3; i <= 3; i++) {
    const u = i * 0.033, t = i * 0.3, k = 1 - Math.abs(i) * 0.05, lift = 0.655 - Math.abs(i) * 0.003, e = [[-0.018, 0.004], [-0.03, -0.035], [-0.02, -0.066], [0, -0.078], [0.02, -0.066], [0.03, -0.035], [0.018, 0.004]].map(([x, h]) => at(u + (x * Math.cos(t) - h * Math.sin(t)) * k, 1.2 + (x * Math.sin(t) + h * Math.cos(t)) * k, lift)), m = at(u + 0.036 * Math.sin(t), 1.2 - 0.036 * Math.cos(t), lift + 0.042);
    for (let j = 0; j < 6; j++) kit.tri(e[j], e[j + 1], m, e[j].clone().add(e[j + 1]).multiplyScalar(0.5).sub(at(u + 0.03 * Math.sin(t), 1.17, 0.61)));
  }
  kit.beam(at(-0.125, 1.198, 0.668), at(0.125, 1.198, 0.668), 0.026, 0.04, dir(0, 0, 1));
}
/** A scroll cut deep in a cheek `s * w` from the middle: a flat band that winds in to a round eye; its middle, its reach, how far the band stands out. */
function volute(kit: MeshKit, at: Frame, s: number, w: number, y: number, d: number, R: number, out: number, n: number) {
  const o = at(0, 0, 0), dir = (x: number, h: number, z: number) => at(x, h, z).sub(o), e = s * (w + out), b = s * (w - 0.002);
  const p = (i: number, k: number, x: number) => { const a = 1.9 - i / n * 11.5, r = R * (1 - i / n * 0.78) * k; return at(x, y + Math.sin(a) * r, d + Math.cos(a) * r); };
  for (let i = 0; i < n; i++) {
    const a = 1.9 - (i + 0.5) / n * 11.5, way = (m: number) => dir(0, Math.sin(a) * m, Math.cos(a) * m), q = 0.66;
    kit.quad(p(i, 1, e), p(i + 1, 1, e), p(i + 1, q, e), p(i, q, e), dir(s, 0, 0)); kit.quad(p(i, 1, b), p(i + 1, 1, b), p(i + 1, 1, e), p(i, 1, e), way(1)); kit.quad(p(i, q, b), p(i + 1, q, b), p(i + 1, q, e), p(i, q, e), way(-1));
  }
  const m = 8, r = R * 0.2, eye = (i: number, k: number, x: number) => { const a = i / m * Math.PI * 2; return at(x, y + Math.sin(a) * r * k, d + Math.cos(a) * r * k); }, tip = at(s * (w + out * 1.3), y, d);
  for (let i = 0; i < m; i++) { const a = (i + 0.5) / m * Math.PI * 2; kit.quad(eye(i, 1, b), eye(i + 1, 1, b), eye(i + 1, 0.8, e), eye(i, 0.8, e), dir(0, Math.sin(a), Math.cos(a))); kit.tri(eye(i, 0.8, e), eye(i + 1, 0.8, e), tip, dir(s, 0, 0)); }
}
/** The ribs at the corners of the head: each comes down hollow from the cornice and rolls outwards. [out along the diagonal, height] */
const RIB: Pair[] = [[0.1, 2.415], [0.222, 2.415], [0.206, 2.375], [0.208, 2.335], [0.228, 2.308], [0.262, 2.308], [0.3, 2.296], [0.325, 2.266], [0.328, 2.23], [0.31, 2.198], [0.275, 2.18], [0.1, 2.18]];
function rib(kit: MeshKit, at: Frame, detail: Detail) {
  const path = detail ? RIB.filter((_, i) => i !== 2 && i !== 4 && i !== 6 && i !== 8) : RIB, w = 0.066, tris = ShapeUtils.triangulateShape(path.map(([r, y]) => new Vector2(r, y)), []), o = at(0, 0, 0), dir = (x: number, y: number, z: number) => at(x, y, z).sub(o);
  for (const s of [-1, 1]) for (const t of tris) { const [a, b, c] = t.map((i) => at(s * w, path[i][1], path[i][0])); kit.tri(a, b, c, dir(s, 0, 0)); }
  for (let i = 1; i + 2 < path.length; i++) { const [[r0, y0], [r1, y1]] = [path[i], path[i + 1]]; kit.quad(at(-w, y0, r0), at(w, y0, r0), at(w, y1, r1), at(-w, y1, r1), dir(0, r1 - r0, y0 - y1)); }
  if (!detail) for (const s of [-1, 1]) volute(kit, at, s, w, 2.244, 0.264, 0.06, 0.014, 18);
}

const moulds: ReturnType<typeof mould>[] = [];
function dolphin(kit: MeshKit, at: Frame, detail: Detail) {
  if (detail < 2) {
    // the dark of the gape, and the pipe in it
    const o = at(0, 0, 0), n = 10, e = (i: number): Pair => { const t = i / n * Math.PI * 2; return [Math.cos(t) * (0.052 - 0.022 * Math.sin(t)), 1.5 + Math.sin(t) * 0.066]; }, out = at(0, 0, 1).sub(o); kit.material = 'timberDark';
    for (let i = 0; i < n; i++) { const [[x, y], [u, v]] = [e(i), e(i + 1)]; kit.tri(at(0, 1.5, 0.845), at(x * 1.5, y, 0.845), at(u * 1.5, v, 0.845), out); }
    kit.material = 'lead'; for (let i = 0; i < 6; i++) { const [p, q] = [i, i + 1].map((t): Pair => [Math.cos(t * Math.PI / 3) * 0.017, 1.478 + Math.sin(t * Math.PI / 3) * 0.017]); kit.quad(at(p[0], p[1], 0.84), at(q[0], q[1], 0.84), at(q[0], q[1], 0.925), at(p[0], p[1], 0.925), at(p[0] + q[0], p[1] + q[1] - 2.956, 0).sub(o)); }
    kit.material = 'stoneOld';
  }
  const { vertices, indices } = moulds[detail] ??= mould(lakeDolphin[detail]), p = vertices.map((v) => at(v.x, v.y, v.z));
  if (detail === 0) kit.smoothSurface(p, indices); else for (let i = 0; i < indices.length; i += 3) kit.tri(p[indices[i]], p[indices[i + 1]], p[indices[i + 2]]);
}

/** One of the four beds between the runnels: a low wall about a little mound. */
function bed(kit: MeshKit, at: Frame, R: number, y: number, detail: Detail) {
  const gap = 0.58, n = [9, 5, 3][detail], ring = (d: number): Pair[] => {
    const r = R - d, g = gap + d, b0 = Math.asin(g / r), inner = 1.05 + d * 1.2;
    return [[inner, g], ...Array.from({ length: n + 1 }, (_, i): Pair => { const a = b0 + (Math.PI / 2 - 2 * b0) * i / n; return [Math.cos(a) * r, Math.sin(a) * r]; }), [g, inner]];
  };
  const out = ring(0), mid = ring(0.24), top = y + 0.13, up = v3(0, 1, 0), middle = at(1.5, top + 0.1, 1.5);
  kit.material = 'stone';
  out.forEach((p, i) => { const j = (i + 1) % out.length, q = out[j], P = at(p[0], 0, p[1]), Q = at(q[0], 0, q[1]), side = v3(P.z - Q.z, 0, Q.x - P.x); if (side.dot(P.clone().add(Q).multiplyScalar(0.5).sub(at(1.5, 0, 1.5))) < 0) side.negate();
    kit.quad(at(p[0], y - 0.6, p[1]), at(q[0], y - 0.6, q[1]), at(q[0], top, q[1]), at(p[0], top, p[1]), side);
    kit.quad(at(p[0], top, p[1]), at(q[0], top, q[1]), at(mid[j][0], top, mid[j][1]), at(mid[i][0], top, mid[i][1]), up); });
  kit.material = 'lawn'; mid.forEach((p, i) => { const q = mid[(i + 1) % mid.length]; kit.tri(at(p[0], top - 0.005, p[1]), at(q[0], top - 0.005, q[1]), middle, up); });
}

/** The island with its fountain; `water` is the height of the lake in the frame of the monument. */
export function lakeFountain(kit: MeshKit, z: number, R: number, water: number, detail: Detail, year: number) {
  const y = water + 0.11, a = FOUNTAIN.turn, foot = y + 0.02;
  kit.material = 'stone'; turned(kit, 0, z, [[R - 0.04, water - 0.3], [R - 0.04, y]], [24, 12, 12][detail]);
  const turn = (q: number, base: number): Frame => { const t = a + q * Math.PI / 2, c = Math.cos(t), s = Math.sin(t); return (x, h, d) => v3(c * x - s * d, base + h, z + c * d + s * x); };
  for (let q = 0; q < 4; q++) bed(kit, turn(q, 0), R, y, detail);
  // all of the post is made about its own axis and then set in the lake
  const k = kitAt(kit, z, foot);
  kit.material = 'stone';
  crossed(k, 0.3, 0.185, 0.385, detail ? [[0.015, -0.3], [0.015, 0.2], [-0.05, 0.27]] : [[0.015, -0.3], [0.015, 0.18], [0.02, 0.2], [0.005, 0.225], [-0.03, 0.245], [-0.05, 0.275]], a);
  square(k, 0.27, 0.27, [[0, 0.2], [0, 1.2]], a);
  for (let q = 0; q < 4; q++) bracket(kit, turn(q, foot), detail);
  crossed(k, 0.56, 0.27, 0.77, detail ? [[-0.1, 1.18], [-0.02, 1.27], [0.02, 1.385]] : [[-0.12, 1.18], [-0.1, 1.215], [-0.04, 1.25], [-0.01, 1.262], [-0.01, 1.325], [0.02, 1.345], [0.02, 1.38]], a);
  square(k, 0.3, 0.3, detail ? [[0.07, 1.38], [0.07, 1.48], [0, 1.55], [0, 2.07], [0.05, 2.11], [0.05, 2.18]] : [[0.07, 1.38], [0.07, 1.47], [0.055, 1.5], [0.015, 1.53], [0, 1.555], [0, 2.065], [0.015, 2.08], [0.035, 2.12], [0.05, 2.13], [0.05, 2.18]], a);
  if (!detail) for (let q = 0; q < 4; q++) { const at = turn(q, foot), n = at(0, 0, 1).sub(at(0, 0, 0)), s = at(1, 0, 0).sub(at(0, 0, 0));
    for (const u of [-0.255, 0.255]) { const [l, r, d] = [u - 0.045, u + 0.045, 0.318]; kit.quad(at(l, 1.55, d), at(r, 1.55, d), at(r, 2.07, d), at(l, 2.07, d), n); for (const [e, m] of [[l, -1], [r, 1]]) kit.quad(at(e, 1.55, 0.3), at(e, 1.55, d), at(e, 2.07, d), at(e, 2.07, 0.3), s.clone().multiplyScalar(m)); } }
  // the head over the die: four hollow faces under a hanging curve, and at each corner a rib that rolls out into a scroll
  square(k, 0.16, 0.16, detail ? [[0.07, 2.18], [0, 2.33], [0, 2.41], [0.025, 2.415], [0.025, 2.475]] : [[0.075, 2.18], [0.07, 2.2], [0.032, 2.245], [0.008, 2.3], [-0.004, 2.36], [-0.004, 2.41], [0.014, 2.412], [0.025, 2.43], [0.025, 2.475]], a);
  for (let q = 0; q < 4; q++) {
    const corner = turn(q + 0.5, foot), face = turn(q, foot), out = face(0, 0, 1).sub(face(0, 0, 0)); rib(kit, corner, detail); if (detail) continue;
    const arch = (i: number) => { const u = -0.105 + i * 0.035; return [u, 2.342 + 0.03 * (u / 0.105) ** 2] as const; };
    for (let i = 0; i < 6; i++) { const [[u, h], [v, g]] = [arch(i), arch(i + 1)]; kit.quad(face(u, h, 0.178), face(v, g, 0.178), face(v, 2.412, 0.178), face(u, 2.412, 0.178), out); kit.quad(face(u, h, 0.178), face(v, g, 0.178), face(v, g, 0.15), face(u, h, 0.15), face(0, -1, 0).sub(face(0, 0, 0))); }
  }
  const n = [14, 8, 6][detail];
  if (year < FOUNTAIN.broken) turned(kit, 0, z, ([[0.15, 2.47], [0.15, 2.5], [0.1, 2.54], [0.085, 2.62], [0.095, 2.71], [0.165, 2.78], [0.19, 2.85], [0.207, 2.86], [0.207, 2.885], [0.15, 2.925], [0.06, 2.985], [0.03, 3.03], [0.062, 3.07], [0.058, 3.095], [0, 3.16]] as Pair[]).filter((_, i) => !detail || i % 2 === 0).map(([r, h]): Pair => [r, foot + h]), n);
  else {
    // what is left of the urn: its foot and a shard leaning on it
    square(k, 0.15, 0.15, [[0, 2.47], [0, 2.515]], a); kit.material = 'limeSand'; const b: Pair[] = [[-0.14, -0.1], [0.05, -0.13], [0.14, -0.03], [0.1, 0.1], [-0.07, 0.12]], up = [0.03, 0.1, 0.085, 0.115, 0.04];
    const low = b.map(([x, d]) => v3(x, foot + 2.51, z + d)), high = b.map(([x, d], i) => v3(x * 0.74 + 0.01, foot + 2.515 + up[i], z + d * 0.74)), top = v3(0.02, foot + 2.62, z);
    b.forEach((p, i) => { const j = (i + 1) % b.length; kit.quad(low[i], low[j], high[j], high[i], v3(p[0] + b[j][0], 0, p[1] + b[j][1])); kit.tri(high[i], high[j], top, v3(0, 1, 0)); });
  }
  kit.material = 'stoneOld'; for (let q = 0; q < 4; q++) dolphin(kit, turn(q, foot), detail);
}

/** The same kit with its origin moved: `swept` knows only the axis of the monument. */
function kitAt(kit: MeshKit, z: number, y: number) {
  const move = (p: ReturnType<typeof v3>) => p.clone().add(v3(0, y, z));
  return { quad: (a, b, c, d, n) => kit.quad(move(a), move(b), move(c), move(d), n), fan: (ps, n) => kit.fan(ps.map(move), n) } as MeshKit;
}
