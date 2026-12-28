import { DOWN, UP, facade, turned, v3, type Facade, type MeshKit } from './medievalKit.ts';
import type { P2 } from './medievalParts.ts';
import type { Detail } from '../build.ts';

// What the old cathedral's builders share: mouldings that break forward with the wall, stepped arches with their rolls and balls, shafts, merlons
// with caps. All sizes come from sites/coimbra-timeline/dossiers/se-velha-brief.md. Frame: the west door's sill is 0, x < 0 the north, z out of the front.

/** What the church is built of in a year: its wall, the upper third (grey with age), the foot, mended places, carved stone (dossier, 11). */
export const stones = (year: number) => year < 1400 ? { wall: 'stoneSeFresh', high: 'stoneSeFresh', foot: 'stoneSeFresh', mend: 'stoneSeFresh', trim: 'stoneSeFresh' }
  : year < 1700 ? { wall: 'stoneSe', high: 'stoneSe', foot: 'stoneOld', mend: 'stoneSe', trim: 'stoneSe' }
    : { wall: 'stoneSe', high: 'stoneSeHigh', foot: 'stoneSeFoot', mend: year < 1898 ? 'stoneSe' : 'stoneSeNew', trim: 'stoneSe' };
export type Stones = ReturnType<typeof stones>;

/** A profile drawn along a line on the plan that runs left to right as seen from outside; its corners are mitred, inner and outer. [out, y] from low to high. */
export function along(kit: MeshKit, path: readonly P2[], profile: readonly P2[], ends = true) {
  const n = path.length - 1, normal = Array.from({ length: n }, (_, i) => { const [a, b] = [path[i], path[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  const p = (i: number, [o, y]: P2) => { const a = normal[Math.max(0, i - 1)], b = normal[Math.min(n - 1, i)], k = o / Math.max(0.2, 1 + a[0] * b[0] + a[1] * b[1]); return v3(path[i][0] + (a[0] + b[0]) * k, y, path[i][1] + (a[1] + b[1]) * k); };
  for (let i = 0; i < n; i++) for (let j = 0; j + 1 < profile.length; j++) { const [a, b] = [profile[j], profile[j + 1]], rise = b[1] - a[1]; kit.quad(p(i, a), p(i + 1, a), p(i + 1, b), p(i, b), v3(normal[i][0] * rise, a[0] - b[0], normal[i][1] * rise)); }
  if (ends) for (const [i, k, s] of [[0, 0, 1], [n, n - 1, -1]] as const) { const m = v3(path[i][0], (profile[0][1] + profile.at(-1)![1]) / 2, path[i][1]), out = v3(-normal[k][1] * s, 0, normal[k][0] * s); for (let j = 0; j + 1 < profile.length; j++) kit.tri(m, p(i, profile[j]), p(i, profile[j + 1]), out); }
}
/** The wall between two points of the plan, left to right as seen from outside: its face, half its length. */
export function face(kit: MeshKit, a: P2, b: P2) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { f: facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -(b[1] - a[1]) / l, (b[0] - a[0]) / l), half: l / 2 }; }

/** The section of a thick roll: middle (radius, depth) and its own radius, from the outer side round the front to the inner. */
export const roll = (r: number, d: number, q: number, n = 5): P2[] => Array.from({ length: n + 1 }, (_, i) => { const a = (-20 + 220 * i / n) * Math.PI / 180; return [r + Math.cos(a) * q, d + Math.sin(a) * q]; });
/** A stepped arch in one piece: its section, [radius, out of the wall] from the outer edge inwards, turned about (u, yc); straight legs down to `foot`. `worn` pulls the middle of the arch about where time has eaten it. */
export function archivolt(f: Facade, u: number, yc: number, section: readonly P2[], n: number, foot = yc, worn?: (i: number, j: number) => number) {
  const { kit, at } = f, p = (i: number, j: number) => { const a = Math.PI * (1 - i / n), [r, d] = section[j], w = worn && i > 0 && i < n ? worn(i, j) : 0; return at(u + Math.cos(a) * (r + w), yc + Math.sin(a) * (r + w), d - w * 0.7); };
  const o = at(0, 0, 0), ex = at(1, 0, 0).sub(o), ez = f.out;
  for (let j = 0; j + 1 < section.length; j++) {
    const [r0, d0] = section[j], [r1, d1] = section[j + 1], nr = d1 - d0, nd = r0 - r1;
    for (let i = 0; i < n; i++) { const a = Math.PI * (1 - (i + 0.5) / n); kit.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), ex.clone().multiplyScalar(Math.cos(a) * nr).add(v3(0, Math.sin(a) * nr, 0)).addScaledVector(ez, nd)); }
    if (foot < yc) for (const s of [-1, 1]) kit.quad(at(u + s * r0, foot, d0), at(u + s * r1, foot, d1), at(u + s * r1, yc, d1), at(u + s * r0, yc, d0), ex.clone().multiplyScalar(s * nr).addScaledVector(ez, nd));
  }
}
/** A little stone ball, its hidden half left out. */
export function bead(f: Facade, u: number, y: number, d: number, r: number, n = r < 0.05 ? 4 : 5) {
  const ring = (q: number, e: number) => Array.from({ length: n }, (_, k) => { const a = k / n * Math.PI * 2; return f.at(u + Math.cos(a) * q, y + Math.sin(a) * q, d + e); }), a = ring(r, -r * 0.2), b = ring(r * 0.72, r * 0.7), tip = f.at(u, y, d + r), mid = f.at(u, y, d);
  for (let k = 0; k < n; k++) { const j = (k + 1) % n; f.kit.quad(a[k], a[j], b[j], b[k], b[k].clone().add(b[j]).multiplyScalar(0.5).sub(mid)); f.kit.tri(b[k], b[j], tip, f.out); }
}
/** Balls along an arch. */
export function beads(f: Facade, u: number, yc: number, r: number, d: number, q: number, step = 0.33) { const n = Math.max(3, Math.round(Math.PI * r / step)); for (let i = 0; i < n; i++) { const a = Math.PI * (i + 0.5) / n; bead(f, u + Math.cos(a) * r, yc + Math.sin(a) * r, d, q); } }

/** A Romanesque shaft: a plinth, a base of two rings, the round shaft, a leafy bell under a square slab. `net`: the shaft cut all over in lozenges, so many rows of them. */
export function shaft(kit: MeshKit, x: number, z: number, r: number, y0: number, base: number, cap: number, top: number, { net = 0, sides = r < 0.1 ? 6 : 7, stone, caps }: { net?: number; sides?: number; stone?: string; caps?: string } = {}) {
  const keep = kit.material, w = r * 1.6, plinth = (base - y0) * 0.45;
  if (stone) kit.material = stone;
  const q = Math.PI / 4, c = Math.SQRT2;
  turned(kit, x, z, [[w * c, y0], [w * c, y0 + plinth]], 4, q);
  turned(kit, x, z, [[r * 1.55, y0 + plinth], [r * 1.55, y0 + plinth + (base - y0) * 0.2], [r * 1.15, y0 + plinth + (base - y0) * 0.38], [r, base]], sides);
  if (net) {
    const ring = (i: number) => Array.from({ length: 6 }, (_, k) => { const a = (k + (i % 2) / 2) / 6 * Math.PI * 2, y = base + (cap - base) * i / net; return v3(x + Math.cos(a) * r * 1.08, y, z + Math.sin(a) * r * 1.08); });
    for (let i = 0; i < net; i++) { const a = ring(i), b = ring(i + 1); for (let k = 0; k < 6; k++) { const j = (k + 1) % 6, m = (p: typeof a[0], q2: typeof a[0], s: typeof a[0]) => v3((p.x + q2.x + s.x) / 3 - x, 0, (p.z + q2.z + s.z) / 3 - z); if (i % 2) { kit.tri(a[k], a[j], b[j], m(a[k], a[j], b[j])); kit.tri(b[k], b[j], a[k], m(b[k], b[j], a[k])); } else { kit.tri(a[k], a[j], b[k], m(a[k], a[j], b[k])); kit.tri(b[k], b[j], a[j], m(b[k], b[j], a[j])); } } }
  } else turned(kit, x, z, [[r, base], [r, cap]], sides);
  if (caps) kit.material = caps;
  capital(kit, x, z, r, cap, top); kit.material = keep;
}
/** A capital: a ring, eight leaves that lean out to the corners, a square slab. */
export function capital(kit: MeshKit, x: number, z: number, r: number, y0: number, y1: number) {
  const h = y1 - y0, w = r * 1.75, ring = (q: number, y: number, corner = 1) => Array.from({ length: 8 }, (_, k) => { const a = k * Math.PI / 4 + Math.PI / 4, e = k % 2 ? 1 : corner; return v3(x + Math.cos(a) * q * e, y, z + Math.sin(a) * q * e); });
  const R = [ring(r * 1.25, y0), ring(r * 1.02, y0 + h * 0.12), ring(r * 1.32, y0 + h * 0.45, 1.12), ring(w * 0.96, y0 + h * 0.78, 1.34)];
  for (let i = 0; i + 1 < R.length; i++) for (let k = 0; k < 8; k++) { const j = (k + 1) % 8, a = R[i], b = R[i + 1]; kit.quad(a[k], a[j], b[j], b[k], v3((a[k].x + a[j].x) / 2 - x, (R[i][0].distanceTo(v3(x, a[0].y, z)) - R[i + 1][0].distanceTo(v3(x, b[0].y, z))) * 0.5, (a[k].z + a[j].z) / 2 - z)); }
  const q = Math.PI / 4; turned(kit, x, z, [[w * 1.2, y0 + h * 0.78], [w * Math.SQRT2, y0 + h * 0.84], [w * Math.SQRT2, y1]], 4, q);
}

/** A merlon on a wall's edge, 0.46 wide, 0.6 high, under a pointed cap whose edge stands out by 0.02. `d`: how far before the face; `slope`: on a buttress its foot widens with two shoulders to this half width. */
export function merlon(f: Facade, u: number, y: number, detail: Detail, d = 0, shoulder = 0) {
  if (detail === 2) return;
  const { kit, at } = f, w = 0.23, t = 0.45, h = 0.6, back = f.out.clone().negate(), side = at(1, 0, 0).sub(at(0, 0, 0)), ring = (e: number, yy: number, q = w) => [at(u - q - e, yy, d + e), at(u + q + e, yy, d + e), at(u + q + e, yy, d - t - e), at(u - q - e, yy, d - t - e)], outs = [f.out, side, back, side.clone().negate()];
  let low = y;
  if (shoulder) { const a = ring(0, y, shoulder), b = ring(0, y + 0.35); for (let k = 0; k < 4; k++) kit.quad(a[k], a[(k + 1) % 4], b[(k + 1) % 4], b[k], outs[k].clone().add(k % 2 ? UP : v3(0, 0, 0))); low = y + 0.35; }
  const a = ring(0, low), b = ring(0, y + h), c = detail ? b : ring(0.02, y + h + 0.015), tip = at(u, y + h + 0.3, d - t / 2);
  for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; kit.quad(a[k], a[j], b[j], b[k], outs[k]); if (!detail) kit.quad(b[k], b[j], c[j], c[k], DOWN); kit.tri(c[k], c[j], tip, outs[k].clone().add(UP)); }
}
/** From far off a row of merlons is a low wall as high as the middle of its teeth. */
export function battlement(f: Facade, u0: number, u1: number, y: number) { const { kit, at } = f, t = -0.45, h = 0.4; f.panel(u0, u1, y, y + h, 0); kit.quad(at(u0, y, t), at(u1, y, t), at(u1, y + h, t), at(u0, y + h, t), f.out.clone().negate()); kit.quad(at(u0, y + h, 0), at(u1, y + h, 0), at(u1, y + h, t), at(u0, y + h, t), UP); }

/** Where one stone gives way to another on a wall: block by block, up and down with the courses between `y0` and `y1`; the grey of age comes on in two shades. */
export function ragged(f: Facade, u0: number, u1: number, y0: number, y1: number, below: string, above: string) {
  const { kit } = f, keep = kit.material; if (below === above) { kit.material = below; f.panel(u0, u1, y0, y1, 0); kit.material = keep; return; }
  const n = Math.max(1, Math.round((u1 - u0) / 0.75)), rows = Math.max(1, Math.round((y1 - y0) / 0.33)), o = f.at(0, 0, 0), any = (a: number) => Math.abs(Math.sin((a + o.x * 3.1 + o.z * 1.7) * 12.9) * 43758.5) % 1, middle = above === 'stoneSeHigh' ? 'stoneSeMid' : above;
  for (let i = 0; i < n; i++) { const a = u0 + (u1 - u0) * i / n, b = u0 + (u1 - u0) * (i + 1) / n, p = Math.round(any(a) * 0.55 * rows), q = Math.round((0.45 + any(a + 0.37) * 0.55) * rows), at = (k: number) => y0 + (y1 - y0) * k / rows; for (const [from, to, m] of [[0, p, below], [p, Math.max(p, q), middle], [Math.max(p, q), rows, above]] as const) if (to > from) { kit.material = m; f.panel(a, b, at(from), at(to), 0); } }
  kit.material = keep;
}
/** A ring standing out of a wall. */
export function hoop(f: Facade, u: number, y: number, r: number, w: number, d: number, n = 12, base = 0) {
  const p = (k: number, q: number, e: number) => { const a = k / n * Math.PI * 2; return f.at(u + Math.cos(a) * q, y + Math.sin(a) * q, e); }, c = f.at(u, y, 0);
  for (let k = 0; k < n; k++) { const m = p(k + 0.5, 1, 0).sub(c); f.kit.quad(p(k, r, d), p(k + 1, r, d), p(k + 1, r + w, d), p(k, r + w, d), f.out); f.kit.quad(p(k, r + w, base), p(k + 1, r + w, base), p(k + 1, r + w, d), p(k, r + w, d), m); f.kit.quad(p(k, r, base), p(k + 1, r, base), p(k + 1, r, d), p(k, r, d), m.clone().negate()); }
}
