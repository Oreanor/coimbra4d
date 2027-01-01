import { v3, type MeshKit, type V3 } from '../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from './build.ts';
import type { Ground, P, Street } from './city.ts';
import { measuredCourse } from './gardenWalk.ts';
import { liftOf } from './paving.ts';
import { surveyedGrade } from './streetGrade.ts';
import { clamp, mix, type Path } from './wallPath.ts';

// Calçada Martim de Freitas, the edge of its pavement over the lane of the Bairro Sousa Pinto, ticket 1091. The houses stand on the lane, which runs
// some 2 m lower before no. 33 and comes up to the street by nos. 43-57. Off the panoramas of September 2026 (SRIJneliSlInBtJ8pnQIvg,
// 2hFfbdugcCM9c6JnU-9mcw, Y4I8V1uU4SQU6TS7kCDSFw), the laser ground of 2024 and a panorama of September 2020, taken from the pavement (CIHM0ogKEICAgIDqzZK-Tw):
// sites/coimbra-timeline/dossiers/today/bairro-sousa-pinto/README.md. Above the balustrade a plain low parapet, from s 42 under ivy, over the same drop of 5 to 8 m (ticket 1245).

const STREET = 'calcada-martim-de-freitas', UP = v3(0, 1, 0);
/** From when it is drawn: the photographs are of 2020 and 2026, nothing is known of the edge before. */
const SINCE = 2000;
/** The face of the wall, m from the middle of the street, along the street: the step between pavement and lane in the ground points of the laser of 2024 (cells of 1 m, with the
 * shift of ticket 1108). From s 178 it lies at 5.1 to 5.5 m, just inside the street as it is drawn here. Under the trees from s 92 to 110 the laser sees no ground: off the panoramas.
 * Above s 92: the last level cells and those of the parapet's top, +-0.4 m. */
export const EDGE: readonly P[] = [[8, 5.53], [14, 13.2], [20, 12.6], [24, 11.8], [28, 10.9], [32, 10.25], [36, 9.7], [40, 9.5], [48, 9.3], [56, 9.35], [60, 9.5], [64, 9.8], [72, 9.9], [80, 10.1], [88, 10.3], [92.5, 10.2], [104, 10], [112, 9.2], [118, 9.2], [126, 9.6], [134, 9.3], [142, 8.9], [150, 8.6], [156.5, 8.3], [162, 7.6], [166, 7.4], [170, 7], [174, 6.1], [178, 5.53], [217.7, 5.53]];
/** The plain parapet begins by the gate with the stone globes and ends where the balustrade begins; that goes over into the rail before no. 29. */
const PARAPET = 14, BALUSTERS = 92.5, TURN = 156.5;
/** How high it stands over the pavement: 0.55 m bare, with its ivy 0.75 (laser 0.5 to 0.55 and 0.65 to 0.85, panoramas of September 2026 0.56 and 0.78). */
const BARE_HIGH = 0.55, IVY_FROM = 42, IVY_HIGH = 0.75;
/** The street's own pavement ends here, with a face of its own (STREET_SKIRT). */
const OWN = 5.5;
/** From here on the street has no pavement of its own on this side: the lane below it is taken for a crossing (junctions.ts), and the asphalt runs to the edge.
 * So this one begins at the kerb, as it does in the photographs. The same by the gate with the globes, where the path behind it is taken for a crossing. */
const BARE = 150, GATE: P = [14, 28], KERB = 3.41, STONE = 0.3;
/** Over the asphalt as the street's own, and a little more where they overlap. */
const PAVED = 0.142, CAP = 0.35, THICK = 0.45;
export const RAIL = 1.05, BALUSTRADE = 0.95;

export function edgeAt(s: number) {
  const next = EDGE.findIndex(([at]) => at > s), i = next < 0 ? EDGE.length - 2 : Math.max(0, next - 1), [a, u] = EDGE[i], [b, w] = EDGE[i + 1];
  return mix(u, w, clamp((s - a) / (b - a), 0, 1));
}
/** A place `u` m from the middle of the street on the side of the lane. */
function beside(path: Path, s: number, u: number, y: number): V3 {
  const p = path.spot(s);
  return v3(p.x - p.nx * u, y, p.z - p.nz * u);
}

/** The pavement beyond the street's own, the wall that holds it, the stone balustrade and the iron rail on it. */
export function sousaWalk(kit: MeshKit, way: Street, ground: Ground, detail: Detail, year: number) {
  if (way.id !== STREET || year < SINCE) return;
  const path = measuredCourse(way), lift = liftOf(way, detail) + PAVED, top = (s: number) => surveyedGrade(s) + lift, save = kit.material;
  const [first, last] = [EDGE[0][0], EDGE[EDGE.length - 1][0]], step = [1.5, 3, 8][detail];
  // every bend of the edge is a cut, so that the near and the far one follow the same line
  const ss = EDGE.slice(1).flatMap(([b], i) => { const a = EDGE[i][0], n = Math.max(1, Math.ceil((b - a) / step)); return Array.from({ length: n }, (_, k) => a + (b - a) * k / n); }).concat(last);
  const at = (off: (s: number) => number, dy = 0) => ss.map((s) => beside(path, s, off(s), top(s) + dy));
  const inner = at((s) => Math.min(OWN - 0.05, edgeAt(s) - CAP)), edge = at((s) => edgeAt(s) - CAP), cap = at(edgeAt);
  const kerb = at(() => KERB), flags = at(() => KERB + STONE), road = at(() => KERB, -0.25), under = inner.map((p) => v3(p.x, p.y - 0.25, p.z));
  // down into the lane and its bank
  const foot = cap.map((p) => v3(p.x, Math.min(ground(p.x, p.z) - 0.4, p.y - 0.3), p.z));
  for (let i = 0; i + 1 < ss.length; i++) {
    const t = path.spot((ss[i] + ss[i + 1]) / 2), out = v3(-t.nx, 0, -t.nz);
    const bare = ss[i] >= BARE || (ss[i] >= GATE[0] && ss[i] < GATE[1]), from = bare ? flags : inner;
    kit.material = 'marble'; kit.quad(from[i], from[i + 1], edge[i + 1], edge[i], UP);
    if (bare) { kit.material = 'stone'; kit.quad(kerb[i], kerb[i + 1], flags[i + 1], flags[i], UP); kit.quad(road[i], road[i + 1], kerb[i + 1], kerb[i], v3(t.nx, 0, t.nz)); }
    // from afar the street is drawn without pavements, and the asphalt lies lower all along
    else if (detail === 2) kit.quad(under[i], under[i + 1], inner[i + 1], inner[i], v3(t.nx, 0, t.nz));
    kit.material = 'concrete'; kit.quad(edge[i], edge[i + 1], cap[i + 1], cap[i], UP);
    // the wall itself is not seen in any of the views: rubble, as the other banks here
    kit.material = 'rough'; kit.quad(cap[i], cap[i + 1], foot[i + 1], foot[i], out);
  }
  // its two ends
  for (const [i, k] of [[0, -1], [ss.length - 1, 1]] as const) {
    const t = path.spot(ss[i]), low = (p: V3) => v3(p.x, Math.min(ground(p.x, p.z) - 0.4, p.y - 0.3), p.z), from = i ? kerb[i] : inner[i];
    kit.quad(from, cap[i], foot[i], low(from), v3(t.tx * k, 0, t.tz * k));
  }
  parapet(kit, path, top, detail);
  if (detail < 2) { stone(kit, path, top, detail); iron(kit, path, top, detail); }
  kit.material = save;
}

/** Places along the edge at even steps of about `gap`. */
function places(path: Path, a: number, b: number, gap: number, top: (s: number) => number) {
  // `s` runs in the middle of the street, the edge is as long as that to a few per cent
  const n = Math.max(1, Math.round((b - a) / gap));
  return Array.from({ length: n + 1 }, (_, i) => { const s = a + (b - a) * i / n; return beside(path, s, edgeAt(s) - CAP, top(s)); });
}
const over = (p: V3, h: number) => v3(p.x, p.y + h, p.z);

/** A plain low wall with a flat top, pale with age; further down ivy hangs over its face towards the street. */
function parapet(kit: MeshKit, path: Path, top: (s: number) => number, detail: Detail) {
  const gap = [2, 4, 8][detail], ends = [PARAPET, ...EDGE.map(([s]) => s).filter((s) => s > PARAPET && s < BALUSTERS), IVY_FROM, BALUSTERS].sort((a, b) => a - b);
  const ss = ends.slice(1).flatMap((b, i) => { const a = ends[i], n = Math.max(1, Math.round((b - a) / gap)); return Array.from({ length: n }, (_, k) => a + (b - a) * k / n); }).concat(BALUSTERS);
  const row = (into: number, h: (s: number) => number) => ss.map((s) => beside(path, s, edgeAt(s) - into, top(s) + h(s)));
  const high = () => BARE_HIGH, out = row(0, high), back = row(0, () => -0.1), face = row(THICK, () => -0.1), over = row(THICK, high);
  kit.material = 'stoneOld';
  for (let i = 0; i + 1 < ss.length; i++) {
    const t = path.spot((ss[i] + ss[i + 1]) / 2), away = v3(-t.nx, 0, -t.nz), here = v3(t.nx, 0, t.nz);
    kit.quad(face[i], face[i + 1], over[i + 1], over[i], here); kit.quad(over[i], over[i + 1], out[i + 1], out[i], UP); kit.quad(back[i], back[i + 1], out[i + 1], out[i], away);
  }
  for (const [i, k] of [[0, -1], [ss.length - 1, 1]] as const) { const t = path.spot(ss[i]); kit.quad(face[i], back[i], out[i], over[i], v3(t.tx * k, 0, t.tz * k)); }
  // the ivy: a low hedge that laps over the wall, its height a little uneven
  const from = ss.indexOf(IVY_FROM), lush = (s: number) => IVY_HIGH + 0.05 * Math.sin(s * 1.7) + 0.03 * Math.sin(s * 4.1), IN = THICK + 0.14, BACK = 0.12;
  const foot = row(IN, () => -0.02), crown = row(IN - 0.05, lush), rear = row(BACK, lush), low = row(BACK, () => BARE_HIGH - 0.05);
  kit.material = 'hedge';
  for (let i = from; i + 1 < ss.length; i++) {
    const t = path.spot((ss[i] + ss[i + 1]) / 2), away = v3(-t.nx, 0, -t.nz), here = v3(t.nx, 0, t.nz);
    kit.quad(foot[i], foot[i + 1], crown[i + 1], crown[i], here); kit.quad(crown[i], crown[i + 1], rear[i + 1], rear[i], UP); kit.quad(low[i], low[i + 1], rear[i + 1], rear[i], away);
  }
  for (const [i, k] of [[from, -1], [ss.length - 1, 1]] as const) { const t = path.spot(ss[i]); kit.quad(foot[i], low[i], rear[i], crown[i], v3(t.tx * k, 0, t.tz * k)); }
}

/** Plinth, square balusters, coping, a pier every 3 m or so. */
function stone(kit: MeshKit, path: Path, top: (s: number) => number, detail: Detail) {
  kit.material = 'stoneDark';
  const piers = places(path, BALUSTERS, TURN, 3, top);
  for (let i = 0; i < piers.length; i++) {
    const p = piers[i];
    kit.box(p.x, p.z, p.y - 0.1, p.y + BALUSTRADE + 0.02, 0.2, 0.2);
    const q = piers[i + 1]; if (!q) break;
    const side = v3(q.z - p.z, 0, p.x - q.x);
    kit.beam(over(p, 0.06), over(q, 0.06), 0.3, 0.2, UP);
    kit.beam(over(p, BALUSTRADE - 0.08), over(q, BALUSTRADE - 0.08), 0.34, 0.16, UP);
    const n = detail ? 4 : 10;
    for (let k = 1; k < n; k++) { const m = p.clone().lerp(q, k / n); kit.beam(over(m, 0.14), over(m, BALUSTRADE - 0.14), detail ? 0.2 : 0.13, 0.13, side); }
  }
}

/** Posts every 0.72 m under a flat bar, a second bar at knee height with a short stub between every two posts. */
function iron(kit: MeshKit, path: Path, top: (s: number) => number, detail: Detail) {
  kit.material = 'red';
  const posts = places(path, TURN + 0.5, EDGE[EDGE.length - 1][0], detail ? 2.9 : 0.72, top), KNEE = 0.36;
  for (let i = 0; i < posts.length; i++) {
    const p = posts[i], q = posts[i + 1] ?? posts[i - 1], side = v3(q.z - p.z, 0, p.x - q.x), heavy = i % 5 === 0, w = detail ? 0.07 : heavy ? 0.09 : 0.04;
    kit.beam(over(p, -0.05), over(p, RAIL), w, w, side);
    if (!posts[i + 1]) break;
    kit.beam(over(p, RAIL), over(q, RAIL), 0.09, 0.05, UP);
    if (detail) continue;
    kit.beam(over(p, KNEE), over(q, KNEE), 0.04, 0.04, UP);
    const m = p.clone().lerp(q, 0.5); kit.beam(over(m, -0.05), over(m, KNEE), 0.035, 0.035, side);
  }
}
