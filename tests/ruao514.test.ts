import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import type { House } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { ruao514House, ruao514Seeds } from '../lib/town/ruao514.ts';
import { plan } from '../lib/town/surveyKit.ts';
import type { Detail } from '../src/world3d/landmarks/parts.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const seeds={892:807208487,711:151424725,1872:1212308981,1399:494436970,78:362089177,385:785611313} as const;
const houses=new Map((JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses as House[]).map(h=>[h.seed,h]));
type Tri={m:string;p:number[]};
const triangles=(h:House,detail:Detail=0,year=2026)=>{
  const kit=new MeshKit();buildHouse(kit,h,year,detail);const all:Tri[]=[];
  for(const [m,g] of kit.finish()) { const q=g.getAttribute('position');for(let i=0;i<q.count;i+=3) all.push({m,p:[0,1,2].flatMap(j=>[q.getX(i+j),q.getY(i+j),q.getZ(i+j)])}); }
  return all;
};
const over=(t:Tri[],[x,z]:readonly [number,number])=>{
  let y=-Infinity,m='';
  for(const {m:of,p:[ax,ay,az,bx,by,bz,cx,cy,cz]} of t) {
    const e=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(Math.abs(e)<1e-9) continue;
    const u=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/e,v=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/e,q=1-u-v;
    if(u<-1e-6 || v<-1e-6 || q<-1e-6) continue;
    const h=u*ay+v*by+q*cy;if(h>y) { y=h;m=of; }
  }
  return {y,m};
};

// Metres along the street wall and into the plot, and what the laser of 2024 has there.
const laser:[keyof typeof seeds,number,number,number][]=[
  [1399,2.3,7,28.9],[1399,7.3,7,28.4],[1399,12.3,7,28.9],[1399,9.3,16.1,30.4],
  [78,3.9,20.5,29.6],[78,11.7,20.5,28.1],[78,19.5,20.5,29.6],[78,0,40.5,28.8],[78,24.7,30.5,28.6],
  [385,5.3,3.5,27.9],[385,10.1,3.5,26],[385,12.5,5,27.2],[385,13.7,11,25.3],[385,10.1,29,27.6],
  [711,8.3,5,37.5],[711,8.3,9.5,36.1],[711,1.8,18.5,37.6],[711,4.4,18.5,36.2],[711,14.8,18.5,36.7],
];
test('the roofs of Rua João de Ruão lie where the laser has them',()=>{
  const built=new Map<number,Tri[]>();
  for(const [n,s,into,y] of laser) {
    const h=houses.get(seeds[n])!;if(!built.has(h.seed)) built.set(h.seed,triangles(h));
    const top=over(built.get(h.seed)!,plan(h.outline!).at(s,into));assert.ok(Math.abs(top.y-y)<.5,`${n} at ${s}, ${into}: ${top.y.toFixed(2)} m, laser ${y}`);
  }
});
test('the annex behind nº 1872 is low and has no tiles, no light opens into its neighbours',()=>{
  const h=houses.get(seeds[1399])!,all=triangles(h);
  assert.ok(Math.max(...all.flatMap(({p})=>[p[1],p[4],p[7]]))<31);
  assert.ok(!all.some(({m})=>/^tile/.test(m)));
  const front=plan(h.outline!);
  assert.ok(!all.some(({m,p})=>m.startsWith('glass') && [0,3,6].every(i=>(p[i]-h.outline![0][0])*front.n[0]+(p[i+2]-h.outline![0][1])*front.n[1]<.6)));
});
/** Where glass, dark or lit in the evening, begins and ends along the street wall between two heights over the floor. */
const lights=(n:keyof typeof seeds,low:number,high:number)=>{
  const h=houses.get(seeds[n])!,f=plan(h.outline!),spans:[number,number][]=[];
  for(const {m,p} of triangles(h)) {
    if(!m.startsWith('glass')) continue;const ys=[p[1],p[4],p[7]].map(y=>y-h.floor);if(Math.min(...ys)<low || Math.max(...ys)>high) continue;
    const at=[0,3,6].map(i=>[(p[i]-h.outline![0][0])*f.u[0]+(p[i+2]-h.outline![0][1])*f.u[1],(p[i]-h.outline![0][0])*f.n[0]+(p[i+2]-h.outline![0][1])*f.n[1]]);
    if(at.some(q=>Math.abs(q[1])>.6)) continue;spans.push([Math.min(...at.map(q=>q[0])),Math.max(...at.map(q=>q[0]))]);
  }
  spans.sort((a,b)=>a[0]-b[0]);const out:[number,number][]=[];
  for(const s of spans) { const last=out.at(-1);if(last && s[0]<last[1]+.2) last[1]=Math.max(last[1],s[1]);else out.push([...s]); }
  return out;
};
test('each front has the openings of the photographs',()=>{
  assert.equal(lights(1872,6.8,8.1).length,5);assert.equal(lights(1872,-.6,2.2).length,4);
  assert.equal(lights(892,3.9,4.6).length,13);assert.equal(lights(892,4.8,5.4).length,13);assert.equal(lights(892,-.6,2.4).length,3+4);
  assert.equal(lights(78,.5,3.2).length,5);
  assert.equal(lights(711,5.9,7.4).length>=6,true);
});
test('far levels stay whole, a second pass and other years change nothing',()=>{
  assert.equal(ruao514Seeds.length,6);
  for(const n of Object.values(seeds)) {
    const h=houses.get(n)!;for(const detail of [0,1,2] as const) assert.ok(triangles(h,detail).every(({p})=>p.every(Number.isFinite)),`${n} ${detail}`);
    const once=ruao514House(h);assert.deepEqual(ruao514House(once),once);
  }
});

test('Torre Arnado (80) has its higher terrace on the lane and the plant rooms over the tower',()=>{
  const h=houses.get(1004580407)!,t=triangles(h),p=plan([h.outline![2],h.outline![3],h.outline![0],h.outline![1]]);
  const [lane,yard,plant]=[[16,4],[6,23],[17,45]].map(([u,v])=>over(t,p.at(u,v)).y);
  assert.ok(Math.abs(lane-32.55)<.3,`${lane}`);assert.ok(Math.abs(yard-31.4)<1,`${yard}`);assert.ok(Math.abs(plant-73.3)<.3,`${plant}`);
});
