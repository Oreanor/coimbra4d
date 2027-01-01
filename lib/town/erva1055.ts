import type { House, P } from './city.ts';
import type { Look } from './houses.ts';
import { along, sheet, type Sheet, type Wall } from './carmo505.ts';
import { dress } from './castro479.ts';
import { boards, d, w } from './flores483.ts';
import { plan, rise, type Line } from './surveyKit.ts';

// Terreiro da Erva, the three fronts at the mouth of Rua do Carmo in 1934, off the photograph of the flood (library portugal-859).
// The same openings still stand, so the camera was found from them: see dossiers/today/rua-do-carmo/1934-erva.md.
// Metres along a wall from its left end, heights over the floor of the house.
const CORNER=1583332343, ATTIC=1132918005, FRAMED=1927744258;
// Pulled down since, on the outlines of the plan of 1934 (data/gone-houses.json, erva-…): the row west of nº 1958, the tall house at its end, the corner house in the square.
const TALL=2116006535, WEST=775171274, MIDDLE=1975806298, EAST=2144546841, ELL=984572658;

/** A course of tiles over a cornice, from the wall out. */
const tiles=(f:Wall,a:number,b:number,y:number,out:number,drop:number)=>{
  const up=f.at(0,1,0).sub(f.at(0,0,0));
  f.kit.material='tile';f.kit.quad(f.at(a,y,0),f.at(b,y,0),f.at(b,y-drop,out),f.at(a,y-drop,out),up);
  f.kit.quad(f.at(a,y-drop,out),f.at(b,y-drop,out),f.at(b,y-drop-.09,out),f.at(a,y-drop-.09,out),f.out);
  f.kit.quad(f.at(a,y-drop-.09,0),f.at(b,y-drop-.09,0),f.at(b,y-drop-.09,out),f.at(a,y-drop-.09,out),up.clone().negate());
};
const sash={pane:'sash',grid:[1,3]} as const;

const sheets:Record<number,(h:House)=>Sheet>={
  // 1958, nº 46–48. Two of its four bays show, the others stand behind the next house and follow the front of today.
  [CORNER]:h=>{ const k=19.18-h.floor,bays=[1.8,4.6,7.15,10.1];return {floors:[3.7+k,3.65,4.18],
    rows:{0:[[d(1.8,.5,1.45+k,{rise:.2,colour:'timberDark'}),d(4.6,.5,1.45+k,{rise:.2,colour:'timberDark'}),boards(7.55,1.2,1.75+k,'timberDark',{rise:.4}),d(10.1,.5,1.45+k,{rise:.2,colour:'timberDark'})],
      [w(1.8,.48,4.75+k,6.2+k,{rise:.14,...sash}),w(4.6,.5,3.78+k,6.2+k,{rise:.14,balcony:'iron',rail:[3.65,8.25]}),w(7.15,.5,3.78+k,6.2+k,{rise:.14}),w(10.1,.48,4.75+k,6.2+k,{rise:.14,...sash})],
      along(bays,.48,8.25+k,9.7+k,{rise:.14,...sash})],1:[[],[],[]]},
    look:{wall:'limeCream',band:'stoneOld',wide:.2},
    draw:({wall,y,detail})=>{ const f=wall(0),o=y+k;
      f.kit.material='stoneOld';f.block(0,.36,y,o+10.75,0,.05);f.block(0,f.l,o+10.75,o+11.2,0,.08);f.block(0,f.l,o+11.2,o+11.5,0,.26);
      for(const u of [1.8,4.6,10.1]) round(f,u,o+2.95,.3,.13,detail);
      tiles(f,-.45,f.l,o+11.95,.55,.22); }}; },
  // 5335. White, four even bays; the attic stands flush over a course of tiles.
  [ATTIC]:()=>({floors:[2.75,3.45,3.1,1.95],
    rows:{0:[undefined,along([3.95,6.35,8.55],.36,3.65,4.8,{rise:.12,...sash}),along([3.95,6.35,8.55],.36,6.95,8.05,{rise:.12,...sash}),along([3.95,6.35,8.55],.4,10,11,sash)],1:[[],[],[],[]],
      2:[[1.35,3.55,5.72,7.95].map(u=>d(u,.36,2.05,{rise:.14,colour:'timberDark'})),along([1.35,3.55,5.72,7.95],.36,3.65,4.8,{rise:.12,pane:'sash',grid:[3,4]}),
        along([1.35,3.55,5.72,7.95],.36,6.95,8.05,{rise:.12,...sash}),along([1.15,3.35,5.45,7.6],.42,10,11,{pane:'sash',grid:[2,2]})]},
    look:{wall:'limeCream',band:'stoneOld',wide:.13},
    draw:({wall,y})=>{ const f=wall(2);
      f.kit.material='lead';f.block(0,f.l,y-.4,y+.42,0,.03);
      f.kit.material='limeCream';f.block(0,f.l,y+8.85,y+9.1,0,.1);f.block(0,f.l,y+9.1,y+9.4,0,.24);
      tiles(f,-.1,f.l+.05,y+9.92,.45,.3);tiles(f,-.4,f.l+.05,y+11.3,.42,.17); }}),
  // 4345. Broad stone frames under moulded hoods, a balcony before the middle door, corner strips and a belt of a darker colour.
  [FRAMED]:()=>({floors:[2.95,2.5,3.2],
    rows:{2:[[1.95,4.15,6.4].map(u=>boards(u,.58,2.2,'timberDark',{rise:.2})),along([1.95,4.15,6.4],.38,3.85,5,{rise:.12,...sash}),
      [w(1.95,.38,6.38,7.6,{rise:.12,...sash}),w(4.15,.45,5.5,7.65,{rise:.12,balcony:'iron',rail:[3,5.3]}),w(6.4,.38,6.38,7.6,{rise:.12,...sash})]]},
    look:{wall:'limeCream',band:'stoneOld',wide:.2},
    draw:({wall,y,detail})=>{ const f=wall(2);
      f.kit.material='ochre';for(const [a,b] of [[0,.6],[f.l-.6,f.l]]) f.block(a,b,y,y+8.2,0,.05);
      for(const [a,b] of [[.6,3],[5.3,f.l-.6]]) f.block(a,b,y+5.33,y+5.52,0,.07);
      f.kit.material='limeCream';f.block(0,f.l,y+8.2,y+8.42,0,.12);f.block(0,f.l,y+8.42,y+8.65,0,.28);
      tiles(f,-.45,f.l+.1,y+8.95,.5,.24);
      f.kit.material='stoneOld';
      if(detail<2) for(const u of [3.3,5]) f.block(u-.1,u+.1,y+5.1,y+5.45,0,.4);
      if(detail<2) for(const u of [1.95,6.4]) hood(f,u,.66,y+7.86,.22);
      f.block(3.45,4.85,y+7.98,y+8.07,0,.16); }}),
  // The tall house: grey between pale strips, belts and panels; four bays, a blind white gable over the roofs of the row. The bays behind the corner house follow the two that show.
  [TALL]:h=>{ const k=h.floor,bays=[1.9,5.2,8.45,11.75],at=(y0:number,y1:number)=>[y0-k,y1-k] as const,[a0,a1]=at(20.9,21.95),[b0,b1]=at(23.9,25.8),[c0,c1]=at(27.52,29.46);return {floors:[22.95-k,3.75,4.8],
    rows:{0:[[w(1.9,.5,a0,a1,{rise:.28,...sash}),d(5.2,.6,a1,{rise:.28,colour:'timberDark'}),w(8.45,.5,a0,a1,{rise:.28,...sash}),w(11.75,.5,a0,a1,{rise:.28,...sash})],along(bays,.47,b0,b1,sash),along(bays,.47,c0,c1,sash)],
      1:[[],[],[]]},
    look:{wall:'limeGrey',band:'limeCream',wide:.17},
    draw:({kit,wall,y,detail})=>{ const f=wall(0),o=y-k;
      kit.material='limeCream';
      for(const [a,b] of [[0,1],[f.l-1.1,f.l]]) f.block(a,b,y,o+31,0,.07);
      for(const [a,b,out] of [[22.78,22.98,.12],[26.5,26.72,.12],[30.45,30.95,.08]]) f.block(0,f.l,o+a,o+b,0,out);
      if(detail<2) for(const u of bays) for(const [a,b] of [[23.05,23.7],[26.78,27.35]]) f.block(u-.6,u+.6,o+a,o+b,0,.05);
      f.block(-.3,f.l+.3,o+30.95,o+31.4,0,.42);f.block(0,f.l,o+31.4,o+31.86,-.3,.05);
      // The gable to the row, white from the ground up.
      const g=wall(1),top=(u:number)=>o+31.4+.36*Math.min(u,g.l-u);kit.material='white';
      for(const [a,b] of [[0,g.l/2],[g.l/2,g.l]]) kit.quad(g.at(a,y,.03),g.at(b,y,.03),g.at(b,top(b),.03),g.at(a,top(a),.03),g.out);
      g.block(g.l-1,g.l,o+31.1,o+31.75,-.3,.12); }}; },
  // The row: one white wall in three houses, stone round the openings, a course of tiles along the head.
  [WEST]:h=>row(h,[.9,3.15,5.45].map(u=>[u,'door']),[.9,3.15,5.45]),
  [MIDDLE]:h=>row(h,[[1.25,'door'],[3.65,'door'],[6.4,'door'],[9,'window']],[1.25,3.65,6.4,9]),
  [EAST]:h=>row(h,[[1.45,'arch'],[4.15,'door'],[6.6,'door']],[1.4,4.15,6.6],0),
  // The corner house, low, on ground that has risen since: its heights are over its own threshold.
  [ELL]:()=>({floors:[2.75,1.9],
    rows:{0:[[d(5.75,.57,2.1,{colour:'timberDark'}),d(8.05,.48,2.1,{colour:'timberDark'})],along([3.2,5.7,8.05,11.2],.5,3.4,4.5,{pane:'casement',grid:[2,2]})],1:[[],[]],
      5:[[w(1.3,.22,1.2,1.85),d(2.6,.32,2.1,{colour:'timberDark'}),d(3.65,.32,2.1,{colour:'timberDark'}),d(5.3,.4,2.15,{colour:'timberDark'}),d(9.4,.42,2.15,{colour:'timberDark'})],along([1.75,5.15,9.4],.46,3.35,4.55,{pane:'casement',grid:[2,2]})]},
    look:{wall:'limeSand',band:'limeOld',wide:.1},
    draw:({wall,y})=>{ for(const [k,a,b] of [[0,-.4,.35],[5,-.05,.35]] as const) { const f=wall(k);tiles(f,a,f.l+b,y+4.86,.42,.2); } }}),
};
type Way='door' | 'arch' | 'window';
function row(h:House,ground:readonly (readonly [number,Way])[] | readonly (readonly (number|string)[])[],bays:readonly number[],gallery?:number):Sheet {
  const k=h.floor;
  return {floors:[21.9-k,3.25],
    rows:{0:[(ground as readonly (readonly [number,Way])[]).map(([u,way])=>way==='window' ? w(u,.46,19.45-k,21-k,sash) : d(u,.48,(way==='arch' ? 20.98 : 20.95)-k,{colour:'timberDark',...(way==='arch' && {rise:.2})})),
      bays.map((u,i)=>i===gallery ? w(u,.48,21.95-k,24.52-k,{balcony:'iron',rail:[u-1.15,u+1.95],grid:[2,5]}) : w(u,.48,22.85-k,24.5-k,{pane:'sash',grid:[2,3]}))]},
    look:{wall:'white',band:'stoneOld',wide:.16},
    draw:({wall,y})=>{ const f=wall(0),o=y-k;f.kit.material='white';f.block(0,f.l,o+24.85,o+25.12,0,.14);tiles(f,0,f.l,o+25.36,.48,.22); }};
}
/** A round light in a ring of stone. */
function round(f:Wall,u:number,y:number,r:number,wide:number,detail:number) {
  const n=detail ? 10 : 20,at=(i:number,s:number,by:number)=>{ const t=2*Math.PI*i/n;return f.at(u+Math.cos(t)*s,y+Math.sin(t)*s,by); };
  for(let i=0;i<n;i++) {
    f.kit.material='glass';f.kit.tri(f.at(u,y,.012),at(i,r,.012),at(i+1,r,.012),f.out);
    f.kit.material='stoneOld';f.kit.quad(at(i,r,.05),at(i+1,r,.05),at(i+1,r+wide,.05),at(i,r+wide,.05),f.out);
    f.kit.quad(at(i,r+wide,0),at(i+1,r+wide,0),at(i+1,r+wide,.05),at(i,r+wide,.05),at(i+.5,1,0).sub(f.at(u,y,0)));
  }
}
/** A moulding that lies level at both ends and swells up over the head of a window. */
function hood(f:Wall,u:number,half:number,y:number,high:number) {
  const n=8,line=(i:number)=>{ const t=-1+2*i/n;return [u+t*half,y+high*Math.cos(t*Math.PI/2)**2] as const; };
  const up=f.at(0,1,0).sub(f.at(0,0,0));
  for(let i=0;i<n;i++) { const [a,p]=line(i),[b,q]=line(i+1);
    f.kit.quad(f.at(a,p,.14),f.at(b,q,.14),f.at(b,q+.09,.14),f.at(a,p+.09,.14),f.out);
    f.kit.quad(f.at(a,p+.09,0),f.at(b,q+.09,0),f.at(b,q+.09,.14),f.at(a,p+.09,.14),up);
    f.kit.quad(f.at(a,p,0),f.at(b,q,0),f.at(b,q,.14),f.at(a,p,.14),up.clone().negate()); }
}

/** The roofs: two slopes each, the corner house with hips and a wing behind. Nº 1958 and 4345 keep the pitches the laser has today, the second half a metre lower. */
const roofs:Record<number,(h:House)=>{ eaves:number; ridge:number; slopes:[number,number,number][]; groups?:number[][]; floor?:number }>={
  [CORNER]:h=>({floor:h.foot,eaves:30.71,ridge:34.74,slopes:[[-.3118,-.3032,31.13],[.3322,.2946,38.15]]}),
  [ATTIC]:h=>{ const r=h.outline!,mean=(j:0|1)=>r.reduce((s,p)=>s+p[j],0)/r.length,mid:P=[mean(0),mean(1)],line=(k:number):Line=>[r[k],r[(k+1)%r.length]];
    return {eaves:30.45,ridge:32.1,slopes:[[...rise(r[0],line(0),mid,30.45,.43)],[...rise(r[0],line(2),mid,30.45,.5)]] as [number,number,number][]}; },
  [FRAMED]:()=>({eaves:27.69,ridge:30.6,slopes:[[-.2713,-.3554,32.72],[.2484,.2642,28.82]]}),
  [TALL]:h=>pair(h,31.5,.36,12), [WEST]:h=>pair(h,25.15,.44,12), [MIDDLE]:h=>pair(h,25.15,.44,12), [EAST]:h=>pair(h,25.15,.44,12.3),
  [ELL]:h=>{ const r=h.outline!,y=h.floor+4.65,k=.5,p=(e:number)=>[...plan(r,e).pitch(y,k,0,r[0])] as [number,number,number];
    return {eaves:y,ridge:y+2.3,slopes:[p(0),p(1),p(2),p(5),p(3),p(4)],groups:[[0,1,2,3],[0,3,4,5]]}; },
};
function pair(h:House,y:number,k:number,deep:number) {
  const f=plan(h.outline!),a=[...f.pitch(y,k)] as [number,number,number],b=[...f.pitch(y+k*deep,-k)] as [number,number,number];
  return {floor:h.foot,eaves:y,ridge:y+k*deep/2,slopes:[a,b]};
}

export const erva1055Seeds=Object.keys(sheets).map(Number);
const mine=(h:House)=>!!sheets[h.seed] && !!h.outline && !h.lidar;
export const erva1934Plot=(h:House):House=>{
  if(!mine(h) || h.front) return h;
  const {eaves,ridge,floor}=roofs[h.seed](h);
  return {...h,...(floor!==undefined && {floor}),front:{from:1934,whole:true,frame:'white',wall:'white',roof:'eaves',profile:{eaves,ridge}}};
};
export const erva1934=(h:House,look:Look):Look=>{
  if(!mine(h)) return look;
  const {slopes,groups=[[0,1]]}=roofs[h.seed](h);
  return {...dress(h,look,sheet(h,sheets[h.seed](h))),chimneys:0,roof:{...look.roof,compound:{slopes,groups}}};
};
