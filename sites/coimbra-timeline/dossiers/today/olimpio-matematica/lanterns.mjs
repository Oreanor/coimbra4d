import {sheets,kitFor} from '../corpo-luz/rise/check.mjs';
import {MeshKit,frameOf} from '../../../../../lib/town/build.ts';
import {plainRange} from '../../../../../lib/town/monuments/sofia.ts';
import {gunzipSync} from 'node:zlib';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const town=JSON.parse(gunzipSync(fs.readFileSync('public/today/town.json.gz')));
const hosp=town.monuments.find(m=>m.id==='enfermaria-de-santa-cruz');
const near=town.houses.filter(h=>h.at[0]>-172 && h.at[0]<-62 && Math.abs(h.at[1]+297)<29);
function make(year,it=hosp,detail=0) {
 const k=new MeshKit();plainRange(k,it,()=>0,detail,year);
 return k;
}
const old=make(1873);
assert.deepEqual(old.parts,make(2026,{...hosp,id:'another-range'}).parts);
const local=frameOf(hosp.at,hosp.turn,hosp.floor);
const vertices=make(2026).parts.get('white');
const tops=new Set();
// The rear wing (Montarroio 901) rises above the lanterns.
for(let j=0;j<vertices.length;j+=6)if(vertices[j+1]>15.97 && vertices[j+1]<16)tops.add(vertices[j].toFixed(1));
assert.equal(tops.size,5);
for(const detail of [0,1,2])for(const a of make(2026,hosp,detail).parts.values())assert.ok(a.every(Number.isFinite));
console.log([...tops],near.map(h=>h.seed));
const meshes=([year,show])=>[
 ...Array.from(make(year).finish(),([m,g])=>[m,g.applyMatrix4(local)]),
 ...(show?kitFor(near).finish():[])
];
await sheets('../../olimpio-matematica/lanterns.png',[
 ['124 · прежняя схема',[2025],[-113,-299],[.2,1],36,107,.56],
 ['124 · 2026',[2026],[-113,-299],[.2,1],36,107,.56],
 ['124 · с соседями',[2026,true],[-113,-299],[0,1],39,115,Math.PI/2],
 ['Западная пара',[2026,true],[-135,-295],[-.83,-.44],41,26,.47],
 ['Средний фонарь',[2026],[-113,-299],[.2,-1],41,14,.34],
 ['Восточная пара',[2026,true],[-89,-304],[.76,.36],42,28,.48]
],330,meshes);
