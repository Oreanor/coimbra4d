import { jet } from '../flow.ts';
import { rect, swept, UP, v3, type MeshKit, type Plan } from './medievalKit.ts';
import { flat } from './medievalParts.ts';
import { footOf } from './modernParts.ts';
import type { Builder } from '../build.ts';

// The Fonte Nova, the fountain of the Jews: the stone front of 1725, on the three places where the years of the app find it.
//   KNOWN: its form, off three photographs of 1958 (sites/coimbra-timeline/images/gaps1, gaps1-117 to 119) and one in colour (A' Cerca de Coimbra, 12 May 2022); SIPA describes it part by part.
//   RESTORED: its measures, by the bicycle beside it in the photograph gaps1-117, good to about 10 %; the water chamber behind it, a square of some 4.5 m on the survey of 1873-74.
//   GUESSED: how the chamber looked and how high it was; that the trough of 1958 is like the older one; the size and the pattern of the wall of tiles behind it today (blue and white, set in a geometrical way: Lemos 2004).
//   LEFT OUT: two half rings before it on the plans of the 1870s, for nothing says what they were.

/** The middle of the front, up from the ground, m. */
const PLINTH = 1.22, CAPITAL = 3.06, FRIEZE = 3.62, CORNICE = 4.0, GABLE = 4.17, APEX = 4.98;
const Z = v3(0, 0, 1);
type P = readonly [number, number];

/** A slab in the plane of the front with any convex outline, its edge and its face. */
function plate(kit: MeshKit, line: readonly P[], z0: number, z1: number) {
  const mx = line.reduce((s, p) => s + p[0], 0) / line.length, my = line.reduce((s, p) => s + p[1], 0) / line.length;
  line.forEach((a, i) => { const b = line[(i + 1) % line.length]; kit.quad(v3(a[0], a[1], z0), v3(b[0], b[1], z0), v3(b[0], b[1], z1), v3(a[0], a[1], z1), v3((a[0] + b[0]) / 2 - mx, (a[1] + b[1]) / 2 - my, 0)); kit.tri(v3(mx, my, z1), v3(a[0], a[1], z1), v3(b[0], b[1], z1), Z); });
}
const oval = (x: number, y: number, a: number, b: number, n: number, square = 1): P[] => Array.from({ length: n }, (_, i) => { const t = (i + 0.5) / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); return [x + a * Math.sign(c) * Math.abs(c) ** square, y + b * Math.sign(s) * Math.abs(s) ** square]; });
/** The rolled end of a scroll: a drum lying across the wall with a smaller one on its face. */
function volute(kit: MeshKit, x: number, y: number, r: number, back: number, front: number, detail: number) {
  plate(kit, oval(x, y, r, r, detail ? 7 : r > 0.12 ? 12 : 8), back, front);
  if (!detail) { if (r > 0.12) plate(kit, oval(x, y, r * 0.66, r * 0.66, 10), front, front + 0.025); plate(kit, oval(x, y, r * 0.34, r * 0.34, 6), front, front + 0.05); }
}

function front(kit: MeshKit, foot: number, detail: number, runs: boolean) {
  const back = -0.6;
  // the plain course under all of it, its string, the wall between the pilasters
  kit.material = 'limeGrey'; kit.box(0, back / 2, foot, PLINTH, 3.32, -back / 2);
  kit.material = 'limeOld'; kit.box(0, back / 2 + 0.03, PLINTH, PLINTH + 0.07, 3.34, 0.03 - back / 2);
  kit.box(0, back / 2 - 0.02, PLINTH, FRIEZE, 1.3, -back / 2 - 0.02);
  for (const s of [-1, 1]) {
    const x = s * 1.14;
    if (detail < 2) swept(kit, rect(x - 0.18, back, x + 0.18, 0.12), [[0.05, foot], [0.05, PLINTH], [0.075, PLINTH], [0.075, PLINTH + 0.07], [0.04, PLINTH + 0.1], [0.04, PLINTH + 0.14], [0, PLINTH + 0.18], [0, CAPITAL], [0.03, CAPITAL + 0.02], [0.03, CAPITAL + 0.07], [0.095, CAPITAL + 0.16], [0.095, CAPITAL + 0.22], [0, CAPITAL + 0.22], [0, FRIEZE]], false);
    else kit.box(x, (back + 0.12) / 2, foot, FRIEZE, 0.18, (0.12 - back) / 2);
  }
  // entablature, stepping out over the pilasters
  const beam: P[] = [[0, FRIEZE], [0.04, FRIEZE], [0.07, FRIEZE + 0.1], [0.02, FRIEZE + 0.12], [0.02, CORNICE], [0.07, CORNICE + 0.06], [0.125, CORNICE + 0.11], [0.125, GABLE]];
  const bold = detail === 2 ? [beam[0], [0.09, CORNICE] as P, [0.17, GABLE] as P] : beam;
  swept(kit, rect(-1.32, back, 1.32, 0), bold.map((p): [number, number] => [...p])); if (detail < 2) for (const s of [-1, 1]) swept(kit, rect(s * 1.14 - 0.19, back, s * 1.14 + 0.19, 0.13), beam.map((p): [number, number] => [...p]));
  // the gable
  plate(kit, [[-1.4, GABLE], [1.4, GABLE], [0.1, APEX], [-0.1, APEX]], back, 0.06);
  // wings: a scroll lying against each pilaster, high by it and low outside
  const n = detail === 2 ? 2 : detail ? 4 : 9, rim = Array.from({ length: n + 1 }, (_, i): P => { const t = i / n; return [1.33 + 0.98 * t, 1.99 + 0.6 * (1 - t) ** 2.1]; });
  for (const s of [-1, 1]) {
    kit.material = 'limeOld';
    for (let i = 0; i < n; i++) {
      const [a, b] = [rim[i], rim[i + 1]], q = (p: P, y: number, z: number) => v3(s * p[0], y, z);
      kit.quad(q(a, PLINTH, 0), q(b, PLINTH, 0), q(b, b[1], 0), q(a, a[1], 0), Z); kit.quad(q(a, a[1], back), q(b, b[1], back), q(b, b[1], 0), q(a, a[1], 0), UP);
      if (!detail) kit.beam(q(a, a[1] - 0.05, 0.02), q(b, b[1] - 0.05, 0.02), 0.09, 0.05, Z);
    }
    kit.box(s * 1.9, back / 2 + 0.02, PLINTH, 1.66, 0.56, 0.02 - back / 2); kit.box(s * 2.4, back / 2, PLINTH, 1.94, 0.09, -back / 2);
    if (detail < 2) { volute(kit, s * 1.49, 2.6, 0.15, back, 0.06, detail); volute(kit, s * 2.4, 1.89, 0.2, back, 0.06, detail); }
    if (!detail) { kit.material = 'limeGrey'; kit.box(s * 1.87, 0.02, 1.36, 1.56, 0.46, 0.03); }
    // the pedestal at the end and its little pyramid
    kit.material = 'limeOld'; const c = s * 3.06;
    kit.box(c, back / 2 + 0.03, PLINTH, 2.12, 0.19, 0.03 - back / 2);
    if (detail < 2) {
      swept(kit, rect(c - 0.19, back, c + 0.19, 0.06), [[0, 2.1], [0.04, 2.15], [0.07, 2.2], [0.07, 2.27], [0.02, 2.31]]);
      kit.material = 'limeGrey'; const m = (back + 0.16) / 2;
      swept(kit, rect(c - 0.16, m - 0.16, c + 0.16, m + 0.16), [[-0.05, 2.33], [-0.05, 2.38], [0, 2.42], [-0.13, 2.84], [-0.15, 2.86]]); if (!detail) kit.box(c, m, 2.85, 2.93, 0.035, 0.035);
    } else kit.box(c, back / 2, 2.12, 2.6, 0.14, 0.14);
  }
  if (detail === 2) { kit.material = 'limeGrey'; kit.box(0, 0.05, GABLE, 5.6, 0.4, 0.1); return; }
  const many = detail ? 8 : 18;
  // the lying cartouche with the words of 1725
  kit.material = 'limeGrey'; plate(kit, oval(0, 2.27, 0.66, 0.33, many, 0.8), 0, 0.07); if (!detail) for (const [x, y] of [[-0.6, 2.5], [0.6, 2.5], [-0.62, 2.05], [0.62, 2.05]] as const) volute(kit, x, y, 0.09, 0, 0.09, 0);
  kit.material = 'limeOld'; plate(kit, oval(0, 2.27, 0.54, 0.22, many, 0.7), 0.07, 0.095);
  // the arms of the town: the crowned lady in a cup
  kit.material = 'limeGrey'; plate(kit, oval(0, 3.08, 0.36, 0.5, many, 0.55), 0, 0.09);
  if (!detail) {
    for (const s of [-1, 1]) for (const [y, r] of [[2.68, 0.1], [2.96, 0.07], [3.2, 0.07], [3.48, 0.1]] as const) volute(kit, s * 0.31, y, r, 0, 0.11, 0);
    kit.material = 'limeSmoke'; plate(kit, oval(0, 3.08, 0.23, 0.35, 12, 0.5), 0.09, 0.095);
    kit.material = 'limeOld'; plate(kit, [[-0.07, 2.78], [0.07, 2.78], [0.03, 2.88], [0.14, 3.02], [-0.14, 3.02], [-0.03, 2.88]], 0.095, 0.13); plate(kit, [[-0.09, 3.02], [0.09, 3.02], [0.06, 3.22], [-0.06, 3.22]], 0.095, 0.14); plate(kit, oval(0, 3.28, 0.045, 0.06, 8), 0.095, 0.15); plate(kit, [[-0.05, 3.33], [0.05, 3.33], [0.07, 3.4], [-0.07, 3.4]], 0.095, 0.14);
  }
  // the royal arms break the gable, a closed crown over them
  kit.material = 'limeGrey'; plate(kit, oval(0, 4.72, 0.4, 0.54, many, 0.6), -0.1, 0.17);
  if (!detail) {
    for (const s of [-1, 1]) for (const [y, r] of [[4.32, 0.13], [4.62, 0.08], [4.9, 0.08], [5.1, 0.11]] as const) volute(kit, s * 0.34, y, r, -0.1, 0.19, 0);
    kit.material = 'limeOld'; plate(kit, [[-0.2, 5.02], [-0.2, 4.6], [-0.1, 4.46], [0, 4.41], [0.1, 4.46], [0.2, 4.6], [0.2, 5.02]], 0.17, 0.22);
    kit.material = 'limeGrey'; plate(kit, [[-0.13, 4.94], [-0.13, 4.64], [0, 4.52], [0.13, 4.64], [0.13, 4.94]], 0.22, 0.24);
  }
  kit.material = 'limeOld'; plate(kit, [[-0.27, 5.18], [0.27, 5.18], [0.34, 5.34], [0.21, 5.47], [-0.21, 5.47], [-0.34, 5.34]], -0.12, 0.2); plate(kit, oval(0, 5.54, 0.08, 0.11, detail ? 6 : 10), -0.05, 0.1);
  // two masks under shells, a spout in each mouth
  for (const s of [-1, 1]) {
    const x = s * 0.62;
    kit.material = 'limeGrey'; plate(kit, oval(x, 1.5, 0.25, 0.34, detail ? 7 : 12), 0, 0.1);
    if (detail) continue;
    // the ribs of the shell, the cheeks, brow, nose and beard
    for (let k = -3; k <= 3; k++) { const a = k * 0.42; kit.beam(v3(x + Math.sin(a) * 0.05, 1.6 + Math.cos(a) * 0.05, 0.15), v3(x + Math.sin(a) * 0.29, 1.62 + Math.cos(a) * 0.29, 0.06), 0.085, 0.07, Z, [true, true]); }
    kit.material = 'limeOld'; plate(kit, oval(x, 1.42, 0.17, 0.2, 10), 0.1, 0.17); kit.box(x, 0.17, 1.5, 1.54, 0.13, 0.035); kit.box(x, 0.18, 1.38, 1.5, 0.028, 0.045); for (const e of [-1, 1]) { plate(kit, oval(x + e * 0.09, 1.4, 0.05, 0.05, 7), 0.17, 0.2); volute(kit, x + e * 0.21, 1.3, 0.07, 0, 0.13, 0); }
    kit.material = 'dark'; plate(kit, oval(x, 1.31, 0.05, 0.028, 7), 0.17, 0.175);
    kit.material = 'iron'; kit.beam(v3(x, 1.31, 0.1), v3(x, 1.29, 0.32), 0.045, 0.045, UP, [true, true]);
    if (runs) jet(kit, v3(x, 1.29, 0.32), v3(x, 0.7, 0.5), 0.32);
  }
}

/** A trough as wide as the front, its outer corners round, its rim a roll. */
function trough(kit: MeshKit, foot: number, detail: number) {
  const W = 2.84, out = 1.08, r = 0.3, n = detail ? 1 : 5, plan: Plan = [[-W, -0.05], ...Array.from({ length: n + 1 }, (_, i): [number, number] => { const a = Math.PI - i / n * Math.PI / 2; return [-W + r + r * Math.cos(a), out - r + r * Math.sin(a)]; }), ...Array.from({ length: n + 1 }, (_, i): [number, number] => { const a = Math.PI / 2 - i / n * Math.PI / 2; return [W - r + r * Math.cos(a), out - r + r * Math.sin(a)]; }), [W, -0.05]];
  kit.material = 'limeAsh'; swept(kit, plan, detail ? [[0, foot], [0, 0.82], [-0.2, 0.82], [-0.2, 0.6]] : [[0.02, foot], [0.02, 0.1], [0, 0.12], [0, 0.68], [0.04, 0.71], [0.055, 0.76], [0.03, 0.81], [-0.02, 0.83], [-0.17, 0.83], [-0.2, 0.8], [-0.2, 0.55]], false);
  kit.material = 'water'; flat(kit, [-W + 0.15, 0, W - 0.15, out - 0.15], 0.7);
}

/** maskFountain. The front stands on the line of `at`, its trough before it. Behind it: till it was moved the water's chamber of 1749, since 1986 the tiled wall and landing of the Montarroio steps. */
const maskFountain: Builder = (kit, it, ground, detail, year) => {
  const today = year >= 1986, foot = footOf(ground, [-3.4, -1, 3.4, 1.2]);
  front(kit, foot, detail, !today); trough(kit, foot, detail);
  const d = Number(it.look?.deep ?? 0);
  if (d) {
    const a = 2.2, low = footOf(ground, [-a, -0.6 - d, a, -0.6]), z0 = -0.6 - d;
    kit.material = 'rough'; kit.box(0, (z0 - 0.6) / 2, low, 2.55, a, d / 2);
    // a roof of stone slabs, two slopes
    kit.material = 'stoneOld'; for (const s of [-1, 1]) { kit.quad(v3(s * (a + 0.1), 2.5, z0 - 0.1), v3(s * (a + 0.1), 2.5, -0.6), v3(0, 3.15, -0.6), v3(0, 3.15, z0 - 0.1), v3(s * 0.3, 1, 0)); }
    kit.tri(v3(-a - 0.1, 2.5, z0 - 0.1), v3(a + 0.1, 2.5, z0 - 0.1), v3(0, 3.15, z0 - 0.1), v3(0, 0, -1));
    if (!detail) { kit.material = 'timber'; kit.box(a, z0 + 1.2, 0.9, 2.2, 0.03, 0.4); }
  }
  if (today) {
    const L = 6.6, edge = 2.6, low = footOf(ground, [-L, -1.1, L, edge]);
    kit.material = 'paving'; kit.box(0, (edge - 1.1) / 2, low, 0, L, (edge + 1.1) / 2);
    kit.material = 'white'; kit.box(0, -0.85, low, 5.2, L, 0.25);
    kit.material = 'limeGrey'; kit.box(0, -0.85, 5.2, 5.34, L + 0.06, 0.32);
    // tiles, blue on white: their real pattern is not known to us
    if (detail < 2) { kit.material = 'blue'; for (const y of [0.35, 4.85]) kit.box(0, -0.6, y, y + 0.16, L - 0.12, 0.012); for (const s of [-1, 1]) for (const x of [3.5, 6.4]) kit.box(s * x, -0.6, 0.51, 4.85, 0.08, 0.012); if (!detail) for (const s of [-1, 1]) for (const m of [4.2, 5.7]) for (let k = 0; k < 6; k++) { const y = 0.98 + k * 0.68, x = s * m; kit.quad(v3(x - 0.42, y, -0.585), v3(x, y - 0.3, -0.585), v3(x + 0.42, y, -0.585), v3(x, y + 0.3, -0.585), Z); } }
  }
};

/** The medieval spring is documented only as a boundary. A low stone
 * catchment is conjectural, independent of the later armorial facade. */
const ribelaSpring: Builder = (kit, _it, ground, detail) => {
  const foot = footOf(ground, [-1.75, -2.1, 1.75, 0]);
  // The rendered valley cuts across the DEM samples used to settle the
  // monument. Keep the water plane above the high edge, the foot below it.
  const base = Math.max(...[-1.4,0,1.4].flatMap(x => [-1.5,-.75,0].map(z => ground(x,z)))) - .26;
  kit.material = 'wallRough';
  kit.box(0, -1.78, foot, base + 1.61, 1.67, 0.28);
  kit.material = 'limeGrey';
  kit.box(0, -1.78, base + 1.61, base + 1.76, 1.75, 0.32);
  kit.box(0, -0.75, foot, base + 0.18, 1.4, 0.75);
  // Return the lip around the open basin, including the inside face.
  kit.material = 'limeAsh';
  const rim: Plan = detail ? [[0,0.17],[0,0.64],[-0.18,0.64],[-0.18,0.39]]
      : [[0,0.17],[0,0.55],[0.02,0.59],[-0.01,0.64],[-0.16,0.64],[-0.18,0.61],[-0.18,0.39]];
  swept(kit, [[-1.36,-1.5],[-1.36,-0.19],[-1.21,-0.04],[1.21,-0.04],[1.36,-0.19],[1.36,-1.5]],
    rim.map(([x,y]) => [x,base + y]), false);
  kit.material = 'water';
  flat(kit, [-1.19, -1.5, 1.19, -0.21], base + 0.51);
  if (detail === 2) return;
  kit.material = 'limeOld';
  kit.box(0, -1.475, base + 0.87, base + 1.31, 0.28, 0.055);
  kit.box(0, -1.27, base + 0.96, base + 1.045, 0.125, 0.165);
  for (const side of [-1, 1]) kit.box(side * 0.1, -1.27, base + 1.045, base + 1.12, 0.025, 0.165);
  kit.material = 'dark';
  kit.box(0, -1.418, base + 1.045, base + 1.14, 0.07, 0.006);
  kit.material = 'water';
  flat(kit, [-0.075, -1.42, 0.075, -1.105], base + 1.065);
  if (!detail) jet(kit, v3(0, base + 1.065, -1.11), v3(0, base + 0.51, -0.72), 0.23);
};

export const FONTE_NOVA_KINDS: Record<string, Builder> = { ribelaSpring, maskFountain };
