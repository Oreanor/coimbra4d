import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import sharp from 'sharp';
import { view } from '../../../review/roof-view.mjs';

// Run from the repository root with the pre-revision town.json.gz as argument.
const read = file => JSON.parse(gunzipSync(readFileSync(file))).houses;
const before = read(process.argv[2]);
const after = read(process.argv[3] ?? 'public/today/town.json.gz');
const rows = [
  [1593775664, '5704   Rua Visconde da Luz', [-297.2,-98.3], 39.4, [-1,-.28], 1.02, 17],
  [438787965, '2798   Rua do Corpo de Deus', [-248,-95.6], 52.3, [-.78,1], .78, 20],
  [613635885, '7043   Rua do Corpo de Deus', [-267.6,-83.3], 47.6, [1,.24], .76, 11.6],
];
const size=420, gap=10, margin=24, stride=size+64, layers=[];
const width=2*margin+3*size+2*gap, height=3*stride+margin;
for (const [i,[seed,title,centre,level,n,tilt,span]] of rows.entries()) {
  const top=i*stride;
  const labels=[title+'  ·  До','После','Вид сверху · север вверху'];
  const header = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="60">
    <g fill="#233844" font-family="Arial,sans-serif" font-size="21">
      ${labels.map((s,j)=>`<text x="${margin+j*(size+gap)}" y="41">${s}</text>`).join('')}
    </g></svg>`;
  layers.push({input:Buffer.from(header),left:0,top});
  for (const [j,houses] of [before,after,after].entries()) {
    const frame=j===2 ? {centre,level,n:[-.48,1],tilt:Math.PI/2,span:span*.94} : {centre,level,n,tilt,span};
    const input=await view(houses.find(h=>h.seed===seed),frame,size);
    layers.push({input,left:margin+(size+gap)*j,top:top+60});
  }
}
await sharp({create:{width,height,channels:3,background:'#f7f8f6'}})
  .composite(layers).png().toFile(fileURLToPath(new URL('roofs.png',import.meta.url)));
