import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import sharp from 'sharp';
import { render } from '../republica/elevations.mjs';

// Run from the repository root with the pre-correction town.json.gz as argument.
const read = file => JSON.parse(gunzipSync(readFileSync(file))).houses;
const before = read(process.argv[2]);
const after = read(process.argv[3] ?? 'public/today/town.json.gz');
const views = [
  [2798, 438787965, 'Rua do Corpo de Deus', [-264,-103.7,116,14,92,38.9], [-264.4,-87,58,23,92,39.2]],
  [5704, 1593775664, 'Rua Visconde da Luz', [-281,-98.95,270,21,99,23.5], [-285.7,-102.7,239,5,86,23.48]],
  [7043, 613635885, 'Rua do Corpo de Deus', [-254.9,-81,281,16,101,35.35], [-258,-85.7,244,-3,76,35.35]]
];
const layers = [];
const width=720, height=450, gap=8, margin=24, stride=height+62;
const W=2*margin+3*width+2*gap, H=margin+3*stride;
for (const [i,[id,seed,street,streetView,detail]] of views.entries()) {
  const top=i*stride;
  const title = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="60">
    <g fill="#233844" font-family="Arial,sans-serif" font-size="26">
      <text x="${margin}" y="41" font-weight="bold">${id} · ${street}</text>
      <text x="${margin+width-4}" y="41" text-anchor="end">До</text>
      <text x="${margin+width+gap}" y="41">После</text>
      <text x="${margin+2*(width+gap)}" y="41">Крупный план</text>
    </g></svg>`;
  layers.push({input:Buffer.from(title),left:0,top});
  for (const [j,houses] of [before,after,after].entries()) {
    const house=houses.find(h=>h.seed===seed);
    const input=render([house],...(j===2 ? detail : streetView));
    layers.push({input,raw:{width,height,channels:3},left:margin+(width+gap)*j,top:top+60});
  }
}
await sharp({create:{width:W,height:H,channels:3,background:'#f7f8f6'}})
  .composite(layers).png().toFile(fileURLToPath(new URL('comparison.png',import.meta.url)));
