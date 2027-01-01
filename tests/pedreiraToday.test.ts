import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../lib/town/build.ts';
import type { House, Monument } from '../lib/town/city.ts';
import { toLngLat } from '../lib/town/coordinates.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { Solids } from '../lib/town/solids.ts';

const models: Monument[]=JSON.parse(readFileSync('data/monuments.json','utf8'));
const model={...models.find(m=>m.id==='pedreira')!,at:[0,0] as const,turn:180,floor:81.55};
const houses: House[]=JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const beco=houses.find(h=>h.seed===1731631814)!;

test('Pedreira 2026 occupies its east wing and the two shoulders of the recessed entrance',()=>{
  const occupied=(year:number)=>{
    const scene=new Solids({year,houses:[],walls:[],monuments:[model]});
    return (x:number,z:number)=>scene.blocked(toLngLat(x,z),83.2,()=>81.55);
  };
  const now=occupied(2026), before=occupied(1934);
  for (const [x,z] of [[-25,-28],[1,-28],[32,-12],[10,5]]) {
    assert.ok(now(x,z),String([x,z]));
    assert.ok(!before(x,z));
  }
  for(const [x,z] of [[-16.5,-29],[-16.5,-26.7],[-16.5,-21],[2.4,-12],[2.4,-8],[25,-25],[17,5]]) {
    assert.ok(!now(x,z),String([x,z]));
  }
});

test('Beco keeps the three street dormers and windows on the open return only',()=>{
  const edges=openings(new MeshKit(),beco,2026);
  assert.equal(edges.find(s=>s.k===3)?.floors.flat().length??0,0);
  // The far end of it meets 3786, 84.5 m high by the laser: three of the seven windows looked into that wall (ticket 1088).
  assert.equal(edges.find(s=>s.k===2)?.floors.flat().length,4);
  assert.equal(beco.lidar?.compound?.caps?.filter(c=>c.dormer).length,3);
});

test('Pedreira and Beco build at all detail levels and leave the west terrace uncovered',()=>{
  for(const detail of [0,1,2] as const) for(const college of [true,false]){
    const kit=new MeshKit();
    if(college) MONUMENTS[model.kind](kit,model,()=>0,detail,2026);
    else buildHouse(kit,beco,2026,detail);
    const mesh=kit.finish();
    assert.ok(mesh.size);
    let peak=-Infinity, east=-Infinity;
    for(const geo of mesh.values()){
      const p=geo.getAttribute('position');
      assert.ok(p.array.every(Number.isFinite));
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),z=p.getZ(i),y=p.getY(i);
        if(college && x< -5 && z> -12 && z< -2) assert.ok(y<1.2);
        peak=Math.max(peak,y);
        east=Math.max(east,x);
      }
      geo.dispose();
    }
    if(college){
      assert.ok(east>34.9 && east<35.5);
      assert.ok(Math.abs(peak+model.floor-96.45)<.05);
    }
  }
});
