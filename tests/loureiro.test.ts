import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loureiroSurvey } from '../lib/town/loureiroSurvey.ts';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import type { House } from '../lib/town/city.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const bySeed = (seed:number) => houses.find(h=>h.seed===seed)!;
const walls = (seed:number) => openings(new MeshKit(),bySeed(seed),2026);
const rows = (seed:number,k:number) => walls(seed).find(w=>w.k===k)!.floors;

test('Loureiro keeps both rows stepping up to the square and one rail per shared balcony', () => {
  for (const [seed,counts] of [
    [244272766,[4,2,2]], [1290470720,[4,3,3]], [677454327,[4,3,3,3]],
    [670556800,[3,3,3]], [495015184,[2,2,2,2,2]], [1645710753,[3,1,1,1]],
    [1404589845,[2,1,2,2]],
  ] as const) {
    const front = rows(seed,0);
    assert.deepEqual(front.map(r=>r.length),counts);
    if (seed===495015184 || seed===1404589845) {
      const pair=front[seed===495015184?3:2];
      assert.equal(pair.filter(o=>o.balcony).length,1);
      const rail=pair[0].rail!;
      assert.ok(rail[0]<pair[0].u-pair[0].half && rail[1]>pair[1].u+pair[1].half);
    }
    for (const detail of [0,1,2] as const) {
      const kit=new MeshKit();
      buildHouse(kit,bySeed(seed),2026,detail);
      const mesh=kit.finish();
      assert.ok(mesh.size);
      for (const part of mesh.values()) {
        assert.ok(part.getAttribute('position').array.every(Number.isFinite));
        part.dispose();
      }
    }
  }
});

test('Loureiro 51–53 keeps glazed entrance doors and the two exposed rear windows', () => {
  const doors=rows(495015184,0)[0];
  assert.equal(doors.filter(o=>o.pane==='door' && o.glazed && o.colour==='doorRed').length,2);
  const top=rows(495015184,0)[4];
  assert.ok(top.length===2 && top.every(o=>o.pane==='casement' && o.sill && !o.balcony));
  const kit=new MeshKit();
  buildHouse(kit,bySeed(495015184),2026,0);
  const mesh=kit.finish();
  const rail=mesh.get('ironWhite')!.getAttribute('position');
  assert.ok(Array.from({length:rail.count},(_,i)=>rail.getY(i)).some(y=>y>101 && y<103));
  for(const part of mesh.values()) part.dispose();
  assert.deepEqual(rows(495015184,2).map(row=>row.length),[0,0,0,1,1]);
  assert.equal(rows(1645710753,0)[1][0].pane,'sash');
});

test('Matemática yard has two pairs of roof lights and a separate hip above the return', () => {
  for (const seed of [1645710753,1404589845]) {
    const kit=new MeshKit();
    buildHouse(kit,bySeed(seed),2026,0);
    const mesh=kit.finish();
    const glass=mesh.get('glassRoof')!.getAttribute('position');
    assert.equal(glass.count,12);
    for(let i=0;i<glass.count;i++) {
      assert.ok(glass.getZ(i)<-63 && glass.getY(i)>105.4);
      assert.equal(glass.getX(i)<0,seed===1645710753);
    }
    if(seed===1645710753) {
      const tile=mesh.get('tileOld')!.getAttribute('position');
      const roof=Array.from({length:tile.count},(_,i)=>[tile.getX(i),tile.getY(i),tile.getZ(i)]);
      assert.ok(roof.some(([x,y,z])=>x>0 && z<-70 && y>108.3));
      assert.ok(roof.every(([x,y,z])=>x>=-1.1 || z>-69.3 || y<105.7));
      assert.deepEqual(rows(seed,6).map(row=>row.length),[0,1,1,1]);
    }
    for(const part of mesh.values()) part.dispose();
  }
  assert.deepEqual(rows(670556800,2).map(row=>row.length),[0,0,0]);
});

test('Loureiro shared walls retain the high and laterally exposed bays', () => {
  for (const [seed,k] of [
    [92465087,2],[736783326,2],[1498452508,4],[1645710753,2],[1645710753,4],
    [1807776070,2],[1404589845,2],[1667884079,2],[670556800,2],[1506459208,3],
  ] as const) assert.equal(rows(seed,k).flat().length,0);
  assert.deepEqual(rows(677454327,2).map(r=>r.length),[0,0,0,3]);
  const end=rows(1564685402,4);
  // 503 ends 1.6 m short of its plot: a low shed stands there (pass-62.md).
  assert.deepEqual(end.map(r=>r.length),[0,2,3]);
  assert.ok(end[1].every(o=>Math.abs(o.u)>2));
});

test('Loureiro 503 keeps its west wing, lantern and yard shed',()=>{
  const h=loureiroSurvey(bySeed(1564685402));
  const [house,shed]=h.lidar!.parts!;
  assert.equal(house.groups!.length,5);
  assert.equal(house.caps!.filter(c=>c.finish==='slate').length,1);
  assert.equal(house.caps!.filter(c=>c.dormer).length,3);
  assert.ok(shed.eaves<house.eaves-7);
});
