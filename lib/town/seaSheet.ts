import { Vector3 } from 'three';
import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { Front } from './castro479.ts';
import { d } from './flores483.ts';

// A front written with its heights over the sea, as they come off a panorama and the laser. Houses of several streets share it.

/** Height of the first roof over the middle of the street wall. */
export const head=(h:House,k=0)=>{ const c=h.lidar?.compound, r=h.outline!, p=r[k], q=r[(k+1)%r.length]; if(!c) return undefined;
  const x=(p[0]+q[0])/2-r[0][0], z=(p[1]+q[1])/2-r[0][1]; return Math.min(...c.groups[0].map(i=>c.slopes[i][2]+c.slopes[i][0]*x+c.slopes[i][1]*z)); };
export type Wall=ReturnType<Parameters<NonNullable<Front['draw']>>[0]['side']>;
export type Draw=(x:{kit:MeshKit;f:Wall;v:(sea:number)=>number;detail:number;side:(k:number)=>Wall})=>void;
/** Floors and openings given over the sea, cut into storeys from the ground floor of the house. Rails too count from the left end. */
export const sheet=(h:House,levels:number[],rows:Record<number,Hole[]>,look:Partial<Look>,draw?:Draw,more:Partial<Front>={},street=0):Front=>{
  const r=h.outline!, top=head(h,street); if(top) levels=[...levels.slice(0,-1),top];
  const from=[h.floor,...levels], floors=levels.map((y,i)=>y-from[i]);
  const half=(k:number)=>{ const a=r[k],b=r[(k+1)%r.length]; return a && b ? Math.hypot(b[0]-a[0],b[1]-a[1])/2 : 0; };
  return {floors,look,rows:Object.fromEntries(Object.entries(rows).map(([k,all])=>[k,floors.map((_,i)=>
    [...all].sort((p,q)=>p.u-q.u).filter(o=>i===0 ? o.y1<=from[1] : o.y0>=from[i] && o.y1<=from[i+1])
      .map(o=>({...o,...(o.rail && {rail:[o.rail[0]-half(+k),o.rail[1]-half(+k)] as [number,number]}),y0:(o.pane==='door' && !o.raisedEntry) || o.y0<=from[i] ? 0 : o.y0-from[i],y1:o.y1-from[i]})))])),
    ...(draw && {// The storeys as they stand: the house may stretch them to its eave.
      draw:({kit,side,levels:at,detail})=>draw({kit,side,f:whole(kit,side(street)),v:s=>{ let i=0; while(i<floors.length-1 && s>=levels[i]) i++; return at[i]+s-from[i]; },detail})}),...more};
};
export const door=(u:number,half:number,top:number,more:Partial<Hole>={}):Hole=>({...d(u,half,top),y0:-99,...more});
/** A block away from the wall is seen from behind as well: the parapet of a gallery, a rail. */
export const whole=(kit:MeshKit,f:Wall):Wall=>({...f,block:(a,b,y0,y1,d0,d1)=>{ f.block(a,b,y0,y1,d0,d1); if(d0<.2) return;
  const at=(u:number,y:number)=>{ const [x,z]=f.point(u,d0); return new Vector3(x,y,z); }; kit.quad(at(a,y0),at(b,y0),at(b,y1),at(a,y1),new Vector3(-f.n[0],0,-f.n[1])); }});
