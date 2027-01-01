// The bank 1743 from the points of the panoramas (ticket 1092). From the root of the project.
import {readFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib';import sharp from 'sharp';
import {MeshKit} from '../../../../../src/world3d/landmarks/meshKit.ts';import {buildHouse} from '../../../../../lib/town/houses.ts';import {PALETTE} from '../../../../../lib/town/palette.ts';
import {camera,rgb} from '../../../../../scripts/town/raster.mjs';import {groundOf,drawnGround} from '../../../../../scripts/town/ground.mjs';
const g=drawnGround(await groundOf('public/today/dem/14')),t=JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')));
const rec=JSON.parse(readFileSync('sites/coimbra-timeline/next/codex-centre/seen/praca-do-comercio.json')).find(r=>r.no===1743);
const near=t.houses.filter(h=>Math.hypot(h.at[0]+292,h.at[1]+16)<45),bank=near.find(h=>h.seed===340963724);bank.front={...rec.front,from:2026};bank.floor=20.72;bank.foot=20.3;
const made={};const built=d=>made[d]??=near.flatMap(h=>{const k=new MeshKit();buildHouse(k,h,2026,d,g);return[...k.finish()].map(([key,q])=>{const p=q.getAttribute('position'),l=new Float32Array(p.count*3);for(let i=0;i<p.count;i++)l.set([p.getX(i),p.getY(i),p.getZ(i)],i*3);return[l,rgb(PALETTE[key]??'#ff00ff')]})});
const land=[];for(let x=-340;x<-250;x+=2)for(let z=-60;z<30;z+=2){const q=(a,b)=>[x+a,g(x+a,z+b),z+b];land.push(...q(0,0),...q(0,2),...q(2,2),...q(0,0),...q(2,2),...q(2,0));}
const R=Math.PI/180,V=(x,z,y,head,pitch,fov,detail=0)=>({eye:[x,y,z],aim:[x+Math.sin(head*R)*Math.cos(pitch*R),y+Math.sin(pitch*R),z-Math.cos(head*R)*Math.cos(pitch*R)],fov,detail});
const views=[V(-286.5,-14.5,29.55,270,50,90),V(-286.1,-33,29.6,215,22,80),V(-286.5,5.8,29.6,325,22,80),V(-281.5,-7,38.4,305,2,75),{eye:[-318,66,-34],aim:[-299,42,-15],fov:50,detail:0},{eye:[-322,23,-14],aim:[-306,31,-14.5],fov:70,detail:0},V(-281,-16.4,36,270,0,95,1),V(-281,-16.4,36,270,0,95,2)];
const out=[];for(const v of views){const c=camera({...v,width:640,height:427,haze:1e6});c.see(land,[150,155,150]);for(const [l,col] of built(v.detail))c.see(l,col,true);out.push(await sharp(Buffer.from(c.pixels.buffer),{raw:{width:640,height:427,channels:3}}).png().toBuffer());}
await sharp({create:{width:1286,height:433*Math.ceil(views.length/2),channels:3,background:'#fff'}}).composite(out.map((input,i)=>({input,left:(i%2)*646,top:Math.floor(i/2)*433}))).jpeg({quality:86}).toFile(process.env.OUT??'sites/coimbra-timeline/dossiers/today/praca-do-comercio/bank-1092.jpg');
