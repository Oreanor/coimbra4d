import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import test from 'node:test';
import assert from 'node:assert/strict';
import { MeshKit } from '../lib/town/build.ts';
import { unpack } from '../lib/town/unpack.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { cruzGroups } from '../lib/town/monuments/cruzSites.ts';
import { ORIGIN } from '../lib/town/monuments/cruzClosePlan.ts';
import { measured } from '../lib/town/monuments/cruzKit.ts';

const town = (year: string) => unpack(readFileSync(new URL('../public/' + year + '/town.json.gz', import.meta.url)));
type Town = Awaited<ReturnType<typeof town>>;
const flat = () => 0, pieces = (t: Town) => t.monuments.filter(m => m.kind === 'cruzFigures');
const points = (t: Town, id: string, detail: 0 | 1 | 2 = 0) => {
  const m = t.monuments.find(it => it.id === id)!, kit = new MeshKit();
  MONUMENTS[m.kind](kit, m, flat, detail, t.year);
  return [...kit.finish()].flatMap(([matter, g]) => { const p = g.getAttribute('position'); return Array.from({ length: p.count }, (_, i) => ({ matter, v: new Vector3().fromBufferAttribute(p, i) })); });
};
/** The frame of the front moved into the own frame of a monument. */
const framed = (t: Town, id: 'santa-cruz' | 'santa-cruz-arch') => {
  const m = t.monuments.find(it => it.id === id)!, own = new MeshKit(); let got = new Vector3();
  own.tri = a => { got = a.clone(); };
  const { kit } = measured(id === 'santa-cruz' ? 'santaCruz' : 'santaCruzArch', own, m, flat);
  return (x: number, y: number, z: number) => { const q = new Vector3(x, y, z); kit.tri(q, q, q); return got; };
};

test('the figures come with the front and with the gate, near meshes only', async () => {
  for (const [id, n] of [['y1500', 0], ['y1570', 10], ['y1777', 10], ['y1873', 12], ['today', 12]] as const) assert.equal(pieces(await town(id)).length, n, id);
  const t = await town('today');
  for (const m of pieces(t)) {
    const host = t.monuments.find(it => it.id === cruzGroups[m.id].host)!; assert.deepEqual([m.at, m.turn, m.floor], [host.at, host.turn, host.floor]);
    assert.equal(points(t, m.id, 1).length + points(t, m.id, 2).length, 0, m.id);
    const all = points(t, m.id); assert.ok(all.length / 3 > 5000 && all.length / 3 < 50000, m.id + ' ' + all.length / 3);
    for (const { matter } of all) assert.ok(/^carvedAnca|^iron$/.test(matter), matter);
  }
});

test('every figure stands where the photographs show it', async () => {
  const t = await town('today');
  for (const [id, { host, stand }] of Object.entries(cruzGroups)) {
    const at = framed(t, host), all = points(t, id).filter(p => p.matter !== 'iron').map(p => p.v);
    for (const { feet: [x, y, z] } of stand) {
      const foot = at(x, y, z).clone(), mine = all.filter(v => Math.hypot(v.x - foot.x, v.z - foot.z) < .75), high = Math.max(...mine.reduce((a, v) => [Math.max(a[0], v.y)], [-1e9])) - foot.y, low = Math.min(...mine.reduce((a, v) => [Math.min(a[0], v.y)], [1e9])) - foot.y;
      assert.ok(host === 'santa-cruz-arch' ? high > 1.6 && high < 1.8 && low < .2 : high > 1.5 && high < 1.86 && Math.abs(low) < .04, `${id} ${low} ${high}`);
    }
  }
});

test('the harp is on the left, Gregory and Augustine stand outside', () => {
  const x = (id: string) => cruzGroups['santa-cruz-' + id].stand[0].feet[0];
  assert.ok(x('david') < x('virgin') && x('virgin') < x('prophet'));
  assert.ok(x('gregory') < x('ambrose') && x('ambrose') < x('david') && x('prophet') < x('jerome') && x('jerome') < x('augustine'));
  assert.equal(ORIGIN.x, .49);
});

test('the Virgin loses her hands, nothing else changes', async () => {
  const early = points(await town('y1777'), 'santa-cruz-virgin').length, late = points(await town('today'), 'santa-cruz-virgin').length;
  assert.ok(early - late > 3000 && early - late < 6000, `${early - late}`);
});
