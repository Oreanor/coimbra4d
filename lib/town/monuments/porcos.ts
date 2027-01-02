import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { upright } from '../glazing.ts';
import type { Ground, Monument } from '../city.ts';
import { facade, rail, v3, walling, type Detail, type Facade, type MeshKit } from './modernParts.ts';

// Santo Antoninho dos Porcos: the neo-Manueline house of the Ferreira d'Araújo family with its chapel (the 1920s), and what the maps have there before.
// The outline is the map's of today; every height, opening and ornament was measured off four photographs whose standpoints were worked out (two of 2018, two of
// about 1980: dossiers/santo-antoninho-dos-porcos.md), good to some 0.2 m. What no photograph shows, the little wing's back, is a plain wall.

type P2 = readonly [number, number];
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0), WALL = 'plaster', STONE = 'marble', SASH = 'shutter', TILE = 'tile', SOFFIT = 'tileOld';

/** From metres of the town and metres over the sea to the building's own frame. */
function frameIn(it: Monument) {
  const a = it.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), floor = it.floor ?? 0;
  return { p: (x: number, z: number): P2 => { const dx = x - it.at[0], dz = z - it.at[1]; return [dx * oz - dz * ox, dx * ox + dz * oz]; }, h: (y: number) => y - floor };
}
/** The face from `a` to `b`, left to right as seen from outside; `u` runs from `a`. */
function face(kit: MeshKit, a: P2, b: P2) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { f: facade(kit, a[0], a[1], -(b[1] - a[1]) / l, (b[0] - a[0]) / l), l, a, b };
}
type Face = ReturnType<typeof face>;
/** The lowest ground along a face, a metre down. */
const footAlong = (ground: Ground, { a, b }: Face) => Math.min(...[0, 0.33, 0.67, 1].map((t) => ground(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))) - 1;

type Hole = {
  /** its middle, half its width, its sill, the head or the spring of its arch, that arch's rise */
  u: number; w: number; y: number; t: number; rise?: number;
  /** how deep it goes and what closes it; none: a window, its sash all but flush with the wall, as every one of them is in the photographs */
  depth?: number; back?: string;
};
/** How far behind the wall a sash stands, m. */
const FLUSH = 0.045;
/** A wall with its holes, storey over storey: `rows` from the bottom up, each with the height it ends at and its holes from left to right. */
function pierced(f: Facade, u1: number, y0: number, rows: readonly { to: number; holes: readonly Hole[] }[], detail: Detail) {
  const { kit } = f, top = rows[rows.length - 1].to;
  kit.material = WALL;
  if (detail > 0) f.panel(0, u1, y0, top, 0);
  let y = y0;
  for (const { to, holes } of rows) {
    if (detail === 0) for (const [i, o] of holes.entries()) {
      const from = i ? (holes[i - 1].u + holes[i - 1].w + o.u - o.w) / 2 : 0, end = i + 1 < holes.length ? (o.u + o.w + holes[i + 1].u - holes[i + 1].w) / 2 : u1;
      kit.material = WALL;
      f.wall(from, end, y, to, [{ u: o.u, half: o.w, y0: o.y, spring: o.t, rise: o.rise ?? 0 }], 10, { depth: o.depth ?? FLUSH, reveal: o.depth ? WALL : STONE, back: o.back ?? 'glass' });
    }
    if (detail === 0 && !holes.length) { kit.material = WALL; f.panel(0, u1, y, to, 0); }
    if (detail === 1) for (const o of holes) { kit.material = o.back === WALL ? 'dark' : o.back ?? 'glass'; f.fill({ u: o.u, half: o.w, y0: o.y, spring: o.t, rise: o.rise ?? 0 }, 0.08, 3); }
    if (detail === 2) for (const [i, o] of holes.entries()) if (i % 2 === 0) { kit.material = 'glass'; f.panel(o.u - o.w * 1.3, o.u + o.w * 1.3, o.y, o.t + (o.rise ?? 0) * 0.6, 0.12); }
    if (detail === 0) for (const o of holes) if (!o.back) sash(f, o);
    y = to;
  }
}
/** Two leaves of ten panes under a fixed light of eight, white, in a dark green frame with a green bar between them: so the great window of the east in 2018, and the others as far as one can see. */
function sash(f: Facade, { u, w, y, t, rise = 0, depth = FLUSH }: Hole) {
  const d = -depth + 0.02, [a, b] = [u - w, u + w], bar = t - (t - y) * 0.3, { kit, panel } = f;
  if (rise) { kit.material = SASH; f.surround({ u, half: w - 0.05, y0: y, spring: t, rise: rise - 0.05 }, 0.05, d, 8, false); }
  kit.material = SASH;
  panel(a, a + 0.06, y, t, d); panel(b - 0.06, b, y, t, d); panel(a + 0.06, b - 0.06, y, y + 0.06, d); if (!rise) panel(a + 0.06, b - 0.06, t - 0.06, t, d);
  kit.material = 'white';
  const e = d + 0.01, [l, r] = [a + 0.06, b - 0.06], bow = { u, half: w - 0.05, spring: rise ? t : t - 0.06, rise: rise ? rise - 0.05 : 0 }, tall = (p: number, q: number) => upright(f, bow, 8, p, q, y + 0.06, e); // (under an arch up to the frame along it)
  for (const [p, q] of [[l, l + 0.06], [u - 0.06, u + 0.06], [r - 0.06, r]]) tall(p, q);
  for (const s of [-1, 1]) tall(u + s * w * 0.5 - 0.014, u + s * w * 0.5 + 0.014);
  panel(l, r, bar - 0.09, bar + 0.09, e + 0.005);
  for (const k of [0.2, 0.4, 0.6, 0.8]) panel(l, r, y + (bar - y) * k - 0.014, y + (bar - y) * k + 0.014, e);
  panel(l, r, (bar + t) / 2 - 0.014, (bar + t) / 2 + 0.014, e);
  kit.material = SASH; panel(l, r, bar - 0.035, bar + 0.035, e + 0.012);
}

/** Half of a keel arch from its foot to its tip, [out from the middle, over the foot]. */
const keel = (half: number, rise: number, n: number): P2[] => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, e = 1 - t;
  return [e * e * e * half + 3 * e * e * t * half * 1.02 + 3 * e * t * t * half * 0.2, 3 * e * e * t * rise * 0.6 + 3 * e * t * t * rise * 0.52 + t * t * t * rise];
});
/** A stone band between two curves ([u, y] each), standing `d` out. */
function band(f: Facade, inner: readonly P2[], outer: readonly P2[], d: number) {
  const { kit, at } = f;
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, b, c, e] = [inner[i], inner[i + 1], outer[i + 1], outer[i]], rise = at((e[0] + c[0]) / 2, (e[1] + c[1]) / 2, 0).sub(at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0));
    kit.quad(at(...a, d), at(...b, d), at(...c, d), at(...e, d), f.out);
    kit.quad(at(...e, 0), at(...c, 0), at(...c, d), at(...e, d), rise);
    kit.quad(at(...a, 0), at(...b, 0), at(...b, d), at(...a, d), rise.clone().negate());
  }
}
/** The keel arch over a door or a window with its leaves and its tall finial. */
function keelArch(f: Facade, u: number, y: number, half: number, rise: number, w: number, d: number, top: number, detail: Detail) {
  const n = detail === 0 ? 7 : 3, inner = keel(half, rise, n), outer = keel(half + w, rise + w * 1.5, n);
  for (const s of [-1, 1]) band(f, inner.map(([a, b]): P2 => [u + s * a, y + b]), outer.map(([a, b]): P2 => [u + s * a, y + b]), d);
  if (detail) return;
  const tip = y + rise + w * 1.5, p = f.at(u, 0, d * 0.5);
  turned(f.kit, p.x, p.z, [[0.05, tip - 0.1], [0.05, tip + (top - tip) * 0.3], [0.15, tip + (top - tip) * 0.5], [0.07, tip + (top - tip) * 0.68], [0.11, tip + (top - tip) * 0.82], [0, top]], 5);
  // the curled leaves on its back
  for (const s of [-1, 1]) for (const i of [2, 4]) { const [a, b] = outer[i], q = (x: number, h: number, o: number) => f.at(u + s * x, y + h, o); for (const [m, k] of [[-0.09, 0.09], [0.09, -0.09]] as const) f.kit.tri(q(a + m, b - 0.02, 0.02), q(a + k, b - 0.02, d + 0.03), q(a + 0.07, b + 0.17, d * 0.6), f.out.clone().multiplyScalar(m > 0 ? 1 : 0.2).add(UP)); }
}
/** A thin round shaft before the wall, with a ring at half its height unless told otherwise, on a bracket or on a foot. */
function shaft(f: Facade, u: number, y0: number, y1: number, r: number, d: number, detail: Detail, hung = false, ring = true) {
  if (detail) { f.panel(u - r, u + r, y0, y1, d); return; }
  const p = f.at(u, 0, d), m = (y0 + y1) / 2;
  turned(f.kit, p.x, p.z, [...(hung ? [[0, y0 - 0.26], [r * 1.9, y0 - 0.1]] as [number, number][] : [[r * 1.8, y0 - 0.02]] as [number, number][]), [r * 1.6, y0 + 0.08], [r, y0 + 0.12], ...(ring ? [[r, m - 0.06], [r * 1.6, m], [r, m + 0.06]] as [number, number][] : []), [r, y1 - 0.16], [r * 1.8, y1 - 0.02], [r * 1.8, y1 + 0.05]], 5, 0.3);
}
/** A stone rope: a bar of five sides twisted a little at every step. */
function rope(kit: MeshKit, a: ReturnType<typeof v3>, b: ReturnType<typeof v3>, r: number, side: ReturnType<typeof v3>, out: ReturnType<typeof v3>, detail: Detail) {
  const len = b.clone().sub(a).length(), n = detail ? 1 : Math.max(2, Math.round(len / 0.12));
  const ring = (i: number) => Array.from({ length: 5 }, (_, k) => { const t = k * Math.PI * 0.4 + i * Math.PI / 9; return a.clone().lerp(b, i / n).addScaledVector(side, Math.cos(t) * r).addScaledVector(out, Math.sin(t) * r); });
  for (let i = 0; i < n; i++) kit.loft(ring(i), ring(i + 1), [i === 0, i === n - 1]);
}
/** The hood over a lintel: a rope with its two ends turned down. */
function hood(f: Facade, u: number, half: number, y: number, detail: Detail) {
  if (detail === 2) return;
  const { kit, at } = f, along = at(1, 0, 0).sub(at(0, 0, 0));
  kit.material = STONE;
  rope(kit, at(u - half, y, 0.06), at(u + half, y, 0.06), 0.055, UP, f.out, detail);
  if (detail === 0) for (const s of [-1, 1]) rope(kit, at(u + s * half, y - 0.14, 0.06), at(u + s * half, y, 0.06), 0.05, along, f.out, detail);
}
/** Flat stone round a square window; `crest`: its lintel is carved into three low curves. */
function frame(f: Facade, { u, w, y, t }: Hole, detail: Detail, crest = true, wide = 0.13) {
  if (detail === 2) return;
  const { kit, panel } = f, d = 0.035;
  kit.material = STONE;
  panel(u - w - wide, u - w, y, t, d); panel(u + w, u + w + wide, y, t, d); panel(u - w - wide, u + w + wide, y - wide, y, d); panel(u - w - wide, u + w + wide, t, t + wide, d);
  if (!crest || detail) return;
  const k = keel(w * 0.5, 0.2, 4), top = t + wide;
  for (const s of [-1, 1]) {
    for (let i = 0; i + 1 < k.length; i++) kit.quad(f.at(u, top + k[i][1], d), f.at(u + s * k[i][0], top + k[i][1], d), f.at(u + s * k[i + 1][0], top + k[i + 1][1], d), f.at(u, top + k[i + 1][1], d), f.out);
    kit.tri(f.at(u + s * w * 0.5, top, d), f.at(u + s * (w + wide), top, d), f.at(u + s * w * 0.8, top + 0.1, d), f.out);
  }
}
/** A cross whose four arms widen to their ends, `r` from its middle to the end of an arm, standing from `d0` to `d1`; `back`: seen from behind too. */
function flared(f: Facade, u: number, y: number, r: number, d0: number, d1: number, back = false) {
  const { kit, at } = f, t = r * 0.16, w = r * 0.42, line: P2[] = [];
  for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]] as const) for (const [i, j] of [[t, -t], [r, -w], [r, w]] as const) line.push([a * i - b * j, b * i + a * j]);
  const m = at(u, y, (d0 + d1) / 2);
  for (const [i, a] of line.entries()) {
    const b = line[(i + 1) % line.length], q = ([x, h]: P2, d: number) => at(u + x, y + h, d);
    kit.tri(at(u, y, d1), q(a, d1), q(b, d1), f.out); if (back) kit.tri(at(u, y, d0), q(a, d0), q(b, d0), f.out.clone().negate());
    kit.quad(q(a, d0), q(b, d0), q(b, d1), q(a, d1), q([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], (d0 + d1) / 2).sub(m));
  }
}
/** A cross of Christ on its little shield. */
function badge(f: Facade, u: number, y: number, r: number, d: number, detail: Detail) {
  if (detail) return;
  const { kit, at } = f, n = 8, edge = Array.from({ length: n }, (_, k) => { const t = (k + 0.5) * Math.PI * 2 / n, q = k % 2 ? r : r * 0.86; return at(u + Math.cos(t) * q, y + Math.sin(t) * q, d); });
  kit.fan(edge, f.out);
  for (let k = 0; k < n; k++) { const a = edge[k], b = edge[(k + 1) % n], back = f.out.clone().multiplyScalar(-0.05); kit.quad(a, b, b.clone().add(back), a.clone().add(back), a.clone().add(b).multiplyScalar(0.5).sub(at(u, y, d))); }
  for (const [x, h] of [[r * 0.13, r * 0.62], [r * 0.62, r * 0.13]]) f.block(u - x, u + x, y - h, y + h, d, d + 0.03);
  for (const s of [-1, 1]) { f.panel(u - r * 0.28, u + r * 0.28, y + s * r * 0.56 - r * 0.08, y + s * r * 0.56 + r * 0.08, d + 0.03); f.panel(u + s * r * 0.56 - r * 0.08, u + s * r * 0.56 + r * 0.08, y - r * 0.28, y + r * 0.28, d + 0.03); }
}
/** A carved bracket that carries nothing, of which the walls have several. */
function boss(f: Facade, u: number, y: number, s: number, detail: Detail) {
  if (detail) return;
  f.kit.material = STONE;
  const p = f.at(u, 0, s * 0.35);
  turned(f.kit, p.x, p.z, [[0, y - s], [s * 0.5, y - s * 0.7], [s * 0.62, y - s * 0.25], [s * 0.9, y - s * 0.15], [s * 0.9, y + s * 0.12]], 6);
}

/** A bracket cut into `n` round lobes, each further in than the one over it: from `y1` down to `y0`, the uppermost `out` before the wall. */
function lobes(f: Facade, u0: number, u1: number, y0: number, y1: number, out: number, n: number, detail: Detail) {
  const { kit, at } = f, line: P2[] = [[out, y1]], step = (y1 - y0) / n, m = detail ? 1 : 4, side = at(1, 0, 0).sub(at(0, 0, 0));
  for (let i = 0; i < n; i++) { const from = out * (1 - i / n * 0.72), to = i + 1 < n ? out * (1 - (i + 1) / n * 0.72) * 0.86 : out * 0.1, top = y1 - i * step; for (let k = i ? 0 : 1; k <= m; k++) { const t = k / m; line.push([to + (from - to) * Math.sqrt(Math.max(0, 1 - t * t)), top - step * (0.25 + 0.75 * t)]); } }
  for (let i = 0; i + 1 < line.length; i++) {
    const [[a, p], [b, q]] = [line[i], line[i + 1]], face = f.out.clone().multiplyScalar(p - q).add(v3(0, b - a, 0));
    kit.quad(at(u0, p, a), at(u1, p, a), at(u1, q, b), at(u0, q, b), Math.abs(p - q) < 1e-6 ? DOWN : face);
    if (Math.abs(p - q) > 1e-6) for (const [u, s] of [[u0, -1], [u1, 1]] as const) kit.quad(at(u, p, 0), at(u, p, a), at(u, q, b), at(u, q, 0), side.clone().multiplyScalar(s));
  }
}
/** A covered balcony: brackets of lobes, a floor, a breast of stone, two posts under arches (scalloped over the street, plain over the lower road), its own small roof. */
function covered(f: Facade, a: number, b: number, floor: number, breast: number, head: number, eaves: number, out: number, solid: boolean, detail: Detail) {
  const { kit, at, block, panel } = f, side = at(1, 0, 0).sub(at(0, 0, 0)), m = (a + b) / 2;
  kit.material = STONE;
  if (detail === 2) { block(a, b, floor - 0.7, eaves, 0, out); return; }
  // what carries it: a bracket under each end, of three lobes to the south (2018), of four to the street (about 1980)
  for (const [u, s] of [[a, 1], [b, -1]] as const) lobes(f, Math.min(u, u + s * 0.34), Math.max(u, u + s * 0.34), solid ? floor - 1.26 : floor - 1.55, floor - 0.13, out * 0.94, solid ? 3 : 4, detail);
  block(a - 0.06, b + 0.06, floor - 0.13, floor, 0, out + (solid ? 0.1 : 0.05));
  const sides = [{ f, u0: a, u1: b, d: out }, ...[[a, -1], [b, 1]].map(([u, s]) => { const p = at(u, 0, s < 0 ? 0 : out), g = facade(kit, p.x, p.z, side.x * s, side.z * s); return { f: g, u0: 0, u1: out, d: 0 }; })];
  for (const { f: g, u0, u1, d } of sides) {
    const w = u1 - u0, c = (u0 + u1) / 2, long = w > 1.5, back = g.out.clone().negate(), both = (p: number, q: number, y0: number, y1: number) => { g.panel(p, q, y0, y1, d); kit.quad(g.at(p, y0, d - 0.12), g.at(q, y0, d - 0.12), g.at(q, y1, d - 0.12), g.at(p, y1, d - 0.12), back); };
    kit.material = STONE;
    if (solid || detail) both(u0, u1, floor, breast);
    else { both(u0, u1, floor, floor + 0.16); both(u0, u1, breast - 0.16, breast); const n = Math.max(2, Math.round(w / 0.24)); for (let i = 0; i < n; i++) { const u = u0 + (i + 0.5) * w / n; both(u - 0.05, u + 0.05, floor + 0.16, breast - 0.16); } }
    kit.quad(g.at(u0, breast, d + 0.04), g.at(u1, breast, d + 0.04), g.at(u1, breast, d - 0.16), g.at(u0, breast, d - 0.16), UP);
    if (detail) { kit.material = 'dark'; g.panel(u0 + 0.12, u1 - 0.12, breast + 0.05, head, d + 0.02); kit.material = STONE; g.panel(u0, u1, head, eaves, d + 0.02); continue; }
    if (solid) { g.block(u0, u1, breast - 0.12, breast, d, d + 0.05); g.block(u0, u1, floor + 0.05, floor + 0.26, d, d + 0.04); }
    // the arch over it: its edge cut into scallops
    const k = long ? 5 : 3, half = w / 2 - 0.1, line: P2[] = [];
    for (let i = 0; i < k; i++) for (let j = 0; j < 3; j++) { const t = (i + j / 3) / k, bump = solid ? 0 : Math.sin(Math.PI * j / 3) * 0.09; line.push([c - half + 2 * half * t, head - 0.34 + 0.34 * Math.sin(Math.PI * Math.min(1, Math.max(0, t))) + bump]); }
    line.push([c + half, head - 0.34]);
    for (let i = 0; i + 1 < line.length; i++) { const [p, q] = [line[i], line[i + 1]]; kit.quad(g.at(...p, d), g.at(...q, d), g.at(q[0], eaves, d), g.at(p[0], eaves, d), g.out); kit.quad(g.at(...p, d), g.at(...q, d), g.at(...q, d - 0.12), g.at(...p, d - 0.12), DOWN); kit.quad(g.at(...p, d - 0.12), g.at(...q, d - 0.12), g.at(q[0], eaves, d - 0.12), g.at(p[0], eaves, d - 0.12), back); }
    for (const [p, q] of [[u0, u0 + 0.1], [u1 - 0.1, u1]]) g.panel(p, q, head - 0.34, eaves, d);
  }
  if (detail === 0) for (const u of [a + 0.08, b - 0.08]) { const p = at(u, 0, out - 0.08); turned(kit, p.x, p.z, [[0.09, breast], [0.09, breast + 0.08], [0.055, breast + 0.14], [0.055, head - 0.52], [0.1, head - 0.4], [0.1, head - 0.33]], 6); }
  kit.material = TILE;
  const e = 0.24, [l, r, o] = [a - e, b + e, out + e], ridge = eaves + 0.34;
  kit.quad(at(l, eaves, o), at(r, eaves, o), at(r - o * 0.8, ridge, 0), at(l + o * 0.8, ridge, 0), f.out.clone().add(UP));
  for (const [u, s] of [[l, 1], [r, -1]] as const) kit.tri(at(u, eaves, o), at(u, eaves, 0), at(u + s * o * 0.8, ridge, 0), side.clone().multiplyScalar(-s).add(UP));
  kit.material = STONE; kit.quad(at(l, eaves - 0.01, 0), at(r, eaves - 0.01, 0), at(r, eaves - 0.01, o), at(l, eaves - 0.01, o), DOWN);
  if (detail === 0) { kit.material = 'glass'; panel(m - 0.4, m + 0.4, breast - 0.5, head - 0.25, 0.03); kit.material = SASH; for (const [p, q] of [[m - 0.46, m - 0.4], [m - 0.03, m + 0.03], [m + 0.4, m + 0.46]]) panel(p, q, breast - 0.5, head - 0.25, 0.04); }
}

/**
 * The open corner of the uppermost floor over the lower road (both photographs of 2018): an arch to the south, one to the west, a round column where they meet, behind
 * them a wall with a small window under the same course of tiles as outside. Of the arch to the west only a strip is seen, with the sky in it: its breadth is what is left
 * between the column and that wall. `s`: the south face, its u from the corner; `b`: the west one, its u to the corner.
 */
function openCorner(s: Face, b: Face, l: { u0: number; u1: number; y: number; t: number; rise: number; in: number; back: number }, wall: number) {
  const { kit } = s.f, lid = l.t + l.rise + 0.15, side = s.f.at(1, 0, 0).sub(s.f.at(0, 0, 0)), thick = 0.3;
  const arch = (f: Facade, u0: number, u1: number, rise: number) => {
    const n = 12, c = (u0 + u1) / 2, half = (u1 - u0) / 2, line = Array.from({ length: n + 1 }, (_, i): P2 => { const k = -Math.cos(Math.PI * i / n); return [c + k * half, l.t + rise * Math.sqrt(Math.max(0, 1 - k * k))]; }), back = f.out.clone().negate();
    for (let i = 0; i < n; i++) {
      const [p, q] = [line[i], line[i + 1]]; kit.material = WALL;
      kit.quad(f.at(...p, 0), f.at(...q, 0), f.at(q[0], wall, 0), f.at(p[0], wall, 0), f.out); kit.quad(f.at(...p, -thick), f.at(...q, -thick), f.at(q[0], lid, -thick), f.at(p[0], lid, -thick), back);
      kit.quad(f.at(...p, 0), f.at(...q, 0), f.at(...q, -thick), f.at(...p, -thick), f.at(c, l.t - 1, 0).sub(f.at((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0)));
    }
  };
  const w0 = b.l - l.back, w1 = b.l - 0.3, foot = l.y;
  arch(s.f, l.u0, l.u1, l.rise); arch(b.f, w0, w1, l.rise * 0.85);
  // over the column both walls come down to its capital
  for (const [f, p, q] of [[s.f, 0, l.u0], [b.f, w1, b.l]] as const) { kit.material = WALL; f.panel(p, q, l.t, wall, 0); kit.quad(f.at(p, l.t, 0), f.at(q, l.t, 0), f.at(q, l.t, -thick), f.at(p, l.t, -thick), DOWN); kit.quad(f.at(p, l.t, -thick), f.at(q, l.t, -thick), f.at(q, lid, -thick), f.at(p, lid, -thick), f.out.clone().negate()); }
  // within: the floor, the ceiling, the wall with its window, the end by the arch
  const at = s.f.at, inner = b.f.at(w0, 0, 0), v = inner.clone().sub(at(0, 0, 0)).dot(side), room = (y: number) => [at(l.u1, y, 0), at(0, y, 0), v3(inner.x, y, inner.z), at(l.u1, y, -l.in)];
  kit.material = 'paving'; kit.fan(room(foot), UP); kit.material = WALL; kit.fan(room(lid), DOWN);
  s.f.panel(v, l.u1, foot, lid, -l.in); kit.quad(at(l.u1, foot, 0), at(l.u1, foot, -l.in), at(l.u1, lid, -l.in), at(l.u1, lid, 0), side.clone().negate());
  kit.material = SOFFIT; s.f.panel(v, l.u1, l.t + 0.72, l.t + 0.77, 0.012 - l.in);
  const o: Hole = { u: s.l - 6, w: 0.4, y: foot + 0.35, t: foot + 1.1, depth: l.in + 0.005 }; kit.material = 'glass'; s.f.panel(o.u - o.w, o.u + o.w, o.y, o.t, 0.006 - l.in); sash(s.f, o);
  kit.material = STONE;
  const c = at(0.12, 0, -0.2); turned(kit, c.x, c.z, [[0.17, foot], [0.17, foot + 0.1], [0.12, foot + 0.17], [0.1, foot + 0.2], [0.1, l.t - 0.24], [0.13, l.t - 0.21], [0.11, l.t - 0.16], [0.18, l.t - 0.04], [0.18, l.t]], 8);
}

/** The plan moved `o` out of its walls, its corners mitred; the corners run left to right as seen from outside. `still`: a face that keeps its place, for another wall stands there. */
function wider(plan: readonly P2[], o: number, still?: (i: number) => boolean): P2[] {
  const n = plan.length, face = plan.map((a, i) => { const b = plan[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l, still?.(i) ? 0 : o] as const; });
  return plan.map((p, i) => { const [ax, az, p1] = face[(i + n - 1) % n], [bx, bz, p2] = face[i], d = ax * bz - az * bx; if (Math.abs(d) < 0.05) return [p[0] + ax * p1, p[1] + az * p1]; return [p[0] + (p1 * bz - p2 * az) / d, p[1] + (ax * p2 - bx * p1) / d]; });
}
/** From one course of the eaves to the next, and from the last of them to the edge of the roof, m. */
const ROW = 0.23, EDGE = 0.14, TILES = 0.23;
/** How far under the roof's edge its wall ends. */
const under = (rows: number) => rows * ROW + EDGE;
/**
 * The eaves as both photographs have them: courses of tiles laid in the wall, one or two, each a little further out, brown from below; over each a hollow
 * band limed with the wall, whose lower edge hangs in tongues between the tiles; at the top the ends of the roof's own tiles. `top`: that edge, `over` out of the wall. `swell`: on the face that begins at corner `i`, how much all this rises at a share `t` of its way.
 * Gives the roof's edge, face by face.
 */
function eavesRound(kit: MeshKit, plan: readonly P2[], top: number, over: number, rows: number, detail: Detail, swell?: { i: number; by: (t: number) => number }, skip?: (i: number) => boolean) {
  const edge = wider(plan, over, skip), n = plan.length, cuts = (i: number) => swell?.i === i && detail < 2 ? Array.from({ length: 13 }, (_, k) => k / 12) : [0, 1], rise = (i: number, t: number) => swell?.i === i && detail < 2 ? swell.by(t) : 0;
  const on = (ring: readonly P2[], i: number, t: number, y: number) => { const a = ring[i], b = ring[(i + 1) % n]; return v3(a[0] + (b[0] - a[0]) * t, y + rise(i, t), a[1] + (b[1] - a[1]) * t); };
  // (each step: how far out, how high, and what leads there from the one before)
  const steps: { o: number; y: number; of: string }[] = [{ o: 0, y: top - under(rows), of: WALL }];
  if (detail) steps.push({ o: over, y: top - 0.08, of: WALL });
  else for (let k = 0; k < rows; k++) {
    const y = top - under(rows - k), last = k === rows - 1, high = last ? ROW + EDGE - 0.07 : ROW, o = k * 0.18 + 0.08, far = last ? over - 0.04 : o + 0.1;
    steps.push({ o, y, of: SOFFIT }, { o: o + (far - o) * 0.25, y: y + high * 0.6, of: WALL }, { o: far, y: y + high, of: WALL });
    if (last) steps.push({ o: over, y: top - 0.07, of: SOFFIT });
  }
  steps.push({ o: over, y: top, of: TILE });
  const rings = steps.map((s) => wider(plan, s.o, skip));
  if (detail < 2) for (let i = 0; i < n; i++) {
    if (skip?.(i)) continue;
    const a = plan[i], b = plan[(i + 1) % n], out = v3(-(b[1] - a[1]), 0, b[0] - a[0]).normalize(), ts = cuts(i);
    for (let s = 0; s + 1 < steps.length; s++) {
      kit.material = steps[s + 1].of;
      for (let k = 0; k + 1 < ts.length; k++) kit.quad(on(rings[s], i, ts[k], steps[s].y), on(rings[s], i, ts[k + 1], steps[s].y), on(rings[s + 1], i, ts[k + 1], steps[s + 1].y), on(rings[s + 1], i, ts[k], steps[s + 1].y), out.clone().multiplyScalar(steps[s + 1].y - steps[s].y).add(v3(0, steps[s].o - steps[s + 1].o, 0)));
    }
    if (detail) continue;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(len / TILES)), q = (r: number, t: number, y: number, d = 0.004) => on(rings[r], i, t, steps[r].y + y).addScaledVector(out, d);
    for (let k = 0; k < m; k++) {
      const [p0, p1] = [k / m, (k + 1) / m], w = (p1 - p0) * 0.28;
      kit.material = WALL; for (let r = 1; r < 3 * rows; r += 3) kit.quad(q(r, p0, 0), q(r, p0 + w, -0.055), q(r, p1 - w, -0.055), q(r, p1, 0), out);
      const r = steps.length - 1, c = w * 0.35; kit.material = TILE; kit.quad(q(r, p0 + c, -0.05, 0.02), q(r, p1 - c, -0.05, 0.02), q(r, p1 - w, 0.06, 0.02), q(r, p0 + w, 0.06, 0.02), out);
    }
  }
  // where a run of eaves ends against a wall that stands there already, its end is closed
  if (skip && detail < 2) for (let i = 0; i < n; i++) if (skip(i)) for (const [c, k, s] of [[i, (i + n - 1) % n, 1], [(i + 1) % n, (i + 1) % n, -1]] as const) if (!skip(k)) {
    const a = plan[k], b = plan[(k + 1) % n], q = plan[c]; kit.material = WALL;
    kit.fan([v3(q[0], top, q[1]), ...steps.map((r, j) => v3(rings[j][c][0], r.y, rings[j][c][1]))], v3((b[0] - a[0]) * s, 0, (b[1] - a[1]) * s));
  }
  return { edge, at: (i: number) => cuts(i).map((t) => on(edge, i, t, top)) };
}
/** Hipped tiles from those eaves up to a ridge between two points: `to[i]`: which end of it corner i leans to. */
function hipped(kit: MeshKit, eaves: ReturnType<typeof eavesRound>, ridge: readonly (readonly [number, number, number])[], to: readonly number[]) {
  kit.material = TILE;
  const n = to.length, top = ridge.map((r) => v3(...r));
  for (let i = 0; i < n; i++) {
    const line = eaves.at(i), [a, b] = [top[to[i]], top[to[(i + 1) % n]]];
    if (a !== b) { kit.quad(line[0], line[line.length - 1], b, a, UP); continue; }
    for (let k = 0; k + 1 < line.length; k++) kit.tri(line[k], line[k + 1], a, UP);
  }
}

/**
 * porcosHouse: the family's house on the wedge between the street and the lower road: two storeys to the street, three to the road. To the street a door and a double window
 * under carved keel arches and a covered balcony; to the east the great window over the chapel, for which the eaves rise; to the south another balcony, an arched
 * loggia and a low end with three small arches. Of its garden wall only the street's side is known.
 */
export const porcosHouse: Builder = (kit, it, ground, detail) => {
  const { p, h } = frameIn(it), near = detail === 0;
  // the front to the street is a metre longer in the photograph than on the map; the bend of the south wall and its openings: both photographs of 2018 solved together
  const SE = p(572.5, 714.4), NE = p(571.6, 710.3), NW = p(559.6, 710.85), IN = p(559.6, 711.7), W = p(555.25, 711.7), WS = p(558.4, 720.9), SW = p(561.86, 722.1), S = p(566.7, 717.8);
  const plan = [SE, NE, NW, IN, W, WS, SW, S], eaves = h(92.95), wall = eaves - under(2);
  const faces = plan.map((a, i) => face(kit, a, plan[(i + 1) % plan.length])), [east, north, step, door, west, back, southW, southE] = faces;
  const swell = (t: number) => { const s = Math.min(1, Math.abs(t * 4.2 - 2.1) / 1.75); return 0.5 * (1 - s) ** 1.7; };

  // ---- the walls, storey over storey ----
  const E1: Hole = { u: 2.1, w: 0.49, y: h(90.14), t: h(91.7) };
  pierced(east.f, east.l, footAlong(ground, east), [{ to: wall, holes: [E1] }], detail);
  if (detail < 2) { kit.material = WALL; const ts = Array.from({ length: 13 }, (_, k) => k / 12); for (let k = 0; k < 12; k++) if (swell(ts[k]) + swell(ts[k + 1]) > 0) kit.quad(east.f.at(ts[k] * east.l, wall, 0), east.f.at(ts[k + 1] * east.l, wall, 0), east.f.at(ts[k + 1] * east.l, wall + swell(ts[k + 1]), 0), east.f.at(ts[k] * east.l, wall + swell(ts[k]), 0), east.f.out); }
  const N1: Hole = { u: 1.85, w: 0.56, y: h(89.85), t: h(91.75) }, N2: Hole = { u: 6.62, w: 0.56, y: h(89.85), t: h(91.75) }, N3: Hole = { u: 9.27, w: 0.46, y: h(86.25), t: h(87.8) };
  const twin = [3.58, 4.62].map((u): Hole => ({ u, w: 0.43, y: h(86.35), t: h(87.8), rise: 0.46 }));
  pierced(north.f, north.l, footAlong(ground, north), [{ to: h(88.9), holes: [...twin, N3] }, { to: wall, holes: [N1, N2] }], detail);
  kit.material = WALL; step.f.panel(0, step.l, footAlong(ground, step), wall, 0);
  const D: Hole = { u: 2.02, w: 0.8, y: h(85.58), t: h(88.0), depth: 0.3, back: 'door' }, D2: Hole = { u: 2.22, w: 0.42, y: h(90.12), t: h(90.8), rise: 0.42 };
  pierced(door.f, door.l, footAlong(ground, door), [{ to: h(89.5), holes: [D] }, { to: wall, holes: [D2] }], detail);
  const W1: Hole = { u: 1.44, w: 0.34, y: h(89.95), t: h(91.5) };
  pierced(west.f, west.l, footAlong(ground, west), [{ to: wall, holes: [W1] }], detail);
  // the south: u from the west
  const w0 = southW.l, w = (s: number) => w0 - s, U2: Hole = { u: w(1.02), w: 0.47, y: h(90.13), t: h(91.68) };
  const L3: Hole = { u: w(0.86), w: 0.47, y: h(86.77), t: h(88.22) }, L4: Hole = { u: w(3.98), w: 0.47, y: h(86.77), t: h(88.22) }, G2: Hole = { u: w(0.89), w: 0.48, y: h(83.42), t: h(84.7) }, G3: Hole = { u: w(4.1), w: 0.48, y: h(83.42), t: h(84.7) };
  // the uppermost floor ends in an open corner: an arch to the south, another to the west (the sky shows through both), and one column where they meet
  const L = { u0: w(5.8), u1: w(3.57), y: h(90), t: h(90.95), rise: 0.8, in: 0.75, back: 0.87 };
  if (near) {
    pierced(southW.f, w0, footAlong(ground, southW), [{ to: h(85.7), holes: [G3, G2] }, { to: h(89.3), holes: [L4, L3] }, { to: L.y, holes: [] }], detail);
    kit.material = WALL; southW.f.wall(L.u1, w0, L.y, wall, [{ u: U2.u, half: U2.w, y0: U2.y, spring: U2.t, rise: 0 }], 10, { depth: FLUSH, reveal: STONE, back: 'glass' }); sash(southW.f, U2);
  } else pierced(southW.f, w0, footAlong(ground, southW), [{ to: h(85.7), holes: [G3, G2] }, { to: h(89.3), holes: [L4, L3] }, { to: wall, holes: [{ u: (L.u0 + L.u1) / 2, w: (L.u1 - L.u0) / 2, y: L.y, t: L.t, rise: L.rise, depth: L.in, back: WALL }, U2] }], detail);
  const U1: Hole = { u: 5.25, w: 0.47, y: h(90.13), t: h(91.7) }, M1: Hole = { u: 5.25, w: 0.48, y: h(86.77), t: h(88.22) }, M2: Hole = { u: 2.2, w: 0.48, y: h(86.77), t: h(88.22) }, G1: Hole = { u: 2.28, w: 0.48, y: h(83.42), t: h(84.7) }, LOW: Hole = { u: 4.64, w: 0.52, y: h(82.42), t: h(84.68), depth: 0.22, back: 'door' };
  pierced(southE.f, southE.l, footAlong(ground, southE), [{ to: h(85.7), holes: [G1, LOW] }, { to: h(89.3), holes: [M2, M1] }, { to: wall, holes: [U1] }], detail);
  if (near) { openCorner(southW, back, L, wall); kit.material = WALL; back.f.panel(0, back.l - L.back, footAlong(ground, back), wall, 0); back.f.panel(back.l - L.back, back.l, footAlong(ground, back), L.y, 0); }
  else { kit.material = WALL; back.f.panel(0, back.l, footAlong(ground, back), wall, 0); }

  // ---- stone round the openings ----
  for (const [f, o] of [[north.f, N1], [north.f, N2], [southW.f, U2], [southW.f, L3], [southW.f, L4], [southE.f, U1], [southE.f, M1], [southE.f, M2]] as const) frame(f, o, detail);
  for (const [f, o] of [[west.f, W1], [north.f, N3], [southW.f, G2], [southW.f, G3], [southE.f, G1]] as const) frame(f, o, detail, false);
  for (const [f, o] of [[southW.f, G2], [southW.f, G3], [southE.f, G1]] as const) hood(f, o.u, o.w + 0.14, o.t + 0.27, detail);
  if (near) { kit.material = STONE; north.f.block(N3.u - 0.6, N3.u + 0.6, N3.y - 0.18, N3.y - 0.06, 0, 0.16); }
  if (detail < 2) {
    // the great window of the east (2018): on either side two shafts, a stout one with a ring and a thin one, on one carved bracket; the keel arch; in its field a
    // panel with the cross of Christ between two round shoulders; leaves over the capitals and a knob of leaves on the tip, under the eaves
    kit.material = STONE;
    const f = east.f, spring = h(91.76), sill = E1.y - 0.3;
    f.panel(E1.u - 0.62, E1.u - E1.w, sill, E1.t, 0.03); f.panel(E1.u + E1.w, E1.u + 0.62, sill, E1.t, 0.03); f.panel(E1.u - 0.62, E1.u + 0.62, sill, E1.y, 0.03);
    for (const s of [-1, 1]) {
      shaft(f, E1.u + s * 0.81, h(90.2), spring, 0.07, 0.11, detail); if (!near) continue;
      shaft(f, E1.u + s * 0.6, h(90.2), spring, 0.04, 0.07, detail, false, false);
      const c = f.at(E1.u + s * 0.73, 0, 0.05); turned(kit, c.x, c.z, [[0, h(89.78)], [0.08, h(89.84)], [0.06, h(89.92)], [0.17, h(90.04)], [0.22, h(90.1)], [0.22, h(90.2)]], 7);
      const q = f.at(E1.u + s * 0.86, 0, 0.09); turned(kit, q.x, q.z, [[0.07, spring + 0.05], [0.05, spring + 0.26], [0.1, spring + 0.36], [0.06, spring + 0.44], [0, spring + 0.56]], 5);
    }
    const under = keel(0.74, 0.78, near ? 7 : 3); for (const s of [-1, 1]) for (let i = 0; i + 1 < under.length; i++) kit.quad(f.at(E1.u, spring - 0.06 + under[i][1], 0.04), f.at(E1.u + s * under[i][0], spring - 0.06 + under[i][1], 0.04), f.at(E1.u + s * under[i + 1][0], spring - 0.06 + under[i + 1][1], 0.04), f.at(E1.u, spring - 0.06 + under[i + 1][1], 0.04), f.out);
    keelArch(f, E1.u, spring, 0.74, 0.8, 0.15, 0.14, h(93.17), detail);
    if (near) { const y = h(92.12), panel: P2[] = [[-0.2, 0.16], [-0.24, -0.08], [-0.12, -0.17], [0, -0.27], [0.12, -0.17], [0.24, -0.08], [0.2, 0.16], [0, 0.3]]; kit.fan(panel.map(([a, b]) => f.at(E1.u + a, y + b, 0.07)), f.out); for (const [i, a] of panel.entries()) { const b = panel[(i + 1) % panel.length]; kit.quad(f.at(E1.u + a[0], y + a[1], 0.07), f.at(E1.u + b[0], y + b[1], 0.07), f.at(E1.u + b[0], y + b[1], 0.04), f.at(E1.u + a[0], y + a[1], 0.04), f.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0).sub(f.at(0, 0, 0))); } flared(f, E1.u, y, 0.15, 0.07, 0.1); }
    boss(f, 3.18, h(90.8), 0.2, detail);

    // the door to the street: shafts on tall feet, a keel arch over a flat lintel, a sphere in the field between
    const g = door.f, k = h(88.02);
    kit.material = STONE;
    g.panel(D.u - 0.92, D.u - D.w, D.y, D.t, 0.05); g.panel(D.u + D.w, D.u + 0.92, D.y, D.t, 0.05); g.panel(D.u - 0.92, D.u + 0.92, D.t, D.t + 0.12, 0.05);
    for (const s of [-1, 1]) { if (near) g.block(D.u + s * 1.1 - 0.16, D.u + s * 1.1 + 0.16, D.y - 0.1, D.y + 0.5, 0, 0.24); shaft(g, D.u + s * 1.1, D.y + 0.5, k, 0.08, 0.12, detail); }
    const field = keel(1.02, 0.86, near ? 7 : 3); for (const s of [-1, 1]) for (let i = 0; i + 1 < field.length; i++) kit.quad(g.at(D.u, k + field[i][1], 0.04), g.at(D.u + s * field[i][0], k + field[i][1], 0.04), g.at(D.u + s * field[i + 1][0], k + field[i + 1][1], 0.04), g.at(D.u, k + field[i + 1][1], 0.04), g.out);
    keelArch(g, D.u, k, 1.02, 0.86, 0.17, 0.16, h(89.82), detail);
    if (near) {
      const s = g.at(D.u, 0, 0.12); turned(kit, s.x, s.z, [[0.05, k + 0.12], [0.14, k + 0.22], [0.19, k + 0.34], [0.14, k + 0.46], [0, k + 0.53]], 7);
      kit.material = 'iron'; for (const s1 of [-1, 1]) g.panel(D.u + s1 * 0.4 - 0.32, D.u + s1 * 0.4 + 0.32, D.y + 0.2, D.y + 0.24, -0.27); g.panel(D.u - 0.012, D.u + 0.012, D.y, D.t, -0.27);
      kit.material = STONE; g.block(D.u - 0.95, D.u + 0.95, D.y - 0.6, D.y, 0, 0.34);
    }
    // the small round-headed window over it
    kit.material = STONE;
    if (near) g.surround({ u: D2.u, half: D2.w, y0: D2.y, spring: D2.t, rise: D2.rise! }, 0.12, 0.05, 8); else g.fill({ u: D2.u, half: D2.w + 0.12, y0: D2.y, spring: D2.t, rise: D2.rise! + 0.12 }, 0.05, 3);
    for (const s of [-1, 1]) shaft(g, D2.u + s * 0.64, h(90.16), h(91), 0.05, 0.08, detail);
    keelArch(g, D2.u, h(91), 0.55, 0.42, 0.13, 0.12, h(91.86), detail);
    if (near) g.panel(D2.u - 0.66, D2.u + 0.66, D2.y - 0.15, D2.y, 0.06);

    // the double window: three shafts, round heads, over them a keel arch that ends in a cross, a shield on either hand
    const m = north.f, c = 4.1, y = h(87.8);
    // (about 1980 a round-headed field round all this was darker than the wall; whether it was sunk or only plastered otherwise the photograph does not tell: a shade, no more)
    kit.material = 'limeSand';
    const F = { u: c, half: 1.38, y0: h(85.95), spring: h(88.7), rise: 1.38 };
    if (!near) m.fill(F, 0.02, 5);
    else {
      const cuts = [...new Set([...Array.from({ length: 17 }, (_, i) => c - F.half * Math.cos(Math.PI * i / 16)), ...twin.flatMap((t) => [-1, -0.7, 0, 0.7, 1].map((k) => t.u + k * t.w))].map((u) => +u.toFixed(4)))].sort((a, b) => a - b), top = (u: number) => F.spring + Math.sqrt(Math.max(0, F.half ** 2 - (u - c) ** 2));
      for (let i = 0; i + 1 < cuts.length; i++) {
        const [a, b] = [cuts[i], cuts[i + 1]], t = twin.find((o) => a > o.u - o.w - 1e-3 && b < o.u + o.w + 1e-3), head = (u: number) => t ? t.t + t.rise! * Math.sqrt(Math.max(0, 1 - ((u - t.u) / t.w) ** 2)) : F.y0, d = 0.012;
        kit.quad(m.at(a, head(a), d), m.at(b, head(b), d), m.at(b, top(b), d), m.at(a, top(a), d), m.out); if (t) m.panel(a, b, F.y0, t.y, d);
      }
    }
    kit.material = STONE;
    for (const t of twin) { if (near) { m.surround({ u: t.u, half: t.w, y0: t.y, spring: t.t, rise: t.rise! }, 0.08, 0.06, 8, false); m.panel(t.u - t.w - 0.08, t.u - t.w, t.y, t.t, 0.03); m.panel(t.u + t.w, t.u + t.w + 0.08, t.y, t.t, 0.03); } else m.panel(t.u - t.w - 0.06, t.u + t.w + 0.06, t.t + t.rise!, t.t + t.rise! + 0.08, 0.06); }
    for (const u of [c - 1.06, c, c + 1.06]) shaft(m, u, h(86.4), y, 0.055, 0.1, detail);
    if (near) {
      m.block(c - 1.3, c + 1.3, h(86.14), h(86.3), 0, 0.16);
      const inner = keel(0.92, 1.05, 7), outer = keel(1.03, 1.2, 7); for (const s of [-1, 1]) band(m, inner.map(([a, b]): P2 => [c + s * a, y + 0.16 + b]), outer.map(([a, b]): P2 => [c + s * a, y + 0.16 + b]), 0.09);
      badge(m, c, h(88.62), 0.2, 0.08, detail); for (const s of [-1, 1]) badge(m, c + s * 0.86, h(88.98), 0.19, 0.08, detail);
      for (const [x0, x1, y0, y1] of [[-0.045, 0.045, 89.1, 89.76], [-0.24, 0.24, 89.4, 89.49]]) m.block(c + x0, c + x1, h(y0), h(y1), 0, 0.12);
    }
    covered(north.f, 8, 10.45, h(89.13), h(89.87), h(91.36), h(91.92), 0.7, false, detail);
    covered(southE.f, 0.75, 3.2, h(89.2), h(90.08), h(91.4), h(91.88), 0.6, true, detail);

    // the angle by the door: a round shaft down the wall, carved as a rope in its lower half, and a strip of dressed stone on the corner beside it
    kit.material = STONE;
    const q = p(559.44, 711.54), low = ground(q[0], q[1]);
    if (near) { kit.box(q[0], q[1], low - 0.5, low + 0.55, 0.22, 0.2); rope(kit, v3(q[0], low + 0.55, q[1]), v3(q[0], h(88.6), q[1]), 0.15, v3(1, 0, 0), v3(0, 0, 1), detail); turned(kit, q[0], q[1], [[0.18, h(88.6)], [0.18, h(88.72)], [0.12, h(88.78)], [0.12, h(92)], [0.17, h(92.15)], [0.17, wall]], 6); }
    else kit.box(q[0], q[1], low - 0.5, wall, 0.13, 0.13, [false, false]);
    north.f.block(north.l - 0.3, north.l, footAlong(ground, north), h(92.05), 0, 0.05); if (near) north.f.block(north.l - 0.36, north.l + 0.05, h(92.05), wall, 0, 0.11);

    // the south: the loggia's brackets, the low door between leaning jambs, brackets on the bare wall
    kit.material = STONE;
    const o = southW.f; o.block(w(6.4), w(2.35), h(89.86), h(90), 0, 0.3);
    if (near) for (let i = 0; i < 6; i++) lobes(o, w(6.32 - i * 0.77), w(5.96 - i * 0.77), h(89.5), h(89.86), 0.27, 1, detail);
    boss(southE.f, 4.2, h(87.4), 0.24, detail); boss(o, w(5.25), h(83.85), 0.18, detail);
    kit.material = STONE;
    const e = southE.f; e.panel(LOW.u - LOW.w - 0.2, LOW.u + LOW.w + 0.2, LOW.t, LOW.t + 0.34, 0.05); for (const s1 of [-1, 1]) e.panel(LOW.u + s1 * (LOW.w + 0.1) - 0.1, LOW.u + s1 * (LOW.w + 0.1) + 0.1, LOW.y - 0.1, LOW.t, 0.05);
    if (near) {
      // on either hand the wall leans out to its foot, a hand's breadth and more; to the east that stands on a low step in the wall, which runs on under the chapel
      const foot = LOW.y - 0.6, out = e.at(1, 0, 0).sub(e.at(0, 0, 0)), end = southE.l, step = h(83.1);
      kit.material = WALL;
      for (const [a, b, y] of [[3.27, 3.72, foot], [5.4, 6.3, step]] as const) { kit.quad(e.at(a, y, 0.2), e.at(b, y, 0.2), e.at(b, h(84.85), 0.01), e.at(a, h(84.85), 0.01), e.out); kit.tri(e.at(b, y, 0), e.at(b, y, 0.2), e.at(b, h(84.85), 0.01), out); kit.tri(e.at(a, y, 0), e.at(a, y, 0.2), e.at(a, h(84.85), 0.01), out.clone().negate()); }
      e.panel(5.4, end, foot, step, 0.2); kit.quad(e.at(5.4, foot, 0), e.at(5.4, foot, 0.2), e.at(5.4, step, 0.2), e.at(5.4, step, 0), out.clone().negate()); kit.quad(e.at(5.4, step, 0.2), e.at(end, step, 0.2), e.at(end, step + 0.05, 0), e.at(5.4, step + 0.05, 0), UP);
      kit.material = STONE; e.block(LOW.u - LOW.w - 0.2, LOW.u + LOW.w + 0.2, foot, LOW.y, -0.22, 0.12);
    }
    boss(west.f, 2.55, h(90.3), 0.2, detail);
  }

  // ---- the roof ----
  const rim = eavesRound(kit, plan, eaves, 0.48, 2, detail, { i: 0, by: swell }), R0 = p(560.8, 716.4), R1 = p(567.4, 713.9);
  hipped(kit, rim, [[R0[0], h(94.95), R0[1]], [R1[0], h(94.78), R1[1]]], [1, 1, 0, 0, 0, 0, 0, 1]);
  if (near) {
    // seen over the eaves about 1980: a low dormer to the west, whose roof falls from the end of the ridge, and a round chimney with a ball
    const R = v3(R0[0], h(94.97), R0[1]), at = (x: number, z: number, y: number) => { const q = p(x, z); return v3(q[0], h(y), q[1]); }, g = facade(kit, ...p(557.5, 715.75), 1, 0);
    kit.material = 'white'; g.panel(-0.6, 0.6, h(93.4), h(94.02), 0); for (const [z, s] of [[715.15, 1], [716.35, -1]] as const) kit.tri(at(557.5, z, 93.4), at(557.5, z, 94.02), R, v3(0, 0, s));
    kit.material = 'glass'; g.panel(-0.42, 0.42, h(93.66), h(93.94), 0.02); kit.material = TILE; kit.tri(at(557.32, 715, 94.02), at(557.32, 716.5, 94.02), R, UP); kit.tri(at(557.32, 715, 94), at(557.32, 716.5, 94), at(558.4, 715.75, 94.2), DOWN);
    const [cx, cz] = p(559.3, 720.7); kit.material = WALL; turned(kit, cx, cz, [[0.2, h(92.9)], [0.2, h(93.75)], [0.28, h(93.8)], [0.28, h(93.9)], [0.12, h(94)], [0.16, h(94.13)], [0, h(94.28)]], 7);
  }

  // ---- the low end to the south-west with its three small arches, under a roof of its own ----
  const T = p(559.7, 724.4), B = p(556.5, 721.3), lowS = face(kit, T, SW), lowB = face(kit, B, T), lid = h(88.47), ridge = h(88.87);
  const arches = [0.83, 1.83, 2.76].map((u): Hole => ({ u, w: 0.38, y: h(86.63), t: h(87.6), rise: 0.37, depth: 0.8, back: WALL })), ogive: Hole = { u: 1.58, w: 0.67, y: h(83.53), t: h(84.3), rise: 0.86 };
  pierced(lowS.f, lowS.l, footAlong(ground, lowS), [{ to: h(86.3), holes: [ogive] }, { to: lid - under(1), holes: arches }], detail);
  kit.material = WALL; lowB.f.panel(0, lowB.l, footAlong(ground, lowB), lid - under(1), 0);
  if (detail < 2) {
    kit.material = STONE;
    const f = lowS.f; if (near) { f.surround({ u: ogive.u, half: ogive.w, y0: ogive.y, spring: ogive.t, rise: ogive.rise! }, 0.32, 0.04, 8); f.panel(ogive.u - ogive.w - 0.32, ogive.u + ogive.w + 0.32, ogive.y - 0.26, ogive.y, 0.04); for (const u of [arches[0].u - 0.44, (arches[0].u + arches[1].u) / 2, (arches[1].u + arches[2].u) / 2]) shaft(f, u, h(86.67), h(87.6), 0.06, 0.02, detail); f.block(0, lowS.l, h(86.5), h(86.63), 0, 0.05); }
  }
  const lean = [SW, WS, B, T], lowRim = eavesRound(kit, lean, lid, 0.34, 1, detail, undefined, (i) => i < 2), edge = lowRim.edge, up = (q: P2, y: number) => v3(q[0], y, q[1]);
  kit.material = TILE;
  const mid: P2 = [(SW[0] + WS[0]) / 2, (SW[1] + WS[1]) / 2], low = h(88.68);
  kit.quad(up(edge[3], lid), up(edge[0], lid), up(SW, low), up(mid, ridge), UP); kit.quad(up(edge[2], lid), up(edge[3], lid), up(mid, ridge), up(WS, ridge), UP);
  kit.material = WALL; kit.tri(up(edge[0], lid), up(SW, lid), up(SW, low), v3(SW[0] - T[0], 0, SW[1] - T[1])); kit.tri(up(B, lid), up(WS, lid), up(WS, ridge), v3(WS[1] - B[1], 0, B[0] - WS[0]));

  // ---- the west wing under a terrace; behind the garden wall nobody photographed it: bare walls ----
  const A = p(556.35, 714.9), C = p(550.1, 714.9), G = p(551.5, 721.7), deck = h(88.62);
  for (const [i, [a, b]] of ([[A, C], [C, G], [G, B]] as const).entries()) { const e = face(kit, a, b); if (i === 0 && detail < 2) { kit.material = WALL; e.f.panel(0, e.l, footAlong(ground, e), deck, 0); rail(e.f, 0, e.l, deck, 0.85, -0.12, STONE, detail); continue; } kit.material = WALL; e.f.panel(0, e.l, footAlong(ground, e), deck + 0.8, 0); if (detail < 2) { kit.quad(e.f.at(0, deck, -0.18), e.f.at(e.l, deck, -0.18), e.f.at(e.l, deck + 0.8, -0.18), e.f.at(0, deck + 0.8, -0.18), e.f.out.clone().negate()); kit.material = STONE; kit.quad(e.f.at(0, deck + 0.8, 0.03), e.f.at(e.l, deck + 0.8, 0.03), e.f.at(e.l, deck + 0.8, -0.2), e.f.at(0, deck + 0.8, -0.2), UP); } }
  kit.material = 'paving'; kit.fan([A, C, G, B, WS].map((q) => up(q, detail < 2 ? deck : deck + 0.8)), UP);
  // the garden wall along the street with its gate
  if (detail < 2) {
    const a = p(555.3, 711.85), g0 = p(552.8, 711.85), g1 = p(551.7, 711.85), b = p(550, 711.85), c = p(550, 715), top = h(88.4);
    walling(kit, a, g0, 0.3, ground, WALL, detail, { top, cope: STONE }); walling(kit, g1, b, 0.3, ground, WALL, detail, { top, cope: STONE }); walling(kit, b, c, 0.3, ground, WALL, detail, { top, cope: STONE });
    const f = face(kit, g0, g1), garden = face(kit, g1, g0), sill = footAlong(ground, f);
    // Both the lintel and the leaf stand free. A facade block omits its back.
    kit.material = WALL; f.f.block(0, f.l, h(88), top, -0.15, 0.15); garden.f.panel(0, f.l, h(88), top, 0.15);
    kit.material = 'door'; f.f.panel(0, f.l, sill, h(88), 0.02); garden.f.panel(0, f.l, sill, h(88), 0.02);
  }
};

/**
 * porcosChapel: the chapel against the east flank of the house, not three metres across: a door in pale stone under a rope, a pyramid of tiles with a stone cross. It has
 * no bell. The door stands above the lower road: two slabs lead to it from the pavement, and a low round wall holds them towards that road.
 */
export const porcosChapel: Builder = (kit, it, ground, detail) => {
  const { p, h } = frameIn(it), near = detail === 0, K = p(575.7, 712.6), N = p(575.2, 709.9), HN = p(571.6, 710.3), HS = p(572.5, 714.4), eaves = h(88.25), wall = eaves - under(1);
  const east = face(kit, K, N), north = face(kit, N, HN), south = face(kit, HS, K);
  const D: Hole = { u: 1.37, w: 0.46, y: h(85.15), t: h(87.11), depth: 0.2, back: 'doorGreen' };
  pierced(east.f, east.l, footAlong(ground, east), [{ to: wall, holes: [D] }], detail);
  pierced(north.f, north.l, footAlong(ground, north), [{ to: wall, holes: [{ u: 2, w: 0.53, y: h(86.06), t: h(87.24), depth: 0.18, back: 'dark' }] }], detail);
  pierced(south.f, south.l, footAlong(ground, south), [{ to: h(85.2), holes: [{ u: 0.93, w: 0.46, y: h(83.4), t: h(84.04), depth: 0.05, back: 'dark' }] }, { to: wall, holes: [] }], detail);
  if (detail < 2) {
    const f = east.f;
    kit.material = STONE;
    // the door (2018, and about 1980): jambs on taller blocks, a rope over the lintel, three round lobes cut in it with two small ones between them, a sill block
    for (const s of [-1, 1]) f.block(Math.min(D.u + s * D.w, D.u + s * 0.73), Math.max(D.u + s * D.w, D.u + s * 0.73), D.y, h(87.45), 0, 0.05);
    hood(f, D.u, 0.8, h(87.53), detail); kit.material = STONE;
    f.block(D.u - 0.86, D.u + 0.86, h(84.9), D.y, 0, 0.1);
    if (!near) f.panel(D.u - D.w, D.u + D.w, D.t, h(87.45), 0.05);
    else {
      const o = f.at(0, 0, 0.05), g = facade(kit, o.x, o.z, f.out.x, f.out.z), cut = (u: number, half: number, y0: number, spring: number) => ({ u: D.u + u, half, y0, spring, rise: half });
      g.wall(D.u - D.w, D.u + D.w, D.t, h(87.45), [cut(-0.33, 0.125, D.t + 0.07, D.t + 0.11), cut(-0.165, 0.035, D.t, D.t + 0.012), cut(0, 0.125, D.t + 0.07, D.t + 0.11), cut(0.165, 0.035, D.t, D.t + 0.012), cut(0.33, 0.125, D.t + 0.07, D.t + 0.11)], 6, { depth: 0.045, back: STONE });
      kit.quad(f.at(D.u - D.w, D.t, 0.05), f.at(D.u + D.w, D.t, 0.05), f.at(D.u + D.w, D.t, -0.02), f.at(D.u - D.w, D.t, -0.02), DOWN);
      for (const s of [-1, 1]) f.block(Math.min(D.u + s * D.w, D.u + s * 0.8), Math.max(D.u + s * D.w, D.u + s * 0.8), D.y, D.y + 0.62, 0.05, 0.09);
      // its leaf: two raised panels above, two below, between them the great one with a twisted cord round an iron grille
      kit.material = 'doorGreen';
      const raised = (a: number, b: number, y0: number, y1: number) => { const at = (u: number, y: number, d: number) => f.at(D.u + u, D.y + y, d), k = 0.055, [p, q] = [[[a, y0], [b, y0], [b, y1], [a, y1]], [[a + k, y0 + k], [b - k, y0 + k], [b - k, y1 - k], [a + k, y1 - k]]] as [P2[], P2[]]; kit.fan(q.map(([u, y]) => at(u, y, -0.165)), f.out); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; kit.quad(at(...p[i], -0.198), at(...p[j], -0.198), at(...q[j], -0.165), at(...q[i], -0.165), f.out); } };
      for (const s of [-1, 1]) for (const [a, b] of [[0.18, 0.57], [1.53, 1.85]]) raised(s * 0.2 - 0.15, s * 0.2 + 0.15, a, b);
      const ring = (r: number, y0: number, y1: number, k: number, d: number) => { f.block(D.u - r, D.u + r, D.y + y0, D.y + y0 + k, -0.2, d); f.block(D.u - r, D.u + r, D.y + y1 - k, D.y + y1, -0.2, d); f.block(D.u - r, D.u - r + k, D.y + y0 + k, D.y + y1 - k, -0.2, d); f.block(D.u + r - k, D.u + r, D.y + y0 + k, D.y + y1 - k, -0.2, d); };
      ring(0.36, 0.685, 1.41, 0.06, -0.17);
      for (const [a, b] of [[[-0.235, 0.81], [0.235, 0.81]], [[0.235, 0.81], [0.235, 1.29]], [[0.235, 1.29], [-0.235, 1.29]], [[-0.235, 1.29], [-0.235, 0.81]]] as const) for (let i = 0; i < 8; i++) { const [p, q] = [i / 8, (i + 0.62) / 8], at = (t: number, k: number) => { const [x, y] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return f.at(D.u + x - (b[1] - a[1]) / l * k, D.y + y + (b[0] - a[0]) / l * k, -0.17); }; kit.quad(at(p, -0.03), at(q, -0.03), at(q + 0.05, 0.03), at(p + 0.05, 0.03), f.out); }
      kit.material = 'dark'; f.panel(D.u - 0.19, D.u + 0.19, D.y + 0.87, D.y + 1.25, -0.18);
      kit.material = 'iron'; for (let i = -2; i <= 2; i++) f.panel(D.u + i * 0.075 - 0.008, D.u + i * 0.075 + 0.008, D.y + 0.87, D.y + 1.25, -0.172); for (let i = 1; i < 5; i++) f.panel(D.u - 0.19, D.u + 0.19, D.y + 0.87 + i * 0.076 - 0.006, D.y + 0.87 + i * 0.076 + 0.006, -0.172);
      // the low window has a broad flat frame; the one to the street none that one could see about 1980, only a sill
      kit.material = STONE; for (const [a, b, y0, y1] of [[0.08, 0.47, 83.12, 84.36], [1.39, 1.56, 83.12, 84.36], [0.47, 1.39, 84.04, 84.36], [0.47, 1.39, 83.12, 83.4]]) south.f.panel(a, b, h(y0), h(y1), 0.03);
      north.f.block(1.4, 2.6, h(85.98), h(86.06), 0, 0.07);
      kit.material = 'iron'; for (const [g, u, w, y0, y1, d] of [[north.f, 2, 0.53, 86.06, 87.24, -0.1], [south.f, 0.93, 0.46, 83.4, 84.04, -0.02]] as const) { for (let i = -1; i <= 1; i++) g.panel(u + i * w * 0.5 - 0.012, u + i * w * 0.5 + 0.012, h(y0), h(y1), d); g.panel(u - w, u + w, h((y0 + y1) / 2) - 0.012, h((y0 + y1) / 2) + 0.012, d); }
    }
    // the thin line drawn in the plaster under the eaves
    if (near) { kit.material = 'stoneOld'; for (const e of [east, north, south]) e.f.panel(0, e.l, wall - 0.165, wall - 0.145, 0.006); }
  }
  const plan = [K, N, HN, HS], rim = eavesRound(kit, plan, eaves, 0.36, 1, detail, undefined, (i) => i === 2), top = p(573.5, 712.1), edge = rim.edge, tip = v3(top[0], h(89.15), top[1]), at = (q: P2) => v3(q[0], eaves, q[1]);
  kit.material = TILE;
  // (four slopes; the one towards the house nobody has seen)
  for (let i = 0; i < 4; i++) kit.tri(at(edge[i]), at(edge[(i + 1) % 4]), tip, UP);
  if (detail < 2) {
    kit.material = STONE;
    if (near) turned(kit, top[0], top[1], [[0.13, h(89.02)], [0.13, h(89.14)], [0.05, h(89.2)], [0.05, h(89.3)]], 6);
    const f = facade(kit, top[0], top[1], east.f.out.x, east.f.out.z);
    if (near) { flared(f, 0, h(89.6), 0.155, -0.035, 0.035, true); turned(kit, top[0], top[1], [[0.055, h(89.28)], [0.038, h(89.58)]], 4, Math.atan2(f.out.z, f.out.x) + Math.PI / 4); }
    else for (const [a, b, y0, y1] of [[-0.05, 0.05, 89.2, 89.76], [-0.16, 0.16, 89.55, 89.65]]) { f.block(a, b, h(y0), h(y1), -0.045, 0.045); kit.quad(f.at(a, h(y0), -0.045), f.at(b, h(y0), -0.045), f.at(b, h(y1), -0.045), f.at(a, h(y1), -0.045), f.out.clone().negate()); }
  }
  if (detail === 2) return;
  // ---- before the door (measured in both close photographs, 0.1-0.2 m): two worn slabs, one on the other, their edge bending from the south wall's line round to
  // the front; at their foot, over the lower road, a low round wall with a broad flat top; behind its end three short steps down to that road ----
  const f = east.f, old = 'limeSmoke', worn = 'limeDark', land = (u: number, d: number) => { const q = f.at(u, 0, d); return ground(q.x, q.z); };
  type Top = number | ((u: number, d: number) => number);
  const slab = (line: readonly P2[], y0: number, y1: Top, side: string, lid: string, first = side) => {
    const y = (u: number, d: number) => typeof y1 === 'number' ? y1 : y1(u, d), m = line.reduce(([a, b], [c, d]): P2 => [a + c / line.length, b + d / line.length], [0, 0] as P2), mid = f.at(m[0], y(...m), m[1]);
    for (const [i, a] of line.entries()) { const b = line[(i + 1) % line.length], A = f.at(a[0], y(...a), a[1]), B = f.at(b[0], y(...b), b[1]); kit.material = lid; kit.tri(A, B, mid, UP); kit.material = i ? side : first; kit.quad(A, B, f.at(b[0], y0, b[1]), f.at(a[0], y0, a[1]), A.clone().add(B).multiplyScalar(0.5).sub(mid).setY(0)); }
  };
  const foot = Math.min(land(0, 0), land(0.85, 2.5), land(1.96, 3.31), land(2.7, 0)) - 0.6, bend = (line: readonly P2[]) => near ? line : line.filter((_, i) => i % 2 === 0 || i === line.length - 1);
  slab(bend([[0, 0], [0.62, 1.85], [1.1, 1.79], [1.5, 1.6], [1.85, 1.27], [2.12, 0.9], [2.3, 0.55], [2.4, 0.27], [2.42, 0]]), foot, (_, d) => h(84.92) - d * 0.065, worn, old, WALL);
  slab(bend([[0.62, 1.85], [0.95, 2.35], [1.3, 2.33], [1.7, 2.16], [2.1, 1.85], [2.35, 1.5], [2.5, 1.15], [2.62, 0.75], [2.7, 0]]), foot, (_, d) => h(84.65) - d * 0.03, worn, old);
  slab(bend([[0.62, 1.85], [0.7, 2.2], [0.85, 2.5], [1, 2.83], [1.2, 3.1], [1.42, 3.3], [1.68, 3.41], [1.96, 3.34], [1.27, 2.2], [1.1, 1.79]]), foot, (_, d) => h(84.62) - Math.max(0, d - 1.85) * 0.08, WALL, worn);
  if (!near) return;
  const along: P2 = [0.57, 0.82], back: P2 = [0.82, -0.57], from = (a: P2, t: number, k = 0): P2 => [a[0] + along[0] * t + back[0] * k, a[1] + along[1] * t + back[1] * k];
  const A1: P2 = [1.42, 3.32], A2: P2 = [1.68, 3.42], A3: P2 = [1.96, 3.33], far = [0, 1.1].map((t) => land(...from(A3, t, 0.75)));
  slab([A1, from(A1, 0.65), from(A2, 0.95), A2], foot, h(83.98), worn, old);
  slab([A2, from(A2, 0.95), from(A3, 1.1), A3], foot, h(84.1), worn, old);
  // (4 cm higher than measured, for the relief is smoother than the ground was; the uppermost runs out into the pavement behind it)
  slab([A3, from(A3, 1.1), from(A3, 1.1, 0.28), from(A3, 1.1, 0.75), from(A3, 0, 0.75), from(A3, 0, 0.28)], foot, (u, d) => (u - A3[0]) * back[0] + (d - A3[1]) * back[1] > 0.5 ? Math.min(h(84.21), Math.max(...far) + 0.08) : h(84.21), worn, old);
};

/** porcosGarage: the wall beside the low end of the house along the lower road, as seen in 2018: a wide opening, a grey fence on top. What stands behind it only shows a roof: not drawn. */
export const porcosGarage: Builder = (kit, it, ground, detail) => {
  const [w, thick] = it.size, { h } = frameIn(it), top = h(83.47), a: P2 = [-w / 2, 0], b: P2 = [w / 2, 0], e = face(kit, a, b), foot = footAlong(ground, e);
  const gate: Hole = { u: 1.86, w: 1.21, y: Math.min(ground(-w / 2 + 1.86, 0), foot + 1.2) - 0.05, t: h(82.46), depth: 0.5, back: 'timber' };
  if (detail) { kit.material = WALL; e.f.panel(0, w, foot, top, 0); kit.material = 'timber'; e.f.panel(gate.u - gate.w, gate.u + gate.w, gate.y, gate.t, 0.04); } else pierced(e.f, w, foot, [{ to: top, holes: [gate] }], detail);
  if (detail === 2) return;
  if (!detail) { kit.material = 'dark'; e.f.panel(w - 0.62, w - 0.2, h(81.8), h(82.3), 0.01); }
  kit.material = WALL;
  const at = e.f.at, back = e.f.out.clone().negate(); kit.quad(at(0, top, 0), at(w, top, 0), at(w, top, -thick), at(0, top, -thick), UP); kit.quad(at(0, foot, -thick), at(w, foot, -thick), at(w, top, -thick), at(0, top, -thick), back);
  kit.quad(at(0, foot, 0), at(0, top, 0), at(0, top, -thick), at(0, foot, -thick), v3(-1, 0, 0)); kit.quad(at(w, foot, 0), at(w, top, 0), at(w, top, -thick), at(w, foot, -thick), v3(1, 0, 0));
  kit.material = 'limeSmoke'; kit.box(-0.1, -thick / 2, top, top + 1, w / 2 - 0.12, 0.03, [false, true]);
};

/** porcosOld: a small building of which only the outline on a map is known: whitewashed walls, a door, a tiled roof, and nothing made up on it. */
export const porcosOld: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, eaves = h * 0.68, m = -d / 2, plan: P2[] = [[-w / 2, 0], [w / 2, 0], [w / 2, -d], [-w / 2, -d]], over = 0.3, verge = 0.16, thick = 0.09;
  for (const [i, a] of plan.entries()) {
    const e = face(kit, a, plan[(i + 1) % 4]); kit.material = 'plaster'; e.f.panel(0, e.l, footAlong(ground, e), eaves, 0);
    if (i % 2) kit.tri(e.f.at(0, eaves, 0), e.f.at(e.l, eaves, 0), e.f.at(e.l / 2, h, 0), e.f.out);
  }
  // two slopes of tiles, a hand thick, over the walls all round
  const fall = (h - eaves) / (d / 2), low = eaves - over * fall, x = w / 2 + verge;
  for (const s of [-1, 1]) {
    const z = m + s * (d / 2 + over), q = (u: number, up: number, foot: boolean) => v3(u, (foot ? low : h) + up, foot ? z : m), out = v3(0, 1, s * fall);
    kit.material = 'tileOld'; kit.quad(q(-x, thick, true), q(x, thick, true), q(x, thick, false), q(-x, thick, false), out);
    if (detail === 2) continue;
    kit.quad(q(-x, 0, true), q(x, 0, true), q(x, thick, true), q(-x, thick, true), v3(0, 0, s)); for (const u of [-x, x]) kit.quad(q(u, 0, true), q(u, 0, false), q(u, thick, false), q(u, thick, true), v3(u, 0, 0));
    kit.material = 'timber'; kit.quad(q(-x, 0, true), q(x, 0, true), q(x, 0, false), q(-x, 0, false), out.clone().negate());
  }
  const f = facade(kit, 0, 0, 0, 1), u = Number(it.look?.door ?? 0);
  if (detail === 2) return;
  kit.material = 'stoneOld'; f.panel(u - 0.68, u + 0.68, -0.3, 2.25, 0.03);
  kit.material = 'door'; f.panel(u - 0.52, u + 0.52, -0.3, 2.08, 0.05);
};

/**
 * porcosFair: the place where pigs were sold on Tuesdays. Only that it was here is known. The hurdles and the trough are what any such fair needs and stand
 * for it; how many there were and how they stood nobody wrote down. Trodden ground: data/streets.json.
 */
export const porcosFair: Builder = (kit, it, ground, detail) => {
  if (detail === 2) return;
  const [w, d] = it.size, pens = 4, step = w / pens, y = (x: number, z: number) => ground(x, z);
  kit.material = 'timber';
  const hurdle = (a: P2, b: P2) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 2.2)), spot = (t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], side = v3(-(b[1] - a[1]) / l, 0, (b[0] - a[0]) / l);
    for (let i = 0; i <= n; i++) { const [x, z] = spot(i / n); kit.box(x, z, y(x, z) - 0.3, y(x, z) + 1.05, 0.045, 0.045, [false, true]); }
    for (let i = 0; i < n; i++) { const [p, q] = [spot(i / n), spot((i + 1) / n)]; for (const h of detail ? [0.6] : [0.22, 0.5, 0.82]) kit.beam(v3(p[0], y(...p) + h, p[1]), v3(q[0], y(...q) + h, q[1]), 0.09, 0.03, side); }
  };
  hurdle([-w / 2, -d], [w / 2, -d]);
  for (let i = 0; i <= pens; i++) hurdle([-w / 2 + i * step, -d], [-w / 2 + i * step, 0]);
  for (let i = 0; i < pens; i++) hurdle([-w / 2 + i * step, 0], [-w / 2 + (i + 0.55) * step, 0]);
  // a trough hewn out of one log
  const [x, z] = [w / 2 + 2.4, -d / 2], g = y(x, z);
  kit.material = 'timber'; kit.box(x, z, g - 0.1, g + 0.36, 0.26, 1.1, [false, false]);
  for (const s of [-1, 1]) { kit.quad(v3(x + s * 0.26, g + 0.36, z - 1.1), v3(x + s * 0.26, g + 0.36, z + 1.1), v3(x + s * 0.18, g + 0.36, z + 1.1), v3(x + s * 0.18, g + 0.36, z - 1.1), UP); kit.quad(v3(x + s * 0.18, g + 0.36, z - 1.1), v3(x + s * 0.18, g + 0.36, z + 1.1), v3(x + s * 0.12, g + 0.14, z + 1.1), v3(x + s * 0.12, g + 0.14, z - 1.1), v3(-s, 0.4, 0)); }
  kit.quad(v3(x - 0.12, g + 0.14, z - 1.1), v3(x + 0.12, g + 0.14, z - 1.1), v3(x + 0.12, g + 0.14, z + 1.1), v3(x - 0.12, g + 0.14, z + 1.1), UP);
};

export const PORCOS: Record<string, Builder> = { porcosHouse, porcosChapel, porcosGarage, porcosOld, porcosFair };
