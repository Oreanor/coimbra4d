import { v3, type MeshKit, type V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import { ngon, swept, turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder, Detail } from '../build.ts';
import type { Ground, P, Street } from '../city.ts';
import { bedOf } from '../draped.ts';
import { liftOf } from '../paving.ts';
import { almeidaBust } from './almeidaBustCast.ts';
import { bronze } from './bronze.ts';

// The little square in Rua Nicolau Chanterenne: the white wall with the bust of António José de Almeida, its posts, benches and bands (ticket 1268).
// Places and sizes off two street panoramas of September 2026 on the relief and orthophoto of DGT. Measures and doubts: dossiers/today/rua-nicolau-chanterenne/square-1268.md.
// In this frame x runs south along the wall from its middle, z out of its face to the west; heights over the ground at its foot.

const UP = v3(0, 1, 0), bust = bronze(almeidaBust);
/** Half the length of the wall, how thick and high it is; the platform before it. */
export const ALMEIDA = { half: 2.53, thick: 0.4, top: 2.48, step: 0.27, deep: 1.07, slab: 2.19 } as const;
const PLINTH: [number, number, number][] = [[0.275, 0.27, 0.87], [0.33, 0.87, 1.53], [0.275, 1.53, 2.09], [0.34, 2.09, 2.19]];
const X = 0.03, Z = 0.54;
/** The paving all this stands on, in data/streets.json. */
const SQUARE: Street = { id: 'rua-nicolau-chanterenne-square', kind: 'square', width: 0, line: [], from: 2000, trust: 'known', source: '' };

/** Metres of the map. The posts from north to south; one may be hidden behind the northern name stone. */
export const POSTS: P[] = [[10.93, -509.34], [10.09, -508.09], [9.39, -507.01], [8.68, -505.97], [8.05, -504.79], [7.44, -503.74], [5.86, -500.9], [5.34, -499.7], [4.87, -498.23], [4.81, -496.68],
  [4.86, -495.39], [5.11, -493.92], [5.53, -492.54], [6.12, -491.49], [6.93, -490.3], [7.8, -489.54], [9.07, -488.66], [10.12, -488.33], [11.45, -488.05], [13.63, -487.12], [15.3, -486.92], [16.81, -486.58], [18.2, -486.33], [19.89, -486.01], [21.71, -485.72]];
/** Bands of dark setts between the pale ones: the one the posts stand in, and the frame by the crossing. */
export const BANDS: [half: number, line: P[]][] = [[0.2, POSTS], [0.13, [[5.5, -498.6], [8.82, -499.54], [9.14, -496.9], [5.1, -495.9]]], [0.13, [[6.3, -498.85], [7.04, -496.4]]]];
/** The long stones of the kerb, from the north round to Rua António José de Almeida. */
export const KERB: P[] = [[6.9, -505.15], [3.55, -500.9], [2.75, -497.4], [2.85, -494.5], [3.83, -491.35], [4.9, -489.6], [6.17, -488.42], [8.05, -487.23], [10.36, -486.23], [12.14, -485.14], [14.53, -484.54], [18.32, -483.74], [20.5, -483.9]];
/** Bare earth round the northern tree. */
export const EARTH: P[] = [[6.66, -502.25], [6.53, -501.05], [7.18, -500.16], [8.29, -500.21], [9.61, -500.75], [10.71, -501.79], [11.6, -503.4], [11.3, -504.8], [9.91, -504.84], [8.04, -504.24]];
/** Benches: the middle, and which way one looks who sits there; the slim frame over each: its two feet. */
const BENCHES: { at: P; to: P; frame: [P, P] }[] = [
  { at: [11.95, -504.45], to: [-0.82, 0.57], frame: [[10.62, -504.94], [12.45, -503.34]] },
  { at: [17.6, -488.35], to: [-0.62, -0.78], frame: [[18.9, -489.3], [16.0, -487.85]] },
];
/** Blocks with the name of the square, on a narrower foot; their words are left out. */
const STONES: { at: P; to: P }[] = [{ at: [6.2, -502.07], to: [-0.69, 0.72] }, { at: [11.1, -487], to: [-0.4, 0.92] }];

function wall(kit: MeshKit, ground: Ground, detail: Detail) {
  const { half, thick, top, step, deep } = ALMEIDA, low = Math.min(ground(-half, 0), ground(half, 0), ground(-half, deep), ground(half, deep), 0) - 0.5;
  kit.material = 'white'; kit.box(0, -thick / 2, low, top, half, thick / 2, [false, true]);
  kit.material = 'stone'; kit.box(0.12, deep / 2, low, step, half + 0.12, deep / 2, [false, true]);
  for (const [a, b] of [[-1.95, -0.7], [0.65, 2.31]]) {
    kit.material = 'limeGrey'; kit.box((a + b) / 2, 0.45, step - 0.02, step + 0.17, (b - a) / 2, 0.35, [false, detail > 0]);
    if (detail) continue;
    kit.material = 'limeGrey'; for (const z of [0.12, 0.78]) kit.box((a + b) / 2, z, step + 0.17, step + 0.19, (b - a) / 2, 0.03);
    kit.material = 'earth'; kit.quad(v3(a, step + 0.172, 0.12), v3(b, step + 0.172, 0.12), v3(b, step + 0.172, 0.78), v3(a, step + 0.172, 0.78), UP);
    kit.material = 'leaf'; const n = Math.round((b - a) / 0.24);
    for (let i = 0; i < n; i++) for (const z of [0.3, 0.6]) {
      const r = 0.13 + 0.03 * Math.sin(i * 2.3 + z * 9), h = 0.24 + 0.08 * Math.sin(i * 1.7 + z * 5), x = a + (b - a) * (i + 0.5) / n + 0.03 * Math.sin(i * 3 + z * 7);
      turned(kit, x, z, [[r * 0.6, step + 0.16], [r, step + 0.16 + h * 0.5], [r * 0.6, step + 0.16 + h * 0.88], [0, step + 0.16 + h]], 7, i);
    }
  }
  kit.material = 'limeGrey'; for (const [r, a, b] of PLINTH) kit.box(X, Z, a - 0.01, b, r, r, [detail === 0, true]);
  if (detail === 2) return;
  // the bronze plate, its words left out, and beside it a waving ribbon in the colours of the republic
  kit.material = 'bronzeWorn'; kit.box(-1.8, 0.012, 1.37, 1.82, 0.31, 0.012);
  const wave = (i: number, k: number) => v3(-2.22 + (k - 1) * 0.07 + 0.035 * Math.sin(i * 0.9), 0.83 + i * 0.0875, 0.02 + 0.014 * Math.sin(i * 1.3 + k)), rows = detail ? [0, 4, 8, 12] : Array.from({ length: 13 }, (_, i) => i);
  for (const [k, colour] of [[0, 'gateGreen'], [1, 'limeScarlet']] as const) for (let j = 1; j < rows.length; j++) { kit.material = colour; kit.quad(wave(rows[j - 1], k), wave(rows[j - 1], k + 1), wave(rows[j], k + 1), wave(rows[j], k), v3(0, 0, 1)); }
}

/** A band of setts over the paving, in short lengths so that it follows the ground. */
function band(kit: MeshKit, line: readonly P[], half: number, bed: Ground) {
  const dense: P[] = [line[0]]; for (let i = 1; i < line.length; i++) { const [a, b] = [line[i - 1], line[i]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.5)); for (let k = 1; k <= n; k++) dense.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
  const side = dense.map((p, i): [V3, V3] => {
    const a = dense[Math.max(0, i - 1)], b = dense[Math.min(dense.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * half, (b[0] - a[0]) / l * half], at = (s: number) => { const x = p[0] + n[0] * s, z = p[1] + n[1] * s; return v3(x, bed(x, z), z); };
    return [at(-1), at(1)];
  });
  for (let i = 1; i < side.length; i++) kit.quad(side[i - 1][0], side[i - 1][1], side[i][1], side[i][0], UP);
}

function bench(kit: MeshKit, at: P, to: P, y: number, detail: Detail) {
  const [x, z] = at, l = Math.hypot(...to), o = [to[0] / l, to[1] / l], p = (u: number, h: number, d: number) => v3(x - o[1] * u + o[0] * d, y + h, z + o[0] * u + o[1] * d), HALF = 0.9;
  const slat = (h: number, d: number, high: number, deep: number) => kit.loft([p(-HALF, h, d - deep), p(HALF, h, d - deep), p(HALF, h, d + deep), p(-HALF, h, d + deep)], [p(-HALF, h + high, d - deep), p(HALF, h + high, d - deep), p(HALF, h + high, d + deep), p(-HALF, h + high, d + deep)], [true, true]);
  kit.material = 'timberDark';
  if (detail) { slat(0.4, 0, 0.05, 0.22); slat(0.55, -0.27, 0.28, 0.03); } else { for (let i = 0; i < 5; i++) slat(0.41, -0.18 + i * 0.09, 0.035, 0.035); for (let i = 0; i < 3; i++) slat(0.53 + i * 0.11, -0.25 - i * 0.025, 0.085, 0.016); }
  kit.material = 'iron';
  for (const u of detail ? [0] : [-0.55, 0.55]) { kit.loft([p(u - 0.04, -0.15, -0.2), p(u + 0.04, -0.15, -0.2), p(u + 0.04, -0.15, 0.2), p(u - 0.04, -0.15, 0.2)], [p(u - 0.04, 0.41, -0.2), p(u + 0.04, 0.41, -0.2), p(u + 0.04, 0.41, 0.2), p(u - 0.04, 0.41, 0.2)]); if (!detail) kit.beam(p(u, 0.38, -0.23), p(u, 0.85, -0.32), 0.05, 0.03, p(0, 0, 1).sub(p(0, 0, 0))); }
}

export const almeidaSquare: Builder = (kit, m, ground, detail) => {
  const a = m.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), here = ([x, z]: readonly number[]): P => [(x - m.at[0]) * oz - (z - m.at[1]) * ox, (x - m.at[0]) * ox + (z - m.at[1]) * oz], way = ([x, z]: P): P => [x * oz - z * ox, x * ox + z * oz];
  // the height of the square's own paving, which ways.ts lays in the same small cells
  const paved = bedOf((X, Z) => ground(...here([X, Z])), liftOf(SQUARE, detail), 2), bed: Ground = (x, z) => paved(m.at[0] + x * oz + z * ox, m.at[1] - x * ox + z * oz);
  wall(kit, ground, detail);
  bust(kit, v3(X, ALMEIDA.slab, Z), detail, 'bronze');
  if (detail === 2) return;
  for (const [half, line] of BANDS) { kit.material = 'settsDark'; band(kit, line.map(here), half, (x, z) => bed(x, z) + 0.035); }
  kit.material = 'kerb'; band(kit, KERB.map(here), 0.13, (x, z) => bed(x, z) + 0.05);
  kit.material = 'earth'; { const ring = EARTH.map(here), c: P = [ring.reduce((s, p) => s + p[0], 0) / ring.length, ring.reduce((s, p) => s + p[1], 0) / ring.length], t = (p: P) => v3(p[0], bed(p[0], p[1]) + 0.04, p[1]); ring.forEach((p, i) => kit.tri(t(c), t(p), t(ring[(i + 1) % ring.length]), UP)); }
  for (const p of POSTS) {
    const [x, z] = here(p), y = bed(x, z), n = detail ? 5 : 12; kit.material = 'iron';
    if (detail) { turned(kit, x, z, [[0.07, y - 0.2], [0.07, y + 0.68], [0, y + 0.7]], n); continue; }
    swept(kit, Array.from({ length: 24 }, (_, i) => { const r = i % 2 ? 0.062 : 0.072, q = i * Math.PI / 12; return [x + Math.cos(q) * r, z + Math.sin(q) * r]; }), [[0, y - 0.2], [0, y + 0.58]]);
    turned(kit, x, z, [[0.066, y + 0.56], [0.066, y + 0.61], [0.085, y + 0.62], [0.085, y + 0.66], [0.07, y + 0.69], [0, y + 0.7]], n);
    // a little gilt shield to the roadway
    const [u, w] = [p[0] - 14, p[1] + 497], l = Math.hypot(u, w), [dx, dz] = way([u / l, w / l]), s = (b: number, h: number, d: number) => v3(x + dx * d - dz * b, y + h, z + dz * d + dx * b), out = v3(dx, 0, dz);
    kit.material = 'gold'; kit.quad(s(-0.045, 0.43, 0.08), s(0.045, 0.43, 0.08), s(0.045, 0.53, 0.08), s(-0.045, 0.53, 0.08), out); kit.tri(s(-0.045, 0.43, 0.08), s(0.045, 0.43, 0.08), s(0, 0.37, 0.08), out);
  }
  for (const b of BENCHES) {
    const at = here(b.at); bench(kit, at, way(b.to), bed(...at), detail);
    const [p, q] = b.frame.map(here), y = Math.max(bed(...p), bed(...q)) + 2; kit.material = 'white';
    for (const [x, z] of [p, q]) swept(kit, ngon(x, z, 0.03, detail ? 4 : 6), [[0, bed(x, z) - 0.2], [0, y]]);
    kit.beam(v3(p[0], y, p[1]), v3(q[0], y, q[1]), 0.04, 0.04, UP);
  }
  for (const b of STONES) {
    const [x, z] = here(b.at), [dx, dz] = way(b.to), y = bed(x, z), ring = (u: number, d: number, h: number) => [[-u, -d], [u, -d], [u, d], [-u, d]].map(([s, e]) => v3(x - dz * s + dx * e, y + h, z + dx * s + dz * e));
    kit.material = 'stone'; kit.loft(ring(0.16, 0.1, -0.2), ring(0.16, 0.1, 0.33)); kit.loft(ring(0.25, 0.14, 0.33), ring(0.25, 0.14, 0.93), [true, true]);
  }
};
