import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Vector3 } from 'three';
import type { Town, Wall } from '../lib/town/city.ts';
import { toLngLat } from '../lib/town/coordinates.ts';
import { Solids } from '../lib/town/solids.ts';
import { MeshKit, frameOf, groundFrom } from '../lib/town/build.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { closePoint, sides, TOWERS } from '../lib/town/monuments/cruzClosePlan.ts';
import { pathOf } from '../lib/town/walls.ts';

const scene = (dir:string):Town => JSON.parse(gunzipSync(readFileSync('public/'+dir+'/town.json.gz')).toString());
const source:Wall[] = JSON.parse(readFileSync('data/walls.json','utf8'));
const town=scene('y1500');

test('The two northern approaches stay open and match the dated gate records',()=>{
  for (const t of [scene('kingdom'),town,scene('y1570')]) {
    const solids=new Solids(t);
    const gates=t.walls.flatMap(w=>w.gates);
    const east=t.year<1542?'porta-nova':'porta-nova-gap';
    for (const id of ['porta-dos-cruzios',east]) {
      const expected=source.flatMap(w=>w.gates).find(g=>g.id===id)!;
      const gate=gates.find(g=>g.id===id)!;
      assert.deepEqual(gate,expected);
      assert.ok(gate && !gate.towers);
      assert.equal(!!gate.gatehouse,id==='porta-nova');
      const [x,z]=gate.at, wall=t.walls.find(w=>w.gates.includes(gate))!;
      assert.ok(pathOf(wall.line).nearest(gate.at).away<.01);
      const [u,v]=id===east?[-.151,1]:[.43,.9];
      for(let j=-4;j<=4;j+=.125)
        assert.ok(!solids.blocked(toLngLat(x+j*u,z+j*v),1.65,()=>0),t.year+' '+id+' '+j);
    }
    assert.equal(gates.some(g=>g.id==='porta-nova'),t.year<1542);
  }
  assert.ok(!town.walls.some(w=>w.kind==='town' && w.line.some(([x,z])=>x>-313&&x<-164&&z<-188&&z>-286)));
});

test('Santa Cruz has a clear west entrance, solid curtain and a court behind it',()=>{
  const solids=new Solids(town), ground=()=>19.6;
  const blocked=(x:number,z:number)=>solids.blocked(toLngLat(...closePoint(x,z)),22,ground);
  assert.equal(TOWERS.length,3);
  assert.deepEqual(sides.find(s=>s.nx===1)!.gates[0].slice(1),[2.7,3.1]);
  for (const [x,z,X,Z] of TOWERS) assert.ok(blocked((x+X)/2,(z+Z)/2));
  for (let z=-33; z>=-39; z-=.1) assert.ok(!blocked(-13.9,z),'west '+z);
  for (const [x,z] of [[-44,-55],[-23,-73],[-6,-55.1],[-6,-70.6],[-15.8,-36]]) assert.ok(blocked(x,z));
  assert.ok(!blocked(-28,-48));
});

test('Corpo de Deus landing meets both jambs without protruding through the nave',()=>{
  const m=town.monuments.find(m=>m.id==='corpo-de-deus-first')!;
  const apron=town.monuments.find(m=>m.id==='corpo-de-deus-court-first')!;
  const solids=new Solids(town);
  const chapel=frameOf(m.at,m.turn,m.floor!), inv=frameOf(apron.at,apron.turn,apron.floor!).invert();
  for(const x of [-4.45,0,4.45]) {
    const p=new Vector3(x,0,0).applyMatrix4(chapel).applyMatrix4(inv);
    assert.ok(Math.abs(p.y)<.001 && Math.abs(p.z+apron.size[1])<.001 && Math.abs(p.x)<apron.size[0]/2+.001);
  }
  for(const z of [.1,1,2,3,4]) {
    const p=new Vector3(0,0,z).applyMatrix4(chapel);
    assert.equal(solids.raisedFloor(p.x,p.z,34),m.floor!+.02);
  }
  for(const v of [m,apron,town.monuments.find(v=>v.kind==='santaCruzWalls')!,town.monuments.find(v=>v.id==='santa-cruz-first')!])
    for(const level of [0,1,2] as const) {
      const kit=new MeshKit();
      MONUMENTS[v.kind](kit,v,groundFrom(v.at,v.turn,v.floor!,()=>v.floor!-.7),level,town.year);
      const parts=kit.finish();
      assert.ok(parts.size>0);
      for(const mesh of parts.values()) {
        for(const attribute of ['position','normal']) {
          const values=mesh.getAttribute(attribute).array;
          assert.ok(values.every(Number.isFinite), v.id+' '+attribute);
        }
        mesh.dispose();
      }
    }
});
