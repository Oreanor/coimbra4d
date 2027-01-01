import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress, wallOf, type Front } from './castro479.ts';
import { d, w } from './flores483.ts';

// The Hotel Bragança by the Estação Nova, opened in 1957 in place of the one of 1899; it is the same house in 1960 and today.
// Off three views: a folder and a colour card of its first years and a photograph of about 2010 (Restos de Colecção 2019, delcampe-340573341). The windows are placed by the narrowing
// of the long wall, good to about 0.5 m; the height is the laser's. The sign, the lettering and the awning's name are left out. Nothing is known of the walls to the yard but that they have windows.
// Dossier: sites/coimbra-timeline/dossiers/year-1960/station-square-houses.md. Metres along a wall from its left end, heights over the floor of the storey.
export const BRAGANCA=1683463952, GARAGE=304538796;
const LONG=41.6, axes=Array.from({length:10},(_,i)=>3.5+i*3.3), CORNER=37.85, UPPER=[5.36,3.4,3.4,3.4,3.4];
const light=(u:number)=>w(u,.5,.95,2.6,{grid:[2,1]}), leaf=(u:number)=>w(u,.5,.06,2.6,{grid:[2,2]});
const yard=(n:number,l:number)=>Array.from({length:n},(_,i)=>light((i+.5)*l/n));
const bays=[6.1,7.5,8.9,10.3];
const front:Front={floors:UPPER,
  rows:{
    3:[axes.map(u=>w(u,.85,2.3,4.55,{grid:[4,2],cellarLight:{half:.45,y0:.45,y1:.85}})),[...axes,CORNER].map(leaf),...[2,3,4].map(()=>[...axes.map(light),leaf(CORNER)])],
    4:[[w(2.5,1.6,2.3,4.6,{grid:[4,2]}),d(7.6,1.3,3.3,{pane:'shop',colour:'timberDark'}),w(10.4,.35,1.9,2.8,{pane:'plain'})],...[1,2,3,4].map(()=>[w(2.3,.32,1.05,2.05,{pane:'plain'}),...bays.map(u=>w(u,.45,.06,2.5,{grid:[2,2]}))])],
    2:[[],...[1,2,3,4].map(()=>[leaf(1.6)])],
    0:[[],...[1,2,3,4].map(()=>yard(6,20.3))],5:[[],...[1,2,3,4].map(()=>yard(5,18.9))],6:[[],...[1,2,3,4].map(()=>yard(6,20.8))],1:[[],[],[],[],[]],
  },
  look:{wall:'ochre',topWall:'ochre',low:'limeSlate',band:'limeCream',wide:.07,base:['limeCream',2.1],chimneys:0},
  draw:({kit,side,levels,detail})=>{
    if (levels.length!==5) return;
    const y=levels[0], f=side(3), e=side(4), cut=side(2), top=y+18.96;
    /** The blue of the corner, laid round an opening of each storey. */
    const blue=(wall:typeof f,a:number,b:number,u:number,half:number,y0:number,y1:number)=>{
      kit.material='limeSlate';
      wall.block(a,u-half,y+UPPER[0],top,0,.05); wall.block(u+half,b,y+UPPER[0],top,0,.05);
      let low=y+UPPER[0]; for(const v of levels.slice(1)) { wall.block(u-half,u+half,low,v+y0,0,.05); low=v+y1; } wall.block(u-half,u+half,low,top,0,.05);
    };
    blue(f,37.15,LONG,CORNER,.57,.0,2.67); blue(e,0,4.3,2.3,.39,.98,2.12);
    /** A white slab with an iron rail round its three open sides. */
    const ledge=(wall:typeof f,a:number,b:number,v:number,out:number)=>{
      kit.material='white'; wall.block(a,b,v-.3,v+.02,0,out);
      kit.material='iron';
      for(const h of detail ? [.95] : [.18,.95]) { wall.block(a,b,v+h,v+h+.05,out-.07,out-.02); for(const u of [a+.02,b-.07]) wall.block(u,u+.05,v+h,v+h+.05,0,out-.02); }
      const n=detail===2 ? 0 : Math.round((b-a)/(detail ? .9 : .16));
      for(let i=0;i<=n;i++) { const u=a+.04+(b-a-.08)*i/Math.max(1,n); wall.block(u-.012,u+.012,v,v+.95,out-.06,out-.03); }
    };
    ledge(f,.05,39.3,levels[1],1.05); for(const v of levels.slice(2)) ledge(f,35.3,39.3,v,1.25);
    for(const v of levels.slice(1)) ledge(cut,.3,Math.min(3,cut.l-.2),v,1);
    // four by four open boxes before the rooms to the square
    const a=4.35, b=Math.min(11.25,e.l-.03), deep=1, step=(b-a-1.05)/4, head=top-.75;
    kit.material='ochre'; e.block(a,a+.95,levels[1]-.05,head,0,deep); e.block(b-.1,b,levels[1]-.05,head,0,deep); e.block(a,b,head-.12,head,0,deep);
    for(let i=1;i<4;i++) e.block(a+.95+i*step-.05,a+.95+i*step+.05,levels[1],head,0,deep);
    for(const v of levels.slice(1)) {
      kit.material='white'; e.block(a+.95,b-.1,v-.3,v+.03,0,deep+.03);
      kit.material='iron'; if(detail<2) for(const h of detail ? [.9] : [.3,.6,.9]) e.block(a+.95,b-.1,v+h,v+h+.04,deep-.1,deep-.06);
    }
    // small windows behind wrought iron
    if(!detail) for(const v of levels.slice(1)) { kit.material='iron'; for(const k of [-.34,-.17,0,.17,.34]) e.block(2.3+k-.014,2.3+k+.014,v+.85,v+2.25,.1,.13); for(const h of [.95,1.55,2.15]) e.block(1.86,2.74,v+h-.014,v+h+.014,.1,.13); }
    // the porch: a board on three thin red posts over the steps
    kit.material='limeCream'; e.block(4.1,e.l+.9,y+4.75,y+4.98,0,3.1);
    kit.material='red'; for(const u of [4.5,5.6,6.7]) e.block(u-.06,u+.06,y-.2,y+4.75,2.7,2.82);
    kit.material='stoneOld'; for(let i=0;i<3;i++) e.block(5.9,9.3,y-.3,y+.1-.13*i,0,.5+i*.34);
    // the thin roof, out over the walls all round the two streets
    kit.material='white'; for(const [wall,from,to] of [[f,-.3,f.l+.5],[e,-.5,e.l+.2],[cut,-.2,cut.l+.2]] as const) wall.block(from,to,top-.2,top+.08,-.3,.55);
  }};
// The Auto Garagem in 1960: a tower over the gate and a shop beside it, on the card delcampe-2663502986 of the early fifties. Its lights are walled up today, and the recesses left of them
// give their places. What is grey on the card is taken for a grey lime. The boards with names are left out.
const lit=(a:number,b:number)=>w((a+b)/2,(b-a)/2,.92,2.2,{grid:[2,1]});
const garage:Front={floors:[5.3,4.02],
  rows:{0:[[d(2.95,1.9,4.3,{pane:'shop',colour:'dark'}),w(8.63,1.68,.25,3.1,{pane:'plain'}),w(12.45,1.5,.25,3.1,{pane:'plain'})],[lit(2.07,3.74),lit(7.28,8.96),lit(9.11,10.95),lit(11.1,13.07)]],1:[[],[]],2:[[],[]],3:[[],[]]},
  look:{wall:'limeFaint',topWall:'limeFaint',low:undefined,band:'white',wide:.06,chimneys:0,roof:{form:'hip',hipEdges:[0,2,3],rise:2.87,tile:'tileOld',pitch:.3,over:.02}},
  draw:({kit,side,levels,detail})=>{
    if (levels.length!==2) return;
    const f=side(0), y=levels[0], v=levels[1], end=f.l-.05;
    kit.material='limeGrey';
    for(const [a,b,lo,hi] of [[5.75,7.22,.45,3.3],[13.13,14.95,.45,3.3],[7.22,13.13,2.26,3.3],[7.22,13.13,.45,.86],[.87,2.01,.86,2.26],[3.8,4.6,.86,2.26]]) f.block(a,b,v+lo,v+hi,0,.03);
    kit.material='white';
    f.block(5.6,end,v+.3,v+.48,0,.16); f.block(5.6,end,v+3.3,v+3.48,0,.14); f.block(5.45,5.7,y,v+3.5,0,.12);
    for(const u of [7.16,9.03,11.02,13.13]) f.block(u-.07,u+.07,v+.48,v+2.3,0,.1); f.block(7.1,13.2,v+2.2,v+2.32,0,.1);
    for(const u of [.8,4.6]) f.block(u-.1,u+.1,y,v+2.4,0,.09); f.block(.7,4.7,v+.62,v+.84,0,.09); f.block(.7,4.7,y+4.42,y+4.56,0,.09);
    // the board over the shop, and the piers of the shop
    f.block(6.6,14.55,y+3.2,y+3.55,0,.67); for(const [a,b] of [[6.6,6.95],[10.31,10.95],[13.95,14.5]]) f.block(a,b,y,y+3.2,0,.14);
    // the walls go up past the edge of the tiles, highest round the tower
    kit.material='limeFaint'; f.slab(0,5.58,v+3.3,v+6.1,-.25,.1); f.slab(5.58,f.l,v+3.48,v+4.5,-.25,.1);
    const blank=side(3); blank.slab(blank.l-5,blank.l+.1,v+3.3,v+6.1,-.25,.08); blank.slab(0,blank.l-5,v+3.3,v+4.5,-.25,.08);
    kit.material='white'; f.slab(-.05,5.66,v+6.1,v+6.24,-.3,.18); f.slab(5.66,f.l,v+4.5,v+4.62,-.3,.18); blank.slab(blank.l-5.05,blank.l+.18,v+6.1,v+6.24,-.3,.16);
    kit.material='timberDark'; if(detail<2) for(const u of [2,2.95,3.9]) f.block(u-.03,u+.03,y+.05,y+4.25,-.16,-.11);
  }};
// The tall house behind the garage, plot 3007: its long blind wall over the roofs has a deep niche, a grille and five screens of slits under the eaves, before 1955 (delcampe-2663502986) and in
// September 2026 (street view GNH8z_McZC2wp9gXrPhouQ). Measured on the panorama by the two corners of the plot; the card, laid over it, agrees to 5 cm. The foot of the niche is hidden on both by the garage.
// Since then two screens were filled but for a pair of short slits and three vents, three are down to one slit, and the left half of the niche is walled up. The top storey of the end is white over the string course. What is now pink was not seen on the card: the house of 1960 is white all round, like this wall.
export const SLITS=2044589668;
const WALL=2, NICHE=[3.47,6.55] as const, GRILLE=[1.15,2.15] as const, SCREENS=[7.17,8.43,9.67,10.49,12.65] as const, FOOT=.02, HEAD=1.46, CUT=1.02, END=3;
const dark=(a:number,b:number,y0:number,y1:number,recess:number):Hole=>w((a+b)/2,(b-a)/2,y0,y1,{pane:'dark',own:true,lowSill:true,recess});
const slits=(h:House,look:Look):Look=>{
  const ring=h.outline, then=!!h.drawnAs, {holes,front:shown}=look; if(!ring || ring.length!==6) return look;
  const single=(i:number)=>!then && i>1, seen:Hole[]=[];
  return {...look,...(then ? {wall:'limeOld'} : {}),
    holes:(s,i,l)=>s.edge!==WALL ? (s.edge===END && i===4 ? (seen.splice(0,9,...holes(s,i,l)),[...seen]) : holes(s,i,l)) : i!==4 ? [] : [dark(...GRILLE,FOOT,HEAD,.14),dark(...NICHE,.04,HEAD,1),
      ...SCREENS.map((u,k)=>dark(u-(single(k) ? .13 : .255),u+(single(k) ? .13 : .255),single(k) ? .1 : FOOT,single(k) ? CUT : HEAD,.14))].map(o=>({...o,u:o.u-l/2})),
    front:(f,levels,top,detail,settled)=>{
      shown?.(f,levels,top,detail,settled); if(levels.length!==5) return;
      const kit=f.kit, wall=wallOf(kit,ring,WALL), y=levels[4], bar=(a:number,b:number,y0=FOOT,y1=HEAD,out=0)=>wall.slab(a,b,y+y0,y+y1,-.13,out);
      kit.material='limeOld';
      for(let i=1;i<5;i++) { const u=GRILLE[0]+.06+.22*i-.11; bar(u-.07,u+.07); }
      for(const [k,u] of SCREENS.entries()) {
        if(single(k)) continue;
        for(const q of [-.1,.1]) bar(u+q-.062,u+q+.062);
        if(then) continue;
        bar(u-.255,u-.16); bar(u-.255,u+.255,CUT,1.36);
      }
      // the sides and the head of the niche are plastered like the wall
      const [a,b]=NICHE; wall.slab(a-.01,a+.02,y+.04,y+HEAD,-.99,0); wall.slab(b-.02,b+.01,y+.04,y+HEAD,-.99,0); wall.slab(a,b,y+HEAD-.02,y+HEAD+.01,-.99,0);
      if(!then) wall.slab(a,5.25,y+.04,y+HEAD-.12,-.2,-.08);
      if(!then && look.sideBase?.[END]) {
        const end=wallOf(kit,ring,END), edge=.13, foot=y+.04, head=top-.02; let from=0;
        for(const o of [...seen].sort((p,q)=>p.u-q.u)) { const m=o.u+end.l/2, p=m-o.half-edge, q=m+o.half+edge; end.slab(from,p,foot,head,-.02,.02); end.slab(p,q,foot,y+o.y0-edge,-.02,.02); end.slab(p,q,y+o.y1+edge,head,-.02,.02); from=q; }
        end.slab(from,end.l,foot,head,-.02,.02);
      }
      if(detail>1) return;
      if(then) { kit.material='iron'; wall.slab(b+.1,b+.2,y-2.5,y+HEAD,.02,.12); wall.slab(b+.02,b+.28,y+HEAD,y+HEAD+.28,0,.22); return; }
      kit.material='limeDark'; wall.slab(b-.02,b+.28,y+1.63,y+2,0,.26);
      kit.material='timberWorn'; for(const u of SCREENS.slice(3)) { wall.slab(u-.1,u+.1,y+1.14,y+1.42,0,.16); wall.slab(u-.2,u+.2,y+1.42,y+1.5,0,.3); } wall.slab(SCREENS[2]-.19,SCREENS[2]+.19,y+1.38,y+1.45,0,.12);
    }};
};
// The garage today, on the same panorama: its blank side goes up to the coping of the tower along its whole length (on the card only by the tower), and the roof runs into the wall of plot 3007 without a hip.
const garageNow=(h:House,look:Look):Look=>{
  const {front:shown}=look, ring=h.outline; if(!ring || ring.length!==4 || !look.raisedCoping) return look;
  const up=look.raisedCoping[2];
  return {...look,roof:{...look.roof,hipEdges:[0,2,3],over:.02},front:(f,levels,top,detail,settled)=>{
    shown?.(f,levels,top,detail,settled);
    const kit=f.kit, side=wallOf(kit,ring,3); kit.material=look.sideBase?.[3]?.wall ?? look.wall; side.slab(0,side.l,top-.05,top+up-.1,-.3,.02);
    kit.material=look.band; side.slab(-.05,side.l+.1,top+up-.14,top+up,-.36,.19);
  }};
};
/** The tiles of plot 3007 end flush with the blind wall over the garage (the panorama of 2026). */
export const flushTiles=(h:House,look:Look):Look=>h.seed!==SLITS || !look.openEaves ? look : {...look,openEaves:{...look.openEaves,free:look.openEaves.free.filter(([e])=>e!==WALL)}};
/** The hotel in its own colours where it stands by the survey of today, the garage as it was before its lights were walled up, and the blind wall over it. */
export const braganca1176=(h:House,look:Look):Look=>h.seed===BRAGANCA ? dress(h,look,front) : h.seed===GARAGE && h.drawnAs ? dress(h,look,garage) : h.seed===GARAGE ? garageNow(h,look) : h.seed===SLITS ? slits(h,look) : look;
