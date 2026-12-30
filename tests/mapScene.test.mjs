import test from 'node:test';
import assert from 'node:assert/strict';
import { setImmediate } from 'node:timers/promises';
import { Matrix4, Vector3 } from 'three';
import { riverBlock } from './vectorBlock.mjs';
import { canvasContext } from './dom.mjs';
import './browserModules.mjs';

const { WorldTiles, defaultWorldOptions } = await import('../src/world3d/map/WorldTiles.ts');
const { buildWorldTile } = await import('../src/world3d/tiles/worldTile.ts');
const { baseUniforms } = await import('../src/world3d/map/shaders/uniforms.ts');
const { tileCorner, tileSpan, lngFromMercator, latFromMercator } = await import('../src/world3d/mercator.ts');

const tile = { x: 7808, y: 6191, z: 14 };
const [west, north] = tileCorner(tile),
  scale = tileSpan(tile.z) / 4096;
const at = (x, y) => [lngFromMercator(west + x * scale), latFromMercator(north - y * scale)];
const focus = at(2048, 2048);
const key = '14/7808/6191';

function build(id, lite) {
  return buildWorldTile(riverBlock(), id, {
    grid: 32,
    dem: new Float32Array(258 ** 2).fill(21),
    chunks: 4,
    inset: 0,
    region: 'Portugal',
    lite,
  });
}

function scene(t, prebuiltTile) {
  // The text atlas is painted during construction. No GPU or network is needed
  // for the CPU geometry queries and the scene graph below.
  const context = canvasContext();
  globalThis.document = { createElement: () => ({ getContext: () => context }) };
  t.after(() => {
    delete globalThis.document;
  });
  const uniforms = baseUniforms('#87ceeb');
  const world = new WorldTiles(uniforms, {
    ...defaultWorldOptions,
    grid: 32,
    loadRadius: 150,
    unloadRadius: 500,
    ownTiles: true,
    prebuiltTile,
  });
  world.template = '/{z}/{x}/{y}.pbf';
  return { world, uniforms };
}

test('stream a prepared tile, pick walls and decks, change style and release all geometry', async (t) => {
  const read = t.mock.fn(async (id, lite) => build(id, lite));
  const { world, uniforms } = scene(t, read);
  const loaded = [];
  world.onTile = (id) => loaded.push(id);
  assert.equal(world.groundAt(...focus), null);
  assert.equal(
    world.loadShare(focus, 150, 150, () => false),
    0,
  );
  for (let frame = 0; frame < 100 && !world.loadedAround(focus, 150); frame++) {
    world.update(focus, 0, true);
    await setImmediate();
  }
  assert.deepEqual(loaded, [key]);
  assert.equal(read.mock.callCount(), 1);
  assert.deepEqual(world.tileKeys(), [key]);
  assert.equal(world.stats().buildings, 19);
  assert.equal(
    world.loadShare(focus, 150, 150, () => false),
    1,
  );
  assert.equal(
    world.loadShare(focus, 150, 150, () => true),
    0.75,
  );
  assert.ok(world.hasDemAt(...focus));
  assert.ok(world.wetAt(...focus));
  assert.equal(world.waterLevelAt(...focus), 21);
  const bridge = at(2050, 1024);
  const top = world.groundAt(...bridge, 'top');
  assert.ok(top > world.drawnGroundAt(...bridge));
  assert.ok(world.isDeckAt(...bridge, top));
  assert.ok(world.pavedAt(...at(600, 1024)));
  assert.ok(world.layerNames().includes('water'));
  assert.equal(world.featuresOf(key, 'water').length, 1);
  assert.deepEqual(world.featuresOf(key, 'missing'), []);

  const house = at(370, 940),
    court = at(445, 1300);
  assert.equal(world.waterLevelAt(...house), null);
  assert.equal(world.roofAt(...court, 1), null);
  assert.ok(world.roofAt(...house, 1) > 21);
  assert.ok(world.houseAt(house, 5).top >= world.roofAt(...house, 1));
  assert.ok(world.footprintsNear(house, 35).length > 0);
  assert.ok(world.buildingsNear(house, 40, 1).length > 0);
  const cross = (height) => world.raycastBuildings(at(620, 1690), height, at(770, 1690), height, 1);
  world.beginDestruction(() => {});
  assert.equal(cross(23), null, 'open below the raised volume');
  assert.equal(cross(30)?.building?.tile, key);
  assert.equal(cross(50), null, 'above the roof');

  const [group] = world.groupsAround(focus, 150);
  assert.equal(world.groupDistance(group, focus), 0);
  world.setOldTown({ houses: 3, streets: 2 });
  assert.equal(uniforms.uPast.value, 3);
  assert.equal(uniforms.uPastStreet.value, 2);
  world.setOldTown(null);
  assert.equal(uniforms.uPast.value, 0);
  for (const skin of ['modern', 'futuristic', 'southern', 'mixed', 'original']) {
    world.setStreetSkin(skin);
    assert.ok(world.roofAt(...house, 1) > 21);
  }
  world.refitSpheres(1);
  world.cullBuildings(new Matrix4(), new Vector3(), 1000);
  world.cullBeyond(focus, 150);
  assert.ok(world.hasTile(key));
  assert.equal(read.mock.callCount(), 1);
  world.dispose();
  assert.equal(world.stats().residentMB, 0);
  assert.equal(world.groundAt(...focus), null);
  assert.deepEqual(world.tileKeys(), []);
});

test('a tile that arrives after disposal cannot reattach to the scene', async (t) => {
  const late = Promise.withResolvers();
  const { world } = scene(t, () => late.promise);
  const installed = t.mock.fn();
  world.onTile = installed;
  world.update(focus, 0, true);
  assert.equal(world.stats().inFlight, 1);
  world.dispose();
  late.resolve(build(tile, false));
  await setImmediate();
  world.update(focus, 0, true);
  assert.equal(installed.mock.callCount(), 0);
  assert.equal(world.stats().inFlight, 0);
  assert.deepEqual(world.tileKeys(), []);
});

async function playground(t) {
  const { world, uniforms } = scene(t, async (id, lite) => build(id, lite));
  t.after(() => world.dispose());
  uniforms.uExag.value = 1;
  world.plantForests();
  for (let frame = 0; frame < 100 && !world.loadedAround(focus, 150); frame++) {
    world.update(focus, 0, true);
    await setImmediate();
  }
  assert.ok(world.loadedAround(focus, 150));
  world.beginDestruction(t.mock.fn());
  return world;
}

test('a scheduled fire removes the picked building once and leaves the next roof standing', async (t) => {
  const world = await playground(t);
  const road = at(370, 1024);
  const facade = world.fireFacadesNear(road, 1, 55, 'original', 'building');
  const { structure, middle, panes } = facade;
  assert.ok(panes.length > 10);
  assert.equal(structure.tile, key);
  assert.equal(world.fireFacadesNear(road, 1, 55, 'original', 3).panes.length, 3);
  assert.equal(world.fireFacadesNear(focus, 1, 2), null);
  const pane = panes[0];
  const normal = [pane.oe, 0, pane.on];
  assert.ok(world.windowAt(pane.at, pane.altitude, normal, 1, 'original'));
  assert.ok(!world.windowAt(pane.at, facade.top + 10, normal, 1, 'original'));
  const neighbor = at(430, 940),
    roof = world.roofAt(...neighbor, 1);
  assert.ok(roof > 21);
  const run = world.destruction;
  for (const arrival of [200, 100, 400]) {
    assert.ok(run.incinerate(structure, pane.at, pane.altitude, arrival));
  }
  world.updateDestruction(99);
  assert.ok(world.roofAt(...middle, 1) > 21);
  for (const time of [100, 200, 400, 800, 2000, 6000]) world.updateDestruction(time);
  assert.equal(run.ruins, 1);
  assert.equal(run.remaining(structure), 0);
  assert.equal(world.roofAt(...middle, 1), null);
  assert.equal(world.roofAt(...neighbor, 1), roof);
});

test('toppled trees stop blocking a ray and the same patch cannot burn twice', async (t) => {
  const world = await playground(t);
  const from = at(730, 2550),
    to = at(730, 3320);
  const aim = () => world.raycastProps(from, 23, to, 23, 1, 2);
  assert.equal(world.raycastProps(from, 100, to, 100, 1, 2), null);
  const hit = aim();
  assert.ok(hit && hit.t > 0 && hit.t < 1);
  assert.ok(world.topple(hit, 1, 18) > 0);
  assert.notEqual(aim()?.key, hit.key);
  const clip = new Matrix4();
  for (const time of [20, 100, 220, 500, 1300, 2000, 6000]) world.updateFallen(time, clip, focus);
  assert.ok(world.scorchTrees(from, 23, to, 23, 10, 1) > 0);
  assert.equal(world.scorchTrees(from, 23, to, 23, 10, 1), 0);
});

test('a tree hit survives transmission, replays once and cannot cause an echo', async (t) => {
  const { readWorldDamage, lasting, isEffect } = await import('../src/net/worldDamage.ts');
  const first = await playground(t),
    second = await playground(t);
  const changes = [];
  first.onDamage = (change) => changes.push(JSON.stringify(change));
  second.onDamage = t.mock.fn();
  const aim = (world) => world.raycastProps(at(730, 2550), 23, at(730, 3320), 23, 1, 2);
  const hit = aim(first);
  assert.equal(aim(second).key, hit.key);
  first.topple(hit, 1, 18);
  assert.equal(changes.length, 1);
  const change = readWorldDamage(JSON.parse(changes[0]));
  assert.equal(change.kind, 'prop');
  assert.ok(lasting(change) && !isEffect(change));
  assert.equal(second.applyDamage({ ...change, tile: '14/0/0' }, 2), false);
  assert.equal(second.applyDamage(change, 2), true);
  assert.equal(second.applyDamage(change, 3), true);
  assert.equal(second.onDamage.mock.callCount(), 0);
  assert.notEqual(aim(second)?.key, hit.key);
  assert.equal(aim(second)?.key, aim(first)?.key);
  for (const bad of [
    { speed: -1 },
    { direction: [2, 0] },
    { tile: 'bad' },
    { at: [NaN, 0] },
    { index: 0.5 },
  ]) {
    assert.equal(readWorldDamage({ ...change, ...bad }), undefined);
  }
});

test('only persistent effects are replayed and the relay owns the age of a fire', async () => {
  const { readWorldDamage, lasting, isEffect } = await import('../src/net/worldDamage.ts');
  const pos = { at: focus, altitude: 26 };
  const fire = readWorldDamage({ ...pos, kind: 'window-fire', duration: 0, age: 123 });
  assert.equal(fire.duration, 0);
  assert.ok(!('age' in fire));
  assert.ok(lasting(fire) && isEffect(fire));
  const trace = readWorldDamage({
    ...pos,
    kind: 'trace',
    weapon: 'laser',
    end: at(300, 300),
    endAltitude: 23,
  });
  const blast = readWorldDamage({
    ...pos,
    kind: 'blast',
    size: 10,
    on: 'wall',
    from: at(300, 300),
    fromAltitude: 22,
  });
  for (const effect of [trace, blast]) assert.ok(isEffect(effect) && !lasting(effect));
  const surface = readWorldDamage({ ...pos, kind: 'surface', normal: [0, 1, 0], hole: 0.2, scorch: 999 });
  assert.ok(lasting(surface) && !isEffect(surface));
  assert.equal(surface.hole, 0.2);
  assert.equal(surface.scorch, undefined);
  for (const bad of [
    { ...trace, endAltitude: Infinity },
    { ...fire, duration: -1 },
    { ...blast, size: 0 },
    { ...surface, normal: [0, 0, 0] },
  ]) {
    assert.equal(readWorldDamage(bad), undefined);
  }
});
