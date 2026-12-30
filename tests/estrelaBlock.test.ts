import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House, Monument } from '../lib/town/city.ts';
import { estrelaBlock } from '../lib/town/estrelaBlock.ts';
import { checkRoofMesh } from './roofMesh.ts';
import { estrelaPalace } from '../lib/town/monuments/estrela.ts';
import { collegeChurch } from '../lib/town/monuments/modernChurches.ts';
import { Mesh, MeshBasicMaterial, DoubleSide, Raycaster, Vector3 } from 'three';

const town:{houses:House[]}=JSON.parse(gunzipSync(
  readFileSync(new URL('../public/today/town.json.gz',import.meta.url))).toString());
const house=(seed:number)=>town.houses.find(h=>h.seed===seed)!;

test('Rua da Estrela 761 retains five roof lights, four stacks and the stepped rear roof',()=>{
  const h=house(723529224),next=estrelaBlock(h),roof=next.lidar!.compound!;
  assert.equal(roof.panels!.length,5);
  assert.equal(roof.caps!.filter(c=>c.chimney).length,4);
  assert.equal(roof.groups.length,5);
  assert.equal(next.floors,h.floors);
  checkRoofMesh(next,[0,1,2]);
  const stale={...h,floors:3};
  assert.equal(estrelaBlock(stale),stale);
});

const monuments:Monument[]=JSON.parse(readFileSync(new URL('../data/monuments.json',import.meta.url),'utf8'));
function profile(id:string,year:number) {
  const m=monuments.find(m=>m.id===id)!,kit=new MeshKit();
  (id==='estrela-palace'?estrelaPalace:collegeChurch)(kit,m,()=>0,0,year);
  const geos=Array.from(kit.finish(),([,g])=>new Mesh(g,new MeshBasicMaterial({side:DoubleSide})));
  return {count:geos.reduce((sum,o)=>sum+o.geometry.getAttribute('position').count/3,0),
    top(x:number,z:number){
      return new Raycaster(new Vector3(x,23,z),new Vector3(0,-1,0)).intersectObjects(geos)[0].point.y;
    }};
}

test('Palace 468 retains both tall stacks above the street wing only in the modern survey',()=>{
  const now=profile('estrela-palace',2026),prior=profile('estrela-palace',1950);
  assert.ok(now.count<=5500);
  for(const [x,z,y] of [[5.1,-22.55,12.27],[5.45,-4.36,10.6],[-4.45,-15.05,12.9]]) {
    assert.ok(Math.abs(now.top(x,z)-y)<.01);
    assert.ok(prior.top(x,z)<y-.3);
  }
});

test('College church 2116 has two separate flues on the chapel side',()=>{
  const now=profile('estrela-church',2026),prior=profile('estrela-church',1950);
  for(const z of [-7.33,-6.53]) {
    assert.ok(Math.abs(now.top(-5.32,z)-12.83)<.01);
    assert.ok(prior.top(-5.32,z)<12);
  }
  assert.ok(now.top(-5.32,-6.93)<12);
});

