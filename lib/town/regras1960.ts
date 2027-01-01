import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress, type Front, type wallOf } from './castro479.ts';
import { d, w } from './flores483.ts';

// Rua João das Regras in 1960, the row on its west side from the lane by nº 483038609 to the last house before the bridge. Measured off the photograph delcampe-795994697 (1957), whose
// camera is known (dossiers/year-1960/roads.md), on the line of the town plan of 1960; checked by delcampe-801906623 and 321688201 (before August 1955), from the same terrace, and by
// 542631131 (Loty 104, before August 1953) for the far end. Heights agree within half a metre with the laser of 2024 where a house is still the same. All four are black and white: the colours are guesses.
// Dossier: sites/coimbra-timeline/dossiers/year-1960/joao-das-regras-houses.md. Metres along a wall from its left end, heights over the floor of the storey.
export const REGRAS_ROW={ARCHED:483038609,BAY:1073887255,TWIN:732947906,LOW:2110654275,LEDGE:822440589,GABLET:111068956,MANSARD:1520018130,TALL:777017701,COTTAGE:997829688} as const;
const {ARCHED,BAY,TWIN,LOW,LEDGE,GABLET,MANSARD,TALL,COTTAGE}=REGRAS_ROW;
type Wall=ReturnType<typeof wallOf>;
// The ends of a balcony are counted from the middle of a wall, the windows from its left end: 10.16, 5.84 and 9.02 m are halves of the walls of the twin house, the gablet and the mansard.
const win=(u:number,half:number,y0:number,y1:number,more:Partial<Hole>={}):Hole=>w(u,half,y0,y1,{grid:[2,2],transom:true,...more});
const door=(u:number,half:number,y1:number,more:Partial<Hole>={}):Hole=>d(u,half,y1,{colour:'timberDark',fanlight:true,...more});
const shop=(u:number,half:number,y1:number):Hole=>d(u,half,y1,{pane:'shop',colour:'timberDark'});
const french=(u:number,half:number,y1:number,more:Partial<Hole>={}):Hole=>w(u,half,.05,y1,{grid:[2,3],transom:true,...more});

const at=(f:Wall,u:number,y:number,out:number)=>{ const [x,z]=f.point(u,out); return v3(x,y,z); };
/** A four-sided block that narrows upwards, its middle `out` metres before the wall. */
const taper=(kit:MeshKit,f:Wall,u:number,out:number,h0:number,h1:number,y0:number,y1:number)=>{
  const ring=(h:number,y:number)=>[[-h,-h],[h,-h],[h,h],[-h,h]].map(([a,b])=>at(f,u+a,y,out+b));
  kit.loft(ring(h0,y0),ring(h1,y1),[true,true]);
};
/** An awning let down over a shop: from the wall out to `reach`, with its cloth hanging a little at the edge. */
const awning=(kit:MeshKit,f:Wall,u0:number,u1:number,y:number,reach:number,drop:number)=>{
  kit.material='white';
  const p=(u:number,o:number,v:number)=>at(f,u,v,o), up=v3(0,1,0), down=v3(0,-1,0), out=v3(f.n[0],0,f.n[1]);
  kit.quad(p(u0,.03,y),p(u1,.03,y),p(u1,reach,y-drop),p(u0,reach,y-drop),up); kit.quad(p(u0,.03,y-.02),p(u1,.03,y-.02),p(u1,reach,y-drop-.02),p(u0,reach,y-drop-.02),down);
  kit.quad(p(u0,reach,y-drop-.18),p(u1,reach,y-drop-.18),p(u1,reach,y-drop),p(u0,reach,y-drop),out); kit.quad(p(u0,reach-.02,y-drop-.18),p(u1,reach-.02,y-drop-.18),p(u1,reach-.02,y-drop),p(u0,reach-.02,y-drop),out.clone().negate());
};
/** A balcony with a solid wall: floor, front and two ends, on a moulded foot. */
const box=(kit:MeshKit,f:Wall,u0:number,u1:number,y0:number,y1:number,reach:number,wall:string,foot=.35)=>{
  kit.material='white';
  for(const [k,a,b] of [[1,0,.5],[.62,.5,1]] as const) f.slab(u0+.25,u1-.25,y0-foot*b,y0-foot*a,0,reach*k*.8);
  f.slab(u0,u1,y0,y0+.16,0,reach);
  kit.material=wall; f.slab(u0,u1,y0+.16,y1-.07,reach-.12,reach); f.slab(u0,u0+.12,y0+.16,y1-.07,0,reach-.12); f.slab(u1-.12,u1,y0+.16,y1-.07,0,reach-.12);
  kit.material='white'; f.slab(u0-.03,u1+.03,y1-.07,y1,reach-.16,reach+.03); f.slab(u0-.03,u0+.16,y1-.07,y1,0,reach-.16); f.slab(u1-.16,u1+.03,y1-.07,y1,0,reach-.16);
};
/** The row of small triangles cut in a wall. */
const zigzag=(kit:MeshKit,f:Wall,u0:number,u1:number,y0:number,y1:number,out:number)=>{
  kit.material='dark'; const n=Math.round((u1-u0)/.34), step=(u1-u0)/n, face=v3(f.n[0],0,f.n[1]);
  for(let i=0;i<n;i++) kit.tri(at(f,u0+i*step+.03,y0,out),at(f,u0+(i+1)*step-.03,y0,out),at(f,u0+(i+.5)*step,y1,out),face);
};
/** A flat front with a round top, as deep as it goes back over the roof. */
const roundTop=(kit:MeshKit,f:Wall,u:number,half:number,y0:number,rise:number,d0:number,d1:number)=>{
  const n=8, arc=Array.from({length:n+1},(_,i)=>{ const a=Math.PI*(1-i/n); return [u+half*Math.cos(a),y0+rise*Math.sin(a)] as const; }), out=v3(f.n[0],0,f.n[1]), back=out.clone().negate();
  for(let i=0;i<n;i++) {
    const [a,b]=[arc[i],arc[i+1]], m=(i+.5)/n*Math.PI, side=f.point(1,0), base=f.point(0,0), s=-Math.cos(m);
    kit.tri(at(f,u,y0,d1),at(f,...a,d1),at(f,...b,d1),out); kit.tri(at(f,u,y0,d0),at(f,...a,d0),at(f,...b,d0),back);
    kit.quad(at(f,...a,d0),at(f,...b,d0),at(f,...b,d1),at(f,...a,d1),v3((side[0]-base[0])*s,Math.sin(m),(side[1]-base[1])*s));
  }
};
/** An iron rail past the wall: a bar above and below, and the rods between. */
const rail=(kit:MeshKit,f:Wall,u0:number,u1:number,y:number,out:number,detail:number,high=.95)=>{
  kit.material='iron'; f.slab(u0,u1,y+high-.04,y+high,out-.04,out); f.slab(u0,u1,y+.08,y+.11,out-.03,out-.01);
  for(let u=u0+.02,step=detail ? .9 : .14;u<u1;u+=step) f.slab(u,u+.022,y,y+high-.04,out-.032,out-.01);
};
/** Grooves of the stone courses, left out where there is an opening. */
const courses=(kit:MeshKit,f:Wall,u0:number,u1:number,y:number,y0:number,y1:number,holes:readonly Hole[])=>{
  kit.material='stoneDark';
  for(let v=y0;v<y1;v+=.46) { let a=u0; for(const o of [...holes,undefined]) { const b=o ? o.u-o.half-.16 : u1; if((!o || v<o.y1+.2 && v>o.y0-.2) && b>a) f.panel(a,Math.min(b,u1),y+v,y+v+.025,.008); if(o && v<o.y1+.2 && v>o.y0-.2) a=Math.max(a,o.u+o.half+.16); } }
};

const bayGround=[door(1.4,.48,2.75),win(3.35,.7,.85,2.7,{pane:'plain'}),door(6.97,.62,3.1),win(10.85,.58,2,3.65,{cellarLight:{half:.5,y0:.3,y1:.85}}),win(14.4,.58,2,3.65,{cellarLight:{half:.5,y0:.3,y1:.85}}),door(17.8,.42,3.5)];
const left=[1.67,3.57], right=[10.94,14.47,17.97], twin=[1.74,4.95,8.4,11.8,15.15,18.25], MIDDLE=(i:number)=>i%3===1;
const six=Array.from({length:6},(_,i)=>2.1+2.4*i), four=[2.9,5.1,7.25,9.35];
const mans=[4.35,6.75,10.3,13.75,16.15];

const fronts=new Map<number,Front>([
  // the last house before the lane: only its two right-hand bays are on a card, the other four repeat them
  [ARCHED,{floors:[4,3.6,3.5],rows:{0:[
      six.map(u=>door(u,.5,2.75,{rise:.3})), six.map((u,i)=>french(u,.45,2.5,{rise:.22,...(i ? {} : {balcony:'iron' as const,rail:[-8,8] as const})})), six.map(u=>win(u,.45,.65,2.2)),
    ]},look:{wall:'limeCream',band:'stoneOld',wide:.13,chimneys:1,roof:{form:'hip',tile:'tileOld',pitch:.42,over:.45}},
    draw:({kit,side,levels})=>{ const f=side(0); kit.material='stoneOld'; f.block(0,f.l,levels[2]-.12,levels[2]+.02,0,.08); f.block(0,.35,levels[0]-.3,levels[2]+3.4,0,.05); f.block(f.l-.35,f.l,levels[0]-.3,levels[2]+3.4,0,.05); }}],
  // two wings with two and three windows and the stairs between them, their balconies half a storey off the windows
  [BAY,{floors:[4.9,3.95,3.5],rows:{1:[[],[],[]],3:[[],[],[]],0:[bayGround,
      [...left.map(u=>win(u,.52,.4,2.35,{sill:true})),french(6.97,.6,1.85),win(10.94,.6,1.05,2.6,{sill:true}),french(14.47,.6,2.55),win(17.97,.6,1,2.55,{sill:true})],
      [...left.map(u=>win(u,.52,.55,2.4,{sill:true})),french(6.97,.6,1.6),...right.map(u=>win(u,.6,1,2.5,{sill:true}))],
    ]},look:{wall:'limePeach',topWall:'limePeach',band:'white',wide:.1,chimneys:0,roof:{form:'hip',tile:'tileOld',pitch:.5,over:.05}},
    draw:({kit,side,levels,detail})=>{
      if(levels.length!==3) return;
      const f=side(0), y=levels[0], top=levels[2]+3.5, A=5.15, B=8.97;
      if(!detail) courses(kit,f,.1,8.9,y,.35,3.5,bayGround.slice(0,3));
      kit.material='white';
      for(const [a,b] of [[0,A],[B,f.l]]) { f.block(a,b,y+3.62,y+3.74,0,.09); f.block(a,b,top-.12,top+.02,0,.16); f.block(a,b,top+.02,top+.16,0,.34); f.slab(a,b,top+.56,top+.63,-.3,.03); }
      f.block(0,A,y+4,y+4.1,0,.07); f.slab(B-.02,B+.2,top-.1,top+.86,-.3,.1); f.slab(A-.2,A,top+.1,top+.72,-.3,.08); f.slab(A,A+.62,top+.1,top+.5,-.3,.06); f.slab(A,B,top+.14,top+.2,-.3,.03);
      kit.material='limePeach'; f.slab(0,A,top,top+.56,-.27,0); f.slab(B,f.l,top,top+.56,-.27,0); f.slab(A,B,top,top+.14,-.27,0);
      f.block(A-.1,A,y+4.1,top-.1,0,.07); f.block(B,B+.1,y+3.7,top-.1,0,.07);
      box(kit,f,A+.02,B-.05,y+3.6,y+5.05,.55,'limePeach'); box(kit,f,A+.02,B-.05,y+7.55,y+8.8,.55,'limePeach'); box(kit,f,13.05,15.6,y+4.5,y+5.95,.8,'white',.5);
      if(detail<2) { zigzag(kit,f,A+.9,B-1,top-.42,top-.14,.012); zigzag(kit,f,A+1.1,B-.8,y+8.35,y+8.6,.562); zigzag(kit,f,A+1.1,B-.8,y+4.6,y+4.85,.562); kit.material='iron'; f.panel(13.75,15,y+5.15,y+5.65,.808); }
      kit.material='white'; f.block(.05,A-.1,y+3.36,y+3.48,0,.2); awning(kit,f,.45,A-.25,y+3.34,1.5,.62);
    }}],
  // the twin house with stone hats on its parapet, its attic set back
  [TWIN,{floors:[4.2,3.95,4.35,2.1],rows:{1:[[],[],[],[]],3:[[],[],[],[]],0:[
      [door(1.6,.42,3.15),shop(4.75,.98,3.25),door(8.2,.5,3.25),door(11.9,.5,3.25),shop(15.05,1.08,3.1),door(18.35,.42,3.1)],
      twin.map((u,i)=>MIDDLE(i) ? french(u,.5,2.95,{balcony:'iron',rail:[u-11.14,u-9.18]}) : win(u,.46,1.2,2.95,{sill:true})),
      twin.map((u,i)=>MIDDLE(i) ? french(u,.5,2.75,{balcony:'iron',rail:[u-11.14,u-9.18]}) : win(u,.46,1.05,2.75,{sill:true})),
      [2.2,5.3,8.6,11.8,15,18.1].map(u=>win(u,.5,.5,1.65)),
    ]},look:{wall:'limeDamask',topWall:'white',low:'stone',band:'white',wide:.13,setback:true,setbackDepth:1.8,chimneys:0,roof:{form:'eaves',tile:'tileOld',pitch:.24,over:.28}},
    draw:({kit,side,levels,detail})=>{
      if(levels.length!==3) return; // the attic is built by itself
      const f=side(0), y=levels[0], top=levels[2]+4.35;
      kit.material='stone'; f.block(0,f.l,y+3.68,y+3.98,0,.1); f.block(0,f.l,y+3.98,y+4.16,0,.2); f.block(0,f.l,top-.12,top+.04,0,.12);
      kit.material='limeDamask'; f.slab(0,f.l,top,top+.38,-.26,0); kit.material='stone'; f.slab(0,f.l,top+.38,top+.47,-.3,.05);
      kit.material='lead'; f.slab(9.95,10.04,y+.2,top-.1,.02,.11);
      if(detail>1) return;
      kit.material='white';
      for(const r of [1,2]) twin.forEach((u,i)=>{
        const head=levels[r]+(r===1 ? 2.95 : 2.75)+.13, [half,tall]=MIDDLE(i) ? [.42,.5] : [.28,.3];
        for(const [a,b,c] of [[1,0,.28],[.66,.28,.62],[.3,.62,1]]) f.block(u-half*a,u+half*a,head+tall*b,head+tall*c,0,.09);
        if(MIDDLE(i)) for(const [a,o,b,c] of [[.8,.55,.14,.32],[.56,.36,.32,.52],[.3,.18,.52,.74]]) f.block(u-a,u+a,levels[r]-c,levels[r]-b,0,o);
      });
      for(const u of [3.25,6.65,13.45,16.85]) {
        f.block(u-.15,u+.15,top-.72,top-.1,0,.16); f.block(u-.1,u+.1,top-.95,top-.72,0,.09);
        taper(kit,f,u,.02,.2,.2,top-.1,top+.5); taper(kit,f,u,.02,.36,.2,top+.5,top+.82); taper(kit,f,u,.02,.48,.14,top+.84,top+1.5); taper(kit,f,u,.02,.1,.06,top+1.5,top+1.85);
      }
      // the shield between the two halves
      f.block(9.72,10.27,top-.55,top-.05,.02,.14); f.block(9.85,10.14,top-.75,top-.55,.02,.1); f.block(9.3,10.7,top-.2,top-.1,.02,.1);
    }}],
  // two storeys under plain tiles
  [LOW,{floors:[4.2,5.2],rows:{0:[four.map(u=>door(u,.58,2.85)),four.map(u=>win(u,.62,.55,2.7,{sill:true,grid:[2,3]}))]},
    look:{wall:'limeFaint',band:'white',wide:.1,chimneys:0,roof:{form:'eaves',tile:'tileOld',pitch:.42,over:.3}},
    draw:({kit,side,levels})=>{ const f=side(0), y=levels[0]; kit.material='white'; f.block(0,f.l,y+3.72,y+3.82,0,.06); f.block(0,f.l,y+4.12,y+4.22,0,.08); f.block(0,f.l,y+8.95,y+9.35,0,.09); f.block(0,.36,y-.3,y+9.35,0,.3); }}],
  // a narrow bay with the door and a broad one with a walled balcony
  [LEDGE,{floors:[4.1,3.9,3.95],rows:{3:[[],[],[]],0:[[door(1.2,.5,3.3),shop(6.9,2.3,2.95)],
      [win(1.13,.44,1.2,3.05),french(4.6,.46,2.85),french(5.9,.44,2.85),win(8.55,.5,1,3,{sill:true})],
      [win(1.13,.44,1,2.9),win(4.6,.46,.9,2.65),win(5.9,.44,.9,2.65),win(8.55,.5,.9,2.75,{sill:true})],
    ]},look:{wall:'white',topWall:'white',band:'limeCream',wide:.12,chimneys:0,roof:{form:'eaves',tile:'tileOld',pitch:.42,over:.05}},
    draw:({kit,side,levels,detail})=>{
      if(levels.length!==3) return;
      const f=side(0), y=levels[0], top=levels[2]+3.95, B=2.28;
      kit.material='white'; f.block(0,f.l,top-.16,top+.1,0,.14); f.slab(0,B,top+.02,top+.16,-.25,.1); f.slab(B,f.l,top,top+.62,-.25,0); f.slab(B-.02,f.l,top+.52,top+.66,-.28,.12); f.block(0,f.l,y+3.95,y+4.05,0,.07); f.block(B-.06,B+.06,y,top+.5,0,.06); f.block(0,B,y+7.95,y+8.05,0,.08);
      box(kit,f,3.45,7.1,y+3.7,y+5,.75,'white',.45); f.block(3.95,6.55,y+8.55,y+8.82,0,.28);
      if(detail<2) awning(kit,f,4.5,9.3,y+3.3,1.2,.5);
    }}],
  // a gablet with a round head over the middle window
  [GABLET,{floors:[4.1,5],rows:{0:[[door(3.3,.5,3.35),door(6.35,.62,3.4),door(9.35,.58,3.3)],
      [win(3.13,.44,1.2,3.05,{sill:true}),french(6.27,.74,3.1,{balcony:'iron',rail:[6.27-5.84-1.15,6.27-5.84+1.15]}),win(9.3,.46,1.2,3.05,{sill:true})]]},
    look:{wall:'limeApricot',band:'white',wide:.14,chimneys:0,roof:{form:'eaves',tile:'tileOld',pitch:.55,over:.2}},
    draw:({kit,side,levels,detail})=>{
      const f=side(0), y=levels[0], top=levels[1]+5, U=6.27, W=1.35;
      kit.material='white'; f.block(0,f.l,y+3.98,y+4.16,0,.12); f.block(.5,f.l,top-.5,top-.38,0,.06); f.block(.5,f.l,top-.14,top,0,.16); f.block(0,.5,y-.3,top,0,.4); f.block(f.l-.3,f.l,y-.3,top,0,.06);
      if(detail<2) for(const u of [4.6,7.95]) f.block(u-.05,u+.05,levels[1]+.3,top-.5,0,.04);
      kit.material='limeApricot'; f.slab(U-W,U+W,top-.55,top+2.4,-2.4,.05);
      kit.material='white'; f.slab(U-W-.14,U+W+.14,top+2.4,top+2.54,-2.4,.2); roundTop(kit,f,U,W+.1,top+2.54,.78,-2.4,.12);
      f.panel(U-.56,U+.56,top-.42,top+1.72,.056); kit.material='glass'; f.panel(U-.42,U+.42,top-.3,top+1.58,.066);
      if(!detail) { kit.material='white'; f.panel(U-.025,U+.025,top-.3,top+1.58,.074); for(const v of [.35,1]) f.panel(U-.42,U+.42,top+v-.02,top+v+.02,.074); }
    }}],
  // one storey over the shops, a steep apron of tiles and a round-headed dormer on it
  [MANSARD,{floors:[3.75,4.6],rows:{0:[[door(1,.5,2.9),...mans.map((u,i)=>i===2 ? shop(u,1.05,2.9) : door(u,.52,2.9))],
      [french(1,.5,2.95,{balcony:'iron',rail:[1-9.02-.8,1-9.02+.8]}),...mans.map((u,i)=>i===2 ? french(u,.95,2.85,{grid:[4,3],balcony:'iron',rail:[u-9.02-1.4,u-9.02+1.4]}) : win(u,i===1 || i===3 ? .62 : .5,1,2.85,{sill:true}))]]},
    look:{wall:'plaster',band:'white',wide:.14,chimneys:1,roof:{form:'eaves',tile:'tileOld',pitch:.5,over:.1}},
    draw:({kit,side,levels,detail})=>{
      const f=side(0), y=levels[0], top=levels[1]+4.6, B=2.3, UP=v3(0,1,0), slope=v3(f.n[0]*.9,.4,f.n[1]*.9);
      kit.material='white'; f.block(0,f.l,y+3.6,y+3.78,0,.12); f.block(0,f.l,top-.14,top+.02,0,.2); f.block(0,.3,y-.3,top,0,.1); f.block(B-.28,B,y-.3,top,0,.1); f.block(f.l-.3,f.l,y-.3,top,0,.1);
      kit.material='plaster'; f.slab(0,B,top,top+1.05,-.6,.04); kit.material='white'; f.slab(-.02,B+.06,top+1.05,top+1.22,-.66,.14);
      // the apron, closed at its far end
      kit.material='tileOld';
      kit.quad(at(f,B,top,.12),at(f,f.l,top,.12),at(f,f.l,top+1.25,-.45),at(f,B,top+1.25,-.45),slope); kit.quad(at(f,B,top+1.25,-.45),at(f,f.l,top+1.25,-.45),at(f,f.l,top+1.3,-2.75),at(f,B,top+1.3,-2.75),UP);
      kit.material='plaster'; const end=v3(f.point(1,0)[0]-f.point(0,0)[0],0,f.point(1,0)[1]-f.point(0,0)[1]);
      kit.quad(at(f,f.l,top,.1),at(f,f.l,top,-2.75),at(f,f.l,top+1.3,-2.75),at(f,f.l,top+1.25,-.45),end);
      const U=10.3, W=1.55;
      kit.material='plaster'; f.slab(U-W,U+W,top,top+1.35,-2.4,.16); kit.material='tileOld'; roundTop(kit,f,U,W,top+1.45,.56,-2.3,.02); kit.material='white'; f.slab(U-W-.1,U+W+.1,top+1.35,top+1.45,-.1,.26); roundTop(kit,f,U,W+.06,top+1.45,.62,0,.2);
      f.panel(U-1.02,U+1.02,top+.06,top+1.26,.168);
      for(const s of [-1,1]) { kit.material='glass'; f.panel(U+s*.5-.4,U+s*.5+.4,top+.14,top+1.18,.176); if(!detail) { kit.material='white'; f.panel(U+s*.5-.02,U+s*.5+.02,top+.14,top+1.18,.184); f.panel(U+s*.5-.4,U+s*.5+.4,top+.78,top+.82,.184); } }
    }}],
  // the tall house: balconies on brackets, and all along under the top storey
  [TALL,{floors:[4,3,2.85,2.95],rows:{3:[[],[],[],[]],0:[
      [win(1.75,.7,.8,2.7,{pane:'plain'}),win(4.25,.5,.8,2.7,{pane:'plain'}),shop(6.45,.95,2.75),win(8.65,.5,.8,2.7,{pane:'plain'}),door(11.9,.46,2.6)],
      ...[2.15,2.05,2.1].map((t,i)=>[i<2 ? win(1.75,.5,.85,t) : french(1.75,.5,t),french(5.4,.5,t),french(7.6,.5,t),french(11.8,.46,t)]),
    ]},look:{wall:'white',topWall:'white',band:'limeCream',wide:.08,chimneys:0,setback:true,setbackDepth:.45,roof:{form:'eaves',tile:'tile',pitch:.7,over:.4}},
    draw:({kit,side,levels,detail})=>{
      if(levels.length!==3) return;
      const f=side(0), y=levels[0], ledge=levels[2]+2.85, A=3.9, B=12.55;
      kit.material='white'; f.block(0,f.l,y+2.98,y+3.1,0,.07);
      for(const l of [levels[1],levels[2]]) {
        kit.material='white'; f.slab(A,B,l-.28,l,0,.8);
        if(detail<2) for(const u of [A+1.1,(A+B)/2,B-1.1]) for(const [o,a,b] of [[.7,.28,.42],[.5,.42,.58],[.26,.58,.8]]) f.block(u-.16,u+.16,l-b,l-a,0,o);
        rail(kit,f,A+.04,B-.04,l,.78,detail); for(const u of [A+.04,B-.08]) for(const v of [.1,.93]) f.slab(u,u+.04,l+v,l+v+.03,0,.76);
      }
      // the long balcony on its stepped moulding, walled at both ends
      kit.material='white'; for(const [o,a,b] of [[.2,.6,.42],[.38,.42,.24],[.58,.24,0]]) f.block(0,f.l,ledge-a,ledge-b,0,o);
      f.slab(0,f.l,ledge-.02,ledge+.06,-.5,.62);
      for(const [a,b] of [[0,A-.3],[B+.2,f.l]]) { f.slab(a,b,ledge+.06,ledge+.95,.48,.6); f.slab(a,b,ledge+.95,ledge+1.03,.44,.64); }
      for(const a of [0,f.l-.12]) f.slab(a,a+.12,ledge+.06,ledge+.95,-.45,.48);
      rail(kit,f,A-.3,B+.2,ledge+.06,.58,detail);
      // the chimney on the far slope
      kit.material='white'; f.slab(.5,1.5,ledge+4,ledge+2.95+4.9,-9.6,-8.8); kit.material='tile'; f.slab(.4,1.6,ledge+2.95+4.9,ledge+2.95+5.02,-9.7,-8.7);
    }}],
  // the low house before the bridge
  [COTTAGE,{floors:[4],rows:{0:[[win(1.3,.42,.95,2.95),win(3,.42,.95,2.95),door(4.75,.5,2.95),win(6.5,.42,.95,2.95),win(8.25,.42,.95,2.95),win(10.05,.42,.95,2.95)]]},
    look:{wall:'limeCream',band:'white',wide:.14,chimneys:1,roof:{form:'eaves',tile:'tileOld',pitch:.5,over:.12}},
    draw:({kit,side,levels})=>{ const f=side(0), y=levels[0]; kit.material='white'; f.block(0,f.l,y+3.55,y+3.7,0,.08); f.block(0,f.l,y+3.84,y+4,0,.18); f.block(0,f.l,y-.3,y+.8,0,.04); }}],
]);

/** The pavement at the left and right end of the house, metres over the sea (the grade of rua-joao-das-regras-1960 on the land of 1960; the photograph has it within 0.2 m), which side of its plan looks on the street, its neighbours to the left and right, its plan then where that of today is cut otherwise, and how its roof lies. */
const plots:Record<number,{walk:[number,number];side:number;joined:[boolean,boolean];plan?:P[]}>={
  [ARCHED]:{walk:[22.08,22.06],side:0,joined:[true,false]},
  [BAY]:{walk:[22.04,22.01],side:0,joined:[false,false],plan:[[-661.6,601.8],[-646.1,588.5],[-654.3,576.7],[-669.8,589.9]]},
  [TWIN]:{walk:[22.01,22.05],side:0,joined:[false,true],plan:[[-646.1,588.5],[-631,574.9],[-637.9,565.3],[-653.8,577.6]]},
  [LOW]:{walk:[22.05,22.2],side:3,joined:[true,true]},
  [LEDGE]:{walk:[22.2,22.29],side:0,joined:[false,true],plan:[[-622.4,567.6],[-613.7,560.3],[-621.1,551.5],[-629.8,558.8]]},
  [GABLET]:{walk:[22.29,22.52],side:0,joined:[true,false],plan:[[-613.7,560.3],[-605,552.5],[-611.4,545.2],[-620.1,552.9]]},
  [MANSARD]:{walk:[22.54,22.72],side:2,joined:[false,true]},
  [TALL]:{walk:[22.72,22.92],side:0,joined:[false,false]},
  [COTTAGE]:{walk:[23.02,23.09],side:2,joined:[false,false]},
};
export function regras1960Plot(h:House):House {
  const it=plots[h.seed], r=h.outline;
  if(!it || !r || h.front) return h;
  const low=(v:number|number[])=>Array.isArray(v) ? v[0] : v;
  // the land behind the house as the build found it, whichever side it took for the front
  const on=(p:P)=>{ let best=0, near=Infinity; r.forEach((q,i)=>{ const s=Math.hypot(q[0]-p[0],q[1]-p[1]); if(s<near) { near=s; best=i; } }); return low(h.land?.[best] ?? 0); };
  const ring=it.plan ?? [...r.slice(it.side),...r.slice(0,it.side)], [a,b]=ring, floor=Math.max(...it.walk)+.04;
  const x=b[0]-a[0], z=b[1]-a[1], l=Math.hypot(x,z), deep=Math.max(...ring.map(p=>Math.abs((p[0]-a[0])*z-(p[1]-a[1])*x)/l));
  // the card of 1957 has houses here to which the data of today give a later year
  return {...h,...(h.built && h.built>1955 ? {built:1940} : {}),outline:ring,at:[a[0]+x/2,a[1]+z/2],turn:(Math.atan2(-z,-x)*180/Math.PI+360)%360,w:l,d:deep,floor,floors:fronts.get(h.seed)!.floors.length,joined:it.joined,
    land:ring.map((p,i)=>i<2 ? it.walk[i]-floor : Math.min(0,on(p)+h.floor-floor)),open:undefined,eaves:undefined,beside:undefined,room:undefined};
}
export const regras1960=(h:House,look:Look):Look=>fronts.has(h.seed) ? dress(h,look,fronts.get(h.seed)) : look;
