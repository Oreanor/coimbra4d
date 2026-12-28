import type { Ground } from '../city.ts';
import { facade, v3, type MeshKit, type Detail } from './medievalKit.ts';

// One fair day, not permanent buildings. Trindade pp. 131–132 and
// Augusto pp. 125–127 support trade here, not the positions or number
// of these removable timber frames. Leave the cross streets open.
export function feira1395(kit: MeshKit, bed: Ground, detail: Detail) {
  if (detail === 2) return;
  const previous = kit.material;
  const shade = (x:number,z:number,angle:number,half:number,cloth:string) => {
    const f = facade(kit,x,z,Math.cos(angle),Math.sin(angle));
    const level = (u:number,d:number) => {
      const p = f.at(u,0,d);
      return bed(p.x,p.z);
    };
    const h = Math.max(level(-half,0),level(half,0),level(0,1),level(0,-1))+2.28;
    kit.material='timber';
    for (const s of [-1,1]) {
      const u = s*(half-.14);
      for (const d of [-.89,.89]) f.block(u-.055,u+.055,level(u,d)-.25,h+.025,d-.055,d+.055);
      f.block(u-.055,u+.055,h-.09,h,-1,1);
      if (!detail) f.block(u-.045,u+.045,h,h+.36,-.045,.045);
      f.block(-half,half,h-.065,h+.015,s*.89-.045,s*.89+.045);
    }
    kit.material=cloth;
    for (const s of [-1,1]) {
      const p = (t:number,d:number) => f.at(t*half,h+.39-.43*d-.062*(1-t*t),s*d*1.14);
      for (let i=-2; i<2; i++) {
        const a=i/2, b=a+.5;
        const face=[p(a,0),p(a,1),p(b,1),p(b,0)] as const;
        kit.quad(...face,v3(0,1,0));
        kit.quad(...face,v3(0,-1,0));
      }
    }
  };
  shade(-323,-12,-.14,1.8,'plaster');
  shade(-322.2,-7.2,-.08,1.93,'wall');
  shade(-308.6,1.5,3.04,2.1,'plaster');
  shade(-308.3,6.6,3.17,1.8,'wall');
  shade(-308.7,11,3.10,1.68,'plaster');
  shade(-320.4,18,-.21,1.96,'wall');
  shade(-319.4,23.5,-.13,2.18,'plaster');
  shade(-310,34,3.14,2,'wall');
  // Caldeira's grant reaches Calçada. The surviving height, stonework
  // and breaks in the footings are guesses, as is the lot itself.
  const ruin = facade(kit,-303.25,26.98,-1,0);
  for (const side of [-1,1]) for (let i=0; i<20; i++) {
    const key = i*7+side+1;
    if (key%11<2 && i>2) continue;
    const u=side*1.14, d=-.61*i, p=ruin.at(u,0,d-.3);
    const y=bed(p.x,p.z), half=.18+.015*(key%4);
    const courses=1+(i<3 ? 2 : key%3);
    for (let j=0;j<courses;j++) {
      kit.material=['stoneOld','rough','stoneDark','foot'][(key+j)%4];
      const a=d-.6, b=d-(j===courses-1 ? .045*(key%5) : 0);
      const lo=y+(j ? .2*j : -.55), hi=y+.2*(j+1);
      ruin.block(u-half,u+half,lo,hi,a,b);
      kit.quad(ruin.at(u-half,lo,a),ruin.at(u+half,lo,a),
        ruin.at(u+half,hi,a),ruin.at(u-half,hi,a),v3(1,0,0));
    }
  }
  kit.material=previous;
}
