import type { Builder } from '../build.ts';
import { facade, footOf, v3, type Detail, type Facade, type MeshKit } from './modernParts.ts';
import { alentejo } from './pequenitosAlentejo.ts';
import { EAST_ORIGIN } from './pequenitosEastPlan.ts';
import { bud, DOWN, face, group, thick, turned, tube, UP } from './pequenitosParts.ts';
import { ASHLAR, band, ball, disc, pad, pierced, sheet, strand } from './pequenitosPatioParts.ts';

/*
 * The east row of the park: the pavilions of Ribatejo and Alentejo, built with the rest of the court in 1940-50. The postcard delcampe-556636982 looks along it from the north gate, two photographs of 2020 from the
 * south and from the west; their cameras were solved together with the corners they share and the laser survey of 2024 (dossiers/today/portugal-dos-pequenitos, nº 1098).
 * In the axes of the park: u to the east, v to the south, heights over its paths.
 * Not seen on any of them, and so left plain: the backs to the east, the rooms behind the two open courts, the north side.
 */
export type East = { kit: MeshKit; detail: Detail; foot: number; year: number; g: ReturnType<typeof group>; X: (u: number) => number; Z: (v: number) => number; n: (a: number, b: number, c: number) => number };
/** The paler stone of the cube, the arches and the window. */
const TRIM = 'stone', TAU = Math.PI * 2;

/** Merlons of Ribatejo: a block that draws in above its shoulders from all four sides. `w` wide, `t` thick, their front on the face. */
function spiked(f: Facade, at: readonly number[], w: number, t: number, y0: number, y1: number, y2: number, detail: Detail) {
  const { kit } = f; for (const u of at) {
    const R = (a: number, d0: number, d1: number, y: number) => [f.at(u - a, y, d1), f.at(u + a, y, d1), f.at(u + a, y, d0), f.at(u - a, y, d0)], low = R(w / 2, -t, 0, y0 - 0.02), mid = R(w / 2, -t, 0, y1), top = R(w * 0.25, -t * 0.78, -t * 0.3, y2);
    if (detail === 2) { kit.loft(low, top); kit.fan(top, UP); continue; } kit.loft(low, mid); kit.loft(mid, top); kit.fan(top, UP);
  }
}
/** A wall with a pointed arch of three orders, each set back behind the one before; `u` its middle on the face, seen from both sides. */
function gate(f: Facade, back: Facade, u0: number, u1: number, top: number, u: number, n: number, t: number, detail: Detail) {
  const { kit } = f, o = (half: number, rise: number) => ({ u, half, y0: 0, spring: 0.82, rise }); kit.material = ASHLAR;
  if (detail === 2) { f.wall(u0, u1, 0, top, [o(0.85, 1.55)], n, { depth: t, reveal: ASHLAR }); back.wall(-u1, -u0, 0, top, [{ ...o(0.85, 1.55), u: -u }], n); return; }
  f.wall(u0, u1, 0, top, [o(1.14, 1.8)], n, { depth: 0.1, reveal: TRIM });
  const step = (d: number) => facade(kit, f.at(0, 0, -d).x, f.at(0, 0, -d).z, f.out.x, f.out.z), a = step(0.1), b = step(0.22);
  kit.material = TRIM; a.wall(u - 1.15, u + 1.15, 0, 2.63, [o(0.99, 1.68)], n, { depth: 0.12, reveal: TRIM }); b.wall(u - 1, u + 1, 0, 2.52, [o(0.85, 1.55)], n, { depth: t - 0.22, reveal: ASHLAR });
  kit.material = ASHLAR; back.wall(-u1, -u0, 0, top, [{ ...o(0.85, 1.55), u: -u }], n);
  kit.material = TRIM; for (const s of [-1, 1]) { // the imposts and the feet of the piers
    const q = (e0: number, e1: number, y0: number, y1: number, d: number) => f.block(s > 0 ? u + e0 : u - e1, s > 0 ? u + e1 : u - e0, y0, y1, -t + 0.02, d);
    q(0.8, 1.3, 0.72, 0.82, 0.07); q(0.83, 1.26, 0.66, 0.72, 0.03); q(0.8, 1.3, 0, 0.16, 0.08); q(0.83, 1.26, 0.16, 0.22, 0.04);
  }
}
/** A buttress with two set-offs, `half` wide each way, standing out by `d`. */
function buttress(f: Facade, u: number, half: number, d: number, detail: Detail) {
  const { kit } = f; kit.material = ASHLAR; const slope = (y0: number, d0: number, y1: number, d1: number, h: number) => { const a = f.at(u - h, y0, d0), b = f.at(u + h, y0, d0), c = f.at(u + h, y1, d1), e = f.at(u - h, y1, d1); kit.quad(a, b, c, e, f.out.clone().add(UP)); kit.tri(a, e, f.at(u - h, y0, d1), f.at(-1, 0, 0).sub(f.at(0, 0, 0))); kit.tri(b, c, f.at(u + h, y0, d1), f.at(1, 0, 0).sub(f.at(0, 0, 0))); };
  f.block(u - half - 0.04, u + half + 0.04, 0, 0.86, -0.05, d + 0.06); slope(0.86, d + 0.06, 1, d - 0.03, half + 0.04); f.block(u - half, u + half, 0.86, 1.72, -0.05, d, false); slope(1.72, d + 0.03, 1.98, 0, half + 0.03); if (detail) return;
  f.block(u - half - 0.06, u + half + 0.06, 0, 0.12, -0.05, d + 0.1); f.block(u - half - 0.03, u + half + 0.03, 1.5, 1.56, -0.03, d + 0.03); f.block(u - half - 0.03, u + half + 0.03, 1.66, 1.72, -0.03, d + 0.03);
}
/** The arms of Portugal on a wall: a cushioned shield with the five small ones on it, a rim round it. */
function arms(f: Facade, u: number, y0: number, y1: number, w: number, detail: Detail, d = 0) {
  if (detail === 2) return; const h = w / 2, line = [[-h, y1], ...Array.from({ length: 7 }, (_, i) => { const a = Math.PI + i / 6 * Math.PI; return [Math.cos(a) * h, y0 + h + Math.sin(a) * h]; }), [h, y1]].map(([a, y]) => [u + a, y] as const), c = (y0 + y1) / 2 + 0.03;
  f.kit.material = ASHLAR; pad(f, [...line].reverse(), d + 0.045, d + 0.06); if (detail) return; f.kit.material = 'stoneDark';
  for (const [a, b] of [[0, 0], [-1, 0], [1, 0], [0, 1], [0, -1]]) disc(f, u + a * w * 0.25, c + b * w * 0.27, w * 0.1, d + 0.085, 6, 1, d + 0.04);
}

/** A wall tower of the window: a plain foot, a chain, a shaft with bands of knots, a crown of leaves, a smaller octagon with colonnettes, a tiered spike. */
function pillar({ kit, detail, n }: East, x: number, z: number) {
  const m = n(16, 8, 5); kit.material = TRIM;
  if (detail === 2) { turned(kit, x, z, [[0.4, 0], [0.33, 1.9], [0.42, 2.14], [0.24, 2.25], [0.24, 3.3], [0.08, 3.6], [0, 4.25]], m); return; }
  turned(kit, x, z, [[0.41, 0], [0.35, 0.58], [0.38, 0.61], [0.38, 0.72], [0.35, 0.75], [0.31, 0.8], [0.275, 0.9], [0.275, 1.92]], m, 0, 'open');
  kit.material = ASHLAR; turned(kit, x, z, [[0.27, 1.84], [0.31, 1.94], [0.38, 2.05], [0.42, 2.13], [0.41, 2.19], [0.22, 2.23]], m, 0, 'open');
  kit.material = TRIM; turned(kit, x, z, [[0.215, 2.2], [0.215, 2.98]], 8, 0, 'open');
  kit.material = ASHLAR; turned(kit, x, z, [[0.215, 2.94], [0.25, 2.99], [0.255, 3.04], [0.225, 3.07], [0.225, 3.2], [0.265, 3.25], [0.265, 3.3], [0.15, 3.34], [0.13, 3.5], [0.155, 3.53], [0.155, 3.58], [0.085, 3.62], [0.075, 3.76], [0.115, 3.79], [0.115, 3.84], [0.055, 3.87], [0.045, 3.98], [0.075, 4.01], [0.075, 4.05], [0.03, 4.08], [0.025, 4.14]], detail ? 6 : 8);
  bud(kit, x, 4.18, z, 0.06, 0.09); if (detail) return;
  const ring = (k: number, r: number, f: (px: number, pz: number, a: number) => void, o = 0) => { for (let i = 0; i < k; i++) { const a = (i + o) / k * TAU; f(x + Math.cos(a) * r, z + Math.sin(a) * r, a); } };
  ring(12, 0.38, (a, b) => bud(kit, a, 0.665, b, 0.048, 0.042)); ring(8, 0.2, (a, b, t) => turned(kit, a, b, [[0.045, 3.28], [0.04, 3.42], [0.055, 3.44], [0, 3.56]], 4, t)); // the chain below, small pinnacles above
  ring(7, 0.285, (a, b, t) => { const k: [number, number][] = [[0.012, 0.84]]; for (let i = 0; i < 8; i++) k.push([0.062, 0.9 + i * 0.125], [0.034, 0.96 + i * 0.125]); turned(kit, a, b, k, 6, t); }, 0.5);
  ring(10, 0.375, (a, b, t) => bud(kit, a, 2.04, b, 0.085, 0.15, t)); ring(10, 0.34, (a, b, t) => bud(kit, a, 2.19, b, 0.07, 0.07, t), 0.5);
  ring(6, 0.235, (a, b) => turned(kit, a, b, [[0.045, 2.2], [0.04, 2.66], [0.06, 2.69], [0.06, 2.74], [0.04, 2.77], [0.012, 2.96]], 6), 0.5);
}
/** An armillary sphere of two hoops and a belt. */
function sphere(kit: MeshKit, x: number, y: number, z: number, r: number) { turned(kit, x, z, [[r * 0.35, y - r], [r * 0.85, y - r * 0.55], [r, y - r * 0.18], [r * 1.16, y - r * 0.16], [r * 1.16, y + r * 0.16], [r, y + r * 0.18], [r * 0.85, y + r * 0.55], [r * 0.3, y + r]], 9); }

/** The window of the chapter house of Tomar between its two wall towers. Few large forms: the man under the roots, the sill, twisted and knotted shafts, ropes that cross over its head, the spheres, the arms, the cross. */
function tomar(s: East) {
  const { kit, detail, X, Z } = s, c = 2.24, W = 17.85, f = facade(kit, X(W), Z(c), -1, 0), P = (q: number, y: number, d: number) => f.at(q, y, d), n = s.n(8, 5, 3), wide = P(1, 0, 0).sub(P(0, 0, 0));
  for (const e of [-1, 1]) pillar(s, X(17.72), Z(c + e * 1.65));
  // the wall between them: pale below, a darker carved field about the window
  kit.material = TRIM; f.panel(-1.5, 1.5, 0, 1.06, 0); kit.material = ASHLAR; f.wall(-1.5, 1.5, 1.06, 3.02, [{ u: 0, half: 0.36, y0: 1.2, spring: 1.95, rise: 0.2 }], n, { depth: 0.085, reveal: ASHLAR, back: 'dark' }); kit.quad(P(-1.5, 3.02, 0), P(1.5, 3.02, 0), P(1.5, 3.02, -0.15), P(-1.5, 3.02, -0.15), UP);
  const post = (q: number, d: number, prof: [number, number][], k: number) => { const p = P(q, 0, d); turned(kit, p.x, p.z, prof, k); }, knob = (q: number, y: number, d: number, r: number, h = r) => { const p = P(q, y, d); bud(kit, p.x, p.y, p.z, r, h, q * 7 + y); };
  /** The cross of Christ: four arms that widen outwards. */
  const cross = () => { for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]] as const) { const q = 0.21, w0 = 0.03, w1 = 0.068, R = (d: number) => [[a * 0.02 - b * w0, b * 0.02 + a * w0], [a * q - b * w1, b * q + a * w1], [a * q + b * w1, b * q - a * w1], [a * 0.02 + b * w0, b * 0.02 - a * w0]].map(([p, y]) => P(p, 3.93 + y, d)), A = R(0.1), B = R(0.02); kit.fan(A, f.out); kit.fan(B, f.out.clone().negate()); kit.loft(B, A); } };
  if (detail === 2) { f.block(-0.95, 0.95, 2.2, 3.02, 0, 0.2); f.block(-0.25, 0.25, 3, 3.6, -0.1, 0.12); f.block(-0.05, 0.05, 3.6, 4.15, -0.05, 0.05); f.block(-0.4, 0.4, 0.5, 1.1, 0, 0.14); return; }
  const k = detail ? 5 : 8; f.block(-0.98, 0.98, 1.04, 1.18, 0, 0.24, true, true); f.block(-0.9, 0.9, 0.98, 1.04, 0, 0.14, true, true);
  f.block(-0.03, 0.03, 1.2, 2.14, -0.08, -0.01); for (const y of [1.5, 1.82]) f.block(-0.36, 0.36, y - 0.022, y + 0.022, -0.08, -0.025);
  for (const e of [-1, 1]) {
    // a twisted shaft beside the window, a knotted one further out with a sphere and a spike, a low one of coral by the wall tower
    if (detail) post(e * 0.5, 0.07, [[0.08, 1.18], [0.08, 2.2]], k); else strand(kit, [P(e * 0.5, 1.16, 0.07), P(e * 0.5, 1.7, 0.07), P(e * 0.5, 2.24, 0.07)], 0.078, 0.078, 2.6, detail);
    const beads: [number, number][] = [[0.13, 1.18], [0.13, 1.25], [0.08, 1.28]]; if (!detail) for (let i = 0; i < 6; i++) beads.push([0.11, 1.36 + i * 0.14], [0.07, 1.43 + i * 0.14]);
    post(e * 0.83, 0.1, [...beads, [0.085, 2.2], [0.15, 2.27], [0.15, 2.33], [0.085, 2.37], [0.08, 2.72], [0.12, 2.76], [0.12, 2.82], [0.08, 2.86], [0.075, 3.02], [0.12, 3.06], [0.05, 3.1]], k); { const p = P(e * 0.83, 3.2, 0.1); sphere(kit, p.x, p.y, p.z, 0.125); }
    post(e * 0.83, 0.1, [[0.06, 3.3], [0.05, 3.4], [0.09, 3.43], [0.09, 3.48], [0.045, 3.51], [0.04, 3.6], [0.07, 3.63], [0.07, 3.67], [0.025, 3.7], [0, 3.88]], detail ? 5 : 7);
    post(e * 0.42, 0.12, [[0, 2.47], [0.075, 2.5], [0.07, 2.9], [0.1, 2.94], [0.1, 2.99], [0.06, 3.03], [0.055, 3.3], [0.09, 3.34], [0.09, 3.39], [0.045, 3.42], [0.04, 3.54], [0.06, 3.57], [0, 3.72]], detail ? 5 : 7);
    post(e * 1.15, 0.08, [[0, 0.96], [0.1, 1], [0.075, 1.1], [0.07, 2.4], [0.11, 2.45], [0.11, 2.5], [0.06, 2.54], [0.055, 2.95], [0.09, 2.99], [0.05, 3.06], [0, 3.3]], detail ? 5 : 7);
    if (!detail) for (let i = 0; i < 6; i++) { knob(e * (1.15 + (i % 2 ? 0.07 : -0.07)), 1.14 + i * 0.235, 0.13, 0.085, 0.1); knob(e * (1.15 + (i % 2 ? -0.06 : 0.06)), 1.25 + i * 0.235, 0.1, 0.06, 0.07); }
  }
  kit.material = TRIM; f.block(-0.33, 0.33, 2.62, 3.34, 0, 0.06); arms(f, 0, 2.74, 3.3, 0.46, detail, 0.06); kit.material = ASHLAR; post(0, 0.06, [[0, 3.3], [0.08, 3.32], [0.07, 3.42], [0.12, 3.47], [0.135, 3.54], [0.12, 3.61], [0.06, 3.66], [0.05, 3.74]], detail ? 6 : 9); cross();
  // two ropes cross over the head of the window, with leaves of coral where they meet and turn
  const rope = (e: number) => [P(e * 0.83, 2.66, 0.2), P(e * 0.66, 2.44, 0.22), P(e * 0.4, 2.3, 0.2), P(0, 2.46, 0.17 + e * 0.04), P(-e * 0.3, 2.62, 0.18), P(-e * 0.42, 2.84, 0.22)];
  for (const e of [-1, 1]) if (detail) tube(kit, rope(e), rope(e).map(() => [0.08, 0.08] as const), UP, 4); else strand(kit, rope(e), 0.085, 0.07, 2.4, detail);
  // the man who bears the roots: head and hat, broad shoulders, both arms raised to the boughs; the roots run up from under him to the sill
  const t = (line: [number, number, number][], r: (readonly [number, number])[], m: number) => tube(kit, line.map(q => P(...q)), r, wide, m);
  if (detail) { t([[0, 1.04, 0.1], [0, 0.7, 0.16], [0, 0.26, 0.04]], [[0.5, 0.12], [0.26, 0.15], [0.06, 0.06]], 6); return; }
  for (const [q, y, d, r, h] of [[0, 2.3, 0.24, 0.13, 0.13], [0.2, 2.2, 0.22, 0.1, 0.1], [-0.2, 2.2, 0.22, 0.1, 0.1], [0.4, 2.2, 0.22, 0.12, 0.12], [-0.4, 2.2, 0.22, 0.12, 0.12], [0.64, 2.56, 0.22, 0.11, 0.13], [-0.64, 2.56, 0.22, 0.11, 0.13], [0.62, 2.22, 0.18, 0.11, 0.14], [-0.62, 2.22, 0.18, 0.11, 0.14], [0.16, 2.6, 0.2, 0.08, 0.08], [-0.16, 2.6, 0.2, 0.08, 0.08], [0.62, 2.82, 0.14, 0.09, 0.12], [-0.62, 2.82, 0.14, 0.09, 0.12], [1, 2.3, 0.16, 0.1, 0.13], [-1, 2.3, 0.16, 0.1, 0.13]]) knob(q, y, d, r, h);
  t([[0, 0.36, 0.06], [0, 0.48, 0.13], [0, 0.62, 0.17], [0, 0.72, 0.16], [0, 0.78, 0.15]], [[0.08, 0.07], [0.16, 0.11], [0.2, 0.12], [0.19, 0.1], [0.07, 0.07]], 9); { const p = P(0, 0.87, 0.2); ball(kit, p.x, p.y, p.z, 0.085, 1.2, 9); } t([[0, 0.91, 0.2], [0, 0.945, 0.2], [0, 1.02, 0.18]], [[0.135, 0.125], [0.125, 0.115], [0.06, 0.06]], 9);
  for (const e of [-1, 1]) {
    t([[e * 0.16, 0.7, 0.18], [e * 0.3, 0.64, 0.24], [e * 0.37, 0.76, 0.24], [e * 0.38, 0.9, 0.2]], [[0.065, 0.065], [0.06, 0.06], [0.05, 0.05], [0.04, 0.04]], 6);
    for (const [line, r] of [[[[0, 0.26, 0.05], [e * 0.22, 0.38, 0.13], [e * 0.44, 0.62, 0.15], [e * 0.52, 0.84, 0.14], [e * 0.74, 1, 0.1]], 0.085], [[[e * 0.1, 0.3, 0.07], [e * 0.3, 0.42, 0.12], [e * 0.64, 0.6, 0.12], [e * 0.78, 0.8, 0.08]], 0.065], [[[e * 0.3, 0.5, 0.12], [e * 0.36, 0.72, 0.13], [e * 0.3, 0.98, 0.1]], 0.05]] as [[number, number, number][], number][]) t(line, line.map((_, i) => [r * (1 - 0.12 * i), r * (1 - 0.12 * i)] as const), 6);
    for (const [q, y, d, r] of [[0.78, 0.84, 0.1, 0.11], [0.62, 0.72, 0.13, 0.1], [0.56, 0.95, 0.15, 0.11], [0.4, 0.5, 0.14, 0.09], [0.24, 0.3, 0.1, 0.08], [0.82, 1, 0.12, 0.1], [0.66, 0.54, 0.1, 0.075]]) knob(e * q, y, d, r, r * 1.2);
  }
  knob(0, 0.24, 0.05, 0.085, 0.12);
}

/** The pierced parapet of the cube: a row of rings with a leaf on each, pinnacles at the corners and in the middle of the sides. */
function lace(s: East, a: number, b: number, c: number, d: number) {
  const { kit, detail, X, Z } = s, y = 5.6; kit.material = ASHLAR;
  for (const [p, q] of [[[a, b], [a, d]], [[a, d], [c, d]], [[c, d], [c, b]], [[c, b], [a, b]]] as const) {
    const { f, half } = face(kit, [X(p[0]), Z(p[1])], [X(q[0]), Z(q[1])]), m = Math.round(half * 2 / 0.28), w = half * 2 / m;
    if (detail) { thick(f, -half, half, y, y + (detail === 2 ? 0.34 : 0.3), -0.08, 0); if (detail === 2) continue; for (let i = 0; i < m; i++) { const u = -half + (i + 0.5) * w; thick(f, u - w * 0.28, u + w * 0.28, y + 0.28, y + 0.46, -0.07, -0.01); } continue; }
    thick(f, -half, half, y - 0.02, y + 0.06, -0.1, 0); // on a kerb, figures cut out of one slab: a pierced body that touches its neighbours, a leaf of three points on top
    const S = [[0.05, 0, 0.55], [0.1, 0, 0.72], [0.14, 0.02, 1], [0.19, 0.04, 1], [0.24, 0, 0.88], [0.29, 0, 0.42], [0.32, 0, 0.36], [0.345, 0, 0.74], [0.375, 0, 0.7], [0.42, 0, 0.26], [0.47, 0, 0]] as const, back = f.out.clone().negate(), F = -0.02, B = -0.09;
    for (let i = 0; i < m; i++) for (const e of [-1, 1]) { const u = -half + (i + 0.5) * w; for (let k = 0; k + 1 < S.length; k++) { const [y0, a0, b0] = S[k], [y1, a1, b1] = S[k + 1], q = (a: number, t: number, d: number) => f.at(u + e * a, y + t, d), h = w / 2, o = f.at(e, 0, 0).sub(f.at(0, 0, 0));
      kit.quad(q(a0, y0, F), q(b0 * h, y0, F), q(b1 * h, y1, F), q(a1, y1, F), f.out); kit.quad(q(a0, y0, B), q(b0 * h, y0, B), q(b1 * h, y1, B), q(a1, y1, B), back); if (b0 < 1 || b1 < 1) kit.quad(q(b0 * h, y0, F), q(b0 * h, y0, B), q(b1 * h, y1, B), q(b1 * h, y1, F), o.clone().addScaledVector(UP, (b0 - b1) * 2)); if (a0 || a1) kit.quad(q(a0, y0, F), q(a0, y0, B), q(a1, y1, B), q(a1, y1, F), o.clone().negate()); } }
  }
  for (const u of [a, (a + c) / 2, c]) for (const v of [b, (b + d) / 2, d]) { if (u === (a + c) / 2 && v === (b + d) / 2) continue; const e = 0.05, x = X(u + (u === a ? e : u === c ? -e : 0)), z = Z(v + (v === b ? e : v === d ? -e : 0)); turned(kit, x, z, detail === 2 ? [[0.1, y], [0, y + 1.08]] : [[0.115, y - 0.03], [0.115, y + 0.06], [0.09, y + 0.08], [0.09, y + 0.38], [0.125, y + 0.42], [0.125, y + 0.5], [0.08, y + 0.54], [0.05, y + 0.84], [0.075, y + 0.87], [0.055, y + 0.91], [0.05, y + 0.95], [0.08, y + 1], [0, y + 1.08]], 4, Math.PI / 4); }
}

/** The west front of Ribatejo: the two arched walls, the cube with the window, the arched side to the south; the two courts behind the arches are open to the sky. */
function front(s: East) {
  const { kit, detail, foot, g, X, Z, n } = s, W = 17.85, T = 0.42, m = n(14, 8, 4), S = 8, top = 3.28;
  for (const [v0, v1, c, at] of [[-3.42, 0.5, -1.67, [-3.09, -2.4, -1.71, -1.02, -0.33]], [3.8, S, 5.97, [4.43, 5.11, 5.81, 6.53, 7.22, 7.75]]] as const) {
    const mid = (v0 + v1) / 2, f = facade(kit, X(W), Z(mid), -1, 0), b = facade(kit, X(W + T), Z(mid), 1, 0), h = (v1 - v0) / 2; gate(f, b, -h, h, top, c - mid, m, T, detail);
    kit.material = ASHLAR; kit.quad(f.at(-h, top, 0), f.at(h, top, 0), f.at(h, top, -T), f.at(-h, top, -T), UP); spiked(f, at.map(q => q - mid), 0.5, T - 0.04, top, 3.63, 4.17, detail); for (const q of [c - 1.53, c + 1.53]) arms(f, q - mid, 2.2, 2.87, 0.42, detail);
  }
  { // the north end of the north wall
    const f = facade(kit, X(W + T / 2), Z(-3.42), 0, -1); kit.material = ASHLAR; f.panel(-T / 2, T / 2, 0, top, 0); const q = facade(kit, X(W), Z(-3.2), -1, 0); buttress(q, 0, 0.17, 0.4, detail); }
  { // the south side with its arch, from the corner to the tower of bells
    const u0 = W, u1 = 21.46, mid = (u0 + u1) / 2, h = (u1 - u0) / 2, c = 19.3, f = facade(kit, X(mid), Z(S), 0, 1), b = facade(kit, X(mid), Z(S - T), 0, -1); gate(f, b, -h, h, top, c - mid, m, T, detail);
    kit.material = ASHLAR; kit.quad(f.at(-h, top, 0), f.at(h, top, 0), f.at(h, top, -T), f.at(-h, top, -T), UP); spiked(f, [18.1, 18.79, 19.48, 20.17, 20.86].map(q => q - mid), 0.5, T - 0.04, top, 3.63, 4.17, detail);
    for (const q of [c - 1.18, c + 1.12]) arms(f, q - mid, 2.2, 2.87, 0.4, detail); buttress(f, 18.05 - mid, 0.17, 0.4, detail); buttress(f, 20.78 - mid, 0.17, 0.34, detail); buttress(facade(kit, X(W), Z(S - 0.17), -1, 0), 0, 0.17, 0.4, detail); }
  // the cube
  const C = [17.95, 0.47, 21.7, 3.8] as const, skin = { wall: TRIM, trim: ASHLAR, roof: ASHLAR }; g.block([...C], 5.5, skin); kit.material = ASHLAR; { const q = g.to([...C]); band(kit, q, 5.44, 5.52, 0.02, 0.12, false); band(kit, q, 5.52, 5.6, 0.12, 0.12); } lace(s, C[0] - 0.06, C[1] - 0.06, C[2] + 0.06, C[3] + 0.06);
  tomar(s);
  // the bed of plants before it, three lobes within a kerb
  if (detail < 2) { const k = n(11, 5, 3), lobe = (v: number, r: number, a0: number, a1: number) => Array.from({ length: k }, (_, i) => { const a = a0 + (a1 - a0) * i / (k - 1); return [17.7 - Math.cos(a) * r, v + Math.sin(a) * r] as const; }), line = [...lobe(0.55, 0.72, -1.5, 0.62), ...lobe(2.24, 1.05, -0.98, 0.98), ...lobe(3.93, 0.72, -0.62, 1.5)];
    const at = (e: number, y: number) => line.map(([u, v]) => v3(X(17.7 + (u - 17.7) * e), y, Z(2.24 + (v - 2.24) * (1 - (1 - e) * 0.5)))), [o0, o1, i1, i0] = [at(1, foot), at(1, 0.13), at(0.88, 0.13), at(0.88, 0.07)];
    kit.material = ASHLAR; for (let i = 0; i + 1 < line.length; i++) { const e = o1[i].clone().add(o1[i + 1]).multiplyScalar(0.5).sub(v3(X(17.9), 0.13, Z(2.24))); kit.quad(o0[i], o0[i + 1], o1[i + 1], o1[i], e); kit.quad(o1[i], o1[i + 1], i1[i + 1], i1[i], UP); kit.quad(i1[i], i1[i + 1], i0[i + 1], i0[i], e.negate()); }
    if (s.year < 2000 && !detail) { kit.material = 'iron'; const r = at(0.94, 0), w = 0.01; for (let i = 0; i + 1 < r.length; i++) { const a = r[i], b = r[i + 1], m = Math.max(1, Math.round(a.distanceTo(b) / 0.09)), up = (p: typeof a, y: number) => p.clone().setY(y); kit.beam(up(a, 0.31), up(b, 0.31), w, w, UP); for (let j = 0; j < m; j++) { const p = a.clone().lerp(b, j / m); kit.beam(up(p, 0.13), up(p, 0.38), w, w, v3(1, 0, 0)); } } } // the low railing of the postcard
    kit.material = 'hedge'; const q = v3(X(17.85), 0.07, Z(2.24)); for (let i = 0; i + 1 < line.length; i++) kit.tri(i0[i], i0[i + 1], q, UP); }
  if (s.year >= 2000) { // the basin of today; on the postcard the paving runs up to the bed
    const ring = (e: number, y: number) => [[14.45 + e, 2.85 + e], [17.42, 3 + e], [17.42, 5.38 - e], [14.6 + e, 6.25 - e]].map(([u, v]) => v3(X(u), y, Z(v))), [a, b, c, d] = [ring(0, foot), ring(0, 0.15), ring(0.2, 0.15), ring(0.2, 0.05)]; kit.material = ASHLAR; kit.loft(a, b);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; kit.quad(b[i], b[j], c[j], c[i], UP); kit.quad(c[i], c[j], d[j], d[i], v3(X(16), 0, Z(4.4)).sub(c[i].clone().add(c[j]).multiplyScalar(0.5)).setY(0)); } kit.material = 'water'; kit.fan(ring(0.2, 0.06), UP); }
}

/** The octagonal turret behind the cube: open pointed windows, a small balustrade on corbels, a stone spire in three stages. */
function turret(s: East) {
  const { kit, detail, foot, X, Z, n } = s, x = X(21.4), z = Z(-2.8), R = 1.05, half = R * Math.tan(Math.PI / 8); kit.material = TRIM;
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, f = facade(kit, x + Math.cos(a) * R, z + Math.sin(a) * R, Math.cos(a), Math.sin(a)), o = { u: 0, half: 0.2, y0: 4.55, spring: 5.2, rise: 0.42 }; kit.material = TRIM;
    if (detail === 2) { f.panel(-half, half, foot, 6.3, 0); continue; } f.wall(-half, half, foot, 6.1, [o], n(8, 4, 3), { depth: 0.14, reveal: TRIM, back: 'dark' }); f.block(-half, half, 4.14, 4.24, 0, 0.05); f.block(-half * 1.06, half * 1.06, 6.02, 6.3, 0, 0.08);
    if (!detail) { kit.material = ASHLAR; for (const q of [-0.3, -0.1, 0.1, 0.3]) f.block(q - 0.05, q + 0.05, 6.06, 6.24, 0.08, 0.15); } }
  kit.material = ASHLAR; const o = Math.PI / 8, r = (k: number) => k / Math.cos(o); turned(kit, x, z, [[r(1.05), 6.24], [r(1.24), 6.26], [r(1.24), 6.34], [r(1.1), 6.36]], 8, o);
  if (detail === 2) { turned(kit, x, z, [[r(1), 6.3], [r(0.1), 9.6], [0, 10]], 6, o); return; }
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, f = facade(kit, x + Math.cos(a) * 1.2, z + Math.sin(a) * 1.2, Math.cos(a), Math.sin(a)), h = 1.2 * Math.tan(o); thick(f, -h, h, 6.66, 6.74, -0.09, 0.02); if (detail) { thick(f, -h, h, 6.34, 6.66, -0.05, -0.02); continue; } for (let k = 0; k < 7; k++) { const u = -h + (k + 0.5) * h * 2 / 7; thick(f, u - 0.035, u + 0.035, 6.33, 6.67, -0.07, 0); } }
  turned(kit, x, z, [[r(1), 6.34], [r(0.74), 7.35], [r(0.78), 7.36], [r(0.77), 7.43], [r(0.7), 7.45], [r(0.42), 8.5], [r(0.46), 8.51], [r(0.45), 8.57], [r(0.38), 8.59], [r(0.1), 9.55]], 8, o); turned(kit, x, z, [[0.06, 9.5], [0.15, 9.6], [0.19, 9.72], [0.15, 9.84], [0.05, 9.9], [0.03, 10]], detail ? 5 : 8);
}

/** The tower of bells: two open arches on each side, a flat dome, and the iron frame with its small bells. */
function belfry(s: East) {
  const { kit, detail, foot, g, X, Z, n } = s, B = [21.45, 6.47, 23.55, 8.77] as const, c = [X(22.5), Z(7.62)], T = 0.26, sill = 4.6, top = 5.84, dark = 'stoneBrown'; kit.material = dark;
  for (const [x, z, nx, nz, h] of [[B[0], 7.62, -1, 0, 1.15], [22.5, B[3], 0, 1, 1.05], [B[2], 7.62, 1, 0, 1.15], [22.5, B[1], 0, -1, 1.05]] as const) {
    kit.material = dark; const a = [-0.44, 0.44].map(u => ({ u, half: 0.235, y0: sill, spring: 5.27, rise: 0.22 })), f = facade(kit, X(x), Z(z), nx, nz); f.panel(-h, h, foot, 4.3, 0);
    if (detail === 2) { f.wall(-h, h, 4.3, top, a, 4, { depth: 0.1, reveal: dark, back: 'dark' }); continue; }
    pierced(kit, X(x), Z(z), nx, nz, -h, h, 4.3, top, a, T, n(10, 6, 4)); kit.material = TRIM; for (const o of a) f.surround({ ...o, y0: o.spring }, 0.085, 0.012, n(10, 6, 4), false);
  }
  kit.material = dark; g.deck(g.to([...B]), 4.4); if (detail < 2) { const q = g.to([...B]); kit.quad(v3(q[0], top, q[1]), v3(q[2], top, q[1]), v3(q[2], top, q[3]), v3(q[0], top, q[3]), DOWN); }
  const q = g.to([...B]); kit.material = TRIM; band(kit, q, 5.74, 5.84, 0.02, 0.04, false); kit.material = 'stoneDark'; band(kit, q, 5.84, 5.96, 0.04, 0.12, false); band(kit, q, 5.96, 6.1, 0.14, 0.14);
  turned(kit, c[0], c[1], [[0.74, 6.08], [0.72, 6.3], [0.6, 6.52], [0.42, 6.7], [0.2, 6.8], [0, 6.83]], n(14, 8, 5)); if (detail === 2) return;
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const x = c[0] + a * 1.02, z = c[1] + b * 1.12; kit.material = 'stoneDark'; kit.box(x, z, 6.08, 6.42, 0.11, 0.11, [false, true]); turned(kit, x, z, [[0.1, 6.41], [0.19, 6.42], [0.19, 6.47], [0.07, 6.56], [0.09, 6.63], [0, 6.74]], 4, Math.PI / 4); }
  kit.material = 'iron'; const w = detail ? 0.03 : 0.02, N = v3(0.6, 0, 0.8), P = (a: number, b: number, r: number, y: number) => v3(c[0] + a * r, y, c[1] + b * r), legs = [[1, 1], [1, -1], [-1, -1], [-1, 1]] as const;
  for (const [i, [a, b]] of legs.entries()) { const [d, e] = legs[(i + 1) % 4]; kit.beam(P(a, b, 0.86, 6.1), P(a, b, 0.3, 7.32), w, w, N); kit.beam(P(a, b, 0.3, 7.32), P(a, b, 0.12, 7.85), w, w, N); for (const [r, y] of [[0.3, 7.32], [0.12, 7.85], ...(detail ? [] : [[1, 6.34]])] as const) kit.beam(P(a, b, r, y), P(d, e, r, y), w, w, N); if (!detail) kit.beam(P(a, b, 0.3, 7.32), P(0, 0, 0, 7.5), w, w, N); }
  kit.beam(P(0, 0, 0, 6.82), P(0, 0, 0, 8.84), w * 1.2, w * 1.2, N); { const f = facade(kit, c[0], c[1], 0, 1); thick(f, 0.02, 0.26, 8.64, 8.82, -0.008, 0.008); } if (detail) return;
  ball(kit, c[0], 8.55, c[1], 0.05, 1, 6); kit.material = 'rust'; for (const [a, b, r, y] of [[1, 0, 0.3, 7.22], [-1, 0, 0.3, 7.22], [0, 1, 0.3, 7.22], [0, -1, 0.3, 7.22], [0.6, 0, 0.1, 7.74]]) { const p = P(a, b, r, y); turned(kit, p.x, p.z, [[0, y - 0.04], [0.06, y - 0.05], [0.045, y - 0.02], [0.035, y + 0.04], [0, y + 0.06]], 6); }
}

/** What stands behind: the north range with its castle wall, the rooms to the east, the battlements over the court, the wall with a round arch that leads on to Alentejo. */
function behind(s: East) {
  const { kit, detail, g, X, Z, n } = s, skin = { wall: TRIM, trim: ASHLAR, roof: 'gravel' }, old = { ...skin, wall: ASHLAR };
  g.block([17.95, -6.2, 21.3, -3.42], 4.1, skin); kit.material = TRIM; g.merlons([17.95, -6.2, 21.3, -3.42], 4.1, 0.85, 'n', TRIM); g.block([21.3, -6.4, 24.5, -4], 5.75, skin); g.merlons([21.3, -6.4, 24.5, -4], 5.75, 0.45, 'senw', TRIM);
  g.block([20.45, -4, 24.5, 0.47], 3.95, old); g.block([21.7, 0.47, 24.5, 6.47], 3.95, old); g.block([20.9, 3.8, 21.7, 6.47], 3.95, old); g.block([23.55, 6.47, 24.5, 8.77], 3.9, old); g.merlons([20.45, -4, 24.5, 8.77], 3.95, 0.6, 'e', ASHLAR);
  { const f = facade(kit, X(20.9), Z(5.14), -1, 0); kit.material = 'stoneDark'; thick(f, -1.34, 1.33, 3.9, 4.55, -0.3, 0); thick(f, -0.5, 0.94, 4.55, 5.06, -0.3, 0); if (detail < 2) { for (const u of [-1.16, -0.7, 1.15]) thick(f, u - 0.16, u + 0.16, 4.54, 4.8, -0.26, -0.02); for (const u of [-0.34, 0.22, 0.78]) thick(f, u - 0.16, u + 0.16, 5.05, 5.34, -0.26, -0.02); } }
  { const a = 8.77, b = 12.1, mid = (a + b) / 2, h = (b - a) / 2, f = facade(kit, X(22.05), Z(mid), -1, 0); kit.material = 'limeTan'; f.wall(-h, h, 0, 3.66, [{ u: 10.32 - mid, half: 0.95, y0: 0, spring: 1.85, rise: 0.95 }], n(14, 8, 4), { depth: 0.9, reveal: 'limeTan', back: 'white' });
    thick(f, -h, h, 3.2, 3.66, -0.3, -0.005); const k = 5, p = h * 2 / k; for (let i = 0; i < k; i++) thick(f, -h + i * p + (i ? 0.07 : 0), -h + (i + 1) * p - (i < k - 1 ? 0.07 : 0), 3.64, 3.84, -0.3, 0);
    g.block([22.95, a, 24.6, b], 3.4, { ...skin, wall: 'limeTan' }); sheet(kit, [v3(X(22.3), 3.42, Z(b)), v3(X(24.7), 3.42, Z(b)), v3(X(24.7), 3.72, Z(a)), v3(X(22.3), 3.72, Z(a))], detail); }
}

/** The east row of the court: Ribatejo to the north, Alentejo to the south. */
export const pequenitosEast: Builder = (kit, it, ground, detail, year = 2026) => {
  const [U0, V1] = EAST_ORIGIN, foot = footOf(ground, [-it.size[0] / 2, -it.size[1], it.size[0] / 2, 0]), s: East = { kit, detail, foot, year, g: group(kit, detail, foot, U0, V1), X: u => u - U0, Z: v => v - V1, n: (a, b, c) => [a, b, c][detail] };
  front(s); turret(s); belfry(s); behind(s); alentejo(s);
};
