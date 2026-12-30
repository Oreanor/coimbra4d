import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {MeshKit} from '../lib/town/build.ts';
import {buildHouse,openings} from '../lib/town/houses.ts';
import {arcoPlot} from '../lib/town/arcoTraicao.ts';
import {roofHeight} from '../lib/town/roofPlanes.ts';
import type {House} from '../lib/town/city.ts';
import {drawnGround,groundOf} from '../scripts/town/ground.mjs';
import {inside} from '../scripts/town/outlines.mjs';

const city=JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString());
const original:House=city.houses.find((h:House)=>h.seed===1222987841);
const plot=arcoPlot(original),ring=plot.outline!,roof=plot.lidar!.compound!;
const terrain=drawnGround(await groundOf('public/today/dem/14',450));

test('The garden range steps up to the cross wing and drops behind the last hip',()=>{
  const y=(s:number,t:number)=>roofHeight(roof.slopes,ring[0],
    [142+(71.1*s-26*t)/Math.hypot(71.1,26),281.2-(26*s+71.1*t)/Math.hypot(71.1,26)],roof.groups);
  for(const [s,h] of [[6,82.45],[15,83.15],[41,84.94],[55,85.59],[71,85.08]])
    assert.ok(Math.abs(y(s,0)-h)<.02);
  assert.ok(y(55,3.4)>87 && y(1,2.7)<83.1);
  for(let x=140;x<214;x+=.25) for(let z=250;z<282;z+=.25) if(inside(ring,x,z))
    assert.ok(roofHeight(roof.slopes,ring[0],[x,z],roof.groups)>terrain(x,z)+.06);
});

test('The original outline and earlier years survive. All 14 garden openings clear the land',()=>{
  assert.equal(original.outline!.length,10);
  assert.equal(arcoPlot(plot),plot);
  assert.equal(openings(new MeshKit(),original,1934).length,10);
  const sides=openings(new MeshKit(),original,2026);
  assert.equal(sides.flatMap(s=>s.floors.flat()).length,14);
  for(const side of sides) for(const o of side.floors[0]) {
    const [x,z]=ring[side.k], [u,v]=ring[(side.k+1)%ring.length];
    for (const end of [-1,0,1]) {
      const t=.5+(o.u+end*o.half)/side.l;
      assert.ok(plot.floor+side.levels[0]+o.y0>terrain(x+t*(u-x),z+t*(v-z))+.05);
    }
  }
  for(const detail of [0,1,2] as const) {
    const kit=new MeshKit();
    buildHouse(kit,original,2026,detail);
    for(const g of kit.finish().values()) assert.ok(g.getAttribute('position').array.every(Number.isFinite));
  }
});
