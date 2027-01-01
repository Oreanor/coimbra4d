import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import type { House } from '../lib/town/city.ts';
import { buildHouse, facadeMaterials } from '../lib/town/houses.ts';
import { castilho606House, castilho606Seeds } from '../lib/town/castilho606.ts';
import { castilhoFronts606Seeds, castilhoOpenings606 } from '../lib/town/castilhoFronts606.ts';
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
  [773,2053739965,[[517.5,-482.5,129.6],[507.5,-494.5,129.6],[528.5,-488.5,129.8],[506.5,-485.5,129.5]]],
  [912,1359023813,[[437.5,-505.5,129.7],[427.5,-517.5,128.2],[449.5,-509.5,128.3],[440.5,-515.5,128.4]]],
  [1333,800002080,[[449.5,-550.5,120.3],[459.5,-565.5,120.5],[448.5,-562.5,120.4],[456.5,-553.5,121]]],
  [1435,2120835548,[[444.5,-481.5,127.6],[433.5,-468.5,127.9],[445.5,-469.5,127.7],[437.5,-476.5,128.2]]],
  [1525,580099763,[[422.5,-488.5,127.5],[413.5,-477.5,127.9],[425.5,-476.5,127.8],[416.5,-484.5,128.1]]],
  [1725,2106530732,[[397.5,-486.5,126.9],[401.5,-475.5,126.9],[390.5,-477.5,127.5],[403.5,-482.5,126.9]]],
  [1974,28351789,[[504.5,-464.5,128.4],[502.5,-451.5,127.9],[497.5,-458.5,129],[508.5,-458.5,130.4]]],
  [2025,533853595,[[518.5,-460.5,128.4],[513.5,-448.5,127.9],[520.5,-452.5,128.9],[511.5,-457.5,130.4]]],
  [2031,724181927,[[461.5,-476.5,127.6],[465.5,-465.5,127.7],[455.5,-467.5,128.3],[467.5,-472.5,127.5]]],
  [2192,70589713,[[410.5,-523.5,128.2],[408.5,-514.5,128.4],[414.5,-518.5,130.1],[406.5,-518.5,128.2]]],
  [2233,1722649674,[[482.5,-471.5,127.7],[473.5,-462.5,128.7],[484.5,-461.5,128.1],[474.5,-469.5,128.3]]],
  [2366,1001274217,[[493.5,-490.5,128.1],[498.5,-501.5,127.2],[490.5,-497.5,127.7],[498.5,-494.5,127.5]]],
  [3134,1288778456,[[481.5,-447.5,119.8],[475.5,-456.5,119],[487.5,-448.5,119.9],[476.5,-450.5,119.8]]],
  [5358,1011616344,[[490.5,-445.5,120.1]]],
  [6807,953256628,[[369.5,-500.5,113],[370.5,-503.5,112.6]]],
  [7085,1567082626,[[468.5,-453.5,119.5],[469.5,-450.5,119.5]]],
  [7390,1644633850,[[556.5,-475.5,122.6]]],
  [7603,1665853509,[[423.5,-468.5,119.3]]],
  [8039,856779248,[[401.5,-466.5,119.2]]],
];
test('the roofs of Rua Diogo Castilho lie where the laser has them',()=>{
  for(const [n,seed,places] of laser) {
    const all=triangles(houses.get(seed)!,1);
    // Here the laser lies half a metre west and .7 m south of the map: every place is looked up that far back.
    for(const [x,z,y] of places) { const d=over(all,x+.5,z-.7)-y;assert.ok(Math.abs(d)<.45,`${n} at ${x}, ${z}: ${d.toFixed(2)} m off the laser`); }
  }
});

/** The walls that the pictures show; the others are a guess and follow their own, lower eaves. */
const seen:Record<number,readonly number[]>={1359023813:[0,1,2,4,6],70589713:[0,8,10,11],1001274217:[0,4],2106530732:[0,10],724181927:[0,6],1722649674:[0,1,5],800002080:[0,7]};
test('every window and door stands where it was measured',()=>{
  let count=0;
  assert.deepEqual([...castilhoFronts606Seeds].sort(),[...castilho606Seeds].sort(),'every house has a roof and fronts');
  for(const seed of castilhoFronts606Seeds) {
    const before=houses.get(seed)!,h=castilho606House(before),r=h.outline!,all=triangles(before);
    for(const [e,rows] of Object.entries(castilhoOpenings606(h)!)) {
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
  assert.ok(count>200,`${count} openings`);
});

test('a house of one date alone is changed',()=>{
  for(const seed of castilho606Seeds) { const h=houses.get(seed)!;assert.notEqual(castilho606House(h),h,`${seed} has its own roof`);const cut={...h,front:{} as House['front']};assert.equal(castilho606House(cut),cut,`${seed} with a front of its own stays`); }
});

test('every house draws at every level of detail, also when its floor moves by 3 cm, and the survey is laid once only',()=>{
  for(const seed of castilho606Seeds) {
    const h=houses.get(seed)!;for(const detail of [0,1,2] as const) assert.ok(triangles(h,detail).flat(2).every(Number.isFinite),`${seed} ${detail}`);
    for(const by of [0,.03,-.03]) { const at={...h,floor:h.floor+by};assert.ok(facadeMaterials(at,2026).wall,`${seed} ${by}`);assert.equal(triangles(at,1).length,triangles(h,1).length,`${seed} ${by}`); }
    const once=castilho606House(h);assert.deepEqual(castilho606House(once),once,`${seed}`);
  }
});
