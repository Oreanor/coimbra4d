// Street checks from the 2026 MeshKit geometry. Public road coordinates only.
// Keep the field of view and grade fixed across all plots in a view.
import { readFileSync, writeFileSync } from 'node:fs';
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';
import { MeshKit } from '../../../../../src/world3d/landmarks/meshKit.ts';
import { buildHouse } from '../../../../../lib/town/houses.ts';
import { PALETTE } from '../../../../../lib/town/palette.ts';
import { fromLngLat, toLngLat } from '../../../../../scripts/town/ground.mjs';

const here = path => new URL(path, import.meta.url);
const W=720, H=450, rad=Math.PI/180;
const viewLines = readFileSync(here('views.tsv'),'utf8').trim().split(/\r?\n/).slice(1);
const terrain = readFileSync('node_modules/.cache/coimbra-lidar/ground.bin');
function grade(x,z) {
  const values=[];
  for (let r=0; r<=6; r++) {
    for (let j=-r;j<=r;j++) for (let i=-r;i<=r;i++) {
      if (Math.max(Math.abs(j),Math.abs(i))!==r) continue;
      const h=terrain.readUInt16LE(2*((Math.floor(z)+j+3000)*5200+Math.floor(x)+i+2200));
      if (h) values.push(h/100);
    }
    if (values.length>=3) return values.sort((a,b)=>a-b)[Math.floor(values.length/2)];
  }
  throw Error('Missing ground at '+[x,z]);
}

// An isolated facade may need a camera beyond the opposite street wall.
// In that case use the pavement at the facade, not the terrain on the next plot.
export function render(houses, x,z,heading,pitch,fov=90,ground=grade(x,z)) {
  const focal=W/(2*Math.tan(fov*rad/2));
  const eye=ground+2.6;
  const s=Math.sin(heading*rad), c=Math.cos(heading*rad);
  const a=Math.sin(pitch*rad), b=Math.cos(pitch*rad);
  const rgb=Buffer.alloc(W*H*3), depths=new Float32Array(W*H);
  for (let k=0;k<depths.length;k++) {
    const row=Math.floor(k/W), h=(H/2-row)/focal;
    const colour=h*b+a<0 ? [202,198,187] : [220,237,245];
    for(let i=0;i<3;i++) rgb[k*3+i]=colour[i];
    if(h*b+a<0) depths[k]=-(h*b+a)/2.6;
  }
  for(const house of houses) {
    const kit=new MeshKit();
    buildHouse(kit,house,2026,0);
    for(const [material,v] of kit.parts) {
      const col=parseInt(PALETTE[material].slice(1),16);
      const project=i=>{
        const X=v[i]-x,Z=v[i+2]-z,Y=v[i+1]-eye,F=X*s-Z*c;
        const depth=F*b+Y*a;
        return [W/2+(X*c+Z*s)*focal/depth,H/2-(Y*b-F*a)*focal/depth,1/depth];
      };
      for(let i=0;i<v.length;i+=18) {
        const facing=(x-v[i])*v[i+3]+(eye-v[i+1])*v[i+4]+(z-v[i+2])*v[i+5];
        if (facing<0) continue;
        const [u,t,d]=project(i), [m,n,e]=project(i+6), [p,q,f]=project(i+12);
        const area=(m-u)*(q-t)-(n-t)*(p-u);
        if(Math.min(d,e,f)<=0 || Math.abs(area)<1e-8) continue;
        const light=.76+.33*Math.max(0,.65*v[i+4]+v[i+5]*.26-v[i+3]*.68);
        const x1=Math.max(0,Math.floor(Math.min(u,m,p))), x2=Math.min(W-1,Math.ceil(Math.max(u,m,p)));
        const y1=Math.max(0,Math.floor(Math.min(t,n,q))), y2=Math.min(H-1,Math.ceil(Math.max(t,n,q)));
        for(let l=y1;l<=y2;l++) for(let k=x1;k<=x2;k++) {
          const g=((k-u)*(q-t)-(l-t)*(p-u))/area, j=((m-u)*(l-t)-(n-t)*(k-u))/area;
          if(g<0 || j<0 || g+j>1) continue;
          const depth=d+g*(e-d)+j*(f-d), idx=l*W+k;
          if (depths[idx]>=depth) continue;
          depths[idx]=depth;
          for(let ch=0;ch<3;ch++) rgb[idx*3+ch]=Math.min(255,Math.round(light*((col>>(8*(2-ch)))&255)));
        }
      }
    }
  }
  return rgb;
}

export async function publish(results, houses) {
  const plots=new Map(results.map(o=>[o.no,o]));
  const updates=readFileSync(here('changes.tsv'),'utf8').trimEnd().split(/\r?\n/).slice(1);
  if (updates.length!==viewLines.length) throw Error('Each camera needs a review');
  const views=[], images=[];
  for (const [i,line] of viewLines.entries()) {
    const [camera,heading,pitch,month,street,ids,result,next,comparison]=line.split('\t');
    const [x,z]=fromLngLat(camera.split(',').map(Number).reverse());
    const nos=ids.split(' ').map(Number);
    const models=nos.map(no=>houses.get(plots.get(no).seed));
    if(!next || !comparison || models.some(h=>!h)) throw Error('Invalid street view '+line);
    const renderData=render(models,x,z,+heading,+pitch);
    images.push({input:renderData,raw:{width:W,height:H,channels:3},left:(i%4)*W,top:Math.floor(i/4)*H});
    const [number,update]=updates[i].split('\t');
    if (+number!==i+1 || !update) throw Error('Missing notes for view '+(i+1));
    views.push({camera,heading:+heading,pitch:+pitch,street,month,nos,result,next,comparison,update});
  }
  const rows=Math.ceil(images.length/4);
  await sharp({create:{width:W*4,height:H*rows,channels:3,background:'#fff'}})
    .composite(images).webp({quality:89}).toFile(fileURLToPath(here('model.webp')));
  for(const year of [2023,2025]) {
    const tiles=[];
    for(const j of [1,2]) {
      const image=await sharp('sites/coimbra-timeline/library/today26-dgt-ortos/'+year+'-2'+j+'.img')
        .extract({left:680,top:j===1?1790:0,width:680,height:j===1?60:540}).png().toBuffer();
      tiles.push({input:image,left:0,top:j===1?0:60});
    }
    const cut=await sharp({create:{width:680,height:600,channels:3,background:'#fff'}})
      .composite(tiles).webp({lossless:true}).toBuffer();
    writeFileSync(here(year+'.webp'),cut);
  }
  for (const o of results) {
    const [lng,lat]=toLngLat([o.x,o.z+60]);
    o.at=lng.toFixed(7)+','+lat.toFixed(7);
  }
  const [fields,...rowsSeen]=readFileSync(here('revisit.tsv'),'utf8').trimEnd().split(/\r?\n/).map(line=>line.split('\t'));
  for(const values of rowsSeen) {
    const r=Object.fromEntries(fields.map((key,i)=>[key,values[i]]));
    const view=views[+r.view-1];
    if (!r.pano || !r.next || !r.plots.split(' ').every(n=>view.nos.includes(+n))) throw Error('Invalid revisit '+r.view);
    (view.revisits ??= []).push(r);
  }
  writeFileSync(here('map-data.js'),'const survey = '+JSON.stringify({results,views})+';\n');
}
