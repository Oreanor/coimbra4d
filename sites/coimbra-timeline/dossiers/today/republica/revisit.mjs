import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';
import {render} from './elevations.mjs';
import {fromLngLat} from '../../../../../scripts/town/ground.mjs';

// Left is the snapshot just before revisiting the eight plots. Keep all
// neighbouring houses and the camera exactly the same in both columns.
const file=name=>new URL(name,import.meta.url);
const seed=new Map(readFileSync(file('before.tsv'),'utf8').trimEnd().split(/\r?\n/).slice(1)
  .map(line=>line.split('\t')).map(([no,id])=>[+no,+id]));
const [prior,now]=[process.argv[2],process.argv[3] ?? 'public/today/town.json.gz']
  .map(path=>new Map(JSON.parse(gunzipSync(readFileSync(path))).houses.map(h=>[h.seed,h])));
const views=readFileSync(file('revisit.tsv'),'utf8').trimEnd().split(/\r?\n/).map(s=>s.split('\t'));
const cards=[
  [7,[2230],94], [3,[3298,2230],116], [8,[3166,1667],95], [11,[2181,1532,726],92],
  [13,[1898],108], [15,[2927],86], [17,[2773,3317],85], [19,[850],97],
];
const width=720,height=450;
const layers=[];
for(const [i,[row,plots,fov]] of cards.entries()) {
  const [,camera,heading,pitch]=views[row];
  const [x,z]=fromLngLat(camera.split(',').map(Number).reverse());
  for(const [j,lots] of [prior,now].entries()) {
    const input=render(plots.map(n=>lots.get(seed.get(n))),x,z,+heading,+pitch,fov);
    layers.push({input,raw:{width,height,channels:3},left:j*width,top:i*height});
  }
}
await sharp({create:{width:2*width,height:cards.length*height,channels:3,background:'#fff'}})
  .composite(layers).webp({quality:92}).toFile(process.argv[4] ?? fileURLToPath(file('revisit.webp')));
if (!process.argv[4]) {
  const corner=layers.filter(({left,top})=>left===width && top<2*height).map(layer=>({...layer,left:0}));
  await sharp({create:{width,height:2*height,channels:3,background:'#fff'}})
    .composite(corner).webp({quality:95}).toFile(fileURLToPath(file('corner.webp')));
}
