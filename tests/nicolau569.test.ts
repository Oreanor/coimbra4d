import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import type { House } from '../lib/town/city.ts';
import { buildHouse, facadeMaterials } from '../lib/town/houses.ts';
import { nicolau569House, nicolau569Seeds } from '../lib/town/nicolau569.ts';
import { nicolauFronts569Seeds, nicolauOpenings569 } from '../lib/town/nicolauFronts569.ts';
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
  [534,1181230631,[[195.5,-584.5,111.7],[214.5,-592.5,110.8],[179.5,-594.5,111.4],[207.5,-583.5,111.6]]],
  [544,713158503,[[143.5,-584.5,111],[124.5,-589.5,111.1],[160.5,-591.5,110.5],[135.5,-591.5,111.3]]],
  [549,386257218,[[91.5,-579.5,110.5],[72.5,-583.5,110.1],[107.5,-589.5,109.7],[102.5,-580.5,110.3]]],
  [960,1333928201,[[5.5,-569.5,95.4],[-16.5,-561.5,95.9],[22.5,-579.5,95.1],[-6.5,-568.5,96]]],
  [972,254917830,[[-2.5,-522.5,108.8],[-18.5,-525.5,107.8],[-8.5,-536.5,108.5],[-9.5,-527.5,110.5]]],
  [1045,2048630514,[[74.5,-545.5,109.8],[73.5,-532.5,109.3],[85.5,-539.5,109.7],[67.5,-539.5,110.6]]],
  [1099,1318556681,[[24.5,-549.5,109.1],[8.5,-550.5,108.7],[23.5,-562.5,108.8],[15.5,-542.5,109.1]]],
  [1169,1282924939,[[48.5,-535.5,110.7],[60.5,-530.5,111],[44.5,-523.5,111.5],[56.5,-538.5,111.1]]],
  [1239,767279103,[[26.5,-512.5,110.2],[37.5,-493.5,109.9],[37.5,-506.5,109.2],[30.5,-501.5,110.4]]],
  [1292,1313666771,[[255.5,-566.5,111.8],[266.5,-573.5,111.6],[251.5,-578.5,111.8],[263.5,-564.5,112.3]]],
  [1388,1019539964,[[237.5,-573.5,111.9],[248.5,-580.5,111.2],[234.5,-585.5,111.3],[245.5,-571.5,112.2]]],
  [1549,1575774675,[[239.5,-594.5,96],[254.5,-593.5,96.7],[226.5,-599.5,96.2],[234.5,-600.5,96.8]]],
  [1724,1938617737,[[-11.5,-506.5,105.9],[-20.5,-514.5,105.8],[-22.5,-503.5,106.4],[-15.5,-501.5,106.1]]],
  [2060,1389174517,[[42.5,-575.5,109.4],[39.5,-563.5,109.5],[50.5,-568.5,109.8],[36.5,-570.5,109.8]]],
  [2156,1744300610,[[60.5,-572.5,109.8],[51.5,-578.5,109.2],[63.5,-581.5,109.2],[53.5,-570.5,110.1]]],
  [3450,1807563007,[[59.5,-518.5,101.1],[49.5,-512.5,101.7],[66.5,-519.5,101.2],[55.5,-513.5,102.1]]],
  [3739,1924158944,[[7.5,-535.5,99.2],[1.5,-544.5,97.9],[1.5,-537.5,98.6],[5.5,-539.5,98.7]]],
  [3926,951490756,[[-28.5,-544.5,103.3],[-34.5,-538.5,103.7],[-34.5,-544.5,104.3],[-29.5,-538.5,103.3]]],
  [4213,1138223737,[[24.5,-519.5,99.7],[30.5,-521.5,99.7],[21.5,-516.5,99.7],[27.5,-522.5,99.7]]],
  [4492,1586802887,[[-11.5,-551.5,102.4],[-14.5,-556.5,100.3],[-6.5,-554.5,102.6],[-10.5,-555.5,102.5]]],
  [5073,1294733719,[[26.5,-566.5,97.4],[32.5,-559.5,97.6],[30.5,-564.5,97.8]]],
  [5644,1173740035,[[-25.5,-556.5,97.8],[-21.5,-555.5,97.6],[-26.5,-553.5,97.7],[-22.5,-558.5,98.2]]],
  [5879,1662418973,[[140.5,-543.5,107.7],[136.5,-541.5,107.3],[141.5,-546.5,107.5]]],
  [6531,126532076,[[-15.5,-544.5,98.5],[-18.5,-547.5,98.6],[-18.5,-543.5,98.6],[-15.5,-547.5,98.5]]],
  [6802,225976714,[[-5.5,-544.5,98.5],[-2.5,-545.5,98.6]]],
  [7278,1892398386,[[37.5,-554.5,99.9],[34.5,-556.5,99.9]]],
  [7416,1773207766,[[118.5,-584.5,97.7],[119.5,-581.5,97.7]]],
  [7587,1092425171,[[153.5,-551.5,108.3]]],
  [7733,1761403562,[[136.5,-534.5,109.1]]],
];
test('the roofs of the third part of Rua Nicolau Chanterenne lie where the laser has them',()=>{
  for(const [n,seed,places] of laser) {
    const all=triangles(houses.get(seed)!,1);
    // The laser of roofs is a grid of a metre, and lies up to half a metre beside the map.
    const room=.65;
    for(const [x,z,y] of places) { const d=over(all,x,z)-y;assert.ok(Math.abs(d)<room,`${n} at ${x}, ${z}: ${d.toFixed(2)} m off the laser`); }
  }
});

/** The walls that the pictures show; the others are a guess and follow their own, lower eaves. */
const seen:Record<number,readonly number[]>={1389174517:[2],254917830:[0,2,4],1938617737:[0,6],767279103:[0,1,3],2048630514:[0,1],1282924939:[0,1],1318556681:[0,1]};
test('every window and door stands where it was measured',()=>{
  let count=0;
  assert.deepEqual([...nicolauFronts569Seeds].sort(),[...nicolau569Seeds].sort(),'every house has a roof and fronts');
  for(const seed of nicolauFronts569Seeds) {
    const before=houses.get(seed)!,h=nicolau569House(before),r=h.outline!,all=triangles(before);
    for(const [e,rows] of Object.entries(nicolauOpenings569(h)!)) {
      if(!(seen[seed] ?? [0]).includes(+e)) continue;
      const p=r[+e],q=r[(+e+1)%r.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/l,(q[1]-p[1])/l];
      // The face of the wall alone: what stands out of it or back from it does not count.
      const wall=all.map(t=>t.map(([x,y,z])=>[(x-p[0])*u[0]+(z-p[1])*u[1],y-h.floor,(z-p[1])*u[0]-(x-p[0])*u[1]]) as T).filter(t=>t.every(v=>Math.abs(v[2])<.008));
      for(const o of (rows as ({u:number;half:number;y0:number;y1:number;grille?:unknown}|undefined)[][]).flat()) {
        // Behind bars the pane lies in the plane of the wall.
        if(!o || o.grille) continue;
        const open=(y:number)=>!wall.some(t=>at(t,0,1,2,o.u+o.half*.55,y)!==undefined),name=`${seed} wall ${e} at ${o.u}, ${o.y0}-${o.y1}`;count++;
        assert.ok(open((o.y0+o.y1)/2) && open(o.y1-.12),`${name}: the wall runs over it`);
      }
    }
  }
  assert.ok(count>300,`${count} openings`);
});

test('the long blocks are reached over their bridges',()=>{
  // Street end and house end of the six bridges, from the pictures: places on the deck and its height over the floor of the map.
  for(const [seed,half,out,rel] of [[1181230631,0,6,4.27],[1181230631,1,6,4.4],[713158503,0,6,4.06],[713158503,1,6,4.13],[386257218,0,6,3.96],[386257218,1,6,4.1]] as const) {
    const before=houses.get(seed)!,h=nicolau569House(before),[p,q]=h.outline!,l=Math.hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/l,(q[1]-p[1])/l],all=triangles(before,1);
    const c=l*(half ? .75 : .25)+(half ? -.13 : .13)+.5,x=p[0]+u[0]*c-u[1]*out,z=p[1]+u[1]*c+u[0]*out,d=over(all,x,z)-before.floor-rel;
    assert.ok(Math.abs(d)<.15,`${seed}, bridge ${half}: the deck is ${d.toFixed(2)} m off`);
  }
});

test('a house of one date alone is changed',()=>{
  for(const seed of nicolau569Seeds) { const h=houses.get(seed)!;assert.notEqual(nicolau569House(h),h,`${seed} has its own roof`);const cut={...h,front:{} as House['front']};assert.equal(nicolau569House(cut),cut,`${seed} with a front of its own stays`); }
});

test('every house draws at every level of detail, also when its floor moves by 3 cm, and the survey is laid once only',()=>{
  for(const seed of nicolau569Seeds) {
    const h=houses.get(seed)!;for(const detail of [0,1,2] as const) assert.ok(triangles(h,detail).flat(2).every(Number.isFinite),`${seed} ${detail}`);
    for(const by of [0,.03,-.03]) { const at={...h,floor:h.floor+by};assert.ok(facadeMaterials(at,2026).wall,`${seed} ${by}`);assert.equal(triangles(at,1).length,triangles(h,1).length,`${seed} ${by}`); }
    const once=nicolau569House(h);assert.deepEqual(nicolau569House(once),once,`${seed}`);
  }
});
