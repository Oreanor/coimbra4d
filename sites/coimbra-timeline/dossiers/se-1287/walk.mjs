import {Solids} from '../../../../lib/town/solids.ts';
import {toLngLat} from '../../../../lib/town/coordinates.ts';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {drawnGround,groundOf} from '../../../../scripts/town/ground.mjs';
const all=JSON.parse(readFileSync('data/monuments.json'));
for(const year of [1395,1500,1570,1660,1777,1873,1934,1960,2026]){
 const monuments=all.filter(m=>m.site==='se-velha'&&m.from<=year&&(!m.to||m.to>year)&&m.floor!=null);
 const church=monuments.find(m=>m.id==='se-velha');
 const s=new Solids({year,houses:[],walls:[],monuments}), ground=process.argv.includes('--land')?
  drawnGround(await groundOf((year===1960?'tmp/y1960/land4/y1960':year===2026?'public/today':'public/y'+year)+'/dem/14',2600)):
  ()=>63.9;
 const a=church.turn*Math.PI/180,v=year<1939?-17.6:-30.8;
 let feet=64.2,worst=0;
 for(let i=0;i<=400;i++){
  const u=7.6+(200-Math.abs(200-i))*.05;
  const x=church.at[0]-u*Math.cos(a)+v*Math.sin(a),z=church.at[1]-u*Math.sin(a)-v*Math.cos(a);
  const h=s.cloisterFloor(x,z,feet+1.7)??s.raisedFloor(x,z,ground(x,z),ground);
  const id=[year,u,h,feet].join(' ');
  worst=Math.max(worst,Math.abs(h-feet));
  assert.ok(h!=null&&Math.abs(h-feet)<.19,id);
  assert.equal(s.blocked(toLngLat(x,z),h+1.7,ground),false,id);
  assert.equal(s.verticalStop(toLngLat(x,z),feet+1.7,h+1.7,ground),h+1.7,id);
  if(i===200)assert.ok(Math.abs(h-67.72)<.01,id);
  feet=h;
 }
 console.log(year,'401 samples, max step',worst.toFixed(3));
}


