import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import test from 'node:test';
import assert from 'node:assert/strict';
import { MeshKit } from '../lib/town/build.ts';
import { unpack } from '../lib/town/unpack.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { sofiaGroups } from '../lib/town/monuments/sofiaSites.ts';

const town = (year: string) => unpack(readFileSync(new URL('../public/' + year + '/town.json.gz', import.meta.url)));
type Town = Awaited<ReturnType<typeof town>>;
const points = (t: Town, id: string, detail: 0 | 1 | 2 = 0) => {
  const m = t.monuments.find(it => it.id === id)!, kit = new MeshKit();
  MONUMENTS[m.kind](kit, m, () => 0, detail, t.year);
  return [...kit.finish()].flatMap(([matter, g]) => { const f = g.index ? g.toNonIndexed() : g, p = f.getAttribute('position'); return Array.from({ length: p.count }, (_, i) => ({ matter, v: new Vector3().fromBufferAttribute(p, i) })); });
};
const span = (all: Vector3[], k: 'x' | 'y' | 'z') => all.reduce((a, v) => [Math.min(a[0], v[k]), Math.max(a[1], v[k])], [9e9, -9e9]);

test('each saint stands on its church for as long as the church does', async () => {
  for (const year of ['y1570', 'y1777', 'y1873', 'today']) {
    const t = await town(year);
    for (const [id, { host }] of Object.entries(sofiaGroups)) {
      const church = t.monuments.find(it => it.id === host && it.kind === 'sofiaChurch'), own = t.monuments.filter(it => it.id === id);
      assert.equal(own.length, church ? 1 : 0, `${year} ${id}`);
      if (church) assert.deepEqual([own[0].at, own[0].turn, own[0].floor, own[0].from, own[0].to], [church.at, church.turn, church.floor, church.from, church.to]);
    }
  }
  assert.equal((await town('today')).monuments.filter(it => it.kind === 'sofiaFigures').length, 8);
});

test('the figures are of one stone, light, and near meshes only', async () => {
  const t = await town('today'); let sum = 0;
  for (const id of Object.keys(sofiaGroups)) {
    const all = points(t, id); sum += all.length / 3;
    assert.ok(all.length / 3 > 1500 && all.length / 3 < 50000, id + ' ' + all.length / 3);
    assert.deepEqual([...new Set(all.map(p => p.matter))], ['carvedNova'], id);
    assert.equal(points(t, id, 1).length + points(t, id, 2).length, 0, id);
  }
  assert.ok(sum < 130000, String(sum));
});

test('each has the height the panoramas give and stands on its stone', async () => {
  const t = await town('today'), high: Record<string, [number, number]> = { 'carmo-mary': [.95, 1.08], 'terceiros-friar': [1.05, 1.18], 'terceiros-apostle': [1.05, 1.18], 'graca-mary': [1.14, 1.28] };
  for (const [id, [from, to]] of Object.entries(high)) {
    const [x, y] = sofiaGroups[id].feet, all = points(t, id).map(p => p.v), [low, top] = span(all, 'y'), [left, right] = span(all, 'x');
    assert.ok(top - y > from && top - y < to, `${id} ${top - y}`);
    assert.ok(Math.abs(low - y) < .04, `${id} стоит на ${low - y}`);
    assert.ok(left < x && right > x && right - left < .8, `${id} ${left} ${right}`);
  }
});

test('nothing of the church stands before the saints', async () => {
  const t = await town('today');
  for (const id of ['carmo-mary', 'terceiros-friar', 'terceiros-apostle', 'graca-mary']) {
    const { host, feet: [px, y] } = sofiaGroups[id], own = points(t, id).map(p => p.v), front = span(own, 'z')[1], all = points(t, host).map(p => p.v); let shut = 0;
    for (let i = 0; i < all.length; i += 3) {
      const [a, b, c] = [all[i], all[i + 1], all[i + 2]]; if (Math.max(a.z, b.z, c.z) < front - .02 || Math.max(a.z, b.z, c.z) > 1.5) continue;
      for (const py of [y + .3, y + .6, y + .85]) {
        const side = (p: Vector3, q: Vector3) => (q.x - p.x) * (py - p.y) - (q.y - p.y) * (px - p.x), d = [side(a, b), side(b, c), side(c, a)];
        if (d.every(v => v > 1e-6) || d.every(v => v < -1e-6)) shut++;
      }
    }
    assert.equal(shut, 0, id);
  }
});
