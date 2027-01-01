// node --experimental-strip-types sites/coimbra-timeline/dossiers/today/vila-marini-381/lidar.mjs
import fs from 'node:fs'; import { gunzipSync } from 'node:zlib'; import { Raycaster, Vector3, Mesh, MeshBasicMaterial, DoubleSide } from 'three';
import { MeshKit } from '../../../../../lib/town/build.ts'; import { buildHouse } from '../../../../../lib/town/houses.ts';
const h = JSON.parse(gunzipSync(fs.readFileSync('public/today/town.json.gz'))).houses.find((h) => h.seed === 667148572), k = new MeshKit(); buildHouse(k, h, 2026, 1, () => 35);
const ms = [...k.finish()].map(([, g]) => new Mesh(g, new MeshBasicMaterial({ side: DoubleSide }))), R = fs.readFileSync('node_modules/.cache/coimbra-lidar/roof.bin'), e = [], bad = [];
for (let x = 1374; x < 1409; x++) for (let z = 790; z < 822; z++) {
  const y = R.readUInt16LE(2 * ((z + 3000) * 5200 + x + 2200)) * .01; if (y < 43) continue;
  const near = [-.4, 0, .4].flatMap((a) => [-.4, 0, .4].map((b) => new Raycaster(new Vector3(x + .5 + a, 90, z + .5 + b), new Vector3(0, -1, 0)).intersectObjects(ms, false)[0]?.point.y ?? 35));
  const d = Math.min(...near.map((v) => Math.abs(v - y))); e.push(d); if (d > .8) bad.push(`${x},${z} лазер ${y.toFixed(1)} модель ${near[4].toFixed(1)}`);
}
e.sort((a, b) => a - b); console.log(`клеток ${e.length}, медиана ${e[e.length >> 1].toFixed(2)}, 90 % до ${e[Math.floor(e.length * .9)].toFixed(2)}`); console.log(bad.join('\n'));
