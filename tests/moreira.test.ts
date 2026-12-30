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

test('Moreira retains the photographed street axes and stacked basement lights',()=>{
  assert.deepEqual(rows(1888784908,0).map(a=>a.length),[2,2,2]);
  assert.ok(rows(1888784908,0)[0][0].cellarLight);
  assert.deepEqual(rows(317081466,0)[0].map(o=>o.pane),['door','casement','door']);
  assert.deepEqual(rows(289070637,0).map(a=>a.length),[2,2,2]);
  const front=rows(856956727,0);
  assert.deepEqual(front.map(a=>a.length),[5,5,5]);
  assert.equal(front[0].filter(o=>o.cellarLight).length,2);
  assert.deepEqual(front.flat().filter(o=>o.balcony).map(o=>o.u),[0]);
  assert.deepEqual(rows(638077276,0).map(a=>a.length),[4,4,4]);
});

test('Moreira clears 4043 and retains lights above its roof',()=>{
  assert.deepEqual(rows(1888784908,3).map(a=>a.length),[0,0,0]);
  assert.ok(rows(1888784908,2)[0].every(o=>o.u+o.half<3.5));
  assert.deepEqual(rows(317081466,2).map(a=>a.length),[0,2,2]);
  assert.deepEqual(rows(289070637,3).map(a=>a.length),[0,2,2]);
  for(const k of [0,2]) assert.equal(walls(1313214554).find(w=>w.k===k)?.floors.flat().length??0,0);
});

test('7737 has two glazed slopes below the neighbouring ridges',()=>{
  const kit=new MeshKit();
  buildHouse(kit,bySeed(1313214554),2026,0);
  const glass=kit.finish().get('glassRoof')!.getAttribute('position');
  const heights=[[],[],[]] as number[][];
  for(let i=0;i<glass.count;i++){
    const u=.1644*(glass.getX(i)+135.8)-.98639*(glass.getZ(i)-243.3);
    if(u<1) heights[0].push(glass.getY(i));
    if(u>5.8 && u<6.2) heights[1].push(glass.getY(i));
    if(u>10) heights[2].push(glass.getY(i));
  }
  for(const [i,expected] of [83.16,87.68,85.26].entries()){
    assert.ok(heights[i].length>0);
    assert.ok(heights[i].every(y=>Math.abs(y-expected)<.23));
  }
});

test('Moreira roof additions produce finite triangles at every detail',()=>{
  for(const seed of [1888784908,317081466,289070637,856956727,638077276,1625591327,1313214554,1806676612,818182258]){
    for (const detail of [0,1,2] as const) {
      const kit=new MeshKit();
      buildHouse(kit,bySeed(seed),2026,detail);
      const mesh=kit.finish();
      assert.ok(mesh.size);
      let highest=-Infinity;
      for(const geo of mesh.values()){
        const vertices=geo.getAttribute('position');
        assert.equal(vertices.count%3,0);
        assert.ok(vertices.array.every(Number.isFinite));
        for(let i=0;i<vertices.count;i++) highest=Math.max(highest,vertices.getY(i));
        geo.dispose();
      }
      if(!detail && seed===856956727) assert.ok(highest>95 && highest<96);
      if(!detail && seed===1888784908) assert.ok(highest>=85);
      if(!detail && seed===818182258) assert.ok(highest>99 && highest<101);
    }
  }
});
