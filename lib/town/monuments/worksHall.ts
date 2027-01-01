import { turned } from '../../../src/world3d/landmarks/parts.ts';
import { facade, front, v3, type Detail, type Dress, type MeshKit, type Row, type Skin } from './modernParts.ts';

// What the works of about 1910-30 are made of: gabled halls side by side, a boiler's stack, rails.

type Ground = (x: number, z: number) => number;
const UP = v3(0, 1, 0);
/** A wall whose bays differ: each has its own rows, one opening of a row to a bay. */
export function bays(kit: MeshKit, at: readonly [number, number, number, number], u0: number, u1: number, y0: number, y1: number, each: readonly (readonly Row[])[], skin: Skin, detail: Detail, o: Dress = {}) {
  const f = facade(kit, ...at), w = (u1 - u0) / each.length;
  each.forEach((rows, i) => front(f, u0 + w * i, u0 + w * (i + 1), y0, y1, rows, skin, detail, { cellar: false, ...o, n: 1 }));
}
export type Hall = {
  /** its sides and its two ends: front looks to +z */
  x: readonly [number, number]; z: readonly [number, number]; eaves: number; top: number;
  /** the ridge, where it is not in the middle */
  ridge?: number;
  /** windows by wall; a wall left out is bare, `false` is not drawn at all */
  front?: readonly Row[] | false; back?: readonly Row[] | false; left?: readonly Row[] | false; right?: readonly Row[] | false;
  /** the front by bays, in place of `front` */ bays?: readonly (readonly Row[])[];
  dress?: Dress; sides?: Dress; /** how far the tiles pass the ends and the free sides */ over?: number; free?: readonly [boolean, boolean];
};
export function gabledHall(kit: MeshKit, h: Hall, skin: Skin, ground: Ground, detail: Detail) {
  const [x0, x1] = h.x, [z0, z1] = h.z, e = h.eaves, m = h.ridge ?? (x0 + x1) / 2, top = h.top, over = detail === 2 ? 0 : h.over ?? 0.3, [fl, fr] = h.free ?? [true, true];
  const foot = Math.min(0, ...[[x0, z0], [x1, z0], [x0, z1], [x1, z1]].map(([x, z]) => ground(x, z))) - 0.6;
  const wall = (x: number, z: number, nx: number, nz: number, l: number, rows: readonly Row[] | false | undefined, o?: Dress) => { if (rows !== false) front(facade(kit, x, z, nx, nz), -l / 2, l / 2, foot, e, rows ?? [], skin, detail, { cellar: false, land: ground, ...o }); };
  if (h.bays) bays(kit, [(x0 + x1) / 2, z1, 0, 1], (x0 - x1) / 2, (x1 - x0) / 2, foot, e, h.bays, skin, detail, h.dress); else wall((x0 + x1) / 2, z1, 0, 1, x1 - x0, h.front, h.dress); wall((x0 + x1) / 2, z0, 0, -1, x1 - x0, h.back, h.dress);
  wall(x0, (z0 + z1) / 2, -1, 0, z1 - z0, h.left, h.sides); wall(x1, (z0 + z1) / 2, 1, 0, z1 - z0, h.right, h.sides);
  kit.material = skin.wall;
  if (h.front !== false) kit.tri(v3(x0, e, z1), v3(x1, e, z1), v3(m, top, z1), v3(0, 0, 1));
  if (h.back !== false) kit.tri(v3(x0, e, z0), v3(x1, e, z0), v3(m, top, z0), v3(0, 0, -1));
  const a = z0 - over, b = z1 + over, kl = (top - e) / (m - x0), kr = (top - e) / (x1 - m), ol = fl ? over : 0, or = fr ? over : 0;
  kit.material = skin.roof;
  kit.quad(v3(x0 - ol, e - ol * kl, a), v3(x0 - ol, e - ol * kl, b), v3(m, top, b), v3(m, top, a), v3(-kl, 1, 0));
  kit.quad(v3(x1 + or, e - or * kr, a), v3(x1 + or, e - or * kr, b), v3(m, top, b), v3(m, top, a), v3(kr, 1, 0));
  if (detail < 2) {
    // boards under the tiles' edge at the ends
    kit.material = skin.trim;
    for (const [z, n] of [[b, 1], [a, -1]] as const) for (const [x, y] of [[x0 - ol, e - ol * kl], [x1 + or, e - or * kr]] as const) { kit.quad(v3(x, y - 0.22, z), v3(m, top - 0.22, z), v3(m, top, z), v3(x, y, z), v3(0, 0, n)); kit.quad(v3(x, y - 0.03, z), v3(m, top - 0.03, z), v3(m, top - 0.03, z - n * over), v3(x, y - 0.03, z - n * over), v3(0, -1, 0)); }
  }
  if (detail === 0) { kit.material = 'tile'; kit.beam(v3(m, top + 0.03, a), v3(m, top + 0.03, b), 0.24, 0.12, UP, [true, true]); }
}

/** A stack of brick on a square or round foot, tapering, with a collar. */
export function stack(kit: MeshKit, x: number, z: number, foot: number, top: number, r: number, detail: Detail) {
  kit.material = 'brick';
  turned(kit, x, z, [[r * 1.22, foot], [r * 1.22, foot + 5], [r * 1.05, foot + 5.25], [r * 0.74, top - 1.1], [r * 0.9, top - 0.9], [r * 0.9, top - 0.25], [r * 0.78, top], [r * 0.45, top]], [16, 10, 6][detail]);
  if (detail < 2) { kit.material = 'dark'; turned(kit, x, z, [[r * 0.44, top + 0.01], [r * 0.4, top + 0.02]], 8); }
}

/** One track of metre gauge along a line, laid on the ground. */
export function track(kit: MeshKit, line: readonly (readonly [number, number])[], ground: Ground, detail: Detail, gauge = 1) {
  if (detail === 2) return;
  kit.material = 'iron';
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / 2.5)), sx = (b[1] - a[1]) / l, sz = -(b[0] - a[0]) / l;
    for (let j = 0; j < n; j++) for (const s of [-gauge / 2, gauge / 2]) {
      const p = (t: number, w: number) => { const x = a[0] + (b[0] - a[0]) * t + sx * (s + w), z = a[1] + (b[1] - a[1]) * t + sz * (s + w); return v3(x, ground(x, z) + 0.07, z); };
      kit.quad(p(j / n, -0.05), p((j + 1) / n, -0.05), p((j + 1) / n, 0.05), p(j / n, 0.05), UP);
    }
  }
}
