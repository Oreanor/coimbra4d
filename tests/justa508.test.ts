import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import type { House } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { justa508House, justa508Seeds } from '../lib/town/justa508.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const seeds={4793:391082278,5787:1375398792,5712:963484082,1911:824747438,4584:570268031,8000:287178442,8103:1077652155,5522:1938512182,5486:534380813,6118:191499371,5670:1523940335} as const;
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
  [1911,-584.5,-701.5,44.4],[1911,-582.5,-699.5,44.4],[1911,-581.5,-696.5,44.9],[1911,-580.5,-695.5,45.1],[4584,-581.5,-714.5,53.1],[4584,-578.5,-717.5,52.9],
  [4584,-576.5,-720.5,51.4],[4584,-574.5,-722.5,50.7],[4793,-638.5,-713.5,39.6],[4793,-639.5,-711.5,39.8],[4793,-641.5,-709.5,38.5],[4793,-642.5,-707.5,39.0],
  [5486,-590.5,-676.5,39.5],[5486,-589.5,-677.5,40.0],[5486,-587.5,-679.5,39.7],[5486,-586.5,-680.5,39.3],[5522,-586.5,-671.5,41.0],[5522,-584.5,-673.5,41.9],
  [5522,-582.5,-674.5,41.3],[5522,-581.5,-676.5,39.0],[5670,-598.5,-684.5,40.1],[5670,-597.5,-685.5,40.7],[5670,-596.5,-686.5,40.5],[5670,-595.5,-688.5,39.5],
  [5712,-626.5,-712.5,39.8],[5712,-627.5,-710.5,40.5],[5712,-628.5,-708.5,41.3],[5712,-629.5,-706.5,40.3],[5787,-631.5,-714.5,40.4],[5787,-632.5,-712.5,41.2],
  [5787,-634.5,-710.5,41.1],[5787,-634.5,-708.5,40.5],[6118,-594.5,-680.5,42.5],[6118,-592.5,-682.5,43.8],[6118,-591.5,-684.5,43.4],[6118,-589.5,-685.5,42.7],
  [8103,-554.5,-682.5,42.0],
];test('the roofs round the forecourt of Santa Justa lie where the laser has them',()=>{
  const built=new Map<number,ReturnType<typeof triangles>>();
  for(const [n,x,z,y] of laser) {
    const h=houses.get(seeds[n])!;if(!built.has(h.seed)) built.set(h.seed,triangles(h,1));
    const top=over(built.get(h.seed)!,x,z);assert.ok(Math.abs(top.y-y)<.45,`${n} at ${x}, ${z}: ${top.y.toFixed(2)} m, laser ${y}`);
  }
});

test('nº 46-52 stand on the street and keep the hill behind them where it was',()=>{
  for(const [n,floor] of [[4793,27.7],[5787,28.7],[5712,29.35]] as const) {
    const before=houses.get(seeds[n])!;if(before.lidar) continue;
    const h=justa508House(before);assert.equal(h.floor,floor);
    const ground=(p:House)=>p.land!.flat().map(v=>v+p.floor);
    ground(h).forEach((v,i)=>assert.ok(Math.abs(v-ground(before)[i])<.011,`${n} corner ${i}`));
  }
});

test('every front of the row draws at every level of detail, and the survey is laid once only',()=>{
  assert.equal(justa508Seeds.length,9);
  for(const n of Object.values(seeds)) {
    const h=houses.get(n)!;for(const detail of [0,1,2] as const) assert.ok(triangles(h,detail).every(({p})=>p.every(Number.isFinite)),`${n} ${detail}`);
    const once=justa508House(h);assert.deepEqual(justa508House(once),once);
  }
  // The attic of nº 28-30 is a wall behind the cornice, the rail of nº 48-50 stands on it.
  assert.equal(justa508House(houses.get(seeds[5522])!).lidar?.parts?.length,3);
  assert.ok(triangles(houses.get(seeds[5787])!).some(({m,p})=>m==='iron' && p[1]>38.3 && p[1]<39.4));
});
