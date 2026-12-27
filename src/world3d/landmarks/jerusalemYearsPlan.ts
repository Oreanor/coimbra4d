import { boundsAround, sizeOf } from './jerusalemAgesPlan.ts';
import { from, MOUNT, MOUNT_HEADING, mountPlace } from './jerusalemMountPlan.ts';
import type { P2 } from './rangePlan.ts';
import type { Landmark, LandmarkSolid } from './registry.ts';

// What the plans of the Old City's years 570 and 1150 share: solids, entries, ruined tops of walls. Metres, in the plan
// of the Mount (jerusalemMountPlan).
export const r2 = (v: number) => Math.round(v * 100) / 100;

/** Pieces of solids round a zero: `down` stands on the ground at `foot`, `over` hangs above it. */
export function builder(o: P2) {
  const out: LandmarkSolid[] = [];
  return {
    out,
    down: (ring: readonly P2[], foot: number, top: number) => { out.push({ rings: [from(o, ring)], base: 0, top: r2(top - foot), lift: r2(foot) }); },
    over: (ring: readonly P2[], y0: number, y1: number) => { const lift = Math.min(0, Math.floor(y0) - 2); out.push({ rings: [from(o, ring)], base: r2(y0 - lift), top: r2(y1 - lift), ...(lift ? { lift } : {}) }); },
  };
}
/** A rectangle round (x, z), its length `2a` turned by `turn` degrees. */
export function slab(x: number, z: number, a: number, b: number, turn = 0): P2[] {
  const t = turn * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
  return ([[-a, b], [a, b], [a, -b], [-a, -b]] as P2[]).map(([u, v]) => [r2(x + u * c - v * s), r2(z + u * s + v * c)]);
}
/** A straight line from a to b and points along it, `d` metres to its right. */
export function along(a: P2, b: P2) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { l, u, at: (s: number, d = 0): P2 => [a[0] + u[0] * s - u[1] * d, a[1] + u[1] * s + u[0] * d] }; }

/** An entry of a year; heights over the court when `level` is left out, else over the ground at its own zero. */
export function entry(id: string, name: string, zero: P2, collider: LandmarkSolid[], up: number, refs: string[], more: Partial<Landmark> = {}, own = false): Landmark {
  const bounds = boundsAround(collider, up);
  return { id, name, city: 'Jerusalem', country: 'Jerusalem', anchor: mountPlace(...zero), heading: MOUNT_HEADING, ...(own ? {} : { seat: [...from(zero, [[...MOUNT.dome]])[0], 0] as [number, number, number] }), sourceRefs: refs, dimensionsMeters: sizeOf(bounds), bounds, lods: [320, 1100], clear: [], collider, status: 'review_needed', assetRequests: [], ...more };
}

/** A number from 0 to 1 that is always the same for the same place in a list. */
export function roll(seed: number, i: number) { let v = Math.imul(seed * 7919 + i * 104729 + 12345, 0x45d9f3b); v = Math.imul(v ^ (v >>> 15), 0x45d9f3b); return ((v ^ (v >>> 13)) >>> 8) / 0xffffff; }
/** A stretch of a broken wall: from s0 to s1 along it, the top; `gap` where a way goes through. */
export type Broken = { s0: number; s1: number; top: number; gap: boolean };
/** The top of a wall `l` metres long as it was left: stones some 2.4 m wide, whole courses gone, in long waves between `low` and `high`. */
export function brokenTop(l: number, seed: number, low: number, high: number, course: number, gaps: readonly number[], least: (f: number) => number = () => 0, half = 3.6): Broken[] {
  const n = Math.max(1, Math.round(l / 2.4)), w = l / n;
  return Array.from({ length: n }, (_, i) => {
    const m = w * (i + 0.5), k = Math.floor(i / 7), f = i / 7 - k, wave = (roll(seed, k) * (1 - f) + roll(seed, k + 1) * f) ** 1.7, gap = gaps.some((g) => Math.abs(g - m) < half);
    const steps = Math.round((low + (high - low) * wave + (roll(seed + 50, i) - 0.5) * course * 1.3) / course);
    return { s0: r2(w * i), s1: r2(w * (i + 1)), top: gap ? 0.04 : r2(Math.max(low, least(m / l) + 0.5, steps * course)), gap };
  });
}
