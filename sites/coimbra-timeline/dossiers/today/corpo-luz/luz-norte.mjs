// Usage and source of the point table in luz-norte.md.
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
const house = town.houses.find(o => o.seed === 1664146889);
const north = town.houses.find(o => o.seed === 1743892725);
const prior = structuredClone(house);
prior.front.profile = {"eaves":37.62,"ridge":42.03,"fullDepth":true,"parts":[{"ring":[[-291.3,-101.5],[-291.3,-108.3],[-298.3821302,-107.8882482],[-297.9728733,-100.7083032]],"edges":[0,1,-1,5],"eaves":37.62,"ridge":40.22,"planes":[[-0.36439,0.01312,37.713547]],"panels":[{"kind":"skylight","corner":[-294.32,-106.75],"across":[0.04,0.68],"up":[-0.91,0.04]},{"kind":"skylight","corner":[-294.32,-102.42],"across":[0.04,0.68],"up":[-0.91,0.04]}]},{"ring":[[-297.9728733,-100.7083032],[-298.3821302,-107.8882482],[-299.9,-107.8],[-300.13,-108.44],[-300.77,-108.53],[-304.43,-107.9],[-303.6,-103.7],[-303.1,-100.1]],"edges":[-1,1,2,3,3,4,4,5],"eaves":40.01,"ridge":42.03,"planes":[[0.3312,-0.0454,41.8309413]],"masonry":[{"ring":[[-304.1,-107.62],[-305.37,-107.46],[-303.49,-100.04],[-303.03,-100.11]],"bottom":37.94,"top":38.07},{"ring":[[-302.81,-108.12],[-301.49,-108.31],[-301.36,-107.46],[-302.68,-107.27]],"bottom":40.45,"top":42.54},{"ring":[[-301.27,-108.36],[-300.87,-108.42],[-300.72,-107.43],[-301.12,-107.37]],"bottom":40.9,"top":42.02}]}]};
const oldNorth = structuredClone(north);
delete oldNorth.front.profile;
const mesh = (homes, detail=0) => {
  const kit = new MeshKit();
  for (const h of homes) buildHouse(kit,h,2026,detail);
  return kit;
};
const original = mesh([prior]), south = mesh([house]), neighbour = mesh([north]);
const [a,b] = house.front.profile.parts, [n] = north.front.profile.parts;
const blocks = b.masonry.slice(1);
const oldPlot = pts.filter(([x,z])=>inside(house.outline,x,z));
const previous = oldPlot.filter(([x,z])=>Number.isFinite(roofAt(original,x,z)));
const residuals = previous.filter(([x,z,h])=>Math.abs(h-roofAt(original,x,z))>1);
const here = ([x,z])=>inside(n.ring,x,z);
const current = ([x,z,h])=>{
  const y = Math.max(roofAt(south,x,z),roofAt(neighbour,x,z));
  const cap = blocks.find(o=>inside(o.ring,x,z));
  return Math.abs(h-(cap?.top ?? y));
};
const count = (rows,fn)=>rows.filter(fn).length;
function report(label,rows) {
  const err = rows.map(current);
  console.log(label,rows.length,{
    neighbour:count(rows,here),matchNorth:count(rows,p=>here(p)&&current(p)<.15),
    matchCap:count(rows,p=>blocks.some(o=>inside(o.ring,p[0],p[1]))&&current(p)<.2),
    otherInlier:count(rows,p=>!here(p)&&!blocks.some(o=>inside(o.ring,p[0],p[1]))&&current(p)<.2),
    withinOne:count(err,d=>d<=1),overOne:count(err,d=>d>1&&Number.isFinite(d)),
    outside:count(err,d=>!Number.isFinite(d))
  });
}
report('original footprint',oldPlot);
report('previously uncovered',oldPlot.filter(p=>!previous.includes(p)));
report('previous >1 m',residuals);
report('previous >1 m at north',residuals.filter(([,z])=>z<-107));
report('previous >1 m elsewhere',residuals.filter(([,z])=>z>=-107));
report('6053',pts.filter(here));
report('6053 at far edge',pts.filter(p=>here(p)&&p[1]<-112.65));
for (const block of blocks) {
  const hits=pts.filter(([x,z])=>inside(block.ring,x,z));
  console.log('projection',block.top,hits.length,count(hits,p=>current(p)<.2));
}
// A plan distance only. A reflection near a wall need not be from its top.
const segment = ([x,z], [u,v], [r,s]) => {
  const dx=r-u, dz=s-v;
  const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)));
  return Math.hypot(x-u-t*dx,z-v-t*dz);
};
const edges = [b.ring.slice(0,7), ...blocks.map(o=>[...o.ring,o.ring[0]])];
const distance = p => Math.min(...edges.flatMap(ring=>ring.slice(1).map((q,i)=>segment(p,ring[i],q))));
const pending = residuals.filter(p=>p[1]<-107&&current(p)>1);
for (const covered of [true,false]) {
  const rows=pending.filter(p=>Number.isFinite(current(p))===covered);
  const widths=rows.map(distance).sort((a,b)=>a-b);
  console.log('near wall',covered,rows.length,count(widths,w=>w<.2),widths.at(-1));
}

const join = [...a.ring.slice(1,-1), ...b.ring.slice(2,4)];
for (const lod of [0,1,2]) {
  const l = mesh([house],lod), r = mesh([north],lod);
  let samples=0, min=Infinity, max=-Infinity;
  for(let i=1;i<join.length;i++) {
    const [x,z]=join[i-1], dx=join[i][0]-x, dz=join[i][1]-z;
    const length=Math.hypot(dx,dz), steps=Math.ceil(length/.01);
    for(let k=0;k<steps;k++) {
      const t=(k+.5)/steps, u=x+t*dx, v=z+t*dz, offset=.001/length;
      const left=roofAt(l,u+dz*offset,v-dx*offset), right=roofAt(r,u-dz*offset,v+dx*offset);
      assert.ok(Number.isFinite(left)&&Number.isFinite(right));
      min=Math.min(min,left-right);
      max=Math.max(max,left-right);
      samples++;
    }
  }
  console.log('seam',lod,samples,min,max);
  assert.ok(min>.3 && max<4.2);
}

const top={centre:[-298.15,-107],n:[-.48,1],tilt:Math.PI/2,level:40,span:16};
const court={centre:[-300.75,-108.35],n:[-.51,-1],tilt:.6,level:39.6,span:10.4};
const close={centre:[-301.63,-107.95],n:[-.21,-1],tilt:.47,level:40.45,span:7.6};
const front={centre:[-292,-107.8],n:[1,.34],tilt:-.12,level:31.85,span:21.9};
const side={centre:[-297,-107],n:[1,-.38],tilt:.61,level:39,span:16};
const pair=[house,north];
const frames=[
  ['До · №6053 сверху',[prior,oldNorth],top],['После · №6053 сверху',pair,top],
  ['Примыкание со двора',pair,court],['С улицы · №4221 слева',pair,front],
  ['Две линии коньков',pair,side],['Северные выступы',pair,close]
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
  .composite(layers).png().toFile(fileURLToPath(new URL('luz-norte.png',import.meta.url)));
