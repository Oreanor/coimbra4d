import test from 'node:test';
import assert from 'node:assert/strict';
import { Box3, Vector3 } from 'three';
import './browserModules.mjs';

const { Gait, scaleGaitChassis, solveTwoBone } = await import('../src/game/mech/legIK.ts');
const { CHASSIS, standHeight } = await import('../src/game/mech/MechSpec.ts');
const { buildDinoMech, standPose } = await import('../src/rendering/mech/mechModel.ts');
const { BuildingCollisions } = await import('../src/game/BuildingCollisions.ts');
const { WaterCollisionController } = await import('../src/game/WaterCollisionController.ts');
const { offsetMeters, eastNorth } = await import('../src/game/meters.ts');

const origin = [-8.43, 40.2];
const point = (e, n) => offsetMeters(origin, e, n);
const ring = (w, s, e, n) => [point(w, s), point(e, s), point(e, n), point(w, n), point(w, s)];

test('walls have a court, open underneath a raised volume and swap atomically when the grid changes', () => {
  const collisions = new BuildingCollisions();
  const house = {
    rings: [ring(-20, -20, 20, 20), ring(-8, -8, 8, 8).reverse()],
    crest: 10,
    roof: { eaves: 14, peak: 14, half: 0, ridgeA: null, ridgeB: null },
  };
  const raised = { ...house, rings: [ring(30, -10, 50, 10)], base: 6 };
  collisions.update(origin, [house, raised]);
  assert.equal(collisions.supportAt(origin), null);
  assert.equal(collisions.supportAt(point(14, 0)), 24);
  assert.equal(collisions.supportAt(point(14, 0), 20), null);
  assert.equal(collisions.clearAt(origin, 0, 1, 10), true);
  assert.equal(collisions.clearAt(point(40, 0), 0, 1, 10), true);
  assert.equal(collisions.clearAt(point(40, 0), 0, 1, 18), false);
  assert.ok(collisions.sightBlocked(point(-30, 0), origin));
  const stop = collisions.resolve(point(0, -40), origin, 0, 1, 10);
  assert.ok(eastNorth(origin, stop.position).north < -20);
  assert.equal(collisions.blocked(point(0, -40), origin, 0, 1, 10), true);
  assert.deepEqual(collisions.resolve(point(0, -40), origin, 0, 1, 30).position, origin);
  const staged = collisions.updateSteps(origin, [raised, { ...raised, rings: [ring(60, -10, 80, 10)] }], 1);
  assert.equal(staged.next().done, false);
  assert.equal(collisions.supportAt(point(14, 0)), 24);
  for (const step of staged) assert.equal(step, null);
  assert.equal(collisions.supportAt(point(14, 0)), null);
  assert.equal(collisions.supportAt(point(70, 0)), 24);
});

test('river and bridge occupy the same point at different heights, islands stay dry', () => {
  const river = new WaterCollisionController();
  assert.equal(river.near(origin), false);
  assert.equal(river.covers(origin), false);
  assert.equal(river.depthAt(origin), null);
  const water = {
    id: 1,
    properties: { class: 'river' },
    geometry: { type: 'Polygon', coordinates: [ring(-40, -100, 40, 100), ring(-8, 40, 8, 60)] },
  };
  const bridge = {
    properties: { class: 'primary', brunnel: 'bridge' },
    geometry: { type: 'LineString', coordinates: [point(-60, 0), point(60, 0)] },
  };
  river.collect(origin, [water, water], [bridge]);
  assert.ok(river.near(origin) && !river.near(point(400, 0)));
  assert.equal(river.covers(origin), true);
  assert.equal(river.covers(origin, true), false);
  assert.equal(river.covers(point(0, 50)), false);
  assert.ok(river.depthAt(origin) > river.depthAt(point(38, 0)));
  assert.equal(river.depthAt(point(0, 50)), null);
  const west = point(-60, 0),
    east = point(60, 0);
  assert.deepEqual(river.resolve(west, east, 90, 1, true).position, east);
  assert.ok(eastNorth(origin, river.resolve(west, origin, 90).position).east < -39);
  river.update(origin, [], []);
  assert.equal(river.covers(origin), false);
});

test('two-bone solver retains both lengths at a singularity and beyond reach', () => {
  const hip = { x: 0, y: 0, z: 0 };
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  for (const d of [0, 0.5, 1, 2, 4, 5, 6]) {
    const target = { x: 0, y: -d, z: 0 };
    const { ankle, knee, reached } = solveTwoBone(hip, target, 3, 2, { x: 0, y: -1, z: 0 });
    assert.equal(reached, d >= 1 && d <= 5);
    assert.ok(Math.abs(distance(hip, knee) - 3) < 1e-6);
    assert.ok(Math.abs(distance(ankle, knee) - 2) < 1e-6);
    if (reached) assert.ok(distance(target, ankle) < 0.001);
  }
});

test('feet follow slopes and survive a jump, an origin change and a teleport', () => {
  for (const chassis of CHASSIS) {
    const c = scaleGaitChassis(chassis, 1.2);
    const body = { e: 0, n: 0, ve: 0, vn: 4, heading: 0 };
    const ground = (e, n) => 12 + n * 0.06 + e * 0.02;
    const gait = new Gait(c, body, ground, 1.2);
    const initial = gait.feet.map((foot) => foot.n);
    for (let frame = 0; frame < 360; frame++) {
      const mode = frame < 160 ? 'walk' : frame < 200 ? 'air' : frame < 280 ? 'skate' : 'walk';
      body.n += body.vn / 60;
      gait.update(
        1 / 60,
        body,
        ground,
        mode,
        mode === 'air' ? 16 + Math.sin(((frame - 160) * Math.PI) / 40) : undefined,
      );
      assert.ok(
        Number.isFinite(gait.pelvis) && gait.feet.every((f) => [f.e, f.n, f.u, f.yaw].every(Number.isFinite)),
      );
    }
    gait.feet.forEach((f, i) => assert.ok(f.n > initial[i] + 10));
    const before = gait.feet.map((f) => f.n);
    gait.shift(0, 10);
    gait.feet.forEach((f, i) => assert.equal(f.n, before[i] - 10));
    gait.setChassis(chassis);
    gait.reset({ ...body, n: 200, vn: 0 }, () => 21);
    for (const f of gait.feet) {
      assert.equal(f.u, 21);
      assert.equal(f.swing, null);
      assert.ok(Math.abs(f.n - 200) < 2);
    }
    assert.ok(standHeight(chassis) > 0);
  }
});

test('articulated model keeps both feet level and its ground probe under the tail', () => {
  const model = buildDinoMech('#606060');
  const { root, legs, dino } = model;
  standPose(model);
  root.updateMatrixWorld(true);
  const feet = legs.map((leg) => leg.foot.getWorldPosition(new Vector3()));
  assert.ok(feet[0].x * feet[1].x < 0);
  assert.ok(Math.abs(feet[0].y - feet[1].y) < 1e-6);
  assert.ok(Math.abs(dino.tailSkid.getWorldPosition(new Vector3()).y) < 1e-5);
  const before = dino.jaw.rotation.x;
  dino.setJaw(0.7);
  dino.setHeadlights(1);
  assert.notEqual(dino.jaw.rotation.x, before);
  const size = new Box3().setFromObject(root).getSize(new Vector3());
  assert.ok(size.toArray().every((n) => Number.isFinite(n) && n > 0));
  const materials = new Set();
  root.traverse((part) => {
    if (!part.isMesh) return;
    assert.ok(part.geometry.getAttribute('position').array.every(Number.isFinite));
    part.geometry.dispose();
    for (const mat of [part.material].flat()) materials.add(mat);
  });
  assert.ok(materials.size > 1);
  for (const material of materials) material.dispose();
});
