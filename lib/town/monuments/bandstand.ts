import { turned, type Profile } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { facade, steps, v3, type Facade, type MeshKit } from './modernParts.ts';

// The iron bandstand of 1904, drawn by Silva Pinto and forged by João Gaspar; on the avenue by the river until 1934, in the park since.
// Plan and heights off the laser survey of 2024: eaves 5.85 m over the ground, floor 1.5, the ball 9.7. The rest off a photograph of 2007
// (library/coimbra/photos/commons/parque-manuel-braga/coreto-2007.jpg), whose camera was worked out on those points (good to about 4 cm on the near side),
// and a postcard of the avenue (delcampe-378838641): sites/coimbra-timeline/dossiers/bandstand.md.
//
// look.base 'stone': the foot faced with broken stone, as in the park; without it the plain plastered foot of the avenue.

type P = readonly [number, number];
/** An octagon with a side to the front. */
const EIGHT = Math.PI / 8, IN = Math.cos(EIGHT), UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
const FLOOR = 1.5, EAVES = 5.72, CEILING = 5.88, RIM = 5.86, BODY = 3.63, POSTS = 3.35, EDGE = 4.4;
const STAIR = 0.8;
/** The dome from its spring to the skirt of the cap, and the cap: corner radius and height. The laser points (2024) lie on the sides, at 0.955 of these radii on the mean. */
const BOWL: Profile = [[3.12, 5.98], [3.02, 6.3], [2.86, 6.65], [2.64, 6.95], [2.38, 7.2], [2.06, 7.45], [1.66, 7.7], [1.09, 7.96]];
const CAP: Profile = [[1.1, 7.9], [1.05, 8.17], [0.74, 8.2], [0.66, 8.32], [0.68, 8.42], [0.8, 8.54], [0.81, 8.62], [0.88, 8.63], [0.89, 8.71], [0.97, 8.74], [1, 8.84], [0.95, 8.96], [0.66, 9.16], [0.3, 9.34]];

/** A flat strip of iron bent along a line in a face, seen from both sides. */
function strip(f: Facade, line: readonly P[], d: number, wide = 0.028) {
  const { kit, at, out } = f, back = out.clone().negate(), h = wide / 2;
  const off = line.map((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l * h, (b[0] - a[0]) / l * h]; });
  for (let i = 1; i < line.length; i++) {
    const [p, q, m, n] = [line[i - 1], line[i], off[i - 1], off[i]], four = [at(p[0] - m[0], p[1] - m[1], d), at(q[0] - n[0], q[1] - n[1], d), at(q[0] + n[0], q[1] + n[1], d), at(p[0] + m[0], p[1] + m[1], d)] as const;
    kit.quad(...four, out); kit.quad(...four, back);
  }
}
/** Part of a ring round (u, y), from the angle a on through `sweep`. */
const hoop = (u: number, y: number, r: number, a: number, sweep: number, n: number): P[] => Array.from({ length: n + 1 }, (_, i): P => [u + Math.cos(a + sweep * i / n) * r, y + Math.sin(a + sweep * i / n) * r]);
/** A scroll: a curl of `turns` round (u, y), wound the way of `hand`, from radius r inwards, begun at the angle a. */
const curl = (u: number, y: number, r: number, a: number, turns: number, hand: number, n: number): P[] => Array.from({ length: n + 1 }, (_, i): P => { const t = i / n, s = r * (1 - 0.68 * t), b = a + hand * t * turns * Math.PI * 2; return [u + Math.cos(b) * s, y + Math.sin(b) * s]; });
/** A petal of plate: a diamond from its stalk towards the angle a. */
function petal(f: Facade, u: number, y: number, a: number, long: number, wide: number, d: number) {
  const { kit, at, out } = f, c = Math.cos(a), s = Math.sin(a), four = [at(u, y, d), at(u + c * long * 0.6 - s * wide / 2, y + s * long * 0.6 + c * wide / 2, d), at(u + c * long, y + s * long, d), at(u + c * long * 0.6 + s * wide / 2, y + s * long * 0.6 - c * wide / 2, d)] as const;
  kit.quad(...four, out); kit.quad(...four, out.clone().negate());
}
/** A vine leaf of plate, its stalk at (u, y): a long lobe towards the angle a and one to each side. */
function vine(f: Facade, u: number, y: number, a: number, long: number, d: number) {
  const { kit, at, out } = f, back = out.clone().negate(), p = (b: number, r: number) => at(u + Math.cos(a + b) * r * long, y + Math.sin(a + b) * r * long, d), root = p(0, 0);
  for (const n of [out, back]) { kit.quad(root, p(0.36, 0.68), p(0, 1), p(-0.36, 0.68), n); for (const s of [-1, 1]) kit.tri(root, p(s * 0.3, 0.6), p(s * 0.86, 0.95), n); }
}

/** The cast lace on the edge of the roof, one side from corner to corner: a lyre between scrolls, a line that falls from it with scrolls and leaves below, an S of scrolls and half a pointed arch at each corner. */
function crest(f: Facade, half: number, y: number, detail: number) {
  const on = (s: number, line: readonly P[]) => line.map(([u, v]): P => [s * u, y + v]);
  strip(f, [[-half, y + 0.02], [half, y + 0.02]], 0, 0.035);
  for (const s of [-1, 1]) {
    if (detail) {
      strip(f, on(s, [[0, 0.48], [0.28, 0.45], [0.25, 0.05]]), 0, 0.05); strip(f, on(s, [[0.36, 0.05], [0.47, 0.36], [1.26, 0.07]]), 0, 0.045); strip(f, on(s, [[0.5, 0.04], [0.66, 0.24], [0.84, 0.04]]), 0, 0.045);
      strip(f, on(s, [[1.3, 0.04], [1.4, 0.26], [1.5, 0.05]]), 0, 0.045); strip(f, on(s, [[half - 0.1, 0.03], [half, 0.46]]), 0, 0.05); continue;
    }
    strip(f, on(s, [[0, 0.485], [0.2, 0.487], [0.31, 0.42], [0.3, 0.33], [0.23, 0.26], [0.31, 0.16], [0.22, 0.05], [0.05, 0.06]]), 0, 0.036);
    strip(f, on(s, [[0.05, 0.14], [0.135, 0.54]]), 0.01, 0.04);
    strip(f, on(s, [[0.4, 0.05], [0.35, 0.2], [0.41, 0.33], [0.53, 0.365], [0.78, 0.275], [1.03, 0.16], [1.26, 0.07]]), 0, 0.036);
    strip(f, on(s, curl(0.5, 0.2, 0.115, Math.PI * 0.6, 1, -1, 6)), 0, 0.03); strip(f, on(s, curl(0.76, 0.135, 0.095, Math.PI * 0.5, 1, 1, 5)), 0, 0.028); strip(f, on(s, curl(0.99, 0.095, 0.065, Math.PI * 0.5, 0.8, -1, 3)), 0, 0.026);
    strip(f, on(s, [[1.26, 0.07], [1.32, 0.09], [1.3, 0.19], [1.34, 0.26], [1.42, 0.28], [1.49, 0.23], [1.5, 0.14], [1.44, 0.07], [1.37, 0.08]]), 0, 0.036);
    // half a pointed arch with a flower on it: the next side draws the other half
    strip(f, on(s, [[half - 0.09, 0.03], [half - 0.105, 0.16], [half - 0.06, 0.28], [half, 0.36]]), 0, 0.036); petal(f, s * half, y + 0.33, Math.PI / 2 + s * 0.3, 0.16, 0.08, 0);
    vine(f, s * 0.62, y + 0.19, Math.PI / 2 + s * 0.3, 0.13, 0); vine(f, s * 0.88, y + 0.08, Math.PI / 2 + s * 0.3, 0.12, 0);
  }
  if (detail) return;
  for (let i = 0; i < 4; i++) strip(f, [[(i - 1.5) * 0.018, y + 0.13], [(i - 1.5) * 0.034, y + 0.64]], 0.004, 0.008);
  vine(f, 0, y + 0.03, Math.PI / 2, 0.14, 0.014);
}

/** One side of the railing, `gap` left open in its middle: bars 0.21 m apart, a ring with a vine leaf over each room between them, an arch with a leaf under it. */
function fence(f: Facade, half: number, gap: number, detail: number) {
  const y = FLOOR, { kit } = f;
  for (const [a, b] of (gap ? [[-half, -gap], [gap, half]] : [[-half, half]]) as P[]) {
    kit.material = 'lead';
    if (detail) { strip(f, [[a, y + 0.12], [b, y + 0.12]], 0, 0.05); strip(f, [[a, y + 0.93], [b, y + 0.93]], 0, 0.06); const n = Math.round((b - a) / 0.62); for (let i = 1; i < n; i++) { const u = a + (b - a) * i / n; strip(f, [[u, y + 0.1], [u, y + 0.93]], 0, 0.035); } continue; }
    f.block(a, b, y + 0.92, y + 0.95, -0.025, 0.025); kit.quad(f.at(a, y + 0.92, -0.025), f.at(b, y + 0.92, -0.025), f.at(b, y + 0.95, -0.025), f.at(a, y + 0.95, -0.025), f.out.clone().negate());
    for (const v of [0.09, 0.67]) strip(f, [[a, y + v], [b, y + v]], 0, 0.024);
    const n = Math.max(1, Math.round((b - a) / 0.208)), w = (b - a) / n;
    for (let i = 0; i <= n; i++) {
      const u = a + w * i, m = u + w / 2; kit.material = 'lead'; strip(f, [[u, y], [u, y + 0.93]], 0, 0.026);
      if (i % 2) { kit.material = 'ironGreen'; vine(f, u, y + 0.53, Math.PI / 2, 0.15, 0.012); kit.material = 'lead'; }
      if (i === n) break;
      strip(f, hoop(m, y + 0.795, w * 0.47, i % 2 ? 0.5 : Math.PI - 0.5, i % 2 ? 5.2 : -5.2, 6), 0, 0.018); strip(f, hoop(m, y + 0.17, w * 0.5, 0, Math.PI, 4), 0, 0.02);
      kit.material = 'ironGreen'; vine(f, m, y + (i % 2 ? 0.76 : 0.72), Math.PI / 2 + (i % 2 ? 0.5 : 0), i % 2 ? 0.12 : 0.17, 0.012); vine(f, m, y + 0.1, Math.PI / 2, 0.13, 0.008);
    }
  }
}

/** Under the eaves from post to post: a row of six rings with a leaf in each, below it scrolls between two bright rosettes, a tie rod and a low arch. */
function garland(f: Facade, half: number, detail: number) {
  const { kit } = f, w = half / 3; kit.material = 'lead';
  strip(f, [[-half, 5.84], [half, 5.84]], 0, 0.08); strip(f, [[-half, 5.46], [half, 5.46]], 0, 0.028); strip(f, [[-half, 5.265], [half, 5.265]], 0, 0.02);
  for (const s of [-1, 1]) strip(f, detail ? [[s * half, 4.98], [s * 1, 5.19], [s * 0.6, 5.26]] : [[s * half, 4.98], [s * 1.13, 5.1], [s * 0.98, 5.185], [s * 0.78, 5.24], [s * 0.5, 5.262]], 0, 0.03);
  if (detail) { strip(f, Array.from({ length: 7 }, (_, i): P => [-half + w * i, i % 2 ? 5.8 : 5.48]), 0, 0.03); return; }
  for (let i = 0; i < 6; i++) { kit.material = 'lead'; const u = -half + w * (i + 0.5), s = i < 3 ? 1 : -1; strip(f, hoop(u, 5.65, w * 0.485, Math.PI / 8, Math.PI * 2, 8), 0, 0.02); kit.material = 'ironGreen'; vine(f, u + s * 0.13, 5.74, Math.PI * (s > 0 ? 1.25 : 1.75), 0.2, 0.01); }
  for (const s of [-1, 1]) {
    kit.material = 'lead'; strip(f, hoop(s * 1.04, 5.335, 0.115, 0.3, Math.PI * 2, 6), 0, 0.018); strip(f, curl(s * 0.66, 5.36, 0.09, s > 0 ? 0 : Math.PI, 1.1, s, 6), 0, 0.018);
    kit.material = 'leafLime'; for (let i = 0; i < 5; i++) petal(f, s * 1.04, 5.335, Math.PI * (0.5 + i * 0.4), 0.105, 0.062, 0.012);
  }
  kit.material = 'lead'; strip(f, [[-0.27, 5.27], [-0.19, 5.4], [0, 5.45], [0.19, 5.4], [0.27, 5.27]], 0, 0.018); kit.material = 'ironGreen'; vine(f, 0, 5.44, -Math.PI / 2, 0.15, 0.01);
}

/** The flourish on the top: a rod with three looped ribbons to each of four sides. */
function finial(kit: MeshKit, z: number, detail: number) {
  turned(kit, 0, z, [[0.07, 9.7], [0.07, 9.84], [0.02, 9.9], [0.016, 11.12], [0.05, 11.14], [0, 11.18]], 4);
  const loops: P[][] = [[[0.01, 10.12], [0.04, 10.44], [0.15, 10.6], [0.3, 10.66], [0.41, 10.57], [0.4, 10.42], [0.3, 10.32], [0.17, 10.31], [0.17, 10.2]],
    [[0.01, 10.3], [0.13, 10.5], [0.2, 10.66], [0.29, 10.84], [0.21, 10.96], [0.11, 10.88], [0.15, 10.72]], [[0.02, 10.34], [0.13, 10.47], [0.26, 10.4], [0.32, 10.2], [0.28, 10.06], [0.13, 10.12], [0.11, 10.02], [0.14, 9.91]]];
  for (const [nx, nz] of [[0, 1], [1, 0]]) { const f = facade(kit, 0, z, nx, nz); for (const s of [-1, 1]) for (const l of loops) strip(f, l.filter((_, i) => !detail || i % 4 === 0).map(([u, y]): P => [s * u, y]), 0, 0.026); }
}

export const bandstand: Builder = (kit, it, ground, detail) => {
  const z = -it.size[1] / 2, low = Math.min(0, ...[[0, 0], [-3, 0], [3, 0], [0, 3], [0, -3]].map(([x, d]) => ground(x, z + d))) - 0.8, faced = it.look?.base === 'stone';
  const wall = faced ? 'rubbleWarm' : 'plaster', trim = faced ? 'dressed' : 'stoneOld';
  const face = (k: number, r: number) => { const a = Math.PI / 2 + k * Math.PI / 4; return facade(kit, Math.cos(a) * r, z + Math.sin(a) * r, Math.cos(a), Math.sin(a)); }, side = (r: number) => r * Math.sin(EIGHT);
  const post = (k: number, r: number, y: number) => { const a = Math.PI / 2 + EIGHT + k * Math.PI / 4; return v3(Math.cos(a) * r, y, z + Math.sin(a) * r); };
  // the foot: a flat side between piers at the corners, a moulding under the floor
  kit.material = wall; turned(kit, 0, z, [[BODY - 0.05, low], [BODY - 0.05, FLOOR - 0.13]], 8, EIGHT);
  kit.material = trim; turned(kit, 0, z, detail === 2 ? [[BODY - 0.05, FLOOR - 0.13], [BODY + 0.1, FLOOR - 0.13], [BODY + 0.1, FLOOR]] : [[BODY - 0.05, FLOOR - 0.16], [BODY + 0.03, FLOOR - 0.12], [BODY + 0.1, FLOOR - 0.09], [BODY + 0.1, FLOOR]], 8, EIGHT);
  if (detail < 2) for (let k = 0; k < 8; k++) { const f = face(k, (BODY - 0.05) * IN), h = side(BODY - 0.05); for (const s of [-1, 1]) f.block(s > 0 ? h - 0.24 : -h - 0.012, s > 0 ? h + 0.012 : -h + 0.24, low, FLOOR - 0.12, 0, 0.035, false, false); f.block(-h, h, low, 0.12, 0, 0.05, true, false); }
  kit.material = trim; steps(face(0, BODY * IN), 0, STAIR, FLOOR, ground, detail, { landing: 0.29, run: 0.28, spread: false });
  // eight thin posts, thicker beside the railing, with a moulded head
  kit.material = 'lead';
  for (let k = 0; k < 8; k++) {
    const q = post(k, POSTS, 0);
    if (detail === 2) { turned(kit, q.x, q.z, [[0.07, FLOOR], [0.07, CEILING]], 3, 0, 'open'); continue; }
    turned(kit, q.x, q.z, detail ? [[0.1, FLOOR], [0.1, FLOOR + 1.02], [0.055, FLOOR + 1.14], [0.055, CEILING]]
      : [[0.13, FLOOR], [0.13, FLOOR + 0.1], [0.085, FLOOR + 0.18], [0.077, FLOOR + 0.86], [0.12, FLOOR + 0.93], [0.12, FLOOR + 1.04], [0.062, FLOOR + 1.14], [0.053, 4.5], [0.088, 4.6], [0.088, 4.7], [0.05, 4.78], [0.05, CEILING]], detail ? 4 : 5, 0, 'open');
  }
  if (detail < 2) for (let k = 0; k < 8; k++) {
    fence(face(k, POSTS * IN), side(POSTS) - 0.07, k === 0 ? STAIR : 0, detail); garland(face(k, POSTS * IN), side(POSTS) - 0.05, detail);
    // a bracket out to the corner of the roof, a rosette and a leaf in the room over it
    const a = Math.PI / 2 + EIGHT + k * Math.PI / 4, g = facade(kit, 0, z, -Math.sin(a), Math.cos(a)), hand = Math.sign(g.at(1, 0, 0).x * Math.cos(a) + (g.at(1, 0, 0).z - z) * Math.sin(a)) || 1, n = detail ? 3 : 6;
    kit.material = 'lead'; strip(g, Array.from({ length: n + 1 }, (_, i): P => { const t = i / n * Math.PI / 2; return [hand * (POSTS + (EDGE - 0.12 - POSTS) * (1 - Math.cos(t))), 5 + (EAVES - 4.98) * Math.sin(t)]; }), 0, 0.034);
    if (!detail) { kit.material = 'leafLime'; for (let i = 0; i < 5; i++) petal(g, hand * (POSTS + 0.17), 5.62, Math.PI * (0.5 + i * 0.4), 0.105, 0.062, 0.01); kit.material = 'ironGreen'; vine(g, hand * (POSTS + 0.34), 5.72, hand > 0 ? -0.25 : Math.PI + 0.25, 0.2, 0.01); }
  }
  // the roof: a dark ceiling with a rib from each post to the middle, a wide flat edge that takes the lace, the dome behind it with a stepped cap
  kit.material = 'slate'; kit.fan(Array.from({ length: 8 }, (_, k) => post(k, POSTS, CEILING)), DOWN);
  for (let k = 0; k < 8; k++) kit.quad(post(k, EDGE - 0.04, EAVES), post(k + 1, EDGE - 0.04, EAVES), post(k + 1, POSTS, CEILING), post(k, POSTS, CEILING), DOWN);
  if (!detail) for (let k = 0; k < 4; k++) { const a = Math.PI / 2 + EIGHT + k * Math.PI / 4; kit.material = 'iron'; strip(facade(kit, 0, z, -Math.sin(a), Math.cos(a)), [[-POSTS, CEILING - 0.03], [POSTS, CEILING - 0.03]], 0, 0.06); }
  kit.material = 'ironGreen'; turned(kit, 0, z, detail === 2 ? [[EDGE, EAVES - 0.04], [EDGE, RIM]] : [[EDGE - 0.06, EAVES - 0.03], [EDGE, EAVES - 0.03], [EDGE, RIM - 0.05], [EDGE + 0.04, RIM - 0.03], [EDGE + 0.04, RIM], [EDGE - 0.06, RIM + 0.01]], 8, EIGHT, 'open');
  if (detail < 2) { for (let k = 0; k < 8; k++) crest(face(k, (EDGE - 0.05) * IN), side(EDGE - 0.05), RIM, detail); finial(kit, z, detail); }
  kit.material = 'lead'; turned(kit, 0, z, [[EDGE - 0.05, RIM], ...BOWL.filter((_, i) => !detail || i % [1, 2, 4][detail] === 0 || i === 7)], 8, EIGHT, 'open');
  turned(kit, 0, z, detail === 2 ? [[1.09, 7.96], [0.99, 8.75], [0.3, 9.34], [0, 9.72]] : detail ? CAP.filter((_, i) => !i || i % 2 === 1) : CAP, 8, EIGHT, 'open');
  if (detail < 2) turned(kit, 0, z, detail ? [[0.29, 9.3], [0.3, 9.55], [0, 9.72]] : [[0.25, 9.31], [0.25, 9.35], [0.31, 9.41], [0.325, 9.49], [0.3, 9.58], [0.2, 9.66], [0, 9.72]], detail ? 6 : 10);
};
