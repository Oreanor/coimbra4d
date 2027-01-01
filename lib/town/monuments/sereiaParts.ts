import { turned } from '../../../src/world3d/landmarks/parts.ts';
import { mould } from './bronze.ts';
import { sereiaCast } from './sereiaCast.ts';
import { v3, type Detail, type Facade, type MeshKit } from './modernParts.ts';

/** What the gate and the cascade of the Sereia garden have in common: carved figures, tufa, scrolls, urns. */
type V3 = ReturnType<typeof v3>;
export type Line = readonly (readonly [number, number])[];
export const SQUARE = Math.SQRT2, DIAG = Math.PI / 4;

const SEATED = new Set(['matthew', 'mark', 'luke', 'john']);
const made: Record<string, ReturnType<typeof mould>> = {};
/** A statue of scripts/town/sereia-figures.py with its sole at y; from afar a plain body of its height. */
export function statue(kit: MeshKit, name: string, x: number, y: number, z: number, k: number, detail: Detail) {
  kit.material = 'carvedAncaPale';
  if (detail === 2) { turned(kit, x, z, [[0.3 * k, y], [0.22 * k, y + 1 * k], [0.11 * k, y + 1.15 * k], [0, y + (SEATED.has(name) ? 1.3 : 1.58) * k]], 5); return; }
  for (const part of name === 'charity' ? ['charity', 'children'] : [name]) {
    const key = detail ? `${part}-far` : part, { vertices, indices } = made[key] ??= mould(sereiaCast[key]), p = vertices.map((v) => v3(x + v.x * k, y + v.y * k, z + v.z * k));
    if (!detail) kit.smoothSurface(p, indices);
    else for (let i = 0; i < indices.length; i += 3) kit.tri(p[indices[i]], p[indices[i + 1]], p[indices[i + 2]]);
  }
}

/** Even numbers from a seed, the same on every build. */
export function dice(seed: number) { let s = seed * 7919 + 13; return () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; }; }

/** One tongue of tufa from a to b, w wide at its foot, flattened a little and blunt. */
export function spike(kit: MeshKit, a: V3, b: V3, w: number, w1: number, rnd: () => number) {
  const d = b.clone().sub(a).normalize(), side = v3(0, 0, 1).cross(d); if (side.lengthSq() < 1e-4) side.set(1, 0, 0); side.normalize(); const up = d.clone().cross(side), turn = rnd() * 6.3;
  const ring = (p: V3, r: number) => Array.from({ length: 5 }, (_, i) => { const t = turn + i / 5 * Math.PI * 2, q = r * (0.75 + 0.5 * rnd()); return p.clone().addScaledVector(side, Math.cos(t) * q).addScaledVector(up, Math.sin(t) * q * 0.8); });
  const at = (k: number, off: number) => a.clone().lerp(b, k).addScaledVector(side, (rnd() - 0.5) * off), r0 = ring(a, w), r1 = ring(at(0.45, w * 0.7), w * 1.05), r2 = ring(at(0.82, w * 0.7), (w + w1) * 0.5), r3 = ring(b, w1 * 0.6);
  kit.loft(r0, r1); kit.loft(r1, r2); kit.loft(r2, r3, [false, true]);
}
/** A cluster of tufa out of one point of a face: n tongues between two angles (0: to the right, 90: up), up to `len` long, two deep. */
export function spray(f: Facade, u: number, y: number, d: number, n: number, [from, to]: readonly [number, number], len: number, w: number, rnd: () => number) {
  for (const [count, far, out] of [[n, 1, 0], [Math.max(2, n - 2), 0.62, 0.07]] as const) for (let i = 0; i < count; i++) {
    const t = (from + (to - from) * (i + 0.5) / count + (rnd() - 0.5) * (to - from) / count) * Math.PI / 180, l = len * far * (0.6 + 0.5 * rnd()), at = (k: number, o: number) => f.at(u + Math.cos(t) * l * k, y + Math.sin(t) * l * k, d + o);
    spike(f.kit, at(0.05, out - 0.04), at(1, out + 0.02 + 0.06 * rnd()), w * 1.35, w * 0.8, rnd);
  }
}
/** A row of upright tufa along a line of a top, `high` at each point, each stone against the next. */
export function crest(f: Facade, line: readonly (readonly [number, number, number])[], d: number, step: number, w: number, rnd: () => number, lean = 0.25) {
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let j = 0; j < n; j++) { const t = (j + 0.5) / n, u = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, h = (a[2] + (b[2] - a[2]) * t) * (0.55 + 0.6 * rnd()), e = (rnd() - 0.5) * 0.14; spike(f.kit, f.at(u, y - 0.08, d + e), f.at(u + (rnd() - 0.5) * lean * h + Math.sign(u) * lean * h * 0.5, y + h, d + e), w * (0.9 + 0.4 * rnd()), w * 0.7, rnd); }
  }
}

/** A flat band of an even or changing width along a line of a face: [u, y, half its width], from d0 out to d1. */
export function band(f: Facade, line: readonly (readonly [number, number, number])[], d0: number, d1: number, ends = true) {
  const side = line.map(([u, y, w], i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; return [[u + nx * w, y + ny * w], [u - nx * w, y - ny * w], [nx, ny]] as const; });
  const zero = f.at(0, 0, 0), dir = (x: number, y: number) => f.at(x, y, 0).sub(zero);
  for (let i = 1; i < side.length; i++) {
    const [p, q] = [side[i - 1], side[i]];
    f.kit.quad(f.at(...p[0], d1), f.at(...p[1], d1), f.at(...q[1], d1), f.at(...q[0], d1), f.out);
    if (d1 > d0) { f.kit.quad(f.at(...p[0], d0), f.at(...q[0], d0), f.at(...q[0], d1), f.at(...p[0], d1), dir(...p[2])); f.kit.quad(f.at(...p[1], d0), f.at(...q[1], d0), f.at(...q[1], d1), f.at(...p[1], d1), dir(-p[2][0], -p[2][1])); }
  }
  if (ends && d1 > d0) for (const [e, n] of [[side[0], 1], [side[side.length - 1], side.length - 2]] as const) f.kit.quad(f.at(...e[0], d0), f.at(...e[1], d0), f.at(...e[1], d1), f.at(...e[0], d1), f.at(...e[0], 0).sub(f.at(...side[n][0], 0)));
}
/** A slab of any outline that stands from d0 out to d1, its front edge rounded by r. */
export function boss(f: Facade, pts: Line, d0: number, d1: number, r: number) {
  let round = pts.filter((p, i) => { const q = pts[(i + 1) % pts.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-4; }); if (round.reduce((s, p, i) => { const q = round[(i + 1) % round.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) < 0) round = [...round].reverse();
  const n = round.length, norm = round.map((p, i) => { const a = round[(i + n - 1) % n], b = round[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l] as const; }), zero = f.at(0, 0, 0);
  const ring = (inn: number, d: number) => [...round, round[0]].map((p, i) => f.at(p[0] - norm[i % n][0] * inn, p[1] - norm[i % n][1] * inn, d)), out = (_: V3, i: number) => f.at(norm[i % n][0], norm[i % n][1], 0).sub(zero).addScaledVector(f.out, 0.4), turn = (rows: V3[][]) => rows[0].map((_, i) => rows.map((row) => row[i]));
  skin(f.kit, turn([ring(0, d0), ring(0, d1 - r)]), out);
  if (r) skin(f.kit, turn([ring(0, d1 - r), ring(r * 0.12, d1 - r * 0.5), ring(r * 0.45, d1 - r * 0.12), ring(r, d1)]), out);
  field(f, round.map((p, i) => [p[0] - norm[i][0] * r, p[1] - norm[i][1] * r] as const), d1); field({ ...f, out: f.out.clone().negate() }, round, d0);
}
/** A flat field laid on a face: its outline, going round; cut into triangles by its ears. */
export function field(f: Facade, pts: Line, d: number) {
  const left = pts.map((p) => p), turn = (a: readonly number[], b: readonly number[], c: readonly number[]) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (left.reduce((s, p, i) => { const q = left[(i + 1) % left.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) < 0) left.reverse();
  for (let guard = 0; left.length > 2 && guard < 999; guard++) {
    const i = guard % left.length, n = left.length, [a, b, c] = [left[(i + n - 1) % n], left[i], left[(i + 1) % n]];
    if (turn(a, b, c) <= 1e-9 && n > 3) { if (Math.abs(turn(a, b, c)) <= 1e-9) left.splice(i, 1); continue; }
    if (left.some((p) => p !== a && p !== b && p !== c && turn(a, b, p) >= 0 && turn(b, c, p) >= 0 && turn(c, a, p) >= 0)) continue;
    f.kit.tri(f.at(...a, d), f.at(...b, d), f.at(...c, d), f.out); left.splice(i, 1);
  }
}
export const mirror = (pts: Line): [number, number][] => pts.map(([u, y]) => [-u, y]);

/** A drum with a scroll on its face: middle u, y; `s`: which way it winds. */
export function scrollDrum(f: Facade, u: number, y: number, r: number, d0: number, d1: number, s: number, detail: Detail, start = 90, turns = 1.9) {
  const n = detail ? 8 : 20, p = (i: number, d: number) => { const t = i / n * Math.PI * 2; return f.at(u + Math.cos(t) * r, y + Math.sin(t) * r, d); }, heart = f.at(u, y, 0);
  for (let i = 0; i < n; i++) f.kit.quad(p(i, d0), p(i + 1, d0), p(i + 1, d1), p(i, d1), p(i + 0.5, 0).sub(heart));
  f.kit.fan(Array.from({ length: n }, (_, i) => p(i, d1)), f.out);
  if (detail) return;
  const m = Math.round(turns * 16), t0 = start * Math.PI / 180;
  band(f, Array.from({ length: m + 1 }, (_, i) => { const k = i / m, t = t0 + s * k * turns * Math.PI * 2, q = r * (0.9 - 0.78 * k), w = r * (0.1 - 0.035 * k); return [u + Math.cos(t) * q, y + Math.sin(t) * q, w] as const; }), d1, d1 + 0.035 + r * 0.05);
}

/** A net of points drawn as one smooth skin. It is turned so that it looks, by and large, the way `way` says at the middle of a cell of row i. */
export function skin(kit: MeshKit, rows: readonly (readonly V3[])[], way: (p: V3, i: number) => V3) {
  const m = rows[0].length, pts = rows.flat() as V3[], cells: number[] = [], a = v3(0, 0, 0), b = v3(0, 0, 0); let side = 0;
  for (let i = 1; i < rows.length; i++) for (let j = 1; j < m; j++) {
    const [p, q, r, s] = [(i - 1) * m + j - 1, (i - 1) * m + j, i * m + j, i * m + j - 1]; cells.push(p, q, r, p, r, s);
    a.subVectors(pts[r], pts[p]); b.subVectors(pts[s], pts[q]); side += a.clone().cross(b).dot(way(pts[p].clone().add(pts[r]).multiplyScalar(0.5), i - 1));
  }
  if (side < 0) for (let k = 0; k < cells.length; k += 3) [cells[k + 1], cells[k + 2]] = [cells[k + 2], cells[k + 1]];
  kit.smoothSurface(pts, new Uint16Array(cells));
}
/** What a lathe makes: [half its width, how high] from the foot up, smooth but where its outline breaks by more than some fifty degrees. */
export function lathe(kit: MeshKit, x: number, z: number, line: readonly (readonly [number, number])[], n: number) {
  const runs: (readonly [number, number])[][] = [[line[0]]], dir = (i: number) => { const a = line[i - 1], b = line[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  for (let i = 1; i < line.length; i++) { runs[runs.length - 1].push(line[i]); if (i + 1 < line.length) { const [p, q] = [dir(i), dir(i + 1)]; if (p[0] * q[0] + p[1] * q[1] < 0.62) runs.push([line[i]]); } }
  for (const run of runs) { const out = (p: V3, i: number) => { const [c, d] = [run[i], run[i + 1] ?? run[i]], r = Math.hypot(p.x - x, p.z - z) || 1, up = d[1] - c[1]; return v3((p.x - x) / r * up, c[0] - d[0], (p.z - z) / r * up); };
    skin(kit, run.map(([r, y]) => Array.from({ length: n + 1 }, (_, k) => { const t = k / n * Math.PI * 2; return v3(x + Math.cos(t) * r, y, z + Math.sin(t) * r); })), out); }
}

/** An urn of the garden, `h` high, turned after the print of 1895-1920 and the photograph of 2006: a hollowed square foot, a thin stem, a ring, a flaring bowl, a broad lid with a hanging rim, an onion drawn out to a point `tip` high. */
export function urn(kit: MeshKit, x: number, z: number, y: number, h: number, detail: Detail, matter = 'stoneOld', tip = 1.06) {
  if (detail === 2) return;
  kit.material = matter; const k = h / tip, near = detail === 0, put = (line: readonly (readonly [number, number])[]) => line.map(([r, t]) => [r * k, y + t * k] as [number, number]), t = tip - 0.94;
  turned(kit, x, z, put(near ? [[0.25, 0], [0.245, 0.02], [0.185, 0.035], [0.135, 0.06], [0.105, 0.095], [0, 0.1]] : [[0.25, 0], [0.13, 0.07], [0, 0.1]]).map(([r, q]) => [r * SQUARE, q] as [number, number]), 4, DIAG);
  lathe(kit, x, z, put(near ? [[0.095, 0.09], [0.078, 0.12], [0.074, 0.18], [0.084, 0.205], [0.122, 0.215], [0.13, 0.235], [0.122, 0.255], [0.108, 0.265], [0.114, 0.29], [0.135, 0.37], [0.158, 0.46], [0.172, 0.478], [0.172, 0.492], [0.24, 0.487], [0.264, 0.502], [0.273, 0.532], [0.262, 0.566], [0.226, 0.592], [0.17, 0.616], [0.122, 0.655], [0.085, 0.705], [0.06, 0.755], [0.05, 0.782], [0.082, 0.798], [0.104, 0.83], [0.108, 0.862], [0.092, 0.9], [0.066, 0.94], [0.043, 0.94 + t * 0.3], [0.022, 0.94 + t * 0.65], [0, tip]] : [[0.08, 0.1], [0.075, 0.19], [0.13, 0.235], [0.11, 0.27], [0.165, 0.47], [0.27, 0.51], [0.25, 0.58], [0.1, 0.68], [0.05, 0.78], [0.108, 0.86], [0, tip]]), near ? 20 : 8);
}
/** The square post it stands on, 1 m high over its floor: a plinth, the shaft, two mouldings and a slab. */
export function post(kit: MeshKit, x: number, z: number, y: number, detail: Detail, matter = 'stone', k = 1) {
  kit.material = matter;
  const line: [number, number][] = detail ? [[0.23, -0.5], [0.22, 0.8], [0.27, 0.9], [0.27, 1]] : [[0.24, -0.5], [0.24, 0.12], [0.22, 0.135], [0.22, 0.79], [0.236, 0.8], [0.236, 0.86], [0.248, 0.87], [0.27, 0.915], [0.27, 0.975], [0.25, 0.985], [0.25, 1]];
  turned(kit, x, z, line.map(([r, h]) => [r * SQUARE * k, y + h] as [number, number]), 4, DIAG);
}
/** A lantern of iron and glass hung from a point. */
export function lantern(kit: MeshKit, x: number, y: number, z: number, h = 0.62, chain = 0) {
  kit.material = 'iron'; kit.beam(v3(x, y + 0.02 + chain, z), v3(x, y - h * 0.3, z), 0.022, 0.022, v3(1, 0, 0));
  turned(kit, x, z, [[h * 0.25, y - h * 0.48], [h * 0.14, y - h * 0.36], [h * 0.05, y - h * 0.26], [0, y - h * 0.24]], 6);
  kit.material = 'glass'; turned(kit, x, z, [[h * 0.13, y - h * 0.9], [h * 0.23, y - h * 0.48]], 6, 0, 'open');
  kit.material = 'iron'; turned(kit, x, z, [[0, y - h * 1.02], [h * 0.05, y - h * 0.97], [h * 0.14, y - h * 0.9], [h * 0.14, y - h * 0.88]], 6);
  for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI * 2, p = (r: number, k: number) => v3(x + Math.cos(t) * r * h, y - h * k, z + Math.sin(t) * r * h); kit.beam(p(0.135, 0.9), p(0.235, 0.48), 0.018, 0.018, v3(Math.cos(t), 0, Math.sin(t))); }
}
