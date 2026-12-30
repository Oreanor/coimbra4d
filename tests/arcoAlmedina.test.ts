import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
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
  assert.equal(face(1496646616,9).floors[0].filter(w=>w.pane==='shop' && w.half>1.5).length,2);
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
