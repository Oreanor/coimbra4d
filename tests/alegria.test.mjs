import test from 'node:test';
import assert from 'node:assert/strict';
import {readOutlines} from '../scripts/town/outlines.mjs';
import {alegriaRoofs} from '../scripts/town/alegria.mjs';

const area=ring=>Math.abs(ring.reduce((sum,[x,z],i)=>{
  const [a,b]=ring[(i+1)%ring.length];
  return sum+x*b-z*a;
},0))/2;

test('Alegria retains both the lower count and the upper entrance',()=>{
  const plots=readOutlines().slice();
  plots[1021]={...plots[1021],on:'behind-the-houses-of-avenida-emidio-navarro-under-couraca-estrela',seen:{down:4}};
  alegriaRoofs(plots);
  assert.deepEqual(plots[1021].seen,{down:4,up:2});
  assert.equal(plots[1021].front.profile.measured.lowerStoreys,2);
  assert.deepEqual(plots[236].front.profile.measured.outline.slice(0,2),[[53.5,440.3],[69.9,472.3]]);
  assert.equal(plots[236].front.profile.measured.roof.finish,'tile');
  assert.equal(plots[266].front.profile.measured.roof.caps.filter(c=>c.dormer).length,7);
  for (const id of [102,2844,7414,5464]) {
    const plot=plots[id],parts=plot.front.profile.parts;
    assert.ok(Math.abs(area(plot.ring)-parts.reduce((sum,p)=>sum+area(p.ring),0))<1e-6);
    for(const part of parts)assert.equal(part.ring.length,part.edges.length);
  }
});

test('Alegria does not overwrite later observations or changed outlines',()=>{
  const plots=readOutlines().slice();
  const house=plots[2054];
  for (const change of [{seen:{up:5}},{front:{from:2026}},{edge:2},{ring:house.ring.slice(1)}]) {
    const newer={...house,...change};
    plots[2054]=newer;
    alegriaRoofs(plots);
    assert.equal(plots[2054],newer);
  }
});
