import type { CompoundRoof, House, P, RoofPlane } from './city.ts';
import type { Hole } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { wallOf } from './castro479.ts';
import { deck, type Plane } from './augusto581.ts';
import { turned } from './surveyKit.ts';

// What the houses of Rua Augusto Matos (augusto558.ts, augustoBlocks.ts) are measured and drawn with: every house in the frame of its own front.
export type Wall = ReturnType<typeof wallOf>;
/** A front from `a` to `b` with the street on its left: `at` is a point so far along it and so far in from the street. */
export type Frame = { at: (u: number, v: number) => P; plane: (y: number, u: number, v: number) => Plane };
export const frame = (a: P, b: P): Frame => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return { at: (u, v) => [a[0] + d[0] * u + d[1] * v, a[1] + d[1] * u - d[0] * v], plane: (y, p, q) => (x, z) => y + p * ((x - a[0]) * d[0] + (z - a[1]) * d[1]) + q * ((x - a[0]) * d[1] - (z - a[1]) * d[0]) };
};
export const ring = (f: Frame, list: readonly (readonly [number, number])[]): P[] => list.map(([u, v]) => f.at(u, v));
export const box = (f: Frame, u0: number, u1: number, v0: number, v1: number) => ring(f, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
/** The face of a wall from a to b, seen from its left, whatever shape the house has behind it. */
export const face = (kit: MeshKit, a: P, b: P): Wall => { const f = frame(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return wallOf(kit, [a, b, f.at(l / 2, 6)], 0); };

/** The house on its surveyed walls: floor, storeys, ground at each corner, a roof of several planes. */
export const housed = (h: House, r: P[], floor: number, floors: number, ground: readonly number[], eaves: number, ridge: number, sets: readonly (readonly Plane[])[], more: Partial<CompoundRoof> = {}): House => {
  const o = r[0], of = (f: Plane): RoofPlane => { const y = f(o[0], o[1]); return [f(o[0] + 1, o[1]) - y, f(o[0], o[1] + 1) - y, y]; }; let n = 0;
  return { ...h, outline: r, eaves: undefined, beside: undefined, floor, floors, foot: Math.min(h.foot, ...ground) - .2, land: ground.map(y => Math.round((y - floor) * 100) / 100), lidar: { eaves, ridge, compound: { slopes: sets.flatMap(s => s.map(of)), groups: sets.map(s => s.map(() => n++)), ...more } } };
};
export const flat = (y: number): Plane => () => y;
/** A cliff in a roof: nothing of the group is left beyond the line where `u` or `v` passes `at`. */
export const until = (f: Frame, y: number, axis: 'u' | 'v', at: number, side: 1 | -1): Plane => axis === 'u' ? f.plane(y - side * 40 * -at, -side * 40, 0) : f.plane(y + side * 40 * at, 0, -side * 40);
export const stack = (p: P, top: number, a = .32, b = .32) => ({ ring: turned([[p[0] - a, p[1] - b], [p[0] + a, p[1] - b], [p[0] + a, p[1] + b], [p[0] - a, p[1] + b]]), plane: [0, 0, top] as RoofPlane, chimney: true });

/** The roof of a gabled house where it stands out over the walls: two eaves and, with their laps, two verges. */
export const gabled = (kit: MeshKit, f: Frame, front: Plane, back: Plane, { u0 = 0, u1, deep, ridge, out, rear = out, lap = .5, end = lap }: { u0?: number; u1: number; deep: number; ridge: number; out: number; rear?: number; lap?: number; end?: number }, tile: string, edge: string, under = 'white') => {
  const a = u0 - lap, b = u1 + end, put = (at: Plane, p: number, q: number, v0: number, v1: number) => { if (q - p > .02) deck(kit, at, box(f, p, q, v0, v1), tile, edge, under); };
  put(front, a, b, -out, 0); put(back, a, b, deep, deep + rear); for (const [p, q] of [[a, u0], [u1, b]]) { put(front, p, q, 0, ridge); put(back, p, q, ridge, deep); }
};
/** A window drawn on the face of a wall, or `deep` inside an opening: glass in a frame, the slats of a shutter over so much of it. */
export const light = (kit: MeshKit, q: Wall, u0: number, u1: number, y0: number, y1: number, drop: number, detail: number, frameOf = 'white', deep = 0, leaves = 2) => {
  const d = .012 - deep; kit.material = 'glass'; q.panel(u0, u1, y0, y1, d); kit.material = frameOf; const t = .055;
  for (const [a, b, c, e] of [[u0, u1, y0, y0 + t], [u0, u1, y1 - t, y1], [u0, u0 + t, y0, y1], [u1 - t, u1, y0, y1]]) q.block(a, b, c, e, d, d + .04);
  if (!detail) for (let i = 1; i < leaves; i++) { const u = u0 + (u1 - u0) * i / leaves; q.block(u - .03, u + .03, y0, y1, d, d + .04); }
  if (drop > .02) { kit.material = 'limeFaint'; const y = y1 - (y1 - y0) * drop; q.block(u0 + .02, u1 - .02, y, y1, d + .01, d + .07); if (!detail) { kit.material = 'limeSmoke'; for (let v = y + .2; v < y1 - .05; v += .2) q.block(u0 + .02, u1 - .02, v, v + .012, d + .07, d + .075); } }
};
export type Light = readonly [y0: number, y1: number, drop: number, door?: string];
/** Openings one over another at levels of their own: one tall opening in the wall, and the pieces of wall put back between them. */
export const shaft = (u0: number, u1: number, list: readonly Light[]): Hole => ({ u: (u0 + u1) / 2, half: (u1 - u0) / 2, y0: list[0][0], y1: list[list.length - 1][1], pane: 'dark', own: true, recess: .16 }) as Hole;
export const filled = (kit: MeshKit, q: Wall, u0: number, u1: number, list: readonly Light[], wall: string, detail: number, frameOf = 'white') => {
  const deep = detail ? -.09 : .14; for (let i = 0; i < list.length; i++) {
    const [a, b, drop, door] = list[i]; if (door) { kit.material = door; q.block(u0, u1, a, b, -deep, -deep + .04); } else light(kit, q, u0, u1, a, b, drop, detail, frameOf, deep);
    if (i + 1 < list.length) { kit.material = wall; q.block(u0 - .004, u1 + .004, b, list[i + 1][0], detail ? .05 : -.16, detail ? .1 : 0); }
  }
};
/** A balcony: its slab with a solid front as high as `up`, a rail of so much over it. */
export const balcony = (q: Wall, u0: number, u1: number, y: number, up: number, deep: number, ends = true) => { q.slab(u0, u1, y - .18, y, 0, deep); if (up > y) { q.slab(u0, u1, y, up, deep - .12, deep); if (ends) { q.slab(u0, u0 + .12, y, up, 0, deep - .12); q.slab(u1 - .12, u1, y, up, 0, deep - .12); } } };
