import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { flights } from '../lib/town/flightRoofData.ts';
import { flightRoof } from '../lib/town/flightRoofs.ts';
import { elevation } from '../lib/town/roofPlanes.ts';
import type { Town } from '../lib/town/city.ts';

const town: Town = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz',import.meta.url))).toString());
const review = JSON.parse(readFileSync(new URL('../sites/coimbra-timeline/review/video-roofs.json',import.meta.url),'utf8'));
const input = JSON.parse(readFileSync(new URL('../sites/coimbra-timeline/review/centre-flights.json',import.meta.url),'utf8'));

test('the Comércio gable has an opposite view and stays on the measured front slope',()=>{
  const reverse=JSON.parse(readFileSync(new URL('../sites/coimbra-timeline/review/reverse-flights.json',import.meta.url),'utf8'));
  const row=review.find((r:{seed:number})=>r.seed===1625375914);
  const flight=reverse[row.reverseReview];
  const views=flight.roofs.find((r:{seed:number})=>r.seed===row.seed).views;
  for (const frame of [135,195,255]) {
    const v=views.find((v:{frame:number})=>v.frame===frame);
    assert.ok(v.reverse && v.clear && v.pxPerM>=6 && v.degrees>=120 && v.targets.length===1);
  }
  const roof=flights.find(f=>f.seed===row.seed)!;
  assert.ok(roof.parallelEaves);
  const [cap]=roof.volumes;
  assert.equal(cap.kind,'dormer');
  assert.ok(cap.half>.7 && cap.half<1 && cap.depth>2.5);
  assert.ok(cap.inward[0]<-.95 && cap.top>38.7 && cap.top<39.2);
  assert.ok(!flights.some(f=>f.seed===547384466));
});

test('every candidate has one audit and every published cap has a target',()=>{
  const keys=Object.values(input.flights as Record<string,{candidates:Record<string,unknown>}>)
    .flatMap(f=>Object.keys(f.candidates).map(Number)).sort();
  assert.equal(keys.length,104);
  assert.deepEqual(review.map((r:{seed:number})=>r.seed).sort(),keys);
  assert.deepEqual(review.filter((r:{published?:unknown})=>r.published).map((r:{seed:number})=>r.seed),
    flights.map(f=>f.seed));
});

// Later surveys of the whole house, each carrying its own version of what
// the footage showed. The old overlay must not be added on top of them.
const newer=new Set([1003104456,831192586,1498537208,1341197614]);

test('a newer measured house keeps the roof parts seen from the air',()=>{
  const steps=town.houses.find(h=>h.seed===1003104456)!.front!;
  assert.equal(steps.from,2026);
  assert.equal(steps.roofLights![4].length,4);
  assert.ok(steps.roofStack);
  for (const data of flights) {
    if (!newer.has(data.seed) || data.seed===1003104456) continue;
    const front=town.houses.find(h=>h.seed===data.seed)!.front!;
    assert.equal(front.from,2026);
    for (const {front:[x,z],inward:[a,b],depth,top} of data.volumes) {
      const at=[x+a*depth/2,z+b*depth/2];
      assert.ok(front.profile!.measured!.roof.caps!.some(({ring,plane,gable=0})=>{
        const mean=[0,1].map(i=>ring.reduce((sum,p)=>sum+p[i],0)/ring.length);
        const peak=Math.max(...ring.map(p=>elevation(plane,front.profile!.measured!.outline[0],p)))+gable;
        return Math.hypot(mean[0]-at[0],mean[1]-at[1])<1.1 && Math.abs(peak-top)<.7;
      }),String(data.seed));
    }
  }
});

test('flight observations expire with footprint, roof, floor or epoch',()=>{
  for (const data of flights) {
    const h=town.houses.find(item=>item.seed===data.seed)!;
    if (newer.has(data.seed)) {
      assert.equal(flightRoof(h,2026),undefined);
      continue;
    }
    assert.equal(flightRoof(h,2026),data);
    assert.equal(flightRoof(h,1934),undefined);
    assert.equal(flightRoof({...h,outline:h.outline!.slice().reverse()},2026),undefined);
    assert.equal(flightRoof({...h,floors:h.floors+1},2026),undefined);
    assert.equal(flightRoof({...h,lidar:{eaves:30,ridge:36}},2026),undefined);
  }
});

test('the actual meshes retain every measured crest or coping at both detail levels',()=>{
  for (const row of flights) for (const detail of [0,1] as const) {
    if (newer.has(row.seed)) continue;
    const h=town.houses.find(item=>item.seed===row.seed)!;
    const kit=new MeshKit();
    buildHouse(kit,h,2026,detail);
    const meshes=kit.finish();
    for (const v of row.volumes) {
      const window=v.kind==='dormer';
      const xyz=meshes.get(window?'tile':'stone')!.getAttribute('position');
      let hits=0;
      for(let i=0;i<xyz.count;i++){
        const dx=xyz.getX(i)-v.front[0], dz=xyz.getZ(i)-v.front[1];
        const along=dx*v.inward[1]-dz*v.inward[0];
        const d=dx*v.inward[0]+dz*v.inward[1];
        if(Math.abs(xyz.getY(i)-v.top)<.025 && Math.abs(along)<v.half+.09 && d>=-.12 && d<=v.depth+.09) hits++;
      }
      assert.ok(hits>=2,`${row.seed}, ${v.kind}, ${v.top}, detail ${detail}`);
    }
  }
});
