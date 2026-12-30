import type { WorldTiles } from '../../src/world3d/map/WorldTiles.ts';
import { NEAR_ZOOM } from '../../cities/active.ts';
import { tilesAround } from '../../src/world3d/tiles/tilePlan.ts';
import type { LngLat } from '../../src/world3d/mercator.ts';
import type { PlaceOptions, InsideTiles } from '../PlaceMap.ts';
import { OPEN_SIGHT } from '../FarLand.ts';
/** The tiles are loaded round a point so far before a player who stands, m (WorldTiles.update): it is taken off again. */
const AHEAD = 520,
  DEGREE = 111_320;

export const pin = (on: object, key: string, value: unknown) =>
  Object.defineProperty(on, key, { configurable: true, enumerable: true, get: () => value, set: () => {} });
export function bindFixedTiles(
  world: WorldTiles,
  tiles: InsideTiles,
  place: PlaceOptions['place'],
  received: Set<string>,
  loaded: () => void,
  failed: (error: Error) => void,
) {
  const none = () => {};
  // ---- its own tiles, always the same ones, wherever the eye is ----
  pin(tiles, 'template', place.tiles);
  // Built as the engine builds its distant ones, with each corner of the ground's cover kept once: what those leave out (roads, houses, what stands in a street) these have not got.
  // Each fixed map asks for a burst of adjacent files. Some spend more than
  // the driving engine's usual 15 seconds in the browser's connection queue.
  world.tileFetchTimeoutMs = 120_000;
  const { request, receive } = tiles;
  tiles.request = (key, tile, _lite, past) => request.call(world, key, tile, true, past);
  tiles.receive = (worker, message) => {
    if (message.data) message.data.lite = false;
    receive.call(world, worker, message);
    if (worker < 0 && message.data) {
      loaded();
    }
  };
  // nothing is put off for a frame's sake: all of it comes in before anything is shown
  pin(tiles, 'allHands', true);
  for (const still of ['speed', 'compactUntil', 'reachMore', 'densityMore']) pin(tiles, still, 0);
  world.options.loadRadius = place.reach;
  world.options.unloadRadius = 0;
  // (the engine takes a file that is not there for open sea; of these every one must be there, or the town would stand on a hole)
  const files = new Set(
      tilesAround(place.at, place.reach, NEAR_ZOOM).flatMap(({ tile: { x, y, z } }) =>
        [place.tiles, place.dem].map((path) =>
          path.replace('{z}', String(z)).replace('{x}', String(x)).replace('{y}', String(y)),
        ),
      ),
    ),
    fetchBytes = tiles.fetchBytes.bind(world);
  tiles.fetchBytes = (url, kind, job) => {
    const file = fetchBytes(url, kind, job);
    file.then((bytes) => {
      if (bytes?.byteLength) received.add(url);
      else if (files.has(url)) {
        failed(new Error(`Missing tile: ${url}`));
      }
    }, none);
    return file;
  };
  const update = world.update.bind(world),
    middle: LngLat = [place.at[0], place.at[1] - AHEAD / DEGREE],
    all = { at: place.at, radius: place.reach };
  world.update = ((focus, _heading, burst, _screen, calm, _player, _destination, _flight, starting, busy) =>
    update(
      burst ? place.at : middle,
      0,
      burst,
      undefined,
      calm,
      focus,
      all,
      0,
      starting,
      busy,
    )) as WorldTiles['update'];
  const cull = world.cullBeyond.bind(world);
  world.cullBeyond = (at) => cull(at, OPEN_SIGHT);
}
