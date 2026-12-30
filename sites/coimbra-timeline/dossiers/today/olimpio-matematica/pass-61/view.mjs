// node --experimental-strip-types view.mjs out.png set [--before]   Street views of Rua da Matemática in 2026, without a rebuild:
// TOWN=path renders a freshly baked town as it is. Otherwise the kept snapshot with the facades of data-in/olimpio-matematica-2026.json laid over it. Eye heights are over the ground.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import sharp from 'sharp';
import { MeshKit } from '../../../../../../lib/town/build.ts';
import { buildHouse } from '../../../../../../lib/town/houses.ts';
import { PALETTE } from '../../../../../../lib/town/palette.ts';
import { groundOf } from '../../../../../../scripts/town/ground.mjs';
import { camera, rgb } from '../../../../../../scripts/town/raster.mjs';
const [out, set] = process.argv.slice(2), before = process.argv.includes('--before');
const read = f => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const town = JSON.parse(gunzipSync(readFileSync(process.env.TOWN ?? 'public/today/town.json.gz')));
const data = new Map(read('../../../../data-in/olimpio-matematica-2026.json').map(r => [r.seed, r]));
const views = read('cameras.json')[set], ground = await groundOf('public/today/dem/14', 1450);
const near = town.houses.filter(h => h.at[0] > -75 && h.at[0] < 65 && h.at[1] > -140 && h.at[1] < -45);
const lists = [], even = new Set([563547266, 26702823, 1405632120, 900169859, 2139768016, 1391936403, 825473963, 468235331, 979818846, 1030077627, 1664367817]);
if (set === 'elevation') near.splice(0, near.length, ...near.filter(h => even.has(h.seed))); // the even row without the houses across the street
for (const h0 of near) {
  const r = data.get(h0.seed), h = process.env.TOWN ? h0 : r?.facade && !before ? { ...h0, ...(r.floors ? { floors: r.floors } : {}), front: { ...r.facade, profile: r.profile } }
    : before && h0.front ? { ...h0, front: { profile: h0.front.profile } } : h0;
  const kit = new MeshKit(); buildHouse(kit, h, 2026, 0, ground);
  for (const [key, g] of kit.finish()) {
    const p = g.getAttribute('position'), index = g.getIndex(), n = index ? index.count : p.count, list = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const k = index ? index.getX(i) : i; list.set([p.getX(k), p.getY(k), p.getZ(k)], i * 3); }
    lists.push([list, rgb(PALETTE[key] ?? '#ff00ff')]);
  }
}
const land = [];
for (let x = -75; x < 65; x++) for (let z = -140; z < -45; z++) { const p = (a, b) => [a, ground(a, b) - .03, b]; land.push(...p(x, z), ...p(x, z + 1), ...p(x + 1, z + 1), ...p(x, z), ...p(x + 1, z + 1), ...p(x + 1, z)); }
const W = 620, H = 620, cols = Math.min(4, views.length), tiles = [];
for (const [i, [name, [ex, eh, ez], [ax, ah, az], fov]] of views.entries()) {
  const c = camera({ eye: [ex, ground(ex, ez) + eh, ez], aim: [ax, ground(ex, ez) + ah, az], fov, width: W, height: H, haze: 1e6 });
  c.see(land, [150, 145, 135]); for (const [l, k] of lists) c.see(l, k);
  const label = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="20"><rect width="${W}" height="20" fill="#fff"/><text x="5" y="15" font-family="Arial" font-size="13">${name}</text></svg>`);
  tiles.push({ input: await sharp(Buffer.from(c.pixels.buffer), { raw: { width: W, height: H, channels: 3 } }).composite([{ input: label, left: 0, top: 0 }]).png().toBuffer(), left: i % cols * (W + 4), top: Math.floor(i / cols) * (H + 4) });
}
await sharp({ create: { width: cols * (W + 4), height: Math.ceil(views.length / cols) * (H + 4), channels: 3, background: '#fff' } }).composite(tiles).png().toFile(out);
