import { Vector3 } from 'three';
import type { P } from './city.ts';
import type { Hole } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { french, win, type Wall } from './azevedo601.ts';
import { niche } from './junqueiroFronts533.ts';
import { turned } from './surveyKit.ts';
import { bar } from './henriques621Fences.ts';
import type { Shown } from './conchada557Fronts.ts';
import { balcony, clad, gaps, look, rows } from './pita563Fronts.ts';
import { C, D } from './carmine1278Rings.ts';

// Fronts of ticket 1278. Seen in June 2026: D from the south (panorama piO5PLe790IRCISIuLQl8w), C from the east, the top floors of A and B from
// the east and the north-east. The walls to Rua Carminé Nobre of C and D nobody has photographed since they were built: their windows are a guess.
// Metres along a wall from its left end, seen from outside. Heights are absolute.
const times=(n:number,h:number)=>Array.from({length:n},()=>h);
export const BASE={a:70.95,b:63.7,c:55.5,d:58.3};
export const F={a:times(6,3.05),b:times(5,3.1),c:times(6,2.95),w:times(5,2.95),e:times(4,2.95)};
const up=(base:number,h:number,from:number,to:number)=>Array.from({length:to-from},(_,i)=>base+h*(from+i));
const YA=up(BASE.a,3.05,1,6), YB=up(BASE.b,3.1,1,5), YC=up(BASE.c,2.95,1,6), YW=up(BASE.d,2.95,2,5), YE=up(BASE.d,2.95,1,4);
const W='white', S='sheetGrey', BR='panelBrown', CO='concrete', BK='brickOrange';
const glass=(ys:readonly number[],list:readonly (readonly [number,number])[],grid=3):Hole[]=>ys.flatMap(y=>list.map(([u,half])=>french(u,half,y+.05,y+2.4,{colour:S,grid:[grid,1]})));
const light=(ys:readonly number[],list:readonly (readonly [number,number])[],sill=1,top=2.3):Hole[]=>ys.flatMap(y=>list.map(([u,half])=>win(u,half,y+sill,y+top,{grid:[half>.6 ? 2 : 1,1]})));
/** An opening in a shell without its window. */
const bare=(ys:readonly number[],list:readonly (readonly [number,number,number?])[],deep=1.2):Hole[]=>ys.flatMap(y=>list.map(([u,half,sill=.02])=>niche(u,half,y+sill,y+2.65,deep)));
/** The last deck: a roof over the one below, no glass on it. */
const lid=(kit:MeshKit,f:Wall,u0:number,u1:number,at:number,out:number,mat=W,tall=.42)=>{ kit.material=mat; f.block(u0,u1,at-tall,at,0,out); };
const decks=(kit:MeshKit,f:Wall,ys:readonly number[],roof:number,u0:number,u1:number,out:number,detail:number,ends=true)=>{ for(const y of ys) balcony(kit,f,u0,u1,y,out,detail,ends); lid(kit,f,u0,u1,roof,out); };
/** Boards on end: a joint to every second one. */
const boarded=(kit:MeshKit,f:Wall,a:number,b:number,y0:number,y1:number,cuts:readonly number[],holes:readonly Hole[],detail:number)=>{ clad(kit,f,a,b,y0,y1,cuts,gaps(holes),BR,.06); if(detail) return;
  kit.material='stoneSeFoot'; for(let u=a+.3;u<b-.1;u+=.3) { const cut=holes.filter(o=>Math.abs(o.u-u)<o.half+.05); let from=y0; for(const o of [...cut].sort((p,q)=>p.y0-q.y0)) { f.block(u,u+.015,from,o.y0-.05,.06,.066); from=o.y1+.05; } f.block(u,u+.015,from,y1,.06,.066); } };
const at=(p:P,y:number)=>new Vector3(p[0],y,p[1]);
/** A made terrace: its deck on walls of concrete down into the hill. Four corners. */
const deck=(kit:MeshKit,ring:P[],foot:number,top:number)=>{ const q=turned(ring); kit.material=CO; kit.loft(q.map(p=>at(p,foot)),q.map(p=>at(p,top)),[false,true]); };
/** A wall on the edge of it, the head at a slope, and five tubes over that. */
const edge=(kit:MeshKit,a:P,b:P,foot:number,head:readonly [number,number],detail:number,tubes=true)=>{ kit.material=CO; bar(kit,a,b,[foot,foot],head,.15); if(!tubes) return; kit.material=S; const l=Math.hypot(b[0]-a[0],b[1]-a[1]), n=Math.max(1,Math.round(l/1.5));
  for(let k=1;k<=5;k++) { if(detail && k%2===0) continue; const d=k*.2; bar(kit,a,b,[head[0]+d-.035,head[1]+d-.035],[head[0]+d,head[1]+d],.02); }
  if(detail<2) for(let i=0;i<=n;i++) { const k=Math.min(1,i/n), x=a[0]+(b[0]-a[0])*k, z=a[1]+(b[1]-a[1])*k, y=head[0]+(head[1]-head[0])*k; bar(kit,[x,z],[x+.05,z],[y,y],[y+1,y+1],.02); } };
/** What shows of the frame: the edge of every floor and the posts. */
const frame=(kit:MeshKit,f:Wall,foot:number,roof:number,ys:readonly number[],posts:readonly number[])=>{ kit.material=CO; for(const y of [...ys,roof]) f.block(-.03,f.l+.03,y-.3,y,0,.05); for(const u of posts) f.block(Math.max(-.03,u-.15),Math.min(f.l+.03,u+.15),foot,roof,0,.04); };

const c1=[...glass(YC,[[9.9,1.9]]),...light(YC.slice(1),[[3.4,.9]])], c3=glass(YC,[[2.5,1.7]]);
const d2=[...glass([61.25,...YW],[[2.7,1.9]]),...light(YW,[[6.5,.55]],1.2,2.2)], d5=glass(YE,[[2.6,1.7]]);
const a0=bare(YA,[[2.7,1.6],[7.4,1.1,.9],[11.6,1.1,.9],[17.4,1.8]]), a4=bare(YA,[[2.8,1.5],[7.6,1.2,.9],[12.2,1.5],[16.8,1.2,.9],[21.7,1.5]]), a5=bare(YA.slice(1),[[5.8,.65],[10.6,.6]]);
const b0=bare(YB,[[3.2,1.7],[7.6,1.7],[13,.9,.9],[18.2,1.8],[23.6,2.2]]), b1=[...bare(YB,[[2.9,2.3]],.95),...bare(YB,[[7.3,.55],[9.8,.8,.9],[13.3,.5]])], b2=bare(YB,[[3,1.7],[8.2,.9,.9],[13.4,.9,.9],[18.6,.9,.9],[23.8,1.7]]), b3=bare(YB,[[4,.8,.9],[10.4,1.6]]);

export const fronts=new Map<number,Shown>([
  // A. Grey blocks between floors of concrete; no window stands in it yet.
  [976162471,{floors:[],parts:true,rows:rows(BASE.a,F.a,{0:a0,1:[],2:[],3:bare(YA,[[3.2,1.4]]),4:a4,5:a5}),look:look('limeGrey',CO,.02,S),
    draw:({kit,side})=>{ const posts:Record<number,readonly number[]>={0:[.12,5,9.5,14.2,21.5],1:[.12],2:[2.8],3:[.12,6.4],4:[.12,5,10,14.8,19.4,24.5],5:[.12,3.6,8.2,12.4]}; for(let k=0;k<6;k++) frame(kit,side(k),70,89.25,YA,posts[k]); }}],
  // B. Brick between the floors; the corner to the east is open behind posts, with a deep roof over it.
  [541278368,{floors:[],parts:true,rows:rows(BASE.b,F.b,{0:b0,1:b1,2:b2,3:b3}),look:look(CO,CO,.02,S),
    draw:({kit,side})=>{ [b0,b1,b2,b3].forEach((o,k)=>clad(kit,side(k),0,side(k).l,BASE.b,79.2,YB,gaps(o),BK,.02)); const posts:Record<number,readonly number[]>={0:[.12,5.4,10.4,15.2,20.7,26.9],1:[.12,5.6,8.5,11.8,14.6],2:[.12,5.6,10.8,16,21.2,26.9],3:[.12,7.2,14.6]}; for(let k=0;k<4;k++) frame(kit,side(k),62.5,79.2,YB,posts[k]);
      const f=side(0), e=side(1), n=side(2); for(const y of YB.slice(1)) { lid(kit,f,1.1,10,y,2.4,CO,.28); lid(kit,f,15.8,f.l+1.7,y,2.6,CO,.28); lid(kit,e,0,3.9,y,1.7,CO,.28); } lid(kit,f,1.1,10,79.2,2.4,CO); lid(kit,f,15.8,f.l+1.7,79.2,2.6,CO); lid(kit,e,0,3.9,79.2,1.7,CO);
      for(const y of YB.slice(2)) lid(kit,n,0,6,y,1.4,CO,.25); kit.material=CO; for(const u of [16,f.l+1.45]) f.slab(u,u+.25,YB[1],78.8,2.25,2.5); }}],
  // C. White floors with panes along the valley, boards on the end wall.
  [364862467,{floors:[],parts:true,rows:rows(BASE.c,F.c,{0:[...glass([61.4],[[13,1.1]],2),...light(YC.slice(1),[[3.2,1.1],[8.2,1.1],[18,1.1],[23,1.1]]),...light(YC.slice(2),[[13,.9]])],1:c1,2:glass(YC,[[2.4,1.6],[8,1.9],[14.4,1.8],[18.8,1.8],[23.3,1.8]]),3:c3}),look:look(W,W,.03,S),
    draw:({kit,side,detail})=>{ const f=side(2), e=side(3), w=side(1); boarded(kit,e,5,e.l+.05,55,74.6,[...YC,73.2],[],detail); kit.material=BR; e.slab(5,e.l,73.2,74.6,-.27,-.25);
      decks(kit,f,YC,73.2,-1.5,4.9,1.6,detail); decks(kit,w,YC,73.2,7,w.l,1.5,detail); decks(kit,f,YC,73.2,5.2,10.8,2.5,detail); decks(kit,f,YC,73.2,11.9,f.l+2.3,2.3,detail); decks(kit,e,YC,73.2,0,5,2.3,detail);
      deck(kit,[C(.3,-4.7),C(26,-4.7),C(26,.02),C(.3,.02)],56,61.38); edge(kit,C(26,-4.6),C(.3,-4.6),56,[61.45,61.45],detail); edge(kit,C(26,-4.6),C(26,0),56,[61.45,61.45],detail); edge(kit,C(8.7,-4.6),C(8.7,0),61,[62.9,62.9],detail,false); edge(kit,C(17.4,-4.6),C(17.4,0),61,[62.9,62.9],detail,false); }}],
  // D. The corner to the south in decks, a strip of boards in the joint of the two blocks, then a white end wall with three small lights.
  [668806374,{floors:[],parts:true,rows:{...rows(BASE.d,F.w,{0:[french(12.7,.9,64.25,66.5,{colour:S,grid:[2,1]}),...light(YW,[[3,1.1],[7.6,1.1],[17.8,1.1],[22.4,1.1]]),...light(YW.slice(1),[[12.7,.7]])],1:[...glass(YW,[[10,1.3]],2),...light(YW,[[3.4,.9]])],2:d2,7:[]}),
      ...rows(BASE.d,F.e,{3:light(YE,[[1.3,.36]],1.4,2.55),4:glass(YE,[[3.3,1.7],[7.8,1.7],[12.2,1.6],[17.4,1.7],[21.4,1.7],[24.9,1.2]]),5:d5,6:light(YE.slice(1),[[3,.9],[8,.9]])})},look:look(W,W,.03,S),
    draw:({kit,side,detail})=>{ const w=side(1), j=side(2), s=side(3), f=side(4), e=side(5);
      boarded(kit,j,5.4,j.l,60,74.2,[61.25,...YW,73.05],d2,detail); boarded(kit,e,5,e.l+.05,57,71.2,[...YE,70.1],d5,detail);
      kit.material=W; s.block(2,s.l,58,71.2,0,.28); s.block(0,.55,58,71.2,0,.12);
      decks(kit,w,YW,73.05,8.75,w.l,2.9,detail); decks(kit,j,YW,73.05,-2.9,5.4,3.5,detail);
      decks(kit,f,YE,70.1,1.2,14.2,2.2,detail); decks(kit,f,YE,70.1,15.2,f.l+2.7,1.9,detail); decks(kit,e,YE,70.1,0,5,2.7,detail);
      // The door stands over the street: five steps and a landing.
      const g=side(0); kit.material='limeSmoke'; for(let i=0;i<7;i++) g.block(11.6,13.8,62,64.2-.19*i,0,1.1+.28*i);
      // Terraces under the decks, on walls of concrete that stand in the slope; the head of the first one falls towards the corner.
      deck(kit,[D(-3.8,8),D(0,8),D(0,11.5),D(-3.8,11.5)],47,60.1); deck(kit,[D(-3.8,11.5),D(12.8,11.5),D(12.8,16.3),D(-3.8,15.3)],47,60.1);
      deck(kit,[D(9.2,16.2),D(12.8,16.2),D(12.8,22),D(9.2,22)],46,58.25); deck(kit,[D(12.8,19.5),D(41.5,19.5),D(41.5,22),D(12.8,22)],46,58.25); deck(kit,[D(39.3,7.4),D(41.5,7.4),D(41.5,19.5),D(39.3,19.5)],47,58.25);
      const p:readonly (readonly [P,number])[]=[[D(-3.9,8),61.2],[D(-3.9,15.4),61.05],[D(9,16.3),60.1]], q:readonly (readonly [P,number])[]=[[D(9.1,16.3),59.1],[D(9.1,22.1),59],[D(41.6,22.1),58.8],[D(41.6,7.4),59]];
      for(const line of [p,q]) for(let i=0;i+1<line.length;i++) edge(kit,line[i][0],line[i+1][0],46,[line[i][1],line[i+1][1]],detail);
      // The yard between the lower block and the street.
      deck(kit,[D(25.5,.8),D(39.3,.8),D(39.3,7.4),D(25.5,7.4)],55,62.85); edge(kit,D(39.2,.8),D(39.2,7.4),55,[62.95,62.95],detail); edge(kit,D(25.6,.9),D(39.2,.9),60,[62.95,62.95],detail);
      // Collectors for the sun on the higher roof, turned to the south.
      if(detail<2) for(const [u,v] of [[3,8.6],[5.2,7.4],[7.4,6.2],[14,3.4],[16.4,2.6]] as const) { const a=D(u,v), b=D(u+1.9,v); kit.material='frameNavy'; kit.quad(at(D(u,v+.9),73.35),at(D(u+1.9,v+.9),73.35),at(b,73.95),at(a,73.95),new Vector3(.4,1,.5)); kit.material=S; bar(kit,a,b,[73.05,73.05],[73.9,73.9],.02); }
    }}],
]);
