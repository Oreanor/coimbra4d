// node --experimental-strip-types back.mjs [folder with towns]   first surface hit from outside is a back face => see-through in the viewer
import {readFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib';import {Raycaster,Vector3,Mesh,MeshBasicMaterial,DoubleSide} from 'three';
import {MeshKit} from '../../../../../lib/town/build.ts';import {buildHouse} from '../../../../../lib/town/houses.ts';
const h=JSON.parse(gunzipSync(readFileSync(`${process.argv[2] ?? 'public'}/today/town.json.gz`))).houses.find(h=>h.seed===1584936231);
for(const year of [2026,1873])for(const d of year===2026?[0,1,2]:[1]){const k=new MeshKit();buildHouse(k,year<1880?{...h,floors:3}:h,year,d);const M=new MeshBasicMaterial({side:DoubleSide});const all=[...k.finish()].map(([m,g])=>{const o=new Mesh(g,M);o.name=m;return o});
const spots=new Map();let n=0;const c=new Vector3(-163,76,-38);
for(let a=0;a<8;a++)for(const el of [.35,.8]){const dir=new Vector3(-Math.cos(a*Math.PI/4)*Math.cos(el),-Math.sin(el),-Math.sin(a*Math.PI/4)*Math.cos(el)),r=new Vector3(-dir.z,0,dir.x).normalize(),u=r.clone().cross(dir);
 for(let i=-24;i<24;i+=.8)for(let j=-14;j<10;j+=.8){const o=c.clone().addScaledVector(r,i).addScaledVector(u,j).addScaledVector(dir,-60);const H=new Raycaster(o,dir).intersectObjects(all,false),t=H[0];if(t&&t.point.y>69&&H.filter(x=>x.distance<t.distance+.02).every(x=>x.face.normal.dot(dir)>1e-3)){n++;const q=[t.object.name,...t.point.toArray().map(v=>Math.round(v/2)*2),'n',...t.face.normal.toArray().map(v=>v.toFixed(1))].join(' ');spots.set(q,(spots.get(q)??0)+1);}}}
console.log(year,'detail',d,'back faces',n,[...spots].sort((a,b)=>b[1]-a[1]).slice(0,9).map(([q,c])=>c+'x '+q).join(' | '));}
