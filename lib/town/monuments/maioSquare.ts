import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder, Detail } from '../build.ts';
import type { Ground, Monument, P } from '../city.ts';
import { bedOf, drape } from '../draped.ts';
import { liftOf } from '../paving.ts';
import { facade, v3, type MeshKit } from './modernParts.ts';

// Praça 8 de Maio while it was parted in two: the upper half with the trams before the town hall and the church, the lower half before the houses, between them a
// bent wall with an iron rail, a kiosk at its end and a flight of steps. The line of the wall, the kiosk, the steps and the island are off the town plan of 1934
// (alta-423), which lies here some 2 m too far north-west: moved by what the photograph of the flood of 1946 (coimbra-216) gives once its camera is worked out from
// the town hall. The rail is portugal-858 (1943), the kiosk delcampe-303378417 (1903), the lamps coimbra-216 and portugal-278 (1940), the island coimbra-222.
// Dossier: sites/coimbra-timeline/dossiers/era-details.md. All of it is in the town's metres; the entry's frame is turned so that its axes are the town's.

/** From when to when the square was parted. The first year is a guess between Alvão's plate with the café of 1923 (portugal-684) and the plan of 1934; it was made one again in the nineties. */
export const PARTED = [1924, 1992] as const;
const parted = (year: number) => year >= PARTED[0] && year <= PARTED[1];
const UP = v3(0, 1, 0), TAU = Math.PI * 2;
/** The rail, from the north to the kiosk. */
export const WALL: P[] = [[-294.7, -216.2], [-296.7, -211.6], [-297.6, -206.8], [-297.8, -202], [-297.2, -197.6], [-296.1, -194.3], [-295.1, -191.5], [-294.1, -188.95]];
export const KIOSK: P = [-293.9, -187.6], DRUM = 1.35, FOOT = 1.6;
/** The steps: west foot, east head, north and south side (the south one in the wall of the corner house). */
const STEPS = { foot: -296.6, head: -293.2, north: -185.9, south: -177.7, n: 8 };
export const ISLAND: P[] = [[-292.35, -215], [-293.15, -212.6], [-294.15, -208.2], [-294.45, -203.9], [-294.15, -200], [-293.35, -196.5], [-292.25, -193.1], [-291.2, -190.5], [-290.7, -190.1], [-290.6, -191.5], [-290.95, -196], [-291.65, -207], [-292.15, -214.3]];
/** Pavements: the kerb, and behind it the ground up to (and a little into) the houses. */
const HALL: P[] = [[-287.4, -257], [-287.2, -250], [-286.2, -240], [-285, -230.5], [-283.6, -222.5], [-281.9, -216], [-280.6, -212.5], [-278.9, -210.8]], HALL_BACK: P[] = [[-277, -211.4], [-277.6, -221.7], [-278.8, -226.6], [-280.7, -227], [-282.2, -238], [-281.9, -243], [-284, -257]];
/** Before the town hall the pavement went round the corner and along its north side, 1.5 m wide at first, wider further up, where it meets that of Rua Olímpio Nicolau:
 * the kerb on both plans of 1960. Up to it the roadway is a piece of its own in data/streets.json. Here from the corner on, eastwards; behind it the wall. */
export const ROUND_HALL = [1950, 1980] as const;
export const HALL_NORTH: P[] = [[-287, -257.7], [-286.1, -258.8], [-284.6, -259.8], [-282.6, -260.5], [-279, -261.5], [-268, -263.7], [-255, -266.7], [-243.8, -270.5]];
const HALL_WALL: P[] = [[-284, -256.9], [-276, -258.3], [-266, -260.1], [-256, -262.2], [-249.5, -263.2], [-243.8, -268.2]];
const CORNER: P[] = [[-307.8, -218.9], [-301.4, -221.9], [-294.2, -225.5], [-292.9, -226.3], [-292.5, -227.7], [-293.1, -229.4], [-298.5, -238.8]], CORNER_BACK: P[] = [[-300, -238], [-294.6, -228], [-302.4, -224.1], [-308.7, -220.9]];
/** Single globes stand on the first and the third pillar of the wall and on the island, clusters of lanterns before the town hall. */
const LONE: P = [-291.5, -191.5], CLUSTERS: P[] = [[-281.3, -219.8], [-286.4, -248.1]];

const mix = (a: number, b: number, t: number) => a + (b - a) * t, ease = (t: number) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };
const inside = (x: number, z: number, ring: readonly P[]) => ring.reduce((is, [ax, az], i) => { const [bx, bz] = ring[(i + 1) % ring.length]; return (az > z) !== (bz > z) && x < ax + (z - az) / (bz - az) * (bx - ax) ? !is : is; }, false);
/** A soft line through the points, a step of about `step` metres. */
function soft(line: readonly P[], step: number): P[] {
  const out: P[] = [];
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b, c, d] = [line[Math.max(0, i - 1)], line[i], line[i + 1], line[Math.min(line.length - 1, i + 2)]], n = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let k = 0; k < n; k++) { const t = k / n; out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)) as unknown as P); }
  }
  return [...out, line[line.length - 1]];
}
const EDGE = soft(WALL, 1.2);
/** The square's outline of data/streets.json, cut in two along the wall; the lower half goes on to the fronts of the houses. */
const UPPER: P[] = [...EDGE, KIOSK, [KIOSK[0], STEPS.north], [STEPS.head, STEPS.north], [STEPS.head, -177.5], [-292.2, -177.6], [-291.7, -178.7], [-284.6, -179.3], [-283.6, -177], [-262, -180], [-258, -190], [-272, -194], [-278, -225], [-283, -258], [-318, -262], [-296, -228]];
const LOWER: P[] = [...EDGE, KIOSK, [KIOSK[0], STEPS.north], [STEPS.foot + 0.1, STEPS.north], [STEPS.foot + 0.1, -177], [-306.5, -176.5], [-309, -178.4], [-313, -205], [-313.5, -219], [-309, -221.8], [-296, -228]];

/** The upper half as the plan of 1934 writes it: 20.4 at the head of the wall, 20.8 before the kiosk, and up to the street in the south; past the wall it sinks away under the land. */
const plane = (z: number) => z < -216.3 ? 20.45 - (-216.3 - z) * 0.06 : z < -191.5 ? mix(20.45, 20.85, (z + 216.3) / 24.8) : mix(20.85, 21.15, Math.min(1, (z + 191.5) / 10));
/** The higher of two heights, without a crease where they cross. */
const over = (a: number, b: number) => (a + b) / 2 + Math.hypot((a - b) / 2, 0.05);
const high = (ground: Ground): Ground => (x, z) => over(ground(x, z), plane(z));
/** The lower half comes up to the other round the head of the wall. */
const low = (ground: Ground): Ground => (x, z) => { const g = ground(x, z); return g + (over(g, plane(z)) - g) * ease((-216.4 - z) / 3) * ease((x + 304) / 8); };
/** The land with the upper half on it. */
export const partedLand = (ground: Ground, year: number): Ground => parted(year) ? (x, z) => inside(x, z, UPPER) ? high(ground)(x, z) : ground(x, z) : ground;
/** The same for a building on the square, in its own frame. */
export function partedFrom(it: Monument, ground: Ground, year: number): Ground {
  if (!parted(year) || it.floor === undefined) return ground;
  const a = it.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), floor = it.floor;
  return (x, z) => { const tx = it.at[0] + oz * x + ox * z, tz = it.at[1] - ox * x + oz * z, h = ground(x, z); return inside(tx, tz, UPPER) ? over(h, plane(tz) - floor) : h; };
}
/** The two halves to be paved, each with the land under it. */
export const halvesOf = (id: string, ground: Ground, year: number) => id === 'praca-8-de-maio' && parted(year) ? [{ line: UPPER, ground: high(ground) }, { line: LOWER, ground: low(ground) }] : null;

const SQUARE = { id: 'praca-8-de-maio', kind: 'square', width: 0, line: [], from: 1770, trust: 'known', source: '' } as Parameters<typeof liftOf>[0];
type Y = (x: number, z: number) => number;

/** The kerb's inner line, `w` from the outer one. `side`: 1 when what it holds lies to the right of its way. */
export function within(line: readonly P[], w: number, side: number, closed: boolean): P[] {
  const n = line.length;
  return line.map((p, i) => {
    const a = closed || i ? line[(i + n - 1) % n] : p, b = closed || i + 1 < n ? line[(i + 1) % n] : p, off = (q: P, r: P) => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1; return [-(r[1] - q[1]) / l * side, (r[0] - q[0]) / l * side]; };
    const u = off(a, p), v = off(p, b), m = a === p ? v : b === p ? u : [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2], k = w / Math.max(0.5, m[0] ** 2 + m[1] ** 2);
    return [p[0] + m[0] * k, p[1] + m[1] * k];
  });
}
/** A pavement of light stones behind a kerb. */
export function pavement(kit: MeshKit, kerb: readonly P[], back: readonly P[], y: Y, side: number, detail: Detail, x0: number, z0: number, inside = detail === 2 ? 'concrete' : 'setts') {
  const closed = !back.length, h = [0.13, 0.16, 0.3][detail], top: Y = (x, z) => y(x, z) + h, inner = within(kerb, 0.24, side, closed), n = kerb.length, c = [4, 8, 20][detail];
  // where the kerb takes its height along a stretch: where the stones behind it are cut by the town's grid, or a gap opens between them over uneven ground
  const steps = (i: number) => {
    const [p, q, a, b] = [kerb[i], kerb[(i + 1) % n], inner[i], inner[(i + 1) % n]], m = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / [2, 4, 40][detail]));
    if (detail) return Array.from({ length: m + 1 }, (_, k) => k / m);
    const ts = [0, 1]; for (const [u, v, o] of [[a[0], b[0], x0], [a[1], b[1], z0]]) for (let g = Math.ceil((Math.min(u, v) + o) / c) * c - o; g < Math.max(u, v); g += c) ts.push((g - u) / (v - u));
    return ts.sort((t, r) => t - r).filter((t, k, all) => !k || t - all[k - 1] > 1e-6);
  };
  kit.material = inside; drape(kit, [...(detail ? kerb : inner), ...back], top, c, x0, z0);
  kit.material = 'kerb';
  for (let i = 0; i + (closed ? 0 : 1) < n; i++) {
    const [p, q, r, s] = [kerb[i], kerb[(i + 1) % n], inner[(i + 1) % n], inner[i]], ts = steps(i);
    for (let k = 1; k < ts.length; k++) {
      const on = (a: P, b: P, t: number): P => [mix(a[0], b[0], t), mix(a[1], b[1], t)], [a, b, c, d] = [on(p, q, ts[k - 1]), on(p, q, ts[k]), on(s, r, ts[k]), on(s, r, ts[k - 1])], v = ([x, z]: P, e = 0) => v3(x, top(x, z) + e, z);
      kit.quad(v(a, -h - 0.3), v(b, -h - 0.3), v(b), v(a), v3((q[1] - p[1]) * side, 0, -(q[0] - p[0]) * side));
      if (!detail) kit.quad(v(a), v(b), v(c), v(d), UP);
    }
  }
  // its two ends
  if (!closed) for (const [p, q] of [[kerb[n - 1], back[0]], [back[back.length - 1], kerb[0]]]) { const v = ([x, z]: P, e = 0) => v3(x, top(x, z) + e, z); kit.quad(v(p, -h - 0.3), v(q, -h - 0.3), v(q), v(p), v3((q[1] - p[1]) * side, 0, -(q[0] - p[0]) * side)); }
}

/** The post of a single globe, 3.3 m with the knob on it. */
function globe(kit: MeshKit, [x, z]: P, y: number, detail: Detail) {
  kit.material = 'concrete';
  turned(kit, x, z, detail ? [[0.11, y], [0.06, y + 0.8], [0.05, y + 2.66]] : [[0.17, y], [0.17, y + 0.1], [0.11, y + 0.18], [0.1, y + 0.7], [0.125, y + 0.74], [0.08, y + 0.82], [0.065, y + 1.9], [0.085, y + 1.94], [0.06, y + 2], [0.055, y + 2.58], [0.12, y + 2.68]], detail ? 4 : 8);
  kit.material = 'white';
  turned(kit, x, z, detail ? [[0.09, y + 2.67], [0.21, y + 2.9], [0.03, y + 3.2]] : [[0.1, y + 2.68], [0.17, y + 2.76], [0.21, y + 2.9], [0.2, y + 3.02], [0.13, y + 3.09], [0.14, y + 3.12], [0.06, y + 3.17], [0.045, y + 3.2], [0.055, y + 3.24], [0, y + 3.29]], detail ? 5 : 10);
}
/** The tall post before the town hall: three long lanterns on a crown of brackets. */
function cluster(kit: MeshKit, [x, z]: P, y: number, detail: Detail) {
  kit.material = 'concrete';
  turned(kit, x, z, detail ? [[0.13, y - 0.1], [0.06, y + 4.1]] : [[0.19, y - 0.1], [0.19, y + 0.5], [0.13, y + 0.62], [0.115, y + 1.1], [0.14, y + 1.15], [0.1, y + 1.22], [0.065, y + 3.8], [0.1, y + 3.86], [0.07, y + 3.95], [0.13, y + 4.12], [0.05, y + 4.3], [0, y + 4.42]], detail ? 4 : 8);
  for (let k = 0; k < 3; k++) {
    const a = k / 3 * TAU + 0.4, p: P = [x + 0.29 * Math.cos(a), z + 0.29 * Math.sin(a)];
    if (!detail) { kit.material = 'concrete'; turned(kit, x + 0.15 * Math.cos(a), z + 0.15 * Math.sin(a), [[0.04, y + 3.9], [0.055, y + 4.06], [0.03, y + 4.16]], 5); turned(kit, ...p, [[0.02, y + 3.96], [0.1, y + 4.1], [0.05, y + 4.18], [0.09, y + 4.25]], 6); }
    kit.material = 'white'; turned(kit, ...p, detail ? [[0.06, y + 4.2], [0.18, y + 4.62], [0, y + 4.95]] : [[0.08, y + 4.25], [0.14, y + 4.4], [0.18, y + 4.62], [0.17, y + 4.68], [0.09, y + 4.78], [0.025, y + 4.84], [0, y + 5]], detail ? 4 : 8);
  }
}

/** The wall that holds up the upper half, with a coping and an iron rail between five pillars of stone. */
function wall(kit: MeshKit, line: readonly P[], up: Y, down: Y, detail: Detail) {
  const at = [0]; for (let i = 1; i < line.length; i++) at.push(at[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const L = at.at(-1)!, spot = (s: number) => { const i = Math.max(1, at.findIndex((t) => t >= s - 1e-6)), [a, b] = [line[i - 1], line[i]], l = at[i] - at[i - 1], t = (s - at[i - 1]) / l; return { x: mix(a[0], b[0], t), z: mix(a[1], b[1], t), nx: (b[1] - a[1]) / l, nz: -(b[0] - a[0]) / l }; };
  // (n looks to the lower half)
  const k = spot(L / 2), out = down(k.x + k.nx * 3, k.z + k.nz * 3) < down(k.x - k.nx * 3, k.z - k.nz * 3) || k.nx < 0 ? 1 : -1, COPE = 0.14;
  const v = (s: number, y: number, d: number) => { const p = spot(s); return v3(p.x + p.nx * d * out, y, p.z + p.nz * d * out); }, top = (s: number) => { const p = spot(s); return up(p.x, p.z) + COPE; }, face = (s: number, sign: number) => { const p = spot(s); return v3(p.nx * out * sign, 0, p.nz * out * sign); };
  const foot = (s: number, d: number) => { const p = spot(s); return down(p.x + p.nx * d * out, p.z + p.nz * d * out) - 0.35; };
  const cuts = [...at.filter((_, i) => detail === 2 ? i % 6 === 0 && i + 6 < at.length : detail ? i % 2 === 0 && i + 2 < at.length : i + 1 < at.length), L];
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [a, b] = [cuts[i], cuts[i + 1]], m = (a + b) / 2, [ta, tb] = [top(a), top(b)], lean = (s: number) => 0.24 + 0.16 * Math.max(0, top(s) - foot(s, 0.5));
    kit.material = 'stoneOld'; kit.quad(v(a, foot(a, 0.5), lean(a)), v(b, foot(b, 0.5), lean(b)), v(b, tb - 0.14, 0.24), v(a, ta - 0.14, 0.24), face(m, 1));
    kit.material = 'stone'; kit.quad(v(a, ta, -0.18), v(b, tb, -0.18), v(b, tb, 0.3), v(a, ta, 0.3), UP); kit.quad(v(a, ta - 0.14, 0.3), v(b, tb - 0.14, 0.3), v(b, tb, 0.3), v(a, ta, 0.3), face(m, 1)); kit.quad(v(a, ta - COPE - 0.12, -0.18), v(b, tb - COPE - 0.12, -0.18), v(b, tb, -0.18), v(a, ta, -0.18), face(m, -1));
    if (!detail) kit.quad(v(a, ta - 0.14, 0.24), v(b, tb - 0.14, 0.24), v(b, tb - 0.14, 0.3), v(a, ta - 0.14, 0.3), v3(0, -1, 0));
  }
  // the head of the wall
  kit.material = 'stone'; { const p = spot(0), q = spot(0.4), end = v3(p.x - q.x, 0, p.z - q.z); kit.quad(v(0, foot(0, 0.5), -0.18), v(0, foot(0, 0.5), 0.3), v(0, top(0), 0.3), v(0, top(0), -0.18), end); }
  const posts = [0.3, 0.27, 0.53, 0.79].map((t, i) => i ? t * L : t), H = 0.96;
  for (const [i, s] of posts.entries()) {
    const p = spot(s), y = top(s), f = [0, 1, 2, 3].map((j) => { const a = Math.atan2(p.nz, p.nx) + j * Math.PI / 2, c = Math.cos(a), e = Math.sin(a); return { f: facade(kit, p.x + c * 0.23, p.z + e * 0.23, c, e), cap: facade(kit, p.x + c * 0.28, p.z + e * 0.28, c, e) }; });
    kit.material = 'stone'; for (const { f: g, cap } of f) { g.panel(-0.23, 0.23, y - 0.16, y + H - 0.12, 0); cap.panel(-0.28, 0.28, y + H - 0.12, y + H + 0.02, 0); }
    const ring = (r: number, h: number) => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([a, b]) => v3(p.x + p.nx * a - p.nz * b, h, p.z + p.nz * a + p.nx * b));
    kit.fan(ring(0.28, y + H + 0.02), UP); kit.fan(ring(0.28, y + H - 0.12), v3(0, -1, 0));
    if (i % 2 === 0 && detail < 2) globe(kit, [p.x, p.z], y + H + 0.02, detail);
  }
  if (detail === 2) return;
  kit.material = 'iron';
  const T = 0.012;
  /** A flat bar in the plane of the rail, from one place along it to another. */
  const bar = (s0: number, y0: number, s1: number, y1: number, w: number) => {
    const l = Math.hypot(s1 - s0, y1 - y0) || 1, ds = -(y1 - y0) / l * w / 2, dy = (s1 - s0) / l * w / 2, g = (s: number, y: number, d: number) => v(Math.min(L, Math.max(0, s)), top(s) + y, d), m = (s0 + s1) / 2;
    for (const e of [1, -1]) kit.quad(g(s0 - ds, y0 - dy, T * e), g(s1 - ds, y1 - dy, T * e), g(s1 + ds, y1 + dy, T * e), g(s0 + ds, y0 + dy, T * e), face(m, e));
  };
  const long = (s0: number, s1: number, y: number, w: number) => { const n = Math.max(1, Math.ceil((s1 - s0) / (detail ? 3 : 1.2))); for (let i = 0; i < n; i++) bar(mix(s0, s1, i / n), y, mix(s0, s1, (i + 1) / n), y, w); };
  const arc = (s: number, y: number, r: number, from: number, to: number, n: number, w: number) => { for (let i = 0; i < n; i++) { const [a, b] = [mix(from, to, i / n), mix(from, to, (i + 1) / n)]; bar(s + r * Math.cos(a), y + r * Math.sin(a), s + r * Math.cos(b), y + r * Math.sin(b), w); } };
  const ends = [...posts, L - 0.12], MID = 0.44, R = 0.21, SMALL = 0.52;
  for (let i = 0; i + 1 < ends.length; i++) {
    const a = ends[i] + (i || ends[i] ? 0.23 : 0), b = ends[i + 1] - (i + 1 < posts.length ? 0.23 : 0), n = Math.max(1, Math.round((b - a - SMALL) / 2.45)), wide = (b - a - SMALL) / n - SMALL;
    // the handrail stands out on both sides
    long(a, b, 0.93, 0.06); long(a, b, 0.8, 0.022); long(a, b, 0.07, 0.03);
    if (!detail) { const m = Math.ceil((b - a) / 1.2); for (let j = 0; j < m; j++) { const [p, q] = [mix(a, b, j / m), mix(a, b, (j + 1) / m)]; kit.quad(v(p, top(p) + 0.96, -0.035), v(q, top(q) + 0.96, -0.035), v(q, top(q) + 0.96, 0.035), v(p, top(p) + 0.96, 0.035), UP); } }
    for (let j = 0; j <= n; j++) {
      const s = a + j * (wide + SMALL), e = s + SMALL;
      for (const x of [s, e]) bar(x, 0, x, 0.93, 0.03);
      if (detail) { if (j < n) long(e, e + wide, MID, 0.03); continue; }
      const c = s + SMALL / 2; arc(c, MID, R, 0, TAU, 12, 0.026); bar(c, MID, c, 0.8, 0.02); bar(s, MID, e, MID, 0.02); bar(c - 0.05, MID + R * 0.6, c, MID + R * 0.15, 0.03); bar(c + 0.05, MID + R * 0.6, c, MID + R * 0.15, 0.03);
      if (j === n) continue;
      // a long loop with a ring in its middle and a spear to it from either side
      const [l, r, m] = [e, e + wide, e + wide / 2], h = 0.25;
      arc(l + h + 0.02, MID, h, Math.PI / 2, Math.PI * 1.5, 7, 0.026); arc(r - h - 0.02, MID, h, -Math.PI / 2, Math.PI / 2, 7, 0.026); long(l + h, r - h, MID + h, 0.026); long(l + h, r - h, MID - h, 0.026); arc(m, MID, R, 0, TAU, 12, 0.026);
      for (const k2 of [-1, 1]) { const tip = m + k2 * (R + 0.02); bar(k2 < 0 ? l : r, MID, tip, MID, 0.018); for (const q of [-1, 1]) bar(tip + k2 * 0.11, MID + q * 0.04, tip, MID, 0.024); bar(m + k2 * wide * 0.27, 0.07, m + k2 * wide * 0.27, 0.93, 0.024); }
    }
  }
}

/** The six-sided kiosk: a stone foot, panels between pilasters, a band of louvres, a cornice with a fringe and a crest, a roof of the shape of an onion with a ball and a lily. */
function kiosk(kit: MeshKit, [x, z]: P, y: number, low: number, detail: Detail) {
  const n = 6, T = 0, HALF = Math.PI / n, a0 = DRUM * Math.cos(HALF), half = DRUM * Math.sin(HALF), EAVE = 2.8, PROUD = 1.8;
  kit.material = 'stone'; turned(kit, x, z, [[FOOT, low], [FOOT, y + 0.1], [FOOT - 0.06, y + 0.16]], n, T);
  for (let k = 0; k < n; k++) {
    const a = T + (k + 0.5) * TAU / n, f = facade(kit, x + Math.cos(a) * a0, z + Math.sin(a) * a0, Math.cos(a), Math.sin(a)), g = facade(kit, x + Math.cos(a) * PROUD * Math.cos(HALF), z + Math.sin(a) * PROUD * Math.cos(HALF), Math.cos(a), Math.sin(a)), wide = PROUD * Math.sin(HALF);
    kit.material = 'doorGreen'; f.panel(-half, half, y + 0.1, y + EAVE, 0);
    if (detail === 2) continue;
    g.panel(-wide, wide, y + EAVE, y + EAVE + 0.2, 0);
    if (detail) continue;
    const u = half - 0.13;
    f.block(-half - 0.02, half + 0.02, y + 0.16, y + 0.3, 0, 0.05); f.block(-half, half, y + 0.74, y + 0.82, 0, 0.035);
    for (const s of [-1, 1]) f.block(Math.min(s * half, s * (half - 0.1)), Math.max(s * half, s * (half - 0.1)), y + 0.3, y + EAVE, 0, 0.045);
    // a diamond on the foot, two leaves over it in a frame with cut corners, then the louvres
    for (const s of [-1, 1]) { const c = s * u / 2; for (const [p, q] of [[[-0.2, 0], [0, 0.15]], [[0, 0.15], [0.2, 0]], [[0.2, 0], [0, -0.15]], [[0, -0.15], [-0.2, 0]]]) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), e = -(q[1] - p[1]) / l * 0.018, h = (q[0] - p[0]) / l * 0.018; kit.quad(f.at(c + p[0] - e, y + 0.52 + p[1] - h, 0.02), f.at(c + q[0] - e, y + 0.52 + q[1] - h, 0.02), f.at(c + q[0] + e, y + 0.52 + q[1] + h, 0.02), f.at(c + p[0] + e, y + 0.52 + p[1] + h, 0.02), v3(Math.cos(a), 0, Math.sin(a))); } }
    for (const s of [-1, 1]) { const [p, q] = [s * u, s * (u - 0.05)]; f.block(Math.min(p, q), Math.max(p, q), y + 0.9, y + 2, 0, 0.03); f.block(Math.min(s * 0.02, s * 0.06), Math.max(s * 0.02, s * 0.06), y + 0.9, y + 2, 0, 0.025); f.block(Math.min(s * 0.08, s * (u - 0.09)), Math.max(s * 0.08, s * (u - 0.09)), y + 0.96, y + 1.92, 0, 0.012); }
    f.block(-u, u, y + 0.86, y + 0.91, 0, 0.03); f.block(-u + 0.06, u - 0.06, y + 2, y + 2.05, 0, 0.03);
    kit.material = 'iron'; f.panel(-u, u, y + 2.24, y + 2.7, 0.004); kit.material = 'doorGreen'; for (let i = 0; i < 6; i++) f.block(-u, u, y + 2.26 + i * 0.075, y + 2.3 + i * 0.075, 0, 0.035);
    // the fringe under the cornice and the crest over it, seen from both sides
    const back = facade(kit, x + Math.cos(a) * PROUD * Math.cos(HALF), z + Math.sin(a) * PROUD * Math.cos(HALF), -Math.cos(a), -Math.sin(a)), N = 8;
    for (const [q, sign] of [[g, 1], [back, -1]] as const) for (let i = 0; i < N; i++) {
      const c = -wide + (i + 0.5) * 2 * wide / N, w = wide / N, o = v3(Math.cos(a) * sign, 0, Math.sin(a) * sign);
      kit.quad(q.at(c - w, y + EAVE, -0.004), q.at(c + w, y + EAVE, -0.004), q.at(c + w * 0.35, y + EAVE - 0.13, -0.004), q.at(c - w * 0.35, y + EAVE - 0.13, -0.004), o);
      kit.tri(q.at(c - w * 0.8, y + EAVE + 0.2, -0.004), q.at(c + w * 0.8, y + EAVE + 0.2, -0.004), q.at(c, y + EAVE + 0.2 + (i % 2 ? 0.09 : 0.14), -0.004), o);
    }
  }
  const at = (r: number, h: number) => Array.from({ length: n }, (_, k) => v3(x + r * Math.cos(T + k * TAU / n), h, z + r * Math.sin(T + k * TAU / n)));
  const roof: [number, number][] = [[1.5, 0], [1.47, 0.25], [1.27, 0.53], [0.97, 0.74], [0.67, 0.88], [0.41, 1.02], [0.21, 1.24], [0.1, 1.46], [0.06, 1.62]], base = y + EAVE + 0.2;
  kit.material = 'doorGreen'; turned(kit, x, z, (detail ? roof.filter((_, i) => i % 2 === 0) : roof).map(([r, h]) => [r, base + h]), n, T);
  if (detail === 2) return;
  kit.fan(at(PROUD, base), UP); kit.fan(at(PROUD, y + EAVE), v3(0, -1, 0));
  if (detail) { turned(kit, x, z, [[0.03, base + 1.6], [0.1, base + 1.75], [0.02, base + 2.2]], 4); return; }
  for (let k = 0; k < n; k++) {
    const a = T + k * TAU / n, c = Math.cos(a), s = Math.sin(a), r = 0.022, spotAt = (q: number, h: number, e: number) => v3(x + q * c - e * s, base + h, z + q * s + e * c);
    // the ribs, worn bright, and a taller piece of the crest on each corner
    kit.material = 'lead';
    for (let i = 0; i + 1 < roof.length; i++) { const [p, q] = [roof[i], roof[i + 1]], w = (d: number) => Math.min(r, d * 0.5); kit.quad(spotAt(p[0] + 0.018, p[1], -w(p[0])), spotAt(p[0] + 0.018, p[1], w(p[0])), spotAt(q[0] + 0.018, q[1] + 0.01, w(q[0])), spotAt(q[0] + 0.018, q[1] + 0.01, -w(q[0])), v3(c * (q[1] - p[1]), p[0] - q[0], s * (q[1] - p[1]))); }
    kit.material = 'doorGreen'; turned(kit, x + c * (PROUD - 0.03), z + s * (PROUD - 0.03), [[0.02, y + EAVE - 0.2], [0.045, y + EAVE - 0.1], [0.045, base], [0.06, base + 0.08], [0.03, base + 0.15], [0, base + 0.26]], 5);
  }
  turned(kit, x, z, [[0.06, base + 1.6], [0.1, base + 1.66], [0.04, base + 1.7], [0.1, base + 1.78], [0.11, base + 1.84], [0.07, base + 1.91], [0.022, base + 1.95], [0.015, base + 2.28]], 8);
  for (let k = 0; k < 4; k++) { // the leaves of the lily
    const a = k * Math.PI / 2 + 0.4, c = Math.cos(a), s = Math.sin(a), leaf = [[0.03, 1.95], [0.13, 2.04], [0.13, 2.13], [0.045, 2.23], [0.09, 2.32]], w = 0.018;
    for (let i = 0; i + 1 < leaf.length; i++) { const [p, q] = [leaf[i], leaf[i + 1]], o = v3(c * (q[1] - p[1]), p[0] - q[0], s * (q[1] - p[1])), u = ([r, h]: number[], e: number) => v3(x + r * c - e * s, base + h, z + r * s + e * c); for (const m of [1, -1]) kit.quad(u(p, -w), u(p, w), u(q, w), u(q, -w), o.clone().multiplyScalar(m)); }
  }
}

/** Eight steps between the halves, from the kiosk to the corner house. */
function steps(kit: MeshKit, up: Y, down: Y, x0: number, z0: number, detail: Detail) {
  const { foot, head, north, south, n } = STEPS, [a, b, c, d] = [foot - x0, head - x0, north - z0, south - z0], top = up(b + 0.5, (c + d) / 2) + 0.02, base = Math.min(down(a - 0.3, c + 1), down(a - 0.3, d - 1)), m = detail === 2 ? 2 : detail ? 4 : n, sunk = base - 0.4;
  kit.material = 'stone';
  for (let i = 0; i < m; i++) {
    const [p, q, y0, y1] = [mix(a, b, i / m), i + 1 < m ? mix(a, b, (i + 1) / m) : b + 0.35, i ? mix(base, top, i / m) : sunk, mix(base, top, (i + 1) / m)];
    kit.quad(v3(p, y0, c), v3(p, y0, d), v3(p, y1, d), v3(p, y1, c), v3(-1, 0, 0)); kit.quad(v3(p, y1, c), v3(p, y1, d), v3(q, y1, d), v3(q, y1, c), UP); kit.quad(v3(p, sunk, c), v3(q, sunk, c), v3(q, y1, c), v3(p, y1, c), v3(0, 0, -1));
  }
}

const gardenMaio: Builder = (kit, it, ground, detail, year = 1934) => {
  const [x0, z0] = it.at, floor = it.floor ?? 20.8, own = ([x, z]: P): P => [x - x0, z - z0], town: Ground = (x, z) => ground(x - x0, z - z0) + floor, c = [4, 8, 20][detail], lift = liftOf(SQUARE, detail);
  const paved = (f: Ground): Y => { const b = bedOf(f, lift, c); return (x, z) => b(x + x0, z + z0) - floor; }, up = paved(high(town)), down = paved(low(town));
  wall(kit, EDGE.map(own), up, down, detail);
  steps(kit, up, down, x0, z0, detail);
  const round = year >= ROUND_HALL[0] && year <= ROUND_HALL[1];
  const k = own(KIOSK); kiosk(kit, k, up(...k), down(k[0] - 2.2, k[1]) - 0.35, detail);
  pavement(kit, ISLAND.map(own), [], up, -1, detail, x0, z0); pavement(kit, (round ? [...[...HALL_NORTH].reverse(), ...HALL] : HALL).map(own), (round ? [...HALL_BACK.slice(0, -1), ...HALL_WALL] : HALL_BACK).map(own), up, -1, detail, x0, z0); pavement(kit, CORNER.map(own), CORNER_BACK.map(own), (x, z) => inside(x + x0, z + z0, UPPER) ? Math.max(up(x, z), down(x, z)) : down(x, z), -1, detail, x0, z0);
  if (detail === 2) return;
  const lone = own(LONE); globe(kit, lone, up(...lone) + 0.12, detail);
  for (const p of CLUSTERS.map(own)) cluster(kit, p, up(...p) + 0.13, detail);
};
export const MAIO_SQUARE_KINDS: Record<string, Builder> = { gardenMaio };
