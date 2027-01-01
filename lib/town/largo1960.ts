import type { House } from './city.ts';
import type { Look } from './houses.ts';
import { dress, type Front } from './castro479.ts';
import { d, roll, w } from './flores483.ts';
import { largoPlot } from './largoPortagem.ts';

// Largo da Portagem, its east side in 1960: the corner block with the savings bank below and the boarding house above (№1035), and the house with five round-headed
// windows beside it (№2014) and the next one, of three storeys then, all measured off the photograph delcampe-2315698021 and checked by delcampe-301100906; the colour of the corner is that of the card
// delcampe-2279678815, not later than 1965. All three were rebuilt in the 1970s. Dossier: sites/coimbra-timeline/dossiers/year-1960/largo-da-portagem-houses.md.
// Metres along a wall from its left end, heights over the floor of the storey. Shop names and boards are left out.
const CORNER=1660006644, ARCHED=145862614, LOW=745671080;
const west=[2.14,4.5,7.34,9.51,11.47,14.27,16.7,19.3], south=[1.4,4.14,6.56,9.71], five=[1.92,4.24,6.54,8.95,11.3], low=[1.35,3.5,5.65,7.85,10.1];
/** Half of the corner's wall to the square: the ends of a balcony are counted from the middle of a wall, the windows from its left end. */
const MID=10.46;
const grille={pane:'door',surveyedEntry:true,colour:'iron',grille:'grid',rise:.5,y0:0,y1:3.05,half:.54} as const;
const first=(u:number)=>w(u,.53,.95,2.95,{rise:.14,grid:[2,3],transom:true}), third=(u:number)=>w(u,.34,.72,1.9,{grid:[2,2],transom:true}), second=(u:number)=>w(u,.43,.95,2.68,{grid:[2,2],transom:true,sill:true});
const arch=(u:number,y0:number,y1:number)=>w(u,.43,y0,y1,{rise:.43,grid:[2,3]});
const fronts=new Map<number,Front>([
  [CORNER,{floors:[4,4.13,3.75,2.67],
    rows:{
      0:[[d(3.1,1.75,3,{pane:'shop',colour:'timberDark',awning:'white'}),d(7.2,1.5,3,{pane:'shop',colour:'timberDark',awning:'white'}),d(9.7,.5,2.75,{colour:'timberDark',rise:.3}),...west.slice(4).map(u=>({...grille,u}))],
        west.map((u,i)=>i<2 ? {...roll(u,.53,.1,2.95,.45,{rise:.14,balcony:'iron'}),...(i ? {balcony:undefined} : {rail:[1.3-MID,5.4-MID] as const})} : i<5 ? w(u,.53,.1,2.95,{rise:.14,grid:[2,3],transom:true,balcony:'iron',...(i===2 ? {rail:[5.75-MID,12.54-MID] as const} : {balcony:undefined})}) : i===6 ? roll(u,.53,.95,2.95,.8,{rise:.14}) : first(u)),
        west.map(second),west.map(third)],
      1:[[...south.slice(0,3).map(u=>({...grille,u})),d(9.75,1.15,3.4,{pane:'shop',colour:'timberDark'})],south.map(u=>roll(u,.55,.95,2.95,.96,{rise:.14})),south.map(second),south.map(third)],
    },
    look:{wall:'limePrimrose',topWall:'limePrimrose',low:'white',band:'white',wide:.13,base:['white',.5],chimneys:0,roof:{form:'hip',hipEdges:[0,1,5],tile:'tile',pitch:.3,rise:2.4,over:.1}},
    draw:({kit,side:wall,levels,detail})=>{
      if (levels.length!==4) return;
      const top=levels[3]+2.67;
      for(const k of [0,1]) {
        const f=wall(k), us=k ? south : west;
        kit.material='white';
        f.block(0,f.l,levels[1]-.14,levels[1]+.02,0,.1); f.block(0,f.l,levels[2]-.08,levels[2]+.04,0,.07);
        // the cornice on small blocks under the attic, and the moulding of its top
        f.block(0,f.l,levels[3]-.16,levels[3]+.04,0,.34); f.block(0,f.l,levels[3]-.52,levels[3]-.42,0,.12); f.block(0,f.l,top-.16,top,0,.16);
        if(!detail) for(let u=.25;u<f.l-.1;u+=.5) f.block(u-.08,u+.08,levels[3]-.36,levels[3]-.16,0,.26);
        if(detail<2) for(const u of us) {
          f.block(u-.72,u+.72,levels[2]+2.9,levels[2]+2.98,0,.1);
          // raised mouldings round the heads of the first floor and of the attic
          for(const [half,y,wide] of [[.53,levels[1]+3.02,.16],[.34,levels[3]+2,.14]] as const) for(let j=0;j<5;j++) { const a=-half-.14+(2*half+.28)*j/5, b=a+(2*half+.28)/5, h=wide*(1-Math.abs(j-2)/2.6); f.block(u+a,u+b,y+h-.02,y+h+.06,0,.08); }
          if(!detail) for(const s of [-1,1]) { const m=u+s*1.02; if(m>.5 && m<f.l-.5) for(const [a,b,c,e] of [[-.3,.3,.75,.79],[-.3,.3,1.81,1.85],[-.3,-.26,.75,1.85],[.26,.3,.75,1.85]]) f.block(m+a,m+b,levels[3]+c,levels[3]+e,0,.025); }
        }
      }
      kit.material='white'; wall(1).block(8.4,11.2,levels[0]+3.45,levels[0]+3.57,0,.85);
    }}],
  [ARCHED,{floors:[3.9,4.25,4.25,3.4],
    rows:{0:[
      [d(2.4,1.7,3,{pane:'shop',colour:'timberDark',awning:'white'}),d(6.3,.6,2.7,{colour:'timberDark'}),d(9.9,1.9,3,{pane:'shop',colour:'timberDark',awning:'white'})],
      five.map(u=>arch(u,.55,2.95)),five.map(u=>arch(u,.75,2.85)),[1.58,3.88,6.29].map(u=>arch(u,.75,2.5)) /* along the attic, which begins 2.66 m in */,
    ]},
    look:{wall:'white',topWall:'white',band:'stoneOld',wide:.12,setback:true,setbackDepth:.22,chimneys:0},
    draw:({kit,side:wall,levels,detail})=>{
      if (levels.length!==3) return; // the attic is built by itself
      const f=wall(0), ledge=levels[2]+4.25, top=ledge+3.4;
      kit.material='white';
      f.block(0,f.l,levels[1]-.16,levels[1]+.02,0,.16); f.block(.5,f.l-.5,levels[1]+.1,levels[1]+.42,0,.06); f.block(0,f.l,levels[2]-.06,levels[2]+.04,0,.07);
      f.block(0,f.l,ledge-.3,ledge-.12,0,.16); f.block(0,f.l,ledge-.12,ledge+.02,0,.32);
      // stone rails on both sides of the attic, on a plain parapet, and over it
      for(const [a,b] of [[.05,2.6],[11.35,13.26]]) f.slab(a,b,ledge+.02,ledge+.97,-.24,-.02);
      for(const [a,b,y,at] of [[.05,2.6,ledge+.95,-.02],[11.35,13.26,ledge+.95,-.02],[2.7,11.3,top,-.24]]) {
        f.slab(a,b,y+.02,y+.16,at-.2,at); f.slab(a,b,y+.84,y+.98,at-.22,at+.02);
        for(const u of [a,(a+b)/2-.16,b-.32]) f.slab(u,u+.32,y+.16,y+.84,at-.2,at);
        if(detail<2) for(let u=a+.45;u<b-.35;u+=detail ? .5 : .25) f.slab(u,u+.11,y+.16,y+.84,at-.16,at-.05);
      }
      f.block(2.7,11.3,top-.2,top+.02,-.3,.06);
    }}],
  [LOW,{floors:[3.65,4.3,4.4],
    rows:{0:[
      [d(4,3.1,3,{pane:'shop',colour:'timberDark',awning:'white'}),d(9.3,1.6,3,{pane:'shop',colour:'timberDark',awning:'white'})],
      low.map(u=>w(u,.52,.08,2.95,{rise:.1,grid:[2,4],balcony:'iron'})),low.map(u=>w(u,.5,.6,2.85,{rise:.1,grid:[2,4],sill:true})),
    ]},
    look:{wall:'white',topWall:'white',band:'stoneOld',wide:.13,chimneys:0},
    draw:({kit,side:wall,levels,detail})=>{
      if (levels.length!==3) return;
      const f=wall(0), top=levels[2]+4.4;
      kit.material='white';
      f.block(0,f.l,levels[1]-.16,levels[1]-.02,0,.12); f.block(0,f.l,levels[2]-.06,levels[2]+.06,0,.08);
      f.block(0,f.l,top-.5,top-.38,0,.1); f.block(0,f.l,top-.16,top+.02,0,.36);
      for(const u of [.12,f.l-.12]) f.block(u-.12,u+.12,levels[1],top-.5,0,.06);
      if(detail<2) for(const u of low) for(const y of [levels[1]+3.12,levels[2]+3.02]) f.block(u-.68,u+.68,y,y+.1,0,.14);
      // a plain parapet and the stone rail on it
      const rail=top+.6; f.slab(.02,f.l-.02,top+.02,rail+.18,-.22,0); f.slab(.02,f.l-.02,rail+.9,rail+1.05,-.24,.02);
      for(let j=0;j<5;j++) { const u=.02+(f.l-.4)*j/4; f.slab(u,u+.36,rail+.18,rail+.9,-.22,0); }
      if(detail<2) for(let u=.5;u<f.l-.5;u+=detail ? .5 : .25) f.slab(u,u+.11,rail+.18,rail+.9,-.17,-.06);
    }}],
]);
/** What of the plots the general rules need: eaves and ridge, and the attic behind the cornice. */
/** Their floors: a low step over the pavement, which the laser survey of 2024 has at 24.9 to 25.3 m. On the photograph the doors stand on the pavement. */
const FLOOR=new Map([[CORNER,25.1],[ARCHED,25.2],[LOW,25.45]]);
export function largo1960Plot(was:House):House {
  if (!fronts.has(was.seed) || was.front) return was;
  const floor=FLOOR.get(was.seed)!, h={...was,floor,foot:Math.min(was.foot,floor-.3)};
  const base={from:1960,whole:true,frame:'white'} as const, top=h.floor+fronts.get(h.seed)!.floors.reduce((a,b)=>a+b,0);
  return h.seed===CORNER ? {...h,front:{...base,wall:'limePrimrose',roof:'hip',profile:{eaves:top,ridge:top+2.6}}}
    : h.seed===LOW ? {...h,floors:3,front:{...base,wall:'white',roof:'eaves',profile:{eaves:top,ridge:top+2.4}}}
    : {...h,front:{...base,wall:'white',setback:true,setbackStart:.2,setbackEnd:.85,setbackDepth:.22,shallowRoof:true,profile:{eaves:top,ridge:top+1.9}}};
}
export const largo1960=(h:House,look:Look):Look=>fronts.has(h.seed) ? dress(h,look,fronts.get(h.seed)) : look;
/** №692 of 1925-27 opposite, the café house: the upper floors stand on delcampe-398396290, 2220713665 and, in colour, 2685482051 (1957) as they do today. Its windows were brown then. */
export const cafe1960Plot=(h:House):House=>{
  if (h.seed!==1421118503) return h;
  const now=largoPlot(h);
  return now===h || !now.front ? h : {...now,front:{...now.front,leafFinish:'timber'}};
};
