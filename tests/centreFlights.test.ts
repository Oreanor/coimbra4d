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

// The roof as it stood when the footage was measured.
const filmed: House = {...house,front:undefined,floor:30.28,floors:5,lidar:{eaves:50.3,ridge:52.7}};

test('Baixa video row belongs only to its measured contemporary roof',()=>{
  assert.deepEqual(lights(filmed,2026),[-1,0,1]);
  assert.deepEqual(lights(filmed,1934),[]);
  assert.deepEqual(lights({...filmed,lidar:{...filmed.lidar!,ridge:53}},2026),[]);
  assert.deepEqual(lights({...filmed,seed:1},2026),[]);
});

test('the later survey of the whole house keeps the same three glazed dormers',()=>{
  const front=house.front!,dormers=front.profile!.measured!.roof.caps!.filter(c=>c.dormer);
  assert.equal(front.from,2026);
  assert.equal(dormers.length,3);
  // Not the filmed boxes as well.
  assert.ok(lights(house,2026).length<=3);
  for (const detail of [0,1] as const) {
    const kit=new MeshKit();
    buildHouse(kit,house,2026,detail);
    const glass=kit.finish().get('glass')!.getAttribute('position');
    for (const {ring,plane} of dormers) {
      const [x,z]=[0,1].map(i=>ring.map(p=>p[i]));
      let hits=0;
      for (let i=0;i<glass.count;i++) if (glass.getX(i)>Math.min(...x)-.1 && glass.getX(i)<Math.max(...x)+.1 &&
        glass.getZ(i)>Math.min(...z)-.1 && glass.getZ(i)<Math.max(...z)+.1 &&
        glass.getY(i)>plane[2]-1 && glass.getY(i)<plane[2]+.4) hits++;
      assert.ok(hits>=6,String(plane[2]));
    }
  }
});
