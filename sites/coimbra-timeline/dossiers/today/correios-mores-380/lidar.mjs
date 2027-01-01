// node --experimental-strip-types lidar.mjs [folder with towns]   The modelled roof of the house against the laser of 2024: spread, and spots over 1 m apart, by size.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Raycaster, Vector3, Mesh, MeshBasicMaterial, DoubleSide } from 'three';
import { MeshKit } from '../../../../../lib/town/build.ts';
import { buildHouse } from '../../../../../lib/town/houses.ts';
const h = JSON.parse(gunzipSync(readFileSync(`${process.argv[2] ?? 'public'}/today/town.json.gz`))).houses.find((h) => h.seed === 1509237757), r = h.outline, kit = new MeshKit();
buildHouse(kit, h, 2026, 0);
const mat = new MeshBasicMaterial({ side: DoubleSide }), ms = [...kit.finish().values()].map((g) => new Mesh(g, mat)), bin = readFileSync('node_modules/.cache/coimbra-lidar/roof.bin'), e = [], out = [], off = new Map();
const inside = (r, x, z) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
for (let x = -251.5; x < -239; x++) for (let z = 97.5; z < 117; z++) {
  
  const y = bin.readUInt16LE(2 * ((Math.floor(z) + 3000) * 5200 + Math.floor(x) + 2200)) * .01, t = inside(r, x, z) && y > 48 && new Raycaster(new Vector3(x, 100, z), new Vector3(0, -1, 0)).intersectObjects(ms, false)[0];
  if (inside(r, x, z) && y > 48 && !t) out.push(`${x},${z}:${y.toFixed(1)}`);
  if (t) { const d = y - t.point.y; e.push(Math.abs(d)); if (Math.abs(d) > 1) off.set(`${x},${z}`, d); }
}
e.sort((a, b) => a - b); console.log('floors', h.floors, 'points', e.length, 'median', e[e.length >> 1].toFixed(2), 'p90', e[Math.floor(e.length * .9)].toFixed(2), 'max', e.at(-1).toFixed(2));
while (off.size) { const todo = [off.keys().next().value], spot = []; while (todo.length) { const k = todo.pop(); if (!off.has(k)) continue; const [x, z] = k.split(',').map(Number); spot.push([x, z, off.get(k)]); off.delete(k); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) todo.push(`${x + a},${z + b}`); }
  if (spot.length > 3) console.log('spot', spot.length, 'm2 at', [0, 1].map((i) => (spot.reduce((s, p) => s + p[i], 0) / spot.length).toFixed(0)).join(' '), 'laser over model', (spot.reduce((s, p) => s + p[2], 0) / spot.length).toFixed(1)); }
console.log('laser over 48 m outside the model', out.length, out.join(' '));
