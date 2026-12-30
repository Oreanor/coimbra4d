import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { norteCourt } from '../lib/town/norte.ts';
import type { House } from '../lib/town/city.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const bySeed = (seed:number) => houses.find(h=>h.seed===seed)!;
const walls = (seed:number) => openings(new MeshKit(),bySeed(seed),2026);
const rows = (seed:number,k:number) => walls(seed).find(w=>w.k===k)!.floors;

test('Borges corner steps down towards Norte and retains the shared balcony',()=>{
  const sides=walls(1507063982);
  assert.deepEqual(sides.filter(s=>s.k===0).map(s=>s.floors.map(a=>a.length)),[[2,2],[1,1,1]]);
  const rail=sides[1].floors[1];
  assert.equal(rail.length,2);
  assert.equal(rail.filter(o=>o.balcony).length,1);
  assert.ok(rail[0].rail![1]>rail[1].u+rail[1].half);
  assert.deepEqual(rows(1158706071,0).map(a=>a.length),[3,3,3,3]);
  assert.deepEqual(rows(1840765736,0).map(a=>a.length),[4,4,4]);
  assert.deepEqual(rows(2089091983,0).map(a=>a.length),[3,2,2]);
});

test('Norte corner preserves both uphill thresholds, three grilles and three street balconies',()=>{
  const [base,...upper]=rows(2019154875,1);
  assert.deepEqual(base.map(o=>o.pane),['door','casement','casement','casement','door']);
  assert.ok(base[4].y0>base[0].y0+2);
  assert.ok(base[0].y1-base[0].y0>1.9 && base[4].y1-base[4].y0>1.9);
  const lights=base.filter(o=>o.grille);
  assert.equal(lights.length,3);
  assert.ok(lights[2].y0>lights[1].y0 && lights[1].y0>lights[0].y0);
  assert.deepEqual(upper.map(a=>a.length),[5,6,6]);
  assert.equal(rows(2019154875,0)[2].filter(o=>o.balcony).length,3);
});

test('Party walls keep openings above the roof and either side of the recess',()=>{
  assert.equal(rows(2019154875,2).flat().length,0);
  assert.deepEqual(rows(302491255,2).map(a=>a.length),[0,0,0,4]);
  // Borges Carneiro 5249 and 7651. The revised neighbour rises above
  // the eaves on the return that previously had two upper windows.
  const rear = bySeed(1548500741), neighbour = norteCourt(bySeed(1235434610));
  assert.ok(neighbour.lidar!.eaves > rear.lidar!.eaves);
  assert.deepEqual(rows(rear.seed,2).map(a=>a.length),[0,0,0]);
  // The surveyed 2026 scene retains three levels uphill and five on the return.
  if(bySeed(546771624).front?.profile?.eaves===97.18) {
    assert.deepEqual(rows(546771624,2).map(a=>a.length),[0,2,4]);
    for (const k of [0,1]) assert.equal(rows(546771624,k)[2].filter(o=>o.balcony==='iron').length,2);
    assert.deepEqual(rows(546771624,1)[0].map(o=>o.pane),['door','door','door','door']);
    assert.deepEqual(rows(1400877610,0).flat().map(o=>o.pane),['door','casement']);
  } else assert.deepEqual(rows(546771624,2).map(a=>a.length),[0,2,3,2]);
  if(bySeed(2013709813).front?.profile?.parts?.length===2) {
    assert.equal(rows(2013709813,0).flat().filter(o=>o.pane==='door').length,1);
    for (const k of [2,3]) assert.equal(rows(2013709813,k).flat().length,0);
  } else assert.equal(rows(2013709813,0).flat().length,1);
  const original=bySeed(1932698669);
  const sides=walls(original.seed);
  assert.equal(sides.length,10);
  assert.equal(original.outline!.length,6);
  assert.ok(sides[5].l>6 && sides[9].l>5);
  assert.ok(sides.slice(6,9).every(s=>!s.floors.flat().length));
  assert.equal(openings(new MeshKit(),original,1934).length,6);
});

test('Norte measured decks and dormer caps are present at all detail levels',()=>{
  for (const [seed,heights] of [
    [1848802801,[93.33,93.78,94.23,94.67,95.12,95.57,96.02]],
    [2019154875,[92.68,92.57]],
  ] as const) {
    for(const detail of [0,1,2] as const) {
      const kit=new MeshKit();
      buildHouse(kit,bySeed(seed),2026,detail);
      const levels=new Set<number>();
      for (const geo of kit.finish().values()) {
        const values=geo.getAttribute('position').array;
        assert.ok(values.every(Number.isFinite));
        for (let i=1;i<values.length;i+=3) levels.add(+values[i].toFixed(2));
        geo.dispose();
      }
      for (const height of heights) assert.ok(levels.has(height),String(height));
    }
  }
});
