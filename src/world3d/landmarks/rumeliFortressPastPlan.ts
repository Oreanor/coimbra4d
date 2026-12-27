import type { LandmarkSolid } from './registry.ts';
import type { PastLook } from './past.ts';
import type { P2 } from './fortPlan.ts';
import { RUMELI_FORTRESS_ENTRY, rumeliFortressSolids, rumeliGround } from './rumeliFortressPlan.ts';

// Rumeli Hisari as Mehmed II left it: the great towers under tall wooden points covered with lead,
// the garrison's timber houses in the court. Plain numbers, no three.js.

/** the houses: middle, half length and half depth, turn (radians counter-clockwise), eaves, ridge */
export const RUMELI_HOUSES: readonly { x: number; z: number; hu: number; hv: number; turn: number; eaves: number; ridge: number }[] = [
  { x: -28, z: -112, hu: 6, hv: 3.4, turn: 0.1, eaves: 3.4, ridge: 5.9 }, { x: -10, z: -100, hu: 5, hv: 3.2, turn: 1.35, eaves: 5.6, ridge: 8 },
  { x: -31, z: -86, hu: 5.5, hv: 3.4, turn: 1.5, eaves: 3.4, ridge: 5.9 }, { x: -13, z: -66, hu: 6, hv: 3.4, turn: 1.45, eaves: 3.4, ridge: 5.9 },
  { x: -33, z: -48, hu: 5, hv: 3.3, turn: 1.6, eaves: 5.6, ridge: 8 }, { x: -36, z: 8, hu: 6, hv: 3.4, turn: 1.7, eaves: 3.4, ridge: 5.9 },
  { x: -34, z: 34, hu: 5, hv: 3.3, turn: 1.5, eaves: 5.6, ridge: 8 }, { x: -30, z: 60, hu: 6, hv: 3.4, turn: 0.05, eaves: 3.4, ridge: 5.9 },
  { x: -6, z: 66, hu: 6, hv: 3.4, turn: -0.15, eaves: 3.4, ridge: 5.9 }, { x: 15, z: 62, hu: 5.5, hv: 3.3, turn: 1.55, eaves: 5.6, ridge: 8 },
  { x: 14, z: 36, hu: 5.5, hv: 3.4, turn: 1.55, eaves: 3.4, ridge: 5.9 },
];
export const houseRing = (h: (typeof RUMELI_HOUSES)[number], grow = 0): P2[] => {
  const c = Math.cos(h.turn), s = Math.sin(h.turn);
  return ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as P2[]).map(([a, b]) => { const u = a * (h.hu + grow), v = b * (h.hv + grow); return [Math.round((h.x + u * c + v * s) * 100) / 100, Math.round((h.z - u * s + v * c) * 100) / 100]; });
};

const solids = (): LandmarkSolid[] => [
  ...rumeliFortressSolids(),
  ...RUMELI_HOUSES.map((h) => ({ rings: [houseRing(h)], base: -4, top: Math.round((h.eaves + h.ridge) * 50) / 100, lift: Math.round(rumeliGround(h.x, h.z) * 100) / 100 })),
];

export const RUMELI_FORTRESS_PAST: PastLook[] = [{
  of: 'rumeli_fortress',
  year: 1453,
  shows: [{
    ...RUMELI_FORTRESS_ENTRY,
    id: 'rumeli_fortress@1453',
    bounds: [-81, -9, -149, 49, 46.5, 102],
    dimensionsMeters: [130, 55.5, 251],
    collider: solids(),
    sourceRefs: [
      ...RUMELI_FORTRESS_ENTRY.sourceRefs,
      'Pointed roofs of wood covered with lead on the three great towers, the corner tower by the sea and the outer wall\'s tower: the museum page (after the drawings of Melling and Gabriel, Chateaux turcs du Bosphore, 1943); wooden houses of the garrison (about 400 men): Wikipedia. The roofs\' heights, the houses\' places and forms and the minaret\'s upper part are guesses',
    ],
  }],
}];
