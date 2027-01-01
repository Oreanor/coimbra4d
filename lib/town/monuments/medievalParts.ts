import { archCurve, boxFaces, courtFaces, edge, facade, latin, swept, turned, UP, DOWN, v3, type Detail, type Facade, type MeshKit, type Opening } from './medievalKit.ts';
import type { Ground } from '../city.ts';
import { stairAlong, TALL } from './stairs.ts';

// What the medieval buildings are put together from: walls that go down to their ground, stepped Romanesque doors, apses, merlons
// with little pyramids, tiled roofs, cloisters, bell towers. Frame of lib/town/build.ts: the front looks to +z, the building lies behind it.

export type P2 = [number, number];
/** x0, z0, x1, z1 */
export type Box = readonly [number, number, number, number];
export type Hole = Opening;

/** How far down the walls over a box have to go: a metre under its lowest ground. */
export function under(ground: Ground, [x0, z0, x1, z1]: Box) {
  let low = 0;
  const nx = Math.max(1, Math.ceil((x1 - x0) / 8)), nz = Math.max(1, Math.ceil((z1 - z0) / 8));
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) low = Math.min(low, ground(x0 + (x1 - x0) * i / nx, z0 + (z1 - z0) * j / nz));
  return low - 1;
}
/** An arched opening by its middle, width, sill and crown; `rise` of a round arch is half the width, of a pointed one more. */
export const hole = (u: number, w: number, y0: number, top: number, rise = w / 2): Hole => ({ u, half: w / 2, y0, spring: top - rise, rise });

const SEG = [8, 4, 2] as const;
export function archSegments(row: readonly Hole[], detail: Detail) {
  return detail === 0 && row.every(o => o.half < 0.72) ? 4 : SEG[detail];
}
/** The line of an opening from sill to sill, drawn in by `by`. */
const outline = (o: Hole, by: number, n: number): P2[] => {
  const h = o.half - by, r = o.rise * h / o.half;
  return [[o.u - h, o.y0], ...archCurve(h, r, n).map(([u, y]): P2 => [o.u + u, o.spring + y]), [o.u + h, o.y0]];
};
const band = (f: Facade, inner: P2[], outer: P2[], d: number) => { for (let i = 0; i < inner.length - 1; i++) f.kit.quad(f.at(...inner[i], d), f.at(...inner[i + 1], d), f.at(...outer[i + 1], d), f.at(...outer[i], d), f.out); };

export type Rows = readonly (readonly Hole[])[];
/** A wall with rows of openings, low to high: near by they are cut into it, from afar only painted on. */
export function pierced(f: Facade, u0: number, u1: number, y0: number, y1: number, rows: Rows, detail: Detail, o: { depth?: number; back?: string; reveal?: string; trim?: string; w?: number } = {}) {
  const { kit } = f, wall = kit.material, { depth = 0.45, back = 'dark', reveal = 'stoneDark', trim, w = 0.2 } = o;
  const list = rows.filter((r) => r.length);
  if (detail > 0) {
    f.panel(u0, u1, y0, y1, 0);
    kit.material = back;
    for (const r of list) for (const q of r) if (detail === 1 || q.half > 0.9) f.fill(detail === 1 ? q : { ...q, spring: q.spring + q.rise * 0.6, rise: 0 }, 0.05, SEG[detail]);
    kit.material = wall;
    return;
  }
  let y = y0;
  list.forEach((r, i) => {
    const top = Math.max(...r.map((q) => q.spring + q.rise)), next = i + 1 < list.length ? (top + Math.min(...list[i + 1].map((q) => q.y0))) / 2 : y1;
    const n = archSegments(r, detail);
    f.wall(u0, u1, y, next, [...r].sort((a, b) => a.u - b.u), n, { depth, reveal, back });
    if (trim) { kit.material = trim; for (const q of r) f.surround(q, w, 0.08, n); }
    kit.material = wall; y = next;
  });
  if (!list.length || y < y1) f.panel(u0, u1, y, y1, 0);
}

/** The steps of a Romanesque or Gothic door inside its opening (already cut into the wall): ring after ring, each deeper, with a shaft in every corner. */
export function orders(f: Facade, o: Hole, count: number, step: number, inset: number, detail: Detail, m: { ring?: string; shade?: string; back?: string; shaft?: string | null; lintel?: number } = {}) {
  const { kit } = f, keep = kit.material, { ring = 'stone', shade = 'stoneDark', back = 'door', shaft = 'stone', lintel } = m;
  if (detail === 2) { kit.material = back; f.fill({ ...o, half: o.half * 0.7, rise: 0 }, 0.05, 2); kit.material = keep; return; }
  const n = detail === 0 ? 10 : 5, many = detail === 0 ? count : 1, deep = detail === 0 ? step : step * count, narrow = detail === 0 ? inset : inset * count, start = detail === 0 ? 0 : 0.05;
  for (let k = 0; k <= many; k++) {
    const d = start - k * deep, a = outline(o, k * narrow, n);
    if (detail === 1) { kit.material = k ? back : shade; f.fill({ ...o, half: o.half - k * narrow, rise: o.rise * (o.half - k * narrow) / o.half }, k ? 0.09 : 0.05, n); continue; }
    if (k) { kit.material = ring; band(f, a, outline(o, (k - 1) * narrow, n), d); }
    kit.material = shade;
    const mid = f.at(o.u, o.spring - 0.01, 0);
    for (let i = 0; i < a.length - 1; i++) { const [p, q] = [a[i], a[i + 1]]; kit.quad(f.at(...p, d), f.at(...q, d), f.at(...q, d - deep), f.at(...p, d - deep), mid.clone().sub(f.at((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0))); }
    if (shaft && k < many) for (const s of [-1, 1]) {
      const r = Math.min(inset, step) * 0.3, p = f.at(o.u + s * (o.half - k * narrow - r * 1.2), 0, d - deep + r * 1.2);
      kit.material = shaft;
      turned(kit, p.x, p.z, [[r * 1.6, o.y0], [r * 1.6, o.y0 + 0.24], [r, o.y0 + 0.34], [r, o.spring - 0.42], [r * 1.7, o.spring - 0.12], [r * 1.7, o.spring]], 7);
    }
  }
  if (detail === 0) {
    const last = { ...o, half: o.half - many * narrow, rise: o.rise * (o.half - many * narrow) / o.half }, d = -(many + 1) * deep;
    kit.material = back;
    if (lintel) { f.panel(o.u - last.half, o.u + last.half, o.y0, lintel, d); kit.material = ring; f.fill({ ...last, y0: lintel }, d + 0.03, n); } else f.fill(last, d, n);
    // the sill, or the threshold
    kit.material = shade; kit.quad(f.at(o.u - o.half, o.y0, 0), f.at(o.u + o.half, o.y0, 0), f.at(o.u + o.half, o.y0, d), f.at(o.u - o.half, o.y0, d), UP);
  }
  kit.material = keep;
}
/** A moulding round an arch, standing out of the wall; `foot`: with short returns at the springing. */
export function hood(f: Facade, o: Hole, w: number, d: number, detail: Detail, m = 'stoneOld', legs = false) {
  if (detail === 2) return;
  const keep = f.kit.material; f.kit.material = m;
  f.surround(o, w, d, detail === 0 ? 10 : 4, legs);
  if (!legs && detail === 0) for (const s of [-1, 1]) f.block(Math.min(o.u + s * (o.half - 0.05), o.u + s * (o.half + w * 2.2)), Math.max(o.u + s * (o.half - 0.05), o.u + s * (o.half + w * 2.2)), o.spring - 0.24, o.spring, 0, d);
  f.kit.material = keep;
}
/** Little stone brackets under an eave or a ledge. */
export function corbels(f: Facade, u0: number, u1: number, y: number, detail: Detail, { step = 1.15, h = 0.42, d = 0.34, m = 'stoneOld', shelf = 0.24 } = {}) {
  if (detail === 2) return;
  const keep = f.kit.material; f.kit.material = m;
  if (detail === 0) { const n = Math.max(1, Math.round((u1 - u0) / step)); for (let i = 0; i < n; i++) { const u = u0 + (i + 0.5) * (u1 - u0) / n; f.kit.quad(f.at(u - 0.13, y - h, 0), f.at(u + 0.13, y - h, 0), f.at(u + 0.13, y, d * 0.8), f.at(u - 0.13, y, d * 0.8), f.out); for (const s of [-1, 1]) f.kit.tri(f.at(u + s * 0.13, y - h, 0), f.at(u + s * 0.13, y, 0), f.at(u + s * 0.13, y, d * 0.8), f.at(s, 0, 0).sub(f.at(0, 0, 0))); } }
  f.block(u0, u1, y, y + shelf, 0, d);
  f.kit.material = keep;
}
export const string = (f: Facade, u0: number, u1: number, y: number, detail: Detail, { h = 0.22, d = 0.16, m = 'stoneOld' } = {}) => { if (detail === 2) return; const keep = f.kit.material; f.kit.material = m; f.block(u0, u1, y, y + h, 0, d); f.kit.material = keep; };

export type Teeth = { w: number; gap: number; h: number; thick: number; peak?: number };
export const TEETH: Teeth = { w: 0.8, gap: 0.65, h: 1, thick: 0.5, peak: 0.3 };
/** Merlons on a wall's edge from u0 to u1, standing at `y`; `worn`: the share of them broken. */
export function teeth(f: Facade, u0: number, u1: number, y: number, detail: Detail, t: Teeth = TEETH, worn = 0) {
  const { kit, at, out } = f, back = out.clone().negate(), side = at(1, 0, 0).sub(at(0, 0, 0)), D = -t.thick;
  if (detail === 2) { f.panel(u0, u1, y - 0.05, y + t.h * 0.6, 0); kit.quad(at(u0, y, D), at(u1, y, D), at(u1, y + t.h * 0.6, D), at(u0, y + t.h * 0.6, D), back); kit.quad(at(u0, y + t.h * 0.6, 0), at(u1, y + t.h * 0.6, 0), at(u1, y + t.h * 0.6, D), at(u0, y + t.h * 0.6, D), UP); return; }
  const k = detail === 0 ? 1 : 3, n = Math.max(1, Math.round((u1 - u0 + t.gap) / ((t.w + t.gap) * k))), step = n > 1 ? (u1 - u0 - t.w * k) / (n - 1) : 0;
  for (let i = 0; i < n; i++) {
    const a = n > 1 ? u0 + i * step : (u0 + u1 - t.w * k) / 2, b = a + t.w * k, r = worn ? (Math.sin((a + y * 3 + i) * 91.7) * 43758.5) % 1 : 1, q = worn && Math.abs(r) < worn ? 0.15 + Math.abs(r) / worn * 0.5 : 1, top = y + t.h * q;
    f.panel(a, b, y, top, 0); kit.quad(at(a, y, D), at(b, y, D), at(b, top, D), at(a, top, D), back);
    for (const [u, s] of [[a, -1], [b, 1]] as const) kit.quad(at(u, y, 0), at(u, y, D), at(u, top, D), at(u, top, 0), side.clone().multiplyScalar(s));
    if (detail === 0 && t.peak && q === 1) { const p = at((a + b) / 2, top + t.peak, D / 2), c = [at(a, top, 0), at(b, top, 0), at(b, top, D), at(a, top, D)]; for (let j = 0; j < 4; j++) kit.tri(c[j], c[(j + 1) % 4], p, c[j].clone().add(c[(j + 1) % 4]).multiplyScalar(0.5).sub(at((a + b) / 2, top - 0.5, D / 2))); }
    else kit.quad(at(a, top, 0), at(b, top, 0), at(b, top, D), at(a, top, D), UP);
  }
}
/** A parapet with merlons standing on a wall's edge: `y` the walk behind it, `breast` over it. */
export function parapet(f: Facade, u0: number, u1: number, y: number, breast: number, detail: Detail, t: Teeth = TEETH, worn = 0) {
  const { kit, at } = f, D = -t.thick;
  // from far off one slab as high as the middle of its teeth
  if (detail === 2) { const e = y + breast + t.h * 0.6; f.panel(u0, u1, y, e, 0); kit.quad(at(u0, y - 0.6, D), at(u1, y - 0.6, D), at(u1, e, D), at(u0, e, D), f.out.clone().negate()); kit.quad(at(u0, e, 0), at(u1, e, 0), at(u1, e, D), at(u0, e, D), UP); return; }
  if (breast > 0) { f.panel(u0, u1, y, y + breast, 0); kit.quad(at(u0, y - 0.6, D), at(u1, y - 0.6, D), at(u1, y + breast, D), at(u0, y + breast, D), f.out.clone().negate()); kit.quad(at(u0, y + breast, 0), at(u1, y + breast, 0), at(u1, y + breast, D), at(u0, y + breast, D), UP); }
  teeth(f, u0, u1, y + breast, detail, t, worn);
}
export const flat = (kit: MeshKit, [x0, z0, x1, z1]: Box, y: number, up = UP) => kit.quad(v3(x0, y, z0), v3(x1, y, z0), v3(x1, y, z1), v3(x0, y, z1), up);

/** A square tower: rough or dressed walls, a flat top behind merlons or a pointed roof. Returns its faces: front, right, back, left. */
export function towerBox(kit: MeshKit, b: Box, foot: number, top: number, detail: Detail, o: { teeth?: Teeth | null; breast?: number; roof?: number; over?: number; tile?: string; worn?: number; open?: Rows; skip?: string; /** the lowest row of openings in the front alone */ oneDoor?: boolean } = {}) {
  const faces = boxFaces(kit, ...b), wall = kit.material, { teeth: t = TEETH, breast = 0.7, roof = 0, over = 0.35, tile = 'tile', worn = 0, open = [], skip = '' } = o;
  // (from far off a plain box, its teeth in its height)
  if (detail === 2 && !roof && t) { const y = top + breast + t.h * 0.6; for (const [i, { f, half }] of faces.entries()) if (!skip.includes('frbl'[i])) f.panel(-half, half, foot, y, 0); kit.material = 'paving'; flat(kit, b, y); kit.material = wall; return faces; }
  for (const [i, { f, half }] of faces.entries()) {
    kit.material = wall;
    if (!skip.includes('frbl'[i])) pierced(f, -half, half, foot, top, open.map((r, k) => r.filter((h) => Math.abs(h.u) + h.half < half - 0.2 && !(o.oneDoor && i && !k))), detail);
    if (!roof && t) parapet(f, -half, half, top, breast, detail, t, worn);
  }
  if (roof) { kit.material = tile; pyramid(kit, b, top, top + roof, over, detail); } else { kit.material = 'paving'; flat(kit, b, top); }
  kit.material = wall;
  return faces;
}
/** A four-sided roof over a box, closed below by its eaves. */
export function pyramid(kit: MeshKit, [x0, z0, x1, z1]: Box, y: number, top: number, over: number, detail: Detail, ball = 'stoneOld') {
  const w = Math.min(x1 - x0, z1 - z0) / 2 + over, long = x1 - x0 > z1 - z0, X = (x0 + x1) / 2, Z = (z0 + z1) / 2, ex = long ? (x1 - x0) / 2 + over - w : 0, ez = long ? 0 : (z1 - z0) / 2 + over - w;
  const c = [v3(x0 - over, y, z0 - over), v3(x1 + over, y, z0 - over), v3(x1 + over, y, z1 + over), v3(x0 - over, y, z1 + over)], a = v3(X - ex, top, Z - ez), b = v3(X + ex, top, Z + ez), roof = kit.material;
  kit.quad(c[0], c[1], long ? b : a, a, v3(0, 1, -1)); kit.quad(c[3], c[2], b, long ? a : b, v3(0, 1, 1));
  kit.quad(c[0], c[3], long ? a : b, a, v3(-1, 1, 0)); kit.quad(c[1], c[2], b, long ? b : a, v3(1, 1, 0));
  if (detail < 2) { kit.material = 'stoneOld'; kit.quad(c[0], c[1], c[2], c[3], DOWN); }
  if (detail === 0 && ex + ez < 0.05) { kit.material = ball; turned(kit, X, Z, [[0.08, top - 0.15], [0.22, top + 0.15], [0.05, top + 0.4], [0, top + 0.9]], 6); }
  kit.material = roof;
}

/** A tiled roof of two slopes over a box, its ridge along x or z; each end a gable (closed in `wall`), a hip, or left open. */
export function tiled(kit: MeshKit, [x0, z0, x1, z1]: Box, eaves: number, ridge: number, long: 'x' | 'z', detail: Detail,
  o: { over?: number; ends?: readonly ['gable' | 'hip' | 'open', 'gable' | 'hip' | 'open']; wall?: string; tile?: string; edge?: number } = {}) {
  const { over = 0.4, ends = ['gable', 'gable'], wall = 'white', tile = 'tile', edge: thick = 0.14 } = o, keep = kit.material, z = long === 'z';
  const half = (z ? x1 - x0 : z1 - z0) / 2, slope = (ridge - eaves) / half, low = eaves - over * slope, m = z ? (x0 + x1) / 2 : (z0 + z1) / 2, a0 = z ? z0 : x0, a1 = z ? z1 : x1;
  /** along the ridge, across it, up */
  const p = (a: number, c: number, y: number) => z ? v3(m + c, y, a) : v3(a, y, m + c), reach = (e: string) => e === 'hip' ? over : e === 'gable' ? 0.12 : 0;
  const s0 = a0 - reach(ends[0]), s1 = a1 + reach(ends[1]), r0 = ends[0] === 'hip' ? a0 + half : s0, r1 = ends[1] === 'hip' ? a1 - half : s1, w = half + over;
  kit.material = tile;
  for (const s of [-1, 1]) {
    const up = p(0, s, 1).sub(p(0, 0, 0));
    kit.quad(p(s0, s * w, low), p(s1, s * w, low), p(Math.max(r0, r1), 0, ridge), p(Math.min(r0, r1), 0, ridge), up);
    if (detail < 2) kit.quad(p(s0, s * w, low), p(s1, s * w, low), p(s1, s * w, low - thick), p(s0, s * w, low - thick), p(0, s, 0).sub(p(0, 0, 0)));
  }
  for (const [e, a, r, s] of [[ends[0], s0, r0, -1], [ends[1], s1, r1, 1]] as const) if (e === 'hip') { kit.tri(p(a, -w, low), p(a, w, low), p(r, 0, ridge), p(s, 0, 1).sub(p(0, 0, 0))); if (detail < 2) kit.quad(p(a, -w, low), p(a, w, low), p(a, w, low - thick), p(a, -w, low - thick), p(s, 0, 0).sub(p(0, 0, 0))); }
  if (detail === 0) kit.beam(p(Math.min(r0, r1), 0, ridge + 0.02), p(Math.max(r0, r1), 0, ridge + 0.02), 0.32, 0.2, UP, [true, true]);
  kit.material = wall;
  for (const [e, a, s] of [[ends[0], a0, -1], [ends[1], a1, 1]] as const) if (e === 'gable') kit.tri(p(a, -half, eaves), p(a, half, eaves), p(a, 0, ridge - 0.02), p(s, 0, 0).sub(p(0, 0, 0)));
  if (detail < 2) { kit.material = 'timber'; for (const s of [-1, 1]) kit.quad(p(s0, s * w, low - thick), p(s1, s * w, low - thick), p(s1, s * half, low - thick + 0.02), p(s0, s * half, low - thick + 0.02), DOWN); }
  // the roof's edge over a gable: the ends of its tiles, the closed end of the eaves and, near by, the strip under it
  if (detail < 2) for (const [e, a, back, r] of [[ends[0], s0, a0, -1], [ends[1], s1, a1, 1]] as const) if (e === 'gable') for (const s of [-1, 1]) {
    const out = p(r, 0, 0).sub(p(0, 0, 0)), inner = eaves - thick, foot = low - thick;
    kit.material = tile; kit.quad(p(a, s * w, low), p(a, 0, ridge), p(a, 0, ridge - thick), p(a, s * w, foot), out);
    kit.material = 'timber'; if (inner > foot + 0.03) kit.tri(p(a, s * w, foot), p(a, s * half, inner), p(a, s * half, foot + 0.02), out);
    if (detail > 0) continue;
    kit.quad(p(a, s * half, inner), p(a, 0, ridge - thick), p(back, 0, ridge - thick), p(back, s * half, inner), DOWN);
    if (inner > foot + 0.03) kit.quad(p(a, s * half, inner), p(back, s * half, inner), p(back, s * half, foot + 0.02), p(a, s * half, foot + 0.02), p(0, -s, 0).sub(p(0, 0, 0)));
  }
  kit.material = keep;
}
/** A lean-to roof: its low edge over the box's side `low` ('l', 'r', 'f', 'b'), `y0` there and `y1` at the other; the two ends closed in `wall`. */
export function leanTo(kit: MeshKit, [x0, z0, x1, z1]: Box, low: 'l' | 'r' | 'f' | 'b', y0: number, y1: number, detail: Detail, { over = 0.35, wall = 'white', tile = 'tile', ends = true } = {}) {
  const keep = kit.material, side = low === 'l' || low === 'r', s = low === 'l' || low === 'b' ? -1 : 1, deep = side ? x1 - x0 : z1 - z0, y = y0 - over * (y1 - y0) / deep;
  const lowAt = low === 'l' ? x0 : low === 'r' ? x1 : low === 'f' ? z1 : z0, high = low === 'l' ? x1 : low === 'r' ? x0 : low === 'f' ? z0 : z1, [a0, a1] = side ? [z0, z1] : [x0, x1];
  const p = (a: number, c: number, h: number) => side ? v3(c, h, a) : v3(a, h, c), out = p(0, s, 0).sub(p(0, 0, 0));
  kit.material = tile;
  kit.quad(p(a0, lowAt + s * over, y), p(a1, lowAt + s * over, y), p(a1, high, y1), p(a0, high, y1), out.clone().add(UP));
  if (detail < 2) { kit.quad(p(a0, lowAt + s * over, y), p(a1, lowAt + s * over, y), p(a1, lowAt + s * over, y - 0.14), p(a0, lowAt + s * over, y - 0.14), out); kit.material = 'timber'; kit.quad(p(a0, lowAt + s * over, y - 0.14), p(a1, lowAt + s * over, y - 0.14), p(a1, lowAt, y - 0.12), p(a0, lowAt, y - 0.12), DOWN); }
  kit.material = wall;
  if (ends) for (const [a, t] of [[a0, -1], [a1, 1]] as const) {
    kit.material = wall; kit.tri(p(a, lowAt, y0), p(a, high, y0), p(a, high, y1), p(t, 0, 0).sub(p(0, 0, 0)));
    if (detail < 2) { kit.material = 'timber'; const e = a + t * 0.012; kit.quad(p(e, lowAt + s * over, y), p(e, lowAt, y0), p(e, lowAt, y - 0.12), p(e, lowAt + s * over, y - 0.14), p(t, 0, 0).sub(p(0, 0, 0))); }
  }
  kit.material = keep;
}

export type ApseLook = { straight?: number; peak: number; rows?: readonly { y0: number; top: number; w: number }[]; sides?: number; shafts?: boolean; roof?: string; corbel?: boolean; pointed?: boolean; every?: number; bands?: readonly number[] };
/** A half-round apse behind z, its middle at x. */
export function apse(kit: MeshKit, x: number, z: number, r: number, foot: number, top: number, detail: Detail, o: ApseLook) {
  const { straight = 0, peak, rows = [], sides = 8, shafts = false, roof = 'tile', corbel = true, pointed = false, every = 2, bands = [] } = o, wall = kit.material, n = detail === 2 ? 4 : detail === 1 ? Math.min(6, sides) : sides, c = z - straight;
  const at = (k: number, R = r): P2 => { const a = k / n * Math.PI; return [x + Math.cos(a) * R, c - Math.sin(a) * R]; };
  for (let k = 0; k < n; k++) {
    const { f, half } = edge(kit, at(k), at(k + 1), [x, c]), open = detail < 2 && (k + (every >> 1)) % every === 0;
    kit.material = wall;
    pierced(f, -half, half, foot, top, open ? rows.map((q) => { const w = Math.min(q.w, half * 1.5); return [hole(0, w, q.y0, q.top, pointed ? w * 0.85 : w / 2)]; }) : [], detail, { trim: detail === 0 ? 'stoneOld' : undefined, w: 0.16 });
    if (corbel) corbels(f, -half, half, top - 0.24, detail, { step: 0.8 });
    for (const y of bands) string(f, -half, half, y, detail, { d: 0.12 });
    if (shafts && detail === 0 && k > 0 && k % every === 0) { const [px, pz] = at(k, r + 0.04); kit.material = wall; turned(kit, px, pz, [[0.32, foot], [0.32, 0.5], [0.2, 0.6], [0.2, top - 0.5], [0.3, top - 0.25]], 6); }
  }
  if (straight > 0) for (const s of [-1, 1]) { const f = facade(kit, x + s * r, z - straight / 2, s, 0); kit.material = wall; f.panel(-straight / 2, straight / 2, foot, top, 0); if (corbel) corbels(f, -straight / 2, straight / 2, top - 0.24, detail, { step: 0.8 }); }
  kit.material = roof;
  const R = r + 0.42, tip = v3(x, peak, c), y = top - 0.02;
  for (let k = 0; k < n; k++) { const [a, b] = [at(k, R), at(k + 1, R)]; kit.tri(v3(a[0], y, a[1]), v3(b[0], y, b[1]), tip, v3((a[0] + b[0]) / 2 - x, 1, (a[1] + b[1]) / 2 - c)); if (detail < 2) { kit.quad(v3(a[0], y, a[1]), v3(b[0], y, b[1]), v3(b[0], y - 0.14, b[1]), v3(a[0], y - 0.14, a[1]), v3((a[0] + b[0]) / 2 - x, 0, (a[1] + b[1]) / 2 - c)); kit.quad(v3(a[0], y - 0.14, a[1]), v3(b[0], y - 0.14, b[1]), v3(...on(at(k + 1), y - 0.14)), v3(...on(at(k), y - 0.14)), DOWN); } }
  if (straight > 0) for (const s of [-1, 1]) kit.quad(v3(x + s * R, y, c), v3(x + s * R, y, z), v3(x, peak, z), tip, v3(s, 1, 0));
  kit.material = wall;
}
const on = ([x, z]: P2, y: number): [number, number, number] => [x, y, z];

/** Steps down from a door to the ground before it; nothing where the ground is already at the door. */
export function flight(f: Facade, u: number, half: number, top: number, ground: Ground, detail: Detail, { landing = 0.9, m = 'stoneOld', run = 0.34, rise = 0.17, side = 0.32, checkEdges = false } = {}) {
  const { kit } = f, keep = kit.material, k = detail === 0 ? 1 : 3, land = (d: number, w=half) => Math.min(...[-w, 0, w].map((a) => { const p = f.at(u + a, 0, d); return ground(p.x, p.z); }));
  const list: { d: number; y: number }[] = [];
  if (top - land(landing + 1.5) > TALL) { stairAlong(f, u, half + 0.4, top, ground, detail, m); kit.material = keep; return; }
  let d = landing, y = top;
  const footing=(depth:number)=>{
    if(!checkEdges)return land(depth);
    const w=half+side*(depth-landing)/run;
    return Math.min(land(depth,w),land((depth+landing)/2,w),land(landing,w));
  };
  while (y > footing(d) + 0.04 && list.length < 60) { list.push({ d, y }); d += run * k; y -= rise * k; }
  if (!list.length || detail === 2) return;
  kit.material = m;
  list.forEach((s, i) => { const w = half + (s.d - landing) * side / run * (side ? 1 : 0), foot = i === list.length - 1 ? Math.min(s.y, footing(s.d)) - 0.7 : s.y - rise * k; f.block(u - w, u + w, foot, s.y, -0.05, s.d); });
  kit.material = keep;
}

/** A plain tiled wing: walls to the ground, windows by rows, roof. `faces`: which of them are drawn (f r b l), `windows`: which have windows. */
export function wing(kit: MeshKit, b: Box, eaves: number, ridge: number, ground: Ground, detail: Detail,
  o: { wall?: string; tile?: string; long?: 'x' | 'z'; ends?: readonly ['gable' | 'hip' | 'open', 'gable' | 'hip' | 'open']; faces?: string; windows?: string; rows?: readonly (readonly [number, number, number])[]; bay?: number; trim?: string; arched?: boolean; foot?: number; over?: number; back?: string; level?: number; /** how far its roof runs on past open ends, into the roofs across them (at its low end and its high one) */ reach?: number | readonly [number, number] } = {}) {
  const { wall = 'white', tile = 'tile', long = b[2] - b[0] >= b[3] - b[1] ? 'x' : 'z', ends = ['gable', 'gable'], faces = 'frbl', windows = 'frbl', rows = [], bay = 3.6, trim = 'stone', arched = false, foot = under(ground, b), over = 0.4, back = 'dark', level = 0, reach = 0 } = o;
  for (const [i, { f, half }] of boxFaces(kit, ...b).entries()) {
    if (!faces.includes('frbl'[i])) continue;
    const n = Math.max(1, Math.round((half * 2 - 1.2) / bay)), w = (half * 2 - 1.2) / n;
    kit.material = wall;
    f.panel(-half, half, foot, eaves, 0);
    if (!windows.includes('frbl'[i])) continue;
    for (const [y, t, h] of rows) {
      if (detail === 2) { kit.material = back; for (let k = 0; k < n; k += 3) { const a = -half + 0.6 + (k + 0.5) * w - h, e = Math.min(half - 0.4, a + Math.min(2, n - 1 - k) * w + h * 2); f.panel(a, e, level + y + (t - y) * 0.3, level + t, 0.05); } continue; }
      for (let k = 0; k < n; k++) {
        const u = -half + 0.6 + (k + 0.5) * w, q = hole(u, h * 2, level + y, level + t, arched ? h : 0);
        // not where the hill stands before it
        const p = f.at(u, 0, 0.5); if (ground(p.x, p.z) > level + y - 0.1) continue;
        kit.material = trim; if (detail === 0) f.fill({ ...q, half: q.half + 0.17, y0: q.y0 - 0.17, rise: arched ? q.rise + 0.17 : 0, spring: q.spring + (arched ? 0 : 0.17) }, 0.04, 6);
        kit.material = back; f.fill(q, 0.08, 6);
      }
    }
  }
  const [r0, r1] = typeof reach === 'number' ? [reach, reach] : reach;
  tiled(kit, long === 'x' ? [b[0] - r0, b[1], b[2] + r1, b[3]] : [b[0], b[1] - r0, b[2], b[3] + r1], eaves, ridge, long, detail, { ends, wall, tile, over });
  kit.material = wall;
}

/** A wall's top and what is seen of its inner side over the roof that leans on it (from `low` up). */
export function coping(f: Facade, u0: number, u1: number, low: number, top: number, thick = 0.5, ends = true) {
  const back = f.at(0, 0, -thick), g = facade(f.kit, back.x, back.z, -f.out.x, -f.out.z);
  f.kit.quad(f.at(u0, top, 0), f.at(u1, top, 0), f.at(u1, top, -thick), f.at(u0, top, -thick), UP); g.panel(-u1, -u0, low, top, 0);
  if (ends) for (const u of [u0, u1]) f.kit.quad(f.at(u, low, 0), f.at(u, low, -thick), f.at(u, top, -thick), f.at(u, top, 0), f.at(u === u0 ? -1 : 1, 0, 0).sub(f.at(0, 0, 0)));
}
export type CloisterLook = { bays: readonly [number, number]; walk: number; floor?: number; arch?: 'round' | 'pointed' | 'twin'; top?: number; roofTop?: number; upper?: number; stone?: string; yard?: string; well?: boolean; /** what lies on the walks: tiles, or the floor of a terrace */ roof?: string; /** walls round it too, of this, where no range stands: b, r, f, l */ outside?: readonly [string, string] };
/** A cloister: the open court, arches on its four sides one can walk behind, a lean-to roof (or an upper gallery) over the walks. */
export function cloister(kit: MeshKit, open: Box, detail: Detail, o: CloisterLook & { westAccessX?: number }) {
  const [x0, z0, x1, z1] = open, { bays, walk, floor = 0, arch = 'round', top = 4.6, roofTop = top + 1.6, upper = 0, stone = 'stone', yard = 'earth', well = true, roof = 'tile', outside } = o, Y = (y: number) => floor + y;
  const outer: Box = [x0 - walk, z0 - walk, x1 + walk, z1 + walk];
  kit.material = yard; flat(kit, open, Y(0.03));
  kit.material = 'paving';
  for (const b of [[outer[0], outer[1], outer[2], z0], [outer[0], z1, outer[2], outer[3]], [outer[0], z0, x0, z1], [x1, z0, outer[2], z1]] as Box[]) { flat(kit, b, Y(0.12)); if (detail === 0) { kit.material = 'timber'; flat(kit, b, Y(top - 0.12), DOWN); kit.material = 'paving'; } }
  if (outside) for (const [i, { f, half }] of boxFaces(kit, ...outer).entries()) if (outside[1].includes('frbl'[i])) { const p = f.at(0, 0, 0.5), g = facade(kit, p.x, p.z, f.out.x, f.out.z); kit.material = outside[0]; g.panel(-half - 0.5, half + 0.5, Y(-3), Y(roofTop + upper + 0.3), 0); coping(g, -half - 0.5, half + 0.5, Y(roofTop + upper - 0.25), Y(roofTop + upper + 0.3), 0.55); }
  // the back walls of the walks
  if (detail < 2) for (const { f, half } of courtFaces(kit, outer)) { kit.material = 'white'; f.panel(-half, half, Y(-0.5), Y(top), 0); }
  for (const [i, { f, half }] of courtFaces(kit, open).entries()) {
    const n = bays[i % 2], w = half * 2 / n, pointed = arch !== 'round', r = w / 2 - 0.42, spring = pointed ? top * 0.42 : top * 0.5, rise = pointed ? Math.min(r * 1.35, top * 0.42) : Math.min(r, top * 0.36);
    const holes = Array.from({ length: n }, (_, k): Hole => ({ u: -half + (k + 0.5) * w, half: r, y0: Y(0.7), spring: Y(spring), rise }));
    if (i === 2 && o.westAccessX != null) {
      const access = o.westAccessX;
      const k = holes.findIndex(q => Math.abs(f.at(q.u, 0, 0).x - access) < r);
      if (k >= 0) holes[k] = { ...holes[k], y0: Y(.12) };
    }
    kit.material = stone;
    if (detail > 0) { f.panel(-half, half, Y(-0.5), Y(top), 0); kit.material = 'dark'; for (const q of holes) if (detail === 1) f.fill(q, 0.05, 4); if (detail === 2) f.panel(-half + 0.6, half - 0.6, Y(0.9), Y(spring + rise * 0.6), 0.05); }
    else if (arch !== 'twin') { f.wall(-half, half, Y(-0.5), Y(top), holes, 8, { depth: 0.6, reveal: 'stoneDark' }); back(f, half, holes, Y(-0.5), Y(top)); }
    else {
      // two arches and a round light under each pointed one
      f.wall(-half, half, Y(-0.5), Y(top), holes, 8, { depth: 0.35, reveal: 'stoneDark' });
      for (const q of holes) {
        const g = facade(kit, f.at(0, 0, -0.35).x, f.at(0, 0, -0.35).z, f.out.x, f.out.z), e = q.half / 2 - 0.16, twin = [-1, 1].map((s): Hole => ({ u: q.u + s * q.half / 2, half: e, y0: q.y0, spring: q.spring - 0.25, rise: e }));
        kit.material = 'stoneOld'; fillRound(g, q, twin); kit.material = stone; g.fill({ u: q.u, half: 0.32, y0: q.spring + q.rise * 0.42, spring: q.spring + q.rise * 0.42, rise: 0.32 }, 0.02, 6);
        const p = g.at(q.u, 0, -0.08); turned(kit, p.x, p.z, [[0.2, q.y0], [0.1, q.y0 + 0.15], [0.1, q.spring - 0.55], [0.22, q.spring - 0.25]], 6);
      }
      back(f, half, holes, Y(-0.5), Y(top));
    }
    kit.material = stone;
    if (detail === 0) for (let k = 0; k <= n; k++) { const u = Math.min(half - 0.3, Math.max(-half + 0.3, -half + k * w)); f.block(u - 0.24, u + 0.24, Y(-0.5), Y(top - 0.5), 0, 0.3); }
    if (upper) {
      kit.material = stone;
      const hs = Array.from({ length: n * 2 }, (_, k): Hole => ({ u: -half + (k + 0.5) * w / 2, half: w / 4 - 0.16, y0: Y(top + 1), spring: Y(top + upper - 0.5), rise: 0 }));
      if (detail === 0) { f.wall(-half, half, Y(top), Y(top + upper), hs, 2, { depth: 0.3, reveal: 'stoneDark', back: 'dark' }); } else { f.panel(-half, half, Y(top), Y(top + upper), 0); kit.material = 'dark'; f.panel(-half + 0.4, half - 0.4, Y(top + 1), Y(top + upper - 0.5), 0.05); }
    }
    string(f, -half, half, Y(top + upper - 0.2), detail, { d: 0.22 });
  }
  kit.material = roof;
  const e = 0.35, y0 = Y(top + upper), y1 = Y(roofTop + upper), i = [v3(x0 + e, y0, z0 + e), v3(x1 - e, y0, z0 + e), v3(x1 - e, y0, z1 - e), v3(x0 + e, y0, z1 - e)], O = [v3(outer[0], y1, outer[1]), v3(outer[2], y1, outer[1]), v3(outer[2], y1, outer[3]), v3(outer[0], y1, outer[3])], to = [v3(0, 1, 0.3), v3(-0.3, 1, 0), v3(0, 1, -0.3), v3(0.3, 1, 0)];
  for (let k = 0; k < 4; k++) kit.quad(i[k], i[(k + 1) % 4], O[(k + 1) % 4], O[k], to[k]);
  if (well && detail < 2) { const X = (x0 + x1) / 2, Z = (z0 + z1) / 2; kit.material = 'stoneOld'; turned(kit, X, Z, [[1.1, Y(-0.5)], [1.1, Y(0.85)], [0.75, Y(0.85)]], 8); }
  kit.material = stone;
}
/** The inner side of an arcade, seen from the walk. */
function back(f: Facade, half: number, holes: Hole[], y0: number, y1: number) {
  const p = f.at(0, 0, -0.6), g = facade(f.kit, p.x, p.z, -f.out.x, -f.out.z), keep = f.kit.material;
  g.wall(-half, half, y0, y1, holes.map((q) => ({ ...q, u: -q.u })).reverse(), 6, {});
  f.kit.material = keep;
}
/** What fills a big arch over two small ones. */
function fillRound(g: Facade, q: Hole, twin: Hole[]) {
  const n = 6, y = (u: number) => { const c = archCurve(q.half, q.rise, 12); for (let i = 0; i < c.length - 1; i++) if (u >= c[i][0] - 1e-6 && u <= c[i + 1][0] + 1e-6) return q.spring + c[i][1] + (c[i + 1][1] - c[i][1]) * (u - c[i][0]) / Math.max(1e-6, c[i + 1][0] - c[i][0]); return q.spring; };
  const low = (u: number) => { for (const t of twin) if (Math.abs(q.u + u - t.u) < t.half) return t.spring + Math.sqrt(Math.max(0, 1 - ((q.u + u - t.u) / t.half) ** 2)) * t.rise; return q.spring - 0.25; };
  const us = [...new Set([-q.half, ...twin.flatMap((t) => Array.from({ length: n + 1 }, (_, i) => t.u - q.u - t.half + t.half * 2 * i / n)), 0, q.half])].sort((a, b) => a - b);
  for (let i = 0; i < us.length - 1; i++) { const [a, b] = [us[i], us[i + 1]], m = (a + b) / 2, jamb = !twin.some((t) => Math.abs(q.u + m - t.u) < t.half); for (const [d, o] of [[0, 1], [-0.2, -1]] as const) g.kit.quad(g.at(q.u + a, jamb ? q.spring - 0.25 : low(a), d), g.at(q.u + b, jamb ? q.spring - 0.25 : low(b), d), g.at(q.u + b, y(b), d), g.at(q.u + a, y(a), d), g.out.clone().multiplyScalar(o)); }
}

/** A bell gable: a slab with one or two bells in arches and a little pointed head, standing on a wall's top. */
export function bellGable(f: Facade, u: number, w: number, y: number, h: number, detail: Detail, bells = 1) {
  const { kit, at } = f, wall = kit.material, t = 0.7, half = w / 2, top = y + h, peak = top + half * 0.75, holes = Array.from({ length: bells }, (_, i) => hole(u + (i - (bells - 1) / 2) * w * 0.42, Math.min(0.9, w * 0.32), y + 0.5, top - 0.25));
  for (const d of [0, -t]) {
    const p = at(0, 0, d), g = d ? facade(kit, p.x, p.z, -f.out.x, -f.out.z) : f, k = d ? -1 : 1;
    if (detail === 2) { g.panel(k * u - half, k * u + half, y, top, 0); } else g.wall(k * u - half, k * u + half, y, top, holes.map((q) => ({ ...q, u: k * q.u })).sort((a, b) => a.u - b.u), 6, d ? {} : { depth: t, reveal: 'stoneDark' });
    kit.material = wall; kit.tri(g.at(k * u - half, top, 0), g.at(k * u + half, top, 0), g.at(k * u, peak, 0), g.out);
  }
  for (const s of [-1, 1]) { const o = at(s, 0, 0).sub(at(0, 0, 0)); kit.quad(at(u + s * half, y, 0), at(u + s * half, y, -t), at(u + s * half, top, -t), at(u + s * half, top, 0), o); kit.material = 'stoneOld'; kit.quad(at(u + s * (half + 0.1), top - 0.06, 0.1), at(u + s * (half + 0.1), top - 0.06, -t - 0.1), at(u, peak + 0.06, -t - 0.1), at(u, peak + 0.06, 0.1), o.add(UP)); kit.material = wall; }
  if (detail === 0) for (const q of holes) { const p = at(q.u, 0, -t / 2); kit.material = 'iron'; turned(kit, p.x, p.z, [[0.34, q.y0 + 0.35], [0.24, q.y0 + 0.6], [0.2, q.y0 + 0.95], [0, q.y0 + 1.05]], 8); }
  kit.material = 'stoneOld'; if (detail < 2) { const p = at(u, 0, -t / 2); latin(kit, p.x, p.z, peak, 0.9, detail, Math.atan2(-f.out.x, f.out.z)); }
  kit.material = wall;
}
/** The bell stage of a tower: an arch or two in each side, a cornice; returns its top. */
export function belfry(kit: MeshKit, b: Box, y0: number, y1: number, detail: Detail, { arches = 1, flank = arches, w = 1.1, wall = kit.material, trim = 'stoneOld', pointed = false, bells = true }: { bells?: boolean; arches?: number; /** in the sides, if not as many */ flank?: number; w?: number; wall?: string; trim?: string; pointed?: boolean } = {}) {
  for (const { f, half } of boxFaces(kit, ...b)) {
    kit.material = wall;
    const n = Math.abs(f.out.x) > 0.5 ? flank : arches, hs = Array.from({ length: n }, (_, i) => hole((i - (n - 1) / 2) * half * 0.95, w, y0 + 0.7, y1 - 0.6, pointed ? w * 0.75 : w / 2));
    pierced(f, -half, half, y0, y1, [hs], detail, { depth: 0.6, trim });
    if (detail === 0 && bells) for (const q of hs) { const p = f.at(q.u, 0, -0.45); kit.material = 'iron'; turned(kit, p.x, p.z, [[q.half * 0.7, q.spring - 0.7], [q.half * 0.45, q.spring - 0.1], [0, q.spring + 0.1]], 8); }
  }
  if (detail < 2) { kit.material = trim; swept(kit, [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]], [[0, y1 - 0.4], [0.22, y1 - 0.15], [0.22, y1]]); }
  kit.material = wall;
  return y1;
}
/** Shallow buttresses on a face at the given places, sloped off on top. */
export function props(f: Facade, us: readonly number[], w: number, d: number, foot: number, top: number, detail: Detail) {
  if (detail === 2) return;
  for (const u of us) { f.block(u - w / 2, u + w / 2, foot, top - d, 0, d); f.kit.quad(f.at(u - w / 2, top - d, d), f.at(u + w / 2, top - d, d), f.at(u + w / 2, top, 0), f.at(u - w / 2, top, 0), f.out.clone().add(UP)); for (const s of [-1, 1]) f.kit.tri(f.at(u + s * w / 2, top - d, 0), f.at(u + s * w / 2, top - d, d), f.at(u + s * w / 2, top, 0), f.at(s, 0, 0).sub(f.at(0, 0, 0))); }
}
/** A window made of two small arches with a shaft between, under one big one. */
export function twin(f: Facade, u: number, w: number, y0: number, top: number, detail: Detail, back = 'dark') {
  const { kit } = f, keep = kit.material, big = hole(u, w, y0, top);
  if (detail === 2) return;
  kit.material = 'stoneDark'; f.fill(big, 0.03, 8); kit.material = back;
  const e = w / 4 - 0.07; for (const s of [-1, 1]) f.fill({ u: u + s * w / 4, half: e, y0, spring: big.spring - 0.1, rise: e }, 0.07, 6);
  if (detail === 0) { hood(f, big, 0.18, 0.12, detail); kit.material = 'stone'; const p = f.at(u, 0, 0.1); turned(kit, p.x, p.z, [[0.13, y0], [0.07, y0 + 0.12], [0.07, big.spring - 0.3], [0.14, big.spring - 0.05]], 6); }
  kit.material = keep;
}
/** A round light with petals. */
export function rose(f: Facade, u: number, y: number, r: number, detail: Detail, back = 'dark') {
  if (detail === 2) return;
  const { kit } = f, keep = kit.material, n = detail === 0 ? 14 : 8, disc = (R: number, d: number) => kit.fan(Array.from({ length: n }, (_, k) => { const a = k / n * Math.PI * 2; return f.at(u + Math.cos(a) * R, y + Math.sin(a) * R, d); }), f.out);
  kit.material = 'stoneOld'; disc(r * 1.2, 0.05); kit.material = back; disc(r, 0.09);
  if (detail === 0) { kit.material = 'stone'; for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), w = r * 0.05, p = (q: number, t: number) => f.at(u + c * q - s * t, y + s * q + c * t, 0.12); kit.quad(p(r * 0.2, -w), p(r, -w), p(r, w), p(r * 0.2, w), f.out); } disc(r * 0.24, 0.13); }
  kit.material = keep;
}

/** A horseshoe arch: a square recess in the wall, `half` wide at its feet, a plate in it cut to more than half a circle, voussoirs in two colours, a frame round it. */
export function horseshoe(f: Facade, u: number, half: number, y0: number, spring: number, detail: Detail, m: { plate?: string; ring?: readonly [string, string]; back?: string | null; frame?: string } = {}) {
  const { kit, at } = f, keep = kit.material, { plate = 'stone', ring = ['stone', 'brick'], back = 'door', frame = 'stoneOld' } = m, R = half * 1.16, yc = spring + Math.sqrt(R * R - half * half), top = yc + R, n = detail === 0 ? 14 : 6, a0 = Math.asin((yc - spring) / R);
  const curve: P2[] = Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI + a0 - (Math.PI + 2 * a0) * i / n; return [u + Math.cos(a) * R, yc + Math.sin(a) * R]; });
  if (detail === 2) { if (back) { kit.material = back; f.panel(u - half, u + half, y0, top - 0.4, 0.05); } kit.material = keep; return; }
  const w = R * 0.34, outer = curve.map(([a, b]): P2 => [u + (a - u) * (1 + w / R), yc + (b - yc) * (1 + w / R)]);
  if (back) { kit.material = back; f.panel(u - half, u + half, y0, spring, 0.05); kit.fan(curve.map((p) => at(...p, 0.05)), f.out); }
  for (let i = 0; i < n; i++) { kit.material = ring[i % 2]; kit.quad(at(...curve[i], 0.12), at(...curve[i + 1], 0.12), at(...outer[i + 1], 0.12), at(...outer[i], 0.12), f.out); if (detail === 0) { kit.material = 'stoneDark'; const c = at(u, yc, 0), mid = at((curve[i][0] + curve[i + 1][0]) / 2, (curve[i][1] + curve[i + 1][1]) / 2, 0); kit.quad(at(...curve[i], 0), at(...curve[i + 1], 0), at(...curve[i + 1], 0.12), at(...curve[i], 0.12), c.clone().sub(mid)); kit.quad(at(...outer[i], 0), at(...outer[i + 1], 0), at(...outer[i + 1], 0.12), at(...outer[i], 0.12), mid.clone().sub(c)); } }
  kit.material = plate; for (const s of [-1, 1]) f.block(s < 0 ? u - half - 0.34 : u + half, s < 0 ? u - half : u + half + 0.34, y0, spring, 0, 0.14);
  // the square frame (alfiz)
  kit.material = frame; const F = R + w + 0.18, T = top + w + 0.2;
  for (const s of [-1, 1]) f.block(s < 0 ? u - F - 0.18 : u + F, s < 0 ? u - F : u + F + 0.18, spring - 0.1, T, 0, 0.14); f.block(u - F - 0.18, u + F + 0.18, T, T + 0.2, 0, 0.14);
  kit.material = keep;
}

/** A thick wall between two points on uneven land, its top in steps of a few metres; teeth on the side `out` looks to (away from `inside`). */
export function rampart(kit: MeshKit, a: P2, b: P2, thick: number, top: (x: number, z: number) => number, ground: Ground, inside: P2, detail: Detail, o: { teeth?: Teeth | null; breast?: number; worn?: number; piece?: number; /** its ends stand free: closed from far off too */ ends?: boolean } = {}) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), { teeth: t = TEETH, breast = 0.7, worn = 0, piece = 9 } = o, n = Math.max(1, Math.round(l / piece)), wall = kit.material, at = (k: number): P2 => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n];
  const tops = Array.from({ length: n }, (_, k) => { const [x, z] = at(k + 0.5); return top(x, z); });
  if (detail === 2) {
    // from far off one slab, as high as its teeth; its top falls evenly from end to end
    const { f, half } = edge(kit, a, b, inside), c = f.at(0, 0, -thick), g = facade(kit, c.x, c.z, -f.out.x, -f.out.z), foot = Math.min(0, ground(...a), ground(...at(n / 2)), ground(...b)) - 1, from = Math.hypot(f.at(-half, 0, 0).x - a[0], f.at(-half, 0, 0).z - a[1]) < 0.01, more = t ? breast + t.h * 0.6 : 0, [l0, l1] = from ? [top(...a) + more, top(...b) + more] : [top(...b) + more, top(...a) + more];
    kit.material = wall; kit.quad(f.at(-half, foot, 0), f.at(half, foot, 0), f.at(half, l1, 0), f.at(-half, l0, 0), f.out); kit.quad(g.at(-half, foot, 0), g.at(half, foot, 0), g.at(half, l0, 0), g.at(-half, l1, 0), g.out); kit.quad(f.at(-half, l0, 0), f.at(half, l1, 0), f.at(half, l1, -thick), f.at(-half, l0, -thick), UP);
    if (o.ends) for (const [u, y] of [[-half, l0], [half, l1]]) kit.quad(f.at(u, foot, 0), f.at(u, foot, -thick), f.at(u, y, -thick), f.at(u, y, 0), f.at(u, 0, 0).sub(f.at(0, 0, 0)));
    return;
  }
  for (let k = 0; k < n; k++) {
    const p = at(k), q = at(k + 1), { f, half } = edge(kit, p, q, inside), y = tops[k], foot = Math.min(0, ground(...p), ground(...q), y - 1) - 1, c = f.at(0, 0, -thick), g = facade(kit, c.x, c.z, -f.out.x, -f.out.z);
    kit.material = wall; f.panel(-half, half, foot, y, 0); g.panel(-half, half, foot, y, 0);
    kit.quad(f.at(-half, y, 0), f.at(half, y, 0), f.at(half, y, -thick), f.at(-half, y, -thick), UP);
    for (const s of [-1, 1]) { const turned = Math.hypot(f.at(s * half, 0, 0).x - p[0], f.at(s * half, 0, 0).z - p[1]) < 0.01 ? k - 1 : k + 1, low = tops[turned] === undefined ? foot : tops[turned]; if (low < y) kit.quad(f.at(s * half, low, 0), f.at(s * half, low, -thick), f.at(s * half, y, -thick), f.at(s * half, y, 0), f.at(s, 0, 0).sub(f.at(0, 0, 0))); }
    if (t) parapet(f, -half, half, y, breast, detail, t, worn);
  }
  kit.material = wall;
}
