// Orthographic inspection of the same meshes as the live timeline. From the project root:
// node --experimental-strip-types scripts/town/studyViews1185.mjs
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import sharp from 'sharp';
import { frameOf, groundFrom, MeshKit } from '../../lib/town/build.ts';
import { PALETTE } from '../../lib/town/palette.ts';
import { buildHouse } from '../../lib/town/houses.ts';
import { buildWall } from '../../lib/town/walls.ts';
import { MONUMENTS } from '../../lib/town/monuments/index.ts';
import { drawnGround, groundOf } from './ground.mjs';
import { readTown } from './studyPlans.mjs';

sharp.concurrency(1);
const shade = (hex, k) => [1, 3, 5].map(i => Math.min(255, parseInt(hex.slice(i, i + 2), 16) * k));
const rad = Math.PI / 180;
const w = 760, h = 408;
function render(parts, land, span, angle, tilt, cx, cz, cy, clipAt, w=760, h=408, depth=Infinity) {
  const sw = w * 2, sh = h * 2;
  const sn = Math.sin(angle * rad), cs = Math.cos(angle * rad), s = Math.sin(tilt * rad), c = Math.cos(tilt * rad);
  const zBuf = new Float32Array(sw * sh).fill(-1e6), pixels = Buffer.alloc(sw * sh * 3), scale = sw / span;
  for (let j = 0; j < pixels.length; j += 3) { pixels[j] = 245; pixels[j + 1] = 241; pixels[j + 2] = 230 }
  function project(x, y, z) {
    x -= cx; y -= cy; z -= cz;
    const u = x * cs - z * sn, d = x * sn + z * cs;
    return [sw * .5 + scale * u, sh * .5 + scale * (s * d - c * y), c * d + s * y];
  }
  function tri(a, b, d, rgb) {
    const u0 = Math.max(0, Math.ceil(Math.min(a[0], b[0], d[0]))), u1 = Math.min(sw - 1, Math.floor(Math.max(a[0], b[0], d[0])));
    const v0 = Math.max(0, Math.ceil(Math.min(a[1], b[1], d[1]))), v1 = Math.min(sh - 1, Math.floor(Math.max(a[1], b[1], d[1])));
    if (u1 < u0 || v1 < v0) return;
    const ux = b[0] - a[0], uy = b[1] - a[1], vx = d[0] - a[0], vy = d[1] - a[1], det = ux * vy - uy * vx;
    if (Math.abs(det) < .00001) return;
    for (let y = v0; y <= v1; y++)for (let x = u0; x <= u1; x++) {
      const k = ((x - a[0]) * vy - (y - a[1]) * vx) / det, l = ((y - a[1]) * ux - (x - a[0]) * uy) / det;
      if (k < -.00001 || l < -.00001 || l + k > 1.00001) continue;
      const val = a[2] + k * (b[2] - a[2]) + l * (d[2] - a[2]), i = y * sw + x;
      if (val <= zBuf[i]) continue;
      zBuf[i] = val; pixels[i * 3] = rgb[0]; pixels[i * 3 + 1] = rgb[1]; pixels[i * 3 + 2] = rgb[2];
    }
  }
  // Sample the relief at equal spacing in each view. Clip the uphill foreground in the
  // street view of Rua do Loureiro, so the thresholds are visible from the same point.
  const steps = 90;
  let last = [];
  const R = span * .8;
  for (let j = 0; j <= steps; j++) {
    const row = [];
    for (let i = 0; i <= steps; i++) {
      const u=R*(2*i/steps-1), v=Number.isFinite(depth)?(depth+R)*j/steps-R:R*(2*j/steps-1);
      const x=cx+(Number.isFinite(depth)?u*cs+v*sn:u), z=cz+(Number.isFinite(depth)?v*cs-u*sn:v);
      row.push(project(x, land(x, z) - .014, z));
      if (!i || !j || z > clipAt) continue;
      const tone = shade('#e7dec7', .985 + .014 * Math.sin(.28 * x + .04 * z));
      tri(row[i], row[i - 1], last[i - 1], tone); tri(row[i], last[i - 1], last[i], tone);
    }
    last = row;
  }
  for (const [mat, g] of parts) {
    const p = g.getAttribute('position'), n = g.getAttribute('normal');
    const at = i => project(p.getX(i), Math.max(p.getY(i), land(p.getX(i), p.getZ(i)) - .04), p.getZ(i));
    for (let i = 0; i < p.count; i += 3) {
      if ([0, 1, 2].every(j => p.getY(i + j) < land(p.getX(i + j), p.getZ(i + j)) - .06)) continue;
      const nx = n.getX(i), ny = n.getY(i), nz = n.getZ(i), direct = Math.max(0, ny * .74 + (nz * cs + nx * sn) * .36 - (nx * cs - nz * sn) * .54);
      const v = .61 + .45 * direct + .05 * ny;
      const color = shade(PALETTE[mat] || '#b7aa8c', v);
      tri(at(i), at(i + 1), at(i + 2), color);
    }
  }
  // Narrow ambient darkening at contact edges.
  for (let y = 4; y < sh - 4; y++)for (let x = 4; x < sw - 4; x++) {
    const i = y * sw + x, z = zBuf[i]; if (z < -1e5) continue;
    let occ = 0;
    for (const off of [1, -1, sw, -sw, 4, -4, 4 * sw, -4 * sw]) {
      const dz = (zBuf[i + off] - z) * scale;
      if (dz > 4 && dz < 160) occ += .037;
    }
    for (let c = 0; c < 3; c++)pixels[i * 3 + c] *= 1 - occ;
  }
  return sharp(pixels, { raw: { width: sw, height: sh, channels: 3 } }).resize(w, h).png().toBuffer();
}

const review = process.argv.includes('--315');
const manual = process.argv.includes('--56');
const later = manual || review || process.argv.includes('--1500');
const towns = [];
for (const id of (later ? ['kingdom', 'y1500'] : ['qulumriya', 'kingdom'])) {
  const town = readTown(id);
  const ground = await groundOf('public/' + id + '/dem/14');
  towns.push({ town, ground });
}
// Title, caption, field width in metres, elevation, azimuth, target (east, south, height),
// monument sites, optional parent lots in 1000, optional cut at a south coordinate.
const scenes = manual ? [
  ['Arco de Almedina', '№ 3 и 4 · сохранён угол у улицы', 21, 12, 129, -249.8, 42.6, 38.3, [], [1909607390,1966703679]],
  ['Тот же угол со двора', 'Уступ по тыльной стене соседа', 24, 43, -49, -249.8, 42.6, 37.6, [], [1909607390,1966703679]],
  ['Beco da Amoreira', '№ 6 и 7 · выход к изгибу', 26, 29, 86, -215.6, 207.5, 60.2, [], [146469909,1844742933]],
  ['Те же дома со двора', 'Уточнена граница на склоне', 33, 37, -79, -217.5, 207.5, 58.2, [], [146469909,1844742933]],
  ['Rua das Esteirinhas', '№ 23 · вход у свободного края лавки', 29, 17, 58, -226.1, 177.8, 59.8, [], [175176132,788601148]],
  ['Coruche', '№ 49 · дверь в конце заслонённого фасада', 34, 15, -107, -281.9, -116.95, 28.5, [], [1676957824,1776261744,268374679,642402710]],
  ['Rua Guilherme Moreira', '№ 43 и 44 · стык у поворота', 31, 16, 136, -150, 229.5, 79.9, [], [856956727,231635565]],
  ['Couraça de Lisboa', '№ 11 и 12 · разные уровни порогов', 26, 13, -39, -229, 239, 49.4, [], [170378038,640289212]],
] : review ? [
  ['Rua da Ilha', 'Фасады у поворота улицы', 28, 12, -121, -142, 86.5, 73.1, [], [1184739859,833913655]],
  ['Rua da Ilha со двора', 'Уступ вдоль короткого дома', 31, 44, 131, -141, 87.6, 73.1, [], [1184739859,833913655]],
  ['Travessa da Rua do Norte', 'Дома разной глубины с улицы', 34, 12, -154, -1.5, 65, 90.5, [], [581319753,1890500818]],
  ['Та же пара со двора', 'Боковая стена огибает угол соседа', 39, 38, 101, 0, 70, 91, [], [581319753,1890500818]],
  ['Pátio das Escolas', 'Пол вновь привязан к входу', 23, 12, -79, 20, 223, 94.1, [], [1803770465]],
  ['Couraça de Lisboa', 'Перепад пола до 3,80 м', 25, 16, -39, -229, 239, 49.4, [], [170378038,640289212]],
  ['Arco de Almedina', 'Пристроенные дома у поворота', 23, 38, 129, -249.8, 42.6, 38.3, [], [1909607390,1966703679]],
] : later ? [
  ['Алькасова', 'Резиденция внутри общей ограды', 181, 34, 53, -35, 155, 100, ['university']],
  ['Замок', 'Донжон и новые корпуса', 176, 29, 48, 233, 124, 108, ['castle']],
  ['Sé Velha', 'Вид с юга на собор и клуатр', 173, 34, 14, -110, 52, 91, ['se-velha']],
  ['Rua do Loureiro', 'Четыре фасада после раздела до 1185 года', 35, 10, 9, -95.5, -75, 85.5, [], [728189403,1106517115,1556049210,1793897957], -68],
  ['Rua do Cabido', 'Один двор сохранён, соседний участок разделён', 32, 33, 155, -96, -5, 71, [], [220679526,1508228832]],
  ['Те же дома с тыла', 'Вид на крыши и открытый двор', 33, 45, -23, -96, -5, 71, [], [220679526,1508228832]],
  ['Rua dos Estudos', 'Два дома объединены в один', 28, 17, 100, 177, 55, 106, [], [923160611,1870433299]],
  ['Rua dos Coutinhos', 'Один контур во всех пяти срезах', 30, 41, 126, -180, -10.5, 63.8, [], [622692327]],
] : [
  ['Галереи форума', 'От руин к епископскому двору', 126, 27, -54, 16, 6, 89, ['forum', 'sao-joao']],
  ['Резиденция на вершине', 'Общий периметр алькасара', 181, 34, 53, -35, 155, 100, ['university']],
  ['Площадь у Sé Velha', 'Одна из гипотез о месте мечети', 94, 22, -58, -110, 35, 71.5, ['se-velha']],
  ['Долина Санта-Круш', 'Предполагаемые бани и ранний монастырь', 216, 28, -62, -242, -224, 37, ['santa-cruz']],
  ['Rua Borges Carneiro', 'Два участка с сохранёнными дворами', 33, 41, 20, -43, 14.4, 74.4, [], [789921668, 1086703829]],
  ['Rua do Loureiro', 'Два широких участка разделены на четыре', 35, 10, 9, -95.5, -75, 85.5, [], [1066308798, 152529969], -68],
  ['Те же дома со двора', 'Изменение планировки и кровель', 44, 43, 201, -95, -77, 84.8, [], [1066308798, 152529969]],
];
const art = [], labels = [];
const W = 2 * w + 108, H = 224 + scenes.length * (h + 65);
for (const [j, [label, desc, span, tilt, angle, cx, cz, cy, sites, seeds = [], clipAt = Infinity]] of scenes.entries()) {
  const y = 178 + j * (h + 65);
  labels.push('<text x="44" y="' + (y - 14) + '" font-size="26" font-weight="bold">' + label + '</text><text x="' + (W - 44) + '" y="' + (y - 14) + '" font-size="21" fill="#795d44" text-anchor="end">' + desc + '   ·   ширина кадра ' + span + ' м</text>');
  for (const [idx, { town, ground }] of towns.entries()) {
    const parts = [], kh = new MeshKit();
    for (const house of town.houses) if (seeds.includes(later ? (house.plot1185?.seed ?? house.seed) : (house.plot1000?.seed ?? house.seed))) buildHouse(kh, house, town.year, 0, ground);
    if (sites.includes('castle')) for (const wall of town.walls) {
      if (wall.kind === 'castle' || wall.site === 'castle' || (wall.kind === 'town' && wall.line.some(([x,z]) => Math.hypot(x - cx, z - cz) < 70))) buildWall(kh, wall, ground, 0, town.year);
    }
    parts.push(...kh.finish());
    for (const m of town.monuments) if (sites.includes(m.site)) {
      const k = new MeshKit(), land = groundFrom(m.at, m.turn, m.floor, ground);
      MONUMENTS[m.kind](k, m, land, 0, town.year);
      for (const [mat, g] of k.finish()) parts.push([mat, g.applyMatrix4(frameOf(m.at, m.turn, m.floor))]);
    }
    if (!parts.length) throw Error(label);
    art.push({ input: await render(parts, manual ? drawnGround(ground) : ground, span, angle, tilt, cx, cz, cy, clipAt), left: 44 + idx * (w + 20), top: y });
    for (const [, g] of parts) g.dispose();
  }
}
const header = (later ? ['1185  ·  Coimbra', '1500  ·  Coimbra'] : ['1000  ·  Qulumriya', '1185  ·  Coimbra']).map((l, i) => '<text x="' + (44 + i * (w + 20) + w / 2) + '" y="106" text-anchor="middle" font-family="Georgia" font-size="32" fill="#276055">' + l + '</text>').join('');
const svg = '<svg width="' + W + '" height="' + H + '" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#fbf8ef"/><g fill="#382a20" font-family="Arial"><text x="44" y="52" font-family="Georgia" font-size="42">Коимбра  /  Площади, дворы и улицы</text><text x="' + (W - 44) + '" y="48" font-size="21" text-anchor="end" fill="#963d29">УСЛОВНАЯ РЕКОНСТРУКЦИЯ    ·    ' + (later ? '1185  /  1500' : '1000  /  1185') + '</text>' + header + labels.join('') + '<text x="44" y="' + (H - 32) + '" font-size="20" fill="#705438">В каждой паре совпадают точка наблюдения и масштаб. Выбранные здания показаны без окружающей застройки.</text></g></svg>';
const out = manual ? 'output/coimbra-1500/coimbra-1185-1500-56-views.png' : review ? 'output/coimbra-1500/coimbra-1185-1500-315-views.png' : later ? 'output/coimbra-1500/coimbra-1185-1500-views.png' : 'output/coimbra-1185/coimbra-1000-1185-views.png';
mkdirSync(later ? 'output/coimbra-1500' : 'output/coimbra-1185', { recursive: true });
await sharp(Buffer.from(svg)).composite(art).png().toFile(out);
// The shared dossier should work on a checkout without the local output/ directory.
if (later) copyFileSync(out, 'sites/coimbra-timeline/dossiers/'+out.split('/').at(-1));

// For visual inspection of individual houses, fit the same camera to the
// visible mesh in BOTH years. Do not frame each year independently.
async function closeUps() {
  const cases=readFileSync('sites/catalog/facts/coimbra-1185-1500-56.tsv','utf8')
    .trimEnd().split(/\r?\n/).slice(1).map(l=>l.split('\t'));
  if (cases.length!==56) throw Error('Run study1500.mjs first');
  const W=448,H=264,stride=H+60,width=4*(W+14)+58,height=150+14*stride+40;
  const surfaces=towns.map(t=>drawnGround(t.ground));
  for (let first=0;first<cases.length;first+=14) {
    const text=[], tiles=[];
    const caption=(x,y,size,value,color='#392d26',anchor='start')=>{
      text.push(`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}">${value}</text>`);
    };
    caption(36,51,34,'Коимбра   /   Дома '+(first+1)+'–'+(first+14)+' из 56');
    caption(width-36,49,21,'УСЛОВНАЯ РЕКОНСТРУКЦИЯ    ·    1185 / 1500','#943d2b','end');
    ['1185  ·  с улицы','1500  ·  с улицы','1185  ·  со двора','1500  ·  со двора'].forEach((label,i)=>
      caption(36+(W+14)*i+W/2,105,24,label,'#236155','middle'));
    for (let j=0;j<14;j++) {
      const [n,key,,place,,outcome,flags]=cases[first+j], y=168+j*stride;
      const models=towns.map(({town,ground},i)=>{
        const h=town.houses.find(o=>o.seed===+key),kit=new MeshKit();
        buildHouse(kit,h,town.year,0,ground);
        return {h,land:surfaces[i],parts:[...kit.finish()]};
      });
      const house=models[0].h, [x,z]=house.at;
      const spans=[];
      for (const [view,[angle,tilt]] of [[180-house.turn,15],[333-house.turn,34]].entries()) {
        const sn=Math.sin(angle*rad),cs=Math.cos(angle*rad),s=Math.sin(tilt*rad),c=Math.cos(tilt*rad);
        let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity;
        for (const {parts,land} of models) for (const [,g] of parts) {
          const p=g.getAttribute('position');
          for (let k=0;k<p.count;k++) {
            const a=p.getX(k)-x,d=p.getZ(k)-z;
            // Keep the entire visible base. Even a buried corner can
            // terminate the visible face at the ground surface.
            const v=Math.max(p.getY(k),land(x+a,z+d)-.04);
            const u=a*cs-d*sn, high=c*v-s*(a*sn+d*cs);
            l=Math.min(l,u);r=Math.max(r,u);b=Math.min(b,high);t=Math.max(t,high);
          }
        }
        const mid=(l+r)/2,span=Math.ceil(1.16*Math.max(r-l,(t-b)*W/H));
        if (!Number.isFinite(span)) throw Error('No visible mesh for '+key);
        spans.push(span);
        for (const [i,{parts,land}] of models.entries()) {
          const input=await render(parts,land,span,angle,tilt,x+mid*cs,z-mid*sn,(t+b)/(2*c),Infinity,W,H,view?Infinity:1.55);
          tiles.push({input,top:y,left:36+(view*2+i)*(W+14)});
        }
      }
      for (const model of models) for (const [,g] of model.parts) g.dispose();
      caption(36,y-14,22,'№ '+n+'    '+place+'    /    '+key);
      caption(width-36,y-14,19,(outcome==='нужна проверка'?'Открыто · '+flags:outcome==='снято'?'Замечания сняты':'Перепад объясним рельефом')+
        '      ·      ширина кадров '+spans.join(' / ')+' м','#785337','end');
    }
    caption(36,height-33,19,'Показаны только выбранные дома. Со стороны улицы передний план отсечён в 1,55 м от фасада. Масштаб одинаков внутри каждой пары.','#705438');
    const page='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'"><rect width="100%" height="100%" fill="#fbf8ef"/><g font-family="Arial">'+text.join('')+'</g></svg>';
    const path='sites/coimbra-timeline/dossiers/coimbra-1185-1500-56-'+(first/14+1)+'.png';
    await sharp(Buffer.from(page)).composite(tiles).png().toFile(path);
  }
}
if (manual) await closeUps();
