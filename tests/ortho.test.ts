import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import type { House, P, Town } from '../lib/town/city.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { withPhotoRoofs } from '../scripts/town/volumes.mjs';

const pub=process.env.PUB ?? fileURLToPath(new URL('../public/',import.meta.url));
const town:Town=JSON.parse(gunzipSync(readFileSync(pub+'/today/town.json.gz')).toString());
const fitted=town.houses.filter(h=>h.lidar?.compound?.photo);
const example:House={
  at:[0,0],floor:10,foot:9,floors:3,kind:'house',turn:0,w:14,d:12,seed:353,
  outline:[[0,0],[0,12],[14,12],[14,0]],
  lidar:{eaves:20,ridge:24.8,compound:{photo:true,slopes:[[0,.4,20]],groups:[[0]],
    caps:[{ring:[[5,3],[5,5],[8,5],[8,3]],plane:[0,0,22.64],dormer:true}]}}
};

function glazing(h:House,detail:0|1|2) {
  const kit=new MeshKit();
  buildHouse(kit,h,2026,detail);
  const pos=kit.finish().get('glass')?.getAttribute('position');
  if(!pos) return 0;
  let found=0;
  for(let i=0;i<pos.count;i++) {
    if(pos.getY(i)>21.2 && pos.getZ(i)<3 && pos.getZ(i)>2.94 && pos.getX(i)>5 && pos.getX(i)<8) found++;
  }
  return found;
}

test('only a labelled dormer has glazing on its downhill face at every distance',()=>{
  const plain=structuredClone(example);
  delete plain.lidar!.compound!.caps![0].dormer;
  for(const detail of [0,1,2] as const) {
    assert.ok(glazing(example,detail)>0);
    assert.equal(glazing(plain,detail),0);
  }
});

test('photo details are confined to matching surveyed surfaces in modern Coimbra',()=>{
  assert.ok(fitted.length>0);
  for(const h of fitted) {
    assert.ok(!h.front && !h.courts && !h.lidar?.parts);
    const model=h.lidar!.compound!;
    for(const cap of model.caps??[]) {
      if(!cap.dormer) continue;
      assert.equal(cap.ring.length,4);
      assert.ok(cap.ring.every((p:P)=>p.every(Number.isFinite)));
    }
    const original:House={...h,lidar:{...h.lidar!,compound:undefined,planes:[[0,.24,15]]}};
    const stale=structuredClone(original);
    const plots=new Map([[h.seed,{}]]);
    withPhotoRoofs({year:2026,houses:[stale]},()=>-10,plots);
    assert.deepEqual(original,stale);
    withPhotoRoofs({year:1934,houses:[stale]},()=>-10,plots);
    assert.deepEqual(original,stale);
  }
});
