import test from 'node:test';
import assert from 'node:assert/strict';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { cityIn, type City, type House, type Street } from '../lib/town/city.ts';
import { courseOf } from '../lib/town/paving.ts';
import { readCity } from '../scripts/town/bake.mjs';
import { groundOf } from '../scripts/town/ground.mjs';
import { joined } from '../scripts/town/ends.mjs';
import { fitted } from '../scripts/town/widths.mjs';
import { setHouses } from '../scripts/town/plots.mjs';
import { todayOutlines } from '../scripts/town/seen.mjs';
import { groundFrom } from '../lib/town/build.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';

const city=cityIn(readCity() as City,2026);
const streets=(joined(city.streets,2026) as Street[]).filter(s=>s.line.some(([x,z])=>Math.hypot(x+977,z-706)<354));
const plots=todayOutlines();
const ground=await groundOf('public/today/dem/14',1450);
const houses:House[]=setHouses({...city,streets,monuments:[],walls:[],quarters:[
  {...city.quarters[0],outline:[[-1350,300],[-500,300],[-500,1200],[-1350,1200]],plot:[8,14],floors:[3,5],built:0},
]},2026,ground,[8307,8423,4464,6079,5557,825,3231,6332].map(i=>plots[i]));
const lots=new Map(houses.map(h=>[h.seed,h]));

test('Calçada de Santa Isabel keeps both Passos and the three low buildings clear of the driving lane',()=>{
  const way=(fitted(streets,houses,2026) as Street[]).find(w=>w.id==='calcada-de-santa-isabel')!;
  const path=courseOf(way);
  for(const seed of [622382077,28396856,1407593291,1578946596,515309716]){
    const outline=lots.get(seed)!.outline!;
    outline.forEach(([a,b],i)=>{
      const [x,z]=outline[(i+1)%outline.length];
      for(let j=0;j<=100;j++){
        const point:[number,number]=[a+(x-a)*j/100,b+(z-b)*j/100];
        const p=path.spot(path.nearest(point).s);
        assert.ok(Math.hypot(point[0]-p.x,point[1]-p.z)>3.25, String(seed));
      }
    });
  }
});

test('Two polygonal Passos retain their grilles, finials and separate side entrances',()=>{
  for(const detail of [0,1,2] as const)for(const high of [false,true]){
    const kit=new MeshKit();
    buildHouse(kit,lots.get(high?28396856:622382077)!,2026,detail,ground);
    const mesh=new Map(kit.finish());
    const cap=mesh.get('stoneDark')!.getAttribute('position');
    let peak=-Infinity;
    for(let i=0;i<cap.count;i++)peak=Math.max(peak,cap.getY(i));
    assert.ok(Math.abs(peak-(high?56.47:46.42))<.001);
    assert.ok(mesh.get(high?'azulejoBlue':'iron')!.getAttribute('position').count>=16*30);
    if(high)assert.ok(mesh.has('doorGreen'));
    else{
      const stone=mesh.get('stone')!.getAttribute('position'),treads=new Set<number>();
      for(let i=0;i<stone.count;i++){
        const level=(stone.getY(i)-40.57)/.174;
        if(level>-.01&&level<13.01&&Math.abs(level-Math.round(level))<.001)treads.add(Math.round(level));
      }
      assert.equal(treads.size,14);
    }
  }
});

test('825 has two rows of dormers and three roof lights',()=>{
  const roof=lots.get(1523183123)!.front!.profile!.measured!.roof!;
  assert.equal(roof.caps!.filter(c=>c.dormer).length,12);
  assert.equal(roof.panels!.length,3);
});

test('Both convents reach their measured ridges in every year',()=>{
  for(const [id,floor,levels] of [
    ['santa-clara-church',65.3,[26.31,20.23,14.94]],
    ['sao-francisco-church',31.3,[21.52]],
    ['sao-francisco',31.3,[18.23,17.2]],
  ] as const){
    const it=city.monuments.find(m=>m.id===id)!;
    for(const detail of [0,1,2] as const)for(const year of [1900,2026]){
      const kit=new MeshKit();
      MONUMENTS[it.kind](kit,it,groundFrom(it.at,it.turn,floor,ground),detail,year);
      const tile=new Map(kit.finish()).get('tile')!.getAttribute('position');
      const heights=new Set<number>();
      for(let j=0;j<tile.count;j++)heights.add(Math.round(tile.getY(j)*100));
      assert.ok(levels.every(h=>heights.has(Math.round(h*100))),id+' '+year+' '+detail);
    }
  }
});

/** The highest face of a house over a place. */
function over(h:House,x:number,z:number,of?:string){
  const kit=new MeshKit();
  buildHouse(kit,h,2026,0,ground);
  let top=-Infinity;
  for(const [name,geometry] of kit.finish()){
    if(of && name!==of) continue;
    const p=geometry.getAttribute('position'),index=geometry.getIndex(),n=index?index.count:p.count;
    for(let i=0;i<n;i+=3){
      const [a,b,c]=[0,1,2].map(j=>index?index.getX(i+j):i+j);
      const ax=p.getX(a),az=p.getZ(a),ux=p.getX(b)-ax,uz=p.getZ(b)-az,vx=p.getX(c)-ax,vz=p.getZ(c)-az,d=ux*vz-uz*vx;
      if(Math.abs(d)<1e-6) continue;
      const s=((x-ax)*vz-(z-az)*vx)/d,t=(ux*(z-az)-uz*(x-ax))/d;
      if(s>=0 && t>=0 && s+t<=1) top=Math.max(top,p.getY(a)+s*(p.getY(b)-p.getY(a))+t*(p.getY(c)-p.getY(a)));
    }
  }
  return top;
}
const near=(a:number,b:number,by=.15)=>assert.ok(Math.abs(a-b)<by,`${a} instead of ${b}`);

test('3231 keeps its open court between the two levels, 6332 its open deck to the north',()=>{
  const h=lots.get(2003743632)!, low=lots.get(23564633)!;
  near(over(h,-986.3,866.5),88.45);
  near(over(h,-989.2,866.5),91.65);
  near(over(h,-983.6,870.5),86.45);
  near(over(low,-877.3,708),34.72,.02);
  near(over(low,-877.5,713.5),35.85);
});
