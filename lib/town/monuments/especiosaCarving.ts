import { facade } from './medievalKit.ts';
import type { P2 } from './medievalParts.ts';
import { within } from './medievalVolumes.ts';
import { net } from './cruzArms.ts';
import { face, feather, lock, strip, type P3 } from './novaArms.ts';
import { band, block, cutout, flutes, moved, pole, rings, side, slant, tray, type Frame } from './especiosaKit.ts';
import { BAY, especiosaStone, flank, JAMB, PILASTER, SOFFIT, SPRING, SUNK, WALL } from './portaEspeciosa.ts';
import { BEAM, bracket, DOOR, LEDGE, RAIL, STAGE, TOP } from './especiosaUpper.ts';
import type { Builder } from '../build.ts';

// The carving of Porta Especiosa near at hand, three meshes of their own (especiosaSites.ts): the door, the loggia, the storey of niches. The walls and mouldings
// it lies on are portaEspeciosa.ts. Read off the photographs of 2026 and 2019 turned square to their planes through the solved cameras, see
// dossiers/se-velha-brief.md, section 5. The stone is eaten to a sponge: the places, the sizes and the kind of each piece are the photograph's, the worn leaves
// and faces are made plain. Each piece is drawn on a frame whose wall is at nought: [across, up, out], m.

const TAU = Math.PI * 2, CREASE: readonly P2[] = [[-1, -0.5], [-0.55, 0.55], [-0.12, 0.15], [0.12, 0.15], [0.55, 0.55], [1, -0.5]], ROUND: readonly P2[] = [[-1, -0.6], [-0.6, 0.5], [0, 1], [0.6, 0.5], [1, -0.6]];
/** A lobed leaf with a rib, its height a third of its width. */
const leaf = (f: Frame, path: readonly P3[], w: number, lobes = 2) => strip(f, path, lobes * 3, (t) => w / 2 * (0.45 + 0.55 * Math.min(1, t * 2.4)) * Math.sqrt(Math.max(0, 1 - t ** 4)) * [0.7, 1.05, 0.95][Math.round(t * lobes * 3) % 3], CREASE, Math.min(0.03, w * 0.3));
/** A limb, a stem, a garland: round, `w` thick at its start, `e` at its end. */
const limb = (f: Frame, path: readonly P3[], w: number, e = w, n = 5) => strip(f, path, n, (t) => (w + (e - w) * t) / 2, ROUND, Math.max(w, e) * 0.42);
/** A stem winding into a flower: about its middle, from the angle `a`, `dir` the way it turns. */
function spiral(f: Frame, u: number, y: number, r: number, a: number, dir: number, w: number, from?: P2) {
  const n = 7, turn = 1.35, line: P3[] = Array.from({ length: n }, (_, i) => { const t = i / (n - 1), b = a + dir * t * TAU * turn * 0.8, q = r * (1 - 0.62 * t); return [u + Math.cos(b) * q, y + Math.sin(b) * q, 0.02]; });
  limb(f, from ? [[from[0], from[1], 0.016], ...line] : line, w, w * 0.6, 15); flower(f, u, y, r * 0.34);
  for (const t of [0.12, 0.42]) { const b = a + dir * t * TAU * 1.08, c = Math.cos(b), s = Math.sin(b), q = r * (1 - 0.62 * t); leaf(f, [[u + c * q, y + s * q, 0.012], [u + c * (q + r * 0.24) - s * dir * r * 0.16, y + s * (q + r * 0.24) + c * dir * r * 0.16, 0.026], [u + c * (q + r * 0.3) - s * dir * r * 0.46, y + s * (q + r * 0.3) + c * dir * r * 0.46, 0.012]], r * 0.42, 1); }
}
/** Five petals about a knob. */
function flower(f: Frame, u: number, y: number, r: number, n = 5) { for (let k = 0; k < n; k++) { const a = k / n * TAU + 0.3, p = (q: number, d: number): P3 => [u + Math.cos(a) * r * q, y + Math.sin(a) * r * q, d]; strip(f, [p(0.1, 0.012), p(0.6, 0.022), p(1, 0.01)], 2, (t) => r * (t < 0.1 ? 0.15 : t > 0.9 ? 0.2 : 0.42), ROUND, r * 0.16); } lock(f, u, y, r * 0.3, 0.018, 5); }
/** The friezes stand in the weather: on the photographs of 2019 and 2026 their relief is half as high as the sheltered one. */
const worn = (f: Frame, year: number): Frame => year < 1900 ? f : { ...f, at: (u, y, d) => f.at(u, y, d * 0.55 + 0.004) };
/** Scrolls along a frieze, turning up and down by turns from the middle outwards on both sides. */
function rinceau(f: Frame, u0: number, u1: number, y: number, h: number, n: number) {
  const w = (u1 - u0) / n, r = Math.min(w * 0.43, h * 0.44);
  for (let k = 0; k < n; k++) { const up = k % 2 ? -1 : 1, u = u0 + w * (k + 0.5); spiral(f, u, y, r, up > 0 ? Math.PI * 1.1 : Math.PI * 0.9, -up, h * 0.085, [u - w * 0.62, y - up * h * 0.34]); }
}
/** A child's head between two folded wings. */
function cherub(f: Frame, u: number, y: number, w: number) {
  const g = moved(f, u, y, 0); face(g, [0, 0, w * 0.1], w * 0.3, w * 0.38, false); for (const s of [-1, 1]) { const q = side(g, s); for (const [a, b] of [[0.06, 0.2], [0.14, 0.14]] as const) lock(q, a * w, b * w, w * 0.055, w * 0.12, 5); for (const [a, b] of [[0.1, 0.5], [0.02, 0.46], [-0.07, 0.36]] as const) feather({ ...q, at: (i, j, d) => q.at(i, j, d * 0.3 * w / 0.3) }, [[0.12 * w, a * w * 0.5, 0.06], [0.3 * w, (a + 0.1) * w, 0.09], [b * w, a * w, 0.045]], w * 0.14, 3); }
}
/** A small child among the leaves, `h` tall, `lean` to one side; with wings or without. */
function child(f: Frame, u: number, y: number, h: number, lean = 1, wings = false) {
  const g: Frame = { kit: f.kit, out: f.out, at: (a, b, d) => f.at(u + lean * a * h, y + b * h, d * h) }, e = (p: readonly P3[], w: number, t = w) => strip(g, p, 4, (q) => (w + (t - w) * q) / 2, ROUND, Math.max(w, t) * 0.5);
  if (wings) for (const s of [-1, 1]) { const q = side(g, s); for (const [a, b, w] of [[0.44, 0.93, 0.15], [0.4, 0.79, 0.14], [0.3, 0.66, 0.12]] as const) strip(q, [[0.05, 0.68, 0.02], [a * 0.6, b - 0.01, 0.04], [a, b - 0.05, 0.015]], 4, (t) => w / 2 * Math.sqrt(Math.max(0, 1 - t ** 3 * 0.9)), ROUND, 0.03); }
  e([[0.02, 0.78, 0.06], [-0.01, 0.6, 0.1], [0.02, 0.4, 0.08]], 0.25, 0.27); e([[-0.06, 0.46, 0.08], [-0.13, 0.24, 0.1], [-0.08, 0, 0.04]], 0.19, 0.1); e([[0.08, 0.46, 0.08], [0.19, 0.28, 0.12], [0.13, 0.03, 0.05]], 0.19, 0.1);
  e([[-0.09, 0.72, 0.08], [-0.24, 0.6, 0.1], [-0.3, 0.78, 0.07]], 0.13, 0.08); e([[0.11, 0.72, 0.08], [0.26, 0.64, 0.1], [0.31, 0.47, 0.07]], 0.13, 0.08); lock(g, 0.03, 0.89, 0.125, 0.09, 8);
}
/** A frame bent along an arch: its first number runs along the arc from the crown to the right, its second out from the radius r; the wall tilts from `d` by `slope`. */
const bent = (f: Frame, yc: number, r: number, d: number, slope = 0): Frame => ({ kit: f.kit, out: f.out, at: (s, h, z) => { const a = Math.PI / 2 - s / r; return f.at(Math.cos(a) * (r + h), yc + Math.sin(a) * (r + h), d + slope * h + z); } });
/** A capital of leaves round a bell: four hollow sides of the slab, a horn with its roll under every corner, a flower between; about an upright axis, r the
 * shaft's radius at the top, `w` from the axis to a corner of the slab, sideways. */
function corinthian(q: Frame, u: number, d: number, r: number, y0: number, y1: number, w: number) {
  const { kit } = q, h = y1 - y0, slab = Math.min(0.075, h * 0.2), on = (a: number): Frame => { const c = Math.cos(a), s = Math.sin(a), o = q.at(c, 0, s).sub(q.at(0, 0, 0)); return { kit, out: o, at: (v, y, z) => q.at(u + c * (r + z) + s * v, y0 + y * h, d + s * (r + z) - c * v) }; };
  const both = (g: Frame, path: readonly P3[], n: number, half: (t: number) => number, cut: readonly P2[], rise: number) => { for (const o of [1, -1]) strip({ ...g, out: g.out.clone().multiplyScalar(o) }, path, n, half, cut, rise); };
  const metric = (g: Frame): Frame => ({ ...g, at: (v, y, z) => g.at(v, y / h, z) }); // heights in metres
  // the slab
  const edge: P2[] = []; for (let k = 0; k < 4; k++) { const c = [1, 0, -1, 0][k], s = [0, 1, 0, -1][k]; for (const t of [-0.9, -0.5, 0, 0.5, 0.9]) { const x = Math.abs(t) === 0.9 ? 1 : 0.84 - 0.13 * (1 - 4 * t * t); edge.push([c * x - s * t, s * x + c * t]); } }
  const rim = (k: number, y: number) => edge.map(([a, b]) => q.at(u + a * w * k, y, d + b * w * k)), rows = [rim(0.9, y1 - slab), rim(0.9, y1 - slab * 0.7), rim(1, y1 - slab * 0.4), rim(1, y1)];
  for (let j = 0; j < 3; j++) edge.forEach(([a, b], i) => { const [c, e] = edge[(i + 1) % edge.length], n = (i + 1) % edge.length; kit.quad(rows[j][i], rows[j][n], rows[j + 1][n], rows[j + 1][i], q.at(a + c, j === 1 ? -0.3 : 0, b + e).sub(q.at(0, 0, 0))); });
  kit.fan(rows[0], q.at(0, -1, 0).sub(q.at(0, 0, 0)));
  // two rows of eight leaves, their tips turned over
  for (let k = 0; k < 16; k++) { const low = k % 2 === 0, g = on(k * Math.PI / 8), top = low ? 0.36 : 0.58; both(g, [[0, low ? 0.02 : 0.2, r * 0.12], [0, top * 0.6, r * 0.22], [0, top * 0.9, r * 0.4], [0, top, r * 0.6]], 4, (t) => r * (low ? 0.36 : 0.32) * Math.sqrt(1 - t ** 3 * 0.7), CREASE, r * 0.14); for (const o of [1, -1]) lock({ ...metric(g), out: g.out.clone().multiplyScalar(o) }, 0, (top - 0.03) * h, r * 0.2, r * 0.54, 6); }
  // the horns: a stem widening to the corner, a roll below it
  const z = w * 1.22 - r, R = h * 0.11;
  for (let k = 0; k < 4; k++) {
    const g = on(k * Math.PI / 2 + Math.PI / 4), e = on(k * Math.PI / 2), c = 1 - slab / h - 0.13, half = w * 0.17; both(g, [[0, 0.42, r * 0.2], [0, 0.6, r * 0.5], [0, 0.74, z * 0.72], [0, c + 0.12, z]], 5, (t) => half * (0.5 + 0.5 * t), ROUND, r * 0.1);
    const wheel = Array.from({ length: 10 }, (_, i): P2 => [c + Math.sin(i / 10 * TAU) * R / h, z - R * 0.9 + Math.cos(i / 10 * TAU) * R]), o = g.at(0, c, z - R * 0.9);
    wheel.forEach(([y, v], i) => { const [y2, v2] = wheel[(i + 1) % 10]; kit.quad(g.at(-half, y, v), g.at(half, y, v), g.at(half, y2, v2), g.at(-half, y2, v2), g.at(0, (y + y2) / 2, (v + v2) / 2).sub(o)); }); for (const s of [-1, 1]) { const x = g.at(s, 0, 0).sub(g.at(0, 0, 0)); kit.fan(wheel.map(([y, v]) => g.at(s * half, y, v)), x); }
    flower(moved(metric(e), 0, 0, w * 0.72 - r), 0, h - slab * 0.55, slab * 0.6);
  }
}
/** The flat capital of a pilaster: two rows of leaves, two scrolls, a flower. */
function flatCapital(f: Frame, u0: number, u1: number, y0: number, y1: number) {
  const g = moved(f, (u0 + u1) / 2, y0, 0), w = (u1 - u0) / 2, h = y1 - y0;
  for (const u of [-0.75, -0.25, 0.25, 0.75]) leaf(g, [[u * w, 0.01, 0.008], [u * w, h * 0.26, 0.024], [u * w, h * 0.42, 0.032], [u * w, h * 0.45, 0.04]], w * 0.56, 2); for (const u of [-0.5, 0, 0.5]) leaf(g, [[u * w, h * 0.16, 0.006], [u * w, h * 0.46, 0.022], [u * w, h * 0.62, 0.03], [u * w, h * 0.65, 0.036]], w * 0.5, 2);
  for (const s of [-1, 1]) { const q = side(g, s); for (const k of [0, 1]) limb(q, [[w * (0.1 + k * 0.14), h * 0.5, 0.012], [w * (0.3 + k * 0.1), h * (0.76 - k * 0.07), 0.024], [w * 0.66, h * (0.93 - k * 0.12), 0.03], [w * (0.95 - k * 0.1), h * (0.84 - k * 0.06), 0.034], ...(k ? [] : [[w * 0.95, h * 0.66, 0.034], [w * 0.78, h * 0.64, 0.034], [w * 0.77, h * 0.76, 0.034]] as P3[])], w * 0.12, w * 0.09, k ? 8 : 14); } flower(moved(g, 0, 0, 0.02), 0, h * 0.86, h * 0.13);
}
/** A candlestick of leaves and bowls that climbs a narrow panel, [u, from, to]. */
function candelabrum(f: Frame, u: number, y0: number, y1: number, w: number) {
  const g = moved(f, u, y0, 0), h = y1 - y0; limb(g, [[0, 0, 0.01], [0, h / 2, 0.012], [0, h, 0.01]], w * 0.06, w * 0.05, 3); const n = Math.max(1, Math.round(h / (w * 1.5)));
  for (let k = 0; k < n; k++) { const y = h * (k + 0.1) / n, e = h / n; for (const s of [-1, 1]) { const q = side(g, s); leaf(q, [[0.02 * w, y, 0.008], [0.2 * w, y + e * 0.2, 0.02], [0.42 * w, y + e * 0.22, 0.012]], w * 0.3, 1); limb(q, [[0.03 * w, y + e * 0.3, 0.012], [0.26 * w, y + e * 0.4, 0.016], [0.4 * w, y + e * 0.58, 0.016], [0.24 * w, y + e * 0.68, 0.016], [0.18 * w, y + e * 0.56, 0.016]], w * 0.07, w * 0.05, 9); } strip(g, [[0, y + e * 0.36, 0.014], [0, y + e * 0.5, 0.03], [0, y + e * 0.62, 0.016]], 4, (t) => w * 0.16 * Math.sin(0.5 + t * 2.3), ROUND, w * 0.07); }
}

/** The arch and the jambs, the flanks, the corner pilasters, the frieze of the first storey. */
function door(f: Frame, W: string, high: string, warm: string, dark: string, year: number) {
  const { kit } = f; kit.material = warm;
  // the soffit: ribs over its sunk ground, two rows of squares, three columns to a stone, a flower in every other one, a great one at the crown
  const [[r0, d0], [r1, d1]] = SOFFIT, rows = Math.hypot(r0 - r1, d0 - d1), at = (a: number, t: number, z: number) => { const r = r0 + (r1 - r0) * t + SUNK - z; return f.at(Math.cos(a) * r, SPRING + Math.sin(a) * r, d0 + (d1 - d0) * t); };
  const count = 12, from = 0.11, to = 1.5, step = (to - from) / count, inward = (a: number) => f.at(-Math.cos(a), -Math.sin(a), 0.15).sub(f.at(0, 0, 0));
  const rib = (a: number, b: number, t0: number, t1: number, n: number, ends: string) => { for (let i = 0; i < n; i++) { const [p, q] = [a + (b - a) * i / n, a + (b - a) * (i + 1) / n], m = inward((p + q) / 2); kit.quad(at(p, t0, SUNK), at(q, t0, SUNK), at(q, t1, SUNK), at(p, t1, SUNK), m); for (const [t, e] of [[t0, -1], [t1, 1]] as const) if (ends.includes('t')) kit.quad(at(p, t, 0), at(q, t, 0), at(q, t, SUNK), at(p, t, SUNK), at(p, t + e, 0).sub(at(p, t, 0))); } if (ends.includes('a')) for (const [p, o] of [[a, a * 1.1 - b * 0.1 - (b - a) * 2], [b, b + (b - a) * 2]]) kit.quad(at(p, t0, 0), at(p, t1, 0), at(p, t1, SUNK), at(p, t0, SUNK), at(o, t0, 0).sub(at(p, t0, 0))); };
  for (const [t0, t1] of [[0, 0.06], [0.94, 1]] as const) rib(0, Math.PI, t0, t1, 26, 't');
  for (const s of [-1, 1]) {
    const on = (a: number) => s < 0 ? Math.PI - a : a; rib(on(from), on(to), 0.47, 0.53, 10, 't'); rib(on(0.005), on(from), 0.06, 0.94, 1, 'a');
    for (let k = 0; k <= count; k++) { const a = from + step * k, w = k % 3 ? 0.009 : 0.014; rib(on(a - w), on(a + w), 0.06, 0.94, 1, 'a'); }
    for (let k = 0; k < count; k++) for (const t of [0.265, 0.735]) { if ((k + (t > 0.5 ? 1 : 0)) % 2) continue; const a = on(from + step * (k + 0.5)), g: Frame = { kit, out: inward(a), at: (x, y, z) => at(a + x / r0, t + y / rows, z) }; flower(g, 0, 0, 0.065); }
  }
  { const g: Frame = { kit, out: inward(Math.PI / 2), at: (x, y, z) => at(Math.PI / 2 + x / r0, 0.5 + y / rows, z) }; rings(g, 0, 0, [[0.19, 0], [0.19, 0.03], [0.165, 0.045], [0.14, 0.03], [0.135, 0]], 18, 0, TAU); flower(g, 0, 0, 0.12, 8); lock(g, 0, 0, 0.04, 0.03, 7); }
  // pearls in the hollow before it
  kit.material = W; for (let k = 0; k < 108; k++) { const a = Math.PI * (k + 0.5) / 108, w = k % 3 ? 0.018 : 0.03; lock(moved(f, 0, 0, 1.2), Math.cos(a) * 2.165, SPRING + Math.sin(a) * 2.165, w, 0.015, 5); }
  // a round and two squares on the plain ring, scrolls with children on the wide one, garlands between winged heads on the inner
  kit.material = warm; const plain = bent(f, SPRING, 1.9, 0.57); rings(plain, 0, 0, [[0.075, 0], [0.075, 0.016], [0.06, 0.02], [0.052, 0.006]], 12, 0, TAU); flower(plain, 0, 0, 0.05); for (const s of [-1, 1]) { tray(plain, s * 1.38 - 0.06, s * 1.38 + 0.06, -0.06, 0.06, [[0, 0], [0.004, 0.016], [0.018, 0.016], [0.024, 0.003]], false); flower(plain, s * 1.38, 0, 0.032); }
  const wide = bent(f, SPRING, 1.555, 0.275, 0.13), half = 1.555 * Math.PI / 2; for (const s of [-1, 1]) { const g = side(wide, s); child(g, 0.16, -0.14, 0.28, 1, true); for (let k = 0; k < 5; k++) { const u = 0.45 + k * 0.42; spiral(g, u, 0.01 * (k % 2 ? -1 : 1), 0.135, k % 2 ? Math.PI * 0.95 : Math.PI * 1.05, k % 2 ? 1 : -1, 0.036, [u - 0.24, k % 2 ? 0.1 : -0.1]); if (k < 4) child(g, u + 0.215, -0.13, 0.25, k % 2 ? -1 : 1); } leaf(g, [[half - 0.24, -0.1, 0.01], [half - 0.12, 0, 0.03], [half - 0.05, 0.12, 0.012]], 0.14, 2); }
  const inner = bent(f, SPRING, 1.09, 0.025, 0.14), N = 9, w = 1.09 * Math.PI / N; for (let k = 0; k < N; k++) cherub(inner, (k - (N - 1) / 2) * w, 0.03, 0.2); for (let k = 0; k <= N; k++) { const u = (k - N / 2) * w; if (k && k < N) { limb(inner, [[u - w * 0.36, 0.05, 0.01], [u - w * 0.2, -0.035, 0.016], [u, -0.065, 0.018], [u + w * 0.2, -0.035, 0.016], [u + w * 0.36, 0.05, 0.01]], 0.042, 0.042, 8); flower(inner, u, 0.03, 0.032); } }
  // the jambs
  for (const s of [-1, 1]) {
    const g = side(f, s), post = slant(g, JAMB[1], JAMB[2]), A = slant(g, JAMB[3], JAMB[4]), F = slant(g, JAMB[5], JAMB[6]), B = slant(g, JAMB[7], JAMB[8]); kit.material = warm;
    tray(post, 0.08, 0.35, 0.46, 2.84, [[0, 0], [0.004, 0.026], [0.022, 0.026], [0.03, 0.003]], false); child(post, 0.2, 2.44, 0.34, s); limb(post, [[0.1, 2.42, 0.012], [0.21, 2.4, 0.024], [0.32, 2.42, 0.012]], 0.035, 0.035, 5); candelabrum(post, 0.215, 1.86, 2.4, 0.24); leaf(post, [[0.2, 3, 0.012], [0.21, 3.05, 0.02], [0.22, 3.12, 0.01]], 0.1, 1); for (const e of [0.16, 0.26]) spiral(post, e, 3.05, 0.04, e > 0.2 ? Math.PI : 0, e > 0.2 ? 1 : -1, 0.012);
    flutes(F, 0.01, F.long - 0.01, 0.42, 2.56, 0.045, 5, 0.03); for (const a of [0.01, F.long - 0.01]) kit.quad(F.at(a, 0.42, 0), F.at(a, 0.42, 0.045), F.at(a, 2.56, 0.045), F.at(a, 2.56, 0), F.at(a < 0.1 ? -1 : 1, 0, 0).sub(F.at(0, 0, 0))); band(F, 0.005, F.long - 0.005, [[0.045, 2.55], [0.065, 2.57], [0.065, 2.61], [0.045, 2.63], [0.05, 2.75], [0.085, 2.86], [0.085, 2.9]]);
    for (const q of [A, B]) {
      const m = q.long / 2; for (const a of [m - 0.235, m + 0.235]) pole(q, a, 0.055, [[0.04, 1.8], [0.04, 1.87], [0.032, 1.9], [0.028, 2.72], [0.036, 2.74], [0.03, 2.76], [0.05, 2.88], [0.05, 2.9]], 8);
      rings(q, m, 2.64, [[0.235, 0], [0.235, 0.018], [0.21, 0.024], [0.19, 0]], 12); tray(q, m - 0.22, m + 0.22, 0.44, 1.53, [[0, 0], [0.005, 0.03], [0.035, 0.03], [0.05, 0.004]], false); for (const a of [m - 0.235, m + 0.235]) block(q, a - 0.045, a + 0.045, 1.57, 1.73, 0, 0.055, 'tb');
      if (q === B) continue; // what this bay had is gone
      cherub(moved(q, 0, 0, 0.03), m, 1.665, 0.13); cherub(q, m, 1.44, 0.21); limb(q, [[m - 0.12, 1.3, 0.014], [m, 1.17, 0.02], [m + 0.12, 1.3, 0.014]], 0.026, 0.026, 7); for (const e of [-1, 1]) { const h = side(q, e, m); flower(h, 0.12, 1.29, 0.032); limb(h, [[0.01, 1.14, 0.012], [0.05, 1.08, 0.016], [0.02, 1.04, 0.016]], 0.016, 0.01, 5); flower(h, 0.115, 1.08, 0.022); }
      rings(q, m, 0.96, [[0.095, 0], [0.095, 0.018], [0.08, 0.024], [0.07, 0.006]], 16, 0, TAU); face(moved(q, m, 0.975, 0), [0, 0, 0.012], 0.052, 0.07, true); limb(q, [[m - 0.05, 0.915, 0.01], [m, 0.93, 0.022], [m + 0.05, 0.915, 0.01]], 0.05, 0.05, 4);
      for (const e of [-1, 1]) { const h = side(q, e, m); spiral(h, 0.065, 0.76, 0.05, Math.PI, -1, 0.018, [0.01, 0.68]); leaf(h, [[0.01, 0.66, 0.01], [0.06, 0.62, 0.022], [0.11, 0.66, 0.01]], 0.06, 1); flower(h, 0.11, 0.59, 0.022); leaf(h, [[0.005, 0.5, 0.01], [0.04, 0.52, 0.02], [0.075, 0.5, 0.01]], 0.05, 1); } leaf(q, [[m, 0.66, 0.01], [m, 0.72, 0.026], [m, 0.78, 0.012]], 0.06, 1); leaf(q, [[m, 0.48, 0.01], [m, 0.53, 0.024], [m, 0.57, 0.01]], 0.06, 1);
      const over = moved(q, 0, 0, 0.01); for (const e of [-1, 1]) { const h = side(over, e, m); spiral(h, 0.1, 3.055, 0.055, Math.PI, 1, 0.018, [0.02, 3]); leaf(h, [[0.16, 3.01, 0.01], [0.21, 3.05, 0.02], [0.23, 3.11, 0.01]], 0.06, 1); } cherub(over, m, 3.065, 0.09);
    }
    flatCapital(moved(F, 0, 0, 0.045), 0.02, F.long - 0.02, 2.63, 2.87); for (const e of [-0.07, 0.07]) spiral(moved(F, F.long / 2, 0, 0.01), e, 3.055, 0.05, e > 0 ? Math.PI : 0, e > 0 ? 1 : -1, 0.016);
    kit.material = W; // the flank: the arch of the niche, the moulding it stands on, the field over it, the strip under the shelf
    const q = flank(f, s), on = side(q, 1, BAY.u), w = moved(q, 0, 0, -BAY.sunk), v = BAY.u; rings(w, v, 5.02, [[0.47, 0], [0.47, 0.025], [0.445, 0.04], [0.42, 0.025], [0.4, 0]], 22); for (const [a, b] of [[0.24, v - 0.4], [v + 0.4, 1.43]] as const) band(w, a, b, [[0, 4.84], [0.02, 4.85], [0.02, 4.89], [0.04, 4.92], [0.04, 4.96], [0.06, 4.99], [0.06, 5.02], [0, 5.03]], 0, '');
    { const n = 12, y = [4.84, 4.85, 4.89, 4.92, 4.96, 4.99, 5.02, 5.03], o = [0, 0.02, 0.02, 0.04, 0.04, 0.06, 0.06, 0]; net(w, y.map((h, i) => [w.at(v - 0.4, h, o[i]), ...Array.from({ length: n + 1 }, (_, k) => { const a = Math.PI * (1 - k / n); return w.at(v + Math.cos(a) * (0.4 - o[i]), h, -Math.sin(a) * (0.33 - o[i]) + o[i] * Math.abs(Math.cos(a)) ** 8); }), w.at(v + 0.4, h, o[i])]), q.out); }
    for (const e of [-1, 1]) { const h = side(on, e); child(h, 0.1, 6.03, 0.42, 1, true); spiral(h, 0.43, 6.25, 0.15, Math.PI, 1, 0.032, [0.18, 6.08]); leaf(h, [[0.54, 6.06, 0.012], [0.61, 6.2, 0.032], [0.59, 6.42, 0.014]], 0.11, 2); } for (let k = -6; k <= 6; k++) leaf(moved(on, 0, 0, 0.004), [[k * 0.09, 2.96, 0.008], [k * 0.09, 3.01, 0.02], [k * 0.09, 3.06, 0.008]], 0.07, 1);
    for (const a of [0.12, 1.56]) { leaf(moved(q, 0, 0, 0.05), [[a, 6.04, 0.01], [a, 6.25, 0.022], [a, 6.48, 0.01]], 0.09, 3); }
    // the corner pilaster: the leaves of its capital, the carved block under the cornice; its panel was still to be seen in 1886 (Haupt), later worn away
    const c = moved(g, 0, 0, PILASTER); flatCapital(c, 2.62, 3.15, 5.08, 5.6); band(c, 2.6, 3.17, [[0, 5], [0.03, 5.015], [0.03, 5.05], [0, 5.065]]); tray(c, 2.62, 3.15, 6.07, 6.52, [[0, 0], [0.005, 0.03], [0.05, 0.03], [0.07, 0.003]], false); for (const e of [-1, 1]) spiral(side(c, e, 2.885), 0.11, 6.29, 0.1, Math.PI, 1, 0.026, [0.01, 6.15]); leaf(c, [[2.885, 6.14, 0.012], [2.885, 6.3, 0.034], [2.885, 6.46, 0.012]], 0.12, 2);
    if (year < 1900) { tray(c, 2.67, 3.1, 0.6, 4.9, [[0, 0], [0.005, 0.026], [0.035, 0.026], [0.05, 0.003]], false); candelabrum(c, 2.885, 0.72, 4.78, 0.42); }
  }
  // the frieze over the arch: scrolls from a winged child in the middle; the mask on the keystone
  const over = worn(moved(f, 0, 0, WALL), year); child(over, 0, 6.05, 0.44, 1, true); for (const s of [-1, 1]) rinceau(side(over, s), 0.24, 2.5, 6.27, 0.44, 5); face(moved(f, 0, 0, 1.52), [0, 5.61, 0.02], 0.13, 0.17, true);
  // the nails of the door
  kit.material = dark; const nail = moved(f, 0, 0, -0.34), put = (u: number, y: number) => { for (const s of [-1, 1]) lock(nail, s * u, y, 0.021, 0.014, 5); }; for (let k = 0; k < 32; k++) { put(0.105, 0.24 + k * 0.096); put(0.865, 0.24 + k * 0.096); } for (const y of [0.22, 0.905, 1.395, 2.065, 2.57, 3.25]) for (let k = 0; k < 7; k++) put(0.19 + k * 0.096, y);
}

/** The loggia: capitals, the frieze over it, the pedestals, the small door at its back. */
function loggia(f: Frame, W: string, deep: string, year: number) {
  const { kit } = f, BACK = -0.05; kit.material = W;
  const FR = worn(moved(f, 0, 0, BEAM), year);
  /** A garland of fruit hung up at two ends. */
  const swag = (u: number) => { const p = (t: number): P2 => [u + (t - 0.5) * 0.92, 11.98 - 0.29 * Math.sin(Math.PI * t) ** 0.8]; strip(FR, [0, 0.2, 0.5, 0.8, 1].map((t): P3 => [...p(t), 0.012]), 12, (t) => 0.018 + 0.032 * Math.sin(Math.PI * t), ROUND, 0.026); for (let k = 0; k < 9; k++) { const t = 0.14 + k * 0.09, [a, b] = p(t), w = 0.02 + 0.028 * Math.sin(Math.PI * t); lock(FR, a, b + w * (k % 2 ? 0.7 : -0.7), 0.036, 0.034, 7); } };
  for (let k = -2; k <= 2; k++) {
    const u = k * 0.98; swag(u); if (k === 2) for (const s of [-1, 1]) flower(FR, s * 2.44, 11.97, 0.04); if (k < 2) { const v = u + 0.49; flower(FR, v, 11.97, 0.045); for (const s of [-1, 1]) leaf(FR, [[v + s * 0.01, 11.94, 0.01], [v + s * 0.035, 11.82, 0.02], [v + s * 0.02, 11.68, 0.008]], 0.045, 2); }
    const top = moved(FR, u, 11.9, 0); // a bird with open wings and a shield by turns over the garlands
    if (k % 2) { strip(top, [[0, -0.12, 0.012], [0, -0.05, 0.03], [0, 0.06, 0.03], [0, 0.11, 0.012]], 6, (t) => 0.075 * Math.min(1, 0.25 + t * 1.5), ROUND, 0.016); rings(top, 0, 0.01, [[0.035, 0.03], [0.035, 0.05], [0.02, 0.055], [0, 0.055]], 10, 0, TAU); }
    else { strip(top, [[0, -0.1, 0.01], [0, -0.02, 0.03], [0, 0.05, 0.03], [0.012, 0.09, 0.022]], 6, (t) => 0.04 * Math.sin(0.5 + t * 2.1), ROUND, 0.014); lock(top, 0.022, 0.095, 0.024, 0.026, 6); for (const s of [-1, 1]) { const q = side(top, s); for (const [a, b, c] of [[0.1, 0.1, -0.03], [0.155, 0.085, -0.02], [0.205, 0.07, 0], [0.245, 0.06, 0.025]] as const) strip(q, [[a - 0.05, 0.07 + a * 0.1, 0.02], [a - 0.02, b * 0.55, 0.022], [a, c, 0.01]], 4, (t) => 0.034 * Math.sqrt(Math.max(0, 1 - t ** 4)), [[-1, -0.4], [0, 0.5], [1, -0.4]], 0.014); limb(q, [[0.02, 0.05, 0.022], [0.1, 0.1, 0.028], [0.2, 0.1, 0.02]], 0.05, 0.024, 6); } leaf(top, [[0, -0.07, 0.02], [0, -0.11, 0.022], [0, -0.16, 0.01]], 0.09, 1); }
  }
  for (const s of [-1, 1]) {
    const g = side(f, s); for (const u of [0.85, 2.48]) corinthian(g, u, 1.24, 0.108, 10.89, 11.222, 0.205); flatCapital(moved(g, 0, 0, 1.49), 2.62, 3.03, 10.78, 11.13); cherub(moved(g, 0, 0, BEAM + 0.04), 2.805, 11.84, 0.36);
    const p = moved(g, 0.85, 0, 1.403), h = moved(g, 2.465, 0, 1.413); for (const e of [-1, 1]) { const q = side(p, e); spiral(q, 0.06, 8.29, 0.045, Math.PI, 1, 0.016, [0.008, 8.2]); spiral(q, 0.06, 8.03, 0.045, Math.PI, -1, 0.016, [0.008, 8.12]); leaf(q, [[0.01, 7.86, 0.008], [0.05, 7.92, 0.02], [0.09, 7.9, 0.008]], 0.06, 1); } leaf(p, [[0, 7.84, 0.008], [0, 8.1, 0.022], [0, 8.38, 0.008]], 0.05, 3);
    cherub(h, 0, 8.3, 0.17); for (const e of [-1, 1]) { const q = side(h, e); limb(q, [[0.07, 8.24, 0.01], [0.05, 8.12, 0.018], [0, 8.07, 0.02]], 0.026, 0.03, 5); leaf(q, [[0, 7.86, 0.008], [0.04, 7.95, 0.02], [0.08, 7.99, 0.008]], 0.06, 1); } flower(h, 0, 7.99, 0.034);
    // the scrolls on the beam over the slanting cheek
    const cheek = moved(slant(g, [2.25, 1.25], [1.88, 0.92]), 0, 0, 0.01); rinceau(cheek, 0.03, 0.47, 10.97, 0.16, 3);
  }
  // at its back: the arch over the little door, its order, a round on each side
  kit.material = deep; const wall = moved(f, 0, 0, BACK); rings(wall, 0, 10.27, [[0.68, 0], [0.68, 0.05], [0.64, 0.07], [0.6, 0.05], [0.56, 0.06], [0.52, 0.01]], 20); band(wall, -0.72, 0.72, [[0, 9.87], [0.04, 9.88], [0.05, 9.95], [0.02, 9.97], [0.02, 10.06], [0.06, 10.12], [0.11, 10.18], [0.11, 10.25], [0, 10.27]]); band(wall, -0.8, 0.8, [[0, 11.13], [0.02, 11.14], [0.02, 11.19], [0.04, 11.2], [0.04, 11.26], [0, 11.28]]);
  for (const s of [-1, 1]) {
    const g = side(wall, s); block(g, 0.5, 0.7, 7.66, 9.87, 0, 0.04, 'tb'); pole(g, 0.6, 0.06, [[0.06, 8.5], [0.045, 8.55], [0.04, 9.6], [0.055, 9.63], [0.045, 9.66], [0.07, 9.8], [0.07, 9.87]], 9); block(g, 0.7, 0.8, 7.66, 11.13, 0, 0.03, 'tb');
    rings(g, 0.56, 11, [[0.12, 0], [0.12, 0.03], [0.095, 0.03], [0.09, 0.002]], 14, 0, TAU); face(g, [0.56, 11, 0.01], 0.08, 0.1, false); rings(g, 1.35, 10, [[0.3, 0], [0.3, 0.025], [0.275, 0.035], [0.25, 0.025], [0.245, 0.002]], 22, 0, TAU); rinceau(g, 0.84, 1.84, 11.2, 0.12, 5);
  }
}

/** The storey of niches: shells on the corner pilasters, the leaves and small orders of the middle, the scrolls that fall to the corners, the turrets. */
function crown(f: Frame, high: string, year: number, turrets: string) {
  const { kit } = f, D = STAGE, Y = LEDGE - 0.02; kit.material = high;
  for (const s of [-1, 1]) {
    const g = side(f, s), t = moved(g, 0, 0, TOP), c = moved(t, 2.765, 0, 0.05);
    // the upper windows, each between two thin columns in a frame
    rings(t, 1.915, 16.37, [[0.44, 0], [0.44, 0.03], [0.4, 0.035], [0.37, 0]], 12); tray(t, 1.43, 2.4, 15.58, 16.94, [[0, 0], [0.005, 0.02], [0.03, 0.02], [0.035, 0]], false); for (const u of [1.5, 2.33]) { pole(t, u, 0.03, [[0.05, 15.56], [0.05, 15.6], [0.038, 15.63], [0.034, 16.24], [0.045, 16.26], [0.036, 16.28], [0.06, 16.4], [0.06, 16.44]], 8); }
    // the corner pilaster: below leaves, a lozenge, above a shell under its capital
    tray(c, -0.14, 0.14, 13.2, 14.5, [[0, 0], [0.005, 0.016], [0.022, 0.016], [0.03, 0.002]], false); candelabrum(c, 0, 14.72, 15.16, 0.22); tray(c, -0.14, 0.14, 14.62, 15.24, [[0, 0], [0.005, 0.016], [0.022, 0.016], [0.03, 0.002]], false); tray(c, -0.14, 0.14, 15.86, 16.66, [[0, 0], [0.005, 0.016], [0.022, 0.016], [0.03, 0.002]], false);
    for (const e of [1, -1]) for (const o of [0, 0.045]) for (const q of [-1, 1]) limb(side(c, q), [[0, 15.55 + e * (0.25 - o), 0.006], [0.06, 15.55 + e * (0.145 - o), 0.008], [0.12, 15.55 + e * (0.04 - o), 0.006]], 0.014, 0.014, 2); flower(c, 0, 15.55, 0.05);
    rings(c, 0, 16.5, [[0.125, 0], [0.125, 0.016], [0.105, 0.016], [0.1, 0.002]], 12); for (let k = 0; k < 7; k++) { const a = Math.PI * (k + 0.5) / 7; limb(c, [[0, 16.5, 0.008], [Math.cos(a) * 0.05, 16.5 + Math.sin(a) * 0.05, 0.016], [Math.cos(a) * 0.1, 16.5 + Math.sin(a) * 0.1, 0.008]], 0.012, 0.034, 2); }
    band(c, -0.18, 0.18, [[0, 16.68], [0.02, 16.7], [0.02, 16.74], [0, 16.76]]); block(t, 0.92, 1.26, 15.96, 16.72, 0, 0.03, 'tb'); band(t, 0.92, 1.26, [[0.03, 16.7], [0.05, 16.72], [0.05, 16.77], [0.03, 16.79], [0.03, 16.95], [0.08, 17.0], [0.08, 17.06]]);
    // a lesser niche: its arch, the small pillars that carry it, the pillars of the middle
    const n = moved(g, 0, 0, D - 0.06), u = 1.47; rings(n, u, 13.98, [[0.36, 0], [0.36, 0.025], [0.33, 0.035], [0.29, 0]], 18); for (const a of [1.14, 1.8]) { block(n, a - 0.035, a + 0.035, Y, 13.96, 0, 0.035, 'tb'); band(n, a - 0.035, a + 0.035, [[0.035, 13.94], [0.055, 13.96], [0.055, 14.0], [0, 14.01]]); leaf(n, [[u + (a > u ? 0.26 : -0.26), 14.36, 0.008], [u + (a > u ? 0.3 : -0.3), 14.3, 0.018], [u + (a > u ? 0.34 : -0.34), 14.18, 0.008]], 0.06, 1); }
    for (const [a, b] of [[0.64, 0.76], [0.94, 1.07], [1.86, 1.99]] as const) { band(g, a, b, [[0.02, Y], [0.02, 13.18], [0, 13.2]], D); band(g, a, b, [[0, 14.3], [0.015, 14.31], [0.015, 14.34], [0, 14.35], [0.025, 14.42], [0.025, 14.44]], D); tray(moved(g, 0, 0, D), a + 0.02, b - 0.02, 13.24, 14.26, [[0, 0], [0.003, 0.01], [0.013, 0.01], [0.016, 0.001]], false); }
    corinthian(g, 0.85, 1.61, 0.055, 14.28, 14.45, 0.1); spiral(moved(g, 0, 0, D - 0.07), 0.71, 15.35, 0.05, 0, 1, 0.014);
    // the scroll: hollow rays that spread from its lower corner, a roll along its edge, a small bust at the end of it
    const v = moved(g, 0, 0, TOP + 0.12), edge: P2[] = [[2.1, 14.26], [2.15, 14.13], [2.17, 13.98], [2.28, 13.84], [2.42, 13.74], [2.5, 13.72]], o: P2 = [2.01, Y + 0.02];
    { const lip: P2[] = [[2.72, Y + 0.02], [2.72, 13.46], [2.64, 13.66], [2.5, 13.7], [2.42, 13.72], [2.28, 13.82], [2.16, 13.97], [2.13, 14.13], [2.04, 14.24]], n = 22;
      const reach = (a: number) => { const c = Math.cos(a), e = Math.sin(a); let l = 9; for (let i = 0; i + 1 < lip.length; i++) { const [x, y] = [lip[i][0] - o[0], lip[i][1] - o[1]], [p, q] = [lip[i + 1][0] - lip[i][0], lip[i + 1][1] - lip[i][1]], k = c * q - e * p, t = (x * q - y * p) / k, m = (x * e - y * c) / k; if (Math.abs(k) > 1e-9 && t > 0 && m >= -1e-6 && m <= 1 + 1e-6) l = Math.min(l, t); } return l; };
      net(v, [0.08, 0.35, 0.65, 0.9, 1].map((t, j) => Array.from({ length: n + 1 }, (_, i) => { const a = 0.02 + i / n * 1.52, l = reach(a); return v.at(o[0] + Math.cos(a) * l * t, o[1] + Math.sin(a) * l * t, j === 4 ? 0.002 : 0.012 + (i % 2 ? 0.032 * t : 0)); })), f.out); }
    limb(v, [[2.05, 14.2, 0.02], [2.11, 14.24, 0.026], [2.14, 14.16, 0.028], [2.09, 14.12, 0.028]], 0.06, 0.04, 8); limb(v, [...edge.slice(1).map(([a, b]): P3 => [a, b - 0.03, 0.02]), [2.58, 13.68, 0.024], [2.64, 13.56, 0.03], [2.58, 13.48, 0.03], [2.53, 13.55, 0.03]], 0.06, 0.05, 16);
    strip(v, [[2.66, 13.5, 0.02], [2.655, 13.64, 0.05], [2.64, 13.76, 0.06], [2.63, 13.83, 0.04]], 5, (q) => 0.085 - 0.06 * q, ROUND, 0.045); face(v, [2.63, 13.9, 0.045], 0.1, 0.14, false); lock(v, 2.63, 13.96, 0.05, 0.03, 6);
  }
  // round the middle niche: the lunette over the blind arch, ribs in the soffit, the carved strip, a head among rays in the pediment
  const b = moved(f, 0, 0, 1.12); rings(b, 0, 14.6, [[0.45, 0], [0.45, 0.03], [0.4, 0.03], [0.385, 0.002]], 16); for (const s of [-1, 1]) { const g = side(b, s); block(g, 0.39, 0.45, Y, 14.6, 0, 0.03, 'tb'); band(g, 0.45, 0.58, [[0, 14.28], [0.03, 14.3], [0.03, 14.38], [0.05, 14.41], [0.05, 14.44], [0, 14.46]]); child(g, 0.17, 15.06, 0.24, 1); leaf(g, [[0.3, 15.04, 0.01], [0.42, 15, 0.03], [0.5, 14.9, 0.012]], 0.12, 2); }
  for (let k = 0; k <= 8; k++) { const a = Math.PI * (k + 0.5) / 9, g: Frame = { kit, out: f.at(-Math.cos(a), -Math.sin(a), 0.2).sub(f.at(0, 0, 0)), at: (x, y, z) => f.at(Math.cos(a) * (0.58 - z) - Math.sin(a) * x, 14.86 + Math.sin(a) * (0.58 - z) + Math.cos(a) * x, 1.28 + y) }; tray(g, -0.085, 0.085, -0.12, 0.12, [[0, 0], [0.004, 0.014], [0.02, 0.014], [0.026, 0.002]], false); flower(g, 0, 0, 0.045); }
  const strips = worn(moved(f, 0, 0, D + 0.04), year); for (const s of [-1, 1]) rinceau(side(strips, s), 0.1, 0.94, 15.69, 0.22, 4); cherub(strips, 0, 15.69, 0.2);
  { // a sun in the pediment: a disc with a head under the ridge, its rays out to the edges (round on the slide of 1982-90, the rays clear in 2026)
    const y0 = 16.17, q = moved(f, 0, 0, D + 0.04), n = 34; for (let k = 0; k < n; k++) { const a = TAU * (k + 0.5) / n, c = Math.cos(a), e = Math.sin(a), l = Math.min(0.9, e < 0 ? (15.96 - y0) / e : 9, (16.32 - y0) / (e + Math.abs(c) * 0.39)); if (l > 0.15) strip(q, [[c * 0.1, y0 + e * 0.1, 0.008], [c * (0.1 + l) / 2, y0 + e * (0.1 + l) / 2, 0.022], [c * l, y0 + e * l, 0.006]], 3, (t) => 0.01 + 0.1 * l * t, ROUND, 0.014); }
    if (year < 1990) rings(q, 0, y0, [[0.125, 0], [0.125, 0.03], [0.105, 0.035], [0.09, 0.015], [0, 0.02]], 18, 0, TAU); face(q, [0, y0, 0.03], 0.1, 0.13, true); }
  // since the 1990s its slopes are broken stone with stumps of what sat on them (outline off the photograph of 2026); before that a ball on each corner: a guess
  if (year >= 1990) {
    kit.material = turrets; // black with weather
    const top: P2[] = [[-1.11, 15.95], [-1.11, 16.02], [-1.07, 16.1], [-1.09, 16.15], [-0.99, 16.31], [-0.98, 16.45], [-0.93, 16.48], [-0.86, 16.46], [-0.84, 16.35], [-0.75, 16.28], [-0.58, 16.24], [-0.39, 16.32], [-0.28, 16.3], [-0.15, 16.37], [-0.05, 16.45], [0.04, 16.47], [0.14, 16.43], [0.16, 16.34], [0.32, 16.33], [0.47, 16.29], [0.58, 16.23], [0.7, 16.26], [0.83, 16.28], [0.9, 16.34], [1.03, 16.34], [1.1, 16.23], [1.11, 16.07], [1.11, 15.95]];
    const edge = (u: number) => 15.91 + 0.4 * (1 - Math.abs(u) / 1.11), line = top.map(([u, y]): P2 => [u, 15.95 + (y - 15.95) * 1.3]).flatMap((p, i) => i + 1 < top.length ? [p, [(p[0] + top[i + 1][0]) / 2, (p[1] + 15.95 + (top[i + 1][1] - 15.95) * 1.3) / 2] as P2] : [p]), soft = (i: number) => { let y = 0, c = 0; for (let k = -3; k <= 3; k++) if (line[i + k]) { y += line[i + k][1]; c++; } return y / c; };
    const row = (h: (i: number) => number, d: number, wave = 0) => [f.at(-1.11, 15.945, TOP), ...line.map(([u], i) => f.at(u, h(i), d + wave * Math.sin(u * 9 + d * 31))), f.at(1.11, 15.945, TOP)], low = (i: number) => Math.min(edge(line[i][0]), line[i][1] - 0.005), mid = (i: number, t: number) => low(i) + Math.max(0.01, (soft(i) - low(i)) * t);
    for (const [u, h, w, d] of [[-0.95, 0.66, 0.11, 0.07], [-0.83, 0.3, 0.12, 0.08], [-0.6, 0.15, 0.13, 0.08], [-0.34, 0.16, 0.12, 0.09], [0, 0.34, 0.12, 0.08], [0.24, 0.14, 0.15, 0.09], [0.52, 0.16, 0.14, 0.08], [0.76, 0.26, 0.12, 0.09], [0.96, 0.52, 0.13, 0.07]] as const) pole(f, u, D + d, [[w * 0.7, edge(u) + 0.03], [w, edge(u) + h * 0.35], [w * 0.9, edge(u) + h * 0.72], [w * 0.55, edge(u) + h * 0.95], [0, edge(u) + h]], 8, { smooth: true, flat: 0.8 });
    const heap = [row(low, D + 0.05), row((i) => low(i) + 0.005, D + 0.14), row((i) => mid(i, 0.25), D + 0.17, 0.01), row((i) => mid(i, 0.34), D + 0.12, 0.02), row((i) => mid(i, 0.75), D + 0.08, 0.03), row((i) => Math.max(mid(i, 0.8), line[i][1]), D, 0.02), row((i) => line[i][1] - 0.03, TOP)]; net(f, heap, f.out); for (const s of [-1, 1]) kit.fan([f.at(s * 1.11, 15.945, TOP), ...heap.map((r) => r[s < 0 ? 1 : r.length - 2])], f.at(s, 0, 0).sub(f.at(0, 0, 0)));
  }
  else if (year >= 1905) for (const [u, y, h] of [[-0.95, 16.04, 0.3], [0, 16.42, 0.16], [0.96, 16.04, 0.2]] as const) block(f, u - 0.09, u + 0.09, y, y + h, TOP + 0.06, D + 0.16);
  else for (const [u, y] of [[-1.05, 16.02], [0, 16.42], [1.05, 16.02]] as const) pole(f, u, D + 0.08, [[0.07, y - 0.02], [0.05, y + 0.05], [0.1, y + 0.16], [0.05, y + 0.25], [0, y + 0.28]], 8);
  // the corner of the great cornice has a bracket on its return too; on each return the ledge carries the rest of a falling scroll
  kit.material = high; for (const s of [-1, 1]) { const g = side(f, s), w = slant(g, [2.87, TOP], [2.87, -0.1]); bracket(w, -0.05, true); cutout(slant(g, [2.93, TOP], [2.93, -0.1]), [[0.28, Y], [1.24, Y], [1.2, 13.24], [0.95, 13.27], [0.66, 13.37], [0.42, 13.5], [0.28, 13.55]], -0.02, 0.13, [0.5, 13.2]); }
  // the turrets: a round over the doorway, thin candlesticks before the drum, a roll between each post and the drum, a ball on the post by the loggia
  kit.material = turrets; for (const s of [-1, 1]) {
    const g = side(f, s), U = 3.34, E = 0.24, n: P2 = [Math.cos(DOOR), Math.sin(DOOR)], look = (r: number): Frame => ({ kit, out: g.at(n[0], 0, n[1]).sub(g.at(0, 0, 0)), at: (v, y, d) => g.at(U + n[0] * (r + d) - n[1] * v, y, E + n[1] * (r + d) + n[0] * v) }), q = look(0.435), r = slant(g, ...RAIL), L = r.long;
    rings(q, 0, 9.55, [[0.125, -0.03], [0.125, 0.035], [0.1, 0.045], [0.08, 0.02], [0, 0.02]], 16, 0, TAU); lock(moved(q, 0, 0, 0.02), 0, 9.55, 0.055, 0.03, 9); for (const v of [-0.12, 0.12]) block(q, v - 0.018, v + 0.018, 8.96, 9.44, -0.04, 0.012);
    for (const t of [0.36, 0.62, 0.9, L - 0.33]) pole(r, t, -0.06, [[0.05, 7.66], [0.05, 7.71], [0.025, 7.76], [0.04, 7.88], [0.022, 7.98], [0.045, 8.12], [0.022, 8.26], [0.05, 8.33], [0.05, 8.41]], 7);
    for (const [t, e] of [[0.3, 1], [L - 0.26, -1]] as const) { const m = moved(r, 0, 0, -0.11), v = (x: number) => t + e * x; for (const o of [0.02, -0.06]) limb(moved(m, 0, 0, o), [[v(0.0), 8.86, 0.02], [v(0.05), 8.95, 0.03], [v(0.14), 8.93, 0.03], [v(0.16), 8.83, 0.03], [v(0.09), 8.79, 0.03], [v(0.08), 8.86, 0.03]], 0.06, 0.05, 12); block(m, v(0), v(0.14), 8.57, 8.84, -0.05, 0.02); }
    pole(r, L - 0.15, -0.11, [[0.07, 8.91], [0.05, 8.95], [0.09, 9.02], [0.09, 9.07], [0, 9.14]], 10); pole(g, U, E, [[0.075, 11.22], [0.1, 11.24], [0.1, 11.27], [0.06, 11.31], [0, 11.34]], 8); for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + 0.4; lock({ ...look(0), at: (v, y, d) => g.at(U + Math.cos(a) * (0.07 + d) - Math.sin(a) * v, y, E + Math.sin(a) * (0.07 + d) + Math.cos(a) * v) }, 0, 11.1, 0.02, 0.01, 5); }
  }
}

export const especiosaCarving: Builder = (own, it, land, detail, year) => {
  if (detail) return;
  const { kit } = within('portaEspeciosa', own, it, land), f = facade(kit, -9.95, -16.05, -1, 0), { high, warm, deep } = especiosaStone(year), W = year >= 1800 && year < 1900 ? 'stoneAncaOld' : 'stoneAnca';
  if (it.id === 'especiosa-door') door(f, W, high, warm, 'timberDark', year); else if (it.id === 'especiosa-loggia') loggia(f, W, deep, year); else crown(f, high, year, year < 1990 ? high : 'stoneSeMid');
};

