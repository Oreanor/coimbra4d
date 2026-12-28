import type { Facade } from './medievalKit.ts';
import { turned } from './medievalKit.ts';
import type { Hole } from './medievalParts.ts';

// Botelho & Lencart pp. 778–785, Vaffier 356. Read from outside in.
// The profiles suggest the carved bands. No attempt to identify figures
// on individual capitals or to date the timber leaves.
export function tiagoOrders(f: Facade, opening: Hole, west: boolean) {
  const { kit } = f, { half, spring } = opening, count = west ? 4 : 3;
  const step = west ? .42 : .36, inset = west ? .42 : .4, r = step * .3;
  const keep = kit.material;
  for (let k = 0; k < count; k++) {
    const d = -(k + 1) * step, outer = half - k * inset;
    for (const sign of [-1, 1]) {
      const u = sign * (outer - r * 1.2), p = f.at(u, 0, d + r * 1.2);
      const profile: [number, number][] = [[.19,0],[.19,.18],[.16,.22],[.17,.25],[r,.32]];
      if (west && k !== 3) {
        const courses = [8, 11, 6, 14][k];
        for (let j = 0; j < courses; j++) {
          const y = .34 + j * (spring - .82) / courses;
          profile.push([r,y],[r+.023,y+.025],[r+.022,y+.059],[r,y+.075]);
        }
      }
      profile.push([r,spring-.46],[r+.03,spring-.42],[r+.03,spring-.38],
        [r,spring-.36],[.195,spring-.12],[.19,spring-.08]);
      kit.material = k === 0 && west ? 'stoneOld' : 'stone';
      turned(kit, p.x, p.z, profile, !west && k === 1 ? 4 : 10);
      if (west && k === 3) {
        // The inner pair has a continuous helical ridge rather than
        // independent horizontal bands (Vaffier 356, p. 781 close-ups).
        const helix = (i: number, offset: number, rad: number) => {
          const a = i * Math.PI / 6;
          return f.at(u + sign*rad*Math.cos(a), .38 + (spring-.91)*i/144 + offset, d + r*1.2 + rad*Math.sin(a));
        };
        for (let i=0; i<144; i++) {
          const normal = helix(i,0,r).sub(helix(i,0,0));
          for (const edge of [-.058,.058]) {
            kit.material=edge > 0 ? 'stone' : 'stoneOld';
            kit.quad(helix(i,edge,r),helix(i+1,edge,r),helix(i+1,0,r+.032),helix(i,0,r+.032),normal);
          }
        }
      }
      kit.material = 'stone';
      f.block(u-.21,u+.21,spring-.1,spring+.015,d-.02,d+step+.025);
      // The abaci and the lobed baskets cast separate shadows.
      for (const shift of [-.095, 0, .095]) {
        const a = f.at(u+shift,0,d+r*1.2+.14);
        turned(kit,a.x,a.z,[[.012,spring-.34],[.055,spring-.19],[.04,spring-.11]],6);
      }
    }
    const parts = 28 - 3*k;
    for (let i=0; i<parts; i++) {
      const angle = (j:number) => (i+j)*Math.PI/parts;
      const at = (j:number, along:number, lift:number) =>
        f.at(Math.cos(angle(j))*along,spring+Math.sin(angle(j))*along,d+lift);
      const strip = (a:number,b:number,h:number,t:number) =>
        kit.quad(at(.02,a,h),at(.98,a,h),at(.98,b,t),at(.02,b,t),f.out);
      const inner = outer - inset;
      kit.material = i%5 === 1 ? 'stoneOld' : 'stone';
      strip(inner,outer,.012,.012);
      kit.material = 'stoneOld';
      strip(inner+.035,inner+.098,.015,.08);
      kit.material = 'stone';
      strip(inner+.098,inner+.155,.08,.015);
      if (west ? k >= 2 : k === 0) {
        // Recessed centres within the repeated roundels.
        const mid = inner+.26;
        const petal = (n:number, scale:number, lift:number) => {
          const a = n*Math.PI/4;
          return at(.5+.32*scale*Math.cos(a),mid+.088*scale*Math.sin(a),lift);
        };
        kit.material = 'stoneOld';
        for(let n=0;n<8;n++) kit.quad(petal(n,1,.02),petal(n+1,1,.02),petal(n+1,.49,.055),petal(n,.49,.055),f.out);
      }
    }
  }
  kit.material = keep;
}

// A plain recessed oculus. The filling of the 20th-century restoration
// is no evidence for the tracery of either church in 1395.
export function roundLight(f: Facade, height: number, radius: number) {
  const {kit} = f, keep = kit.material;
  const p = (i:number,r:number,d:number) => f.at(r*Math.cos(i*Math.PI/16),height+r*Math.sin(i*Math.PI/16),d);
  kit.material = 'dark';
  kit.fan(Array.from({length:32},(_,i)=>p(i,radius,.022)),f.out);
  for (let i=0; i<32; i++) {
    kit.material='stoneDark';
    kit.quad(p(i,radius,.021),p(i+1,radius,.021),p(i+1,radius+.12,.18),p(i,radius+.12,.18),f.out);
    kit.material=i%4 ? 'stone' : 'stoneOld';
    kit.quad(p(i,radius+.12,.18),p(i+1,radius+.12,.18),p(i+1,radius+.29,.035),p(i,radius+.29,.035),f.out);
  }
  kit.material = keep;
}

export function plankDoor(f: Facade, width: number, spring: number, depth: number) {
  const {kit} = f, keep = kit.material;
  kit.material='timber';
  for (let i=-5;i<5;i++) {
    const u=i*width/5, v=(i+1)*width/5;
    const top = (a:number) => spring + Math.sqrt(Math.max(0,width*width-a*a))*.96;
    kit.quad(f.at(u+.011,0,depth),f.at(v-.011,0,depth),f.at(v-.011,top(v),depth),f.at(u+.011,top(u),depth),f.out);
  }
  kit.material='iron';
  for (const s of [-1,1]) for (const y of [.48,spring-.38])
    f.block(s<0?-width:.26,s<0?-.26:width,y,y+.058,depth,depth+.025);
  kit.material=keep;
}
