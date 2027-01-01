import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { computeLighting } from '../src/world3d/map/lighting.ts';
import { GALACTIC } from '../src/world3d/map/stars.ts';
import { standaloneUniforms } from '../src/world3d/map/simpleLit.ts';
import { calmNight, glowIn } from '../lib/looks/night.ts';
import { fillStars, precession, sidereal, snapshotStars } from '../lib/looks/stars.ts';
import { momentOf, roll } from '../lib/summerClock.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { CANDLE, PALETTE, candleShare } from '../lib/town/palette.ts';
import { paintBox } from '../lib/town/paint.ts';
import { PAINTS } from '../lib/town/squares.ts';

const deg = Math.PI / 180;
const at = [-8.4257, 40.2091] as const;
const near = (a: number, b: number, error: number) => assert.ok(Math.abs(a - b) < error, a + ' expected near ' + b);

test('the snapshot follows midnight in Coimbra, including summer time and leap days', () => {
  const date = (now: string, year: number, hour = 0) =>
    momentOf(hour, 0, year, new Date(now)).toISOString().slice(0, 10);
  assert.equal(date('2026-06-30T22:59Z', 100, 23), '0100-06-30');
  assert.equal(date('2026-06-30T23:00Z', 100), '0100-07-01');
  assert.equal(date('2026-12-31T23:59Z', 1777, 7), '1777-12-31');
  assert.equal(date('2027-01-01T00:00Z', 1777), '1777-01-01');
  assert.equal(date('2024-02-29T12:00Z', 1500), '1500-02-28');
  assert.equal(date('2024-02-29T12:00Z', 2000), '2000-02-29');
});

test('sun and moon use the same historical day and solar hour', () => {
  const today = new Date('2026-12-29T12:00Z');
  const sky = (year: number) => computeLighting(momentOf(8, at[0], year, today), at[1], at[0]);
  const old = sky(100), modern = sky(2026);
  assert.ok(old.sunDir.angleTo(modern.sunDir) > 0);
  assert.ok(old.moonDir.angleTo(modern.moonDir) > 0);
  assert.notEqual(old.moonFraction, modern.moonFraction);
});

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

test('T and Shift+T turn the stars and the Milky Way together during the evening in Coimbra', () => {
  near(sidereal(new Date('2000-01-01T12:00Z'), 0) / deg, 280.46061837, 1e-6);
  for (const year of [100, 1777, 2026]) {
    const turn = new THREE.Matrix3(), galaxy = new THREE.Matrix3();
    const points = new THREE.Points(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ uniforms: { uTurn: { value: turn } } }));
    const update = snapshotStars(points, new THREE.ShaderMaterial({ uniforms: { uGalactic: { value: galaxy } } }));
    const today = new Date('2026-07-28T12:00Z');
    const years = (momentOf(12, 0, year, today).getTime() - Date.UTC(2000, 0, 1, 12)) / 31557600000;
    const pole = new THREE.Vector3(0, 0, 1).applyMatrix3(precession(years).transpose());
    const east = new THREE.Vector3(1, 0, 0).applyMatrix3(precession(years).transpose());
    const direction = (hour: number) => {
      update(momentOf(hour, at[0], year, today), at);
      near(pole.clone().applyMatrix3(turn).angleTo(new THREE.Vector3(0, Math.sin(at[1] * deg), -Math.cos(at[1] * deg))), 0, 1e-7);
      const ray = east.clone().applyMatrix3(turn);
      near(ray.clone().applyMatrix3(galaxy).distanceTo(east.clone().applyMatrix3(GALACTIC)), 0, 1e-7);
      return ray;
    };
    const start = direction(21), end = direction(22);
    near(start.angleTo(end) / deg, 15.04107, 0.0001);
    near(direction(roll(22, 21, 0.5)).angleTo(end) / deg, 7.52053, 0.0001);
    near(start.clone().cross(end).dot(pole.clone().applyMatrix3(turn)), -Math.sin(15.04107 * deg), 1e-5);
  }
});

test('only electric snapshots have skyglow, and only at night', () => {
  assert.equal(glowIn(1873), 0);
  assert.ok(glowIn(1934) > 0 && glowIn(1934) < glowIn(2026));
  const sky = (hour: number, year: number) => calmNight(computeLighting(momentOf(hour, at[0], 2026, new Date('2026-07-28T12:00Z')), at[1], at[0]), glowIn(year)).sky;
  assert.deepEqual(sky(12, 1873), sky(12, 2026));
  assert.ok(sky(0, 1873).r < sky(0, 1934).r && sky(0, 1934).r < sky(0, 2026).r);
});

test('candlelight follows the snapshot, including its new houses, at street and middle detail', () => {
  function count(kind: string, year: number, built: number, detail: 0 | 1) {
    const kit = new MeshKit();
    for (let seed = 0; seed < (year <= 1000 ? 120 : 40); seed++) buildHouse(kit, { kind, seed, built, turn: 0, floor: 12, foot: 12, w: 10, d: 9, floors: 2, at: [seed * 12, 0] }, year, detail);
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
    assert.ok(count('house', 1000, 1000, detail) > 0);
    assert.ok(count('house', 650, 650, detail) > 0);
    assert.ok(count('house', 2026, 1960, detail) > common);
    assert.ok(count('house', 1934, 1905, detail) > common);
  }
  assert.ok(candleShare(2026, false) > candleShare(1934, false) && candleShare(1934, false) > candleShare(1873, false));
  assert.ok(candleShare(1873, false) > candleShare(1777, false) && candleShare(1777, false) > candleShare(1500, false));
  assert.ok(candleShare(1500, false) > candleShare(1185, false) && candleShare(1185, false) > candleShare(1000, false) && candleShare(1000, false) > candleShare(650, false));
  assert.ok(candleShare(100, true) < candleShare(1873, false));
  const paint = paintBox(standaloneUniforms());
  assert.ok(!Array.isArray(paint));
  for (const name of Object.keys(CANDLE)) {
    assert.equal(PALETTE[name], PALETTE[name.replace(/Candles?$/, '')]);
    assert.equal(paint.uniforms.uPaints.value.image.data[(PAINTS.indexOf(name) * 3 + 2) * 4 + 3], Math.fround(CANDLE[name]));
  }
  assert.match(paint.fragmentShader, /vFire > 0.0 && uNight > 0.0 && uAgeOn < 0.5/);
  assert.match(paint.fragmentShader, /uniform float uModern/);
  assert.match(paint.fragmentShader, /float bed = mix\(21\.65 \+ 1\.95 \* seed, 25\.05 \+ 2\.35 \* seed, uModern\)/);
  assert.match(paint.fragmentShader, /vFire \* mix\(flicker, 1\.0 \+ \(flicker - 1\.0\) \* 0\.25, uModern\) \* awake/);
});

test('modern rooms stay lit until after midnight, then thin to a few by early morning', () => {
  const fract = (v: number) => v - Math.floor(v);
  const rise = (edge0: number, edge1: number, x: number) => {
    const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  };
  const seedOf = (x: number, y: number, z: number) => {
    const room = [Math.floor(x * 0.5 + 0.17), Math.floor(y * 0.35 + 0.09), Math.floor(z * 0.5 + 0.23)];
    const n = room.map(v => fract(v * 0.1031));
    const d = n[0] * (n[1] + 33.33) + n[1] * (n[2] + 33.33) + n[2] * (n[0] + 33.33);
    return fract((n[0] + d + n[1] + d) * (n[2] + d));
  };
  const awake = (seed: number, hour: number) => {
    const late = hour < 12 ? hour + 24 : hour;
    const kindle = 19.7 + 1.55 * fract(seed * 7.31), stay = fract(seed * 13.7) >= 0.978 ? 1 : 0;
    const bed = 25.05 + 2.35 * seed;
    return rise(kindle, kindle + 0.2, late) * Math.max(stay, 1 - rise(bed, bed + 0.24, late));
  };
  let evening = 0, midnight = 0, later = 0, morning = 0, n = 0;
  for (let x = -80; x <= 80; x += 2) for (let z = -80; z <= 80; z += 2) for (const y of [14, 17, 20]) {
    const seed = seedOf(x, y, z); n++;
    evening += awake(seed, 22); midnight += awake(seed, 0); later += awake(seed, 2); morning += awake(seed, 5);
  }
  assert.ok(evening / n > 0.9, evening / n + ' lit at 22:00');
  assert.ok(midnight / n > 0.85, midnight / n + ' still lit at midnight');
  assert.ok(later / n < 0.7 && later / n > 0.2, later / n + ' still lit at 2:00');
  assert.ok(morning / n < 0.05 && morning / n > 0.01, morning / n + ' stay until early morning');
  assert.ok(evening >= midnight && midnight > later && later > morning);
});

test('candle rooms light gradually at dusk, thin toward midnight, and a few stay until morning', () => {
  const fract = (v: number) => v - Math.floor(v);
  const rise = (edge0: number, edge1: number, x: number) => {
    const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  };
  const seedOf = (x: number, y: number, z: number) => {
    const room = [Math.floor(x * 0.5 + 0.17), Math.floor(y * 0.35 + 0.09), Math.floor(z * 0.5 + 0.23)];
    const n = room.map(v => fract(v * 0.1031));
    const d = n[0] * (n[1] + 33.33) + n[1] * (n[2] + 33.33) + n[2] * (n[0] + 33.33);
    return fract((n[0] + d + n[1] + d) * (n[2] + d));
  };
  const awake = (seed: number, hour: number) => {
    const late = hour < 12 ? hour + 24 : hour;
    const kindle = 19.85 + 1.7 * fract(seed * 7.31), stay = fract(seed * 13.7) >= 0.962 ? 1 : 0;
    const bed = 21.65 + 1.95 * seed;
    return rise(kindle, kindle + 0.2, late) * Math.max(stay, 1 - rise(bed, bed + 0.24, late));
  };
  let dusk = 0, evening = 0, later = 0, midnight = 0, morning = 0, n = 0;
  for (let x = -80; x <= 80; x += 2) for (let z = -80; z <= 80; z += 2) for (const y of [14, 17, 20]) {
    const seed = seedOf(x, y, z); n++;
    dusk += awake(seed, 20); evening += awake(seed, 21); later += awake(seed, 23); midnight += awake(seed, 0); morning += awake(seed, 4);
  }
  assert.ok(dusk / n > 0.02 && dusk / n < 0.2, dusk / n + ' lit at 20:00');
  assert.ok(evening / n > 0.55 && evening / n < 0.85, evening / n + ' lit at 21:00');
  assert.ok(later / n < 0.45 && later / n > 0.15, later / n + ' still lit at 23:00');
  assert.ok(midnight / n < 0.1, midnight / n + ' still lit at midnight');
  assert.ok(morning / n < 0.06 && morning / n > 0.02, morning / n + ' stay until morning');
  assert.ok(evening > dusk && evening > later && later > midnight && midnight >= morning);
});
