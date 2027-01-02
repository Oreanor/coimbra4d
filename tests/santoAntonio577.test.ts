import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import type { House, HouseFront, P } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { measuredPlan, surveys } from '../scripts/town/surveys.mjs';
import { todayOutlines } from '../scripts/town/seen.mjs';
import { outlineSeed } from '../scripts/town/outlineSeed.mjs';

type Survey = { seed:number; floors?:number; floor:number; outline:P[]; facade:HouseFront; profile:NonNullable<HouseFront['profile']> };
const records: Survey[] = JSON.parse(readFileSync(new URL('../sites/coimbra-timeline/data-in/santo-antonio-577-2026.json',import.meta.url),'utf8'));
const home = (seed:number): House => {
  const { floor,outline,facade,profile,floors=1 }=records.find(r=>r.seed===seed)!;
  const [a,b]=outline, dx=b[0]-a[0], dz=b[1]-a[1];
  return { seed, floor, foot:floor-1, floors, built:1960, kind:'house', outline,
    w:Math.hypot(dx,dz),d:7,turn:(360+Math.atan2(-dz,-dx)*180/Math.PI)%360,at:[(a[0]+b[0])/2,(a[1]+b[1])/2],
    front:{...facade,profile} } as House;
};

test('Santo António 577 surveys match one plot each, with the right plane origin',()=>{
  assert.equal(records.length,22);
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

test('recorded façades keep the street doors on their observed walls',()=>{
  for (const [seed,axes,entry,edge=0] of [
    [1628230939,3,1],[660421596,2,0],[1979256077,2,1],[330408621,3,1],
    [1272932051,3,1],[671236167,1,0],[1795947435,3,1],[558804846,3,1],
    [81168433,5,1,5],[2058710766,3,1],
  ]) {
    const h=home(seed);
    const walls=openings(new MeshKit(),h,2026,()=>h.floor+.09);
    const row=walls[edge].floors[0];
    assert.equal(row.length,axes,String(seed));
    assert.equal(row[entry].pane,'door',String(seed));
    assert.ok(row[entry].y0>=.09,String(seed));
    if(seed===81168433 || seed===558804846) {
      assert.equal(walls[edge].floors.length,2,String(seed));
      assert.equal(walls[edge].floors[1].length,seed===81168433?5:1);
    }
    if(seed===81168433)assert.ok(walls[0].floors[0].every(o=>o.pane!=='door'));
    if(seed===671236167)assert.equal(row[0].half,1.75);
    if(seed===2058710766)assert.equal(walls[1].floors.flat().length,0);
  }
});

test('the approach at the rising jamb of the wide garage clears the leaves',()=>{
  const h=home(671236167);
  const [[x,z],[a,b]]=h.outline!,l=Math.hypot(a-x,b-z),dx=(a-x)/l,dz=(b-z)/l;
  const land=(X:number,Z:number)=>h.floor+.1*((X-x)*dx+(Z-z)*dz-l/2)+.04*((Z-z)*dx-(X-x)*dz);
  const o=openings(new MeshKit(),h,2026,land)[0].floors[0][0];
  for(const d of [0,.5])for(const u of [o.u-o.half,o.u,o.u+o.half])
    assert.ok(h.floor+o.y0>land((x+a)/2+u*dx-d*dz,(z+b)/2+u*dz+d*dx));
});

test('low courtyard openings clear both jambs on the way downhill',()=>{
  for(const seed of [883585273,1945114245]){
    const h=home(seed);
    h.joined=[true,false];
    h.built=seed===883585273?1999:1958;
    h.d=seed===883585273?2.28:12.87;
    h.land=seed===883585273?[.2,-.4,-.4,0]:[-.3,-.1,-.2,-.5];
    if(seed===1945114245)h.room=2.1;
    const [[x,z],[a,b]]=h.outline!,l=Math.hypot(a-x,b-z),dx=(a-x)/l,dz=(b-z)/l;
    const land=(X:number,Z:number)=>h.floor-.22+.09*((X-x)*dx+(Z-z)*dz-l/2);
    const walls=openings(new MeshKit(),h,2026,land);
    const door=walls[0].floors[0].find(o=>o.pane==='door');
    assert.ok(door,String(seed));
    if(seed===883585273)assert.deepEqual(walls.map(w=>w.floors.flat().filter(o=>o.pane==='plain').length),[1,1,0,0]);
    const u=l/2+door.u+door.half;
    assert.ok(door.y0+h.floor>land(x+u*dx,z+u*dz),String(seed));
  }
});

test('the long NW wall has separate entries below the two chimney stacks',()=>{
  const h=home(1749308450);
  h.open=[1];
  const walls=openings(new MeshKit(),h,2026,()=>h.floor-.15);
  const doors=walls[1].floors[0].filter(o=>o.pane==='door');
  assert.equal(doors.length,3);
  assert.ok(doors.every(o=>o.y0>-.15));
  assert.equal(walls[0].floors[0].length,1);
  assert.equal(walls[2].floors[0].length,2);
  assert.equal(walls[2].floors[0][1].pane,'door');
  assert.equal(h.front?.profile?.measured?.roof.caps?.filter(c=>c.chimney).length,2);
});

test('the courtyard recess and the three skylights of 4944 remain in the measured roof',()=>{
  const roof=home(81168433).front!.profile!.measured!.roof;
  assert.equal(roof.panels?.filter(p=>p.kind==='skylight').length,3);
  assert.equal(roof.caps?.filter(c=>c.sunken).length,1);
  assert.equal(roof.caps?.filter(c=>c.chimney).length,1);
});

test('measured wings retain their roof geometry at all three distances',()=>{
  for(const {seed} of records)for(const detail of [0,1,2] as const){
    const kit=new MeshKit(),h=home(seed);
    buildHouse(kit,h,2026,detail);
    const geo=kit.finish();
    assert.ok(geo.size>0,String(seed));
    for(const g of geo.values())assert.ok(g.getAttribute('position').array.every(Number.isFinite),String(seed));
  }
});

test('the two entrances also clear the sloped pavement outside the street wall',()=>{
  for(const [seed,highest] of [[2058710766,104.228],[1408584688,103.743]]){
    const h=home(seed);
    // The yellow half shares its right wall with the pink half. A detached
    // fixture would generate a shopfront instead of the observed entrance.
    if(seed===1408584688)h.joined=[false,true];
    const front=openings(new MeshKit(),h,2026,()=>h.floor-.1)[0].floors[0];
    const gate=front.find(o=>o.pane==='door')!;
    assert.ok(gate && gate.y0+h.floor>highest+.03,String(seed));
    assert.ok(gate.y1-gate.y0>1.92,String(seed));
  }
});
