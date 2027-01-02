import {drawnGround,groundOf} from '../../../../scripts/town/ground.mjs';
import {collegeCuts} from '../../../../lib/town/monuments/collegeLevels.ts';
import {inCut} from '../../../../lib/town/groundCut.ts';
import {access,treads} from '../../../../lib/town/monuments/altaAccess.ts';
import assert from 'node:assert/strict';
const land=drawnGround(await groundOf('public/y1934/dem/14',2600)),a=271.8*Math.PI/180;
const world=(x,z)=>[-132.9-x*Math.cos(a)+z*Math.sin(a),35.4-x*Math.sin(a)-z*Math.cos(a)];
const rows=access('se-velha',1934).flatMap(treads);
for(const [lo,hi] of [[0,8],[8,14.55],[14.55,16.9]]){
 let peak=-Infinity,seen=-Infinity,n=0,l=Infinity,r=-Infinity;
 for(let i=0;i<Math.round((hi-lo)*100);i++)for(let j=0;j<51;j++){
  const x=lo+(i+.5)*.01,z=-17.6+(j-25)*.05;
  const [X,Z]=world(x,z),g=land(X,Z);
  const step=rows.find(({box:[u,t,v,b]})=>x>=u&&x<=v&&z>=t&&z<=b);
  const delta=g-63.9-step.level;
  peak=Math.max(peak,delta);
  if(delta>0){
   n++;l=Math.min(l,x);r=Math.max(r,x);
   if(!collegeCuts.some(c=>inCut(c,X,Z,g,1934)))seen=Math.max(seen,delta);
  }
 }
 console.log(lo,hi,{peak,n,l,r,seen});
 assert.equal(seen,-Infinity);
}
