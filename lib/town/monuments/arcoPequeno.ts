import { DOWN, UP, facade, v3, type Facade } from './medievalKit.ts';
import { flat, teeth, tiled, under } from './medievalParts.ts';
import type { Builder, MeshKit } from '../build.ts';
import { arm, head, kingsArms, madonna, placed, plate, run, type Coat, type Face, type P2 } from '../almedinaCarving.ts';

// The small arch of Almedina, the gate of the barbican, from the 16th century on. Its front is laid flat from two photographs of 2025 whose cameras were solved
// together, its width between its two neighbours and its top off the laser survey: 5.6 m wide at the face, 9.85 m high, the opening 3.85 by 4.45 m. The upper floors
// and the case of the Virgin: the drawing by Adães Bermudes of 1921 (O Instituto 88, 1935, p. 216). Its back to the little square, as it is today: a round panorama of March 2019, within 0.2 m (ticket 1427, wall-1427.md); what it was like before 1971 is not known. Measures, sources and what is a guess: ticket 221,
// sites/coimbra-timeline/dossiers/today/arco-de-almedina/README.md. Heights are over the street under the arch. look: way, high, rise: the opening; state.

/** Half the opening, from the springing to its point: nearly round at the haunches, a little flattened above and hardly pointed; traced on the photograph. */
const HAUNCH: readonly P2[] = [[1, 0], [0.992, 0.06], [0.973, 0.15], [0.943, 0.25], [0.9, 0.36], [0.84, 0.475], [0.763, 0.585], [0.67, 0.683], [0.56, 0.77], [0.435, 0.847], [0.3, 0.913], [0.155, 0.965], [0, 1]];
/** The opening, from the left foot over the point to the right foot. */
export function opening(half: number, crown: number, rise: number, foot: number, step = 1): P2[] {
  const right = HAUNCH.filter((_, i) => i % step === 0).map(([u, y]): P2 => [u * half, crown - rise + y * rise]);
  return [[-half, foot], ...right.map(([u, y]): P2 => [-u, y]), ...right.slice(0, -1).reverse(), [half, foot]];
}
/** The window over the arch on the side of the little square: its middle and half its width as one sees it from there, its foot and its head over the street. */
export const REAR_LIGHT = { u: -1.53, half: 0.49, y0: 7.1, y1: 8.42 } as const;
const RING = 0.46, BED = 5.0, CORNICE = 8.43;
/** Behind the outer arch the way is wider and its vault higher and flat, to let the leaves of the gate stand open: half its width, its springing and its top, read through the arch on
 * the photograph. How thick the outer arch is cannot be seen: a guess. */
const REAR = { half: 2.25, spring: 4.62, crown: 5.16, from: 0.9, bed: 5.35 } as const;
function rearLine(n: number, foot: number): P2[] {
  const h = REAR.crown - REAR.spring, R = (REAR.half ** 2 + h * h) / (2 * h), a = Math.asin(REAR.half / R);
  return [[-REAR.half, foot], ...Array.from({ length: n - 2 }, (_, i): P2 => { const t = (i / (n - 3) * 2 - 1) * a; return [Math.sin(t) * R, REAR.crown - R * (1 - Math.cos(t))]; }), [REAR.half, foot]];
}
/** The coat in its frame, in metres over the shield's foot. */
const COAT: Coat = { half: 0.258, high: 0.6, flat: 0.25, castle: 0.066, quina: 0.088, rows: [0.43, 0.315, 0.2], side: 0.115, tone: { field: 'rubbleWarm', border: 'soffit', castle: 'dressedPale', quina: 'dressedPale', bezant: 'dressedPale' },
  castles: [[0.212, 0.553, 0], [0.106, 0.555, 0], [0, 0.555, 0], [0.214, 0.455, 0], [0.214, 0.36, 0], [0.212, 0.265, 0], [0.19, 0.166, 0.45], [0.132, 0.088, 0.85], [0.048, 0.045, 1.35]] };

/** Two angels that hold up an open crown over the arms: a head and a wing in each upper corner. */
function crownAndAngels(f0: Face, u: number, y: number, d: number, near: boolean) {
  const f = placed(f0, u, y, d);
  arm(f, [[0, 0, 0, 0.085, 0.045], [0, 0.03, 0, 0.1, 0.055], [0, 0.065, 0, 0.096, 0.05]], 2, near ? 10 : 6);
  for (const a of near ? [-0.088, -0.045, 0, 0.045, 0.088] : [-0.08, 0, 0.08]) arm(f, [[a, 0.06, 0.03, 0.016, 0.02], [a * 1.12, 0.11, 0.035, 0.02, 0.018], [a * 1.2, 0.16, 0.03, 0.004, 0.005]], 3, 4);
  for (const s of [-1, 1]) {
    const g = placed(f, 0, 0, 0, 1, s);
    head(g, 0.16, 0.04, 0.012, 0.045, 0.3, 0, false);
    arm(g, [[0.16, 0.098, 0, 0.04, 0.03], [0.164, 0.07, -0.002, 0.056, 0.04], [0.175, 0, -0.01, 0.05, 0.02]], 2, 6);
    for (const [x, h] of near ? [[0.285, 0.185], [0.3, 0.13], [0.295, 0.07]] : [[0.265, 0.12]]) arm(g, [[0.18, 0.02, 0.005, 0.02, 0.016], [(0.18 + x) / 2, h * 0.55, 0.022, 0.03, 0.018], [x, h, 0.008, 0.007, 0.006]], 4, 5);
    arm(g, [[0.15, -0.01, 0.01, 0.028, 0.02], [0.12, -0.02, 0.025, 0.018, 0.016], [0.1, 0.01, 0.03, 0.012, 0.012]], 3, 5);
  }
}
/** A naked child that leans on a pilaster of the frame and holds its garland. 0.36 high. */
function putto(f0: Face, u: number, y: number, d: number, s: number) {
  const f = placed(f0, u, y, d, 1, s);
  arm(f, [[0, 0.1, 0.012, 0.04, 0.03], [0.003, 0.15, 0.018, 0.046, 0.04], [0, 0.21, 0.016, 0.042, 0.034], [0, 0.248, 0.014, 0.026, 0.022]], 5, 7);
  head(f, 0.004, 0.285, 0.014, 0.034, 0.2, 0, false);
  arm(f, [[0.016, 0.12, 0.02, 0.028, 0.026], [0.036, 0.06, 0.036, 0.024, 0.024], [0.014, 0.005, 0.02, 0.014, 0.014], [0.03, -0.006, 0.034, 0.011, 0.008]], 4, 5);
  arm(f, [[-0.016, 0.12, 0.02, 0.028, 0.026], [-0.022, 0.06, 0.03, 0.024, 0.024], [-0.036, 0, 0.018, 0.014, 0.014], [-0.022, -0.012, 0.03, 0.011, 0.008]], 4, 5);
  arm(f, [[0.03, 0.225, 0.018, 0.02, 0.02], [0.064, 0.2, 0.03, 0.016, 0.016], [0.082, 0.245, 0.024, 0.011, 0.011]], 3, 5);
  arm(f, [[-0.03, 0.225, 0.018, 0.02, 0.02], [-0.062, 0.18, 0.03, 0.016, 0.016], [-0.03, 0.15, 0.046, 0.011, 0.011]], 3, 5);
}
/** The Virgin in her niche between two pilasters, `y` the frame's foot: 0.89 by 1.44 m. */
function virginFrame(f: Facade, u: number, y: number, near: boolean) {
  const { kit } = f, g = placed(f, u, y), stone = kit.material, box = (a: number, b: number, y0: number, y1: number, d0: number, d1: number) => f.block(u + a, u + b, y + y0, y + y1, d0, d1);
  box(-0.43, 0.43, 0.1, 1.44, 0, 0.05);
  // the sill, the entablature
  run(g, [[-0.47, 0], [0.47, 0]], [[0, 0], [0.01, 0.09], [0.05, 0.13], [0.085, 0.13], [0.11, 0.05]]);
  run(g, [[-0.44, 1.2], [0.44, 1.2]], near ? [[0, 0.05], [0.01, 0.13], [0.04, 0.13], [0.06, 0.1], [0.14, 0.1], [0.17, 0.15], [0.21, 0.17], [0.24, 0.17], [0.24, 0]] : [[0, 0.05], [0.02, 0.12], [0.16, 0.12], [0.24, 0.17], [0.24, 0]]);
  for (const s of [-1, 1]) {
    const x = s * 0.325; box(x - 0.066, x + 0.066, 0.11, 1.2, 0.05, 0.1);
    for (const [a, b] of [[0.11, 0.17], [1.02, 1.08], [1.12, 1.2]]) box(x - 0.082, x + 0.082, a, b, 0.05, 0.12);
    if (near) { // a child over a vase
      putto(placed(g, x, 0.6, 0.1, 1.15, s), 0, 0, 0, 1);
      arm(g, [[x, 0.19, 0.1, 0.045, 0.02], [x, 0.235, 0.1, 0.02, 0.018], [x, 0.3, 0.1, 0.046, 0.036], [x, 0.38, 0.1, 0.052, 0.04], [x, 0.43, 0.1, 0.026, 0.024], [x, 0.47, 0.1, 0.048, 0.03]], 8, 7);
      for (const t of [-1, 1]) arm(g, [[x, 0.47, 0.11, 0.012, 0.012], [x + t * 0.03, 0.53, 0.118, 0.016, 0.014], [x + t * 0.055, 0.57, 0.11, 0.004, 0.005]], 3, 4);
    }
  }
  // the niche: a shallow hollow with a shell at its head
  const n = near ? 10 : 6, R = 0.225, spring = 0.9, ring = (q: number, d: number) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI - i / n * Math.PI; return g.at(Math.cos(a) * R * q, spring + Math.sin(a) * R * 1.12 * q, d); });
  kit.material = 'stoneDark'; f.panel(u - R, u + R, y + 0.11, y + spring, 0.055);
  for (let i = 0; i < n; i++) kit.tri(ring(1, 0.055)[i], ring(1, 0.055)[i + 1], g.at(0, spring, 0.055), f.out);
  kit.material = stone; run(g, [[-R, 0.11], [-R, spring], ...Array.from({ length: n - 1 }, (_, i): P2 => { const a = Math.PI - (i + 1) / n * Math.PI; return [Math.cos(a) * R, spring + Math.sin(a) * R * 1.12]; }), [R, spring], [R, 0.11]], [[-0.006, 0.05], [0, 0.085], [0.03, 0.095], [0.04, 0.05]]);
  if (near) for (let i = 0; i < 7; i++) { const a = Math.PI * (i + 0.5) / 7; arm(g, [[Math.cos(a) * 0.06, spring + Math.sin(a) * 0.06, 0.05, 0.008, 0.01], [Math.cos(a) * 0.15, spring + Math.sin(a) * 0.165, 0.058, 0.022, 0.018], [Math.cos(a) * 0.208, spring + Math.sin(a) * 0.232, 0.06, 0.026, 0.014]], 2, 4); }
  kit.material = 'stoneOld'; madonna(g, 0.01, 0.11, 0.05, 1.0, { hem: 0.15, slim: 0.84 }, near); kit.material = stone;
}
/** The wooden case of the Virgin on the drawing of 1921: posts, a little steep roof with a ball, a pointed foot. */
function woodenCase(f: Facade, u: number, y: number, near: boolean) {
  const { kit } = f, W = 0.53, out = 0.42, keep = kit.material;
  kit.material = 'timber';
  f.block(u - W, u + W, y + 0.02, y + 0.1, 0, out); f.block(u - W - 0.05, u + W + 0.05, y + 1.5, y + 1.58, 0, out + 0.05);
  for (const s of [-1, 1]) for (const d of [0.02, out - 0.07]) { const a = u + s * (W - 0.035); f.block(a - 0.035, a + 0.035, y + 0.1, y + 1.5, d, d + 0.07); }
  const tip = f.at(u, y + 2.25, out / 2 - 0.05), c = [[-W - 0.05, 0], [-W - 0.05, out + 0.05], [W + 0.05, out + 0.05], [W + 0.05, 0]].map(([a, d]) => f.at(u + a, y + 1.58, d));
  for (let i = 0; i < 3; i++) kit.tri(c[i], c[i + 1], tip, f.at(i === 0 ? -1 : i === 2 ? 1 : 0, 0.6, i === 1 ? 1 : 0).sub(f.at(0, 0, 0)));
  const foot = f.at(u, y - 0.36, 0.05), b = [[-W, 0], [-W, out], [W, out], [W, 0]].map(([a, d]) => f.at(u + a, y + 0.02, d));
  for (let i = 0; i < 3; i++) kit.tri(b[i], b[i + 1], foot, f.at(i === 0 ? -1 : i === 2 ? 1 : 0, -0.8, i === 1 ? 1 : 0).sub(f.at(0, 0, 0)));
  if (near) arm(f, [[u, y + 2.2, out / 2 - 0.05, 0.02, 0.02], [u, y + 2.27, out / 2 - 0.05, 0.05, 0.05], [u, y + 2.33, out / 2 - 0.05, 0.045, 0.045], [u, y + 2.37, out / 2 - 0.05, 0.005, 0.005]], 5, 7);
  kit.material = keep;
}

/** A scroll of leaves that winds along a band: a wave with a curl in every bow. */
function vineBand(f: Face, a: number, b: number, y: number, d: number, w: number, bows: number, turn = false) {
  const g: Face = turn ? { kit: f.kit, out: f.out, at: (u, h, e) => f.at(y + h, u, e) } : { kit: f.kit, out: f.out, at: (u, h, e) => f.at(u, y + h, e) }, l = (b - a) / bows;
  for (let i = 0; i < bows; i++) {
    const s = i % 2 ? 1 : -1, x = a + l * i, r = Math.min(w * 0.34, l * 0.3);
    arm(g, [[x, -s * w * 0.3, d, 0.011, 0.012], [x + l * 0.35, s * w * 0.1, d + 0.006, 0.014, 0.015], [x + l * 0.62, s * w * 0.36, d + 0.008, 0.015, 0.016], [x + l * 0.62 + r, s * w * 0.1, d + 0.01, 0.015, 0.016], [x + l * 0.6, -s * w * 0.14, d + 0.01, 0.017, 0.017], [x + l * 0.52, s * w * 0.06, d + 0.014, 0.024, 0.02]], 6, 4);
    arm(g, [[x + l * 0.3, s * w * 0.06, d, 0.012, 0.012], [x + l * 0.2, s * w * 0.3, d + 0.008, 0.03, 0.016], [x + l * 0.3, s * w * 0.46, d + 0.004, 0.005, 0.005]], 3, 4);
  }
}
/** The door of the balcony in its carved Renaissance frame. */
function balconyDoor(f: Facade, near: boolean, late: boolean) {
  const { kit } = f, stone = kit.material, L = 1.06, R = 2.28, C = (L + R) / 2, y0 = 5.75, y1 = 7.93;
  kit.material = 'stoneAnca';
  // the plain moulded architrave, then the carved pilasters and the frieze with a head in a medal
  run(f, [[L, y0], [L, y1], [R, y1], [R, y0]], near ? [[0, -0.02], [0.0, 0.03], [0.05, 0.03], [0.055, 0.045], [0.1, 0.05], [0.105, 0.07], [0.13, 0.07], [0.13, 0]] : [[0, 0], [0, 0.05], [0.13, 0.06], [0.13, 0]]);
  for (const s of [-1, 1]) { const a = s < 0 ? L - 0.27 : R + 0.14; f.block(a, a + 0.13, y0, y1 - 0.03, 0, 0.035); f.block(s < 0 ? L - 0.36 : R + 0.13, s < 0 ? L - 0.13 : R + 0.36, y1 - 0.03, y1 + 0.13, 0, 0.06); if (near) vineBand(f, y0 + 0.1, y1 - 0.08, a + 0.065, 0.035, 0.115, 9, true); }
  f.block(L - 0.36, R + 0.36, y1 + 0.13, y1 + 0.45, 0, 0.05);
  if (near) {
    run(f, [[L - 0.36, y1 + 0.13], [R + 0.36, y1 + 0.13]], [[0, 0.05], [0.005, 0.07], [0.02, 0.07], [0.025, 0.05]]);
    for (const s of [-1, 1]) vineBand(placed(f, C, y1 + 0.3, 0, 1, s), 0.19, 0.95, 0, 0.05, 0.22, 4);
    run(f, Array.from({ length: 16 }, (_, i): P2 => [C + Math.cos(-i / 16 * Math.PI * 2) * 0.13, y1 + 0.3 + Math.sin(-i / 16 * Math.PI * 2) * 0.14]), [[-0.012, 0.05], [-0.006, 0.075], [0.014, 0.075], [0.02, 0.05]], true);
    head(f, C, y1 + 0.325, 0.05, 0.058, 0.15, 0, true); arm(f, [[C + 0.008, y1 + 0.3, 0.066, 0.054, 0.034], [C + 0.008, y1 + 0.25, 0.07, 0.046, 0.034], [C + 0.004, y1 + 0.195, 0.06, 0.014, 0.014]], 4, 7); arm(f, [[C, y1 + 0.4, 0.052, 0.03, 0.02], [C, y1 + 0.38, 0.052, 0.062, 0.045], [C - 0.01, y1 + 0.33, 0.048, 0.07, 0.03]], 3, 7);
    // the small winged head on the keystone
    head(f, C, y1 + 0.085, 0.075, 0.032, 0, 0, false); for (const s of [-1, 1]) for (const [x, h] of [[0.24, 0.1], [0.2, 0.055]] as const) arm(f, [[C + s * 0.025, y1 + 0.07, 0.075, 0.014, 0.012], [C + s * x * 0.55, y1 + 0.04 + h * 0.4, 0.085, 0.022, 0.014], [C + s * x, y1 + h, 0.072, 0.005, 0.006]], 4, 4);
  }
  // two leaves, each with two lights across and a board at the foot, set back in the wall
  const d = -0.14, frame = late ? 'frameNavy' : 'timber';
  kit.material = frame; for (const [a, b, p, q] of [[L, L + 0.07, y0, y1], [R - 0.07, R, y0, y1], [L + 0.07, R - 0.07, y1 - 0.08, y1]]) f.block(a, b, p, q, d, d + 0.08);
  kit.material = 'glass'; f.panel(L + 0.07, R - 0.07, y0, y1 - 0.08, d + 0.01);
  kit.material = 'white';
  for (const s of [0, 1]) {
    const a = s ? C : L + 0.07, b = s ? R - 0.07 : C, top = y1 - 0.08;
    for (const [x0, x1, p, q] of [[a, a + 0.065, y0, top], [b - 0.065, b, y0, top], [a + 0.065, b - 0.065, top - 0.07, top], [a + 0.065, b - 0.065, y0, y0 + 0.55]]) f.block(x0, x1, p, q, d + 0.01, d + 0.05);
    if (near) { f.block((a + b) / 2 - 0.014, (a + b) / 2 + 0.014, y0 + 0.55, top - 0.07, d + 0.01, d + 0.04); for (const t of [1, 2, 3]) { const h = y0 + 0.55 + (top - 0.62 - y0) * t / 4; f.block(a + 0.065, b - 0.065, h - 0.014, h + 0.014, d + 0.01, d + 0.04); } }
  }
  kit.material = stone;
  // the slab, hollowed under its edge, and the rail
  const u0 = 0.68, u1 = 2.72, out = 0.58, y = 5.74;
  kit.material = 'dressed';
  const prof: [number, number][] = [[0.12, -0.21], [0.36, -0.15], [0.46, -0.13], [0.5, -0.1], [out, -0.08], [out, 0]], side = (s: number) => s < 0 ? u0 : u1;
  for (let i = 0; i + 1 < prof.length; i++) {
    const [[a, p], [b, q]] = [prof[i], prof[i + 1]], x = (o: number, s: number) => side(s) + s * (o - out) * 0.5;
    kit.quad(f.at(x(a, -1), y + p, a), f.at(x(a, 1), y + p, a), f.at(x(b, 1), y + q, b), f.at(x(b, -1), y + q, b), f.out.clone().addScaledVector(DOWN, 1.2));
    for (const s of [-1, 1]) kit.quad(f.at(x(a, s), y + p, 0), f.at(x(a, s), y + p, a), f.at(x(b, s), y + q, b), f.at(x(b, s), y + q, 0), f.at(s, -0.8, 0).sub(f.at(0, 0, 0)));
  }
  kit.quad(f.at(u0 + 0.5 * (out - 0.12), y - 0.21, 0), f.at(u1 - 0.5 * (out - 0.12), y - 0.21, 0), f.at(u1 - 0.5 * (out - 0.12), y - 0.21, 0.12), f.at(u0 + 0.5 * (out - 0.12), y - 0.21, 0.12), DOWN);
  kit.quad(f.at(u0, y, 0), f.at(u1, y, 0), f.at(u1, y, out), f.at(u0, y, out), UP);
  rail(f, u0 + 0.04, u1 - 0.04, y, 0.98, out - 0.05, near, late);
  kit.material = stone;
}
/** The iron rail: long links that stand side by side with short ones hung between them; before the works of 1970 plain bars, as drawn in 1921. */
function rail(f: Facade, a: number, b: number, y: number, h: number, d: number, near: boolean, links: boolean) {
  const { kit } = f; kit.material = links ? 'frameNavy' : 'iron';
  const bar = (p: [number, number, number], q: [number, number, number], w: number) => kit.beam(f.at(...p), f.at(...q), w, w, Math.abs(p[1] - q[1]) > 0.01 ? f.out : UP, [true, true]);
  for (const t of [0.05, h]) { bar([a, y + t, d], [b, y + t, d], t === h ? 0.04 : 0.028); for (const x of [a, b]) bar([x, y + t, 0], [x, y + t, d], t === h ? 0.04 : 0.028); }
  for (const x of [a, b]) bar([x, y, d], [x, y + h + 0.03, d], 0.036);
  if (!near) { const n = 9; for (let i = 1; i < n; i++) f.panel(a + (b - a) * i / n - 0.012, a + (b - a) * i / n + 0.012, y + 0.05, y + h, d); return; }
  if (!links) { const n = 17; for (let i = 1; i < n; i++) { const x = a + (b - a) * i / n; bar([x, y + 0.05, d], [x, y + h, d], 0.016); } for (const x of [a, b]) for (let i = 1; i < 5; i++) bar([x, y + 0.05, d * i / 5], [x, y + h, d * i / 5], 0.016); return; }
  const link = (g: Face, x: number, y0: number, y1: number, w: number) => { const r = w / 2, p: P2[] = []; for (let i = 0; i <= 4; i++) { const t = Math.PI - i / 4 * Math.PI; p.push([x + Math.cos(t) * r, y1 - r + Math.sin(t) * r]); } for (let i = 0; i <= 4; i++) { const t = -i / 4 * Math.PI; p.push([x + Math.cos(t) * r, y0 + r + Math.sin(t) * r]); } run(g, p, [[-0.006, 0], [0, 0.011], [0.006, 0]], true); };
  const n = 11, l = (b - a) / n, g = placed(f, 0, 0, d - 0.005);
  for (let i = 0; i < n; i++) link(g, a + l * (i + 0.5), y + 0.06, y + h - 0.02, l * 0.5);
  for (let i = 1; i < n; i++) link(g, a + l * i, y + 0.34, y + 0.64, l * 0.5);
  for (const x of [a, b]) for (let i = 1; i < 4; i++) bar([x, y + 0.05, d * i / 4], [x, y + h, d * i / 4], 0.016);
}

/** The ring of cut stones round the opening, each by itself, and the stones of the jambs. */
function ringStones(f: Facade, line: readonly P2[], half: number, foot: number, near: boolean) {
  const { kit } = f, TONES = ['dressed', 'rubbleWarm', 'soffit', 'dressed', 'soffit'], arch = line.slice(1, -1);
  if (!near) { kit.material = 'dressed'; run(f, arch, [[0, 0], [0, 0.04], [RING, 0.04], [RING, 0]]); }
  else {
    const at: number[] = [0]; for (let i = 1; i < arch.length; i++) at.push(at[i - 1] + Math.hypot(arch[i][0] - arch[i - 1][0], arch[i][1] - arch[i - 1][1]));
    const all = at[at.length - 1], spot = (s: number): P2 => { let i = 0; while (i < arch.length - 2 && s > at[i + 1]) i++; const t = (s - at[i]) / (at[i + 1] - at[i]); return [arch[i][0] + (arch[i + 1][0] - arch[i][0]) * t, arch[i][1] + (arch[i + 1][1] - arch[i][1]) * t]; };
    const n = 20, mid = arch[(arch.length - 1) / 2];
    for (let i = 0; i < n; i++) {
      const a = all * i / n, b = all * (i + 1) / n, inner = [spot(a), ...arch.filter((_, j) => at[j] > a + 0.03 && at[j] < b - 0.03), spot(b)], gap = 0.008;
      kit.material = TONES[(i * 7 + 3) % 5];
      // straight to the middle of the arch, so that the joints fan out
      const way = (p: P2): P2 => { const c: P2 = [p[0] * 0.06, mid[1] - half * 1.06], l = Math.hypot(p[0] - c[0], p[1] - c[1]); return [(p[0] - c[0]) / l, (p[1] - c[1]) / l]; };
      const w = RING + [0, 0.02, -0.015, 0.01][i % 4], pts = inner.map((p, j): [P2, P2] => { const q = way(p), e = j === 0 ? gap : j === inner.length - 1 ? -gap : 0, s: P2 = [p[0] + q[1] * e, p[1] - q[0] * e]; return [s, [s[0] + q[0] * w, s[1] + q[1] * w]]; });
      for (let j = 0; j + 1 < pts.length; j++) { const [[p, P], [q, Q]] = [pts[j], pts[j + 1]]; kit.quad(f.at(...p, 0.035), f.at(...q, 0.035), f.at(...Q, 0.035), f.at(...P, 0.035), f.out); kit.quad(f.at(...P, 0), f.at(...Q, 0), f.at(...Q, 0.035), f.at(...P, 0.035), f.at(P[0] - p[0], P[1] - p[1], 0).sub(f.at(0, 0, 0))); }
      for (const [k, s] of [[0, -1], [pts.length - 1, 1]] as const) { const [p, P] = pts[k], q = way(p); kit.quad(f.at(...p, 0), f.at(...P, 0), f.at(...P, 0.035), f.at(...p, 0.035), f.at(q[1] * s, -q[0] * s, 0).sub(f.at(0, 0, 0))); }
    }
  }
  const spring = arch[0][1], rows = near ? 5 : 1;
  for (const s of [-1, 1]) for (let i = 0; i < rows; i++) {
    const y0 = i ? spring * i / rows : foot, y1 = spring * (i + 1) / rows - (near ? 0.014 : 0), w = near ? [0.42, 0.38, 0.45, 0.37, 0.41][(i + (s > 0 ? 2 : 0)) % 5] : 0.42;
    if (near) kit.material = TONES[(i * 3 + (s > 0 ? 1 : 4)) % 5]; f.block(Math.min(s * half, s * (half + w)), Math.max(s * half, s * (half + w)), y0, y1, 0, 0.035);
  }
}

/** The upper wall towards the little square with its one sash window of four lights by four in a flat frame of stone. */
function rearLight(f: Facade, W: number, bed: number, top: number, detail: number) {
  const { kit } = f, { u, half, y0, y1 } = REAR_LIGHT, a = u - half, b = u + half, wall = kit.material, B = 0.16;
  if (detail === 2) { f.panel(-W, W, bed, top, 0); kit.material = 'glass'; f.panel(a, b, y0, y1, 0.03); kit.material = wall; return; }
  f.wall(-W, W, bed, top, [{ u, half, y0, spring: y1, rise: 0 }], 1, { depth: 0.12, reveal: 'stoneAnca', back: 'glass' });
  kit.material = 'stoneAnca';
  for (const [p, q, e, t] of [[a - B, a, y0, y1], [b, b + B, y0, y1], [a - B, b + B, y1, y1 + B], [a - B, b + B, y0 - B, y0]]) f.block(p, q, e, t, 0, 0.02);
  kit.material = 'white';
  const bar = (p: number, q: number, e: number, t: number, d = -0.085) => f.block(p, q, e, t, -0.115, d), m = (y0 + y1) / 2;
  for (const [p, q, e, t] of [[a, a + 0.05, y0, y1], [b - 0.05, b, y0, y1], [a + 0.05, b - 0.05, y0, y0 + 0.06], [a + 0.05, b - 0.05, y1 - 0.05, y1], [a + 0.05, b - 0.05, m - 0.025, m + 0.025]]) bar(p, q, e, t, -0.07);
  if (detail === 0) { for (const i of [1, 2, 3]) bar(a + 2 * half * i / 4 - 0.012, a + 2 * half * i / 4 + 0.012, y0 + 0.06, y1 - 0.05); for (const y of [(y0 + m) / 2, (m + y1) / 2]) bar(a + 0.05, b - 0.05, y - 0.012, y + 0.012); }
  kit.material = wall;
}

export const arcoPequeno: Builder = (kit: MeshKit, it, ground, detail, year) => {
  const [w, d, h] = it.size, W = w / 2, look = it.look ?? {}, half = Number(look.way ?? 3.85) / 2, crown = Number(look.high ?? 4.45), rise = Number(look.rise ?? 2.2), state = String(look.state ?? 'now'), near = detail === 0;
  const foot = under(ground, [-W, -d, W, 0]), line = opening(half, crown, rise, foot, detail === 2 ? 2 : 1), wall = 'clayPale';
  // where the wall of one piece ends: under the merlons, under the two low floors of before 1922, or at the flat top of today
  const top = state === 'houses' ? CORNICE + 0.42 : state === 'merlons' ? h - 1.3 : h - 0.05;
  const rear = detail === 2 ? line : rearLine(line.length, foot);
  for (const s of [1, -1]) {
    const f = facade(kit, 0, s > 0 ? 0 : -d, 0, s), way = s > 0 ? line : rear, side = way[way.length - 1][0], bed = s > 0 ? BED : REAR.bed;
    kit.material = wall;
    for (const k of [-1, 1]) f.panel(Math.min(k * side, k * W), Math.max(k * side, k * W), foot, bed, 0);
    for (let i = 1; i + 2 < way.length; i++) { const [p, q] = [way[i], way[i + 1]]; kit.quad(f.at(...p, 0), f.at(...q, 0), f.at(q[0], bed, 0), f.at(p[0], bed, 0), f.out); }
    if (s > 0 && detail < 2) f.wall(-W, W, bed, top, [{ u: 1.67, half: 0.61, y0: 5.75, spring: 7.93, rise: 0 }], 1, { depth: 0.15, reveal: 'stoneAnca' });
    else if (s < 0 && state === 'now') rearLight(f, W, bed, top, detail);
    else f.panel(-W, W, bed, top, 0);
    if (s > 0 && detail < 2) ringStones(f, line, half, foot, near);
    if (s < 0 && detail < 2 && state === 'now') ringStones(f, rear, REAR.half, foot, near);
  }
  // the outer arch, the shoulder behind it and the wider way for the leaves
  const barrel = (w: readonly P2[], z0: number, z1: number) => { for (let i = 0; i + 1 < w.length; i++) { const [p, q] = [w[i], w[i + 1]]; kit.quad(v3(p[0], p[1], z0), v3(q[0], q[1], z0), v3(q[0], q[1], z1), v3(p[0], p[1], z1), v3(-(p[0] + q[0]), i && i + 2 < w.length ? -1.5 : 0, 0)); } };
  kit.material = 'stoneDark';
  if (detail === 2) barrel(line, 0, -d);
  else {
    barrel(line, 0, -REAR.from); barrel(rear, -REAR.from, -d);
    for (let i = 0; i + 1 < line.length; i++) { const [p, q, P, Q] = [line[i], line[i + 1], rear[i], rear[i + 1]]; kit.quad(v3(p[0], p[1], -REAR.from), v3(q[0], q[1], -REAR.from), v3(Q[0], Q[1], -REAR.from), v3(P[0], P[1], -REAR.from), v3(0, 0, -1)); }
  }
  const f = facade(kit, 0, 0, 0, 1);
  if (detail < 2) {
    // the cornice of the 16th century; its left end is broken off short of the corner
    kit.material = 'dressed';
    run(f, [[-2.2, CORNICE], [W - 0.05, CORNICE]], near ? [[0, 0], [0.01, 0.06], [0.06, 0.07], [0.07, 0.12], [0.13, 0.15], [0.2, 0.24], [0.22, 0.25], [0.28, 0.25], [0.3, 0.3], [0.34, 0.3], [0.38, 0]] : [[0, 0], [0.08, 0.08], [0.24, 0.25], [0.34, 0.3], [0.38, 0]]);
    kit.material = 'dressed'; virginFrame(f, -0.19, 6.77, near);
    if (year >= 1800 && state !== 'now') woodenCase(f, -0.19, 6.72, near);
    // the arms of the kingdom in their moulded frame
    kit.material = 'dressedPale';
    const a = -0.195, y = 5.05; f.block(a - 0.385, a + 0.385, y, y + 1.05, 0, 0.03);
    run(f, [[a - 0.385, y], [a - 0.385, y + 1.05], [a + 0.385, y + 1.05], [a + 0.385, y]], [[-0.085, 0.03], [-0.07, 0.065], [-0.045, 0.07], [-0.03, 0.095], [0, 0.095], [0, 0]]);
    run(f, [[a - 0.41, y - 0.02], [a + 0.41, y - 0.02]], [[0, 0], [0.01, 0.1], [0.04, 0.12], [0.075, 0.12], [0.1, 0.06], [0.1, 0.03]]);
    kingsArms(f, a, y + 0.125, 0.03, COAT, near); crownAndAngels(f, a, y + 0.77, 0.04, near);
    balconyDoor(f, near, state === 'now');
  }
  if (state === 'now') { kit.material = 'iron'; for (const s of [1, -1]) facade(kit, 0, s > 0 ? 0 : -d, 0, s).block(-W, W, h - 0.05, h + 0.02, -0.06, 0.045, true, detail < 2); kit.material = 'stoneDark'; flat(kit, [-W, -d, W, 0], h); }
  else if (state === 'merlons') { for (const s of [1, -1]) { const g = facade(kit, 0, s > 0 ? 0 : -d, 0, s); kit.material = wall; teeth(g, -W, W, top, detail, { w: 0.62, gap: 0.5, h: 0.85, thick: 0.35 }); } kit.material = 'stoneDark'; flat(kit, [-W, -d, W, 0], top); }
  else {
    // two low floors of timber and plaster, as in the drawing of 1921: small lights, one of them barred, no order in them
    const eaves = top + 3.75;
    for (const s of [1, -1]) {
      const g = facade(kit, 0, s > 0 ? 0 : -d, 0, s), lights = s > 0 ? [[[0.86, 0.38, 0.55, 1.35, 1], [2.3, 0.22, 0.45, 1.3, 0]], [[0.24, 0.35, 0.55, 1.35, 1], [2.3, 0.22, 0.55, 1.35, 0]]] : [[[-1, 0.35, 0.55, 1.4, 0]], [[1, 0.35, 0.55, 1.4, 0]]];
      for (const [i, row] of lights.entries()) {
        const y = top + i * 1.87; kit.material = 'plaster';
        if (detail < 2) g.wall(-W, W, y, y + 1.88, row.map(([u, half, a, b]) => ({ u, half, y0: y + a, spring: y + b, rise: 0 })), 1, { depth: 0.12, reveal: 'timber', back: 'glass' }); else g.panel(-W, W, y, y + 1.88, 0);
        if (near) for (const [u, k, a, b, barred] of row) {
          kit.material = 'timber'; for (const [p, q, e, t] of [[u - k - 0.07, u - k, a - 0.07, b + 0.07], [u + k, u + k + 0.07, a - 0.07, b + 0.07], [u - k, u + k, b, b + 0.07], [u - k, u + k, a - 0.07, a]]) g.block(p, q, y + e, y + t, 0, 0.03);
          if (barred) { kit.material = 'iron'; for (let j = 1; j < 6; j++) { g.block(u - k + k * j / 3 - 0.008, u - k + k * j / 3 + 0.008, y + a, y + b, -0.01, 0.01); g.block(u - k, u + k, y + a + (b - a) * j / 6 - 0.008, y + a + (b - a) * j / 6 + 0.008, -0.01, 0.01); } }
          else { kit.material = 'white'; g.block(u - 0.015, u + 0.015, y + a, y + b, -0.11, -0.08); g.block(u - k, u + k, y + (a + b) / 2 - 0.015, y + (a + b) / 2 + 0.015, -0.11, -0.08); }
        }
      }
      if (near) { kit.material = 'timber'; for (const y of [top + 0.02, top + 1.82, eaves - 0.16]) g.block(-W, W, y, y + 0.13, 0, 0.025); for (const u of [-W + 0.08, -1.1, W - 0.08]) g.block(u - 0.07, u + 0.07, top + 0.15, eaves - 0.16, 0, 0.02); }
    }
    // the little light by the corner under the balcony
    if (near) { kit.material = 'timber'; f.block(2.02, 2.5, 4.97, 5.55, 0, 0.03); kit.material = 'glass'; f.panel(2.08, 2.44, 5.03, 5.49, 0.034); kit.material = 'timber'; f.block(2.245, 2.275, 5.03, 5.49, 0.03, 0.045); }
    for (const s of [-1, 1]) { kit.material = 'plaster'; facade(kit, s * W, -d / 2, s, 0).panel(-d / 2, d / 2, top, eaves, 0); }
    tiled(kit, [-W, -d, W, 0], eaves, h, 'x', detail, { wall: 'plaster', over: 0.3, tile: 'tileOld' });
  }
  for (const s of [-1, 1]) { kit.material = wall; facade(kit, s * W, -d / 2, s, 0).panel(-d / 2, d / 2, foot, state === 'merlons' ? top : Math.min(top, h), 0); }
};
