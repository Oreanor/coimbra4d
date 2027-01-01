import type { P } from './city.ts';
import { plan } from './surveyKit.ts';

// Outlines of Alameda da Conchada that its bodies and its fronts share, ticket 557.
/** The round corner of 1947: three points on a bow from the second corner of the plot to the fourth, over the third. */
export const bow=(o:readonly P[],deep=.8,n=4):P[]=>{ const [a,b]=[o[1],o[3]], l=Math.hypot(b[0]-a[0],b[1]-a[1]), m:P=[(a[0]+b[0])/2,(a[1]+b[1])/2], c=[0,1].map(j=>o.reduce((t,p)=>t+p[j],0)/o.length);
  let out:P=[(b[1]-a[1])/l,(a[0]-b[0])/l]; if((c[0]-m[0])*out[0]+(c[1]-m[1])*out[1]>0) out=[-out[0],-out[1]];
  return Array.from({length:n-1},(_,i)=>{ const t=(i+1)/n, d=deep*4*t*(1-t); return [a[0]+(b[0]-a[0])*t+out[0]*d,a[1]+(b[1]-a[1])*t+out[1]*d]; }); };
/** The tower at the foot of the avenue stands 3.6 m behind the edge of its deck. */
export const south537=(o:readonly P[]):P[]=>{ const s=plan([...o]); return [o[0],s.at(14.4,0),s.at(14.1,24.9),o[3],o[4],o[7]]; };
/** The long block without its galleries. */
export const long269=(o:readonly P[]):P[]=>[o[0],o[1],o[2],o[7]];
