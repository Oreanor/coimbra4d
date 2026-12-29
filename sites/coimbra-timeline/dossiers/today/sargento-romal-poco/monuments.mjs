import {sheets,kitFor} from '../corpo-luz/rise/check.mjs';
import {MeshKit,frameOf} from '../../../../../lib/town/build.ts';
import {openings} from '../../../../../lib/town/houses.ts';
import {casaMedieval,casaMedievalTip} from '../../../../../lib/town/monuments/casaMedieval.ts';
import {hospitalReal,hospitalRear} from '../../../../../lib/town/monuments/hospitalReal.ts';
import {Raycaster,Mesh,MeshBasicMaterial,DoubleSide,Vector3} from 'three';
import {gunzipSync} from 'node:zlib';
import fs from 'node:fs';
const town=JSON.parse(gunzipSync(fs.readFileSync('public/today/town.json.gz')));
const builders={casaMedieval,casaMedievalTip,hospitalReal,hospitalRear};
const scene=town.monuments.filter(o=>builders[o.kind]).map(o=>{
 const k=new MeshKit();builders[o.kind](k,o,()=>0,0,2026);
 const local=frameOf(o.at,o.turn,o.floor);
 return {id:o.id,faces:Array.from(k.finish(),([m,g])=>[m,g.applyMatrix4(local)])};
});
const before=JSON.parse(fs.readFileSync(new URL('sr-before.json',import.meta.url)));
const by=i=>town.houses.find(o=>o.seed===i);
const now=process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2])):before.map(o=>by(o.seed));
const material=new MeshBasicMaterial({side:DoubleSide});
const collision=scene.flatMap(({id,faces})=>faces.map(([,g])=>{const m=new Mesh(g,material);m.name=id;return m}));
const ray=new Raycaster();
const nos=[1425,6132,5631,3479,4837,6054,1303,4813,7146,8373,8413];
function test(houses){
 const hits=new Set();
 for(const h of houses){
 const obstacles=collision;
 const rings=h.front?.profile?.parts?.map(p=>p.ring)??[h.outline];
 const index=rings.flatMap(r=>r.map((a,j)=>[a,r[(j+1)%r.length]]));
 const walls=openings(new MeshKit(),h,2026);

 for(const [j,w] of walls.entries()){
  const [a,b]=index[j];
  const along=new Vector3(b[0]-a[0],0,b[1]-a[1]).normalize(),normal=new Vector3(-along.z,0,along.x);
  const mid=new Vector3((a[0]+b[0])/2,h.floor,(a[1]+b[1])/2);
  for(const [k,row] of w.floors.entries()) for(const o of row){
   for(const du of [0,o.half+.06,-o.half-.06])for(const dy of [o.y0+.08,(o.y0+o.y1)/2,o.y1-.03]){
    const p=mid.clone().addScaledVector(along,o.u+du);p.y+=w.levels[k]+dy;
    ray.far=o.balcony?.85:.19;ray.set(p.addScaledVector(normal,-.025),normal);
    const m=ray.intersectObjects(obstacles,false)[0];
    if(m)hits.add([h.seed,j,k+1,o.u.toFixed(1),m.object.name].join('/'));
   }
  }
 }

 }
 return hits;
}

console.log('old', [...test(before)],'new',[...test(now)]);
const o=JSON.parse(fs.readFileSync(new URL('missing.json',import.meta.url)));
for(const [n,[x,z]] of Object.entries(o)){
 ray.set(new Vector3(x,70,z),new Vector3(0,-1,0));ray.far=70;
 console.log(n,ray.intersectObjects(collision,false)[0]?.object.name);
}
const [a,b,c,d,e,f,g,h,i,j,k]=now;
const candidate=JSON.parse(fs.readFileSync(new URL('romal-study.json',import.meta.url)));
const mesh=([houses,set])=>[...kitFor(houses).finish(),...scene.filter(o=>o.id.startsWith(set)).flatMap(o=>o.faces)];
const east=[d,e,f,by(998603892)],romal=[h,i,by(547384466)];
const lane=[j,k,by(880324941),by(352840095),by(717162977),by(1582366897)];
await sheets('../../sargento-romal-poco/monuments.png',[
 ['6054 и Casa Medieval',[east,'casa-medieval'],[-334,132],[.72,.77],28,21,.22],
 ['Общая стена',[east,'casa-medieval'],[-334,131],[.91,-.33],29,16,.47],
 ['Два корпуса на клине',[east,'casa-medieval'],[-334,129],[.11,1],31,24,1.52],
 ['7146 · примыкание',[romal,'royal-hospital'],[-345,48],[.34,1],26,17,.29],
 ['Заднее крыло госпиталя',[romal,'royal-hospital'],[-350,43],[-.85,.76],30,32,.64],
 ['3748, 3826 и 4480',[romal,'royal-hospital'],[-351,39],[.1,1],31,41,1.48],
 ['Переулок · текущий вид',[lane,'none'],[-378,47],[.16,1],29,25,1.42],
 ['5336 и 7832 · проверка',[[...lane,...candidate],'none'],[-378,47],[.16,1],29,25,1.42],
 ['Проверка со стороны Romal',[[...lane,...candidate],'none'],[-375,46],[.92,-.27],28,21,.36]
],310,mesh);