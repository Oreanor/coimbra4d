import type * as THREE from 'three';
import { thick, turned } from '../../../src/world3d/landmarks/parts.ts';
import { steepRoof } from '../../../src/world3d/landmarks/gothic.ts';
import { body, knob, rope } from './cruzCarving.ts';
import { boxFaces, facade, front, v3, window, type Box, type Detail, type Facade, type MeshKit, type Row, type Skin } from './modernParts.ts';

/*
 * What the groups of Portugal dos Pequenitos share: blocks, battlements and roofs in the frame of the park, and the ornaments its photographs repeat (commons-209, gaps2-70, gaps2-71):
 * ribbed onion domes, sentry boxes, shields with the cross of Christ, twisted pinnacles, figures.
 */
export const STONE: Skin = { wall: 'stoneOld', trim: 'stone', roof: 'tileOld' }, WHITE: Skin = { wall: 'white', trim: 'stone', roof: 'tileOld' }, PALE: Skin = { wall: 'marble', trim: 'stone', roof: 'tileOld' };
export const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
type V3 = THREE.Vector3;
export const slit = (y: number, h: number, w = 0.24, more: Partial<Row> = {}) => window(y, h, w, { frame: 0.09, bars: [1, 1], rise: w, ...more });

/** The tools of one group: its walls begin at `foot`, its corner of the frame at (u0, v1). */
export function group(kit: MeshKit, detail: Detail, foot: number, u0: number, v1: number) {
  const to = ([a, b, c, d]: Box): Box => [a - u0, b - v1, c - u0, d - v1];
  const deck = ([a, b, c, d]: Box, y: number) => kit.quad(v3(a, y, b), v3(c, y, b), v3(c, y, d), v3(a, y, d), UP);
  /** Four walls and a flat top; `rows` on the sides named (south, east, north, west). */
  const block = (box: Box, top: number, skin: Skin, rows: Partial<Record<'s' | 'e' | 'n' | 'w', readonly Row[]>> = {}, roof: string | null = skin.wall, step = 1.8, from = foot) => {
    const b = to(box);
    boxFaces(kit, ...b).forEach(({ f, half }, i) => front(f, -half, half, from, top, rows[(['s', 'e', 'n', 'w'] as const)[i]] ?? [], skin, detail, { step, cellar: false, far: 2, inset: 0.14 }));
    if (roof) { kit.material = roof; deck(b, top); }
    if (from !== foot && from > 0 && detail < 2) { kit.material = skin.wall; kit.quad(v3(b[0], from, b[1]), v3(b[2], from, b[1]), v3(b[2], from, b[3]), v3(b[0], from, b[3]), v3(0, -1, 0)); }
  };
  /** Merlons along the rim of a box: 0.36 m wide, as in the photographs of the court. */
  const merlons = (box: Box, y: number, high = 0.45, sides = 'senw', matter = 'stone') => {
    if (detail === 2) return;
    const [a, b, c, d] = to(box), t = 0.11; kit.material = matter;
    for (const s of sides) {
      const long = s === 's' || s === 'n', l = long ? c - a : d - b, n = Math.max(2, Math.round(l / (detail ? 1.5 : 0.75)));
      for (let i = 0; i < n; i++) {
        const m = (long ? a : b) + 0.2 + (l - 0.4) * i / (n - 1), x = long ? m : s === 'e' ? c - t : a + t, z = long ? s === 's' ? d - t : b + t : m;
        kit.box(x, z, y - 0.02, y + high, long ? 0.18 : t, long ? t : 0.18, [false, true]);
      }
    }
  };
  /** A tiled roof with a ridge, its two gables closed. */
  const tiled = (box: Box, eaves: number, ridge: number, long: 'x' | 'z', skin: Skin, e = 0.12) => {
    const drop = e ? 0.04 : 0, [a, b, c, d] = to(box), x = long === 'z' ? e : 0, z = long === 'x' ? e : 0, mx = (a + c) / 2, mz = (b + d) / 2;
    kit.material = skin.roof; steepRoof(kit, a - x, b - z, c + x, d + z, eaves - drop, ridge, long);
    kit.material = skin.wall;
    if (long === 'z') for (const [w, s] of [[b, -1], [d, 1]]) kit.tri(v3(a - x, eaves - drop, w), v3(c + x, eaves - drop, w), v3(mx, ridge, w), v3(0, 0, s));
    else for (const [w, s] of [[a, -1], [c, 1]]) kit.tri(v3(w, eaves - drop, b - z), v3(w, eaves - drop, d + z), v3(w, ridge, mz), v3(s, 0, 0));
    if (e && detail === 0) { // the underside of the eaves
      const y = eaves - 0.05, down = v3(0, -1, 0);
      if (long === 'z') { kit.quad(v3(a - x, y, b), v3(a, y, b), v3(a, y, d), v3(a - x, y, d), down); kit.quad(v3(c, y, b), v3(c + x, y, b), v3(c + x, y, d), v3(c, y, d), down); }
      else { kit.quad(v3(a, y, b - z), v3(c, y, b - z), v3(c, y, b), v3(a, y, b), down); kit.quad(v3(a, y, d), v3(c, y, d), v3(c, y, d + z), v3(a, y, d + z), down); }
    }
  };
  /** A block under one plane, `low` and `high` on two opposite sides. */
  const lean = (box: Box, low: number, high: number, up: 'e' | 's' | 'n', skin: Skin, rows: readonly Row[] = []) => {
    const [a, b, c, d] = to(box), y = (x: number, z: number) => low + (high - low) * (up === 'e' ? (x - a) / (c - a) : up === 's' ? (z - b) / (d - b) : (d - z) / (d - b));
    boxFaces(kit, a, b, c, d).forEach(({ f, half }) => {
      const p = f.at(-half, 0, 0), q = f.at(half, 0, 0), l = y(p.x, p.z), r = y(q.x, q.z), m = Math.min(l, r);
      front(f, -half, half, foot, m, rows, skin, detail, { step: 2.4, cellar: false, far: 2, inset: 0.14 }); kit.material = skin.wall;
      if (l > m + 0.01) kit.tri(f.at(-half, m, 0), f.at(half, m, 0), f.at(-half, l, 0), f.out);
      if (r > m + 0.01) kit.tri(f.at(-half, m, 0), f.at(half, m, 0), f.at(half, r, 0), f.out);
    });
    kit.material = skin.roof; kit.quad(v3(a, y(a, b), b), v3(c, y(c, b), b), v3(c, y(c, d), d), v3(a, y(a, d), d), UP);
  };
  const round = (u: number, v: number, profile: [number, number][], matter: string, n = [16, 10, 6][detail], turn = 0) => { kit.material = matter; turned(kit, u - u0, v - v1, profile, n, turn); };
  /** A pyramid on a square tower. */
  const spire = (u: number, v: number, half: number, y: number, high: number, matter: string) => round(u, v, [[half * Math.SQRT2, y], [0, y + high]], matter, 4, Math.PI / 4);
  return { to, block, merlons, tiled, lean, round, spire, deck };
}

/** Small battlements along a face, `n` of them, corner stones at both ends; the wall behind is `d` thick. */
export function crest(f: Facade, u0: number, u1: number, y: number, h: number, n: number, d: number, detail: Detail) {
  const k = detail === 2 ? Math.max(2, Math.round(n / 2)) : n, p = (u1 - u0) / (k * 1.6 - 0.6); for (let i = 0; i < k; i++) thick(f, u0 + i * 1.6 * p, u0 + (i * 1.6 + 1) * p, y - 0.02, y + h, -d, 0);
}
/** A face between two places, seen from the right hand of the way from `a` to `b`: u runs from -half to half along it. */
export function face(kit: MeshKit, a: readonly [number, number], b: readonly [number, number]) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { f: facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -(b[1] - a[1]) / l, (b[0] - a[0]) / l), half: l / 2 };
}
/** The four faces of a square whose first face looks to (nx, nz), `half` from its middle; the next ones follow counter-clockwise. */
export const square = (kit: MeshKit, x: number, z: number, nx: number, nz: number, half: number) =>
  [[nx, nz], [nz, -nx], [-nx, -nz], [-nz, nx]].map(([a, b]) => facade(kit, x + a * half, z + b * half, a, b));
/** A square block set askew. */
export function skew(kit: MeshKit, x: number, z: number, nx: number, nz: number, half: number, y0: number, y1: number, top = true, bottom = false) {
  const F = square(kit, x, z, nx, nz, half); for (const f of F) f.panel(-half, half, y0, y1, 0);
  const p = (y: number) => F.map(f => f.at(-half, y, 0)); if (top) kit.fan(p(y1), UP); if (bottom) kit.fan(p(y0), DOWN);
}

/** A ribbed onion dome with two balls on it: `r` its foot, `h` to its crown; the balls go half as high again. */
export function dome(kit: MeshKit, x: number, z: number, y: number, r: number, h: number, detail: Detail) {
  if (detail) { turned(kit, x, z, [[r * 1.15, y], [r * 1.02, y + h * 0.4], [r * 0.5, y + h * 0.88], [r * 0.1, y + h], [0, y + h * 1.45]], detail === 1 ? 8 : 5); return; }
  const n = 28, ring = (t: number, k: number, rib: number) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, q = r * k * (i % 2 ? 1 - rib : 1 + rib); return v3(x + Math.cos(a) * q, y + h * t, z + Math.sin(a) * q); });
  turned(kit, x, z, [[r, y - 0.02], [r * 1.18, y + h * 0.03], [r * 1.18, y + h * 0.09], [r, y + h * 0.13]], 14, 0, 'open');
  const P = ([[0.1, 1.02, 0.03], [0.36, 1.02, 0.035], [0.6, 0.86, 0.04], [0.78, 0.6, 0.04], [0.9, 0.34, 0.03]] as const).map(([t, k, rib]) => ring(t, k, rib)); for (let i = 0; i + 1 < P.length; i++) kit.loft(P[i], P[i + 1]);
  turned(kit, x, z, [[r * 0.3, y + h * 0.84], [r * 0.34, y + h * 0.9], [r * 0.3, y + h * 1.02], [r * 0.1, y + h * 1.04]], 10);
  for (const [q, b] of [[1.14, 0.24], [1.36, 0.17]] as const) bud(kit, x, y + h * q, z, b * r, b * r * 1.1); turned(kit, x, z, [[r * 0.05, y + h * 1.44], [0, y + h * 1.56]], 4);
}
/** A round bud of leaf, or a ball. */
export function bud(kit: MeshKit, x: number, y: number, z: number, r: number, h = r, turn = 0) { turned(kit, x, z, [[r * 0.1, y - h], [r * 0.8, y - h * 0.55], [r, y], [r * 0.8, y + h * 0.55], [0, y + h]], 6, turn); }

/** A sentry box on a low wall whose rope moulding is at `y`: a cup that narrows to a leafy boss on the ground, the round room, the dome. `nx`, `nz`: where its window looks. */
export function sentry(kit: MeshKit, x: number, z: number, nx: number, nz: number, detail: Detail, foot: number, y: number) {
  const n = [16, 8, 5][detail], r = 0.37, top = y + 1.02; kit.material = 'marble';
  turned(kit, x, z, detail === 2 ? [[0.2, foot], [r, y], [r, top]] : [[0.1, foot], [0.1, y - 0.8], [0.2, y - 0.74], [0.25, y - 0.62], [0.24, y - 0.56], [0.22, y - 0.52], [0.3, y - 0.12], [0.36, y - 0.06], [r + 0.06, y], [r + 0.06, y + 0.06], [r, y + 0.09], [r, top]], n);
  if (!detail) { kit.material = 'stone'; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; knob(kit, x + Math.cos(a) * 0.21, y - 0.66, z + Math.sin(a) * 0.21, 0.06, 0.07); } }
  kit.material = 'stoneDark'; dome(kit, x, z, top, 0.41, 0.6, detail);
  if (detail) return;
  const f = facade(kit, x, z, nx, nz); kit.material = 'dark'; f.fill({ u: 0, half: 0.06, y0: y + 0.77, spring: y + 0.93, rise: 0.06 }, r + 0.006, 5);
  for (const e of [-2.2, -0.75, 0.75, 2.2]) for (const t of [-0.1, 0.1]) { const g = facade(kit, x, z, nx * Math.cos(e + t) - nz * Math.sin(e + t), nx * Math.sin(e + t) + nz * Math.cos(e + t)); kit.tri(g.at(-0.03, y + 0.12, r + 0.006), g.at(0.03, y + 0.12, r + 0.006), g.at(0, y + 0.21, r + 0.006), g.out); }
}

/** A shield of stone set upright on a wall, flat above and round below, with the cross of Christ on it. */
export function plaque(f: Facade, u: number, y0: number, y1: number, w: number, d0: number, d1: number, detail: Detail) {
  const { kit } = f, h = w / 2, m = Math.min(y1 - 0.05, y0 + h), n = detail ? 3 : 6, line: [number, number][] = [[-h, y1], ...Array.from({ length: n + 1 }, (_, i): [number, number] => { const a = Math.PI + i / n * Math.PI; return [Math.cos(a) * h, m + Math.sin(a) * (m - y0)]; }), [h, y1]];
  kit.fan(line.map(([a, y]) => f.at(u + a, y, d1)), f.out); kit.fan(line.map(([a, y]) => f.at(u + a, y, d0)), f.out.clone().negate());
  line.forEach((p, i) => { const q = line[(i + 1) % line.length], a = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2; kit.quad(f.at(u + p[0], p[1], d0), f.at(u + q[0], q[1], d0), f.at(u + q[0], q[1], d1), f.at(u + p[0], p[1], d1), f.at(a, y - (y0 + y1) / 2 + 0.001, 0).sub(f.at(0, 0, 0))); });
  if (detail) return;
  const c = (y0 + y1) / 2 + 0.02, t = w * 0.075, b = w * 0.38, e = d1 + 0.022, bar = (a0: number, a1: number, b0: number, b1: number) => f.block(u + a0, u + a1, b0, b1, d1, e);
  bar(-t, t, c - b, c + b); for (const s of [-1, 1]) { bar(s > 0 ? t : -b, s > 0 ? b : -t, c - t, c + t); bar(-t * 2, t * 2, s > 0 ? c + b : c - b - t, s > 0 ? c + b + t : c - b); bar(s > 0 ? b : -b - t, s > 0 ? b + t : -b, c - t * 2, c + t * 2); }
}

/** A square shaft turned about itself: the pinnacles over the walls of diamond stones, the columns of the doorways. */
export function twisted(kit: MeshKit, x: number, z: number, y0: number, y1: number, r0: number, r1: number, detail: Detail, turns = 1) {
  const n = detail ? 2 : Math.max(4, Math.round(turns * 8)), ring = (i: number) => Array.from({ length: 4 }, (_, k) => { const t = i / n, a = (k / 4 + (detail ? 0 : t * turns)) * Math.PI * 2, r = r0 + (r1 - r0) * t; return v3(x + Math.cos(a) * r, y0 + (y1 - y0) * t, z + Math.sin(a) * r); });
  for (let i = 0; i < n; i++) kit.loft(ring(i), ring(i + 1));
}
/** A column twisted like a rope of `lobes` strands. */
export function cable(kit: MeshKit, x: number, z: number, y0: number, y1: number, r0: number, r1: number, turns: number, detail: Detail, lobes = 3) {
  if (detail) { turned(kit, x, z, [[r0, y0], [r1, y1]], detail === 1 ? 6 : 4); return; }
  const n = lobes * 4, m = Math.max(3, Math.round(Math.abs(turns) * 14)), ring = (i: number) => { const t = i / m, r = r0 + (r1 - r0) * t; return Array.from({ length: n }, (_, k) => { const a = k / n * Math.PI * 2, q = r * (0.9 + 0.13 * Math.cos(k / 4 * Math.PI * 2)), b = a + t * turns * Math.PI * 2; return v3(x + Math.cos(b) * q, y0 + (y1 - y0) * t, z + Math.sin(b) * q); }); };
  for (let i = 0; i < m; i++) kit.loft(ring(i), ring(i + 1));
}
/** Such a pinnacle: a collar, a slender spiral cone, a flower of stone leaves. */
export function pinnacle(kit: MeshKit, x: number, z: number, y: number, h: number, detail: Detail) {
  const n = [10, 6, 4][detail]; if (detail === 2) { turned(kit, x, z, [[0.13, y], [0, y + h]], 4, Math.PI / 4); return; }
  turned(kit, x, z, [[0.13, y], [0.17, y + h * 0.03], [0.17, y + h * 0.08], [0.13, y + h * 0.11], [0.15, y + h * 0.15], [0.1, y + h * 0.18]], n); cable(kit, x, z, y + h * 0.17, y + h * 0.71, 0.105, 0.062, 0.8, detail, 4);
  if (detail) { turned(kit, x, z, [[0.06, y + h * 0.7], [0.16, y + h * 0.8], [0.09, y + h * 0.9], [0, y + h]], 6); return; }
  turned(kit, x, z, [[0.06, y + h * 0.69], [0.09, y + h * 0.71], [0.09, y + h * 0.74], [0.06, y + h * 0.76], [0.05, y + h * 0.9]], 8); bud(kit, x, y + h * 0.93, z, 0.06, 0.09);
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; bud(kit, x + Math.cos(a) * 0.12, y + h * 0.85, z + Math.sin(a) * 0.12, 0.062, 0.07); bud(kit, x + Math.cos(a + 0.8) * 0.075, y + h * 0.79, z + Math.sin(a + 0.8) * 0.075, 0.05); }
}
/** A pinnacle of the west: a niche with a saint under tiers of stone leaves, each smaller than the one below. */
export function leafed(kit: MeshKit, x: number, z: number, y: number, h: number, nx: number, nz: number, saint: boolean, detail: Detail) {
  if (detail === 2) { turned(kit, x, z, [[0.2, y], [0.18, y + h * 0.5], [0, y + h]], 4); return; }
  const n = detail ? 5 : 8, base = kit.material, r = 0.26, low = y + h * 0.44; kit.material = 'marble';
  turned(kit, x - nx * 0.09, z - nz * 0.09, [[0.15, y], [0.15, low]], n); kit.material = base;
  if (!detail) { for (const s of [-1, 1]) turned(kit, x + nx * 0.1 - nz * s * 0.17, z + nz * 0.1 + nx * s * 0.17, [[0.035, y], [0.03, low]], 5); if (saint) { kit.material = 'marble'; person(kit, x + nx * 0.1, z + nz * 0.1, y + 0.04, h * 0.34, Math.atan2(nx, nz), 'still', 0); kit.material = base; } }
  const tiers = [[1, 0.02, 0.09], [0.86, 0.17, 0.08], [0.7, 0.32, 0.07], [0.54, 0.47, 0.06], [0.38, 0.62, 0.05]] as const, up = h - (low - y), prof: [number, number][] = [[r * 0.7, low]];
  for (const [k, q] of tiers) prof.push([r * k * 0.82, low + up * q], [r * k * (detail ? 1 : 0.86), low + up * (q + 0.05)], [r * k * 0.6, low + up * (q + 0.1)]);
  prof.push([r * 0.12, low + up * 0.82], [0, y + h]); turned(kit, x, z, prof, n);
  if (detail) return;
  for (const [k, q, b] of tiers) for (let i = 0; i < 8; i++) { const a = (i + (q > 0.3 && q < 0.5 ? 0.5 : 0)) / 8 * Math.PI * 2; if (k < 0.5 && i % 2) continue; bud(kit, x + Math.cos(a) * r * k * 0.92, low + up * (q + (i % 2 ? 0.02 : 0.055)), z + Math.sin(a) * r * k * 0.92, b * (i % 2 ? 0.62 : 0.8), b * 0.8); }
  for (const [a, u, b] of [[0, 0.84, 0.05], [Math.PI, 0.84, 0.05], [Math.PI / 2, 0.84, 0.05], [-Math.PI / 2, 0.84, 0.05], [0, 0.95, 0]] as const) bud(kit, x + (b ? Math.cos(a) * 0.075 : 0), low + up * u, z + (b ? Math.sin(a) * 0.075 : 0), 0.045);
}
/** A rope moulding round a square set askew, or along any line of places. */
export function ropes(kit: MeshKit, line: readonly V3[], r: number, detail: Detail, closed = false) {
  for (let i = 0; i + (closed ? 0 : 1) < line.length; i++) { const a = line[i], b = line[(i + 1) % line.length]; if (detail === 0) rope(kit, a, b, r, 0.34); else kit.beam(a, b, r * 1.6, r * 1.6, UP, [!closed, !closed]); }
}

/** A limb or a trunk: oval rings along a line of places, `wide` the way of their first radius. */
export function tube(kit: MeshKit, line: readonly V3[], radii: readonly (readonly [number, number])[], wide: V3, n: number) {
  const rings = line.map((p, i) => { const d = line[Math.min(line.length - 1, i + 1)].clone().sub(line[Math.max(0, i - 1)]).normalize(), s = wide.clone().addScaledVector(d, -wide.dot(d)).normalize(), t = d.clone().cross(s); return Array.from({ length: n }, (_, k) => { const a = (k + 0.5) / n * Math.PI * 2; return p.clone().addScaledVector(s, Math.cos(a) * radii[i][0]).addScaledVector(t, Math.sin(a) * radii[i][1]); }); });
  for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < n; k++) { const j = (k + 1) % n, P = [rings[i][k], rings[i][j], rings[i + 1][j], rings[i + 1][k]]; kit.quad(P[0], P[1], P[2], P[3], P[0].clone().add(P[1]).add(P[2]).add(P[3]).multiplyScalar(0.25).sub(line[i].clone().add(line[i + 1]).multiplyScalar(0.5))); }
  kit.fan(rings[0], line[0].clone().sub(line[1])); kit.fan(rings[rings.length - 1], line[line.length - 1].clone().sub(line[line.length - 2]));
}
export type Pose = 'still' | 'crowning' | 'raised' | 'lying' | 'seated';
/**
 * A figure in a long robe, `h` tall standing, looking to `turn` (0: +z). The pose and few large folds, no portrait: `still`, a hand on the breast and one on a staff; `crowning`, both arms held out with
 * wreaths, as Glory on the arch of Rua Augusta; `raised`, one arm up; `lying`, on one elbow with the legs to its right hand (`side` -1: to its left), as the rivers of that arch;
 * `seated`, with wings, turned to the outer side.
 */
export function person(kit: MeshKit, x: number, z: number, y: number, h: number, turn: number, pose: Pose, detail: Detail, side = 1) {
  const c = Math.cos(turn), s = Math.sin(turn), at = (u: number, t: number, w: number) => v3(x + (u * c + w * s) * h, y + t * h, z + (w * c - u * s) * h), across = v3(c, 0, -s), n = [8, 6, 4][detail];
  const limb = (p: [number, number, number][], r: number[]) => tube(kit, p.map(q => at(...q)), r.map(q => [q * h, q * h] as const), Math.abs(p[1][0] - p[0][0]) > 0.08 ? v3(s, 0, c) : across, detail ? 4 : 6);
  if (pose === 'lying') {
    const k = side, P = (u: number, t: number, w: number): [number, number, number] => [u * k, t, w], put = (q: [number, number, number][], r: [number, number][]) => tube(kit, q.map(p => at(...p)), r.map(([a, b]) => [a * h, b * h] as const), v3(s, 0, c), n);
    put([P(-0.02, 0.1, 0), P(-0.1, 0.26, 0.01), P(-0.19, 0.42, 0.02), P(-0.23, 0.5, 0.02)], [[0.13, 0.12], [0.115, 0.1], [0.14, 0.1], [0.05, 0.05]]); put([P(-0.23, 0.48, 0.03), P(-0.25, 0.56, 0.04), P(-0.27, 0.65, 0.05)], [[0.045, 0.045], [0.066, 0.07], [0.03, 0.03]]);
    put([P(-0.04, 0.1, 0.02), P(0.24, 0.17, 0.05), P(0.42, 0.09, 0.05), P(0.66, 0.05, 0.05)], [[0.13, 0.11], [0.11, 0.09], [0.085, 0.075], [0.05, 0.045]]);
    if (detail < 2) { limb([P(-0.2, 0.43, 0.13), P(-0.34, 0.26, 0.15), P(-0.36, 0.04, 0.16)], [0.045, 0.04, 0.035]); limb([P(-0.18, 0.42, -0.1), P(-0.02, 0.34, -0.12), P(0.14, 0.26, -0.02)], [0.045, 0.036, 0.03]); }
    return;
  }
  if (pose === 'seated') { // about two thirds of `h` tall; knees and one hand to `side`, the wings behind the shoulders
    const k = side, P = (u: number, t: number, w: number) => at(u * k, t, w), put = (q: THREE.Vector3[], r: [number, number][]) => tube(kit, q, r.map(([a, b]) => [a * h, b * h] as const), v3(s, 0, c), n);
    put([P(0.02, 0.08, 0), P(0.01, 0.26, 0), P(-0.03, 0.42, 0.01), P(-0.05, 0.5, 0.02)], [[0.14, 0.14], [0.11, 0.1], [0.12, 0.085], [0.045, 0.045]]); put([P(-0.05, 0.48, 0.03), P(-0.045, 0.565, 0.04), P(-0.04, 0.65, 0.05)], [[0.045, 0.045], [0.068, 0.062], [0.03, 0.03]]);
    put([P(-0.02, 0.12, 0.05), P(0.16, 0.2, 0.12), P(0.2, 0.02, 0.16)], [[0.12, 0.1], [0.085, 0.08], [0.08, 0.06]]);
    if (detail < 2) { limb([[k * 0.05, 0.42, 0.09], [k * 0.17, 0.32, 0.12], [k * 0.22, 0.24, 0.16]], [0.042, 0.036, 0.03]); limb([[-k * 0.12, 0.42, 0.02], [-k * 0.17, 0.3, 0.05], [-k * 0.1, 0.2, 0.1]], [0.042, 0.036, 0.03]);
      for (const e of [-1, 1]) { const w = ([[0.03, 0.3], [0.12, 0.2], [0.2, 0.34], [0.23, 0.56], [0.19, 0.76], [0.13, 0.82], [0.06, 0.62]] as const).map(([u, t]) => at(e * u - k * 0.03, t, -0.1 - u * 0.35)), o = w.map(p => p.clone().add(v3(-s * 0.03 * h, 0, -c * 0.03 * h))); kit.fan(w, v3(s, 0, c)); kit.fan(o, v3(-s, 0, -c)); const m = w.reduce((a, p) => a.add(p), v3(0, 0, 0)).multiplyScalar(1 / w.length); w.forEach((p, i) => { const q = w[(i + 1) % w.length]; kit.quad(p, q, o[(i + 1) % w.length], o[i], p.clone().add(q).multiplyScalar(0.5).sub(m)); }); } }
    return;
  }
  body(kit, x, z, y, ([[0, 0.17, 0.13, 0, 0.2], [0.05, 0.165, 0.13, 0, 0.2], [0.3, 0.135, 0.11, 0.012, 0.18], [0.5, 0.122, 0.1, 0.012, 0.12], [0.61, 0.1, 0.08], [0.74, 0.135, 0.088], [0.8, 0.125, 0.074], [0.84, 0.048, 0.045], [0.87, 0.042, 0.044], [0.89, 0.056, 0.064, 0.012], [0.95, 0.056, 0.064, 0.012], [1, 0.018, 0.02]] as const).filter((_, i) => detail < 2 || i % 2 === 0).map(([a, b, d, e = 0, g = 0]) => [a * h, b * h, d * h, e * h, detail ? 0 : g] as const), detail ? 6 : 12, turn);
  if (detail === 2 && pose !== 'crowning') return;
  if (pose === 'crowning') { for (const q of [-1, 1]) { limb([[q * 0.11, 0.78, 0], [q * 0.27, 0.72, 0.04], [q * 0.41, 0.72, 0.09]], [0.045, 0.036, 0.026]); if (detail === 0) turned(kit, at(q * 0.44, 0, 0.1).x, at(q * 0.44, 0, 0.1).z, [[0.05 * h, y + 0.69 * h], [0.075 * h, y + 0.705 * h], [0.05 * h, y + 0.72 * h], [0.035 * h, y + 0.705 * h], [0.05 * h, y + 0.69 * h]], 7, 0, 'open'); } return; }
  if (pose === 'raised') { limb([[side * 0.12, 0.78, 0], [side * 0.2, 0.88, 0.06], [side * 0.17, 1.03, 0.09]], [0.045, 0.036, 0.028]); limb([[-side * 0.13, 0.77, 0], [-side * 0.18, 0.6, 0.03], [-side * 0.11, 0.5, 0.1]], [0.045, 0.038, 0.028]); return; }
  limb([[-side * 0.13, 0.77, 0], [-side * 0.17, 0.6, 0.05], [0, 0.63, 0.12]], [0.045, 0.038, 0.028]); limb([[side * 0.13, 0.77, 0], [side * 0.19, 0.6, 0.03], [side * 0.19, 0.55, 0.13]], [0.045, 0.038, 0.03]);
  if (detail === 0) kit.beam(at(side * 0.19, 0, 0.13), at(side * 0.19, 0.72, 0.13), 0.028 * h, 0.028 * h, UP, [false, true]);
}
/** A sphere of rings on a short foot, the badge of King Manuel. */
export function armillary(kit: MeshKit, x: number, y: number, z: number, r: number, detail: Detail) {
  if (!detail) { turned(kit, x, z, [[r * 0.5, y - r * 1.4], [r * 0.3, y - r * 1.05], [r * 0.38, y - r * 0.92], [r * 0.71, y - r * 0.71], [r * 0.94, y - r * 0.34], [r * 1.12, y - r * 0.12], [r * 1.12, y + r * 0.12], [r * 0.94, y + r * 0.34], [r * 0.71, y + r * 0.71], [r * 0.38, y + r * 0.92], [0, y + r]], 14); return; }
  turned(kit, x, z, [[r * 0.5, y - r * 1.35], [r * 0.3, y - r * 0.95], [r * 0.75, y - r * 0.7], [r, y - r * 0.12], [r * 1.12, y - r * 0.1], [r * 1.12, y + r * 0.1], [r, y + r * 0.12], [r * 0.7, y + r * 0.72], [0, y + r]], detail ? 6 : 10);
}
export { knob, thick, turned };
