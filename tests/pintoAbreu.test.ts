import test from 'node:test';
import assert from 'node:assert/strict';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { cityIn, type City, type House, type Street } from '../lib/town/city.ts';
import { courseOf } from '../lib/town/paving.ts';
import { readCity } from '../scripts/town/bake.mjs';
import { groundOf } from '../scripts/town/ground.mjs';
import { joined } from '../scripts/town/ends.mjs';
import { fitted } from '../scripts/town/widths.mjs';
import { setHouses } from '../scripts/town/plots.mjs';
import { todayOutlines } from '../scripts/town/seen.mjs';
import { pintoAbreuPodium } from '../scripts/town/pintoAbreu.mjs';

const city=cityIn(readCity() as City,2026);
const streets=(joined(city.streets,2026) as Street[]).filter(s=>s.line.some(([x,z])=>Math.hypot(x+860,z-875)<280));
const plots=todayOutlines();
const ground=await groundOf('public/today/dem/14',1450);
const houses:House[]=setHouses({...city,streets,monuments:[],walls:[],quarters:[
  {...city.quarters[0],outline:[[-1200,570],[-500,570],[-500,1220],[-1200,1220]],plot:[8,14],floors:[3,5],built:0},
]},2026,ground,[plots[8180],plots[5057],plots[1851],plots[100],plots[6625],plots[2920],plots[6550]]);
const lots=new Map(houses.map(h=>[h.seed,h]));

test('Abreu retains the small return by the crossing clear of the pavement',()=>{
  const way=(fitted(streets,houses,2026) as Street[]).find(s=>s.id==='rua-carlos-alberto-pinto-de-abreu')!,path=courseOf(way);
  assert.equal(way.width,11.6);
  for (const seed of [1262083910,859548528,863226222]) {
    const ring=lots.get(seed)!.outline!;
    ring.forEach(([x,z],i)=>{
      const [a,b]=ring[(i+1)%ring.length];
      for(let j=0;j<=100;j++){
        const point:[number,number]=[x+(a-x)*j/100,z+(b-z)*j/100];
        const p=path.spot(path.nearest(point).s);
        assert.ok(Math.hypot(point[0]-p.x,point[1]-p.z)>way.width/2);
      }
    });
  }
});

test('The lower Passo has a dome, an open grille and a separate iron gate',()=>{
  const h=lots.get(1262083910)!;
  for(const detail of [0,1,2] as const){
    const kit=new MeshKit();
    buildHouse(kit,h,2026,detail,ground);
    const mesh=new Map(kit.finish());
    assert.ok(mesh.has('doorGreen'));
    assert.ok(!mesh.has('tile'));
    const shell=mesh.get('slate')!.getAttribute('position');
    let peak=-Infinity;
    for(let i=0;i<shell.count;i++){
      peak=Math.max(peak,shell.getY(i));
      assert.ok(shell.getY(i)>=33.649);
    }
    assert.ok(Math.abs(peak-34.88)<.001);
    const iron=mesh.get('iron')!.getAttribute('position');
    const bars=new Set<number>();
    for(let i=0;i<iron.count;i++){
      if(Math.abs(iron.getX(i)+850.501)<.001 && Math.abs(iron.getY(i)-32.94)<.001)
        bars.add(Math.round(iron.getZ(i)*1000));
    }
    assert.equal(bars.size,18);
  }
});

test('5057 turns two window axes above the lower Passo and leaves both ground returns blind',()=>{
  const h=lots.get(859548528)!;
  assert.equal(h.front?.profile?.measured?.roof.groups.length,2);
  const walls=openings(new MeshKit(),h,2026);
  assert.deepEqual(walls.slice(0,3).map(s=>s.floors.map(a=>a.length)),[[2,2],[0,1],[0,1]]);
  assert.deepEqual(walls[0].floors[0].map(o=>[o.pane,o.half]),[['shop',1.55],['shop',.69]]);
  assert.ok(walls.slice(0,3).every(s=>s.floors[1].every(o=>!o.balcony)));
  const kit=new MeshKit();
  buildHouse(kit,h,2026,0,ground);
  const mesh=new Map(kit.finish());
  for(const key of ['ochre','wine','ironWhite','tileOld']) assert.ok(mesh.has(key),key);
});

test('Abreu 1851 keeps all three lights clear of the neighbouring eave',()=>{
  const h=lots.get(863226222)!;
  const rows=openings(new MeshKit(),h,2026)[2].floors.slice(1);
  assert.deepEqual(rows.map(row=>row.map(o=>o.u)),[[0],[-.18],[0]]);
  assert.ok(Math.hypot(.5,1.4)/2+rows[1][0].u+rows[1][0].half+.06<1.07);
});

test('Abreu 78 retains garage, two hips, sixteen stacks and two stepped balcony fronts',()=>{
  const original=lots.get(1417134467)!;
  const changed:House={...original,outline:original.outline!.slice(1)};
  pintoAbreuPodium(new Map([[original.seed,changed]]));
  assert.equal(changed.podium,undefined);
  const h={...original};
  pintoAbreuPodium(new Map([[h.seed,h]]));
  assert.deepEqual(h.towers?.map(t=>t.top),[53.55,56.58,73.92,74]);
  for (const detail of [0,1,2] as const) {
    const kit=new MeshKit();
    buildHouse(kit,h,2026,detail,ground);
    const mesh=new Map(kit.finish());
    assert.equal(mesh.get('glassRoof')!.getAttribute('position').count,4*6);
    const caps=mesh.get('stone')!.getAttribute('position');
    for (const top of [74.44,74.6]) {
      const corners=new Set<string>();
      for(let j=0;j<caps.count;j++)if(Math.abs(caps.getY(j)-top)<.001)
        corners.add([caps.getX(j),caps.getZ(j)].join());
      assert.equal(corners.size,8*4);
    }
    if (detail===2) continue;
    const plates=mesh.get('concrete')!.getAttribute('position');
    for (const [k,t] of h.towers!.slice(2).entries()) {
      const a=t.ring[k*2],b=t.ring[k*2+1],dx=(b[0]-a[0])/23.6,dz=(b[1]-a[1])/23.6;
      for(let row=0;row<5;row++) {
        const y=53.55+(t.eaves!-53.55)*row/5+.08, ends=new Set<number>();
        for (let j=0;j<plates.count;j++){
          const x=plates.getX(j)-a[0],z=plates.getZ(j)-a[1];
          if (Math.abs(plates.getY(j)-y)<.001 && Math.abs(z*dx-x*dz-1.08)<.002)
            ends.add(Math.round((x*dx+z*dz)*100));
        }
        assert.equal(ends.size,row ? 10 : 2);
      }
    }
    if(!detail)assert.equal(mesh.get('lead')!.getAttribute('position').count,4*9*6);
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

test('6625 is the new wide house, 2920 has two levels of tiles, 6550 a low tiled roof',()=>{
  const wide=lots.get(1966191171)!, steps=lots.get(346324526)!, shed=lots.get(1207172865)!;
  assert.equal(wide.built,2022);
  near(over(wide,-861,935),48.2);
  near(over(wide,-854,937),48.35);
  near(over(wide,-853.5,932.6),45.2,.02);
  near(over(steps,-878.5,986),56.7);
  near(over(steps,-878.5,982.5),55.6,.25);
  near(over(steps,-876.5,990.4),55.65);
  near(over(shed,-890.3,1034,'tile'),59.05);
});
