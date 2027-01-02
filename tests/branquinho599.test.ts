import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { House, P } from '../lib/town/city.ts';
import { branquinho599House } from '../lib/town/branquinho599.ts';
import { buildHouse, openings, openingWatch, surveyedPlot } from '../lib/town/houses.ts';
import { plan } from '../lib/town/surveyKit.ts';
import { roofHeight } from '../lib/town/roofPlanes.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { drawnGround, groundOf } from '../scripts/town/ground.mjs';

const ground=drawnGround(await groundOf('public/today/dem/14',2600));
const houses:House[]=JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const seeds=[835740073,46453437,1332592491,147660978,458029439,1133059157,25077041,1237361904];
const group=seeds.map(seed=>houses.find(h=>h.seed===seed)!);
const area=(o:P[])=>Math.abs(o.reduce((s,[x,z],i)=>s+x*o[(i+1)%o.length][1]-z*o[(i+1)%o.length][0],0))/2;

test('Branquinho: the eight measured roofs apply to their own plots in 2026',()=>{
  for (const [i,h] of group.entries()) {
    assert.ok(h,String(seeds[i]));
    const moved={...h,floor:h.floor+.55}, shifted={...h,outline:h.outline!.slice(1).concat([h.outline![0]])};
    assert.notEqual(branquinho599House(moved),moved);
    assert.equal(branquinho599House(shifted),shifted);
    assert.deepEqual(surveyedPlot(h,2026).lidar,branquinho599House(h).lidar);
    assert.notDeepEqual(surveyedPlot(h,1960).lidar,branquinho599House(h).lidar);
  }
});

test('Branquinho: stepped volumes meet without changing the footprints',()=>{
  for (const [index,n] of [[2,2],[3,2],[4,3]]) {
    const h=branquinho599House(group[index]),parts=h.lidar!.parts!;
    assert.equal(parts.length,n);
    assert.ok(Math.abs(parts.reduce((t,p)=>t+area(p.ring),0)-area(h.outline!))<.01);
    for(const p of parts) assert.ok(Math.abs(h.floor+p.storeys!.reduce((a,b)=>a+b)-p.eaves)<.01);
  }
  for(const [index,u,v,low,high] of [[2,11,3.65,77.16,79.23],[4,9.12,6,71.52,72.86]]) {
    const h=branquinho599House(group[index]),q=plan(h.outline!).at(u,v);
    const ys=h.lidar!.parts!.slice(0,2).map(p=>roofHeight(p.planes!,p.ring[0],q)).sort((a,b)=>a-b);
    assert.ok(Math.abs(ys[0]-low)<.08 && Math.abs(ys[1]-high)<.08,String(ys));
  }
});

test('Branquinho: flues, solar arrays and garage terrace remain distinct',()=>{
  const roof=group.map(h=>branquinho599House(h).lidar!);
  for(const index of [2,4]) assert.equal(roof[index].parts!.flatMap(p=>p.caps??[]).filter(c=>c.chimney).length,2);
  assert.equal(roof[5].compound?.panels?.filter(p=>p.kind==='solar').length,2);
  assert.equal(roof[7].ridge,60.9);
  assert.equal(roof[7].compound?.finish,'white');
});

test('Branquinho: two pairs of openings above the garage and one wide gate',()=>{
  // k is local to each roof part. The eastern wall is the first side
  // of its own part, so locate it by the surveyed length and exposure.
  const rows=(index:number,edge:number)=>{
    const h=group[index],o=h.outline!,a=o[edge],b=o[edge+1],length=Math.hypot(a[0]-b[0],a[1]-b[1]);
    return openings(new MeshKit(),h,2026,ground)
      .filter(w=>w.k===0 && (index!==4 || w.open) && Math.abs(w.l-length)<.01).flatMap(w=>w.floors);
  };
  assert.deepEqual(rows(4,1).map(r=>r.length),[2,2]);
  const gate=rows(7,0).flat();
  assert.equal(gate.length,1);
  assert.ok(gate[0].ventedGate && gate[0].half>1.3);
});

test('Branquinho: finite geometry on the actual hillside at all three distances',()=>{
  for(const h of group) for(const detail of [0,1,2] as const) {
    const kit=new MeshKit();buildHouse(kit,h,2026,detail,ground);
    let top=-Infinity;
    for(const g of kit.finish().values()){
      const p=g.getAttribute('position');
      for(let i=0;i<p.count;i++){
        assert.ok(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)),String(h.seed));
        top=Math.max(top,p.getY(i));
      }
    }
    const ridge=branquinho599House(h).lidar!.ridge;
    assert.ok(top>ridge-.3 && top<ridge+2.1,h.seed+' '+detail+' '+top);
  }
});

test('Branquinho: the downhill jambs, the low roof and the garage sill clear the full width',()=>{
  for (const [index,count] of [[2,3],[5,1],[6,1],[7,1]]) {
    const h=group[index], roof=branquinho599House(h).lidar!, kit=new MeshKit();
    let seen=0;
    openingWatch.set(kit,(f,y,row)=>{
      for (const o of row) {
        if (index===2 ? o.pane!=='shop' : index!==6 && o.pane!=='door') continue;
        if (index!==6) assert.ok(o.y1-o.y0>=1.87);
        for (let i=0;i<=40;i++) {
          const u=o.u+o.half*(i/20-1), p=f.at(u,0,0);
          if (roof.compound) {
            const top=roofHeight(roof.compound.slopes,h.outline![0],[p.x,p.z]);
            assert.ok(y+o.y1<top-.03,String(h.seed));
          }
          for (const out of [0,.5]) {
            const q=f.at(u,0,out);
            assert.ok(y+o.y0>ground(q.x,q.z)+.02,String(h.seed));
          }
        }
        seen++;
      }
    });
    buildHouse(kit,h,2026,0,ground);
    assert.equal(seen,count,String(h.seed));
  }
});
