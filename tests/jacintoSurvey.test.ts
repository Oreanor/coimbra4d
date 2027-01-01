import test from 'node:test';
import assert from 'node:assert/strict';
import { slopesOf } from './roofTop.ts';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House } from '../lib/town/city.ts';
import { jacintoSurvey } from '../lib/town/jacintoSurvey.ts';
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
  return Math.max(...Array.from(slopesOf(mesh(h)),g=>g.boundingBox!.max.y));
}

test('João Jacinto 33 has four grilles, a wooden bay and a pergola',()=>{
  const h=house(497751054),rows=openings(new MeshKit(),h,2026)[0].floors;
  assert.deepEqual(rows.map(row=>row.length),[5,4,3]);
  assert.equal(rows[0].filter(o=>o.grille==='grid').length,4);
  assert.equal(rows[0][4].pane,'door');
  const side=openings(new MeshKit(),h,2026).find(w=>w.k===3)!;
  assert.deepEqual(side.floors.map(f=>f.length),[0,0,3]);
  assert.ok(h.floor+side.levels[2]+side.floors[2][2].y0>82.1);
  const kit=mesh(h);
  const parts=kit.finish(),white=parts.get('white')!.getAttribute('position');
  assert.ok(parts.has('timber'));
  const ys=Array.from({length:white.count},(_,i)=>white.getY(i));
  assert.ok(ys.some(v=>Math.abs(v-85.85)<.01));
  assert.ok(ys.some(v=>Math.abs(v-80.59)<.01));
});

test('João Jacinto 35 keeps the left door and three levels after lowering the ridge',()=>{
  const h=house(1425230928),prev=structuredClone(h);
  const rows=openings(new MeshKit(),h,2026)[0].floors;
  assert.deepEqual(rows.map(row=>row.length),[2,2,2]);
  assert.equal(rows[0][0].pane,'door');
  assert.ok(Math.abs(highest(h)-85.57)<.24,String(highest(h)));
  assert.deepEqual(h,prev);
  const other={...h,floors:3};
  assert.equal(jacintoSurvey(other),other);
});

test('the two raised roofs have continuous ridges',()=>{
  for(const seed of [618682508,847037014]) {
    const h=jacintoSurvey(house(seed));
    const [a,b]=h.lidar!.compound!.caps!;
    const [[x,z]]=h.outline!;
    for(const [u,v] of b.ring.slice(0,2)) {
      const [m,n]=[a,b].map(({plane:[i,j,k]})=>i*(u-x)+j*(v-z)+k);
      assert.ok(Math.abs(m-n)<.005,String([seed,m,n]));
    }
  }
});
