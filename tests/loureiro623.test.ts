import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import type { House } from '../lib/town/city.ts';
import { buildHouse, facadeMaterials } from '../lib/town/houses.ts';
import { loureiro623House, loureiro623Seeds } from '../lib/town/loureiro623.ts';
import { loureiroFronts623Seeds, loureiroOpenings623 } from '../lib/town/loureiroFronts623.ts';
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
  [618,296193885,[[691.5,-576.5,142.8],[715.5,-564.5,141.9],[707.5,-577.5,142.4],[700.5,-566.5,141.8]]],
  [1773,1290039693,[[687.5,-473.5,146.7],[705.5,-468.5,146.8],[697.5,-474.5,148.4],[690.5,-466.5,147.1]]],
  [2004,1191938113,[[696.5,-495.5,136.9],[706.5,-487.5,137.7],[702.5,-503.5,134.5],[698.5,-488.5,138.1]]],
  [2235,1755850409,[[692.5,-519.5,134.3],[702.5,-512.5,132.7],[694.5,-510.5,132.4],[700.5,-519.5,134.8]]],
  [3042,126822620,[[718.5,-502.5,142.1],[730.5,-499.5,141.9],[725.5,-504.5,143],[721.5,-496.5,142.5]]],
  [3043,393812621,[[721.5,-481.5,145.4],[733.5,-478.5,145.4],[728.5,-482.5,146.5],[723.5,-475.5,145.4]]],
  [3095,457443884,[[723.5,-470.5,147.1],[735.5,-466.5,147.1],[731.5,-473.5,147.8],[725.5,-463.5,147.1]]],
  [3121,738744048,[[719.5,-491.5,143.6],[731.5,-488.5,144.1],[726.5,-493.5,145.1],[722.5,-485.5,144.1]]],
  [3164,2140309697,[[685.5,-553.5,127.6],[694.5,-547.5,127.5],[687.5,-545.5,127.6],[692.5,-555.5,127.5]]],
  [3282,1289441353,[[708.5,-545.5,133.8],[721.5,-541.5,134],[716.5,-547.5,134.9],[712.5,-539.5,134.5]]],
  [3398,1069867774,[[712.5,-523.5,137.3],[724.5,-520.5,137.3],[722.5,-527.5,137.3],[715.5,-517.5,137.7]]],
  [3451,1925160688,[[710.5,-534.5,135.7],[722.5,-531.5,135.9],[717.5,-536.5,136.9],[713.5,-528.5,136.1]]],
  [4862,1603620251,[[701.5,-482.5,137.5],[706.5,-481.5,138.7]]],
  [5272,1194938138,[[697.5,-459.5,137.7],[699.5,-453.5,137.4],[700.5,-461.5,137.7],[700.5,-457.5,137.7]]],
  [5810,1743779304,[[685.5,-530.5,127.6],[690.5,-529.5,124.5]]],
  [6794,656452762,[[687.5,-524.5,125.5]]],
  [7357,741300723,[[715.5,-559.5,118.8]]],
  [7820,266233467,[[720.5,-457.5,137.5],[723.5,-458.5,137.5]]],
  [7866,1310225807,[[728.5,-513.5,129.9]]],
  [7930,1507179530,[[714.5,-555.5,121.3]]],
];
test('the roofs of Rua José Pinto Loureiro lie where the laser has them',()=>{
  for(const [n,seed,places] of laser) {
    const all=triangles(houses.get(seed)!,1);
    // Here the laser lies half a metre west and .7 m south of the map: every place is looked up that far back.
    for(const [x,z,y] of places) { const d=over(all,x+.5,z-.7)-y;assert.ok(Math.abs(d)<.45,`${n} at ${x}, ${z}: ${d.toFixed(2)} m off the laser`); }
  }
});

/** The walls that the pictures show; the others are a guess and follow their own, lower eaves. */
const seen:Record<number,readonly number[]>={1290039693:[0,8],1191938113:[0,2,8],1755850409:[0,1],1603620251:[0,3],457443884:[0,1],1069867774:[0,1],296193885:[0,2,4],656452762:[0,1,2],1743779304:[4]};
test('every window and door stands where it was measured',()=>{
  let count=0;
  assert.deepEqual([...loureiroFronts623Seeds].sort(),[...loureiro623Seeds].sort(),'every house has a roof and fronts');
  for(const seed of loureiroFronts623Seeds) {
    const before=houses.get(seed)!,h=loureiro623House(before),r=h.outline!,all=triangles(before);
    for(const [e,rows] of Object.entries(loureiroOpenings623(h)!)) {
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

test('a house of one date alone is changed',()=>{
  for(const seed of loureiro623Seeds) { const h=houses.get(seed)!;assert.notEqual(loureiro623House(h),h,`${seed} has its own roof`);const cut={...h,front:{} as House['front']};assert.equal(loureiro623House(cut),cut,`${seed} with a front of its own stays`); }
});

test('every house draws at every level of detail, also when its floor moves by 3 cm, and the survey is laid once only',()=>{
  for(const seed of loureiro623Seeds) {
    const h=houses.get(seed)!;for(const detail of [0,1,2] as const) assert.ok(triangles(h,detail).flat(2).every(Number.isFinite),`${seed} ${detail}`);
    for(const by of [0,.03,-.03]) { const at={...h,floor:h.floor+by};assert.ok(facadeMaterials(at,2026).wall,`${seed} ${by}`);assert.equal(triangles(at,1).length,triangles(h,1).length,`${seed} ${by}`); }
    const once=loureiro623House(h);assert.deepEqual(loureiro623House(once),once,`${seed}`);
  }
});
