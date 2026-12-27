import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { computeLighting } from '../src/world3d/map/lighting.ts';
import { GALACTIC } from '../src/world3d/map/stars.ts';
import { standaloneUniforms } from '../src/world3d/map/simpleLit.ts';
import { calmNight, glowIn } from '../lib/looks/night.ts';
import { fillStars, precession, sidereal, summerStars } from '../lib/looks/stars.ts';
import { momentOf, roll } from '../lib/summerClock.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { CANDLE, PALETTE } from '../lib/town/palette.ts';
import { paintBox } from '../lib/town/paint.ts';
import { PAINTS } from '../lib/town/squares.ts';

const deg = Math.PI / 180;
const at = [-8.4257, 40.2091] as const;
const near = (a: number, b: number, error: number) => assert.ok(Math.abs(a - b) < error, a + ' expected near ' + b);

test('real naked-eye stars, including the summer triangle and proper motion', () => {
  const field = new THREE.BufferGeometry();
  fillStars(field, 0);
  const pos = field.getAttribute('position'), mag = field.getAttribute('aMagnitude');
  assert.equal(pos.count, 8920);
  const match = (ra: number, dec: number, magnitude: number) => {
    const vector = new THREE.Vector3(Math.cos(ra * deg) * Math.cos(dec * deg), Math.sin(ra * deg) * Math.cos(dec * deg), Math.sin(dec * deg));
    for (let i = 0; i < pos.count; i++) {
      if (Math.abs(mag.getX(i) - magnitude) < 0.06 && new THREE.Vector3().fromBufferAttribute(pos, i).angleTo(vector) < 0.01 * deg) return i;
    }
    assert.fail('No match at ' + [ra, dec]);
  };
  match(279.235, 38.784, 0.03); // Vega
  match(310.358, 45.280, 1.25); // Deneb
  match(297.696, 8.868, 0.77); // Altair
  const arcturus = match(213.915, 19.182, -0.05);
  fillStars(field, -1900);
  near(new THREE.Vector3().fromBufferAttribute(pos, arcturus).angleTo(new THREE.Vector3().fromBufferAttribute(field.getAttribute('position'), arcturus)) / deg, 1.2, 0.02);
});

test('T and Shift+T turn the stars and the Milky Way together across midnight in Coimbra', () => {
  near(sidereal(new Date('2000-01-01T12:00Z'), 0) / deg, 280.46061837, 1e-6);
  for (const year of [100, 1777, 2026]) {
    const turn = new THREE.Matrix3(), galaxy = new THREE.Matrix3();
    const points = new THREE.Points(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ uniforms: { uTurn: { value: turn } } }));
    const update = summerStars(points, new THREE.ShaderMaterial({ uniforms: { uGalactic: { value: galaxy } } }), year);
    const pole = new THREE.Vector3(0, 0, 1).applyMatrix3(precession(year + 0.57 - 2000).transpose());
    const east = new THREE.Vector3(1, 0, 0).applyMatrix3(precession(year + 0.57 - 2000).transpose());
    const direction = (hour: number) => {
      update(hour, at[0], at);
      near(pole.clone().applyMatrix3(turn).angleTo(new THREE.Vector3(0, Math.sin(at[1] * deg), -Math.cos(at[1] * deg))), 0, 1e-7);
      const ray = east.clone().applyMatrix3(turn);
      near(ray.clone().applyMatrix3(galaxy).distanceTo(east.clone().applyMatrix3(GALACTIC)), 0, 1e-7);
      return ray;
    };
    const start = direction(23), end = direction(0);
    near(start.angleTo(end) / deg, 15.04107, 0.0001);
    near(direction(roll(0, 23, 0.5)).angleTo(end) / deg, 7.52053, 0.0001);
    near(start.clone().cross(end).dot(pole.clone().applyMatrix3(turn)), -Math.sin(15.04107 * deg), 1e-5);
  }
});

test('only electric snapshots have skyglow, and only at night', () => {
  assert.equal(glowIn(1873), 0);
  assert.ok(glowIn(1934) > 0 && glowIn(1934) < glowIn(2026));
  const sky = (hour: number, year: number) => calmNight(computeLighting(momentOf(hour, at[0]), at[1], at[0]), glowIn(year)).sky;
  assert.deepEqual(sky(12, 1873), sky(12, 2026));
  assert.ok(sky(0, 1873).r < sky(0, 1934).r && sky(0, 1934).r < sky(0, 2026).r);
});

test('candlelight follows the snapshot, including its new houses, at street and middle detail', () => {
  function count(kind: string, year: number, built: number, detail: 0 | 1) {
    const kit = new MeshKit();
    for (let seed = 0; seed < 40; seed++) buildHouse(kit, { kind, seed, built, turn: 0, floor: 12, foot: 12, w: 10, d: 9, floors: 2, at: [seed * 12, 0] }, year, detail);
    let light = 0;
    for (const [name, geometry] of kit.finish()) {
      if (CANDLE[name] && !name.startsWith('stone')) light += geometry.getAttribute('position').count * CANDLE[name];
    }
    return light;
  }
  for (const detail of [0, 1] as const) {
    const common = count('house', 1873, 1873, detail);
    assert.ok(common > 0);
    assert.ok(count('palace', 1873, 1873, detail) > 2 * common);
    assert.ok(count('house', 1500, 1500, detail) > 0);
    for (const year of [1934, 2026]) assert.equal(count('palace', year, 1777, detail), 0);
  }
  const paint = paintBox(standaloneUniforms());
  assert.ok(!Array.isArray(paint));
  for (const name of Object.keys(CANDLE)) {
    assert.equal(PALETTE[name], PALETTE[name.replace(/Candles?$/, '')]);
    assert.equal(paint.uniforms.uPaints.value[PAINTS.indexOf(name) * 3 + 2].w, CANDLE[name]);
  }
  assert.match(paint.fragmentShader, /vFire > 0.0 && uNight > 0.0 && uAgeOn < 0.5/);
});
