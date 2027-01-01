import { v3, type MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Detail, Facade } from '../../../src/world3d/landmarks/parts.ts';
import type { Ground } from '../city.ts';

/** From here on a door is too high over the ground for steps spreading out before it: they would be a pyramid as tall as the house. */
export const TALL = 2.4;
const RISE = 0.17, RUN = 0.31, UP = v3(0, 1, 0);

/**
 * The stair to a door high on a slope: a landing before it, then one flight along the wall towards the hand where the ground comes up sooner,
 * its outer side a wall with a breast. `half`: of the landing. Nothing, if it would be longer than `most` steps.
 */
export function stairAlong(f: Facade, u: number, half: number, top: number, ground: Ground, detail: Detail, stone: string, most = 56) {
  if (detail === 2) return;
  const { kit, at, out } = f as Facade & { kit: MeshKit }, deep = 2, land = (a: number) => Math.min(...[0.2, deep].map((d) => { const p = at(a, 0, d); return ground(p.x, p.z); }));
  const ways = [-1, 1].map((s) => { let n = 1; while (n <= most && top - n * RISE > land(u + s * (half + n * RUN)) + 0.05) n++; return { s, n }; }), { s, n } = ways[0].n <= ways[1].n ? ways[0] : ways[1];
  if (n > most) return;
  const k = detail === 0 ? 1 : 4, end = half + (n - 1) * RUN, X = (a: number) => u + s * a, foot = Math.min(land(X(-half)), land(X(0)), land(X(half)), land(X(end)), land(X((half + end) / 2))) - 0.8;
  const block = (a: number, b: number, y: number) => f.block(Math.min(X(a), X(b)), Math.max(X(a), X(b)), foot, y, 0, deep);
  kit.material = stone;
  block(-half, half, top);
  for (let i = 1; i < n; i += k) block(half + (i - 1) * RUN, Math.min(end, half + (i - 1 + k) * RUN), top - i * RISE);
  // the breast, 0.9 m over the landing and the steps; the longer treads of the middle distance lie lower under it
  const hem = 0.3 + (k - 1) * RISE;
  const breast = (a: number, ya: number, b: number, yb: number, d0: number, d1: number) => {
    const p = (q: number, y: number, d: number) => at(X(q), y, d), [t0, t1] = [ya + 0.9, yb + 0.9], back = out.clone().negate();
    kit.quad(p(a, ya - hem, d1), p(b, yb - hem, d1), p(b, t1, d1), p(a, t0, d1), out); kit.quad(p(a, ya - hem, d0), p(b, yb - hem, d0), p(b, t1, d0), p(a, t0, d0), back); kit.quad(p(a, t0, d0), p(b, t1, d0), p(b, t1, d1), p(a, t0, d1), UP);
    const along = p(1, 0, 0).sub(p(0, 0, 0)); for (const [q, y0, y1, w] of [[a, ya - hem, t0, -1], [b, yb - hem, t1, 1]] as const) kit.quad(p(q, y0, d0), p(q, y0, d1), p(q, y1, d1), p(q, y1, d0), along.clone().multiplyScalar(w));
  };
  breast(-half, top, half, top, deep - 0.22, deep + 0.04); breast(half, top, end, top - (n - 1) * RISE, deep - 0.22, deep + 0.04);
  // and across the blind end of the landing
  const side = at(X(-1), 0, 0).sub(at(X(0), 0, 0)); for (const [q, w] of [[-half - 0.02, 1], [-half + 0.22, -1]] as const) kit.quad(at(X(q), top - 0.1, 0), at(X(q), top - 0.1, deep), at(X(q), top + 0.9, deep), at(X(q), top + 0.9, 0), side.clone().multiplyScalar(w));
  kit.quad(at(X(-half - 0.02), top + 0.9, 0), at(X(-half - 0.02), top + 0.9, deep), at(X(-half + 0.22), top + 0.9, deep), at(X(-half + 0.22), top + 0.9, 0), UP);
}
