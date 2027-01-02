import type { Builder } from '../build.ts';
import { v3 } from './modernParts.ts';

// The walled garden over Rua de Sobre Ribas, across the lane from the Torre de Anto, behind nos 473 and 3731 (ticket 1200, dossiers/year-1960/torre-de-anto.md): level at 61 m while the lane
// goes down from 60 to 54 beside it, so that its wall is up to 4 m high. Lines: the city's orthophotographs of 2021 and 2024; heights: the laser survey of 2024. The plan of 1960 has the same
// closed line along the lane, that of 1934 a group of trees behind it. Guesses: the year it begins here, 1934; how far the walls rise over the garden; their stone (there is no street view of the lane).

type P = readonly [x: number, z: number];
/** The outer face of the wall of the garden from the corner of no 473 down the lane, then back to no 3731: x, z, the foot, the garden behind it, m over the sea; how far the wall rises over that. */
export const GARDEN_WALL: readonly (readonly [x: number, z: number, foot: number, top: number, over: number])[] = [
  [-202.7, -75.5, 60.95, 61.2, 0.9], [-205.9, -74.9, 60.85, 61.1, 0.9], [-207.7, -74, 59.9, 61.1, 0.6], [-210, -72, 58.9, 61.1, 0.35], [-211.7, -70.5, 58.75, 61.15, 0.35], [-212.9, -69, 58.3, 61.15, 0.35], [-214.5, -67.5, 57.9, 61.25, 0.35],
  [-216.1, -66, 57.4, 61.25, 0.35], [-217.5, -64.7, 57, 61.15, 0.35], [-218.5, -63.9, 56.9, 61.1, 0.35], [-214.5, -63.1, 57, 61.1, 0.35], [-210.7, -62.4, 57.1, 61.15, 0.35], [-209.2, -60.8, 57.1, 61.2, 0.35], [-208.6, -59, 57.1, 61.25, 0.35], [-205.9, -57.6, 57.2, 61.3, 0.35]];
/** The lower plot behind that wall, at 57 m, and its own wall on the lane. */
export const PLOT_WALL: typeof GARDEN_WALL = [[-218.4, -63.9, 56.9, 57.05, 0.4], [-219.8, -61, 55.9, 57.05, 0.4], [-220.9, -59, 55.3, 57, 0.4], [-221.4, -57, 55, 56.95, 0.4], [-222.1, -55, 54.4, 56.9, 0.4], [-222.9, -52.4, 53.7, 56.9, 0.4]];
/** The paved corner between the lane and no 473, level with its door: a low kerb of 0.7 m holds it. */
const CORNER_EDGE: readonly (readonly [x: number, z: number, y: number])[] = [[-206.7, -81.8, 60.95], [-207.3, -79, 60.9], [-207.6, -76.4, 60.85], [-207.5, -74.2, 60.85]];
export const YARD_FROM = 1934;
const EAST = -198.2, THICK = 0.45, clamp = (v: number) => Math.max(0, Math.min(1, v));

/** Where a broken line crosses a row, going down the map. */
const crossing = (line: readonly (readonly number[])[], z: number) => { let i = 0; while (i + 2 < line.length && z > line[i + 1][1]) i++; const [a, b] = [line[i], line[i + 1]]; return a[0] + (b[0] - a[0]) * clamp((z - a[1]) / (b[1] - a[1])); };
// the garden's west side as one line that only goes down: along the lane as far as the corner, then back
const garden = (x: number, z: number) => 61.1 + 0.2 * clamp((z + 72) / 4) + 0.5 * clamp((x + 203) / 4), plot = (x: number) => 56.95 + 0.25 * clamp((x + 214) / 3);
/** The level of the garden or of the plot under it, null beside them: trees stand on it (scripts/land.mjs). */
export function antoYardLevel(x: number, z: number, year: number) {
  if (year < YARD_FROM || x > EAST || x < -223 || z < -75.2 || z > -52.6) return null;
  if (z < -57.7 && x > crossing(GARDEN_WALL, z) + THICK) return garden(x, z);
  return z > -63.6 && x > crossing(PLOT_WALL, z) + THICK && x < -206.2 ? plot(x) : null;
}

/** antoYard: stands with turn 180, x east, z south. */
export const antoYard: Builder = (kit, it, ground, detail) => {
  const [X, Z] = it.at, Y = it.floor!, at = (x: number, z: number, y: number) => v3(x - X, y - Y, z - Z), land = (x: number, z: number) => ground(x - X, z - Z) + Y, UP = v3(0, 1, 0);
  /** A level bed between two sides, row by row; where the land of the map is higher it lies on that. */
  const bed = (matter: string, rows: readonly number[], west: (z: number) => number, east: (z: number) => number, level: (x: number, z: number) => number, rim: boolean) => {
    const step = detail === 2 ? 5 : detail ? 3 : 1.5, R: number[] = []; for (let i = 0; i + 1 < rows.length; i++) { const n = Math.max(1, Math.round((rows[i + 1] - rows[i]) / step)); for (let k = 0; k < n; k++) R.push(rows[i] + (rows[i + 1] - rows[i]) * k / n); } R.push(rows[rows.length - 1]);
    const N = detail === 2 ? 3 : detail ? 5 : 10, lift = [0.05, 0.12, 0.2][detail], p = (z: number, j: number) => { const a = west(z), x = a + (Math.max(a, east(z)) - a) * j / N; return at(x, z, Math.max(level(x, z), land(x, z) + lift)); };
    kit.material = matter;
    for (let i = 0; i + 1 < R.length; i++) for (let j = 0; j < N; j++) { const [a, b, c, d] = [p(R[i], j), p(R[i + 1], j), p(R[i + 1], j + 1), p(R[i], j + 1)]; if (a.distanceTo(d) > 0.02) kit.tri(a, b, d, UP); if (b.distanceTo(c) > 0.02) kit.tri(b, c, d, UP); }
    if (rim) { const low = (q: ReturnType<typeof v3>) => v3(q.x, Math.min(q.y, ground(q.x, q.z)) - 0.3, q.z); for (let i = 0; i + 1 < R.length; i++) { const [a, b] = [p(R[i], N), p(R[i + 1], N)]; kit.quad(low(a), low(b), b, a, v3(1, 0, 0)); } for (const [z, o] of [[R[0], -1], [R[R.length - 1], 1]] as const) for (let j = 0; j < N; j++) { const [a, b] = [p(z, j), p(z, j + 1)]; if (a.distanceTo(b) > 0.02) kit.quad(low(a), low(b), b, a, v3(0, 0, o)); } }
  };
  /** A wall along a line, its garden on the left hand of who walks it: both faces, the coping, the ends. */
  const wall = (line: typeof GARDEN_WALL) => {
    const n = line.map((_, i) => { const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]], dirs = [[a, line[i]], [line[i], b]].filter(([p, q]) => p !== q).map(([p, q]) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[1] - p[1]) / l, -(q[0] - p[0]) / l]; }), s = [dirs.reduce((t, d) => t + d[0], 0), dirs.reduce((t, d) => t + d[1], 0)], l = Math.hypot(s[0], s[1]), k = Math.min(2.2, 1 / Math.max(0.3, (s[0] * dirs[0][0] + s[1] * dirs[0][1]) / l)); return [s[0] / l * k, s[1] / l * k]; });
    const face = (i: number, d: number, y: number) => at(line[i][0] + n[i][0] * d, line[i][1] + n[i][1] * d, y), low = (i: number) => Math.min(line[i][2], land(line[i][0], line[i][1])) - 0.5, top = (i: number) => line[i][3] + line[i][4], cap = detail ? 0 : 0.14;
    for (let i = 0; i + 1 < line.length; i++) {
      const j = i + 1, out = v3(-(line[j][1] - line[i][1]), 0, line[j][0] - line[i][0]), back = out.clone().negate();
      kit.material = 'rubbleGrey'; kit.quad(face(i, 0, low(i)), face(j, 0, low(j)), face(j, 0, top(j) - cap), face(i, 0, top(i) - cap), out); kit.quad(face(i, THICK, low(i)), face(j, THICK, low(j)), face(j, THICK, top(j) - cap), face(i, THICK, top(i) - cap), back);
      kit.material = 'stoneOld'; const e = detail ? 0 : 0.05; kit.quad(face(i, -e, top(i)), face(j, -e, top(j)), face(j, THICK + e, top(j)), face(i, THICK + e, top(i)), UP);
      if (detail === 0) for (const [d, o] of [[-e, out], [THICK + e, back]] as const) { kit.quad(face(i, d, top(i) - cap), face(j, d, top(j) - cap), face(j, d, top(j)), face(i, d, top(i)), o); kit.quad(face(i, d === -e ? 0 : THICK, top(i) - cap), face(j, d === -e ? 0 : THICK, top(j) - cap), face(j, d, top(j) - cap), face(i, d, top(i) - cap), v3(0, -1, 0)); }
    }
    kit.material = 'rubbleGrey'; for (const [i, j] of [[0, 1], [line.length - 1, line.length - 2]]) kit.quad(face(i, 0, low(i)), face(i, THICK, low(i)), face(i, THICK, top(i)), face(i, 0, top(i)), v3(line[i][0] - line[j][0], 0, line[i][1] - line[j][1]));
  };
  const inside = (line: typeof GARDEN_WALL) => (z: number) => crossing(line, z) + 0.2;
  bed('lawn', [...GARDEN_WALL.slice(1).map((p) => p[1])], inside(GARDEN_WALL.slice(1)), () => EAST, garden, true);
  bed('lawn', PLOT_WALL.map((p) => p[1]), inside(PLOT_WALL), (z) => z < -63.3 ? crossing(PLOT_WALL, z) + 0.2 : z < -57.6 ? crossing(GARDEN_WALL.slice(9), z) + 0.2 : -205.9, (x) => plot(x), true);
  bed('cobbles', CORNER_EDGE.map((p) => p[1]), (z) => crossing(CORNER_EDGE, z), () => -202, (x, z) => 60.88 + 0.28 * clamp((-79 - z) / 2.8) * clamp((x + 206.7) / 3.5) + 0.15 * clamp((x + 206) / 3), false);
  wall(GARDEN_WALL); wall(PLOT_WALL);
  kit.material = 'stoneOld'; for (let i = 0; i + 1 < CORNER_EDGE.length; i++) { const [a, b] = [CORNER_EDGE[i], CORNER_EDGE[i + 1]], lo = (p: typeof a) => Math.min(p[2], land(p[0], p[1])) - 0.8; kit.quad(at(a[0], a[1], lo(a)), at(b[0], b[1], lo(b)), at(b[0], b[1], b[2] + 0.1), at(a[0], a[1], a[2] + 0.1), v3(-1, 0, 0)); kit.quad(at(a[0], a[1], a[2] + 0.1), at(b[0], b[1], b[2] + 0.1), at(b[0] + 0.25, b[1], b[2] + 0.1), at(a[0] + 0.25, a[1], a[2] + 0.1), UP); kit.quad(at(a[0] + 0.25, a[1], a[2] - 0.2), at(b[0] + 0.25, b[1], b[2] - 0.2), at(b[0] + 0.25, b[1], b[2] + 0.1), at(a[0] + 0.25, a[1], a[2] + 0.1), v3(1, 0, 0)); }
};
export const ANTO_YARD_KINDS: Record<string, Builder> = { antoYard };
