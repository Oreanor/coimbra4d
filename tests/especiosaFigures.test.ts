import { readFileSync } from 'node:fs';
import { Triangle, Vector3 } from 'three';
import test from 'node:test';
import assert from 'node:assert/strict';
import { MeshKit } from '../lib/town/build.ts';
import { unpack } from '../lib/town/unpack.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { especiosaCarved, especiosaGroups } from '../lib/town/monuments/especiosaSites.ts';
import { Builder, plotsOf, whole } from '../lib/town/squares.ts';

const town = (year: string) => unpack(readFileSync(new URL('../public/' + year + '/town.json.gz', import.meta.url)));
type Town = Awaited<ReturnType<typeof town>>;
const flat = () => 0;
const pieces = (t: Town) => t.monuments.filter(m => m.kind === 'especiosaFigures');
const points = (t: Town, id: string, detail: 0 | 1 | 2 = 0) => {
  const m = t.monuments.find(it => it.id === id)!, kit = new MeshKit();
  MONUMENTS[m.kind](kit, m, flat, detail, t.year);
  return [...kit.finish()].flatMap(([matter, g]) => { const p = g.getAttribute('position'); return Array.from({ length: p.count }, (_, i) => ({ matter, v: new Vector3().fromBufferAttribute(p, i) })); });
};

test('the figures come with the portal and are near meshes only', async () => {
  for (const [id, n] of [['y1500', 0], ['y1570', 6], ['y1873', 6], ['today', 6]] as const) assert.equal(pieces(await town(id)).length, n, id);
  const t = await town('today'), host = t.monuments.find(m => m.id === 'porta-especiosa')!;
  for (const m of pieces(t)) {
    assert.ok(especiosaGroups[m.id]); assert.deepEqual([m.at, m.turn, m.floor], [host.at, host.turn, host.floor]);
    assert.equal(points(t, m.id, 1).length + points(t, m.id, 2).length, 0, m.id);
    const all = points(t, m.id), [w, , h] = m.size;
    assert.ok(all.length / 3 > 5000 && all.length / 3 < 50000, m.id + ' ' + all.length / 3);
    for (const { matter, v } of all) { assert.ok(/^(carvedAnca|stoneSe|stoneAnca|stoneBuff)/.test(matter), matter); assert.ok(Math.abs(v.x) < w / 2 + .4 && v.y > 0 && v.y < h, m.id + ' ' + v.toArray()); }
  }
});

test('every figure stands on its own floor in the frame of the portal', async () => {
  const t = await town('today'), rows = (id: string) => points(t, id).map(p => p.v.y), sill = (id: string) => Math.min(...[rows(id)].flat().reduce((a, y) => [Math.min(a[0], y)], [1e9]));
  const john = sill('especiosa-john'), prophet = sill('especiosa-prophet'), upper = sill('especiosa-upper'), high = sill('especiosa-high'), lower = sill('especiosa-lower');
  assert.ok(Math.abs(john - prophet) < .01);
  // the floors measured on the photographs: the niches of the flanks 3.25, of the jambs 1.84, the ledge of the third storey 13.2, its upper niches 15.7
  assert.ok(Math.abs(upper - john - (13.2 - 3.25)) < .03, 'third storey ' + (upper - john));
  assert.ok(Math.abs(high - upper - 2.5) < .03, 'half figures ' + (high - upper));
  assert.ok(Math.abs(john - lower - (3.25 - 1.84)) < .03, 'jambs ' + (john - lower));
});

test('what was lost since is there in its time', async () => {
  const count = async (year: string, id: string) => points(await town(year), id).length;
  const [old, late] = [await count('y1660', 'especiosa-lower'), await count('y1934', 'especiosa-lower')];
  assert.ok(old > late, 'the head of the eastern apostle');
  assert.ok(await count('y1934', 'especiosa-upper') > await count('today', 'especiosa-upper'), 'the head and the basket of the girl');
});

test('normals face out after the town worker has turned and packed them', async () => {
  const t = await town('today');
  for (const it of pieces(t)) {
    const isolated = { year: t.year, monuments: [it], houses: [], walls: [], streets: [] };
    const plots = plotsOf(isolated), builder = new Builder(isolated, flat, plots);
    const { at, out, index } = whole(builder.build([...plots.values()].find(p => p.detail === 0)!.key));
    const tri = new Triangle(), side = new Vector3(), normal = new Vector3();
    let wrong = 0, n = 0;
    for (let i = 0; i < index.length; i += 3) {
      tri.a.fromArray(at, 3 * index[i]); tri.b.fromArray(at, 3 * index[i + 1]); tri.c.fromArray(at, 3 * index[i + 2]);
      if (tri.getArea() < .00001) continue;
      tri.getNormal(side); n++;
      for (let j = 0; j < 3; j++) if (side.dot(normal.fromArray(out, 4 * index[i + j]).divideScalar(127)) <= 0) wrong++;
    }
    assert.ok(n > 1500 && wrong / n < .015, it.id + ' ' + wrong + ' of ' + n);
    assert.equal(builder.troubles.size, 0);
  }
});

test('the carving is a near mesh of its own and stays in the frame of the portal', () => {
  const host = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')).find((m: { id: string }) => m.id === 'porta-especiosa');
  for (const year of [1660, 1873, 2026]) for (const id of especiosaCarved) {
    const count = (detail: 0 | 1 | 2) => { const kit = new MeshKit(); MONUMENTS.especiosaCarving(kit, { ...host, id, kind: 'especiosaCarving' }, flat, detail, year); return [...kit.finish()].flatMap(([, g]) => { const p = g.getAttribute('position'); return Array.from({ length: p.count }, (_, i) => [p.getX(i), p.getY(i), p.getZ(i)]); }); };
    const at = count(0), n = at.length / 3; assert.ok(n > 10000 && n < 50000, id + ' ' + n); assert.ok(at.flat().every(Number.isFinite), id); assert.equal(count(1).length + count(2).length, 0, id);
    for (const [, y] of at) assert.ok(y > 0 && y < 20, id + ' ' + y);
  }
});
