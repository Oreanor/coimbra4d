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
import { couraca } from '../scripts/town/trace/couraca.mjs';

const all:House[]=JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()).houses;
const original=all.filter(h=>couraca.has(h.seed));
const houses=structuredClone(original);
const ground=await groundOf('public/today/dem/14',450);
withVolumes({year:2026,houses},ground,true,new Map());
const house=(seed:number)=>houses.find(h=>h.seed===seed)!;
const face=(seed:number,k=0)=>openings(new MeshKit(),house(seed),2026)[k].floors;

test('Travessa and the garden cover keep every surveyed roof feature within the plot and out of accepted neighbours',()=>{
  assert.equal(houses.length,12);
  for(const h of houses) {
    const roof=h.lidar?.compound,ring=h.outline!;
    assert.ok(roof,String(h.seed));
    assert.deepEqual(ring,couraca.get(h.seed)!.outline);
    assert.deepEqual(roof.slopes,couraca.get(h.seed)!.slopes);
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
  for(const seed of [1720765770,2047171777,1222987841,540042100,684248667]) assert.ok(!couraca.has(seed));
});



test('The bend above 4728 is covered without blocking the upper row of 6297',()=>{
  assert.deepEqual(face(1440383893,3).map(row=>row.length),[0,3]);
  const kit=new MeshKit();
  buildHouse(kit,house(197804556),2026,0);
  const tile=kit.finish().get('tile')!.getAttribute('position').array;
  assert.ok(tile.some((x,i)=>i%6===0 && Math.abs(x+196.93)<.01 &&
    Math.abs(tile[i+2]-220.746)<.01 && Math.abs(tile[i+1]-66.57)<.03));
  assert.equal(house(379291768).lidar?.compound?.caps?.[0].sunken,true);
  assert.equal(house(816959797).lidar?.compound?.caps?.[0].chimney,true);
});

test('The two street fronts keep their upper openings above the lower wings',()=>{
  const corner=all.find(h=>h.seed===1720765770)!;
  const pink=all.find(h=>h.seed===2047171777)!;
  const side=openings(new MeshKit(),corner,2026)[2];
  assert.deepEqual(side.floors.map(f=>f.length),[0,0,0,1,1]);
  assert.ok(corner.floor+side.levels[3]+side.floors[3][0].y0>66.8);
  const row=openings(new MeshKit(),pink,2026);
  assert.deepEqual(row[0].floors.map(f=>f.filter(w=>w.balcony).length),[0,1,0,2]);
  assert.deepEqual(row[2].floors.map(f=>f.length),[0,0,2]);
  for(const [h,peak] of [[corner,72.2],[pink,67.1]] as const) {
    const kit=new MeshKit();
    buildHouse(kit,h,2026,0);
    let top=0;
    for (const g of kit.finish().values()) {
      const xyz=g.getAttribute('position').array;
      for (let i=1;i<xyz.length;i+=6) top=Math.max(top,xyz[i]);
    }
    assert.ok(Math.abs(top-peak)<.15,String(top));
  }
});

test('The high entrance of 3824 moves off the shared wall with 6967',()=>{
  const side=openings(new MeshKit(),house(1575182816),2026)[1];
  assert.deepEqual(side.floors.map(f=>f.length),[1,1,1]);
  assert.equal(face(1575182816).flat().length,0);
  assert.ok(face(1575182816,3).flat().every(w=>w.u> -3));
  assert.ok(face(694877278,2).flat().every(w=>w.u<4));
  assert.equal(face(816959797,2).flat().length,0);
  for (const [seed,edge] of [[1575182816,1],[29879086,0],[909860206,1],[197804556,0],[816959797,0]]) {
    const door=face(seed,edge)[0].find(w=>w.pane==='door');
    assert.ok(door && door.y1-door.y0>1.88,String(seed));
  }
  const h=house(29879086),back=openings(new MeshKit(),h,2026)[2];
  assert.deepEqual(back.floors.map(f=>f.length),[0,0,1,2]);
  for (const [i,row] of back.floors.entries()) for(const w of row)
    assert.ok(h.floor+back.levels[i]+w.y0>=(w.u>0 ? 71.9 : 74.8));
});

test('The garden vault, roof lights and stacks survive the local bake',()=>{
  assert.equal(house(1013288165).lidar?.compound?.slopes.length,5);
  for(const seed of [694877278,1575182816,798862483,860607608])
    assert.equal(house(seed).lidar?.compound?.caps?.filter(c=>c.chimney).length,1);
  assert.equal(house(379291768).lidar?.compound?.panels?.[0].count,3);
  assert.equal(house(860607608).lidar?.compound?.panels?.length,2);
  assert.equal(house(1440383893).lidar?.compound?.panels?.[0].kind,'skylight');
});

test('The downhill floor reference preserves absolute pavement elevations and only applies to the present plots',()=>{
  for (const h of houses) {
    const before=original.find(v=>v.seed===h.seed)!;
    const pavement=(v:House)=>v.land?.flat().map(x=>(v.floor+x).toFixed(3));
    assert.deepEqual(pavement(h),pavement(before));
    if (!before.land) assert.equal(h.floor,before.floor);
    assert.ok(h.lidar!.eaves-h.floor>=2.48*h.floors-.001);
  }
  assert.equal(house(909860206).floors,1);
  assert.equal(house(816959797).floors,2);
  const copy=structuredClone(original);
  withVolumes({year:1934,houses:copy},ground,true,new Map());
  assert.deepEqual(copy,original);
});
