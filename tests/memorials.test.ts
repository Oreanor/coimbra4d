import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { frameOf, MeshKit, type Detail } from '../lib/town/build.ts';
import { cityIn, type Monument, type Street } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';

const read = (file: string) => JSON.parse(readFileSync(new URL(`../data/${file}.json`, import.meta.url), 'utf8'));
const m = (read('monuments') as Monument[]).find(o => o.id === 'grande-guerra')!;
const frame = frameOf(m.at, m.turn, m.floor!);
const centre = new Vector3(0, 0, -m.size[1]/2).applyMatrix4(frame);

function draw(year: number, detail: Detail) {
  const kit = new MeshKit();
  MONUMENTS[m.kind](kit, m, (_x, z) => -.054 * (z + 2.9), detail, year);
  const pts: Vector3[] = [], parts = kit.finish();
  for (const [mat, geo] of parts) {
    assert.ok(mat in PALETTE, mat);
    const v = geo.getAttribute('position');
    for (let i = 0; i < v.count; i++) pts.push(new Vector3().fromBufferAttribute(v, i));
  }
  return { pts, parts };
}

test('the 1932 monument and its card mark the same site in both snapshots', () => {
  const city = { streets: [], quarters: [], walls: [], monuments: [m] };
  for (const year of [1873, 1931, 1932, 1934, 2026])
    assert.equal(cityIn(city, year).monuments.length, year < 1932 ? 0 : 1);
  const site = read('sites').find((s: { id: string }) => s.id === m.site);
  assert.ok(Math.hypot(centre.x - site.at[0], centre.z - site.at[1]) < .02);
  const card = read('cards/monumento-aos-mortos-da-grande-guerra');
  assert.ok(card.of.includes(m.id) && card.from === m.from);
  const [lon, lat] = card.at;
  const x = (lon + 8.4257) * 111319.49 * Math.cos(40.2091 * Math.PI / 180), z = (40.2091 - lat) * 111319.49;
  assert.ok(Math.hypot(x - centre.x, z - centre.z) < .15);
  // A second reference, independent of the model data, OSM node 4250901389.
  assert.ok(Math.hypot((lon + 8.4216908) * 85000, (lat - 40.2105231) * 111320) < 1.5);
});

test('the landing fits between both carriageways of Sá da Bandeira', () => {
  const roads = (read('streets') as Street[]).filter(s => /^avenida-sa-da-bandeira-(sul|norte)$/.test(s.id));
  assert.equal(roads.length, 2);
  for (const road of roads) {
    let d = Infinity;
    for (let i = 1; i < road.line.length; i++) {
      const [x,z] = road.line[i-1], dx = road.line[i][0]-x, dz = road.line[i][1]-z;
      const t = Math.max(0, Math.min(1, ((centre.x-x)*dx + (centre.z-z)*dz)/(dx*dx + dz*dz)));
      d = Math.min(d, Math.hypot(centre.x-x-t*dx, centre.z-z-t*dz));
    }
    assert.ok(d - road.width/2 > Math.hypot(5.41, 5.41), road.id);
  }
});

test('four men stand on the four blocks, one barrel is lost by 2026, the shell ends in a point on the axis', () => {
  const { pts, parts } = draw(2026, 0);
  assert.ok(parts.has('dark') && parts.has('setts') && parts.has('bronze'));
  const early = draw(1934, 0);
  assert.ok(early.parts.has('lawn') && !early.parts.has('setts'));
  // one man, turned to each of the four faces about the axis of the pillar
  const count = (of: Vector3[], [x, z]: number[], y0: number, y1: number, r0: number, r1: number) => of.filter(p => {
    const r = p.x * x + (p.z + 2.9) * z, side = Math.abs(p.x * z - (p.z + 2.9) * x);
    return p.y > y0 && p.y < y1 && r > r0 && r < r1 && side < .25;
  }).length;
  const faces = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  for (const way of faces) {
    assert.ok(count(pts, way, 5.3, 5.46, .8, 1.3) > 100, 'helmet');
    assert.ok(count(pts, way, 2.57, 2.72, 1.1, 1.5) > 100, 'boots');
    assert.ok(count(early.pts, way, 4.98, 5.4, 1.28, 1.6) > 50, 'barrel in 1934');
  }
  assert.deepEqual(faces.map(way => count(pts, way, 4.98, 5.4, 1.28, 1.6) > 50), [true, true, false, true]);
  assert.ok(pts.filter(p => p.y > m.size[2] - .02).every(p => Math.hypot(p.x, p.z + 2.9) < .03));
  // nobody hangs over the edge of his stone: soles between the pillar and the outer face
  assert.ok(pts.filter(p => p.y > 2.58 && p.y < 2.66 && Math.abs(p.x) < .4 && p.z > -2.2).every(p => p.z + 2.9 < 1.52));
});

test('the pedestal meets the slope and the same silhouette survives at distance', () => {
  for (const [detail, limit] of [[0, 190000], [1, 7000], [2, 2000]] as const) {
    const { pts } = draw(1934, detail);
    assert.ok(pts.every(p => Number.isFinite(p.x+p.y+p.z)));
    assert.ok(pts.length/3 < limit, `${detail}: ${pts.length/3}`);
    assert.ok(Math.abs(pts.reduce((top, p) => Math.max(top, p.y), 0) - m.size[2]) < .005);
    assert.ok(pts.some(p => p.y < -.8));
    for (const k of [-1,1]) {
      assert.ok(pts.some(p => Math.abs(p.x-k*3.02) < .005 && Math.abs(p.y-.195) < .005));
      assert.ok(pts.some(p => Math.abs(p.x-k*1.2) < .37 && p.y > 5.2));
    }
  }
});
