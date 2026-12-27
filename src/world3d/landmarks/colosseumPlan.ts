import type { LandmarkSolid } from './registry.ts';

// The Colosseum, metres, as it stands: x along the long axis, z to the south side. Rings of eighty
// arches round an oval; the outermost, four storeys high, is left only to the north (z < 0), ending
// in brick buttresses; elsewhere the second ring shows with two storeys. The oval's middle and size
// follow the tiles' outlines (scripts/landmark-plan.mjs), the storeys the published section.
// One can drive in: under the outer arches, round the galleries, along the long axis over the arena.

export const COLOSSEUM = {
  x: 2.5, z: 4.5, bays: 80,
  /** half axes of each wall's outer face, and how thick it is */
  outer: { a: 94.5, b: 77, thick: 2.6 }, second: { a: 81, b: 64.7, thick: 2.3 }, third: { a: 70, b: 54 },
  arena: { a: 43, b: 26 },
  /** the storeys' ledges, and the outer wall's top */
  floors: [11.2, 23, 34.6] as readonly number[], top: 48.6,
  /** the arches, storey by storey: sill, springing line */
  arches: [[0, 5], [12.6, 18], [24.4, 29.8]] as readonly (readonly [number, number])[],
  half: 2.05,
  /** the way in along the long axis: half its width, its vault */
  way: 3.4, wayTop: 8.6,
  /** the banks of seats: half axes and heights, arena to the third wall; a level pair is a walk, an upright one a wall */
  seats: [[43, 26, 5], [45, 28, 5], [51, 34.6, 9], [51, 34.6, 13], [60, 44, 18.4], [60, 44, 22], [68, 52, 26.4]] as readonly (readonly [number, number, number])[],
  /** the walls of the cellars under the lost half of the arena's floor: how far off the axis, how high */
  cellars: [5.2, 9, 12.8, 16.6, 20.2] as readonly number[], cellarTop: 1.9,
} as const;

export type Bay = { x: number; z: number; nx: number; nz: number; half: number; from: [number, number]; to: [number, number]; angle: number };

/** The bays of an oval, all as long: the first in the middle of the +x end, on towards +z. */
export function bays(a: number, b: number, n: number = COLOSSEUM.bays): Bay[] {
  const { x, z } = COLOSSEUM, fine = 4000, at = (t: number): [number, number] => [x + a * Math.cos(t), z + b * Math.sin(t)];
  const length = [0];
  for (let i = 1; i <= fine; i++) {
    const p = at((i - 1) / fine * Math.PI * 2), q = at(i / fine * Math.PI * 2);
    length.push(length[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1]));
  }
  const corners: [number, number][] = [];
  for (let k = 0, i = 0; k <= n; k++) {
    const want = ((k - 0.5) / n) * length[fine], s = want < 0 ? want + length[fine] : want;
    if (k === 1) i = 0;
    while (i < fine && length[i + 1] < s) i++;
    corners.push(at((i + (s - length[i]) / (length[i + 1] - length[i])) / fine * Math.PI * 2));
  }
  return Array.from({ length: n }, (_, k) => {
    const from = corners[k], to = corners[k + 1], l = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const mx = (from[0] + to[0]) / 2, mz = (from[1] + to[1]) / 2;
    return { x: mx, z: mz, nx: (to[1] - from[1]) / l, nz: -(to[0] - from[0]) / l, half: l / 2, from, to, angle: Math.atan2((mz - z) / b, (mx - x) / a) };
  });
}

/** The bays of the outer wall that still stand: the north side, from the east buttress to the west one. */
export const OUTER_BAYS: readonly number[] = Array.from({ length: 37 }, (_, i) => 41 + i);
/** Half the opening of a bay's arch: the four on the axes were the great gates. */
export const archHalf = (k: number) => k % 20 === 0 ? 2.35 : COLOSSEUM.half;
/** How far off the axis the way in runs along each oval: the turn at which an oval of half axis `b` meets it. */
export const wayTurn = (b: number) => Math.asin(COLOSSEUM.way / b);

/** Half an oval (s: 1 south, −1 north), the way in along the axis left out. */
export function halfOval(a: number, b: number, s: number, n: number): [number, number][] {
  const t = wayTurn(b);
  return Array.from({ length: n + 1 }, (_, i) => {
    const u = t + (Math.PI - 2 * t) * i / n;
    return [COLOSSEUM.x + a * Math.cos(u), COLOSSEUM.z + s * b * Math.sin(u)];
  });
}

/** The cellar walls over the ground on the west half: the pieces of each line, as pairs of x. */
export function cellarPieces(off: number): [number, number][] {
  const { a, b } = COLOSSEUM.arena, end = (a - 3) * Math.sqrt(Math.max(0, 1 - (off / (b - 2.5)) ** 2));
  return ([[-end, -end * 0.62], [-end * 0.62 + 3.4, -end * 0.28], [-end * 0.28 + 3.4, -1.5]] as [number, number][])
    .filter(([p, q]) => q - p > 1.5);
}

export function colosseumSolids(): LandmarkSolid[] {
  const C = COLOSSEUM, out: LandmarkSolid[] = [];
  const inward = (b: Bay, u: number, d: number): [number, number] => [b.x + b.nz * u - b.nx * d, b.z - b.nx * u - b.nz * d];
  const ring = (w: { a: number; b: number; thick: number }, which: readonly number[], top: (k: number) => number) => {
    const all = bays(w.a, w.b), crown = C.arches[0][1] + C.half;
    for (const k of which) {
      // two halves of a pier to a bay, with the arch between them
      const b = all[k], h = archHalf(k);
      for (const s of [-1, 1]) out.push({ rings: [[inward(b, s * h, 0), inward(b, s * b.half, 0), inward(b, s * b.half, w.thick), inward(b, s * h, w.thick)]], base: 0, top: crown });
    }
    // over the arches: runs of four bays
    for (let i = 0; i < which.length; i += 4) {
      const run = which.slice(i, i + 4).map((k) => all[k]);
      const face = [run[0].from, ...run.map((b) => b.to)];
      const back = [inward(run[0], run[0].half, w.thick), ...run.map((b) => inward(b, -b.half, w.thick))];
      out.push({ rings: [[...face, ...back.reverse()]], base: crown, top: top(which[i]) });
    }
  };
  ring(C.outer, OUTER_BAYS, () => C.top);
  ring(C.second, Array.from({ length: C.bays }, (_, k) => k), (k) => k >= 41 && k <= 77 ? C.floors[2] : C.floors[1]);
  // the banks of seats, in steps, each a half ring with the way in between
  const steps = [[43, 26, 5], [48, 31, 8], [51, 34.6, 14], [56, 40, 17], [60, 44, 23], [66, 50, 26]];
  for (const s of [1, -1]) for (let i = 0; i < steps.length; i++) {
    const [a, b, y] = steps[i], next = steps[i + 1] ?? [C.third.a, C.third.b];
    out.push({ rings: [[...halfOval(a, b, s, 14), ...halfOval(next[0], next[1], s, 14).reverse()]], base: 0, top: y });
  }
  // the terraces between the walls
  for (const s of [1, -1]) out.push({ rings: [[...halfOval(C.third.a, C.third.b, s, 18), ...halfOval(C.second.a - 2, C.second.b - 2, s, 18).reverse()]], base: C.floors[1] - 1, top: C.floors[1] });
  for (const off of C.cellars) for (const s of [-1, 1]) for (const [p, q] of cellarPieces(off)) {
    out.push({ rings: [[[C.x + p, C.z + s * off - 0.45], [C.x + q, C.z + s * off - 0.45], [C.x + q, C.z + s * off + 0.45], [C.x + p, C.z + s * off + 0.45]]], base: 0, top: C.cellarTop });
  }
  return out;
}
