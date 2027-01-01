import * as THREE from 'three';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Builder } from '../build.ts';
import { FOUNTAIN, lakeFountain } from './lakeFountain.ts';

/**
 * The great round lake at the top of the garden of the canons (Parque de Santa Cruz), from 1736.
 *   KNOWN: its middle and its rim: orthophoto and LiDAR of 2024-25, which also have the level round walk about it; the ring of the hedge: sheet 11 of the plan of 1934, 23.2 m from the middle.
 *   The wall of clipped cypress 40 to 50 feet high, the seat at its foot and the one orange tree on the island (data/greens.json): W. Henry, summer of 1811 (Trifles from my Port-folio, 1839, I, p. 46).
 *   The wall is close, broken only by a few arches trained of its own boughs, each with an alley behind; stone seats lean on it, an iron railing goes round the water, and on one side a thick
 *   stream falls in with a roar: Archivo Pittoresco, c. 1864, p. 253. High walls of cedar yet: Simões de Castro 1867, p. 248; Borges de Figueiredo 1886. The plan of 1934 draws a thin low hedge in their place.
 *   GUESS: the year the wall went (1895, the town bought the garden in 1885), how many arches and where: to the cascade, to the Triton's spring, and two to the alleys of 1934; the look of the seats, the railing and the spout;
 *   the railing is told of in 1864 only, so it is not drawn before 1834.
 */
export const LAKE = { middle: -15.5, rim: 15.5, island: 3.1, hedge: [22.5, 23.9], high: 12.6, wallTo: 1895, railFrom: 1834, boxFrom: 1974, arches: [180, 69, 270, 327] } as const;
type V3 = THREE.Vector3;
const RAD = Math.PI / 180, rnd = (i: number, j: number) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

/** A bent body about the lake between two distances and two turns; its heights may go with the turn. */
function bow(kit: MeshKit, [r0, r1]: readonly [number, number], [a0, a1]: readonly [number, number], n: number, low: (a: number) => number, high: (a: number) => number, ends = true) {
  const at = (r: number, a: number, y: number) => new THREE.Vector3(Math.cos(a) * r, y, LAKE.middle + Math.sin(a) * r), up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < n; i++) {
    const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n, m = (a + b) / 2, out = new THREE.Vector3(Math.cos(m), 0, Math.sin(m)), back = out.clone().negate();
    kit.quad(at(r1, a, low(a)), at(r1, b, low(b)), at(r1, b, high(b)), at(r1, a, high(a)), out); kit.quad(at(r0, a, low(a)), at(r0, b, low(b)), at(r0, b, high(b)), at(r0, a, high(a)), back);
    kit.quad(at(r0, a, high(a)), at(r0, b, high(b)), at(r1, b, high(b)), at(r1, a, high(a)), up);
  }
  if (ends) for (const [a, s] of [[a0, -1], [a1, 1]] as const) kit.quad(at(r0, a, low(a)), at(r1, a, low(a)), at(r1, a, high(a)), at(r0, a, high(a)), new THREE.Vector3(-Math.sin(a) * s, 0, Math.cos(a) * s));
}

/** The clipped wall: near even faces, a soft edge at the head, arches cut through it. */
function cypressWall(kit: MeshKit, land: (r: number, a: number) => number, detail: 0 | 1 | 2) {
  const [r0, r1] = LAKE.hedge, mean = (r0 + r1) / 2, half = 1.55 / mean, step = [1.05, 2.4, 6][detail] / mean, rows = [11, 5, 1][detail], cut = [8, 6, 2][detail];
  const doors = LAKE.arches.map((d) => d * RAD).sort((a, b) => a - b);
  // the turns of the columns: even ones between the arches, closer ones in them
  const turns: { a: number; door: number | null }[] = [];
  doors.forEach((d, k) => {
    const from = d + half, to = (doors[k + 1] ?? doors[0] + 2 * Math.PI) - half, n = Math.max(1, Math.round((to - from) / step));
    for (let i = 0; i < cut; i++) turns.push({ a: d - half + 2 * half * i / cut, door: d });
    for (let i = 0; i < n; i++) turns.push({ a: from + (to - from) * i / n, door: null });
  });
  const N = turns.length, foot = (a: number) => Math.min(land(r0 - 0.2, a), land(r1 + 0.2, a)) - 0.4;
  const crown = (a: number, d: number) => { const t = Math.min(1, Math.abs(a - d) / half); return land(mean, a) + 2.5 + 1.75 * Math.sqrt(Math.max(0, 1 - t * t)); };
  const head = (i: number) => LAKE.high + (detail < 2 && turns[i].door === null ? (rnd(i, 7) - 0.5) * 0.28 : 0), low = [3, 1, 1][detail];
  /** The line the two belts of the wall meet on: the crown over an arch, its springing everywhere else. */
  const seam = (a: number, door: number | null) => door === null ? land(mean, a) + 2.5 : crown(a, door);
  /** A point of a face: column i, `j` rows over the seam (or under it), side 0 to the water, 1 to the wood. */
  const spot = (i: number, j: number, side: 0 | 1, line: number): V3 => {
    const k = i % N, { a } = turns[k], y0 = foot(a), y = j < 0 ? line + (line - y0) * j / low : line + (head(k) - line) * j / rows, lean = Math.max(0, (y - y0) / (head(k) - y0)), free = detail < 2 && turns[k].door === null && turns[(k + N - 1) % N].door === null && j !== 0 && j > -low && j < rows;
    const r = (side ? r1 : r0) + (side ? -1 : 1) * (lean * 0.22 + (j === rows ? 0.16 : 0)) + (free ? (rnd(k + side * 400, j + 50) - 0.5) * 0.17 : 0);
    return new THREE.Vector3(Math.cos(a) * r, y, LAKE.middle + Math.sin(a) * r);
  };
  const UP = new THREE.Vector3(0, 1, 0), DOWN = new THREE.Vector3(0, -1, 0);
  kit.material = 'pitch';
  for (let i = 0; i < N; i++) {
    const here = turns[i], next = turns[(i + 1) % N], turnOn = next.a < here.a - 1e-9 ? 2 * Math.PI : 0, m = (here.a + next.a + turnOn) / 2, out = new THREE.Vector3(Math.cos(m), 0, Math.sin(m)), back = out.clone().negate(), d = here.door;
    const p = seam(here.a, d), q = seam(next.a + turnOn, d);
    for (const side of [0, 1] as const) for (let j = d === null ? -low : 0; j < rows; j++) kit.quad(spot(i, j, side, p), spot(i + 1, j, side, q), spot(i + 1, j + 1, side, q), spot(i, j + 1, side, p), side ? out : back);
    kit.quad(spot(i, rows, 0, p), spot(i + 1, rows, 0, q), spot(i + 1, rows, 1, q), spot(i, rows, 1, p), UP);
    if (d === null) continue;
    kit.quad(spot(i, 0, 0, p), spot(i + 1, 0, 0, q), spot(i + 1, 0, 1, q), spot(i, 0, 1, p), DOWN);
    // the sides of the way through
    const first = i === 0 || turns[i - 1].door !== d, last = next.door !== d, way = new THREE.Vector3(-Math.sin(d), 0, Math.cos(d));
    for (let j = -low; j < 0; j++) {
      if (first) kit.quad(spot(i, j, 0, p), spot(i, j, 1, p), spot(i, j + 1, 1, p), spot(i, j + 1, 0, p), way);
      if (last) kit.quad(spot(i + 1, j, 0, q), spot(i + 1, j, 1, q), spot(i + 1, j + 1, 1, q), spot(i + 1, j + 1, 0, q), way.clone().negate());
    }
  }
}

/** sereiaLake: the round lake that fed the jets by its fall, its island; nothing in `look`. */
export const sereiaLake: Builder = (kit, _it, ground, detail, year) => {
  const { middle: z, rim: R, island } = LAKE, n = [48, 24, 12][detail], land = (r: number, a: number) => ground(Math.cos(a) * r, z + Math.sin(a) * r); let y = -1e9, low = 1e9;
  for (let i = 0; i < 16; i++) for (const r of [0, 5, 10, R]) { const g = land(r, i * Math.PI / 8); y = Math.max(y, g); low = Math.min(low, g); }
  const top = Math.min(y, 0.6) + 0.12;
  kit.material = 'water'; turned(kit, 0, z, [[R - 0.3, top], [0, top + 0.01]], n);
  kit.material = 'stone'; turned(kit, 0, z, [[R + 0.15, low - 0.8], [R + 0.15, top + 0.32], [R + 0.2, top + 0.34], [R + 0.2, top + 0.44], [R - 0.35, top + 0.44], [R - 0.35, top - 0.2]], n);
  if (year >= FOUNTAIN.from) lakeFountain(kit, z, island, top, detail, year);
  else { turned(kit, 0, z, [[island, top - 0.3], [island, top + 0.4], [island - 0.4, top + 0.4], [island - 0.4, top + 0.3]], detail ? 10 : 24); kit.material = 'lawn'; turned(kit, 0, z, [[island - 0.35, top + 0.32], [0, top + 0.42]], 12); }
  // today a hedge of box stands on the grass behind the rim (photographs of 24 August 1974 and of 2014)
  if (year >= LAKE.boxFrom) { kit.material = 'hedge'; bow(kit, [R + 0.65, R + 1.25], [0, 2 * Math.PI], [72, 36, 14][detail], (a) => land(R + 0.9, a) - 0.3, () => top + 1.45, false); }
  if (year >= LAKE.wallTo) return;
  cypressWall(kit, land, detail);
  const doors = LAKE.arches.map((d) => d * RAD).sort((a, b) => a - b), inner = LAKE.hedge[0];
  // seats of stone against the foot of the wall, two between each pair of arches
  kit.material = 'stoneOld';
  doors.forEach((d, k) => { const to = doors[k + 1] ?? doors[0] + 2 * Math.PI; for (const t of [0.3, 0.7]) { const m = d + (to - d) * t, w = 1.5 / inner, y0 = land(inner - 0.4, m);
    if (detail < 2) for (const e of [-0.8, 0, 0.8]) bow(kit, [inner - 0.52, inner - 0.08], [m + e * w - 0.006, m + e * w + 0.006], 1, () => y0 - 0.35, () => y0 + 0.36);
    bow(kit, [inner - 0.6, inner - 0.02], [m - w, m + w], detail ? 2 : 5, () => y0 + 0.36, () => y0 + 0.47); } });
  // the stream that falls in, on the side of the hill and of the Triton's spring
  const fall = 69 * RAD, f = 0.9 / R; kit.material = 'stoneOld';
  for (const s of [-1, 1]) bow(kit, [R - 0.45, R + 0.55], [fall + s * f - 0.02, fall + s * f + 0.02], 1, () => top - 0.3, () => top + 1.25); bow(kit, [R - 0.5, R + 0.6], [fall - f - 0.03, fall + f + 0.03], 2, () => top + 1.25, () => top + 1.42); bow(kit, [R - 0.1, R + 0.5], [fall - f, fall + f], 2, () => top - 0.3, () => top + 0.8);
  kit.material = 'water'; bow(kit, [R - 0.55, R + 0.45], [fall - f * 0.72, fall + f * 0.72], 2, () => top - 0.1, () => top + 0.86);
  if (year < LAKE.railFrom) return;
  kit.material = 'iron'; const r = R - 0.06, from = fall + f + 0.05, to = fall - f - 0.05 + 2 * Math.PI, foot = top + 0.44, arc = (to - from) * r;
  for (const h of [0.12, 0.86]) bow(kit, [r - 0.025, r + 0.025], [from, to], [64, 32, 14][detail], () => foot + h, () => foot + h + 0.04);
  if (detail === 2) return;
  const posts = Math.round(arc / 1.9); for (let i = 0; i <= posts; i++) { const a = from + (to - from) * i / posts; bow(kit, [r - 0.03, r + 0.03], [a - 0.002, a + 0.002], 1, () => foot - 0.02, () => foot + 1); }
  if (detail) return;
  const bars = posts * 8; for (let i = 0; i < bars; i++) if (i % 8) { const a = from + (to - from) * i / bars; bow(kit, [r - 0.01, r + 0.01], [a - 0.0007, a + 0.0007], 1, () => foot + 0.14, () => foot + 0.88, true); }
};
