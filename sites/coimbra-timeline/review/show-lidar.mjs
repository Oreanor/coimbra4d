// Run from the repository root after lidar_grid.py. Project the same square
// onto the DGT orthoimage, the four survey classes and the OSM courtyard.
import { readFileSync as read } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import sharp from 'sharp';

const cache = 'node_modules/.cache/coimbra-lidar/';
const { houses } = JSON.parse(read('data/courts.json'));
const town = JSON.parse(gunzipSync(read('public/today/town.json.gz')));
const [roof, ground, canopy, low] = ['roof', 'ground', 'canopy', 'low'].map(name => {
  const b = read(cache + name + '.bin');
  if (b.length !== 5200 * 6200 * 2) throw new Error('Rebuild lidar_grid.py');
  return new Uint16Array(b.buffer, b.byteOffset, b.length / 2);
});
const width = 1090, height = 975, size = 226, layers = [];
const svg = (w, h, body) => Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '">' + body + '</svg>');
const label = (x, y, text, px, bold = false, color = '#143a37') =>
  '<text font-family="Arial, sans-serif" font-size="' + px + '" font-weight="' + (bold ? 'bold' : 'normal') + '" fill="' + color + '" x="' + x + '" y="' + y + '">' + text + '</text>';
let words = label(34, 49, 'Коимбра   /   Что скрыто внутри дома', 35, true);
words += label(34, 94, 'Ортофото 2025', 20, true) + label(274, 94, 'LiDAR 2024', 20, true);
words += label(535, 94, 'Голубая линия обводит внутренний контур здания', 19, false, '#48605d');
const examples = [
  [116, 'Двор в глубокой тени', '89 % ячеек внутри контура содержат точки земли.', 'Медианная отметка земли — 95 м, крыши — 112 м.', 'В крыше появился сквозной проём.'],
  [8497, 'Терраса над первым этажом', 'Во всех 1 089 ячейках внутри видна постройка.', 'Её поверхность на 4,4 м выше уровня входа.', 'Подняли пол и убрали два предполагаемых дерева.'],
  [197, 'Зелёный двор под кронами', 'В половине ячеек есть высокая растительность.', 'На ортофото она почти сливается с тенью.', 'В модели здесь три дерева.']
];
for (const [row, [no, title, ...lines]] of examples.entries()) {
  const { seed, rings: [ring] } = houses.find(h => h.no === no);
  const house = town.houses.find(h => h.seed === seed);
  const xs = ring.map(p => p[0]), zs = ring.map(p => p[1]);
  const west = Math.min(...xs), north = Math.min(...zs), east = Math.max(...xs), south = Math.max(...zs);
  const d = Math.ceil(Math.max(east-west, south-north) + 15);
  const x = Math.floor((west + east - d) / 2), z = Math.floor((north + south - d) / 2), top = 112 + row * 245;
  const points = ring.map(([a,b]) => [(a-x)*size/d,(b-z)*size/d].join(',')).join(' ');
  const border = svg(size, size, '<polygon fill="none" stroke="#55efff" stroke-width="1.8" points="' + points + '"/>');
  const tiles = [];
  for (let i=Math.floor(x/925); i*925<x+d; i++) for (let j=Math.floor(z/925); j*925<z+d; j++) {
    const u = i*925, v = j*925, a = Math.max(u,x), b = Math.max(v,z);
    const input = await sharp('sites/coimbra-timeline/library/today26-dgt-ortos/2025-' + (i+2) + (j+2) + '.img')
      .extract({ left: (a-u)*2, top: (b-v)*2, width: (Math.min(u+925,x+d)-a)*2, height: (Math.min(v+925,z+d)-b)*2 })
      .png().toBuffer();
    tiles.push({ left: (a-x)*2, top: (b-z)*2, input });
  }
  const ortho = sharp(await sharp({ create: { width: d*2, height: d*2, channels: 3, background: '#fff' } })
    .composite(tiles).png().toBuffer());
  const rgb = Buffer.alloc(d*d*3);
  for (let k=0; k<d*d; k++) {
    const cell = (z+3000+Math.floor(k/d))*5200 + x+2200+k%d;
    const rise = Math.max(0, Math.min(150, Math.round((roof[cell]/100-house.floor)*8)));
    const color = canopy[cell] ? [23,134,74] : low[cell] ? [141,184,69] : roof[cell] ?
      [103+rise,56+rise*.49,43] : ground[cell] ? [235,224,205] : [50,58,68];
    rgb.set(color, k*3);
  }
  const scan = sharp(rgb, { raw: { width: d, height: d, channels: 3 } });
  for (const [col, frame] of [ortho, scan].entries()) {
    const input = await frame.resize(size, size, { kernel: col ? 'nearest' : 'lanczos3' }).composite([{ input: border }]).png().toBuffer();
    layers.push({ input, left: 34 + col * 240, top });
  }
  words += label(535, top+43, title, 26, true);
  words += label(535, top+78, 'Дом ' + no + '    /    ширина фрагмента ' + d + ' м', 17, false, '#5c716e');
  lines.forEach((s, k) => { words += label(535, top+122+k*30, s, 20, k === 2); });
}
for (const [x, color, name] of [[34, '#c2642b', 'постройки'],[229,'#ebe0cd','земля'],[377,'#17864a','кроны'],[532,'#8db845','низкая зелень'],[776,'#323a44','нет данных']]) {
  words += '<rect x="' + x + '" y="866" width="21" height="21" fill="' + color + '"/>' + label(x+31,883,name,19);
}
words += label(34, 934, 'DGT, Portugal 3D и ортофото 2025 (CC BY 4.0)     •     Контуры © участники OpenStreetMap (ODbL)', 17, false, '#48605d');
layers.push({ left: 0, top: 0, input: svg(width, height, words) });
await sharp({ create: { width, height, channels: 3, background: '#f7f8f5' } })
  .composite(layers).png().toFile('sites/coimbra-timeline/review/lidar-comparison.png');
