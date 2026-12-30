import assert from 'node:assert/strict';
import test from 'node:test';
import { Scene, Vector3 } from 'three';
import './browserModules.mjs';

const { WorldParticles } = await import('../src/rendering/effects/WorldParticles.ts');
const { aimedHose, directHose, hosePoint } = await import('../src/rendering/effects/hoseTrajectory.ts');
const here = [-8.43, 40.2];
const point = { e: 1, n: 3, u: 2 };
const up = { e: 0, n: 0, u: 1 };
const ahead = { e: 0, n: 1, u: 0 };
const end = { e: 6, n: 12, u: 1 };

function effects(t) {
  let seed = 43;
  t.mock.method(Math, 'random', () => (seed = (seed * 16807) % 2147483647) / 2147483647);
  const scene = new Scene();
  const fx = new WorldParticles(scene);
  const frame = (ms, heading = 0) => {
    fx.update(ms, 1 / 60, here, heading, new Vector3(0, 3, -4));
    let particles = 0;
    for (const mesh of scene.children) {
      const geometry = mesh.geometry;
      if (!geometry.getAttribute('iPos')) continue;
      const n = geometry.instanceCount;
      assert.equal(mesh.visible, n > 0);
      particles += n;
      for (const name of ['iPos', 'iMeta', 'iColor', 'iAxis']) {
        const a = geometry.getAttribute(name);
        assert.ok(n <= a.count, name);
        assert.ok(a.array.subarray(0, n * a.itemSize).every(Number.isFinite), name);
      }
    }
    return particles;
  };
  t.after(() => fx.dispose());
  return { scene, fx, frame };
}

test('water follows its computed trajectory and splash geometry expires', (t) => {
  const { fx, frame } = effects(t);
  assert.equal(aimedHose(point, point), null);
  const path = aimedHose(point, end);
  for (const arc of [path, directHose(point, end)]) {
    const impact = hosePoint(arc.from, arc.velocity, arc.duration, arc.gravity);
    for (const axis of ['e', 'n', 'u']) assert.ok(Math.abs(impact[axis] - end[axis]) < 0.001);
  }
  fx.hose(here, path, path.duration, 0, 'hose', { at: end, normal: up });
  fx.splash(here, end, up, 0);
  fx.carSplash(here, end, 0);
  fx.waterHit(here, end, 2, 0);
  fx.waterRing(here, 1, 4, 0);
  fx.rotorWash(here, end, 1, 0);
  fx.bubbles(here, end, 2, 8, 0);
  assert.ok(frame(50) > 0);
  assert.ok(frame(150, Math.PI / 2) > 0);
  assert.equal(frame(60000), 0);
});

test('density changes replace both particle buffers and moving surfaces leave finite trails', (t) => {
  const { scene, fx, frame } = effects(t);
  const original = scene.children.filter((m) => m.geometry.getAttribute('iPos'));
  const freed = t.mock.fn();
  for (const m of original) m.geometry.addEventListener('dispose', freed);
  fx.setDensity(1.5);
  assert.equal(freed.mock.callCount(), 2);
  assert.ok(original.every((m) => !m.parent));
  assert.equal(frame(0), 0);
  for (const surface of ['paved', 'grass', 'sand']) {
    fx.driftDust(here, 0, 0.7, 24, 4, 0, surface);
    fx.launchSmoke(here, 0, 4, 1, 0, surface);
    fx.stagingSmoke(here, 0, 4, 1, 0, surface);
    fx.landingDust(here, point, 1, 0, surface);
    fx.stomp(here, point, 2, 0, surface);
    fx.footDustCloud(here, point, 2, 0, surface);
    assert.ok(frame(60) > 0, surface);
    fx.clearParticles();
    assert.equal(frame(80), 0);
  }
  fx.setDensity(NaN);
  assert.equal(scene.children.length, 3);
});

test('short flashes, smoke and expanding rings have distinct lifetimes', (t) => {
  const { fx, scene, frame } = effects(t);
  fx.setBlast(2);
  fx.sphericalShockwave(here, 1, 8, 0);
  assert.ok(scene.children.length > 3);
  fx.explosion(here, point, 3, 0);
  fx.laserFlash(here, point, 1, 0);
  fx.muzzle(here, point, ahead, 0);
  fx.cannonBlast(here, point, ahead, 0, 0);
  fx.shell(here, point, end, 0, 40);
  fx.tracer(here, point, end, 0);
  fx.glassShatter(here, point, ahead, 0);
  fx.impact(here, point, up, 0);
  fx.flameJet(here, point, end, 0);
  fx.firePillar(here, point, 5, 2, 0, 0.1);
  fx.burning(here, point, 1, 0);
  fx.wreckFlame(here, point, 1, 0);
  fx.rocketTrail(here, point, ahead, 0);
  fx.blackSmoke(here, point, 0);
  fx.pillarSmoke(here, point, 2, 1, 0);
  fx.windowSmoke(here, point, ahead, 0);
  fx.windowSparks(here, point, ahead, 0);
  fx.windowSteam(here, point, ahead, 1, 0);
  fx.scorchSmoke(here, point, ahead, 0, 800);
  const peak = frame(20);
  assert.ok(peak > 0);
  const late = frame(3500);
  assert.ok(late > 0 && late < peak);
  assert.equal(scene.children.length, 3);
  fx.setBlast(0);
  assert.equal(frame(90000), 0);
});
