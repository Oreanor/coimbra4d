import type { MeshKit } from '../build.ts';
import { pierce } from './cruzPassages.ts';
import { facade, DOWN } from './medievalKit.ts';
import { flat } from './medievalParts.ts';
import { half, norteLevel, links, norteYear } from './seNorte.ts';

export function cutNorte(kit:MeshKit){
  return pierce(kit,norteYear,0,0,0,links.map(l=>[l.x-1,l.z-half,l.end+.85,l.z+half,l.ceiling] as const));
}

export function drawNorte(kit:MeshKit,ground?:(x:number,z:number)=>number){
  const front=facade(kit,0,0,0,1),back=facade(kit,0,0,0,-1);
  for(const l of links){
    const {x,z,end,ceiling}=l;
    kit.material='stoneOld';
    for(const c of l.cells)front.block(c.start,c.end,68,norteLevel(l,c.i,ground),z-half,z+half);
    kit.material='plaster';
    front.panel(x,end,68,ceiling,z-half);
    back.panel(-end,-x,68,ceiling,-z-half);
    flat(kit,[x,z-half,end,z+half],ceiling,DOWN);
    kit.material='stone';
    const portal=facade(kit,end+.12,z,1,0);
    for(const a of [-half-.15,half])portal.block(a,a+.15,71,ceiling,-.37,.05);
    portal.block(-half-.15,half+.15,ceiling,ceiling+.18,-.37,.05);
  }
}
