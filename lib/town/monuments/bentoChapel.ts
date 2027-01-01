import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import type { P } from '../city.ts';
import type { GroundCut } from '../groundCut.ts';
import { facade, v3 } from './modernParts.ts';

// The chapel of São Bento in the wood of the Botanical Garden: the monks' cool house over a spring, 17th century, later a place of prayer.
// Place, heights and dome: the laser survey of 2024 (nine points of the dome lie on one sphere within 4 cm; dossiers/jardim-botanico.md, 15).
// Looks: the garden's own photograph (uc.pt, garden areas, arboretum). It stands in a cutting between three walls, with a flight of steps on
// each side up to a ledge behind it. The camera of the photograph, solved from thirteen points of the house (off by 8 cm), gives the walls: the
// back one level, 4.6 m over the court, the left one falling to 2.4 m at 5.2 m before the front and going on. The right-hand wall, hardly seen,
// is taken to be like the left one; the back of the house is not seen.

const UP = v3(0, 1, 0);
/** Metres from the middle of its front, z towards the court; heights over the court. */
export const BENTO = {
  at: [231.4, 372.6] as P, turn: 310.4, floor: 51.6, half: 2.35, deep: 4.7, cornice: 2.8, dome: 2.3, ledge: 1.3,
  /** the cutting: half its width, its back wall, the end of its side walls, the end of its court */
  pit: 4.3, back: -5.9, mouth: 6.4, court: 10, thick: 0.4, bank: 1.3, high: 4.6, low: 2.15,
} as const;
const { half: H, deep: D, cornice: C, dome: R, ledge: L, pit: W, back: B, mouth: M, court: Q, thick: T, bank: E, high: HI, low: LO } = BENTO;
const a = BENTO.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a);
const world = (x: number, z: number): P => [BENTO.at[0] + oz * x + ox * z, BENTO.at[1] - ox * x + oz * z];
const O = W + T + E, A = B - T - E, cut = (x: number, z0: number, z1: number): GroundCut => ({ from: 1650, to: 9999, above: -1e4, ring: [world(-x, z0), world(x, z0), world(x, z1), world(-x, z1)] });
/** The land is left out inside its walls and on the bank behind them, and over its court. */
export const bentoCuts: GroundCut[] = [cut(O - 0.25, A + 0.25, M), cut(W, M, Q)];

export const bentoChapel: Builder = (kit, _it, ground, detail, year) => {
  const flat = (matter: string, x0: number, z0: number, x1: number, z1: number, near: number, far = near) => { kit.material = matter; kit.quad(v3(x0, far, z0), v3(x1, far, z0), v3(x1, near, z1), v3(x0, near, z1), UP); };
  // the court, level before the house, then up to the land
  flat('earth', -W, 0, W, M, 0);
  { // past the walls its sides and its end rise to the land
    const xs = detail === 2 ? [-W, W] : [-W, -W + 1.4, 0, W - 1.4, W], zs = [M, 8, Q], y = (x: number, z: number) => Math.abs(x) < W && z < Q ? 0 : Math.min(1.8, Math.max(-0.6, ground(x, z) + 0.02));
    kit.material = 'earth'; for (const s of [-1, 1]) if (xs.length > 2 && y(s * W, M) > 0) kit.tri(v3(s * (W - 1.4), 0, M), v3(s * W, 0, M), v3(s * W, y(s * W, M), M), v3(0, 0, -1));
    for (let i = 1; i < xs.length; i++) for (let k = 1; k < zs.length; k++) { const p = (x: number, z: number) => v3(x, y(x, z), z); kit.quad(p(xs[i - 1], zs[k - 1]), p(xs[i], zs[k - 1]), p(xs[i], zs[k]), p(xs[i - 1], zs[k]), UP); }
  }
  // the walls of the cutting: the back one level, the side ones falling towards the court
  const top = (_x: number, z: number) => HI - (HI - LO) * Math.max(0, z - B) / (M - B);
  const wall = (p: P, q: P, nx: number, nz: number) => {
    const n = detail === 2 ? 1 : detail ? 2 : 5;
    for (let i = 0; i < n; i++) {
      const at = (t: number): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], [e, f] = [at(i / n), at((i + 1) / n)], out = ([x, z]: P): P => [x - nx * T, z - nz * T], [g, k] = [out(e), out(f)], [y, w] = [top(...g), top(...k)];
      kit.material = 'limeSmoke'; kit.quad(v3(e[0], -0.5, e[1]), v3(f[0], -0.5, f[1]), v3(f[0], w, f[1]), v3(e[0], y, e[1]), v3(nx, 0, nz)); kit.quad(v3(g[0], -0.5, g[1]), v3(k[0], -0.5, k[1]), v3(k[0], w, k[1]), v3(g[0], y, g[1]), v3(-nx, 0, -nz));
      kit.material = 'stoneOld'; kit.quad(v3(e[0], y, e[1]), v3(f[0], w, f[1]), v3(k[0], w, k[1]), v3(g[0], y, g[1]), UP);
    }
  };
  wall([-W - T, B], [W + T, B], 0, 1);
  for (const s of [-1, 1]) {
    wall([s * W, B - T], [s * W, M], -s, 0);
    kit.material = 'limeSmoke'; kit.quad(v3(s * W, -0.5, M), v3(s * (W + T), -0.5, M), v3(s * (W + T), top(s * (W + T), M), M), v3(s * W, top(s * (W + T), M), M), v3(0, 0, 1));
  }
  { // the bank from the tops of the walls to the hillside, and its two ends beside the court
    const n = detail === 2 ? 1 : detail ? 2 : 4, land = (x: number, z: number) => ground(x, z) + 0.02, bank = (p: P, q: P, g: P, k: P, out: P) => {
      for (let i = 0; i < n; i++) { const on = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], [e, f, c, d] = [on(p, q, i / n), on(p, q, (i + 1) / n), on(g, k, (i + 1) / n), on(g, k, i / n)];
        kit.quad(v3(e[0], top(...e) - 0.06, e[1]), v3(f[0], top(...f) - 0.06, f[1]), v3(c[0], land(...c), c[1]), v3(d[0], land(...d), d[1]), UP);
        kit.quad(v3(d[0], -0.5, d[1]), v3(c[0], -0.5, c[1]), v3(c[0], land(...c), c[1]), v3(d[0], land(...d), d[1]), v3(out[0], 0, out[1])); } // (its outer edge, in the hillside, down to the court)
    };
    kit.material = 'earth'; bank([-W - T, B - T], [W + T, B - T], [-O, A], [O, A], [0, -1]);
    for (const s of [-1, 1]) { bank([s * (W + T), B - T], [s * (W + T), M], [s * O, A], [s * O, M], [s, 0]); kit.quad(v3(s * (W + T), -0.5, M), v3(s * O, -0.5, M), v3(s * O, land(s * O, M), M), v3(s * (W + T), LO - 0.06, M), v3(0, 0, 1)); }
  }
  // steps on both sides to the ledge behind
  const n = [8, 4, 1][detail], end = -3.1, x0 = H + 0.25;
  for (const s of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      const [z, y] = [end * i / n, L * (i + 1) / n], back = end * (i + 1) / n; flat('stoneOld', s * x0, back, s * W, z, y);
      kit.quad(v3(s * x0, y - L / n, z), v3(s * W, y - L / n, z), v3(s * W, y, z), v3(s * x0, y, z), v3(0, 0, 1));
    }
    flat('stoneOld', s * x0, B, s * W, end, L);
    // a low wall between the steps and the house
    kit.material = 'limeSmoke'; kit.quad(v3(s * H, 0, 0), v3(s * x0, 0, 0), v3(s * x0, L, 0), v3(s * H, L, 0), v3(0, 0, 1)); kit.quad(v3(s * x0, 0, 0), v3(s * x0, 0, -D), v3(s * x0, L + 0.5, -D), v3(s * x0, L, 0), v3(s, 0, 0));
    kit.material = 'stoneOld'; kit.quad(v3(s * H, L, 0), v3(s * x0, L, 0), v3(s * x0, L + 0.5, -D), v3(s * H, L + 0.5, -D), UP); kit.quad(v3(s * H, L, -D), v3(s * x0, L, -D), v3(s * x0, L + 0.5, -D), v3(s * H, L + 0.5, -D), v3(0, 0, -1));
  }
  flat('stoneOld', -x0, B, x0, -D, L);
  // the house: yellow between pale red corners, a stone foot and cornice, one door with a grille
  kit.material = 'ochre'; kit.box(0, -D / 2, -0.3, C - 0.2, H, D / 2, [false, false]);
  const f = facade(kit, 0, 0, 0, 1);
  kit.material = 'stone'; kit.box(0, -D / 2, C - 0.2, C, H + 0.14, D / 2 + 0.14, [true, true]);
  if (detail < 2) {
    kit.material = 'stoneOld'; for (const s of [-1, 1]) f.block(s * 1.47 - 0.9, s * 1.47 + 0.88, 0, 0.32, 0, 0.05);
    kit.material = 'rose'; for (const s of [-1, 1]) f.block(s * (H - 0.14) - 0.14, s * (H - 0.14) + 0.14, 0.32, C - 0.42, 0, 0.05); f.block(-H, H, C - 0.42, C - 0.2, 0, 0.05);
    kit.material = 'stone'; for (const s of [-1, 1]) f.block(s * 0.47 - 0.08, s * 0.47 + 0.08, 0, 2.02, 0, 0.07); f.block(-0.55, 0.55, 2.02, 2.18, 0, 0.07);
  }
  kit.material = 'dark'; f.panel(-0.39, 0.39, 0, 2.02, 0.02);
  if (!detail) { kit.material = 'iron'; for (let i = 0; i < 6; i++) f.block(-0.35 + i * 0.14 - 0.01, -0.35 + i * 0.14 + 0.01, 0, 2.02, 0.03, 0.05); f.block(-0.39, 0.39, 1, 1.03, 0.03, 0.05); }
  // the dome is green with moss on the photograph; how it looked before is not known
  const rows = [6, 4, 3][detail]; kit.material = year >= 1934 ? 'hedge' : 'lichen';
  turned(kit, 0, -D / 2, Array.from({ length: rows + 1 }, (_, i): [number, number] => [R * Math.cos(i / rows * Math.PI / 2), C + R * Math.sin(i / rows * Math.PI / 2)]), [20, 12, 8][detail]);
  if (detail < 2) for (const s of [-1, 1]) { const [x, z] = [s * (H - 0.12), -0.12]; kit.material = 'stone'; kit.box(x, z, C, C + 0.16, 0.14, 0.14, [false, true]); turned(kit, x, z, [[0.13, C + 0.16], [0.02, C + 0.8]], 4); }
};
export const BENTO_CHAPEL_KINDS = { bentoChapel };
