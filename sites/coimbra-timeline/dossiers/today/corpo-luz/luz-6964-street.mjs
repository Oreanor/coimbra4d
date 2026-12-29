// Usage and source of the point table in luz-6964-street.md.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { MeshKit } from '../../../../../src/world3d/landmarks/meshKit.ts';
import { buildHouse } from '../../../../../lib/town/houses.ts';
import { inside } from '../../../../../scripts/town/outlines.mjs';
import { viewGeometry } from '../../../review/roof-view.mjs';
import { roofAt } from './court-geometry.mjs';

const town = JSON.parse(gunzipSync(readFileSync(process.argv[3] ?? 'public/today/town.json.gz')));
const pts = readFileSync(process.argv[2], 'utf8').trim().split(/\r?\n/).map(s => s.split(' ').map(Number));
const south=town.houses.find(o=>o.seed===1743892725);
// This comparison predates the joint survey with 5683 (luz-5683.mjs).
const north={...town.houses.find(o=>o.seed===438317278),front:{"bays":2,"up":"w","wall":"plaster","profile":{"eaves":35.16,"ridge":40.07,"fullDepth":true,"parts":[{"ring":[[-291.7,-113.8],[-291.7,-117.4],[-292.96,-117.465625],[-292.96,-113.64389380530973]],"edges":[0,1,-1,3],"planes":[[-0.284,-0.0017,35.16]],"eaves":35.16,"ridge":35.53},{"ring":[[-292.96,-113.64389380530973],[-292.96,-117.465625],[-301.3,-117.9],[-301.20307692307694,-112.8],[-297.35,-113.1]],"edges":[-1,1,2,3,3],"planes":[[0.39104,-0.00958,41.7276601],[-0.41862,-0.01358,38.17973928]],"eaves":37.65,"ridge":40.07,"overhang":[[-292.47,-113.7046017699115],[-292.65,-117.44947916666668]],"storeys":[4.659,3.287,3.11,2.934]}]},"rows":["ww","ww","ww"],"ground":"d","shopRecess":[0.12],"shopfronts":{"1":{"leaf":"glassPair","doorSpan":[0.34,0.66],"splayed":true,"transom":true,"bottomRail":true}},"entryHeights":{"1":2.96},"paneGrid":{"2":[6,4],"3":[4,4],"4":[4,4]},"frame":"stone","band":"stoneOld","upperHalf":0.533,"upperTop":2.15,"storeyWeights":[3.8,2.61,2.49,2.6],"tileLip":0,"entryWidths":{"1":3.14},"entryColours":{"1":"stone"},"from":2026}};
const before={...north,front:{"bays":2,"up":"w","wall":"plaster","profile":{"eaves":37.65,"ridge":40.07,"fullDepth":true,"parts":[{"ring":[[-291.7,-113.8],[-291.7,-117.4],[-301.3,-117.9],[-301.20307692307694,-112.8],[-297.35,-113.1]],"edges":[0,1,2,3,3],"planes":[[0.39104,-0.00958,42.221866],[-0.41862,-0.01358,37.654398]],"eaves":37.65,"ridge":40.07}]}}};
const neighbour={...town.houses.find(o=>o.seed===246396576),front:{"bays":3,"up":"w","wall":"plaster"}};
const mesh = (homes, detail=0) => {
  const kit = new MeshKit();
  for (const h of homes) buildHouse(kit,h,2026,detail);
  return kit;
};
const [low]=south.front.profile.parts, [street]=north.front.profile.parts;
const joint=low.ring.slice(1,4);
const upperPlot=pts.filter(([x,z])=>inside(north.outline,x,z));
const band=pts.filter(([x,z])=>inside([low.ring[0],low.ring[1],[-301.3,-113.8],...low.ring.slice(4)],x,z)&&z<-112.65);
const returns=upperPlot.filter(([x,,h])=>x>-293 && h>35.3 && h<35.6);
assert.equal(returns.length,8);
const error=(kit,[x,z,h])=>Math.abs(h-roofAt(kit,x,z));
for (const lod of [0,1,2]) {
  const up=mesh([north],lod), down=mesh([south],lod);
  const ledge=structuredClone(north);
  ledge.front.profile.parts=[street];
  const tiles=mesh([ledge],lod);
  const residual=returns.map(p=>error(tiles,p));
  console.log('low tile hits',lod,residual.length,Math.max(...residual));
  assert.ok(Math.max(...residual)<.021);
  const current=mesh([north,south],lod), previous=mesh([before,south],lod);
  const atStreet=upperPlot.filter(([x])=>x>-293);
  const changed=upperPlot.filter(p=>error(previous,p)<=1 && error(current,p)>1);
  console.log('new >1m',changed);
  assert.ok(changed.every(([x,z])=>x>-293 && z<-116.9));
  assert.equal(returns.filter(p=>error(up,p)<.021).length,6);
  for (const [x,z,height] of [[-292.5392,-114.1476,38.10],[-292.6334,-115.4306,38.18],[-292.6861,-116.2826,38.15]]) {
    assert.ok(Math.abs(roofAt(up,x,z)-height)<.2);
  }
  for (const [label,rows] of [['outline',upperPlot],['street',atStreet],['band',band]]) {
    console.log(label,rows.length,'over 1m before, uppermost now, closest now',rows.filter(p=>error(previous,p)>1).length,
      rows.filter(p=>error(current,p)>1).length,rows.filter(p=>Math.min(error(current,p),error(tiles,p))>1).length);
  }
  const newSeam=band.filter(p=>error(previous,p)<=1 && error(current,p)>1);
  for (const [x,z,h] of newSeam) {
    // At the drop, check the perpendicular distance to the adjoining tile.
    const [[a,b],[c,d]]=joint;
    const offset=Math.abs((x-a)*(d-b)-(z-b)*(c-a))/Math.hypot(c-a,d-b);
    assert.ok(offset<.015 && Math.abs(roofAt(down,x,z+.015)-h)<.1);
  }
  let min=Infinity, max=-Infinity, count=0;
  for(let i=1;i<joint.length;i++) {
    const [x,z]=joint[i-1], dx=joint[i][0]-x, dz=joint[i][1]-z;
    const length=Math.hypot(dx,dz), steps=Math.ceil(length/.01);
    for(let k=0;k<steps;k++) {
      const t=(k+.5)/steps, u=x+t*dx, v=z+t*dz, offset=.001/length;
      const bottom=roofAt(down,u+dz*offset,v-dx*offset), top=roofAt(up,u-dz*offset,v+dx*offset);
      assert.ok(Number.isFinite(top)&&Number.isFinite(bottom));
      min=Math.min(min,top-bottom);
      max=Math.max(max,top-bottom);
      count++;
    }
  }
  console.log('seam',lod,count,min,max);
  assert.ok(min>-2.4 && min < -1.9 && max>1 && max<1.4);
}
const pair=[south,north,neighbour];
const front={centre:[-291.7,-115.6],n:[1,0],tilt:-.18,level:33.8,span:9.6};
const frames=[
 ['До · фасад в центре',[south,before,neighbour],front],['После · над окнами',pair,front],
 ['Ступень со стороны юга',pair,{...front,n:[1,1.08],tilt:.46,level:36.4,span:8}],
 ['С севера вдоль улицы',pair,{...front,n:[1,-1.2],tilt:-.38,level:34.7,span:8}],
 ['Вход с улицы',pair,{...front,n:[1,.34],tilt:-.08,level:26,span:6}],
 ['Оба ската отдельно',[north],{centre:[-294.3,-115.6],n:[.58,1],tilt:.35,level:37.2,span:9.6}]
];
const layers=[], w=420, gap=12, row=w+65;
for (const [i,[text,homes,frame]] of frames.entries()) {
  const left=gap+i%3*(w+gap), y=Math.floor(i/3)*row;
  const title=`<svg width="${w}" height="55" xmlns="http://www.w3.org/2000/svg"><text x="4" y="36"
    font-family="Arial" font-size="21" fill="#1c3640">${text}</text></svg>`;
  layers.push({input:Buffer.from(title),left,top:y});
  layers.push({input:await viewGeometry(Array.from(mesh(homes).finish(),([name,g])=>[name.startsWith("glass") ? "glass" : name,g]),frame,w),left,top:y+55});
}
await sharp({create:{width:w*3+gap*4,height:row*2,channels:3,background:'#f9faf7'}})
  .composite(layers).png().toFile(fileURLToPath(new URL('luz-6964-street.png',import.meta.url)));
