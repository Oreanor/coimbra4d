import type { Facade } from '../../src/world3d/landmarks/parts.ts';
import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { ruaEsperanca579 } from './esperanca579.ts';

// Street photographs of the reopening, February 2025, and Commons 01/02,
// July 2025. All distances on the facade are from its midpoint.
function balcony(f:Facade,u:number,y:number,solid:boolean,near:boolean) {
  const k=f.kit,w=solid?1.06:.93,z=solid?.73:.58;
  k.material='white';
  f.block(u-w,u+w,y-.11,y+.025,0,z+.045);
  for(const s of [-1,1]){
    const x=u+s*(w-.24);
    f.block(x-.085,x+.085,y-.23,y-.11,0,z-.045);
    f.block(x-.073,x+.073,y-.32,y-.23,0,z*.58);
  }
  if(solid){
    f.block(u-w,u+w,y+.025,y+.53,z-.114,z);
    for(const x of [u-w+.055,u+w-.055]) f.block(x-.055,x+.055,y+.025,y+.53,0,z-.114);
  }
  k.material='ironWhite';
  const low=y+(solid?.53:.025),n=near?(solid?8:14):4;
  f.block(u-w,u+w,y+.965,y+1,z-.051,z);
  for(let i=0;i<=n;i++){
    const x=u-w+.019+(2*w-.038)*i/n;
    f.block(x-.015,x+.015,low,y+.965,z-.043,z-.013);
    if(i===0||i===n) {
      f.block(x-.018,x+.018,y+.965,y+1,0,z-.051);
      if(near)for(const d of [.3,.63])f.block(x-.013,x+.013,low,y+.965,z*d-.015,z*d+.015);
    }
    if(i<n && solid && near)k.beam(f.at(x,low+.02,z-.026),f.at(x+(2*w-.038)/n,y+.94,z-.026),.019,.019,f.out);
  }
}

function windowAt(u:number,half:number,y0:number,y1:number,frame='ironWhite'):Hole{
  return {u,half,y0,y1,pane:'casement',frame,grid:[2,3],sill:y0>.3};
}
function entry(u:number,half=.46,y1=2.16):Hole {
  return {u,half,y0:0,y1,pane:'door',colour:'white',fanlight:true,entryLeaf:'lowFanlight'};
}

export function esperancaLook(h:House,look:Look):Look{
  const roof=h.front?.profile;
  if(!roof)return look;
  const seed=h.seed;
  if(seed===1644539575 && roof.eaves===84.49) return {...look,roof:{...look.roof,tile:'slate'}};
  if(seed===1038166228 && roof.eaves===86.11)return {...look,base:undefined,holes(s,i,l){
    return s.first?look.holes(s,i,l).filter(o=>o.pane!=='door').map(o=>({...o,y0:.55,y1:1.04,half:Math.min(o.half,.48)})):[];
  }};
  if(seed===143424991 && roof.eaves===85.77)return {...look,floors:[2.3,roof.eaves-h.floor-2.3],
    holes(s,i,l){return look.holes(s,i,l).map(o=>({...o,y1:Math.min(o.y1,i?1.71:1.98)}));}};
  if(seed===1334645190 && roof.eaves===87.74)return {...look,holes(s,i,l){
    // 8017 abuts the bottom two levels and the 1.4 m return.
    if((s.edge===1||s.edge===2) && i<2)return [];
    return look.holes(s,i,l);
  }};
  const white=seed===2100281713 && roof.eaves===88.68,triples=seed===1265021652 && roof.eaves===87.13;
  const grey=seed===221311127 && roof.eaves===87.86,yellow=seed===550393225 && roof.eaves===87.61;
  const end=seed===1061705545 && roof.eaves===82.34;
  if(!white&&!triples&&!grey&&!yellow&&!end)return ruaEsperanca579(h,look);
  const wall=yellow?'wall':grey?'limeAsh':'white';
  const [base,next]=white?[2.67,2.77]:triples?[2.54,2.44]:grey?[2.42,2.36]:[2.26,2.11];
  const floors=end?[roof.eaves-h.floor]:[base,next,roof.eaves-h.floor-base-next];
  return {...look,wall,low:wall,wide:.077,deep:.14,band:triples?'stone':'white',frame:white?'dark':'ironWhite',
    floors,grand:false,corners:undefined,base:undefined,generatedWindows:false,belts:undefined,
    holes(s,i,l){
      if(!s.first){
        if(end && s.edge===1)return [windowAt(0,.35,1.02,2.35)];
        return look.holes(s,i,l).filter(o=>o.y0<floors[i]-.65).map(o=>({...o,y1:Math.min(o.y1,floors[i]-.33)}));
      }
      if(end)return [windowAt(-2.39,.31,.89,2.13),{u:.9,half:.8,pane:'dark',y0:.07,y1:2.31,recess:.21}];
      if(white){
        if(i===0)return [entry(-3.04,.63),windowAt(-.99,.35,1.22,1.81,'dark'),windowAt(.97,.56,.67,1.41,'dark'),
          // The pavement is level, 79.7 m by the laser of 2024. The land drawn in wide cells rises 0.4 m at this corner: the door stands on it (ticket 1089).
          {...entry(3.08,.54),surveyedEntry:true}];
        return [windowAt(-2.96,.61,.89,2.23,'dark'),windowAt(-.31,.45,.89,2.23,'dark'),windowAt(2.62,.65,.07,2.23,'dark')];
      }
      if(triples){
        if(i===0)return [windowAt(-3.41,.34,.86,1.96),entry(-1.68),entry(.52),{...entry(2.94,1.15),fanlight:false}];
        if(i===1)return [windowAt(-3.38,.33,.79,1.86),windowAt(-1.55,.59,.79,1.86),windowAt(2.71,.59,.79,1.86)];
        return [-2.84,0,2.84].flatMap(c=>[-.78,0,.78].map(q=>({...windowAt(c+q,.265,.37,1.25),sill:false})));
      }
      if(grey){
        // The chapel masks the northern bays. Keep their inferred rhythm.
        const row=look.holes(s,i,l).filter(o=>o.u-o.half>.15).map(o=>({...o,y1:Math.min(o.y1,floors[i]-.31)}));
        if(!i)return [{...entry(-3.09,1.04,2.06),blind:true,fanlight:false,entryLeaf:'tilting'},entry(-.89,.52,2.05),...row];
        return [...[-3.02,-.8].map(u=>({...windowAt(u,.47,.8,1.91),grid:[2,1] as const,apron:'stone'})),...row];
      }
      if(!i)return [entry(-3.61,.57,1.94),windowAt(-.64,.52,.67,1.82),windowAt(2.22,.51,.63,1.8),
        {...entry(4.09,.39,1.94),fanlight:false,grille:'diamond'}];
      const row=[windowAt(-3.66,.48,.68,1.79),windowAt(-.65,.53,i===2?.07:.68,1.79),windowAt(2.19,.51,.68,1.79)];
      if(i===1)row.push({...windowAt(4.07,.31,.79,1.64),grille:'grid'});
      return row;
    },front(f,levels,_top,detail){
      if(white)for(const y of levels.slice(1))balcony(f,2.62,y,true,!detail);
      if(yellow)balcony(f,-.65,levels[2],false,!detail);
      if(triples){
        f.kit.material='stone';
        for(const x of [-2.84,0,2.84])f.block(x-1.17,x+1.17,levels[2]+.238,levels[2]+.315,0,.11);
      }
    }};
}

// Low outbuilding along the western boundary of 4892. Keep the narrow
// strip separating the two roof edges open, as in both CMC surveys.
export function esperancaShed(k:MeshKit) {
  const corners=[[-986.97,780.93],[-991.26,792.39],[-988.06,793.5],[-983.76,782.18]];
  const top=corners.map(([x,z])=>v3(x,82.88+.16*(x+986.8)+.063*(z-781),z));
  k.material='tileOld';
  k.quad(top[0],top[1],top[2],top[3],v3(0,1,0));
  k.material='rough';
  for(let i=0;i<4;i++){
    const p=top[i],q=top[(i+1)%4];
    k.quad(v3(p.x,76,p.z),v3(q.x,76,q.z),q,p,v3(p.z-q.z,0,q.x-p.x));
  }
}

// The timbers exposed behind 292 in 2024 are visible between surviving walls.
export function esperancaFrame(k:MeshKit,h:House) {
  const [a,b,c,d]=h.outline!;
  function point(u:number,v:number){
    const t=(n:number)=>(1-u)*(a[n]*(1-v)+d[n]*v)+u*(b[n]*(1-v)+c[n]*v);
    return v3(t(0),85.1+.36*u,t(1));
  }
  const up=v3(0,1,0);
  k.material='rough';
  for(const [p,q] of [[point(0,0),point(1,0)],[point(1,0),point(1,1)],[point(1,1),point(0,1)],[point(0,1),point(0,0)]]){
    const r=v3(p.x,h.foot-1,p.z),s=v3(q.x,h.foot-1,q.z);
    k.quad(r,s,q,p,v3(p.z-q.z,0,q.x-p.x));
    k.quad(s,r,p,q,v3(q.z-p.z,0,p.x-q.x));
    k.beam(p,q,.17,.22,up);
  }
  k.material='timber';
  for(let i=1;i<8;i++)k.beam(point(0,i/8),point(1,i/8),.13,.14,up);
  for(const v of [0,1])k.beam(point(0,v),point(1,1-v),.16,.19,up);
  k.material='tileOld';
  k.quad(point(0,0),point(.17,0),point(.17,1),point(0,1),up);
}
