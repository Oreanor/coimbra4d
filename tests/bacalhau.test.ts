import test from 'node:test';
import assert from 'node:assert/strict';
import { slopesOf } from './roofTop.ts';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House } from '../lib/town/city.ts';
import { bacalhauCourt } from '../lib/town/bacalhau.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';

const town:{houses:House[]}=JSON.parse(gunzipSync(
  readFileSync(new URL('../public/today/town.json.gz',import.meta.url))).toString());
const house=(seed:number)=>town.houses.find(h=>h.seed===seed)!;
function mesh(h:House) {
  const kit=new MeshKit();
  buildHouse(kit,h,2026,0);
  return kit;
}
function highest(h:House) {
  return Math.max(...slopesOf(mesh(h)).map(g=>g.boundingBox!.max.y));
}

test('5263 keeps both blocked openings, upper pairs and the blind alley wall',()=>{
  const h=house(1987419663),walls=openings(new MeshKit(),h,2026);
  assert.deepEqual(walls[0].floors.map(row=>row.length),[2,2,2]);
  assert.ok(walls[0].floors[0][0].y0>walls[0].floors[0][1].y0+.6);
  assert.ok(walls[3].floors.every(row=>!row.length));
  assert.ok(mesh(h).finish().has('brick'));
  assert.ok(Math.abs(highest(h)-28)<.1);
});

test('1826 keeps two triplets and three glazed slits above them',()=>{
  const h=house(633607211),kit=mesh(h);
  assert.equal(openings(new MeshKit(),h,2026)[0].floors[1].length,6);
  const parts=kit.finish(),glass=parts.get('glass')!.getAttribute('position');
  assert.equal(Array.from({length:glass.count},(_,i)=>glass.getY(i)).filter(y=>y>25.3).length,18);
  assert.ok(parts.has('glassRoof'));
  assert.ok(Math.abs(highest(h)-28.36)<.12);
});

test('open court at 6566, separate tiled wing at 7006',()=>{
  const h=house(1402592136),copy=structuredClone(h);
  assert.ok(bacalhauCourt(h));
  assert.deepEqual([...mesh(h).finish().keys()],['limeSand']);
  assert.ok(Math.abs(highest(h)-21.99)<.02);
  const old=new MeshKit();
  buildHouse(old,h,1978,0);
  assert.ok(old.finish().size>1);
  assert.deepEqual(h,copy);
  assert.ok(Math.abs(highest(house(105664409))-23.4)<.05);
});

test('3851 retains the clear upper light above 6785',()=>{
  const rows=openings(new MeshKit(),house(863041014),2026)[2].floors;
  assert.deepEqual(rows.map(f=>f.length),[0,0,1]);
});
