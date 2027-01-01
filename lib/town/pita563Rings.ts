import type { P } from './city.ts';
import { inset, plan } from './surveyKit.ts';

// Outlines that the bodies and the fronts of ticket 563 share.
/** Lote 13 with the porch of its stairs cut out of the front. */
export const walls557=(o:readonly P[]):P[]=>{ const s=plan([...o]); return [o[0],s.at(13.3,0),s.at(13.3,3.4),s.at(15.2,3.4),s.at(15.2,0),...o.slice(1)]; };
/** Its top floor, off the laser and moved a metre east to the outline of the map. */
export const head557:P[]=[[-1230.5,231.5],[-1227,236.8],[-1222.5,239.5],[-1217.4,235.8],[-1217.4,232],[-1216.5,225],[-1226,224.8],[-1230,227]];
export const lantern557:P=[-1225.2,228], lantern512:P=[-1205.5,257];
/** 755: the block, a metre deep step where the brick begins, the terrace on the valley side, the head of the stairs. */
export const body755=(o:readonly P[])=>{ const a=plan([...o],3), b=plan([...o],4), c=plan([...o],6), corner:P=[-1229.2,260.34], back=c.at(c.l-1.4,0);
  return {main:[corner,o[2],o[3],a.at(11.6,0),a.at(11.6,1),b.at(1,0),o[5],o[6],back] as P[],strip:[corner,back,o[7],o[0],o[1],o[2]] as P[],lift:a.box(12.3,18.5,1.1,8.3)}; };
export const head512=(o:readonly P[]):P[]=>[o[4],o[5],[-1212.6,247.7],[-1210.5,252.5],[-1199,252],[-1198.4,246]];
/** The roofed way between the two, a low rim on both sides of it. */
export const passage1197:P[]=[[-1194.8,222.2],[-1190.9,222.6],[-1190.2,226.2],[-1196.4,231.2],[-1199.7,228.3],[-1195.2,224.4]];
export const heads1197:readonly (readonly [P[],number])[]=[[[[-1201.3,219.8],[-1191,219.8],[-1189.3,224],[-1189,228.3],[-1198.5,228.3],[-1201.1,226]],82.4],[[[-1198.5,228.3],[-1189,228.3],[-1189.2,233],[-1190.5,236],[-1196.7,233.9],[-1196.7,231]],82.4],[passage1197,82.65]];
/** Terraces outside the bow of 1197: the floor of each and the closed front on its edge. */
export const terraces1197=(o:readonly P[])=>([[1.5,[76.75]],[2.8,[73.8,70.85,67.9]]] as const).map(([out,tops])=>{ const on=(d:number)=>inset([...o],o.map((_,k)=>k>0 && k<5 ? -d : 0)), far=on(out), near=on(out-.15), k4=[1,2,3,4];
  return {tops,floors:k4.map(k=>[o[k],o[k+1],far[k+1],far[k]] as P[]),rim:k4.map(k=>[near[k],near[k+1],far[k+1],far[k]] as P[])}; });
export const north336=(o:readonly P[]):P[]=>o.slice(2,7), south336=(o:readonly P[]):P[]=>[o[0],o[1],o[2],o[6],o[7]];
/** Head of the stairs of 336, square to the blocks. */
export const stairs336:P[]=([[-3,-2.3],[3,-2.3],[3,2.3],[-3,2.3]] as const).map(([a,b])=>[-1258.4+.82*a+.572*b,326.2-.572*a+.82*b]);
export const court2683=(o:readonly P[])=>({n:[o[2],o[3],o[4],o[5],o[6],o[1]] as P[],s:[o[0],o[1],o[6],o[7]] as P[]});
