import type { House } from './city.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';

// Rua Velha 7/9, CMC report, page 3 (right). The depth of the projecting
// upper wall is approximate. Keep its three brackets between the windows.
export function velhaCorner(kit: MeshKit, h: House) {
  const ring=h.outline;
  if (!ring || h.front?.from!==2026 || h.front.profile?.parts?.length!==2 ||
      h.front.glazedDoors?.length!==2 || ring.length!==6 || ring[0][0]!==-317.7 || ring[1][1]!==-91) return;
  const saved=kit.material, y=h.floor;
  for (let edge=0;edge<2;edge++) {
    const [x,z]=ring[edge], [u,v]=ring[edge+1], l=Math.hypot(u-x,v-z);
    const f=facade(kit,(x+u)/2,(z+v)/2,(z-v)/l,(u-x)/l);
    const offset=(l-.4)/4;
    kit.material='stoneAncaOld';
    for (const centre of edge ? [-offset] : [-offset,offset]) {
      f.block(centre-.765,centre+.765,y+2.15,y+2.43,-.02,.105);
    }
    if (edge) continue;
    kit.material='timberDark';
    for (const centre of [.91,1.48,2.05]) {
      f.block(centre-.078,centre+.078,y+4.72,y+4.98,0,.37);
      f.block(centre-.078,centre+.078,y+4.61,y+4.72,0,.19);
    }
    f.block(.77,2.19,y+4.98,y+5.11,0,.37);
    kit.material='white';
    f.block(.77,2.19,y+5.11,27.04,-.015,.33);
  }
  kit.material=saved;
}
