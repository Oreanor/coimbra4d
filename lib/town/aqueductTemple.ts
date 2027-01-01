import { v3, type MeshKit, type V3 } from '../../src/world3d/landmarks/meshKit.ts';
import { MeshKit as Kit } from '../../src/world3d/landmarks/meshKit.ts';
import { domeProfile, facade, rect, swept, turned, type Facade, type Plan } from '../../src/world3d/landmarks/parts.ts';
import type { Detail } from './build.ts';
import { mould } from './monuments/bronze.ts';
import { aqueductCast } from './monuments/aqueductCast.ts';
import { bar, escutcheon, inscription, plate, type Place } from './monuments/stoneRelief.ts';

// What is carved on the arch of honour of the aqueduct: the little temple with Sebastian and Roch, the two frames of relief, the four tablets.
// Sizes: three photographs of 2011-2025 solved together, the heights tied to the DGT's laser points. See dossiers/aqueduct-saints.md.

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0), TAU = Math.PI * 2;

/** The same kit, but what is drawn with it is pushed aside by `slope` for each metre it lies before the plane z = `mid`. */
export function slanted(kit: MeshKit, slope: number, mid: number): MeshKit {
  const aside = (p: V3) => v3(p.x + slope * (p.z - mid), p.y, p.z), own = Object.create(kit) as MeshKit;
  own.tri = (a, b, c, out) => { const back = out && b.clone().sub(a).cross(c.clone().sub(a)).dot(out) < 0; Kit.prototype.tri.call(own, aside(a), aside(back ? c : b), aside(back ? b : c)); };
  own.smoothSurface = (vertices, indices) => Kit.prototype.smoothSurface.call(own, vertices.map(aside), indices);
  return own;
}

// ── relief ────────────────────────────────────────────────────────────────────────────────────────────────────────────────

let saints: Record<string, ReturnType<typeof mould>> | undefined;
const saint = (name: string) => (saints ??= {})[name] ??= mould(aqueductCast[name]);
/** A small cast set on a relief; `k` = -1 mirrors it. */
function set(kit: MeshKit, at: Place, name: string, u: number, y: number, d: number, k = 1, size = 1) { const { vertices, indices } = saint(name); kit.smoothSurface(vertices.map((v) => at(u + v.x * k * size, y + v.y * size, d + v.z * size)), k > 0 ? indices : indices.slice().reverse()); }
const disc = (u: number, y: number, r: number, n: number): Plan => Array.from({ length: n }, (_, i) => { const a = (i + 0.5) / n * TAU; return [u + Math.cos(a) * r, y + Math.sin(a) * r]; });
const leaf = (kit: MeshKit, at: Place, u: number, y: number, turn: number, long: number, wide: number, d: number) => { const c = Math.cos(turn), s = Math.sin(turn), p = (a: number, b: number): [number, number] => [u + c * a - s * b, y + s * a + c * b]; plate(kit, at, [p(0, 0), p(long * 0.35, -wide * 0.9), p(long * 0.72, -wide * 0.8), p(long, 0), p(long * 0.72, wide * 0.8), p(long * 0.35, wide * 0.9)], d, d + 0.005, 0.011); };

/** Flowers, bells, buckles and knots of leaves that hang one from another down the field of a pilaster. */
function drops(kit: MeshKit, at: Place, u: number, y0: number, y1: number, d: number, seed: number) {
  const n = Math.round((y1 - y0) / 0.17), step = (y1 - y0) / n;
  bar(kit, at, [[u, y0 + step * 0.4, 0.005], [u, y1, 0.005]], d, d + 0.006);
  for (let i = 0; i < n; i++) {
    const y = y1 - (i + 0.5) * step, kind = (i * 3 + seed) % 5;
    if (kind === 0) { for (let k = 0; k < 5; k++) leaf(kit, at, u, y, Math.PI / 2 + k / 5 * TAU, 0.055, 0.022, d); plate(kit, at, disc(u, y, 0.016, 8), d, d + 0.02, 0.006); }
    else if (kind === 3) { for (const s of [-1, 1]) for (const t of [0.75, 0, -0.75]) leaf(kit, at, u, y, s > 0 ? t : Math.PI - t, 0.058, 0.017, d); plate(kit, at, disc(u, y, 0.02, 8), d, d + 0.02, 0.008); }
    else if (kind === 1) { for (const t of [-2.35, -1.57, -0.79]) leaf(kit, at, u, y + 0.045, t, 0.1, 0.022, d); plate(kit, at, disc(u, y + 0.05, 0.021, 8), d, d + 0.018, 0.004); }
    else if (kind === 2) { plate(kit, at, [[u - 0.045, y - 0.038], [u + 0.045, y - 0.038], [u + 0.045, y + 0.038], [u - 0.045, y + 0.038]], d, d + 0.01); plate(kit, at, disc(u, y, 0.028, 10), d, d + 0.018, 0.008); for (const s of [-1, 1]) leaf(kit, at, u + s * 0.042, y, s > 0 ? 0 : Math.PI, 0.02, 0.018, d); }
    else { plate(kit, at, [[u - 0.032, y + 0.016], [u - 0.019, y - 0.045], [u + 0.019, y - 0.045], [u + 0.032, y + 0.016], [u + 0.019, y + 0.046], [u - 0.019, y + 0.046]], d, d + 0.014, 0.01); for (const s of [-1, 1]) leaf(kit, at, u + s * 0.022, y + 0.04, s > 0 ? -0.9 : Math.PI + 0.9, 0.06, 0.015, d); }
  }
}

type Frame = { u: number; d: number; y0: number; y1: number; w: number; pil: number; out: number; over: readonly [number, number, number]; feet: number };
/** Two carved pilasters on a ledge with brackets, an entablature with a row of eggs over them; the field between is left to the caller. */
function frame(f: Facade, q: Frame, seed: number, detail: Detail) {
  const { kit } = f, { u, d, y0, y1, w, pil, out } = q, [beam, eggs, top] = q.over, at: Place = (a, h, e) => f.at(u + a, h, d + e), block = (a: number, b: number, h0: number, h1: number, e0: number, e1: number) => f.block(u + a, u + b, h0, h1, d + e0, d + e1), a0 = y1 + beam, a1 = a0 + eggs, a2 = a1 + top;
  kit.material = 'limeGrey';
  block(-w - 0.08, w + 0.08, y0 - 0.07, y0, 0, out + 0.12); block(-w - 0.03, w + 0.03, y0 - 0.13, y0 - 0.07, 0, out + 0.06);
  for (const k of [-1, 1]) {
    const c = k * (w - pil / 2), e = pil / 2;
    block(c - e, c + e, y0, y1, 0, out); block(c - e - 0.02, c + e + 0.02, y0 - 0.13 - q.feet, y0 - 0.13, 0, out + 0.05);
  }
  block(-w, w, y1, a0, 0, out + 0.01); block(-w - 0.02, w + 0.02, a0, a1, 0, out + 0.05);
  block(-w - 0.13, w + 0.13, a1, a1 + top * 0.45, 0, out + 0.17); block(-w - 0.17, w + 0.17, a1 + top * 0.45, a2, 0, out + 0.22);
  if (detail) return a2;
  for (const k of [-1, 1]) {
    const c = k * (w - pil / 2), e = pil / 2, cap = y1 - 0.19;
    // the raised edges of the pilaster, its capital of leaves and horns, a mask on the bracket
    for (const s of [-1, 1]) plate(kit, at, [[c + s * e, y0 + 0.02], [c + s * (e - 0.022), y0 + 0.02], [c + s * (e - 0.022), cap - 0.03], [c + s * e, cap - 0.03]], out, out + 0.012);
    drops(kit, at, c, y0 + 0.05, cap - 0.05, out, seed + (k > 0 ? 2 : 0));
    block(c - e - 0.008, c + e + 0.008, cap - 0.03, cap, 0, out + 0.014);
    for (const s of [-1, 0, 1]) leaf(kit, at, c + s * e * 0.55, cap, Math.PI / 2 + s * -0.25, 0.14, 0.03, out);
    for (const s of [-1, 1]) plate(kit, at, disc(c + s * (e - 0.008), y1 - 0.055, 0.03, 9), out, out + 0.03, 0.01);
    block(c - e - 0.022, c + e + 0.022, y1 - 0.026, y1, 0, out + 0.032);
    const m = y0 - 0.13 - q.feet / 2;
    set(kit, at, 'mask', c, m, out + 0.055, 1, q.feet * 5.5); for (const s of [-1, 1]) leaf(kit, at, c + s * q.feet * 0.24, m + q.feet * 0.12, s > 0 ? 0.3 : Math.PI - 0.3, e * 0.5, 0.02, out + 0.05);
  }
  // the field between the brackets
  block(-w + pil, w - pil, y0 - 0.13 - q.feet + 0.01, y0 - 0.13, 0, 0.03);
  const n = Math.round(w / 0.0225 / 2);
  for (let i = 0; i < n; i++) { const x = -w + (i + 0.5) / n * 2 * w, h = eggs * 0.42, m = a0 + eggs / 2; plate(kit, at, [[x - 0.019, m + h * 0.3], [x - 0.016, m - h * 0.35], [x, m - h], [x + 0.016, m - h * 0.35], [x + 0.019, m + h * 0.3], [x + 0.01, m + h * 0.9], [x - 0.01, m + h * 0.9]], out + 0.05, out + 0.056, 0.012); plate(kit, at, [[x + 0.019, m + h * 0.9], [x + 0.0225, m - h], [x + 0.026, m + h * 0.9]], out + 0.05, out + 0.06); }
  block(-w + 0.02, w - 0.02, y1 + beam * 0.5, y1 + beam * 0.5 + 0.018, 0, out + 0.022);
  return a2;
}

/** A scroll beside the cartouche: a curl above, its back to the block, a curl at the end of the cornice. */
const scroll = (k: number, y: number): [number, number, number][] => smooth([[0.5, 0.34, 0.01], [0.49, 0.39, 0.014], [0.43, 0.425, 0.018], [0.35, 0.4, 0.022], [0.305, 0.31, 0.027], [0.31, 0.2, 0.03], [0.36, 0.1, 0.03], [0.45, 0.045, 0.027], [0.56, 0.035, 0.024], [0.63, 0.075, 0.02], [0.615, 0.12, 0.015], [0.575, 0.11, 0.011]], 3).map(([u, h, w]) => [k * u, y + h, w] as [number, number, number]);
/** A smooth line through points, `n` pieces between two. */
export function smooth(p: number[][], n: number): number[][] {
  return p.flatMap((b, i) => { const a = p[Math.max(0, i - 1)], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; return c ? Array.from({ length: n }, (_, k) => { const t = k / n; return b.map((v, q) => v + 0.5 * t * (c[q] - a[q] + t * (2 * a[q] - 5 * v + 4 * c[q] - d[q] + t * (3 * (v - c[q]) + d[q] - a[q])))); }) : [b]; });
}

/** On the gable: to the street of the garden the arms of Portugal, to the town a cross that stands on a ball and a pillar between four cherubs. */
export function arms(f: Facade, d: number, ridge: number, royal: boolean, detail: Detail) {
  const { kit } = f, y0 = ridge + 0.5, y1 = y0 + 1.68, w = 0.69, at: Place = (u, h, e) => f.at(u, h, d + e);
  const top = frame(f, { u: 0, d, y0, y1, w, pil: 0.19, out: 0.12, over: [0.16, 0.1, 0.12], feet: 0.2 }, royal ? 1 : 0, detail);
  kit.material = royal ? 'limeDark' : 'limeCream'; f.panel(-w + 0.19, w - 0.19, y0, y1, d + 0.02);
  if (detail) { if (royal) { kit.material = 'stoneDark'; f.block(-0.44, 0.44, y0 + 0.15, y1 - 0.35, d, d + 0.08); } else { kit.material = 'limeGrey'; f.block(-0.06, 0.06, y0 + 0.4, y1 - 0.1, d, d + 0.14); f.block(-0.2, 0.2, y1 - 0.34, y1 - 0.26, d, d + 0.14); } return; }
  if (royal) {
    kit.material = 'limeGrey';
    f.block(-0.25, 0.25, top, top + 0.42, d, d + 0.2); f.block(-0.28, 0.28, top + 0.42, top + 0.47, d, d + 0.24); f.panel(-0.5, 0.5, y1 - 0.31, y1, d + 0.03);
    for (const k of [-1, 1]) { f.block(k * 0.215 - 0.014, k * 0.215 + 0.014, top + 0.04, top + 0.39, d, d + 0.22); const h = top + 0.215 + k * 0.161; f.block(-0.229, 0.229, h - 0.014, h + 0.014, d, d + 0.22); }
    plate(kit, at, disc(0, top + 0.215, 1, 20).map(([a, b]) => [a * 0.16, top + 0.215 + (b - top - 0.215) * 0.115]), 0.2, 0.208); plate(kit, (a, h, e) => at(a, h, e), escutcheon(0.06, top + 0.28, top + 0.21, 8), 0.208, 0.222);
    for (const k of [-1, 1]) bar(kit, at, scroll(k, top), 0, 0.16);
    const castle = (u: number, y: number, t = 0) => {
      const p = (a: number, b: number): [number, number] => [u + a * Math.cos(t) - b * Math.sin(t), y + a * Math.sin(t) + b * Math.cos(t)], box = (a: number, b: number, h: number, g: number, e: number) => plate(kit, at, [p(a, h), p(b, h), p(b, g), p(a, g)], 0.07, e);
      kit.material = 'limeGrey'; box(-0.05, 0.05, -0.06, 0.018, 0.118); for (const k of [-1, 0, 1]) { box(k * 0.034 - 0.016, k * 0.034 + 0.016, 0.018, k ? 0.05 : 0.066, k ? 0.126 : 0.12); } kit.material = 'stoneDark'; plate(kit, at, [p(-0.013, -0.06), p(0.013, -0.06), p(0.013, -0.025), p(0, -0.01), p(-0.013, -0.025)], 0.118, 0.12);
    };
    kit.material = 'limeSmoke';
    plate(kit, at, escutcheon(0.47, y1 - 0.32, y0 + 0.5, 22), 0.02, 0.075);
    plate(kit, at, escutcheon(0.335, y1 - 0.47, y0 + 0.525, 20), 0.075, 0.13);
    for (const u of [-0.405, 0, 0.405]) castle(u, y1 - 0.395);
    for (const k of [-1, 1]) { castle(k * 0.405, y1 - 0.91); castle(k * 0.285, y0 + 0.215, k * 0.75); }
    for (const [u, y] of [[0, 1.02], [-0.222, 0.72], [0, 0.72], [0.222, 0.72], [0, 0.41]]) {
      kit.material = 'limeGrey'; plate(kit, (a, h, e) => at(u + a, h, e), escutcheon(0.1, y0 + y + 0.135, y0 + y - 0.032, 12), 0.13, 0.155);
      kit.material = 'limeSmoke'; for (const [a, b] of [[-0.045, 0.068], [0.045, 0.068], [0, 0.008], [-0.045, -0.052], [0.045, -0.052]]) plate(kit, at, disc(u + a, y0 + y + b, 0.027, 10), 0.155, 0.168, 0.004);
    }
    return;
  }
  kit.material = 'limeGrey';
  // a round dish, in it a ball on a short column; from the ball a pillar rises to the cross
  const m = y0 + 0.9, rim = (i: number, r: number, e: number) => { const a = i / 28 * TAU; return at(Math.cos(a) * r, m + Math.sin(a) * r, e); };
  for (let i = 0; i < 28; i++) for (const [r, e, q, g] of [[0.215, 0.02, 0.205, 0.075], [0.205, 0.075, 0.175, 0.08], [0.175, 0.08, 0.13, 0.04], [0.13, 0.04, 0, 0.022]]) { const c = at(0, m, 0.4).sub(rim(i, r, e)); if (q) kit.quad(rim(i, r, e), rim(i + 1, r, e), rim(i + 1, q, g), rim(i, q, g), c); else kit.tri(rim(i, r, e), rim(i + 1, r, e), rim(i, 0, g), c); }
  const o = at(0, 0, 0.12);
  turned(kit, o.x, o.z, [[0.075, y0 + 0.6], [0.075, y0 + 0.63], [0.056, y0 + 0.65], [0.054, y0 + 0.76], [0.066, y0 + 0.785], [0.054, y0 + 0.805], ...Array.from({ length: 10 }, (_, i): [number, number] => { const a = -1.05 + i / 9 * 2.1; return [Math.cos(a) * 0.1, m + Math.sin(a) * 0.1]; })], 20);
  f.block(-0.1, 0.1, y0 + 0.55, y0 + 0.6, d, d + 0.22);
  swept(kit, rect(o.x - 0.075, o.z - 0.075, o.x + 0.075, o.z + 0.075), [[0, m + 0.07], [-0.018, y0 + 1.2], [0.004, y0 + 1.205], [0.004, y0 + 1.235], [-0.02, y0 + 1.245], [-0.02, y0 + 1.3], [-0.004, y0 + 1.305], [-0.004, y0 + 1.325], [-0.075, y0 + 1.33]]);
  kit.material = 'limeDark';
  const c = y0 + 1.5;
  plate(kit, at, [[-0.034, y0 + 1.325], [0.034, y0 + 1.325], [0.02, c], [-0.02, c]], 0.085, 0.155); plate(kit, at, [[-0.02, c], [0.02, c], [0.036, c + 0.21], [-0.036, c + 0.21]], 0.085, 0.155);
  for (const k of [-1, 1]) plate(kit, at, [[0, c - 0.02], [k * 0.19, c - 0.038], [k * 0.19, c + 0.038], [0, c + 0.02]], 0.085, 0.155);
  kit.material = 'limeCream';
  for (const k of [-1, 1]) { set(kit, at, 'cherub', k * 0.235, y0 + 1.44, 0.02, -k); set(kit, at, 'cherub', k * 0.195, y0 + 0.38, 0.02, -k); }
}

/** The stone to the left of the arms, as far as it can be read: King Sebastian and the year 1570. */
const SEBASTIAN = ['ANNO.SALVTIS.H', 'VMANAE.1570.INVI', 'CTISSIMVS.LVSITA', 'NIAE.REX.SEBASTIA', 'NVS.I.NOBILEM.HV', 'NC.AQVAEDVCTVM', 'QVI.MVLTIS.ANTE', 'SECVLIS.PARTIM', 'VETVSTATE.CORR', 'VERAT.PARTIM.EX', 'CISO.ET.PERFOR', 'ATO.VRBIS.MO', 'NTE.LONGVA'];

/** A tablet of pale stone with its Latin lines between two carved pilasters; its cornice runs on from that of the arch, a shell stands over it. */
export function tablet(f: Facade, u: number, under: number, ridge: number, read: boolean, detail: Detail) {
  const { kit, at, out } = f, y0 = under - 1.85, y1 = under - 0.02, w = 0.62, here: Place = (a, h, e) => at(u + a, h, e);
  frame(f, { u, d: 0, y0, y1, w, pil: 0.17, out: 0.1, over: [0.06, 0.11, ridge - y1 - 0.17], feet: 0.24 }, u > 0 ? 3 : 1, detail);
  kit.material = 'limeCream'; f.panel(u - w + 0.17, u + w - 0.17, y0, y1, 0.05);
  if (detail) return;
  kit.material = 'limeGrey';
  // the edge of the slab, the strip of scrolls under the lines
  for (const k of [-1, 1]) f.block(u + k * 0.435 - 0.013, u + k * 0.435 + 0.013, y0, y1, 0.05, 0.075);
  f.block(u - 0.44, u + 0.44, y0 + 0.06, y0 + 0.085, 0.05, 0.075); f.block(u - 0.44, u + 0.44, y0 + 0.2, y0 + 0.215, 0.05, 0.065); f.block(u - 0.44, u + 0.44, y1 - 0.06, y1 - 0.04, 0.05, 0.07);
  for (const k of [-1, 1]) for (const [a, t] of [[0.06, 0.3], [0.18, -0.3], [0.3, 0.3]]) leaf(kit, here, k * a, y0 + 0.14 - t * 0.07, k > 0 ? t : Math.PI - t, 0.12, 0.022, 0.05);
  plate(kit, here, disc(0, y0 + 0.14, 0.028, 8), 0.05, 0.07, 0.008);
  // the shell between its two rolled ends
  const y = ridge, n = 11, R = 0.37, H = 0.3, rim = (i: number, g = 1): [number, number] => { const a = i / (2 * n) * Math.PI; return [-Math.cos(a) * R * g, y + Math.sin(a) * H * g]; };
  for (let i = 0; i < 2 * n; i++) {
    const e = (k: number) => k % 2 ? 0.17 : 0.145, a = rim(i), b = rim(i + 1), a2 = rim(i, 0.28), b2 = rim(i + 1, 0.28);
    kit.material = 'limeGrey'; kit.quad(here(...a2, 0.09), here(...b2, 0.09), here(...b, e(i + 1)), here(...a, e(i)), out);
    kit.quad(here(...a, e(i)), here(...b, e(i + 1)), here(...b, -0.06), here(...a, -0.06), UP);
  }
  kit.fan([...Array.from({ length: 2 * n + 1 }, (_, i) => here(...rim(i, 0.28), 0.09))].reverse(), out);
  plate(kit, here, disc(0, y + 0.05, 0.05, 9), 0.06, 0.14, 0.02);
  for (const k of [-1, 1]) { plate(kit, here, disc(k * 0.5, y + 0.05, 0.05, 12), -0.06, 0.17, 0.012); bar(kit, here, smooth([[0.5, 0.09, 0.016], [0.43, 0.12, 0.018], [0.37, 0.2, 0.02], [0.26, 0.29, 0.02], [0.12, 0.335, 0.02], [0, 0.345, 0.02]], 2).map(([a, h, r]) => [k * a, y + h, r] as [number, number, number]), -0.04, 0.2); }
  // under the slab a small shield between two scrolls
  const low = y0 - 0.25; plate(kit, here, escutcheon(0.05, low + 0.07, low - 0.01, 8), 0.03, 0.075, 0.01);
  for (const k of [-1, 1]) bar(kit, here, smooth([[0.06, 0.03, 0.008], [0.12, 0.055, 0.016], [0.2, 0.01, 0.018], [0.28, -0.04, 0.014], [0.35, -0.01, 0.01], [0.34, 0.04, 0.007]], 2).map(([a, h, r]) => [k * a, low + h, r] as [number, number, number]), 0.03, 0.065);
  kit.material = 'limeDark';
  const first = y1 - 0.115, step = (first - y0 - 0.24) / 13;
  for (let k = 0; k < 13; k++) {
    if (read) { const line = SEBASTIAN[k], units = [...line].reduce((n, c) => n + (({ I: 0.6, '.': 0.4, 1: 2 } as Record<string, number>)[c] ?? 4) + 1.5, -1.5); inscription(kit, here, line, first - k * step, 0.052, Math.min(0.0112, 0.79 / units), step * 0.113, 0.0052, 0, 1.5); }
    else for (let i = 0, x = -0.38; x < 0.34; i++) { const l = 0.05 + ((i * 7 + k * 5 + Math.round(u * 3)) % 6 + 6) % 6 * 0.018; f.panel(u + x, u + Math.min(x + l, 0.38), first - k * step - step * 0.62, first - k * step - step * 0.12, 0.052); x += l + 0.022; }
  }
}

// ── the temple ────────────────────────────────────────────────────────────────────────────────────────────────────────────

/** The sides of the temple and of its cell, each at its own slant: the niches stand nearly between the columns of their front. */
const ASKEW = 0.64, CELL_ASKEW = 0.985, EAVES = 3.39, HEAD = 2.74, U = 0.985, V = 0.92;

/** A niche: a step back, a round hollow with a small floor, over it a shell whose ribs run out from behind the head. */
function hollow(kit: MeshKit, f: Facade, u: number, y0: number, spring: number, half: number, rise: number, deep: number) {
  const k = 6, r = half - 0.022, h = rise - 0.022, step = -0.06, n = 20;
  const edge = (a: number, b: number): Plan => [[u - a, y0], ...Array.from({ length: n + 1 }, (_, i): [number, number] => { const t = i / n * Math.PI; return [u - Math.cos(t) * a, spring + Math.sin(t) * b]; }), [u + a, y0]];
  const big = edge(half, rise), small = edge(r, h), out = f.out;
  kit.material = 'limeTan';
  for (let i = 0; i + 1 < big.length; i++) kit.quad(f.at(...big[i], step), f.at(...big[i + 1], step), f.at(...small[i + 1], step), f.at(...small[i], step), out);
  const wall = (i: number) => { const t = i / (2 * k) * Math.PI; return [u - Math.cos(t) * r, step - Math.sin(t) * deep] as const; };
  kit.material = 'stoneDark';
  for (let i = 0; i < 2 * k; i++) { const [a, d] = wall(i), [b, e] = wall(i + 1), m = f.at(u, 0, step).sub(f.at((a + b) / 2, 0, (d + e) / 2)); kit.quad(f.at(a, y0, d), f.at(b, y0, e), f.at(b, spring, e), f.at(a, spring, d), m); }
  kit.fan([...Array.from({ length: 2 * k + 1 }, (_, i) => { const [a, d] = wall(i); return f.at(a, y0, d); })], UP);
  kit.material = 'terracottaBrown';
  const ribs = 9, m = ribs * 4, on = (i: number, j: number) => { const a = i / m * Math.PI, g = j / k * Math.PI / 2, s = Math.sin(g), c = Math.cos(g), q = 1 - 0.1 * Math.abs(Math.sin(a * ribs)) * s * Math.sqrt(Math.max(0, c)); return f.at(u - Math.cos(a) * s * r * q, spring + Math.sin(a) * s * h * q, step - c * deep * q); };
  const heart = f.at(u, spring, step);
  for (let i = 0; i < m; i++) for (let j = 0; j < k; j++) { const p = [on(i, j), on(i + 1, j), on(i + 1, j + 1), on(i, j + 1)], to = heart.clone().sub(p[0].clone().add(p[2]).multiplyScalar(0.5)); if (j) kit.quad(p[0], p[1], p[2], p[3], to); else kit.tri(p[0], p[2], p[3], to); }
}

/** Four columns, a cell with a saint to either side, a wide cornice, a dome with its lantern, a ball and a cross. `x`, `mid`: where its middle lies, `y`: its floor. */
export function temple(raw: MeshKit, x: number, mid: number, y: number, detail: Detail) {
  const kit = slanted(raw, ASKEW, mid), at = (u: number, h: number, d: number) => v3(x + u, h, mid + d), plan = (u0: number, d0: number, u1: number, d1: number): Plan => rect(u0, d0, u1, d1).map(([u, d]) => [x + u, mid + d]), head = y + HEAD, eaves = y + EAVES, sides = [14, 7, 4][detail];
  kit.material = 'stoneOld';
  for (const u of [-U, U]) for (const d of [-V, V]) {
    kit.material = 'stoneOld';
    if (detail < 2) swept(kit, plan(u - 0.17, d - 0.17, u + 0.17, d + 0.17), [[0, y - 0.05], [0, y + 0.28], [0.02, y + 0.3], [0.045, y + 0.345], [0.045, y + 0.39]]);
    const p = at(u, 0, d);
    kit.material = 'stone';
    turned(kit, p.x, p.z, detail === 2 ? [[0.14, y], [0.12, head]] : detail ? [[0.135, y + 0.39], [0.11, head]] : [[0.165, y + 0.39], [0.175, y + 0.42], [0.165, y + 0.455], [0.138, y + 0.475], [0.134, y + 1.25], [0.112, y + 2.42], [0.112, y + 2.45], [0.13, y + 2.465], [0.13, y + 2.49], [0.112, y + 2.505], [0.112, y + 2.58], [0.155, y + 2.65]], sides);
    if (!detail) swept(kit, plan(u - 0.155, d - 0.155, u + 0.155, d + 0.155), [[0, y + 2.65], [0.01, y + 2.65], [0.01, head - 0.002]]); if (!detail) kit.fan(plan(u - 0.165, d - 0.165, u + 0.165, d + 0.165).map(([p, z]) => v3(p, head - 0.002, z)), UP);
  }
  cell(raw, x, mid, y, detail);
  kit.material = 'stone';
  const under = plan(-U - 0.12, -V - 0.12, U + 0.12, V + 0.12);
  kit.fan(under.map(([p, z]) => v3(p, head, z)), DOWN);
  swept(kit, under, detail === 2 ? [[0, head], [0.14, eaves]] : [[0, head], [0, head + 0.12], [0.025, head + 0.12], [0.025, head + 0.24], [0.05, head + 0.27], [0, head + 0.29], [0, head + 0.43], [0.05, head + 0.47], [0.07, head + 0.51], [0.17, head + 0.55], [0.17, head + 0.6], [0.2, eaves]]);
  kit.material = 'stoneOld';
  const o = at(0, 0, 0);
  const l = eaves + 0.9, lamp = l + 0.28, n = [24, 12, 6][detail];
  turned(kit, o.x, o.z, [[1.04, eaves], [1.04, eaves + 0.06], ...domeProfile(1, eaves + 0.06, l, 0.24, [8, 4, 2][detail])], n);
  if (detail === 2) { turned(kit, o.x, o.z, [[0.24, l], [0.24, lamp], [0.1, lamp + 0.2], [0.13, lamp + 0.4], [0, lamp + 0.55]], 6); return; }
  // the lantern: six posts with daylight between them, a flat round lid, a vase with cloth hung round it
  turned(kit, o.x, o.z, [[0.27, l - 0.03], [0.27, l + 0.02], [0, l + 0.02]], detail ? 8 : 16);
  for (let i = 0; i < 6; i++) { const a = (i + 0.3) / 6 * TAU, c = Math.cos(a), t = Math.sin(a), q = (r: number, e: number): [number, number] => [o.x + c * r - t * e, o.z + t * r + c * e]; swept(kit, [q(0.15, -0.045), q(0.225, -0.045), q(0.225, 0.045), q(0.15, 0.045)], [[0, l + 0.01], [0, lamp]]); }
  turned(kit, o.x, o.z, [[0, lamp], [0.235, lamp], [0.275, lamp + 0.025], [0.275, lamp + 0.06], [0.2, lamp + 0.09], [0.12, lamp + 0.1], [0.12, lamp + 0.13], [0.105, lamp + 0.19], [0.085, lamp + 0.22], [0.075, lamp + 0.25], [0.1, lamp + 0.3], [0.128, lamp + 0.38], [0.132, lamp + 0.44], [0.115, lamp + 0.5], [0.06, lamp + 0.54], [0.045, lamp + 0.57], [0.06, lamp + 0.59], [0.03, lamp + 0.61], [0.03, lamp + 0.63]], detail ? 7 : 16);
  if (!detail) for (let i = 0; i < 4; i++) { const g = smooth([[0, 0.49], [0.25, 0.41], [0.5, 0.375], [0.75, 0.41], [1, 0.49]], 3); for (let k = 0; k + 1 < g.length; k++) { const on = ([t, h]: number[]) => { const a = (i + t + 0.35) / 4 * TAU, r = 0.13 - Math.abs(h - 0.42) * 0.14; return v3(o.x + Math.cos(a) * r, lamp + h, o.z + Math.sin(a) * r); }; kit.beam(on(g[k]), on(g[k + 1]), 0.03, 0.03, UP); } }
  // on the corners two eggs of stone, one on the other
  for (const u of [-1, 1]) for (const d of [-1, 1]) { const p = at(u * (U + 0.14), 0, d * (V + 0.14)); turned(kit, p.x, p.z, detail ? [[0.08, eaves], [0.1, eaves + 0.15], [0, eaves + 0.42]] : [[0.06, eaves - 0.01], [0.06, eaves + 0.03], [0.09, eaves + 0.09], [0.1, eaves + 0.15], [0.085, eaves + 0.21], [0.045, eaves + 0.25], [0.062, eaves + 0.29], [0.06, eaves + 0.34], [0.03, eaves + 0.38], [0, eaves + 0.4]], detail ? 5 : 12); }
  const ball = lamp + 0.69;
  turned(kit, o.x, o.z, [[0, ball - 0.065], [0.05, ball - 0.045], [0.066, ball], [0.05, ball + 0.045], [0, ball + 0.065]], detail ? 5 : 10);
  kit.material = 'iron';
  kit.beam(at(0, ball + 0.05, 0), at(0, ball + 0.62, 0), 0.035, 0.035, v3(0, 0, 1), [false, true]);
  kit.beam(at(-0.17, ball + 0.42, 0), at(0.17, ball + 0.42, 0), 0.035, 0.035, UP, [true, true]);
}

/** The cell under the roof: limewashed, courses drawn on its sides, a niche between small columns to either end. To the south Sebastian bound to his tree, to the town Roch with the angel and the dog. */
function cell(raw: MeshKit, x: number, mid: number, y: number, detail: Detail) {
  const kit = slanted(raw, CELL_ASKEW, mid), at = (u: number, h: number, d: number) => v3(x + u, h, mid + d), plan = (u: number, d: number): Plan => rect(-u, -d, u, d).map(([a, b]) => [x + a, mid + b]), a = 0.5, b = 0.495, top = y + 2.31;
  kit.material = 'limeCream';
  if (detail === 2) { swept(kit, plan(a, b), [[0, y], [0, top + 0.18]]); return; }
  for (const s of [1, -1]) {
    kit.material = 'limeCream'; kit.quad(at(s * a, y, b), at(s * a, y, -b), at(s * a, top, -b), at(s * a, top, b), v3(s, 0, 0));
    if (!detail) { kit.material = 'limeTan'; for (let k = 1; k < 8; k++) kit.quad(at(s * (a + 0.006), y + k * 0.29, b), at(s * (a + 0.006), y + k * 0.29, -b), at(s * (a + 0.006), y + k * 0.29 + 0.022, -b), at(s * (a + 0.006), y + k * 0.29 + 0.022, b), v3(s, 0, 0)); }
  }
  kit.material = 'limeTan'; swept(kit, plan(a, b), detail ? [[0.05, top], [0.1, top + 0.18]] : [[0, top], [0.02, top], [0.02, top + 0.05], [0.07, top + 0.09], [0.07, top + 0.13], [0.1, top + 0.14], [0.1, top + 0.18]]);
  kit.fan(plan(a + 0.1 * 1, b + 0.1).map(([p, z]) => v3(p, top + 0.18, z)), UP);
  for (const s of [1, -1]) {
    // the front of a niche is parallel to the street, and what stands in it faces straight out
    const f = facade(raw, x + s * b * CELL_ASKEW, mid + s * b, 0, s), c = s * 0.025, half = 0.295, spring = y + 1.94, rise = 0.33, sill = y + 0.12, sole = y + 0.33, name = s > 0 ? 'sebastian' : 'roch';
    raw.material = 'limeTan';
    if (detail) { f.panel(-a, a, y, top, 0); raw.material = 'stoneDark'; f.panel(c - half, c + half, sill, spring + rise * 0.8, 0.01); }
    else {
      f.wall(-a, a, y, top, [{ u: c, half, y0: sill, spring, rise }], 20, { depth: 0.06, reveal: 'limeTan' });
      hollow(raw, f, c, sill, spring, half, rise, 0.35);
      raw.material = 'limeGrey'; f.surround({ u: c, half, y0: spring, spring, rise }, 0.06, 0.04, 20);
      f.block(c - 0.045, c + 0.045, spring + rise - 0.01, top + 0.2, 0, 0.13);
      raw.material = 'limeTan'; f.block(-a, a, y, sill, 0, 0.14);
      for (const k of [-1, 1]) { const u = c + k * (half + 0.03); f.block(u - 0.036, u + 0.036, spring - 0.05, spring - 0.02, 0, 0.045); f.block(u - 0.045, u + 0.045, spring - 0.02, spring, 0, 0.055); }
      for (const k of [-1, 1]) {
        const u = k * 0.43, o = f.at(u, 0, 0.065);
        raw.material = 'limeGrey';
        turned(raw, o.x, o.z, [[0.062, sill], [0.065, sill + 0.03], [0.052, sill + 0.05], [0.05, sill + 0.4], [0.043, y + 1.5], [0.055, y + 1.515], [0.055, y + 1.535], [0.043, y + 1.55], [0.045, y + 1.59], [0.072, y + 1.64]], 12);
        raw.material = 'limeTan';
        f.block(u - 0.076, u + 0.076, y + 1.64, y + 1.7, 0, 0.14); f.block(u - 0.058, u + 0.058, y + 1.7, y + 1.82, 0, 0.122); f.block(u - 0.07, u + 0.07, y + 1.82, y + 1.845, 0, 0.134); f.block(u - 0.086, u + 0.086, y + 1.845, y + 1.88, 0, 0.15);
      }
      // the vase that is left, on the viewer's left
      const o = f.at(-0.43, 0, 0.075); raw.material = 'limeGrey';
      turned(raw, o.x, o.z, [[0.045, y + 1.88], [0.045, y + 1.9], [0.022, y + 1.92], [0.052, y + 1.97], [0.06, y + 2.02], [0.052, y + 2.06], [0.03, y + 2.085], [0.045, y + 2.11], [0.03, y + 2.135], [0, y + 2.15]], 12);
      raw.material = 'stoneOld'; f.block(s > 0 ? -0.2 : -0.28, s > 0 ? 0.2 : 0.36, y - 0.05, sole - 0.029, -0.2, s > 0 ? 0.3 : 0.32);
    }
    raw.material = 'limeGrey';
    for (const part of detail ? [`${name}-far`] : s > 0 ? [name] : [name, 'angel']) { const { vertices, indices } = saint(part); const k = s > 0 ? 0.98 : 1; raw.smoothSurface(vertices.map((v) => f.at(v.x * k + (s > 0 ? -0.05 : 0.04), sole + v.y * k, v.z * k + (s > 0 ? 0.11 : 0.09))), indices); }
  }
}
