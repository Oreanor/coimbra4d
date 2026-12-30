import * as THREE from 'three';
import { computeLighting } from '../../src/world3d/map/lighting.ts';
import type { Inside, InsideTiles, PlaceMap } from '../PlaceMap.ts';
import type { CloudSky } from '../CloudSky.ts';
import type { Meadow } from '../looks/meadow.ts';
import type { dressWater } from '../looks/water.ts';
import type { Level } from '../looks/level.ts';

const LINK_TIMEOUT_MS = 15_000;
const UPLOAD_WINDOW_MS = 1_000;

// Link the expensive offscreen passes together while the map files arrive.
// Waiting for uniforms on the first draw would serialize the driver work.
export function linkFirstFrame(
  map: Pick<PlaceMap, 'renderer' | 'camera' | 'prepareShaders' | 'bringIn' | 'startupUploadsPending'>,
  tiles: InsideTiles,
  inside: Inside,
  clouds: CloudSky,
  meadow: Meadow,
  river: ReturnType<typeof dressWater>,
  heaven: THREE.Mesh,
  level: Level,
) {
  const { renderer } = map,
    properties = renderer.properties;
  const sample = new THREE.Mesh(new THREE.BufferGeometry(), clouds.startupPasses);
  const sky = map.prepareShaders(sample);
  sample.material = [
    tiles.groundMat,
    meadow.groundColour(tiles.groundMat),
    tiles.waterMat,
    river.edgeMaterial(),
  ];
  const programs = new Set(map.prepareShaders(sample));
  sample.material = meadow.overheadPasses;
  map.prepareShaders(sample);
  sample.geometry.dispose();
  map.prepareShaders(heaven);
  // The final pass targets the canvas. Its program key differs from the
  // offscreen passes, so submit it with the same target as the first frame.
  const { postFx } = inside,
    bound = renderer.getRenderTarget(),
    previous = postFx.quad.material;
  try {
    renderer.setRenderTarget(null);
    postFx.quad.material = level === 'high' ? postFx.final : postFx.finalSmooth;
    renderer.compile(postFx.scene, postFx.camera);
  } finally {
    postFx.quad.material = previous;
    renderer.setRenderTarget(bound);
  }
  map.prepareShaders(meadow.group);
  map.prepareShaders(inside.sky.dome);
  const lighting = () => {
    const [lng, lat] = map.camera.state.center;
    return computeLighting(inside.shownTime(lat, lng), lat, lng);
  };
  // A lost context or a driver that never signals completion must not block startup.
  const until = performance.now() + LINK_TIMEOUT_MS;
  let drainUntil: number | undefined;
  let last = -Infinity;
  return () => {
    const now = performance.now();
    if (properties !== renderer.properties || now >= until) return false;
    if (now - last < 8) return true;
    last = now;
    for (const program of programs) if (program.isReady()) programs.delete(program);
    // Let the GPU accept the waiting terrain batches before the first full
    // render. Drawing between uploads serialises each fence behind a whole frame.
    if (!programs.size) {
      drainUntil ??= now + UPLOAD_WINDOW_MS;
      if (now >= drainUntil || !map.startupUploadsPending()) return false;
    }
    map.bringIn();
    if (sky.length && sky.every((p) => p.isReady())) clouds.prepareSky(renderer, lighting);
    return true;
  };
}
