import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {MeshKit} from '../src/world3d/landmarks/meshKit.ts';
import {buildHouse,openings} from '../lib/town/houses.ts';
import type {House,P} from '../lib/town/city.ts';
import {privatePlan} from '../lib/town/altaPrivate.ts';
import {coutinhosParts} from '../lib/town/coutinhos.ts';

const houses:House[]=JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const bySeed=(seed:number)=>houses.find(h=>h.seed===seed)!;
const elevations=(seed:number)=>openings(new MeshKit(),bySeed(seed),2026);
const area=(r:P[])=>Math.abs(r.reduce((s,[x,z],i)=>{
  const [a,b]=r[(i+1)%r.length];
  return s+x*b-z*a;
},0))/2;

test('Coutinhos 16–24 leaves the ten steps and the full four-sided court open',()=>{
  const h=bySeed(1584936231),wings=coutinhosParts(h)!;
  assert.equal(wings.length,3);
  assert.equal(privatePlan(h)?.cells.length,12);
  assert.ok(Math.abs(wings.reduce((a,w)=>a+area(w.ring),0)+area(h.courts!.rings[0])-area(h.outline!))<.001);
  assert.equal(coutinhosParts({...h,outline:h.outline!.slice(1)}),undefined);
  const a=elevations(h.seed)[0].floors;
  assert.deepEqual(a.map(r=>r.length),[8,8,9,9]);
  assert.ok(a[0].some(o=>o.pane==='door' && o.u===privatePlan(h)?.door));
  assert.equal(a[2].filter(o=>o.ironwork?.corbels===2).length,9);
  assert.equal(a[3].filter(o=>o.ironwork?.pattern==='uprights').length,1);
  for(const detail of [0,1,2] as const){
    const kit=new MeshKit();buildHouse(kit,h,2026,detail);
    let top=-Infinity,posts=0;
    for(const [m,g] of kit.finish()){
      const p=g.getAttribute('position');
      for(let j=0;j<p.count;j++){
        top=Math.max(top,p.getY(j));
        if(m==='iron'&&p.getY(j)>75.48)posts++;
      }
    }
    assert.ok(top>81 && top<84);
    if(!detail)assert.ok(posts>1800);
  }
});

test('Coutinhos preserves the Sobre Ribas elevation and the three arches on the corner',()=>{
  assert.deepEqual(elevations(1534861119)[1].floors.map(row=>row.length),[5,7,7]);
  const corner=elevations(2098528241);
  assert.deepEqual(corner[3].floors.map(row=>row.filter(o=>o.rise).length),[3,3,3]);
  assert.ok(corner[2].floors.every(row=>!row.length));
  assert.equal(elevations(1528653774)[0].floors[3][0].ironwork?.corbels,5);
  assert.equal(elevations(478527883)[0].floors[2].filter(o=>o.ironwork?.corbels===2).length,3);
});

test('Rear windows clear both the low stair roof and the tiles against 944',()=>{
  const wing=bySeed(556488487),parts=coutinhosParts(wing)!;
  assert.ok(Math.abs(parts.reduce((a,w)=>a+area(w.ring),0)-area(wing.outline!))<.001);
  const rear=elevations(1132582135)[3];
  assert.ok(61.07+rear.levels[2]+rear.floors[2][1].y0>68.89);
  const windows=elevations(1528653774)[2];
  for(const o of windows.floors[3])assert.ok(59.18+windows.levels[3]+o.y0>72.83);
  assert.deepEqual(elevations(447245342)[0].floors.map(r=>r.length),[2,1,1]);
});
