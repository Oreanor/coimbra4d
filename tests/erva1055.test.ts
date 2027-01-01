import assert from 'node:assert/strict';
import { slopesOf } from './roofTop.ts';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import type { House, P } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { erva1055Seeds, erva1934Plot } from '../lib/town/erva1055.ts';
import { middle } from '../scripts/town/outlines.mjs';
import { outlineSeed } from '../scripts/town/plots.mjs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

// Terreiro da Erva in 1934: three fronts that still stand and the row pulled down since (tickets 1055 and 1061).
type Gone = { id:string; from:number; to:number; floors:number; kind:House['kind']; outline:P[] };
const slice=JSON.parse(gunzipSync(readFileSync('public/y1934/town.json.gz')).toString()).houses as House[];
const gone=(JSON.parse(readFileSync('data/gone-houses.json','utf8')) as Gone[]).filter(g=>g.id.startsWith('erva-') && g.floors);
/** A house of the list as scripts/town/plots.mjs puts it on the ground. */
const stand=({floors,kind,outline}:Gone):House=>{
  const [a,b]=outline,w=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/w,nz=(b[0]-a[0])/w,seed=outlineSeed(middle(outline) as [number, number]);
  return slice.find(h=>h.seed===seed) ?? {at:[(a[0]+b[0])/2,(a[1]+b[1])/2],turn:Math.atan2(nx,-nz)*180/Math.PI,w,d:Math.max(...outline.map(p=>(a[0]-p[0])*nx+(a[1]-p[1])*nz)),floor:19.05,foot:18.82,floors,seed,kind,outline} as House;
};
const of=(id:string)=>stand(gone.find(g=>g.id===id)!), old=(seed:number)=>slice.find(h=>h.seed===seed)!;
const counts=(h:House,k:number)=>openings(new MeshKit(),h,1934).find(w=>w.k===k)!.floors.map(a=>a.length);
const top=(h:House,detail:0|1|2)=>{ const kit=new MeshKit();buildHouse(kit,h,1934,detail);
  return Math.max(...slopesOf(kit).map(g=>{ const p=g.getAttribute('position');let y=-Infinity;for(let i=0;i<p.count;i++) { assert.ok(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)));y=Math.max(y,p.getY(i)); } return y; })); };

test('the fronts have the openings of the flood photograph, floor by floor',()=>{
  assert.deepEqual(counts(old(1583332343),0),[4,4,4]);
  assert.deepEqual(counts(old(1132918005),2),[4,4,4,4]);
  assert.deepEqual(counts(old(1927744258),2),[3,3,3]);
  assert.deepEqual(counts(of('erva-row-tall'),0),[4,4,4]);
  assert.deepEqual(['west','middle','east'].map(n=>counts(of('erva-row-'+n),0)),[[3,3],[4,4],[3,3]]);
  assert.deepEqual(counts(of('erva-corner-house'),0),[2,4]);
});

test('every front has its house, and the ridges stand where the photograph has them',()=>{
  const seeds=new Set([...gone.map(g=>stand(g).seed),1583332343,1132918005,1927744258]);
  for(const s of erva1055Seeds) assert.ok(seeds.has(s),String(s));
  for(const [h,y] of [[old(1583332343),34.7],[old(1132918005),32.2],[of('erva-row-tall'),33.7],[of('erva-row-west'),27.8],[of('erva-row-middle'),27.8],[of('erva-row-east'),27.8]] as const)
    for(const detail of [0,1,2] as const) assert.ok(Math.abs(top(h,detail)-y)<.45,`${h.seed} ${detail}: ${top(h,detail).toFixed(2)}`);
  for(const detail of [0,1,2] as const) top(of('erva-corner-house'),detail);
});

test('the fronts of today are left alone, and a plot is laid once only',()=>{
  for(const s of [1583332343,1132918005,1927744258]) { const once=erva1934Plot(old(s));assert.deepEqual(erva1934Plot(once),once); }
  const today=JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses as House[];
  for(const h of today) if(erva1055Seeds.includes(h.seed) && h.lidar) assert.equal(erva1934Plot(h),h);
  // Once 1934 is built again no made-up house stands before nº 1958.
  if(slice.some(h=>h.seed===2116006535)) assert.ok(!slice.some(h=>h.seed===1397878916));
});
