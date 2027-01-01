import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import type { House } from '../lib/town/city.ts';

import { couracaBeco, portagemLower } from '../lib/town/couracaBeco.ts';
import type { Look } from '../lib/town/houses.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const bySeed = (seed:number) => houses.find(h=>h.seed===seed)!;
const walls = (seed:number) => openings(new MeshKit(),bySeed(seed),2026);
const rows = (seed:number,k:number) => walls(seed).find(w=>w.k===k)!.floors;

test('Couraça 85 and 89 have five tiers, including the shallow upper lights at 85',()=>{
  const yellow=rows(1122405556,0),grey=rows(328399343,0);
  assert.deepEqual(yellow.map(a=>a.length),[2,2,2,2,2]);
  assert.ok(yellow[3][0].rail && yellow[3][0].rail[1]>2.5);
  assert.ok(yellow[4][0].y1-yellow[4][0].y0<1);
  assert.deepEqual(grey.map(a=>a.length),[3,3,3,3,3]);
  assert.deepEqual(grey[0].map(o=>o.pane),['door','casement','casement']);
  assert.ok(grey[0][0].transom);
});

test('Couraça 91 faces downhill on edge four and keeps the four free lights on the short return',()=>{
  const side=walls(1731631814).find(s=>s.k===4)!;
  assert.ok(side.levels[0]<-4);
  assert.deepEqual(side.floors.map(a=>a.length),[3,3,3,3]);
  assert.equal(side.floors[0][1].pane,'door');
  assert.ok(side.floors.flat().every(o=>o.rise));
  assert.ok(side.floors[3][0].rail);
  const back=rows(1731631814,2).flat();
  // By the laser 3786 stands 84.5 m high against the far end: three more lights looked into its wall (ticket 1088).
  assert.equal(back.length,4);
  assert.ok(back.every(o=>o.u+o.half<1));
});

test('Couraça 93–97 clears the rising pavement below eight single balconies',()=>{
  const street=rows(2125700041,0);
  assert.deepEqual(street.map(a=>a.length),[3,6,6,6]);
  assert.ok(street[0].every(o=>o.y1-o.y0+(o.rise??0)>1.9));
  assert.ok(street[0][0].rise);
  assert.equal(street.flat().filter(o=>o.balcony).length,8);
  assert.deepEqual(rows(2125700041,3).slice(1).map(a=>a.length),[3,3,3]);
});

test('Couraça 99–103 keeps the attic caps, arched bays and shared balcony',()=>{
  const house=bySeed(1049714021),street=rows(house.seed,0);
  assert.deepEqual(street.map(a=>a.length),[3,5,5,5]);
  assert.ok(street.flat().every(o=>o.rise));
  assert.equal(street[2].filter(o=>o.rail).length,1);
  const roof=couracaBeco(house,{} as Look).roof.compound!;
  assert.equal(roof.caps?.filter(c=>c.dormer).length,5);
  assert.equal(roof.panels?.length,3);
  assert.equal(rows(house.seed,1).flat().length,0);
  assert.ok(rows(house.seed,9)[3].some(o=>o.u>4));
});

test('Couraça roof heights and finite geometry at all detail levels',()=>{
  for(const [seed,peak] of [[328399343,86.94],[2125700041,90.44],[1122405556,84.04],[1049714021,96.7]]){
    for(const detail of [0,1,2] as const) {
      const kit=new MeshKit();
      buildHouse(kit,bySeed(seed),2026,detail);
      let top=-Infinity;
      for(const geo of kit.finish().values()){
        const vertices=geo.getAttribute('position');
        assert.equal(vertices.count%3,0);
        assert.ok(vertices.array.every(Number.isFinite));
        for(let i=0;i<vertices.count;i++) top=Math.max(top,vertices.getY(i));
        geo.dispose();
      }
      assert.ok(Math.abs(top-peak)<.32,seed+' at detail '+detail+': '+top);
    }
  }
});

test('Couraça 57 to 73 retain the rear lights, entrance pairs and recessed top floor',()=>{
  assert.deepEqual(rows(1177592334,0).map(a=>a.length),[3,2,2,2]);
  assert.deepEqual(rows(243075514,0).map(a=>a.length),[2,2,2,2]);
  assert.ok(rows(243075514,0)[0][0].half>1);
  assert.equal(couracaBeco(bySeed(243075514),{} as Look).setbackDepth,.4);
  assert.deepEqual(rows(2047161869,0)[0].map(o=>o.pane),['door','casement','door']);
  assert.deepEqual(rows(1251275457,0).map(a=>a.length),[4,4,4]);
  // No photograph shows its back. By the laser of 2024 the garden there lies over the eaves, but for a well at the west end (ticket 1089).
  assert.ok(rows(1251275457,2).flat().length===2 && rows(1251275457,2).flat().every(o=>o.u>2));
});

test('Couraça 39 to 55 preserve two dormers per slope and leave the shared walls blind',()=>{
  const original=bySeed(1001471632);
  const current:House={...original,floor:59.95,outline:[[-159.9,267.5],[-152.6,268.9],[-149.9,260.2],[-157.2,258.4]]};
  for(const house of [original,current]){
    const caps=couracaBeco(house,{} as Look).roof.compound!.caps!.filter(c=>c.dormer);
    assert.equal(caps.filter(c=>c.ring[0][1]>c.ring[1][1]).length,2);
    assert.equal(caps.filter(c=>c.ring[0][1]<c.ring[1][1]).length,2);
    for(const {ring} of caps) for(const [x,z] of ring) {
      const r=house.outline!;
      assert.ok(r.every(([a,b],j)=>{
        const [u,v]=r[(j+1)%r.length];
        return (u-a)*(z-b)<(v-b)*(x-a);
      }));
    }
  }
  assert.deepEqual(rows(707973136,0).map(a=>a.length),[3,4,3,3]);
  assert.deepEqual(rows(402452983,0).map(a=>a.length),[5,4,4,4]);
  assert.deepEqual(rows(1384031721,0).map(a=>a.length),[3,2,3,3]);
  assert.equal(rows(402452983,4).flat().length,0);
  assert.equal(rows(1384031721,2).flat().length,0);
  const side=rows(1384031721,6).flat();
  // The lights towards the street stood within 20 cm of no. 39, which rises
  // over them (ticket 473): only the end behind it keeps one.
  assert.ok(side.length===1 && side[0].u<0);
});

test('Couraça 31 to 37 distinguish the two ground floors and roofs',()=>{
  const west=319393768,east=1452503443;
  assert.deepEqual(rows(west,0)[0].map(o=>o.pane),['casement','door','door']);
  assert.deepEqual(rows(east,0)[0].map(o=>o.pane),['door','casement','door']);
  assert.ok(rows(east,0)[0].filter(o=>o.pane==='door').every(o=>o.glazed && o.grid?.[0]===3));
  assert.ok(rows(west,0)[0].filter(o=>o.pane==='door').every(o=>o.shopfront?.leaf==='panelPair'));
  assert.equal(couracaBeco(bySeed(west),{} as Look).roof.compound!.caps?.filter(c=>c.dormer).length,1);
  const roof=couracaBeco(bySeed(east),{} as Look).roof.compound!;
  assert.equal(roof.panels?.length,2);
  assert.ok(roof.caps?.some(c=>c.chimney));
});

test('Couraça 9 leaves the terrace open and preserves all three guarded windows',()=>{
  const h=527429633,street=rows(h,0);
  assert.deepEqual(street.map(row=>row.length),[4,4,4,3]);
  assert.ok(street[0].every(o=>o.rise && o.rise>0));
  assert.equal(street[1].filter(o=>o.rail).length,1);
  assert.equal(street[1].find(o=>o.rail)?.ironwork?.corbels,8);
  assert.equal(couracaBeco(bySeed(h),{} as Look).roof.compound!.groups.length,2);
  assert.ok(street[3].every(o=>o.guard && o.u-o.half> -1.86));
  for(const k of [3,4,5]) assert.equal(rows(h,k).flat().length,0);
  assert.ok(rows(h,6)[3].length>0);
});

test('Couraça bend has two corner balconies and a clear west end',()=>{
  assert.equal(rows(1791255036,0)[0][0].shopfront?.leaf,'panelPair');
  assert.equal(rows(286717661,0)[0][0].pairedLights,'small');
  assert.equal(rows(1791255036,1).flat().filter(o=>o.balcony).length,2);
  assert.equal(rows(286717661,2).flat().length,0);
  assert.ok(rows(1145546467,1)[1][0].rise);
  assert.equal(rows(1145546467,2).flat().filter(o=>o.balcony).length,2);
  assert.equal(rows(1145546467,1)[0].length,0);
  assert.ok(rows(1145546467,2)[0][0].rise);
  const caps=portagemLower(bySeed(1145546467),{} as Look).roof.compound!.caps!;
  assert.equal(caps.filter(c=>c.dormer).length,4);
  assert.equal(caps.filter(c=>c.chimney).length,2);
});
