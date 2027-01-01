import test from 'node:test';
import assert from 'node:assert/strict';
import { slopesOf } from './roofTop.ts';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House, Monument } from '../lib/town/city.ts';
import { baixoPlot } from '../lib/town/baixo.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { santaClaraVelha } from '../lib/town/monuments/medievalClara.ts';

const town:{houses:House[],monuments:Monument[]}=JSON.parse(gunzipSync(
  readFileSync(new URL('../public/today/town.json.gz',import.meta.url))).toString());
const house=(seed:number)=>town.houses.find(h=>h.seed===seed)!;

test('Baixo retains the court roof, dormers and opposed groups of three roof lights',()=>{
  const first=house(1083022418),before=structuredClone(first),h=baixoPlot(first);
  assert.deepEqual(h.lidar?.parts?.map(p=>p.eaves),[33.48,24.06,32.12]);
  assert.equal(h.lidar?.parts?.[0].caps?.filter(c=>c.dormer).length,2);
  assert.equal(baixoPlot(house(309661037)).lidar?.compound?.panels?.length,6);
  assert.equal(baixoPlot(house(191971442)).lidar?.compound?.caps?.filter(c=>c.dormer).length,2);
  assert.deepEqual(first,before);
  before.outline![1]=[0,0];
  assert.equal(baixoPlot(before),before);
});

test('3609 faces the road, clear of the two adjoining buildings',()=>{
  const h=house(2086284563),rows=openings(new MeshKit(),h,2026);
  assert.ok(rows[0].l>3 && rows[0].l<3.4);
  assert.ok(rows[0].floors[0].some(o=>o.y0===0));
  assert.equal(rows[1].floors.flat().length,0);
  assert.equal(openings(new MeshKit(),house(1235215248),2026)[5].floors.flat().length,0);
  assert.equal(openings(new MeshKit(),house(1266684248),2026)[2].floors.flat().length,0);
});

test('Travessa retains the cross ridge, low east end and door clear of the shared wall',()=>{
  const h=house(1421027821),parts=baixoPlot(h).lidar!.parts!;
  assert.equal(parts[0].groups?.length,5);
  assert.equal(parts[1].ridge,23.53);
  const walls=openings(new MeshKit(),h,2026);
  assert.equal(walls[3].floors.flat().length,0);
  assert.ok(walls[0].floors[0].some(o=>o.pane==='door' && o.y1>=2));
  assert.ok(walls[2].floors[1].length>0);
  assert.equal(baixoPlot(house(975815114)).lidar?.parts?.[0].panels?.length,2);
  const kit=new MeshKit();
  buildHouse(kit,house(2112117783),2026,0);
  const top=Math.max(...Array.from(slopesOf(kit),g=>g.boundingBox!.max.y));
  assert.ok(Math.abs(top-26.03)<.02);
});

test('garden pavilions retain their towers and low terraces',()=>{
  for(const [seed,high] of [[998801760,28.95],[45440789,30.44],[719506569,28.4]]) {
    const kit=new MeshKit();
    buildHouse(kit,house(seed),2026,0);
    const max=Math.max(...Array.from(slopesOf(kit),g=>g.boundingBox!.max.y));
    assert.ok(Math.abs(max-high)<.2,JSON.stringify({seed,max}));
  }
});

test('Santa Clara has its bell wall on the south in every year, two roof lights only today',()=>{
  const m=town.monuments.find(m=>m.id==='santa-clara-velha')!;
  for(const year of [1500,1777,1873,1934,2026]) for (const detail of [0,1,2] as const) {
    const kit=new MeshKit();
    santaClaraVelha(kit,m,()=>0,detail,year);
    const geom=kit.finish();
    assert.equal(geom.has('glassRoof'),year===2026);
    let high=-Infinity,x=0,z=0;
    for (const g of geom.values()) {
      assert.ok(Number.isFinite(g.boundingSphere!.radius));
      const p=g.getAttribute('position');
      for(let i=0;i<p.count;i++) if(p.getY(i)>high) {
        high=p.getY(i); x=p.getX(i); z=p.getZ(i);
      }
    }
    assert.ok(x>8.9 && Math.abs(z+17.31)<(year===1873 || year===1934 ? .5 : .01));
    // the top of the bells is broken off on the photographs of 1863-1928
    const ruin=year===1873 || year===1934;
    assert.ok(Math.abs(m.floor!+high-(ruin ? 37.2 : 38.97))<.01);
    if(year===2026) {
      assert.ok(geom.get('tileOld')!.boundingBox!.min.z>=-49.51);
      const bars=geom.get('glassRoof')!.getAttribute('position');
      assert.equal(bars.count,12);
    } else if(ruin) {
      // no roof over the lost chapel, no glass or tile past its stump
      assert.ok(geom.get('tileOld')!.boundingBox!.min.z>-53);
      assert.ok(geom.has('limeOld'));
    } else assert.ok(geom.get('tileOld')!.boundingBox!.min.z<-55);
  }
});
