import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { facade, footOf, shaped, v3, type Detail, type Facade, type MeshKit } from './modernParts.ts';
import { band, crest, dice, DIAG, field, lantern, mirror, scrollDrum, spray, SQUARE, statue, type Line } from './sereiaParts.ts';

/**
 * The gate of the Sereia garden: three arches of tufa and pebbles between two painted turrets; Faith over the middle, Charity and Hope over the sides.
 *   KNOWN: the arches, to about 5 cm: the Conway card of about 1935-60 through a camera solved together with a photograph of 2011. The turrets: LiDAR of 2024 and
 *   the photograph of 2011, whose roofs are of plain, cream and green tiles. Who the figures are: M. Nunes, Estátuas de Coimbra, 2005, pp. 47-63.
 *   GUESSED: the thickness of the arches, 0.72 m; the faces of the turrets towards the sides and the garden. See dossiers/sereia-sculpture.md.
 * z = 0 is the front of the turrets; y = 0 lies 66.5 m over the sea.
 */
const F = -2.06, FRONT = -2.7 + F, THICK = 0.72, BACK = FRONT - THICK, INSIDE = -0.25, SQUARE_LEVEL = -0.42;
const TURRET = { u: 6.98, z: -0.9 + F, half: 2.94 };
const MAIN = { u: 0, half: 1.58, spring: 3.46, rise: 1.62 }, SIDE = { u: 3.1, half: 0.72, spring: 3.46, rise: 0.75 }, SPRUNG = 5.2, NECK = 3.13;
/** The top of the arches from the axis outwards, without the heads that stand on it. */
const TOP: Line = [[0, SPRUNG], [1.58, SPRUNG], [1.64, 5.12], [1.75, 4.98], [1.98, 4.83], [2.26, 4.77], [2.48, 4.8], [2.64, 4.98], [2.69, SPRUNG], [3.57, SPRUNG], [3.62, 4.98], [3.78, 4.82], [4.2, 4.76]];
const on = (line: Line, u: number) => { for (let i = 1; i < line.length; i++) if (u <= line[i][0] + 1e-9) { const [a, b] = [line[i - 1], line[i]]; return a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0]); } return line[line.length - 1][1]; };

/** The arches as one wall of pebbles, seen from both sides and from under. */
function arches(kit: MeshKit, foot: number, detail: Detail) {
  const m = [14, 7, 3][detail], under = (o: typeof MAIN) => (u: number) => o.spring + o.rise * Math.sqrt(Math.max(0, 1 - ((u - o.u) / o.half) ** 2)), flat = () => foot;
  const cuts = (o: typeof MAIN, from: number, to: number) => Array.from({ length: 2 * m + 1 }, (_, i) => o.u - Math.cos(i / (2 * m) * Math.PI) * o.half).filter((u) => u > from - 1e-6 && u < to + 1e-6);
  const spans = [{ from: 0, to: 1.58, low: under(MAIN), cuts: cuts(MAIN, 0, 1.58), arch: true }, { from: 1.58, to: 2.38, low: flat, cuts: [] as number[], arch: false }, { from: 2.38, to: 3.82, low: under(SIDE), cuts: cuts(SIDE, 2.38, 3.82), arch: true }, { from: 3.82, to: 4.2, low: flat, cuts: [] as number[], arch: false }];
  kit.material = 'rough';
  for (const s of [-1, 1]) {
    for (const { from, to, low, cuts: own, arch } of spans) {
      const us = [...new Set([from, to, ...own, ...TOP.map((p) => p[0]).filter((u) => u > from && u < to)].map((u) => +u.toFixed(4)))].sort((a, b) => a - b);
      for (let i = 1; i < us.length; i++) {
        const [a, b] = [us[i - 1], us[i]], [la, lb, ta, tb] = [low(a), low(b), on(TOP, a), on(TOP, b)], p = (u: number, y: number, z: number) => v3(s * u, y, z);
        for (const [z, out] of [[FRONT, 1], [BACK, -1]] as const) kit.quad(p(a, la, z), p(b, lb, z), p(b, tb, z), p(a, ta, z), v3(0, 0, out));
        const head = b <= 1.5801 || a >= 2.6899 && b <= 3.5701; if (!head) kit.quad(p(a, ta, FRONT), p(b, tb, FRONT), p(b, tb, BACK), p(a, ta, BACK), v3(s * (ta - tb), b - a, 0));
        if (arch) kit.quad(p(a, la, FRONT), p(b, lb, FRONT), p(b, lb, BACK), p(a, la, BACK), v3(s * (lb - la), a - b, 0));
      }
    }
    for (const [u, side] of [[1.58, -1], [2.38, 1], [3.82, -1]] as const) kit.quad(v3(s * u, foot, FRONT), v3(s * u, 3.46, FRONT), v3(s * u, 3.46, BACK), v3(s * u, foot, BACK), v3(s * side, 0, 0));
  }
}

/** Capitals and feet go round the piers. */
function girdles(kit: MeshKit, foot: number) {
  const mid = (FRONT + BACK) / 2, deep = THICK / 2; kit.material = 'stone';
  for (const s of [-1, 1]) for (const [a, b] of [[1.58, 2.38], [3.82, 4.14]] as const) { const u = s * (a + b) / 2, h = (b - a) / 2; kit.box(u, mid, 3.29, 3.37, h + 0.04, deep + 0.05); kit.box(u, mid, 3.37, 3.47, h + 0.09, deep + 0.1); kit.box(u, mid, foot, 0.16, h + 0.035, deep + 0.04, [false, true]); }
}

/** A moulding laid over a curve of a head, in front and behind. */
function hood(kit: MeshKit, line: readonly (readonly [number, number, number])[], out: number) {
  const pts = [...line.slice(1).map(([u, a, b]) => [-u, a, b] as const).reverse(), ...line];
  for (let i = 1; i < pts.length; i++) {
    const [p, q] = [pts[i - 1], pts[i]], at = (c: readonly number[], k: number, z: number) => v3(c[0], c[k], z), z0 = BACK - out, z1 = FRONT + out;
    kit.quad(at(p, 1, z1), at(q, 1, z1), at(q, 2, z1), at(p, 2, z1), v3(0, 0, 1)); kit.quad(at(p, 1, z0), at(q, 1, z0), at(q, 2, z0), at(p, 2, z0), v3(0, 0, -1));
    kit.quad(at(p, 2, z1), at(q, 2, z1), at(q, 2, z0), at(p, 2, z0), v3(p[2] - q[2], q[0] - p[0], 0)); kit.quad(at(p, 1, z1), at(q, 1, z1), at(q, 1, z0), at(p, 1, z0), v3(q[1] - p[1], p[0] - q[0], 0));
  }
  for (const e of [pts[0], pts[pts.length - 1]]) kit.quad(v3(e[0], e[1], BACK - out), v3(e[0], e[1], FRONT + out), v3(e[0], e[2], FRONT + out), v3(e[0], e[2], BACK - out), v3(Math.sign(e[0]), 0, 0));
}

/** The plaster and the tufa laid on one face of the arches. */
function dress(f: Facade, detail: Detail, rnd: () => number) {
  const { kit } = f;
  kit.material = 'white';
  for (const s of [-1, 1]) {
    const at = (pts: Line) => s < 0 ? mirror(pts) : pts;
    field(f, at([[1.3, SPRUNG], [1.28, 5.02], [1.36, 4.86], [1.84, 4.72], [1.98, 4.83], [1.75, 4.98], [1.64, 5.12], [1.58, SPRUNG]]), 0.03);
    band(f, ([[1.3, 4.89, 0.075], [1.12, 5.03, 0.075], [0.9, 5.14, 0.075], [0.64, 5.24, 0.075], [0.36, 5.3, 0.075]] as const).map(([u, y, w]) => [s * u, y, w] as const), 0, 0.05);
    for (const k of [-1, 1]) {
      const w = (u: number) => s * (NECK + k * u);
      band(f, [[w(0.16), 5.34, 0.075], [w(0.3), 5.16, 0.08], [w(0.38), 4.97, 0.08], [w(0.5), 4.84, 0.07], [w(0.64), 4.72, 0.06]], 0, 0.05);
      band(f, [[w(0.22), 4.43, 0.06], [w(0.42), 4.34, 0.06]], 0, 0.04);
    }
    band(f, [[s * 1.72, 4.38, 0.08], [s * 1.87, 3.85, 0.08]], 0, 0.04); band(f, [[s * 2.15, 3.97, 0.06], [s * 2.09, 3.78, 0.06]], 0, 0.04);
  }
  for (const s of [-1, 1]) for (const [y0, y1] of [[0.37, 1.39], [2, 2.92]] as const) f.panel(s * 1.955 - 0.115, s * 1.955 + 0.115, y0, y1, 0.025);
  if (detail) return;
  kit.material = 'rough';
  spray(f, 0, 5.2, 0.02, 7, [195, 345], 0.34, 0.075, rnd); spray(f, 0, 5.16, 0.02, 6, [20, 160], 0.28, 0.075, rnd);
  for (const s of [-1, 1]) {
    const a = (p: readonly [number, number]): readonly [number, number] => s > 0 ? p : [180 - p[1], 180 - p[0]];
    // the shoulder where the great arch springs: long tongues up and out, like leaves laid on one another
    spray(f, s * 1.3, 4.52, 0.02, 7, a([5, 75]), 0.62, 0.085, rnd); spray(f, s * 1.72, 4.66, 0.02, 6, a([-70, 60]), 0.4, 0.085, rnd); spray(f, s * 1.5, 4.66, 0.02, 5, a([95, 175]), 0.36, 0.08, rnd);
    spray(f, s * 2.16, 4.4, 0.02, 6, a([40, 170]), 0.4, 0.08, rnd); spray(f, s * 2.3, 4.5, 0.02, 6, a([-60, 60]), 0.34, 0.075, rnd); spray(f, s * 2, 3.72, 0.02, 5, a([30, 150]), 0.26, 0.07, rnd);
    spray(f, s * NECK, 4.3, 0.02, 7, a([15, 165]), 0.34, 0.07, rnd); spray(f, s * 3.74, 4.44, 0.02, 6, a([50, 170]), 0.44, 0.075, rnd);
    spray(f, s * 1.96, 3.34, 0.02, 7, a([195, 345]), 0.4, 0.075, rnd);
    spray(f, s * 1.96, 1.76, 0.02, 7, a([195, 345]), 0.38, 0.075, rnd); spray(f, s * 1.96, 1.66, 0.02, 6, a([15, 165]), 0.36, 0.075, rnd);
  }
}

const TILES = ['tilePale', 'tilePale', 'tileCream', 'tileGreen', 'tilePale', 'tileGreen', 'tileCream', 'tilePale', 'tileGreen', 'tilePale'];
/** A square roof by its slope [half, height], laid in plain, cream and green tiles; courses `cell` long, `wide` across. */
function tiled(kit: MeshKit, x: number, z: number, slope: Line, wide: number, cell: number, seed: number) {
  const along = slope.reduce<number[]>((s, p, i) => [...s, i ? s[i - 1] + Math.hypot(p[0] - slope[i - 1][0], p[1] - slope[i - 1][1]) : 0], []), all = along[along.length - 1], rows = Math.max(1, Math.round(all / cell));
  const at = (t: number) => { let i = 1; while (i < along.length - 1 && along[i] < t) i++; const k = (t - along[i - 1]) / (along[i] - along[i - 1]); return slope[0].map((_, j) => slope[i - 1][j] + (slope[i][j] - slope[i - 1][j]) * k) as [number, number]; };
  for (let side = 0; side < 4; side++) {
    const nx = [0, 1, 0, -1][side], nz = [1, 0, -1, 0][side], p = (u: number, r: number, y: number) => v3(x + nz * u + nx * r, y, z - nx * u + nz * r), n = Math.ceil(slope[0][0] / wide);
    for (let j = 0; j < rows; j++) {
      const [r0, y0] = at(all * j / rows), [r1, y1] = at(all * (j + 1) / rows), out = p(0, y1 - y0, r0 - r1 + 0.001).sub(p(0, 0, 0));
      for (let c = -n; c < n; c++) {
        const roll = dice(seed * 97 + side * 31 + (c + 40) * 7)(), pick = dice(seed * 13 + side * 101 + (c + 40) * 17 + Math.floor((j + roll * 3) / 2.4) * 53)();
        let ring: [number, number][] = [[c * wide, 0], [(c + 1) * wide, 0], [(c + 1) * wide, 1], [c * wide, 1]];
        for (const s of [-1, 1]) { const over = ([u, t]: [number, number]) => s * u - (r0 + (r1 - r0) * t), next: [number, number][] = []; ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], [oa, ob] = [over(a), over(b)]; if (oa <= 0) next.push(a); if (oa * ob < 0) { const k = oa / (oa - ob); next.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); } }); ring = next; }
        if (ring.length < 3) continue;
        kit.material = TILES[Math.floor(pick * TILES.length)]; kit.fan(ring.map(([u, t]) => p(u, r0 + (r1 - r0) * t, y0 + (y1 - y0) * t)), out);
      }
    }
  }
}
const LOWER: Line = [[3.44, 6.6], [3, 6.8], [2.6, 6.98], [2.2, 7.25], [2, 7.48], [1.8, 7.78], [1.6, 8.12], [1.48, 8.5], [1.36, 9.18]], UPPER: Line = [[1.8, 9.4], [1.55, 9.52], [1.2, 9.74], [1, 9.96], [0.8, 10.35], [0.6, 11], [0.38, 11.68], [0.13, 12.36]];

/** The painted front of a turret: a sash window under a curled hood, a knot of pink bands over it, strips of pink and cream. */
function painted(f: Facade, window: boolean, detail: Detail) {
  const { kit } = f, H = TURRET.half;
  kit.material = 'limeRosa';
  for (const s of [-1, 1]) {
    const strip = (a: number, b: number, y0: number, y1: number) => f.panel(Math.min(s * a, s * b), Math.max(s * a, s * b), y0, y1, 0.012);
    strip(2.42, 2.64, 1.76, 5); strip(2.44, 2.64, 0.05, 1.45); strip(1.1, 1.34, 1.7, 3.6); strip(1.1, 1.32, 0.3, 1.5);
  }
  band(f, [[-H + 0.24, 5.66, 0.1], [-0.6, 5.68, 0.1], [0, 5.6, 0.1], [0.6, 5.68, 0.1], [H - 0.24, 5.66, 0.1]], 0.012, 0.012);
  const n = detail ? 8 : 16; band(f, Array.from({ length: n + 1 }, (_, i) => [Math.cos(i / n * Math.PI * 2) * 0.24, 4.68 + Math.sin(i / n * Math.PI * 2) * 0.24, 0.07] as const), 0.016, 0.016);
  for (const s of [-1, 1]) band(f, ([[0.16, 4.9], [0.32, 5.14], [0.52, 5.24], [0.92, 5.24], [1.04, 5.04], [1.2, 4.96], [1.22, 4.62], [1, 4.46], [0.84, 4.22], [0.72, 3.9], [0.4, 4.12], [0.16, 4.44]] as const).map(([u, y]) => [s * u, y, 0.085] as const), 0.014, 0.014);
  kit.material = 'limeButter'; for (const s of [-1, 1]) { f.panel(s * 1.92 - 0.155, s * 1.92 + 0.155, 2.05, 4.93, 0.012); f.panel(s * 1.92 - 0.2, s * 1.92 + 0.2, 0, 1.12, 0.012); }
  kit.material = 'limeTan'; for (const s of [-1, 1]) band(f, [[s * 1.56, -0.3, 0.035], [s * 1.6, 1.3, 0.035], [s * 1.5, 1.5, 0.035], [s * 1.56, 1.75, 0.035], [s * 1.56, 5.2, 0.035], [s * 1.48, 5.5, 0.035]], 0.014, 0.014);
  if (!window) return;
  const W = 0.71, y0 = 0.62, y1 = 2.86;
  kit.material = 'limeSand'; shaped(f, 0, [[0.95, 2.88], [0.97, 3.02], [0.86, 3.14], [0.72, 3.3], [0.76, 3.5], [0.42, 3.64], [0.16, 3.8], [0, 3.96]], 0, 0.07);
  for (const s of [-1, 1]) { f.block(s * 0.83 - 0.12, s * 0.83 + 0.12, 0.5, 2.9, 0, 0.05); band(f, [[s * 0.78, 3.44, 0.04], [s * 0.42, 3.62, 0.045], [s * 0.16, 3.78, 0.045], [0, 3.94, 0.045]], 0.07, 0.13); }
  f.block(-0.95, 0.95, 0.5, 0.62, 0, 0.09);
  kit.material = 'doorGreen'; f.panel(-W, W, y0, y1, 0.02); field(f, [[-W, y1], [W, y1], [0.5, 2.94], [0, 2.99], [-0.5, 2.94]], 0.075);
  kit.material = 'glass'; f.panel(-W + 0.07, W - 0.07, y0 + 0.05, 2.7, 0.03);
  if (detail) return;
  kit.material = 'ironWhite'; const g = W - 0.07;
  for (let i = 0; i <= 5; i++) { const u = -g + i * 2 * g / 5; f.panel(u - 0.016, u + 0.016, y0 + 0.05, 2.7, 0.045); }
  for (let i = 0; i <= 8; i++) { const y = y0 + 0.05 + i * (2.7 - y0 - 0.05) / 8, w = i === 4 ? 0.035 : 0.016; f.panel(-g, g, y - w, y + w, 0.05); }
}

/** One turret of two roofs; `s`: on which side of the arches. */
function turret(kit: MeshKit, s: number, foot: number, detail: Detail, year: number) {
  const { half: H, z } = TURRET, x = s * TURRET.u, T = detail === 2, over: [number, number][] = T ? [[H, 6.1], [3.4, 6.58]] : [[H, 6.16], [H + 0.07, 6.2], [H + 0.1, 6.28], [H + 0.22, 6.4], [H + 0.3, 6.44], [H + 0.3, 6.5], [3.44, 6.53], [3.44, 6.6]];
  for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]] as const) {
    const f = facade(kit, x + nx * H, z + nz * H, nx, nz); kit.material = 'white'; f.panel(-H, H, foot, 6.2, 0);
    if (T) continue;
    kit.material = 'limeSand'; f.block(-H - 0.04, H + 0.04, foot, 0.02 + INSIDE, 0, 0.04);
    painted(f, nz === 1 || nx === s, detail);
    // guessed: the way in from the garden
    if (nz === -1) { kit.material = 'limeSand'; f.surround({ u: 0, half: 0.55, y0: INSIDE, spring: 2, rise: 0 }, 0.16, 0.06, 1); kit.material = 'doorGreen'; f.panel(-0.55, 0.55, INSIDE, 2, 0.025); }
  }
  kit.material = 'stoneOld'; turned(kit, x, z, over.map(([r, y]) => [r * SQUARE, y]), 4, DIAG, 'open');
  if (T) { kit.material = 'tileLimed'; turned(kit, x, z, [[3.44 * SQUARE, 6.58], [2.2 * SQUARE, 7.25], [1.36 * SQUARE, 9.18]], 4, DIAG, 'open'); turned(kit, x, z, [[1.36 * SQUARE, 9.1], [1.8 * SQUARE, 9.4], [1 * SQUARE, 9.96], [0, 12.6]], 4, DIAG, 'open'); return; }
  const [wide, cell] = detail ? [0.86, 1] : [0.215, 0.34];
  tiled(kit, x, z, LOWER, wide, cell, 3 + s); tiled(kit, x, z, UPPER, wide, cell, 9 + s);
  kit.material = 'timber'; turned(kit, x, z, [[1.36 * SQUARE, 9.18], [1.5 * SQUARE, 9.22], [1.5 * SQUARE, 9.3], [1.8 * SQUARE, 9.34], [1.8 * SQUARE, 9.4]], 4, DIAG, 'open');
  if (!detail) { kit.material = 'tileCream'; for (const line of [LOWER, UPPER]) for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) for (let i = 1; i < line.length; i++) { const p = ([r, y]: readonly [number, number]) => v3(x + a * r, y + 0.03, z + b * r); kit.beam(p(line[i - 1]), p(line[i]), 0.17, 0.12, v3(a, 2, b), [i === 1, i === line.length - 1]); } }
  kit.material = 'stoneOld'; turned(kit, x, z, [[0.2, 12.28], [0.24, 12.34], [0.12, 12.42], [0.1, 12.46], [0.19, 12.56], [0.19, 12.64], [0.08, 12.76], [0, 12.84]], detail ? 5 : 8);
  // the lamps on their curled arms, known from the card of the nineteen-thirties on
  if (!detail && year >= 1930) { const w = x - s * H, at = (o: number, y: number) => v3(w - s * o, y, -0.8); kit.material = 'iron'; const arm: [number, number][] = [[0, 3.3], [0.16, 3.42], [0.38, 3.42], [0.56, 3.3], [0.62, 3.12]]; for (let i = 1; i < arm.length; i++) kit.beam(at(...arm[i - 1]), at(...arm[i]), 0.05, 0.05, v3(0, 0, 1)); kit.beam(at(0, 2.5), at(0.4, 3.38), 0.035, 0.035, v3(0, 0, 1)); kit.beam(at(0.02, 2.4), at(0.02, 3.45), 0.07, 0.04, v3(s, 0, 0), [true, true]); lantern(kit, w - s * 0.62, 3.12, -0.8, 0.74); }
}

/** sereiaGate; nothing in `look`. */
export const sereiaGate: Builder = (kit, _it, ground, detail, year) => {
  const near = detail === 0, T = detail === 2, foot = Math.min(footOf(ground, [-10, -6, 10, 0.5]), INSIDE - 0.4), rnd = dice(5);
  for (const s of [-1, 1]) turret(kit, s, foot, detail, year);
  arches(kit, foot, detail); if (!T) girdles(kit, INSIDE - 0.2);
  // the heads of the arches: a broad one under a round cornice, two narrow ones with ledges
  const mid = (FRONT + BACK) / 2, f = facade(kit, 0, mid, 0, 1), deep = THICK / 2;
  kit.material = 'white'; shaped(f, 0, [[1.58, SPRUNG], [1.57, 5.5], [1.62, 5.72], [1.69, 5.93], [1.3, 6.15], [0.9, 6.31], [0.45, 6.42], [0.02, 6.45]], -deep, deep, true);
  for (const s of [-1, 1]) shaped(f, s * NECK, [[0.44, SPRUNG], [0.45, 5.3], [0.49, 5.4]], -deep, deep, true);
  kit.material = 'stone';
  const round = (end: number, low: number, high: number) => Array.from({ length: m + 1 }, (_, i) => { const u = end * i / m, y = -0.177 * u * u; return [u, low + y, high + y] as const; }), m = [9, 4, 2][detail];
  hood(kit, round(1.78, 6.42, 6.52), 0.09); hood(kit, round(1.93, 6.5, 6.64), 0.2);
  for (const s of [-1, 1]) {
    kit.material = 'stone';
    kit.box(s * NECK, mid, 5.38, 5.45, 0.52, deep + 0.07); kit.box(s * NECK, mid, 5.45, 5.55, 0.57, deep + 0.14);
    turned(kit, s * NECK, mid, T ? [[0.4, 5.5], [0.36, 6.14]] : [[0.66, 5.54], [0.52, 5.6], [0.42, 5.68], [0.37, 5.78], [0.36, 6.04], [0.42, 6.06], [0.42, 6.14]], 4, DIAG);
    statue(kit, s < 0 ? 'charity' : 'hope', s * NECK, 6.18, mid + 0.02, 0.99, detail);
  }
  kit.material = 'stone'; turned(kit, 0, mid, T ? [[0.5, 6.6], [0.34, 7.31]] : [[0.78, 6.6], [0.62, 6.72], [0.46, 6.9], [0.38, 7.06], [0.36, 7.22], [0.4, 7.25], [0.4, 7.31]], 4, DIAG);
  statue(kit, 'faith', 0, 7.35, mid + 0.02, 0.99, detail);
  if (!T) for (const nz of [1, -1]) {
    const g = facade(kit, 0, nz > 0 ? FRONT : BACK, 0, nz);
    dress(g, detail, rnd);
    kit.material = 'rough'; for (const s of [-1, 1]) field(g, s < 0 ? mirror(PANEL) : PANEL, 0.03);
    kit.material = 'limeCream'; g.block(-0.87, 0.87, 5.45, 5.92, 0, 0.05);
    if (near) {
      // three lines of cut letters, too small to read from the square
      kit.material = 'limeSmoke'; for (const [y, w] of [[5.81, 0.68], [5.69, 0.72], [5.57, 0.66]] as const) for (let u = -w; u < w - 0.03;) { const l = 0.05 + rnd() * 0.16; g.panel(u, Math.min(w, u + l), y - 0.028, y + 0.028, 0.055); u += l + 0.035; }
      for (const s of [-1, 1]) { kit.material = 'limeCream'; band(g, [[s * NECK - 0.2, 5.3, 0.04], [s * NECK, 5.22, 0.05], [s * NECK + 0.2, 5.3, 0.04]], 0, 0.05); }
    }
  }
  if (!T) {
    kit.material = 'rough'; const step = near ? 0.13 : 0.4, w = near ? 0.1 : 0.2;
    crest(f, [[0.4, 6.66, 0.5], [0.6, 6.62, 0.62], [1, 6.54, 0.56], [1.45, 6.34, 0.5]], 0.12, step, w, rnd); crest(f, [[-1.45, 6.34, 0.5], [-1, 6.54, 0.56], [-0.6, 6.62, 0.62], [-0.4, 6.66, 0.5]], 0.12, step, w, rnd);
    if (near) { crest(f, [[0.45, 6.66, 0.45], [1.4, 6.36, 0.4]], -0.14, step, w, rnd); crest(f, [[-1.4, 6.36, 0.4], [-0.45, 6.66, 0.45]], -0.14, step, w, rnd); for (const s of [-1, 1]) for (const d of [0.16, -0.16]) { crest(f, [[s * NECK + 0.3, 5.56, 0.44], [s * NECK + 0.54, 5.56, 0.34]], d, 0.09, 0.07, rnd, 0.5); crest(f, [[s * NECK - 0.54, 5.56, 0.34], [s * NECK - 0.3, 5.56, 0.44]], d, 0.09, 0.07, rnd, 0.5); } }
    if (near && year >= 1930) lantern(kit, 0, 3.72, mid, 0.78, 1.3);
  }
  // the floor under the arches and what leads up to it: thirteen steps until the square before the gate was filled up, one since
  const drop = INSIDE - ground(0, 1), edge = -1.9 + F, old = year < 1885 && drop > 0.9;
  kit.material = 'paving'; f.block(-4.1, 4.1, foot - 0.3, INSIDE, BACK - 1 - mid, edge - mid); const back = facade(kit, 0, BACK - 1, 0, -1); back.panel(-4.1, 4.1, foot - 0.3, INSIDE, 0);
  const g = facade(kit, 0, 0, 0, 1);
  if (old) { kit.material = 'stone'; const n = T ? 3 : 13; for (let i = 0; i < n; i++) g.block(-4.1, 4.1, INSIDE - drop - 0.6, INSIDE - drop * (i + 1) / (n + 1), edge, edge + 4.5 * (i + 1) / n); return; }
  kit.material = 'stone'; g.block(-4.1, 4.1, foot - 0.3, INSIDE - 0.02, edge, edge + 0.36);
  kit.material = 'setts'; g.block(-4.1, 4.1, foot - 0.3, SQUARE_LEVEL, edge, 6.3 + F);
  if (T) return;
  kit.material = 'settsDark';
  const ring = (u: number, z0: number, z1: number, cut: number, w: number) => { const p: [number, number][] = [[-u + cut, z0], [u - cut, z0], [u, z0 + cut], [u, z1 - cut], [u - cut, z1], [-u + cut, z1], [-u, z1 - cut], [-u, z0 + cut]], m: [number, number] = [0, (z0 + z1) / 2]; p.forEach((a, i) => { const b = p[(i + 1) % 8], inn = ([x, z]: [number, number]): [number, number] => [x - Math.sign(x - m[0]) * w, z - Math.sign(z - m[1]) * w], at = ([x, z]: [number, number]) => v3(x, SQUARE_LEVEL + 0.012, z + F); kit.quad(at(a), at(b), at(inn(b)), at(inn(a)), v3(0, 1, 0)); }); };
  ring(1.75, 0.3, 2.5, 0.5, 0.2); ring(3.05, -0.7, 3.7, 0.8, 0.16); ring(3.85, -1.35, 5.3, 1, 0.12);
};
/** The field of tufa on the head, to the side of the tablet. */
const PANEL: Line = [[1.3, 5.7], [0.92, 5.88], [0.92, 5.42], [0.67, 5.4], [0.67, 5.34], [0.95, 5.25], [1.2, 5.14], [1.36, 5.2]];
