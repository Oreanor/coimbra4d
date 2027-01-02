import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import type { House, HouseFront, P } from '../lib/town/city.ts';
import { annex7081 } from '../lib/town/santoAntonio556.ts';
import { clearanceOf, Solids } from '../lib/town/solids.ts';
import { toLngLat } from '../lib/town/coordinates.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { measuredPlan, surveys } from '../scripts/town/surveys.mjs';
import { todayOutlines } from '../scripts/town/seen.mjs';
import { outlineSeed } from '../scripts/town/outlineSeed.mjs';

type Survey = { seed:number; floor:number; outline:P[]; facade:HouseFront; profile:NonNullable<HouseFront['profile']> };
const records: Survey[] = JSON.parse(readFileSync(new URL('../sites/coimbra-timeline/data-in/santo-antonio-2026.json',import.meta.url),'utf8'));
const home = (seed:number): House => {
  const { floor,outline,facade,profile }=records.find(r=>r.seed===seed)!;
  const [a,b]=outline, dx=b[0]-a[0], dz=b[1]-a[1];
  return { seed, floor, foot:floor-1, floors:1, built:1960, kind:'house', outline,
    w:Math.hypot(dx,dz),d:7,turn:Math.atan2(-dz,dx),at:[(a[0]+b[0])/2,(a[1]+b[1])/2],
    front:{...facade,profile} } as House;
};

test('the Santa Clara roof surveys have unique registered plots and matching origins',()=>{
  const plots=todayOutlines().filter(Boolean);
  for (const {seed,outline,profile} of records) {
    const matches=surveys().filter((s:Survey)=>s.seed===seed);
    assert.equal(matches.length,1,String(seed));
    const plot=plots.find((o:{m:P})=>outlineSeed([o.m[0],o.m[1]])===seed);
    assert.ok(plot,String(seed));
    assert.deepEqual(measuredPlan(outline,plot.ring),outline,String(seed));
    assert.deepEqual(profile.measured?.outline,outline,String(seed));
  }
});

test('street entrances are on the observed axes, clear of the rising path',()=>{
  for (const [seed,axes,entry,edge=0] of [[279494010,4,2],[1533823625,5,1],[997152976,4,1],[1090764775,4,2],[361496636,3,1],[787150082,3,1,1],[1897065778,3,2,1]]) {
    const house=home(seed);
    const all=openings(new MeshKit(),house,2026,()=>house.floor+.08);
    const row=all[edge].floors[0];
    assert.equal(row.length,axes,String(seed));
    assert.equal(row[entry].pane,'door');
    assert.ok(row[entry].y0>=.08,String(seed));
    for (let i=1;i<row.length;i++)
      assert.ok(row[i].u-row[i].half>row[i-1].u+row[i-1].half,String(seed));
    if(seed===1533823625) {
      assert.ok(row[2].half<.2);
      assert.equal(all[1].floors.flat().length,0);
    }
  }
});

test('the abutment at 7058 and the white gable across the bend have no street openings',()=>{
  for (const seed of [1456659967,787150082]) {
    const h=home(seed);
    h.joined=[true,false];
    if(seed===787150082) h.open=[1];
    const walls=openings(new MeshKit(),h,2026);
    assert.equal(walls[0].floors.flat().length,0,String(seed));
    assert.ok(walls.slice(1).some(w=>w.floors.flat().length),String(seed));
  }
});

test('the two low lean-tos have no foundation band through their measured pitches',()=>{
  for (const seed of [1114837306,784190246]) {
    const h=home(seed), kit=new MeshKit();
    buildHouse(kit,h,2026,0);
    const measured=h.front!.profile!.measured!;
    const [x,z]=measured.outline[0], [dx,dz,b]=measured.roof.slopes[0];
    for (const [material,g] of kit.finish()) {
      if (material==='capTile') continue;
      const p=g.getAttribute('position');
      for (let i=0;i<p.count;i++) {
        const roof=b+(p.getX(i)-x)*dx+(p.getZ(i)-z)*dz;
        assert.ok(p.getY(i)<=roof+.015,seed+' '+material);
      }
    }
  }
});

test('the annexes still have roofs and every survey draws at all three distances',()=>{
  for (const {seed,profile} of records) for(const detail of [0,1,2] as const) {
    const kit=new MeshKit();
    buildHouse(kit,home(seed),2026,detail);
    const geometry=kit.finish();
    assert.ok(geometry.size>0,String(seed));
    for(const g of geometry.values()) assert.ok(g.getAttribute('position').array.every(Number.isFinite),String(seed));
    if([1114837306,784190246,709963560,405055114].includes(seed))
      assert.ok(geometry.has(profile.measured!.roof.finish!),String(seed));
  }
});

// In both panoramas 7202 has the shutters and 7081 the low side door.
test('Santo António: two green pairs and a blind gable at 7202, low side room at 7081',()=>{
  const white=home(1175951401);
  white.open=[1];
  const walls=openings(new MeshKit(),white,2026,()=>white.floor+.15);
  assert.deepEqual(walls[0].floors[0].map(o=>o.pane),['casement','door','casement']);
  assert.ok(walls[0].floors[0][1].y0>.15);
  assert.equal(walls[1].floors.flat().length,0);
  const house=home(361496636);
  const steps=openings(new MeshKit(),house,2026,()=>house.floor-.10)[0].floors[0];
  assert.equal(steps[1].climb,.33);
  assert.equal(annex7081({...house,outline:house.outline!.map(([x,z])=>[x+.4,z])},2026),undefined);
  const room=annex7081(house,2026)!;
  assert.ok(room);
  assert.equal(annex7081(house,1960),undefined);
  assert.equal(annex7081({...house,front:undefined},2026),undefined);
  const [a,b,,d]=room.ring;
  const local={houses:[house],monuments:[],walls:[],streets:[],year:2026};
  const nav=new Solids(local);
  for (const t of [.2,.5,.75]) {
    const at=(s:number)=>toLngLat(a[0]+t*(b[0]-a[0])+s*(d[0]-a[0]),a[1]+t*(b[1]-a[1])+s*(d[1]-a[1]));
    assert.equal(clearanceOf([local],at(.12)),-1);
    assert.ok(nav.blocked(at(.12),108,()=>null));
    assert.ok(clearanceOf([local],at(-.35))>0);
    assert.ok(!nav.blocked(at(-.35),108,()=>null));
    assert.ok(clearanceOf([{...local,year:1960}],at(.12))>0);
  }
  for(const detail of [0,1,2] as const) {
    const kit=new MeshKit();
    buildHouse(kit,house,2026,detail);
    const p=kit.finish().get('tile')!.getAttribute('position');
    assert.ok(Array.from({length:p.count},(_,i)=>i).some(i=>
      Math.hypot(p.getX(i)-a[0],p.getZ(i)-a[1])<.2 && Math.abs(p.getY(i)-room.roof(room.front))<.1));
  }
});
