import type { Ground, House, P } from './city.ts';
import type { Detail, MeshKit } from './build.ts';
import { onFloor } from './sameFloor.ts';
import { archCurve, facade } from '../../src/world3d/landmarks/parts.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';

// Rua Castro Matoso, ticket 504. Street views of January 2023 and June 2026, DGT cloud of 2024.
// See sites/coimbra-timeline/dossiers/today/castro-matoso/README.md.
const CORNER = 770205919, YELLOW = 745634818;
/** Living floor of the corner house and its yellow neighbour. From the doors on the photograph, about 0.3 m either way. */
const FLOOR = 83.55;

/** The two houses at the corner stand on a terrace: their doors are over a metre above the pavement. */
export function castro504Plot(h: House): House {
  if ((h.seed !== CORNER && h.seed !== YELLOW) || !h.front?.profile || !onFloor(h, 81.88)) return h;
  // The terrace lies level with this floor. The heights of the land were told from the old one and stood the doors a metre over it.
  return { ...h, floor: FLOOR, land: undefined };
}

const cross = (a: P, b: P, c: P) => (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
/** A level top over a convex ring. */
function deck(kit: MeshKit, ring: P[], y: number, finish: string) {
  kit.material = finish;
  const up = v3(0,1,0);
  for (let i = 1; i < ring.length-1; i++) if (Math.abs(cross(ring[0],ring[i],ring[i+1])) > 1e-4)
    kit.tri(v3(ring[0][0],y,ring[0][1]),v3(ring[i][0],y,ring[i][1]),v3(ring[i+1][0],y,ring[i+1][1]),up);
}
/** A free-standing wall between two points; its outer face looks east when a → b goes north. */
function run(kit: MeshKit, a: P, b: P, thick = .24) {
  const l = Math.hypot(b[0]-a[0],b[1]-a[1]), nx = -(b[1]-a[1])/l, nz = (b[0]-a[0])/l;
  return { l, front: facade(kit,(a[0]+b[0])/2,(a[1]+b[1])/2,nx,nz), back: facade(kit,(a[0]+b[0])/2-nx*thick,(a[1]+b[1])/2-nz*thick,-nx,-nz), thick };
}
type Run = ReturnType<typeof run>;
function slab(kit: MeshKit, w: Run, lo: number, hi: number, finish: string, from = -w.l/2, to = w.l/2) {
  kit.material = finish;
  w.front.block(from,to,lo,hi,-w.thick,0);
  w.back.block(-to,-from,lo,hi,-w.thick,0);
}
function railing(kit: MeshKit, w: Run, y: number, high: number, detail: Detail, scrolls = false) {
  if (detail === 2) return;
  kit.material = 'iron';
  const a = -w.l/2, b = w.l/2, d = -w.thick/2;
  for (const f of [w.front,w.back]) for (const t of [.12,high-.12]) f.block(a,b,y+t-.02,y+t+.02,d-.02,d+.02);
  if (scrolls && !detail) {
    // Pairs of scrolls along the top, as on the photograph.
    const m = Math.max(2,Math.round(w.l/.42)), r = .085;
    for (let i = 0; i < m; i++) for (const s of [-1,1]) {
      const c = a+(b-a)*(i+.5)/m+s*r;
      const p = (k: number) => w.front.at(c+r*Math.cos(k*Math.PI/4),y+high+.02+r+r*Math.sin(k*Math.PI/4),d);
      for (let k = 0; k < 7; k++) kit.beam(p(k),p(k+1),.018,.018,w.front.out);
    }
  }
  const n = Math.max(2,Math.round(w.l/(detail ? .5 : .14)));
  for (let i = 0; i <= n; i++) { const u = a+(b-a)*i/n; for (const f of [w.front,w.back]) f.block(u-.011,u+.011,y,y+high,d-.011,d+.011); }
}

/** Retaining wall round the corner, its basement window, the fence along the street and the garage with a flat roof. */
export function castro504Terrace(kit: MeshKit, h: House, detail: Detail, ground?: Ground) {
  if (h.seed !== CORNER || !onFloor(h, FLOOR)) return;
  const level = ([x,z]: P) => ground?.(x,z) ?? 82.4;
  const pillar: P = [444.75,224.2];
  // From the south end of the yellow house round to the stone pillar at the corner of the house.
  const line: P[] = [[443.4,234.5],[444.7,231],[445.25,229.2],[445.5,227.3],[445.3,225.6],pillar];
  const top = 84.55, floor = FLOOR-.03;
  deck(kit,[[443.9,224.6],[441.6,231],[440.2,234.7],...line],floor,'slabPale');
  for (let i = 0; i < line.length-1; i++) {
    const w = run(kit,line[i],line[i+1]), foot = Math.min(level(line[i]),level(line[i+1]))-.5;
    slab(kit,w,foot,top,'white');
    slab(kit,w,top,top+.05,'limeOld');
    railing(kit,w,top+.05,.42,detail,true);
    if (i === 2 && detail < 2) {
      // Low window of the basement, in a stone surround with a flat arch.
      const f = w.front, y = level(line[i])+.42;
      const head = (half: number, spring: number, rise: number, finish: string, d: number, foot: number) => {
        const top = archCurve(half,rise,8);
        kit.material = finish; f.panel(-half,half,foot,spring,d);
        for (let k = 1; k < top.length-1; k++) kit.tri(f.at(top[0][0],spring+top[0][1],d),f.at(top[k][0],spring+top[k][1],d),f.at(top[k+1][0],spring+top[k+1][1],d),f.out);
      };
      kit.material = 'stone'; f.block(-.78,.78,y-.14,y+.6,0,.035);
      head(.78,y+.6,.27,'stone',.035,y-.14);
      head(.5,y+.5,.17,'white',.045,y);
      head(.44,y+.48,.13,'glass',.05,y+.06);
      kit.material = 'white'; f.block(-.03,.03,y,y+.64,.045,.06);
    }
  }
  const south = run(kit,[440.4,234.75],line[0]);
  slab(kit,south,Math.min(level(line[0]),level([440.4,234.75]))-.5,top,'white');
  const post = facade(kit,pillar[0],pillar[1],1,0);
  for (const f of [post,facade(kit,pillar[0],pillar[1],-1,0)]) {
    kit.material = 'stoneOld'; f.block(-.17,.17,level(pillar)-.4,top+.28,-.17,.17);
    kit.material = 'stone'; f.block(-.21,.21,top+.28,top+.38,-.21,.21);
  }
  // A lower wall with a tall fence, then the garage. Its flat top stands at 84.6 m in the cloud.
  const fence: P[] = [[444.6,223.9],[439.4,219.7]];
  const w = run(kit,fence[0],fence[1],.2), base = Math.min(...fence.map(level)), sill = Math.max(...fence.map(level))+.55;
  slab(kit,w,base-.5,sill,'white'); slab(kit,w,sill,sill+.06,'stoneOld'); railing(kit,w,sill+.06,1.35,detail);
  const box: P[] = [[439.4,219.7],[434.5,214.3],[431.3,219.9],[437.3,221.95]];
  deck(kit,box,84.6,'gravel');
  for (let i = 0; i < box.length; i++) {
    const a = box[i], b = box[(i+1)%box.length], side = run(kit,a,b,.2);
    slab(kit,side,Math.min(level(a),level(b))-.6,84.72,'white');
    if (i === 0 && detail < 2) {
      const f = side.front, y = level([(a[0]+b[0])/2,(a[1]+b[1])/2]), lo = -1.5, hi = 1.1;
      kit.material = 'limeGrey'; f.block(lo,hi,y-.1,y+2.05,0,.03);
      kit.material = 'limeDark'; const n = 7;
      for (let k = 1; k < n; k++) { const u = lo+(hi-lo)*k/n; f.block(u-.02,u+.02,y+.95,y+1.95,.03,.045); }
      kit.material = 'stoneOld'; f.block(lo-.12,hi+.12,y+2.05,y+2.17,0,.05);
    }
  }
}
