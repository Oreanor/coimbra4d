import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {MeshKit} from '../../../../../src/world3d/landmarks/meshKit.ts';
import {buildHouse,openings} from '../../../../../lib/town/houses.ts';
import {Raycaster,Mesh,MeshBasicMaterial,DoubleSide,Vector3} from 'three';
import {viewGeometry} from '../../../review/roof-view.mjs';
import sharp from 'sharp';
import {fileURLToPath} from 'node:url';
const town=JSON.parse(gunzipSync(fs.readFileSync('public/today/town.json.gz'))).houses;
const by=id=>town.find(h=>h.seed===id);
const kitFor=houses=>{const k=new MeshKit();for(const h of houses)buildHouse(k,h,2026,0);return k;};
const sheets=async(name,frames,w=360)=>{
 const layers=[],gap=8,row=w+48;
 for(const [i,[text,homes,centre,n,level,span,tilt=.25]] of frames.entries()){
 const left=gap+i%3*(w+gap),top=Math.floor(i/3)*row;
 const title=`<svg width="${w}" height="40"><text x="4" y="27" font-family="Arial" font-size="16" fill="#1c3640">${text}</text></svg>`;
 layers.push({input:Buffer.from(title),left,top});
 const meshes=Array.from(kitFor(homes).finish(),([name,g])=>[name.startsWith('glass')?'glass':name,g]);
 const frame={centre,n:[n[0]-.48*n[1],n[1]+.48*n[0]],level,span,tilt};
 layers.push({input:await viewGeometry(meshes,frame,w),left,top:top+40});
 }
 await sharp({create:{width:w*3+gap*4,height:row*Math.ceil(frames.length/3),channels:3,background:'#f9faf7'}}).composite(layers).png().toFile(fileURLToPath(new URL(name,import.meta.url)));
};
// Sight lines to the western end of 13522746, modern scene only.
const hall=by(13522746),west=by(96633514),north=by(249141699);
const neighbours=town.filter(h=>h!==hall&&h.outline?.some(([x,z])=>x>-355&&x<-301&&z>-135&&z<-89));
const mat=new MeshBasicMaterial({side:DoubleSide});
const objects=neighbours.flatMap(h=>Array.from(kitFor([h]).finish(),([key,g])=>{
 const m=new Mesh(g,mat);m.name=String(h.seed);return m;
}));
const ray=new Raycaster();
const cast=(a,b)=>{
 const v=b.clone().sub(a);ray.far=v.length()-.01;ray.set(a,v.normalize());
 return ray.intersectObjects(objects,false)[0]?.object.name??'clear';
};
const [a,b]=hall.front.profile.parts[0].ring;
const first=new Vector3(a[0],0,a[1]),last=new Vector3(b[0],0,b[1]);
const along=last.clone().sub(first).normalize(),out=new Vector3(-along.z,0,along.x);
const rows=openings(new MeshKit(),hall,2026)[0];
const pt=(u,y)=>first.clone().lerp(last,.5).addScaledVector(along,u).setY(y);
const targets=rows.floors.flatMap((f,i)=>f.map(o=>{
 const centre=hall.floor+rows.levels[i]+(o.y0+o.y1)/2;
 let gap=Infinity,other;
 for(const u of [o.u-o.half-.08,o.u,o.u+o.half+.08])for(const y of [centre,centre-(o.y1-o.y0)/2+.02,centre+(o.y1-o.y0)/2-.02]){
  ray.far=5;ray.set(pt(u,y),out);
  const hit=ray.intersectObjects(objects,false)[0];
  if(hit&&hit.distance<gap){gap=hit.distance;other=hit.object.name}
 }
 console.log(i+1,o.u.toFixed(2),gap.toFixed(2),other);
 return pt(o.u,centre);
}));
// Street axis and camera height are approximate. Test only free space
// between the eye and the opening. The project is not a survey of routes.
for(const [street,p,q] of [
 ['Eduardo Coelho',[-354.12,-129],[-347.72,-115]],
 ['Rua Velha',[-338.2,-94.2],[-315,-90.41]]
]){
 const n=Math.ceil(Math.hypot(p[0]-q[0],p[1]-q[1])/.25);
 const clear=targets.map(()=>0);
 for(let i=0;i<=n;i++){
  const origin=new Vector3(p[0],21.5,p[1]).lerp(new Vector3(q[0],21.5,q[1]),i/n);
  targets.forEach((v,j)=>{if(origin.clone().sub(v).dot(out)>0&&cast(origin,v)==='clear')clear[j]++});
 }
 console.log(street,n+1,clear);
}
const own=Array.from(kitFor([hall]).finish(),([key,g])=>{const m=new Mesh(g,mat);m.name=key;return m;});
let min=Infinity,at;
for(let u=-4.25;u<-2.7;u+=.05)for(let y=18.9;y<22.5;y+=.05){
 const p=pt(u,y);ray.far=2;ray.set(p,out);
 const other=ray.intersectObjects(objects.filter(m=>m.name===String(west.seed)),false)[0];
 if(!other)continue;
 ray.set(p.clone().addScaledVector(out,1),out.clone().negate());
 const self=ray.intersectObjects(own,false)[0];
 if(self && other.distance+self.distance-1<min){min=other.distance+self.distance-1;at=[u,y,self.object.name,other.object.name,other.distance,1-self.distance];}
}
console.log('gap',min,at);
const pair=[west,hall],withNorth=[...pair,north,by(1576756121)];
await sheets('passage.png',[
 ['Север · 96633514 и 13522746',pair,[-323.2,-117.4],[.055,-1],26,14,.86],
 ['Юг · в глубине 249141699',withNorth,[-323.2,-117.4],[-.045,1],26,14,.86],
 ['Сверху · у западной стены',withNorth,[-323.2,-117.4],[0,1],26,15,Math.PI/2],
 ['13522746 · срез с севера',[hall],[-323,-117.2],[-1,-.54],24,12,.06],
 ['13522746 · срез с юга',[hall],[-323,-117.2],[-1,.54],24,12,.06],
 ['96633514 · встречная стена',[west],[-323.3,-116.5],[1,-.16],26,15,.05]
]);
