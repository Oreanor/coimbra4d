import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { MeshKit } from '../lib/town/build.ts';
import { openings, buildHouse } from '../lib/town/houses.ts';
import { regrasPlot } from '../lib/town/regras.ts';
import { roofHeight } from '../lib/town/roofPlanes.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const lot = (seed:number) => houses.find(h=>h.seed===seed)!;

test('João das Regras keeps an accessible opening on each corrected frontage', () => {
  for (const [seed,edge] of [[1073887255,5],[2110654275,3],[1580774484,1]]) {
    const raw=lot(seed), model=regrasPlot(raw), sides=openings(new MeshKit(),raw,2026);
    assert.deepEqual(model.outline![0],raw.outline![edge]);
    assert.ok(sides[0].floors[0].some(o=>o.y0===0));
    assert.equal(sides[0].l,model.w);
    assert.deepEqual(regrasPlot(model),model);
  }
});

test('the raised hall keeps its six corners, continuous ridge and low eaves', () => {
  const m=regrasPlot(lot(1802719586)), c=m.lidar!.compound!, caps=c.caps!;
  assert.equal(m.floors,1);
  assert.equal(c.groups.length,7);
  assert.equal(new Set(caps.flatMap(t=>t.ring.map(p=>p.join(',')))).size,6);
  for(const [x,z] of [caps[0].ring[0],caps[0].ring[3]]) {
    const [u,v]=m.outline![0];
    for (const {plane:[a,b,h]} of caps) assert.ok(Math.abs((x-u)*a+(z-v)*b+h-31.58)<1e-6);
  }
});

test('dormers stay above the two slopes at both ends of each cheek', () => {
  for (const [seed,n] of [[264768801,6],[188407089,6],[777017701,3],[919636722,1]]) {
    const m=regrasPlot(lot(seed)), lid=m.lidar!;
    let count=0;
    for(const part of lid.parts??[{ring:m.outline!,planes:lid.compound!.slopes,...lid.compound!}]) {
      for(const cap of part.caps??[]) if (cap.dormer) {
        count++;
        for(const p of cap.ring) {
          assert.ok(roofHeight(part.planes!,part.ring[0],p,part.groups)<=cap.plane[2]);
        }
      }
    }
    assert.equal(count,n);
  }
});

test('square light by the bridge remains below the parapet', () => {
  const kit=new MeshKit();
  buildHouse(kit,lot(1075995448),2026,0);
  const mesh=kit.finish(), glass=mesh.get('glassRoof')!.getAttribute('position');
  for(let i=0;i<glass.count;i++) assert.ok(glass.getY(i)>26.61 && glass.getY(i)<26.94);
});
