import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from './build.ts';
import type { Ground, P } from './city.ts';
import { drape } from './draped.ts';

// Arcos do Jardim in 2026, ticket 1340: what lies on the cobbles between the round lawn of John Paul II and the aqueduct. The raised pavements about the piers
// and the crossings of pale stone are off the panorama YBaWzJ6Dvny0D6WjLyVqLg of September 2026, whose place, tilt and height were found by the sides and the feet
// of four piers (left over: 1.1 m at the worst), and where the sun falls off the State's air photograph of 2025; their backs off that photograph alone. The cobbles
// themselves are the square arcos-do-jardim of data/streets.json. sites/coimbra-timeline/dossiers/today/bairro-sousa-pinto/arcos-1340.md

/** The pavements, each between two lanes: about the first pier, about the next two, and by the arch of honour round the lawn. */
export const ISLETS: readonly (readonly P[])[] = [
  [[459, 274.5], [459.5, 272.4], [459.2, 269.7], [458.1, 268.8], [455.1, 269.3], [453, 270.3], [451.9, 272], [451.7, 276], [452.7, 284.4], [457.9, 284.6], [458.4, 278]],
  [[463.9, 273], [464.6, 270.6], [465.6, 269.6], [468, 269.8], [470.6, 271.1], [473.1, 272.5], [478.5, 274.9], [479.9, 276.2], [479.8, 280], [479, 283.2], [477.2, 286.6], [475.6, 290.2], [468, 287.5], [465.3, 285.3], [465.3, 280], [464, 276.5]],
  [[484.3, 279], [485.2, 277.9], [487.5, 278.9], [490.6, 281], [490.9, 303], [490.6, 300.6], [489.3, 298.2], [487, 296.6], [484, 296.3], [481, 297.3], [478.6, 299.3], [477, 302.3], [476, 308], [474.6, 308], [475.6, 303], [479.8, 292.2], [482.3, 288.3], [484, 284]],
];
/** The pavements along the edges of the square: under the trees before the walls in the north, before the old houses in the west, behind the parked cars in the east, and under the wall of the prison. */
export const EDGES: readonly (readonly P[])[] = [
  [[447, 208.5], [452, 212.5], [462, 217], [472, 221.5], [480, 224.5], [486.6, 222.6], [486.3, 218.2], [484.9, 220.5], [482.6, 220.5], [470.8, 216], [448.9, 207.3]],
  [[448, 250.5], [450, 247.5], [450.6, 240], [450.2, 233], [449, 226], [446.8, 219.8], [444, 224.6], [441.6, 231], [442.3, 237], [445.6, 237.6], [446.1, 243.3], [444.7, 248.2]],
  [[501.8, 229.5], [505.5, 234], [514, 238.3], [521.5, 243], [523.8, 240], [516, 235.1], [508.3, 231.2], [504.6, 227.2]],
  [[537.8, 247.4], [524, 262.5], [507, 280.5], [504.5, 287.5], [506.4, 288], [508.9, 281.6], [525.6, 264], [539.3, 248.8]],
];
/** The kerb about the lawn, and how broad the pavement inside it is, up to the grass of monuments/joaoPauloII.ts, m. */
const LAWN_KERB: readonly P[] = [
  [478.2, 237], [476.3, 237.1], [474, 237.6], [472.6, 238.1], [470.8, 239.3], [469.5, 240.7], [468.7, 242.1], [468.3, 243.6], [468.3, 245.6],
  [468.7, 247.7], [469.4, 249], [470.7, 251], [472.2, 252.5], [473.9, 253.9], [476, 255.2], [478.1, 256.2], [480.3, 256.9], [482.8, 257.4],
  [485, 257.6], [487.2, 257.5], [489.4, 257], [490.8, 256.5], [492.6, 255.3], [493.9, 253.8], [494.8, 252.5], [495.1, 251], [495.1, 249],
  [494.7, 247], [494, 245.6], [492.7, 243.7], [491, 241.9], [489.5, 240.7], [487.4, 239.4], [485.1, 238.3], [483.1, 237.7], [480.7, 237.2],
], LAWN_WALK = 1.25;
/** The square's ring with the lawn left out: a cut goes from the nearest corner to its kerb and back. */
export function arcosRing(ring: readonly P[]): P[] {
  const lawn = around(ring) === around(LAWN_KERB) ? [...LAWN_KERB].reverse() : LAWN_KERB, far = (i: number, j: number) => Math.hypot(ring[i][0] - lawn[j][0], ring[i][1] - lawn[j][1]);
  let [from, to] = [0, 0];
  ring.forEach((_, i) => lawn.forEach((_, j) => { if (far(i, j) < far(from, to)) [from, to] = [i, j]; }));
  return [...ring.slice(0, from + 1), ...lawn.slice(to), ...lawn.slice(0, to + 1), ...ring.slice(from)];
}
/** By the prison an islet with a tree: bare earth inside its pavement. */
const PLOT: readonly P[] = [[502.9, 249.6], [508.3, 250.4], [509.2, 252.6], [507.8, 257], [505, 258.6], [502.6, 258.6]];
/** The crossings: from kerb to kerb, and how broad. */
export const CROSSINGS: readonly { from: P; to: P; broad: number }[] = [
  { from: [447.7, 266.3], to: [453.2, 269.2], broad: 3 }, { from: [459.7, 271.2], to: [464.3, 271.3], broad: 2.8 },
  { from: [477.4, 287.6], to: [482.5, 289.4], broad: 5 }, { from: [488.2, 224.3], to: [501.4, 224.7], broad: 3.5 },
];
/** The cobbles' height off the laser survey of 2024, m over the sea, every 8 m from X, Z: nine tenths of the survey's metres lie within 11 cm of it,
 * but for four points in the west, which are up to 30 cm higher, as the roadway of Calçada Martim de Freitas comes in there (streetGrade.ts). */
const X = 438, Z = 206, PACE = 8, LEVELS = [
  [81.4, 81.56, 81.76, 81.56, 81.1, 81.2, 81.16, 80.65, 80.67, 81.03, 81.48, 81.49, 82.67, 84.01],
  [81.65, 81.87, 82.06, 81.95, 81.45, 81.49, 81.55, 81.22, 81.2, 81.36, 81.45, 81.54, 84, 84.02],
  [81.93, 82.18, 82.37, 82.36, 82.25, 82.13, 81.94, 81.77, 81.74, 82.01, 82.08, 83.97, 84, 84.04],
  [82.99, 82.96, 82.85, 82.91, 82.79, 82.61, 82.44, 82.37, 82.32, 82.46, 82.41, 83.52, 83.94, 84.17],
  [84.01, 83.74, 83.42, 83.36, 83.34, 83.44, 83.25, 83.03, 82.99, 83.06, 83.25, 83.79, 84.11, 84.45],
  [83.88, 83.98, 84, 83.97, 83.99, 83.94, 84.34, 83.8, 83.67, 83.75, 83.85, 84.01, 84.21, 84.51],
  [84.3, 84.33, 84.38, 84.5, 84.53, 84.49, 84.43, 84.33, 84.32, 84.49, 84.44, 84.35, 84.37, 84.38],
  [84.4, 84.42, 84.6, 84.86, 85.01, 85.03, 84.95, 84.87, 84.88, 84.97, 84.87, 84.6, 84.51, 84.27],
  [84.91, 84.89, 85.09, 85.37, 85.52, 85.51, 85.47, 85.46, 85.49, 85.37, 85.21, 84.97, 84.58, 84.38],
  [85.07, 84.97, 85.46, 85.7, 85.88, 85.88, 85.84, 85.96, 85.96, 85.75, 85.53, 85.19, 84.85, 84.58],
  [85.46, 85.36, 85.53, 85.81, 86.06, 86.04, 86.31, 86.49, 86.45, 86.23, 85.82, 85.4, 85.12, 84.85],
  [85.99, 85.75, 85.65, 85.85, 86.2, 86.14, 86.61, 86.95, 86.9, 86.81, 86.5, 85.79, 85.42, 85.14],
  [86.32, 86.01, 85.78, 85.93, 86.06, 86.12, 87.89, 87.6, 87.8, 86.61, 86.52, 86.52, 86.51, 85.43],
] as const;
export function arcosLevel(x: number, z: number): number | null {
  const a = (x - X) / PACE, b = (z - Z) / PACE, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, up = LEVELS[j], low = LEVELS[j + 1];
  return i < 0 || up?.[i + 1] === undefined || low?.[i + 1] === undefined ? null : (up[i] * (1 - u) + up[i + 1] * u) * (1 - v) + (low[i] * (1 - u) + low[i + 1] * u) * v;
}
/** The land the square and the lane about the lawn lie on: the relief's points are 7 m apart and go in waves of half a metre where the survey has an even slope. */
export const arcosLand = (ground: Ground): Ground => (x, z) => Math.max(ground(x, z), (arcosLevel(x, z) ?? -Infinity) - 0.05);
/** How high the pavements stand over the cobbles, and how broad their kerb stones are, m; a stripe is half a metre, and so is the gap. */
const RAISED = 0.12, KERB = 0.3, STRIPE = 0.5;

const around = (ring: readonly P[]) => Math.sign(ring.reduce((s, p, i) => { const q = ring[(i + 1) % ring.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0));
/** The same ring so far inside. */
function inner(ring: readonly P[], by: number): P[] {
  const turn = around(ring), n = ring.length;
  return ring.map((p, i) => {
    const a = ring[(i + n - 1) % n], b = ring[(i + 1) % n], l = Math.hypot(p[0] - a[0], p[1] - a[1]), m = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const u = [-(p[1] - a[1]) / l * turn, (p[0] - a[0]) / l * turn], v = [-(b[1] - p[1]) / m * turn, (b[0] - p[0]) / m * turn], k = by / Math.max(0.35, 1 + u[0] * v[0] + u[1] * v[1]);
    return [p[0] + (u[0] + v[0]) * k, p[1] + (u[1] + v[1]) * k];
  });
}

export function arcosPaving(kit: MeshKit, bed: Ground, detail: Detail) {
  const cell = [2, 4, 20][detail], raised: Ground = (x, z) => bed(x, z) + RAISED;
  for (const ring of [...ISLETS, ...EDGES, PLOT, LAWN_KERB]) {
    const turn = around(ring), within = inner(ring, KERB);
    // about the lawn only a strip: the grass is drawn with the statue
    const grass = ring === LAWN_KERB && inner(ring, LAWN_WALK);
    kit.material = 'marble';
    if (!grass) drape(kit, within, raised, cell);
    else for (let i = 0; i < ring.length; i++) { const j = (i + 1) % ring.length; drape(kit, [within[i], within[j], grass[j], grass[i]], raised, cell); }
    kit.material = 'stone';
    for (let i = 0; i < ring.length; i++) {
      const j = (i + 1) % ring.length, [p, q] = [ring[i], ring[j]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.ceil(l / cell)), out = v3((q[1] - p[1]) / l * turn, 0, -(q[0] - p[0]) / l * turn);
      drape(kit, [p, q, within[j], within[i]], raised, cell);
      for (let k = 0; k < n; k++) {
        const [a, b] = [k / n, (k + 1) / n].map((t) => { const x = p[0] + (q[0] - p[0]) * t, z = p[1] + (q[1] - p[1]) * t; return v3(x, raised(x, z), z); });
        kit.quad(v3(a.x, a.y - 0.4, a.z), v3(b.x, b.y - 0.4, b.z), b, a, out);
      }
    }
  }
  kit.material = 'earth'; drape(kit, inner(PLOT, 1.1), (x, z) => raised(x, z) + 0.02, cell);
  if (detail) return;
  kit.material = 'marble';
  for (const { from, to, broad } of CROSSINGS) {
    const l = Math.hypot(to[0] - from[0], to[1] - from[1]), [tx, tz] = [(to[0] - from[0]) / l, (to[1] - from[1]) / l], n = Math.floor((l + STRIPE) / (2 * STRIPE)), start = (l - (n * 2 - 1) * STRIPE) / 2;
    for (let i = 0; i < n; i++) {
      const at = (s: number, u: number): P => [from[0] + tx * s - tz * u, from[1] + tz * s + tx * u], s = start + i * 2 * STRIPE;
      drape(kit, [at(s, -broad / 2), at(s + STRIPE, -broad / 2), at(s + STRIPE, broad / 2), at(s, broad / 2)], (x, z) => bed(x, z) + 0.015, 2);
    }
  }
}
