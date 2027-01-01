import { Vector3 } from 'three';
import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { strip, type Plan } from '../../src/world3d/landmarks/parts.ts';
import { dress } from './castro479.ts';
import { d, roll, w } from './flores483.ts';
import { face, sheet, type Sheet, type Wall } from './carmo505.ts';
import { balcony, border, box, free, light, lip, niche, ribs } from './junqueiroFronts533.ts';
import { along, blind, pipe, slab, spot } from './afonsoFronts584.ts';
import { arc, band, level as level1, type Line } from './evenBand.ts';
import { LOWER569, nicolau569House } from './nicolau569.ts';

// The fronts of the third part of Rua Nicolau Chanterenne, 2026: Street View of September 2026.
// Openings measured on the pictures, metres along the wall from its left end and over the floor of the map; `k` is what the lowest floor lies under it.
// No street passes behind the houses: the back walls follow the storeys of the front, their lights are a guess. Advertising and names are left out.
// See dossiers/today/rua-nicolau-chanterenne/nicolau-569.md. Roofs and yards: nicolau569.ts.

type Span=readonly [number,number];
export type Place=readonly [x:number,z:number,y:number];
/** Where the back of a recess is drawn: from afar openings are flat, so it comes forward into the plane of the wall. */
export const behind=(detail:number,deep:number)=>detail ? .11 : -deep;
const up=(f:Wall)=>f.at(0,1,0).sub(f.at(0,0,0)), side=(f:Wall)=>f.at(1,0,0).sub(f.at(0,0,0));
/** Height of the ground beside a wall, over the lowest floor. */
export const ground=(h:House,e:number,u:number,l:number)=>{ const v=h.land?.[e];if(!Array.isArray(v)) return v ?? 0;const t=Math.max(0,Math.min(1,u/l))*(v.length-1),i=Math.min(v.length-2,Math.floor(t));return v.length<2 ? v[0] : v[i]+(v[i+1]-v[i])*(t-i); };
export const length=(h:House,e:number)=>{ const r=h.outline!,p=r[e],q=r[(e+1)%r.length];return Math.hypot(q[0]-p[0],q[1]-p[1]); };
/** Lights of a wall that no street sees: one over another in every storey, as far down as they stand clear of the ground. */
export const unseen=(h:House,e:number,floors:readonly number[],us:readonly (readonly [number,number])[],sill=1,high=1.15,more:Partial<Hole>={}):Hole[][]=>{
  const l=length(h,e);let y=0;return floors.map((t,i)=>{ const at=y;y+=t;return us.filter(([u])=>sill+high<t-.1 && at+sill>ground(h,e,u,l)+.35).map(([u,half],j)=>roll(u,half,at+sill,at+sill+high,[.35,.7,.2,.55][(i+j)%4],{pane:'casement',grid:[2,1],...more})); });
};
/** Uprights between two rails, seen from the street and from the house. */
export const rail=(f:Wall,a:number,b:number,y0:number,y1:number,at:number,detail:number,iron='iron',step=.12,t=.009)=>{
  free(f,iron,[a,b,y1-.035,y1,at-.02,at+.02]);if(detail>1) return;free(f,iron,[a,b,y0,y0+.03,at-.02,at+.02]);
  const n=Math.max(1,Math.round((b-a)/(detail ? step*2.5 : step)));free(f,iron,...Array.from({length:n+1},(_,i)=>{ const u=a+(b-a)*i/n;return [u-t,u+t,y0,y1,at-t,at+t] as const; }));
};
/** An eave seen from below and from behind: a boarded edge, the gutter before it, tiles over it. */
export const eave=(f:Wall,y:number,{a=0,b=f.l,out=.7,board='limeOld',gutter='ironGreen'}:{ a?:number; b?:number; out?:number; board?:string; gutter?:string }={})=>{
  free(f,board,[a,b,y-.14,y-.02,0,out]);free(f,gutter,[a,b,y-.06,y+.07,out,out+.13]);lip(f,y+.03,{a,b,out:out+.02});
};
/** A box whose top slopes from one height near the wall to another farther out. */
export const sloped=(f:Wall,m:string,u0:number,u1:number,d0:number,d1:number,y0:number,y1:number,t:number)=>{
  const {kit}=f,n=up(f),no=n.clone().negate(),s=side(f);kit.material=m;
  kit.quad(f.at(u0,y1,d1),f.at(u1,y1,d1),f.at(u1,y0,d0),f.at(u0,y0,d0),n);kit.quad(f.at(u0,y1-t,d1),f.at(u1,y1-t,d1),f.at(u1,y0-t,d0),f.at(u0,y0-t,d0),no);
  kit.quad(f.at(u0,y1-t,d1),f.at(u1,y1-t,d1),f.at(u1,y1,d1),f.at(u0,y1,d1),f.out);kit.quad(f.at(u1,y0-t,d0),f.at(u0,y0-t,d0),f.at(u0,y0,d0),f.at(u1,y0,d0),f.out.clone().negate());
  for(const [u,v] of [[u0,s.clone().negate()],[u1,s]] as const) kit.quad(f.at(u,y0-t,d0),f.at(u,y1-t,d1),f.at(u,y1,d1),f.at(u,y0,d0),v);
};
/** A way from the street to a door over the sunken garden: its deck between two guards. */
export const bridge=(f:Wall,a:number,b:number,len:number,y0:number,y1:number,detail:number,{deck='terracotta',stone='concrete',solid,lane,iron,from=0}:{ deck?:string; stone?:string; solid?:number; lane?:string; iron?:string; from?:number }={})=>{
  const y=(v:number)=>y0+(y1-y0)*(v-from)/(len-from);
  sloped(f,stone,a,b,from,len,y0-.03,y1-.03,.3);sloped(f,deck,a+.1,b-.1,from,len,y0,y1,.04);if(lane) sloped(f,lane,a+.1,a+.95,from,len,y0+.012,y1+.012,.03);
  if(solid) { for(const u of [a,b-.14]) sloped(f,stone,u,u+.14,from,len,y0+solid,y1+solid,solid+.3);return; }
  for(const u of [a+.05,b-.05]) {
    sloped(f,iron ?? stone,u-.05,u+.05,from,len,y0+.95,y1+.95,iron ? .05 : .11);const n=Math.round((len-from)/2.1);
    for(let i=0;i<=n;i++) { const v=from+.06+(len-from-.12)*i/n,t=iron ? .025 : .06;slab(f,u-t,u+t,y(v)-.03,y(v)+.9,v-t,v+t); }
    if(detail>1) continue;const step=detail ? .4 : .14,m=Math.round((len-from)/step);
    free(f,iron ?? 'limeGrey',...Array.from({length:Math.max(0,m-1)},(_,i)=>{ const v=from+(len-from)*(i+1)/m;return [u-.01,u+.01,y(v),y(v)+.88,v-.01,v+.01] as const; }));
  }
};
/** The edge of the gardens: a low rough wall, over it frames of concrete with bars between them, or the wall alone. */
export const fence=(f:Wall,line:readonly Place[],detail:number,{wall:low=.8,top=1.55,stone='concrete',foot='limeSmoke',bars='ironWhite',post=2.4,deep=.35,pier}:{ wall?:number; top?:number; stone?:string; foot?:string; bars?:string; post?:number; deep?:number; /** masonry instead of thin posts */ pier?:string }={})=>{
  const thin=/iron|timber|Green/i.test(stone),th=thin ? .05 : .13,t=thin ? .022 : .06,pw=pier ? .42 : thin ? .05 : .13;
  for(let i=0;i+1<line.length;i++) { const [p,q]=[line[i],line[i+1]],g=along(f,[p[0],p[1]],[q[0],q[1]]),l=g.l,n=Math.max(1,Math.round(l/post)),y=(u:number)=>p[2]+(q[2]-p[2])*u/l;
    for(let j=0;j<n;j++) { const a=l*j/n,b=l*(j+1)/n,h=(y(a)+y(b))/2;
      free(g,foot,[a,b,Math.min(y(a),y(b))-deep,h+low,-.12,.12]);if(top<=low) { free(g,stone,[a-.01,b+.01,h+low,h+low+.07,-.16,.16]);continue; }
      free(g,stone,[a,b,h+top-th,h+top,-t-.01,t+.01],...(thin ? [[a,b,h+low+.06,h+low+.1,-t,t] as const] : []));
      const last=j===n-1 && i===line.length-2;if(pier) for(const u of last ? [a,b-pw] : [a]) { free(g,pier,[u,u+pw,y(u)-deep,h+top+.08,-.2,.2]);free(g,'limeGrey',[u-.03,u+pw+.03,h+top+.08,h+top+.15,-.23,.23]); }
      else free(g,stone,[a,a+pw,h+low,h+top-th,-t,t],...(last ? [[b-pw,b,h+low,h+top-th,-t,t] as const] : []));
      if(detail<2) { f.kit.material=bars;const step=detail ? .42 : .14,m=Math.round((b-a-pw)/step);for(let s=1;s<m;s++) { const u=a+pw+(b-a-pw)*s/m;g.block(u-.009,u+.009,h+low,h+top-th,-.009,.009);g.kit.quad(g.at(u+.009,h+low,-.009),g.at(u-.009,h+low,-.009),g.at(u-.009,h+top-th,-.009),g.at(u+.009,h+top-th,-.009),g.out.clone().negate()); } } } }
};
/** A garden wall with a top of its own shape, seen from both sides: places with the foot and the top there, metres over the sea. */
export const shaped=(f:Wall,line:readonly (readonly [x:number,z:number,foot:number,top:number])[],paint:string,half=.11)=>{
  const {kit}=f;kit.material=paint;
  for(let i=0;i+1<line.length;i++) { const [p,q]=[line[i],line[i+1]],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[(p[1]-q[1])/l,(q[0]-p[0])/l];
    const at=(o:typeof p,y:number,d:number)=>new Vector3(o[0]+n[0]*d,y,o[1]+n[1]*d),out=new Vector3(n[0],0,n[1]);
    kit.quad(at(p,p[2],half),at(q,q[2],half),at(q,q[3],half),at(p,p[3],half),out);kit.quad(at(q,q[2],-half),at(p,p[2],-half),at(p,p[3],-half),at(q,q[3],-half),out.clone().negate());
    kit.quad(at(p,p[3],half),at(q,q[3],half),at(q,q[3],-half),at(p,p[3],-half),new Vector3(0,1,0));
    for(const [o,a] of [[p,-1],[q,1]] as const) { const d=new Vector3((q[0]-p[0])/l*a,0,(q[1]-p[1])/l*a);kit.quad(at(o,o[2],half*a),at(o,o[2],-half*a),at(o,o[3],-half*a),at(o,o[3],half*a),d); } }
};
/** The garden wall up the ramp beside the garages of 4213, by two pictures and the laser: it drops in a curve to the street. */
const RAMP:readonly (readonly [number,number,number,number])[]=[[27.7,-528.7,96.6,98.9],[29.2,-527.2,96.7,99.3],[29.8,-526.5,96.8,99.9],[30.3,-526,96.8,100.55],[30.7,-525.5,96.9,101],[31.2,-525,97,101.15],[35,-520.9,98,101.25],[35.05,-520.85,98,101.6],[37.5,-518,98.6,101.55],[39.7,-515.3,98.9,101.5]];
/** A gate between piers: sheet below, bars above; `sheet` 0 leaves bars alone. */
export const gate=(f:Wall,p:Place,q:Place,detail:number,{high=1.5,sheet=.5,paint='timberDark',leaves=2}:{ high?:number; sheet?:number; paint?:string; leaves?:number }={})=>{
  const g=along(f,[p[0],p[1]],[q[0],q[1]]),l=g.l,y=(p[2]+q[2])/2;for(let i=0;i<leaves;i++) { const a=l*i/leaves+.03,b=l*(i+1)/leaves-.03;
    free(g,paint,[a,a+.05,y+.05,y+high,-.025,.025],[b-.05,b,y+.05,y+high,-.025,.025],[a+.05,b-.05,y+high-.05,y+high,-.025,.025],[a+.05,b-.05,y+.05,y+.1,-.025,.025],...(sheet ? [[a+.05,b-.05,y+.1,y+sheet,-.012,.012] as const] : []));rail(g,a+.05,b-.05,y+Math.max(.1,sheet),y+high-.05,0,detail,paint,.13); }
};
/** The sheet door of a store in the plane of its wall, from the ground up. */
export const store=(f:Wall,a:number,b:number,y0:number,y1:number,detail:number,paint='limeDark',rib='slate')=>{ box(f,paint,[a,b,y0,y1,0,.025]);box(f,'limeSmoke',[a-.08,b+.08,y1,y1+.1,0,.07]);if(detail<2) ribs(f,rib,a,b,y0+.05,y1,.26,.025); };
/** Masonry between two places of a fence. */
export const pier=(f:Wall,p:Place,q:Place,high:number,paint:string)=>{ const g=along(f,[p[0],p[1]],[q[0],q[1]]);free(g,paint,[0,g.l,p[2]-.35,p[2]+high,-.2,.2]);free(g,'limeGrey',[-.03,g.l+.03,p[2]+high,p[2]+high+.07,-.23,.23]); };
/** Joints of a wall of big rough stones. */
const rubble=(f:Wall,a:number,b:number,y0:number,y1:number,by:number,detail:number,cuts:readonly (readonly [number,number,number,number])[])=>{
  if(detail) return;f.kit.material='stoneOld';const open=(u0:number,u1:number,h0:number,h1:number)=>!cuts.some(c=>u1>c[0] && u0<c[1] && h1>c[2] && h0<c[3]);let k=0;
  for(let h=y0;h<y1-.1;h+=.36,k++) for(let u=a,i=0;u<b-.1;i++) { const w1=[.62,.44,.78,.52,.35][(i*3+k*2)%5],e=Math.min(b,u+w1);if(open(u,e,h-.02,h+.02)) f.panel(u,e,h-.012,h+.012,by);if(e<b-.1 && open(e-.02,e+.02,h,Math.min(y1,h+.36))) f.panel(e-.012,e+.012,h,Math.min(y1,h+.36),by);u=e; }
};
/** Laths crossed on the slant, in a frame. */
export const crossed=(f:Wall,a:number,b:number,y0:number,y1:number,at:number,detail:number,paint:string,step=.19,t=.016)=>{
  const {kit}=f,back=f.out.clone().negate(),h=y1-y0,s1=detail>1 ? .75 : detail ? .4 : step,w1=detail>1 ? .14 : detail ? .05 : t,n=Math.ceil((b-a+h)/s1);kit.material=paint;
  for(let i=0;i<=n;i++) for(const s of [1,-1]) { const c=s>0 ? a-h+i*s1 : a+i*s1,cut=(u:number)=>Math.max(a,Math.min(b,u)),u0=cut(c),u1=cut(c+s*h),v=(u:number)=>y0+(u-c)*s;if(Math.abs(u1-u0)<.03) continue;
    const [l,r]=u0<u1 ? [u0,u1] : [u1,u0],q=[f.at(l,v(l)-w1,at),f.at(r,v(r)-w1,at),f.at(r,v(r)+w1,at),f.at(l,v(l)+w1,at)] as const;kit.quad(q[0],q[1],q[2],q[3],f.out);kit.quad(q[1],q[0],q[3],q[2],back); }
};
/** A screen of pierced blocks: what is left between rows of holes. */
export const pierced=(f:Wall,a:number,b:number,y0:number,y1:number,at:number,detail:number,paint:string,step=.2,bar=.075)=>{
  const k=detail>1 ? 4 : detail ? 2 : 1,nu=Math.max(1,Math.round((b-a)/(step*k))),ny=Math.max(1,Math.round((y1-y0)/(step*k))),t=bar*k/2;f.kit.material=paint;
  for(let i=0;i<=nu;i++) { const u=a+(b-a)*i/nu;slab(f,Math.max(a,u-t),Math.min(b,u+t),y0,y1,at-.035,at+.035); }
  for(let i=0;i<=ny;i++) { const y=y0+(y1-y0)*i/ny;slab(f,a,b,Math.max(y0,y-t),Math.min(y1,y+t),at-.03,at+.03); }
};
/** The wall as evenBand.ts asks for it; heights are over the sea. */
const lined=(f:Wall)=>({point:(u:number,d=0)=>spot(f,u,d),level:(v:number)=>v,n:[f.out.x,f.out.z] as [number,number]});
/** A strip of a wall between two lines. */
const between=(f:Wall,paint:string,low:Line,high:Line,d0:number,d1:number,ends=true)=>{ f.kit.material=paint;band(f.kit,lined(f),low,high,d0,d1,ends); };
const disc=(f:Wall,paint:string,u:number,y:number,r:number,d0:number,d1:number,n=8)=>between(f,paint,arc(u,y,r,Math.PI,2*Math.PI,n),arc(u,y,r,Math.PI,0,n),d0,d1,false);
/** A flat bar through points of a wall, seen from before and behind. */
const wire=(f:Wall,line:Line,at:number,t=.009)=>{ const {kit}=f,back=f.out.clone().negate();for(let i=0;i+1<line.length;i++) { const [[u,y],[v,z]]=[line[i],line[i+1]],l=Math.hypot(v-u,z-y)||1,a=-(z-y)/l*t,b=(v-u)/l*t,q=[f.at(u-a,y-b,at),f.at(v-a,z-b,at),f.at(v+a,z+b,at),f.at(u+a,y+b,at)] as const;kit.quad(q[0],q[1],q[2],q[3],f.out);kit.quad(q[1],q[0],q[3],q[2],back); } };
/** A screen of tall rings with six corners: they touch at their points and at their flat ends, between four of them a rhomb stays open. */
const honeycomb=(f:Wall,a:number,b:number,y0:number,y1:number,at:number,detail:number,paint:string,across:number,rows:number)=>{
  const k=detail>1 ? 4 : detail ? 2 : 1,nu=Math.round(across/k),ny=Math.round(rows/k),w1=(b-a)/nu/2,h1=(y1-y0)/ny/2,t=.013*k,c=w1*.5,down=up(f).negate(),{kit}=f;kit.material=paint;
  for(let j=0;j<ny;j++) for(let i=0;i<nu;i++) { const u=a+(2*i+1)*w1,y=y0+(2*j+1)*h1;
    for(const s of [-1,1]) for(const q of [-1,1]) { const l=Math.hypot(w1-c,h1),p=(h1/l)*t*2,o=[f.at(u+s*w1,y,at),f.at(u+s*c,y+q*h1,at),f.at(u+s*(c-p),y+q*h1,at),f.at(u+s*(w1-p),y,at)] as const;if(s*q>0) kit.quad(o[0],o[1],o[2],o[3],f.out);else kit.quad(o[3],o[2],o[1],o[0],f.out); }
    for(const q of [-1,1]) { const e=y+q*h1,g=e-q*t*1.6;f.panel(u-c,u+c,Math.min(e,g),Math.max(e,g),at); }
    if(!detail) kit.quad(f.at(u-c,y+h1-t*1.6,at-.08),f.at(u+c,y+h1-t*1.6,at-.08),f.at(u+c,y+h1-t*1.6,at),f.at(u-c,y+h1-t*1.6,at),down); }
};
/** A screen of courses, a row of teeth under each flat bar; its middle lies `bow` deeper than its sides. */
const toothed=(f:Wall,a:number,b:number,y0:number,y1:number,at:number,bow:number,detail:number,paint:string,rows:number,teeth:number)=>{
  const k=detail>1 ? 4 : detail ? 2 : 1,n=Math.round(rows/k),m=detail>1 ? 3 : teeth,h=(y1-y0)/n,bar=h*.3,half=(b-a)/2,c=(a+b)/2,deep=(u:number)=>at-bow*(1-((u-c)/half)**2);
  // Each stretch between two points of the teeth is a little wall of its own, turned with the bow.
  for(let i=0;i<m;i++) { const u0=a+(b-a)*i/m,u1=a+(b-a)*(i+1)/m,g=along(f,spot(f,u0,deep(u0)),spot(f,u1,deep(u1))),q=(u:number)=>g.l*u;
    for(let j=0;j<=n;j++) { const y=y0+h*j;box(g,paint,[0,g.l,j ? y-bar/2 : y,j<n ? y+bar/2 : y,-.1,0]);if(j===n) continue;const lo=y+bar/2,hi=y+h-bar/2;
      g.kit.material=paint;for(const [p0,p1] of [[0,.5],[1,.5]] as const) { const s=p0<p1 ? 1 : -1,w1=.17*s;const o=[g.at(q(p0),lo,0),g.at(q(p0+w1),lo,0),g.at(q(p1+w1/2),hi,0),g.at(q(p1-w1/2),hi,0)] as const;if(s>0) g.kit.quad(o[0],o[1],o[2],o[3],g.out);else g.kit.quad(o[1],o[0],o[3],o[2],g.out); } } }
};
/** A closed balcony with square corners: its breast leans out a little, most at the free end; a dark coping. */
const tub=(f:Wall,a:number,b:number,y0:number,y1:number,out:number,paint:string,free1:-1|1)=>{
  const {kit}=f,lean=.06,a1=a-(free1<0 ? .1 : 0),b1=b+(free1>0 ? .1 : 0),u=up(f),no=u.clone().negate(),s=side(f),back=f.out.clone().negate(),left=s.clone().negate();kit.material=paint;
  kit.quad(f.at(a,y0,out),f.at(b,y0,out),f.at(b1,y1,out+lean),f.at(a1,y1,out+lean),f.out);kit.quad(f.at(a,y0,0),f.at(a,y0,out),f.at(a1,y1,out+lean),f.at(a1,y1,0),left);kit.quad(f.at(b,y0,out),f.at(b,y0,0),f.at(b1,y1,0),f.at(b1,y1,out+lean),s);
  kit.quad(f.at(a,y0,0),f.at(b,y0,0),f.at(b,y0,out),f.at(a,y0,out),no);kit.quad(f.at(a,y0+.14,out),f.at(b,y0+.14,out),f.at(b,y0+.14,0),f.at(a,y0+.14,0),u);
  kit.quad(f.at(b,y0,out-.1),f.at(a,y0,out-.1),f.at(a,y1,out-.1),f.at(b,y1,out-.1),back);kit.quad(f.at(a+.1,y0,out),f.at(a+.1,y0,0),f.at(a+.1,y1,0),f.at(a+.1,y1,out),s);kit.quad(f.at(b-.1,y0,0),f.at(b-.1,y0,out),f.at(b-.1,y1,out),f.at(b-.1,y1,0),left);
  const o=out+lean;free(f,'limeSmoke',[a1-.02,b1+.02,y1,y1+.05,o-.18,o+.03],[a1-.02,a+.12,y1,y1+.05,0,o-.18],[b-.12,b1+.02,y1,y1+.05,0,o-.18]);
};
/** A wrought gate: sheet below; over it uprights with curls, between them a twisted bar in the outline of an urn; a crest of two waves. */
const wrought=(f:Wall,p:Place,q:Place,detail:number,high=1.62,solid=.58)=>{
  const g=along(f,[p[0],p[1]],[q[0],q[1]]),l=g.l,y=(p[2]+q[2])/2,M='iron',lo=y+solid,hi=y+high;
  for(const i of [0,1]) { const a=l*i/2+.02,b=l*(i+1)/2-.02,m=(a+b)/2;free(g,M,[a,b,y+.05,lo,-.012,.012],[a,a+.04,lo,hi,-.02,.02],[b-.04,b,lo,hi,-.02,.02],[a,b,hi-.04,hi,-.02,.02],[m-.015,m+.015,lo,hi-.04,-.015,.015]);if(detail>1) continue;
    g.kit.material=M;for(const [s,t] of [[a+.04,m-.015],[m+.015,b-.04]] as const) { const c=(s+t)/2,w1=(t-s)/2;wire(g,[[c,lo],[c,hi-.04]],0,.011);
      for(const k of [-1,1]) { const e=(r:number,h:number)=>[c+k*w1*r,lo+(hi-lo)*h] as const;wire(g,[e(1,.93),e(.72,.84),e(.9,.76),e(.62,.66),e(.56,.57),e(.26,.1),e(0,.1)],0,.007);if(detail) continue;
        for(const [h,r] of [[.86,.045],[.74,.035],[.3,.035],[.2,.05],[.06,.04]] as const) { const v=w1*.93-r;wire(g,arc(c+k*v,lo+(hi-lo)*h,r,0,k*Math.PI*1.5,5),0,.007); } } }
    if(!detail) { const w1=(b-a)/2;for(const k of [-1,1]) wire(g,[[m+k*w1*.9,hi+.02],[m+k*w1*.82,hi+.07],[m+k*w1*.6,hi+.05],[m+k*w1*.35,hi+.03],[m+k*w1*.12,hi+.1],[m,hi+.11]],0,.008); } }
};
/** A wall of glass in a thin frame, before the wall or along a slant. */
export const glazed=(f:Wall,a:number,b:number,y0:number,y1:number,at:number,n:number,detail:number,frame='white',bar=.66,pane='glass')=>{
  f.kit.material=pane;f.panel(a,b,y0,y1,at);f.kit.quad(f.at(b,y0,at),f.at(a,y0,at),f.at(a,y1,at),f.at(b,y1,at),f.out.clone().negate());if(detail>1) return;const q=(t:number)=>a+(b-a)*t/n;
  box(f,frame,...Array.from({length:n+1},(_,i)=>[Math.max(a,q(i)-.03),Math.min(b,q(i)+.03),y0,y1,at,at+.04] as const),[a,b,y0,y0+.05,at,at+.04],[a,b,y1-.05,y1,at,at+.04],[a,b,y0+(y1-y0)*bar-.025,y0+(y1-y0)*bar+.025,at,at+.04]);
};
/** Ribs across a coloured field. */
export const ribbed=(f:Wall,paint:string,a:number,b:number,y0:number,y1:number,by:number,detail:number)=>{ box(f,paint,[a,b,y0,y1,0,by]);if(detail) return;f.kit.material='limeDark';for(let h=y0+.13;h<y1-.04;h+=.13) f.panel(a,b,h-.012,h+.012,by+.004); };

// ---- the three long blocks of the north side: 534, 544, 549
type Half={ panels:[string,string]; /** loggias closed with glass: storey from above, side */ closed?:readonly (readonly [0|1,'left'|'right'])[]; blinds:readonly number[] };
type Block={ k:number; /** storeys with windows, from above */ levels:readonly [number,number,number,number]; halves:readonly [Half,Half]; ribbed:boolean; lattice:'blocks'|'laths'; door:number; street:readonly [number,number]; len:readonly [number,number]; /** lights of the stairs in the end walls: height over the floor, the colour over them, a slab before it */ stairs:readonly [number,string,boolean]; glass:readonly Span[]; line:readonly (readonly Place[])[]; solid?:readonly (readonly Place[])[]; floors:number[] };
const OUT=1.15, CUT=1.1;
/** Where things stand in a half of the block, counted from its two ends. */
const parts=(h:House,j:0|1)=>{ const W=h.outline ? length(h,0)/2 : 0,l=j*W+(j ? .15 : .4),r=(j+1)*W-(j ? .4 : .15);
  return {l,r,c:(l+r)/2,lo:l+5.75,hi:r-5.75,panels:[[l,l+1.35],[r-1.35,r]] as readonly Span[],narrow:[[l+1.42,l+2.85],[r-2.85,r-1.42]] as readonly Span[],wide:[[l+3.3,l+5.3],[r-5.3,r-3.3]] as readonly Span[],pipes:[l+5.5,r-5.5],deep:[[l,l+2.85],[r-2.85,r]] as readonly Span[]}; };
const block=(h:House,{k,levels,halves,ribbed:lined,lattice,door,street,len,stairs:[sill,tone,slabs],glass,line,solid=[],floors:given}:Block):Sheet=>{
  const [t3,t2,t1,t0]=levels.map(v=>v+k),L=length(h,0),two=[0,1] as const;
  // The doors stand half a storey up: for the wall the storey under them ends over their heads, so that no strip of it crosses them.
  const n=given.length,lift=t1+1.14-given.slice(0,n-3).reduce((a,b)=>a+b,0),floors=given.map((v,i)=>i===n-4 ? v+lift : i===n-3 ? v-lift : v);
  const mid=(s:Span)=>(s[0]+s[1])/2,half=(s:Span)=>(s[1]-s[0])/2;
  const rows:Hole[][]=floors.map(()=>[]);
  for(const j of two) { const p=parts(h,j),b=halves[j].blinds;let i=0;const drop=()=>b[i++%b.length];
    for(const [s,t] of [[n-1,t3],[n-2,t2]] as const) {
      rows[s].push(...[p.narrow[0],p.wide[0],p.wide[1],p.narrow[1]].map(q=>blind(mid(q),half(q),t+1.02,t+2.16,drop(),{grid:[half(q)>.8 ? 3 : 2,1]})));
      // Behind the loggia: to each flat a door to it and a small light.
      rows[s].push(roll(p.c-2.25,.6,t+.05,t+2.15,drop(),{pane:'casement',grid:[2,2]}),roll(p.c+2.25,.6,t+.05,t+2.15,drop(),{pane:'casement',grid:[2,2]}));
    }
    for(const [s,t] of [[n-3,t1],[n-4,t0]] as const) { rows[s].push(...p.wide.map(q=>blind(mid(q),half(q),t+1.18,t+2.3,drop(),{grid:[3,1]})),...p.deep.map(q=>niche(mid(q),half(q),t+(s===n-3 ? 1.16 : 1.03),t+2.85,1.1))); }
    // Two doors side by side under the loggia, one to each stair hand.
    rows[n-4].push(...[-.72,.72].map(u=>niche(p.c+u,.44,Math.max(door+k,t1-1.3),t1+1,.3)));
  }
  // In both end walls a strip stands back from eaves to ground, 6.5 m from the front: in it one wide low light of the stairs to each storey.
  const strip1=(e:number)=>e===1 ? 6.5 : length(h,e)-6.5,foot=given.map((_,i)=>given.slice(0,i).reduce((a,b)=>a+b,0)),bare=(e:number,a:number)=>a+sill>ground(h,e,strip1(e),length(h,e))+.3;
  const ends=(e:number):Hole[][]=>foot.map(a=>bare(e,a) ? [w(strip1(e),.9,a+sill,a+sill+.6,{grid:[2,1],frame:'limeGrey'})] : []);
  const back=two.flatMap(j=>[1.7,4.9,7.6,9.8,12,14.7,17.9].map(u=>[j*L/2+u*L/39,u===9.8 ? .55 : .78] as const));
  const sorted=(q:Hole[][])=>{ const all=q.flat();let y=0;return floors.map(v=>{ const a=y;y+=v;return all.filter(o=>o.y1<=y-.02 && o.y0>=a-.02); }); };
  return {floors,rows:{0:rows,1:sorted(ends(1)),2:sorted(unseen(h,2,given,back)),3:sorted(ends(3))},look:{wall:'limeOld',band:'limeOld',wide:0},
    draw:({wall,y,detail})=>{ const f=wall(0),{kit}=f,W='limeOld',Y=(v:number)=>y+k+v;
      for(const j of two) { const p=parts(h,j),{lo,hi,c}=p,own=halves[j];
        // Coloured fields at both ends of the half, a white string between the storeys.
        for(const [i,s] of p.panels.entries()) for(const t of [t3,t2]) { if(lined) ribbed(f,own.panels[i],s[0],s[1],y+t+.1,y+t+2.72,.05,detail);else box(f,own.panels[i],[s[0],s[1],y+t+.1,y+t+2.72,0,.03]); }
        // The windows lie in one band from end to end: a thin lintel and a sill, over and under the lines of the floors.
        for(const s of [[p.narrow[0][0],p.wide[0][1]],[p.wide[1][0],p.narrow[1][1]]] as const) for(const t of [t3,t2]) box(f,'limeAsh',[s[0]-.05,s[1]+.05,y+t+.94,y+t+1.01,0,.09],[s[0]-.05,s[1]+.05,y+t+2.18,y+t+2.25,0,.07],[s[0]-.05,s[1]+.05,y+t+.02,y+t+.08,0,.04]);
        for(const s of p.wide) for(const t of [t1,t0]) box(f,'limeAsh',[s[0]-.05,s[1]+.05,y+t+1.1,y+t+1.17,0,.09],[s[0]-.05,s[1]+.05,y+t+2.32,y+t+2.39,0,.07],[s[0]-.05,s[1]+.05,y+t,y+t+.07,0,.04]);
        for(const u of p.pipes) pipe(f,'limeGrey',u,y+t0,y+t3+2.75);
        // Deep loggias low down at the ends, their guards partly of bars.
        for(const [i,s] of p.deep.entries()) for(const t of [t1,t0]) { const B=behind(detail,1.07);box(f,'limeCream',[s[0],s[1],y+t+1.03,y+t+2.93,B-.03,B]);light(f,i ? s[1]-1.95 : s[0]+1.95,.6,y+t+1.12,y+t+2.2,B,detail,{drop:i ? .8 : .5,cross:1});light(f,i ? s[1]-.7 : s[0]+.7,.38,y+t+2.15,y+t+2.6,B,detail,{cross:1});
          const [a,b]=i ? [s[1]-1.15,s[1]] : [s[0],s[0]+1.15];if(detail<2) { box(f,'limeSmoke',[a,b,y+t+.14,y+t+.98,0,.012]);rail(f,a,b,y+t+.14,y+t+1.02,.035,detail,'ironWhite',.13); } }
        // The loggias stand out in front on a plan with cut corners; laths or pierced blocks hide their middle.
        const inner:Plan=[spot(f,lo),spot(f,lo+CUT),spot(f,hi-CUT),spot(f,hi)],outer:Plan=[spot(f,lo,.03),spot(f,lo+CUT,OUT),spot(f,hi-CUT,OUT),spot(f,hi,.03)];
        for(const t of [t3,t2]) { const top=t+2.72;kit.material=W;strip(kit,inner,outer,y+t-.16,y+t+.06);
          free(f,W,[lo+CUT,hi-CUT,y+t+.06,y+t+.92,OUT-.1,OUT]);box(f,W,[c-.07,c+.07,y+t+.06,y+top,0,OUT-.1]);
          for(const s of [-1,1]) { const [a,b]=s<0 ? [c-1.36,c-.05] : [c+.05,c+1.36],at=OUT-.05,y0=y+t+.92,y1=y+top;free(f,'white',[a,a+.05,y0,y1,at-.03,at+.03],[b-.05,b,y0,y1,at-.03,at+.03]);
            if(lattice==='laths') crossed(f,a+.05,b-.05,y0,y1,at,detail,'latticeRust');else pierced(f,a+.05,b-.05,y0,y1,at,detail,'limeAsh',.17,.07); }
          for(const s of ['left','right'] as const) { const g=s==='left' ? along(f,spot(f,lo,.03),spot(f,lo+CUT,OUT)) : along(f,spot(f,hi-CUT,OUT),spot(f,hi,.03)),shut=own.closed?.some(([i,q])=>q===s && (i ? t2 : t3)===t);
            g.kit.material=W;free(g,W,[0,g.l,y+t+.06,y+t+.26,-.08,0]);
            if(shut) { const [a,b]=s==='left' ? [lo+CUT,c-1.36] : [c+1.36,hi-CUT];glazed(f,a,b,y+t+.92,y+top,OUT-.05,2,detail);glazed(g,0,g.l,y+t+.26,y+top,-.04,2,detail);if(detail<2) { const p=s==='left' ? lo+CUT : hi-CUT;free(f,'white',[p-.05,p+.05,y+t+.06,y+top,OUT-.11,OUT+.01]); } }
            else rail(g,.02,g.l-.02,y+t+.26,y+t+.96,-.04,detail,'ironWhite',.13); } }
        kit.material=W;strip(kit,inner,outer,y+t3+2.7,y+t3+2.95);
        // Below them glass blocks over the two doors, a pillar between that spreads under the slab.
        for(const s of [-1,1]) for(const [a,b] of glass) { const [u0,u1]=s<0 ? [c-1.95,c-.2] : [c+.2,c+1.95];f.kit.material='limeSmoke';f.panel(u0,u1,Y(a),Y(b),.01);if(detail<2) { f.kit.material='glass';const nu=8,ny=Math.max(2,Math.round((b-a)/.22));for(let i=0;i<nu;i++) for(let q=0;q<ny;q++) f.panel(u0+(u1-u0)*(i+.12)/nu,u0+(u1-u0)*(i+.88)/nu,Y(a+(b-a)*(q+.12)/ny),Y(a+(b-a)*(q+.88)/ny),.014); } }
        box(f,W,[c-.17,c+.17,Y(door),y+t2-.16,0,.12],[c-.3,c+.3,y+t2-.42,y+t2-.16,0,.55]);
        for(const s of [-1,1]) { const u=c+s*.72,y0=Math.max(Y(door),y+t1-1.3),y1=y+t1+1,m=s<0 ? 'slateDark' : j ? 'slateDark' : 'doorRed';const B=behind(detail,.27);kit.material='glass';f.panel(u-.44,u+.44,y0,y1,B);box(f,m,[u-.44,u-.35,y0,y1,B,B+.07],[u+.35,u+.44,y0,y1,B,B+.07],[u-.44,u+.44,y1-.1,y1,B,B+.07],[u-.44,u+.44,y0,y0+.22,B,B+.07],...(detail<2 ? [.85,1.45].map(v=>[u-.35,u+.35,y0+v,y0+v+.07,B,B+.06] as const) : [])); }
        // A landing along the whole loggia, from it the bridge to the street.
        const a=c-1.65,b=c+1.65,deep=1.5,s0=Y(door);box(f,'concrete',[lo,hi,s0-.3,s0,0,deep]);kit.material='limeTerra';kit.quad(f.at(lo,s0+.01,0),f.at(hi,s0+.01,0),f.at(hi,s0+.01,deep),f.at(lo,s0+.01,deep),up(f));
        for(const [u0,u1] of [[lo,a],[b,hi]] as const) { free(f,W,[u0,u1,s0,s0+.92,deep-.1,deep]); }for(const u of [lo,hi-.1]) slab(f,u,u+.1,s0,s0+.92,0,deep);
        bridge(f,a,b,len[j],s0,Y(street[j]),detail,{deck:'limeTerra',lane:'limeGrey',from:deep});kit.material='concrete';slab(f,c-.2,c+.2,s0-3.6,s0-.3,len[j]*.5,len[j]*.5+.35);
      }
      for(const e of [1,3]) { const q=wall(e),l=q.l,u=strip1(e),top=h.lidar!.eaves-.2,low=y+Math.min(ground(h,e,0,l),ground(h,e,l,l))-.4;box(q,W,[0,u-1.08,low,top,0,.1],[u+1.08,l,low,top,0,.1]);pipe(q,'limeGrey',e===1 ? u-1.24 : u+1.24,low,top);
        let from=low;for(const a of foot) { if(!bare(e,a)) continue;const s=y+a+sill,last=a===foot.at(-1);if(slabs) { box(q,tone,[u-1.08,u+1.08,from,s-.03,0,.02]);from=s+(last ? .62 : .92);if(!last) box(q,W,[u-1.08,u+1.08,s+.6,s+.92,0,.16]); }else box(q,tone,[u-.98,u+.98,s+.62,Math.min(top-.1,s+1.06),0,.07]); }if(slabs && from<top) box(q,tone,[u-1.08,u+1.08,from,top,0,.02]); }
      // The joint of the two halves, white ends, the eaves all round.
      for(const e of [0,1,2,3]) { const q=wall(e),l=q.l;eave(q,e===0 || e===2 ? h.lidar!.eaves-(e ? .45 : 0)-.16 : h.lidar!.eaves-.2,{a:-.5,b:l+.5,out:.5,board:'limeOld',gutter:'limeGrey'}); }
      for(const q of line) fence(f,q.map(([x,z,v])=>[x,z,Y(v)] as const),detail);for(const q of solid) fence(f,q.map(([x,z,v])=>[x,z,Y(v)] as const),detail,{wall:1.3,top:0,foot:'limeCream',stone:'limeGrey'}); }};
};

// ---- 2156 and 2060: a grid of slabs and piers, behind it open walks with the lights of the flats
type Grid={ k:number; edge:number; floors:number[]; /** levels of the three upper storeys */ levels:readonly [number,number,number]; low:number; cells:readonly Span[]; hall:Span; lights:readonly (readonly [u:number,half:number,tall?:true])[]; closed:readonly (readonly [cell:number,level:0|1|2,pane:string,frame:string])[]; drops:readonly number[]; way:readonly [number,number,number,number,number]; rest:readonly (readonly [number,readonly (readonly [number,number])[]])[]; line:readonly (readonly Place[])[]; solid?:readonly (readonly Place[])[] };
const DEEP=1.35;
const gridFront=(h:House,{k,edge,floors,levels,low,cells,hall,lights,closed,drops,way,rest,line,solid=[]}:Grid):Sheet=>{
  const n=floors.length,at=levels.map(v=>v+k),mid=(s:Span)=>(s[0]+s[1])/2,half=(s:Span)=>(s[1]-s[0])/2,end=(i:number)=>i===0 || i===cells.length-1;
  const cell=(i:number,t:number):Span=>t===0 && i===1 ? [cells[1][0],hall[0]-.25] : t===0 && i===2 ? [hall[1]+.25,cells[2][1]] : cells[i];
  const head=(t:number)=>at[t]+(t===2 ? 2.7 : 2.95);
  const rows:Hole[][]=floors.map(()=>[]);
  for(const t of [0,1,2] as const) rows[n-3+t].push(...cells.map((_,i)=>{ const s=cell(i,t);return niche(mid(s),half(s),at[t]+(end(i) ? .75 : .3),head(t),DEEP); }));
  rows[n-4].push(...([[cells[0][0],hall[0]-.25],[hall[1]+.25,cells[3][1]]] as const).map(s=>niche(mid(s),half(s),low+1.15+k,low+2.95+k,DEEP)));
  return {floors,rows:{[edge]:rows,...Object.fromEntries(rest.map(([e,us])=>[e,unseen(h,e,floors,us)]))},look:{wall:'limeFaint',band:'limeFaint',wide:0},
    draw:({wall,y,detail})=>{ const f=wall(edge),{kit}=f,W='limeFaint',Y=(v:number)=>y+k+v;
      let i=0;const drop=()=>drops[i++%drops.length],B=behind(detail,DEEP-.03),H=.02;
      for(const t of [0,1,2] as const) { const l=y+at[t],h1=y+head(t);
        for(const [q] of cells.entries()) { const s=cell(q,t),shut=closed.find(([c,v])=>c===q && v===t);
          if(shut) { glazed(f,s[0],s[1],l+.75,h1,behind(detail,.06),Math.max(2,Math.round((s[1]-s[0])/1)),detail,shut[3],.64,shut[2]); }
          else { box(f,'limeCream',[s[0],s[1],l-.05,h1,B-.03,B]);for(const [u,a,tall] of lights) if(u-a>s[0] && u+a<s[1]) light(f,u,a,l+(tall ? .1 : 1),l+2.15,B,detail,{drop:drop(),cross:tall ? 2 : 1}); }
          // The outer cells have a breast of plaster over a pierced band in the slab, the others bars.
          if(end(q)) { box(f,W,[s[0],s[1],l+.3,l+.75,0,.03]);box(f,'dark',[s[0]+.03,s[1]-.03,l-.2,l+.26,0,.008]);crossed(f,s[0]+.03,s[1]-.03,l-.2,l+.26,.03,detail,'limeOld',.16,.018);box(f,W,[s[0],s[1],l+.26,l+.32,0,.05],[s[0],s[1],l-.26,l-.2,0,.05]); }
          else if(!shut) rail(f,s[0]+.02,s[1]-.02,l+.32,l+.98,detail ? .16 : -.08,detail,'ironWhite',.15);else box(f,W,[s[0],s[1],l+.3,l+.75,0,.02]); }
        box(f,W,[0,f.l,l-.3,l-.24,0,.05]); }
      // The way in: a white wall with one leaf of iron and glass, glass blocks over it.
      const [a,b]=hall,c=(a+b)/2,s0=Y(low+1.95);box(f,'limeOld',[a,b,s0,y+head(0),0,H],[a,a+.16,s0,y+head(0),H,.3],[b-.16,b,s0,y+head(0),H,.3],[a,b,y+head(0),y+head(0)+.1,0,.3]);kit.material='limeSmoke';f.panel(c-.6,c+.6,Y(levels[0]+1.35),Y(levels[0]+2.35),H+.01);if(detail<2) { kit.material='glass';for(let p=0;p<6;p++) for(let q=0;q<5;q++) f.panel(c-.6+.2*p+.025,c-.6+.2*p+.175,Y(levels[0]+1.35+.2*q+.025),Y(levels[0]+1.35+.2*q+.175),H+.015); }
      box(f,'limeOld',[a,b,Y(levels[0]+1.14),Y(levels[0]+1.28),H,.1]);kit.material='glass';f.panel(c-.5,c+.5,s0+.05,s0+2.3,H+.02);box(f,'doorGreen',[c-.5,c-.4,s0,s0+2.35,H+.01,H+.07],[c+.4,c+.5,s0,s0+2.35,H+.01,H+.07],[c-.5,c+.5,s0+2.25,s0+2.35,H+.01,H+.07],...(detail<2 ? [0,.55,1.15,1.7].map(v=>[c-.4,c+.4,s0+v,s0+v+.12,H+.01,H+.06] as const) : []));
      // The storey under the street: its lights lie in one long shade.
      for(const s of [[cells[0][0],a-.25],[b+.25,cells[3][1]]] as const) { box(f,'limeCream',[s[0],s[1],Y(low+1.15),Y(low+2.95),B-.03,B]);for(const [u,g] of lights) if(g>.5 && u-g>s[0] && u+g<s[1]) light(f,u,g,Y(low+1.25),Y(low+2.2),B,detail,{drop:.75,cross:1}); }
      const [u0,u1,len,y0,y1]=way;bridge(f,u0,u1,len,Y(y0),Y(y1),detail,{deck:'limeTerra',iron:'doorGreen'});kit.material='concrete';for(const u of [u0-.55,u1+.05]) slab(f,u,u+.5,Y(y1)-.4,Y(y1)+1.25,len-.5,len);
      eave(f,y+k+levels[2]+2.95+.05,{a:-.1,b:f.l+.1,out:.3,board:'limeFaint',gutter:'limeGrey'});
      for(const [e] of rest) if(length(h,e)>6) eave(wall(e),h.lidar!.eaves-.35,{out:.45,board:'timberWorn',gutter:'limeGrey'});
      for(const q of line) fence(f,q.map(([x,z,v])=>[x,z,Y(v)] as const),detail,{wall:.7,top:1.6,stone:'doorGreen',bars:'doorGreen',foot:'limeGrey',post:2.2});for(const q of solid) fence(f,q.map(([x,z,v])=>[x,z,Y(v)] as const),detail,{wall:1.15,top:0,foot:'limeCream',stone:'limeGrey'}); }};
};

/** Stones set one over another at a corner, long and short. */
const quoins=(f:Wall,a:number,b:number,y0:number,y1:number,detail:number,stone='stoneBuff')=>{ box(f,stone,[a,b,y0,y1,0,.04]);if(detail) return;f.kit.material='limeDark';for(let h=y0+.34;h<y1-.1;h+=.34) f.panel(a,b,h-.01,h+.01,.045); };
/** A frame of pale stone round a light, its sill wider. */
const stones=(f:Wall,us:readonly (readonly [number,number])[],y0:number,y1:number,stone:string,t=.14)=>{ for(const [u,half] of us) box(f,stone,[u-half-t,u+half+t,y1,y1+t,0,.06],[u-half-t-.03,u+half+t+.03,y0-t,y0,0,.11],[u-half-t,u-half,y0,y1,0,.06],[u+half,u+half+t,y0,y1,0,.06]); };
/** One slab of a corner balcony: before the wall that stands back and a little way along the wall beside it, its inner end cut on the slant. */
const wing=(f:Wall,a:number,b:number,c:number,y:number,detail:number,back:number,right:boolean)=>{
  const out=.5,m=right ? f.l : 0,q=(u:number)=>right ? m-u : u,inner:Plan=[spot(f,q(a),-back),spot(f,q(b),-back),spot(f,q(b),0),spot(f,q(c),0)],outer:Plan=[spot(f,q(a),out),spot(f,q(b),out),spot(f,q(b+.05),out),spot(f,q(c),.02)];
  f.kit.material='limeAsh';strip(f.kit,inner,outer,y-.18,y);const edge:Plan=[spot(f,q(a),-back),spot(f,q(a),out-.05),spot(f,q(b),out-.05),spot(f,q(c),.02)],line=right ? [...edge].reverse() as Plan : edge;
  for(let i=0;i+1<line.length;i++) { const g=along(f,line[i],line[i+1]);rail(g,.01,g.l-.01,y,y+.95,-.02,detail,'iron',.13);if(!detail) { g.kit.material='iron';for(let u=.2;u<g.l-.15;u+=.4) for(const s of [-1,1]) g.kit.quad(g.at(u-s*.1,y+.3,-.01),g.at(u-s*.1+.02,y+.3,-.01),g.at(u+s*.1+.02,y+.72,-.01),g.at(u+s*.1,y+.72,-.01),g.out); } }
};

/** The two doors of 972, by their middles; the stone facing round them, the stairs and the gates keep the same axis. */
const DOOR972=[4.96,7.5] as const;
/** The five garages of 4213, by their middles. */
const DOORS=[2.65,5.7,8.7,11.7,14.55] as const;

const sheets:Record<number,(h:House)=>Sheet>={
  // ---- north side, from the east
  // 1292. White, over every light a field of jade; before the balconies walls with three slots that hide half of each.
  1313666771:h=>{ const k=LOWER569[h.seed],floors=[3.05,3,3.05,3.05,3.1,3.02],L=[10.2,7.1,4.05,1].map(v=>v+k),J='panelJade';
    const lit=[[1.8,.7],[8.02,.72],[14.57,.28],[17.1,.75]] as const,doors=[[4.75,1.05],[11.35,1.05]] as const,flats=[[3.1,6.8],[9.05,12.8]] as const,drops=[.45,.3,1,.4,.95,.6,.2,1,.75];
    let i=0;const drop=()=>drops[i++%drops.length],row=(t:number)=>[...lit.filter(([u])=>u!==8.02 || t>L[2]).map(([u,a])=>blind(u,a,t+.95,t+2.65,Math.min(1,.42+drop()*.5),{grid:[a<.5 ? 1 : 2,1]})),...doors.map(([u,a])=>roll(u,a,t+.04,t+2.65,Math.min(1,.27+drop()*.6),{pane:'casement',grid:[3,1]}))];
    const rows=[[],[],row(L[3]),[...row(L[2])],row(L[1]),row(L[0])];
    return {floors,rows:{0:rows,1:floors.map(()=>[]),2:unseen(h,2,floors,[[2.2,.7]]),3:floors.map(()=>[]),4:unseen(h,4,floors,[[1.5,.7],[4.2,.6],[7.4,.6],[10.1,.7]]),5:floors.map(()=>[]),6:unseen(h,6,floors,[[1.65,.7]]),7:floors.map(()=>[])},look:{wall:'limeOld',band:'limeOld',wide:0},
      draw:({wall,y,detail})=>{ const f=wall(0),l=f.l,W='limeOld',Y=(v:number)=>y+k+v;
        for(const t of L) { for(const [u,a] of lit) if(u!==8.02 || t>L[2]) { box(f,J,[u-a,u+a,y+t+1.95,y+t+2.67,0,.05]);box(f,W,[u-a-.06,u+a+.06,y+t+.88,y+t+.95,0,.08]); }
          for(const [u,a] of doors) box(f,J,[u-a,u+a,y+t+2.05,y+t+2.67,0,.05]);box(f,'limeAsh',[0,l,y+t+.02,y+t+.07,0,.03]);
          for(const [a,b] of flats) { const c=b-1.68;box(f,W,[a,b,y+t-.14,y+t,0,1.02]);rail(f,a+.02,c,y+t+.06,y+t+.95,.97,detail,'ironWhite',.13);f.kit.material=W;for(const v of [.3,.62]) rail(along(f,spot(f,a,.05),spot(f,a,.97)),0,.92,y+t+.06,y+t+.95-v*0,0,detail,'ironWhite',.15);
            // The wall before the other half: three slots, the middle one longer.
            const s=[[.36,.62,1.5],[.78,.34,1.95],[1.2,.62,1.5]] as const,g=f,dd=[.9,1.02] as const;let from=c;for(const [u,y0,y1] of s) { free(g,W,[from,c+u-.05,y+t-.14,y+t+2.4,...dd],[c+u-.05,c+u+.05,y+t-.14,y+t+y0,...dd],[c+u-.05,c+u+.05,y+t+y1,y+t+2.4,...dd]);from=c+u+.05; }free(g,W,[from,b,y+t-.14,y+t+2.4,...dd]);free(g,W,[b-.1,b,y+t,y+t+2.4,0,.9]); } }
        // Over the door a light of its own, a thin canopy; the bridge with breast walls.
        light(f,8.02,.66,Y(3.35),Y(5.5),.01,detail,{cross:3});border(f,8.02,.74,Y(3.3),Y(5.58),'limeAsh',.08);light(f,8.02,.68,Y(5.7),Y(6.55),0,detail,{cross:1});box(f,W,[7.1,8.95,Y(5.58),Y(5.68),0,.7]);bridge(f,6.95,9.05,10.2,Y(3.3),Y(3.1),detail,{deck:'limeCream',stone:'limeOld',solid:.75});
        pipe(f,'limeGrey',l-.15,Y(-.5),Y(13.1));pipe(f,'limeGrey',.15,Y(-.5),Y(13.1));eave(f,h.lidar!.eaves-.14,{out:.5,board:'limeOld',gutter:'limeGrey'});
        const q=(...p:Place[])=>p.map(([x,z,v])=>[x,z,Y(v)] as const);
        // The white wall to the street is pierced under its coping.
        for(const line of [q([243.6,-556.6,3.05],[249.2,-553.4,3]),q([251.3,-552.2,2.95],[260.6,-546.6,2.9],[266.4,-543,2.9])]) fence(f,line,detail,{wall:1.05,top:1.5,foot:'limeOld',stone:'limeOld',bars:'limeOld',post:1.1}); }}; },
  // 1388. Cream with bands of brick, red fields over the doors of its little balconies; the stairs in the middle behind wide lights.
  1019539964:h=>{ const k=LOWER569[h.seed],floors=[3.1,3.1,2.02,4.13,3.06,3.33],L=[10.46,7.4,4.33,1.25].map(v=>v+k),R='terracottaBrown',axes=[[1.8,.72],[4.22,.84],[13.68,.84],[16.3,.82]] as const,drops=[1,.8,.06,.05,1,.25,.75,.7,.9,.85,.28,.3];
    const row=(t:number,i:number)=>axes.map(([u,a],j)=>roll(u,a,t+.05,t+2.1,drops[(i*4+j)%12],{pane:'casement',grid:[2,1],frame:'timberDark'}));
    return {floors,rows:{0:[[],[],axes.map(([u,a])=>roll(u,a,L[3]+.92,L[3]+1.88,.6,{pane:'casement',grid:[2,1]})),[...row(L[2],2),niche(9,.95,3.31+k,5.6+k,.15)],[...row(L[1],1),w(9,.97,L[1]+.02,8.82+k,{grid:[3,1],frame:'limeLemon'})],[...row(L[0],0),w(9,.97,L[0]+.02,11.88+k,{grid:[3,1],frame:'limeLemon'})]],
        1:floors.map(()=>[]),2:unseen(h,2,floors,[[2.2,.75],[5,.75],[7.9,.5],[10.8,.5],[13.7,.75],[16.5,.75]],.85,1.1),3:unseen(h,3,floors,[[7,.45]],1,.8,{grid:[1,1]})},look:{wall:'limeCream',band:'limeCream',wide:0,frame:'timberDark'},
      draw:({wall,y,detail})=>{ const f=wall(0),l=f.l,Y=(v:number)=>y+k+v,B='brickRose';
        for(const [i,t] of L.entries()) { const next=i ? L[i-1]-.18 : 13.6+k;for(const [u,a] of axes) box(f,R,[u-a,u+a,y+t+2.12,y+next,0,.03]);if(i>2) continue;
          // Bands of brick at the floors, broken by the balconies and the stairs.
          for(const [a,b] of [[0,.8],[5.45,8.03],[9.97,12.5],[17.6,l]] as const) box(f,B,[a,b,y+t-.2,y+t+.16,0,.03]);
          for(const [u,a] of axes) { const s=[u-a-.28,u+a+.3] as const;box(f,'limeAsh',[s[0],s[1],y+t-.14,y+t,0,.92]);rail(f,s[0]+.02,s[1]-.02,y+t+.06,y+t+.98,.88,detail,'ironWhite',.12);for(const e of [s[0]+.03,s[1]-.03]) rail(along(f,spot(f,e,e<u ? .03 : .88),spot(f,e,e<u ? .88 : .03)),0,.85,y+t+.06,y+t+.98,0,detail,'ironWhite',.14); } }
        for(const v of [6.2,9.3]) box(f,B,[8,10,Y(v),Y(v+.4),0,.03]);box(f,B,[0,l,Y(13.25),Y(13.62),0,.02]);
        light(f,9,.93,Y(3.3),Y(5.58),behind(detail,.15),detail,{frame:'limeLemon',cross:2});bridge(f,7.55,10.25,10.3,Y(3.25),Y(3.2),detail,{deck:'limeSmoke',solid:.72});box(f,'limeAsh',[7.9,10.1,Y(5.68),Y(5.78),0,.6]);
        for(const e of [0,2]) eave(wall(e),h.lidar!.eaves-(e ? .75 : .14),{out:.55,board:'brickRed',gutter:'limeGrey'});pipe(f,'limeDark',l-.35,Y(-.3),Y(13.4));
        const q=(...p:Place[])=>p.map(([x,z,v])=>[x,z,Y(v)] as const);for(const line of [q([224.6,-565.4,3.4],[232.4,-561.9,3.3]),q([235.1,-560.6,3.3],[243.4,-556.7,3.3])]) fence(f,line,detail,{wall:1.05,top:0,foot:'limeSmoke',stone:'concrete'}); }}; },
  // 534. Lagoon tiles at the ends of each half, pierced white blocks before the loggias.
  1181230631:h=>block(h,{k:LOWER569[h.seed],floors:[3,3,3,3,2.95,3,3.24],levels:[11.7,8.75,5.75,2.75],ribbed:false,lattice:'blocks',halves:[{panels:['mosaicLagoon','mosaicLagoon'],blinds:[.1,.75,.9,.85,.3,.6,.05,.05,1,.5,.6,.2]},{panels:['mosaicLagoon','mosaicLagoon'],closed:[[0,'left'],[0,'right'],[1,'left'],[1,'right']],blinds:[.55,1,1,.95,.5,.5,1,.2,.9,.45,.5,.5]}],door:4.5,street:[4.15,4.3],len:[10.6,11.3],stairs:[1.85,'limeFaint',false],glass:[[7.15,8.55]],
    line:[[[165.3,-573.3,3.75],[171.9,-573.5,3.8],[183.9,-573.2,3.9]]],solid:[[[187.6,-572.8,4.05],[203.3,-570.3,4.3]],[[206.9,-569.6,4.35],[220.3,-565.8,4.5]]]}),
  // 544. Ribbed fields of green, moss and ash, rusty laths before the loggias.
  713158503:h=>block(h,{k:LOWER569[h.seed],floors:[3,3,3,3.05,3.05,3.05,3.53],levels:[11.75,8.7,5.65,2.6],ribbed:true,lattice:'laths',halves:[{panels:['mosaicLagoon','ribMoss'],closed:[[0,'right']],blinds:[.95,.15,.15,.65,.3,.35,1,.95,1,.25,.5,.6]},{panels:['ribAsh','ribGreen'],closed:[[0,'right']],blinds:[.25,.95,.9,.9,.5,.5,1,.95,.95,.95,.4,.6]}],door:4.2,street:[3.9,4.05],len:[11.2,11.8],stairs:[1.95,'limeCream',true],glass:[[7.6,8.4],[6.85,7.2]],
    line:[[[119.4,-569.1,3.7],[132.6,-570.2,3.75]],[[136.2,-570.5,3.8],[146.5,-571.4,3.95],[151.3,-571.8,4]],[[154.9,-572.2,4.05],[161.4,-573,4.1],[165.3,-573.3,4.15]]]}),
  // 549. Fields of clay and ochre, rusty laths.
  386257218:h=>block(h,{k:LOWER569[h.seed],floors:[3,3,3,3,3.02,3.03,3.47],levels:[11.65,8.62,5.6,2.6],ribbed:true,lattice:'laths',halves:[{panels:['ribClay','ribClay'],blinds:[.9,.25,.95,.95,.4,.4,.2,.2,.9,1,.5,.5]},{panels:['ribOchre','ribClay'],blinds:[.1,1,.25,.6,.4,.4,1,.5,.65,.2,.5,.5]}],door:4.3,street:[3.6,3.85],len:[10.9,11.1],stairs:[1.75,'limeTan',false],glass:[[7.05,8.4]],
    line:[[[70.7,-563.7,3.4],[80.4,-565.2,3.5]],[[84,-565.5,3.55],[99.6,-566.8,3.75]],[[103.2,-567.1,3.8],[119.4,-569.1,3.95]]]}),
  // 2156 and 2060.
  1744300610:h=>gridFront(h,{k:LOWER569[h.seed],edge:0,floors:[3.25,3.2,3.2,3.2,3.2,2.75],levels:[5.65,8.85,12.05],low:2.45,cells:[[.15,3],[3.3,7.5],[7.75,12],[12.3,15.5]],hall:[6.85,8.65],lights:[[1.65,.72],[4.85,.75,true],[6.2,.36],[9.3,.38],[10.6,.7,true],[14.05,.7]],closed:[],drops:[.5,1,.15,.7,.05,.1,.1,.3,.1,.1,1,.3,1,1,.15,1,.1,1],way:[6.6,8.95,10,3.9,3.8],
    rest:[[1,[[3.2,.6]]],[2,[]],[3,[[2.2,.6]]],[4,[[2.1,.6]]],[5,[]],[6,[[1.7,.7],[4.4,.6],[7.2,.6],[9.8,.7]]]],line:[[[52.4,-558.2,3.7],[60.4,-560.1,3.75],[62.3,-560.85,3.77]],[[65.4,-562.2,3.82],[70.7,-563.7,3.9]]]}),
  1389174517:h=>gridFront(h,{k:0,edge:2,floors:[3.95,3.2,3.2,3.2,3.2,2.76],levels:[10.35,13.55,16.75],low:7.15,cells:[[.15,3.1],[3.35,7.35],[7.6,12.45],[12.7,15.5]],hall:[6.5,8.4],lights:[[1.65,.75],[4.45,.72,true],[5.85,.34],[8.35,.3],[10.6,.34],[11.75,.55,true],[14.2,.7]],closed:[[0,2,'limeIce','ironWhite'],[3,2,'limeIce','timberWorn'],[3,1,'glass','timberDark'],[2,0,'ribOchre','ironWhite']],drops:[1,1,1,.3,.05,.1,.9,1,.6,.3,.05,1,.9,1],way:[6.35,8.6,9.9,8.5,8.3],
    rest:[[0,[[2,.7],[5,.6],[7.8,.5],[10.6,.6],[13.6,.7]]],[1,[[6.2,.45]]]],line:[[[49.6,-556.85,8.3],[52.4,-558.2,8.4]]],solid:[[[41.6,-553.5,8.05],[44,-554.5,8.15],[47.3,-555.75,8.25]]]}),
  // 7278. A white store by the street with a grey shutter, a slab over it; 5073 behind it goes down to the yard under the same roof.
  1892398386:()=>({floors:[3.95],rows:{0:[[roll(4,.55,1.6,2.9,1)]],1:[[]],3:[[]]},look:{wall:'limeOld',band:'limeOld',wide:0},
    draw:({wall,y,detail})=>{ const f=wall(0),l=f.l;store(f,.4,2.6,y+.3,y+3.05,detail);box(f,'limeSmoke',[.25,2.75,y+3.05,y+3.3,0,.12]);free(f,'limeSmoke',[-.15,l+.15,y+3.86,y+4.02,-.3,.35]);
      // Before it a low yard; to the street a gate of sheet and bars, beside it a low wall.
      const t=y+LOWER569[1892398386]-.05;gate(f,[37.45,-550.15,t],[39.7,-551.9,t],detail,{high:.95,sheet:.45,paint:'limeSmoke'});pier(f,[37.05,-549.85,t],[37.4,-550.1,t],1,'limeCream');fence(f,[[39.75,-551.95,t],[41.5,-553.4,t]],detail,{wall:.88,top:0,foot:'limeCream',stone:'limeGrey'}); }}),
  1294733719:h=>({floors:[2.6,2.6],rows:{0:[[],[]],1:unseen(h,1,[2.6,2.6],[[3,.5],[6.2,.5],[9.4,.5]],1.1,1),3:[[],[]]},look:{wall:'limeOld',band:'limeOld',wide:0},draw:({wall,y,detail})=>store(wall(0),1.5,3.9,y-.5,y+2.3,detail)}),
  // 1099. A tall frame of concrete stands out before the middle with the loggias, a screen of pierced concrete from top to door; rough stone below, cream edges.
  1318556681:h=>{ const k=LOWER569[h.seed],floors=[3.05,3.05,3,3,3.83],L=[2.45,5.45,8.45].map(v=>v+k),A=4.45,B=18.9,F=2.2,S=[10.05,12.65] as const;
    const sides=[2.3,21].map(u=>u),drops=[.95,.55,.95,.25,.6,.95];let i=0;const drop=()=>drops[i++%drops.length];
    const row=(t:number)=>[...sides.map(u=>blind(u,.9,t+1,t+2.25,drop())),...([[5.6,.85],[17.75,.85]] as const).map(([u,a])=>blind(u,a,t+1,t+2.25,drop())),...[7.35,16].map(u=>roll(u,.45,t+.05,t+2.25,drop(),{pane:'casement',grid:[1,2]}))];
    return {floors,rows:{0:[[],[...sides.map(u=>w(u,.85,.9+k,1.68+k,{grid:[4,1],frame:'ironWhite',grille:'bars'})),niche(11.35,.85,0+k,2.3+k,.4)],row(L[0]),row(L[1]),row(L[2])],1:unseen(h,1,floors,[[8.7,.4],[10.3,.4]],1.2,1,{grid:[1,1]}),2:unseen(h,2,floors,[[1.9,.7],[5.4,.7]]),3:floors.map(()=>[]),4:unseen(h,4,floors,[[1.6,.6],[4.5,.5],[7.4,.6]]),5:floors.map(()=>[]),6:unseen(h,6,floors,[[1.7,.7],[5,.7]]),7:unseen(h,7,floors,[[4.2,.4]],1.2,1,{grid:[1,1]})},
      look:{wall:'limeOld',band:'limeSmoke',wide:.07},
      draw:({wall,y,detail})=>{ const f=wall(0),l=f.l,Y=(v:number)=>y+k+v,C='limeSmoke',cream='limeButter';
        const holes=[...sides.map(u=>[u-.9,u+.9,Y(.85),Y(1.73)] as const),[10.5,12.2,Y(-.1),Y(2.3)] as const];f.kit.material='limeSand';face(f,0,l,Y(-1.2),Y(2.35),.05,holes);rubble(f,0,l,Y(-.6),Y(2.35),.054,detail,holes);box(f,cream,[0,.6,Y(2.35),Y(12),0,.03],[l-.6,l,Y(2.35),Y(12),0,.03],[0,l,Y(11.75),Y(12.28),0,.05]);
        for(const u of [A-.12,B+.12]) pipe(f,'limeDark',u,Y(0),Y(11.7));
        // The frame: two side walls, four slabs, the screen between its posts.
        f.kit.material=C;for(const [a,b] of [[A,A+.16],[B-.16,B]] as const) slab(f,a,b,Y(1.2),Y(11.35),0,F);
        box(f,C,[A,B,Y(11.08),Y(11.35),0,F]);box(f,'limeCream',[A+.16,A+.19,Y(2.45),Y(11.06),.01,F-.06],[B-.19,B-.16,Y(2.45),Y(11.06),.01,F-.06],[A+.16,B-.16,Y(11.05),Y(11.08),.01,F-.06]);for(const t of L) { for(const [p,q] of [[A+.16,S[0]],[S[1],B-.16]] as const) { box(f,C,[p,q,y+t-.2,y+t,0,F-.02]);if(t!==L[0]) box(f,'limeCream',[p+.03,q-.03,y+t-.23,y+t-.2,.01,F-.06]); }
          for(const s of [-1,1]) { const c=(A+B)/2,at=(a:number,b:number):Span=>s<0 ? [a,b] : [2*c-b,2*c-a],[p0,p1]=at(7.55,S[0]),[r0,r1]=at(A+.18,7.5);free(f,cream,[p0,p1,y+t,y+t+.92,F-.12,F-.02]);rail(f,r0,r1,y+t+.05,y+t+.95,F-.07,detail,'rust',.13); } }
        for(const [a,b] of [[S[0],S[0]+.12],[S[1]-.12,S[1]]] as const) { f.kit.material='limeAsh';slab(f,a,b,Y(2.45),Y(11.08),0,F); }
        // Behind it the stairs lie in the shade.
        box(f,'limeDark',[S[0]+.12,S[1]-.12,Y(3.1),Y(11.05),0,.03]);
        // One cloth of rings over all storeys, fourteen to a course and twenty-seven courses, on a pale beam over the way in.
        honeycomb(f,S[0]+.12,S[1]-.12,Y(3.72),Y(11.08),F-.1,detail,'limeOld',14,27);free(f,'limeCream',[S[0]-.04,S[1]+.04,Y(3.38),Y(3.72),F-.2,F+.03]);
        // The door lies back behind the posts, two steps up from the walk.
        const D=behind(detail,.37);f.kit.material='glass';f.panel(10.5,12.2,Y(.05),Y(2.3),D);box(f,'slateDark',[10.5,10.6,Y(.05),Y(2.3),D,D+.07],[12.1,12.2,Y(.05),Y(2.3),D,D+.07],[11.3,11.4,Y(.05),Y(2.3),D,D+.07],[10.5,12.2,Y(2.2),Y(2.3),D,D+.07]);box(f,'limeSand',[10.2,12.5,Y(-.9),Y(0),0,.5],[10,12.7,Y(-.9),Y(-.17),.5,.85]);
        // The cream sides end under the two slopes, which meet 9.2 m behind the front.
        for(const e of [1,7]) { const q=wall(e),top=(d:number)=>Y(d<9.24 ? 12.26-.08*d : 10.55+.105*d),turn=e===1 ? 9.24 : q.l-9.24,at=(u:number)=>top(e===1 ? u : q.l-u),us=turn>0 && turn<q.l ? [0,turn,q.l] : [0,q.l];q.kit.material=cream;for(let j=0;j+1<us.length;j++) q.kit.quad(q.at(us[j],Y(-4.5),.02),q.at(us[j+1],Y(-4.5),.02),q.at(us[j+1],at(us[j+1]),.02),q.at(us[j],at(us[j]),.02),q.out);
          const u=e===1 ? q.l : 0,s=side(q);if(e===1) q.kit.quad(q.at(u,Y(-4.5),.02),q.at(u,Y(-4.5),-.02),q.at(u,at(u),-.02),q.at(u,at(u),.02),s);else q.kit.quad(q.at(u,Y(-4.5),-.02),q.at(u,Y(-4.5),.02),q.at(u,at(u),.02),q.at(u,at(u),-.02),s.negate()); }
        const q=(...p:Place[])=>p.map(([x,z,v])=>[x,z,Y(v)] as const);for(const line of [q([17.7,-535.2,.2],[25.6,-541.7,.25]),q([27.5,-543.1,.3],[37,-549.85,.45])]) fence(f,line,detail,{wall:.72,top:0,foot:'limeCream',stone:'limeSmoke'}); }}; },
  // 960. Long stores: wide doors of sheet to the yard.
  1333928201:h=>({floors:[2.6,.65],rows:{0:[[],[]],1:[[],[]],2:[[],[]],3:[[],[]]},look:{wall:'limeAsh',band:'limeAsh',wide:0},
    draw:({wall,y,detail})=>{ const f=wall(0);for(const u of [3.4,8.2,13,17.8,22.6,27.4,32.2,37,41]) { const g=ground(h,0,u,f.l);if(g>-1.2) store(f,u-1.35,u+1.35,y+g-.15,y+Math.min(2.2,g+2.3),detail,'limeSmoke'); } }}),
  // 3739. Four garages down the drive, each a step lower, with fins of concrete between them; a blind wall to the street.
  1924158944:()=>({floors:[2.35],rows:{0:[[]],1:[[]],2:[[]],3:[[]],4:[[]],5:[[]]},look:{wall:'slabPale',band:'slabPale',wide:0},
    draw:({wall,y,detail})=>{ const f=wall(0),g=wall(1),l=f.l;
      for(const [u,t,b] of [[1.5,2.35,-.5],[4.5,1.9,-.95],[7.5,1.5,-1.4],[10.9,.95,-1.75]] as const) { const a=u>10 ? 1.9 : 1.5,d=1.18;free(g,'slabPale',[u-a,u-d,y+b-.4,y+t+.06,0,.35],[u-d,u+a,y+t-.42,y+t+.06,0,.35]);box(g,'limeCream',[u-d,u+d,y+b-.1,y+t-.42,0,.04]);if(detail<2) ribs(g,'limeGrey',u-d,u+d,y+b-.05,y+t-.45,.22,.04); }
      free(g,'slabPale',[12.75,13.05,y-2.1,y+1,0,.35]);free(f,'limeDark',[-.05,l+.05,y+2.3,y+2.42,-.2,.08]);
      // The lower wall towards the yard of the house beside it, the short wall before the drive.
      free(f,'slabPale',[-3.2,0,y-.3,y+1.75,-.25,0]);fence(f,[[9.3,-527.7,y-.1],[13.4,-531.5,y-.1]],detail,{wall:1.1,top:0,foot:'slabPale',stone:'limeDark'}); }}),
  // 972. Sand plaster, pale frames, a deep canopy over two doors on a stair; at the corners the walls stand back behind wrought balconies.
  254917830:h=>{ const floors=[2.1,3.1,3.35,2.85],S='limeOld',B=.7,deep=h.outline!.length===12,e=deep ? {main:2,l:0,r:4,right:5,back:6,left:11} : {main:0,l:0,r:0,right:1,back:2,left:3};
    const us=[1.95,4.45,8.4,10.95],lit=(u:number,a:number,y0:number,y1:number,dr:number)=>blind(u,a,y0,y1,dr),axes=[1.97,4.4,8.15,10.6],row=(y0:number,dr:readonly number[])=>axes.map((u,i)=>lit(u,.5,y0,y0+1.25,dr[i]));void us;
    const leaf=(u:number,t:number)=>roll(u,.47,t,t+2.1,.7,{pane:'casement',grid:[2,2]}),corner=(u:number):Hole[][]=>[[],[lit(u,.5,3,4.25,.6)],[leaf(u,5.3)],[leaf(u,8.56)]];
    const rows:Record<number,Hole[][]>={[e.main]:[[],[lit(1.97,.5,3,4.25,.9),lit(10.6,.5,3,4.25,.5),...DOOR972.map(u=>niche(u,.47,2.1,4.24,.2))],row(6.05,[1,.9,.9,1]),row(9.1,[.85,.9,.5,.45])],[e.right]:unseen(h,e.right,floors,[[9.4,.5],[12.2,.45]],.95,1.2),[e.left]:unseen(h,e.left,floors,[[5.4,.45],[8.4,.5]],.95,1.2)};
    if(deep) { rows[e.l]=corner(1.35);rows[e.r]=corner(1.2);for(const q of [1,3,7,9]) rows[q]=floors.map(()=>[]);rows[6]=unseen(h,6,floors,[[1.2,.45]]);rows[10]=unseen(h,10,floors,[[1.2,.45]]);rows[8]=unseen(h,8,floors,[[2.1,.5],[4.9,.5],[7.7,.5],[10.5,.5]]); } else rows[e.back]=unseen(h,e.back,floors,[[3,.5],[7,.5],[11,.5],[15,.5]]);
    return {floors,rows,look:{wall:'slabHoney',band:'slabHoney',wide:0},
      draw:({wall,y,detail})=>{ const f=wall(e.main),l=f.l;for(const t of [6.05,9.1]) stones(f,axes.map(u=>[u,.5] as const),y+t,y+t+1.25,S);stones(f,[[1.97,.5],[10.6,.5]],y+3,y+4.25,S);
        box(f,S,[0,3.47,y-1.2,y+2.3,0,.03],[9.03,l,y-1.2,y+2.3,0,.03]);
        // Pale stone round both doors up to the canopy: flat strips beside them, a wedge over each.
        const a=2.7,b=10.1,M=6.23,F0=3.47,F1=9.03,bell=[F0+.27,M,F1-.27];face(f,F0,F1,y+2.1,y+4.66,.04,DOOR972.map(u=>[u-.47,u+.47,y+2.1,y+4.24] as const));
        for(const u of DOOR972) { box(f,S,[u-.47-.14,u-.47,y+2.1,y+4.36,.04,.07],[u+.47,u+.47+.14,y+2.1,y+4.36,.04,.07],[u-.47,u+.47,y+4.24,y+4.36,.04,.07],[u-.96,u-.83,y+2.1,y+4.66,.04,.08],[u+.83,u+.96,y+2.1,y+4.66,.04,.08]);between(f,S,[[u-.13,y+4.24],[u+.13,y+4.24]],[[u-.24,y+4.66],[u+.24,y+4.66]],.04,.11);
          // The leaf: a light of four panes over two sunk fields.
          const B=behind(detail,.17),W1='timberHoney',D1='timberWorn';box(f,W1,[u-.47,u+.47,y+2.1,y+4.24,B-.03,B]);f.kit.material='glass';f.panel(u-.25,u+.25,y+3.5,y+4.03,B+.012);if(detail<2) { border(f,u,.3,y+3.45,y+4.08,D1,.05,B);box(f,D1,[u-.012,u+.012,y+3.5,y+4.03,B+.012,B+.03],[u-.25,u+.25,y+3.755,y+3.78,B+.012,B+.03]);for(const [p,q] of [[2.78,3.3],[2.18,2.66]] as const) border(f,u,.31,y+p,y+q,D1,.03,B); } }
        // The canopy on three curved brackets; the landing under it, and from it to each door's own gate a stair: between them a sloping wall, low cheeks outside.
        box(f,S,[a,b,y+4.78,y+4.96,0,1],[a+.15,b-.15,y+4.66,y+4.78,0,.85]);for(const u of bell) { box(f,S,[u-.15,u+.15,y+4.36,y+4.66,0,.66],[u-.15,u+.15,y+4.08,y+4.36,0,.4],[u-.13,u+.13,y+3.84,y+4.08,0,.2]); }
        const T=1.2,R=.28,N=11;box(f,'limeCream',[F0,F1,y-.9,y+2.06,0,T]);for(let i=0;i<N;i++) box(f,'limeCream',[F0,F1,y-.9,y+2.06-(i+1)*.176,T+i*R,T+(i+1)*R]);
        const foot=T+N*R;sloped(f,'limeSand',M-.16,M+.16,.45,5.1,y+3.2,y+1.62,2);sloped(f,'iron',M-.22,M-.18,.7,4.6,y+3,y+1.66,.05);
        for(const [p,q] of [[F0-.2,F0],[F1,F1+.2]] as const) { sloped(f,S,p,q,.02,T,y+2.24,y+2.2,1);sloped(f,S,p,q,T,foot-.9,y+2.2,y+.72,1.1);box(f,S,[p,q,y-.6,y+.72,foot-.9,5.2]); }
        if(deep) { for(const t of [5.2,8.4]) { wing(f,-2.45,-.02,.75,y+t,detail,B,false);wing(f,-2.45,-.02,.75,y+t,detail,B,true); }for(const q of [e.l,e.r]) { const g=wall(q);stones(g,[[q===e.l ? 1.35 : 1.2,.5]],y+3,y+4.25,S);box(g,S,[0,g.l,y-1.2,y+2.3,0,.03]); } }
        for(const q of deep ? [0,2,4,5,6,8,10,11] : [0,1,2,3]) { const g=wall(q);eave(g,y+11.32-(q===6 || q===10 ? .7 : 0),{out:.5,board:'limeOld',gutter:'limeTerra'}); }
        for(const q of [e.right,e.left]) { const g=wall(q);box(g,S,[0,g.l,y-1.6,y+2.3,0,.02]); }
        // The yard wall: a side gate by the neighbour, a low wall, the gates before the stair, a higher wall under a rail, the gate of the drive.
        const S1='limeSand',p=(x:number,z:number,v:number):Place=>[x,z,y+v];gate(f,p(-4.5,-510.4,-.25),p(-2.7,-512.2,-.22),detail,{high:1.55,sheet:.6,paint:'iron'});pier(f,p(-2.7,-512.2,-.22),p(-2.3,-512.65,-.22),1.55,S1);
        const g=(u:number,v:number):Place=>{ const q=spot(f,u,u<4.4 ? 4.3+.158*(u+1.81) : u<10 ? 5.28+.023*(u-4.4) : 5.41-.035*(u-10));return [q[0],q[1],y+v]; };
        fence(f,[p(-2.3,-512.65,-.22),g(2.97,-.15)],detail,{wall:.8,top:1.15,foot:S1,stone:'iron',bars:'iron',post:4});
        // Rough piers, and between them a gate for each of the two doors.
        for(const [u,v,t] of [[2.97,4.19,1],[5.93,7.05,2],[9.15,10.37,1]] as const) { const q=along(f,[g(u,0)[0],g(u,0)[1]],[g(v,0)[0],g(v,0)[1]]),c='limeSmoke';free(q,c,[0,q.l,y-.5,y+1.6,-.2,.2]);if(!detail) { box(q,'limeGrey',[0,q.l,y+.5,y+.515,.2,.206],[0,q.l,y+1.05,y+1.065,.2,.206]);if(t>1) box(q,'limeGrey',[q.l/2-.012,q.l/2+.012,y-.2,y+1.6,.2,.208]); } }
        wrought(f,g(4.22,-.08),g(5.9,-.08),detail);wrought(f,g(7.08,-.08),g(9.12,-.08),detail);box(f,'limeCream',[4.19,5.93,y-.5,y-.04,5.05,5.5],[7.05,9.15,y-.5,y-.04,5.05,5.55]);
        fence(f,[g(10.37,-.07),p(7.9,-525.2,-.02)],detail,{wall:1.05,top:1.5,foot:S1,stone:'iron',bars:'iron',post:4});pier(f,p(7.9,-525.2,-.02),p(8.3,-525.85,-.02),1.65,S1);gate(f,p(8.35,-525.95,-.05),p(9.3,-527.7,-.05),detail,{high:1.6,sheet:.85,paint:'iron'}); }}; },
  // 1724. Ochre tesserae between white bands; the roof goes far out over two long balconies with pots, which turn the corner to the lower street.
  1938617737:()=>{ const W='limeOld',M='mosaicStraw',two=(u:number,a:number,y0:number,y1:number,dr:number)=>blind(u,a,y0,y1,dr,{grid:[a>.7 ? 3 : 1,1],frame:'timberDark'});
    return {floors:[3,2.5,2.77],rows:{0:[[niche(8.7,2.15,.05,2.75,1.2)],[two(8.4,.42,4.05,4.95,.8),two(12.05,1.1,4.1,5,.95)],[niche(4.7,1.75,5.6,7.95,1.3),two(8.4,.42,6.45,7.4,.9),niche(12.1,1.25,5.6,7.95,1.3)]],
      6:[[],[two(2.2,.5,4.1,5,.7),two(4.65,.65,3.4,5.1,.5),two(8.8,.8,3.9,5.1,.9)],[two(2,.35,6.9,7.9,.9),two(7.8,1.3,5.7,7.9,.9)]],
      1:[[],[3.5,8,12].map(u=>two(u,.45,4.05,5,.6)),[3.5,8,12].map(u=>two(u,.45,6.5,7.5,.6))],2:[[],[],[]],3:[[],[],[]],4:[[],[2.4,6.6].map(u=>two(u,.45,4.05,5,.6)),[2.4,6.6].map(u=>two(u,.45,6.5,7.5,.6))],5:[[],[two(2.1,.45,4.05,5,.6)],[two(2.1,.45,6.5,7.5,.6)]]},
      look:{wall:M,band:M,wide:0,frame:'timberDark'},
      draw:({wall,y,detail})=>{ const f=wall(0),s=wall(6),l=f.l;
        for(const g of [f,s]) box(g,W,[0,g.l,y+2.85,y+3.15,0,.04]);box(f,W,[0,l,y+5.28,y+5.55,0,.05]);
        /** Pots along a rail, something green in every one. */
        const pots=(g:Wall,us:readonly number[],h:number,d0:number)=>{ if(detail>1) return;box(g,'terracotta',...us.map(u=>[u,u+.22,h,h+.2,d0,d0+.2] as const));if(!detail) box(g,'hedge',...us.map((u,i)=>[u-.06,u+.28,h+.2,h+.38+(i%3)*.07,d0-.03,d0+.22] as const)); };
        // Loggias at both ends of the upper storey: shade behind dark balusters.
        for(const [a,b] of [[2.95,6.45],[10.85,13.35]] as const) { const B=behind(detail,1.27);box(f,'limeCream',[a,b,y+5.6,y+7.95,B-.03,B]);light(f,(a+b)/2+.2,.85,y+5.7,y+7.55,B,detail,{drop:.8,frame:'timberDark',cross:1});rail(f,a+.03,b-.03,y+5.6,y+6.45,detail ? .18 : .05,detail,'timberDark',.16);pots(f,Array.from({length:Math.floor((b-a)/.55)},(_,i)=>a+.2+i*.55),y+5.62,detail ? -.02 : -.3); }
        const G=behind(detail,1.17);box(f,'limeSand',[6.55,10.85,y+.02,y+2.75,G-.03,G]);box(f,'limeCream',[7.5,10.3,y+.05,y+2.4,G,G+.05]);if(detail<2) ribs(f,'limeGrey',7.5,10.3,y+.1,y+2.35,.3,G+.05);pipe(f,'timberDark',l-.1,y+.2,y+8.1);
        // To the lower street: one balcony over the other, a closed breast in the middle of each.
        const pillar=6.7;for(const [t,a,b,out] of [[5.6,2.9,6.1,1.65],[3.05,3.4,5.1,1.65]] as const) { box(s,W,[-.3,s.l+.02,y+t,y+t+.24,0,out]);free(s,M,[a,b,y+t+.24,y+t+1.2,out-.12,out]);free(s,W,[a-.03,b+.03,y+t+1.2,y+t+1.26,out-.16,out+.03]);rail(s,-.25,a,y+t+.3,y+t+1.1,out-.06,detail,'timberDark',.16);rail(s,b,s.l-.03,y+t+.3,y+t+1.1,out-.06,detail,'timberDark',.16);
          for(const u of [-.27,s.l-.02]) { const g=u<0 ? along(s,spot(s,u,0),spot(s,u,out-.06)) : along(s,spot(s,u,out-.06),spot(s,u,0));rail(g,0,g.l,y+t+.3,y+t+1.1,0,detail,'timberDark',.16); }
          pots(s,Array.from({length:17},(_,i)=>i*.6).filter(u=>(u<a-.3 || u>b+.1) && u<s.l-.4),y+t+.24,out-.34);free(s,M,[pillar-.15,pillar+.15,y+t-2.35,y+t,1,1.3]); }
        // The slope of the roof runs on over them; seen from below it is a white ceiling.
        sloped(s,'capTile',-.6,s.l+.35,0,1.8,y+8.95,y+8.27,.1);sloped(s,'limeCream',-.55,s.l+.3,0,1.74,y+8.83,y+8.15,.05);box(s,'timberDark',[-.6,s.l+.35,y+8.12,y+8.28,1.8,1.9]);eave(f,y+8.3,{a:0,b:l+.2,out:.6,board:'limeCream',gutter:'timberDark'});
        // Garden wall: cream, piers, dark balusters over the low parts, a gate that slides.
        const turn=[[-25.5,-499.6,y-1],[-17.4,-497.1,y-.75],[-13.2,-498.9,y-.5],[-10.2,-501.7,y-.35]] as const;fence(f,turn,detail,{wall:1.15,top:1.65,foot:'limeCream',stone:'timberDark',bars:'timberDark',post:3.4,deep:.5,pier:'limeCream'});
        const g=along(f,[-10.2,-501.7],[-4.9,-510.1]),n=g.l;free(g,'limeCream',[1.5,2,y-.5,y+1.85,-.2,.2],[6.3,6.8,y-.4,y+1.85,-.2,.2],[6.8,n,y-.4,y+1.35,-.12,.12],[.1,1.5,y-.5,y+1.3,-.12,.12]);free(g,'limeWarm',[2,6.3,y-.15,y+1.8,-.05,.05]);if(detail<2) ribs(g,'slabPale',2,6.3,y-.1,y+1.75,.33,.05);rail(g,6.8,n,y+1.35,y+1.85,0,detail,'timberDark',.14); }}; },

  // ---- south side
  // 1045. Orange wings between strips of stone, the white middle with two long balconies; lights in pairs.
  2048630514:h=>{ const floors=[4.5,3.05,3.45],O='limePeach',pairs=[2.22,4.85,15.85,18.57],mid=[[9.05,.72],[12.15,.72]] as const,dr=[.3,.3,.95,.85,.95,.9,.35,.4,.95,.95,.9,.95];let i=0;const drop=()=>dr[i++%dr.length];
    const row=(y0:number,high:number)=>pairs.map(u=>blind(u,.73,y0,y0+high,drop(),{grid:[3,1]}));
    return {floors,rows:{0:[[...row(2.85,1.1),...mid.map(([u,a])=>blind(u,a,2.85,3.95,.9))],[...row(5.7,1.15),...mid.map(([u,a])=>roll(u,a,5.02,6.75,.3,{pane:'casement',grid:[3,1]}))],[...row(8.6,1.1),...mid.map(([u,a])=>roll(u,a,8.25,9.6,.6,{pane:'casement',grid:[3,1]}))]],
        1:[[w(5.6,.5,2.9,3.5,{grid:[2,1]}),d(7.75,.45,2.9,{colour:'timberWorn'})],[w(5.5,.55,5.85,7,{grid:[2,1]}),...[7.7,8.5,9.3].map(u=>w(u,.3,5.1,7.1,{grid:[1,4],frame:'limeGrey'}))],[w(5.7,.5,8.8,9.9,{grid:[2,1]}),...[7.7,8.5,9.3].map(u=>w(u,.3,7.9,10,{grid:[1,4],frame:'limeGrey'}))]],2:unseen(h,2,floors,[[1.65,.6]]),3:floors.map(()=>[]),4:unseen(h,4,floors,[[2,.7],[5.2,.6],[9,.6],[12.2,.7]]),5:floors.map(()=>[]),6:unseen(h,6,floors,[[1.65,.6]]),7:unseen(h,7,floors,[[6.3,.45]],1.3,1,{grid:[1,1]})},look:{wall:O,band:O,wide:0},
      draw:({wall,y,detail})=>{ const f=wall(0),l=f.l,{kit}=f,W='limeAsh',S='limeAsh';
        kit.material=W;face(f,7.3,13.75,y+4.4,y+10.9,.015,[...mid.flatMap(([u,a])=>[[u-a,u+a,y+5.02,y+6.75],[u-a,u+a,y+8.25,y+9.6]] as const)]);kit.material='limeTerra';face(f,.45,13.75,y-.3,y+4.45,.012,[2.22,4.85,...mid.map(([u])=>u)].map(u=>[u-.75,u+.75,y+2.83,y+3.97] as const));
        for(const [a,b] of [[0,.45],[6.75,7.3],[13.75,14.3],[l-.5,l]] as const) quoins(f,a,b,y-.3,y+10.9,detail);
        // Between the two lights of a pair a white field, one sill under both.
        for(const [a,b] of [[2.22,4.85],[15.85,18.57]] as const) for(const [t,g] of [[2.85,1.1],[5.7,1.15],[8.6,1.1]] as const) { box(f,S,[a+.73,b-.73,y+t,y+t+g,0,.03],[a-.85,b+.9,y+t-.18,y+t-.04,0,.16]);border(f,a,.79,y+t-.03,y+t+g+.06,'limeGrey',.06);border(f,b,.79,y+t-.03,y+t+g+.06,'limeGrey',.06); }
        for(const t of [5,8.22]) { balcony(f,7.32,13.73,y+t,detail,{out:1.15,slab:.24,stone:S,iron:'iron',high:.92});free(f,'limeOld',[10.56,10.64,y+t,y+t+1.95,0,1.1]); }
        box(f,W,[0,l,y+10.72,y+10.95,0,.08]);for(const e of [0,1,7]) eave(wall(e),y+10.98,{a:e ? 0 : -.5,b:wall(e).l+(e ? 0 : .5),out:.5,board:'limeAsh',gutter:'limeTerra'});
        // Glass blocks beside the side door, a light field between the lights of the stairs.
        const g=wall(1);box(g,'limeSmoke',[8.35,9.6,y+1.9,y+4.1,0,.03]);if(detail<2) { kit.material='glass';for(let i=0;i<6;i++) for(let k=0;k<10;k++) g.panel(8.39+i*.2,8.55+i*.2,y+1.95+k*.21,y+2.12+k*.21,.035); }box(g,'limeOld',[7.35,9.65,y+7.15,y+7.85,0,.03],[7.35,9.65,y+4.55,y+5.05,0,.03]);
        // The garden lies over the walk behind a wall with a rail, half of it behind a screen of pale sheet; the gate of the drive at the left.
        const b=y-.15;kit.material='lawn';strip(kit,[[84.6,-549.25],[64.4,-544.75]],[[84,-552.9],[65.1,-548.8]],y-.6,y+.6);fence(f,[[84,-553.05,b],[75,-551.05,b],[65.1,-548.9,b]],detail,{wall:1.25,top:1.9,foot:'limeSmoke',stone:'iron',bars:'iron',post:2.6});
        const r=along(f,[84,-552.9],[73.2,-550.5]);free(r,'limeGrey',[.05,r.l,y+1.2,y+2.3,-.14,-.11]);gate(f,[87.3,-553.35,b],[84.45,-553.1,b],detail,{high:1.45,sheet:0,paint:'limeGrey',leaves:1});pier(f,[88.3,-553.35,b],[87.35,-553.35,b],1.45,'limeSmoke');pier(f,[84.45,-553.1,b],[84,-553.05,b],1.5,'limeSmoke'); }}; },
  // 1169. Beige, four storeys under a slow gable, strips of stone; in the middle two balconies shared by two flats, in the gable three strips of glass for the stairs.
  1282924939:h=>{ const floors=[4.6,3.1,2.95,1.72],E='limeSand',us=[2.35,5.1,16.15,18.9],mid=[8.6,12.45],dr=[.15,.1,.35,.95,.95,.2,.85,.9,.2,.15,.3,.9,.1,.1,.7,.95];let i=0;const drop=()=>dr[i++%dr.length],row=(y0:number,g:number)=>us.map(u=>blind(u,.76,y0,y0+g,drop()));
    const glass=[7.35,8.3,9.22],s=(a:number,b:number):Hole[]=>glass.map(u=>w(u,.3,a,b,{grid:[1,4],frame:'limeGrey'}));
    return {floors,rows:{0:[[...row(2.4,1.15),...mid.map(u=>blind(u,.75,2.38,3.52,.95))],[...row(5.45,1.15),...mid.map(u=>roll(u,.75,4.68,6.3,.05,{pane:'casement',grid:[2,1]}))],[...row(8.35,1.15),...mid.map(u=>roll(u,.75,7.8,9.15,.08,{pane:'casement',grid:[2,1]}))],[...us,...mid].map((u,j)=>w(u,.74,11.32,12.08,{grid:[2,1],frame:j>3 ? 'white' : 'timberDark'}))],
        1:[[],[w(5,.55,5.5,6.65,{grid:[2,1]}),...s(4.75,6.85)],[w(5,.55,8.6,9.8,{grid:[2,1]}),...s(8.1,10.25)],[w(5,.55,11.7,12.3,{grid:[2,1]})]],2:unseen(h,2,floors,[[2.3,.7],[5.4,.7],[8.9,.6],[12.2,.6],[15.7,.7],[18.8,.7]],.9,1.1).map((q,j)=>j===3 ? [] : q),3:unseen(h,3,floors,[[6.7,.5]],1,1.1).map((q,j)=>j===3 ? [] : q)},look:{wall:E,band:E,wide:0},
      draw:({wall,y,detail})=>{ const f=wall(0),g=wall(1),l=f.l;
        for(const [a,b] of [[0,.45],[7.05,7.42],[13.78,14.15],[l-.45,l]] as const) quoins(f,a,b,y-.4,y+12.3,detail);quoins(g,0,.35,y-.4,y+12.3,detail);
        for(const u of us) for(const [a,b] of [[2.4,3.55],[5.45,6.6],[8.35,9.5],[11.32,12.08]] as const) border(f,u,.84,y+a-.08,y+b+.08,'limeGrey',.08);
        // The middle lies under a shade: a flat head over the upper balcony, a thin wall between the neighbours.
        box(f,'limeAsh',[7.42,13.78,y+10.05,y+10.2,0,.3]);for(const t of [4.66,7.76]) { balcony(f,7.45,13.75,y+t,detail,{out:1.2,slab:.18,stone:'limeAsh',iron:'timberDark',high:.92});free(f,'limeOld',[10.55,10.65,y+t,y+t+2.05,0,1.05]); }free(f,'limeOld',[10.55,10.65,y+2,y+4.48,0,1.05]);
        // Stairs in the gable: white fields between the lights, thin ribs over all three storeys.
        for(const u of glass) { box(g,'limeOld',[u-.3,u+.3,y+6.95,y+8,0,.03],[u-.3,u+.3,y+10.35,y+11.7,0,.03],[u-.3,u+.3,y+4,y+4.68,0,.03]);light(g,u,.3,y+11.8,y+13.3,0,detail,{cross:3,frame:'limeGrey'}); }for(const u of [6.98,7.8,8.75,9.6]) box(g,E,[u-.07,u+.07,y+3.9,y+13.45,0,.14]);light(g,5,.55,y+11.7,y+12.9,0,detail,{cross:1});
        for(const [a,b] of [[5.5,6.65],[8.6,9.8],[11.7,12.9]] as const) border(g,5,.66,y+a-.11,y+b+.11,'limeCream',.11);box(g,'timberWorn',[6.9,7.8,y+1.2,y+3.1,0,.04]);
        eave(f,y+12.34,{a:-.35,b:l+.35,out:.5,board:'limeAsh',gutter:'timberWorn'});eave(wall(2),y+12.28,{a:-.35,b:l+.35,out:.5,board:'limeAsh',gutter:'timberWorn'});
        // The garden over its wall: wire along one half, a clipped hedge along the other; then a gate and a planter by the ramp.
        const b=y-.35,{kit}=f;kit.material='lawn';strip(kit,[[56.7,-541.5],[38,-531.5]],[[58.2,-545],[37.3,-533.8]],y-.7,y+.55);fence(f,[[58.3,-545.2,b],[45.2,-538.3,b]],detail,{wall:1.35,top:2.35,foot:'limeSmoke',stone:'iron',bars:'iron',post:2.1});fence(f,[[45.2,-538.3,b],[37.2,-533.9,b-.1]],detail,{wall:1.3,top:0,foot:'limeSmoke',stone:'limeGrey'});
        const e=along(f,[45.2,-538.3],[37.2,-533.9]);free(e,'hedge',[.1,e.l-.1,y+.5,y+2,-.85,-.14]);const S1='limeCream',p=(x:number,z:number):Place=>[x,z,y-.5];pier(f,p(35.85,-533.1),p(35.45,-532.9),1.6,S1);gate(f,p(35.4,-532.85),p(33.25,-531.6),detail,{high:1.5,sheet:0,paint:'iron'});pier(f,p(33.2,-531.6),p(32.8,-531.35),1.6,S1);
        fence(f,[p(32.8,-531.35),p(31.4,-530.25),p(33.2,-527.9)],detail,{wall:1.1,top:1.4,foot:S1,stone:'iron',bars:'iron',post:1.8});kit.material='hedge';strip(kit,[[34.5,-529],[33.2,-528.1]],[[32.85,-531.15],[31.65,-530.2]],y+.2,y+1.15); }}; },
  // 3450. The row of garages behind them.
  1807563007:()=>({floors:[1.3],rows:{0:[[]],1:[[]],2:[[]],3:[[]]},look:{wall:'limeSmoke',band:'limeSmoke',wide:0},draw:({wall,y,detail})=>{ const f=wall(0);for(let u=1.6;u<22.5;u+=2.9) store(f,u-1.2,u+1.2,y-1.4,y+1,detail); }}),
  // 6631. A narrow store.
  1331334191:()=>({floors:[2.05],rows:Object.fromEntries([0,1,2,3,4,5,6].map(e=>[e,[[]]])),look:{wall:'limeAsh',band:'limeAsh',wide:0},draw:({wall,y,detail})=>{ const f=wall(5);for(const u of [2,5.4]) { box(f,'doorGreen',[u-1,u+1,y-.05,y+1.85,0,.03]);if(detail<2) ribs(f,'dark',u-1,u+1,y-.05,y+1.85,.2,.03); } }}),
  // 4213. Five garages on the street with green shutters, over them the orange terrace of the white house behind a rail.
  1138223737:()=>({floors:[2.3],rows:{0:[DOORS.map(u=>({...niche(u,1.02,0,1.92,.28),walk:'slabPale'}))],1:[[]],2:[[]],3:[[]]},look:{wall:'slabPale',band:'slabPale',wide:0},
    draw:({wall,y,detail})=>{ const f=wall(0),l=f.l;for(const u of DOORS) { const B=behind(detail,.28);box(f,'ironGreen',[u-1.02,u+1.02,y-.2,y+1.92,B,B+.04],[u-1.02,u+1.02,y-.6,y+.02,0,.012]);if(detail<2) ribs(f,'doorGreen',u-1.02,u+1.02,y-.2,y+1.9,.16,B+.04); }
      f.kit.material='limeTerra';const r=[f.at(.15,y+2.33,-.15),f.at(l-.15,y+2.33,-.15),f.at(l-.15,y+2.33,-7),f.at(.15,y+2.33,-7)] as const;f.kit.quad(r[0],r[1],r[2],r[3],up(f));
      free(f,'concrete',[-.05,l+.05,y+2.22,y+2.42,-.2,.1]);rail(f,.05,l-.05,y+2.42,y+3.45,-.05,detail,'iron',.16);for(const e of [1,3]) { const g=wall(e);rail(g,.05,g.l-.05,y+2.42,y+3.45,-.05,detail,'iron',.16);free(g,'concrete',[0,g.l,y+2.22,y+2.42,-.15,.06]); }
      shaped(f,RAMP,'limeAsh');const e=RAMP[0],low=along(f,[28.1,-526.8],[e[0],e[1]]);free(low,'limeAsh',[0,low.l+.1,96.6,98.75,-.11,.11]);free(low,'tile',[0,low.l+.16,98.75,98.9,-.2,.2]); }}),
  // 1239. The white house round the square: two bent wings with curved balconies, between them the stairs behind a pierced screen under a small gable.
  767279103:h=>{ const floors=[5.3,3,2.95],A=.65,W='limeOld',three=(u:number,half:number,dr:readonly number[]):Hole[][]=>[[blind(u,half,3.35,4.6,dr[0])],[blind(u,half,6.35,7.65,dr[1])],[blind(u,half,9.4,10.65,dr[2])]];
    const many=(...q:Hole[][][])=>floors.map((_,i)=>q.flatMap(r=>r[i])),small=three(4.78,.38,[0,0,0]).map(r=>r.map(o=>w(o.u,.38,o.y0+.1,o.y1-.1,{grid:[2,1]})));void A;
    const rest=([[4,[]],[5,[[2.7,.55]]],[6,[]],[7,[[2.7,.6]]],[8,[]],[9,[[2.1,.55]]],[10,[[1.8,.5]]],[11,[]],[12,[[2.6,.6]]],[13,[]],[14,[]]] as const).map(([e,us])=>[e,unseen(h,e,floors,us,1.05,1.25)] as const);
    return {floors,rows:{0:many(three(2.98,.62,[1,.9,1]),small,three(6.7,.62,[1,.9,.7])),1:[[blind(5.75,.75,3.35,4.6,1)],[roll(5.75,.75,5.4,7.45,1)],[roll(5.75,.75,8.35,10.4,1)]],2:[[],[],[]],3:[[blind(2.05,.7,3.35,4.6,1)],[roll(2.05,.7,5.4,7.45,1)],[roll(2.05,.7,8.35,10.4,.1,{pane:'casement',grid:[2,1]})]],...Object.fromEntries(rest)},look:{wall:W,band:'limeAsh',wide:.1},
      draw:({wall,y,detail})=>{ const end=wall(0),a=wall(1),b=wall(2),c=wall(3),{kit}=end;
        // Long flower sills on brackets before the lights of the end wall; the small light between them in a wrought cage.
        for(const t of [6.15,9.2]) { box(end,'limeAsh',[2,7.6,y+t-.12,y+t,0,.32]);for(const u of [2.3,3.75,5.9,7.35]) box(end,'limeAsh',[u-.12,u+.12,y+t-.42,y+t-.12,0,.2]);rail(end,2.02,7.58,y+t,y+t+.22,.29,detail,'iron',.14); }
        for(const t of [3.35,6.35,9.4]) { border(end,4.78,.6,y+t-.12,y+t+1.4,'limeAsh',.07);if(!detail) { kit.material='iron';for(const u of [4.33,4.63,4.93,5.23]) end.block(u-.01,u+.01,y+t-.05,y+t+1.3,.06,.08);for(const v of [-.02,.6,1.24]) end.block(4.28,5.28,y+t+v,y+t+v+.02,.06,.08); } }
        // Each wing: two closed balconies with square corners against the stairs, four small openings in each breast; a flower sill below.
        for(const [g,u0,u1,end1,sill] of [[a,a.l-4.15,a.l,-1,[4.75,6.9]],[c,0,4.15,1,[1,3.1]]] as const) { for(const t of [5.22,8.22]) {
            tub(g,u0,u1,y+t,y+t+1.12,1,W,end1);for(const u of end1<0 ? [u0+.56,u1-.57] : [u0+.57,u1-.56]) box(g,W,[u-.15,u+.15,y+t-.24,y+t,0,.62],[u-.15,u+.15,y+t-.5,y+t-.24,0,.4]);
            if(detail<2) { const m=(u0+u1)/2,top=y+t+1,at=(v:number)=>1.006+.06*(v-y-t)/1.12,tip=(u:number,v:number,s:number)=>{ const p=[g.at(u-.08,v,at(v)),g.at(u+.08,v,at(v)),g.at(u,v-s*.15,at(v-s*.15))] as const;if(s>0) g.kit.tri(p[1],p[0],p[2],g.out);else g.kit.tri(p[0],p[1],p[2],g.out); };
              g.kit.material='dark';tip(m-.095,top,1);tip(m+.095,top,1);tip(m,top-.15,-1);tip(m,top-.19,1); } }
          box(g,'limeAsh',[sill[0],sill[1],y+2.95,y+3.07,0,.35]);rail(g,sill[0]+.02,sill[1]-.02,y+3.07,y+3.27,.32,detail,'iron',.16); }
        // The stairs: a slab of wall before the corner; in a frame with an arched head a screen of twelve toothed courses, its middle a little hollow.
        const l=b.l,m=l/2,O=.6,X=1.05,H=y+11.02,A='limeAsh',both=(q:readonly (readonly [number,number])[]):Line=>[...q.map(([u,v])=>[m-u,v] as const),...[...q].reverse().filter(([u])=>u>0).map(([u,v])=>[m+u,v] as const)];
        kit.material=W;slab(b,-.05,m-X,y-.6,y+12.7,0,O);slab(b,m+X,l+.05,y-.6,y+12.7,0,O);slab(b,m-X,m+X,H,y+12.7,0,O);slab(b,m-X,m+X,y+5.1,y+5.68,0,O);slab(b,m-X,1.75,y-.6,y+5.1,0,O);slab(b,3,m+X,y-.6,y+5.1,0,O);slab(b,1.75,3,y+4,y+5.1,0,O);
        box(b,'limeDark',[m-X,m+X,y+5.68,y+10.6,0,.06],[m-X,m+X,y+10.6,H,0,.38]);toothed(b,m-X,m+X,y+5.68,H,O-.03,.14,detail,W,12,7);
        for(const s of [-1,1]) { const q=(u:number,v:number):Span=>s<0 ? [m-v,m-u] : [m+u,m+v];box(b,W,[...q(X,X+.2),y+5.5,H+.16,O,O+.06],[...q(.85,.95),H+.16,H+.44,O,O+.07]);box(b,A,[...q(1.56,1.65),y+5.3,y+11.4,O,O+.09],[...q(1.5,1.71),y+11.4,y+11.62,O,O+.15],[...q(1.65,m+.05),y+5.3,y+5.39,O,O+.09]); }
        box(b,W,[m-X,m+X,H,H+.16,O,O+.06],[m-X-.2,m+X+.2,y+5.42,y+5.5,O,O+.1]);const arch=both([[.95,H+.34],[.75,H+.37],[.5,H+.5],[.3,H+.61],[.12,H+.66]]);between(b,W,arch,arch.map(([u,v])=>[u,v+.1] as const),O,O+.07);
        // The gable: a step, then a hollow sweep up to two curls with a keystone between them.
        const G=y+12.7,rim=both([[1.35,G+.25],[1.1,G+.27],[.85,G+.36],[.65,G+.55],[.5,G+.7],[.35,G+.78],[.2,G+.79]]);between(b,W,rim.map(([u])=>[u,G-.02] as const),rim,O-.25,O);between(b,W,rim.map(([u,v])=>[u,v-.1] as const),rim,O,O+.08);
        box(b,W,[m-1.35,m-1.25,G,G+.17,O,O+.08],[m+1.25,m+1.35,G,G+.17,O,O+.08],[-.05,m-1.25,G-.1,G+.02,O,O+.08],[m+1.25,l+.05,G-.1,G+.02,O,O+.08]);
        for(const s of [-1,1]) { disc(b,W,m+s*.37,G+.57,.17,O,O+.1,detail ? 4 : 8);if(!detail) disc(b,A,m+s*.37,G+.57,.08,O+.1,O+.13,6); }between(b,A,[[m-.16,G+.2],[m+.16,G+.2]],[[m-.21,G+.95],[m+.21,G+.95]],O-.25,O+.16);
        // The door in its stone frame; over it a fluted bracket before a raised field with two humps.
        box(b,'timberDark',[1.85,2.9,y+1.7,y+3.95,0,.06]);if(detail<2) { kit.material='glass';for(let i=0;i<5;i++) b.panel(2.02,2.73,y+1.92+i*.39,y+2.2+i*.39,.065); }box(b,A,[1.65,1.85,y+1.6,y+4,O,O+.1],[2.9,3.1,y+1.6,y+4,O,O+.1],[1.63,3.12,y+4,y+4.17,O,O+.13]);
        const hump=both([[.52,y+4.47],[.42,y+4.5],[.33,y+4.62],[.26,y+4.76],[.18,y+4.82],[.1,y+4.8],[0,y+4.71]]);between(b,W,level1(hump,y+4.17),hump,O,O+.05);if(!detail) between(b,A,hump.map(([u,v])=>[u,v-.03] as const),hump,O+.05,O+.075);
        between(b,A,[[m-.1,y+4.17],[m+.1,y+4.17]],[[m-.16,y+4.58],[m+.16,y+4.58]],O,O+.17);box(b,A,[m-.18,m+.18,y+4.58,y+4.63,O,O+.22]);if(!detail) for(const u of [-.07,0,.07]) box(b,'limeDark',[m+u-.01,m+u+.01,y+4.22,y+4.55,O+.17,O+.174]);
        box(b,'limeSand',[1.3,3.45,y+.6,y+1.68,0,O+.35],[1.1,3.65,y+.6,y+1.45,O+.35,O+.7],[.9,3.85,y+.6,y+1.2,O+.7,O+1.05]);
        // The right wing ends two metres farther on than the outline of the map: that piece stands on the outline of 3872 (ribelaRoofs.ts) and has the paint and the eaves of this house.
        const turn=[[29.3,-492.3],[29.3,-490.157],[39.028,-490.046],[39.29,-491.68]] as const,last=along(c,turn[2],turn[3]),more=along(c,turn[0],turn[1]),north=along(c,turn[1],turn[2]);box(more,W,[0,more.l,y+2,y+11.1,0,.02]);box(north,W,[0,north.l,y+2,y+11.1,0,.02]);box(last,W,[0,last.l,y+2,y+11.1,0,.02]);box(north,'tile',[4.5,north.l,y+11.1,y+11.33,-.12,.02]);eave(more,y+11.2,{b:more.l+.48,out:.48,board:'limeOld',gutter:'limeTerra'});eave(north,y+11.2,{a:-.48,out:.48,board:'limeOld',gutter:'limeTerra'});
        for(const g of [end,a,c]) { box(g,'limeSand',[0,g.l,y-1,y+2.3,0,.05]);rubble(g,0,g.l,y+.62,y+2.3,.054,detail,[]);box(g,'limeAsh',[0,g.l,y+2.3,y+2.38,0,.07]); }
        for(const e of [0,1,3,5,7,9,10,12,14]) eave(wall(e),y+(e===9 || e===10 ? 10.35 : 11.2),{out:.48,board:'limeOld',gutter:'limeTerra'});
        // The raised garden before it, its wall along the walk and round the square, the gate before the stairs.
        const q=[[15.6,-515.1],[12.2,-511],[17.5,-505.9],[19.2,-504.1],[21.8,-501.4],[22.6,-497.4],[22.6,-492.5]] as const,r=[[17.5,-514.6],[22,-510.5],[24.7,-507.9],[26.2,-506.4],[28,-504.6],[29.3,-500],[29.3,-492.3]] as const;kit.material='limeSand';strip(kit,r.map(v=>[...v] as [number,number]),q.map(v=>[...v] as [number,number]),y-1.5,y+.62);
        const at=(i:number):Place=>[q[i][0],q[i][1],y-1.15],o={wall:2.1,top:0,foot:'limeSand',stone:'limeGrey',post:3.5,deep:.3};fence(end,[at(0),at(1),at(2)],detail,o);fence(end,[at(3),at(4),at(5),at(6)],detail,o);gate(end,[q[2][0],q[2][1],y-.35],[q[3][0],q[3][1],y-.35],detail,{high:1.4,sheet:.5,paint:'gateGreen'}); }}; },

  // ---- yards: their sides are known from the laser and from above alone
  1575774675:h=>({floors:[4.5],rows:{0:[[]],1:[[]],2:[[]],3:[[]]},look:{wall:'limeAsh',band:'limeAsh',wide:0},draw:({wall,y,detail})=>{ const f=wall(0);for(const u of [18.5,21.7,24.9,28.1]) store(f,u-1.25,u+1.25,y+ground(h,0,u,f.l)-.15,y+Math.max(2.3,ground(h,0,u,f.l)+2.1),detail);lip(f,y+4.45,{out:.3});const g=wall(2);free(g,'tile',[0,g.l,h.lidar!.ridge-.1,h.lidar!.ridge+.02,-.05,.2]); }}),
  1773207766:h=>({floors:[3.1,3],rows:{0:unseen(h,0,[3.1,3],[[2.3,.55]]),1:unseen(h,1,[3.1,3],[[2,.5],[4.6,.5]]),2:[[],[d(2.2,.5,5.45,{y0:3.3,colour:'limeDark',raisedEntry:true,surveyedEntry:true})]],3:[[],[]]},look:{wall:'limeOld',band:'limeOld',wide:0}}),
  1586802887:h=>{ const floors=[3.3,3.2];return {floors,rows:{0:[[d(5.6,.48,2.15,{colour:'timberDark'}),...[2.1,8.8].map(u=>blind(u,.5,1,2.2,.6))],[5.6,8.8].map(u=>blind(u,.5,4.3,5.4,.6))],1:unseen(h,1,floors,[[2.1,.5],[5.3,.5]],.95,1.2),2:unseen(h,2,floors,[[2.2,.5],[5.6,.5]],.95,1.2),3:unseen(h,3,floors,[[3.8,.5]],.95,1.2)},look:{wall:'limeOld',band:'limeOld',wide:.06},draw:({wall,y})=>{ lip(wall(1),y+7.4,{out:.5});lip(wall(3),y+5.05,{out:.35}); }}; },
  225976714:()=>({floors:[3.6],rows:{0:[[]],1:[[]],2:[[]],3:[[]]},look:{wall:'limeAsh',band:'limeAsh',wide:0},draw:({wall,y,detail})=>store(wall(1),1.9,4.5,y-.5,y+2.3,detail)}),
  126532076:()=>({floors:[3.5],rows:{0:[[]],1:[[]],2:[[]],3:[[blind(3,.5,1.2,2.2,.5)]]},look:{wall:'limeAsh',band:'limeAsh',wide:0},draw:({wall,y,detail})=>store(wall(0),2.2,4.8,y-.5,y+2.3,detail)}),
  1173740035:h=>{ const floors=[2.6,2.7];return {floors,rows:{0:[[d(4.9,.48,2.1,{colour:'timberDark'}),...[2,7.7].map(u=>blind(u,.5,.95,2.05,.5))],[2,4.9,7.7].map(u=>blind(u,.5,3.6,4.7,.5))],1:unseen(h,1,floors,[[3.7,.5]],.95,1.1),2:unseen(h,2,floors,[[2.7,.5]],.95,1.1),3:unseen(h,3,floors,[[3.7,.5]],.95,1.1)},look:{wall:'limeCream',band:'limeCream',wide:.06},draw:({wall,y})=>{ lip(wall(0),y+5.3,{out:.35});lip(wall(2),y+4.95,{out:.35}); }}; },
  951490756:h=>{ const floors=[3,3,2.95];return {floors,rows:{0:[[d(5.7,.5,2.15,{colour:'timberDark'}),...[2.4,9].map(u=>blind(u,.55,1,2.2,.5))],...[3,6].map(t=>[2.4,5.7,9].map(u=>blind(u,.55,t+1,t+2.2,.6)))],1:unseen(h,1,floors,[[2.6,.5],[6.6,.5]]),2:unseen(h,2,floors,[[2.3,.55],[5.5,.5],[8.7,.55]]),3:unseen(h,3,floors,[[2.6,.5],[6.6,.5]])},look:{wall:'limeCream',band:'limeCream',wide:.07},draw:({wall,y})=>{ for(const e of [0,1,2,3]) { const g=wall(e);eave(g,y+8.85,{a:-.4,b:g.l+.4,out:.4,board:'limeOld',gutter:'limeTerra'}); } }}; },
  1761403562:()=>({floors:[2.2],rows:Object.fromEntries([0,1,2,3,4,5].map(e=>[e,[e===0 ? [d(1.6,.45,2,{colour:'timberWorn'})] : e%2 ? [] : [w(1.4,.45,.9,1.8,{grid:[2,1]})]]])),look:{wall:'limeCream',band:'limeCream',wide:.06}}),
  1662418973:()=>({floors:[2.1],rows:{0:[[]],1:[[]],2:[[d(4.7,.45,1.55,{colour:'limeDark'})]],3:[[]]},look:{wall:'limeAsh',band:'limeAsh',wide:0}}),
  1092425171:h=>({floors:[3.2,3.05],rows:{0:unseen(h,0,[3.2,3.05],[[1.7,.5],[4.3,.5]]),1:unseen(h,1,[3.2,3.05],[[1.6,.5],[4.2,.5]]),2:unseen(h,2,[3.2,3.05],[[2.1,.5]]),3:[[],[]],4:[[],[]],5:[[],[]]},look:{wall:'limeOld',band:'limeOld',wide:.06}}),
};

export const nicolauFronts569Seeds=Object.keys(sheets).map(Number);
/** A bare recess that passes the floor between two storeys (the doors stand half a storey up) is cut in each of them. */
const halved=(floors:readonly number[],list:readonly (Hole[]|undefined)[]):(Hole[]|undefined)[]=>{ let y=0;const foot=floors.map(t=>{ const v=y;y+=t;return v; }),out=list.map(q=>q && [...q]);
  list.forEach((q,i)=>q?.forEach(o=>{ if(!o.own || !i || o.y0>foot[i]-.005) return;out[i]=out[i]!.map(v=>v===o ? {...o,y0:foot[i]} : v);(out[i-1]??=[]).push({...o,y1:foot[i]}); }));return out; };
/** The openings of a wall are cut from left to right. */
const ordered=(h:House):Sheet|undefined=>{ const s=sheets[h.seed]?.(h);return s && {...s,rows:Object.fromEntries(Object.entries(s.rows).map(([e,list])=>[e,halved(s.floors,list).map(q=>q && [...q].sort((a,b)=>a.u-b.u))]))}; };
/** The openings as measured, by wall and storey: for the test and for the next hand. */
export const nicolauOpenings569=(h:House):Record<number,(Hole[]|undefined)[]>|undefined=>ordered(h)?.rows;
export const nicolau569=(h:House,look:Look):Look=>{
  // Whoever asks for the colours alone brings the house as the map has it, before its corners are corrected.
  const g=nicolau569House(h),own=h.front || !h.lidar ? undefined : ordered(g);
  if(!own) return look;
  return {...dress(g,look,sheet(g,own)),measuredStoreys:true,seam:undefined,parapet:undefined};
};
