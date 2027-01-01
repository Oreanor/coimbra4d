import { column } from '../../../src/world3d/landmarks/parts.ts';
import { courtFaces, facade, rect, swept, turned, UP, DOWN, v3, type Facade, type MeshKit } from './medievalKit.ts';
import { flat, hole, leanTo, pierced, string, tiled, type Hole } from './medievalParts.ts';
import { footOf, shaped, type Detail, type Ground, paved } from './modernParts.ts';
import { balustrade, boss, flight, sash, slab, stack, walk, type P3 } from './lagrimasParts.ts';
import { jet, ripple } from '../flow.ts';
import type { Builder } from '../build.ts';

// The house of the Quinta das Lágrimas, built again in 1880 after the fire of December 1879, round what the fire had left at the back.
//   KNOWN: the plan: today's map (© OpenStreetMap contributors) and the laser survey of 2024 (DGT), which also gives every height of roof, terrace, stair and parapet, good to some 0.3 m.
//   KNOWN: the front, its stair, the parapet and the arms: photographs of 1943 (images/portugal, portugal-925) and of 2006-2019 (Wikimedia Commons), measured by the plan, good to some 0.2 m.
//   KNOWN: the galleries of the wings and the front of the chapel: two photographs of November 2019 (Daderot), whose camera was found by the plan; the back: photographs of 2006-2010.
//   TOLD: the sides behind the wings (three arches, three columns, balcony, two stairs, gable with arms; on the other side a terrace with one stair), the court and its eight-sided tank: SIPA IPA.00002789.
//   GUESSED: the pavilion at the east end of the left wing but for its outline and roof, the backs of the wings, the number and place of the windows on the sides, and since when the galleries are glazed.
// Own frame: x = 0 the axis, z = 0 the front, y = 0 the ground before the stair (21.8 m over the sea).

const W = 13.4, OUT = 16.6, DEEP = -12.5, G = 3.05, CORN = 9.27, CREST = 10.2, BACK = -39.7, BAY = 3.55;
/** The house was painted yellow as an hotel and white again by November 2019; white on every picture of about 1900. */
const coat = (year: number) => year >= 1995 && year < 2019 ? 'yellow' : 'white';

/** The flat moulded cornice over an opening; over the doors of the front with a keystone and a carved crest. */
function lid(f: Facade, o: Hole, detail: Detail, crest = false) {
  if (detail === 2) return;
  const t = o.spring + o.rise + 0.38; f.kit.material = 'stone';
  if (!detail) f.block(o.u - o.half - 0.36, o.u + o.half + 0.36, t, t + 0.12, 0, 0.16);
  f.block(o.u - o.half - 0.62, o.u + o.half + 0.62, t + 0.12, t + 0.28, 0, 0.36);
  if (detail) return;
  f.block(o.u - 0.13, o.u + 0.13, t - 0.36, t + 0.1, 0, 0.2);
  if (!crest) return;
  shaped(f, o.u, [[0.92, t + 0.28], [0.88, t + 0.38], [0.6, t + 0.5], [0.42, t + 0.64], [0.24, t + 0.84], [0.1, t + 0.92]], 0.02, 0.2); boss(f, o.u, t + 0.52, 0.17, 0.27, 7, 0.18);
  for (const s of [-1, 1]) boss(f, o.u + s * 0.66, t + 0.38, 0.1, 0.25, 6, 0.18);
}

/** The parapet on the roof line: stretches of balusters over the openings, panels between them. */
function crest(f: Facade, half: number, open: readonly number[], detail: Detail, leave = 0) {
  const { kit, at } = f; kit.material = 'stoneOld';
  if (detail === 2) { slab(f, -half, half, CORN, CREST, -0.3, 0); return; }
  let a = -half;
  const solid = (b: number) => {
    if (b - a <= 0.1 || (leave && a > -leave && b < leave)) return;
    slab(f, a, b, CORN, CREST - 0.12, -0.3, 0);
    if (!detail && b - a > 0.9) { kit.material = 'stoneDark'; f.panel(a + 0.22, b - 0.22, CORN + 0.26, CREST - 0.3, 0.012); kit.material = 'stoneOld'; }
  };
  for (const u of open) {
    solid(u - 0.78); a = u + 0.78; slab(f, u - 0.78, a, CORN, CORN + 0.12, -0.28, -0.02);
    if (detail) { f.panel(u - 0.78, a, CORN + 0.12, CORN + 0.55, -0.15); continue; }
    for (let k = 0; k < 5; k++) { const p = at(u - 0.6 + k * 0.3, 0, -0.15), y = CORN + 0.12; turned(kit, p.x, p.z, [[0.05, y], [0.1, y + 0.25], [0.045, y + 0.56], [0.06, CREST - 0.12]], 5); }
  }
  solid(half); slab(f, -half, half, CREST - 0.12, CREST, -0.36, 0.06);
}

/** In the middle of the parapet: a panel of carved stone, scrolls, the shield of the family and a count's crown. */
function arms(f: Facade, detail: Detail) {
  const { kit, at } = f; kit.material = 'stoneOld';
  slab(f, -1.62, 1.62, CORN, 10.45, -0.5, 0.12);
  const line: [number, number][] = [[2.72, 10.45], [2.82, 10.62], [2.6, 10.9], [2.05, 11.02], [1.72, 11.2], [1.5, 11.62], [1.08, 11.74], [0.92, 12.05], [0.62, 12.12]];
  for (const s of [-1, 1]) { const a = s * 1.62, b = s * 2.35; slab(f, Math.min(a, b), Math.max(a, b), CORN, 10.45, -0.4, 0.06); }
  shaped(f, 0, detail ? [line[0], line[3], line[5], line[8]] : line, -0.4, 0, true);
  if (detail === 2) return;
  kit.material = 'stone'; f.panel(-1.36, 1.36, CORN + 0.22, 10.3, 0.14); f.block(-0.62, 0.62, 10.75, 11.95, 0, 0.22);
  if (detail) return;
  kit.material = 'stoneOld';
  for (const s of [-1, 1]) {
    boss(f, s * 2.28, 10.78, 0.3, 0.2, 9); boss(f, s * 1.28, 11.42, 0.27, 0.2, 9); boss(f, s * 1.98, 9.86, 0.24, 0.17, 8, 0.05); boss(f, s * 0.82, 12, 0.16, 0.22, 7);
    // the leaves of the scrolls
    for (const [p, q] of [[[2.5, 10.5], [1.62, 10.98]], [[1.62, 11], [1.02, 11.7]], [[0.7, 10.7], [0.78, 11.9]]]) kit.beam(at(s * p[0], p[1], 0.08), at(s * q[0], q[1], 0.08), 0.16, 0.14, f.out, [true, true]);
  }
  // the shield: its upper half parted, below it the roundels; leafwork on the panel under it
  f.block(-0.5, 0.5, 11.3, 11.34, 0.2, 0.25); f.block(-0.02, 0.02, 11.34, 11.88, 0.2, 0.25);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (j < 2 || i === 1) boss(f, -0.26 + i * 0.26, 11.17 - j * 0.15, 0.05, 0.26, 5, 0.2);
  boss(f, 0, 9.9, 0.17, 0.2, 8, 0.12);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) boss(f, s * (0.3 + k * 0.28), 9.9 + (k % 2 ? 0.09 : -0.07), 0.12 - k * 0.02, 0.18, 6, 0.12);
  const p = at(0, 0, -0.12); turned(kit, p.x, p.z, [[0.3, 12.08], [0.33, 12.2], [0.27, 12.26], [0.36, 12.46]], 9);
  for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; turned(kit, p.x + Math.cos(a) * 0.36, p.z + Math.sin(a) * 0.36, [[0.06, 12.42], [0.045, 12.58], [0, 12.66]], 4); }
}

type P2 = readonly [number, number];
const mix = (line: readonly P2[], t: number): [number, number] => { const q = Math.min(0.99999, t) * (line.length - 1), i = Math.floor(q), k = q - i; return [line[i][0] + (line[i + 1][0] - line[i][0]) * k, line[i][1] + (line[i + 1][1] - line[i][1]) * k]; };
/**
 * The great stair: a flight up to a low landing with a spout, from there an arm to each hand up to the doors. The outer rails swing in like an S and part again at the lowest posts.
 * Its plan: the photograph DSC09528 by Daderot (4 November 2019, focal length known, 41.7 m before the house) and the treads in the laser survey, which agree to 0.2 m.
 */
function greatStair(kit: MeshKit, ground: Ground, detail: Detail) {
  const low = Math.min(ground(0, 9), ground(3, 9), ground(-3, 9), ground(4.9, 2), ground(-4.9, 2)), foot = low - 0.6, L = 1.3, n = 7, go = 0.36;
  const outer: P3[] = [[2.02, low + 0.22, 8.1], [1.86, low + (L - low) * 0.42, 7.5], [1.75, low + (L - low) * 0.8, 6.9], [1.73, L, 6.3], [1.9, L + 0.02, 5.5], [2.15, 1.55, 4.8], [2.5, 1.84, 4.2], [3.05, 2.22, 3.5], [3.7, 2.62, 2.8], [4.3, 2.94, 2.2], [4.72, G, 1.7], [4.72, G, 0.12]];
  if (detail === 2) {
    kit.material = 'stone'; const f = facade(kit, 0, 0, 0, 1); f.block(-4.9, 4.9, foot, G, 0, 2.4); f.block(-1.85, 1.85, foot, L, 0, 6.4); f.block(-1.9, 1.9, foot, (L + low) / 2, 6.4, 7.8);
    for (const s of [-1, 1]) balustrade(kit, [[s * 4.72, G, 1.7], [s * 3.05, 2.22, 3.5], [s * 1.8, L, 5.9]], 0.9, 2);
    balustrade(kit, [[-2.3, G, 2.4], [2.3, G, 2.4]], 0.9, 2); return;
  }
  // the lower flight: each step a little bowed; the two lowest run out beyond the posts
  const k0 = detail ? 4 : 1;
  for (let i = 0; i < n; i += k0) {
    const y = low + (L - low) * (i + k0) / n, y0 = i ? low + (L - low) * i / n : foot, wide = i < 1, w = wide ? 1.95 : [0, 1.84, 1.78, 1.7, 1.66, 1.66, 1.7][i] ?? 1.6, z = 6.3 + (n - 1 - i) * go, m = 6, back = wide ? 8 : 5.6;
    const edge = Array.from({ length: m + 1 }, (_, j): P2 => { const q = -1 + 2 * j / m; return [q * w, z + 0.1 * (1 - q * q)]; });
    kit.material = 'stone';
    for (let j = 0; j < m; j++) { const [a, b] = [edge[j], edge[j + 1]]; kit.quad(v3(a[0], y0, a[1]), v3(b[0], y0, b[1]), v3(b[0], y, b[1]), v3(a[0], y, a[1]), v3(a[1] - b[1], 0, b[0] - a[0])); kit.quad(v3(a[0], y, a[1]), v3(b[0], y, b[1]), v3(b[0], y, back), v3(a[0], y, back), UP); }
    if (wide) for (const s of [-1, 1]) { const e = s < 0 ? edge[0] : edge[m]; kit.quad(v3(e[0], y0, e[1]), v3(e[0], y0, back), v3(e[0], y, back), v3(e[0], y, e[1]), v3(s, 0, 0));  }
  }
  kit.material = 'paving'; flat(kit, [-1.86, 4, 1.86, 5.6], L);
  const I: P2[] = [[1.13, 4.85], [1.3, 4.1], [1.6, 3.5], [1.93, 2.9], [2.14, 2.4], [2.2, 1.75]], O: P2[] = [[1.92, 5.5], [2.2, 4.75], [2.62, 4.05], [3.3, 3.25], [4.1, 2.45], [4.7, 1.75]], N = detail ? 3 : 11;
  for (const s of [-1, 1]) {
    for (let k = 0; k < N; k++) {
      const y = L + (G - L) * (k + 1) / N, y0 = L + (G - L) * k / N, [a, b, c, d] = [mix(I, k / N), mix(O, k / N), mix(O, (k + 1) / N), mix(I, (k + 1) / N)], p = (q: P2, h: number) => v3(s * q[0], h, q[1]);
      kit.material = 'stone'; kit.quad(p(a, y0), p(b, y0), p(b, y), p(a, y), v3(-s * (c[0] - b[0]), 0, b[1] - c[1])); kit.quad(p(a, y), p(b, y), p(c, y), p(d, y), UP);
    }
    // the wall that carries the outer rail, bowed like it, down to the ground; the wall on the side of the basin
    kit.material = 'stoneOld';
    for (let i = 0; i + 1 < outer.length; i++) {
      const [p, q] = [outer[i], outer[i + 1]], e = v3(s * (p[2] - q[2]), 0, q[0] - p[0]).normalize().multiplyScalar(0.16);
      for (const h of [1, -1]) kit.quad(v3(s * p[0] + e.x * h, foot, p[2] + e.z * h), v3(s * q[0] + e.x * h, foot, q[2] + e.z * h), v3(s * q[0] + e.x * h, q[1] + 0.02, q[2] + e.z * h), v3(s * p[0] + e.x * h, p[1] + 0.02, p[2] + e.z * h), e.clone().multiplyScalar(h));
    }
    for (let i = 0; i < 5; i++) { const p = I[i], q = I[i + 1], [h0, h1] = [L + (G - L) * i / 5, L + (G - L) * (i + 1) / 5]; kit.quad(v3(s * p[0], L - 0.1, p[1]), v3(s * q[0], L - 0.1, q[1]), v3(s * q[0], h1 + 0.02, q[1]), v3(s * p[0], h0 + 0.02, p[1]), v3(-s, 0, 0.2)); }
    balustrade(kit, outer.map(([x, y, z]): P3 => [s * x, y, z]), 0.92, detail, { fine: true, posts: [10] });
    balustrade(kit, [[s * 1.13, L + 0.05, 4.85], [s * 1.3, L + 0.42, 4.1], [s * 1.6, L + 0.8, 3.5], [s * 1.93, L + 1.3, 2.9], [s * 2.14, G - 0.02, 2.4]], 0.92, detail, { fine: true, posts: [0] });
    kit.material = 'stoneOld'; if (!detail) { kit.box(s * 2.04, 8.2, foot, low + 1.14, 0.2, 0.2); kit.box(s * 2.04, 8.2, low + 1.14, low + 1.23, 0.26, 0.26); }
    kit.material = 'paving'; flat(kit, s < 0 ? [-4.75, 0, -2.15, 1.78] : [2.15, 0, 4.75, 1.78], G);
  }
  // its landings end in walls against the house
  kit.material = 'stoneOld'; for (const s of [-1, 1]) facade(kit, s * 4.72, 0.85, s, 0).panel(-0.85, 0.85, foot, G, 0);
  // the middle: landing, white tiles, a lion's head over a basin
  flat(kit, [-2.2, 0, 2.2, 2.4], G);
  const f = facade(kit, 0, 2.4, 0, 1); kit.material = 'white'; f.panel(-2.14, 2.14, L, G - 0.4, 0); kit.material = 'stoneOld'; f.block(-2.2, 2.2, G - 0.4, G + 0.02, 0, 0.12);
  balustrade(kit, [[-2.14, G, 2.44], [2.14, G, 2.44]], 0.92, detail, { fine: true });
  kit.material = 'stoneOld'; f.block(-1.02, 1.02, L, L + 0.34, 2, 2.3); if (!detail) { f.block(-1.06, 1.06, L + 0.34, L + 0.42, 1.94, 2.36); f.block(-1.06, 1.06, L, L + 0.1, 2, 2.38); }
  kit.material = 'water'; { const b: P2[] = [[2.12, 2.4], [1.9, 2.95], [1.58, 3.5], [1.28, 4.1], [1.1, 4.42]]; for (let i = 0; i + 1 < b.length; i++) kit.quad(v3(-b[i][0], L + 0.3, b[i][1]), v3(b[i][0], L + 0.3, b[i][1]), v3(b[i + 1][0], L + 0.3, b[i + 1][1]), v3(-b[i + 1][0], L + 0.3, b[i + 1][1]), UP); }
  if (detail) return;
  kit.material = 'limeAsh'; for (let u = -1.96; u < 2.1; u += 0.28) f.panel(u - 0.006, u + 0.006, L, G - 0.4, 0.006); for (let y = L + 0.2; y < G - 0.45; y += 0.28) f.panel(-2.14, 2.14, y - 0.006, y + 0.006, 0.006);
  kit.material = 'leaf'; shaped(f, 0, [[0.2, L + 0.4], [0.3, L + 0.62], [0.24, L + 0.95], [0.12, L + 1.02]], 0, 0.1);
  kit.material = 'stoneDark'; const y = L + 1.16; boss(f, 0, y, 0.27, 0.1, 10); boss(f, 0, y, 0.2, 0.24, 8, 0.1); boss(f, 0, y - 0.06, 0.11, 0.34, 7, 0.24);
  for (const s of [-1, 1]) { boss(f, s * 0.17, y + 0.2, 0.07, 0.18, 5, 0.05); boss(f, s * 0.08, y + 0.05, 0.035, 0.28, 5, 0.2); }
  jet(kit, v3(0, y - 0.1, 2.76), v3(0, L + 0.31, 3.15), 0.18, 0, 0.03);
}

/** The middle block: seven bays, the entablature, the parapet with the arms. */
function front(kit: MeshKit, ground: Ground, detail: Detail, wall: string) {
  const foot = footOf(ground, [-OUT, DEEP, OUT, 1]), f = facade(kit, 0, 0, 0, 1), axes = [-3, -2, -1, 0, 1, 2, 3].map((k) => k * BAY), tall = axes.map((u) => hole(u, 1.45, G + 0.02, 6.4, 0)), cellar = axes.filter((u) => Math.abs(u) > 5).map((u) => hole(u, 1.35, 1.07, 1.62, 0));
  kit.material = wall; pierced(f, -W, W, foot, 8.2, [cellar, tall], detail, { depth: 0.3, back: 'glass', reveal: 'stone', trim: 'stone', w: 0.3 });
  for (const o of tall) { sash(f, o, detail); lid(f, o, detail, Math.abs(o.u) < 4); }
  if (!detail) { kit.material = 'iron'; for (const o of cellar) for (let k = 1; k < 6; k++) f.panel(o.u - o.half + k * 0.225 - 0.012, o.u - o.half + k * 0.225 + 0.012, o.y0, o.spring, -0.08); }
  for (const s of [-1, 1]) {
    // the side over the terrace
    const g = facade(kit, s * W, DEEP / 2, s, 0), h = -DEEP / 2, doors = [-4, 0, 4].map((u) => hole(u, 1.4, G + 0.02, 6.3, 0));
    kit.material = wall; pierced(g, -h, h, foot, 8.2, [[-3.2, 3.2].map((u) => hole(u, 1.3, 0.05, 2.25, 0)), doors], detail, { depth: 0.3, back: 'glass', reveal: 'stone', trim: 'stone', w: 0.28 });
    for (const o of doors) { sash(g, o, detail); lid(g, o, detail); }
    if (detail < 2) {
      for (const [e, u] of [[f, s * (W - 0.3)], [g, -s * (h - 0.3)]] as const) { kit.material = 'limeCream'; e.block(u - 0.3, u + 0.3, foot, 7.95, 0, 0.06); if (!detail) { kit.material = 'stone'; e.block(u - 0.34, u + 0.34, 7.95, 8.2, 0, 0.12); } }
      kit.material = 'stoneOld'; f.block(Math.min(s * 4.9, s * W), Math.max(s * 4.9, s * W), foot, 0.62, 0, 0.06);
    }
    crest(g, h, [-4, 0, 4], detail);
    // the two windows of each hand open on one long balcony
    const a = s * 4.98, b = s * 12.35, mid = (a + b) / 2, half = Math.abs(b - a) / 2;
    kit.material = 'stoneOld'; f.block(mid - half, mid + half, G - 0.2, G, 0, 0.8); if (detail < 2) f.block(mid - half + 0.12, mid + half - 0.12, G - 0.42, G - 0.2, 0, 0.42);
    balustrade(kit, [[a, G, 0.66], [b, G, 0.66], [b, G, 0.1]], 0.92, detail, { fine: true, posts: [0, 1] });
  }
  kit.material = 'stone'; swept(kit, rect(-W, DEEP - 2.8, W, 0), detail === 2 ? [[0, 8.2], [0.45, 8.9], [0.45, CORN]] : [[0, 8.2], [0.07, 8.2], [0.07, 8.38], [0.02, 8.4], [0.02, 8.84], [0.16, 8.88], [0.22, 9.02], [0.46, 9.08], [0.5, CORN]]);
  crest(f, W, axes.filter((u) => u), detail, 3); arms(f, detail);
  if (!detail) for (const s of [-1, 1]) {
    // two lamps on iron brackets
    kit.material = 'iron'; const u = s * 5.3, p = f.at(u, 0, 0.6); kit.beam(f.at(u, 6, 0), f.at(u, 6.5, 0.55), 0.05, 0.05, v3(1, 0, 0), [true, true]); turned(kit, p.x, p.z, [[0.22, 6.95], [0.05, 7.14], [0, 7.25]], 6);
    kit.material = 'glass'; turned(kit, p.x, p.z, [[0.1, 6.5], [0.19, 6.95], [0.06, 7.1]], 6);
  }
}

/** The terraces in the corners between the middle block and the wings, on round arches. */
function terraces(kit: MeshKit, ground: Ground, detail: Detail, wall: string) {
  const foot = footOf(ground, [-OUT, DEEP, OUT, 1]), l = (OUT - W) / 2, h = -DEEP / 2;
  for (const s of [-1, 1]) {
    const f = facade(kit, s * (W + l), 0, 0, 1), g = facade(kit, s * OUT, DEEP / 2, s, 0);
    walk(f, l, foot, 2.8, [hole(0, 1.9, 0, 2.4)], 0.5, wall, detail); walk(g, h, foot, 2.8, [-4.7, -1.57, 1.57, 4.7].map((u) => hole(u, 1.9, 0, 2.4)), OUT - W, wall, detail);
    // the end wall of the vaults
    kit.material = wall; if (!detail) facade(kit, s * (W + l), DEEP, 0, 1).panel(-l, l, foot, G, 0);
    kit.material = 'stone'; f.block(-l, l, 2.8, G, 0, 0.26); g.block(-h, h, 2.8, G, 0, 0.26);
    kit.material = 'paving'; flat(kit, s > 0 ? [W, DEEP, OUT, 0] : [-OUT, DEEP, -W, 0], G);
    balustrade(kit, [[s * (W + 0.15), G, -0.02], [s * (OUT - 0.02), G, -0.02], [s * (OUT - 0.02), G, DEEP + 0.2]], 0.9, detail, { posts: [0, 1, 2] });
  }
}

/** The wings: arches below, above them a gallery of square pillars; behind it the rooms under their own roof. */
function wings(kit: MeshKit, ground: Ground, detail: Detail, wall: string, year: number) {
  const glazed = year >= 1995, A = OUT, B = 33.7, mid = (A + B) / 2, half = (B - A) / 2, Z = -13, IN = -16.5, REAR = -23.2, n = 9, step = (B - A - 0.36) / n;
  for (const s of [-1, 1]) {
    const foot = footOf(ground, [s < 0 ? -B : A, REAR, s < 0 ? -A : B, Z]), f = facade(kit, s * mid, Z, 0, 1), back = facade(kit, s * mid, IN, 0, 1), rear = facade(kit, s * (W + B) / 2, REAR, 0, -1), long = (B - W) / 2;
    walk(f, half, foot, 2.8, Array.from({ length: 6 }, (_, k) => hole((k - 2.5) * half / 3, 1.7, 0, 2.4)), Z - IN, wall, detail);
    kit.material = 'stone'; f.block(-half, half, 2.8, G, 0, 0.3); kit.material = wall; f.panel(-half, half, G, 4.1, 0); kit.material = 'stone';
    if (detail < 2) f.block(-half, half, 4.05, 4.2, 0, 0.1);
    // the gallery
    if (detail < 2) for (let k = 0; k <= n; k++) { const u = -half + 0.18 + k * step; slab(f, u - 0.16, u + 0.16, 4.2, 6.15, -0.32, 0.02); if (!detail) { f.block(u - 0.22, u + 0.22, 5.92, 6.15, -0.1, 0.1); f.block(u - 0.2, u + 0.2, 4.2, 4.36, -0.1, 0.07); f.block(u - 0.19, u + 0.19, 5.76, 5.81, -0.1, 0.05); } }
    if (glazed || detail) {
      kit.material = glazed ? 'glass' : 'dark'; f.panel(-half, half, 4.2, 6.15, -0.2);
      if (!detail) { kit.material = 'dark'; for (let k = 0; k < n; k++) { const a = -half + 0.34 + k * step, b = a + step - 0.32; for (const e of [a, b - 0.05]) f.panel(e, e + 0.05, 4.2, 6.15, -0.18); f.panel(a, b, 4.2, 4.26, -0.18); f.panel(a, b, 6.09, 6.15, -0.18); } }
    } else { kit.material = 'paving'; kit.quad(f.at(-half, G + 0.03, 0), f.at(half, G + 0.03, 0), f.at(half, G + 0.03, IN - Z), f.at(-half, G + 0.03, IN - Z), UP); kit.material = 'timber'; kit.quad(f.at(-half, 6.2, 0), f.at(half, 6.2, 0), f.at(half, 6.2, IN - Z), f.at(-half, 6.2, IN - Z), DOWN); }
    const inner = [-6, -2, 2, 6], up = inner.map((u) => hole(u, 1.3, G + 0.05, 5.9, 0)), down = inner.map((u) => hole(u, 1.3, 0.06, 2.3, 0));
    kit.material = wall; if (!detail) { pierced(back, -half, half, foot, 9.15, [down, glazed ? [] : up], detail, { depth: 0.2, back: 'glass', reveal: 'stone' }); if (!glazed) for (const o of up) sash(back, o, detail, -0.16); } else back.panel(-half, half, 7, 9.15, 0);
    kit.material = 'stone'; f.block(-half, half, 6.15, 6.5, -0.32, 0.03); f.block(-half, half, detail === 2 ? 6.5 : 6.9, 7.15, -0.32, 0.5); if (detail < 2) { f.block(-half, half, 6.5, 6.62, -0.32, 0.12); f.block(-half, half, 6.62, 6.9, -0.32, 0.3); }
    leanTo(kit, s < 0 ? [-B, IN, -A, Z] : [A, IN, B, Z], 'f', 7.17, 8.4, detail, { over: 0.42, wall });
    // the roof of the gallery runs on to the house (laser survey: 7.6 m at x 14-18, z -15), and so do the walls under it and behind it
    { const near = s < 0 ? 11.8 : 14.5, gap = (A - near) / 2, x = s * (A + near) / 2, box = s < 0 ? [-A, IN, -near, Z] as const : [near, IN, A, Z] as const;
      kit.material = wall; facade(kit, x, Z, 0, 1).panel(-gap, gap, foot, 7.17, 0); facade(kit, x, IN, 0, 1).panel(-gap, gap, 7, 9.25, 0);
      leanTo(kit, box, 'f', 7.17, 8.4, detail, { over: 0.42, wall, ends: false });
      const side = (IN + DEEP) / 2, deep = (DEEP - IN) / 2; kit.material = wall; facade(kit, s * near, side, s, 0).panel(-deep, deep, foot, 9.35, 0);
      const strip = Math.abs(near - W) / 2; facade(kit, s * (near + W) / 2, DEEP, 0, near > W ? 1 : -1).panel(-strip, strip, foot, 9.35, 0);
      if (near < W) facade(kit, s * (near + W) / 2, REAR, 0, -1).panel(-strip, strip, foot, 9.2, 0);
      // the far end over the chapel's roof (the other wing ends in the pavilion)
      if (s < 0) facade(kit, -B, (REAR - 22.6) / 2, -1, 0).panel(-(-22.6 - REAR) / 2, (-22.6 - REAR) / 2, foot, 9.2, 0);
      else facade(kit, s * B, (REAR + IN) / 2, s, 0).panel(-(IN - REAR) / 2, (IN - REAR) / 2, foot, 9.25, 0); }
    // the back
    const cells = Math.round(long * 2 / 3.4), us = Array.from({ length: cells }, (_, k) => -long + (k + 0.5) * long * 2 / cells), rows = [us.map((u) => hole(u, 1.05, 0.9, 2.3, 0)), us.map((u) => hole(u, 1.1, 4.1, 6.1, 0))];
    kit.material = wall; pierced(rear, -long, long, foot, 9.15, rows, detail, { depth: 0.22, back: 'glass', reveal: 'stone', trim: 'stone', w: 0.16 }); for (const o of rows.flat()) sash(rear, o, detail, -0.18);
    string(rear, -long, long, 8.85, detail, { h: 0.3, d: 0.2, m: 'white' });
    tiled(kit, s < 0 ? [-B, REAR, -8.1, IN] : [11, REAR, B + 0.1, IN], 9.2, 10.6, 'x', detail, { wall, ends: s < 0 ? ['open', 'open'] : ['open', 'gable'], over: 0.4 });
  }
  // the left wing ends in a square pavilion as high as the rooms
  const p = [-40.7, -22.6, -B, -12.8] as const, foot = footOf(ground, p), mx = (p[0] + p[2]) / 2, mz = (p[1] + p[3]) / 2, hx = (p[2] - p[0]) / 2, hz = (p[3] - p[1]) / 2;
  for (const [f, h, us] of [[facade(kit, mx, p[3], 0, 1), hx, [-1.7, 1.7]], [facade(kit, p[0], mz, -1, 0), hz, [-3.2, 0, 3.2]], [facade(kit, mx, p[1], 0, -1), hx, [-1.7, 1.7]]] as const) {
    const a = us.map((u) => hole(u, 1.2, 0.9, 2.45, 0)), b = us.map((u) => hole(u, 1.25, G + 0.5, 6.2, 0)); kit.material = wall;
    pierced(f, -h, h, foot, 8.8, [a, b], detail, { depth: 0.28, back: 'glass', reveal: 'stone', trim: 'stone', w: 0.22 }); for (const o of [...a, ...b]) sash(f, o, detail, -0.24); for (const o of b) lid(f, o, detail);
    if (detail < 2) { kit.material = 'limeCream'; for (const s of [-1, 1]) f.block(s * (h - 0.25) - 0.25, s * (h - 0.25) + 0.25, foot, 8.8, 0, 0.06); } string(f, -h, h, 2.85, detail, { h: 0.2, d: 0.12, m: 'stone' });
  }
  // its side to the wing, and the wing's roof run into its own
  kit.material = wall; facade(kit, p[2], mz, 1, 0).panel(-hz, hz, foot, 9.2, 0);
  { const m = (REAR + IN) / 2, h = (IN - REAR) / 2; kit.material = 'tile'; for (const s of [-1, 1]) kit.tri(v3(-B, 10.6, m), v3(-B - 2.9, 10.6, m), v3(-B, 9.2, m + s * h), v3(0, 1, s)); }
  kit.material = 'stone'; swept(kit, rect(...p), detail === 2 ? [[0, 8.7], [0.4, 9.2]] : [[0, 8.75], [0.1, 8.8], [0.16, 8.95], [0.4, 9.03], [0.42, 9.2]]);
  tiled(kit, p, 9.25, 10.9, 'z', detail, { ends: ['hip', 'hip'], over: 0.4 }); stack(kit, -40, -15, 8.6, 12, detail);
}

/** The family's chapel at the west end: its own front to the garden, two Tuscan columns at the door, a rose over it. */
function chapel(kit: MeshKit, ground: Ground, detail: Detail) {
  const x0 = 33.8, x1 = 41.5, z0 = -23.3, z1 = -11.5, mx = (x0 + x1) / 2, h = (x1 - x0) / 2, foot = footOf(ground, [x0, z0, x1, z1]), f = facade(kit, mx, z1, 0, 1), { at } = f, door = hole(0, 1.5, 0.18, 3.15, 0);
  kit.material = 'white'; pierced(f, -h, h, foot, 6.45, [[door]], detail, { depth: 0.4, back: 'door', reveal: 'stone' });
  for (const [g, l, us] of [[facade(kit, x1, (z0 + z1) / 2, 1, 0), (z1 - z0) / 2, [-2.6, 2.6]], [facade(kit, mx, z0, 0, -1), h, []]] as [Facade, number, number[]][]) {
    kit.material = 'white'; pierced(g, -l, l, foot, 7, us.length ? [us.map((u) => hole(u, 0.95, 4.2, 5.7))] : [], detail, { depth: 0.3, back: 'glass', reveal: 'stone', trim: 'stone', w: 0.18 });
    if (detail < 2) { kit.material = 'stoneOld'; g.block(-l, l, foot, 1.15, 0, 0.06); kit.material = 'stone'; g.block(-l, l, 6.75, 7, 0, 0.22); }
  }
  kit.material = 'white'; facade(kit, x0, (z1 - 13) / 2, -1, 0).panel(-0.75, 0.75, foot, 7, 0); facade(kit, x0, (z0 + z1) / 2, -1, 0).panel(-5.9, 5.9, 6.4, 7.2, 0);
  tiled(kit, [x0, z0, x1, z1 - 0.3], 7.05, 8.75, 'z', detail, { ends: ['gable', 'open'], over: 0.32 });
  // the gable: a frieze, the cornice, a pediment with the arms
  kit.material = 'white'; kit.tri(at(-h, 7.2, 0), at(h, 7.2, 0), at(0, 8.75, 0), f.out); kit.tri(at(-h, 7.2, -0.35), at(h, 7.2, -0.35), at(0, 8.75, -0.35), f.out.clone().negate());
  kit.material = 'stone'; f.block(-h, h, 6.45, 6.62, -0.3, 0.08); f.block(-h, h, 6.62, 6.95, -0.3, 0.04); f.block(-h - 0.12, h + 0.12, 6.95, 7.2, -0.3, 0.38);
  for (const s of [-1, 1]) kit.beam(at(s * (h + 0.2), 7.27, 0.03), at(0, 8.87, 0.03), 0.7, 0.24, UP, [true, true]);
  if (detail === 2) return;
  for (const s of [-1, 1]) {
    const u = s * (h - 0.28); kit.material = 'stoneOld'; f.block(u - 0.36, u + 0.36, foot, 1.14, 0, 0.3); f.block(u - 0.42, u + 0.42, 1.14, 1.28, 0, 0.36); f.block(Math.min(s * 1.6, s * h), Math.max(s * 1.6, s * h), foot, 1.12, 0, 0.08);
    kit.material = 'stone'; f.block(u - 0.27, u + 0.27, 1.28, 6.3, 0, 0.16); f.block(u - 0.33, u + 0.33, 6.28, 6.45, 0, 0.22);
    // the columns of the door on their pedestals
    const c = s * 1.12, p = at(c, 0, 0.32); f.block(c - 0.27, c + 0.27, foot, 0.2, 0, 0.6); f.block(c - 0.23, c + 0.23, 0.2, 1.1, 0, 0.55); f.block(c - 0.27, c + 0.27, 1.1, 1.22, 0, 0.6);
    column(kit, p.x, p.z, 1.22, 3.42, 0.165, detail); if (!detail) f.block(c - 0.17, c + 0.17, 1.22, 3.42, 0, 0.07);
  }
  kit.material = 'stone'; f.block(-0.95, -0.75, 0.18, 3.35, 0, 0.1); f.block(0.75, 0.95, 0.18, 3.35, 0, 0.1); f.block(-0.95, 0.95, 3.15, 3.42, 0, 0.1); f.block(-1.32, 1.32, foot, 0.18, 0, 0.62);
  f.block(-1.32, 1.32, 3.42, 3.55, 0, 0.5); f.block(-1.3, 1.3, 3.55, 3.86, 0, 0.47); f.block(-1.52, 1.52, 3.94, 4.08, 0, 0.68);
  kit.tri(at(-1.5, 4.08, 0.45), at(1.5, 4.08, 0.45), at(0, 4.8, 0.45), f.out); for (const s of [-1, 1]) kit.beam(at(s * 1.56, 4.12, 0.36), at(0, 4.86, 0.36), 0.66, 0.13, UP, [true, true]);
  // the rose
  const y = 5.6, R = 0.58; kit.material = 'stone'; boss(f, 0, y, R + 0.1, 0.1, detail ? 8 : 20); kit.material = 'stoneOld'; boss(f, 0, y, R - 0.04, 0.12, detail ? 8 : 20, 0.1);
  kit.material = 'dark'; if (detail) { boss(f, 0, y, R * 0.7, 0.14, 8, 0.12); return; }
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, q = (r: number, t: number) => at(Math.cos(a) * r - Math.sin(a) * t, y + Math.sin(a) * r + Math.cos(a) * t, 0.128); kit.fan([q(0.12, 0), q(0.27, 0.055), q(0.4, 0.075), q(0.47, 0), q(0.4, -0.075), q(0.27, -0.055)], f.out); }
  kit.material = 'stone'; boss(f, 0, y, 0.08, 0.15, 8, 0.12);
  // the frieze of the door: grooved blocks and rosettes; its small device; the two leaves with their panels
  for (let k = 0; k < 6; k++) { const u = -1.15 + k * 0.46; f.block(u - 0.07, u + 0.07, 3.57, 3.86, 0.47, 0.52); if (k < 5) boss(f, u + 0.23, 3.71, 0.09, 0.53, 8, 0.47); }
  for (let u = -1.4; u < 1.45; u += 0.14) f.block(u - 0.035, u + 0.035, 3.87, 3.94, 0.4, 0.58);
  boss(f, 0, 4.32, 0.14, 0.55, 8, 0.45); for (const s of [-1, 1]) boss(f, s * 0.2, 4.28, 0.09, 0.52, 6, 0.45);
  kit.material = 'timberDark'; f.panel(-0.015, 0.015, 0.18, 3.15, -0.385);
  for (const s of [-1, 1]) for (const [a, b] of [[0.34, 1.12], [1.3, 2.05], [2.23, 2.98]]) for (const [m, e, d] of [['timberDark', 0, 0.03], ['door', 0.07, 0.05], ['timberDark', 0.15, 0.07]] as const) { kit.material = m; f.block(s * 0.38 - 0.27 + e, s * 0.38 + 0.27 - e, a + e, b - e, -0.4, -0.4 + d); }
  // arms in the pediment; on its top scrolls and a cross with rounded ends, an urn at the corner
  kit.material = 'stoneOld'; shaped(f, 0, [[0.06, 7.45], [0.2, 7.58], [0.24, 7.95], [0.24, 8.02]], 0, 0.1); f.block(-0.2, 0.2, 8.05, 8.2, 0, 0.12);
  for (const s of [-1, 1]) { boss(f, s * 0.5, 8.86, 0.17, 0.1, 9, -0.2); boss(f, s * 0.28, 9.02, 0.12, 0.1, 8, -0.2); boss(f, s * 1.45, 8.46, 0.1, 0.1, 7, -0.15); }
  { const p = at(h - 0.15, 0, -0.1); turned(kit, p.x, p.z, [[0.2, 7.3], [0.2, 7.5], [0.1, 7.6], [0.2, 7.86], [0.1, 8.02], [0.12, 8.08], [0, 8.24]], 7); }
  f.block(-0.18, 0.18, 8.8, 9.24, -0.22, 0.12); kit.material = 'iron'; slab(f, -0.05, 0.05, 9.24, 10.2, -0.1, 0); slab(f, -0.36, 0.36, 9.8, 9.9, -0.1, 0);
  for (const [u, w] of [[-0.38, 9.85], [0.38, 9.85], [0, 10.24]]) for (const [a, b] of [[0, 0.07], [0.07, 0], [-0.07, 0], [0, -0.07]]) boss(f, u + a, w + b, 0.065, 0.02, 6, -0.11);
}

/** What stands behind the wings: two long arms and a back range round a court; the back is older than the fire. */
function behind(kit: MeshKit, ground: Ground, detail: Detail, wall: string) {
  const E = -11.8, R = 14.5, REAR = -23.2, foot = footOf(ground, [E, BACK, R, REAR]), court = [-1.4, -30, 5, -15.4] as const;
  const face = (f: Facade, a: number, b: number, y0: number, y1: number, rows: Hole[][]) => { kit.material = wall; pierced(f, a, b, y0, y1, rows, detail, { depth: 0.22, back: 'glass', reveal: 'stone', trim: 'stone', w: 0.17 }); for (const o of rows.flat()) if (o.spring - o.y0 > 0.7) sash(f, o, detail, -0.18); };
  const row = (us: readonly number[], w: number, y0: number, top: number, rise = 0) => us.map((u) => hole(u, w, y0, top, rise));
  // the back: on the left, seen from there, the attic is in the roof, with four dormers; the other part is a storey higher
  const b = facade(kit, (E + R) / 2, BACK, 0, -1), h = (R - E) / 2, cut = 2.55, lit = [-11.4, -8.3, -2, 1], low = [-9.5, -5.4, -1.2, 1.4], end = [4.7, 8.2, 11.7], tilt = b.out.clone().add(v3(0, 0.5, 0)), eave = 7.15;
  face(b, -h, cut, foot, 7.2, [row(low, 0.9, 1.2, 1.7), row(low, 1.05, 3.8, 5.35)]); face(b, cut, h, foot, 9.2, [row(end, 0.9, 1.2, 1.7), row(end, 1.05, 3.8, 5.35), row(end, 1, 6.75, 8.05)]);
  if (detail < 2) { kit.material = 'white'; b.block(cut - 0.25, cut + 0.25, foot, 9.2, 0, 0.07); b.block(-h, -h + 0.5, foot, 7.1, 0, 0.07); b.block(h - 0.5, h, foot, 9.2, 0, 0.07); b.block(-h, cut, 6.95, 7.2, 0, 0.2); b.block(cut, h, 9, 9.25, 0, 0.2); }
  // the steep lower slope with its dormers, and the roofs over all
  kit.material = 'tile'; kit.quad(b.at(-h - 0.3, eave, 0.4), b.at(cut - 0.25, eave, 0.4), b.at(cut - 0.25, 9.5, -0.85), b.at(-h + 0.9, 9.5, -0.85), tilt); kit.tri(b.at(-h - 0.3, eave, 0.4), b.at(-h - 0.3, eave, -4), b.at(-h + 0.9, 9.5, -0.85), v3(1, 0.5, 0));
  kit.material = wall; if (detail < 2) kit.tri(b.at(cut - 0.25, 7.1, 0), b.at(cut - 0.25, 9.6, 0), b.at(cut - 0.25, 9.6, -0.9), b.at(-1, 0, 0).sub(b.at(0, 0, 0)));
  if (detail < 2) {
    kit.quad(b.at(-h - 0.3, eave, 0.4), b.at(cut - 0.25, eave, 0.4), b.at(cut - 0.25, eave - 0.12, 0.4), b.at(-h - 0.3, eave - 0.12, 0.4), b.out);
    for (const u of lit) {
      const o = hole(u, 0.85, 7.75, 9.05, 0), way = (s: number) => b.at(s, 0, 0).sub(b.at(0, 0, 0)); kit.material = 'white';
      if (detail) { b.panel(u - 0.68, u + 0.68, 7.5, 9.25, 0); kit.material = 'glass'; b.fill(o, 0.04, 1); }
      else { b.wall(u - 0.68, u + 0.68, 7.5, 9.25, [o], 1, { depth: 0.12, reveal: 'white', back: 'glass' }); kit.material = 'white'; for (const s of [-1, 1]) kit.tri(b.at(u + s * 0.68, 7.5, 0), b.at(u + s * 0.68, 9.25, 0), b.at(u + s * 0.68, 9.25, -0.9), way(s)); sash(b, o, detail, -0.1); }
      kit.material = 'white'; kit.tri(b.at(u - 0.68, 9.25, 0), b.at(u + 0.68, 9.25, 0), b.at(u, 9.65, 0), b.out);
      kit.material = 'tile'; for (const s of [-1, 1]) kit.quad(b.at(u + s * 0.85, 9.17, 0.1), b.at(u + s * 0.85, 9.17, -1), b.at(u, 9.72, -1.3), b.at(u, 9.72, 0.1), way(s).add(UP));
    }
  }
  // (forward they run into the roof of the front, as the laser survey has it: the left one with its ridge, the right one with a hip)
  tiled(kit, [court[2], BACK + 0.8, R, DEEP - 1], 9.3, 11.1, 'z', detail, { ends: ['gable', 'hip'], over: 0.35, wall }); kit.material = wall; if (detail < 2) facade(kit, (court[2] + R) / 2, BACK + 0.8, 0, -1).panel(-(R - court[2]) / 2, (R - court[2]) / 2, 7, 9.3, 0); tiled(kit, [E, BACK, court[0], -8.2], 9.3, 11.1, 'z', detail, { ends: ['hip', 'open'], over: 0.4 });
  tiled(kit, [E + 4, BACK + 0.8, R - 0.3, court[1]], 9.42, 11.2, 'x', detail, { ends: ['open', 'hip'], over: 0.3 }); tiled(kit, [-W + 0.6, -15.4, W - 0.6, -0.5], 9.35, 11.9, 'x', detail, { ends: ['hip', 'hip'], over: 0 });
  for (const [x, z, y] of [[-9.4, -3.2, 12], [8.7, -3.2, 12], [-3, -14, 12.5], [6, -33.5, 12.3], [-8, -30, 12.2]]) stack(kit, x, z, 9.4, y, detail);
  // the side towards the town: windows in rows over a long terrace with one flight of steps
  const a = facade(kit, E, (BACK + REAR) / 2, -1, 0), l = (REAR - BACK) / 2, us = [-6.6, -3.3, 0, 3.3, 6.6], T = 3.2, t0 = -31.6, wide = 5.2;
  face(a, -l, l, foot, 9.2, [row(us, 0.95, 0.95, 2.1), us.map((u) => u > -1 ? hole(u, 1.1, T + 0.07, 5.6, 0) : hole(u, 1.05, 3.8, 5.35, 0)), row(us, 1, 6.75, 8.05)]); if (detail < 2) { kit.material = 'white'; a.block(-l, l, 9, 9.25, 0, 0.2); }
  const g = facade(kit, E - wide, (t0 + REAR) / 2, -1, 0), q = (REAR - t0) / 2; walk(g, q, foot, T - 0.22, row([-2.6, 0, 2.6], 1.7, 0, 2.4, 0.85), wide, wall, detail); kit.material = wall; facade(kit, E - wide / 2, t0, 0, -1).panel(-wide / 2, wide / 2, foot, T, 0);
  kit.material = 'stone'; g.block(-q, q, T - 0.22, T, 0, 0.2); kit.material = 'paving'; flat(kit, [E - wide, t0, E, REAR], T); balustrade(kit, [[E - wide + 0.1, T, REAR + 0.1], [E - wide + 0.1, T, t0 + 0.1], [E - 1.6, T, t0 + 0.1]], 0.9, detail, { posts: [0, 1, 2] }); flight(kit, E - 0.8, t0, 0, -1, T, 0.7, ground, detail);
  // the side towards the garden: first a plain stretch, then a piece that stands forward, with arches, columns, a balcony, two flights and a gable with the arms
  const c = facade(kit, R, (REAR - 30) / 2, 1, 0), P = R + 0.5, d = facade(kit, P, (BACK - 30) / 2, 1, 0), k = (-30 - BACK) / 2, doors = [-3, 0, 3], tall = row(doors, 1.3, T + 0.05, 5.9), deep = 3.1;
  face(c, -3.4, 3.4, foot, 9.2, [row([0.4], 0.95, 0.95, 2.2), row([0.4], 1.15, 3.7, 5.7), row([0.4], 0.95, 7, 8.2)]); if (detail < 2) { kit.material = 'white'; c.block(-3.4, 3.4, 9, 9.25, 0, 0.2); }
  face(d, -k, k, foot, 8.7, [row(doors, 1.5, 0.05, 2.5, 0.75), tall]); for (const o of tall) lid(d, o, detail);
  kit.material = wall; for (const [z, s] of [[-30, 1], [BACK, -1]]) facade(kit, R + 0.25, z, 0, s).panel(-0.25, 0.25, foot, 9.6, 0);
  kit.material = 'stone'; d.block(-k, k, 8.7, 9.2, -0.3, detail ? 0.3 : 0.12); if (!detail) d.block(-k, k, 9, 9.2, -0.3, 0.34); slab(d, -k, k, 9.2, 9.75, -0.3, 0); slab(d, -k, k, 9.75, 9.85, -0.36, 0.06);
  kit.material = wall; kit.tri(d.at(-2.6, 9.85, 0), d.at(2.6, 9.85, 0), d.at(0, 10.95, 0), d.out); kit.tri(d.at(-2.6, 9.85, -0.3), d.at(2.6, 9.85, -0.3), d.at(0, 10.95, -0.3), d.out.clone().negate());
  kit.material = 'stone'; if (detail < 2) { for (const s of [-1, 1]) kit.beam(d.at(s * 2.75, 9.87, -0.1), d.at(0, 11.05, -0.1), 0.5, 0.18, UP, [true, true]); shaped(d, 0, [[0.05, 10], [0.24, 10.12], [0.27, 10.55]], 0, 0.1); }
  slab(d, -k, k, T - 0.24, T, 0, deep);
  if (detail < 2) for (const u of [-k + 0.35, 0, k - 0.35]) { const p = d.at(u, 0, deep - 0.35); kit.material = 'stone'; column(kit, p.x, p.z, ground(p.x, p.z) - 0.3, T - 0.24, 0.2, detail); }
  const [p0, p1] = [d.at(-k + 0.1, T, deep - 0.12), d.at(k - 0.1, T, deep - 0.12)]; balustrade(kit, [[p0.x, T, p0.z], [p1.x, T, p1.z]], 0.9, detail);
  for (const s of [-1, 1]) { const e = d.at(s * k, 0, 0.95); flight(kit, e.x, e.z, 0, -s, T, 0.7, ground, detail); }
  // the court: small pebbles and the eight-sided tank with hollow sides
  if (detail === 2) { kit.material = wall; for (const { f, half } of courtFaces(kit, court)) f.panel(-half, half, foot, 9.3, 0); return; }
  for (const { f, half } of courtFaces(kit, court)) { const n = Math.max(2, Math.round(half * 2 / 3)), at = Array.from({ length: n }, (_, j) => -half + (j + 0.5) * half * 2 / n); face(f, -half, half, foot, 9.3, [row(at, 1.2, 0.1, 2.5, 0.6), row(at, 1.05, 3.8, 5.7)]); }
  kit.material = 'setts'; flat(kit, court, 0.05);
  if (detail) return;
  const mx = (court[0] + court[2]) / 2, mz = (court[1] + court[3]) / 2, N = 16, rim = (r: number, i: number, y: number) => { const e = i % 2 ? r * 0.8 : r; return v3(mx + Math.cos(i * Math.PI / 8) * e, y, mz + Math.sin(i * Math.PI / 8) * e); };
  for (let i = 0; i < N; i++) { const t = (i + 0.5) * Math.PI / 8, o = v3(Math.cos(t), 0, Math.sin(t)); kit.material = 'stoneOld'; kit.quad(rim(1.35, i, 0), rim(1.35, i + 1, 0), rim(1.35, i + 1, 0.6), rim(1.35, i, 0.6), o); kit.quad(rim(1.12, i, 0.6), rim(1.12, i + 1, 0.6), rim(1.35, i + 1, 0.6), rim(1.35, i, 0.6), UP); kit.quad(rim(1.12, i, 0.3), rim(1.12, i + 1, 0.3), rim(1.12, i + 1, 0.6), rim(1.12, i, 0.6), o.clone().negate()); kit.material = 'water'; kit.tri(v3(mx, 0.46, mz), rim(1.14, i, 0.46), rim(1.14, i + 1, 0.46), UP); }
}

/** The garden before the house: clipped box by the stair, and before the right wing a round basin with a scalloped rim, its mossy rock and jet. */
function garden(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  // the paved court before the stair (photograph of 4 November 2019); gravel before the hotel, a guess
  paved(kit, [-6.2, 8.75, 6.2, 15], ground, year >= 1995 ? 'setts' : 'gravel', detail, { over: 0.17, step: 3 });
  const x = 26.1, z = -3.8, y = ground(x, z), n = detail ? 10 : 32, r = (k: number, a: number, h: number) => { const t = k / n * Math.PI * 2, q = a * (1 + (detail ? 0 : 0.045 * Math.cos(8 * t))); return v3(x + Math.cos(t) * q, y + h, z + Math.sin(t) * q); };
  kit.material = 'water'; kit.fan(Array.from({ length: n }, (_, k) => r(k, 2.26, 0.24)), UP);
  if (detail === 2) return;
  kit.material = 'stoneOld';
  for (let k = 0; k < n; k++) { const t = (k + 0.5) / n * Math.PI * 2, o = v3(Math.cos(t), 0, Math.sin(t)); kit.quad(r(k, 2.5, -0.5), r(k + 1, 2.5, -0.5), r(k + 1, 2.5, 0.38), r(k, 2.5, 0.38), o); kit.quad(r(k, 2.24, 0.38), r(k + 1, 2.24, 0.38), r(k + 1, 2.5, 0.38), r(k, 2.5, 0.38), UP); if (!detail) kit.quad(r(k, 2.24, 0.1), r(k + 1, 2.24, 0.1), r(k + 1, 2.24, 0.38), r(k, 2.24, 0.38), o.clone().negate()); }
  kit.material = 'leaf'; turned(kit, x, z, [[0.62, y + 0.1], [0.66, y + 0.36], [0.46, y + 0.6], [0.16, y + 0.72]], detail ? 5 : 9);
  if (!detail) { jet(kit, v3(x, y + 0.72, z), v3(x + 0.12, y + 0.26, z + 0.7), 0.2, 2.4, 0.03); ripple(kit, v3(x + 1.2, y + 0.25, z), 0.6); }
  kit.material = 'hedge'; const bush = (x0: number, z0: number, x1: number, z1: number, h: number) => { const [a, b] = [ground(x0, z0), ground(x1, z1)]; kit.box((x0 + x1) / 2, (z0 + z1) / 2, Math.min(a, b) - 0.3, Math.max(a, b) + h, (x1 - x0) / 2, (z1 - z0) / 2); };
  for (const s of [-1, 1]) {
    bush(s < 0 ? -6.2 : 2.4, 8.1, s < 0 ? -2.4 : 6.2, 9.1, 0.85);
    for (const [a, b] of [[-4, -0.9], [0.9, 4]]) { bush(x + a, z + s * 3.7 - 0.3, x + b, z + s * 3.7 + 0.3, 0.5); bush(x + s * 3.7 - 0.3, z + a, x + s * 3.7 + 0.3, z + b, 0.5); }
  }
  bush(18, -11.4, 32.5, -10.8, 0.7);
}

/** tearsPalace: the house since 1880. size: the front with its wings, the depth to the back, up to the parapet; `at` is the middle of the front, its floor the ground before the stair. */
const tearsPalace: Builder = (kit, _, ground, detail, year) => {
  const wall = coat(year);
  front(kit, ground, detail, wall); greatStair(kit, ground, detail); terraces(kit, ground, detail, wall); wings(kit, ground, detail, wall, year); chapel(kit, ground, detail); behind(kit, ground, detail, wall); garden(kit, ground, detail, year);
};

export const LAGRIMAS_PALACE: Record<string, Builder> = { tearsPalace };
