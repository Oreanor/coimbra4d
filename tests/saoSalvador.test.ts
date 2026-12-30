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

test('São Salvador corners retain the two entrances at the square and the grille at Apóstolos', () => {
  const largo = rows(455590762,3);
  assert.deepEqual(largo[0].map(o=>o.pane),['door','door']);
  assert.equal(largo[1][0].balcony,'iron');
  assert.ok(largo[0].every(o=>o.glazed && o.colour==='doorRed'));
  assert.equal(largo[2].length,2);
  assert.deepEqual(rows(455590762,0).map(r=>r.length),[4,3,2]);
  assert.deepEqual(rows(864662999,0)[0].map(o=>o.pane),['door','door','door','casement']);
  assert.equal(rows(864662999,1)[0][0].grille,'grid');
  const rua=rows(864662999,0), side=rows(864662999,1);
  assert.deepEqual(rua.map(r=>r.length),[4,3,4]);
  assert.deepEqual(rua[2].map(o=>!!o.apron),[false,false,true,true]);
  assert.ok(side[1][0].blind && side[1][0].apron);
  assert.ok(side[2].length===2 && side[2].every(o=>o.apron));
  for (const seed of [455590762,864662999]) for (const detail of [0,1,2] as const) {
    const kit = new MeshKit();
    buildHouse(kit,bySeed(seed),2026,detail);
    const geometry = kit.finish();
    assert.ok(geometry.size);
    for (const part of geometry.values()) {
      assert.ok(part.getAttribute('position').array.every(Number.isFinite));
      part.dispose();
    }
  }
});

test('São Salvador shared walls retain the high and laterally exposed bays', () => {
  for (const [seed,edges] of [
    [1624380967,[3,4,5]], [63072220,[2]], [2138305326,[2]], [864662999,[2]],
    [935690220,[2]], [404876758,[2]], [222140122,[0]],
  ] as const) {
    const sides = walls(seed);
    for (const k of edges) assert.equal(sides.find(s=>s.k===k)?.floors.flat().length??0,0);
  }
  assert.deepEqual(rows(404876758,4).map(r=>r.length),[0,0,2]);
  // The earlier export has an upper window. The surveyed single-storey
  // connector ends below its sill and has no independent street door.
  if(bySeed(222140122).front?.profile?.eaves===98.12) {
    assert.equal(bySeed(222140122).floors,1);
    assert.equal(walls(222140122).flatMap(w=>w.floors.flat()).length,0);
  } else assert.deepEqual(rows(222140122,2).map(r=>r.length),[0,0,1]);
  const end = rows(1862711136,0);
  if(bySeed(1862711136).front?.profile?.eaves===88.36) {
    assert.deepEqual(end[0].map(o=>o.pane),['casement','door','casement']);
    assert.equal(rows(1862711136,2)[1].filter(o=>o.balcony==='iron').length,2);
  } else {
    assert.deepEqual(end.map(r=>r.length),[2,2]);
    assert.ok(end.flat().every(o=>o.u-o.half>1));
  }
});
