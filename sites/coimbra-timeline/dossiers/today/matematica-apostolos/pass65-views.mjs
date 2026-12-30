// node tmp/isp5/views.mjs views.json outPrefix : several street views of the 2026 town near the Couraca in one run
import {readFileSync} from 'node:fs';
import sharp from 'sharp';
import {MeshKit} from '../../../../../src/world3d/landmarks/meshKit.ts';
import {frameOf,groundFrom} from '../../../../../lib/town/build.ts';
import {buildHouse} from '../../../../../lib/town/houses.ts';
import {MONUMENTS} from '../../../../../lib/town/monuments/index.ts';
import {PALETTE} from '../../../../../lib/town/palette.ts';
import {markSides} from '../../../../../lib/town/streetSides.ts';
import {buildWay} from '../../../../../lib/town/ways.ts';
import {buildWall} from '../../../../../lib/town/walls.ts';
import {groundOf,drawnGround} from '../../../../../scripts/town/ground.mjs';
import {readCity,reliefOf,townOf} from '../../../../../scripts/town/bake.mjs';
import {camera,rgb} from '../../../../../scripts/town/raster.mjs';
const views=JSON.parse(readFileSync(process.argv[2],'utf8')),out=process.argv[3];
const raw=await groundOf(reliefOf('today'),1450),ground=drawnGround(raw),town=townOf(readCity(),2026,raw);markSides(town.streets,town);
const near=(p,r=150)=>Math.hypot(p[0]+45,p[1]+162)<r;
const all=town.houses.filter(h=>near(h.at));
if(process.argv[4])for(const h of all)if(near(h.at,95))console.log(h.seed,h.floors,h.floor,JSON.stringify(h.outline),h.front?'front':'-',h.lidar?'lidar':'-');
const W=900,H=900,lists=(kit,m)=>[...kit.finish()].map(([k,g])=>{if(m)g.applyMatrix4(m);const p=g.getAttribute('position'),l=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){l[i*3]=p.getX(i);l[i*3+1]=p.getY(i);l[i*3+2]=p.getZ(i)}if(!PALETTE[k])console.log('NO PALETTE',k);return[l,rgb(PALETTE[k]??'#ff00ff')]});
const parts=[],kit=new MeshKit();
for(const s of town.streets)if(s.line.some(p=>near(p,190)))buildWay(kit,s,ground,0,2026,town.streets);
for(const w of town.walls)if(w.line.some(p=>near(p)))buildWall(kit,w,ground,0,2026);
for(const h of all)buildHouse(kit,h,2026,0,ground);
parts.push(...lists(kit));
for(const m of town.monuments)if(near(m.at)&&MONUMENTS[m.kind]){const k=new MeshKit();try{MONUMENTS[m.kind](k,m,groundFrom(m.at,m.turn,m.floor,ground),0,2026)}catch(e){console.log(m.id,String(e));continue}parts.push(...lists(k,frameOf(m.at,m.turn,m.floor)))}
const land=[];for(let x=-190;x<100;x+=2)for(let z=-310;z<-20;z+=2){const p=(a,b)=>[a,ground(a,b)-.05,b];land.push(...p(x,z),...p(x,z+2),...p(x+2,z+2),...p(x,z),...p(x+2,z+2),...p(x+2,z))}
for(const [n,e,a,fov=75] of views){const E=[e[0],ground(e[0],e[1])+e[2],e[1]],A=[a[0],ground(a[0],a[1])+a[2],a[1]];const c=camera({eye:E,aim:A,fov,width:W,height:H});c.see(land,[158,164,118]);for(const[l,k]of parts)c.see(l,k);await sharp(Buffer.from(c.pixels.buffer),{raw:{width:W,height:H,channels:3}}).png().toFile(out+n+'.png')}
