import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import type { House } from '../lib/town/city.ts';
import { MeshKit } from '../lib/town/build.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { toLngLat } from '../lib/town/coordinates.ts';
import { Solids } from '../lib/town/solids.ts';
import { isMercadoLanding } from '../lib/town/mercadoLanding.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const h=houses.find(p=>p.seed===1528841278)!;
const pt=(u:number,t:number,y:number)=>new Vector3(43.9+.9115*u-.4113*t,y,-169.4-.4113*u-.9115*t);

test('the Mercado upper station replaces the residential frontage only on the matching 2026 plot',()=>{
  assert.ok(isMercadoLanding(h));
  assert.equal(isMercadoLanding({...h,seed:1}),false);
  assert.equal(isMercadoLanding({...h,outline:h.outline!.slice(1)}),false);
  assert.equal(openings(new MeshKit(),h,2026).length,0);
  assert.ok(openings(new MeshKit(),h,2001).length>0);
});

const draw=(detail:0|1|2)=>{
  const k=new MeshKit();
  buildHouse(k,h,2026,detail);
  const material=new MeshBasicMaterial({side:DoubleSide});
  return [...k.finish()].map(([key,g])=>{
    assert.ok(g.getAttribute('position').array.every(Number.isFinite));
    const m=new Mesh(g,material);
    m.name=key;
    return m;
  });
};

test('the upper station is an open canopy over the deck, the track pit and the stair at the heights of the laser',()=>{
  const original=JSON.stringify(h);
  for(const detail of [0,1,2] as const) {
    const meshes=draw(detail);
    const down=(u:number,t:number)=>new Raycaster(pt(u,t,100),new Vector3(0,-1,0)).intersectObjects(meshes,false)[0].point.y;
    assert.ok(Math.abs(down(3,3)-91.17)<.06);
    for(const [u,t] of [[-2,6],[9,6],[2.5,9.4]]) assert.ok(Math.abs(down(u,t)-87.65)<.02,`${detail} ${u} ${t} ${down(u,t)}`);
    // the pit falls with the rails, the stair falls towards the street
    assert.ok(down(5.6,8.6)<84.6);
    assert.ok(down(11.2,2.6)<85.3 && down(11.2,7.5)>down(11.2,2.6)+.8);
    // one sees through under the roof; the pit has glass about it
    const look=(a:Vector3,b:Vector3)=>new Raycaster(a,b.clone().sub(a).normalize(),0,a.distanceTo(b)).intersectObjects(meshes,false)[0]?.object.name;
    assert.equal(look(pt(5.5,-1,89),pt(7.5,5,89)),undefined);
    assert.equal(look(pt(1.1,0,89),pt(1.1,2,89)),'glassClear');
  }
  assert.equal(JSON.stringify(h),original);
});

test('one walks about the deck under the canopy, and not into the pit',()=>{
  const solids=new Solids({houses:[h],monuments:[],walls:[],year:2026}),land=()=>84;
  for(const [u,t] of [[-2,5],[5,.5],[9,6]]) {
    const p=pt(u,t,0),level=solids.raisedFloor(p.x,p.z,84)!;
    assert.ok(Math.abs(level-87.65)<.01,`${u} ${t} ${level}`);
    assert.ok(!solids.blocked(toLngLat(p.x,p.z),level,land),`${u} ${t}`);
  }
  const p=pt(4,6,0);
  assert.ok(solids.blocked(toLngLat(p.x,p.z),87.65,land));
});
