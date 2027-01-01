// The faces of the town hall to the square and to Rua Olímpio Nicolau Rui Fernandes: windows, courses, doors, balustrades, the rounded corner.
// Drawing 1:100 gaps1-253; photographs of 1910 (coimbra-290) and by Alvão (portugal-367); street views of June 2020 and June 2026. Dossier: dossiers/town-hall.md.
import type { MeshKit } from '../build.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import { facade, v3, type Facade } from './modernParts.ts';

type P = readonly [number, number];
/** An opening: sill, head, half a width, the rise of its arch. */
export type Hole = { y: number; t: number; w: number; rise?: number };
export const LOW: Hole = { y: 2.6, t: 5.35, w: 0.66, rise: 0.3 }, HIGH: Hole = { y: 8.45, t: 10.95, w: 0.62 };
export const DOOR = { w: 0.95, t: 4.85, high: 5.8 };
/** Belt, frieze, cornice and parapet of the lower parts. */
export const BELT: P = [7, 7.35], EAVES: P = [13.35, 13.75], FRIEZE = 12.8, PLINTH = 1.05;
/** The corner of the two streets: its radius, and the pier on either side of the round. */
export const ROUND = 0.8, PIER = 0.62;
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);

/** A flat piece of stone of any outline standing on a face, with its edges. Its first corner sees all the others. */
export function slab(f: Facade, ring: readonly P[], d0: number, d1: number, hidden: readonly number[] = []) {
  const area = ring.reduce((s, [u, y], i) => { const [a, b] = ring[(i + 1) % ring.length]; return s + u * b - a * y; }, 0), o = f.at(0, 0, 0);
  f.kit.fan(ring.map(([u, y]) => f.at(u, y, d1)), f.out);
  for (let i = 0; i < ring.length; i++) { if (hidden.includes(i)) continue; const [a, b] = [ring[i], ring[(i + 1) % ring.length]], s = Math.sign(area); f.kit.quad(f.at(...a, d0), f.at(...b, d0), f.at(...b, d1), f.at(...a, d1), f.at((b[1] - a[1]) * s, (a[0] - b[0]) * s, 0).sub(o)); }
}
/** Dark joints of masonry across a pier. */
function joints(f: Facade, a: number, b: number, y0: number, y1: number, d: number, step = 0.42) {
  f.kit.material = 'stoneDark'; const n = Math.round((y1 - y0) / step);
  for (let i = 1; i < n; i++) { const y = y0 + (y1 - y0) * i / n; f.panel(a, b, y - 0.014, y + 0.014, d + 0.004); }
}
/** A wall with rows of holes, each with its reveal and its dark pane. */
export function pierced(f: Facade, a: number, b: number, y0: number, y1: number, rows: readonly { us: readonly number[]; h: Hole }[], wall: string, depth = 0.22) {
  let y = y0;
  rows.forEach(({ us, h }, i) => {
    const next = rows[i + 1], end = next ? (h.t + (h.rise ?? 0) + next.h.y) / 2 : y1; f.kit.material = wall;
    f.wall(a, b, y, end, us.map((u) => ({ u, half: h.w, y0: h.y, spring: h.t, rise: h.rise ?? 0 })), 6, { depth, reveal: 'stone', back: 'glass' }); y = end;
  });
}
/** Two casements under a fixed pane, painted white. `cross`: the bar between them; `panes` in each leaf. */
export function sash(f: Facade, u: number, h: Hole, cross: number, panes: number, depth = 0.22) {
  const { kit, panel } = f, d = 0.03 - depth, w = h.w; kit.material = 'white';
  for (const s of [-1, 1]) panel(s > 0 ? u + w - 0.08 : u - w, s > 0 ? u + w : u - w + 0.08, h.y, h.t + (h.rise ?? 0) * Math.sqrt(1 - (1 - 0.08 / w) ** 2), d);
  panel(u - w, u + w, h.y, h.y + 0.1, d + 0.01); panel(u - w, u + w, cross - 0.07, cross + 0.07, d + 0.03); panel(u - 0.07, u + 0.07, h.y, cross, d + 0.02);
  if (!h.rise) panel(u - w, u + w, h.t - 0.07, h.t, d + 0.01);
  for (let i = 1; i < panes; i++) { const y = h.y + (cross - h.y) * i / panes; panel(u - w, u + w, y - 0.02, y + 0.02, d + 0.01); }
}
/** The stone about an arched window of the ground floor: coursed jambs, shoulders, three tall voussoirs, a sill. */
export function keyed(f: Facade, u: number, h: Hole = LOW) {
  const { kit, block } = f, w = h.w, o = w + 0.34, D = 0.08, top = h.t + (h.rise ?? 0), arch = (x: number) => h.t + (h.rise ?? 0) * Math.sqrt(Math.max(0, 1 - (x / w) ** 2)), g = 0.013;
  kit.material = 'stone';
  for (const s of [-1, 1]) {
    block(s > 0 ? u + w : u - o, s > 0 ? u + o : u - w, h.y, h.t, 0, D, false, false);
    slab(f, [[u + s * o, top + 0.36], [u + s * o, h.t], [u + s * w, h.t], [u + s * 0.58, arch(0.58)], [u + s * (0.42 + g), arch(0.42)], [u + s * (0.52 + g), top + 0.36]], 0, D, [1, 4]);
    slab(f, [[u + s * 0.52, top + 0.72], [u + s * 0.42, arch(0.42)], [u + s * (0.16 + g), arch(0.16)], [u + s * (0.21 + g), top + 0.72]], 0, D + 0.01);
    joints(f, s > 0 ? u + w : u - o, s > 0 ? u + o : u - w, h.y, h.t + 0.08, D, 0.5); kit.material = 'stone';
  }
  slab(f, [[u + 0.21, top + 0.74], [u + 0.16, arch(0.16)], [u, top], [u - 0.16, arch(0.16)], [u - 0.21, top + 0.74]], 0, D + 0.02);
  block(u - o - 0.03, u + o + 0.03, h.y - 0.4, h.y, 0, D + 0.03);
}
/** The stone about a straight-headed window: jambs, an eared lintel, a heavy hood on it; upstairs a sill on two feet. */
export function hooded(f: Facade, u: number, h: Hole, sill = true) {
  const { kit, block } = f, w = h.w, o = w + 0.3; kit.material = 'stone';
  for (const s of [-1, 1]) block(s > 0 ? u + w : u - o, s > 0 ? u + o : u - w, h.y, h.t, 0, 0.07, false, false);
  block(u - o - 0.06, u + o + 0.06, h.t, h.t + 0.34, 0, 0.09, false); block(u - o - 0.08, u + o + 0.08, h.t + 0.4, h.t + 0.56, 0, 0.18, false); block(u - o - 0.18, u + o + 0.18, h.t + 0.56, h.t + 0.86, 0, 0.32);
  if (!sill) return;
  block(u - o - 0.1, u + o + 0.1, h.y - 0.38, h.y, 0, 0.13); for (const s of [-1, 1]) { const m = u + s * (w + 0.15); block(m - 0.14, m + 0.14, h.y - 0.7, h.y - 0.38, 0, 0.09, false); }
}

/** Channelled courses (their faces before a dark bed, which shows in the joints) from `y0` to `y1` with round-headed doors in them; over a door the joints turn and run down to its arch. */
export function coursed(f: Facade, a: number, b: number, y0: number, y1: number, doors: readonly number[], d: number, h = DOOR) {
  const { kit, at } = f, m = 5, step = (y1 - h.t) / m, below = Math.max(1, Math.round((h.t - y0) / step)), g = 0.022, turn = (j: number) => Math.min(Math.PI / 2, j * Math.PI / 2 / (m - 0.5)); const face = (ring: readonly P[]) => kit.fan(ring.map(([u, y]) => at(u, y, d)), f.out); kit.material = 'stone';
  for (const [u, s] of [[a, -1], [b, 1]]) kit.quad(at(u, y0, 0), at(u, y0, d), at(u, y1, d), at(u, y1, 0), at(s, 0, 0).sub(at(0, 0, 0)));
  for (let i = 0; i < below; i++) {
    const [lo, hi] = [y0 + (h.t - y0) * i / below, y0 + (h.t - y0) * (i + 1) / below];
    let from = a; for (const u of [...doors, NaN]) { const to = Number.isNaN(u) ? b : u - h.w; if (to > from) f.panel(from, to, lo + (i ? g : 0), hi - g, d); from = u + h.w; }
  }
  const on = (u: number, s: number, j: number, shift: number): [P, P] => { // where the joint leaves the arch, and where it bends
    const angle = Math.max(0, turn(j) + shift / h.w), y = Math.max(h.t, h.t + j * step + shift), out = Math.max(h.w, (y - h.t) / Math.max(0.2, Math.sin(turn(j))));
    return [[u + s * h.w * Math.cos(angle), h.t + h.w * Math.sin(angle)], [u + s * (j ? out * Math.cos(turn(j)) : h.w), y]];
  };
  for (let j = 0; j < m; j++) {
    let left: [P, P, P, P] | undefined;
    for (const u of doors) {
      if (j < m - 1) for (const s of [-1, 1]) {
        const [p, q] = on(u, s, j, g), [r, t] = on(u, s, j + 1, -g), mid = (turn(j) + turn(j + 1)) / 2;
        face(j ? [t, r, [u + s * h.w * Math.cos(mid), h.t + h.w * Math.sin(mid)], p, q] : [t, r, [u + s * h.w * Math.cos(mid), h.t + h.w * Math.sin(mid)], p]);
        if (s < 0) { const from: [P, P] = left ? [left[0], left[1]] : [[a, q[1]], [a, t[1]]]; face([from[0], q, t, from[1]]); } else left = [q, t, q, t];
      } else {
        const [p, q] = on(u, 1, j, g), [P0, Q0] = on(u, -1, j, g);
        face([[q[0], y1], q, p, [u, h.t + h.w], P0, Q0, [Q0[0], y1]]);
        const from: [P, P] = left ? [left[0], left[1]] : [[a, q[1]], [a, y1]]; face([from[0], Q0, [Q0[0], y1], from[1]]); left = [q, [q[0], y1], q, q];
      }
    }
    if (left) face([left[0], [b, left[0][1]], [b, left[1][1]], left[1]]); else f.panel(a, b, h.t + j * step + g, h.t + (j + 1) * step - g, d);
  }
  // the bed of the joints, open at the doors, and the deep jambs
  kit.material = 'stoneDark'; f.wall(a, b, y0, y1, doors.map((u) => ({ u, half: h.w, y0, spring: h.t, rise: h.w })), 8);
  kit.material = 'stone'; const o = at(0, 0, 0), arc = Array.from({ length: 9 }, (_, i) => [Math.cos(i * Math.PI / 8) * h.w, h.t + Math.sin(i * Math.PI / 8) * h.w] as const);
  for (const u of doors) for (const [p, q] of [[[h.w, y0], arc[0]], ...arc.slice(1).map((q, i) => [arc[i], q]), [arc[8], [-h.w, y0]]] as [P, P][]) kit.quad(at(u + p[0], p[1], d), at(u + q[0], q[1], d), at(u + q[0], q[1], -0.5), at(u + p[0], p[1], -0.5), at(p[1] - q[1], q[0] - p[0], 0).sub(o));
}
/** A thin bar between two points of a face. */
function bar(f: Facade, [a, b]: P, [p, q]: P, w: number, d: number) { const l = Math.hypot(p - a, q - b) || 1, x = -(q - b) / l * w / 2, y = (p - a) / l * w / 2; f.kit.quad(f.at(a - x, b - y, d), f.at(p - x, q - y, d), f.at(p + x, q + y, d), f.at(a + x, b + y, d), f.out); }
/** Two panelled leaves under a fan of wrought iron. */
export function doorway(f: Facade, u: number, y0: number, h = DOOR) {
  const { kit, panel, block } = f, d = -0.5, bed = h.t - 0.2; kit.material = 'door';
  panel(u - h.w, u + h.w, y0, bed, d); block(u - h.w, u + h.w, bed - 0.1, bed + 0.06, d, d + 0.1);
  for (const s of [-1, 1]) for (const [a, b] of [[0.12, 0.3], [0.34, 0.62], [0.66, 0.94]]) { const [p, q] = [u + s * 0.14, u + s * (h.w - 0.13)]; block(Math.min(p, q), Math.max(p, q), y0 + (bed - y0) * a, y0 + (bed - y0) * b, d, d + 0.045, a < 0.3, a > 0.3); }
  kit.material = 'dark'; panel(u - 0.012, u + 0.012, y0, bed - 0.1, d + 0.005);
  kit.material = 'glass'; f.fill({ u, half: h.w, y0: bed, spring: h.t, rise: h.w }, d, 8);
  kit.material = 'iron'; const n = 7, tip = Math.cos(Math.PI / 2 / n), y = bed + 0.1, at = (i: number, r: number): P => { const a = Math.PI * i / n; return [u + Math.cos(a) * r * h.w, y + Math.sin(a) * r * (h.high - y)]; };
  for (const r of [0.24, 0.62, 1]) for (let i = 0; i < n; i++) bar(f, at(i, r), at(i + 1, r), 0.028, d + 0.03);
  for (let i = 0; i <= n; i++) bar(f, at(i, 0.24), at(i, 0.62), 0.024, d + 0.03);
  for (let i = 0; i < n; i++) { bar(f, at(i, 0.62), at(i + 0.5, tip), 0.024, d + 0.03); bar(f, at(i + 0.5, tip), at(i + 1, 0.62), 0.024, d + 0.03); }
}
/** A lantern hung from an iron scroll beside a door (the drawing and the views of 2020 have them, the photographs of 1910-1946 do not). */
export function hungLantern(f: Facade, u: number, y: number) {
  const { kit, at } = f, up = f.at(0, 1, 0).sub(f.at(0, 0, 0)), side = at(1, 0, 0).sub(at(0, 0, 0));
  const strip = (line: readonly P[], w: number) => { for (let i = 0; i + 1 < line.length; i++) for (const s of [-1, 1]) { const [[a, b], [p, q]] = [line[i], line[i + 1]]; kit.quad(at(u + s * w, b, a), at(u + s * w, q, p), at(u + s * w, q + w * 2.2, p), at(u + s * w, b + w * 2.2, a), side.clone().multiplyScalar(s)); kit.quad(at(u - w, b + w * 2.2, a), at(u + w, b + w * 2.2, a), at(u + w, q + w * 2.2, p), at(u - w, q + w * 2.2, p), up); } };
  kit.material = 'iron'; f.block(u - 0.03, u + 0.03, y - 0.75, y + 0.85, 0.03, 0.09);
  strip([[0.08, y + 0.5], [0.22, y + 0.86], [0.5, y + 0.93], [0.62, y + 0.7]], 0.022); strip([[0.08, y - 0.5], [0.22, y - 0.66], [0.14, y - 0.8]], 0.02);
  const c = at(u, 0, 0.6), lamp = (profile: [number, number][], n: number) => turned(kit, c.x, c.z, profile, n, Math.PI / 6);
  lamp([[0.02, y + 0.38], [0.02, y + 0.72]], 3); lamp([[0.3, y + 0.14], [0.2, y + 0.24], [0.12, y + 0.37], [0.03, y + 0.42]], 5); lamp([[0.03, y - 0.52], [0.15, y - 0.4]], 5);
  kit.material = 'glassClear'; lamp([[0.14, y - 0.4], [0.27, y + 0.12]], 5);
}

/** Balusters between a base and a coping, three-sided with an edge to the street (they stand 14 m up and there are two hundred), solid posts at `posts` (their middles) of half width `half`. */
export function balustrade(f: Facade, a: number, b: number, y: number, top: number, posts: readonly number[], near: boolean, half = 0.26, step = 0.37) {
  const { kit, at } = f, lo = y + 0.17, hi = top - 0.17, back = (u0: number, u1: number, y0: number, y1: number, d: number) => kit.quad(at(u0, y0, d), at(u1, y0, d), at(u1, y1, d), at(u0, y1, d), f.out.clone().negate());
  kit.material = 'stone'; f.block(a, b, y, lo, -0.34, 0); f.block(a, b, hi, top, -0.36, 0.03); back(a, b, y - 0.1, lo, -0.34); back(a, b, hi, top, -0.36);
  if (!near) { f.panel(a, b, lo, hi, -0.1); back(a, b, lo, hi, -0.24); return; }
  for (const u of posts) { const [p, q] = [Math.max(a, u - half), Math.min(b, u + half)]; f.block(p, q, lo, hi, -0.34, 0, false, false); back(p, q, lo, hi, -0.34); }
  for (let i = 0; i + 1 < posts.length; i++) {
    const [p, q] = [posts[i] + half, posts[i + 1] - half], n = Math.max(1, Math.round((q - p) / step));
    for (let j = 0; j < n; j++) { const c = at(p + (q - p) * (j + 0.5) / n, 0, -0.17), t = hi - lo; turned(kit, c.x, c.z, [[0.07, lo], [0.135, lo + t * 0.34], [0.055, lo + t * 0.8], [0.115, hi]], 3, Math.atan2(f.out.z, f.out.x), 'open'); }
  }
}

/** The rounded corner at (x, z), the middle of its round: `turnTo` runs from the front (0) to the side to the left of it (90 degrees). Returns its faces for whoever dresses them. */
export function rounded(kit: MeshKit, x: number, z: number, foot: number, deck: number, rail: number, detail: 0 | 1 | 2) {
  const n = detail ? 3 : 5, r = ROUND, faces = Array.from({ length: n }, (_, i) => { const a = (i + 0.5) / n * Math.PI / 2, [nx, nz] = [-Math.sin(a), Math.cos(a)], m = r * Math.cos(Math.PI / 4 / n); return facade(kit, x + nx * m, z + nz * m, nx, nz); });
  const ring = (y0: number, y1: number, d: number, inner = 0) => { // a moulding round the corner
    const p = (i: number, y: number, q: number) => { const a = i / n * Math.PI / 2; return v3(x - Math.sin(a) * q, y, z + Math.cos(a) * q); };
    for (let i = 0; i < n; i++) { const o = faces[i].out; kit.quad(p(i, y0, r + d), p(i + 1, y0, r + d), p(i + 1, y1, r + d), p(i, y1, r + d), o); kit.quad(p(i, y1, r + d), p(i + 1, y1, r + d), p(i + 1, y1, r + inner), p(i, y1, r + inner), UP); if (y0 > 0.1) kit.quad(p(i, y0, r + d), p(i + 1, y0, r + d), p(i + 1, y0, r), p(i, y0, r), DOWN); if (inner < 0) kit.quad(p(i, y0, r + inner), p(i + 1, y0, r + inner), p(i + 1, y1, r + inner), p(i, y1, r + inner), o.clone().negate()); }
  };
  kit.material = 'stone'; ring(foot, deck, 0.07); ring(foot, PLINTH, 0.12); ring(BELT[0], BELT[1], 0.22); ring(FRIEZE, FRIEZE + 0.12, 0.12); ring(EAVES[0], EAVES[1], 0.42); ring(EAVES[1], rail - 0.17, 0, -0.34); ring(rail - 0.17, rail, 0.03, -0.36);
  if (!detail) { const h = (r + 0.07) * Math.tan(Math.PI / 4 / n) + 0.002; for (const f of faces) joints(f, -h, h, PLINTH, BELT[0], 0.07 + r * (1 - Math.cos(Math.PI / 4 / n))); }
  kit.material = 'tile'; const c = v3(x, deck, z), q = (i: number) => v3(x - Math.sin(i / n * Math.PI / 2) * r, deck, z + Math.cos(i / n * Math.PI / 2) * r); for (let i = 0; i < n; i++) kit.tri(c, q(i), q(i + 1), UP);
}
/** A pier: stone, channelled on the ground floor, plain above. */
export function pier(f: Facade, a: number, b: number, foot: number, top: number, near: boolean) {
  f.kit.material = 'stone'; f.block(a, b, foot, top, 0, 0.07); if (near) joints(f, a, b, PLINTH, BELT[0], 0.07);
}
/** Belt, frieze and cornice along a face. */
export function belts(f: Facade, a: number, b: number, foot: number) {
  const { kit, block, panel } = f; kit.material = 'stone';
  block(a, b, foot, PLINTH, 0, 0.12); block(a, b, BELT[0], BELT[1] - 0.12, 0, 0.12); block(a, b, BELT[1] - 0.12, BELT[1], 0, 0.22);
  panel(a, b, FRIEZE, EAVES[0], 0.05); block(a, b, FRIEZE, FRIEZE + 0.12, 0, 0.12); block(a, b, EAVES[0], EAVES[0] + 0.14, 0, 0.2); block(a, b, EAVES[0] + 0.14, EAVES[1], 0, 0.42);
}
