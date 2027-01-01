import { v3, type MeshKit, type V3 } from '../../src/world3d/landmarks/meshKit.ts';
import { turned } from '../../src/world3d/landmarks/parts.ts';
import type { Detail } from './build.ts';
import type { Ground, P, Street } from './city.ts';
import { courseOf, liftOf } from './paving.ts';
import { surveyedGrade } from './streetGrade.ts';
import { clamp, mix, type Path } from './wallPath.ts';

// Calçada Martim de Freitas, the pavement on the side of the Botanical Garden and the aqueduct, ticket 1326: a broad kerb of stone, small pale stones
// with a zigzag of dark ones between two double lines, a lawn or the stone balustrade behind it, and between the piers of the aqueduct a paved ground
// that goes up to the wall of the garden. Off the panoramas of September 2026 (FWt3rRdfEhg2nJsAo4Y3Gg, KnH6nHf4xz77ILeJKJ1RzA, Y4I8V1uU4SQU6TS7kCDSFw,
// XxtBpBIZAZ0G54AhvG7ACA, SRIJneliSlInBtJ8pnQIvg, 2hFfbdugcCM9c6JnU-9mcw, sZzQTq7_N-O69gMWaQNVgQ) and the laser ground of 2024:
// sites/coimbra-timeline/dossiers/today/bairro-sousa-pinto/garden-walk-1326.md. The balustrade and the posts are monuments of their own (arches-terrace-wall, arches-kerb-posts).

const STREET = 'calcada-martim-de-freitas', UP = v3(0, 1, 0);
/** From when it is drawn: nothing is known of its pattern before. */
const SINCE = 2000;
/** The street was first drawn 11 m wide about a line 0.65 m nearer to the houses than the middle of its roadway. All that was measured here and in sousaWalk.ts is told from that line. */
const FIRST = 11;
export function measuredCourse(way: Pick<Street, 'width' | 'line' | 'id'>): Path {
  const path = courseOf(way as Street), by = (way.width - FIRST) / 2;
  if (!by) return path;
  return { ...path, spot: (s) => { const p = path.spot(s); return { ...p, x: p.x - p.nx * by, z: p.z - p.nz * by }; } };
}

/** The face of the kerb, m from that line towards the garden: three cameras of September 2026, set by the balustrade of the map, +-0.15 m; the laser has it at 4.5 to 5. */
export const KERB = 4.7;
/** Its stones are as broad as this (0.43 to 0.5). */
const STONES = 0.46;
type Line = readonly P[];
/** The front of the pavement along the street, with its round corners: above by Rua do Arco da Traição (there by eye), below at the crossing by the last pier. */
const FRONT: Line = [[36.3, 11.9], [36.4, 8], [37, 6.3], [38, 5.3], [39.5, KERB], [219, KERB], [220.8, 5.2], [222.3, 5.6], [223.5, 5.9], [224.6, 6.3], [225.7, 6.9], [225.8, 15.9]];
/** Its back: under the balustrade, then a low edging along the lawn; from LAWN on the ground between the piers begins. */
const BACK: Line = [[36.3, 12], [39, 12.1], [39.6, 10.6], [41, 9], [42.8, 8.65], [46.2, 9], [53.4, 9.35], [102.3, 9.35], [108, 9.8], [118, 10.3], [130, 10.85], [140, 10.6], [149, 10.2], [157, 9.9], [170, 9.95], [185, 9.55], [205, 9.1], [219, 9.1], [223.5, 9.1]];
/** The double lines on either side of the zigzag. */
const OUTER: Line = [[40.5, 6.05], [100, 6.05], [120, 6.6], [133, 6.8], [145, 6.4], [158, 6.15], [205, 6], [219, 6]], INNER: Line = [[42.8, 8.3], [46.2, 8.65], [53.4, 9], [102, 9], [108, 9.45], [118, 9.9], [130, 10.4], [140, 10.2], [157, 9.55], [170, 9.65], [185, 9.2], [205, 8.75], [219, 8.75]];
const [BEGIN, END] = [43.05, 217], CORNER = 44, CROSSING = 219.5, LAWN = 149, EDGING: P = [102.6, LAWN];
/** The wall of the Botanical Garden (monument botanic-north-wall). */
const WALL: Line = [[LAWN, 25.4], [165.4, 20.7], [224.9, 19.1]];
/** The ground between the piers over the street's own grade, by the laser of 2024: rows along the street, each from the pavement to the wall. Under the last but one arch three steps go up. */
const ACROSS = [10.2, 11.2, 12.2, 13.5, 15, 17, 19, 21, 24];
const RISE: readonly [number, readonly number[]][] = [
  [146, [0.18, 0.2, 0.18, 0.14, 0.03, -0.06, -0.19, -0.42, -0.6]], [152, [0.12, 0.07, 0.02, -0.06, -0.15, -0.28, -0.44, -0.52, -0.51]], [158, [0.11, 0.05, -0.01, -0.07, -0.16, -0.37, -0.42, -0.42, -0.42]],
  [164, [0.03, -0.04, -0.09, -0.13, -0.22, -0.3, -0.32, -0.28, -0.28]], [170, [0.08, 0.07, 0.02, -0.03, -0.14, -0.13, -0.14, -0.12, -0.12]], [176, [0.13, 0.09, 0.07, 0.06, 0.05, 0.06, 0.03, 0.03, 0.03]],
  [182, [0.2, 0.23, 0.24, 0.25, 0.22, 0.22, 0.18, 0.15, 0.15]], [188, [0.24, 0.27, 0.33, 0.35, 0.4, 0.33, 0.28, 0.3, 0.3]], [194, [0.25, 0.3, 0.46, 0.48, 0.5, 0.46, 0.38, 0.4, 0.4]],
  [200, [0.27, 0.46, 0.53, 0.6, 0.66, 0.6, 0.52, 0.5, 0.5]], [206, [0.34, 0.56, 0.7, 0.75, 0.79, 0.73, 0.68, 0.7, 0.7]], [212, [0.3, 0.6, 0.79, 0.9, 0.92, 0.86, 0.82, 0.8, 0.8]],
  [218, [0.21, 0.26, 0.81, 0.96, 1.01, 0.99, 0.98, 0.99, 0.99]], [224, [0.2, 0.3, 0.81, 0.96, 1, 1.01, 1.05, 1.08, 1.08]],
];
/** From one side of that arch to the other, m along the street. */
const STEPS: P = [216.9, 222.2];
/** Over the roadway as the street's own pavement, and a little more where they overlap; from the kerb it goes up 2.5 cm in every metre. */
const PAVED = 0.155, FALL = 0.025;

const along = (line: Line, s: number) => {
  const next = line.findIndex(([at]) => at > s), i = next < 0 ? line.length - 2 : Math.max(0, next - 1), [a, u] = line[i], [b, w] = line[i + 1];
  return mix(u, w, clamp((s - a) / (b - a), 0, 1));
};
function risen(s: number, u: number) {
  const i = clamp(RISE.findIndex(([at]) => at > s) - 1, 0, RISE.length - 2), [a, p] = RISE[i], [b, q] = RISE[i + 1], t = clamp((s - a) / (b - a), 0, 1), k = clamp(ACROSS.findIndex((v) => v > u) - 1, 0, ACROSS.length - 2), m = clamp((u - ACROSS[k]) / (ACROSS[k + 1] - ACROSS[k]), 0, 1);
  const at = (row: readonly number[]) => (u >= ACROSS.at(-1)! ? row.at(-1)! : mix(row[k], row[k + 1], m));
  return mix(at(p), at(q), t);
}
/** How high the pavement and the ground between the piers lie over the sea, before the street's own small lift; null beside them. */
export function gardenWalkLevel(s: number, u: number): number | null {
  if (s < FRONT[0][0] || s > FRONT.at(-1)![0] || u < along(FRONT, s) - 0.01) return null;
  // (by the lane along the fence the corner goes down to the crossing)
  const back = along(BACK, s), flat = surveyedGrade(s) + PAVED + FALL * (Math.min(u, back) - KERB) - 0.14 * clamp((s - 221) / 4, 0, 1) * clamp((13 - u) / 4, 0, 1);
  if (u <= back + 0.01) return flat;
  if (s < LAWN || u > along(WALL, s) + 0.01) return null;
  return flat + risen(s, u) - risen(s, back);
}
/** The same at a place of the map. */
export function gardenWalkLevelAt(way: Street, x: number, z: number): number | null {
  const path = measuredCourse(way), { s } = path.nearest([x, z]), p = path.spot(s);
  // (beyond the ends of the street the nearest place is its end)
  return Math.abs((x - p.x) * p.tx + (z - p.z) * p.tz) > 0.6 ? null : gardenWalkLevel(s, (x - p.x) * p.nx + (z - p.z) * p.nz);
}

export function gardenWalk(kit: MeshKit, way: Street, ground: Ground, detail: Detail, year: number) {
  if (way.id !== STREET || year < SINCE) return;
  const path = measuredCourse(way), lift = liftOf(way, detail), save = kit.material, step = [1.5, 3, 8][detail];
  const at = (s: number, u: number, dy = 0): V3 => { const p = path.spot(s); return v3(p.x + p.nx * u, gardenWalkLevel(s, clamp(u, along(FRONT, s), LAWN <= s ? along(WALL, s) : along(BACK, s)))! + lift + dy, p.z + p.nz * u); };
  const cuts = (a: number, b: number, lines: readonly Line[]) => {
    const ends = [...new Set([a, b, ...lines.flat().map(([s]) => s).filter((s) => s > a && s < b)])].sort((p, q) => p - q);
    return ends.slice(1).flatMap((e, i) => { const from = ends[i], n = Math.max(1, Math.ceil((e - from) / step)); return Array.from({ length: n }, (_, k) => from + (e - from) * k / n); }).concat(b);
  };
  /** A strip between two lines along the street. */
  const strip = (ss: readonly number[], from: (s: number) => number, to: (s: number) => number, dy = 0) => { for (let i = 0; i + 1 < ss.length; i++) { const [a, b] = [ss[i], ss[i + 1]]; kit.quad(at(a, from(a), dy), at(b, from(b), dy), at(b, to(b), dy), at(a, to(a), dy), UP); } };
  /** An upright face from the edge down. */
  const face = (a: V3, b: V3, low: (p: V3) => number, out: V3) => kit.quad(v3(a.x, low(a), a.z), v3(b.x, low(b), b.z), b, a, out);
  const ss = cuts(FRONT[0][0], FRONT.at(-1)![0], [FRONT, BACK, [[CORNER, 0], [CROSSING, 0], [224, 0]]]), front = (s: number) => along(FRONT, s), back = (s: number) => Math.max(front(s), along(BACK, s)), stone = (s: number) => Math.min(back(s), front(s) + STONES);
  // (round the corners the kerb is that of the crossings of the streets, and this lies on their pavement)
  kit.material = 'marble'; for (const part of [ss.filter((s) => s <= CORNER), ss.filter((s) => s >= CROSSING)]) strip(part, front, stone);
  kit.material = 'stone'; strip(ss.filter((s) => s >= CORNER && s <= CROSSING), front, stone);
  for (let i = 0; i + 1 < ss.length; i++) if (ss[i] >= CORNER && (ss[i] < CROSSING || ss[i] >= 224)) { const a = at(ss[i], front(ss[i])), b = at(ss[i + 1], front(ss[i + 1])), t = path.spot((ss[i] + ss[i + 1]) / 2), side = v3(b.z - a.z, 0, a.x - b.x).normalize(); if (side.x * t.nx + side.z * t.nz > 0) side.negate(); face(a, b, (p) => p.y - 0.4, side); }
  kit.material = 'marble'; strip(ss, stone, back);
  // what shows of its back where the land lies lower
  const low = (p: V3) => Math.min(p.y - 0.3, ground(p.x, p.z) - 0.4);
  const out = (a: V3, b: V3, t: { nx: number; nz: number }) => { const n = v3(a.z - b.z, 0, b.x - a.x).normalize(); return n.x * t.nx + n.z * t.nz < 0 ? n.negate() : n; };
  kit.material = 'rough';
  for (let i = 0; i + 1 < ss.length; i++) if (ss[i] < LAWN) { const a = at(ss[i], back(ss[i])), b = at(ss[i + 1], back(ss[i + 1])); face(a, b, low, out(a, b, path.spot(ss[i]))); }

  // the ground between the piers, as far as the wall of the garden
  const rows = cuts(LAWN, FRONT.at(-1)![0], [BACK, ...RISE.map(([s]) => [[s, 0]] as Line)]), us = (s: number) => { const [a, b] = [back(s), along(WALL, s)], n = [8, 4, 2][detail]; return Array.from({ length: n + 1 }, (_, k) => mix(a, b, (k / n) ** 1.3)); };
  kit.material = 'setts';
  for (let i = 0; i + 1 < rows.length; i++) { const [a, b] = [rows[i], rows[i + 1]], [ua, ub] = [us(a), us(b)]; for (let k = 0; k + 1 < ua.length; k++) kit.quad(at(a, ua[k]), at(b, ub[k]), at(b, ub[k + 1]), at(a, ua[k + 1]), UP); }
  kit.material = 'rough';
  for (const [s, k] of [[LAWN, -1], [FRONT.at(-1)![0], 1]] as const) { const row = us(s), t = path.spot(s); for (let i = 0; i + 1 < row.length; i++) face(at(s, row[i]), at(s, row[i + 1]), low, v3(t.tx * k, 0, t.tz * k)); }
  if (detail < 2) {
    // three steps under the last arch before the lane, from one pier to the other
    kit.material = 'stone';
    for (let k = 0; k < 3; k++) {
      const [a, b] = STEPS, u = 11.2 + k / 3, top = (s: number, v: number) => { const p = at(s, v), q = at(s, 11.2), r = at(s, 12.25); return v3(p.x, mix(q.y, r.y, (k + 1) / 3) + 0.01, p.z); }, n = { nx: -path.spot((a + b) / 2).nx, nz: -path.spot((a + b) / 2).nz };
      const [p, q, r, t] = [top(a, u), top(b, u), top(b, u + 0.4), top(a, u + 0.4)]; kit.quad(p, q, r, t, UP); face(p, q, (v) => v.y - 0.25, v3(n.nx, 0, n.nz));
    }
    kit.material = 'stoneDark'; const edge = cuts(EDGING[0], EDGING[1], [BACK]); strip(edge, (s) => along(BACK, s) - 0.11, (s) => along(BACK, s), 0.02);
    // three low stones with round heads where the path to the door of the college begins (the middle one on panorama Y4I8V1uU4SQU6TS7kCDSFw)
    kit.material = 'stone'; for (const [s, u] of [[103.4, 9.45], [105, 9.52], [106.6, 9.6]] as const) { const p = at(s, u); turned(kit, p.x, p.z, [[0.15, p.y - 0.1], [0.15, p.y + 0.6], [0.11, p.y + 0.69], [0, p.y + 0.73]], detail ? 5 : 8); }
  }
  if (!detail) zigzag(kit, at);
  kit.material = save;
}

/** How far one figure is from the next, m along the street, and where the one before camera FWt3 begins at the inner line. */
const PERIOD = 1.343, FROM = 50.35;
/** One line across, from the inner double line to the outer: its place along the street, and its share of the way from the outer line. */
const FIGURE: Line = [[0, 1], [0.15, 0.68], [-0.87, 0.45], [0.3, 0.235], [0.3, 0]];
/** The dark stones are two lines of this breadth, this far apart (between their middles). */
const DARK = 0.085, APART = 0.17;

/** Lines like lightning between two double lines; stars of eight rays: two in every third field, one in the next, none in the third. */
function zigzag(kit: MeshKit, at: (s: number, u: number, dy?: number) => V3) {
  const HIGH = 0.02, over = (p: P) => at(p[0], p[1], HIGH);
  kit.material = 'settsDark';
  const n = Math.ceil((END - BEGIN) / 1.5);
  for (const line of [OUTER, INNER]) for (const k of [-1, 1]) for (let i = 0; i < n; i++) {
    const [a, b] = [mix(BEGIN, END, i / n), mix(BEGIN, END, (i + 1) / n)], m = k * APART / 2, u = (s: number, d: number) => along(line, s) + m + d;
    kit.quad(over([a, u(a, -DARK / 2)]), over([b, u(b, -DARK / 2)]), over([b, u(b, DARK / 2)]), over([a, u(a, DARK / 2)]), UP);
  }
  /** a bent line, moved aside by `d`, its corners kept sharp */
  const aside = (line: Line, d: number): P[] => line.map((p, i) => {
    const way = (a: P, b: P): P => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
    const [e, f] = [i ? way(line[i - 1], p) : way(p, line[1]), i + 1 < line.length ? way(p, line[i + 1]) : way(line[i - 1], p)], t = 1 + e[0] * f[0] + e[1] * f[1];
    return [p[0] + (e[0] + f[0]) / t * d, p[1] + (e[1] + f[1]) / t * d];
  });
  for (let k = Math.ceil((BEGIN + 1 - FROM) / PERIOD); FROM + k * PERIOD < END - 0.4; k++) {
    const s0 = FROM + k * PERIOD, [low, high] = [along(OUTER, s0), along(INNER, s0)], line = FIGURE.map(([s, share]): P => [s0 + s, mix(low, high, share)]);
    for (const m of [-1, 1]) { const [p, q] = [aside(line, m * APART / 2 - DARK / 2), aside(line, m * APART / 2 + DARK / 2)]; for (let i = 0; i + 1 < p.length; i++) kit.quad(over(p[i]), over(p[i + 1]), over(q[i + 1]), over(q[i]), UP); }
    const field = ((k % 3) + 3) % 3, s = s0 + PERIOD / 2; if (field === 2 || s > END - 0.5) continue;
    for (const [a, u] of field ? [[s, high - 0.42], [s + 0.3, low + 0.5]] : [[s - 0.87, mix(low, high, 0.47)]]) if (a > BEGIN + 0.4) for (let r = 0; r < 4; r++) {
      const c = Math.cos(r * Math.PI / 4 + 0.2), e = Math.sin(r * Math.PI / 4 + 0.2), R = 0.19, W = 0.024;
      kit.quad(over([a - c * R + e * W, u - e * R - c * W]), over([a + c * R + e * W, u + e * R - c * W]), over([a + c * R - e * W, u + e * R + c * W]), over([a - c * R - e * W, u - e * R + c * W]), UP);
    }
  }
}
