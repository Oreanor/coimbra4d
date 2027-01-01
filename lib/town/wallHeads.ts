import type { V3 } from '../../src/world3d/landmarks/meshKit.ts';
import type { P, RoofPlane } from './city.ts';
import { elevation, wallProfile } from './roofPlanes.ts';

/**
 * Walls end under the surveyed roof over them (ticket 464). The storeys of a house stop at one level, its eaves on the street, while the
 * roof behind often comes down lower, or runs down along a wall. Such a wall stood out through the tiles and showed its back to the yard.
 */
export type WallHeads = {
  /** By side of the ring: the whole slope over this wall lies so many metres under its head, and the storeys still fit below. */
  drop: Map<number, number>;
  /** The sides the roof crosses or passes under, each with the slope over it: the share of the way along the wall and the height there. */
  low: Map<number, readonly (readonly [number, number])[]>;
  /** A parapet stands over these walls, so they keep their height: how low the roof comes down behind it. */
  behind: Map<number, number>;
  /** What is left of a flat face under the roof, or null when all of it is. */
  trim: (a: V3, b: V3, c: V3) => V3[][] | null;
  /** How high the roof is over a place. */
  over: (x: number, z: number) => number;
};
/** Under this the wall and the roof meet: the tiles are thicker. */
const NEAR = 0.04;
/** Storeys are not pressed lower than this; the rows a roof cuts are left out instead. */
const LEAST_STOREY = 2.35;

export function wallHeads(ring: P[], planes: readonly RoofPlane[], groups: number[][] | undefined, y: number, top: number, storeys: number,
  parapet: (side: number) => unknown = () => false): WallHeads | undefined {
  const drop = new Map<number, number>(), behind = new Map<number, number>(), low: WallHeads['low'] = new Map(), origin = ring[0];
  for (let i = 0; i < ring.length; i++) {
    const line = wallProfile(planes, origin, ring[i], ring[(i + 1) % ring.length], groups), heights = line.map(([, h]) => h);
    if (Math.min(...heights) > top - NEAR) continue;
    if (parapet(i)) { behind.set(i, Math.min(...heights)); continue; }
    low.set(i, line);
    const whole = top - Math.max(...heights);
    if (whole > NEAR && (top - whole - y) / storeys >= LEAST_STOREY) drop.set(i, whole);
  }
  if (!low.size && !behind.size) return;
  const sets = (groups ?? [planes.map((_, i) => i)]).map((g) => g.map((i) => planes[i]));
  const over = (x: number, z: number) => Math.max(...sets.map((g) => Math.min(...g.map((p) => elevation(p, origin, [x, z])))));
  return { drop, low, behind, over, trim: under(sets, origin) };
}

/**
 * The run of the eaves along such a wall, up to the level `cap`: stretches from one place to another with the heights there. A steep one
 * is the edge of a gable, and no cornice climbs it.
 */
export function eavesRun(line: readonly (readonly [number, number])[], length: number, cap: number) {
  const points: [number, number][] = [];
  for (const [k, [t, h]] of line.entries()) {
    const before = line[k - 1];
    if (before && before[1] < cap !== h < cap) points.push([before[0] + (t - before[0]) * (cap - before[1]) / (h - before[1]), cap]);
    points.push([t, Math.min(h, cap)]);
  }
  return points.slice(1).map(([t, h], k) => ({ a: (points[k][0] - 0.5) * length, b: (t - 0.5) * length, from: points[k][1], to: h }))
    .filter((r) => r.b - r.a > 0.02 && Math.abs(r.to - r.from) < 0.15 * (r.b - r.a));
}

function under(sets: RoofPlane[][], origin: P) {
  const room = (p: V3, plane: RoofPlane) => elevation(plane, origin, [p.x, p.z]) - p.y;
  /** The part of a convex piece on one side of a plane. */
  const half = (piece: V3[], plane: RoofPlane, side: 1 | -1) => {
    const out: V3[] = [];
    for (const [i, p] of piece.entries()) {
      const q = piece[(i + 1) % piece.length], a = room(p, plane) * side, b = room(q, plane) * side;
      if (a >= 0) out.push(p);
      if (a > 0 !== b > 0 && Math.abs(a - b) > 1e-9 && a !== 0 && b !== 0) out.push(p.clone().lerp(q, a / (a - b)));
    }
    return out;
  };
  return (a: V3, b: V3, c: V3): V3[][] | null => {
    const face = [a, b, c];
    // each set is the underside of a convex roof: three corners under it have everything between them under it too
    if (sets.some((g) => g.every((plane) => face.every((p) => room(p, plane) >= -1e-4)))) return null;
    const kept: V3[][] = []; let rest = [face];
    for (const g of sets) {
      const next: V3[][] = [];
      for (const piece of rest) {
        let inside = piece;
        for (const plane of g) {
          const out = half(inside, plane, -1);
          if (out.length > 2) next.push(out);
          inside = half(inside, plane, 1);
          if (inside.length < 3) break;
        }
        if (inside.length > 2) kept.push(inside);
      }
      rest = next;
    }
    return kept;
  };
}
