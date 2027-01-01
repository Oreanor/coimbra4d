import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import type { House } from '../lib/town/city.ts';
import { buildHouse, facadeMaterials } from '../lib/town/houses.ts';
import { adolfo619House, adolfo619Seeds } from '../lib/town/adolfo619.ts';
import { adolfoFronts619Seeds, adolfoOpenings619 } from '../lib/town/adolfoFronts619.ts';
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
  [867,996494493,[[671.5,-506.5,142.4],[680.5,-518.5,142.1],[663.5,-514.5,141.9],[681.5,-509.5,142.4]]],
  [1225,172336416,[[638.5,-435.5,140.2],[629.5,-427.5,139.9],[634.5,-444.5,139.9],[637.5,-425.5,139.9]]],
  [3529,623367505,[[647.5,-455.5,140.9],[643.5,-462.5,140.3],[640.5,-454.5,139.8],[648.5,-461.5,139.6]]],
  [3828,984081339,[[632.5,-474.5,129.5],[630.5,-468.5,129.5],[636.5,-477.5,129.4],[633.5,-470.5,129.5]]],
  [3841,267827565,[[651.5,-469.5,135.5],[642.5,-473.5,135.2],[646.5,-471.5,136.9],[649.5,-472.5,136.5]]],
  [4440,2040372709,[[644.5,-446.5,133.3],[630.5,-450.5,131.9],[637.5,-448.5,133.2],[634.5,-450.5,131.8]]],
  [4443,1076520649,[[653.5,-475.5,132.9],[641.5,-480.5,131.8],[647.5,-478.5,133.9],[644.5,-479.5,132.7]]],
  [4543,2010560067,[[667.5,-482.5,135.7],[674.5,-483.5,137.4],[670.5,-483.5,137]]],
  [4581,1198692625,[[655.5,-480.5,132.8],[642.5,-483.5,131.9],[649.5,-483.5,134.1],[651.5,-480.5,134.1]]],
  [4686,1931668108,[[656.5,-446.5,138.2],[661.5,-442.5,139.7],[657.5,-443.5,139],[660.5,-445.5,139.3]]],
  [4710,1489426413,[[664.5,-460.5,137.8],[673.5,-461.5,133.6],[663.5,-462.5,138],[664.5,-462.5,138.1]]],
  [4925,1599201655,[[636.5,-413.5,131.1],[631.5,-410.5,130.5],[640.5,-409.5,130.6],[635.5,-410.5,130.6]]],
  [5159,2134548881,[[665.5,-448.5,138.1],[668.5,-444.5,137.7]]],
  [5409,1195605856,[[663.5,-468.5,136.2],[670.5,-470.5,137.2],[666.5,-470.5,137.3],[666.5,-467.5,137.7]]],
  // The last two places of 5420 and 4710 lie on the room in the front slope.
  [5420,444337361,[[667.5,-479.5,136.1],[671.5,-473.5,136.9],[669.5,-476.5,137.6],[667.5,-473.5,137.9],[668.5,-473.5,138.1]]],
  [5739,974760097,[[654.5,-498.5,131.2],[656.5,-502.5,131.3],[651.5,-501.5,131.2]]],
  [5931,1129638605,[[607.5,-413.5,127.1],[609.5,-418.5,127.6]]],
  [6916,924422560,[[670.5,-439.5,135.7],[667.5,-440.5,135.8]]],
  [7578,1544795097,[[670.5,-452.5,134.5]]],
  [7636,1300014694,[[636.5,-461.5,130.8]]],
  [7689,393948468,[[635.5,-498.5,125.9]]],
];
test('the roofs of Rua Adolfo Coelho lie where the laser has them',()=>{
  for(const [n,seed,places] of laser) {
    const all=triangles(houses.get(seed)!,1);
    // Here the laser lies half a metre west and .7 m south of the map: every place is looked up that far back.
    for(const [x,z,y] of places) { const d=over(all,x+.5,z-.7)-y;assert.ok(Math.abs(d)<.45,`${n} at ${x}, ${z}: ${d.toFixed(2)} m off the laser`); }
  }
});

/** The walls that the pictures show; the others are a guess and follow their own, lower eaves. */
const seen:Record<number,readonly number[]>={996494493:[0,1,2,3,5,7,8,9,10,37,38,39,40,41],623367505:[0,3],570596340:[5],974760097:[1],2010560067:[0,6],444337361:[0,2],1195605856:[0,4],1489426413:[0,2]};
test('every window and door stands where it was measured',()=>{
  let count=0;
  assert.deepEqual([...adolfoFronts619Seeds].sort(),[...adolfo619Seeds].sort(),'every house has a roof and fronts');
  for(const seed of adolfoFronts619Seeds) {
    const before=houses.get(seed)!,h=adolfo619House(before),r=h.outline!,all=triangles(before);
    for(const [e,rows] of Object.entries(adolfoOpenings619(h)!)) {
      if(!(seen[seed] ?? [0]).includes(+e)) continue;
      const p=r[+e],q=r[(+e+1)%r.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/l,(q[1]-p[1])/l];
      // The face of the wall alone: what stands out of it or back from it does not count.
      const wall=all.map(t=>t.map(([x,y,z])=>[(x-p[0])*u[0]+(z-p[1])*u[1],y-h.floor,(z-p[1])*u[0]-(x-p[0])*u[1]]) as T).filter(t=>t.every(v=>Math.abs(v[2])<.008));
      for(const o of (rows as ({u:number;half:number;y0:number;y1:number;grille?:unknown;cellarLight?:{half:number;y0:number;y1:number}}|undefined)[][]).flat().flatMap(o=>o?.cellarLight ? [o,{u:o.u,...o.cellarLight}] : [o])) {
        // Behind bars the pane lies in the plane of the wall.
        if(!o || o.grille) continue;
        const open=(y:number)=>!wall.some(t=>at(t,0,1,2,o.u+o.half*.55,y)!==undefined),name=`${seed} wall ${e} at ${o.u}, ${o.y0}-${o.y1}`;count++;
        assert.ok(open((o.y0+o.y1)/2) && open(o.y1-.12),`${name}: the wall runs over it`);
      }
    }
  }
  assert.ok(count>130,`${count} openings`);
});

test('the doors of 5819 and 3841 have no steps before them, 5819 has its window and two slits',()=>{
  for(const [seed,e,a,b,sill] of [[570596340,5,.7,2.3,.8],[267827565,0,2.7,4.2,-.35]] as const) {
    const before=houses.get(seed)!,h=adolfo619House(before),r=h.outline!,p=r[e],q=r[(e+1)%r.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/l,(q[1]-p[1])/l],turn=Math.sign(r.reduce((s,c,i)=>{ const d=r[(i+1)%r.length];return s+c[0]*d[1]-d[0]*c[1]; },0));
    const out=triangles(before).flat().map(([x,y,z])=>[(x-p[0])*u[0]+(z-p[1])*u[1],y-before.floor,-turn*((z-p[1])*u[0]-(x-p[0])*u[1])]).filter(([s,y,d])=>s>a && s<b && y>sill && y<1.2 && d>.1);
    assert.equal(out.length,0,`${seed}: something stands before the door`);
  }
  const wall=adolfoOpenings619(adolfo619House(houses.get(570596340)!))![5].flat();
  assert.equal(wall.length,3);assert.ok(wall.some(o=>o!.cellarLight),'a slit under the window');
});

test('a house of one date alone is changed',()=>{
  for(const seed of adolfo619Seeds) { const h=houses.get(seed)!;assert.notEqual(adolfo619House(h),h,`${seed} has its own roof`);const cut={...h,front:{} as House['front']};assert.equal(adolfo619House(cut),cut,`${seed} with a front of its own stays`); }
});

test('every house draws at every level of detail, also when its floor moves by 3 cm, and the survey is laid once only',()=>{
  for(const seed of adolfo619Seeds) {
    const h=houses.get(seed)!;for(const detail of [0,1,2] as const) assert.ok(triangles(h,detail).flat(2).every(Number.isFinite),`${seed} ${detail}`);
    for(const by of [0,.03,-.03]) { const at={...h,floor:h.floor+by};assert.ok(facadeMaterials(at,2026).wall,`${seed} ${by}`);assert.equal(triangles(at,1).length,triangles(h,1).length,`${seed} ${by}`); }
    const once=adolfo619House(h);assert.deepEqual(adolfo619House(once),once,`${seed}`);
  }
});
