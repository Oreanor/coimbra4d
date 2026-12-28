// Recompute the shared wall corrections from the original 315 cases, not from
// the number of warnings in the latest report. Run after building both snapshots.
// node --experimental-strip-types scripts/town/solveMedieval.mjs [--write]
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { readTown } from './studyPlans.mjs';
import { area } from './outlines.mjs';
import { footOf } from './widths.mjs';
import { footprint, sharedArea, samePlan } from './plotCheck1500.mjs';
import { originalHouse } from './medievalWalls.mjs';

const seeds = new Set(readFileSync('sites/catalog/facts/coimbra-1185-1500-315-before.tsv', 'utf8')
  .trimEnd().split(/\r?\n/).slice(1).filter(r => r.includes('контакт соседей')).map(r => +r.split('\t')[2]));
const snapshots = ['kingdom', 'y1500'].map(id => {
  const town = readTown(id);
  const houses = town.houses.map(h => originalHouse(h, town.year));
  return new Map(houses.map(h => [h.seed, { h, ring: footOf(h), box: footprint(h) }]));
});
const [first, last] = snapshots;
// Preserve 1000, divisions, mergers and the identity of an otherwise unrelated house.
const adjustable = new Set([...seeds].filter(id => !first.get(id).h.plot1000 && samePlan(first.get(id).h, last.get(id)?.h)));
const length = (p, q) => Math.hypot(p[0]-q[0], p[1]-q[1]);
const dot = (p, n) => p[0]*n[0] + p[1]*n[1];
const edges = r => r.map((p,i) => [p, r[(i+1)%r.length]]);
const normal = ([p,q]) => [(p[1]-q[1])/length(p,q), (q[0]-p[0])/length(p,q)];
const neg = n => [-n[0], -n[1]];
const turn = (p, q, r) => (q[0]-p[0])*(r[1]-q[1])-(q[1]-p[1])*(r[0]-q[0]);
const round = v => Math.round(v*100000)/100000;
const shape = ring => footprint({ outline: ring });
const cost = (a,b) => a.reduce((s,p,i) => s + length(p,b[i])**2 * (i<2 ? 40 : 1),0);

// Retain the same number and order of wall corners. If a corner must retreat,
// prefer to slide it along the front. Recheck the entire new polygon, including
// the recessed corners, rather than assuming convexity.
function trim(a, n, limit, corner) {
  const r = a.ring, l = r.length;
  const delta = r.map(p => dot(p,n)-limit);
  if (Math.max(...delta) < 1e-8) return { ring:r, box:a.box, score:0 };
  if (!adjustable.has(a.h.seed)) return null;
  const old = footOf(a.h);
  const ring = r.map((p,i) => {
    if (delta[i] <= 0 || (corner!=null && i!==corner)) return p;
    // At a rear corner, an orthogonal projection can protrude past an oblique
    // back wall. Instead slide the corner to its intersection with the cut.
    const prev=(i+l-1)%l, next=(i+1)%l;
    const k = i<2 ? 1-i : delta[prev]<delta[next] ? prev : next;
    if (delta[k] < -1e-6) {
      const t = delta[i]/(delta[i]-delta[k]);
      return p.map((c,j) => round(c + (r[k][j]-c)*t));
    }
    return p.map((c,j) => round(c - delta[i]*n[j]));
  });
  const loss = 1 - area(ring)/area(old);
  if (loss < -1e-7 || loss > .05) return null;
  for (const [i,p] of ring.entries()) {
    const j=(i+1)%l, k=(i+2)%l;
    if (length(p, old[i]) > (i<2 ? .12 : .60) || length(p,ring[j]) < .4
      || turn(p,ring[j],ring[k]) * turn(old[i],old[j],old[k]) <= 0) return null;
  }
  if (length(ring[0],ring[1]) < 2.6) return null;
  const box = shape(ring);
  const outside = Math.abs(area(ring))-sharedArea(box, a.box);
  if (outside > .0002) return null;
  return {ring,box,score:cost(r,ring)+loss*2};
}

// A wall of either house or an intermediate direction through the joint.
// When trimming cannot separate both polygons, leave the pair for inspection.
function solve(a,b) {
  let best;
  const na=edges(a.ring).map(normal), nb=edges(b.ring).map(e => neg(normal(e)));
  const axes=[...na,...nb];
  for (const x of na) for (const y of nb) if (dot(x,y) > .85) {
    for (const t of [.25,.5,.75]) {
      const v=x.map((c,i) => c*(1-t)+y[i]*t);
      axes.push(v.map(c => c/Math.hypot(...v)));
    }
  }
  for(const n of axes) {
    const aa=a.ring.map(p=>dot(p,n)), bb=b.ring.map(p=>dot(p,n));
    const lo=Math.min(...bb), hi=Math.max(...aa);
    if (hi-lo > 1.2) continue;
    const cuts=new Set([hi,lo,(lo+hi)/2,...aa.filter(x=>x>lo),...bb.filter(x=>x<hi)]);
    for (const c of cuts) {
      const left=trim(a,n,c);
      if (!left) continue;
      const right=trim(b,neg(n),-c);
      if (!right || sharedArea(left.box,right.box)>.0002) continue;
      const score=left.score+right.score;
      if (!best || score<best.score) best={left,right,score};
    }
  }
  // A return at a courtyard can make the houses interlock. One recess then
  // needs a local correction, not a cut through the entire neighbouring wing.
  if (!best) for (const [move, fixed] of [[a,b],[b,a]]) {
    if (!adjustable.has(move.h.seed)) continue;
    for (const edge of edges(fixed.ring)) {
      const axis=normal(edge);
      for (const n of [axis,neg(axis)]) {
        const c=dot(edge[0],n);
        for (const [i,p] of move.ring.entries()) {
          if (dot(p,n)-c<=0 || dot(p,n)-c>.60) continue;
          const part=trim(move,n,c,i);
          if (!part || sharedArea(part.box,fixed.box)>.0002 || part.score>=(best?.score??Infinity)) continue;
          const keep={ring:fixed.ring,box:fixed.box,score:0};
          best=move===a?{left:part,right:keep,score:part.score}:{left:keep,right:part,score:part.score};
        }
      }
    }
  }
  return best;
}
const contacts=[];
for(const group of snapshots) for(const key of seeds) {
  const a=group.get(key);
  if (!a) continue;
  for(const [id,b] of group) {
    if (id===key || (id<key && seeds.has(id))) continue;
    const m=sharedArea(a.box,b.box);
    if (+m.toFixed(2)>.01) contacts.push({a,b,m});
  }
}
const changed=new Set();
for(const {a,b} of contacts.sort((p,q)=>q.m-p.m)) {
  if(sharedArea(a.box,b.box)<.0002) continue;
  const solution=solve(a,b);
  if (!solution) continue;
  for (const [it,part] of [[a,solution.left],[b,solution.right]]) if (part.score>0) {
    changed.add(it.h.seed);
    for(const group of snapshots) Object.assign(group.get(it.h.seed), {ring:part.ring,box:part.box});
  }
}
// At these two junctions the shorter house ends inside the long one.
// Follow the end wall back out to the side wall. Do not extend the
// entire dividing wall to the rear or change either street frontage.
const returns = new Map([[1184739859,833913655],[581319753,1890500818]]);
for (const [seed,neighbour] of returns) {
  const a=first.get(seed), b=first.get(neighbour);
  assert.ok(adjustable.has(seed) && adjustable.has(neighbour));
  const [p,,,q]=a.ring, [,shared,v,u]=b.ring;
  assert.deepEqual(p,shared);
  const t=turn(v,u,p)/(turn(v,u,p)-turn(v,u,q));
  const cross=p.map((x,i)=>round(x+t*(q[i]-x)));
  const ring=[...a.ring,cross,v], box=shape(ring);
  assert.ok(a.ring.length===4 && t>0 && t<1 && length(cross,v)>.60 && length(cross,v)<1);
  assert.ok(sharedArea(box,b.box)<.0002 && Math.abs(area(ring)) - sharedArea(box,a.box)<.0002);
  assert.ok(area(ring)/area(a.ring)>.95);
  for (const group of snapshots) {
    assert.ok(!group.get(seed).h.open);
    Object.assign(group.get(seed),{ring,box});
  }
  changed.add(seed);
}
const walls=[...changed].sort((a,b)=>a-b).map(seed=>{
  const {h, ring}=first.get(seed);
  assert.deepEqual(ring,last.get(seed).ring);
  return {seed, before:{at:h.at,w:h.w,d:h.d,turn:h.turn,outline:h.outline}, after:ring, neighbour:returns.get(seed)};
});
const left=contacts.filter(({a,b}) => +sharedArea(a.box,b.box).toFixed(2)>.01);
console.log({contacts:contacts.length,changed:changed.size,left:left.length,flags:new Set(left.flatMap(({a,b})=>[a.h.seed,b.h.seed]).filter(s=>seeds.has(s))).size});
for(const {a,b,m} of left) console.log(a.h.seed,b.h.seed,m.toFixed(3));
if(process.argv.includes('--write')) {
  assert.ok(walls.length);
  writeFileSync('data/medieval-walls.json', '[\n'+walls.map(w=>JSON.stringify(w)).join(',\n')+'\n]\n');
}
