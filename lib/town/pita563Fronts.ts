import type { P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { wallOf } from './castro479.ts';
import { boards, roll } from './flores483.ts';
import { drum, french, win, type Wall } from './azevedo601.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import { niche } from './junqueiroFronts533.ts';
import { around, plan } from './surveyKit.ts';
import type { Shown } from './conchada557Fronts.ts';
import { body755, court2683, head512, head557, lantern512, lantern557, south336, walls557 } from './pita563Rings.ts';
import { apron512, fenceLane, fenceYard } from './pita563Fences.ts';

// Fronts of ticket 563: openings by rays from the Street View of April 2014 (the blocks), January 2022 and June 2026 (the lane and the
// slopes under the blocks), every camera tied to the corners of the houses. Metres along a wall from its left end, seen from outside.
/** Openings dealt out to the storeys they start in. A wall left out keeps what the rules give it: nobody has seen it. */
export const rows=(base:number,floors:readonly number[],by:Record<number,Hole[]>):Record<number,Hole[][]>=>Object.fromEntries(Object.entries(by).map(([k,list])=>{
  const out:Hole[][]=floors.map(()=>[]); for(const o of list) { let i=0, y=base; while(i+1<floors.length && o.y0>=y+floors[i]-.01) y+=floors[i++]; out[i].push({...o,y0:o.y0-y,y1:o.y1-y}); }
  return [k,out.map(r=>r.sort((a,b)=>a.u-b.u))];
}));
const door=(u:number,half:number,y0:number,y1:number,colour:string,more:Partial<Hole>={}):Hole=>boards(u,half,y1,colour,{y0,...more});
export const look=(wall:string,band:string,wide:number,frame:string,more:Partial<Look>={}):Partial<Look>=>({wall,band,wide,frame,measuredStoreys:true,...more});
export const laid=(kit:MeshKit,f:Wall,u:number,half:number,y0:number,y1:number,frame:string,detail:number,n=2,d=0)=>{ kit.material='glass'; f.block(u-half,u+half,y0,y1,d,d+.03); if(detail>1) return; kit.material=frame;
  for(let i=0;i<=n;i++) { const c=u-half+2*half*i/n; f.block(Math.max(u-half,c-.03),Math.min(u+half,c+.03),y0,y1,d+.03,d+.06); } for(const y of [y0,y1-.06]) f.block(u-half,u+half,y,y+.06,d+.03,d+.06); };
const sills=(kit:MeshKit,f:Wall,mat:string,list:readonly (readonly [number,number,number])[],tall=.08,out=.08)=>{ kit.material=mat; for(const [u,half,y] of list) f.block(u-half-.06,u+half+.06,y-tall,y,0,out); };
const pipe=(kit:MeshKit,f:Wall,u:number,y0:number,y1:number,mat:string)=>{ kit.material=mat; f.block(u-.05,u+.05,y0,y1,0,.1); };

type Gap = readonly [u:number,half:number,y0:number,y1:number];
/** Another skin on a length of wall, floor by floor, open where the windows are. */
export const clad=(kit:MeshKit,f:Wall,a:number,b:number,y0:number,y1:number,cuts:readonly number[],gaps:readonly Gap[],mat:string,by=.05)=>{ kit.material=mat; const ys=[y0,...cuts.filter(y=>y>y0 && y<y1),y1];
  for(let i=0;i+1<ys.length;i++) around(f,a,b,ys[i],ys[i+1],by,gaps.filter(g=>g[2]>=ys[i]-.01 && g[2]<ys[i+1] && g[0]>a && g[0]<b).map(([u,h,c,d])=>[u,h,c,Math.min(d,ys[i+1]-.02)] as const)); };
export const gaps=(list:readonly Hole[]):Gap[]=>list.map(o=>[o.u,o.half+.02,o.y0-.02,o.y1+.02]).sort((a,b)=>(a[0] as number)-(b[0] as number)) as unknown as Gap[];
/** Panes between steel posts under a bar, along the edge of a floor and back to the wall. */
export const glazed=(kit:MeshKit,f:Wall,u0:number,u1:number,at:number,out:number,detail:number,ends=true,tall=1)=>{ kit.material='glassFrost'; f.slab(u0+.04,u1-.04,at+.1,at+tall-.08,out-.06,out-.045); if(ends) for(const u of [u0+.04,u1-.055]) f.slab(u,u+.015,at+.1,at+tall-.08,0,out-.06);
  kit.material='sheetGrey'; f.slab(u0,u1,at+tall-.05,at+tall,out-.08,out-.03); if(ends) for(const u of [u0,u1-.05]) f.slab(u,u+.05,at+tall-.05,at+tall,0,out-.08); if(detail>1) return;
  const n=Math.max(1,Math.round((u1-u0)/(detail ? 2.4 : 1.2))); for(let i=0;i<=n;i++) { const u=Math.min(u1-.04,u0+(u1-u0)*i/n); f.slab(u,u+.04,at,at+tall-.05,out-.085,out-.06); } };
export const balcony=(kit:MeshKit,f:Wall,u0:number,u1:number,at:number,out:number,detail:number,ends=true)=>{ kit.material='white'; f.block(u0,u1,at-.3,at,0,out); glazed(kit,f,u0+.04,u1-.04,at,out-.03,detail,ends); };
/** Bars that run along, between posts. */
export const bars=(kit:MeshKit,f:Wall,u0:number,u1:number,at:number,d:number,detail:number,tall=.9,n=4)=>{ kit.material='sheetGrey'; for(let i=0;i<n;i++) { if(detail && i%2) continue; const y=at+tall*(i+1)/n; f.slab(u0,u1,y-.03,y,d-.03,d); } if(detail<2) for(const u of [u0,(u0+u1)/2,u1-.04]) f.slab(u,u+.04,at,at+tall,d-.03,d); };
/** Tall boards of a slatted screen, every second one a little forward, a field with open joints now and then. */
const slats=(kit:MeshKit,f:Wall,u0:number,u1:number,y0:number,y1:number,detail:number)=>{ kit.material='latticeRust'; f.block(u0,u1,y0,y1,0,.04); if(detail>1) return; const n=Math.max(1,Math.round((u1-u0)/.95)), w=(u1-u0)/n;
  for(let i=0;i<n;i++) { const a=u0+i*w; kit.material=i%3===1 ? 'rust' : 'latticeRust'; f.block(a+.02,a+w-.02,y0+.04,y1-.04,.04,i%2 ? .07 : .1); if(detail) continue; kit.material='timberWorn'; for(let u=a+.12;u<a+w-.05;u+=.12) f.block(u,u+.02,y0+.08,y1-.08,i%2 ? .07 : .1,i%2 ? .075 : .105); } };
/** A lantern on a flat roof under a low lid of pale glass: posts, a ring, a flat cap in the middle. */
const lantern=(kit:MeshKit,c:P,r:number,y0:number,y1:number,detail:number)=>{ const n=detail ? 12 : 28; kit.material='glass'; drum(kit,c,r,r,y0,y1-.3,n); kit.material='graniteDark'; drum(kit,c,r+.06,r+.06,y0,y0+.25,n); kit.material='ironPale'; drum(kit,c,r+.25,r+.25,y1-.3,y1-.12,n); drum(kit,c,r*.45,r*.42,y1,y1+.2,n); kit.material='glassRoof'; drum(kit,c,r+.15,r*.4,y1-.12,y1+.15,n);
  if(!detail) for(let i=0;i<n;i+=2) { const a=i/n*2*Math.PI; drum(kit,[c[0]+(r+.02)*Math.cos(a),c[1]+(r+.02)*Math.sin(a)],.04,.04,y0,y1-.3,4,[false,false]); } };
/** A wall at an inner corner of the plot: a third point behind it says which side is the street. */
export const inner=(kit:MeshKit,a:P,b:P):Wall=>{ const l=Math.hypot(b[0]-a[0],b[1]-a[1]); return wallOf(kit,[a,b,[(a[0]+b[0])/2+(b[1]-a[1])/l*3,(a[1]+b[1])/2-(b[0]-a[0])/l*3]],0); };
/** The plot of the house out of its walls: the end that a wall shares with the one before it, as a wall at an inner corner runs the other way. */
export const plot=(side:(k:number)=>Wall,n:number):P[]=>Array.from({length:n},(_,k)=>{ const ends=(i:number)=>{ const w=side((i+n)%n); return [w.point(0),w.point(w.l)]; }, was=ends(k-1), far=(p:P)=>Math.min(...was.map(q=>Math.hypot(p[0]-q[0],p[1]-q[1]))); return ends(k).sort((a,b)=>far(a)-far(b))[0]; });

const W='white', B='panelBrown', DB='stoneSeFoot', S='limeSand';
export const F={s557:[2.71,3.13,3.14,3.13,3.2],s755:[4.87,3.05,3.1,3.3],s512:[1.05,3.2,3.23,3.24,3.2],s1197:[2.75,2.95,2.95,2.95,3.25],n336:[2,2.91,3.05,3.05,3.1],s336:[2,2.86,3,3.15],n2683:[4.23,3.25,3.35],s2683:[4.23,3.3],
  s3809:[2.7,3,3.3],s8287:[2.5],s5499:[2.76],s5204:[2.58],s6430:[3.18],s6194:[3.05],s5652:[2.1],s6641:[2.2],s7680:[1.7]} as const;
const Y557=[72.3,75.43,78.57,81.7], Y512=[70.23,73.46,76.7], Y1197=[67.9,70.85,73.8,76.75], N336=[67.9,70.95,74];
// Openings that a skin has to leave free.
const sw557=Y557.map(y=>win(3.1,1.5,y+1.02,y+2.27,{grid:[2,1]})), se557=Y557.flatMap(y=>[french(3.1,1.5,y+.05,y+2.3,{colour:'sheetGrey'}),win(8.6,1.2,y+1.02,y+2.27,{grid:[2,1]})]), e557=Y557.flatMap(y=>[french(8.5,1.5,y+.05,y+2.3,{colour:'sheetGrey'}),win(3.2,1.2,y+1.02,y+2.27,{grid:[2,1]})]);
const nw755=[74.3,77.35,80.4].map(y=>win(12,1.95,y,y+1.2,{grid:[2,1]})), sw755=[74.3,77.35,80.4].map(y=>win(3.5,.9,y,y+1.2,{grid:[2,1]}));
const e512=[french(15.6,1.42,67.1,69.85,{colour:'sheetGrey'}),...Y512.map(y=>french(15.6,1.42,y+.05,y+2.45,{colour:'sheetGrey'}))], w512=[french(7.6,1.7,67.1,69.5,{colour:'sheetGrey'}),...Y512.map(y=>french(7.6,1.7,y+.05,y+2.45,{colour:'sheetGrey'}))];
const sw512=Y512.map(y=>win(3.4,1,y+1,y+2.1,{grid:[2,1]})), n512=Y512.map(y=>french(3.2,1.45,y+.05,y+2.45,{colour:'sheetGrey'}));
const e1197=Y1197.map(y=>win(3.85,1.2,y+.98,y+2.08,{grid:[3,1]})), s1197=Y1197.slice(0,3).map(y=>win(8.2,.4,y+1.4,y+2.05));
const ne336=N336.map(y=>win(8.65,1.74,y+1.15,y+2.15,{grid:[3,1]})), se336=N336.map(y=>french(1.3,.75,y+.05,y+2.2,{colour:'sheetGrey'}));

export const fronts=new Map<number,Shown>([
  // 557. Four long lights to a floor in the white wall, its louvres at the left; brick from the porch to the corner and round it.
  [2117923302,{floors:[],parts:true,pick:(k,l)=>k===0 ? (l>12 ? 100 : l>5 ? 103 : l>3 ? 101 : 102) : undefined,rows:rows(69.59,F.s557,{100:Y557.map(y=>win(8.55,2.95,y+.95,y+2.27,{grid:[4,1]})),101:[],102:[french(.95,.7,72.35,74.45,{colour:'iron'})],103:sw557,1:se557,5:e557,
    2:[],3:Y557.map(y=>french(1.65,1.2,y+.05,y+2.3,{colour:'sheetGrey'})),4:[],7:Y557.map(y=>french(3.25,2,y+.05,y+2.3,{colour:'sheetGrey'})),6:Y557.flatMap(y=>[french(7.5,1.6,y+.05,y+2.3,{colour:'sheetGrey'}),french(16.5,2.4,y+.05,y+2.3,{colour:'sheetGrey'}),win(2.6,.9,y+1,y+2.27),win(11.2,.7,y+1,y+2.27)])}),look:look(W,W,.03,'sheetGrey'),
    draw:({kit,side,detail})=>{ const f=side(0), o=plot(side,8), cuts=Y557;
      clad(kit,f,15.2,f.l+.05,68,85.9,cuts,gaps(sw557.map(g=>({...g,u:g.u+15.2}))),B); clad(kit,side(1),-.05,side(1).l,67.4,85.9,cuts,gaps(se557),B); clad(kit,side(5),0,side(5).l,67.4,85.9,cuts,gaps(e557),B);
      // The low wall of the same brick under the white front, its coping; louvres beside the glass.
      kit.material=B; f.block(0,13.25,68,71.1,0,.4); kit.material='limeSmoke'; f.block(-.03,13.28,71.1,71.18,0,.45); kit.material='sheetGrey'; for(const y of Y557) { f.block(4.12,5.55,y+.95,y+2.27,0,.02); if(detail<2) for(let v=y+1.02;v<y+2.2;v+=detail ? .3 : .15) f.block(4.12,5.55,v,v+.05,.02,.05); }
      // The porch: a grey face with one light to a floor over it, white steps up to the glass.
      kit.material='limeDark'; f.block(13.3,15.2,74.62,85.85,0,.03); for(const y of Y557.slice(1)) laid(kit,f,14.32,.88,y+1,y+2.3,'sheetGrey',detail,2,.03); const n=detail ? 5 : 15; for(let i=0;i<n;i++) { kit.material='limeSmoke'; f.slab(13.3,15.2,68.6,69.7+2.6*(i+1)/n,-3.38,.25-2.75*i/n); } kit.material='limeAsh'; f.slab(13.3,15.2,74.55,74.6,-3.4,0);
      sills(kit,f,'limeSmoke',sw557.map(g=>[g.u+15.2,g.half,g.y0+0] as const).map(([u,h],i)=>[u,h,Y557[i]+1.02] as const)); sills(kit,f,'limeSmoke',Y557.map(y=>[7.83,3.7,y+.95] as const));
      for(const y of Y557) { balcony(kit,side(1),1.2,5,y,1.25,detail); balcony(kit,side(5),6.6,10.5,y,1.25,detail); balcony(kit,side(6),5.5,9.5,y,1.25,detail); balcony(kit,side(6),13.4,side(6).l,y,1.25,detail); balcony(kit,side(7),0,side(7).l,y,1.25,detail); }
      for(const k of [2,3,4]) { const g=side(k); kit.material=W; for(const y of Y557) g.block(0,g.l,y-.3,y,0,.5); if(k===3) for(const y of Y557) glazed(kit,g,0,g.l,y,.5,detail,false); }
      // The top floor: glass all round under a thin edge.
      for(let k=0;k<head557.length;k++) { const t=wallOf(kit,head557,k); if(t.l>3) laid(kit,t,t.l/2,t.l/2-.5,85.9,87,'sheetGrey',detail,Math.round(t.l/1.3)); kit.material='limeSmoke'; t.slab(-.1,t.l+.1,87.2,87.35,-.2,.12); }
      lantern(kit,lantern557,3.9,87.3,88.35,detail); if(detail<2) { const r=walls557(o), g=wallOf(kit,r,2); kit.material='limeAsh'; around(g,0,g.l,69,74.55,.02,[[g.l/2,.74,72.3,74.5]]); } }}],
  // 755. Long lights in the white corner, three two-leaved ones in the dark brick; open bays for cars; decks of glass and steel at the end and along the valley.
  [313217735,{floors:[],parts:true,pick:(k,l)=>k===3 ? (l<2 ? 101 : l<13 ? 100 : 103) : undefined,rows:rows(68.18,F.s755,{100:[niche(3.53,1.32,69.45,72.1,2.6),niche(8.42,1.18,69.7,72.1,2.6),win(8.85,1.68,74.05,75.1,{grid:[3,1]}),win(8.85,1.68,77.15,78.25,{grid:[3,1]}),roll(8.85,1.68,80.25,81.35,1.06)],101:[],103:nw755,4:sw755,5:[],
    2:[niche(4.85,1,69.3,72.1,2.6),win(2.75,2.05,74.1,75.15,{grid:[3,1]}),win(2.75,2.05,77.2,78.3,{grid:[3,1]}),roll(2.75,2.05,80.3,81.4,1.06)],0:[73.05,76.1].map(y=>french(3.1,2.3,y+.05,y+2.3,{colour:'sheetGrey',grid:[4,1]})),1:[73.05,76.1].map(y=>french(1.5,1.1,y+.05,y+2.3,{colour:'sheetGrey'})),
    7:[...[73.05,76.1].flatMap(y=>[2.8,7.9,13,18.1,23.2,28.4].map(u=>french(u,1.7,y+.05,y+2.3,{colour:'sheetGrey',grid:[3,1]}))),...[4,10.5,17,23.5].map(u=>win(u,1.1,70.6,71.9,{grid:[2,1]}))]}),look:look(W,W,.03,'sheetGrey'),
    draw:({kit,side,detail})=>{ const o=plot(side,8), {main,strip}=body755(o), f=side(3), e=side(2), g=wallOf(kit,main,4), back=wallOf(kit,main,5), valley=side(7), cuts=[73,76.1,79.2];
      clad(kit,g,0,g.l+.05,69,84.25,cuts,gaps(nw755),DB); clad(kit,inner(kit,main[3],main[4]),0,1,69,84.25,[],[],DB); clad(kit,back,-.05,back.l,69.5,84.25,cuts,gaps(sw755),DB);
      // Cars drive in from the paving, which the map draws up to a metre low: the sills of the bays go down to the drawn ground.
      for(const [w0,u,h,y] of [[f,3.53,1.3,69.45],[f,8.42,1.16,69.7],[e,4.85,.98,69.3]] as const) { bars(kit,w0,u-h,u+h,y,-.08,detail,.85); kit.material='limeFaint'; w0.slab(u-h,u+h,y,72.08,-2.58,-2.5); kit.material='limeDark'; for(const a of [u-h-.01,u+h-.03]) w0.slab(a,a+.04,y,72.08,-2.5,-.04); w0.slab(u-h,u+h,72.04,72.1,-2.5,-.04); w0.slab(u-h,u+h,y-.02,y+.02,-2.5,0); } for(const [w0,u,h] of [[f,8.85,1.68],[e,2.75,2.05]] as const) sills(kit,w0,'limeSmoke',[74.05,77.15,80.25].map(y=>[u,h,y] as const));
      kit.material='limeGrey'; f.block(0,11.6,83.2,83.28,0,.04); e.block(0,e.l,83.2,83.28,0,.04); if(detail<2) { kit.material='limeDark'; e.panel(.72,1.9,74.1,75.15,-.02); e.panel(.72,1.9,77.2,78.3,-.02); }
      // The white door of the cellars, in the corner under the decks.
      const n=side(1); kit.material='limeFaint'; n.block(.9,2.1,68.2,70.6,0,.05); kit.material='sheetGrey'; if(detail<2) for(let y=70;y<70.5;y+=.12) n.block(1,2,y,y+.05,.05,.065);
      for(const y of [73.05,76.1]) { balcony(kit,side(0),-.05,side(0).l+1.3,y,1.35,detail); balcony(kit,n,0,n.l,y,1.35,detail,false); balcony(kit,valley,0,valley.l+1.3,y,1.25,detail); }
      for(const [k,a,b] of [[2,0,31.4],[3,0,6.2],[4,0,3]] as const) { const t=wallOf(kit,strip,k); kit.material=W; t.block(0,Math.min(b,t.l),78.95,79.25,0,1.2); glazed(kit,t,a,Math.min(b,t.l),79.25,1.15,detail,k!==4,.9); }
      const deep=wallOf(kit,main,8), m=Math.round(deep.l/5); for(let i=0;i<m;i++) laid(kit,deep,deep.l*(i+.5)/m,1.7,79.3,81.6,'sheetGrey',detail,3); }}],
  // 512. White with bands of glass to the south-east, brick at both ends; decks in two columns.
  [2140512312,{floors:[],parts:true,rows:rows(65.98,F.s512,{2:[win(5.15,1.27,67.5,68.6,{grid:[2,1]}),win(5.1,1.27,71.25,72.35,{grid:[2,1]}),win(5.1,1.27,74.5,75.6,{grid:[2,1]}),win(5,2.2,77.75,78.85,{grid:[4,1]}),french(9.05,1.6,67.1,69.85,{colour:'sheetGrey'}),...Y512.map(y=>french(9.05,1.6,y+.05,y+2.45,{colour:'sheetGrey'})),...e512],
    1:[{...niche(3.1,1.6,67.06,69.8,2.2)},...Y512.map(y=>french(3.1,1.75,y+.05,y+2.3,{colour:'sheetGrey',grid:[3,1]}))],5:w512,3:n512,4:Y512.flatMap(y=>[win(2.2,.9,y+1,y+2.1),win(5.6,.9,y+1,y+2.1)]),0:[...sw512,...Y512.flatMap(y=>[8.2,12.4,16.6,20.8].map(u=>win(u,.45,y+.7,y+2.3))),...[9,14,19].map(u=>win(u,.8,67.9,68.9))]}),look:look(W,W,.03,'sheetGrey'),
    draw:({kit,side,detail})=>{ const o=plot(side,6), f=side(2), cuts=[67,...Y512];
      clad(kit,f,10.75,f.l+.05,63.5,80.8,cuts,gaps(e512),B); clad(kit,side(3),-.05,side(3).l,63.8,80.8,cuts,gaps(n512),B); clad(kit,side(5),0,side(5).l+.05,65.5,80.8,cuts,gaps(w512),B); clad(kit,side(0),-.05,5.5,65,80.8,cuts,gaps(sw512),B);
      for(const y of Y512) { balcony(kit,f,7.05,10.95,y,1.1,detail); balcony(kit,f,13.65,17.35,y,1.1,detail); balcony(kit,f,0,2.1,y,1.2,detail); balcony(kit,side(1),0,side(1).l+1.1,y,1.2,detail); balcony(kit,side(5),5.7,9.5,y,1.1,detail); balcony(kit,side(3),1.3,5.1,y,1.1,detail); }
      sills(kit,f,'limeSmoke',[[5.15,1.27,67.5],[5.1,1.27,71.25],[5.1,1.27,74.5],[5,2.2,77.75]]); kit.material='limeGrey'; f.block(0,10.7,80.75,80.83,0,.05); side(1).block(0,side(1).l,80.75,80.83,0,.05);
      const r=head512(o); for(let k=0;k<r.length;k++) { const t=wallOf(kit,r,k); if(t.l>4) laid(kit,t,t.l/2,t.l/2-.6,80.9,82.1,'sheetGrey',detail,Math.round(t.l/1.3)); }
      // The round court of the stairs: a ring of glass, the lantern in the middle of it.
      const n=detail ? 12 : 28, c=lantern512; kit.material='glassFrost'; for(const r of [5,4.1]) drum(kit,c,r,r,79.9,83.4,n,[false,false]); kit.material='ironPale'; for(let i=0;i<n;i++) { const at=(k:number,r:number):P=>[c[0]+r*Math.cos(k/n*2*Math.PI),c[1]+r*Math.sin(k/n*2*Math.PI)], t=wallOf(kit,[at(i,5.1),at(i+1,5.1),c],0); t.slab(-.02,t.l+.02,83.4,83.7,-1.15,0); if(!detail && i%2===0) t.slab(0,.05,79.9,83.4,-.15,-.05); } lantern(kit,c,2.5,79.9,84.75,detail);
      // The court between them lies under glass too: the laser goes through, the photograph from the air does not.
      kit.material='glassRoof'; for(let i=0;i<n;i++) { const a=i/n*2*Math.PI, b=(i+1)/n*2*Math.PI, p=(r:number,t:number,y:number)=>v3(c[0]+r*Math.cos(t),y,c[1]+r*Math.sin(t)); kit.quad(p(4.1,b,83.68),p(4.1,a,83.68),p(2.55,a,84.3),p(2.55,b,84.3),v3(0,1,0)); }
      apron512(kit,o,detail); }}],
  // 1197. Brick with long lights over the slope, a white strip of decks beside it, white terraces round the bow.
  [97398309,{floors:[],parts:true,rows:rows(65.15,F.s1197,{0:[...e1197,...Y1197.map(y=>win(6.95,.9,y+.9,y+2.3))],10:[...Y1197.slice(1).flatMap(y=>[french(4.95,.75,y+.05,y+2.3,{colour:'sheetGrey'}),win(2.5,.4,y+.3,y+2.3)]),...s1197],...Object.fromEntries([1,2,3,4].map(k=>[k,Y1197.map(y=>french(k<3 ? 3-.3*k : 2.3,1.5,y+.05,y+2.3,{colour:'sheetGrey',grid:[3,1]}))])),
    7:[],8:[],9:[],6:Y1197.slice(1).flatMap(y=>[win(3,.9,y+.95,y+2.1),win(8.6,.9,y+.95,y+2.1)]),5:Y1197.slice(1).flatMap(y=>[win(2.2,.9,y+.95,y+2.1),win(5.1,.9,y+.95,y+2.1)])}),look:look(W,W,.03,'sheetGrey'),
    draw:({kit,side,detail})=>{ const f=side(0), g=side(10), cuts=Y1197; clad(kit,f,-.05,5.2,64,81.15,cuts,gaps(e1197),B); clad(kit,g,6,g.l+.05,64,81.15,cuts,gaps(s1197),B); clad(kit,side(6),0,side(6).l,66.5,81.15,cuts,gaps(Y1197.slice(1).flatMap(y=>[win(3,.9,y+.95,y+2.1),win(8.6,.9,y+.95,y+2.1)])),B);
      for(const y of Y1197.slice(1)) balcony(kit,g,3.5,6,y,.9,detail); sills(kit,f,'limeSmoke',Y1197.map(y=>[3.85,1.2,y+.98] as const));
      // A hoop of steel over the end of the terraces.
      if(detail<2) { kit.material='sheetGrey'; const n=detail ? 5 : 12; for(let i=0;i<n;i++) { const a=i/n*Math.PI/2, b=(i+1)/n*Math.PI/2; f.slab(f.l-.15,f.l-.07,77.8+2.1*Math.cos(b),77.86+2.1*Math.cos(a),1.4*Math.sin(a),1.4*Math.sin(b)+.04); } } }}],
  // 336. White corners with decks round them, brick beside; the south block a floor lower.
  [282915630,{floors:[],parts:true,rows:{...rows(62.99,F.n336,{3:[...N336.map(y=>french(2.57,1.72,y+.05,y+2.25,{colour:'sheetGrey',grid:[3,1]})),...ne336],2:[...se336,...N336.flatMap(y=>[french(8.6,1.6,y+.05,y+2.25,{colour:'sheetGrey'}),win(4.6,.5,y+.05,y+2.25)])],
      4:N336.flatMap(y=>[french(6,1.3,y+.05,y+2.25,{colour:'sheetGrey'}),french(14.3,1.3,y+.05,y+2.25,{colour:'sheetGrey'}),win(10,.9,y+1.1,y+2.2),win(19,.9,y+1.1,y+2.2),win(23,.9,y+1.1,y+2.2)]),5:N336.map(y=>french(4,1.5,y+.05,y+2.25,{colour:'sheetGrey'}))}),
    ...rows(62.99,F.s336,{1:[67.85,70.85].flatMap(y=>[french(3.15,1.35,y+.08,y+2,{colour:'sheetGrey'}),win(6.5,.43,y+.05,y+2.05)]),0:[67.85,70.85].flatMap(y=>[5.8,12,17.3,26].map(u=>french(u,1.5,y+.05,y+2.2,{colour:'sheetGrey'}))),7:[67.85,70.85].flatMap(y=>[french(10.8,1.4,y+.05,y+2.2,{colour:'sheetGrey'}),win(3.5,.9,y+1.05,y+2.15),win(7,.9,y+1.05,y+2.15)]),6:[67.85,70.85].flatMap(y=>[french(3.5,1.4,y+.05,y+2.2,{colour:'sheetGrey'}),win(9,.9,y+1.05,y+2.15)])})},look:look(W,W,.03,'sheetGrey'),
    draw:({kit,side,detail})=>{ const f=side(3), g=side(2), o=plot(side,8), s=south336(o), cuts=N336; clad(kit,f,4.43,f.l+.05,62.5,78.05,cuts,gaps(ne336),B); clad(kit,g,0,2.65,62.5,78.05,cuts,gaps(se336),B); const a=side(0); clad(kit,a,-.05,3.6,62.5,74.95,[],[],B);
      kit.material='limeSmoke'; f.block(0,4.4,77.1,78.03,0,.04); g.block(2.7,g.l+.04,77.1,78.03,0,.04); kit.material=B; side(1).slab(0,side(1).l,74.9,75,-.22,.06);
      for(const y of N336) { balcony(kit,f,0,4.5,y,1.2,detail); balcony(kit,g,3.6,g.l+1.2,y,1.2,detail); balcony(kit,g,.1,2.5,y,.9,detail); balcony(kit,side(4),4.4,7.6,y,1.2,detail); balcony(kit,side(4),12.7,15.9,y,1.2,detail); balcony(kit,side(5),1.6,6.4,y,1.2,detail); }
      for(const y of [67.85,70.85]) { const b=wallOf(kit,s,1); balcony(kit,b,0,4.6,y,1.1,detail); for(const [u0,u1] of [[3.9,7.9],[10,14],[15.5,19.2],[23.9,29.6]]) balcony(kit,a,u0,u1,y,1.1,detail); balcony(kit,side(7),9,12.7,y,1.1,detail); balcony(kit,side(6),1.7,5.3,y,1.1,detail); }
      const t=wallOf(kit,s,2); bars(kit,t,7,12,75.1,0,detail,1,3); }}],
  // 2683. Screens of slats between white floors, a deep loggia to the valley behind panes.
  [692714295,{floors:[],parts:true,rows:{...rows(58.37,F.n2683,{2:[{...niche(3.8,3.45,62.68,65.3,1.6)},{...niche(3.8,3.45,65.95,68.6,1.6)}],1:[],3:[],4:[win(3.7,1.6,66.9,68.3,{grid:[3,1]})],5:[]}),...rows(58.37,F.s2683,{0:[{...niche(4,3.3,62.68,65.3,1.4)}],6:[],7:[door(3.7,.5,62.65,64.8,'sheetGrey')]})},look:look('latticeRust',W,.02,'sheetGrey'),
    draw:({kit,side,detail})=>{ const o=plot(side,8), {n}=court2683(o), e=side(2), on=(k:number)=>k===1 ? inner(kit,o[1],o[2]) : side(k);
      for(const [w0,lo,hi] of [[on(1),62.6,69.2],[side(3),62.6,69.2],[wallOf(kit,n,4),65.9,69.2],[side(7),65,65.9],[side(6),62.6,65.9]] as const) { for(const [a,b] of [[62.75,65.5],[65.95,68.95]]) if(b>lo && a<hi) slats(kit,w0,.06,w0.l-.06,Math.max(a,lo+.05),Math.min(b,hi-.1),detail); }
      kit.material=W; for(const k of [1,2,3,4,5]) { const w0=on(k); for(const [a,b] of [[62.3,62.68],[65.5,65.92],[68.95,69.35]]) w0.slab(-.1,w0.l+.1,a,b,-.02,.18); } wallOf(kit,n,4).slab(0,wallOf(kit,n,4).l,68.95,69.35,-.02,.18); for(const k of [0,6,7]) { const w0=side(k); for(const [a,b] of [[62.3,62.68],[65.55,66.02]]) w0.slab(-.1,w0.l+.1,a,b,-.02,.18); }
      const q=wallOf(kit,n,0); for(const v of [1.6,4.4,7.2,10]) { kit.material='frameNavy'; q.slab(.9,6.7,69.42,69.48,-v-.95,-v); kit.material='ironPale'; for(const a of [1.2,3.8,6.3]) q.slab(a,a+.06,69.2,69.42,-v-.8,-v-.1); }
      for(const y of [62.68,65.95]) { kit.material='glass'; e.panel(.5,7,y+.05,y+2.55,-1.55); glazed(kit,e,.38,7.22,y,.12,detail,false); if(detail<2) { kit.material='sheetGrey'; for(let u=.5;u<7.1;u+=1.3) e.slab(u,u+.05,y+.02,y+2.6,-1.52,-1.47); } } glazed(kit,side(0),.75,7.25,62.68,.12,detail,false);
      kit.material='limeAsh'; for(const k of [0,1,2,3,5,6,7]) { const w0=on(k); w0.block(0,w0.l,55.4,62.3,0,.05); } }}],
  // 3809. Two floors of loggias behind rails of brown boards, flat arches in a band of rough stone; the end wall is blank.
  [669979959,{floors:[],parts:true,rows:rows(42.9,F.s3809,{1:[...[2.4,5.5,8.25].flatMap((u,i)=>{ const h=i<2 ? 1.33 : .95; return [{...niche(u,h,45.65,47.6,1.7),rise:.28},{...niche(u,h,48.7,50.85,1.7)}]; }),win(3.6,.5,43.5,44.6,{grille:'bars'}),door(6,.45,43,45.1,'timberWorn')],0:[]}),look:look(W,W,.03,'timberWorn'),
    draw:({kit,side,detail})=>{ const f=side(1), R='rubbleWarm'; kit.material=R; around(f,0,f.l,40.8,45.25,.05,[[3.6,.55,43.45,44.65],[6,.5,43,45.15]]); f.block(.95,f.l,51.02,51.35,0,.05); f.block(.95,f.l,48,48.35,0,.05); for(const [a,b] of [[3.78,4.12],[6.88,7.25],[9.25,f.l-.05]]) for(const [c,d] of [[45.6,48],[48.65,51.02]]) f.block(a,b,c,d,0,.05);
      if(!detail) { kit.material='rubbleDark'; for(const y of [51.15,48.15]) for(let u=1.1;u<f.l-.2;u+=.42) f.block(u,u+.03,y-.12,y+.15,.05,.058); for(let y=41.6;y<45.1;y+=.38) for(const [a,b] of [[0,3],[4.2,5.4],[6.6,f.l]]) f.block(a,b,y,y+.03,.05,.058); }
      kit.material='timberWorn'; for(const [u,h] of [[2.4,1.33],[5.5,1.33],[8.25,.95]]) for(const y of [45.65,48.7]) { for(const v of [.1,.72]) f.slab(u-h,u+h,y+v,y+v+.07,-.14,-.08); if(detail<2) for(let x=u-h+.05;x<u+h-.08;x+=detail ? .5 : .17) f.slab(x,x+.09,y+.03,y+.85,-.08,-.05); }
      kit.material='limeHoney'; f.slab(-.1,f.l+.1,51.62,51.86,-.05,.5); side(3).slab(-.1,side(3).l+.1,51.7,51.92,-.05,.4); }}],
  [2013858519,{floors:[],parts:true,rows:rows(41.4,F.s8287,{1:[door(4,.45,41.5,43.3,'timberWorn')]}),look:look('limeAsh','limeGrey',.06,'timberWorn')}],
  // 5499. Green plaster over a brown foot to the street, a blank gable of pale plaster on the lane.
  [1347782187,{floors:[],parts:true,rows:rows(35.94,F.s5499,{1:[door(1.67,.46,36.05,38.25,'timberDark',{leaves:2}),roll(4.43,.44,36.95,38.25,.95)],0:[]}),look:look(S,'limeCream',.15,W),
    draw:({kit,side,detail})=>{ const f=side(1); clad(kit,f,.02,f.l,36.1,38.55,[],[[1.67,.62,36.1,38.42],[4.43,.6,36.78,38.42]],'limeOlive',.02); clad(kit,f,-.03,f.l,34.8,36.7,[],[[1.67,.62,34.8,36.7]],B,.035); kit.material='limeGrey'; f.block(1.1,2.3,35.3,35.98,0,.38); kit.material='limeCream'; f.block(3.8,5.06,36.72,36.84,0,.08); f.block(0,f.l,38.52,38.68,0,.07);
      const g=side(0); kit.material=B; g.block(g.l-.45,g.l+.03,34.9,36.75,0,.035); kit.material='limeGrey'; g.block(0,g.l-.45,35.2,36.3,0,.02); fenceYard(kit,detail); }}],
  // 5204, 6430, 6194, 5652. One floor each, climbing the lane: a frame of pale stone to every opening.
  [48214968,{floors:[],parts:true,rows:rows(35.72,F.s5204,{4:[roll(1.17,.45,36.78,37.88,1.02)],0:[door(1.05,.38,36.2,38.1,'doorMaroon',{fanlight:true,entryLeaf:'lowFanlight',leaves:1.15}),roll(4.75,.3,37.18,37.97,.72)]}),look:look('slabHoney','limeFaint',.14,'timberWorn'),
    draw:({kit,side,detail})=>{ const e=side(4), f=side(0); kit.material='limeGrey'; f.block(.55,1.6,35.6,36.15,0,.4); kit.material='ironPale'; for(const g of [e,f]) { g.slab(-.05,g.l+.05,38.52,38.64,.22,.36); } pipe(kit,e,3.22,35.4,38.5,'ironPale'); sills(kit,e,'limeWarm',[[1.17,.55,36.76]]); if(!detail) { kit.material='dark'; e.block(1.5,1.7,35.95,36.15,0,.01); } }}],
  [950889300,{floors:[],parts:true,rows:rows(36.42,F.s6430,{0:[roll(.9,.45,37.72,39.05,.98),door(3,.45,36.65,39.05,'timberWorn',{fanlight:true,entryLeaf:'lowFanlight',leaves:1.9}),roll(5.55,.46,37.72,39.1,.98)]}),look:look('slabHoney','limeFaint',.14,W),
    draw:({kit,side})=>{ const f=side(0); sills(kit,f,'limeFaint',[[.9,.5,37.7],[5.55,.5,37.7]]); kit.material='limeGrey'; f.block(2.5,3.5,35.9,36.6,0,.3); f.slab(0,f.l,39.42,39.55,-.05,.2); }}],
  [1778461673,{floors:[],parts:true,rows:rows(37.35,F.s6194,{0:[win(1.53,.42,38,39.55,{frame:'timberWorn'}),door(3.68,.47,37.55,39.58,'doorMaroon',{leaves:2}),win(5.66,.42,37.95,39.58,{frame:'timberWorn'})]}),look:look('limeFaded','limeCream',.2,'timberWorn'),
    draw:({kit,side,detail})=>{ const f=side(0); kit.material='limeCream'; f.block(0,f.l,40.2,40.36,0,.1); kit.material='limeGrey'; f.block(3.1,4.25,36.6,37.5,0,.25); if(detail<2) { kit.material='glassFrost'; for(const u of [3.42,3.68,3.94]) f.block(u-.07,u+.07,38.5,39.4,-.1,-.085); } }}],
  [1253936900,{floors:[],parts:true,rows:rows(39.2,F.s5652,{0:[],6:[win(2.1,.4,40,41.12,{frame:'timberWorn'}),door(5.05,.36,39.3,41.07,'timberDark',{fanlight:true,entryLeaf:'lowFanlight',leaves:1}),win(7.1,.17,40.25,41.1,{frame:'timberWorn'})]}),look:look('limeFaded','limeCream',.13,'timberWorn'),
    draw:({kit,side,detail})=>{ const f=side(6); kit.material='limeGrey'; f.block(4.6,5.5,38,39.25,0,.35); kit.material='sheetGrey'; f.slab(4.5,5.65,41.14,41.19,0,.6); if(!detail) for(let u=4.55;u<5.6;u+=.12) f.slab(u,u+.05,41.19,41.215,0,.6);
      // The chimney: a rendered shaft, four little posts of brick, a lid.
      kit.material='terracotta'; f.slab(.4,1.1,43.35,43.43,-1.85,-1.15); for(const a of [.45,.91]) for(const d of [-1.8,-1.34]) f.slab(a,a+.14,43.43,43.78,d,d+.14); kit.material='brickOrange'; f.slab(.38,1.12,43.78,43.9,-1.87,-1.13); fenceLane(kit,detail); }}],
  // 6641. The garage: double doors of pink sheet in a rough wall.
  [963228370,{floors:[],parts:true,rows:rows(37,F.s6641,{0:[],1:[],2:[],3:[],4:[],5:[]}),look:look('limeOld','limeOld',.05,'limeApricot'),
    draw:({kit,side,detail})=>{ const f=side(0); kit.material='rubbleGrey'; f.block(-.05,.5,36.4,39.25,0,.16); kit.material='limeOld'; around(f,.5,f.l,36.4,39.15,.1,[[1.75,.95,37.1,39.03]]); kit.material='limeApricot'; f.block(.8,2.7,36.9,39.03,0,.03); kit.material='limeOld'; f.slab(-.05,f.l+.05,39.15,39.62,-.25,.05); if(detail<2) { kit.material='limePeach'; for(const y of [38.2,38.75]) f.block(.8,2.7,y,y+.02,.03,.045); kit.material='rust'; f.block(1.74,1.76,37,39.03,.03,.04); } }}],
  [1763786223,{floors:[],parts:true,rows:rows(38.2,F.s7680,{0:[],1:[],3:[],2:[door(1.2,.4,38.25,39.8,'timberWorn')]}),look:look('brickOrange','limeGrey',.05,'timberWorn'),
    draw:({kit,side,detail})=>{ const f=side(1); if(detail<2) { kit.material='sheetGrey'; f.slab(2.5,2.7,40,42,-.5,-.3); f.slab(2.42,2.78,42.05,42.12,-.58,-.22); } }}],
]);
