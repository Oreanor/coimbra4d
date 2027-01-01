import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import type { House } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { valadim583House, valadim583Seeds } from '../lib/town/valadim583.ts';
import { valadimFronts583Seeds, valadimOpenings583 } from '../lib/town/valadimFronts583.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const houses=new Map((JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses as House[]).map(h=>[h.seed,h]));
type T=[number,number,number][];
const triangles=(h:House,detail:0|1|2=0)=>{
  const kit=new MeshKit();buildHouse(kit,h,2026,detail);const all:T[]=[];
  for(const [,g] of kit.finish()) { const q=g.getAttribute('position');for(let i=0;i<q.count;i+=3) all.push([0,1,2].map(j=>[q.getX(i+j),q.getY(i+j),q.getZ(i+j)])); }
  return all;
};
/** Where a place lies in a triangle seen along one axis, and the third measure there. */
const at=([a,b,c]:T,i:number,j:number,k:number,x:number,y:number)=>{
  const d=(b[i]-a[i])*(c[j]-a[j])-(c[i]-a[i])*(b[j]-a[j]);if(Math.abs(d)<1e-9) return;
  const s=((x-a[i])*(c[j]-a[j])-(c[i]-a[i])*(y-a[j]))/d,t=((b[i]-a[i])*(y-a[j])-(x-a[i])*(b[j]-a[j]))/d;
  if(s>-1e-6 && t>-1e-6 && s+t<1+1e-6) return a[k]+s*(b[k]-a[k])+t*(c[k]-a[k]);
};
const over=(all:T[],x:number,z:number)=>Math.max(...all.map(t=>at(t,0,2,1,x,z) ?? -Infinity));

// Quiet places of each roof, chosen by the laser of 2024 alone, and its height there, m: house on the map, its seed, places.
const laser:[number,number,[number,number,number][]][]=[
  [5317,1521644287,[[433.5,-193.5,80],[434.5,-190.5,78.7],[436.5,-192.5,78.9]]],
  [4467,1626655463,[[437.5,-183.5,78.4],[436.5,-188.5,77.9],[439.5,-186.5,78.4],[436.5,-180.5,77.6]]],
  [6600,970357644,[[441.5,-192.5,76.6]]],
  [2381,470756844,[[445.5,-169.5,83.7],[446.5,-177.5,81.8],[440.5,-174.5,83.4],[441.5,-165.5,82]]],
  [3374,655055284,[[450.5,-158.5,79.5],[456.5,-158.5,76.5],[446.5,-154.5,78.2],[446.5,-160.5,79.3]]],
  [5571,334183039,[[466.5,-157.5,75.4],[460.5,-156.5,75.1],[467.5,-154.5,75.2],[463.5,-157.5,74.9]]],
  [4583,261774967,[[453.5,-151.5,76.9],[456.5,-153.5,74.8],[455.5,-149.5,76.1],[451.5,-152.5,77.4]]],
  [4235,2113456005,[[454.5,-143.5,76],[462.5,-144.5,73.4],[458.5,-146.5,73.9],[458.5,-142.5,74.7]]],
  [4144,993320567,[[459.5,-137.5,75.2],[462.5,-136.5,74.1],[457.5,-139.5,75.8],[458.5,-135.5,76]]],
  [6435,59794624,[[473.5,-137.5,72.7],[467.5,-134.5,72.6],[470.5,-135.5,72.6],[475.5,-137.5,72.6]]],
  [4680,1249459017,[[461.5,-130.5,75.5],[456.5,-130.5,75],[465.5,-130.5,74.2],[458.5,-127.5,74.8]]],
  [3183,1104588354,[[468.5,-125.5,75.5],[474.5,-126.5,75.2],[463.5,-125.5,76.7],[465.5,-121.5,76.3]]],
  [7051,1854320305,[[479.5,-128.5,72.5],[477.5,-128.5,72.5]]],
  [7524,399567397,[[406.5,-212.5,75.9]]],
  [2318,33148975,[[408.5,-200.5,80],[401.5,-204.5,78.5],[408.5,-208.5,78.4],[406.5,-194.5,78.4]]],
  [8278,366294159,[[394.5,-197.5,69.3]]],
  [6410,974833404,[[414.5,-191.5,74.9],[411.5,-190.5,74.8],[412.5,-192.5,74.8],[413.5,-189.5,75]]],
  [5875,1583393106,[[428.5,-157.5,74.6],[427.5,-161.5,74.3],[425.5,-158.5,74.5],[426.5,-156.5,75.1]]],
];
test('the roofs of Rua Tenente Valadim lie where the laser has them',()=>{
  for(const [n,seed,places] of laser) {
    const all=triangles(houses.get(seed)!,1);
    // The west side of the street stands 1.3 to 2.5 m farther back than on the map: on its slopes that makes up to .75 m.
    const room=n===2318 || n===5875 ? .75 : .65;
    for(const [x,z,y] of places) { const d=over(all,x,z)-y;assert.ok(Math.abs(d)<room,`${n} at ${x}, ${z}: ${d.toFixed(2)} m off the laser`); }
  }
});

test('every window and door stands where it was measured',()=>{
  let count=0;
  for(const seed of valadimFronts583Seeds) {
    const before=houses.get(seed)!,h=valadim583House(before),r=h.outline!,all=triangles(before);
    for(const [e,rows] of Object.entries(valadimOpenings583(h)!)) {
      const p=r[+e],q=r[(+e+1)%r.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/l,(q[1]-p[1])/l];
      // The face of the wall alone: what stands out of it or back from it does not count.
      const wall=all.map(t=>t.map(([x,y,z])=>[(x-p[0])*u[0]+(z-p[1])*u[1],y-h.floor,(z-p[1])*u[0]-(x-p[0])*u[1]]) as T).filter(t=>t.every(v=>Math.abs(v[2])<.008));
      for(const o of (rows as ({u:number;half:number;y0:number;y1:number;pane?:string}|undefined)[][]).flat()) {
        if(!o) continue;
        const open=(y:number)=>!wall.some(t=>at(t,0,1,2,o.u+o.half*.55,y)!==undefined),name=`${seed} wall ${e} at ${o.u}, ${o.y0}-${o.y1}`;count++;
        assert.ok(open(o.pane==='door' ? o.y1-.4 : (o.y0+o.y1)/2),`${name} is closed`);
        // Gates run on under the pavement and have leaves of their own.
        if(o.pane==='dark') continue;
        assert.ok(!open(o.y1+.15),`${name} is too high`);assert.ok(open(o.y1-.15),`${name} is too low`);
        if(o.pane!=='door') { assert.ok(!open(o.y0-.15),`${name} begins too low`);assert.ok(open(o.y0+.15),`${name} begins too high`); }
      }
    }
  }
  assert.ok(count>65,`${count}`);
});

test('every house of the street draws at every level of detail, and the survey is laid once only',()=>{
  for(const seed of new Set([...valadim583Seeds,...valadimFronts583Seeds])) {
    const h=houses.get(seed)!;for(const detail of [0,1,2] as const) assert.ok(triangles(h,detail).flat(2).every(Number.isFinite),`${seed} ${detail}`);
    const once=valadim583House(h);assert.deepEqual(valadim583House(once),once);
  }
});
