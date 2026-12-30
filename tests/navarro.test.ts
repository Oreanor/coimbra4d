import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { todayOutlines } from '../scripts/town/seen.mjs';
import { navarroRoofs } from '../scripts/town/navarro.mjs';
import { outlineSeed } from '../scripts/town/plots.mjs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import type { House, Monument } from '../lib/town/city.ts';
import { roundWindowsHouse } from '../lib/town/monuments/riverFront.ts';

const plots=todayOutlines();
const houses:House[]=JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz',import.meta.url))).toString()).houses;
function current(n:number) {
  const o=plots[n];
  assert.ok('edge' in o && typeof o.edge === 'number' && Number.isInteger(o.edge), `Missing survey edge for plot ${n}`);
  const h=houses.find(h=>h.seed===outlineSeed(o.m))!;
  assert.deepEqual(h.outline,[...o.ring.slice(o.edge),...o.ring.slice(0,o.edge)]);
  return {...h,front:o.front,floors:o.floors} as House;
}

test('Navarro keeps the observed levels, the courtyard break and both steps of the tower',()=>{
  assert.deepEqual([161,587,1926,2439,5383].map(n=>current(n).floors),[8,6,3,6,1]);
  assert.deepEqual(current(161).front?.profile?.parts?.map(p=>p.eaves),[46.17,33.64,55.02,27.77,28.84]);
  assert.equal(current(161).front?.profile?.parts?.[0].masonry?.[0].top,58.14);
  assert.equal(current(1926).front?.profile?.measured?.roof.panels?.filter(p=>p.kind==='skylight').length,8);
  const adjusted=structuredClone(plots[587]);
  delete adjusted.front.profile;
  adjusted.ring[1][0]+=.2;
  const subset=[];
  subset[587]=adjusted;
  navarroRoofs(subset);
  assert.equal(adjusted.front.profile,undefined);
});

test('587 keeps its street gate when the courtyard roof is split off',()=>{
  const h=current(587);
  assert.equal(h.front?.profile?.parts?.length,2);
  const size=(house:House)=>{
    const kit=new MeshKit();
    buildHouse(kit,house,2026,0);
    return kit.finish().get('iron')?.getAttribute('position').count ?? 0;
  };
  const without=structuredClone(h);
  delete without.front!.sideGate;
  assert.ok(size(h)>size(without));
});

test('Navarro keeps exposed upper windows and moves the entrance outside the shared wall',()=>{
  const walls=(n:number)=>openings(new MeshKit(),current(n),2026);
  assert.deepEqual(walls(161)[18].floors.map(row=>row.length),[2,3]);
  assert.deepEqual(walls(1926)[2].floors.map(row=>row.length),[0,1,6]);
  const h=houses.find(h=>h.seed===1939044133)!;
  const front=openings(new MeshKit(),h,2026)[0];
  assert.ok(front.floors[0].some(o=>o.pane==='door'));
  assert.ok(front.floors.flat().every(o=>o.u+o.half+.08+front.l/2<3.22));
  assert.deepEqual(walls(417)[0].floors.map(row=>row.length),[3,4]);
  assert.deepEqual(walls(1576)[0].floors.map(row=>row.length),[7,7]);
});

test('Navarro eastern roofs follow the observed steps without making extra floors',()=>{
  const hotel=current(193);
  assert.deepEqual(hotel.front?.profile?.parts?.map(p=>p.eaves),[35.2,25.95,40.81,27.42]);
  assert.equal(hotel.front?.profile?.parts?.[1].panels?.length,10);
  const faces=openings(new MeshKit(),hotel,2026).filter(w=>w.k===0);
  assert.deepEqual(faces.slice(0,3).map(w=>w.floors.map(f=>f.length)),[[6,6,6,6],[5],[0,5,10,10,10,10]]);
  assert.deepEqual([193,465,2544,7639].map(n=>current(n).floors),[6,7,7,1]);
  assert.equal(current(465).front?.profile?.measured?.roof.slopes.length,2);
  const end=openings(new MeshKit(),current(465),2026)[4];
  assert.deepEqual(end.floors.map(f=>f.length),[0,0,0,0,0,3,3]);
  for (const n of [193,465,2544,7639,1330,2215,2889,1866]) {
    for (const detail of [0,1,2] as const) {
      const kit=new MeshKit();
      buildHouse(kit,current(n),2026,detail);
      const meshes=kit.finish();
      assert.ok(meshes.size);
      for (const g of meshes.values()) assert.ok(Number.isFinite(g.boundingSphere!.radius));
    }
  }
});

test('442 replaces the conjectural corner turret only on the registered 2026 footprint',()=>{
  const town=JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz',import.meta.url))).toString());
  const m=town.monuments.find((m:Monument)=>m.id==='navarro-corner-house');
  const roof=(year:number,detail:0|1|2,house:Monument=m)=>{
    const kit=new MeshKit();
    roundWindowsHouse(kit,house,()=>0,detail,year);
    return kit.finish();
  };
  assert.ok(roof(1934,0).has('slate'));
  assert.ok(roof(2026,0,{...m,turn:179}).has('slate'));
  for (const detail of [0,1,2] as const) {
    const modern=roof(2026,detail);
    assert.ok(!modern.has('slate'));
    assert.ok(modern.get('tile')!.boundingBox!.max.y>19);
    for (const g of modern.values()) assert.ok(Number.isFinite(g.boundingSphere!.radius));
  }
});
