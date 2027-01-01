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
import { cabido } from '../scripts/town/trace/cabido.mjs';
import { compoundFaces, elevation, roofHeight } from '../lib/town/roofPlanes.ts';
import { largoSePlot } from '../lib/town/largoSe180.ts';

const all:House[]=JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()).houses;
const original=all.filter(h=>cabido.has(h.seed));
const houses=structuredClone(original);
const ground=await groundOf('public/today/dem/14',450);
withVolumes({year:2026,houses},ground,true,new Map());
const house=(seed:number)=>houses.find(h=>h.seed===seed)!;
// Rua do Cabido 37-39 (6915): its survey went with the front described in ticket 449, measured anew for three storeys (tests/norte.test.ts has its rows).
const roofOf=(h:House)=>h.lidar?.compound??h.front?.profile?.measured?.roof;
const face=(seed:number,k=0)=>openings(new MeshKit(),house(seed),2026)[k].floors;

test('Cabido keeps every surveyed roof feature within the plot and out of accepted neighbours',()=>{
  assert.equal(houses.length,21);
  for(const h of houses) {
    const roof=roofOf(h),ring=h.outline!;
    assert.ok(roof,String(h.seed));
    assert.deepEqual(ring,cabido.get(h.seed)!.outline);
    if (h.lidar) assert.deepEqual(roof.slopes,cabido.get(h.seed)!.slopes);
    else assert.equal(h.seed,799354407);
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
  for(const seed of [2036896486,1091680824]) assert.ok(!cabido.has(seed));
});

test('From Sé Velha to Travessa the uphill doors stay open and the upper rows follow the inventory',()=>{
  assert.deepEqual(face(1609675423).map(row=>row.length),[3,3,3]);
  assert.deepEqual(face(645422313).map(row=>row.length),[2,1,2]);
  assert.deepEqual(face(1314810155,4).map(row=>row.length),[3,2,2,2]);
  assert.ok(face(1314810155,4)[2].every(w=>w.balcony==='iron'));
  assert.deepEqual(face(537353037,1).map(row=>row.length),[3,2,2]);
  for (const i of [1,2,3])
    assert.equal(face(1153435560)[i].length+face(1153435560,1)[i].length,6);
  for(const h of houses) for(const side of openings(new MeshKit(),h,2026))
    for(const door of side.floors[0]??[]) if(door.pane==='door') assert.ok(door.y1-door.y0>=1.88,String(h.seed));
});

test('Cabido 6 keeps the courtyard openings between the two blind returns to Largo 16–20',()=>{
  const cabido6=house(1153435560);
  const neighbour=largoSePlot(all.find(h=>h.seed===1091680824)!);
  const {outline,roof}=neighbour.front!.profile!.measured!;
  // The earlier low hip left a high light on edge 2. Compare the former
  // window heads with the new roof at both jambs and the centre.
  for(const [edge,offset,head] of [[2,-1.88,78.98],[4,0,78.63]] as const) {
    const [x,z]=cabido6.outline![edge], [a,b]=cabido6.outline![edge+1];
    const length=Math.hypot(a-x,b-z), dx=(a-x)/length, dz=(b-z)/length;
    for(const delta of [-.45,0,.45]) {
      const u=length/2+offset+delta;
      const px=x+dx*u-.06*dz, pz=z+dz*u+.06*dx;
      assert.ok(inside(outline,px,pz));
      assert.ok(roofHeight(roof.slopes,outline[0],[px,pz],roof.groups)>head);
    }
    assert.deepEqual(face(cabido6.seed,edge).map(f=>f.length),[0,0,0,0]);
  }
  // The bay beside the lower return would look at the wall of Largo 16–20 across 7–25 cm (ticket 473).
  assert.deepEqual(face(cabido6.seed,3).map(f=>f.length),[2,2,2,0]);
});

test('Party walls keep openings above sloping roofs and clear the adjoining wings',()=>{
  assert.equal(face(537353037,2).flat().length,0);
  assert.equal(face(537353037,3).flat().length,0);
  assert.equal(face(1326242341,8).flat().length,0);
  assert.ok(face(1314810155,3)[3].length>0);
  assert.equal(house(1153435560).lidar?.compound?.panels?.length,6);
  assert.equal(house(537353037).lidar?.compound?.panels?.length,5);
  assert.equal(house(689541477).lidar?.compound?.panels?.length,4);
  assert.equal(house(1609675423).lidar?.compound?.caps?.filter(c=>c.chimney).length,2);
});

test('Travessa do Cabido preserves the landing, lower-storey join and surveyed door lights',()=>{
  const h=house(1314810155), ring=h.outline!;
  const landing=compoundFaces(ring,h.lidar!.compound!).filter(f=>inside(f.outline,-109.6,-23.1));
  assert.equal(landing.length,1);
  assert.equal(elevation(landing[0].plane,ring[0],[-109.6,-23.1]),80.18);
  assert.ok(face(1314810155,4)[1].every(w=>w.apron==='stone'));
  const ground=face(537353037,1)[0];
  assert.equal(ground[1].pairedLights,'small');
  assert.ok(ground[0].fullGuard && ground[2].fullGuard);
  assert.equal(face(372974441,7).flat().length,0);
  assert.ok(face(372974441,6)[1].length);
});

test('The downhill floor reference preserves absolute pavement elevations and only applies to the present plots',()=>{
  for (const h of houses) {
    const before=original.find(v=>v.seed===h.seed)!;
    const pavement=(v:House)=>v.land!.flat().map(x=>(v.floor+x).toFixed(3));
    assert.deepEqual(pavement(h),pavement(before));
    // (a described front has storeys of its own heights)
    if (h.lidar) assert.ok(h.lidar.eaves-h.floor>=2.48*h.floors-.001);
    else assert.ok(h.front!.lowStoreys,String(h.seed));
  }
  assert.equal(house(2012729808).floors,1);
  assert.equal(house(1326242341).floors,2);
  const copy=structuredClone(original);
  withVolumes({year:1934,houses:copy},ground,true,new Map());
  assert.deepEqual(copy,original);
});
