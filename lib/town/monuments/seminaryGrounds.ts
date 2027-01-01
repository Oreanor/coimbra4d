import { ringJets } from '../flow.ts';
import type { MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import { figure, turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder, Detail } from '../build.ts';
import { along, bar, block, face, hoop, leaf, ledge, post, town, under, vase, type Scene } from './botanicGarden.ts';
import type { P2 } from './gardenPlan.ts';
import { facade, finial, footOf, front, pilaster, shaped, steps, v3, window, type Box, type Facade, type Row, type Skin } from './modernParts.ts';

// All that belongs to the Seminary round its house (seminary.ts): the gate and the wall along the street, the garden before the front with its round of four basins,
// the fountain wall, the two houses of Bishop Bastos Pina, the terrace behind. Metres from the forum, z south; the land here falls evenly and is drawn as it is.
//   MEASURED: lines of walls, drives and basins off OpenStreetMap (26.12.2026) and the air photographs of DGT (2004-2025).
//   YEARS: survey of 1873-74 (sites/coimbra-timeline/fit/goullart.json): the street wall, the wedge of the forecourt, the close east of it, the walls of the terrace, no garden; SIPA 16406: the gate
//   bears the arms of Bishop Bastos Pina (1872-1913), the garden is of the 19th century; plan of 1934, sheet 16: west half of the garden, west wall, the western house. One row each in data/monuments.json.
//   BY EYE, off photographs: heights (to some 0.3 m), the look of the gate, of the basins and of the fountain (postcard of 1930-60, two plates of 1930-75: sites/coimbra-timeline/images).
//   GUESSED: how the houses look behind; the figures in the basins; what the ground was strewn with before asphalt.

const UP = v3(0, 1, 0), STONE = 'stone', OLD = 'stoneOld', DARK = 'stoneDark', IRON = 'iron';
type Kit = Scene['kit'];

// ---- the plan ----------------------------------------------------------------------------------------------------------------------------------------------
/** The gate's middle and the line of the street wall. */
export const GATE: P2 = [435.6, 651.6], STREET_Z = 651.6;
/** The round: its middle, the turn of its two ways; half a way, the basins' outer edge, the kerb; the drive about it. */
export const ROUND: P2 = [430.2, 684], TILT = 7 * Math.PI / 180, WAY = 2.6, EDGE = 9.7, KERB = 10.7, DRIVE = 15.2;
/** From the round's own axes (`u` east, `v` south) to the town. */
export const spot = (u: number, v: number): P2 => [ROUND[0] + u * Math.cos(TILT) - v * Math.sin(TILT), ROUND[1] + u * Math.sin(TILT) + v * Math.cos(TILT)];
/** The fountain wall at the west end of the cross way: the middle of its foot, the way it looks. */
export const FOUNT: P2 = [369.7, 677.9], LOOKS: P2 = [0.9957, 0.0926];
/** The west wall of the garden, broken by the fountain. */
export const WEST_WALL: readonly P2[] = [[373.2, 651.4], [366.3, 696.6]];

type Walk = { id: string; line: readonly P2[]; wide: number; from: number; to?: number; small?: boolean; bare?: boolean };
const circle = ([x, z]: P2, r: number, n = 14): P2[] => Array.from({ length: n + 1 }, (_, i) => { const a = i * 2 * Math.PI / n; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });
export const WALKS: readonly Walk[] = [
  { id: 'from the gate', line: [[435.7, 649], [434.7, 657.1], spot(0, -DRIVE + 1.5)], wide: 4.6, from: 1883 },
  { id: 'to the front', line: [spot(0, DRIVE - 1.5), [427.3, 711.5]], wide: 5, from: 1883 },
  { id: 'to the fountain', line: [spot(-DRIVE + 1.2, 0), [396.1, 680.5], [372.6, 678.2]], wide: 4.2, from: 1883 },
  { id: 'to the east wall', line: [spot(DRIVE - 1.2, 0), [469, 687], [490.1, 689]], wide: 4.2, from: 1883 },
  // (on the plan of 1934 the western quarters have rows of trees and no such walks; it ends at x 418: all of these are known by the air photographs only)
  { id: 'north-west', line: [[430.6, 655.6], [422.8, 656.8], [399.9, 657], [376.8, 656.5]], wide: 2.6, from: 1955 },
  { id: 'west', line: [[376.8, 656.5], [373.8, 678.4], [370.4, 698.6]], wide: 3, from: 1955 },
  { id: 'north-east', line: [[440, 655.6], [444.5, 656.6], [472, 656.6], [495.3, 656.5]], wide: 2.8, from: 1955 },
  { id: 'east', line: [[495.3, 656.5], [490.1, 689], [485.6, 718.2]], wide: 3, from: 1955 },
  { id: 'nw bed', line: circle([397.9, 668.6], 3), wide: 1.5, from: 1955, small: true }, { id: 'nw bed, north', line: [[399.9, 657], [398.4, 665.4]], wide: 1.5, from: 1955, small: true }, { id: 'nw bed, south', line: [[397.6, 671.9], [396.2, 679]], wide: 1.5, from: 1955, small: true },
  { id: 'sw bed', line: circle([394.4, 693.6], 3.5), wide: 1.5, from: 1955, small: true }, { id: 'sw bed, north', line: [[396, 682], [394.9, 689.6]], wide: 1.5, from: 1955, small: true }, { id: 'sw bed, south', line: [[393.6, 697.4], [392.7, 705.6]], wide: 1.5, from: 1955, small: true },
  { id: 'ne bed', line: circle([470.9, 671.8], 3.7), wide: 1.5, from: 1955, small: true, bare: true }, { id: 'ne bed, north', line: [[472, 657.6], [471.2, 667.6]], wide: 1.5, from: 1955, small: true, bare: true }, { id: 'ne bed, south', line: [[470.1, 676], [469.2, 685]], wide: 1.5, from: 1955, small: true, bare: true },
  { id: 'se bed', line: circle([467.7, 702.5], 3.7), wide: 1.5, from: 1955, small: true, bare: true }, { id: 'se bed, north', line: [[468.8, 689], [468, 698.4]], wide: 1.5, from: 1955, small: true, bare: true }, { id: 'se bed, south', line: [[467, 706.6], [465.6, 717]], wide: 1.5, from: 1955, small: true, bare: true },
];
/** The paved ground before the front, from the garden to the house: north edge and south edge, west to east. */
export const COURT: readonly (readonly [P2, P2])[] = [[[398.4, 708.3], [396.6, 725.6]], [[427.2, 712.6], [425, 729.9]], [[456.2, 716.6], [453.8, 734.2]]];

/** The terrace behind the house: its outer walls, and the two that part the sunk middle from the strips beside it, each with its stair's gap (the same places in 1873 and today). */
export const TERRACE: Record<string, readonly P2[]> = {
  north: [[363.6, 785], [386.3, 788.8]], outer: [[363.6, 783], [355.3, 838.4], [376.9, 841.1], [437.3, 848.2], [459.7, 850.9], [463.2, 820.6]],
  west: [[385.5, 789.7], [382.1, 809.8]], westEnd: [[380.6, 818.7], [376.9, 841.1]], east: [[443.5, 801.9], [441.2, 819.4]], eastEnd: [[440.2, 825.8], [437.3, 848.2]], landing: [[449.6, 803], [443.5, 801.9]],
};

// ---- ground ------------------------------------------------------------------------------------------------------------------------------------------------
/** A way laid on the land along a line, in short lengths; `kerb`: rough stones along both its edges. */
function laid({ kit, ground, detail }: Scene, line: readonly P2[], wide: number, matter: string, over = 0.09, kerb = false) {
  const step = [3, 7, 14][detail], pts: P2[] = [line[0]];
  for (let i = 1; i < line.length; i++) { const l = Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]), n = Math.max(1, Math.round(l / step)); for (let k = 1; k <= n; k++) pts.push(along(line[i - 1], line[i], k / n)); }
  const last = pts.length - 1, shut = Math.hypot(pts[0][0] - pts[last][0], pts[0][1] - pts[last][1]) < 0.01, lift = over + [0, 0.03, 0.14][detail];
  const edge = pts.map((p, i) => { const a = i ? pts[i - 1] : shut ? pts[last - 1] : p, b = i < last ? pts[i + 1] : shut ? pts[1] : p, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] as P2; });
  const at = (i: number, u: number, more = 0) => { const x = pts[i][0] + edge[i][0] * u, z = pts[i][1] + edge[i][1] * u; return v3(x, ground(x, z) + lift + more, z); }, across = detail || wide < 3 ? [-wide / 2, wide / 2] : [-wide / 2, 0, wide / 2];
  for (let i = 1; i <= last; i++) {
    kit.material = matter; for (let k = 1; k < across.length; k++) kit.quad(at(i - 1, across[k - 1]), at(i, across[k - 1]), at(i, across[k]), at(i - 1, across[k]), UP);
    if (!kerb || detail) continue;
    kit.material = OLD; for (const s of [-1, 1]) kit.quad(at(i - 1, s * wide / 2, 0.05), at(i, s * wide / 2, 0.05), at(i, s * (wide / 2 + 0.34), 0.05), at(i - 1, s * (wide / 2 + 0.34), 0.05), UP);
  }
}

/** gardenSeminaryWalks: drives, walks and the ground before the front, as they were in the year. */
const gardenSeminaryWalks = town((s) => {
  const { kit, ground, detail, year } = s, modern = year >= 1955, drive = modern ? 'asphalt' : 'pathSand';
  if (year < 1883) { // the forecourt of the survey of 1873-74: an open wedge that widens from the street to the front
    const rows = Array.from({ length: [13, 5, 3][detail] }, (_, i, n = [12, 4, 2][detail]) => i / n).map((t): [P2, P2] => [along([429, 653.5], [398.4, 714], t), along([436, 653.5], [448.6, 717], t)]), far = [6, 2, 1][detail];
    kit.material = 'pathEarth'; const y = (p: P2) => v3(p[0], ground(p[0], p[1]) + 0.13 + (detail === 2 ? 0.14 : 0), p[1]);
    for (let i = 1; i < rows.length; i++) for (let k = 0; k < far; k++) { const [a, b] = [rows[i - 1], rows[i]]; kit.quad(y(along(...a, k / far)), y(along(...a, (k + 1) / far)), y(along(...b, (k + 1) / far)), y(along(...b, k / far)), UP); }
  } else {
    for (const w of WALKS) if (w.from <= year && !(w.small && detail === 2)) laid(s, w.line, w.wide, w.bare ? 'pathEarth' : drive, w.small ? 0.07 : 0.09, !w.small && w.wide > 4 && modern);
    // the drive about the round
    const n = [40, 20, 12][detail], ringed = (r: number, a: number, over: number) => { const p = spot(Math.cos(a) * r, Math.sin(a) * r); return v3(p[0], ground(p[0], p[1]) + over + (detail === 2 ? 0.14 : 0), p[1]); };
    for (let i = 0; i < n; i++) { const [a, b] = [i * 2 * Math.PI / n, (i + 1) * 2 * Math.PI / n]; kit.material = drive; kit.quad(ringed(KERB - 0.4, a, 0.1), ringed(KERB - 0.4, b, 0.1), ringed(DRIVE, b, 0.1), ringed(DRIVE, a, 0.1), UP); }
  }
  // the ground before the front: beaten earth in 1889 and on Alvão's plate, today small stones with a net of lighter lines
  const cells = [6, 3, 1][detail], deep = [4, 2, 1][detail], at = (t: number, d: number, over = 0): ReturnType<typeof v3> => { const i = Math.min(COURT.length - 2, Math.floor(t * 2)), k = t * 2 - i, a = along(COURT[i][0], COURT[i + 1][0], k), b = along(COURT[i][1], COURT[i + 1][1], k), p = along(a, b, d); return v3(p[0], ground(p[0], p[1]) + 0.08 + over + (detail === 2 ? 0.14 : 0), p[1]); };
  kit.material = modern ? 'cobbles' : 'pathEarth'; for (let i = 0; i < 2 * cells; i++) for (let j = 0; j < deep; j++) { const [a, b, c, d] = [i / 2 / cells, (i + 1) / 2 / cells, j / deep, (j + 1) / deep]; kit.quad(at(a, c), at(b, c), at(b, d), at(a, d), UP); }
  if (modern && !detail) { kit.material = 'kerb'; const N = 10, M = 3; for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) for (const k of [0, 1]) { const [a, b] = [(i + k) / N, (i + 1 - k) / N], w = 0.0035; kit.quad(at(Math.max(0, a - w), j / M, 0.03), at(Math.min(1, a + w), j / M, 0.03), at(Math.min(1, b + w), (j + 1) / M, 0.03), at(Math.max(0, b - w), (j + 1) / M, 0.03), UP); } }
  // the ground for games in the sunk middle of the terrace, bare on every air photograph since 1995
  if (year >= 1995) { const [a, b, c, d]: P2[] = [[388.5, 795], [440, 803.5], [435.4, 838], [382, 831.5]], k = [12, 5, 2][detail], q = (i: number, j: number) => { const p = along(along(a, b, i / k), along(d, c, i / k), j / k); return v3(p[0], ground(p[0], p[1]) + 0.13 + (detail === 2 ? 0.14 : 0), p[1]); }; kit.material = 'pathEarth'; for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) kit.quad(q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1), UP); }
});

// ---- the round with its four basins --------------------------------------------------------------------------------------------------------------------------
/** A stone balustrade from `a` to `b`, its foot at `ya` and `yb`: plinth, balusters, rail; `plain`: high up on a roof, where their swelling does not show. */
function balusters(kit: Kit, a: P2, b: P2, ya: number, yb: number, detail: Scene['detail'], high = 0.92, plain = false) {
  const { f, l } = face(kit, a, b), Y = (u: number) => ya + (yb - ya) * u / l; kit.material = STONE;
  const beam = (y0: number, y1: number, t: number) => { for (const k of [1, -1]) kit.quad(f.at(0, Y(0) + y0, k * t), f.at(l, Y(l) + y0, k * t), f.at(l, Y(l) + y1, k * t), f.at(0, Y(0) + y1, k * t), f.out.clone().multiplyScalar(k)); if (detail < 2) kit.quad(f.at(0, Y(0) + y1, t), f.at(l, Y(l) + y1, t), f.at(l, Y(l) + y1, -t), f.at(0, Y(0) + y1, -t), UP); };
  if (detail) { beam(detail === 1 ? 0.12 : 0, high, 0.1); return; }
  beam(0, 0.16, 0.17); beam(high - 0.15, high, 0.17);
  const n = Math.max(1, Math.round(l / 0.42)), w = 0.075; for (let i = 0; i < n; i++) { const p = f.at(l * (i + 0.5) / n, 0, 0), y = Y(l * (i + 0.5) / n); turned(kit, p.x, p.z, plain ? [[w * 1.4, y + 0.16], [w, y + high - 0.15]] : [[w, y + 0.16], [w * 1.6, y + 0.36], [w * 0.8, y + high - 0.15]], 4, Math.PI / 4); }
}
/** A pier of the balustrade with its broad vase. */
function vasePier(kit: Kit, [x, z]: P2, y0: number, y1: number, detail: Scene['detail'], way = TILT, half = 0.27) {
  kit.material = STONE; post(kit, x, z, y0, y1, half, way); if (detail === 2) return;
  post(kit, x, z, y1, y1 + 0.1, half + 0.07, way); if (!detail) under(kit, x, z, y1, half + 0.07, way); kit.material = OLD; vase(kit, x, z, y1 + 0.1, 0.72, detail ? 4 : 7);
}
/** gardenSeminaryRound: two ways cross on a low round; in each quarter a basin behind a balustrade, by the crossing a pier with three bowls one over another. */
const gardenSeminaryRound = town((s) => {
  const { kit, ground, detail, year } = s, G = (p: P2) => ground(p[0], p[1]), n = [8, 4, 2][detail], a0 = Math.asin(WAY / EDGE), corner = Math.sqrt(EDGE * EDGE - WAY * WAY);
  const rim = Array.from({ length: 24 }, (_, i) => spot(Math.cos(i * Math.PI / 12) * EDGE, Math.sin(i * Math.PI / 12) * EDGE)), water = Math.max(G(ROUND), ...rim.map(G)) - 0.12, high = water + 0.42;
  const foot = (p: P2) => Math.max(G(p) + 0.2, water + 0.2), arm = (d: number, u: number, v: number) => { const p = spot(u, v), t = Math.max(0, Math.min(1, (KERB - d) / (KERB - WAY))); return v3(p[0], G(spot(u / d * KERB || 0, v / d * KERB || 0)) * (1 - t) + high * t + 0.12 * (1 - t), p[1]); };
  // the two ways, rising a little to where they cross
  kit.material = year >= 1955 ? 'asphalt' : 'pathSand'; const mid = ([[-WAY, -WAY], [WAY, -WAY], [WAY, WAY], [-WAY, WAY]] as const).map(([u, v]) => { const p = spot(u, v); return v3(p[0], high, p[1]); }); kit.quad(mid[0], mid[1], mid[2], mid[3], UP);
  for (let k = 0; k < 4; k++) { const c = [1, 0, -1, 0][k], q = [0, 1, 0, -1][k], at = (d: number, w: number) => arm(d, c * d - q * w, q * d + c * w), parts = detail ? 1 : 3; for (let i = 0; i < parts; i++) { const [p, r] = [WAY + (KERB - WAY) * i / parts, WAY + (KERB - WAY) * (i + 1) / parts]; kit.quad(at(p, -WAY), at(r, -WAY), at(r, WAY), at(p, WAY), UP); } }
  for (const su of [-1, 1]) for (const sv of [-1, 1]) {
    const P = (u: number, v: number) => spot(su * u, sv * v), arc = Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (Math.PI / 2 - 2 * a0) * i / n; return P(Math.cos(a) * EDGE, Math.sin(a) * EDGE); }), inner = P(WAY, WAY), ends = [arc[0], arc[n]], [mx, mz] = P(WAY + 3.1, WAY + 3.1);
    // the kerb outside, the basin's wall, the water
    for (let i = 0; i < n; i++) {
      const [p, q] = [arc[i], arc[i + 1]], out = (w: P2, r: number): P2 => [ROUND[0] + (w[0] - ROUND[0]) * r / EDGE, ROUND[1] + (w[1] - ROUND[1]) * r / EDGE], [po, qo] = [out(p, KERB), out(q, KERB)], dir = v3((p[0] + q[0]) / 2 - ROUND[0], 0, (p[1] + q[1]) / 2 - ROUND[1]), [hp, hq] = [foot(p), foot(q)];
      kit.material = STONE; if (detail < 2) { kit.quad(v3(p[0], G(p) + 0.17, p[1]), v3(q[0], G(q) + 0.17, q[1]), v3(qo[0], G(qo) + 0.17, qo[1]), v3(po[0], G(po) + 0.17, po[1]), UP); kit.quad(v3(po[0], G(po) - 0.3, po[1]), v3(qo[0], G(qo) - 0.3, qo[1]), v3(qo[0], G(qo) + 0.17, qo[1]), v3(po[0], G(po) + 0.17, po[1]), dir); }
      kit.quad(v3(p[0], G(p) - 0.5, p[1]), v3(q[0], G(q) - 0.5, q[1]), v3(q[0], hq, q[1]), v3(p[0], hp, p[1]), dir);
      const [pi, qi] = [out(p, EDGE - 0.4), out(q, EDGE - 0.4)]; if (detail < 2) { kit.quad(v3(p[0], hp, p[1]), v3(q[0], hq, q[1]), v3(qi[0], hq, qi[1]), v3(pi[0], hp, pi[1]), UP); kit.quad(v3(pi[0], water - 0.2, pi[1]), v3(qi[0], water - 0.2, qi[1]), v3(qi[0], hq, qi[1]), v3(pi[0], hp, pi[1]), dir.clone().negate()); }
      balusters(kit, out(p, EDGE - 0.2), out(q, EDGE - 0.2), hp, hq, detail);
      kit.material = 'water'; kit.tri(v3(inner[0], water, inner[1]), v3(pi[0], water, pi[1]), v3(qi[0], water, qi[1]), UP);
    }
    // along the two ways: a low wall down to the water, the balustrade on it, going with the way
    for (const [k, end] of ends.entries()) {
      const top = arm(corner, k ? su * WAY : su * corner, k ? sv * corner : sv * WAY).y + 0.1, way = v3(ROUND[0] - end[0], 0, ROUND[1] - end[1]); void way; const { f, l } = face(kit, inner, end);
      kit.material = STONE; for (const d of [1, -1]) kit.quad(f.at(0, water - 0.3, d * 0.2), f.at(l, Math.min(water, G(end)) - 0.4, d * 0.2), f.at(l, top, d * 0.2), f.at(0, high + 0.1, d * 0.2), f.out.clone().multiplyScalar(d)); if (detail < 2) kit.quad(f.at(0, high + 0.1, 0.2), f.at(l, top, 0.2), f.at(l, top, -0.2), f.at(0, high + 0.1, -0.2), UP);
      balusters(kit, inner, end, high + 0.1, top, detail); vasePier(kit, end, G(end) - 0.4, Math.max(top, foot(end)) + 0.98, detail);
    }
    if (detail < 2) vasePier(kit, arc[n / 2], G(arc[n / 2]) - 0.4, foot(arc[n / 2]) + 0.98, detail, TILT + Math.PI / 4);
    // the pier by the crossing and its three bowls
    kit.material = STONE; const [x, z] = inner, y = high + 1.3; post(kit, x, z, water - 0.3, y, 0.42, TILT); if (detail === 2) { turned(kit, x, z, [[0.7, y], [0, y + 2.2]], 4); continue; }
    post(kit, x, z, y, y + 0.12, 0.5, TILT); if (!detail) under(kit, x, z, y, 0.5, TILT); kit.material = OLD;
    turned(kit, x, z, detail ? [[0.2, y + 0.1], [0.82, y + 0.75], [0.2, y + 0.8], [0.5, y + 1.3], [0.12, y + 1.35], [0, y + 2.2]] : [[0.32, y + 0.12], [0.16, y + 0.3], [0.5, y + 0.52], [0.84, y + 0.78], [0.76, y + 0.84], [0.2, y + 0.86], [0.16, y + 1.12], [0.54, y + 1.36], [0.48, y + 1.42], [0.14, y + 1.44], [0.12, y + 1.64], [0.32, y + 1.8], [0.1, y + 1.9], [0.15, y + 2.05], [0, y + 2.25]], detail ? 5 : 10);
    // in the basin a rock with a figure (SIPA: figures of the myths; which they are is not said)
    kit.material = OLD; turned(kit, mx, mz, [[0.75, water - 0.3], [0.55, water + 0.3], [0.32, water + 0.42]], detail ? 4 : 6); figure(kit, mx, mz, water + 0.4, 1.15, detail);
  }
});

// ---- the gate, the railing and the walls of the street --------------------------------------------------------------------------------------------------------
/** The wall of the street: rough foot, grey old plaster, a coping. */
function streetWall({ kit, ground, detail }: Scene, a: P2, b: P2, high: number, low = 0.95) {
  const { f, l } = face(kit, a, b), n = Math.max(1, Math.round(l / [6, 16, 60][detail])), G = (u: number) => { const p = f.at(u, 0, 0); return ground(p.x, p.z); };
  for (let i = 0; i < n; i++) {
    const [u, w] = [l * i / n, l * (i + 1) / n], [g, h] = [G(u), G(w)], slab = (y0: number, y1: number, t: number) => { for (const k of [1, -1]) kit.quad(f.at(u, g + y0, k * t), f.at(w, h + y0, k * t), f.at(w, h + y1, k * t), f.at(u, g + y1, k * t), f.out.clone().multiplyScalar(k)); }, lid = (y: number, t: number, up = 1) => kit.quad(f.at(u, g + y, t), f.at(w, h + y, t), f.at(w, h + y, -t), f.at(u, g + y, -t), v3(0, up, 0));
    kit.material = 'limeOld'; slab(detail === 2 ? -1 : low - 0.05, high - 0.2, 0.25);
    if (detail < 2) { kit.material = 'rough'; slab(-1, low, 0.31); lid(low, 0.31); }
    kit.material = OLD; slab(high - 0.2, high, 0.33); lid(high, 0.33); if (!detail) lid(high - 0.2, 0.33, -1);
  }
  const along = f.at(1, 0, 0).sub(f.at(0, 0, 0)), end = (u: number, y0: number, y1: number, t: number) => { const g = G(u); kit.quad(f.at(u, g + y0, t), f.at(u, g + y0, -t), f.at(u, g + y1, -t), f.at(u, g + y1, t), along.clone().multiplyScalar(u ? 1 : -1)); };
  for (const u of [0, l]) { kit.material = 'limeOld'; end(u, detail === 2 ? -1 : low - 0.05, high - 0.2, 0.25); if (detail < 2) { kit.material = 'rough'; end(u, -1, low, 0.31); } kit.material = OLD; end(u, high - 0.2, high, 0.33); }
}
/** A pier of the street front in courses with its cap: a vase, or, by the corners, an obelisk on a bowl. */
function streetPier({ kit, ground, detail }: Scene, [x, z]: P2, high: number, half: number, way: number, head: 'vase' | 'obelisk') {
  const y = ground(x, z), top = y + high; kit.material = STONE; if (detail === 2) { post(kit, x, z, y - 0.8, top, half, way); turned(kit, x, z, [[half, top], [0, top + (head === 'vase' ? 0.9 : 2.4)]], 4); return; }
  post(kit, x, z, y - 0.8, y + 0.95, half + 0.08, way); post(kit, x, z, y + 0.95, top - 0.3, half, way); post(kit, x, z, top - 0.3, top - 0.12, half + 0.07, way); post(kit, x, z, top - 0.12, top, half + 0.14, way); if (!detail) under(kit, x, z, top - 0.12, half + 0.14, way);
  if (!detail) { const c = Math.cos(way), q = Math.sin(way); kit.material = DARK; for (const [nx, nz] of [[c, -q], [-c, q], [q, c], [-q, -c]]) { const f = facade(kit, x, z, nx, nz); for (let h = 1.4; h < high - 0.5; h += 0.42) f.panel(-half, half, y + h, y + h + 0.04, half + 0.012); } }
  kit.material = OLD; if (head === 'vase') vase(kit, x, z, top, 0.95, detail ? 4 : 7); else { post(kit, x, z, top, top + 0.35, half * 0.7, way); obelisk(kit, x, z, top + 0.35, 2.05, detail, way); }
}
/** A bowl with a pointed stone on it and a small ball. */
function obelisk(kit: Kit, x: number, z: number, y: number, h: number, detail: Scene['detail'], way = 0) {
  if (detail) { turned(kit, x, z, [[h * 0.12, y], [h * 0.21, y + h * 0.3], [0, y + h]], 4, Math.PI / 4 - way); return; }
  turned(kit, x, z, [[h * 0.15, y], [h * 0.09, y + h * 0.06], [h * 0.19, y + h * 0.2], [h * 0.21, y + h * 0.26]], 8); turned(kit, x, z, [[h * 0.25, y + h * 0.26], [h * 0.07, y + h * 0.88], [0, y + h * 0.9]], 4, Math.PI / 4 - way); turned(kit, x, z, [[h * 0.03, y + h * 0.88], [h * 0.055, y + h * 0.94], [0, y + h]], 6);
}
/** gardenSeminaryGate: two great piers with walls bent back from them, bowls and obelisks on their cornices, iron leaves under a curled crown; to both sides a railing on a low wall. */
const gardenSeminaryGate = town((s) => {
  const { kit, ground, detail } = s, g = ground(...GATE), f = facade(kit, GATE[0], GATE[1], 0, -1), H = 1.68, y = (h: number) => g + h; kit.material = STONE;
  for (const k of [-1, 1]) {
    const box = (a: number, b: number, y0: number, y1: number, d0: number, d1: number, over = false) => (over && !detail ? ledge : block)(f, Math.min(k * a, k * b), Math.max(k * a, k * b), y(y0), y(y1), d0, d1, true); kit.material = STONE;
    if (detail === 2) { box(H, 3.5, -0.8, 6.3, -0.7, 0.6); box(3.5, 5.45, -0.8, 4.3, -0.5, 0.1); const p = f.at(k * 2.58, 0, -0.05); turned(kit, p.x, p.z, [[0.5, y(6.3)], [0, y(9)]], 4, Math.PI / 4); continue; }
    // the pier: foot, body, a flat pier in courses on its face, the cornice
    box(H - 0.07, 3.55, -0.8, 1.15, -0.72, 0.62); box(H, 3.48, 1.15, 5.45, -0.65, 0.5); box(2.02, 3.14, -0.8, 1.2, 0.5, 0.86); box(2.1, 3.06, 1.2, 4.95, 0.5, 0.7); box(2.02, 3.14, 4.95, 5.2, 0.5, 0.8, true);
    if (!detail) { kit.material = DARK; for (let h = 1.6; h < 4.9; h += 0.41) f.panel(Math.min(k * 2.1, k * 3.06), Math.max(k * 2.1, k * 3.06), y(h), y(h) + 0.045, 0.715); kit.material = STONE; }
    box(H - 0.08, 3.56, 5.45, 5.72, -0.73, 0.78, true); box(H - 0.02, 3.5, 5.72, 5.92, -0.67, 0.7); box(H - 0.2, 3.68, 5.92, 6.08, -0.85, 0.94, true); box(H - 0.34, 3.82, 6.08, 6.28, -0.99, 1.08, true);
    const m = f.at(k * 2.58, 0, 0.02); kit.material = OLD; post(kit, m.x, m.z, y(6.28), y(6.9), 0.4); obelisk(kit, m.x, m.z, y(6.9), 2.15, detail);
    // the wall bent back, its top a hollow curve, to a lower pier with a vase
    const w0 = f.at(k * 3.48, 0, 0.12), w1 = f.at(k * 4.68, 0, -0.38), n = detail ? 2 : 6, wing = k > 0 ? face(kit, [w1.x, w1.z], [w0.x, w0.z]) : face(kit, [w0.x, w0.z], [w1.x, w1.z]), l = wing.l, T = (u: number) => k > 0 ? 1 - u / l : u / l, Y = (u: number) => y(4.15 + 1.1 * (1 - Math.sin(T(u) * Math.PI / 2)));
    kit.material = STONE; for (let i = 0; i < n; i++) { const [a, b] = [l * i / n, l * (i + 1) / n]; for (const d of [1, -1]) kit.quad(wing.f.at(a, y(-0.8), d * 0.25), wing.f.at(b, y(-0.8), d * 0.25), wing.f.at(b, Y(b), d * 0.25), wing.f.at(a, Y(a), d * 0.25), wing.f.out.clone().multiplyScalar(d)); kit.quad(wing.f.at(a, Y(a), 0.33), wing.f.at(b, Y(b), 0.33), wing.f.at(b, Y(b), -0.33), wing.f.at(a, Y(a), -0.33), UP); }
    const e = f.at(k * 5.05, 0, -0.45); streetPier(s, [e.x, e.z], 4.4, 0.4, 0, 'vase');
  }
  if (detail < 2) { kit.material = 'paving'; const q = (u: number, d: number) => { const p = f.at(u, 0, d); return v3(p.x, Math.max(g, ground(p.x, p.z)) + 0.1, p.z); }; kit.quad(q(-H, 0.9), q(H, 0.9), q(H, -1), q(-H, -1), UP); }
  // the iron: two leaves, both open inwards as on every view of today; over them a band and the crown with an oval for the arms
  kit.material = IRON; if (detail < 2) {
    for (const k of [-1, 1]) { const h = f.at(k * (H - 0.06), 0, -0.45), way = facade(kit, h.x, h.z, k * 0.985, 0.17), a = k > 0 ? [-H, 0] : [0, H]; leaf(way, a[0], a[1], y(0.08), y(4.05), detail ? 2 : 9); }
    for (const h of [4.2, 4.78, 5.06]) bar(f, [-H, y(h)], [H, y(h)], 0.07, 0, true);
    if (detail) { hoop(f, 0, y(5.1), 1.1, 0.1, 0, 6, 0, Math.PI, true, 1.4); }
    else {
      for (let i = 0; i <= 12; i++) bar(f, [-H + H * i / 6, y(4.2)], [-H + H * i / 6, y(4.78)], 0.03, 0, true);
      for (let i = 0; i < 11; i++) hoop(f, (i - 5) * 0.3, y(4.92), 0.13, 0.03, 0, 6);
      const rise = (t: number): P2 => [1.6 * (1 - t), y(5.08 + 1.5 * t * t * (3 - 2 * t))]; for (const k of [-1, 1]) { for (let i = 0; i < 8; i++) for (const o of [0, 0.16]) { const [p, q] = [rise(i / 8), rise((i + 1) / 8)]; bar(f, [k * Math.max(0, p[0] - o), p[1] - o], [k * Math.max(0, q[0] - o), q[1] - o], 0.045, 0, true); } hoop(f, k * 0.98, y(5.24), 0.15, 0.035, 0, 7); hoop(f, k * 0.66, y(5.5), 0.16, 0.035, 0, 7); hoop(f, k * 1.36, y(5.18), 0.1, 0.035, 0, 6); hoop(f, k * 0.2, y(6.3), 0.12, 0.03, 0, 6); }
      hoop(f, 0, y(5.72), 0.33, 0.06, 0, 12, 0, 2 * Math.PI, true, 1.25); kit.fan(Array.from({ length: 10 }, (_, i) => f.at(Math.cos(i * Math.PI / 5) * 0.29, y(5.72) + Math.sin(i * Math.PI / 5) * 0.36, 0.01)), f.out); kit.fan(Array.from({ length: 10 }, (_, i) => f.at(Math.cos(i * Math.PI / 5) * 0.29, y(5.72) + Math.sin(i * Math.PI / 5) * 0.36, -0.01)), f.out.clone().negate());
      hoop(f, 0, y(6.78), 0.13, 0.035, 0, 7, 0, 2 * Math.PI, true, 1.5); bar(f, [0, y(6.95)], [0, y(7.3)], 0.05, 0, true);
    }
  }
  // the railing on its low wall: to the west to the hospital's ground, to the east to where the high wall begins
  for (const [a, b, at] of [[[441.05, STREET_Z + 0.4], [456, STREET_Z + 0.2], 1], [[421.3, STREET_Z + 0.2], [430.15, STREET_Z + 0.4], 0]] as [P2, P2, number][]) {
    const { f: r, l } = face(kit, a, b), G = (u: number) => { const p = r.at(u, 0, 0); return ground(p.x, p.z); }, n = Math.max(1, Math.round(l / (detail ? 16 : 5))), slab = (u0: number, u1: number, y0: number, y1: number, d: number) => { const [p, q] = [G(u0), G(u1)]; for (const k of [1, -1]) kit.quad(r.at(u0, p + y0, k * d), r.at(u1, q + y0, k * d), r.at(u1, q + y1, k * d), r.at(u0, p + y1, k * d), r.out.clone().multiplyScalar(k)); };
    for (let i = 0; i < n; i++) { const [u, w] = [l * i / n, l * (i + 1) / n]; kit.material = OLD; slab(u, w, -0.9, 0.95, 0.24); kit.material = STONE; slab(u, w, 0.85, 1, 0.3); kit.quad(r.at(u, G(u) + 1, 0.3), r.at(w, G(w) + 1, 0.3), r.at(w, G(w) + 1, -0.3), r.at(u, G(u) + 1, -0.3), UP); kit.material = IRON; if (detail) slab(u, w, 3, 3.12, 0.02); else { slab(u, w, 1.1, 1.15, 0.012); slab(u, w, 3.02, 3.08, 0.012); } }
    if (!detail) for (let i = 0, m = Math.round(l / 0.24); i < m; i++) { const u = (i + 0.5) * l / m, q = G(u); bar(r, [u, q + 1], [u, q + 3.12], 0.032, 0, true); bar(r, [u, q + 3.1], [u, q + 3.32], 0.065, 0, true); }
    streetPier(s, at ? b : a, 3.95, 0.33, 0, 'vase');
  }
});
/** gardenSeminaryWall: the high wall along the street and round the yard east of the garden (look.part 'street'), or the walls of the garden (look.part 'garden'), of 1873 (look.part 'close'). */
export const WALLS: Record<string, { line: readonly P2[]; high: number; from?: number; to?: number }[]> = {
  street: [{ line: [[456.3, STREET_Z + 0.2], [499.7, 652.2], [525.2, 652.6]], high: 4.05, from: 1883 }, { line: [[436.4, STREET_Z], [499.7, 652.2], [525.2, 652.6]], high: 4.05, to: 1883 }, { line: [[390, STREET_Z], [428.6, STREET_Z]], high: 3, to: 1883 }, { line: [[525.2, 652.6], [533.9, 693.2]], high: 3.9 }],
  garden: [{ line: [WEST_WALL[0], [369.7, 674.3]], high: 2.7 }, { line: [[369.15, 681.5], WEST_WALL[1]], high: 2.7 }, { line: [[499.4, 652.4], [491.6, 705.2], [489.6, 718.4]], high: 2.6 }],
  close: [{ line: [[437, 653.6], [448.8, 718]], high: 2.4 }, { line: [[390.4, 652], [396.6, 709]], high: 2.2 }],
};
/** The low roofs in the yard behind the high wall; they do not show over it. The western one is on the map of about 1934 (Calmeiro 2021), the others on the air photographs since 1995; what stood on the east is down since 2025. */
const SHEDS: readonly { ring: readonly P2[]; from: number }[] = [{ ring: [[500, 653.4], [505.4, 653.4], [501.2, 687], [495.2, 687]], from: 1925 }, { ring: [[505.6, 653.4], [516.8, 653.4], [512.6, 677.6], [502.6, 677.6]], from: 1995 }, { ring: [[502.4, 678], [509.4, 678], [509.4, 699], [505.4, 699]], from: 1995 }];
const gardenSeminaryWall = town((s) => {
  const { kit, ground, detail, it, year } = s, part = String(it.look?.part);
  for (const w of WALLS[part]) if ((w.from ?? 0) <= year && year < (w.to ?? Infinity)) for (let i = 1; i < w.line.length; i++) streetWall(s, w.line[i - 1], w.line[i], w.high, part === 'street' ? 0.95 : 0.5);
  if (part === 'garden') { // against the higher ground of the hospital: a wall that holds it up
    const line: P2[] = [[373.4, 651.4], [380.3, 651], [399.2, 651.5], [421, STREET_Z]]; kit.material = 'limeOld';
    for (let i = 1; i < line.length; i++) { const { f, l } = face(kit, line[i], line[i - 1]), n = detail ? 1 : 3; for (let j = 0; j < n; j++) { const [u, w] = [l * j / n, l * (j + 1) / n], at = (e: number, d: number, top: boolean) => { const p = f.at(e, 0, 0), up = Math.max(ground(p.x, p.z - 4), ground(p.x, p.z)) + 1.1; return f.at(e, top ? up : ground(p.x, p.z + 1.5) - 1, d); }; for (const d of [1, -1]) kit.quad(at(u, d * 0.25, false), at(w, d * 0.25, false), at(w, d * 0.25, true), at(u, d * 0.25, true), f.out.clone().multiplyScalar(d)); kit.material = OLD; kit.quad(at(u, 0.3, true), at(w, 0.3, true), at(w, -0.3, true), at(u, -0.3, true), UP); kit.material = 'limeOld'; } }
  }
  if (part !== 'street' || year < 1883) return;
  for (const shed of SHEDS) if (shed.from <= year) { const hs = shed.ring.map(([x, z]) => ground(x, z)), low = Math.min(...hs), high = Math.max(...hs) + 2.7, n = shed.ring.length, v = (i: number, y: number) => v3(shed.ring[i % n][0], y, shed.ring[i % n][1]); for (let i = 0; i < n; i++) { const [p, q] = [shed.ring[i], shed.ring[(i + 1) % n]]; kit.material = 'limeOld'; kit.quad(v(i, low - 0.8), v(i + 1, low - 0.8), v(i + 1, high), v(i, high), v3(q[1] - p[1], 0, p[0] - q[0])); } kit.material = 'lead'; kit.quad(v(0, high), v(1, high), v(2, high), v(3, high), UP); }
  for (const [p, way] of [[[525.2, 652.6], 0], [[533.9, 693.2], -0.2]] as [P2, number][]) streetPier(s, p, 4.5, 0.45, way, 'obelisk');
  // the small door of the yard on the Alameda
  if (detail === 2) return; const { f } = face(kit, [533.9, 693.2], [525.2, 652.6]), u = 30.3, p = f.at(u, 0, 0), g = ground(p.x, p.z); kit.material = STONE; block(f, u - 0.75, u + 0.75, g - 0.3, g + 2.5, 0.25, 0.36); kit.material = 'door'; f.panel(u - 0.5, u + 0.5, g, g + 2.2, 0.38);
});

// ---- the fountain wall ---------------------------------------------------------------------------------------------------------------------------------------
/** gardenSeminaryFountain: paired flat piers beside a niche, a shell under a round arch over it, scrolled shields and bowls; before it a fountain of two bowls with a pelican. */
const gardenSeminaryFountain = town((s) => {
  const { kit, ground, detail } = s, f = facade(kit, FOUNT[0], FOUNT[1], LOOKS[0], LOOKS[1]), g = Math.max(ground(...FOUNT), ground(FOUNT[0] + 2.4, FOUNT[1] + 0.2)), y = (h: number) => g + h, low = ground(FOUNT[0] - 1.5, FOUNT[1]) - g - 1; kit.material = STONE;
  if (detail === 2) { block(f, -2.55, 2.55, y(low), y(4.6), -0.6, 0.45, true); shaped(f, 0, [[1.35, y(4.6)], [1, y(5.6)], [0, y(7.2)]], -0.5, 0.35, true); block(f, -3.7, 3.7, y(low), y(2.9), -0.5, 0, true); return; }
  block(f, -4, 4, y(-0.5), y(0.17), -0.4, 2.1); block(f, -2.9, 2.9, y(0.17), y(0.34), -0.4, 1.7);
  block(f, -2.5, 2.5, y(low), y(4.6), -0.75, -0.5, true);
  for (const k of [-1, 1]) {
    const box = (a: number, b: number, y0: number, y1: number, d0: number, d1: number, over = false) => (over && !detail ? ledge : block)(f, Math.min(k * a, k * b), Math.max(k * a, k * b), y(y0), y(y1), d0, d1, true); kit.material = STONE;
    // foot, body, two flat piers in courses with hanging leaves between them, the broken-out cornice
    box(1.1, 2.6, low, 1.1, -0.6, 0.62); box(1.15, 2.5, 1.1, 4, -0.6, 0.3);
    for (const u of [1.45, 2.2]) { box(u - 0.27, u + 0.27, 1.1, 3.72, 0.3, 0.46); box(u - 0.32, u + 0.32, 3.5, 3.72, 0.3, 0.53); if (!detail) { kit.material = DARK; for (let h = 1.5; h < 3.5; h += 0.4) f.panel(k * u - 0.27, k * u + 0.27, y(h), y(h) + 0.035, 0.47); kit.material = STONE; } }
    if (!detail) { kit.material = OLD; const m = k * 1.825; for (let i = 0; i < 6; i++) f.block(m - 0.07, m + 0.07, y(1.75 + i * 0.26), y(1.93 + i * 0.26), 0.3, 0.38); kit.material = STONE; }
    box(1.05, 2.6, 3.72, 3.98, -0.65, 0.58, true); box(1.08, 2.56, 3.98, 4.3, -0.6, 0.52); box(1, 2.68, 4.3, 4.44, -0.72, 0.68, true); box(0.95, 2.8, 4.44, 4.6, -0.8, 0.82, true);
    // over it a shield in a scrolled frame with a bowl
    const o = f.at(k * 1.9, 0, -0.05); kit.material = OLD; box(1.42, 2.38, 4.6, 4.8, -0.35, 0.3);
    turned(kit, o.x, o.z, detail ? [[0.3, y(4.8)], [0.5, y(5.3)], [0.1, y(5.9)], [0, y(6.35)]] : [[0.36, y(4.8)], [0.24, y(4.95)], [0.5, y(5.3)], [0.42, y(5.66)], [0.14, y(5.84)], [0.24, y(5.98)], [0.09, y(6.1)], [0.12, y(6.22)], [0, y(6.4)]], detail ? 5 : 8);
    if (!detail) { hoop(f, k * 1.9, y(5.3), 0.4, 0.13, 0.42, 9, 0, 2 * Math.PI, false); hoop(f, k * 2.32, y(4.92), 0.13, 0.08, 0.3, 6, 0, 2 * Math.PI, false); hoop(f, k * 1.48, y(4.92), 0.13, 0.08, 0.3, 6, 0, 2 * Math.PI, false); kit.material = STONE; kit.fan(Array.from({ length: 9 }, (_, i) => f.at(k * 1.9 + Math.cos(i * 2 * Math.PI / 9) * 0.35, y(5.3) + Math.sin(i * 2 * Math.PI / 9) * 0.35, 0.41)), f.out); }
    // the side wall under a hollow curve, the low pier with its vase
    kit.material = STONE; const n = detail ? 2 : 5, Y = (t: number) => y(2.75 + 0.85 * (1 - Math.sin(t * Math.PI / 2))), U = (t: number) => k * (2.5 + 0.95 * t); for (let i = 0; i < n; i++) { const [a, b] = [i / n, (i + 1) / n]; for (const [d, w] of [[0, 1], [-0.45, -1]]) kit.quad(f.at(U(a), y(low), d), f.at(U(b), y(low), d), f.at(U(b), Y(b), d), f.at(U(a), Y(a), d), f.out.clone().multiplyScalar(w)); kit.quad(f.at(U(a), Y(a), 0.07), f.at(U(b), Y(b), 0.07), f.at(U(b), Y(b), -0.5), f.at(U(a), Y(a), -0.5), UP); }
    box(3.3, 4, low, 0.95, -0.55, 0.32); box(3.36, 3.94, 0.95, 2.75, -0.5, 0.2); box(3.26, 4.04, 2.75, 2.98, -0.6, 0.32, true); const p = f.at(k * 3.65, 0, -0.14); kit.material = OLD; vase(kit, p.x, p.z, y(2.98), 0.9, detail ? 4 : 7);
  }
  // the hollow of the niche and the shell under its arch
  const m = detail ? 3 : 8, bend = (i: number): P2 => { const a = Math.PI * i / m; return [-Math.cos(a) * 1.12, 0.25 - Math.sin(a) * 0.72]; }; kit.material = STONE;
  for (let i = 0; i < m; i++) { const [a, b] = [bend(i), bend(i + 1)], out = f.at(0, 0, 0.6).sub(f.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2)); kit.quad(f.at(a[0], y(0.3), a[1]), f.at(b[0], y(0.3), b[1]), f.at(b[0], y(4.6), b[1]), f.at(a[0], y(4.6), a[1]), out); }
  const c = detail ? 5 : 12, on = (a: number, r: number, d: number) => f.at(-Math.cos(a) * r, y(4.6) + Math.sin(a) * r, d); shaped(f, 0, [[1.4, y(4.6)], [1.38, y(5.2)], [1, y(5.75)], [0.4, y(6.02)]], -0.8, -0.5, true);
  for (let i = 0; i < c; i++) {
    const [a, b] = [Math.PI * i / c, Math.PI * (i + 1) / c], out = f.at(0, y(4.7), 1).sub(on((a + b) / 2, 1, 0)); kit.material = i % 2 ? STONE : OLD; kit.tri(f.at(0, y(4.62), -0.42), on(a, 1.02, 0.2), on(b, 1.02, 0.2), f.out.clone().add(UP.clone().multiplyScalar(-0.2)));
    kit.material = STONE; kit.quad(on(a, 1.02, 0.36), on(b, 1.02, 0.36), on(b, 1.4, 0.36), on(a, 1.4, 0.36), f.out); kit.quad(on(a, 1.02, 0.36), on(b, 1.02, 0.36), on(b, 1.02, -0.4), on(a, 1.02, -0.4), out); kit.quad(on(a, 1.4, 0.36), on(b, 1.4, 0.36), on(b, 1.4, -0.8), on(a, 1.4, -0.8), out.clone().negate());
    if (!detail) kit.quad(on(a, 1.3, 0.44), on(b, 1.3, 0.44), on(b, 1.42, 0.44), on(a, 1.42, 0.44), f.out);
  }
  const top = f.at(0, 0, -0.1); kit.material = OLD; turned(kit, top.x, top.z, [[0.4, y(5.95)], [0.24, y(6.2)], [0.34, y(6.42)], [0.12, y(6.62)], [0.2, y(6.82)], [0.05, y(7)], [0, y(7.35)]], detail ? 4 : 7); if (!detail) for (const k of [-1, 1]) { hoop(f, k * 0.5, y(6.14), 0.17, 0.1, 0.3, 7, 0, 2 * Math.PI, false); hoop(f, k * 1.2, y(5.55), 0.14, 0.09, 0.4, 6, 0, 2 * Math.PI, false); }
  // the fountain: a round basin, a crouching child bearing a bowl, a second bowl, the pelican that feeds her young with her own blood
  const w = f.at(0, 0, 0.72), sides = detail ? 7 : 14; kit.material = STONE; turned(kit, w.x, w.z, [[1.12, y(0.3)], [1, y(0.5)], [1.06, y(0.95)], [1.16, y(1.02)], [1.16, y(1.14)], [0.98, y(1.14)], [0.96, y(0.98)]], sides); kit.material = 'water'; kit.fan(Array.from({ length: sides }, (_, i) => v3(w.x + Math.cos(i * 2 * Math.PI / sides) * 0.97, y(1.05), w.z + Math.sin(i * 2 * Math.PI / sides) * 0.97)), UP);
  kit.material = OLD; turned(kit, w.x, w.z, detail ? [[0.3, y(1)], [0.25, y(1.9)], [0.62, y(2.1)], [0.16, y(2.15)], [0.5, y(2.95)], [0, y(3.7)]] : [[0.36, y(1)], [0.36, y(1.18)], [0.24, y(1.26)], [0.29, y(1.5)], [0.17, y(1.68)], [0.17, y(1.86)], [0.32, y(1.92)], [0.64, y(2.08)], [0.6, y(2.14)], [0.24, y(2.16)], [0.13, y(2.42)], [0.19, y(2.66)], [0.3, y(2.76)], [0.5, y(2.9)], [0.46, y(2.96)], [0, y(3)]], detail ? 5 : 10);
  if (!detail) {
    kit.material = 'water'; turned(kit, w.x, w.z, [[0.58, y(2.16)], [0, y(2.16)]], 14);
    ringJets(kit, w.x, w.z, 4, [0.49, y(2.945)], [0.52, y(2.16)], 0.039, 0, 0.019);
    ringJets(kit, w.x, w.z, 4, [0.6, y(2.14)], [0.785, y(1.05)], 0.135);
    kit.material = OLD;
  }
  if (!detail) { const b = (u: number, h: number, d: number) => f.at(u, y(h), 0.72 + d); turned(kit, w.x, w.z, [[0.13, y(2.98)], [0.17, y(3.2)], [0.12, y(3.42)], [0.05, y(3.55)], [0.08, y(3.64)], [0, y(3.72)]], 6); for (const k of [-1, 1]) for (const o of [1, -1]) { const n = f.out.clone().multiplyScalar(o); kit.tri(b(k * 0.08, 3.4, 0), b(k * 0.46, 3.66, -0.06), b(k * 0.4, 3.32, -0.03), n); kit.tri(b(k * 0.08, 3.4, 0), b(k * 0.4, 3.32, -0.03), b(k * 0.1, 3.12, 0), n); } bar(f, [0, y(3.62)], [0, y(3.4)], 0.05, 0.93, true); }
});

// ---- the terrace behind the house ----------------------------------------------------------------------------------------------------------------------------
/** gardenSeminaryTerrace: the ground south of the house behind its walls, the sunk middle with a stair to each side of it. */
const gardenSeminaryTerrace = town((s) => {
  const { kit, ground, detail } = s;
  const held = (line: readonly P2[], over: number, matter: string) => { for (let i = 1; i < line.length; i++) { const { f, l } = face(kit, line[i - 1], line[i]), n = Math.max(1, Math.round(l / [6, 14, 40][detail])), Y = (u: number, d: number) => { const p = f.at(u, 0, d); return ground(p.x, p.z); }; for (let j = 0; j < n; j++) { const [u, w] = [l * j / n, l * (j + 1) / n], top = (e: number) => Math.max(Y(e, 1.6), Y(e, -1.6), Y(e, 0)) + over, foot = (e: number) => Math.min(Y(e, 1.6), Y(e, -1.6), Y(e, 0)) - 0.8; kit.material = matter; for (const d of [1, -1]) kit.quad(f.at(u, foot(u), d * 0.24), f.at(w, foot(w), d * 0.24), f.at(w, top(w), d * 0.24), f.at(u, top(u), d * 0.24), f.out.clone().multiplyScalar(d)); kit.material = OLD; kit.quad(f.at(u, top(u), 0.28), f.at(w, top(w), 0.28), f.at(w, top(w), -0.28), f.at(u, top(u), -0.28), UP); } } };
  held(TERRACE.outer, 1, 'limeOld'); held(TERRACE.north, 0.7, 'limeOld'); if (detail === 2) return;
  for (const k of ['west', 'westEnd', 'east', 'eastEnd', 'landing']) held(TERRACE[k], 0.45, 'rough');
  // the two stairs down to the middle, where the walls leave a gap
  for (const [a, b, side] of [[TERRACE.west[1], TERRACE.westEnd[0], -1], [TERRACE.east[1], TERRACE.eastEnd[0], 1]] as [P2, P2, number][]) {
    const m = along(a, b, 0.5), l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = -side * Math.abs(b[1] - a[1]) / l, dz = side * (b[0] - a[0]) / l * Math.sign(b[1] - a[1]), hi = ground(m[0] - dx * 1.5, m[1] - dz * 1.5) + 0.12, lo = ground(m[0] + dx * 3, m[1] + dz * 3), f = facade(kit, m[0], m[1], dx, dz), n = Math.max(1, Math.round((hi - lo) / 0.17)), count = detail ? Math.min(2, n) : n;
    kit.material = STONE; for (let i = 0; i < count; i++) block(f, -l / 2 + 0.3, l / 2 - 0.3, lo - 0.5, hi - (hi - lo) * i / count, -1, 0.3 + (i + 1) * 0.32 * n / count);
  }
});

// ---- the bishop's two houses ----------------------------------------------------------------------------------------------------------------------------------
/** Middles of the dormers on each wall, m from its middle: front, back, west end, east end; off the air photograph of about 2024. */
const DORMERS: Record<string, readonly (readonly number[])[]> = {
  'seminary-casa-nova': [[11.6, 8.3, 4.3, 0.7, -3, -7, -10.3], [-13.9, -11.6, -7.9, -4, -0.7, 3, 7.3, 10.9], [0], [-4, 0, 4]],
  'seminary-casa-novissima': [[], [], [], [0]],
};
/** A dormer of tiles close behind the balustrade, its roof hipped to the front (air photograph and laser of 2024): `over(v)` is the height of the slope v metres in from the wall `f`. */
function dormer(kit: MeshKit, f: Facade, u: number, over: (v: number) => number, slope: number, detail: Detail) {
  const v = 0.7, w = 0.9, y = over(v), side = y + 1.05, top = y + 1.5, a = v + 1.05 / slope, b = v + 1.5 / slope, right = f.at(1, 0, 0).sub(f.at(0, 0, 0)), out = f.out, head = f.at(u, top, -v - 0.75);
  kit.material = 'white'; f.panel(u - w, u + w, y - 0.05, side, -v); kit.material = 'tile'; kit.tri(f.at(u - w, side, -v), f.at(u + w, side, -v), head, out.clone().multiplyScalar(0.6).add(UP));
  for (const k of [-1, 1]) {
    const n = right.clone().multiplyScalar(k); kit.material = 'white'; kit.tri(f.at(u + k * w, y, -v), f.at(u + k * w, side, -v), f.at(u + k * w, side, -a), n);
    kit.material = 'tile'; kit.quad(f.at(u + k * w, side, -v), head, f.at(u, top, -b), f.at(u + k * w, side, -a), n.clone().multiplyScalar(0.5).add(UP));
  }
  // its underside: by a hip its end runs out over the other slope, and is seen from below
  kit.fan([f.at(u - w, y, -v), f.at(u + w, y, -v), f.at(u + w, side, -a), f.at(u, top, -b), f.at(u - w, side, -a)], UP.clone().negate());
  if (!detail) { kit.material = 'glass'; f.panel(u - 0.5, u + 0.5, y + 0.15, side - 0.12, -v + 0.02); }
}
const SKIN: Skin = { wall: 'white', trim: 'ochre', roof: 'tile' };
/**
 * seminaryHouse: Casa Nova (1873-76) and Casa Novíssima (from 1880), alike: two floors over low cellars, nine windows by three, flat piers after every third, a balustrade about the roof;
 * Heights off the laser survey of 2024 and a visitor's panorama of February 2019, in which the roofs are still plain: the dormers came with the new roofs of 2020 and 2021.
 * in the end towards the forecourt (look.end: 1 its right end, -1 its left, as seen from before it) a door on a balcony. Behind, by the slope, the cellars are a floor of their own: a guess.
 */
export const seminaryHouse: Builder = (kit, it, ground, detail, year) => {
  const [w, d] = it.size, W = w / 2, near = detail === 0, all: Box = [-W, -d, W, 0], foot = Math.min(-1, footOf(ground, all) - 1), EAVES = 11.2, end = Number(it.look?.end ?? 1), skin = SKIN;
  const LOW: Row = window(2.4, 1.75, 0.55, { frame: 0.17, bars: [2, 3], deep: true }), HIGH: Row = window(7.05, 1.85, 0.55, { frame: 0.17, head: 'gable', bars: [2, 3] }), CELLAR: Row = window(0.3, 0.45, 0.4, { frame: 0.1, minor: true, bars: [2, 1] }), door: Row = { y: 6.1, t: 8.9, w: 0.62, frame: 0.2, head: 'gable', bars: [2, 4], only: (i, n) => i === (n - 1) / 2 }, not = (r: Row, k = 4): Row => ({ ...r, only: (i) => i !== k });
  const faces: [Facade, number, Row[], number][] = [
    [facade(kit, 0, 0, 0, 1), W, [CELLAR, not(LOW), HIGH], 9], [facade(kit, 0, -d, 0, -1), W, [CELLAR, LOW, HIGH], 9],
    [facade(kit, W, -d / 2, 1, 0), d / 2, end > 0 ? [CELLAR, LOW, not(HIGH, 1), door] : [CELLAR, LOW, HIGH], 3], [facade(kit, -W, -d / 2, -1, 0), d / 2, end < 0 ? [CELLAR, LOW, not(HIGH, 1), door] : [CELLAR, LOW, HIGH], 3],
  ];
  for (const [k, [f, half, rows, n]] of faces.entries()) {
    front(f, -half, half, foot, EAVES, rows, skin, detail, { n, land: ground, far: 1, cellar: k === 1 }); if (detail === 2) continue;
    kit.material = 'ochre'; for (const u of n === 9 ? [-half + 0.5, -half / 3, half / 3, half - 0.5] : [-half + 0.5, half - 0.5]) if (near) pilaster(f, u, 0.42, 1, EAVES - 0.5, 0.13, detail); else f.block(u - 0.42, u + 0.42, 1, EAVES - 0.5, 0, 0.13);
    kit.material = OLD; f.block(-half, half, foot, 1, 0, 0.1); kit.material = 'ochre'; f.block(-half - 0.1, half + 0.1, 5.6, 5.85, 0, 0.12); ledge(f, -half - 0.1, half + 0.1, EAVES - 0.5, EAVES - 0.2, 0, 0.18); ledge(f, -half - 0.4, half + 0.4, EAVES - 0.2, EAVES + 0.08, -0.1, 0.42);
    // the balustrade: solid lengths over the piers, balusters between
    const parts = n === 9 ? 3 : 1; for (let i = 0; i < parts; i++) { const [a, b] = [-half + 2 * half * i / parts, -half + 2 * half * (i + 1) / parts], p = f.at(a + 0.45, 0, -0.1), q = f.at(b - 0.45, 0, -0.1); balusters(kit, [p.x, p.z], [q.x, q.z], EAVES + 0.08, EAVES + 0.08, detail, 0.95, true); kit.material = STONE; for (const u of [a, b]) { /* (the corners belong to the long sides) */ const e = n === 9 ? half + 0.06 : half - 0.28, l = Math.max(-e, u - 0.45), r = Math.min(e, u + 0.45), back = (t: number, y: number) => f.at(t, y, -0.28); f.block(l, r, EAVES + 0.08, EAVES + 1.08, -0.28, 0.06); kit.quad(back(l, EAVES + 0.08), back(r, EAVES + 0.08), back(r, EAVES + 1.08), back(l, EAVES + 1.08), f.out.clone().negate()); } }
  }
  if (detail === 2) { kit.material = STONE; for (const [f, half] of faces) { f.panel(-half, half, EAVES, EAVES + 1, 0.05); kit.quad(f.at(-half, EAVES, -0.1), f.at(half, EAVES, -0.1), f.at(half, EAVES + 1, -0.1), f.at(-half, EAVES + 1, -0.1), f.out.clone().negate()); kit.quad(f.at(-half, EAVES + 1, 0.05), f.at(half, EAVES + 1, 0.05), f.at(half, EAVES + 1, -0.1), f.at(-half, EAVES + 1, -0.1), UP); } }
  // the roof, drawn in behind the balustrade
  const in0: Box = [-W + 0.6, -d + 0.6, W - 0.6, -0.6], z = -d / 2, r = W - d / 2, base = EAVES + 0.1, ridge = Number(it.look?.ridge ?? 14.85), a = v3(in0[0], base, in0[3]), b = v3(in0[2], base, in0[3]), c = v3(in0[2], base, in0[1]), e = v3(in0[0], base, in0[1]), k0 = v3(-r, ridge, z), k1 = v3(r, ridge, z); kit.material = 'tile'; kit.quad(a, b, k1, k0, v3(0, 1, 0.6)); kit.quad(c, e, k0, k1, v3(0, 1, -0.6)); kit.tri(b, c, k1, v3(0.6, 1, 0)); kit.tri(e, a, k0, v3(-0.6, 1, 0));
  kit.material = STONE; kit.quad(v3(-W, base - 0.02, 0), v3(W, base - 0.02, 0), v3(W, base - 0.02, -d), v3(-W, base - 0.02, -d), UP);
  if (detail === 2) return;
  if (year >= 2021) { const slope = (ridge - base) / (d / 2 - 0.6), rows = DORMERS[it.id] ?? []; for (const [k, us] of rows.entries()) for (const u of us) dormer(kit, faces[k][0], u, (v) => base + (v - 0.6) * slope, slope, detail); }
  // the door in the middle of the front with its stair, the balcony at the end by the forecourt
  const f = faces[0][0], g = end > 0 ? faces[2][0] : faces[3][0]; kit.material = 'ochre'; f.block(-0.95, 0.95, 1.05, 4.5, 0, 0.14); kit.material = 'door'; f.panel(-0.62, 0.62, 1.05, 4.15, 0.17); kit.material = STONE; steps(f, 0, 1.3, 1.05, ground, detail, { landing: 1.1 });
  kit.material = STONE; g.block(-1.5, 1.5, 5.85, 6.07, 0, 0.95); const [p, q, p1, q1] = [[-1.42, 0.85], [1.42, 0.85], [-1.42, 0.1], [1.42, 0.1]].map(([u, o]) => { const e2 = g.at(u, 0, o); return [e2.x, e2.z] as P2; }); for (const [m, n] of [[p, q], [p1, p], [q, q1]]) balusters(kit, m, n, 6.07, 6.07, detail, 0.9);
  if (near) { kit.material = STONE; for (const u of [-1.05, 1.05]) g.block(u - 0.14, u + 0.14, 5.4, 5.85, 0, 0.6); for (const x of [-W + 0.25, W - 0.25]) for (const v of [-0.25, -d + 0.25]) finial(kit, x, v, EAVES + 1.08, 0.7, detail, true); }
};


export const SEMINARY_GROUNDS: Record<string, Builder> = { gardenSeminaryWalks, gardenSeminaryRound, gardenSeminaryGate, gardenSeminaryWall, gardenSeminaryFountain, gardenSeminaryTerrace, seminaryHouse };
