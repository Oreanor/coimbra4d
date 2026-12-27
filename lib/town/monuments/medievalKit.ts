import { side } from '../../../src/world3d/landmarks/coimbraParts.ts';
import type { MeshKit } from '../build.ts';

// What the medieval buildings take from the engine's kit, in one place.

export { latin } from '../../../src/world3d/landmarks/coimbraParts.ts';
export { v3, type V3 } from '../../../src/world3d/landmarks/meshKit.ts';
export { oldTower } from '../../../src/world3d/landmarks/oldParts.ts';
export { DOWN, UP, edge } from '../../../src/world3d/landmarks/palaceParts.ts';
export { archCurve, boxFaces, domeProfile, facade, ngon, rect, swept, turned, type Detail, type Facade, type Opening, type Plan } from '../../../src/world3d/landmarks/parts.ts';
export type { MeshKit };

/** The four sides of an open court, each looking into it: back (−z), right, front, left. */
export const courtFaces = (kit: MeshKit, [x0, z0, x1, z1]: readonly [number, number, number, number]) =>
  [side(kit, [x0, z0], [x1, z0]), side(kit, [x1, z0], [x1, z1]), side(kit, [x1, z1], [x0, z1]), side(kit, [x0, z1], [x0, z0])];
