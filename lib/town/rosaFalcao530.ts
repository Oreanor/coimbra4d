import type { House, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, type Front } from './castro479.ts';
import { roll, w } from './flores483.ts';
import { plan } from './surveyKit.ts';
import { door, each, french, pane, sheet, shop, type Wall } from './vieira523.ts';

// Rua Dr. Rosa Falcão from Rua João de Ruão to Rua João Machado, 2026 (ticket 530).
// Fronts off the Street View of June and September 2026, laid on the walls by the corners of the houses; roofs off the laser of 2024.
// See dossiers/today/rua-rosa-falcao/round-530.md. Heights are over the sea, metres along a wall from its left end.

/** What each roof was before, so that a later survey is never overwritten. */
const was=(h:House,eaves?:number)=>h.lidar?.eaves===eaves && !h.front && !h.lidar?.compound && !h.lidar?.parts;
type Tilt=readonly [y:number,along:number,into:number];
const planes=(r:P[],list:readonly Tilt[]):RoofPlane[]=>{ const p=plan(r); return list.map(([y,along,into])=>p.pitch(y,into,along)); };
const flat=(y:number):RoofPlane=>[0,0,y];

export const rosaFalcao530House=(h:House):House=>{
  const r=h.outline; if(!r) return h;
  switch(h.seed) {
    // 1835. No tiled house but a block of concrete: a terrace behind the cornice, a floor set back, plant rooms on its left half.
    case 1061458389: {
      if(!was(h,36.9) || r.length!==4) return h;
      const p=plan(r);
      return {...h,lidar:{eaves:35.6,ridge:41.6,compound:{finish:'gravel',slopes:[flat(35.6)],groups:[[0]],
        caps:[{ring:p.box(.05,17.2,3,12.7),plane:flat(38.8)},{ring:p.box(.1,8,4.3,12.7),plane:flat(41.6)}]}}};
    }
    // 1670. A ridge along the street; the eaves are broken by raised roofs over the middle of the front and over the corners of the side.
    case 2035400376: {
      if(!was(h,34.4) || r.length!==4) return h;
      const p=plan(r), [middle]=planes(r,[[35.4,0,.25]]);
      return {...h,lidar:{eaves:33.2,ridge:36.4,compound:{slopes:planes(r,[[33.2,0,.43],[39.55,0,-.45]]),groups:[[0,1]],
        caps:[{ring:p.box(4.4,11.4,.05,4.5),plane:middle,finish:'tile'},{ring:p.box(6,11.7,9.6,13.7),plane:flat(36.1),finish:'tile'},
          {ring:p.box(.1,1.5,.1,3.2),plane:flat(34.9),finish:'tile'},{ring:p.box(.25,1.6,10.8,13.65),plane:flat(34.9),finish:'tile'}]}}};
    }
    // 3639. Two storeys as high as three beside it, and a passage a storey high against nº 10.
    case 468992727: {
      if(!was(h) || r.length!==6) return h;
      const p=plan(r), a=p.at(2.8,0), main=[a,r[1],r[2],r[3],r[4]], low=[r[0],a,r[4],r[5]];
      return {...h,lidar:{eaves:24.1,ridge:33.2,parts:[
        {ring:main,edges:[0,1,2,3,-1],eaves:31,ridge:33.2,planes:planes(main,[[31,.44,0],[35.4,-.45,0],[31,0,.9]]),storeys:[4.88,5.15]},
        {ring:low,edges:[0,-1,4,5],eaves:24.1,ridge:24.1,finish:'gravel',storeys:[3.13]}]}};
    }
    // 8308. A shop with a terrace on it before a taller back.
    case 258574304: {
      if(!was(h) || r.length!==4) return h;
      const p=plan(r), a=p.at(.5,2.7), b=p.at(4.8,2.7);
      return {...h,lidar:{eaves:24.75,ridge:28.15,parts:[
        {ring:[r[0],r[1],b,a],edges:[0,1,-1,3],eaves:24.75,ridge:24.75,finish:'gravel',storeys:[3.8]},
        {ring:[a,b,r[2],r[3]],edges:[-1,1,2,3],eaves:28.15,ridge:28.15,finish:'gravel'}]}};
    }
    // 8118. The covered yard behind the shutter.
    case 595149234: return was(h) ? {...h,floors:1,lidar:{eaves:24.2,ridge:24.2,compound:{finish:'gravel',slopes:[flat(24.2)],groups:[[0]]}}} : h;
    // 3642. A hipped roof round the corner, with a lower wing in the yard.
    case 1389216709: return was(h,29.8) && r.length===7 ? {...h,lidar:{eaves:29.4,ridge:32.2,compound:{
      slopes:planes(r,[[29.4,-.034,.559],[34.43,-.469,-.122],[29.57,.503,.166],[28,-.07,.333],[34.18,0,-.456]]),groups:[[0,1,2],[3,4]]}}} : h;
    // 2830. Two flat roofs, the one by the lane higher.
    case 485749722: return was(h,25.6) ? {...h,lidar:{eaves:25.95,ridge:28,compound:{finish:'gravel',slopes:[flat(25.95)],groups:[[0]],
      caps:[{ring:plan(r).box(.05,13.65,.05,4.3),plane:flat(28)}]}}} : h;
    // 175. Its long gable is covered in pale sheet, not in tiles.
    case 825814861: return was(h,27.65) && h.lidar?.planes ? {...h,lidar:{eaves:27.65,ridge:32.32,compound:{finish:'white',slopes:h.lidar.planes,groups:[[0,1]]}}} : h;
  }
  return h;
};

type Draw={kit:MeshKit;f:Wall;v:(sea:number)=>number;detail:number;side:(k:number)=>Wall};
const between=(a:number,b:number,top:number)=>shop((a+b)/2,(b-a)/2,top);
const open=(a:number,b:number,top:number):Hole=>({u:(a+b)/2,half:(b-a)/2,y0:-99,y1:top,pane:'dark',own:true});
/** Iron bars on a slab, from a to b. */
const rail=(kit:MeshKit,f:Wall,a:number,b:number,y:number,at:number,detail:number,high=.9,of='iron',step=.14)=>{
  kit.material=of; for(const t of [.05,high-.05]) f.block(a,b,y+t,y+t+.05,at-.03,at+.02);
  const n=Math.max(1,Math.round((b-a)/(detail>1 ? .8 : detail ? .35 : step)));
  for(let i=0;i<=n;i++) f.block(a+(b-a-.02)*i/n,a+(b-a-.02)*i/n+.02,y+.05,y+high,at-.01,at+.01);
};

const plain:Record<number,Hole[]>={1:[],2:[],3:[]};
const fronts:Record<number,(h:House)=>Front>={
  // 1835. Raw concrete: three bands of glass between fins under a deep cornice, shops and a row of high lights below.
  1061458389:h=>sheet(h,[25.5,28.25,31.2,35.6],{0:[between(.55,2.8,22.9),between(3.25,9.1,22.9),between(9.25,15.1,22.9)],...plain},{wall:'limeSmoke',band:'limeSmoke',wide:0},({kit,f,v,detail})=>{
    kit.material='glass'; for(const [a,b] of [[.55,2.8],[3.3,6.05],[6.2,8.95],[9.1,11.85],[12,14.8],[15,16.85]]) f.panel(a,b,v(24.12),v(24.76),.012);
    const from=.42, to=16.9, n=19, step=(to-from)/n;
    for(const [y0,y1] of [[25.65,27.72],[28.5,30.4],[31.5,33.05]]) {
      kit.material='glass'; f.panel(from,to,v(y0),v(y1),.012);
      kit.material='white'; if(detail<2) for(const y of [y0,y0+(y1-y0)*.27,y1-.07]) f.block(from,to,v(y),v(y)+.06,0,.05);
      for(let i=0;i<=n;i++) { const u=from+i*step; kit.material='limeAsh'; f.block(u-.05,u+.05,v(y0),v(y1),0,.36); }
    }
    kit.material='limeSmoke';
    for(const [y0,y1,d] of [[24.95,25.5,.42],[27.8,28.35,.36],[30.8,31.25,.36],[33.3,33.6,.3]]) f.block(.03,f.l-.03,v(y0),v(y1),0,d);
    for(const [a,b,top] of [[0,.42,35.7],[f.l-.45,f.l,35.7],[2.83,3.22,24.95],[15.12,15.45,24.95]]) f.block(a,b,v(20.4),v(top),0,.42);
    // The wall round the terrace and the cornice before it.
    f.slab(0,f.l,v(35.55),v(36.45),-.25,0); f.block(-.05,f.l+.05,v(35.75),v(36.45),0,.95);
  }),
  // 2070, nº 26. Yellow between grey piers, five bays the same on both sides of the middle.
  968400314:h=>sheet(h,[24.8,28.9,32.6,35.4],{0:[between(.6,1.55,23.35),door(5.15,1.25,23.35,{glazed:true,colour:'dark'}),between(7.45,10.3,23.35),between(12.2,13.15,23.35),
    ...[[26.17,27.73],[30.2,31.27],[33.77,34.74]].flatMap(([a,b],i)=>[[1.05,.5],[4.85,.8],[8.92,.8],[12.7,.5]].map(([u,half])=>w(u,half,a,b,{frame:i ? 'white' : 'slate',grid:[half>.6 ? 4 : 2,i ? 1 : 2]})))],1:[]},
    {wall:'limeLemon',band:'limeLemon',wide:0},({kit,f,v})=>{
      kit.material='limeSmoke'; for(const [a,b] of [[0,.2],[1.95,2.85],[10.9,11.8],[f.l-.22,f.l]]) f.block(a,b,v(21.3),v(35.3),0,.06);
      kit.material='stoneOld'; for(const y of [26.17,30.2,33.77]) for(const [a,b] of [[.35,1.75],[3.85,5.85],[7.92,9.92],[12,13.4]]) f.block(a,b,v(y)-.14,v(y),0,.16);
      for(const [a,b] of [[0,.6],[1.55,3.9],[6.4,7.45],[10.3,12.2],[13.15,f.l]]) f.block(a,b,v(20.4),v(21.35),0,.09);
      kit.material='limeSmoke'; f.block(0,f.l,v(35.2),v(35.4),0,.5);
    }),
  // 6862. A grey garage with two roller shutters, a wall before its flat roof.
  1640086213:h=>sheet(h,[25.2,28.2],{0:[roll(2.8,1.17,-99,24.27,1,{rollerFinish:'slateDark'}),roll(6.05,1.13,-99,24.27,1,{rollerFinish:'slateDark'}),
    ...each([2.75,6],u=>w(u,1.1,26.17,27.42,{frame:'white',grid:[4,3]}))],...plain},{wall:'limeGrey',band:'limeGrey',wide:0},({kit,f,v})=>{
      kit.material='limeSmoke'; for(const [a,b] of [[1.6,4.05],[4.9,7.25]]) f.block(a,b,v(24.27),v(24.65),0,.3);
      f.block(0,f.l,v(28.15),v(28.4),0,.2); f.slab(0,f.l,v(28.2),v(29),-.22,.02);
      kit.material='stoneOld'; for(const u of [2.75,6]) f.block(u-1.25,u+1.25,v(26.03),v(26.17),0,.14);
      kit.material='ironWhite'; f.block(4.3,4.42,v(20.8),v(28.1),.03,.14);
    }),
  // 1670, the corner of Rua Dr. Manuel Rodrigues. Cream between white piers, stone round every light, balconies on the narrow side.
  2035400376:h=>{
    const G={frame:'white',grid:[2,4] as const}, F={frame:'white',grid:[4,4] as const};
    const us=[3.7,6.25,8,10.6,15];
    return sheet(h,[25.1,29.2,33.2],{
      0:[between(3.75,4.8,24.35),between(5.8,8.5,24.35),open(9.5,10.7,24.35),open(12.7,15.55,24.1),...each(us,u=>w(u,.5,26,27.75,{...G,rise:.14})),...each(us,u=>w(u,.5,29.7,31.05,G))],
      3:[between(1.8,3.5,24.35),between(5.5,8,24.35),between(10.15,11.85,24.35),
        french(2.65,.82,25.1,27.8,1.2,4.1,{...F,rise:.14}),french(11,.82,25.1,27.8,9.55,12.45,{...F,rise:.14}),...each([5.55,8],u=>w(u,.47,26,27.75,{...G,rise:.14})),
        french(2.65,.82,29.25,31.1,1.3,4,F),french(11,.82,29.25,31.1,9.65,12.35,F),...each([5.55,8],u=>w(u,.47,29.7,31.05,G))],1:[]},
      {wall:'limeCream',band:'stone',wide:.17,balconyBase:'stone'},({kit,f,v,side,detail})=>{
        const g=side(3);
        kit.material='limeFaint'; for(const [a,b] of [[0,.6],[16.05,f.l]]) f.block(a,b,v(20.3),v(33.1),0,.1); f.block(13.4,14,v(24.8),v(33.1),0,.08);
        for(const [a,b] of [[0,.6],[g.l-.6,g.l]]) g.block(a,b,v(20.3),v(33.1),0,.1);
        // The frame of the two gates, then the brackets of the balconies.
        kit.material='stone'; f.block(9.2,15.95,v(24.4),v(24.75),0,.2); for(const [a,b] of [[9.2,9.5],[10.7,11],[12.4,12.7],[15.55,15.9]]) f.block(a,b,v(20.3),v(24.4),0,.14);
        if(detail<2) for(const u of [2.65,11]) for(const y of [25.1,29.25]) for(const s of [-1,1]) for(const [t,d] of [[.14,.45],[.3,.3],[.42,.16]]) g.block(u+s*1.05-.12,u+s*1.05+.12,v(y)-t-.16,v(y)-t,0,d);
        // The small lights right under the raised roofs, and the lip of tiles along the side.
        for(const [u,half] of [[2.65,.4],[5.55,.42],[8,.42],[11,.4]]) pane(kit,g,u,half,v(32.45),v(33.35),.02);
        kit.material='tile'; for(const [a,b,y] of [[0,2.05,33.35],[3.2,4.5,33.35],[9.2,10.4,33.35],[11.6,g.l,33.35]]) g.block(a,b,v(y),v(y)+.13,0,.4);
      }); },
  // 1337, nº 10–12. Flats of the sixties, brown, white frames and closed shutters behind balconies with solid ends.
  2098117437:h=>{
    const S={frame:'white',rollerDrop:.78,rollerFinish:'white'}, doors:[number,number][]=[[4.55,.4],[5.85,.75],[12.8,.4],[14.05,.7],[16,.75],[17.25,.4]];
    return sheet(h,[25.15,28.25,30.95],{0:[between(1.1,3.1,23.95),between(3.85,6.9,23.95),between(7.6,9.3,23.95),door(11.45,.5,23.8,{glazed:true,colour:'timberDark'}),door(12.55,.42,23.8,{colour:'timberDark'}),between(14.3,16.5,23.95),open(16.65,18,23.95),
      ...each([2,9.4],u=>w(u,.72,26.2,27.4,{pane:'plain',...S})),...each([2,9.4],u=>w(u,.72,29.35,30.5,{pane:'plain',...S})),
      ...[25.25,28.35].flatMap(y=>doors.map(([u,half])=>w(u,half,y,y+2.13,{pane:'plain',...S})))],1:[],4:[]},
      {wall:'limeWarm',band:'white',wide:.1},({kit,f,v,detail})=>{
        kit.material='white'; f.block(0,f.l,v(24.03),v(24.3),0,.09); f.block(0,f.l,v(30.65),v(30.95),0,.28); f.block(0,.35,v(24.3),v(30.7),0,.07);
        for(const y of [25.2,28.3]) for(const [a,b,solid] of [[3.75,7.3,undefined],[10.6,17.8,[12.7,15.1]]] as const) {
          kit.material='limeWarm'; f.block(a,b,v(y)-.3,v(y)+.04,0,.95); for(const u of [a,b-.12]) f.block(u,u+.12,v(y),v(y)+.95,0,.95);
          if(solid) { f.block(solid[0],solid[1],v(y),v(y)+.95,.85,.95); f.block(13.85,13.95,v(y),v(y)+1.6,0,.9); }
          for(const [p,q] of solid ? [[a+.12,solid[0]],[solid[1],b-.12]] : [[a+.12,b-.12]]) rail(kit,f,p,q,v(y)+.04,.88,detail,.92,'ironWhite');
        }
        kit.material='cobalt'; for(const u of [14.2,15.35,16.5,17.95]) f.block(u,u+.1,v(20.5),v(24),0,.06); f.block(14.2,18.05,v(23.2),v(23.3),0,.06);
        kit.material='white'; f.block(.42,.52,v(20.6),v(30.7),.03,.13);
      }); },
  // 3639, nº 8. Ochre fields between white piers over a grey foot, a balcony in the middle bay, a crest on the cornice.
  468992727:h=>sheet(h,[25.85,31],{0:[door(.92,.45,23.2,{glazed:true,colour:'timberDark'}),door(2.2,.4,23.2,{colour:'timberDark'}),
    door(4.27,.62,24.6,{glazed:true,colour:'timberDark'}),shop(7.3,1.3,24.6),door(10.15,.58,24.6,{glazed:true,colour:'timberDark'}),
    ...each([4.27,10.15],u=>w(u,.58,26.9,28.4,{frame:'timberDark',grid:[2,3]})),french(7.3,.5,25.9,28.35,5.95,8.65,{frame:'timberDark',grid:[2,4]})],3:[],5:[]},
    {wall:'limeHoney',band:'timberDark',wide:.07,balconyBase:'limeFaint'},({kit,f,v,detail})=>{
      kit.material='limeFaint';
      for(const [a,b] of [[2.82,3.5],[5.15,5.85],[8.8,9.5],[11.37,12.07]]) f.block(a,b,v(22),v(29.7),0,.16);
      f.block(2.82,12.07,v(24.62),v(24.85),0,.12); f.block(3.5,5.15,v(26.45),v(26.62),0,.1); f.block(9.5,11.37,v(26.45),v(26.62),0,.1);
      for(const [a,b] of [[3.72,4.93],[9.72,11.15]]) for(const [p,q,y0,y1] of [[a,b,25.25,25.33],[a,b,26.18,26.26],[a,a+.08,25.25,26.26],[b-.08,b,25.25,26.26]]) f.block(p,q,v(y0),v(y1),0,.05);
      kit.material='azulejoBlue'; if(detail<2) for(const u of [4.27,7.3,10.15]) f.block(u-.6,u+.6,v(29.05),v(29.38),0,.03);
      kit.material='limeSmoke'; for(const [a,b] of [[0,.45],[1.38,1.83],[2.72,3.6],[5.05,5.95],[8.7,9.55],[11.27,12.07]]) f.block(a,b,v(20.4),v(22),0,a>2.6 ? .22 : .05);
      kit.material='limeFaint'; f.slab(2.82,12.07,v(30.9),v(31.85),-.3,.04); f.block(2.82,12.07,v(29.7),v(30),0,.24); f.block(2.75,12.09,v(30.55),v(30.8),0,.4);
      f.block(0,2.8,v(23.9),v(24.17),0,.1);
      // Pedestals at the ends and over the piers, urns on the outer two, scrolls between the middle ones.
      for(const [u,top] of [[3.16,32.3],[5.5,32.4],[9.15,32.4],[11.72,32.3]]) f.slab(u-.3,u+.3,v(31.85),v(top),-.32,.08);
      for(const u of [3.16,11.72]) for(const [half,y0,y1] of [[.12,32.3,32.4],[.24,32.4,32.7],[.14,32.7,32.85]]) f.slab(u-half,u+half,v(y0),v(y1),-.12-half,-.12+half);
      if(detail<2) for(const [a,b,top] of [[5.8,6.5,32.1],[6.5,6.95,32.35],[6.95,7.7,32.6],[7.7,8.15,32.35],[8.15,8.85,32.1]]) f.slab(a,b,v(31.85),v(top),-.2,0);
    },{parts:'front'}),
  // 8308. One wide shop light in a white wall, a balustrade of stone round the terrace.
  258574304:h=>sheet(h,[24.75],{0:[between(.85,4.35,23.95)],3:[]},{wall:'limeAsh',band:'limeAsh',wide:0},({kit,f,v,detail})=>{
    kit.material='slate'; for(const u of [.85,3.3,4.29]) f.block(u,u+.06,v(20.7),v(23.95),0,.05);
    kit.material='stoneOld'; f.block(0,f.l,v(24.62),v(24.85),0,.16); f.slab(0,f.l,v(25.5),v(25.65),-.2,.06);
    for(const u of [0,f.l-.3]) f.slab(u,u+.3,v(24.75),v(25.6),-.22,.04);
    const n=detail>1 ? 6 : 17; for(let i=0;i<n;i++) { const u=.42+(f.l-.9)*i/(n-1); f.slab(u-.06,u+.06,v(24.85),v(25.5),-.14,0); }
  },{parts:'front'}),
  // 8118. A dark ribbed shutter from wall to wall.
  595149234:h=>sheet(h,[24.2],{0:[open(.28,4.92,24.15)],...plain},{wall:'limeAsh',band:'limeAsh',wide:0},({kit,f,v,detail})=>{
    kit.material='graniteDark'; f.block(.28,4.92,v(20.6),v(24.15),-.02,.02);
    kit.material='slateDark'; const n=detail>1 ? 0 : detail ? 11 : 32; for(let i=0;i<n;i++) f.block(.28,4.92,v(20.85)+i*3.3/n,v(20.85)+(i+.5)*3.3/n,.02,.06);
    kit.material='iron'; f.block(4.88,4.96,v(20.6),v(24.25),0,.08); f.block(.2,4.96,v(24.15),v(24.25),0,.08);
  }),
  // 3642, the corner of Rua João Machado. White, frames of carved stone, a dark band between the storeys, a balcony on the cut corner.
  1389216709:h=>{
    const D={frame:'slate',pane:'plain' as const};
    return sheet(h,[25,29.4],{
      0:[door(3.68,.5,23.95,{glazed:true,colour:'slate'}),w(1.2,.5,26.42,28.15,D),w(6.2,.5,26.42,28.15,D)],
      1:[w(.5,.27,22,23.95,D),w(1.55,.55,22,23.95,D),w(2.7,.38,22,23.95,D),w(1.7,.5,25.35,28,D)],
      2:[door(4.8,.98,23.8,{glazed:true,colour:'slate'}),door(7.92,.48,23.8,{colour:'slate'}),w(4.78,.5,26.3,28.05,D),w(8,.52,26.3,28.05,D)],3:[],5:[],6:[]},
      {wall:'white',band:'stoneOld',wide:.2},({kit,side,v,detail})=>{
        const s=[0,1,2].map(side);
        for(const [k,g] of s.entries()) {
          kit.material='slate'; if(k!==1) g.block(k ? 0 : .4,g.l,v(25.05),v(25.28),0,.02);
          kit.material='limeGrey'; for(const [a,b] of ([[[0,3.1],[4.26,g.l]],[[0,g.l]],[[0,3.75],[5.85,7.35],[8.45,g.l]]] as const)[k]) g.block(a,b,v(20.4),v(21.55),0,.04);
          kit.material='white'; g.block(0,g.l,v(28.95),v(29.3),0,.25);
        }
        // Carved sills and the small crowns over the upper windows.
        kit.material='stoneOld'; if(detail<2) for(const [g,us] of [[s[0],[1.2,6.2]],[s[1],[1.7]],[s[2],[4.78,8]]] as const) for(const u of us) {
          if(g!==s[1]) { g.block(u-.72,u+.72,v(26.1),v(26.24),0,.13); g.block(u-.4,u+.4,v(26),v(26.1),0,.09); }
          g.block(u-.42,u+.42,v(28.3),v(28.42),0,.12); g.block(u-.2,u+.2,v(28.42),v(28.55),0,.1);
        }
        s[1].block(.05,3.15,v(25.05),v(25.33),0,.7); for(const u of [.3,2.7]) s[1].block(u,u+.22,v(24.6),v(25.05),0,.45);
        s[1].block(.05,3.15,v(26.15),v(26.3),.55,.72); for(const u of [.05,2.95]) s[1].block(u,u+.2,v(25.33),v(26.3),.5,.7);
        const n=detail ? 5 : 11; for(let i=0;i<n;i++) { const u=.4+2.35*i/(n-1); s[1].block(u-.05,u+.05,v(25.33),v(26.15),.56,.68); }
        // A panel of painted tiles without its legend.
        s[2].block(1.45,2.2,v(26.75),v(28),0,.06); kit.material='azulejo'; s[2].block(1.58,2.07,v(26.9),v(27.75),.06,.075);
      }); },
};
export const rosaFalcao530Seeds=Object.keys(fronts).map(Number);
export const rosaFalcao530=(h:House,look:Look):Look=>{
  const front=fronts[h.seed];
  // A tiled house keeps the measured roof it had; the others must carry the roof above.
  if(!front || h.front || !h.outline || ![968400314,1640086213,2098117437].includes(h.seed) && !h.lidar?.compound && !h.lidar?.parts) return look;
  const all=dress(h,look,front(h));
  // Shop lights and gates end on the pavement: only the doors have a step.
  const own:Look={...all,seam:undefined,parapet:undefined,seenDoors:'pavement',holes:(s,i,l)=>{ const row=all.holes(s,i,l); return i || s.edge===undefined ? row : row.map(o=>o.pane==='door' || o.y0>.06 ? o : {...o,y0:.06}); }};
  if(h.seed!==468992727) return own;
  // The street wall of nº 8 is in two parts: the passage takes its own two doors, the house what lies beyond them.
  const cut=2.8, whole=Math.hypot(h.outline[1][0]-h.outline[0][0],h.outline[1][1]-h.outline[0][1]);
  return {...own,holes:(s,i,l)=>{
    const row=own.holes(s,i,l); if(s.edge!==0 || l>whole-1) return row;
    const main=l>5; return row.filter(o=>o.u+l/2>cut===main).map(o=>!main ? o : {...o,u:o.u-cut,...(o.rail && {rail:[o.rail[0]+(whole-l)/2-cut,o.rail[1]+(whole-l)/2-cut] as [number,number]})});
  }};
};
