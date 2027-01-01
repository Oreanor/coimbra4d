import type { House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { strip } from '../../src/world3d/landmarks/parts.ts';
import { dress } from './castro479.ts';
import { d, w } from './flores483.ts';
import { face, sheet, type Sheet, type Wall } from './carmo505.ts';
import { border, box, free, light, niche, raked } from './junqueiroFronts533.ts';
import { along, blind, pipe, slab, spot } from './afonsoFronts584.ts';
import { crossed, eave, fence, gate, length, pier, rail, shaped, sloped, store, type Place } from './nicolauFronts569.ts';
import { back, bare, crown, garages, guessed, leaf, rows, stored } from './castilhoFronts606.ts';
import { adolfo619House, BLOCK, LOWER619 } from './adolfo619.ts';
import { arc as arch, band, level } from './evenBand.ts';

// The fronts of the northern half of Rua Adolfo Coelho, 2026: Street View of January 2022 and June 2026.
// Openings measured on the pictures, metres along the wall from its left end and over the floor of the map. Walls that no street sees follow the storeys of the front, their lights are a guess.
// Names, signs, cables, boxes and what hangs on the walls later are left out. See dossiers/today/rua-adolfo-coelho/adolfo-619.md. Roofs and plans: adolfo619.ts.

const WHITE='limeOld';
type Draw=NonNullable<Sheet['draw']>;
type Four=readonly [number,number,number,number];
const none=(h:House,floors:readonly number[],es:readonly number[]):Record<number,Hole[][]>=>Object.fromEntries(es.map(e=>[e,floors.map(()=>[])]));
/** All walls of a house: those of the pictures, those against a neighbour, the rest a guess. */
const walls=(h:House,floors:readonly number[],seen:Record<number,Hole[][]>,closed:readonly number[],sill=1):Record<number,Hole[][]>=>({...guessed(h,floors,[...Object.keys(seen).map(Number),...closed],sill),...none(h,floors,closed),...seen});
/** Leaves of a green shutter folded back on the wall. */
const folded=(f:Wall,y:number,u:number,half:number,y0:number,y1:number,detail:number,paint='doorGreen',wide=half)=>{ for(const a of [u-half-wide-.04,u+half+.04]) { box(f,paint,[a,a+wide,y+y0,y+y1,0,.05]);if(detail) continue;f.kit.material='timberDark';for(let v=y0+.14;v<y1-.06;v+=.12) f.panel(a+.05,a+wide-.05,y+v,y+v+.02,.054); } };
/** A shutter of green boards let down over a window. */
const green=(u:number,half:number,y0:number,y1:number)=>blind(u,half,y0,y1,1,{rollerFinish:'doorGreen',rollerSlit:'timberDark'});
/** Stone round an opening. */
const framed=(f:Wall,y:number,stone:string,list:readonly Four[],t=.14)=>{ for(const [u,half,y0,y1] of list) border(f,u,half+t,y+y0-t,y+y1+t,stone,t); };
/** A railing of thin bars that run along. */
const bars=(f:Wall,a:number,b:number,y0:number,y1:number,at:number,detail:number,iron:string,n=4)=>{ free(f,iron,...Array.from({length:detail>1 ? 1 : n},(_,i)=>{ const v=y1-(y1-y0)*i/n;return [a,b,v-.03,v,at-.015,at+.015] as const; }),[a,a+.03,y0,y1,at-.015,at+.015],[b-.03,b,y0,y1,at-.015,at+.015]); };
/** The raised ground of a garden between its street wall and the house. */
const garden=(f:Wall,street:readonly P[],house:readonly P[],y0:number,y1:number,paint='lawn')=>{ const a=street.map((p,i):[number,number]=>{ const q=house[i],l=Math.hypot(q[0]-p[0],q[1]-p[1]);return [p[0]+(q[0]-p[0])*.35/l,p[1]+(q[1]-p[1])*.35/l]; }),b=house.map((p):[number,number]=>[p[0],p[1]]);f.kit.material='limeDark';strip(f.kit,a,b,y0,y1-.05);f.kit.material=paint;strip(f.kit,a,b,y1-.05,y1); };
const P3=(x:number,z:number,y:number):Place=>[x,z,y];
/** A flat block of a yard between two lines on the map, its top of another paint. */
const block=({kit}:Wall,a:readonly P[],b:readonly P[],y0:number,y1:number,paint:string,top:string,t=.08)=>{ const p=a.map((q):[number,number]=>[q[0],q[1]]),q=b.map((r):[number,number]=>[r[0],r[1]]);kit.material=paint;strip(kit,p,q,y0,y1-t);kit.material=top;strip(kit,p,q,y1-t,y1); };

// ---- 4543, 5420, 5409, 4710: one design, two and two in mirror. The middle stands .9 m out with a loggia over an arched door, an open stair leads up to it before the wall beside.
type East={ paint:string; /** storey of the upper flat */ up:number; lights:readonly [Four,Four]; frame?:string; loggia:readonly [number,number]; /** top of the breast of the loggia and of the stair */ guard:number; arch:Four; /** foot of the stair, its guard there */ stair:readonly [number,number]; beside:{ wall:number; turn:number; light:Four }; rear:readonly number[]; party:readonly number[]; drops:readonly [number,number,number]; board:string; gutter:string; coping?:string; plinth?:readonly [number,number,string]; door:string; leaf:string };
/** How far the middle stands out; the garden lies nearly a metre over the street. */
const OUT=.9, GROUND=.85;
/** The edge of a steep roof: the tiles go on down their slope past the wall, a boarded soffit and the gutter hang at their lower end. */
const steep=(f:Wall,y:number,{a=0,b=f.l,out,fall=.53,board,gutter}:{ a?:number; b?:number; out:number; fall?:number; board:string; gutter:string })=>{
  const low=y-out*fall;sloped(f,'capTile',a,b,.02,out+.04,y+.07,low+.05,.1);free(f,board,[a,b,low-.14,low-.03,0,out]);free(f,gutter,[a,b,low-.08,low+.03,out,out+.12]);
};
const east=(h:House,o:East,more:Draw):Sheet=>{
  const e0=h.lidar!.eaves-h.floor,floors=[o.up,e0-o.up],head=e0-.45,[a,b]=o.loggia,c=(a+b)/2,half=(b-a)/2,[U,L]=o.lights,{wall:E,turn,light:S}=o.beside,left=o.stair[0]<a;
  const front=[blind(U[0],U[1],U[2],U[3],o.drops[0]),niche(c,half,o.guard,head,.8),blind(L[0],L[1],L[2],L[3],o.drops[1]),{...niche(o.arch[0],o.arch[1],GROUND,o.arch[2],.7),rise:o.arch[3]}];
  return {floors,rows:walls(h,floors,{0:stored(floors,0,front),[E]:stored(floors,0,[blind(S[0],S[1],S[2],S[3],o.drops[2])]),[turn]:stored(floors,0,[niche(length(h,turn)/2,.3,o.guard,head,.1)])},o.party),look:{wall:o.paint,band:o.frame ?? o.paint,wide:o.frame ? .12 : .05},
    draw:x=>{ const {kit,wall,y,detail}=x,f=wall(0),g=wall(E),Y=(v:number)=>y+v;
      // The loggia: a slab under it, a door at its back; the arch: a door with a small light.
      const H=back(f,a-.05,b+.05,Y(o.guard-.02),Y(head),.8,o.paint,detail);leaf(f,c-.38,c+.38,Y(o.guard),Y(o.up+2.03),H,detail,{paint:o.door,panes:o.door===WHITE ? 3 : 0,field:o.door===WHITE ? undefined : o.door});
      const A=o.arch,B=back(f,A[0]-A[1]-.05,A[0]+A[1]+.05,Y(GROUND),Y(A[2]+.12),.7,o.paint,detail);leaf(f,A[0]-.4,A[0]+.4,Y(GROUND),Y(A[2]),B,detail,{paint:o.leaf,panes:0,field:o.leaf});kit.material='glass';f.panel(A[0]-.2,A[0]+.2,Y(A[2]-.62),Y(A[2]-.2),B+.055);
      box(f,o.coping ?? o.paint,[a-.03,b+.03,Y(o.guard-.07),Y(o.guard+.01),0,.06]);
      // The stair: steps behind a guard of masonry that falls with them.
      const top=left ? a : b,[foot,low]=o.stair,n=Math.max(3,Math.round((o.guard-low)/.18)),s0=Math.sign(foot-top);
      if(detail<2) { kit.material='limeAsh';for(let i=0;i<n;i++) { const p=top+(foot-top)*i/n,q=top+(foot-top)*(i+1)/n;slab(f,Math.min(p,q),Math.max(p,q),Y(0),Y(o.up-(o.up-GROUND)*(i+.5)/n),-OUT+.02,-.1); } }
      const at=(u:number)=>spot(f,u,-.07),line=(u:number)=>o.guard+(low-o.guard)*(u-top)/(foot-top);
      shaped(f,[[...at(top),Y(0),Y(o.guard)],[...at(foot),Y(0),Y(low)]],o.paint,.07);const [p,q]=s0>0 ? [top,foot] : [foot,top];raked(f,o.coping ?? 'limeGrey',[p,Y(line(p))],[q,Y(line(q))],.06,-.17,.03);
      // Eaves follow each wall, a beam under the corner that stands free.
      for(const e of [0,E]) { const r=wall(e);steep(r,Y(crown(h,e)),{out:e ? .5 : .55,a:e===E ? -.02 : -.05,b:r.l+.05,board:o.board,gutter:o.gutter}); }
      // Over the short wall between them the edge of the tiles falls with the slope.
      { const t=wall(turn),c=(u:number)=>Y(crown(h,0)+.53*(turn<E ? u : t.l-u)),[p,q]=turn<E ? [-.6,t.l] : [0,t.l+.6];raked(t,'capTile',[p,c(p)-.02],[q,c(q)-.02],.09,0,.46);raked(t,o.board,[p,c(p)-.16],[q,c(q)-.16],.14,.4,.46); }
      for(const e of o.rear) steep(wall(e),Y(crown(h,e)),{out:.4,board:o.board,gutter:o.gutter});
      box(f,o.paint,left ? [a-.02,a+.16,Y(head-.16),Y(head+.1),-.02,.42] : [b-.16,b+.02,Y(head-.16),Y(head+.1),-.02,.42]);
      if(o.plinth) { const [v0,v1,m]=o.plinth;kit.material=m;face(f,0,f.l,Y(v0),Y(v1),.035,[[A[0]-A[1],A[0]+A[1],Y(GROUND),Y(A[2])]]);box(g,m,[0,g.l,Y(v0),Y(v1),0,.03]); }
      more(x); }};
};
/** A small room in the slope: a light in its face, tiles over it. */
/** The window of a room in the slope under its own small saddle roof, `deep` behind the street wall: glass [half, foot, head], height of the sides and rise to the ridge as in adolfo619.ts. */
const attic=(f:Wall,y:number,u:number,half:number,deep:number,[g,y0,y1]:readonly [number,number,number],side:number,rise:number,long:number,detail:number,frame:string,gable:string)=>{
  light(f,u,g,y+y0,y+y1,-deep+.01,detail,{stone:frame,wide:.08,drop:.95,cross:1});
  f.kit.material=gable;f.kit.quad(f.at(u-half,y+side,-deep+.012),f.at(u+half,y+side,-deep+.012),f.at(u+.01,y+side+rise,-deep+.012),f.at(u-.01,y+side+rise,-deep+.012),f.out);
  const low=.14*rise/half;for(const s of [-1,1]) { const p:[number,number]=[u+s*(half+.14),y+side-low+.01],q:[number,number]=[u,y+side+rise+.01];raked(f,'tile',s<0 ? p : q,s<0 ? q : p,.08,-deep-long,-deep+.2); }
};

// ---- 867
/** The line of a bay, cut finer, with how far along it each place lies. */
const arc=(from:number,to:number)=>{ const p=Array.from({length:to-from+1},(_,i)=>BLOCK[(from+i)%BLOCK.length]),out:[number,number,number][]=[];let s=0;const len=p.slice(1).reduce((t,q,i)=>t+Math.hypot(q[0]-p[i][0],q[1]-p[i][1]),0);
  for(let i=0;i+1<p.length;i++) { const l=Math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]);for(let j=0;j<8;j++) out.push([p[i][0]+(p[i+1][0]-p[i][0])*j/8,p[i][1]+(p[i+1][1]-p[i][1])*j/8,(s+l*j/8)/len]);s+=l; }
  out.push([...p[p.length-1],1] as [number,number,number]);return out; };
/** Iron of the French windows: two rectangles one in the other, tied at the corners. */
const geometric=(f:Wall,a:number,b:number,y0:number,y1:number,at:number,detail:number,iron='ribAsh')=>{ const t=.014,ring=(p:number,q:number,v0:number,v1:number)=>free(f,iron,[p,q,v1-t*2,v1,at-t,at+t],[p,q,v0,v0+t*2,at-t,at+t],[p,p+t*2,v0,v1,at-t,at+t],[q-t*2,q,v0,v1,at-t,at+t]);
  ring(a,b,y0,y1);if(detail>1) return;const m=(b-a)*.28,n=(y1-y0)*.3;ring(a+m,b-m,y0+n,y1-n);if(!detail) { crossed(f,a,a+m,y0,y1,at,1,iron,y1-y0,t);crossed(f,b-m,b,y0,y1,at,1,iron,y1-y0,t); } };
const BAYS:readonly (readonly [from:number,to:number,lights:readonly number[],notch:number])[]=[[37,42,[37,38,39,40,41],.48],[1,7,[1,2,3,5],.72],[8,12,[8,9,10],.66]];
const PINK='limeApricot', CREAM='plaster', K867=LOWER619[996494493];

const sheets:Record<number,(h:House)=>Sheet>={
  // ---- west side, from the south
  // 1225, nº 12. Grey roughcast, a strip of tiles with long lights over the way in, tiles on the ground floor.
  172336416:h=>{ const floors=[2.85,3.15,3.4],D=[.45,1,.2,.95,.6,1,.35,1,1];
    const front=[...rows([[13.45,.6],[16.67,1.22],[19.85,.65]],[[7.05,8.1],[3.9,5],[.75,1.85]],D),...rows([[4.5,1.1],[7.42,.58]],[[6.8,7.85],[3.9,4.9],[1.15,2.1]],[1,.6,1,.2,.9,1]),
      ...[[3,4.8],[6.05,7.6]].flatMap(([a,b])=>[9.97,11.7].map(u=>w(u,.2,a,b,{pane:'plain',grid:[1,1],own:true}))),niche(10.77,1.07,0,2.35,.6)];
    return {floors,rows:walls(h,floors,{0:stored(floors,0,front)},[1,7]),look:{wall:'limeAsh',band:'limeAsh',wide:.05},
      draw:({kit,wall,y,detail})=>{ const f=wall(0),Y=(v:number)=>y+v,T='limeDove',cut=front.map(q=>[q.u-q.half-.02,q.u+q.half+.02,Y(q.y0),Y(q.y1)] as const);
        kit.material=T;face(f,0,8.6,Y(-.5),Y(2.6),.02,cut);face(f,8.6,11.95,Y(-.5),Y(9.4),.03,cut);face(f,11.95,f.l,Y(-.5),Y(.55),.02,cut);
        if(!detail) { kit.material='limeSmoke';for(let v=.4;v<9.4;v+=.45) for(const [a,b] of [[8.6,9.7],[10.2,11.45]] as const) if(v>2.5 || b<10) f.panel(a,b,Y(v-.006),Y(v+.006),.034); }
        box(f,'limeAsh',[0,8.6,Y(2.6),Y(2.72),0,.1],[8.6,11.95,Y(2.45),Y(2.6),0,.3]);for(const u of [6.15,14.75]) pipe(f,WHITE,u,Y(0),Y(9.4));
        const H=back(f,9.72,11.82,Y(0),Y(2.33),.6,T,detail);leaf(f,9.8,10.75,Y(0),Y(2.15),H,detail,{paint:'slateDark',panes:2});kit.material='glass';f.panel(10.95,11.75,Y(.15),Y(2.15),H+.02);
        // The parapet round the roof, lower over the way in and round the terrace at the back.
        free(f,'limeAsh',[5.95,16.95,Y(8.9),Y(10.3),-12.28,-12.06]);free(f,'limeGrey',[5.93,16.97,Y(10.3),Y(10.37),-12.31,-12.03]);
          for(const e of h.outline!.keys()) { const g=wall(e),c=crown(h,e);if(e) { const t=e>2 && e<6 ? 9.2 : 10.3;free(g,'limeAsh',[0,g.l,Y(c-.1),Y(t),-.22,0]);free(g,'limeGrey',[-.02,g.l+.02,Y(t),Y(t+.07),-.25,.03]);continue; }
          for(const [a,b,t] of [[0,8.6,10.3],[8.6,11.95,9.75],[11.95,g.l,10.3]] as const) { free(g,'limeAsh',[a,b,Y(c-.1),Y(t),-.22,0]);free(g,'limeGrey',[a,b,Y(t),Y(t+.07),-.25,.03]); } } }}; },
  // 4440. A garage, its roof behind a parapet that falls to the north; an arched way with an iron gate beside it.
  2040372709:h=>bare(h,[3.05],'limeAsh',({kit,wall,y,detail})=>{ const f=wall(0),Y=(v:number)=>y+v;
    box(f,'limeGrey',[0,f.l,Y(2.75),Y(2.95),0,.14]);shaped(f,[[...spot(f,0,-.12),Y(2.95),Y(3.75)],[...spot(f,f.l,-.12),Y(2.95),Y(3.2)]],'limeSmoke',.11);
    box(f,'bronzeShadow',[1.05,4.15,Y(-.35),Y(2.05),0,.025]);if(detail<2) { for(let i=1;i<24;i++) box(f,'iron',[1.05+i*.129-.012,1.05+i*.129+.012,Y(-.3),Y(1.68),.025,.04]);for(let i=0;i<3;i++) box(f,'timberWorn',[1.14+i*1.01,2.05+i*1.01,Y(1.74),Y(1.98),.025,.03]); }
    const p:P=[647.3,-448.5],q:P=[647.72,-450.8],g=along(f,p,q),m=1.25,r=.72;free(g,'limeAsh',[0,m-r,Y(-.3),Y(2.95),-.14,.14],[m+r,g.l,Y(-.3),Y(2.95),-.14,.14],[m-r,m+r,Y(2.5),Y(2.95),-.14,.14]);free(g,'limeGrey',[0,g.l,Y(2.95),Y(3.05),-.2,.2]);
    const low=arch(m,Y(1.8),r,Math.PI,0,detail ? 8 : 16,.7/.72);kit.material='limeAsh';band(kit,{point:(u:number,o=0)=>spot(g,u,o),level:(v:number)=>v,n:[g.out.x,g.out.z]},low,level(low,Y(2.5)),-.14,.14);
    gate(f,P3(...spot(g,m-r,0),Y(-.2)),P3(...spot(g,m+r,0),Y(-.2)),detail,{high:1.55,sheet:0,paint:'iron'}); }),
  // 3529, nº 11. Two storeys on a rough foot, brown stone over and under the lights, pilasters at the corners, a gable with a balcony in the middle of the eave.
  623367505:h=>{ const floors=[3.9,h.lidar!.eaves-h.floor-3.9],us=[[1.5,.45],[4.85,.45],[8,.45],[10.95,.45]] as const,S='brickPale',front=rows(us,[[5.1,6.4],[1.4,2.7]],[1,.55,1,.9,.6,1,.3,1]);
    const gable=[w(4.85,.45,5.2,6.5,{grid:[2,1]}),w(4.85,.45,1.4,2.7,{grid:[2,1]})];
    return {floors,rows:walls(h,floors,{0:stored(floors,0,front),3:stored(floors,0,gable)},[1]),look:{wall:'limeTan',band:'limeTan',wide:.05},
      draw:({kit,wall,y,detail})=>{ const f=wall(0),g=wall(3),b=wall(2),Y=(v:number)=>y+v;
        for(const [u,half] of us) box(f,S,[u-half-.16,u+half+.16,Y(6.45),Y(6.7),0,.07],[u-half-.12,u+half+.12,Y(4.9),Y(5.1),0,.1]);box(f,'limeSand',...us.flatMap(([u,half])=>[[u-half-.14,u+half+.14,Y(2.8),Y(2.98),0,.12],[u-half-.1,u+half+.1,Y(1.22),Y(1.4),0,.09]] as const));
        box(f,'limeWarm',[.55,f.l-.55,Y(-.5),Y(.6),0,.05]);for(const [u] of us) { box(f,'dark',[u-.45,u+.45,Y(-.25),Y(.1),.05,.055]);if(detail<2) rail(f,u-.45,u+.45,Y(-.25),Y(.1),.08,detail,'iron',.1); }
        for(const [a,c] of [[0,.55],[f.l-.55,f.l]] as const) { box(f,S,[a,c,Y(.6),Y(8.05),0,.06],[a,c,Y(-.5),Y(.6),0,.08]); }
        box(f,S,[0,f.l,Y(7.72),Y(7.84),0,.1]);const edge={board:'limeSand',gutter:'slate'} as const;eave(f,Y(crown(h,0)),{...edge,out:.38,b:4.75});eave(f,Y(crown(h,0)),{...edge,out:.38,a:8.85});eave(b,Y(crown(h,2)),{...edge,out:.3});
        // The gable over the eave: a door to a balcony of concrete.
        light(f,6.8,.42,Y(8.45),Y(10.3),0,detail,{frame:'timberPale',cross:3,stone:S,wide:.1});kit.material='limeWarm';slab(f,5.75,7.85,Y(8.2),Y(8.34),0,.9);if(detail<2) for(const u of [6.05,7.55]) box(f,'limeWarm',[u-.09,u+.09,Y(7.85),Y(8.2),0,.55]);
        free(f,'limeWarm',[5.75,7.85,Y(9.15),Y(9.27),.78,.9],...Array.from({length:detail ? 4 : 9},(_,i)=>{ const u=5.78+(detail ? .67 : .2525)*i;return [u,u+.09,Y(8.34),Y(9.15),.8,.88] as const; }));for(const u of [5.75,7.76]) free(f,'limeWarm',[u,u+.09,Y(9.15),Y(9.27),0,.78]);
        light(b,b.l-6.8,.42,Y(8.7),Y(9.9),0,detail,{stone:S,wide:.1});
        // The yard behind this house and the next one is a white terrace on the level of the roof of 7636, a white shed stands on it. By the laser and the aerial photo.
        block(b,[[636.4,-466.8],[635.05,-463.6],[639.15,-462.2],[637.75,-457.2],[637.1,-454]],[[640.9,-466.8],[641.85,-464.9],[640.95,-462.1],[639.4,-457.2],[638.25,-453.6]],Y(-2.6),Y(.78),'limeSmoke',WHITE);block(b,[[637.9,-469.6],[637.9,-467]],[[640.6,-469.2],[640.6,-467]],Y(-2.6),Y(1.98),'limeSmoke',WHITE);
        // The south gable.
        light(g,4.85,.45,Y(8.75),Y(9.85),0,detail,{stone:S,wide:.12,cross:1});box(g,S,[4.2,5.5,Y(6.5),Y(6.72),0,.07],[4.25,5.45,Y(5),Y(5.2),0,.1],[0,g.l,Y(7.66),Y(7.8),0,.1]);for(const [a,c] of [[0,.6],[g.l-.6,g.l]] as const) box(g,S,[a,c,Y(-1.4),Y(7.66),0,.06]); }}; },
  // 6576, nº 10. Narrow and white, a terrace behind the parapet of the front, the top storey behind it.
  483001068:h=>{ const floors=[2.9,2.7],front=[blind(1.97,.47,3.45,5,1,{rollerFinish:'slateDark',rollerSlit:'iron'}),blind(1.35,.45,.1,1.9,1,{rollerFinish:'slateDark',rollerSlit:'iron',own:true}),d(2.98,.38,1.9,{colour:'slateDark'})];
    return {floors,rows:walls(h,floors,{0:stored(floors,0,front),2:stored(floors,0,rows([[1.4,.5]],[[3.8,5]],[.5]))},[1,3,4,5]),look:{wall:WHITE,band:WHITE,wide:.04},
      draw:({wall,y,detail})=>{ const f=wall(0),Y=(v:number)=>y+v;box(f,'limeGrey',[1.45,2.5,Y(3.36),Y(3.45),0,.09]);free(f,WHITE,[0,f.l,Y(5.45),Y(6.25),-.2,0]);free(f,'limeGrey',[0,f.l,Y(6.25),Y(6.32),-.23,.03]);for(const u of [.16,3.55]) pipe(f,WHITE,u,Y(-.2),Y(u<1 ? 5.3 : 6.2));
        light(f,2,1,Y(6),Y(7.9),-1.74,detail,{drop:.35,cross:1});free(f,'limeGrey',[0,f.l,Y(8.45),Y(8.6),-1.8,-1.6]); }}; },
  // 3841, nº 9. Yellow, boards of green before the lights, a strip of painted tiles over every opening.
  267827565:h=>{ const k=LOWER619[h.seed],floors=[2.75+k,h.lidar!.eaves-h.floor-2.75-k],front=[green(1.47,.52,3.4,4.45),green(5.4,.45,3.4,4.45),w(1.5,.47,.65,1.75,{grid:[2,3]}),green(5.4,.45,.65,1.75),niche(3.47,.47,-k,1.85,.3)];
    return {floors,rows:walls(h,floors,{0:stored(floors,k,front)},[1,2,3]),look:{wall:'limeHoney',band:'limeHoney',wide:.04},
      draw:({wall,y,detail})=>{ const f=wall(0),g=wall(1),Y=(v:number)=>y+k+v,c=y+crown(h,0);box(f,'azulejoUmber',...[[1.47,.55,4.47],[5.4,.48,4.47],[1.5,.5,1.77],[5.4,.48,1.77],[3.47,.5,1.88]].map(([u,half,v])=>[u-half,u+half,Y(v),Y(v+.14),0,.03] as const));
        folded(f,y+k,1.5,.47,.65,1.75,detail);const H=back(f,3.02,3.92,Y(-k),Y(1.83),.3,'limeHoney',detail);leaf(f,3.06,3.88,Y(-k),Y(1.83),H,detail,{paint:WHITE,panes:3});box(f,'limeGrey',...[[1.47,.6,3.4],[5.4,.52,3.4],[1.5,.6,.65],[5.4,.52,.65]].map(([u,half,v])=>[u-half,u+half,Y(v-.08),Y(v),0,.09] as const));
        // Two courses of tiles under the eave, a brown gutter; sheets on the gable over the lower roof.
        box(f,'tileLimed',[0,f.l,c-.24,c-.13,0,.16],[0,f.l,c-.13,c-.03,0,.3]);eave(f,c-.02,{out:.3,board:'tileLimed',gutter:'timberDark'});pipe(f,'timberWorn',f.l-.14,Y(0),c);
        if(detail<2) for(const s of [0,1]) { const [u0,u1]=s ? [9.5,6.75] : [6.75,0],v=(u:number)=>u<6.75 ? 5.48+.335*u : 7.74-.434*(u-6.75);const a=Math.min(u0,u1),b=Math.max(u0,u1);raked(g,'settsDark',[a,Y(v(a)-1.5)],[b,Y(v(b)-1.5)],1.42,.005,.03); } }}; },
  // 4443, nº 7. One storey, cut stone in thin plates.
  1076520649:h=>{ const floors=[h.lidar!.eaves-h.floor],front=[{...niche(.72,.37,0,1.95,.12),surveyedEntry:true},green(2.97,.47,.72,1.9)];
    return {floors,rows:walls(h,floors,{0:stored(floors,0,front)},[1,3]),look:{wall:'asphalt',band:'asphalt',wide:.03},
      draw:({kit,wall,y,detail})=>{ const f=wall(0),Y=(v:number)=>y+v,c=Y(crown(h,0)),cut=front.map(q=>[q.u-q.half-.14,q.u+q.half+.14,Y(q.y0-.14),Y(q.y1+.14)] as const);
        // Slate in thin strips on plates of .9 by .45 m, with white joints between the plates.
        if(detail<2) { const m=['stoneSeFoot','slate','bronzeWorn','settsDark'],cols=Math.ceil(f.l/.9);if(!detail) for(let i=0;i<58;i++) for(let j=0;j<cols*2;j++) { const t=(i*7+j*5+(i*j)%5)%9;if(t>5) continue;const a=j*.45+(i%3)*.11,v=-.4+i*.066;if(v>3.28) continue;kit.material=m[t%4];face(f,Math.min(f.l,a),Math.min(f.l,a+.3),Y(v),Y(v+.058),.008,cut); }
          kit.material='limeGrey';for(let v=-.1;v<3.3;v+=.45) face(f,0,f.l,Y(v-.011),Y(v+.011),.011,cut);for(let u=.9;u<f.l;u+=.9) face(f,u-.006,u+.006,Y(-.4),Y(3.33),.011,cut); }
        framed(f,y,'limeGrey',[[2.97,.47,.72,1.9]],.1);box(f,'limeGrey',[.22,.35,Y(-.1),Y(2.06),0,.05],[1.09,1.22,Y(-.1),Y(2.06),0,.05],[.22,1.22,Y(1.95),Y(2.08),0,.06]);
        const H=back(f,.36,1.08,Y(0),Y(1.94),.12,'limeSand',detail);leaf(f,.38,1.06,Y(0),Y(1.93),H,detail,{paint:'limeSand',field:'limeTan'});box(f,WHITE,[0,f.l,c-.2,c-.08,0,.16]);eave(f,c-.07,{out:.2,gutter:'timberDark'}); }}; },
  // 4581, nº 5. One storey, pale blue over a foot of ochre, the door in a recess with tiles at its side.
  1198692625:h=>{ const floors=[h.lidar!.eaves-h.floor],front=[green(1.32,.47,1.25,2.4),green(5.15,.4,1.3,2.45),niche(3.3,.4,.35,2.35,.45)];
    return {floors,rows:walls(h,floors,{0:stored(floors,0,front)},[1,2,3,5]),look:{wall:'limeIce',band:'limeIce',wide:.04},
      draw:({kit,wall,y,detail})=>{ const f=wall(0),Y=(v:number)=>y+v,c=Y(crown(h,0));kit.material='ochre';face(f,0,f.l,Y(-.8),Y(.85),.025,[[2.9,3.7,Y(.35),Y(2.35)]]);const H=back(f,2.92,3.68,Y(.35),Y(2.33),.45,'limeIce',detail);leaf(f,2.95,3.65,Y(.35),Y(2.33),H,detail,{paint:'timberPale',field:'timberWorn'});
        if(detail<2) { const g=along(f,spot(f,2.91,H),spot(f,2.91,-.02));box(g,'azulejoLilac',[0,g.l,Y(.35),Y(1.6),0,.015]); }box(f,'limeGrey',[.82,1.84,Y(1.17),Y(1.25),0,.08],[4.72,5.58,Y(1.22),Y(1.3),0,.08]);
        free(f,'limeGrey',[2.45,4.15,Y(-.5),Y(.1),.05,.6]);box(f,'limeGrey',[2.9,3.7,Y(.27),Y(.35),0,.05]);box(f,WHITE,[0,f.l,c-.2,c-.08,0,.14]);eave(f,c-.07,{out:.2,gutter:'timberDark'});pipe(f,'limeIce',6.5,Y(-.3),c); }}; },
  // 5819 and 6493, nº 1 and 3: one front rebuilt white, a door with a light over it at the south end, then a window with two low slits beside and under it, a garage and a wide window at the north one.
  570596340:h=>{ const floors=[h.lidar!.eaves-h.floor],SLITS=[[4.68,1.02],[8.58,.68]] as const;
    return {floors,rows:walls(h,floors,{5:stored(floors,0,[niche(1.48,.5,.8,3.55,.14),blind(4.68,1.02,2.85,4.62,.93,{grid:[1,1],rollerFinish:'ribAsh',rollerSlit:'slateDark',frame:'ribAsh',cellarLight:{half:1.02,y0:1.37,y1:1.82}}),w(8.58,.68,1.37,1.82,{pane:'dark'})]),6:[[]],1:stored(floors,0,rows([[2,.6],[6,.6]],[[2.9,4.1]],[.4,.7]))},[0,2,3,4]),look:{wall:WHITE,band:WHITE,wide:.03},
      draw:({kit,wall,y,detail})=>{ const f=wall(5),Y=(v:number)=>y+v;const H=back(f,1,1.96,Y(.8),Y(3.54),.14,'limeAsh',detail);leaf(f,1.02,1.94,Y(.84),Y(3.02),H,detail,{paint:'limeAsh'});kit.material='glass';f.panel(1.06,1.9,Y(3.1),Y(3.48),H+.02);if(detail<2) { kit.material='slateDark';for(const u of [1.38,1.54]) f.panel(u,u+.06,Y(1.3),Y(2.3-(u-1.38)),H+.046); }
        // Thin sills of grey stone; the door has no step, its sill lies level with the pavement.
        box(f,'limeSmoke',[3.6,5.76,Y(2.79),Y(2.85),0,.06],...SLITS.map(([u,half])=>[u-half-.05,u+half+.05,Y(1.3),Y(1.37),0,.06] as const));if(detail<2) for(const [u,half] of SLITS) border(f,u,half,Y(1.37),Y(1.82),'ribAsh',.06,-.07);
        for(const e of [5,6,1]) { const g=wall(e);eave(g,Y(crown(h,e)),{out:.42,gutter:WHITE}); }pipe(f,WHITE,.1,Y(.3),Y(5.1)); }}; },
  891126974:h=>{ const k=LOWER619[h.seed],floors=[2.7,h.lidar!.eaves-h.floor-2.7],front=[niche(1.72,1.55,-k+.02,2.05,1.1),blind(1.95,1.0,2.9,4.66,.68,{grid:[2,1],rollerFinish:'ribAsh',rollerSlit:'slateDark',frame:'ribAsh'})];
    return {floors,rows:walls(h,floors,{0:stored(floors,k,front),2:stored(floors,k,rows([[2,.55]],[[3.1,4.2]],[.5]))},[1,3]),look:{wall:WHITE,band:WHITE,wide:.03},
      draw:({wall,y,detail})=>{ const f=wall(0),Y=(v:number)=>y+k+v;const H=back(f,.19,3.25,Y(-k),Y(2.04),1.1,WHITE,detail);store(along(f,spot(f,.25,H),spot(f,2.85,H)),.03,2.57,Y(-k),Y(1.95),detail,'ribAsh','limeDark');
        box(f,'limeSmoke',[.88,3.02,Y(2.83),Y(2.9),0,.07]);for(const e of [0,2]) { const g=wall(e);eave(g,y+crown(h,e),{out:.42,gutter:WHITE}); }pipe(f,WHITE,f.l-.12,Y(-.4),Y(5.2)); }}; },
  // 5739. A flat white house down the alley, tall panes at both ends of its wall.
  974760097:h=>{ const floors=[h.lidar!.eaves-h.floor],l=length(h,1);
    return {floors,rows:walls(h,floors,{1:[[w(1.7,1.1,.55,4.1,{pane:'plain',grid:[1,1],own:true}),w(l-.65,.4,.9,4.1,{pane:'plain',grid:[1,1],own:true})]]},[0]),look:{wall:WHITE,band:WHITE,wide:.03},
      draw:({wall,y,detail})=>{ const Y=(v:number)=>y+v,f=wall(1);for(const e of h.outline!.keys()) { const g=wall(e);free(g,WHITE,[0,g.l,Y(4.3),Y(4.8),-.25,0]);free(g,'limeAsh',[-.02,g.l+.02,Y(4.8),Y(4.86),-.28,.03]); }
        box(f,'limeAsh',[.55,2.85,Y(.35),Y(.55),0,.05]);store(f,.65,2.75,Y(-.6),Y(.3),detail,WHITE,'limeAsh');box(f,'oxblood',[2.9,f.l,Y(-1.4),Y(-.35),0,.04]); }}; },
  // 867. Five storeys: bays with strips of glass under notched crowns, French windows between them, a wing over the drive on either side.
  996494493:h=>{
    const k=K867,floors=[3.4,3.5,2.9,3.1,h.lidar!.eaves-h.floor-12.9],LEVELS=[[10.4,11.8],[7.35,9],[4.3,5.9],[1,2.7]] as const,TALL=[[9.55,11.7],[6.45,8.5],[3.5,5.45],[.75,2.6]] as const,D=[0,0,1,.35,.95,0,1,.7,0,1,1,.15,0,.9,1,1],L=(e:number)=>length(h,e),n=h.outline!.length;
    const strips=Object.fromEntries(BAYS.flatMap(([,,es],b)=>es.map((e,i)=>[e,stored(floors,k,LEVELS.map(([a,c],j)=>{ const drop=[0,[.95,1,.85][b],0,1][j];return drop ? blind(L(e)/2,L(e)/2-.06,a,c,drop===1 ? 1 : i===1 ? .7 : 1,{grid:[1,1],own:true}) : w(L(e)/2,L(e)/2-.06,a,c,{grid:[es.length<4 ? 2 : i%2 ? 1 : 2,1],own:true}); }))])));
    const flat=[0,7] as const,tall=(e:number)=>stored(floors,k,TALL.map(([a,c],j)=>blind(L(e)/2,.96,a,c,D[(j*3+e)%D.length],{grid:[2,1]})));
    const slits=(e:number)=>stored(floors,k,[9.9,6.8,3.7].map(v=>w(L(e)/2,.2,v,v+1.5,{grid:[1,3],own:true})));
    const seen:Record<number,Hole[][]>={...strips,0:tall(0),7:tall(7),21:slits(21),30:slits(30)};
    for(const e of [13,35]) seen[e]=stored(floors,k,[9.55,6.45,3.52].map(v=>blind(L(e)/2,.5,v,v+2,.5)));
    // The court, January 2022: French windows at the corner next to the stair tower, narrow ones beside them, balconies at the far end of either wing over the garages.
    const UP=[9.52,6.42,3.52,.3] as const,far=[[14,L(14)-1.75,L(14)-.05],[34,.05,1.75]] as const;for(const [e,a,b] of far) seen[e]=stored(floors,k,UP.map((v,i)=>blind((a+b)/2,.5,v,v+2,[.3,1,.5,.9][i])));
    for(const [e,u] of [[15,L(15)-.75],[33,.75]] as const) seen[e]=stored(floors,k,UP.map((v,i)=>blind(u,.55,v,v+2,[.3,.2,1,.25][(i+e)%4],{grid:[2,1]})));for(const e of [18,31]) seen[e]=stored(floors,k,UP.map(v=>blind(L(e)/2,.32,v,v+1.95,.2,{grid:[1,1]})));
    return {floors,rows:walls(h,floors,seen,[4,6,11,12,23,36]),look:{wall:CREAM,band:CREAM,wide:.03},
      draw:({kit,wall,y,detail})=>{ const Y=(v:number)=>y+k+v,C=(e:number)=>crown(h,e)-k,holes=(e:number)=>(seen[e] ?? []).flat().map(o=>[o.u-o.half-.03,o.u+o.half+.03,y+o.y0-.03,y+o.y1+.03] as const);
        // Bays and wings are pink. Over the top lights of a bay a cream hoop, then its crown, cut open in one place.
        for(const [from,to,,notch] of BAYS) {
          for(let e=from;e<to;e++) { const f=wall(e%n);kit.material=PINK;face(f,-.012,f.l+.012,Y(-.6),Y(11.95),.012,holes(e));box(f,CREAM,[0,f.l,Y(12),Y(12.45),0,.16]);box(f,PINK,[0,f.l,Y(12.45),Y(12.7),0,.02]);for(const [a] of LEVELS.slice(0,3)) box(f,'limeAsh',[0,f.l,Y(a-.1),Y(a-.02),0,.07]);if(seen[e]) for(const [a,c] of LEVELS) { box(f,WHITE,[0,.06,Y(a),Y(c),0,.02],[f.l-.06,f.l,Y(a),Y(c),0,.02]);const v=c-(c-a)*.27;if(a===10.4 || a===4.3) box(f,WHITE,[.06,f.l-.06,Y(v-.035),Y(v+.035),-.1,-.03]); }if(seen[e]) for(const v of [2.74,9.03]) box(f,WHITE,[-.02,f.l+.02,Y(v),Y(v+.17),0,.13]); }
          const top=(t:number)=>{ const d0=Math.abs(t-notch),r=13.9+.85*Math.sin(Math.PI*t);return d0<.13 ? r-(1-d0/.13)*1.5 : r; },p=arc(from,to),line=p.map(([x,z,t])=>[x,z,Y(12.6),Y(top(t))] as const);shaped(wall(from),line,PINK,.1);shaped(wall(from),line.map(([x,z,,v])=>[x,z,v,v+.1] as const),CREAM,.13);
        }
        for(const e of [13,14,34,35]) { const f=wall(e);kit.material=PINK;face(f,0,f.l,Y(-.95),Y(C(e)),.012,holes(e)); }
        for(let e=0;e<n;e++) { if(BAYS.some(([a,b])=>e>=a && e<b)) continue;const f=wall(e),c=e===0 || e===7 ? 15.35 : C(e)+.12;free(f,e===13 || e===14 || e===34 || e===35 ? PINK : CREAM,[0,f.l,Y(C(e)-.15),Y(c),-.2,.012]);free(f,'limeGrey',[-.02,f.l+.02,Y(c),Y(c+.06),-.23,.04]); }
        // Iron before the French windows, a narrow roof over the ground floor.
        for(const e of flat) { const f=wall(e);for(const [a] of TALL.slice(0,3)) geometric(f,f.l/2-1,f.l/2+1,Y(a),Y(a+.95),.08,detail);box(f,'limeSmoke',[0,f.l,Y(2.95),Y(3.05),0,.3]);pipe(f,WHITE,e ? .12 : f.l-.12,Y(-.2),Y(15.2)); }
        // Balconies in the corner between the front and either wing, under a slab.
        for(const [e,a,b,out] of [[36,0,1.9,1.45],[12,2.7,L(12),1.27]] as const) { const f=wall(e);for(const v of [.3,3.4,6.35,9.45,12.55]) { kit.material=PINK;slab(f,a,b,Y(v-(v>12 ? .2 : .55)),Y(v),0,out);if(v>12) continue;geometric(f,a+.04,b-.04,Y(v),Y(v+.95),out-.05,detail);const s=e===36 ? b : a,g=along(f,spot(f,s,.03),spot(f,s,out-.05));geometric(g,0,g.l,Y(v),Y(v+.95),0,detail); }pipe(f,WHITE,e===36 ? 2.15 : 1.95,Y(-.8),Y(14.7)); }
        for(const [e,a,b] of far) { const f=wall(e);for(const v of UP) { kit.material=CREAM;slab(f,a,b,Y(v-.5),Y(v),0,1.15);geometric(f,a+.04,b-.04,Y(v),Y(v+.95),1.1,detail);for(const s of [a+.05,b-.05]) { const g=along(f,spot(f,s,.03),spot(f,s,1.1));geometric(g,0,g.l,Y(v),Y(v+.95),0,detail+1); } } }
        for(const [e,u,half] of [[15,L(15)-.75,.58],[33,.75,.58],[18,L(18)/2,.36],[31,L(31)/2,.36]] as const) { const f=wall(e);for(const v of UP) geometric(f,u-half,u+half,Y(v),Y(v+.95),.1,detail);if(half>.5) pipe(f,CREAM,e===15 ? 1.1 : f.l-1.1,Y(-3.6),Y(14.3)); }
        // Garages under the wings, a door at the head of the steps in the court behind.
        for(const [e,us] of [[14,[5.7,8.4]],[34,[2,4.7]]] as const) { const f=wall(e);box(f,'limeDark',[us[0]-1.5,us[1]+1.5,Y(-k),Y(-1),0,.015]);for(const u of us) store(f,u-1.2,u+1.2,Y(-k-.2),Y(-1.15),detail,'limeWarm','limeDark');box(f,CREAM,[0,f.l,Y(-1.05),Y(-.9),0,.05]); }
        const q=wall(23);leaf(q,1.2,2.7,Y(-1),Y(1.15),.03,detail,{paint:'timberDark',leaves:2,panes:2});kit.material='limeGrey';for(let i=0;i<8;i++) slab(q,1,2.9,Y(-3.6),Y(-1.05-i*.27),.02+i*.32,.34+i*.32);
        // The garden before it: a low white wall, a gate to the drive of the next house, a wall along that drive.
        const base=Y(-.25),o={wall:1,top:0,foot:CREAM,stone:WHITE,post:3};pier(q,P3(661.45,-496.15,base),P3(661.75,-496.3,base),1.25,WHITE);pier(q,P3(663.5,-496.95,base),P3(663.8,-497.1,base),1.25,WHITE);gate(q,P3(661.8,-496.3,base),P3(663.5,-496.95,base),detail,{high:1.05,sheet:0,paint:WHITE});
        fence(q,[P3(663.8,-497.1,base),P3(665.4,-498.3,base),P3(671.2,-500.1,base),P3(677.8,-501,base),P3(681.9,-501.9,base-.15),P3(685.5,-503,base-.3)],detail,o);pier(q,P3(685.5,-503,base-.3),P3(685.85,-503.1,base-.3),1.2,WHITE);
        fence(q,[P3(661.45,-496.2,base),P3(659.9,-501,base-.7),P3(657.7,-507,base-1.7)],detail,{...o,wall:1.05,foot:'limeSmoke'}); }}; },

  // ---- east side, from the south
  // 4686, nº 8B. White, granite round the lights, green boards, a balcony; the door up a flight of steps.
  1931668108:h=>{ const floors=[4.45,h.lidar!.eaves-h.floor-4.45],G='limeSmoke';
    const front=[green(1.68,.42,4.6,6.4),green(3.83,.47,5.4,6.4),w(5.6,.15,4.5,6.35,{pane:'plain',grid:[1,1],own:true}),w(1.68,.38,1.95,3.6,{grid:[1,1]}),w(3.8,.4,2.6,3.6,{grid:[1,1]}),niche(5.65,.37,1.85,3.7,.15)];
    return {floors,rows:walls(h,floors,{0:stored(floors,0,front)},[5]),look:{wall:WHITE,band:WHITE,wide:.03},
      draw:({kit,wall,y,detail})=>{ const f=wall(0),Y=(v:number)=>y+v,c=Y(crown(h,0));framed(f,y,G,[[1.68,.42,4.6,6.4],[3.83,.47,5.4,6.4],[5.6,.15,4.5,6.35]],.15);framed(f,y,G,[[1.68,.38,1.95,3.6],[3.8,.4,2.6,3.6]],.12);for(const [u,half,a] of [[1.68,.38,1.95],[3.8,.4,2.6]] as const) folded(f,y,u,half+.1,a,3.6,detail,'doorGreen',.44);
        box(f,G,[5.13,5.27,Y(1.85),Y(3.85),0,.06],[6.03,6.17,Y(1.85),Y(3.85),0,.06],[5.13,6.17,Y(3.7),Y(3.85),0,.06],[4.85,f.l,Y(3.95),Y(4.03),0,.55]);const H=back(f,5.3,6,Y(1.85),Y(3.69),.15,'slateDark',detail);leaf(f,5.32,5.98,Y(1.86),Y(3.68),H,detail,{paint:'slateDark'});
        kit.material=G;slab(f,.3,2.95,Y(4.28),Y(4.5),0,.8);rail(f,.34,2.91,Y(4.5),Y(5.45),.76,detail,'doorGreen',.16,.012);for(const u of [.36,2.89]) { const g=along(f,spot(f,u,.02),spot(f,u,.76));rail(g,0,g.l,Y(4.5),Y(5.45),0,detail,'doorGreen',.16,.012); }
        box(f,WHITE,[0,f.l,c-.45,c-.3,0,.12],[0,f.l,c-.3,c-.15,0,.3]);eave(f,c,{out:.5,gutter:'doorGreen'});pipe(f,'doorGreen',.12,Y(0),c-.2);for(const e of [1,2,3,4]) { const g=wall(e);free(g,'limeGrey',[0,g.l,Y(crown(h,e)-.02),Y(crown(h,e)+.07),-.12,.1]); }
        // Steps down to the gate between two low walls; the garden is raised.
        const yard=Y(.8);garden(f,[[651.9,-449.6],[651.35,-446]],[[655.9,-449.5],[654.6,-445.6]],Y(-.5),yard);for(let i=0;i<10;i++) { kit.material='limeGrey';slab(f,5,6.1,Y(-.6),Y(1.83-i*.19),i ? .55+i*.24 : 0,.79+i*.24); }
        shaped(f,[[...spot(f,6.18,0),Y(-.4),Y(2.7)],[...spot(f,6.18,.9),Y(-.4),Y(2.55)],[...spot(f,6.1,3),Y(-.4),Y(.95)]],WHITE,.09);shaped(f,[[...spot(f,4.92,.75),Y(-.4),Y(1.75)],[...spot(f,4.9,2.95),Y(-.4),Y(.9)]],'limeGrey',.08);
        const b=Y(-.25);fence(f,[P3(651.95,-449.4,b),P3(651.5,-446.75,b)],detail,{wall:.55,top:1.5,stone:'doorGreen',bars:'doorGreen',foot:'limeDark',post:1.4});const s=along(f,[652,-449.4],[651.55,-446.8]);free(s,'slateDark',[0,s.l,Y(.75),Y(1.3),-.1,-.06]);
        pier(f,P3(651.5,-446.7,b),P3(651.35,-445.9,b),1.5,WHITE);gate(f,P3(651.3,-445.8,b),P3(650.85,-444.6,b),detail,{high:1.5,sheet:.85,paint:'doorGreen'});pier(f,P3(650.82,-444.5,b),P3(650.76,-444.1,b),1.95,'limeSmoke');
        // The gate of the low house behind, nº 8A, and the old wall of its garden.
        free(along(f,[650.75,-444.05],[650.68,-443.1]),WHITE,[0,.92,Y(-.1),Y(.95),-.03,.03]);gate(f,P3(650.75,-444.05,Y(.95)),P3(650.68,-443.1,Y(.95)),detail,{high:.75,sheet:0,paint:WHITE,leaves:1});pier(f,P3(650.68,-443.05,b),P3(650.66,-442.75,b),1.95,'limeDark');fence(f,[P3(650.66,-442.7,b),P3(650.6,-438.8,b)],detail,{wall:1.25,top:0,foot:'limeDark',stone:'limeSmoke'});
        if(detail<2) for(const [x,z,v] of [[651.43,-446.3,1.32],[650.8,-444.3,1.78],[651.97,-449.5,1.75]] as const) { const g=along(f,[x,z-.11],[x,z+.11]);free(g,'doorGreen',[.07,.15,Y(v),Y(v+.1),-.04,.04],[.02,.2,Y(v+.36),Y(v+.44),-.09,.09]);free(g,'glassFrost',[.04,.18,Y(v+.1),Y(v+.36),-.07,.07]); } }}; },
  // 5159, nº 8C. Narrow: two loggias of brick behind white breasts, a tiled lean-to before them.
  2134548881:h=>{ const floors=[2.75,2.35,h.lidar!.eaves-h.floor-5.1],B='brickRed',front=[niche(1.26,1.13,5.15,6.95,.75),niche(1.26,1.13,2.85,4.85,.75)];
    return {floors,rows:walls(h,floors,{0:stored(floors,0,front)},[1,2,5]),look:{wall:WHITE,band:WHITE,wide:.03},
      draw:({kit,wall,y,detail})=>{ const f=wall(0),Y=(v:number)=>y+v,c=Y(crown(h,0)),l=f.l;
        for(const [v,t,u] of [[5.15,6.95,.72],[2.85,4.85,.75]] as const) { const H=back(f,.14,2.38,Y(v),Y(t-.02),.75,B,detail);if(!detail) { kit.material='limeTerra';for(let q=v+.3;q<t;q+=.3) f.panel(.14,2.38,Y(q-.006),Y(q+.006),H+.003); }light(f,u,.48,Y(v-(v<4 ? .1 : 0)),Y(v+(v<4 ? 1.65 : 1.42)),H,detail,{stone:WHITE,wide:.07,cross:4}); }
        kit.material=WHITE;slab(f,-.05,l,Y(4.92),Y(5.12),0,.12);bars(f,.1,l-.1,Y(5.2),Y(6),.06,detail,'limeSteel',5);box(f,WHITE,[.05,l-.05,Y(3.05),Y(3.55),0,.1]);bars(f,.45,l-.4,Y(3.55),Y(3.85),.05,detail,WHITE,1);for(const [a,b] of [[-.08,.45],[l-.4,l+.1]] as const) free(f,WHITE,[a,b,Y(3),Y(3.9),0,.16]);
        raked(f,WHITE,[-.1,c-.12],[l,c-.12],.1,0,.55);eave(f,c,{out:.5,gutter:WHITE});pipe(f,'doorGreen',l-.05,Y(3.9),c);for(const e of [3,4]) { const g=wall(e);eave(g,Y(crown(h,e)),{out:.3}); }
        // The lean-to: a wall with a door and a window a step back from the gate, tiles down to it, a wall of brick and concrete at its side.
        const D=2.5,g=along(f,spot(f,0,D),spot(f,l,D));kit.material=WHITE;slab(f,.05,l,Y(-.4),Y(1.85),D-.18,D);leaf(g,.12,.72,Y(-.1),Y(1.6),.02,detail,{paint:WHITE,panes:2});light(g,1.75,.5,Y(.35),Y(1.6),.01,detail,{stone:WHITE,wide:.05,cross:1});
        const S=(u0:number,u1:number,d0:number,d1:number,y0:number,y1:number,t:number,m:string)=>{ const {kit:q}=f,V=(u:number,v:number,e:number)=>f.at(u,v,e),up=f.at(0,1,0).sub(f.at(0,0,0));q.material=m;q.quad(V(u0,Y(y1),d1),V(u1,Y(y1),d1),V(u1,Y(y0),d0),V(u0,Y(y0),d0),up);q.quad(V(u0,Y(y1-t),d1),V(u1,Y(y1-t),d1),V(u1,Y(y0-t),d0),V(u0,Y(y0-t),d0),up.clone().negate());q.quad(V(u0,Y(y1-t),d1),V(u1,Y(y1-t),d1),V(u1,Y(y1),d1),V(u0,Y(y1),d1),f.out); };
        S(0,l+.1,0,2.85,3.05,1.95,.12,'tile');if(detail<1) for(let u=.1;u<l;u+=.22) S(u,u+.1,.02,2.87,3.1,2,.06,'tileOld');
        for(const [u,far] of [[-.1,3.3],[l+.12,2.9]] as const) { shaped(f,[[...spot(f,u,0),Y(-.4),Y(3.15)],[...spot(f,u,2.3),Y(-.4),Y(2.25)],[...spot(f,u,far),Y(-.4),Y(u<0 ? 1.95 : 2)]],'limeSmoke',.11);if(u<0) shaped(f,[[...spot(f,u-.12,.1),Y(1.5),Y(2.95)],[...spot(f,u-.12,2),Y(1.5),Y(2.2)]],'tilePale',.02); }
        // The rust-red gate, a pillar, a low wall to the next garden; grey gates and the dark wall of the garden south of it.
        const b=Y(-.35);gate(f,P3(652.88,-451.62,b),P3(652.38,-450.42,b),detail,{high:1.75,sheet:1.45,paint:'limeCoral'});pier(f,P3(652.35,-450.35,b),P3(652.22,-450.05,b),2.2,'limeSmoke');pier(f,P3(652.2,-450,b),P3(651.95,-449.45,b),1.85,WHITE);
        gate(f,P3(654.2,-453.95,b-.05),P3(653.05,-452.8,b-.05),detail,{high:1.75,sheet:1.15,paint:'ironPale'});fence(f,[P3(656.6,-458.85,b-.1),P3(655.54,-457.5,b-.1),P3(654.25,-454,b-.1)],detail,{wall:1.7,top:0,foot:'limeDark',stone:'limeSmoke'}); }}; },
  // 4710, nº 2. Yellow, brown boards at the eave.
  1489426413:h=>east(h,{paint:'limePrimrose',up:3.2,lights:[[1.27,.48,4.25,5.25],[1.28,.47,1.5,2.15]],loggia:[3.35,4.55],guard:3.93,arch:[4.02,.5,2.3,.42],stair:[7.1,1.6],beside:{wall:2,turn:1,light:[1.35,.47,4.2,5.1]},rear:[4],party:[7],drops:[.85,0,.85],board:'timberWorn',gutter:'timberWorn',door:'timberWorn',leaf:'timberWorn'},({wall,y,detail})=>{
    const f=wall(0),Y=(v:number)=>y+v,C='limePrimrose',b=Y(-.45);box(f,WHITE,...([[1.27,5.25],[1.28,2.15]] as const).map(([u,v])=>[u-.52,u+.52,Y(v),Y(v+.17),0,.1] as const));pipe(f,'timberWorn',.1,Y(.85),Y(6.3));attic(f,y,2.32,.6,1.1,[.31,7.08,7.8],8.3,.42,2.9,detail,WHITE,C);
    garden(f,[[658.75,-466.9],[656.75,-458.9]],[[662.9,-465.9],[661.2,-457.7]],Y(-.8),Y(.85));
    gate(f,P3(658.8,-466.75,b),P3(658.65,-465.9,b),detail,{high:1.6,sheet:1,paint:'timberWorn'});pier(f,P3(658.9,-467,b),P3(658.82,-466.78,b),1.75,C);pier(f,P3(658.62,-465.85,b),P3(658.5,-465.35,b),1.7,C);
    fence(f,[P3(658.5,-465.3,b),P3(657.95,-463.1,b),P3(657.15,-460.1,b)],detail,{wall:1.3,top:1.62,stone:'iron',bars:'iron',foot:C,post:1.75,pier:C});shaped(f,[[657.15,-460.1,b-.3,b+1.35],[657,-459.6,b-.3,b+1.4],[656.9,-459.25,b-.3,b+1.75],[656.8,-458.95,b-.3,b+2.1]],C,.12);
    // A yellow shed in the south corner of the garden, its roof falls towards the street.
    const p:P=[657.5,-460.2],q:P=[656.95,-458.9+.9],g=along(f,p,q);free(g,C,[0,g.l,Y(0),Y(2.35),-4.4,0]);free(g,'timberWorn',[-.15,g.l+.1,Y(2.35),Y(2.5),-4.5,.25]);box(g,'dark',[.25,.5,Y(1.1),Y(2),0,.02]);
    // Behind the house: a narrow block with a white flat roof up to the eave, by the laser and the aerial photo.
    const r=wall(4);free(r,C,[.1,r.l-.05,Y(-.5),Y(5.6),0,1.75]);free(r,WHITE,[.05,r.l-.03,Y(5.6),Y(5.72),0,1.85]); }),
  // 5409, nº 4.
  1195605856:h=>east(h,{paint:'limeSand',up:3.2,lights:[[3.73,.47,4.4,5.35],[3.73,.47,1.6,2.35]],frame:'limeGrey',loggia:[.35,1.55],guard:3.95,arch:[1.01,.52,2.3,.5],stair:[-2.55,1.55],beside:{wall:4,turn:5,light:[1.71,.44,4.3,5.15]},rear:[2],party:[1,3],drops:[.9,1,.9],board:'limeSand',gutter:'limeDark',plinth:[.75,1,'limeDark'],door:WHITE,leaf:WHITE},({wall,y,detail})=>{
    const f=wall(0),Y=(v:number)=>y+v,C='limeSmoke',b=Y(-.5);box(f,'limeSteel',...([[3.73,5.35],[3.73,2.35]] as const).map(([u,v])=>[u-.58,u+.58,Y(v+.04),Y(v+.2),0,.16] as const));pipe(f,WHITE,5.15,Y(.85),Y(6.3));
    box(wall(4),'limeSteel',[1.16,2.26,Y(5.19),Y(5.35),0,.16]);garden(f,[[661,-474.7],[658.9,-466.9]],[[666.3,-473.3],[663.1,-465.7]],Y(-.9),Y(.85));
    gate(f,P3(659.27,-468.03,b),P3(658.95,-467.08,b),detail,{high:1.55,sheet:.85,paint:'iron'});pier(f,P3(659.4,-468.45,b),P3(659.28,-468.1,b),1.75,C);
    fence(f,[P3(660.55,-473.5,b-.05),P3(659.42,-468.5,b)],detail,{wall:1.45,top:1.78,stone:'oxblood',bars:'oxblood',foot:C,post:1.75,pier:C});shaped(f,[[660.9,-474.65,b-.3,b+2.3],[660.8,-474.2,b-.3,b+2.3],[660.72,-473.9,b-.3,b+2.1],[660.6,-473.55,b-.3,b+1.85]],C,.13); }),
  // 5420, nº 6.
  444337361:h=>east(h,{paint:'plaster',up:3.35,lights:[[1.37,.49,4.55,5.5],[1.37,.49,1.45,2.3]],frame:WHITE,loggia:[3.5,4.6],guard:4.05,arch:[4.05,.5,2.3,.48],stair:[6.95,1.95],beside:{wall:2,turn:1,light:[1.49,.5,4.35,5.35]},rear:[4],party:[3,5],drops:[.8,1,.85],board:'timberWorn',gutter:'timberWorn',coping:WHITE,door:'timberDark',leaf:WHITE},({wall,y,detail})=>{
    const f=wall(0),Y=(v:number)=>y+v,b=Y(-.1);pipe(f,'timberWorn',.08,Y(.85),Y(6.6));attic(f,y,6.15,.52,2.2,[.4,8.5,8.94],8.95,.4,1.5,detail,WHITE,'brickRed');
    garden(f,[[663.1,-482.2],[661.1,-474.8]],[[667.7,-481.2],[666.3,-473.3]],Y(-.6),Y(.85));const q=wall(4);free(q,'limeSmoke',[-.9,3.4,Y(-.3),Y(4.3),.95,3.5]);free(q,'tileOld',[-1,3.5,Y(4.3),Y(4.42),.85,3.65]);
    gate(f,P3(661.62,-475.85,b),P3(661.3,-474.9,b),detail,{high:1.8,sheet:1.75,paint:'sheetTar',leaves:1});pier(f,P3(661.72,-476.15,b),P3(661.65,-475.9,b),1.85,'limeGrey');fence(f,[P3(663.1,-482.2,b-.15),P3(661.75,-476.2,b)],detail,{wall:1.15,top:0,foot:'limeTan',stone:'limeSmoke'});
    const s=along(f,[663.1,-482.2],[661.75,-476.2]);free(s,'sheetTar',[0,s.l,Y(1.05),Y(1.75),-.03,.03]);if(detail<2) free(s,'timberDark',...[.05,.25,.5,.75,.97].map(t=>[s.l*t-.03,s.l*t+.03,Y(1),Y(1.75),-.05,.05] as const)); }),
  // 4543, nº 8. Blue, white frames and coping.
  2010560067:h=>east(h,{paint:'limeDove',up:3.75,lights:[[3.9,.37,5.05,5.82],[3.9,.45,2.05,2.95]],frame:WHITE,loggia:[.75,1.87],guard:4.42,arch:[1.32,.53,2.85,.5],stair:[-2.05,1.75],beside:{wall:6,turn:7,light:[2.3,.38,4.72,5.7]},rear:[2],party:[1],drops:[0,1,.35],board:WHITE,gutter:WHITE,coping:WHITE,plinth:[.75,1.4,WHITE],door:'doorCrimson',leaf:WHITE},({wall,y,detail})=>{
    const f=wall(0),Y=(v:number)=>y+v,b=Y(.1);for(const [u,a,c] of [[3.9,5.05,5.82],[3.9,2.05,2.95]] as const) border(f,u,.63,Y(a-.18),Y(c+.2),WHITE,.2);pipe(f,WHITE,4.95,Y(.85),Y(6.9));const r=wall(5);eave(r,Y(crown(h,5)),{out:.35,gutter:WHITE});
    // The terrace is laid with boards, a rope on posts round it; white wall and doors to the street.
    garden(f,[[665.1,-490],[663.2,-482.35]],[[670.3,-488.4],[667.9,-481.3]],Y(-.5),Y(.85),'timberPale');const o={wall:1.35,top:0,foot:WHITE,stone:WHITE,post:3};fence(f,[P3(665.1,-490,b-.35),P3(663.2,-482.35,b)],detail,o);fence(f,[P3(670.4,-488.8,b),P3(665.1,-490,b-.2)],detail,{...o,wall:1.9});
    const g=along(f,[664.95,-489.2],[663.35,-482.9]);if(detail<2) { free(g,'timberHoney',...Array.from({length:6},(_,i)=>[i*g.l/5-.04,i*g.l/5+.04,Y(.85),Y(1.55),-.34,-.26] as const));free(g,WHITE,[0,g.l,Y(1.36),Y(1.4),-.32,-.28]); }
    for(const [a,c] of [[1.2,2.9],[4.9,5.9]] as const) box(along(f,[665.1,-490],[663.2,-482.35]),'limeAsh',[a,c,b-.3,b+1.15,.125,.14]); }),

  // ---- sheds and yards
  2145281466:h=>bare(h,[3.9],'limeSmoke',({wall,y,detail})=>{ for(const e of [0,1,2,3]) { const f=wall(e);box(f,'brickOrange',[0,f.l,y+3.1,y+3.85,0,.02]);free(f,'limeGrey',[-.05,f.l+.05,y+3.85,y+3.97,-.15,.12]); }leaf(wall(0),1.1,1.95,y,y+2,.02,detail,{paint:'timberWorn'}); }),
  1544795097:h=>bare(h,[2.5],'limeAsh',({wall,y,detail})=>leaf(wall(0),.7,1.55,y-.2,y+1.85,.02,detail,{paint:'timberWorn'})),
  924422560:h=>{ const floors=[h.lidar!.eaves-h.floor];return {floors,rows:{...none(h,floors,[0,1,2,3]),0:[rows([[1.7,.5],[4.6,.5]],[[.85,1.85]],[.3,.6])]},look:{wall:WHITE,band:WHITE,wide:.05}}; },
  1129638605:h=>bare(h,[h.lidar!.eaves-h.floor],'limeSmoke',({wall,y,detail})=>garages(wall,0,[2.6,6.6],1.3,y-.2,y+1.25,detail)),
  1599201655:h=>bare(h,[h.lidar!.eaves-h.floor],'limeSmoke',({wall,y,detail})=>leaf(wall(2),2,2.9,y-.3,y+1.6,.02,detail,{paint:'timberWorn'})),
  999429542:h=>bare(h,[.75],'limeSmoke'),
  1300014694:h=>bare(h,[2.8],'limeSmoke',({wall,y,detail})=>leaf(wall(0),1.2,2.1,y-.2,y+1.95,.02,detail,{paint:'timberWorn'})),
  984081339:h=>bare(h,[4.6],'limeAsh',({wall,y,detail})=>{ garages(wall,0,[3.2,7.6],1.5,y-.3,y+2.6,detail);
    // A low shed of sheets along the south wall, by the laser and the aerial photo.
    const f=wall(1);free(f,'limeAsh',[.2,6.8,y-.6,y+1.87,0,3.3]);free(f,'slate',[.05,6.95,y+1.87,y+1.97,0,3.45]); }),
  1797936467:h=>bare(h,[h.lidar!.eaves-h.floor],'limeAsh',({wall,y,detail})=>garages(wall,1,[2.6],1.3,y-.2,y+2.2,detail)),
  393948468:h=>bare(h,[h.lidar!.eaves-h.floor],'limeAsh',({wall,y,detail})=>leaf(wall(0),2.4,3.3,y-.2,y+2,.02,detail,{paint:'timberWorn'})),
};

export const adolfoFronts619Seeds=Object.keys(sheets).map(Number);
/** The openings of a wall are cut from left to right. */
export const adolfoSheet619=(h:House):Sheet|undefined=>{ const s=sheets[h.seed]?.(h);return s && {...s,rows:Object.fromEntries(Object.entries(s.rows).map(([e,list])=>[e,list.map(q=>q && [...q].sort((a,b)=>a.u-b.u))]))}; };
/** The openings as measured, by wall and storey: for the test and for the next hand. */
export const adolfoOpenings619=(h:House):Record<number,(Hole[]|undefined)[]>|undefined=>adolfoSheet619(h)?.rows;
export const adolfo619=(h:House,look:Look):Look=>{
  // Whoever asks for the colours alone brings the house as the map has it, before its plan is corrected.
  const g=adolfo619House(h),own=h.front || !g.lidar?.compound ? undefined : adolfoSheet619(g);
  if(!own) return look;
  return {...dress(g,look,sheet(g,own)),measuredStoreys:true,seam:undefined,parapet:undefined};
};
