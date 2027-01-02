import { almeida566Roofs } from '../lib/town/almeida566Roofs.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import type { House, P, RoofPlane, Town } from '../lib/town/city.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { checkRoofMesh } from './roofMesh.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { compoundFaces, elevation, roofFaces, roofHeight, wallProfile } from '../lib/town/roofPlanes.ts';
import { area } from '../scripts/town/outlines.mjs';
import { groundOf } from '../scripts/town/ground.mjs';
import { withRoofPlanes } from '../scripts/town/volumes.mjs';
import { conchada557Seeds } from '../lib/town/conchada557.ts';
import { pita563Seeds } from '../lib/town/pita563.ts';
import { misericordia598Seeds } from '../lib/town/misericordia598.ts';
import { conchada582Seeds } from '../lib/town/conchada582.ts';
import { henriques621Seeds } from '../lib/town/henriques621.ts';
import { monteiro612Seeds } from '../lib/town/monteiro612.ts';
import { augusto581Seeds } from '../lib/town/augusto581.ts';
import { figueira572Seeds } from '../lib/town/figueira572.ts';
import { padreMelo580Seeds } from '../lib/town/padreMelo580.ts';
import { crestCollector, referenceRidge, compareRidge } from '../sites/coimbra-timeline/review/ridges.mjs';

const pub = process.env.PUB ?? fileURLToPath(new URL('../public/', import.meta.url));
const town: Town = JSON.parse(gunzipSync(readFileSync(pub+'/today/town.json.gz')).toString());
// (Rua António José de Almeida: its module lays measured roofs of its own over these, tests/almeida566.test.ts)
const fitted = town.houses.filter(h=>!almeida566Roofs[h.seed] && (h.lidar?.planes || h.lidar?.parts?.some(w=>w.planes)));
/** Streets whose modules stand measured volumes in place of the fitted slopes. */
const resurveyed = new Set([...pita563Seeds,...conchada557Seeds,...misericordia598Seeds,...conchada582Seeds,...henriques621Seeds,...monteiro612Seeds,...augusto581Seeds,...figueira572Seeds,...padreMelo580Seeds]);
const ring: P[] = [[101,-64],[101,-50],[121,-50],[121,-64]];
// .4x + .1z = 6 - .3x - .075z, with x,z relative to the first vertex.
const slopes: RoofPlane[] = [[.4,.1,28],[-.3,-.075,34]];
const house: House = {
  at: [101,-57], floor:20, foot:19, floors:2, kind:'house', turn:270,
  w:14, d:20, seed:723, outline:ring, lidar:{ eaves:26.95, ridge:31.43, planes:slopes }
};

test('unequal slopes meet off centre at the measured angle, including both gable walls', () => {
  for (const [k,u] of [[1,(6-.175*14)/.7/20],[3,1-6/.7/20]] as const) {
    const profile = wallProfile(slopes,ring[0],ring[k],ring[(k+1)%4]);
    assert.equal(profile.length,3);
    assert.ok(Math.abs(profile[1][0]-u)<1e-8);
    assert.ok(Math.abs(profile[1][1]-(28+6*.4/.7))<1e-8);
  }
  const ridge = referenceRidge(ring, slopes)!;
  for (const detail of [0,1,2] as const) {
    const kit = new MeshKit(), collector = crestCollector();
    buildHouse(kit,house,2026,detail);
    for (const [name,g] of kit.finish()) {
      if (!name.startsWith('tile')) continue;
      const p=g.getAttribute('position'), n=g.getAttribute('normal');
      for (let k=0;k<p.count;k+=3) collector.triangle(p,n,k);
    }
    const error = compareRidge(ridge,ring,collector.crests)!;
    assert.ok(error.gap<.001 && error.angle<.01);
  }
});

test('a hip and a re-entrant outline keep their volume and do not bridge a missing wing', () => {
  const hips: RoofPlane[] = [[.4,0,28],[-.4,0,36],[0,.4,28],[0,-.4,33.6]];
  const faces = roofFaces(ring,hips);
  assert.equal(faces.length,4);
  assert.ok(Math.abs(roofHeight(hips,ring[0],[111,-57])-30.8)<1e-7);
  const concave: P[] = [[0,0],[0,9],[5,9],[5,3],[8,3],[8,9],[14,9],[14,0]];
  for (const outline of [concave,ring]) {
    const pieces = roofFaces(outline,slopes);
    assert.ok(Math.abs(pieces.reduce((a,f)=>a+Math.abs(area(f.outline)),0)-Math.abs(area(outline)))<1e-6);
    for (const f of pieces) for (const p of f.outline)
      assert.ok(Math.abs(elevation(f.plane,outline[0],p)-roofHeight(slopes,outline[0],p))<1e-6);
  }
});

test('stale geometry, surveyed fronts, high terrain and historical years block fitting', async () => {
  const ground = await groundOf(pub+'/today/dem/14');
  const h=fitted.find(o=>o.lidar?.planes)!;
  const strip = (): House => ({...h,lidar:{...h.lidar!,planes:undefined}});
  const rebuilt = withRoofPlanes({year:2026,houses:[strip()]},ground);
  assert.deepEqual(rebuilt.houses[0].lidar!.planes,h.lidar!.planes);
  const altered = strip();
  altered.outline = h.outline!.slice().reverse();
  const front = strip();
  front.front = { from:2026 };
  const stale = withRoofPlanes({year:2026,houses:[altered,front]},ground);
  assert.equal(stale.houses[0].lidar!.planes,undefined);
  assert.equal(stale.houses[1].lidar!.planes,undefined);
  assert.equal(withRoofPlanes({year:1934,houses:[strip()]},ground).houses[0].lidar!.planes,undefined);
  assert.equal(withRoofPlanes({year:2026,houses:[strip()]},()=>500).houses[0].lidar!.planes,undefined);
});

test('every fitted face agrees with the exported mesh and stays between its wall and ridge', () => {
  assert.ok(fitted.length>1000);
  assert.ok(fitted.some(h=>h.lidar?.parts));
  for (const h of fitted) {
    assert.equal(h.courts,undefined);
    assert.equal(h.front,undefined);
    const roof = h.lidar!;
    for (const w of roof.parts ?? [{...roof,ring:h.outline!}]) {
      if (!w.planes) continue;
      // A wing with branches is drawn by its groups. Lids over the slopes
      // have their own exact heights in volumes.test.ts.
      const faces='groups' in w && w.groups ?
        compoundFaces(w.ring,{slopes:w.planes,groups:w.groups}) : roofFaces(w.ring,w.planes);
      const ys=faces.flatMap(f=>f.outline.map(p=>elevation(f.plane,w.ring[0],p)));
      assert.ok(Math.abs(Math.max(...ys)-w.ridge)<.011);
      assert.ok(Math.abs(Math.min(...ys)-w.eaves)<.011);
      assert.ok(Math.abs(faces.reduce((a,f)=>a+Math.abs(area(f.outline)),0)-Math.abs(area(w.ring)))<.01);
    }
    if (!roof.planes) continue; // Volumes have their own mesh coverage test.
    if (h.seed===1694036318) continue; // A later survey stands it in two volumes, see azevedo601.test.ts.
    if (resurveyed.has(h.seed)) continue; // Measured anew with the whole street, its heights are in the test of that street.
    checkRoofMesh(h,[2]);
  }
});
