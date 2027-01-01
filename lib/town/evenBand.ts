import { Vector3 } from 'three';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { wallOf } from './castro479.ts';

/** Points along a wall: metres from its left end, and a height. */
export type Line = readonly (readonly [number, number])[];
type Wall = Pick<ReturnType<typeof wallOf>, 'point' | 'level' | 'n'>;

/**
 * What lies between two lines of equal count drawn on a wall, from the depth `d0` to `d1`: an arch, a wavy top, a ring.
 * The edges run straight from point to point, so a curve keeps an even line; a row of boxes of different heights shows as steps.
 */
export const band = (kit: MeshKit, f: Wall, low: Line, high: Line, d0: number, d1: number, ends = true) => {
  const at = ([u, y]: Line[number], d: number) => { const [x, z] = f.point(u, d); return new Vector3(x, f.level(y), z); };
  const [a0, a1] = [f.point(0), f.point(1)], along = new Vector3(a1[0] - a0[0], 0, a1[1] - a0[1]), out = new Vector3(f.n[0], 0, f.n[1]), back = out.clone().negate();
  const way = (u: number, y: number) => along.clone().multiplyScalar(u).add(new Vector3(0, y, 0));
  const last = low.length - 1;
  for (let k = 0; k < last; k++) {
    const a = low[k], b = low[k + 1], c = high[k + 1], e = high[k], u = e[0] + c[0] - a[0] - b[0], y = e[1] + c[1] - a[1] - b[1];
    kit.quad(at(a, d1), at(b, d1), at(c, d1), at(e, d1), out); kit.quad(at(a, d0), at(b, d0), at(c, d0), at(e, d0), back);
    kit.quad(at(e, d0), at(c, d0), at(c, d1), at(e, d1), way(u, y)); kit.quad(at(a, d0), at(b, d0), at(b, d1), at(a, d1), way(-u, -y));
  }
  if (ends) for (const [k, j] of [[0, 1], [last, last - 1]]) kit.quad(at(low[k], d0), at(high[k], d0), at(high[k], d1), at(low[k], d1), way(low[k][0] - low[j][0], low[k][1] - low[j][1]));
};

/** An arc round (u, y) from one angle to another, its rise `up` of its half-width. */
export const arc = (u: number, y: number, r: number, from: number, to: number, n: number, up = 1): Line =>
  Array.from({ length: n + 1 }, (_, k) => { const t = from + (to - from) * k / n; return [u + r * Math.cos(t), y + up * r * Math.sin(t)] as const; });

/** A line over a stretch of wall, its height a function of the place. */
export const curve = (a: number, b: number, n: number, y: (u: number) => number): Line =>
  Array.from({ length: n + 1 }, (_, k) => { const u = a + (b - a) * k / n; return [u, y(u)] as const; });

/** The same stretch at one height, or the line itself carried up or down. */
export const level = (line: Line, y: number): Line => line.map(([u]) => [u, y] as const);
export const raised = (line: Line, by: number): Line => line.map(([u, y]) => [u, y + by] as const);
