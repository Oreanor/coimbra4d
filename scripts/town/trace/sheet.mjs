// Lays an old plan or today's map on the metres of the town and draws the streets and quarters over it, to trace by and to check.
//   node --experimental-strip-types scripts/town/trace/sheet.mjs --out=a.png --box=x0,z0,x1,z1 [--px=2: pixels a metre] [--plan=picture --fit=magne|baedeker|alarcao|mantas] [--wide=1246: the width the fit was made at]
//     [--osm=osm.json: today's houses and ways] [--year=1500: our streets and quarters of that year] [--names] [--thin: streets as their middle lines only] [--things: the named buildings of that year with their fronts, and the gates] [--grid=50] [--relief=folder: its contours] [--houses: the houses plots.mjs sets on them, on that relief]
import { existsSync, readFileSync } from 'node:fs';
import sharp from 'sharp';
import { cityIn } from '../../../lib/town/city.ts';
import { readCity, townOf } from '../bake.mjs';
import { groundOf } from '../ground.mjs';
import { SHEETS, laid } from './fits.mjs';

const option = (name, or) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? or, has = (name) => process.argv.includes(`--${name}`);
const [x0, z0, x1, z1] = option('box').split(',').map(Number), k = Number(option('px', 2)), W = Math.round((x1 - x0) * k), H = Math.round((z1 - z0) * k), grid = Number(option('grid', 50));
const X = (x) => ((x - x0) * k).toFixed(1), Z = (z) => ((z - z0) * k).toFixed(1), path = (line) => line.map(([x, z], i) => `${i ? 'L' : 'M'}${X(x)} ${Z(z)}`).join(''), near = (line) => line.some(([x, z]) => x > x0 - 60 && x < x1 + 60 && z > z0 - 60 && z < z1 + 60);
let base = await sharp({ create: { width: W, height: H, channels: 3, background: '#fbfaf6' } }).png().toBuffer();
const plan = option('plan');
if (plan) {
  const { back, off, scale } = laid(SHEETS[option('fit')]), { data, info } = await sharp(plan).removeAlpha().toColourspace('srgb').raw().toBuffer({ resolveWithObject: true }), by = info.width / Number(option('wide', info.width)), pixels = Buffer.alloc(W * H * 3, 250);
  console.log(`${option('fit')}: ${scale.toFixed(3)} m a pixel, off ${off.mean.toFixed(1)} m, worst ${off.worst.toFixed(1)}`);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const [u, v] = back([x0 + (i + 0.5) / k, z0 + (j + 0.5) / k]), a = u * by - 0.5, b = v * by - 0.5, p = Math.floor(a), q = Math.floor(b), s = a - p, t = b - q;
    if (p < 0 || q < 0 || p + 1 >= info.width || q + 1 >= info.height) continue;
    for (let c = 0; c < 3; c++) { const at = (m, n) => data[((q + n) * info.width + p + m) * info.channels + c]; pixels[(j * W + i) * 3 + c] = (at(0, 0) * (1 - s) + at(1, 0) * s) * (1 - t) + (at(0, 1) * (1 - s) + at(1, 1) * s) * t; }
  }
  base = await sharp(pixels, { raw: { width: W, height: H, channels: 3 } }).png().toBuffer();
}
const svg = [];
if (option('osm')) {
  const map = JSON.parse(readFileSync(option('osm'), 'utf8')), flat = !plan;
  if (flat) for (const w of map.water) if (near(w.line) || w.line.length > 20) svg.push(`<path d="${path(w.line)}Z" fill="#cfe0e6"/>`);
  for (const h of map.houses) if (near(h)) svg.push(`<path d="${path(h)}Z" fill="${flat ? '#e6dfd2' : 'none'}" stroke="${flat ? '#cbbfa8' : '#1c54d8'}" stroke-width="${flat ? 0.6 : 0.9}"/>`);
  if (flat) for (const w of map.ways) if (near(w.line)) svg.push(`<path d="${path(w.line)}" fill="none" stroke="#9aa7b5" stroke-width="1"/>`);
  if (has('names')) { const said = new Set(); for (const n of map.names) { if (!n.name || !near(n.line)) continue; const m = n.line[n.line.length >> 1], key = n.name + Math.round(m[0] / 80) + Math.round(m[1] / 80); if (said.has(key) || m[0] < x0 || m[0] > x1 || m[1] < z0 || m[1] > z1) continue; said.add(key); svg.push(`<text x="${X(m[0])}" y="${Z(m[1])}" font-size="9" fill="#234">${n.name.replace(/&/g, '&amp;')}</text>`); } }
}
if (option('relief')) {
  const h = await groundOf(option('relief')), step = 6;
  for (let x = x0; x < x1; x += step) for (let z = z0; z < z1; z += step) { const c = [h(x, z), h(x + step, z), h(x + step, z + step), h(x, z + step)], at = [[x, z], [x + step, z], [x + step, z + step], [x, z + step]]; for (let l = Math.ceil(Math.min(...c) / 5) * 5; l <= Math.max(...c); l += 5) { const cut = []; for (let e = 0; e < 4; e++) { const f = (e + 1) % 4; if ((c[e] < l) !== (c[f] < l)) { const t = (l - c[e]) / (c[f] - c[e]); cut.push([at[e][0] + (at[f][0] - at[e][0]) * t, at[e][1] + (at[f][1] - at[e][1]) * t]); } } if (cut.length >= 2) svg.push(`<path d="${path(cut.slice(0, 2))}" stroke="${l % 25 ? '#c9a77a' : '#8a5a20'}" stroke-width="${l % 25 ? 0.6 : 1.2}"/>`); } }
}
const year = option('year');
if (year && has('houses')) {
  const { houses } = townOf(readCity(), Number(year), await groundOf(option('relief'))), shade = ['#e9dcc3', '#e3cfa9', '#dcbd8c', '#cfa267', '#bd8447'];
  for (const h of houses) {
    const a = h.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), at = (u, v) => [h.at[0] + oz * u - ox * v, h.at[1] - ox * u - oz * v], ring = h.outline ?? [at(-h.w / 2, 0), at(h.w / 2, 0), at(h.w / 2, h.d), at(-h.w / 2, h.d)]; if (!near(ring)) continue;
    svg.push(`<path d="${path(ring)}Z" fill="${shade[Math.min(4, h.floors - 1)]}" stroke="#6b5535" stroke-width="0.6"/><path d="${path([at(-h.w / 2, 0), at(h.w / 2, 0)])}" stroke="#8a2f10" stroke-width="1.4"/>`);
  }
  console.log(`${year}: ${houses.length} houses, ${[1, 2, 3, 4, 5].map((n) => houses.filter((h) => (n < 5 ? h.floors === n : h.floors >= n)).length).join(' ')} of 1 2 3 4 5+ floors`);
}
if (year) {
  const read = (name) => { const f = new URL(`../../../data/${name}.json`, import.meta.url); return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : []; };
  const now = cityIn({ streets: read('streets'), quarters: read('quarters'), walls: read('walls'), monuments: read('monuments') }, Number(year)), tint = { town: '#c0392b', loose: '#e08a1e', farms: '#3f8f46' }, ink = { road: '#7a4a12', street: '#b4231f', lane: '#d2691e', steps: '#8e2bb0', square: '#0a7a6a', bridge: '#1747b0' };
  for (const q of has('thin') ? [] : now.quarters) if (near(q.outline)) { svg.push(`<path d="${path(q.outline)}Z" fill="${tint[q.kind]}" fill-opacity="0.10" stroke="${tint[q.kind]}" stroke-dasharray="6 4" stroke-width="1.6"/>`); const m = [0, 1].map((i) => q.outline.reduce((s, p) => s + p[i], 0) / q.outline.length); svg.push(`<text x="${X(m[0])}" y="${Z(m[1])}" font-size="13" font-weight="bold" text-anchor="middle" fill="${tint[q.kind]}">${q.id} ${q.built}</text>`); }
  for (const w of now.walls) if (near(w.line)) svg.push(`<path d="${path(w.line)}${w.closed ? 'Z' : ''}" fill="none" stroke="#111" stroke-width="2.5"/>`);
  if (has('things')) {
    for (const m of now.monuments) {
      const a = m.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), [w, d] = m.size, at = (u, v) => [m.at[0] + oz * u - ox * v, m.at[1] - ox * u - oz * v], ring = [at(-w / 2, 0), at(w / 2, 0), at(w / 2, d), at(-w / 2, d)]; if (!near(ring)) continue;
      svg.push(`<path d="${path(ring)}Z" fill="#7a3fb0" fill-opacity="0.22" stroke="#5a1f90" stroke-width="1.2"/><path d="${path(ring.slice(0, 2))}" stroke="#5a1f90" stroke-width="3"/><text x="${X((ring[0][0] + ring[2][0]) / 2)}" y="${Z((ring[0][1] + ring[2][1]) / 2)}" font-size="10" text-anchor="middle" fill="#3a0070">${m.id}</text>`);
    }
    for (const w of now.walls) for (const g of w.gates) svg.push(`<circle cx="${X(g.at[0])}" cy="${Z(g.at[1])}" r="${Math.max(3, g.width / 2 * k).toFixed(1)}" fill="none" stroke="#e0008a" stroke-width="2"/>`);
  }
  for (const s of now.streets) if (near(s.line)) { svg.push(s.kind === 'square' ? `<path d="${path(s.line)}Z" fill="${ink.square}" fill-opacity="${has('thin') ? 0 : 0.25}" stroke="${ink.square}" stroke-width="1.2"/>` : has('thin') ? `<path d="${path(s.line)}" fill="none" stroke="${ink[s.kind]}" stroke-width="2"/>` : `<path d="${path(s.line)}" fill="none" stroke="${ink[s.kind]}" stroke-opacity="0.6" stroke-width="${Math.max(1.5, s.width * k).toFixed(1)}" stroke-linejoin="round"/><path d="${path(s.line)}" fill="none" stroke="#000" stroke-width="0.7"${s.trust === 'guess' ? ' stroke-dasharray="4 3"' : ''}/>`); if (has('names')) { const m = s.line[s.line.length >> 1]; svg.push(`<text x="${X(m[0])}" y="${Z(m[1])}" font-size="10" fill="#000">${s.id}</text>`); } }
  console.log(`${year}: ${now.streets.length} streets, ${now.quarters.length} quarters`);
}
for (let x = Math.ceil(x0 / grid) * grid; x <= x1; x += grid) svg.push(`<path d="M${X(x)} 0V${H}" stroke="#2563c9" stroke-opacity="${x % 100 ? 0.25 : 0.55}" stroke-width="0.8"/><text x="${X(x)}" y="11" font-size="11" fill="#0b2f8a">${x}</text>`);
for (let z = Math.ceil(z0 / grid) * grid; z <= z1; z += grid) svg.push(`<path d="M0 ${Z(z)}H${W}" stroke="#2563c9" stroke-opacity="${z % 100 ? 0.25 : 0.55}" stroke-width="0.8"/><text x="1" y="${Z(z)}" font-size="11" fill="#0b2f8a">${z}</text>`);
await sharp(base).composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="Arial">${svg.join('')}</svg>`) }]).toFile(option('out'));
