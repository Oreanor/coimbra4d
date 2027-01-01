import { Vector3 } from 'three';
import type { CompoundRoof, House, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, type Front } from './castro479.ts';
import { boards, d, w } from './flores483.ts';
import { uncut } from './uncut.ts';
import { inset, plan, rise, turned, type Line } from './surveyKit.ts';

// Rua Padre António Vieira, Rua da Manutenção Militar and the end of Rua de Montarroio, 2026 (ticket 523).
// Fronts off the Street View of 2020, June and September 2026, roofs off the laser of 2024 and the orthophoto of 2023.
// See dossiers/today/rua-padre-antonio-vieira/round-523.md. Heights are over the sea, metres along a wall from its left end.

type Slopes=[eaves:number|undefined,low:number,ridge:number,slopes:RoofPlane[],more?:Partial<CompoundRoof>,house?:Partial<House>];
/** Two slopes of a gable off the laser, for houses whose roof was only guessed from an eave and a ridge. First the eave it had. */
const gables:Record<number,Slopes>={
  1924876415:[76.3,75.4,78.5,[[.479,.344,81.76],[-.463,-.336,75.37]]],
  // 3572. It stood as a cottage, 4.2 m too low.
  1072135627:[undefined,73,75.8,[[.366,.284,78.45],[-.419,-.312,72.97]]],
  146370233:[81.1,81.1,83.3,[[-.193,.244,85.44],[.192,-.242,80.83]]],
  187560083:[78.9,78.9,81.3,[[-.339,.442,84.96],[.313,-.368,78.6],[.447,.327,78.84],[-.448,-.326,84.92]]],
  1359539992:[79.95,80,82.7,[[-.201,.25,85.19],[.193,-.245,80.11]]],
  1485328260:[71.84,72.8,75.5,[[.414,.298,73.11],[-.382,-.288,77.52],[.331,-.434,71.85]]],
  1122757636:[89.54,90.7,93.5,[[-.239,.457,96.38],[.226,-.474,90.73]]],
  90809842:[89.83,90.6,94.2,[[-.18,.478,98.05],[.177,-.481,89.86]]],
  463345705:[86.6,86.9,90.5,[[-.093,.41,92.45],[.088,-.37,86.28]]],
  1457979833:[89.37,89.8,91.9,[[-.032,.367,94.47],[.028,-.355,89.36]]],
  1410060412:[92.08,92.5,95,[[-.026,.429,98.2],[.009,-.29,92.16]]],
  1344257936:[92.5,92.9,95.5,[[-.013,.359,98.45],[.014,-.365,92.54]]],
  1573027259:[93.66,94,96.7,[[-.015,.377,99.67],[.013,-.366,93.76]]],
  835791918:[94.52,94.6,97.3,[[.178,.41,100.08],[-.177,-.405,94.6]]],
  1321040820:[79.6,79.4,82.1,[[-.309,.37,84.14],[.327,-.386,79.98]],{caps:[{ring:[[282.61,-123.87],[280.25,-125.73],[278.39,-123.38],[280.75,-121.52]],plane:[0,0,82.97],finish:'white'}]}],
  1303385414:[88.5,88.4,89.8,[[-.15,.185,91.12],[.156,-.189,88.43]],{finish:'red'}],
  316977767:[89.6,89.6,91.2,[[-.163,.202,92.48],[.166,-.206,89.67]]],
  2111220241:[90.7,90.6,92.1,[[-.13,.211,93.42],[.129,-.211,90.59]],{finish:'slate'}],
  1741742507:[91.6,91.6,94.5,[[-.146,.488,97.27],[.138,-.486,91.71]]],
  1375834858:[88.9,88.9,90.9,[[-.073,.385,92.71],[.08,-.348,89.09]]],
  // 4193. The ridge runs along the street, as next door.
  312661272:[88.7,88.6,90.9,[[-.025,.375,93.48],[.024,-.346,88.55]]],
  319789051:[92.9,92.6,95.1,[[-.07,.285,97.34],[.006,-.295,92.58]]],
  // 4198. One high storey.
  862755163:[undefined,90,93.2,[[-.011,.574,97.33],[.021,-.569,89.13]],{},{floors:1}],
  326784908:[94.3,94,96.3,[[.176,.408,98.97],[-.181,-.416,93.65]]],
  // 2322. A villa in a garden behind the street.
  1156269683:[undefined,104.6,108.4,[[.13,.585,110.98],[-.126,-.583,105.88]],{},{floors:2,floor:99.3}],
  // 1014. A long house, one storey on the lane.
  1861405533:[undefined,61.1,63.2,[[.041,.439,65.56],[-.042,-.449,60.95]],{},{floors:1}],
  // 6468. A low grey shed below the street.
  1052284617:[undefined,69.7,70.6,[[-.11,.122,70.73]],{finish:'slate'},{floors:1,floor:67.5}],
  // 8019. A flat shed in the yard.
  1762906992:[undefined,54.3,54.6,[[.023,.182,54.63]],{finish:'slate'},{floors:1,floor:51.5}],
};

const moveTo=(slopes:RoofPlane[],from:P,to:P)=>slopes.map(([a,b,c]):RoofPlane=>[a,b,c+a*(to[0]-from[0])+b*(to[1]-from[1])]);
/** A slope that climbs `k` a metre away from the street wall and passes `y` over it. */
const across=(r:readonly P[],k:number,y:number):RoofPlane=>{ const l=Math.hypot(r[1][0]-r[0][0],r[1][1]-r[0][1]), n:P=[-(r[1][1]-r[0][1])/l,(r[1][0]-r[0][0])/l], s=(r[2][0]-r[1][0])*n[0]+(r[2][1]-r[1][1])*n[1]>0 ? 1 : -1; return [n[0]*s*k,n[1]*s*k,y]; };
/** The two slopes of a gable set square to the street, its ridge `u` along the wall. */
const ridge=(r:readonly P[],u:number,y:number,k:number):RoofPlane[]=>{ const l=Math.hypot(r[1][0]-r[0][0],r[1][1]-r[0][1]), a=(r[1][0]-r[0][0])/l*k, b=(r[1][1]-r[0][1])/l*k; return [[a,b,y-k*u],[-a,-b,y+k*u]]; };
const was=(h:House,eaves?:number)=>h.lidar?.eaves===eaves && !h.front && !h.lidar?.compound && !h.lidar?.parts;

/** Fronts that stand back from the line of the map: metres from it to the wall, off the edge of the roof in the laser less its overhang. */
const back:Record<number,number>={90809842:1.6,463345705:2.3,312661272:1.3,1457979833:1.3,345463569:1.2,1410060412:1.3,319789051:1.2,1344257936:1.3,1573027259:.9,862755163:1.5,1485328260:1.8,187560083:1.1};
export const stepBack=(h:House,by:number|undefined):House=>{
  const r=h.outline!, c=h.lidar?.compound; if(!by || !c) return h;
  const ring=inset(r,r.map((_,k)=>k ? 0 : by)).map(([x,z]):P=>[Math.round(x*100)/100,Math.round(z*100)/100]), [a,b]=ring;
  return {...h,outline:ring,at:[(a[0]+b[0])/2,(a[1]+b[1])/2],w:Math.hypot(b[0]-a[0],b[1]-a[1]),lidar:{...h.lidar!,compound:{...c,slopes:moveTo(c.slopes,r[0],a)}}};
};
/** Height of the first roof over the middle of the street wall. */
export const head=(h:House,k=0)=>{ const c=h.lidar?.compound, r=h.outline!, p=r[k], q=r[(k+1)%r.length]; if(!c) return undefined;
  const x=(p[0]+q[0])/2-r[0][0], z=(p[1]+q[1])/2-r[0][1]; return Math.min(...c.groups[0].map(i=>c.slopes[i][2]+c.slopes[i][0]*x+c.slopes[i][1]*z)); };

export const vieira523House=(h:House):House=>{
  const to=body(h); if(to===h) return h;
  const own=stepBack(to,back[h.seed]), y=sheets[h.seed] && head(own);
  return y ? {...own,lidar:{...own.lidar!,eaves:Math.round(y*100)/100}} : own;
};
const body=(h:House):House=>{
  const r=h.outline; if(!r) return h;
  const own=gables[h.seed];
  if(own) {
    const [had,eaves,ridge,slopes,more,house]=own;
    return was(h,had) ? {...h,...house,lidar:{eaves,ridge,compound:{slopes,groups:[slopes.map((_,i)=>i)],...more}}} : h;
  }
  const mid:P=[r.reduce((s,p)=>s+p[0],0)/r.length,r.reduce((s,p)=>s+p[1],0)/r.length], line=(k:number):Line=>[r[k],r[(k+1)%r.length]];
  const roof=(eaves:number,ridge:number,slopes:RoofPlane[],groups:number[][],more:Partial<CompoundRoof>={},house:Partial<House>={}):House=>
    ({...h,...house,lidar:{eaves,ridge,compound:{slopes,groups,...more}}});
  switch(h.seed) {
    // 213. Two blocks under one name, the ridge of the southern one runs a step aside and its eaves lie lower.
    case 1758904567: {
      if(!was(h,106.3) || r.length!==8) return h;
      const [a,b,c,e,f,g,i,j]=r, cut=19, s=plan(r), p=s.at(cut,0), l=Math.hypot(j[0]-i[0],j[1]-i[1]), k=(l-cut)/l;
      const q:P=[i[0]+(j[0]-i[0])*k,i[1]+(j[1]-i[1])*k];
      return {...h,lidar:{eaves:106.3,ridge:110.1,parts:[
        {ring:[a,p,q,j],edges:[0,-1,6,7],eaves:103.9,ridge:108.2,planes:[[-.406,.266,103.47],[.403,-.263,112.98]],storeys:[3.4,3.1,3.1,3.1,3,2.9]},
        {ring:[p,b,c,e,f,g,i,q],edges:[0,1,2,3,4,5,6,-1],eaves:106.6,ridge:110.1,planes:moveTo([[-.296,.196,106.6],[.3,-.197,113.62]],a,p),storeys:[3.8,3.5,3.5,3.5,3.5,3.5]},
      ]}};
    }
    // 3369. Flat, with a higher flat part at the street end.
    case 477790803: return was(h,72.5) ? roof(72.9,72.9,[[0,0,72.9]],[[0]],{finish:'gravel',caps:[{ring:plan(r,5).box(.1,6.8,.1,5.6),plane:[0,0,75.75],finish:'slate'}]}) : h;
    // 2908. A cross gable over the bay.
    case 1892903992: return was(h,88.1) ? roof(88,90.8,[[-.184,.222,91.23],[.185,-.223,88.12],...ridge(r,5.8,90.4,.8)],[[0,1],[2,3]]) : h;
    // 3110. A flat storey for the stair stands across the ridge.
    case 2114745334: return was(h,87.5) ? roof(87.5,89.3,[[-.188,.224,90.83],[.184,-.222,87.62]],[[0,1]],{caps:[{ring:plan(r).box(2.9,7.4,.9,7.1),plane:[0,0,89.8],finish:'white'}]}) : h;
    // 3873. The ridge lies over the front half, a gable runs into it from the street, the yard wing is flat.
    case 576823913: return was(h,66.1) ? roof(65.8,67.5,[across(r,.35,65.75),across(r,-.3,69.3),...ridge(r,3.7,67.45,.5),[0,0,66.5],across(r,3,31)],[[0,1],[2,3,1],[4,5]]) : h;
    // 6262. The body steps back twice from the street behind a terrace.
    case 1941768532: { if(!was(h,68.9)) return h; const s=plan(r), flat=(v0:number,v1:number,y:number,u0=.05,u1=4)=>({ring:s.box(u0,u1,v0,v1),plane:[0,0,y] as RoofPlane,finish:'white' as const});
      return roof(67.3,71.5,[[0,0,67.3]],[[0]],{finish:'gravel',caps:[flat(.9,2.9,67.8),flat(2.9,6,70.05),{...flat(6,10.3,0),plane:across(r,-.3,73.3)},flat(10.3,13,70.8,2.4,3.8)]}); }
    // 4400. The gable of the bay goes on over the house.
    case 345463569: return was(h,93) ? roof(92.7,94.6,[[-.022,.366,97.48],[.01,-.308,92.15],[.849,.067,92.25],[-.83,-.074,96.8]],[[0,1],[0,2,3]]) : h;
    // 1227. A flat block, a box over the stair with a flue, a terrace on the yard.
    case 1871622998: {
      if(!was(h,60.7) || r.length!==11) return h;
      return {...h,floors:6,lidar:{eaves:61.4,ridge:61.4,parts:[
        {ring:[r[0],r[1],r[2],r[3],r[4],r[7],r[8],r[9],r[10]],edges:[0,1,2,3,-1,7,8,9,10],eaves:61.4,ridge:61.4,planes:[[0,0,61.4]],finish:'gravel',caps:[{ring:[[116.7,-331.8],[122.3,-331.8],[122.3,-328.9],[116.7,-328]],plane:[0,0,63.5],finish:'white'},{ring:[[119,-328.9],[120,-328.9],[120,-327.1],[119,-327.1]],plane:[0,0,65.7],chimney:true}],over:[[4,52.4]],storeys:[2.08,3.5,3.05,3.05,3.05,3.15]},
        {ring:[r[4],r[5],r[6],r[7]],edges:[4,5,6,-1],eaves:52.4,ridge:52.4,planes:[[0,0,52.4]],finish:'gravel',storeys:[2.08,3.5,3.3]},
      ]}};
    }
    // 820. The old front wing under its own roof, a flat one over the yard side, lower at the north-east corner.
    case 1398894023: return was(h,52.5) ? roof(52.4,55,[[.751,-.189,52.37],[-.723,.179,57.6],rise(r[0],line(2),mid,52.4,.75),[0,0,53.9],[0,0,51.2],[0,8,28.4],[-8,0,115.6]],[[0,1,2],[0,3,5],[0,3,6],[0,4]]) : h;
  }
  return h;
};

export type Wall=ReturnType<Parameters<NonNullable<Front['draw']>>[0]['side']>;
type Draw=(x:{kit:MeshKit;f:Wall;v:(sea:number)=>number;detail:number;side:(k:number)=>Wall})=>void;
/** Floors and openings given over the sea, cut into storeys from the ground floor of the house. Rails too count from the left end. */
export const sheet=(h:House,levels:number[],rows:Record<number,Hole[]>,look:Partial<Look>,draw?:Draw,more:Partial<Front>={},street=0):Front=>{
  const r=h.outline!, top=head(h,street); if(top) levels=[...levels.slice(0,-1),top];
  const from=[h.floor,...levels], floors=levels.map((y,i)=>y-from[i]);
  const half=(k:number)=>{ const a=r[k],b=r[(k+1)%r.length]; return a && b ? Math.hypot(b[0]-a[0],b[1]-a[1])/2 : 0; };
  return {floors,look,rows:Object.fromEntries(Object.entries(rows).map(([k,all])=>[k,floors.map((_,i)=>
    [...all].sort((p,q)=>p.u-q.u).filter(o=>i===0 ? o.y1<=from[1] : o.y0>=from[i] && o.y1<=from[i+1])
      .map(o=>({...o,...(o.rail && {rail:[o.rail[0]-half(+k),o.rail[1]-half(+k)] as [number,number]}),y0:(o.pane==='door' && !o.raisedEntry) || o.y0<=from[i] ? 0 : o.y0-from[i],y1:o.y1-from[i]})))])),
    ...(draw && {// The storeys as they stand: the house may stretch them to its eave.
      draw:({kit,side,levels:at,detail})=>draw({kit,side,f:whole(kit,side(street)),v:s=>{ let i=0; while(i<floors.length-1 && s>=levels[i]) i++; return at[i]+s-from[i]; },detail})}),...more};
};
export const door=(u:number,half:number,top:number,more:Partial<Hole>={}):Hole=>({...d(u,half,top),y0:-99,...more});
const leaves=(u:number,half:number,top:number,colour:string,more:Partial<Hole>={}):Hole=>({...boards(u,half,top,colour),y0:-99,...more});
export const shop=(u:number,half:number,top:number):Hole=>w(u,half,-99,top,{pane:'plain'});
export const each=(us:readonly number[],make:(u:number)=>Hole)=>us.map(make);
/** A French window behind a rail from a to b. */
export const french=(u:number,half:number,level:number,top:number,a:number,b:number,more:Partial<Hole>={}):Hole=>w(u,half,level,top,{balcony:'iron',rail:[a,b],...more});

/** A pane in a frame on what stands out before the wall. */
export const pane=(kit:MeshKit,f:Wall,u:number,half:number,y0:number,y1:number,at:number,frame='white')=>{
  kit.material=frame; f.block(u-half-.06,u+half+.06,y0-.06,y1+.06,at,at+.03);
  kit.material='glass'; f.panel(u-half,u+half,y0,y1,at+.04);
};
/** A gable on a front, `out` before the wall, with its two slopes. */
/** A block away from the wall is seen from behind as well: the parapet of a gallery, a rail. */
export const whole=(kit:MeshKit,f:Wall):Wall=>({...f,block:(a,b,y0,y1,d0,d1)=>{ f.block(a,b,y0,y1,d0,d1); if(d0<.2) return;
  const at=(u:number,y:number)=>{ const [x,z]=f.point(u,d0); return new Vector3(x,y,z); }; kit.quad(at(a,y0),at(b,y0),at(b,y1),at(a,y1),new Vector3(-f.n[0],0,-f.n[1])); }});
const gable=(kit:MeshKit,f:Wall,a:number,b:number,foot:number,top:number,out:number,wall:string)=>{
  const at=(u:number,y:number,d:number)=>{ const [x,z]=f.point(u,d); return new Vector3(x,y,z); }, m=(a+b)/2, n=new Vector3(f.n[0],0,f.n[1]), up=new Vector3(0,1,0);
  kit.material=wall; kit.tri(at(a,foot,out),at(b,foot,out),at(m,top,out),n); kit.tri(at(a,foot,-.3),at(b,foot,-.3),at(m,top,-.3),n.clone().negate());
  kit.material='tile'; for(const e of [a,b]) kit.quad(at(e,foot,out),at(m,top,out),at(m,top,-.3),at(e,foot,-.3),up);
};
/** A boxed balcony with a white face, on it one figure of green rectangles, each inside the other. */
const rings=(kit:MeshKit,f:Wall,a:number,b:number,y:number,out:number,detail:number)=>{
  kit.material='white'; f.block(a,b,y-.16,y,0,out); f.block(a,b,y,y+1.05,out-.08,out); for(const [p,q] of [[a,a+.08],[b-.08,b]]) f.block(p,q,y,y+1.05,0,out);
  if(detail>1) return;
  kit.material='bronzePatina';
  for(const k of [.07,.19,.31,.43]) { const p=a+k, q=b-k, y0=y-.08+k, y1=y+1.05-k;
    f.block(p,q,y0,y0+.05,out,out+.02); f.block(p,q,y1-.05,y1,out,out+.02); f.block(p,p+.05,y0,y1,out,out+.02); f.block(q-.05,q,y0,y1,out,out+.02); }
};

// The types that come twice or three times in the row.

/** 3668, 4063, 3423: blue mosaic between white belts; one window and a pair on each storey, square lattices before their lower half, the door on the right. */
const blue=(levels:number[],[a,b,c]:number[],doorAt:number)=>(h:House):Front=>sheet(h,levels,{0:[
  ...each([a,b,c],u=>w(u,.38,levels[0]-1.35,levels[0]-.5,{pane:'plain',frame:'white'})),door(doorAt,.42,levels[0]-.45,{colour:'white',glazed:true}),
  ...levels.slice(0,-1).flatMap(y=>each([a,b,c],u=>w(u,.36,y+.06,Math.min(y+2.2,levels.at(-1)!-.3),{pane:'plain'})))]},
  {wall:'azulejo',band:'white',wide:.07,belts:'white'},({kit,f,v,detail})=>{
    for(const y of levels.slice(0,-1)) { kit.material='white'; f.block(0,f.l,v(y-.34),v(y),0,.07);
      kit.material='ironWhite';
      for(const u of [a,b,c]) {
        for(const t of detail>1 ? [.06,.95] : [.06,.36,.66,.95]) f.block(u-.42,u+.42,v(y+t),v(y+t+.03),.03,.07);
        if(detail<2) for(let i=0;i<=3;i++) f.block(u-.42+i*.27,u-.39+i*.27,v(y+.06),v(y+.98),.03,.07);
      } }
  });

/** 4252, 4193, 4449: two axes behind white iron, a low storey with the door on the right. */
const pair=(levels:number[],wall:string,k=1,panels=true)=>(h:House):Front=>sheet(h,levels,{0:[
  ...each([1.65*k,4.3*k],u=>w(u,.53,levels[0]-1.6,levels[0]-(panels ? .3 : .6))),door(6.45*k,.42,levels[0]-.6,{glazed:true}),
  ...levels.slice(0,-1).flatMap((y,i)=>[french(1.65*k,.5,y,Math.min(y+2.15,levels[i+1]-.3),.9*k,2.7*k),french(4.3*k,.5,y,Math.min(y+2.15,levels[i+1]-.3),3.8*k,5.8*k)])]},
  {wall,band:'white',wide:.09,belts:'white',railFinish:'ironWhite'},({kit,f,v})=>{ if(!panels) return; const y=levels[0];
    // White under the windows down to the belt, below it the gratings of the basement.
    kit.material='white'; for(const u of [1.65*k,4.3*k]) f.block(u-.62,u+.62,v(y-2.6),v(y-1.65),0,.05);
    for(const [a,b] of [[0,6.45*k-.52],[6.45*k+.52,f.l]]) f.block(a,b,v(y-2.85),v(y-2.6),0,.07);
    for(const u of [1.65*k,4.3*k]) { pane(kit,f,u,.5,v(y-3.3),v(y-2.9),0,'iron'); kit.material='iron'; for(let i=1;i<5;i++) f.block(u-.5+i*.2-.02,u-.5+i*.2+.02,v(y-3.3),v(y-2.9),.04,.06); }
  });

/** 2042, 2061, 2058: a window at each end, two grey boxed balconies, between them the strip of the stair with its ribbons of glass. */
const stairs=(levels:number[],ground:Hole[],k:number)=>(h:House):Front=>sheet(h,levels,{0:[...ground,
  ...levels.slice(0,-1).flatMap((y,i)=>{ const top=levels[i+1]-.2;return [
    ...each([2.4*k,13.4*k],u=>w(u,.72,y+1.15,Math.min(y+2.45,top),{grid:[2,1]})),
    ...each([5.4*k,10.8*k],u=>w(u,.95,y+.05,Math.min(y+2.45,top),{grid:[3,1],own:true})),
    w(8.1*k,1.15,y+.35,y+1.15,{grid:[4,1]})];})]},
  {wall:'white',band:'white',wide:.05},({kit,f,v})=>{
    kit.material='limeGrey';
    for(const [i,y] of levels.slice(0,-1).entries()) {
      for(const u of [5.4*k,10.8*k]) { f.block(u-1.12,u+1.12,v(y-.15),v(y+1.2),.42,.52); f.block(u-1.12,u+1.12,v(y-.15),v(y),0,.52); for(const s of [-1.12,1.02]) f.block(u+s,u+s+.1,v(y),v(y+1.2),0,.42); }
      // The strip of the stair: grey between the ribbons.
      f.block(6.8*k,9.4*k,v(y+1.2),v(i===levels.length-2 ? levels[i+1]-.35 : levels[i+1]+.3),0,.06);
    }
  });

/** 3660, 1486: ochre mosaic and white belts, boxed balconies with a pattern of rectangles on the three upper storeys. */
const mosaic=(levels:number[],one:number[],two:number[],boxes:[number,number][],doorAt:number)=>(h:House):Front=>sheet(h,levels,{0:[
  door(doorAt,.48,levels[0]-.15,{colour:'iron',glazed:true}),...each([...one,...two].filter(u=>Math.abs(u-doorAt)>1),u=>w(u,.45,levels[0]-1.15,levels[0]-.4,{pane:'plain'})),
  ...each([...one,...two],u=>w(u,.46,levels[0]+.75,levels[0]+1.95,{pane:'plain',rollerDrop:.3})),
  ...levels.slice(1,-1).flatMap(y=>[...each(one,u=>w(u,.48,y+.95,y+2.1,{pane:'plain',rollerDrop:.3})),...each(two,u=>w(u,.46,y,y+2.1,{pane:'plain'}))])]},
  {wall:'ochre',band:'white',wide:.07,belts:'white'},({kit,f,v,detail})=>{
    kit.material='white'; for(const y of levels.slice(0,-1)) f.block(0,f.l,v(y-.32),v(y),0,.07);
    for(const y of levels.slice(1,-1)) for(const [a,b] of boxes) rings(kit,f,a,b,v(y),.85,detail);
  });

/** 4059, 1096: white over a red ground storey, grey belts, brown rails at the windows. */
const redFoot=(levels:number[],wide:number[],narrow:number[],low:number[],doorAt:number)=>(h:House):Front=>{
  const half=(u:number)=>wide.includes(u) ? .68 : .52, us=[...wide,...narrow];
  return sheet(h,levels,{0:[door(doorAt,.75,levels[0]-.2,{colour:'dark',glazed:true}),...each(low,u=>w(u,half(u),levels[0]-1.55,levels[0]-.4)),
    ...levels.slice(0,-1).flatMap((y,i)=>each(us,u=>w(u,half(u),y+.2,Math.min(y+2.1,levels[i+1]-.3),{pane:'plain',rollerDrop:.35,rollerFinish:'limeOld'})))]},
    {wall:'white',band:'white',wide:.06},({kit,f,v,detail})=>{
      kit.material='doorRed'; for(let k=0,at=0;k<=low.length+1;k++) {
        // Red between the openings of the ground storey, and under its windows.
        const all=[...low.map(u=>[u-half(u)-.06,u+half(u)+.06]),[doorAt-.81,doorAt+.81]].sort((p,q)=>p[0]-q[0]), to=all[k]?.[0] ?? f.l;
        if(to>at) f.block(at,to,v(h.floor-4),v(levels[0]-.3),0,.03);
        const next=all[k]; if(next) { if(Math.abs((next[0]+next[1])/2-doorAt)>.01) f.block(next[0],next[1],v(h.floor-4),v(levels[0]-1.61),0,.03); at=next[1]; }
      }
      for(const y of levels.slice(0,-1)) { kit.material='limeDark'; f.block(0,f.l,v(y-.3),v(y+.1),0,.06);
        for(const u of us) { const e=half(u)+.12;
          kit.material='timberWorn'; f.block(u-e,u+e,v(y+.98),v(y+1.06),.2,.3);
          kit.material='ironWhite'; f.block(u-e,u+e,v(y+.24),v(y+.28),.2,.26);
          if(detail<2) for(let i=0;i<=8;i++) f.block(u-e+i*(2*e-.03)/8,u-e+i*(2*e-.03)/8+.03,v(y+.24),v(y+1),.22,.25); } }
    });
};

/** 1862, 1962: a half basement, a storey, and over them a cantilevered belt of loggias with a screen of slats above the door. */
const belt=(levels:number[],ground:number[],doorAt:number,entry:number,screen:[number,number],clad=false)=>(h:House):Front=>{
  const [low,floor,top]=levels, l=plan(h.outline!).l, runs=[[.1,screen[0]-.05],[screen[1]+.05,l-.1]] as const;
  return sheet(h,levels,{0:[{...door(doorAt,.46,low-.08,{raisedEntry:true,glazed:true}),y0:entry},
    ...each(ground,u=>w(u,.56,low+.08,low+1.15,{pane:'plain',rollerDrop:.35})),
    ...runs.flatMap(([a,b])=>{ const n=Math.max(1,Math.round((b-a)/3.3)), s=(b-a)/n; return Array.from({length:n},(_,i)=>w(a+(i+.5)*s,s/2-.35,floor+.3,top-.75,{grid:[4,1],own:true})); })],...(clad ? {3:[] as Hole[]} : {} as Record<number,Hole[]>)},
    {wall:'white',band:'white',wide:.06},({kit,f,v,detail,side})=>{
      // The end towards the lift: grey sheets up to the eave, two small windows.
      if(clad) { const e=side(3); kit.material='limeSmoke'; e.block(0,e.l,v(h.floor-4),v(top-.05),0,.04); for(const u of [4.2,8]) pane(kit,e,u,.35,v(low+.3),v(low+1.1),.04); }
      kit.material='white'; f.block(.05,l-.05,v(floor-.3),v(floor+.2),0,.95);
      for(const [a,b] of runs) { f.block(a,b,v(floor+.2),v(floor+1.35),.83,.93); for(const u of [a,(a+b)/2-.06,b-.12]) f.block(u,u+.12,v(floor+.2),v(top-.1),.78,.92); }
      for(const u of [.05,l-.15]) f.block(u,u+.1,v(floor+.2),v(top-.1),0,.8);
      f.block(.05,l-.05,v(top-.45),v(top-.1),.75,.95);
      const [a,b]=screen, n=detail>1 ? 5 : 11, m=detail>1 ? 3 : 7;
      kit.material='ironWhite';
      for(let i=0;i<=n;i++) f.block(a+(b-a-.06)*i/n,a+(b-a-.06)*i/n+.06,v(floor+.2),v(top-.45),.8,.92);
      for(let j=1;j<m;j++) { const y=floor+.2+(top-.65-floor)*j/m; f.block(a,b,v(y),v(y+.05),.82,.9); }
      kit.material='ochre'; f.block(0,doorAt-.55,v(h.floor-4),v(low-.6),0,.03); f.block(doorAt+.55,l,v(h.floor-4),v(low-.6),0,.03);
      for(const u of ground) pane(kit,f,u,.5,v(low-1.75),v(low-1.3),.03);
    });
};

const sheets:Record<number,(h:House)=>Front>={
  // 3584. Pink, four axes under flat arches; a long balcony over the middle ones, two single ones above it, dormers.
  1924876415:h=>sheet(h,[67.3,71.25,76.3],{0:[door(1.4,.58,66.4,{rise:.2,fanlight:true}),...each([4.3,7.1,9.6],u=>w(u,.45,64.4,66.4,{rise:.2})),
    ...each([1.4,9.6],u=>w(u,.45,68.4,70.25,{rise:.2})),french(4.3,.45,67.3,70.25,3.35,8.55,{rise:.2}),w(7.1,.45,67.3,70.25,{rise:.2}),
    ...each([1.4,9.6],u=>w(u,.45,72.35,74.15,{rise:.2})),french(4.3,.45,71.25,74.15,3.4,5.3,{rise:.2}),french(7.1,.45,71.25,74.15,6.15,8.1,{rise:.2})]},
    {wall:'pink',band:'white',wide:.13,belts:'white'},({kit,f,v})=>{
      kit.material='stoneOld'; f.block(0,.75,v(61.4),v(63.7),0,.05); f.block(2.05,f.l,v(61.4),v(63.7),0,.05);
      kit.material='white'; f.block(0,f.l,v(75),v(75.3),0,.22);
      for(const u of [1.4,4.3,7.1,9.6]) pane(kit,f,u,.36,v(75.85),v(76.75),-.59);
    }),
  // 3572. Faded ochre over a pale plinth, two doors, each up its own straight steps, a frieze of tiles under the eave.
  1072135627:h=>{ const high=64.65, front=sheet(h,[68.9,73.9],{0:[door(1.9,.55,68),w(4.75,.52,66.1,68),door(7.05,.55,68,{colour:'doorGreen'}),w(9.35,.52,66.1,68),
    w(1.9,.52,69,71.6,{guard:true}),w(4.75,.52,69.85,71.6),french(7.05,.55,68.9,71.6,5.75,8.15),w(9.35,.52,69.85,71.6)]},
    {wall:'limeFaded',band:'stoneOld',wide:.14,frame:'doorGreen'},({kit,f,v,detail})=>{
      kit.material='limeOld'; for(const [a,b] of [[0,1.2],[2.6,6.35],[7.75,f.l]]) f.block(a,b,v(61.5),v(65.35),0,.06);
      for(const u of [1.9,7.05]) { kit.material='limeOld'; f.block(u-.7,u+.7,v(61.5),v(high),0,.05); kit.material='stoneOld'; for(let k=0;k<6;k++) f.block(u-.75-k*.09,u+.75+k*.09,v(61.5),v(high-.02-k*.3),0,.35+k*.28); }
      for(const u of [4.75,9.35]) { kit.material='stoneOld'; f.block(u-.72,u+.72,v(64.15),v(65.05),.06,.09); pane(kit,f,u,.5,v(64.35),v(64.85),.09,'iron'); }
      kit.material='white'; f.block(0,f.l,v(71.85),v(72),0,.1); f.block(0,f.l,v(72.7),v(72.95),0,.25);
      for(const u of [1.9,4.75,7.05,9.35]) pane(kit,f,u,.4,v(73.55),v(74.45),-.59);
      kit.material='azulejo'; f.block(0,f.l,v(72),v(72.7),0,.03);
      if(detail<2) { kit.material='white'; for(let u=.4;u<f.l-.2;u+=.8) f.block(u,u+.12,v(72.05),v(72.65),.03,.05); }
    });
    // The thresholds stand over the plinth. The steps are drawn above, so the doors are not entries for the common stair.
    return {...front,rows:{...front.rows,0:front.rows[0].map((row,i)=>i ? row : row?.map(o=>o.pane==='door' ? {...o,y0:high-h.floor} : o))}}; },
  // 3819. The white corner, a balcony on its cut edge.
  1485328260:h=>sheet(h,[69.3,71.84],{0:[...each([1.85,3.8,5.8],u=>w(u,.45,66.95,68.6)),...each([1.85,3.8,5.8],u=>w(u,.45,69.95,71.4))],
    1:[w(2.9,.5,66.95,68.6),french(2.9,.5,69.3,71.4,1.7,4.1)],2:[...each([1.7,4.2,6.7],u=>w(u,.45,66.95,68.6)),...each([1.7,4.2,6.7],u=>w(u,.45,69.95,71.4))]},
    {wall:'white',band:'stoneOld',wide:.12},({kit,f,side,v})=>{
      for(const s of [f,side(1),side(2)]) { kit.material='stoneOld'; s.block(0,s.l,v(63),v(66.1),0,.05); }
      for(const u of [3.8,5.8]) pane(kit,f,u,.4,v(65.6),v(65.88),.06,'iron');
    }),
  // 3594. Pale green, the door on the left under three balconies, a stone foot.
  187560083:h=>sheet(h,[69.9,73,76.05,78.9],{0:[door(.95,.5,69,{glazed:true}),...each([5.6,8.6],u=>w(u,.48,67.8,69.1)),
    ...[69.9,73,76.05].flatMap(y=>[french(2.4,.5,y,y+2.05,.3,3.7),...each([5.6,8.6],u=>w(u,.55,y+.8,y+2.05))])]},
    {wall:'limeGreen',band:'white',wide:.1},({kit,f,v})=>{
      kit.material='stoneOld'; f.block(0,.4,v(64.6),v(67.6),0,.06); f.block(1.5,f.l,v(64.6),v(67.6),0,.06);
      kit.material='white'; f.block(0,f.l,v(78.05),v(78.35),0,.12);
    }),
  // 3660 and 1486. The second is symmetrical about its door.
  1359539992:mosaic([69.75,72,74.7,77.35,79.95],[3.9],[5.95,7.1],[[4.75,7.8]],8.1),
  146370233:mosaic([69.95,72.4,75.25,78.1,81.1],[2.5,15.1],[5.15,6.45,11.3,12.6],[[3.95,7.15],[10.7,13.85]],8.9),
  // 1331. A double mansion of two mirrored halves: rusticated piers, arched pairs, balconies on corbels under a curl of tiles, a medallion of azulejos.
  1321040820:h=>{ const m=12.8, on=(...x:number[])=>x.flatMap(o=>[m-o,m+o]);
    return sheet(h,[75.35,79.6],{0:[...each(on(1.1,9.2),u=>({...door(u,.52,74.95,{raisedEntry:true,fanlight:true,colour:'doorGreen'}),y0:70.9})),...each(on(3.25),u=>w(u,.95,73.6,74.95,{grid:[3,1]})),
      ...each(on(5.45,7.1),u=>w(u,.55,73.6,74.5,{rise:.5})),
      ...each(on(3.25),u=>w(u,1.05,75.4,78.3,{grid:[4,1]})),...each(on(6.3,9.25),u=>w(u,1,76.75,78.3,{grid:[4,1]}))]},
      {wall:'yellow',band:'white',wide:.14},({kit,f,v,detail})=>{
        const courses=(a:number,b:number,y0:number,y1:number)=>{ kit.material='white'; if(detail>1) f.block(a,b,v(y0),v(y1),0,.07); else for(let y=y0;y<y1-.1;y+=.42) f.block(a,b,v(y),v(Math.min(y1,y+.37)),0,.09); };
        kit.material='white'; f.block(0,f.l,v(75.12),v(75.3),0,.12); f.block(0,f.l,v(79.2),v(79.5),0,.3);
        for(const s of [-1,1]) {
          const run=(p:number,q:number,y0:number,y1:number,out:number)=>f.block(Math.min(m+s*p,m+s*q),Math.max(m+s*p,m+s*q),v(y0),v(y1),0,out);
          kit.material='white'; run(4.6,10.5,78.45,78.65,.14); run(2,8.4,73.3,73.45,.1); if(s>0) f.block(m-.42,m+.42,v(74.7),v(75.1),0,.1);
          for(const [p,q,y0,y1] of [[.05,.43,70.6,75.1],[1.77,2.15,70.6,75.1],[4.35,4.75,73.45,75.1],[7.8,8.5,70.6,75.1],[9.9,10.5,70.6,75.1],[4.55,5.1,75.5,78.45],[7.5,8.05,75.5,78.45],[10.45,11,75.5,78.45]]) courses(Math.min(m+s*p,m+s*q),Math.max(m+s*p,m+s*q),y0,y1);
          const a=Math.min(m+s*1.3,m+s*5.6), b=a+4.3;
          kit.material='limeAsh'; f.block(a,b,v(75.45),v(75.65),0,1); f.block(a,b,v(75.65),v(76.05),.88,1); for(const u of [a,b-.12]) f.block(u,u+.12,v(75.65),v(76.05),0,.9);
          for(let i=0;i<5;i++) { const u=a+.25+i*(b-a-.8)/4; f.block(u,u+.3,v(75.2),v(75.45),0,.8); f.block(u,u+.3,v(74.98),v(75.2),0,.4); }
          kit.material='iron'; for(const y of [76.3,76.55]) f.block(a,b,v(y),v(y+.04),.92,.96); if(detail<2) for(let i=0;i<=4;i++) f.block(a+i*(b-a-.05)/4,a+i*(b-a-.05)/4+.05,v(76.05),v(76.55),.92,.96);
          const c=m+s*3.25; gable(kit,f,c-1.6,c+1.6,v(78.5),v(79.1),.5,'white');
          kit.material='white'; f.block(c-1.6,c+1.6,v(78.42),v(78.5),0,.5);
          for(const o of [3.25,5.45,7.1]) pane(kit,f,m+s*o,.5,v(71.5),v(72.2),.02,'stoneOld');
        }
        kit.material='azulejo'; for(const [half,y0,y1] of [[.3,76.4,76.75],[.5,76.75,78.1],[.3,78.1,78.45]]) f.block(m-half,m+half,v(y0),v(y1),0,.04);
      }); },
  // 2908. White, six storeys: a bay with two lines of tall windows under a gable, an open entry and a green gate below it.
  1892903992:h=>{ const ys=[76.75,79.4,82.1,84.8];
    return sheet(h,[74.9,76.75,79.4,82.1,84.8,88],{0:[w(1.6,1.3,-99,74.6,{grid:[5,1]}),w(6.35,1.5,-99,74.6,{pane:'dark',recess:1.4,own:true}),leaves(10,.85,74.5,'doorGreen'),
      ...each([.9,1.5,2.1],u=>w(u,.2,75.3,76.35,{pane:'plain'})),...each([4.25,6.35,9.9],u=>w(u,.35,75.3,76.3,{pane:'plain'})),
      ...ys.flatMap((y,i)=>each([1.5,10.05],u=>w(u,.68,y+.85,Math.min(y+2.35,[...ys,88][i+1]-.2),{grid:[2,1]})))]},
      {wall:'white',band:'limeGrey',wide:.07},({kit,f,v,detail})=>{
        const out=.75; kit.material='white'; f.block(3.4,9.2,v(76.75),v(88),0,out); f.block(3.3,9.3,v(87.95),v(88.15),0,out+.12);
        gable(kit,f,3.4,9.2,v(88.15),v(89.9),out,'white');
        for(const [i,y] of ys.entries()) {
          for(const u of [5,7.65]) { pane(kit,f,u,.4,v(y+.55),v(y+(i===3 ? 2.6 : 2.5)),out,'limeGrey');
            kit.material='iron'; if(detail<2) for(let k=0;k<=6;k++) f.block(u-.42+k*.137,u-.4+k*.137,v(y+.55),v(y+1.45),out+.08,out+.1); f.block(u-.45,u+.45,v(y+1.45),v(y+1.5),out+.06,out+.12); }
          for(const u of i ? [4.15,5.8,6.8,8.5] : [5.8,6.8]) pane(kit,f,u,.16,v(y+1.4),v(y+2.5),out,'limeGrey');
        }
      }); },
  // 3110. White, black mosaic beside the windows, green panels under them, balconies in the middle over a recessed entry.
  2114745334:h=>{ const ys=[75.1,78.2,81.2,84.2];
    return sheet(h,[...ys,87.5],{0:[...each([3,7.7],u=>w(u,.62,74.05,74.65,{pane:'plain'})),w(5.35,.95,-99,75,{pane:'dark',recess:1.1,own:true}),
      ...ys.flatMap(y=>[...each([3,7.7],u=>w(u,.62,y+.95,y+2.15,{grid:[2,1]})),...(y===75.1 ? [w(5.35,.45,y+1.5,y+2.05,{pane:'plain'})] : [w(5.35,.95,y,y+2.3,{grid:[3,1]})])])]},
      {wall:'white',band:'white',wide:.04},({kit,f,v})=>{
        kit.material='dark'; for(const u of [2.1,3.68,6.8,8.38]) f.block(u,u+.22,v(75),v(87.2),0,.05);
        kit.material='green'; for(const y of ys) for(const u of [3,7.7]) f.block(u-.62,u+.62,v(y+.1),v(y+.88),0,.04);
        kit.material='white'; f.block(4.2,6.5,v(75.1),v(75.35),0,1);
        for(const y of ys.slice(1)) { kit.material='white'; f.block(4.2,6.5,v(y-.15),v(y),0,.8); kit.material='green'; f.block(4.2,6.5,v(y),v(y+.95),.7,.8); for(const u of [4.2,6.4]) f.block(u,u+.1,v(y),v(y+.95),0,.7); }
      }); },
  // 2042, 2061, 2058.
  1303385414:stairs([77.6,80.3,82.95,85.75,88.5],[shop(2.4,1.7,77.2),shop(6,1.3,77.2),door(8.4,.6,77.1,{glazed:true}),shop(11,1.1,77.2),leaves(13.95,1.35,77.2,'limeGrey')],1.015),
  316977767:stairs([78.85,81.65,84.4,87.2,89.6],[shop(2.1,1.5,78.05),shop(5.6,1.5,78.05),door(10.1,.5,77.95,{glazed:true}),shop(11.9,.85,78.05),shop(14.4,1.3,78.05)],1.035),
  2111220241:stairs([79.1,81.8,84.5,87.2,90.6],[shop(1.95,1.6,78.7),shop(4.6,.75,78.7),door(6.1,.42,78.6,{glazed:true}),shop(8,1.15,78.4),shop(10.85,1.05,78.4),shop(13.6,1.05,78.4)],1),
  // 3668, 4063, 3423.
  1122757636:blue([79,81.7,84.4,87.1,89.54],[1.5,4.3,5.65],7.1),
  90809842:blue([79.75,82.5,85.25,88,90.6],[1.9,4.4,5.7],7),
  1741742507:blue([80.15,82.85,85.55,88.25,91.6],[2.85,5.65,6.95],8.8),
  // 3903. White, two storeys over a plinth, a balcony above the door.
  463345705:h=>sheet(h,[82.9,86.6],{0:[door(2.15,.62,82.2,{fanlight:true}),...each([4.55,6.3],u=>w(u,.5,80.8,82.2)),french(2.15,.6,82.9,85.05,.75,3.55),...each([4.55,6.3],u=>w(u,.5,83.6,85.05))]},
    {wall:'white',band:'stoneOld',wide:.13},({kit,f,v})=>{
      kit.material='stoneOld'; f.block(0,1.4,v(74),v(80.15),0,.05); f.block(2.9,f.l,v(74),v(80.15),0,.05);
      for(const u of [4.55,6.3]) pane(kit,f,u,.45,v(79.5),v(79.85),.06,'iron');
      kit.material='white'; f.block(0,f.l,v(86.6),v(87.05),0,.25);
    }),
  // 4252, 4193, 4449: orange, olive, green.
  1375834858:pair([83.1,86,88.9],'orange',1.07), 312661272:pair([82.95,85.75,88.6],'tileGlazed'), 1457979833:pair([83.65,86.5,89.37],'green',1.03),
  // 4400. Beige: a bay under a gable with a round window, on two columns, between a gate and the door.
  345463569:h=>{ const ys=[84.1,87.05,90.1];
    return sheet(h,[...ys,92.7],{0:[leaves(1.25,1.05,83.5,'white'),w(3.4,.95,-99,83.75,{pane:'dark',recess:1.2,own:true}),door(5.5,.5,83.4,{glazed:true}),
      ...ys.flatMap(y=>each([.4,6.35],u=>w(u,.3,y+.9,y+1.85,{pane:'plain'})))]},
      {wall:'limeCream',band:'white',wide:.06},({kit,f,v,detail})=>{
        const out=.7; kit.material='limeCream'; f.block(.85,5.95,v(84),v(93),0,out);
        gable(kit,f,.7,6.1,v(93),v(95.3),out,'limeCream');
        kit.material='white'; for(const u of [2.55,4.05]) f.block(u,u+.3,v(79),v(84),out-.4,out-.1); f.block(.7,6.1,v(92.9),v(93.1),0,out+.1);
        for(const y of ys) for(const [u,half] of [[2.2,.65],[4.6,.65]]) { pane(kit,f,u,half,v(y+.35),v(y+2.35),out); kit.material='iron'; for(const t of detail>1 ? [1.25] : [.45,.72,.98,1.25]) f.block(u-half-.05,u+half+.05,v(y+t),v(y+t+.03),out+.06,out+.1); }
        const n=detail>1 ? 6 : 14, at=(i:number,q:number,by:number)=>{ const t=2*Math.PI*i/n,[x,z]=f.point(3.4+Math.cos(t)*q,by); return new Vector3(x,v(93.85)+Math.sin(t)*q,z); }, face=new Vector3(f.n[0],0,f.n[1]), [cx,cz]=f.point(3.4,out+.04);
        for(let i=0;i<n;i++) { kit.material='white'; kit.quad(at(i,.42,out+.04),at(i+1,.42,out+.04),at(i+1,.54,out+.04),at(i,.54,out+.04),face); kit.material='glass'; kit.tri(new Vector3(cx,v(93.85),cz),at(i,.42,out+.04),at(i+1,.42,out+.04),face); }
      }); },
  // 4481. Pink, two axes of balconies on three storeys.
  1410060412:pair([84.25,87.15,90,92.08],'pink',1,false),
  // 4251. Ochre over green tiles: a shop, a balcony across the second storey, pairs side by side above.
  319789051:h=>sheet(h,[84.5,87.55,90.5,92.6],{0:[leaves(.65,.35,83.9,'white'),w(3.3,1.5,82.3,83.9,{pane:'plain'}),door(6.2,.45,83.9,{glazed:true}),
    french(2.6,.55,84.5,86.9,1.3,6.75),w(5.3,.55,84.5,86.9),...[87.55,90.5].flatMap(y=>[french(2.6,.55,y,Math.min(y+2.2,92.4),1.35,3.95),french(5.3,.55,y,Math.min(y+2.2,92.4),4.05,6.7)])]},
    {wall:'ochre',band:'white',wide:.08,railFinish:'ironWhite'},({kit,f,v})=>{
      kit.material='bronzePatina'; for(const [a,b] of [[0,.24],[1.06,1.75],[4.85,5.7],[6.7,f.l]]) f.block(a,b,v(80.2),v(84.3),0,.04); f.block(1.75,4.85,v(80.2),v(82.2),0,.04);
    }),
  // 4059 and 1096.
  1344257936:redFoot([84.8,87.2,89.6,92.5],[1.6],[4.6,6],[1.6,4.4],6.2),
  1573027259:redFoot([85.55,88.35,91.2,93.66],[2.2,20.1],[5.75,7.35,11.15,14.95,16.55],[2.2,20.1,5.75,7.35,14.95,16.55],11.15),
  // 4198. One storey, a door between two windows, a high cornice.
  862755163:h=>sheet(h,[90.4],{0:[...each([2.05,7.15],u=>w(u,.62,87.35,89.1)),door(4.6,.7,89.05,{fanlight:true})]},{wall:'white',band:'stoneOld',wide:.15},({kit,f,v})=>{
    kit.material='stoneOld'; f.block(0,3.75,v(83.3),v(85.3),0,.06); f.block(5.45,f.l,v(83.3),v(85.3),0,.06);
    kit.material='white'; f.block(0,f.l,v(89.35),v(89.6),0,.12); f.block(0,f.l,v(89.6),v(89.95),0,.3);
  }),
  326784908:belt([88.15,90.2,94],[2.3,5.05,11.8,14.6],8.35,86,[7.4,10.6]),
  835791918:belt([89.7,91.65,94.52],[3.6,6.5,12.45,15.05],9.45,87.7,[7,10.6],true),
  // 3873, nº 3 of Rua de Montarroio. Cream with red frames, three axes, a small gable in the middle, two glazed entries.
  576823913:h=>sheet(h,[57.6,60.75,63.4,66.1],{0:[door(1.35,.62,56.8,{colour:'dark'}),...each([3.75,5.85],u=>shop(u,.55,56.7)),
    ...each([1.35,6.3],u=>w(u,.52,58.75,60.05)),french(3.9,.5,57.6,60.05,3,4.8),french(1.35,.5,60.75,62.85,.4,7.1),...each([3.9,6.3],u=>w(u,.5,60.75,62.85)),
    ...each([1.35,6.3],u=>w(u,.5,63.9,65)),french(3.9,.5,63.4,65.5,3,4.8)]},{wall:'limeFaint',band:'white',wide:.13,frame:'red'},({kit,f,v})=>{
      gable(kit,f,2.35,5.05,v(66.05),v(67.4),.12,'limeFaint'); kit.material='white'; f.block(0,f.l,v(56.95),v(57.15),0,.06); for(const [a,b] of [[0,2.35],[5.05,f.l]]) f.block(a,b,v(65.55),v(65.75),0,.2);
    }),
  // 6262. A narrow pink front: a door and its iron balcony break the balustrade, the storeys behind it stand back.
  1941768532:h=>sheet(h,[58.6,62.5,65.2,67.3],{0:[...each([1.1,3.25],u=>door(u,.42,58.05,{colour:'white',fanlight:true})),...each([1.1,3.25],u=>w(u,.42,59.75,61.3)),french(1.1,.4,62.5,64.65,.25,4.1),w(3.25,.4,62.5,64.65),french(2.1,.42,65.2,67.1,1.15,3.05)]},
    {wall:'pink',band:'stoneOld',wide:.12,frame:'frameNavy'},({kit,f,v,detail})=>{
      kit.material='white'; f.block(1.5,2.7,v(67.15),v(67.65),-.1,.14);
      for(const [a,b] of [[0,1.5],[2.7,f.l]]) { kit.material='white'; f.block(a,b,v(66.7),v(66.82),0,.12); f.block(a,b,v(67.25),v(67.37),-.06,.12);
        if(detail>1) f.block(a,b,v(66.82),v(67.25),0,.06); else for(let u=a+.06;u<b-.1;u+=.24) f.block(u,u+.12,v(66.82),v(67.25),0,.08); }
    }),
  // 1227, nº 3 of Rua da Manutenção Militar. Concrete belts and piers of green mosaic, a gate and an open entry in the stone foot.
  1871622998:h=>{ const ys=[49.1,52.15,55.2,58.25];
    return sheet(h,[45.6,...ys,61.4],{0:[w(1.1,.7,-99,45.4,{pane:'dark',recess:1.2,own:true}),leaves(7.15,1.2,45.4,'limeGrey'),...each([3.85,7.15],u=>w(u,u<5 ? 1.45 : 1.2,46,48.55,{grid:[2,2]})),
      ...ys.flatMap(y=>each([1.1,3.85,7.15],u=>w(u,u<2 ? .7 : u<5 ? 1.45 : 1.2,y+.95,y+2.5,{grid:[u<2 ? 1 : 3,1],rollerDrop:.4,own:true})))],
      10:ys.flatMap(y=>each([1.7,5],u=>w(u,1.2,y+.95,y+2.5,{grid:[3,1],rollerDrop:.4,own:true})))},
      {wall:'limeGrey',band:'limeGrey',wide:.04},({kit,f,v,side})=>{
        kit.material='bronzePatina';
        for(const [a,b] of [[0,.36],[1.84,2.36],[5.34,5.91],[8.39,f.l]]) { f.block(a,b,v(45.75),v(48.75),0,.08); for(const y of ys) f.block(a,b,v(y+.9),v(y+2.6),0,.08); }
        const g=side(10); for(const y of ys) for(const [a,b] of [[0,.46],[2.94,3.76],[6.24,g.l]]) g.block(a,b,v(y+.9),v(y+2.6),0,.08);
        kit.material='concrete'; for(const y of ys) { f.block(0,f.l,v(y-.3),v(y+.05),0,.1); g.block(0,g.l,v(y-.3),v(y+.05),0,.1); }
        kit.material='stoneOld'; f.block(1.85,5.9,v(42),v(45.6),0,.05);
      },{parts:true}); },
  // 820, nº 1. Blue over a stone foot with small arched vents: seven axes in eared stone surrounds, the first below is a door a storey high; quoins at the end.
  1398894023:h=>{ const us=Array.from({length:7},(_,i)=>2.9+i*3.83), vents=[16.4,20.2,24.1];
    return sheet(h,[48.15,52.4],{0:[door(us[0],.95,47.35,{colour:'bronzeWorn'}),...each(vents,u=>w(u,.42,42,42.7,{rise:.18,pane:'plain'})),...each(us.slice(1),u=>w(u,.72,44.7,47.4,{grid:[2,3]})),...each(us,u=>w(u,.72,49.2,51.4,{rise:.25,grid:[2,3]}))]},
      {wall:'limeSky',band:'stoneOld',wide:.2},({kit,f,v,detail})=>{
        const foot=[0,us[0]-1.15,us[0]+1.15,...vents.flatMap(u=>[u-.66,u+.66]),f.l];
        kit.material='limeOld'; for(let i=0;i<foot.length;i+=2) f.block(foot[i],foot[i+1],v(38),v(43.6),0,.06);
        for(const u of vents) { f.block(u-.66,u+.66,v(38),v(41.78),0,.06); f.block(u-.66,u+.66,v(43.05),v(43.6),0,.06); for(const [a,b] of [[-.66,-.36],[.36,.66]]) f.block(u+a,u+b,v(42.78),v(43.05),0,.06); for(const [a,b] of [[-.66,-.6],[.6,.66]]) f.block(u+a,u+b,v(41.78),v(42.8),0,.06); }
        kit.material='stoneOld'; for(const [a,b] of [[0,us[0]-1.15],[us[0]+1.15,f.l]]) f.block(a,b,v(43.6),v(43.9),0,.16);
        f.block(0,f.l,v(48),v(48.3),0,.12); f.block(0,f.l,v(51.95),v(52.35),0,.35);
        // Ears at the heads, sills that run past the frame.
        for(const [i,u] of us.entries()) { const half=i ? .92 : 1.15;
          for(const s of [-1,1]) { const e=u+s*half, x=e+s*.16; f.block(Math.min(e,x),Math.max(e,x),v(47.1),v(47.65),0,.07); f.block(Math.min(u+s*.92,u+s*1.08),Math.max(u+s*.92,u+s*1.08),v(50.95),v(51.45),0,.07); }
          if(i) f.block(u-1.08,u+1.08,v(44.4),v(44.6),0,.16); f.block(u-1.08,u+1.08,v(48.9),v(49.1),0,.16); }
        kit.material='limeOld'; for(let y=43.9,i=0;y<51.8;y+=.5,i++) if(Math.abs(y-47.9)>.3) f.block(0,i%2 ? 1.05 : .75,v(y),v(Math.min(y+.47,51.9)),0,.06);
        if(detail<2) { kit.material='limeDark'; for(const y of [40.4,41.1,41.75]) f.block(us[0]+1.2,f.l,v(y),v(y+.03),.05,.065); }
      }); },
};

export const vieira523Seeds=Object.keys(sheets).map(Number);
/** Roofs without which a sheet of openings would not fit. */
const needs=new Set([1072135627,862755163,1871622998,1398894023,345463569,1892903992]);
/** Dormers: metres along the front, half width, top over the sea. */
const attics:Record<number,[number[],number,number]>={1924876415:[[1.4,4.3,7.1,9.6],.55,77.05],1072135627:[[1.9,4.75,7.05,9.35],.6,74.75]};
export const vieira523Attics=(h:House):House=>{
  const own=attics[h.seed], c=h.lidar?.compound; if(!own || !c || c.caps || !h.outline) return h;
  const [us,half,top]=own, s=plan(h.outline);
  return {...h,lidar:{...h.lidar!,compound:{...c,caps:us.map(u=>({ring:turned(s.box(u-half,u+half,.6,2.6)),plane:[0,0,top] as RoofPlane,dormer:true,tiled:true,gable:.4}))}}};
};
/** See uncut.ts. */
const cut:Record<number,P[]>={477790803:[[295.95,-123.5],[299.95,-128.7]],1398894023:[[138.14,-285.58]]};
export const vieira523=(h:House,look:Look):Look=>{
  const own=sheets[h.seed];
  if(!own || h.front || (needs.has(h.seed) && !h.lidar?.compound && !h.lidar?.parts)) return uncut(h,look,cut);
  return uncut(h,{...dress(h,look,own(h)),seam:undefined,parapet:undefined},cut);
};
