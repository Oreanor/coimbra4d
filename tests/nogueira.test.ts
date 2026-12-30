import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { todayOutlines } from '../scripts/town/seen.mjs';
import { outlineSeed } from '../scripts/town/plots.mjs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import type { House } from '../lib/town/city.ts';

const plots=todayOutlines();
const houses:House[]=JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz',import.meta.url))).toString()).houses;
function current(n:number) {
  const o=plots[n];
  assert.ok('edge' in o && typeof o.edge === 'number' && Number.isInteger(o.edge), `Missing survey edge for plot ${n}`);
  const h=houses.find(h=>h.seed===outlineSeed(o.m))!;
  assert.deepEqual(h.outline,[...o.ring.slice(o.edge),...o.ring.slice(0,o.edge)]);
  return {...h,front:o.front,floors:o.floors} as House;
}

function built(n:number) {
  const kit=new MeshKit();
  buildHouse(kit,current(n),2026,0);
  return kit.finish();
}

test('Nogueira keeps the two recessed bays, end windows and clear party walls',()=>{
  const h=current(933);
  const walls=openings(new MeshKit(),h,2026);
  assert.deepEqual(walls[0].floors.map(row=>row.length),[4,4]);
  for (const edge of [1,7]) assert.equal(walls[edge].floors.flat().length,0);
  assert.equal(h.front?.profile?.measured?.roof.panels?.length,2);
});

test('5946 keeps both balcony rows and the high side windows',()=>{
  const walls=openings(new MeshKit(),current(5946),2026);
  assert.deepEqual(walls.slice(0,3).map(w=>w.floors.map(f=>f.length)),[[2,2,2,2],[0,0,1,1],[0,2,2,2]]);
  assert.ok(built(5946).has('iron'));
});

test('107 has two pairs over the garage and retains both roofs, 7724 has its gate',()=>{
  const walls=openings(new MeshKit(),current(107),2026);
  assert.deepEqual(walls[24].floors.map(row=>row.length).slice(0,2),[2,4]);
  const mesh=built(107);
  for (const k of ['concrete','glass','tile','gravel']) assert.ok(mesh.has(k));
  assert.ok(built(7724).has('doorRed'));
});
