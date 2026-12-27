import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import type { Town, P } from '../lib/town/city.ts';
import { Solids } from '../lib/town/solids.ts';
import { area, inside, middle } from '../scripts/town/outlines.mjs';
import { groundOf } from '../scripts/town/ground.mjs';
import { matches, withVolumes } from '../scripts/town/volumes.mjs';

const pub = process.env.PUB ?? fileURLToPath(new URL('../public/', import.meta.url));
const town: Town = JSON.parse(gunzipSync(readFileSync(pub+'/today/town.json.gz')).toString());
const split = town.houses.filter(h => h.lidar?.parts);

test('the subdivision fits the current footprint only and leaves other years alone', async () => {
  assert.ok(split.length >= 50);
  const relief = await groundOf(pub+'/today/dem/14');
  const h = split[0], row = { outline: h.outline };
  assert.ok(matches(h,row));
  assert.ok(!matches(h,{outline: h.outline!.slice(1)}));
  const plain = { ...h, lidar: undefined };
  withVolumes({ year: 1934, houses: [plain] }, relief);
  assert.equal(plain.lidar, undefined);
  const parts = split.map(h => ({ ...h, lidar: undefined }));
  const again = withVolumes({ year: 2026, houses: parts }, relief);
  for (const [i,house] of again.houses.entries()) assert.deepEqual(house.lidar.parts, split[i].lidar!.parts);
});

test('each stepped roof covers the whole plot once, with the original entrance and blind party walls', () => {
  for (const h of split) {
    const parts = h.lidar!.parts!;
    assert.equal(h.front,undefined);
    assert.equal(h.courts,undefined);
    assert.deepEqual(parts[0].ring.slice(0,2),h.outline!.slice(0,2));
    assert.equal(parts[0].edges[0],0);
    const expected = Math.abs(area(h.outline!));
    assert.ok(Math.abs(parts.reduce((a,p)=>a+Math.abs(area(p.ring)),0)-expected)<.01);
    const sides = openings(new MeshKit(), h, 2026), edges = parts.flatMap(p=>p.edges);
    assert.equal(sides.length,edges.length);
    for (const [k,edge] of edges.entries()) if (edge < 0) assert.equal(sides[k].floors.length,0);
    for (const detail of [0,1,2] as const) {
      const kit = new MeshKit();
      buildHouse(kit,h,2026,detail);
      let projected = 0;
      for (const [material,mesh] of kit.finish()) {
        const p = mesh.getAttribute('position');
        assert.ok(p.array.every(Number.isFinite));
        if (material !== 'tile' && material !== 'gravel') continue;
        for (let k=0;k<p.count;k+=3) {
          const triangle: P[] = [k,k+1,k+2].map(i=>[p.getX(i),p.getZ(i)]);
          const a = Math.abs(area(triangle));
          projected += a;
          if (a < .002) continue;
          const [x,z] = middle(triangle);
          const owners = parts.filter(w=>inside(w.ring,x,z));
          assert.equal(owners.length,1, String(h.seed));
          const { eaves, ridge } = owners[0];
          for (let j=k;j<k+3;j++) assert.ok(p.getY(j)>=eaves-.01 && p.getY(j)<=ridge+.01);
        }
      }
      assert.ok(Math.abs(projected-expected)<.1, h.seed+' roof area '+projected+' versus '+expected);
    }
  }
});

test('a lower wing leaves free air while the tall wing still blocks the camera', () => {
  let checked=0;
  for (const h of split) {
    const solids = new Solids({houses:[h],monuments:[],walls:[]});
    const parts = [...h.lidar!.parts!].sort((a,b)=>a.eaves-b.eaves);
    const lo=parts[0], hi=parts.at(-1)!;
    const [x,z]=middle(lo.ring), [u,v]=middle(hi.ring);
    if (!inside(lo.ring,x,z) || !inside(hi.ring,u,v)) continue;
    const y=(lo.eaves+hi.eaves)/2;
    assert.equal(solids.met(x,z,y),undefined);
    assert.equal(solids.met(u,v,y),h);
    checked++;
  }
  assert.ok(checked>=30);
});

test('new LiDAR-only light wells are real holes in the collision volume', () => {
  const found = town.houses.filter(h=>h.courts?.inferred);
  assert.ok(found.flatMap(h=>h.courts!.rings).length>=4);
  for (const h of found) {
    const solids = new Solids({houses:[h],monuments:[],walls:[]});
    for (const ring of h.courts!.rings) {
      const [x,z]=middle(ring);
      assert.equal(solids.met(x,z,h.floor+1),undefined);
      assert.ok(area(ring)>4);
    }
  }
});
