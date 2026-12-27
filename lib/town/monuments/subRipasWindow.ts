import type { Facade } from './medievalKit.ts';
import { carver, type P2 } from './carving.ts';

/**
 * The three windows of about 1514 over the lane, off the large photograph of 1955 (makers/1955-conway-hurlimann…) and the one of about 1930:
 * a head that curls up to a point with a knob of leaves, two mouldings with a hollow between them, which holds roses at the middle window;
 * thin columns on ringed feet; under all a sill with a thick cord. The sashes are of the 18th century or later, each four panes wide and two high.
 * About 1930 the panes of the window by the arch had strips stuck across them.
 */
export type Sashes = { roses?: boolean; strips?: boolean; panes: boolean; /** no panes: one of its shutters stands open */ ajar?: boolean };

export function curledWindow(f: Facade, u: number, y: number, h: number, half: number, { roses, strips, panes, ajar }: Sashes) {
  const { kit } = f, top = y + h, { rod, knob, leaf, flower, cone, band } = carver(f, u, true);
  if (panes) {
    // the stone that fills the head over the sashes
    kit.material = 'stone'; f.panel(u - half, u + half, top, top + 0.32, -0.3);
    kit.material = 'white';
    const mid = y + h / 2, sash = (y0: number, y1: number, d: number) => {
      const p = (a: number, b: number, c: number, e: number, o = d) => f.panel(u + a, u + b, c, e, o), rim = 0.065, w = half * 2 - rim * 2, t = y1 - y0 - rim * 2;
      p(-half, -half + rim, y0, y1); p(half - rim, half, y0, y1); p(-half + rim, half - rim, y0, y0 + rim); p(-half + rim, half - rim, y1 - rim, y1);
      for (let i = 1; i < 4; i++) p(-half + rim + w * i / 4 - 0.012, -half + rim + w * i / 4 + 0.012, y0 + rim, y1 - rim);
      p(-half + rim, half - rim, y0 + rim + t / 2 - 0.012, y0 + rim + t / 2 + 0.012);
      if (strips) { for (let i = 0; i < 4; i++) { const a = -half + rim + w * (i + 0.5) / 4; p(a - 0.02, a + 0.02, y0 + rim, y1 - rim, d - 0.01); } for (const k of [1, 2, 4, 5]) { const b = y0 + rim + t * k / 6; p(-half + rim, half - rim, b - 0.018, b + 0.018, d - 0.01); } }
    };
    sash(mid - 0.03, top, -0.34); sash(y, mid + 0.03, -0.4);
    kit.material = 'stone'; f.kit.quad(f.at(u - half, mid - 0.03, -0.4), f.at(u + half, mid - 0.03, -0.4), f.at(u + half, mid - 0.03, -0.34), f.at(u - half, mid - 0.03, -0.34), f.at(0, -1, 0).sub(f.at(0, 0, 0)));
  }
  else {
    // two shutters of boards, up into the head; a small hatch in each to let in light
    kit.material = 'timber'; f.fill({ u, half, y0: y, spring: top, rise: 0.3 }, -0.36, 6);
    if (ajar) { kit.material = 'dark'; f.panel(u + 0.03, u + half, y, top, -0.35); kit.material = 'timber'; kit.quad(f.at(u + half - 0.03, y + 0.03, -0.35), f.at(u + half - 0.12, y + 0.03, -0.02), f.at(u + half - 0.12, top - 0.02, -0.02), f.at(u + half - 0.03, top - 0.02, -0.35), f.at(-1, 0, 0).sub(f.at(0, 0, 0))); }
    boards(f, u, y, top + 0.2, half, -0.35, ajar);
  }
  kit.material = 'stone';
  // the mouldings: up the sides, round the shoulders and up to the point; `k` 0 the inner one, 1 the outer one
  const line = (k: number): P2[] => {
    const x = half + 0.03 + k * 0.27, l = k * 0.27, side: P2[] = [[x, y], [x, top - 0.12], [x * 0.96, top + 0.08 + l * 0.3], [x * 0.82, top + 0.2 + l * 0.7], [x * 0.6, top + 0.25 + l], [x * 0.35, top + 0.26 + l], [x * 0.16, top + 0.32 + l], [x * 0.05, top + 0.42 + l * 1.3]];
    return [...side.map(([a, b]): P2 => [-a, b]), [0, top + 0.5 + l * 1.6], ...side.slice().reverse()];
  };
  const [a, b, c] = [line(0), line(0.5), line(1)];
  band(a, b, 0.05, 0.03); band(b, c, 0.03, 0.05);
  rod(a, 0.08, 0.06, 4); rod(b, 0.045, 0.05, 3); rod(c.slice(1, -1), 0.12, 0.1, 5);
  if (roses) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) flower([s * (half + 0.17), y + 0.16 + i * 0.3], 0.08, 5, 0.05, 0.03, i);
  // the columns at the sides on their ringed feet
  for (const s of [-1, 1]) knob(s * (half + 0.3), 0.1, [[0.1, y - 0.36], [0.13, y - 0.28], [0.13, y - 0.06], [0.15, y], [0.1, y + 0.05], [0.12, y + 0.14], [0.08, y + 0.2], [0.1, y + 0.3], [0.06, y + 0.38], [0.055, top - 0.1], [0.08, top - 0.05], [0.05, top]], 5);
  // the sill: a roll, the cord, a thinner roll
  const w = half + 0.24;
  f.block(u - w, u + w, y - 0.34, y, 0, 0.07);
  rod([[-w, y - 0.04], [w, y - 0.04]], 0.12, 0.14); for (let i = 0, n = Math.round(w * 2 / 0.11); i < n; i++) { const x = -w + (i + 0.5) * w * 2 / n; leaf([x + 0.09, y - 0.27], [x - 0.09, y - 0.08], 0.1, 0.09, 0.06); } rod([[-w, y - 0.31], [w, y - 0.31]], 0.09, 0.07);
  cone(0, top + 1.14, 0.55, 0.12); rod([[0, top + 0.85], [0, top + 1.1]], 0.12, 0.11);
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
