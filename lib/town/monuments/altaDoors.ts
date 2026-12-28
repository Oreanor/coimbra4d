import type { Builder } from '../build.ts';
import { v3 } from '../../../src/world3d/landmarks/meshKit.ts';
import { pierce } from './cruzPassages.ts';
import { altaWalk } from './altaWalk.ts';

/** Open only modelled front doors and their corresponding inner lining.
 * The short connection between the two is an inferred circulation space. */
export function withCourtDoors(draw: Builder): Builder {
  return (kit, m, ground, detail, year) => {
    const plan = altaWalk(m, year);
    if (!plan?.entrances.length) return draw(kit, m, ground, detail, year);
    const entries = plan.entrances;
    const restore = pierce(kit, year, 0, 0, 0, entries.map(({box,ceiling}) => [...box,ceiling]));
    try { draw(kit, m, ground, detail, year); } finally { restore?.(); }
    const up = v3(0,1,0), down = v3(0,-1,0);
    for (const {box:[l,t,r,b],ceiling,level,inside=level} of entries) {
      kit.material = 'paving';
      kit.quad(v3(l,inside,t),v3(r,inside,t),v3(r,level,b),v3(l,level,b),up);
      kit.material = 'plaster';
      kit.quad(v3(l,ceiling,t),v3(r,ceiling,t),v3(r,ceiling,b),v3(l,ceiling,b),down);
      for (const x of [l,r]) {
        const facing = x === l ? 1 : -1;
        const wall = (a: number, z: number) => kit.quad(v3(x,level-.42,a), v3(x,level-.42,z),
          v3(x,ceiling,z), v3(x,ceiling,a), v3(facing,0,0));
        if (m.id === 'trindade' && t === -6.85) continue;
        if (m.kind === 'jeronimoHouse' && facing < 0) wall(-1.1, b);
        else wall(t, b);
      }
      if (m.id === 'trindade' && t === -6.85) {
        const panel = (a:number,c:number,z:number,s:number) => kit.quad(v3(a,level-.2,z),v3(c,level-.2,z),
          v3(c,ceiling,z),v3(a,ceiling,z),v3(0,0,s));
        panel(l,r,t,1); panel(l,-1.16,b,-1); panel(1.16,r,b,-1);
      }
      if (m.kind === 'jeronimoHouse')
        kit.quad(v3(l,level-.2,t),v3(r,level-.2,t),v3(r,ceiling,t),v3(l,ceiling,t),v3(0,0,1));
      if (m.kind === 'bishopsPalace' && entries[2].box[0] === l && t === -9.6) {
        const [left,,right] = entries[1].box;
        const outerRight = entries[0].box[2];
        kit.quad(v3(l,level,t),v3(left,level,t),v3(left,ceiling,t),v3(l,ceiling,t),v3(0,0,1));
        kit.quad(v3(outerRight,level,b),v3(right,level,b),v3(right,ceiling,b),v3(outerRight,ceiling,b),v3(0,0,-1));
      }
    }
  };
}
