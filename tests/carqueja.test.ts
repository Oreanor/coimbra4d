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
import { carqueja } from '../scripts/town/trace/carqueja.mjs';
import { roofHeight } from '../lib/town/roofPlanes.ts';

const all:House[]=JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()).houses;
const original=all.filter(h=>carqueja.has(h.seed));
const houses=structuredClone(original);
const ground=await groundOf('public/today/dem/14',450);
withVolumes({year:2026,houses},ground,true,new Map());
const house=(seed:number)=>houses.find(h=>h.seed===seed)!;
const face=(seed:number,k=0)=>openings(new MeshKit(),house(seed),2026)[k].floors;

test('7485 has one upper light facing away from the party wall of 4237',()=>{
  const h=house(1852833577);
  for (const detail of [0,1] as const) {
    const kit=new MeshKit();
    buildHouse(kit,h,2026,detail);
    const mesh=kit.finish().get('glass')!;
    const p=mesh.getAttribute('position'), normal=mesh.getAttribute('normal');
    let high=0;
    for(let i=0;i<p.count;i++) if(p.getY(i)>72) {
      high++;
      assert.ok(normal.getZ(i)<-.8 && p.getZ(i)<87);
    }
    assert.equal(high,6);
  }
});

test('6772 keeps the low corner at the square and steps up towards 8224',()=>{
  const h=house(1114621251),origin=h.outline![0],roof=h.lidar!.compound!;
  const d=Math.hypot(6.4,5.9);
  const height=(s:number,t:number)=>roofHeight(roof.slopes,origin,[
    origin[0]+(-6.4*s+5.9*t)/d,origin[1]+(5.9*s+6.4*t)/d
  ],roof.groups);
  assert.ok(Math.abs(height(4,2.2)-69.63)<.1);
  assert.ok(Math.abs(height(7.36,2.2)-71.14)<.1);
  assert.ok(height(5.5,2.2)-height(5.1,2.2)>.65);
});

test('Carqueja and Palácios Confusos keep every surveyed roof feature within the plot and out of accepted neighbours',()=>{
  assert.equal(houses.length,18);
  for(const h of houses) {
    const roof=h.lidar?.compound,ring=h.outline!;
    assert.ok(roof,String(h.seed));
    assert.deepEqual(ring,carqueja.get(h.seed)!.outline);
    assert.deepEqual(roof.slopes,carqueja.get(h.seed)!.slopes);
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
  // The earlier inspection left Casa das Cruzes as a neighbour. Its own
  // Palácios survey now covers both wings after the 2021–24 rebuilding.
  assert.ok(carqueja.has(1753483228));
  for(const seed of [894884318,1441134015]) assert.ok(!carqueja.has(seed));
});


test('The corner adjoining Ilha 20 keeps the uphill doorway and a single measured east dormer',()=>{
  const h=house(1305844187),walls=openings(new MeshKit(),h,2026),front=walls[0];
  assert.deepEqual(front.floors.map(f=>f.length),[4,3]);
  assert.deepEqual(front.floors[0].map(w=>w.pane),['casement','casement','door','casement']);
  assert.deepEqual(front.floors[1].map(w=>w.rollerDrop),[.85,.98,.46]);
  assert.ok(front.floors[1].every(w=>w.bayDetail?.shutterBox && w.bayDetail.stoneCap));
  assert.ok(front.floors[0][2].y1-front.floors[0][2].y0>2);
  assert.equal(h.lidar?.compound?.caps?.filter(c=>c.dormer).length,1);
  assert.ok(h.floor+front.levels[1]>h.lidar!.eaves);
  assert.ok(h.lidar?.compound?.caps?.some(c=>c.dormer && c.gable));
  assert.equal(h.lidar?.compound?.caps?.filter(c=>c.chimney).length,2);
  assert.equal(h.lidar?.compound?.panels?.length,1);
  const south=walls[9];
  for (const i of [0,1]) {
    const corner=south.floors[i+1].find(o=>o.u>2)!;
    assert.equal(corner.pane,'casement');
    assert.ok(corner.y1-corner.y0>1.2);
    assert.ok(Math.abs(south.levels[i+1]+corner.y1-front.levels[i]-front.floors[i][0].y1)<.01);
  }
  assert.equal(south.floors[1].at(-1)?.u,south.floors[2][0].u);
  assert.equal(house(897522796).lidar?.compound?.panels?.length,2);
  assert.equal(house(1309669539).lidar?.compound?.caps?.filter(c=>c.dormer).length,2);
});

test('Casa das Cruzes has independent accesses from Esteirinhas, Palácios and the stairs',()=>{
  const h=house(1753483228), walls=openings(new MeshKit(),h,2026);
  const heights=[5,6,0].map(edge=>{
    const w=walls[edge],i=w.floors.findIndex(row=>row.some(o=>o.pane==='door'));
    assert.ok(i>=0);
    return h.floor+w.levels[i]+w.floors[i].find(o=>o.pane==='door')!.y0;
  });
  assert.ok(heights[0]<63.6 && heights[1]>65.7 && heights[1]<66.4 && heights[2]>68.3);
  assert.ok(walls[4].floors.slice(0,-1).flat().length===0);
  assert.ok(walls[4].floors.at(-1)!.length>0);
  const roof=h.lidar!.compound!;
  assert.equal(roof.caps!.filter(c=>c.chimney).length,3);
  assert.equal(roof.panels!.length,3);
  const {corner:[x,z],across:[dx,dz],up:[ux,uz]}=roof.panels!.find(p=>p.kind==='skylight')!;
  for(const a of [0,.5,1]) for(const b of [0,.5,1])
    assert.equal(roofHeight(roof.slopes,h.outline![0],[x+a*dx+b*ux,z+a*dz+b*uz],roof.groups),79.7);
});

test('4043 keeps three lights on the raised north section and one on the south',()=>{
  const h=house(2034347782),roof=h.lidar!.compound!;
  const heights=roof.panels!.map(p=>roofHeight(roof.slopes,h.outline![0],p.corner,roof.groups));
  assert.deepEqual(heights.map(y=>y>77.7),[true,true,false,true]);
  assert.deepEqual(face(h.seed).map(a=>a.length),[3,5,5]);
});

test('Santa Maria keeps the transverse covers and the steps on both sides of the lane',()=>{
  const roof=house(1960297846).lidar!.compound!;
  assert.equal(roof.caps!.filter(c=>c.chimney).length,2);
  assert.deepEqual(roof.caps!.filter(c=>!c.chimney).map(c=>c.plane[2]),[35,35.35]);
  const level=(seed:number,x:number,z:number)=>{
    const h=house(seed),r=h.lidar!.compound!;
    return roofHeight(r.slopes,h.outline![0],[x,z],r.groups);
  };
  assert.ok(level(1802949507,-389.57,33.44)<27.2);
  assert.ok(level(1802949507,-390.92,33.59)>29.4);
  assert.ok(level(1802949507,-391.48,37.27)<27.1);
  assert.ok(level(144924822,-386.62,28.93)>32.2);
  assert.ok(level(144924822,-386.77,27.41)<31.5);
  for(const k of [0,5]) assert.equal(face(1802949507,k)[1].filter(o=>o.balcony==='iron').length,3);
});

test('The frames clear the roofs at the steps and Beco de Santa Maria',()=>{
  for (const [seed,edge] of [[1333336168,2],[1333336168,3],[1333336168,4],
    [1305844187,8],[897522796,4],[897522796,5],[1960297846,7],[144924822,2],
    [2034347782,2],[1802949507,4],[2145442259,2],[1967015089,2],[358488148,2]]) {
    assert.equal(face(seed,edge).flat().length,0,String(seed));
  }
  assert.deepEqual(face(1309669539,2).map(f=>f.length),[1,1,2]);
  assert.equal(face(1114621251,2).flat().length,0);
  assert.deepEqual(face(1114621251,3).map(row=>row.length),[2,2,2]); // CMC inventory of 2006, Street View of January 2022
  assert.deepEqual(face(1114621251,0).map(row=>row.length),[3,3,3]);
  assert.equal(face(1802949507,2)[0][0].pane,'door');
  for(const [seed,height,edge] of [[1309669539,68.3,2],[1960297846,30.6,6]]) {
    const h=house(seed),o=openings(new MeshKit(),h,2026)[edge];
    const windows=o.floors.at(-1)!;
    assert.ok(windows.length);
    for(const w of windows) {
      assert.ok(h.floor+o.levels.at(-1)!+w.y0>height+.1);
      assert.ok(w.y1-w.y0>.55);
    }
  }
});

test('The downhill floor reference preserves absolute pavement elevations and only applies to the present plots',()=>{
  for (const h of houses) {
    const before=original.find(v=>v.seed===h.seed)!;
    const pavement=(v:House)=>v.land?.flat().map(x=>(v.floor+x).toFixed(3));
    assert.deepEqual(pavement(h),pavement(before));
    if (!before.land) assert.equal(h.floor,before.floor);
    assert.ok(h.lidar!.eaves-h.floor>=2.48*h.floors-.001);
  }
  assert.equal(house(1852833577).floors,1);
  assert.equal(house(2036346196).floors,2);
  const copy=structuredClone(original);
  withVolumes({year:1934,houses:copy},ground,true,new Map());
  assert.deepEqual(copy,original);
});
