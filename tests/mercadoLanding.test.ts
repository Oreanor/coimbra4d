import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import type { House } from '../lib/town/city.ts';
import { MeshKit } from '../lib/town/build.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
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

test('Rua Padre António Vieira keeps two glazed portals, a platform and a descending guideway',()=>{
  const original=JSON.stringify(h);
  for(const detail of [0,1,2] as const) {
    const k=new MeshKit();
    buildHouse(k,h,2026,detail);
    const material=new MeshBasicMaterial({side:DoubleSide});
    const meshes=[...k.finish()].map(([key,g])=>{
      assert.ok(g.getAttribute('position').array.every(Number.isFinite));
      const m=new Mesh(g,material);
      m.name=key;
      return m;
    });
    const up=(u:number,t:number)=>new Raycaster(pt(u,t,100),new Vector3(0,-1,0)).intersectObjects(meshes,false)[0];
    assert.ok(Math.abs(up(3,3).point.y-91.17)<.05);
    for(const u of [-2,10]) assert.ok(Math.abs(up(u,4).point.y-87.6)<.08);
    assert.ok(up(4.5,8).point.y>up(5.2,9.3).point.y+1.5);
    for(const [u,t,x,z] of [[2.3,-1,2.3,1],[4.3,8.5,3.8,6]]) {
      const start=pt(u,t,89);
      const ray=new Raycaster(start,pt(x,z,89).sub(start).normalize());
      assert.equal(ray.intersectObjects(meshes,false)[0].object.name,'glass');
    }
    assert.equal(JSON.stringify(h),original);
  }
});
