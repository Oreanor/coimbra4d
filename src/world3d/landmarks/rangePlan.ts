import type { LandmarkSolid } from './registry.ts';

// Long plain buildings standing on uneven ground (palace wings, cloister sides, houses), by numbers
// alone: rangeParts draws them. All levels are heights over the ground at the landmark's anchor with
// the game's relief on; each is lifted with its own ground, so that on flat ground it stands there too.

export type P2 = [number, number];
/** An arched way through from the side 0–1 to the side 2–3: its middle on each, half its width, how high over the ground at its higher end its arch springs; `calm`: how far to either side the walls stay without windows (a gate stands there). */
export type Passage = { from: P2; to: P2; half: number; spring: number; calm?: number };
/** How the roof ends: runs on into the next wing, leans in, or stops at a gable. */
export type RoofEnd = 'run' | 'hip' | 'gable';
export type Range = {
  id: string;
  /** corners in turn: 0–1 and 2–3 are the long sides, the ridge runs between the middles of 1–2 and 3–0 */
  q: readonly (readonly [number, number])[];
  /** the ground at the corners */
  hill: readonly number[];
  eaves: number; ridge: number;
  /** the roof's ends on the sides 3–0 and 1–2 */
  ends: readonly RoofEnd[];
  /** the sides with windows (0: corners 0–1, 1: 1–2, 2, 3) */
  lit: string;
  ways?: readonly Passage[];
};

/** The ground a wing is lifted with: the mean of its corners'. */
export const groundOf = (r: Pick<Range, 'hill'>) => r.hill.reduce((s, h) => s + h, 0) / r.hill.length;
/** The ground at a point, from the corners (weighed by nearness along both sides). */
export function hillAt(r: Pick<Range, 'q' | 'hill'>, x: number, z: number) {
  const [a, b, , d] = r.q, [ux, uz, vx, vz] = [b[0] - a[0], b[1] - a[1], d[0] - a[0], d[1] - a[1]], k = ux * vz - uz * vx, clamp = (t: number) => Math.min(1, Math.max(0, t));
  const u = clamp(((x - a[0]) * vz - (z - a[1]) * vx) / k), v = clamp((ux * (z - a[1]) - uz * (x - a[0])) / k), h = r.hill;
  return (h[0] * (1 - u) + h[1] * u) * (1 - v) + (h[3] * (1 - u) + h[2] * u) * v;
}
/** How deep the walls go below the lowest corner. */
export const FOOTING = 3;
export const footOf = (r: Pick<Range, 'hill'>) => Math.min(...r.hill) - FOOTING;

const lerp = (a: readonly number[], b: readonly number[], t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** Where along a→b a point lies, 0…1. */
const along = (a: readonly number[], b: readonly number[], p: readonly number[]) => ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2);

/** A wing's solids: its walls parted at the ways through, a lintel over each. */
export function rangeSolids(r: Range): LandmarkSolid[] {
  const [a, b, c, d] = r.q, ground = groundOf(r), foot = footOf(r) - ground, top = r.eaves + (r.ridge - r.eaves) * 0.5 - ground, out: LandmarkSolid[] = [];
  const w = (p: readonly number[], q: readonly number[]) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ways = (r.ways ?? []).map((g) => ({ g, s: along(a, b, g.from), t: along(d, c, g.to), hs: g.half / w(a, b), ht: g.half / w(d, c) })).sort((p, q) => p.s - q.s);
  const piece = (s0: number, s1: number, t0: number, t1: number, base: number) => out.push({ rings: [[lerp(a, b, s0), lerp(a, b, s1), lerp(d, c, t1), lerp(d, c, t0)]], base, top, lift: ground });
  let s = 0, t = 0;
  for (const p of ways) {
    piece(s, p.s - p.hs, t, p.t - p.ht, foot);
    piece(p.s - p.hs, p.s + p.hs, p.t - p.ht, p.t + p.ht, Math.max(hillAt(r, ...p.g.from), hillAt(r, ...p.g.to)) + p.g.spring + p.g.half * 0.6 - ground);
    s = p.s + p.hs; t = p.t + p.ht;
  }
  piece(s, 1, t, 1, foot);
  return out;
}
