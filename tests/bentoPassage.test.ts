import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Ray, Vector3 } from 'three';
import type { Town } from '../lib/town/city.ts';
import { MeshKit } from '../lib/town/build.ts';
import { aqueduct } from '../lib/town/aqueduct.ts';
import { courseOf, liftOf } from '../lib/town/paving.ts';
import { streetGrade } from '../lib/town/streetGrade.ts';
import { Solids } from '../lib/town/solids.ts';
import { toLngLat } from '../lib/town/coordinates.ts';
import { drawnGround, groundOf } from '../scripts/town/ground.mjs';
import { bentoGround } from '../scripts/town/bentoGround.mjs';

test('the cut at the foot of the terrace is confined to the historic approach',()=>{
  for (const year of [1500,1945,2026]) assert.equal(bentoGround(286,161,year,97),97);
  assert.equal(bentoGround(286,161,1777,92),92);
  assert.equal(bentoGround(267,146,1777,104),104);
  assert.equal(bentoGround(286,161,1777,97),93.5);
});

test('the last São Bento vault clears a walking eye over the lane on all terrain grids',async()=>{
  for(const year of [1570,1660,1777,1873,1934]){
    const dir='public/y'+year;
    const town:Town=JSON.parse(gunzipSync(readFileSync(dir+'/town.json.gz')).toString());
    const wall=town.walls.find(w=>w.id==='aqueduct-town')!;
    const lane=town.streets.find(s=>s.id.startsWith('rua-do-arco-da-traicao'))!;
    const path=courseOf(lane), centre=path.nearest([286.5,161.4]).s;
    const solids=new Solids({...town,walls:[wall],monuments:[],houses:[]});
    const terrain=await groundOf(dir+'/dem/14',540);
    for(const cells of [96,128,192]){
      const ground=drawnGround(terrain,cells), grade=streetGrade(lane,ground,lane.width/2);
      const kit=new MeshKit();
      aqueduct(kit,wall,ground,0,year,0,Infinity);
      const faces=[...kit.finish()].map(([,g])=>g.getAttribute('position'));
      const a=new Vector3(), b=new Vector3(), c=new Vector3(), hit=new Vector3();
      let count=0;
      for(let j=-32;j<=32;j++){
        const s=centre+j/10, {x,z}=path.spot(s);
        const y=Math.max(ground(x,z),grade(s,0))+liftOf(lane,0);
        const ray=new Ray(new Vector3(x,y,z),new Vector3(0,1,0));
        let height=Infinity;
        for(const pos of faces)for(let i=0;i<pos.count;i+=3) {
          if(ray.intersectTriangle(a.fromBufferAttribute(pos,i),b.fromBufferAttribute(pos,i+1),
              c.fromBufferAttribute(pos,i+2),true,hit)) height=Math.min(height,hit.y-y);
        }
        if(Number.isFinite(height)) count++;
        const where=[year,cells,x,z,height].join(' ');
        assert.ok(height>1.8,where);
        assert.ok(!solids.blocked(toLngLat(x,z),y+1.65,()=>ground(x,z)),where);
      }
      assert.ok(count>10,year+' grid '+cells+' did not meet the vault');
    }
  }
});
