import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { squareLevel } from '../lib/town/almedinaSquare.ts';
import { almedinaFronts, ENTRY, FRONTS, isAlmedinaFront, OFFICE } from '../lib/town/almedinaFronts.ts';
import { GABLE, isYellow, STAIR, stairFloors, YELLOW, YELLOW_LIGHTS, yellowFront, yellowPlot } from '../lib/town/almedinaStair.ts';
import { PALETTE } from '../lib/town/palette.ts';
import type { House } from '../lib/town/city.ts';
import { groundOf } from '../scripts/town/ground.mjs';
import { withVolumes } from '../scripts/town/volumes.mjs';
import { arcoAlmedina } from '../scripts/town/trace/arco-almedina.mjs';

const all: House[] = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()).houses;
const houses = all.filter(h => arcoAlmedina.has(h.seed) || h.seed===1320891522);
const ground = await groundOf('public/today/dem/14',450);
withVolumes({year:2026,houses},ground,true,new Map());
const house = (seed:number) => houses.find(h=>h.seed===seed)!;
const face = (seed:number,k:number) => openings(new MeshKit(),house(seed),2026)[k];

test('Arco de Almedina only surveys six ordinary buildings on their measured outlines', () => {
  assert.equal(arcoAlmedina.size,6);
  for (const [seed,trace] of arcoAlmedina) {
    const h=house(seed);
    assert.deepEqual(h.outline,trace.outline);
    assert.deepEqual(h.lidar?.compound?.slopes,trace.slopes);
    const kit=new MeshKit();
    buildHouse(kit,h,2026,0);
    const geometry=kit.finish();
    assert.ok(geometry.size);
    for(const part of geometry.values()) {
      assert.ok(part.getAttribute('position').array.every(Number.isFinite));
      part.dispose();
    }
  }
  assert.equal(house(2031687838).lidar?.compound?.panels?.length,2);
  assert.equal(house(2144336017).lidar?.compound?.caps?.[0].plane[2],42.69);
});

test('Arco Pequeno abutments retain exposed storeys and both returns of the corner rail', () => {
  assert.deepEqual(face(1006061788,0).floors.slice(1).map(row=>row.length),[3,3,3,5,5]);
  for(const k of [0,6]) {
    const rows=face(2072014029,k).floors;
    assert.deepEqual(rows.map(row=>row.length),[3,3,3,3,3]);
    assert.ok(rows[2][0].rail);
  }
  for(const k of [2,3]) assert.ok(face(916084493,k).floors.every(row=>!row.length));
});

test('Tower wall returns clear frames and railings below their crowns', () => {
  const east=face(1496646616,2).floors;
  assert.equal(east[2].length,2);
  assert.ok(east[2][0].u+east[2][0].half+.13 < -3.56);
  assert.equal(east[3].length,3);
  const end=face(1496646616,0).floors;
  assert.ok(end.slice(0,3).flat().every(w=>w.u+w.half+.13<.43));
  assert.equal(end[3].length,2);
  const rail=face(2031687838,4).floors[1];
  assert.equal(rail.length,4);
  assert.ok(rail.every(w=>w.balcony && (w.u+w.half+.32 < -1.77 || w.u-w.half-.32 > .63)));
});

test('The wall on the little square has its niche, its window and the shop, each over the paving (ticket 1426)', () => {
  const h=house(1496646616), rows=face(1496646616,9).floors, low=rows[0];
  assert.deepEqual(low.map(w=>w.pane),['dark','plain','shop']);
  assert.ok(Math.abs(low[0].u-ENTRY.niche.u)<.01 && Math.abs(low[1].u-ENTRY.window.u)<.01);
  // from the middle of the wall: the paving 0.5 m before it, 30.7 to 30.95 by the laser
  for (const w of low) {
    const street=squareLevel(-259.3+.066*(w.u+6.86)-.5,7.1+.998*(w.u+6.86));
    assert.ok(street>30.65 && street<31 && h.floor+w.y0>street && h.floor+w.y0<street+.4, `${w.u} ${street} ${h.floor+w.y0}`);
  }
  assert.ok(low.every((w,i)=>!i || w.u-w.half>low[i-1].u+low[i-1].half+.2));
  assert.deepEqual(rows.map(row=>row.length),[3,1,3,3]);
  assert.ok(Math.abs(h.floor+low[2].y1-34.95)<.1,'the head of the lower light on the photograph of 2025');
});

test('The three blank walls on the square have their fronts, from the paving to under their roofs (tickets 1426 and 1427)', () => {
  for (const seed of [FRONTS.book,FRONTS.pink,FRONTS.office]) {
    const h=all.find(h=>h.seed===seed)!;
    assert.ok(isAlmedinaFront(h,2026) && !isAlmedinaFront(h,1934));
    for (const detail of [0,1,2] as const) {
      const kit=new MeshKit(); almedinaFronts(kit,h,detail);
      let count=0, low=Infinity, high=-Infinity;
      for (const [matter,part] of kit.finish()) {
        assert.ok(matter in PALETTE,matter);
        const p=part.getAttribute('position');count+=p.count/3;
        for(let i=0;i<p.count;i++) {
          assert.ok(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)));
          low=Math.min(low,p.getY(i));high=Math.max(high,p.getY(i));
        }
        part.dispose();
      }
      assert.ok(count>0 && count<[6000,1600,400][detail],`${seed} ${detail}: ${count}`);
      if (!detail) assert.ok(low<30.6 && high>41,`${seed}: ${low} ${high}`);
    }
  }
  // the cornice where the laser of 2024 has it, the stone rows under it and clear of each other
  const [a,b]=OFFICE.rows;
  assert.ok(Math.abs(OFFICE.cornice[1]-42.2)<.1 && b[3]<OFFICE.cornice[0]-.5 && a[3]<b[2]-.5 && OFFICE.portal[3]<a[2]-.3);
});

test('The stair by the tower climbs to the green door of the yellow house at the corner the map leaves out (ticket 1460)', () => {
  const raw=house(YELLOW), h=yellowPlot(raw), o=h.outline!;
  assert.ok(isYellow(h,2026) && !isYellow(raw,2026) && yellowPlot(h)===h);
  assert.deepEqual(o.slice(2,5),raw.outline!.slice(2,5));
  // the roof where the laser of 2024 has it: the gable, the eaves by the corner, the pitch behind
  const {slopes,groups}=h.lidar!.compound!, over=(x:number,z:number)=>Math.max(...groups!.map(g=>Math.min(...g.map(i=>slopes[i][2]+slopes[i][0]*(x-o[0][0])+slopes[i][1]*(z-o[0][1])))));
  for (const [x,z,y] of [[-267.8,22.75,41.6],[-265.9,22.45,40.63],[-267.5,26.45,42.36],[-267.5,24.45,41.51]]) assert.ok(Math.abs(over(x,z)-y)<.2,`${x} ${z}: ${over(x,z)}`);
  // no openings of its own where the walls are drawn by hand
  for (const k of [0,4,5,6]) assert.ok(face(YELLOW,k).floors.every(row=>!row.length));
  // eleven even rises, from the slab to the sill of the door
  const [treads,slab]=stairFloors(), up=(i:number)=>treads.slope!(-261.8-.921*(STAIR.first+STAIR.tread*(i+.5))-.39*.7,22.36+.39*(STAIR.first+STAIR.tread*(i+.5))-.921*.7);
  assert.equal(slab.height,STAIR.slab);
  for (let i=0;i<STAIR.rises;i++) assert.ok(Math.abs(up(i)-(i?up(i-1):STAIR.slab)-.2036)<.001,`${i}`);
  assert.ok(Math.abs(up(STAIR.rises-1)-YELLOW_LIGHTS.door.y0)<1e-9);
  for (const detail of [0,1,2] as const) {
    const kit=new MeshKit(); yellowFront(kit,h,detail);
    let count=0, high=-Infinity;
    for (const [matter,part] of kit.finish()) {
      assert.ok(matter in PALETTE,matter);
      const p=part.getAttribute('position'); count+=p.count/3;
      for (let i=0;i<p.count;i++) { assert.ok(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i))); high=Math.max(high,p.getY(i)); }
      part.dispose();
    }
    assert.ok(count>0 && count<[9000,2600,500][detail],`${detail}: ${count}`);
    assert.ok(high<GABLE.top+.1,`${high}`);
  }
});

test('Ferreira Borges 2442 keeps all four exposed windows above the revised roof of 2846', () => {
  for (const k of [2,3]) {
    const wall=face(1320891522,k);
    assert.equal(wall.floors[4].length,2);
    assert.ok(wall.floors.slice(1,4).flat().every(w=>k===3 && w.u>2.3));
    if(k===2) for(const w of wall.floors[4])
      assert.ok(house(1320891522).floor+wall.levels[4]+w.y0>=(w.u>0?41.79:41.41));
  }
});
