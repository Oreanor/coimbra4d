import { flow, net } from './cruzArms.ts';
import { disc } from './cruzCarving.ts';
import { facade, v3, type Facade, type V3 } from './cruzKit.ts';
import { novaNiches } from './novaNiches.ts';
import { BAND, BAY, CURL, order, pediment, PIERS, sweepAt, bentAt, VOLUTE } from './novaUpper.ts';
import type { Builder } from '../build.ts';

// The carving of the front of the New Cathedral near at hand, a mesh of its own (novaSites.ts): the royal arms of 1700-24 with their mantling, the winged beast on
// the helmet and the cherub below, the masks in the broken pediments, the capitals, dentils, scrolls and their acanthus.
// Drawn round on Conway's photograph makers-365 set upright through its camera and checked on the slide 24944 from the left (dossiers/se-nova-church.md).
// [from the axis, over the floor, out of the wall], m; only the right side is written down. What the stain hides is made plain: the lobes of the leaves, the castles.

type P2 = readonly [number, number];
type P3 = readonly [number, number, number];
type Face = Pick<Facade, 'kit' | 'at' | 'out'>;
const side = (f: Face, s: number, u0 = 0): Face => ({ kit: f.kit, out: f.out, at: (u, y, d) => f.at(u0 + s * u, y, d) });
/** A strip along a line: `half(t)` its half width, `cut` its section [across, out of the line]. */
function strip(f: Face, path: readonly P3[], n: number, half: (t: number) => number, cut: readonly P2[], rise = 1) {
  const l = Array.from({ length: n + 1 }, (_, i) => flow(path, i / n));
  net(f, l.map((p, i) => {
    const a = l[Math.max(0, i - 1)], b = l[Math.min(n, i + 1)], q = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = half(i / n);
    return cut.map(([s, k]) => f.at(p[0] - (b[1] - a[1]) / q * w * s, p[1] + (b[0] - a[0]) / q * w * s, Math.max(0.01, p[2] + k * rise)));
  }), f.out);
}
/** An acanthus leaf: rounded lobes leaning to its tip, two ridges, a groove either side of the rib. */
const acanthus = (f: Face, path: readonly P3[], w: number, lobes: number) => strip(f, path, lobes * 4, (t) => w / 2 * (0.4 + 0.6 * Math.min(1, t * 2.4)) * Math.sqrt(Math.max(0, 1 - t ** 4)) * [0.66, 0.9, 1.06, 0.96][Math.round(t * lobes * 4) % 4], [[-1, -0.06], [-0.58, 0.06], [-0.14, -0.02], [0.14, -0.02], [0.58, 0.06], [1, -0.06]]);
/** A band of a scroll, hollow between its two lips, narrowing to its end. */
const scroll = (f: Face, path: readonly P3[], w0: number, w1: number, n: number) => strip(f, path, n, (t) => (w0 + (w1 - w0) * t) / 2, [[-1, -0.12], [-0.86, 0.045], [-0.5, 0.03], [0.1, -0.035], [0.7, 0.045], [1, -0.12]]);
/** A feather: two slopes from the quill. */
const feather = (f: Face, path: readonly P3[], w: number, n = 4) => strip(f, path, n, (t) => w / 2 * (0.75 + 0.25 * Math.min(1, t * 2)) * Math.sqrt(Math.max(0, 1 - t ** 5)), [[-1, -0.07], [0, 0.03], [1, -0.07]]);
const block = (f: Face, u0: number, u1: number, y0: number, y1: number, d0: number, d1: number) => {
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
function face(f: Face, [u, y, d]: P3, w: number, h: number, old: boolean) {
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
const lock = (f: Face, u: number, y: number, r: number, d: number, k = 7) => { const ring = (q: number, z: number) => Array.from({ length: k + 1 }, (_, i) => f.at(u + Math.cos(i / k * Math.PI * 2 + 0.5) * q, y + Math.sin(i / k * Math.PI * 2 + 0.5) * q, z)); net(f, [ring(r, d - r * 0.7), ring(r * 0.72, d + r * 0.15), ring(0, d + r * 0.4)], f.out); };

/** The mask in the gap of a broken pediment with its crown of leaves and the hanging foliage either side. */
function mask(f: Face) {
  face(f, [0, 29.5, 0.26], 0.6, 0.86, true);
  strip(f, [[-0.3, 29.5, 0.3], [-0.25, 29.71, 0.4], [-0.1, 29.81, 0.48], [0.1, 29.81, 0.48], [0.25, 29.71, 0.4], [0.3, 29.5, 0.3]], 8, () => 0.07, [[-1, -0.06], [0, 0.03], [1, -0.06]]); // its hair over the forehead
  for (const s of [-1, 1]) {
    const g = side(f, s); acanthus(g, [[0.06, 29.8, 0.36], [0.1, 30.04, 0.42], [0.2, 30.24, 0.5]], 0.3, 1); acanthus(g, [[0.2, 29.72, 0.28], [0.36, 29.96, 0.34], [0.5, 30.1, 0.42]], 0.3, 1); // the crown of leaves
    acanthus(g, [[0.26, 29.5, 0.24], [0.42, 29.6, 0.3], [0.56, 29.48, 0.36]], 0.24, 1); acanthus(g, [[0.2, 29.34, 0.26], [0.34, 29.14, 0.3], [0.26, 28.88, 0.34]], 0.28, 1); // the hair
    scroll(g, [[0.5, 30.28, 0.26], [0.78, 30.3, 0.3], [0.96, 30.12, 0.32], [0.88, 29.94, 0.33], [0.73, 29.98, 0.34], [0.75, 30.1, 0.34]], 0.2, 0.08, 10);
    acanthus(g, [[0.84, 30, 0.3], [0.72, 29.7, 0.35], [0.84, 29.36, 0.36], [0.72, 29, 0.4]], 0.44, 5); acanthus(g, [[0.66, 29.3, 0.28], [0.86, 29.04, 0.34], [1.06, 28.9, 0.38], [1.16, 28.6, 0.36]], 0.38, 3);
    acanthus(g, [[0.44, 29.16, 0.24], [0.56, 28.88, 0.3], [0.46, 28.58, 0.38]], 0.32, 1); lock(g, 0.7, 28.8, 0.1, 0.38);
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

/** Half the edge of the shield from the top down. */
const SHIELD: readonly P2[] = [[28.36, 1.04], [28.06, 1.04], [27.3, 1.02], [26.85, 1], [26.55, 0.86], [26.36, 0.52], [26.16, 0.14], [26.1, 0]];
const FIELD = 0.4;
function shield(f: Face) {
  const flat = (rows: readonly P2[], d: number) => { for (let i = 0; i + 1 < rows.length; i++) { const [[y0, a], [y1, b]] = [rows[i], rows[i + 1]]; f.kit.quad(f.at(-a, y0, d), f.at(a, y0, d), f.at(b, y1, d), f.at(-b, y1, d), f.out); } };
  const rim = (rows: readonly P2[], d: number, to: number) => { for (const s of [-1, 1]) for (let i = 0; i + 1 < rows.length; i++) { const [[y0, a], [y1, b]] = [rows[i], rows[i + 1]]; f.kit.quad(f.at(s * a, y0, d), f.at(s * b, y1, d), f.at(s * b, y1, to), f.at(s * a, y0, to), f.at(s * (y0 - y1), b - a, 0).sub(f.at(0, 0, 0))); } };
  flat(SHIELD, FIELD); rim(SHIELD, FIELD, 0); f.kit.quad(f.at(-1.04, 28.36, 0), f.at(1.04, 28.36, 0), f.at(1.04, 28.36, FIELD), f.at(-1.04, 28.36, FIELD), v3(0, 1, 0));
  block(f, -1.08, 1.08, 28.34, 28.42, 0.02, FIELD + 0.07);
  // the inner field stands out of the border, five small shields on it, each with its five roundels
  const inner: P2[] = [[28.02, 0.72], [26.95, 0.7], [26.68, 0.56], [26.5, 0.2]], out = FIELD + 0.1; flat(inner, out); rim(inner, out, FIELD - 0.01); f.kit.quad(f.at(-0.72, 28.02, FIELD), f.at(0.72, 28.02, FIELD), f.at(0.72, 28.02, out), f.at(-0.72, 28.02, out), v3(0, 1, 0));
  for (const [u, y] of [[0, 27.84], [-0.49, 27.27], [0, 27.27], [0.49, 27.27], [0, 26.74]] as const) {
    const q = side(f, 1, u), w = 0.19, line: P2[] = [[-w, 0.2], [w, 0.2], [w, -0.04], [w * 0.62, -0.16], [0, -0.21], [-w * 0.62, -0.16], [-w, -0.04]], d = out + 0.08;
    q.kit.fan(line.map(([a, b]) => q.at(a, y + b, d)), q.out); line.forEach(([a, b], i) => { const [c, e] = line[(i + 1) % line.length]; q.kit.quad(q.at(a, y + b, out), q.at(c, y + e, out), q.at(c, y + e, d), q.at(a, y + b, d), q.at((a + c) / 2, (b + e) / 2 + 0.001, 0).sub(q.at(0, 0, 0))); });
    for (const [a, b] of [[0, 0.01], [-0.1, 0.11], [0.1, 0.11], [-0.09, -0.07], [0.09, -0.07]] as const) { const r = 0.055, c = [[-r, 0], [0, -r], [r, 0], [0, r]].map(([x, h]) => q.at(a + x, y + b + h, d)); for (let k = 0; k < 4; k++) q.kit.tri(c[k], c[(k + 1) % 4], q.at(a, y + b, d + 0.045), q.out); }
  }
  // seven castles on the border: a wall with three turrets
  for (const [u, y] of [[-0.86, 28.08], [0, 28.08], [0.86, 28.08], [-0.87, 27.4], [0.87, 27.4], [-0.83, 26.74], [0.83, 26.74]] as const) { const h = y > 28 ? 0.8 : 1; block(f, u - 0.12, u + 0.12, y, y + 0.14 * h, FIELD, FIELD + 0.08); for (const [a, b] of [[-0.09, 0.22], [0, 0.28], [0.09, 0.22]] as const) block(f, u + a - 0.03, u + a + 0.03, y + 0.13 * h, y + b * h, FIELD, FIELD + 0.08); }
}

/** The cherub under the shield: a child's face between two wings. */
function cherub(f: Face) {
  face(f, [0.03, 25.74, 0.48], 0.58, 0.7, false);
  for (const [u, y, r] of [[-0.26, 25.94, 0.11], [-0.15, 26.05, 0.12], [0.03, 26.09, 0.12], [0.2, 26.05, 0.12], [0.31, 25.94, 0.11], [0.33, 25.79, 0.09], [-0.28, 25.79, 0.09]] as const) lock(f, u, y, r, 0.56);
  for (const s of [-1, 1]) { const g = side(f, s);
    const tips: P3[] = [[1.5, 25.97, 0.3], [1.44, 25.8, 0.31], [1.38, 25.62, 0.32], [1.3, 25.44, 0.33], [1.16, 25.24, 0.34]];
    tips.forEach(([u, y, d], i) => feather(g, [[0.24, 25.86 - i * 0.09, 0.44 + i * 0.012], [0.62, 25.84 - i * 0.115, 0.42 + i * 0.012], [1.02, 25.83 - i * 0.135, 0.37 + i * 0.012], [u, y, d]], 0.25, 5));
    feather(g, [[0.2, 25.46, 0.46], [0.42, 25.36, 0.46], [0.86, 25.16, 0.4]], 0.26); feather(g, [[0.1, 25.42, 0.46], [0.24, 25.3, 0.47], [0.46, 25.12, 0.43]], 0.24);
    for (const [i, u] of [0.5, 0.52, 0.5, 0.44].entries()) feather(g, [[0.2, 25.84 - i * 0.12, 0.47], [0.36, 25.83 - i * 0.13, 0.5], [u + 0.1, 25.8 - i * 0.14, 0.46]], 0.19, 3); // the short feathers over them
  }
}

/** The helmet on the shield and the winged beast that stands on it. */
function crest(f: Face) {
  const bell = ([[28.41, 0.3, 0.22], [28.5, 0.22, 0.22], [28.6, 0.2, 0.25], [28.78, 0.24, 0.3], [28.93, 0.21, 0.27], [29.04, 0.11, 0.16], [29.07, 0, 0]] as const).map(([y, a, b]) => Array.from({ length: 9 }, (_, i) => { const t = Math.PI * (1 - i / 8); return f.at(Math.cos(t) * a, y, 0.24 + Math.sin(t) * b); })); net(f, bell, f.out);
  for (let i = -2; i <= 2; i++) { const a = i * 0.36, at = (y: number, r: number): P3 => [Math.sin(a) * r, y, 0.25 + Math.cos(a) * r * 1.2]; strip(f, [at(28.63, 0.235), at(28.78, 0.265), at(28.92, 0.235)], 3, () => 0.017, [[-1, -0.04], [0, 0.015], [1, -0.04]]); }
  // its body, the neck bent back and the head turned to the right
  const body: readonly (readonly [number, number, number, number])[] = [[0, 29.02, 0.36, 0.12], [0.01, 29.2, 0.4, 0.2], [0, 29.45, 0.44, 0.23], [-0.03, 29.7, 0.43, 0.19], [-0.1, 29.95, 0.42, 0.12], [-0.14, 30.13, 0.43, 0.1], [-0.11, 30.29, 0.46, 0.105], [0.01, 30.36, 0.5, 0.11], [0.14, 30.31, 0.52, 0.08], [0.25, 30.2, 0.53, 0.035]];
  const k = 8, ring = ([u, y, d, r]: readonly [number, number, number, number], i: number) => { const a = body[Math.max(0, i - 1)], b = body[Math.min(body.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[1] - a[1]) / l, h = -(b[0] - a[0]) / l; return Array.from({ length: k }, (_, j) => { const c = Math.cos(j / k * Math.PI * 2) * r, q = Math.sin(j / k * Math.PI * 2) * r * 0.9; return f.at(u + x * c, y + h * c, d + q); }); }, end = (i: number): V3[] => { const [u, y, d] = body[i]; return Array.from({ length: k }, () => f.at(u, y, d)); };
  net(f, [end(0), ...body.map(ring), end(body.length - 1)], f.out, true);
  for (const s of [-1, 1]) { const g = side(f, s);
    const tips: P3[] = [[1.56, 29.86, 0.26], [1.58, 29.66, 0.26], [1.5, 29.46, 0.27], [1.36, 29.3, 0.28], [1.12, 29.2, 0.3], [0.84, 29.16, 0.32]];
    tips.forEach(([u, y, d], i) => feather(g, [[0.2, 29.72 - i * 0.05, 0.36 + i * 0.01], [0.2 + (u - 0.2) * 0.4, 29.93 - i * 0.115, 0.36 + i * 0.012], [0.2 + (u - 0.2) * 0.75, y + 0.06 - i * 0.008, 0.31 + i * 0.01], [u, y, d]], 0.27));
    strip(g, [[0.16, 29.66, 0.4], [0.34, 29.95, 0.42], [0.7, 30.04, 0.4], [1.15, 30, 0.34], [1.5, 29.9, 0.28]], 6, (t) => 0.085 - 0.045 * t, [[-1, -0.1], [-0.4, 0.04], [0.4, 0.04], [1, -0.1]]); // the bone of the wing
    strip(g, [[0.1, 29.16, 0.42], [0.24, 29.04, 0.44], [0.36, 29.08, 0.46], [0.5, 29.02, 0.44]], 4, (t) => 0.06 - 0.03 * t, [[-1, -0.1], [0, 0.04], [1, -0.1]]); // a foot
  }
}

/** The mantling: leaves and scrolls down one side of the shield. */
function mantling(f: Face) {
  acanthus(f, [[0.2, 28.86, 0.32], [0.48, 28.92, 0.4], [0.8, 28.78, 0.43], [1.02, 28.56, 0.4]], 0.44, 3); acanthus(f, [[0.92, 28.72, 0.26], [1.2, 28.9, 0.34], [1.5, 28.8, 0.36], [1.7, 28.56, 0.3]], 0.42, 3);
  scroll(f, [[1.42, 28.98, 0.22], [1.78, 28.94, 0.25], [1.97, 29.2, 0.26], [1.99, 29.56, 0.27], [1.86, 29.84, 0.28], [1.67, 29.84, 0.29], [1.62, 29.7, 0.3], [1.73, 29.65, 0.31]], 0.19, 0.08, 14);
  acanthus(f, [[1.05, 28.3, 0.3], [1.3, 28.06, 0.34], [1.56, 27.82, 0.34], [1.78, 27.66, 0.28]], 0.34, 3); acanthus(f, [[1.06, 28.12, 0.28], [1.22, 27.76, 0.34], [1.4, 27.5, 0.35], [1.66, 27.36, 0.34], [1.84, 27.24, 0.27]], 0.36, 3);
  acanthus(f, [[1.2, 27.7, 0.3], [1.33, 27.4, 0.36], [1.34, 27.12, 0.38], [1.16, 27.02, 0.38]], 0.34, 3); lock(f, 1.16, 27.24, 0.11, 0.36);
  scroll(f, [[1.62, 26.9, 0.24], [1.36, 26.93, 0.3], [1.12, 26.8, 0.35], [1.06, 26.5, 0.37], [1.16, 26.24, 0.38], [1.34, 26.2, 0.38], [1.4, 26.34, 0.38], [1.3, 26.42, 0.38]], 0.18, 0.1, 14);
  scroll(f, [[1.44, 26.9, 0.22], [1.74, 26.88, 0.26], [1.89, 26.66, 0.28], [1.82, 26.4, 0.28], [1.66, 26.2, 0.28], [1.6, 25.94, 0.28], [1.62, 25.7, 0.26]], 0.2, 0.12, 12); acanthus(f, [[1.5, 26.76, 0.26], [1.68, 26.66, 0.33], [1.66, 26.42, 0.34], [1.52, 26.28, 0.32]], 0.3, 2); acanthus(f, [[1.86, 26.75, 0.2], [2, 26.5, 0.22], [1.96, 26.22, 0.2]], 0.22, 1); acanthus(f, [[1.2, 26.86, 0.34], [1.3, 26.66, 0.4], [1.24, 26.5, 0.42]], 0.24, 1); acanthus(f, [[1.66, 26.2, 0.27], [1.46, 26.02, 0.3], [1.26, 26.04, 0.3]], 0.22, 1);
  acanthus(f, [[1.5, 29.02, 0.24], [1.74, 29.12, 0.28], [1.84, 29.32, 0.3], [1.8, 29.58, 0.3]], 0.26, 2);
  for (const p of [[[1.66, 25.9, 0.28], [1.8, 25.74, 0.33], [1.97, 25.62, 0.26]], [[1.62, 25.84, 0.28], [1.5, 25.56, 0.34], [1.54, 25.2, 0.3]], [[1.7, 25.6, 0.28], [1.78, 25.4, 0.34], [1.93, 25.2, 0.28]]] as const) acanthus(f, p, 0.27, 2);
  lock(f, 1.7, 25.56, 0.11, 0.36);
  scroll(f, [[0, 26.12, 0.46], [0.24, 26.24, 0.47], [0.48, 26.42, 0.46], [0.74, 26.5, 0.43], [0.94, 26.62, 0.38]], 0.26, 0.09, 7); scroll(f, [[0.96, 26.02, 0.32], [0.8, 26.16, 0.38], [0.58, 26.26, 0.42], [0.4, 26.22, 0.44], [0.4, 26.1, 0.45], [0.52, 26.1, 0.45]], 0.13, 0.07, 9);
}

/** The frames of the four niches near at hand; the lower part of the front stands from 1640 on. */
export const novaFrames: Builder = (kit, _it, _land, detail) => { if (!detail) { kit.material = 'stone'; for (const s of [-1, 1]) novaNiches(facade(kit, 0, 0, 0, 1), s, 0); } };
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
  for (const s of [-1, 1]) { for (const c of PIERS) capital(side(f, 1, s * c)); scrolled(f, s); spandrel(side(f, s)); mask(side(f, 1, s * (BAY - 0.05))); mantling(side(f, s)); }
  shield(f); cherub(f); crest(f);
};
