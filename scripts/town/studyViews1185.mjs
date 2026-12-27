// Orthographic inspection of the same meshes as the live timeline. From the project root:
// node --experimental-strip-types scripts/town/studyViews1185.mjs
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';
import { frameOf, groundFrom, MeshKit } from '../../lib/town/build.ts';
import { PALETTE } from '../../lib/town/palette.ts';
import { buildHouse } from '../../lib/town/houses.ts';
import { MONUMENTS } from '../../lib/town/monuments/index.ts';
import { groundOf } from './ground.mjs';
import { readTown } from './studyPlans.mjs';

sharp.concurrency(1);
const shade = (hex, k) => [1, 3, 5].map(i => Math.min(255, parseInt(hex.slice(i, i + 2), 16) * k));
const rad = Math.PI / 180;
const w = 760, h = 408, sw = w * 2, sh = h * 2;
function render(parts, land, span, angle, tilt, cx, cz, cy, clipAt) {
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
      const x = cx + R * (2 * i / steps - 1), z = cz + R * (2 * j / steps - 1);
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

const towns = [];
for (const id of ['qulumriya', 'kingdom']) {
  const town = readTown(id);
  const ground = await groundOf('public/' + id + '/dem/14');
  towns.push({ town, ground });
}
// Title, caption, field width in metres, elevation, azimuth, target (east, south, height),
// monument sites, optional parent lots in 1000, optional cut at a south coordinate.
const scenes = [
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
    for (const house of town.houses) if (seeds.includes(house.plot1000?.seed ?? house.seed)) buildHouse(kh, house, town.year, 0, ground);
    parts.push(...kh.finish());
    for (const m of town.monuments) if (sites.includes(m.site)) {
      const k = new MeshKit(), land = groundFrom(m.at, m.turn, m.floor, ground);
      MONUMENTS[m.kind](k, m, land, 0, town.year);
      for (const [mat, g] of k.finish()) parts.push([mat, g.applyMatrix4(frameOf(m.at, m.turn, m.floor))]);
    }
    if (!parts.length) throw Error(label);
    art.push({ input: await render(parts, ground, span, angle, tilt, cx, cz, cy, clipAt), left: 44 + idx * (w + 20), top: y });
    for (const [, g] of parts) g.dispose();
  }
}
const header = ['1000  ·  Qulumriya', '1185  ·  Coimbra'].map((l, i) => '<text x="' + (44 + i * (w + 20) + w / 2) + '" y="106" text-anchor="middle" font-family="Georgia" font-size="32" fill="#276055">' + l + '</text>').join('');
const svg = '<svg width="' + W + '" height="' + H + '" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#fbf8ef"/><g fill="#382a20" font-family="Arial"><text x="44" y="52" font-family="Georgia" font-size="42">Коимбра  /  Площади, дворы и улицы</text><text x="' + (W - 44) + '" y="48" font-size="21" text-anchor="end" fill="#963d29">УСЛОВНАЯ РЕКОНСТРУКЦИЯ    ·    1000  /  1185</text>' + header + labels.join('') + '<text x="44" y="' + (H - 32) + '" font-size="20" fill="#705438">В каждой паре совпадают точка наблюдения и масштаб. Выбранные здания показаны без окружающей застройки.</text></g></svg>';
const out = 'output/coimbra-1185/coimbra-1000-1185-views.png';
mkdirSync('output/coimbra-1185', { recursive: true });
await sharp(Buffer.from(svg)).composite(art).png().toFile(out);
