import type { Detail, MeshKit } from './build.ts';
import type { Side } from './houses.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';

// The small things of a street in Qulumriya about 1000: a roof of boards over the front of a shop, and a well with a ring of stone. No shop and no well of the town
// of that time has been dug up: an assumption, both plain.
type Bed = (x: number, z: number) => number;
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);

/** Boards on brackets over the front of a shop, from `from` to `to`; `y` is its edge at the wall. */
export type Awning = { from: number; to: number; y: number };
export function drawAwning(kit: MeshKit, { f }: Side, floor: number, { from, to, y }: Awning, detail: Detail) {
  if (detail > 1) return;
  const Y = floor + y, out = 0.95, low = 0.3, thick = 0.035, at = (u: number, d: number, h: number) => f.at(u, h, d), n = Math.max(2, Math.round((to - from) / 0.24)), slope = f.out.clone().multiplyScalar(low / out).setY(1).normalize();
  const board = (a: number, b: number, drop: number, mat: string) => {
    kit.material = mat; const p = at(a, 0, Y - drop), q = at(b, 0, Y - drop), r = at(b, out, Y - low - drop), s = at(a, out, Y - low - drop), down = v3(0, -thick, 0), [P, Q, R, S] = [p, q, r, s].map((v) => v.clone().add(down)), side = q.clone().sub(p).setY(0).normalize();
    kit.quad(p, q, r, s, slope); kit.quad(P, Q, R, S, slope.clone().negate()); kit.quad(s, r, R, S, f.out); kit.quad(p, s, S, P, side.clone().negate()); kit.quad(q, r, R, Q, side);
  };
  if (detail) board(from, to, 0, 'timberWorn'); else for (let i = 0; i < n; i++) board(from + (to - from) * i / n + 0.006, from + (to - from) * (i + 1) / n - 0.006, i % 2 ? 0.012 : 0, i % 3 ? 'timberWorn' : 'timber');
  kit.material = 'timberDark';
  for (const u of [from + 0.14, to - 0.14]) {
    f.block(u - 0.04, u + 0.04, Y - 0.78, Y - 0.02, 0, 0.07);
    // a strut from the foot of the post to the edge of the boards
    const a0 = at(u - 0.035, 0.03, Y - 0.74), a1 = at(u + 0.035, 0.03, Y - 0.74), b0 = at(u - 0.035, out - 0.12, Y - low - thick), b1 = at(u + 0.035, out - 0.12, Y - low - thick), h = v3(0, 0.08, 0), side = a1.clone().sub(a0).normalize();
    kit.quad(a0, a1, b1, b0, f.out.clone().multiplyScalar(0.6).setY(-0.8)); kit.quad(a0.clone().add(h), a1.clone().add(h), b1.clone().add(h), b0.clone().add(h), f.out.clone().multiplyScalar(-0.6).setY(0.8));
    kit.quad(a0, b0, b0.clone().add(h), a0.clone().add(h), side.clone().negate()); kit.quad(a1, b1, b1.clone().add(h), a1.clone().add(h), side);
  }
}

export const WELLS: readonly { id: string; at: readonly [number, number] }[] = [
  { id: 'largo-da-se-velha-900', at: [-136, 12] }, { id: 'praca-do-comercio-1000', at: [-318, 2] },
];
/** A ring of stone over the shaft, worn steps of slabs about it, two posts and a beam for the rope. */
export function well(kit: MeshKit, bed: Bed, [x, z]: readonly [number, number], detail: Detail) {
  const n = [20, 12, 8][detail], spots = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => bed(x + a * 1.25, z + b * 1.25)), base = Math.max(...spots) + 0.06, foot = Math.min(...spots) - 0.3;
  const p = (r: number, i: number, y: number) => { const t = 2 * Math.PI * i / n; return v3(x + Math.cos(t) * r, y, z + Math.sin(t) * r); }, out = (i: number, k = 1) => { const t = 2 * Math.PI * (i + 0.5) / n; return v3(Math.cos(t) * k, 0, Math.sin(t) * k); };
  const ring = (r0: number, y0: number, r1: number, y1: number, normal: (i: number) => ReturnType<typeof v3>) => { for (let i = 0; i < n; i++) kit.quad(p(r0, i, y0), p(r0, i + 1, y0), p(r1, i + 1, y1), p(r1, i, y1), normal(i)); };
  kit.material = 'slabWorn'; ring(1.35, base, 0.5, base, () => UP); ring(1.35, foot, 1.35, base, (i) => out(i));
  kit.material = 'stoneOld'; ring(0.72, base, 0.68, base + 0.62, (i) => out(i)); ring(0.68, base + 0.62, 0.72, base + 0.66, (i) => out(i)); ring(0.72, base + 0.66, 0.72, base + 0.78, (i) => out(i)); ring(0.72, base + 0.78, 0.47, base + 0.78, () => UP); ring(0.47, base + 0.78, 0.47, base + 0.1, (i) => out(i, -1));
  kit.material = 'dark'; for (let i = 1; i + 1 < n; i++) kit.tri(p(0.47, 0, base + 0.12), p(0.47, i, base + 0.12), p(0.47, i + 1, base + 0.12), UP);
  if (detail > 1) return;
  kit.material = 'timberWorn';
  const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => {
    const c = (i: number, j: number, k: number) => v3(x + [x0, x1][i], [y0, y1][j], z + [z0, z1][k]);
    kit.quad(c(0, 1, 0), c(1, 1, 0), c(1, 1, 1), c(0, 1, 1), UP); kit.quad(c(0, 0, 0), c(1, 0, 0), c(1, 0, 1), c(0, 0, 1), DOWN);
    kit.quad(c(0, 0, 0), c(1, 0, 0), c(1, 1, 0), c(0, 1, 0), v3(0, 0, -1)); kit.quad(c(0, 0, 1), c(1, 0, 1), c(1, 1, 1), c(0, 1, 1), v3(0, 0, 1)); kit.quad(c(0, 0, 0), c(0, 0, 1), c(0, 1, 1), c(0, 1, 0), v3(-1, 0, 0)); kit.quad(c(1, 0, 0), c(1, 0, 1), c(1, 1, 1), c(1, 1, 0), v3(1, 0, 0));
  };
  for (const s of [-1, 1]) box(s * 0.86 - 0.06, s * 0.86 + 0.06, base - 0.1, base + 1.95, -0.06, 0.06);
  box(-1.02, 1.02, base + 1.8, base + 1.92, -0.05, 0.05);
  if (!detail) { kit.material = 'timberDark'; box(-0.09, 0.09, base + 1.56, base + 1.8, -0.025, 0.025); kit.material = 'timber'; box(-0.012, 0.012, base + 0.96, base + 1.6, 0.03, 0.054); kit.material = 'timberWorn'; box(-0.13, 0.13, base + 0.78, base + 1, -0.02, 0.24); }
}
