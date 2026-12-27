import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import type { House, Town } from '../lib/town/city.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { municipalFit } from '../scripts/town/compound.mjs';
import { withPhotoRoofs } from '../scripts/town/volumes.mjs';

const pub=process.env.PUB ?? fileURLToPath(new URL('../public/',import.meta.url));
const read=(path:string|URL)=>JSON.parse(gunzipSync(readFileSync(path)).toString());
const town:Town=read(pub+'/today/town.json.gz');
const selected=town.houses.filter(h=>h.lidar?.cmc);
const survey=read(new URL('../data/roof-cmc.json.gz',import.meta.url));
const original=new Map<number,House['lidar']>(survey.roofs.map(([id,,base]:[number,unknown,House['lidar']])=>[id,base]));

test('reviewed high resolution details need the same footprint and same base geometry',()=>{
  assert.ok(selected.length>0);
  assert.ok(selected.some(h=>h.lidar?.parapets?.length));
  assert.ok(selected.some(h=>h.lidar?.compound?.caps?.some(c=>c.dormer)));
  assert.ok(selected.some(h=>h.lidar?.compound?.caps?.some(c=>c.chimney)));
  for(const h of selected){
    assert.ok(!h.front && !h.courts && !h.lidar?.parts);
    const base={...h,lidar:original.get(h.seed)!};
    assert.deepEqual(municipalFit(base),h.lidar);
    assert.equal(municipalFit({...base,outline:base.outline!.slice().reverse()}),undefined);
    assert.equal(municipalFit({...base,lidar:{...base.lidar,ridge:base.lidar.ridge+.25}}),undefined);
    assert.equal(municipalFit(h),undefined);
    const plots=new Map([[h.seed,{}]]);
    withPhotoRoofs({year:1934,houses:[base]},()=>-10,plots,true);
    assert.ok(!base.lidar.cmc);
    const listed={...base,front:{from:2026}};
    withPhotoRoofs({year:2026,houses:[listed]},()=>-10,plots,true);
    assert.ok(!listed.lidar.cmc);
  }
});

test('a measured chimney has a dark opening at the two nearer levels of detail',()=>{
  for(const h of selected){
    const stack=h.lidar?.compound?.caps?.find(c=>c.chimney);
    if(!stack) continue;
    const [a,b,y]=stack.plane;
    assert.equal(a,0);
    assert.equal(b,0);
    const x=stack.ring.reduce((s,p)=>s+p[0],0)/4, z=stack.ring.reduce((s,p)=>s+p[1],0)/4;
    for (const detail of [0,1,2] as const) {
      const kit=new MeshKit(); buildHouse(kit,h,2026,detail);
      const mesh=kit.finish();
      const flue=mesh.get('dark')?.getAttribute('position');
      let found=false;
      if(flue) for(let i=0;i<flue.count;i++){
        if(Math.abs(flue.getY(i)-y-.008)<.002 && Math.hypot(flue.getX(i)-x,flue.getZ(i)-z)<.85) found=true;
      }
      assert.equal(found,detail<2,String(h.seed));
    }
  }
});

test('a tiled row retains each measured dormer and window, including the narrow middle unit',()=>{
  const h=selected.find(h=>h.seed===460472677)!;
  const caps=h.lidar!.compound!.caps!.filter(c=>c.dormer && c.tiled);
  assert.equal(caps.length,3);
  for(const detail of [0,1,2] as const) {
    const kit=new MeshKit(); buildHouse(kit,h,2026,detail);
    const meshes=kit.finish(), glass=meshes.get('glass')!.getAttribute('position');
    const tiles=[...meshes].filter(([name])=>name.startsWith('tile')).map(([,g])=>g.getAttribute('position'));
    for (const c of caps) {
      const [[x,z],,,[u,v]]=c.ring;
      const y=c.plane[2]+c.plane[0]*(x-h.outline![0][0])+c.plane[1]*(z-h.outline![0][1]);
      assert.ok(tiles.some(p=>Array.from({length:p.count},(_,i)=>i).some(i=>
        Math.hypot(p.getX(i)-x,p.getY(i)-y,p.getZ(i)-z)<.002)));
      let found=false;
      for (let i=0;i<glass.count;i++) {
        if(Math.hypot(glass.getX(i)-(x+u)/2,glass.getZ(i)-(z+v)/2)<.55 &&
          glass.getY(i)<y && glass.getY(i)>y-1.1) found=true;
      }
      assert.ok(found);
    }
  }
});

test('parapets appear only over measured intervals, with the same crest at all distances',()=>{
  const example:House={at:[0,0],turn:0,w:12,d:10,seed:353,kind:'house',floor:15,foot:14,floors:2,
    outline:[[0,0],[0,10],[12,10],[12,0]],lidar:{cmc:true,eaves:21,ridge:21,parapets:[[1,2,9,.35,21.87]]}};
  for(const h of [example,...selected.filter(h=>h.lidar!.parapets)]){
    for(const detail of [0,1,2] as const) {
      const kit=new MeshKit(); buildHouse(kit,h,2026,detail);
      const stone=kit.finish().get('stone')!.getAttribute('position');
      for(const [i,start,end,offset,height] of h.lidar!.parapets!){
        const [x,z]=h.outline![i],[a,b]=h.outline![(i+1)%h.outline!.length];
        const len=Math.hypot(a-x,b-z),u=(a-x)/len,v=(b-z)/len;
        const hits=[];
        for(let k=0;k<stone.count;k++){
          const dx=stone.getX(k)-x,dz=stone.getZ(k)-z;
          if(Math.abs(stone.getY(k)-height)<.002 && Math.abs(dx*v-dz*u-offset)<.12) hits.push(dx*u+dz*v);
        }
        for(const target of [start,end])assert.ok(hits.some(t=>Math.abs(t-target)<.002),String(h.seed));
      }
    }
  }
});
