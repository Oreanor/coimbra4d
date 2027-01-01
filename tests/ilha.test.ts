import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { ilhaAnnex, ilhaParts } from '../lib/town/ilhaRoofs.ts';
import { privateCuts } from '../lib/town/altaPrivate.ts';
import { inCut } from '../lib/town/groundCut.ts';
import type { House } from '../lib/town/city.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const bySeed = (seed:number) => houses.find(h=>h.seed===seed)!;
const walls = (seed:number) => openings(new MeshKit(),bySeed(seed),2026);
const rows = (seed:number,k:number) => walls(seed).find(w=>w.k===k)!.floors;

test('Ilha retains the two terrace levels, stair and low annex below the DEM',()=>{
  assert.deepEqual(ilhaParts(bySeed(25493349))?.map(w=>w.eaves),[79.51,81.43]);
  const wings=ilhaParts(bySeed(1833170678))!;
  assert.equal(wings.length,5);
  assert.equal(wings[4].ring,ilhaAnnex);
  const cut=privateCuts.find(c=>c.above===72.7)!;
  assert.deepEqual(cut.ring,ilhaAnnex);
  const mid=[0,1].map(k=>ilhaAnnex.reduce((sum,p)=>sum+p[k],0)/4);
  for (const [x,z] of ilhaAnnex) {
    const at=(share:number)=>[mid[0]+(x-mid[0])*share,mid[1]+(z-mid[1])*share] as const;
    assert.ok(inCut(cut,...at(.99),72.71,2026) && !inCut(cut,...at(1.01),72.71,2026));
    assert.ok(!inCut(cut,...at(.99),72.69,2026) && !inCut(cut,...at(.99),72.71,2025));
  }
  const h=bySeed(1833170678);
  assert.equal(ilhaParts({...h,outline:h.outline!.slice(1)}),undefined);
  const front=walls(h.seed)[0];
  for (const [i,row] of front.floors.entries())
    for (const o of row) assert.ok(h.floor+front.levels[i]+o.y1 < wings[0].eaves);
  assert.deepEqual(walls(h.seed)[wings[0].edges.indexOf(12)].floors.flat(),[]);
  const short=walls(1832354495).find(s=>Math.abs(s.l-3.493)<.001)!;
  assert.deepEqual(short.floors.map(a=>a.length),[1,1]);
  for (const [o] of short.floors) assert.ok(o.u+short.l/2+o.half+.08 < 2);
});

test('1801 has three narrow barred lights to the street at their measured heights, wherever its floor comes to lie',()=>{
  for (const floor of [74.2,74.27,74.61,74.7]) {
    const own=openings(new MeshKit(),{...bySeed(25493349),floor},2026).flatMap(w=>w.floors.flat().map(o=>({k:w.k,...o})));
    assert.deepEqual(own.map(o=>[o.k,o.u,o.grille]),[[0,-.93,'bars'],[0,2.78,'bars'],[1,-.95,'bars']]);
    for (const o of own) { assert.ok(Math.abs(floor+o.y0-76.35)<.001 && Math.abs(floor+o.y1-78.55)<.001); assert.ok(o.half<.25); }
  }
});

test('Ilha keeps the raised basement, the two fronts at the bend and the measured dormers',()=>{
  assert.deepEqual(rows(1656294171,0).map(a=>a.length),[4,6]);
  assert.deepEqual(rows(1656294171,2).map(a=>a.length),[3,4]);
  assert.ok(rows(1656294171,0)[0][0].y0>=.2);
  assert.deepEqual(rows(2052931109,0).map(a=>a.length),[3,5,6]);
  assert.deepEqual(rows(61780326,0).map(a=>a.length),[4,5]);
  assert.equal(rows(61780326,0)[0].at(-1)?.pane,'door');
  assert.equal(bySeed(61780326).lidar?.compound?.caps?.filter(c=>c.dormer).length,3);
});

test('Flores keeps the small upper light and closes both sides of the party wall',()=>{
  const front=rows(1320225180,0);
  assert.deepEqual(front.map(a=>a.length),[1,2]);
  assert.ok(front[1][0].half>front[1][1].half);
  assert.deepEqual(rows(1687904243,0).map(a=>a.length),[3,2,2,2]);
  for(const [seed,k] of [[1474665188,6],[1932331864,3]]) {
    assert.equal(walls(seed).find(w=>w.k===k)?.floors.flat().length ?? 0,0);
  }
  assert.equal(rows(1520638127,2)[2].length,1);
});

test('Flores 5238 keeps the photographed upper row clear of the measured roof of 4623',()=>{
  const h=bySeed(1883442242);
  const face=walls(h.seed).find(w=>w.k===2)!;
  assert.deepEqual(face.floors.map(a=>a.length),[0,3]);
  const [left,middle,right]=face.floors[1];
  assert.ok(middle.half>left.half && middle.half>right.half);
  assert.ok(right.y0<left.y0 && right.y1>left.y1);
  const survey=JSON.parse(readFileSync('sites/coimbra-timeline/data-in/becos-2026.json','utf8'))
    .find((a:{seed:number})=>a.seed===442258110);
  const [dx,dz,base]=survey.profile.measured.roof.slopes[0];
  const [x,z]=h.outline![2], [a,b]=h.outline![3], span=Math.hypot(a-x,b-z);
  assert.deepEqual(survey.outline[0],[x,z]);
  assert.deepEqual(survey.outline.at(-1),[a,b]);
  for(const o of face.floors[1]) for(const sign of [-1,1]){
    // Both endpoints bound the single plane over the complete sill.
    const t=.5+(o.u+sign*(o.half+.2))/span;
    assert.ok(t>0 && t<1);
    const roof=base+t*((a-x)*dx+(b-z)*dz);
    assert.ok(h.floor+face.levels[1]+o.y0-.15>roof+.1);
  }
});

test('Coutinhos keeps the high return over 944, closes the wall against 265 and clears 7027',()=>{
  assert.deepEqual(rows(1528653774,2).map(a=>a.length),[0,0,0,2]);
  // The corrected ridge of 265 now buries even the highest window of 734.
  for(const k of [2,4,6,8])assert.deepEqual(rows(478527883,k).map(a=>a.length),[0,0,0]);
  assert.equal(rows(478527883,0)[2].filter(o=>o.balcony).length,3);
  // 8226 stands against this wall without a gap, its roof at 67.9–69 m by the laser: only the two lights of the attic are free (ticket 1088).
  assert.deepEqual(rows(1132582135,4).map(a=>a.length),[0,0,0,2]);
  assert.deepEqual(rows(1534861119,0).map(a=>a.length),[8,8,8]);
  assert.deepEqual(rows(1988953499,6).map(a=>a.length),[4,3]);
  assert.deepEqual(rows(1988953499,7).map(a=>a.length),[4,4]);
});

test('Flores 18 keeps three dormers on the street slope above a central door',()=>{
  for(const seed of [807750149,1883442242]){
    const front=rows(seed,0);
    assert.deepEqual(front.map(row=>row.length),[3,3]);
    assert.equal(front[0][1].pane,'door');
    const kit=new MeshKit();
    buildHouse(kit,bySeed(seed),2026,0);
    const glass=kit.finish().get('glass')!.getAttribute('position');
    const bays=new Set<number>();
    // The loft of nº 20–22 has one light, in the plane of its south gable.
    const gable=(i:number)=>seed===1883442242 && Math.abs((6.9*(glass.getX(i)+51.8)-4.5*(glass.getZ(i)+121.1))/8.238)<.12;
    assert.equal(Array.from({length:glass.count},(_,i)=>i).some(i=>glass.getY(i)>101 && gable(i)),seed===1883442242);
    for(let i=0;i<glass.count;i++) if(glass.getY(i)>101 && !gable(i)) {
      const x=glass.getX(i)+40,z=glass.getZ(i)+120.2;
      assert.ok(Math.abs((8.2*x+5*z)/Math.hypot(8.2,5))<1);
      bays.add(Math.round(((5*x-8.2*z)/(25+8.2**2)-.16)/.25));
    }
    assert.deepEqual(bays,new Set(seed===807750149 ? [0,1,2] : []));
  }
});

test('Coutinhos and Flores glazing clears the tiles and the garden stacks belong to separate wings',()=>{
  for (const [seed,count,x,z] of [[1988953499,24,-197,-41.1],[1066698942,18,-194.9,-22.9],
    [1883442242,18,0,0],[807750149,6,0,0]]) {
    const kit=new MeshKit();
    buildHouse(kit,bySeed(seed),2026,0);
    const mesh=kit.finish(), glass=mesh.get('glassRoof')!.getAttribute('position');
    assert.equal(glass.count,count);
    if(seed===1066698942) {
      const stack=mesh.get('dark')!.getAttribute('position');
      for (const [a,b,y] of [[x,z,75.2],[-185.56,-31.78,75.37]]) {
        let rim=0;
        for(let i=0;i<stack.count;i++)
          if(Math.hypot(stack.getX(i)-a,stack.getZ(i)-b)<.55 && stack.getY(i)>=y)rim++;
        assert.ok(rim>=4);
      }
    } else if(x) {
      const stack=mesh.get('slate')!.getAttribute('position');
      for(let i=0;i<stack.count;i++)
        assert.ok(Math.hypot(stack.getX(i)-x,stack.getZ(i)-z)<.55);
    }
    for(let i=0;i<glass.count;i++) {
      const gx=glass.getX(i),gz=glass.getZ(i);
      let roof=-Infinity;
      for (const [key,g] of mesh) if (key.startsWith('tile')) {
        const p=g.getAttribute('position');
        for(let j=0;j<p.count;j+=3) {
          const a=p.getX(j),b=p.getZ(j);
          const dx=p.getX(j+1)-a,dz=p.getZ(j+1)-b;
          const ex=p.getX(j+2)-a,ez=p.getZ(j+2)-b,det=dx*ez-ex*dz;
          if(Math.abs(det)<1e-6) continue;
          const u=((gx-a)*ez-(gz-b)*ex)/det,v=(dx*(gz-b)-dz*(gx-a))/det;
          if(u>=0 && v>=0 && u+v<=1)
            roof=Math.max(roof,(1-u-v)*p.getY(j)+u*p.getY(j+1)+v*p.getY(j+2));
        }
      }
      assert.ok(glass.getY(i)>roof && glass.getY(i)<roof+.15,String(seed));
    }
  }
});

test('modern roof additions and balcony covers produce finite triangles at every detail',()=>{
  for(const seed of [1988953499,1066698942,1534861119,1320225180,1088020762,1528653774,61780326]){
    for (const detail of [0,1,2] as const) {
      const kit=new MeshKit();
      buildHouse(kit,bySeed(seed),2026,detail);
      const mesh=kit.finish();
      assert.ok(mesh.size);
      for(const geo of mesh.values()){
        const vertices=geo.getAttribute('position');
        assert.equal(vertices.count%3,0);
        assert.ok(vertices.array.every(Number.isFinite));
        geo.dispose();
      }
    }
  }
});
