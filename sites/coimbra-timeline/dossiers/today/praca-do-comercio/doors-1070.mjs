// Floors against the ground before the front of every house round the Praça do Comércio (ticket 1070).
//   node --experimental-strip-types sites/coimbra-timeline/dossiers/today/praca-do-comercio/doors-1070.mjs public/today public/y1934 public/y1873
//   … tmp/mine/y1873+tmp/mine/relief      a trial: the folder of town.json.gz, then the one that holds dem/14
// A house is named when its floor lies 0.15 m under the highest ground before the front, or 0.9 m over the lowest.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const root = new URL('../../../../../', import.meta.url);
const { groundOf } = await import(new URL('scripts/town/ground.mjs', root));
let ring;
(function walk(o) {
  if (Array.isArray(o)) o.forEach(walk);
  else if (o && typeof o === 'object') { if (/^The Praca do Comercio from house to house/.test(o.what ?? '')) ring = o.outline; else Object.values(o).forEach(walk); }
})(JSON.parse(readFileSync(new URL('scripts/old/levels.json', root), 'utf8')));
const near = ([x, z]) => Math.min(...ring.map((a, i) => {
  const b = ring[(i + 1) % ring.length], d = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((x - a[0]) * d[0] + (z - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2)));
  return Math.hypot(a[0] + d[0] * t - x, a[1] + d[1] * t - z);
}));
for (const arg of process.argv.slice(2)) {
  const [town, land = town] = arg.split('+'), g = await groundOf(`${land}/dem/14`), bad = []; let n = 0;
  for (const h of JSON.parse(gunzipSync(readFileSync(`${town}/town.json.gz`))).houses) {
    const r = h.outline; if (!r) continue;
    const [a, b] = r; if (near([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]) > 4) continue; n++;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), s = Math.sign(r.reduce((q, [x, y], i) => { const [u, v] = r[(i + 1) % r.length]; return q + x * v - u * y; }, 0));
    const out = [s * (b[1] - a[1]) / l, -s * (b[0] - a[0]) / l], v = [.1, .3, .5, .7, .9].map(t => g(a[0] + (b[0] - a[0]) * t + out[0] * .6, a[1] + (b[1] - a[1]) * t + out[1] * .6));
    const lo = Math.min(...v), hi = Math.max(...v);
    if (h.floor < hi - .15 || h.floor > lo + .9) bad.push(`  house-${h.seed}: пол ${h.floor}, земля ${lo.toFixed(2)}–${hi.toFixed(2)}`);
  }
  console.log(`${arg}: домов на площадь ${n}, дверь ниже или высоко над землёй у ${bad.length}`); bad.forEach(q => console.log(q));
}
