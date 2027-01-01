import test from 'node:test';
import assert from 'node:assert/strict';
import { slopesOf } from './roofTop.ts';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {MeshKit} from '../lib/town/build.ts';
import type {House, Monument} from '../lib/town/city.ts';
import {buildHouse,openings} from '../lib/town/houses.ts';
import {cityHall} from '../lib/town/monuments/modernTown.ts';

const town:{houses:House[],monuments:Monument[]}=JSON.parse(gunzipSync(
  readFileSync(new URL('../public/today/town.json.gz',import.meta.url))).toString());
const house=(seed:number)=>town.houses.find(h=>h.seed===seed)!;

test('Praça 8 de Maio: the three roof surveys reach the rendered mesh',()=>{
  for (const [seed,expected] of [[765011182,38.08],[1178387750,33.79],[1743333451,32.74]]) {
    const h=house(seed),initial=structuredClone(h);
    for (const detail of [0,1,2] as const) {
      const kit=new MeshKit();
      buildHouse(kit,h,2026,detail);
      const top=Math.max(...Array.from(slopesOf(kit),g=>g.boundingBox!.max.y));
      assert.ok(Math.abs(top-expected)<.04,String([seed,detail,top]));
    }
    assert.deepEqual(h,initial);
  }
});

test('7230 has a four-pane gallery above its balcony and 4054 has no openings into it',()=>{
  const [front]=openings(new MeshKit(),house(1178387750),2026);
  assert.equal(front.floors[3][0].curtain?.panes,4);
  assert.ok(front.floors[2].some(o=>o.balcony));
  const walls=openings(new MeshKit(),house(765011182),2026);
  assert.equal(walls.find(s=>s.k===2)?.floors.flat().length??0,0);
  assert.ok(walls.find(s=>s.k===3)?.floors[0].some(o=>o.shopfront?.step));
});

test('103 has four upper windows on each side of the central pavilion',()=>{
  const hall=town.monuments.find(m=>m.id==='town-hall')!,kit=new MeshKit();
  cityHall(kit,hall,()=>0,0,2026);
  const glass=kit.finish().get('glass')!.getAttribute('position');
  for(const sign of [-1,1]) {
    const edges=new Set<number>();
    for(let i=0;i<glass.count;i++) {
      const x=sign*glass.getX(i),y=glass.getY(i),z=glass.getZ(i);
      if(x>6 && y>6 && y<11 && z>.6 && z<1.2) edges.add(Math.round(x*100));
    }
    assert.equal(edges.size,8);
  }
});
