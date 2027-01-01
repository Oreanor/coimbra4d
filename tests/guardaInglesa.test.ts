import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../lib/town/build.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { cityIn, type City, type House, type HouseFront, type P } from '../lib/town/city.ts';
import { stadiumPlot } from '../lib/town/guardaInglesa.ts';
import { terracePlot } from '../lib/town/guardaTerraces.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { todayOutlines } from '../scripts/town/seen.mjs';
import { outlineSeed } from '../scripts/town/plots.mjs';
import { inside } from '../scripts/town/outlines.mjs';
import { roofHeight } from '../lib/town/roofPlanes.ts';
import { readCity } from '../scripts/town/bake.mjs';

const plots=todayOutlines();
const survey:{seed:number;profile:HouseFront['profile'];facade:HouseFront;floor:number;floors:number}[]=
  JSON.parse(readFileSync(new URL('../sites/coimbra-timeline/data-in/becos-2026.json',import.meta.url),'utf8'));

function house(id:number):House {
  const o=plots[id],seed=outlineSeed(o.m),outline:P[]=o.ring;
  const row=survey.find(h=>h.seed===seed);
  const floor=row?.floor??(id===45?20.93:20.25);
  const [[x,z],[a,b]]=outline;
  return {seed,outline,at:[(x+a)/2,(z+b)/2],turn:Math.atan2(a-x,z-b)*180/Math.PI,
    w:Math.hypot(a-x,b-z),d:22,floor,foot:floor-1.6,floors:row?.floors??1,
    front:row?{...row.facade,profile:row.profile}:undefined,kind:'house'};
}

function mesh(h:House,detail:0|1|2) {
  const k=new MeshKit();
  buildHouse(k,h,2026,detail);
  const g=k.finish();
  for(const [key,geometry] of g){
    assert.ok(key in PALETTE,key);
    const p=geometry.getAttribute('position');
    for(let i=0;i<p.count;i++)assert.ok(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)));
  }
  return g;
}

test('Stadium pair retains the transverse block, two ridges and curved tent at all distances',()=>{
  for(const [id,level] of [[45,28.74],[8479,32.66]]){
    const h=house(id);
    assert.deepEqual(openings(new MeshKit(),h,2026),[]);
    for(const d of [0,1,2] as const){
      const p=mesh(h,d).get('white')!.getAttribute('position');
      const xs=new Set<number>();
      for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-level)<.002)xs.add(p.getX(i));
      assert.equal(xs.size,id===45?4:2);
    }
  }
});

test('Guarda Inglesa 112: the open lower yard is outside all 29 light footprints',()=>{
  const h=stadiumPlot(house(112)),m=h.front!.profile!.measured!;
  assert.equal(m.roof.panels?.length,29);
  for(const {corner:[x,z],across:[dx,dz],up:[a,b]} of m.roof.panels!){
    for(const i of [0,1])for(const j of [0,1])assert.ok(inside(m.outline,x+i*dx+j*a,z+i*dz+j*b));
  }
  assert.equal(stadiumPlot(house(529)).front?.profile?.measured?.roof.slopes.length,7);
  mesh(house(529),0);
  mesh(house(112),0);
});

test('Only the courtyard return stays open at 296. All three terraces keep their stacks',()=>{
  const wall=openings(new MeshKit(),house(296),2026).find(s=>s.k===2)!;
  for(const row of wall.floors){
    assert.equal(row.length,1);
    assert.ok(row[0].u+wall.l/2-row[0].half>12.2);
  }
  for(const id of [296,638,1158]){
    const h=house(id),profile=terracePlot(h).front!.profile!;
    const stacks=profile.measured?.roof.caps??profile.parts!.flatMap(part=>part.caps??[]);
    for(const cap of stacks)for(const [x,z] of cap.ring)assert.ok(inside(h.outline!,x,z),String(id));
    mesh(h,0);
  }
});

test('Stores 684: Carvalho fig. 166 has two doors and windows on one level, without balconies',()=>{
  const h=house(684),front=openings(new MeshKit(),h,2026)[0];
  assert.equal(front.floors.length,1);
  assert.deepEqual(front.floors[0].map(o=>o.pane),['dark','door','dark','door']);
  assert.ok(front.floors[0].every(o=>!o.balcony));
  mesh(h,0);
});

test('Stores 684: the narrow middle body has a ridge of its own between the west gables and the hipped wing',()=>{
  const h=house(684),{outline,roof}=h.front!.profile!.measured!,[a,b]=[outline[1],outline[2]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);
  // across the three bodies, 4 m in from the south wall (CMC 2024 and the survey of the same year)
  const at=(u:number)=>roofHeight(roof.slopes,outline[0],[a[0]+(b[0]-a[0])*u/l+(b[1]-a[1])*4/l,a[1]+(b[1]-a[1])*u/l-(b[0]-a[0])*4/l],roof.groups);
  for(const [u,y] of [[7,70.1],[9.2,68.5],[10.7,69.4],[15.3,67.4],[19.3,68.7]])assert.ok(Math.abs(at(u)-y)<.25,`${u}: ${at(u)}`);
});

test('The 2026 monument builders include six roof lights in 24 and the roofless store in 5812',()=>{
  const city=cityIn(readCity() as City,2026);
  const positions=(id:string,key:string)=>{
    const m=city.monuments.find(m=>m.id===id)!;
    const kit=new MeshKit();
    MONUMENTS[m.kind](kit,m,()=>-4,0,2026);
    return kit.finish().get(key)!.getAttribute('position');
  };
  const roof=positions('congress-hall','glassRoof');
  const lights=new Set<string>();
  for(let i=0;i<roof.count;i++)if(Math.abs(roof.getY(i)-14.26)<.001){
    lights.add(Math.round(roof.getX(i)/8)+','+Math.round(roof.getZ(i)/10));
  }
  assert.equal(lights.size,6);
  const walls=positions('santa-clara-stores','white');
  let count=0;
  for(let i=0;i<walls.count;i++)if(walls.getZ(i)<.5 && walls.getZ(i)>-6 &&
    walls.getX(i)>58 && walls.getX(i)<70.5 && Math.abs(walls.getY(i)+.74)<.001)count++;
  assert.ok(count>24);
});
