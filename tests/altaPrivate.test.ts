import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { unpack } from '../lib/town/unpack.ts';
import { privatePlan, privatePlans } from '../lib/town/altaPrivate.ts';
import { privateEntry } from '../lib/town/altaPrivateMesh.ts';
import { buildHouse,doorOf } from '../lib/town/houses.ts';
import { MeshKit } from '../lib/town/build.ts';
import { Solids } from '../lib/town/solids.ts';
import { toLngLat } from '../lib/town/coordinates.ts';

test('Three Alta voids connect to the existing model doors, with support on every tread',async()=>{
  const t=await unpack(readFileSync(new URL('../public/today/town.json.gz',import.meta.url)));
  const houses=t.houses.filter(h=>privatePlan(h));
  assert.equal(houses.length,3);
  const scene=new Solids({year:2026,houses,walls:[],monuments:[]});
  for(const p of privatePlans){
    const h=houses.find(h=>h.seed===p.seed)!;
    const [a,b]=h.outline!;
    assert.ok(Math.abs(doorOf(h,2026,Math.hypot(a[0]-b[0],a[1]-b[1]))-p.door)<.01);
    buildHouse(new MeshKit(),h,2026,0);
    let last=p.entry;
    const points=[[p.door,-.36],[p.door,p.turn],[p.exit,p.turn],[p.exit,p.end+.6]];
    for(let i=1;i<points.length;i++){
      const [u,v]=points[i-1],[x,z]=points[i],n=Math.ceil(Math.hypot(x-u,z-v)*16);
      for(let j=0;j<=n;j++){
        const q=p.point(u+(x-u)*j/n,v+(z-v)*j/n),a=toLngLat(...q);
        const y=scene.raisedFloor(...q,h.floor+1)!;
        const where=[h.seed,...q,last,y].join(' ');
        assert.equal(scene.top(a,()=>h.floor),null,where);
        assert.equal(scene.blocked(a,y+1.7,()=>h.floor),false,where);
        assert.ok(Math.abs(y-last)<.21,where);
        last=y;
      }
    }
    assert.equal(last,p.level);
    assert.ok(scene.top(toLngLat(...p.point(p.door+2,1)),()=>h.floor)!=null);
  }
});

test('The stone face looks towards the low side and the soffit towards the high side',()=>{
  for(const p of privatePlans){
    const kit=new MeshKit();
    privateEntry(kit,p,()=>{});
    for(const [material,geometry] of kit.finish()){
      const n=geometry.getAttribute('normal');
      let faces=0;
      for(let j=0;j<n.count;j+=3){
        const normal=n.getX(j)*p.c+n.getZ(j)*p.s;
        if(Math.abs(normal)<.99)continue;
        const pos=geometry.getAttribute('position');
        const [u]=p.local(pos.getX(j),pos.getZ(j));
        const first=p.door+p.dir*p.half,last=p.exit-p.dir*p.half;
        if((u-first)*p.dir<-.001||(u-last)*p.dir>=-.001)continue;
        const side=Math.sign(p.entry-p.level)*p.dir;
        if(material==='plaster'&&Math.abs(u-first)<.001)continue;
        assert.equal(Math.sign(normal),material==='stone'?side:-side,String(p.seed));
        faces++;
      }
      assert.ok(faces>=2*(p.cells.length-3));
    }
  }
});

test('The timber shutter at the narrow turn in Alta stays above its counter',async()=>{
  const t=await unpack(readFileSync(new URL('../public/y1570/town.json.gz',import.meta.url)));
  const h=t.houses.find(h=>h.seed===41428161)!;
  const [[x,z],[a,b]]=h.outline!, span=Math.hypot(a-x,b-z);
  const kit=new MeshKit();
  buildHouse(kit,h,1570,0);
  const p=kit.finish().get('timber')!.getAttribute('position');
  // (its height is told from the floor: that follows the relief of the year)
  let flap=0;
  for(let i=0;i<p.count;i++){
    const u=((p.getX(i)-x)*(a-x)+(p.getZ(i)-z)*(b-z))/span;
    const out=((p.getZ(i)-z)*(a-x)-(p.getX(i)-x)*(b-z))/span;
    const y=p.getY(i)-h.floor;
    if(u<3||u>6.8||y<1.82||y>2.77||out<.1)continue;
    assert.ok(out<=.33,'shutter projection '+out);
    flap++;
  }
  assert.ok(flap>=3);
});
