import type { CompoundRoof, House, P, RoofPanel, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, type Front } from './castro479.ts';
import { boards, d, roll, w } from './flores483.ts';

// Rua José Vilarinho Raposo, 2026: the estate of about 2001 under Quinta das Lágrimas and the garage decks across the street.
// Fronts off the Street View of March 2022 and May 2025, measured by rays from the camera to the wall; roofs and decks off the laser
// of 2024, chimneys and roof lights off the CMC orthophoto. See dossiers/today/rua-jose-vilarinho-raposo, ticket 525.
// Metres along each wall from its left end, seen from outside. Heights over the floor unless called absolute.
type Wall = ReturnType<Parameters<NonNullable<Front['draw']>>[0]['side']>;
/** Rectangle [left, right, front, back] of the street wall, eaves, rise per metre from front, back, left, right (0: no slope there). */
type Hip = readonly [readonly [number,number,number,number], number, readonly [number,number,number,number]];
type Body = { was:number; /** Kept absolute: the yard side opens lower than the street. */ floor?:number; floors:readonly number[]; ridge:number;
  hips?:readonly Hip[]; /** Eaves and rise of every wall in turn, cut level at the height. */ round?:{ walls:readonly (readonly [number,number])[]; top:number; deck:readonly P[] };
  flat?:number; finish?:CompoundRoof['finish']; lights?:readonly P[]; flues?:readonly P[] };

const bodies=new Map<number,Body>([
  // 1106
  [732237312,{was:23.93,floors:[3.95,2.88,3.99],ridge:37.6,hips:[[[0,23.1,0,13],34.7,[.44,.44,0,.42]]],
    lights:[[-720.15,1042.4],[-723.15,1044.3],[-726.8,1044.9],[-729.6,1047.1],[-717.4,1037.9],[-722,1041.2],[-715.9,1045.8],[-719.4,1048.2]],flues:[[-725.5,1043.4],[-724,1046.2],[-722.2,1049.3],[-712.7,1040],[-715,1041.4]]}],
  // 1047
  [993523151,{was:25.19,floors:[4.64,2.9,4.26],ridge:39.6,hips:[[[0,24.2,0,12.7],37,[.42,.42,.38,.4]]],
    lights:[[-737.1,1051.1],[-737.5,1053.1],[-734.1,1051.6],[-732.4,1054.4],[-741.7,1056.6],[-739,1056.3],[-747.1,1059.7],[-736,1057.9],[-740.6,1061.1],[-748.6,1063.1]],flues:[[-741,1054.8],[-745.8,1057.7],[-743,1059],[-738.2,1059.2],[-745.3,1062.1],[-749.6,1065]]}],
  // 1542: tiles round a level red deck
  [1785445391,{was:23.37,floors:[4.4,2.9,2.93],ridge:36,round:{walls:[[33.6,.52],[33.6,.5],[33.7,.5],[33.9,.5],[34.3,.45]],top:35.9,deck:[[-715.3,1025.2],[-710.8,1024.1],[-706.9,1038.9]]},
    lights:[[-709,1025.6],[-707.8,1029.8],[-706,1035.8],[-715,1029.1],[-711.7,1035],[-709.6,1037.3],[-714.7,1023.9],[-712.5,1023.2]],flues:[[-706.8,1028],[-705.9,1031.1],[-704.7,1035.1],[-712.1,1036.4],[-711,1038],[-714,1021.8]]}],
  // 1249
  [1323970269,{was:29.77,floor:28.1,floors:[3.2,3.1,3.1,3.75],ridge:43.8,hips:[[[0,23.7,0,12.1],41.3,[.41,.42,0,.4]]],
    lights:[[-797.5,1066.8],[-790.8,1065.2],[-789.9,1069.3],[-795.7,1075.8],[-788.8,1074.4],[-791.3,1076.6],[-787.9,1078.2],[-787.4,1081.2],[-794.8,1080.3],[-794,1083.8],[-790.9,1085.6]],flues:[[-793.2,1065.9],[-792.2,1069.2],[-796,1072.8],[-786.8,1076.6],[-786.1,1080.9],[-796.3,1077.6],[-795.7,1081],[-791.5,1081.3],[-789,1084.1]]}],
  // 1157: a corner of two wings
  [1472708865,{was:30.73,floors:[3.62,3.05,3.05,3.85],ridge:46.9,hips:[[[0,24.2,0,9.4],44.35,[.42,.42,.43,.4]],[[11.8,24.2,0,15.4],44.35,[.42,.42,.42,.41]]],
    lights:[[-801.6,1046.3],[-800.1,1052.3],[-800.7,1055.2],[-798.9,1058.9],[-797.2,1046.8],[-796.2,1051.5],[-791.8,1053.1],[-795.7,1062.1],[-791.2,1061.1],[-788.3,1058.9]],flues:[[-799.4,1043.1],[-800.3,1046.8],[-797.9,1045.9],[-799.7,1053.8],[-794,1056.5],[-794.6,1057.7],[-788.2,1055.5],[-792.2,1062.8],[-795,1063.6]]}],
  // 1023: the same shape at the head of the street
  [2051395052,{was:30.1,floors:[3.23,3.05,3.05,3.57],ridge:46.1,hips:[[[0,25.2,0,10],43,[.42,.4,.4,.38]],[[0,12.7,0,15.4],43,[.42,.36,.42,.42]]],
    lights:[[-811.5,967.9],[-817.5,971.7],[-813.3,970.9],[-812.7,974.6],[-816.7,975.3],[-816,978.9]],flues:[[-814,961.8],[-813.1,963.3],[-817.8,968.7],[-815.3,968.7],[-816.7,973.2],[-813.6,977.3],[-811.7,977.1],[-807,963.3],[-806.8,965.8],[-814.2,981.3]]}],
  // 1223 and 1695: decks for cars over blind walls. No storeys with windows
  [1553110399,{was:33.11,floors:[8.69],ridge:41.8,flat:41.8,finish:'gravel'}],
  [1462402649,{was:34.16,floors:[6.44],ridge:40.6,flat:40.6,finish:'gravel'}],
  // 5586: the open shed of the driving range. Its height is a guess
  [1353006787,{was:26.03,floors:[2.9],ridge:28.93,flat:28.93,finish:'slate'}],
]);

const REACH=1.5;
const near=(h:House,b:Body)=>Math.abs(h.floor-b.was)<REACH || (b.floor!=null && Math.abs(h.floor-b.floor)<.01);
const unit=(a:P,b:P):P=>{ const l=Math.hypot(b[0]-a[0],b[1]-a[1]); return [(b[0]-a[0])/l,(b[1]-a[1])/l]; };
const inward=(o:readonly P[],i:number):P=>{
  const [x,z]=unit(o[i],o[(i+1)%o.length]), m=[0,1].map(k=>o.reduce((s,p)=>s+p[k],0)/o.length);
  return (m[0]-o[i][0])*-z+(m[1]-o[i][1])*x>0 ? [-z,x] : [z,-x];
};
/** The pitches of a body and their height over any point. */
const tiles=(o:readonly P[],b:Body)=>{
  const slopes:RoofPlane[]=[], groups:number[][]=[], a=unit(o[0],o[1]), n=inward(o,0);
  const add=(p:RoofPlane)=>slopes.push(p)-1;
  for(const [[u0,u1,v0,v1],e,[front,back,left,right]] of b.hips ?? []) groups.push([
    ...(front ? [add([n[0]*front,n[1]*front,e-front*v0])] : []), ...(back ? [add([-n[0]*back,-n[1]*back,e+back*v1])] : []),
    ...(left ? [add([a[0]*left,a[1]*left,e-left*u0])] : []), ...(right ? [add([-a[0]*right,-a[1]*right,e+right*u1])] : [])]);
  if(b.round) groups.push([...b.round.walls.map(([e,s],i)=>{ const m=inward(o,i); return add([m[0]*s,m[1]*s,e+s*((o[0][0]-o[i][0])*m[0]+(o[0][1]-o[i][1])*m[1])]); }),add([0,0,b.round.top])]);
  if(b.flat!=null) groups.push([add([0,0,b.flat])]);
  const at=([x,z]:P)=>Math.max(...groups.map(g=>Math.min(...g.map(i=>slopes[i][0]*(x-o[0][0])+slopes[i][1]*(z-o[0][1])+slopes[i][2]))));
  return {slopes,groups,at,a,n};
};

export const raposo525House=(h:House):House=>{
  const o=h.outline, b=bodies.get(h.seed);
  if (!o || !b || h.front || !near(h,b)) return h;
  const floor=b.floor ?? h.floor, up=h.floor-floor, {slopes,groups,at,a,n}=tiles(o,b), eaves=b.flat ?? b.hips?.[0][1] ?? b.round!.walls[0][0];
  const box=([x,z]:P,s:number,t:number):P[]=>([[-s,-t],[s,-t],[s,t],[-s,t]] as const).map(([p,q])=>[x+a[0]*p+n[0]*q,z+a[1]*p+n[1]*q]);
  const panels=(b.lights ?? []).map(([x,z]):RoofPanel=>({kind:'skylight',corner:[x-(a[0]+n[0])*.38,z-(a[1]+n[1])*.38],across:[a[0]*.76,a[1]*.76],up:[n[0]*.76,n[1]*.76]}));
  const caps:NonNullable<CompoundRoof['caps']>=[...(b.round ? [{ring:[...b.round.deck],plane:[0,0,b.round.top+.06] as RoofPlane,finish:'red' as const}] : []),
    ...(b.flues ?? []).map(p=>({ring:box(p,.42,.32),plane:[0,0,at(p)+1.45] as RoofPlane,chimney:true}))];
  return {...h,floor,foot:Math.min(h.foot,floor),floors:b.floors.length,
    ...(h.land && up ? {land:h.land.map(v=>typeof v==='number' ? v+up : v.map(y=>y+up)) as House['land']} : {}),
    lidar:{eaves,ridge:b.ridge,compound:{slopes,groups,...(b.finish ? {finish:b.finish} : {}),...(panels.length ? {panels} : {}),...(caps.length ? {caps} : {})}}};
};

const none:Hole[]=[];
/** Two leaves of six panes, some behind a blind let down part of the way. */
const pane=(u:number,y0=.87,half=.55,high=1.12):Hole=>{
  const k=Math.floor(Math.abs(Math.sin(u*37.7+y0*11.3))*10); return k<4 ? roll(u,half,y0,y0+high,[.95,.95,.4,.3][k],{grid:[4,3]}) : w(u,half,y0,y0+high,{grid:[4,3]});
};
const leaf=(u:number,half=.55,y0=.05):Hole=>d(u,half,2,{y0,glazed:true,colour:'white'});
const row=(at:readonly number[],doors:readonly number[]=[]):Hole[]=>at.map((u,i)=>doors.includes(i) ? leaf(u) : pane(u));

const STONE='limeFaint', JOINT='limeSand';
/** Stone laid flat over a wall, with its level joints. */
const ashlar=(kit:MeshKit,f:Wall,u0:number,u1:number,y0:number,y1:number,detail:number,out=.06)=>{
  kit.material=STONE; f.block(u0,u1,y0,y1,0,out); if(detail) return;
  kit.material=JOINT; for(let y=y1-.4;y>y0+.1;y-=.4) f.block(u0+.01,u1-.01,y,y+.03,out,out+.008);
};
/** Foot, flat piers, the string under the last storey and the cornice, shared by the whole estate. */
const order=(kit:MeshKit,f:Wall,y0:number,plinth:number,string:number,top:number,piers:readonly number[],detail:number)=>{
  if(plinth>y0) ashlar(kit,f,0,f.l,y0,plinth,detail,.07);
  kit.material=STONE; f.block(0,f.l,plinth-.09,plinth,0,.11); f.block(0,f.l,string-.12,string+.1,0,.09); f.block(0,f.l,top-.34,top-.06,0,.2);
  for(const u of piers) ashlar(kit,f,Math.max(0,u-.42),Math.min(f.l,u+.42),plinth,top-.34,detail);
};
const bars=(kit:MeshKit,f:Wall,u0:number,u1:number,at:number,out:number,rail:string,detail:number)=>{
  kit.material=rail; f.block(u0,u1,at+.94,at+.99,out-.05,out); f.block(u0,u1,at+.08,at+.12,out-.05,out);
  if(!detail) for(let u=u0+.12;u<u1-.03;u+=.14) f.block(u-.011,u+.011,at+.1,at+.96,out-.036,out-.014);
};
/** A stone box with solid cheeks and a front of bars. */
const box=(kit:MeshKit,f:Wall,u:number,half:number,at:number,rail:string,detail:number,out=.8)=>{
  kit.material=STONE; f.block(u-half,u+half,at-.16,at+.03,0,out); if(!detail) f.block(u-half+.09,u+half-.09,at-.3,at-.16,0,out-.12);
  for(const v of [u-half,u+half-.11]) f.block(v,v+.11,at+.03,at+1.03,0,out);
  bars(kit,f,u-half+.11,u+half-.11,at,out-.02,rail,detail);
};

type Drawing = NonNullable<Front['draw']>;
const GREEN='doorGreen', south=[1.3,3.7,6.46,9.2,11.6,14,16.8,19.4,21.9], cream=[1.47,4.05,6.4,9,12.1,15.2,17.85,20.15,22.75];
const west=[1.8,4.1,6.6,9.4,12.05,14.65,17.1,19.8,22.3], head=[1.1,4.1,7.25,10.3,13.35,16.5,19.45], long=[2,5,7.5,10.1,13.7,16.3,18.8,21.7];
const yard=[2.1,4.6,7.1,9.65,12.25,14.75,17.4,19.9], east=[4,7.95,9.25,12.1,15,16.2,19.35];
const fronts=new Map<number,Front>([
  // 1106. Pink, three bays of three lights, a balcony in the middle of each on the second floor.
  [732237312,{floors:[],rows:{0:[south.map(u=>pane(u,1.95)),row(south,[1,4,7]),row(south)]},look:{wall:'limeApricot',band:STONE,wide:.2},
    draw:({kit,side,y,levels,detail})=>{ const f=side(0); order(kit,f,y-1.2,y+1.6,levels[2]-.45,34.7,[.42,7.8,15.5,f.l-.42],detail); for(const i of [1,4,7]) box(kit,f,south[i],.82,levels[1],GREEN,detail); kit.material=GREEN; for(const u of [6.6,17.8]) f.block(u,u+.85,y+.75,y+1.15,.07,.09); }}],
  // 1047. Cream, the same with French windows on the ground floor and balconies on both others.
  [993523151,{floors:[],rows:{0:[cream.map((u,i)=>i%3===1 ? d(u,.52,3.78,{y0:1.8,glazed:true,colour:'white'}) : pane(u,2.65)),row(cream,[1,4,7]),row(cream,[1,4,7])],
      3:[[pane(3,2.65),pane(9.5,2.65)],row([3,9.5],[0,1]),row([3,9.5],[0,1])]},look:{wall:'limeButter',band:STONE,wide:.2},
    draw:({kit,side,y,levels,detail})=>{ const f=side(0), g=side(3); order(kit,f,y-1.4,y+1.6,levels[2]-.45,37,[.42,7.65,16.6,f.l-.42],detail); order(kit,g,y-.2,y+1.6,levels[2]-.45,37,[.42,g.l-.42],detail);
      for(const i of [1,4,7]) { for(const at of levels.slice(1)) box(kit,f,cream[i],.82,at,GREEN,detail); bars(kit,f,cream[i]-.72,cream[i]+.72,y+1.72,.24,GREEN,detail); } for(const u of [3,9.5]) for(const at of levels.slice(1)) box(kit,g,u,.82,at,GREEN,detail);
      kit.material=GREEN; for(const u of [6.6,17.6]) f.block(u,u+.8,y+.7,y+1.2,.07,.09); }}],
  // 1542, corner of Rua Feitoria dos Linhos. Terracotta, twin French windows on long balconies, a garage at the right end.
  [1785445391,{floors:[],rows:{0:[[pane(1.9,2.35),pane(4.7,2.35)],row([1.9,4.7],[0,1]),row([1.9,4.7],[0,1])],
      1:[[...east.slice(0,3).map(u=>pane(u,2.35,.48)),pane(11.4,2.35,.5),pane(12.9,2.35,.5),pane(15,2.35,.46),pane(16.2,2.35,.46),boards(19.35,1.05,2.55,'white')],...[0,1].map(()=>east.map((u,i)=>i===3 ? pane(u) : leaf(u,.46)))]},look:{wall:'limeTerra',band:STONE,wide:.11},
    draw:({kit,side,y,levels,detail})=>{ const f=side(1), g=side(0); for(const s of [f,g]) order(kit,s,y-1,y+1.95,levels[2]-.4,33.6,[.42,s.l-.42],detail);
      // The door of the garage breaks through the foot.
      kit.material='white'; f.block(18.3,20.4,y-.1,y+2.5,.07,.1); if(!detail) { kit.material='limeGrey'; for(let v=y+.4;v<y+2.4;v+=.42) f.block(18.32,20.38,v,v+.025,.1,.106); } kit.material='dark'; f.panel(7.2,8.8,y+.3,y+.8,.09);
      for(const at of levels.slice(1)) { for(const [u,half] of [[4,.9],[8.6,1.5],[15.6,1.5],[19.35,.95]]) box(kit,f,u,half,at,'iron',detail); for(const u of [1.9,4.7]) box(kit,g,u,.9,at,'iron',detail,.95); } }}],
  // 1249. Pale blue. Three floors on the street over a blind foot, an arcade under them on the yard.
  [1323970269,{floors:[],rows:{0:[none,long.map(u=>pane(u)),row(long,[1,6]),row(long,[1,6])],1:[[{u:10.6,half:.72,y0:0,y1:1.5,rise:.72,pane:'plain',recess:.5}],...[0,1,2].map(()=>row([1.7,6.2,10.6]))],
      2:[[boards(4.1,1.3,2.5,'limeGrey'),{u:7.1,half:.68,y0:0,y1:2.45,pane:'plain',recess:.5},// The terrain of the model rises here by almost a metre over the level yard of the laser: the arches start on it and keep their heads.
        ...[9.65,12.25,14.8].map((u):Hole=>({u,half:.74,y0:.28,y1:1.5,rise:.74,pane:'plain',recess:.5})),{u:17.4,half:.77,y0:.28,y1:2.45,pane:'plain',recess:.5},{u:20.9,half:1.75,y0:1,y1:2.45,pane:'plain',recess:.5}],
        row(yard,[2,3,4,5,6]),row(yard,[1,4,7]),row(yard,[1,4,7])]},look:{wall:'limeIce',low:STONE,band:STONE,wide:.2},
    draw:({kit,side,y,levels,detail})=>{ const f=side(0), g=side(1), e=side(2), string=levels[3]-.45;
      order(kit,f,y+.2,levels[1]+.3,string,41.3,[.42,8.8,15,f.l-.42],detail); order(kit,g,y-.1,y-.1,string,41.3,[.42,g.l-.42],detail); order(kit,e,y-.1,y-.1,string,41.3,[.42,8.4,16.1,e.l-.42],detail);
      kit.material=STONE; g.block(0,g.l,levels[1]+.05,levels[1]+.2,0,.11); e.block(0,e.l,levels[1]-.3,levels[1]-.05,0,.12);
      // The way in from the street stands between the lower floor and the first.
      kit.material=STONE; f.block(11.15,12.65,30.2,33,0,.12); f.block(11.75,12.05,33,33.2,0,.12); kit.material='white'; f.block(11.35,12.45,30.25,32.8,.12,.15); kit.material='dark'; for(const u of [11.45,11.95]) for(const v of [30.95,31.6,32.2]) f.panel(u,u+.4,v,v+.5,.155);
      for(const at of levels.slice(2)) kit.material=STONE, f.block(11.55,12.25,at+.95,at+1.75,0,.05), kit.material='dark', f.panel(11.68,12.12,at+1.05,at+1.65,.055);
      for(const i of [1,6]) for(const at of levels.slice(2)) box(kit,f,long[i],.82,at,GREEN,detail);
      for(const i of [1,4,7]) for(const at of levels.slice(2)) box(kit,e,yard[i],.82,at,GREEN,detail); for(const i of [2,6]) box(kit,e,yard[i],.82,levels[1],GREEN,detail); for(const i of [3,4,5]) bars(kit,e,yard[i]-.72,yard[i]+.72,levels[1],.24,GREEN,detail);
      // A ramp goes down to the arch behind a low wall with a rail.
      kit.material=STONE; g.slab(6,g.l+.6,27.6,29.15,1.62,1.82); kit.material=GREEN; for(const v of [30.05,29.3]) g.slab(6,g.l+.6,v,v+.05,1.7,1.75); if(!detail) for(let u=6;u<g.l+.6;u+=.16) g.slab(u,u+.022,29.1,30.08,1.715,1.735); }}],
  // 1157. Pale blue, a storey higher: the balconies change places from floor to floor.
  [1472708865,{floors:[],rows:{0:[west.map(u=>pane(u,1.45)),row(west,[1,3,5,7]),row(west,[0,2,4,6,8]),row(west,[1,3,5,7])],5:[[pane(4.8,1.45)],...[0,1,2].map(()=>[pane(4.8)])]},look:{wall:'limeIce',band:STONE,wide:.2},
    draw:({kit,side,y,levels,detail})=>{ const f=side(0), g=side(5); order(kit,f,y-1,y+1.1,levels[3]-.45,44.3,[.42,7.95,15.9,f.l-.42],detail); order(kit,g,y-1,y+1.1,levels[3]-.45,44.3,[.42,g.l-.42],detail);
      for(const [i,list] of [[1,[1,3,5,7]],[2,[0,2,4,6,8]],[3,[1,3,5,7]]] as const) for(const k of list) box(kit,f,west[k],.8,levels[i],GREEN,detail); }}],
  // 1023, nº 9. The palest blue; the right end of the street wall is blind.
  [2051395052,{floors:[],rows:{0:[head.map(u=>pane(u,1.05)),row(head,[0,2,4,6]),row(head,[1,3,5]),row(head)],1:[[pane(4.6,1.05)],...[0,1,2].map(()=>[pane(4.6)])]},look:{wall:'limeIce',band:STONE,wide:.2},
    draw:({kit,side,y,levels,detail})=>{ const f=side(0), g=side(1); order(kit,f,y-1,y+.8,levels[3]-.45,43,[.42,5.7,14.9,f.l-.42],detail); order(kit,g,y-1,y+.8,levels[3]-.45,43,[.42,g.l-.42],detail);
      for(const k of [0,2,4,6]) box(kit,f,head[k],.8,levels[1],GREEN,detail); for(const k of [1,3,5]) box(kit,f,head[k],.8,levels[2],GREEN,detail); }}],
  // 1223. A blind white wall with a row of barred slots under the deck.
  [1553110399,{floors:[],rows:Object.fromEntries(Array.from({length:10},(_,k)=>[k,[none]])),look:{wall:'limeOld',band:'limeOld',wide:.05},
    draw:({kit,side,detail})=>{ const f=side(0), g=side(9); for(let k=0;k<11;k++) { const u=1.5+3.01*k; kit.material='dark'; f.panel(u-.24,u+.24,40.25,41.3,.02); if(!detail) { kit.material='iron'; for(const v of [-.12,0,.12]) f.block(u+v-.015,u+v+.015,40.25,41.3,.02,.05); } }
      for(const s of [f,g]) { kit.material='limeOld'; s.slab(0,s.l,41.75,42.8,-.22,0); kit.material='limeSmoke'; s.slab(0,s.l,42.8,42.9,-.27,.05); } }}],
  // 1695. The next deck: a covered gallery behind a bent parapet, blocks below.
  [1462402649,{floors:[],rows:Object.fromEntries(Array.from({length:18},(_,k)=>[k,[none]])),look:{wall:'limeOld',band:'limeOld',wide:.05},
    draw:({kit,side,detail})=>{ for(const [k,from] of [[14,6.5],[15,0],[16,0],[17,0]] as const) { const s=side(k); kit.material='dark'; s.panel(from,s.l,38.35,40.05,.02); kit.material='limeGrey'; s.block(from,s.l,38.1,38.35,0,.18); kit.material='limeOld'; s.slab(0,s.l,40.05,41.3,-.2,.35); kit.material='limeSmoke'; s.slab(0,s.l,41.3,41.4,-.25,.4); }
      const f=side(0); kit.material='limeOld'; f.slab(0,f.l,40.55,41.3,-.2,0); if(!detail) { kit.material='limeGrey'; for(let v=35;v<38;v+=.42) for(const k of [14,15,16,17,0]) { const s=side(k); s.block(0,s.l,v,v+.03,0,.012); } } }}],
  // 5586. Stalls open on the range, posts between them.
  [1353006787,{floors:[],rows:{0:[none],1:[none],2:[Array.from({length:6},(_,i):Hole=>({u:1.6+3.1*i,half:1.38,y0:.04,y1:2.45,pane:'dark',recess:.9,surveyedEntry:true}))],3:[none]},look:{wall:'timberPale',band:'timberPale',wide:.04}}],
]);

export const raposo525Seeds=[...bodies.keys()];
export const raposo525=(h:House,look:Look):Look=>{
  const front=fronts.get(h.seed), b=bodies.get(h.seed);
  if (!front || !b || h.front || !h.outline || h.floors!==b.floors.length || !near(h,b)) return look;
  // The ground under a front is laid anew with every bake. What was measured keeps its height, the lowest storey takes up the difference.
  const by=b.floor!=null ? 0 : h.floor-b.was, floors=b.floors.map((v,i)=>i ? v : v-by);
  const rows=Object.fromEntries(Object.entries(front.rows).map(([k,list])=>[k,list.map((r,i)=>i || !r ? r : r.map(o=>o.y0<.3 ? o : {...o,y0:Math.max(.2,o.y0-by),y1:o.y1-by}))])) as Front['rows'];
  const {draw}=front, drawn:Drawing|undefined=draw && (x=>draw({...x,y:x.y-by}));
  return dress(h,look,{...front,floors,rows,draw:drawn});
};
