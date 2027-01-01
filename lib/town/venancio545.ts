import { Vector3 } from 'three';
import type { CompoundRoof, House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress, type Front } from './castro479.ts';
import { boards, d, roll, w } from './flores483.ts';
import { bars, box, planes } from './manuel512.ts';
import { onFloor } from './sameFloor.ts';

// Rua Venâncio Rodrigues, 2026: the fronts of both sides and the roofs that stood off the laser of 2024.
// Fronts off the Street View of June and September 2026, each frame laid flat on its wall and scaled to the plot and to the eaves of the laser.
// See dossiers/today/rua-venancio-rodrigues/545.md. Metres along a wall from its left end, heights over the floor of the storey.
type Arg = Parameters<NonNullable<Front['draw']>>[0];
type Wall = ReturnType<Arg['side']>;
type Kit = Arg['kit'];
const pane=(u:number,half:number,y0:number,y1:number,grid:readonly [number,number],more:Partial<Hole>={}):Hole=>w(u,half,y0,y1,{grid,...more});
const none:Hole[]=[];

/** A head with a cornice and a sill on two consoles round an opening of carved stone. */
const carved=(kit:Kit,f:Wall,u:number,half:number,y0:number,y1:number,sill=true)=>{
  kit.material='stone';
  f.block(u-half-.2,u+half+.2,y1+.14,y1+.36,0,.08); f.block(u-half-.32,u+half+.32,y1+.36,y1+.46,0,.2); f.block(u-.13,u+.13,y1+.05,y1+.36,.08,.14);
  if(sill) { f.block(u-half-.3,u+half+.3,y0-.18,y0-.02,0,.18); for(const s of [-1,1]) f.block(u+s*(half+.08)-.08,u+s*(half+.08)+.08,y0-.36,y0-.18,0,.12); }
};
/** A row of turned balusters between a foot and a handrail. */
const balusters=(kit:Kit,f:Wall,u0:number,u1:number,y:number,h:number,out:number,detail:number,finish='stone',step=.24)=>{
  kit.material=finish;
  f.block(u0,u1,y,y+.1,0,out); f.block(u0,u1,y+h-.12,y+h,out-.18,out); for(const u of [u0,u1-.16]) f.block(u,u+.16,y+.1,y+h,0,out);
  if(detail>1) { f.block(u0,u1,y+.1,y+h-.12,out-.11,out-.07); return; }
  for(let u=u0+.16+step/2;u<u1-.16;u+=step) f.block(u-.05,u+.05,y+.1,y+h-.12,out-.14,out-.04);
};
/** A half-round head of brick voussoirs over an arched window: the spring of the arch and the radii. */
const arch=(kit:Kit,f:Wall,u:number,spring:number,r0:number,r1:number,finish:string,detail:number,rise=1)=>{
  kit.material=finish;
  const n=detail ? 6 : 12, at=(a:number,r:number,out:number)=>{ const [x,z]=f.point(u-Math.cos(a)*r,out); return new Vector3(x,f.level(spring)+Math.sin(a)*r*rise,z); };
  for(let i=0;i<n;i++) {
    const a=Math.PI*i/n, b=Math.PI*(i+1)/n;
    kit.quad(at(a,r0,.06),at(b,r0,.06),at(b,r1,.06),at(a,r1,.06)); kit.quad(at(a,r1,.06),at(b,r1,.06),at(b,r1,0),at(a,r1,0)); kit.quad(at(a,r0,0),at(b,r0,0),at(b,r0,.06),at(a,r0,.06));
  }
};
/** A window drawn on the wall, where a storey line crosses it. */
const drawn=(kit:Kit,f:Wall,u0:number,u1:number,y0:number,y1:number,cols:number,rows:number,frame:string,detail:number)=>{
  kit.material=frame; f.block(u0,u1,y0,y1,0,.04); kit.material='glass'; f.panel(u0+.06,u1-.06,y0+.06,y1-.06,.045); if(detail) return;
  kit.material=frame; for(let i=1;i<cols;i++) { const u=u0+(u1-u0)*i/cols; f.block(u-.025,u+.025,y0+.06,y1-.06,.04,.07); } for(let i=1;i<rows;i++) { const y=y0+(y1-y0)*i/rows; f.block(u0+.06,u1-.06,y-.025,y+.025,.04,.07); }
};
/** Grooves of the ribbed render, left out where a door stands. */
const ribs=(kit:Kit,f:Wall,y0:number,y1:number,gaps:readonly (readonly [number,number,number,number])[],detail:number)=>{
  if(detail) return; kit.material='plasterDark';
  for(let y=y0;y<y1;y+=.48) { let u=0; for(const [a,b] of [...gaps.filter(g=>y>g[2]-.05 && y<g[3]+.05).map(g=>[g[0],g[1]]),[f.l,f.l]]) { if(a>u) f.block(u,a,y-.022,y+.022,0,.012); u=b; } }
};
/** A long balcony of a flat: slab, white slats at the sides, a solid box in the middle. */
const gallery=(kit:Kit,f:Wall,u0:number,u1:number,y:number,out:number,slats:string,detail:number)=>{
  const a=u0+(u1-u0)*.36, b=u0+(u1-u0)*.63;
  kit.material='white'; f.block(u0,u1,y-.28,y,0,out); f.block(u0,u1,y+.9,y+1,out-.12,out); f.block(a,b,y+.35,y+.95,out-.1,out+.16);
  f.block(u0,u1,y,y+.22,out-.1,out); for(const u of [u0,u1-.1]) f.block(u,u+.1,y,y+1,0,out);
  kit.material=slats; if(detail>1) return; for(const [p,q] of [[u0+.1,a],[b,u1-.1]]) for(let u=p+.1;u<q;u+=.17) f.block(u-.03,u+.03,y+.22,y+.9,out-.08,out-.03);
};

const casa=(u:number,half:number,y0:number,y1:number)=>pane(u,half,y0,y1,[2,3],{frame:'doorGreen'});
const wine=(u:number,half:number,y0:number,y1:number,more:Partial<Hole>={})=>pane(u,half,y0,y1,[2,3],{frame:'wine',...more});
const big=[9.8,12.5,15.2,17.9] as const;
const police=[1.05,4.4,7.3,10.1,19.7,22.5,25.4,28.75] as const;

const fronts=new Map<number,Front>([
  // 1856. Cream, green frames, two square towers a storey over the body, two gabled dormers between them.
  [985208035,{floors:[4.4,5],
    rows:{0:[[casa(1.7,.5,1.5,3.7),d(3.6,.43,3.7,{colour:'white',fanlight:true}),casa(5.85,.53,1.5,3.7),pane(10.72,1.03,1.5,3.7,[4,3],{frame:'doorGreen'}),casa(15.85,.8,1.5,3.7)],
      [casa(2.35,.8,1,3.3),casa(5.85,.53,1,3.3),pane(10.72,1.03,1,3.3,[4,3],{frame:'doorGreen'}),pane(15.85,.85,.05,3.3,[3,3],{frame:'doorGreen'})]]},
    look:{wall:'limeCream',band:'stone',wide:.16},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0), a=levels[1];
      kit.material='stoneOld'; f.block(0,3.12,y-.4,y+.62,0,.05); f.block(4.08,f.l,y-.4,y+.62,0,.05);
      kit.material='white'; f.block(0,f.l,a-.12,a+.06,0,.07); for(const u of [0,4.8,13.1,f.l-.2]) f.block(u,u+.2,y+.62,y+(u===4.8 || u===13.1 || !u || u>18 ? 12.3 : 9),0,.06);
      for(const [u,h] of [[1.7,.5],[5.85,.53],[10.72,1.03],[15.85,.8]] as const) carved(kit,f,u,h,y+1.5,y+3.7);
      for(const [u,h] of [[2.35,.8],[5.85,.53],[10.72,1.03]] as const) carved(kit,f,u,h,a+1,a+3.3); carved(kit,f,15.85,.85,a,a+3.3,false);
      // the post of stone between the two lights of a pair
      for(const p of [y+1.5,a+1]) f.block(10.6,10.85,p,p+(p===a+1 ? 2.3 : 2.2),-.2,.03);
      // pierced terracotta: under the pair and along the eaves
      kit.material='clayPale'; for(const [u,v,p] of [[9.7,10.6,y+1],[10.85,11.75,y+1],[9.7,10.6,a+.4],[10.85,11.75,a+.4],[7.6,8.9,y+8.55],[11.9,12.9,y+8.55]] as const) f.block(u,v,p,p+.3,0,.03);
      kit.material='doorGreen'; f.block(5.05,13.05,y+9.15,y+9.35,0,.3);
      // the top storey of the towers
      for(const u of [2.35,15.85]) { drawn(kit,f,u-.8,u+.8,y+9.75,y+11.75,3,2,'doorGreen',detail); carved(kit,f,u,.8,y+9.75,y+11.75); }
      kit.material='stone'; f.block(14.3,17.4,a-.14,a+.04,0,.75); kit.material='iron'; bars(kit,f,14.35,17.35,a+.04,a+1,.7,.13,detail);
      for(const u of lucarnes) { kit.material='white'; f.slab(u-.62,u+.62,y+9.9,y+11.25,-.95,-.5); kit.material='doorGreen'; f.slab(u-.42,u+.42,y+10.15,y+11.1,-.5,-.46); kit.material='glass'; f.panel(u-.34,u+.34,y+10.22,y+11.02,-.45); }
    }}],
  // 2964. Yellow between white pilasters, carved hoods, two arched doors with iron, a band of green tiles under the eaves.
  [834954609,{floors:[4.15,5.2],
    rows:{0:[[...[1.4,4,7.1,10.1].map(u=>wine(u,.52,1.6,3.5)),d(12.35,.5,3.5,{colour:'wine',fanlight:true})],
      [wine(1.4,.5,1.2,3),wine(4,.5,.5,2.55,{rise:.5}),wine(7.1,.5,1.2,3),wine(10.1,.5,.5,2.55,{rise:.5}),wine(12.35,.5,1.2,3)]]},
    look:{wall:'yellow',band:'stone',wide:.16},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0), a=levels[1];
      kit.material='stoneOld'; f.block(0,11.8,y-.4,y+.75,0,.05); f.block(12.9,f.l,y-.4,y+.75,0,.05);
      kit.material='white'; f.block(0,f.l,a-.08,a+.14,0,.08); for(const u of [0,8.3,f.l-.3]) f.block(u,u+.3,y+.75,y+8.5,0,.06);
      for(const u of [1.4,4,7.1,10.1]) carved(kit,f,u,.52,y+1.6,y+3.5); carved(kit,f,12.35,.5,y,y+3.5,false);
      for(const u of [1.4,7.1,12.35]) carved(kit,f,u,.5,a+1.2,a+3);
      for(const u of [4,10.1]) { arch(kit,f,u,a+2.55,.66,.84,'stone',detail); kit.material='stone'; f.block(u-.85,u+.85,a+.32,a+.48,0,.3); kit.material='iron'; bars(kit,f,u-.6,u+.6,a+.48,a+1.35,.22,.11,detail); }
      kit.material='roofGreen'; f.block(.3,f.l-.3,y+8.35,y+8.7,0,.03); kit.material='white'; f.slab(0,f.l,y+8.75,y+9.05,-.05,.16); f.slab(0,f.l,y+9.05,y+9.3,-.05,.3);
      kit.material='dark'; if(!detail) for(const u of [1.4,4,7.1,10.1]) f.block(u-.45,u+.45,y+.1,y+.5,.05,.06);
    }}],
  // 5008. Green glazed tiles, a balcony of stone over the door, a curved cornice with a dormer in the middle.
  [394775551,{floors:[4.2,4.1,3.7],
    rows:{0:[[d(2,.56,2.75,{colour:'doorGreen',fanlight:true}),pane(4.95,.78,1.35,2.95,[3,2],{rise:.22})],[d(2,.55,2.8,{glazed:true,colour:'white'}),pane(4.95,.7,.9,2.8,[3,3])],
      [pane(2,.55,.25,1.9,[2,3],{rise:.5}),pane(4.95,.55,.25,1.9,[2,3],{rise:.5})]]},
    look:{wall:'green',band:'stone',wide:.17,tileRows:undefined},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0), [,a,b]=levels;
      kit.material='stoneOld'; f.block(0,1.4,y-.4,y+.7,0,.05); f.block(2.6,f.l,y-.4,y+.7,0,.05);
      kit.material='white'; for(const u of [0,f.l-.32]) f.block(u,u+.32,y+.7,y+11.2,0,.1);
      carved(kit,f,2,.56,y,y+2.9,false); carved(kit,f,4.95,.7,a+.9,a+2.8);
      kit.material='stone'; f.block(.85,3.15,a-.2,a,0,.72); for(const u of [1,2.75]) f.block(u,u+.25,a-.62,a-.2,0,.45); balusters(kit,f,.9,3.1,a,1,.7,detail);
      for(const u of [2,4.95]) { arch(kit,f,u,b+1.9,.72,.92,'stone',detail,.9); kit.material='stone'; f.block(u-.85,u+.85,b+.05,b+.2,0,.3); kit.material='iron'; bars(kit,f,u-.55,u+.55,b+.2,b+.85,.22,.1,detail); }
      // the cornice climbs in steps to the foot of the dormer
      kit.material='stone'; f.slab(0,f.l,y+11.2,y+11.45,-.1,.3); f.slab(0,f.l,y+11.45,y+11.95,-.2,.14); f.slab(.9,5.9,y+11.95,y+12.2,-.2,.16); f.slab(1.7,5.1,y+12.2,y+12.4,-.2,.18);
      for(const u of [.15,f.l-.5]) { f.slab(u,u+.35,y+11.95,y+12.3,-.2,.14); f.slab(u-.05,u+.4,y+12.3,y+12.5,-.25,.18); f.slab(u+.07,u+.28,y+12.5,y+12.75,-.14,.07); }
      f.slab(2.35,4.45,y+12.4,y+13.3,-.5,.02); f.slab(2.6,4.2,y+13.3,y+13.6,-.5,.02); f.slab(2.95,3.85,y+13.6,y+13.8,-.5,.02);
      kit.material='white'; f.block(2.85,3.95,y+12.5,y+13.35,.02,.05); kit.material='glass'; f.panel(2.93,3.38,y+12.57,y+13.28,.055); f.panel(3.43,3.87,y+12.57,y+13.28,.055);
    }}],
  // 288. Four storeys of offices: a wall without a window at the left, four bays of wide glass between piers, a canopy of glass over the street.
  [642294113,{floors:[4.05,4.15,4.15,4.15],
    rows:{0:[[boards(3.1,.58,2.25,'dark'),boards(4.6,.55,2.25,'dark'),...[9.7,12.5,15.3].map(u=>boards(u,.95,2.3,'dark')),boards(18.05,.95,2.3,'dark')],
      ...[2.8,2.8].map(top=>big.map(u=>pane(u,1.09,.2,top,[2,2],{frame:'dark'}))),big.map(u=>pane(u,1.09,.35,2.2,[2,2],{frame:'white'}))]},
    look:{wall:'limeSand',low:'limeCream',band:'limeSand',wide:.03,shopCanopies:undefined},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0);
      kit.material='limeOld'; f.block(0,f.l,y+3.5,y+4.1,0,.06);
      kit.material='limeSand'; for(const u of [0,8.35,11.0,13.7,16.4,f.l-.22]) f.block(u,u+(u && u<19 ? .3 : .22),y+4.1,y+16.1,0,.16);
      kit.material='plasterDark'; f.slab(-.05,f.l+.05,y+16.1,y+16.55,-.2,.35);
      // two frames of thin pipe on the blind wall
      kit.material='sheetGrey'; for(const u of [2,4.75]) { for(const v of [u,u+1.85]) f.block(v,v+.05,y+4.5,y+10.4,.06,.11); for(const v of [4.5,10.35]) f.block(u,u+1.9,y+v,y+v+.05,.06,.11); }
      kit.material='roofGreen'; f.slab(6.3,18,y+3.02,y+3.08,.05,1.35); kit.material='ironWhite'; f.slab(6.3,18,y+2.98,y+3.1,1.33,1.38);
      if(!detail) for(let u=6.6;u<18;u+=1.14) f.slab(u,u+.03,y+3.08,y+3.6,.05,.1);
      if(!detail) { kit.material='limeTan'; for(const a of levels.slice(1)) for(let v=3.1;v<3.9;v+=.26) f.block(8.65,f.l-.22,a+v,a+v+.02,0,.012); }
    }}],
  // 367. White, half-round hoods of brick, three parts under one roof, pairs of stone mullions at the east end.
  [1681006807,{floors:[5.4,5.17],
    rows:{0:[[...[3.35,6.15,8.95].map(u=>pane(u,.52,2.8,4.75,[2,4],{cellarLight:{half:.55,y0:.1,y1:1}})),boards(12.65,.56,3,'plasterDark'),boards(14.35,.3,1.2,'dark'),pane(15.45,.55,3.8,4.45,[2,1]),pane(18.25,.55,3.8,4.45,[2,1]),
        pane(22.15,.54,2.2,4.3,[2,4]),pane(23.8,.5,3.5,4.2,[2,1]),pane(27.3,.5,3.5,4.2,[2,1]),pane(28.8,.5,2.2,4.3,[1,7])],
      [...[3.35,6.15,8.95].map(u=>pane(u,.52,1.2,2.95,[2,3],{rise:.5})),pane(15.45,.5,.8,2.3,[2,3],{rise:.5}),pane(18.25,.5,.8,2.3,[2,3],{rise:.5}),pane(22.3,.5,.4,1.8,[2,3]),pane(23.8,.5,.4,1.8,[2,3]),pane(27.3,.5,.4,1.8,[2,3]),pane(28.8,.5,.4,1.8,[2,3])]]},
    look:{wall:'white',band:'stone',wide:.1},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0), a=levels[1];
      kit.material='stoneOld'; for(const [u,v,t] of [[0,2.75,.25],[3.95,5.55,.25],[6.75,8.35,.25],[9.55,12.05,.25],[13.25,14,.35],[14.7,f.l,.35]]) f.block(u,v,y-.4,y+t,0,.05); for(const u of [3.35,6.15,8.95]) f.block(u-.6,u+.6,y-.4,y+.07,0,.05);
      kit.material='white'; for(const u of [11.2,19.75]) f.block(u,u+.3,y+.25,y+10.5,0,.12);
      for(const u of [3.35,6.15,8.95]) arch(kit,f,u,a+2.95,.62,1.05,'brick',detail); for(const u of [15.45,18.25]) arch(kit,f,u,a+2.3,.62,1.05,'brick',detail);
      // the tall light of the stairs crosses the storeys
      drawn(kit,f,12.15,13.15,y+4.5,y+6.75,4,5,'white',detail); drawn(kit,f,12.28,13.02,y+6.75,y+7.15,3,1,'white',detail); arch(kit,f,12.65,y+6.75,.62,1.05,'brick',detail); kit.material='stone'; f.block(11.95,13.35,y+4.35,y+4.5,0,.16);
      // stone lintels over the lower lights, brick over the cellar
      for(const [u,v,h] of [[2.55,4.15,5],[5.35,6.95,5],[8.15,9.75,5],[11.7,13.6,3.15],[14.6,16.3,4.65],[17.4,19.1,4.65],[21.4,24.5,4.5],[26.6,29.5,4.5]]) f.block(u,v,y+h,y+h+.3,0,.05);
      kit.material='brick'; for(const u of [3.35,6.15,8.95]) f.block(u-.7,u+.7,y+1.05,y+1.35,0,.05); f.block(13.95,14.75,y+1.25,y+1.45,0,.05);
      kit.material='ironWhite'; f.block(28,29.4,y+.35,y+1.6,0,.05);
    }}],
  // 633. White offices of the 1940s: small windows on aprons of stone, a centre that stands forward with tall lights, two balconies.
  [193314852,{floors:[3.5,3.3,3.85],
    rows:{0:[[...police.slice(0,4).map(u=>pane(u,.55,1.3,2.65,[2,3],{grille:'diamond'})),boards(13.55,.75,2.25,'timberDark'),pane(16.2,.62,1.55,2.75,[2,2],{grille:'diamond'}),...police.slice(4).map(u=>pane(u,.55,1.3,2.65,[2,3],{grille:'diamond'}))],
      [...police.slice(0,4),13.6,16.2,...police.slice(4)].map(u=>Math.abs(u-14.9)<2 ? pane(u,.5,.75,2.75,[3,6]) : u===7.3 || u===22.5 ? d(u,.5,2.35,{glazed:true,colour:'white'}) : pane(u,.55,1.05,2.35,[2,3])),
      [...police.slice(0,4),13.6,16.2,...police.slice(4)].map(u=>Math.abs(u-14.9)<2 ? pane(u,.5,.7,2.75,[3,6]) : pane(u,.55,1.05,2.3,[2,3]))]},
    look:{wall:'white',band:'stone',wide:.16,shopCanopies:undefined,balustrade:undefined},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0), [,a,b]=levels;
      kit.material='stone'; f.block(0,11.7,y-.4,y+.55,0,.05); f.block(18.1,31,y-.4,y+.55,0,.05);
      // aprons narrow down in three steps
      for(const u of police) for(const at of [a,b]) { if(at===a && (u===7.3 || u===22.5)) continue; f.block(u-.78,u+.78,at+.88,at+1.03,0,.16); if(detail<2) for(const [h,p,q] of [[.55,.68,.88],[.3,.46,.68],[.1,.24,.46]]) f.block(u-h,u+h,at+p,at+q,0,.05); }
      for(const u of police) f.block(u-.75,u+.75,y+1.14,y+1.28,0,.14);
      for(const u of [7.3,22.5]) { kit.material='stone'; f.block(u-1.4,u+1.4,a-.16,a+.05,0,.9); for(const v of [u-1.05,u+.75]) { f.block(v,v+.3,a-.38,a-.16,0,.7); f.block(v,v+.3,a-.56,a-.38,0,.4); } balusters(kit,f,u-1.35,u+1.35,a+.05,.95,.86,detail,'stone',.27); }
      // the centre: its edges, the canopy, the deep cove
      kit.material='white'; for(const u of [11.7,17.8]) f.block(u,u+.3,y+3.6,y+9.5,0,.12);
      kit.material='stone'; f.slab(11.2,18.5,y+3.32,y+3.52,0,1.15); f.block(11.9,12.65,y-.4,y+3.3,0,.12); f.block(14.45,14.75,y-.4,y+3.3,0,.12);
      kit.material='white'; for(const [v,out] of [[9.45,.1],[9.75,.2],[10.05,.34]]) f.block(2,29,y+v,y+v+.3,0,out); f.block(11.5,18.3,y+9.2,y+10.35,.1,.44);
      kit.material='dark'; if(!detail) for(const u of [7.3,10.1,19.7,22.5]) f.block(u-.6,u+.6,y+.05,y+.4,.05,.06);
      // two small pyramids of stone on the roof
      kit.material='stone'; for(const u of [12.1,17.7]) { const p=[[-.42,0],[.42,0],[.42,-.84],[-.42,-.84]].map(([s,v])=>f.point(u+s,v-.1)).map(([x,z])=>new Vector3(x,y+10.7,z)), t=f.point(u,-.52), top=new Vector3(t[0],y+12.2,t[1]); for(let i=0;i<4;i++) { const q=p[(i+1)%4]; kit.quad(p[i],q,top,top); kit.quad(q,p[i],top,top); } }
    }}],
  // 2529. White with a stepped parapet: garlands, a block with one window in the middle, a bowed balcony over the door.
  [1537582162,{floors:[4.1,5.4],
    rows:{0:[[boards(.95,.42,2.5,'timberDark'),pane(2.6,.48,1.9,3.45,[2,3]),pane(4.9,.48,1.9,3.45,[2,3]),pane(7.2,.48,1.9,3.45,[2,3]),d(9.4,.45,3.45,{colour:'timber',fanlight:true}),boards(10.75,.36,2.6,'doorGreen')],
      [pane(1,.42,1.35,2.85,[2,3]),pane(2.6,.42,1.35,2.85,[2,3]),pane(4.9,.45,1.35,2.85,[2,3]),pane(7.2,.42,1.35,2.85,[2,3]),d(9.4,.45,2.85,{glazed:true,colour:'white'})]]},
    look:{wall:'white',band:'stone',wide:.14,belts:undefined,pediment:undefined,parapetHeight:undefined},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0), a=levels[1];
      kit.material='stoneOld'; f.block(1.45,8.9,y-.4,y+.75,0,.05); f.block(0,.48,y-.4,y+.75,0,.05);
      kit.material='white'; f.block(0,f.l,a-.1,a+.1,0,.09); for(const u of [0,f.l-.3]) f.block(u,u+.3,y+.75,a+3.7,0,.08);
      kit.material='azulejo'; for(const u of [2.6,4.9,7.2]) f.block(u-.45,u+.45,y+1.3,y+1.68,0,.03); for(const u of [1,2.6,4.9,7.2]) f.block(u-.4,u+.4,a+.75,a+1.13,0,.03);
      for(const u of [2.6,4.9,7.2]) carved(kit,f,u,.48,y+1.9,y+3.45); for(const u of [1,2.6,4.9,7.2]) carved(kit,f,u,.42,a+1.35,a+2.85); carved(kit,f,9.4,.45,a,a+2.85,false);
      // the balcony bows out in three steps
      kit.material='stone'; f.block(8.5,10.3,a-.16,a+.03,0,.45); f.block(8.75,10.05,a-.16,a+.03,.45,.68); kit.material='iron'; bars(kit,f,8.55,8.8,a+.03,a+.95,.43,.11,detail); bars(kit,f,8.8,10,a+.03,a+.95,.65,.11,detail); bars(kit,f,10,10.25,a+.03,a+.95,.43,.11,detail);
      kit.material='white'; f.slab(0,f.l,y+7.75,y+8.05,-.1,.28);
      for(const [u,v] of [[0,2.8],[6.3,f.l]]) { f.slab(u,v,y+8.05,y+9.35,-.25,.02); f.slab(u,v,y+9.35,y+9.5,-.3,.1); }
      for(const u of [0,1.35,2.5,6.3,7.9,9.5,f.l-.34]) { f.slab(u,u+.34,y+8.05,y+9.75,-.3,.12); f.slab(u-.05,u+.39,y+9.75,y+9.9,-.35,.17); }
      kit.material='limeSmoke'; if(!detail) for(const [u,v] of [[.45,1.25],[1.8,2.4],[6.75,7.8],[8.35,9.4],[9.95,10.95]]) { const m=(u+v)/2; f.block(u,m-.1,y+8.75,y+8.87,.02,.05); f.block(m-.25,m+.25,y+8.6,y+8.75,.02,.06); f.block(m+.1,v,y+8.75,y+8.87,.02,.05); }
      kit.material='white'; f.slab(2.95,6.15,y+8.05,y+11.1,-1.8,.06); f.slab(2.8,6.3,y+11.1,y+11.35,-1.9,.2); for(const u of [2.95,5.85]) f.slab(u,u+.3,y+11.35,y+11.65,-.3,.14);
      drawn(kit,{...f,block:(u0,u1,y0,y1,d0,d1)=>f.block(u0,u1,y0,y1,d0+.06,d1+.06),panel:(u0,u1,y0,y1,at)=>f.panel(u0,u1,y0,y1,at+.06)},4.1,5,y+9.1,y+10.6,2,3,'white',detail);
    }}],
  // 2331. Flats on a ribbed grey foot: a plain half and a half of long balconies, doors of iron and a violet gate.
  [2140096247,{floors:[3.2,3.5,3.15,3.2,3.7],
    rows:{0:[[d(2.5,1.1,2.4,{glazed:true,colour:'dark'}),d(6.95,.98,2.9,{glazed:true,colour:'dark'}),d(10.4,1,2.9,{glazed:true,colour:'violet'}),boards(14.55,1.02,2.9,'violet')],
      [pane(6.95,.65,1.1,2.25,[2,1]),pane(10.95,.52,1.1,2.25,[2,1]),pane(15.1,.52,1.1,2.25,[2,1])],
      ...[0,1,2].map(()=>[pane(2.45,.6,.9,2.35,[2,1]),pane(6.55,.6,.9,2.35,[2,1]),d(10.9,.5,2.3,{glazed:true,colour:'white'}),pane(12.45,.35,1.4,2.3,[1,1]),d(15.05,.5,2.3,{glazed:true,colour:'white'})])]},
    look:{wall:'limeOld',low:'limeSmoke',band:'limeCream',wide:.08},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0), [,m,a,b,c]=levels;
      kit.material='limeSmoke'; f.block(0,f.l,m-.06,m+.99,0,.015); f.block(0,f.l,m+2.35,a,0,.015);
      ribs(kit,f,y-.3,m+1,[[1.2,3.8,y-1,y+3.2],[5.75,8.15,y-1,y+3.2],[9.2,11.6,y-1,y+3.2],[13.3,15.8,y-1,y+3.2]],detail); ribs(kit,f,m+1.1,m+2.3,[[6.1,7.75,0,999],[9.1,11.6,0,999],[13.3,15.75,0,999]],detail);
      // frames of ochre stone round the doors
      kit.material='limeTan'; for(const [u,v] of [[1.2,3.8],[5.75,8.15],[9.2,11.6],[13.3,15.8]]) { for(const p of [u,v-.2]) f.block(p,p+.2,y-.5,y+3,0,.12); f.block(u,v,y+3,y+3.2,0,.14); f.block(u+.2,v-.2,y+2.28,y+2.36,.02,.08); }
      kit.material='limeOld'; f.block(0,f.l,a-.25,a,0,.14);
      // shutters slid beside the windows
      kit.material='white'; for(const u of [9.25,13.4]) f.block(u,u+1.1,m+1.1,m+2.25,.015,.06); for(const at of [a,b,c]) for(const u of [9.2,13.5]) f.block(u,u+1.05,at+.05,at+2.3,0,.04);
      for(const at of [a,b,c]) gallery(kit,f,8.5,f.l-.05,at+.02,.95,'white',detail); kit.material='white'; f.block(8.5,f.l,y+16.3,y+16.6,0,.95);
      kit.material='plasterDark'; f.slab(0,f.l,y+16.6,y+16.8,-.2,.12);
    }}],
  // 2432. The same foot, balconies in front of a terracotta wall, a white half, a door under a pierced panel.
  [2036393322,{floors:[3.3,3.65,3.6,3.3],
    rows:{0:[[roll(3,.6,.9,2.05,1),roll(7.35,.6,.9,2.05,1),roll(10.25,.7,.9,2.05,1)],
      ...[[.75,2.6],[.75,2.45],[.75,2.3]].map(([p,q])=>[d(3.1,.55,2.35,{glazed:true,colour:'white'}),pane(4.7,.4,1.2,2.35,[1,1]),d(7.3,.55,2.35,{glazed:true,colour:'white'}),pane(10.25,.62,p,q,[2,1]),pane(14.45,.62,p,q,[2,1])])]},
    look:{wall:'limeOld',low:'limeSmoke',band:'limeCream',wide:.08,balconyApron:undefined},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0), ups=levels.slice(1);
      ribs(kit,f,y-1.4,y+3.2,[[1.3,3.7,y+.8,y+2.1],[5.65,8.05,y+.8,y+2.1],[9.45,11.05,y+.8,y+2.1],[13.1,15.7,y-3,y+2.1]].sort((p,q)=>p[0]-q[0]) as [number,number,number,number][],detail);
      kit.material='white'; for(const u of [1.35,5.7]) f.block(u,u+1.05,y+.9,y+2.05,.015,.06);
      // the wall behind the balconies
      kit.material='clay'; for(const at of ups) { for(const [u,v] of [[.3,1.25],[2.4,2.5],[3.75,4.2],[5.2,5.6],[6.65,6.7],[7.95,8]]) f.block(u,v,at,at+2.9,0,.03); f.slab(.3,8,at+2.45,at+2.9,-.04,.03); }
      kit.material='white'; for(const at of ups) { for(const u of [1.3,5.6]) f.block(u,u+1.05,at+.05,at+2.35,0,.05); }
      for(const at of ups) gallery(kit,f,.05,8.1,at+.02,1,'plasterDark',detail); kit.material='white'; f.slab(.05,8.1,y+13.3,y+13.6,-.04,1);
      kit.material='plasterDark'; f.slab(0,f.l,y+13.65,y+13.85,-.2,.12);
      // the entrance: white frame, terracotta pierced with round holes, a dark recess
      kit.material='white'; for(const u of [13.1,15.5]) f.block(u,u+.2,y-2.4,y+2,0,.4); f.block(13.1,15.7,y+1.8,y+2,0,.4); f.block(13.3,15.5,y+.35,y+.47,0,.3);
      kit.material='clay'; f.block(13.3,15.5,y+.47,y+1.8,0,.1); kit.material='dark'; f.block(13.3,15.5,y-2.4,y+.35,0,.03); if(!detail) for(let u=13.55;u<15.4;u+=.3) for(let v=.65;v<1.75;v+=.3) f.block(u-.06,u+.06,y+v-.06,y+v+.06,.1,.11);
      kit.material='sheetGrey'; for(const u of [13.75,14.75]) f.block(u,u+.1,y-2.4,y+.2,.03,.09);
    }}],
  // 4128. Green, a high roof of blue slate with two scrolled dormers, a tower over the door.
  [1120288034,{floors:[3.2,3.9,5],
    rows:{0:[[pane(2.9,1.02,.6,2.4,[4,3],{frame:'timberDark'}),pane(6.3,.48,.6,2.4,[2,3],{frame:'timberDark'}),d(9.1,.6,2.85,{colour:'timber',fanlight:true})],
      [pane(2.9,1.02,1,2.8,[4,3],{frame:'timberDark'}),pane(6.3,.48,1,2.8,[2,3],{frame:'timberDark'}),d(9.1,.55,2.8,{glazed:true,colour:'timberDark'})],none]},
    look:{wall:'shutter',band:'white',wide:.13,piers:undefined,belts:undefined,corners:undefined},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0), [,a,b]=levels;
      kit.material='doorGreen'; f.block(0,8.4,y-.4,y+.35,0,.05);
      kit.material='white'; f.block(0,f.l,a-.1,a+.08,0,.08); for(const u of [0,7.8,f.l-.28]) f.block(u,u+.28,y+.35,b+(u>7 ? 3.9 : 0),0,.1);
      carved(kit,f,2.9,1.02,y+.6,y+2.4); carved(kit,f,6.3,.48,y+.6,y+2.4); carved(kit,f,2.9,1.02,a+1,a+2.8); carved(kit,f,6.3,.48,a+1,a+2.8); carved(kit,f,9.1,.55,a,a+2.8,false);
      kit.material='stone'; f.block(2.74,3.06,y+.6,y+2.4,-.2,.03); f.block(2.74,3.06,a+1,a+2.8,-.2,.03);
      kit.material='stone'; f.block(8,10.45,a-.18,a+.02,0,.6); for(const u of [8.15,10.05]) f.block(u,u+.25,a-.5,a-.18,0,.4); balusters(kit,f,8.05,10.4,a+.02,.95,.56,detail);
      kit.material='white'; f.block(0,f.l,b-.35,b-.1,0,.14); f.block(0,f.l,b-.1,b+.12,0,.32);
      // slate over the plain part
      kit.material='slateDark'; f.block(.05,7.8,b+.12,b+4.9,0,.08); kit.material='white'; f.block(0,7.8,b+4.8,b+5,0,.16);
      for(const u of [2.9,6.3]) { kit.material='white'; f.block(u-.85,u+.85,b+.5,b+.75,.08,.3); f.block(u-.62,u+.62,b+.75,b+2.6,.08,.26); for(const s of [-1,1]) { f.block(u+s*.75-.13,u+s*.75+.13,b+.75,b+1.3,.08,.22); f.block(u+s*.68-.06,u+s*.68+.06,b+1.3,b+1.8,.08,.2); } f.block(u-.78,u+.78,b+2.6,b+2.78,.08,.36); f.block(u-.45,u+.45,b+2.78,b+2.98,.08,.3); kit.material='timberDark'; f.block(u-.45,u+.45,b+.9,b+2.45,.26,.29); kit.material='glass'; for(const v of [u-.39,u+.03]) f.panel(v,v+.36,b+.97,b+2.38,.3); }
      // the tower
      drawn(kit,f,8.6,9.6,b+1.1,b+2.9,2,3,'timberDark',detail); carved(kit,f,9.1,.5,b+1.1,b+2.9); kit.material='white'; f.slab(7.7,f.l+.05,b+3.9,b+4.15,-.1,.3);
    }}],
  // 5550. Olive green, three storeys: a wide arched door, stone heads with a mask in the middle.
  [798100957,{floors:[3,2.95,4.61],
    rows:{0:[[pane(1.55,1.1,.02,1.85,[2,2],{frame:'timberDark',rise:.25}),d(4.6,.5,2.1,{colour:'timber',fanlight:true})],
      ...[[.5,2.15],[.45,2.25]].map(([p,q])=>[pane(1.58,.96,p,q,[2,2],{frame:'timberDark'}),pane(4.5,.5,p,q,[1,2],{frame:'timberDark'})])]},
    look:{wall:'tileGlazed',band:'stone',wide:.17,corners:undefined},
    draw:({kit,side,y,levels})=>{
      const f=side(0), [,a,b]=levels;
      kit.material='white'; f.block(0,.2,y-.5,y+10,0,.08); f.block(f.l-.3,f.l,y-.5,y+10,0,.08);
      kit.material='stone'; f.block(.3,2.85,y+2.2,y+2.42,0,.1); f.block(1.4,1.75,y+2.2,y+2.55,.1,.16); f.block(3.9,5.3,y+2.27,y+2.5,0,.1); f.block(4.45,4.75,y+2.27,y+2.62,.1,.16);
      for(const [at,p,q] of [[a,.5,2.15],[b,.45,2.25]]) for(const [u,h] of [[1.58,.96],[4.5,.5]]) { f.block(u-h-.22,u+h+.22,at+q+.16,at+q+.3,0,.12); f.block(u-h-.22,u+h+.22,at+p-.17,at+p-.02,0,.14); for(const s of [-1,1]) f.block(u+s*(h+.05)-.07,u+s*(h+.05)+.07,at+p-.3,at+p-.17,0,.1); if(at===a) f.block(u-.13,u+.13,at+q+.1,at+q+.42,.12,.18); }
      f.block(1.48,1.68,a+.5,a+2.15,-.2,.03); f.block(1.48,1.68,b+.45,b+2.25,-.2,.03);
      kit.material='clayPale'; f.block(.2,f.l-.3,y+9.3,y+9.45,0,.06); f.block(0,f.l,y+9.95,y+10.25,0,.14); f.block(0,f.l,y+10.25,y+10.5,0,.28);
    }}],
  // 3317. Ochre over a white foot: four low windows with bars, four tall ones with curved heads over them.
  [193608409,{floors:[2.75,3.65,1.3],
    rows:{0:[[1.65,3.4,5.15,6.9].map(u=>pane(u+.1,.44,1.15,2,[2,1],{grille:'bars'})),[1.65,3.4,5.15,6.9].map(u=>wine(u+.1,.46,.4,2.25,{rise:.16})),none]},
    look:{wall:'limeHoney',low:'limeOld',band:'stone',wide:.14},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0), a=levels[1];
      kit.material='white'; for(const u of [0,f.l-.35]) f.block(u,u+.35,y+2.75,y+6.1,0,.07); f.block(0,f.l,a-.14,a+.04,0,.1); f.block(0,f.l,y+6.05,y+6.3,0,.16); f.block(0,f.l,y+6.3,y+6.45,0,.28);
      for(const u of [1.75,3.5,5.25,7]) { kit.material='stone'; f.block(u-.65,u+.65,a+.22,a+.38,0,.2); kit.material='iron'; bars(kit,f,u-.5,u+.5,a+.4,a+1.05,.16,.1,detail); }
    }}],
]);
/** The gabled dormers of 1856, their middles along the front. */
const lucarnes=[6.6,11.7] as const;

type Roof={ was:number; eaves:number; ridge:number; slopes:readonly (readonly [number,number,number])[]; groups:number[][]; finish?:CompoundRoof['finish'];
  caps?:(o:readonly P[])=>NonNullable<CompoundRoof['caps']> };
const stack=(o:readonly P[],u:number,v:number,top:number)=>({plane:[0,0,top] as [number,number,number],chimney:true,ring:box(o,u-.35,u+.35,v-.35,v+.35)});
// Planes over the plots, metres along the first wall and in from it: rise along, rise inwards, height at the first corner.
// The planes of one group cut each other down, the highest group shows.
const roofs=new Map<number,Roof>([
  [985208035,{was:75.51,eaves:84.9,ridge:90.5,
    slopes:[[0,1.6,84.95],[0,.4,86.1],[0,-.37,91.05], [1,0,88],[-1,0,92.9],[0,.9,88],[0,-1,93.3],[-20,0,188], [.75,0,78.1],[-.75,0,101.7],[0,.75,88],[0,-.8,92.2],[20,0,-174]],
    groups:[[0,1,2],[3,4,5,6,7],[8,9,10,11,12]],
    caps:o=>lucarnes.flatMap(u=>[{plane:planes(o,[[.55,0,86.75-.55*(u-.75)]])[0],finish:'tile' as const,ring:box(o,u-.75,u,.6,2.6)},{plane:planes(o,[[-.55,0,86.75+.55*(u+.75)]])[0],finish:'tile' as const,ring:box(o,u,u+.75,.6,2.6)}])}],
  [394775551,{was:75.01,eaves:87,ridge:90,slopes:[[0,.8,86.9],[0,.5,87.35],[0,-.5,92.6]],groups:[[0,1,2]],
    caps:o=>[{plane:[0,0,88.65],finish:'tile',ring:box(o,2.35,4.45,.5,3.2)}]}],
  // The roof of the offices falls to a gutter across the middle.
  [642294113,{was:74.78,eaves:91.3,ridge:93.5,slopes:[[0,0,91.32],[0,20,2],[0,.06,92.8],[0,-.14,94.85],[0,.165,86.9]],groups:[[0],[1,2,3],[4]],finish:'white'}],
  [193314852,{was:74.75,eaves:85.4,ridge:88.8,slopes:[[0,.57,85.65],[0,-.6,92.1],[.55,0,84.2],[-.56,0,101.1],[0,0,85.35],[-20,0,707],[0,0,83.7]],groups:[[0,1,2,3],[4,5],[6]]}],
  [1537582162,{was:74.18,eaves:83.7,ridge:86.1,slopes:[[.5,0,83.9],[-.4,0,87.6],[0,-.45,90.4],[0,.9,83.6]],groups:[[0,1,2,3]],caps:o=>[stack(o,8.7,14.3,86.1)]}],
  [1120288034,{was:83.6,eaves:95.7,ridge:98.4,slopes:[[0,.5,95.75],[0,-.42,100.55],[0,1,96.5],[20,0,-58],[0,0,98.1],[0,-.42,100.9]],groups:[[0,1],[2,3,4,5]]}],
  // 2230: a short wing to the street with a cross gable to the east, the body behind it turned by 45 degrees.
  // The ridges are those of the laser; the slopes to the two streets and the stairs are laid so that their tiles end at one height, 85.2 m at 0.34 m from the wall: the panorama of September 2026 has
  // one cornice round all those corners (ticket 1317). Fitted each for itself, the slopes ended up to half a metre apart.
  [48927218,{was:75.79,eaves:85.2,ridge:88.7,
    slopes:[[.744,0,85.47],[-.85,0,90.7],[0,.934,85.52],[0,-1,97.5],[0,.684,85.43],[0,-1.05,92.7],[5,0,70.5],[-.37,-.42,93.89],[.548,.622,80.95],[.555,-.5025,95],[-.555,.5025,84.22]],
    groups:[[0,1,2,3],[4,5,6],[7,8,9,10]]}],
  [1245758939,{was:81.31,eaves:84.3,ridge:84.3,slopes:[[0,0,84.3]],groups:[[0]],finish:'gravel'}],
  // Yards: a flat slab, a gable beside a flat roof, two ranges of a shed.
  [1624365886,{was:80.51,eaves:84.2,ridge:84.2,slopes:[[0,0,84.2]],groups:[[0]],finish:'gravel',caps:o=>[{plane:[0,0,86.1],finish:'white',ring:box(o,.05,.9,.3,6.3)},{plane:[0,0,86.1],finish:'white',ring:box(o,.9,2.9,3.05,3.95)}]}],
  [776502860,{was:84.06,eaves:87.85,ridge:89.1,slopes:[[0,0,87.87],[.55,0,84.2],[-.8,0,96.2]],groups:[[0],[1,2]],finish:'slate',caps:o=>[{plane:[0,0,88.75],finish:'white',ring:box(o,2.3,3.5,.4,4.4)}]}],
  [297869068,{was:84.36,eaves:89.2,ridge:93.1,slopes:[[0,-.2,90.4],[.5,0,82.9],[-.5,0,98.1],[.5,0,85.5],[-.5,0,100.7],[0,20,40],[0,-20,352]],groups:[[0],[1,2],[3,4,5,6]]}],
]);

/** 2230, the house with the turned body. */
const turned=48927218;
export const venancio545Seeds=[...fronts.keys()];
export const venancio545Roofs=[...roofs.keys()];
export const venancio545House=(h:House):House=>{
  const o=h.outline, r=roofs.get(h.seed);
  if(!o || !r || !onFloor(h,r.was)) return h;
  // The old profile and the corner room of the record give way to the planes. Side walls keep what the record says of them.
  // 2230 keeps its profile: the heights of its storeys hang on it.
  return {...h,...(h.front && h.seed!==turned ? {front:{...h.front,profile:undefined,atticWing:undefined}} : {}),lidar:{eaves:r.eaves,ridge:r.ridge,compound:{slopes:planes(o,r.slopes),groups:r.groups,finish:r.finish,caps:r.caps?.(o)}}};
};
/** The way in to the sunken yard of 234: a block faced with dark stone, its west edge on the slope. Built after the laser of 2024. */
export function yardGate(kit:Kit,h:House) {
  const o=h.outline!, l=Math.hypot(o[1][0]-o[0][0],o[1][1]-o[0][1]), u=[(o[1][0]-o[0][0])/l,(o[1][1]-o[0][1])/l];
  const at=(s:number,v:number,y:number)=>new Vector3(o[0][0]+u[0]*s+u[1]*v,h.floor+y,o[0][1]+u[1]*s-u[0]*v);
  const face=(v:number)=>[at(1.3,v,-.8),at(5.4,v,-.8),at(5.4,v,4.3),at(2.3,v,4.3)], p=face(-.05), q=face(3.2);
  kit.material='stoneSeFoot'; kit.quad(p[0],p[1],p[2],p[3]); kit.quad(q[1],q[0],q[3],q[2]);
  for(const [i,j] of [[1,2],[2,3],[3,0]]) kit.quad(p[i],q[i],q[j],p[j]);
}
export const isYardGate=(h:House,year:number)=>year===2026 && h.seed===1976946130 && h.outline?.length===9;
export const venancio545=(h:House,look:Look):Look=>fronts.has(h.seed) ? dress(h,look,{...fronts.get(h.seed)!,follow:true}) : look;
