import { v3, type MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../build.ts';
import type { Ground } from '../city.ts';
import { facade, type Facade } from './medievalKit.ts';

/**
 * The palace of Sub-Ripas as measured, for both its halves (sites/coimbra-timeline/dossiers/sub-ripas.md).
 * Plan: u to the north along the lane, v to the east, metres from the old middle of the Lower House's front; h: metres over the sea.
 * Roofs: the roof plan in Trindade 2006 (p. 417) laid on the laser survey of 2024, half of its points within 5 cm. Walls: the ground plan of about 1940
 * (gaps1-183) on the same survey. The wing's south wall and the court's gate: the measured photographs of the council's survey (rua 18), good to 5 cm.
 * The front to the lane stands where the laser of 2024 touches it in 24 points, within 10 cm; what is on it: five photographs of 1872-1955 and 2025 whose
 * cameras were solved together with the wing's wall, good to some 10 cm up and 30 cm along.
 */
export type UV = readonly [number, number];
export type UVH = readonly [number, number, number];
export const FLOOR = 51.8;
/** Where the measured heights end that stand on the lane: the eaves. Over them nothing moves with the lane. */
const EAVES = 63.75, SILL = 52.42;

/** A half of the palace in its own frame: places of the plan, walls between two of them, heights on the lane's side. */
export type House = ReturnType<typeof house>;
export function house(kit: MeshKit, ground: Ground, half: 'lower' | 'upper') {
  const xz = ([u, v]: UV): [number, number] => half === 'lower' ? [u + 0.4, v - 0.6] : [2.002 - u, -1.276 - v];
  const p = ([u, v]: UV, h: number) => { const [x, z] = xz([u, v]); return v3(x, h - FLOOR, z); };
  const land = (q: UV) => ground(...xz(q)) + FLOOR;
  // The lane of the town's relief lies up to a metre under the measured one. What stands on the lane is let down with it, evenly from the eaves to the sill.
  const base = Math.max(-0.7, Math.min(SILL - FLOOR, ground(...xz([2.2, 0.6])) + 0.16));
  /** The height over this model's floor of what is measured at `h` on the side of the lane. */
  const Y = (h: number) => h >= EAVES ? h - FLOOR : EAVES - FLOOR - (EAVES - h) * (EAVES - FLOOR - base) / (EAVES - SILL);
  /** The wall from `a` to `b`, left to right as seen from outside, its middle line at `o` metres from `a`. */
  const wall = (a: UV, b: UV, o = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2, out = 0): Facade => {
    const [x0, z0] = xz(a), [x1, z1] = xz(b), l = Math.hypot(x1 - x0, z1 - z0), ex = (x1 - x0) / l, ez = (z1 - z0) / l;
    return facade(kit, x0 + ex * o - ez * out, z0 + ez * o + ex * out, -ez, ex);
  };
  /** The lowest the ground comes along a line, and a little into it. */
  const foot = (...at: UV[]) => { let y = Infinity; at.forEach((a, i) => { const b = at[(i + 1) % at.length]; for (let k = 0; k < 4; k++) y = Math.min(y, land([a[0] + (b[0] - a[0]) * k / 4, a[1] + (b[1] - a[1]) * k / 4])); }); return Math.min(y, FLOOR) - 0.5 - FLOOR; };
  return { kit, ground, xz, p, land, Y, wall, foot };
}

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
/**
 * A roof of flat slopes: its corners, its triangles, and the ring of its eaves, the house on the left of the way round. Its edge is closed with the
 * ends of the tiles and a strip back to the walls, `over` metres in.
 */
export function roof(h: House, at: Record<string, UVH>, faces: string, ring: string, detail: Detail, o: { tile?: string; over?: number; thick?: number; lip?: string; /** the ring does not close: its last side lies against a wall */ open?: boolean } = {}) {
  const { kit } = h, { tile = 'tileOld', over = 0.45, thick = 0.16, lip = tile } = o, keep = kit.material, q = (k: string, dh = 0) => { const [u, v, y] = at[k]; return h.p([u, v], y + dh); };
  kit.material = tile;
  for (const t of faces.split(',')) { const [a, b, c] = t.trim().split(' '); kit.tri(q(a), q(b), q(c), UP); }
  if (detail < 2 && ring) {
    const names = ring.split(' ');
    for (let i = 0; i < names.length - (o.open ? 1 : 0); i++) {
      const a = names[i], b = names[(i + 1) % names.length], [A, B] = [at[a], at[b]], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, out: UV = [-(B[1] - A[1]) / l, (B[0] - A[0]) / l];
      const n = h.p([A[0] + out[0], A[1] + out[1]], 0).sub(h.p([A[0], A[1]], 0)), back = ([u, v, y]: UVH) => h.p([u - out[0] * over, v - out[1] * over], y - thick);
      kit.material = lip; kit.quad(q(a), q(b), q(b, -thick), q(a, -thick), n);
      kit.material = 'timber'; kit.quad(q(a, -thick), q(b, -thick), back(B), back(A), DOWN);
    }
  }
  kit.material = keep;
}
/** The hips and ridges, a row of round tiles each. */
export function ridges(h: House, at: Record<string, UVH>, lines: string, detail: Detail) {
  if (detail) return;
  const keep = h.kit.material; h.kit.material = 'tileOld';
  for (const l of lines.split(',')) { const [a, b] = l.trim().split(' ').map((k) => { const [u, v, y] = at[k]; return h.p([u, v], y + 0.03); }); h.kit.beam(a, b, 0.26, 0.15, UP, [true, true]); }
  h.kit.material = keep;
}
/** A level top over a plan: a terrace's floor. */
export const deck = (h: House, ring: readonly UV[], y: number) => h.kit.fan(ring.map((a) => h.p(a, y)), UP);
/** The side `i` of a plan, left to right as seen from outside, whichever way round the plan is written; `flip` tells that its ends were exchanged. */
export function side(ring: readonly UV[], i: number): { a: UV; b: UV; flip: boolean } {
  const area = ring.reduce((s, [u, v], k) => { const [x, y] = ring[(k + 1) % ring.length]; return s + v * x - u * y; }, 0), p = ring[i], q = ring[(i + 1) % ring.length];
  return area > 0 ? { a: p, b: q, flip: false } : { a: q, b: p, flip: true };
}
/** Plain walls round a plan from the ground up, with a breast that stands `breast` over its floor; the sides named in `skip` are left out. */
export function block(h: House, ring: readonly UV[], top: number, detail: Detail, o: { breast?: number; thick?: number; wall?: string; floor?: string; skip?: readonly number[]; foot?: number } = {}) {
  const { kit } = h, { breast = 0, thick = 0.35, wall = 'plaster', floor = 'paving', skip = [], foot = h.foot(...ring) } = o;
  ring.forEach((_, i) => {
    if (skip.includes(i)) return;
    const { a, b } = side(ring, i), l = Math.hypot(b[0] - a[0], b[1] - a[1]), f = h.wall(a, b);
    kit.material = wall; f.panel(-l / 2, l / 2, foot, top + breast - FLOOR, 0);
    if (breast && detail < 2) { h.wall(b, a, l / 2, thick).panel(-l / 2, l / 2, top - FLOOR, top + breast - FLOOR + 0.1, 0); kit.material = 'stoneOld'; f.block(-l / 2, l / 2, top + breast - FLOOR, top + breast - FLOOR + 0.1, -thick, 0.05); }
  });
  kit.material = floor; deck(h, ring, detail < 2 ? top : top + breast); // (from afar level with its breast)
}

// --- the Lower House ---
/** Its walls, the house on the left: the front to the lane first. The last side is the step between the two fronts. */
export const HALL = { s: [-5.69, 0.43], n: [7.58, -2.02], g: [-2.41, -18.38], f: [-10.13, -14.44], e: [-6.81, -7.45], d: [-12.01, -6.26], c: [-11.5, -0.19], b: [-5.72, -0.66] } as const satisfies Record<string, UV>;
export const HALL_ROOF: Record<string, UVH> = {
  A: [8.77, -1.67, 63.58], B: [-5.68, 1, 63.55], B2: [-5.71, -0.31, 63.7], C: [-11.92, 0.2, 63.48], D: [-12.49, -6.61, 63.61], E: [-7.46, -7.76, 63.71], F: [-10.72, -14.64, 63.52], G: [-2.24, -18.97, 63.45], H: [0.56, -14.58, 63.45], I: [5.76, -6.03, 63.62],
  r1: [2.5, -4.22, 65.19], r1b: [0.75, -7.64, 65.39], v1: [0.95, -1.08, 63.83], v1b: [-2.08, -8.45, 63.96], r2: [-2.56, -2.79, 64.77], r2b: [-3.94, -5.87, 65.16], v2: [-4.44, -0.83, 63.8], J: [-6.54, -6.44, 64.05], s: [-8.82, -3.89, 65], hp: [-4.33, -12.84, 65.29], K: [0.52, -11.36, 64.08], K2: [1.62, -9.5, 64.2], K3: [1.14, -10.24, 63.89],
};
export const HALL_SLOPES = 'A r1 I,A v1 r1,A B v1,v1 B r2,B v2 r2,r1 v1 r1b,v1 v1b r1b,v1 r2 v1b,r2 r2b v1b,r2 v2 r2b,v2 J r2b,r2b J v1b,I r1 K2,r1 r1b K2,r1b K3 K2,r1b v1b K3,B B2 v2,v2 B2 C,v2 C s,v2 s J,C D s,D E s,E J s,K3 v1b hp,v1b J hp,K3 hp K,J E hp,E F hp,F G hp,G H hp,H K hp,I K2 K,I K H,K2 K3 K';
export const HALL_RIDGES = 'A r1,I r1,r1 r1b,r2 r2b,r2 B,C s,D s,s J,hp F,hp G,hp v1b';
/** The tower of the wall: its solid foot is the outline of data/walls.json, the storey on it follows the roof. */
export const TOWER_FOOT: readonly UV[] = [[10.3499, -9.1082], [6.0495, -17.6904], [-0.5667, -14.3749], [3.7347, -5.7925]];
export const TOWER: readonly UV[] = [[10.15, -9.25], [5.55, -17.2], [-0.45, -13.6], [3.95, -5.95]];
export const TOWER_ROOF: Record<string, UVH> = { T1: [10.88, -9.5, 63.92], T2: [4.22, -5.17, 63.89], T3: [-0.9, -13.59, 64.05], T4: [5.52, -17.69, 64.03], R1: [5.43, -10.69, 65.43], R2: [4.37, -12.39, 65.56] };
/** The glazed lantern over the stair, on the laser survey; on no photograph of before 1960. */
export const LANTERN = { ring: [[-1.3, -6.05], [-5.7, -4.25], [-6.19, -5.81], [-1.79, -7.61]] as readonly UV[], from: 1990, eaves: 65.75, top: 66.3 };
/** Terraces on the slope: outline, the height of the floor, of the breast over it. */
export const TERRACES = {
  turret: { ring: [[10.95, -1.36], [7.4, -4.2], [11.3, -3.5], [15.5, -2.9], [15.4, -0.8]] as readonly UV[], top: 62.4, breast: 0.7 },
  step: { ring: [[15.4, -0.8], [15.5, -2.9], [16.7, -2.7], [16.7, -0.7]] as readonly UV[], top: 61.1, breast: 0 },
  north: { ring: [[7.4, -4.2], [4.6, -6], [8.6, -8.6], [10.41, -5.74], [11.3, -3.5]] as readonly UV[], top: 56.5, breast: 0.7 },
  garden: { ring: [[-2.41, -18.38], [-4.15, -22.7], [-12.6, -18.4], [-10.13, -14.44]] as readonly UV[], top: 55.6, breast: 0.95 },
} as const;

// --- the front to the lane: `s` along it from its south corner ---
export const FRONT = {
  /** the plain door: middle, half, head; the stone over it */
  plain: { s: 3.15, half: 0.55, top: 54.56, lintel: 54.83, wide: 0.77 },
  portal: 7.7, square: { s: 6.14, half: 0.42, y0: 54.1, y1: 55.05 },
  /** the windows of about 1514: middle, half the light, its sill and head, the top of the knob of leaves */
  windows: [{ s: 1.35, half: 0.57, y0: 57, y1: 58.27, peak: 59.6 }, { s: 6.2, half: 0.44, y0: 56.6, y1: 57.74, peak: 58.88 }, { s: 9.33, half: 0.55, y0: 56.54, y1: 58.02, peak: 59.03 }],
  upper: { s: 7.86, half: 0.43, y0: 60.97, y1: 62.07 }, small: { s: 1.06, half: 0.31, y0: 61.2, y1: 61.86 },
  reliefs: [{ s: 6.2, half: 0.29, y0: 61.76, y1: 62.64 }, { s: 9.35, half: 0.29, y0: 61.33, y1: 62.26 }], brackets: [[2.48, 57.56, 0.17], [6.7, 61.05, 0.14]] as const,
  /** until the works of our time the wall was bare stone up to this ledge, and the storey over it stood back */
  ledge: 59.65, back: 0.2, bareTo: 2000,
  /** the narrow grated light by the round corner, the sloping slab and the slit under it */
  corner: { s: 10.26, half: 0.2, y0: 55.05, y1: 55.8, slab: 54.66, slit: [54.02, 54.34] },
  /** the round corner between the front and the arch: its middle, its radius, its bowl */
  round: { at: [5.1, -1.5] as UV, r: 0.4, bowl: [55.68, 55.95] },
} as const;

// --- the Upper House ---
/** The wing over the lane: from the Lower House's roof to the gardens. */
export const WING = { u0: 5.72, u1: 10.95, v0: -2.15, v1: 17.4, arch: { v: 0.2, half: 1.55, spring: 54.8, top: 56.35 } };
export const WING_ROOF: Record<string, UVH> = { a: [5.25, -2.55, 64.05], b: [11.35, -2.55, 64.05], c: [11.35, 17.8, 64.05], d: [5.25, 17.8, 64.05], w: [8.5, 0.7, 65.4], e: [8, 15, 65.2] };
export const EAST: readonly UV[] = [[-8.6, 13.1], [5.72, 13.1], [5.72, 17], [-8.6, 17]];
export const EAST_ROOF: Record<string, UVH> = { a: [-9, 12.7, 63.8], b: [5.9, 12.7, 63.8], c: [5.9, 17.35, 65.25], d: [-9, 17.35, 65.25] };
/** The block with a terrace on it, south of the court. */
export const BLOCK: readonly UV[] = [[-8.5, 6.55], [-1.55, 5.2], [-0.3, 12.7], [-6.7, 14]];
/** What stands on the ground of the Upper House, in its model's own metres: one walks under the wing by the arch. */
export const UPPER_RINGS: readonly (readonly [number, number][])[] = ([
  [[WING.u0, WING.v0], [WING.u0, WING.arch.v - WING.arch.half], [WING.u1, WING.arch.v - WING.arch.half], [WING.u1, WING.v0]],
  [[WING.u0, WING.arch.v + WING.arch.half], [WING.u0, 3.86], [-1.6, 5.25], [-3.7, 5.65], [-3.74, 5.28], [-4.07, 2.74], [-8.7, 2.95], [-8.5, 6.55], [-6.9, 13.1], [-8.6, 13.1], [-8.6, 17], [WING.u0, 17], [WING.u0, WING.v1], [WING.u1, WING.v1], [WING.u1, WING.arch.v + WING.arch.half]],
] as UV[][]).map((ring) => ring.map(([u, v]) => [2.002 - u, -1.276 - v]));
export const COURT = { y: 52.8, wall: [[-1.6, 5.25], [5.72, 3.86]] as readonly [UV, UV], loggia: [[-1.3, 10.1], [5.72, 10.1], [5.72, 13.1], [-1.3, 13.1]] as readonly UV[] };
