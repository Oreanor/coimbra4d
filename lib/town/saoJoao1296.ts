import type { House, P, RoofPlane } from './city.ts';
import type { Look } from './houses.ts';
import { along, face, sheet, type Sheet, type Wall } from './carmo505.ts';
import { dress } from './castro479.ts';
import { d, w } from './flores483.ts';
import { plan } from './surveyKit.ts';
import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { thick } from '../../src/world3d/landmarks/parts.ts';

// Largo de São João, south side, 1934: the house on the corner of Rua das Colchas, three narrow fronts beyond the lane and the low house across the end, with what stood behind them.
// Pulled down in the 1940s (data/gone-houses.json, feira-h-west, feira-h-lane and sao-joao-k-…).
// Off postcard delcampe-874486399, its camera worked out on the plan of 1942-43 (alta-6) with the heights of the corner house of ticket 1078. Storeys of what the card does not show: alta-318.
// Dossier: dossiers/1934/largo-de-sao-joao-1296. Metres along a wall from its left end, seen from outside; levels over the sea.
const CORNER=578158113, LANE=1703597861, FIRST=1989174902, SECOND=2140792127, PARAPET=613623467, LOW=1322121128, INNER=284785003, TALL=887278667, EAST=461570181, SOUTH1=1590711597, SOUTH2=1872856633, SOUTH3=1103242120;
const LEVELS:Record<number,{ floor:number; eaves:number; floors:number; rise:number }>={
  [CORNER]:{floor:90.95,eaves:103.65,floors:4,rise:2.6},[LANE]:{floor:90.95,eaves:103.5,floors:4,rise:1.2},
  [FIRST]:{floor:91.45,eaves:107,floors:5,rise:1.5},[SECOND]:{floor:91.8,eaves:106.95,floors:4,rise:1.5},[PARAPET]:{floor:91.8,eaves:105.8,floors:3,rise:1.2},
  [LOW]:{floor:91.9,eaves:101.6,floors:3,rise:1.4},[INNER]:{floor:92.5,eaves:105.75,floors:4,rise:1.6},
  [TALL]:{floor:92.6,eaves:109.7,floors:6,rise:1.5},[EAST]:{floor:94.6,eaves:109.1,floors:5,rise:1.2},
  [SOUTH1]:{floor:93.8,eaves:104.9,floors:4,rise:1},[SOUTH2]:{floor:94.8,eaves:105.9,floors:4,rise:1},[SOUTH3]:{floor:96,eaves:104.9,floors:3,rise:1.4},
};
const sash={pane:'sash',grid:[2,4]} as const, tall={pane:'casement',grid:[2,3]} as const, lights={pane:'casement',grid:[2,3],transom:true} as const;
const eaves=(f:Wall,y:number)=>{ f.kit.material='limeOld';f.block(0,f.l,y-.4,y-.18,0,.1);f.block(0,f.l,y-.18,y,0,.24); };
/** Lower walls painted or stained darker, cut round their openings. */
const foot=(f:Wall,y0:number,y1:number,matter:string,boxes:readonly (readonly [number,number,number,number])[])=>{ f.kit.material=matter;face(f,0,f.l,y0,y1,.025,boxes); };
const pipe=(f:Wall,u:number,y0:number,y1:number)=>{ f.kit.material='iron';f.block(u-.045,u+.045,y0,y1,.05,.14); };

/** A plain house known by its plot and storeys only: bays to the open wall, nothing in those it shares. */
const plainly=(floors:number[],edges:Record<number,readonly number[]>,walls:number):Sheet=>{
  const base=floors.map((_,i)=>floors.slice(0,i).reduce((s,v)=>s+v,0));
  return {floors,rows:Object.fromEntries(Array.from({length:walls},(_,k)=>[k,base.map((y,i)=>(edges[k] ?? []).map((u,n)=>!i && n===0 ? d(u,.5,2.35,{colour:'timberDark'}) : w(u,.45,y+.9,y+2.3,{pane:'sash',grid:[2,3]})))])),
    look:{wall:'white',band:'limeOld',wide:.14}};
};

const sheets:Record<number,(h:House)=>Sheet>={
  // Four storeys. To the street three arched doors on a low pavement, balconies before the outer windows of the first floor. To the lane the last bay is seen, with its door nº 2; the rest there is a guess.
  [CORNER]:()=>{ const us=[2.72,5.5,8.22],side=[2.3,6.8],door=(u:number,half:number)=>d(u,half,2.35,{rise:.2,colour:'timberDark',raisedEntry:true});
    return {floors:[3.05,3.5,3.15,3],
      rows:{0:[[door(us[0],.66),door(us[1],.62),door(us[2],.64)],
          [w(us[0],.57,3.1,5.42,{...tall,balcony:'iron',rail:[1.5,3.85]}),w(us[1],.52,4.05,5.42,sash),w(us[2],.57,3.1,5.42,{...tall,balcony:'iron',rail:[6.95,9.35]})],
          along(us,.53,7.03,8.4,sash),along(us,.55,10.05,11.4,sash)],
        3:[[w(2.3,.5,2.05,2.75,{pane:'casement',grid:[2,1]}),d(6.8,.52,2.75,{colour:'timberDark',y0:.7}),d(11.2,.53,2.65,{colour:'timberDark',y0:.32})],
          [...along(side,.5,4.15,5.48,tall),w(11.17,.57,4.15,5.48,tall)],[...along(side,.5,7.15,8.5,tall),w(11.17,.57,7.15,8.5,tall)],[...along(side,.5,10.15,11.45,tall),w(11.17,.57,10.15,11.45,tall)]],
        1:[[],[],[],[]],2:[[],[],[],[]]},
      look:{wall:'white',band:'limeOld',wide:.16},
      draw:({kit,wall,y,detail})=>{ const f=wall(0),n=wall(3);
        kit.material='limeGrey';f.block(0,.62,y-.6,y+12.3,0,.05);n.block(n.l-.7,n.l,y-.6,y+12.3,0,.05);
        // the raised pavement along the doors, on past the corner of the lane
        kit.material='stoneOld';{ const a=0,b=f.l+3.4,top=[y+.18,y+.36],low=y-.9,out=1.35,q=(u:number,h:number,d:number)=>f.at(u,h,d),along=f.at(1,0,0).sub(f.at(0,0,0)),away=f.at(0,0,1).sub(f.at(0,0,0));
          kit.quad(q(a,top[0],0),q(b,top[1],0),q(b,top[1],out),q(a,top[0],out),v3(0,1,0));kit.quad(q(a,low,out),q(b,low,out),q(b,top[1],out),q(a,top[0],out),away);
          kit.quad(q(a,low,0),q(a,low,out),q(a,top[0],out),q(a,top[0],0),along.clone().negate());kit.quad(q(b,low,0),q(b,low,out),q(b,top[1],out),q(b,top[1],0),along); }
        pipe(f,f.l-.55,y+1.2,y+12.3);pipe(n,12.15,y+2.55,y+12.3);
        for(const g of [f,n]) eaves(g,y+12.7);
        dormer(kit,f,y,detail); }}; },
  // One bay under the same roof: a pair of narrow arched lights below, two French windows each behind its own rail, a cornice over the upper one.
  [LANE]:()=>({floors:[3.05,2.85,3.75,2.9],
    rows:{3:[[w(.63,.38,.68,2.05,{pane:'casement',grid:[1,2],rise:.2,surveyedEntry:true,raisedEntry:true}),w(1.75,.31,.68,2.05,{pane:'casement',grid:[1,2],rise:.2,surveyedEntry:true,raisedEntry:true})],
        [w(1.32,.48,3.05,5.15,{...tall,balcony:'iron',rail:[.55,2.05]})],[w(1.27,.43,5.92,8.13,{...tall,balcony:'iron',rail:[.58,2]})],[w(1.28,.4,9.8,11.18,sash)]],
      0:[[w(10.4,.4,1,2.1,{pane:'casement',grid:[2,2]}),d(7.4,.5,2.35,{colour:'timberDark',raisedEntry:true})],along([3,7.4,10.4],.45,4,5.35,sash),along([3,7.4,10.4],.45,6.95,8.35,sash),along([3,7.4,10.4],.45,9.8,11.15,sash)],1:[[],[],[],[]],2:[[],[],[],[]]},
    look:{wall:'white',band:'limeOld',wide:.15},
    draw:({kit,wall,y})=>{ const f=wall(3),s=wall(0);
      kit.material='limeGrey';f.block(f.l-.5,f.l,y-.6,y+12.15,0,.05);s.block(0,.6,y-.6,y+12.15,0,.05);
      kit.material='stoneOld';f.block(.7,1.85,y+8.5,y+8.62,0,.2);f.block(.1,2.15,y-.6,y+.66,0,.03);
      for(const g of [f,s]) eaves(g,y+12.55); }}),
  // Five storeys of two sashed bays; the lowest wall is grey and bare, with two doors.
  [FIRST]:()=>{ const us=[1.3,3.27];
    return {floors:[3.55,3.35,3.15,3,2.5],
      rows:{0:[us.map(u=>d(u,.46,2.37,{colour:'timberDark'})),along(us,.44,4.1,5.53,sash),along(us,.43,7.4,8.87,sash),along(us,.43,10.47,11.95,sash),along(us,.5,13.35,14.95,sash)],
        3:[[],[],[],[],[]],1:[[],[],[],[],[]],2:[[],[],[],[],[]]},
      look:{wall:'white',band:'limeOld',wide:.13},
      draw:({wall,y})=>{ const f=wall(0);foot(f,y-1,y+4,'limeGrey',us.map(u=>[u-.59,u+.59,y-1,y+3.05] as const));f.kit.material='stoneOld';f.block(0,f.l,y+6.25,y+6.32,0,.03);
        pipe(f,f.l-.08,y,y+15.1);eaves(f,y+15.55);eaves(wall(3),y+15.55); }}; },
  // Three tall rows of paired windows, each pair under one moulding, over a dark ground floor with a wide shop door.
  [SECOND]:()=>{ const us=[.96,2.54],shop=[.45,2.88] as const;
    return {floors:[4.65,3.7,3.75,3.05],
      rows:{0:[[d(1.66,1.15,3.05,{colour:'timberDark'})],along(us,.49,4.9,6.73,lights),along(us,.48,8.55,10.47,lights),along(us,.5,12.3,14.15,lights)],1:[[],[],[],[]],2:[[],[],[],[]],3:[[],[],[],[]]},
      look:{wall:'white',band:'limeOld',wide:.15},
      draw:({wall,y})=>{ const f=wall(0);foot(f,y-1,y+4.62,'limeDark',[[shop[0]-.1,shop[1]+.1,y-1,y+3.2]]);
        f.kit.material='stoneOld';for(const h of [6.95,10.69]) f.block(.28,3.22,y+h,y+h+.12,0,.16);f.block(.3,3.02,y+3.22,y+3.34,0,.1);eaves(f,y+15.15); }}; },
  // Two tall storeys over a dark ground floor: French windows behind one long rail, a heavy cornice and a balustrade between solid ends.
  [PARAPET]:()=>{ const us=[1.15,3.39];
    return {floors:[5.3,3.45,5.25],
      rows:{0:[[d(1.2,.52,3.75,{colour:'timberDark'}),d(3.5,.62,3.75,{colour:'timberDark'})],along(us,.54,5.55,7.65,lights),us.map((u,i)=>w(u,.54,8.85,11.95,{...lights,...(!i && {balcony:'iron' as const,rail:[.2,4.6] as const})}))],
        ...Object.fromEntries([1,2,3,4].map(k=>[k,[[],[],[]]]))},
      look:{wall:'white',band:'limeOld',wide:.17},
      draw:({kit,wall,y,detail})=>{ const f=wall(0);foot(f,y-1,y+5.25,'limeDark',[[.56,1.84,y-1,y+3.9],[2.76,4.24,y-1,y+3.9]]);
        kit.material='stoneOld';f.block(0,f.l,y+4.5,y+4.62,0,.06);
        kit.material='limeOld';f.block(0,f.l,y+13.35,y+13.5,0,.08);f.block(0,f.l,y+13.75,y+13.92,0,.2);f.block(0,f.l,y+13.92,y+14.08,0,.36);
        balustrade(kit,f,y+14.08,detail);pipe(f,f.l-.06,y+1.2,y+13.3); }}; },
  // The low house across the end of the square: dark walls below with two doors, a small window at the corner, two more high up. An upper house with its gable to the square stands back on it.
  [LOW]:()=>({floors:[3.65,2.6,3.45],
    rows:{0:[[d(4.55,.55,3.15,{colour:'timberDark'}),d(5.87,.36,3.15,{colour:'timberDark'})],[w(8.06,.5,3.72,5.02,tall)],[...along([3.07,6.54],.46,6.47,7.8,{pane:'casement',grid:[2,2],blind:true})]],
      1:[[d(5.5,.5,4.05,{colour:'timberDark',surveyedEntry:true,raisedEntry:true,y0:1.75})],[w(.78,.48,3.2,4.95,tall),w(3.84,.48,3.7,4.95,tall)],[w(1.9,.58,6.4,7.62,tall)]],2:[[],[],[]],3:[[],[],[]]},
    look:{wall:'white',band:'limeOld',wide:.15},
    draw:({kit,wall,y,detail})=>{ const f=wall(0),s=wall(1);
      foot(f,y-1,y+4,'limeDark',[[3.85,5.25,y-1,y+3.3],[5.36,6.38,y-1,y+3.3],[7.42,8.7,y+3.58,y+4.1]]);
      kit.material='limeGrey';s.block(0,4.85,y-1,y+1.55,0,.03);s.block(6.15,s.l,y-1,y+2,0,.03);
      for(const g of [f,s]) { kit.material='limeOld';g.block(0,g.l,y+9.35,y+9.52,0,.08);g.block(0,g.l,y+9.52,y+9.7,0,.22); }
      // the vent stands over the jamb of the window below it, where the rows of openings leave no room
      if(detail<2) { kit.material='timberDark';f.block(5.76,6.1,y+8.45,y+8.9,0,.02); }
      pipe(f,.12,y,y+9.3);upper(kit,f,y,detail); }}),
  [INNER]:()=>plainly([3.2,3.3,3.3,3.45],{},4),
  [TALL]:()=>plainly([2.95,2.85,2.85,2.85,2.8,2.8],{0:[1.1,3.35,5.6]},5),
  [EAST]:()=>plainly([3,2.9,2.9,2.9,2.8],{0:[1.25]},5),
  [SOUTH1]:()=>plainly([2.9,2.8,2.7,2.7],{0:[1.3,3.3]},4),
  [SOUTH2]:()=>plainly([2.9,2.8,2.7,2.7],{0:[1.3,3.3]},4),
  [SOUTH3]:()=>plainly([3.1,2.9,2.9],{0:[1.3,3.2,5.1]},6),
};

/** A window in the slope over the street, where the two houses meet. */
const dormer=(kit:MeshKit,f:Wall,y:number,detail:number)=>{
  if(detail===2) return;
  const u=9.7,a=u-.62,b=u+.62,near=-1.1,foot=y+12.7+.42*1.1,e=foot+1.45,r=e+.4,far=-1.1-(e-foot)/.42,ridge=-1.1-(r-foot)/.42,at=f.at;
  kit.material='white';f.panel(a,b,foot-.05,e,near);kit.tri(at(a,e,near),at(b,e,near),at(u,r,near),f.out);
  for(const [p,s] of [[a,-1],[b,1]] as const) kit.tri(at(p,foot,near),at(p,e,near),at(p,e,far),f.at(s,0,0).sub(f.at(0,0,0)));
  kit.material='glass';f.panel(u-.36,u+.36,foot+.25,e-.1,near+.02);kit.material='white';f.block(u-.02,u+.02,foot+.25,e-.1,near+.02,near+.05);f.block(u-.36,u+.36,foot+.72,foot+.76,near+.02,near+.05);
  kit.material='tile';for(const s of [-1,1]) { const g=u+s*.76,h=e-.06;kit.quad(at(u,r+.04,near+.18),at(g,h,near+.18),at(g,h,far),at(u,r+.04,ridge),v3(s*.3,1,0)); }
};
/** Stout balusters under a rail, between two solid ends; the wall goes on behind it. */
const balustrade=(kit:MeshKit,f:Wall,y:number,detail:number)=>{
  kit.material='white';thick(f,0,.42,y,y+1.05,-.3,0);thick(f,f.l-.42,f.l,y,y+1.05,-.3,0);thick(f,.42,f.l-.42,y,y+.16,-.28,-.02);
  kit.material='limeOld';thick(f,-.04,f.l+.04,y+.88,y+1.05,-.34,.05);
  kit.material='white';
  if(detail===2) { thick(f,.42,f.l-.42,y+.16,y+.88,-.2,-.1);return; }
  const n=detail ? 8 : 15,step=(f.l-.84)/n;
  for(let i=0;i<n;i++) { const u=.42+step*(i+.5),k=detail ? .1 : .055;thick(f,u-k,u+k,y+.16,y+.88,-.15-k,-.15+k);if(!detail) thick(f,u-.09,u+.09,y+.26,y+.5,-.24,-.06); }
};
/** What stands back on the low house: white walls with a gable to the square, a barred slit, boards on the side to the street; beside it a great chimney. u runs along the front. */
const upper=(kit:MeshKit,f:Wall,y:number,detail:number)=>{
  const at=f.at,a=2.35,b=7.5,m=5,near=-3.1,far=-7.4,foot=y+9.6,e=y+12.8,r=y+13.75;
  kit.material='white';f.panel(a,b,foot,e,near);kit.tri(at(a,e,near),at(b,e,near),at(m,r,near),f.out);
  const side=(u:number,s:number)=>kit.quad(at(u,foot,near),at(u,foot,far),at(u,e,far),at(u,e,near),f.at(s,0,0).sub(f.at(0,0,0)));side(a,-1);kit.material='timberDark';side(b,1);
  kit.material='white';f.panel(a,b,foot,e,far);
  kit.material='tile';for(const [u,s] of [[a,-1],[b,1]] as const) { const k=(r-e)/Math.abs(u-m),g=u+s*.35,h=e-.35*k;kit.quad(at(m,r+.05,near+.2),at(g,h+.05,near+.2),at(g,h+.05,far),at(m,r+.05,far),v3(0,1,0));
    kit.material='brickRose';kit.quad(at(m,r-.04,near+.2),at(g,h-.04,near+.2),at(g,h+.05,near+.2),at(m,r+.05,near+.2),f.out);kit.material='tile'; }
  kit.material='dark';f.panel(6.62,6.98,y+11.6,y+12.15,near+.015);
  if(detail<2) { kit.material='iron';for(const u of [6.71,6.8,6.89]) f.block(u-.012,u+.012,y+11.6,y+12.15,near+.01,near+.04); }
  kit.material='limeGrey';thick(f,1.05,2.3,foot-.2,y+13.1,-3.5,-2.7);kit.material='stoneOld';thick(f,.97,2.38,y+13.1,y+13.25,-3.58,-2.62);
  kit.material='dark';if(!detail) for(let i=0;i<6;i++) f.block(1.12+i*.2,1.24+i*.2,y+13.25,y+13.45,-3.4,-2.72);kit.material='stoneOld';thick(f,.97,2.38,y+13.45,y+13.55,-3.58,-2.62);
};

/** Roofs: slopes up from the walls. Seen are those of the corner house, of the low house and the edges of the others. */
const roofs:Record<number,(r:P[],y:number)=>{ slopes:RoofPlane[]; groups:number[][] }>={
  [CORNER]:(r,y)=>({slopes:[plan(r,0).pitch(y,.42),plan(r,1).pitch(y+.42*2.75,.42,0,r[0]),plan(r,3).pitch(y,.42,0,r[0])],groups:[[0,1,2]]}),
  [LANE]:(r,y)=>({slopes:[plan(r,0).pitch(y,.42),plan(r,3).pitch(y,.42,0,r[0])],groups:[[0,1]]}),
  [FIRST]:(r,y)=>({slopes:[0,2,3].map(k=>plan(r,k).pitch(y,.42,0,r[0])),groups:[[0,1,2]]}),
  [SECOND]:(r,y)=>({slopes:[0,2].map(k=>plan(r,k).pitch(y,.42,0,r[0])),groups:[[0,1]]}),
  [PARAPET]:(r,y)=>({slopes:[plan(r,0).pitch(y,.2),[0,0,y+1]],groups:[[0,1]]}),
  [LOW]:(r,y)=>({slopes:[plan(r,0).pitch(y,.4),plan(r,1).pitch(y,.4,0,r[0]),[0,0,y+1.4]],groups:[[0,1,2]]}),
  [INNER]:(r,y)=>({slopes:[0,2].map(k=>plan(r,k).pitch(y,.42,0,r[0])),groups:[[0,1]]}),
  [TALL]:(r,y)=>({slopes:[plan(r,0).pitch(y,.38),[0,0,y+1.5]],groups:[[0,1]]}),
  [EAST]:(r,y)=>({slopes:[plan(r,0).pitch(y,.38),[0,0,y+1.2]],groups:[[0,1]]}),
  [SOUTH1]:(r,y)=>({slopes:[0,2].map(k=>plan(r,k).pitch(y,.4,0,r[0])),groups:[[0,1]]}),
  [SOUTH2]:(r,y)=>({slopes:[0,2].map(k=>plan(r,k).pitch(y,.4,0,r[0])),groups:[[0,1]]}),
  [SOUTH3]:(r,y)=>({slopes:[plan(r,0).pitch(y,.4),[0,0,y+1.4]],groups:[[0,1]]}),
};

export const saoJoao1296Seeds=Object.keys(LEVELS).map(Number);
const mine=(h:House)=>!!LEVELS[h.seed] && !!h.outline && !h.lidar;
export const saoJoaoSquare1934Plot=(h:House):House=>{
  if(!mine(h) || h.front) return h;
  const {floor,eaves,floors,rise}=LEVELS[h.seed],up=(v:number)=>v+h.floor-floor;
  return {...h,floor,foot:Math.min(h.foot,floor),floors,...(h.land && {land:h.land.map(v=>Array.isArray(v) ? v.map(up) : up(v))}),
    front:{from:1934,whole:true,frame:'white',wall:'white',roof:'eaves',profile:{eaves,ridge:eaves+rise}}};
};
export const saoJoaoSquare1934=(h:House,look:Look):Look=>{
  if(!mine(h)) return look;
  const {slopes,groups}=roofs[h.seed](h.outline!,LEVELS[h.seed].eaves);
  return {...dress(h,look,sheet(h,sheets[h.seed](h))),chimneys:[TALL,EAST,SOUTH1,SOUTH2,SOUTH3,FIRST].includes(h.seed) ? 1 : 0,roof:{...look.roof,compound:{slopes,groups}}};
};
