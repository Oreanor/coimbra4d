import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse } from '../lib/town/houses.ts';
import type { House, Town } from '../lib/town/city.ts';

const town: Town = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz',import.meta.url))).toString());
const house = town.houses.find(h=>h.seed===1682433389)!;

function lights(h: House, year: number) {
  const kit = new MeshKit();
  buildHouse(kit,h,year,0);
  const hits = new Set<number>();
  for (const [material,mesh] of kit.finish()) {
    if (material!=='glass') continue;
    const points = mesh.getAttribute('position');
    for (let i=0;i<points.count;i++) {
      if (points.getY(i)<50.8 || points.getY(i)>52.36) continue;
      const dx=points.getX(i)+273.25, dz=points.getZ(i)+53.1;
      const inset=(11*dx+4.1*dz)/11.74;
      const u=(11*dz-4.1*dx)/11.74;
      if (Math.abs(inset-2.07)<.02) hits.add(Math.round(u/3.8) || 0);
    }
  }
  return [...hits].sort((a,b)=>a-b);
}

test('Baixa video row belongs only to its measured contemporary roof',()=>{
  assert.deepEqual(lights(house,2026),[-1,0,1]);
  assert.deepEqual(lights(house,1934),[]);
  assert.deepEqual(lights({...house,lidar:{...house.lidar!,ridge:53}},2026),[]);
  assert.deepEqual(lights({...house,seed:1},2026),[]);
});
