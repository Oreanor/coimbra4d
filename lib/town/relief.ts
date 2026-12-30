import { inEvenOdd } from '../../src/geometry/planar.ts';
import { gridGround } from '../../src/world3d/tiles/gridGround.ts';
import { TILES_PER_AXIS as N, TILE_METRES as TILE, ORIGIN_TILE as MIDDLE } from './coordinates.ts';
import type { Ground } from './city.ts';

// The land under the town, as something that can be sent to a worker: the very heights the land is drawn with (a few numbers a tile), not samples
// of them. So a door stands on its street to the millimetre, whoever has built it. What is worked out here is what the engine's
// WorldTiles.drawnGroundAt says where a tile has no streets of its own, without its way over degrees (tests/townWorker.test.ts compares the two).

export { TILE };
/** Tile width in equatorial metres, used for water (src/world3d/mercator.ts). */
const SPAN = 2 * Math.PI * 6378137 / N;

/** Still water of a tile: its outlines, the box round them, and its level, or how that falls along a river (9 × 9 heights over the tile). */
export type Water = { rings: [number, number][][]; box: readonly [number, number, number, number]; level: number; profile?: { span: number; heights: number[] } };
export type Relief = { grid: number; tiles: { x: number; y: number; heights: Float32Array; waters: Water[] }[] };

/** What is used of a tile of the engine's (WorldTiles.tiles). */
export type LandTile = { tile: { x: number; y: number }; data: { dem: unknown; bakedElevation?: true; ground: { driveHeights: Float32Array; waterAreas: Water[] }; roadSurface: { triangles: ArrayLike<number> } } };
/** The land of these tiles; none if there is something on it that would have to be sent as well: then the town is built where the tiles are. */
export function reliefOf(tiles: Iterable<LandTile>, grid: number): Relief | null {
  const out: Relief = { grid, tiles: [] };
  for (const { tile, data } of tiles) {
    if ((!data.dem && !data.bakedElevation) || data.roadSurface.triangles.length || data.ground.driveHeights.length !== (grid + 1) ** 2) return null;
    out.tiles.push({ x: tile.x, y: tile.y, heights: data.ground.driveHeights, waters: data.ground.waterAreas.map(({ rings, box, level, profile }) => ({ rings, box, level, profile })) });
  }
  return out.tiles.length ? out : null;
}

export function groundOn({ grid, tiles }: Relief, sample?: (i: number, j: number) => void): Ground {
  const by = new Map(tiles.map((t) => [t.x * N + t.y, t]));
  let last = tiles[0];
  return (x, z, use) => {
    const u = MIDDLE[0] + x / TILE, v = MIDDLE[1] + z / TILE, i = Math.floor(u), j = Math.floor(v);
    sample?.(i, j);
    if (last.x !== i || last.y !== j) { const tile = by.get(i * N + j); if (!tile) return 0; last = tile; }
    const land = gridGround(last.heights, grid, u - i, v - j);
    let water = -Infinity;
    const a = (u - i) * SPAN, b = (v - j) * SPAN;
    for (const it of last.waters) {
      const { box } = it;
      if (a < box[0] || a > box[2] || b < box[1] || b > box[3]) continue;
      const level = it.profile ? gridGround(it.profile.heights as unknown as Float32Array, 8, a / it.profile.span, b / it.profile.span) : it.level;
      // The driving grid extends the high bank into the first wet cells. A pier
      // there must reach the river drawn inside the outline, even below that grid.
      if (level > water && (use === 'foundation' || land < level - 0.1) && inEvenOdd(a, b, it.rings)) water = level;
    }
    if (use === 'foundation' && water > -Infinity) return Math.min(land, water);
    return water > -Infinity ? water - 0.12 : land;
  };
}
