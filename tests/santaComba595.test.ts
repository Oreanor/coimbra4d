import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import type { House, HouseFront, P } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { plan } from '../lib/town/surveyKit.ts';
import { comba595Seeds } from '../lib/town/santaComba595.ts';
import { measuredPlans } from '../scripts/town/surveys.mjs';

type Record595={seed:number;outline:P[];floor:number;sourceFloors:number;floors?:number;facade:HouseFront;profile:HouseFront['profile']};
const records:Record595[]=JSON.parse(readFileSync(new URL('../sites/coimbra-timeline/data-in/santa-comba-595-2026.json',import.meta.url),'utf8'));
function house(seed:number):House {
  const {outline,floor,sourceFloors,floors,facade,profile}=records.find(o=>o.seed===seed)!;
  const p=plan(outline),[x,z]=outline[0];
  const d=Math.max(...outline.map(([a,b])=>(a-x)*p.n[0]+(b-z)*p.n[1]));
  return {seed,outline,at:p.at(p.l/2,0),w:p.l,d,turn:Math.atan2(-p.n[0],p.n[1])*180/Math.PI,
    floor,foot:floor-.4,floors:floors??sourceFloors,kind:'house',front:{...facade,profile}};
}

test('Santa Comba surveys and front drawings stay on the same plots',()=>{
  assert.equal(records.length,22);
  assert.equal(new Set(records.map(r=>r.seed)).size,22);
  assert.equal(records.length,comba595Seeds.size);
  for(const {seed,outline,profile} of records) {
    assert.ok(comba595Seeds.has(seed));
    assert.deepEqual(measuredPlans().get(seed),outline);
    assert.deepEqual(profile?.measured?.outline,outline);
    for(const level of [0,1,2] as const) {
      const kit=new MeshKit();
      buildHouse(kit,house(seed),2026,level);
      const mesh=kit.finish();
      assert.ok(mesh.size);
      for(const g of mesh.values())assert.ok(g.getAttribute('position').array.every(Number.isFinite));
    }
  }
});

test('The garden at 4825 is outside the house, the roof stayed in world coordinates',()=>{
  const h=house(7835271),[x,z]=h.outline![0];
  assert.deepEqual(h.outline![1],house(1767068405).outline![0]);
  assert.deepEqual([x,z],[-1069.7,1253.9]);
  const [a,b,c]=h.front!.profile!.measured!.roof.slopes[0];
  assert.ok(Math.abs(c-a*(x+1070.9)-b*(z-1251.4)-120.41)<.00001);
  assert.equal(house(1767068405).front!.profile!.measured!.roof.panels?.length,3);
});

test('At nº 7 the glazed door is second from the left, the passage gable and shared wall have no openings',()=>{
  const h=house(1866894747);
  const [street,...others]=openings(new MeshKit(),h,2026);
  assert.deepEqual(street.floors[0].map(o=>o.pane),['plain','door','plain','plain']);
  assert.ok(street.floors[0][1].raisedEntry);
  assert.ok(others.every(s=>!s.floors.flat().length));
  assert.equal(openings(new MeshKit(),house(836304780),2026)[0].floors.flat().length,0);
});

test('The small court entry clears the slope without losing the two windows',()=>{
  const h=house(1824360646),sides=openings(new MeshKit(),h,2026);
  const door=sides[0].floors[0].find(o=>o.pane==='door')!;
  assert.ok(door.raisedEntry);
  assert.ok(Math.abs(door.y0+h.floor-112.96)<.001);
  assert.equal(sides[0].floors[0].length,2);
  assert.equal(sides[4].floors[0].length,1);
});

test('The four dormers on nº 28 face away from the ridge in pairs',()=>{
  const h=house(1771912426),p=plan(h.outline!);
  const caps=h.front!.profile!.measured!.roof.caps!;
  const dormers=caps.filter(c=>c.dormer);
  assert.equal(dormers.length,4);
  const depth=([x,z]:P)=>(x-h.outline![0][0])*p.n[0]+(z-h.outline![0][1])*p.n[1];
  const stacks=caps.filter(c=>c.chimney);
  assert.equal(stacks.length,1);
  assert.ok(stacks[0].ring.every(point=>depth(point)<1.1));
  assert.equal(house(1459983604).front!.profile!.measured!.roof.caps!.filter(c=>c.chimney).length,2);
  for(const [i,{ring}] of dormers.entries()){
    const lip=(depth(ring[0])+depth(ring[3]))/2;
    assert.ok(i<2 ? lip<.5 : lip>9);
  }
});

test('At nº 30 the shared wall is blind and the roof keeps its old world heights',()=>{
  const h=house(881261330),[x,z]=h.outline![0];
  assert.deepEqual(h.outline!.slice(0,2),[[-1028.2,1239.3],[-1032.9,1232.6]]);
  const [party,street]=openings(new MeshKit(),h,2026);
  assert.equal(party.floors.flat().length,0);
  assert.equal(street.floors[0].filter(o=>o.pane==='door').length,1);
  const roof=h.front!.profile!.measured!.roof,[a,b,c]=roof.slopes[0];
  assert.ok(Math.abs(c-a*(x+1033.3)-b*(z-1232)-120.20806)<.00001);
  assert.equal(roof.panels?.length,4);
});

test('The low white court at 3896 does not grow a residential storey above the deck',()=>{
  const h=house(136388707),kit=new MeshKit();
  buildHouse(kit,h,2026,0);
  const y=Array.from(kit.finish().values(),g=>{
    const p=g.getAttribute('position');
    let top=-Infinity;
    for(let i=0;i<p.count;i++)top=Math.max(top,p.getY(i));
    return top;
  });
  assert.ok(Math.max(...y)>114.34 && Math.max(...y)<114.55);
  assert.ok(openings(new MeshKit(),h,2026).every(s=>!s.floors.flat().length));
});
