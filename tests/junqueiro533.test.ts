import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import type { House } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { junqueiro533House, junqueiro533Seeds } from '../lib/town/junqueiro533.ts';
import { junqueiroFronts533Seeds, junqueiroOpenings533 } from '../lib/town/junqueiroFronts533.ts';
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
  [2960,1972204004,[[203.5,-391.5,94.9],[209.5,-393.5,92.2],[199.5,-389.5,93.5],[200.5,-393.5,94]]],
  [2126,1138593332,[[191.5,-397.5,95.1],[197.5,-402.5,92.3],[184.5,-394.5,92.3],[194.5,-391.5,92.1]]],
  [3090,1209703036,[[177.5,-399.5,91],[180.5,-405.5,91],[174.5,-402.5,93.5],[173.5,-398.5,91]]],
  [2625,365500336,[[166.5,-405.5,96.1],[160.5,-402.5,94.8],[169.5,-399.5,94.5],[164.5,-411.5,94.5]]],
  [3522,598169865,[[152.5,-407.5,96.4],[156.5,-411.5,94.3],[154.5,-402.5,94.6],[148.5,-405.5,95.1]]],[7912,1482668708,[[142.5,-406.5,84.4]]],
  [4305,713441139,[[129.5,-426.5,91.1],[129.5,-420.5,90.7],[127.5,-431.5,90.8],[127.5,-423.5,91.5]]],
  [2001,276965058,[[106.5,-425.5,92.4],[94.5,-431.5,90.1],[97.5,-423.5,92.2],[111.5,-428.5,90.5]]],
  [841,1800658007,[[83.5,-432.5,99.5],[68.5,-430.5,97.8],[72.5,-440.5,98],[89.5,-426.5,97.9]]],
  [1308,101112181,[[54.5,-437.5,96.1],[62.5,-430.5,94.5],[45.5,-433.5,95.1],[64.5,-439.5,94.6]]],
  [3221,1366669671,[[85.5,-410.5,95.6],[88.5,-403.5,92.8],[82.5,-415.5,93.7],[82.5,-405.5,93]]],
  [2620,1289216679,[[98.5,-407.5,95],[93.5,-413.5,93],[93.5,-404.5,93.2],[102.5,-411.5,93]]],
  [2505,1282874785,[[118.5,-400.5,86.4],[116.5,-388.5,79.2],[116.5,-406.5,86],[115.5,-394.5,85.5]]],
  [3432,837172486,[[138.5,-415.5,97],[138.5,-408.5,96.7],[137.5,-421.5,96.6],[134.5,-412.5,96.7],[134.5,-419.5,96.3],[135.5,-421.5,96.4]]],
  [3269,1648497120,[[120.5,-423.5,95.3],[120.5,-415.5,94.4],[115.5,-419.5,94.7],[124.5,-427.5,94.3]]],
  [2495,1589038525,[[68.5,-411.5,94],[62.5,-407.5,93.3],[73.5,-406.5,93.2],[64.5,-416.5,93.5]]],
  [4112,397651925,[[140.5,-392.5,89.7],[137.5,-396.5,88.2],[142.5,-388.5,88.1],[136.5,-392.5,89.2]]],
  [4549,781416423,[[148.5,-390.5,86.7],[145.5,-385.5,84.2],[146.5,-393.5,86.3],[151.5,-391.5,86.5]]],
  [5107,909242143,[[162.5,-386.5,82.6],[154.5,-388.5,82.4],[158.5,-389.5,82.7],[158.5,-386.5,82.4]]],
  [4270,2012871650,[[185.5,-380.5,86.7],[179.5,-379.5,86.7],[181.5,-383.5,86.2],[187.5,-376.5,86.6]]],
  [3486,1868270423,[[123.5,-437.5,92.5],[122.5,-445.5,92.5],[130.5,-438.5,93],[124.5,-441.5,93.3]]],[7053,512311762,[[95.5,-440.5,86.6]]],
  [7096,1116662647,[[101.5,-392.5,76.5],[101.5,-397.5,76.3],[101.5,-395.5,76.3]]],[7141,663346544,[[161.5,-379.5,76.1],[161.5,-377.5,75.3]]],
  [7641,1246511035,[[89.5,-396.5,76.7]]],[4216,693757757,[[109.5,-403.5,92.3],[106.5,-409.5,91.4],[111.5,-408.5,91.3],[106.5,-402.5,91.9]]],
  [5899,695042631,[[175.5,-382.5,85.6],[172.5,-380.5,85.4],[175.5,-379.5,85.3],[173.5,-384.5,85.2]]],
  [2996,1844441972,[[128.5,-396.5,95.6],[123.5,-394.5,93.8],[126.5,-401.5,93.7],[133.5,-398.5,93.6],[126.5,-393.5,94.7],[126.5,-391.5,94.5]]],
  [6019,1847362860,[[168.5,-383.5,85.1],[166.5,-386.5,83.7],[166.5,-382.5,84.6],[166.5,-384.5,84.8]]],
  [3722,1955635780,[[58.5,-416.5,89.9],[54.5,-411.5,88.2],[61.5,-419.5,87.9],[57.5,-420.5,87.9]]],
];
test('the roofs of Rua Guerra Junqueiro lie where the laser has them',()=>{
  for(const [n,seed,places] of laser) {
    const all=triangles(houses.get(seed)!,1);
    for(const [x,z,y] of places) {
      const d=over(all,x,z)-y;
      // No. 40 has been given a storey since: the view of June 2026 shows it.
      if(n===3269) assert.ok(d>1.3 && d<2.7,`${n} at ${x}, ${z}: ${d.toFixed(2)} m over the laser`);
      else assert.ok(Math.abs(d)<.65,`${n} at ${x}, ${z}: ${d.toFixed(2)} m off the laser`);
    }
  }
});

test('every window and door stands where it was measured',()=>{
  let count=0;
  for(const seed of junqueiroFronts533Seeds) {
    const before=houses.get(seed)!,h=junqueiro533House(before),r=h.outline!,all=triangles(before);
    for(const [e,rows] of Object.entries(junqueiroOpenings533(h)!)) {
      const p=r[+e],q=r[(+e+1)%r.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/l,(q[1]-p[1])/l];
      // The face of the wall alone: what stands out of it or back from it does not count.
      const wall=all.map(t=>t.map(([x,y,z])=>[(x-p[0])*u[0]+(z-p[1])*u[1],y-h.floor,(z-p[1])*u[0]-(x-p[0])*u[1]]) as T).filter(t=>t.every(v=>Math.abs(v[2])<.008));
      for(const o of (rows as ({u:number;half:number;y0:number;y1:number;pane?:string}|undefined)[][]).flat()) {
        if(!o) continue;
        const open=(y:number)=>!wall.some(t=>at(t,0,1,2,o.u+o.half*.55,y)!==undefined),name=`${seed} wall ${e} at ${o.u}, ${o.y0}-${o.y1}`;count++;
        assert.ok(open(o.pane==='door' ? o.y1-.4 : (o.y0+o.y1)/2),`${name} is closed`);
        // The stair of no. 3 is one opening through two storeys.
        if(o.pane==='dark') continue;
        assert.ok(!open(o.y1+.15),`${name} is too high`);assert.ok(open(o.y1-.15),`${name} is too low`);
        if(o.pane!=='door') { assert.ok(!open(o.y0-.15),`${name} begins too low`);assert.ok(open(o.y0+.15),`${name} begins too high`); }
      }
    }
  }
  assert.ok(count>230,`${count}`);
});

test('every house of the street draws at every level of detail, and the survey is laid once only',()=>{
  for(const seed of new Set([...junqueiro533Seeds,...junqueiroFronts533Seeds])) {
    const h=houses.get(seed)!;for(const detail of [0,1,2] as const) assert.ok(triangles(h,detail).flat(2).every(Number.isFinite),`${seed} ${detail}`);
    const once=junqueiro533House(h);assert.deepEqual(junqueiro533House(once),once);
  }
});
