import type { Facade } from './medievalKit.ts';
import { carver, type P2 } from './carving.ts';
import { net } from './cruzArms.ts';

/**
 * The three windows of about 1514 over the lane, off the large photograph of 1955 (makers/1955-conway-hurlimann…), the one of about 1930 and the council's set of 2025:
 * a head that curls up to a point with a knob of leaves, two mouldings with a hollow between them, which holds roses at the middle window;
 * thin columns on ringed feet; under all a sill with a thick cord. The southern one is richer: a twisted cord goes round it with tufts of leaves on its back, and
 * its sill is a strip of carving with two shields. The sashes are of the 18th century or later, each four panes wide and two high.
 */
export type Look = 'shutters' | 'sashes' | 'lattice';
/** How the windows are closed in a year: boards before the 18th century, then white sashes; the front of the Lower House has dark red lattices today (2025). */
export const lookOf = (year: number, front = false): Look => year < 1750 ? 'shutters' : front && year >= 2000 ? 'lattice' : 'sashes';
export type Sashes = { roses?: boolean; rich?: boolean; look: Look; /** shutters: one of them stands open */ ajar?: boolean };
/** The yellow stone of Ançã that the door and the windows on the lane are cut from: grey-brown with age, ochre since it was cleaned (2025). */
export const carved = (year: number) => year < 2000 ? 'soffit' : 'panelGold';

/** What moves in a window, `half` wide and `h` high from `y`, its outer face at `d`: two sashes of four panes by two, or two leaves of slanting panes under a fixed light. */
export function sashes(f: Facade, u: number, y: number, h: number, half: number, d: number, look: Look) {
  const { kit } = f, top = y + h, mid = y + h / 2;
  if (look === 'shutters') { kit.material = 'timber'; f.panel(u - half, u + half, y, top, d); boards(f, u, y, top, half, d + 0.005); return; }
  const p = (a: number, b: number, c: number, e: number, o: number) => f.panel(u + a, u + b, c, e, o), rim = 0.055;
  if (look === 'lattice') {
    kit.material = 'doorMaroon'; p(-half, half, y, top, d);
    const split = h > 0.8 ? y + h * 0.7 : top, pane = (l: number, r: number, lo: number, hi: number, nx: number) => {
      kit.material = 'glass'; p(l, r, lo, hi, d + 0.008); kit.material = 'mosaicMist';
      const cell = (r - l) / nx, ny = Math.max(1, Math.round((hi - lo) / cell / 1.25)), v = (hi - lo) / ny;
      // slanting leads, from rim to rim
      const bar = (x0: number, y0: number, x1: number, y1: number) => { const q = 0.007 * Math.hypot(x1 - x0, y1 - y0) / Math.abs(x1 - x0); kit.quad(f.at(u + x0, y0 - q, d + 0.014), f.at(u + x1, y1 - q, d + 0.014), f.at(u + x1, y1 + q, d + 0.014), f.at(u + x0, y0 + q, d + 0.014), f.out); };
      for (let k = -ny + 1; k < nx; k++) { const [i0, i1] = [Math.max(0, k), Math.min(nx, k + ny)]; if (i1 <= i0) continue; bar(l + i0 * cell, lo + (i0 - k) * v, l + i1 * cell, lo + (i1 - k) * v); bar(l + i0 * cell, hi - (i0 - k) * v, l + i1 * cell, hi - (i1 - k) * v); }
    };
    pane(-half + rim, -0.035, y + rim, split - 0.03, 2); pane(0.035, half - rim, y + rim, split - 0.03, 2);
    if (split < top) pane(-half + rim * 1.3, half - rim * 1.3, split + 0.03, top - 0.02, 5);
    return;
  }
  const sash = (y0: number, y1: number, o: number) => {
    const w = half * 2 - rim * 2, t = y1 - y0 - rim * 2; kit.material = 'glass'; p(-half, half, y0, y1, o - 0.015); kit.material = 'white';
    p(-half, -half + rim, y0, y1, o); p(half - rim, half, y0, y1, o); p(-half + rim, half - rim, y0, y0 + rim, o); p(-half + rim, half - rim, y1 - rim, y1, o);
    for (let i = 1; i < 4; i++) p(-half + rim + w * i / 4 - 0.011, -half + rim + w * i / 4 + 0.011, y0 + rim, y1 - rim, o);
    p(-half + rim, half - rim, y0 + rim + t / 2 - 0.011, y0 + rim + t / 2 + 0.011, o);
  };
  sash(mid - 0.025, top, d); sash(y, mid + 0.025, d - 0.05);
  kit.quad(f.at(u - half, mid - 0.025, d - 0.05), f.at(u + half, mid - 0.025, d - 0.05), f.at(u + half, mid - 0.025, d), f.at(u - half, mid - 0.025, d), f.at(0, -1, 0).sub(f.at(0, 0, 0)));
}

/** A knob of leaves on a ringed stem, from `y` up `h`, `r` at its widest: two or three rings of leaves over one another, their tips bent outwards, and a bud. One surface, open to the wall. */
export function finial(f: Facade, u: number, y: number, h: number, r: number, d: number, rings: 2 | 3, n = 12) {
  const t = h * 0.5 / rings, b = y + h * 0.36, rows: [number, number, number, number][] = [[y - 0.01, 0, 0, 0], [y, 0.48, 0, 0], [y + h * 0.16, 0.34, 0, 0], [y + h * 0.24, 0.42, 0, 0], [y + h * 0.26, 0.64, 0, 0], [y + h * 0.31, 0.64, 0, 0], [y + h * 0.33, 0.44, 0, 0]];
  // each row: height, radius, how far the leaves swell in it, how far their tips go up
  for (let i = 0; i < rings; i++) { const e = b + i * t, q = [1, 0.84, 0.6][rings === 2 && i ? 2 : i], p = i % 2 ? -1 : 1; rows.push([e, q * (i ? 0.72 : 0.5), 0.08 * p, 0], [e + t * 0.4, q * 0.94, 0.1 * p, 0.04], [e + t * 0.72, q * 0.96, 0.11 * p, 0.08], [e + t * 0.86, q * 0.74, 0.05 * p, 0.08]); }
  const e = b + rings * t; rows.push([e, 0.42, 0, 0], [e + (y + h - e) * 0.65, 0.3, 0, 0], [y + h, 0.02, 0, 0]);
  net(f, rows.map(([g, q, swell, up]) => Array.from({ length: n + 1 }, (_, k) => { const a = (k / n - 0.5) * 3.75, w = Math.cos(a * 5.03), c = swell < 0 ? -w : w, o = r * (q + Math.abs(swell) * c); return f.at(u + Math.sin(a) * o, g + t * up * c, d + Math.cos(a) * o); })), f.out);
}

/** The edge of a moulding, between `from` and `d` before the wall, along a line that turns round its middle clockwise. */
export function rim(f: Facade, u: number, line: readonly P2[], d: number, from = 0) {
  for (let i = 0; i + 1 < line.length; i++) { const [p, q] = [line[i], line[i + 1]]; f.kit.quad(f.at(u + p[0], p[1], from), f.at(u + q[0], q[1], from), f.at(u + q[0], q[1], d), f.at(u + p[0], p[1], d), f.at(p[1] - q[1], q[0] - p[0], 0).sub(f.at(0, 0, 0))); }
}

export function curledWindow(f: Facade, u: number, y: number, h: number, half: number, { roses, rich, look, ajar }: Sashes) {
  const { kit } = f, ochre = carved(look === 'lattice' ? 2026 : 0), top = y + h, { at, rod, knob, leaf, flower, rope, band, curl } = carver(f, u, true);
  const headOf = (x: number, l = 0): P2[] => [[x, top - 0.12], [x * 0.96, top + 0.08 + l * 0.3], [x * 0.82, top + 0.2 + l * 0.7], [x * 0.6, top + 0.25 + l], [x * 0.35, top + 0.26 + l], [x * 0.16, top + 0.32 + l], [x * 0.05, top + 0.42 + l * 1.3]];
  const head = (d: number) => { const e = headOf(half + 0.03), line = [...e.map(([a, b]): P2 => [-a, b]), [0, top + 0.5] as P2, ...e.slice().reverse()]; for (let i = 0; i + 1 < line.length; i++) kit.tri(at([0, top - 0.12], d), at(line[i], d), at(line[i + 1], d), f.out); };
  if (look === 'shutters') {
    // two shutters of boards, up into the head; a small hatch in each to let in light
    kit.material = 'timber'; f.panel(u - half, u + half, y, top, -0.36); head(-0.36);
    if (ajar) { kit.material = 'dark'; f.panel(u + 0.03, u + half, y, top, -0.35); kit.material = 'timber'; kit.quad(f.at(u + half - 0.03, y + 0.03, -0.35), f.at(u + half - 0.12, y + 0.03, -0.02), f.at(u + half - 0.12, top - 0.02, -0.02), f.at(u + half - 0.03, top - 0.02, -0.35), f.at(-1, 0, 0).sub(f.at(0, 0, 0))); }
    boards(f, u, y, top + 0.2, half, -0.35, ajar);
  } else if (look === 'lattice') { kit.material = 'doorMaroon'; head(-0.28); sashes(f, u, y, h + 0.06, half, -0.27, look); }
  else {
    // the stone that fills the head over the sashes
    kit.material = ochre; head(-0.17); sashes(f, u, y, h, half, -0.13, look);
  }
  kit.material = ochre;
  // the mouldings: up the sides, round the shoulders and up to the point; `k` 0 the inner one, 1 the outer one
  const line = (k: number): P2[] => { const side: P2[] = [[half + 0.03 + k * 0.27, y], ...headOf(half + 0.03 + k * 0.27, k * 0.27)]; return [...side.map(([a, b]): P2 => [-a, b]), [0, top + 0.5 + k * 0.43], ...side.slice().reverse()]; };
  const [a, b, c] = [line(0), line(0.5), line(1)];
  band(a, b, 0.05, 0.03); band(b, c, 0.03, 0.05); rim(f, u, c, 0.08);
  rod(a, 0.08, 0.06, 4); rod(b, 0.045, 0.05, 3);
  if (rich) { rope(c.slice(1, -1), 0.045, 0.085, 0.3, 0.1, 4); rod([c[0], c[1]], 0.12, 0.08, 5); rod([c[c.length - 1], c[c.length - 2]], 0.12, 0.08, 5); } else rod(c.slice(1, -1), 0.12, 0.1, 5);
  // tufts of leaves on its back
  if (rich) for (const s of [-1, 1]) for (const [x, e, q] of [[1.03, 0.02, 20], [0.93, 0.34, 45], [0.66, 0.5, 80], [0.34, 0.53, 95]] as const) for (const t of [-45, 0, 45]) { const g = (q + t) * Math.PI / 180, o: P2 = [s * (half + 0.3) * x, top + e]; curl(o, [o[0] + s * Math.cos(g) * 0.13, o[1] + Math.sin(g) * 0.13], 0.12, 0.09, 0.04, 0.1); }
  if (roses) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) flower([s * (half + 0.17), y + 0.16 + i * 0.3], 0.08, 5, 0.05, 0.03, i);
  if (rich) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const e = y + 0.12 + i * 0.29; for (const t of [-1, 1]) leaf([s * (half + 0.17), e], [s * (half + 0.17) + t * 0.09, e + 0.19], 0.09, 0.045, 0.035); }
  // the columns at the sides on their ringed feet
  for (const s of [-1, 1]) knob(s * (half + 0.3), 0.1, [[0, y - 0.4], [0.1, y - 0.36], [0.13, y - 0.28], [0.13, y - 0.06], [0.15, y], [0.1, y + 0.05], [0.12, y + 0.14], [0.08, y + 0.2], [0.1, y + 0.3], [0.06, y + 0.38], [0.055, top - 0.1], [0.08, top - 0.05], [0.05, top]], 5);
  // the sill: a roll, the cord or a strip of leaves with two shields, a thinner roll
  const w = half + 0.3;
  f.block(u - w, u + w, y - 0.34, y, 0, 0.07);
  rod([[-w, y - 0.04], [w, y - 0.04]], 0.12, 0.14); rod([[-w, y - 0.31], [w, y - 0.31]], 0.09, 0.07);
  if (rich) {
    for (const x of [-0.16, 0.16]) { const q: P2[] = [[x - 0.1, y - 0.1], [x + 0.1, y - 0.1], [x + 0.1, y - 0.19], [x, y - 0.28], [x - 0.1, y - 0.19]], m = at([x, y - 0.17], 0.13); q.forEach((g, i) => kit.tri(at(g, 0.09), at(q[(i + 1) % 5], 0.09), m, f.out)); }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s * (0.34 + i * (w - 0.4) / 4); for (const t of [-1, 1]) leaf([x, y - 0.18], [x + s * 0.1, y - 0.18 + t * 0.085], 0.08, 0.08, 0.04); }
  } else for (let i = 0, n = Math.round(w * 2 / 0.13); i < n; i++) { const x = -w + (i + 0.5) * w * 2 / n; leaf([x + 0.09, y - 0.27], [x - 0.09, y - 0.08], 0.12, 0.09, 0.06); }
  finial(f, u, top + 0.86, 0.83, 0.17, 0.12, 2);
}

/** The joints and ledges of a pair of board shutters, drawn on their face at `d`; `left`: only the left one is shut. */
export function boards(f: Facade, u: number, y0: number, y1: number, half: number, d: number, left = false) {
  const { kit } = f, right = left ? 0 : half, h = y1 - y0;
  kit.material = 'dark';
  for (let i = 1; i < 6; i++) { const a = -half + i * half / 3; if (a < right + 0.01) f.panel(u + a - (i === 3 ? 0.014 : 0.006), u + a + (i === 3 ? 0.014 : 0.006), y0, y1, d + 0.005); }
  for (const s of left ? [-1] : [-1, 1]) f.panel(u + s * half / 2 - 0.09, u + s * half / 2 + 0.09, y0 + h * 0.6, y0 + h * 0.6 + 0.24, d + 0.008);
  kit.material = 'door';
  for (const k of [0.12, 0.5, 0.86]) for (const s of left ? [-1] : [-1, 1]) f.panel(u + s * half / 2 - half * 0.44, u + s * half / 2 + half * 0.44, y0 + h * k - 0.045, y0 + h * k + 0.045, d + 0.012);
}

/** Over the plainer windows of the Upper House: a moulding that waves in three bows. */
export function wavyLabel(f: Facade, u: number, y: number, half: number) {
  const { rod } = carver(f, u, true), x = half + 0.16;
  f.kit.material = 'stone';
  rod([[-x, y - 0.12], [-x, y + 0.08], [-x * 0.86, y + 0.2], [-x * 0.66, y + 0.2], [-x * 0.46, y + 0.13], [-x * 0.26, y + 0.24], [0, y + 0.27], [x * 0.26, y + 0.24], [x * 0.46, y + 0.13], [x * 0.66, y + 0.2], [x * 0.86, y + 0.2], [x, y + 0.08], [x, y - 0.12]], 0.09, 0.05, 5);
}
