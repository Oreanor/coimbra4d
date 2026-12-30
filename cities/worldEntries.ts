import type { Landmark } from '../src/world3d/landmarks/registry.ts';
import type { PastLook } from '../src/world3d/landmarks/past.ts';

// Project geometry replaces the game catalogue. Keep the shared terrain and collision algorithms.
export const LANDMARKS: readonly Landmark[] = [];
export function looksOf(_id: string): PastLook[] { return []; }
