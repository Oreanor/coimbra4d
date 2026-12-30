import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { granjoPlot } from '../lib/town/granjo140.ts';
import type { House } from '../lib/town/city.ts';

const houses:House[]=JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz',import.meta.url))).toString()).houses;
const hall=houses.find(h=>h.seed===680048554)!;
const annex=houses.find(h=>h.seed===1334375190)!;
const corner=houses.find(h=>h.seed===1683463952)!;

test('Granjo keeps the upper windows above the adjoining single-storey annex',()=>{
  const wall=openings(new MeshKit(),hall,2026).find(s=>s.k===2 && Math.abs(s.l-22.35)<.1)!;
  assert.deepEqual(wall.floors.map(f=>f.length),[4,6]);
  const roof=granjoPlot(annex).lidar!.ridge;
  for(const [i,row] of wall.floors.entries())for(const w of row)
    assert.ok(w.u+wall.l/2-w.half>=8 || hall.floor+wall.levels[i]+w.y0>roof+.08);
  assert.equal(openings(new MeshKit(),annex,2026)[0].floors.length,1);
});

test('Granjo roof heights survive all detail levels without changing the source houses',()=>{
  for(const [h,target] of [[hall,36.69],[annex,24.08],[corner,41.8]] as const) {
    const original=structuredClone(h);
    for(const detail of [0,1,2] as const) {
      const kit=new MeshKit();
      buildHouse(kit,h,2026,detail);
      let peak=-Infinity;
      for(const g of kit.finish().values()) {
        const p=g.getAttribute('position');
        assert.ok(p.array.every(Number.isFinite));
        for(let i=0;i<p.count;i++)peak=Math.max(peak,p.getY(i));
        g.dispose();
      }
      assert.ok(Math.abs(peak-target)<.05,String(h.seed));
    }
    assert.deepEqual(h,original);
    const surveyed=granjoPlot(h);
    assert.equal(granjoPlot(surveyed),surveyed);
  }
});
