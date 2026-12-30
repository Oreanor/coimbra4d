/** Edge numbers and demolition records refer to one exact surveyed outline.
 * Use the same guard when preparing a town and updating a packed snapshot. */
export function applyReviewedFacades(town, changes, lots = new Map(town.houses.map((h) => [h.seed, h]))) {
  if (town.year !== 2026) return;
  const { houses, houseEvidence } = town;
  if (houseEvidence && houseEvidence.length !== houses.length) {
    throw new Error('Review requires one evidence entry per house');
  }
  const removed = new Set();
  for (const { seed, outline, rings, floors, volumes, cleared } of changes) {
    const h = lots.get(seed);
    if (!h?.outline || h.front || h.courts) continue;
    if (JSON.stringify(h.outline) !== JSON.stringify(outline)) continue;
    if (JSON.stringify(h.towers?.map((t) => t.ring) ?? []) !== JSON.stringify(rings)) continue;
    if (cleared) {
      removed.add(h);
      lots.delete(seed);
      continue;
    }
    if (floors) h.floors = floors;
    h.streetWalls = volumes;
  }
  if (!removed.size) return;
  if (houseEvidence) town.houseEvidence = houseEvidence.filter((_, i) => !removed.has(houses[i]));
  town.houses = houses.filter((h) => !removed.has(h));
}
