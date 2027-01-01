import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import type { CompoundRoof, P, Town } from '../lib/town/city.ts';
import { checkRoofMesh } from './roofMesh.ts';
import { compoundFaces, elevation, roofHeight, wallProfile } from '../lib/town/roofPlanes.ts';
import { cabidoPlot } from '../lib/town/cabidoPlots.ts';
import { storeys476 } from '../lib/town/storeys476.ts';
import { area } from '../scripts/town/outlines.mjs';
import { features } from '../scripts/town/compound.mjs';
import { groundOf } from '../scripts/town/ground.mjs';
import { withRoofPlanes } from '../scripts/town/volumes.mjs';

const pub = process.env.PUB ?? fileURLToPath(new URL('../public/', import.meta.url));
const town: Town = JSON.parse(gunzipSync(readFileSync(pub+'/today/town.json.gz')).toString());
// Plots whose roof a later survey records in another way are checked for gaps in cabidoPlots.test.ts and storeys476.test.ts.
const houses = town.houses.filter(h=>h.lidar?.compound && cabidoPlot(h).lidar?.compound && storeys476(h).lidar?.compound);
const ring: P[] = [[0,0],[0,16],[24,16],[24,0]];
const parallel: CompoundRoof = {
  slopes:[[.5,0,32],[-.5,0,38],[.5,0,26],[-.5,0,44]], groups:[[0,1],[2,3]]
};

test('a gable wall follows both peaks and the trough between them',()=>{
  const {slopes,groups}=parallel;
  const line=wallProfile(slopes,ring[0],ring[1],ring[2],groups);
  assert.deepEqual(line.map(p=>p[1]),[32,35,32,35,32]);
  assert.deepEqual(features(ring,parallel),{ridges:2,valleys:1,breaks:0,caps:0});
  assert.equal(roofHeight(slopes,ring[0],[18,10],groups),35);
});

test('a shared slope and crossing hips do not leave duplicate tiles over a re-entrant outline',()=>{
  const L:P[]=[[0,0],[0,16],[10,16],[10,9],[24,9],[24,0]];
  const roof:CompoundRoof={
    slopes:[[.4,0,32],[-.4,0,41.6],[0,.38,32],[0,-.38,38.08],[-.4,0,43]],
    groups:[[0,1,4],[2,3,4]]
  };
  const faces=compoundFaces(L,roof);
  assert.ok(Math.abs(faces.reduce((s,f)=>s+Math.abs(area(f.outline)),0)-Math.abs(area(L)))<1e-6);
  for(const f of faces) for(const v of f.outline)
    assert.ok(Math.abs(elevation(f.plane,L[0],v)-roofHeight(roof.slopes,L[0],v,roof.groups))<1e-6);
});

test('a mansard has a steep lower pitch and a shallow upper pitch on each side',()=>{
  const roof:CompoundRoof={slopes:[[.32,0,34],[-.32,0,41.68],[1.26,0,30],[-1.26,0,60.24]],groups:[[0,1,2,3]]};
  assert.equal(features(ring,roof).breaks,2);
  assert.equal(features(ring,roof).ridges,1);
});

test('the raised cap replaces the underlying roof and its side follows the ridge',()=>{
  const cap={ring:[[4,5],[4,9],[9,9],[9,5]] as P[],plane:[0,0,37] as const};
  const faces=compoundFaces(ring,{...parallel,caps:[cap]});
  assert.equal(faces.filter(f=>f.plane===cap.plane).length,1);
  assert.ok(Math.abs(faces.reduce((s,f)=>s+Math.abs(area(f.outline)),0)-384)<1e-6);
  assert.equal(wallProfile(parallel.slopes,ring[0],cap.ring[1],cap.ring[2],parallel.groups).length,3);
});

test('every measured compound roof closes on its actual outline at every detail',()=>{
  assert.ok(houses.length>0);
  for (const h of houses) {
    assert.ok(!h.front && !h.courts && !h.lidar?.parts && !h.lidar?.planes);
    checkRoofMesh(h,[0,1,2]);
  }
});

test('stale geometry, dated facades and historical slices exclude compound roofs',async()=>{
  const ground=await groundOf(pub+'/today/dem/14');
  const h=houses[0], plain={...h,lidar:{...h.lidar!,compound:undefined}};
  const changed={...plain,outline:h.outline!.slice().reverse()};
  const listed={...plain,front:{from:2026}};
  const plots=new Map([[h.seed,{}]]);
  for (const one of [changed,listed]) {
    withRoofPlanes({year:2026,houses:[one]},ground,plots);
    assert.equal(one.lidar.compound,undefined);
  }
  withRoofPlanes({year:1934,houses:[plain]},ground,plots);
  assert.equal(plain.lidar.compound,undefined);
});
