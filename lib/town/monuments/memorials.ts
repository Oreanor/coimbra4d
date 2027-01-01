import { turned, type Profile } from '../../../src/world3d/landmarks/parts.ts';
import { v3, type MeshKit, type V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Builder, Detail } from '../build.ts';
import type { Ground } from '../city.ts';
import { mould } from './bronze.ts';
import { soldier } from './greatWarCast.ts';
import { inscription, plate, type Place } from './stoneRelief.ts';

// The monument to the fallen of the Great War, 1932, in metres from the paving and the axis of its pillar. Its parts were read through two cameras
// solved on the pillar, the plinth and the helmets: a photograph of 2023 square to the north-west and a street panorama of 2026 from the south-west.
// See sites/coimbra-timeline/dossiers/great-war.md.
/** From the front of the record to the axis of the pillar, and half the width of the bottom step. */
const up = v3(0, 1, 0), half = 2.9, STEP = 3.02;
type Spot = (x: number, y: number, r: number) => V3;
/** Half the width and the top of each part. */
export const GREAT_WAR = { shaft: 0.5, arm: [0.505, 1.908, 2.402], slab: [0.495, 1.5, 2.577], man: 0.97, shield: 0.735, tip: 8.98 } as const;
const G = GREAT_WAR;

/** The four faces: 0 looks down to the market and has the dedication, 1 to the south-west, 2 up the avenue, 3 to the north-east. x to the left of him who stands there. */
function face(side: number): Spot {
  const c = [1, 0, -1, 0][side], s = [0, 1, 0, -1][side];
  return (x, y, r) => v3(c * x + s * r, y, c * r - s * x - half);
}

/** A block against the pillar: half width, from r0 to r1, its upper outer edge cut off by `cut`. */
function stone(kit: MeshKit, p: Spot, w: number, r0: number, r1: number, y0: number, y1: number, cut = 0) {
  const line: [number, number][] = cut ? [[r1, y0], [r1, y1 - cut], [r1 - cut * 0.3, y1 - cut * 0.3], [r1 - cut, y1], [r0, y1]] : [[r1, y0], [r1, y1], [r0, y1]];
  for (let i = 1; i < line.length; i++) {
    const [[a, h], [b, k]] = [line[i - 1], line[i]], out = p(0, 0, k - h + 1e-4).sub(p(0, 0, 0)).addScaledVector(up, a - b);
    kit.quad(p(-w, h, a), p(w, h, a), p(w, k, b), p(-w, k, b), out);
  }
  for (const q of [-1, 1]) kit.fan([p(q * w, y0, r0), ...line.map(([r, h]) => p(q * w, h, r))], p(q, 0, 0).sub(p(0, 0, 0)));
}

/** A ring of eight corners, its four small sides as far out as `b` lets them: [half width, half of the straight side, height]. */
type Ring = [number, number, number];
function eight(kit: MeshKit, rings: Ring[]) {
  const at = ([a, b, y]: Ring) => [[b, a], [a, b], [a, -b], [b, -a], [-b, -a], [-a, -b], [-a, b], [-b, a]].map(([x, z]) => v3(x, y, z - half));
  for (let i = 1; i < rings.length; i++) {
    const low = at(rings[i - 1]), high = at(rings[i]);
    for (let k = 0; k < 8; k++) {
      const n = (k + 1) % 8, m = low[k].clone().add(low[n]).setY(0).multiplyScalar(0.5); m.z += half;
      const out = m.normalize().multiplyScalar(high[k].y - low[k].y); out.y = Math.max(0, rings[i - 1][0] - rings[i][0]);
      if (low[k].distanceTo(low[n]) < 1e-3) kit.tri(low[k], high[n], high[k]); else kit.quad(low[k], low[n], high[n], high[k], out);
    }
  }
  kit.fan(at(rings[rings.length - 1]), up);
}

const near = Object.entries(soldier).filter(([name]) => !['far', 'mass', 'muzzle', 'barrel', 'arms'].includes(name)).map(([, part]) => part);
const made: Record<string, ReturnType<typeof mould>> = {};
function cast(kit: MeshKit, name: string, code: string, at: (v: V3) => V3) {
  const { vertices, indices } = made[name] ??= mould(code);
  kit.smoothSurface(vertices.map(at), indices);
}

/** The same man on each side. The barrel of the south-eastern one is lost, it is not seen on the photographs of 2023 and 2026. */
function sentry(kit: MeshKit, p: Spot, detail: Detail, whole: boolean) {
  const at = (v: V3) => p(v.x, G.slab[2] + v.y, G.man + v.z);
  if (detail) { cast(kit, detail === 1 ? 'far' : 'mass', detail === 1 ? soldier.far : soldier.mass, at); if (whole) cast(kit, 'barrel', soldier.barrel, at); return; }
  near.forEach((code, i) => cast(kit, `near${i}`, code, at));
  if (whole) cast(kit, 'muzzle', soldier.muzzle, at);
}

const LINES = [['COIMBRA', 2.307, 0.0159, 0.0183], ['AOS SEUS MORTOS', 2.098, 0.0115, 0.0203], ['NA GRANDE', 1.886, 0.0122, 0.0193], ['GUERRA', 1.662, 0.0172, 0.0172], ['1914', 1.452, 0.0192, 0.0175], ['1918', 1.246, 0.0192, 0.0175]] as const;
function dedication(kit: MeshKit, at: Place) {
  kit.material = 'dark';
  for (const [line, top, sx, sy] of LINES) inscription(kit, at, line, top, 0.018, sx, sy, 0.0102);
  for (const [u, h] of [[-0.267, 2.037], [0.056, 2.037], [-0.149, 1.828]]) plate(kit, at, [[u - 0.011, h - 0.011], [u + 0.011, h - 0.011], [u + 0.011, h + 0.011], [u - 0.011, h + 0.011]], 0, 0.018);
}

/** The bronze wreath: laurel in three rows climbs from the knot below to the top on both sides, the sword stands in it point up. */
function wreath(kit: MeshKit, at: Place, detail: Detail) {
  const bend = (v: number) => Math.sign(v) * Math.abs(v) ** 0.78, N = detail ? 10 : 40, rows = 17, turn = (t: number): [number, number] => [0.335 * bend(Math.cos(t)), 1.69 + 0.545 * bend(Math.sin(t))];
  // even steps along the long ring, a quarter turn to begin at the knot
  const path: [number, number][] = [[...turn(-Math.PI / 2)]], run = [0];
  for (let i = 1; i <= 240; i++) { const q = turn(-Math.PI / 2 + i / 240 * Math.PI), o = path[i - 1]; path.push(q); run.push(run[i - 1] + Math.hypot(q[0] - o[0], q[1] - o[1])); }
  const ring = (part: number) => { const w = Math.max(0, Math.min(0.9999, part)) * run[240], k = Math.max(1, run.findIndex((v) => v > w)), e = (w - run[k - 1]) / (run[k] - run[k - 1]), a = path[k - 1], b = path[k]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { u: a[0] + (b[0] - a[0]) * e, h: a[1] + (b[1] - a[1]) * e, du: (b[0] - a[0]) / l, dh: (b[1] - a[1]) / l }; };
  kit.material = 'bronze';
  const core = [[-0.068, 0], [-0.055, 0.045], [0, 0.07], [0.055, 0.045], [0.068, 0]] as const, skin = (points: V3[], index: number[]) => kit.smoothSurface(points, Uint16Array.from(index));
  for (const side of [-1, 1]) {
    const flip = (index: number[]) => side > 0 ? index : index.map((_, k) => index[k - k % 3 + [0, 2, 1][k % 3]]), points: V3[] = [], index: number[] = [];
    for (let i = 0; i <= N; i++) { const g = ring(i / N); for (const [r, d] of core) points.push(at(side * (g.u + g.dh * r), g.h - g.du * r, d)); }
    for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) { const a = i * 5 + k; index.push(a, a + 1, a + 6, a, a + 6, a + 5); }
    skin(points, flip(index));
    if (detail) continue;
    for (let i = 0; i < rows; i++) for (const row of [-1, 1, 0]) {
      const g = ring((i + (row ? 0 : 0.5)) / rows), lean = row * 0.5 + (i % 3 - 1) * 0.06, c = Math.cos(lean), s = Math.sin(lean), low = row ? 0.045 : 0.064, long = row ? 0.125 : 0.135;
      const spot = (a: number, b: number, d: number) => { const x = a * c - b * s, y = row * 0.03 + a * s + b * c; return at(side * (g.u + g.du * x + g.dh * y), g.h + g.dh * x - g.du * y, d); };
      // root, two pairs of edges with the rib between them, tip
      const leaf = [spot(0, 0, low), spot(long * 0.3, -0.027, low), spot(long * 0.3, 0, low + 0.019), spot(long * 0.3, 0.027, low), spot(long * 0.66, -0.022, low + 0.006), spot(long * 0.66, 0, low + 0.024), spot(long * 0.66, 0.022, low + 0.006), spot(long, 0, low + 0.014)];
      skin(leaf, flip([0, 2, 1, 0, 3, 2, 1, 5, 4, 1, 2, 5, 2, 6, 5, 2, 3, 6, 4, 5, 7, 5, 6, 7]));
    }
  }
  plate(kit, at, [[-0.052, 2.19], [-0.076, 1.2], [0.076, 1.2], [0.052, 2.19]], 0, 0.045, 0.022);
  plate(kit, at, [[-0.1, 1.06], [0.1, 1.06], [0.085, 1.18], [-0.085, 1.18]], 0, 0.1, 0.03);
  plate(kit, at, [[-0.085, 0.925], [0.085, 0.925], [0.07, 1.07], [-0.07, 1.07]], 0, 0.055, 0.015);
}

/** A thick shield hangs on each side of the pillar and cuts through the cornice. Its foot is round. */
function shield(kit: MeshKit, p: Spot, side: number, detail: Detail) {
  const W = 0.272, foot = 6.06, head = 6.6, n = detail ? 6 : 16, R = G.shield;
  const line = (e: number) => [[-W + e, head - e], ...Array.from({ length: n + 1 }, (_, k) => { const a = Math.PI + k / n * Math.PI; return [(W - e) * Math.cos(a), foot + W + (W - e) * Math.sin(a)]; }), [W - e, head - e]] as [number, number][];
  const at: Place = (u, h, d) => p(u, h, R + d), rim = line(0);
  for (let i = 0; i < rim.length; i++) {
    const [u, h] = rim[i], [q, k] = rim[(i + 1) % rim.length];
    kit.quad(p(u, h, 0.49), p(q, k, 0.49), p(q, k, R), p(u, h, R), p(k < 6.59 || h < 6.59 ? (u + q) / 2 : 0, k < 6.59 || h < 6.59 ? (h + k) / 2 - 6.4 : 1, 0).sub(p(0, 0, 0)));
  }
  const out = at(0, 0, 1).sub(at(0, 0, 0));
  if (detail) return kit.fan(rim.map(([u, h]) => at(u, h, 0)), out);
  const field = line(0.04), deep = -0.022;
  for (let i = 0; i < rim.length; i++) {
    const k = (i + 1) % rim.length, [a, b, c, d] = [rim[i], rim[k], field[k], field[i]], m = at((c[0] + d[0]) / 2, (c[1] + d[1]) / 2, 0);
    kit.quad(at(...a, 0), at(...b, 0), at(...c, 0), at(...d, 0), out); kit.quad(at(...d, 0), at(...c, 0), at(...c, deep), at(...d, deep), at(0, 6.34, 0).sub(m));
  }
  const stoneOf = kit.material; kit.material = 'carvedLioz'; // soot has settled in the sunk field
  kit.fan(field.map(([u, h]) => at(u, h, deep)), out);
  kit.material = stoneOf;
  if (side === 0) return cast(kit, 'arms', soldier.arms, (v) => at(v.x, foot + v.y, deep + v.z));
  if (side === 2) { // the five small shields of Portugal, each with its five coins
    for (const [u, h] of [[0, 6.34], [-0.118, 6.34], [0.118, 6.34], [0, 6.455], [0, 6.222]]) {
      plate(kit, at, [[u - 0.045, h + 0.05], [u - 0.045, h - 0.012], [u - 0.03, h - 0.04], [u, h - 0.052], [u + 0.03, h - 0.04], [u + 0.045, h - 0.012], [u + 0.045, h + 0.05]], deep, deep + 0.03);
      for (const [a, b] of [[0, 0], [-0.022, 0.026], [0.022, 0.026], [-0.02, -0.022], [0.02, -0.022]]) plate(kit, at, Array.from({ length: 6 }, (_, k) => [u + a + 0.0085 * Math.cos(k * Math.PI / 3), h + b + 0.0085 * Math.sin(k * Math.PI / 3)]), deep + 0.03, deep + 0.036, 0.008);
    }
    return;
  }
  // the cross of Christ to the south-west, the war cross with its round heart to the north-east: arms widen from a square middle
  const mid = 6.345, rise = deep + 0.03, arm: [number, number][] = side === 1 ? [[0.036, 0.036], [0.075, 0.04], [0.19, 0.118]] : [[0.036, 0.036], [0.1, 0.038], [0.16, 0.055], [0.205, 0.085]];
  plate(kit, at, [[-0.036, mid - 0.036], [0.036, mid - 0.036], [0.036, mid + 0.036], [-0.036, mid + 0.036]], deep, rise);
  for (const [c, s] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
    const turn = (a: number, b: number): [number, number] => [a * c - b * s, mid + a * s + b * c];
    for (let k = 1; k < arm.length; k++) { const [a, v] = arm[k - 1], [b, w] = arm[k]; plate(kit, at, [turn(a, -v), turn(b, -w), turn(b, w), turn(a, v)], deep, rise); }
    if (side === 1) plate(kit, at, [turn(0.02, -0.012), turn(0.172, -0.012), turn(0.172, 0.012), turn(0.02, 0.012)], rise, rise + 0.01);
  }
  if (side === 3) { const disc = (r: number) => Array.from({ length: 16 }, (_, k) => [r * Math.cos(k * Math.PI / 8), mid + r * Math.sin(k * Math.PI / 8)] as [number, number]); plate(kit, at, disc(0.062), deep, rise + 0.012); plate(kit, at, disc(0.044), rise + 0.012, rise + 0.016, 0.01); }
}

/** A body about the axis whose radius swells and sinks round it: `count` flutes, `deep` into the stone. */
function fluted(kit: MeshKit, rows: [number, number][], count: number, deep: number, steps: number, power: number) {
  const n = count * steps, points: V3[] = [], index: number[] = [];
  for (const [r, y] of rows) for (let k = 0; k < n; k++) { const a = k / n * 2 * Math.PI, c = Math.abs(Math.sin(k / steps * Math.PI)) ** power, q = r * (1 - deep * (1 - c)); points.push(v3(q * Math.cos(a), y, q * Math.sin(a) - half)); }
  for (let i = 0; i < rows.length - 1; i++) for (let k = 0; k < n; k++) { const a = i * n + k, b = i * n + (k + 1) % n; index.push(a, b + n, b, a, a + n, b + n); }
  kit.smoothSurface(points, Uint16Array.from(index));
}

/** The shell: a fluted neck, a ring of small arches, the body with its broad ribs drawn to the point. */
function shell(kit: MeshKit, detail: Detail) {
  const body: [number, number][] = [[0.487, 7.39], [0.497, 7.64], [0.495, 7.9], [0.468, 8.16], [0.4, 8.42], [0.279, 8.69], [0.172, 8.83], [0.082, 8.93], [0.003, G.tip]], ring = (...rows: Profile) => turned(kit, 0, -half, rows, [60, 14, 8][detail]);
  if (detail) { ring([0.43, 6.63], [0.43, 7.03], [0.57, 7.2], [0.55, 7.4], ...(detail === 1 ? body.filter((_, k) => k % 2 === 0) : [body[0], body[3], body[8]])); return; }
  fluted(kit, [[0.44, 6.63], [0.44, 7.05]], 24, 0.07, 4, 0.5);
  ring([0.4, 7.0], [0.45, 7.02], [0.512, 7.085], [0.556, 7.17], [0.57, 7.215], [0.57, 7.232], [0.5, 7.232], [0.5, 7.37], [0.56, 7.37], [0.56, 7.392], [0.47, 7.402]);
  const N = 30, at = (a: number, y: number, r: number) => v3(r * Math.cos(a), y, r * Math.sin(a) - half);
  for (let i = 0; i < N; i++) {
    const a = (i + 0.5) / N * 2 * Math.PI, d = Math.PI / N, arch = [[-0.62, 7.232], [-0.62, 7.318], [-0.44, 7.347], [0, 7.36], [0.44, 7.347], [0.62, 7.318], [0.62, 7.232]], out = v3(Math.cos(a), 0, Math.sin(a)), edge = [-1, -1, -0.5, 0, 0.5, 1, 1];
    for (let k = 1; k < arch.length; k++) {
      const [u, h] = arch[k - 1], [w, j] = arch[k], top = (e: number, y: number) => Math.abs(e) === 1 && y < 7.3 ? 7.232 : 7.372;
      const A = at(a + u * d, h, 0.558), B = at(a + w * d, j, 0.558), C = at(a + edge[k] * d, k === 6 ? 7.232 : top(edge[k], j), 0.566), D = at(a + edge[k - 1] * d, k === 1 ? 7.232 : top(edge[k - 1], h), 0.566);
      kit.quad(A, B, C, D, out); kit.quad(A, B, at(a + w * d, j, 0.495), at(a + u * d, h, 0.495), at(a, 7.27, 0.53).sub(A.clone().add(B).multiplyScalar(0.5)));
    }
  }
  fluted(kit, body, 16, 0.045, 5, 0.42);
}

// The square of turf in the 1932 photograph is wider than the dark border
// visible inside the paving on the DGT aerial views of 2018 and 2025.
function landing(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  const early = year <= 1934, edge = early ? 4.54 : 3.94;
  for (let i = 0; i < 4; i++) {
    const p = face(i), o = p(0, 0, 1).sub(p(0, 0, 0));
    const at = (t: number, r: number, depth = 0) => {
      const v = p(t*r, 0, r);
      const blend = Math.min(1, Math.max(0, (r - 2.99) / (edge - 2.99)));
      v.y = .134 * (1-blend) + (ground(v.x, v.z) + .051) * blend - depth;
      return v;
    };
    const n = detail ? 1 : 6;
    for (let j = 0; j < n; j++) {
      const a = 2*j/n-1, b = 2*(j+1)/n-1;
      const strip = (s: number, t: number) => kit.quad(at(a,s), at(b,s), at(b,t), at(a,t), up);
      kit.material = early ? 'lawn' : 'hedge';
      const mid = (2.99 + edge)/2;
      strip(2.99, mid);
      strip(mid, edge);
      kit.material = early ? 'pathSand' : 'kerb';
      strip(edge, edge+.12);
      kit.material = early ? 'pathSand' : 'setts';
      strip(edge+.12, 5.41);
      kit.quad(at(a,5.41), at(b,5.41), at(b,5.41,.7), at(a,5.41,.7), o);
    }
  }
}

/** Coimbra, Avenida Sá da Bandeira. */
export const greatWarMemorial: Builder = (kit, _it, ground, detail, year) => {
  const early = year <= 1934, pale = early ? 'marble' : 'carvedAncaPale', worn = early ? 'marble' : 'carvedAncaGrey', square = (w: number, y0: number, y1: number) => kit.box(0, -half, y0, y1, w, w);
  if (detail < 2) landing(kit, ground, detail, year);
  kit.material = worn;
  square(STEP, -0.92, 0.195);
  eight(kit, [[2.523, 2.523, 0.19], [2.523, 2.523, 0.385], [1.576, 1.576, 1.42], [1.217, 0.855, 1.813], [1.217, 0.855, 2.28], ...(detail < 2 ? [[1.145, 0.82, 2.28], [1.145, 0.82, 2.385], [1.115, 0.8, 2.42]] as Ring[] : [])]);
  square(0.645, 2.3, 2.905);
  for (let i = 0; i < 4; i++) {
    const p = face(i), at: Place = (u, h, d) => p(u, h, G.arm[1] + d);
    kit.material = worn;
    stone(kit, p, G.arm[0], 0.5, G.arm[1], 0.62, G.arm[2]); stone(kit, p, G.slab[0], 0.5, G.slab[1], G.arm[2], G.slab[2], detail ? 0 : 0.07);
    if (detail < 2) stone(kit, p, 0.4, 0.49, 0.61, 2.9, 3.95); // he is one stone with the pillar
    sentry(kit, p, detail, i !== 2 || early);
    if (i && detail < 2) wreath(kit, at, detail);
    if (!i && !detail) dedication(kit, at);
  }
  kit.material = pale;
  square(G.shaft, 2.9, 6.53); if (detail < 2) square(0.55, 6.42, 6.518);
  square(0.706, 6.516, 6.639);
  for (let i = 0; i < 4; i++) { kit.material = worn; if (detail < 2) shield(kit, face(i), i, detail); }
  kit.material = worn; shell(kit, detail);
};
