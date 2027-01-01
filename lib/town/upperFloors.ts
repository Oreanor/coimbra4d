import { ShapeUtils, Vector2 } from 'three';
import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import type { Detail } from './build.ts';
import type { Ground, House, P, RoofPlane } from './city.ts';
import { elevation, roofFaces, wallProfile } from './roofPlanes.ts';
import { drawRoofCaps, roofSeams } from './roofCaps.ts';
import { layTiles } from './roofTiles.ts';
import { candleShare } from './palette.ts';
import { missionChapel } from './missionChapel.ts';
import { abreuBlocks } from './abreuBlocks.ts';
import { feitoria617, isFeitoria617 } from './feitoria617.ts';
import { streetWall } from './streetWalls.ts';
import { towerRooms550 } from './infante550.ts';

const dice = (seed: number, n: number) => { let h = Math.imul(seed ^ Math.imul(n + 1, 0x9e3779b1), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

// For a tiled upper storey derive the hips in the axes of its longest edge.
// Clip the four slopes to the surveyed plan, including re-entrant corners.
function hips(ring: P[], eaves: number, ridge: number) {
  const [x,z] = ring[0];
  const edges = ring.map(([a,b],i) => new Vector2(ring[(i+1)%ring.length][0]-a,ring[(i+1)%ring.length][1]-b));
  const {x:u,y:v} = edges.sort((a,b)=>b.lengthSq()-a.lengthSq())[0].normalize();
  const bounds = [[u,v],[-v,u]].map(([dx,dz]) => {
    const t = ring.map(([a,b]) => dx*(a-x)+dz*(b-z));
    return {dx,dz,lo:Math.min(...t),hi:Math.max(...t)};
  });
  const k = 2*(ridge-eaves)/Math.min(...bounds.map(b=>b.hi-b.lo));
  return bounds.flatMap(({dx,dz,lo,hi}): RoofPlane[] =>
    [[k*dx,k*dz,eaves-k*lo],[-k*dx,-k*dz,eaves+k*hi]]);
}

// Building parts use the same world coordinates and DGT height datum as
// their parent. A single pitched roof on the parent loses the entire tower.
export function upperFloors(kit: MeshKit, h: House, detail: Detail, ground?: Ground) {
  const podium = h.podium!, towers = h.towers ?? [], first = towers[0]?.way;
  if (h.seed===1417134467 && podium===49.7 && towers.length===4 && towers[2].eaves===69.14)
    return abreuBlocks(kit,h,detail);
  if (isFeitoria617(h)) return feitoria617(kit,h,detail);
  if (first === 224022534) return missionChapel(kit,detail);
  const hotel = first === 58361075, plaza = first === 778190285;
  const studios = first === 778190293, arnado = first === 248170626;
  const volume = (ring: P[], bottom: number, top: number, storeys: number, base: boolean, ridge = top) => {
    const plan = ring.map(p => new Vector2(...p));
    if (!ShapeUtils.isClockWise(plan)) plan.reverse();
    const planes = ridge > top ? hips(ring,top,ridge) : undefined;
    if (planes) {
      kit.material = 'tile';
      const slopes = roofFaces(ring,planes).map(({outline,plane})=>outline.map(p=>v3(p[0],elevation(plane,ring[0],p),p[1])));
      for (const slope of slopes) if (detail) kit.fan(slope,v3(0,1,0)); else layTiles(kit,[slope]);
      if (detail===0) drawRoofCaps(kit,roofSeams(slopes,()=>false));
    } else {
      // On the uphill side open parking meets the slope. Continue the
      // paving over that lip instead of exposing a wedge of bare land.
      const slope = base && ground && h.land && h.floor+Math.max(...h.land.flat()) >= top-.6;
      const roof = plan.map(p => v3(p.x, top, p.y));
      kit.material = 'concrete';
      const up = v3(0,1,0);
      const surface = (a: typeof up, b: typeof up, c: typeof up): void => {
        if (!slope) return kit.tri(a,b,c,up);
        const ab = a.distanceToSquared(b), bc = b.distanceToSquared(c), ca = c.distanceToSquared(a);
        const max = Math.max(ab,bc,ca);
        if (max > (detail === 2 ? 36 : 9)) {
          if (bc === max) [a,b,c] = [b,c,a];
          else if (ca === max) [a,b,c] = [c,a,b];
          const mid = a.clone().lerp(b,.5);
          surface(a,mid,c);
          surface(mid,b,c);
          return;
        }
        const at = ({x,z}: typeof up) => v3(x,Math.max(top,ground!(x,z)+.09),z);
        kit.tri(at(a),at(b),at(c),up);
      };
      const portico = base && h.streetWalls?.some(v=>v.volume===0 && v.walls.some(w=>w.pattern==='portico'));
      for (const [a,b,c] of ShapeUtils.triangulateShape(plan, [])) {
        surface(roof[a],roof[b],roof[c]);
        if (portico) kit.tri(roof[a].clone().setY(top-.24),roof[b].clone().setY(top-.24),roof[c].clone().setY(top-.24),v3(0,-1,0));
      }
    }
    const rise = (top-bottom) / storeys;
    const walls = h.streetWalls?.find(s => s.volume === (base ? 0 : towers.findIndex(t=>t.ring===ring)+1))?.walls;
    for (let i=0; i<plan.length; i++) {
      const a = plan[i], b = plan[(i+1)%plan.length], w = a.distanceTo(b);
      if (w < 0.01) continue;
      const f = facade(kit, a.x, a.y, (a.y-b.y)/w, (b.x-a.x)/w);
      const observed = walls?.find(s=>s.edges.includes(i));
      if (first === 587851698 && !base && !observed) {
        // The frame is still exposed on the unconfirmed returns.
        kit.material = 'dark';
        f.panel(0,w,bottom,top,-.38);
        kit.material = 'concrete';
        for (let j=0;j<=storeys;j++) f.block(0,w,bottom+j*rise-.25,bottom+j*rise,-.5,.04);
        const n = Math.ceil(w/4.6);
        for (let j=0;j<n;j++) f.block(w*j/n,w*j/n+.34,bottom,top,-.48,.06);
        continue;
      }
      const curtain = hotel && !base;
      kit.material = curtain ? 'hotelGlass' : base ? 'limeDark' : arnado ? 'brickRed' : studios ? 'limeGrey' : 'limeOld';
      if (observed) {
        const foot = base ? h.foot-1 : bottom-.1;
        streetWall(f,observed,0,w,foot,base ? Math.max(foot,Math.min(bottom,top-3.1)) : bottom,top,detail,base ? ground : undefined);
        kit.material=observed.wall;
      } else f.panel(0,w,base ? h.foot-1 : bottom-0.1,top,0);
      if (planes) {
        const cuts = wallProfile(planes,ring[0],[a.x,a.y],[b.x,b.y]);
        for (let j=1;j<cuts.length;j++) {
          const [u,y] = cuts[j-1], [v,t] = cuts[j];
          kit.quad(v3(a.x+(b.x-a.x)*u,top,a.y+(b.y-a.y)*u),v3(a.x+(b.x-a.x)*v,top,a.y+(b.y-a.y)*v),
            v3(a.x+(b.x-a.x)*v,t,a.y+(b.y-a.y)*v),v3(a.x+(b.x-a.x)*u,y,a.y+(b.y-a.y)*u),v3(a.y-b.y,0,b.x-a.x));
        }
      }
      if (observed || detail === 2) continue;
      kit.material = curtain ? 'iron' : 'limeGrey';
      f.block(0,w,top-0.19,top+(planes ? 0 : .32),-0.16,0.12);
      if (w < 1.2) continue;
      if (!towers.length) {
        // Only the retaining wall shows on a garage terrace. Keep vents
        // just below the slab, even on the downhill side of the block.
        const n = Math.max(1,Math.round(w/3.6));
        if (w > 3 && top-h.foot > 1.65) for (let j=0;j<n;j++) {
          const x = w*(j+.5)/n;
          kit.material = 'iron';
          f.panel(x-.71,x+.71,top-1.08,top-.58,.02);
          if (!detail) {
            kit.material = 'lead';
            for (let k=1;k<5;k++) f.panel(x-.71,x+.71,top-1.08+k*.1,top-1.05+k*.1,.05);
            kit.material = 'concrete';
            f.block(w*j/n,w*j/n+.14,h.foot-.8,top-.2,0,.07);
          }
        }
        continue;
      }
      if (rise < 2.4) continue;
      if (arnado && !base) {
        const bays = Math.max(1,Math.round(w/1.48));
        for (let j=0;j<storeys;j++) {
          const y = bottom+j*rise;
          for (let k=0;k<bays;k++) {
            kit.material = dice(h.seed, 40 + j * 17 + k) < candleShare(2026, false) ? 'glassCandle' : 'glass';
            f.panel(.13+(w-.26)*k/bays,.13+(w-.26)*(k+1)/bays,y+.88,y+rise-.48,.04);
          }
          kit.material = 'limeAsh';
          f.block(0,w,y+.68,y+.9,-.04,.23);
          if (!detail) for (let k=1;k<bays;k++)
            f.panel(w*k/bays-.05,w*k/bays+.05,y+.9,y+rise-.47,.09);
        }
        continue;
      }
      if (curtain) {
        // The blue glazed slab above the hotel entrance, with narrow silver mullions.
        const n = Math.round(w / 1.55);
        for (let j=0; j<storeys; j++) {
          const y = bottom+j*rise;
          kit.material = 'hotelSpandrel';
          f.panel(0,w,y+0.04,y+0.84,0.04);
          if (!detail) {
            kit.material = 'iron';
            for (const at of [0.04,0.84,2.55]) f.panel(0,w,y+at,y+at+0.055,0.065);
          }
        }
        kit.material = 'limeAsh';
        for (let j=0; j<=n; j++) {
          const x = w*j/n;
          f.panel(x-0.04,x+0.04,bottom,top,0.095);
        }
        continue;
      }
      const n = Math.max(1,Math.round(w/(base ? 3.8 : studios ? 3.1 : 3.65)));
      for (let j=0; j<storeys; j++) {
        const y = bottom+j*rise;
        const balcony = !base && w > 15 && !studios && h.kind !== 'school' && !detail;
        const depth = balcony ? 0.84 : base ? 0.32 : 0.14;
        kit.material = base ? 'concrete' : 'limeOld';
        f.block(0,w,y+rise-0.23,y+rise,-0.02,depth);
        if (balcony) {
          kit.material = 'glass';
          f.panel(0,w,y+0.18,y+0.87,depth-0.08);
          kit.material = 'iron';
          f.block(0,w,y+0.92,y+0.98,depth-0.12,depth);
        }
        for (let k=0; k<n; k++) {
          const margin = (base ? 0.05 : studios ? 0.19 : 0.12)*w/n;
          const u = k*w/n+margin, v = (k+1)*w/n-margin, sill = y+(base || balcony ? 0.12 : 0.76);
          const glass = base || studios || h.kind === 'school' ? 'glass' : 'hotelSpandrel';
          kit.material = glass === 'glass' && dice(h.seed, 80 + j * 19 + k) < candleShare(2026, false) * (h.kind === 'school' ? 0.28 : 1) ? 'glassCandle' : glass;
          f.panel(u,v,sill,y+rise-0.52,0.04);
          if (detail) continue;
          kit.material = base ? 'iron' : 'limeAsh';
          const mid = (u+v)/2;
          f.panel(mid-0.036,mid+0.036,sill,y+rise-0.48,0.08);
          f.panel(u,v,y+rise-0.84,y+rise-0.78,0.08);
          if (balcony) f.panel(u-0.035,u+0.035,y,y+0.95,depth-0.04);
          else if (!base) f.block(u-0.07,v+0.07,sill-0.12,sill,0,0.18);
        }
      }
    }
  };
  const levels = arnado ? 2 : Math.max(1,Math.round((podium-h.floor)/4.3));
  volume(h.outline!,h.floor,podium,levels,true);
  towerRooms550(kit,h,towers[0]?.top ?? podium);
  if(first===952507354 && h.streetWalls?.some(v=>v.walls.some(w=>w.pattern==='campus'))) {
    // Engenharia Informática. Two recessed window strips over the glazed
    // gallery, in front of the four surveyed ends (Joule, project 108).
    // The terrace datum stays unchanged. Setback and mullion count estimated.
    const front=facade(kit,814,2523.65,0,1), length=96.5;
    const sill=podium+1.86, roof=podium+7.7;
    kit.material='limeOld';
    front.block(0,length,sill,roof,-4.65,-.24);
    kit.material='limeAsh';
    front.panel(0,length,sill,roof,-4.65);
    front.block(0,length,roof-.18,roof+.1,-4.68,.22);
    kit.material='glass';
    front.panel(0,length,podium,sill,-1.23);
    for (let i=0;i<2;i++) {
      const y=sill+i*(roof-sill)/2;
      kit.material='limeOld';
      front.block(0,length,y,y+1.13,-.25,.04);
      front.block(0,length,y+2.35,y+(roof-sill)/2,-.25,.04);
      kit.material='glass';
      front.panel(0,length,y+1.13,y+2.35,-.19);
      if(detail!==2) {
        kit.material='ironWhite';
        for(let x=0;x<length;x+=1.48) front.panel(x,x+.05,y+1.13,y+2.35,-.14);
      }
    }
    kit.material='limeOld';
    for(const x of [0,48,length-1.6]) front.block(x,x+1.6,sill,roof,-.23,.06);
    if(detail!==2) for(let x=0;x<length;x+=1.48)
      front.block(x,x+.12,podium,sill,-1.29,-1.07);
  }
  // The two street views on Rua Larga look through the same two bays.
  // Pair the endpoints in reverse order since the walls face opposite ways.
  const portals=h.streetWalls?.find(v=>v.volume===0)?.walls.filter(w=>w.passage);
  if (portals?.length===2) {
    const [south,north]=portals.map(({edges,passage})=>{
      const ring=h.outline!, [x,z]=ring[edges[0]], [a,b]=ring[(edges[0]+1)%ring.length];
      const len=Math.hypot(a-x,b-z);
      return (t:number,y:number)=>{
        const u=(passage![0]+t*(passage![1]-passage![0]))/len;
        return v3(x+(a-x)*u,y,z+(b-z)*u);
      };
    });
    const lo=h.foot-1, hi=podium-1.42;
    kit.material='concrete';
    kit.quad(south(0,hi),south(1,hi),north(0,hi),north(1,hi),v3(0,-1,0));
    for (const t of [0,.48,.52,1]) {
      kit.quad(south(t,lo),north(1-t,lo),north(1-t,hi),south(t,hi),
        v3(t===0 || t===.52 ? 1 : -1,0,0));
    }
    for (const end of [south,north])
      kit.quad(end(.48,lo),end(.52,lo),end(.52,hi),end(.48,hi),v3(0,0,end===south ? 1 : -1));
  }
  for (const t of towers) {
    // OSM sometimes counts the underground garage or starts on the upper street.
    const eaves = t.eaves ?? t.top, n = t.levels-levels, rise = (eaves-podium)/n;
    const count = rise >= 2.7 && rise <= 3.8 ? n : Math.max(1,Math.round((eaves-podium)/3.1));
    volume(t.ring,podium,eaves,count,false,t.top);
  }
  if (detail === 2) return;
  kit.material = 'limeAsh';
  // Lift cores over the paired slabs. Both pairs turn with their roofs.
  if (first === 821948606 || first === 1058445317) {
    const cores = first === 821948606 ?
      [[1058,756,0,1],[1091.5,738,1,0]] : [[1323,-122,.925,.38],[1360.5,-121,.925,.38]];
    cores.forEach(([x,z,nx,nz],i) => {
      const cap = facade(kit,x,z,nx,nz), y = towers[i].top;
      kit.material = 'limeAsh';
      cap.block(-4.4,4.4,y-.1,y+2,-2.1,2.1);
      kit.material = 'lead';
      cap.block(-4.55,4.55,y+1.98,y+2.12,-2.24,2.24);
      if (!detail) {
        kit.material = 'iron';
        for (const x of [-3.6,-2.65,2.65,3.6]) cap.panel(x-.34,x+.34,y+.68,y+1.54,2.14);
      }
    });
  }
  if (arnado) {
    // Glazed light over the middle of Galerias do Arnado, behind the tower.
    const f = facade(kit,-540.4,-447.4,.57,.822);
    kit.material = 'glassRoof';
    f.block(-4,4,31.4,32.45,-3,3);
    kit.material = 'iron';
    for (let i=-4;i<=4;i++) f.block(i-.04,i+.04,32.45,32.53,-3,3);
    for (let i=-3;i<=3;i++) f.block(-4,4,32.45,32.53,i-.04,i+.04);
  }
  if (hotel) {
    kit.box(1012,-752,135.45,136.8,4.1,7.6);
    kit.material = 'iron';
    for (const z of [-757,-754,-751,-748]) kit.box(1012,z,136.79,137.35,2.75,0.85);
    const canopy = facade(kit,1022,-750,0.9966,0.082);
    canopy.block(-6,6,109.8,110.25,0,4.6);
    kit.material = 'concrete';
    for (const u of [-5,5]) canopy.block(u-0.18,u+0.18,105,109.8,4,4.4);
  }
  if (plaza) {
    const plant = facade(kit,983,-649,0.79,0.613);
    plant.block(-7.6,7.6,137.36,138.9,-3.3,3.3);
    kit.material = 'stoneDark';
    plant.panel(-7,7,137.6,138.6,-3.29);
  }
}
