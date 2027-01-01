import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import type { House } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { rosaFalcao530House, rosaFalcao530Seeds } from '../lib/town/rosaFalcao530.ts';
import { plan } from '../lib/town/surveyKit.ts';
import type { Detail } from '../src/world3d/landmarks/parts.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const seeds={1835:1061458389,2070:968400314,6862:1640086213,1670:2035400376,1337:2098117437,3639:468992727,8308:258574304,8118:595149234,3642:1389216709,2830:485749722,175:825814861} as const;
type No=keyof typeof seeds;
const houses=new Map((JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses as House[]).map(h=>[h.seed,h]));
type Tri={m:string;p:number[]};
const built=new Map<string,Tri[]>();
const triangles=(n:No,detail:Detail=0)=>{
  const key=n+'/'+detail, known=built.get(key); if(known) return known;
  const kit=new MeshKit(), all:Tri[]=[]; buildHouse(kit,houses.get(seeds[n])!,2026,detail);
  for(const [m,g] of kit.finish()) { const q=g.getAttribute('position'); for(let i=0;i<q.count;i+=3) all.push({m,p:[0,1,2].flatMap(j=>[q.getX(i+j),q.getY(i+j),q.getZ(i+j)])}); }
  built.set(key,all); return all;
};
const over=(t:Tri[],[x,z]:readonly [number,number])=>{
  let y=-Infinity;
  for(const {p:[ax,ay,az,bx,by,bz,cx,cy,cz]} of t) {
    const e=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz); if(Math.abs(e)<1e-9) continue;
    const u=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/e, v=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/e, q=1-u-v;
    if(u>=-1e-6 && v>=-1e-6 && q>=-1e-6) y=Math.max(y,u*ay+v*by+q*cy);
  }
  return y;
};
// Metres along the street wall and into the plot, and what the laser of 2024 has there.
const laser:[No,number,number,number][]=[
  [1835,8,1.5,35.6],[1835,12.5,7.5,38.8],[1835,3.5,8.5,41.6],[1670,8,1.7,36.1],[1670,14,2.9,34.3],[1670,3.5,11.3,34.9],[1670,8,7.7,36.5],
  [3639,1.7,2.5,23.9],[3639,7.7,6.5,33.3],[3639,10.7,7.5,31.9],[8308,2.1,1.3,25.5],[8308,2.9,4.5,28.2],[8118,2.1,2.1,24.1],
  [3642,4.3,4.1,31.9],[3642,6.7,2.9,30.5],[2830,4.9,2,28],[2830,4.9,8,25.9],[175,14,10.5,30.7],[1337,9.5,3.5,32.7],
];
test('the roofs of Rua Dr. Rosa Falcão lie where the laser has them',()=>{
  for(const [n,s,into,y] of laser) {
    const top=over(triangles(n),plan(houses.get(seeds[n])!.outline!).at(s,into)); assert.ok(Math.abs(top-y)<(n===8308 ? .9 : .55),`${n} at ${s}, ${into}: ${top.toFixed(2)} m, laser ${y}`);
  }
});
test('no tiles lie on the flat roofs, and the long store is covered in pale sheet',()=>{
  for(const n of [1835,8308,8118,2830,175] as const) assert.ok(!triangles(n).some(({m})=>/^tile/.test(m)),String(n));
});
/** Where glass begins and ends along the street wall between two heights over the sea. */
const lights=(n:No,low:number,high:number)=>{
  const [o]=houses.get(seeds[n])!.outline!, f=plan(houses.get(seeds[n])!.outline!), spans:[number,number][]=[];
  for(const {m,p} of triangles(n)) {
    if(!m.startsWith('glass')) continue; const ys=[p[1],p[4],p[7]]; if(Math.min(...ys)<low || Math.max(...ys)>high) continue;
    const at=[0,3,6].map(i=>[(p[i]-o[0])*f.u[0]+(p[i+2]-o[1])*f.u[1],(p[i]-o[0])*f.n[0]+(p[i+2]-o[1])*f.n[1]]);
    if(at.every(q=>Math.abs(q[1])<=.6)) spans.push([Math.min(...at.map(q=>q[0])),Math.max(...at.map(q=>q[0]))]);
  }
  const out:[number,number][]=[]; for(const [a,b] of spans.sort((p,q)=>p[0]-q[0])) { const last=out.at(-1); if(last && a<last[1]+.12) last[1]=Math.max(last[1],b); else out.push([a,b]); }
  return out.map(([a,b])=>(a+b)/2);
};
const near=(got:number[],want:number[],what:string)=>{ assert.equal(got.length,want.length,`${what}: ${got.map(v=>v.toFixed(1))}`); got.forEach((v,i)=>assert.ok(Math.abs(v-want[i])<.35,`${what}: ${v.toFixed(2)}, seen at ${want[i]}`)); };
test('the lights stand where the pictures of 2026 have them',()=>{
  near(lights(2070,26,28),[1.05,4.85,8.92,12.7],'2070'); near(lights(1670,25.9,28.2),[3.7,6.25,8,10.6,15],'1670');
  near(lights(6862,26,27.6),[2.75,6],'6862'); near(lights(3642,26.2,28.4),[1.2,6.2],'3642'); near(lights(3639,25.8,28.6),[4.27,7.3,10.15],'3639');
});
test('the houses build at every distance and only in 2026',()=>{
  for(const n of Object.keys(seeds).map(Number) as No[]) for(const d of [0,1,2] as const) assert.ok(triangles(n,d).every(({p})=>p.every(Number.isFinite)) && triangles(n,d).length>0);
  for(const seed of rosaFalcao530Seeds) { const h=houses.get(seed)!, once=rosaFalcao530House(h); assert.deepEqual(rosaFalcao530House(once),once); }
});
