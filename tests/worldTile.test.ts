import test from 'node:test';
import assert from 'node:assert/strict';
import { tileSpan } from '../src/world3d/mercator.ts';
import { decodeTerrarium, padDem, sampleDem } from '../src/world3d/tiles/dem.ts';
import { waterLevelIn } from '../src/world3d/tiles/groundVector.ts';
import { unpackHouses } from '../src/world3d/tiles/housePack.ts';
import { unpackLayer, packedContains, packedLineWithin } from '../src/world3d/tiles/packedLayer.ts';
import { surfaceHeight } from '../src/world3d/tiles/roadSurface.ts';
import { buildWorldTile, worldTransferables } from '../src/world3d/tiles/worldTile.ts';
import { riverBlock } from './vectorBlock.mjs';

const tile = { x: 7808, y: 6191, z: 14 };
const metre = tileSpan(tile.z) / 4096;
function block(lite = false) {
  return buildWorldTile(riverBlock(), tile, {
    grid: 32,
    chunks: 4,
    dem: new Float32Array(258 ** 2).fill(21),
    inset: 0,
    region: 'Portugal',
    lite,
  });
}

test('map and street tiles agree on the riverbank, bridge clearance and building footprints', () => {
  const full = block(),
    far = block(true);
  assert.equal(full.lite, false);
  assert.equal(far.lite, true);
  assert.deepEqual(full.ground.driveHeights, far.ground.driveHeights);
  assert.deepEqual(full.buildings.footprints.bounds, far.buildings.footprints.bounds);
  assert.equal(far.roadSurface.triangles.length, 0);
  assert.ok(full.bridgeSolids.length > 0 && full.rails.index.length > 0);
  assert.ok(full.roadMarks.index.length > 0 && full.roadEdges.index.length > 0);
  const x = 2050 * metre,
    z = 1024 * metre;
  const water = waterLevelIn(full.ground.waterAreas, x, z);
  assert.equal(water, waterLevelIn(far.ground.waterAreas, x, z));
  assert.equal(waterLevelIn(full.ground.waterAreas, 500 * metre, z), null);
  const top = surfaceHeight(full.roadSurface, x, z, undefined, 'deck');
  assert.ok(top !== null && water !== null && top > water);
  assert.equal(surfaceHeight(full.roadSurface, x, z, top), top);
  assert.equal(surfaceHeight(full.roadSurface, x, z + 50, top, 'deck'), null);
  assert.equal(surfaceHeight(full.roadSurface, -10000, z), null);
});

test('worker transfer preserves raised buildings, courtyard holes and valid mesh indices', () => {
  const built = block();
  const transfer = worldTransferables(built);
  assert.equal(new Set(transfer).size, transfer.length);
  const received = structuredClone(built, { transfer });
  assert.equal(built.raw.byteLength, 0);
  const { footprints, stats, chunks } = received.buildings;
  assert.equal(stats.features, 20);
  assert.equal(stats.buildings, 19, 'hide_3d feature was rendered');
  assert.equal(footprints.heights.length, 19);
  assert.deepEqual([...footprints.bases].filter(Boolean), [6]);
  assert.equal(footprints.buildingStart.at(-1), 20, 'one extra ring for the court');
  assert.equal(footprints.ringStart.at(-1)! * 2, footprints.coords.length);
  assert.ok(chunks.length > 0);
  for (const chunk of chunks) {
    const { positions, normals, ground } = unpackHouses(chunk);
    assert.ok(positions.every(Number.isFinite) && normals.every(Number.isFinite));
    assert.equal(positions.length, ground.length * 3);
    assert.equal(chunk.index.length % 3, 0);
    assert.ok(chunk.index.every((i) => i < ground.length));
  }
  for (const mesh of [
    received.roads,
    received.rails,
    received.roadEdges,
    received.roadMarks,
    received.streams,
  ]) {
    assert.equal(mesh.index.length % 3, 0);
    assert.ok(mesh.positions.every(Number.isFinite));
    assert.ok(mesh.index.every((i) => i * 3 < mesh.positions.length));
  }
});

test('packed features keep geographic queries aligned with the decoded map', () => {
  const { water, transportation } = block().features;
  const [west, south, east, north] = water.boxes;
  const mid = (south + north) / 2;
  assert.ok(packedContains(water, 0, (west + east) / 2, mid));
  assert.ok(!packedContains(water, 0, east + 0.001, mid));
  const [road] = unpackLayer(transportation);
  assert.equal(road.properties.class, 'primary');
  assert.equal(road.geometry.type, 'LineString');
  const [lng, lat] = transportation.xy;
  assert.ok(packedLineWithin(transportation, 0, lng, lat, 2, 85000, 111000));
  assert.ok(!packedLineWithin(transportation, 0, lng, lat + 0.001, 2, 85000, 111000));
  assert.ok(!packedLineWithin(water, 0, lng, lat, 2, 85000, 111000));
  assert.ok(!packedContains(transportation, 0, lng, lat));
});

test('Terrarium preserves fractions, fills a missing edge and samples the neighbour at a seam', () => {
  const rgba = new Uint8ClampedArray(4 * 4 * 4);
  for (let i = 0; i < rgba.length; i += 4) rgba.set([128, 22, 128, 255], i);
  rgba.set([120, 0, 0, 255], 4);
  const dem = decodeTerrarium(rgba, 4);
  assert.ok(dem.every((h) => h === 22.5));
  const east = new Float32Array(16).fill(26.5);
  const empty = { w: null, e: null, n: null, s: null, ne: null, nw: null, se: null, sw: null };
  const a = padDem(dem, { ...empty, e: east }, 4);
  const b = padDem(east, { ...empty, w: dem }, 4);
  assert.equal(sampleDem(a, 4, 2, 4), 24.5);
  assert.equal(sampleDem(a, 4, 2, 4), sampleDem(b, 0, 2, 4));
  assert.equal(decodeTerrarium(new Uint8ClampedArray(4), 1)[0], 0);
});
