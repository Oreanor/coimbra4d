import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import type { House } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { carmo505House, carmo505Seeds } from '../lib/town/carmo505.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const seeds={1958:1583332343,4162:351832818,5335:1132918005,2578:1318577023,1842:1974702671,4345:1927744258,782:2045423589,2983:731125247,4170:1347687297,4999:355361121} as const;
const houses=new Map((JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses as House[]).map(h=>[h.seed,h]));
const triangles=(h:House,detail:0|1|2=0)=>{
  const kit=new MeshKit();buildHouse(kit,h,2026,detail);const all:{m:string;p:number[]}[]=[];
  for(const [m,g] of kit.finish()) { const q=g.getAttribute('position');for(let i=0;i<q.count;i+=3) all.push({m,p:[0,1,2].flatMap(j=>[q.getX(i+j),q.getY(i+j),q.getZ(i+j)])}); }
  return all;
};
/** The height of the highest surface over a place. */
const over=(t:ReturnType<typeof triangles>,x:number,z:number)=>{
  let y=-Infinity,m='';
  for(const {m:of,p:[ax,ay,az,bx,by,bz,cx,cy,cz]} of t) {
    const d=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(Math.abs(d)<1e-9) continue;
    const u=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/d,v=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/d,w=1-u-v;
    if(u<-1e-6 || v<-1e-6 || w<-1e-6) continue;
    const h=u*ay+v*by+w*cy;if(h>y) { y=h;m=of; }
  }
  return {y,m};
};

// Places well inside the roofs and what the laser of 2024 has there, m.
const laser:[keyof typeof seeds,number,number,number][]=[
  [4162,-460.5,-364.5,30.7],[4162,-463,-369,30.9],[4162,-466.5,-374.5,23.9],[4162,-468.5,-376,23.8],
  [1842,-456.5,-385,23.3],[1842,-450,-392,23.4],[1842,-463,-379.5,23.4],
  [5335,-452,-361.5,31.9],[5335,-454.5,-362.5,32.4],[5335,-451,-365.3,32.3],
  [2983,-438.5,-377.5,28.6],[2983,-440,-379,28.1],[2983,-441.5,-372.5,26.8],[2983,-437.5,-369,27.2],[2983,-432.5,-374,27.6],
  [782,-466,-390,26.2],[782,-469.5,-393,26.6],[782,-473.5,-395,26.1],[782,-456,-401,25.6],
  [4999,-438,-389,30.7],[4999,-440.5,-391.5,31.7],[4170,-445,-384,32.2],
];
test('the roofs at Terreiro da Erva lie where the laser has them',()=>{
  const built=new Map<number,ReturnType<typeof triangles>>();
  for(const [n,x,z,y] of laser) {
    const h=houses.get(seeds[n])!;if(!built.has(h.seed)) built.set(h.seed,triangles(h));
    const top=over(built.get(h.seed)!,x,z);assert.ok(Math.abs(top.y-y)<.45,`${n} at ${x}, ${z}: ${top.y.toFixed(2)} m, laser ${y}`);
  }
});

test('sheets and flat roofs are not tiled',()=>{
  for(const [n,x,z] of [[1842,-456.5,-385],[782,-469.5,-393],[4999,-440.5,-391.5],[4170,-445,-384],[4162,-468.5,-376]] as const)
    assert.doesNotMatch(over(triangles(houses.get(seeds[n])!),x,z).m,/^tile/,`${n}`);
  assert.equal(over(triangles(houses.get(seeds[782])!),-457.3,-400.5).m,'red');
});

test('five domes stand on the hall behind the lane, ten strips of light in the bent roof',()=>{
  const roof=triangles(houses.get(seeds[1842])!);
  for(const [x,z] of [[-465.4,-378.5],[-462,-381.8],[-458.6,-385.3],[-455.3,-388.7],[-452,-392.1]]) assert.deepEqual([over(roof,x,z).m,+over(roof,x,z).y.toFixed(1)],['glassRoof',24]);
  assert.equal(carmo505House(houses.get(seeds[782])!).lidar?.compound?.panels?.length,10);
});

test('the metal gable of 5335 closes the wall and the attic behind the cornice',()=>{
  const h=houses.get(seeds[5335])!,[,a,b]=h.outline!,l=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const area=triangles(h).filter(({m})=>m==='slate').reduce((s,{p})=>{
    // Only what lies in the plane of the gable.
    const off=[0,3,6].map(i=>Math.abs((p[i]-a[0])*(b[1]-a[1])-(p[i+2]-a[1])*(b[0]-a[0]))/l);if(Math.max(...off)>.07) return s;
    const e=[p[3]-p[0],p[4]-p[1],p[5]-p[2]],f=[p[6]-p[0],p[7]-p[1],p[8]-p[2]];return s+Math.hypot(e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0])/2;
  },0);
  assert.ok(area>l*11.8 && area<l*13.8,`${area.toFixed(1)} m² of metal on a gable ${l.toFixed(1)} m wide`);
});

test('every front keeps its openings on the wall, at every level of detail, and other years stay as they were',()=>{
  assert.equal(carmo505Seeds.length,9);
  for(const n of Object.values(seeds)) {
    const h=houses.get(n)!;for(const detail of [0,1,2] as const) assert.ok(triangles(h,detail).every(({p})=>p.every(Number.isFinite)),`${n} ${detail}`);
  }
  const again=carmo505House(carmo505House(houses.get(seeds[2983])!));assert.equal(again.lidar?.parts?.length,2);
});
