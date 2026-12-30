import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House } from '../lib/town/city.ts';
import { caisSurvey } from '../lib/town/cais.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';

const town:{houses:House[]}=JSON.parse(gunzipSync(
  readFileSync(new URL('../public/today/town.json.gz',import.meta.url))).toString());
const house=(seed:number)=>town.houses.find(h=>h.seed===seed)!;
function mesh(h:House) {
  const kit=new MeshKit();
  buildHouse(kit,h,2026,0);
  return kit;
}

function top(h:House,material:string) {
  return mesh(h).finish().get(material)!.boundingBox!.max.y;
}

test('Oleiros exposes the free side of 467 and keeps the wall at 3495 blind',()=>{
  const h=house(1244829666),copy=structuredClone(h);
  const w=openings(new MeshKit(),h,2026);
  assert.deepEqual(w[2].floors.map(row=>row.length),Array(8).fill(4));
  assert.equal(w[3].floors.flat().length,0);
  assert.deepEqual(caisSurvey(h).lidar?.parts?.map(p=>p.eaves),[45.12,39.28,36.48]);
  assert.ok(Math.abs(top(h,'tile')-47.68)<.06);
  assert.ok(Math.abs(top(h,'slate')-42.27)<.03);
  assert.deepEqual(h,copy);
});

test('191 has four pitched bays, three roof lights and no openings inside 264',()=>{
  const h=house(962798796),parts=caisSurvey(h).lidar?.parts!;
  assert.equal(parts.length,4);
  assert.equal(parts.flatMap(p=>p.panels??[]).length,3);
  assert.ok(top(h,'glassRoof')>27.5);
  for(const w of openings(new MeshKit(),h,2026).filter(w=>w.k===2))
    assert.equal(w.floors.flat().length,0);
});

test('the iron ridge at 498 spans the cut, with pitched ends below',()=>{
  const h=house(352855043);
  assert.ok(top(h,'slate')<29);
  assert.ok(Math.abs(top(h,'iron')-29.69)<.06);
  assert.ok(Math.abs(top(house(1250077362),'white')-28.03)<.06);
});

test('718 retains a low wing and 1574 has raised glazed panels',()=>{
  const h=house(1944802978),parts=caisSurvey(h).lidar?.parts!;
  assert.equal(parts[1].eaves,25.33);
  for(const p of parts)assert.equal(p.ring.length,p.edges.length);
  assert.ok(Math.abs(top(h,'tile')-36.77)<.08);
  assert.ok(Math.abs(top(house(1377117152),'glass')-38.95)<.1);
});
