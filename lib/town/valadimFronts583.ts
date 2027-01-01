import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress } from './castro479.ts';
import { boards, d, roll, w } from './flores483.ts';
import { sheet, type Sheet, type Wall } from './carmo505.ts';
import { balcony, border, box, free, garage, light, lip, niche, raked, ribs } from './junqueiroFronts533.ts';

// The fronts of Rua Tenente Valadim, 2026: Street View of December 2021, the last one there is.
// Openings measured on the pictures, metres along the wall from its left end and over the floor of the house. Advertising and names are left out.
// See dossiers/today/rua-tenente-valadim/valadim-583.md. Roofs and yards: valadim583.ts.

/** Uprights between two rails, in an opening or free. */
const rail=(f:Wall,a:number,b:number,y0:number,y1:number,at:number,detail:number,iron='iron',step=.12)=>{
  f.kit.material=iron;f.block(a,b,y1-.035,y1,at-.02,at+.02);if(detail>1) return;f.block(a,b,y0,y0+.03,at-.02,at+.02);
  const n=Math.max(1,Math.round((b-a)/(detail ? step*2.5 : step)));for(let i=0;i<=n;i++) { const u=a+(b-a)*i/n;f.block(u-.009,u+.009,y0,y1,at-.009,at+.009); }
};
/** A barred light at the foot of a wall in a flat frame of stone. */
const cellar=(f:Wall,u:number,half:number,y0:number,y1:number,detail:number,{stone='white',wide=.16,bars='iron'}:{ stone?:string; wide?:number; bars?:string }={})=>{
  box(f,stone,[u-half-wide,u+half+wide,y1,y1+wide,0,.055],[u-half-wide,u+half+wide,y0-wide,y0,0,.055],[u-half-wide,u-half,y0,y1,0,.055],[u+half,u+half+wide,y0,y1,0,.055]);
  f.kit.material='dark';f.panel(u-half,u+half,y0,y1,.04);if(detail<2) rail(f,u-half+.04,u+half-.04,y0+.04,y1-.04,.05,detail,bars,.11);
};
/** Casements at the foot of a wall, a green frame round white leaves. */
const casement=(f:Wall,u:number,half:number,y0:number,y1:number,detail:number)=>{
  box(f,'doorGreen',[u-half-.07,u+half+.07,y0-.07,y1+.07,.05,.075]);f.kit.material='glass';f.panel(u-half,u+half,y0,y1,.08);
  if(detail<2) box(f,'white',[u-half,u+half,y0,y0+.05,.08,.1],[u-half,u+half,y1-.05,y1,.08,.1],...[u-half+.03,u-.035,u+.035,u+half-.03].map(v=>[v-.03,v+.03,y0,y1,.08,.1] as const));
};
/** What stands over the leaves of a tall door: a strip of cast iron and a light of two panes. */
const overdoor=(f:Wall,u:number,half:number,y0:number,mid:number,y1:number,wood:string,detail:number)=>{
  box(f,wood,[u-half,u+half,y0-.06,y0+.05,-.12,-.03],[u-half,u+half,mid-.05,mid+.05,-.12,-.04]);f.kit.material='dark';f.panel(u-half,u+half,y0+.05,mid-.05,-.08);
  if(detail<2) { rail(f,u-half+.03,u+half-.03,y0+.07,mid-.07,-.06,detail,'iron',.09);if(!detail) ribs(f,'iron',u-half+.03,u+half-.03,y0+.07,mid-.07,.11,-.06); }
  f.kit.material='glass';f.panel(u-half+.06,u+half-.06,mid+.05,y1-.05,-.075);if(detail<2) box(f,wood,[u-.04,u+.04,mid+.05,y1,-.08,-.05],[u-half,u-half+.06,mid+.05,y1,-.08,-.05],[u+half-.06,u+half,mid+.05,y1,-.08,-.05],[u-half,u+half,y1-.05,y1,-.08,-.05]);
};
/** The paint of the wall drawn over the outer corners of a frame rounds its shoulders. */
const shoulders=(f:Wall,u:number,half:number,top:number,paint:string,r=.2)=>{
  f.kit.material=paint;for(const s of [-1,1]) for(const [a,b] of [[0,.55],[.55,1]] as const) { const q=(t:number)=>f.at(u+s*(half-r+r*Math.sin(t*Math.PI/2)),top-r+r*Math.cos(t*Math.PI/2),.062);f.kit.tri(f.at(u+s*half,top,.062),q(a),q(b),f.out); }
};
/** White frames with rounded shoulders and a keystone, a sill on two shells, a low guard of cast iron. */
const framed=(f:Wall,us:readonly number[],half:number,y0:number,y1:number,detail:number)=>{
  for(const u of us) {
    if(!detail) shoulders(f,u,half+.24,y1+.24,'limeCoral');
    box(f,'white',[u-.09,u+.09,y1+.02,y1+.3,0,.11],[u-half-.34,u+half+.34,y0-.2,y0-.06,0,.2]);
    if(detail<2) { for(const s of [-1,1]) f.block(u+s*(half+.14)-.1,u+s*(half+.14)+.1,y0-.36,y0-.2,0,.12);rail(f,u-half+.03,u+half-.03,y0+.03,y0+.36,.03,detail,'iron',.08); }
  }
};
/** The front of a dormer over the eave: an arched light in a white frame under a gable edged with a cut board. */
const gabled=(f:Wall,u:number,y0:number,lipY:number,peak:number,half:number,glass:readonly [number,number,number],{board='limeCoral',frame='white',stone='white',pane='glass',arch=true}:{ board?:string; frame?:string; stone?:string; pane?:string; arch?:boolean },detail:number)=>{
  const {kit}=f,[g,a,b]=glass,top=arch ? b-g*.55 : b;
  box(f,stone,[u-g-.13,u+g+.13,Math.max(y0,a-.1),b+.13,0,.05]);kit.material=pane;f.panel(u-g,u+g,a,top,.056);
  if(arch) { const n=detail ? 4 : 8,p=(i:number)=>{ const t=Math.PI*i/n;return f.at(u+Math.cos(t)*g,top+Math.sin(t)*g*.55,.056); };for(let i=0;i<n;i++) kit.tri(f.at(u,top,.056),p(i),p(i+1),f.out); }
  if(detail<2 && pane==='glass') box(f,frame,[u-.03,u+.03,a,b-.02,.056,.08],[u-g,u+g,top-.03,top+.03,.056,.08],[u-g,u+g,(a+top)/2-.015,(a+top)/2+.015,.056,.07]);
  const rise=peak-lipY,slope=rise/half,e=.16;
  for(const s of [-1,1]) {
    const foot:[number,number]=[u+s*(half+e),lipY-e*slope],head:[number,number]=[u,peak];const [p,q]=s<0 ? [foot,head] : [head,foot];
    raked(f,'tile',p,q,.07,-.1,.3);raked(f,board,[p[0],p[1]-.1],[q[0],q[1]-.1],.1,.22,.28);
    // The scallops of the board, hanging from it.
    if(!detail && board!=='white') for(let i=0;i<7;i++) { const t=(i+.5)/7,x=p[0]+(q[0]-p[0])*t,h=p[1]+(q[1]-p[1])*t-.1,r=(half+e)/15;kit.material=board;kit.tri(f.at(x-r,h-s*r*slope,.27),f.at(x+r,h+s*r*slope,.27),f.at(x,h-.08,.27),f.out); }
  }
};
/** Long leaves along an edge, in a strip half a metre deep. */
const blades=(f:Wall,a:number,b:number,y:number,high:number,detail:number)=>{
  const {kit}=f,n=Math.round((b-a)*(detail>1 ? 3 : detail ? 7 : 20));kit.material='hedge';f.block(a,b,y,y+high*.28,-.7,-.16);
  for(let i=0;i<n;i++) { const r=((i*37)%17)/16,q=((i*23)%13)/12,u=a+.05+(b-a-.1)*(i+.5)/n,h=high*(.55+.45*r),v=-.2-.4*q,lean=(q-.5)*.3,k=detail ? .09 : .035;
    for(const no of [f.out,f.out.clone().negate()]) kit.tri(f.at(u-k,y+high*.2,v),f.at(u+k,y+high*.2,v),f.at(u+lean,y+h,v+.12),no); }
};
/** A flat deck over what is drawn between two houses. */
const deck=(f:Wall,material:string,a:number,b:number,y:number,d0:number,d1:number)=>{ f.kit.material=material;f.kit.quad(f.at(a,y,d1),f.at(b,y,d1),f.at(b,y,d0),f.at(a,y,d0),f.at(0,1,0).sub(f.at(0,0,0))); };
/** Two leaves of a white door with lozenge glass in the upper half. */
const lozenges=(f:Wall,a:number,b:number,y0:number,y1:number,by:number,iron:string)=>{
  const n=3,m=Math.round((y1-y0)/(b-a)*n),s=(b-a)/n,t=(y1-y0)/m;f.kit.material=iron;
  for(let i=0;i<n;i++) for(let j=0;j<m;j++) for(const k of [0,1]) { const p=a+(i+k)*s,q=a+(i+1-k)*s;f.kit.quad(f.at(p-.007,y0+j*t,by),f.at(p+.007,y0+j*t,by),f.at(q+.007,y0+(j+1)*t,by),f.at(q-.007,y0+(j+1)*t,by),f.out); }
};
const pipe=(f:Wall,material:string,u:number,y0:number,y1:number)=>box(f,material,[u-.05,u+.05,y0,y1,.02,.12]);

const sheets:Record<number,(h:House)=>Sheet>={
  // ---- east side, from the top
  // 7796. A garage in a white frame, a terrace with curled iron over it.
  1317455846:()=>({floors:[2.8],rows:{0:[[d(1.4,1.02,2.33,{colour:'timberHoney',blind:true,own:true})]]},look:{wall:'white',band:'white',wide:0},
    draw:({wall,y,detail})=>{ const f=wall(0),g=wall(1);
      box(f,'white',[.2,.38,y-.5,y+2.7,0,.06],[2.42,2.62,y-.5,y+2.7,0,.06],[.2,2.62,y+2.33,y+2.7,0,.06]);box(f,'limeAsh',[-.05,f.l,y+2.72,y+2.84,0,.1]);
      if(detail<2) ribs(f,'timberWorn',.38,2.42,y-.3,y+2.33,.16,-.08,false);
      for(const [q,a,b] of [[f,.03,f.l-.03],[g,.03,3.9]] as const) { rail(q,a,b,y+2.9,y+3.85,-.06,detail,'iron',.16);if(!detail) for(let u=a+.24;u<b-.1;u+=.48) for(const h of [3.12,3.42]) border(q,u,.13,y+h-.1,y+h+.13,'iron',.02,-.07); }
      pipe(f,'limeGrey',f.l-.2,y-.5,y+2.75); }}),
  // 5317, nº 35. Salmon, low at both ends, a second storey with one balcony over the middle; beside it the gate to the yard in a wall of the same paint.
  1521644287:()=>({floors:[3.75,1.6],rows:{0:[[...[1.16,2.79].map(u=>w(u,.5,1.41,3.27)),d(4.51,.5,3.26,{colour:'slateDark',blind:true}),...[6.17,7.74].map(u=>w(u,.5,1.41,3.27))],[]]},
    look:{wall:'limeSalmon',band:'limeSand',wide:.19},
    draw:({wall,y,detail})=>{ const f=wall(0),{kit}=f,l=f.l;
      box(f,'limeOld',[.4,3.8,y-1.2,y+.63,0,.05],[5.22,8.42,y-1.2,y+.63,0,.05],[0,.4,y-1.2,y+5.05,0,.07],[8.42,l,y-1.2,y+5.05,0,.07]);
      box(f,'limeSand',...[1.16,2.79,6.17,7.74].map(u=>[u-.74,u+.74,y+3.46,y+3.53,0,.1] as const),[3.75,5.27,y+3.44,y+3.52,0,.12]);
      for(const [a,b] of [[0,1.98],[7.17,l]] as const) { box(f,'limeOld',[a,b,y+4.5,y+4.56,0,.05],[a,b,y+4.98,y+5.14,0,.18],[a,b,y+5.14,y+5.3,0,.32]);lip(f,y+5.36,{a:a-(a ? .02 : 0),b,out:.46}); }
      // The raised middle.
      const g=wall(0,-.02),[a,b]=[2.05,7.1];
      box(g,'limeOld',[a,b,y+6.05,y+6.2,0,.05],[a,b,y+6.72,y+6.78,0,.1],[a-.12,b+.12,y+6.85,y+7.05,0,.2],[a-.25,b+.25,y+7.05,y+7.26,0,.38]);lip(g,y+7.32,{a:a-.4,b:b+.4,out:.55});
      for(const u of [3.03,6.12]) { box(g,'limeOld',[u-.13,u+.13,y+6,y+6.85,0,.1]);if(detail<2) { kit.material='limeOld';const n=detail ? 6 : 12,p=(i:number,by:number)=>{ const t=2*Math.PI*i/n;return g.at(u+Math.cos(t)*.17,y+5.93+Math.sin(t)*.14,by); };for(let i=0;i<n;i++) { kit.tri(g.at(u,y+5.93,.15),p(i,.1),p(i+1,.1),g.out);kit.quad(p(i,0),p(i+1,0),p(i+1,.1),p(i,.1),g.at(Math.cos((i+.5)*2*Math.PI/n),Math.sin((i+.5)*2*Math.PI/n),0).sub(g.at(0,0,0))); } } }
      box(f,'white',[4.01,5.01,y+5.84,y+5.92,.012,.04]);light(f,4.51,.5,y+3.98,y+6.6,.0,detail,{stone:'limeSand',wide:.19,cross:1});
      balcony(f,3.7,5.32,y+3.95,detail,{out:.42,slab:.24,stone:'limeSand',iron:'ironWhite',high:.92});
      // The attic is white to the street, before it a light in a white frame; a window in the wall over the terrace of the garage.
      const m0=wall(0,-2.24),m1=wall(0,-.89),n=wall(3);box(m0,'white',[1.75,5.9,y+8.3,y+8.94,0,.012]);box(m1,'white',[4.15,5.05,y+7.9,y+9.05,0,.03]);kit.material='glass';m1.panel(4.28,4.92,y+8.08,y+8.92,.035);
      light(n,3.57,.5,y+4.95,y+6.5,0,detail,{stone:'limeSand',wide:.17,cross:1});
      // The wall with the gate fills what the map leaves open up to the garage.
      const [p,q,m,t]=[-3.04,0,-1.5,-.02];
      free(f,'limeSalmon',[p,m-.62,y+.8,y+3.3,-.3,t],[m+.62,q,y+.8,y+3.3,-.3,t],[m-.62,m+.62,y+2.72,y+3.3,-.3,t]);free(f,'limeOld',[p,m-.62,y-.9,y+.8,-.3,t+.02],[m+.62,q,y-.9,y+.8,-.3,t+.02],[p,q,y+3.3,y+3.4,-.34,t+.05]);
      box(f,'limeSand',[m-.62,m-.42,y-.9,y+2.55,-.3,t+.05],[m+.42,m+.62,y-.9,y+2.55,-.3,t+.05],[m-.62,m+.62,y+2.55,y+2.74,-.3,t+.05]);
      box(f,'iron',[m-.42,m+.42,y-.5,y+.95,-.2,-.16]);rail(f,m-.42,m+.42,y+.95,y+2.5,-.18,detail,'iron',.12);if(!detail) for(const h of [1.35,1.85,2.25]) for(const s of [-1,1]) border(f,m+s*.2,.15,y+h-.17,y+h+.17,'iron',.022,-.19); }}),
  // 4467, nº 29–33. Ultramarine, one high storey over barred lights, white frames with a waved crest. The narrow house with the gate stands in the gap the map leaves before nº 27.
  1626655463:()=>({floors:[5.85],rows:{0:[[...[1.35,3.385].map(u=>w(u,.44,2.31,3.98)),d(5.42,.45,2.26,{colour:'slateDark'}),...[7.36,9.28].map(u=>w(u,.44,2.31,3.98))]]},
    look:{wall:'limeUltra',band:'white',wide:.21},
    draw:({wall,y,detail})=>{ const f=wall(0),l=f.l,us=[1.35,3.385,7.36,9.28];
      box(f,'limeOld',[0,4.76,y-1.6,y-.3,0,.05],[6.08,l,y-1.6,y-.22,0,.05]);
      for(const u of us) { cellar(f,u,.48,y+.15,y+.51,detail,{stone:'limeOld',bars:'white'});box(f,'white',[u-.68,u+.68,y+4.19,y+4.4,0,.05]);
        if(!detail) for(const s of [-1,1]) { raked(f,'limeGrey',[u+Math.min(0,s*.4),y+(s<0 ? 4.27 : 4.22)],[u+Math.max(0,s*.4),y+(s<0 ? 4.22 : 4.27)],.03,.05,.07); } }
      // Over the door a ledge, and over that a light of its own in the same frame.
      box(f,'white',[4.72,6.12,y+2.36,y+2.52,0,.1],[4.66,6.18,y+2.72,y+2.82,0,.16],[4.58,6.26,y+2.82,y+2.95,0,.24],[4.76,6.08,y+2.95,y+3.2,0,.05],[4.76,4.97,y+3.2,y+4.4,0,.05],[5.87,6.08,y+3.2,y+4.4,0,.05],[4.97,5.87,y+3.98,y+4.4,0,.05]);
      f.kit.material='glass';f.panel(4.97,5.87,y+3.2,y+3.98,.012);
      box(f,'limeOld',[0,l-.55,y+4.98,y+5.04,0,.05],[0,l-.55,y+5.24,y+5.42,0,.18],[0,l-.55,y+5.42,y+5.62,0,.34]);lip(f,y+5.7,{b:l-.5,out:.48});
      // The narrow house: a wide window in a white surround, an iron gate, a deck behind boards.
      const [a,b]=[l,l+3.49],m=a+1.66,t=-.03;
      free(f,'limeUltra',[a,b,y-1.9,y+4.46,-9,t]);deck(f,'gravel',a,b,y+4.47,-9,t);
      box(f,'white',[m-1.22,m+1.22,y+1.69,y+2.05,t,t+.05],[m-1.22,m+1.22,y+3.48,y+4.22,t,t+.05],[m-1.22,m-1.14,y+2.05,y+3.48,t,t+.05],[m+1.14,m+1.22,y+2.05,y+3.48,t,t+.05],[m-1.3,m+1.3,y+1.57,y+1.69,t,t+.16],[m-1.25,m+1.25,y+1.3,y+1.39,t,t+.12]);
      f.kit.material='glass';f.panel(m-1.14,m+1.14,y+2.05,y+3.48,t+.012);
      if(detail<2) box(f,'white',...[-1.11,-.38,.38,1.11].map(u=>[m+u-.035,m+u+.035,y+2.05,y+3.48,t+.012,t+.04] as const),[m-1.14,m+1.14,y+3.02,y+3.1,t+.012,t+.04],[m-1.14,m+1.14,y+2.05,y+2.12,t+.012,t+.04]);
      const g=m-.17;box(f,'limeSand',[g-.55,g-.37,y-1.9,y+1.02,t,t+.06],[g+.37,g+.55,y-1.9,y+1.02,t,t+.06],[g-.55,g+.55,y+1.02,y+1.2,t,t+.06]);
      f.kit.material='dark';f.panel(g-.37,g+.37,y-1.9,y+1.02,t+.006);box(f,'slateDark',[g-.35,g+.35,y-1.5,y-.55,t+.01,t+.035]);rail(f,g-.35,g+.35,y-.55,y+1,t+.03,detail,'lead',.11);
      box(f,'limeOld',[g+.55,b,y-1.9,y-.1,t,t+.03]);
      free(f,'timberWorn',[m-1.25,m+1.3,y+4.5,y+5.3,t-.06,t-.02]);if(detail<2) ribs(f,'timberDark',m-1.25,m+1.3,y+4.5,y+5.3,.16,t-.02,false); }}),
  // 2381, nº 25–27. A tower of balconies over two carved doors, three axes beside it; yellow fields between white piers, crimson frames.
  470756844:()=>({floors:[4.15,3.85,4.8],
    rows:{0:[[d(1.75,.44,3.42,{colour:'timberDark',blind:true,y0:.4,raisedEntry:true,own:true}),d(3.35,.44,3.42,{colour:'timberDark',blind:true,y0:.25,raisedEntry:true,own:true}),...[6.79,9.75,12.72].map(u=>w(u,.57,1.8,3.68))],
      [...[1.7,3.3].map(u=>w(u,.47,4.45,6.95)),w(6.79,.54,5.6,7.36),w(9.75,.54,4.95,7.4),w(12.72,.54,5.6,7.38)],
      [...[1.7,3.3].map(u=>w(u,.47,8.15,10.37)),w(6.79,.54,9.3,11.03),w(9.75,.54,8.8,11.06),w(12.72,.54,9.33,11.1)]]},
    look:{wall:'limePrimrose',band:'doorCrimson',wide:.07,frame:'doorCrimson',leafFinish:'white'},
    draw:({wall,y,detail})=>{ const f=wall(0),l=f.l,white='limeOld';
      // Piers, frieze and cornice.
      box(f,white,...[[0,.62],[4.35,4.62],[5.02,5.95],[7.78,8.72],[10.72,11.68],[13.62,l]].map(([a,b])=>[a,b,y+.5,y+11.6,0,.07] as const),[2.3,2.8,y+.5,y+4,0,.07],[4,4.35,y+.5,y+4,0,.07]);
      box(f,white,[5.3,l,y+11.6,y+12.45,0,.07],[5.3,l,y+11.62,y+11.74,0,.14],[5.3,l,y+12.45,y+12.66,0,.26],[5.3,l+.1,y+12.66,y+12.92,0,.42]);
      box(f,'limeSand',[5.3,l,y-1.6,y+.56,0,.1],[0,1.2,y-1.2,y+.5,0,.1],[2.3,2.8,y-1.2,y+.5,0,.1],[3.9,5.3,y-1.2,y+.5,0,.1]);
      // The tower: two balconies with cut corners, a fluted crown like a third.
      const bay=(a:number,b:number,h:number,high:number,out:number,lights:readonly number[])=>{
        const {kit}=f,c=.4,up=f.at(0,1,0).sub(f.at(0,0,0)),rim=(k:number,t:number)=>[[a-k,0],[a-k,out-c+k*.4],[a+c-k*.6,out+k],[b-c+k*.6,out+k],[b+k,out-c+k*.4],[b+k,0]].map(([u,v])=>(z:number)=>f.at(u,z+t,v));
        const ring=(k:number,z0:number,z1:number,m:string)=>{ const r=rim(k,0);kit.material=m;for(let i=0;i+1<r.length;i++) { const p=r[i](z0),q=r[i+1](z0),n=q.clone().sub(p).cross(up);if(n.dot(f.out)<-1e-6) n.negate();else if(Math.abs(n.dot(f.out))<1e-6 && n.dot(r[i ? 0 : 5](0).sub(r[i ? 5 : 0](0)))>0) n.negate();kit.quad(p,q,r[i+1](z1),r[i](z1),n); }
          for(const [z,n] of [[z1,up],[z0,up.clone().negate()]] as const) for(let i=1;i+1<r.length;i++) kit.tri(r[0](z),r[i](z),r[i+1](z),n); };
        ring(-.42,h-.5,h-.34,white);ring(-.24,h-.34,h-.2,white);ring(-.04,h-.2,h-.06,white);ring(.04,h-.06,h+.04,white);ring(0,h+.04,h+high-.1,'limePrimrose');ring(.05,h+high-.1,h+high,white);
        if(detail<2) for(const u of lights) { kit.material='dark';f.panel(u-.38,u+.38,h+.42,h+high-.16,out+.008);rail(f,u-.38,u+.38,h+.42,h+high-.16,out+.02,detail,'doorMaroon',.19);if(!detail) for(const s of [-1,1]) border(f,u+s*.19,.15,h+.5,h+high-.24,'doorMaroon',.022,out+.02); } };
      bay(.55,4.3,y+4.35,1.05,.95,[1.65,3.2]);bay(.55,4.3,y+8.02,1,.95,[1.65,3.2]);bay(8.72,11,y+4.92,.97,.8,[9.87]);bay(8.72,11,y+8.78,1.14,.8,[9.87]);
      box(f,white,[0,5.3,y+10.72,y+10.9,0,.12],[0,.75,y+10.9,y+12.9,0,.2],[4.1,5.3,y+10.9,y+12.9,0,.2],[.75,4.1,y+10.9,y+11.2,0,.5],[.75,4.1,y+11.2,y+12.75,0,.42],[.75,4.1,y+12.75,y+12.95,0,.5]);
      if(detail<2) ribs(f,'limeGrey',.9,4,y+11.3,y+12.7,.17,.42,false);
      // Over the doors a scroll of iron before the light.
      for(const u of [1.75,3.35]) { box(f,'timberWorn',[u-.44,u+.44,y+2.68,y+2.8,-.12,-.05]);f.kit.material='dark';f.panel(u-.38,u+.38,y+2.82,y+3.36,-.085);if(detail<2) { rail(f,u-.36,u+.36,y+2.84,y+3.34,-.07,detail,'iron',.12);box(f,'timberWorn',[u-.03,u+.03,y-.2,y+2.68,-.1,-.07]);for(const s of [-1,1]) for(const [a,b] of [[.25,1.05],[1.2,2.5]]) border(f,u+s*.22,.15,y+a,y+b,'timberWorn',.03,-.09); } }
      // Sills, fluted fields between the storeys, marble under the lowest windows, lights of the cellar.
      for(const u of [6.79,12.72]) for(const h of [5.45,9.16]) { box(f,white,[u-.86,u+.86,y+h-.02,y+h+.1,0,.13]);if(detail<2) ribs(f,white,u-.72,u+.72,y+h-1.12,y+h-.22,.2,0,false); }
      for(const u of [6.79,9.75,12.72]) { box(f,white,[u-.95,u+.95,y+1.6,y+1.74,0,.14],[u-.78,u+.78,y+.64,y+1.42,0,.05]);box(f,'marble',[u-.7,u+.7,y+.7,y+1.36,.05,.065]);f.kit.material='dark';f.panel(u-.49,u+.49,y-.28,y,.106);if(!detail) lozenges(f,u-.49,u+.49,y-.28,y,.112,'doorCrimson'); }
      for(const u of [5.38,l-.1]) pipe(f,'doorCrimson',u,y+1.3,y+12.5); }}),
  // 3374, nº 21–23. Pale blue tiles in relief over a stone shop floor, four balconies of bent iron, blinds.
  655055284:()=>({floors:[2.42,3.33,3.55],
    rows:{0:[[boards(.93,.5,2.14,'doorRed'),w(4.08,1.3,.05,1.69,{pane:'plain',own:true,recess:.12}),niche(8.25,1.32,0,1.42,.15)],
      [roll(.86,.6,3.65,4.85,1),w(3.58,.57,2.56,4.9,{grid:[2,3],frame:'doorRed'}),roll(6,.62,2.56,4.92,.5,{frame:'doorRed'}),w(9.02,.64,3.73,4.97,{grid:[3,1],frame:'doorRed'})],
      [roll(.87,.58,6.94,8.06,1),w(3.6,.57,5.9,8.12,{grid:[2,3],frame:'doorRed'}),roll(5.96,.62,5.9,8.22,1),w(8.96,.62,7.1,8.3,{grid:[2,1],frame:'doorRed'})]]},
    look:{wall:'azulejoSky',low:'limeAsh',band:'limeAsh',wide:.07},
    draw:({wall,y,detail})=>{ const f=wall(0),l=f.l;
      box(f,'limeAsh',[0,l,y+2.3,y+2.54,0,.06],[0,l,y+5.6,y+5.82,0,.05],[0,.16,y+2.5,y+9.1,0,.05],[l-.16,l,y+2.5,y+9.1,0,.05],[0,l,y+9.02,y+9.14,0,.4]);lip(f,y+9.25,{out:.55});box(f,'limeGrey',[0,l,y+9.1,y+9.22,.5,.62]);
      for(const [a,b,h] of [[2.5,4.63,2.5],[5.1,7.38,2.5],[2.5,4.6,5.8],[5.12,7.36,5.8]]) balcony(f,a,b,y+h,detail,{out:.8,slab:.14,stone:'limeGrey',high:1.05});
      // The shop: three empty panes in a white frame over a panel.
      box(f,'white',[2.7,2.8,y-.6,y+1.8,0,.05],[5.36,5.46,y-.6,y+1.8,0,.05],[2.7,5.46,y+1.69,y+1.8,0,.05],[2.8,5.36,y-.6,y+.04,0,.03]);
      if(detail<2) box(f,'white',...[3.66,4.5].map(u=>[u-.035,u+.035,y+.05,y+1.69,-.11,-.05] as const),[2.78,5.38,y+.46,y+.53,-.11,-.05]);
      // Three leaves of the garage, each with a small light.
      box(f,'doorRed',[6.93,9.57,y-.9,y+1.42,-.14,-.09]);box(f,'limeAsh',[6.83,6.93,y-.9,y+1.5,0,.04],[9.57,9.67,y-.9,y+1.5,0,.04],[6.83,9.67,y+1.42,y+1.52,0,.04]);
      box(f,'doorRed',[6.93,9.57,y-.9,y-.03,-.02,.01]);
      if(detail<2) for(let i=0;i<3;i++) { const a=6.97+i*.88;border(f,a+.42,.4,y-.6,y+1.38,'doorMaroon',.03,-.09);f.kit.material='glassFrost';f.panel(a+.1,a+.74,y+.92,y+1.28,-.083);ribs(f,'doorMaroon',a+.06,a+.78,y-.1,y+.85,.3,-.09); } }}),
  // 4583, nº 19. Coral, one high storey over a cellar, white frames with rounded shoulders, a tall crimson door.
  261774967:()=>({floors:[6.8],rows:{0:[[d(.9,.51,4.71,{colour:'doorCrimson',blind:true}),...[3.44,5.78].map(u=>w(u,.5,2.37,4.76,{frame:'doorCrimson'}))]]},
    look:{wall:'limeCoral',band:'white',wide:.24,leafFinish:'white'},
    draw:({wall,y,detail})=>{ const f=wall(0),l=f.l;
      framed(f,[3.44,5.78],.5,y+2.37,y+4.76,detail);if(!detail) shoulders(f,.9,.75,y+4.95,'limeCoral');overdoor(f,.9,.51,y+2.7,y+3.25,y+4.71,'doorCrimson',detail);box(f,'white',[.8,1,y+4.73,y+5.02,0,.11]);
      for(const u of [3.41,5.77]) cellar(f,u,.5,y+.69,y+1.08,detail);
      box(f,'limeCoral',[1.66,l-.2,y+1.2,y+1.26,0,.035]);box(f,'white',[l-.2,l,y-1,y+5.2,0,.05],[0,l,y+5.27,y+5.47,0,.1],[0,l,y+5.8,y+6.02,0,.16],[0,l,y+6.02,y+6.36,0,.32]);lip(f,y+6.5,{out:.5});pipe(f,'limeGrey',l-.62,y+1.2,y+5.8); }}),
  // 4235, nº 17. The same paint, new varnish on door and sashes, two dormers with cut boards.
  2113456005:()=>({floors:[6.35],rows:{0:[[...[1.47,3.7].map(u=>w(u,.5,1.96,4.36,{frame:'timberHoney'})),d(6.34,.53,4.29,{colour:'timberHoney',blind:true})]]},
    look:{wall:'limeCoral',band:'white',wide:.24},
    draw:({wall,y,detail})=>{ const f=wall(0),l=f.l,g=wall(0,-.15);
      framed(f,[1.47,3.7],.5,y+1.96,y+4.36,detail);if(!detail) shoulders(f,6.34,.77,y+4.53,'limeCoral');overdoor(f,6.34,.53,y+2.19,y+2.85,y+4.29,'timberHoney',detail);box(f,'white',[6.24,6.44,y+4.31,y+4.6,0,.11]);
      box(f,'limeOld',[.2,4.42,y-1,y+.62,0,.035]);for(const u of [1.47,3.7]) cellar(f,u,.47,y+.16,y+.56,detail);
      box(f,'white',[0,.16,y-1,y+4.8,0,.05],[0,l,y+4.8,y+5,0,.1],[0,l,y+5.45,y+5.66,0,.16],[0,l,y+5.66,y+6.02,0,.32]);lip(f,y+6.16,{out:.5});pipe(f,'limeGrey',l-.1,y-.3,y+5.5);
      for(const u of [1.56,4.56]) gabled(g,u,y+6.42,y+7.5,y+8.35,.62,[.33,y+6.5,y+7.38],{frame:'timberHoney'},detail); }}),
  // 4144, nº 15, its twin on the lower ground: a gate into the cellar, the paint worn off below.
  993320567:()=>({floors:[2.2,4.55],rows:{0:[[boards(.93,.53,1.84,'timberWorn'),d(5.7,.8,1.7,{colour:'doorCrimson',blind:true})],[niche(.93,.53,2.3,4.86,.12),...[3.52,5.78].map(u=>w(u,.5,2.54,4.88))]]},
    look:{wall:'limeCoral',band:'limeSand',wide:.2},
    draw:({wall,y,detail})=>{ const f=wall(0),l=f.l,g=wall(0,-.15);
      box(f,'limeAsh',[1.66,4.7,y-1,y+1.95,0,.02],[6.7,l,y-1,y+1.95,0,.02]);box(f,'limeCream',[1.66,4.7,y+1.95,y+2.2,0,.02]);
      framed(f,[3.52,5.78],.5,y+2.54,y+4.88,detail);box(f,'timberWorn',[.4,1.46,y+1.8,y+2.32,-.1,.01]);overdoor(f,.93,.53,y+2.75,y+3.4,y+4.86,'timberWorn',detail);box(f,'timberWorn',[.4,1.46,y+2.3,y+2.72,-.12,-.08]);box(f,'limeSand',[.83,1.03,y+4.88,y+5.17,0,.11],[.19,.4,y-1,y+5.06,0,.055],[1.46,1.67,y-1,y+5.06,0,.055]);if(!detail) shoulders(f,.93,.74,y+5.06,'limeCoral');
      cellar(f,3.5,.49,y+.79,y+1.58,detail,{stone:'limeSand'});
      if(detail<2) { box(f,'doorMaroon',[5.68,5.72,y-.4,y+1.68,-.1,-.06]);for(const s of [-1,1]) for(const [a,b] of [[.02,.7],[.85,1.55]]) border(f,5.7+s*.4,.3,y+a,y+b,'doorMaroon',.03,-.09); }
      box(f,'limeOld',[0,l,y+5.38,y+5.58,0,.1],[0,l,y+5.95,y+6.16,0,.16],[0,l,y+6.16,y+6.5,0,.32]);lip(f,y+6.62,{out:.5});
      for(const u of [2.67,5.66]) gabled(g,u,y+6.9,y+8.05,y+8.9,.62,[.33,y+7.02,y+7.92],{},detail); }}),
  // 4680, nº 13. Scarlet, white frames, green sashes, a balcony of green iron, dormers under red gables.
  1249459017:()=>({floors:[3.75,4.6],rows:{0:[[d(1.59,.52,2.45,{colour:'white',y0:.24,raisedEntry:true}),w(3.5,.49,.83,2.49,{frame:'doorGreen'}),d(5.39,.54,2.51,{colour:'white'})],
      [w(1.56,.46,4.63,6.3,{frame:'doorGreen'}),w(3.5,.51,3.88,6.33,{frame:'doorGreen'}),w(5.48,.47,4.66,6.34,{frame:'doorGreen'})]]},
    look:{wall:'limeScarlet',band:'white',wide:.21,leafFinish:'white'},
    draw:({wall,y,detail})=>{ const f=wall(0),l=f.l,g=wall(0,-.15);
      box(f,'limeOld',[.24,.86,y-.8,y+.45,0,.04],[2.32,4.64,y-.8,y+.45,0,.04],[6.14,l-.2,y-.8,y+.45,0,.04],[0,.22,y-.8,y+7.3,0,.05],[l-.2,l,y-.8,y+7.3,0,.05],[0,l,y+3.5,y+3.72,0,.05]);
      box(f,'white',...[1.56,3.5,5.48].map(u=>[u-.74,u+.74,y+6.52,y+6.58,0,.09] as const),...[1.59,3.5,5.39].map(u=>[u-.8,u+.8,y+2.7,y+2.77,0,.09] as const));
      box(f,'limeOld',[0,l,y+7.42,y+7.56,0,.1],[0,l,y+7.56,y+7.92,0,.32]);lip(f,y+8.08,{out:.5});box(f,'limeGrey',[0,l,y+7.9,y+8,.46,.58]);
      balcony(f,2.45,4.6,y+3.8,detail,{out:.6,slab:.28,stone:'limeOld',iron:'doorGreen',high:1.05});
      box(f,'doorGreen',[4.85,5.93,y+1.86,y+1.97,-.12,-.05]);f.kit.material='glass';f.panel(4.9,5.88,y+1.97,y+2.47,-.085);
      if(!detail) { lozenges(f,4.9,5.88,y+1.97,y+2.47,-.08,'doorGreen');for(const [u,half,y0,y1] of [[1.33,.17,.45,1.2],[1.85,.17,.45,1.2],[5.13,.18,.2,.8],[5.65,.18,.2,.8],[5.13,.18,.9,1.75],[5.65,.18,.9,1.75]]) border(f,u,half,y+y0,y+y1,'limeGrey',.03,-.085);for(const u of [1.33,1.85]) { f.kit.material='glass';f.panel(u-.15,u+.15,y+1.35,y+2.28,-.085);lozenges(f,u-.15,u+.15,y+1.35,y+2.28,-.08,'doorGreen'); } }
      if(detail<2) rail(f,3.03,3.97,y+.9,y+1.2,.02,detail,'doorGreen',.1);
      pipe(f,'limeGrey',.12,y-.4,y+7.9);pipe(f,'limeGrey',l-.1,y-.4,y+7.9);
      for(const u of [1.68,5.5]) { gabled(g,u,y+8.44,y+8.9,y+9.95,.85,[.44,y+8.46,y+8.84],{board:'white',frame:'doorGreen',arch:false},detail);box(g,'white',[u-.95,u+.95,y+8.9,y+9.02,0,.2]); } }}),
  // 3183, nº 11. Worn rose, grey frames, blinds half down, one balcony, two dormers in white frames. The awning and the boards of the restaurant are left out.
  1104588354:()=>({floors:[4.15,4.7],rows:{0:[[d(2.08,.5,2.52,{colour:'white',glazed:true,y0:.62,raisedEntry:true}),d(4.1,.42,2.52,{colour:'white',glazed:true,y0:.42,raisedEntry:true}),d(6.06,.48,2.52,{colour:'timberDark',glazed:true,y0:.3,raisedEntry:true})],
      [roll(1.99,.47,5.25,6.9,.55),roll(4.01,.52,4.3,6.89,1),roll(6.04,.45,5.25,6.9,.55)]],1:[[],[]]},
    look:{wall:'limeBlush',band:'limeGrey',wide:.19},
    draw:({wall,y,detail})=>{ const f=wall(0),s=wall(1),l=f.l,g=wall(0,-.15);
      box(f,'limeGrey',[0,l,y+3.85,y+4.1,0,.08],[l-.34,l,y-.6,y+8.2,0,.06],...[1.99,6.04].map(u=>[u-.72,u+.72,y+7.1,y+7.2,0,.12] as const),[3.25,4.77,y+7.1,y+7.2,0,.12],[0,l,y+8.2,y+8.34,0,.12],[0,l,y+8.34,y+8.66,0,.36]);lip(f,y+8.78,{out:.52});box(f,'oxblood',[0,l,y+8.64,y+8.76,.48,.6]);
      box(s,'limeGrey',[0,.34,y-.6,y+8.2,0,.06]);
      // The side to the gate is bare lime under the slopes of the roof.
      f.kit.material='limeOld';const head=[[.34,8.95],[4.75,12.2],[9.8,10.85],[s.l,10.55]] as const;
      for(let i=0;i<3;i++) { const [a,p]=head[i],[b,q]=head[i+1];f.kit.quad(s.at(a,y-.8,.02),s.at(b,y-.8,.02),s.at(b,y+q,.02),s.at(a,y+p,.02),s.out); }
      // The gate of the yard between nº 11 and the house on the avenue: two banded posts, rusty sheets, bars that dip to a spear.
      const t=-.05;box(f,'limeOld',[l,8.27,y-.8,y+3.15,-.28,t-.03],[10.9,11.3,y-.8,y+3.15,-.28,t-.03]);
      for(const u of [8.53,10.7]) { box(f,'limeSand',[u-.2,u+.2,y-.8,y+2.95,-.38,t],[u-.28,u+.28,y+2.95,y+3.1,-.46,t+.08],[u-.2,u+.2,y+3.1,y+3.22,-.38,t]);if(detail<2) for(const h of [.25,1.05,1.85,2.5]) f.block(u-.23,u+.23,y+h,y+h+.3,t-.02,t+.035); }
      box(f,'timberWorn',[8.73,9.6,y-.3,y+1.9,-.22,-.19],[9.66,10.5,y-.3,y+1.9,-.22,-.19]);box(f,'iron',[9.58,9.68,y-.3,y+2.35,-.23,-.17],[9.61,9.65,y+2.35,y+3.05,-.22,-.18],[8.73,10.5,y+1.88,y+1.93,-.22,-.17],[8.73,10.5,y+.92,y+.97,-.22,-.17]);
      if(detail<2) { f.kit.material='iron';const n=detail ? 6 : 14;for(let i=0;i<=n;i++) { const u=8.76+1.71*i/n,top=y+2.25+.42*((u-9.62)/.86)**2;f.block(u-.01,u+.01,y+1.93,top,-.205,-.185); } }
      pipe(f,'limeAsh',l-.5,y-.2,y+8.3);
      balcony(f,2.72,5.05,y+4.2,detail,{out:.62,slab:.14,stone:'limeGrey',high:1.1});
      for(const u of [1.9,5.8]) gabled(g,u,y+8.96,y+10.1,y+11.15,.95,[.43,y+9.08,y+9.95],{board:'white',stone:'limeOld',pane:'limeGrey',arch:false},detail); }}),

  // ---- west side, from the top
  // 7524. Granite, a green door, a beam of concrete with plants over it; the iron gate to the yard of nº 32 beside it.
  399567397:()=>({floors:[3.05],rows:{0:[[niche(2.7,1.15,0,2.5,.25)]]},look:{wall:'base',band:'base',wide:0},
    draw:({wall,y,detail})=>{ const f=wall(0),l=f.l;
      box(f,'doorGreen',[1.55,3.85,y-.9,y+2.5,-.12,-.085]);if(detail<2) ribs(f,'iron',1.55,3.85,y-.9,y+2.5,.575,-.085,false);box(f,'base',[1.5,3.9,y-.9,y+.02,-.06,.0]);box(f,'limeGrey',[0,l,y+2.55,y+2.78,0,.06]);free(f,'limeGrey',[-.05,l,y+2.78,y+3.36,-.3,.16]);
      if(!detail) { f.kit.material='stoneOld';for(const h of [.55,1.2,1.85]) { f.block(0,1.5,y+h-.008,y+h+.008,0,.006);f.block(3.9,l,y+h-.008,y+h+.008,0,.006); } }
      blades(f,.1,l-.1,y+3.36,.5,detail);
      box(f,'limeGrey',[-1.02,-.94,y-1.1,y+2.3,-.1,0],[-.08,0,y-1.1,y+2.3,-.1,0]);box(f,'doorGreen',[-.94,-.08,y-.9,y+.75,-.07,-.03]);rail(f,-.94,-.08,y+.75,y+2.25,-.05,detail,'doorGreen',.12); }}),
  // 2318, nº 28–32. Lime over a high base of granite blocks, frames of the same stone, green round white casements, a dark door with a crossed light over it.
  33148975:()=>({floors:[5.75],rows:{0:[[...[2,4.36].map(u=>w(u,.5,3.1,4.34,{grid:[2,1]})),d(6.56,.44,2.84,{colour:'timberDark',blind:true,y0:.43,raisedEntry:true}),...[8.75,11.15].map(u=>w(u,.5,3.1,4.34,{grid:[2,1]}))]],9:[[w(1.1,.4,3.1,4.34,{grid:[2,1]})]]},
    look:{wall:'limeOld',band:'stone',wide:.2},
    draw:({wall,y,detail})=>{ const f=wall(0),l=f.l,s=wall(10);
      box(f,'base',[0,5.92,y-2.6,y+1.72,0,.06],[7.2,l,y-2.6,y+1.72,0,.06],[5.92,7.2,y-2.6,y+.4,0,.06],[l-.92,l,y+1.72,y+3.02,0,.06]);box(s,'base',[0,s.l,y-2.6,y+1.72,0,.06]);
      if(!detail) { f.kit.material='stoneOld';for(const h of [-.62,.16,.94]) for(const [a,b] of [[0,5.9],[7.22,l]]) f.block(a,b,y+h-.01,y+h+.01,.06,.066); }
      for(const u of [2,4.36,8.75,11.15]) border(f,u,.5,y+3.1,y+4.34,'doorGreen',.05,-.06);
      for(const [u,half,a,b] of [[2,.48,.38,1.42],[4.36,.48,.62,1.42],[8.75,.48,.95,1.42],[11.15,.55,.88,1.32]]) casement(f,u,half,y+a,y+b,detail);
      box(f,'stone',[5.96,6.12,y+3.28,y+4.55,0,.05],[7,7.16,y+3.28,y+4.55,0,.05],[5.96,7.16,y+4.39,y+4.55,0,.05],[5.96,7.16,y+3.28,y+3.44,0,.05]);f.kit.material='glass';f.panel(6.12,7,y+3.44,y+4.39,.01);
      if(detail<2) { box(f,'timberDark',[6.54,6.58,y+3.44,y+4.39,.012,.035],[6.12,7,y+3.895,y+3.935,.012,.035]);if(!detail) for(const t of [-1,1]) raked(f,'timberDark',[6.14,y+(t<0 ? 4.33 : 3.46)],[6.98,y+(t<0 ? 3.46 : 4.33)],.04,.012,.032);
        for(let i=0;i<4;i++) border(f,6.56,.34,y+.52+i*.56,y+1+i*.56,'timberWorn',.035,-.09);
        box(f,'clay',[5.3,5.58,y+3.42,y+3.86,0,.03]);box(f,'azulejoWhite',[5.34,5.54,y+3.47,y+3.81,.03,.036]); }
      for(const u of [.38,l-.42]) pipe(f,'doorGreen',u,y+1.72,y+5.5);box(f,'limeOld',[0,l,y+5.5,y+5.62,0,.46]);lip(f,y+5.7,{out:.56});lip(s,y+5.7,{out:.5}); }}),
  // 6410. A garage of bare render: a folding gate of brown panels, a lattice over it, grass on the slab. A picture of tiles on the wall to the garden.
  974833404:()=>({floors:[4.05],rows:{0:[[niche(4.3,2.45,0,2.93,.25)]],3:[[]]},look:{wall:'limeWarm',band:'limeWarm',wide:0},
    draw:({wall,y,detail})=>{ const f=wall(0),s=wall(3),l=f.l,n=6,t=4.9/n;
      box(f,'limeTan',[1.6,1.85,y-1.6,y+3.1,0,.05],[6.75,7,y-1.6,y+3.1,0,.05],[1.6,7,y+2.95,y+3.18,0,.07],[0,l,y+3.72,y+4.12,-.2,.14]);
      box(f,'doorRed',[1.85,6.75,y+.02,y+2.93,-.16,-.1]);box(f,'limeTan',[1.85,6.75,y-1.6,y+.06,-.2,-.02]);
      if(detail<2) for(let i=0;i<n;i++) { const c=1.85+(i+.5)*t;box(f,'doorMaroon',[c+t/2-.015,c+t/2+.015,y+.06,y+2.93,-.1,-.085]);for(const [a,b] of [[.25,.95],[1.08,1.8],[1.93,2.75]]) border(f,c,t/2-.1,y+a,y+b,'doorMaroon',.03,-.1); }
      f.kit.material='dark';f.panel(1.85,6.75,y+3.22,y+3.66,.01);if(detail<2) { const q=detail ? 12 : 28;f.kit.material='doorRed';for(let i=0;i<q;i++) for(const k of [0,1]) { const a=1.85+4.9*(i+k)/q,b=1.85+4.9*(i+1-k)/q;f.kit.quad(f.at(a-.014,y+3.22,.02),f.at(a+.014,y+3.22,.02),f.at(b+.014,y+3.66,.02),f.at(b-.014,y+3.66,.02),f.out); } }
      box(f,'hedge',[.05,l-.05,y+4.1,y+4.17,-.7,.02]);blades(f,.1,l-.1,y+4.1,.24,detail);pipe(f,'limeGrey',l-.2,y-.5,y+3.7);
      // The gate to the garden of nº 28 in the gap beside it.
      free(f,'doorGreen',[l+.04,l+.94,y-.5,y+.72,-.09,-.05]);rail(f,l+.04,l+.94,y+.72,y+2.3,-.07,detail,'doorGreen',.12);
      // The wall of the garden, down to the next house: old render, a coping grown over, a brown door.
      const e=-7.55,a=-6.7,b=-5.64;free(f,'limeSmoke',[e,a,y-2.2,y+1.78,-.32,-.02],[b,0,y-2.2,y+1.78,-.32,-.02],[a,b,y+1.64,y+1.78,-.32,-.02]);free(f,'limeTan',[e,0,y+1.78,y+1.98,-.38,.06]);box(f,'limeTan',[b,b+.28,y-2.2,y+1.78,-.02,.03]);free(f,'hedge',[b,-.1,y+1.98,y+2.05,-.36,0]);
      free(f,'doorMaroon',[a,b,y-1.6,y+1.64,-.2,-.14]);free(f,'limeSmoke',[a,b,y-2.2,y-1.05,-.3,-.04]);
      const u=s.l-1.7;box(s,'azulejoWhite',[u-.42,u+.42,y+2.15,y+3.35,0,.02]);if(detail<2) box(s,'azulejo',[u-.2,u+.2,y+2.4,y+3.1,.02,.026]); }}),
  // 5875. A shop of two storeys behind a strip of concrete: one wide light above, a shop window and an open passage below. Empty: what was glued on the glass is left out.
  1583393106:()=>({floors:[3.1,3.2],rows:{0:[[w(2.1,1.5,.35,2.62,{pane:'plain',own:true,recess:.12}),niche(6.75,1.66,0,2.65,1.5)],[w(4.45,3.8,3.62,5.5,{pane:'plain',own:true,recess:.1})]]},look:{wall:'limeAsh',band:'limeAsh',wide:0},
    draw:({wall,y,detail})=>{ const f=wall(0),l=f.l,D='slateDark';
      const edge=(a:number,b:number,c:number,e:number,t:number)=>box(f,'dark',[a-t,a+.015,c,e+t,-.1,.05],[b-.015,b+t,c,e+t,-.1,.05],[a,b,e-.015,e+t,-.1,.05]);
      edge(.6,3.6,y-.7,y+2.62,.18);box(f,'limeAsh',[.6,3.6,y-.7,y+.35,0,.03]);edge(5.09,8.41,y-.6,y+2.65,.14);edge(.65,8.25,y+3.5,y+5.5,.16);box(f,'dark',[.49,8.41,y+3.46,y+3.62,-.1,.05]);
      if(detail<2) { box(f,'lead',[2.36,2.44,y+.35,y+2.62,-.11,-.05],[.6,3.6,y+.35,y+.43,-.11,-.05]);box(f,'limeAsh',...[2.55,4.45,6.35].map(u=>[u-.04,u+.04,y+3.62,y+5.5,-.09,-.03] as const)); }
      // The open passage: pale walls, a dark floor, a plain door at the back.
      const {kit}=f;kit.material='limeAsh';f.panel(5.1,8.4,y,y+2.65,-1.46);box(f,D,[5.5,6.4,y,y+2.1,-1.46,-1.41],[5.1,8.4,y,y+.015,-1.46,-.02]);
      free(f,'concrete',[-.04,l+.1,y+5.78,y+6.52,-.25,.13]);if(!detail) ribs(f,'limeSmoke',0,l,y+2.9,y+3.3,.4,0); }}),
};

export const valadimFronts583Seeds=Object.keys(sheets).map(Number);
/** The openings as measured, by wall and storey: for the test and for the next hand. */
export const valadimOpenings583=(h:House):Record<number,(Hole[]|undefined)[]>|undefined=>sheets[h.seed]?.(h).rows;
export const valadimSum583=(h:House)=>sheets[h.seed](h).floors.reduce((a,b)=>a+b,0);
export const valadim583=(h:House,look:Look):Look=>{
  // 5571 in the yard has no view: of its windows only the one goes that the wing of 3374 stands before.
  if(h.seed===334183039) return {...look,holes:(s,i,l)=>look.holes(s,i,l).filter(o=>s.edge!==0 || Math.abs(o.u-4.42)>.5)};
  const own=sheets[h.seed];
  if(!own || h.front || !h.lidar) return look;
  const out={...dress(h,look,sheet(h,own(h))),measuredStoreys:true,seam:undefined,parapet:undefined};
  return h.seed===1583393106 ? {...out,openEaves:undefined,tileLip:undefined,roof:{...out.roof,over:0}} : out;
};
