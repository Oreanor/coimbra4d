import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import type { House } from '../lib/town/city.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const bySeed = (seed:number) => houses.find(h=>h.seed===seed)!;
const walls = (seed:number) => openings(new MeshKit(),bySeed(seed),2026);
const rows = (seed:number,k:number) => walls(seed).find(w=>w.k===k)!.floors;

test('Largo 3–11 has a partial fourth storey and two different balcony rows',()=>{
  const walls3980=walls(2102172576);
  const front=walls3980.filter(s=>s.k===0);
  assert.deepEqual(front.map(s=>s.floors.map(a=>a.length)),[[3,3,3],[2,2,2,2]]);
  const row=(i:number)=>front.flatMap(s=>s.floors[i] ?? []);
  assert.equal(row(0).filter(o=>o.pane==='door').length,4);
  assert.equal(row(1).filter(o=>o.balcony).length,3);
  assert.equal(row(2).filter(o=>o.balcony && o.rise).length,5);
  assert.equal(walls3980.filter(s=>s.k===2).flatMap(s=>s.floors.flat()).length,0);
  assert.equal(openings(new MeshKit(),bySeed(2102172576),1934).length,4);
});

test('Salvador and Melos keep projections outside the neighbouring monument',()=>{
  const melos=rows(1751600970,4);
  assert.deepEqual(melos.map(a=>a.length),[0,2,2]);
  assert.ok(melos[1].every(o=>!o.balcony && !o.rail && o.y0>.8));
  assert.equal(rows(1237373051,2).flat().length,0);
  assert.equal(rows(1237373051,4).flat().length,0);
  assert.ok(rows(1100533983,0).flat().every(o=>!o.balcony));
  assert.equal(rows(339838731,0).flat().length,0);
  assert.equal(rows(1201857274,2).flat().length,0);
  const rear=rows(1520552979,3);
  // (one light of the middle floor would face the next wall across 13 cm: ticket 473)
  assert.deepEqual(rear.map(a=>a.length),[2,2,3]);
  assert.equal(rear[1][0].u,1.04);
  assert.equal(rear[2][1].u,0);
});

test('Cristóvão entrance screen, detached front and exposed return',()=>{
  const front=walls(1753356569).filter(s=>s.k===0);
  assert.deepEqual(front.map(s=>s.floors.map(a=>a.length)),[[3,3],[2]]);
  assert.ok(front[1].floors[0].every(o=>o.pane==='door'));
  assert.deepEqual(rows(1570056729,0).map(a=>a.length),[4,4]);
  assert.deepEqual(rows(869596687,0)[0].map(o=>o.pane),['casement','door','casement']);
  const free=rows(561234542,8).flat();
  assert.ok(free.length===1 && free[0].u<0);
  for(const seed of [1753356569,2102172576,339838731]) for(const detail of [0,1,2] as const) {
    const kit=new MeshKit();
    buildHouse(kit,bySeed(seed),2026,detail);
    const mesh=kit.finish();
    assert.ok(mesh.size);
    for(const geo of mesh.values()){
      assert.ok(geo.getAttribute('position').array.every(Number.isFinite));
      geo.dispose();
    }
  }
});
