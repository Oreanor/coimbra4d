import { onFloor } from './sameFloor.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { along, sheet, type Sheet, type Wall } from './carmo505.ts';
import { dress } from './castro479.ts';
import { boards, d, roll, w } from './flores483.ts';
import { plan } from './surveyKit.ts';

// Ladeira de Santa Justa and the houses round the forecourt of the church of Santa Justa, 2026.
// Fronts off the Street View of January 2023 and photographs of 1965-1994 and 2016, roofs off the laser of 2024.
// See dossiers/today/ladeira-de-santa-justa/bairro-508.md. Metres along a wall from its left end, heights over the floor of the house.

const was=(h:House,eaves?:number)=>h.lidar?.eaves===eaves && !h.front && !h.lidar?.compound && !h.lidar?.parts;
/** The three houses nº 46-52 had their floor on the hill behind them: it goes down to their doors in the street. */
const lowered=(h:House,floor:number,floors:number):House=>{
  const up=(v:number)=>Math.round((v+h.floor-floor)*100)/100;
  return {...h,floor,floors,...(h.land && {land:h.land.map(v=>Array.isArray(v) ? v.map(up) : up(v))})};
};
/** Where a side of the plan reaches a depth behind the wall `f`. */
const reach=(f:ReturnType<typeof plan>,o:P,p:P,q:P,deep:number):P=>{
  const at=([x,z]:P)=>(x-o[0])*f.n[0]+(z-o[1])*f.n[1],t=(deep-at(p))/(at(q)-at(p));
  return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
};

export const justa508House=(h:House):House=>{
  const r=h.outline; if(!r) return h;
  switch(h.seed) {
    // 4793, nº 52. A long low slope behind, a steep one to the street with a gabled room over it.
    case 391082278: {
      if(!was(h) || !onFloor(h,33.17) || r.length!==6) return h;
      const back=plan(r),street=plan(r,2);
      return {...lowered(h,27.7,3),lidar:{eaves:36.8,ridge:39.95,compound:{slopes:[back.pitch(39.2,.15),street.pitch(36.65,.55)],groups:[[0,1]]}}};
    }
    // 5787, nº 48-50. A narrow terrace behind the cornice, the attic under its own tiles behind it.
    case 1375398792: {
      if(!was(h) || !onFloor(h,34.72) || r.length!==4) return h;
      const back=plan(r),street=plan(r,2),deep=1.2;
      // The third plane is the wall of the attic, drawn over below; the fourth the terrace before it.
      return {...lowered(h,28.7,3),lidar:{eaves:38.15,ridge:41.6,compound:{slopes:[back.pitch(39.85,.36),street.pitch(39.75,.33),street.pitch(38.15-40*deep,40),[0,0,38.15]],groups:[[0,1,2],[3]],
        caps:[{ring:street.box(.02,street.l-.02,.02,deep),plane:[0,0,38.17],finish:'white'}]}}};
    }
    // 5712, nº 46. Two plain slopes, its gable to the forecourt.
    case 963484082: {
      if(!was(h) || !onFloor(h,35.01) || r.length!==4) return h;
      return {...lowered(h,29.35,3),lidar:{eaves:39.1,ridge:41.4,compound:{slopes:[plan(r).pitch(39.35,.42),plan(r,2).pitch(39.1,.5)],groups:[[0,1]]}}};
    }
    // 1911. A ridge three metres behind the front, a long slope down to a valley, a low wing on the hill.
    case 824747438: {
      if(!was(h,43.3)) return h;
      const front=plan(r,1),hill=plan(r,3);
      return {...h,lidar:{eaves:43,ridge:46.4,compound:{slopes:[front.pitch(45.05,.45),front.pitch(47.4,-.33),hill.pitch(42.75,.5),hill.pitch(44.75,-.25)],groups:[[0,1],[2,3]],
        caps:[{ring:plan(r).box(6.6,7.4,5.3,6.1),plane:[0,0,47.1],chimney:true}]}}};
    }
    // 4584. A tall narrow house beside the church, one ridge near its front, a chimney at the back.
    case 570268031: {
      if(!was(h,50.9)) return h;
      const front=plan(r);
      return {...h,floors:4,lidar:{eaves:51.6,ridge:53.8,compound:{slopes:[front.pitch(51.7,.4),front.pitch(55.95,-.38)],groups:[[0,1]],
        caps:[{ring:front.box(3.5,4.3,13,14.2),plane:[0,0,54.3],chimney:true}],
        panels:[{kind:'skylight',corner:front.at(2.1,2.6),across:[front.u[0]*.6,front.u[1]*.6],up:[front.n[0]*.8,front.n[1]*.8]}]}}};
    }
    // 5522, nº 28-30. The cornice, a raised attic a metre behind it, a lower slope and a flat box at the back.
    case 1938512182: {
      if(!was(h,40.2) || r.length!==4) return h;
      const street=plan(r),to=(k:number,deep:number)=>k===1 ? reach(street,r[0],r[1],r[2],deep) : reach(street,r[0],r[0],r[3],deep);
      const [a,b,c,e]=r,near=1,far=7.2,below=[2.9,2.95,3.05,2.75];
      return {...h,lidar:{eaves:39.15,ridge:42.05,parts:[
        {ring:[a,b,to(1,near),to(3,near)],edges:[0,1,-1,3],eaves:39.15,ridge:39.5,planes:[street.pitch(39.15,.35)],storeys:[...below,2.44]},
        {ring:[to(3,near),to(1,near),to(1,far),to(3,far)],edges:[-1,1,-1,3],eaves:40.95,ridge:42.05,planes:[street.pitch(40.7,.35,0,to(3,near)),street.pitch(43.15,-.28,0,to(3,near))],over:[[0,39.5],[2,39.5]],storeys:[...below,2.44,1.8]},
        {ring:[to(3,far),to(1,far),c,e],edges:[-1,1,2,3],eaves:38.45,ridge:39.45,planes:[street.pitch(42.25,-.39,0,to(3,far))],storeys:[...below,1.74],
          caps:[{ring:plan([to(3,far),to(1,far),c,e]).box(.1,2.7,.05,1.8),plane:[0,0,42.8],finish:'white'}]},
      ]}};
    }
    // 8000 and 8103. Two sheds in the gardens, one slope each.
    case 287178442:
      if(h.lidar || h.front) return h;
      return {...h,lidar:{eaves:44.6,ridge:45,compound:{slopes:[plan(r).pitch(45,-.08)],groups:[[0]]}}};
    case 1077652155:
      if(h.lidar || h.front) return h;
      return {...h,lidar:{eaves:41.5,ridge:42.4,compound:{slopes:[plan(r).pitch(41.5,.22)],groups:[[0]]}}};
  }
  return h;
};

/** A room with a gable of its own that stands on the wall and runs back into the slope behind. */
const gabled=(kit:MeshKit,f:Wall,{c,half,low,spring,ridge,back,kneel}:Record<'c'|'half'|'low'|'spring'|'ridge'|'back'|'kneel',number>,wall:string,detail:number)=>{
  const up=f.at(0,1,0).sub(f.at(0,0,0)),front=-.05,out=.45,k=(ridge-spring)/half,wide=half+.35,edge=spring-k*.35;
  kit.material=wall;kit.quad(f.at(c-half,low,front),f.at(c+half,low,front),f.at(c+half,spring,front),f.at(c-half,spring,front),f.out);
  kit.tri(f.at(c-half,spring,front),f.at(c+half,spring,front),f.at(c,ridge,front),f.out);
  for(const s of [-1,1]) {
    const o=f.at(s,0,0).sub(f.at(0,0,0)),u=c+s*half,e=c+s*wide;
    kit.material=wall;kit.quad(f.at(u,low,front),f.at(u,spring,front),f.at(u,spring,kneel),f.at(u,low,kneel),o);
    kit.material='tile';kit.quad(f.at(c,ridge+.1,out),f.at(c,ridge+.1,back),f.at(e,edge+.1,kneel),f.at(e,edge+.1,out),up);
    kit.material='timber';kit.quad(f.at(c,ridge+.1,out+.01),f.at(e,edge+.1,out+.01),f.at(e,edge-.22,out+.01),f.at(c,ridge-.22,out+.01),f.out);
    kit.quad(f.at(c,ridge,front),f.at(e,edge,front),f.at(e,edge,out),f.at(c,ridge,out),up.clone().negate());
    kit.quad(f.at(e,edge+.1,out),f.at(e,edge+.1,kneel),f.at(e,edge,kneel),f.at(e,edge,out),o);
    // The barge boards end in small hanging points.
    if(!detail) for(let i=1;i<9;i++) { const v=c+s*wide*i/9,y=ridge-.22-(ridge-edge)*i/9;kit.tri(f.at(v-.09,y+.02,out+.012),f.at(v+.09,y+.02,out+.012),f.at(v,y-.16,out+.012),f.out); }
  }
};
const rail=(f:Wall,a:number,b:number,y:number,by:number,detail:number,high=.95)=>{
  f.kit.material='iron';f.block(a,b,y+high-.05,y+high,by-.05,by);f.block(a,b,y+.08,y+.12,by-.04,by-.01);
  if(detail<2) for(let u=a+.02;u<b;u+=detail ? .3 : .13) f.block(u-.01,u+.01,y,y+high,by-.035,by-.015);
};

const sheets:Record<number,(h:House)=>Sheet>={
  // 4793, nº 52. Old plaster, a step in the wall, the balcony across the whole second floor under the wide eave.
  391082278:()=>({floors:[3.2,3,2.9],
    rows:{0:[[],[],[w(1.9,.42,7.2,8.4),w(4.6,.42,7.2,8.4)]],1:[[],[],[]],
      2:[[boards(.95,.48,2.7,'doorGreen',{fanlight:true}),boards(3.45,.48,2.7,'doorGreen',{fanlight:true})],along([1,3.6],.43,4.5,5.85,{grid:[3,4]}),
        [w(.95,.42,6.25,8.4,{balcony:'iron',rail:[.08,5]}),w(3.35,.42,6.25,8.4)]],
      3:[[],[],[]],4:[[boards(1.6,.36,2.25,'doorGreen',{fanlight:true})],[w(1.35,.42,4.3,5.7,{grid:[3,4]})],[w(1.35,.42,7.1,8.4,{grid:[3,4]})]],5:[[],[],[]]},
    look:{wall:'limeSand',band:'limeCream',wide:.16},
    draw:({kit,wall,y,detail})=>{
      for(const k of [3,4]) { const f=wall(k),a=k===3 ? .02 : 0;kit.material='limeCream';f.block(a,f.l,y+8.95,y+9.2,0,.2);kit.material='tile';f.block(a,f.l,y+9.2,y+9.32,0,.36); }
      gabled(kit,wall(2),{c:2.45,half:1.85,low:y+8.95,spring:y+10.8,ridge:y+12,back:-5.7,kneel:-3.4},'limeSand',detail);
      // The eave runs out over the whole balcony, plastered underneath.
      const f=wall(2),up=f.at(0,1,0).sub(f.at(0,0,0)),lip=.95;kit.material='tile';kit.quad(f.at(0,y+9.12,0),f.at(f.l,y+9.12,0),f.at(f.l,y+8.95,lip),f.at(0,y+8.95,lip),up);
      kit.material='limeCream';kit.quad(f.at(0,y+8.72,0),f.at(f.l,y+8.72,0),f.at(f.l,y+8.87,lip),f.at(0,y+8.87,lip),up.clone().negate());f.block(0,f.l,y+8.85,y+8.96,lip-.04,lip);
      kit.material='glass';f.panel(1.85,3.05,y+9.75,y+10.75,-.03);kit.material='white';if(!detail) for(const u of [1.85,2.45,3.05]) f.block(u-.03,u+.03,y+9.75,y+10.75,-.03,.02);
    }}),
  // 5787, nº 48-50. Pink, shutter boxes over the windows, a rail on the cornice before the attic.
  1375398792:()=>({floors:[3.4,3.2,2.85],
    rows:{0:[[],[],[w(3,.42,7.4,8.7)]],1:[[],[],[]],
      2:[[d(1.68,.42,2.1,{colour:'timberDark',glazed:true}),w(2.6,.22,1.55,2,{pane:'plain'}),boards(3.5,.4,2.1,'doorRed')],along([1.68,3.5],.41,4.3,5.55),[roll(1.65,.41,7.4,8.7,.85),w(3.52,.41,7.4,8.7)]],3:[[],[],[]]},
    look:{wall:'rose',band:'white',wide:.15},
    draw:({kit,wall,y,detail})=>{ const f=wall(2);kit.material='tile';f.block(0,f.l,y+9.45,y+9.6,-.1,.3);rail(f,.05,f.l-.05,y+9.6,.02,detail,.9);
      const up=f.at(0,1,0).sub(f.at(0,0,0)),low=y+9.47,top=y+11.4;kit.material='rose';f.panel(0,f.l,low,top,-1.14);
      kit.material='tile';kit.quad(f.at(0,top+.08,-1.3),f.at(f.l,top+.08,-1.3),f.at(f.l,top-.08,-.7),f.at(0,top-.08,-.7),up);kit.material='white';kit.quad(f.at(0,top-.02,-1.14),f.at(f.l,top-.02,-1.14),f.at(f.l,top-.14,-.7),f.at(0,top-.14,-.7),up.clone().negate());f.block(0,f.l,top-.16,top-.07,-.73,-.7);
      for(const u of [1.35,3.2]) { kit.material='white';f.block(u-.5,u+.5,low,low+1.72,-1.14,-1.1);kit.material='glass';f.panel(u-.4,u+.4,low+.1,low+1.62,-1.09);kit.material='white';if(!detail) f.block(u-.03,u+.03,low+.1,low+1.62,-1.09,-1.06); } }}),
  // 5712, nº 46. White, green sashes in broad stone, the balcony round the second floor.
  963484082:()=>({floors:[3.05,3.1,3.6],
    rows:{0:[[],[],[w(2,.45,6.95,8.2),w(4.5,.45,6.95,8.2)]],1:[[],[],[]],
      2:[[boards(1.13,.45,2.1,'ironGreen'),w(3.96,.4,1,2.05,{frame:'white'})],along([1.14,3.92],.47,3.6,5.2,{grid:[2,3]}),
        [w(1.25,.46,6.2,8.4,{grid:[2,3],balcony:'iron',rail:[.05,5.2]}),w(3.88,.46,6.2,8.4,{grid:[2,3]})]],
      3:[[],[w(3.2,.4,4.35,5.8)],[w(2.3,.42,7.6,8.9),w(4.5,.42,6.7,8.8,{balcony:'iron',rail:[3.8,5.2]})]]},
    look:{wall:'white',band:'limeTan',wide:.18}}),
  // 5670, nº 42. White, a rail across the top floor, a round light by the corner, plain stone between the windows one over another.
  1523940335:()=>({floors:[3.1,2.65,2.55,3.2],
    rows:{0:[[d(5.2,.42,2.3,{colour:'white',glazed:true})],along([2.7,5.13],.47,3.95,5.25),along([2.7,5.13],.47,6.5,7.95),
      [w(1.1,.5,8.35,10.45,{balcony:'iron',rail:[.05,7.05]}),w(4.8,.5,8.35,10.45)]],
      3:[undefined,[],[boards(4.8,.4,8.2,'timberDark',{y0:6.4,surveyedEntry:false})],[w(2.2,.38,9.75,11),w(5.7,.38,9.75,11.2)]]},
    look:{wall:'white',band:'limeTan',wide:.16,frame:'white'},
    draw:({wall,y,detail})=>{
      const f=wall(0);f.kit.material='limeTan';for(const u of [2.7,5.13]) f.block(u-.62,u+.62,y+5.42,y+6.34,0,.035);
      const n=detail ? 8 : 18,at=(i:number,s:number,by:number)=>f.at(1.05+Math.cos(2*Math.PI*i/n)*s,y+5.35+Math.sin(2*Math.PI*i/n)*s,by);
      for(let i=0;i<n;i++) { f.kit.material='glass';f.kit.tri(f.at(1.05,y+5.35,.012),at(i,.17,.012),at(i+1,.17,.012),f.out);f.kit.material='limeTan';f.kit.quad(at(i,.17,.05),at(i+1,.17,.05),at(i+1,.27,.05),at(i,.27,.05),f.out); }
    }}),
  // 6118, nº 36. Taller than its neighbours, brown render in broad panels, shutters let down.
  191499371:()=>({floors:[3.1,2.9,2.8,3.1,3.2],
    rows:{0:[[roll(1.7,.5,1.15,2.4,.95),d(3.6,.38,2.4,{colour:'timber',fanlight:true})],[roll(1.4,.44,4.25,5.5,.9),roll(3.05,.44,4.25,5.5,.95)],[roll(1.4,.44,7.15,8.4,.6),roll(3.05,.44,7.15,8.4,.7)],
      [w(1.35,.42,8.85,10.75,{balcony:'iron',rail:[.05,4.4]}),w(3.05,.42,8.85,10.75)],[roll(1.35,.42,12.35,13.7,.9),roll(3.05,.42,12.35,13.7,.9)]]},
    look:{wall:'limeRose',band:'limeRose',wide:.05},
    draw:({wall,y,detail})=>{ if(detail>1) return;const f=wall(0);f.kit.material='limeWarm';for(const v of [3.2,6.1]) f.block(0,f.l,y+v-.02,y+v+.02,0,.012); }}),
  // 5486, nº 32-34. White with small panes, the balcony across the top floor.
  534380813:()=>({floors:[3.9,3.05,2.6,2.95],
    rows:{0:[[boards(1.16,.5,2.65,'timber'),roll(3.95,.55,.05,2.6,.55)],along([1.15,3.95],.46,5,6.5,{grid:[4,5]}),along([1.15,3.95],.46,8,9.4,{grid:[4,5]}),
      [w(1.34,.46,9.6,11.8,{grid:[4,4],balcony:'iron',rail:[.05,6.45]}),w(4,.46,9.6,11.8,{grid:[4,4]})]]},
    look:{wall:'white',band:'limeTan',wide:.16}}),
  // 5522, nº 28-30. Unpainted old plaster over tall stone frames, two lights to each of four floors, two in the attic.
  1938512182:()=>({floors:[2.9,2.95,3.05,2.75,2.44,1.8],
    rows:{0:[[boards(2.3,.52,2.75,'limeSmoke'),boards(5.15,.44,2.75,'timber')],along([2.36,5.25],.5,3.05,4.7,{grid:[4,3],frame:'doorRed'}),along([2.36,5.25],.5,6.2,7.65,{grid:[4,4]}),
      [roll(2.36,.5,9.05,10.6,.95),roll(5.25,.5,9.05,10.6,.95)],along([2.36,5.25],.46,12.15,13.65,{grid:[4,3],frame:'timberDark'})]},
    look:{wall:'limeCream',band:'limeTan',wide:.17,frame:'white'},
    draw:({wall,y})=>{ const f=wall(0);f.kit.material='timberDark';f.block(0,f.l,y+13.82,y+14.02,0,.3);
      f.kit.material='doorRed';for(const [u,half] of [[2.3,.52],[5.15,.44]]) f.block(u-half,u+half,y+2.12,y+2.75,-.12,-.03); }}),
  // 1911. The long white house over the forecourt: a balcony before four of its six upper windows, bellied grilles below.
  824747438:()=>{ const bays=[1.3,3.6,5.95,8.3,10.6,12.9];return {floors:[3,3.3,4.05],
    rows:{0:[[],[w(15.3,.4,3.7,5.4,{frame:'timberDark'})],[]],
      1:[undefined,bays.map(u=>w(u,.45,3.45,5.05)),bays.map((u,i)=>i<4 ? w(u,.45,6.35,8.4,{pane:'casement',...(i===0 ? {balcony:'iron' as const,rail:[.05,9.4] as const} : {})}) : w(u,.45,7.2,8.4))],
      2:[[],along([2.2,5.4,8.6],.45,3.9,5.3),along([2.2,5.4,8.6,11.8],.45,7.1,8.4)],3:[[],[],along([2.6,5.9,9.2],.42,6.9,7.9)]},
    look:{wall:'white',band:'limeTan',wide:.15,frame:'dark'},
    draw:({wall,y,detail})=>{ if(detail>1) return;const f=wall(1);f.kit.material='iron';
      for(const u of bays) { const n=detail ? 3 : 6;for(let i=0;i<=n;i++) { const v=u-.42+.84*i/n;f.block(v-.012,v+.012,y+4.1,y+5.05,.05,.08);f.block(v-.012,v+.012,y+3.4,y+4.1,.2,.23);f.block(v-.012,v+.012,y+4.08,y+4.11,.05,.23);f.block(v-.012,v+.012,y+3.4,y+3.43,0,.23); }
        for(const [h,b] of [[3.75,.23],[4.6,.08]]) f.block(u-.44,u+.44,y+h,y+h+.03,b-.03,b); } }}; },
  // 4584. The tall house beside the church: three broad lights over a thin ledge at the top, two small ones below.
  570268031:()=>({floors:[3.6,3.7,4.4,4.05],
    rows:{0:[undefined,undefined,along([1.5,3.2],.34,7.75,9.4),[w(1,.52,12.3,14.5,{grid:[2,3]}),w(2.42,.42,11.9,14.5,{grid:[2,3]}),w(3.85,.52,12.3,14.5,{grid:[2,3]})]],1:[undefined,undefined,[],[]],4:[[],[],[],[]]},
    look:{wall:'white',band:'limeCream',wide:.12},
    draw:({wall,y,detail})=>{ const f=wall(0);f.kit.material='limeOld';f.block(0,f.l,y+11.6,y+11.78,0,.35);rail(f,1.9,2.95,y+11.78,.33,detail,.8); }}),
};

export const justa508Seeds=Object.keys(sheets).map(Number);
export const justa508=(h:House,look:Look):Look=>{
  const own=sheets[h.seed];
  if(!own || h.front || !h.lidar) return look;
  return {...dress(h,look,sheet(h,own(h))),seam:undefined,parapet:undefined};
};
