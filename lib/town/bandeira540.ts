import * as THREE from 'three';
import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, type Front } from './castro479.ts';
import { seated } from './bandeiraFeet.ts';
import { boards, d, roll, w } from './flores483.ts';
import { garland, mercury, posy, vase } from './mercury1131.ts';
import { front as laid, glazed, line, out, within, type Wall } from './saragoca510.ts';

// Avenida Sá da Bandeira, the lower half: nº 8–102 on the south side, nº 81–119 on the north, 2026.
// Where the land of the model lies higher than the pavement in the views, the foot of a shop window goes up to it.
// Fronts off the Street View of June and September 2026, each frame laid flat on its wall, heights tied to the laser of 2024.
// See dossiers/today/avenida-sa-da-bandeira/facades-540.md. Metres along the front from its left end, heights over the floor of the house.

type Plot=Parameters<typeof laid>[0];
/**
 * The front as measured, every rail at the foot of its own window. The engine hangs a balcony on the floor of the storey, so the floor goes up to the lowest
 * balcony; a rail between the jambs over a floor lower than its sill is drawn here. The wall keeps its colours where they were.
 */
export const front=({floors,rows,look,draw,...rest}:Plot):Front=>{
  const base=floors.map((_,i)=>floors.slice(0,i).reduce((s,v)=>s+v,0)), top=base[base.length-1]+floors[floors.length-1];
  const at=base.map((b,i)=>{ const feet=(rows[i] ?? []).filter(o=>o.balcony && !o.flush).map(o=>o.y0-.03); return feet.length ? Math.max(b,Math.min(...feet)) : b; });
  const low=rows.flatMap((row,i)=>row.filter(o=>o.flush && o.y0>at[i]+.12));
  return laid({...rest,look,floors:at.map((b,i)=>(at[i+1] ?? top)-b),rows:rows.map(row=>row.map(o=>low.includes(o) ? {...o,balcony:undefined,flush:undefined} : o)),
    draw:x=>{
      if(look.low && at[1]>base[1]+.05) { x.kit.material=look.wall ?? 'white'; x.around(0,rest.length,base[1],at[1],.015); }
      draw?.(x);
      if(x.detail<2) { x.kit.material='iron'; for(const o of low) rails(x.f,o.u-o.half-.12,o.u+o.half+.12,x.y+o.y0,x.y+o.y0+.95,.12,x.detail); }
    }});
};
/** The same measures for a second wall on the street, taken off to each storey. */
const over=(floors:readonly number[],rows:Hole[][]):Hole[][]=>rows.map((row,i)=>{
  const base=floors.slice(0,i).reduce((s,v)=>s+v,0);
  return row.map(o=>({...o,y0:Math.max(0,o.y0-base),y1:o.y1-base}));
});
/** A flat convex shape on the wall, given by its corners [along, up], from one depth to another. */
export const poly=(kit:MeshKit,f:Wall,points:readonly (readonly [number,number])[],d0:number,d1:number)=>{
  const ring=(at:number)=>points.map(([u,y])=>{ const [x,z]=f.point(u,at); return new THREE.Vector3(x,y,z); });
  kit.loft(ring(d0),ring(d1),[true,true]);
};
/** Half a disc, or a flatter bow, standing on a level line. */
export const bow=(u:number,half:number,y:number,rise:number,n=8)=>Array.from({length:n+1},(_,i)=>{ const a=Math.PI*i/n; return [u-half*Math.cos(a),y+rise*Math.sin(a)] as const; });
export const oval=(u:number,y:number,a:number,b:number,n=12)=>Array.from({length:n},(_,i)=>{ const t=2*Math.PI*i/n; return [u+a*Math.cos(t),y+b*Math.sin(t)] as const; });
/** A band bent over an arch. */
export const hood=(kit:MeshKit,f:Wall,u:number,half:number,y:number,rise:number,wide:number,by:number,n=8)=>{
  const a=bow(u,half,y,rise,n), b=bow(u,half+wide,y,rise+wide,n);
  for(let i=0;i<n;i++) poly(kit,f,[a[i],a[i+1],b[i+1],b[i]],0,by);
};
/** A hipped roof over a box standing on the front. */
export const hip=(kit:MeshKit,f:Wall,a:number,b:number,y:number,rise:number,d0:number,d1:number)=>{
  const at=(u:number,out:number,up:number)=>{ const [x,z]=f.point(u,out); return new THREE.Vector3(x,up,z); }, k=Math.min(b-a,d1-d0)*.46;
  kit.loft([at(a,d0,y),at(b,d0,y),at(b,d1,y),at(a,d1,y)],[at(a+k,d0+k,y+rise),at(b-k,d0+k,y+rise),at(b-k,d1-k,y+rise),at(a+k,d1-k,y+rise)],[true,true]);
};
/** A dormer with its own small gable: cheeks, a light, tiles. */
export const dormer=(kit:MeshKit,f:Wall,u:number,half:number,y:number,top:number,face:number,detail:number,{wall,frame='white',peak=.45,tile=peak ? 'tile' : 'lead',deep=2.2}:{wall:string;frame?:string;tile?:string;peak?:number;deep?:number})=>{
  kit.material=wall; f.slab(u-half,u+half,y,top,face-deep,face);
  kit.material=frame; f.block(u-half+.08,u+half-.08,y+.15,top-.02,face,face+.05);
  kit.material='glass'; f.panel(u-half+.24,u+half-.24,y+.28,top-.14,face+.06);
  if(detail<1) { kit.material=frame; f.block(u-.03,u+.03,y+.28,top-.14,face+.05,face+.09); }
  kit.material=tile;
  if(peak) poly(kit,f,[[u-half-.22,top],[u+half+.22,top],[u,top+peak]],face-deep-.1,face+.22); else f.slab(u-half-.06,u+half+.06,top,top+.08,face-deep,face+.08);
};
/** Uprights between two rails; one closed strip from afar. */
export const rails=(f:Wall,a:number,b:number,y0:number,y1:number,at:number,detail:number,step=.14)=>{
  f.slab(a,b,y1-.05,y1,at-.025,at+.025); f.slab(a,b,y0+.06,y0+.1,at-.02,at+.02);
  const n=Math.max(1,Math.round((b-a)/(detail ? 1.2 : step)));
  for(let i=0;i<=n;i++) { const u=a+(b-a)*i/n; f.slab(Math.max(a,u-.013),Math.min(b,u+.013),y0,y1-.05,at-.013,at+.013); }
};
export const balusters=(f:Wall,a:number,b:number,y:number,at:number,detail:number,height=.9,step=.3)=>{
  f.slab(a,b,y,y+.14,at-.13,at+.13); f.slab(a,b,y+height-.14,y+height,at-.16,at+.16);
  if(detail>1) { f.slab(a,b,y+.14,y+height-.14,at-.03,at+.03); return; }
  const n=Math.max(1,Math.round((b-a)/step));
  for(let i=0;i<n;i++) { const u=a+(b-a)*(i+.5)/n; f.slab(u-.06,u+.06,y+.14,y+height-.14,at-.06,at+.06); }
};
/** A balcony of plaster with a bowed front. */
export const bowed=(f:Wall,u:number,half:number,y0:number,y1:number,deep:number)=>{
  for(const [k,m] of [[1,.55],[.85,.8],[.6,1]] as const) f.slab(u-half*k,u+half*k,y0,y1,-.02,deep*m);
};
/** Carving left as plain swellings of stone: a crest over a window. */
export const crest=(f:Wall,u:number,y:number,half=.32,by=.14)=>{ f.slab(u-half,u+half,y,y+.16,0,by*.7); f.slab(u-half*.55,u+half*.55,y+.12,y+.36,0,by); };
export const arched=(u:number,half:number,y0:number,y1:number,rise:number,more:Partial<Hole>={}):Hole=>w(u,half,y0,y1,{rise,...more});
export const shop=(u:number,half:number,y0:number,y1:number,more:Partial<Hole>={}):Hole=>({u,half,y0,y1,pane:'shop',own:true,...more});
export const G23={grid:[2,3] as const}, G21={grid:[2,1] as const};
export const whole=(f:Front):Front=>({...f,parts:true});
export const gravel:Look['roof']={form:'flat',tile:'gravel',pitch:0,over:0};

// ---- 894: two wings with rounded balconies and a tower between them ------------------------------------------------
const F894=[3.3,3.5,3.75,3.75,2.85];
/** Three windows of a wing behind its long balconies. The parapets stand a metre before the wall, so they are lower than the flattened view shows. */
const wing894=(us:readonly [number,number,number],mid:number,foot:readonly number[]=[.1,.1,.1]):Hole[][]=>[
  [roll(us[0],.7,foot[0],1.85,.97),shop(us[1],mid,foot[1],1.9),roll(us[2],.7,foot[2],1.85,.97)],
  us.map((u,i)=>w(u,i===1 ? .8 : .58,3.65,5.7,G21)),
  ...[7.05,10.75,14.45].map(y=>us.map((u,i)=>w(u,i===1 ? .75 : .55,y,y+2.15,G21)))];
const front894:Front=(()=>{
  const left=front({length:9.6,floors:F894,rows:wing894([2.4,5.1,8.05],1.4),look:{wall:'limeRose',low:'limeCream',band:'white',wide:.12}});
  const west=wing894([10.4,13.1,16.1],1.5,[.62,1.08,1.2]), tower:Hole[][]=[[roll(3,.5,.1,1.85,.97),d(5.2,.9,1.95,{glazed:true,colour:'ironWhite'}),roll(7.3,.45,.1,1.85,.97)],
    [w(2.95,.48,3.85,5.95,G21),w(5.05,.82,3.85,5.95,{grid:[3,1]}),w(7.2,.55,3.85,5.95,G21)],
    ...[8.15,11.75,15.3].map(y=>[w(3,.72,y,y+1.45,G21),w(7,.72,y,y+1.45,G21)])];
  return {...left,parts:true,rows:{...left.rows,2:over(F894,tower.map((row,i)=>[...row,...west[i]]))},
    draw:({kit,side,y,detail})=>{
      const a=side(0), b=side(2);
      // Lights over the shops, with their stone frames.
      for(const [f,list] of [[a,[[2.4,.7],[5.1,1.4],[8.05,.7]]],[b,[[3,.5],[5.2,.9],[7.3,.45],[10.4,.7],[13.1,1.5],[16.1,.7]]]] as const) for(const [u,k] of list) {
        kit.material='white'; f.block(u-k-.12,u+k+.12,y+2.25,y+3.02,0,.05); kit.material='glass'; f.panel(u-k,u+k,y+2.36,y+2.9,.06); }
      // The pavement lies up to 1.6 m under the floor here: frames, shutters and glass go down to it on the face of the wall. The sills are behind a hoarding in the views.
      for(const [u,k,what] of [[3,.5,'shutter'],[5.2,.9,'door'],[7.3,.45,'shutter'],[10.4,.7,'shutter'],[13.1,1.5,'shop'],[16.1,.7,'shutter']] as const) {
        const low=y-1.75, high=y+(what==='shutter' ? 1.85 : 1.93);
        kit.material='white'; b.block(u-k-.12,u+k+.12,low,high+.12,0,.05);
        if(what==='shutter') { kit.material='limeAsh'; b.block(u-k,u+k,low,high,.05,.07); if(!detail) { kit.material='limeSmoke'; for(let t=low+.1;t<high;t+=.12) b.block(u-k,u+k,t,t+.015,.07,.08); } continue; }
        const n=what==='door' ? 2 : 3; kit.material=what==='door' ? 'ironWhite' : 'timberWorn'; b.block(u-k,u+k,low,high,.05,.07); kit.material='glass';
        for(let i=0;i<n;i++) b.block(u-k+2*k*i/n+.07,u-k+2*k*(i+1)/n-.07,y-1.15,high-.08,.07,.09);
      }
      for(const at of [6.45,9.85,13.15]) for(const [f,p,q,end] of [[a,.35,9.6,-1],[b,8.85,17.05,1]] as const) {
        kit.material='limeRose';
        for(const [cut,deep] of [[0,.5],[.12,.78],[.35,.95],[.75,1.05]] as const) f.slab(end<0 ? p+cut : p,end>0 ? q-cut : q,y+at,y+at+1.12,-.02,deep);
        kit.material='white'; f.slab(end<0 ? p+.35 : p,end>0 ? q-.35 : q,y+at+1.12,y+at+1.19,.86,1.1); f.slab(end<0 ? p+.35 : p,end>0 ? q-.35 : q,y+at+.12,y+at+.17,1.04,1.09);
        if(detail<2) { const m=(p+q)/2; for(const c of [m-1.7,m+1.7]) for(const k of [-.42,0,.42]) f.slab(c+k-.14,c+k+.14,y+at-.42,y+at,0,.75); }
      }
      kit.material='white';
      for(const u of [3,7]) { b.slab(u-1.3,u+1.3,y+7.8,y+8.08,0,.35); if(!detail) for(const at of [11.05,14.55]) b.slab(u-.1,u+.1,y+at,y+at+.42,0,.3); }
      if(!detail) for(const [f,list] of [[a,[[5.1,.8]]],[b,[[2.95,.48],[5.05,.82],[7.2,.55],[10.4,.58],[13.1,.8],[16.1,.58]]]] as const) for(const [u,k] of list) rails(f,u-k,u+k,y+3.72,y+4.6,.07,0,.13);
      // The three arched lights of the tower, a strip of wall over them, then the level eaves of a hipped roof on all four sides.
      b.slab(1.6,8.3,y+18.25,y+18.5,0,.5); if(!detail) for(const u of [2,3.5,5,6.5,7.9]) b.slab(u-.1,u+.1,y+17.95,y+18.25,0,.35);
      for(const u of [2.9,5,7.1]) { kit.material='white'; poly(kit,b,[[u-.68,y+18.5],...bow(u,.68,y+19.25,.62),[u+.68,y+18.5]],0,.06); kit.material='glass'; poly(kit,b,[[u-.5,y+18.58],...bow(u,.5,y+19.25,.46),[u+.5,y+18.58]],.05,.08);
        if(!detail) { kit.material='white'; b.slab(u-.03,u+.03,y+18.55,y+19.7,.07,.12); b.slab(u-.5,u+.5,y+19.22,y+19.28,.07,.12); } }
      kit.material='limeCream'; b.slab(-.3,9.15,y+20.4,y+20.58,-15.6,.3); kit.material='tile'; b.slab(-.65,9.5,y+20.58,y+20.68,-15.95,.65); hip(kit,b,-.65,9.5,y+20.68,1.8,-15.95,.65);
      // The wings: a hollow moulding under the edge of the tiles.
      for(const [f,p,q] of [[a,0,9.6],[b,8.85,17.3]] as const) { kit.material='limeRose'; f.slab(p,q,y+16.7,y+16.86,-.1,.16); f.slab(p,q,y+16.86,y+17,-.1,.32); kit.material='tile'; f.slab(p,q,y+17,y+17.12,-.1,.55); }
    }};
})();

// ---- 615: a pair of houses under one front, a tower at either end -------------------------------------------------
const L615=25.8, both=(us:readonly number[])=>[...us,...us.map(u=>L615-u).reverse()].sort((p,q)=>p-q);
const front615=front({length:L615,floors:[4.7,3.9,4.2,2.94],
  rows:[[arched(2.9,.85,.15,3.2,.75,{pane:'shop',own:true}),arched(7.6,.65,.15,3.3,.6,{pane:'shop',own:true}),boards(11.35,.55,3.9,'wine',{fanlight:true}),boards(14.45,.55,3.9,'wine',{fanlight:true}),arched(18.2,.65,.15,3.3,.6,{pane:'shop',own:true}),arched(22.9,.85,.15,3.2,.75,{pane:'shop',own:true})],
    [...[2.3,3.5].map((u,i)=>arched(u,.42,5,7.6,.15,{...G23,...(i ? {} : {balcony:'iron',rail:[1,4.8]})})),w(7.6,.52,5.8,7.7,G23),out(11.35,.5,5,7.7,9.9,15.9,G23),w(14.45,.5,5,7.7,G23),w(18.2,.52,5.8,7.7,G23),
      ...[22.3,23.5].map((u,i)=>arched(u,.42,5,7.6,.15,{...G23,...(i ? {} : {balcony:'iron',rail:[21,24.8]})}))],
    [...[2.3,3.5].map((u,i)=>w(u,.42,8.95,11.8,{...G23,...(i ? {} : {balcony:'iron',rail:[1,4.8]})})),out(7.6,.52,8.95,11.3,6.4,8.8,G23),w(11.35,.46,9.6,11.4,G23),w(14.45,.46,9.6,11.4,G23),out(18.2,.52,8.95,11.3,17,19.4,G23),
      ...[22.3,23.5].map((u,i)=>w(u,.42,8.95,11.8,{...G23,...(i ? {} : {balcony:'iron',rail:[21,24.8]})}))],
    [...[1.65,2.9,4.15].map((u,i)=>arched(u,.42,13.05,15,.36,{...G23,...(i ? {} : {balcony:'iron',rail:[.5,5.3]})})),w(7.6,.4,13.5,14.6),out(11.35,.45,13.05,14.65,10.4,12.4,G23),out(14.45,.45,13.05,14.65,13.4,15.4,G23),w(18.2,.4,13.5,14.6),
      ...[21.65,22.9,24.15].map((u,i)=>arched(u,.42,13.05,15,.36,{...G23,...(i ? {} : {balcony:'iron',rail:[20.5,25.3]})}))]],
  look:{wall:'limeCream',band:'limeTan',wide:.16,frame:'ironWhite'},
  draw:({kit,f,y,around,detail})=>{
    kit.material='limeGrey'; around(0,L615,-1,.75,.05);
    for(const [t,k] of [[4.45,.12],[8.45,.12],[12.72,.2]] as const) line(kit,f,'limeSand',y+t,y+t+.2,k);
    kit.material='azulejo'; for(const [a,b] of [[5.8,9.2],[16.6,20]]) f.block(a,b,y+12.1,y+12.6,0,.04);
    kit.material='limeSand'; for(const u of [0,5.45,9.3,16.1,19.95,25.4]) f.block(u,u+.4,y+.75,y+15,0,.09);
    f.slab(5.8,20,y+14.95,y+15.25,-.3,.3);
    // Consoles under the balconies.
    if(detail<2) for(const [t,us] of [[4.65,both([1.4,4.4,10.3,12.2])],[8.6,both([1.4,4.4,6.8,8.4])],[12.75,both([1.1,4.7,10.7,12.1])]] as const) for(const u of us) { f.slab(u-.13,u+.13,y+t-.3,y+t,0,.6); f.slab(u-.11,u+.11,y+t-.65,y+t-.3,0,.3); }
    // The towers, tiled under the eaves.
    for(const a of [0,20.05]) { const b=a+5.75;
      kit.material='limeCream'; f.slab(a,b,y+15.4,y+18.2,-5.4,.02); kit.material='azulejo'; f.block(a+.7,b-.7,y+15.62,y+15.95,.02,.05);
      kit.material='limeSand'; f.block(a,b,y+16.5,y+16.68,0,.14); f.block(a,b,y+17.85,y+18.2,0,.3);
      kit.material='dark'; if(!detail) for(const k of [1.4,2.87,4.35]) f.block(a+k-.07,a+k+.07,y+17,y+17.4,0,.04);
      kit.material='tile'; hip(kit,f,a-.5,b+.5,y+18.2,1.7,-5.9,.6);
    }
    // The gable between the two halves, its chimney behind.
    kit.material='limeCream'; f.slab(10.2,15.6,y+15.2,y+16.1,-.6,.05); poly(kit,f,[[10.2,y+16.1],[15.6,y+16.1],[14.1,y+17],[11.7,y+17]],-.6,.05);
    kit.material='limeSand'; hood(kit,f,12.9,.75,y+15.1,.75,.2,.16); f.slab(12.6,13.2,y+12.9,y+15.6,0,.35); crest(f,12.9,y+15.6,.5,.35);
    kit.material='stoneOld'; f.slab(12.1,13.7,y+16.9,y+17.7,-1.6,-.6);
  }});

export const door3=(u:number,half:number,y1:number,rise:number,colour:string):Hole=>d(u,half,y1,{rise,colour,blind:true});
const fronts=new Map<number,Front>([
  [1217985486,front894],
  [1344385466,front615],
  // 8338, nº 16. A shop two metres wide in the gap, a terrace with an iron rail on top.
  [1587380716,{floors:[3.05],rows:{0:[[]],1:[[d(.93,.5,1.7,{rise:.45,glazed:true,colour:'dark'})]],2:[[]]},look:{wall:'orange',band:'limeCream',wide:.18,roof:gravel},
    draw:({kit,side,y,detail})=>{ const f=side(1); kit.material='limeCream'; f.slab(0,f.l,y+2.95,y+3.12,-.2,.14); kit.material='iron'; rails(f,.05,f.l-.05,y+3.12,y+4,-.05,detail); }}],
  // 3433, nº 18–20. Weathered pink, four axes of stone frames with ears, a rail before the two long windows on the left.
  [608855377,front({length:11,floors:[4.2,3.6,4,2.58],
    rows:[[boards(1.55,.5,3.3,'timberDark',{fanlight:true}),shop(6.8,2.75,.2,3.1)],
      [within(1.55,.45,4.6,7.1,G23),...[4.45,6.85,9.25].map(u=>w(u,.45,5.15,7.1,G23))],
      [within(1.55,.45,8.15,10.65,G23),...[4.45,6.85,9.25].map(u=>w(u,.45,8.75,10.65,G23))],
      [1.55,4.45,6.85,9.25].map(u=>w(u,.45,12.3,13.75,G23))],
    look:{wall:'limeRose',low:'limeGrey',band:'limeSmoke',wide:.2,frame:'timberWorn'},
    draw:({kit,f,y,detail})=>{
      line(kit,f,'limeSmoke',y+4.02,y+4.25,.12); line(kit,f,'limeSmoke',y+7.75,y+7.92,.07);
      kit.material='limeRose'; f.slab(0,11,y+14.2,y+14.6,-.3,.02); kit.material='limeSmoke'; f.slab(0,11,y+14.55,y+15,-.35,.22); for(const u of [0,2.75,10.6]) f.block(u,u+.4,y+4.25,y+14.6,0,.06);
      kit.material='wine'; for(const u of [.75,2.4]) f.block(u-.18,u+.18,y+.9,y+3.5,0,.04);
      if(detail<2) { kit.material='limeSmoke'; for(const u of [1.55,4.45,6.85,9.25]) for(const t of [7.3,10.85,13.93]) { f.block(u-.78,u+.78,y+t,y+t+.12,0,.12); f.block(u-.14,u+.14,y+t+.1,y+t+.3,0,.12); } }
    }})],
  // 1951, nº 22–32. Ochre between stone pilasters, triple arches below on green tiles, two long balconies, urns on the cornice.
  [899635791,front({length:18.6,floors:[4.4,3.75,4.57],
    rows:[[...[[2.65,.36],[4.3,.9],[5.95,.36]].map(([u,k])=>arched(u,k,.1,2.55,k>.5 ? .8 : .36,{pane:'shop',own:true})),door3(9.3,.52,2.75,.5,'timberDark'),...[[12.65,.36],[14.3,.9],[15.95,.36]].map(([u,k])=>arched(u,k,.1,2.55,k>.5 ? .8 : .36,{pane:'shop',own:true}))],
      [out(3,.46,4.75,7.2,1.9,6.7,G23),w(5.6,.46,4.75,7.2,G23),within(9.3,.46,4.75,7.2,G23),out(13,.46,4.75,7.2,11.9,16.7,G23),w(15.6,.46,4.75,7.2,G23)],
      [3,5.6,9.3,13,15.6].map(u=>w(u,.46,9.05,10.95,G23))],
    look:{wall:'ochre',low:'shutter',band:'limeSand',wide:.2,frame:'timberWorn'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeSand'; around(1.9,6.7,0,4.2,.05); around(11.9,16.7,0,4.2,.05); around(0,18.6,-1,.8,.07);
      hood(kit,f,9.3,.66,y+2.75,.66,.35,.12);
      for(const u of [1.25,7,11.2,16.95]) { f.block(u,u+.4,y+.8,y+12,0,.12); f.block(u-.02,u+.42,y+7.9,y+8.3,0,.18); }
      line(kit,f,'limeSand',y+4.2,y+4.45,.2); line(kit,f,'limeSand',y+8.05,y+8.2,.08); line(kit,f,'limeSand',y+11.85,y+12.1,.12);
      kit.material='limeSand'; f.slab(0,18.6,y+12.1,y+12.6,-.3,.25); f.slab(0,18.6,y+12.6,y+13,-.4,.5);
      if(detail<2) { kit.material='stoneOld'; for(const u of [1,3,4.2,5.4,7.5,8.3,9.3,10.3,11.1,13.2,14.4,15.6,17.6]) { f.slab(u-.1,u+.1,y+13,y+13.2,-.1,.1); f.slab(u-.17,u+.17,y+13.2,y+13.5,-.17,.17); f.slab(u-.09,u+.09,y+13.5,y+13.65,-.09,.09); }
        kit.material='limeSand'; for(const u of [3,5.6,9.3,13,15.6]) for(const t of [7.42,11.15]) { f.block(u-.75,u+.75,y+t,y+t+.13,0,.14); crest(f,u,y+t+.1,.28); } }
    }})],
  // 2336, nº 34–42. Cream over red tiles: three storeys on the left, two under a balustraded terrace on the right.
  [1312427605,whole(front({length:14.3,floors:[4.45,3.45,7.35],
    rows:[[boards(1.2,.5,3.8,'wine'),shop(3.75,.95,.2,3.85),glazed(6.3,.48,3.85),shop(8.35,.45,.2,3.85),shop(10.9,.95,.2,3.85),glazed(13.35,.45,3.85)],
      [w(1.2,.46,5.85,7.55,G23),out(3.75,.46,4.95,7.6,2.65,4.85,G23),w(6.3,.46,5.85,7.55,G23),w(8.4,.46,5.85,7.55,G23),out(10.95,.46,4.95,7.6,9.7,12.2,G23),w(13.35,.42,5.85,7.55,G23)],
      [w(1.2,.46,9.8,11.7,G23),out(3.75,.46,8.75,11.7,2.85,4.65,G23),w(6.3,.46,9.8,11.7,G23)]],
    look:{wall:'limeOld',low:'wine',band:'limeSand',wide:.16,frame:'wine'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeSand'; around(0,14.3,-1,.95,.05); line(kit,f,'limeSand',y+4.1,y+4.35,.1);
      for(const [u,k] of [[1.2,.5],[3.75,.95],[6.3,.48],[8.35,.45],[10.9,.95],[13.35,.45]]) for(const s of [-1,1]) f.block(Math.max(0,Math.min(u+s*(k+.13)-.12,14.06)),Math.min(14.3,Math.max(u+s*(k+.13)+.12,.24)),y+.95,y+4.1,0,.06);
      kit.material='limeOld'; f.slab(0,7.7,y+13.9,y+14.45,-.2,.12); f.slab(0,7.7,y+14.45,y+14.8,-.2,.32); f.slab(0,7.7,y+14.8,y+15.2,-.2,.55);
      for(const u of [2.3,4.9]) dormer(kit,f,u,.55,y+15.2,y+16.2,-.6,detail,{wall:'limeOld'});
      kit.material='limeOld'; f.slab(7.7,14.3,y+7.85,y+8.6,-.25,0); f.slab(7.7,14.3,y+8.6,y+8.78,-.3,.25);
      kit.material='limeAsh'; for(const [a,b] of [[8.05,10.6],[10.9,13.95]]) balusters(f,a,b,y+8.78,-.05,detail); for(const u of [7.72,10.6,13.95]) f.slab(u,u+.33,y+8.78,y+9.75,-.22,.12);
    }}))],
  // 2223, nº 44–52. Pink over a stone foot, arches in the bay on the left, an attic behind a balustrade under deep eaves.
  [2101250898,front({length:17,floors:[5.85,3.7,3.6,4.42],
    rows:[[arched(1.5,.6,.9,4.2,.6,{pane:'dark'}),door3(4,.55,4.4,.5,'timberDark'),...[7.6,11.2,14.8].map(u=>w(u,.5,3.25,5.1,G23))],
      [arched(1.5,.5,6.05,8.2,.48,{...G23,balcony:'iron',rail:[.3,5.3]}),arched(4,.5,6.05,8.2,.48,G23),...[7.6,11.2,14.8].map(u=>w(u,.5,7,8.75,G23))],
      [within(1.5,.46,9.75,11.6,G23),within(4,.46,9.75,11.6,G23),...[7.6,11.2,14.8].map(u=>w(u,.5,10.3,12,G23))],
      [1.5,4,7.6,11.2,14.8].map(u=>arched(u,.42,14.6,15.4,.2,G21))],
    look:{wall:'rose',band:'limeSand',wide:.18,frame:'limeCream',roof:{form:'hip',tile:'tile',pitch:.45,over:.9,under:'limePeach'}},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeTan'; around(0,17,-1,2.15,.06);
      kit.material='dark'; for(const [a,b] of [[7.3,8.7],[10.4,12],[14.1,15.7]]) f.block(a,b,y+.55,y+1.95,.06,.08);
      line(kit,f,'limeSand',y+5.7,y+5.9,.14); line(kit,f,'limeSand',y+9.35,y+9.5,.06);
      kit.material='limeSand'; for(const u of [.02,5.4,16.6]) f.block(u,u+.38,y+2.15,y+12.7,0,.08); hood(kit,f,1.5,.78,y+4.2,.78,.25,.1); hood(kit,f,4,.73,y+4.4,.68,.25,.1); hood(kit,f,1.5,.68,y+8.2,.66,.18,.1); hood(kit,f,4,.68,y+8.2,.66,.18,.1);
      f.slab(0,17,y+12.7,y+13.15,-.1,.4); balusters(f,.35,16.65,y+13.15,.2,detail,1); for(const u of [0,5.35,16.65]) f.slab(u,u+.35,y+13.15,y+14.3,.02,.38);
      kit.material='limePeach'; f.slab(0,17,y+17.3,y+17.45,-.1,.95); kit.material='tile'; f.slab(0,17,y+17.45,y+17.6,-.1,1);
      if(detail<2) for(const u of [7.6,11.2,14.8]) for(const t of [5.3,8.95,12.2]) { f.block(u-.7,u+.7,y+t,y+t+.12,0,.12); crest(f,u,y+t+.08,.3,.1); }
    }})],
  // 2554, nº 54–60. A blue-grey pair, three axes to each half, four dormers, a balcony in the middle of either.
  [1480082598,front({length:15.5,floors:[4.3,3.9,4.84],
    rows:[[shop(3,1.65,.2,3.55),boards(6.1,.5,3.5,'wine',{fanlight:true}),boards(9.2,.5,3.5,'wine',{fanlight:true}),glazed(11.3,.5,3.5,'azulejoBlue'),shop(13.3,.5,.2,3.5)],
      [w(1.9,.5,5.6,7.4,G23),out(4,.5,4.75,7.45,2.8,5.2,G23),w(6.1,.5,5.6,7.4,G23),w(9.2,.5,5.6,7.4,G23),out(11.3,.5,4.75,7.45,10.1,12.5,G23),w(13.35,.5,5.6,7.4,G23)],
      [1.9,4,6.1,9.2,11.3,13.35].map(u=>w(u,.5,9.2,11,G23))],
    look:{wall:'limeSmoke',band:'limeSand',wide:.17,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeSand'; around(0,15.5,-1,.9,.04); for(const u of [.02,7.6,15.2]) f.block(u,u+.26,y+.9,y+12,0,.05); line(kit,f,'limeSand',y+8,y+8.12,.05);
      f.slab(0,15.5,y+12,y+12.5,-.1,.18); f.slab(0,15.5,y+12.5,y+13.05,-.1,.42);
      if(!detail) for(let u=.2;u<15.3;u+=.32) f.block(u,u+.16,y+12.3,y+12.5,.18,.26);
      if(detail<2) for(const u of [1.9,4,6.1,9.2,11.3,13.35]) for(const t of [7.65,11.2]) f.block(u-.76,u+.76,y+t,y+t+.14,0,.14);
      for(const u of [2.1,6,9.2,13]) dormer(kit,f,u,.52,y+13.05,y+14.05,-.7,detail,{wall:'limeOld'});
    }})],
  // 2159, nº 62–68. Cream, one shop from end to end, a glazed stair on the right, the top storey behind an iron rail.
  [208642568,front({length:14.3,floors:[5,3.4,3.1,3.69],
    rows:[[shop(6.75,5.3,.95,3.7),glazed(13.1,.6,3.7)],
      [...[2.35,5.2,8,10.8].map(u=>w(u,.52,5.85,7.75,G23)),w(13.5,.6,5.05,8.35,{grid:[3,4]})],
      [...[2.35,5.2,8,10.8].map(u=>within(u,.48,8.75,10.6,G23)),w(13.5,.6,8.5,10.95,{grid:[3,3]})],
      [2.35,5.2,8,10.8,13.3].map((u,i)=>w(u,.5,11.55,13.05,{...G23,...(i ? {} : {balcony:'iron',rail:[.1,14.2]})}))],
    look:{wall:'limeLemon',low:'limeTan',band:'limeWarm',wide:.13,frame:'white'},
    draw:({kit,f,y,detail})=>{
      line(kit,f,'limeTan',y+3.8,y+4,.18); line(kit,f,'limeTan',y+4.7,y+5,.12); line(kit,f,'limeWarm',y+11.1,y+11.4,.3); line(kit,f,'limeWarm',y+14.75,y+15.15,.3);
      kit.material='limeWarm'; f.block(1.4,11.8,y+5.5,y+5.7,0,.12);
      if(detail<2) for(const u of [2.35,5.2,8,10.8]) { hood(kit,f,u,.62,y+7.95,.12,.12,.12,4); hood(kit,f,u,.6,y+13.15,.12,.1,.1,4); }
    }})],
  // 4294, nº 70–72. Yellow of about 1910: tile panels beside the windows in the middle, a dark modern shop below.
  [1546334709,front({length:9.1,floors:[4.3,4.2,3.3,3.53],
    rows:[[shop(3.6,2.75,.4,3.55),d(7.3,.55,3,{colour:'dark',blind:true})],
      [w(1.4,.45,6.2,7.75,G23),within(4.6,.46,5.35,7.8,G23),w(7.7,.45,6.2,7.75,G23)],
      [w(1.4,.45,9.5,11,G23),within(4.6,.46,8.75,11.1,G23),w(7.7,.45,9.5,11,G23)],
      [1.4,4.6,7.7].map(u=>arched(u,.42,12.7,13.8,.12,G23))],
    look:{wall:'limeLemon',low:'slate',band:'limeSand',wide:.17,frame:'white'},
    draw:({kit,f,y,detail})=>{
      line(kit,f,'limeSand',y+8.38,y+8.55,.08); line(kit,f,'limeSand',y+11.7,y+11.85,.08);
      kit.material='orange'; for(const u of [3.7,5.5]) f.block(u-.24,u+.24,y+6.05,y+7.8,0,.04); f.block(3.45,4,y+9.4,y+11,0,.04); f.block(5.2,5.75,y+9.4,y+11,0,.04);
      kit.material='shutter'; if(!detail) for(const u of [3.7,5.5]) for(const t of [6.3,6.9,7.5,9.8,10.4]) f.block(u-.13,u+.13,y+t,y+t+.24,.04,.06);
      kit.material='limeSand'; hood(kit,f,4.6,1.3,y+10.1,1.35,.18,.1);
      kit.material='azulejoBlue'; f.block(3.4,5.8,y+14.75,y+15,0,.05);
      kit.material='limeSand'; f.slab(0,9.1,y+15.05,y+15.4,-.2,.35); poly(kit,f,[[3.2,y+15.4],[6,y+15.4],[5.5,y+15.8],[3.7,y+15.8]],-.3,.1);
      if(detail<2) { for(const u of [2.4,3,6.2,6.8]) { f.slab(u-.1,u+.1,y+15.4,y+15.95,-.15,.1); f.slab(u-.15,u+.15,y+15.95,y+16.15,-.2,.15); } for(const u of [2.7,6.5]) f.slab(u-.2,u+.2,y+13.9,y+15.05,0,.12); }
    }})],
  // 3509, nº 74–76. Its twin with the ground floor kept: three round arches of stone.
  [2143203937,front({length:9.1,floors:[4.05,3,3.15,3.28],
    rows:[[door3(1.45,.5,2.35,.48,'timberDark'),arched(4.55,.88,.1,2.2,.85,{pane:'shop',own:true}),door3(7.65,.5,2.35,.48,'timberDark')],
      [w(1.45,.45,5,6.55,G23),within(4.55,.48,4.3,6.65,G23),w(7.65,.45,5,6.55,G23)],
      [w(1.45,.45,8.25,9.8,G23),within(4.55,.48,7.45,9.9,G23),w(7.65,.45,8.25,9.8,G23)],
      [1.45,4.55,7.65].map(u=>arched(u,.42,11.5,12.5,.12,G23))],
    look:{wall:'limeSand',low:'limeTan',band:'limeWarm',wide:.17,frame:'limeCream'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeTan'; around(0,9.1,-1,.7,.06); hood(kit,f,1.45,.67,y+2.35,.65,.3,.12); hood(kit,f,7.65,.67,y+2.35,.65,.3,.12); hood(kit,f,4.55,1.05,y+2.2,1.02,.35,.14);
      line(kit,f,'limeTan',y+3.9,y+4.1,.14); line(kit,f,'limeTan',y+6.92,y+7.08,.12); line(kit,f,'limeTan',y+10.05,y+10.2,.1);
      kit.material='orange'; for(const u of [3.65,5.45]) for(const [a,b] of [[4.9,6.6],[8.1,9.85]]) f.block(u-.22,u+.22,y+a,y+b,0,.04);
      kit.material='shutter'; if(!detail) for(const u of [3.65,5.45]) for(const t of [5.2,5.8,8.4,9.1]) f.block(u-.12,u+.12,y+t,y+t+.24,.04,.06);
      kit.material='azulejoBlue'; f.block(3.4,5.7,y+12.95,y+13.15,0,.05);
      kit.material='limeSand'; f.slab(0,9.1,y+13.15,y+13.5,-.2,.35); poly(kit,f,[[3.2,y+13.5],[5.9,y+13.5],[5.4,y+13.85],[3.7,y+13.85]],-.3,.1);
      if(detail<2) for(const u of [2.4,3,6.1,6.7]) { f.slab(u-.1,u+.1,y+13.5,y+14,-.15,.1); f.slab(u-.15,u+.15,y+14,y+14.2,-.2,.15); }
    }})],
  // 430, nº 78–92. Dark red, two tall storeys, a great arched window over a stone balcony and twin doors in the middle.
  [1006544851,front({length:30,floors:[5.45,5.4],
    rows:[[shop(2.7,1.4,.2,4.05),shop(8.25,2.3,1.25,4.05),door3(14.1,.62,3.55,.6,'timberDark'),door3(15.9,.62,3.55,.6,'timberDark'),shop(21.75,2.3,.2,4.05),shop(27.3,1.4,.2,4.05)],
      [...[1.8,3.6,7,9.5].map(u=>w(u,.55,6.45,8.85,G23)),arched(15,1.6,6.55,8.2,1.5,{grid:[4,1]}),...[20.5,23,26.4,28.2].map(u=>w(u,.55,6.45,8.85,G23))]],
    look:{wall:'red',band:'limeTan',wide:.24,frame:'limeCream',onSteps:true,frontAfar:true},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeTan'; around(0,30,-1,.75,.06); around(12.7,17.3,.75,3.6,.1); hood(kit,f,15,2,y+3.6,1.3,.35,.25); hood(kit,f,15,1.84,y+8.2,1.74,.3,.22);
      for(const u of [.02,4.95,11.3,18.1,24.45,29.38]) f.block(u,u+.6,y+.75,y+10.1,0,.14);
      if(!detail) { kit.material='limeSmoke'; for(const u of [.02,4.95,11.3,18.1,24.45,29.38]) for(let t=1.2;t<5;t+=.5) f.block(u,u+.6,y+t,y+t+.04,.14,.15); }
      line(kit,f,'limeTan',y+5.3,y+5.5,.16); line(kit,f,'limeTan',y+9.75,y+9.92,.1);
      kit.material='limeTan'; for(const [a,b] of [[0,11.3],[18.7,30]]) { f.slab(a,b,y+10.1,y+10.5,-.3,.25); f.slab(a,b,y+10.5,y+10.95,-.4,.4); }
      for(const u of [2.7,27.3]) { f.block(u-1.6,u+1.6,y+5.6,y+6.3,0,.12); if(!detail) { kit.material='limeSmoke'; for(let k=-1.35;k<1.4;k+=.3) f.block(u+k,u+k+.13,y+5.75,y+6.15,.12,.15); kit.material='limeTan'; } }
      // The middle rises over the rest to the carving of Mercury: mercury1131.ts.
      kit.material='red'; f.slab(11.6,18.4,y+10.1,y+12,-1.2,.05); kit.material='limeTan'; for(const u of [11.3,18.1]) { f.block(u-.02,u+.62,y+10.1,y+12.4,0,.2); f.slab(u-.02,u+.62,y+12.9,y+13.05,-.4,.25); posy(kit,f,u+.3,y+13.05,.36,0,detail); kit.material='limeTan'; }
      f.slab(11.2,18.8,y+12,y+12.4,-1.2,.3); f.slab(11.05,18.95,y+12.4,y+12.9,-1.2,.5);
      mercury(kit,f,15,y+12.9,detail); kit.material='limeTan';
      f.slab(12.5,17.5,y+5.55,y+5.85,-.02,.95); f.slab(12.5,17.5,y+5.85,y+6.6,.75,.95); for(const u of [12.5,17.3]) f.slab(u,u+.2,y+5.85,y+6.6,-.02,.75); for(const u of [12.9,15,17.1]) { f.slab(u-.2,u+.2,y+5.1,y+5.55,0,.75); f.slab(u-.16,u+.16,y+4.75,y+5.1,0,.4); }
      if(!detail) { kit.material='limeSmoke'; for(let u=12.75;u<17.3;u+=.36) f.slab(u,u+.16,y+6,y+6.42,.94,.97); kit.material='limeTan'; }
      if(detail<2) { for(const u of [1.8,3.6,7,9.5,20.5,23,26.4,28.2]) { f.block(u-.85,u+.85,y+9.05,y+9.18,0,.16); f.block(u-.85,u+.85,y+6.12,y+6.3,0,.18); } for(const [u,half] of [[2.7,1.4],[8.25,2.3],[21.75,2.3],[27.3,1.4]] as const) { f.block(u-half-.3,u+half+.3,y+4.22,y+4.4,0,.2); garland(kit,f,u,y+4.38,half+.1,.34,detail); kit.material='limeTan'; }
        for(const u of [7,9.5,20.5,23]) garland(kit,f,u,y+9.14,.74,.42,detail); for(const u of [2.7,27.3]) garland(kit,f,u,y+9.14,1.6,.42,detail); kit.material='limeTan';
        // the great window: bunches round its arch and where the arch begins; the twin doors: one on either shoulder
        for(const [u,v,r] of [[13.25,9.3,.42],[15,10,.42],[16.75,9.3,.42],[12.85,8.05,.3],[17.15,8.05,.3],[12.75,4.3,.42],[17.25,4.3,.42],[12.6,3.5,.28],[17.4,3.5,.28]] as const) posy(kit,f,u,y+v,r,.2,detail); }
      for(const u of [.34,5.25,24.75,29.66]) { kit.material='limeTan'; f.slab(u-.34,u+.34,y+10.95,y+11.1,-.35,.3); vase(kit,f,u,y+11.1,-.02,detail); }
      // four dormers on the slope to the avenue, white boxes under a flat ledge, by the laser of 2024
      for(const u of [3,8.1,23.85,28.1]) { kit.material='limeCream'; f.slab(u-.92,u+.92,y+11.2,y+13.2,-6.9,-3.7); f.slab(u-1.02,u+1.02,y+13.2,y+13.32,-6.95,-3.6); kit.material='limeTan'; f.slab(u-1.16,u+1.16,y+13.32,y+13.56,-7,-3.45);
        kit.material='white'; f.slab(u-.74,u+.74,y+12.02,y+13.02,-3.7,-3.66); kit.material='glass'; f.panel(u-.66,u+.66,y+12.1,y+12.94,-3.65); if(!detail) { kit.material='white'; f.slab(u-.05,u+.05,y+12.1,y+12.94,-3.66,-3.63); for(const s of [-1,1]) { f.slab(u+s*.36-.015,u+s*.36+.015,y+12.1,y+12.94,-3.66,-3.63); f.slab(u+s*.35-.31,u+s*.35+.31,y+12.5,y+12.53,-3.66,-3.63); } } }
      kit.material='limeCream'; if(!detail) for(const k of [-.9,-.45,0,.45,.9]) poly(kit,f,[[15+k*.35-.03,y+8.25],[15+k*.35+.03,y+8.25],[15+k*1.35+.03,y+8.2+1.42*Math.sqrt(1-(k/1.2)**2)],[15+k*1.35-.03,y+8.2+1.42*Math.sqrt(1-(k/1.2)**2)]],-.1,-.02);
    }})],
  // 1993, nº 94–96. The pink half of a pair: oval lights in the attic, a round gable, one balcony to two windows, a dark foot.
  [1315342117,front({length:10.8,floors:[5,3.9,2.3],
    rows:[[boards(1.6,.52,4.5,'wine',{fanlight:true}),...[4.15,6.7,9.2].map(u=>w(u,.5,2.95,4.55,G23))],
      [w(1.6,.48,6.25,7.8,G23),out(4.15,.5,5.35,7.85,3.2,7.7,G23),w(6.7,.5,5.35,7.85,G23),w(9.2,.48,6.25,7.8,G23)],[]],
    look:{wall:'pink',band:'limeCream',wide:.17,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='slate'; around(0,10.8,-1,1.95,.04); kit.material='limeCream'; for(const u of [4.15,6.7]) f.block(u-.6,u+.6,y+1.2,y+1.85,.04,.07); f.block(8.6,9.8,y-1,y+1.9,.04,.07);
      kit.material='wine'; for(const u of [4.15,6.7]) f.block(u-.45,u+.45,y+1.35,y+1.7,.07,.09); f.block(8.75,9.65,y-1,y+1.75,.07,.09);
      kit.material='limeCream'; for(const u of [0,10.4]) f.block(u,u+.4,y+1.95,y+11.1,0,.09);
      kit.material='limeTan'; for(const [a,b] of [[.6,2.6],[3.2,7.5],[8.1,10.2]]) f.block(a,b,y+8.2,y+8.6,0,.04); line(kit,f,'limeCream',y+8.75,y+9,.2); line(kit,f,'limeCream',y+9,y+9.2,.35);
      kit.material='limeCream'; f.slab(0,10.8,y+10.9,y+11.2,-.3,.12); for(const u of [2.6,8]) f.block(u,u+.3,y+9.2,y+12.1,0,.1);
      kit.material='pink'; f.slab(2.75,8.15,y+11.2,y+12,-.35,.03); poly(kit,f,[[4.2,y+12],...bow(5.45,1.25,y+12,1.1),[6.7,y+12]],-.35,.03); poly(kit,f,bow(9.3,.55,y+11.2,.4),-.3,.05); poly(kit,f,bow(1.6,.55,y+11.2,.4),-.3,.05);
      kit.material='limeCream'; f.slab(2.6,4.2,y+12,y+12.15,-.4,.12); f.slab(6.7,8.3,y+12,y+12.15,-.4,.12); hood(kit,f,5.45,1.15,y+12.05,1,.16,.1);
      for(const u of [1.6,4.15,6.7,9.2]) { kit.material='limeTan'; poly(kit,f,oval(u,y+10,.44,.66),0,.12); if(detail<2) { crest(f,u,y+10.6,.22,.16); f.slab(u-.6,u+.6,y+9.3,y+9.5,0,.16); } kit.material='glass'; poly(kit,f,oval(u,y+10,.27,.47),.1,.14); }
    }})],
  // 2018, nº 81–87. Ochre of the 1930s: fluted white strips, bowed balconies, a parapet in steps with a vase.
  [1345066673,front({length:15.1,floors:[3.9,3.9,3.67],
    rows:[[boards(1.8,.55,3.1,'timberDark',{fanlight:true}),arched(4.95,.42,1.45,3,.15,G23),glazed(7.55,.6,3.15,'timberDark'),arched(10.15,.42,1.45,3,.15,G23),d(13.3,.95,3.2,{colour:'dark',blind:true})],
      [arched(1.8,.42,5.05,6.6,.15,G23),...[4.95,7.55,10.15].map(u=>arched(u,.42,4.55,6.6,.15,G23)),arched(13.3,.42,5.05,6.6,.15,G23)],
      [arched(4.95,.4,8.7,10.1,.14,G23),arched(7.55,.4,8.2,10.1,.14,G23),arched(10.15,.4,8.7,10.1,.14,G23)]],
    look:{wall:'ochre',band:'white',wide:.17,frame:'white'},
    draw:({kit,f,y,detail})=>{
      line(kit,f,'white',y+1,y+1.1,.04);
      for(const u of [3.35,5.85,8.4,10.9]) { kit.material='white'; f.block(u,u+.8,y,y+11.4,0,.12); if(!detail) for(const k of [.06,.24,.42,.6]) f.block(u+k,u+k+.12,y+1.1,y+11.35,.12,.17); }
      kit.material='white'; for(const u of [4.95,7.55,10.15]) bowed(f,u,.86,y+3.95,y+4.5,.72); bowed(f,7.55,.86,y+7.55,y+8.15,.72);
      kit.material='iron'; for(const [u,t] of [[4.95,4.5],[7.55,4.5],[10.15,4.5],[7.55,8.15]]) { rails(f,u-.5,u+.5,y+t,y+t+.55,.68,detail,.3); for(const s of [-1,1]) f.slab(u+s*.65-.18,u+s*.65+.18,y+t+.49,y+t+.54,.5,.55); }
      kit.material='white'; for(const u of [1.8,13.3]) { f.slab(u-.85,u+.85,y+7.4,y+7.65,0,.4); f.slab(u-.85,u+.85,y+4.75,y+4.9,0,.25); if(detail<2) f.slab(u-.13,u+.13,y+8.2,y+9.5,0,.14); }
      kit.material='ochre'; f.slab(0,2.7,y+10.8,y+11.5,-.3,.03); f.slab(12.4,15.1,y+10.8,y+11.5,-.3,.03);
      f.slab(2.75,12.35,y+11.45,y+13,-.9,.03); f.slab(3.2,11.9,y+13,y+13.9,-.9,.03); f.slab(5.9,9.2,y+13.9,y+14.9,-.9,.03);
      kit.material='white'; for(const [a,b] of [[0,2.7],[12.4,15.1]]) f.slab(a,b,y+11.4,y+11.6,-.3,.18);
      for(const [a,b] of [[2.6,6.75],[8.35,12.5]]) { f.slab(a,b,y+11.4,y+11.7,-.1,.2); f.slab(a,b,y+11.95,y+12.25,-.1,.42); f.slab(a+.5,b-.5,y+13.75,y+14.05,-.95,.25); } f.slab(5.8,9.3,y+14.9,y+15.2,-.95,.3);
      f.slab(6.05,6.6,y+12.25,y+14.9,.02,.12); f.slab(8.5,9.05,y+12.25,y+14.9,.02,.12);
      // The vase of plaster in the middle.
      poly(kit,f,[[7.35,y+12.1],[7.75,y+12.1],[8.1,y+13.6],[7,y+13.6]],.02,.18); f.slab(6.95,8.15,y+13.6,y+13.95,.02,.22);
    }})],
  // 2110, nº 89–91. Cream with a tiled gable over the middle, crests over the windows, a bowed balcony; the gate stands apart on the left.
  [2023913993,whole(front({length:17.3,floors:[5.85,6.05],
    rows:[[...[4.65,7.65].map(u=>arched(u,.48,2.5,4.25,.2,G23)),door3(9.95,.6,4.1,.55,'timber'),...[12.25,15.25].map(u=>arched(u,.48,2.5,4.25,.2,G23))],
      [arched(4.65,.47,6.7,8.45,.2,G23),...[7.65,9.95,12.25].map(u=>arched(u,.47,6.05,8.45,.2,G23)),arched(15.25,.47,6.7,8.45,.2,G23)]],
    look:{wall:'limeLemon',band:'limeAsh',wide:.22,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeTan'; around(2.6,17.3,-1,1.5,.06); kit.material='dark'; for(const u of [4.65,7.65,12.25,15.25]) poly(kit,f,[[u-.42,y+.65],[u+.42,y+.65],[u+.42,y+1.05],[u,y+1.18],[u-.42,y+1.05]],.05,.08);
      kit.material='limeAsh'; for(const u of [2.62,6,13.4,16.88]) f.block(u,u+.4,y+1.5,y+11,0,.09); f.block(2.6,17.3,y+5.7,y+5.9,0,.12); hood(kit,f,9.95,.85,y+4.1,.75,.16,.12);
      f.block(2.6,17.3,y+10.55,y+10.7,0,.1); f.slab(2.6,17.3,y+11.1,y+11.5,-.2,.35); f.slab(2.6,17.3,y+11.5,y+11.9,-.2,.6);
      kit.material='limeLemon'; f.slab(2.9,17,y+11.9,y+12.6,-.4,-.1);
      poly(kit,f,[[5.6,y+11.9],[14.3,y+11.9],[9.95,y+14]],-6,.05); kit.material='tile'; poly(kit,f,[[5,y+11.95],[5.5,y+11.9],[9.95,y+14.02],[9.95,y+14.25]],-6,.6); poly(kit,f,[[14.9,y+11.95],[14.4,y+11.9],[9.95,y+14.02],[9.95,y+14.25]],-6,.6);
      kit.material='limeAsh'; poly(kit,f,[[9.4,y+11.95],...bow(9.95,.55,y+12.75,.4),[10.5,y+11.95]],.04,.12); kit.material='glass'; poly(kit,f,[[9.6,y+12.05],...bow(9.95,.35,y+12.75,.22),[10.3,y+12.05]],.1,.14);
      kit.material='limeAsh'; for(const [a,b,k] of [[6.6,13.3,.6],[7.4,12.5,.8],[8.6,11.3,.95]]) f.slab(a,b,y+5.8,y+6.05,-.02,k); f.slab(9.55,10.35,y+5.2,y+5.8,0,.5);
      kit.material='iron'; rails(f,6.6,7.4,y+6.05,y+7,.55,detail); rails(f,7.4,8.6,y+6.05,y+7,.75,detail); rails(f,8.6,11.3,y+6.05,y+7,.9,detail); rails(f,11.3,12.5,y+6.05,y+7,.75,detail); rails(f,12.5,13.3,y+6.05,y+7,.55,detail);
      for(const [u,k] of [[6.6,.57],[13.27,.57]]) f.slab(u,u+.03,y+6.95,y+7,0,k); for(const [u,a,b] of [[7.4,.55,.75],[8.6,.75,.9],[11.3,.75,.9],[12.5,.55,.75]]) f.slab(u-.015,u+.015,y+6.95,y+7,a,b);
      if(detail<2) { kit.material='limeAsh'; for(const u of [4.65,7.65,9.95,12.25,15.25]) for(const t of [4.7,8.9]) if(t>5 || u!==9.95) crest(f,u,y+t,.45,.14); }
      // The low wing with the gate, a terrace on it.
      kit.material='limeLemon'; f.slab(0,2.58,y-1.2,y+5.1,-5.3,-.05); kit.material='limeAsh'; f.slab(0,2.58,y+5,y+5.2,-5.3,.12); balusters(f,.05,2.5,y+5.2,-.05,detail,.75,.26);
      kit.material='white'; f.block(.55,2.05,y+3.05,y+4.5,-.05,.02); kit.material='glass'; f.panel(.68,1.92,y+3.18,y+4.36,.03); kit.material='white'; for(const u of [1.08,1.5]) f.block(u-.03,u+.03,y+3.18,y+4.36,.02,.05);
      kit.material='limeAsh'; poly(kit,f,[[.1,y-1],...bow(1.3,1.2,y+1.6,.65),[2.5,y-1]],-.05,.05); kit.material='dark'; poly(kit,f,[[.3,y-1],...bow(1.3,1,y+1.55,.5),[2.3,y-1]],.04,.07);
    }}))],
  // 3510, nº 93–97. Dark red, four tall windows with a rail to each, dormers along the eave.
  [37962306,front({length:9.1,floors:[5.3,5.2],
    rows:[[boards(1.35,.52,3.1,'timberDark',{fanlight:true}),arched(3.45,.46,2.3,3.85,.22,G23),arched(5.65,.46,2.3,3.85,.22,G23),boards(7.8,.6,3.1,'ironWhite')],
      [1.35,3.45,5.65,7.8].map(u=>out(u,.5,5.5,8.1,u-.88,u+.88,G23))],
    look:{wall:'wine',band:'limeCream',wide:.18,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeTan'; around(0,9.1,-1,1.4,.05); kit.material='dark'; for(const u of [3.45,5.65]) f.block(u-.38,u+.38,y+.6,y+1.05,.05,.07);
      kit.material='limeCream'; poly(kit,f,bow(7.8,.65,y+3.6,.55),0,.07); kit.material='glass'; poly(kit,f,bow(7.8,.48,y+3.65,.4),.06,.09);
      line(kit,f,'limeCream',y+5.1,y+5.35,.2); line(kit,f,'limeCream',y+9,y+9.15,.07); line(kit,f,'limeSmoke',y+9.7,y+9.95,.18); line(kit,f,'limeSmoke',y+9.95,y+10.25,.4);
      if(detail<2) { kit.material='limeCream'; for(const u of [1.35,3.45,5.65,7.8]) f.block(u-.78,u+.78,y+8.42,y+8.58,0,.2); }
      for(const u of [1.35,3.45,5.65,7.8]) dormer(kit,f,u,.6,y+10.4,y+11.75,-.05,detail,{wall:'limeAsh',tile:'limeAsh',peak:.32});
    }})],
  // 1960, nº 99–105. Yellow, six axes on two rows, a deep cove under the tiles, a row of low arches below.
  [1527816753,front({length:15.9,floors:[4.2,4.2,4.78],
    rows:[[glazed(1.8,.5,2.4,'dark',{rise:.22}),glazed(4.4,.7,2.4,'shutter',{rise:.25}),door3(6.9,.55,2.4,.22,'dark'),door3(9.4,.58,2.4,.22,'timber'),arched(12,.68,.1,2.4,.25,{pane:'shop',own:true}),glazed(14.4,.52,2.4,'ironWhite',{rise:.22})],
      [1.8,4.4,6.9,9.4,12,14.4].map((u,i)=>i===1 || i===4 ? out(u,.5,4.4,7,u-1.4,u+1.4,G23) : w(u,.5,5.05,6.95,G23)),
      [1.8,4.4,6.9,9.4,12,14.4].map(u=>w(u,.47,8.95,10.6,G23))],
    look:{wall:'yellow',low:'limeAsh',band:'limeOld',wide:.17,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='yellow'; for(const [a,b] of [[1,2.6],[2.7,3.6],[5.2,6.2],[7.6,8.1]]) around(a,b,.4,2.3,.02); kit.material='azulejo'; for(const [a,b] of [[10.1,11.2],[12.8,13.7],[15.1,15.7]]) around(a,b,.4,3,.02);
      kit.material='limeOld'; for(const [u,k] of [[1.8,.5],[4.4,.7],[6.9,.55],[9.4,.58],[12,.68],[14.4,.52]]) for(let t=.1;t<2.4;t+=.9) for(const s of [-1,1]) f.block(u+s*(k+.22)-.2,u+s*(k+.22)+.2,y+t,y+t+.45,0,.05);
      line(kit,f,'limeOld',y+3.95,y+4.2,.14); line(kit,f,'limeOld',y+11.3,y+11.45,.06); line(kit,f,'limeOld',y+11.9,y+12.5,.2); line(kit,f,'limeOld',y+12.5,y+13,.45);
      if(detail<2) for(const u of [1.8,4.4,6.9,9.4,12,14.4]) { f.block(u-.85,u+.85,y+7.25,y+7.42,0,.18); f.block(u-.8,u+.8,y+8.62,y+8.78,0,.16); for(const s of [-.6,.6]) f.block(u+s-.09,u+s+.09,y+8.45,y+8.62,0,.12); }
    }})],
  // 4295, nº 107. Blue, stone frames with ears, a balcony in the middle, two dormers with deep tiled gables.
  [364499035,front({length:6.9,floors:[4.05,5.17],
    rows:[[1.15,3.35,5.6].map((u,i)=>glazed(u,.46,3.1,i<2 ? 'ironWhite' : 'limeGrey',{rise:.18})),
      [arched(1.15,.43,5.25,6.85,.18,G23),out(3.35,.45,4.4,6.9,2.3,4.4,{...G23,rise:.18}),arched(5.6,.43,5.25,6.85,.18,G23)]],
    look:{wall:'blueSteel',band:'limeSand',wide:.2,frame:'white',roof:{form:'hip',tile:'tile',pitch:.55,over:.35}},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeSand'; around(0,6.9,-1,.8,.05); line(kit,f,'limeSand',y+3.85,y+4.05,.12); line(kit,f,'limeOld',y+8.15,y+8.35,.08); line(kit,f,'limeOld',y+8.35,y+8.8,.25); line(kit,f,'limeOld',y+8.8,y+9.15,.45);
      if(detail<2) for(const u of [1.15,3.35,5.6]) f.block(u-.55,u+.55,y+7.22,y+7.38,0,.12);
      for(const u of [1.95,4.95]) dormer(kit,f,u,.58,y+9.25,y+10.5,-.5,detail,{wall:'limeOld',peak:.6});
    }})],
  // 4161, nº 109–111. Its cream twin.
  [2134586642,front({length:7.5,floors:[4.05,5.04],
    rows:[[door3(1.3,.52,3.05,.18,'timber'),...[3.6,5.95].map(u=>glazed(u,.55,3.05,'timberDark',{rise:.18}))],
      [arched(1.3,.43,5.15,6.75,.18,G23),out(3.6,.45,4.35,6.8,2.45,4.75,{...G23,rise:.18}),arched(5.95,.43,5.15,6.75,.18,G23)]],
    look:{wall:'limeLemon',band:'limeCream',wide:.2,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeSand'; around(0,7.5,-1,.75,.05); line(kit,f,'limeCream',y+3.85,y+4.05,.12); line(kit,f,'limeOld',y+8.15,y+8.6,.2); line(kit,f,'limeOld',y+8.6,y+9,.42);
      if(detail<2) { kit.material='limeCream'; for(const u of [1.3,3.6,5.95]) crest(f,u,y+7.1,.3,.08); }
      for(const u of [2.15,5.3]) dormer(kit,f,u,.58,y+9.1,y+10.35,-.5,detail,{wall:'limeOld',peak:.6});
    }})],
  // 1915, nº 113–115. White over a pale blue ground floor, brackets up to the cornice, a zinc storey with five lights.
  [969286049,front({length:14.7,floors:[3.6,3.35,6.43],
    rows:[[glazed(2.6,.46,2.65,'limeAsh',{rise:.2}),glazed(5.1,.5,2.65,'limeAsh',{rise:.2}),roll(7.6,.5,.1,2.6,.95,{rise:.2}),glazed(10.2,.48,2.65,'limeAsh',{rise:.2}),door3(12.7,.6,2.65,.2,'ironWhite')],
      [2.6,5.1,7.6,10.2,12.7].map((u,i)=>i===2 ? out(u,.44,3.75,6.15,5.9,9.3,G23) : w(u,.44,4.4,6.15,G23)),
      [2.6,5.1,7.6,10.2,12.7].map(u=>w(u,.42,7.85,9.35,G23))],
    look:{wall:'white',low:'limeSky',band:'limeWarm',wide:.18,frame:'white'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeAsh'; around(0,14.7,-1,.5,.04); line(kit,f,'limeWarm',y+3.42,y+3.6,.12); line(kit,f,'limeWarm',y+6.8,y+6.98,.14);
      kit.material='limeWarm'; for(const u of [0,14.42]) f.block(u,u+.28,y+.5,y+10.6,0,.06); for(const u of [6.5,8.7]) f.slab(u-.12,u+.12,y+2.9,y+3.7,0,.6);
      f.slab(0,14.7,y+10.5,y+10.75,-.1,.2); f.slab(0,14.7,y+10.75,y+11.15,-.1,.65); if(detail<2) for(const c of [2.6,5.1,7.6,10.2,12.7]) for(const s of [-.72,.72]) { f.slab(c+s-.1,c+s+.1,y+10.1,y+10.75,0,.5); f.slab(c+s-.1,c+s+.1,y+9.5,y+10.1,0,.2); f.block(c-.6,c+.6,y+7.1,y+7.5,0,.05); }
      kit.material='lead'; f.slab(0,14.7,y+11.15,y+13.42,-.3,.03); for(const u of [2.6,5.1,7.6,10.2,12.7]) dormer(kit,f,u,.6,y+11.25,y+12.95,.2,detail,{wall:'lead',tile:'lead',peak:0,deep:1.2});
      if(!detail) for(let u=.5;u<14.5;u+=.8) f.block(u-.015,u+.015,y+11.15,y+13.4,.03,.07);
    }})],
  // 2638, nº 117–119. White, behind scaffolding in June 2026: five axes under heavy hoods, a rail in the middle, three dormers.
  [753869993,front({length:13.3,floors:[2.95,3.9,5.49],
    rows:[[shop(2.4,.62,.1,2.45),shop(4.7,.62,.1,2.45),shop(6.95,.62,.1,2.45),glazed(9.2,.62,2.45),boards(11.3,.6,2.45,'timberPale')],
      [2.4,4.7,6.95,9.2,11.3].map((u,i)=>i===2 ? out(u,.46,3.85,6.45,5.8,8.1,G23) : within(u,.46,4.3,6.45,G23)),
      [2.4,4.7,6.95,9.2,11.3].map(u=>w(u,.46,7.75,9.4,G23))],
    look:{wall:'white',low:'limeAsh',band:'limeAsh',wide:.16,frame:'white'},
    draw:({kit,f,y,detail})=>{
      line(kit,f,'limeAsh',y+2.75,y+2.95,.12); line(kit,f,'limeAsh',y+7,y+7.14,.08); line(kit,f,'limeAsh',y+11.3,y+11.6,.18); line(kit,f,'limeAsh',y+11.6,y+12.1,.42);
      if(detail<2) { kit.material='limeAsh'; for(const u of [2.4,4.7,6.95,9.2,11.3]) for(const t of [6.65,9.6]) poly(kit,f,bow(u,.75,y+t,.3,5),0,.24); }
      for(const u of [2.6,6.95,11.1]) dormer(kit,f,u,.75,y+12.2,y+13.5,-.6,detail,{wall:'white'});
    }})],
  // 413, nº 115 (Golden): two storeys of glass behind columns, eight ribbons of windows over them; the sign is left out.
  [1678914604,whole(front({length:17,floors:[4,4.5,2.9,3,3,2.8,3,2.9,2.9,4],
    rows:[[2.35,6.45,10.55,14.65].map((u,i)=>shop(u,1.78,[.05,.85,1.35,1.6][i],3.6,{recess:2})),[2.35,6.45,10.55,14.65].map(u=>shop(u,1.78,4.3,6.7,{recess:1.2})),
      ...[8.7,11.6,14.6,17.6,20.5,23.4,26.35,29.25].map(y0=>[2.45,6.5,10.5,14.55].map(u=>w(u,1.65,y0,y0+1.55,{grid:[3,1]})))],
    look:{wall:'limeAsh',low:'limeGrey',band:'limeAsh',wide:0,frame:'limeGrey',roof:gravel},
    draw:({kit,f,y,detail})=>{
      kit.material='panelBrown'; f.slab(0,17,y+6.85,y+8.5,-.02,.7);
      for(const y0 of [8.7,11.6,14.6,17.6,20.5,23.4,26.35,29.25]) { kit.material='limeDark'; for(const [a,b] of [[.25,.8],[4.1,4.85],[8.15,8.85],[12.15,12.9],[16.2,16.75]]) f.block(a,b,y+y0,y+y0+1.55,0,.03); kit.material='white'; if(detail<2) f.slab(0,17,y+y0-.14,y+y0,-.02,.12); }
      kit.material='limeAsh'; for(const u of [0,16.7]) f.slab(u,u+.25,y+8.5,y+33,-.05,.35);
      // The attic for the machines on the roof, seven metres behind the front: 94.8 m by the laser.
      f.slab(.7,16.3,y+33,y+35.1,-14.8,-7);
    }}))],
  // 1459, nº 121–125. Pink on a stone ground floor, seven axes, a rail across the middle three, painted scallops, a carved dormer.
  [382535953,front({length:19.9,floors:[3.75,3.9,5.21],
    rows:[[shop(3.35,1.7,.1,2.9),shop(7.6,.95,.8,2.7),glazed(9.95,.75,2.9,'timberDark'),shop(12.3,.95,.8,2.7),shop(16.55,1.7,.1,2.9)],
      [2.2,4.5,7.6,9.95,12.3,15.4,17.7].map((u,i)=>i===2 ? out(u,.52,3.9,6.55,6.4,13.5,G23) : i===3 || i===4 ? w(u,.52,3.9,6.55,G23) : w(u,.5,4.6,6.5,G23)),
      [2.2,4.5,7.6,9.95,12.3,15.4,17.7].map(u=>w(u,.5,8.2,9.85,G23))],
    look:{wall:'pink',low:'limeTan',band:'limeSand',wide:.16,frame:'wine'},
    draw:({kit,f,y,around,detail})=>{
      kit.material='limeSand'; f.block(0,19.9,y+3.35,y+4.35,0,.05); line(kit,f,'limeSand',y+3.35,y+3.6,.18); line(kit,f,'limeSand',y+4.3,y+4.45,.1);
      for(const u of [0,5.7,13.6,19.35]) { f.block(u,u+.55,y+4.45,y+10.6,0,.06); if(!detail) { kit.material='limeTan'; for(let t=5;t<10.4;t+=.55) f.block(u,u+.55,y+t,y+t+.04,.06,.07); kit.material='limeSand'; } }
      line(kit,f,'limeSand',y+10.6,y+11.2,.05); kit.material='brickRed'; if(detail<2) for(let u=.35;u<19.7;u+=.62) poly(kit,f,bow(u,.24,y+10.72,.26,4),.04,.07);
      kit.material='limeSand'; f.slab(0,19.9,y+11.3,y+11.65,-.1,.25); f.slab(0,19.9,y+11.65,y+12.1,-.1,.6);
      if(detail<2) for(const u of [2.2,4.5,7.6,9.95,12.3,15.4,17.7]) { hood(kit,f,u,.62,y+6.85,.25,.14,.18,4); crest(f,u,y+6.72,.28,.12); f.block(u-.78,u+.78,y+7.92,y+8.06,0,.16); }
      for(const u of [4.9,15]) dormer(kit,f,u,.55,y+12.2,y+13.3,-.9,detail,{wall:'white'});
      kit.material='limeSand'; f.slab(7.6,12.3,y+12.1,y+13,-.8,-.2); f.slab(8.3,11.6,y+13,y+14.2,-2.6,-.2); poly(kit,f,[[8.1,y+14.2],[11.8,y+14.2],[10.7,y+15],[9.2,y+15]],-2.4,-.1); kit.material='glass'; for(const u of [9.15,10.75]) f.panel(u-.42,u+.42,y+12.9,y+14,-.18);
      kit.material='stoneOld'; if(detail<2) for(const u of [6,13.9]) { f.slab(u-.2,u+.2,y+12.1,y+12.5,-.5,-.1); f.slab(u-.32,u+.32,y+12.5,y+13,-.62,.02); }
    }})],
]);

export const bandeira540Seeds=[...fronts.keys()];
/** A front of today, for a year in which it was nearly so (bandeira1960.ts). */
export const front540=(seed:number)=>fronts.get(seed);
// The roofs are in ribelaRoofs.ts. Here only the storeys of the houses the snapshot had no laser for.
const storeys:Record<number,number>={1006544851:2,1315342117:3,37962306:2,364499035:2,2134586642:2};
/** The roof by the laser, for a house whose floor now lies so low that the build takes its storeys for too high and leaves the roof out. */
const roofs:Record<number,NonNullable<House['lidar']>>={899635791:{eaves:57.18,ridge:62.09,planes:[[-.1685,.5918,57.38],[.1722,-.5863,66.77]]}};
export const bandeira540House=(h:House):House=>storeys[h.seed] && !h.front && !h.lidar ? {...h,floors:storeys[h.seed]} : roofs[h.seed] && !h.front && !h.lidar ? {...h,lidar:roofs[h.seed]} : h;
/** Fronts that go up past the tiles behind a parapet. */
const browed=new Set([1344385466,1312427605,1546334709,2143203937,1006544851,1315342117,1345066673,2023913993,969286049]);
export const bandeira540=(h:House,look:Look):Look=>{
  if(!fronts.has(h.seed)) return look;
  const own={...dress(h,look,seated(h,fronts.get(h.seed))),seam:undefined,parapet:undefined,measuredStoreys:true};
  return browed.has(h.seed) ? {...own,roof:{...own.roof,over:.04}} : own;
};
