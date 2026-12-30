import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import type { House } from '../lib/town/city.ts';
import { present } from '../scripts/town/present.mjs';
import { todayOutlines } from '../scripts/town/seen.mjs';
import { outlineSeed } from '../scripts/town/plots.mjs';
import { inside } from '../scripts/town/outlines.mjs';

const plots=todayOutlines();
const stock:House[]=JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz',import.meta.url))).toString()).houses;
const ids=[258,2546,3098,3386,3573,3955,4412,4785,4922,5060,5430,5439,5511,5583,5817,5895,5907,5926,6217,6302,6451,6934,6941,7264];
const houses=ids.map(id=>{
  const o=plots[id],seed=outlineSeed(o.m);
  const h=structuredClone(stock.find(h=>h.seed===seed)!);
  assert.ok(h,String(id));
  if(o.front) h.front=o.front;
  return h;
});
present({year:2026,houses,streets:[]});
const house=(id:number)=>houses[ids.indexOf(id)];
const rows=(id:number,side:number)=>openings(new MeshKit(),house(id),2026)[side].floors;

test('Azeiteiras keeps roof details on the measured plot or setback',()=>{
  for (const h of houses) {
    const surveys=[h.front?.profile?.measured,...(h.front?.tiers??[]).map(t=>t.measured)];
    for (const s of surveys) if (s) {
      const {outline,roof}=s;
      for (const c of roof.caps??[]) for (const p of c.ring)
        assert.ok(inside(outline,...p),String(h.seed));
      for (const {corner:[x,z],across:[dx,dz],up:[a,b]} of roof.panels??[])
        for (const u of [0,1]) for (const v of [0,1])
          assert.ok(inside(outline,x+u*dx+v*a,z+u*dz+v*b),String(h.seed));
    }
  }
});

test('The shared ridge and the return by Santa Maria leave no buried openings',()=>{
  assert.equal(rows(6934,0).flat().length,0);
  assert.equal(rows(6941,2).flat().length,0);
  assert.equal(rows(3573,0)[0].length,5);
  assert.equal(rows(3573,2).flat().length,6);
  assert.equal(house(6451).front!.profile!.measured!.roof.panels!.length,2);
  assert.equal(house(3955).front!.profile!.measured!.roof.panels!.length,4);
  assert.equal(rows(4785,2).at(-1)!.length,3);
});

test('Sota preserves three guards, the uncovered bay at 4412 and the raised rear entrance',()=>{
  assert.equal(rows(258,9)[1].length,3);
  assert.equal(rows(258,4)[0].length,1);
  assert.equal(rows(258,4)[1].length,2);
  assert.ok(rows(258,6)[0][0].y0>=.27);
});

test('The unroofed plot keeps two empty openings on the street and two clear lights above its back wall',()=>{
  assert.equal(house(5817).front?.retained,'level');
  assert.equal(rows(5817,0)[1].length,2);
  assert.equal(rows(5817,2).flat().length,0);
  const walls=openings(new MeshKit(),house(3386),2026);
  const back=walls.find(w=>Math.abs(w.l-Math.hypot(5.9,1))<.001)!;
  assert.deepEqual(back.floors.map(f=>f.length),[0,0,0,2]);
});

test('The Azeiteiras return keeps its four entrances and a short rear light above the slope of 4922',()=>{
  assert.equal(rows(5895,3)[0].length,4);
  const wall=openings(new MeshKit(),house(5895),2026)[2];
  assert.equal(wall.floors.flat().length,1);
  const light=wall.floors[4][0];
  assert.ok(house(5895).floor+wall.levels[4]+light.y0>35.2);
  assert.ok(light.y1-light.y0>.55);
  assert.equal(rows(6217,2).flat().length,0);
  assert.equal(rows(7264,2).flat().length,0);
});

test('Both levels of 258 reach the final mesh, and a mismatched survey is ignored',()=>{
  const heights=(h:House)=>{
    const kit=new MeshKit();
    buildHouse(kit,h,2026,0);
    const values:number[]=[];
    for (const part of kit.finish().values()) {
      const a=part.getAttribute('position');
      for (let i=0;i<a.count;i++) values.push(a.getY(i));
      part.dispose();
    }
    return values;
  };
  const h=house(258),v=heights(h);
  assert.ok(v.some(y=>Math.abs(y-20.07)<.001));
  assert.ok(v.some(y=>Math.abs(y-30.09)<.001));
  const stale=structuredClone(h);
  const ring=stale.front!.tiers![1].measured!.outline;
  ring[0]=[ring[0][0]+1,ring[0][1]];
  const fallback=heights(stale);
  assert.ok(!fallback.some(y=>Math.abs(y-30.09)<.001));
  assert.ok(fallback.some(y=>Math.abs(y-20.07)<.001));
});
