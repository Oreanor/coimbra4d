// Shaft houses of working mines the map draws as nameless blocks: neither their tags nor a height say what they are.
// Their headframes stand by the same rule as at a shaft the map names (industrialSites).
// Which mine: Global Coal Mine Tracker (gem.wiki); which building: the towers and their shadows in aerial photographs.

/** [longitude, latitude] inside the shaft house. */
export const MINE_SHAFTS: readonly (readonly [number, number])[] = [
  // Vorkuta: Vorkutinskaya, Zapolyarnaya, Komsomolskaya, Vorgashorskaya
  [64.019000, 67.525971], [64.020016, 67.526672],
  [63.765389, 67.484726], [63.767484, 67.484090],
  [63.809562, 67.548855],
  [63.622459, 67.591697], [63.625332, 67.591798],
];

/** The shafts in a tile, in its own units. */
export function knownShafts(tile: { z: number; x: number; y: number }, extent: number): { x: number; y: number; use: 'shaft' }[] {
  const n = 2 ** tile.z, out: { x: number; y: number; use: 'shaft' }[] = [];
  for (const [lng, lat] of MINE_SHAFTS) {
    const x = ((lng + 180) / 360 * n - tile.x) * extent, y = ((1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * n - tile.y) * extent;
    if (x >= 0 && y >= 0 && x < extent && y < extent) out.push({ x, y, use: 'shaft' });
  }
  return out;
}
