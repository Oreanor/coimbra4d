import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../lib/town/build.ts';
import { openings } from '../lib/town/houses.ts';
import type { House } from '../lib/town/city.ts';
import { esteireirosPlot } from '../lib/town/esteireiros.ts';
import { ruaEsteireirosPlot } from '../lib/town/ruaEsteireiros.ts';
import { roofHeight } from '../lib/town/roofPlanes.ts';
import { inside } from '../scripts/town/outlines.mjs';

const stock:House[]=JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz',import.meta.url))).toString()).houses;
const plots=JSON.parse(readFileSync(new URL('../sites/coimbra-timeline/data-in/sota-esteireiros-2026.json',import.meta.url),'utf8'));
const house=(seed:number):House=>{
  const h=stock.find(h=>h.seed===seed)!;
  const {profile,outline,floor,sourceFloors}=plots.find((r:{seed:number})=>r.seed===seed);
  return {...h,outline,floor,floors:sourceFloors,front:{...h.front,profile},lidar:undefined};
};
const walls=(seed:number)=>openings(new MeshKit(),house(seed),2026);

test('Opposing shop awnings do not meet across the 94 cm alley',()=>{
  for(const [seed,k] of [[771858218,0],[143359030,3]]){
    const row=walls(seed)[k].floors[0];
    assert.ok(row.length>=3);
    assert.ok(row.every(o=>!o.awning));
    assert.ok(row.some(o=>o.raisedEntry));
  }
});

test('The back yard is open and the skylights and stacks stay on their own roofs',()=>{
  const yard=house(1732127455);
  assert.ok(inside(yard.outline!,-391,63));
  assert.ok(!inside(esteireirosPlot(yard).outline!,-391,63));
  for(const [seed,count,stacks] of [[771858218,9,0],[143359030,4,2],[1732127455,1,1],[2097094603,2,1],[617278075,2,0]]){
    const {outline,roof}=esteireirosPlot(house(seed)).front!.profile!.measured!;
    assert.equal(roof.panels?.length,count);
    assert.equal(roof.caps?.filter(c=>c.chimney).length??0,stacks);
    for(const c of roof.caps??[]) for(const p of c.ring)assert.ok(inside(outline,...p));
    for(const {corner:[x,z],across:[dx,dz],up:[a,b]} of roof.panels??[])
      for(const u of [0,1]) for(const v of [0,1]) assert.ok(inside(outline,x+u*dx+v*a,z+u*dz+v*b),String(seed));
  }
});

test('The rear of 4976 retains just the short light above the slope of 7108',()=>{
  const back=walls(2097094603);
  assert.equal(back[2].floors.flat().length,0);
  const {floors,levels}=back[3];
  assert.equal(floors.flat().length,1);
  const light=floors[3][0],base=19.15+levels[3];
  assert.ok(base+light.y0>29.15+.09 && base+light.y1<29.81);
});

test('Rua dos Esteireiros keeps the open bays at 2291 and the street entrance at 7892',()=>{
  const back=walls(1326903136)[5];
  assert.ok(back.floors.flat().every(o=>o.u+back.l/2-o.half>14.96));
  assert.ok(back.floors[1].some(o=>o.u+back.l/2<16));
  assert.equal(walls(451502134)[2].floors.flat().length,0);
  assert.equal(walls(451502134)[0].floors[0][0].pane,'door');
});

test('Street lights remain on their roofs and 2263 keeps the balcony doors under the lower slope',()=>{
  for(const [seed,count] of [[928752847,2],[1155420423,2],[814980013,2],[209230913,1],[1599634589,4],[663562237,1]]){
    const h=ruaEsteireirosPlot(house(seed));
    const {outline,roof}=h.front!.profile!.measured!;
    assert.equal(roof.panels?.length,count);
    for(const c of roof.caps??[])for(const p of c.ring)assert.ok(inside(outline,...p),String(seed));
    for(const {corner:[x,z],across:[dx,dz],up:[a,b]} of roof.panels??[])
      for(const u of [0,1]) for(const v of [0,1]) assert.ok(inside(outline,x+u*dx+v*a,z+u*dz+v*b),String(seed));
    if(seed!==1155420423)continue;
    assert.equal(roof.caps?.filter(c=>c.panels?.[0].kind==='solar').length,2);
    const front=walls(seed)[0];
    assert.equal(front.floors[1].filter(o=>o.balcony).length,4);
    for(const o of front.floors[1])assert.ok(h.floor+front.levels[1]+o.y1<24.15);
  }
});

test('The short cross slope of 7108 rises at the street and stops before the neighbouring light',()=>{
  const m=ruaEsteireirosPlot(house(750003326)).front!.profile!.measured!;
  const at=(s:number,t:number)=>roofHeight(m.roof.slopes,m.outline[0],[-373.8+s,92.8-t],m.roof.groups);
  assert.ok(Math.abs(at(3.35,1.55)-29.31)<.05);
  assert.ok(at(3.35,3.8)<29.25);
  assert.ok(at(0,1)<28.3);
});
