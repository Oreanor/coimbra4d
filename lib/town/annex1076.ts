import type { House, P } from './city.ts';
import type { Look } from './houses.ts';
import { along, sheet, type Sheet, type Wall } from './carmo505.ts';
import { dress } from './castro479.ts';
import { d, w } from './flores483.ts';
import { plan } from './surveyKit.ts';

// Four houses of 1934 that leaned on a building with a name, pulled down since (data/gone-houses.json, annex34-…, ticket 1076).
// Their plan is the town plan of 1934, their fronts are off photographs; the sides no photograph shows are left to the common rules.
// See dossiers/1934/beside-monuments-1076. Metres along a wall from its left end, heights over the floor of the house.
export const ARCOS_EAST=669741317, ARCOS_MIDDLE=1314518472, SOFIA_CORNER=173138519, THEATRE_SIDE=586278400;
const sash={pane:'sash',grid:[2,4]} as const, tall={pane:'casement',grid:[2,4]} as const, door={colour:'timberDark'} as const;

/** A lip of tiles on a cornice, across the whole wall. */
const lip=(f:Wall,y:number,out:number)=>{ f.kit.material='limeOld';f.block(0,f.l,y-.22,y,0,out-.12);f.kit.material='tile';f.block(0,f.l,y,y+.09,0,out); };
/** A white stack with a dark mouth, `deep` metres behind the wall; closed at the back, for it stands free over the roof. */
const stack=(f:Wall,u:number,half:number,deep:number,thick:number,y0:number,y1:number)=>{
  const box=(s:number,low:number,top:number)=>{ const l=u-half-s,r=u+half+s,back=-deep-thick-s;f.block(l,r,low,top,back,-deep+s);
    f.kit.quad(f.at(l,low,back),f.at(r,low,back),f.at(r,top,back),f.at(l,top,back),f.out.clone().negate()); };
  f.kit.material='white';box(0,y0,y1);f.kit.material='stoneDark';box(.06,y1,y1+.14); };

const sheets:Record<number,(h:House)=>Sheet>={
  // Calçada Martim de Freitas, the east end of the row before the aqueduct (alta-391, alta-138, alta-340): five bays, two rows, an attic row over a lip of tiles. The gable is blind below.
  [ARCOS_EAST]:()=>({floors:[3.2,3.35,2.05],
    rows:{0:[along([2.5,6.1,9.3,12.4,16.7],.5,1.45,2.7,sash),along([2.5,6.1,9.3,12.4,16.7],.52,3.75,5.15,sash),along([1.3,4.6,7.3,10.2,14,16.6],.42,7.05,8.15,sash)],
      3:[[],along([2.8,9],.6,3.75,5.15,sash),[w(5.8,.5,6.2,8.2,{...tall,balcony:'iron',rail:[4.5,7.1]})]]},
    look:{wall:'white',band:'limeOld',wide:.13},
    draw:({wall,y,detail})=>{ const f=wall(0);lip(f,y+6.6,.5);if(detail<2) { f.kit.material='limeOld';f.block(0,f.l,y+3.18,y+3.28,0,.05); } stack(f,3.1,.62,.15,.6,y+6.5,y+10.7); }}),
  // The next house, higher: five bays of arched windows, a balcony to the middle one on both floors. The gable over its neighbour is blind.
  [ARCOS_MIDDLE]:()=>{ const u=[1.6,4,6.4,8.8,11.2],arch={...tall,rise:.5} as const;
    return {floors:[2.7,3.2,3],
      rows:{0:[u.map(a=>d(a,.5,2.35,door)),u.map((a,i)=>w(a,.45,i===2 ? 2.75 : 3.2,5.05,{...arch,...(i===2 && {balcony:'iron' as const,rail:[5.5,7.3] as const})})),
          u.map((a,i)=>w(a,.45,i===2 ? 5.95 : 6.35,8.2,{...arch,...(i===2 && {balcony:'iron' as const,rail:[5.5,7.3] as const})}))],3:[[],[],[]]},
      look:{wall:'limeCream',band:'limeOld',wide:.15},
      draw:({wall,y,detail})=>{ const f=wall(0);f.kit.material='limeOld';f.block(0,f.l,y+5.72,y+5.84,0,.06);f.block(0,f.l,y+8.62,y+8.9,0,.16);if(detail<2) f.block(0,f.l,y+2.58,y+2.7,0,.05); }}; },
  // The corner of Rua da Sofia (alta-412): a gable to the square with a balcony in its top, two balconies under it, one long balcony at the right.
  [SOFIA_CORNER]:()=>({floors:[4,3.9,3.9],
    rows:{0:[[d(4.4,.75,3,door),d(8.3,.75,3,door),d(11.8,.75,3,door)],
        [w(4.4,.62,5.3,6.9,sash),w(11.8,.6,4.15,6.9,{...tall,balcony:'iron',rail:[8.1,15.3]})],
        [w(4.4,.6,8,10.7,{...tall,balcony:'iron',rail:[3,5.8],rise:.25}),w(11.8,.6,8,10.7,{...tall,balcony:'iron',rail:[10.4,13.2],rise:.25})]],
      3:[[1.9,5.8,9.7].map(a=>d(a,.7,3,door)),along([1.9,5.8,9.7],.55,4.9,6.9,tall),along([1.9,5.8,9.7],.55,8.6,10.6,tall)],2:[[],[],[]]},
    look:{wall:'white',band:'limeOld',wide:.15},
    draw:({wall,y,detail})=>{ if(detail>1) return;
      // the door in the top of the gable, over the last storey
      const f=wall(0),u=7.75,b=y+11.95;f.kit.material='limeOld';for(const s of [-1,1]) f.block(u+s*.66-.1,u+s*.66+.1,b,b+2,0,.06);f.block(u-.76,u+.76,b+2,b+2.18,0,.06);
      f.block(u-1.5,u+1.5,b-.16,b,0,.7);f.kit.material='glass';f.panel(u-.56,u+.56,b,b+2,.02);f.kit.material='white';if(!detail) f.block(u-.04,u+.04,b,b+2,.02,.05);
      f.kit.material='iron';f.block(u-1.5,u+1.5,b+.95,b+1,.64,.68);for(const s of [-1,1]) f.block(u+s*1.48-.02,u+s*1.48+.02,b+.95,b+1,0,.68);
      if(!detail) for(let a=u-1.48;a<=u+1.49;a+=.148) f.block(a-.01,a+.01,b,b+.97,.65,.67); }}),
  // Avenida Sá da Bandeira, next to the theatre (portugal-301, 1935): a blind white gable to the theatre, a long balcony and a low row under the eaves.
  [THEATRE_SIDE]:()=>{ const u=[1.9,5.7,9.4,13.2];
    return {floors:[3.7,3.2,2.3],
      rows:{0:[u.map(a=>d(a,.65,2.8,door)),u.map((a,i)=>w(a,.52,3.75,6.15,{...tall,...(!i && {balcony:'iron' as const,rail:[.4,14.7] as const})})),along(u,.45,7.45,8.6,sash)],7:[[],[],[]]},
      look:{wall:'white',band:'limeOld',wide:.13}}; },
};
/** No photograph measures the roofs: their form is from the pictures, the pitch is a guess. */
const roofs:Record<number,(h:House)=>{ eaves:number; ridge:number; slopes:[number,number,number][]; groups:number[][] }>={
  [ARCOS_EAST]:h=>{ const r=h.outline!,y=h.floor+8.6,k=.42,p=(e:number)=>[...plan(r,e).pitch(y,k,0,r[0])] as [number,number,number];return {eaves:y,ridge:y+k*6.2,slopes:[p(0),p(1),p(2),p(3)],groups:[[0,1,2,3]]}; },
  [ARCOS_MIDDLE]:h=>{ const r=h.outline!,y=h.floor+8.9,k=.46,p=(e:number)=>[...plan(r,e).pitch(y,k,0,r[0])] as [number,number,number];return {eaves:y,ridge:y+k*6.4,slopes:[p(0),p(2)],groups:[[0,1]]}; },
  [SOFIA_CORNER]:h=>{ const r=h.outline!,y=h.floor+11.8,k=.56,f=plan(r,0),l=f.l,o=(s:number):P=>f.at(s,0),
      side=(s:number,a:number)=>{ const [x,z]=o(s),q=f.pitch(y,0,a,[x,z]);return [q[0],q[1],y+q[0]*(r[0][0]-x)+q[1]*(r[0][1]-z)] as [number,number,number]; };
    return {eaves:y,ridge:y+k*l/2,slopes:[side(0,k),side(l,-k)],groups:[[0,1]]}; },
};

export const annex1076Seeds=Object.keys(sheets).map(Number);
const mine=(h:House)=>!!sheets[h.seed] && !!h.outline && !h.lidar;
export const annex1934Plot=(h:House):House=>{
  if(!mine(h) || h.front) return h;
  const roof=roofs[h.seed]?.(h);
  return {...h,floors:3,front:{from:1934,whole:true,frame:'white',wall:'white',...(roof && {roof:'eaves' as const,profile:{eaves:roof.eaves,ridge:roof.ridge}})}};
};
export const annex1934=(h:House,look:Look):Look=>{
  if(!mine(h)) return look;
  const roof=roofs[h.seed]?.(h), dressed=dress(h,look,sheet(h,sheets[h.seed](h)));
  return roof ? {...dressed,chimneys:h.seed===ARCOS_EAST ? 0 : 1,roof:{...look.roof,compound:{slopes:roof.slopes,groups:roof.groups}}} : dressed;
};
