import type { House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress } from './castro479.ts';
import { w } from './flores483.ts';
import { face, sheet, type Sheet, type Wall } from './carmo505.ts';
import { border, box, free, light, niche, raked } from './junqueiroFronts533.ts';
import { along, blind, pipe, slab, spot } from './afonsoFronts584.ts';
import { crossed, eave, gate, glazed, length, rail, shaped, sloped, store } from './nicolauFronts569.ts';
import { back as rear, bare, crown, garages, guessed, leaf, stored } from './castilhoFronts606.ts';
import { loureiro623House, LOWER623 } from './loureiro623.ts';

// The fronts of Rua José Pinto Loureiro, 2026: Street View of January 2022 and June 2026.
// Openings measured on the pictures, metres along the wall from its left end and over the floor of the map. Walls that no street sees follow the storeys of the front, their lights are a guess.
// Names, signs, cables, boxes and what hangs on the walls later are left out. See dossiers/today/rua-jose-pinto-loureiro/loureiro-623.md. Roofs and plans: loureiro623.ts.

const WHITE='limeOld';
/** The back of a recess, a little wider than the opening: no slit is left round it. */
const back=(f:Wall,a:number,b:number,y0:number,y1:number,deep:number,paint:string,detail:number)=>rear(f,a-.03,b+.03,y0,y1+.04,deep,paint,detail);
type Draw=NonNullable<Sheet['draw']>;
type Pair=readonly [number,number];
type Four=readonly [number,number,number,number];
const none=(h:House,floors:readonly number[],es:readonly number[]):Record<number,Hole[][]>=>Object.fromEntries(es.map(e=>[e,floors.map(()=>[])]));
/** All walls of a house: those of the pictures, those against a neighbour, the rest a guess. */
const walls=(h:House,floors:readonly number[],seen:Record<number,Hole[][]>,closed:readonly number[],sill=1):Record<number,Hole[][]>=>({...guessed(h,floors,[...Object.keys(seen).map(Number),...closed],sill),...none(h,floors,closed),...seen});
/** How far the lowest floor lies under the floor of the map. */
const low=(h:House)=>LOWER623[h.seed] ?? 0;
/** Storeys from the floors over the map: the lowest starts at the floor of the house, the last ends at the eaves. */
const storeys=(h:House,ups:readonly number[])=>{ const k=low(h),all=[-k,...ups,h.lidar!.eaves-h.floor-k];return all.slice(1).map((v,i)=>v-all[i]); };
/** An opening between two places of the wall. */
const mid=(a:number,b:number)=>[(a+b)/2,(b-a)/2] as const;
const room=(a:number,b:number,y0:number,y1:number,deep:number)=>niche(...mid(a,b),y0,y1,deep);
const pane=(a:number,b:number,y0:number,y1:number,grid:Hole['grid']=[2,1],more:Partial<Hole>={})=>w(...mid(a,b),y0,y1,{grid,...more});
/** A garden wall, its bars and its gate stand at heights over the sea. */
const sea=(h:House,y:number)=>(v:number)=>y+v-h.floor;
/** A shed the map does not have, off the laser and the aerial: its front between two places, its depth behind it, the heights of its roof at the back and at the front. */
const shed=(f:Wall,p:P,q:P,deep:number,foot:number,back0:number,front:number,wall:string,roof:string)=>{ const g=along(f,p,q);free(g,wall,[0,g.l,foot,Math.min(back0,front)-.1,-deep,0]);sloped(g,roof,-.12,g.l+.12,-deep-.12,.12,back0,front,.12);return g; };
/** Bars on a garden wall from place to place, `high` over its top. */
const barred=(f:Wall,line:readonly (readonly [number,number,number])[],high:number,detail:number,paint:string)=>{ for(let i=0;i+1<line.length;i++) { const [p,q]=[line[i],line[i+1]],g=along(f,[p[0],p[1]],[q[0],q[1]]),n=Math.max(1,Math.round(g.l/2.2));for(let j=0;j<n;j++) { const v=p[2]+(q[2]-p[2])*(j+.5)/n;rail(g,g.l*j/n,g.l*(j+1)/n,v,v+high,0,detail,paint,.15); } } };
const shade=(a:number,b:number,y0:number,y1:number,drop:number,grid:Hole['grid']=[2,1],more:Partial<Hole>={})=>blind(...mid(a,b),y0,y1,drop,{grid,...more});
/** The height of the roof over a place before or behind a wall, over the floor of the house. */
const roofAt=(h:House,f:Wall,u:number,by:number)=>{ const {slopes,groups}=h.lidar!.compound!,[x0,z0]=h.outline![0],[x,z]=spot(f,u,by);return Math.max(...groups.map(g=>Math.min(...g.map(i=>slopes[i][0]*(x-x0)+slopes[i][1]*(z-z0)+slopes[i][2]))))-h.floor; };
/** The edge of the roof over a gable: a board under the tiles that follows the slopes, given by the places where they bend. */
const verge=(h:House,f:Wall,y:number,us:readonly number[],out:number,board:string,t=.16)=>{ for(let i=0;i+1<us.length;i++) { const [a,b]=[us[i],us[i+1]],[p,q]=[a,b].map(u=>y+roofAt(h,f,Math.max(.02,Math.min(f.l-.02,u)),-.05)+(u<0 ? u : u>f.l ? f.l-u : 0)*.3);raked(f,board,[a,p-t],[b,q-t],t-.02,-.02,out);raked(f,'capTile',[a,p-.02],[b,q-.02],.11,-.02,out+.03); } };

// ---- the seven houses of one design: a recess with balconies over the way in, a coloured field with one small light, a strip of wide windows, lights of the cellar under them.
type Flat={ floors:readonly number[]; panel:Four; mid:readonly [Pair,readonly Pair[]]; right:readonly [Pair,readonly Pair[]]; cellar:readonly Four[]; guard:Pair; entry:Four; field:string; breast:string; door:string; bars:string;
  /** the wall itself, and the inside of the recess */ wall?:string; inside?:string; frame?:string; drops?:readonly number[]; closed?:readonly number[]; foot?:readonly [number,string]; joints?:string; /** lights of the cellar without bars */ bare?:readonly number[] };
const flat=(h:House,o:Flat,ends:Record<number,readonly Hole[]>={},more?:Draw):Sheet=>{
  const k=low(h),floors=storeys(h,o.floors),F=o.floors,top=h.lidar!.eaves-h.floor-k-.3,ceil=(i:number)=>(F[i+1] ?? top+.24)-.24,A=.35,B=o.panel[0],drops=o.drops ?? [.2,.55,.1,.35],[M,Ms]=o.mid,R=o.right[0],E=o.entry,
    // A wide light begins at its floor, never in the storey under it.
    Rs=o.right[1].map(([a,b],i):Pair=>[Math.max(a,F[i]+.03),b]);
  const front=[...F.map((v,i)=>room(A,B,v,ceil(i),.9)),...Ms.map(([a,b])=>pane(M[0],M[1],a,b,[1,1])),...Rs.map(([a,b],i)=>shade(R[0],R[1],a,b,drops[i%drops.length],[3,1])),...o.cellar.map(([a,b,c,d])=>pane(a,b,c,d,[3,1],{pane:'plain',own:true})),{...room(E[0],E[1],E[2],E[3],.9),walk:'limeGrey'}];
  const closed=[1,3].filter(e=>!(e in ends));
  return {floors,rows:walls(h,floors,{0:stored(floors,k,front),...Object.fromEntries(Object.entries(ends).map(([e,list])=>[e,stored(floors,k,list)]))},closed),look:{wall:o.wall ?? WHITE,band:WHITE,wide:.05},
    draw:x=>{ const {kit,wall,y,detail}=x,f=wall(0),Y=(v:number)=>y+k+v,inside=o.inside ?? WHITE,[a,b,p0,p1]=o.panel;
      kit.material=o.field;face(f,a,b,Y(p0),Y(p1),.03,Ms.map(([v0,v1])=>[M[0]-.02,M[1]+.02,Y(v0),Y(v1)] as const));
      if(!detail && o.joints) { kit.material=o.joints;for(let v=p0+.3;v<p1-.05;v+=.3) for(const [l,r] of [[a,M[0]-.1],[M[1]+.1,b]] as const) if(r-l>.1) f.panel(l,r,Y(v-.008),Y(v+.008),.034); }
      for(const [v0,v1] of Ms) border(f,(M[0]+M[1])/2,(M[1]-M[0])/2+.08,Y(v0-.08),Y(v1+.08),WHITE,.08,.03);
      if(o.frame) for(const [v0,v1] of Rs) border(f,(R[0]+R[1])/2,(R[1]-R[0])/2+.1,Y(v0-.1),Y(v1+.1),o.frame,.1);
      if(o.foot) { kit.material=o.foot[1];face(f,0,f.l,Y(-k-.6),Y(o.foot[0]),.04,[[E[0],E[1],Y(-k-.6),Y(E[3])],...o.cellar.map(([l,r,c,d])=>[l,r,Y(c),Y(d)] as const)]); }
      box(f,WHITE,[0,A-.02,Y(E[2]-.4),Y(top),0,.05]);o.cellar.forEach(([l,r,c,d],i)=>{ if(!o.bare?.includes(i)) rail(f,l,r,Y(c),Y(d),.06,detail,o.bars,.15); });
      // The way in under the lowest balcony, two steps up to it.
      const G=back(f,E[0]+.02,E[1]-.02,Y(E[2]),Y(E[3]-.02),.9,inside,detail),m=(E[0]+E[1])/2;leaf(f,m-.85,m+.85,Y(E[2]),Y(E[3]-.05),G,detail,{paint:o.door,leaves:2,panes:1});kit.material='limeGrey';if(detail<2) slab(f,E[0]-.1,E[1]+.1,Y(E[2]-.3),Y(E[2]),-.9,.3);
      // A balcony to every storey: the floor, a closed breast a little before it, white bars at the sides, a wide sliding door at the back.
      const [g0,g1]=o.guard;F.forEach((v,i)=>{ const D=back(f,A+.02,B-.02,Y(v),Y(ceil(i)-.02),.9,inside,detail);light(f,(A+B)/2,1.2,Y(v+.04),Y(v+2.1),D,detail,{drop:[.25,0,.5,.15][(i+F.length)%4],cross:1});
        kit.material='limeGrey';slab(f,g0+.14,g1-.14,Y(v-.2),Y(v),-.02,1.02);free(f,o.breast,[g0,g1,Y(v-.27),Y(v+.91),1,1.11]);
        if(detail<2) for(const u of [g0+.16,g1-.16]) { const g=along(f,spot(f,u,1),spot(f,u,.02));rail(g,0,g.l,Y(v+.05),Y(v+.91),0,detail,'ironWhite',.13); }
        if(o.closed?.includes(i)) { glazed(f,g0+.05,g1-.05,Y(v+.91),Y(ceil(i)),1.04,4,detail,'ironWhite',.72);for(const u of [g0+.07,g1-.07]) { const q=u<1 ? [spot(f,u,.03),spot(f,u,1.02)] as const : [spot(f,u,1.02),spot(f,u,.03)] as const,g=along(f,q[0],q[1]);glazed(g,0,g.l,Y(v+.91),Y(ceil(i)),0,1,detail,'ironWhite',.72); } } });
      eave(f,y+crown(h,0),{out:.75,gutter:WHITE});eave(wall(2),y+crown(h,2),{out:.5,b:length(h,2),gutter:WHITE});more?.(x); }};
};

// ---- nº 53: nine storeys over the street. The passage under it is drawn by undercroft.ts.
const SLABS=[3.9,6.9,9.9,12.9,15.85,18.85,21.85];
type Bay={ balconies:readonly (readonly [a:number,b:number,door:Pair,from?:number])[]; lights:readonly (readonly [a:number,b:number,from?:number])[] };
const NORTH:Bay={balconies:[[0,3.4,[1,2.43]],[9.57,13.1,[10.67,12]],[15.67,19.4,[16.6,18.1],1],[23.9,27.3,[25.2,26.5],1]],lights:[[4.23,5.67],[7.43,8.9],[13.77,15.23],[19.7,21,1],[22.33,23.73,1]]};
const WEST:Bay={balconies:[[.05,2.5,[.6,2],1],[7.4,11.1,[8.7,10.2],1]],lights:[[3,4.4,1],[5.7,7.1,1],[11.5,13,1]]};
const EAST:Bay={balconies:[[.05,5,[.95,2.35]],[6.6,10.45,[7.6,9.1]]],lights:[[5.15,6.2]]};
const bays=({balconies,lights}:Bay,t:number):Hole[]=>SLABS.flatMap((s,i)=>[...balconies.filter(b=>i>=(b[3] ?? 0)).map(([,,[a,b]],j)=>shade(a,b,s+.02,s+2.1,[.3,.7,0,.5,.15,1][(i*2+j+t)%6],[2,1],{own:true})),...lights.filter(b=>i>=(b[2] ?? 0)).map(([a,b],j)=>shade(a,b,s+.95,s+2.07,[.4,0,.75,.2,1,.5,.1][(i*3+j+t)%7]))]);
/** Fields of red mosaic between bands of plaster, and the balconies with their bars. */
const mosaic=(f:Wall,Y:(v:number)=>number,bay:Bay,detail:number,cuts:readonly Four[]=[])=>{
  const holes:Four[]=[...cuts.map(([a,b,c,d]):Four=>[a,b,Y(c),Y(d)]),...SLABS.flatMap((s,i)=>[...bay.balconies.filter(b=>i>=(b[3] ?? 0)).map(([,,[a,b]]):Four=>[a-.03,b+.03,Y(s),Y(s+2.25)]),...bay.lights.filter(b=>i>=(b[2] ?? 0)).map(([a,b]):Four=>[a-.03,b+.03,Y(s+.92),Y(s+2.25)])])];
  f.kit.material='panelBrown';SLABS.forEach(s=>face(f,0,f.l,Y(s+.2),Y(s+2.2),.02,holes));
  SLABS.forEach((s,i)=>bay.balconies.filter(b=>i>=(b[3] ?? 0)).forEach(([a,b])=>{ const p=Math.max(.03,a),q=Math.min(f.l-.03,b);f.kit.material='limeDark';slab(f,p,q,Y(s-.2),Y(s),0,1.05);rail(f,p+.03,q-.03,Y(s+.05),Y(s+.95),1,detail,'ironPale',.15);if(detail<2) for(const u of [p+.05,q-.05]) { const g=along(f,spot(f,u,.98),spot(f,u,.03));rail(g,0,g.l,Y(s+.05),Y(s+.95),0,detail,'ironPale',.15); } }));
};
/** A balcony shut with white sheets and glass. */
const shutIn=(f:Wall,a:number,b:number,y0:number,y1:number,detail:number)=>{ free(f,WHITE,[a,b,y0,y0+.95,1.06,1.1]);glazed(f,a,b,y0+.95,y1,1.07,4,detail,'ironWhite',.75);for(const u of [a+.02,b-.02]) { const g=u<(a+b)/2 ? along(f,spot(f,u,.03),spot(f,u,1.07)) : along(f,spot(f,u,1.07),spot(f,u,.03));free(g,WHITE,[0,g.l,y0,y0+.95,-.02,.02]);glazed(g,0,g.l,y0+.95,y1,0,1,detail,'ironWhite',.75); } };

const sheets:Record<number,(h:House)=>Sheet>={
  // ---- east side, from the south
  // 3095, nº 18. Strips of red-brown brick, breasts of rough concrete, two balconies shut with glass.
  457443884:h=>flat(h,{floors:[2.16,5.19,8.2,11.16],panel:[3.08,8.37,2.14,13.7],mid:[[4.53,5.8],[[3.14,4.25],[6.19,7.27],[9.23,10.24],[12.07,13.13]]],right:[[8.4,10.17],[[2.21,4.27],[5.21,7.22],[8.2,10.12],[11.08,12.84]]],cellar:[[3.53,6.7,.92,1.58],[7.13,10.33,.92,1.58]],guard:[-.17,3.33],entry:[.8,3.08,-.45,1.6],
    field:'brickOrange',breast:'limeGrey',door:'bronzeWorn',bars:'ironWhite',closed:[1,3],joints:'brickGlazed'},{1:[5.19,8.2,11.16].flatMap(v=>[6,7.6].map(u=>pane(u-.28,u+.28,v+1.1,v+1.9,[1,1])))}),
  // 3043, nº 20. Pale grey-blue tiles, breasts dark and rough.
  393812621:h=>flat(h,{floors:[.63,3.66,6.69,9.67],panel:[3.05,8.2,.6,12.1],mid:[[4.55,5.75],[[1.63,2.87],[4.73,5.87],[7.68,8.83],[10.57,11.61]]],right:[[8.18,10.15],[[.65,2.87],[3.83,5.87],[6.86,8.85],[9.82,11.69]]],cellar:[[3.47,6.62,-.61,.02],[7.17,10.3,-.61,.02]],guard:[-.2,3.25],entry:[.5,3,-1.8,.11],
    field:'limeDove',breast:'limeDark',door:'timberWorn',bars:'ironWhite',bare:[0,1],drops:[.1,.4,.6,.2]}),
  // 3121, nº 22. Blue tiles.
  738744048:h=>flat(h,{floors:[1.33,4.33,7.29,10.17],panel:[3.08,8.2,1.31,12.6],mid:[[4.67,5.85],[[2.12,3.38],[5.18,6.36],[8.08,9.24],[10.98,12.09]]],right:[[8.22,10],[[1.31,3.33],[4.29,6.31],[7.22,9.17],[10.12,12.09]]],cellar:[[3.3,6.67,.22,.76],[7,10.1,.22,.76]],guard:[-.15,3.25],entry:[.5,3,-.89,.85],
    field:'azulejoLilac',breast:'limeSmoke',door:'bronzeWorn',bars:'ironWhite',drops:[.45,.15,.3,.6]}),
  // 3042, nº 24. Tiles of a grey violet, the north gable bare.
  126822620:h=>flat(h,{floors:[2.41,5.38,8.36,11.33],panel:[3.35,8.33,2.41,14],mid:[[4.95,6.17],[[3.28,4.52],[6.33,7.54],[9.32,10.51],[12.31,13.4]]],right:[[8.33,10.13],[[2.44,4.47],[5.46,7.5],[8.44,10.42],[11.41,13.35]]],cellar:[[3.55,7.05,1.29,1.94],[7.25,10.28,1.29,1.94]],guard:[.1,3.5],entry:[.6,3.3,-.07,1.96],
    field:'limeSlate',breast:'limeDark',door:'timberWorn',bars:'bronzeWarm',drops:[.3,.2,.5,.1]},{},({kit,wall,y})=>{ const g=wall(3);kit.material='limeCream';for(const [a,b] of [[0,g.l/2],[g.l/2,g.l]] as const) face(g,a,b,y-.6,y+Math.min(...[a+.05,b-.05].map(u=>roofAt(h,g,u,-.05)))-.05,.02); }),
  // 3398, nº 32. Strips of red brick, the south gable of bare cement with one column of small lights.
  1069867774:h=>flat(h,{floors:[2.06,5.08,8.05,10.97],panel:[3,8.05,2.04,13.75],mid:[[4.45,5.58],[[3.08,4.29],[6.04,7.23],[8.98,10.16],[11.91,13.1]]],right:[[8.05,10],[[2.11,4.26],[5.1,7.21],[8.06,10.08],[10.97,12.95]]],cellar:[[3.6,6.4,1.14,1.72],[6.95,10,1.14,1.72]],guard:[-.1,3.2],entry:[.6,2.95,-.51,1.52],
    field:'brickOrange',breast:'limeGrey',door:'timberWorn',bars:'ironWhite',joints:'brickGlazed',drops:[.5,.25,.1,.4]},{1:[2.06,5.08,8.05,10.97].map(v=>pane(4.35,4.85,v+1.1,v+1.8,[1,1]))},({kit,wall,y,detail})=>{ const g=wall(1),hole=[2.06,5.08,8.05,10.97].map((v):Four=>[4.3,4.9,y+v+1.05,y+v+1.85]);kit.material='limeSmoke';const n=detail ? 6 : 14;
      for(let i=0;i<n;i++) { const a=g.l*i/n,b=g.l*(i+1)/n;face(g,a,b,y-.6,y+Math.min(roofAt(h,g,a+.02,-.05),roofAt(h,g,b-.02,-.05))-.04,.015,hole); } }),
  // 3451, nº 34. Tiles with a brown pattern, in the recess too, a rough white foot, breasts of blue-grey mosaic.
  1925160688:h=>flat(h,{floors:[1.71,4.68,7.65,10.62],panel:[3,7.5,1.69,13.3],mid:[[4.4,5.5],[[2.58,3.73],[5.55,6.73],[8.54,9.63],[11.51,12.6]]],right:[[7.6,9.45],[[1.7,3.73],[4.62,6.73],[7.67,9.66],[10.58,12.5]]],cellar:[[3.8,6.3,.87,1.36],[6.6,9.6,.62,1.11]],guard:[-.1,3.2],entry:[.3,2.75,-.77,1.31],
    field:'mosaicSand',inside:'mosaicSand',breast:'limeSteel',door:'timberWorn',bars:'ironWhite',foot:[1.5,'limeAsh'],drops:[.2,.6,.35,.1]}),
  // 3282, nº 36. Front and north gable in strips of grey-yellow tiles, white frames, a foot of beige stone.
  1289441353:h=>flat(h,{floors:[1.9,4.89,7.88,10.82],panel:[4.72,5.98,1.9,13.5],mid:[[4.84,5.86],[[2.9,4.1],[5.86,7.05],[8.77,9.96],[11.73,12.94]]],right:[[8.6,10.45],[[1.96,4.17],[4.95,7.1],[7.91,10.04],[10.83,12.95]]],cellar:[[3.85,4.55,1.13,1.71],[4.8,5.7,1.13,1.71],[5.85,6.6,1.13,1.71],[7.3,8.4,.74,1.37]],guard:[0,3.5],entry:[.4,3,-.51,1.61],
    wall:'mosaicTaupe',inside:'mosaicTaupe',field:WHITE,breast:WHITE,door:'timberDark',bars:'ironWhite',frame:WHITE,foot:[1,'limeTan'],bare:[0,1,2],drops:[.35,.1,.5,.25]}),

  // ---- west side, from the south
  // 5272, nº 15. A long shed: a red door and a light with laths.
  1194938138:h=>bare(h,[h.lidar!.eaves-h.floor],'limeTan',({wall,y,detail})=>{ const f=wall(0),Y=(v:number)=>y+v;leaf(f,4.5,5.9,Y(.9),Y(3),.02,detail,{paint:'doorRed',leaves:2,field:'doorRed'});box(f,'slateDark',[8.2,10.4,Y(1.9),Y(2.9),0,.03]);if(detail<2) for(let v=2;v<2.9;v+=.14) box(f,'limeGrey',[8.25,10.35,Y(v),Y(v+.05),.03,.06]);
    // The yard lies up to 2 m over the street, held by a rough wall with rusty bars; a gate of two leaves at its south end.
    const A=sea(h,y),g=along(f,[713.05,-448.6],[713.05,-458.5]),q=along(f,[712.5,-458.5],[712.5,-466.2]);f.kit.material='lawn';slab(g,0,g.l,A(133.5),A(135.17),-10.5,0);slab(q,0,q.l,A(132.2),A(135.17),-9.95,0);
    shaped(f,([[713.2,-453.4,134.4,136.35],[713,-458.5,133.6,136.45],[712.65,-463.2,132.9,136.47],[712.35,-466.4,132.5,136.43],[709,-466.4,132.5,136.3],[703.2,-466.35,132.5,135.6]] as const).map(([x,z,a,b])=>[x,z,A(a),A(b)] as const),'rubbleDark',.15);
    barred(f,([[713.2,-453.7,136.35],[713,-458.5,136.45],[712.65,-463.2,136.47],[712.35,-466,136.45]] as const).map(([x,z,v])=>[x,z,A(v)] as const),.75,detail,'rust');
    shed(f,[691.5,-446.8],[691.5,-452.4],3.1,A(133),A(136.42),A(136.2),'limeTan','capTile');
    for(const [p,t] of [[along(f,[713.2,-452.95],[713.2,-453.45]),137.35],[along(f,[712.62,-463.25],[712.5,-464.45]),137.2],[along(f,[712.35,-465.9],[712.3,-466.75]),137.15]] as const) free(p,'rubbleDark',[0,p.l,A(132.6),A(t),-.22,.22]);
    gate(f,[713.3,-448.9,A(135.45)],[713.22,-452.93,A(135.1)],detail,{high:2,sheet:0,paint:'rust'});const w0=along(f,[713.3,-448.9],[713.22,-452.93]);if(detail<2) crossed(w0,.05,w0.l-.05,A(135.4),A(136.5),.02,detail,'rust',.24,.012); }),
  // 1773, nº 17. A tower of tan mosaic with slits, beside it three storeys of wide balconies over an open ground storey.
  1290039693:h=>{ const F=[4.5,7.45,10.45],floors=storeys(h,F),slits=[[4.85,7.2],[7.8,10.2],[10.85,13.45]] as const,a=2.95,b=9.6;
    const front=[...slits.flatMap(([p,q])=>[[.85,1.2],[1.85,2.25]].map(([l,r])=>pane(l,r,p,q,[1,3],{own:true}))),room(a+.05,b+.1,1.2,4.25,2.6),...F.flatMap((v,i)=>[[3.25,4.85],[5.75,7.45],[8.05,9.3]].map(([l,r],j)=>shade(l,r,v+.05,v+2.15,[1,1,.6,1,.8,1,.5,1,1][i*3+j])))];
    const south=F.map(v=>shade(10.85,12.15,v+.95,v+2.05,1));
    return {floors,rows:walls(h,floors,{0:stored(floors,0,front),8:stored(floors,0,south)},[2,3,7]),look:{wall:'ribAsh',band:WHITE,wide:.05},
      draw:({kit,wall,y,detail})=>{ const f=wall(0),Y=(v:number)=>y+v,A0=sea(h,y),T=14.2,cuts=slits.flatMap(([p,q])=>[[.85,1.2],[1.85,2.25]].map(([l,r]):Four=>[l,r,Y(p),Y(q)]));
        kit.material='ribAsh';face(f,0,a,Y(.4),Y(T),.03,cuts);kit.material='mosaicTaupe';box(f,'bronzeWorn',[1.27,1.78,Y(4.9),Y(T),.03,.06]);if(!detail) { kit.material='timberDark';for(let v=5.1;v<T;v+=.22) f.panel(1.27,1.78,Y(v),Y(v+.03),.064); }
        // The wall behind the balconies is dark, under each slab a beam.
        kit.material='timberWorn';F.forEach((v,i)=>face(f,a,b,Y(v),Y((F[i+1] ?? T)-.3),.02,[[3.2,4.9,Y(v),Y(v+2.2)],[5.7,7.5,Y(v),Y(v+2.2)],[8,9.35,Y(v),Y(v+2.2)]]));
        for(const v of F) { kit.material='limeGrey';slab(f,a+.02,b,Y(v-.28),Y(v),-.02,1.1);free(f,'ribAsh',[a+.02,b+.04,Y(v-.2),Y(v+.88),1.05,1.17]);for(const u of [b-.06]) { const g=along(f,spot(f,u,1.05),spot(f,u,.02));free(g,'ribAsh',[0,g.l,Y(v-.2),Y(v+.88),-.06,.06]);free(g,'ironWhite',[0,g.l,Y(v+1.27),Y(v+1.32),-.02,.02]); }
          free(f,'ironWhite',[a+.02,b,Y(v+1.27),Y(v+1.32),1.09,1.13],[a+.02,b,Y(v+1.07),Y(v+1.1),1.1,1.12]);if(detail<2) free(f,'ironWhite',...[0,1,2,3,4].map(i=>{ const u=a+.1+(b-a-.2)*i/4;return [u-.015,u+.015,Y(v+.88),Y(v+1.27),1.1,1.12] as const; })); }
        // The open ground storey: posts at its front, a garage door at its back.
        const D=back(f,a+.07,b+.08,Y(1.2),Y(4.2),2.6,'limeDark',detail);box(f,'limeGrey',[4.2,7,Y(1.2),Y(3.3),D,D+.03]);box(f,'ribAsh',[b-.15,b+.12,Y(.4),Y(4.3),-.3,.05]);box(f,WHITE,[a,f.l,Y(4.22),Y(4.5),-.02,.03]);
        shed(wall(3),[690.4,-479.7],[683.2,-479.1],3,A0(129.9),A0(133.85),A0(134.1),'limeAsh','capTile');
        // Its garden: a low white wall with black bars beside the open drive, a gate with steps, a higher wall up to the pier of nº 19.
        const A=sea(h,y),line=(...p:(readonly [number,number,number,number])[])=>shaped(f,p.map(([x,z,c,d])=>[x,z,A(c),A(d)] as const),WHITE,.11);
        line([711.85,-470.6,131.7,133],[711.4,-473,131.4,132.97],[711.2,-474.3,131.2,132.92]);barred(f,[[711.85,-470.6,A(133)],[711.4,-473,A(132.97)],[711.2,-474.3,A(132.92)]],.55,detail,'iron');line([711.2,-474.3,131.2,133.48],[711.12,-474.62,131.1,133.48]);
        gate(f,[711.1,-474.65,A(131.15)],[710.93,-475.87,A(131.1)],detail,{high:1.7,sheet:0,paint:'iron'});line([710.92,-475.9,130.9,133.54],[710.82,-476.5,130.8,133.55]);line([710.82,-476.5,130.8,133.36],[710.57,-477.72,130.6,133.34]);line([710.57,-477.72,130.6,133.95],[710.52,-478,130.6,133.95]);line([710.82,-476.5,131,132.95],[707.6,-476.3,132,132.95]);
        if(detail<2) { const g=along(f,[710.85,-474.7],[710.7,-475.85]);kit.material=WHITE;for(let i=0;i<8;i++) slab(g,.03,g.l-.03,A(130.9),A(131.35+i*.18),-.3*(i+1),-.3*i); }
        eave(f,y+crown(h,0),{out:1.2,gutter:WHITE});eave(wall(5),y+crown(h,5),{out:.6,gutter:WHITE});
        for(const [e,us] of [[8,[0,wall(8).l]],[1,[0,wall(1).l]]] as const) verge(h,wall(e),y,us,.35,WHITE); }}; },
  // 4862, nº 19A. White, two storeys, a door over a landing, cases of shutters over the lights.
  1603620251:h=>{ const floors=storeys(h,[3.45]),up=[[1.53,2.63],[5,5.92]] as const,front=[...up.map(([a,b],i)=>shade(a,b,4.33,6,[.35,.6][i])),shade(1.42,2.38,2.17,3.22,.3),{...room(5.08,6.05,1.05,3.25,.12),walk:'limeGrey'}];
    return {floors,rows:walls(h,floors,{0:stored(floors,0,front),3:stored(floors,0,[shade(8.2,9.15,4.18,5.5,.8)])},[1]),look:{wall:WHITE,band:WHITE,wide:.06},
      draw:({kit,wall,y,detail})=>{ const f=wall(0),g=wall(3),Y=(v:number)=>y+v;box(f,WHITE,...up.map(([a,b])=>[a-.08,b+.08,Y(6),Y(6.25),0,.16] as const));box(f,'limeGrey',...[...up.map(([a,b])=>[a,b,4.33] as const),[1.42,2.38,2.17] as const].map(([a,b,v])=>[a-.1,b+.1,Y(v-.09),Y(v),0,.1] as const));
        const H=back(f,5.1,6.03,Y(1.05),Y(3.23),.12,WHITE,detail);leaf(f,5.38,6.02,Y(1.05),Y(3.2),H,detail,{paint:'limeAsh',field:WHITE});kit.material='glass';f.panel(5.13,5.34,Y(1.2),Y(3.15),H+.02);
        // The landing, its steps down to the south along the wall, black bars round both.
        kit.material='limeGrey';slab(f,3,6.35,Y(-.2),Y(1.02),.02,1.15);for(let i=0;i<5;i++) slab(f,1.5+i*.3,1.8+i*.3,Y(-.2),Y(.17*(i+1)),.02,1.15);rail(f,3,6.35,Y(1.05),Y(1.8),1.1,detail);if(detail<2) { free(f,'iron',[1.52,1.55,Y(.2),Y(.95),1.08,1.11]);raked(f,'iron',[1.5,Y(.92)],[3,Y(1.77)],.04,1.08,1.12); }
        // The south side: a small roof of tiles on brackets over the door from the garden.
        border(g,6.875,.4,Y(2.75),Y(5.4),WHITE,.08,.07);leaf(g,6.48,7.27,Y(2.75),Y(4.95),.005,detail,{paint:'limeAsh',field:WHITE});kit.material='glass';g.panel(6.5,7.25,Y(5.02),Y(5.38),.02);
        raked(g,'rust',[6.1,Y(5.72)],[6.88,Y(6.02)],.09,.02,.85);raked(g,'rust',[6.88,Y(6.02)],[7.66,Y(5.72)],.09,.02,.85);raked(g,'capTile',[6.02,Y(5.79)],[6.88,Y(6.12)],.08,.02,.92);raked(g,'capTile',[6.88,Y(6.12)],[7.74,Y(5.79)],.08,.02,.92);if(detail<2) for(const u of [6.25,7.5]) { free(g,'rust',[u-.04,u+.04,Y(5.05),Y(5.72),.02,.1],[u-.04,u+.04,Y(5.62),Y(5.7),.1,.75]); }
        box(g,WHITE,[8.1,9.25,Y(5.5),Y(5.74),0,.16]);box(g,'limeGrey',[8.08,9.27,Y(4.08),Y(4.18),0,.1]);
        // The way to it: a landing, steps down to the street along the wall, the gate of nº 19 beside the corner.
        kit.material='limeGrey';slab(g,5.9,7.7,Y(.6),Y(2.73),.01,.95);for(let i=0;i<8;i++) slab(g,7.7+i*.24,7.94+i*.24,Y(.3),Y(2.56-i*.17),.01,.95);if(detail<2) { raked(g,'iron',[7.7,Y(3.5)],[9.6,Y(2.15)],.04,.9,.94);free(g,'iron',[5.95,7.7,Y(3.46),Y(3.5),.9,.94],...[5.95,6.8,7.68,8.6,9.56].map(u=>[u,u+.03,Y(u<7.7 ? 2.73 : 2.6-(u-7.7)*.71),Y(u<7.7 ? 3.47 : 3.47-(u-7.7)*.71),.9,.94] as const)); }
        const A=sea(h,y);gate(f,[710.5,-478.05,A(131)],[710.42,-478.95,A(130.95)],detail,{high:1.95,sheet:0,paint:'iron',leaves:1});
        for(const e of [0,2,3]) eave(wall(e),y+crown(h,e),{out:.5,board:WHITE,gutter:'limeGrey'});verge(h,wall(1),y,[0,wall(1).l/2,wall(1).l],.1,WHITE); }}; },
  // 2004, nº 21. Three bodies step down the street: lights and two porches, a veranda over a garage, a low wing with a terrace.
  1191938113:h=>{ const floors=storeys(h,[2.45,5.6]),B='doorMaroon';
    const mid0=[pane(6.95,8.05,.75,1.8),room(1.17,4.1,0,2.05,.25),room(.52,4.95,2.47,5.15,.7),room(5.35,8.35,2.47,5.15,.7),shade(2.4,3.5,6.35,7.45,.4)],south=[room(.1,2.54,2.48,5.3,1.2),room(.1,2.54,5.75,8.25,1.2),shade(4.28,5.37,6.53,7.55,.25),shade(4.28,5.37,3.34,4.5,.55)],north=[shade(1,3.1,.55,1.79,.35,[3,1]),room(.35,4.7,2.8,5,1)];
    const low=(e:number)=>stored(floors,0,Array.from({length:Math.max(1,Math.round(length(h,e)/3.6))},(_,i,n=Math.max(1,Math.round(length(h,e)/3.6)))=>[shade(length(h,e)*(i+.5)/n-.55,length(h,e)*(i+.5)/n+.55,.9,2.05,.4),shade(length(h,e)*(i+.5)/n-.55,length(h,e)*(i+.5)/n+.55,3.3,4.5,.2)]).flat());
    return {floors,rows:walls(h,floors,{0:stored(floors,0,mid0),8:stored(floors,0,south),2:stored(floors,0,north),3:low(3),4:low(4)},[1,5,7,9]),look:{wall:WHITE,band:WHITE,wide:.06},
      draw:({kit,wall,y,detail})=>{ const f=wall(0),s=wall(8),n=wall(2),Y=(v:number)=>y+v;
        // The middle: a foot of rough stone with a broad door, a veranda between posts of the same stone, tiles over it.
        kit.material='rubbleGrey';face(f,1.1,f.l,Y(-1.2),Y(2.25),.05,[[1.17,4.1,Y(0),Y(2.05)],[6.95,8.05,Y(.75),Y(1.8)]]);box(f,'rubbleGrey',[.16,.5,Y(2.45),Y(5.2),-.05,.06],[4.97,5.33,Y(2.45),Y(5.2),-.05,.06],[8.37,f.l,Y(2.45),Y(5.2),-.05,.06]);const G=back(f,1.19,4.08,Y(-.1),Y(2.03),.25,'limeAsh',detail);if(detail<2) for(let v=.1;v<2;v+=.17) box(f,'limeDark',[1.19,4.08,Y(v-.006),Y(v+.006),G,G+.006]);
        // A bed behind a low wall of the same stone, black bars on it.
        kit.material='rubbleGrey';slab(f,4.35,f.l-.02,Y(-1.8),Y(.2),.02,1);kit.material='hedge';slab(f,4.5,f.l-.2,Y(.2),Y(.62),.1,.85);rail(f,4.35,f.l-.02,Y(.2),Y(.8),.95,detail,'iron',.16);
        for(const [a,b] of [[.54,4.93],[5.37,8.33]] as const) { const V=back(f,a,b,Y(2.47),Y(5.13),.7,WHITE,detail);if(a<1) { light(f,2.5,.75,Y(2.5),Y(4.4),V,detail,{frame:WHITE,cross:3});light(f,4.15,.5,Y(3.3),Y(4.4),V,detail,{frame:WHITE}); } else light(f,6.9,.7,Y(3.2),Y(4.4),V,detail,{frame:WHITE}); }
        kit.material='limeGrey';slab(f,0,f.l,Y(2.25),Y(2.47),.0,.18);rail(f,.5,f.l,Y(2.5),Y(3.42),.1,detail,'iron',.13);
        raked(f,B,[0,Y(5.18)],[f.l,Y(5.18)],.1,0,1.2);for(let i=0;i<4;i++) { kit.material='capTile';slab(f,-.05,f.l+.05,Y(5.28+i*.11),Y(5.4+i*.11),0,1.25-i*.3); }free(f,'limeGrey',[0,f.l,Y(5.2),Y(5.32),1.25,1.36]);
        // Steps along the south body up to the veranda.
        if(detail<2) { kit.material='limeAsh';const t=13;for(let i=0;i<t;i++) slab(f,.02,1.08,Y(-.3),Y(2.45-2.35*i/t),.18+.18*i,.18+.18*(i+1)); }shaped(f,[[...spot(f,1.14,.15),Y(-.5),Y(3.4)],[...spot(f,1.14,2.6),Y(-.5),Y(1)]],WHITE,.07);
        // The south body: two porches over each other, tiles between them, dark boards under the eave.
        for(const [v0,v1] of [[2.3,5.3],[5.75,8.25]] as const) { const V=back(s,.12,2.52,Y(v0),Y(v1-.02),1.2,WHITE,detail);light(s,1.45,.62,Y(v0+.1),Y(v0+2.15),V,detail,{frame:WHITE,drop:.6,cross:2});rail(s,.1,2.54,Y(v0+.05),Y(v0+.95),.03,detail,'iron',.13); }
        raked(s,B,[-.1,Y(5.3)],[2.75,Y(5.3)],.08,0,.75);kit.material='capTile';for(let i=0;i<3;i++) slab(s,-.15,2.8,Y(5.38+i*.11),Y(5.49+i*.11),0,.8-i*.25);box(s,'limeGrey',[4.15,5.5,Y(6.43),Y(6.53),0,.1],[4.15,5.5,Y(3.24),Y(3.34),0,.1]);
        // The low wing: a wide light in a white wall over a foot of stone, a terrace with bars under the eave.
        kit.material='rubbleGrey';face(n,0,n.l,Y(-2),Y(-.47),.06);const V=back(n,.37,4.68,Y(2.8),Y(4.98),1,WHITE,detail);light(n,2.5,1,Y(2.85),Y(4.85),V,detail,{frame:WHITE,drop:.3});kit.material='limeGrey';slab(n,.05,4.95,Y(2.68),Y(2.8),.0,.06);rail(n,.1,4.9,Y(2.85),Y(3.85),.03,detail,'iron',.13);
        for(const e of [0,2,3,4,6,8]) eave(wall(e),y+crown(h,e),{out:e===0 ? .5 : .8,board:B,gutter:'limeGrey'});
        // A wall of stone with the door of nº 21A, then white laths, up to the next garden.
        const a:P=[704.95,-506.1],b:P=[705.1,-511.6],g=along(f,a,b);free(g,'rubbleGrey',[0,1.2,Y(-2.6),Y(.1),-.14,.14],[2.1,2.6,Y(-2.6),Y(.1),-.14,.14],[2.6,g.l,Y(-2.9),Y(-1.1),-.12,.12]);free(g,'rubbleGrey',[1.2,2.1,Y(.0),Y(.1),-.14,.14]);free(g,'timberWorn',[1.2,2.1,Y(-2.2),Y(0),-.03,.03]);if(detail<2) crossed(g,2.6,g.l,Y(-1.1),Y(.1),0,detail,WHITE,.22);free(g,WHITE,[2.6,g.l,Y(.08),Y(.14),-.03,.03]); }}; },
  // 2235, nº 25-27. Brick all over: a bay with two open rooms under the gable, an open corner, a garage set back.
  1755850409:h=>{ const k=low(h),floors=storeys(h,[1.2,3.9]),I='brickRose';
    const front=[pane(1.2,2.46,1.43,2.86,[4,4]),shade(1.2,2.46,4.03,5.29,1),pane(6.9,8.8,1.63,2.86,[5,3]),pane(6.6,8.9,-.53,.37,[3,1],{pane:'plain',own:true}),shade(13.5,14.85,4.05,5.4,.5),room(13.45,14.9,1.4,3.1,1.1),room(10,14.85,-1.45,.5,1),room(5.2,9.75,4.5,6.2,.9)];
    const side=[...[1.6,3.4].flatMap(u=>[[1.4,3.1],[4.1,5.7]].map(([a,b])=>room(u-.65,u+.65,a,b,1))),{...room(.5,4.6,-1.3,.5,2),surveyedEntry:true},shade(6.5,7.7,4.2,5.4,.3),shade(9.2,10.4,4.2,5.4,.6),shade(6.5,7.7,1.5,2.7,.2),shade(9.2,10.4,1.5,2.7,.5)];
    return {floors,rows:walls(h,floors,{0:stored(floors,k,front),1:stored(floors,k,side)},[2,3,5]),look:{wall:I,band:I,wide:.05},
      draw:({kit,wall,y,detail})=>{ const f=wall(0),g=wall(1),Y=(v:number)=>y+k+v,R=(u:number,by=.5)=>y+roofAt(h,f,u,Math.min(0,by-.55))-.12;
        // The bay: its front stands .55 m out, the upper room is open under the gable.
        const [a,b,c,d]=[3.9,10.9,5.2,9.75],O=.55,top=(u:number)=>R(u);kit.material=I;slab(f,a,b,Y(3.55),Y(3.75),0,O);face(f,a,b,Y(3.75),Y(8.3),O,[[c,d,Y(4.5),Y(6.2)],[c,d,Y(7),Y(8.3)]]);
        const us=[a,c,(c+7.2)/2,7.2,(7.2+d)/2,d,b];for(let i=0;i+1<us.length;i++) { const [p,q]=[us[i],us[i+1]];kit.quad(f.at(p,Y(8.3),O),f.at(q,Y(8.3),O),f.at(q,Math.max(Y(8.31),top(q)),O),f.at(p,Math.max(Y(8.31),top(p)),O),f.out);f.block(p,q,Y(6.9)+1.35,Y(8.3),O-.1,O); }
        const A=back(f,c+.02,d-.02,Y(4.52),Y(6.18),.9,I,detail);light(f,6.6,.7,Y(4.55),Y(6.05),A,detail,{cross:3});light(f,8.5,.7,Y(4.55),Y(6.05),A,detail,{cross:3});kit.material=I;f.panel(c,d,Y(7),Y(8.3),.03);light(f,7.5,.75,Y(7),Y(8.25),.03,detail,{cross:3});
        for(const v of [4.5,7]) { free(f,WHITE,[c,d,Y(v+.62),Y(v+.72),O-.12,O-.02]);box(f,WHITE,[c-.05,d+.05,Y(v-.07),Y(v),O,O+.08]); }if(detail<2) box(f,'leaf',[c+.2,d-.2,Y(4.5),Y(4.72),O-.02,O+.16]);
        // The corner that is open to both sides, the garage in its recess, pillars beside it.
        const C=back(f,13.47,14.88,Y(1.42),Y(3.08),1.1,I,detail);light(f,13.95,.4,Y(1.45),Y(2.95),C,detail,{cross:4});free(f,WHITE,[13.45,14.9,Y(1.95),Y(2.07),-.1,.02]);box(f,WHITE,[13.4,14.95,Y(1.33),Y(1.4),0,.08]);
        const G=back(f,10.02,14.83,Y(-1.45),Y(.48),1,I,detail);box(f,'limeSand',[10.35,12.05,Y(-1.45),Y(.4),G,G+.03]);if(detail<2) for(let v=-1.2;v<.35;v+=.24) box(f,'limeTan',[10.35,12.05,Y(v-.008),Y(v+.008),G+.03,G+.036]);box(f,I,[12.35,12.65,Y(-1.5),Y(.5),-.35,.02],[13.75,14.05,Y(-1.5),Y(.5),-.35,.02]);
        rail(f,6.6,8.9,Y(-.53),Y(.37),.07,detail,'ironWhite',.14);box(f,WHITE,...[[1.2,2.46,1.43],[6.9,8.8,1.63],[1.2,2.46,4.03],[13.5,14.85,4.05]].map(([p,q,v])=>[p-.06,q+.06,Y(v-.07),Y(v),0,.07] as const));
        for(const u of [1.6,3.4]) for(const [v0,v1] of [[1.4,3.1],[4.1,5.7]] as const) { const q=back(g,u-.63,u+.63,Y(v0+.02),Y(v1-.02),1,I,detail);light(g,u,.45,Y(v0+.05),Y(v1-.15),q,detail,{cross:3});free(g,WHITE,[u-.65,u+.65,Y(v0+.55),Y(v0+.66),-.1,.02]); }const Q=back(g,.52,4.58,Y(-1.45),Y(.48),2,I,detail);box(g,'limeTan',[1,3.6,Y(-1.45),Y(.35),Q,Q+.03]);
        for(const e of [1,7]) eave(wall(e),y+crown(h,e),{out:.8,board:'timberPale',gutter:'timberDark'});verge(h,f,y,[-.7,3.9,7.25,10.9,f.l+.7],.95,'timberPale',.2);verge(h,wall(4),y,[-.4,wall(4).l/2,wall(4).l+.4],.5,'timberPale',.2);
        // The garden north of it: the yard of the house is held by a wall with white pickets, then rusty bars over steps and a rough wall under ivy up to nº 49.
        const over=sea(h,y),put=(paint:string,half:number,...p:(readonly [number,number,number,number])[])=>shaped(f,p.map(([x,z,v0,v1])=>[x,z,over(v0),over(v1)] as const),paint,half);put('limeDark',.12,[702.1,-529.75,121,122.65],[693.3,-528.35,121,122.65]);const e=along(f,[702,-529.7],[696.6,-528.85]);free(e,WHITE,[0,e.l,over(122.8),over(122.86),-.03,.03],[0,e.l,over(123.1),over(123.16),-.03,.03]);if(detail<2) for(let u=.06;u<e.l-.08;u+=detail ? .4 : .17) free(e,WHITE,[u,u+.09,over(122.66),over(123.32),-.015,.015]);
        put('limeDark',.1,[702.05,-529.9,120.9,122],[701.8,-533.3,120.4,121.5]);barred(f,[[702.05,-529.9,over(122)],[701.8,-533.3,over(121.5)]],1,detail,'rust');
        put('limeDark',.12,[701.8,-533.3,120.3,122.75],[701.35,-538,119.8,122],[700.6,-541.5,119.2,121.1],[699,-545,118.4,120],[697.65,-546.85,118,119.65]);put('brickRose',.14,[701.8,-533.3,122.75,122.8],[701.35,-538,122,122.05],[700.6,-541.5,121.1,121.15]);put('hedge',.2,[700.5,-541.7,121,122.2],[699.6,-543.7,120.35,121.75],[698.95,-545,119.95,121.2],[697.75,-546.6,119.65,120.9]); }}; },
  // 6794. A carport of nº 25 behind its garden: tiles on dark posts.
  656452762:h=>{ const floors=[h.lidar!.eaves-h.floor],open=(e:number):Hole[][]=>{ const l=length(h,e);return l<2.5 ? [[]] : [[room(.15,l-.15,0,2.55,l>5 ? 2.2 : 1.6)]]; };
    return {floors,rows:Object.fromEntries([0,1,2,3,4,5].map(e=>[e,e<2 ? open(e) : [[]]])),look:{wall:'timberWorn',band:'timberWorn',wide:.03},
      draw:({wall,y,detail})=>{ for(const e of [0,1]) { const f=wall(e);back(f,.17,f.l-.17,y-.3,y+2.53,f.l>5 ? 2.2 : 1.6,'limeSmoke',detail);if(f.l>5) for(const u of [f.l/3,2*f.l/3]) free(f,'timberDark',[u-.07,u+.07,y-.3,y+2.55,-.2,-.06]); }for(const e of [0,1,2]) eave(wall(e),y+crown(h,e),{out:.3,board:'timberWorn',gutter:'timberDark'}); }}; },
  // 5810. An old house under ivy, its lights gone.
  1743779304:h=>{ const floors=[2.9,h.lidar!.eaves-h.floor-2.9];return {floors,rows:{...none(h,floors,[0,1,2,3,4,5]),4:[[room(1.2,2.1,0,2,.2),room(4.6,5.6,.8,1.9,.2)],[room(1.2,2.1,3.5,4.6,.2)]]},look:{wall:'rubbleGrey',band:'rubbleGrey',wide:0},
    draw:({wall,y})=>{ for(const [e,a,b,v] of [[0,.6,5.8,2.6],[5,2.4,6.8,2.5],[3,.5,3.6,3.6],[4,5.9,7.8,4.2]] as const) box(wall(e),'hedge',[a,b,y-.6,y+v,0,.18],[a+.6,b-.9,y+v,y+v+.35,0,.14]); }}; },
  // 3164, nº 49. Flat roofed: fields of dark red between white bands, a strip of ribbed sheet over the door.
  2140309697:h=>{ const k=low(h),floors=storeys(h,[2.95,5.85]),L=[1.33,4.04] as const,N=[7.76,10.67] as const,l=[[1.25,2.6],[4,5.2],[6.85,8.2]] as const,r=[[1.25,2.67],[4.23,5.55],[7.27,8.5]] as const,S='doorMaroon';
    const front=[...l.map(([a,b],i)=>shade(L[0],L[1],a,b,[.3,.15,.5][i],[3,1])),...r.map(([a,b],i)=>shade(N[0],N[1],a,b,[.2,.4,.1][i],[3,1])),room(4.76,6.5,0,1.9,.25)];
    return {floors,rows:walls(h,floors,{0:stored(floors,k,front)},[4]),look:{wall:WHITE,band:WHITE,wide:.04},
      draw:({kit,wall,y,detail})=>{ const f=wall(0),Y=(v:number)=>y+k+v,T=10.1,cutL=l.map(([a,b]):Four=>[L[0],L[1],Y(a-.6),Y(b)]),cutR=r.map(([a,b]):Four=>[N[0],N[1],Y(a-.6),Y(b)]);
        kit.material=S;face(f,0,4.35,Y(.3),Y(T-.35),.04,cutL);face(f,6.85,f.l,Y(.5),Y(T-.35),.1,cutR);face(f,4.35,6.85,Y(1.95),Y(T-.35),.02);
        box(f,S,[0,f.l,Y(T-.35),Y(T),0,.14]);box(f,WHITE,[0,4.35,Y(2.9),Y(3.1),.04,.07],[0,4.35,Y(5.55),Y(5.82),.04,.07],[6.85,f.l,Y(3.05),Y(3.27),.1,.13],[6.85,f.l,Y(6),Y(6.23),.1,.13]);box(f,'limeCream',[0,4.35,Y(-k-.4),Y(.3),0,.05],[6.85,f.l,Y(-k-.4),Y(.5),0,.12]);
        // Boxes for flowers that lean out under the lights.
        for(const [us,list,by] of [[L,l,.04],[N,r,.1]] as const) for(const [a] of list) { box(f,'limeCream',[us[0]-.08,us[1]+.08,Y(a-.12),Y(a),by,by+.3],[us[0]-.05,us[1]+.05,Y(a-.36),Y(a-.12),by,by+.24],[us[0]-.02,us[1]+.02,Y(a-.6),Y(a-.36),by,by+.16]); }
        // The stair behind ribbed sheets, a canopy over it, another over the door.
        box(f,'ironPale',[4.73,6.58,Y(2.33),Y(8.1),.02,.1]);if(!detail) { kit.material='slate';for(let u=4.8;u<6.55;u+=.12) f.panel(u,u+.03,Y(2.35),Y(8.08),.104); }box(f,S,[4.6,6.75,Y(8.1),Y(8.8),.02,.55]);box(f,'limeGrey',[4.27,6.85,Y(2.1),Y(2.33),.02,.95]);
        const H=back(f,4.78,6.48,Y(0),Y(1.88),.25,'limeCream',detail);leaf(f,4.8,6.46,Y(0),Y(1.86),H,detail,{paint:'slateDark',leaves:2,panes:2});box(f,'slateDark',[8.3,10.7,Y(-.2),Y(.2),.12,.14]);if(detail<2) for(let u=8.4;u<10.7;u+=.16) box(f,'limeGrey',[u,u+.03,Y(-.2),Y(.2),.14,.16]);free(f,S,...[.12,f.l-.12].map(u=>[u-.05,u+.05,Y(-.3),Y(T-.3),.13,.23] as const));
        for(const e of h.outline!.keys()) { const g=wall(e),c=y+crown(h,e);free(g,WHITE,[0,g.l,c-.1,Y(T),-.2,0]);free(g,'limeGrey',[-.02,g.l+.02,Y(T),Y(T+.07),-.23,.03]); } }}; },

  // ---- the block over the foot of the street
  296193885:h=>{ const k=low(h),floors=storeys(h,[.3,...SLABS]),N=4,shops=[[.4,2.9],[3.73,6.17],[7.1,9.5],[10.27,12.83],[13.57,15.3]] as const;
    const north=[...bays(NORTH,0),...shops.map(([a,b])=>pane(a,b,1.05,3.1,[3,1],{pane:'plain',own:true})),...[[.4,2.9],[3.73,6.17],[7.1,9.5],[10.27,12.83],[13.57,16.2]].map(([a,b])=>pane(a,b,-3.1,-.55,[3,1],{pane:'plain',own:true})),shade(25.4,26.9,4.9,5.95,.4),pane(25,26.3,1,2.9,[2,3]),pane(24.9,26.7,-3.1,-.55,[2,1],{pane:'plain',own:true})];
    const west=[...bays(WEST,2),shade(.35,1.65,4.65,6,.5),...SLABS.map((v,i)=>pane(15.1,15.65,v+.28,v+.88,[1,1],{own:true}))],east=[...bays(EAST,4),...[[.94,2.5],[4.4,5.95]].map(([a,b])=>pane(a,b,1.7,3,[2,1],{pane:'plain',own:true}))];
    return {floors,rows:{...none(h,floors,[1,3,5]),0:stored(floors,k,west),2:stored(floors,k,east),[N]:stored(floors,k,north)},look:{wall:'limeTan',band:'limeTan',wide:.05},
      draw:({kit,wall,y,detail})=>{ const Y=(v:number)=>y+k+v,n=wall(N),s=wall(0),e=wall(2),W='limeTan',arch=[16.6,24.5,0,6.1] as Four;
        mosaic(n,Y,NORTH,detail,[arch]);mosaic(s,Y,WEST,detail,[[5.4,12.8,0,6.1],...SLABS.map((v):Four=>[15.05,15.7,v+.23,v+.93])]);mosaic(wall(1),Y,{balconies:[],lights:[]},detail);mosaic(e,Y,EAST,detail);
        shutIn(n,23.93,27.25,Y(6.9),Y(9.6),detail);shutIn(s,.06,2.48,Y(6.9),Y(9.6),detail);
        // The lower storeys of the north front: show windows between piers of mosaic, a beam over the shops.
        kit.material='panelBrown';face(n,0,16.5,Y(1.05),Y(3.3),.02,shops.map(([a,b]):Four=>[a,b,Y(1.05),Y(3.3)]));face(n,24.6,n.l,Y(-.3),Y(3.9),.02,[[25,26.3,Y(1),Y(2.9)]]);box(n,'limeSmoke',[0,16.4,Y(-.5),Y(.12),0,.35],[24.6,n.l,Y(-.5),Y(-.2),0,.35]);
        kit.material='panelBrown';face(s,0,5.3,Y(.2),Y(3.6),.02);face(s,13,s.l,Y(.2),Y(3.6),.02);face(wall(1),0,wall(1).l,Y(.2),Y(3.6),.02);face(e,0,e.l,Y(.2),Y(3.6),.02,[[.94,2.5,Y(1.7),Y(3)],[4.4,5.95,Y(1.7),Y(3)]]);for(const [a,b] of [[.94,2.5],[4.4,5.95]] as const) rail(e,a,b,Y(1.7),Y(3),.06,detail,'ironWhite',.13);
        // Bands of mosaic on the east gable, the west one is white.
        const g=wall(3);kit.material='panelBrown';for(const v of SLABS) face(g,0,g.l,Y(v+.2),Y(v+2.2),.02);const v5=wall(5);for(let i=0;i<8;i++) { const a=v5.l*i/8,b=v5.l*(i+1)/8;kit.material=WHITE;face(v5,a,b,Y(-.5),y+Math.min(roofAt(h,v5,a+.05,-.05),roofAt(h,v5,b-.05,-.05))-.05,.02); }
        pipe(n,W,13.35,Y(.2),Y(24));pipe(s,W,11.3,Y(6.2),Y(24));
        // A deep dark fascia of concrete runs round under the roof.
        for(const q of [n,s,e]) { free(q,'limeSmoke',[-.05,q.l+.05,Y(24.05),Y(24.35),0,1.15]);free(q,'limeDark',[-.05,q.l+.05,Y(24.2),Y(25.25),1.05,1.2]);kit.material='limeSmoke';slab(q,-.05,q.l+.05,Y(25.05),Y(25.25),-.02,1.05); } }}; },

  // ---- garages and sheds
  266233467:h=>bare(h,[h.lidar!.eaves-h.floor],'limeTan',({wall,y,detail})=>{ store(wall(1),.47,2.9,y-.1,y+2.2,detail,'slateDark','iron');for(const e of [0,1,2,3]) free(wall(e),'limeGrey',[-.15,wall(e).l+.15,y+2.95,y+3.12,-.1,.2]); }),
  1310225807:h=>bare(h,[h.lidar!.eaves-h.floor],WHITE,({wall,y,detail})=>{ box(wall(2),'limeSmoke',[wall(2).l/2-.35,wall(2).l/2+.35,y+2.15,y+2.6,0,.03]);for(const e of [0,1,2,3]) free(wall(e),'limeGrey',[-.1,wall(e).l+.1,y+3.25,y+3.42,-.1,.15]); }),
  917811633:h=>bare(h,[h.lidar!.eaves-h.floor],'limeAsh',({wall,y,detail})=>{ garages(wall,2,[1.45,4,6.55,9.1],1.1,y+.1,y+2.2,detail,'limeDark');box(wall(2),'limeGrey',[0,wall(2).l,y+2.5,y+2.75,0,.2]); }),
  1507179530:h=>bare(h,[h.lidar!.eaves-h.floor],'limeAsh',({wall,y,detail})=>{ store(wall(0),.3,2.6,y-.6,y+2,detail,WHITE);const A=sea(h,y),g=shed(wall(0),[713.42,-554.25],[714.15,-551.6],6.2,A(116.9),A(121.62),A(121.22),'limeAsh','limeSmoke');store(g,.15,2.55,A(117.2),A(119.9),detail,'blueSteel'); }),
  741300723:h=>bare(h,[h.lidar!.eaves-h.floor],'limeAsh',({wall,y,detail})=>garages(wall,0,[1.7,4.6],1.2,y-1.3,y+1.3,detail,'limeDark')),
  351642941:h=>bare(h,[h.lidar!.eaves-h.floor],WHITE,({wall,y,detail})=>store(wall(0),.6,3.5,y-.6,y+1.6,detail,'limeGrey')),
  1346140876:h=>bare(h,[h.lidar!.eaves-h.floor],'limeAsh',({wall,y,detail})=>garages(wall,2,[2,5,8],1.2,y,y+1.3,detail)),
  1002811604:h=>bare(h,[h.lidar!.eaves-h.floor],'limeAsh',({wall,y,detail})=>store(wall(1),2.6,5.6,y,y+1.9,detail,'gateGreen','doorGreen')),
  // 1671. Garages sunk into the slope, their doors to a yard on the level of their floor.
  817613288:h=>bare(h,[h.lidar!.eaves-h.floor],'limeAsh',({wall,y,detail})=>{ const k=low(h),f=along(wall(0),[750,-551.34],[733.7,-551.34]),n=6;for(let i=0;i<n;i++) store(f,f.l*(i+.5)/n-1.15,f.l*(i+.5)/n+1.15,y+k-2.6,y+k-.55,detail,'limeDark'); }),
};
export const loureiroFronts623Seeds=Object.keys(sheets).map(Number);
/** The openings of a wall are cut from left to right. */
export const loureiroSheet623=(h:House):Sheet|undefined=>{ const s=sheets[h.seed]?.(h);return s && {...s,rows:Object.fromEntries(Object.entries(s.rows).map(([e,list])=>[e,list.map(q=>q && [...q].sort((a,b)=>a.u-b.u))]))}; };
/** The openings as measured, by wall and storey: for the test and for the next hand. */
export const loureiroOpenings623=(h:House):Record<number,(Hole[]|undefined)[]>|undefined=>loureiroSheet623(h)?.rows;
export const loureiro623=(h:House,look:Look):Look=>{
  // Whoever asks for the colours alone brings the house as the map has it, before its plan is corrected.
  const g=loureiro623House(h),own=h.front || !g.lidar?.compound ? undefined : loureiroSheet623(g);
  if(!own) return look;
  return {...dress(g,look,sheet(g,own)),measuredStoreys:true,seam:undefined,parapet:undefined};
};
