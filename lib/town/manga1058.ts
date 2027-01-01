import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import type { House, P, RoofPlane } from './city.ts';
import type { Look } from './houses.ts';
import { dress, type Front } from './castro479.ts';
import { d, w } from './flores483.ts';
import { ground, withFloor } from './montarroio506.ts';

// Two low houses the old relief of 2026 had lifted by four to six metres (ticket 1058, dossiers/today/montarroio-ground-1058.md):
// the hall beside the garden of Santa Cruz with its terrace on top, and the shed in the yard under Rua Particular à Travessa de Montarroio.
export const mangaHall=370801459, yardShed=75132075;
const FLOOR=24.1, TOP=28;

export const manga1058House=(h:House):House=>{
  if(h.front || !h.outline || h.lidar?.compound || h.lidar?.parts) return h;
  // 3113. One storey; its roof is the terrace before the houses above, level with the ground behind.
  if(h.seed===mangaHall && h.outline.length===4)
    return {...withFloor(h,FLOOR),floors:1,lidar:{eaves:TOP,ridge:TOP,compound:{finish:'gravel',slopes:[[0,0,TOP]] as RoofPlane[],groups:[[0]]}}};
  return h;
};

/** Middles of the five arches towards the garden, metres from the east end of the wall. */
const ARCHES=[4.2,8,11.6,15.15,18.65];
/** Height of the springing over the floor. The relief has a point every seven metres and cannot step down at this wall: the ground drawn at its foot
 * lies one to two metres over the garden. So the arches stand 0.4 m higher than on the photograph and begin where that ground lets them. */
const SPRING=2.15, HALF=1.03;
const wallOf=(kit:MeshKit,ring:readonly P[],k:number)=>{
  const [x,z]=ring[k],[a,b]=ring[(k+1)%ring.length],l=Math.hypot(a-x,b-z);
  return {l,...facade(kit,x,z,(z-b)/l,(a-x)/l)};
};
export const manga1058=(h:House,look:Look):Look=>{
  if(h.seed!==mangaHall || h.front || !h.lidar?.compound || !h.outline) return look;
  const [a,b]=[h.outline[2],h.outline[3]], l=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const foot=(u:number)=>Math.max(.08,Math.min(SPRING-.1,ground(h,2,u-HALF,u+HALF,l)+.22));
  const front:Front={floors:[TOP-FLOOR],
    rows:{0:[[]],1:[[]],3:[[]],
      // Glass in stone arches; one of them is the way in.
      2:[ARCHES.map((u,i)=>i===3 ? d(u,HALF,SPRING,{glazed:true,rise:1,colour:'dark',y0:foot(u),raisedEntry:true}) : w(u,HALF,foot(u),SPRING,{pane:'plain',rise:1,frame:'dark'}))]},
    // White on the photographs of 1943 and the colour card of the 1960s (ticket 1189), ochre on the street view of 2025.
    look:{wall:h.drawnAs ? 'white' : 'ochre',band:'stoneAnca',wide:.22,seenDoors:'pavement'},
    draw:({kit,y,detail})=>{
      const f=wallOf(kit,h.outline!,2);
      // The coping of the terrace, and the narrow glass roof on iron arms under it.
      kit.material='stoneOld';f.block(0,f.l,y+3.9,y+4.45,-.25,.12);
      kit.quad(f.at(f.l,y+3.9,-.25),f.at(0,y+3.9,-.25),f.at(0,y+4.45,-.25),f.at(f.l,y+4.45,-.25),f.out.clone().negate());
      if(detail<2) {
        kit.material='glass';f.block(7,f.l-1,y+3.42,y+3.46,0,1.1);
        kit.material='iron';for(let u=7.4;u<f.l-1;u+=1.75) f.block(u-.03,u+.03,y+3.34,y+3.42,0,1.05);
      }
    }};
  return {...dress(h,look,front),seam:undefined,parapet:undefined};
};
