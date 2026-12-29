// Usage and source of the point table in luz-6964.md.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { MeshKit } from '../../../../../src/world3d/landmarks/meshKit.ts';
import { buildHouse } from '../../../../../lib/town/houses.ts';
import { roofHeight } from '../../../../../lib/town/roofPlanes.ts';
import { inside } from '../../../../../scripts/town/outlines.mjs';
import { viewGeometry } from '../../../review/roof-view.mjs';
import { roofAt } from './court-geometry.mjs';

const town = JSON.parse(gunzipSync(readFileSync(process.argv[3] ?? 'public/today/town.json.gz')));
const pts = readFileSync(process.argv[2], 'utf8').trim().split(/\r?\n/).map(s => s.split(' ').map(Number));
const south=town.houses.find(o=>o.seed===1743892725);
// Repeat the original seam check before the separate street survey.
// The current two-level eaves are checked by luz-6964-street.mjs.
const north={...town.houses.find(o=>o.seed===438317278),front:undefined};
const rear=town.houses.find(o=>o.seed===1664146889);
const oldSouth=structuredClone(south), oldNorth=structuredClone(north);
oldSouth.front.profile={"eaves":36.98,"ridge":38.9,"fullDepth":true,"parts":[{"ring":[[-291.3,-108.3],[-291.7,-113.8],[-301.3,-113.8],[-300.67,-107.3],[-298.363,-107.55],[-292.15,-107.84]],"edges":[0,1,2,3,3,3],"planes":[[0.359,-0.01634,40.933002],[-0.30243,-0.0059,36.986849]],"eaves":36.98,"ridge":38.9}]};
delete oldNorth.front.profile;
const mesh = (homes, detail=0) => {
  const kit = new MeshKit();
  for (const h of homes) buildHouse(kit,h,2026,detail);
  return kit;
};
const [old]=oldSouth.front.profile.parts, [low]=south.front.profile.parts, [high]=north.front.profile.parts;
const previous = mesh([oldSouth,oldNorth]), current = mesh([south,north]);
const lowerPlot=pts.filter(([x,z])=>inside(old.ring,x,z));
const upperPlot=pts.filter(([x,z])=>inside(oldNorth.outline,x,z));
const band=lowerPlot.filter(([,z])=>z<-112.65);
const error=(kit,[x,z,h])=>Math.abs(h-roofAt(kit,x,z));
const outliers=band.filter(p=>error(previous,p)>1);
assert.equal(band.length,120);
assert.equal(outliers.length,49);
const stats=values=>{
  const sorted=values.sort((a,b)=>a-b), last=sorted.length-1;
  assert.ok(Number.isFinite(sorted[last]));
  const mid=(sorted[last>>1]+sorted[sorted.length>>1])/2;
  return [mid.toFixed(3),sorted.filter(e=>e<.20).length,sorted.filter(e=>e>1).length,sorted[last].toFixed(3)];
};
function report(tag,rows) {
  console.log(tag,rows.length,...[previous,current].map(kit=>stats(rows.map(p=>error(kit,p)))));
}
report('former 6053',lowerPlot);
report('former 6964',upperPlot);
report('band',band);
report('overview in band',band.filter(p=>p[3]));
report('original >1m',outliers);
report('both',[...lowerPlot,...upperPlot]);
console.log('extrapolation only',stats(outliers.map(([x,z,h])=>Math.abs(h-roofHeight(high.planes,high.ring[0],[x,z])))));
const joint=low.ring.slice(1,4);
for (const [x,z,h] of band.filter(p=>error(current,p)>1)) {
  const [a,b]=joint[1], [c,d]=x<a ? joint[2] : joint[0];
  const distance=Math.abs((x-a)*(d-b)-(z-b)*(c-a))/Math.hypot(c-a,d-b);
  console.log('edge',x,z,h,distance,roofAt(current,x,z));
}
for(const lod of [0,1,2]) {
  const up=mesh([north],lod), down=mesh([south],lod);
  const hits=outliers.filter(p=>Math.min(error(up,p),error(down,p))<.2);
  assert.equal(hits.length,48);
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
  assert.ok(Math.abs(min-.514)<.01 && Math.abs(max-1.166)<.01);
}
// Plan view, same horizontal scale in both axes. Classify independently
// of the new boundary by the nearest of the two untrimmed roofs.
const X=x=>50+(x+301.3)*110, Z=z=>106+(z+113.8)*110;
const path=joint.map(([x,z])=>[X(x),Z(z)].join(',')).join(' ');
const markers=band.map(([x,z,h])=>{
  const diff=w=>Math.abs(h-roofHeight(w.planes,w.ring[0],[x,z]));
  const colour=Math.min(diff(low),diff(high))>.2 ? '#65706f' : diff(low)<diff(high) ? '#c66824' : '#007583';
  return `<g transform="translate(${X(x)} ${Z(z)})">
    ${error(current,[x,z,h])>1 ? '<circle r="9" stroke="#ad2046" stroke-width="2.4" fill="none"/>' : ''}
    <circle r="4.25" fill="${colour}" stroke="white" stroke-width=".8"/></g>`;
});
const plan=`<svg width="1160" height="357" xmlns="http://www.w3.org/2000/svg" font-family="Arial" fill="#203742">
  <rect width="100%" height="100%" fill="#fafaf6"/>
  <text x="50" y="35" font-size="24" font-weight="bold">120 точек на стыке · вид сверху</text>
  <text x="50" y="72" font-size="18">№6964 · север</text>
  <text x="715" y="72" font-size="17">Пунктиром показана прежняя граница</text>
  <path d="M50 106 H1106" stroke="#7e8383" stroke-width="2" stroke-dasharray="7 5"/>
  <polyline points="${path}" stroke="#1b3440" stroke-width="3" fill="none"/>
  ${markers.join('')}
  <text x="50" y="277" font-size="18">№6053 · юг</text>
  <path d="M970 267 v7 h110 v-7" stroke="#203742" stroke-width="2" fill="none"/>
  <text x="1025" y="260" text-anchor="middle" font-size="17">1 м</text>
  <g font-size="17">
    <circle cx="56" cy="320" r="5" fill="#007583"/><text x="72" y="326">Скат №6964</text>
    <circle cx="239" cy="320" r="5" fill="#c66824"/><text x="255" y="326">Скат №6053</text>
    <circle cx="430" cy="320" r="5" fill="#65706f"/><text x="446" y="326">Дальше 20 см от обеих плоскостей</text>
    <circle cx="790" cy="320" r="9" fill="none" stroke="#ad2046" stroke-width="2.4"/><text x="810" y="326">Расхождение свыше метра</text>
  </g>
</svg>`;
await sharp(Buffer.from(plan)).png().toFile(fileURLToPath(new URL('luz-6964-plan.png',import.meta.url)));

const pair=[south,north];
const top={centre:[-296.45,-112.69],n:[-.48,1],tilt:Math.PI/2,level:39,span:12.9};
const court={centre:[-300.3,-112.5],n:[-1,-.28],tilt:.46,level:37.2,span:13.6};
const close={centre:[-297.3,-113.15],n:[-.07,1],tilt:.29,level:39,span:7};
const front={centre:[-292,-112.9],n:[1,.34],tilt:-.14,level:31.3,span:20.8};
const side={centre:[-297.15,-110.9],n:[.55,1],tilt:.92,level:39,span:19.1};
const frames=[
  ['До · №6964 сверху',[oldSouth,oldNorth],top],['После · №6964 сверху',pair,top],
  ['Перепад у коньков',pair,close],['С улицы · №6053 слева',pair,front],
  ['Со двора · №6053 справа',pair,court],['От №4221 до №6964',[rear,...pair],side]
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
  .composite(layers).png().toFile(fileURLToPath(new URL('luz-6964.png',import.meta.url)));
