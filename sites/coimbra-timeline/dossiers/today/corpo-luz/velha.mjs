// Usage and source of the point table in velha.md.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { MeshKit } from '../../../../../src/world3d/landmarks/meshKit.ts';
import { buildHouse } from '../../../../../lib/town/houses.ts';
import { inside } from '../../../../../scripts/town/outlines.mjs';
import { viewGeometry } from '../../../review/roof-view.mjs';
import { originalWest, roofAt } from './court-geometry.mjs';

const town = JSON.parse(gunzipSync(readFileSync(process.argv[3] ?? 'public/today/town.json.gz')));
const pts = readFileSync(process.argv[2], 'utf8').trim().split(/\r?\n/).map(s => s.split(' ').map(Number));
const before = originalWest(town);
const house = town.houses.find(o => o.seed === 603028815);
const luz = town.houses.find(o => o.seed === 1593775664);
const parts = house.lidar.parts;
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
    return [mid.toFixed(3),err.filter(d => d < .2).length,err.filter(d => d > 1).length];
  });
  console.log(tag, rows.length, ...result);
}
compare('plot',pts);
compare('overview',pts.filter(p => p[3]));
for (const [i,label] of ['street','middle','low','north'].entries()) compare(label,take(i));
compare('north 33.65–36',take(3).filter(p => p[2] > 33.65 && p[2] < 36));
compare('previous north',pts.filter(([x,z]) => x > -306.2 && z < -97.95));
compare('previous south',pts.filter(([x,z]) => x > -306.2 && z > -97.95));

// The return at 27.8 m mostly runs along the northern wall. Quantify it
// without hiding it from the whole-plot statistics.
const north = take(3);
const centre = north.filter(([x,z]) =>
  (z+102.4+(x+312.2)*1.3/8.6)/Math.hypot(1,1.3/8.6)>1.5 &&
  (-302.7+(z+95.1)*.9/8.6-x)/Math.hypot(1,.9/8.6)>1.5);
compare('north inside',centre);
const missed = north.filter(([x,z,h])=>Math.abs(roofAt(kits[1],x,z)-h)>1);
console.log('north over 1 m',missed.length,'lower',missed.filter(([x,z,h])=>h<roofAt(kits[1],x,z)).length);

// Sample 1 mm to either side. The last 66 cm by 4221 are a higher roof.
for (const lod of [0,1,2]) {
  const a=mesh([house],lod), b=mesh([luz],lod);
  let largest=0, count=0;
  for (let k=0;k<434;k++) {
    const z=-99.435+.01*k, x=-302.7+.08*(z+95.1);
    const left=roofAt(a,x-.001,z), right=roofAt(b,x+.001,z);
    assert.ok(Number.isFinite(left) && Number.isFinite(right));
    largest=Math.max(largest,Math.abs(left-right));
    count++;
  }
  assert.ok(largest < .001);
  console.log('joint',lod,count,largest.toFixed(6));
}

const top={centre:[-307.45,-98.25],n:[-.48,1],tilt:Math.PI/2,level:34,span:12.9};
const court={centre:[-305,-97.8],n:[.58,1],tilt:.88,level:35.9,span:15.7};
const front={centre:[-307.3,-97.6],n:[-.14,1],tilt:.24,level:27.6,span:20.6};
const back={centre:[-307.6,-98],n:[.52,-1],tilt:.2,level:27.4,span:20.5};
const side={centre:[-305,-95.6],n:[.24,1],tilt:.2,level:29.2,span:11.2};
const frames=[
  ['Прежняя модель',[before],top],['Границы скатов · север вверху',[house],top],
  ['Примыкание к №5704',[house,luz],court],
  ['С улицы',[house],front],['Окна под уступами',[house],side],['С северной стороны',[house],back]
];
const layers=[], w=420, gap=12, row=w+65;
for (const [i,[text,homes,frame]] of frames.entries()) {
  const left=gap+i%3*(w+gap), y=Math.floor(i/3)*row;
  const title=`<svg width="${w}" height="55" xmlns="http://www.w3.org/2000/svg"><text x="4" y="36"
    font-family="Arial" font-size="21" fill="#1c3640">${text}</text></svg>`;
  layers.push({input:Buffer.from(title),left,top:y});
  layers.push({input:await viewGeometry(mesh(homes).finish(),frame,w),left,top:y+55});
  if (frame===top && homes[0]===house) {
    const xy = p => p.map((c,j) => w*(.5+(c-top.centre[j])/top.span)).join(',');
    const lines = parts.map(p=>`<polygon points="${p.ring.map(xy).join(' ')}"/>`).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${w}">
      <g fill="none" stroke="#573528" stroke-width="1.6">${lines}</g></svg>`;
    layers.push({input:Buffer.from(svg),left,top:y+55});
  }
}
await sharp({create:{width:w*3+gap*4,height:row*2,channels:3,background:'#f9faf7'}})
  .composite(layers).png().toFile(fileURLToPath(new URL('velha.png',import.meta.url)));
