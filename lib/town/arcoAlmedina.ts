import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade, type Detail } from '../../src/world3d/landmarks/parts.ts';
import { almedinaShop, SHOP, TRUE } from './almedinaShop.ts';
import { ENTRY } from './almedinaFronts.ts';
import { yellowBlank } from './almedinaStair.ts';

// Edge numbers refer only to the six surveyed outlines in trace/arco-almedina.
// The heights are the highest neighbouring roof at the opening, including
// the jambs. Keep openings on exposed storeys above the junction.
const blocks = new Map<number,Record<number,number>>([
  [1006061788,{2:43.21}],
  [2072014029,{3:42.27,4:42.69,5:41.74}],
  [916084493,{2:48.33,3:43.1}],
  [1496646616,{1:48.6,4:56.9,8:43.51}],
  [2031687838,{6:47.56,12:49.61,14:50.2}],
  [2144336017,{0:42.65}]
]);

// CMC inventory, Rua Arco de Almedina 2–8, pp. 1–2. Three bays turn
// around the corner. The second residential floor has a continuous rail.
// On the lane the first bay stands .4 m clear of the Arco Pequeno.
export function corner(edge:number,i:number,length:number,height:number):Hole[] {
  const side = edge === 6;
  const axes = side ? [-.86,1.8,4.46] : [-2.14,0,2.14];
  if (!i) return axes.map((u,j) => {
    const door = j===0;
    return {u,half:door ? .63 : .81,pane:door?'door':'shop',y0:door?0:.32,
      y1:Math.min(height-.88,3.37),rise:.54,frame:'stone',fanlight:true};
  });
  const rail = i===2, attic = i===4;
  const span: [number,number] = side ? [-1.52,length/2] : [-length/2,3.04];
  return axes.map((u,j) => ({
    u,beside:side && j===0,half:attic ? .46 : .61,pane:'casement',frame:'stone',grid:[2,attic?1:3],
    y0:rail ? .04 : attic?1.18:.81,y1:Math.min(height-.85,attic?2.16:3.01),
    rise:attic?0:.36,sill:!rail,balcony:rail && j===0?'iron':undefined,rail:rail && j===0?span:undefined
  }));
}

export function almedinaLook(h:House,look:Look):Look {
  const limits = blocks.get(h.seed);
  if (!limits || !h.lidar?.compound || h.front || h.streetWalls) return look;
  const shop = h.seed===2072014029, office = h.seed===1006061788;
  const style:Look = shop ? {...look,wrapRails:[[3,6,0]],wall:'yellow',
    floors:[4.76,4.08,4.12,4.12,h.lidar.eaves-h.floor-17.08],
    roof:{...look.roof,tile:'lead'}} : h.seed===1496646616 ? {...look,wall:'white'} :
      h.seed===916084493 ? {...look,wall:'yellow',generatedWindows:false,wide:.1} : look;
  return {...style,holes:(side,i,l) => {
    const k=side.edge;
    if (shop && (k===0 || k===6)) {
      const bays=corner(k,i,l,style.floors[i]);
      if (i || k===0 || !look.land) return bays;
      for (const o of bays) {
        const p=side.f.at(o.u,0,.5), sill=look.land(p.x,p.z);
        o.y0=sill+(o.pane==='door' ? .05 : .48);
        o.raisedEntry=o.pane==='door';
        o.y1=3.68;
      }
      return bays;
    }
    const row=look.holes(side,i,l);
    if (k==null) return row;
    if (yellowBlank(h,k)) return []; // (drawn by almedinaStair.ts)
    if (h.seed===916084493 && k===0 && i===3 && l>2.1)
      return [-.47,.47].map((u):Hole=>({u,half:.28,y0:.89,y1:1.88,
        pane:'casement',frame:'white',grid:[3,3],sill:true}));
    // Beside the tower the paving climbs over the floor of the corner shop.
    if (h.seed===916084493 && !i && limits[k]==null && look.land) return row.map(o=>{
      const high=Math.max(...[-1,0,1].map(t=>{const p=side.f.at(o.u+t*o.half,0,.15);return look.land!(p.x,p.z);}));
      return high>o.y0+.08 && high<1 ? {...o,y0:high+.03,raisedEntry:true} : o;
    });
    const base=h.floor+style.floors.slice(0,i).reduce((a,b)=>a+b,0);
    if (h.seed===2031687838 && k===8) return row.filter(o=>base+o.y0>49.13);
    if (h.seed===2031687838 && k===10)
      return row.filter(o=>o.u+o.half<4.8 || base+o.y0>40.3);
    if (h.seed===2144336017 && k===3)
      return row.filter(o=>o.u-o.half> -1.7 || base+o.y0>41.8);
    // The short wall runs on either side of the tower extend beyond its
    // footprint. Leave the openings above their crowns at their old centres.
    if (h.seed===1496646616 && i<3) {
      if (k===0) return row.map(o=>({...o,u:o.u>0 ? -.38 : -2.04}));
      if (k===2) return row.map(o=>o.u< -2 ? {...o,u:-4.17} : o);
    }
    if (h.seed===2031687838 && k===4 && i<2)
      return row.map(o=>({...o,u:o.u< -2 ? -4.27 : o.u<0 ? -2.63 : Math.max(o.u,1.56)}));
    // Nos. 21–25, west face immediately beside the tower (CMC pp. 11–12).
    // Measured anew on a photograph of 2025 and a round panorama of 2019
    // (ticket 1426): the paving lies lower than the relief, and so do they.
    // The two balcony doors of the first floor are drawn by almedinaFronts.ts.
    if (h.seed===1496646616 && k===9) {
      const y=(v:number)=>v-style.floors.slice(0,i).reduce((a,b)=>a+b,0);
      if (!i) {
        const p=side.f.at(SHOP.low.u,0,.5), street=look.land?.(p.x,p.z) ?? 0;
        const {niche,window}=ENTRY, low=(v:number)=>v-h.floor;
        return [{u:niche.u,half:niche.half,y0:low(niche.foot),y1:low(niche.head),pane:'dark',
            recess:.9,own:true,surveyedEntry:true,raisedEntry:true},
          {u:window.u,half:window.half,y0:low(window.foot),y1:low(window.head),pane:'plain',
            own:true,lowSill:true,frame:'dark',grid:[2,1]},
          {u:SHOP.low.u,half:SHOP.low.half,y0:street+.04,y1:TRUE(SHOP.low.top),pane:'shop',
            frame:'stone',fanlight:true,surveyedEntry:true,raisedEntry:true}];
      }
      const sash=(u:number,half:number,y0:number,y1:number):Hole=>({u,half,y0:y(y0),y1:y(y1),
        pane:'sash',frame:'stone',grid:[3,4],sill:true});
      const door=(u:number,y1:number):Hole=>({u,half:.53,y0:.33,y1:y(y1),
        pane:'casement',frame:'stone',grid:[2,3],balcony:'iron'});
      // The upper light begins under this floor: the shop front draws the strip below.
      if (i===1) return [{u:SHOP.high.u,half:SHOP.high.half,y0:.04,y1:y(TRUE(SHOP.high.top)),
        pane:'casement',colour:'limeGarnet',grid:[8,4]}];
      if (i===2) return [sash(-4.6,.45,6.78,8.13),sash(-1.81,.46,6.78,8.13),sash(4.65,.48,6.83,8.18)];
      return [door(-4.65,11.63),door(-1.68,11.63),sash(4.67,.5,10.23,11.58)];
    }
    if (office && k===0 && i) {
      // Recessed rectangular glazing on the passage side. Arco Pequeno
      // occupies only the east end of this wall, up to 38.3 m.
      const axes = base<38.3 ? [-4.6,-2.14,.32] : [-4.6,-2.14,.32,2.78,4.82];
      return axes.map((u):Hole=>({u,half:.65,y0:.58,y1:look.floors[i]-.33,
        pane:'plain',frame:'white',grid:[1,1]}));
    }
    if (limits[k]==null) return row;
    if (shop && i===3 && (k===3 || k===5))
      return row.map(o=>({...o,y0:Math.max(o.y0,limits[k]+.18-base),y1:2.97}));
    if (h.seed===1496646616 && k===8 && i===3)
      return row.map(o=>({...o,y0:Math.max(o.y0,limits[k]+.18-base)}));
    return row.filter(o => {
      if (h.seed===2144336017 && o.u-o.half> -1.8) return true;
      return base+o.y0>=limits[k];
    });
  }};
}

export function almedinaTrim(kit:MeshKit,h:House,look:Look,detail:Detail=0) {
  if (h.seed===1496646616 && h.lidar?.compound && h.lidar.eaves===45.31 && h.outline) {
    const [x,z]=h.outline[9],[a,b]=h.outline[10],l=Math.hypot(a-x,b-z);
    const f=facade(kit,(x+a)/2,(z+b)/2,(z-b)/l,(a-x)/l);
    almedinaShop(f,h.floor,u=>{const p=f.at(u,0,.5);return look.land?.(p.x,p.z) ?? 0;},detail);
    if (detail) return;
    // The round light between the storeys.
    const saved=kit.material,n=16;
    const at=(i:number,r:number,d:number)=>f.at(1.43+r*Math.cos(i*Math.PI*2/n),
      h.floor+7.46+r*Math.sin(i*Math.PI*2/n),d);
    for(let i=0;i<n;i++) {
      kit.material='stone';
      kit.quad(at(i,.15,.05),at(i,.24,.05),at(i+1,.24,.05),at(i+1,.15,.05),f.out);
      kit.quad(at(i,.24,0),at(i,.24,.05),at(i+1,.24,.05),at(i+1,.24,0),at(i+.5,1,0).sub(at(i+.5,0,0)));
      kit.material='glass';
      kit.tri(at(i,0,.02),at(i,.15,.02),at(i+1,.15,.02),f.out);
    }
    kit.material=saved;
    return;
  }
  if (h.seed===2144336017) {
    const cap=h.lidar?.compound?.caps?.[0];
    if (!cap || cap.plane[2]!==42.69) return;
    const saved=kit.material,up=v3(0,1,0);
    const rim=cap.ring.map(([x,z])=>v3(x,42.71,z));
    const centre=rim.reduce((p,v)=>p.add(v),v3(0,0,0)).multiplyScalar(1/rim.length);
    centre.y=43.13;
    for (const [i,p] of rim.entries()) {
      const q=rim[(i+1)%rim.length];
      kit.material='glassRoof';
      kit.tri(p,q,centre,up);
      kit.material='ironWhite';
      kit.beam(p,q,.075,.08,up);
      kit.beam(p,centre,.06,.065,up);
      kit.beam(p.clone().lerp(q,.5),centre,.04,.05,up);
    }
    kit.material=saved;
    return;
  }
  if (h.seed!==1006061788 || h.lidar?.eaves!==44.73 || !h.lidar.compound || !h.outline) return;
  const saved=kit.material,up=v3(0,1,0);
  kit.material='white';
  for (const [i,[x,z]] of h.outline.entries()) {
    if (i===1) continue; // (towards the square the attic has its own roof edge: almedinaFronts.ts)
    const [u,v]=h.outline[(i+1)%h.outline.length];
    kit.beam(v3(x,44.93,z),v3(u,44.93,v),.15,.42,up,[true,true]);
  }
  // Deep vertical piers visible in the street photograph looking east.
  const [[x,z],[a,b]]=h.outline, length=Math.hypot(a-x,b-z);
  const along=v3((a-x)/length,0,(b-z)/length);
  for (const t of [.21,2.66,5.12,7.58]) {
    const p=v3(x,h.floor+2.94,z).addScaledVector(along,t);
    kit.beam(p,v3(p.x,44.7,p.z),.27,.44,along,[true,true]);
  }
  kit.material=saved;
}

