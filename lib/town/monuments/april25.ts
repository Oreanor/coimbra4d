import type { Builder } from '../build.ts';
import type { MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import { UP, v3 } from './medievalKit.ts';

// The monument to the 25th of April, Rua Antero de Quental (ticket 1204): a ball held between two bent sheets, by Ana Rosmaninho, on a platform of slate by Luís Neto; 25 April 2001.
//   KNOWN: its place and the platform's outline, the orthophoto of 2025; its look, the newspaper's photograph of April 2020 and two street panoramas of January 2022.
//   RESTORED, off the two panoramas, good to 10 %: sheets 4.5 m high and 2.5 m broad, the ball 2.1 m, 5.2 m in all.
//   SIMPLIFIED: the way down to the car park under the street side is a dark strip at the height of the ground, as the relief has no hole there.
// Its own frame: x to the east, z to the south (turn 180), 0 at the middle between the sheets. Everything: sites/coimbra-timeline/dossiers/today/monumento-25-abril/README.md

const HIGH = 4.5, WIDE = 2.5, THICK = 0.24, BALL = 1.05, MID = 4.1;
/** The inner face of a sheet, from the middle: nearest a little under half its height. */
const bend = (h: number) => 0.73 + 0.1 * (h - 2.2) ** 2;

function sheets(kit: MeshKit, detail: number) {
  const n = [14, 7, 3][detail]; kit.material = 'bronze';
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const [a, b] = [HIGH * i / n, HIGH * (i + 1) / n], p = (x: number, h: number, d: number) => v3(x, h, s * (bend(h) + d)), slope = 0.2 * ((a + b) / 2 - 2.2), W = WIDE / 2;
    kit.quad(p(-W, a, 0), p(W, a, 0), p(W, b, 0), p(-W, b, 0), v3(0, slope, -s));
    kit.quad(p(-W, a, THICK), p(W, a, THICK), p(W, b, THICK), p(-W, b, THICK), v3(0, -slope, s));
    for (const e of [-1, 1]) kit.quad(p(e * W, a, 0), p(e * W, a, THICK), p(e * W, b, THICK), p(e * W, b, 0), v3(e, 0, 0));
    if (i === n - 1) kit.quad(p(-W, b, 0), p(W, b, 0), p(W, b, THICK), p(-W, b, THICK), UP);
  }
}

function ball(kit: MeshKit, detail: number) {
  const around = [28, 14, 8][detail], up = around / 2; kit.material = 'lead';
  const at = (i: number, j: number) => { const a = i / around * 2 * Math.PI, b = (j / up - 0.5) * Math.PI; return v3(Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)); };
  const put = (i: number, j: number) => at(i, j).multiplyScalar(BALL).add(v3(0, MID, 0));
  for (let i = 0; i < around; i++) for (let j = 0; j < up; j++) {
    const out = at(i + 0.5, j + 0.5);
    if (j === 0) kit.tri(put(i, 0), put(i, 1), put(i + 1, 1), out); else if (j === up - 1) kit.tri(put(i, j), put(i, up), put(i + 1, j), out); else kit.quad(put(i, j), put(i + 1, j), put(i + 1, j + 1), put(i, j + 1), out);
  }
}

type P = readonly [x: number, z: number];
/** The platform, from the middle between the sheets: its south corner, then round by the west arm, the edge of the way down, and the east arm. */
const SOUTH: P = [-0.3, 3.8], RIM: readonly P[] = [[-11.4, -4], [-9.3, -5.9], [-4.8, -3], [8.7, -2.9], [11.5, -4.6], [14.4, -5.8], [15.2, -3.6]];
/** The west arm's end, where five steps come up. */
const FOOT: readonly [P, P] = [[-14.6, -6.2], [-13.6, -7.6]], STEPS = 5;
/** It rises to the east with the street. */
const lie = (x: number) => 0.022 * x;
/** The street side of the way down. */
const KERB: readonly P[] = [[-12.8, -7.8], [0, -7], [14.6, -6.3]];

const april25: Builder = (kit, it, ground, detail) => {
  sheets(kit, detail); ball(kit, detail);
  const top = ([x, z]: P) => Math.max(lie(x), ground(x, z) + 0.05), at = (p: P, y = top(p)) => v3(p[0], y, p[1]);
  kit.material = 'slateDark';
  for (let i = 1; i < RIM.length; i++) kit.tri(at(SOUTH), at(RIM[i - 1]), at(RIM[i]), UP);
  const wall = (a: P, b: P, y = top, low = 0.5) => { const out = v3(b[1] - a[1], 0, a[0] - b[0]), d = (p: P) => at(p, Math.min(y(p) - 0.1, ground(p[0], p[1]) - low)); kit.quad(at(a, y(a)), at(b, y(b)), d(b), d(a), out); };
  const ring = [SOUTH, ...RIM]; ring.forEach((p, i) => wall(ring[(i + 1) % ring.length], p));
  const [o, n] = FOOT, mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], low = Math.min(ground(o[0], o[1]), lie(RIM[0][0]) - 0.15);
  for (let k = 0; k < STEPS; k++) {
    const [a, b] = [k / STEPS, (k + 1) / STEPS], y = low + (lie(RIM[0][0]) - low) * (k + 1) / (STEPS + 1), q = [mix(o, RIM[0], a), mix(o, RIM[0], b), mix(n, RIM[1], b), mix(n, RIM[1], a)] as const;
    kit.quad(at(q[0], y), at(q[1], y), at(q[2], y), at(q[3], y), UP);
    wall(q[0], q[3], () => y); wall(q[1], q[0], () => y); wall(q[3], q[2], () => y);
  }
  // the way down to the car park, drawn level with the ground
  kit.material = 'asphalt'; const edge = RIM.slice(1, 5), flat = (p: P) => at(p, ground(p[0], p[1]) + 0.04), m = KERB[1];
  kit.tri(flat(m), flat(KERB[0]), flat(edge[0]), UP); for (let i = 1; i < edge.length; i++) kit.tri(flat(m), flat(edge[i - 1]), flat(edge[i]), UP); kit.tri(flat(m), flat(edge[3]), flat(KERB[2]), UP);
  // The glass fence round it: posts and a rail only, as a pane drawn solid would read as a wall.
  if (detail > 1) return;
  const fence = (line: readonly P[], foot: (p: P) => number) => { kit.material = 'lead'; for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]], count = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (detail ? 6 : 1.5))), out = v3(b[1] - a[1], 0, a[0] - b[0]).normalize();
    for (let k = i > 1 ? 1 : 0; k <= count; k++) { const p = mix(a, b, k / count), y = foot(p); kit.beam(at(p, y - 0.1), at(p, y + 1.05), 0.03, 0.03, out, [false, true]); }
    kit.beam(at(a, foot(a) + 1.07), at(b, foot(b) + 1.07), 0.04, 0.04, UP, [true, true]);
  } };
  fence(edge, top); fence(KERB, (p) => ground(p[0], p[1]));
};

export const APRIL_KINDS: Record<string, Builder> = { april25 };
