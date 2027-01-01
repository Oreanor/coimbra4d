import test from 'node:test';
import assert from 'node:assert/strict';
import { slopesOf } from './roofTop.ts';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House } from '../lib/town/city.ts';
import { simaoPlot } from '../lib/town/simao.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';

const town:{houses:House[]}=JSON.parse(gunzipSync(
  readFileSync(new URL('../public/today/town.json.gz',import.meta.url))).toString());
const house=(seed:number)=>town.houses.find(h=>h.seed===seed)!;

test('5916 retains the documented facade, with a yard behind it',()=>{
  const h=house(897452404),before=structuredClone(h);
  assert.equal(simaoPlot(h).front?.retained,'level');
  const walls=openings(new MeshKit(),h,2026);
  assert.equal(walls[0].floors[0].length,3);
  assert.ok(walls.slice(1).every(w=>!w.floors.flat().length));
  assert.deepEqual(h,before);
  const court=simaoPlot(house(1740244239));
  assert.equal(court.floors,1);
  assert.equal(court.lidar?.parts?.[1].panels?.length,2);
});

test('2488 keeps seven dormers and the four street bays',()=>{
  const h=house(1844513405);
  const roof=simaoPlot(h).front?.profile?.measured?.roof;
  assert.equal(roof?.caps?.filter(c=>c.dormer).length,7);
  assert.equal(roof?.panels?.length,1);
  const walls=openings(new MeshKit(),h,2026);
  assert.deepEqual(walls[0].floors.map(row=>row.length),[4,4]);
  assert.equal(walls[2].floors.flat().length,0);
});

test('the lift and stacks rise above the top terrace of 280',()=>{
  const kit=new MeshKit();
  buildHouse(kit,house(1116504398),2026,0);
  const top=Math.max(...Array.from(slopesOf(kit),g=>g.boundingBox!.max.y));
  assert.ok(top>31.4 && top<31.8, String(top));
});
