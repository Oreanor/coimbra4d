import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { Raycaster, Vector3, Mesh, MeshBasicMaterial, DoubleSide } from 'three';
import { frameOf, MeshKit, type Detail } from '../lib/town/build.ts';
import type { Town } from '../lib/town/city.ts';
import { navarroHouse } from '../lib/town/monuments/riverFront.ts';
import { inCut } from '../lib/town/groundCut.ts';
import { CORNICE, END, LONG, upperAxes } from '../lib/town/monuments/longHouse2026.ts';
import { PASSAGE, passageAt, passageCuts, SHED } from '../lib/town/monuments/longHousePassage.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { Solids } from '../lib/town/solids.ts';
import { toLngLat } from '../lib/town/coordinates.ts';

// The long house on Avenida Emídio Navarro (№625): sites/coimbra-timeline/dossiers/today/long-house-1330/README.md.
const it = (JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()) as Town).monuments.find((m) => m.id === 'navarro-yellow-house')!;
const A = [-284, 249.2], B = [-260.3, 271.6], L = Math.hypot(B[0] - A[0], B[1] - A[1]), e = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], out = [-e[1], e[0]];
const model = (year: number, detail: Detail = 0) => {
  const kit = new MeshKit(); navarroHouse(kit, it, () => -.5, detail, year);
  const meshes = [...kit.finish()].map(([name, g]) => { assert.ok(name in PALETTE, name); const m = new Mesh(g.applyMatrix4(frameOf(it.at, it.turn, it.floor)), new MeshBasicMaterial({ side: DoubleSide })); m.name = name; return m; });
  return meshes;
};
/** What a level look at the front meets: the material, and how far before the wall it lies. */
const looker = (year: number, detail: Detail = 0) => {
  const meshes = model(year, detail), ray = new Raycaster();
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
test('the cornice hides the dormers from the pavement, as in the street view CBBoXsbYdxpuuLPTW8Cb5g', () => {
  const meshes = model(2026), ray = new Raycaster(), eye = new Vector3(-278.57, 24.9, 266.77);
  let seen = 0, over = 0;
  // the whole stretch of the roof over the front, a look every half a degree upwards
  for (let u = 2; u < 32; u += .5) { const at = [A[0] + e[0] * u, A[1] + e[1] * u]; let sky = false; for (let y = 31; y < 37; y += .1) {
    ray.set(eye, new Vector3(at[0] - eye.x, y - eye.y, at[1] - eye.z).normalize()); const hit = ray.intersectObjects(meshes)[0];
    if (!hit) { sky = true; over++; } else if (sky) seen++;
  } }
  assert.ok(over > 500, String(over)); assert.equal(seen, 0);
  assert.ok(CORNICE.out > .7 && CORNICE.out < .9);
});
/** What a look at the right end meets from the passage, `v` m out from it. */
const ender = (year: number, detail: Detail = 0) => {
  const meshes = model(year, detail), ray = new Raycaster(), n = passageAt(0, 0), q = passageAt(0, 1);
  return (u: number, y: number) => { const [x, z] = passageAt(u, 3); ray.set(new Vector3(x, 23.4 + y, z), new Vector3(n[0] - q[0], 0, n[1] - q[1])); const hit = ray.intersectObjects(meshes)[0]; return { name: hit?.object.name, off: 3 - (hit?.distance ?? 99) }; };
};
test('the right end has five axes on two floors, two windows in its gable and a belt between', () => {
  for (const [year, wall, trim] of [[2026, 'slabHoney', 'render'], [1960, 'limePrimrose', 'white']] as const) {
    const see = ender(year);
    for (const u of END.axes) { assert.equal(see(u + .36, 7.1).name, 'glass', `${year} ${u}`); for (const s of [-1, 1]) { assert.equal(see(u + s * .62, 7.1).name, trim, `${year} ${u}`); assert.equal(see(u + s * .9, 7.1).name, wall, `${year} ${u}`); } }
    for (const u of END.attic) assert.equal(see(u + .36, 11.1).name, 'glass', `${year} ${u}`);
    for (const u of [1.5, 7, 16]) { const hit = see(u, 4.9); assert.equal(hit.name, trim); assert.ok(hit.off > .08 && hit.off < .2, String(hit.off)); }
    // the wall goes up to the slope of the roof and no further
    for (const [u, y] of [[.3, 10.4], [3.5, 11], [7.7, 12.6], [14, 10.2], [17, 8.9]]) { assert.ok(see(u, y).off > -.3, `${year} ${u} ${y}`); assert.ok(!(see(u, y + 1.2).off > -.3), `${year} ${u} ${y}: over the roof`); }
  }
});
test('no slit in the right end at any distance', () => {
  for (const year of [1960, 2026]) for (const d of [0, 1, 2] as const) { const see = ender(year, d); for (let u = .15; u < 17.7; u += .35) for (let y = .2; y < 8.9; y += .55) assert.ok(see(u, y).off > -.3, `${year} ${d} ${u.toFixed(2)} ${y.toFixed(2)}`); }
});
test('the passage is level, free to walk to the shed and shut behind it, since the house was rebuilt', () => {
  const solids = new Solids({ year: 2026, houses: [], walls: [], monuments: [it] }), blocked = (u: number, v: number) => solids.blocked(toLngLat(...passageAt(u, v)), PASSAGE.level + 1.7, () => PASSAGE.level);
  for (const u of [.5, 3, 8, 13]) for (const v of [1, 2.4, 4]) {
    const [x, z] = passageAt(u, v); assert.equal(solids.raisedFloor(x, z, 26), PASSAGE.level, `${u} ${v}`); assert.ok(!blocked(u, v), `${u} ${v}`);
    assert.ok(passageCuts.some((c) => inCut(c, x, z, 26, 2026)), `${u} ${v}`); assert.ok(!passageCuts.some((c) => inCut(c, x, z, 26, 1934)), `${u} ${v}`);
  }
  assert.ok(blocked(SHED.u + 1, 2.4)); assert.ok(blocked(PASSAGE.back + .25, .3));
  // the paving lies where the floor is
  const ray = new Raycaster(), meshes = model(2026);
  for (const [u, v] of [[-3, 4], [0, 2], [5, 2.4], [12, 4.5]]) { const [x, z] = passageAt(u, v); ray.set(new Vector3(x, 30, z), new Vector3(0, -1, 0)); const hit = ray.intersectObjects(meshes).find((h) => h.object.name === 'setts'); assert.ok(hit && Math.abs(hit.point.y - PASSAGE.level) < .5, `${u} ${v} ${hit?.point.y}`); }
});
