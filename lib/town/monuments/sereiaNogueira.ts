import { ShapeUtils, Vector2 } from 'three';
import { jet, ringJets } from '../flow.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import { bronze as cast } from './bronze.ts';
import * as stone from './nogueiraCast.ts';
import { facade, v3, type Detail, type Facade, type MeshKit } from './modernParts.ts';

// Fonte da Nogueira, the wall of the triton at the head of the canons' stair (ticket 195, dossiers/triton.md).
// Every size here was read off three photographs through their cameras (the card of about 1905 with two women, the card of a boy at the basin, a telephoto of
// 27 April 2009), set to the LiDAR of 2024, good to 3 cm on the wall. u: from the axis to the viewer's right, y: up from the floor of the court, d: out from the wall.
const triton = cast(stone.triton), beard = cast(stone.beard), stump = cast(stone.stump), dolphin = cast(stone.dolphin), tails = cast(stone.tails), moss = cast(stone.moss), virgin = cast(stone.virgin), veil = cast(stone.veil), grotto = cast(stone.grotto);
type P = readonly [number, number];
const UP = v3(0, 1, 0), TURN = 2 * Math.PI, sides = [-1, 1] as const;

/** A line through the given points, `n` steps to a stretch. */
const curve = (p: readonly P[], n: number): P[] => p.flatMap((b, i) => {
  if (i === p.length - 1) return [b];
  const c = p[i + 1], a = p[i - 1] ?? b, e = p[i + 2] ?? c;
  return Array.from({ length: n }, (_, k): P => {
    const t = k / n, at = (j: 0 | 1) => b[j] + t * (c[j] - a[j]) / 2 + t * t * (a[j] - 2.5 * b[j] + 2 * c[j] - e[j] / 2) + t * t * t * (1.5 * (b[j] - c[j]) + (e[j] - a[j]) / 2);
    return [at(0), at(1)];
  });
});
/** A slab with any outline, from `rear` to `face`; the same on the other side of the axis with s = -1. */
function plate(f: Facade, s: number, outline: readonly P[], rear: number, face: number, back = rear < 0) {
  const { kit, at, out } = f, way = Math.sign(ShapeUtils.area(outline.map(([u, y]) => new Vector2(u, y))));
  for (const [a, b, c] of ShapeUtils.triangulateShape(outline.map(([u, y]) => new Vector2(u, y)), [])) {
    const p = (i: number, d: number) => at(s * outline[i][0], outline[i][1], d);
    kit.tri(p(a, face), p(b, face), p(c, face), out); if (back) kit.tri(p(a, rear), p(b, rear), p(c, rear), out.clone().negate());
  }
  outline.forEach(([u, y], i) => { const [v, h] = outline[(i + 1) % outline.length]; kit.quad(at(s * u, y, rear), at(s * v, h, rear), at(s * v, h, face), at(s * u, y, face), at(s * (h - y) * way, (u - v) * way, 0).sub(at(0, 0, 0))); });
}
/** A strip `w` wide under a line, lying on the face. */
function strip(f: Facade, s: number, line: readonly P[], w: number, rear: number, face: number, back = false) {
  const inner = line.map(([u, y], i): P => { const a = line[i - 1] ?? line[i], b = line[i + 1] ?? line[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [u + w * (b[1] - a[1]) / l, y - w * (b[0] - a[0]) / l]; });
  for (let i = 1; i < line.length; i++) plate(f, s, [line[i - 1], line[i], inner[i], inner[i - 1]], rear, face, back);
}

/** the plan of the low pool of the court, a quarter of it: it steps in towards its four lobes */
const POOL: readonly P[] = [[0, 1.29], [0.2, 1.275], [0.38, 1.21], [0.39, 1.08], [0.53, 1.04], [0.55, 0.9], [0.73, 0.82], [0.75, 0.67], [0.99, 0.56], [1, 0]];
const POOL_AT = 3.82;
export function pool(kit: MeshKit, x: number, y: number, z: number, detail: Detail, play: boolean) {
  const q = detail === 2 ? POOL.filter((_, i) => [0, 2, 8, 9].includes(i)) : POOL, half = [...q, ...q.slice(0, -1).reverse().map(([u, w]): P => [u, -w])], ring = [...half, ...half.slice(1, -1).reverse().map(([u, w]): P => [-u, w])];
  const p = (i: number, h: number, inset = 0) => { const [u, w] = ring[i % ring.length], r = Math.hypot(u, w); return v3(x + u * (1 - inset / r), y + h, z + w * (1 - inset / r)); };
  for (let i = 0; i < ring.length; i++) {
    const out = p(i, 0).add(p(i + 1, 0)).multiplyScalar(0.5).sub(v3(x, y, z));
    kit.material = 'stone'; kit.quad(p(i, -0.1), p(i + 1, -0.1), p(i + 1, 0.12), p(i, 0.12), out); kit.quad(p(i, 0.12), p(i + 1, 0.12), p(i + 1, 0.12, 0.1), p(i, 0.12, 0.1), UP); kit.quad(p(i, 0.12, 0.1), p(i + 1, 0.12, 0.1), p(i + 1, 0, 0.1), p(i, 0, 0.1), out.negate());
    kit.material = 'water'; kit.tri(v3(x, y + 0.05, z), p(i, 0.05, 0.09), p(i + 1, 0.05, 0.09), UP);
  }
  if (detail === 2) return;
  kit.material = 'stoneDark'; turned(kit, x, z, [[0.17, y], [0.11, y + 0.07], [0.13, y + 0.13], [0.24, y + 0.235], [0.27, y + 0.26], [0.22, y + 0.255], [0.12, y + 0.19]], detail ? 8 : 16);
  if (play) ringJets(kit, x, z, 4, [0.05, y + 0.2], [0.46, y + 0.05], 0.16, 0.5, 0.014);
}

/** The bowl of rough stone against the wall: a shallow trough between the two outcrops, its lip sagging to the middle. */
export const BOWL = { half: 0.76, water: 0.455, /** how far the lip stands out, at a part of the half width */ out: (t: number) => 0.585 - 0.33 * t * t };
function bowl(f: Facade, y: number, detail: Detail) {
  const { kit, at } = f, n = [36, 14, 6][detail], noise = (i: number, j: number) => { const t = i / n * 9; return detail === 2 ? 0 : 0.34 * Math.sin(1.9 * t + 1.3 * j) * Math.cos(0.8 * j + t) + 0.22 * Math.sin(4.3 * t - 2.1 * j) + 0.14 * Math.sin(7.7 * t + 3.4 * j); };
  const rows: readonly P[] = [[-0.15, -0.05], [-0.12, 0.08], [-0.055, 0.2], [-0.012, 0.33], [0, 0.45], [-0.004, 0.5], [-0.03, 0.512], [-0.06, 0.495], [-0.085, 0.38]];
  const p = (i: number, j: number) => { const t = i / n * 2 - 1, [d, h] = rows[j], g = j < 5 ? noise(i, j) : 0, lip = j > 3 && j < 8; return at(t * (BOWL.half + d * 0.6), y + h + (lip ? 0.03 * t * t + 0.018 * noise(i, 9) + 0.01 * Math.sin(5 * t) : 0) + 0.02 * g, Math.max(0.02, BOWL.out(t) + d + 0.022 * g + (lip ? 0.012 * noise(i, 7) : 0))); };
  const stride = n + 1, points = rows.flatMap((_, j) => Array.from({ length: stride }, (_, i) => p(i, j))), faces: number[] = [];
  for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < n; i++) { const a = j * stride + i, b = a + stride; faces.push(a, a + 1, b + 1, a, b + 1, b); }
  kit.material = 'stoneSeFoot'; kit.smoothSurface(points, new Uint16Array(faces));
  kit.material = 'water';
  for (let i = 0; i < 12; i++) { const w = (k: number, d: number) => { const t = k / 6 - 1; return at(t * 0.72, y + BOWL.water, d ? BOWL.out(t) - 0.055 : 0); }; kit.quad(w(i, 0), w(i + 1, 0), w(i + 1, 1), w(i, 1), UP); }
}

/** A square pier with a tall pyramid on a waisted neck. */
export function obelisk(kit: MeshKit, x: number, z: number, half: number, foot: number, top: number, neck: number, tall: number, detail: Detail, broken = false) {
  kit.material = 'stoneOld'; kit.box(x, z, foot, top, half, half); const r = Math.SQRT2, a = half / 0.205;
  kit.material = 'stone'; if (detail === 2) { turned(kit, x, z, [[0.17 * r * a, top], [0.12 * r * a, top + neck], [0.2 * r * a, top + neck + 0.05], [0, top + neck + tall]], 4, Math.PI / 4); return; }
  turned(kit, x, z, [[half * r + 0.02, top - 0.035], [half * r + 0.02, top + 0.012], [0.185 * r * a, top + 0.02], [0.17 * r * a, top + neck * 0.2], [0.128 * r * a, top + neck * 0.5], [0.112 * r * a, top + neck * 0.75], [0.11 * r * a, top + neck * 0.97], ...broken ? [[0.06 * r, top + neck + 0.06] as [number, number]] : [[0.2 * r * a, top + neck] as [number, number], [0.2 * r * a, top + neck + 0.05] as [number, number], [0.055 * r * a, top + neck + tall * 0.985] as [number, number], [0, top + neck + tall] as [number, number]]], 4, Math.PI / 4);
}

/** The great urn on the crest of a wing, with its cone of leaves. */
function urn(kit: MeshKit, x: number, z: number, y: number, detail: Detail) {
  const n = [18, 8, 5][detail]; kit.material = 'stone';
  turned(kit, x, z, detail === 2 ? [[0.17, y - 0.1], [0.07, y + 0.22], [0.15, y + 0.6], [0.24, y + 0.67], [0.1, y + 0.85], [0.18, y + 1.05], [0, y + 1.39]] : [[0.175, y - 0.1], [0.175, y + 0.02], [0.14, y + 0.045], [0.085, y + 0.14], [0.066, y + 0.2], [0.066, y + 0.225], [0.105, y + 0.245], [0.105, y + 0.275], [0.082, y + 0.29], [0.125, y + 0.38], [0.15, y + 0.54], [0.155, y + 0.61], [0.19, y + 0.63], [0.245, y + 0.65], [0.245, y + 0.675], [0.16, y + 0.73], [0.1, y + 0.8], [0.088, y + 0.845], [0.125, y + 0.865], [0.125, y + 0.9], [0.1, y + 0.9], [0.14, y + 1.0], [0.11, y + 1.2], [0, y + 1.38]], n);
  if (!detail) for (let row = 0; row < 3; row++) for (let i = 0; i < 8; i++) { const a = (i + row / 2) * TURN / 8, r = 0.135 - 0.03 * row, h = y + 0.91 + 0.13 * row, e = (q: number) => [x + q * Math.cos(a), z + q * Math.sin(a)] as const, [u, w] = e(r), [u1, w1] = e(r + 0.035), [u2, w2] = e(r - 0.005); kit.chord([v3(u, h, w), v3(u1, h + 0.1, w1), v3(u2, h + 0.21, w2)], (k) => [0.07, 0.062, 0.012][k]); }
}

/** The shrine over the spring: niche, pilasters, order, segmental pediment, the waisted stem with its basket, and the two curling wings. */
function shrine(f: Facade, y: number, detail: Detail, worn: boolean) {
  const { kit, at } = f, near = detail === 0, far = detail === 2, n = [14, 8, 4][detail], R = -0.7, m = near ? 5 : far ? 1 : 2;
  const slab = (l: number, r: number, b: number, t: number, rear: number, face: number) => plate(f, 1, [[l, y + b], [r, y + b], [r, y + t], [l, y + t]], rear, face), both = (l: number, r: number, b: number, t: number, rear: number, face: number) => { for (const s of sides) slab(Math.min(s * l, s * r), Math.max(s * l, s * r), b, t, rear, face); };
  const up = (p: readonly P[]) => p.map(([u, h]): P => [u, y + h]);
  // the bay of the niche: a round recess with a half dome
  const hole = { u: 0, half: 0.32, y0: y + 2.55, spring: y + 3.66, rise: 0.32 }, arc = 2 * Math.ceil(n / 2);
  kit.material = 'limeSand';
  if (far) { slab(-0.73, 0.73, 2.18, 4.32, R, 0); kit.material = 'stoneDark'; f.fill(hole, 0.01, 4); } else {
    f.wall(-0.73, 0.73, y + 2.18, y + 4.32, [hole], arc); for (const s of sides) kit.quad(at(s * 0.73, y + 2.18, R), at(s * 0.73, y + 4.32, R), at(s * 0.73, y + 4.32, 0), at(s * 0.73, y + 2.18, 0), at(s, 0, 0).sub(at(0, 0, 0)));
    kit.quad(at(-0.73, y + 2.18, R), at(0.73, y + 2.18, R), at(0.73, y + 4.32, R), at(-0.73, y + 4.32, R), f.out.clone().negate());
    const deep = 0.42, q = (i: number, h: number) => at(-0.32 * Math.cos(i * Math.PI / arc), h, -deep * Math.sin(i * Math.PI / arc));
    kit.material = 'stoneDark'; const rows = arc / 2, d = (i: number, j: number) => { const t = j / rows * Math.PI / 2, a = i * Math.PI / arc; return at(-0.32 * Math.cos(a) * Math.cos(t), hole.spring + 0.32 * Math.sin(t), -deep * Math.sin(a) * Math.cos(t)); }, mid = at(0, hole.spring, 0.2), ring: number[] = [], pts = [...Array.from({ length: arc + 1 }, (_, i) => q(i, hole.y0)), ...Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: arc + 1 }, (_, i) => d(i, j))).flat()];
    for (let j = 0; j <= rows; j++) for (let i = 0; i < arc; i++) { const a = j * (arc + 1) + i, b = a + arc + 1, e = (j < rows ? [[a, a + 1, b + 1], [a, b + 1, b]] : [[a, a + 1, b]]); for (const [u, v, w] of e) { const c = pts[v].clone().sub(pts[u]).cross(pts[w].clone().sub(pts[u])), flip = c.dot(mid.clone().setY(Math.min(hole.spring, pts[u].y)).sub(pts[u])) < 0; if (c.lengthSq() > 1e-12) ring.push(...(flip ? [u, w, v] : [u, v, w])); } }
    kit.smoothSurface(pts, new Uint16Array(ring)); kit.fan(Array.from({ length: arc + 1 }, (_, i) => q(i, hole.y0)), UP);
    kit.material = 'stone'; f.surround(hole, 0.065, 0.045, arc); slab(-0.385, 0.385, 2.5, 2.55, 0, 0.1); slab(-0.36, 0.36, 2.455, 2.5, 0, 0.06);
    // the panel over it, its lower edge stepping down on both sides, and the little key
    if (near) { plate(f, 1, up([[-0.38, 4.07], [-0.28, 4.07], [-0.24, 4.1], [0.24, 4.1], [0.28, 4.07], [0.38, 4.07], [0.38, 4.285], [-0.38, 4.285]]), 0, 0.022); plate(f, 1, up([[-0.035, 3.965], [0.035, 3.965], [0.05, 4.05], [-0.05, 4.05]]), 0, 0.075); }
    // a low drum on a wide foot for the Virgin
    const c = at(0, 0, -0.16); turned(kit, c.x, c.z, [[0.255, y + 2.55], [0.25, y + 2.575], [0.215, y + 2.615], [0.195, y + 2.625], [0.2, y + 2.67], [0.21, y + 2.68]], near ? 20 : 8);
  }
  // plinth and pilasters, a narrow one behind each
  kit.material = 'stone'; both(0.415, 0.635, 2.18, 4.16, 0, 0.13);
  if (!far) { both(0.635, 0.735, 2.18, 4.16, R, 0.05); both(0.4, 0.65, 2.18, 2.235, 0, 0.145); slab(-0.67, 0.67, 2.145, 2.19, 0, 0.17); both(0.735, 1.36, 2.18, 2.255, -0.02, 0.05); }
  // capitals, architrave, frieze, cornice: all break forward over the pilasters
  if (far) { slab(-0.72, 0.72, 4.16, 4.62, R, 0.16); slab(-0.93, 0.93, 4.62, 4.71, R, 0.25); } else {
    for (const [b, t, o] of near ? [[4.155, 4.185, 0.02], [4.215, 4.245, 0.03], [4.245, 4.31, 0.05]] as const : [[4.155, 4.31, 0.04]] as const) { both(0.415 - o, 0.635 + o, b, t, 0, 0.13 + o); both(0.635 + o, 0.735 + o, b, t, R, 0.05 + o); }
    slab(-0.76, 0.76, 4.31, 4.435, R, 0.08); both(0.385, 0.665, 4.31, 4.395, 0, 0.175); both(0.37, 0.68, 4.395, 4.435, 0, 0.2); if (near) slab(-0.78, 0.78, 4.395, 4.435, R, 0.105);
    slab(-0.735, 0.735, 4.435, 4.6, R, 0.045); both(0.42, 0.635, 4.435, 4.6, 0, 0.12);
    slab(-0.84, 0.84, 4.59, 4.645, R, 0.16); slab(-0.95, 0.95, 4.645, 4.7, R, 0.255); slab(-0.97, 0.97, 4.7, 4.725, R, 0.275); if (near) slab(-0.3, 0.3, 4.645, 4.727, 0, 0.3);
  }
  // segmental pediment before a low attic
  const bow = (half: number, foot: number, top: number, k: number) => { const r = (half * half + (top - foot) ** 2) / (2 * (top - foot)), a = Math.asin(half / r); return Array.from({ length: k + 1 }, (_, i): P => { const t = -a + 2 * a * i / k; return [r * Math.sin(t), y + top - r + r * Math.cos(t)]; }); }, k = [16, 8, 4][detail];
  kit.material = 'limeSand'; slab(-0.79, 0.79, 4.72, 5.2, R, -0.14); plate(f, 1, [...bow(0.76, 4.72, 5.06, k)].reverse(), -0.14, 0.05);
  kit.material = 'stone';
  { const o = bow(0.83, 4.725, 5.12, k), i = bow(0.71, 4.725, 5.035, k); for (let j = 0; j < k; j++) plate(f, 1, [i[j], i[j + 1], o[j + 1], o[j]], -0.14, 0.2, false); if (near) { const e = bow(0.865, 4.725, 5.145, k); for (let j = 0; j < k; j++) plate(f, 1, [o[j], o[j + 1], e[j + 1], e[j]], -0.14, 0.245, false); } }
  // the stem: concave, its basket of flutes, the cone on top
  const stem = curve([[0.37, 5.19], [0.28, 5.27], [0.222, 5.4], [0.184, 5.58], [0.165, 5.8]], m); kit.material = 'limeSand';
  plate(f, 1, up([...stem, ...stem.map(([u, h]): P => [-u, h]).reverse()]), -0.42, -0.1);
  kit.material = 'stone'; if (near) for (const s of sides) strip(f, s, up(stem).reverse(), -0.035, -0.11, -0.075, true);
  const c = at(0, 0, -0.26), sq = Math.SQRT2, B = (r: number, h: number): [number, number] => [r * sq, y + h];
  turned(kit, c.x, c.z, [B(0.172, 5.79), B(0.172, 5.82), B(0.16, 5.83), B(0.19, 5.94), B(0.225, 6.02), B(0.245, 6.03), B(0.245, 6.065), B(0.12, 6.08)], 4, Math.PI / 4);
  if (near) for (let i = 0; i < 7; i++) for (const [dx, dz, px, pz] of [[1, 0, 0, 1], [0, 1, 1, 0], [0, 1, -1, 0]] as const) { const t = (i - 3) / 3.4, g = (r: number, h: number) => v3(c.x + (dx * t + px) * r, y + h, c.z + (dz * t + pz) * r); kit.beam(g(0.168, 5.835), g(0.228, 6.02), 0.032, 0.022, v3(px, 0, pz)); }
  turned(kit, c.x, c.z, [[0.125, y + 6.07], [0.118, y + 6.12], [0.066, y + 6.2], [0.066, y + 6.235], [0.105, y + 6.3], [0.132, y + 6.41], [0.122, y + 6.55], [0.07, y + 6.7], [0, y + 6.82]], [14, 7, 4][detail]);
  for (const s of sides) {
    // the two small urns of the pediment, of which only the blocks were left in 2009
    kit.material = 'stone'; slab(s * 0.555 - 0.115, s * 0.555 + 0.115, 4.95, 5.33, -0.33, -0.1);
    if (!far) slab(s * 0.555 - 0.155, s * 0.555 + 0.155, 5.33, 5.37, -0.37, -0.06);
    const v = at(s * 0.555, 0, -0.215); if (!worn) turned(kit, v.x, v.z, far ? [[0.14, y + 5.33], [0.05, y + 5.6], [0.14, y + 5.85], [0, y + 6.15]] : [[0.15, y + 5.37], [0.15, y + 5.42], [0.1, y + 5.45], [0.062, y + 5.56], [0.055, y + 5.61], [0.085, y + 5.63], [0.095, y + 5.8], [0.15, y + 5.83], [0.15, y + 5.855], [0.08, y + 5.92], [0.045, y + 5.99], [0.06, y + 6.04], [0, y + 6.15]], near ? 12 : 6);
    // the ear beside the capital, rolled up at its head
    plate(f, s, up(far ? [[0.73, 3.77], [0.88, 3.77], [0.95, 4.2], [0.73, 4.33]] : [[0.73, 3.77], [0.885, 3.77], ...curve([[0.9, 3.9], [0.937, 4.08], [0.95, 4.2], [0.918, 4.295], [0.84, 4.33]], m), [0.73, 4.33]]), R + 0.1, 0.03);
    if (near) { const e = Array.from({ length: 13 }, (_, i) => { const a = i * 0.72, r = 0.088 - 0.0062 * i; return at(s * (0.838 + r * Math.sin(a)), y + 4.235 + r * Math.cos(a), 0.035); }); for (let i = 0; i < 12; i++) kit.beam(e[i], e[i + 1], 0.02, 0.034, f.out); const g = curve([[0.855, 3.79], [0.873, 3.95], [0.91, 4.12]], 3); for (let i = 1; i < g.length; i++) kit.beam(at(s * g[i - 1][0], y + g[i - 1][1], 0.035), at(s * g[i][0], y + g[i][1], 0.035), 0.016, 0.024, f.out); }
    // the haunch sweeping down from it
    const sweep = curve([[1.36, 2.6], [1.17, 2.652], [1.03, 2.79], [0.925, 3.0], [0.855, 3.235], [0.826, 3.48], [0.815, 3.77]], m);
    kit.material = 'limeSand'; plate(f, s, up([[0.73, 2.18], [1.36, 2.18], ...sweep, [0.73, 3.77]]), R, 0);
    kit.material = 'stone'; if (!far) { strip(f, s, up(sweep), -0.085, -0.02, 0.03); if (near) { slab(Math.min(s * 0.735, s * 0.9), Math.max(s * 0.735, s * 0.9), 2.85, 2.868, 0, 0.022); slab(Math.min(s * 1.325, s * 1.36), Math.max(s * 1.325, s * 1.36), 2.255, 2.53, 0, 0.028); } }
    // the wing: it climbs again to a peak under a rolling coping
    const climb = curve([[1.34, 2.598], [1.55, 2.648], [1.7, 2.745], [1.775, 2.87]], m), fall = curve([[1.83, 2.945], [1.92, 2.915], [2.03, 2.83], [2.17, 2.715], [2.35, 2.66]], m);
    kit.material = 'limeSand'; plate(f, s, up([[1.36, 2.18], [2.35, 2.18], ...[...fall].reverse(), ...[...climb].reverse().slice(0, -1), [1.36, 2.6]]), R + 0.05, -0.045);
    kit.material = 'stone'; if (!far) plate(f, s, up([[1.4, 2.305], [2.22, 2.305], [2.22, 2.42], ...curve([[2.12, 2.47], [1.98, 2.57], [1.87, 2.66], [1.76, 2.58], [1.6, 2.52], [1.4, 2.5]], near ? 3 : 1)]), -0.045, -0.022);
    const cope = curve([[1.69, 2.94], [1.75, 2.975], [1.83, 2.985], [1.92, 2.945], [2.03, 2.86], [2.17, 2.745], [2.33, 2.69], [2.5, 2.69]], far ? 1 : 3);
    strip(f, s, up(cope), 0.042, R - 0.02, 0.07, true); if (!far) strip(f, s, up(cope.slice(1, -2).map(([u, h]): P => [u, h - 0.04])), 0.04, R + 0.02, 0.02, true);
    for (const [e, h] of [[2.5, 2.669], [1.7, 2.93]] as const) kit.quad(at(s * e, y + h - 0.021, R - 0.02), at(s * e, y + h + 0.021, R - 0.02), at(s * e, y + h + 0.021, 0.07), at(s * e, y + h - 0.021, 0.07), at(s * (e > 2 ? 1 : -1), 0, 0).sub(at(0, 0, 0)));
    kit.quad(at(s * 1.7, y + 2.908, R), at(s * 2.5, y + 2.648, R), at(s * 2.5, y + 2.69, R), at(s * 1.7, y + 2.95, R), f.out.clone().negate());
    // the right-hand urn stood about 1905 and was gone in 2009
    const t = at(s * 2.1, 0, -0.3); if (!worn || s < 0) { slab(s * 2.1 - 0.15, s * 2.1 + 0.15, 2.66, 2.94, -0.45, -0.15); urn(kit, t.x, t.z, y + 2.99, detail); }
    if (far) continue;
    // under the cornice: the block below each pilaster on its roll, the apron with its arch and three drops
    both(0.42, 0.66, 1.86, 2.15, 0, 0.16); kit.material = 'limeSand';
    plate(f, s, up([[0.66, 2.07], [0.66, 1.66], [0.76, 1.7], ...curve([[0.83, 1.79], [0.92, 1.915], [1.05, 1.975], [1.15, 1.935], [1.2, 1.855]], near ? 3 : 1), [1.37, 1.855], [1.37, 2.07]]), 0, 0.06);
    kit.material = 'stone'; { const g = at(s * 0.535, 0, 0.0), N = near ? 16 : 8, o = (r: number, a: number, d: number) => at(s * (0.535 + r * Math.sin(a)), y + 1.765 + r * Math.cos(a), d); void g; for (let i = 0; i < N; i++) { const a = i * TURN / N, b = (i + 1) * TURN / N; kit.quad(o(0.098, a, 0), o(0.098, b, 0), o(0.098, b, 0.12), o(0.098, a, 0.12), o(1, (a + b) / 2, 0).sub(o(0, 0, 0))); kit.tri(o(0, 0, 0.12), o(0.098, a, 0.12), o(0.098, b, 0.12), f.out); } if (near) for (let i = 0; i < 20; i++) { const e = (j: number) => o(0.088 - 0.0038 * j, j * 0.66, 0.125); kit.beam(e(i), e(i + 1), 0.017, 0.03, f.out); } }
    if (near) for (let i = 0; i < 3; i++) { const g = at(s * (1.232 + 0.055 * i), 0, 0.03); turned(kit, g.x, g.z, [[0.027, y + 1.765], [0.01, y + 1.856]], 6, 0, 'open'); kit.fan(Array.from({ length: 6 }, (_, j) => v3(g.x + 0.027 * Math.cos(j * TURN / 6), y + 1.765, g.z + 0.027 * Math.sin(j * TURN / 6))), v3(0, -1, 0)); }
  }
}

/** The whole court of the spring. `low`: where its walls end below. */
export function nogueira(kit: MeshKit, x: number, y: number, z: number, low: number, detail: Detail, year: number) {
  const f = facade(kit, x, z, 0, 1), { at } = f, near = detail === 0, far = detail === 2;
  // by the photograph of April 2009 the right-hand obelisk and urn were gone, and the little urns; when, no source says
  const worn = year >= 2009;
  const block = (u0: number, u1: number, b: number, t: number, w0: number, w1: number) => kit.box(x + (u0 + u1) / 2, z + (w0 + w1) / 2, y + b, y + t, Math.abs(u1 - u0) / 2, (w1 - w0) / 2);
  kit.material = 'gravel'; kit.box(x, z + 4.3, low, y, 3.72, 4.3);
  // the wall, pebble-dashed, under a flat coping
  kit.material = 'rubbleDark'; kit.box(x, z - 0.35, low, y + 2.06, 4.05, 0.35); kit.material = 'stoneOld'; block(-4.05, 4.05, 2.06, 2.18, -0.74, 0.075);
  for (const s of sides) {
    kit.material = 'stoneOld'; block(s * 3.69, s * 4.05, low - y, 1.02, 0, 8.5); block(s * 2.66, s * 3.9, low - y, 1.07, 8.2, 8.5); kit.material = 'stone'; block(s * 3.66, s * 4.08, 1.02, 1.08, 0, 8.52); block(s * 2.66, s * 3.9, 1.07, 1.13, 8.17, 8.53);
    // the benches round the court, and their facing of tiles on the side walls, gone by 2009
    kit.material = 'foot'; block(s * 3.17, s * 3.69, -0.1, 0.36, 0, 8.2); block(s * 0.95, s * 3.17, -0.1, 0.36, 0, 0.5); kit.material = 'stone'; block(s * 3.12, s * 3.69, 0.36, 0.42, 0, 8.2); block(s * 0.95, s * 3.12, 0.36, 0.42, 0, 0.56);
    if (!worn && !far) { const g = facade(kit, x + s * 3.69, z + 4, -s, 0); kit.material = 'azulejoStraw'; g.panel(-3.5, 3.9, y + 0.42, y + 1.02, 0.012); }
    // obelisks: on the wall and at the mouth of the court
    const rear = at(s * 3.83, 0, 0.24), fore = at(s * 2.46, 0, 8.4); kit.material = 'stoneOld'; kit.box(rear.x, rear.z, low, y + 2.1, 0.21, 0.24); kit.material = 'stone'; kit.box(rear.x, rear.z, y + 2.06, y + 2.18, 0.24, 0.275);
    if (!worn || s < 0) obelisk(kit, rear.x, rear.z, 0.205, y + 2.18, y + 3.0, 0.22, 1.42, detail, worn); obelisk(kit, fore.x, fore.z, 0.205, low, y + 1.14, 0.34, 1.14, detail);
    // a star of dark stones let into the pebbles on either side
    if (near) { kit.material = 'stoneDark'; for (let i = 0; i < 10; i++) { const a = i * TURN / 10 + 0.2, r = i % 2 ? 0.3 : 0.36, p = (q: number, b: number, d: number) => at(s * 2.45 + q * Math.cos(b), y + 1.26 + q * Math.sin(b), d); kit.tri(p(0.05, a - 0.9, 0.01), p(r * 0.6, a - 0.16, 0.012), p(r, a, 0.008), f.out); const ridge = p(r * 0.5, a, 0.05); for (const e of [-1, 1]) { kit.tri(p(0.03, a, 0.03), p(r * 0.55, a + e * 0.19, 0.004), ridge, f.out); kit.tri(p(r, a, 0.006), p(r * 0.55, a + e * 0.19, 0.004), ridge, f.out); } } }
  }
  pool(kit, x, y, z + POOL_AT, detail, near);
  shrine(f, y, detail, worn);
  bowl(f, y, detail);
  const base = v3(x, y, z), seat = v3(x, y + 2.68, z - 0.16);
  grotto(kit, base, detail, 'tufa'); tails(kit, base, detail, 'limeWarm'); dolphin(kit, base, detail, 'limeWarm'); moss(kit, base, detail, 'moss'); triton(kit, base, detail, 'carvedAnca'); virgin(kit, seat, detail, 'limeSand');
  // his head was struck off before December 2007, hers between April 2009 and March 2015
  (year < 2007 ? beard : stump)(kit, base, detail, 'carvedAnca'); if (year < 2012) veil(kit, seat, detail, 'limeSand');
  if (near) jet(kit, at(0.069, y + 0.868, 0.275), at(0.103, y + BOWL.water, 0.37), 0.09, 0.012, 0.024);
}
