// node --experimental-strip-types lidar.mjs   The modelled roof of the mill A Ideal against the laser of 2024, m.
import { readFileSync } from 'node:fs';
import { Raycaster, Vector3, Mesh, MeshBasicMaterial, DoubleSide } from 'three';
import { MeshKit } from '../../../../../lib/town/build.ts';
import { fabricaIdeal } from '../../../../../lib/town/fabricaIdeal.ts';
const r = [[-834.4, -413.4], [-788.8, -438], [-803, -464.5], [-848.6, -439.8]], kit = new MeshKit();
fabricaIdeal(kit, { outline: r, foot: 20.4, floor: 21.21 }, 2026, 0);
const mat = new MeshBasicMaterial({ side: DoubleSide }), ms = [...kit.finish().values()].map((g) => new Mesh(g, mat)), bin = readFileSync('node_modules/.cache/coimbra-lidar/roof.bin'), e = [];
const inside = (x, z) => { let c = false; for (let i = 0, j = 3; i < 4; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
for (let x = -847.5; x < -788; x++) for (let z = -463.5; z < -413; z++) { if (!inside(x, z)) continue; const y = bin.readUInt16LE(2 * ((Math.floor(z) + 3000) * 5200 + Math.floor(x) + 2200)) * .01, t = y && new Raycaster(new Vector3(x, 60, z), new Vector3(0, -1, 0)).intersectObjects(ms, false)[0]; if (t) e.push(Math.abs(t.point.y - y)); }
e.sort((a, b) => a - b); console.log('points', e.length, 'median', e[e.length >> 1].toFixed(2), 'p90', e[Math.floor(e.length * .9)].toFixed(2), 'max', e.at(-1).toFixed(2));
