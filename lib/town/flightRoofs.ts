/** Reviewed 2026 roof volumes. Keep the observations tied to the supporting roof. */
import { onFloor } from './sameFloor.ts';
import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import type { CompoundRoof, House, P, RoofPanel } from './city.ts';
import { flights } from './flightRoofData.ts';

export type Volume = {
  kind: 'dormer' | 'stack' | 'addition';
  front: P; inward: P; half: number; depth: number; top: number;
};
export type Survey = {
  seed: number; outline: readonly P[]; floor: number; floors: number;
  base: string; volumes: Volume[]; eaves?: number; pitch?: number; parallelEaves?: boolean;
};

const bySeed = new Map<number,Survey>(flights.map(row => [row.seed,row]));

export function flightRoof(h: House, year: number): Survey | undefined {
  if (year!==2026) return;
  const row=bySeed.get(h.seed);
  if (!row || h.streetWalls || h.courts || !onFloor(h,row.floor) || h.floors!==row.floors ||
      JSON.stringify(h.outline)!==JSON.stringify(row.outline)) return;
  // Do not duplicate details when a different roof or front is measured.
  if (JSON.stringify([h.front??null,h.lidar??null])===row.base) return row;
}

/** Walls extend slightly into the supporting tiles. The original eaves and
 * valleys remain continuous, with the cap and window above the local surface. */
export function addFlightVolumes(kit: MeshKit, row: Survey, eaves: number,
  height: (x:number,z:number)=>number, detail: number) {
  for (const {kind,front:[x,z],inward:[nx,nz],half:w,depth:d,top} of row.volumes) {
    const f=facade(kit,x,z,-nx,-nz);
    const level=(u:number,v:number)=>{
      const p=f.at(u,0,v);
      return eaves+height(p.x,p.z);
    };
    const window=kind==='dormer';
    const peak=window ? Math.min(.38,w*.42) : 0;
    const lip=top-peak;
    const sill=Math.max(level(-w,0),level(0,0),level(w,0))+.12;
    if (lip-sill<(window ? .49 : .08) || Math.min(level(-w,0),level(w,0))<top-4) continue;
    const bottom=Math.min(level(-w,-d),level(w,-d),level(-w,0),level(w,0))-.12;
    const rear=f.out.clone().negate();
    kit.material='white';
    f.block(-w,w,bottom,lip,-d,0);
    kit.quad(f.at(-w,bottom,-d),f.at(w,bottom,-d),f.at(w,lip,-d),f.at(-w,lip,-d),rear);
    if (window) {
      kit.tri(f.at(-w,lip,0),f.at(w,lip,0),f.at(0,top,0),f.out);
      kit.tri(f.at(-w,lip,-d),f.at(w,lip,-d),f.at(0,top,-d),rear);
      for (const sign of [-1,1]) {
        const a=sign*(w+.07);
        kit.material='tile';
        kit.quad(f.at(a,lip-.03,.09),f.at(0,top,.09),f.at(0,top,-d),f.at(a,lip-.03,-d),v3(0,1,0));
      }
      const foot=Math.max(sill,lip-1.23);
      kit.material='glass';
      f.panel(-w*.68,w*.68,foot,lip-.09,.02);
      if (detail===0) {
        kit.material='white';
        f.panel(-.03,.03,foot,lip-.08,.035);
        f.block(-w*.78,w*.78,foot-.045,foot+.02,0,.09);
      }
    } else {
      kit.material='stone';
      f.block(-w-.035,w+.035,top-.11,top+.015,-d-.035,.035);
      kit.quad(f.at(-w-.035,top-.11,-d-.035),f.at(w+.035,top-.11,-d-.035),
        f.at(w+.035,top+.015,-d-.035),f.at(-w-.035,top+.015,-d-.035),rear);
    }
  }
}

// Pátio da Inquisição 698. The matched flight already supplies both stacks
// together with the original LiDAR cap. Decorate the render copy only.
export function inquisitionLights(flight: Survey | undefined, roof: CompoundRoof | undefined) {
  if (flight?.seed!==553184367 || !roof || roof.panels?.length) return roof;
  const panel=(x:number,z:number,u:number,v:number,w=.96,d=.56):RoofPanel=>{
    const across:P=[u*w,v*w], up:P=[-v*d,u*d];
    return {kind:'skylight',corner:[x-(across[0]+up[0])/2,z-(across[1]+up[1])/2],across,up};
  };
  return {...roof,panels:[
    panel(-248.1,-346.6,.82,-.57),panel(-246.4,-344.2,.82,-.57),
    panel(-244.7,-340.4,.96,.28),panel(-245.8,-337.6,.96,.28),
    panel(-246.3,-335.7,.96,.28),panel(-247,-333.1,.96,.28),
    panel(-238.5,-335.1,.9,.43),panel(-239.4,-332.7,.9,.43),
    panel(-240.9,-330.2,.9,.43),panel(-245.6,-347.7,.82,-.57,1.64,.98),
  ]};
}
