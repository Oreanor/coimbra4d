import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../lib/town/build.ts';
import { buildHouse,doorways,openings } from '../lib/town/houses.ts';
import { matosoWing,matosoShed,matosoYard } from '../lib/town/matosoYard.ts';
import { PALETTE } from '../lib/town/palette.ts';
import type { House } from '../lib/town/city.ts';

const houses:House[]=JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const plot=(seed:number)=>houses.find(h=>h.seed===seed)!;

test('11D repeats four bays with recessed loggias at the ends facing the yard',()=>{
  const walls=openings(new MeshKit(),plot(2071192388),2026);
  const back=walls.find(w=>w.k===2)!;
  assert.equal(back.floors.length,7);
  // The ground floor and the shop mezzanine show no openings to the yard.
  for(const row of back.floors.slice(0,2))assert.equal(row.length,0);
  for(const row of back.floors.slice(2)){
    assert.deepEqual(row.map(o=>o.pane),['loggia','plain','plain','loggia']);
    assert.ok(row.every(o=>Math.abs(o.half-row[0].half)<.001));
  }
});

test('the first descent runs away from the door and the canopy meets the lower landing',()=>{
  const wing=new MeshKit();
  matosoYard(wing,plot(matosoWing),0);
  const t=wing.finish().get('lead')!.getAttribute('position');
  const edges=new Map<number,number>();
  for(let i=0;i<t.count;i++)if(t.getY(i)>80&&t.getZ(i)<140.79)
    edges.set(Math.round((t.getY(i)-80.1)/.16),t.getX(i));
  const steps=[...edges].sort(([a],[b])=>b-a);
  assert.equal(steps.length,10);
  assert.ok(steps.slice(1).every(([,x],i)=>x<steps[i][1]));
  const shed=new MeshKit();
  matosoYard(shed,plot(matosoShed),0);
  const top=shed.finish().get('wine')!.getAttribute('position');
  assert.ok(Math.abs(Math.max(...Array.from({length:top.count},(_,i)=>top.getY(i)))-78.5)<.1);
});

test('Castro Matoso keeps the courtyard and gardens in the present scene',()=>{
  const h=plot(matosoWing);
  const k=new MeshKit();
  buildHouse(k,h,2026,0);
  const mesh=k.finish();
  for(const name of ['wine','glass','iron','slate','lawn','hedge','orange'])assert.ok(mesh.has(name),name);
  const p=mesh.get('slate')!.getAttribute('position');
  for(const y of [76.9,78.5,80.1,81.7])
    assert.ok(Array.from({length:p.count},(_,i)=>p.getY(i)).some(v=>Math.abs(v-y)<.001));
  assert.equal(doorways(new MeshKit(),h,2026).length,1);
  assert.equal(doorways(new MeshKit(),plot(matosoShed),2026).length,0);
  const old=new MeshKit();
  buildHouse(old,h,1950,0);
  assert.ok(!old.finish().has('lawn'));
});

test('balcony survey uses known materials and finite vertices at all detail levels',()=>{
  for(const seed of [matosoWing,matosoShed,1469908500,642294113,834954609,394775551,985208035]){
    for(const detail of [0,1,2] as const){
      const k=new MeshKit();
      assert.equal(matosoYard(k,plot(seed),detail),seed===matosoWing||seed===matosoShed);
      for(const [name,g] of k.finish()){
        assert.ok(name in PALETTE,name);
        assert.ok(g.getAttribute('position').array.every(Number.isFinite));
      }
    }
  }
});
