import { v3, type MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Detail } from '../build.ts';
import type { Ground, Street } from '../city.ts';
import { pathOf } from '../walls.ts';

const UP = v3(0, 1, 0);
type P = readonly [number, number];

// Escadas Monumentais, looking down from Largo de D. Dinis. The five flights of 25 are recorded by the UC. Where the flights begin and end, their heights and the
// clear breadth of 14.4 m, the same all the way down, are off the laser survey of 2024; the two stone balls off street views of June 2026, checked by the
// photograph alta-72 of the 1950s and the paving plan alta-283 (sites/coimbra-timeline/dossiers/year-1960/praca-dom-dinis.md).
/** Each flight's head and foot along the line of the stair, m */
export const FLIGHTS: readonly P[] = [[16.1, 24.95], [28.8, 37.65], [41.65, 50.3], [54.25, 63.25], [67.35, 76.2]];
/** the head of the stair, its four landings and its foot, m over the sea */
export const LEVELS = [97.34, 93.12, 88.92, 84.82, 80.55, 76.35] as const;
/** The middle of the stair beside its line, half its clear breadth, the breadth of a parapet and its height over the steps */
export const MIDDLE = 0.25, HALF = 7.2, PARAPET = 1.25, TALL = 0.5;
/** The pedestals of the balls: where along the stair, how far from its middle, half their breadth, their height; the ball's radius and the height of its middle */
export const BALL = { s: 14.5, u: 9.4, half: 1.4, tall: 4.3, radius: 1.87, middle: 6.35 } as const;

export function monumentalSteps(kit: MeshKit, way: Street, ground: Ground, detail: Detail) {
  const path = pathOf([way.line[0], way.line.at(-1)!]), { x, z, tx, tz, nx, nz } = path.spot(0);
  const at = (s: number, u: number, h: number) => v3(x + s * tx + (u + MIDDLE) * nx, h, z + s * tz + (u + MIDDLE) * nz);
  const land = (s: number, u: number) => ground(x + s * tx + (u + MIDDLE) * nx, z + s * tz + (u + MIDDLE) * nz);
  // the survey's heights, unless the map's land would come through them
  const level = LEVELS.map((h, i) => {
    const ss = i === 0 ? [BALL.s, FLIGHTS[0][0]] : i === 5 ? [FLIGHTS[4][1]] : [FLIGHTS[i - 1][1], FLIGHTS[i][0]];
    return Math.max(h, ...ss.flatMap((s) => [-HALF, -HALF / 2, 0, HALF / 2, HALF].map((u) => land(s, u) + 0.06)));
  });
  const down = v3(tx, 0, tz), foot = (s: number, u: number, h: number) => Math.min(land(s, u), h) - 0.8;
  const top = (a: number, b: number, l: number, r: number, h: number, k = h) => kit.quad(at(a, l, h), at(a, r, h), at(b, r, k), at(b, l, k), UP);
  // the head of the stair: a strip of pale setts along the road, then slabs
  const head = FLIGHTS[0][0], out = BALL.u + BALL.half;
  kit.material = 'setts'; top(9.4, 12.4, -out, out, level[0]);
  kit.material = 'slabPale'; top(12.4, head, -out, out, level[0]);
  kit.material = 'stone';
  kit.quad(at(9.4, -out, level[0] - 0.9), at(9.4, out, level[0] - 0.9), at(9.4, out, level[0]), at(9.4, -out, level[0]), v3(-tx, 0, -tz));
  for (const k of [-1, 1]) kit.quad(at(9.4, k * out, level[0] - 0.9), at(head, k * out, level[0] - 2), at(head, k * out, level[0]), at(9.4, k * out, level[0]), v3(nx * k, 0, nz * k));
  FLIGHTS.forEach(([a, b], i) => {
    const high = level[i], low = level[i + 1], n = [25, 5, 1][detail], dy = (high - low) / n, ds = (b - a) / n;
    if (detail === 2) { kit.material = 'marble'; top(a, b, -HALF, HALF, high, low); }
    else for (let j = 0; j < n; j++) {
      // the first riser stands at the head of the flight: the tread of step j lies below it
      const s = a + j * ds, y = high - j * dy, edge = detail ? y : y - 0.028;
      kit.material = 'stoneOld';
      kit.quad(at(s, -HALF, edge), at(s, HALF, edge), at(s, HALF, y - dy), at(s, -HALF, y - dy), down);
      if (!detail) { kit.material = 'setts'; kit.quad(at(s, -HALF, y), at(s, HALF, y), at(s, HALF, edge), at(s, -HALF, edge), down); }
      kit.material = 'marble'; top(s, s + ds, -HALF, HALF, y - dy);
    }
    const next = FLIGHTS[i + 1]?.[0] ?? b + 1.2;
    kit.material = 'slabPale'; top(b, next, -HALF, HALF, low);
    // a broad sloping slab on either side, level along the landings
    const runs: [number, number, number, number][] = [[a, b, high, low], [b, i < 4 ? next : b + 0.8, low, low]];
    if (!i) runs.unshift([BALL.s - BALL.half, a, high, high]);
    for (const k of [-1, 1]) for (const [s, e, h, l] of runs) {
      const u = k * HALF, v = k * (HALF + PARAPET);
      kit.material = 'stone';
      kit.quad(at(s, v, foot(s, v, h)), at(e, v, foot(e, v, l)), at(e, v, l + TALL), at(s, v, h + TALL), v3(nx * k, 0, nz * k));
      kit.quad(at(s, u, h - 0.3), at(e, u, l - 0.3), at(e, u, l + TALL), at(s, u, h + TALL), v3(-nx * k, 0, -nz * k));
      kit.material = 'concrete'; top(s, e, u, v, h + TALL, l + TALL);
      kit.material = 'stone';
      if (i === 4 && s === b) kit.quad(at(e, u, l - 0.6), at(e, v, foot(e, v, l)), at(e, v, l + TALL), at(e, u, l + TALL), down);
      if (!i && e === a) kit.quad(at(s, u, h - 0.3), at(s, v, h - 0.3), at(s, v, h + TALL), at(s, u, h + TALL), v3(-tx, 0, -tz));
    }
  });
  for (const k of [-1, 1]) ball(kit, at, k * BALL.u, level[0], detail);
  terraceWall(kit, at, land, level[0]);
}

type At = (s: number, u: number, h: number) => ReturnType<typeof v3>;

/** A stone ball in seven courses on four blocks, on a tall square pedestal. */
function ball(kit: MeshKit, at: At, u: number, floor: number, detail: Detail) {
  const { s, half, tall, radius: r, middle } = BALL, p = at(s, u, 0), a = at(s + 1, u, 0), b = at(s, u + 1, 0), d = v3(a.x - p.x, 0, a.z - p.z), n = v3(b.x - p.x, 0, b.z - p.z);
  const block = (ds: number, du: number, hs: number, hu: number, low: number, high: number) => {
    const c = [[-hs, -hu], [hs, -hu], [hs, hu], [-hs, hu]].map(([i, j]) => [s + ds + i, u + du + j] as const);
    c.forEach(([i, j], q) => { const [k, l] = c[(q + 1) % 4], out = q % 2 ? d.clone().multiplyScalar(q === 1 ? 1 : -1) : n.clone().multiplyScalar(q ? 1 : -1); kit.quad(at(i, j, low), at(k, l, low), at(k, l, high), at(i, j, high), out); });
    kit.quad(at(...c[0], high), at(...c[1], high), at(...c[2], high), at(...c[3], high), UP);
  };
  kit.material = 'concrete'; block(0, 0, half, half, floor - 2.2, floor + tall);
  if (detail < 2) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) block(i * 1, j * 1, i ? 0.35 : 0.42, i ? 0.42 : 0.35, floor + tall - 0.02, floor + tall + 0.42);
  const y = floor + middle, round = [48, 20, 10][detail];
  if (detail) { const m = [0, 8, 6][detail]; turned(kit, p.x, p.z, Array.from({ length: m + 1 }, (_, i): [number, number] => { const t = Math.PI * (i / m - 0.5); return [r * Math.cos(t), y + r * Math.sin(t)]; }), round); return; }
  // the joints between the courses lie at these heights, in radii from the middle
  const joints = [-1, -0.71, -0.39, -0.07, 0.24, 0.54, 0.77, 1].map(Math.asin);
  for (let i = 0; i < 7; i++) {
    const [low, high] = [joints[i] + (i ? 0.012 : 0), joints[i + 1] - (i < 6 ? 0.012 : 0)], m = i % 6 ? 3 : 5;
    kit.material = 'concrete';
    turned(kit, p.x, p.z, Array.from({ length: m + 1 }, (_, j): [number, number] => { const t = low + (high - low) * j / m; return [r * Math.cos(t), y + r * Math.sin(t)]; }), round, 0, i < 6 ? 'open' : 'closed');
    if (i < 6) { kit.material = 'settsDark'; turned(kit, p.x, p.z, [[r * Math.cos(high), y + r * Math.sin(high)], [(r - 0.035) * Math.cos(joints[i + 1]), y + (r - 0.035) * Math.sin(joints[i + 1])], [r * Math.cos(joints[i + 1] + 0.012), y + r * Math.sin(joints[i + 1] + 0.012)]], round, 0, 'open'); }
  }
}

/** The low wall along the edge of the terrace, from the southern pedestal to the south (street view of June 2026). */
function terraceWall(kit: MeshKit, at: At, land: (s: number, u: number) => number, floor: number) {
  const a = BALL.s + 0.55, b = a + 0.6, from = BALL.u + BALL.half, to = from + 12.5, high = floor + 0.45;
  const p = at(a, from, 0), q = at(b, from, 0), d = v3(q.x - p.x, 0, q.z - p.z).normalize(), low = (s: number, u: number) => Math.min(land(s, u), floor) - 0.5;
  kit.material = 'stone';
  for (const [s, k] of [[a, -1], [b, 1]]) kit.quad(at(s, from, low(s, from)), at(s, to, low(s, to)), at(s, to, high), at(s, from, high), d.clone().multiplyScalar(k));
  kit.quad(at(a, to, low(a, to)), at(b, to, low(b, to)), at(b, to, high), at(a, to, high), v3(-d.z, 0, d.x));
  kit.material = 'concrete'; kit.quad(at(a, from, high), at(b, from, high), at(b, to, high), at(a, to, high), UP);
}

// ── the island in the square ─────────────────────────────────────────────────
// Drawn on the paving plan alta-283 (1950-1965) and laid so: the colour postcard delcampe-260631085 shows it with grass, the orthophotograph of 2025 and street
// views of 2026 with paving where the grass was. The plan has the straight part 13 m longer than it is today.
/** the middle of the king's pedestal, the way from him to the stair, the round's radius, how far the island goes on from his middle, and its corners' radius */
const KING: P = [215.1, 120.8], TURN = -6.7 * Math.PI / 180, ROUND = 13.2, LONG = 40.5, CORNER = 4;
export const ISLAND = { middle: KING, turn: TURN, round: ROUND, long: LONG };
/** The middles of the four double dark courses, from the king's middle and from the island's axis */
const COURSES = [8.7, 10.05, 11.45, 12.8];
/** Grass round the king and in four sectors till it was paved over; when is not known, the round step that took its place is on photographs from 2017 */
const grassIn = (year: number) => year < 2000;

/** Letters of straight strokes, in a box one wide and one high. */
export const LETTERS: Record<string, number[][]> = {
  A: [[0, 0, .5, 1, 1, 0], [.2, .36, .8, .36]], B: [[0, 0, 0, 1, .7, 1, .85, .76, .7, .53, 0, .53], [.7, .53, 1, .27, .75, 0, 0, 0]], C: [[1, .82, .7, 1, .3, 1, 0, .7, 0, .3, .3, 0, .7, 0, 1, .18]],
  E: [[.9, 1, .1, 1, .1, 0, .9, 0], [.1, .52, .7, .52]], G: [[1, .82, .7, 1, .3, 1, 0, .7, 0, .3, .3, 0, .7, 0, 1, .2, 1, .46, .6, .46]], I: [[.5, 0, .5, 1]], M: [[0, 0, .12, 1, .5, .25, .88, 1, 1, 0]],
  N: [[.05, 0, .05, 1, .95, 0, .95, 1]], O: [[.3, 0, 0, .3, 0, .7, .3, 1, .7, 1, 1, .7, 1, .3, .7, 0, .3, 0]], R: [[.05, 0, .05, 1, .7, 1, .9, .76, .7, .5, .05, .5], [.5, .5, .95, 0]],
  S: [[.9, .82, .65, 1, .3, 1, .1, .78, .3, .56, .7, .44, .92, .22, .7, 0, .3, 0, .08, .18]], T: [[0, 1, 1, 1], [.5, 1, .5, 0]], V: [[0, 1, .5, 0, 1, 1]], '.': [[.38, .5, .62, .5]],
};
const WORDS = 'CONIMBRIGENSIS.VNIVERSITAS.';

/** The island of pale calçada round the king, with its dark courses, stars and letters. `bed`: the square's surface. */
export function dinisPaving(kit: MeshKit, bed: Ground, detail: Detail = 0, year = 2026) {
  const [cx, cz] = KING, c = Math.cos(TURN), n = Math.sin(TURN), lift = [0.1, 0.13, 0.2][detail];
  const at = (s: number, u: number, h = 0) => { const x = cx + s * c - u * n, z = cz + s * n + u * c; return v3(x, bed(x, z) + lift + h, z); };
  const end = (u: number, w = ROUND, long = LONG, r = CORNER) => { const o = Math.abs(u) - (w - r); return o > 0 ? long - r + Math.sqrt(Math.max(0, r * r - o * o)) : long; };
  // the surface: strips along the island, closer together towards its sides
  const m = [24, 14, 8][detail], us = Array.from({ length: m + 1 }, (_, i) => -ROUND * Math.cos(Math.PI * i / m)), start = (u: number) => -Math.sqrt(Math.max(0, ROUND * ROUND - u * u));
  const along = Math.ceil((ROUND + LONG) / [3, 6, 12][detail]), sOf = (u: number, j: number) => start(u) + (end(u) - start(u)) * j / along;
  kit.material = 'setts';
  for (let i = 0; i < m; i++) for (let j = 0; j < along; j++) kit.quad(at(sOf(us[i], j), us[i]), at(sOf(us[i], j + 1), us[i]), at(sOf(us[i + 1], j + 1), us[i + 1]), at(sOf(us[i + 1], j), us[i + 1]), UP);
  if (detail === 2) return;
  kit.material = 'stone';
  const rim: P[] = [...us.map((u): P => [start(u), u]), ...[...us].reverse().map((u): P => [end(u), u])];
  rim.forEach((p, i) => { const q = rim[(i + 1) % rim.length], ds = q[0] - p[0], du = q[1] - p[1], l = Math.hypot(ds, du); if (l < 0.01) return; const parts = Math.ceil(l / 4);
    for (let k = 0; k < parts; k++) { const a: P = [p[0] + ds * k / parts, p[1] + du * k / parts], b: P = [p[0] + ds * (k + 1) / parts, p[1] + du * (k + 1) / parts]; const o = at(a[0], a[1]), e = at(b[0], b[1]), no = v3((-du * c - ds * n), 0, (-du * n + ds * c)); const mid = at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), from = at(8, 0); if (no.x * (mid.x - from.x) + no.z * (mid.z - from.z) < 0) no.negate();
      kit.quad(v3(o.x, o.y - lift - 0.15, o.z), v3(e.x, e.y - lift - 0.15, e.z), e, o, no.normalize()); } });
  const polar = (r: number, a: number, h: number) => at(r * Math.cos(a), r * Math.sin(a), h);
  const ring = (r0: number, r1: number, h: number, from = (_: number) => 0, to = (_: number) => 2 * Math.PI, parts = 96) => {
    for (let i = 0; i < parts; i++) { const a = (r: number, k: number) => from(r) + (to(r) - from(r)) * k / parts; kit.quad(polar(r0, a(r0, i), h), polar(r1, a(r1, i), h), polar(r1, a(r1, i + 1), h), polar(r0, a(r0, i + 1), h), UP); }
  };
  if (grassIn(year)) {
    kit.material = 'lawn';
    ring(0.9, 3.6, 0.07, undefined, undefined, detail ? 16 : 40);
    for (let q = 0; q < 4; q++) { const a = Math.PI / 4 + q * Math.PI / 2, gap = (r: number) => Math.asin(1.2 / r); for (const [r0, r1] of [[5.95, 7.15], [7.15, 8.35]]) ring(r0, r1, 0.035, (r) => a + gap(r), (r) => a + Math.PI / 2 - gap(r), detail ? 5 : 14); }
    kit.material = 'stone';
    ring(3.6, 3.78, 0.09, undefined, undefined, detail ? 16 : 40);
  }
  // the field between the courses: squares of greyer setts with pale joints
  const field = 8.3, last = LONG - 4.9, pace = 2 * field / 5;
  kit.material = 'cobbles';
  const rows = Math.round((last - 7) / pace), edge = Math.sqrt(ROUND * ROUND - 0.2);
  for (let i = 0; i < 5; i++) for (let j = -2; j < rows; j++) {
    const u0 = -field + i * pace + 0.16, u1 = u0 + pace - 0.32, s1 = last - (rows - 1 - j) * pace - 0.16, s0 = s1 - pace + 0.32, cut = (u: number) => Math.max(s0, Math.sqrt(edge * edge - u * u) + 0.1);
    if (s1 <= cut(u0) + 0.1 && s1 <= cut(u1) + 0.1) continue;
    const p = [0, 0.5, 1].map((k) => u0 + (u1 - u0) * k);
    for (let k = 0; k < 2; k++) kit.quad(at(Math.min(s1, cut(p[k])), p[k], 0.025), at(s1, p[k], 0.025), at(s1, p[k + 1], 0.025), at(Math.min(s1, cut(p[k + 1])), p[k + 1], 0.025), UP);
  }
  if (detail) { kit.material = 'settsDark'; for (const r of COURSES) ring(r - 0.17, r + 0.17, 0.05, undefined, undefined, 40); return; }
  kit.material = 'settsDark';
  const stripe = (line: P[]) => { for (let i = 0; i + 1 < line.length; i++) { const [p, q] = [line[i], line[i + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = -(q[1] - p[1]) / l * 0.075, b = (q[0] - p[0]) / l * 0.075; kit.quad(at(p[0] - a, p[1] - b, 0.04), at(q[0] - a, q[1] - b, 0.04), at(q[0] + a, q[1] + b, 0.04), at(p[0] + a, p[1] + b, 0.04), UP); } };
  const star = (s: number, u: number, turn: number) => { for (let i = 0; i < 4; i++) { const a = turn + i * Math.PI / 4, l = i % 2 ? 0.34 : 0.55, w = 0.045, [x, y] = [Math.cos(a), Math.sin(a)]; kit.quad(at(s - x * l, u - y * l, 0.04), at(s + y * w, u - x * w, 0.04), at(s + x * l, u + y * l, 0.04), at(s - y * w, u + x * w, 0.04), UP); } };
  for (const r of COURSES) for (const o of [-0.14, 0.14]) {
    const w = r + o;
    ring(w - 0.075, w + 0.075, 0.04);
    // the same course along the sides and round the far end
    const long = LONG - (ROUND - w), corner = Math.max(0.02, CORNER - (ROUND - w)), side: P[] = [], from = Math.sqrt(Math.max(0, ROUND * ROUND - w * w)) + 0.05;
    for (let s = from; s < long - corner - 1; s += 4) side.push([s, w]);
    for (let i = 0; i <= 6; i++) { const a = Math.PI / 2 * (1 - i / 6); side.push([long - corner + corner * Math.cos(a), w - corner + corner * Math.sin(a)]); }
    const far = [...side, ...Array.from({ length: 5 }, (_, i): P => [long, (w - corner) * (1 - (i + 1) / 3)]).filter((p) => p[1] > corner - w), ...side.map(([s, u]): P => [s, -u]).reverse()];
    stripe(far);
  }
  COURSES.slice(0, 3).forEach((r, i) => {
    const w = (r + COURSES[i + 1]) / 2, many = [18, 20, 24][i], long = LONG - (ROUND - w), from = Math.sqrt(ROUND * ROUND - w * w) + 1.2;
    for (let k = 0; k < many; k++) { const a = (k + i * 0.5) * 2 * Math.PI / many; star(w * Math.cos(a), w * Math.sin(a), a); }
    for (let s = from + i * 0.9; s < long - 1.5; s += 2.95) for (const k of [-1, 1]) star(s, k * w, 0);
    for (let u = -w + 2.2; u < w - 1.6; u += 2.95) star(long, u, 0);
  });
  // the name of the university, read from outside the ring (tops to the king), beginning on the west
  const step = 2 * Math.PI / WORDS.length;
  [...WORDS].forEach((l, i) => {
    const mid = Math.PI * 190 / 180 - (i + 1) * step - TURN, put = (x: number, y: number): P => { const r = 5.55 - 1.6 * y, a = mid - (x - 0.5) * step * 0.74; return [r * Math.cos(a), r * Math.sin(a)]; };
    for (const line of LETTERS[l]) for (let k = 0; k + 3 < line.length; k += 2) { const p = put(line[k], line[k + 1]), q = put(line[k + 2], line[k + 3]), d = Math.hypot(q[0] - p[0], q[1] - p[1]), a = -(q[1] - p[1]) / d * 0.11, b = (q[0] - p[0]) / d * 0.11; kit.quad(at(p[0] - a, p[1] - b, 0.045), at(q[0] - a, q[1] - b, 0.045), at(q[0] + a, q[1] + b, 0.045), at(p[0] + a, p[1] + b, 0.045), UP); }
  });
}
