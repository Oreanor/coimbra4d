// TOWN=path/town.json.gz [BEFORE=path] node --experimental-strip-types check.mjs   The three corrected houses in a baked town: storeys as drawn, openings against the neighbours, roof against LiDAR, and that nothing else moved.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Raycaster, Vector3, Mesh, MeshBasicMaterial, DoubleSide } from 'three';
import { MeshKit } from '../../../../../lib/town/build.ts';
import { buildHouse, openings } from '../../../../../lib/town/houses.ts';
import { groundOf } from '../../../../../scripts/town/ground.mjs';
import { checkOpeningJoins } from '../../../review/check-opening-joins.mjs';
const load = f => JSON.parse(gunzipSync(readFileSync(f))).houses, houses = load(process.env.TOWN), ground = await groundOf('public/today/dem/14', 1450);
const want = { 1525291817: [4882, 4], 246350337: [4726, 2], 476089143: [6219, 2] };
const inside = (x, z, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const bin = readFileSync('node_modules/.cache/coimbra-lidar/roof.bin'), mat = new MeshBasicMaterial({ side: DoubleSide });
const roofError = h => { const kit = new MeshKit(); buildHouse(kit, h, 2026, 1, ground); const ms = [...kit.finish().values()].map(g => new Mesh(g, mat)), e = [], r = h.outline;
  for (let x = Math.floor(Math.min(...r.map(p => p[0]))) + .5; x < Math.max(...r.map(p => p[0])); x++) for (let z = Math.floor(Math.min(...r.map(p => p[1]))) + .5; z < Math.max(...r.map(p => p[1])); z++) {
    if (![[.6, 0], [-.6, 0], [0, .6], [0, -.6]].every(([a, b]) => inside(x + a, z + b, r))) continue;
    const y = bin.readUInt16LE(2 * ((Math.floor(z) + 3000) * 5200 + Math.floor(x) + 2200)) * .01, t = y && new Raycaster(new Vector3(x, 200, z), new Vector3(0, -1, 0)).intersectObjects(ms, false)[0]; if (t) e.push(Math.abs(t.point.y - y)); }
  e.sort((a, b) => a - b); return `${e[e.length >> 1].toFixed(2)}/${e[Math.floor(e.length * .9)].toFixed(2)} (${e.length})`; };
const old = process.env.BEFORE && new Map(load(process.env.BEFORE).map(h => [h.seed, h]));
for (const [seed, [no, floors]] of Object.entries(want)) {
  const h = houses.find(v => v.seed === +seed); assert.ok(h?.front, `${no} has no facade`); assert.equal(h.floors, floors);
  for (const detail of [0, 1, 2]) { const kit = new MeshKit(); buildHouse(kit, h, 2026, detail, ground); for (const a of kit.parts.values()) assert.ok(a.every(Number.isFinite)); }
  const o = openings(new MeshKit(), h, 2026, ground); assert.equal(Math.max(...o.filter(s => s.k === 0).map(s => s.levels.length)), floors);
  console.log(no, 'front rows', JSON.stringify(o[0].floors.map(f => f.length)), 'LiDAR median/p90', old ? `${roofError(old.get(+seed))} →` : '', roofError(h));
}
const near = houses.filter(h => Object.keys(want).some(s => { const q = houses.find(v => v.seed === +s); return Math.hypot(q.at[0] - h.at[0], q.at[1] - h.at[1]) < 22; }));
const plain = h => h.front?.tiers ? { ...h, front: { ...h.front, tiers: undefined } } : h, scene = houses.map(plain);
const joins = checkOpeningJoins(scene, near.map(h => h.seed)); console.log('openings', joins.reduce((s, r) => s + r.checked, 0), 'of', near.length, 'houses, flagged', JSON.stringify(joins.flatMap((r, i) => r.candidates.length ? [near[i].seed, r.candidates.length] : [])));
if (old) { const own = new Set(Object.keys(want).map(Number)), moved = houses.filter(h => !own.has(h.seed) && JSON.stringify(h) !== JSON.stringify(old.get(h.seed))); console.log('other houses changed since', process.env.BEFORE, moved.length, moved.slice(0, 20).map(h => h.seed).join(' ')); }
