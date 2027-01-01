import { v3, type MeshKit, type V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../build.ts';
import type { Ground } from '../city.ts';
import type { GroundCut } from '../groundCut.ts';

// Largo da Sé Velha today, the corner by nos 16-24: a stone terrace as long as the white front, five broad steps down to the square, a landing at the door of no 21 with two steps to the square
// and a stair down to the pavement of nos 16-20, which lies lower than the square behind a kerb and a pale sloping railing; a planter at the end of the broad steps.
// Places and heights are measured on the panorama of Street View of June 2026 (looked at only) from where it was taken, good to some 0.3 m; the stair to the pavement is half hidden there, the number of its steps is a guess.
// Since when all this is there is not known: 2026 only. Dossier: sites/coimbra-timeline/dossiers/today/largo-da-se-velha/README.md, ticket 1270.
type P = readonly [number, number];
/** the corner of the two walls; along the white front; out of it */
const A: P = [-83.3, 14.8], T: P = [-0.0933, 0.9956], N: P = [-0.9956, -0.0933];
const LONG = 9.64, TOP = 66.92, RISE = 0.17, TREAD = 0.33, DEEP = 2.95, LANDING = TOP - 4 * RISE;
const clamp = (v: number) => Math.min(1, Math.max(0, v)), line = (at: readonly P[], x: number) => { let i = 1; while (i < at.length - 1 && x > at[i][0]) i++; const [[a, p], [b, q]] = [at[i - 1], at[i]]; return p + (q - p) * clamp((x - a) / (b - a)); };
/** The square and the pavement by the laser survey and the panorama, metres over the sea: both change along x only. */
const SQUARE: readonly P[] = [[-162, 58.2], [-156, 58.6], [-150, 58.95], [-144, 59.25], [-138, 59.75], [-132, 60.45], [-126, 61.2], [-120, 61.9], [-114, 62.6], [-108, 63.3], [-104, 63.8], [-100, 64.31], [-96.6, 64.92], [-93, 65.4], [-90, 65.78], [-87.7, 66.03], [-84, 66.12]];
const PAVEMENT: readonly P[] = [[-101, 64.2], [-92.5, 64.65], [-90, 64.72]];
/** the foot of the walls of nos 16-20 and of no 21 */
const WALL: readonly P[] = [[-115.7, 8.4], [-90.2, 13.5], [-83.3, 14.8]], KERB = 15.4, WEST = -104, EAST = -90.2;
export const terraceAt = (s: number, o: number): P => [A[0] + T[0] * s + N[0] * o, A[1] + T[1] * s + N[1] * o];

// The land is drawn in triangles of 14.6 m and stands here up to 2 m over the survey: it is left out, and the square lies on the survey, from nos 4-8 to the corner and in the mouth of Rua do Cabido.
// (The edges of a cut run through the houses where that is simpler: nobody sees the ground inside them.)
const SINCE = 1960;
export const velhaCuts: readonly GroundCut[] = [
  { from: SINCE, to: 9999, above: 62, ring: [[WEST, 10.6], [-83, 14.75], [-83.9, 23.9], [WEST, 23.9]] },
  { from: SINCE, to: 9999, above: 57, ring: [[-152.4, 6.4], [-142.6, -0.4], [-124.2, 10.5], [-124.2, 17]] },
  { from: SINCE, to: 9999, above: 57, ring: [[-152.4, 6.4], [-124.2, 15], [-124.2, 23.9], [-143.5, 23.9]] },
  { from: SINCE, to: 9999, above: 57, ring: [[-124.3, 8.2], [WEST + 0.1, 8.2], [WEST + 0.1, 23.9], [-124.3, 23.9]] },
  { from: SINCE, to: 9999, above: 57, ring: [[-125, 11], [-114.9, -0.8], [-111.5, 0.3], [-115, 9.5]] },
];
/** The footway before nos 9-14, along their walls from the corner of no 8: how far along, its height over the sea. Three doors stood down to it, the kerb before it was half a metre high (photograph of the
 *  1970s, commons-99: its camera was worked out from the front, good to some 0.3 m). Since then (after January 2022) the
 *  square has been laid out anew. Today, by the laser survey of 2024: a narrow footway on a retaining wall before nos 9-11, a stair climbing along it, a wide landing before no 12, and a level terrace before nos 13-14,
 *  with a railing on all of it (panorama of June 2026). The footway itself gave the laser no ground: its height is that of the thresholds. */
const FRONT: readonly P[] = [[-142.6, -0.2], [-133, 5.3], [-124.4, 10.7]], FOOT: readonly P[] = [[0, 60.2], [2.4, 60.4], [6, 60.6], [11.06, 60.88], [21.2, 61.2]], DEEP_FOOT = 1.7;
const DECK = 61, TERRACE = 61.35, STAIR: P = [5.4, 8.2], DECK_END = 11.6, STRIP = 1.2, STAIR_DEEP = 3.5;
/** the edge of that landing and terrace */
const EDGE: readonly P[] = [[-137.27, 6.99], [-136.7, 7.2], [-128.1, 10.4]];
/** The terrace before nos 16-17 today, level while the square climbs to it from the west (laser survey of 2024: 63.1 to 63.44 m at its western end); from where its deck runs to where it meets the square. */
const UPPER = 63.42, UPPER_WEST = -115, UPPER_EAST = -106.9;
/** the street before those walls in 2024, 3.5 m out of them */
const STREET: readonly P[] = [[0, 59.15], [6, 59.35], [7.5, 59.5], [12, 60.1], [16, 60.5], [21, 61.08]];
/** along those walls and out of them */
function onFront([x, z]: P): P {
  let best: P = [0, 99], from = 0;
  for (let i = 0; i < 2; i++) {
    const [a, b] = [FRONT[i], FRONT[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], u = (x - a[0]) * t[0] + (z - a[1]) * t[1], o = (z - a[1]) * t[0] - (x - a[0]) * t[1];
    if (i ? u >= 0 : u < l) best = [from + u, o];
    from += l;
  }
  return best;
}
/** The square without its footway: by the survey along x, climbing into the lane and up to the kerb of nos 9-14; before nos 16-21 it falls to the wall (people on the photograph commons-98 stand lower there than the square). */
export function velhaLevel(x: number, z: number, year: number) {
  let y = line(SQUARE, x);
  // up the lane its own slope, level across; further up the land of the build stands 0.8 m over the survey, and so do the houses there: the lane comes up to it where the cut ends
  if (x > -124.4 && x < -109 && z < 10) y += (61.95 + 0.19 * ((x + 120) * 0.585 - (z - 9.5) * 0.81) + 0.95 * clamp((8 - z) / 8.3) - y) * clamp((10.6 - z) / 2);
  if (x < -123) { const [s, o] = onFront([x, z]); if (year >= 2026) y += (Math.min(y, line(STREET, s)) - y) * clamp((8 - o) / 4) * clamp((s + 1) / 1.5) * clamp((-123 - x) / 3) * clamp(o + 1); else if (s > 0.6) y += Math.max(0, line(FOOT, s) - (s < 11 ? 0.45 : 0.45 - (s - 11) * 0.035) - y) * clamp((5 - o) / (5 - DEEP_FOOT)) * clamp((s - 0.6) / 1.5); }
  if (year < 2026 && x > -110) y -= 0.62 * clamp((x + 110) / 9) * clamp((3.2 - (z - line(WALL, x))) / 2.2) * clamp((-86 - x) / 3);
  return y;
}
/** The ground at the foot of nos 16-20: today the terrace of nos 16-17, then the lower pavement. */
export const velhaFoot = (x: number, z: number, year: number) => { const y = velhaLevel(x, z, year), k = year < 2026 ? 0 : clamp((x - WEST) / 4); if (year >= 2026 && x < UPPER_EAST) return Math.max(y, UPPER); return Math.min(y, y * (1 - k) + line(PAVEMENT, x) * k); };
/** The height of the footway or the terrace `s` metres from the corner of no 8. */
export const footwayAt = (s: number, year = 1960) => year < 2026 || s < STAIR[1] ? line(FOOT, s) : s < DECK_END ? DECK : TERRACE;
/** A block on the ground: its plan, the height of its top. */
function prism(kit: MeshKit, bed: Ground, plan: readonly P[], top: number, low = Math.min(...plan.map(([x, z]) => bed(x, z))) - 0.5) {
  const put = ([x, z]: P, y: number) => v3(x, y, z), mid: P = [0, 1].map((k) => plan.reduce((n, p) => n + p[k], 0) / plan.length) as unknown as P;
  for (let i = 1; i + 1 < plan.length; i++) kit.tri(put(plan[0], top), put(plan[i], top), put(plan[i + 1], top), v3(0, 1, 0));
  plan.forEach((p, i) => {
    const q = plan[(i + 1) % plan.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = (q[1] - p[1]) / l, nz = (p[0] - q[0]) / l, side = Math.sign(nx * ((p[0] + q[0]) / 2 - mid[0]) + nz * ((p[1] + q[1]) / 2 - mid[1])) || 1;
    kit.quad(put(p, low), put(q, low), put(q, top), put(p, top), v3(nx * side, 0, nz * side));
  });
}
/** A railing from one point to another: posts, two rails and upright bars, all following the slope. */
function railing(kit: MeshKit, detail: Detail, from: V3, to: V3, bars: number, high = 0.96) {
  const d = Math.hypot(to.x - from.x, to.z - from.z), across = v3(-(to.z - from.z) / d, 0, (to.x - from.x) / d), on = (k: number, h: number) => v3(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k + h, from.z + (to.z - from.z) * k);
  for (const h of [0.12, high]) kit.beam(on(0, h), on(1, h), h > 0.5 ? 0.07 : 0.04, 0.04, across);
  for (const k of [0, 0.5, 1]) kit.beam(on(k, -0.05), on(k, high), 0.05, 0.05, across);
  if (!detail) for (let i = 1; i < bars; i++) if (i * 2 !== bars) kit.beam(on(i / bars, 0.12), on(i / bars, high), 0.02, 0.02, across);
}
export function velhaFootway(kit: MeshKit, bed: Ground, paving: string, year: number, detail: Detail = 0) {
  const now = year >= 2026, cuts = [0.25, 2.4, 6, 11.06, 16, 21.1], at = (s: number, o: number): P => {
    const l = 11.06, [a, b] = s <= l ? [FRONT[0], FRONT[1]] : [FRONT[1], FRONT[2]], m = Math.hypot(b[0] - a[0], b[1] - a[1]), u = s <= l ? s : s - l, t = [(b[0] - a[0]) / m, (b[1] - a[1]) / m];
    return [a[0] + t[0] * u - t[1] * o, a[1] + t[1] * u + t[0] * o];
  };
  const put = ([x, z]: P, y: number) => v3(x, y, z); if (now) { today(); return; }
  const step = (s: number) => footwayAt(s) - (s < 2.4 ? 0.05 : 0);
  for (let i = 1; i < cuts.length; i++) {
    const [s, t] = [cuts[i - 1], cuts[i]], [p, q] = [at(s, 0), at(t, 0)], [a, b] = [at(s, DEEP_FOOT), at(t, DEEP_FOOT)], [c, d] = [at(s, DEEP_FOOT - 0.25), at(t, DEEP_FOOT - 0.25)], [ya, yb] = [step(s), footwayAt(t)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = v3(-(b[1] - a[1]) / l, 0, (b[0] - a[0]) / l);
    kit.material = paving; kit.quad(put(p, ya), put(q, yb), put(d, yb), put(c, ya), v3(0, 1, 0));
    kit.material = 'stoneOld'; kit.quad(put(c, ya), put(d, yb), put(b, yb), put(a, ya), v3(0, 1, 0)); kit.quad(put(a, bed(...a) - 0.6), put(b, bed(...b) - 0.6), put(b, yb), put(a, ya), n);
  }
  kit.material = 'stoneOld';
  for (const [s, k] of [[cuts[0], -1], [cuts[cuts.length - 1], 1]] as const) { const p = at(s, 0), a = at(s, DEEP_FOOT), y = footwayAt(s), l = DEEP_FOOT; kit.quad(put(p, y - 1.4), put(a, y - 1.4), put(a, y), put(p, y), v3((a[1] - p[1]) / l * k, 0, -(a[0] - p[0]) / l * k)); }
  if (!now) return;
  function today() {
  const block = (s0: number, s1: number, o0: number, o1: number, top: number) => {
    const plan = [at(s0, o0), at(s1, o0), at(s1, o1), at(s0, o1)], low = Math.min(...plan.map((p) => bed(...p))) - 0.6;
    kit.quad(put(plan[0], top), put(plan[1], top), put(plan[2], top), put(plan[3], top), v3(0, 1, 0));
    for (const [i, j] of [[1, 2], [2, 3], [3, 0]]) { const [p, q] = [plan[i], plan[j]], m = Math.hypot(q[0] - p[0], q[1] - p[1]), mid: P = [(plan[0][0] + plan[2][0]) / 2, (plan[0][1] + plan[2][1]) / 2], nx = (q[1] - p[1]) / m, nz = (p[0] - q[0]) / m, side = Math.sign(nx * ((p[0] + q[0]) / 2 - mid[0]) + nz * ((p[1] + q[1]) / 2 - mid[1])) || 1; kit.quad(put(p, low), put(q, low), put(q, top), put(p, top), v3(nx * side, 0, nz * side)); }
  };
  kit.material = 'stoneOld';
  // the footway on its wall; the landing of no 12 and the terrace of nos 13-14 behind one straight retaining wall (panorama of June 2026 from the west, good to 0.3 m)
  for (const [s, e] of [[0.25, 2.4], [2.4, 6], [6, STAIR[1]]] as const) block(s, e, 0, STRIP, line(FOOT, (s + e) / 2));
  const turn = at(DECK_END, 3.02), end = at(21.1, 1.75);
  prism(kit, bed, [at(STAIR[1], 0), FRONT[1], at(DECK_END, 0), turn, EDGE[1], EDGE[0]], DECK); prism(kit, bed, [at(DECK_END, 0), at(21.1, 0), end, EDGE[2], turn], TERRACE);
  const n = 9, foot = bed(...at(STAIR[0], STAIR_DEEP)) + 0.02, rise = (DECK - foot) / (n + 1), tread = (STAIR[1] - STAIR[0]) / n;
  for (let i = 1; i <= n; i++) block(STAIR[0] + (i - 1) * tread, STAIR[0] + i * tread, STRIP, STAIR_DEEP, foot + i * rise);
  // an iron railing of thin uprights up the stair and along the whole edge
  if (detail === 2) return;
  kit.material = 'iron';
  const inner = ([x, z]: P): P => [x + 0.05, z - 0.11], line3: readonly (readonly [P, number])[] = [[at(STAIR[0], STAIR_DEEP), foot], [EDGE[0], DECK], [EDGE[1], DECK], [turn, DECK], [turn, TERRACE], [EDGE[2], TERRACE], [end, TERRACE]];
  for (let i = 1; i < line3.length; i++) { const [[p, y], [q, t]] = [line3[i - 1], line3[i]], [u, v] = [inner(p), inner(q)], l = Math.hypot(u[0] - v[0], u[1] - v[1]); if (l > 0.1) railing(kit, detail, put(u, y), put(v, t), Math.round(l / 0.13), 0.93); }
  }
}
const bedsNow = new WeakMap<Ground, Ground>(), bedsThen = new WeakMap<Ground, Ground>();
export function velhaBed(ground: Ground, year: number, way: string): Ground {
  if (year < SINCE || way !== 'largo-da-se-velha' && way !== 'rua-do-cabido') return ground;
  const beds = year < 2026 ? bedsThen : bedsNow, known = beds.get(ground); if (known) return known;
  const bed: Ground = (x, z, use) => {
    if (use || x < -161 || x > -79 || z > 25 || z < -12) return ground(x, z, use);
    const share = clamp((x + 161) / 5) * clamp((25 - z) / 3) * (x > -124 ? clamp((z + 1.2) / 1.2) : clamp((z + 12) / 3));
    return ground(x, z) * (1 - share) + (velhaLevel(x, z, year) - 0.1) * share;
  };
  beds.set(ground, bed); return bed;
}
/** What of the square's outline is left when the corner has its own paving. */
export const velhaRing = (ring: readonly P[], year = 2026): P[] => ring.flatMap((p) => p[0] === -155 && p[1] === 14 ? [p, [-155.5, 9.1]] as P[]
  : p[0] === -142 && p[1] === 1 ? [[-142.6, -0.1], [-133, 5.4]] as P[] : p[0] === -124 && p[1] === 11 ? [[-124.4, 10.8], [-114.7, -0.6], [-111.7, 0.3]] as P[] : p[0] === -114 && p[1] === 10 ? [[-115.75, 8.45]] as P[]
  : year < 2026 ? p[0] === -84 && p[1] === 17 ? [[-90.2, 13.55], [-83.3, 14.85]] as P[] : [p]
  : p[0] === -84 && p[1] === 17
  ? [[WEST, 10.8], [WEST, KERB], [-88.8, KERB], terraceAt(2, DEEP + 4 * TREAD), terraceAt(LONG, DEEP + 4 * TREAD)] as P[] : p[0] === -83 && p[1] === 25 ? [terraceAt(LONG, 4.9)] : [p]);

/** `paving`: what the square is laid with. */
export function velhaTerrace(kit: MeshKit, bed: Ground, detail: Detail, paving: string) {
  const UP = v3(0, 1, 0), put = ([x, z]: P, y: number) => v3(x, y, z);
  const block = (plan: readonly P[], top: number, low?: number) => prism(kit, bed, plan, top, low);
  const box = (s0: number, s1: number, o0: number, o1: number, top: number, low?: number) => block([terraceAt(s0, o0), terraceAt(s1, o0), terraceAt(s1, o1), terraceAt(s0, o1)], top, low);
  kit.material = 'stone';
  // the terrace and its broad steps; beside the planter they stand further in, up to the cream wall
  box(1.2, LONG, 0, DEEP, TOP); box(-0.35, 1.2, 0, 1.9, TOP);
  for (let i = 1; i < 5; i++) { box(1.9, LONG, DEEP + (i - 1) * TREAD, DEEP + i * TREAD, TOP - i * RISE); if (i < 4) box(-0.45, 1.2, 1.9 + (i - 1) * 0.3, 1.9 + i * 0.3, TOP - i * RISE); }
  // the terrace before nos 16-17: six broad steps up from the lane, a low wall to the square that ends in a kerb, a white box with a plant by the steps
  block([[UPPER_WEST, line(WALL, UPPER_WEST)], [UPPER_EAST, line(WALL, UPPER_EAST)], [UPPER_EAST, 13.9], [UPPER_WEST, 13.8]], UPPER);
  { const low = bed(-117.5, 11.3), n = 6; for (let i = 1; i < n; i++) block([[-118 + 0.5 * i, 9], [UPPER_WEST, 9], [UPPER_WEST, 13.3], [-118 + 0.5 * i, 13.3]], low + (UPPER - low) * i / n); }
  block([[UPPER_WEST, 13.8], [-107.7, 13.9], [-107.7, 14.2], [UPPER_WEST, 14.1]], UPPER + 0.45); block([[-107.7, 13.9], [-105, 13.95], [-105, 14.2], [-107.7, 14.2]], bed(-105, 14) + 0.12);
  kit.material = 'white'; block([[-117, 13.35], [-115.5, 13.35], [-115.5, 14.05], [-117, 14.05]], 62.95);
  if (detail < 2) { kit.material = 'hedge'; block([[-116.85, 13.48], [-115.65, 13.48], [-115.65, 13.92], [-116.85, 13.92]], 63.4, 62.9); }
  kit.material = 'stone';
  // the landing of no 21 and its two steps to the square
  const front: P[] = [[-88.5, 15], [-87.35, 15.75]], out = (d: number): P[] => [[-88.5 - 0.55 * d, 15 + 0.84 * d], [-87.35 - 0.3 * d, 15.75 + 1.2 * d]];
  block([terraceAt(-0.5, 2.8), terraceAt(1.9, 2.8), terraceAt(1.9, DEEP + 4 * TREAD - 0.33), front[1], front[0], [-88.5, 13.82]], LANDING);
  for (const i of [1, 2]) block([...out((i - 1) * 0.36), ...out(i * 0.36).reverse()], LANDING - i * 0.13);
  // the stair down to the pavement
  const STEPS = 7, foot = line(PAVEMENT, EAST), up = (LANDING - foot) / (STEPS + 1), deep = (-88.5 - EAST) / STEPS;
  for (let i = 1; i <= STEPS; i++) { const x = -88.5 - i * deep; block([[x, line(WALL, x)], [x + deep, line(WALL, x + deep)], [x + deep, 15], [x, 15]], LANDING - i * up, foot - 0.4); }
  // the cream wall goes down beside the stair to the pavement, lower than the house was drawn
  kit.material = 'limeButter'; { const at = (x: number, y: number) => v3(x - 0.003, y, line(WALL, x) + 0.016); kit.quad(at(EAST, foot - 0.4), at(-88.4, foot - 0.4), at(-88.4, LANDING + 0.1), at(EAST, LANDING + 0.1), v3(-0.185, 0, 0.983)); }
  // the lower pavement, and the kerb that holds the square
  const low = (x: number, z: number) => { const k = clamp((x - WEST) / 4), y = bed(x, z); return Math.min(y, y * (1 - k) + line(PAVEMENT, x) * k); }, cells = detail === 2 ? 4 : 14, wide = (EAST - WEST) / cells;
  kit.material = paving;
  for (let i = 0; i < cells; i++) {
    const [a, b] = [WEST + i * wide, WEST + (i + 1) * wide], [za, zb] = [line(WALL, a), line(WALL, b)];
    for (let j = 0; j < 2; j++) {
      const at = (x: number, z0: number, k: number) => { const z = z0 + (KERB - z0) * k / 2; return v3(x, low(x, z), z); };
      kit.quad(at(a, za, j), at(a, za, j + 1), at(b, zb, j + 1), at(b, zb, j), UP);
    }
  }
  // between the landing, the kerb and the foot of the broad steps
  const gap: P[] = [[EAST, 15], [-88.5, 15], [-87.35, 15.75], terraceAt(2, DEEP + 4 * TREAD), [-88.8, KERB], [EAST, KERB]];
  for (const t of [[0, 1, 4], [0, 4, 5], [1, 2, 4], [2, 3, 4]]) { const [p, q, r] = t.map((k) => put(gap[k], bed(...gap[k]))); kit.tri(p, q, r, UP); }
  kit.material = 'stone';
  for (let i = 0; i < cells; i++) {
    const [a, b] = [WEST + i * wide, WEST + (i + 1) * wide];
    const top = (x: number) => bed(x, KERB) + 0.02 + 0.04 * clamp((x + 101) / 3), [ta, tb] = [top(a), top(b)], n = v3(0, 0, -1);
    kit.quad(v3(a, low(a, KERB) - 0.5, KERB - 0.1), v3(b, low(b, KERB) - 0.5, KERB - 0.1), v3(b, tb, KERB - 0.1), v3(a, ta, KERB - 0.1), n);
    kit.quad(v3(a, ta, KERB - 0.1), v3(b, tb, KERB - 0.1), v3(b, tb, KERB + 0.12), v3(a, ta, KERB + 0.12), UP);
    kit.quad(v3(a, ta - 0.6, KERB + 0.12), v3(b, tb - 0.6, KERB + 0.12), v3(b, tb, KERB + 0.12), v3(a, ta, KERB + 0.12), v3(0, 0, 1));
  }
  block([[EAST, KERB - 0.1], [-88.8, KERB - 0.1], [-88.8, KERB + 0.12], [EAST, KERB + 0.12]], bed(-89.5, KERB) + 0.06);
  block([[EAST, 15], [-88.5, 15], [-88.5, KERB - 0.1], [EAST, KERB - 0.1]], bed(-89.5, KERB) + 0.02, foot - 0.4);
  if (detail === 2) return;
  kit.material = 'limeSand'; box(1.22, 1.84, 2.2, DEEP + 4 * TREAD - 0.35, LANDING + 0.95);
  // the railing along the kerb and the rail of the stair: posts, two rails and upright bars, all following the slope
  kit.material = 'white';
  const stand = (x: number) => v3(x, bed(x, KERB) + 0.06, KERB);
  for (const [a, b] of [[-95.2, -93.1], [-93.1, -91], [-91, -88.9]]) railing(kit, detail, stand(a), stand(b), 14);
  railing(kit, detail, v3(EAST, foot, 14.94), v3(-88.5, LANDING, 14.94), 10);
}
