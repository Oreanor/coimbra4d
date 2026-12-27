// Geometry after parcel placement, shared between 1185 and 1500 only. Keep the
// input to the next layout independent of this later correction of the walls.
import { readFileSync } from 'node:fs';
import { drawnGround } from './ground.mjs';
import { samePlan } from './plotCheck1500.mjs';
import { beforeDetail } from './details1500.mjs';
import { footOf } from './widths.mjs';

export const wallChanges = new Map(JSON.parse(readFileSync(new URL('../../data/medieval-walls.json', import.meta.url), 'utf8'))
  .map(p => [p.seed, p]));
export const levelChanges = new Map(JSON.parse(readFileSync(new URL('../../data/medieval-levels.json', import.meta.url), 'utf8'))
  .map(p => [p.year + '/' + p.seed, p]));
const applies = year => year === 1185 || year === 1500;
const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
export function originalHouse(h, year) {
  h = beforeDetail(h,year);
  const level = levelChanges.get(year + '/' + h.seed);
  if (level && h.floor === level.floor) h = { ...h, floor:level.before };
  const change = applies(year) && wallChanges.get(h.seed);
  if (!change || !same(h.outline, change.after)) return h;
  const prior = { ...h, ...change.before };
  if (!change.before.outline) delete prior.outline;
  if (change.neighbour) {
    prior.joined = [false, h.joined[1]];
    delete prior.open;
  }
  return prior;
}

const cm = v => Math.round(v*100)/100;
function adjusted(h, outline, drawn) {
  const old = footOf(h), [p,q] = outline;
  const result = { ...h, outline };
  if (!same(p,old[0]) || !same(q,old[1])) {
    result.at = p.map((c,j) => cm((c+q[j])/2));
    result.w = cm(Math.hypot(p[0]-q[0],p[1]-q[1]));
  }
  const a = h.turn*Math.PI/180, depth = r => Math.max(...r.map(([x,z]) =>
    (h.at[0]-x)*Math.sin(a) - (h.at[1]-z)*Math.cos(a)));
  result.d = cm(h.d + depth(outline) - depth(old));
  return sampleWalls(result,drawn);
}

// The front always runs from point 0 to point 1 of the rendered plan.
// In particular, do not carry old corner elevations over from a rectangle
// whose corners were recorded starting at the other end of the facade.
export function sampleWalls(h, drawn) {
  const outline=footOf(h), n=outline.length;
  const land = outline.map((p,i) => {
    const j = (i+1)%n;
    const at = (u, dist) => {
      const [x,z] = outline[i], dx = outline[j][0]-x, dz = outline[j][1]-z;
      const v = dist/Math.hypot(dx,dz);
      return Math.round((drawn(x+u*dx-v*dz,z+u*dz+v*dx)-h.floor)*10)/10;
    };
    const count=Math.max(1,Math.round(Math.hypot(p[0]-outline[j][0],p[1]-outline[j][1])/2));
    const a=at(0,0), b=at(1,0);
    const samples=Array.from({length:count},(_,k)=>at(k/count,k ? .5 : 0));
    return samples.every((v,k)=>Math.abs(v-a-(b-a)*k/count)<.25) ? a : samples;
  });
  return { ...h, land };
}
export function fitMedievalWalls(houses, year, ground, levels=levelChanges) {
  if (!applies(year)) return houses;
  const drawn = drawnGround(ground);
  return houses.map(h => {
    const c = wallChanges.get(h.seed);
    const result = c && samePlan(c.before,h) ? adjusted(h,c.after,drawn) : h;
    if (result !== h && c.neighbour) {
      result.joined = [true, !!h.joined?.[1]];
      if (!h.joined?.[0]) result.open = [3];
    }
    const level = levels.get(year + '/' + h.seed);
    if (!level || !same(h.at,level.at) || h.floor!==level.before) return result;
    return sampleWalls({...result, floor:level.floor, foot:Math.min(result.foot,level.floor)},drawn);
  });
}
