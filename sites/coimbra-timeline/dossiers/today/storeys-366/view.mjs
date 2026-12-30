// TOWN=path/town.json.gz node --experimental-strip-types view.mjs out.png ID…   Two walls of each house in 2026, seen square on from the street or yard, with its neighbours and the ground. The walls are the two longest free ones, or ID:edge,edge.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import sharp from 'sharp';
import { MeshKit } from '../../../../../lib/town/build.ts';
import { buildHouse } from '../../../../../lib/town/houses.ts';
import { PALETTE } from '../../../../../lib/town/palette.ts';
import { groundOf } from '../../../../../scripts/town/ground.mjs';
import { camera, rgb } from '../../../../../scripts/town/raster.mjs';
const [out, ...ids] = process.argv.slice(2);
const houses = JSON.parse(gunzipSync(readFileSync(process.env.TOWN))).houses, ground = await groundOf('public/today/dem/14', 1450);
// ROWS=file lays survey rows over the town, as present.mjs does, to look at an edit before baking.
if (process.env.ROWS) for (const r of JSON.parse(readFileSync(process.env.ROWS, 'utf8'))) { const h = houses.find(v => v.seed === r.seed); if (h && !h.front && r.facade) { delete h.lidar; h.floors = r.floors ?? h.floors; h.front = { ...r.facade, profile: r.profile }; } }
const seeds = new Map(readFileSync(new URL('../alta-storeys-341/cards.tsv', import.meta.url), 'utf8').split('\n').slice(1).map(l => l.split('\t')).filter(c => c[5]).map(c => [c[4], +c[5]]));
const W = 540, H = 540, tiles = [];
const inside = (x, z, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
for (const arg of ids) {
  const [id, pick] = arg.split(':'), h = houses.find(v => v.seed === seeds.get(id)), r = h.outline;
  const near = houses.filter(v => Math.hypot(v.at[0] - h.at[0], v.at[1] - h.at[1]) < 40 && v.outline);
  const walls = r.map(([x, z], i) => { const [a, b] = r[(i + 1) % r.length], l = Math.hypot(a - x, b - z), m = [(x + a) / 2, (z + b) / 2]; let n = [(b - z) / l, (x - a) / l]; if (inside(m[0] + n[0] * .3, m[1] + n[1] * .3, r)) n = [-n[0], -n[1]];
    let free = 0; while (free < 14 && !near.some(v => inside(m[0] + n[0] * (free + .8), m[1] + n[1] * (free + .8), v.outline))) free++; return { i, l, m, n, free }; });
  const show = pick ? pick.split(',').map(i => walls[+i]) : walls.filter(w => w.free > 1).sort((a, b) => b.l * Math.min(b.free, 6) - a.l * Math.min(a.free, 6)).slice(0, 2);
  console.log(id, 'floor', h.floor, 'walls', walls.map(w => `${w.i}: l${w.l.toFixed(1)} free${w.free} g${ground(w.m[0] + w.n[0], w.m[1] + w.n[1]).toFixed(1)}`).join(' | '));
  const all = near.map(v => { const kit = new MeshKit(), lists = []; buildHouse(kit, v, 2026, 0, ground);
    for (const [key, g] of kit.finish()) { const p = g.getAttribute('position'), ix = g.getIndex(), n = ix ? ix.count : p.count, l = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const k = ix ? ix.getX(i) : i; l.set([p.getX(k), p.getY(k), p.getZ(k)], i * 3); } lists.push([l, rgb(PALETTE[key] ?? '#ff00ff')]); } return { v, lists }; });
  const land = []; for (let x = Math.floor(h.at[0]) - 30; x < h.at[0] + 30; x++) for (let z = Math.floor(h.at[1]) - 30; z < h.at[1] + 30; z++) { const p = (a, b) => [a, ground(a, b) - .03, b]; land.push(...p(x, z), ...p(x, z + 1), ...p(x + 1, z + 1), ...p(x, z), ...p(x + 1, z + 1), ...p(x + 1, z)); }
  for (const w of show) {
    // Houses standing between the eye and the wall are left out, so a narrow lane does not hide it.
    const d = 15, eye = [w.m[0] + w.n[0] * d, w.m[1] + w.n[1] * d], front = v => v !== h && v.outline.every(([x, z]) => (x - w.m[0]) * w.n[0] + (z - w.m[1]) * w.n[1] > .6);
    const y = ground(w.m[0] + w.n[0], w.m[1] + w.n[1]);
    const c = camera({ eye: [eye[0], y + 6, eye[1]], aim: [w.m[0], y + 5.4, w.m[1]], fov: 62, width: W, height: H, haze: 1e6 });
    c.see(land.filter((_, i) => { const t = Math.floor(i / 9) * 9; return (land[t] - w.m[0]) * w.n[0] + (land[t + 2] - w.m[1]) * w.n[1] < 5; }), [150, 145, 135]);
    for (const q of all) if (!front(q.v)) for (const [l, k] of q.lists) c.see(l, k);
    const label = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="20"><rect width="${W}" height="20" fill="#fff"/><text x="5" y="15" font-family="Arial" font-size="13">${id} · wall ${w.i} · ${h.floors} storeys baked · ground ${y.toFixed(1)}</text></svg>`);
    tiles.push(await sharp(Buffer.from(c.pixels.buffer), { raw: { width: W, height: H, channels: 3 } }).composite([{ input: label, left: 0, top: 0 }]).png().toBuffer());
  }
}
const cols = Math.min(4, tiles.length);
await sharp({ create: { width: cols * (W + 4), height: Math.ceil(tiles.length / cols) * (H + 4), channels: 3, background: '#fff' } }).composite(tiles.map((input, i) => ({ input, left: i % cols * (W + 4), top: Math.floor(i / cols) * (H + 4) }))).png().toFile(out);
