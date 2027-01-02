// The map of a Coimbra snapshot that has no old map of its own: a sheet drawn from what the snapshot is built of
// (its tiles over the relief, its town.json.gz), so it shows the very land and town that are seen. Names are in Latin, the same in every language.
// Writes public/<snapshot>/map.webp.
//
// Run after land.mjs: node --experimental-strip-types coimbra/scripts/map.mjs [snapshot …] [--to=folder]
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { VectorTile } from '@mapbox/vector-tile';
import { PbfReader } from 'pbf';
import sharp from 'sharp';
import { CITY_ORIGIN, NEAR_ZOOM as Z } from '../cities/active.ts';
import { SNAPSHOTS } from '../lib/snapshots.ts';
import { TILES_PER_AXIS as N, TILE_METRES as TILE } from '../lib/town/coordinates.ts';
import { mapFrame, mapTitle, mapWaterLabels, mapPlaceName, mapHouseFill, highlightedStreet, mapMonument } from '../cities/cartography.ts';
import { MeshKit } from '../lib/town/build.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { builtPlan } from './town/builtPlan.mjs';
import { groundOf } from './town/ground.mjs';

const out = process.argv.find((a) => a.startsWith('--to='))?.slice(5) ?? fileURLToPath(new URL('../public', import.meta.url));
const asked = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const tileOf = ([lng, la]) => { const p = la * Math.PI / 180; return [(lng + 180) / 360 * N, (1 - Math.log(Math.tan(p) + 1 / Math.cos(p)) / Math.PI) / 2 * N]; };
let SCALE, W, H, middle, u0, v0, u1, v1;
function frame({ id, sheet }) {
  const { scale, off } = mapFrame(id), home = tileOf(CITY_ORIGIN);
  SCALE = scale; W = sheet.width; H = sheet.height; middle = [home[0] + off[0] / TILE, home[1] + off[1] / TILE];
  [u0, v0] = at(-20, -20); [u1, v1] = at(W + 20, H + 20);
}
const px = (u, v) => [(u - middle[0]) * TILE / SCALE + W / 2, (v - middle[1]) * TILE / SCALE + H / 2];
const at = (x, y) => [(x - W / 2) * SCALE / TILE + middle[0], (y - H / 2) * SCALE / TILE + middle[1]];

// ---- relief ------------------------------------------------------------------
async function reliefOf(id) {
const heights = new Map(), jobs = [];
for (let y = Math.floor(v0); y <= v1; y++) for (let x = Math.floor(u0); x <= u1; x++) jobs.push(
  sharp(readFileSync(`${out}/${id}/dem/${Z}/${x}/${y}.png`)).removeAlpha().raw().toBuffer().then((b) => heights.set(`${x}/${y}`, b)));
await Promise.all(jobs);
const cell = (x, y) => { const t = heights.get(`${x >> 8}/${y >> 8}`); if (!t) return 0; const i = ((y & 255) * 256 + (x & 255)) * 3; return t[i] * 256 + t[i + 1] + t[i + 2] / 256 - 32768; };
const raw = (u, v) => { const x = u * 256 - 0.5, y = v * 256 - 0.5, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j; return (cell(i, j) * (1 - a) + cell(i + 1, j) * a) * (1 - b) + (cell(i, j + 1) * (1 - a) + cell(i + 1, j + 1) * a) * b; };
const wide = W + 2; let high = new Float32Array(wide * (H + 2));
for (let y = 0; y < H + 2; y++) for (let x = 0; x < wide; x++) high[y * wide + x] = raw(...at(x - 1, y - 1));
// a little smoothed, along the rows and then down, twice: the heights are kept in sixteenths of a metre
for (const by of [1, wide, 1, wide]) {
  const next = new Float32Array(high.length), n = 3;
  for (let m = 0; m < high.length; m++) {
    const place = by === 1 ? m % wide : Math.floor(m / wide), last = by === 1 ? wide - 1 : H + 1; let sum = 0, all = 0;
    for (let k = -n; k <= n; k++) if (place + k >= 0 && place + k <= last) { sum += high[m + k * by]; all++; }
    next[m] = sum / all;
  }
  high = next;
}
const ground = Buffer.alloc(W * H * 3);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = (y + 1) * wide + x + 1, h = high[i], dx = (high[i + 1] - high[i - 1]) / (2 * SCALE), dy = (high[i + wide] - high[i - wide]) / (2 * SCALE);
  const light = (1 + 1.7 * dx + 1.7 * dy) / Math.sqrt(1 + 2.9 * (dx * dx + dy * dy)), shade = Math.max(0.55, Math.min(1.1, 0.35 + 0.65 * light));
  const slope = Math.max(0.03, Math.hypot(dx, dy) * SCALE), line = (step) => Math.max(0, 1 - Math.abs(h / step - Math.round(h / step)) * step / slope / 0.8);
  const ink = Math.max(line(10) * 0.2, line(50) * 0.45), up = Math.min(1, Math.max(0, h - 15) / 150);
  const paper = [240 - up * 16, 228 - up * 22, 199 - up * 34];
  for (let c = 0; c < 3; c++) ground[(y * W + x) * 3 + c] = Math.max(0, Math.min(255, paper[c] * shade * (1 - ink) + [120, 82, 48][c] * ink));
}
return ground;
}

/** A town's things, metres from the city origin, in the sheet's own pixels. */
const spot = ([x, z]) => { const [fx, fy] = px(...tileOf(CITY_ORIGIN)); return [fx + x / SCALE, fy + z / SCALE]; };
const path = (line, closed) => 'M' + line.map((p) => spot(p).map((n) => n.toFixed(1)).join(' ')).join('L') + (closed ? 'Z' : '');
const block = ({ at: [x, z], turn, w, d }) => { const a = turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), p = (u, v) => [x + oz * u - ox * v, z - ox * u - oz * v]; return [p(-w / 2, 0), p(w / 2, 0), p(w / 2, d), p(-w / 2, d)]; };
// A rectangle for a ruin would fill the entire arena or courtyard. Use the same walls
// and roofs as the study, projected onto the local horizontal plane at medium detail.
function projectedPlan(m, build, year) {
  const kit = new MeshKit(), a = m.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a);
  const local = (x, z) => [m.at[0] + oz * x + ox * z, m.at[1] - ox * x + oz * z];
  build(kit, m, () => 0, 1, year);
  const faces = ['', ''];
  for (const [material, geo] of kit.finish()) {
    const p = geo.getAttribute('position'), n = geo.getAttribute('normal');
    const roof = material.startsWith('tile') ? 1 : 0;
    for (let i = 0; i < p.count; i += 3) {
      if (n.getY(i) <= 0.1) continue;
      const tri = [i, i + 1, i + 2].map(j => local(p.getX(j), p.getZ(j)));
      faces[roof] += path(tri, true);
    }
    geo.dispose();
  }
  return faces.map((d, i) => d ? `<path d="${d}" stroke="none" fill="${i ? '#7c2f24' : '#996e54'}"/>` : '').join('');
}
/** Samples of the plan to a pixel of the sheet, each way. */
const FINE = 2;
/** The buildings drawn one by one, with a dark line round them: a picture of the size of the sheet. */
async function buildings(monuments, year, folder) {
  const w = W * FINE, h = H * FINE, mask = builtPlan(monuments, year, { builders: MONUMENTS, ground: await groundOf(folder), w, h, samples: (FINE / SCALE) ** 2, spot: (p) => spot(p).map((v) => v * FINE) }), ink = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (!mask[i]) continue;
    const edge = !x || !y || x === w - 1 || y === h - 1 || !mask[i - 1] || !mask[i + 1] || !mask[i - w] || !mask[i + w];
    ink.set(edge ? [75, 31, 23, 255] : [124, 47, 36, 255], i * 4);
  }
  const png = await sharp(ink, { raw: { width: w, height: h, channels: 4 } }).resize(W, H, { kernel: 'cubic' }).png().toBuffer();
  return `<image width="${W}" height="${H}" href="data:image/png;base64,${png.toString('base64')}"/>`;
}
async function drawTown(file, year) {
  if (!existsSync(file)) return { map: '', names: '', any: false };
  const town = JSON.parse(gunzipSync(readFileSync(file)).toString()), taken = [];
  const ways = town.streets.slice().sort((a,b) => Number(highlightedStreet(a.id)) - Number(highlightedStreet(b.id))).map((s) => s.kind === 'square' ? `<path d="${path(s.line, true)}" fill="#f3e9d0"/>` : `<path d="${path(s.line)}" fill="none" stroke="${highlightedStreet(s.id) ? '#b65341' : s.kind === 'bridge' ? '#7d6a50' : '#f3e9d0'}" stroke-width="${Math.max(1.6, s.width / SCALE).toFixed(1)}" stroke-linejoin="round" stroke-linecap="${s.kind === 'bridge' ? 'butt' : 'round'}"/>`).join('');
  const houses = town.houses.map((h) => {
    const outline = path(h.outline ?? block(h), true);
    if (!h.courts) return `<path d="${outline}"/>`;
    return `<path fill-rule="evenodd" d="${outline}${h.courts.rings.map(r => path(r, true)).join('')}"/>`;
  }).join('');
  const walls = town.walls.filter((w) => w.kind !== 'garden').map((w) => `<path d="${path(w.line, w.closed)}" stroke-width="${w.kind === 'aqueduct' ? 1.6 : (6 / SCALE).toFixed(1)}"${w.kind === 'aqueduct' ? ' stroke-dasharray="7 4"' : ''}/>`
    + w.towers.map((t) => { const [x, y] = spot(t.at), r = Math.max(2.5, t.size / SCALE / 2); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#5a4632"/>`; }).join('')).join('');
  const plain = [], large = town.monuments.map((m) => {
    const { outline, build, fill } = mapMonument(year, m.kind, m.id);
    if (outline) return `<path d="${path(m.outline, true)}" fill="#809768" stroke="#fcf5df"/>`;
    if (build) return projectedPlan(m, build, year);
    if (!fill) { plain.push(m); return ''; }
    return `<path d="${path(block({ ...m, w: m.size[0], d: m.size[1] }), true)}" fill="${fill}"/>`;
  }).join('') + (plain.length ? await buildings(plain, year, file.replace(/town\.json\.gz$/, `dem/${Z}`)) : '');
  // names in the language of the land, the larger buildings first, none over another
  const names = town.monuments.filter((m) => m.sign != null && mapPlaceName(m.id)).sort((a, b) => b.size[0] * b.size[1] - a.size[0] * a.size[1]).map((m) => {
    const [x, y] = spot(block({ ...m, w: m.size[0], d: m.size[1] }).reduce((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4], [0, 0])), word = mapPlaceName(m.id), w = word.length * 8.2 + 12;
    const place = [[x + 12, y + 6], [x - w - 4, y + 6], [x - w / 2, y - 14], [x - w / 2, y + 26]].find(([l, b]) => l > 30 && l + w < W - 30 && !taken.some((t) => l < t[2] && l + w > t[0] && b - 17 < t[3] && b + 5 > t[1]));
    if (!place) return '';
    taken.push([place[0], place[1] - 17, place[0] + w, place[1] + 5]);
    return `<text x="${place[0].toFixed(1)}" y="${place[1].toFixed(1)}">${word.replace(/&/g, '&amp;')}</text>`;
  }).join('');
  const any = town.houses.length + town.monuments.length > 0;
  return { any, names, map: `${ways}<g fill="${mapHouseFill(year)}" stroke="#6e4330" stroke-width="0.6">${houses}</g><g fill="none" stroke="#5a4632" stroke-linejoin="round">${walls}</g><g fill="#7c2f24" stroke="#4b1f17" stroke-width="1">${large}</g>` };
}

for (const snapshot of SNAPSHOTS) {
  const { id, year } = snapshot;
  if (asked.length ? !asked.includes(id) : !existsSync(`${out}/${id}/dem`)) continue;
  frame(snapshot);
  const ground = await reliefOf(id), town = await drawTown(`${out}/${id}/town.json.gz`, year);
  // ---- what the tiles have --------------------------------------------------
  const shapes = { wood: '', earth: '', marsh: '', water: '' };
  for (let y = Math.floor(v0); y <= v1; y++) for (let x = Math.floor(u0); x <= u1; x++) {
    const file = `${out}/${id}/${Z}/${x}/${y}.pbf`;
    if (!existsSync(file)) continue;
    const tile = new VectorTile(new PbfReader(new Uint8Array(readFileSync(file))));
    for (const [name, layer] of Object.entries(tile.layers)) for (let i = 0; i < layer.length; i++) {
      const f = layer.feature(i), kind = name === 'water' ? 'water' : { wood: 'wood', greenfield: 'earth', wetland: 'marsh' }[f.properties.class];
      if (!kind || f.type !== 3) continue;
      // (a path of its own each: neighbours lap over at the tiles' edges, which in one path would cut both out)
      shapes[kind] += `<path fill-rule="evenodd" d="${f.loadGeometry().map((ring) => 'M' + ring.map((p) => px(x + p.x / f.extent, y + p.y / f.extent).map((n) => n.toFixed(1)).join(' ')).join('L') + 'Z').join('')}"/>`;
    }
  }
  const [fx, fy] = px(...tileOf(CITY_ORIGIN)), round = SCALE > 2 ? 500 : 200, bar = round / SCALE;
  const font = 'font-family="Georgia, serif" fill="#4b3420"';
  const sheet = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs><pattern id="t" width="17" height="15" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="2.6" fill="#5d7444"/><circle cx="13" cy="12" r="2.2" fill="#5d7444"/></pattern>
    <pattern id="m" width="26" height="14" patternUnits="userSpaceOnUse"><path d="M3 5h9M15 11h8" stroke="#55808a" stroke-width="1.4"/></pattern></defs>
    <g fill="#b98f58" opacity="0.3">${shapes.earth}</g><g fill="url(#m)">${shapes.marsh}</g>
    <g fill="#7f9660" opacity="0.32">${shapes.wood}</g><g fill="url(#t)" opacity="0.62">${shapes.wood}</g>
    <g fill="#8fb4bd">${shapes.water}</g>
    ${town.map}<g font-family="Georgia, serif" font-size="16" fill="#33221a" stroke="#fbf3df" stroke-width="3.5" paint-order="stroke" stroke-linejoin="round">${town.names}</g>
    ${town.any ? '' : `<circle cx="${fx}" cy="${fy}" r="9" fill="#a33b26" stroke="#fff7e4" stroke-width="2.5"/>`}
    <g ${font}><text x="60" y="92" font-size="50" letter-spacing="9" stroke="#fbf3df" stroke-width="6" paint-order="stroke">${mapTitle(year)}</text><text x="62" y="126" font-size="27" letter-spacing="2">${year}</text>
    ${mapWaterLabels(year).map(({ at, angle, text }) => `<text font-size="30" font-style="italic" letter-spacing="7" fill="#2f5f6d" transform="translate(${px(...tileOf(at)).join(' ')}) rotate(${angle})">${text}</text>`).join('')}
    <path d="M${W - 70} 118V52m-11 20l11-22l11 22" fill="none" stroke="#4b3420" stroke-width="3"/><text x="${W - 70}" y="146" font-size="24" text-anchor="middle">N</text>
    <path d="M56 ${H - 62}v10h${bar}v-10" fill="none" stroke="#4b3420" stroke-width="3"/><text x="${56 + bar / 2}" y="${H - 72}" font-size="24" text-anchor="middle">${round} m</text></g>
    <rect x="14" y="14" width="${W - 28}" height="${H - 28}" fill="none" stroke="#4b3420" stroke-width="2.5"/><rect x="21" y="21" width="${W - 42}" height="${H - 42}" fill="none" stroke="#4b3420"/></svg>`;
  const file = `${out}/${id}/map.webp`;
  await sharp(ground, { raw: { width: W, height: H, channels: 3 } }).composite([{ input: Buffer.from(sheet) }]).webp({ quality: 86 }).toFile(file);
  console.log(file, `${W}×${H}`, Math.round(readFileSync(file).length / 1024), 'KB;', Object.entries(shapes).map(([k, d]) => `${k} ${d.split('<path').length - 1}`).join(', '));
}
