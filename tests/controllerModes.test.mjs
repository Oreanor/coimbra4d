import test from 'node:test';
import assert from 'node:assert/strict';
import './browserModules.mjs';
const { Fighter, TAKEOFF_SPEED } = await import('../src/game/Fighter.ts');
const { Spider, lizardWallPitch } = await import('../src/game/Spider.ts');
const { VehicleController } = await import('../src/game/VehicleController.ts');
const { buildWalker, walkerMaterials } = await import('../src/rendering/mech/walkerModel.ts');
const { ARMS, resolveLoadout } = await import('../src/game/mech/MechSpec.ts');

const here = [-8.43, 40.2],
  dt = 1 / 60;
const forward = new Set(['KeyW']),
  idle = new Set();
const flat = { roof: () => null, ground: () => 10, wall: () => null };

test('climbing starts on a wall, crosses the roof edge and can be reset', () => {
  const spider = new Spider(),
    body = new VehicleController(here, 0);
  assert.equal(spider.attachWeb(body, here, 15, [0, 0, -1], null, 10), null);
  let h = spider.attachWeb(body, here, 15, [0, 0, -1], 24, 10);
  assert.equal(h, 15);
  assert.ok(spider.climbing);
  assert.ok(spider.pitch > 0);
  const world = { ...flat, roof: () => 24 };
  for (let i = 0; i < 600 && spider.climbing; i++) h = spider.step(dt, body, h, forward, world);
  assert.equal(spider.climbing, false);
  assert.ok(Math.abs(h - 24) < 0.2);
  assert.ok(body.position[1] > here[1]);
  assert.equal(spider.attachWeb(body, here, 24, [0, 1, 0], 24, 10), 24.12);
  spider.reset();
  assert.ok(!spider.climbing && !spider.airborne);
  assert.equal(spider.pitch, 0);
});

test('jump has a crouch, airborne arc and landing, and cannot start while afloat', () => {
  const spider = new Spider(),
    body = new VehicleController(here, 0);
  const jump = new Set(['KeyW', 'Space']);
  for (const lizard of [false, true]) {
    spider.reset();
    let height = 10,
      peak = 10,
      spread = 0,
      crouch = 0;
    for (let i = 0; i < 600; i++) {
      height = spider.step(dt, body, height, i < 10 ? jump : idle, flat, lizard);
      peak = Math.max(peak, height);
      spread = Math.max(spread, spider.jumpSpread);
      crouch = Math.max(crouch, spider.crouch);
      assert.ok(height >= 10);
    }
    assert.equal(crouch > 0, !lizard);
    assert.ok(peak > 11);
    if (lizard) assert.ok(spread > 0);
    assert.equal(height, 10);
    assert.ok(!spider.airborne);
    for (let i = 0; i < 100; i++) height = spider.step(dt, body, height, jump, flat, lizard, Infinity, true);
    assert.equal(height, 10);
    assert.equal(spider.crouch, 0);
  }
  assert.equal(lizardWallPitch(1, 0, Math.PI / 2), 0);
  assert.ok(lizardWallPitch(-1, 100, -Math.PI / 2) < -1.5);
});

function runway() {
  const jet = new Fighter(),
    body = new VehicleController(here, 0);
  const world = { surface: () => ({ ground: 10, water: false }), blocked: () => false };
  let height = 10;
  const advance = (keys = forward) => {
    const state = jet.step(dt, body, height, keys, { x: 0, y: 0 }, world);
    height = state.altitude;
    return state;
  };
  return { jet, body, world, advance };
}

test('aircraft cannot take off over water and waits for runway speed on dry land', () => {
  const { jet, body, world, advance } = runway();
  const dry = world.surface;
  world.surface = () => ({ ground: 10, water: true });
  for (let i = 0; i < 90; i++) advance();
  assert.equal(body.speed, 0);
  assert.deepEqual(body.position, here);
  world.surface = dry;
  let state;
  for (let i = 0; i < 1200 && !jet.airborne; i++) state = advance();
  assert.equal(state.event, 'takeoff');
  assert.ok(body.speed > TAKEOFF_SPEED);
  for (let i = 0; i < 120; i++) state = advance();
  assert.ok(jet.heightAboveGround(state.altitude) > 0);
  world.blocked = () => ({ wall: [0, 1] });
  const crash = advance();
  assert.equal(crash.event, 'crash');
  assert.deepEqual(crash.impact.wall, [0, 1]);
  jet.reset();
  assert.ok(!jet.airborne && !jet.falling && !jet.buried);
});

test('double taps trigger distinct maneuvers and each releases control', () => {
  for (const [a, b, flag] of [
    ['KeyA', 'KeyA', 'evadesProjectiles'],
    ['KeyW', 'KeyW', 'looping'],
    ['KeyW', 'KeyS', 'invulnerable'],
    ['KeyS', 'KeyW', 'invulnerable'],
    ['KeyS', 'KeyS', 'reverseAhead'],
  ]) {
    const { jet, body, advance } = runway();
    body.speed = TAKEOFF_SPEED + 15;
    assert.equal(advance().event, 'takeoff');
    for (let i = 0; i < 120; i++) advance();
    jet.tap(a, 0);
    jet.tap(a, 1500);
    assert.ok(!jet[flag]);
    jet.tap(b, 1600);
    assert.ok(jet[flag]);
    for (let i = 0; i < 1200 && (jet.turningOver || jet.evadesProjectiles); i++) {
      assert.ok(Number.isFinite(advance().altitude));
    }
    assert.ok(!jet.turningOver && !jet.evadesProjectiles);
    jet.fall();
    assert.ok(jet.falling);
    for (let i = 0; i < 2400 && !jet.buried; i++) advance(idle);
    assert.ok(jet.buried);
  }
});

test('road speed, tracked turns and sideways walking follow separate control modes', () => {
  const car = new VehicleController(here, 0);
  const config = {
    maxSpeed: 25,
    reverseSpeed: 8,
    acceleration: 7,
    braking: 15,
    drag: 2,
    handbrake: 20,
    wheelbase: 3,
  };
  function drive(n, ...keys) {
    for (let i = 0; i < n; i++) car.step(dt, new Set(keys), config);
  }
  drive(300, 'KeyW');
  assert.equal(car.speed, 25);
  assert.ok(car.position[1] > here[1]);
  drive(40, 'KeyD', 'KeyW', 'ShiftLeft');
  assert.ok(car.heading > 0);
  drive(300, 'ShiftLeft');
  assert.equal(car.speed, 0);
  drive(180, 'KeyS');
  assert.ok(car.speed < 0 && car.speed >= -8);
  const tank = new VehicleController(here, 0);
  for (let i = 0; i < 60; i++) tank.driveTracks(dt, new Set(['KeyA']), 10, 2);
  assert.ok(tank.heading < 0);
  assert.equal(tank.distance, 0);
  const walker = new VehicleController(here, 0);
  for (let i = 0; i < 60; i++) walker.walk(dt, new Set(['KeyD', 'ShiftLeft']), 6, 1);
  assert.equal(walker.heading, 0);
  assert.ok(walker.strafe > 0);
  for (let i = 0; i < 30; i++) walker.leap(dt, forward, 8, i === 0, 1 - i * dt, 1);
  assert.ok(walker.position[1] > here[1]);
});

test('each arm loadout produces two complete symmetric assemblies and matching launcher counts', () => {
  for (const { id } of ARMS) {
    const build = resolveLoadout({ arms: id, shoulders: id === 'laser' ? 'rk9' : 'rk6' });
    const model = buildWalker(build, walkerMaterials());
    assert.equal(model.legs.length, 2);
    assert.equal(model.pods.length, 2);
    const [rows, cols] = build.shoulders.tubes;
    for (const pod of model.pods) assert.equal(pod.muzzles.length, rows * cols);
    const [left, right] = model.elbows;
    assert.ok(left.children.length > 0 && left.children.length === right.children.length);
    assert.match(left.name, /left$/);
    assert.match(right.name, /right$/);
    assert.equal(model.mgMuzzles[0].parent, left);
    assert.equal(model.mgMuzzles[1].parent, right);
  }
});
