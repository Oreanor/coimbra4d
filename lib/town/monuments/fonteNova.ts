import { jet } from '../flow.ts';
import { rect, swept, v3, type MeshKit, type Plan } from './medievalKit.ts';
import { flat } from './medievalParts.ts';
import { footOf } from './modernParts.ts';
import { ball } from './cruzArms.ts';
import { masks, mirrored, royalArms, scroll, SPOUT, tablet, townArms } from './fonteNovaCarving.ts';
import type { Builder, Detail } from '../build.ts';

// The Fonte Nova, the fountain of the Jews: the stone front of 1725, on the three places where the years of the app find it.
//   KNOWN: its form and its measures, off three photographs of 1958 (sites/coimbra-timeline/images/gaps1, gaps1-117 to 119) and a street view of June 2026, whose cameras
//     were solved together from forty points of the front (sites/coimbra-timeline/dossiers/fonte-nova.md); SIPA describes it part by part. Today's niche and its tiles off the same view,
//     their heights off the laser survey of 2024.
//   GUESSED: how the chamber of 1749 behind it looked and how high it was; that the trough, the iron spouts and the plain gable of 1958 are those of the years before.
//   LEFT OUT: two half rings before it on the plans of the 1870s, for nothing says what they were; the words of the tablet; grass and stains.

/** Heights over the ground, m: the string over the plain foot, the capitals, the architrave, the frieze, the cornice. */
const STRING = 1.24, CAPITAL = 3.17, ARCHITRAVE = 3.62, CORNICE = 4.0, GABLE = 4.205;
/** The pilasters: their middle, half their width, how far they stand out. */
const PILASTER = { mid: 1.135, half: 0.155, out: 0.12 }, BACK = -0.6;
const Z = v3(0, 0, 1);
type P = readonly [number, number];

/** A slab in the plane of the front with any convex outline, its edge and its face; `back`: it is seen from behind too. */
function plate(kit: MeshKit, line: readonly P[], z0: number, z1: number, back = false) {
  const mx = line.reduce((s, p) => s + p[0], 0) / line.length, my = line.reduce((s, p) => s + p[1], 0) / line.length;
  line.forEach((a, i) => { const b = line[(i + 1) % line.length]; kit.quad(v3(a[0], a[1], z0), v3(b[0], b[1], z0), v3(b[0], b[1], z1), v3(a[0], a[1], z1), v3((a[0] + b[0]) / 2 - mx, (a[1] + b[1]) / 2 - my, 0)); kit.tri(v3(mx, my, z1), v3(a[0], a[1], z1), v3(b[0], b[1], z1), Z); if (back) kit.tri(v3(mx, my, z0), v3(b[0], b[1], z0), v3(a[0], a[1], z0), v3(0, 0, -1)); });
}
const oval = (x: number, y: number, a: number, b: number, n: number, square = 1): P[] => Array.from({ length: n }, (_, i) => { const t = (i + 0.5) / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); return [x + a * Math.sign(c) * Math.abs(c) ** square, y + b * Math.sign(s) * Math.abs(s) ** square]; });
const box = (kit: MeshKit, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => kit.box((x0 + x1) / 2, (z0 + z1) / 2, y0, y1, Math.abs(x1 - x0) / 2, (z1 - z0) / 2);

/** The wings' upper edge and the lower edge of the band along it, from the pilaster out. */
const SWEEP: readonly (readonly [P, P])[] = [[[1.29, 2.42], [1.29, 2.42]], [[1.4, 2.4], [1.33, 2.4]], [[1.53, 2.335], [1.4, 2.3]], [[1.61, 2.265], [1.49, 2.22]], [[1.72, 2.19], [1.62, 2.13]], [[1.84, 2.135], [1.76, 2.055]], [[1.98, 2.09], [1.93, 2.0]], [[2.14, 2.06], [2.1, 1.97]], [[2.28, 2.04], [2.24, 1.955]], [[2.4, 2.02], [2.34, 1.95]]];

function front(kit: MeshKit, foot: number, detail: Detail, today: boolean) {
  const { mid, half, out } = PILASTER, near = detail === 0;
  // the plain foot, its string, the wall between the pilasters
  kit.material = 'limeGrey'; for (const s of [-1, 1]) box(kit, s * 0.95, s * 2.72, foot, STRING, BACK, 0.09);
  kit.material = 'limeOld'; for (const s of [-1, 1]) box(kit, s * 1.28, s * 2.72, STRING, STRING + 0.1, BACK, 0.14);
  box(kit, -1, 1, foot, ARCHITRAVE, BACK, 0);
  for (const s of [-1, 1]) {
    const x = s * mid;
    if (detail < 2) swept(kit, rect(x - half, BACK, x + half, out), near ? [[0.07, foot], [0.07, STRING], [0.1, STRING], [0.1, 1.325], [0.085, 1.34], [0.085, 1.385], [0.055, 1.4], [0.06, 1.42], [0.03, 1.445], [0, 1.455], [0, CAPITAL], [0.022, 3.18], [0.022, 3.205], [0.008, 3.21], [0.008, 3.235], [0.05, 3.25], [0.06, 3.285], [0.095, 3.3], [0.095, 3.355], [0.01, 3.365], [0.01, ARCHITRAVE]] : [[0.08, foot], [0.08, 1.4], [0, 1.45], [0, CAPITAL], [0.095, 3.3], [0.095, 3.36], [0, 3.36], [0, ARCHITRAVE]], false);
    else kit.box(x, (BACK + out) / 2, foot, ARCHITRAVE, half, (out - BACK) / 2);
  }
  // entablature, stepping out over the pilasters
  const beam: P[] = near ? [[0, ARCHITRAVE], [0.03, ARCHITRAVE], [0.03, 3.675], [0.05, 3.68], [0.05, 3.745], [0.06, 3.755], [0.085, 3.79], [0.085, 3.825], [0.01, 3.835], [0.01, CORNICE], [0.035, 4.01], [0.05, 4.05], [0.06, 4.055], [0.07, 4.085], [0.115, 4.115], [0.12, 4.13], [0.135, 4.135], [0.135, GABLE]] : detail === 1 ? [[0, ARCHITRAVE], [0.06, 3.75], [0.085, 3.825], [0.01, 3.84], [0.01, CORNICE], [0.135, 4.13], [0.135, GABLE]] : [[0, ARCHITRAVE], [0.05, CORNICE], [0.135, GABLE]];
  swept(kit, rect(-mid - half, BACK, mid + half, detail === 2 ? 0.06 : 0), beam.map((p): [number, number] => [...p])); if (detail < 2) for (const s of [-1, 1]) swept(kit, rect(s * mid - half, BACK, s * mid + half, out), beam.map((p): [number, number] => [...p]));
  // the gable: till it was moved a plain slab, today between two raking cornices, the arms between their ends
  if (!today || detail === 2) plate(kit, [[-1.39, GABLE], [1.39, GABLE], [0.24, 5.01], [-0.24, 5.01]], -0.35, 0.04, !today);
  else {
    plate(kit, [[-1.3, GABLE], [1.3, GABLE], [0.3, 4.7], [-0.3, 4.7]], -0.35, 0.03);
    const top = (u: number, less: number) => 4.86 - less - (u - 0.41) * 0.478, at = (less: number) => 0.41 + (4.86 - less - GABLE) / 0.478;
    for (const s of [-1, 1]) for (const [a, b, d] of near ? [[0, 0.05, 0.255], [0.05, 0.165, 0.235], [0.165, 0.2, 0.18], [0.2, 0.325, 0.16], [0.325, 0.41, 0.09]] as const : [[0, 0.18, 0.25], [0.18, 0.41, 0.15]] as const) { const end = Math.min(1.56, at(a)), low = at(b), line: P[] = [[0.33, top(0.33, a)], [end, Math.max(GABLE, top(end, a))], ...(end === 1.56 && a === 0 ? [[1.56, Math.max(GABLE, top(1.56, b))] as P] : []), [Math.min(low, 1.56), GABLE], [0.33, top(0.33, b)]]; plate(kit, line.map(([x, y]): P => [s * x, y]), a ? 0 : -0.35, d); }
  }
  // the wings: a scroll lying against each pilaster, high by it and low outside, on a block with a sunk panel
  const sweep = detail === 2 ? [SWEEP[0], SWEEP[3], SWEEP[9]] : near ? SWEEP : SWEEP.filter((_, i) => i % 3 === 0);
  for (const s of [-1, 1]) {
    kit.material = 'limeOld'; const q = (p: P, y: number, z: number) => v3(s * p[0], y, z);
    for (let i = 0; i < sweep.length - 1; i++) {
      const [[a, c], [b, d]] = [sweep[i], sweep[i + 1]];
      kit.quad(q(a, 1.6, 0.06), q(b, 1.6, 0.06), q(b, b[1], 0.06), q(a, a[1], 0.06), Z); kit.quad(q(a, a[1], BACK), q(b, b[1], BACK), q(b, b[1], near ? 0.115 : 0.06), q(a, a[1], near ? 0.115 : 0.06), v3(s * 0.3, 1, 0)); if (!today) kit.quad(q(b, 1.6, BACK), q(a, 1.6, BACK), q(a, a[1], BACK), q(b, b[1], BACK), v3(0, 0, -1));
      if (near) { kit.quad(q(c, c[1], 0.11), q(d, d[1], 0.11), q(b, b[1], 0.115), q(a, a[1], 0.115), Z); kit.quad(q(c, c[1], 0.06), q(d, d[1], 0.06), q(d, d[1], 0.11), q(c, c[1], 0.11), v3(-s * 0.3, -1, 0)); }
    }
    box(kit, s * 1.28, s * 2.566, STRING + 0.1, 1.66, BACK, 0.115);
    for (const [x, y, r, k] of [[1.478, 2.505, 0.135, 1], [2.39, 1.838, 0.18, 1.15]] as const) {
      plate(kit, oval(s * x, y, r, r, near ? 20 : detail ? 8 : 6), BACK, near ? 0.09 : 0.12, !today); if (!near) continue;
      const f = mirrored({ kit, out: Z, at: (u, h, z) => v3(u, h, z) }, s); scroll(f, [], [x, y, 0.088], r, x < 2 ? -120 : 110, x < 2 ? 1 : -1, 2.2 * k, r * 0.15, 0.02, 34, 5, 0.3);
    }
    if (near) {
      box(kit, s * 1.28, s * 2.25, 1.66, 1.747, 0, 0.085);
      for (const [x0, x1, y0, y1] of [[1.36, 2.566, 1.34, 1.412], [1.36, 2.566, 1.56, 1.66], [1.3, 1.37, 1.34, 1.66], [2.49, 2.566, 1.412, 1.56]] as const) box(kit, s * x0, s * x1, y0, y1, 0.1, 0.135);
    }
    // the pedestal at the end and its little pyramid
    const c = s * 2.925;
    if (detail < 2) {
      swept(kit, rect(c - 0.2, BACK, c + 0.2, 0.15), near ? [[0.03, foot], [0.03, STRING], [0.06, STRING], [0.06, 1.335], [0.045, 1.34], [0.045, 1.41], [0.02, 1.44], [0, 1.46], [0, 2], [0.02, 2.005], [0.025, 2.045], [0.05, 2.08], [0.062, 2.085], [0.062, 2.165], [-0.01, 2.175], [-0.01, 2.27], [-0.05, 2.285], [-0.05, 2.3]] : [[0.03, foot], [0.03, 1.4], [0, 1.45], [0, 2], [0.06, 2.09], [0.06, 2.165], [-0.01, 2.17], [-0.01, 2.28]]);
      if (near) for (const [x0, x1, y0, y1] of [[-0.14, 0.14, 1.9, 1.925], [-0.14, 0.14, 1.53, 1.555], [-0.14, -0.115, 1.555, 1.9], [0.115, 0.14, 1.555, 1.9]] as const) box(kit, c + x0, c + x1, y0, y1, 0.14, 0.165);
      const m = -0.05; swept(kit, rect(c - 0.1, m - 0.1, c + 0.1, m + 0.1), near ? [[0, 2.26], [0, 2.32], [0.02, 2.33], [0.02, 2.355], [-0.005, 2.365], [-0.005, 2.39], [0.045, 2.415], [0.045, 2.43], [-0.068, 2.79], [-0.085, 2.8]] : [[0, 2.26], [0, 2.38], [0.045, 2.42], [-0.08, 2.82]]);
      if (near) ball({ kit, out: Z, at: (u, y, z) => v3(u, y, z) }, v3(c, 2.825, m), 0.038, 8, 5);
    } else { kit.box(c, BACK / 2 + 0.08, foot, 2.17, 0.22, 0.08 - BACK / 2); kit.box(c, -0.05, 2.17, 2.75, 0.09, 0.09); }
  }
  if (near) {
    townArms(kit, 0); royalArms(kit, 0.04); tablet(kit, 0); masks(kit, 0, !today); if (today) return;
    // the rough back of the king's arms, over the gable
    kit.material = 'limeGrey'; plate(kit, [[-0.34, 4.7], [0.34, 4.7], [0.34, 5.16], [-0.34, 5.16]], -0.2, -0.05, true); plate(kit, [[-0.27, 5.16], [0.27, 5.16], [0.385, 5.32], [0.36, 5.4], [0.24, 5.47], [0.07, 5.52], [-0.07, 5.52], [-0.24, 5.47], [-0.36, 5.4], [-0.385, 5.32]], -0.2, -0.05, true); return;
  }
  kit.material = 'limeGrey'; plate(kit, [[-0.3, GABLE], [0.3, GABLE], [0.37, 4.6], [0.35, 5.17], [-0.35, 5.17], [-0.37, 4.6]], -0.08, 0.14, !today); plate(kit, [[-0.25, 5.17], [0.25, 5.17], [0.38, 5.31], [0.3, 5.43], [0.09, 5.53], [-0.09, 5.53], [-0.3, 5.43], [-0.38, 5.31]], -0.08, detail === 1 ? 0.24 : 0.14, !today); kit.box(0, 0, 5.5, 5.79, 0.08, 0.08);
  if (detail === 2) return;
  // a little way off: the arms, the tablet and the masks as low boards
  plate(kit, oval(0, 3.17, 0.33, 0.5, 8, 0.4), 0, 0.08); plate(kit, oval(0, 2.345, 0.59, 0.25, 8, 0.7), 0, 0.08);
  for (const s of [-1, 1]) { const x = s * SPOUT.at; plate(kit, oval(x, 1.45, 0.25, 0.23, 8), 0, 0.1); plate(kit, oval(x, 1.8, 0.24, 0.18, 8), 0, 0.12); kit.box(x, 0.13, 1.5, 1.64, 0.03, 0.05); }
  kit.material = 'limeOld'; plate(kit, [[-0.2, 5.15], [-0.2, 4.7], [0, 4.56], [0.2, 4.7], [0.2, 5.15]], 0.14, 0.17); plate(kit, [[-0.19, 3.49], [-0.19, 3.05], [0, 2.9], [0.19, 3.05], [0.19, 3.49]], 0.08, 0.095);
}

/** A trough between the pedestals, its outer corners round, its rim a roll. Water runs into it from both masks. */
const TROUGH = { half: 2.66, out: 1.08, rim: 0.9, water: 0.73 };
function trough(kit: MeshKit, foot: number, detail: Detail, today: boolean) {
  const { half: W, out, rim, water } = TROUGH, r = 0.25, n = detail ? 1 : 6, plan: Plan = [[-W, 0.05], ...Array.from({ length: n + 1 }, (_, i): [number, number] => { const a = Math.PI - i / n * Math.PI / 2; return [-W + r + r * Math.cos(a), out - r + r * Math.sin(a)]; }), ...Array.from({ length: n + 1 }, (_, i): [number, number] => { const a = Math.PI / 2 - i / n * Math.PI / 2; return [W - r + r * Math.cos(a), out - r + r * Math.sin(a)]; }), [W, 0.05]];
  kit.material = 'limeAsh'; swept(kit, plan, detail ? [[0, foot], [0, rim], [-0.2, rim], [-0.2, 0.6]] : [[0.03, foot], [0.03, 0.29], [0, 0.32], [0, 0.765], [0.03, 0.775], [0.045, 0.8], [0.045, 0.86], [0.02, 0.89], [-0.02, rim], [-0.16, rim], [-0.19, 0.88], [-0.2, 0.85], [-0.2, 0.55]], false);
  kit.material = 'water'; flat(kit, [-W + 0.15, 0, W - 0.15, out - 0.15], water);
  if (detail) return; const [y, z] = today ? SPOUT.bare : SPOUT.pipe; for (const s of [-1, 1]) jet(kit, v3(s * SPOUT.at, y, z), v3(s * SPOUT.at, water, today ? 0.3 : 0.56), 0.24);
}

/** Today's niche about it: two piers of ashlar and a beam with its cornice, blocks with pairs of little obelisks on them, the back wall all tiles. */
const NICHE = { in: 2.47, out: 3.53, face: -0.23, wall: -0.36, back: -1.25, beam: 5.71, top: 6.73 };
function niche(kit: MeshKit, foot: number, detail: Detail) {
  const { in: a, out: b, face, wall, back, beam, top } = NICHE, near = detail === 0, mid = (a + b) / 2, half = (b - a) / 2;
  kit.material = 'limeTan';
  for (const s of [-1, 1]) { const joints: [number, number][] = []; if (near) for (let y = 0.52; y < 5.6; y += 0.51) joints.push([0, y - 0.012], [-0.014, y - 0.006], [-0.014, y + 0.006], [0, y + 0.012]); swept(kit, rect(s * mid - half, back, s * mid + half, face), [[0, foot], ...joints, [0, beam]], false); }
  const rise: [number, number][] = near ? [[0, beam], [0.03, beam], [0.03, beam + 0.05], [0.045, beam + 0.055], [0.045, beam + 0.08], [0, beam + 0.09], [0, 6.33], [0.03, 6.34], [0.05, 6.38], [0.12, 6.46], [0.2, 6.5], [0.22, 6.52], [0.22, 6.55], [0.3, 6.57], [0.3, 6.69], [0.27, top]] : [[0, beam], [0, 6.33], [0.2, 6.5], [0.3, 6.56], [0.3, top]];
  box(kit, -a, a, foot, beam, back, wall - 0.01);
  swept(kit, rect(-b, back, b, face), rise); if (detail < 2) for (const s of [-1, 1]) swept(kit, rect(s * mid - half, back, s * mid + half, face + 0.05), rise);
  kit.material = 'limeGrey';
  for (const s of [-1, 1]) {
    const m = (face + back) / 2; swept(kit, rect(s * mid - 0.45, m - 0.3, s * mid + 0.45, m + 0.3), near ? [[0, top - 0.02], [0, top + 0.2], [-0.05, top + 0.23], [-0.05, top + 0.36], [-0.1, top + 0.38]] : [[0, top - 0.02], [-0.05, top + 0.38]]);
    if (detail < 2) for (const t of [-1, 1]) { const x = s * mid + t * 0.2; swept(kit, rect(x - 0.08, m - 0.08, x + 0.08, m + 0.08), near ? [[0, top + 0.36], [0, top + 0.47], [0.08, top + 0.55], [0.08, top + 0.58], [-0.06, top + 1.24], [-0.078, top + 1.28]] : [[0, top + 0.36], [0.08, top + 0.55], [-0.075, top + 1.28]]); }
  }
  kit.quad(v3(-a, beam, wall), v3(a, beam, wall), v3(a, beam, face + 0.03), v3(-a, beam, face + 0.03), v3(0, -1, 0));
  // the tiles: a field of blue stars, 28 cm from one to the next, in a border of small flowers
  kit.material = near ? 'blue' : 'azulejo'; kit.quad(v3(-a, near ? 0 : 1.2, wall), v3(a, near ? 0 : 1.2, wall), v3(a, beam, wall), v3(-a, beam, wall), Z);
  if (near) azulejos(kit, [-a, 1.3, a, beam], wall + 0.004, (x, y) => { const u = Math.abs(x); return y < 1.95 || u < 1.24 && y < 4.2 || u < 1.6 && y < 2.3 || y >= 4.2 && u < 1.5 - (y - 4.2) * 2.1 || u < 0.28 && y < 5.5; });
}
/** The pattern of the tiles on a wall that faces the street: x0, y0, x1, y1. `hidden`: where the fountain stands before it. */
export function azulejos(kit: MeshKit, [x0, y0, x1, y1]: readonly [number, number, number, number], z: number, hidden: (x: number, y: number) => boolean) {
  const P = 0.28, edge = 0.13, n = Math.round((x1 - x0 - 2 * edge) / P), px = (x1 - x0 - 2 * edge) / n, rows = Math.floor((y1 - y0 - edge) / P);
  kit.material = 'azulejoBlue';
  const stroke = (a: P, b: P, w: number) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / l * w / 2, y = (b[0] - a[0]) / l * w / 2; kit.quad(v3(a[0] - x, a[1] - y, z), v3(b[0] - x, b[1] - y, z), v3(b[0] + x, b[1] + y, z), v3(a[0] + x, a[1] + y, z), Z); };
  const ring = (x: number, y: number, r: number, w: number, k: number) => { for (let i = 0; i < k; i++) { const [a, b] = [i, i + 1].map((q) => (q + 0.5) / k * Math.PI * 2); kit.quad(v3(x + Math.cos(a) * (r - w), y + Math.sin(a) * (r - w), z), v3(x + Math.cos(a) * r, y + Math.sin(a) * r, z), v3(x + Math.cos(b) * r, y + Math.sin(b) * r, z), v3(x + Math.cos(b) * (r - w), y + Math.sin(b) * (r - w), z), Z); } };
  for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) {
    const x = x0 + edge + (i + 0.5) * px, y = y1 - edge - (j + 0.5) * P; if (hidden(x, y)) continue;
    ring(x, y, 0.062, 0.03, 6);
    // four pointed arches out of the ring, each of two strokes
    for (const [c, s] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) for (const t of [-1, 1]) { const at = (u: number, v: number): P => [x + c * u - s * v * t, y + s * u + c * v * t]; stroke(at(0.046, 0.046), at(0.098, 0.042), 0.017); stroke(at(0.098, 0.042), at(0.135, 0.008), 0.013); }
    { const [cx, cy] = [x + px / 2, y - P / 2], k = 0.022; if (i < n - 1 && j < rows - 1) kit.quad(v3(cx - k, cy, z), v3(cx, cy - k, z), v3(cx + k, cy, z), v3(cx, cy + k, z), Z); }
  }
  for (const s of [-1, 1]) { const x = s > 0 ? x1 - edge / 2 : x0 + edge / 2; stroke([x - s * 0.058, y1 - edge - rows * P + (hidden(x, y0) ? 0.6 : 0)], [x - s * 0.058, y1 - edge + 0.01], 0.008); for (let j = 0; j < rows; j++) { const y = y1 - edge - (j + 0.5) * P; if (!hidden(x, y)) ring(x, y, 0.036, 0.02, 6); } }
  stroke([x0 + 0.07, y1 - edge + 0.007], [x1 - 0.07, y1 - edge + 0.007], 0.008); for (let i = 0; i < n; i++) ring(x0 + edge + (i + 0.5) * px, y1 - edge / 2, 0.036, 0.02, 6);
}

/** maskFountain. The front stands on the line of `at`, its trough before it. Behind it: till it was moved the water's chamber of 1749, since 1986 the niche between the two stairs of Montarroio. */
const maskFountain: Builder = (kit, it, ground, detail, year) => {
  // today it stands on the made court of the stairs (montarroioSteps.ts), where the land is left out
  const today = year >= 1986, foot = today ? -0.3 : footOf(ground, [-3.4, -1, 3.4, 1.2]);
  front(kit, foot, detail, today); trough(kit, foot, detail, today);
  const d = Number(it.look?.deep ?? 0);
  if (d) {
    const a = 2.2, low = footOf(ground, [-a, -0.6 - d, a, -0.6]), z0 = -0.6 - d;
    kit.material = 'rough'; kit.box(0, (z0 - 0.6) / 2, low, 2.55, a, d / 2);
    // a roof of stone slabs, two slopes
    kit.material = 'stoneOld'; for (const s of [-1, 1]) { kit.quad(v3(s * (a + 0.1), 2.5, z0 - 0.1), v3(s * (a + 0.1), 2.5, -0.6), v3(0, 3.15, -0.6), v3(0, 3.15, z0 - 0.1), v3(s * 0.3, 1, 0)); }
    kit.tri(v3(-a - 0.1, 2.5, z0 - 0.1), v3(a + 0.1, 2.5, z0 - 0.1), v3(0, 3.15, z0 - 0.1), v3(0, 0, -1));
    if (!detail) { kit.material = 'timber'; kit.box(a, z0 + 1.2, 0.9, 2.2, 0.03, 0.4); }
  }
  if (today) niche(kit, foot, detail);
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
