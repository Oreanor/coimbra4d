import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { House, Town } from '../lib/town/city.ts';
import { Ray, Vector3 } from 'three';
import { toLngLat } from '../lib/town/coordinates.ts';
import { Solids, clearanceOf } from '../lib/town/solids.ts';
import { gallery575, lagar575Plan, north575, shops575, south575 } from '../lib/town/lagar575Plan.ts';
import { lagar575House } from '../lib/town/lagar575.ts';
import { buildHouse, doorways, openings, surveyedPlot } from '../lib/town/houses.ts';
import { plan } from '../lib/town/surveyKit.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { drawnGround, groundOf } from '../scripts/town/ground.mjs';

const ground=drawnGround(await groundOf('public/today/dem/14',2600));
const houses:House[]=JSON.parse(gunzipSync(readFileSync(process.env.TOWN ?? 'public/today/town.json.gz')).toString()).houses;
const bySeed=(seed:number)=>houses.find(h=>h.seed===seed)!;
const bays:Record<number,Record<number,string>>={
  527280793:{0:'',2:'',6:'w'},108158724:{0:'',2:'',5:'w'},1183152047:{0:'',2:'wd'},
  973968436:{1:'w',3:'dw',6:'www',12:'ww'},938606820:{0:'wwwddwwww',3:'wwww'},
  569590385:{0:'wwwwwwww',1:'',4:''},
  [north575]:{0:'',2:'d',3:'ww'},[shops575]:{0:'wddw',2:'w'},
  [south575]:{0:'',1:'ww',2:'d'},307047358:{0:'www',3:'ww'},
  2135368848:{0:'',1:'',2:'d',3:'wwdww'},582394300:{0:'dwdw',2:''},
  298825750:{0:'',1:'',2:'',3:''},1915341748:{0:'',1:'',2:'',3:''},
};
const plots=Object.keys(bays).map(Number).map(bySeed);

test('Rua do Lagar applies the survey only to the measured 2026 walls',()=>{
  for(const h of plots) {
    const r=h.outline!, turned={...h,outline:r.slice(1).concat([r[0]])};
    assert.equal(lagar575House(turned),turned);
    const s=surveyedPlot(h,2026);
    assert.ok(s.lidar?.compound);
    assert.deepEqual(s.outline,h.outline);
    assert.equal(s.foot,h.foot);
    assert.deepEqual(s.lidar,lagar575House(h).lidar);
    assert.notDeepEqual(surveyedPlot(h,1960).lidar,s.lidar);
    const levels=(v:House)=>v.land!.flat().map(x=>Math.round((v.floor+x)*100));
    assert.deepEqual(levels(s),levels(h));
  }
});

test('Rua do Lagar retains the bays in order and the full width of every threshold',()=>{
  for(const h of plots) {
    const s=surveyedPlot(h,2026), walls=openings(new MeshKit(),h,2026,ground);
    for(const [k,expected] of Object.entries(bays[h.seed])) {
      const row=walls.find(w=>w.k===+k)?.floors[0]??[];
      assert.equal(row.map(o=>o.pane==='door'?'d':'w').join(''),expected,h.seed+' edge '+k);
      const side=plan(s.outline!,+k);
      for(const o of row.filter(o=>o.pane==='door')) for(let i=0;i<=12;i++) for(const depth of [0,-.5]) {
        const u=side.l/2+o.u+o.half*(i/6-1);
        assert.ok(s.floor+o.y0>=ground(...side.at(u,depth)),h.seed+' edge '+k);
      }
    }
  }
});

test('The valley at the square and the small barred light match the survey',()=>{
  const roof=lagar575House(bySeed(527280793)),r=roof.outline!,p=plan(r);
  const {slopes,groups,caps}=roof.lidar!.compound!;
  const at=(u:number,v:number)=>{
    const [x,z]=p.at(u,v);
    const heights=slopes.map(([a,b,c])=>a*(x-r[0][0])+b*(z-r[0][1])+c);
    return Math.max(...groups.map(g=>Math.min(...g.map(i=>heights[i]))));
  };
  // Class 6 returns on both sides of the valley, clear of the chimney.
  for(const [u,v,y] of [[10.96,-1,103.48],[12.5,.32,103.16],[10.65,.15,103.17],[14.22,-.87,103.49]]) {
    assert.ok(Math.abs(at(u,v)-y)<.12,[u,v,at(u,v)].join(' '));
  }
  assert.equal(caps?.filter(c=>c.chimney).length,1);
  const side=openings(new MeshKit(),bySeed(1183152047),2026,ground).find(w=>w.k===2)!;
  const [light,door]=side.floors[0];
  assert.ok(Math.abs(door.u-light.u-.87)<.05 && Math.abs(door.y1-light.y1)<.01);
  assert.ok(light.half<.28 && light.y1-light.y0<.4);
});

test('The two galleries meet the slope and the wire fence has no public doorway',()=>{
  for(const [seed,k] of [[973968436,12],[938606820,0]]) {
    const h=bySeed(seed),wall=plan(h.outline!,k),west=k===12;
    const {floors,piers,top}=gallery575(west);
    const local={houses:[h],year:2026,walls:[],monuments:[]} as unknown as Town;
    const nav=new Solids(local);
    assert.equal(lagar575Plan(h,1960),undefined);
    const changed={...h,outline:h.outline!.map(([x,z],i)=>[x+(i===2?.05:0),z] as [number,number])};
    assert.equal(lagar575Plan(changed,2026),undefined);
    assert.equal(lagar575House(changed),changed);
    for(const {ring} of lagar575Plan(h,2026)!.walls) {
      const at=toLngLat((ring[0][0]+ring[2][0])/2,(ring[0][1]+ring[2][1])/2);
      assert.equal(nav.blocked(at,top+1.6,()=>null),true);
    }
    const kit=new MeshKit();buildHouse(kit,h,2026,0,ground);
    const mesh=kit.finish(),ray=new Ray(),point=new Vector3();
    const hit=(material:string,u:number,d:number,from:number,to:number)=>{
      const [x,z]=wall.at(u,-d),vertices=mesh.get(material)!.getAttribute('position');
      const vec=(i:number)=>new Vector3().fromBufferAttribute(vertices,i);
      ray.origin.set(x,from,z);ray.direction.set(0,Math.sign(to-from),0);
      for(let j=0;j<vertices.count;j+=3)
        if(ray.intersectTriangle(vec(j),vec(j+1),vec(j+2),true,point) && point.y>=Math.min(from,to)-.001 && point.y<=Math.max(from,to)+.001)return true;
      return false;
    };
    for(const [i,[a,b,c,e,y]] of floors.entries())for(const t of [.09,.5,.91]) {
      const u=a+t*(b-a),d=(c+e)/2,[x,z]=wall.at(u,-d),land=ground(x,z);
      assert.ok(hit(i?'stone':'limeAsh',u,d,y+.003,y),[seed,i,u,d].join(' '));
      assert.ok(Math.abs(nav.raisedFloor(x,z,land)!-Math.max(y,land))<.001);
    }
    // Shoot upwards from inside each pier. An upper face of the pier
    // itself cannot substitute for the underside of the beam it supports.
    for(const [a,b,c,e,y] of piers)
      assert.ok(hit('white',(a+b)/2,(c+e)/2,y-.30,y),[seed,a,b].join(' '));
    const routes=west ? [
      [[1.71,2.7],[1.71,.76],[4.7,.76],[4.7,.22]],
      [[1.71,2.7],[1.71,.76],[13.45,.76],[13.45,.22]]
    ] : [
      [[14.15,1.94],[14.15,.22]],
      [[14.15,1.94],[14.15,1.18],[11.86,1.18],[11.86,.22]]
    ];
    for(const route of routes) {
      let prev:number|undefined;
      for(let j=1;j<route.length;j++) {
        const [u,d]=route[j-1],[a,b]=route[j],n=Math.ceil(Math.hypot(u-a,d-b)/.03);
        for(let i=0;i<=n;i++) {
          const [x,z]=wall.at(u+(a-u)*i/n,-d+(d-b)*i/n),land=ground(x,z),y=nav.raisedFloor(x,z,land)!;
          assert.ok(prev===undefined||Math.abs(y-prev)<.18,[seed,x,z,y,prev].join(' '));
          assert.ok(!nav.blocked(toLngLat(x,z),y+1.6,()=>land),[seed,x,z,y].join(' '));
          prev=y;
        }
      }
      assert.equal(prev,top);
      const u=route.at(-1)![0];
      for(const depth of [.15,0,-.1])assert.ok(nav.blocked(toLngLat(...wall.at(u,-depth)),top+1.6,()=>null));
    }
    const access=doorways(new MeshKit(),h,2026,ground);
    assert.equal(access.length,k===0?2:1);
    assert.ok(access.every(o=>o.pane==='door'));
    const open=openings(new MeshKit(),h,2026,ground).find(s=>s.k===k)!;
    const doors=open.floors[k===0?0:1].filter(o=>o.pane==='door');
    assert.equal(doors.length,2);
    if(!west)assert.ok(access.every(o=>Math.abs(o.y-top)<.001));
  }
  const shell=bySeed(569590385);
  assert.equal(doorways(new MeshKit(),shell,2026,ground).length,0);
  const wall=openings(new MeshKit(),shell,2026,ground).find(s=>s.k===0)!;
  assert.equal(wall.floors[1].length,4);
  assert.ok(wall.floors[0].every(o=>o.pane==='dark' && o.own));
});

test('Both courtyard approaches and the garage aprons agree with the drawn stone',()=>{
  const lots=[north575,shops575,south575,2135368848,582394300].map(bySeed);
  const local={houses:lots,monuments:[],walls:[],year:2026} as unknown as Town;
  const nav=new Solids(local),old=new Solids({...local,year:1960}),empty=new Solids({...local,houses:[]});
  const point=new Vector3(),ray=new Ray(new Vector3(),new Vector3(0,-1,0));
  for(const h of lots) {
    const kit=new MeshKit();buildHouse(kit,h,2026,0,ground);
    const vertices=kit.finish().get('stone')!.getAttribute('position');
    const vec=(i:number)=>new Vector3(vertices.getX(i),vertices.getY(i),vertices.getZ(i));
    const geometry=lagar575Plan(h,2026)!;
    for(const {ring,height,slope} of geometry.floors)for(const t of [.09,.5,.91]){
      const [a,b,c,d]=ring;
      const [x,z]=[0,1].map(i=>((a[i]+d[i])*(1-t)+(b[i]+c[i])*t)/2);
      const expected=slope?.(x,z)??height,terrain=ground(x,z);
      ray.origin.set(x,expected+.04,z);
      let hit=false;
      for(let j=0;j<vertices.count;j+=3)
        if(ray.intersectTriangle(vec(j),vec(j+1),vec(j+2),false,point) && Math.abs(point.y-expected)<.001){hit=true;break;}
      assert.ok(hit,[h.seed,x,z,expected].join(' '));
      assert.ok(Math.abs(nav.raisedFloor(x,z,terrain)!-Math.max(expected,terrain))<.001);
      assert.equal(empty.raisedFloor(x,z,terrain),terrain);
      assert.equal(old.raisedFloor(x,z,terrain),terrain);
    }
    for(const {ring} of geometry.walls) {
      const at=toLngLat((ring[0][0]+ring[2][0])/2,(ring[0][1]+ring[2][1])/2);
      assert.equal(clearanceOf([local],at),-1);
      assert.equal(nav.blocked(at,108.9,()=>null),true);
    }
  }
  for(const z of [1115.28,1133.56])for(const direction of [1,-1]) {
    let last:number|undefined;
    for(let i=0;i<=760;i++) {
      const x=-1183.7+direction*(i-380)*.03, y=nav.raisedFloor(x,z,ground(x,z))!;
      assert.ok(last===undefined||Math.abs(last-y)<.2,[x,z,last,y].join(' '));
      assert.ok(!nav.blocked(toLngLat(x,z),y+1.6,()=>ground(x,z)),[x,z,y].join(' '));
      last=y;
    }
  }
});

test('Rua do Lagar keeps the measured roof at all three distances',()=>{
  for(const h of plots) for(const detail of [0,1,2] as const) {
    const kit=new MeshKit();
    buildHouse(kit,h,2026,detail,ground);
    let high=-Infinity;
    for(const g of kit.finish().values()) {
      const a=g.getAttribute('position');
      for(let i=0;i<a.count;i++) {
        assert.ok(Number.isFinite(a.getX(i)+a.getY(i)+a.getZ(i)));
        high=Math.max(high,a.getY(i));
      }
    }
    const ridge=lagar575House(h).lidar!.ridge;
    assert.ok(high>ridge-.45 && high<ridge+2,[h.seed,detail,high].join(' '));
  }
});
