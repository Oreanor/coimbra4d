// Usage and source of the point table in luz-4221.md.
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
const west = town.houses.find(o => o.seed === 603028815);
const luz = town.houses.find(o => o.seed === 1593775664);
const parts = house.front.profile.parts;
const before = {"at":[-291.3,-104.9],"turn":90,"w":6.8,"d":13.2,"floor":23.97,"foot":21.79,"floors":4,"seed":1664146889,"kind":"house","outline":[[-291.3,-101.5],[-291.3,-108.3],[-299.9,-107.8],[-300.4,-109.2],[-304.5,-108.3],[-303.1,-100.1]],"built":1827,"age":[1100,1934,"B",[1919,1934]],"joined":[true,true],"land":[-0.5,-0.4,-1.2,-1.2,-1.7,-2],"lidar":{"eaves":38.6,"ridge":41.9}};
const mesh = (homes, detail=0) => {
  const kit = new MeshKit();
  for (const h of homes) buildHouse(kit,h,2026,detail);
  return kit;
};
const kits = [mesh([before]),mesh([house])];
const take = index => pts.filter(([x,z]) => inside(parts[index].ring,x,z));
function compare(tag, rows) {
  const result = kits.map(kit => {
    const err = rows.map(([x,z,h]) => Math.abs(roofAt(kit,x,z)-h)).sort((a,b) => a-b);
    const mid = (err[(err.length-1)>>1]+err[err.length>>1])*.5;
    return [mid.toFixed(3),err.filter(d => d < .2).length,err.filter(d => d > 1).length,err.filter(d => !Number.isFinite(d)).length];
  });
  console.log(tag, rows.length, ...result);
}
const covered=pts.filter(([x,z])=>parts.some(w=>inside(w.ring,x,z)));
compare('original outline', pts);
compare('shared area', covered);
compare('overview', covered.filter(p=>p[3]));
compare('street',take(0));
compare('rear',take(1));
for (const lod of [0,1,2]) {
  const high=mesh([house],lod), south=mesh([luz],lod), low=mesh([west],lod);
  let largest=0, step=Infinity;
  for (let k=0;k<220;k++) {
    const x=-303.095+.01*k, z=-100.1-1.4/11.8*(x+303.1);
    const delta=roofAt(high,x,z-.001)-roofAt(south,x,z+.001);
    largest=Math.max(largest,Math.abs(delta));
  }
  for (let k=0;k<360;k++) {
    const z=-103.695+.01*k, x=-303.1+.5/3.6*(z+100.1);
    const delta=roofAt(high,x+.001,z)-roofAt(low,x-.001,z);
    assert.ok(Number.isFinite(delta));
    step=Math.min(step,delta);
  }
  console.log('joint',lod,largest,step,roofAt(south,-302.858,-100.118));
  assert.ok(largest<.001 && step>4);
}
// Cancel the review camera's default oblique rotation for the aerial comparison.
const top={centre:[-297.7,-104.8],n:[-.48,1],tilt:Math.PI/2,level:40,span:16.5};
const court={centre:[-302,-101.8],n:[-.8,.58],tilt:.8,level:38.8,span:16};
const front={centre:[-292,-104.9],n:[1,.34],tilt:-.12,level:31.9,span:21.5};
const back={centre:[-303,-104.15],n:[-1,-.38],tilt:.28,level:39,span:12.9};
const side={centre:[-297,-104],n:[.7,.75],tilt:.89,level:40,span:15.8};
const frames=[
  ['До правки',[before],top],['После правки · север вверху',[house],top],
  ['Стык трёх домов',[house,luz,west],court],
  ['Уличный фасад',[house],front],['Окна в скате и уступ',[house],side],['Западная кромка',[house,luz,west],back]
];
const layers=[], w=420, gap=12, row=w+65;
for (const [i,[text,homes,frame]] of frames.entries()) {
  const left=gap+i%3*(w+gap), y=Math.floor(i/3)*row;
  const title=`<svg width="${w}" height="55" xmlns="http://www.w3.org/2000/svg"><text x="4" y="36"
    font-family="Arial" font-size="21" fill="#1c3640">${text}</text></svg>`;
  layers.push({input:Buffer.from(title),left,top:y});
  // The review palette otherwise draws both roof glass and lit panes as plaster.
  const geometry = Array.from(mesh(homes).finish(), ([material,shape]) =>
    [material.startsWith('glass') ? 'glass' : material,shape]);
  layers.push({input:await viewGeometry(geometry,frame,w),left,top:y+55});
}
await sharp({create:{width:w*3+gap*4,height:row*2,channels:3,background:'#f9faf7'}})
  .composite(layers).png().toFile(fileURLToPath(new URL('luz-4221.png',import.meta.url)));
