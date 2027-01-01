import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { strip, type Plan } from '../../src/world3d/landmarks/parts.ts';
import { dress } from './castro479.ts';
import { d, roll } from './flores483.ts';
import { sheet, type Sheet, type Wall } from './carmo505.ts';
import { border, box, free, light, lip, niche } from './junqueiroFronts533.ts';
import { along, blind, pipe, slab, spot } from './afonsoFronts584.ts';
import { behind, bridge, crossed, eave, fence, gate, ground, length, pier, pierced, rail, shaped, store, unseen, type Place } from './nicolauFronts569.ts';
import { castilho606House, LOWER606 } from './castilho606.ts';
import { GARDEN2233, GARDENS1288 } from './castilhoYard.ts';

// The fronts of Rua Diogo Castilho and of Rua Marcos Pires beside it, 2026: Street View of January 2022, June and September 2026.
// Openings measured on the pictures, metres along the wall from its left end and over the floor of the map; `k` is what the lowest floor lies under it.
// Walls that no street sees follow the storeys of the front, their lights are a guess. Names, signs and what hangs on the walls later are left out.
// See dossiers/today/rua-diogo-castilho/castilho-606.md. Roofs and yards: castilho606.ts.

export type Lit=readonly [u:number,half:number];
type Draw=NonNullable<Sheet['draw']>;
/** Openings given over the floor of the map, put into the storeys they belong to. A bare recess may pass a floor: then each storey has its piece. */
export const stored=(floors:readonly number[],k:number,holes:readonly Hole[]):Hole[][]=>{
  let y=0;return floors.map(t=>{ const a=y,b=y+t;y=b;return holes.flatMap(o=>{ const y0=Math.max(0,o.y0+k),y1=o.y1+k;
    if(o.own) return Math.min(y1,b)-Math.max(y0,a)>.05 ? [{...o,y0:Math.max(y0,a),y1:Math.min(y1,b)}] : [];
    return y0>=a-.03 && y0<b-.03 ? [{...o,y0,y1}] : []; }).sort((p,q)=>p.u-q.u); });
};
/** The same for a wall on a slope: lights that lie under the ground are left out. */
export const clear=(h:House,e:number,k:number,holes:readonly Hole[]):Hole[]=>{ const l=length(h,e);return holes.filter(o=>o.y1+k>ground(h,e,o.u,l)+.45); };
/** Rows of equal lights, one over another. */
export const rows=(us:readonly Lit[],levels:readonly (readonly [number,number])[],drops:readonly number[],more:Partial<Hole>={}):Hole[]=>levels.flatMap(([a,b],i)=>us.map(([u,half],j)=>blind(u,half,a,b,drops[(i*us.length+j)%drops.length],{grid:[half>.85 ? 3 : half<.3 ? 1 : 2,1],...more})));
/** Lights of the walls that no picture shows: one for every room or so. */
export const guessed=(h:House,floors:readonly number[],seen:readonly number[],sill=1):Record<number,Hole[][]>=>Object.fromEntries(h.outline!.flatMap((_,e)=>{
  if(seen.includes(e)) return [];const l=length(h,e),n=l<2.4 ? 0 : Math.max(1,Math.round(l/3.7));
  return [[e,unseen(h,e,floors,Array.from({length:n},(_,i)=>[l*(i+.5)/n,(i+e)%3===1 ? .45 : .6] as const),sill)]];
}));
/** The wall at the back of a recess. From afar the recess is closed, its back lies before the wall. */
export const back=(f:Wall,a:number,b:number,y0:number,y1:number,deep:number,paint:string,detail:number)=>{ const B=behind(detail,deep-.03);box(f,paint,[a,b,y0,y1,B-.03,B]);return B; };
/** A door drawn by hand: leaves with panes or with two fields. */
export const leaf=(f:Wall,a:number,b:number,y0:number,y1:number,by:number,detail:number,{paint='timberDark',leaves=1,panes=0,field}:{ paint?:string; leaves?:number; panes?:number; field?:string }={})=>{
  box(f,paint,[a,b,y0,y1,by,by+.04]);if(detail>1) return;const w=(b-a)/leaves;
  for(let i=0;i<leaves;i++) { const l=a+w*i+.09,r=a+w*(i+1)-.09;if(panes) { f.kit.material='glass';for(let q=0;q<panes;q++) f.panel(l,r,y0+.12+(y1-y0-.2)*q/panes,y0+.05+(y1-y0-.2)*(q+1)/panes,by+.046); }
    else if(field) box(f,field,[l,r,y0+.15,y0+(y1-y0)*.45,by+.04,by+.05],[l,r,y0+(y1-y0)*.52,y1-.15,by+.04,by+.05]); }
};
/** A white slab that stands out all round under the tiles. */
/** How high the slopes of the roof start over a wall, over the floor: eaves follow it, or they stand clear of the tiles at the back. */
export const crown=(h:House,e:number)=>{ const {slopes,groups}=h.lidar!.compound!,r=h.outline!,p=r[e],q=r[(e+1)%r.length];
  return Math.min(...[.1,.5,.9].map(t=>{ const x=p[0]+(q[0]-p[0])*t-r[0][0],z=p[1]+(q[1]-p[1])*t-r[0][1];return Math.max(...groups.map(g=>Math.min(...g.map(i=>slopes[i][0]*x+slopes[i][1]*z+slopes[i][2])))); }))-h.floor; };
const cornice=(wall:(e:number)=>Wall,es:readonly number[],y0:number,y1:number,out:number,paint='limeOld')=>{ for(const e of es) { const f=wall(e);f.kit.material=paint;slab(f,-out+.02,f.l+out-.02,y0,y1,0,out); } };
/** A breast of plaster that stands clear of the slab on short posts, a bar over it. */
export const breast=(f:Wall,a:number,b:number,y:number,p0:number,p1:number,bar:number,at:number,detail:number,paint:string,post='limeOld',iron='ironWhite')=>{
  free(f,paint,[a,b,p0,p1,at-.1,at]);const n=Math.max(2,Math.round((b-a)/1.25));if(detail<2) free(f,post,...Array.from({length:n+1},(_,i)=>{ const u=a+.05+(b-a-.1)*i/n;return [u-.05,u+.05,y,p0,at-.09,at-.01] as const; }));
  if(bar>p1) { free(f,iron,[a,b,bar-.04,bar,at-.07,at-.03]);if(detail<2) free(f,iron,...Array.from({length:n+1},(_,i)=>{ const u=a+.05+(b-a-.1)*i/n;return [u-.015,u+.015,p1,bar-.04,at-.065,at-.035] as const; })); }
};
/** Wrought iron: uprights, and under the hand rail a band of small crosses. */
const wrought=(f:Wall,a:number,b:number,y0:number,y1:number,at:number,detail:number)=>{ rail(f,a,b,y0,y1,at,detail,'iron',.13);if(detail>1) return;free(f,'iron',[a,b,y1-.24,y1-.22,at-.012,at+.012]);if(!detail) crossed(f,a,b,y1-.22,y1-.035,at,0,'iron',.19,.007); };
/** The same on the three open sides of a balcony. */
const cage=(f:Wall,a:number,b:number,y0:number,y1:number,out:number,detail:number)=>{ wrought(f,a,b,y0,y1,out-.04,detail);for(const [p,q] of [[spot(f,a,.02),spot(f,a,out-.04)],[spot(f,b,out-.04),spot(f,b,.02)]] as const) { const g=along(f,p,q);wrought(g,0,g.l,y0,y1,0,detail); } };
/** Courses of a strip of cut stone. */
export const courses=(f:Wall,stone:string,a:number,b:number,y0:number,y1:number,by:number,detail:number,high=.42,joint='limeDark')=>{ box(f,stone,[a,b,y0,y1,0,by]);if(detail) return;f.kit.material=joint;let i=0;for(let y=y0+high;y<y1-.05;y+=high,i++) { f.panel(a,b,y-.009,y+.009,by+.004);if(b-a>1) for(let u=a+.35+(i%2)*.45;u<b-.2;u+=.9) f.panel(u-.008,u+.008,y-high+.01,Math.min(y1,y)-.01,by+.004); } };
/** Places beside a wall, written from it: metres along, metres out, height over the floor of the map. */
export const beside=(f:Wall,base:number,line:readonly (readonly [u:number,out:number,v:number])[]):Place[]=>line.map(([u,o,v])=>{ const [x,z]=spot(f,u,o);return [x,z,base+v]; });
/** A white balustrade: short thick posts between a foot and a coping. */
const balustrade=(f:Wall,line:readonly Place[],detail:number,{foot=.35,high=1,paint='limeOld'}:{ foot?:number; high?:number; paint?:string }={})=>{
  for(let i=0;i+1<line.length;i++) { const [p,q]=[line[i],line[i+1]],g=along(f,[p[0],p[1]],[q[0],q[1]]),n=Math.max(1,Math.round(g.l/2.4));
    for(let j=0;j<n;j++) { const a=g.l*j/n,b=g.l*(j+1)/n,y=p[2]+(q[2]-p[2])*(j+.5)/n;free(g,paint,[a,b,y-.5,y+foot,-.11,.11],[a,b,y+high-.12,y+high,-.13,.13],[a,a+.24,y+foot,y+high-.12,-.11,.11],...(j===n-1 && i===line.length-2 ? [[b-.24,b,y+foot,y+high-.12,-.11,.11] as const] : []));
      if(detail<2) { const m=Math.max(1,Math.round((b-a-.24)/(detail ? .5 : .25)));free(g,paint,...Array.from({length:m-1},(_,s)=>{ const u=a+.24+(b-a-.24)*(s+1)/m;return [u-.05,u+.05,y+foot,y+high-.12,-.05,.05] as const; })); } } }
};
/** Doors of sheet under a flat roof: the wall is too low for storeys. */
export const garages=(wall:(e:number)=>Wall,e:number,us:readonly number[],half:number,y0:number,y1:number,detail:number,paint='limeSmoke')=>{ const f=wall(e);for(const u of us) store(f,u-half,u+half,y0,y1,detail,paint,'slate'); };
export const bare=(h:House,floors:number[],wall:string,draw?:Draw):Sheet=>({floors,rows:Object.fromEntries(h.outline!.map((_,e)=>[e,floors.map(()=>[])])),look:{wall,band:wall,wide:0},...(draw && {draw})});

/** A garden that lies under the walk: its lawn, and the walls that hold the land round it. */
const sunken=(f:Wall,{a,b,out,y:low,top}:{ a:number; b:number; out:number; y:number; top:number })=>{
  const {kit}=f;kit.material='limeSmoke';strip(kit,[spot(f,a,-.25),spot(f,b,-.25)],[spot(f,a,out),spot(f,b,out)],low-.1,low);kit.material='lawn';kit.quad(f.at(a,low+.01,-.2),f.at(a,low+.01,out),f.at(b,low+.01,out),f.at(b,low+.01,-.2),f.at(0,1,0).sub(f.at(0,0,0)));
  free(f,'limeSmoke',[a-.06,b+.06,low-.1,top+.12,out-.02,out+.12]);for(const u of [a,b]) { const g=along(f,spot(f,u,-.25),spot(f,u,out));free(g,'limeSmoke',[0,g.l,low-.1,top,-.07,.07]); }
};

// ---- 912 and 773: two halves about a stair, loggias behind long breasts, pierced screens; garages under the back
type Twin={ paint:string; breast:string; /** how far the outer fields go */ field:number; lit:Lit; loggia:readonly [number,number]; rooms:readonly [number,number]; low:readonly [number,number]; middle:'screens'|'glass'; drops:readonly number[]; bars:readonly [number,number] };
const OUT=.85, DEEP=.55;
const twin=(h:House,o:Twin,more:Draw):Sheet=>{
  const k=LOWER606[h.seed],floors=[k-.75,3.2,3.2,3.25,3.3],l=length(h,0),c=l/2,two=<T,>(f:(s:1|-1,at:(u:number)=>number)=>T[])=>([1,-1] as const).flatMap(s=>f(s,u=>s>0 ? u : l-u));
  const ceiling=Math.min(12,h.lidar!.eaves-h.floor-k-.18),S=[[9.95,11.15],[6.8,7.95],[3.5,4.62],[.25,1.38]] as const,dr=o.drops,[L0,L1]=o.loggia;
  const front=[...two((_,at)=>rows([[at(o.lit[0]),o.lit[1]]],S,dr)),...two((_,at)=>rows([[at(o.low[0]),.74],[at(o.low[1]),.74]],[S[2],[.35,1.38]],dr.slice(3))),
    ...two((_,at)=>[5.72,9.02].map(y=>niche(at((L0+L1)/2),(L1-L0)/2-.12,y,y>9 ? ceiling : 8.72,DEEP)))];
  const B=length(h,4)/2,bay=(u:number,s:1|-1)=>B+s*u,W=[[10.15,11.35],[7.05,8.25],[3.95,5.1],[.72,1.85]] as const,side=[[10.25,11.42],[6.95,8.12],[3.55,4.72],[.3,1.35]] as const;
  // Where the ground of the map lies over the threshold the builder leaves a recess out: there the door is drawn on the wall.
  const sunk=(u:number)=>ground(h,4,B+u,length(h,4))>.46;
  const yard=[...([1,-1] as const).flatMap(s=>[...rows([[bay(4.25,s),.2]],W.map(([a])=>[a+.45,a+.85] as const),[0],{grid:[1,1]}),...rows([[bay(2.7,s),.75]],W,[.1,.5,.05,.2,.3],{grid:[3,1]})]),
    ...[[10.1,11.8],[7,8.7],[3.9,5.5],[.55,2.3]].map(([a,b])=>niche(B,1.45,a,b,.35)),...[[-3.45,1.6],[0,1.2],[3.45,1.6]].filter(([u])=>!sunk(u)).map(([u,half])=>niche(B+u,half,-k+.05,-.95,1))];
  const e2=rows([[2.75,.5],[5.25,.56],[7.3,.34]],W,[.35,.05,.1,.1,1,.1,.1,.6,0,1,1,.3]),far=length(h,6),e6=rows([[far-2.75,.5],[far-5.25,.56],[Math.max(.5,far-7.3),.34]],W,[1,.4,.1,.9,.3,0]),e1=length(h,1),e7=length(h,7);
  return {floors,rows:{0:stored(floors,k,front),1:stored(floors,k,clear(h,1,k,rows([[6.05/11.4*e1,.78]],side,[.05,1,.3,1]))),7:stored(floors,k,clear(h,7,k,rows([[e7-6.05/11.4*e1,.78]],side,[.4,.9,.2,1]))),
      2:stored(floors,k,clear(h,2,k,e2)),4:stored(floors,k,yard),6:stored(floors,k,clear(h,6,k,e6)),3:floors.map(()=>[]),5:floors.map(()=>[])},look:{wall:o.paint,band:'limeOld',wide:.06},
    draw:x=>{ const {kit,wall,y,detail}=x,f=wall(0),Y=(v:number)=>y+k+v,W0='limeOld';
      cornice(wall,[0,1,2,3,4,5,6,7],Y(12),Y(12.32),.85);
      for(const e of [0,1,7]) { const g=wall(e);box(g,'limeAsh',[0,g.l,Y(2.36),Y(2.42),0,.03],...(e ? [[0,g.l,Y(3.4),Y(3.46),0,.03],[0,g.l,Y(5.55),Y(5.63),0,.04]] as const : [])); }
      for(const e of [2,3,4,5,6]) { const g=wall(e);box(g,'limeAsh',[0,g.l,Y(2.3),Y(2.4),0,.06]); }
      let i=0;const drop=()=>dr[(i+=3)%dr.length];
      for(const s of [1,-1] as const) { const at=(u:number)=>s>0 ? u : l-u,span=(a:number,b:number):readonly [number,number]=>s>0 ? [a,b] : [l-b,l-a];
        // The outer field stands in a white frame.
        const [p,q]=span(0,o.field);border(f,(p+q)/2,o.field/2,Y(5.5),Y(12),W0,.13);
        // The loggia: a box before the wall, its slabs and sides white.
        const [a,b]=span(L0,L1);kit.material=W0;for(const [v0,v1] of [[5.5,5.68],[8.8,9]] as const) slab(f,a,b,Y(v0),Y(v1),0,OUT);
        const outer=s>0 ? a : b-.12,inner=s>0 ? b-.12 : a;
        for(const v of [5.68,9]) { const top=v>6 ? ceiling+.02 : 8.8,g=along(f,spot(f,outer+.06,.02),spot(f,outer+.06,OUT)),n=along(f,spot(f,inner+.06,.02),spot(f,inner+.06,OUT));
          if(o.middle==='glass') for(const m of [g,n]) pierced(m,0,m.l,Y(v),Y(top),0,detail,W0,.24,.1);else { kit.material=W0;for(const u of [outer,inner]) slab(f,u,u+.12,Y(v),Y(top),0,OUT); }
          const H=back(f,a+.12,b-.12,Y(v+.04),Y(top-.02),DEEP,o.paint==='limeIce' ? 'limeAsh' : 'limeSteel',detail);for(const u of o.rooms) light(f,at(u),.8,Y(v+1),Y(v+2.2),H,detail,{stone:W0,wide:.08,drop:drop(),cross:1});
          breast(f,a+.1,b-.1,Y(v),Y(v+.25),Y(v+(v>6 ? .95 : .95)),Y(v+o.bars[v>6 ? 1 : 0]),OUT,detail,o.breast); }
      }
      // Between the loggias the stairs: two pierced screens, or tall glass in a wall that lies back.
      const a=L1,b=l-L1;
      if(o.middle==='screens') { for(const [v0,v1] of [[5.75,8.8],[9.02,12]] as const) { box(f,'limeDark',[a+.2,b-.2,Y(v0),Y(v1),0,.012]);pierced(f,a+.2,b-.2,Y(v0),Y(v1),.1,detail,W0,.27,.1); } }
      else { const H=.01;kit.material='glass';f.panel(c-.92,c+.92,Y(5.85),Y(10.4),H+.01);if(detail<2) box(f,'ironWhite',...Array.from({length:6},(_,j)=>[c-.94+1.84*j/5-.02,c-.94+1.84*j/5+.05,Y(5.85),Y(10.4),H+.01,H+.05] as const),...Array.from({length:12},(_,j)=>[c-.92,c+.92,Y(5.85)+j*.413-.02,Y(5.85)+j*.413+.03,H+.01,H+.045] as const)); }
      box(f,W0,[a,b,Y(5.5),Y(5.72),0,.12]);
      // The porch: two cheeks, a slab, a door with glass blocks at its sides and a light over it.
      kit.material=W0;for(const [u,v] of [[c-1.95,c-1.75],[c+1.75,c+1.95]] as const) slab(f,u,v,Y(-.4),Y(4.02),0,1.15);slab(f,c-2.05,c+2.05,Y(4.02),Y(4.16),0,1.3);
      const D=.03;box(f,W0,[c-1.1,c+1.1,Y(.85),Y(3.4),0,D]);leaf(f,c-.6,c+.6,Y(.88),Y(2.95),D,detail,{paint:o.middle==='glass' ? 'ironWhite' : 'slateDark',leaves:2,panes:3});kit.material='glass';f.panel(c-.9,c+.9,Y(3.02),Y(3.3),D+.01);if(detail<2) for(const u of [c-.9,c+.68]) for(let q=0;q<7;q++) f.panel(u,u+.22,Y(1+q*.27),Y(1.22+q*.27),D+.01);
      // The yard: pierced screens before the stairs, posts before the garages.
      const r=wall(4);for(const [v0,v1] of [[10.1,11.8],[7,8.7],[3.9,5.5],[.55,2.3]] as const) { box(r,'limeDark',[B-1.45,B+1.45,Y(v0),Y(v1),behind(detail,.32)-.03,behind(detail,.32)]);pierced(r,B-1.45,B+1.45,Y(v0),Y(v1),detail ? .16 : -.05,detail,'limeAsh',.22,.085); }
      for(const [u,half] of [[-3.45,1.6],[0,1.2],[3.45,1.6]] as const) { if(sunk(u)) { store(r,B+u-half+.1,B+u+half-.1,y+.05,Y(-.95),detail,'limeSteel');continue; }const H=back(r,B+u-half,B+u+half,y+.05,Y(-.95),1,'limeAsh',detail);store(along(r,spot(r,B+u-half,H),spot(r,B+u+half,H)),.12,half*2-.12,y+.05,Y(-1.15),detail,'limeSteel'); }
      store(wall(2),4.2,6.4,y+.1,Y(-1.05),detail,'limeSteel');for(const u of [1.9,5.2]) store(wall(6),u-1.15,u+1.15,y+.1,Y(-1.05),detail,'limeSteel');
      more(x); }};
};

// ---- 1974 and 2025: one front of two houses, stone about the common wall
const pair=(h:House,east:boolean,drops:readonly number[]):Sheet=>{
  const floors=[3.05,3.5,3.85],l=length(h,0),u=(q:number)=>east ? l-q : q,S='stoneBuff',span=(a:number,b:number):readonly [number,number]=>east ? [l-b,l-a] : [a,b];
  const green=east ? undefined : 'doorGreen',more:Partial<Hole>=green ? {rollerFinish:green} : {};
  const holes=[...rows([[u(.95),.48]],[[7.08,8.18],[4,5.05]],drops,more),...rows([[u(4.55),.62],[u(11.25),.58]],[[7.1,8.2],[4.08,5.12],[1.05,2.1]],drops.slice(1),more),...rows([[u(7.75),.58]],[[1.05,2.1]],drops,more),
    ...[6.6,3.1].map((y,i)=>roll(u(7.75),.58,y,y+2.05,drops[i+2],{pane:'casement',grid:[2,2],...more})),d(u(1.05),.5,2.05,{colour:'timberDark'})];
  return {floors,rows:{...guessed(h,floors,[0,east ? 1 : 7]),0:stored(floors,0,holes),[east ? 1 : 7]:floors.map(()=>[])},look:{wall:'teotonioCream',band:S,wide:.11},
    draw:({kit,wall,y,detail})=>{ const f=wall(0),[a,b]=span(0,2.95),[p,q]=span(l-.65,l);
      // Stone about the two doors and at the outer corner; what is cut out of it are the lights.
      const cuts=holes.filter(o=>Math.abs(o.u-u(1))<.2).map(o=>[o.u-o.half-.12,o.u+o.half+.12,o.y0-.12,o.y1+.12] as const);
      for(const [u0,u1] of [[a,cuts[0][0]],[cuts[0][1],b]] as const) courses(f,S,Math.min(u0,u1),Math.max(u0,u1),y-.4,y+9,.05,detail);
      let v=-.4;for(const c of [...cuts].sort((m,n)=>m[2]-n[2])) { if(c[2]>v) courses(f,S,c[0],c[1],y+v,y+c[2],.05,detail);v=c[3]; }courses(f,S,cuts[0][0],cuts[0][1],y+v,y+9,.05,detail);courses(f,S,p,q,y-.4,y+8.95,.05,detail);
      for(const t of [6.2,2.75]) box(f,S,[u(1)-.11,u(1)+.11,y+t,y+t+.42,.05,.2]);
      // A string, a frieze, the cornice, which goes round the sides; over the stone a pinnacle.
      for(const e of h.outline!.keys()) { if(e===(east ? 1 : 7)) continue;const g=wall(e),front=e===0,t=y+crown(h,e);box(g,'limeOld',[0,g.l,y+8.95,y+9.12,0,.1]);if(front) box(g,S,[0,g.l,y+9.12,y+9.95,0,.03]);slab(g,0,g.l,t-.46,t-.29,0,.3);free(g,'tile',[-.2,g.l+.2,t-.17,t-.05,.02,.45]);free(g,'limeOld',[0,g.l,t-.29,t-.17,0,.38]); }
      box(f,S,[a,b,y+9.12,y+9.4,0,.16],[a,b,y+9.85,y+10.12,0,.42]);const s=u(2.6);free(f,S,[s-.16,s+.16,y+10.2,y+10.72,-.1,.22],[s-.21,s+.21,y+10.72,y+10.8,-.15,.27],[s-.09,s+.09,y+10.8,y+10.98,-.03,.15]);
      // Two balconies on corbels.
      for(const t of [6.55,3.05]) { const [c0,c1]=span(6.4,9.1);kit.material=S;slab(f,c0,c1,y+t-.18,y+t,0,.95);for(const c of [u(7.05),u(8.45)]) box(f,S,[c-.13,c+.13,y+t-.34,y+t-.18,0,.62],[c-.11,c+.11,y+t-.5,y+t-.34,0,.34]);cage(f,c0+.04,c1-.04,y+t,y+t+.92,.95,detail); }
      box(f,S,[u(1.05)-.75,u(1.05)+.75,y-.35,y,0,.45],[u(1.05)-.95,u(1.05)+.95,y-.4,y-.16,.45,.8]); }};
};

const sheets:Record<number,(h:House)=>Sheet>={
  // ---- north side
  1359023813:h=>twin(h,{paint:'limeButter',breast:'limeApricotDeep',field:4.2,lit:[2.35,.9],loggia:[4.3,12.4],rooms:[6.4,10.3],low:[6.575,10.15],middle:'screens',bars:[1.1,1.15],drops:[.25,1,.45,.05,1,.85,.3,.95,.1,1,.6,.4,1]},({wall,y,detail})=>{
    const f=wall(0),b=y+LOWER606[h.seed],c=f.l/2;
    for(const g of GARDENS1288[1359023813]) sunken(f,g);
    // Over the low garden a short bridge with lattices of concrete leads to the door; the garden wall goes on round the corner down the side street.
    bridge(f,c-1.35,c+1.35,3.95,b+.85,b+.62,detail,{deck:'limeTerra',stone:'limeSmoke',from:0,solid:.12});for(const u of [c-1.35,c+1.21]) { const g=along(f,spot(f,u+.07,.1),spot(f,u+.07,3.85));free(g,'limeSmoke',[0,g.l,b+1.6,b+1.72,-.08,.08],[0,.16,b+.5,b+1.6,-.08,.08],[g.l-.16,g.l,b+.5,b+1.6,-.08,.08]);crossed(g,.16,g.l-.16,b+.86,b+1.6,0,detail,'limeSmoke',.3,.03); }
    const o={wall:.98,top:0,foot:'limeSand',stone:'limeGrey',post:3.2};fence(f,beside(f,b,[[-3,4.4,.48],[c-1.4,3.9,.57]]),detail,o);fence(f,beside(f,b,[[c+1.4,3.9,.61],[27,4,.71],[30,2.6,.59],[32,-3,.17],[31,-9,-.29]]),detail,o); }),
  2053739965:h=>twin(h,{paint:'limeIce',breast:'limeBlush',field:3.55,lit:[2.3,.98],loggia:[3.6,12],rooms:[6.9,10.15],low:[6.95,10.1],middle:'glass',bars:[1.02,1.02],drops:[1,.5,1,.85,.9,.6,.95,.3,1,.7,.45,1]},({kit,wall,y,detail})=>{
    const f=wall(0),b=y+LOWER606[h.seed],c=f.l/2;
    for(const g of GARDENS1288[2053739965]) sunken(f,g);
    // Steps from the door to a paved place, a gate at its left; a wall of rough stone along the walk.
    kit.material='limeGrey';for(const [d0,d1,t] of [[0,1.5,.85],[1.5,1.8,.64],[1.8,2.1,.43]] as const) slab(f,c-1.7,c+1.7,b-.6,b+t,d0,d1);
    const o={wall:.95,top:0,foot:'limeTan',stone:'limeGrey',post:1.6},at=(line:readonly (readonly [number,number,number])[])=>beside(f,b,line);fence(f,at([[-1.5,4,.17],[10.05,4,.17]]),detail,o);fence(f,at([[11.8,4,.18],[28,3.9,.47]]),detail,o);
    const [g0,g1]=at([[10.3,4,.17],[11.55,4,.18]]);gate(f,g0,g1,detail,{high:1.15,sheet:0,paint:'slateDark',leaves:1});const [p0,p1,p2,p3]=at([[10.02,4,.17],[10.28,4,.17],[11.57,4,.18],[11.83,4,.18]]);pier(f,p0,p1,1.25,'limeTan');pier(f,p2,p3,1.25,'limeTan'); }),
  // 2366. Lilac under white slabs, a long balcony round the blunt corner, a strip of cut stone at the other.
  1001274217:h=>{ const k=LOWER606[h.seed],floors=[3.3,3.1,3.1,2.9],L=[6.7,3.6],stone='stoneBuff';
    const front=[...L.map((t,i)=>roll(1.6,.72,t+.05,t+1.68,[.05,.25][i],{pane:'casement',grid:[2,1]})),...rows([[4.65,.24]],[[7.25,8.35],[4.15,5.2]],[0],{grid:[1,1]}),...rows([[1.6,.65],[4.65,.4]],[[1.3,2.4]],[.6,1])];
    const left=[...L.map((t,i)=>roll(2.25,.72,t+.05,t+1.68,[.1,.4][i],{pane:'casement',grid:[2,1]})),...rows([[2.25,.6]],[[1.3,2.4]],[1])];
    return {floors,rows:{...guessed(h,floors,[0,4],.85),0:stored(floors,k,front),4:stored(floors,k,left)},look:{wall:'limeLilac',band:'limeOld',wide:.08},
      draw:({kit,wall,y,detail})=>{ const f=wall(0),g=wall(4),Y=(v:number)=>y+k+v;
        cornice(wall,[0,1,2,3],Y(9.25),Y(9.68),.95);slab(g,-.95,g.l-.1,Y(8.75),Y(9.12),0,1);free(g,'limeOld',[-.9,g.l,Y(9.12),Y(9.5),-.3,.05]);
        courses(f,stone,f.l-1.25,f.l,Y(-.6),Y(9.2),.07,detail,.55);courses(wall(1),stone,0,.5,Y(-.6),Y(9.2),.07,detail,.55);pipe(f,'limeLilac',3.75,Y(-.3),Y(9.2));box(f,'azulejo',[4.4,4.9,Y(5.55),Y(6.2),0,.03]);
        for(const t of L) { const inner:Plan=[spot(g,.1),spot(g,g.l),spot(f,3.4)],outer:Plan=[spot(g,.1,1.15),spot(g,g.l,1.15),spot(f,3.4,1.15)];kit.material='limeOld';strip(kit,inner,outer,Y(t-.2),Y(t));box(f,'limeOld',[2.85,3.1,Y(t-.55),Y(t-.2),0,.6]);
          const line=[spot(g,.13,.02),spot(g,.13,1.1),spot(g,g.l,1.1),spot(f,3.36,1.1),spot(f,3.36,.02)];for(let i=0;i+1<line.length;i++) { const q=along(f,line[i],line[i+1]);rail(q,0,q.l,Y(t+.03),Y(t+.98),0,detail,'iron',.13);free(q,'timberHoney',[0,q.l,Y(t+.96),Y(t+1.02),-.035,.035]); } }
        fence(f,beside(f,y+k,[[-6,5.1,-.28],[4.95,5.1,-.1]]),detail,{wall:.62,top:1.1,foot:'limeOld',stone:'frameNavy',bars:'frameNavy',post:2.6});const [a,b]=beside(f,y+k,[[5,5.1,-.1],[6.6,5.1,-.1]]);gate(f,a,b,detail,{high:1.15,sheet:0,paint:'frameNavy',leaves:1});fence(f,beside(f,y+k,[[6.65,5.1,-.1],[9.2,5.1,-.1]]),detail,{wall:.62,top:1.1,foot:'limeOld',stone:'frameNavy',bars:'frameNavy',post:2.3});
        // Behind, along Rua Filipe Hodart, a white wall in two steps and over it a tall clipped hedge; the wall turns along the neighbour's drive.
        shaped(f,[[490.6,-513.75,113.1,115.6],[499,-513.75,113.1,115.6],[506.3,-514.3,113,115.45]],'limeOld',.17);shaped(f,[[490.75,-513.4,113.1,116.6],[499,-513.4,113.1,116.6],[506.3,-513.95,113,116.45]],'limeOld',.11);shaped(f,[[490.75,-513.5,113.1,116.6],[490.1,-505.2,113.3,116.1]],'limeOld',.11);
        const n=detail>1 ? 4 : detail ? 8 : 16,row=Array.from({length:n+1},(_,i)=>[491.3+12.2*i/n,-512.55-.25*Math.max(0,i/n-.65),114.3,119.6+.14*Math.sin(i*2.3)+.1*Math.sin(i*5.1)] as const);shaped(f,row,'hedge',.62); }}; },
  // 2192. A tower with broad lights, rounded balconies at its left, the stairs behind long slits, a white porch before the door; a terrace with a pergola on top.
  70589713:h=>{ const k=LOWER606[h.seed],floors=[2.45,3.2,3.25,3.15,3.2,3.9],W='limeOld',P='limePrimrose';
    const front=[...rows([[5.78,1.42]],[[14.85,16.05],[11.5,12.65],[8.15,9.3],[4.85,5.9]],[.15,1,.25,1],{grid:[4,1]}),...[10.45,7.3].map((y,i)=>roll(1.7,1.35,y+.1,y+2.1,[.1,.45][i],{pane:'casement',grid:[3,1]})),niche(1.75,1.65,13.6,16.6,1.4)];
    const right=[...rows([[1.2,.98]],[[14.35,15.4],[11.25,12.3],[8.15,9.2],[5,6]],[.3,.45,.4,1],{grid:[3,1]}),...rows([[3.95,1.2]],[[14.35,14.78],[11.2,11.62]],[0],{grid:[3,1]})];
    const east=[...rows([[1.05,.85]],[[15.25,15.7],[11.9,12.3],[8.4,8.8]],[0],{grid:[2,1]}),...rows([[6.3,.42]],[[15.55,16.7],[12.25,13.3],[8.75,9.85],[5.2,6.25],[2.2,3.05]],[.2,.1,.3,.1,.2]),...[[14.6,16.75],[11.2,13.4],[7.6,10.2],[4.95,6.7]].map(([a,b])=>niche(3.85,1.2,a,b,.35))];
    const north=[...rows([[1.15,.65]],[[15.1,16.3],[11.7,12.9],[8.35,9.6],[4.95,6.1],[2.2,3.15]],[.35,.45,.35,.05,1]),...rows([[5.05,1.05]],[[14.95,16.2],[11.6,12.8],[8.15,9.4],[4.7,5.9],[2.05,3.05]],[1,1,.4,1,1],{grid:[3,1]}),...rows([[8.95,.6]],[[14.7,15.95],[11.4,12.65],[8,9.2],[4.6,5.8],[1.95,2.75]],[.15,.4,.3,.05,0])];
    return {floors,rows:{...guessed(h,floors,[0,8,10,11]),8:stored(floors,k,clear(h,8,k,front)),10:stored(floors,k,clear(h,10,k,right)),11:stored(floors,k,clear(h,11,k,east)),0:stored(floors,k,clear(h,0,k,north)),7:floors.map(()=>[])},look:{wall:P,band:W,wide:.06},
      draw:({kit,wall,y,detail})=>{ const f=wall(8),r=wall(10),e=wall(11),n=wall(0),Y=(v:number)=>y+k+v;
        // The parapet with its small square holes, white strips at the corners and a white band at the third floor.
        const crown=(g:Wall,a:number,b:number,t0:number,t1:number)=>{ free(g,P,[a,b,t0,t0+.25,-.2,.02],[a,b,t1-.28,t1,-.2,.02]);free(g,W,[a-.03,b+.03,t1,t1+.07,-.24,.06]);const m=Math.max(1,Math.round((b-a)/1.25)),s=(b-a)/m;free(g,P,...Array.from({length:m+1},(_,i)=>[Math.max(a,a+s*(i-.5)+.18),Math.min(b,a+s*(i+.5)-.18),t0+.25,t1-.28,-.2,.02] as const)); };
        for(const g of [n,e,r]) crown(g,0,g.l,Y(17.45),Y(18.2));crown(f,3.65,f.l,Y(17.45),Y(18.45));for(const q of [1,2,3,4,5,6]) { const g=wall(q);free(g,P,[0,g.l,Y(17.45),Y(17.8),-.2,.02]); }
        for(const g of [n,e]) box(g,W,[0,.38,Y(6.95),Y(17.45),0,.04],[g.l-.38,g.l,Y(6.95),Y(17.45),0,.04],[.38,g.l-.38,Y(6.95),Y(7.25),0,.05],[.38,g.l-.38,Y(17.15),Y(17.45),0,.05]);
        for(const [a,b] of [[14.6,16.75],[11.2,13.4],[7.6,10.2],[4.95,6.7]] as const) { box(e,'limeDark',[2.65,5.05,Y(a),Y(b),behind(detail,.32)-.03,behind(detail,.32)]);pierced(e,2.65,5.05,Y(a),Y(b),detail ? .16 : -.05,detail,'limeAsh',.22,.085); }
        // Balconies that end in a curve at the corner, the top one under a pergola.
        const curve=(out:number):Plan=>[spot(f,3.62,.01),spot(f,3.62,out),spot(f,.9,out),spot(f,0,out*.93),spot(f,-.62,out*.62),spot(f,-.95,0),spot(f,-1,-.9),spot(f,-.75,-1.7)];
        for(const [t,up] of [[13.45,1],[10.3,.95],[7.15,.95]] as const) { const o=curve(1.1),q=curve(.98);kit.material=P;strip(kit,[...q.slice(1)].map(()=>spot(f,.6,-.05)) as Plan,o.slice(1),Y(t-.22),Y(t));for(let i=0;i+1<o.length;i++) strip(kit,[q[i],q[i+1]],[o[i],o[i+1]],Y(t),Y(t+up));
          kit.material=W;for(let i=0;i+1<o.length;i++) strip(kit,[q[i],q[i+1]],[o[i],o[i+1]],Y(t+up),Y(t+up+.05)); }
        const H=back(f,.1,3.4,Y(13.62),Y(16.58),1.4,W,detail);light(f,1.3,.8,Y(13.7),Y(15.9),H,detail,{drop:.1,cross:1});light(f,2.75,.45,Y(14.6),Y(15.9),H,detail,{drop:1});
        kit.material=W;slab(f,-1,3.62,Y(16.72),Y(16.95),1,1.15);for(let i=0;i<9;i++) slab(f,-.85+i*.52,-.77+i*.52,Y(16.7),Y(16.92),0,1.05);
        // The porch stands before the stairs: white posts, glass between them, a broad slab.
        const D=.03;box(r,W,[2.65,5.45,Y(5.6),Y(8.45),0,D]);leaf(r,3.45,4.65,Y(5.66),Y(7.9),D,detail,{paint:'slateDark',leaves:2,panes:1});kit.material='glass';for(const [a,b] of [[2.85,3.35],[4.75,5.25]] as const) r.panel(a,b,Y(5.75),Y(7.9),D+.01);r.panel(2.85,5.25,Y(8),Y(8.3),D+.01);
        kit.material=W;slab(r,2.4,5.75,Y(8.45),Y(8.7),0,1.9);for(const u of [2.45,5.5]) { slab(r,u,u+.2,Y(5.2),Y(8.45),1.65,1.85);slab(r,u,u+.2,Y(5.2),Y(8.45),0,.25); }slab(r,2.35,5.8,Y(4.3),Y(5.6),0,2);
        // A balustrade along the walk, a ramp with the same guards to the door.
        const g=(u:number,o:number,v:number):Place=>beside(r,y+k,[[u,o,v]])[0];balustrade(r,[g(2.35,2,5.55),g(3.75,5.2,5.48)],detail,{foot:.1,high:.9});balustrade(r,[g(5.8,2,5.55),g(5.8,5.3,5.62)],detail,{foot:.1,high:.9});bridge(r,2.35,5.8,5.3,Y(5.6),Y(5.6),detail,{deck:'limeTerra',stone:W,from:2,solid:.05});
        balustrade(f,beside(f,y+k,[[-2,4.5,4.5],[4,4.5,5.21],[10.3,4.6,5.47]]),detail,{foot:.3,high:.98});
        // The way in from the walk: the balustrade goes on to a white pier, a gate of two black leaves, another pier.
        balustrade(r,[g(2.2,5.5,5.47),g(3.6,5.5,5.5)],detail,{foot:.3,high:.98});for(const u of [3.6,5.6]) pier(r,g(u,5.5,5.52),g(u+.5,5.5,5.52),1.3,W);gate(r,g(4.13,5.5,5.52),g(5.57,5.5,5.52),detail,{high:1.12,sheet:0,paint:'slateDark'}); }}; },

  // ---- south side, from the west
  // 1725. Grey, the stairs lie back behind pierced screens, balconies to the west end over a round post, a terrace under them.
  2106530732:h=>{ const floors=[3.05,3.3,3.9],W='limeAsh',stair=length(h,10);
    const holes=[...rows([[2.25,.6]],[[7.65,8.7],[4.25,5.25]],[.3,.2]),...rows([[2.2,.7]],[[.75,2.05]],[1]),...[[5.3,.35],[6.5,.55],[9.4,.5],[10.7,.38]].flatMap(([u,a],j)=>[6.31,3.01].map((t,i)=>roll(u,a,j%3 ? t+.94 : t+.05,t+2.14,[[1,.25],[.1,.1],[.05,.05],[1,.1]][j][i],{pane:'casement',grid:[a>.5 ? 2 : 1,1]}))),...rows([[5.9,.8],[10,.8]],[[.5,1.85]],[.9,1])];
    const steps=[niche(1.6,1.05,0,1.98,.35)];
    return {floors,rows:{...guessed(h,floors,[0,10,11]),0:stored(floors,0,holes),10:stored(floors,0,steps),11:floors.map(()=>[])},look:{wall:'limeCream',band:W,wide:.07},
      draw:({kit,wall,y,detail})=>{ const f=wall(0),s=wall(10),Y=(v:number)=>y+v;
        cornice(wall,[0,1,2,3,4,5,6,7,8,9],Y(9.95),Y(10.18),.7,W);slab(s,-.6,stair-.1,Y(9.5),Y(9.72),0,.6);border(f,2.05,2.05,Y(2.85),Y(9.6),W,.12);
        for(const [a,b] of [[2.3,4.3],[4.6,8.35]] as const) { box(s,'limeDark',[.55,2.65,Y(a),Y(b),0,.012]);pierced(s,.55,2.65,Y(a),Y(b),.06,detail,W,.21,.08);box(s,W,[.45,.55,Y(a-.1),Y(b+.1),0,.1],[2.65,2.75,Y(a-.1),Y(b+.1),0,.1],[.55,2.65,Y(a-.1),Y(a),0,.1],[.55,2.65,Y(b),Y(b+.1),0,.1]); }
        const D=back(s,.55,2.65,Y(.02),Y(1.95),.35,'limeSmoke',detail);leaf(s,1.05,2.1,Y(0),Y(1.95),D,detail,{paint:'slateDark',panes:3});if(detail<2) { kit.material='glassFrost';for(const u of [.62,.85,2.18,2.41]) for(let i=0;i<8;i++) s.panel(u,u+.19,Y(.1+i*.23),Y(.3+i*.23),D+.01); }
        for(const t of [6.25,2.95]) { kit.material=W;slab(f,4.4,f.l+.35,Y(t-.2),Y(t),0,1.25);breast(f,4.4,f.l+.35,Y(t),Y(t+.22),Y(t+.85),Y(t+1.05),1.25,detail,W,W,'iron');for(const u of [4.45,f.l+.3]) { const g=along(f,spot(f,u,.02),spot(f,u,1.2));breast(g,0,g.l,Y(t),Y(t+.22),Y(t+.85),0,.05,detail,W,W); } }
        const post=(u:number,o:number,a:number,b:number)=>{ kit.material=W;const n=detail ? 6 : 12,ring=Array.from({length:n+1},(_,i)=>spot(f,u+.14*Math.cos(2*Math.PI*i/n),o-.14*Math.sin(2*Math.PI*i/n)));for(let i=0;i<n;i++) strip(kit,[spot(f,u,o),spot(f,u,o)],[ring[i],ring[i+1]],Y(a),Y(b),[false,false],false); };
        for(const [a,b] of [[.15,2.75],[2.95,6.05],[6.25,9.95]] as const) post(f.l-.25,1.05,a,b);
        kit.material='concrete';slab(f,4.4,f.l+.35,Y(-.8),Y(.12),0,1.6);free(f,'concrete',[4.4,f.l+.35,Y(.12),Y(.32),1.5,1.6]);box(f,'limeSmoke',[0,4.3,Y(-.6),Y(.35),0,.05]);
        const b=(...q:readonly (readonly [number,number,number])[])=>beside(f,y,q);fence(f,b([-3.1,4.55,-.2],[-1.4,4.6,-.26]),detail,{wall:.55,top:1.15,foot:'limeGrey',stone:'slateDark',bars:'slateDark'});
        // The lane to the yard: a black gate of two leaves between piers of rough concrete, from its left pier a stained wall goes back along the lane, rising with the ground.
        const [p,q,p0,p1,p2,p3]=b([-6.5,4.5,-.1],[-3.45,4.55,-.18],[-6.85,4.5,-.1],[-6.53,4.5,-.1],[-3.42,4.55,-.18],[-3.1,4.55,-.2]);gate(f,p,q,detail,{high:1.1,sheet:0,paint:'slateDark'});pier(f,p0,p1,1.35,'limeDark');pier(f,p2,p3,1.35,'limeDark');
        shaped(f,[[p0[0],p0[1],y-.5,y+.75],[408.4,-483.2,y-.2,y+1.3],[405.5,-476.6,y+.1,y+1.9]],'limeDark',.1);
        fence(f,b([-1.4,4.6,-.26],[4.3,4.8,-.47],[10,4.9,-.58]),detail,{wall:.75,top:0,foot:'limeGrey',stone:'limeSmoke',post:2.2});
        // Past the wall the drive to the lower yard, falling to the west, behind a wide iron gate.
        const w=b([10,4.9,-.52],[10.35,4.9,-.52],[10.42,4.9,-.55],[13.15,4.9,-.9],[13.2,4.9,-.95],[15.9,4.9,-1.4],[15.97,4.9,-1.52],[16.35,4.9,-1.55]);pier(f,w[0],w[1],1.35,'limeGrey');pier(f,w[6],w[7],1.5,'limeGrey');for(const i of [2,4]) gate(f,w[i],w[i+1],detail,{high:1.3,sheet:0,paint:'slateDark',leaves:1}); }}; },
  // 1525. White; glass blocks and a strip of broken rosy stone at the corner, long balconies to the west over round posts.
  580099763:h=>{ const floors=[4.2,3.1,3.2],W='limeOld',R='mosaicRose';
    const holes=[...rows([[4.28,.82],[7.7,.82]],[[8.25,9.3],[5.28,6.35],[2.1,3.05]],[1,1,.55,.95,.85,.85],{grid:[3,1]}),...rows([[10.9,.95]],[[8.25,9.3],[5.28,6.35],[2.1,3.05]],[1,.95,.8],{grid:[3,1]}),...rows([[13.2,.5]],[[7.5,9.3],[4.35,6.35]],[.4,.7])];
    return {floors,rows:{...guessed(h,floors,[0]),0:stored(floors,0,holes)},look:{wall:W,band:'limeAsh',wide:.08},
      draw:({kit,wall,y,detail})=>{ const f=wall(0),Y=(v:number)=>y+v;cornice(wall,[0,1,2,3,4,5,6,7],Y(10.15),Y(10.42),.75);
        for(const [a,b] of [[1.55,4.05],[4.25,7.15],[7.3,10.05]] as const) { kit.material='glass';f.panel(.4,1.45,Y(a),Y(b),.02);if(detail<2) { kit.material='glassFrost';const n=Math.round((b-a)/.21);for(let i=0;i<5;i++) for(let j=0;j<n;j++) f.panel(.4+i*.21+.015,.4+i*.21+.195,Y(a+(b-a)*(j+.08)/n),Y(a+(b-a)*(j+.92)/n),.026); } }
        box(f,W,[.3,1.55,Y(4.05),Y(4.25),0,.08],[.3,1.55,Y(7.15),Y(7.3),0,.08]);
        // Broken stone laid in squares: a net of pale joints, in each a few cracks.
        const crazy=(a:number,b:number,y0:number,y1:number)=>{ box(f,R,[a,b,y0,y1,0,.05]);if(detail) return;kit.material='limeGrey';const nu=Math.max(1,Math.round((b-a)/.6)),ny=Math.max(1,Math.round((y1-y0)/.45));for(let i=1;i<nu;i++) f.panel(a+(b-a)*i/nu-.012,a+(b-a)*i/nu+.012,y0,y1,.054);for(let j=1;j<ny;j++) f.panel(a,b,y0+(y1-y0)*j/ny-.012,y0+(y1-y0)*j/ny+.012,.054);
          for(let i=0;i<nu;i++) for(let j=0;j<ny;j++) { const u=a+(b-a)*(i+.5)/nu,v=y0+(y1-y0)*(j+.5)/ny,s=((i*7+j*3)%5-2)*.05;for(const [p,q,r,t] of [[-.28,-.1+s,.28,.12-s],[s,-.2,-s*2,.2]] as const) { const m=Math.hypot(r-p,t-q),nx=-(t-q)/m*.006,nz=(r-p)/m*.006;kit.quad(f.at(u+p+nx,v+q+nz,.054),f.at(u+p-nx,v+q-nz,.054),f.at(u+r-nx,v+t-nz,.054),f.at(u+r+nx,v+t+nz,.054),f.out); } } };
        crazy(1.55,3.3,Y(1),Y(10.1));crazy(1.55,9.2,Y(.35),Y(.98));
        for(const t of [7.35,4.25]) { kit.material=W;slab(f,6.05,f.l+.2,Y(t-.3),Y(t-.08),0,1.35);breast(f,6.05,f.l+.2,Y(t-.08),Y(t+.12),Y(t+1.15),Y(t+1.28),1.35,detail,W,W,'limeDark');for(const u of [6.1,f.l+.15]) { const g=along(f,spot(f,u,.02),spot(f,u,1.3));breast(g,0,g.l,Y(t-.08),Y(t+.12),Y(t+1.15),0,.05,detail,W,W); } }
        const post=(a:number,b:number)=>{ kit.material=W;const n=detail ? 6 : 12,at=(i:number)=>spot(f,13.6+.15*Math.cos(2*Math.PI*i/n),1.1-.15*Math.sin(2*Math.PI*i/n));for(let i=0;i<n;i++) strip(kit,[spot(f,13.6,1.1),spot(f,13.6,1.1)],[at(i),at(i+1)],Y(a),Y(b),[false,false],false); };for(const [a,b] of [[.9,3.95],[4.17,7.05],[7.27,10.15]] as const) post(a,b);
        kit.material='limeGrey';slab(f,9.3,f.l+.2,Y(-.6),Y(.9),0,1.5);free(f,W,[9.3,f.l+.2,Y(.9),Y(1.05),1.4,1.5]);
        balustrade(f,beside(f,y,[[-1,4.25,-.34],[7,4.05,-.27],[15.5,3.85,-.38]]),detail,{foot:.35,high:.95,paint:'limeCream'});
        // Along the lane at its west end a wall of bare concrete, pale sheets on it; it ends at a cream pier.
        const lane=[[416.6,-495.75,y+.38,y+1.3],[412.3,-490.6,y+.95,y+1.82],[408.3,-475.4,y+.72,y+1.62]] as const;shaped(f,lane.map(([x,z,t])=>[x,z,y-1,t] as const),'concrete',.11);
        for(let i=0;i+1<lane.length;i++) { const [a,b]=[lane[i],lane[i+1]],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/2.6)),at=(t:number,k:number)=>a[k]+(b[k]-a[k])*t;
          for(let j=0;j<n;j++) { const [s,t]=[j/n,(j+1)/n-.012];shaped(f,[[at(s,0),at(s,1),at(s,2),at(s,3)],[at(t,0),at(t,1),at(t,2),at(t,3)]],'limeGrey',.03); } }
        shaped(f,[[408.3,-475.4,y-.6,y+1.9],[408.15,-474.95,y-.6,y+1.9]],'limeCream',.2); }}; },
  // 1435. Arches on the ground floor, over them two storeys of loggias between stone posts; an ivy-covered house in a deep garden.
  2120835548:h=>{ const floors=[3.55,3.45,3.3],P='limeSand',I='limeFaded',cells=[[4.5,6.95],[7.3,9.45],[9.9,12.45]] as const,arches=[[4.75,6.75],[7.5,9.5],[10.2,12.15]] as const,T=[3.6,7.05] as const;
    const holes=[...rows([[2.15,.45]],[[1.35,2.45],[4.85,6],[8.25,9.35]],[.1,.3,.6]),...arches.map(([a,b])=>({...niche((a+b)/2,(b-a)/2,.05,2.88,1.1),rise:.85})),...T.flatMap(t=>cells.map(([a,b])=>niche((a+b)/2,(b-a)/2,t,t+2.62,1.2)))];
    return {floors,rows:{...guessed(h,floors,[0]),0:stored(floors,0,holes)},look:{wall:P,band:'limeCream',wide:.1},
      draw:({kit,wall,y,detail})=>{ const f=wall(0),Y=(v:number)=>y+v,S='stoneBuff';let i=0;
        for(const e of h.outline!.keys()) { const g=wall(e);box(g,'limeCream',[0,g.l,Y(9.72),Y(10.08),0,.06]);eave(g,Y(crown(h,e)-.1),{a:-.5,b:g.l+.5,out:.6,board:'timberDark',gutter:'limeDark'}); }
        for(const [a,b] of arches) { const H=back(f,a,b,Y(.05),Y(detail ? 2 : 3.4),1.1,I,detail);light(f,(a+b)/2,.55,Y(1),Y(2.05),H,detail,{cross:1}); }
        for(const t of T) { for(const [a,b] of cells) { const H=back(f,a,b,Y(t),Y(t+2.6),1.2,I,detail),c=(a+b)/2;light(f,c,.5,Y(t+.05),Y(t+2.15),H,detail,{drop:[.1,0,.35,.6,.1,.5][i++%6],cross:2,stone:'limeCream',wide:.08});wrought(f,a,b,Y(t+.03),Y(t+.95),detail ? .2 : -.1,detail); }
          box(f,'limeCream',[4.3,12.6,Y(t-.22),Y(t),0,.1]);for(const u of [4.4,7.125,9.675,12.55]) { const w=u>12 || u<5 ? .14 : .2;courses(f,S,u-w,u+w,Y(t),Y(t+2.62),.05,detail,.4);box(f,S,[u-w-.05,u+w+.05,Y(t+2.5),Y(t+2.62),.05,.11]); } }
        box(f,'rough',[0,f.l,Y(-.5),Y(.35),0,.06]);
        const b=(...q:readonly (readonly [number,number,number])[])=>beside(f,y,q);fence(f,b([-2,3.75,-.1],[13.3,4.15,-.37]),detail,{wall:1.05,top:0,foot:'limeOld',stone:'limeGrey',post:3});
        // The drive between this house and the next: an iron gate for cars and a smaller one, piers of stone.
        const [p0,p1,p2,p3]=b([13.7,4.15,-.38],[16.45,4.08,-.42],[16.85,4.08,-.42],[17.95,4.05,-.43]);gate(f,p0,p1,detail,{high:1.35,sheet:.35,paint:'rust'});gate(f,p2,p3,detail,{high:1.25,sheet:.3,paint:'rust',leaves:1});for(const u of [13.35,16.5,18]) { const [m,n]=b([u,4.1,-.4],[u+.3,4.1,-.4]);pier(f,m,n,1.35,'limeTan'); } }}; },
  // 2031. Salmon; the stairs lie back with one tall light behind curled iron, two deep loggias between a stone post and a blind edge.
  724181927:h=>{ const floors=[3.95,3.55,2.18],P='limeApricot';
    const front=[...rows([[10.3,.55]],[[8.42,9.5],[5.1,6.25],[1.6,2.75]],[.35,.1,1]),...[7.5,3.95].map(t=>niche(4.15,3.52,t+.03,Math.min(t+2.45,9.5),1.25)),...rows([[2.5,.5],[5.9,.5]],[[1.6,2.75]],[.8,1])];
        return {floors,rows:{...guessed(h,floors,[0,6,7]),0:stored(floors,0,front),6:stored(floors,0,[d(.83,.45,2.1,{colour:'timberDark'})]),7:floors.map(()=>[])},look:{wall:P,band:'stoneBuff',wide:.1},
      draw:({kit,wall,y,detail})=>{ const f=wall(0),g=wall(6),Y=(v:number)=>y+v,S='stoneBuff';
        for(const e of h.outline!.keys()) { const q=wall(e),t=e===0 || e===7 ? 10.05 : 10;box(q,'limeCream',[0,q.l,Y(t-.3),Y(t-.05),0,.1]);eave(q,Y(crown(h,e)-.1),{a:-.35,b:q.l+.35,out:.5,board:'limeCream',gutter:'limeTerra'}); }
        courses(f,S,0,.6,Y(-.4),Y(9.6),.06,detail,.45);courses(wall(7),S,0,wall(7).l,Y(-.4),Y(9.6),.06,detail,.45);box(f,'limeCream',[.6,7.75,Y(9.52),Y(9.76),0,.06]);
        for(const t of [7.5,3.95]) { const high=t>5 ? 2.08 : 2.43,H=back(f,.65,7.65,Y(t),Y(t+high),1.25,P,detail);light(f,2.55,.52,Y(t+.05),Y(t+(t>5 ? 1.92 : 2.12)),H,detail,{stone:S,wide:.09,drop:t>5 ? .45 : 0,cross:2});light(f,5.85,.52,Y(t+.05),Y(t+(t>5 ? 1.92 : 2.12)),H,detail,{stone:S,wide:.09,drop:t>5 ? .05 : .1,cross:2});kit.material='limeCream';slab(f,.6,7.75,Y(t-.25),Y(t),0,.4);wrought(f,.62,7.72,Y(t+.03),Y(t+.9),.34,detail); }
        // The light of the stairs looks to the street from the part that stands back beside the stone post; its place is measured from two cameras.
        const H=.012,C=.83,a0=C-.4,a1=C+.4;kit.material='glass';g.panel(a0,a1,Y(4.5),Y(8.95),H);if(detail<2) box(g,'slateDark',...Array.from({length:8},(_,i)=>{ const v=4.5+4.45*(i+1)/9;return [a0,a1,Y(v-.02),Y(v+.02),H,H+.03] as const; }));box(g,S,[a0-.12,a0,Y(4.4),Y(9.05),0,.05],[a1,a1+.12,Y(4.4),Y(9.05),0,.05],[a0-.12,a1+.12,Y(8.95),Y(9.07),0,.05],[a0-.12,a1+.12,Y(4.32),Y(4.45),0,.08]);
        // Curls of iron stand out round it.
        if(detail<2) { crossed(g,a0-.06,a1+.06,Y(4.5),Y(8.95),.12,detail,'iron',.5,.012);box(g,'iron',[a0-.09,a0-.06,Y(4.35),Y(9.15),.1,.13],[a1+.06,a1+.09,Y(4.35),Y(9.15),.1,.13]);if(!detail) { kit.material='iron';for(const u of [a0-.15,a1+.15]) for(let v=4.5;v<9.1;v+=.32) { const n=8;for(let i=0;i<n;i++) { const a=2*Math.PI*i/n,c=2*Math.PI*(i+1)/n,q=(t:number,r:number)=>g.at(u+Math.cos(t)*r,Y(v)+Math.sin(t)*r,.12);kit.quad(q(a,.075),q(c,.075),q(c,.095),q(a,.095),g.out); } } } }
        const b=(...q:readonly (readonly [number,number,number])[])=>beside(f,y,q);fence(f,b([1.5,4.3,-.09],[13.8,4,-.29]),detail,{wall:.95,top:1.55,foot:'limeOld',stone:'slateDark',bars:'slateDark',post:2.6});const [p,q]=b([-2.6,4.3,-.08],[1,4.3,-.09]);gate(f,p,q,detail,{high:1.4,sheet:.4,paint:'slateDark'});for(const u of [-3.05,1.05]) { const [m,n]=b([u,4.3,-.09],[u+.4,4.3,-.09]);pier(f,m,n,1.6,'stoneOld'); } }}; },
  // 2233. Rosy, two stone posts from the ground to the eave, between them two loggias with curled iron; a foot of cut stone.
  1722649674:h=>{ const floors=[4.15,3.5,2.5],P='limeBlush',S='stoneBuff',T=[7.68,4.2] as const;
    const front=[...rows([[2,.55],[12.8,.55]],[[8.15,9.35],[5,6.12],[1.65,2.88]],[1,1,.35,.3,.3,.4],{rollerFinish:'limeOld'}),...rows([[6.2,.5],[8.85,.5]],[[1.65,2.88]],[.15,.2],{frame:'timberPale'}),...T.map(t=>niche(7.625,3.2,t,t+(t>7 ? 2.3 : 2.35),1.1))];
    const west=rows([[2.05,.8],[5.25,.6],[8.1,.8],[10.9,.7]],[[8.15,9.3],[5,6.1],[1.65,2.8]],[.5,.1,.3,.2,.8,.1,.4,1,.3,1,.6,.2]);
    // The east wall, from the drive: smaller lights, a side door on a landing under a tiled hood.
    const E=length(h,5),east=[...rows([[E-9.85,.8],[E-6.2,.58],[E-3.18,.79]],[[8.46,9.2],[5.28,6.1]],[1,.4,.1,.2,.5,.3]),...rows([[E-9.6,.8],[E-3.1,.74]],[[2,2.83]],[.9,1]),d(E-6,.72,2.3,{colour:'timberWorn'})].map(o=>o.pane==='door' ? {...o,y0:.35,y1:2.65} : o);
    return {floors,rows:{...guessed(h,floors,[0,1,5]),0:stored(floors,0,front),1:stored(floors,0,west),5:stored(floors,0,east)},look:{wall:P,band:S,wide:.13},
      draw:({kit,wall,y,detail})=>{ const f=wall(0),Y=(v:number)=>y+v;
        for(const e of h.outline!.keys()) { const q=wall(e);box(q,'limeOld',[0,q.l,Y(9.85),Y(10.05),0,.16]);eave(q,Y(crown(h,e)-.08),{a:-.4,b:q.l+.4,out:.5,board:'limeOld',gutter:'limeTerra'});courses(q,S,0,q.l,Y(-.9),Y(.42),.06,detail,.44);box(q,S,[0,q.l,Y(.42),Y(.5),0,.1]); }
        for(const u of [1.9,6.05,9.2,12.95]) box(f,'timberDark',[u-.42,u+.42,Y(-.6),Y(.25),.06,.075]);
        const g=wall(5),c=E-6.3,hood=(u:number,v:number,o:number)=>g.at(u,Y(v),o),tri=(...q:readonly (readonly [number,number,number])[])=>{ const [a,b,e,z]=q.map(t=>hood(...t));kit.material='tile';const n=b.clone().sub(a).cross(e.clone().sub(a)).normalize();if(n.y<0) n.negate();kit.quad(a,b,e,z,n); };
        tri([c-1.45,3.02,1.15],[c+1.45,3.02,1.15],[c+.6,3.72,.02],[c-.6,3.72,.02]);tri([c-1.45,3.02,1.15],[c-.6,3.72,.02],[c-1.45,3.02,.02],[c-1.45,3.02,.02]);tri([c+1.45,3.02,.02],[c+.6,3.72,.02],[c+1.45,3.02,1.15],[c+1.45,3.02,1.15]);
        free(g,P,[c-1.38,c+1.38,Y(2.88),Y(3.02),0,1.08]);free(g,S,[c-1.45,c+1.45,Y(-1),Y(.33),0,1.25]);free(g,P,[c-1.45,c+1.45,Y(-1),Y(.95),1.13,1.25],[c+1.33,c+1.45,Y(-1),Y(.95),0,1.13]);free(g,'limeOld',[c-1.5,c+1.5,Y(.95),Y(1.01),1.1,1.28]);for(let i=0;i<4;i++) free(g,S,[c-1.75-.3*i,c-1.45-.3*i,Y(-1),Y(.15-.18*i),0,1.1]);
        // The drive to the yard: stone piers at the walk, a low wall along its other side.
        pier(f,[491.75,-474.45,117.1],[492.15,-474.35,117.1],1.3,'limeTan');pier(f,[494.75,-473.6,117.15],[495.2,-473.5,117.15],1.3,'limeTan');fence(f,[[494.9,-473.1,117.18],[492.5,-466,117.25],[490.2,-459.3,117.17]],detail,{wall:1.05,top:0,foot:'limeTan',stone:'limeSmoke',post:3.4});
        box(g,'timberDark',[E-3.4,E-2.6,Y(-.9),Y(.35),.06,.075]);pipe(g,'limeOld',E-.25,Y(.5),Y(9.8));
        for(const u of [3.85,10.85]) courses(f,S,u,u+.56,Y(.42),Y(9.85),.14,detail,.42);box(f,P,[3.85,11.41,Y(10.05),Y(10.12),0,.3]);
        for(const t of T) { const H=back(f,4.42,10.83,Y(t),Y(t+(t>7 ? 2.28 : 2.33)),1.1,P,detail);for(const [u,q] of [[6.15,1],[9.05,0]] as const) light(f,u,.52,Y(t+.05),Y(t+2.12),H,detail,{stone:S,wide:.1,frame:'timberPale',drop:t>7 ? [.95,1][q] : .2,cross:2});
          kit.material='limeOld';slab(f,4.41,10.85,Y(t-.2),Y(t),0,.22);free(f,P,[4.41,10.85,Y(t),Y(t+.3),.06,.18]);wrought(f,4.43,10.83,Y(t+.3),Y(t+1.05),.12,detail); }
        // The garden before the front lies a metre under the walk, held by a wall: the foot of stone goes down to it with its cellar lights.
        { const {a,b,out,y:low}=GARDEN2233,e0=along(f,spot(f,a,-.25),spot(f,a,out)),e1=along(f,spot(f,b,-.25),spot(f,b,out));courses(f,S,0,f.l,low-.05,Y(-.9),.06,detail,.44);strip(kit,[spot(f,a,-.25),spot(f,b,-.25)],[spot(f,a,out),spot(f,b,out)],low-.1,low);kit.material='lawn';kit.quad(f.at(a,low+.01,-.2),f.at(a,low+.01,out),f.at(b,low+.01,out),f.at(b,low+.01,-.2),f.at(0,1,0).sub(f.at(0,0,0)));
          free(f,'limeSmoke',[a-.06,b+.06,low-.1,Y(.1),out-.02,out+.12]);for(const g of [e0,e1]) free(g,'limeSmoke',[0,g.l,low-.1,Y(.16),-.07,.07]); }
        // A low wall along the walk with iron hoops on it, piers at the drive.
        const b=(...q:readonly (readonly [number,number,number])[])=>beside(f,y,q);fence(f,b([-1.6,3.7,.06],[14.2,3.75,-.18]),detail,{wall:.66,top:.98,foot:'limeBlush',stone:'iron',bars:'iron',post:2.4});const [p,q]=b([14.75,3.75,-.18],[17.9,3.75,-.21]);gate(f,p,q,detail,{high:1.3,sheet:.35,paint:'slateDark'});for(const u of [14.25,17.95]) { const [m,n]=b([u,3.75,-.18],[u+.45,3.75,-.18]);pier(f,m,n,1.35,'limeTan'); } }}; },
  28351789:h=>{ const s=pair(h,false,[1,1,.95,1,1,.9,1,.1]);return {...s,draw:x=>{ s.draw!(x);const {wall,y,detail}=x,f=wall(0),b=(...q:readonly (readonly [number,number,number])[])=>beside(f,y,q),o={wall:.95,top:0,foot:'limeTan',stone:'limeSmoke',post:2.4};
    // Before the two doors one way in between low walls of rough stone, a gate of cast iron.
    fence(f,b([2.3,4,-.21],[13.9,4.25,-.3]),detail,o);const [p,q]=b([.35,4,-.17],[1.5,4,-.19]);gate(f,p,q,detail,{high:1.05,sheet:0,paint:'gateGreen',leaves:1});const [m,n]=b([1.55,4,-.19],[2.35,4,-.21]);pier(f,m,n,1.15,'limeTan'); }}; },
  533853595:h=>{ const s=pair(h,true,[.15,.1,1,.05,.5,1,1,.6]);return {...s,draw:x=>{ s.draw!(x);const {wall,y,detail}=x,f=wall(0),b=(...q:readonly (readonly [number,number,number])[])=>beside(f,y,q);
    fence(f,b([-.9,3.7,.02],[12.5,4.25,-.16]),detail,{wall:.95,top:0,foot:'limeTan',stone:'limeSmoke',post:2.4});const [m,n]=b([12.5,4.25,-.16],[13.4,4.28,-.17]);pier(f,m,n,1.15,'limeTan'); }}; },

  // 1333. At the corner under the road: to the street two long loggias in a frame of concrete, at the west end two doors up a stair, balconies folded round the blunt corner.
  800002080:h=>{ const k=LOWER606[h.seed],floors=[1.8,3.2,3.2,4.1],P='limeCream',C='concrete',F=.75,L=[5.3,2.1] as const;
    const lit=[[3.6,.82],[6.5,.78],[9.25,.8],[12.85,.82]] as const,front=[...rows([[3.55,.85],[6.45,.82],[9.2,.82]],[[.2,1.4]],[1,1,1],{rollerFinish:'limeGrey'}),...L.map(t=>niche(7.6,7.3,t,t+2.95,.7))];
    const west=[...L.flatMap((t,i)=>[roll(2.3,.32,t+.05,t+2.05,.1,{grid:[1,1]}),roll(4.5,.5,t+.05,t+2.05,[.9,.3][i],{pane:'casement',grid:[2,1]})]),niche(2.5,.52,-1.05,1.15,.15),niche(4.4,.52,-1.05,1.15,.15)];
    return {floors,rows:{...guessed(h,floors,[0,7]),0:stored(floors,k,front),7:stored(floors,k,west)},look:{wall:P,band:'limeAsh',wide:.07},
      draw:({kit,wall,y,detail})=>{ const f=wall(0),g=wall(7),Y=(v:number)=>y+k+v;
        cornice(wall,[1,2,3,4,5,6],Y(9.35),Y(9.6),.55,'limeGrey');slab(f,-.3,f.l+.6,Y(8.85),Y(9.15),0,1.15);
        kit.material=C;for(const u of [0,f.l-.22]) slab(f,u,u+.22,Y(1.55),Y(8.85),0,F+.1);
        for(const [i,t] of L.entries()) { kit.material=C;slab(f,.22,f.l-.22,Y(t-.25),Y(t),0,F);breast(f,.22,f.l-.22,Y(t),Y(t+.22),Y(t+1),Y(t+1.12),F,detail,i ? 'limeGrey' : C,C,'limeDark');
          const H=back(f,.32,f.l-.32,Y(t+.02),Y(t+2.93),.7,P,detail);for(const [j,[u,half]] of lit.entries()) light(f,u,half,Y(t+1.02),Y(t+2.25),H,detail,{stone:'limeAsh',wide:.07,drop:[.95,1,.9,1,.2,.6,.35,.1][i*4+j],blind:'limeOld',cross:1}); }
        // The ground of the map lies over the sill of the last window of this row: it is drawn on the wall.
        light(f,12.8,.85,Y(.2),Y(1.4),.02,detail,{stone:'limeAsh',wide:.07,drop:1,blind:'limeGrey',cross:1});
        box(f,'limeAsh',[0,f.l,Y(-.45),Y(-.3),0,.05]);pipe(f,'limeGrey',f.l-.3,Y(-1.4),Y(8.8));pipe(f,'limeGrey',.3,Y(-1.4),Y(1.5));
        // The west end: slabs and breasts folded at 7 m, one wall between the two flats.
        const edge=(o:number):Plan=>[spot(g,0,o),spot(g,7,o),spot(g,9.65,Math.min(o,.06)+.02)],inner:Plan=[spot(g,0),spot(g,7),spot(g,9.65)];
        kit.material='limeGrey';strip(kit,inner,edge(1.25),Y(8.85),Y(9.15));kit.material=C;slab(g,3.3,3.5,Y(1.85),Y(8.85),0,.98);slab(g,0,.16,Y(1.85),Y(8.85),0,.5);
        for(const t of L) { kit.material=C;strip(kit,inner,edge(.95),Y(t-.25),Y(t));const o=edge(.95),q=edge(.85);for(const i of [0,1]) { strip(kit,[q[i],q[i+1]],[o[i],o[i+1]],Y(t+.24),Y(t+1));const m=along(g,o[i],o[i+1]);if(detail<2) free(m,C,...[.05,m.l*.35,m.l*.7,m.l-.1].map(u=>[u,u+.1,Y(t),Y(t+.24),-.09,-.01] as const)); }const e=along(g,spot(g,.05,.02),spot(g,.05,.9));kit.material=C;free(e,C,[0,e.l,Y(t+.24),Y(t+1),-.05,.05]);
          for(const [a,b] of [[.25,1.6],[5.35,6.6]] as const) { box(g,'limeDark',[a,b,Y(t+1),Y(t+2.05),0,.012]);pierced(g,a,b,Y(t+1),Y(t+2.05),.05,detail,'limeOld',.2,.07); } }
        // Two green doors with pierced screens at their sides, on a landing with steps down between sloping guards.
        for(const c of [2.5,4.4]) { const H=behind(detail,.13);leaf(g,c-.45,c+.45,Y(-1.02),Y(1.08),H,detail,{paint:'doorGreen',field:'dark'});box(g,'limeOld',[c-.55,c-.45,Y(-1.05),Y(1.18),0,.05],[c+.45,c+.55,Y(-1.05),Y(1.18),0,.05],[c-.55,c+.55,Y(1.08),Y(1.18),0,.05]); }
        for(const [a,b] of [[.25,1.75],[5.15,6.6]] as const) { box(g,'limeDark',[a,b,Y(-.95),Y(1.12),0,.012]);pierced(g,a,b,Y(-.95),Y(1.12),.05,detail,'limeOld',.2,.07);border(g,(a+b)/2,(b-a)/2,Y(-1),Y(1.16),'limeOld',.05); }
        kit.material='limeGrey';slab(g,.1,6.7,Y(-3.4),Y(-1.08),0,1.25);for(let i=0;i<7;i++) slab(g,1.9,5,Y(-3.6),Y(-1.27-.19*i),1.25+.3*i,1.55+.3*i);
        for(const u of [1.72,5]) { const m=along(g,spot(g,u+.09,1.25),spot(g,u+.09,3.5));kit.material='limeGrey';const a=m.out,n=a.clone().negate(),upward=m.at(0,1,0).sub(m.at(0,0,0)),P0=[[0,-.15],[m.l,-1.55]] as const;for(const [v,w] of [[.09,a],[-.09,n]] as const) kit.quad(m.at(0,Y(-3.6),v),m.at(m.l,Y(-3.6),v),m.at(m.l,Y(P0[1][1]),v),m.at(0,Y(P0[0][1]),v),w);kit.quad(m.at(0,Y(P0[0][1]),.09),m.at(m.l,Y(P0[1][1]),.09),m.at(m.l,Y(P0[1][1]),-.09),m.at(0,Y(P0[0][1]),-.09),upward);free(m,'limeGrey',[m.l,m.l+.12,Y(-3.6),Y(-1.5),-.11,.11]); }
        for(const [a,b] of [[.1,1.75],[5.1,6.7]] as const) free(g,'limeGrey',[a,b,Y(-1.08),Y(-.15),1.1,1.25]);
        // Along the walk a grey wall, by the entrance green bars and a gate.
        const at=(x:number,z:number,v:number):Place=>[x,z,y+k+v];fence(g,[at(440.8,-568,-2.39),at(438.7,-566.4,-2.45),at(437.4,-563.2,-2.44)],detail,{wall:.4,top:1.25,foot:'limeGrey',stone:'gateGreen',bars:'gateGreen',post:1.7});gate(g,at(437.25,-562.8,-2.43),at(436.8,-559.7,-2.36),detail,{high:1.25,sheet:.5,paint:'gateGreen'});
        fence(g,[at(436.8,-559.4,-2.35),at(437.3,-556.7,-2.16),at(442.5,-551.2,-1.1),at(449.1,-545,.58),at(451.1,-542.2,1.2)],detail,{wall:.65,deep:.9,top:.98,foot:'limeGrey',stone:'iron',bars:'iron',post:2.2});fence(g,[at(451.1,-542.2,1.2),at(453.8,-538.7,1.81),at(454.8,-537.6,2.01)],detail,{wall:.95,deep:.9,top:0,foot:'limeGrey',stone:'limeSmoke'}); }}; },

  // ---- yards and garages: known from above, from the laser and from the two streets at their ends
  1933892539:h=>{ const k=LOWER606[h.seed],floors=[2.77];return bare(h,floors,'limeSmoke',({wall,y,detail})=>{ const Y=(v:number)=>y+k+v,o='limeSmoke';
    // To the street a parapet in steps, to the yard the doors of the garages.
    for(const [e,steps] of [[5,[.95,.95]],[0,[.95,.8,.62,.45]]] as const) { const f=wall(e),n=steps.length;for(const [i,t] of steps.entries()) { const a=f.l*i/n,b=f.l*(i+1)/n;free(f,o,[a,b,Y(-.1),Y(t+.1),-.2,0]);free(f,'limeGrey',[a-.03,b+.03,Y(t+.1),Y(t+.18),-.24,.04]); } }
    garages(wall,2,[1.9,5.2],1.3,y+.1,y+2.3,detail,'limeSteel');garages(wall,3,[1.5,4.2],1.2,y+.1,y+2.3,detail,'limeSteel');
    const f=wall(0),q=(x:number,z:number,v:number):Place=>[x,z,v];fence(f,[q(450.5,-527,112.62),q(447.8,-530.3,112.2)],detail,{wall:1.25,deep:.8,top:0,foot:o,stone:'limeGrey',post:1.7});gate(f,q(447.6,-530.6,112.13),q(445.4,-533.3,111.7),detail,{high:1.5,sheet:1.3,paint:'slateDark'});fence(f,[q(445.1,-533.6,111.64),q(437.4,-542.2,109.75)],detail,{wall:1.5,deep:1.1,top:0,foot:o,stone:'limeGrey',post:2.4}); }); },
  1312176894:h=>bare(h,[3.35],'limeGrey',({wall,y,detail})=>{ const f=wall(2);store(f,.3,2.2,y+.1,y+2.5,detail,'limeSteel');for(const e of [1,2]) free(wall(e),'limeGrey',[0,wall(e).l,y+3.3,y+4.2,-.15,0]); }),
  // A thin slab on beams over the drive; it rests on short props over a deep concrete porch with slanting cheeks, by the wall of the grey house. Nothing else holds it up.
  1644633850:h=>{ const l=[0,1,2,3].map(e=>length(h,e)),open=(e:number)=>[{...niche(l[e]/2,l[e]/2-.06,.02,4.2,.1),through:true as const}];return {floors:[4.5],rows:{0:[open(0)],1:[open(1)],2:[open(2)],3:[open(3)]},look:{wall:'limeOld',band:'limeOld',wide:0},draw:({kit,wall,y,detail})=>{
    const f=wall(1),D=-(l[0]+l[2])/2,P='limeSmoke',lo=y-.7;
    // The edges of the slab and the kerb have a back, one sees through under it.
    for(const e of [0,1,2,3]) { const g=wall(e);free(g,'limeOld',[0,g.l,y+4.2,y+4.5,-.05,-.005],[0,g.l,lo,y-.32,-.05,-.005],[0,.06,y-.32,y+4.2,-.05,-.005],[g.l-.06,g.l,y-.32,y+4.2,-.05,-.005]); }free(f,'limeGrey',[.03,f.l-.03,y+4.24,y+4.3,D+.03,-.03]);if(detail<2) for(const u of [.5,1.9,3.3,4.7]) free(f,'limeGrey',[u-.06,u+.06,y+4.02,y+4.26,D+.9,-.1]);
    // Cheeks, lintel, the dark way in with a glazed door at its back, and the props.
    const A=.2,B=f.l-.2,up=f.at(0,1,0).sub(f.at(0,0,0)),right=f.at(1,0,0).sub(f.at(0,0,0)),left=right.clone().negate();kit.material=P;for(const [u0,u1] of [[A,A+.18],[B-.18,B]] as const) { const p=(u:number,v:number,o:number)=>f.at(u,v,D+o);kit.quad(p(u1,lo,1),p(u1,lo,0),p(u1,y+3.3,0),p(u1,y+3.3,1.35),right);kit.quad(p(u0,lo,0),p(u0,lo,1),p(u0,y+3.3,1.35),p(u0,y+3.3,0),left);kit.quad(p(u0,lo,1),p(u1,lo,1),p(u1,y+3.3,1.35),p(u0,y+3.3,1.35),f.out);kit.quad(p(u0,y+3.3,1.35),p(u1,y+3.3,1.35),p(u1,y+3.3,0),p(u0,y+3.3,0),up); }
    free(f,P,[A+.18,B-.18,y+2.75,y+3.3,D,D+1.35]);box(f,'limeDark',[A+.18,B-.18,lo,y+2.75,D,D+.06]);leaf(f,A+.9,A+2.4,y-.05,y+2.2,D+.06,detail,{paint:'slateDark',leaves:2,panes:2});
    for(const u of [.5,1.9,3.3,4.7]) free(f,P,[u-.09,u+.09,y+3.3,y+4.04,D+.95,D+1.13]); }}; },
  953256628:h=>({floors:[1.95],rows:{0:[[]],1:[[d(3.1,.45,1.5,{colour:'timberWorn'})]],2:[[]],3:[[]]},look:{wall:'limeSmoke',band:'limeSmoke',wide:0},draw:({wall,y})=>{ for(const e of h.outline!.keys()) if(e!==2) lip(wall(e),y+(e ? 1.5 : 1.95),{out:.2}); }}),
  1288778456:h=>bare(h,[2.15],'limeAsh',({wall,y,detail})=>{ garages(wall,2,[1.6,4.5,7.4,10.2],1.2,y-.9,y+1.85,detail);garages(wall,4,[1.5],1.15,y-1,y+.95,detail);garages(wall,4,[4.2],1.15,y-1,y+.7,detail); }),
  1088984141:h=>bare(h,[1.3],'limeAsh',({wall,y,detail})=>garages(wall,2,[1.5,4.1,6.7,9.1],1.1,y-1.1,y+1,detail)),
  1011616344:h=>bare(h,[2.05],'limeAsh',({wall,y,detail})=>{ garages(wall,2,[1.6,4.5,7.4],1.2,y-.5,y+1.4,detail);garages(wall,4,[1.5,4.2,6.9],1.15,y-.6,y+1.75,detail); }),
  1379961783:h=>bare(h,[1.6],'limeAsh',({wall,y,detail})=>garages(wall,0,[1.5,4,6.5],1.1,y-.6,y+1.35,detail)),
  746033661:h=>bare(h,[1.2],'limeAsh',({wall,y,detail})=>garages(wall,2,[1.6,4.2,6.8,9.2],1.1,y-.8,y+.98,detail)),
  460682435:h=>bare(h,[.35],'limeOld'),
  1567082626:h=>bare(h,[2.4],'limeAsh',({wall,y,detail})=>garages(wall,0,[1.6,4.4],1.2,y-.3,y+2.1,detail)),
  2112327111:h=>bare(h,[1.2],'limeAsh'),
  1665853509:h=>bare(h,[1.15],'limeAsh',({wall,y,detail})=>garages(wall,3,[1.8,4.9],1.2,y-.6,y+.95,detail)),
  141613676:h=>bare(h,[.3],'limeSmoke'),
  41820563:h=>bare(h,[2.5],'limeAsh',({wall,y,detail})=>garages(wall,0,[2,5],1.2,y-1,y+1.9,detail)),
  856779248:h=>bare(h,[1.65],'limeAsh',({wall,y,detail})=>garages(wall,1,[1.65],1.25,y-.5,y+1.4,detail)),
  1903282570:h=>bare(h,[2],'limeAsh',({wall,y,detail})=>garages(wall,0,[1.7],1.25,y-.3,y+1.75,detail)),
  950543456:h=>bare(h,[1.9],'limeAsh',({wall,y,detail})=>garages(wall,0,[2.2,6],1.25,y-.3,y+1.65,detail)),
};

export const castilhoFronts606Seeds=Object.keys(sheets).map(Number);
/** The openings as measured, by wall and storey: for the test and for the next hand. */
/** The top storey goes up to the eaves, or the builder would stretch all of them to fill the height. */
export const castilhoSheet606=(h:House):Sheet|undefined=>{ const s=sheets[h.seed]?.(h);if(!s) return;const low=s.floors.slice(0,-1),foot=low.reduce((a,b)=>a+b,0);return {...s,floors:[...low,Math.round((h.lidar!.eaves-h.floor-foot)*1000)/1000]}; };
export const castilhoOpenings606=(h:House):Record<number,(Hole[]|undefined)[]>|undefined=>castilhoSheet606(h)?.rows;
export const castilho606=(h:House,look:Look):Look=>{
  // Whoever asks for the colours alone brings the house as the map has it, before its floor is corrected.
  const g=castilho606House(h),own=h.front || !g.lidar?.compound ? undefined : castilhoSheet606(g);
  if(!own) return look;
  return {...dress(g,look,sheet(g,own)),measuredStoreys:true,seam:undefined,parapet:undefined};
};
