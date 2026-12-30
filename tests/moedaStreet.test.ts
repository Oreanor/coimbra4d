import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { moedaPlot } from '../lib/town/moedaRoofs.ts';
import type { House } from '../lib/town/city.ts';
import { todayOutlines } from '../scripts/town/seen.mjs';
import { outlineSeed } from '../scripts/town/plots.mjs';
import { inside } from '../scripts/town/outlines.mjs';

const plots=todayOutlines();
const stock:House[]=JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz',import.meta.url))).toString()).houses;
const ids=[
  4281,6326,5433,6511,8135,5280,5320,3378,2262,
  4424,6009,5979,5958,4086,2657,3316,1121,
  4246,3930,4405,3253,952,5392,4555,
  3393,3349,6199,2103,3951,
];
const houses=ids.map(id=>{
  const o=plots[id],seed=outlineSeed(o.m);
  const h=structuredClone(stock.find(h=>h.seed===seed)!);
  assert.ok(h,String(id));
  return moedaPlot({...h,front:o.front,floors:o.floors,lidar:undefined});
});
const house=(id:number)=>houses[ids.indexOf(id)];
const walls=(id:number)=>openings(new MeshKit(),house(id),2026);
const rows=(id:number,side:number)=>walls(id)[side].floors;

test('Moeda keeps each chimney, dormer, well and roof light inside its own plot',()=>{
  for (const [k,h] of houses.entries()) {
    const m=h.front?.profile?.measured;
    for (const {ring,caps,panels} of m ? [{ring:m.outline,...m.roof}] : h.front?.profile?.parts??[]) {
      const check=(x:number,z:number)=>assert.ok(inside(ring,x,z),ids[k]+' at '+x+','+z);
      for (const c of caps??[]) for (const [x,z] of c.ring) check(x,z);
      for (const {corner:[x,z],across:[dx,dz],up:[a,b]} of panels??[])
        for (const u of [0,1]) for (const v of [0,1]) check(x+u*dx+v*a,z+u*dz+v*b);
    }
  }
});

test('The lane keeps its guarded bays, short high lights, shade and grille pairs',()=>{
  assert.equal(rows(4246,0)[1][0].ironwork?.corbels,4);
  assert.equal(rows(2103,0)[2][1].ironwork?.corbels,4);
  assert.equal(rows(3930,0)[1][0].awning,'limeSand');
  assert.equal(rows(3349,0)[0].filter(o=>o.grille==='grid').length,2);
  assert.equal(rows(5958,0)[0].filter(o=>o.grille==='diamond').length,2);
  assert.equal(rows(5392,0)[1].filter(o=>o.flush).length,3);
  assert.ok(rows(4424,0)[0].some(o=>o.rise));
  assert.equal(house(5433).front?.profile?.measured?.roof.caps?.filter(c=>c.dormer).length,4);
});

test('The rear steps at 4555 are blank, and short upper lights clear adjoining eaves',()=>{
  assert.equal(rows(4555,0).flat().length,7);
  for(const k of [2,4,6]) assert.equal(rows(4555,k).flat().length,0);
  assert.equal(rows(3930,2).flat().length,2);
  assert.equal(rows(4405,2).flat().length,2);
  for (const [id,level,eave] of [[3349,1,24.16],[2103,2,29.66]]) {
    const w=walls(id)[2],top=w.floors[level];
    assert.ok(top.length);
    for(const o of top) assert.ok(house(id).floor+w.levels[level]+o.y0>eave+.1);
  }
  assert.ok(rows(952,2)[0][0].y0>=.15 && rows(3253,2)[0][0].y0>=.19);
});

test('Moeda retains the three and five storeys of 3316, and the corner mansard of 3951',()=>{
  assert.equal(walls(3316)[0].floors.length,3);
  assert.equal(walls(3316)[6].floors.length,5);
  assert.equal(rows(3951,0)[2].length,1);
  assert.equal(rows(3951,1)[2].length,4);
  assert.equal(house(3951).front?.mansard?.faces[1],'aaaa');
  const heights=(id:number,key?:string)=>{
    const kit=new MeshKit(),out:number[]=[];
    buildHouse(kit,house(id),2026,0);
    for(const [name,part] of kit.finish()){
      const a=part.getAttribute('position');
      if(!key||key===name) for(let i=0;i<a.count;i++)out.push(a.getY(i));
      part.dispose();
    }
    return out;
  };
  assert.ok(heights(3951,'glassRoof').some(y=>y>35));
  assert.ok(heights(3951,'tile').some(y=>y>35.6));
  assert.ok(heights(3951,'slate').some(y=>Math.abs(y-33.63)<.01));
  for (const [id,y] of [[3393,21.58],[1121,22.43],[1121,28.28],[3253,30.59],[3316,35.75]])
    assert.ok(heights(id).some(h=>Math.abs(y-h)<.001),id+' height '+y);
});
