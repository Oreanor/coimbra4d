import type { P } from './city.ts';
import { turned } from './surveyKit.ts';

// Ground plans of ticket 1278, off the air photograph of 2025, give or take 0.5 m: the map has no outline of these four.
// Each has its own axes: `u` along the street from the south-west, `v` across it from the north-west wall. Metres.
type Axes = (u:number,v:number)=>P;
const axes=(x:number,z:number,c:number,s:number):Axes=>(u,v)=>[x+c*u+s*v,z-s*u+c*v];
export const A=axes(-1279.1,235.55,.8,.6), B=axes(-1238,294.2,.815,.58), C=axes(-1212,329.6,.779,.626), D=axes(-1258.3,354.2,.812,.583);
const ring=(at:Axes,list:readonly (readonly [number,number])[]):P[]=>list.map(([u,v])=>{ const [x,z]=at(u,v); return [Math.round(x*100)/100,Math.round(z*100)/100]; });
/** A box on the axes of one of them, the way caps and masses want it. */
export const box=(at:Axes,u0:number,u1:number,v0:number,v1:number):P[]=>turned([at(u0,v0),at(u1,v0),at(u1,v1),at(u0,v1)]);

// From the left end of the street front, seen from outside. B looks to Rua Carminé Nobre with its south-east wall, the rest with the north-west one.
export const ringA=ring(A,[[24.6,0],[2.9,0],[2.9,6],[0,6],[0,12.5],[24.6,12.5]]);
export const ringB=ring(B,[[0,14.7],[27,14.7],[27,0],[0,0]]);
export const ringC=ring(C,[[26,0],[0,0],[0,12.8],[26,12.8]]);
export const ringD=ring(D,[[25.5,0],[0,0],[0,11.5],[12.8,11.5],[12.8,19.5],[39.3,19.5],[39.3,7.4],[25.5,7.4]]);
/** D is two blocks side by side: the one on the street is a floor higher. */
const joint=ring(D,[[25.5,11.5]])[0];
export const highD=(o:readonly P[]):P[]=>[o[0],o[1],o[2],o[3],joint,o[7]], lowD=(o:readonly P[]):P[]=>[o[3],o[4],o[5],o[6],o[7],joint];
