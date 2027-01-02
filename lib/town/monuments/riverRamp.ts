import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import type { P } from '../city.ts';
import type { GroundCut } from '../groundCut.ts';
import { archAt } from '../glazing.ts';
import { facade, rail, v3, type Detail, type Facade, type MeshKit } from './modernParts.ts';

// The landing place by the iron bridge, 1888-1954: a paved slope down to the boats between two upright walls, a small house at its head,
// two flights of steps farther up the river. Plan: sheet 16 of the town plan of 1934 (alta-422) on the grid of the model, good to 2 m.
// Heights: the street behind it, the river, and the photographs gaps1-535 and coimbra-139 (1926-50). Where its lamps stood along the wall
// beyond the photographs, and how the steps were shared out, is a guess.
//
// All figures here are metres from the forum, x east, z south, and heights over the sea; `ramp` takes its own place off them.

export const RAMP = {
  /** the edge over the water: from the bridge along the foot of the house, then down beside the slope */
  outer: [[-377, 246.5], [-366.5, 253], [-348, 268], [-302, 307.5]] as P[],
  /** the wall that holds up the town's side, from the head of the slope to the first steps */
  inner: [[-341, 260], [-286.5, 311], [-289.5, 315]] as P[],
  /** behind the steps, the way through left open between the two */
  beyond: [[[-289.5, 315], [-274, 332.5]], [[-269.5, 337.5], [-248, 365], [-252.5, 369]]] as P[][],
  house: [-363.2, 250.2] as P, head: 24.2, foot: 15.8, water: 15.65,
} as const;
const { head: HEAD, foot: FOOT } = RAMP, BED = 12.9, UP = v3(0, 1, 0);
/** The street's edge comes down with the river. */
const LEVELS: [number, number][] = [[-377, 24.2], [-341, 24.2], [-318, 23.6], [-300, 23], [-286, 22.8], [-262, 22.5], [-248, 22.2]];
export const edgeLevel = (x: number) => { for (let i = 1; i < LEVELS.length; i++) if (x <= LEVELS[i][0]) { const [[a, h], [b, k]] = [LEVELS[i - 1], LEVELS[i]]; return h + (k - h) * Math.max(0, (x - a) / (b - a)); } return LEVELS[LEVELS.length - 1][1]; };
/** How wide a strip of the street this draws behind its walls. The land has a height every 7 m only and turns an upright bank into a slope of some 10 m: that lies hidden under the strip. */
const STREET = 11;
const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** To the right hand of the way from a to b, looking down on the map: towards the river. */
const beside = (a: P, b: P, d: number): P => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l * d, (b[0] - a[0]) / l * d]; };
const plus = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];

/** The line of the walls as the street meets it, past the head of the slope. */
const LINE: P[] = [RAMP.outer[0], RAMP.outer[1], plus(RAMP.inner[0], [-13, -11]), RAMP.inner[0], RAMP.inner[1], RAMP.beyond[0][1], RAMP.beyond[1][0], RAMP.beyond[1][1]];
/** A point of it moved `d` towards the town; at a bend both strips share it. */
const back = (i: number, d: number): P => {
  const sides = [i, i + 1].filter((k) => k > 0 && k < LINE.length).map((k) => beside(LINE[k - 1], LINE[k], -1)), x = sides.reduce((sum, n) => sum + n[0], 0) / sides.length, z = sides.reduce((sum, n) => sum + n[1], 0) / sides.length, l = Math.hypot(x, z);
  return plus(LINE[i], [x * d / l / Math.max(l, 0.7), z * d / l / Math.max(l, 0.7)]);
};
const strip = (i: number, d: number): GroundCut['ring'] => [LINE[i - 1], LINE[i], back(i, d), back(i - 1, d)];
/** Where the hillside is left out: the head of the slope, the slope, and the strips. */
export const rampCuts: GroundCut[] = [
  [RAMP.outer[1], RAMP.outer[2], RAMP.inner[0], plus(RAMP.inner[0], [-13, -11])] as GroundCut['ring'],
  [plus(RAMP.outer[2], [-0.4, 0.4]), plus(RAMP.outer[3], [-0.4, 0.4]), RAMP.inner[1], RAMP.inner[0]] as GroundCut['ring'],
  [RAMP.inner[1], RAMP.inner[2], mix(RAMP.inner[2], RAMP.beyond[0][1], 0.5), RAMP.beyond[0][1]] as GroundCut['ring'],
  ...LINE.slice(1).map((_, i) => strip(i + 1, STREET - 0.5)),
].map((ring) => ({ from: 1888, to: 1955, above: -1e4, ring }));

export const riverRamp: Builder = (kit, it, ground, detail) => {
  const [X, Z] = it.at, F = it.floor ?? 0, own = ([x, z]: P): P => [x - X, z - Z], y = (h: number) => h - F;
  const side = (p: P, q: P): Facade => { const [a, b] = [own(p), own(q)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -(b[1] - a[1]) / l, (b[0] - a[0]) / l); };
  const long = (p: P, q: P) => Math.hypot(q[0] - p[0], q[1] - p[1]) / 2, at = (p: P, h: number) => { const [x, z] = own(p); return v3(x, y(h), z); };
  const flat = (matter: string, ring: readonly (readonly [P, number])[]) => { kit.material = matter; for (let i = 1; i + 1 < ring.length; i++) kit.tri(at(...ring[0]), at(...ring[i]), at(...ring[i + 1]), UP); };
  /** An upright wall of rough stone under a coping, its top from h to k; an iron rail on it, and lamps. */
  const wall = (p: P, q: P, h: number, k: number, o: { rail?: boolean; lamps?: number; foot?: number; back?: boolean } = {}) => {
    const f = side(p, q), l = long(p, q), foot = y(o.foot ?? BED), [a, b] = [y(h), y(k)], T = 0.55;
    kit.material = 'rubbleGrey'; kit.quad(f.at(-l, foot, 0), f.at(l, foot, 0), f.at(l, b - 0.3, 0), f.at(-l, a - 0.3, 0), f.out);
    if (o.back) kit.quad(f.at(-l, foot, -T), f.at(l, foot, -T), f.at(l, b, -T), f.at(-l, a, -T), f.out.clone().negate());
    kit.material = 'stone'; kit.quad(f.at(-l, a - 0.3, 0.1), f.at(l, b - 0.3, 0.1), f.at(l, b, 0.1), f.at(-l, a, 0.1), f.out); kit.quad(f.at(-l, a, 0.1), f.at(l, b, 0.1), f.at(l, b, -T), f.at(-l, a, -T), UP);
    if (detail === 0) kit.quad(f.at(-l, a - 0.3, 0.1), f.at(l, b - 0.3, 0.1), f.at(l, b - 0.3, 0), f.at(-l, a - 0.3, 0), v3(0, -1, 0));
    for (const [u, s, h0] of [[-l, -1, a], [l, 1, b]] as const) kit.quad(f.at(u, foot, 0), f.at(u, foot, -T), f.at(u, h0, -T), f.at(u, h0, 0), f.at(s, 0, 0).sub(f.at(0, 0, 0)));
    if (detail === 2) return;
    if (o.rail) { const n = Math.max(1, Math.ceil(2 * l / 12)); for (let i = 0; i < n; i++) { const u0 = -l + 2 * l * i / n, u1 = -l + 2 * l * (i + 1) / n; rail(f, u0, u1, a + (b - a) * (i + 0.5) / n, 0.95, -0.22, 'iron', detail, false); } }
    for (let i = 0; i < (o.lamps ?? 0); i++) { const u = -l + 2 * l * (i + 0.5) / o.lamps!, p = f.at(u, 0, -0.22); lamp(kit, p.x, p.z, a + (b - a) * (u + l) / (2 * l), detail); }
  };
  const [o0, o1, o2, o3] = RAMP.outer, [i0, i1, i2] = RAMP.inner;
  wall(o0, o1, edgeLevel(o0[0]) + 0.25, HEAD + 0.25, { rail: true, back: true }); wall(o1, o2, HEAD + 0.25, HEAD + 0.25, { back: true });
  wall(o2, o3, HEAD + 0.25, FOOT + 0.3, { back: true });
  // the slope: paved, a little flatter at its foot
  const n = [8, 4, 2][detail], fall = (t: number) => HEAD - (HEAD - FOOT) * (t + 0.07 * Math.sin(Math.PI * t)), low: P = [-296, 302.1];
  for (let i = 0; i < n; i++) { const [t, s] = [i / n, (i + 1) / n]; flat('cobbles', [[mix(o2, o3, t), fall(t)], [mix(o2, o3, s), fall(s)], [mix(i0, low, s), fall(s)], [mix(i0, low, t), fall(t)]]); }
  kit.material = 'stoneOld'; { const f = side(low, o3), l = long(low, o3), g = facade(kit, f.at(0, 0, 0).x, f.at(0, 0, 0).z, -f.out.x, -f.out.z); for (const w of [f, g]) kit.quad(w.at(-l, y(BED), 0), w.at(l, y(BED), 0), w.at(l, y(FOOT), 0), w.at(-l, y(FOOT), 0), w.out); }
  // the ground at the head of it, before the small house
  flat('earth', [[o1, HEAD], [o2, HEAD], [i0, HEAD], [plus(i0, [-13, -11]), HEAD]]);
  // the town's side: high walls, the street's edge along them
  for (const [p, q, lamps] of [[i0, i1, 3], [i1, i2, 0], [...RAMP.beyond[0], 1], [RAMP.beyond[1][0], RAMP.beyond[1][1], 1], [RAMP.beyond[1][1], RAMP.beyond[1][2], 0]] as [P, P, number][]) wall(p, q, edgeLevel(p[0]) + 0.15, edgeLevel(q[0]) + 0.15, { rail: true, lamps, back: true });
  flat('earth', [[i1, edgeLevel(i1[0])], [i2, edgeLevel(i2[0])], [RAMP.beyond[0][1], edgeLevel(RAMP.beyond[0][1][0])]]);
  for (let i = 1; i < LINE.length; i++) {
    const [p, q, r, o] = strip(i, STREET), m = detail === 2 ? 1 : Math.max(1, Math.round(long(p, q) / 8));
    for (let k = 0; k < m; k++) { const [a, b, c, d] = [mix(p, q, k / m), mix(p, q, (k + 1) / m), mix(o, r, (k + 1) / m), mix(o, r, k / m)]; 
      // its far edge comes down to the land there, and a little into it
      const [near, far] = [[d, a], [c, b]].map(([e, w]) => Math.min(edgeLevel(w[0]), Math.max(edgeLevel(w[0]) - 1.5, F + ground(...own(e)) + 0.03))), n = beside(p, q, -1);
      flat('earth', [[a, edgeLevel(a[0])], [b, edgeLevel(b[0])], [c, far], [d, near]]);
      kit.material = 'earth'; kit.quad(at(d, near - 1), at(c, far - 1), at(c, far), at(d, near), v3(n[0], 0, n[1]));
    }
  }
  // both ends of the strip, down into the land
  for (const [i, j] of [[0, 1], [LINE.length - 1, LINE.length - 2]]) {
    const p = LINE[i], q = back(i, STREET), h = edgeLevel(p[0]), far = Math.min(h, Math.max(h - 1.5, F + ground(...own(q)) + 0.03)); kit.material = 'rubbleGrey';
    kit.quad(at(p, BED), at(q, BED), at(q, far), at(p, h), v3(p[0] - LINE[j][0], 0, p[1] - LINE[j][1]));
  }
  // two flights away from one landing
  const [, a1] = RAMP.beyond[0] as [P, P], [b0] = RAMP.beyond[1], W = 4.4, top = edgeLevel(-272), out = beside(a1, b0, W);
  flat('stone', [[a1, top], [b0, top], [plus(b0, out), top], [plus(a1, out), top]]);
  { const p = plus(a1, out), q = plus(b0, out), f = side(p, q), l = long(p, q); kit.material = 'rubbleGrey'; f.panel(-l, l, y(BED), y(top), 0); if (detail < 2) rail(f, -l, l, y(top), 0.95, -0.15, 'iron', detail, false); }
  for (const [p, q] of [[a1, [-290.5, 314] as P], [b0, [-253.5, 357.8] as P]] as const) {
    const [r, w] = [mix(p, q, 0), beside(p === a1 ? q : p, p === a1 ? p : q, W)], N = [40, 12, 1][detail], l = Math.hypot(q[0] - r[0], q[1] - r[1]), dir: P = [(q[0] - r[0]) / l, (q[1] - r[1]) / l], drop = top - RAMP.water + 0.2;
    const step = (i: number): P => mix(r, q, i / N);
    for (let i = 0; i < N; i++) {
      const [a, b] = [step(i), step(i + 1)], h = top - drop * (i + (detail === 2 ? 0 : 1)) / N, k = detail === 2 ? top - drop : h;
      flat('stone', [[a, h], [b, k], [plus(b, w), k], [plus(a, w), h]]);
      kit.material = 'rubbleGrey'; kit.quad(at(plus(a, w), BED), at(plus(b, w), BED), at(plus(b, w), k), at(plus(a, w), h), v3(w[0], 0, w[1]));
      if (detail < 2) { kit.material = 'stoneOld'; kit.quad(at(a, h), at(plus(a, w), h), at(plus(a, w), h + drop / N), at(a, h + drop / N), v3(dir[0], 0, dir[1])); }
    }
    kit.material = 'rubbleGrey'; kit.quad(at(q, BED), at(plus(q, w), BED), at(plus(q, w), top - drop), at(q, top - drop), v3(dir[0], 0, dir[1]));
    // a flight turns a little from the landing: the wedge between their fronts
    { const c = plus(r, out), d = plus(r, w), m: P = [c[0] + d[0] - 2 * r[0], c[1] + d[1] - 2 * r[1]]; flat('stone', [[r, top], [c, top], [d, top]]); kit.material = 'rubbleGrey'; kit.quad(at(c, BED), at(d, BED), at(d, top), at(c, top), v3(m[0], 0, m[1])); }
  }
  house(kit, own(RAMP.house), y(HEAD), detail);
};

/** A globe of milk glass on a short white post. */
function lamp(kit: MeshKit, x: number, z: number, y: number, detail: Detail) {
  kit.material = 'limeAsh'; turned(kit, x, z, detail ? [[0.09, y], [0.09, y + 2.4]] : [[0.2, y], [0.2, y + 0.35], [0.1, y + 0.45], [0.07, y + 2.25], [0.13, y + 2.4]], detail ? 4 : 8);
  kit.material = 'white'; turned(kit, x, z, detail ? [[0.02, y + 2.4], [0.25, y + 2.65], [0.02, y + 2.9]] : [[0.1, y + 2.4], [0.23, y + 2.53], [0.27, y + 2.68], [0.2, y + 2.86], [0.02, y + 2.94]], detail ? 5 : 10);
}
/**
 * The small house by the bridge, off gaps1-535: 5 m each way (the plan says the same) and 4.6 m to the eaves, by the man beside it. White; an arched
 * window between two narrow ones in each side, wide eaves, a hipped roof. The door, on the side away from the river, is a guess.
 */
function house(kit: MeshKit, [x, z]: P, y: number, detail: Detail) {
  const a = 40 * Math.PI / 180, H = 2.5, E = 4.6, c = Math.cos(a), s = Math.sin(a), p = (u: number, w: number, h: number) => v3(x + c * u - s * w, y + h, z + s * u + c * w);
  for (const [k, [nx, nz]] of ([[-s, c], [c, s], [s, -c], [-c, -s]] as const).entries()) {
    const f = facade(kit, x + nx * H, z + nz * H, nx, nz), door = k === 2; kit.material = 'white'; f.panel(-H, H, y - 1, y + E, 0);
    if (detail === 2) continue;
    kit.material = 'stone'; f.block(-H, H, y - 1, y + 0.4, 0, 0.07); f.block(-H, H, y + E - 0.3, y + E, 0, 0.12);
    const o = { u: 0, half: 0.55, y0: y + (door ? 0.4 : 0.85), spring: y + 2.85, rise: 0.3 };
    kit.material = door ? 'door' : 'glass'; f.fill(o, 0.03, 6);
    kit.material = 'glass'; for (const u of [-1.35, 1.35]) f.panel(u - 0.21, u + 0.21, y + 1.05, y + 2.8, 0.03);
    if (detail === 1) continue;
    kit.material = 'stone'; f.surround(o, 0.13, 0.07, 6); if (!door) f.block(-0.8, 0.8, y + 0.7, y + 0.85, 0, 0.14);
    for (const u of [-1.35, 1.35]) f.block(u - 0.3, u + 0.3, y + 0.92, y + 1.05, 0, 0.1);
    kit.material = 'white';
    if (!door) { for (const u of [-0.18, 0.18]) f.panel(u - 0.02, u + 0.02, o.y0, archAt(o, 6, u), 0.05); for (const h of [1.5, 2.15, 2.8]) f.panel(-0.55, 0.55, y + h, y + h + 0.05, 0.05); }
    for (const u of [-1.35, 1.35]) for (const h of [1.6, 2.2]) f.panel(u - 0.21, u + 0.21, y + h, y + h + 0.05, 0.05);
  }
  const O = H + 0.5, q = [p(-O, -O, E), p(O, -O, E), p(O, O, E), p(-O, O, E)], top = p(0, 0, E + 1.15); kit.material = 'tile';
  for (let i = 0; i < 4; i++) { const [m, n] = [q[i], q[(i + 1) % 4]]; kit.tri(m, n, top, m.clone().add(n).multiplyScalar(0.5).sub(p(0, 0, E - 1.5))); }
  kit.material = 'timber'; kit.quad(q[0], q[1], q[2], q[3], v3(0, -1, 0));
}
export const RIVER_RAMP_KINDS = { riverRamp };
