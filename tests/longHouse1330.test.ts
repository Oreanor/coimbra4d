import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { Raycaster, Vector3, Mesh, MeshBasicMaterial, DoubleSide } from 'three';
import { frameOf, MeshKit, type Detail } from '../lib/town/build.ts';
import type { Town } from '../lib/town/city.ts';
import { navarroHouse } from '../lib/town/monuments/riverFront.ts';
import { LONG, upperAxes } from '../lib/town/monuments/longHouse2026.ts';
import { PALETTE } from '../lib/town/palette.ts';

// The long house on Avenida Emídio Navarro (№625): sites/coimbra-timeline/dossiers/today/long-house-1330/README.md.
const it = (JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()) as Town).monuments.find((m) => m.id === 'navarro-yellow-house')!;
const A = [-284, 249.2], B = [-260.3, 271.6], L = Math.hypot(B[0] - A[0], B[1] - A[1]), e = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], out = [-e[1], e[0]];
/** What a level look at the front meets: the material, and how far before the wall it lies. */
const looker = (year: number, detail: Detail = 0) => {
  const kit = new MeshKit(); navarroHouse(kit, it, () => -.5, detail, year);
  const meshes = [...kit.finish()].map(([name, g]) => { assert.ok(name in PALETTE, name); const m = new Mesh(g.applyMatrix4(frameOf(it.at, it.turn, it.floor)), new MeshBasicMaterial({ side: DoubleSide })); m.name = name; return m; });
  const ray = new Raycaster();
  return (u: number, y: number) => { ray.set(new Vector3(A[0] + e[0] * u + out[0] * 5, 23.4 + y, A[1] + e[1] * u + out[1] * 5), new Vector3(-out[0], 0, -out[1])); const hit = ray.intersectObjects(meshes)[0]; return { name: hit?.object.name, off: 5 - (hit?.distance ?? 99) }; };
};
test('the front stands before the wall, not turned into the house', () => { assert.ok(Math.abs(looker(2026)(4.2, 3.6).off) < .02); });
test('today three openings a part, the middle balcony door narrow over a double door', () => {
  const see = looker(2026);
  // a quarter into each light from its left, clear of the bars, and the stone beside it
  for (const [u, w] of [[2.8, .58], [6.32, 1.23], [9.86, .58], [13.58, .58], [16.22, .565], [18.84, .58], [22.55, .58], [26.04, 1.23], [29.6, .58]]) for (const s of [-1, 1]) {
    assert.equal(see(u + s * (w - .16), 7.1).name, 'glass', `${u} ${s}`); assert.equal(see(u + s * (w + .12), 7.3).name, 'limeTan', `${u} ${s}`); assert.ok(['white', 'limeFaint'].includes(see(u + s * (w + .29), 7.1).name!), `${u} ${s}: wall`);
  }
  for (const [u, w] of [[2.8, .58], [6.32, 1.24], [9.86, .58], [13.58, .58], [16.22, 1.24], [18.84, .58], [22.55, .58], [26.04, 1.24], [29.6, .58]]) for (const s of [-1, 1]) { assert.equal(see(u + s * (w - .16), 1.5).name, 'glass', `${u} ${s} below`); assert.equal(see(u + s * (w + .12), 1.5).name, 'limeTan', `${u} ${s} below`); }
});
test('the cornice is where the laser has it, in both years and at every distance', () => {
  for (const year of [1960, 2026]) for (const d of [0, 1, 2] as const) { const see = looker(year, d); for (const u of [1, 16, 31]) { assert.ok(see(u, LONG.top - .05).off > .05, `${year} ${d} ${u}`); assert.ok(see(u, LONG.top + .05).off < 0, `${year} ${d} ${u}: over it`); } }
});
test('about 1960 the upper floor is the same and the shops below are wide', () => {
  const see = looker(1960);
  for (const [u, { w }] of upperAxes(.2)) assert.equal(see(u - w + .16, 7.1).name, 'glass', `${u}`);
  for (const [u, w] of [[7.35, 2.1], [25.4, 2.8]]) for (const s of [-1, 1]) assert.equal(see(u + s * (w - .1), 1.5).name, 'glass', `${u}`);
  for (const u of [13.58, 16.22, 18.84, 29.6]) assert.equal(see(u, 1.5).name, 'timberDark', `${u}`);
});
