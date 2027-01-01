import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../lib/town/build.ts';
import type { Town } from '../lib/town/city.ts';
import { unpack } from '../lib/town/unpack.ts';
import { flightSurvey } from '../lib/town/monuments/flightSurvey.ts';
import { faculty } from '../lib/town/monuments/modernBlocks.ts';
import { JERONIMO_KINDS } from '../lib/town/monuments/saoJeronimo.ts';

const today: Town = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString());
const wards = 'sao-jeronimo-wards-1920';

function draw(id: string, detail: 0|1|2, year: number, asId = id, town = today) {
  const m = town.monuments.find(it => it.id === id);
  assert.ok(m);
  const kit = new MeshKit();
  const build = id === wards ? JERONIMO_KINDS.jeronimoChurch : faculty;
  build(kit, {...m, id: asId}, () => 0, detail, year);
  let top = -Infinity, rims = 0, count = 0, front = -Infinity;
  for (const [name, geometry] of kit.finish()) {
    const p = geometry.getAttribute('position');
    count += p.count;
    for (let i=0; i<p.count; i++) {
      const y = p.getY(i);
      assert.ok(Number.isFinite(p.getX(i) + y + p.getZ(i)));
      top = Math.max(y, top);
      if (p.getZ(i) > -8) front = Math.max(front,y);
      if (name === 'marble' && Math.abs(y-26.35)<.001) rims++;
    }
  }
  return {top: Math.round(top*100)/100, rims, count, front};
}

test('runtime bounds match close geometry without lifting the front wing', async () => {
  const town = await unpack(readFileSync('public/today/town.json.gz'));
  for (const id of ['physics',wards,'general-library']) {
    const actual = draw(id,0,town.year,id,town);
    assert.equal(town.monuments.find(m => m.id === id)?.size[2],actual.top);
    assert.deepEqual(actual,draw(id,0,town.year));
  }
});

test('Alta survey reaches the present town and keeps the measured skyline at all distances', () => {
  for (const level of [0,1,2] as const) {
    const physics = draw('physics',level,today.year);
    assert.equal(physics.top,28);
    assert.equal(physics.rims>0,level!==2);
    assert.equal(draw(wards,level,today.year).top,level===2 ? 22.3 : 22.8);
    assert.equal(draw('general-library',level,today.year).top,flightSurvey.library[1]);
  }
});

test('measurements apply only to the surveyed monuments today', () => {
  for (const id of ['physics',wards]) {
    const unchanged = draw(id,0,2025,'other');
    assert.deepEqual(draw(id,0,2025),unchanged);
    assert.deepEqual(draw(id,0,today.year,'other'),unchanged);
    assert.notDeepEqual(draw(id,0,today.year),unchanged);
  }
});

test('the library of 1956 has its measured form in every year it stands', () => {
  assert.deepEqual(draw('general-library',0,1960),draw('general-library',0,today.year));
  assert.notDeepEqual(draw('general-library',0,1960,'other'),draw('general-library',0,1960));
});

test('only the three reviewed vents reach the close and intermediate roof mesh', () => {
  const m = today.monuments.find(it => it.id === 'physics')!;
  assert.equal(flightSurvey.vents.length,3);
  for (const level of [0,1,2] as const) {
    const kit = new MeshKit();
    faculty(kit,m,()=>0,level,today.year);
    const caps = kit.finish().get('iron')?.getAttribute('position');
    for (const [x,z,,height] of flightSurvey.vents) {
      let found = false;
      if (caps) for (let i=0; i<caps.count; i++) {
        if (Math.hypot(caps.getX(i)-x,caps.getZ(i)-z)<1 && Math.abs(caps.getY(i)-height)<.001) found = true;
      }
      assert.equal(found,level!==2);
    }
  }
});
