// The pillory on its square, in the baked copy: houses and monuments round it.
import sharp from 'sharp';import {readFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib';import {MeshKit} from '../../../../src/world3d/landmarks/meshKit.ts';import {buildHouse} from '../../../../lib/town/houses.ts';import {COURACA} from '../../../../lib/town/monuments/couraca.ts';import {PALETTE} from '../../../../lib/town/palette.ts';import {camera,rgb} from '../../../../scripts/town/raster.mjs';
const W=760,H=620,out=[];
const S=[['y1500',1500,[-311,25,40],[-309.6,24.6,10],52],['y1570',1570,[-318,26,36],[-309.6,25,20],52],['today',2026,[-311.5,24.5,56],[-312,25,74],56]];
const flat=(k,f)=>{const o=[];for(const[key,g]of k.finish()){const p=g.getAttribute('position'),l=new Float32Array(p.count*3);for(let i=0;i<p.count;i++)l.set(f(p.getX(i),p.getY(i),p.getZ(i)),i*3);o.push([l,rgb(PALETTE[key]??'#ff00ff')])}return o};
for(const[y,year,eye,aim,fov]of S){const t=JSON.parse(gunzipSync(readFileSync(`tmp/martas/town285/${y}/town.json.gz`))),m=t.monuments.find(m=>/^pillory/.test(m.id)),c=camera({eye,aim,fov,width:W,height:H,haze:1e6}),[X,Z]=m.at,F=m.floor;
const g=[-80,0,-80,-80,0,80,80,0,80,-80,0,-80,80,0,80,80,0,-80].map((v,i)=>v+[X,F,Z][i%3]);c.see(g,[170,165,150]);
for(const h of t.houses){if(Math.hypot(h.at[0]-X,h.at[1]-Z)>45)continue;const k=new MeshKit();buildHouse(k,h,year,0);for(const[l,q]of flat(k,(x,y,z)=>[x,y,z]))c.see(l,q)}
const a=m.turn*Math.PI/180,ox=Math.sin(a),oz=-Math.cos(a),k=new MeshKit();COURACA.pillory(k,m,()=>0,0,year);const L=flat(k,(x,y,z)=>[X+oz*x+ox*z,F+y,Z-ox*x+oz*z]);for(const[l,q]of L)c.see(l,q);
let s=[0,0,0],n=0;for(const[l]of L)for(let i=0;i<l.length;i+=3){s[0]+=l[i];s[2]+=l[i+2];n++}console.log(year,'centre',(s[0]/n).toFixed(1),(s[2]/n).toFixed(1));
out.push(await sharp(Buffer.from(c.pixels.buffer),{raw:{width:W,height:H,channels:3}}).composite([{input:Buffer.from(`<svg width="200" height="30"><text x="4" y="23" font-size="22" fill="red">${year}</text></svg>`),left:0,top:0}]).png().toBuffer())}
await sharp({create:{width:3*(W+4),height:H,channels:3,background:'#fff'}}).composite(out.map((input,i)=>({input,left:i*(W+4),top:0}))).jpeg({quality:86}).toFile('sites/coimbra-timeline/dossiers/pillory/place.jpg');
