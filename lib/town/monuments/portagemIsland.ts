import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder, Detail } from '../build.ts';
import type { P } from '../city.ts';
import { bedOf } from '../draped.ts';
import { liftOf } from '../paving.ts';
import { WIDE_BED } from './aguiar.ts';
import { fence, simpleFence } from './aguiarPedestal.ts';
import { facade, v3, type MeshKit } from './modernParts.ts';

// The round island of the Largo da Portagem with Aguiar in its middle, as it was in 1933: portugal-290, turned into a plan by its two kerbs, whose radii are
// on sheet 16 of the town plan of 1934 (alta-422). The mosaic is one net of six-sided figures wound round the middle: sixty in every ring, each ring smaller by
// the same share, with a wave of sixty on either side. Lamps of three globes stand at the kerb, a quarter of the way round from each other.
// The bed was narrower by 1950 (portugal-796). Dossier: sites/coimbra-timeline/dossiers/era-details.md. The entry's frame is turned so that its axes are the town's.

export const ISLAND = 13.8, BED = 7.75;
const FIELD = [8.5, 12.72], STEP = 0.12, UP = v3(0, 1, 0), TAU = Math.PI * 2, DEG = Math.PI / 180;
const SQUARE = { id: 'largo-da-portagem-1875', kind: 'square', width: 0, line: [], from: 1875, trust: 'known', source: '' } as Parameters<typeof liftOf>[0];
/** Half the breadth of a column of figures, how much of a radius goes to the next figure in it, and where the first column lies, anticlockwise from the east. */
const HALF = 1.5 * DEG, NEXT = 4 * HALF / Math.sqrt(3), FIRST = 82.9 * DEG, OUTER = Math.log(12.35);
/** Where the lamps stand: the mean of three measured ones. */
export const LAMPS: P[] = [0, 1, 2, 3].map((k): P => { const a = (62.4 + 90 * k) * DEG; return [13.32 * Math.cos(a), -13.32 * Math.sin(a)]; });

type Level = (r: number, a: number) => number;
/** The top of the island over the square, r from its middle and a round it: set at knots, even between them, so that the figures lie on the ground they are laid in. */
function levelOf(ground: (x: number, z: number) => number, detail: Detail): Level {
  const land = bedOf(ground, liftOf(SQUARE, detail), [4, 8, 20][detail]), knots = [5.1, BED, 9.6, 11.4, ISLAND], N = 60, spot = (r: number, a: number) => land(r * Math.cos(a), -r * Math.sin(a));
  const raw = knots.map((r) => Array.from({ length: N }, (_, i) => spot(r, i / N * TAU))), high = raw.map((row) => row.map((h, i) => Math.max(h - 0.05, [-2, -1, 0, 1, 2].reduce((s, k) => s + row[(i + k + N) % N], 0) / 5) + STEP + [0, 0.02, 0.06][detail]));
  return (r, a) => {
    const j = Math.max(0, Math.min(knots.length - 2, knots.findIndex((k) => k > r) < 0 ? knots.length - 2 : knots.findIndex((k) => k > r) - 1)), t = Math.max(0, Math.min(1, (r - knots[j]) / (knots[j + 1] - knots[j])));
    const u = ((a / TAU) % 1 + 1) % 1 * N, i = Math.floor(u) % N, f = u - Math.floor(u), at = (k: number) => high[k][i] * (1 - f) + high[k][(i + 1) % N] * f;
    return at(j) * (1 - t) + at(j + 1) * t;
  };
}
const spotOf = (level: Level) => (r: number, a: number, over = 0) => v3(r * Math.cos(a), level(r, a) + over, -r * Math.sin(a));
type Spot = ReturnType<typeof spotOf>;
/** A flat ring in `n` parts. */
function band(kit: MeshKit, at: Spot, r0: number, r1: number, n: number, over = 0) {
  for (let i = 0; i < n; i++) { const [a, b] = [i / n * TAU, (i + 1) / n * TAU]; kit.quad(at(r0, a, over), at(r1, a, over), at(r1, b, over), at(r0, b, over), UP); }
}
/** The side of a kerb towards the outside, `h` over the top of the island and `deep` under it. */
function edge(kit: MeshKit, at: Spot, r: number, n: number, h: number, deep: number) {
  for (let i = 0; i < n; i++) { const [a, b] = [i / n * TAU, (i + 1) / n * TAU]; kit.quad(at(r, a, -deep), at(r, b, -deep), at(r, b, h), at(r, a, h), v3(Math.cos((a + b) / 2), 0, -Math.sin((a + b) / 2))); }
}
/** What of a figure, given as (turn, logarithm of the radius), lies in the field. */
function inField(ring: P[]): P[] {
  for (const [lim, k] of [[Math.log(FIELD[0]), 1], [Math.log(FIELD[1]), -1]]) {
    const out: P[] = [];
    for (let i = 0; i < ring.length; i++) { const p = ring[i], q = ring[(i + 1) % ring.length], a = (p[1] - lim) * k, b = (q[1] - lim) * k; if (a >= 0) out.push(p); if (a * b < 0) out.push([p[0] + (q[0] - p[0]) * a / (a - b), lim]); }
    ring = out;
  }
  return ring;
}
/** The dark stones of the field: the hearts of the figures and the triangles left between them. */
function figures(kit: MeshKit, at: Spot, detail: Detail) {
  const lay = (ring: P[]) => { const p = inField(ring); if (p.length > 2) kit.fan(p.map(([a, l]) => at(Math.exp(l), a, 0.012)), UP); }, R = NEXT / 2;
  for (let c = 0; c < 120; c++) for (let j = c % 2 ? -1 : 0; j < 7; j++) {
    const a = FIRST + c * 2 * HALF, l = OUTER - (j + (c % 2 ? 0.5 : 0)) * NEXT;
    if (detail) { lay([[a - HALF * 0.86, l], [a, l + R * 0.86], [a + HALF * 0.86, l], [a, l - R * 0.86]]); continue; }
    lay([0, 1, 2, 3, 4, 5].map((k): P => { const t = (k + 0.5) * Math.PI / 3; return [a + 0.52 * R * Math.cos(t), l + 0.52 * R * Math.sin(t)]; }));
    for (const s of [-1, 1]) lay([[a, l - R], [a + s * HALF, l - R / 2], [a + s * HALF, l - 1.5 * R]]);
  }
}
/** A light line that steps to and fro between two radii, sixty times round; `mid`: the turn of a far step, `flat`, `low`: half the length of a far step, and where the near one begins. */
function wave(kit: MeshKit, at: Spot, far: number, near: number, half: number, mid: number, flat: number, low: number) {
  const line = Array.from({ length: 60 }, (_, i) => [[-flat, far], [flat, far], [low, near], [6 - low, near]].map(([d, r]): P => [mid + (i * 6 + d) * DEG, r])).flat();
  for (const [i, [a, r]] of line.entries()) { const [b, q] = i + 1 < line.length ? line[i + 1] : [line[0][0] + TAU, line[0][1]]; kit.quad(at(r - half, a, 0.012), at(r + half, a, 0.012), at(q + half, b, 0.012), at(q - half, b, 0.012), UP); }
}
/** An iron lamp: an eight-sided foot, a turned post, an arm along the kerb with a globe at each end and one over the middle (portugal-290, portugal-796). */
function lamp(kit: MeshKit, [x, z]: P, y: number, detail: Detail) {
  kit.material = 'iron';
  turned(kit, x, z, detail ? [[0.16, y - 0.1], [0.14, y + 0.7], [0.07, y + 1.1], [0.05, y + 3.3]] : [[0.19, y - 0.1], [0.19, y + 0.08], [0.15, y + 0.14], [0.145, y + 0.62], [0.18, y + 0.68], [0.17, y + 0.74], [0.1, y + 0.86], [0.085, y + 0.98], [0.115, y + 1.05], [0.08, y + 1.14], [0.075, y + 1.44], [0.1, y + 1.5], [0.065, y + 1.58], [0.052, y + 2.86], [0.08, y + 2.94], [0.05, y + 3.02], [0.05, y + 3.26], [0.1, y + 3.34]], detail ? 4 : 8);
  const l = Math.hypot(x, z), f = facade(kit, x, z, x / l, z / l), side = (u: number) => { const p = f.at(u, 0, 0); return [p.x, p.z] as P; };
  f.block(-0.43, 0.43, y + 2.92, y + 2.98, -0.03, 0.03); facade(kit, x, z, -x / l, -z / l).panel(-0.43, 0.43, y + 2.92, y + 2.98, 0.03);
  if (!detail) for (const s of [-1, 1]) turned(kit, ...side(s * 0.4), [[0.015, y + 2.74], [0.045, y + 2.9], [0.035, y + 3], [0.08, y + 3.19]], 6);
  // (the globes at the sides are a little smaller than the one over the middle)
  const small = (r: number) => { const mid = y + 3.34; return ([q, h]: number[]): [number, number] => r === 1 ? [q, h] : [q * r, mid + (h - mid) * r]; };
  kit.material = 'white'; const globe = (p: P, h: number, r = 1) => turned(kit, ...p, detail ? [[0.06, h - 0.17], [0.19, h], [0.04, h + 0.18]].map(small(r)) : [[0.08, h - 0.17], [0.17, h - 0.09], [0.195, h], [0.17, h + 0.1], [0.09, h + 0.17], [0, h + 0.195]].map(small(r)), detail ? 4 : 10);
  globe([x, z], y + 3.52); for (const s of [-1, 1]) globe(side(s * 0.4), y + 3.34, 0.86);
}

const gardenPortagem: Builder = (kit, it, ground, detail, year) => {
  const level = levelOf(ground, detail), at = spotOf(level), n = [120, 60, 20][detail], inner = year < WIDE_BED ? BED : 5.1;
  if (it.look?.part === 'bed') return flowers(kit, at, level, detail);
  kit.material = 'kerb'; edge(kit, at, ISLAND, n, 0, 0.5); if (detail < 2) band(kit, at, 13.66, ISLAND, n);
  kit.material = 'settsDark'; band(kit, at, inner, FIELD[0], n); band(kit, at, FIELD[1], detail === 2 ? ISLAND : 13.66, n);
  // (far off the light and the dark stones run together)
  kit.material = detail === 2 ? 'concrete' : 'setts';
  const rows = [5, 2, 1][detail]; for (let i = 0; i < rows; i++) band(kit, at, FIELD[0] + (FIELD[1] - FIELD[0]) * i / rows, FIELD[0] + (FIELD[1] - FIELD[0]) * (i + 1) / rows, n);
  if (detail < 2) {
    if (detail) { band(kit, at, 13.08, 13.25, n, 0.012); band(kit, at, 8.17, 8.32, n, 0.012); }
    else { wave(kit, at, 13.27, 13.06, 0.09, FIRST + 2 * HALF, 1.25, 1.9); wave(kit, at, 8.32, 8.17, 0.075, FIRST, 1.2, 2.1); }
    kit.material = 'settsDark'; figures(kit, at, detail);
    for (const p of LAMPS) lamp(kit, p, level(13.32, Math.atan2(-p[1], p[0])), detail);
  }
};
/** The bed as it was then: a low kerb with the fence on it, two rings of scrolls in the grass, and a border of flowers round the steps. */
function flowers(kit: MeshKit, at: Spot, level: Level, detail: Detail) {
  const n = [90, 36, 16][detail], TOP = 0.62, rise = (r: number) => { const k = [[BED, 0], [6.6, 0.22], [5.7, 0.42], [4.6, 0.7], [3.4, 0.95], [2.1, 1]]; const i = Math.max(1, k.findIndex(([q]) => q <= r)), [a, b] = [k[i - 1], k[i]]; return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (a[0] - r) / (a[0] - b[0]))); };
  const h: Level = (r, a) => { const low = level(BED, a) + 0.13, t = rise(r); return low + (TOP - low) * t; }, on = spotOf(h);
  kit.material = 'kerb'; edge(kit, at, BED, n, 0.16, 0.2); band(kit, at, 7.45, BED, n, 0.16);
  const strips: [number, number, string][] = detail === 2 ? [[2.1, 7.5, 'lawn']] : [[6.6, 7.5, 'lawn'], [5.7, 6.6, 'hedge'], [4.6, 5.7, 'lawn'], [3.85, 4.6, 'hedge'], [2.1, 3.85, 'lawn']];
  for (const [r0, r1, matter] of strips) { kit.material = matter; band(kit, on, r0, r1, n); }
  if (detail === 2) return;
  const base = (a: number) => level(BED, a - Math.PI / 2) + 0.16; // (the fence counts its turns from the south, the island from the east)
  kit.material = 'iron'; if (detail) simpleFence(kit, 0, 7.6, base, 54, 6); else fence(kit, 0, 7.6, base, 54, true);
  kit.material = 'leaf'; for (const r of detail ? [5.66] : [6.62, 5.66, 4.64]) band(kit, on, r - 0.04, r + 0.04, n, 0.03);
  // the flowers, up to the steps
  kit.material = 'leaf'; for (let i = 0; i < n; i++) { const [a, b] = [i / n * TAU, (i + 1) / n * TAU]; kit.quad(on(3.9, a), on(3.9, b), on(3.78, b, 0.24), on(3.78, a, 0.24), v3(Math.cos(a), 0.3, -Math.sin(a))); kit.quad(on(3.78, a, 0.24), on(3.78, b, 0.24), on(2.2, b, 0.1), on(2.2, a, 0.1), UP); }
  if (detail) return;
  kit.material = 'rose'; for (let i = 0; i < 130; i++) { const a = (i * 0.382 % 1) * TAU, r = 2.75 + 0.95 * Math.sqrt((i + 0.5) / 130), d = 0.06 / r, h = 0.115 + (r - 2.2) / 1.58 * 0.14; kit.quad(on(r - 0.06, a, h), on(r, a + d, h), on(r + 0.06, a, h), on(r, a - d, h), UP); }
  // the scrolls: an S that ends in a curl, twelve round the inner ring, and a string of loops round the outer
  kit.material = 'leaf';
  const ribbon = (line: P[], w: number) => { for (let i = 1; i < line.length; i++) { const [[r, a], [q, b]] = [line[i - 1], line[i]], dr = q - r, da = (b - a) * (r + q) / 2, l = Math.hypot(dr, da) || 1, nr = da / l * w, na = -dr / l * w; kit.quad(on(r - nr, a - na / r, 0.035), on(r + nr, a + na / r, 0.035), on(q + nr, b + na / q, 0.035), on(q - nr, b - na / q, 0.035), UP); } };
  const curl: P[] = [[-0.9, -0.28], [-0.55, -0.34], [-0.2, -0.2], [0.05, 0.05], [0.3, 0.28], [0.62, 0.33], [0.86, 0.16], [0.84, -0.1], [0.62, -0.2], [0.46, -0.06], [0.54, 0.08]];
  for (let i = 0; i < 12; i++) for (const s of [1, -1]) { const a = (i + (s > 0 ? 0.25 : 0.75)) / 12 * TAU; ribbon(curl.map(([u, w]): P => [5.15 + w, a + s * u * 0.72 / 5.15]), 0.045); }
  for (let i = 0; i < 36; i++) ribbon(Array.from({ length: 9 }, (_, k): P => { const t = k / 8 * TAU * 0.86 + 0.4; return [7.05 + 0.24 * Math.cos(t), (i / 36) * TAU + (0.3 * Math.sin(t) + 0.12 * (k / 8 - 0.5)) / 7.05]; }), 0.04);
}
export const PORTAGEM_ISLAND_KINDS: Record<string, Builder> = { gardenPortagem };
