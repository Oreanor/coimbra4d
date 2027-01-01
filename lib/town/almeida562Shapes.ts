import { Vector3 } from 'three';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { Wall } from './vieira523.ts';

/** A flat shape seen from above, its corners [along the wall, out from it], from one height to another. */
export const hull=(kit:MeshKit,f:Wall,plan:readonly (readonly [number,number])[],y0:number,y1:number)=>{
  const ring=(y:number)=>plan.map(([u,d])=>{ const [x,z]=f.point(u,d); return new Vector3(x,y,z); });
  kit.loft(ring(y0),ring(y1),[true,true]);
};
