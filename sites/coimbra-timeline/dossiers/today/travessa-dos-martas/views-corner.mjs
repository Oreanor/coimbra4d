// The corner of Rua da Feitoria dos Linhos and the yard wall beside it, from the panorama points (ticket 1065).
import {readFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib';import sharp from 'sharp';
import {MeshKit} from '../../../../../src/world3d/landmarks/meshKit.ts';import {buildHouse} from '../../../../../lib/town/houses.ts';import {PALETTE} from '../../../../../lib/town/palette.ts';import {buildWall} from '../../../../../lib/town/walls.ts';
import {camera,rgb} from '../../../../../scripts/town/raster.mjs';import {groundOf,drawnGround} from '../../../../../scripts/town/ground.mjs';
const t=JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz'))),g=drawnGround(await groundOf('public/today/dem/14')),parts=[];
const add=k=>{for(const [key,q] of k.finish()){const p=q.getAttribute('position'),l=new Float32Array(p.count*3);for(let i=0;i<p.count;i++)l.set([p.getX(i),p.getY(i),p.getZ(i)],i*3);if(!PALETTE[key])console.log('нет цвета',key);parts.push([l,rgb(PALETTE[key]??'#ff00ff')]);}};
for(const h of t.houses)if(Math.hypot(h.at[0]+770,h.at[1]-812)<45){const k=new MeshKit();buildHouse(k,h,2026,0,g);add(k);}
for(const w of JSON.parse(readFileSync('data/walls.json')).filter(w=>/^martas/.test(w.id))){const k=new MeshKit();buildWall(k,w,g,0,2026);add(k);}
const land=[];for(let x=-820;x<-730;x++)for(let z=770;z<850;z++){const q=(a,b)=>[x+a,g(x+a,z+b),z+b];land.push(...q(0,0),...q(0,1),...q(1,1),...q(0,0),...q(1,1),...q(1,0));}
const R=Math.PI/180,V=(x,z,head,pitch,fov)=>{const y=g(x,z)+2.15,a=head*R,p=pitch*R;return{eye:[x,y,z],aim:[x+Math.sin(a)*Math.cos(p),y+Math.sin(p),z-Math.cos(a)*Math.cos(p)],fov}};
const views=[V(-767,822.3,0,10,90),V(-767,822.3,290,5,75),V(-750.7,832.5,310,12,40),V(-750.7,832.5,290,8,80),V(-756,812,285,18,90),V(-758.5,802.5,265,15,90)];
const out=[];for(const v of views){const c=camera({...v,width:679,height:453,haze:1e6});c.see(land,[150,155,150]);for(const [l,col] of parts)c.see(l,col,true);out.push(await sharp(Buffer.from(c.pixels.buffer),{raw:{width:679,height:453,channels:3}}).png().toBuffer());}
await sharp({create:{width:1364,height:1371,channels:3,background:'#fff'}}).composite(out.map((input,i)=>({input,left:(i%2)*685,top:Math.floor(i/2)*459}))).jpeg({quality:86}).toFile(process.env.OUT??'sites/coimbra-timeline/dossiers/today/travessa-dos-martas/corner-1065.jpg');
