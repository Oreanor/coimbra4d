// Where the outline of a house takes in open ground before its wall: the laser of 2024 sees no roof on the strip inside it.
//   npm run setback -- house-SEED …     those houses, every wall from 5 m on
//   npm run setback                      the whole town of 2026, the worst first
// A terrace or a low wing has a roof of its own and is not named. A tree over the strip hides the fault.
import { openSync, readFileSync, readSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { LASER } from './houseStamp.mjs';

const W = 5200, town = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz'))).houses, file = openSync(LASER, 'r'), rows = new Map();
const row = z => { if (!rows.has(z)) { const b = Buffer.alloc(W * 2); readSync(file, b, 0, W * 2, 2 * (z + 3000) * W); rows.set(z, new Uint16Array(b.buffer, b.byteOffset, W)); } return rows.get(z); };
const at = (x, z) => (row(Math.floor(z))[Math.floor(x) + 2200] ?? 0) / 100;

/** Depth of the bare strip behind each free wall, in metres; only from 1 m on and only where a roof follows. */
export function setbacks(h) {
  const o = h.outline, out = []; if (!o || o.length < 3) return out;
  const turn = Math.sign(o.reduce((s, p, i) => { const q = o[(i + 1) % o.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0));
  o.forEach((a, k) => {
    const b = o[(k + 1) % o.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 5) return;
    const t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-t[1] * turn, t[0] * turn];
    const share = d => { let c = 0, m = 0; for (let u = .75; u < l - .7; u += .5) { m++; if (at(a[0] + t[0] * u + n[0] * d, a[1] + t[1] * u + n[1] * d) > h.floor + 2) c++; } return m ? c / m : 1; };
    let d = .25; while (d < 6 && share(d) < .35) d += .25;
    if (d >= 1 && d < 6 && share(d + .75) > .6) out.push({ k, l: +l.toFixed(1), d });
  });
  return out;
}

if (process.argv[1]?.endsWith('setback.mjs')) {
  const ids = process.argv.slice(2).map(s => Number(s.replace(/^house-/, ''))), all = ids.length ? town.filter(h => ids.includes(h.seed)) : town;
  for (const id of ids) if (!all.some(h => h.seed === id)) console.log(`house-${id}: нет в сборке 2026 года`);
  const found = all.flatMap(h => setbacks(h).map(s => ({ id: h.seed, ...s }))).sort((p, q) => q.d * q.l - p.d * p.l);
  for (const s of found.slice(0, ids.length ? 999 : 60)) console.log(`house-${s.id}: грань ${s.k}, длина ${s.l} м, крыша начинается на ${s.d.toFixed(1)} м глубже контура`);
  console.log(`Домов ${all.length}, с пустой полосой у стены ${new Set(found.map(s => s.id)).size}. Сверь с панорамой: сдвинь стену или назови дерево, навес, позднюю перестройку.`);
}
