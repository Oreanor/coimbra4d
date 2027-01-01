import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { gardenWalls } from '../lib/town/gardens1149.ts';
import { CORNER_HOUSE, fence } from '../lib/town/redHouse2026.ts';
import type { House } from '../lib/town/city.ts';

/** The points a house owes to its garden walls, which run along the street away from its plot (ticket 1149). A test of the house itself leaves them out; the walls have their own in gardens1149. */
export function gardenPoints(h: House, detail: 0 | 1 | 2) {
  const kit = new MeshKit(), found = new Set<string>(); gardenWalls(kit, h, detail);
  if (h.seed === CORNER_HOUSE) fence(kit, h, detail); // (its fence is its own since ticket 1317: redHouse2026.test.ts)
  for (const [name, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) found.add(`${name} ${p.getX(i)} ${p.getZ(i)}`); } // (not by height: without land each of them guesses its own)
  return { has: (name: string, x: number, z: number) => found.has(`${name} ${x} ${z}`) };
}
