import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import type { House } from '../lib/town/city.ts';
import { groundOf } from '../scripts/town/ground.mjs';
import { withVolumes } from '../scripts/town/volumes.mjs';
import { inside } from '../scripts/town/outlines.mjs';
import { quebraCostas } from '../scripts/town/trace/quebra-costas.mjs';

const all:House[]=JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()).houses;
const original=all.filter(h=>quebraCostas.has(h.seed));
const houses=structuredClone(original);
const ground=await groundOf('public/today/dem/14',450);
withVolumes({year:2026,houses},ground,true,new Map());
const house=(seed:number)=>houses.find(h=>h.seed===seed)!;
const face=(seed:number,k=0)=>openings(new MeshKit(),house(seed),2026)[k].floors;

test('Quebra-Costas keeps every surveyed roof feature within the plot and out of accepted neighbours',()=>{
  assert.equal(houses.length,17);
  for(const h of houses) {
    const roof=h.lidar?.compound,ring=h.outline!;
    assert.ok(roof,String(h.seed));
    assert.deepEqual(ring,quebraCostas.get(h.seed)!.outline);
    assert.deepEqual(roof.slopes,quebraCostas.get(h.seed)!.slopes);
    for(const c of roof.caps??[]) for(const p of c.ring) assert.ok(inside(ring,...p),String(h.seed));
    for(const {corner:[x,z],across:[dx,dz],up:[a,b]} of roof.panels??[])
      for(const u of [0,1]) for(const v of [0,1]) assert.ok(inside(ring,x+dx*u+a*v,z+dz*u+b*v),String(h.seed));
    const kit=new MeshKit();
    buildHouse(kit,h,2026,0);
    for(const part of kit.finish().values()){
      assert.ok(part.getAttribute('position').array.every(Number.isFinite),String(h.seed));
      part.dispose();
    }
  }
  for(const seed of [1461287261,35725084,2031687838]) assert.ok(!quebraCostas.has(seed));
});

test('The corner and the first four fronts keep their bays, iron rails and attic openings',()=>{
  for(const [seed,count] of [[674260577,1],[345193071,3],[1120210054,6]])
    assert.equal(house(seed).lidar?.compound?.caps?.filter(c=>c.dormer).length,count);
  assert.deepEqual(face(674260577,3).map(r=>r.length),[3,3,3,3]);
  assert.deepEqual(face(345193071).map(r=>r.length),[3,4,4]);
  assert.deepEqual(face(1120210054).map(r=>r.length),[2,4,4,4]);
  assert.deepEqual(face(465911685).map(r=>r.length),[2,2,2,2]);
  assert.deepEqual(face(1271049555).map(r=>r.length),[4,4,4,4]);
  assert.ok(face(465911685).flat().every(w=>w.u+w.half+.12<1.18));
  for (const seed of [345193071,1120210054,465911685,1271049555])
    assert.ok(face(seed).at(-1)?.some(w=>w.rail));
  assert.equal(house(1514760289).lidar?.compound?.caps?.length,4);
  assert.ok(house(1660822130).lidar?.compound?.caps?.some(c=>c.chimney));
});

test('Downhill datums preserve absolute pavement samples and fit both low upper fronts',()=>{
  for(const seed of [1480040701,3449733]){
    const h=house(seed),before=original.find(v=>v.seed===seed)!;
    assert.equal(h.floors,2);
    assert.equal(face(seed)[1].length,2);
    const door=face(seed)[0].find(o=>o.pane==='door');
    assert.ok(door && door.y1-door.y0>=1.9);
    const pavement=(v:House)=>v.land!.flat().map(x=>(v.floor+x).toFixed(3));
    assert.deepEqual(pavement(h),pavement(before));
    assert.ok(h.lidar!.eaves-h.floor>=4.96);
  }
  const copy=structuredClone(original);
  withVolumes({year:1934,houses:copy},ground,true,new Map());
  assert.deepEqual(copy,original);
});
