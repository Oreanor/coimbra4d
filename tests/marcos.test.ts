import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House } from '../lib/town/city.ts';
import { marcosSurvey } from '../lib/town/marcos.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';

const town:{houses:House[]}=JSON.parse(gunzipSync(
  readFileSync(new URL('../public/today/town.json.gz',import.meta.url))).toString());
const house=(seed:number)=>town.houses.find(h=>h.seed===seed)!;
function mesh(h:House) {
  const kit=new MeshKit();
  buildHouse(kit,h,2026,0);
  return kit;
}

import { checkRoofMesh } from './roofMesh.ts';

test('São Marcos 3483 and 4845 retain the two pitches, hipped end, panels and stacks',()=>{
  const large=marcosSurvey(house(1228442328)),hip=marcosSurvey(house(1282745607));
  assert.deepEqual(large.lidar!.compound!.panels!.map(p=>p.count),[2,4]);
  assert.equal(large.lidar!.compound!.caps!.filter(c=>c.chimney).length,2);
  assert.equal(hip.lidar!.compound!.slopes.length,3);
  assert.equal(openings(new MeshKit(),house(1282745607),2026)[4].floors.flat().length,0);
  for(const h of [large,hip,marcosSurvey(house(608381503))]) checkRoofMesh(h,[0,1,2]);
});

test('São Marcos 7425 and 7881 keep narrow strips at the neighbouring heights',()=>{
  for(const seed of [1761514847,464331716]) {
    const h=house(seed),parts=marcosSurvey(h).lidar!.parts!;
    assert.equal(parts.length,2);
    assert.deepEqual(parts[0].ring[1],parts[1].ring[0]);
    assert.ok(Math.abs(parts[0].eaves-parts[1].eaves)>3.8);
    assert.ok(mesh(h).finish().size);
    const stale={...h,floors:2};
    assert.equal(marcosSurvey(stale),stale);
  }
});

