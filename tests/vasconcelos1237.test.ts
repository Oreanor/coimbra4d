import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import type { House } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { CORNER1237, openings1237, roofed1237 } from '../lib/town/vasconcelos1237.ts';
import { roofHeight } from '../lib/town/roofPlanes.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const house=(JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses as House[]).find(h=>h.seed===CORNER1237)!;
const FLOOR=91.2, ring=house.outline!;
type T=[number,number,number][];
const built=new Map<number,Map<string,T[]>>();
/** Triangles of the house by material, on the map and over the sea. */
const parts=(detail:0|1|2=0)=>{
  if(!built.has(detail)) { const kit=new MeshKit(), all=new Map<string,T[]>();buildHouse(kit,house,2026,detail);
    for(const [name,g] of kit.finish()) { const q=g.getAttribute('position'),list:T[]=[];for(let i=0;i<q.count;i+=3) list.push([0,1,2].map(j=>[q.getX(i+j),q.getY(i+j),q.getZ(i+j)]));all.set(name,list); } built.set(detail,all); }
  return built.get(detail)!;
};
/** The first thing that a level ray meets on its way to a wall: metres from the left end, height over the sea; how far before the wall it lies. */
const first=(edge:number,u:number,sea:number,detail:0|1|2=0):[string,number]=>{
  const [a,b]=[ring[edge],ring[(edge+1)%ring.length]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),t=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[-t[1],t[0]],[base]=[BASE];
  let best:[string,number]=['—',-99];
  for(const [name,list] of parts(detail)) for(const tri of list) {
    const q=tri.map(([x,y,z])=>[(x-a[0])*t[0]+(z-a[1])*t[1],y+base,(x-a[0])*n[0]+(z-a[1])*n[1]]),[p,r,s]=q,d=(r[0]-p[0])*(s[1]-p[1])-(s[0]-p[0])*(r[1]-p[1]);if(Math.abs(d)<1e-9) continue;
    const g=((u-p[0])*(s[1]-p[1])-(s[0]-p[0])*(sea-p[1]))/d,h=((r[0]-p[0])*(sea-p[1])-(u-p[0])*(r[1]-p[1]))/d;if(g<-1e-6 || h<-1e-6 || g+h>1+1e-6) continue;
    const out=p[2]+g*(r[2]-p[2])+h*(s[2]-p[2]);if(out>best[1] && out<1.2) best=[name,out];
  }
  return best;
};
// without a ground of its own the house is built from the height of its floor
const BASE=(()=>{ const kit=new MeshKit();buildHouse(kit,house,2026,2);let top=-1e9;for(const [,g] of kit.finish()) { const q=g.getAttribute('position');for(let i=0;i<q.count;i++) top=Math.max(top,q.getY(i)); } return top<50 ? FLOOR : 0; })();
const near=(a:number,b:number,by:number,what:string)=>assert.ok(Math.abs(a-b)<=by,`${what}: ${a.toFixed(2)}, по обмеру ${b}`);

test('The side street has the measured lights: two to a room, three to a hall, one above another',()=>{
  const real=openings1237(house)[2].flatMap(row=>(row ?? []).flatMap(o=>o && !o.through ? [o] : []));
  // outer edges of the stone frames on the frames of September 2026: from, to, foot, head
  const seen=[[.56,1.89,95.5,96.79],[4.07,5.96,95.45,96.76],[4.09,5.94,98.32,99.57],[4.09,5.96,101.11,102.37]];
  assert.equal(real.length,seen.length);
  for(const [a,b,y0,y1] of seen) { const o=real.find(o=>Math.abs(o.u-(a+b)/2)<.1 && Math.abs(o.y0+FLOOR-.11-y0)<.1);assert.ok(o,`окно ${a}–${b}, ${y0}`);near(o!.u-o!.half-.11,a,.08,'левый край');near(o!.u+o!.half+.11,b,.08,'правый край');near(o!.y1+FLOOR+.11,y1,.1,'верх'); }
});

test('The side wall is smooth from the corner balcony to the gate',()=>{
  for(const u of [3,3.6,6.4,7.2]) for(const y of [97.9,98.9,100.1,101.5,102.5]) { const [name,out]=first(2,u,y);assert.equal(name,'limeRosa',`${u}; ${y}`);near(out,0,.01,'гладкая стена'); }
  for(const u of [2.9,6.4,7.3]) near(first(2,u,96.1)[1],.012,.01,'низ стены');
});

test('Door number 1 lies back in its bay, with a canopy and one narrow light of the stair over it',()=>{
  const [,door]=first(2,9.35,96.25);assert.ok(door<-.3 && door>-.45,`дверь на ${door}`);
  assert.ok(first(2,9.3,98.35)[1]>.3,'козырёк');assert.ok(first(2,7.95,98.35)[1]<.05 && first(2,10.7,98.35)[1]<.05,'козырёк кончается над дверью');
  for(const y of [99.2,100.3,101.6]) assert.equal(first(2,9.31,y)[0],'glass',`стекло лестницы ${y}`);
  for(const y of [98.7,102.6]) assert.equal(first(2,9.31,y)[0],'white',`рама лестницы ${y}`);
  for(const u of [8.5,10.2]) assert.equal(first(2,u,101.3)[0],'limeBlush',`стена лестницы ${u}`);
});

test('One balcony runs round the corner at two floors, white walls and three glazed doors lie behind it',()=>{
  const wide=Math.hypot(ring[2][0]-ring[1][0],ring[2][1]-ring[1][1]);
  for(const [lip,above] of [[97.6,99.9],[100.35,102.25]]) for(const [edge,u,free] of [[0,11.5,9.9],[1,wide/2,.35],[2,1.2,2.25]] as const) {
    near(first(edge,u,lip)[1],.58,.02,`бортик стены ${edge}`);
    const [name,back]=first(edge,free,above);assert.equal(name,'white',`ниша стены ${edge}, ${above}`);near(back,-.35,.02,'глубина ниши');
  }
  assert.ok(first(2,2.85,97.6)[1]<.02 && first(0,9.4,97.6)[1]<.02,'балкон кончается у окон');
  // the ground floor keeps an ordinary window at the corner, no third balcony
  assert.ok((openings1237(house)[0][1] ?? []).some(o=>!!o && Math.abs(o.u-11.1)<.05 && o.y0+FLOOR>95.4 && !o.through));assert.ok(first(0,11.5,94.9)[1]<.02);
});

test('The loggias are open rooms behind white posts, with pierced blocks to the west',()=>{
  for(const y of [96.9,99.7,102.45]) { near(first(0,2.6,y)[1],-1.35,.05,`задняя стена лоджии ${y}`);assert.ok(first(0,3.1,y)[1]>0,'правый столб'); }
  const through=(edge:number,us:number[],ys:number[])=>us.flatMap(u=>ys.map(y=>first(edge,u,y)[1])).filter(d=>d<-.2).length;
  assert.ok(through(6,[5,5.1,5.2,5.3,5.4,5.5,5.6,5.7],[99,99.1,99.2,99.3])>6,'сквозь решётку видно');
  for(const u of [1,2.5,4]) for(const y of [96,99,102]) assert.equal(first(6,u,y)[0],'limeRosa','западная стена глухая');
});

test('A white slab goes all round under the tiles, and the slopes follow the laser of 2024',()=>{
  for(let e=0;e<7;e++) { const q=ring[(e+1)%7],l=Math.hypot(q[0]-ring[e][0],q[1]-ring[e][1]),[name,out]=first(e,l*.5,103.05);assert.equal(name,'white',`край крыши над стеной ${e}`);assert.ok(out>.5 && out<.6,`${e}: ${out}`); }
  const {slopes,groups}=roofed1237(house).front!.profile!.measured!.roof;
  for(const [x,z,y] of [[328.5,-325.5,105.6],[329.5,-321.5,105],[333.5,-327.5,104.7],[331.5,-324.5,105.8],[334.5,-325.5,104.1],[325.5,-327.5,104.1],[327.5,-327.5,105],[329.5,-328.5,104.5],[323.5,-321.5,103.9],[322.5,-321.5,103.4],[323.5,-323.5,103.3]]) near(roofHeight(slopes,ring[0],[x,z],groups),y,.3,`скат ${x}; ${z}`);
});

test('From afar the house keeps its niches and stays light',()=>{
  const count=(d:0|1|2)=>[...parts(d).values()].reduce((s,l)=>s+l.length,0);
  assert.ok(count(0)<23000 && count(1)<10500 && count(2)<300,[0,1,2].map(d=>count(d as 0|1|2)).join(' / '));
  for(const d of [1,2] as const) for(const u of [3.6,6.4]) assert.ok(first(2,u,100.1,d)[1]<.02,`уровень ${d}`);
});
