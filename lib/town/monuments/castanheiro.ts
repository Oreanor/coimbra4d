import type { Builder } from '../build.ts';
import { jet } from '../flow.ts';
import { EAST, NORTH, WEST } from './castanheiroLand.ts';
import { roll, type P2 } from './cruzCarving.ts';
import { facade, UP, v3, type Detail, type Facade, type V3 } from './medievalKit.ts';
import { shaped } from './modernParts.ts';
import { acanthus, side, type Face, type P3 } from './novaArms.ts';
import { inscription, plate } from './stoneRelief.ts';

// Fonte do Castanheiro, 1701: a spring at the foot of a slope, a small cobbled court before it and a stair of 35 steps up to the road.
//   KNOWN: its form and its place, off photographs of 2021 and 2023, the old picture coimbra-219 and the laser survey of 2024 (court 22.9 m,
//   cornice 26.0 m, road 33.7 m), good to about 10 cm; the words and the year on the stone.
//   GUESSED: that the stair, the bench and the door looked the same in 1701; the kerb under the spout; the lie of the land before 2024.
// Here x is to the right of one who looks at the fountain, z out of its face, y over the court.
// Everything: sites/coimbra-timeline/dossiers/fonte-do-castanheiro.md

export const CASTANHEIRO = { at: [708.3, 1284.6], turn: 31.5, floor: 22.9 } as const;

/** Steps: the flight beside the fountain, then six flights of four with sloping landings between them. */
const FIRST = 11, FLIGHTS = 6, STEPS = 4, RISE = 0.2, TREAD = 0.3, HALF = 0.95;
/** The platform behind the fountain: where the first flight ends and the lane turns up the hill. */
const LANDING = FIRST * RISE, PLATFORM: readonly P2[] = [[2.05, -2.4], [2.05, -4.5], [0.9, -5.5], [-0.75, -5.6], [-1.75, -3.75], [-1.75, -1.3], [1, -1.3], [1, -2.4]];
const LANE: readonly P2[] = [[-1.25, -4.67], [-4.45, -6.3], [-8, -7.3], [-11.2, -8.15], [-14.9, -9.05], [-18.25, -10.1], [-21, -11.1], [-23.4, -11.95]];
const START = LANDING + 0.45, TOP = 10.8;
const pieces = LANE.slice(1).map((q, i) => Math.hypot(q[0] - LANE[i][0], q[1] - LANE[i][1])), LENGTH = pieces.reduce((a, b) => a + b);
const CYCLE = LENGTH / FLIGHTS, SLOPE = (TOP - START) / FLIGHTS - STEPS * RISE;

/** A point of the lane: so far along it, so far to the left of one who climbs. */
function onLane(s: number, off: number): P2 {
  let i = 0, t = s; while (i < pieces.length - 1 && t > pieces[i]) t -= pieces[i++];
  const way = (k: number): P2 => { const j = Math.max(0, Math.min(pieces.length - 1, k)); return [(LANE[j + 1][0] - LANE[j][0]) / pieces[j], (LANE[j + 1][1] - LANE[j][1]) / pieces[j]]; };
  // the two sides bend with the line: near a corner the way is between those of its two pieces
  const near = 0.8, [a, b] = way(i), to = t < near ? way(i - 1) : t > pieces[i] - near ? way(i + 1) : [a, b] as P2, k = t < near ? 0.5 * (1 - t / near) : t > pieces[i] - near ? 0.5 * (1 - (pieces[i] - t) / near) : 0;
  const dx = a * (1 - k) + to[0] * k, dz = b * (1 - k) + to[1] * k, l = Math.hypot(dx, dz);
  return [LANE[i][0] + a * t - dz / l * off * -1, LANE[i][1] + b * t + dx / l * off * -1];
}
/** The height of its floor there, without the single steps. */
export function laneHeight(s: number) {
  const n = Math.min(FLIGHTS - 1, Math.floor(s / CYCLE)), t = s - n * CYCLE;
  return START + n * (STEPS * RISE + SLOPE) + (t < STEPS * TREAD ? t / TREAD * RISE : STEPS * RISE + SLOPE * (t - STEPS * TREAD) / (CYCLE - STEPS * TREAD));
}
/** The nearest place on the lane: how far along, how far aside. */
function besideLane(x: number, z: number) {
  let best = { s: 0, off: Infinity }, s = 0;
  LANE.slice(1).forEach((q, i) => {
    const p = LANE[i], l = pieces[i], dx = (q[0] - p[0]) / l, dz = (q[1] - p[1]) / l, t = Math.max(0, Math.min(l, (x - p[0]) * dx + (z - p[1]) * dz)), off = Math.hypot(x - p[0] - dx * t, z - p[1] - dz * t);
    if (off < best.off) best = { s: s + t, off }; s += l;
  });
  return best;
}

const tenths = (rows: readonly string[]) => rows.map((r) => r.split(' ').map((v) => Number(v) / 10));
const LANDS = { east: tenths(EAST), west: tenths(WEST), north: tenths(NORTH) }, FROM = { east: 22, west: 0, north: 22 };
function read(of: keyof typeof LANDS, x: number, z: number) {
  const table = LANDS[of], u = Math.max(0, (18 - x) / 2), v = Math.max(0, Math.min(table.length - 1, (FROM[of] - z) / 2)), j = Math.min(table.length - 2, Math.floor(v)), b = v - j;
  const row = (r: readonly number[]) => { const i = Math.min(r.length - 1, Math.floor(u)), k = Math.min(r.length - 1, i + 1); return r[i] + (r[k] - r[i]) * Math.min(1, u - i); };
  return row(table[j]) * (1 - b) + row(table[j + 1]) * b;
}

// The walls: of the court on the left, then of the lane. Right: along the first flight, round the platform, up the lane.
const along = (off: number, from: number): P2[] => [...Array.from({ length: 12 }, (_, i) => onLane(from + (LENGTH - from) * i / 11, off))];
const THICK = 0.42, LEFT: readonly P2[] = [[-5.6, 22], [-3.5, 13.5], [-2.55, 9], [-2.26, 4], [-2.26, -1.3], [-1.96, -3.5], ...along(HALF + 0.21, 1.2)];
const RIGHT: readonly P2[] = [[2.26, -0.4], [2.26, -4.6], [1, -5.7], [-0.85, -5.8], ...along(-HALF - 0.21, 0.9)];
/** The wall before the western terrace, and back along its end. */
const TERRACE: readonly P2[] = [[2.26, -0.4], [5.2, -0.4], [6.6, -2.2], [6.8, -5]];
const BENCH: readonly P2[] = [[3.6, -0.2], [2.75, 4.5]];
/** The top of that wall, and from where to where the step at its foot runs: from the stair to the bench. */
const HIGH = 3.95, STEP: P2 = [2.36, 3.44];
/** z of a line of walls at x (the lines run down in x). */
const at = (line: readonly P2[], x: number) => { for (let i = 1; i < line.length; i++) { const [a, b] = [line[i - 1], line[i]], lo = Math.min(a[0], b[0]), hi = Math.max(a[0], b[0]); if (x >= lo - 1e-6 && x <= hi + 1e-6 && hi - lo > 0.3) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return line[line.length - 1][1]; };
const benchX = (z: number) => z > 4.5 ? 2.75 : 2.75 + (4.5 - z) / 4.7 * 0.85;
const leftX = (z: number) => z < 4 ? -2.26 : z < 9 ? -2.26 - (z - 4) / 5 * 0.29 : z < 13.5 ? -2.55 - (z - 9) / 4.5 * 0.95 : -3.5 - (z - 13.5) * 0.247;

const KEEP = 8, OUT = 12, FOOT = 0.9;
/** How far a place lies from the court, the terrace and the lane. */
function away(x: number, z: number) {
  const box = (x0: number, z0: number, x1: number, z1: number) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
  // (the road at the top of the stair keeps its own ground)
  const road = ((x + 26.8) * 28.8 + (z + 0.5) * 8.3) / 29.97;
  return Math.max(Math.min(box(-2.5, -5, 3.6, 8), box(2, -6, 6.8, 0), Math.max(0, besideLane(x, z).off - 1.4)), OUT - (road - 1.7) / 3 * (OUT - KEEP));
}
/** So far from them the ground is as measured; from there to `OUT` it passes into the land around. */
/** Which ground it is, by where the walls run. */
function region(x: number, z: number): 'east' | 'west' | 'north' {
  if (z > -0.4 && x > leftX(z)) return 'north';
  if (x > 2.26) return z < at(TERRACE, x) ? 'west' : 'north';
  if (z > -1.3) return 'east';
  const { s, off } = besideLane(x, z), [lx, lz] = onLane(s, 0);
  return x > -1.2 && z > -5 ? 'west' : off < 0.01 || (z - lz) * 1 + (lx - x) * 0.25 > 0 ? 'east' : 'west';
}
const grounds = (of: keyof typeof LANDS, x: number, z: number) => of === 'north' && x > leftX(z) && x < benchX(z) && z < 8 ? 0 : read(of, x, z);

/**
 * The lowest floor of the model at a place of the town, height over the sea: the land is to lie under it. Null: the land is as it was. `land`: how high it lay
 * there. It is dug out for the court, the stair and the foot of the walls about them; farther out, where the model brings the slope as measured, it may
 * sink but need not: where it lay higher than the measured slope it is what one sees.
 */
export function castanheiroFloor(X: number, Z: number, land = -Infinity): number | null {
  const a = CASTANHEIRO.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), dx = X - CASTANHEIRO.at[0], dz = Z - CASTANHEIRO.at[1], x = oz * dx - ox * dz, z = ox * dx + oz * dz;
  const lane = besideLane(x, z), far = away(x, z), climbing = lane.off < HALF + THICK && lane.s < LENGTH - 0.01; if (far > KEEP && !climbing) return null;
  let y = grounds(region(x, z), x, z);
  // (near the road the lane lies about as high as the land did: not dug, or the road would sink with it)
  if (climbing) y = lane.s > LENGTH - 5 ? Math.max(laneHeight(lane.s), land - CASTANHEIRO.floor) : Math.min(y, laneHeight(lane.s));
  else if (x > -2.3 && x < 2.3 && z < 0.9 && z > -5.6) y = Math.min(y, z > -2.4 ? Math.max(0, Math.min(LANDING, (0.9 - z) / TREAD * RISE)) : LANDING);
  else if (far > FOOT) y = Math.max(y, land - CASTANHEIRO.floor);
  return CASTANHEIRO.floor + y;
}
/** Round all this, x and z from the middle of the town. */
export const CASTANHEIRO_BOX = [676, 1250, 746, 1326] as const;

/** A wall along a line, its top given at every corner; on the left and the right of the line it goes down to `foot`. */
function wall(kit: Parameters<Builder>[0], line: readonly P2[], top: (i: number) => number, foot: (i: number) => number, thick: number, matter: string, cope: string) {
  const n = line.length, side = line.map((p, i): readonly [P2, P2] => {
    const dir = (a: P2, b: P2): P2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    const a = i ? dir(line[i - 1], p) : dir(p, line[1]), b = i < n - 1 ? dir(p, line[i + 1]) : a, m: P2 = [-(a[1] + b[1]), a[0] + b[0]], l = Math.hypot(...m), k = thick / 2 / Math.max(0.5, l / 2) / l;
    return [[p[0] + m[0] * k, p[1] + m[1] * k], [p[0] - m[0] * k, p[1] - m[1] * k]];
  });
  const q = (i: number, s: 0 | 1, y: number) => v3(side[i][s][0], y, side[i][s][1]);
  for (let i = 1; i < n; i++) {
    const out = q(i, 0, 0).add(q(i - 1, 0, 0)).sub(q(i, 1, 0)).sub(q(i - 1, 1, 0)); kit.material = matter;
    kit.quad(q(i - 1, 0, foot(i - 1)), q(i, 0, foot(i)), q(i, 0, top(i)), q(i - 1, 0, top(i - 1)), out); kit.quad(q(i - 1, 1, foot(i - 1)), q(i, 1, foot(i)), q(i, 1, top(i)), q(i - 1, 1, top(i - 1)), out.clone().negate());
    kit.material = cope; kit.quad(q(i - 1, 0, top(i - 1)), q(i, 0, top(i)), q(i, 1, top(i)), q(i - 1, 1, top(i - 1)), UP);
  }
  kit.material = matter;
  for (const [i, j] of [[0, 1], [n - 1, n - 2]]) kit.quad(q(i, 0, foot(i)), q(i, 1, foot(i)), q(i, 1, top(i)), q(i, 0, top(i)), v3(line[i][0] - line[j][0], 0, line[i][1] - line[j][1]));
}

/** An even slab standing on its edge, seen from both sides. */
const slab = (f: Facade, pts: P2[], d0: number, d1: number) => { plate(f.kit, f.at, pts, d0, d1); plate(f.kit, f.at, pts, d1, d0); };
const circle = (u: number, y: number, r: number, n: number) => Array.from({ length: n }, (_, i): P2 => [u + Math.cos(i / n * Math.PI * 2) * r, y + Math.sin(i / n * Math.PI * 2) * r]);
/** A spiral from its outer end in to the eye: `a0` where it begins, `turns` round (below nought: clockwise). */
const spiral = (u: number, y: number, r0: number, r1: number, a0: number, turns: number, n: number) => Array.from({ length: n + 1 }, (_, i): P2 => { const t = i / n, a = a0 + turns * 2 * Math.PI * t, r = r0 + (r1 - r0) * t; return [u + Math.cos(a) * r, y + Math.sin(a) * r]; });

const WORDS = ['ANNO', '1701', 'A REFORMA DA OBRA', 'DESTA FONTE DO CAS', 'TANHEIRO A MANDOV', 'FAZER O D.O.R.SV.P.TE'] as const;
/** The top of the fountain: two great scrolls, between them a bell-shaped stone with the words under a flat cap. */
function gable(f: Facade, y: number, detail: Detail) {
  const { kit } = f, D0 = -0.2, D1 = 0.06, R = 0.235, U = 0.66;
  const line: P2[] = detail === 2 ? [[0.5, 0], [0.3, 0.33], [0.12, 0.6], [0.16, 0.8]] : [[0.62, 0], [0.56, 0.24], [0.42, 0.28], [0.31, 0.34], [0.22, 0.42], [0.155, 0.52], [0.13, 0.62]];
  kit.material = 'stoneOld'; shaped(f, 0, (detail === 2 ? line : [...line, [0.13, 0.66] as P2]).map(([u, h]): P2 => [u, y + h]), D0, D1, true); // its neck runs up into the cap
  for (const s of [-1, 1]) slab(f, circle(s * U, y + R - 0.01, R, [20, 10, 6][detail]), D0, D1);
  if (detail === 2) return;
  shaped(f, 0, ([[0.13, 0.62], [0.17, 0.65], [0.17, 0.68], [0.2, 0.72], [0.2, 0.79], [0.17, 0.81]] as P2[]).map(([u, h]): P2 => [u, y + h]), D0 - 0.03, D1 + 0.03, true);
  kit.material = 'stone';
  for (const s of [-1, 1]) {
    // the rim of the scroll winds in to its eye and runs on along the edge of the stone
    const edge = line.slice(1).map(([u, h]): P2 => [s * (u - 0.025), y + h - 0.005]);
    roll(f, spiral(s * U, y + R - 0.01, R - 0.025, 0.035, Math.PI / 2, s * -2.2, detail ? 14 : 44), 0.045, D1 - 0.005, D1 + 0.03);
    if (!detail) { roll(f, edge, 0.035, D1 - 0.005, D1 + 0.022); plate(kit, f.at, circle(s * U, y + R - 0.01, 0.035, 8), D1, D1 + 0.03, 0.01); }
  }
  if (detail) return;
  kit.material = 'stoneDark';
  const tops = [0.475, 0.385, 0.3, 0.233, 0.166, 0.099];
  WORDS.forEach((words, i) => inscription(kit, f.at, words, y + tops[i], D1 + 0.004, [0.011, 0.011, 0.0072, 0.0072, 0.0072, 0.0066][i], i < 2 ? 0.009 : 0.0076, 0.0042));
}

/** From the picture of 2023 (its 2600 points across) to the face: u from the middle of the block, y over the court. */
const K = 0.001065, P = (x: number, y: number): P2 => [(x - 1262) * K, 2.8 - (y - 210) * K];
/** The royal arms of 1701 on their slab. */
function arms(f: Facade, detail: Detail) {
  const { kit } = f, B = 0.03;
  kit.material = 'stoneOld'; f.block(-0.42, 0.52, 1.22, 2.8, 0, B);
  const half: P2[] = [[0, 1411], [55, 1385], [108, 1361], [150, 1364], [188, 1345], [205, 1306], [211, 1110], [286, 960], [282, 878], [250, 777]], ring = half.map(([w, y]): P2 => [w * K, P(0, y)[1]]), D = B + 0.06;
  kit.material = 'stoneOld'; shaped(f, 0, ring, B, D); kit.material = 'stone';
  // the hood of leaves over the shield
  const hood: P2[] = [[0.27, P(0, 780)[1]], [0.32, P(0, 745)[1]], [0.27, P(0, 665)[1]], [0.16, P(0, 625)[1]], [0.05, P(0, 608)[1]]];
  if (detail) { shaped(f, 0, hood, B, B + 0.1); if (detail === 1) for (const s of [-1, 1]) { plate(kit, f.at, circle(s * 0.38, 1.95, 0.085, 6), B, B + 0.06); plate(kit, f.at, circle(s * 0.37, 1.55, 0.1, 6), B, B + 0.06); plate(kit, f.at, circle(s * 0.3, 2.42, 0.08, 6), B, B + 0.06); plate(kit, f.at, circle(s * 0.16, 1.38, 0.08, 6), B, B + 0.06); } return; }
  for (const s of [-1, 1]) roll(f, ring.map(([u, y]): P2 => [s * Math.max(0, u - 0.012), y + 0.006]), 0.022, D - 0.004, D + 0.014);
  const from = B + 0.005;
  for (const s of [-1, 1]) {
    const F: Face = side(f, s), q = (x: number, y: number, d = 0.05): P3 => [(x) * K, P(0, y)[1], B + d], curl = (x: number, y: number, r: number, a0: number, turns: number, w = 0.032, d = 0.075) => {
      const l = spiral(x * K, P(0, y)[1], r * K, r * K * 0.2, a0, turns, 16).map(([u, h]): P2 => [s * u, h]); roll(f, l, w, from, B + d); plate(kit, f.at, circle(s * x * K, P(0, y)[1], r * K * 0.24, 6), from, B + d, 0.01); };
    // over the shield: the lip of the hood, two volutes under it
    roll(f, [[300, 790], [318, 745], [285, 690], [220, 655], [130, 640], [40, 622], [0, 612]].map(([x, y]) => [s * x * K, P(0, y)[1]] as P2), 0.055, from, B + 0.12);
    roll(f, [[285, 776], [190, 768], [120, 752]].map(([x, y]) => [s * x * K, P(0, y)[1]] as P2), 0.03, from, B + 0.085); curl(92, 694, 46, -1.2, 1.3);
    // the crest: leaves rising from the middle and rolling out
    acanthus(F, [q(20, 600, 0.07), q(70, 520, 0.08), q(150, 480, 0.075), q(215, 505, 0.06)], 0.085, 3); curl(205, 462, 48, -1.6, -1.2); curl(322, 540, 62, -2.4, -1.35, 0.036);
    acanthus(F, [q(295, 720, 0.06), q(350, 660, 0.08), q(385, 590, 0.075), q(372, 500, 0.05)], 0.08, 3); acanthus(F, [q(60, 600), q(150, 585, 0.08), q(250, 600, 0.07)], 0.06, 2);
    // down the side: an S of leaves, a big C below it, a second one at the foot
    curl(352, 800, 62, 2.2, -1.35, 0.036); acanthus(F, [q(300, 830), q(345, 890, 0.075), q(400, 950, 0.07), q(390, 1040, 0.05)], 0.088, 3);
    roll(f, [[405, 1040], [432, 1120], [420, 1200], [372, 1262], [300, 1268], [258, 1210], [262, 1140]].map(([x, y]) => [s * x * K, P(0, y)[1]] as P2), 0.045, from, B + 0.07);
    acanthus(F, [q(410, 1090), q(395, 1150, 0.08), q(350, 1205, 0.085), q(290, 1225, 0.06)], 0.088, 3); acanthus(F, [q(268, 1262), q(330, 1300, 0.07), q(395, 1290, 0.06)], 0.06, 2);
    curl(352, 1392, 50, 1.6, 1.3); roll(f, [[425, 1450], [400, 1520], [330, 1545], [262, 1500], [228, 1430]].map(([x, y]) => [s * x * K, P(0, y)[1]] as P2), 0.05, from, B + 0.07);
    acanthus(F, [q(415, 1455), q(360, 1500, 0.085), q(290, 1480, 0.08), q(232, 1400, 0.05)], 0.088, 3);
    // under the shield: volutes turned to each other, leaves curling round the fruit
    curl(140, 1478, 58, 2.6, -1.4, 0.036); acanthus(F, [q(212, 1535), q(200, 1610, 0.08), q(135, 1650, 0.075), q(92, 1600, 0.05)], 0.088, 3); curl(62, 1640, 42, 0.4, 1.2);
    for (const a of [0.2, 0.62]) plate(kit, f.at, circle(s * 38 * K, P(0, 1450 + a * 14)[1], 24 * K, 6), from, B + 0.06, 0.012);
  }
  for (const [y, r] of [[1547, 74], [1418 + 24, 26]] as const) plate(kit, f.at, circle(0, P(0, y)[1], r * K, 10), from, B + 0.045, 0.035);
  for (const a of [-0.9, -0.3, 0.3, 0.9]) roll(f, [[a * 12, 1478], [a * 52, 1520], [a * 52, 1575], [a * 14, 1616]].map(([x, y]) => [x * K, P(0, y)[1]] as P2), 0.018, B + 0.04, B + 0.085);
  plate(kit, f.at, circle(0, P(0, 691)[1], 17 * K, 8), B + 0.05, B + 0.085, 0.008);
  // seven castles of three storeys with a gate, round the inner shield
  const box = (u: number, y: number, a: number, b: number, h: number, d: number) => plate(kit, f.at, [[u - a, y], [u + a, y], [u + b, y + h], [u - b, y + h]] as P2[], D, D + d);
  for (const [x, y] of [[-196, 938], [0, 925], [196, 938], [-188, 1107], [188, 1107], [-160, 1272], [160, 1272]]) {
    const [u, h] = [x * K, P(0, y)[1]];
    box(u, h, 0.055, 0.052, 0.014, 0.034); box(u, h + 0.014, 0.047, 0.043, 0.062, 0.026); box(u, h + 0.076, 0.047, 0.047, 0.012, 0.034); box(u, h + 0.088, 0.03, 0.028, 0.03, 0.022);
    for (const t of [-0.024, 0, 0.024]) box(u + t, h + 0.118, 0.008, 0.008, 0.014, 0.024);
    kit.material = 'stoneDark'; plate(kit, f.at, [[u - 0.011, h + 0.016], [u + 0.011, h + 0.016], [u + 0.011, h + 0.04], [u, h + 0.052], [u - 0.011, h + 0.04]], D + 0.02, D + 0.028); kit.material = 'stone';
  }
  const inner: P2[] = [[0, 1268], [45, 1238], [85, 1230], [97, 1196], [95, 1115], [132, 1030], [138, 975], [110, 952]];
  kit.material = 'stoneOld'; shaped(f, 0, inner.map(([w, y]): P2 => [w * K, P(0, y)[1]]), D, D + 0.022); kit.material = 'stone';
  for (const s of [-1, 1]) roll(f, inner.map(([w, y]): P2 => [s * (w - 6) * K, P(0, y)[1]]), 0.012, D + 0.018, D + 0.032);
  for (const [x, y] of [[0, 980], [-68, 1052], [0, 1052], [68, 1052], [0, 1137]]) { const [u, h] = [x * K, P(0, y)[1]], w = 30 * K; plate(kit, f.at, [[-w, 0], [-w, -0.04], [-w * 0.7, -0.06], [0, -0.072], [w * 0.7, -0.06], [w, -0.04], [w, 0]].map(([a, b]): P2 => [u + a, h + b]), D + 0.02, D + 0.036); }
}

export const castanheiro: Builder = (kit, _it, ground, detail, year) => {
  const old = year < 1950, lime = old ? 'white' : 'limeOld', f = facade(kit, 0, 0, 0, 1), near = detail === 0, CORNICE = 2.9, TOPS = 3.15;
  // the ground: as measured near the walls, passing into the land farther out
  const land = (x: number, z: number, of: keyof typeof LANDS) => { const d = away(x, z), t = Math.max(0, Math.min(1, (d - KEEP) / (OUT - KEEP))), k = t * t * (3 - 2 * t); return d >= OUT ? ground(x, z) - 0.05 : grounds(of, x, z) * (1 - k) + (ground(x, z) - 0.05) * k; };
  const step = [1.5, 3, 6][detail], count = (...lengths: number[]) => Math.max(1, Math.round(Math.max(...lengths.map(Math.abs)) / step)), range = (from: number, to: number) => { const n = count(to - from); return Array.from({ length: n + 1 }, (_, i) => from + (to - from) * i / n); };
  // a net between two edges: as many pieces in every row, so that there are no cracks
  const net = (rows: readonly (readonly [P2, P2])[], of: keyof typeof LANDS, matter: (x: number, z: number) => string) => {
    const n = count(...rows.map(([p, q]) => Math.hypot(q[0] - p[0], q[1] - p[1]))), point = ([p, q]: readonly [P2, P2], i: number): P2 => [p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n];
    for (let j = 1; j < rows.length; j++) for (let i = 1; i <= n; i++) {
      const pts = [point(rows[j - 1], i - 1), point(rows[j - 1], i), point(rows[j], i), point(rows[j], i - 1)]; if (pts.every(([x, z]) => away(x, z) >= OUT)) continue;
      kit.material = matter((pts[0][0] + pts[2][0]) / 2, (pts[0][1] + pts[2][1]) / 2); const [a, b, c, d] = pts.map(([x, z]) => v3(x, land(x, z, of), z)); kit.tri(a, b, c, UP); kit.tri(a, c, d, UP);
    }
  };
  const grass = () => 'lawn', columns = (us: readonly number[], z: (u: number) => readonly [number, number]) => us.map((u): readonly [P2, P2] => { const [a, b] = z(u); return [[u, a], [u, b]]; }), across = (zs: readonly number[], x: (z: number) => readonly [number, number]) => zs.map((z): readonly [P2, P2] => { const [a, b] = x(z); return [[a, z], [b, z]]; });
  // the garden over the wall of the court, and on to the lane; the terraces; the court and the path
  const upTo = (line: readonly P2[], u: number) => at(line, Math.max(u, line[line.length - 1][0]));
  const wide = count(33.74), garden = Array.from({ length: wide + 1 }, (_, i) => -2.26 - 33.74 * i / wide);
  net(across([-1.3, ...range(0, 4), ...range(5.5, 22)], (z) => [leftX(z), -36]), 'east', grass); net(columns(garden, (u) => [u > -2.3 ? -3.4 : upTo(LEFT.slice(5), u), -1.3]), 'east', grass);
  net([...columns(range(18, 6.8), () => [-5, -26]), ...columns([6.6, 5.2, ...range(3.8, 2.26)], (u) => [at(TERRACE, u), -26]), ...columns(range(2.259, -36), (u) => [upTo(RIGHT.slice(1), u), -26])], 'west', grass);
  net(across(range(-0.4, 8.6), (z) => [leftX(z), benchX(Math.max(-0.2, z))]), 'north', () => 'cobbles'); net(across(range(8.6, 22), (z) => [leftX(z), 2.75]), 'north', () => 'pathEarth');
  net(across([-5, -2.2, -0.4, ...range(0.8, 4.5), ...range(6, 22)], (z) => [z < -2.1 ? 6.6 + (-2.2 - z) / 2.8 * 0.2 : z < -0.3 ? 5.2 : benchX(z), 18]), 'north', (x, z) => z > 4.5 && x < 6 ? 'pathEarth' : 'lawn');

  // the walls
  const walled = (x: number, z: number, of: keyof typeof LANDS) => land(x, z, of), laneAt = (p: P2) => laneHeight(besideLane(...p).s), L = LEFT.length, R = RIGHT.length;
  wall(kit, LEFT, (i) => i < 5 ? walled(LEFT[i][0] - 0.3, LEFT[i][1], 'east') + 0.3 : i === 5 ? 4.9 : Math.max(laneAt(LEFT[i]) + (i > L - 3 ? 1.1 : 2.3), walled(...LEFT[i], 'east') + 0.2), (i) => i < 5 ? -1 : LANDING - 0.5 + Math.max(0, i - 6) * 0.5, THICK, lime, lime);
  wall(kit, RIGHT, (i) => i === 0 ? HIGH : i < 4 ? 4.9 : Math.max(laneAt(RIGHT[i]) + (i > R - 3 ? 1.1 : 2.3), walled(...RIGHT[i], 'west') + 0.2), (i) => i === 0 ? -0.5 : LANDING - 0.5 - (i === 1 ? 2 : 0) + Math.max(0, i - 4) * 0.5, THICK, lime, lime);
  // (as high as the scrolls of the fountain on the photographs of 2021 and 2023, whitewashed like the rest, a stone step along its foot; how it falls round the corner is a guess)
  wall(kit, TERRACE, (i) => [HIGH, HIGH, 3.5, 2.9][i], (i) => [-0.5, -0.9, -1.6, -1.4][i], 0.4, lime, lime);
  kit.material = 'stoneOld'; kit.box((STEP[0] + STEP[1]) / 2, -0.04, -0.5, 0.55, (STEP[1] - STEP[0]) / 2, 0.18);
  // the bench along a low wall, a pillar where the court ends
  const [b0, b1] = BENCH, bl = Math.hypot(b1[0] - b0[0], b1[1] - b0[1]), bx = (b1[0] - b0[0]) / bl, bz = (b1[1] - b0[1]) / bl, seat = (t: number, off: number): P2 => [b0[0] + bx * t - bz * off, b0[1] + bz * t + bx * off];
  wall(kit, BENCH, (i) => [1.6, 1.3][i], () => -1.3, 0.3, lime, 'stoneOld');
  kit.material = lime; wall(kit, [seat(0.2, 0.34), seat(bl - 0.5, 0.34)], () => 0.44, () => -0.3, 0.4, lime, 'stoneOld'); const post = seat(bl + 0.1, 0); kit.material = lime; kit.box(post[0], post[1], -1.4, 1.62, 0.24, 0.24); if (detail < 2) { kit.material = 'stoneOld'; kit.box(post[0], post[1], 1.62, 1.72, 0.29, 0.29); }
  // the raised kerb along the wall on the left
  kit.material = 'stoneOld'; for (const [z0, z1] of near ? [[0.25, 2.2], [2.2, 4.2], [4.2, 6.2], [6.2, 8.1]] : [[0.25, 8.1]]) { const x0 = leftX(z1) + 0.2, x1 = -1.05 - (z1 > 4.3 ? 0.1 : 0); kit.box((x0 + x1) / 2, (z0 + z1) / 2, -0.4, 0.6, (x1 - x0) / 2, (z1 - z0) / 2 - 0.004); }

  // the stair beside the fountain: the two lowest steps come out before its face, rounded
  for (let i = 0; i < (detail === 2 ? 1 : FIRST); i++) {
    const y1 = detail === 2 ? 0 : (i + 1) * RISE, z1 = 0.9 - i * TREAD; kit.material = i % 2 ? 'stoneOld' : 'stone';
    if (detail === 2) { kit.quad(v3(0.97, 0, 0.9), v3(2.05, 0, 0.9), v3(2.05, LANDING, -2.4), v3(0.97, LANDING, -2.4), v3(0, 1, 0.6)); continue; }
    if (i < 2) { const w = 1.18 - i * 0.05, n = near ? 6 : 3, rim = Array.from({ length: n + 1 }, (_, k): P2 => { const a = Math.PI * k / n; return [1.5 + Math.cos(a) * w * 0.72, z1 - 0.32 + Math.sin(a) * 0.32]; }), plan: P2[] = [[2.35, -0.1], ...rim, [0.65, 0.02], [1, 0.02], [1, -0.1]];
      const mid: P2 = [1.5, 0]; plan.forEach((p, k) => { const q = plan[(k + 1) % plan.length]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-3) return; kit.quad(v3(p[0], y1 - RISE - 0.1, p[1]), v3(q[0], y1 - RISE - 0.1, q[1]), v3(q[0], y1, q[1]), v3(p[0], y1, p[1]), v3((p[0] + q[0]) / 2 - mid[0], 0, (p[1] + q[1]) / 2 - mid[1])); kit.tri(v3(mid[0], y1, mid[1]), v3(p[0], y1, p[1]), v3(q[0], y1, q[1]), UP); });
      continue; }
    kit.quad(v3(0.97, y1 - RISE, z1), v3(2.05, y1 - RISE, z1), v3(2.05, y1, z1), v3(0.97, y1, z1), v3(0, 0, 1)); kit.quad(v3(0.97, y1, z1), v3(2.05, y1, z1), v3(2.05, y1, z1 - TREAD), v3(0.97, y1, z1 - TREAD), UP);
  }
  kit.material = 'cobbles'; { const c = v3(0.1, LANDING + 0.14, -3.4), h = (p: P2) => p[0] > 0.5 ? LANDING : LANDING + Math.min(0.45, Math.max(0, (-p[1] - 1.3) * 0.11 + 0.08)); PLATFORM.forEach((p, i) => { const q = PLATFORM[(i + 1) % PLATFORM.length]; kit.tri(c, v3(p[0], h(p), p[1]), v3(q[0], h(q), q[1]), UP); }); }
  // up the lane: four steps, a cobbled slope, six times
  const on = (s: number, off: number, y: number) => { const [x, z] = onLane(s, off); return v3(x, y, z); }, strip = (s0: number, s1: number, y0: number, y1: number, m: string) => { kit.material = m; kit.quad(on(s0, -HALF, y0), on(s0, HALF, y0), on(s1, HALF, y1), on(s1, -HALF, y1), UP); };
  kit.material = 'cobbles'; kit.quad(v3(-1.75, START, -3.75), v3(-0.75, START, -5.6), on(0, -HALF, START), on(0, HALF, START), UP);
  for (let n = 0; n < FLIGHTS; n++) {
    const s0 = n * CYCLE, y0 = laneHeight(s0 + 1e-6), end = s0 + STEPS * TREAD, y1 = y0 + STEPS * RISE, cuts = near ? 4 : 1;
    if (detail === 2) strip(s0, end, y0, y1, 'stoneOld'); else for (let i = 0; i < STEPS; i++) {
      const s = s0 + i * TREAD, y = y0 + (i + 1) * RISE, a = on(s, -HALF, y), b = on(s, HALF, y), c = on(s + 0.1, 0, 0), d = on(s, 0, 0);
      kit.material = i % 2 ? 'stone' : 'stoneOld'; kit.quad(on(s, -HALF, y - RISE), on(s, HALF, y - RISE), b, a, d.sub(c)); strip(s, s + TREAD, y, y, i % 2 ? 'stone' : 'stoneOld');
    }
    for (let i = 0; i < cuts; i++) { const at = (k: number) => end + (s0 + CYCLE - end) * k / cuts; strip(at(i), at(i + 1), y1 + SLOPE * i / cuts, y1 + SLOPE * (i + 1) / cuts, 'cobbles'); }
  }

  // out onto the road, whose land is the town's own
  kit.material = 'cobbles'; { const end = [-HALF, HALF].map((o) => onLane(LENGTH, o)), [dx, dz] = [LANE[7][0] - LANE[6][0], LANE[7][1] - LANE[6][1]].map((v) => v / pieces[6] * 2.2), [a, b] = end.map(([x, z]) => v3(x, TOP, z)), [c, d] = end.map(([x, z]) => v3(x + dx, Math.min(TOP, ground(x + dx, z + dz)) - 0.03, z + dz)); kit.quad(a, b, d, c, UP); }

  // the door to the spring, on the left of the fountain, in a frame of big stones
  kit.material = lime; const [d0, d1, s0, s1] = [-1.87, -1.27, 0.95, 2.1];
  const face = facade(kit, 0, -0.03, 0, 1); for (const [a, b, c, d] of [[-2.1, d0, -0.5, TOPS], [d1, -0.97, -0.5, TOPS], [d0, d1, -0.5, s0], [d0, d1, s1, TOPS]]) face.panel(a, b, c, d, 0);
  kit.quad(v3(-2.1, TOPS, -0.03), v3(-0.97, TOPS, -0.03), v3(-0.97, TOPS, -1.3), v3(-2.1, TOPS, -1.3), UP); kit.quad(v3(-2.1, 1.9, -1.3), v3(-0.97, 1.9, -1.3), v3(-0.97, TOPS, -1.3), v3(-2.1, TOPS, -1.3), v3(0, 0, -1));
  kit.material = old ? 'timber' : 'doorRed'; face.panel(d0, d1, s0, s1, -0.14); kit.material = 'stoneOld';
  for (const [a, b, c, d] of [[d0 - 0.2, d0, s0 - 0.02, s1], [d1, d1 + 0.2, s0 - 0.25, s1], [d0 - 0.2, d1 + 0.22, s1, s1 + 0.24], [d0 - 0.1, d1, s0 - 0.16, s0]]) face.block(a, b, c, d, -0.14, 0.05);
  if (near) { kit.material = old ? 'timberDark' : 'rust'; for (const u of [-1.72, -1.57, -1.42]) face.block(u - 0.006, u + 0.006, s0, s1, -0.14, -0.13); kit.material = 'iron'; for (const y of [1.2, 1.85]) face.block(d0, d0 + 0.3, y, y + 0.035, -0.14, -0.125); }

  // the fountain: a plastered block, its cornice, the gable over it
  kit.material = lime; kit.box(0, -0.65, -0.5, CORNICE + 0.02, 0.97, 0.65);
  kit.material = 'stoneOld';
  if (detail === 2) f.block(-1.06, 1.06, CORNICE, TOPS, -1.3, 0.09);
  else {
    const prof: P2[] = detail ? [[0, 0], [0.04, 0.05], [0.13, 0.12], [0.13, 0.19], [0.02, 0.25]] : [[0, 0], [0.035, 0], [0.035, 0.045], [0.06, 0.055], [0.1, 0.075], [0.13, 0.11], [0.14, 0.15], [0.13, 0.19], [0.1, 0.215], [0.02, 0.25]];
    // along the front and round the right corner, over the stair
    for (let j = 1; j < prof.length; j++) {
      const [d, h] = prof[j - 1], [e, g] = prof[j], p = (k: number, q: number): V3[] => [v3(-1.07, CORNICE + q, k), v3(0.97 + k, CORNICE + q, k), v3(0.97 + k, CORNICE + q, -1.3)], [u, v] = [p(d, h), p(e, g)];
      kit.quad(u[0], u[1], v[1], v[0], v3(0, d - e, g - h)); kit.quad(u[1], u[2], v[2], v[1], v3(g - h, d - e, 0));
    }
    kit.fan([v3(-1.07, CORNICE, -0.02), ...prof.map(([d, h]) => v3(-1.07, CORNICE + h, d))], v3(-1, 0, 0)); kit.fan([v3(0.95, CORNICE, -1.3), ...prof.map(([d, h]) => v3(0.97 + d, CORNICE + h, -1.3))], v3(0, 0, -1));
    kit.quad(v3(-1.07, TOPS, 0.02), v3(1, TOPS, 0.02), v3(1, TOPS, -1.3), v3(-1.07, TOPS, -1.3), UP);
  }
  gable(f, TOPS, detail); arms(f, detail);
  // the slab with its one spout, a low kerb under it
  kit.material = 'stone'; f.block(-0.5, 0.13, 0.08, 0.68, 0, 0.018);
  if (detail === 2) return;
  kit.material = 'stoneDark'; plate(kit, f.at, circle(-0.2, 0.31, 0.045, 8), 0.016, 0.022); kit.material = 'iron'; kit.beam(v3(-0.2, 0.3, 0), v3(-0.2, 0.29, 0.07), 0.035, 0.035, UP, [true, true]);
  kit.material = 'stoneOld'; for (const [x, z, a, b] of [[-0.2, 0.62, 0.5, 0.07], [-0.63, 0.29, 0.07, 0.28], [0.23, 0.29, 0.07, 0.28]]) kit.box(x, z, -0.3, 0.12, a, b);
  kit.material = 'water'; kit.quad(v3(-0.57, 0.05, 0), v3(0.17, 0.05, 0), v3(0.17, 0.05, 0.56), v3(-0.57, 0.05, 0.56), UP);
  jet(kit, v3(-0.2, 0.28, 0.075), v3(-0.2, 0.05, 0.19), 0.16, 0, 0.018);
};
export const CASTANHEIRO_KINDS = { castanheiro };
