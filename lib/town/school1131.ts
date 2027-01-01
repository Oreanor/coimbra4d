import type { CompoundRoof, House, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, type Front } from './castro479.ts';
import { w } from './flores483.ts';
import { balusters, poly } from './bandeira540.ts';
import { faceAt } from './mercury1131.ts';
import { ball, limb } from './monuments/cruzArms.ts';
import { plan } from './surveyKit.ts';
import { door, sheet } from './seaSheet.ts';
import { turned as lathe } from '../../src/world3d/landmarks/parts.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';

// Escola Central de Santa Cruz, by A. R. Adães Bermudes, finished in November 1907: the corner of Avenida Sá da Bandeira and Rua da Manutenção Militar.
// Off two Street View frames of January 2023 from one place, the camera worked out on the plan and the laser (within 0.1 m); the same front on a card of 1922.
// dossiers/today/avenida-sa-da-bandeira/school-trade-1131.md. Heights over the sea, metres along a wall from its left end.
export const SCHOOL=1398894023;
const END=27.26, WEST=[1.5,4.95,8.4,11.85,15.3,18.75,22.2], NEAR=END-1.35, NARROW=NEAR-.65, VENTS=[14.7,18.3,22];
const SLIM=.72, AVENUE=[3.42,6.7], VENTS4=[3.7,7.05], MID=2.265;
type Wall=Parameters<NonNullable<Parameters<typeof sheet>[4]>>[0]['f'];
type Brush={ kit:MeshKit; v:(y:number)=>number; detail:number };

const low=(u:number):Hole=>w(u,.77,44.4,46.55,{grid:[2,3]}), high=(u:number):Hole=>w(u,.77,48.35,50.45,{rise:.32,grid:[2,3]}), vent=(u:number):Hole=>w(u,.42,41.45,42.25,{rise:.2,pane:'plain'});
const slim=(u:number):Hole[]=>[w(u,.46,45.2,46.65,{grid:[2,1]}),w(u,.46,48.5,50.4,{rise:.44,grid:[2,3]})];

/** What the two long walls share: the stone foot, the belts, the frames with ears and the bay beside the tower. `near` is where the slim bay begins (on the street the wall runs on for 1.35 m behind the tower), `to` the way out from it. */
const long=({kit,v,detail}:Brush,f:Wall,us:number[],vents:number[],near:number,to:1|-1,doors:[number,number][])=>{
  const holes=[...doors,...vents.map(u=>[u-.66,u+.66] as [number,number])].sort((a,b)=>a[0]-b[0]),B=(a:number,b:number,y0:number,y1:number,out:number)=>f.block(Math.min(a,b),Math.max(a,b),v(y0),v(y1),0,out);
  kit.material='limeOld'; let a=0; for(const [p,q] of [...holes,[f.l,f.l] as [number,number]]) { if(p>a) f.block(a,p,v(38),v(43),0,.06); a=q; }
  for(const u of vents) { B(u-.66,u+.66,38,41.3,.06); B(u-.66,u+.66,42.62,43,.06); B(u-.66,u-.44,41.3,42.62,.06); B(u+.44,u+.66,41.3,42.62,.06); }
  kit.material='stoneOld'; a=0; for(const [p,q] of [...doors,[f.l,f.l] as [number,number]]) { if(p>a) f.block(a,p,v(43),v(43.22),0,.14); a=q; }
  B(0,f.l,47.35,47.6,.13); f.slab(0,f.l,v(51.95),v(52.35),-.3,.35);
  if(detail>1) return;
  for(const u of us) { const lone=Math.abs(u-1.5)<.01 && to<0;
    for(const s of [-1,1]) { B(u+s*.9,u+s*1.06,46.2,46.78,.07); B(u+s*.9,u+s*1.06,50.0,50.5,.07); }
    if(!lone) B(u-1.05,u+1.05,44.12,44.3,.16); B(u-1.05,u+1.05,48.05,48.25,.16); }
  // the slim bay: a door under a ledge on two brackets, windows over it, a pilaster, a frieze on blocks
  const at=(x:number)=>near+to*x,c=at(SLIM);
  B(c-.72,c+.72,48.2,48.4,.16); B(c-.74,c+.74,43.95,44.1,.1); const o0=to<0 ? -1.35 : 0;B(at(o0),at(1.45),44.5,44.78,.5); B(at(o0),at(1.38),44.34,44.5,.38); for(const x of [.06,1.2]) B(at(x),at(x+.16),43.95,44.34,.3);
  B(at(1.72),at(2.28),40,51.4,.11); B(at(1.66),at(2.34),39.5,41.5,.17); B(at(o0),at(2.28),51.28,51.42,.16);
  kit.material='azulejoWhite'; f.panel(Math.min(at(o0),at(2.28)),Math.max(at(o0),at(2.28)),v(51.42),v(51.95),.02);
  kit.material='stoneOld'; for(let x=o0+.1;x<2.2;x+=.52) { B(at(x),at(x+.16),51.42,51.95,.3); if(!detail && x<1.7) { const u=at(x+.34);kit.material='leaf';f.panel(u-.08,u+.08,v(51.55),v(51.82),.03);kit.material='stoneOld'; } }
  kit.material='limeOld'; const o=f.point(at(1.6),-.05),y=v(52.4);f.slab(at(1.6)-.24,at(1.6)+.24,y-.1,y+.16,-.29,.19);lathe(kit,o[0],o[1],[[.13,y+.16],[.1,y+.24],[.24,y+.38],[.29,y+.56],[.27,y+.68],[.3,y+.72],[.22,y+.84],[0,y+.9]],detail ? 8 : 14);
};

/** The leaves of a door over its plain ground: in each a sunk panel with a boss at the head, a tall light behind wrought iron, two panels below. */
const leavesOf=({kit,v,detail}:Brush,f:Wall,u:number,half:number,n:number,foot:number,top:number,colour:string)=>{
  if(detail>1) return;
  const w=half*2/n,t=(k:number)=>v(top-(top-foot)*k),at=-.16,B=(a:number,b:number,y0:number,y1:number,d:number)=>f.block(a,b,y0,y1,at,at+d);
  for(let i=0;i<n;i++) { const a=u-half+w*i,b=a+w,m=(a+b)/2,r=w*.31;
    kit.material=colour as typeof kit.material;B(a,b,t(1),t(0),.032);
    kit.material='glassCandle';f.panel(m-r,m+r,t(.63),t(.255),at+.036);
    kit.material=colour as typeof kit.material;
    for(const [p,q] of [[a+.01,m-r],[m+r,b-.01]] as const) B(p,q,t(1),t(0),.07);
    for(const [p,q] of [[.03,0],[.255,.215],[.67,.63],[.74,.72],[1,.965]] as const) B(m-r,m+r,t(p),t(q),.07);
    if(detail) continue;
    B(m-r*.72,m+r*.72,t(.185),t(.06),.055);B(m-r*.72,m+r*.72,t(.935),t(.77),.055);
    const g=faceAt(kit,f,m,0,at);for(const k of [.122,.852]) ball(g,g.at(0,t(k),.03),r*.3,10,6);
    // the iron: four uprights with a ring in the middle, a scroll in each corner
    kit.material='ironPale';for(const s of [-.62,-.2,.2,.62]) f.block(m+r*s-.008,m+r*s+.008,t(.63),t(.255),at+.045,at+.06);
    for(const k of [.3,.4425,.585]) for(const s of [-.42,.42]) { const c=8;for(let j=0;j<c;j++) { const A=j/c*Math.PI*2,E=(j+1)/c*Math.PI*2,R=r*.3;
      poly(kit,f,[[A,R],[E,R],[E,R-.014],[A,R-.014]].map(([x,q])=>[m+r*s+Math.cos(x)*q,t(k)+Math.sin(x)*q] as const),at+.045,at+.06); } } }
};

/** The corner: a portal under a gable, two arched lights behind a balustrade, a clock on tiles under a round pediment with the arms of the kingdom. */
const tower=({kit,v,detail}:Brush,f:Wall)=>{
  const g=faceAt(kit,f,MID,0),B=(a:number,b:number,y0:number,y1:number,d:number)=>f.block(MID+a,MID+b,v(y0),v(y1),0,d),S=(a:number,b:number,y0:number,y1:number,d0:number,d1:number)=>f.slab(MID+a,MID+b,v(y0),v(y1),d0,d1),n=detail>1 ? 5 : detail ? 8 : 18;
  /** A flat band bent over a middle, from one radius to another, closed on all sides. */
  const ring=(y:number,r0:number,r1:number,d0:number,d1:number,k=n,from=0,to=Math.PI)=>{ for(let i=0;i<k;i++) { const A=from+(to-from)*i/k,E=from+(to-from)*(i+1)/k;poly(kit,f,[[A,r0],[A,r1],[E,r1],[E,r0]].map(([t,r])=>[MID-Math.cos(t)*r,v(y)+Math.sin(t)*r] as const),d0,d1); } };
  // two steps to the door; stone all over, a pilaster up either edge
  kit.material='stoneOld';B(-1.08,1.08,38.5,40.92,.3);B(-1.08,1.08,38.5,40.7,.62);
  kit.material='limeOld';
  for(const s of [-1,1]) { const P=(a:number,b:number,y0:number,y1:number,d:number)=>B(Math.min(s*a,s*b),Math.max(s*a,s*b),y0,y1,d);
    P(1.58,2.25,41.6,47.35,.14);P(1.5,2.3,38.5,41.45,.3);P(1.46,2.34,41.45,41.6,.34);P(1.58,2.2,47.6,53.85,.12);
    P(1.12,1.58,44.25,47.35,.05);P(1.3,1.58,47.6,51.3,.05);
    // the column of the portal on its own foot, and what it carries
    P(1.1,1.72,38.5,41.1,.56);P(1.06,1.76,41.1,41.22,.6);
    const [x,z]=f.point(MID+s*1.4,.36),y=(h:number)=>v(h);kit.material='stoneOld';
    lathe(kit,x,z,[[.25,y(41.22)],[.25,y(41.3)],[.19,y(41.38)],[.2,y(41.44)],[.175,y(41.5)],[.165,y(43.55)],[.19,y(43.58)],[.17,y(43.64)],[.27,y(43.95)],[0,y(43.96)]],detail ? 8 : 16);
    P(1.12,1.68,43.95,44.08,.62);kit.material='limeOld';P(1.14,1.66,44.08,44.4,.56);kit.material='stoneOld';P(1.08,1.74,44.4,44.55,.66);kit.material='limeOld';P(1.28,1.66,44.55,46.3,.3);
    if(!detail) { kit.material='stoneOld';for(let c=41.95;c<53.6;c+=.48) if(Math.abs(c-47.5)>.3) P(1.58,2.24,c,c+.02,c<47.4 ? .146 : .126); }
    // a cone of carved leaves on either shoulder of the gable
    kit.material='limeOld';S(s*1.5-.17,s*1.5+.17,46.5,46.68,.05,.4);const [px,pz]=f.point(MID+s*1.5,.22);lathe(kit,px,pz,[[.1,y(46.68)],[.08,y(46.76)],[.17,y(46.9)],[.18,y(47.02)],[.11,y(47.2)],[0,y(47.32)]],detail ? 7 : 12);
  }
  // the blind half-round over the door, its moulding, the gable
  kit.material='limeCream';poly(kit,f,[[MID-1.12,v(44.08)],[MID+1.12,v(44.08)],[MID+1.12,v(44.7)],...Array.from({length:n-1},(_,i)=>{ const t=(i+1)/n*Math.PI;return [MID+Math.cos(t)*1.12,v(44.7)+Math.sin(t)*1.12] as const; }),[MID-1.12,v(44.7)]],0,.08);
  kit.material='stoneOld';ring(44.7,1.05,1.24,0,.36);kit.material='limeOld';ring(44.7,1.24,1.4,0,.28);
  /** the wall left between the arch and the gable */
  const roof=(u:number)=>47.2-.47*Math.abs(u),m=detail ? 8 : 20;
  for(let i=0;i<m;i++) { const a=-1.66+3.32*i/m,b=-1.66+3.32*(i+1)/m,q=(u:number)=>Math.abs(u)<1.3 ? 44.7+Math.sqrt(1.69-u*u) : 44.55,Q=(u:number,y:number)=>g.at(u,v(y),.2);
    if(q(a)<roof(a) || q(b)<roof(b)) kit.quad(Q(a,Math.min(q(a),roof(a))),Q(b,Math.min(q(b),roof(b))),Q(b,roof(b)),Q(a,roof(a)),g.out); }
  kit.material='stoneOld';
  for(const s of [-1,1]) for(const [dy,th,d] of [[0,.12,.62],[-.12,.1,.5]] as const) poly(kit,f,[[0,0],[1.95,-.92]].flatMap(([u,y])=>[[MID+s*u,v(47.28+y+dy)] as const]).concat([[MID+s*1.95,v(47.28-.92+dy-th)] as const,[MID,v(47.28+dy-th)] as const]),0,d);
  if(detail<2) for(const s of [-1,1]) for(let u=.3;u<1.9;u+=.32) poly(kit,f,[[MID+s*u,v(47.06-.47*u)],[MID+s*(u+.15),v(47.06-.47*(u+.15))],[MID+s*(u+.15),v(46.9-.47*(u+.15))],[MID+s*u,v(46.9-.47*u)]],.1,.44);
  // the ledge with an urn, the balustrade, three little columns
  B(-2.38,2.38,47.35,47.6,.34);
  kit.material='limeOld';if(detail<2) balusters(f as never,MID-1.3,MID+1.3,v(47.62),.14,detail,.84,.17);
  { const [x,z]=f.point(MID,.42),y=(h:number)=>v(h);S(-.17,.17,47.4,47.62,.25,.6);lathe(kit,x,z,[[.13,y(47.62)],[.1,y(47.7)],[.25,y(47.86)],[.29,y(48.05)],[.27,y(48.14)],[.3,y(48.2)],[.16,y(48.27)],[0,y(48.3)]],detail ? 8 : 14); }
  for(const u of [-1.2,0,1.2]) { const [x,z]=f.point(MID+u,.1);lathe(kit,x,z,[[.13,v(48.5)],[.09,v(48.62)],[.085,v(50.05)],[.1,v(50.08)],[.15,v(50.25)],[0,v(50.26)]],detail ? 6 : 12);B(u-.16,u+.16,50.25,50.36,.26); }
  for(const u of [-.62,.62]) for(let i=0,k=detail ? 6 : 12;i<k;i++) { const A=Math.PI*i/k,E=Math.PI*(i+1)/k;poly(kit,f,[[A,.48],[A,.66],[E,.66],[E,.48]].map(([t,r])=>[MID+u-Math.cos(t)*r,v(50.25)+Math.sin(t)*r] as const),0,.12); }
  // the frieze of tiles between blocks
  B(-1.45,1.45,51.3,51.42,.14);kit.material='azulejoWhite';f.panel(MID-1.4,MID+1.4,v(51.42),v(52.1),.03);
  if(!detail) for(const u of [-.9,-.3,.3,.9]) { kit.material='leaf';for(const [du,dy] of [[-.11,0],[.11,0],[0,-.12]] as const) f.panel(MID+u+du-.05,MID+u+du+.05,v(51.66+dy),v(51.82+dy),.035);kit.material='limeTerra';f.panel(MID+u-.06,MID+u+.06,v(51.76),v(51.9),.038); }
  kit.material='stoneOld';for(const u of [-1.32,-.6,0,.6,1.32]) { B(u-.1,u+.1,51.42,52.1,.24);B(u-.14,u+.14,51.96,52.1,.3); }B(-1.5,1.5,52.1,52.36,.34);
  // the round pediment: its wall, the tiles, the moulding on blocks, the two shoulders
  kit.material='limeOld';S(-2.2,2.2,52,53.85,-1.1,.02);ring(53.9,0,1.62,-1.1,.02);S(-2.2,2.2,53.84,54.3,-1.1,.02);
  kit.material='azulejoWhite';poly(kit,f,[[MID-1.38,v(52.5)],[MID+1.38,v(52.5)],[MID+1.38,v(53.4)],...Array.from({length:n-1},(_,i)=>{ const t=(i+1)/n*Math.PI;return [MID+Math.cos(t)*1.38,v(53.4)+Math.sin(t)*1.38] as const; }),[MID-1.38,v(53.4)]],0,.05);
  kit.material='limeOld';ring(53.4,1.38,1.6,0,.16);for(const s of [-1,1]) B(s<0 ? -1.6 : 1.38,s<0 ? -1.38 : 1.6,52.36,53.4,.16);
  garland(kit,g,v,detail);
  kit.material='stoneOld';ring(53.5,.5,.72,.05,.16,n*2,0,Math.PI*2);for(const [u,y] of [[0,.8],[0,-.8],[.8,0],[-.8,0]] as const) B(u-.1,u+.1,53.5+y-.1,53.5+y+.1,.19);
  kit.material='limeFaint';kit.fan(Array.from({length:n*2},(_,i)=>g.at(Math.cos(i/n*Math.PI)*.5,v(53.5)+Math.sin(i/n*Math.PI)*.5,.09)),g.out);
  kit.material='iron';for(const [a,r,t] of [[-.35,.27,.035],[2.25,.4,.025]] as const) { const x=Math.sin(a),y=Math.cos(a),p=(q:number,s:number)=>g.at(x*q+y*s,v(53.5)+y*q-x*s,.11);kit.quad(p(-.09,-t),p(-.09,t),p(r,t*.4),p(r,-t*.4),g.out); }
  if(!detail) for(let i=0;i<12;i++) { const a=i/12*Math.PI*2,x=Math.sin(a),y=Math.cos(a),p=(q:number,s:number)=>g.at(x*q+y*s,v(53.5)+y*q-x*s,.1);kit.quad(p(.4,-.012),p(.4,.012),p(.47,.012),p(.47,-.012),g.out); }
  kit.material='stoneOld';for(const s of [-1,1]) { const S2=(a:number,b:number,y0:number,y1:number,d:number)=>S(Math.min(s*a,s*b),Math.max(s*a,s*b),y0,y1,-1.15,d);
    S2(1.55,2.3,53.85,54,.2);S2(1.7,2.6,54.3,54.42,.5);S2(1.7,2.7,54.42,54.58,.62);for(const u of [1.72,2.12]) B(Math.min(s*u,s*(u+.16)),Math.max(s*u,s*(u+.16)),54,54.3,.42); }
  ring(54.35,1.72,1.86,-1.15,.5);ring(54.35,1.86,2.02,-1.15,.62);
  if(detail<2) for(let i=1;i<12;i++) if(Math.abs(i-6)>1) { const t=i/12*Math.PI,w0=.055;poly(kit,f,[[t-w0,1.5],[t-w0,1.72],[t+w0,1.72],[t+w0,1.5]].map(([a,r])=>[MID-Math.cos(a)*r,v(54.35)+Math.sin(a)*r] as const),.02,.4); }
  arms(kit,g,v,detail);
};
/** Leaves and flowers on the tiles round the clock: yellow to the left, red to the right, a blue ribbon below. */
const garland=(kit:MeshKit,g:ReturnType<typeof faceAt>,v:(y:number)=>number,detail:number)=>{
  if(detail>1) return; const dab=(u:number,y:number,r:number,a:number,thin:number,d=.056)=>{ const x=Math.cos(a),h=Math.sin(a),p=(s:number,t:number)=>g.at(u+x*s*r-h*t*r*thin,v(y)+h*s*r+x*t*r*thin,d);kit.quad(p(-1,0),p(0,-1),p(1,0),p(0,1),g.out); };
  const n=detail ? 12 : 30;
  for(let i=0;i<n;i++) { const a=-.35+(Math.PI+.7)*i/(n-1),r=1.06+.12*Math.sin(i*2.4),u=Math.cos(a)*r,y=53.42+Math.sin(a)*r*.98;if(y<52.62) continue;
    kit.material=i%3 ? 'leaf' : 'green';dab(u,y,.17,a+Math.PI/2+(i%2 ? .6 : -.6),.34); if(i%3===0) { kit.material=u<0 ? 'ochre' : 'limeCrimson';dab(u+.05*Math.sin(i),y+.05,.1,.4,1,.06); } }
  kit.material='limeUltra';for(let i=0,k=detail ? 5 : 11;i<k;i++) { const u=-1.2+2.4*i/(k-1);if(Math.abs(u)>.14) dab(u,52.62+.05*Math.sin(i*1.9),.13,i%2 ? .35 : -.35,.3); }
};
/** The shield with the arms of the kingdom in a scrolled frame, the crown over it. */
const arms=(kit:MeshKit,g:ReturnType<typeof faceAt>,v:(y:number)=>number,detail:number)=>{
  const k=detail ? 5 : 9,l=(...p:(readonly [number,number,number,number,number])[])=>limb(g,p.map(([u,y,d,a,b])=>[u,v(y),d,a,b] as const),k);
  kit.material='limeOld';
  // the block behind it, wider at the top
  l([0,54.85,.3,.3,.3],[0,55.05,.42,.44,.3],[0,55.7,.45,.5,.3],[0,56.2,.42,.52,.3],[0,56.5,.4,.36,.28],[0,56.72,.38,.24,.24]);
  for(const s of [-1,1]) { l([s*.5,56.45,.5,.06,.08],[s*.42,56.58,.52,.1,.1],[s*.28,56.52,.55,.08,.09],[s*.3,56.42,.57,.04,.06]);l([s*.52,55.3,.45,.06,.08],[s*.5,55.05,.55,.1,.11],[s*.34,54.98,.6,.1,.1],[s*.3,55.12,.62,.05,.06]); }
  l([-.34,54.95,.5,.05,.07],[-.16,54.78,.58,.1,.1],[0,54.72,.6,.12,.11],[.16,54.78,.58,.1,.1],[.34,54.95,.5,.05,.07]);
  if(detail<2) {
    const S=(w0:number,y0:number,y1:number,d:number,tip:number)=>{ const p:(readonly [number,number])[]=[[-w0,y1],[w0,y1],[w0,y0+tip],[w0*.72,y0+tip*.4],[0,y0],[-w0*.72,y0+tip*.4],[-w0,y0+tip]];kit.fan(p.slice().reverse().map(([u,y])=>g.at(u,v(y),d)),g.out);
      for(let i=0;i<p.length;i++) { const a=p[i],b=p[(i+1)%p.length],o=g.at((a[0]+b[0])/2,0,0).sub(g.at(0,0,0)).add(v3(0,(a[1]+b[1])/2-(y0+y1)/2,0));kit.quad(g.at(a[0],v(a[1]),d),g.at(b[0],v(b[1]),d),g.at(b[0],v(b[1]),d-.14),g.at(a[0],v(a[1]),d-.14),o); } };
    kit.material='stoneOld';S(.35,55.18,56.3,.79,.34);kit.material='limeOld';S(.2,55.38,56.06,.83,.2);
    if(!detail) { kit.material='stoneOld';const q=(u:number,y:number,r:number,d:number)=>{ const p=(a:number,b:number)=>g.at(u+a*r,v(y)+b*r,d);kit.quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),g.out); };
      for(const [u,y] of [[0,55.75],[-.11,55.75],[.11,55.75],[0,55.9],[0,55.59]] as const) q(u,y,.04,.84);kit.material='limeOld';for(const [u,y] of [[-.27,56.18],[0,56.19],[.27,56.18],[-.275,55.85],[.275,55.85],[-.24,55.52],[.24,55.52]] as const) q(u,y,.045,.8); }
  }
  // the crown: a band, five arches, a ball
  const [o,t]=[g.at(0,0,.38),detail ? 8 : 16];lathe(kit,o.x,o.z,[[.3,v(56.7)],[.33,v(56.74)],[.33,v(56.86)],[.3,v(56.9)],[.36,v(57.02)],[.38,v(57.16)],[.3,v(57.32)],[.1,v(57.38)],[0,v(57.38)]],t);
  ball(g,g.at(0,v(57.47),.38),.1,t,detail ? 4 : 7); if(!detail) for(let i=0;i<8;i++) { const a=i/8*Math.PI*2;ball(g,g.at(Math.cos(a)*.35,v(57.08),.38+Math.sin(a)*.35),.07,6,4); }
};

const colours=(year:number):Partial<Look>=>({frontAfar:true,...(year===2026 ? {wall:'limeSky',band:'stoneOld',wide:.16} : {wall:'limeCream',band:'stoneOld',wide:.16})});
const schoolSheet=(h:House,year:number):Front=>{ const leafOf=year===2026 ? 'limeCrimson' : 'tileGreen';
  return sheet(h,[44.2,47.95,52.4],{
    0:[door(1.5,.95,44.1,{colour:'bronzeWorn'}),w(1.5,.95,44.24,46.5,{pane:'plain'}),door(NARROW,.47,43.85,{colour:leafOf,blind:true}),...VENTS.map(vent),...WEST.slice(1).map(low),...WEST.map(high),...slim(NARROW)],
    1:[],5:[],2:[door(MID,1.1,44.05,{colour:leafOf,blind:true}),...[-.62,.62].map(x=>w(MID+x,.42,48.5,50.25,{rise:.42,grid:[2,1]}))],3:[],
    4:[door(SLIM,.47,43.85,{colour:leafOf,blind:true}),...VENTS4.map(vent),...AVENUE.map(low),...AVENUE.map(high),...slim(SLIM)],
  },colours(year),({kit,v,detail,side})=>{
    const own=side,brush={kit,v,detail};
    leavesOf(brush,own(2),MID,1.1,3,40.94,44.05,leafOf);leavesOf(brush,own(0),NARROW,.47,2,40.75,43.85,leafOf);leavesOf(brush,own(4),SLIM,.47,2,40.75,43.85,leafOf);
    long(brush,own(0),WEST,VENTS,NEAR,-1,[[.3,2.7],[NARROW-.64,NARROW+.64]]);
    long(brush,own(4),AVENUE,VENTS4,0,1,[[-.1,1.3]]);
    // quoins at the far ends
    kit.material='limeOld'; for(const k of [0,4]) { const f=own(k); for(let y=43.3,i=0;y<51.8;y+=.5,i++) if(Math.abs(y-47.4)>.3) { const q=i%2 ? .8 : .55; f.block(k ? f.l-q : 0,k ? f.l : q*.35,v(y),v(Math.min(y+.47,51.9)),0,.06); } }
    // the returns of the corner are of its stone
    kit.material='limeOld'; for(const k of [1,3]) { const f=own(k); f.block(0,f.l,v(38),v(51.6),0,.02); }
    tower(brush,own(2));
  }); };
/** The old wings under their own roof, as the laser of 2024 has it, with the dormers of the photographs. */
export const schoolRoof=(h:House,year:number):CompoundRoof=>{
  const r=h.outline!,a=plan(r,0),b=plan(r,4),box=(s:typeof a,u:number)=>({ring:s.dormerBox(u-.6,u+.6,.15,2.4),plane:[0,0,53.5] as RoofPlane,dormer:true,tiled:true,gable:.3,cheeks:year===2026 ? 'limeCrimson' as const : 'tileGreen' as const});
  // west and east slope of the street wing, front and back slope of the avenue wing, the flat part in the yard, the slope over its rounded end, the low part in the north-east
  return {slopes:[[.728,-.183,52.42],[-.702,.182,57.42],[.108,-.746,72.9],[-.087,.74,36.83],[0,0,53.7],[0,8,28.4],[-.306,.455,49.24],[0,0,54.1],[0,0,51.2]],groups:[[0,1,2],[2,3,0],[0,4,5,2],[6,7,5,2,0],[0,8,2]],caps:[box(a,19.7),box(a,23.2),box(b,3.42),box(b,6.7)]};
};
export const school2026=(h:House):Front=>schoolSheet(h,2026);
export const school1934Plot=(h:House):House=>h.seed!==SCHOOL || h.front || h.outline?.length!==17 ? h : {...h,eaves:undefined,lidar:{eaves:52.4,ridge:55,compound:schoolRoof(h,1934)}};
export const school1934=(h:House,look:Look):Look=>h.seed!==SCHOOL || !h.lidar?.compound ? look : {...dress(h,look,schoolSheet(h,1934)),seam:undefined,parapet:undefined,openEaves:undefined,chimneys:0,roof:{...look.roof,over:0,compound:schoolRoof(h,1934)}};
