import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

type Gone = { id?: string; from: number; to: number; floors: number; outline: [number, number][] };
const houses = (JSON.parse(fs.readFileSync('data/gone-houses.json', 'utf8')) as Gone[]).filter((g) => g.id?.startsWith('plan34-'));
const of = (id: string) => houses.find((g) => g.id === `plan34-${id}`)!;
const area = (o: [number, number][]) => Math.abs(o.reduce((s, a, i) => { const b = o[(i + 1) % o.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;

test('no house of the plan of 1934 has a corner twice in a row', () => {
  const twice = houses.filter((g) => g.outline.some((p, i) => String(p) === String(g.outline[(i + 1) % g.outline.length]))).map((g) => g.id);
  assert.deepEqual(twice, []);
});

test('the small buildings of the plan stand in 1934, each of one storey and its own size', () => {
  for (const [id, size] of [['219b', 37], ['331b', 41], ['572', 59], ['681a', 38], ['681b', 34], ['682', 33], ['16f', 55], ['559b', 39]] as const) {
    const g = of(id);
    assert.ok(g && g.from <= 1934 && g.to > 1934 && g.floors === 1, id);
    assert.ok(Math.abs(area(g.outline) - size) < 2, `${id}: ${area(g.outline)}`);
  }
});

test('the blocks with mended outlines have no thin spikes', () => {
  for (const id of ['2d', '45', '70', '440', '451']) {
    const o = of(id).outline, n = o.length;
    o.forEach((b, i) => {
      const a = o[(i + n - 1) % n], c = o[(i + 1) % n], u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]];
      const turn = Math.atan2(Math.abs(u[0] * v[1] - u[1] * v[0]), u[0] * v[0] + u[1] * v[1]) * 180 / Math.PI;
      assert.ok(turn > 40, `${id}, corner ${i}: ${turn.toFixed(0)}°`);
    });
  }
});

test('the houses take their whole place on the plan, not what a made-up neighbour left of it', () => {
  for (const [id, size] of [['84', 374], ['93', 446], ['133', 315], ['149', 221], ['218', 250], ['253', 218], ['256', 167], ['310', 206], ['412', 114], ['413', 170], ['413b', 76], ['504', 78], ['688', 156]] as const) assert.ok(Math.abs(area(of(id).outline) - size) < 3, `${id}: ${area(of(id).outline)}`);
});
