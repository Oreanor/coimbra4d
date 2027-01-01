import * as THREE from 'three';
import { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../../src/world3d/landmarks/parts.ts';
import type { Ground, Monument } from './city.ts';
import type { Laid } from './laid.ts';

export type { Detail };
export { MeshKit };

/**
 * How a kind of building is drawn, in a frame of its own: the middle of its FRONT on the ground floor is the origin, `x` runs to the
 * right as one stands before the front looking at it, `y` up from the ground floor, `z` out of the front towards the onlooker
 * (so the building itself lies at z < 0). Materials are names of PALETTE. `ground(x, z)` is the land there, over the ground floor:
 * walls go down to it (and a metre below), stairs come up from it. Detail 0 is looked at from 3 m, 1 from 250 m, 2 from 900 m.
 */
/** `laid`: the streets of the town, for what lies on their paving (laid.ts); absent where a building is drawn by itself. */
export type Builder = (kit: MeshKit, it: Monument, ground: Ground, detail: Detail, year: number, laid?: Laid) => void;

/** From a building's own frame to metres from the forum. */
export function frameOf(at: readonly [number, number], turn: number, floor: number) {
  const a = turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a);
  // z out of the front, y up, x = y × z
  return new THREE.Matrix4().makeBasis(new THREE.Vector3(oz, 0, -ox), new THREE.Vector3(0, 1, 0), new THREE.Vector3(ox, 0, oz)).setPosition(at[0], floor, at[1]);
}
/** The land as a building sees it from its own frame. */
export function groundFrom(at: readonly [number, number], turn: number, floor: number, ground: Ground): Ground {
  const a = turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a);
  return (x, z) => ground(at[0] + oz * x + ox * z, at[1] - ox * x + oz * z) - floor;
}
