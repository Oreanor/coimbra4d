import { Vector3 } from 'three';
import type { House, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress, type Front } from './castro479.ts';
import { boards, w } from './flores483.ts';
import { door, head, pane, sheet, shop, type Wall } from './vieira523.ts';
import { poly, rails } from './bandeira540.ts';
import { railed } from './figueiraFoz538.ts';
import { hull } from './almeida562Shapes.ts';
import { along, cornice, gate, low, post, recut, type Kit } from './almeida562.ts';

// Rua Doutor António José de Almeida, the east of the west end, 2026 (ticket 562): 824, 798, 1214 north, 1360, 3297, 1809, 1159 south.
// Fronts off the Street View of September 2026, 1360 of May 2023 (it stood in scaffolding later). Roofs and the lines the walls stand on off the
// laser of 2024. Heights over the sea, metres along a wall from its left end.

type Roof={eaves:number;ridge:number;slopes:RoofPlane[];groups?:number[][];finish?:'white'};
const roofs:Record<number,Roof>={
  997894041:{eaves:107.6,ridge:110.9,slopes:[[.217,-.342,107.38],[-.225,.35,114.31]]},
  // 798: an L, its wing to the yard has two slopes of its own.
  2134132884:{eaves:108.9,ridge:111.7,slopes:[[.205,-.321,108.52],[-.211,.329,114.55],[-.379,-.043,117.66],[.332,.108,106.59]],groups:[[0,1,2],[0,2,3]]},
  2066800671:{eaves:108.7,ridge:112,slopes:[[-.22,.329,108.66],[.249,-.365,115.7]]},
  // 3297: two slopes and a hip, a gable across them that looks over the street; past a sheer edge the terrace over the garage.
  1696308120:{eaves:101.6,ridge:105,slopes:[[-.345,.524,101.6],[.333,-.582,109],[.391,.204,107.13],[.34,.21,106.75],[-.34,-.21,103.05],[-16,24,62],[24,15.4,369],[0,0,98]],groups:[[0,1,2,6],[3,4,5,6],[7]]},
  180111856:{eaves:102.8,ridge:106.1,slopes:[[-.257,.464,102.65],[.259,-.475,109.24]]},
  209828821:{eaves:107.9,ridge:108.6,slopes:[[-.047,.082,107.24],[.063,-.117,109.72]],finish:'white'},
  // 1214: an L, the slopes of both wings meet over the round corner.
  174810265:{eaves:105,ridge:108.1,slopes:[[.149,-.629,104.9],[.637,.1,106.33],[-.172,.604,111.59],[-.657,-.1,110.24],[-.1,.67,117.4]],groups:[[0,1,2],[0,1,3,4]]},
};
/** How far behind the line of the map the street wall stands. */
const BACK:Record<number,number>={997894041:1.6,2134132884:1.6,2066800671:.45};
const shape=(h:House):House=>{
  const to=roofs[h.seed], r=h.outline; if(!to || !r || h.front || h.lidar?.compound || h.lidar?.parts) return h;
  const own:House={...h,lidar:{eaves:to.eaves,ridge:to.ridge,compound:{slopes:to.slopes,groups:to.groups ?? [to.slopes.map((_,i)=>i)],...(to.finish && {finish:to.finish})}}}, f=along(r[0],r[1]), by=BACK[h.seed];
  if(by) return recut(own,[f.at(0,by),f.at(h.seed===2134132884 ? 20.7 : f.l,by),...r.slice(2)],r.map((_,i)=>i),h.open);
  // 1159: the storeys stand back over the shops and turn with the street, the map shows the ground floor
  if(h.seed===209828821) return recut(own,[f.at(9.9,2),f.at(19.85,2),r[2],r[3],r[4],r[5]],[0,1,2,3,4,5],undefined);
  // 1214: a flat box over the stair stands out of the eastern slope
  if(h.seed===174810265) return {...own,lidar:{...own.lidar!,compound:{...own.lidar!.compound!,caps:[{ring:[[-35.6,-516.9],[-32,-516.9],[-32,-514],[-35.6,-514]],plane:[0,0,108.6],finish:'white'}]}}};
  return own;
};
export const almeida562FarHouse=(h:House):House=>{ const made=shape(h), y=made===h ? undefined : head(made); return y===undefined ? made : {...made,lidar:{...made.lidar!,eaves:y}}; };

// ---- small parts ------------------------------------------------------------------------------------------------
/** A balcony like a box: a slab, a solid breast, its ends solid or of iron. */
const box=(kit:Kit,f:Wall,a:number,b:number,foot:number,top:number,out:number,detail:number,of='white',iron=false)=>{
  kit.material=of; f.slab(a,b,foot,foot+.14,-.02,out); f.slab(a,b,foot+.14,top,out-.1,out);
  for(const u of [a,b-.08]) if(!iron) f.slab(u,u+.08,foot+.14,top,0,out-.1); else if(detail<2) { kit.material='iron'; f.slab(u+.02,u+.05,top-.05,top,0,out-.1); for(let d=.1;d<out-.12;d+=detail ? .3 : .14) f.slab(u+.025,u+.045,foot+.14,top-.05,d-.01,d+.01); kit.material=of; }
};
/** French windows with a shallow grille of iron before them. */
const grille=(kit:Kit,f:Wall,u:number,half:number,foot:number,detail:number)=>{ kit.material='iron'; if(detail<2) rails(f,u-half,u+half,foot,foot+.95,.14,detail,.12); };
const ALU={grid:[2,1] as const,frame:'white'}, WOOD={grid:[2,1] as const,frame:'timberHoney'}, SASH={grid:[2,2] as const,frame:'white'}, TILE='tile';

// ---- 824 and 798: two blocks of one design, lilac piers, pale strips at the lights, white boxes -----------------------
type Block={floors:number[];tall:number;boxes:[number,number][];doors:[number,number][];french:[number,number][]};
const BLOCKS:Record<number,Block>={
  997894041:{floors:[96.4,99.1,101.85,104.6],tall:2.2,boxes:[[4.7,6.8],[9.2,11.1],[12,13.8],[16.4,18.4]],doors:[[6,.65],[10.2,.7],[13.2,.7],[17.4,.65]],french:[[3.5,.5],[19.8,.5]]},
  2134132884:{floors:[97.85,100.5,103.2,105.9],tall:2.1,boxes:[[2.8,4.5],[6.1,8.05],[8.6,10.6],[12.7,14.4],[17.7,19.5]],doors:[[3.6,.55],[7.1,.65],[9.5,.65],[13.5,.6],[18.6,.6]],french:[[1.25,.5],[16.4,.5]]},
};
const block=(h:House,ground:Hole[],draw:NonNullable<Parameters<typeof sheet>[4]>,ends:Record<number,Hole[]>)=>{ const b=BLOCKS[h.seed], all=[...b.doors,...b.french].sort((p,q)=>p[0]-q[0]);
  return sheet(h,[...b.floors.map(y=>y-.12),108],{0:[...ground,...all.flatMap(([u,half])=>b.floors.map(y=>w(u,half,y+.06,y+b.tall,ALU)))],...ends},{wall:'limeHeather',band:'limeMint',wide:.02},
    x=>{ const {kit,f,v,detail}=x, E=head(h)!, L=f.l;
      for(const y of b.floors) { kit.material='limeMint'; f.block(0,L,v(y)-.52,v(y)-.02,0,.04); }
      kit.material='limeMint'; for(const [u,half] of all) b.floors.forEach((y,i)=>f.block(u-half-.06,u+half+.06,v(y+b.tall)+.02,i<3 ? v(b.floors[i+1])-.5 : v(E)-.06,0,.03));
      for(const y of b.floors) { for(const [p,q] of b.boxes) box(kit,f,p,q,v(y)-.14,v(y)+.95,1.05,detail); for(const [u,half] of b.french) grille(kit,f,u,half+.05,v(y)+.02,detail); }
      kit.material='white'; f.slab(-.02,L+.02,v(E)-.16,v(E)+.02,-.02,1); // the soffit of the deep eave
      draw(x); }); };
const f824=(h:House)=>block(h,[...[5.9,10.2,13.2,17.4].map(u=>w(u,.8,94.5,95.75,{grid:[3,1],frame:'white'})),door(8,.5,95.9)],({kit,f,v,detail})=>{
  const b=[7.5,8.5]; kit.material='limeCream'; for(const [p,q] of [[0,b[0]],[b[1],f.l]] as const) { f.block(p,q,v(91),v(94.4),0,.05); f.block(p,q,v(95.95),v(96.26),0,.05); } for(const [p,q] of [[0,5.05],[6.75,7.45],[8.55,9.35],[11.05,12.35],[14.05,16.55],[18.25,f.l]] as const) f.block(p,q,v(94.4),v(95.95),0,.05);
  low(kit,f,0,7.3,v(91),v(94),3,'limeCream'); low(kit,f,8.8,f.l,v(91),v(94.1),3,'limeCream'); kit.material='iron'; if(detail<2) { rails(f,0,7.3,v(94.08),v(94.8),2.88,detail,.14); rails(f,8.8,f.l,v(94.18),v(94.8),2.88,detail,.14); }
},{2:[],3:[3.5,9].flatMap(u=>[96.4,99.1,101.85,104.6].map(y=>w(u,.6,y+.8,y+2.1,ALU)))});
const f798=(h:House)=>block(h,[shop(1.55,.95,97.25),shop(4.3,1.2,97.25),door(7.1,.75,97.2,{recess:.9}),shop(9.95,1.15,97.25),door(13.15,.75,97.2,{recess:.9}),shop(16.2,1.15,97.25),shop(19.1,1,97.25)],({kit,f,side,v,detail})=>{
  kit.material='limeSmoke'; f.block(0,f.l,v(97.32),v(97.5),0,.09);
  kit.material='limeAsh'; for(const [a,b] of [[0,.55],[2.55,3.05],[5.55,6.3],[7.9,8.75],[11.15,12.35],[13.95,15],[17.4,18.05],[20.15,f.l]] as const) f.block(a,b,v(92.5),v(97.32),0,.05);
  const e=side(1); for(const y of BLOCKS[2134132884].floors) box(kit,e,.9,3,v(y)-.14,v(y)+.95,.9,detail);
},{1:[...[98.5,101.15,103.85,106.55].flatMap(y=>[w(2,.6,y-.59,y+1.45,ALU),w(6.3,.6,y+.15,y+1.45,ALU)])]});

// ---- 1360: piers of blue and white tile, six boxes a storey with iron at their ends ------------------------------------
const RISE=[96.15,99.05,101.95,104.85] as const;
const f1360=(h:House)=>sheet(h,[96,98.95,101.85,104.75,108.7],{
  0:[shop(2.3,1.75,95.55),door(4.85,.5,95.55),shop(7,.8,95.55),door(9.6,.75,95.55,{recess:.8}),shop(12.3,1.3,95.55),shop(15.2,1.1,95.55),...Array.from({length:6},(_,i)=>2.3+i*2.53).flatMap(u=>RISE.map(y=>w(u,.66,y+.08,y+2.25,WOOD)))]},
  {wall:'limeSmoke',band:'limeSmoke',wide:.03},
  ({kit,f,v,detail})=>{ const E=head(h)!, L=f.l; kit.material='limeSmoke'; f.slab(0,L,v(95.68),v(96.02),-.02,.3); kit.material='limeCream'; f.slab(-.02,L+.02,v(E)-.18,v(E)+.02,-.02,1);
    for(let i=0;i<7;i++) { const c=2.3+i*2.53-1.265, a=Math.max(.35,c-.56), b=Math.min(L-.2,c+.56); for(const y of RISE) { kit.material=detail ? 'azulejoSky' : 'azulejoWhite'; f.block(a,b,v(y)+.02,v(y)+2.35,0,.03);
      if(!detail) { kit.material='azulejo'; const s=(b-a)/4; for(let j=0;j<4;j++) for(let k=0;k<8;k++) { const u=a+(j+.5)*s, q=v(y)+.02+(k+.5)*.291; f.panel(u-s*.36,u+s*.36,q-.06,q+.06,.034); f.panel(u-s*.14,u+s*.14,q-.12,q+.12,.036); } } } }
    for(const y of RISE) for(let i=0;i<6;i++) box(kit,f,1.22+i*2.53,3.38+i*2.53,v(y)-.1,v(y)+1.12,1.05,detail,'white',true); });

// ---- 3297: white, dark green shutters, small hoods of tile over every light ---------------------------------------------
const f3297=(h:House)=>sheet(h,[98.5,102],{
  0:[w(2,.36,95.75,97.25,{...SASH,grid:[2,3]}),boards(4.55,.42,97.35,'timberDark',{y0:94.45,raisedEntry:true}),w(7.1,.4,95.75,97.25,{...SASH,grid:[2,3]}),...[2.1,4.5,6.85].map(u=>w(u,.36,99.15,100.75,{...SASH,grid:[2,3]})),boards(10.65,1.1,96.95,'doorGreen',{y0:-99})]},
  {wall:'white',band:'limeCream',wide:.07},
  ({kit,f,v,detail})=>{ const E=head(h)!, B=9.4;
    for(const [p,q] of [[0,4.1],[5,B]] as const) { kit.material='limeTan'; f.block(p,q,v(91.5),v(95.35),0,.05); } for(const u of [2,7.1]) { kit.material='dark'; f.block(u-.45,u+.45,v(94.5),v(94.82),.05,.07); if(detail<2) { kit.material='iron'; for(let i=0;i<8;i++) f.block(u-.45+i*.125,u-.43+i*.125,v(94.5),v(94.86),.07,.09); } }
    kit.material='doorGreen'; for(const [u,y0,y1] of [[2,95.75,97.25],[7.1,95.75,97.25],[2.1,99.15,100.75],[4.5,99.15,100.75],[6.85,99.15,100.75]] as const) for(const s of [-1,1]) { const c=u+s*.72; f.block(c-.25,c+.25,v(y0)-.03,v(y1)+.03,.01,.06); if(!detail) for(let y=y0+.1;y<y1-.05;y+=.14) f.block(c-.2,c+.2,v(y),v(y)+.03,.06,.075); }
    // the hoods: two rows of tiles on a moulded shelf, the one over the door deep and hipped
    for(const [u,half,y] of [[2.1,.95,101.1],[4.5,.95,101.1],[6.85,.95,101.1],[7.1,.95,97.6],[1.75,.85,97.6]] as const) { kit.material='limeCream'; f.slab(u-half+.1,u+half-.1,v(y)-.1,v(y),0,.2); kit.material=TILE; f.slab(u-half,u+half,v(y),v(y)+.07,0,.34); f.slab(u-half*.8,u+half*.8,v(y)+.07,v(y)+.16,0,.2); }
    for(let i=0;i<5;i++) { kit.material=TILE; const k=i/5; f.slab(3.05+k*1.2,6.05-k*1.2,v(97.6)+i*.13,v(97.6)+(i+1)*.13,0,1.05*(1-k)); } kit.material='limeCream'; f.slab(3.25,5.85,v(97.5),v(97.6),0,.9); for(const u of [3.5,5.5]) poly(kit,f,[[u-.08,v(97)],[u+.08,v(97)],[u+.08,v(97.5)],[u-.08,v(97.5)]],0,.5); for(const u of [3.35,5.75]) { f.slab(u-.1,u+.1,v(96.5),v(96.6),0,.22); }
    railed(kit,f,6.15,7.55,v(99.05),.42,detail,{slab:'limeCream',tall:.5}); cornice(kit,f,0,B,v(E),.3,'white',.35); kit.material='doorGreen'; f.slab(B-.18,B-.08,v(95.2),v(E)-.05,.02,.12);
    // the wall of the cross gable over the eave, and the plaster of the side over the terrace
    kit.material='white'; { const a=2.7, b=7.4, c=5.05; poly(kit,f,[[a,v(102.4)],[b,v(102.4)],[b,v(103.95)],[c,v(104.9)],[a,v(103.95)]],-1.75,-1.35); } const at=(d:number,y:number)=>{ const [x,z]=f.point(B+.2,d); return new Vector3(x,v(y),z); }, out=at(0,0).sub((([x,z])=>new Vector3(x,v(0),z))(f.point(B,0)));
    for(const [a,b,y0,y1] of [[.02,-2.2,101.55,102.9],[-2.2,-9.5,102.9,102.6],[-9.5,-11.4,102.6,101.65]] as const) kit.quad(at(a,97.7),at(b,97.7),at(b,y1),at(a,y0),out); f.slab(B-.05,B+.2,v(97.7),v(101.5),-.12,.2);
    // the terrace on the garage behind a lattice of iron
    const g=f.l; kit.material='limeCream'; f.slab(B,g,v(97.1),v(97.25),0,.12); f.slab(B,g,v(97.25),v(98.3),-.2,.04); kit.material='frameNavy'; if(detail<2) for(const [p,q] of [[98.35,98.95],[99.05,99.4]] as const) { f.slab(B+.05,g,v(p),v(p)+.04,-.12,-.08); f.slab(B+.05,g,v(q),v(q)+.04,-.12,-.08); if(!detail) for(let u=B+.05;u<g-.3;u+=.16) for(const s of [0,1]) poly(kit,f,s ? [[u,v(p)],[u+.025,v(p)],[u+.3,v(q)],[u+.275,v(q)]] : [[u+.275,v(p)],[u+.3,v(p)],[u+.025,v(q)],[u,v(q)]],-.11,-.09); }
    // the gate of the passage on the east
    gate(kit,f,-1.9,-.25,v(94.2),v(96.5),0,-.05,detail,'timberDark',1); for(const [a,b] of [[-2.35,-1.9],[-.25,.02]] as const) post(kit,f,a,b,v(93),v(96.7),0,'white');
  });

// ---- 1809: dark pink, white frames, a door with a lattice of iron over it and a balcony on brackets ------------------------
const BAYS=[2.3,4.6,6.95,12.1,14.4,16.6];
const f1809=(h:House)=>sheet(h,[99.05,103],{
  0:[...BAYS.flatMap(u=>[w(u,.42,96.7,98.4,SASH),w(u,.42,100.05,101.65,SASH)]),boards(9.55,.52,98.4,'limeRaspberry',{y0:94.95,raisedEntry:true,fanlight:true,entryLeaf:'lowFanlight'}),w(8.85,.4,99.45,101.65,SASH),w(10.3,.4,99.45,101.65,SASH)],
  1:[2.5,6,9.3].flatMap(u=>[w(u,.42,96.7,98.4,SASH),w(u,.42,100.05,101.65,SASH)]),3:[],4:[]},
  {wall:'limeMadder',band:'white',wide:.2},
  ({kit,f,v,detail})=>{ const E=head(h)!, L=f.l;
    for(const [a,b] of [[0,8.8],[10.3,L]] as const) { kit.material='limeMadder'; f.block(a,b,v(92),v(96.05),0,.04); kit.material='white'; f.block(a,b,v(96.05),v(96.13),0,.07); }
    for(const u of BAYS) { kit.material='white'; f.block(u-.62,u+.62,v(94.6),v(95.5),.04,.08); pane(kit,f,u,.42,v(94.78),v(95.34),.085,'limeRaspberry'); if(detail<2) { kit.material='iron'; for(let i=0;i<6;i++) f.block(u-.36+i*.14,u-.34+i*.14,v(94.76),v(95.36),.15,.17); } kit.material='white'; f.block(u-.62,u+.62,v(96.44),v(96.5),0,.1); }
    kit.material='white'; f.block(0,L,v(98.95),v(99.12),0,.07); f.block(8.6,10.5,v(98.62),v(98.78),0,.12);
    railed(kit,f,7.75,11.35,v(99.2),.75,detail,{slab:'limeCream',tall:.95,lattice:true}); kit.material='limeCream'; for(const u of [8.3,10.8]) poly(kit,f,[[u-.12,v(98.55)],[u+.12,v(98.55)],[u+.16,v(99.05)],[u-.16,v(99.05)]],0,.55);
    cornice(kit,f,0,L,v(E),.38,'limeCream',.45); kit.material='limeCream'; f.slab(L-.16,L-.06,v(94),v(E)-.3,.02,.12);
  });

// ---- 1159: grey concrete; between tall ribs balconies with a slanting end, a canopy of the same shape on top -----------------
const LIFT=[98.2,100.95,103.7] as const;
const COLS=[[.25,3],[3.25,6.15],[6.4,9.7]] as const, EAST=[[.9,4],[4.25,7.3],[7.55,10.6],[10.85,13.75]] as const;
const cells=(cols:readonly (readonly [number,number])[])=>cols.flatMap(([a,b])=>LIFT.map(y=>w((a+b)/2,(b-a)/2-.45,y+.05,y+2.1,{grid:[3,1],frame:'white'})));
const f1159=(h:House)=>sheet(h,[98,100.75,103.5,107.6],{0:[shop(1.6,1.15,97.7),shop(4.7,1.25,97.7),shop(8,1.4,97.7),...cells(COLS)],5:cells(EAST),1:[],2:[3,5].flatMap(u=>LIFT.map(y=>w(u,.7,y+.8,y+2.1,ALU))),3:[2.5,6.5,10.5].flatMap(u=>LIFT.map(y=>w(u,.8,y+.8,y+2.1,ALU)))},
  {wall:'limeGrey',band:'limeGrey',wide:.03},
  ({kit,f,side,v,detail})=>{ const E=head(h)!, G='limeSmoke';
    for(const [g,cols,out] of [[f,COLS,1.6],[side(5),EAST,1.5]] as const) {
      const edges=[...cols.map(([a])=>a-.25),cols[cols.length-1][1]]; kit.material='limeGrey'; for(const u of edges) { g.slab(u,u+.24,v(97.8),v(E)+.25,-.02,out*.72); if(g===f) g.slab(u,u+.24,v(93.5),v(97.8),-.02,.5); }
      const plan=(a:number,b:number,k=1)=>[[a,-.02],[a,out*k],[b-.75,out*k],[b,out*.55*k],[b,-.02]] as const;
      for(const [a,b] of cols) { for(const y of LIFT) { const s=v(y); kit.material=G; hull(kit,g,plan(a,b),s-.16,s); const o=plan(a,b), i=[[a,out-.1],[b-.79,out-.1],[b-.06,out*.55-.07]] as const;
          kit.material='limeGrey'; hull(kit,g,[i[0],o[1],o[2],i[1]],s,s+.98); hull(kit,g,[i[1],o[2],o[3],i[2]],s,s+.98);
          if(detail<2) { kit.material='iron'; for(const t of [1.1,1.26]) { hull(kit,g,[[a,out-.07],[a,out-.03],[b-.77,out-.03],[b-.77,out-.07]],s+t,s+t+.035); hull(kit,g,[[b-.79,out-.07],[b-.77,out-.03],[b-.03,out*.55-.03],[b-.05,out*.55-.06]],s+t,s+t+.035); } } }
        kit.material='limeGrey'; hull(kit,g,plan(a,b),v(106.5),v(106.66)); const o=plan(a,b); hull(kit,g,[[a,out-.12],o[1],o[2],[b-.8,out-.12]],v(106.66),v(107.45)); hull(kit,g,[[b-.8,out-.12],o[2],o[3],[b-.08,out*.55-.08]],v(106.66),v(107.45)); } }
    // the shops before the turned part, one storey to the line of the street
    const plan=[[-.02,-.3],[-.02,1.35],[-9.9,1.9],[-12.5,.9],[-13.3,-.3],[-13.1,-4.5]] as const; kit.material='limeGrey'; hull(kit,f,plan,v(93.5),v(98.75)); kit.material=G; hull(kit,f,plan.map(([u,d])=>[u*1.01,d+.1] as const),v(98),v(98.3));
    for(const [a,b] of [[.25,3.1],[3.5,6.4],[6.8,9.6]] as const) { const at=(u:number)=>1.35+u*.0556+.015, q=(u0:number,u1:number,y0:number,y1:number,by:number,of:string)=>{ kit.material=of; hull(kit,f,[[-u0,at(u0)-.03],[-u0,at(u0)+by],[-u1,at(u1)+by],[-u1,at(u1)-.03]],y0,y1); }; q(a,b,v(95.15),v(97.75),.03,'dark'); q(a+.08,(a+b)/2-.04,v(95.3),v(97.65),.045,'glass'); q((a+b)/2+.04,b-.08,v(95.3),v(97.65),.045,'glass'); }
  });

// ---- 1214: grey over a white ground floor, balconies round the corner, a low wall before the garden ---------------------------
const f1214=(h:House)=>sheet(h,[97.98,100.95,104.9],{
  0:[[3.55,.75],[7.05,.55],[9.7,.53],[13.7,.8]].flatMap(([u,half],i)=>[w(u,i===3 ? .65 : half,96.05,97.4,{grid:[2,1],frame:'white'}),w(u,half,i===3 ? 98.12 : 99.15,100.4,ALU),w(u,half,i===3 ? 101.1 : 102.05,103.3,ALU)]),
  8:[boards(2.3,.5,97.4,'timberHoney',{y0:95.5,raisedEntry:true}),w(2.1,.7,98.12,100.3,ALU),w(2.1,.7,101.1,103.2,ALU)],7:[3,6.5,10,13.3].flatMap((u,i)=>[w(u,.6,96.05,97.4,ALU),w(u,.6,i>2 ? 98.12 : 99.15,100.4,ALU),w(u,.6,i>2 ? 101.1 : 102.05,103.3,ALU)])},
  {wall:'limeDove',band:'white',wide:.09},
  ({kit,f,side,v,detail})=>{ const E=head(h)!;
    // the ground floor is white under a thin belt
    for(const k of [0,7,8]) { const g=side(k), y0=v(94), y1=v(97.95), holes=k===0 ? [[3.55,.84],[7.05,.64],[9.7,.62],[13.7,.74]] : k===8 ? [[2.3,.6]] : [3,6.5,10,13.3].map(u=>[u,.69]); kit.material='white'; let u=0; for(const [c,half] of holes) { g.block(u,c-half,y0,y1,0,.03); g.block(c-half,c+half,v(97.5),y1,0,.03); if(k!==8) g.block(c-half,c+half,y0,v(95.95),0,.03); u=c+half; } g.block(u,g.l,y0,y1,0,.03); kit.material='limeSmoke'; g.block(0,g.l,y1,y1+.08,0,.07); }
    const outer=[[1.9,-.02],[1.75,.8],[.3,1.05],[-1.5,.5],[-2.85,-1],[-3.25,-3.2],[-3.1,-5]] as const, inner=[[1.9,-.05],[1.6,-.05],[0,-.05],[-.8,-1.3],[-1.5,-2.3],[-2.05,-3.2],[-2.3,-5]] as const;
    const mid=(k:number)=>outer.map(([u,d],i)=>{ const [a,b]=inner[i], l=Math.hypot(a-u,b-d)||1, t=Math.min(.98,k/l); return [u+(a-u)*t,d+(b-d)*t] as const; }), ring=(p:readonly (readonly [number,number])[],q:readonly (readonly [number,number])[],y0:number,y1:number)=>{ for(let i=0;i+1<p.length;i++) hull(kit,f,[q[i],p[i],p[i+1],q[i+1]],y0,y1); };
    for(const y of [98.05,101]) { kit.material='white'; ring(outer,inner,v(y)-.2,v(y)); ring(outer,mid(.1),v(y),v(y)+.6); f.slab(11.5,15.4,v(y)-.18,v(y),-.02,.95); f.slab(11.5,15.4,v(y),v(y)+.6,.85,.95); for(const u of [11.5,15.3]) f.slab(u,u+.1,v(y),v(y)+.6,0,.85);
      if(detail<2) { kit.material='white'; ring(mid(.03),mid(.07),v(y)+.96,v(y)+1); rails(f,11.55,15.35,v(y)+.6,v(y)+1,.92,detail,.14); for(let i=0;i+1<outer.length;i++) { const m=mid(.05), n=detail ? 3 : 9; for(let j=0;j<n;j++) { const k=j/n, u=m[i][0]+(m[i+1][0]-m[i][0])*k, d=m[i][1]+(m[i+1][1]-m[i][1])*k; f.slab(u-.01,u+.01,v(y)+.6,v(y)+.96,d-.01,d+.01); } } } }
    kit.material='limeCream'; f.slab(0,f.l,v(E)-.14,v(E)+.02,-.02,.55); ring([[1.9,.55],[1.75,.55],[.2,.55],[-1.2,-.1],[-2.2,-1.5],[-2.65,-3.2],[-2.85,-5]],inner,v(E)-.14,v(E)+.02);
    low(kit,f,-.8,f.l+1,v(93.8),v(95.75),3,'limeSmoke');
  });

const sheets:Partial<Record<number,(h:House)=>Front>>={997894041:f824,2134132884:f798,2066800671:f1360,1696308120:f3297,180111856:f1809,209828821:f1159,174810265:f1214};
export const almeida562FarSeeds=Object.keys(sheets).map(Number);
export const almeida562Far=(h:House,look:Look):Look=>{ const own=sheets[h.seed]; return own && !h.front && h.lidar?.compound ? {...dress(h,look,own(h)),seam:undefined,parapet:undefined} : look; };
