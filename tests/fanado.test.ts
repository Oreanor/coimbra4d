import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House } from '../lib/town/city.ts';
import { fanadoSurvey } from '../lib/town/fanado.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';

const town:{houses:House[]}=JSON.parse(gunzipSync(
  readFileSync(new URL('../public/today/town.json.gz',import.meta.url))).toString());
const house=(seed:number)=>town.houses.find(h=>h.seed===seed)!;
function mesh(h:House) {
  const kit=new MeshKit();
  buildHouse(kit,h,2026,0);
  return kit;
}

test('Fanado 3275 retains two surveyed wings, the shared pitch and both lights',()=>{
  const h=house(1928315554),p=fanadoSurvey(h).lidar!.parts!;
  assert.deepEqual(p.map(w=>w.eaves),[29.7,26.9,32.6]);
  assert.equal(p[0].panels!.length,2);
  assert.equal(p[1].caps![0].sunken,true);
  assert.deepEqual(p[0].ring[1],p[1].ring[0]);
  assert.deepEqual(p[1].ring[2],p[2].ring[3]);
  const stale={...h,floors:5};
  assert.equal(fanadoSurvey(stale),stale);
  assert.ok(mesh(h).finish().size);
});

test('Fanado 2945 has roof glazing and only one clear upper light along 1405',()=>{
  const h=house(581553514),g=mesh(h).finish().get('glass')!.getAttribute('position');
  let top=0;
  for(let i=0;i<g.count;i++) top=Math.max(top,g.getY(i));
  assert.ok(Math.abs(top-42.68)<.01);
  assert.equal(openings(new MeshKit(),h,2026)[5].floors.flat().length,1);
});

test('Fanado 6230 retains the three dormers and 5758 and 6932 keep blind party walls',()=>{
  const h=fanadoSurvey(house(1902289447));
  assert.equal(h.front!.mansard!.faces[0],'www');
  assert.equal(h.front!.profile!.measured!.roof.slopes[0][2],31.14882);
  for(const seed of [948152913,1892378408])
    assert.equal(openings(new MeshKit(),house(seed),2026)[2].floors.flat().length,0);
});

