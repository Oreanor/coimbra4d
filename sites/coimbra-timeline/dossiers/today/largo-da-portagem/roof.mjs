// From the repository root, with the local DGT elevation grid.
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {Mesh, MeshBasicMaterial, DoubleSide, Raycaster, Vector3} from 'three';
import {MeshKit} from '../../../../../src/world3d/landmarks/meshKit.ts';
import {frameOf} from '../../../../../lib/town/build.ts';
import {navarroHouse, tourismHouse} from '../../../../../lib/town/monuments/riverFront.ts';
import {inside} from '../../../../../scripts/town/outlines.mjs';

const {monuments}=JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')));
const laser=readFileSync('node_modules/.cache/coimbra-lidar/roof.bin');
for (const [id,builder] of [['navarro-yellow-house',navarroHouse],['portagem-tourism',tourismHouse]]) {
  const m=monuments.find(m=>m.id===id);
  for (const [year,d] of [[1934,0],[2026,0],[2026,1],[2026,2]]) {
    const kit=new MeshKit(),ray=new Raycaster(),delta=[];
    builder(kit,m,()=>0,d,year);
    const meshes=Array.from(kit.finish().values(),g=>new Mesh(
      g.applyMatrix4(frameOf(m.at,m.turn,m.floor)),new MeshBasicMaterial({side:DoubleSide})));
    for(let x=-298.5;x<-250;x++) for(let z=232.5;z<273;z++) {
      if (!inside(m.outline,x,z) || m.outline.some(([a,b],i)=>{
        const [u,v]=m.outline[(i+1)%m.outline.length];
        return Math.abs((u-a)*(z-b)-(v-b)*(x-a))/Math.hypot(u-a,v-b)<.8;
      })) continue;
      const y=laser.readUInt16LE(2*((Math.floor(z)+3000)*5200+Math.floor(x)+2200))*.01;
      ray.set(new Vector3(x,110,z),new Vector3(0,-1,0));
      const t=ray.intersectObjects(meshes)[0];
      if (y>0 && t) delta.push(Math.abs(y-t.point.y));
    }
    delta.sort((a,b)=>a-b);
    console.log(id,year,d,delta.length,delta[Math.floor(delta.length/2)].toFixed(2),delta[Math.floor(.9*(delta.length-1))].toFixed(2));
  }
}
