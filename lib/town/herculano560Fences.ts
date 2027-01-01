import { Vector3 } from 'three';
import type { P } from './city.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { drum, type Wall } from './azevedo601.ts';

// What stands between the houses of Rua Alexandre Herculano, 2026: the garden fence of 1977 and the gates of the passages.
// Posts set by rays from four panoramas of June 2026, two rays to a post; the line agrees with the aerial photograph of 2025.
const STONE='limeFaint', OLD='limeTan';

/** A bar with a sloping foot and head between two points, closed on every side. */
const beam=(kit:MeshKit,a:P,b:P,foot:readonly [number,number],head:readonly [number,number],d0:number,d1:number)=>{
  const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1, n:P=[-(b[1]-a[1])/l,(b[0]-a[0])/l], v=(p:P,y:number,d:number)=>new Vector3(p[0]+n[0]*d,y,p[1]+n[1]*d);
  const out=new Vector3(n[0],0,n[1]), on=new Vector3((b[0]-a[0])/l,0,(b[1]-a[1])/l), up=new Vector3(0,1,0);
  kit.quad(v(a,foot[0],d1),v(b,foot[1],d1),v(b,head[1],d1),v(a,head[0],d1),out); kit.quad(v(a,foot[0],d0),v(b,foot[1],d0),v(b,head[1],d0),v(a,head[0],d0),out.clone().negate());
  kit.quad(v(a,head[0],d1),v(b,head[1],d1),v(b,head[1],d0),v(a,head[0],d0),up); kit.quad(v(a,foot[0],d1),v(b,foot[1],d1),v(b,foot[1],d0),v(a,foot[0],d0),up.clone().negate());
  kit.quad(v(a,foot[0],d0),v(a,foot[0],d1),v(a,head[0],d1),v(a,head[0],d0),on.clone().negate()); kit.quad(v(b,foot[1],d0),v(b,foot[1],d1),v(b,head[1],d1),v(b,head[1],d0),on);
};
/** Iron bars between two posts under a pair of rails; `top` bends the heads of a gate. */
const bars=(kit:MeshKit,a:P,b:P,foot:readonly [number,number],head:readonly [number,number],detail:number,top=(_:number)=>0)=>{
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]), at=(t:number):P=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t], mix=(r:readonly [number,number],t:number)=>r[0]+(r[1]-r[0])*t, n=Math.max(2,Math.round(l/(detail ? .45 : .14)));
  kit.material='iron'; for(const [r,k] of [[foot,.1],[head,-.24]] as const) beam(kit,a,b,[r[0]+k,r[1]+k],[r[0]+k+.04,r[1]+k+.04],-.02,.02);
  for(let i=0;i<n;i++) { const t=(i+.5)/n, w=.011/l, y=mix(head,t)+top(t); beam(kit,at(t-w),at(t+w),[mix(foot,t),mix(foot,t)],[y,y],-.011,.011); }
};

/** Post by post from the corner of 3658 round the square to Rua de Tomar: place, coping of the low wall, tips of the iron, top of the post; a bend has no post. */
const POSTS:readonly { at:P; wall:number; iron:number; top?:number; vase?:true; gate?:'sheet'|'open' }[]=[
  { at:[505.6,214.6],wall:82.45,iron:84.4,top:84.6 },
  { at:[505.4,219.45],wall:82.55,iron:84.45,top:84.67,vase:true,gate:'sheet' },
  { at:[505.4,221.35],wall:82.7,iron:84.6,top:84.8,vase:true },
  { at:[505,226.3],wall:83.05,iron:84.9,top:85.05 },
  { at:[505.6,228.5],wall:83.25,iron:85.1 },
  { at:[507.3,230.2],wall:83.45,iron:85.3,top:85.55 },
  { at:[514.8,233.6],wall:83.6,iron:85.5,top:85.75,vase:true,gate:'open' },
  { at:[517,234.9],wall:83.7,iron:85.55,top:85.78 },
  { at:[523.3,237.5],wall:84.2,iron:85.9,top:86.15 },
  { at:[525.7,237.1],wall:84.32,iron:86.05 },
  { at:[527.9,235.9],wall:84.45,iron:86.2,top:86.5 },
  { at:[531.1,232.8],wall:84.75,iron:86.5,top:86.8 },
  { at:[536.1,227.85],wall:85.05,iron:86.8,top:87.05 },
];
export const fence1977Posts=POSTS;
export const fence1977=(kit:MeshKit,detail:number)=>{
  for(let i=0;i+1<POSTS.length;i++) {
    const p=POSTS[i], q=POSTS[i+1], foot:readonly [number,number]=[p.wall-2.1,q.wall-2.1];
    if(p.gate) { const y=(p.wall+q.wall)/2-1.15, a=p.at, b=q.at, m:P=[(a[0]+b[0])/2,(a[1]+b[1])/2];
      kit.material=STONE; beam(kit,a,b,foot,[y,y],-.2,.3); for(const [u,v] of [[a,m],[m,b]] as const) {
        if(p.gate==='sheet') { kit.material='iron'; beam(kit,u,v,[y+.04,y+.04],[y+1.1,y+1.1],-.015,.015); } bars(kit,u,v,[y+(p.gate==='sheet' ? 1.1 : .04),y+(p.gate==='sheet' ? 1.1 : .04)],[p.iron,q.iron],detail); }
      kit.material='iron'; const w=.03/Math.hypot(b[0]-a[0],b[1]-a[1]), e=(t:number):P=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]; beam(kit,e(.5-w),e(.5+w),[y+.04,y+.04],[p.iron+.1,p.iron+.1],-.03,.03);
      continue; }
    kit.material=OLD; beam(kit,p.at,q.at,foot,[p.wall-.1,q.wall-.1],-.14,.14); kit.material=STONE; beam(kit,p.at,q.at,[p.wall-.1,q.wall-.1],[p.wall,q.wall],-.18,.18);
    bars(kit,p.at,q.at,[p.wall,q.wall],[p.iron,q.iron],detail);
  }
  POSTS.forEach((p,i)=>{ if(p.top==null) return;
    // Square with the run that follows, the last one with the run before.
    const [a,b]=i+1<POSTS.length ? [p.at,POSTS[i+1].at] : [POSTS[i-1].at,p.at], l=Math.hypot(b[0]-a[0],b[1]-a[1]), t:P=[(b[0]-a[0])/l,(b[1]-a[1])/l], e=(d:number):[P,P]=>[[p.at[0]-t[0]*d,p.at[1]-t[1]*d],[p.at[0]+t[0]*d,p.at[1]+t[1]*d]];
    const post=(h:number,y0:number,y1:number)=>{ const [u,v]=e(h); beam(kit,u,v,[y0,y0],[y1,y1],-h,h); };
    kit.material=STONE; post(.27,p.wall-2.1,p.wall-.9); post(.22,p.wall-.9,p.top-.2); post(.26,p.top-.34,p.top-.27); post(.29,p.top-.2,p.top-.08); post(.2,p.top-.08,p.top);
    if(p.vase) { const n=detail ? 6 : 12; kit.material='iron'; drum(kit,p.at,.13,.06,p.top,p.top+.12,n); drum(kit,p.at,.07,.2,p.top+.12,p.top+.26,n); drum(kit,p.at,.2,.24,p.top+.26,p.top+.4,n); drum(kit,p.at,.3,.3,p.top+.4,p.top+.45,n,[false,true]); } });
};

/** Posts with a cap to either side of a passage, in metres along the front of the house beside it. */
const posts=(kit:MeshKit,f:Wall,at:readonly (readonly [number,number])[],y0:number,y1:number)=>{ kit.material=STONE; for(const [a,b] of at) { f.slab(a,b,y0,y1,-.3,.02); f.slab(a-.02,b+.02,y1,y1+.1,-.34,.06); f.slab(a+.04,b-.04,y1+.1,y1+.2,-.28,0); } };
const gate=(kit:MeshKit,f:Wall,u0:number,u1:number,y0:number,y1:number,detail:number,rise=0,leaves=1)=>{
  for(let i=0;i<leaves;i++) { const a=u0+(u1-u0)*i/leaves, b=u0+(u1-u0)*(i+1)/leaves; bars(kit,f.point(a,-.14),f.point(b,-.14),[y0,y0],[y1,y1],detail,t=>{ const k=leaves===1 ? 2*t-1 : 0; return rise*(1-k*k); }); kit.material='iron'; for(const u of [a,b-.04]) f.slab(u,u+.04,y0,y1,-.16,-.12); f.slab(a,b,(y0+y1)/2,(y0+y1)/2+.04,-.16,-.12); }
  kit.material=STONE; f.slab(u0,u1,y0-.9,y0,-.34,.04); };

/** Between 2379 and 4187 a maroon door, between 4187 and 3905 an iron gate with a bent head. */
export const gates4187=(kit:MeshKit,f:Wall,detail:number)=>{
  posts(kit,f,[[-1.78,-1.46],[-.32,-.02]],78.3,81.25); kit.material='doorMaroon'; f.slab(-1.46,-.32,79.2,81,-.18,-.12); if(!detail) for(const u of [-1.36,-.86]) for(const [a,b] of [[79.35,79.95],[80.08,80.85]]) f.slab(u,u+.44,a,b,-.12,-.1); kit.material=STONE; f.slab(-1.46,-.32,78.3,79.2,-.3,.06);
  posts(kit,f,[[f.l+.02,f.l+.3],[f.l+1,f.l+1.27]],77.4,79.9); gate(kit,f,f.l+.3,f.l+1,78.36,79.75,detail,.2);
};
/** Between 3905 and 2899: two leaves of iron from wall to wall. */
export const gate3905=(kit:MeshKit,f:Wall,detail:number)=>gate(kit,f,f.l+.03,f.l+2.25,77.35,79.85,detail,0,2);
/** Between 3520 and 4365: a plastered wall with a green door in a stone frame. */
export const gate3520=(kit:MeshKit,f:Wall,detail:number)=>{ const l=f.l;
  kit.material='limeLemon'; f.slab(l,l+1.78,78.2,83.15,-.35,-.05); kit.material=STONE; f.slab(l,l+1.78,83.15,83.3,-.42,.03); for(const [a,b,y0,y1] of [[l+.28,l+.48,78.2,81.85],[l+1.48,l+1.68,78.2,81.85],[l+.28,l+1.68,81.85,82.05],[l+.48,l+1.48,78.2,79.1]]) f.slab(a,b,y0,y1,-.1,.02);
  kit.material='doorGreen'; f.slab(l+.48,l+1.48,79.1,81.85,-.1,-.04); if(!detail) for(const u of [l+.56,l+1.02]) for(const [a,b] of [[79.25,79.9],[80.05,81.05],[81.2,81.72]]) f.slab(u,u+.38,a,b,-.04,-.02);
};
/** North of 2242: a door in a stone portal under a lean-to, then an iron gate before the steps to the yard. */
export const porch2242=(kit:MeshKit,f:Wall,detail:number)=>{
  const a=f.l+.02, b=f.l+1.34, v=(u:number,y:number,d:number)=>{ const [x,z]=f.point(u,d); return new Vector3(x,y,z); }, up=new Vector3(0,1,0), side=new Vector3(f.point(1)[0]-f.point(0)[0],0,f.point(1)[1]-f.point(0)[1]);
  kit.material='limeCream'; f.slab(a,b,71.8,75.78,-1.3,0); f.slab(a,b,71.8,77.35,-4.2,-1.3); kit.material='lead'; kit.quad(v(a,75.9,.02),v(b,75.9,.02),v(b,76.25,-1.3),v(a,76.25,-1.3),up); kit.material='limeCream'; for(const [u,n] of [[a,side.clone().negate()],[b,side]] as const) kit.quad(v(u,75.78,0),v(u,75.9,0),v(u,76.25,-1.3),v(u,75.78,-1.3),n);
  kit.material='glass'; f.panel(a+.15,b-.1,76.35,77.2,-1.28); kit.material='white'; if(detail<2) { for(let i=0;i<=4;i++) { const u=a+.15+i*(b-a-.29)/4; f.block(u,u+.04,76.35,77.2,-1.28,-1.25); } for(const y of [76.35,76.76,77.16]) f.block(a+.15,b-.1,y,y+.04,-1.28,-1.25); }
  kit.material=OLD; for(const [u,w] of [[a+.02,a+.28],[b-.28,b-.02]]) { f.block(u,w,71.9,75.12,0,.08); f.block(u-.02,w+.02,71.9,73.45,0,.11); f.block(u+.03,w-.03,75.38,75.76,0,.12); } f.block(a,b,75.12,75.34,0,.1); f.block(a-.04,b+.04,75.78,75.92,0,.28); f.slab(a+.2,b-.2,71.9,73.07,0,.3);
  kit.material='doorMaroon'; f.block(a+.28,b-.28,73.07,75.12,0,.03); if(!detail) for(const y of [73.25,73.9,74.5]) f.block(a+.4,b-.4,y,y+.48,.03,.055);
  // Steps between the lean-to and the next house.
  const g0=b+.06, g1=f.l+2.62; kit.material=STONE; for(let i=0;i<12;i++) f.slab(g0,g1,71.9,72.85+.17*(i+1),-.62-(i+1)*.28,-.62-i*.28); f.slab(g0,g1,71.9,76.2,-4.2,-3.98);
  gate(kit,f,g0,g0+1,72.85,74.27,detail);
};
