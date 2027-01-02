import assert from 'node:assert/strict';
import test from 'node:test';
import type { House, Town } from '../lib/town/city.ts';
import { toLngLat } from '../lib/town/coordinates.ts';
import { isEsperancaCanopy } from '../lib/town/esperanca579.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { clearanceOf, Solids } from '../lib/town/solids.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { todayOutlines } from '../scripts/town/seen.mjs';
import { street579 } from '../scripts/town/esperanca579.mjs';

const plots=todayOutlines();
const ids=[4469,6221,5963,4511,6271,7714,6203,6077,5523,7504,7226,5269,4891,6510,8249,4677,4381,8301,5211,5184,8115,7366,8020,8419,6113,6245,5690,7127];

test('the 2026 Esperança survey keeps the same first wall and skips occupied plots',()=>{
  for(const id of ids){
    const plot=plots[id];
    assert.ok('edge' in plot && typeof plot.edge==='number');
    const {front,ring,edge}=plot;
    assert.equal(front.from,2026,String(id));
    const measured=front.profile.measured;
    assert.deepEqual(measured.outline,[...ring.slice(edge),...ring.slice(0,edge)]);
    assert.ok(measured.roof.slopes.every((p:number[])=>p.length===3&&p.every(Number.isFinite)));
  }
  const ring=plots[8419].ring;
  for(const value of [{ring,edge:1},{ring,seen:{up:1}},{ring,front:{}},{ring,cleared:true},
    {ring:ring.map(([x,z]:number[])=>[x+20,z])}]){
    const items={8419:value};
    street579(items);
    assert.equal(items[8419],value);
  }
});

test('8419 is open under the tiles, with a solid fence along the posts only',()=>{
  const front=plots[8419].front;
  const h={front,outline:front.profile.measured.outline,at:[-1046.75,1175.25],turn:192.3,
    w:2.35,d:6.17,floor:110.9,foot:110.09,floors:1,seed:775877996,kind:'house',built:1959} as House;
  const town:Town={year:2026,houses:[h],streets:[],monuments:[],walls:[]};
  assert.ok(isEsperancaCanopy(h,2026));
  assert.ok(!isEsperancaCanopy({...h,front:undefined},2026));
  assert.ok(!isEsperancaCanopy({...h,seed:775877997},2026));
  assert.ok(!isEsperancaCanopy(h,1960));
  const solids=new Solids(town);
  const at=(t:number,x:number)=>toLngLat(-1047.9+1.9*t+x,1175-5.9*t);
  for(const t of [.045,.25,.51,.73,.96]){
    assert.ok(solids.blocked(at(t,0),112.4,()=>null));
    assert.equal(clearanceOf([town],at(t,0)),-1);
    for(const x of [-.65,.65]){
      assert.ok(!solids.blocked(at(t,x),112.4,()=>null));
      assert.ok(clearanceOf([town],at(t,x))>.5);
    }
  }
  assert.ok(solids.blocked(at(.51,.65),114.33,()=>null));
  const old={...town,year:1960};
  assert.equal(clearanceOf([old],at(.51,.65)),-1);
  assert.ok(new Solids(old).blocked(at(.51,.65),112.4,()=>null));
  assert.equal(openings(new MeshKit(),h,2026).flatMap(w=>w.floors.flat()).length,0);
  for(const detail of [0,1,2] as const){
    const kit=new MeshKit();
    buildHouse(kit,h,2026,detail);
    assert.deepEqual([...kit.parts.keys()].sort(),['ironGreen','tile','timber']);
  }
});

function survey(id:number,seed:number,floor:number,d:number,floors=1):House {
  const front=plots[id].front,outline=front.profile.measured.outline;
  const [[x,z],[a,b]]=outline;
  return {seed,front,outline,at:[(x+a)/2,(z+b)/2],turn:Math.atan2(b-z,a-x)*180/Math.PI+180,
    w:Math.hypot(a-x,b-z),d,floors,floor,foot:floor-.35,kind:'house',built:1959};
}

test('the three houses at the turn retain the narrow grilles beside the entrance',()=>{
  for(const [id,seed,floor,d] of [[6221,380343303,110.48,6.62],[5963,1958156398,110.27,7.42],[4511,109187274,110.16,12.23]]){
    const h=survey(id,seed,floor,d);
    const lights=openings(new MeshKit(),h,2026)[0].floors[0];
    assert.equal(lights.length,5,String(id));
    assert.equal(lights.filter(light=>light.pane==='door').length,1);
    const bars=lights.find(light=>light.grille==='bars');
    assert.ok(bars&&Math.abs(bars.u)<.2&&bars.half<.15,String(id));
    assert.ok(lights.every((o,i)=>!i||o.u-o.half>lights[i-1].u+lights[i-1].half));
  }
});

test('the inclined lane leaves the floor of the 4469 loggia visible behind its railing',()=>{
  const h=survey(4469,1699358890,110.53,10.51,2);
  h.open=[1,3];
  h.joined=[true,false];
  h.land=[.2,.4,1.1,1.1,1.6,1.3];
  const loggia=openings(new MeshKit(),h,2026)[3].floors[1][0];
  assert.equal(loggia.pane,'loggia');
  assert.ok(loggia.y0<.2);
});

test('6245 has a wall supporting the rail when seen from either side of the garden',()=>{
  const h=survey(6245,1350706608,111.53,6.67),kit=new MeshKit();
  buildHouse(kit,h,2026,0);
  const [[x,z],[a,b]]=h.outline!;
  const nx=(z-b)/h.w,nz=(a-x)/h.w;
  const v=kit.parts.get('white')!;
  for(const [depth,sign] of [[2.2,-1],[2.36,1]]){
    let area=0;
    for(let i=0;i<v.length;i+=18){
      if(sign*(nx*v[i+3]+nz*v[i+5])<.999)continue;
      if(Math.abs(nx*(v[i]-x)+nz*(v[i+2]-z)-depth)>.001)continue;
      const du=(j:number)=>(v[i+j]-v[i])*nz-(v[i+j+2]-v[i+2])*nx;
      area+=Math.abs(du(6)*(v[i+13]-v[i+1])-du(12)*(v[i+7]-v[i+1]))*.5;
    }
    assert.ok(area>13,`wall at ${depth}: ${area}`);
  }
});
