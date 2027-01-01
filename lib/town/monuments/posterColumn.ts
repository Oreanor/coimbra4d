import type { Builder } from '../build.ts';
import { v3, type MeshKit } from './modernParts.ts';

// The cast-iron column for posters by Estrada da Beira, off street panoramas of 2009-2026. Its heights are angles from a panorama
// 11.1 m away, checked on the laser survey and the air photographs of 2024: sites/coimbra-timeline/dossiers/era-details.md.
// The sheets are stand-ins: old prints of hills and a river, without a word on them. No advertising in the scene.

const TAU = Math.PI * 2, RAD = Math.PI / 180;
/** Radius of the posters, of the upright strips between them, and half the angle of a poster with its frame. */
const SHEET = 0.738, STRIP = 0.768, HALF = 45.5 * RAD;
/** Feet and heads of the two sheets on each side, m over the ground: the common French size, 1.2 by 1.7 m. */
const SHEETS = [[0.57, 2.22], [2.27, 3.9]] as const;
type Ring = readonly [r: number, y: number];

/** The angle runs from the front (+z) to the right (+x) of one who stands before it. */
const spot = (z: number, a: number, r: number, y: number) => v3(Math.sin(a) * r, y, z + Math.cos(a) * r);

/** A shape turned about the middle, whose radius may also change round it. */
function lathe(kit: MeshKit, z: number, rings: readonly Ring[], n: number, swell?: (a: number, i: number) => number) {
  const p = (k: number, i: number) => { const a = (k % n) / n * TAU; return spot(z, a, rings[i][0] + (swell?.(a, i) ?? 0), rings[i][1]); };
  for (let i = 0; i < rings.length - 1; i++) {
    const [r0, y0] = rings[i], [r1, y1] = rings[i + 1];
    for (let k = 0; k < n; k++) {
      const a = (k + 0.5) / n * TAU, out = v3(Math.sin(a) * (y1 - y0), r0 - r1, Math.cos(a) * (y1 - y0));
      if (r1 < 1e-3) kit.tri(p(k, i), p(k + 1, i), spot(z, 0, 0, y1), out);
      else if (r0 < 1e-3) kit.tri(spot(z, 0, 0, y0), p(k + 1, i + 1), p(k, i + 1), out);
      else kit.quad(p(k, i), p(k + 1, i), p(k + 1, i + 1), p(k, i + 1), out);
    }
  }
}

/** A moulding like a rope round the column: slanting strands on a half-round. */
function rope(kit: MeshKit, z: number, r: number, y: number, thick: number, strands: number) {
  const across = 4, n = strands * 2;
  const p = (k: number, j: number) => {
    const t = (j / across - 0.5) * Math.PI, fat = thick * (k % 2 ? 0.72 : 1);
    return spot(z, (k + j * 0.55) / n * TAU, r + Math.cos(t) * fat, y + Math.sin(t) * thick);
  };
  for (let k = 0; k < n; k++) for (let j = 0; j < across; j++) {
    const a = (k + 0.5) / n * TAU, t = ((j + 0.5) / across - 0.5) * Math.PI;
    kit.quad(p(k, j), p(k + 1, j), p(k + 1, j + 1), p(k, j + 1), v3(Math.sin(a) * Math.cos(t), Math.sin(t), Math.cos(a) * Math.cos(t)));
  }
}

/** Part of a drum between two angles, from one height to another, shaded as one round face. */
function band(kit: MeshKit, z: number, r: number, a0: number, a1: number, low: (s: number) => number, high: (s: number) => number, n: number) {
  const points = Array.from({ length: n + 1 }, (_, i) => { const s = i / n, a = a0 + (a1 - a0) * s; return [spot(z, a, r, low(s)), spot(z, a, r, high(s))]; }).flat();
  kit.smoothSurface(points, new Uint16Array(Array.from({ length: n }, (_, i) => [2 * i, 2 * i + 2, 2 * i + 3, 2 * i, 2 * i + 3, 2 * i + 1]).flat()));
}

const PRINTS = [
  { sky: 'yellow', sun: 'red', far: 'green', near: 'shutter', river: 'blue' },
  { sky: 'blue', sun: 'marble', far: 'ochre', near: 'red', river: 'marble' },
  { sky: 'rose', sun: 'ochre', far: 'blue', near: 'timber', river: 'yellow' },
] as const;

/** One old sheet: a pale margin, sky, sun, two rows of hills and a river. */
function sheet(kit: MeshKit, z: number, middle: number, low: number, high: number, which: number) {
  const ink = PRINTS[which % 3], n = 20, half = HALF - 0.1, in0 = low + 0.09, in1 = high - 0.2, tall = in1 - in0, flip = which % 2 ? -1 : 1;
  const layer = (paint: string, lift: number, f: (s: number) => number, g: (s: number) => number) => { kit.material = paint; band(kit, z, SHEET + lift, middle - half, middle + half, f, g, n); };
  const far = (s: number) => in0 + tall * (0.46 + 0.1 * Math.sin(flip * s * 5 + which)), near = (s: number) => in0 + tall * (0.27 + 0.09 * Math.sin(flip * s * 4 + 2 + which));
  const river = (s: number) => in0 + tall * (0.08 + 0.05 * Math.sin(flip * s * 3 + which));
  layer(ink.sky, 0.004, () => in0, () => in1);
  const cx = 0.5 + flip * 0.16, cy = in0 + tall * 0.74, R = 0.17, reach = (s: number) => Math.sqrt(Math.max(0, R * R - ((s - cx) * half * 2 * SHEET) ** 2));
  // the sun in columns of its own, so that its edge is round
  const wide = R / (half * 2 * SHEET), at = (s: number) => cx + (s * 2 - 1) * wide, from = middle + (at(0) * 2 - 1) * half, to = middle + (at(1) * 2 - 1) * half;
  kit.material = ink.sun; band(kit, z, SHEET + 0.007, from, to, (s) => cy - reach(at(s)), (s) => cy + reach(at(s)), 16);
  layer(ink.far, 0.01, () => in0, far); layer(ink.near, 0.013, () => in0, near); layer(ink.river, 0.016, () => in0, river);
}

export const posterColumn: Builder = (kit, it, ground, detail) => {
  const z = -it.size[1] / 2, n = [48, 18, 8][detail], paint = 'doorGreen';
  const foot = Math.min(...[0, 1, 2, 3].map((k) => ground(Math.sin(k * TAU / 4) * 0.86, z + Math.cos(k * TAU / 4) * 0.86))) - 0.3;
  const L = (rings: readonly Ring[], swell?: (a: number, i: number) => number, m = n) => { kit.material = paint; lathe(kit, z, rings, m, swell); };
  if (detail === 2) {
    L([[0.85, foot], [0.85, 0.36], [STRIP, 0.5]]);
    kit.material = 'limeCream'; lathe(kit, z, [[SHEET, 0.5], [SHEET, 3.93]], n);
    L([[SHEET, 3.93], [1.2, 3.98], [1.2, 4.1], [1.06, 4.3], [0.7, 4.6], [0.6, 5.05], [0.2, 5.45], [0.05, 5.7], [0, 6.25]]);
    return;
  }
  // the round foot, wreathed in leaves
  const leaves = (a: number, i: number) => detail || i < 2 || i > 6 ? 0 : 0.012 * Math.cos(a * 36 + i * 1.6);
  L(detail ? [[0.8, foot], [0.86, 0.12], [0.85, 0.27], [0.77, 0.37], [0.78, 0.47], [SHEET - 0.02, 0.51]]
    : [[0.8, foot], [0.8, 0.02], [0.835, 0.06], [0.858, 0.12], [0.862, 0.19], [0.845, 0.27], [0.81, 0.33], [0.765, 0.365], [0.765, 0.41], [0.785, 0.43], [0.785, 0.47], [SHEET - 0.02, 0.51]], leaves, detail ? n : 144);
  // the drum: three curved panels, dark strips between them
  for (let k = 0; k < 3; k++) {
    const middle = k * TAU / 3, m = detail ? 6 : 12, flat = (y: number) => () => y;
    kit.material = 'limeCream';
    band(kit, z, SHEET, middle - HALF, middle + HALF, flat(0.5), flat(3.96), m);
    if (detail) for (const [i, [low, high]] of SHEETS.entries()) { kit.material = PRINTS[(k + i) % 3].far; band(kit, z, SHEET + 0.02, middle - HALF + 0.12, middle + HALF - 0.12, flat(low + 0.1), flat(low + (high - low) * 0.5), m); }
    else for (const [i, [low, high]] of SHEETS.entries()) sheet(kit, z, middle, low, high, k + i);
    kit.material = paint;
    const a = middle + HALF, b = middle + TAU / 3 - HALF;
    band(kit, z, STRIP, a, b, flat(0.5), flat(3.96), detail ? 2 : 5);
    for (const [e, s] of [[a, -1], [b, 1]] as const) kit.quad(spot(z, e, SHEET, 0.5), spot(z, e, STRIP, 0.5), spot(z, e, STRIP, 3.96), spot(z, e, SHEET, 3.96), v3(Math.cos(e) * s, 0, -Math.sin(e) * s));
    if (detail) continue;
    // rails of the frame below, between and above the sheets, and a twisted bead up each side of it
    for (const [low, high] of [[0.5, 0.55], [2.225, 2.265], [3.905, 3.96]]) {
      band(kit, z, STRIP - 0.008, middle - HALF, middle + HALF, flat(low), flat(high), m);
      for (let i = 0; i < m; i++) for (const [y, up] of [[low, -1], [high, 1]] as const) {
        const u = middle - HALF + HALF * 2 * i / m, w = middle - HALF + HALF * 2 * (i + 1) / m;
        kit.quad(spot(z, u, SHEET, y), spot(z, w, SHEET, y), spot(z, w, STRIP - 0.008, y), spot(z, u, STRIP - 0.008, y), v3(0, up, 0));
      }
    }
    for (const e of [a + 0.045, b - 0.045]) {
      const turns = 40, y = (j: number) => 0.52 + 3.42 * j / turns;
      for (let j = 0; j < turns; j++) {
        const fat = 0.026, tip = spot(z, e, STRIP + 0.015, (y(j) + y(j + 1)) / 2 + 0.012);
        const c = [spot(z, e - fat, STRIP, y(j)), spot(z, e + fat, STRIP, y(j)), spot(z, e + fat, STRIP, y(j + 1)), spot(z, e - fat, STRIP, y(j + 1))];
        for (let i = 0; i < 4; i++) kit.tri(c[i], c[(i + 1) % 4], tip, v3(Math.sin(e), 0, Math.cos(e)));
      }
    }
  }
  // the wide brim: its rings below, a rope on its edge, the low wall on it and the slope up to the dome
  L(detail ? [[SHEET, 3.93], [0.95, 3.99], [1.17, 3.93], [1.2, 4.02], [1.15, 4.11], [1.05, 4.11], [1.07, 4.3], [1.02, 4.32], [0.76, 4.5]]
    : [[SHEET, 3.93], [0.8, 3.93], [0.82, 3.98], [0.9, 4.0], [0.93, 3.96], [1.0, 3.96], [1.03, 3.93], [1.14, 3.92], [1.165, 3.94], [1.165, 4.08], [1.12, 4.115], [1.04, 4.115],
      [1.04, 4.14], [1.055, 4.16], [1.04, 4.19], [1.04, 4.25], [1.075, 4.27], [1.075, 4.3], [1.02, 4.325], [0.8, 4.47], [0.74, 4.5]]);
  if (!detail) { kit.material = paint; rope(kit, z, 1.165, 4.01, 0.055, 84); rope(kit, z, 1.065, 4.3, 0.028, 96); rope(kit, z, 0.745, 4.545, 0.045, 60); }
  // six covered urns on the brim, at both ends of each stretch of the low wall
  for (let k = 0; k < 6; k++) {
    const a = (k + 0.5) * TAU / 6, x = Math.sin(a) * 1.06, q = z + Math.cos(a) * 1.06, m = detail ? 6 : 12;
    kit.material = paint;
    const urn: Ring[] = detail ? [[0.07, 4.05], [0.135, 4.2], [0.12, 4.31], [0.04, 4.38], [0, 4.45]]
      : [[0.05, 3.99], [0.09, 4.05], [0.125, 4.13], [0.135, 4.2], [0.125, 4.255], [0.14, 4.265], [0.14, 4.29], [0.1, 4.33], [0.055, 4.355], [0.03, 4.37], [0.042, 4.395], [0.034, 4.425], [0, 4.445]];
    const ring = (r: number, y: number) => Array.from({ length: m }, (_, i) => v3(x + Math.sin(i / m * TAU) * r, y, q + Math.cos(i / m * TAU) * r));
    for (let i = 0; i < urn.length - 1; i++) {
      const [r0, y0] = urn[i], [r1, y1] = urn[i + 1], A = ring(r0, y0), B = ring(r1, y1);
      for (let j = 0; j < m; j++) { const t = (j + 0.5) / m * TAU; kit.quad(A[j], A[(j + 1) % m], B[(j + 1) % m], B[j], v3(Math.sin(t) * (y1 - y0), r0 - r1, Math.cos(t) * (y1 - y0))); }
    }
  }
  // the dome in twenty-four gores, its neck and the spike
  const dome: Ring[] = detail ? [[0.7, 4.5], [0.69, 4.72], [0.6, 5.02], [0.4, 5.27], [0.19, 5.44]]
    : [[0.74, 4.5], [0.74, 4.58], [0.69, 4.6], [0.695, 4.7], [0.68, 4.8], [0.65, 4.9], [0.605, 5.01], [0.54, 5.12], [0.45, 5.225], [0.345, 5.32], [0.25, 5.39], [0.185, 5.44]];
  const deep = [0, 0, 0, 0.022, 0.026, 0.026, 0.026, 0.024, 0.02, 0.016, 0.01, 0];
  L(dome, detail ? undefined : (a, i) => -deep[i] * (1 - Math.abs(Math.sin(a * 12))) * 1.6, detail ? 24 : 96);
  L(detail ? [[0.2, 5.44], [0.17, 5.5], [0.09, 5.66], [0.07, 5.7], [0.035, 6.14], [0.05, 6.2], [0, 6.28]]
    : [[0.185, 5.44], [0.21, 5.45], [0.21, 5.48], [0.175, 5.5], [0.155, 5.56], [0.115, 5.62], [0.09, 5.65], [0.108, 5.665], [0.108, 5.685], [0.078, 5.7], [0.068, 5.8], [0.036, 6.12], [0.034, 6.15],
      [0.054, 6.175], [0.054, 6.21], [0.035, 6.24], [0.03, 6.255], [0, 6.28]], (a, i) => detail || i < 3 || i > 6 ? 0 : 0.01 * Math.cos(a * 12), detail ? 8 : 24);
};

export const POSTER_KINDS: Record<string, Builder> = { posterColumn };
