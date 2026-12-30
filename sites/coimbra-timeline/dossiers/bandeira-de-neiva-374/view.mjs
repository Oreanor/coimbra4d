// SRC=root node view.mjs out.png year eyeX eyeZ eyeH aimX aimZ aimH fov [W H]   One house set, seen in perspective.
import { readFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib'; import sharp from 'sharp'; import { pathToFileURL } from 'node:url';
const R=pathToFileURL(process.env.SRC+'/').href, imp=p=>import(R+p);
const { MeshKit }=await imp('lib/town/build.ts'), { buildHouse }=await imp('lib/town/houses.ts'), { PALETTE }=await imp('lib/town/palette.ts'), { groundOf }=await imp('scripts/town/ground.mjs'), { camera, rgb }=await imp('scripts/town/raster.mjs');
const [out,year,...n]=process.argv.slice(2),[ex,ez,eh,ax,az,ah,fov=60,W=800,H=1000]=n.map(Number);
const dir=process.env.TOWNDIR??'public', y=+year;
const houses=JSON.parse(gunzipSync(readFileSync(`${dir}/${y===2026?'today':'y'+y}/town.json.gz`))).houses, ground=await groundOf(process.env.DEM??'public/today/dem/14',1450);
if(process.env.ROW&&y===2026){const r=JSON.parse(readFileSync(process.env.ROW)),h=houses.find(h=>h.seed===r.seed);delete h.lidar;h.front={...r.facade,profile:r.profile};}
const near=houses.filter(h=>Math.hypot(h.at[0]-ax,h.at[1]-az)<45), c=camera({eye:[ex,ground(ex,ez)+eh,ez],aim:[ax,ground(ex,ez)+ah,az],fov,width:W,height:H,haze:1e6});
const land=[];for(let x=Math.floor(ax)-50;x<ax+50;x++)for(let z=Math.floor(az)-50;z<az+50;z++){const p=(a,b)=>[a,ground(a,b)-.03,b];land.push(...p(x,z),...p(x,z+1),...p(x+1,z+1),...p(x,z),...p(x+1,z+1),...p(x+1,z));}
c.see(land,[150,145,135]);
for(const h of near){const kit=new MeshKit();buildHouse(kit,h,y,0,ground);for(const [key,g] of kit.finish()){const p=g.getAttribute('position'),ix=g.getIndex(),m=ix?ix.count:p.count,l=new Float32Array(m*3);for(let i=0;i<m;i++){const k=ix?ix.getX(i):i;l.set([p.getX(k),p.getY(k),p.getZ(k)],i*3);}const paint=String(key).split('|')[0];c.see(l,rgb(PALETTE[paint]??PALETTE[key]??'#c8c0b0'));}}
await sharp(Buffer.from(c.pixels.buffer),{raw:{width:W,height:H,channels:3}}).png().toFile(out);console.log(out,near.length);

if(process.env.LIDAR&&y===2026){const {Raycaster,Vector3,Mesh,MeshBasicMaterial}=await import('three'),bin=readFileSync('node_modules/.cache/coimbra-lidar/roof.bin'),h=houses.find(h=>h.seed===189511165),kit=new MeshKit();buildHouse(kit,h,2026,1,ground);const ms=[...kit.finish().values()].map(g=>new Mesh(g,new MeshBasicMaterial({side:2}))),e=[];
for(let x=-271.5;x<-257;x++)for(let z=163.5;z<182;z++){const q=bin.readUInt16LE(2*((Math.floor(z)+3000)*5200+Math.floor(x)+2200))*.01,t=q&&new Raycaster(new Vector3(x,200,z),new Vector3(0,-1,0)).intersectObjects(ms,false)[0];if(t)e.push([Math.abs(t.point.y-q),x,z,+(t.point.y-q).toFixed(1)]);}
const G={};for(const v of e)(G[Math.floor(v[1]/3)*3]??=[]).push(v[3]);console.log(JSON.stringify(Object.fromEntries(Object.entries(G).map(([k,v])=>[k,[v.length,v.sort((a,b)=>a-b)[v.length>>1]]]))));
e.sort((a,b)=>a[0]-b[0]);console.log('LiDAR n',e.length,'med',e[e.length>>1][0].toFixed(2),'p90',e[Math.floor(e.length*.9)][0].toFixed(2),JSON.stringify(e.slice(-12).map(v=>v.slice(1))));}
