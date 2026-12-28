import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../lib/town/build.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import type { House, Town } from '../lib/town/city.ts';
import { PALETTE } from '../lib/town/palette.ts';

function mesh(h: House, year: number, detail: 0 | 1 | 2 = 0) {
  const kit = new MeshKit();
  buildHouse(kit,h,year,detail);
  return kit.finish();
}

const shop: House = {at:[0,0],turn:180,w:14.56,d:3.6,seed:826238331,floor:10,foot:9,floors:2,kind:'taberna'};
test('later infill follows the width and level of each former shop on a slope', () => {
  const front = (year: number) => openings(new MeshKit(),shop,year,(x)=>10.18+x*.023)[0].floors[0];
  const old = front(100), now = front(650);
  const patches = now.filter(o=>o.infill);
  assert.ok(patches.length>=2);
  for (const o of patches) {
    const bay = old.find(b=>b.u===o.u)!;
    assert.equal(bay.pane,'taberna');
    assert.ok(o.half<bay.half);
    assert.deepEqual(o.infill,{half:bay.half,y0:bay.y0,y1:bay.y1,seed:bay.seed});
  }
  for (const level of [0,1,2] as const) {
    assert.equal(mesh(shop,650,level).has('rubbleDark'),level<2);
    assert.equal(mesh({...shop,front:{ground:'d'}},650,level).has('rubbleDark'),false);
  }
});

test('early houses on the published plots have finite geometry, with distinct uses by period', () => {
  for (const [id,year] of [['aeminium',100],['y650',650],['qulumriya',1000]] as const) {
    const town: Town = JSON.parse(gunzipSync(readFileSync(new URL('../public/'+id+'/town.json.gz',import.meta.url))).toString());
    const courts = town.houses.filter(h=>h.kind==='court' || h.kind==='domus');
    let wet=0, planted=0, jars=0;
    for (const h of town.houses) {
      const parts = mesh(h,year);
      assert.ok(!parts.has('glass'));
      for (const [mat,g] of parts) {
        assert.ok(mat in PALETTE && Number.isFinite(g.boundingSphere?.radius),id+' / '+h.seed+' / '+mat);
        g.dispose();
      }
      if (!courts.includes(h)) continue;
      if (parts.has('water')) wet++;
      if (parts.has('leaf')) planted++;
      if (parts.has('clay') || parts.has('clayPale')) jars++;
    }
    if (year===100) assert.ok(wet>0 && planted>0 && planted<wet);
    if (year===650) assert.ok(wet>0 && wet<courts.length && !planted);
    if (year===1000) assert.ok(!wet && planted>0 && planted<courts.length && jars>0 && jars<courts.length);
    else assert.equal(jars,0);
  }
});
