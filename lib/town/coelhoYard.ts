import type { GroundCut } from './groundCut.ts';

// Rua Coelho da Rocha 194 (no. 5798): the drive beside the house to the garage behind it, ticket 592. The laser of 2024
// has it at 58 m by the gate and 58.7 m before the garage, and the yard above at 61.7 m; the mesh of the land, a point
// to 7 m, runs up between the two and would bury the gate of the garage.
type P = [number, number];
const A: P = [-1286.4, 447.2], B: P = [-1284.5, 441.7], L = Math.hypot(B[0] - A[0], B[1] - A[1]), X = (B[0] - A[0]) / L, Z = (B[1] - A[1]) / L;
/** A place `u` along the front from its left corner and `d` before it. */
const at = (u: number, d: number): P => [A[0] + X * u - Z * d, A[1] + Z * u + X * d];
/** From `a` to `b` along the front, and how far before it the drive begins and how far behind it the garage stands. */
export const DRIVE = { a: -2.8, b: 0, from: 3.3, to: -8.7, low: 58, high: 58.7 };
export const coelhoCuts: readonly GroundCut[] = [{ from: 2026, to: 9999, above: 57.4, ring: [at(DRIVE.a, DRIVE.to), at(DRIVE.b, DRIVE.to), at(DRIVE.b, DRIVE.from), at(DRIVE.a, DRIVE.from)] }];
