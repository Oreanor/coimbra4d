import type { House, P, CompoundRoof } from './city.ts';
import type { Look } from './houses.ts';

// Rua João Cabreira. The return of 1650 covers the last 3.32 m
// of the rear of 2677. Both window rows are generated from the centre.
export function cabreiraRear(h: House, look: Look): Look {
  const spur=h.seed===397961512 && h.outline?.length===6;
  if (!spur && !(h.seed===325252343 && h.outline?.length===4)) return look;
  return {...look,holes(s,i,l) {
    const row=look.holes(s,i,l);
    if (s.edge!==2) return row;
    return spur ? [] : row.filter(o=>o.u+o.half+.14<l/2-3.32);
  }};
}

// Slopes relative to the recessed top floor, not the street cornice.
export function cabreiraAttic(h: House, r: P[]): CompoundRoof|undefined {
  if (h.seed!==1793117629 || r.length!==4 ||
    Math.hypot(r[0][0]+393.381,r[0][1]+252.919)>.01) return;
  return {slopes:[[.302,-.379,31.15],[-.305,.354,33.74]],groups:[[0,1]]};
}
