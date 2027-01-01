import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';

// From the square towards the junction. The CMC inventories describe
// the numbered fronts, not necessarily every wing of the current lots.
const frontage = new Map([
  [1609675423,9],[645422313,15],[1314810155,19],[537353037,23],
  [1153435560,6],[2012729808,20]
]);
const abutting = new Map<number,Record<number,number>>([
  [372974441,{7:88.7}], // east end faces the wall of São Salvador 2290
  [537353037,{2:82.46,3:84.94}], [1326242341,{8:82.24}],
  // Both ends meet the measured roof of Largo da Sé Velha 16–20.
  [1153435560,{2:79.64,4:80.87}], [1314810155,{1:81.14,3:77.46}],
  [818815307,{4:85.14}], [1949271232,{2:96.06}], [79127729,{2:87.34}],
  [1127052002,{3:87.54}], [799354407,{4:87.84}]
]);

export function cabidoLook(h:House,look:Look):Look {
  const no=frontage.get(h.seed),limits=abutting.get(h.seed);
  if ((!no && !limits) || !(h.lidar?.compound || h.lidar?.parts) || h.front || h.streetWalls) return look;
  const first=no===9 ? 4.65 : no===15 ? 3.27 : no===19 ? 3.67 : no===6 ? 3.81 :
    h.seed===1326242341 ? 3.46 : 0;
  const floors=first ? [first,...Array(h.floors-1).fill(((h.lidar.openingEaves ?? h.lidar.eaves)-h.floor-first)/(h.floors-1))] : look.floors;
  return {...look,floors,...(no ? {wall:no===19 ? 'plaster':'white'} : {}),holes:(s,i,l)=>{
    const k=s.edge;
    const ground=(u:number)=>{
      const p=s.f.at(u,0,.5);
      return look.land?.(p.x,p.z) ?? 0;
    };
    const door=(u:number,half=.52):Hole=>{
      const y0=ground(u)+.045;
      return {u,half,y0,y1:Math.min(floors[0]-.29,y0+2.32),pane:'door',frame:'stone',
        raisedEntry:true,surveyedEntry:true,fanlight:no===9 || no===15};
    };
    const windowAt=(u:number,half=.48):Hole=>{
      const y0=i ? .73 : Math.max(.34,ground(u)+.86);
      return {u,half,y0,y1:Math.min(floors[i]-.33,y0+1.69),pane:no===9 || no===15 ? 'sash':'casement',
        frame:'stone',grid:[2,3],sill:true,guard:!i};
    };
    if (no===9 && k===0)
      return [-3.88,0,3.88].map(u=>i ? windowAt(u,.56) : door(u,.68));
    if (no===15 && k===0) {
      if (!i) return [door(-1.7,.66),door(.07,.46)];
      return i===1 ? [windowAt(-.24)] : [windowAt(-1.22,.42),windowAt(1.22,.42)];
    }
    if (no===19 && k===4) {
      if (!i) return [door(-2.28,.45),windowAt(-.38,.54),door(1.84,.46)];
      return [-.53,1.76].map((u):Hole=>i===2 ?
        {...windowAt(u),y0:.04,balcony:'iron',sill:false,hood:true} :
        {...windowAt(u),apron:i===1 ? 'stone' : undefined});
    }
    if (no===23 && k===1) {
      // CMC odd side p. 9: two small lights at hand height, not glazed leaves.
      if (!i) return [{...windowAt(-4.84),fullGuard:true},
        {...door(-2.66,.61),colour:'doorRed',glazed:true,pairedLights:'small'},
        {...windowAt(-.39),fullGuard:true}];
      return [-4.36,-.85].map(u=>({...windowAt(u),grid:undefined}));
    }
    if (no===6 && (k===0 || k===1)) {
      if (!i) return k===0 ? [windowAt(-4.26),door(-1.48,.65),windowAt(1.49),windowAt(4.21)] : [windowAt(0)];
      return (k===0 ? [-4.26,-1.48,1.49,4.21] : [-1.46,1.46]).map(u=>windowAt(u,.52));
    }
    if (no===20 && k===0) return [door(2.42)];
    if (h.seed===1326242341 && !i && k===0) return [door(3.96)];
    // The rule of the period would hang a second row of balconies over the yard.
    const row=h.seed===1326242341 && i===2 ? look.holes(s,i,l).map(w=>windowAt(w.u)) : look.holes(s,i,l);
    if (k==null || !limits?.[k]) return row;
    const base=h.floor+floors.slice(0,i).reduce((a,b)=>a+b,0);
    return row.flatMap((w):Hole[]=>{
      if (h.seed===1949271232 && w.u>0) return [w];
      let top=limits[k];
      if (no===19 && k===3) {
        if(w.u>5) return [w];
        top=w.u>2 ? 77.46 : w.u< -5 ? 76.54 : w.u< -2 ? 75.84 : 76.64;
      }
      if (base+w.y0>=top) return [w];
      const sill=top+.16-base;
      return w.y1-sill>=.55 ? [{...w,y0:sill,balcony:undefined,rail:undefined}] : [];
    });
  }};
}

// The pair of small guarded oculi on 15–17 and the single one beside
// the two windows of 19–21, odd-side inventory pp. 5 and 7.
export function cabidoOculi(kit:MeshKit,h:House,look:Look) {
  if (!h.outline || !h.lidar?.compound || h.front || h.streetWalls) return;
  const first=h.seed===645422313,k=first ? 0 : 4;
  const [x,z]=h.outline[k],[a,b]=h.outline[k+1],l=Math.hypot(a-x,b-z);
  const f=facade(kit,(x+a)/2,(z+b)/2,(z-b)/l,(a-x)/l);
  const saved=kit.material,u=first ? 1.83 : -2.37;
  for (const y of first ? [h.floor+2.13,h.floor+look.floors[0]+1.33] : [h.floor+look.floors[0]+1.32]) {
    const at=(i:number,r:number,d:number)=>f.at(u+r*Math.cos(i*Math.PI/12),y+r*Math.sin(i*Math.PI/12),d);
    for(let i=0;i<24;i++) {
      kit.material='stone';
      kit.quad(at(i,.23,.055),at(i,.33,.055),at(i+1,.33,.055),at(i+1,.23,.055),f.out);
      kit.material='glass';
      kit.tri(at(i,0,.04),at(i,.23,.04),at(i+1,.23,.04),f.out);
    }
    if (first) {
      kit.material='iron';
      for (const dx of [-.12,0,.12]) {
        const dy=Math.sqrt(.23**2-dx**2);
        f.block(u+dx-.012,u+dx+.012,y-dy,y+dy,.05,.077);
      }
    }
  }
  kit.material=saved;
}
