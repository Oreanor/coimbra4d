import { Vector3 } from 'three';
import type { House, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress, type Front } from './castro479.ts';
import { boards, w } from './flores483.ts';
import { door, head, pane, sheet, type Wall } from './vieira523.ts';
import { oval, poly, rails } from './bandeira540.ts';
import { railed } from './figueiraFoz538.ts';
import { drum } from './azevedo601.ts';
import { arc, facing, fill, fine, hull, lobes, off, paces, ribbon, skin, type Bend } from './almeida562Shapes.ts';
import { along, apron, cornice, crest, gate, low, piers, post, recut, round, type Kit } from './almeida562.ts';

// Rua Doutor António José de Almeida, the middle of the west end, 2026 (ticket 562): 1101, 1181, 3367 south, 2629, 809 north.
// Fronts off the Street View of September 2026, roofs off the laser of 2024. Heights over the sea, metres along a wall from its left end.

type Roof={eaves:number;ridge:number;slopes:RoofPlane[];groups?:number[][]};
const roofs:Record<number,Roof>={
  // 1101: a long roof hipped at the west, a gable over the lane at the east.
  636320459:{eaves:99.1,ridge:102.6,slopes:[[-.239,.52,99.12],[.242,-.504,105.97],[.54,.245,114.95]]},
  // 1181: a ring of roof round a light well: four slopes up to a ridge behind the parapet, four down inside it. The well itself is not cut.
  2027896290:{eaves:103.9,ridge:106,slopes:[[-.157,.324,103.9],[.262,-.54,114.52],[-.27,-.131,104.5],[.405,.196,111.81],[.157,-.324,107.88],[-.218,.45,98.6],[.36,.175,106.9],[-.495,-.24,97.97]],groups:[[0,1,2,3,4],[0,1,2,3,5],[0,1,2,3,6],[0,1,2,3,7]]},
  // 3367: two slopes, hipped behind the parapet of the street.
  1432939827:{eaves:104.3,ridge:106.3,slopes:[[-.468,-.247,104.09],[.485,.254,108.72],[-.243,.47,102.82]]},
  // 2629: the main roof and the hip of the front wing under one ridge height.
  520823375:{eaves:102.2,ridge:104.5,slopes:[[-.213,.477,109.33],[-.463,-.212,105.43],[.23,-.488,99.37],[.51,.233,106.36],[.23,-.488,102.2],[.46,.21,102.2]],groups:[[0,1,4,5],[0,1,2,3]]},
  // 809: the hip over the flats; behind it, past a sheer edge, the flat roof of the yard wing.
  437134049:{eaves:105.1,ridge:107.8,slopes:[[.3,-.52,105.2],[-.507,-.302,109.57],[.492,.304,106.38],[-.322,.539,112.61],[-20,32.2,604.5],[0,0,99.1]],groups:[[0,1,2,3,4],[5]]},
};
/** 1181: the round corners of the front, their radius, and how far the walls run past the flat of it. */
const ROUND=2.6, FROM=-1.06, TO=15.7;
/** 809: the map follows the edge of the balconies round the corner. The wall behind them, off the Street View of September 2026, is a quarter of a
 * circle of this radius that starts this far along the front of the map; the balconies and the canopy run on a circle round the same axis. */
const TURN=2.9, START=1.25, SHELF=3.95;
/** Where its three pieces of wall meet, one light in the middle of each: degrees from the front. */
const PIECES=[79,53,27] as const;
const shape=(h:House):House=>{
  const to=roofs[h.seed], r=h.outline; if(!to || !r || h.front || h.lidar?.compound || h.lidar?.parts) return h;
  const own:House={...h,lidar:{eaves:to.eaves,ridge:to.ridge,compound:{slopes:to.slopes,groups:to.groups ?? [to.slopes.map((_,i)=>i)]}}};
  if(h.seed===2027896290) {
    const f=along(r[0],r[3]), bow=(u:number,s:number,a:number)=>f.at(u+s*ROUND*Math.sin(a*Math.PI/6),ROUND*(1-Math.cos(a*Math.PI/6)));
    const made=recut(own,[f.at(FROM+ROUND,0),f.at(TO-ROUND,0),...[1,2,3].map(a=>bow(TO-ROUND,1,a)),r[5],r[6],...[3,2,1].map(a=>bow(FROM+ROUND,-1,a))],[0,3,3,4,4,5,6,7,7,0],h.open);
    // the box of the stair at the back
    return {...made,lidar:{...made.lidar!,compound:{...made.lidar!.compound!,caps:[{ring:[[-117.5,-513.2],[-120.2,-514.5],[-121.1,-512.7],[-118.4,-511.4]],plane:[0,0,106.4],finish:'white'}]}}};
  }
  // the map draws the front on the line of the fence, laser and street view 2.6 m behind it
  if(h.seed===1432939827) { const f=along(r[0],r[1]); return recut(own,[f.at(0,2.6),f.at(f.l,2.6),r[2],r[3]],[0,1,2,3],h.open); }
  if(h.seed===437134049) {
    const f=along(r[0],r[1]), bow=(a:number)=>f.at(START-TURN*Math.sin(a*Math.PI/180),TURN*(1-Math.cos(a*Math.PI/180)));
    const made=recut(own,[f.at(START,0),...r.slice(1,18),f.at(START-TURN,7.99),...PIECES.map(bow)],[...Array.from({length:21},(_,i)=>i),20],h.open), {slopes,groups}=made.lidar!.compound!;
    // the eave keeps its height round the corner: the roof there is a piece of a cone. Slopes this near in direction need no row of tiles between them
    const fall=.595, front=slopes[0][2], [x,z]=f.at(0,0), [a,b]=f.at(START-TURN,4), side=to.slopes[2][0]*(a-x)+to.slopes[2][1]*(b-z)+to.slopes[2][2];
    const cone=[18,36.5,55,73].map((deg):RoofPlane=>{ const q=deg*Math.PI/180, c=Math.cos(q), t=Math.sin(q), out:P=[f.t[1]*-1*c-f.t[0]*t,f.t[0]*c-f.t[1]*t]; return [-fall*out[0],-fall*out[1],front+(side-front)*deg/90+fall*TURN*(1-c)]; });
    return {...made,eaves:[3,13,14,15,16,17].map(k=>[k,0,99] as const),lidar:{...made.lidar!,compound:{...made.lidar!.compound!,slopes:[...slopes,...cone],groups:[[...groups![0],6,7,8,9],groups![1]]}}};
  }
  return own;
};
export const almeida562EastHouse=(h:House):House=>{ const made=shape(h), y=made===h ? undefined : head(made); return y===undefined ? made : {...made,lidar:{...made.lidar!,eaves:y}}; };

// ---- small parts ------------------------------------------------------------------------------------------------
const CREAM='limeSand';
/** A band of another paint at the height of the lights, broken at each of them. */
const between=(kit:Kit,f:Wall,a:number,b:number,y0:number,y1:number,holes:readonly (readonly [number,number])[],of:string,by=.02)=>{
  kit.material=of; let u=a; for(const [c,half] of holes) { if(c-half>u) f.block(u,c-half,y0,y1,0,by); u=c+half; } if(u<b) f.block(u,b,y0,y1,0,by); };
/** A ball of stone on a gate post. */
const ball=(kit:Kit,c:P,y:number,r:number,detail:number,of:string)=>{ kit.material=of; const n=detail>1 ? 5 : detail ? 8 : 14, m=detail ? 4 : 7; drum(kit,c,r*.4,r*.4,y-.06,y+.04,n);
  for(let i=0;i<m;i++) { const a=Math.PI*i/m, b=Math.PI*(i+1)/m; drum(kit,c,Math.max(.01,r*Math.sin(a)),Math.max(.01,r*Math.sin(b)),y+r*(1-Math.cos(a)),y+r*(1-Math.cos(b)),n,[false,false]); } };
/** Half a round balcony: its slab swelling under the door and a grille of curls. */
const shell=(kit:Kit,f:Wall,u:number,half:number,out:number,foot:number,detail:number,of:string)=>{
  const n=detail>1 ? 4 : detail ? 7 : 12, edge=(k:number)=>Array.from({length:n+1},(_,i)=>{ const a=Math.PI*i/n; return [u-half*k*Math.cos(a),out*k*Math.sin(a)-.02] as const; });
  kit.material=of; hull(kit,f,edge(1),foot-.1,foot+.34); hull(kit,f,edge(.93),foot-.28,foot-.1); hull(kit,f,edge(.78),foot-.44,foot-.28);
  kit.material='iron'; const o=edge(.97), i=edge(.92); for(const [p,q] of [[.34,.4],[.92,.97]]) for(let j=0;j<n;j++) hull(kit,f,[i[j],o[j],o[j+1],i[j+1]],foot+p,foot+q);
  if(detail<2) for(let j=0;j<=n*(detail ? 1 : 2);j++) { const a=Math.PI*j/(n*(detail ? 1 : 2)), p=f.point(u-half*.945*Math.cos(a),out*.945*Math.sin(a)); drum(kit,p,.016,.016,foot+.36,foot+.94,4,[false,false]); }
};
const SASH={grid:[2,3] as const,frame:'white'}, DARK={grid:[2,2] as const,frame:'timberDark'}, WINE={grid:[2,2] as const,frame:'wine'};

// ---- 1101: two yellow houses in one, mirrored about the middle ---------------------------------------------------
const AXES=[2.1,5.05,7.75,11.1,14.9,18.05,21,23.85];
const f1101=(h:House)=>sheet(h,[95.5,99.1],{
  0:[...AXES.map((u,i)=>i===3 || i===4 ? boards(u,.55,94.7,i===3 ? 'timberDark' : 'doorRed',{y0:i===3 ? 91.1 : 90.8,fanlight:true,entryLeaf:'lowFanlight',raisedEntry:true}) : w(u,.47,93,94.7,SASH)),
    ...AXES.map(u=>[5.05,7.75,18.05-3.15,23.85].includes(u) ? w(u,.47,95.85,98.25,{grid:[2,4],frame:'white'}) : w(u,.47,96.55,98.25,SASH))],
  1:[2.6,6.6].flatMap(u=>[w(u,.46,92.9,94.6,SASH),w(u,.46,96.5,98.1,SASH)]),7:[3.4,8].flatMap(u=>[w(u,.42,93,94.5,SASH),w(u,.42,96.5,98,SASH)])},
  {wall:'limePrimrose',band:'limeCream',wide:.17},
  ({kit,f,side,v,detail})=>{ const L=f.l, E=head(h)!, W=side(1);
    // the stone foot of the house with its grilles on the lower half of the street
    for(const g of [f,W]) { kit.material='limeCream'; const doors=g===f ? [[11.1,.75],[14.9,.75]] as const : []; between(kit,g,0,g.l,v(88.5),v(92.1),doors,'limeCream',.06); between(kit,g,0,g.l,v(92.1),v(92.22),doors,'limeCream',.09); }
    for(const u of [18.05,21,23.85]) { pane(kit,f,u,.44,v(91.1),v(91.72),.065,'limeTan'); if(detail<2) { kit.material='iron'; for(let i=0;i<5;i++) f.block(u-.42+i*.2,u-.4+i*.2,v(91.05),v(91.78),.16,.18); for(const y of [91.08,91.74]) f.block(u-.48,u+.48,v(y),v(y)+.03,.15,.18); } }
    piers(kit,f,([[.25,.85],[4-.2,4.2],[12.78,13.18],[L-4.2,L-3.8],[L-.85,L-.05]] as [number,number][]).filter(([a])=>a<1 || a>12 && a<13.5 || a>24 || a<4.1),v(92.2),v(E)-.2,.07,'white'); piers(kit,W,[[.05,.6]],v(92.2),v(E)-.2,.07,'white');
    kit.material='white'; for(const g of [f,W]) { g.block(0,g.l,v(95.42),v(95.6),0,.1); g.block(0,g.l,v(97.78),v(97.84),0,.03); }
    // painted tiles between the lights under the eave
    for(const [a,b] of [...AXES.slice(1).map((u,i)=>[AXES[i]+.75,u-.75]),[1,1.4],[24.6,24.95]] as const) { const cut=[[3.8,4.2],[12.78,13.18]].find(([p])=>p>a && p<b); for(const [p,q] of cut ? [[a,cut[0]-.1],[cut[1]+.1,b]] : [[a,b]]) if(q-p>.2) { kit.material='white'; f.block(p-.05,q+.05,v(97.95),v(98.31),0,.03); kit.material='doorGreen'; f.block(p,q,v(98),v(98.26),.03,.035); if(!detail) { kit.material='limeMadder'; for(let u=p+.1;u<q-.06;u+=.2) f.block(u,u+.08,v(98.08),v(98.18),.035,.04); } } }
    for(const u of AXES) { kit.material='limeCream'; f.block(u-.72,u+.72,v(98.4),v(98.52),0,.12); if(u!==11.1 && u!==14.9) { f.block(u-.68,u+.68,v(92.84),v(92.96),0,.12); f.block(u-.68,u+.68,v(94.88),v(95),0,.1); } }
    for(const u of [2.1,11.1,18.05,21]) { kit.material='limeCream'; f.block(u-.66,u+.66,v(96.38),v(96.5),0,.12); }
    for(const [a,b] of [[4.2,8.6],[13.75,16.05],[22.7,25]] as const) { railed(kit,f,a,b,v(95.85),.8,detail,{slab:'limeCream',tall:.98}); kit.material='limeCream'; const n=b-a>3 ? 3 : 2; for(let i=0;i<n;i++) { const u=a+.35+(b-a-.7)*i/(n-1); poly(kit,f,[[u-.1,v(95.25)],[u+.1,v(95.25)],[u+.13,v(95.6)],[u-.13,v(95.6)]],0,.55); } }
    cornice(kit,f,0,L,v(E),.4,'white',.42); cornice(kit,W,0,W.l,v(E),.4,'white',.42);
    // the narrow gate of the lane on the east
    post(kit,f,-.45,-.05,v(90.5),v(93.3),.1,'limeSmoke'); post(kit,f,-2,-1.6,v(90.5),v(93.3),.1,'limeSmoke'); kit.material='iron'; f.slab(-1.6,-.45,v(91.1),v(92.2),-.1,-.05); rails(f,-1.6,-.45,v(92.2),v(93),-.08,detail,.12);
  });

// ---- 1181: an Art Deco block of flats, both corners round, a tower over the door -----------------------------------
const DECO=[[94.2,96.15],[97.95,99.75],[101.45,103.25]] as const, MID=5.78;
const f1181=(h:House)=>sheet(h,[96.9,100.5,104],{
  0:DECO.flatMap(([p,q])=>[1.7,9.86].map(u=>w(u,.58,p,q,WINE))),1:DECO.map(([p,q])=>w(.67,.56,p,q,WINE)),9:DECO.map(([p,q])=>w(.67,.56,p,q,WINE)),2:DECO.map(([p,q])=>w(.67,.42,p,q,WINE)),8:DECO.map(([p,q])=>w(.67,.42,p,q,WINE)),3:[],7:[],
  4:[3,7,11].flatMap(u=>DECO.map(([p,q])=>w(u,.45,p+.5,q,SASH))),6:[3,7,11].flatMap(u=>DECO.map(([p,q])=>w(u,.45,p+.5,q,SASH)))},
  {wall:'limeButter',band:'limeCream',wide:.07},
  ({kit,f,v,detail})=>{ const E=head(h)!, W='limeButter', T='limeCream';
    // everything on the front is one line from the end of one round corner to the end of the other
    const ends=[[f.l,1],[0,-1]] as const, turns=ends.map(([u,way])=>(a:number,b:number)=>arc(u,-ROUND,ROUND,a,b,detail,way)), line=[...turns[0](90,0),...turns[1](0,90)];
    kit.material=W; ribbon(kit,f,line,-.24,.01,v(E)-.15,v(104.9)); ribbon(kit,f,line,-.1,.06,v(90.3),v(93.3)); kit.material=T; ribbon(kit,f,line,-.28,.1,v(104.9),v(105.02));
    // the solid breast under each row stands forward and carries a ledge
    for(const [p,q] of DECO) { kit.material=W; ribbon(kit,f,line,-.1,.12,v(p)-.95,v(p)-.1); kit.material=T; ribbon(kit,f,line,-.1,.18,v(p)-.1,v(p)); ribbon(kit,f,line,-.1,.12,v(q)+.08,v(q)+.2); }
    for(const turn of turns) { kit.material=W; DECO.forEach(([p,q],i)=>{ skin(kit,f,turn,0,90,[],.012,i ? v(DECO[i-1][1]) : v(93.2),v(p)-.9); skin(kit,f,turn,0,90,[[.8,29.2],[33.8,56.2]],.012,v(p)-.02,v(q)+.09); }); skin(kit,f,turn,0,90,[],.012,v(103.4),v(E)-.1);
      if(detail<2) { kit.material='wine'; for(const [p] of DECO) for(const y of [.2,.34]) ribbon(kit,f,turn(0,60),.14,.17,v(p)+y,v(p)+y+.035); } }
    // the slightly raised fields beside the tower, their top a step higher
    for(const [a,b] of [[0,MID-2],[MID+2,f.l]] as const) { kit.material=W; f.slab(a,b,v(104.9),v(105.25),-.24,.03); kit.material=T; f.slab(a-.05,b+.05,v(105.25),v(105.37),-.28,.14); for(const [p] of DECO) { kit.material='wine'; for(const y of [.18,.3]) for(const u of [1.7,9.86]) if(u>a && u<b) f.slab(u-.6,u+.6,v(p)+y,v(p)+y+.03,.14,.17); } }
    // the tower
    const a=MID-2, b=MID+2, out=.5; kit.material=W; f.slab(a,b,v(91.5),v(106.2),-.5,out); kit.material=T; f.slab(a-.1,b+.1,v(106.2),v(106.34),-.6,out+.14); f.slab(a-.02,b+.02,v(105.9),v(106),-.5,out+.05);
    kit.material=T; f.block(MID-.98,MID+.98,v(98.3),v(106),out,out+.03);
    for(const [p,q] of [[98.65,100.4],[102.4,104.15]] as const) { pane(kit,f,MID,.72,v(p),v(q),out+.03,'wine'); kit.material='wine'; f.block(MID-.72,MID+.72,v(q)-.7,v(q),out+.07,out+.1); f.block(MID-.02,MID+.02,v(p),v(q)-.7,out+.07,out+.09); }
    // two reliefs kept simple: leaves over waves, and a basket of flowers
    for(const [p,q] of [[100.65,102.1],[104.45,105.75]] as const) { kit.material='white'; f.block(MID-.74,MID+.74,v(p),v(q),out+.03,out+.05); }
    if(detail<2) { kit.material='limeCream'; const d0=out+.05, d1=out+.1; for(let i=0;i<7;i++) poly(kit,f,oval(MID-.5+(i%4)*.26+(i>3 ? .13 : 0),v(101.75)-(i>3 ? .26 : 0),.1,.17,8),d0,d1); for(let i=0;i<3;i++) for(let j=0;j<4;j++) poly(kit,f,oval(MID-.54+j*.36,v(100.8)+i*.17,.16,.035,8),d0,d1-.02);
      poly(kit,f,[[MID-.3,v(104.55)],[MID+.3,v(104.55)],[MID+.44,v(104.95)],[MID-.44,v(104.95)]],d0,d1+.02); for(let i=0;i<7;i++) poly(kit,f,oval(MID-.54+i*.18,v(105.16)+.16*Math.sin(Math.PI*i/6),.13,.14,8),d0,d1+.01); }
    // the door and its hood of three shelves
    kit.material=T; f.block(MID-.9,MID+.9,v(93.6),v(96.35),out,out+.06); kit.material='timberDark'; f.block(MID-.72,MID+.72,v(93.6),v(96.2),out+.06,out+.08); kit.material='glass'; for(const s of [-1,1]) f.block(MID+s*.36-.22,MID+s*.36+.22,v(94.3),v(96),out+.08,out+.085);
    for(let i=0;i<4;i++) { kit.material='limeAsh'; f.slab(MID-1.1,MID+1.1,v(91.5),v(93.6)-i*.3,out,out+.5+i*.32); }
    [96.45,97.08,97.7].forEach((y,i)=>{ kit.material='limeSmoke'; f.slab(MID-2.75-i*.02,MID+2.75+i*.02,v(y),v(y)+.16,-.02,1.35-i*.12); });
    // the street fence: a low wall, dark red bars, posts with balls
    const D=3.8, posts=[-2.2,1.1,4.3,7.2,10.3,13.2]; for(let i=0;i+1<posts.length;i++) { const p=posts[i]+.42, q=posts[i+1], y=92.75-.12*i; if(i===2) { kit.material='wine'; rails(f,p,q,v(y)-.2,v(y)+.95,D-.1,detail,.14); continue; } low(kit,f,p,q,v(90),v(y),D,'limeCream'); if(detail<2) { kit.material='wine'; for(const s of [.24,.5,.76]) f.slab(p,q,v(y)+s,v(y)+s+.09,D-.16,D-.1); } }
    posts.forEach((u,i)=>{ const y=93.85-.12*i; post(kit,f,u,u+.42,v(90),v(y),D,'limeCream'); ball(kit,f.point(u+.21,D-.16),v(y),.24,detail,'limeCream'); });
  });

// ---- 3367: narrow, cream, a slim stair bay with two shells of balconies --------------------------------------------
const f3367=(h:House)=>sheet(h,[97,100.3,104.2],{
  0:[...[[1.7,.56],[4.25,.36]].flatMap(([u,half])=>[w(u,half,94,96.1,SASH),w(u,half,97.95,99.45,SASH),w(u,half,101.15,102.75,SASH)]),boards(6.25,.5,96.25,'timberDark',{y0:94.45,raisedEntry:true}),w(6.25,.5,97.5,99.5,SASH),w(6.25,.5,100.75,102.75,SASH)],1:[],3:[]},
  {wall:'limeButter',band:'limeCream',wide:.15},
  ({kit,f,side,v,detail})=>{ const L=f.l, E=head(h)!, B=5.35, T='limeCream';
    kit.material='limeButter'; f.slab(0,B,v(E)-.3,v(105),-.24,.01); f.slab(B,L,v(92),v(94.2),-.1,.1); kit.material=T; f.slab(-.05,B,v(105),v(105.14),-.28,.14); for(const y of [97.15,97.72,100.5,100.95,104.3]) f.block(0,B,v(y),v(y)+.1,0,.09);
    // the stair bay runs up past the roof and ends in a round niche under a small raised top
    kit.material='limeButter'; f.slab(B,L,v(103.1),v(105.9),-.3,.1); for(const [a,b] of [[B,5.6],[6.9,L]] as const) f.block(a,b,v(94.2),v(103.1),0,.1); for(const [a,b] of [[96.4,97.3],[99.7,100.55]] as const) f.block(5.6,6.9,v(a),v(b),0,.1); kit.material=T; f.slab(B-.04,L+.04,v(105.9),v(106.02),-.34,.16); f.slab(6.75,L+.02,v(106.02),v(106.45),-.34,.1);
    kit.material=T; poly(kit,f,Array.from({length:13},(_,i)=>{ const a=Math.PI*i/12; return [6.25-.55*Math.cos(a),v(104.5)+.6*Math.sin(a)] as const; }),.1,.16);
    for(const y of [97.45,100.7]) shell(kit,f,6.25,.95,.8,v(y)-.3,detail,'limeButter');
    // steps to the raised door behind the fence
    kit.material='limeAsh'; for(let i=0;i<6;i++) f.slab(5.45,7.2,v(92),v(94.45)-i*.25,0,.9+i*.28);
    const D=2.5; low(kit,f,-.1,4.6,v(91.8),v(93.75),D,T); kit.material='iron'; rails(f,-.1,4.6,v(93.84),v(94.6),D-.12,detail,.14); for(const [a,b] of [[4.6,5.15],[6.6,7.1]] as const) post(kit,f,a,b,v(91.8),v(94.75),D,T); kit.material='iron'; rails(f,5.15,6.6,v(92.9),v(94.6),D-.12,detail,.13);
    const e=side(1); kit.material='limeButter'; e.slab(0,.5,v(103),v(105.9),-.3,.02);
  });

// ---- 2629: white, pairs of lights under carved heads, an oval of blue tile between them ------------------------------
const PAIRS=[1.75,5.05], ROW29=[[92.5,94.15],[96,97.55],[99.2,100.85]] as const, LEAF={grid:[2,3] as const,frame:'limeCream'};
const f2629=(h:House)=>sheet(h,[95.1,98.5,102.2],{
  0:PAIRS.flatMap(u=>ROW29.flatMap(([p,q])=>[-.5,.5].map(s=>w(u+s,.4,p,q,LEAF)))),1:[...[3.2,6.6,10].map(u=>w(u,.45,96,97.5,LEAF)),w(6.6,.45,99.4,101,LEAF)],
  4:[2.1,5.2].flatMap(u=>[boards(u,.5,94.4,'timberDark',{y0:92.2,raisedEntry:true}),w(u,.45,96.1,97.9,LEAF),w(u,.45,99.3,100.9,LEAF)]).filter((_,i)=>i!==0),5:ROW29.map(([p,q])=>w(2.4,.42,p,q,LEAF))},
  {wall:'white',band:'limeCream',wide:.09},
  ({kit,f,side,v,detail})=>{ const E=head(h)!;
    for(const u of PAIRS) for(const [p,q] of ROW29) { kit.material='limeCream'; f.block(u-.12,u+.12,v(p),v(q)+.1,0,.07); f.block(u-1.15,u+1.15,v(p)-.2,v(p)-.06,0,.16); f.block(u-1,u+1,v(q)+.1,v(q)+.28,0,.08); if(q<100) { f.block(u-1.2,u+1.2,v(q)+.34,v(q)+.44,0,.17); if(detail<2) for(const s of [-1,0,1]) poly(kit,f,oval(u+s*1.02,v(q)+.48,s ? .16 : .24,.08,8),0,.14); } }
    kit.material='limeCream'; poly(kit,f,oval(3.4,v(97),.52,.62,detail ? 10 : 20),0,.04); kit.material='azulejoWhite'; poly(kit,f,oval(3.4,v(97),.46,.56,detail ? 10 : 20),.04,.06); if(detail<2) { kit.material='azulejo'; poly(kit,f,[[3.1,v(96.85)],[3.7,v(96.85)],[3.62,v(97.1)],[3.5,v(97.1)],[3.42,v(97.34)],[3.3,v(97.12)],[3.16,v(97.12)]],.06,.07); for(const y of [96.62,96.74]) poly(kit,f,oval(3.4,v(y),.3,.035,8),.06,.07); }
    for(const k of [0,4,5]) { const g=side(k); kit.material='limeCream'; g.block(0,g.l,v(E)-.3,v(E)-.08,0,.12); } kit.material='doorGreen'; f.slab(f.l-.18,f.l-.08,v(91),v(E)-.1,.02,.12); f.slab(-.1,f.l+.1,v(E)-.08,v(E)+.03,.04,.3);
    // the porch with three arches before the part set back, a terrace with balusters on top of it
    { const g=side(4), a=3.2, b=g.l-.05, d=2.2; kit.material='white'; g.slab(a,b,v(94.75),v(95.15),-.02,d); g.slab(a,b,v(90),v(92.2),-.02,d); const n=3, s=(b-a-.35)/n; for(let i=0;i<=n;i++) g.slab(a+i*s,a+i*s+.35,v(92.2),v(94.75),d-.35,d); g.slab(a,a+.35,v(92.2),v(94.75),0,.3);
      for(let i=0;i<n;i++) { const p=a+i*s+.35, q=a+(i+1)*s, c=(p+q)/2, r=(q-p)/2, m=detail ? 4 : 8; for(const t of [-1,1]) poly(kit,g,[[c+t*r,v(94.75)],...Array.from({length:m+1},(_,j)=>{ const x=Math.PI/2*j/m; return [c+t*r*Math.cos(x),v(94.75)-.62+.6*Math.sin(x)] as const; })].map(([u,y])=>[u,y] as const),d-.34,d-.01); }
      kit.material='limeCream'; g.slab(a-.05,b,v(95.15),v(95.27),d-.3,d+.06); g.slab(a-.05,b,v(95.95),v(96.07),d-.28,d+.02); if(detail<2) for(let u=a+.15;u<b-.1;u+=.28) drum(kit,g.point(u,d-.13),.07,.05,v(95.27),v(95.95),6,[false,false]); else g.slab(a,b,v(95.3),v(95.95),d-.2,d-.1); }
    // the street: rail on a low wall, then the white wall of the yard with its two gates
    const D=.7; low(kit,f,.1,2.9,v(90.2),v(91.55),D,'white'); low(kit,f,3.4,f.l,v(90.4),v(91.65),D,'white'); kit.material='iron'; rails(f,.1,2.9,v(91.64),v(92.35),D-.12,detail,.14); rails(f,3.4,f.l,v(91.74),v(92.4),D-.12,detail,.14); for(const u of [2.9,f.l]) post(kit,f,u,u+.5,v(90.2),v(92.7),D,'white'); post(kit,f,-.4,.1,v(90.2),v(92.5),D,'white');
    kit.material='white'; f.slab(f.l+.5,f.l+.7,v(90.4),v(92.7),-.3,D); f.slab(f.l+.7,f.l+3.6,v(91),v(93.2),-.35,-.28); kit.material='iron'; f.slab(f.l+2.14,f.l+2.16,v(91),v(93.1),-.28,-.275); kit.material='limeFaint'; f.slab(f.l+3.6,f.l+3.85,v(90.6),v(93.3),-.3,D); f.slab(f.l+3.6,f.l+11.2,v(90.6),v(93.3),D-.25,D); kit.material='limeCream'; f.slab(f.l+3.55,f.l+11.25,v(93.3),v(93.38),D-.29,D+.04);
    gate(kit,f,f.l+11.25,f.l+15.6,v(91.6),v(93.25),0,D-.05,detail,'oxblood');
  });

// ---- 809: pink, white bands at the lights, long balconies that come along the west side and turn the round corner -----------------
const PINK='limeRosa', WHITE='white';
/** The lights of the three storeys on the front; behind the balconies the upper ones are doors down to the shelf. */
const ROWS=[[94.79,96.14],[98.35,99.53],[101.68,102.97]] as const, FEET=[97.15,100.63] as const, FOOT=(i:number)=>i ? FEET[i-1]+.19 : ROWS[0][0];
const FRONT=[[3.25,.75],[5.495,.745]] as const, LIGHTS=[14,40,66.5] as const, CONSOLES=[2.6,3.3,4,4.75,5.5] as const;
const f809=(h:House)=>sheet(h,[96.8,100.2,105],{
  0:FRONT.flatMap(([u,half])=>ROWS.map(([p,q])=>w(u,half,p,q,{grid:[2,1],frame:'white'}))),
  18:ROWS.map(([,q],i)=>w(i ? 1.14 : .94,i ? .85 : .65,FOOT(i),q,{grid:[2,1],frame:'white'})),19:ROWS.map(([,q],i)=>w(.652,.45,FOOT(i),q,{grid:[1,1],frame:'white'})),20:ROWS.map(([,q],i)=>w(.652,.45,FOOT(i),q,{grid:[1,1],frame:'white'})),21:ROWS.map(([,q],i)=>w(.652,.45,FOOT(i),q,{grid:[1,1],frame:'white'})),
  16:[[94.9,96.14],[98.45,99.53],[101.75,102.97]].map(([p,q])=>w(2.7,1.1,p,q,{grid:[4,1],frame:'white'})),
  1:[],2:[],3:[2.2,5.4].flatMap(u=>ROWS.map(([p,q])=>w(u,.5,p,q,SASH))),4:[],5:[],6:[],7:[],11:[],12:[],17:[]},
  {wall:PINK,band:'limeCream',wide:.03},
  ({kit,f,side,v,detail})=>{ const E=head(h)!, g=side(18), turn=(a:number,b:number)=>arc(0,-TURN,TURN,a,b,detail), END=-7.96;
    const gaps=LIGHTS.map(a=>[a-9.4,a+9.4] as const), pink=.05;
    // the pink wall stands a little before the white bands: on the front, round the corner and along the side
    const S=v(E)-.59, rows:[number,number][]=[[v(91.5),v(ROWS[0][0])-.16],[v(ROWS[0][1])+.03,v(FEET[0])],[v(ROWS[1][1])+.03,v(FEET[1])],[v(ROWS[2][1])+.03,S]];
    kit.material=PINK; rows.forEach(([a,b],i)=>{ const over=i===1 || i===2; f.block(0,f.l,a,over ? v(ROWS[i][0])-.16 : b,0,pink); skin(kit,f,turn,0,90,[],pink,a,b+(over ? .05 : 0)); g.block(0,g.l,a,b+(over ? .05 : 0),0,pink); });
    ROWS.forEach(([p,q],i)=>{ const y=i ? v(FEET[i-1])+.1 : v(p)-.03; between(kit,f,0,f.l,v(p)-.03,v(q)+.03,FRONT.map(([u,half])=>[u,half+.03] as const),WHITE); skin(kit,f,turn,0,90,gaps,.02,y,v(q)+.03); between(kit,g,0,g.l,y,v(q)+.03,[[i ? 1.14 : .94,i ? .88 : .68]],WHITE);
      hull(kit,f,[[4.03,-.02],[4.1,.07],[4.68,.07],[4.72,-.02]],v(p),v(q)); kit.material='limeTan'; f.block(2.2,6.55,v(p)-.16,v(p)-.03,0,.2); if(!i) ribbon(kit,f,turn(1,80),-.1,.2,v(p)-.16,v(p)-.03); });
    // the balconies: one shelf from the wing at the back along the side and round the corner, rounded off against the front
    const m=Math.ceil(fine(detail)*.8), nose=facing(Array.from({length:m+1},(_,i)=>{ const a=Math.PI/2*i/m; return [1.12*Math.cos(a)**.8,(SHELF-TURN)*Math.sin(a)**.8] as const; }));
    const rim:Bend=[...nose.slice(0,-1),...arc(0,-TURN,SHELF,0,90,detail),[-SHELF,END,-1,0]], back:Bend=[...nose.slice(0,-1).map(([u])=>[u,-.04,0,1] as const),...arc(0,-TURN,TURN-.04,0,90,detail),[-TURN+.04,END,-1,0]];
    const near:Bend=[...nose.slice(0,-1),...arc(0,-TURN,SHELF,0,10,detail)], far:Bend=[...arc(0,-TURN,SHELF,10,90,detail),[-SHELF,-5.2,-1,0]];
    for(const foot of FEET) { const y=v(foot); kit.material=WHITE; fill(kit,f,back,off(rim,-.01),y,y+.16); ribbon(kit,f,rim,-.13,0,y,y+.75); ribbon(kit,f,near,-.13,0,y+.75,y+.88); ribbon(kit,f,[[-SHELF,-5.2,-1,0],[-SHELF,END,-1,0]],-.13,0,y+.75,y+.88);
      for(const [u,d,a,b] of [[.22,0,0,1],...[4,29,55].map(q=>arc(0,-TURN,TURN,q,q+.01,2)[0]),...CONSOLES.map(q=>[-TURN,-q,-1,0] as const)] as Bend) lobes(kit,f,[u,d,a,b],.1,.76,.66,y+.01,detail);
      // a tube over the breast, a second one where the breast is lower
      if(detail<2) { kit.material='wine'; ribbon(kit,f,rim,-.085,-.045,y+1.03,y+1.07); ribbon(kit,f,far,-.085,-.045,y+.86,y+.89); for(const [u,d] of paces(off(rim,-.065),1.5)) drum(kit,f.point(u,d),.014,.014,y+.74,y+1.04,5,[false,false]); } }
    // over the upper balcony a thin canopy of the same plan
    kit.material=WHITE; fill(kit,f,back,rim,v(103.23),v(103.4));
    // the deep plain eave, its edge of tiles a true round
    const eave:Bend=[[f.l,0,0,1],...turn(0,90),[-TURN,END,-1,0]], more=(head(h,18) ?? E)-E, on=(y:number)=>(i:number)=>y+more*Math.min(1,Math.max(0,i-1)/(eave.length-3));
    kit.material='limeCream'; fill(kit,f,off(eave,-.04),off(eave,.2),on(S-.16),on(S)); fill(kit,f,off(eave,-.04),off(eave,.77),on(S),on(S+.1)); kit.material='tile'; fill(kit,f,off(eave,-.6),off(eave,.82),on(v(E)-.5),on(v(E)-.41),.775);
    // the wing at the back: a hood over its upper light
    { const b=side(16); kit.material=PINK; b.slab(1.5,3.9,v(103.12),v(103.22),-.02,.25); }
    // the stair turret beside the front: tall lights and a canopy
    { const b=side(2); for(const [u,half,p,q] of [[1.03,.27,99.48,102.4],[.93,.22,97.92,99.02],[.94,.2,96.16,96.98],[.92,.17,94.57,95.45]] as const) pane(kit,b,u,half,v(p),v(q),.01,'limeSmoke'); kit.material='limeCream'; b.slab(.58,1.92,v(97.36),v(97.56),-.02,.7); }
    // the street: a wine gate by a stepped pink wall on the east, a stone wall on the west
    post(kit,f,7.75,8.05,v(92.3),v(94.95),.1,'limeCream'); gate(kit,f,8.05,8.8,v(92.6),v(94.7),0,.02,detail,'oxblood',1); kit.material=PINK; poly(kit,f,[[8.8,v(92)],[10.85,v(92)],[10.85,v(93.84)],[9.69,v(94.82)],[8.95,v(95.47)],[8.8,v(95.47)]],-.2,0); kit.material='limeCream'; poly(kit,f,[[8.95,v(95.47)],[10.85,v(93.84)],[10.85,v(93.94)],[8.95,v(95.57)]],-.24,.04);
    kit.material='stoneOld'; f.slab(-4.75,-2.15,v(91.4),v(93.3),.5,.8);
    // the plaster of the back over the roof of the yard wing
    { const b=side(15); kit.material=PINK; b.slab(b.l-.02,b.l+2.72,v(98.9),v(104.28),-.3,.24); }
  });

const sheets:Record<number,(h:House)=>Front>={636320459:f1101,2027896290:f1181,1432939827:f3367,520823375:f2629,437134049:f809};
export const almeida562EastSeeds=Object.keys(sheets).map(Number);
export const almeida562East=(h:House,look:Look):Look=>{
  const own=sheets[h.seed]; if(!own || h.front || !h.lidar?.compound) return look;
  const made={...dress(h,look,own(h)),seam:undefined,parapet:undefined};
  if(h.seed===437134049) return {...made,roof:{...made.roof,over:.5}}; // at the back, the eave of the street is drawn above
  return h.seed===2027896290 || h.seed===1432939827 ? {...made,roof:{...made.roof,over:.02}} : made; // their eaves lie behind a parapet
};
