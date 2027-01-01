import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { frameOf, MeshKit, type Detail } from '../lib/town/build.ts';
import { cityIn, type Monument, type Street } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { LAWN, PAPA } from '../lib/town/monuments/joaoPauloII.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { YEARS } from '../lib/town/years.ts';

const id = 'papa-joao-paulo-ii';
const data = (name: string) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
const pope: Monument = data('monuments').find((m: Monument) => m.id === id);
const middle = pope.size[1] / 2;

function draw(detail: Detail, ground = (_x: number, _z: number) => 0) {
  const kit = new MeshKit();
  MONUMENTS[pope.kind](kit, pope, ground, detail, 2026);
  return kit.finish();
}
const points = (geom: ReturnType<typeof draw> extends Map<string, infer G> ? G : never) => {
  const p = geom.getAttribute('position');
  return Array.from({ length: p.count }, (_, i) => new Vector3().fromBufferAttribute(p, i).add(new Vector3(0, 0, middle)));
};

test('John Paul II stands in the middle of the grass from the year of the unveiling', () => {
  const city = { streets: [], quarters: [], walls: [], monuments: [pope] };
  for (const year of [1982, 1984, 1985, ...YEARS.map((y) => y.year)]) assert.equal(cityIn(city, year).monuments.length, year >= 1985 ? 1 : 0);
  assert.equal(data('cards/' + id).from, pope.from);
  const [x, z] = data('sites').find((site: { id: string }) => site.id === pope.site).at;
  const centre = new Vector3(0, 0, -middle).applyMatrix4(frameOf(pope.at, pope.turn, 0));
  assert.ok(Math.hypot(centre.x - x, centre.z - z) < 0.02);
  assert.ok(Math.hypot(x - 481.7, z - 247.3) < 0.02); // the orthophotograph of 2025
});

test('the roadway goes round the oval of the grass', () => {
  const ring: Street = data('streets').find((s: Street) => s.id === 'praca-joao-paulo-ii'), frame = frameOf(pope.at, pope.turn, 0).invert();
  const line = ring.line.map(([x, z]) => new Vector3(x, 0, z).applyMatrix4(frame)), c = Math.cos(LAWN.lean), s = Math.sin(LAWN.lean);
  for (let i = 0; i < 48; i++) {
    const q = i * Math.PI / 24, a = LAWN.long * Math.cos(q), b = LAWN.broad * Math.sin(q), edge = new Vector3(a * c - b * s, 0, a * s + b * c - middle);
    const away = Math.min(...line.slice(1).map((p, k) => { const o = line[k], d = p.clone().sub(o), t = Math.max(0, Math.min(1, edge.clone().sub(o).dot(d) / d.lengthSq())); return o.clone().addScaledVector(d, t).distanceTo(edge); }));
    assert.ok(Math.abs(away - ring.width / 2) < 0.35, `${i}: ${away}`);
  }
});

test('the granite die is square with its corners cut, on four steps of eight sides', () => {
  const stone = points(draw(0).get('limeGrey')!), foot = new Set<string>();
  for (const p of stone) {
    if (Math.abs(p.y - PAPA.steps) < 0.001) foot.add(`${p.x.toFixed(3)},${p.z.toFixed(3)}`);
    assert.ok(Math.max(Math.abs(p.x), Math.abs(p.z)) < PAPA.half + 0.001 && p.y < PAPA.sole + 0.001);
  }
  assert.equal(foot.size, 8);
  const treads = new Set(points(draw(0).get('marble')!).filter((p) => p.y > 0.01).map((p) => (p.y / PAPA.step).toFixed(1)).filter((y) => y.endsWith('.0')));
  assert.deepEqual([...treads].sort(), ['1.0', '2.0', '3.0', '4.0']);
});

test('the grass hides no step where the ground rises, and leaves none in the air where it falls', () => {
  for (const detail of [0, 1, 2] as const) {
    const lawn = points(draw(detail, (x, z) => 0.045 * x - 0.03 * (z + middle)).get('lawn')!).filter((p) => Math.hypot(p.x, p.z) < 2.31);
    assert.ok(lawn.length > 8 && lawn.every((p) => p.y > -0.001 && p.y < PAPA.step));
  }
});

test('both hands rise above the head at every distance, his right one higher, and no hand leaves its sleeve', () => {
  let last = Infinity;
  for (const detail of [0, 1, 2] as const) {
    const parts = draw(detail);
    let count = 0;
    for (const [key, geom] of parts) {
      assert.ok(key in PALETTE, key);
      const normals = geom.getAttribute('normal'), n = new Vector3();
      count += geom.getAttribute('position').count / 3;
      for (let i = 0; i < normals.count; i++) assert.ok(Math.abs(n.fromBufferAttribute(normals, i).length() - 1) < 0.001);
    }
    const bronze = points(parts.get('bronze')!).filter((p) => p.y > PAPA.sole + 0.01), top = (f: (p: Vector3) => boolean) => bronze.filter(f).reduce((h, p) => Math.max(h, p.y), 0);
    const right = top((p) => p.x < -0.7), left = top((p) => p.x > 0.7), head = top((p) => Math.abs(p.x - 0.1) < 0.15);
    assert.ok(head > 5.7 && left > head - (detail ? 0.35 : 0.3) && right > head && right > left, `${detail}: ${right} ${left} ${head}`);
    assert.ok(Math.abs(right - pope.size[2]) < 0.04, `${detail}: ${right}`);
    for (let y = 5.4; y < right - 0.05; y += 0.05) assert.ok(bronze.some((p) => p.x < -0.5 && Math.abs(p.y - y) < (detail ? 0.25 : 0.05)), `a gap in his right arm at ${y.toFixed(2)}`);
    assert.ok(count < last);
    last = count;
    assert.equal(parts.has('white'), detail === 0);
  }
});
