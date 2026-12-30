// Run after houseStyles.mjs to refresh the illustrated index. Prototypes have no city coordinates.
import { readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { buildTypicalHouse, layouts } from '../../lib/architecture/index.ts';
import { MeshKit } from '../../lib/town/build.ts';
import { PALETTE } from '../../lib/town/palette.ts';
import { profiles } from '../../cities/architecture.ts';
import { camera, rgb } from './raster.mjs';

const examples = {
  broadBays: [11, 8, 2, 41, 'taberna', {}, 'Широкие входы с улицы и более мелкие окна верхнего этажа.'],
  closedFront: [12, 12, 2, 53, 'court', {}, 'Немного наружных проёмов. В этом варианте помещения и скаты ориентированы во двор.'],
  narrowFront: [5.8, 9, 3, 5, 'shop', { late: true, jamb: 0.13 }, 'Узкий участок, небольшие окна, ставни. Возможен выступ верхнего этажа.'],
  regularFront: [10, 8, 3, 73, 'house', { sash: true, jamb: 0.15, paint: 'ochre' }, 'Окна по общим вертикальным осям, каменные обрамления и глубокий карниз.'],
  balconyFront: [10, 9, 3, 45, 'house', { jamb: 0.16, paint: 'rose', ironRails: true }, 'Высокие окна, металлические ограждения и отдельные или протяжённые балконы.'],
  lowRise: [9, 8, 2, 64, 'house', { jamb: 0.13, paint: 'white' }, 'Невысокий объём с окнами на свободных боковых фасадах.'],
  apartment: [16, 10, 5, 76, 'house', { late: true }, 'Повторяющиеся жилые этажи. Верхние ряды проёмов отличаются от первого этажа.'],
  rural: [12, 7, 2, 72, 'farm', { jamb: 0.12 }, 'Редкие окна. На достаточно широком фасаде помещается наружная лестница.'],
};
const views = [
  ['С улицы', [0.52, 0.36, 1]], ['Фасад', [0, 0.06, 1]],
  ['Со двора', [-0.56, 0.42, -1]], ['Сверху', [0.22, 1.85, 0.6]],
];

async function render(layout) {
  const [w, d, floors, seed, kind, features] = examples[layout];
  const kit = new MeshKit();
  buildTypicalHouse(kit, {layout}, {at: [0,0], turn: 180, floor: 0, foot: 0, w, d, seed, kind, floors}, 0, features);
  let top = 0;
  const parts = [...kit.finish()].map(([key, mesh]) => {
    const p = mesh.getAttribute('position'), vertices = new Float32Array(p.count * 3);
    for (let i=0; i<p.count; i++) {
      vertices.set([p.getX(i), p.getY(i), p.getZ(i)], i*3);
      top = Math.max(top, p.getY(i));
    }
    mesh.dispose();
    if (!PALETTE[key]) throw Error(key);
    return [vertices, rgb(PALETTE[key])];
  });
  const result = [];
  for (const [,dir] of views) {
    const width=1200, height=960, fov=27;
    const aim=[0, top*0.46, -d/2], unit=dir.map(c=>c/Math.hypot(...dir));
    const radius = Math.max(top + Math.abs(unit[1])*d, w*0.8 + Math.abs(unit[0])*d, d*Math.abs(unit[1])*1.15)*2.78 + 2;
    const eye=aim.map((v,i)=>v+radius*unit[i]);
    const c=camera({eye,aim,width,height,fov,haze:1e6,sun:[-0.48,0.83,0.42*Math.sign(dir[2])]});
    const paper = [245, 242, 233];
    for (let i=0; i<c.pixels.length; i+=3) c.pixels.set(paper, i);
    const ground=(x,z,W,D,y,colour)=>c.see([x,y,z,x,y,z+D,x+W,y,z+D,x,y,z,x+W,y,z+D,x+W,y,z],colour);
    ground(-100,-100,200,200,-0.02,[229,226,217]);
    ground(-w/2,-d-0.9,w+1.25,d+0.9,0,[192,190,179]);
    for (const [v,colour] of parts) c.see(v,colour);
    const img=await sharp(Buffer.from(c.pixels.buffer),{raw:{width,height,channels:3}}).resize(840).webp({quality:90}).toBuffer();
    result.push('data:image/webp;base64,'+img.toString('base64'));
  }
  return result;
}

const rows=readFileSync('output/coimbra-house-styles.tsv','utf8').trimEnd().split(/\r?\n/).slice(1).map(l=>l.split('\t'));
const years=[...new Set(rows.map(r=>Number(r[2])))];
const data=[];
for(const [id, info] of Object.entries(layouts)) {
  const subset=rows.filter(r=>r[9]===id);
  const uses=Object.fromEntries(years.map(year=>[year,subset.filter(r=>Number(r[2])===year).length]));
  const [w,d,floors,,,,description]=examples[id];
  const styles=Object.keys(profiles).filter(k=>profiles[k].layout===id);
  data.push({id,...info,styles,uses,w,d,floors,description,images:await render(id)});
}
const template=readFileSync(new URL('./styleGallery.html', import.meta.url),'utf8');
writeFileSync('output/coimbra-house-styles.html',template.replace('/*DATA*/',()=>JSON.stringify({
  data, years, views:views.map(v=>v[0]), totals: Object.fromEntries(years.map(y=>[y, rows.filter(r=>Number(r[2])===y).length])),
})));
