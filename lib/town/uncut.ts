import type { House, P } from './city.ts';
import type { Look } from './houses.ts';

/** Supposed windows on walls nobody has seen, cut by a neighbour or standing just at the edge of its roof: the bay is left blank. The middle of each on the map. */
export const uncut=(h:House,look:Look,cut:Record<number,readonly P[]>):Look=>{
  const at=cut[h.seed], holes=look.holes; if(!at) return look;
  return {...look,holes:(s,i,l)=>holes(s,i,l).filter(o=>{ const v=s.f.at(o.u,0,0); return !at.some(([x,z])=>Math.hypot(v.x-x,v.z-z)<.35); })};
};
