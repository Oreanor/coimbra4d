import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import type { House } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { afonso584House, afonso584Seeds } from '../lib/town/afonso584.ts';
import { afonsoFronts584Seeds, afonsoOpenings584 } from '../lib/town/afonsoFronts584.ts';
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
  [2929,775762691,[[332.5,-353.5,115.9],[326.5,-358.5,117.3],[333.5,-359.5,115.2],[323.5,-356.5,116]]],
  [2213,1084742124,[[326.5,-368.5,121],[331.5,-372.5,118.7],[332.5,-367.5,118.4],[326.5,-364.5,120.3]]],
  [1182,1083512764,[[327.5,-382.5,123.9],[330.5,-377.5,122],[331.5,-381.5,121.3],[323.5,-378.5,122.7]]],
  [2646,670300441,[[324.5,-406.5,117.9],[330.5,-408.5,117.9],[325.5,-410.5,117.9],[329.5,-403.5,118.1]]],
  [3170,1312788068,[[332.5,-427.5,119.9],[327.5,-434.5,119.8],[328.5,-423.5,119],[327.5,-427.5,120.7]]],
  [4332,1122579717,[[318.5,-343.5,108.7],[326.5,-345.5,108.3],[323.5,-341.5,108.3],[322.5,-347.5,107.7]]],
  [1438,893093524,[[352.5,-331.5,108.3],[348.5,-336.5,108.1],[347.5,-325.5,109],[353.5,-326.5,108.4]]],
  [3261,1312303341,[[352.5,-344.5,102.4],[348.5,-345.5,102.4],[344.5,-347.5,102.4],[359.5,-346.5,102.4]]],
  [2020,560731353,[[346.5,-359.5,118.2],[340.5,-364.5,117.1],[351.5,-361.5,117],[343.5,-361.5,118.4]]],
  [1910,1984647074,[[344.5,-381.5,121.6],[340.5,-384.5,121],[349.5,-375.5,119.6],[348.5,-381.5,119.7]]],
  [7580,1367600575,[[345.5,-413.5,125.1]]],
  [5028,223542609,[[360.5,-379.5,106],[356.5,-382.5,106],[363.5,-381.5,106.1]]],
];
test('the roofs of Rua Dom Afonso Castelo Branco lie where the laser has them',()=>{
  for(const [n,seed,places] of laser) {
    const all=triangles(houses.get(seed)!,1);
    // Photo and laser lie half a metre west of the map, the west side up to 1.1 m farther south.
    const room=.65;
    for(const [x,z,y] of places) { const d=over(all,x,z)-y;assert.ok(Math.abs(d)<room,`${n} at ${x}, ${z}: ${d.toFixed(2)} m off the laser`); }
  }
});

test('every window and door stands where it was measured',()=>{
  let count=0;
  for(const seed of afonsoFronts584Seeds) {
    const before=houses.get(seed)!,h=afonso584House(before),r=h.outline!,all=triangles(before);
    for(const [e,rows] of Object.entries(afonsoOpenings584(h)!)) {
      const p=r[+e],q=r[(+e+1)%r.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/l,(q[1]-p[1])/l];
      // The face of the wall alone: what stands out of it or back from it does not count.
      const wall=all.map(t=>t.map(([x,y,z])=>[(x-p[0])*u[0]+(z-p[1])*u[1],y-h.floor,(z-p[1])*u[0]-(x-p[0])*u[1]]) as T).filter(t=>t.every(v=>Math.abs(v[2])<.008));
      for(const o of (rows as ({u:number;half:number;y0:number;y1:number;rise?:number;pane?:string}|undefined)[][]).flat()) {
        if(!o) continue;
        const open=(y:number)=>!wall.some(t=>at(t,0,1,2,o.u+o.half*.55,y)!==undefined),name=`${seed} wall ${e} at ${o.u}, ${o.y0}-${o.y1}`;count++;
        assert.ok(open(o.pane==='door' ? o.y1-.4 : (o.y0+o.y1)/2),`${name} is closed`);
        // Gates run on under the pavement and have leaves of their own.
        if(o.pane==='dark') continue;
        assert.ok(!open(o.y1+(o.rise ?? 0)+.1),`${name} is too high`);assert.ok(open(o.y1-.15),`${name} is too low`);
        if(o.pane!=='door') { assert.ok(!open(o.y0-.15),`${name} begins too low`);assert.ok(open(o.y0+.15),`${name} begins too high`); }
      }
    }
  }
  assert.ok(count>150,`${count}`);
});

test('every house of the street draws at every level of detail, and the survey is laid once only',()=>{
  for(const seed of new Set([...afonso584Seeds,...afonsoFronts584Seeds])) {
    const h=houses.get(seed)!;for(const detail of [0,1,2] as const) assert.ok(triangles(h,detail).flat(2).every(Number.isFinite),`${seed} ${detail}`);
    const once=afonso584House(h);assert.deepEqual(afonso584House(once),once);
  }
});
