import { steepRoof } from '../../../src/world3d/landmarks/gothic.ts';
import { MeshKit, v3 } from '../../../src/world3d/landmarks/meshKit.ts';
import { boxFaces, facade, swept, turned, type Detail, type Facade, type Opening } from '../../../src/world3d/landmarks/parts.ts';
import { ledge } from '../../../src/world3d/landmarks/wingParts.ts';
import type { Ground } from '../city.ts';
import { upright } from '../glazing.ts';
import { stairAlong, TALL } from './stairs.ts';

// What the buildings from 1500 on share: plastered walls with stone round the windows, cloisters, tiled roofs, gables of any outline,
// belfries, portals. A window near by is a hole in the wall with its pane at the back; at the middle distance a pane laid on it;
// far off a few dark patches of the same weight.

export { boxFaces, facade, ledge, MeshKit, v3 };
export type { Detail, Facade, Ground };
/** x0 z0 x1 z1 */
export type Box = readonly [number, number, number, number];
export type Skin = { wall: string; trim: string; roof: string; glass?: string };
/** A row of openings: sill and head over the floor, half a width, the arch over the head. */
export type Row = {
  y: number; t: number; w: number; rise?: number;
  /** the stone round it, m (0: none) */
  frame?: number;
  /** a moulding over it, or a small gable */
  head?: 'ledge' | 'gable';
  /** the stone under the sill cut to a small drop in the middle and one at each side */
  apron?: boolean;
  /** glazing: panes across and up */
  bars?: readonly [number, number];
  /** an iron balcony before it */
  rail?: boolean;
  /** what closes it, if not glass */
  back?: string;
  /** which of the bays have it */
  only?: (i: number, n: number) => boolean;
  /** left out far off */
  minor?: boolean;
  /** a hole in the wall near by even high up; none: only the rows by the ground are, those above are laid on it */
  deep?: boolean;
};
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
export const PLAIN: Skin = { wall: 'white', trim: 'stone', roof: 'tile' };

/** A window `h` tall from `y`. */
export const window = (y: number, h: number, w = 0.6, more: Partial<Row> = {}): Row => ({ y, t: y + h, w, ...more });
export const mod = (a: number, n: number) => ((a % n) + n) % n;

/** A complex of several volumes, measured in one frame: its origin in metres from the forum, where its front looks, its floor over the sea. */
export type Complex = { at: readonly [number, number]; turn: number; floor: number };
/** One of them: the middle of its own front in that frame and the way it looks there; its outline across, back and up. */
export type Part = { u: number; v: number; nx: number; nz: number; size: readonly [number, number, number]; /** its floor over the sea, where it is not the complex's */ floor?: number };
/** Draws in the complex's frame what has a frame of its own: the joints with its neighbours are exact, and each has its own years. */
export function within(kit: MeshKit, { u, v, nx, nz }: Part, ground: Ground, draw: (kit: MeshKit, ground: Ground) => void) {
  const own = new MeshKit(), to = (x: number, y: number, z: number) => v3((x - u) * nz - (z - v) * nx, y, (x - u) * nx + (z - v) * nz);
  draw(own, (x, z) => ground((x - u) * nz - (z - v) * nx, (x - u) * nx + (z - v) * nz));
  for (const [matter, geometry] of own.finish()) {
    const p = geometry.getAttribute('position'), at = (i: number) => to(p.getX(i), p.getY(i), p.getZ(i));
    kit.material = matter;
    for (let i = 0; i < p.count; i += 3) kit.tri(at(i), at(i + 1), at(i + 2));
  }
}
export type Place = { at: readonly [number, number]; turn: number; size: readonly [number, number, number]; floor: number };
/** What such a part's entry in data/monuments.json says of its place. */
export function placeOf(c: Complex, { u, v, nx, nz, size, floor = c.floor }: Part): Place {
  const a = c.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), r = (n: number) => Math.round(n * 10) / 10;
  return { at: [r(c.at[0] + oz * u + ox * v), r(c.at[1] - ox * u + oz * v)], turn: r(mod(c.turn - Math.atan2(nx, nz) * 180 / Math.PI, 360)), size, floor };
}

/** The lowest ground round a box, a metre down: where its walls end. */
export function footOf(ground: Ground, [x0, z0, x1, z1]: Box) {
  let low = 0;
  const nx = Math.max(1, Math.ceil((x1 - x0) / 8)), nz = Math.max(1, Math.ceil((z1 - z0) / 8));
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) if (i === 0 || j === 0 || i === nx || j === nz) low = Math.min(low, ground(x0 + (x1 - x0) * i / nx, z0 + (z1 - z0) * j / nz));
  return low - 1;
}
/** The highest ground in a box, over the floor (none below it). */
export function highOf(ground: Ground, [x0, z0, x1, z1]: Box, most = 2) {
  let high = 0;
  for (let i = 0; i <= 5; i++) for (let j = 0; j <= 5; j++) high = Math.max(high, ground(x0 + (x1 - x0) * i / 5, z0 + (z1 - z0) * j / 5));
  return Math.min(high, most);
}

export type Dress = { step?: number; n?: number; lite?: boolean; hide?: (u: number, y: number) => boolean; land?: Ground; inset?: number; quoins?: number; /** windows down the wall where the ground falls away under the floor; 'plain': a bare reveal with one bar, no surround */ cellar?: boolean | 'plain'; /** at the far detail, dark patches to a row */ far?: number };

// Keep the same axes on every floor. The stone surround, hood and rail
// need wall too. A measured count takes precedence over the nominal pitch.
export function rowLayout(length: number, rows: readonly Row[], o: Dress) {
  const trim = (r: Row) => {
    const stone = o.lite ? 0 : r.frame ?? 0.18;
    return Math.max(stone + (stone && r.head ? 0.1 : 0), r.rail ? 0.37 : 0);
  };
  const half = rows.reduce((w, r) => Math.max(w, r.w + trim(r)), 0);
  const endPier = o.n ? Math.max(0.45, length / (2 * o.n) - half) : Infinity;
  const edge = Math.max((o.quoins ?? 0) + 0.15, Math.min(0.85, 0.35 + half * 0.4, endPier));
  const gap = 0.28, available = length - 2 * edge;
  const wanted = Math.max(1, Math.round(length / (o.step ?? 3.6)));
  const n = o.n ?? Math.max(1, Math.min(wanted, Math.floor((available + gap) / (2 * half + gap))));
  const radius = n ? Math.min(half, (available - (n - 1) * gap) / n / 2) : 0;
  const pitch = n > 1 ? Math.min(length / n, (available - 2 * radius) / (n - 1)) : 0;
  return { n, edge, pitch, trim, radius };
}
/** One face of a building from u0 to u1 and y0 to y1 with its rows of openings, `rows` from the bottom up. */
export function front(f: Facade, u0: number, u1: number, y0: number, y1: number, rows: readonly Row[], skin: Skin, detail: Detail, o: Dress = {}) {
  const { kit, panel } = f, inset = o.inset ?? 0.24, glass = skin.glass ?? 'glass';
  const under = (u: number) => { const p = f.at(u, 0, 0.6); return o.land ? o.land(p.x, p.z) : 0; };
  const all: Row[] = [];
  if (o.cellar !== false && o.land && y0 < -3.6) for (let y = -3; y > y0 + 1; y -= 3.4) if (!rows.some((r) => r.y < y + 1.6 && r.t + (r.rise ?? 0) > y - 0.3)) all.unshift({ y, t: y + 1.3, w: 0.42, minor: true, ...(o.cellar === 'plain' ? { frame: 0, bars: [2, 1] } : { frame: 0.12, bars: [2, 2] }) }); // (none where the face has a row of its own at that height)
  all.push(...rows.filter(r => r.y >= y0 && r.t > r.y && r.t + (r.rise ?? 0) <= y1));
  const { n, edge, pitch, trim, radius } = rowLayout(u1 - u0, all, o);
  const kept = all.map((row) => {
    const extra = trim(row), width = Math.min(row.w, radius - extra);
    const r = width < row.w ? { ...row, w: width } : row;
    const us: number[] = [];
    if (width < Math.min(row.w, 0.25)) return { r, us };
    for (let i = 0; i < n; i++) {
      if (r.only && !r.only(i, n)) continue;
      const u = (u0 + u1) / 2 + (i - (n - 1) / 2) * pitch;
      const extent = width + extra;
      if (o.hide && [u - extent, u, u + extent].some(x => o.hide!(x, r.y))) continue;
      if (o.land && !r.back && Math.max(under(u - width), under(u + width)) > r.y + 0.03) continue;
      if (under(u) < r.y + (r.t - r.y) * 0.3 + (r.back ? 0.6 : 0)) us.push(u);
    }
    return { r, us };
  }).filter((k) => k.us.length);
  if (detail > 0) { kit.material = skin.wall; panel(u0, u1, y0, y1, 0); }
  if (detail === 2) {
    for (const { r, us } of kept.filter((k) => !k.r.minor).slice(-2)) {
      const m = Math.min(us.length, o.far ?? Math.max(1, Math.min(5, Math.round((u1 - u0) / 13))));
      kit.material = r.back ?? glass;
      for (let i = 0; i < m; i++) {
        // A distant dark patch may occupy only consecutive visible bays.
        const a = Math.floor(i * us.length / m), b = Math.floor((i + 1) * us.length / m) - 1;
        const continuous = us[b] - us[a] <= (b - a) * pitch + 1e-5;
        const u = continuous ? (us[a] + us[b]) / 2 : us[(a + b) >> 1];
        const w = Math.min(r.w * (continuous ? Math.min(2.2, b - a + 1) : 1), u - u0 - edge, u1 - edge - u);
        panel(u - w, u + w, r.y + 0.2, r.t + (r.rise ?? 0) * 0.6, 0.12);
      }
    }
    return;
  }
  const arc = detail === 0 ? 7 : 3, hole = (r: Row, u: number): Opening => ({ u, half: r.w, y0: r.y, spring: r.t, rise: r.rise ?? 0 });
  if (detail === 1) {
    for (const { r, us } of kept) for (const u of us) {
      const fw = r.frame ?? 0.18, o1 = hole(r, u);
      if (!o.lite && fw && !r.minor) { kit.material = skin.trim; if (r.rise) f.fill({ ...o1, half: r.w + fw, rise: r.rise + fw }, 0.06, arc); else panel(u - r.w - fw, u + r.w + fw, r.y - fw, r.t + fw, 0.06); }
      kit.material = r.back ?? glass;
      if (r.rise) f.fill(o1, 0.12, arc); else panel(u - r.w, u + r.w, r.y, r.t, 0.12);
    }
    return;
  }
  // the wall between two rows changes hands half way
  const holes = kept.filter(({ r }) => r.deep ?? r.y < 4.2);
  let y = y0;
  for (const [k, { r, us }] of holes.entries()) {
    const top = r.t + (r.rise ?? 0), next = holes[k + 1], end = next ? Math.max(top + 0.01, (top + next.r.y) / 2) : y1, back = r.back ?? glass, sill = Math.max(y + 0.001, r.y);
    kit.material = skin.wall;
    if (r.rise) f.wall(u0, u1, y, end, us.map((u) => hole({ ...r, y: sill }, u)), arc, { depth: inset, reveal: skin.trim, back });
    else {
      panel(u0, u1, y, sill, 0); panel(u0, u1, r.t, end, 0);
      let from = u0;
      for (const u of us) {
        const [a, b] = [u - r.w, u + r.w], side = f.at(1, 0, 0).sub(f.at(0, 0, 0));
        kit.material = skin.wall; panel(from, a, sill, r.t, 0);
        kit.material = skin.trim;
        kit.quad(f.at(a, sill, 0), f.at(a, r.t, 0), f.at(a, r.t, -inset), f.at(a, sill, -inset), side);
        kit.quad(f.at(b, sill, 0), f.at(b, r.t, 0), f.at(b, r.t, -inset), f.at(b, sill, -inset), side.clone().negate());
        kit.quad(f.at(a, sill, 0), f.at(b, sill, 0), f.at(b, sill, -inset), f.at(a, sill, -inset), UP);
        kit.quad(f.at(a, r.t, 0), f.at(b, r.t, 0), f.at(b, r.t, -inset), f.at(a, r.t, -inset), DOWN);
        kit.material = back; panel(a, b, sill, r.t, -inset);
        from = b;
      }
      kit.material = skin.wall; panel(from, u1, sill, r.t, 0);
    }
    y = end;
  }
  kit.material = skin.wall;
  if (y1 > y) panel(u0, u1, y, y1, 0);
  for (const k of kept) for (const u of k.us) {
    const { r } = k, deep = holes.includes(k), [a, b] = [u - r.w, u + r.w], top = r.t + (r.rise ?? 0), sill = r.y, fw = o.lite ? 0 : r.frame ?? 0.18, d = deep ? -inset : 0.05, [across, up] = r.back ? [0, 0] : r.bars ?? [2, 3];
    kit.material = skin.trim;
    if (deep && fw) {
      if (r.rise) f.surround(hole(r, u), fw, 0.05, arc);
      else { panel(a - fw, a, sill, r.t, 0.04); panel(b, b + fw, sill, r.t, 0.04); panel(a - fw, b + fw, r.t, r.t + fw, 0.04); panel(a - fw, b + fw, sill - fw * 0.8, sill, 0.04); }
    } else if (!deep) {
      if (fw) { if (r.rise) f.fill(hole({ ...r, w: r.w + fw, rise: r.rise + fw, y: sill - fw }, u), 0.04, 5); else panel(a - fw, b + fw, sill - fw, r.t + fw, 0.04); }
      kit.material = r.back ?? glass;
      if (r.rise) f.fill(hole(r, u), d, 5); else panel(a, b, sill, r.t, d);
    }
    if (r.apron && fw) { kit.material = skin.trim; const y = sill - fw * 0.8 + 0.005; for (const [c, h, w] of [[a, 0.1, 0.16], [u, 0.2, 0.3], [b, 0.1, 0.16]]) kit.quad(f.at(c - w, y, 0.04), f.at(c - w * 0.3, y - h, 0.04), f.at(c + w * 0.3, y - h, 0.04), f.at(c + w, y, 0.04), f.out); }
    if (r.head && fw) { kit.material = skin.trim; f.block(a - fw - 0.1, b + fw + 0.1, top + fw + 0.12, top + fw + 0.3, 0, 0.24); if (r.head === 'gable') kit.tri(f.at(a - fw - 0.1, top + fw + 0.3, 0.2), f.at(b + fw + 0.1, top + fw + 0.3, 0.2), f.at(u, top + fw + 0.3 + r.w * 0.55, 0.2), f.out); }
    kit.material = 'white';
    for (let i = 1; i < across; i++) upright(f, { u, half: r.w, spring: r.t, rise: r.rise ?? 0 }, deep ? arc : 5, a + (b - a) * i / across - 0.03, a + (b - a) * i / across + 0.03, sill, d + 0.02);
    if (!o.lite || up < 3) for (let i = 1; i < up; i++) panel(a, b, sill + (r.t - sill) * i / up - 0.03, sill + (r.t - sill) * i / up + 0.03, d + 0.02);
    if (r.rail) balcony(f, u, r.w + 0.35, sill, skin.trim);
  }
}
/** A stone slab with an iron rail before a window. */
export function balcony(f: Facade, u: number, half: number, y: number, slab = 'stone', out = 0.55, high = 0.95) {
  const { kit } = f;
  kit.material = slab; f.block(u - half, u + half, y - 0.16, y, 0, out);
  kit.material = 'iron';
  f.panel(u - half, u + half, y + high - 0.06, y + high, out - 0.04);
  const n = Math.round(half * 2 / 0.4);
  for (let i = 0; i <= n; i++) { const a = u - half + i * 2 * half / n; f.panel(a - 0.012, a + 0.012, y, y + high - 0.06, out - 0.04); }
  for (const s of [-1, 1]) f.kit.quad(f.at(u + s * half, y + high - 0.06, 0), f.at(u + s * half, y + high - 0.06, out), f.at(u + s * half, y + high, out), f.at(u + s * half, y + high, 0), f.at(s, 0, 0).sub(f.at(0, 0, 0)));
}

export type Wing = {
  box: Box; eaves: number; rise: number; skin?: Skin;
  roof?: 'hip' | 'gable' | 'flat' | 'none';
  /** the way of the ridge; none: along the longer side */
  along?: 'x' | 'z';
  rows?: readonly Row[];
  /** of one face, in place of `rows`: front, right, back, left */
  faces?: Partial<Record<'f' | 'r' | 'b' | 'l', readonly Row[]>>;
  /** faces that are not drawn, being against another building */
  hide?: string;
  step?: number; frontCount?: number; lite?: boolean; far?: number; cellar?: boolean;
  /** string courses: y, height, out */
  bands?: readonly (readonly [number, number, number])[];
  /** dressed stone up the corners, m wide */
  quoins?: number;
  over?: number;
  /** the wall over a flat roof */
  parapet?: number;
  leave?: (face: string, u: number, y: number) => boolean;
  foot?: number;
};
/** A block of a building: four walls with their windows down to the ground, mouldings, a roof. */
export function wing(kit: MeshKit, o: Wing, ground: Ground, detail: Detail) {
  const [x0, z0, x1, z1] = o.box, skin = o.skin ?? PLAIN, flat = o.roof === 'flat', foot = o.foot ?? footOf(ground, o.box), top = o.eaves + (flat ? o.parapet ?? 0.7 : 0), over = o.over ?? 0.45, ridge = o.eaves + o.rise;
  for (const [i, { f, half }] of boxFaces(kit, x0, z0, x1, z1).entries()) {
    const name = 'frbl'[i] as 'f' | 'r' | 'b' | 'l';
    if (o.hide?.includes(name)) continue;
    front(f, -half, half, foot, top, o.faces?.[name] ?? o.rows ?? [], skin, detail, { step: o.step, n: name==='f' ? o.frontCount : undefined, lite: o.lite, far: o.far, cellar: o.cellar, land: ground, quoins: o.quoins, hide: o.leave && ((u, y) => o.leave!(name, u, y)) });
    kit.material = skin.trim;
    if (detail < 2) {
      for (const [y, h, d] of o.bands ?? []) ledge(f, -half, half, y, y + h, d, detail);
      if (detail === 0) for (const s of o.quoins ? [-1, 1] : []) f.block(s > 0 ? half - o.quoins! : -half, s > 0 ? half : -half + o.quoins!, foot, top - 0.4, 0, 0.06);
      ledge(f, -half, half, top - 0.42, top, flat ? 0.16 : over * 0.55, detail);
    }
  }
  if (o.roof === 'none') return;
  kit.material = skin.roof;
  if (flat) { flatTop(kit, o.box, top, o.parapet ?? 0.7, skin, detail); return; }
  const alongX = o.along ? o.along === 'x' : x1 - x0 >= z1 - z0, span = alongX ? z1 - z0 : x1 - x0, long = alongX ? x1 - x0 : z1 - z0, gable = o.roof === 'gable', e = gable ? 0.2 : over, hip = gable ? 0 : Math.min(span / 2 + over, long / 2 + over - 0.05);
  const [X0, Z0, X1, Z1] = alongX ? [x0 - e, z0 - over, x1 + e, z1 + over] : [x0 - over, z0 - e, x1 + over, z1 + e];
  steepRoof(kit, X0, Z0, X1, Z1, o.eaves, ridge, alongX ? 'x' : 'z', [hip, hip]);
  if (detail === 0) { kit.material = skin.trim; kit.quad(v3(X0, o.eaves - 0.02, Z0), v3(X1, o.eaves - 0.02, Z0), v3(X1, o.eaves - 0.02, Z1), v3(X0, o.eaves - 0.02, Z1), DOWN); }
  if (gable) {
    if (detail < 2) { gableEdges(kit, o.box, alongX, o.eaves, ridge, over, e, skin, detail); return; }
    kit.material = skin.wall;
    const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, at = ridge - o.rise * over / (span / 2 + over) * 0.1;
    if (alongX) for (const [x, s] of [[x0, -1], [x1, 1]]) kit.tri(v3(x, o.eaves, z0), v3(x, o.eaves, z1), v3(x, at, mz), v3(s, 0, 0));
    else for (const [z, s] of [[z0, -1], [z1, 1]]) kit.tri(v3(x0, o.eaves, z), v3(x1, o.eaves, z), v3(mx, at, z), v3(0, 0, s));
  }
}
/** Over a gable the slope begins at the eaves' edge, not at the wall: the wall goes up to it, and the roof's end gets the thickness of its tiles. */
function gableEdges(kit: MeshKit, [x0, z0, x1, z1]: Box, alongX: boolean, eaves: number, ridge: number, over: number, reach: number, skin: Skin, detail: Detail) {
  const [a0, a1, c0, c1] = alongX ? [x0, x1, z0, z1] : [z0, z1, x0, x1], mid = (c0 + c1) / 2, half = (c1 - c0) / 2, slope = (ridge - eaves) / (half + over), thick = Math.min(0.12, slope * over * 0.6), up = eaves + slope * over;
  const p = (a: number, c: number, y: number) => alongX ? v3(a, y, mid + c) : v3(mid + c, y, a), way = (a: number, c: number) => p(a, c, 0).sub(p(0, 0, 0));
  for (const [wall, s] of [[a0, -1], [a1, 1]]) { kit.material = skin.wall; kit.quad(p(wall, -half, eaves), p(wall, half, eaves), p(wall, half, up), p(wall, -half, up), way(s, 0)); kit.tri(p(wall, -half, up), p(wall, half, up), p(wall, 0, ridge), way(s, 0)); }
  for (const [wall, s] of [[a0, -1], [a1, 1]]) for (const t of [-1, 1]) {
    const end = wall + s * reach, low = t * (half + over), inner = t * (half + over - thick / slope), out = way(s, 0);
    kit.material = skin.roof; kit.quad(p(end, low, eaves), p(end, 0, ridge), p(end, 0, ridge - thick), p(end, inner, eaves), out);
    kit.material = skin.trim; kit.quad(p(end, t * half, up - thick), p(end, 0, ridge - thick), p(wall, 0, ridge - thick), p(wall, t * half, up - thick), DOWN);
    if (detail > 0) continue;
    kit.tri(p(end, inner, eaves), p(end, t * half, up - thick), p(end, t * half, eaves), out);
    kit.quad(p(end, t * half, up - thick), p(wall, t * half, up - thick), p(wall, t * half, eaves), p(end, t * half, eaves), way(0, -t));
  }
}
/** The deck behind a parapet, its inner sides and its top. */
export function flatTop(kit: MeshKit, [x0, z0, x1, z1]: Box, top: number, high: number, skin: Skin, detail: Detail) {
  const t = 0.35, y = top - high, i = [x0 + t, z0 + t, x1 - t, z1 - t] as const;
  if (detail === 2) { kit.quad(v3(x0, top, z0), v3(x1, top, z0), v3(x1, top, z1), v3(x0, top, z1), UP); return; }
  kit.quad(v3(i[0], y, i[1]), v3(i[2], y, i[1]), v3(i[2], y, i[3]), v3(i[0], y, i[3]), UP);
  kit.material = skin.wall;
  for (const [ax, az, bx, bz, nx, nz] of [[i[0], i[1], i[2], i[1], 0, 1], [i[2], i[1], i[2], i[3], -1, 0], [i[2], i[3], i[0], i[3], 0, -1], [i[0], i[3], i[0], i[1], 1, 0]]) kit.quad(v3(ax, y, az), v3(bx, y, bz), v3(bx, top, bz), v3(ax, top, az), v3(nx, 0, nz));
  kit.material = skin.trim;
  rim(kit, [x0, z0, x1, z1], i, top, top);
}
/** What lies between two boxes, one in the other: a wall's top, the pavement of a gallery, a slope of a roof. */
export function rim(kit: MeshKit, [x0, z0, x1, z1]: Box, [a0, b0, a1, b1]: Box, y0: number, y1: number, out = UP) {
  const o = [v3(x0, y0, z0), v3(x1, y0, z0), v3(x1, y0, z1), v3(x0, y0, z1)], i = [v3(a0, y1, b0), v3(a1, y1, b0), v3(a1, y1, b1), v3(a0, y1, b1)];
  for (let k = 0; k < 4; k++) {
    const next = (k + 1) % 4, a = o[k], b = o[next];
    // At a vertical mansard end (São Jerónimo), UP cannot tell which
    // face is outside. Use the outward normal of the eaves there.
    const vertical = y1 > y0 && (k % 2 ? a.x === i[k].x : a.z === i[k].z);
    kit.quad(a, b, i[next], i[k], vertical && out === UP ? v3(b.z - a.z, 0, a.x - b.x) : out);
  }
}

/** The four sides of an open court, each looking into it, with half its length: back, right, front, left of the whole. */
export function courtFaces(kit: MeshKit, [x0, z0, x1, z1]: Box) {
  const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, hx = (x1 - x0) / 2, hz = (z1 - z0) / 2;
  return [{ f: facade(kit, mx, z0, 0, 1), half: hx }, { f: facade(kit, x1, mz, -1, 0), half: hz }, { f: facade(kit, mx, z1, 0, -1), half: hx }, { f: facade(kit, x0, mz, 1, 0), half: hz }];
}
export type Arcade = { /** how far its ceiling and its back run on beyond both ends; else as far as it is deep, as round the corner of a court */ past?: number; step: number; spring: number; rise: number; /** half an opening */ w: number; /** up to the next floor */ top: number; deep: number; /** close view supported by separately modelled shafts */ freeStanding?: boolean; /** columns before its piers, up to the top */ columns?: number };
/** A gallery behind arches on a face, `deep` metres to its own back wall, from y0. */
export function arcade(f: Facade, half: number, y0: number, a: Arcade, skin: Skin, detail: Detail, foot = y0) {
  const { kit, panel, at } = f, n = Math.max(1, Math.round(half * 2 / a.step)), s = half * 2 / n;
  const holes = Array.from({ length: n }, (_, i): Opening => ({ u: -half + (i + 0.5) * s, half: Math.min(a.w, s / 2 - 0.2), y0, spring: y0 + a.spring, rise: a.rise }));
  kit.material = skin.wall;
  if (detail > 0) {
    panel(-half, half, foot, y0 + a.top, 0);
    kit.material = 'dark';
    if (detail === 1) for (const o of holes) f.fill(o, 0.1, 4); else for (let i = 0; i < Math.min(4, n); i++) f.fill({ ...holes[Math.floor((i + 0.5) * n / Math.min(4, n))], half: Math.min(a.w, s / 2) }, 0.1, 2);
    return;
  }
  kit.material = skin.trim;
  if (foot < y0) panel(-half, half, foot, y0, 0);
  const base = a.freeStanding ? y0 + a.spring : y0;
  f.wall(-half, half, base, y0 + a.top, a.freeStanding ? holes.map(o => ({ ...o, y0: base })) : holes, 8, { depth: 0.45, reveal: skin.trim });
  const w = half + (a.past ?? a.deep), D = -a.deep, high = y0 + Math.min(a.top - 0.1, a.spring + a.rise + 0.3);
  // the back of the arches, the ceiling, the wall behind with a door or two
  kit.material = skin.wall;
  kit.quad(at(-w, high, -0.45), at(w, high, -0.45), at(w, high, D), at(-w, high, D), DOWN);
  panel(-w, w, y0, high, D);
  kit.material = 'door';
  for (let i = 0; i < n; i += 3) panel(holes[i].u - 0.55, holes[i].u + 0.55, y0, y0 + 2.3, D + 0.05);
  if (a.columns) {
    kit.material = skin.trim;
    for (let i = 0; i <= n; i++) { const p = at(-half + Math.min(n - 0.12, Math.max(0.12, i)) * s, 0, a.columns); turned(kit, p.x, p.z, [[a.columns * 1.3, y0], [a.columns * 1.3, y0 + 0.4], [a.columns, y0 + 0.45], [a.columns * 0.86, y0 + a.top - 0.7], [a.columns * 1.3, y0 + a.top - 0.4]], 8); }
  }
}

export type Ring = { /** draws its own roof in place of the even one */ roof?: () => void;
  box: Box; court: Box; eaves: number; rise: number; skin?: Skin; step?: number; rows: readonly Row[]; faces?: Wing['faces']; hide?: string; lite?: boolean;
  /** the court's own rows, and its galleries from the ground up */
  courtFloor?: number; inner?: readonly Row[]; innerStep?: number; arcades?: readonly Arcade[]; innerSkin?: Skin;
  bands?: Wing['bands']; quoins?: number; leave?: Wing['leave']; paving?: string; well?: boolean; cellar?: boolean; far?: number;
};
/** Four ranges round an open court, under one roof running round. */
export function ring(kit: MeshKit, o: Ring, ground: Ground, detail: Detail) {
  const skin = o.skin ?? PLAIN, inside = o.innerSkin ?? skin, [x0, z0, x1, z1] = o.box, [a0, b0, a1, b1] = o.court, e = 0.45;
  wing(kit, { box: o.box, eaves: o.eaves, rise: 0, roof: 'none', skin, rows: o.rows, faces: o.faces, hide: o.hide, step: o.step, lite: o.lite, bands: o.bands, quoins: o.quoins, leave: o.leave, cellar: o.cellar, far: o.far }, ground, detail);
  const floor = o.courtFloor ?? highOf(ground, o.court, 1.5), high = (o.arcades ?? []).reduce((s, a) => s + a.top, 0);
  for (const { f, half } of courtFaces(kit, o.court)) {
    let y = 0;
    for (const a of o.arcades ?? []) { arcade(f, half, y, a, inside, detail, y ? y : -1); y += a.top; if (detail === 0) { kit.material = inside.trim; f.block(-half, half, y - 0.12, y + 0.1, 0, 0.1); } }
    front(f, -half, half, high || -1, o.eaves, (o.inner ?? o.rows).filter((r) => r.y > high || !high), inside, detail, { step: o.innerStep ?? o.step, lite: o.lite, cellar: false, far: Math.min(3, o.far ?? 3) });
    kit.material = inside.trim;
    if (detail === 0) ledge(f, -half, half, o.eaves - 0.35, o.eaves, 0.2, detail, false);
  }
  kit.material = o.paving ?? 'paving';
  const g = o.arcades?.length ? o.arcades[0].deep : 0;
  kit.quad(v3(a0 - g, floor + 0.04, b0 - g), v3(a1 + g, floor + 0.04, b0 - g), v3(a1 + g, floor + 0.04, b1 + g), v3(a0 - g, floor + 0.04, b1 + g), UP);
  if (o.well && detail < 2) { kit.material = inside.trim; swept(kit, Array.from({ length: 8 }, (_, k) => { const t = (k + 0.5) * Math.PI / 4; return [(a0 + a1) / 2 + Math.cos(t) * 1.6, (b0 + b1) / 2 + Math.sin(t) * 1.6] as [number, number]; }), [[0.3, floor], [0.3, floor + 0.25], [0, floor + 0.25], [0, floor + 1.05], [-0.3, floor + 1.05]]); }
  if (o.roof) o.roof(); else ringRoof(kit, o.box, o.court, o.eaves, o.rise, skin, detail, e);
}
export function ringRoof(kit: MeshKit, [x0, z0, x1, z1]: Box, [a0, b0, a1, b1]: Box, eaves: number, rise: number, skin: Skin, detail: Detail, e = 0.45) {
  const mid: Box = [(x0 + a0) / 2, (z0 + b0) / 2, (x1 + a1) / 2, (z1 + b1) / 2], O: Box = [x0 - e, z0 - e, x1 + e, z1 + e], I: Box = [a0 + e, b0 + e, a1 - e, b1 - e];
  kit.material = skin.roof;
  rim(kit, O, mid, eaves, eaves + rise); rim(kit, mid, I, eaves + rise, eaves);
  if (detail === 0) { kit.material = skin.trim; rim(kit, O, [x0, z0, x1, z1], eaves - 0.02, eaves - 0.02, DOWN); rim(kit, [a0, b0, a1, b1], I, eaves - 0.02, eaves - 0.02, DOWN); }
}

/** An upright slab of any outline the same to both sides of `u`: [half its width, y] from the bottom up; its face, edges, and back if it is seen. */
export function shaped(f: Facade, u: number, line: readonly (readonly [number, number])[], d0: number, d1: number, back = d0 < 0 /* what begins behind the wall stands over it by itself, and is seen from behind */) {
  const { kit, at, out } = f, side = at(1, 0, 0).sub(at(0, 0, 0));
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, y0] = line[i], [b, y1] = line[i + 1];
    if (y1 > y0) { kit.quad(at(u - a, y0, d1), at(u + a, y0, d1), at(u + b, y1, d1), at(u - b, y1, d1), out); if (back) kit.quad(at(u - a, y0, d0), at(u + a, y0, d0), at(u + b, y1, d0), at(u - b, y1, d0), out.clone().negate()); }
    for (const s of [-1, 1]) kit.quad(at(u + s * a, y0, d0), at(u + s * a, y0, d1), at(u + s * b, y1, d1), at(u + s * b, y1, d0), side.clone().multiplyScalar(s * (y1 - y0)).add(v3(0, a - b, 0)));
  }
  const [t, y] = line[line.length - 1];
  if (t > 0.01) kit.quad(at(u - t, y, d0), at(u + t, y, d0), at(u + t, y, d1), at(u - t, y, d1), UP);
}
/** The outline of a scroll sweeping in from half a width to another: concave, as a church front draws in. */
export const scroll = (a: number, b: number, y0: number, y1: number, n = 5) => Array.from({ length: n + 1 }, (_, i): [number, number] => { const t = i / n; return [b + (a - b) * (1 - Math.sin(t * Math.PI / 2)), y0 + (y1 - y0) * (1 - Math.cos(t * Math.PI / 2))]; });
/** The outline of a round-headed gable. */
export const round = (a: number, y0: number, rise: number, n = 6) => Array.from({ length: n + 1 }, (_, i): [number, number] => { const t = i / n * Math.PI / 2; return [a * Math.cos(t), y0 + rise * Math.sin(t)]; });

/** A pyramid or an urn on a parapet. */
export function finial(kit: MeshKit, x: number, z: number, y: number, h: number, detail: Detail, urn = false) {
  if (detail === 2) return;
  if (detail === 1) { turned(kit, x, z, [[h * 0.16, y], [0, y + h]], 4, Math.PI / 4); return; }
  if (urn) turned(kit, x, z, [[h * 0.16, y], [h * 0.09, y + h * 0.3], [h * 0.22, y + h * 0.55], [h * 0.12, y + h * 0.8], [0, y + h]], 5);
  else { turned(kit, x, z, [[h * 0.2, y], [h * 0.2, y + h * 0.28]], 4, Math.PI / 4); turned(kit, x, z, [[h * 0.15, y + h * 0.28], [h * 0.04, y + h * 0.88], [h * 0.07, y + h * 0.93], [0, y + h]], 4, Math.PI / 4); }
}
/** A stone cross facing the front's way. */
export function crossOn(f: Facade, u: number, y: number, h: number, d: number, detail: Detail) {
  if (detail === 2) return;
  const { kit } = f, w = h * 0.05;
  if (detail === 0) { const p = f.at(u, 0, d); turned(kit, p.x, p.z, [[h * 0.14, y], [h * 0.05, y + h * 0.2]], 4, Math.PI / 4); }
  f.block(u - w, u + w, y, y + h, d - w, d + w); f.block(u - h * 0.28, u + h * 0.28, y + h * 0.62, y + h * 0.62 + w * 2, d - w, d + w);
  // (a block has no back; a cross on a roof has one)
  const behind = (l: number, r: number, y0: number, y1: number) => kit.quad(f.at(l, y0, d - w), f.at(r, y0, d - w), f.at(r, y1, d - w), f.at(l, y1, d - w), f.out.clone().negate());
  behind(u - w, u + w, y, y + h); behind(u - h * 0.28, u + h * 0.28, y + h * 0.62, y + h * 0.62 + w * 2);
}

export type Cap = 'pyramid' | 'dome' | 'spire' | 'flat';
/** A square tower with a bell in an arch on every side: middle x, z, half a side, its walls to y1, the bells from `bells`. */
export function belfry(kit: MeshKit, x: number, z: number, half: number, foot: number, bells: number, y1: number, cap: Cap, high: number, skin: Skin, detail: Detail, windows: readonly Row[] = []) {
  if (detail === 2) {
    kit.material = skin.wall; kit.box(x, z, foot, y1, half, half, [false, cap !== 'pyramid']);
    kit.material = 'dark'; for (const { f, half: h } of boxFaces(kit, x - half, z - half, x + half, z + half)) f.panel(-h * 0.45, h * 0.45, bells + 0.5, y1 - 1, 0.08);
    kit.material = cap === 'dome' ? skin.trim : skin.roof;
    if (cap === 'pyramid') turned(kit, x, z, [[half * Math.SQRT2 + 0.4, y1], [0, y1 + high]], 4, Math.PI / 4); else if (cap !== 'flat') turned(kit, x, z, cap === 'dome' ? [[half * 0.95, y1], [half * 0.7, y1 + high * 0.5], [0, y1 + high]] : [[half * 0.8, y1], [0, y1 + high]], 5);
    return;
  }
  for (const { f, half: h } of boxFaces(kit, x - half, z - half, x + half, z + half)) {
    front(f, -h, h, foot, bells, windows, skin, detail, { n: 1, cellar: false, far: 0 });
    const o: Opening = { u: 0, half: h * 0.42, y0: bells + 0.5, spring: y1 - h * 0.42 - 0.9, rise: h * 0.42 };
    kit.material = skin.wall;
    if (detail === 0) f.wall(-h, h, bells, y1, [o], 8, { depth: 0.6, reveal: skin.trim, back: 'dark' });
    else { f.panel(-h, h, bells, y1, 0); kit.material = 'dark'; f.fill(o, 0.1, 4); }
    kit.material = skin.trim;
    if (detail === 0) for (const s of [-1, 1]) f.block(s > 0 ? h - 0.45 : -h, s > 0 ? h : -h + 0.45, foot, y1, 0, 0.1);
    ledge(f, -h, h, bells - 0.35, bells, 0.28, detail); ledge(f, -h, h, y1 - 0.4, y1, 0.36, detail);
  }
  if (detail === 0) { kit.material = 'iron'; turned(kit, x, z + half - 0.45, [[half * 0.24, bells + 0.9], [half * 0.16, bells + 1.6], [half * 0.1, bells + 2.1], [0, bells + 2.2]], 8); }
  kit.material = cap === 'dome' ? skin.trim : skin.roof;
  const n = detail === 0 ? 8 : 4, r = half * Math.SQRT2;
  if (cap === 'flat') kit.quad(v3(x - half, y1, z - half), v3(x + half, y1, z - half), v3(x + half, y1, z + half), v3(x - half, y1, z + half), UP);
  else if (cap === 'dome') { kit.quad(v3(x - half, y1, z - half), v3(x + half, y1, z - half), v3(x + half, y1, z + half), v3(x - half, y1, z + half), UP); turned(kit, x, z, [[half * 0.95, y1], [half * 0.95, y1 + high * 0.15], [half * 0.86, y1 + high * 0.4], [half * 0.55, y1 + high * 0.66], [half * 0.16, y1 + high * 0.8], [half * 0.12, y1 + high * 0.92], [0, y1 + high]], 12); }
  else if (cap === 'spire') { kit.quad(v3(x - half, y1, z - half), v3(x + half, y1, z - half), v3(x + half, y1, z + half), v3(x - half, y1, z + half), UP); turned(kit, x, z, [[half * 0.8, y1], [0, y1 + high]], n, Math.PI / n); }
  else turned(kit, x, z, [[r + 0.4, y1], [0, y1 + high]], 4, Math.PI / 4);
  kit.material = skin.trim;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) if (cap !== 'pyramid' && cap !== 'flat') finial(kit, x + sx * (half - 0.3), z + sz * (half - 0.3), y1, 1.5, detail);
}

/** A doorway with half columns, a beam and a gable, standing out of a wall. `top`: of the door; `beam`: of the whole order. */
export type Portal = { u?: number; half: number; top: number; rise?: number; beam: number; gable?: 'peak' | 'round' | 'none'; columns?: 0 | 1 | 2; r?: number; out?: number; y0?: number; door?: string };
export function portal(f: Facade, o: Portal, stone: string, detail: Detail) {
  const { kit, block } = f, { u = 0, half, top, rise = 0, beam, gable = 'peak', columns = 1, out = 0.5, y0 = 0, door = 'door' } = o, r = o.r ?? Math.max(0.16, half * 0.17), span = half + 0.25 + columns * r * 2.7;
  kit.material = door;
  if (detail === 2) { if (half > 1) f.panel(u - half, u + half, y0, top + rise * 0.7, 0.2); return; }
  f.fill({ u, half, y0, spring: top, rise }, 0.06, detail === 0 ? 8 : 4);
  kit.material = stone;
  if (rise) f.surround({ u, half, y0, spring: top, rise }, 0.25, 0.14, detail === 0 ? 8 : 4);
  else { block(u - half - 0.25, u - half, y0, top, 0, 0.16); block(u + half, u + half + 0.25, y0, top, 0, 0.16); block(u - half - 0.25, u + half + 0.25, top, top + 0.3, 0, 0.16); }
  const h = beam - Math.max(0.5, (beam - y0) * 0.1);
  for (let k = 0; k < columns; k++) for (const s of [-1, 1]) {
    const p = f.at(u + s * (half + 0.25 + r * 1.35 + k * r * 2.7), 0, out - r * 1.2);
    if (detail === 1) { block(u + s * (half + 0.25 + r * 1.35 + k * r * 2.7) - r, u + s * (half + 0.25 + r * 1.35 + k * r * 2.7) + r, y0, h, 0, out - 0.1); continue; }
    turned(kit, p.x, p.z, [[r * 1.4, y0], [r * 1.4, y0 + r * 3], [r, y0 + r * 3.2], [r * 0.86, h - r], [r * 1.35, h - r * 0.4], [r * 1.35, h]], 8);
  }
  block(u - span, u + span, h, beam - 0.18, 0, out); block(u - span - 0.15, u + span + 0.15, beam - 0.18, beam, 0, out + 0.18);
  if (gable === 'peak') shaped(f, u, [[span + 0.15, beam], [0, beam + span * 0.42]], 0, out + 0.05);
  if (gable === 'round') shaped(f, u, round(span + 0.1, beam, span * 0.5, detail === 0 ? 6 : 3), 0, out + 0.05);
}
/** Steps up to a door: `half` at the top, down to the ground, spreading to three sides. */
export function steps(f: Facade, u: number, half: number, top: number, ground: Ground, detail: Detail, o: { landing?: number; run?: number; rise?: number; spread?: boolean; apron?: number } = {}) {
  const { landing = 1.4, run = 0.34, spread = true } = o, p = f.at(u, 0, landing + 1.5), low = ground(p.x, p.z);
  if (detail === 2 || top - low < 0.05) return;
  if (top - low > TALL) return stairAlong(f, u, half + 0.4, top, ground, detail, f.kit.material);
  const n = Math.min(detail === 0 ? 24 : 4, Math.max(1, Math.round((top - low) / (o.rise ?? 0.16)))), rise = (top - low) / n, go = run * (top - low) / 0.16 / n;
  // Continue the last stones into the crossfall below the sampled centre.
  const count=n+(detail ? 0 : o.apron ?? 0);
  for (let i = 0; i < count; i++) { const w = half + (spread ? i * go : 0); f.block(u - w, u + w, Math.min(low,top-i*rise) - 0.6, top - i * rise, 0, landing + i * go); }
}
/** Half-round steps up to a face (or half a polygon, of `m` sides): `r1` across half at the foot, `r0` at the top. */
export function fan(f: Facade, u: number, r0: number, r1: number, low: number, top: number, detail: Detail, m = [16, 6, 3][detail]) {
  const { kit, at } = f, n = [Math.max(1, Math.round((top - low) / 0.17)), 3, 1][detail], q = (k: number, r: number, y: number) => at(u + Math.cos(Math.PI * k / m) * r, y, Math.sin(Math.PI * k / m) * r), mid = (k: number) => at(Math.cos(Math.PI * (k + 0.5) / m), 0, Math.sin(Math.PI * (k + 0.5) / m)).sub(at(0, 0, 0));
  for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) {
    const r = r1 - i * (r1 - r0) / n, l = i < n - 1 ? r - (r1 - r0) / n : 0, a = i ? low + (top - low) * i / n : low - 1, b = low + (top - low) * (i + 1) / n;
    kit.quad(q(k, r, a), q(k + 1, r, a), q(k + 1, r, b), q(k, r, b), mid(k));
    if (l) kit.quad(q(k, r, b), q(k + 1, r, b), q(k + 1, l, b), q(k, l, b), UP); else kit.tri(q(k, r, b), q(k + 1, r, b), at(u, b, 0), UP);
  }
}
/** A rail of stone balusters or iron along a face, seen from both sides. */
export function rail(f: Facade, u0: number, u1: number, y: number, h: number, d: number, matter: string, detail: Detail, stone = true) {
  const { kit, at, panel, out } = f;
  kit.material = matter;
  const both = (a: number, b: number, y0: number, y1: number, t: number) => { panel(a, b, y0, y1, d + t); kit.quad(at(a, y0, d - t), at(b, y0, d - t), at(b, y1, d - t), at(a, y1, d - t), out.clone().negate()); };
  if (detail === 2) return;
  if (detail === 1) { both(u0, u1, y + (stone ? 0.1 : h - 0.1), y + h, 0.08); return; }
  const t = stone ? 0.11 : 0.03, top = stone ? 0.14 : 0.05;
  both(u0, u1, y + h - top, y + h, t); kit.quad(at(u0, y + h, d - t), at(u1, y + h, d - t), at(u1, y + h, d + t), at(u0, y + h, d + t), UP);
  if (stone) { both(u0, u1, y, y + 0.12, t); kit.quad(at(u0, y + 0.12, d - t), at(u1, y + 0.12, d - t), at(u1, y + 0.12, d + t), at(u0, y + 0.12, d + t), UP); }
  const step = stone ? 0.5 : 0.3, w = stone ? 0.09 : 0.015, n = Math.min(160, Math.round((u1 - u0) / step));
  for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * i / n; both(u - w, u + w, y + (stone ? 0.12 : 0), y + h - top, stone ? 0.06 : 0.012); }
  if (stone) for (let i = 0, m = Math.max(1, Math.round((u1 - u0) / 4)); i <= m; i++) { const u = u0 + (u1 - u0) * i / m; f.block(u - 0.17, u + 0.17, y, y + h + 0.06, d - 0.18, d + 0.18); }
}
/** A flat pier up a wall with its foot and head. */
export function pilaster(f: Facade, u: number, w: number, y0: number, y1: number, d: number, detail: Detail) {
  if (detail === 2) return;
  if (detail === 1) { f.panel(u - w, u + w, y0, y1, d); return; }
  f.block(u - w, u + w, y0, y1, 0, d);
  if (detail === 0) { f.block(u - w - 0.09, u + w + 0.09, y0, y0 + w * 1.1, 0, d + 0.08); f.block(u - w - 0.09, u + w + 0.09, y1 - w * 0.8, y1, 0, d + 0.09); }
}
/** Paving that lies on the ground, or level at the floor where the ground is lower. */
export function paved(kit: MeshKit, [x0, z0, x1, z1]: Box, ground: Ground, matter: string, detail: Detail, o: { level?: boolean; over?: number; step?: number } = {}) {
  const step = [o.step ?? 5, 12, 40][detail], nx = Math.max(1, Math.round((x1 - x0) / step)), nz = Math.max(1, Math.round((z1 - z0) / step)), y = (x: number, z: number) => (o.level ? 0 : ground(x, z)) + (o.over ?? 0.06);
  kit.material = matter;
  if (o.level) { kit.quad(v3(x0, y(0, 0), z0), v3(x1, y(0, 0), z0), v3(x1, y(0, 0), z1), v3(x0, y(0, 0), z1), UP); return; }
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = x0 + (x1 - x0) * i / nx, b = x0 + (x1 - x0) * (i + 1) / nx, c = z0 + (z1 - z0) * j / nz, d = z0 + (z1 - z0) * (j + 1) / nz; kit.quad(v3(a, y(a, c), c), v3(b, y(b, c), c), v3(b, y(b, d), d), v3(a, y(a, d), d), UP); }
}
/** A retaining or garden wall between two points, its top level or over the ground, down into it. */
export function walling(kit: MeshKit, a: readonly [number, number], b: readonly [number, number], thick: number, ground: Ground, matter: string, detail: Detail, o: { top?: number | readonly [number, number]; high?: number; cope?: string } = {}) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = o.top !== undefined ? 1 : Math.max(1, Math.round(len / [6, 16, 60][detail])), dx = (b[0] - a[0]) / len, dz = (b[1] - a[1]) / len, px = -dz * thick / 2, pz = dx * thick / 2;
  for (let i = 0; i < n; i++) {
    const p = [a[0] + dx * len * i / n, a[1] + dz * len * i / n], q = [a[0] + dx * len * (i + 1) / n, a[1] + dz * len * (i + 1) / n], [tp, tq] = o.top === undefined ? [p, q].map((e) => ground(e[0], e[1]) + (o.high ?? 2.4)) : typeof o.top === 'number' ? [o.top, o.top] : o.top;
    const fp = Math.min(ground(p[0], p[1]), tp) - 1, fq = Math.min(ground(q[0], q[1]), tq) - 1;
    kit.material = matter;
    for (const s of [-1, 1]) kit.quad(v3(p[0] + s * px, fp, p[1] + s * pz), v3(q[0] + s * px, fq, q[1] + s * pz), v3(q[0] + s * px, tq, q[1] + s * pz), v3(p[0] + s * px, tp, p[1] + s * pz), v3(s * px, 0, s * pz));
    if (i === 0) kit.quad(v3(p[0] - px, fp, p[1] - pz), v3(p[0] + px, fp, p[1] + pz), v3(p[0] + px, tp, p[1] + pz), v3(p[0] - px, tp, p[1] - pz), v3(-dx, 0, -dz));
    if (i === n - 1) kit.quad(v3(q[0] - px, fq, q[1] - pz), v3(q[0] + px, fq, q[1] + pz), v3(q[0] + px, tq, q[1] + pz), v3(q[0] - px, tq, q[1] - pz), v3(dx, 0, dz));
    kit.material = o.cope ?? matter;
    kit.quad(v3(p[0] - px, tp, p[1] - pz), v3(q[0] - px, tq, q[1] - pz), v3(q[0] + px, tq, q[1] + pz), v3(p[0] + px, tp, p[1] + pz), UP);
  }
}
