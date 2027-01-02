import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { House, Town } from '../lib/town/city.ts';
import { clearanceOf, Solids } from '../lib/town/solids.ts';
import { toLngLat } from '../lib/town/coordinates.ts';
import { plan } from '../lib/town/surveyKit.ts';
import { apron597Plan, pair597, row597, villa597Plan } from '../lib/town/bairro597Plan.ts';
import { Ray, Vector3 } from 'three';
import { bairro597House } from '../lib/town/bairro597.ts';
import { buildHouse, doorways, openings, surveyedPlot } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { drawnGround, groundOf } from '../scripts/town/ground.mjs';

const ground=drawnGround(await groundOf('public/today/dem/14',2600));
const town:House[]=JSON.parse(gunzipSync(readFileSync(process.env.TOWN ?? 'public/today/town.json.gz')).toString()).houses;
const house=(seed:number)=>town.find(h=>h.seed===seed)!;
const garages=[[1318279479,0,5],[867577886,2,2],[700645564,0,1],[1568003289,0,4]];
const terraces=[1091088146,73697266,1022876116];
const villa=1405325337;
const all=[villa,...garages.map(g=>g[0]),...terraces].map(house);

test('Bairro Dom Manuel Bastos Pina keeps the wall and the survey year',()=>{
  for(const h of all) {
    const r=h.outline!;
    const rotated={...h,outline:r.slice(1).concat([r[0]])};
    assert.equal(bairro597House(rotated),rotated);
    const moved={...h,floor:h.floor+.19};
    assert.ok(bairro597House(moved).lidar?.compound);
    assert.deepEqual(surveyedPlot(h,2026).lidar,bairro597House(h).lidar);
    assert.notDeepEqual(surveyedPlot(h,1960).lidar,bairro597House(h).lidar);
  }
});

test('Only garage doors face the square and every threshold meets the approach',()=>{
  const nav=new Solids({year:2026,houses:all,monuments:[],walls:[]});
  for(const [seed,edge,n] of garages) {
    const h=house(seed);
    const walls=openings(new MeshKit(),h,2026,ground);
    const bays=walls.flatMap(s=>s.floors.flat());
    assert.equal(bays.length,n);
    assert.ok(bays.every(o=>o.pane==='door' && o.half>1));
    assert.equal(walls.find(s=>s.k===edge)?.floors[0].length,n);
    const doors=doorways(new MeshKit(),h,2026,ground);
    assert.equal(doors.length,n);
    for(const d of doors) assert.ok(Math.abs(d.y-nav.raisedFloor(d.x,d.z,ground(d.x,d.z))!)<.15,String(seed));
    if(seed===1568003289 || seed===700645564) {
      const p=plan(h.outline!,edge);
      for(const o of bays) for(const offset of [-o.half,o.half]) {
        const z=ground(...p.at(p.l/2+o.u+offset,-.5));
        const delta=surveyedPlot(h,2026).floor+o.y0-z;
        assert.ok(delta>=0 && delta<.21,String(delta));
      }
    }
  }
});

test('The two halves of the drive carry walkers across the joint and all seven doors clear the pavement',()=>{
  const houses=[house(row597),house(pair597)], local={houses,monuments:[],walls:[]};
  const nav=new Solids({...local,year:2026}),old=new Solids({...local,year:1960});
  const [a,b]=houses.map(h=>apron597Plan(h,2026)!);
  const [p,q]=a.ring.slice(a.shared,a.shared+2);
  for(let i=1;i<1000;i++) {
    const x=p[0]+(q[0]-p[0])*i/1000,z=p[1]+(q[1]-p[1])*i/1000;
    const y=a.slope(x,z);
    assert.ok(Math.abs(y-b.slope(x,z))<1e-6);
    assert.ok(Math.abs(y-nav.raisedFloor(x,z,ground(x,z))!)<1e-6);
    assert.equal(old.raisedFloor(x,z,ground(x,z)),ground(x,z));
  }
  for(const [j,h] of houses.entries()) {
    const k=j===0 ? 0 : 2, frame=plan(h.outline!,k);
    const doors=openings(new MeshKit(),h,2026,ground).find(w=>w.k===k)!.floors[0];
    const kit=new MeshKit(); buildHouse(kit,h,2026,0,ground);
    const mesh=kit.finish().get('asphalt')!.getAttribute('position');
    const ray=new Ray(new Vector3(),new Vector3(0,-1,0)),hit=new Vector3();
    const vertex=(i:number)=>new Vector3(mesh.getX(i),mesh.getY(i),mesh.getZ(i));
    for(const o of doors) for(let j=0;j<=32;j++) {
      const u=frame.l/2+o.u+o.half*(j/16-1), sill=surveyedPlot(h,2026).floor+o.y0;
      for(const d of [.001,.5]) {
        const [x,z]=frame.at(u,-d), y=nav.raisedFloor(x,z,ground(x,z))!;
        assert.ok(y>=ground(x,z) && sill>=y && sill-y<.12,[h.seed,u,d,y,sill].join(' '));
        if(d!==.5) continue;
        ray.origin.set(x,119,z);
        let surface=-Infinity;
        for(let i=0;i<mesh.count;i+=3)
          if(ray.intersectTriangle(vertex(i),vertex(i+1),vertex(i+2),true,hit)) surface=Math.max(surface,hit.y);
        assert.ok(Math.abs(surface-y)<.001,[h.seed,u,y,surface].join(' '));
      }
    }
  }
});

test('1465 has a recessed wall over a low terrace in the mesh and in navigation',()=>{
  const h=house(villa), s=surveyedPlot(h,2026), p=plan(h.outline!);
  const footprint=villa597Plan(h,2026)!;
  assert.deepEqual(s.outline,footprint.outline);
  assert.equal(villa597Plan(h,1960),undefined);
  assert.equal(villa597Plan({...h,lidar:{eaves:100,ridge:104}},2026),undefined);
  for(const i of [0,1,2,3,6,7]) assert.deepEqual(h.outline![i],s.outline![i]);
  const local:Town={houses:[h],monuments:[],walls:[],streets:[],year:2026};
  const solids=new Solids(local);
  for(const u of [7.6,11,14.4]) {
    const at=(d:number)=>toLngLat(...p.at(u,d));
    assert.equal(solids.met(...p.at(u,14.2),96),h);
    assert.equal(solids.met(...p.at(u,14.32),96),undefined);
    assert.equal(solids.met(...p.at(u,15.14),94),h);
    assert.equal(solids.met(...p.at(u,15.26),94),undefined);
    assert.equal(clearanceOf([local],at(15.14)),-1);
    assert.ok(clearanceOf([local],at(15.26))>0);
    assert.ok(solids.blocked(at(15.1),94,()=>null));
    assert.ok(!solids.blocked(at(15.96),94,()=>null));
  }
  const kit=new MeshKit(); buildHouse(kit,h,2026,0,ground);
  const depth=(x:number,z:number)=>(x-h.outline![0][0])*p.n[0]+(z-h.outline![0][1])*p.n[1];
  let base=-Infinity,wall=-Infinity;
  for(const [key,g] of kit.finish()) {
    if(key!=='limeOld') continue;
    const a=g.getAttribute('position');
    for(let i=0;i<a.count;i++) {
      const d=depth(a.getX(i),a.getZ(i));
      if(a.getY(i)<94.7) base=Math.max(base,d);
      if(a.getY(i)>96) wall=Math.max(wall,d);
    }
  }
  assert.ok(Math.abs(base-15.2)<.01,String(base));
  assert.ok(Math.abs(wall-14.26)<.01,String(wall));
});

test('The downhill house retains its absolute foundation, both hips and both levels',()=>{
  const h=house(villa), s=surveyedPlot(h,2026);
  assert.equal(s.foot,h.foot);
  assert.equal(s.floors,2);
  assert.equal(s.lidar?.compound?.groups.length,2);
  assert.equal(s.lidar?.compound?.caps?.length,3);
  const levels=(v:House)=>v.land!.flat().map(x=>Math.round((v.floor+x)*100));
  assert.deepEqual(levels(s),levels(h));
  const walls=openings(new MeshKit(),h,2026,ground);
  assert.deepEqual(walls.find(w=>w.k===4)?.floors.map(row=>row.length),[2,2]);
  const entry=walls.find(w=>w.k===6)!.floors[0].find(o=>o.pane==='door')!;
  const side=plan(s.outline!,6), sill=s.floor+entry.y0;
  assert.ok(Math.abs(sill-94.74)<.001);
  for(let i=0;i<=12;i++) {
    const u=side.l/2+entry.u+entry.half*(i/6-1);
    for(const depth of [0,.16]) assert.ok(sill>ground(...side.at(u,depth)));
    const rise=94.55-ground(...side.at(u,-.51));
    assert.ok(rise>0 && rise<.23);
  }
});

test('Each terrace retains its two measured pitches and one flue',()=>{
  for(const seed of terraces) {
    const h=house(seed),roof=surveyedPlot(h,2026).lidar?.compound;
    assert.deepEqual(roof?.slopes,h.lidar?.planes);
    assert.equal(roof?.caps?.filter(c=>c.chimney).length,1);
    assert.deepEqual(openings(new MeshKit(),h,2026,ground).find(w=>w.k===0)?.floors.map(row=>row.length),[3,2]);
  }
});

test('All three detail levels keep the roof over each of the eight houses',()=>{
  for(const h of all) for(const detail of [0,1,2] as const) {
    const kit=new MeshKit();
    buildHouse(kit,h,2026,detail,ground);
    let high=-Infinity;
    for(const g of kit.finish().values()) {
      const p=g.getAttribute('position');
      for(let i=0;i<p.count;i++) {
        assert.ok(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)));
        high=Math.max(high,p.getY(i));
      }
    }
    const ridge=bairro597House(h).lidar!.ridge;
    assert.ok(high>ridge-.35 && high<ridge+1.6,[h.seed,detail,high].join(' '));
  }
});
