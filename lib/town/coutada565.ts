import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import * as THREE from 'three';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, wallOf, type Front } from './castro479.ts';
import { boards, roll, w } from './flores483.ts';
import { line, type Wall } from './saragoca510.ts';
import { front, G21, poly, rails } from './bandeira540.ts';
import { coutada565Plans } from './coutada565Roofs.ts';
import { besideFourteen, coutadaDrive, coutadaSlope, coutadaYardEdge } from './coutadaYard.ts';

// Rua da Coutada, a footpath up the slope of Santa Clara, 2026. No street view goes along it: what is seen of its houses
// was measured on the Street View of June 2026 from Rua Coelho da Rocha below, and the roofs on the laser of 2024.
// What nobody has photographed is left plain. See dossiers/today/rua-da-coutada/README.md. Metres along the wall from its left end, heights over the floor.

type Rows=Parameters<typeof front>[0]['rows'];
const range=(n:number)=>Array.from({length:n},(_,i)=>i);
const UP=new THREE.Vector3(0,1,0);
const pt=(f:Wall,u:number,o:number,y:number)=>{ const [x,z]=f.point(u,o); return new THREE.Vector3(x,y,z); };
/** Windows nobody has photographed: one to about three metres of wall, behind their blinds. */
const plain=(l:number,n=1,ground=true):Rows=>range(n).map(i=>i || ground ? range(Math.max(1,Math.floor(l/3))).map((_,j,all)=>roll(l*(j+.5)/all.length,.5,1,2.1,((i*3+j*5)%4)/4+.1,G21)) : []);
/** A chimney that stands so far behind the wall. */
const stack=(kit:MeshKit,f:Wall,u:number,half:number,y0:number,y1:number,back:number,colour='white')=>{ kit.material=colour; f.slab(u-half,u+half,y0,y1,-back-.5,-back); kit.material='limeGrey'; f.slab(u-half-.06,u+half+.06,y1,y1+.1,-back-.56,-back+.06); };
/** A canopy of tiles that falls away from the wall. */
const canopy=(kit:MeshKit,f:Wall,a:number,b:number,y:number,out:number,drop=.25)=>{ const q=(u:number,o:number,h:number)=>pt(f,u,o,h); kit.material='tile'; kit.loft([q(a,-.02,y-.1),q(a,-.02,y),q(b,-.02,y),q(b,-.02,y-.1)],[q(a,out,y-drop-.1),q(a,out,y-drop),q(b,out,y-drop),q(b,out,y-drop-.1)],[true,true]); };
/** Shut leaves of white slats over a whole window, in so many leaves. */
const slats=(kit:MeshKit,f:Wall,a:number,b:number,y0:number,y1:number,leaves:number,detail:number)=>{
  kit.material='white'; f.slab(a,b,y0,y1,.005,.03); if(detail>1) return;
  for(const i of range(leaves)) {
    const u=a+(b-a)*i/leaves, v=a+(b-a)*(i+1)/leaves; kit.material='white'; for(const [p,q] of [[u+.01,u+.07],[v-.07,v-.01]] as const) f.slab(p,q,y0,y1,.03,.055); for(const q of [y0,y1-.07]) f.slab(u+.07,v-.07,q,q+.07,.03,.055);
    kit.material='limeGrey'; f.slab(v-.01,Math.min(b,v+.01),y0,y1,.03,.034); if(detail) continue; const n=Math.round((y1-y0-.14)/.1); for(const k of range(n)) f.slab(u+.07,v-.07,y0+.09+k*.1,y0+.11+k*.1,.03,.036);
  }
};
/** A thin rail filled with leaning crosses. */
const crossed=(kit:MeshKit,f:Wall,a:number,b:number,y0:number,y1:number,at:number,detail:number)=>{
  f.slab(a,b,y1-.04,y1,at-.02,at+.02); f.slab(a,b,y0+.03,y0+.06,at-.015,at+.015); const n=Math.round((b-a)/(detail ? 1.3 : .45));
  for(const i of range(n+1)) { const u=a+(b-a)*i/n; f.slab(Math.max(a,u-.012),Math.min(b,u+.012),y0,y1,at-.012,at+.012); if(i<n && detail<2) for(const k of [0,1]) kit.beam(pt(f,u,at,k ? y1-.04 : y0+.05),pt(f,a+(b-a)*(i+1)/n,at,k ? y0+.05 : y1-.04),.018,.018,UP); }
};

/** The stair along nº 14, its landing before house 6259, the yard under it and the slope beside. Heights over the sea. */
const LANDING=30.08, YARD=27.3, FOOT=27.5, STEP:readonly [number,number]=[5.5,9.7], OUT=1.25;
/** The yard ends here under the landing, metres along the wall of nº 14: farther in the laser has solid land right under it. */
const BACK=-.8;
const yard=(kit:MeshKit,detail:number)=>{
  const q=(u:number,o:number,y:number)=>{ const [x,z]=besideFourteen(u,o); return new THREE.Vector3(x,y,z); };
  const slab=(p:readonly (readonly [number,number])[],y0:number,y1:number)=>kit.loft(p.map(([u,o])=>q(u,o,y0)),p.map(([u,o])=>q(u,o,y1)),[true,true]);
  /** An upright strip between two places, its foot and its head each falling evenly. */
  const strip=(a:readonly [number,number],b:readonly [number,number],wide:number,[a0,a1]:readonly [number,number],[b0,b1]:readonly [number,number])=>{
    const l=Math.hypot(b[0]-a[0],b[1]-a[1]), n=[-(b[1]-a[1])/l*wide/2,(b[0]-a[0])/l*wide/2], end=(p:readonly [number,number],y0:number,y1:number)=>[q(p[0]-n[0],p[1]-n[1],y0),q(p[0]+n[0],p[1]+n[1],y0),q(p[0]+n[0],p[1]+n[1],y1),q(p[0]-n[0],p[1]-n[1],y1)];
    kit.loft(end(a,a0,a1),end(b,b0,b1),[true,true]);
  };
  // the floor of the yard, and the slope on its edge
  kit.material='limeGrey'; slab([[BACK,-.1],[9.75,-.1],[9.75,2.1],[0,2.1],[BACK,2]],YARD-.4,YARD);
  const place=(i:number,j:number)=>{ const [u,o]=coutadaYardEdge[i]; return q(u,o+(5.9-o)*j/4,coutadaSlope[i][j]); };
  kit.material='hedge'; for(const i of range(coutadaYardEdge.length-1)) for(const j of range(4)) {
    const [a,b,c,d]=[place(i,j),place(i+1,j),place(i+1,j+1),place(i,j+1)];
    for(const t of [[a,b,c],[a,c,d]]) { const n=new THREE.Vector3().subVectors(t[1],t[0]).cross(new THREE.Vector3().subVectors(t[2],t[0])).normalize(); kit.tri(t[0],t[1],t[2],n.y<0 ? n.negate() : n); }
  }
  // down the three free sides the sod goes into the land, which is drawn in coarser steps
  const last=coutadaYardEdge.length-1, rim=[...range(5).map(j=>[0,j] as const),...range(last).slice(1).map(i=>[i,4] as const),...range(5).map(j=>[last,4-j] as const)], sunk=(p:THREE.Vector3)=>{ const q=new THREE.Vector3(besideFourteen(2,3)[0],p.y,besideFourteen(2,3)[1]).sub(p).setLength(-.45); return p.clone().add(q).setY(p.y-.5); };
  for(const i of range(rim.length-1)) { const [a,b]=[place(...rim[i]),place(...rim[i+1])], [c,d]=[sunk(b),sunk(a)]; for(const t of [[a,b,c],[a,c,d]]) { const n=new THREE.Vector3().subVectors(t[1],t[0]).cross(new THREE.Vector3().subVectors(t[2],t[0])).normalize(); kit.tri(t[0],t[1],t[2],n.y<0 ? n.negate() : n); } }
  // the low wall that holds it: red, its head climbs with the slope to the corner of the house
  for(const i of range(coutadaYardEdge.length-1).slice(1)) { const top=(k:number)=>coutadaSlope[k][0]+.3; kit.material='terracotta'; strip(coutadaYardEdge[i],coutadaYardEdge[i+1],.2,[YARD-.3,top(i)],[YARD-.3,top(i+1)]); }
  const post=(u:number,o:number,y:number)=>{ kit.material='terracotta'; slab([[u-.15,o-.15],[u+.15,o-.15],[u+.15,o+.15],[u-.15,o+.15]],YARD-.3,y); }; post(8.3,2.1,28.45); post(9.72,OUT,28.5);
  // the land beside the landing, behind the back of the yard
  kit.material='hedge'; slab([[-3.45,1],[BACK,1.2],[BACK,2],[-1.5,1.9],[-3.6,.95]],LANDING-1,LANDING-.25);
  // the walls round the yard are red; the one across it under the landing has a window and a door towards the street
  const face=(a:number,b:number,y0:number,y1:number,o0:number,o1:number)=>slab([[a,o0],[b,o0],[b,o1],[a,o1]],y0,y1);
  kit.material='terracotta'; face(0,STEP[0],YARD-.3,LANDING-.25,-.02,.02); slab([[BACK,-.25],[0,-.1],[0,.02],[BACK,-.14]],YARD-.3,LANDING-.25);
  const back=(o0:number,o1:number,y0:number,y1:number,d:number)=>slab([[BACK-.2,o0],[BACK+d,o0],[BACK+d,o1],[BACK-.2,o1]],y0,y1);
  kit.material='terracotta'; back(-.35,2,YARD-.3,LANDING-.25,0);
  if(detail<2) {
    kit.material='white'; back(.92,1.92,YARD+.95,YARD+2.05,.03); kit.material='glass'; back(1,1.84,YARD+1.03,YARD+1.5,.04); kit.material='limeGrey'; back(1,1.84,YARD+1.5,YARD+1.97,.05);
    kit.material='white'; back(.06,.8,YARD,YARD+2.08,.03); kit.material='timberDark'; back(.13,.73,YARD,YARD+2,.045);
  }
  // the landing
  const edge:readonly (readonly [number,number])[]=[[-3.45,1],[-.1,OUT],[STEP[0],OUT]];
  kit.material='limeFaded'; slab([...edge,[STEP[0],0],[0,0],[-2.95,-.68]],LANDING-.28,LANDING-.04); kit.material='limeGrey'; slab([...edge,[STEP[0],0],[0,0],[-2.95,-.68]],LANDING-.04,LANDING);
  // fourteen risers down to the pavement, under them a slanting slab, outside a beam
  const n=14, rise=(LANDING-FOOT)/n, tread=(STEP[1]-STEP[0])/(n-1); kit.material='limeGrey';
  if(detail>1) strip([STEP[0],OUT/2],[STEP[1],OUT/2],OUT,[LANDING-.35,LANDING],[FOOT-.1,FOOT+.1]);
  else for(const i of range(n-1)) { const y=LANDING-rise*(i+1), u=STEP[0]+tread*i; face(u,u+tread+.02,y-.2,y,0,OUT-.1); }
  kit.material='limeFaded'; strip([STEP[0],OUT-.05],[STEP[1],OUT-.05],.12,[LANDING-.45,LANDING+.02],[FOOT-.3,FOOT+.12]); strip([STEP[0],(OUT-.1)/2],[STEP[1],(OUT-.1)/2],OUT-.12,[LANDING-.45,LANDING-.36],[FOOT-.35,FOOT-.16]);
  // black wrought rails along both
  kit.material='iron'; const line3=[...edge.map(([u,o])=>[u,o-.06,LANDING] as const),[STEP[1],OUT-.06,FOOT+.1] as const];
  for(const i of range(3)) {
    const [a,b]=[line3[i],line3[i+1]], l=Math.hypot(b[0]-a[0],b[1]-a[1]), m=Math.max(1,Math.round(l/(detail ? .9 : .15))), at=(t:number,y:number)=>q(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t+y);
    for(const y of [.14,.92]) kit.beam(at(0,y),at(1,y),y>.5 ? .05 : .03,.035,UP,[true,true]);
    for(const k of range(m+1)) kit.beam(at(k/m,0),at(k/m,.92),.022,.022,new THREE.Vector3(1,0,0));
  }
};
/** The south wall of nº 14 over that stair: a door between two windows. Its storey starts at 30.55. */
const FOURTEEN=775568243, overStair:Hole[]=[roll(2.6,.42,.33,1.45,.97,G21),w(5,.36,LANDING-30.55+.02,1.42,{pane:'door',colour:'timberDark',own:true}),roll(7.6,.46,.33,1.5,.97,G21)];
const ring=(p:readonly (readonly [number,number])[])=>p.map(q=>[q[0],q[1]] as [number,number]);

const fronts=new Map<number,Front & {k?:number}>([
  // 2363, Rua Coelho da Rocha 56–58: a red house of two storeys, a shop let into its right half, a low room with a terrace at the left end
  [2018384720,front({length:21.76,floors:[3.55,3.45],
    rows:[[w(2.1,.6,.72,2.12,{pane:'shutter',colour:'white',blind:true}),w(5.75,.46,.02,2.15,{pane:'door',colour:'white',own:true}),w(7.85,.66,.77,2.15,{pane:'shutter',colour:'white',blind:true}),w(11.35,.5,-.02,1.95,{pane:'door',colour:'white',own:true,recess:.9}),w(12.92,.94,.42,2.02,{pane:'shutter',colour:'white',own:true,blind:true})],
      [w(5.65,.62,4.52,5.85),w(7.51,.33,4.52,5.87),w(11.97,.76,4.47,5.82,{pane:'shutter',colour:'white',blind:true}),...[15.3,17.8,20.3].map(u=>w(u,.57,3.62,5.72,{pane:'shutter',colour:'white',blind:true}))]],
    more:{1:[[],[]],4:[[],[roll(2,.45,1.2,2.1,.3),roll(5.5,.45,1.2,2.1,.9),roll(9,.45,1.2,2.1,.5)]],5:[[],[roll(2.3,.45,1.2,2.1,.7)]],6:[[w(2.52,.63,.8,2.35,{pane:'shutter',colour:'white',own:true,walk:'limeGrey'})],[]]},
    look:{wall:'limeMadder',low:'limeMadder',band:'white',wide:.1,frame:'white'},
    draw:({kit,f,y,side,detail})=>{
      // the end towards nº 14 is white and has no window
      const end=side(1), part=coutada565Plans[2018384720].lidar.parts![1], [ox,oz]=part.ring[0], under=(u:number)=>{ const [x,z]=end.point(u); return Math.min(...part.planes!.map(([a,b,c])=>a*(x-ox)+b*(z-oz)+c)); };
      kit.material='white'; poly(kit,end,[[0,y-3.3],[end.l,y-3.3],...range(13).map(i=>{ const u=end.l*(1-i/12); return [u,under(u)-.04] as [number,number]; })],0,.02);
      kit.material='white'; for(const [a,b] of [[.02,4.98],[6.53,10.65]] as const) f.block(a,b,y-1.2,y+.22,0,.03); f.slab(4.94,6.56,y+2.15,y+2.28,0,.06); for(const u of [4.98,6.43]) f.slab(u,u+.1,y-.1,y+2.15,0,.06);
      kit.material='glass'; for(const u of [5.09,6.24]) f.slab(u,u+.18,y+.1,y+2.05,-.1,.02);
      line(kit,f,'limeGrey',y+3.42,y+3.56,.1);
      // the end at the foot of the path, as the view of January 2022 has it: white foot, the belt, a door behind white shutters
      const foot=side(6); line(kit,foot,'limeGrey',y+3.3,y+3.5,.1); kit.material='white'; for(const [a,b] of [[0,1.8],[3.25,foot.l]] as const) foot.block(a,b,y-.3,y+1.35,0,.03); foot.slab(1.78,3.26,y+2.35,y+2.47,0,.05); for(const u of [1.78,3.15]) foot.slab(u,u+.11,y+.6,y+2.35,0,.05); slats(kit,foot,1.89,3.15,y+.8,y+2.35,2,detail); // (two leaves of slats fill it, nearly level with the frame)
      for(const [u,half,y0,y1] of [[2.1,.6,.72,2.12],[7.85,.66,.77,2.15],[11.97,.76,4.47,5.82],[15.3,.57,3.62,5.72],[17.8,.57,3.62,5.72],[20.3,.57,3.62,5.72]] as const) slats(kit,f,u-half,u+half,y+y0,y+y1,2,detail);
      // the shop: a cream board over it, panels between its doors, two grey gates that go down with the pavement
      kit.material='white'; f.block(10.66,20.75,y+2.72,y+2.84,0,.08); for(const u of [10.66,20.62]) f.block(u,u+.13,y-1.3,y+2.72,0,.08);
      kit.material='limeCream'; f.block(10.79,20.62,y+2.08,y+2.72,0,.05); if(!detail) { kit.material='limeWarm'; for(const i of range(54)) f.block(10.85+.18*i,10.88+.18*i,y+2.1,y+2.7,.05,.065); }
      kit.material='white'; for(const u of [10.79,11.83]) f.slab(u,u+.07,y-1,y+2.06,-.86,.01); f.block(11.83,13.95,y-1.1,y-.12,0,.03); f.slab(11.83,13.95,y-.12,y+2.08,-.02,.004); f.slab(10.79,11.83,y+1.95,y+2.08,-.02,.01); f.slab(10.86,11.84,y+1.925,y+1.945,-.88,0); slats(kit,f,11.95,13.89,y+.42,y+2.02,3,detail); kit.material='white'; f.slab(11.83,11.95,y-.12,y+2.08,0,.06); f.slab(13.89,13.95,y-.12,y+2.08,0,.06); f.slab(11.83,13.95,y+.28,y+.42,0,.06); kit.material='dark'; f.block(11.95,13.89,y-.1,y+.28,0,.02);
      for(const [a,b] of [[13.95,15.12],[17.32,18.38],[20.42,20.62]] as const) { kit.material='limeCream'; f.block(a,b,y-1.3,y+2.08,0,.03); if(!detail) { kit.material='limeWarm'; for(const i of range(8)) f.block(a,b,y-.9+.38*i,y-.87+.38*i,.03,.036); } }
      for(const [a,b] of [[15.12,17.32],[18.38,20.42]] as const) { // two leaves of grey sheet, glass only over them; the left gate has a grille in the middle of it
        const m=(a+b)/2, g=.07; kit.material='slabGrey'; f.block(a,b,y-1.3,y+1.38,0,.02); kit.material='glass'; f.block(a,b,y+1.38,y+2.08,0,.015); kit.material='slabGrey'; for(const [p,q] of [[a,a+g],[b-g,b]] as const) f.block(p,q,y-1.3,y+2.08,.015,.05); for(const v of [1.36,2.01]) f.block(a,b,y+v,y+v+.07,.015,.05);
        if(detail<2) { for(const i of [1,2,3]) f.block(a+(b-a)*i/4-.025,a+(b-a)*i/4+.025,y+1.4,y+2.01,.015,.045); kit.material='dark'; f.block(m-.012,m+.012,y-1.25,y+1.36,.02,.024); kit.material='slabGrey'; for(const [p,q] of [[a+g,m-.02],[m+.02,b-g]] as const) { for(const v of [-.35,.5]) f.block(p,q,y+v,y+v+.05,.02,.04); f.block((p+q)/2-.02,(p+q)/2+.02,y-1.2,y+1.36,.02,.035); }
          if(a<16) { kit.material='limeGrey'; const u0=a+(b-a)/4+.03, u1=b-(b-a)/4-.03; for(const i of range(detail ? 4 : 11)) { const u=u0+(u1-u0)*i/(detail ? 3 : 10); f.block(u-.01,u+.01,y+1.45,y+2,.03,.045); } } } }
      // the balcony: a parapet of the wall with a thin rail on it
      kit.material='limeMadder'; f.slab(14.1,21.7,y+3.42,y+4.1,.8,.92); for(const u of [14.1,21.58]) f.slab(u,u+.12,y+3.42,y+4.1,-.02,.8); kit.material='limeDove'; f.slab(14.05,21.75,y+3.28,y+3.44,-.02,.96);
      kit.material='iron'; crossed(kit,f,14.1,21.7,y+4.1,y+4.55,.86,detail);
      kit.material='white'; for(const [a,b] of [[4.46,4.96],[6.34,6.84],[7.02,7.15]] as const) f.slab(a,b,y+4.5,y+5.87,0,.05); f.slab(7.85,8.42,y+4.5,y+5.87,0,.05);
      if(detail<2) { f.slab(.0,.1,y+.1,y+3.4,0,.03); for(const u of [3.45,21.5]) f.slab(u,u+.1,y-.2,y+6.9,0,.1); }
      // the hipped end over the terrace: a white cornice under tiles that run out past the wall
      const hip=wallOf(kit,[[-1112.64,335.6],[-1106.077,337.127]],0); kit.material='white'; hip.slab(-.45,hip.l+.4,y+6.85,y+7.08,-.05,.62); hip.slab(-.4,hip.l+.35,y+7.08,y+7.24,-.05,.25); canopy(kit,hip,-.45,hip.l+.42,y+7.42,.66,.32);
      // eaves, the parapet of the terrace, chimneys as the laser and the view from the bend above have them
      kit.material='limeOld'; f.slab(3.05,21.9,y+6.82,y+7.05,-.05,.4); kit.material='tile'; f.slab(3.05,21.92,y+7.05,y+7.14,-.05,.44);
      kit.material='limeMadder'; f.slab(0,3.1,y+3.5,y+4.57,-.16,0); foot.slab(0,foot.l,y+3.5,y+4.57,-.16,0); const west=side(5); west.slab(west.l-3.6,west.l,y+3.5,y+4.57,-.16,0); kit.material='limeGrey'; f.slab(-.03,3.1,y+4.57,y+4.63,-.2,.03); foot.slab(-.03,foot.l+.03,y+4.57,y+4.63,-.2,.03); west.slab(west.l-3.6,west.l+.03,y+4.57,y+4.63,-.2,.03);
      stack(kit,f,22.1,.5,y+6.6,y+9.8,7); stack(kit,f,12.3,.32,y+6.6,y+8.1,8.6); stack(kit,f,3.45,.25,y+6.9,y+9.6,5.9); if(detail<2) { kit.material='dark'; for(const u of [3.3,3.5]) f.slab(u,u+.1,y+9.2,y+9.48,-5.91,-5.885); }
      kit.material='limeSteel'; f.slab(8.75,8.95,y+7.2,y+8.9,-1.3,-1.1); f.slab(20.45,20.62,y+7.2,y+8,-1.2,-1.03);
    }})],
  // 5403: a white house of one storey over its terrace, green shutters
  [553071086,{k:0,...front({length:8.1,floors:[2.98],rows:[[w(1.95,.5,.78,2.12,{pane:'shutter',colour:'doorGreen'}),w(3.9,.4,.02,2.1,{pane:'door',colour:'doorGreen',own:true,walk:'limeGrey'}),w(5.9,.5,.78,2.12,{pane:'shutter',colour:'doorGreen'}),w(7.3,.17,1,1.45,{pane:'plain'})]],
    more:{2:plain(2.6),4:plain(3.6),6:[[]]},look:{wall:'white',low:'white',band:'white',wide:.08,frame:'white'},
    draw:({kit,f,y,detail})=>{
      // the terrace on its wall, a rail on the edge, steps down at the right end
      kit.material='white'; f.slab(.3,8.1,y-3.6,y-.28,0,1.72); kit.material='limeGrey'; f.slab(.28,8.12,y-.28,y-.2,0,1.76); kit.material='ironWhite'; rails(f,3,8.08,y-.2,y+.75,1.66,detail,.16); for(const u of [3,8.03]) f.slab(u,u+.05,y-.2,y+.75,0,1.66);
      // the white wall of the yard below it
      kit.material='white'; f.slab(1,8.1,y-3.75,y-2.45,8.05,8.2); kit.material='rubbleDark'; f.slab(1,8.1,y-7,y-3.75,8,8.25);
      kit.material='tile'; f.slab(-.05,8.15,y+2.95,y+3.04,-.05,.24); stack(kit,f,7.7,.28,y+2.9,y+4.5,1.5,'limeCream');
    }})}],
  // 6836: yellow, a room set over the yard; the flat roof before it serves as a terrace
  [1889131440,{k:2,...front({length:4.1,floors:[2.85,2.6],rows:[[w(2,.6,.9,1.95)],[w(2.95,.53,3.95,5.1)]],more:{99:[[],[]],4:[[],[]]},
    look:{wall:'limePrimrose',low:'limePrimrose',band:'limePrimrose',wide:.04,frame:'limeSteel'},
    draw:({kit,f,y,side})=>{
      canopy(kit,f,-.1,4.15,y+2.75,.85); kit.material='terracottaBrown'; f.slab(-.02,4.12,y+5.4,y+5.5,-.05,.12);
      // the two windows that look over that terrace stand on an inner wall, 2.7 m behind the line of this one
      for(const u of [-2.15,-.7]) { kit.material='limeDark'; f.slab(u-.35,u+.35,y+4.22,y+5.58,-2.72,-2.64); kit.material='glassFrost'; f.slab(u-.28,u+.28,y+4.3,y+5.5,-2.68,-2.62); }
      const s=side(-1); kit.material='white'; s.block(0,s.l,y-.6,y+2.25,0,.02); kit.material='tile'; s.slab(-.05,s.l+.05,y+2.22,y+2.32,-.3,.1);
      kit.material='limeSteel'; f.slab(-.12,.02,y+5.5,y+6.6,-1,-.86);
    }})}],
  // 8317: a low yellow room under a red sheet
  [1078331182,front({length:3.2,floors:[2.6],rows:[[roll(1.6,.45,1,2,.6)]],more:{2:[[]],3:[[w(3.5,.32,1.2,2)]]},look:{wall:'limePrimrose',low:'limePrimrose',band:'limePrimrose',wide:.04,frame:'timberDark'}})],
  // 6259: ochre, two storeys that stand against the path, flat roofs with an edge of red tiles, a gallery to the steps of the house next door
  [2031100146,front({length:6.55,floors:[2.6,2.7],rows:[[],[]],more:{1:[[],[]],2:[[roll(.8,.42,.85,2,.4)],[roll(.8,.42,1.1,2,.55)]],3:[[roll(.85,.4,.85,2,.5),w(2.3,.4,.02,2.05,{pane:'door',colour:'timberDark',own:true})],[roll(1.6,.78,1.1,2,.97,G21)]],4:[[],[]],7:[[],[]]},
    look:{wall:'limeFaded',low:'limeFaded',band:'white',wide:.09,frame:'white'},
    draw:({kit,y,side,detail})=>{
      for(const k of [1,2,3]) { const s=side(k); kit.material='limeOld'; s.slab(0,s.l,y+5.2,y+5.3,-.05,.3); kit.material='tile'; s.slab(-.02,s.l+.02,y+5.3,y+5.58,-.05,.36); kit.material='limeWarm'; s.block(0,s.l,y+2.5,y+2.58,0,.04); }
      yard(kit,detail);
    }})],
  // 4884: two garages at the foot of the slope, a terrace on them, an open room behind it under the wall of the path
  [2049992744,{k:0,...front({length:7.74,floors:[3.25],rows:[[boards(2.3,1.38,2.8,'timberDark'),boards(5.5,1.42,2.8,'timberDark')]],more:{1:[[]],2:[[]],3:[[]]},look:{wall:'red',low:'red',band:'red',wide:.04,frame:'timberDark'},
    draw:({kit,f,y,side,detail})=>{
      // the pier at the right is the colour of brick
      kit.material='terracottaBrown'; f.block(7,7.74,y-.1,y+3.2,0,.04);
      canopy(kit,f,.15,7.25,y+3.18,.7,.3); kit.material='limeGrey'; f.slab(0,7.74,y+3.2,y+3.34,-.3,.06);
      kit.material='ironWhite'; rails(f,.35,7.6,y+3.34,y+4.35,-.05,detail,.5); for(const t of [.3,.55,.8]) f.slab(.35,7.6,y+3.34+t-.02,y+3.34+t+.02,-.07,-.03); kit.material='concrete'; for(const u of [.3,2.85,5.45,7.5]) f.slab(u,u+.12,y+3.3,y+4.4,-.12,0);
      kit.material='concrete'; f.slab(.05,7.7,y+3.3,y+5.72,-3.95,-3.86); kit.material='dark'; f.slab(1,7.4,y+3.5,y+5.5,-3.9,-3.84);
      // the wall that holds the path, bare concrete, at the back of the sheet roof, and the land held at both ends
      kit.material='concrete'; f.slab(-.3,9.6,y+5.9,y+9.3,-8.95,-8.55); kit.material='limeDove'; f.slab(-.3,9.6,y+9.3,y+9.6,-9,-8.5);
      kit.material='rubbleDark'; f.slab(7.74,9,y-.4,y+3.9,-.3,0); for(const [k,a,b] of [[1,3.75,5.55],[3,5.2,3.5]] as const) { const e=side(k); poly(kit,e,[[0,y+3.2],[e.l,y+3.2],[e.l,y+b],[0,y+a]],-.25,-.02); }
      // the drive
      kit.material='limeGrey'; for(const q of coutadaDrive) { const at=(d:number)=>q.map(([x,z,v])=>new THREE.Vector3(x,v-d,z)); kit.loft(at(.5),at(0),[true,true]); }
    }})}],
  [373602236,front({length:4.36,floors:[2.5],rows:[[]],more:{1:[[]],2:[[]],3:[[w(2.3,.7,.3,2,{pane:'plain'})]]},look:{wall:'concrete',low:'concrete',band:'concrete',wide:.04,frame:'timberWorn'}})],
  // 4090: rebuilt between the air photos of 2007 and 2018; only its white end over the ruin and the wall on the valley are seen
  [1778136626,{k:1,...front({length:7.36,floors:[2.9,2.5],rows:[[boards(1.8,.45,2.1,'timber'),roll(4.6,.5,.95,2.1,.6,G21)],[roll(1.45,.5,3.65,4.9,.55,G21),roll(3.9,.5,3.65,4.9,.9,G21)]],more:{99:[[],[]],2:plain(4.1,2),4:[[],[]],5:[[],[]]},
    look:{wall:'white',low:'white',band:'white',wide:.06,frame:'white'},draw:({kit,f,y})=>{ stack(kit,f,1,.3,y+5.2,y+7.9,6.5,'limeGrey'); kit.material='tile'; f.slab(-.05,7.4,y+5.3,y+5.4,-.05,.2); }})}],
  // Of these only the roofs are seen: their walls are left plain
  [883076498,front({length:7.51,floors:[2.9],rows:[[roll(1.4,.55,.9,2.1,.4,G21),boards(3.75,.5,2.15,'timberDark'),roll(6.1,.55,.9,2.1,.8,G21)]],more:{1:plain(9.99),3:[[]],5:plain(7.16)},look:{wall:'white',low:'white',band:'limeGrey',wide:.08,frame:'white'}})],
  [1932743174,{k:1,...front({length:7.31,floors:[2.2],rows:[[boards(1.6,.5,1.95,'timberWorn'),w(5,.5,.9,1.7,{pane:'plain'})]],more:{99:[[]],2:[[]]},look:{wall:'limeSmoke',low:'limeSmoke',band:'limeSmoke',wide:.04,frame:'timberWorn'}})}],
  [387056417,front({length:7.92,floors:[2.7,2.5],rows:[[roll(1.4,.5,.9,2.1,.5,G21),boards(3.96,.5,2.1,'timber'),roll(6.5,.5,.9,2.1,.9,G21)],[1.4,3.96,6.5].map((u,i)=>roll(u,.5,3.6,4.8,[.9,.4,.7][i],G21))],more:{1:[[],[]],2:plain(7.9,2),3:plain(8.42,2)},look:{wall:'white',low:'white',band:'limeGrey',wide:.08,frame:'white'}})],
  [882978283,{k:1,...front({length:5.97,floors:[3],rows:[[boards(1.5,.5,2.1,'timberWorn'),roll(4.2,.5,.95,2,.6,G21)]],more:{99:[[]],2:plain(10.66),3:[[]]},look:{wall:'limeOld',low:'limeOld',band:'limeGrey',wide:.08,frame:'timber'}})}],
  // 5302: bare concrete under a sheet, one open bay with a pier at its south end
  [1114388747,front({length:10.59,floors:[2.64],rows:[[w(.95,.62,.1,2.3,{pane:'dark',own:true,recess:1.15})]],more:{1:[[]],2:[[]],3:[[w(3,1.6,.1,2.3,{pane:'dark',own:true,recess:1.15})]]},look:{wall:'concrete',low:'concrete',band:'concrete',wide:.02,frame:'timberWorn'}})],
  [1949736855,{k:3,...front({length:7.76,floors:[1.92,3.25],rows:[[],plain(7.76,2)[1].map(o=>({...o,y0:3.6,y1:4.7}))],more:{99:[[roll(8.5,.45,.5,1.5,.5)],[]],1:[[boards(1.9,.45,1.8,'timberWorn'),roll(5.3,.5,.5,1.5,.6,G21)],[]],2:[[roll(1.5,.4,.5,1.5,.8)],[]]},look:{wall:'limeOld',low:'limeOld',band:'limeGrey',wide:.08,frame:'timber'}})}],
  [689877943,{k:8,...front({length:12.97,floors:[2.9,2.15],rows:[[2,5,8,11].map((u,i)=>i===1 ? boards(u,.5,2.1,'timber') : roll(u,.5,.95,2.1,i*.3+.1,G21)),[2,5,8,11].map((u,i)=>roll(u,.5,3.75,4.75,[.9,.3,.6,.97][i],G21))],more:{99:plain(14.1,1),1:[[],[]],2:[[],[]],3:[[],[]],4:plain(5.1,2)},look:{wall:'limeOld',low:'limeOld',band:'limeGrey',wide:.08,frame:'timber'}})}],
]);
/** 4491 and 5612 have had no roof on any air photo since 2018; in 2007 both were still whole. */
const SHELL=1975518608, SHED=1827093651;
export const coutada565Ruins=[SHELL,SHED];
export const coutada565Seeds=[...fronts.keys()];
export const isCoutadaRuin=(h:House)=>h.seed===SHELL && h.outline?.length===4 && h.outline[0][0]===-1127.7 || h.seed===SHED && h.outline?.length===4 && h.outline[0][0]===-1127.7;

/** A wall left standing: its top broken, seen from both sides. `at` runs along it, `tops` are heights over the sea. */
const broken=(kit:MeshKit,f:Wall,foot:number,tops:readonly number[],colour:string,thick=.4,a=0,b=f.l)=>{ const n=tops.length-1; kit.material=colour; for(const i of range(n)) { const u=a+(b-a)*i/n, v=a+(b-a)*(i+1)/n; poly(kit,f,[[u,foot],[v,foot],[v,tops[i+1]],[u,tops[i]]],-thick,0); } };
export const coutadaRuin=(kit:MeshKit,h:House)=>{
  const o=ring(h.outline!), foot=h.foot-.5, side=(k:number)=>wallOf(kit,o,k);
  if(h.seed===SHELL) {
    broken(kit,side(0),foot,[41.6,41.9,42.3,42.7,42.8,42.9,43.3],'rubbleDark'); broken(kit,side(3),foot,[43.5,43.3,42.6,42.2],'rubbleDark');
    // the wall on the valley keeps its ochre plaster and a small window with bars
    const e=side(1), y0=42.35, y1=43; kit.material='limeFaded'; for(const [a,b,c,d] of [[.4,5.2,foot,43.2],[5.7,e.l,foot,43.2],[5.2,5.7,foot,y0],[5.2,5.7,y1,43.2]] as const) e.slab(a,b,c,d,-.4,0);
    kit.material='limeDark'; for(const u of [5.3,5.45,5.6]) e.slab(u-.015,u+.015,y0,y1,-.12,-.09); e.slab(.4,e.l,43.2,43.27,-.45,.05);
  } else {
    broken(kit,side(0),foot,[41.9,42.2,41.6,41.3],'rubbleDark'); broken(kit,side(1),foot,[41.35,41.3,41.2,40.3,40.6],'rubbleDark'); broken(kit,side(3),foot,[41.6,42,42.4,42.5],'rubbleDark');
    // the laser still has an even slope over the south half: old tiles
    const s=side(0), q=(u:number,d:number,y:number)=>pt(s,u,-d,y), c=[q(1.6,-.15,42.72),q(7.9,-.15,41.42),q(7.9,4.2,41.42),q(1.6,4.2,42.72)]; kit.material='tileOld'; kit.loft(c.map(p=>p.clone().addScaledVector(UP,-.12)),c,[true,true]);
  }
};

/** The house as measured: its plan, floor and roof. */
export const coutada565House=(h:House):House=>{
  const own=coutada565Plans[h.seed], o=h.outline;
  if(h.front || !own || !o || o.length!==own.at[0] || Math.hypot(o[0][0]-own.at[1],o[0][1]-own.at[2])>.2) return h;
  const floors=fronts.get(h.seed)!.floors, a=own.outline[0], b=own.outline[1], l=Math.hypot(b[0]-a[0],b[1]-a[1]);
  return {...h,outline:own.outline,floor:own.floor,floors:own.floors,land:own.land,beside:undefined,at:[(a[0]+b[0])/2,(a[1]+b[1])/2],w:l,foot:Math.min(h.foot,own.floor-.3),open:undefined,
    lidar:{...own.lidar,openingEaves:own.floor+floors.reduce((t,v)=>t+v,0)}};
};
export const coutada565=(h:House,look:Look):Look=>{
  if(h.seed===FOURTEEN && h.outline?.length===4) return {...look,holes:(s,i,l)=>s.edge===3 && i===1 ? overStair.map(o=>({...o,u:o.u-l/2})) : look.holes(s,i,l)};
  const own=fronts.get(h.seed); if(!own) return look;
  const {k,...plan}=own, parts=!!h.lidar?.parts;
  // the seen wall is not the first of the outline: what is written for wall 0 goes to wall k, and wall 0 itself is 99 among the rows and -1 in the drawing
  const turned:Front=k ? {...plan,rows:{...plan.rows,[k]:plan.rows[0],0:plan.rows[99] ?? range(plan.floors.length).map(()=>[])},draw:plan.draw && (x=>plan.draw!({...x,side:j=>x.side(j<0 ? 0 : j || k)}))} : plan;
  const first=h.lidar?.parts?.find(p=>p.edges.includes(k ?? 0))?.edges.find(e=>e>=0);
  const made=dress(h,look,parts ? {...turned,parts:true} : turned), drawn=made.wingFront, r=h.outline;
  const wingFront:Look['wingFront']=drawn && r && parts ? (f,...rest)=>{ const n=first ?? k ?? 0, a=r[n], b=r[(n+1)%r.length], m=f.at(0,0,0), l=Math.hypot(b[0]-a[0],b[1]-a[1]); if(Math.abs((m.x-a[0])*(b[1]-a[1])-(m.z-a[1])*(b[0]-a[0]))/l<.2) drawn(f,...rest); } : drawn;
  return {...made,wingFront,seam:undefined,parapet:undefined,measuredStoreys:true,roof:{...made.roof,over:.04}};
};
