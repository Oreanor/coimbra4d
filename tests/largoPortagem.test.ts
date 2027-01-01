import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { largoPlot } from '../lib/town/largoPortagem.ts';
import type { House, Monument } from '../lib/town/city.ts';
import { navarroHouse, tourismHouse } from '../lib/town/monuments/riverFront.ts';

const town:{houses:House[],monuments:Monument[]}=JSON.parse(gunzipSync(
  readFileSync(new URL('../public/today/town.json.gz',import.meta.url))).toString());
const house=(seed:number)=>town.houses.find(h=>h.seed===seed)!;

test('Portagem 692 retains all eight axes, the protected returns and the measured roof',()=>{
  const h=house(1421118503),before=structuredClone(h);
  const walls=openings(new MeshKit(),h,2026);
  assert.deepEqual(walls[0].floors.map(row=>row.length),[8,8,8,8]);
  assert.deepEqual(walls[0].floors[0].slice(0,3).map(o=>o.half),[1.36,.94,1.36]);
  for (const edge of [3,7]) assert.equal(walls[edge].floors.flat().length,0);
  assert.equal(largoPlot(h).front?.profile?.measured?.roof.panels?.length,13);
  assert.deepEqual(h,before);
});

test('692 carries two stone triples on six corbels each and a continuous upper course',()=>{
  const h=house(1421118503),wall=openings(new MeshKit(),h,2026)[0];
  assert.deepEqual(wall.floors[1].flatMap((o,i)=>o.rail?[i]:[]),[0,5]);
  assert.deepEqual(wall.floors[2].flatMap((o,i)=>o.balcony==='bow'?[i]:[]),[1,6]);
  const [[x,z],[a,b]]=h.outline!,l=Math.hypot(a-x,b-z),ex=(a-x)/l,ez=(b-z)/l;
  // Detail 2 intentionally skips the opening rows on the distant shell.
  for(const detail of [0,1] as const) {
    const kit=new MeshKit();
    buildHouse(kit,h,2026,detail);
    const stone=kit.finish().get('stone')!.getAttribute('position');
    for (const [level,bay,num] of [[1,0,6],[1,5,6],[3,0,9]]) {
      const [left,right]=wall.floors[level][bay].rail!;
      const supports=new Set<number>();
      let outer=0,posts=0;
      for(let i=0;i<stone.count;i++) {
        const px=stone.getX(i)-x,pz=stone.getZ(i)-z,u=px*ex+pz*ez-l/2;
        if (u<left-.051 || u>right+.051) continue;
        const d=pz*ex-px*ez,y=stone.getY(i)-h.floor-wall.levels[level];
        if(Math.abs(y+.41)<.001 && Math.abs(d-(level===1?.98:.81))<.001) supports.add(Math.round(u*100));
        if(y>-.2 && y<.15) outer=Math.max(outer,d);
        if(y>.2 && y<.89 && d>.69) posts++;
      }
      const context=JSON.stringify({detail,level,bay,outer});
      assert.equal(supports.size,2*num,context);
      assert.ok(Math.abs(outer-(level===1?1.18:1.01))<.001,context);
      if(detail===0) assert.ok(posts>200);
    }
  }
});

test('Portagem roof adjustments require the surveyed plan and preserve the eastern pitches',()=>{
  const east=house(1660006644);
  assert.deepEqual(largoPlot(east).lidar?.compound?.slopes,east.lidar?.compound?.slopes);
  assert.equal(largoPlot(house(145862614)).lidar?.compound?.groups.length,3);
  for (const seed of [1421118503,145862614,1660006644]) {
    const h=house(seed),moved=structuredClone(h);
    moved.outline![0]=[0,0];
    assert.equal(largoPlot(moved),moved);
    for (const d of [0,1,2] as const) {
      const kit=new MeshKit();
      buildHouse(kit,h,2026,d);
      for (const g of kit.finish().values()) assert.ok(Number.isFinite(g.boundingSphere!.radius));
    }
  }
});

test('Portagem 625 and 3737 keep their earlier roof shapes outside the 2026 survey',()=>{
  for (const [id,builder] of [['navarro-yellow-house',navarroHouse],['portagem-tourism',tourismHouse]] as const) {
    const m=town.monuments.find(m=>m.id===id)!;
    for (const d of [0,1,2] as const) {
      const top=(year:number,it=m)=>{
        const kit=new MeshKit();
        builder(kit,it,()=>0,d,year);
        const meshes=[...kit.finish().values()];
        for(const g of meshes) assert.ok(Number.isFinite(g.boundingSphere!.radius));
        return Math.max(...meshes.map(g=>g.boundingBox!.max.y));
      };
      // (1990: a year without a front of its own; before 1955 the long house was the garage of portagem1934.ts)
      assert.equal(top(1990),top(2026,{...m,turn:179}));
      assert.ok(top(2026)>top(1990));
    }
  }
});
