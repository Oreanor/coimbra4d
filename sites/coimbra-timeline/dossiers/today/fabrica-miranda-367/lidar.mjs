// node --experimental-strip-types lidar.mjs   The modelled roof of the Miranda mill against the laser of 2024, m.
import { readFileSync } from 'node:fs';
import { Raycaster, Vector3, Mesh, MeshBasicMaterial, DoubleSide } from 'three';
import { MeshKit } from '../../../../../lib/town/build.ts';
import { fabricaMiranda } from '../../../../../lib/town/fabricaMiranda.ts';
const r = [[-1101.2, -723.1], [-1063.8, -679.3], [-1053.3, -688.4], [-1081.1, -721.2], [-1065.6, -734.9], [-1074.8, -745.4]], kit = new MeshKit();
fabricaMiranda(kit, { outline: r, foot: 17.06 }, 2026, 0);
const mat = new MeshBasicMaterial({ side: DoubleSide }), ms = [...kit.finish().values()].map((g) => new Mesh(g, mat)), bin = readFileSync('node_modules/.cache/coimbra-lidar/roof.bin'), e = [];
const inside = (x, z) => { let c = false; for (let i = 0, j = 5; i < 6; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
for (let x = -1100.5; x < -1053; x++) for (let z = -744.5; z < -679; z++) { if (!inside(x, z)) continue; const y = bin.readUInt16LE(2 * ((Math.floor(z) + 3000) * 5200 + Math.floor(x) + 2200)) * .01, t = y && new Raycaster(new Vector3(x, 60, z), new Vector3(0, -1, 0)).intersectObjects(ms, false)[0]; if (t) e.push(Math.abs(t.point.y - y)); }
e.sort((a, b) => a - b); console.log('points', e.length, 'median', e[e.length >> 1].toFixed(2), 'p90', e[Math.floor(e.length * .9)].toFixed(2), 'max', e.at(-1).toFixed(2));
