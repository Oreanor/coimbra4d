import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import type { House } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { antero555House, antero555Seeds } from '../lib/town/antero555.ts';
import { plan } from '../lib/town/surveyKit.ts';
import type { Detail } from '../src/world3d/landmarks/parts.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const seeds={2793:2031381051,2098:1444864299,2898:1194484456,2751:1307487256,786:1418930131,2957:370087549,2651:907587166,2885:213268029,3048:133942250,3477:1865531600,4242:973970057,1543:647640788,3076:1448068671,2805:892878234,5375:419371744,4733:200463575,5100:1547416371,4032:1579547021,5371:1022721761,5373:2142026126,5188:1097463106,4122:1195559925,5103:454712829,5678:2049702119,3286:1090083065,4343:596585701,4559:466310839,3789:121120105,3975:571723057,3850:1906733882,3507:1152482913,2959:2037066682} as const;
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
// Metres along the street wall and into the plot, and the median of 3 x 3 m of the laser of 2024 at the quarters of each house: read off by program, steep or broken spots left out by the spread of the laser alone.
const laser:[No,number,number,number][]=[
  [786,0.2,4.7,88.8],[786,0.2,9.4,90],[786,6.5,4.7,89.2],[2098,5.4,7,86.1],[2098,10.8,7,86.7],[2751,5.7,6.9,91.4],[2751,5.7,10.4,89.6],[2751,8.6,10.4,89.6],
  [2793,3,12.7,90.7],[2793,5.9,8.5,91.6],[2805,5.6,4.4,93.4],[2805,8.4,8.8,92],[2885,2.8,7.9,90.8],[2885,5.7,3.9,90.7],[2885,5.7,7.9,90.9],[2885,8.5,3.9,89.6],
  [2885,8.5,7.9,90.8],[2957,5.7,3.7,89],[2957,5.7,7.4,89.3],[2957,8.8,7.4,89.2],[2957,8.8,11,88],[3477,3.1,3.3,84.2],[3477,6.3,3.3,84.2],[3477,6.3,6.7,85.2],
  [3477,6.3,10,84.1],[3477,9.4,6.7,84.9],[3850,2.6,6.4,92.7],[3850,5.1,3.2,93.7],[3975,5.2,2.7,86.5],[4122,4.2,1.5,77.2],[4122,4.2,3.1,77.2],[4242,7.3,5.6,84.2],
  [4242,7.3,8.4,83.7],[5678,2.2,2.3,82],[5678,2.2,4.5,82],[5678,2.2,6.8,82],
];
test('the roofs of Rua Antero de Quental lie where the laser has them',()=>{
  const out=laser.map(([n,s,into,y])=>({n,s,into,y,top:over(triangles(n),plan(houses.get(seeds[n])!.outline!).at(s,into))})).filter(o=>Math.abs(o.top-o.y)>.75);
  assert.deepEqual(out.map(o=>`${o.n} at ${o.s}, ${o.into}: ${o.top.toFixed(2)} m, laser ${o.y}`),[]);
});
test('no tiles lie on the row of garages',()=>{ assert.ok(!triangles(4122).some(({m})=>/^tile/.test(m))); });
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
  near(lights(2751,79,82.5),[2.25,5.2,8.45],'2751'); near(lights(2898,84.6,86.5),[2.72,5.53,8.43],'2898'); near(lights(4343,79.4,82.8),[1.42,3.77,6.1],'4343');
  near(lights(3789,78.1,81),[1.2,4.78,8.5],'3789'); near(lights(3975,78.6,82.2),[2.5,5.35,8.1],'3975'); near(lights(5371,79.5,80.6),[1.26,3.55,5.93],'5371'); near(lights(3076,76.5,78.25),[1.5,3.72,6.05,9.5,11.75,14.15],'3076');
  near(lights(2805,85.8,88.6),[2.76,5.5,8.2],'2805'); near(lights(3507,82,83.6),[1.7,4.35,6.05,9.25],'3507'); near(lights(2959,85.3,86.5),[2.65,4.42,7.3,9.1,11.4,13.8,16.45],'2959'); near(lights(3850,84.1,86.7),[1.45,5.15,8.5],'3850');
  near(lights(1543,77.2,79.8),[1.85,5.1,8.27,11.35,14.55],'1543');
});
test('four houses stand on the pavement of the pictures, not on the high land drawn there',()=>{
  for(const [n,y] of [[3789,74.3],[4559,74],[4343,73.9],[3975,73.45]] as const) assert.equal(antero555House(houses.get(seeds[n])!).floor,y,String(n));
});
test('the houses build at every distance and only in 2026',()=>{
  for(const n of Object.keys(seeds).map(Number) as No[]) for(const d of [0,1,2] as const) assert.ok(triangles(n,d).every(({p})=>p.every(Number.isFinite)) && triangles(n,d).length>0);
  for(const seed of antero555Seeds) { const h=houses.get(seed)!, once=antero555House(h); assert.deepEqual(antero555House(once),once); }
});
