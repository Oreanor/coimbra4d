import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import type { House } from '../lib/town/city.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const bySeed = (seed:number) => houses.find(h=>h.seed===seed)!;
const walls = (seed:number) => openings(new MeshKit(),bySeed(seed),2026);
const rows = (seed:number,k:number) => walls(seed).find(w=>w.k===k)!.floors;

test('João Jacinto 3 shares one rail only on the short uphill end', () => {
  const end=rows(507091899,2);
  assert.deepEqual(end[1].map(o=>o.pane),['door','casement']);
  const sill=end[1][1];
  assert.ok(sill.cellarLight && sill.cellarLight.y1+.2<sill.y0 && sill.cellarLight.half<sill.half);
  const pair=end[2];
  assert.equal(pair.filter(o=>o.balcony).length,1);
  assert.ok(pair.every(o=>o.y0<.1 && o.u-o.half>pair[0].rail![0] && o.u+o.half<pair[0].rail![1]));
  assert.equal(rows(507091899,0)[1].filter(o=>o.balcony).length,2);
  assert.equal(walls(1799486855)[0].levels[1],3.26);
});

test('João Jacinto 1–5 preserves stair glazing, entrance clearance and upper windows', () => {
  const front=walls(797348563)[0], entry=front.floors[0][3];
  assert.ok(entry.y1-entry.y0>=2);
  const light=front.floors.slice(1).map(row=>row[3]);
  assert.ok(light.every(o=>o.curtain?.panes===2 && o.curtain.blockRows===5));
  assert.ok(Math.abs(front.levels[1]+light[0].y1-front.levels[2]-light[1].y0)<.03);
  assert.ok(rows(1799486855,0)[1].every(o=>!o.transom));
  for (const seed of [797348563,507091899,1799486855]) for (const detail of [0,1,2] as const) {
    const kit=new MeshKit();
    buildHouse(kit,bySeed(seed),2026,detail);
    for (const part of kit.finish().values()) {
      assert.ok(part.getAttribute('position').array.every(Number.isFinite));
      part.dispose();
    }
  }
});

test('João Jacinto uphill door sequence and upper window counts', () => {
  for (const [seed,doors,upper] of [
    [797348563,[3],4], [1799486855,[2],3], [412799401,[2],3],
    [1562329972,[0,2],3], [362827854,[1],2],
  ] as const) {
    const front=rows(seed,0);
    assert.deepEqual(front[0].flatMap((o,i)=>o.pane==='door' ? [i] : []),doors);
    assert.ok(front.slice(1).every(row=>row.length===upper));
  }
  assert.ok(rows(797348563,0).slice(1).every(row=>row[3].pane==='plain'));
});

test('Loureiro opposite the Beco retains the attic and the garage beside 34', () => {
  const west=rows(706007128,0), east=rows(41929119,0);
  // Three full storeys. The fourth level is a light in the measured gable.
  assert.deepEqual(west.map(f=>f.length),[3,2,2]);
  const kit=new MeshKit();
  buildHouse(kit,bySeed(706007128),2026,0);
  const mesh=kit.finish();
  const vertices=(material:string)=>{
    const p=mesh.get(material)!.getAttribute('position');
    return Array.from({length:p.count},(_,i)=>[p.getX(i),p.getY(i),p.getZ(i)]);
  };
  const ridge=vertices('tile').filter(([,y])=>y>96.9);
  assert.ok(ridge.some(([,y,z])=>z<-66.9 && y<97.1));
  assert.ok(ridge.some(([,y,z])=>z>-62.1 && y<97.1));
  assert.ok(vertices('glass').some(([x,y,z])=>x<-68 && x>-70.2 && y>95 && z<-66.8));
  for (const part of mesh.values()) part.dispose();
  assert.deepEqual(west[0].map(o=>o.pane),['casement','door','door']);
  assert.ok(west.flat().every(o=>!o.balcony));
  assert.deepEqual(east[0].map(o=>o.pane),['door','door']);
  assert.ok(east[0][1].half>1 && east[1][0].u===east[0][0].u);
  const gate=east[0][1];
  assert.ok(gate.blind && gate.y1-gate.y0>2 && gate.y1-gate.y0<2.35);
});

test('Party walls stop at the adjacent roofs on both Loureiro lanes and João Jacinto', () => {
  for (const [seed,k,counts] of [
    [794371769,3,[0,0,0]],
    [797348563,2,[0,0,0]],
    [67875291,2,[0,0]],
    [67875291,4,[0,0]],
    [1957864136,2,[0,0]],
    // Blind along its whole height in the survey of the lane.
    [1909643153,2,[]],
    [706007128,2,[0,0,0]],
    [41929119,2,[0,0,0]],
    [1210229718,2,[0,0,0,0,0]],
    // Its one light stood 10 cm from a wall that rises over its head (ticket 473).
    [1636531542,2,[0,0,0,0]],
  ] as const) assert.deepEqual(rows(seed,k).map(row=>row.length),counts);
});

// Ticket 401. CMC 2008, São Salvador p. 4: a door between two windows, three rows of three over it,
// and door 11 one storey up on the short wall beside the terrace.
test('São Salvador 9-11 has the four storeys of its photograph', () => {
  assert.deepEqual(rows(1210229718,0).map(row=>row.length),[3,3,3,3]);
  assert.deepEqual(rows(1210229718,0)[0].map(o=>o.pane==='door'),[false,true,false]);
});
