import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { roofHeight } from '../lib/town/roofPlanes.ts';
import { buildHouse, openings, roofProfiles } from '../lib/town/houses.ts';
import type { House } from '../lib/town/city.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const bySeed = (seed:number) => houses.find(h=>h.seed===seed)!;
const walls = (seed:number) => openings(new MeshKit(),bySeed(seed),2026);
const rows = (seed:number,k:number) => walls(seed).find(w=>w.k===k)!.floors;

test('Moreira retains the photographed street axes and stacked basement lights',()=>{
  // the card of the inventory: a cellar light and a sash, a door with a small window above it, then two sashes
  assert.deepEqual(rows(1888784908,0).map(a=>a.map(o=>o.pane)),[['dark','door'],['sash','casement'],['sash','sash']]);
  assert.ok(rows(1888784908,0)[0][0].y1<1.9);
  assert.deepEqual(rows(317081466,0)[0].map(o=>o.pane),['door','casement','door']);
  assert.deepEqual(rows(289070637,0).map(a=>a.length),[2,2,2]);
  const front=rows(856956727,0);
  assert.deepEqual(front.map(a=>a.length),[5,5,5]);
  assert.equal(front[0].filter(o=>o.cellarLight).length,2);
  assert.deepEqual(front.flat().filter(o=>o.balcony).map(o=>o.u),[0]);
  assert.deepEqual(rows(638077276,0).map(a=>a.length),[4,4,4]);
});

test('Moreira clears 4043 and retains lights above its roof',()=>{
  assert.deepEqual(rows(1888784908,3).map(a=>a.length),[0,0,0]);
  assert.ok(rows(1888784908,2)[0].every(o=>o.u+o.half<3.5));
  assert.deepEqual(rows(317081466,2).map(a=>a.length),[0,0,2]);
  for(const k of [0,2]) assert.equal(walls(1313214554).find(w=>w.k===k)?.floors.flat().length??0,0);
});

test('5096 ends at its yard and not at the wall of 4043',()=>{
  const kit=new MeshKit();buildHouse(kit,bySeed(289070637),2026,0);
  // the long wall runs from the street at -157.2, 211.4 towards the west; the back wall stands 13.8 m along it
  let far=0,high=-Infinity;
  for(const geo of kit.finish().values()){const p=geo.getAttribute('position');for(let i=0;i<p.count;i++){
    const w=-.9427*(p.getX(i)+157.2)+.3336*(p.getZ(i)-211.4);far=Math.max(far,w);if(w>11&&w<13)high=Math.max(high,p.getY(i));}}
  assert.ok(far>13.6 && far<14.6,`${far}`);
  assert.ok(high<86.2,`${high}`);
});

test('1640 has seven dormers to the street and five to the yard, the wide ones among them',()=>{
  const roof=roofProfiles(bySeed(1806676612),2026)[0].roof.compound!,caps=roof.caps!.filter(c=>c.dormer),wide=caps.filter(c=>Math.hypot(c.ring[1][0]-c.ring[2][0],c.ring[1][1]-c.ring[2][1])>2.5);
  const street=(c:{ring:readonly (readonly [number,number])[]})=>c.ring[0][1]-.186*(c.ring[0][0]+113.9)<239;
  assert.deepEqual([caps.filter(street).length,caps.filter(c=>!street(c)).length,wide.filter(street).length,wide.length],[7,5,0,1]);
  // the middle one of the street side is a small roof of its own: ridge, front hip, and nothing of it 1.7 m to the side or at the wall
  const r=bySeed(1806676612).outline!,[a,b]=r,l=Math.hypot(b[0]-a[0],b[1]-a[1]),at=(s:number,t:number)=>roofHeight(roof.slopes,a,[a[0]+((b[0]-a[0])*s+(b[1]-a[1])*t)/l,a[1]+((b[1]-a[1])*s-(b[0]-a[0])*t)/l],roof.groups);
  for(const [s,t,y] of [[10.05,2.6,87.65],[10.05,1.2,87.07],[11.75,1.6,86.46],[10.05,.1,85.64],[10.05,5,88.35]])assert.ok(Math.abs(at(s,t)-y)<.03,`${s} ${t}: ${at(s,t)}`);
  // the yard side keeps its one slope
  for(let t=6;t<11.5;t+=.5)assert.equal(at(10.05,t),roofHeight(roof.slopes,a,[a[0]+((b[0]-a[0])*10.05+(b[1]-a[1])*t)/l,a[1]+((b[1]-a[1])*10.05-(b[0]-a[0])*t)/l],roof.groups.slice(0,1)));
});

test('7737 has two glazed slopes below the neighbouring ridges',()=>{
  const kit=new MeshKit();
  buildHouse(kit,bySeed(1313214554),2026,0);
  const glass=kit.finish().get('glassRoof')!.getAttribute('position');
  const heights=[[],[],[]] as number[][];
  for(let i=0;i<glass.count;i++){
    const u=.1644*(glass.getX(i)+135.8)-.98639*(glass.getZ(i)-243.3);
    if(u<1) heights[0].push(glass.getY(i));
    if(u>5.8 && u<6.2) heights[1].push(glass.getY(i));
    if(u>10) heights[2].push(glass.getY(i));
  }
  for(const [i,expected] of [83.16,87.68,85.26].entries()){
    assert.ok(heights[i].length>0);
    assert.ok(heights[i].every(y=>Math.abs(y-expected)<.23));
  }
});

test('Moreira roof additions produce finite triangles at every detail',()=>{
  for(const seed of [1888784908,317081466,289070637,856956727,638077276,1625591327,1313214554,1806676612,818182258]){
    for (const detail of [0,1,2] as const) {
      const kit=new MeshKit();
      buildHouse(kit,bySeed(seed),2026,detail);
      const mesh=kit.finish();
      assert.ok(mesh.size);
      let highest=-Infinity;
      for(const geo of mesh.values()){
        const vertices=geo.getAttribute('position');
        assert.equal(vertices.count%3,0);
        assert.ok(vertices.array.every(Number.isFinite));
        for(let i=0;i<vertices.count;i++) highest=Math.max(highest,vertices.getY(i));
        geo.dispose();
      }
      if(!detail && seed===856956727) assert.ok(highest>95 && highest<96);
      if(!detail && seed===1888784908) assert.ok(highest>=85);
      if(!detail && seed===818182258) assert.ok(highest>99 && highest<101);
    }
  }
});
