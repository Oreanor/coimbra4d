import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Ray, Vector3 } from 'three';
import { MeshKit } from '../lib/town/build.ts';
import { facade } from '../src/world3d/landmarks/parts.ts';
import { AXIS, SPANS, SLANT, CROWN, HALF_DEEP, aqueduct, HONOUR_KINDS } from '../lib/town/aqueduct.ts';
import { sereiaGate } from '../lib/town/monuments/sereia.ts';
import { pathOf } from '../lib/town/walls.ts';
import type { Wall, Monument } from '../lib/town/city.ts';

const read = (name:string) => JSON.parse(readFileSync('data/'+name+'.json','utf8'));
const wall = (read('walls') as Wall[]).find(w=>w.id==='aqueduct')!;
const arch = (read('monuments') as Monument[]).find(m=>m.id==='arch-of-honour')!;

function surface(kit: MeshKit, material?:string) {
  const triangles: [Vector3,Vector3,Vector3][] = [];
  for(const [name,g] of kit.finish()) {
    if(material && name!==material) continue;
    const pos=g.getAttribute('position'), point=(i:number)=>new Vector3().fromBufferAttribute(pos,i);
    for(let i=0;i<pos.count;i+=3) triangles.push([point(i),point(i+1),point(i+2)]);
  }
  const hit = new Vector3();
  return (origin: Vector3,direction: Vector3,distance:number,tolerance:number) => {
    const ray=new Ray(origin,direction);
    return triangles.some(([a,b,c])=>ray.intersectTriangle(a,b,c,true,hit) && Math.abs(hit.distanceTo(origin)-distance)<tolerance);
  };
}

test('the ordinary aqueduct rings meet both faces of all nineteen openings at the crown',()=>{
  const path=pathOf(AXIS);
  const top=wall.level;
  assert.ok(typeof top==='number');
  for(const detail of [0,1] as const) {
    const kit=new MeshKit();
    aqueduct(kit,wall,()=>84,detail,1777,0,Infinity);
    const ring=surface(kit,'stoneOld');
    for(const span of SPANS) for(const side of [-1,1]) {
      const p=path.spot((span.a+span.b)/2+.044);
      const n=new Vector3(p.nx*side,0,p.nz*side);
      const at=new Vector3(p.x,top-span.crown+.1,p.z).addScaledVector(n,2);
      assert.ok(ring(at,n.negate(),2-wall.thick/2,.003),span.a+' side '+side);
    }
  }
});

test('both projecting faces of the slant arch close onto the barrel vault',()=>{
  for(const detail of [0,1] as const) {
    const kit=new MeshKit();
    HONOUR_KINDS.honourArch(kit,arch,()=>-1,detail,1777);
    const closed=surface(kit,'carvedAncaPale'); // (the ring of the arch, in its stone of before the 1990s)
    for(const z of [HALF_DEEP-1.48,-HALF_DEEP-1.52]) for(let i=0;i<48;i++){
      const a=Math.PI*(i+.33)/48;
      const start=new Vector3(SLANT*(z+1.5),99.85-(arch.floor??0)+CROWN-4.25,z);
      assert.ok(closed(start,new Vector3(Math.cos(a),Math.sin(a),0),4.25,.06),z+' ray '+i);
    }
  }
});

test('the arch of honour is whitish with a brown vault on the photographs of 1900-1980s and bare pale sand today',()=>{
  for(const detail of [0,1,2] as const) for(const [year,has,not] of [[1934,['stoneSeNew','stoneBrown','wallDressed'],['dressed','dressedPale']],[1960,['stoneSeNew','stoneBrown','wallDressed'],['dressed','dressedPale']],[2026,['wall'],['stoneSeNew','stoneBrown','dressed','dressedPale']]] as const) {
    const kit=new MeshKit(); HONOUR_KINDS.honourArch(kit,arch,()=>-1,detail,year); const names=new Set([...kit.finish()].map(([n])=>n));
    for(const n of has) assert.ok(names.has(n),`${year} ${detail} ${n}`); for(const n of not) assert.ok(!names.has(n),`${year} ${detail} ${n}`);
  }
});

test('Sereia gate has solid shoulders and a clear central arch on both faces',()=>{
  const gate=(read('monuments') as Monument[]).find(m=>m.id==='sereia-gate')!;
  for(const detail of [0,1,2] as const) {
    const kit=new MeshKit();
    sereiaGate(kit,gate,()=>-2,detail,1777);
    const hit=surface(kit);
    for(const side of [-1,1]) {
      // the wall of the arches stands 4.76 to 5.48 m behind the front of the turrets
      const mid=-5.12, wall=(x:number,y:number)=>hit(new Vector3(x,y,mid+side*2),new Vector3(0,0,-side),1.64,.3);
      for(const x of [-1.74,-1.45,1.45,1.74]) assert.ok(wall(x,4.75),`${detail} ${side} ${x}`);
      for(const x of [-3.1,3.1]) assert.ok(wall(x,4.75),`${detail} ${side} ${x}`);
      for(const x of [-1.98,1.98]) assert.ok(wall(x,2.5),`${detail} ${side} ${x}`);
      assert.ok(!hit(new Vector3(.4,2.2,mid+side*2),new Vector3(0,0,-side),2,1.9),'the great arch is open');
      assert.ok(hit(new Vector3(.5,3.5,mid+side*.3),new Vector3(0,1,0),1.5,.12));
    }
  }
});

test('an arched surround continues from the wall plane to its front lip',()=>{
  const kit=new MeshKit(), f=facade(kit,0,0,0,1);
  kit.material='stone';
  f.surround({u:0,y0:0,half:1,spring:2,rise:1},.23,.1,12);
  const closed=surface(kit);
  for(const depth of [.002,.05,.099])for(let i=0;i<48;i++){
    const a=Math.PI*(i+.27)/48;
    assert.ok(closed(new Vector3(0,2,depth),new Vector3(Math.cos(a),Math.sin(a),0),1,.012));
  }
});

test('a flat surround is a plain rectangle with whole upper corners, with and without its jambs',()=>{
  const half=.5, sill=1, spring=2.4, w=.17, d=.08;
  for(const legs of [true,false]) {
    const kit=new MeshKit(), f=facade(kit,0,0,0,1);
    kit.material='stone';
    f.surround({u:0,y0:sill,half,spring,rise:0},w,d,2,legs);
    const hit=surface(kit), front=(u:number,y:number)=>hit(new Vector3(u,y,1),new Vector3(0,0,-1),1-d,.001);
    for(const s of [-1,1]) {
      // the slanted cut used to leave the lower outer half of each corner open
      for(const [a,b] of [[.05,.05],[.5,.5],[.95,.05],[.95,.95]])
        assert.ok(front(s*(half+a*w),spring+b*w),`corner ${s} ${a} ${b}, legs ${legs}`);
      assert.equal(!!front(s*(half+w/2),(sill+spring)/2),legs);
      // the end of the lintel is closed from the side
      assert.ok(hit(new Vector3(s*2,spring+w/2,d/2),new Vector3(-s,0,0),2-half-w,.001));
    }
    assert.ok(front(0,spring+w/2));
    assert.ok(!front(0,spring-.01));
    let triangles=0;
    for(const [,g] of kit.finish()) triangles+=g.getAttribute('position').count/3;
    assert.equal(triangles,legs?26:10);
  }
});
