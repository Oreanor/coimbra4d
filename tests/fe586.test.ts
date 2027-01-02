import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Ray, Vector3 } from 'three';
import type { House, P } from '../lib/town/city.ts';
import { fe586House } from '../lib/town/fe586.ts';
import { buildHouse, doorways, openings, surveyedPlot } from '../lib/town/houses.ts';
import { plan } from '../lib/town/surveyKit.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { drawnGround, groundOf } from '../scripts/town/ground.mjs';

const ground=drawnGround(await groundOf('public/today/dem/14',2600));
const houses:House[]=JSON.parse(gunzipSync(readFileSync(process.env.TOWN ?? 'public/today/town.json.gz')).toString()).houses;
const bySeed=(seed:number)=>houses.find(h=>h.seed===seed)!;
const bays:Record<number,Record<number,string>>={
  792115814:{0:'wwd',1:''},710760993:{0:'wdww',1:''},855320450:{0:'wdw',2:'dww'},
  1134209820:{0:'wdw',1:''},787736229:{0:'wwd',2:''},
  272488606:{0:'wdw',2:'ww'},2026317094:{0:'wdw',2:'d',3:'w',4:'ww'},
  1960809082:{0:'ww',2:'',3:'w'},427901392:{0:'wd'},
  2132945963:{0:'dw',2:'wdw'},1240620380:{0:'w',1:'w'},1094574691:{0:'',3:''},
  1143385802:{0:'',1:'wdwwdw'},355621201:{0:'',3:'dw'},1302832882:{0:'d',1:'d'},
  2032273176:{0:'dw',4:'',8:'dw'},
};
const plots=Object.keys(bays).map(Number).map(bySeed);

test('Rua da Fé applies the survey only to the measured 2026 walls',()=>{
  for(const h of plots) {
    const r=h.outline!, turned={...h,outline:r.slice(1).concat([r[0]])};
    assert.equal(fe586House(turned),turned);
    const s=surveyedPlot(h,2026);
    assert.ok(s.lidar?.compound);
    assert.deepEqual(s.outline,h.outline);
    assert.equal(s.foot,h.foot);
    assert.deepEqual(s.lidar,fe586House(h).lidar);
    assert.notDeepEqual(surveyedPlot(h,1960).lidar,s.lidar);
    const levels=(v:House)=>v.land!.flat().map(x=>Math.round((v.floor+x)*100));
    assert.deepEqual(levels(s),levels(h));
  }
});

test('Rua da Fé retains the bays in order and the full width of every threshold',()=>{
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

test('The upstairs terrace faces Esperança and the four high lights clear the neighbouring roof',()=>{
  const h=bySeed(2032273176),s=fe586House(h),walls=openings(new MeshKit(),h,2026,ground);
  const rear=walls.find(w=>w.k===4)!, entry=walls.find(w=>w.k===8)!;
  assert.equal(rear.floors[1].length,5);
  const upper=s.floor+rear.levels[1];
  assert.ok(Math.abs(upper-114.04)<.01);
  assert.ok(rear.floors[1].slice(1).every(o=>upper+o.y0>bySeed(226858307).lidar!.ridge));
  assert.ok(entry.floors[1][0].rise);
  assert.ok(entry.floors[0][0].y1-entry.floors[0][0].y0>1.90);
  // The return is oblique. Check for the deck in front of both jambs
  // of the left arch, including the end nearest the parapet.
  const r=s.outline!,side=plan([r[7],r[8],r[6]]);
  const arch=walls.find(w=>w.k===7)!.floors[1][0];
  for(const detail of [0,1] as const) {
    const kit=new MeshKit();
    buildHouse(kit,h,2026,detail,ground);
    const pos=kit.finish().get('stoneOld')!.getAttribute('position');
    const point=(i:number)=>new Vector3().fromBufferAttribute(pos,i);
    for(const t of [-1,0,1]) {
      const [x,z]=side.at(side.l/2+arch.u+t*(arch.half-.01),-.13);
      const ray=new Ray(new Vector3(x,upper+.16,z),new Vector3(0,-1,0)),hit=new Vector3();
      let supported=false;
      for(let i=0;i<pos.count;i+=3) {
        if(ray.intersectTriangle(point(i),point(i+1),point(i+2),true,hit) && Math.abs(hit.y-upper)<.001) {
          supported=true;
          break;
        }
      }
      assert.ok(supported,`5033 terrace at level ${detail}, jamb ${t}`);
    }
  }
});

test('Closed gates at the end of Rua da Fé leave only the upper part open',()=>{
  for(const seed of [1094574691,1240620380]) assert.equal(doorways(new MeshKit(),bySeed(seed),2026,ground).length,0);
  const shelter=bySeed(1240620380);
  for(const [k,a,b,base,top] of [[0,.5,3.38,107.32,108.73],[1,.26,5.22,107.22,108.74]]) {
    const side=plan(shelter.outline!,k);
    for(let i=0;i<=50;i++) {
      const y=ground(...side.at(a+(b-a)*i/50,0));
      assert.ok(y>=base && y<top-.4);
    }
  }
  const row=openings(new MeshKit(),bySeed(2132945963),2026,ground).find(w=>w.k===2)!.floors[0];
  assert.equal(row.filter(o=>o.pane==='casement').length,2);
});

test('The two adjoining cottages and the veranda share a single stack',()=>{
  const peaks=[855320450,1134209820,787736229].flatMap(seed=>
    fe586House(bySeed(seed)).lidar?.compound?.caps?.filter(c=>c.chimney)??[]);
  assert.equal(peaks.length,1);
  assert.equal(peaks[0].plane[2],114.08);
});

test('The corner loggia and the side window above the low wing stay open',()=>{
  const h=bySeed(2026317094),walls=openings(new MeshKit(),h,2026,ground);
  for(const k of [0,1,2,4]) assert.equal(walls.find(w=>w.k===k)?.floors[1]?.length,k===4?2:1);
  const side=walls.find(w=>w.k===1)!.floors[1][0];
  assert.ok(110.93+side.y0>fe586House(bySeed(1960809082)).lidar!.ridge);
  const other=bySeed(272488606);
  assert.deepEqual(fe586House(other).lidar?.compound?.slopes,other.lidar?.planes);
  assert.equal(fe586House(other).lidar?.compound?.caps?.length,3);
  assert.equal(fe586House(h).lidar?.compound?.caps?.length,2);
});

test('Both edges of the loggia close up to the tiled pitch at all distances',()=>{
  const h=bySeed(2026317094),r=h.outline!,a=r[2],b=r[3],c=r[4];
  const corner:P=[a[0]+c[0]-b[0],a[1]+c[1]-b[1]];
  const [dx,dz,base]=fe586House(h).lidar!.compound!.slopes[1];
  for(const detail of [0,1,2] as const) {
    const kit=new MeshKit();
    buildHouse(kit,h,2026,detail,ground);
    const pos=kit.finish().get('white')!.getAttribute('position');
    for (const k of [2,3]) {
      const side=plan([a,b,c,corner],k);
      for (const t of [.1,.5,.9]) {
        const [x,z]=side.at(t*side.l,0), y=base+(x-r[0][0])*dx+(z-r[0][1])*dz;
        const normal=new Vector3(side.n[0],0,side.n[1]);
        const ray=new Ray(new Vector3(x,y-.005,z).addScaledVector(normal,-.05),normal);
        const point=(i:number)=>new Vector3().fromBufferAttribute(pos,i);
        const hit=new Vector3();
        let closed=false;
        for(let i=0;i<pos.count;i+=3) {
          if(ray.intersectTriangle(point(i),point(i+1),point(i+2),true,hit) && hit.distanceTo(ray.origin)<.051) {
            closed=true;
            break;
          }
        }
        assert.ok(closed,[detail,k,t].join(' '));
      }
    }
  }
});

test('Rua da Fé keeps the measured roof at all three distances',()=>{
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
    const ridge=fe586House(h).lidar!.ridge;
    assert.ok(high>ridge-.45 && high<ridge+2,[h.seed,detail,high].join(' '));
  }
});
