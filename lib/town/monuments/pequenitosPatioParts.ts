import { facade, v3, type Box, type Detail, type Facade, type MeshKit } from './modernParts.ts';
import { crest, DOWN, tube, turned, UP, type group } from './pequenitosParts.ts';
import { PATIO_ORIGIN } from './pequenitosPatioPlan.ts';

// What the south half of the House of Coimbra is put together from: walls with holes right through them, columns, railings, pointed merlons, the round ends of tiles.

export const U0 = PATIO_ORIGIN[0], V1 = PATIO_ORIGIN[1];
export type Site = { kit: MeshKit; detail: Detail; foot: number; g: ReturnType<typeof group>; X: (u: number) => number; Z: (v: number) => number; n: (a: number, b: number, c: number) => number };
export type Hole = { u: number; half: number; y0: number; spring: number; rise: number };
/** Dressed stone of a pale greyish cream, a little under the white walls: Commons, José Goncalves, 22.07.2010, CC BY 3.0. */
export const ASHLAR = 'stoneSeNew', TRIM = 'marble';

/** A wall `t` thick with holes right through it, seen from both sides. */
export function pierced(kit: MeshKit, x: number, z: number, nx: number, nz: number, u0: number, u1: number, y0: number, y1: number, holes: readonly Hole[], t: number, n: number) {
  const m = kit.material, f = facade(kit, x, z, nx, nz), b = facade(kit, x - nx * t, z - nz * t, -nx, -nz), jambs = holes.some(h => h.spring > h.y0 + 0.01);
  f.wall(u0, u1, y0, y1, [...holes], n, { depth: t, reveal: m, jambs }); b.wall(-u1, -u0, y0, y1, holes.map(h => ({ ...h, u: -h.u })).reverse(), n); return f;
}
/** A column with a round base and a capital under a square slab. */
export function column(kit: MeshKit, x: number, z: number, y0: number, y1: number, r: number, detail: Detail) {
  const c = r * 1.5; if (detail === 2) { turned(kit, x, z, [[r, y0], [r, y1]], 4, Math.PI / 4); return; }
  turned(kit, x, z, [[c, y0], [c, y0 + r * 0.5], [r * 1.25, y0 + r * 0.9], [r, y0 + r * 1.2], [r * 0.9, y1 - r * 2.6], [r * 1.12, y1 - r * 2.5], [r * 1.12, y1 - r * 2.2], [r * 0.95, y1 - r * 2], [r * 1.45, y1 - r * 0.7]], detail ? 6 : 10, 0, 'open');
  kit.box(x, z, y1 - r * 0.7, y1, r * 1.6, r * 1.6, [true, true]);
}
/** A round boss or a ring laid on a wall. */
export function disc(f: Facade, u: number, y: number, r: number, d: number, n: number, k = 1, e = 0) {
  const P = (q: number, h: number, w = 1) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return f.at(u + Math.cos(a) * q * w, y + Math.sin(a) * q, h); }), a = P(r, e, k), b = P(r, d, k); f.kit.fan(b, f.out); f.kit.loft(a, b);
}
/** A railing of upright iron bars. */
export function bars(kit: MeshKit, a: ReturnType<typeof v3>, b: ReturnType<typeof v3>, h: number, n: number, detail: Detail) {
  kit.material = 'iron'; const up = (p: ReturnType<typeof v3>, y: number) => p.clone().add(v3(0, y, 0)), w = 0.012; kit.beam(up(a, h), up(b, h), w * 1.5, w * 1.5, UP); if (detail === 2) return; kit.beam(up(a, 0.03), up(b, 0.03), w, w, UP);
  if (!detail) for (let i = 1; i < n; i++) { const p = a.clone().lerp(b, i / n); kit.beam(up(p, 0.03), up(p, h), w, w, a.clone().sub(b).normalize()); }
}
/** The round ends of the tiles along an eave. */
export function tiles(f: Facade, u0: number, u1: number, y: number, d: number, detail: Detail, slope = 0.4) {
  if (detail) return; const { kit } = f, n = Math.max(2, Math.round((u1 - u0) / 0.125)), p = (u1 - u0) / n, r = p * 0.36, l = 0.16; kit.material = 'tileOld';
  for (let i = 0; i < n; i++) { const u = u0 + (i + 0.5) * p, ring = (e: number) => [[-r, 0], [-r * 0.6, r * 0.8], [r * 0.6, r * 0.8], [r, 0]].map(([a, b]) => f.at(u + a, y + b + e * slope, d - e)), A = ring(0), B = ring(l);
    kit.fan(A, f.out); kit.quad(A[0], A[3], B[3], B[0], DOWN); for (let k = 0; k < 3; k++) kit.quad(A[k], A[k + 1], B[k + 1], B[k], f.at(0, 1, 0).sub(f.at(0, 0, 0)).add(f.at((k - 1) * 1.2, 0, 0).sub(f.at(0, 0, 0)))); }
}
/** Merlons with pointed heads along a face: `n` of them from u0 to u1. */
export function pointed(f: Facade, u0: number, u1: number, n: number, y: number, h: number, w: number, t: number, detail: Detail) {
  if (detail === 2) { crest(f, u0, u1, y, h * 0.8, n, t, detail); return; } const { kit } = f;
  for (let i = 0; i < n; i++) { const u = n > 1 ? u0 + w / 2 + (u1 - u0 - w) * i / (n - 1) : (u0 + u1) / 2, l = [[-w / 2, y - 0.02], [w / 2, y - 0.02], [w / 2, y + h * 0.68], [0, y + h], [-w / 2, y + h * 0.68]], P = (d: number) => l.map(([a, b]) => f.at(u + a, b, d)), a = P(0), b = P(-t); kit.fan(a, f.out); kit.fan(b, f.out.clone().negate());
    for (const [k, o] of [[1, 1], [2, 0.6], [3, -0.6], [4, -1]] as const) { const j = (k + 1) % 5, q = f.at(o, k === 2 || k === 3 ? 0.8 : 0, 0).sub(f.at(0, 0, 0)); kit.quad(a[k], a[j], b[j], b[k], q); } }
}
/** A ball on a slender obelisk, its foot `w` wide. */
export function obelisk(kit: MeshKit, x: number, z: number, y: number, h: number, w: number, detail: Detail, turn = Math.PI / 4) {
  const q = w / Math.SQRT2; turned(kit, x, z, detail === 2 ? [[q, y], [0, y + h]] : [[q, y], [q, y + h * 0.05], [q * 0.8, y + h * 0.08], [q * 0.8, y + h * 0.14], [q * 0.2, y + h * 0.84]], 4, turn);
  if (detail < 2) turned(kit, x, z, [[w * 0.06, y + h * 0.83], [w * 0.22, y + h * 0.88], [w * 0.24, y + h * 0.93], [w * 0.16, y + h * 0.985], [0, y + h]], detail ? 5 : 8);
}
/** A moulding round a square or a box. */
export function band(kit: MeshKit, [a, b, c, d]: Box, y0: number, y1: number, e0: number, e1: number, cap = true) {
  const R = (e: number, y: number) => [v3(a - e, y, b - e), v3(c + e, y, b - e), v3(c + e, y, d + e), v3(a - e, y, d + e)], l = R(e0, y0), h = R(e1, y1); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; kit.quad(l[i], l[j], h[j], h[i], [v3(0, 0, -1), v3(1, 0, 0), v3(0, 0, 1), v3(-1, 0, 0)][i].add(v3(0, e0 - e1 || 0, 0))); }
  if (cap) kit.fan(h, UP); if (e0 > 0) kit.fan(l, DOWN);
}

type P3 = ReturnType<typeof v3>;
/** A slope of tiles with the corners `line`, seen also from below and from its edges. */
export function sheet(kit: MeshKit, line: readonly P3[], detail: Detail, t = 0.03) {
  kit.material = 'tileOld'; kit.fan([...line], UP); if (detail === 2) return; const low = line.map(p => p.clone().add(v3(0, -t, 0))), c = line.reduce((a, p) => a.addScaledVector(p, 1 / line.length), v3(0, 0, 0)); kit.fan(low, DOWN); line.forEach((p, i) => { const j = (i + 1) % line.length; kit.quad(p, line[j], low[j], low[i], p.clone().add(line[j]).multiplyScalar(0.5).sub(c).setY(0)); });
}
/** A smooth line through places. */
export function smooth(line: readonly P3[], step: number) {
  const out: P3[] = [], at = (i: number) => line[Math.max(0, Math.min(line.length - 1, i))]; for (let i = 0; i + 1 < line.length; i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], n = Math.max(1, Math.round(b.distanceTo(c) / step)); for (let k = 0; k < n; k++) { const t = k / n, w = 0.5, q = a.clone().multiplyScalar(-w * t + 2 * w * t * t - w * t * t * t).addScaledVector(b, 1 + (w - 3) * t * t + (2 - w) * t * t * t).addScaledVector(c, w * t + (3 - 2 * w) * t * t + (w - 2) * t * t * t).addScaledVector(d, -w * t * t + w * t * t * t); out.push(q); } } out.push(line[line.length - 1].clone()); return out;
}
/** A stone rope of three strands along a line of places, `turns` to a metre; it thins from r0 to r1. */
export function strand(kit: MeshKit, line: readonly P3[], r0: number, r1: number, turns: number, detail: Detail) {
  const P = smooth(line, detail ? 0.14 : Math.min(0.045, 1 / turns / 9)), n = detail ? 5 : 9, L = P.map(() => 0); for (let i = 1; i < P.length; i++) L[i] = L[i - 1] + P[i].distanceTo(P[i - 1]); const all = L[L.length - 1];
  let s = v3(0, 0, 0); const rings = P.map((p, i) => { const d = P[Math.min(P.length - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(); if (!i) s = Math.abs(d.y) < 0.8 ? v3(0, 1, 0) : v3(1, 0, 0); s.addScaledVector(d, -s.dot(d)).normalize(); const t = d.clone().cross(s), r = r0 + (r1 - r0) * L[i] / all; return Array.from({ length: n }, (_, k) => { const a = k / n * Math.PI * 2, b = a + L[i] * turns * Math.PI * 2, q = r * (detail ? 1 : 0.9 + 0.2 * Math.cos(3 * a)); return p.clone().addScaledVector(s, Math.cos(b) * q).addScaledVector(t, Math.sin(b) * q); }); });
  for (let i = 0; i + 1 < rings.length; i++) kit.loft(rings[i], rings[i + 1]); kit.fan(rings[0], P[0].clone().sub(P[1])); kit.fan(rings[rings.length - 1], P[P.length - 1].clone().sub(P[P.length - 2]));
}
/** A knot: a rope wound about an upright axis. */
export function knotted(kit: MeshKit, x: number, y0: number, z: number, h: number, r: number, thick: number, winds: number, detail: Detail) {
  const n = Math.round(winds * (detail ? 5 : 9)); strand(kit, Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = t * winds * Math.PI * 2, q = r * (0.75 + 0.3 * Math.sin(t * Math.PI)); return v3(x + Math.cos(a) * q, y0 + h * t, z + Math.sin(a) * q); }), thick, thick * 0.9, 2.5, detail);
}
/** A cushion of stone with the outline `line` (u, y), its rim at `e0`, its middle raised to `e1`. */
export function pad(f: Facade, line: readonly (readonly [number, number])[], e0: number, e1: number, back = 0) {
  const n = line.length, c = line.reduce((a, [u, y]) => [a[0] + u / n, a[1] + y / n], [0, 0]), R = (k: number, d: number) => line.map(([u, y]) => f.at(c[0] + (u - c[0]) * k, c[1] + (y - c[1]) * k, d)), a = R(1, back), b = R(1, e0), m = R(0.78, e0 + (e1 - e0) * 0.66), t = R(0.42, e1), o = f.at(c[0], c[1], back); const { kit } = f;
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; if (e0 !== back) kit.quad(a[i], a[j], b[j], b[i], a[i].clone().add(a[j]).multiplyScalar(0.5).sub(o)); kit.quad(b[i], b[j], m[j], m[i], f.out); kit.quad(m[i], m[j], t[j], t[i], f.out); } kit.fan(t, f.out);
}
/** A leaf of stone on a wall along (u, y, d), `wide` across at each place, its rib raised by `up`; `both`: it stands free. */
export function leaf(f: Facade, line: readonly (readonly [number, number, number])[], wide: readonly number[], up: number, both = false) {
  const { kit } = f, n = line.length, side = (i: number) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [-y / l, x / l]; }, P = (i: number, s: number, d: number) => { const q = side(i), [u, y, e] = line[i]; return f.at(u + q[0] * s * wide[i] / 2, y + q[1] * s * wide[i] / 2, e + d); };
  for (let i = 0; i + 1 < n; i++) for (const [s, t, a, b] of [[-1, -0.45, 0, 0.8], [-0.45, 0, 0.8, 0.45], [0, 0.45, 0.45, 0.8], [0.45, 1, 0.8, 0]] as const) { const q = (k: number) => [P(i, s, a * up * k), P(i, t, b * up * k), P(i + 1, t, b * up * k), P(i + 1, s, a * up * k)] as const; const w = q(1); kit.quad(w[0], w[1], w[2], w[3], f.out); if (both) { const v = q(-0.5); kit.quad(v[0], v[1], v[2], v[3], f.out.clone().negate()); } }
}
/** A scroll: a roll of stone that winds in on itself from (u, y); `r0` its first radius, `a0` where it starts about its eye. */
export function scroll(f: Facade, lead: readonly (readonly [number, number])[], eye: readonly [number, number], r0: number, a0: number, winds: number, thick: number, d: number, detail: Detail) {
  const n = Math.round(Math.abs(winds) * (detail ? 6 : 12)), line = [...lead.map(([u, y]) => f.at(u, y, d)), ...Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = a0 + t * winds * Math.PI * 2, r = r0 * (1 - 0.82 * t); return f.at(eye[0] + Math.cos(a) * r, eye[1] + Math.sin(a) * r, d + 0.02 * t); })], m = line.length; tube(f.kit, line, line.map((_, i) => { const t = i / (m - 1), q = thick * (0.55 + 0.6 * Math.sin(Math.min(1, t * 1.5) * Math.PI * 0.6)) * (1 - 0.35 * t); return [q * 1.3, q] as const; }), f.out, detail ? 4 : 7);
}
/** A ball, or an egg `k` times as tall. */
export function ball(kit: MeshKit, x: number, y: number, z: number, r: number, k: number, n: number) { const m = Math.max(3, n >> 1); turned(kit, x, z, Array.from({ length: m + 1 }, (_, i): [number, number] => { const a = i / m * Math.PI; return [i % m ? Math.sin(a) * r : 0, y - Math.cos(a) * r * k]; }), n); }
