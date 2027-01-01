import { flow, net } from './cruzArms.ts';
import { disc } from './cruzCarving.ts';
import { facade, v3, type Facade, type V3 } from './cruzKit.ts';
import { NOVA_STEPS } from './modernChurches.ts';
import { footOf } from './modernParts.ts';
import { novaDressing, novaOrders } from './novaLower.ts';
import { BAND, BAY, CURL, order, pediment, PIERS, sweepAt, bentAt, VOLUTE } from './novaUpper.ts';
import { novaTower } from './novaTowers.ts';
import type { Builder } from '../build.ts';

// The carving of the front of the New Cathedral near at hand, a mesh of its own (novaSites.ts): the masks in the broken pediments, the capitals, dentils,
// scrolls and their acanthus, the bell towers. The royal arms over the middle window are in novaShield.ts.
// Measured on the photograph Casa Comum 05524.000.153 and Conway's makers-365, both set upright through their cameras, and checked on the slide 24944 from the
// left (dossiers/se-nova-church.md). [from the axis, over the floor, out of the wall], m; only the right side is written down. What the stain hides is made plain: the lobes of the leaves.

export type P2 = readonly [number, number];
export type P3 = readonly [number, number, number];
export type Face = Pick<Facade, 'kit' | 'at' | 'out'>;
export const side = (f: Face, s: number, u0 = 0): Face => ({ kit: f.kit, out: f.out, at: (u, y, d) => f.at(u0 + s * u, y, d) });
/** A strip along a line: `half(t)` its half width, `cut` its section [across, out of the line]. */
export function strip(f: Face, path: readonly P3[], n: number, half: (t: number) => number, cut: readonly P2[], rise = 1) {
  const l = Array.from({ length: n + 1 }, (_, i) => flow(path, i / n));
  net(f, l.map((p, i) => {
    const a = l[Math.max(0, i - 1)], b = l[Math.min(n, i + 1)], q = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = half(i / n);
    return cut.map(([s, k]) => f.at(p[0] - (b[1] - a[1]) / q * w * s, p[1] + (b[0] - a[0]) / q * w * s, Math.max(0.01, p[2] + k * rise)));
  }), f.out);
}
/** An acanthus leaf: rounded lobes leaning to its tip, two ridges, a groove either side of the rib. */
export const acanthus = (f: Face, path: readonly P3[], w: number, lobes: number) => strip(f, path, lobes * 4, (t) => w / 2 * (0.4 + 0.6 * Math.min(1, t * 2.4)) * Math.sqrt(Math.max(0, 1 - t ** 4)) * [0.66, 0.9, 1.06, 0.96][Math.round(t * lobes * 4) % 4], [[-1, -0.06], [-0.58, 0.06], [-0.14, -0.02], [0.14, -0.02], [0.58, 0.06], [1, -0.06]]);
/** A band of a scroll, hollow between its two lips, narrowing to its end. */
export const scroll = (f: Face, path: readonly P3[], w0: number, w1: number, n: number) => strip(f, path, n, (t) => (w0 + (w1 - w0) * t) / 2, [[-1, -0.12], [-0.86, 0.045], [-0.5, 0.03], [0.1, -0.035], [0.7, 0.045], [1, -0.12]]);
/** A feather: two slopes from the quill. */
export const feather = (f: Face, path: readonly P3[], w: number, n = 4) => strip(f, path, n, (t) => w / 2 * (0.75 + 0.25 * Math.min(1, t * 2)) * Math.sqrt(Math.max(0, 1 - t ** 5)), [[-1, -0.07], [0, 0.03], [1, -0.07]]);
export const block = (f: Face, u0: number, u1: number, y0: number, y1: number, d0: number, d1: number) => {
  const p = (u: number, y: number, d: number) => f.at(u, y, d), { kit, out } = f, x = p(1, 0, 0).sub(p(0, 0, 0));
  kit.quad(p(u0, y0, d1), p(u1, y0, d1), p(u1, y1, d1), p(u0, y1, d1), out); kit.quad(p(u0, y0, d0), p(u0, y0, d1), p(u0, y1, d1), p(u0, y1, d0), x.clone().negate()); kit.quad(p(u1, y0, d0), p(u1, y0, d1), p(u1, y1, d1), p(u1, y1, d0), x);
  kit.quad(p(u0, y1, d0), p(u1, y1, d0), p(u1, y1, d1), p(u0, y1, d1), v3(0, 1, 0)); kit.quad(p(u0, y0, d0), p(u1, y0, d0), p(u1, y0, d1), p(u0, y0, d1), v3(0, -1, 0));
};

/** A tooth of a cornice: its face, its two sides and its underside. */
function tooth(f: Face, [u, y, d]: P3, a: number, w: number, h: number, out: number) {
  const c = Math.cos(a), n = Math.sin(a), p = (x: number, q: number, z: number) => f.at(u + x * c - q * n, y + x * n + q * c, z), k = w / 2, dir = (x: number, q: number) => p(x, q, 0).sub(p(0, 0, 0));
  f.kit.quad(p(-k, 0, d + out), p(k, 0, d + out), p(k, h, d + out), p(-k, h, d + out), f.out); f.kit.quad(p(-k, 0, d), p(k, 0, d), p(k, 0, d + out), p(-k, 0, d + out), dir(0, -1));
  for (const s of [-1, 1]) f.kit.quad(p(s * k, 0, d), p(s * k, 0, d + out), p(s * k, h, d + out), p(s * k, h, d), dir(s, 0));
}
/** Teeth along a line, evenly and whole. */
function teeth(f: Face, line: readonly P3[], pitch: number, h: number, out: number) {
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(l / pitch + 0.3), t = Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (let k = 0; k < n; k++) { const q = (k + 0.5) / n; tooth(f, [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, a[2]], t, pitch * 0.58, h, out); }
  }
}

/** A volute seen from the front: its drum, a band winding in, the eye. */
function volute(f: Face, u: number, y: number, r: number, d: number, out: number, wind: number) {
  const m = 9, ring = (q: number, z: number) => Array.from({ length: m + 1 }, (_, i) => f.at(u + Math.cos(i / m * Math.PI * 2) * q, y + Math.sin(i / m * Math.PI * 2) * q, z));
  for (let i = 0; i < m; i++) { const [a, b] = [ring(r, d), ring(r, d + out)]; f.kit.quad(a[i], a[i + 1], b[i + 1], b[i], f.at(Math.cos((i + 0.5) / m * Math.PI * 2), Math.sin((i + 0.5) / m * Math.PI * 2), 0).sub(f.at(0, 0, 0))); }
  net(f, [ring(r, d + out), ring(r * 0.62, d + out * 0.55), ring(0.3 * r, d + out * 0.55)], f.out);
  const n = 11; net(f, Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = Math.PI / 2 + wind * t * Math.PI * 2.6, q = r * (0.98 - 0.58 * t); return ([[0, -0.45], [0.11, 0.05], [0.26, -0.45]] as const).map(([c, k]) => f.at(u + Math.cos(a) * (q - r * c), y + Math.sin(a) * (q - r * c), d + out * (1 + k))); }), f.out);
  disc(f as Facade, u, y, r * 0.24, d + out * 0.5, d + out * 1.15, 6);
}
/** A capital: two volutes, a drop of leaves between them; the strips beside the pilaster have one more on either hand. */
function capital(f: Face) {
  for (const s of [-1, 1]) { volute(f, s * 0.325, 26.19, 0.165, 0.34, 0.13, s); volute(f, s * 0.8, 26.19, 0.16, 0.16, 0.13, s); }
  strip(f, [[-0.2, 26.25, 0.4], [-0.1, 26.13, 0.43], [0, 26.09, 0.44], [0.1, 26.13, 0.43], [0.2, 26.25, 0.4]], 6, (t) => 0.03 + 0.03 * Math.sin(t * Math.PI), [[-1, -0.06], [0, 0.03], [1, -0.06]]);
  for (const u of [-0.09, 0, 0.09]) strip(f, [[u, 26.35, 0.4], [u, 26.28, 0.43], [u, 26.2, 0.4]], 2, (t) => t > 0.9 ? 0 : 0.035, [[-1, -0.03], [0, 0.02], [1, -0.03]]);
}

/** A face, `w` by `h`, its middle at a place: forehead, brows, sockets, nose, lips and chin in one net. `old`: a stern man's with an open mouth, or a child's. */
export function face(f: Face, [u, y, d]: P3, w: number, h: number, old: boolean) {
  const cols = [-1, -0.8, -0.58, -0.38, -0.2, -0.1, 0, 0.1, 0.2, 0.38, 0.58, 0.8, 1], rows = [0, 0.12, 0.25, 0.33, 0.38, 0.44, 0.52, 0.59, 0.64, 0.7, 0.75, 0.8, 0.88, 1], bump = (x: number, c: number, q: number) => Math.exp(-(((x - c) / q) ** 2)), ease = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const shut = (t: number) => cols.map((s) => f.at(u + s * w * (t ? 0.24 : 0.1), y + h / 2 - t * h, 0.03)); // over the crown and under the chin it goes back to the wall
  net(f, [shut(0), ...rows.map((t) => cols.map((s) => {
    const a = Math.abs(s), wide = t < 0.42 ? Math.sqrt(Math.max(0.03, 1 - ((t - 0.42) / 0.44) ** 2)) : 1 - (old ? 0.42 : 0.5) * ease(t, 0.55, 1.08) ** 1.3, wing = 0.2 + 0.1 * ease(t, 0.5, 0.58);
    let z = 1.05 * Math.sqrt(Math.max(0, 1 - s * s * 0.97)) * (0.72 + 0.28 * wide) - 0.5; // the round of the head
    z -= bump(t, 0.43, 0.05) * bump(a, 0.42, 0.19) * (old ? 0.34 : 0.2); z += bump(t, 0.335, 0.035) * (1 - ease(a, 0.5, 0.95)) * (old ? 0.2 : 0.05); z += bump(t, 0.44, 0.03) * bump(a, 0.4, 0.13) * (old ? 0.16 : 0.13); // sockets under the brows
    z += t > 0.33 && t < 0.62 ? (1 - ease(a, 0.05, wing)) * (0.16 + 0.34 * ease(t, 0.34, 0.58)) : 0; // the nose, widening to its wings
    z += bump(t, 0.56, 0.1) * bump(a, 0.62, 0.2) * (old ? 0.08 : 0.2); // cheeks
    const m = t - a * a * (old ? 0.12 : -0.05); z += (1 - ease(a, old ? 0.22 : 0.14, old ? 0.42 : 0.34)) * (bump(m, 0.7, 0.025) * 0.16 - bump(m, 0.752, 0.022) * (old ? 0.42 : 0.1) + bump(m, 0.8, 0.025) * 0.15) + bump(t, 0.9, 0.05) * bump(s, 0, 0.3) * 0.16; // lips and chin
    return f.at(u + s * wide * w / 2, y + h / 2 - t * h, d + z * w * 0.5);
  })), shut(1)], f.out);
}
/** A lock of hair or a berry: a round bump. */
export const lock = (f: Face, u: number, y: number, r: number, d: number, k = 7) => { const ring = (q: number, z: number) => Array.from({ length: k + 1 }, (_, i) => f.at(u + Math.cos(i / k * Math.PI * 2 + 0.5) * q, y + Math.sin(i / k * Math.PI * 2 + 0.5) * q, z)); net(f, [ring(r, d - r * 0.7), ring(r * 0.72, d + r * 0.15), ring(0, d + r * 0.4)], f.out); };

/** The mask in the gap of a broken pediment: a bearded man with his mouth open, a knot of leaves on his head, foliage filling the gap either side of him. */
function mask(f: Face) {
  face(f, [0, 29.42, 0.28], 0.6, 0.84, true);
  strip(f, [[-0.31, 29.42, 0.3], [-0.26, 29.64, 0.4], [-0.1, 29.75, 0.48], [0.1, 29.75, 0.48], [0.26, 29.64, 0.4], [0.31, 29.42, 0.3]], 8, () => 0.08, [[-1, -0.06], [0, 0.03], [1, -0.06]]); // its hair over the forehead
  acanthus(f, [[0, 29.78, 0.42], [0, 30, 0.5], [0, 30.26, 0.5], [0, 30.36, 0.4]], 0.34, 2); acanthus(f, [[0, 29.08, 0.38], [0, 28.9, 0.44], [0, 28.72, 0.36]], 0.3, 2);
  for (const s of [-1, 1]) {
    const g = side(f, s); acanthus(g, [[0.1, 29.8, 0.36], [0.24, 30.02, 0.44], [0.4, 30.14, 0.46]], 0.3, 1);
    scroll(g, [[0.3, 30.26, 0.24], [0.56, 30.4, 0.3], [0.86, 30.34, 0.33], [1.03, 30.1, 0.34], [0.94, 29.88, 0.35], [0.76, 29.9, 0.36], [0.74, 30.06, 0.36]], 0.24, 0.1, 13);
    acanthus(g, [[0.5, 30.16, 0.22], [0.6, 29.94, 0.32], [0.56, 29.72, 0.36]], 0.3, 2); acanthus(g, [[0.3, 29.66, 0.24], [0.6, 29.7, 0.33], [0.88, 29.68, 0.34], [1.12, 29.54, 0.26]], 0.42, 3);
    acanthus(g, [[0.3, 29.44, 0.24], [0.56, 29.44, 0.34], [0.82, 29.3, 0.37], [1, 29.04, 0.3]], 0.44, 4); acanthus(g, [[0.24, 29.2, 0.26], [0.48, 29.1, 0.36], [0.78, 28.96, 0.38], [1.1, 28.84, 0.28]], 0.38, 3);
    acanthus(g, [[0.16, 29.1, 0.3], [0.26, 28.92, 0.38], [0.42, 28.74, 0.34]], 0.3, 2); lock(g, 0.42, 29.58, 0.09, 0.4); lock(g, 0.64, 29.22, 0.09, 0.42);
  }
}

/** The leaves that fill the corner under a scroll, growing from the great volute. */
function spandrel(f: Face) {
  acanthus(f, [[11.15, 21.55, 0.08], [10.5, 21.45, 0.12], [9.85, 21.55, 0.15], [9.3, 21.95, 0.17], [8.93, 22.45, 0.17], [8.72, 23.1, 0.13]], 0.62, 6);
  acanthus(f, [[10.9, 21.45, 0.1], [10.3, 21.3, 0.14], [9.75, 21.32, 0.19], [9.25, 21.48, 0.2], [8.7, 21.5, 0.16]], 0.74, 5);
  acanthus(f, [[10.75, 21.35, 0.1], [10.2, 21.1, 0.14], [9.7, 20.9, 0.18], [9.2, 20.92, 0.18], [8.7, 20.84, 0.14]], 0.56, 5);
  acanthus(f, [[11.2, 21.6, 0.1], [10.85, 21.5, 0.15], [10.66, 21.25, 0.19], [10.7, 20.95, 0.19], [10.9, 20.66, 0.15]], 0.56, 4); acanthus(f, [[10.55, 21.25, 0.1], [10.34, 20.98, 0.16], [10.3, 20.64, 0.17]], 0.4, 2);
}
/** A scroll's band on its face and its two volutes, wound from the top outwards and round. */
function scrolled(f: Facade, s: number) {
  const { u: cu, y: cy, r } = VOLUTE, p = (u: number, y: number, d: number) => v3(s * u, y, d), T = BAND.top, L = BAND.low;
  const rows = [[0, 0.16], [0.12, 0.18], [0.5, 0.12], [0.88, 0.18], [1, 0.16], [1, 0.02]].map(([t, d]) => T.map((a, i) => p(a[0] + (L[i][0] - a[0]) * t, a[1] + (L[i][1] - a[1]) * t, d)));
  for (let k = 0; k + 1 < rows.length; k++) net(f, [rows[k], rows[k + 1]], k === 4 ? v3(0, -1, 0.2) : f.out);
  const wind = (u: number, y: number, r0: number, turns: number, from: number, per: number, wide: number, high: number) => {
    const k = Math.round(turns * per), at = (i: number, q: number, d: number) => { const t = i / per, a = from - t * Math.PI * 2, R = r0 * (1 - 0.34 * t) - q * r0 * wide * (1 - 0.2 * t); return p(u + Math.cos(a) * R, y + Math.sin(a) * R, d); };
    net(f, [[0, 0.02], [0.08, high], [0.55, high * 0.86], [1, 0.03]].map(([q, d]) => Array.from({ length: k + 1 }, (_, i) => at(i, q, d))), f.out); disc(f, s * u, y, r0 * 0.15, 0.02, high, 8);
  };
  wind(cu, cy, r * 1.01, 2.5, Math.PI * 0.74, 16, 0.27, 0.2); wind(CURL.u, CURL.y, CURL.r, 2, Math.PI, 9, 0.26, 0.15);
}

/** What the lower order carries near at hand, from 1640 on: its doors and windows, the frames of the niches; and the order itself, its pilasters and cornices (novaLower.ts). */
export const novaFrames: Builder = (kit, _it, _land, detail, year) => { if (!detail) novaDressing(kit, NOVA_STEPS, year); };
export const novaOrder: Builder = (kit, it, land, detail) => { const h = it.size[0] / 2; if (!detail) novaOrders(kit, footOf(land, [-h, -60, h, 0])); };
/** The carving of the upper part near at hand; the front draws its masses for the distance. */
export const novaArms: Builder = (kit, _it, _land, detail) => {
  if (detail) return;
  const f = facade(kit, 0, 0, 0, 1); kit.material = 'stone';
  // the teeth of the cornices: of the order, of the round pediments, of the bent cornice and of the curve over it
  for (const s of [-1, 1]) {
    const g = side(f, s); for (let i = 0; i + 1 < order.length; i++) { const [[a, z], [b, q]] = [order[i], order[i + 1]]; if (Math.abs(z - q) < 1e-6 && Math.abs(b - a) > 0.2) teeth(g, [[-b, 27.77, z + 0.06], [-a, 27.77, z + 0.06]], 0.17, 0.13, 0.1); }
    for (const q of [-1, 1]) teeth(side(f, q, s * BAY), pediment(0.55, 0.4, 7), 0.17, 0.09, 0.06);
  }
  teeth(f, bentAt(0.38, 0.5), 0.17, 0.1, 0.06); teeth(f, sweepAt(0.54, 0.46, 12), 0.17, 0.09, 0.06);
  for (const s of [-1, 1]) { for (const c of PIERS) capital(side(f, 1, s * c)); scrolled(f, s); spandrel(side(f, s)); mask(side(f, 1, s * (BAY - 0.05))); novaTower(kit, s, 0, true); kit.material = 'stone'; }
};
