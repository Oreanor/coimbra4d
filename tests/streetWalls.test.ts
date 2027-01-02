import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../lib/town/build.ts';
import { buildHouse, doorways, openings } from '../lib/town/houses.ts';
import { drawnGround, groundOf } from '../scripts/town/ground.mjs';
import type { House, Town } from '../lib/town/city.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { present } from '../scripts/town/present.mjs';
import { applyReviewedFacades } from '../scripts/town/reviewedFacades.mjs';
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';

const read = (file:string) => readFileSync(new URL('../'+file,import.meta.url));
const town: Town = JSON.parse(gunzipSync(read('public/today/town.json.gz')).toString());
const lots = new Map(town.houses.map(h=>[h.seed,h]));
const changes: {seed:number; n:number; cleared?:boolean; volumes:House['streetWalls']}[] =
  JSON.parse(read('data/reviewed-facades.json').toString());
const visits: {n:number; seed:number; no:number; status:string; change:string; views:{date:string|null}[]}[] =
  JSON.parse(read('sites/coimbra-timeline/dossiers/today/facades.json').toString());

test('street visits cover the original 76 once, without certifying a blocked view',()=>{
  const seeds = read('sites/coimbra-timeline/dossiers/today/heights.tsv').toString().trim().split('\n').slice(1).map(l=>+l.split('\t')[1]);
  assert.equal(new Set(visits.map(v=>v.no)).size,76);
  assert.deepEqual(visits.slice().sort((a,b)=>a.n-b.n).map(v=>v.seed),seeds);
  for(const v of visits) {
    const edited = changes.filter(c=>c.seed===v.seed && c.n===v.n);
    assert.equal(edited.length,v.change ? 1 : 0);
    if (v.status!=='todo') assert.ok(v.views.some(p=>p.date));
    if (['blocked','todo','match'].includes(v.status)) assert.ok(!v.change);
    assert.equal(lots.has(v.seed),v.status!=='cleared');
  }
  // Later reviews continue the numbering beyond this original survey.
  const original = new Set(visits.map(v=>v.n));
  assert.equal(new Set(changes.map(c=>c.n)).size,changes.length);
  assert.equal(changes.filter(c=>original.has(c.n)).length,visits.filter(v=>v.change).length);
});

test('a confirmed demolition removes only the matching present plot and its evidence',()=>{
  const outline = [[0,0],[0,2],[2,2],[2,0]];
  const removed = {seed:2,outline,rings:[],cleared:true};
  const snapshot = (year:number) => ({year, houses:[1,2,3].map(seed=>({seed,outline})), houseEvidence:['plan','map','block']});
  const earlier = snapshot(1934);
  applyReviewedFacades(earlier,[removed]);
  assert.deepEqual(earlier,snapshot(1934));
  const now = snapshot(2026);
  applyReviewedFacades(now,[{...removed,outline:[...outline].reverse()}]);
  assert.deepEqual(now,snapshot(2026));
  applyReviewedFacades(now,[removed]);
  applyReviewedFacades(now,[removed]);
  assert.deepEqual(now.houses.map(h=>h.seed),[1,3]);
  assert.deepEqual(now.houseEvidence,['plan','block']);
});

test('street wall observations are guarded by exact rings and generate finite geometry',()=>{
  for (const change of changes) {
    const h=lots.get(change.seed);
    if (change.cleared) {assert.ok(!h); continue;}
    if (h?.front?.from===2026 && h.front.profile) continue; // drawn whole by the module of its street since (tests/magalhaes532.test.ts)
    assert.ok(h?.streetWalls && h.outline);
    assert.deepEqual(h.streetWalls,change.volumes);
    const used=new Set<string>();
    for(const {volume,walls} of h.streetWalls) {
      const ring=volume ? h.towers?.[volume-1].ring : h.outline;
      assert.ok(ring);
      for(const w of walls) for(const edge of w.edges) {
        const key=volume+'/'+edge;
        assert.ok(!used.has(key) && ring[edge],change.n+' / '+key);
        used.add(key);
        if (w.passage) {
          const a=ring[edge],b=ring[(edge+1)%ring.length], [start,end]=w.passage;
          assert.ok(start>0 && end>start && end<Math.hypot(a[0]-b[0],a[1]-b[1]));
          assert.equal(walls.filter(x=>x.passage).length,2);
        }
        for(const row of w.rows??[]) {
          if(row.folded) assert.equal(row.rail,'glass');
          assert.match(row.bays,/^[wdsgvprAaht-]+$/);
          for(const [a,b] of row.spans??[]) assert.ok(a>=0 && b<=1 && b>a);
        }
      }
    }
    const moved=structuredClone(h);
    delete moved.streetWalls;
    moved.outline=moved.outline!.slice(1);
    present({year:2026,houses:[moved],streets:[]});
    assert.equal(moved.streetWalls,undefined);
    for(const detail of [0,1,2] as const) {
      const kit=new MeshKit();
      buildHouse(kit,h,2026,detail);
      const parts=kit.finish();
      assert.ok(parts.size);
      for (const [m,g] of parts) {
        assert.ok(PALETTE[m],m+' at '+change.n);
        assert.ok(g.getAttribute('position').array.every(Number.isFinite));
      }
    }
  }
});

test('Emídio Navarro has five axes on five levels and keeps its measured roof',()=>{
  const h=lots.get(1634689117)!;
  assert.equal(h.floors,5);
  assert.equal(h.lidar?.eaves,42.3);
  assert.equal(h.lidar?.ridge,46.2);
  const front=openings(new MeshKit(),h,2026)[0];
  assert.deepEqual(front.floors.map(f=>f.length),[5,5,5,5,5]);
  assert.equal(front.floors[0][2].pane,'door');
  assert.deepEqual(front.floors.map(f=>f.filter(o=>o.rise).length),[2,0,0,0,2]);
});

test('street thresholds follow the rendered slope on all three grids, including uphill entries', async ()=>{
  const dem=await groundOf('public/today/dem/14');
  const graded=changes.filter(c=>c.volumes?.some(v=>v.walls.some(w=>w.rows?.some(r=>r.atGrade))));
  for(const cells of [96,128,192]){
    const ground=drawnGround(dem,cells);
    for (const {n,seed,volumes} of graded) {
      const h=lots.get(seed)!;
      const count=volumes!.flatMap(v=>v.walls).reduce((sum,w)=>sum+w.edges.length*
        (w.rows??[]).reduce((s,r)=>s+(r.atGrade ? r.bays.replace(/[^dsgp]/g,'').length : 0),0),0);
      const doors=doorways(new MeshKit(),h,2026,ground);
      assert.equal(doors.length,count,String(n));
      const kit=new MeshKit();
      buildHouse(kit,h,2026,0,ground);
      const parts=kit.finish(), positions=Array.from(parts.values(),g=>g.getAttribute('position'));
      for (const d of doors) {
        const margin=d.y-ground(d.x,d.z);
        assert.ok(margin>=.06 && margin<.95,n+' / '+cells+' gap '+margin);
        // 41 is drawn by a model of its own (feitoria617.ts, ticket 509): its wine-red gate runs down into the ground and has no sill.
        if(n===41) {
          const gate=parts.get('wine')!; gate.computeBoundingBox();
          assert.ok(gate.boundingBox!.min.y<ground(d.x,d.z)-.3 && gate.boundingBox!.max.y>ground(d.x,d.z)+1.8,'gate of 41 / '+cells); continue;
        }
        // Inspect the actual sill in the mesh, including walls off the main front.
        const [nx,nz]=d.out;
        const found=positions.some(p=>{
          for(let i=0;i<p.count;i++){
            if(Math.abs(p.getY(i)-d.y)>.002) continue;
            const x=p.getX(i)-d.x,z=p.getZ(i)-d.z;
            if(Math.abs(nx*x+nz*z+.38)<.003 && Math.abs(nz*x-nx*z)<6.01) return true;
          }
          return false;
        });
        assert.ok(found,'missing sill '+n+' / '+cells);
      }
      if(n===74) {
        assert.equal(doors.length,5);
        assert.ok(doors[0].y>doors[4].y+1);
        assert.ok(doors[3].y>ground(doors[3].x,doors[3].z)+.4);
      }
      if(n===47||n===35) assert.ok(doors[0].y>h.floor+3);
    }
  }
});

test('the north and south openings at Rua Larga line up across both bays',()=>{
  const lot=lots.get(308903391)!;
  for(const detail of [0,1,2] as const) {
    const kit=new MeshKit();
    buildHouse(kit,lot,2026,detail);
    const material=new MeshBasicMaterial({side:DoubleSide});
    const meshes=Array.from(kit.finish().values(),g=>new Mesh(g,material));
    const clear=(x:number,y:number)=>{
      const ray=new Raycaster(new Vector3(x,y,-1280),new Vector3(0,0,1),0,65);
      return !ray.intersectObjects(meshes,false).length;
    };
    for (const x of [969,976]) {
      assert.ok(clear(x,91),'through the passage at '+x);
      assert.ok(!clear(x,94),'lintel at '+x);
    }
    assert.ok(!clear(972.55,91),'central pier');
    assert.ok(!clear(964,91),'wall beside passage');
    for (const mesh of meshes) mesh.geometry.dispose();
    material.dispose();
  }
});
