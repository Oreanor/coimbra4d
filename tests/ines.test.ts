import test from 'node:test';
import assert from 'node:assert/strict';
import { slopesOf } from './roofTop.ts';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House } from '../lib/town/city.ts';
import { inesPlot } from '../lib/town/ines.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';

const town:{houses:House[]}=JSON.parse(gunzipSync(
  readFileSync(new URL('../public/today/town.json.gz',import.meta.url))).toString());
const house=(seed:number)=>town.houses.find(h=>h.seed===seed)!;
function top(seed:number) {
  const kit=new MeshKit();
  buildHouse(kit,house(seed),2026,0);
  return Math.max(...Array.from(slopesOf(kit),g=>g.boundingBox!.max.y));
}

test('457 has three low pyramid roofs, a chimney and a lower annexe',()=>{
  const raw=house(16605824),before=structuredClone(raw),w=inesPlot(raw).lidar!.parts!;
  assert.equal(w[1].groups?.length,4);
  assert.equal(w[1].storeys![0]+raw.floor,w[1].eaves);
  assert.ok(w[2].ridge<w[0].eaves);
  assert.ok(Math.abs(top(raw.seed)-26.46)<.15);
  assert.deepEqual(raw,before);
});

test('the park roofs retain the paired lights and both barrel vaults',()=>{
  assert.equal(inesPlot(house(969594550)).lidar?.compound?.panels?.length,10);
  for(const seed of [269261291,637078288]) {
    const wing=inesPlot(house(seed)).lidar!.parts![0];
    assert.ok(wing.planes!.length>10);
    assert.ok(Math.abs(top(seed)-23.17)<.1);
  }
});

test('the open canopies do not acquire residential windows',()=>{
  for(const [seed,y] of [[985566036,27.79],[739700797,28.58]]) {
    assert.deepEqual(openings(new MeshKit(),house(seed),2026),[]);
    assert.ok(Math.abs(top(seed)-y)<.15);
  }
  assert.ok(openings(new MeshKit(),house(985566036),2000).length);
});
