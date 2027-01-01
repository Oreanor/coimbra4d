import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import test from 'node:test';
import assert from 'node:assert/strict';
import { MeshKit } from '../lib/town/build.ts';
import { unpack } from '../lib/town/unpack.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { novaGroups } from '../lib/town/monuments/novaSites.ts';
import { WALL } from '../lib/town/monuments/novaLower.ts';
import { NICHE } from '../lib/town/monuments/novaNiches.ts';

const town = (year: string) => unpack(readFileSync(new URL('../public/' + year + '/town.json.gz', import.meta.url)));
type Town = Awaited<ReturnType<typeof town>>;
const points = (t: Town, id: string, detail: 0 | 1 | 2 = 0) => {
  const m = t.monuments.find(it => it.id === id)!, kit = new MeshKit();
  MONUMENTS[m.kind](kit, m, () => 0, detail, t.year);
  return [...kit.finish()].flatMap(([matter, g]) => { const f = g.index ? g.toNonIndexed() : g, p = f.getAttribute('position'); return Array.from({ length: p.count }, (_, i) => ({ matter, v: new Vector3().fromBufferAttribute(p, i) })); });
};

test('the six saints stand on the front from 1640 on, near meshes only', async () => {
  for (const [year, n] of [['y1570', 0], ['y1777', 6], ['y1873', 6], ['today', 6]] as const) assert.equal((await town(year)).monuments.filter(m => m.kind === 'novaFigures').length, n, year);
  const t = await town('today'), host = t.monuments.find(it => it.kind === 'seNova')!;
  for (const id of Object.keys(novaGroups)) {
    const m = t.monuments.find(it => it.id === id)!; assert.deepEqual([m.at, m.turn, m.floor], [host.at, host.turn, host.floor]);
    assert.equal(points(t, id, 1).length + points(t, id, 2).length, 0, id);
    const all = points(t, id); assert.ok(all.length / 3 > 15000 && all.length / 3 < 50000, id + ' ' + all.length / 3);
    for (const { matter } of all) assert.ok(/^carvedNova$|^iron$/.test(matter), matter);
  }
});

test('each has the height the photographs give and stands on its stone', async () => {
  const t = await town('today');
  for (const [id, { feet: [x, y], size }] of Object.entries(novaGroups)) {
    const all = points(t, id).filter(p => p.matter !== 'iron').map(p => p.v), low = Math.min(...all.reduce((a, v) => [Math.min(a[0], v.y)], [9e9])) - y, high = Math.max(...all.reduce((a, v) => [Math.max(a[0], v.y)], [-9e9])) - y;
    const [from, to] = size === 2 ? [3.5, 3.9] : y > 10 ? [2.35, 2.5] : [1.6, 1.8];
    assert.ok(high > from && high < to && low <= .01 && low > -.03, `${id} ${low} ${high}`);
    if (size === 1) { // the head lies under the arch, the back does not pass through the wall of the hollow
      const n = y > 10 ? NICHE.high : NICHE.low; assert.ok(y + high < n.spring + NICHE.half, id);
      const back = Math.min(...all.reduce((a, v) => [Math.min(a[0], v.z)], [9])); assert.ok(back > WALL - NICHE.deep, `${id} ${back}`);
      assert.ok(Math.abs(Math.abs(x) - NICHE.u) < .03, id);
    }
  }
});

test('the hollows are open: no wall stands before the statues', async () => {
  const t = await town('today'), all = points(t, 'se-nova').map(p => p.v);
  let shut = 0;
  for (let i = 0; i < all.length; i += 3) {
    const [a, b, c] = [all[i], all[i + 1], all[i + 2]]; if (Math.min(a.z, b.z, c.z) < WALL - .02 || Math.max(a.z, b.z, c.z) > WALL + .3) continue;
    for (const s of [-1, 1]) for (const { sole, spring } of [NICHE.low, NICHE.high]) {
      const [px, py] = [s * NICHE.u, (sole + spring) / 2 + .3], side = (p: Vector3, q: Vector3) => (q.x - p.x) * (py - p.y) - (q.y - p.y) * (px - p.x), d = [side(a, b), side(b, c), side(c, a)];
      if (d.every(v => v > 1e-6) || d.every(v => v < -1e-6)) shut++;
    }
  }
  assert.equal(shut, 0);
});
