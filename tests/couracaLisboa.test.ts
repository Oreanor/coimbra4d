import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, doorways, openings } from '../lib/town/houses.ts';
import { Solids } from '../lib/town/solids.ts';
import { court13Level, stair13, yard13 } from '../lib/town/couracaLevels.ts';
import type { House, Town } from '../lib/town/city.ts';
import { buildWall } from '../lib/town/walls.ts';
import { groundOf } from '../scripts/town/ground.mjs';
import { withVolumes } from '../scripts/town/volumes.mjs';
import { inside } from '../scripts/town/outlines.mjs';
import { couracaLisboa } from '../scripts/town/trace/couraca-lisboa.mjs';
import { roofHeight } from '../lib/town/roofPlanes.ts';

const {houses:all,walls}:Town=JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString());
const original=all.filter(h=>couracaLisboa.has(h.seed));
const houses=structuredClone(original);
const ground=await groundOf('public/today/dem/14',450);
withVolumes({year:2026,houses},ground,true,new Map());
const house=(seed:number)=>houses.find(h=>h.seed===seed)!;
const face=(seed:number,k=0)=>openings(new MeshKit(),house(seed),2026)[k].floors;

test('Mirante has a straight head on the street face only in the present scene',()=>{
  const wall=walls.find(w=>w.id==='wall-couraca')!;
  const tower=wall.towers.find(t=>t.id==='mirante')!;
  for(const year of [1934,2026]){
    const kit=new MeshKit();
    buildWall(kit,wall,ground,0,year);
    const ends=new Set<number>();
    for(const [mat,mesh] of kit.finish()){
      const p=mesh.getAttribute('position');
      if(mat==='dark') for(let i=0;i<p.count;i++){
        if(Math.abs(p.getY(i)-(tower.level!-.18))>.001) continue;
        const x=p.getX(i)+102.65,z=p.getZ(i)-291.65;
        if(Math.hypot(x,z)<1) ends.add(Math.round((4.1*x+.9*z)/Math.hypot(4.1,.9)*100));
      }
      mesh.dispose();
    }
    assert.deepEqual([...ends].sort(),year===2026?[-78,78]:[]);
  }
});

test('No. 13 keeps its upper court clear of three adjoining plots',()=>{
  const h=house(580649868), kit=new MeshKit();
  const rear=openings(kit,h,2026)[2];
  assert.deepEqual(rear.floors.map(r=>r.map(w=>w.pane)),[['casement','door','casement'],['casement']]);
  assert.equal(rear.floors[0][0].grille,'grid');
  assert.ok(Math.abs(h.floor+rear.levels[0]-55.77)<.001);
  const neighbours=all.filter(n=>[527429633,2047171777,909860206].includes(n.seed));
  assert.equal(neighbours.length,3);
  buildHouse(kit,h,2026,0);
  const steps=new Set<number>();
  for(const [mat,mesh] of kit.finish()){
    const p=mesh.getAttribute('position');
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      if ((x+206.2)*3.7-(z-243.75)*5<3) continue;
      for(const n of neighbours) assert.ok(!inside(n.outline!,x,z),String(n.seed));
      if(mat==='stoneSeStep' && y>yard13.base) steps.add(Math.round(y*100));
    }
    mesh.dispose();
  }
  assert.equal(steps.size,yard13.steps);
  assert.ok(steps.has(5822) && steps.has(6010));
});

test('No. 13 has a continuous climb past its terrace and stops short of Travessa',()=>{
  const {x,z,c,s,start,run,steps}=yard13;
  const level=(u:number,v:number)=>court13Level(x+c*u-s*v,z+s*u+c*v);
  assert.equal(level(.5,1),55.77);
  assert.equal(level(-1,3.7),58.22);
  for(let i=1;i<=steps;i++){
    assert.ok(stair13(i)>stair13(i-1) && stair13(i)-stair13(i-1)<.20);
    assert.equal(level(-2,start+(i-.5)*run),stair13(i));
  }
  assert.equal(level(-2,6.4),60.1);
  assert.ok(Math.abs(level(-2,7.2)!-59.83)<.001);
  assert.equal(level(-2,7.4),null);
  assert.equal(level(1,5),null);
  assert.equal(level(-3,4),null);
});

test('Couraça de Lisboa keeps every surveyed roof feature within the plot and out of accepted neighbours',()=>{
  assert.equal(houses.length,13);
  for(const h of houses) {
    const roof=h.lidar?.compound,ring=h.outline!;
    assert.ok(roof,String(h.seed));
    const survey=couracaLisboa.get(h.seed);
    assert.ok(survey,String(h.seed));
    assert.deepEqual(ring,survey.outline);
    assert.deepEqual(roof.slopes,survey.slopes);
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
  for(const seed of [774150791,527429633,2047171777,1013288165,1910951792]) assert.ok(!couracaLisboa.has(seed));
});




test('No. 16 has a glazed L-shaped deck clear of both neighbours and the rear windows',()=>{
  const h=house(128661560),kit=new MeshKit();
  const neighbours=all.filter(n=>[1809117808,700987290].includes(n.seed));
  assert.equal(neighbours.length,2);
  // The western corner overhangs a lower roof in plan.
  const adjacent=neighbours.map(n=>{
    const other=new MeshKit();
    buildHouse(other,houses.find(q=>q.seed===n.seed)??n,2026,0);
    let high=-Infinity;
    for(const mesh of other.finish().values()){
      high=Math.max(high,mesh.boundingBox!.max.y);
      mesh.dispose();
    }
    assert.ok(Number.isFinite(high));
    return {ring:n.outline!,high,id:n.seed};
  });
  buildHouse(kit,h,2026,0);
  const depth=[0,0], tops=new Set<number>();
  for(const [mat,mesh] of kit.finish()){
    const p=mesh.getAttribute('position');
    for(let i=0;i<p.count;i++){
      const x=p.getX(i), y=p.getY(i), z=p.getZ(i);
      const u=(x+12.42)*.95074-(z-301.21)*.31, d=(x+12.42)*.31+(z-301.21)*.95074;
      if(d<1) continue;
      for(const n of adjacent) assert.ok(y>n.high || !inside(n.ring,x,z),String(n.id));
      if(mat==='glassClear'){
        const k=u<3.48?0:1;
        depth[k]=Math.max(depth[k],d);
        assert.ok(y>90.35 && y<91.41);
      }
      if(mat==='stoneAnca') tops.add(Math.round(y*100));
    }
    mesh.dispose();
  }
  assert.ok(tops.has(9041) && tops.has(9032));
  assert.ok(Math.abs(depth[0]-2.47)<.02 && Math.abs(depth[1]-3.34)<.02);
  const rear=openings(new MeshKit(),h,2026)[2];
  for(const [i,row] of rear.floors.entries()) for(const w of row){
    assert.ok(h.floor+rear.levels[i]+w.y1+.16<90.08);
    assert.ok(2.01+w.u+w.half+.16<5.31);
  }
});

test('No. 22 keeps the lower lights clear and the rear threshold over the platform',()=>{
  const h=house(1520249810),kit=new MeshKit(),rear=openings(kit,h,2026)[2];
  const door=rear.floors[1].find(w=>w.pane==='door');
  assert.ok(door);
  const u=rear.l/2+door.u;
  assert.ok(u-door.half>5.95 && u+door.half<9.75);
  const rise=h.floor+rear.levels[1]+door.y0-83.04;
  assert.ok(rise>0 && rise<.36);
  assert.equal(rear.floors[0].length,2);
  for(const w of rear.floors[0]) assert.ok(h.floor+w.y1+.16<82.63);
  const neighbour=all.find(n=>n.seed===2088772404)!;
  buildHouse(kit,h,2026,0);
  let outer=0;
  for(const mesh of kit.finish().values()){
    const p=mesh.getAttribute('position');
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i);
      const depth=((x-4.7)*3.2+(z-297.6)*10.5)/Math.hypot(10.5,3.2);
      if(depth<1) continue;
      assert.ok(!inside(neighbour.outline!,x,z));
      if(Math.abs(p.getY(i)-83.04)<.001) outer=Math.max(outer,depth);
    }
    mesh.dispose();
  }
  assert.ok(Math.abs(outer-3.33)<.01);
});

test('The three adjoining roof surveys retain the stacks and add the measured openings',()=>{
  const roof=(seed:number)=>house(seed).lidar!.compound!;
  assert.equal(roof(128661560).panels?.length,1);
  const kit=new MeshKit();
  buildHouse(kit,house(128661560),2026,0);
  const cover=kit.finish().get('glassRoof')!.getAttribute('position');
  const heights=Array.from({length:cover.count},(_,i)=>cover.getY(i));
  assert.ok(Math.min(...heights)>92.6 && Math.min(...heights)<92.8);
  assert.ok(Math.max(...heights)>93.6 && Math.max(...heights)<93.7);
  assert.equal(roof(700987290).panels?.length,3);
  assert.equal(roof(1520249810).panels?.length,1);
  for(const seed of [700987290,1520249810])
    assert.equal(roof(seed).caps?.filter(c=>c.chimney).length,seed===700987290 ? 2 : 3);
  for(const seed of [580649868,2108120202])
    assert.ok(roof(seed).caps?.some(c=>c.dormer && c.gable));
  assert.equal(roof(2108120202).panels?.length,2);
});

test('The back of 3358 retains the open end next to 7805',()=>{
  const clear=face(1618333790,2).flat();
  assert.ok(clear.length && clear.every(w=>w.u>2));
  for (const seed of [211749540,1381009401]) assert.equal(face(seed,2).flat().length,0);
  for (const seed of [941493567,629318101,128661560,700987290,1520249810,580649868]) {
    const door=face(seed)[0].find(w=>w.pane==='door');
    assert.ok(door && door.y1-door.y0>=1.88,String(seed));
  }
});

test('CMC street elevations preserve the separate rear and match the surveyed bays',()=>{
  for(const [seed,counts] of [
    [580649868,[3,3,3,3]],[2108120202,[2,2,2]],[700987290,[3,3,3]],
    [1618333790,[5,3,3,3]],[1381009401,[5,2,2,2]]
  ] as const) {
    const rows=face(seed);
    assert.deepEqual(rows.map(row=>row.length),counts,String(seed));
    for(const door of rows[0].filter(w=>w.pane==='door')) assert.ok(door.y1-door.y0>1.88);
  }
  const west=face(580649868);
  assert.deepEqual(west[0].map(w=>w.pane),['door','shutter','shutter']);
  assert.ok(west[2][1].y0<.1 && west[2][1].frame==='doorRed');
  assert.ok(west[2][0].y0>.6 && west[2][2].y0>.6);
  assert.deepEqual(face(1618333790).map(r=>r.filter(w=>w.balcony).length),[0,2,1,0]);
  assert.ok(face(700987290).slice(1).flat().every(w=>w.pane==='sash' && !w.balcony));
  assert.equal(face(1381009401)[0].filter(w=>w.pane==='door').length,3);
});

test('The 2025 street views retain three levels at 22 and a shared top balcony above two window rows at Pedreira',()=>{
  const rose=face(1520249810), pedreira=face(629318101);
  assert.deepEqual(rose.map(r=>r.length),[4,4,4]);
  assert.deepEqual(rose[0].map(w=>w.pane),['casement','door','casement','door']);
  assert.equal(rose[0][2].grille,'grid');
  assert.ok(rose[0][0].y0<rose[0][2].y0);
  assert.ok(rose[0].filter(w=>w.pane==='door').every(w=>w.glazed && w.pairedLights));
  assert.ok(rose.slice(1).flat().every(w=>w.pane==='sash' && !w.balcony));
  assert.deepEqual(pedreira.map(r=>r.length),[2,2,2,2]);
  assert.ok(pedreira[0].some(w=>w.pane==='door'));
  assert.deepEqual(pedreira.flatMap(r=>r.filter(w=>w.balcony).map(w=>w.rail)),[[-2.37,2.37]]);
  assert.ok(pedreira[3].every(w=>w.y0<.1));
  assert.equal(face(1618333790)[0][0].rise,.5);
});

test('Couraça 30 has a four-one-four frontage above three entrances on the grade',()=>{
  const rows=face(2146843904);
  assert.deepEqual(rows.map(row=>row.length),[9,9,9]);
  assert.deepEqual(rows[0].flatMap((w,i)=>w.pane==='door'?[i]:[]),[2,4,8]);
  assert.ok(rows[0][2].y0>rows[0][4].y0 && rows[0][4].y0>rows[0][8].y0);
  assert.equal(rows[0][4].rise,rows[0][4].half);
  for (const w of rows[0].filter(w=>w.pane==='door')) assert.ok(w.y0>0 && w.y1-w.y0>2.3);
  for(const row of rows.slice(1)) {
    assert.ok(row.every(w=>w.pane==='casement' && !w.balcony && !w.rail));
    assert.deepEqual(row.map(w=>w.grid?.[0]),[4,4,4,4,6,4,4,4,4]);
  }
});

test('The street level of 506 is independent of the lower garden ledge',()=>{
  const h=house(2146843904),front=openings(new MeshKit(),h,2026)[0];
  assert.ok(Math.abs(h.lidar!.eaves-95.7)<.02);
  assert.ok(h.floor+front.levels[2]>h.lidar!.eaves);
  assert.equal(h.lidar!.compound!.caps?.filter(c=>c.plane[2]>101.8).length,2);
});

test('3856 has six transverse garden vaults above the level path',()=>{
  const h=house(292349054), roof=h.lidar!.compound!;
  assert.equal(h.floor,77.52);
  const next=all.find(n=>n.seed===1013288165)!;
  assert.ok(Math.max(...h.outline!.map(p=>p[0]))+3 < Math.min(...next.outline!.map(p=>p[0])));
  for (const z of [291.25,295.1]) {
    for (let i=0;i<=12;i++) {
      const y=roofHeight(roof.slopes,h.outline![0],[76.76+i*2,z],roof.groups);
      assert.ok(Math.abs(y-(i%2 ? 80.96 : 80.04))<.001);
    }
  }
});

test('3856 meets the garden bank at one threshold without a long stair',()=>{
  const h=house(292349054);
  const doors=doorways(new MeshKit(),h,2026);
  assert.equal(doors.length,1);
  const {x,z,y,steps}=doors[0];
  assert.ok(steps && steps.out<.5);
  const patch={houses:[h],monuments:[],walls:[]};
  const now=new Solids({...patch,year:2026});
  assert.ok(Math.abs(y-now.raisedFloor(x,z,74.67)!-.16)<.01);
  assert.ok(now.raisedFloor(89,290,76.8)!>77.55);
  assert.equal(now.raisedFloor(89,290,78),78);
  assert.equal(now.raisedFloor(105,295,75),75);
  assert.equal(new Solids({...patch,year:1934}).raisedFloor(x,z,74.67),74.67);
});

test('3856 does not replace a different mapped footprint',()=>{
  const changed=structuredClone(original.find(n=>n.seed===292349054)!);
  changed.outline![0]=[76,295];
  const before=structuredClone(changed);
  withVolumes({year:2026,houses:[changed]},ground,true,new Map());
  assert.deepEqual(changed,before);
});

test('The downhill floor reference preserves absolute pavement elevations and only applies to the present plots',()=>{
  for (const h of houses) {
    const before=original.find(v=>v.seed===h.seed)!;
    const pavement=(v:House)=>v.land?.flat().map(x=>(v.floor+x).toFixed(3));
    assert.deepEqual(pavement(h),pavement(before));
    if (!before.land) assert.equal(h.floor,before.floor);
    assert.ok(h.lidar!.eaves-h.floor>=2.48*h.floors-.001);
  }
  assert.equal(house(292349054).floors,1);
  assert.equal(house(941493567).floors,2);
  const copy=structuredClone(original);
  withVolumes({year:1934,houses:copy},ground,true,new Map());
  assert.deepEqual(copy,original);
});
