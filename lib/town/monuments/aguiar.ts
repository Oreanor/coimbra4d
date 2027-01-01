import { v3, type MeshKit, type V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Builder } from '../build.ts';
import { aguiarCast } from './aguiarCast.ts';
import { fence, pedestal, plate, simpleFence } from './aguiarPedestal.ts';
import { multipartCast } from './bronze.ts';

// Costa Mota's Aguiar in its round bed. Heights are told from the paving under
// the middle, all measured together in portugal-796, -266, -645 and the front
// of 2020 and set over the LiDAR. See dossiers/aguiar-celas.md.
const cast = multipartCast(aguiarCast);
/** Until about then the bed was half as wide again, with a mosaic round it (portugal-290, 1933): that one is in portagemIsland.ts. By 1950 it was as it is now. */
export const WIDE_BED = 1945;
const HALF = 2.36, SOLE = 7.06, KERB = 5.1, UP = v3(0,1,0);

/** Rings round the middle, each with its own height at every turn. */
function rings(kit: MeshKit, n: number, z: number, rows: [number, (a: number)=>number][], out: (a: number)=>V3) {
  const p=(i: number, [r,h]: [number, (a: number)=>number])=>{ const a=i%n/n*2*Math.PI; return v3(r*Math.sin(a),h(a),z+r*Math.cos(a)); };
  for (let j=0;j<rows.length-1;j++) for (let i=0;i<n;i++)
    kit.quad(p(i,rows[j]),p(i+1,rows[j]),p(i+1,rows[j+1]),p(i,rows[j+1]),out((i+.5)/n*2*Math.PI));
}

export const aguiar: Builder = (kit, _it, ground, detail, year) => {
  const z=-HALF, n=[70,35,14][detail];
  const land=(a: number)=>ground(KERB*Math.sin(a),z+KERB*Math.cos(a));
  const kerb=(a: number)=>land(a)+.13, radial=(a: number)=>v3(Math.sin(a),0,Math.cos(a));
  if (year>=WIDE_BED) {
  kit.material='kerb';
  rings(kit,n,z,[[KERB,a=>land(a)-.5],[KERB,kerb]],radial);
  rings(kit,n,z,[[KERB,kerb],[4.82,kerb]],()=>UP);
  kit.material='lawn';
  const bed=(t: number)=>(a: number)=>kerb(a)-.03+(.62-kerb(a))*t;
  rings(kit,n,z,[[4.83,bed(0)],[4.6,bed(.36)],[3.9,bed(.68)],[3.2,bed(.95)],[2.1,bed(1)]],()=>UP);
  }
  pedestal(kit,z,detail);
  // By Gonçalves and Conceição, 1913. It still stood in 2020.
  kit.material='iron';
  if (year<WIDE_BED) {}
  else if (!detail) fence(kit,z,4.96,kerb);
  else if (detail===1) simpleFence(kit,z,4.96,kerb);
  const metal=year<1954 ? 'bronze' : 'bronzePatina';
  kit.material=metal;
  plate(kit,z);
  cast(kit,v3(0,SOLE,z),detail,metal);
};
