// The whole Se Velha group in one frame (the church's). scene278.mjs year detail [before]  → JSON triangles; exported for the views.
import {readFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib';import {Vector3} from 'three';
import {YEARS} from '../../../../lib/town/years.ts';import {MeshKit,groundFrom} from '../../../../lib/town/build.ts';
import {drawnGround,groundOf} from '../../../../scripts/town/ground.mjs';
export async function group(year,detail,ids,index='../../../../lib/town/monuments/index.ts',base='se-velha'){
  const {MONUMENTS}=await import(index);
  const era=YEARS.find(y=>y.year===year).id,town=JSON.parse(gunzipSync(readFileSync(`public/${era}/town.json.gz`)));
  const ground=drawnGround(await groundOf(`public/${era}/dem/14`)),church=town.monuments.find(m=>m.id===base);
  // local → world: x along the front, z out of it (as frameOf)
  const {frameOf}=await import('../../../../lib/town/build.ts');
  const home=frameOf(church.at,church.turn,church.floor).clone().invert(),out=[];
  for(const m of town.monuments.filter(m=>ids?ids.includes(m.id):m.id.startsWith('se-velha')&&!m.id.endsWith('sacristy-x'))){
    const kit=new MeshKit();try{MONUMENTS[m.kind](kit,m,groundFrom(m.at,m.turn,m.floor,ground),detail,year)}catch(e){console.log(m.id,e.message);continue}
    const to=home.clone().multiply(frameOf(m.at,m.turn,m.floor)),p=new Vector3();
    for(const [mat,g] of kit.finish()){const q=g.getAttribute('position'),a=[];for(let i=0;i<q.count;i++){p.set(q.getX(i),q.getY(i),q.getZ(i)).applyMatrix4(to);a.push(p.x,p.y,p.z)}out.push({id:m.id,mat,a})}
  }
  return out;
}
