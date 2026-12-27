import { MeshKit, v3, type V3 } from './meshKit.ts';
import { boxFaces, facade, swept, turned, type Detail, type Facade, type Plan } from './parts.ts';

// What Neuschwanstein, Versailles and Buckingham Palace share: faces along any edge of a plan,
// gabled and hipped roofs, grouped round-arched windows, dormers, battlements, balustrades,
// railings, and outcrops of rock.

type P = [number, number];
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);

/** The same "random" number for the same seed, 0…1: the shape of a rock never changes. */
export const chance = (seed: number) => { const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/** The face of a building along an edge of its plan, looking away from `inside`; with half its length. */
export function edge(kit: MeshKit, p: P, q: P, inside: P) {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]), mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2;
  let nx = (q[1] - p[1]) / l, nz = -(q[0] - p[0]) / l;
  if (nx * (mx - inside[0]) + nz * (mz - inside[1]) < 0) { nx = -nx; nz = -nz; }
  return { f: facade(kit, mx, mz, nx, nz), half: l / 2 };
}
const middle = (points: P[]): P => [points.reduce((s, p) => s + p[0], 0) / points.length, points.reduce((s, p) => s + p[1], 0) / points.length];

export type Coat = { wall: string; trim: string; roof: string };

/**
 * A gabled building on four corners: a→b and d→c its long sides, the ridge between the middles of
 * the ends. A cornice on corbels under the eaves, stone copings on the gables asked for (at a–d, at b–c).
 */
export function gabled(kit: MeshKit, [a, b, c, d]: [P, P, P, P], foot: number, eaves: number, ridge: number, m: Coat, detail: Detail,
  o: { over?: number; copings?: [boolean, boolean]; corbels?: number } = {}) {
  const { over = 0.5, copings = [true, true], corbels = 1.15 } = o, inside = middle([a, b, c, d]);
  kit.material = m.wall;
  swept(kit, [a, b, c, d], [[0, foot], [0, eaves]], false);
  const e0 = middle([a, d]), e1 = middle([b, c]), at = (p: P, y: number) => v3(p[0], y, p[1]);
  for (const [p, q] of [[a, b], [d, c]] as const) {
    const { f, half } = edge(kit, p, q, inside), low = (r: P) => at(r, eaves).addScaledVector(f.out, over);
    kit.material = m.trim;
    f.block(-half, half, eaves - 0.45, eaves, 0, over);
    if (detail === 0 && corbels) {
      const n = Math.round(half * 2 / corbels);
      for (let i = 0; i < n; i++) { const u = -half + (i + 0.5) * half * 2 / n; f.block(u - 0.17, u + 0.17, eaves - 1.1, eaves - 0.45, 0, over * 0.6); }
    }
    kit.material = m.roof;
    kit.quad(low(p), low(q), at(e1, ridge), at(e0, ridge), f.out.clone().add(UP));
  }
  for (const [i, [p, q, top]] of ([[a, d, e0], [b, c, e1]] as const).entries()) {
    const { f, half } = edge(kit, p, q, inside), y = eaves + (ridge - eaves) * over / (half + over);
    kit.material = m.wall;
    kit.fan([at(p, eaves), at(q, eaves), at(q, y), at(top, ridge), at(p, y)], f.out);
    if (!copings[i]) continue;
    kit.material = m.trim;
    const back = f.out.clone().multiplyScalar(-0.15);
    for (const s of [p, q]) kit.beam(at(s, y - 0.1).add(back), at(top, ridge + 0.12).add(back), 0.55, 0.7, f.out, [true, true]);
  }
}

/** A hipped roof over a box: its ridge along the longer side, the slopes all alike unless `flat` cuts it short at a height. */
export function hipped(kit: MeshKit, x0: number, z0: number, x1: number, z1: number, eaves: number, ridge: number, flat = ridge) {
  const long = x1 - x0 >= z1 - z0, half = Math.min(x1 - x0, z1 - z0) / 2, k = (flat - eaves) / (ridge - eaves), s = half * k;
  const low = [v3(x0, eaves, z0), v3(x1, eaves, z0), v3(x1, eaves, z1), v3(x0, eaves, z1)];
  const top = [v3(x0 + s, flat, z0 + s), v3(x1 - s, flat, z0 + s), v3(x1 - s, flat, z1 - s), v3(x0 + s, flat, z1 - s)];
  const out = [v3(0, 1, -1), v3(1, 1, 0), v3(0, 1, 1), v3(-1, 1, 0)];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; kit.quad(low[i], low[j], top[j], top[i], out[i]); }
  if (k < 1) kit.quad(top[0], top[1], top[2], top[3], UP);
  return long;
}

/** A group of round-arched lights side by side under one arch, `w` across all of them, their sill at y0 and heads at y1. */
export function lights(f: Facade, u: number, y0: number, y1: number, count: number, w: number, detail: Detail, frame = 'trim') {
  const { kit, fill, panel, surround, block } = f, gap = 0.2, half = (w - gap * (count - 1)) / count / 2, spring = y1 - half, W = w / 2 + 0.2;
  if (detail === 2) { kit.material = 'glass'; panel(u - w / 2, u + w / 2, y0, y1, 0.06); return; }
  kit.material = frame;
  const outer = { u, half: W, y0, spring, rise: count === 1 ? W : W * 0.95 };
  fill(outer, 0.04, detail === 0 ? 7 : 4);
  if (detail === 0) { surround(outer, 0.2, 0.2, 7); block(u - W - 0.35, u + W + 0.35, y0 - 0.28, y0, 0, 0.35); }
  kit.material = 'glass';
  for (let i = 0; i < count; i++) fill({ u: u - w / 2 + half + i * (half * 2 + gap), half, y0: y0 + 0.05, spring, rise: half }, 0.09, detail === 0 ? 5 : 2);
}

/** A dormer standing on a roof: its front in the plane of `f`, running back `depth` into the slope, under a little gable. */
export function dormer(f: Facade, u: number, y: number, w: number, h: number, depth: number, m: Coat, detail: Detail) {
  const { kit, at, block, out, panel, fill } = f, peak = y + h + w * 0.75, e = w / 2 + 0.18;
  kit.material = m.wall;
  block(u - w / 2, u + w / 2, y, y + h, -depth, 0);
  kit.tri(at(u - w / 2, y + h, 0), at(u + w / 2, y + h, 0), at(u, peak, 0), out);
  kit.material = m.roof;
  for (const s of [-1, 1]) kit.quad(at(u + s * e, y + h - 0.2, 0.2), at(u, peak + 0.1, 0.2), at(u, peak + 0.1, -depth), at(u + s * e, y + h - 0.2, -depth), at(s, 1, 0).sub(at(0, 0, 0)));
  if (detail === 2) return;
  kit.material = 'glass';
  if (detail === 1) panel(u - w * 0.27, u + w * 0.27, y + h * 0.2, y + h * 0.95, 0.05);
  else fill({ u, half: w * 0.27, y0: y + h * 0.15, spring: y + h * 0.75, rise: w * 0.27 }, 0.05, 5);
}

/** Dormers along a gabled or hipped roof: `f` is the wall under it, its eaves at `eaves` standing `over` out, the roof rising `slope` metres a metre; `up`: how far over the eaves they sit. */
export function dormers(f: Facade, us: readonly number[], eaves: number, over: number, slope: number, up: number, w: number, h: number, m: Coat, detail: Detail) {
  const t = up / slope - over - 0.12, p = f.at(0, 0, -t), g = facade(f.kit, p.x, p.z, f.out.x, f.out.z);
  for (const u of us) dormer(g, u, eaves + up - 0.05, w, h, (h + w * 0.85) / slope + 0.3, m, detail);
}

/** Merlons along a face from u0 to u1, standing on y: `w` wide, `h` high, from depth d0 to d1. */
export function merlons(f: Facade, u0: number, u1: number, y: number, w: number, h: number, d0: number, d1: number) {
  const n = Math.max(2, Math.round((u1 - u0 + w * 0.8) / (w * 1.8))), step = (u1 - u0 - w) / (n - 1);
  for (let i = 0; i < n; i++) {
    const u = u0 + i * step;
    f.block(u, u + w, y, y + h, d0, d1);
    f.kit.quad(f.at(u, y, d0), f.at(u + w, y, d0), f.at(u + w, y + h, d0), f.at(u, y + h, d0), f.out.clone().negate());
  }
}

/** Merlons round a round tower. */
export function crown(kit: MeshKit, x: number, z: number, r: number, y: number, count: number, h: number, thick = 0.4) {
  for (let k = 0; k < count; k++) {
    const a = (k + 0.5) / count * Math.PI * 2, f = facade(kit, x + Math.cos(a) * r, z + Math.sin(a) * r, Math.cos(a), Math.sin(a)), w = Math.PI * r / count * 0.56;
    f.block(-w, w, y, y + h, -thick, 0);
    kit.quad(f.at(-w, y, -thick), f.at(w, y, -thick), f.at(w, y + h, -thick), f.at(-w, y + h, -thick), f.out.clone().negate());
  }
}

/** Slits up a round tower at the given heights, winding about it. */
export function slits(kit: MeshKit, x: number, z: number, r: number, heights: number[], from: number, turn: number, w: number, h: number, detail: Detail) {
  if (detail === 2) return;
  heights.forEach((y, i) => {
    const a = from + i * turn, f = facade(kit, x + Math.cos(a) * r, z + Math.sin(a) * r, Math.cos(a), Math.sin(a));
    if (detail === 0) { kit.material = 'trim'; f.block(-w - 0.16, w + 0.16, y - 0.2, y + h + w + 0.2, -0.4, 0.08); }
    kit.material = 'glass';
    f.fill({ u: 0, half: w, y0: y, spring: y + h, rise: w }, 0.12, detail === 0 ? 4 : 2);
  });
}

/** A balustrade along a face: a rail on small posts with a pier every `step`; a plain band far off. */
export function balustrade(f: Facade, u0: number, u1: number, y: number, h: number, detail: Detail, step = 5, d1 = 0.5, posts = true) {
  if (detail === 2 || !posts) { f.block(u0, u1, y, y + h, d1 - 0.35, d1); f.panel(u0, u1, y, y + h, d1); return; }
  const n = Math.max(1, Math.round((u1 - u0) / step)), w = (u1 - u0) / n;
  const back = (a: number, b: number, l: number, t: number, d: number) => f.kit.quad(f.at(a, l, d), f.at(b, l, d), f.at(b, t, d), f.at(a, t, d), f.out.clone().negate());
  f.block(u0, u1, y + h - 0.2, y + h, d1 - 0.4, d1); back(u0, u1, y + h - 0.2, y + h, d1 - 0.4);
  f.block(u0, u1, y, y + 0.15, d1 - 0.4, d1); back(u0, u1, y, y + 0.15, d1 - 0.4);
  for (let i = 0; i <= n; i++) {
    const u = Math.min(u1 - 0.25, Math.max(u0 + 0.25, u0 + i * w));
    f.block(u - 0.25, u + 0.25, y, y + h - 0.2, d1 - 0.4, d1 - 0.03); back(u - 0.25, u + 0.25, y, y + h - 0.2, d1 - 0.4);
    if (i === n || detail === 1) continue;
    const m = Math.round((w - 0.5) / 0.55);
    for (let k = 1; k < m; k++) { const p = f.at(u0 + i * w + 0.25 + k * (w - 0.5) / m, 0, d1 - 0.2); f.kit.box(p.x, p.z, y + 0.15, y + h - 0.2, 0.09, 0.09, [false, false]); }
  }
}

/** Upright bars with two rails between points of the ground, both sides drawn; the gaps between bars are real. */
export function railing(kit: MeshKit, p: P, q: P, y0: number, y1: number, step: number, detail: Detail, tip?: string) {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(l / (step * [1, 2.2, 8][detail]))), bar = kit.material, w = [0.045, 0.07, 0.16][detail];
  for (const y of [y0 + (y1 - y0) * 0.1, y0 + (y1 - y0) * 0.86]) kit.beam(v3(p[0], y, p[1]), v3(q[0], y, q[1]), 0.12, 0.09, v3((p[1] - q[1]) / l, 0, (q[0] - p[0]) / l));
  for (let i = 0; i <= n; i++) {
    const x = p[0] + (q[0] - p[0]) * i / n, z = p[1] + (q[1] - p[1]) * i / n;
    kit.material = bar;
    turned(kit, x, z, [[w, y0], [w, y1 - 0.25]], detail === 0 ? 4 : 3);
    if (tip && detail < 2) kit.material = tip;
    if (detail < 2) turned(kit, x, z, [[w * 1.9, y1 - 0.25], [0, y1 + 0.08]], detail === 0 ? 4 : 3);
  }
  kit.material = bar;
}

/** So many equal bays, about `step` wide, between two points of a face. */
export const bays = (u0: number, u1: number, step: number) => { const n = Math.max(1, Math.round((u1 - u0) / step)); return { n, w: (u1 - u0) / n }; };
/** An opening with its light frame: arched when it has a rise; from afar a plain pane. */
export function opening(f: Facade, u: number, half: number, y0: number, spring: number, rise: number, detail: Detail, cross = true, frame = 'trim') {
  const { kit, fill, panel } = f;
  if (detail < 2) { kit.material = frame; fill({ u, half: half + 0.22, y0: y0 - 0.2, spring: rise > 0 ? spring : spring + 0.22, rise: rise > 0 ? rise + 0.22 : 0 }, 0.05, detail === 0 ? 6 : 3); }
  kit.material = 'glass';
  fill({ u, half, y0, spring, rise: detail === 2 ? 0 : rise }, 0.1, detail === 0 ? 6 : 3);
  if (detail > 0 || !cross) return;
  kit.material = frame;
  panel(u - 0.05, u + 0.05, y0, spring + rise, 0.13);
  panel(u - half, u + half, y0 + (spring - y0) * 0.62, y0 + (spring - y0) * 0.62 + 0.1, 0.13);
}

/** A moulding along a face: a full block near by, only its front and top from afar. */
export function band(f: Facade, u0: number, u1: number, y0: number, y1: number, d: number, detail: Detail) {
  if (detail < 2) { f.block(u0, u1, y0, y1, 0, d); return; }
  f.panel(u0, u1, y0, y1, d);
  f.kit.quad(f.at(u0, y1, 0), f.at(u1, y1, 0), f.at(u1, y1, d), f.at(u0, y1, d), UP);
}

/**
 * An outcrop of rock against the foot of walls: a line along them, at each point how high the rock
 * climbs and how far it reaches; it runs down to `foot`, broken into faces by chance.
 */
export function crag(kit: MeshKit, line: { x: number; z: number; top: number; reach: number }[], inside: P, foot: number, ground: (x: number) => number, seed: number, detail: Detail) {
  const step = detail === 0 ? 2.6 : detail === 1 ? 4.6 : 9, columns: { x: number; z: number; top: number; reach: number; nx: number; nz: number; k: number }[] = [];
  const normal = (i: number): P => {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z);
    const n: P = [(b.z - a.z) / l, -(b.x - a.x) / l];
    return n[0] * (line[i].x - inside[0]) + n[1] * (line[i].z - inside[1]) < 0 ? [-n[0], -n[1]] : n;
  };
  for (let i = 0; i < line.length - 1; i++) {
    const a = line[i], b = line[i + 1], na = normal(i), nb = normal(i + 1), n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.z - a.z) / step));
    for (let j = 0; j < n + (i === line.length - 2 ? 1 : 0); j++) {
      const t = j / n, mix = (p: number, q: number) => p + (q - p) * t;
      columns.push({ x: mix(a.x, b.x), z: mix(a.z, b.z), top: mix(a.top, b.top), reach: mix(a.reach, b.reach), nx: mix(na[0], nb[0]), nz: mix(na[1], nb[1]), k: i + t });
    }
  }
  // out of the wall and down, as parts of the reach and of the rise over the ground
  const rows: [number, number][] = detail === 0 ? [[-0.1, 1], [0.16, 0.9], [0.34, 0.56], [0.62, 0.34], [0.8, 0.02], [1, -1]] : detail === 1 ? [[-0.1, 1], [0.22, 0.82], [0.6, 0.36], [1, -1]] : [[-0.1, 1], [0.35, 0.6], [1, -1]];
  const points = columns.map((c, i) => rows.map(([d, h], j): V3 => {
    const r = (n: number) => chance(seed + Math.round(c.k * 7.3) * 5.7 + j * 3.1 + n) - 0.5, rough = j === 0 ? 0 : 1, bulge = 0.8 + 0.5 * chance(seed + Math.round(c.k * 7.3));
    const out = c.reach * d * (j === 0 ? 1 : bulge) + rough * r(1) * c.reach * 0.16, along = i && i < columns.length - 1 ? rough * r(2) * 1.2 : 0;
    const g = ground(c.x), y = h < 0 ? foot : g + (c.top - g) * h + r(3) * (j === 0 ? 1.4 : 1.1);
    return v3(c.x + c.nx * out - c.nz * along, y, c.z + c.nz * out + c.nx * along);
  }));
  for (let i = 0; i < columns.length - 1; i++) for (let j = 0; j < rows.length - 1; j++) {
    const [p, q, r, s] = [points[i][j], points[i + 1][j], points[i + 1][j + 1], points[i][j + 1]], out = v3(columns[i].nx, 0.55, columns[i].nz);
    if ((i + j) % 2) { kit.tri(p, q, r, out); kit.tri(p, r, s, out); } else { kit.tri(p, q, s, out); kit.tri(q, r, s, out); }
  }
  // the two ends, seen from the side
  for (const [k, l] of [[0, 1], [columns.length - 1, columns.length - 2]]) {
    const away = v3(columns[k].x - columns[l].x, 0, columns[k].z - columns[l].z);
    for (let j = 1; j < rows.length - 1; j++) kit.tri(points[k][0], points[k][j], points[k][j + 1], away);
    kit.tri(points[k][0], points[k][rows.length - 1], v3(points[k][0].x, foot, points[k][0].z), away);
  }
}

/** A box whose four faces may each have a material of their own (front +z, right, back, left), closed on top in the first. */
export function dressedBox(kit: MeshKit, x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, sides: [string, string, string, string]) {
  boxFaces(kit, x0, z0, x1, z1).forEach(({ f, half }, i) => { kit.material = sides[i]; f.panel(-half, half, y0, y1, 0); });
}

export const plainPlan = (points: readonly (readonly [number, number])[]): Plan => points.map(([x, z]) => [x, z]);
export { DOWN, UP };
