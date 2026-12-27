import { v3, type MeshKit } from './meshKit.ts';
import { facade, turned, type Detail, type Facade } from './parts.ts';
import { cut, type Ground, type House, type P, type Tree } from './oldPlan.ts';

// What the places of the past are built of (oldPlan has their plain numbers): round towers under
// battlements or pointed roofs, walls with a walk, palisades, timbered houses, trees.

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);

/** Merlons round a circle of radius r, each a small block. */
function ringTeeth(kit: MeshKit, x: number, z: number, r: number, y: number, h: number, wide: number, detail: Detail) {
  const n = Math.max(6, Math.round(Math.PI * 2 * r / (wide * [1.9, 3, 5][detail])));
  for (let k = 0; k < n; k++) {
    const a = (k + 0.5) / n * Math.PI * 2, f = facade(kit, x + Math.cos(a) * r, z + Math.sin(a) * r, Math.cos(a), Math.sin(a)), w = Math.PI * r / n * 0.56;
    f.block(-w, w, y, y + h, -0.4, 0);
    if (detail < 2) kit.quad(f.at(-w, y, -0.4), f.at(w, y, -0.4), f.at(w, y + h, -0.4), f.at(-w, y + h, -0.4), f.out.clone().negate());
  }
}
export type OldTower = {
  x: number; z: number; r: number; foot: number; top: number;
  /** how far the foot spreads; whether the crown stands out on corbels; the pointed roof's height over the top; without battlements it hangs over the wall */
  batter?: number; out?: number; cone?: number; teeth?: boolean; roof?: string; tip?: string; slits?: readonly number[]; n?: number;
};
/** A round tower in the material set. */
export function oldTower(kit: MeshKit, t: OldTower, detail: Detail) {
  const wall = kit.material, { x, z, r, foot, top, batter = 0.5, out = 0, cone = 0, teeth = true, roof = 'slate', tip, slits = [] } = t, n = Math.round((t.n ?? 16) * [1, 0.7, 0.5][detail]);
  const profile: [number, number][] = [[r + batter, foot], ...(batter && detail < 2 ? [[r + batter * 0.5, 0.6], [r, 3]] as [number, number][] : [])];
  if (out && detail < 2) profile.push([r, top - 1.5], [r + out, top - 0.75], [r + out, top]); else profile.push([r + out * 0.6, top]);
  turned(kit, x, z, profile, n);
  if (out && detail === 0) for (let k = 0, m = Math.round(r * 5); k < m; k++) { const a = k / m * Math.PI * 2, f = facade(kit, x + Math.cos(a) * r, z + Math.sin(a) * r, Math.cos(a), Math.sin(a)); f.block(-0.16, 0.16, top - 2, top - 1.05, 0, out * 0.9); }
  const rim = r + out;
  if (teeth) ringTeeth(kit, x, z, rim, top, 1.3, 1, detail);
  if (cone) {
    kit.material = roof;
    const foot2 = teeth ? rim - 0.55 : rim + 0.45, y = teeth ? top + 0.35 : top - 0.05;
    turned(kit, x, z, detail < 2 ? [[foot2, y], [foot2 * 0.74, y + cone * 0.2], [0.12, y + cone]] : [[foot2, y], [0.1, y + cone]], n);
    if (tip && detail < 2) { kit.material = tip; turned(kit, x, z, [[0.1, y + cone - 0.2], [0.3, y + cone + 0.35], [0.07, y + cone + 0.7], [0, y + cone + 2]], detail === 0 ? 6 : 4); }
  }
  if (detail < 2) for (const [i, y] of slits.entries()) for (let k = 0; k < 4; k++) {
    const a = k / 4 * Math.PI * 2 + 0.4 + i * 0.75, d = r * Math.cos(Math.PI / n) + 0.03, f = facade(kit, x + Math.cos(a) * d, z + Math.sin(a) * d, Math.cos(a), Math.sin(a));
    kit.material = 'dark'; f.panel(-0.17, 0.17, y, y + 1.7, 0.06);
  }
  kit.material = wall;
}

/** Battlements along a face, on its outer edge. */
export function teeth(f: Facade, u0: number, u1: number, y: number, detail: Detail, wide = 1.1, h = 1.2) {
  const n = Math.max(1, Math.round((u1 - u0) / (wide * [1.9, 3.2, 6][detail]))), w = (u1 - u0) / n;
  for (let i = 0; i < n; i++) {
    const a = u0 + (i + 0.22) * w, b = u0 + (i + 0.78) * w;
    f.block(a, b, y, y + h, -0.45, 0);
    if (detail < 2) f.kit.quad(f.at(a, y, -0.45), f.at(b, y, -0.45), f.at(b, y + h, -0.45), f.at(a, y + h, -0.45), f.out.clone().negate());
  }
}
/** A free wall between two points, `half` thick to either side, its battlements on the side to the right of a→b (z to the south). */
export function oldWall(kit: MeshKit, a: P, b: P, half: number, foot: number, top: number, detail: Detail, crown = true, ends = true) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
  const f = facade(kit, mx + nx * half, mz + nz * half, nx, nz), g = facade(kit, mx - nx * half, mz - nz * half, -nx, -nz);
  f.panel(-l / 2, l / 2, foot, top, 0); g.panel(-l / 2, l / 2, foot, top, 0);
  kit.quad(f.at(-l / 2, top, 0), f.at(l / 2, top, 0), f.at(l / 2, top, -half * 2), f.at(-l / 2, top, -half * 2), UP);
  if (ends) for (const s of [-1, 1]) kit.quad(f.at(s * l / 2, foot, 0), f.at(s * l / 2, foot, -half * 2), f.at(s * l / 2, top, -half * 2), f.at(s * l / 2, top, 0), v3(nz * s, 0, -nx * s).multiplyScalar(f.at(1, 0, 0).sub(f.at(0, 0, 0)).dot(v3(nz, 0, -nx))));
  if (crown) teeth(f, -l / 2, l / 2, top, detail);
  return f;
}
/** A wall along a line that steps with the ground, every stretch on a level of its own. */
export function oldWalls(kit: MeshKit, line: readonly P[], half: number, top: number, ground: Ground, detail: Detail, o: { long?: number; crown?: boolean; foot?: number } = {}) {
  for (const [a, b] of cut(line, o.long ?? 16)) { kit.lift = ground((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); oldWall(kit, a, b, half, o.foot ?? -3, top, detail, o.crown ?? true); }
}
/** Pointed stakes side by side along a line that follows the ground (`up` over it); `tone`: every third stake in this material. */
export function palisade(kit: MeshKit, line: readonly P[], h: number, ground: Ground, detail: Detail, step = 0.62, up = 0, tone?: string) {
  const wood = kit.material;
  const s = step * [1, 2.6, 9][detail];
  for (const [a, b] of cut(line, 24)) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / s)), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, out = v3(nx, 0, nz), at = (t: number, y: number, d: number) => v3(a[0] + (b[0] - a[0]) * t + nx * d, y + up, a[1] + (b[1] - a[1]) * t + nz * d);
    kit.lift = ground;
    for (const d of [0.14, -0.14]) {
      const o = out.clone().multiplyScalar(Math.sign(d));
      kit.quad(at(0, -2, d), at(1, -2, d), at(1, h - 0.55, d), at(0, h - 0.55, d), o);
      for (let i = 0; i < n; i++) { const g = detail === 0 ? (i % 3) * 0.09 : 0; kit.tri(at(i / n, h - 0.56, d), at((i + 1) / n, h - 0.56, d), at((i + 0.5) / n, h + g, d), o); }
    }
    if (detail < 2) kit.box(a[0], a[1], up - 2, up + h - 0.3, 0.2, 0.2, [false, true]);
    if (tone && detail === 0) {
      kit.material = tone;
      for (const d of [0.17, -0.17]) for (let i = 1; i < n; i += 3) { const o = out.clone().multiplyScalar(Math.sign(d)); kit.quad(at(i / n, 0, d), at((i + 1) / n, 0, d), at((i + 1) / n, h - 0.56, d), at(i / n, h - 0.56, d), o); }
      kit.material = wood;
    }
  }
}

/** A gabled house with its front to the street: timbered (`beam`) or plain, chimney, windows. */
export function oldHouse(kit: MeshKit, h: House, walls: readonly string[], roofs: readonly string[], detail: Detail, beam: string | null = 'timber', stack: string | null = 'trim') {
  const c = Math.cos(h.look), s = Math.sin(h.look), hw = h.w / 2, hd = h.d / 2, foot = -3, wall = walls[h.tint % walls.length], roof = roofs[h.tint % roofs.length], E = h.eaves, R = h.ridge;
  kit.lift = h.lift;
  const front = facade(kit, h.x + c * hd, h.z + s * hd, c, s), back = facade(kit, h.x - c * hd, h.z - s * hd, -c, -s);
  const pitch = (R - E) / hw, over = 0.45;
  kit.material = wall;
  for (const f of [front, back]) { f.panel(-hw, hw, foot, E, 0); kit.tri(f.at(-hw, E, 0), f.at(hw, E, 0), f.at(0, R, 0), f.out); }
  for (const k of [-1, 1]) { const f = facade(kit, h.x - s * k * hw, h.z + c * k * hw, -s * k, c * k); f.panel(-hd, hd, foot, E, 0); }
  kit.material = roof;
  for (const k of [-1, 1]) {
    const p = (u: number, y: number, d: number) => front.at(u * k, y, d), d0 = 0.4, d1 = -h.d - 0.4, y0 = E - over * pitch;
    kit.quad(p(hw + over, y0, d0), p(0, R + 0.12, d0), p(0, R + 0.12, d1), p(hw + over, y0, d1), p(pitch, 1, 0).sub(p(0, 0, 0)));
    if (detail < 2) kit.quad(p(hw + over, y0 - 0.12, d0), p(0, R - 0.02, d0), p(0, R - 0.02, d1), p(hw + over, y0 - 0.12, d1), p(-pitch, -1, 0).sub(p(0, 0, 0)));
    if (detail === 0) for (const [d, o] of [[d0, 1], [d1, -1]]) kit.quad(p(hw + over, y0 - 0.12, d), p(hw + over, y0, d), p(0, R + 0.12, d), p(0, R - 0.02, d), front.out.clone().multiplyScalar(o));
  }
  if (detail === 2) return;
  const floors = Math.max(1, Math.round(E / 3)), fh = E / floors;
  kit.material = 'dark';
  front.panel(-hw * 0.72, -hw * 0.72 + 1.15, -0.6, 2.1, 0.07);
  for (let i = 0; i < floors; i++) for (const u of i === 0 ? [hw * 0.35] : detail === 0 ? [-hw * 0.45, hw * 0.45] : [0]) { const w = detail === 0 ? 0.5 : 0.85; front.panel(u - w, u + w, i * fh + 1, i * fh + Math.min(2.2, fh - 0.5), 0.07); if (detail === 0) back.panel(u - w, u + w, i * fh + 1, i * fh + Math.min(2.2, fh - 0.5), 0.07); }
  if (R - E > 2.6) front.panel(-0.4, 0.4, E + 0.5, E + 1.6, 0.07);
  if (detail > 0) return;
  if (beam) {
    kit.material = beam;
    for (let i = 1; i <= floors; i++) front.block(-hw, hw, i * fh - 0.14, i * fh + 0.12, 0, 0.12);
    for (const u of [-hw + 0.12, 0, hw - 0.12]) front.panel(u - 0.1, u + 0.1, fh, E, 0.05);
    for (const k of [-1, 1]) kit.quad(front.at(k * hw * 0.62, E, 0.05), front.at(k * (hw * 0.62 + 0.22), E, 0.05), front.at(k * 0.12, R - 0.5, 0.05), front.at(-k * 0.02, R - 0.6, 0.05), front.out);
  }
  if (stack && h.tint % 2 === 0) { const p = front.at(hw * 0.4, 0, -h.d * 0.6); kit.material = stack; kit.box(p.x, p.z, E + 0.5, R + 1, 0.45, 0.45, [false, true]); }
}
export function oldTree(kit: MeshKit, [x, z, r, h]: Tree, ground: Ground, detail: Detail, leaf = 'leaf', trunk = 'timber') {
  kit.lift = ground(x, z);
  if (detail < 2) { kit.material = trunk; turned(kit, x, z, [[0.22, -1.5], [0.16, h - r * 1.5]], 4); }
  kit.material = leaf;
  turned(kit, x, z, detail === 0 ? [[0, h - r * 2], [r * 0.75, h - r * 1.65], [r, h - r * 0.95], [r * 0.7, h - r * 0.3], [0, h]] : [[0, h - r * 2], [r, h - r], [0, h]], [6, 5, 4][detail], x);
}
/** A strip laid on the ground between two lines of points, following it a little above. */
export function laid(kit: MeshKit, a: readonly P[], b: readonly P[], ground: Ground, y: number) {
  kit.lift = ground;
  for (let i = 0; i < a.length - 1; i++) kit.quad(v3(a[i][0], y, a[i][1]), v3(a[i + 1][0], y, a[i + 1][1]), v3(b[i + 1][0], y, b[i + 1][1]), v3(b[i][0], y, b[i][1]), UP);
}
/** A bed on the ground with a clipped hedge round it and across it, following the slope. */
export function bed(kit: MeshKit, x0: number, z0: number, x1: number, z1: number, ground: Ground, h: number, floor: string, cross: boolean, detail: Detail) {
  const long = [10, 14, 30][detail], nx = Math.max(1, Math.round((x1 - x0) / long)), nz = Math.max(1, Math.round((z1 - z0) / long)), t = 0.35, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
  kit.material = floor;
  for (let j = 0; j < nz; j++) { const line = (z: number) => Array.from({ length: nx + 1 }, (_, i): P => [x0 + (x1 - x0) * i / nx, z]); laid(kit, line(z0 + (z1 - z0) * j / nz), line(z0 + (z1 - z0) * (j + 1) / nz), ground, 0.24); }
  kit.material = 'leaf';
  const runs: P[][] = [[[x0, z0 + t], [x1, z0 + t]], [[x1, z1 - t], [x0, z1 - t]], [[x0 + t, z1], [x0 + t, z0]], [[x1 - t, z0], [x1 - t, z1]]];
  if (cross && detail < 2) runs.push([[mx, z0], [mx, z1]], [[x0, mz], [x1, mz]]);
  for (const r of runs) for (const [a, b] of cut(r, long)) oldWall(kit, a, b, t, -1.5, h, 2, false, false);
}
/** Upright walls on any four-cornered outline, with its top and bottom if asked. */
export function crate(kit: MeshKit, q: readonly P[], y0: number, y1: number, caps: readonly [boolean, boolean] = [false, false]) {
  const mx = q.reduce((s, p) => s + p[0], 0) / 4, mz = q.reduce((s, p) => s + p[1], 0) / 4, at = (p: P, y: number) => v3(p[0], y, p[1]);
  for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; kit.quad(at(a, y0), at(b, y0), at(b, y1), at(a, y1), v3((a[0] + b[0]) / 2 - mx, 0, (a[1] + b[1]) / 2 - mz)); }
  if (caps[0]) kit.quad(at(q[0], y0), at(q[1], y0), at(q[2], y0), at(q[3], y0), DOWN);
  if (caps[1]) kit.quad(at(q[0], y1), at(q[1], y1), at(q[2], y1), at(q[3], y1), UP);
}
/** A four-sided pointed roof over an outline. */
export function tent(kit: MeshKit, q: readonly P[], y: number, top: number, over = 0.5) {
  const mx = q.reduce((s, p) => s + p[0], 0) / 4, mz = q.reduce((s, p) => s + p[1], 0) / 4, r = q.map(([x, z]) => { const l = Math.hypot(x - mx, z - mz), k = (l + over * 1.4) / l; return v3(mx + (x - mx) * k, y - over * 0.7, mz + (z - mz) * k); });
  for (let i = 0; i < 4; i++) { const a = r[i], b = r[(i + 1) % 4]; kit.tri(a, b, v3(mx, top, mz), v3((a.x + b.x) / 2 - mx, 1, (a.z + b.z) / 2 - mz)); }
  kit.quad(r[0], r[1], r[2], r[3], DOWN);
}
/** An outline of the given halves along and across a direction. */
export function turnedBox(x: number, z: number, dx: number, dz: number, along: number, across: number): P[] {
  const l = Math.hypot(dx, dz), c = dx / l, s = dz / l;
  return [[-along, -across], [along, -across], [along, across], [-along, across]].map(([u, v]): P => [x + u * c - v * s, z + u * s + v * c]);
}
/** A timber gate tower over a road that runs along (dx, dz): two stout legs, a boarded room above, a pointed roof. */
export function timberGate(kit: MeshKit, x: number, z: number, dx: number, dz: number, half: number, lift: number, detail: Detail, colours: { frame: string; board: string; roof: string } = { frame: 'timber', board: 'plank', roof: 'shingle' }) {
  kit.lift = lift;
  const l = Math.hypot(dx, dz), c = dx / l, s = dz / l, long = 2.6, leg = 1.1, whole = turnedBox(x, z, dx, dz, long + 0.45, half + leg + 0.45);
  for (const k of [-1, 1]) { kit.material = colours.board; crate(kit, turnedBox(x - s * k * (half + leg / 2), z + c * k * (half + leg / 2), dx, dz, long, leg / 2), -3, 4.4); }
  kit.material = colours.board; crate(kit, whole, 4.4, 7.6, [true, false]);
  kit.material = colours.roof; tent(kit, whole, 7.6, 12, 0.6);
  if (detail === 2) return;
  for (const k of [-1, 1]) {
    const f = facade(kit, x + c * k * (long + 0.45), z + s * k * (long + 0.45), c * k, s * k), w = half + leg + 0.45;
    kit.material = colours.frame;
    for (const y of [4.4, 7.3]) f.block(-w, w, y, y + 0.3, 0, 0.12);
    for (const u of [-w + 0.15, -w / 3, w / 3, w - 0.15]) f.panel(u - 0.14, u + 0.14, 4.7, 7.3, 0.07);
    for (const u of [-half - 0.2, half + 0.2]) f.panel(u - 0.22, u + 0.22, -3, 4.4, -0.37);
    kit.material = 'dark'; for (const u of [-w * 0.62, 0, w * 0.62]) f.panel(u - 0.3, u + 0.3, 5.5, 6.6, 0.05);
  }
}
export { DOWN, UP };
