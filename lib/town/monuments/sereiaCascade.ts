import { jet } from '../flow.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { TILE_CELL, tilePictures } from './sereiaTiles.ts';
import { DEEP, frame, lump, pebbles, sheet, spline } from './sereiaFrame.ts';
import { court, level } from './sereiaCourt.ts';
import { facade, v3, type Detail, type Facade, type MeshKit } from './modernParts.ts';
import { band, boss, crest, dice, DIAG, mirror, skin, spike, spray, SQUARE, statue, urn, type Line } from './sereiaParts.ts';

/**
 * The cascade of the Sereia garden, the platform before it and the ball court: Our Lady of the Conception in an open oval over eight falls of tufa, two pictures of
 * tiles (Hagar in the desert, Elisha healing the water of Jericho) between the four Evangelists.
 *   KNOWN: every outline, to about 5 cm: two photographs of 2006 and 2011 through solved cameras; heights, platform and stairs: LiDAR of 2024. What was otherwise before: the
 *   plate of Paz dos Reis, 1905 (clipped green ledges, a green bank under the pictures, four urns on the low wall, no basin in front), a photograph of about 1960-70.
 *   GUESSED: the year of the eight-sided basin (not there about 1905, there in 2007). The frame is in sereiaFrame.ts, the ball court in sereiaCourt.ts.
 * z = 0 is the face of the frame; y = 0 is the platform, 67.67 m over the sea. See dossiers/sereia-sculpture.md.
 */
type Place = ReturnType<typeof v3>;
const PALE = 'carvedAncaPale', EDGE = 18.7, BACK = -DEEP - 0.25;
const PICTURE = { u: 5.25, y: 3.92, z: -3, in: [0.91, 1.37], out: [1.15, 1.58] } as const;
/** The outline of a picture's mass of pebbled plaster, right half from its own axis, from the foot up: the lower shoulder rolls into a scroll, the upper ones into lobes. */
const CARTOUCHE: Line = [[2.75, 1.6], [2.72, 2.2], [2.66, 2.62], [2.46, 2.74], [2.27, 2.9], [2.1, 3.05], [1.98, 3.2], [2.02, 3.33], [2.14, 3.42], [2.24, 3.53], [2.24, 3.66], [2.12, 3.76], [1.95, 3.78], [1.8, 3.82], [1.73, 3.95], [1.73, 4.45], [1.62, 4.8], [1.4, 5.05], [1.18, 5.22], [1.03, 5.38], [0.96, 5.52], [1.02, 5.63], [1.08, 5.75], [1.02, 5.88], [0.88, 5.97], [0.74, 6.05], [0.6, 6.16], [0.5, 6.3], [0.45, 6.44], [0.48, 6.56], [0.46, 6.68], [0.36, 6.8], [0.28, 6.95], [0.2, 7.1], [0.06, 7.2]];
/** The two flat bands of white plaster on it, right half: under the picture and over it. */
const UNDER: Line = [[0, 1.95], [0.38, 2.02], [0.7, 2.2], [1.06, 2.5], [1.36, 2.82], [1.55, 3.05], [1.66, 3.11], [1.76, 3.01], [1.93, 2.7], [2.2, 2.47], [2.5, 2.37]], OVER: Line = [[0, 6.28], [0.13, 6.265], [0.21, 6.17], [0.37, 5.99], [0.56, 5.8], [0.71, 5.68], [0.77, 5.5], [0.88, 5.28], [1.05, 5.08], [1.28, 4.88]];
const BLUES = ['limeIce', 'azulejoSky', 'limeSky', 'limeCobalt', 'cobalt'] as const;
const FALLS = [[0.8, 5.92, 0.18], [0.97, 5.23, 0.34], [1.13, 4.63, 0.48], [1.38, 3.97, 0.64], [1.52, 3.31, 0.84], [1.82, 2.55, 1.1], [2.34, 1.77, 1.45], [2.68, 1, 1.85]] as const;

const ellipse = (f: Facade, u: number, y: number, [ru, ry]: readonly [number, number], d: number, n: number) => Array.from({ length: n }, (_, i) => f.at(u + Math.cos(i / n * Math.PI * 2) * ru, y + Math.sin(i / n * Math.PI * 2) * ry, d));
/** A curtain of tufa or of what grows on it: it comes over the lip of a ledge and hangs, rounded, to a ragged end. */
function tongue(f: Facade, u: number, y0: number, y1: number, z: number, w: number, out: number, matter: readonly string[], rnd: () => number, far = false) {
  const rows: readonly (readonly [down: number, wide: number, forth: number])[] = far ? [[-0.1, 0.7, -0.9], [0.05, 0.95, 0.8], [0.6, 1, 1], [1, 0.4, 0.4]] : [[-0.06, 0.7, -1.1], [0, 0.92, 0.5], [0.16, 1, 0.9], [0.45, 1, 1], [0.75, 0.84, 0.9], [1, 0.4, 0.45]], n = far ? 3 : 4, lean = (rnd() - 0.5) * 0.3 * w;
  const net = rows.map(([t, k, o], r) => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n - 0.5) * Math.PI * 0.94, j = r ? 0.2 : 0.1; return f.at(u + lean * t + w * k * (Math.sin(a) + (rnd() - 0.5) * j), y0 + (y1 - y0) * (t + (i % 2 ? 0.09 : 0) * (r === rows.length - 1 ? 1 : 0.2)) + (rnd() - 0.5) * 0.03, z + out * (o < 0 ? o : o * (0.25 + 0.75 * Math.cos(a))) + (rnd() - 0.5) * out * 0.35); }));
  for (let r = 1; r < net.length; r++) for (let i = 1; i <= n; i++) { const way = v3((i - 0.5) / n - 0.5, r === 1 ? 1.5 : 0.1, 1); f.kit.material = matter[Math.floor(rnd() * matter.length)]; f.kit.tri(net[r - 1][i - 1], net[r - 1][i], net[r][i], way); f.kit.tri(net[r - 1][i - 1], net[r][i], net[r][i - 1], way); }
}
/**
 * The falls: eight ledges of tufa, no two alike, each leaning out to the next, so that from afar they are one slope that narrows upwards; curtains of bare stone,
 * of moss and of maidenhair hang over their lips. Till the last century's end clipped green rolls.
 */
function falls(kit: MeshKit, f: Facade, detail: Detail, year: number) {
  const near = detail === 0, T = detail === 2, clipped = year < 1990, rnd = dice(clipped ? 71 : 17), ph = Array.from({ length: 9 }, () => rnd() * 6.3);
  // slow swell of the surface, and the patches of what grows on it
  const swell = (u: number, y: number) => Math.sin(4.1 * u + ph[0]) * Math.sin(5.3 * y + ph[1]) + 0.7 * Math.sin(9.7 * u + ph[2] + 2 * y) * Math.sin(8.1 * y + ph[3]), patch = (u: number, y: number) => Math.sin(5.7 * u + ph[4] + 1.7 * y) * Math.sin(3.9 * y + ph[5]) + 0.8 * Math.sin(12.3 * u + ph[6]) * Math.sin(10.1 * y + ph[7]);
  /** How the lip of ledge k runs: up or down and forward or back from where it lies by the photograph. */
  const wave = (k: number, u: number) => (0.6 * Math.sin(3.3 * u + ph[k] * 3) + 0.5 * Math.sin(7.9 * u + ph[(k + 3) % 9] * 5)) * (clipped ? 0.25 : 1);
  FALLS.forEach(([w, top, z], k) => {
    const next = FALLS[k + 1], low = next ? next[1] : 0, h = top - low, back = (u: number) => Math.min(z - 0.3, sheet(u, top) - 0.05), go = next ? next[2] - z : 0.2;
    if (T) { kit.material = 'hedge'; f.block(-w, w, low - 0.1, top, -0.1, z); return; }
    const rows: readonly (readonly [number, number])[] = clipped ? [[top - 0.03, -9], [top + 0.05, z - 0.14], [top + 0.02, z + 0.06], [top - h * 0.2, z + 0.19], [top - h * 0.42, z + 0.2], [top - h * 0.6, z + 0.08], [top - h * 0.68, z - 0.08], [low - 0.1, z - 0.13]] : [[top - 0.01, -9], [top + 0.02, z - 0.12], [top - 0.05, z + 0.03], [top - h * 0.28, z + 0.07], [top - h * 0.52, z + 0.08 + go * 0.1], [top - h * 0.78, z + 0.08 + go * 0.3], [low - 0.08, z + 0.06 + go * 0.45]];
    const n = Math.max(6, Math.round(2 * w / (near ? 0.14 : 0.4))), at = rows.map(([y, d], r) => Array.from({ length: n + 3 }, (_, i) => {
      const e = i === 0 || i === n + 2, c = Math.min(n, Math.max(0, i - 1)), u = -w + 2 * w * c / n, edge = Math.min(1, Math.min(c, n - c) / 2), amp = r === 0 || r === rows.length - 1 ? 0 : clipped ? 0.035 : 0.075, lip = r && r < 4 ? wave(k, u) : 0;
      return f.at(u + (e ? Math.sign(u) * 0.02 : (rnd() - 0.5) * 0.05), y + lip * 0.09 + (amp ? (rnd() - 0.5) * (clipped ? 0.03 : 0.07) + swell(u, y) * amp * 0.5 : 0), e || d < -5 ? back(u) : d + wave(k, u + 1.7) * 0.07 - 0.14 * (1 - edge) + swell(u, y) * amp + (rnd() - 0.5) * amp * 0.7);
    }));
    for (let r = 1; r < rows.length; r++) for (let i = 1; i < n + 3; i++) {
      const u = -w + 2 * w * (i - 1.5) / n, g = patch(u, rows[r][0]), q = rnd() * 0.5 - 0.25;
      kit.material = clipped ? (g + q > 0.55 ? 'leaf' : 'hedge') : g + q * 2 > 0.7 ? 'leaf' : g + q * 2 > 0.1 ? 'hedge' : g + q * 3 > -0.6 ? 'stoneDark' : 'rough';
      const way = i === 1 ? v3(-1, 0, 0.2) : i === n + 2 ? v3(1, 0, 0.2) : v3(0, r < 3 ? 1 : r > 4 ? -0.1 : 0.2, r === 1 ? 0.2 : 1);
      for (const [a, b, c] of [[at[r - 1][i - 1], at[r - 1][i], at[r][i]], [at[r - 1][i - 1], at[r][i], at[r][i - 1]]] as const) kit.tri(a, b, c, way);
    }
    if (clipped) { // box clipped into rolls, one on every ledge, in the shade under each the next begins: the plate of 1905
      if (near) for (let i = 0; i < w * 34; i++) { const u = (rnd() * 2 - 1) * (w - 0.05), t = rnd(), y = top + 0.03 - h * 0.5 * t, d = z + 0.02 + 0.17 * Math.sin(Math.PI * (0.2 + 0.7 * t)); kit.material = rnd() < 0.3 ? 'leaf' : 'hedge'; spike(kit, f.at(u, y, d - 0.03), f.at(u + (rnd() - 0.5) * 0.12, y + 0.05 - 0.07 * t, d + 0.07), 0.05, 0.03, rnd); }
      return;
    }
    // the curtains, from one side to the other, now broad, now narrow
    for (let u = -w + 0.05; u < w - 0.06;) {
      const wide = (near ? 0.12 : 0.3) + (near ? 0.24 : 0.25) * rnd(), c = Math.min(w - 0.04, u + wide / 2), g = patch(c, top) + (rnd() - 0.5) * 0.9, stone = g <= -0.45, moss = g > 0.85, y = top + wave(k, c) * 0.09 + 0.03 + 0.1 * rnd() * (stone ? 1 : 0.5), end = top - h * (stone ? 0.6 + 0.5 * rnd() : 0.45 + 0.6 * rnd()), d = z + 0.05 + wave(k, c + 1.7) * 0.07;
      if (stone || moss) tongue(f, c, y, Math.max(0.02, end), d, wide * 0.55, 0.08 + 0.1 * rnd() + (near ? 0 : 0.05), moss ? ['leafLime', 'leafLime', 'leaf'] : rnd() < 0.5 ? ['rough', 'stoneDark', 'stoneDark'] : ['stoneOld', 'rough', 'stoneDark'], rnd, !near);
      else {
        // a cushion of fern
        const ry = Math.max(0.12, (y - end) * 0.5); lump(f, c, y - ry * 0.9, [wide * 0.62, ry, 0.13 + 0.07 * rnd()], d - 0.02, rnd, detail, 0.3, ['leaf', 'hedge', 'leaf', 'leafLime']);
        if (near) for (let i = 0; i < 7; i++) { const a = c + (rnd() - 0.5) * wide * 1.1, b = y - 0.03 - ry * 1.9 * rnd(); kit.material = rnd() < 0.6 ? 'leaf' : rnd() < 0.5 ? 'leafLime' : 'hedge'; spike(kit, f.at(a, b, d + 0.06), f.at(a + (rnd() - 0.5) * 0.16, b - 0.04 - 0.09 * rnd(), d + 0.19 + 0.08 * rnd()), 0.04, 0.016, rnd); }
      }
      u += wide * (0.82 + 0.3 * rnd());
    }
    // the broken rim of every ledge
    if (near) for (let u = -w + 0.05; u < w; u += 0.09 + 0.16 * rnd()) { kit.material = rnd() < 0.5 ? 'stoneOld' : 'rough'; const y = top + wave(k, u) * 0.09; spike(kit, f.at(u, y - 0.06, z - 0.06 * rnd()), f.at(u + (rnd() - 0.5) * 0.06, y + 0.03 + 0.07 * rnd(), z + 0.04 * rnd()), 0.05 + 0.03 * rnd(), 0.045, rnd); }
    if (near) for (let i = 0; i < 4; i++) { const u = (i - 1.5) / 2 * w * 0.8 + (rnd() - 0.5) * 0.3, d = z + 0.2; jet(kit, f.at(u, top - 0.02, d), next ? f.at(u + 0.03, next[1] + 0.09, next[2]) : f.at(u, 0.12, 2.15), next ? 0 : 0.5, 0, 0.022); }
  });
  if (T) return;
  kit.material = clipped ? 'hedge' : 'rough'; spray(f, 0, 6.06, 0.14, near ? 11 : 4, [-8, 188], 0.5, near ? 0.085 : 0.2, rnd); crest(f, [[-0.5, 5.98, 0.24], [0, 6.05, 0.34], [0.5, 5.98, 0.24]], 0.2, near ? 0.11 : 0.3, near ? 0.085 : 0.2, rnd);
}

/** A picture of blue tiles, a cell of 4 cm each, equal neighbours in a row drawn as one. 0: Hagar found by the angel; 1: Elisha at the spring of Jericho. */
function picture(f: Facade, u: number, which: number, detail: Detail) {
  const { kit } = f, { y, in: [ru, ry] } = PICTURE, rows = tilePictures[which];
  kit.material = detail ? 'limeCobalt' : 'cobalt'; kit.fan(ellipse(f, u, y, [ru, ry], 0.02, detail ? 14 : 36), f.out);
  if (detail === 2) return;
  if (detail) { kit.material = 'azulejoSky'; kit.fan(ellipse(f, u, y, [ru * 0.8, ry * 0.82], 0.03, 12), f.out); return; }
  rows.forEach((row, r) => { const hi = y + (rows.length / 2 - r) * TILE_CELL; for (const m of row.matchAll(/(\d)\1*/g)) { const a = u + (m.index - row.length / 2) * TILE_CELL; kit.material = BLUES[+m[1]]; f.panel(a, a + m[0].length * TILE_CELL, hi - TILE_CELL, hi, 0.03); } });
}

/** A picture in its tufa, two Evangelists beside it, the rocks or the green bank under it. */
function wing(kit: MeshKit, s: number, detail: Detail, year: number) {
  const near = detail === 0, T = detail === 2, { u: U, y: Y, z: Z } = PICTURE, u = s * U, g = facade(kit, 0, Z, 0, 1), n = [36, 16, 8][detail], rnd = dice(41 + s), old = year < 1990;
  const q = facade(kit, u, Z, 0, 1), half = spline(CARTOUCHE, near ? 2 : 1).filter((_, i) => !T || i % 2 === 0) as unknown as Line;
  kit.material = 'rough'; boss(q, [...half, ...mirror([...half].reverse())], -0.5, 0, near ? 0.09 : T ? 0 : 0.06);
  // the ring of the picture, moulded from without to within, its edges round
  const ring = (k: number, t: number, d: number) => q.at(Math.cos(t) * (PICTURE.out[0] + (PICTURE.in[0] - PICTURE.out[0]) * k), Y + Math.sin(t) * (PICTURE.out[1] + (PICTURE.in[1] - PICTURE.out[1]) * k), d);
  kit.material = PALE; for (const line of near ? [[[0, 0], [0.03, 0.09], [0.12, 0.145], [0.3, 0.165], [0.5, 0.155], [0.64, 0.125]], [[0.64, 0.105], [0.8, 0.105], [0.93, 0.095], [1, 0.02]]] as const : [[[0, 0], [0.1, 0.16], [0.9, 0.13], [1, 0.02]]] as const) skin(kit, Array.from({ length: n + 1 }, (_, i) => line.map(([k, d]) => ring(k, i / n * Math.PI * 2, d))), () => v3(0, 0, 1));
  picture(g, u, s > 0 ? 1 : 0, detail);
  kit.material = 'white'; if (!T) for (const k of [-1, 1]) for (const [line, w] of [[OVER, 0.062], [UNDER, 0.078]] as const) band(q, spline(line, near ? 3 : 1).map(([a, y]) => [k * a, y, w] as const), 0, 0.045);
  for (const k of [-1, 1]) {
    const c = u + k * 1.46; kit.material = PALE;
    if (T) g.block(c - 0.38, c + 0.38, 3.8, 4.01, -0.4, 0.66); else {
      const p = g.at(c, 0, 0.14); kit.box(p.x, p.z, 3.965, 4.02, 0.42, 0.56); kit.box(p.x, p.z, 3.92, 3.965, 0.395, 0.53); kit.box(p.x, p.z, 3.87, 3.92, 0.36, 0.49); kit.box(p.x, p.z, 3.84, 3.87, 0.33, 0.45);
      kit.material = 'white'; band(q, spline([[1.74, 3.85, 0.05], [1.62, 3.82, 0.055], [1.53, 3.71, 0.06], [1.48, 3.58, 0.055], [1.43, 3.44, 0.045]] as const, near ? 3 : 1).map(([a, y, w]) => [k * a, y, w] as const), 0, 0.3);
    }
    // from the left: Luke, John | Matthew, Mark
    const p = g.at(u + k * 1.5, 0, 0.14); statue(kit, s < 0 ? (k < 0 ? 'luke' : 'john') : k < 0 ? 'matthew' : 'mark', p.x, 4.03, p.z, 0.9, detail);
  }
  if (!T) {
    // the rolls of the shoulders, the shell of tufa over the picture, the tuft on its head
    const roll = (a: number, y: number, r: number, d: number) => skin(kit, Array.from({ length: near ? 6 : 3 }, (_, i) => { const t = i / (near ? 5 : 2) * Math.PI / 2; return Array.from({ length: 13 }, (_, j) => q.at(a + Math.cos(j / 6 * Math.PI) * r * Math.cos(t), y + Math.sin(j / 6 * Math.PI) * r * Math.cos(t), d * Math.sin(t) - 0.01)); }), () => v3(0, 0, 1));
    kit.material = 'rough'; for (const k of [-1, 1]) { roll(k * 2.04, 3.59, 0.185, 0.1); roll(k * 0.9, 5.76, 0.155, 0.05); roll(k * 0.32, 6.61, 0.14, 0.05); }
    for (const [a, y, r] of [[0, 5.8, 0.2], [-0.22, 5.76, 0.17], [0.22, 5.76, 0.17], [-0.4, 5.66, 0.13], [0.4, 5.66, 0.13], [-0.1, 5.64, 0.15], [0.12, 5.64, 0.15], [-0.14, 6.78, 0.2], [0.14, 6.8, 0.2], [0, 6.98, 0.26], [-0.1, 7.14, 0.17], [0.12, 7.12, 0.16]] as const) lump(q, a, y, [r, r * 0.9, r * 0.75], 0, rnd, detail, 0.32);
    kit.material = 'rough'; const w = near ? 0.075 : 0.16, c = near ? 1 : 0.5, put = (a: number, y: number, count: number, span: readonly [number, number], len: number, d = 0) => spray(q, a, y, d, Math.max(3, Math.round(count * c)), span, len, w, rnd);
    put(0, 7.02, 7, [48, 132], 0.5); put(0, 6.94, 9, [18, 162], 0.36, 0.06); put(0, 6.9, 7, [40, 140], 0.34, 0.14);
    // the shells under the ring, and the small stones of the plaster
    if (near) {
      for (let i = 0; i < 19; i++) { const t = (196 + i * 148 / 18) * Math.PI / 180, e = (r: number): [number, number] => [Math.cos(t) * (1.15 + r), Y + Math.sin(t) * (1.58 + r)]; kit.material = rnd() < 0.5 ? 'rough' : 'stoneOld'; spike(kit, q.at(...e(0.02), 0.03), q.at(...e(0.19 + 0.08 * rnd()), 0.06), 0.078, 0.05, rnd); }
      const wide = (y: number) => { let m = 0; half.forEach(([a, b], i) => { const e = half[i + 1]; if (e && (b - y) * (e[1] - y) <= 0 && b !== e[1]) m = Math.max(m, a + (e[0] - a) * (y - b) / (e[1] - b)); }); return m; };
      pebbles(q, [-2.3, 2.1, 2.3, 7], 0, (a, y) => Math.hypot(a / (PICTURE.out[0] + 0.03), (y - Y) / (PICTURE.out[1] + 0.03)) > 1 && Math.abs(a) < wide(y) - 0.08, rnd, 260);
    }
  }
  // the wall that holds the wood behind it, and the bank from the low wall up to it
  const head = old ? 2.2 : 1.72, lift = head - 0.98, slope = (u0: number, u1: number) => kit.quad(v3(u0, 0.98, 0.3), v3(u1, 0.98, 0.3), v3(u1, head, Z + 0.1), v3(u0, head, Z + 0.1), v3(0, 1, 0.5));
  kit.material = 'rubbleGrey'; g.block(Math.min(s * 1.7, s * 8.68), Math.max(s * 1.7, s * 8.68), 0.9, 2.82, -0.5, -0.1); kit.material = 'stoneOld'; g.block(Math.min(s * 1.7, s * 8.68), Math.max(s * 1.7, s * 8.68), 2.82, 2.94, -0.54, -0.05);
  kit.material = old ? 'hedge' : 'rough'; slope(Math.min(s * 2.2, s * 6.3), Math.max(s * 2.2, s * 6.3)); kit.tri(v3(s * 6.3, 0.98, 0.3), v3(s * 8.3, head, Z + 0.1), v3(s * 6.3, head, Z + 0.1), v3(0, 1, 0.5));
  if (!T) for (let i = 0, N = near ? old ? 60 : 96 : 16; i < N; i++) {
    const k = rnd(), z = 0.1 + (Z + 0.25) * k, wide = 3.45 + (2.75 + 1.7 * k) * rnd(), y = 0.98 + (0.3 - z) / 3.2 * lift, side = Math.min(1, Math.max(0, (Math.abs(wide - PICTURE.u) - 0.45) / 0.8)), h = old ? 0.2 + 0.24 * rnd() : Math.max(0.16, Math.min((0.3 + 0.55 * rnd()) * (0.5 + 0.7 * k), 1.72 + 0.8 * side * (0.6 + 0.4 * rnd()) - y));
    kit.material = old ? (rnd() < 0.5 ? 'leaf' : 'hedge') : rnd() < 0.5 ? 'rough' : rnd() < 0.7 ? 'stoneOld' : 'stone'; spike(kit, v3(s * wide, y - 0.1, z), v3(s * (wide + 0.16 * (rnd() - 0.5)), y + h, z + 0.05), (old ? 0.24 : 0.15 + 0.05 * rnd()) * (near ? 1 : 1.6), old ? 0.16 : 0.14, rnd);
  }
  // the low wall before it: posts, urns, fields of pebbles
  kit.material = 'stoneOld'; const wall = facade(kit, 0, 0.3, 0, 1); wall.block(Math.min(s * 2.3, s * 6.5), Math.max(s * 2.3, s * 6.5), -0.3, 1, -0.3, 0.28);
  for (const [v, pot] of [[4.95, old], [6.28, true]] as const) { kit.material = 'stone'; kit.box(s * v, 0.44, -0.3, 1, 0.24, 0.27); kit.box(s * v, 0.44, 1, 1.08, 0.28, 0.31); if (pot) urn(kit, s * v, 0.44, 1.08, 0.95, detail, PALE); }
  if (near) { kit.material = 'rough'; wall.panel(Math.min(s * 5.24, s * 5.99), Math.max(s * 5.24, s * 5.99), 0.12, 0.88, 0.3); kit.material = old ? 'hedge' : 'rubbleDark'; wall.panel(Math.min(s * 3.4, s * 4.66), Math.max(s * 3.4, s * 4.66), 0.05, 0.9, 0.3); }
}

/** A flight beside a picture, spreading outwards as it climbs, with slanting walls and a needle at its head. */
function flight(kit: MeshKit, s: number, detail: Detail) {
  const near = detail === 0, T = detail === 2, H = 2.75, Z0 = 0.6, Z1 = -3.5, n = [16, 6, 2][detail], edge = (z: number) => 6.66 + (Z0 - z) * 0.557, WIDE = 2.75, q = (u: number, y: number, z: number) => v3(s * u, y, z);
  kit.material = 'stone';
  for (let i = 0; i < n; i++) { const [za, zb] = [Z0 + (Z1 - Z0) * i / n, Z0 + (Z1 - Z0) * (i + 1) / n], [y0, y1] = [H * i / n, H * (i + 1) / n]; kit.quad(q(edge(za), y0 - (i ? 0 : 0.5), za), q(edge(za) + WIDE, y0 - (i ? 0 : 0.5), za), q(edge(za) + WIDE, y1, za), q(edge(za), y1, za), v3(0, 0, 1)); kit.quad(q(edge(za), y1, za), q(edge(za) + WIDE, y1, za), q(edge(zb) + WIDE, y1, zb), q(edge(zb), y1, zb), v3(0, 1, 0)); }
  kit.material = 'paving'; const e = edge(Z1); kit.quad(q(e - 0.3, H, Z1), q(e + WIDE + 0.3, H, Z1), q(e + WIDE + 0.3, H, Z1 - 2.4), q(e - 0.3, H, Z1 - 2.4), v3(0, 1, 0));
  for (const o of [-0.17, WIDE + 0.17]) {
    kit.material = 'stoneOld'; const t = 0.17, rise = 0.52;
    const pt = (k: number, up: number, z: number) => q(edge(z) + o + k * t, up, z), back = Z1 - 0.1;
    for (const k of [-1, 1]) kit.quad(pt(k, -0.6, Z0 + 0.1), pt(k, H * 0.2, back), pt(k, H + rise, back), pt(k, rise + 0.1, Z0 + 0.1), v3(s * k, 0, 0));
    kit.quad(pt(-1, -0.6, Z0 + 0.1), pt(1, -0.6, Z0 + 0.1), pt(1, rise + 0.1, Z0 + 0.1), pt(-1, rise + 0.1, Z0 + 0.1), v3(0, 0, 1)); kit.quad(pt(-1, H * 0.2, back), pt(1, H * 0.2, back), pt(1, H + rise, back), pt(-1, H + rise, back), v3(0, 0, -1));
    kit.material = PALE; const cap = (k: number) => k * 1.25; kit.quad(pt(cap(-1), rise + 0.16, Z0 + 0.14), pt(cap(1), rise + 0.16, Z0 + 0.14), pt(cap(1), H + rise + 0.06, back), pt(cap(-1), H + rise + 0.06, back), v3(0, 1, 0.5)); if (near) for (const k of [-1, 1]) kit.quad(pt(cap(k), rise + 0.04, Z0 + 0.14), pt(cap(k), H + rise - 0.06, back), pt(cap(k), H + rise + 0.06, back), pt(cap(k), rise + 0.16, Z0 + 0.14), v3(s * k, 0, 0));
    if (near) kit.quad(pt(cap(-1), rise + 0.04, Z0 + 0.14), pt(cap(1), rise + 0.04, Z0 + 0.14), pt(cap(1), rise + 0.16, Z0 + 0.14), pt(cap(-1), rise + 0.16, Z0 + 0.14), v3(0, 0, 1));
    if (o > 0 || T) continue;
    const z = Z1 + 0.2, x = s * (edge(z) + o); kit.material = PALE; kit.box(x, z, H + 0.1, H + 0.34, 0.235, 0.235);
    turned(kit, x, z, ([[0.225, H + 0.34], [0.17, H + 0.41], [0.13, H + 0.49], [0.122, H + 0.57], [0.155, H + 0.61], [0.21, H + 0.64], [0.228, H + 0.7], [0.055, H + 1.94], [0.075, H + 1.98], [0, H + 2.16]] as [number, number][]).map(([r, y]) => [r * SQUARE, y] as [number, number]), 4, DIAG);
  }
}

/**
 * How high the wooded banks lie over the platform (ground points of the LiDAR of 2024), `z` forward, at BANK_U outwards: to the left and to the right of one
 * who looks at the falls. The land the app draws lies lower here (scripts/town/sereiaGround.mjs), and meets the laser again at the last of these places.
 */
const BANK_U = [0, 11.5, 13, 15, 17, 20, 24, 28, 33], BANKS: readonly (readonly [number, readonly number[], readonly number[]])[] = [
  [-19.5, [5.2, 5.2, 5.1, 5, 4.9, 4.9, 4.9, 4.5], []], [-14, [4.5, 4.5, 4.2, 3.9, 3.9, 4.1, 4.1, 4], []], [-11, [3.6, 3.6, 3.5, 3.5, 3.7, 4, 3.9, 3.85], []],
  [-8.6, [2.95, 2.95, 2.95, 3, 3.4, 3.9, 3.8, 3.8], [2.85, 2.8, 2.8, 2.8, 2.9, 3.2, 3.6, 3.75, 4.8]], [-3.6, [2.75, 2.75, 2.75, 2.8, 2.95, 3.1, 3.3, 3.4], [2.75, 2.75, 2.75, 2.75, 2.8, 2.9, 3.1, 3.7, 4.6]],
  [0.7, [1.4, 1.75, 1.95, 2.5, 2.85, 3.1, 3.2, 3.4], [1.4, 1.75, 1.95, 2.4, 2.7, 2.9, 3.2, 3.9, 4.3]], [8, [1.3, 1.55, 1.75, 2.2, 2.65, 2.85, 3.1, 3.6], [1.3, 1.55, 1.75, 2, 2.3, 2.65, 3.3, 3.75, 4.4]],
  [18.7, [0.7, 0.8, 1.35, 2.1, 2.5, 2.75, 3, 3.2], [0.7, 0.8, 1.5, 2.1, 2.55, 2.9, 3.2, 3.65, 4.3]], [24, [0.25, 0.6, 1.15, 1.6, 2.25, 2.65, 2.8, 3.15], [0.25, 0.6, 1.15, 1.65, 2.25, 2.7, 2.85, 3.25, 4.2]],
  [36, [0.2, 0.35, 0.9, 1.5, 1.9, 2, 2.3, 2.7], [0.2, 0.35, 0.7, 1.25, 1.7, 1.9, 2.4, 2.7, 4]], [48, [0.2, 0.3, 0.85, 1.25, 1.5, 1.4, 1.8, 2.2], [0.2, 0.3, 0.6, 0.9, 1.1, 1.1, 1.5, 2.5, 3.1]],
  [60, [0.15, 0.15, 0.45, 0.85, 0.8, 0.55, 1.1, 1.45], [0.15, 0.15, 0.3, 0.4, 0.35, 0.3, 0.9, 1.7, 3.1]], [70.8, [0.15, 0.1, 0.1, 0, -0.2, -0.3, -0.3, 0.2], [0.15, 0.1, 0.1, 0, -0.3, -0.4, -0.3, 0.8, 1.2]],
];
/** What stands between the rows and the columns of a table of heights, no farther apart than `gap`. */
const between = (at: readonly number[], gap: number) => at.flatMap((a, i) => { if (!i) return [[0, 0]]; const n = Math.max(1, Math.ceil((a - at[i - 1]) / gap - 0.01)); return Array.from({ length: n }, (_, k) => [i - 1, (k + 1) / n]); });
/** The lowest landing of the canons' stair (sereiaStair.ts) lies on the right-hand bank: from its lower edge up along its way the bank stays under its floor. */
const LANDING = { at: [12.61, -3.29], way: [0.622, -0.783], floor: 2.92 } as const;
const under = (u: number, z: number, h: number) => { const x = u - LANDING.at[0], y = z - LANDING.at[1], [p, q] = LANDING.way, along = x * p + y * q, aside = Math.abs(x * q - y * p); return along > -1 && along < 12 && aside < 4.2 ? Math.min(h, LANDING.floor - 0.1) : h; };
/** The banks beside the court, the platform and the flights, and the wood behind the falls: up to where the land of the town takes over. */
function banks(kit: MeshKit, ground: (x: number, z: number) => number, detail: Detail) {
  const inner = (z: number) => z < 0.7 ? 6.66 + (0.6 - Math.max(-3.6, z)) * 0.557 + 3.1 : z < 18.75 ? 10.2 : 10.05, gap = [1.9, 4, 30][detail], UP = v3(0, 1, 0), LAND = 0.06; kit.material = 'litter';
  /** A net of places, its seams hanging down into the land where `hem` is asked for. */
  const net = (rows: Place[][], hem: readonly [first: boolean, last: boolean, near: boolean, far: boolean]) => {
    for (let k = 1; k < rows.length; k++) for (let i = 1; i < rows[k].length; i++) { const [a, b, c, d] = [rows[k - 1][i - 1], rows[k][i - 1], rows[k][i], rows[k - 1][i]]; kit.tri(a, b, c, UP); kit.tri(a, c, d, UP); }
    if (detail === 2) return;
    const drop = (line: Place[], way: Place) => { for (let i = 1; i < line.length; i++) { const [a, b] = [line[i - 1], line[i]]; kit.quad(a.clone().setY(a.y - 2.6), b.clone().setY(b.y - 2.6), b, a, way); } };
    const side = Math.sign(rows[0].at(-1)!.x - rows[0][0].x);
    if (hem[0]) drop(rows[0], v3(0, 0, -1)); if (hem[1]) drop(rows.at(-1)!, v3(0, 0, 1)); if (hem[2]) drop(rows.map((r) => r[0]), v3(-side, 0, 0)); if (hem[3]) drop(rows.map((r) => r.at(-1)!), v3(side, 0, 0));
  };
  const back: Place[][] = [[], []];
  for (const s of [-1, 1]) {
    const table = BANKS.filter((r) => r[s < 0 ? 1 : 2].length), wide = table[0][s < 0 ? 1 : 2].length, last = wide - 1, us = between(BANK_U.slice(0, wide), gap);
    const rows = between(table.map(([z]) => z), gap).map(([i, t]) => {
      const A = table[i], B = table[Math.min(table.length - 1, i + 1)], z = A[0] + (B[0] - A[0]) * t, a = inner(z), place = (j: number) => j ? Math.max(a + 0.05 * j, BANK_U[j]) : a, high = (j: number) => { const [p, q] = [A[s < 0 ? 1 : 2][j], B[s < 0 ? 1 : 2][j]]; return p + (q - p) * t; };
      return us.map(([j, k]) => { const n = Math.min(last, j + 1), u = s * (place(j) + (place(n) - place(j)) * k), g = ground(u, z), h = high(j) + (high(n) - high(j)) * k; return v3(u, j + k >= last - 0.001 || z < -19 ? g - 0.02 : under(u, z, j + k > 0 ? Math.max(h, g + LAND) : h), z); });
    });
    net(rows, [true, true, false, true]); back[s < 0 ? 0 : 1] = rows.map((r) => r[0]).filter((p) => p.z < -3.5);
    // before the wall of the entry the land is level
    const end = (detail ? [70.9, 78, 86] : [70.9, 73, 75, 77, 79, 81, 83.5, 86]).map((z) => [10.05, 12, 14, 16, 18, 20].map((u) => { const g = ground(s * u, z); return v3(s * u, u === 20 ? g - 0.02 : Math.max(-0.5, g + LAND), z); })); net(end, [false, true, false, true]);
    if (detail === 2) continue;
    // the wall that holds them beside the platform
    kit.material = 'rubbleGrey'; kit.quad(v3(s * 10.2, -0.1, 0.3), v3(s * 10.2, -0.1, EDGE), v3(s * 10.2, 0.72, EDGE), v3(s * 10.2, 1.42, 0.3), v3(-s, 0, 0));
    { const e = inner(0.6) - 0.1, b = inner(-3.6); kit.quad(v3(s * e, -0.1, 0.7), v3(s * 10.2, -0.1, 0.7), v3(s * 10.2, 1.41, 0.7), v3(s * e, 1.41, 0.7), v3(0, 0, 1)); kit.quad(v3(s * e, -0.1, 0.7), v3(s * b, 0.5, -3.6), v3(s * b, 2.76, -3.6), v3(s * e, 1.41, 0.7), v3(-s, 0, 0.5)); kit.quad(v3(s * e, 1.41, 0.7), v3(s * 10.2, 1.41, 0.7), v3(s * b, 2.76, -3.6), v3(s * b - s * 0.05, 2.76, -3.6), v3(0, 1, 0)); }
    kit.material = 'litter';
  }
  // the wood behind the falls: level to where the slope begins, then up with it
  const W = 12.1, zs = back[0].map((p) => p.z), BEHIND = [[-19.5, 5.3], [-14, 4.4], [-11, 3.9], [-8.6, 3.3], [-6, 2.9], [-3.6, 2.84]], lie = (z: number) => { const i = Math.max(1, BEHIND.findIndex(([q]) => q >= z - 1e-6)), [a, b] = [BEHIND[i - 1], BEHIND[i]]; return a[1] + (b[1] - a[1]) * (z - a[0]) / (b[0] - a[0]); };
  const over = (u: number, z: number) => z < -19 ? ground(u, z) - 0.02 : Math.max(lie(z), ground(u, z) + LAND), cols = detail === 2 ? [-W, 0, W] : Array.from({ length: detail ? 7 : 13 }, (_, i) => -W + i * W / (detail ? 3 : 6));
  const rest = back[1].map((p) => p.z), edge = (s: number, z: number, i: number) => s < 0 ? back[0][i].clone() : rest.some((q) => Math.abs(q - z) < 0.01) ? back[1][rest.findIndex((q) => Math.abs(q - z) < 0.01)].clone() : v3(W, over(W, z), z);
  net(zs.map((z, i) => cols.map((u, k) => !k ? edge(-1, z, i) : k === cols.length - 1 ? edge(1, z, i) : v3(u, over(u, z), z))), [true, false, false, true]);
  for (const [a, b] of [[-W, -1.7], [-1.7, 1.7], [1.7, W]]) { const z = a === -1.7 ? BACK : -3.45; kit.quad(v3(a, 2.84, z), v3(b, 2.84, z), v3(b, 2.84, -3.6), v3(a, 2.84, -3.6), UP); }
  kit.material = 'rubbleGrey'; for (const s of [-1, 1]) kit.quad(v3(s * 1.7, 0.6, BACK), v3(s * 1.7, 0.6, -3.5), v3(s * 1.7, 2.84, -3.5), v3(s * 1.7, 2.84, BACK), v3(s, 0, 0));
}

/** sereiaCascade; nothing in `look`. */
export const sereiaCascade: Builder = (kit, _it, ground, detail, year) => {
  const near = detail === 0, T = detail === 2, f = facade(kit, 0, 0, 0, 1);
  // the platform and the broad steps up to it
  const low = level(0, EDGE + 1.5), n = T ? 2 : 5;
  kit.material = 'pathSand'; kit.quad(v3(-10.2, 0.01, -0.4), v3(10.2, 0.01, -0.4), v3(10.2, 0.01, EDGE - 0.35), v3(-10.2, 0.01, EDGE - 0.35), v3(0, 1, 0));
  kit.material = 'stone'; f.block(-10.2, 10.2, low - 1, 0.01, EDGE - 0.35, EDGE); for (let i = 1; i < n; i++) f.block(-10.2, 10.2, low - 1, low * i / n, EDGE - 0.1, EDGE + 0.36 * i);
  for (const s of [-1, 1]) kit.quad(v3(s * 10.2, low - 1, -0.4), v3(s * 10.2, low - 1, EDGE), v3(s * 10.2, 0.01, EDGE), v3(s * 10.2, 0.01, -0.4), v3(s, 0, 0));
  court(kit, ground, EDGE + 0.36 * n, detail);
  banks(kit, ground, detail);
  for (const s of [-1, 1]) { wing(kit, s, detail, year); flight(kit, s, detail); }
  frame(kit, detail, year); falls(kit, f, detail, year);
  // the trough along its foot, in a low kerb that bends out before the falls
  const kerb: [number, number][] = [[4.72, 0.58], [4.72, 1.3], [4.3, 1.62], [3.5, 1.72], [2.9, 1.95], [2.3, 2.3], [1.2, 2.5], [0, 2.56]], rim = [...kerb, ...mirror([...kerb].reverse())].map((p) => p as [number, number]), inn = ([u, z]: [number, number]): [number, number] => [u * 0.965, z - 0.2];
  kit.material = 'water'; kit.fan([v3(0, 0.1, 0.58), ...rim.map((p) => { const [u, z] = inn(p); return v3(u, 0.1, Math.max(0.58, z)); })], v3(0, 1, 0));
  kit.material = 'stoneOld'; for (let i = 1; i < rim.length; i++) { const [a, b] = [rim[i - 1], rim[i]], [c, d] = [inn(a), inn(b)]; if (a[0] === b[0] && a[1] === b[1]) continue; const q = (p: readonly number[], y: number) => v3(p[0], y, Math.max(0.5, p[1])), out = v3((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2 + 1); kit.quad(q(a, -0.3), q(b, -0.3), q(b, 0.17), q(a, 0.17), out); kit.quad(q(a, 0.17), q(b, 0.17), q(d, 0.17), q(c, 0.17), v3(0, 1, 0)); kit.quad(q(c, 0), q(d, 0), q(d, 0.17), q(c, 0.17), out.clone().negate()); }
  // the jet before the ledges, nearly to the foot of the niche: a print of 1895-1920. The plate of 1905 and the views of after 1940 have it still
  if (year >= 1895 && year < 1940 && !T) { kit.material = 'water'; const n = near ? 9 : 4; for (let i = 0; i < n; i++) { const a = i * 2.4, r = i ? 0.1 + 0.17 * i / n : 0; jet(kit, v3(Math.cos(a) * 0.02, 0.1, 2.2 + Math.sin(a) * 0.02), v3(Math.cos(a) * r, 0.1, 2.2 + Math.sin(a) * r * 0.6), 0.05, 22.4 - i * 0.9, near ? 0.05 : 0.09); } }
  if (year < 1990) return;
  // the eight-sided basin with its broad bowl, in front
  const C = 11.2, ring = (k: number): [number, number][] => [[-4.5 + k, -1.5], [-3.2 + k * 0.6, -3.3 + k], [3.2 - k * 0.6, -3.3 + k], [4.5 - k, -1.5], [4.5 - k, 1.5], [3.2 - k * 0.6, 3.3 - k], [-3.2 + k * 0.6, 3.3 - k], [-4.5 + k, 1.5]], [r0, r1] = [ring(0), ring(0.34)], P = ([x, z]: [number, number], y: number) => v3(x, y, C + z);
  kit.material = 'water'; kit.fan(r1.map((p) => P(p, 0.12)), v3(0, 1, 0)); kit.material = 'stoneOld';
  r0.forEach((a, i) => { const b = r0[(i + 1) % 8], [c, d] = [r1[i], r1[(i + 1) % 8]], out = v3(a[0] + b[0], 0, a[1] + b[1]); kit.quad(P(a, -0.3), P(b, -0.3), P(b, 0.24), P(a, 0.24), out); kit.quad(P(a, 0.24), P(b, 0.24), P(d, 0.24), P(c, 0.24), v3(0, 1, 0)); kit.quad(P(c, 0), P(d, 0), P(d, 0.24), P(c, 0.24), out.clone().negate()); });
  turned(kit, 0, C, T ? [[0.4, 0], [1, 0.55], [0, 0.5]] : [[0.46, 0], [0.4, 0.14], [0.48, 0.24], [0.74, 0.36], [0.94, 0.42], [1, 0.47], [1, 0.54], [0.93, 0.58], [0.84, 0.55], [0.78, 0.48], [0, 0.46]], near ? 22 : 8);
  if (near) { kit.material = 'water'; turned(kit, 0, C, [[0.83, 0.53], [0, 0.53]], 16); }
};
