import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { TILE_METRES, ORIGIN_TILE } from '../lib/town/coordinates.ts';
import { MONTARROIO_BOX, montarroioGround } from '../scripts/town/montarroioGround.mjs';

const pace=TILE_METRES/256,[west,north,east,south]=MONTARROIO_BOX;
test('its points are the points of the relief itself',()=>{
  for(const [v,o] of [[west,ORIGIN_TILE[0]],[north,ORIGIN_TILE[1]],[east,ORIGIN_TILE[0]],[south,ORIGIN_TILE[1]]] as const) {
    const k=v/pace+o%1*256-.5;assert.ok(Math.abs(k-Math.round(k))<.01,`${v}: ${k}`);
  }
});
/** The land between four points, as the relief is read, where the baked relief is not yet at hand: only places all of whose points are given. */
const land=(x:number,z:number)=>{
  const i=Math.floor((x-west)/pace),j=Math.floor((z-north)/pace),a=(x-west)/pace-i,b=(z-north)/pace-j;
  const at=(p:number,q:number)=>montarroioGround(west+(i+p)*pace,north+(j+q)*pace,NaN);
  return (at(0,0)*(1-a)+at(1,0)*a)*(1-b)+(at(0,1)*(1-a)+at(1,1)*a)*b;
};
test('the yards lie where the laser of 2024 has them',()=>{
  let n=0;
  for(const [x,z,h] of [[-289,-318,29.3],[-279,-311,28.7],[-303,-315,29.9],[-263,-439,51.7],[-251,-375,35.8],[-280,-396,31],[-175,-216,28.1],[-190,-240,24]] as const) {
    const y=land(x,z);if(Number.isNaN(y)) continue;n++;assert.ok(Math.abs(y-h)<1.6,`${x}, ${z}: ${y.toFixed(1)}, laser ${h}`);
  }
  assert.ok(n>=5,`${n} places`);
});
test('elsewhere the relief stays',()=>{
  assert.equal(montarroioGround(0,0,12.5),12.5);assert.equal(montarroioGround(west-20,north,3),3);assert.equal(montarroioGround(-278,-201,19.3),19.3);
});

const houses=JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses as House[];
const heights=(seed:number)=>{
  const kit=new MeshKit();buildHouse(kit,houses.find(h=>h.seed===seed)!,2026,0);let top=-Infinity,glass=0;const names=new Set<string>();
  for(const [m,g] of kit.finish()) { names.add(m);const p=g.getAttribute('position');for(let i=0;i<p.count;i++) top=Math.max(top,p.getY(i));if(m.startsWith('glass')) glass+=p.count; }
  return {top,glass,names};
};
test('the hall by the garden is one storey under a terrace, the shed in the yard keeps under the wall beside it',()=>{
  const hall=heights(370801459);assert.ok(hall.top>28 && hall.top<28.8,`${hall.top}`);assert.ok(hall.glass>0);assert.ok(![...hall.names].some(m=>/^tile/.test(m)));
  const shed=heights(75132075);assert.ok(shed.top>41 && shed.top<42.6,`${shed.top}`);
});
