// How far land shows from the Alta, by the game's own height tiles (z11: ~29 m a pixel here).
import { createRequire } from 'node:module';
const sharp = createRequire('file:///C:/work/coimbra/package.json')('sharp');
const Z = 11, n = 2 ** Z, cache = new Map();
const tile = (x, y) => { const k = `${x}/${y}`; if (!cache.has(k)) cache.set(k, fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${Z}/${k}.png`).then(r => r.arrayBuffer()).then(b => sharp(Buffer.from(b)).removeAlpha().raw().toBuffer())); return cache.get(k); };
const at = async (lo, la) => { const fx = (lo + 180) / 360 * n * 256, s = Math.sin(la * Math.PI / 180), fy = (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n * 256; const x = Math.floor(fx), y = Math.floor(fy); const d = await tile(x >> 8, y >> 8), i = ((y & 255) * 256 + (x & 255)) * 3; return d[i] * 256 + d[i + 1] + d[i + 2] / 256 - 32768; };
const kx = 111320 * Math.cos(40.2078 * Math.PI / 180), ky = 111195;
for (const [name, lng, lat, up] of [['Alta, 2 m', -8.4265, 40.2076, 2], ['Alta, 300 m up', -8.4265, 40.2076, 300], ['river bank, 2 m', -8.4315, 40.2065, 2]]) {
  const eye = await at(lng, lat) + up; const out = [];
  for (let az = 0; az < 360; az += 15) {
    const a = az * Math.PI / 180; let best = -9, far = 0;
    for (let r = 60; r <= 60000; r *= 1.015) { const h = await at(lng + Math.sin(a) * r / kx, lat + Math.cos(a) * r / ky) - r * r / (2 * 7.4e6); const t = (h - eye) / r; if (t > best) { best = t; far = r; } }
    out.push(`${az}:${(far / 1000).toFixed(1)}`);
  }
  console.log(name, 'eye', eye.toFixed(0), 'm; farthest land seen, km by azimuth:', out.join(' '));
}
console.log('tiles read', cache.size);
