import { Vector3 } from 'three';
import type { CompoundRoof, House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { facade, strip, type Plan } from '../../src/world3d/landmarks/parts.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { boards, d, plain, roll, w } from './flores483.ts';
import { band, curve, level, raised } from './evenBand.ts';

// The block between Rua Simões de Castro and Rua Mário Pais, and nº 27–33 of Rua João de Ruão, 2026.
// Fronts off the Street View of September 2026, each frame laid flat on its wall, heights tied to the laser of 2024.
// See dossiers/today/rua-da-sofia/castro-479.md. Metres along a wall from its left end, heights over the floor of the storey.
type Row = readonly Hole[];
type Draw = (x: { kit: MeshKit; side: (k: number) => Wall; round: (from: [number, number], to: [number, number]) => P[]; y: number; levels: number[]; detail: number }) => void;
export type Front = { floors: number[]; rows: Record<number, readonly (Row | undefined)[]>; look: Partial<Look>; draw?: Draw;
  /** What is drawn goes down with the windows, storey by storey, on a wall whose eaves are lower than the top of the house. */ follow?: true;
  /** The body is given in parts: the front is drawn once, with the part that rises to the full height. */
  parts?: true | 'front' };

/** One wall of the plot with u counted from its left end, seen from outside. */
export const wallOf=(kit:MeshKit,ring:readonly P[],k:number)=>{
  const a=ring[k], b=ring[(k+1)%ring.length], l=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const mid=[0,1].map(j=>ring.reduce((s,p)=>s+p[j],0)/ring.length);
  let n:P=[(b[1]-a[1])/l,(a[0]-b[0])/l];
  if ((mid[0]-a[0])*n[0]+(mid[1]-a[1])*n[1]>0) n=[-n[0],-n[1]];
  const f=facade(kit,(a[0]+b[0])/2,(a[1]+b[1])/2,n[0],n[1]);
  return { l, n, /** where a height comes to lie on this wall, for what is drawn past it */ level:(v:number)=>v, block:(u0:number,u1:number,y0:number,y1:number,d0:number,d1:number)=>f.block(u0-l/2,u1-l/2,y0,y1,d0,d1),
    panel:(u0:number,u1:number,y0:number,y1:number,at:number)=>f.panel(u0-l/2,u1-l/2,y0,y1,at),
    /** The same box closed at the back, for what stands free over the roof. */
    slab:(u0:number,u1:number,y0:number,y1:number,d0:number,d1:number)=>{
      const p=(u:number,at:number):[number,number]=>{ const v=f.at(u-l/2,0,at); return [v.x,v.z]; };
      strip(kit,[p(u0,d0),p(u1,d0)],[p(u0,d1),p(u1,d1)],y0,y1);
    },
    point:(u:number,at=0):P=>{ const v=f.at(u-l/2,0,at); return [v.x,v.z]; } };
};
type Wall = ReturnType<typeof wallOf>;

/** An open line moved outwards, away from a point behind it. */
export const moved=(line:P[],by:number,behind:P):Plan=>{
  const normal=(a:P,b:P):P=>{
    const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1; const n:P=[(b[1]-a[1])/l,(a[0]-b[0])/l];
    return (behind[0]-a[0])*n[0]+(behind[1]-a[1])*n[1]>0 ? [-n[0],-n[1]] : n;
  };
  return line.map((p,i):[number,number]=>{
    const m=i ? normal(line[i-1],p) : normal(p,line[1]), n=i<line.length-1 ? normal(p,line[i+1]) : m;
    const x=m[0]+n[0], z=m[1]+n[1], k=by*2/(x*x+z*z);
    return [p[0]+x*k,p[1]+z*k];
  });
};
/** The same line with its corners cut twice, for what goes round the bend in a curve. */
export const curved=(line:Plan):Plan=>{
  for(let k=0;k<2;k++) line=line.flatMap((p,i)=>{
    const q=line[i+1]; if(!q) return [p];
    const at=(t:number):[number,number]=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
    return i===0 ? [p,at(.75)] : i===line.length-2 ? [at(.25)] : [at(.25),at(.75)];
  });
  return line;
};
const glass=(u:number,half:number,y0:number,y1:number,more:Partial<Hole>={}):Hole=>w(u,half,y0,y1,{pane:'plain',...more});
const open=(u:number,half:number,colour:string):Hole=>({u,half,y0:.04,y1:2.85,pane:'loggia',own:true,colour});
/** The back wall of a loggia: a low wall, piers between the lights, blinds let down to different heights. */
const inside=(f:Wall,a:number,b:number,y:number,head:number,count:number,pier:string,wall:string,blinds:readonly number[])=>({kit}:{kit:MeshKit})=>{
  const step=(b-a)/count, p=step*.2;
  kit.material=wall; f.block(a,b,y,y+.95,-1.14,-1.08); f.block(a,b,y+2.2,y+head,-1.14,-1.08);
  kit.material=pier;
  for(let i=0;i<=count;i++) f.block(Math.max(a,a+i*step-p),Math.min(b,a+i*step+p),y+.95,y+2.2,-1.14,-1.07);
  kit.material='ironWhite';
  for(let i=0;i<count;i++) f.block(a+i*step+p,a+(i+1)*step-p,y+2.2-1.25*blinds[i%blinds.length],y+2.2,-1.14,-1.1);
};
/** Upright bars and lines of a glass front over its whole height. */
const grid=(kit:MeshKit,f:Wall,a:number,b:number,y0:number,y1:number,at:number,across:number,up:number)=>{
  kit.material='glass'; f.panel(a,b,y0,y1,at);
  kit.material='limeGrey';
  for(let i=0;i<=across;i++){ const u=a+(b-a)*i/across; f.block(Math.max(a,u-.03),Math.min(b,u+.03),y0,y1,at,at+.05); }
  for(let j=0;j<=up;j++){ const y=y0+(y1-y0)*j/up; f.block(a,b,Math.max(y0,y-.03),Math.min(y1,y+.03),at,at+.05); }
};

const fronts=new Map<number,Front>([
  // 1682, the corner of Rua Dr. Manuel Rodrigues. Yellow, white ledges, two white bowed balconies, a low attic behind the cornice.
  [2141942062,{floors:[3.9,3.9,5.72],
    rows:{
      0:[[d(2.45,.7,2.9,{glazed:true,colour:'dark'}),glass(5,1.35,.15,3.1),glass(8.35,1.3,.15,3.1),boards(11.3,.6,3.1,'red')],
        ...[3.4,3.1].map(y1=>[w(2.5,.85,2,y1,{grid:[3,1]}),w(5.65,.55,2,y1,{grid:[2,1]}),w(7.6,.6,2,y1,{grid:[2,1]}),w(10.95,.95,2,y1,{grid:[3,1]})])],
      1:[[glass(.75,.55,.15,3.1)],[],[]],
      2:[[glass(1.37,1.15,.15,3.1)],[w(1.37,.95,1.4,3,{grid:[3,1]})],[w(1.37,.95,1.3,2.9,{grid:[3,1]})]],
      3:[[glass(4.25,.85,.3,3.1),glass(8.15,.85,.3,3.1),d(10.55,.7,3.1,{colour:'red',glazed:true})],
        ...[3.4,3.1].map(y1=>[4.25,8.15,10.55].map((u,j)=>w(u,j===1 ? .85 : .8,2,y1,{grid:[3,1]})))],
    },
    look:{wall:'yellow',low:'limeCream',band:'white',wide:.1},
    draw:({kit,side,round,y,detail})=>{
      const line=round([0,0],[3,99]), bow=round([0,13.4],[3,2]), behind:P=[-622,-464];
      const ring=(path:P[],y0:number,y1:number,out:number,from=0)=>strip(kit,curved(moved(path,Math.min(from,out-.1),behind)),curved(moved(path,out,behind)),y+y0,y+y1);
      kit.material='white';
      ring(round([0,0],[3,99]),3.72,3.92,.14); ring(line,12.75,13.15,.45); ring(line,13.15,13.6,.75);
      for(const at of [4.75,8.6]) { ring(bow,at,at+.3,.55); ring(bow,at+.3,at+.55,.85); ring(bow,at+.55,at+1.55,1.05,.93); ring(bow,at+.55,at+.65,1.05); }
      const front=side(0), back=side(3);
      for(const at of [5.35,9.2]) for(const [f,a,b] of [[front,.7,12.2],[back,2.9,12.3]] as const) { f.block(a,b,y+at,y+at+.22,0,.22); f.block(a,b,y+at+.22,y+at+.5,0,.36); }
      kit.material='yellow'; ring(line,13.55,15.5,-.35,-.6);
      kit.material='white'; ring(line,15.5,15.72,-.2,-.65);
      if (!detail) { kit.material='glass';
        for(const [f,us] of [[front,[2.5,5.65,7.6,10.95]],[back,[4.25,8.15,10.55]]] as const) for(const u of us) f.panel(u-.75,u+.75,y+14.1,y+14.95,-.33);
      }
    }}],
  // 2752, nº 170–172. Seven storeys of glass between green ribs; from the second floor the front stands out, and again near the top.
  [1809290506,{floors:[3.75,2.2,2.83,2.83,2.83,2.83,2.81],
    rows:{0:[[glass(1.25,1.1,.15,2.85),d(4.45,1,2.85,{glazed:true,colour:'iron'}),glass(7.2,1.2,.15,2.85),d(9.9,.6,2.6,{colour:'dark',glazed:true}),glass(13.3,1.3,.15,2.85)],
      [[2.9,1.9],[6.7,1.65],[10.25,1.6],[13.45,1.3]].map(([u,half])=>glass(u,half,.1,2.05,{frame:'limeGrey'})),
      ...[0,1,2,3,4].map(()=>[[2.9,1.9],[6.7,1.65],[10.25,1.6],[13.45,1.3]].map(([u,half])=>glass(u,half,.1,2.7,{frame:'limeGrey'})))]},
    look:{wall:'limeGrey',low:'limeCream',band:'limeGrey',wide:0},
    draw:({kit,side,y,detail})=>{
      const f=side(0), steps:[number,number,number][]=[[5.9,15.3,.55],[16.3,20.5,1.05]];
      const n=detail ? [0,0] : [14,1];
      kit.material='limeGrey'; f.block(0,12,y+5.75,y+5.95,0,.6);
      for(const [a,b,out] of steps) {
        kit.material='bronzePatina'; f.slab(0,12,y+a,y+b,-.1,out-.02);
        grid(kit,f,.05,11.95,y+a,y+b,out,n[0] || 4,Math.round((b-a)/(detail ? 2.8 : .94)));
      }
      // The splay between the two planes, cut into short steps.
      kit.material='glass'; for(let j=0;j<4;j++) f.block(0,12,y+15.3+j*.25,y+15.55+j*.25,0,.62+j*.125);
      kit.material='bronzePatina';
      for(const u of [0,4.9,8.5,12]) { f.block(u-(u ? .16 : 0),u+.16,y+3.75,y+15.3,0,.8); f.block(u-(u ? .16 : 0),u+.16,y+15.3,y+20.5,0,1.25); }
      grid(kit,f,12.2,14.85,y+5.95,y+17.6,.1,detail ? 1 : 3,detail ? 4 : 12);
      kit.material='bronzePatina'; f.block(14.88,15.2,y,y+20.08,0,.35);
      kit.material='white'; f.block(.05,12.2,y+3.05,y+3.7,0,.12);
    }}],
  // 2513. White, a travertine parapet the whole width at every floor.
  [1673775888,{floors:[3.35,2.85,2.85,2.85,2.85,2.85,1.75],
    rows:{0:[[glass(2,1.55,.2,2.7),glass(5.3,1.5,.2,2.7),glass(8.9,1.55,.2,2.7)],
      ...[[.1,.3,.05],[.75,.8,.2],[.35,.1,.55],[.8,.3,.7],[.97,.97,.97],[.97,.97,.97]].map((drop,i)=>
        [[2,1.25],[5.05,1.35],[8.65,1.65]].map(([u,half],j)=>roll(u,half,i===5 ? 1 : i ? .95 : .35,i===5 ? 1.62 : 2.5,i===5 ? 0 : drop[j],{rollerFinish:i===4 ? 'white' : 'limeTan'})))]},
    look:{wall:'white',band:'white',wide:.05},
    draw:({kit,side,levels,detail})=>{
      const f=side(0);
      kit.material='limeCream'; f.block(0,f.l,levels[1]-.35,levels[1]+.1,0,.12);
      for(let i=2;i<7;i++) { kit.material='white'; f.block(0,f.l,levels[i]-.12,levels[i],0,.65); kit.material='limeCream'; f.block(0,f.l,levels[i],levels[i]+.95,.55,.67);
        for(const [a,b] of [[0,.12],[f.l-.12,f.l]]) f.block(a,b,levels[i],levels[i]+.95,0,.6); }
      kit.material='white'; f.slab(0,f.l,levels[6]+1.66,levels[6]+1.76,-.3,.75);
      if(!detail) for(const u of [.06,3.6,7.3,f.l-.06]) f.block(u-.04,u+.04,levels[6]+.95,levels[6]+1.66,.58,.64);
    }}],
  // 1905. Cream: a narrow bay with two bowed balconies under a stepped parapet, a box of two storeys over the shop,
  // a terrace on top of both and the fourth storey standing back behind it.
  [1507229152,{floors:[4.05,3.6,3.7,2.72],parts:true,
    rows:{[-1]:[[],[],[],[glass(2.4,.8,.9,2.2),glass(6,1.05,.1,2.2),glass(8.5,1.05,.1,2.2)]],
      0:[[d(2.35,.55,2.3,{colour:'white',rise:.55,glazed:false}),glass(6.95,1.95,.1,2.95,{frame:'white',grid:[3,1]})],
      [roll(2.3,.95,.05,2.8,.55),roll(5.95,.72,1.05,2.5,.85),roll(8.45,.72,1.05,2.5,.8)],
      [roll(2.3,.95,.05,2.9,.45,{grid:[4,3]}),roll(5.95,.72,1.1,2.6,.95),roll(8.45,.72,1.1,2.6,.95)],[]]},
    look:{wall:'wall',band:'white',wide:0},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0), out=.55, a=4.8, b=9.76;
      // The box: its wall is left open round the two lights of each storey.
      kit.material='wall';
      const lights=[[5.23,6.67],[7.73,9.17]], rows=[[levels[1]+1.05,levels[1]+2.5],[levels[2]+1.1,levels[2]+2.6]];
      let from=y+3.8;
      for(const [y0,y1] of rows) {
        f.block(a,b,from,y0,0,out);
        for(const [u0,u1] of [[a,lights[0][0]],[lights[0][1],lights[1][0]],[lights[1][1],b]]) f.block(u0,u1,y0,y1,0,out);
        from=y1;
      }
      f.block(a,b,from,y+11.35,0,out);
      kit.material='white';
      for(const [y0,y1] of rows) {
        for(const [v0,v1] of [[y0-.15,y0],[y1,y1+.15]]) f.block(5.05,9.33,v0,v1,out,out+.05);
        for(const [u0,u1] of [[5.05,5.23],[9.17,9.33]]) f.block(u0,u1,y0,y1,out,out+.05);
        for(const [u0,u1] of lights) f.panel(u0,u1,y0+(y1-y0)*.12,y1,.42);
        kit.material='glass'; for(const [u0,u1] of lights) f.panel(u0,u1,y0,y0+(y1-y0)*.12,.42); kit.material='white';
      }
      f.block(a-.05,b+.05,y+3.8,y+4.04,0,out+.06); f.block(.3,a,y+3.85,y+4.04,0,.08);
      f.block(a-.15,b+.05,y+11.1,y+11.37,0,out+.15);
      // Broad pilaster at the right, the parapet of the bay with its curved head, the ledge of the flat behind.
      f.block(10.12,f.l,y,y+13.35,0,.12);
      const head=(u:number)=>u<1 ? 12.85-.45*Math.sin(u*Math.PI/2)**2 : u<1.6 ? 12.4+.4*Math.sin((u-1)/.6*Math.PI/2)**2 : u<3 ? 12.8 : u<3.6 ? 12.8-.4*Math.sin((u-3)/.6*Math.PI/2)**2 : 12.4+.45*Math.sin((u-3.6)/(a-3.6)*Math.PI/2)**2;
      const top=curve(0,a,detail ? 10 : 30,u=>y+head(u));
      kit.material='wall'; band(kit,f,level(top,y+11.3),raised(top,-.1),-.2,.02); kit.material='white'; band(kit,f,raised(top,-.1),top,-.24,.08);
      kit.material='wall'; f.slab(b,10.12,y+11.3,y+12.2,-.2,.02);
      kit.material='white'; f.slab(.1,10.3,levels[3]+2.6,levels[3]+2.76,-1.4,-.6);
      // The arched frame of the door and the frame of the shop.
      for(const u of [1.65,3.05]) f.block(u-.15,u+.15,y,y+2.3,0,.1);
      const m=detail ? 5 : 12, arc=(r:number,t:number):[number,number]=>[2.35-r*Math.cos(t),y+2.3+r*Math.sin(t)];
      for(let i=0;i<m;i++) { const t=[i,i+1].map(j=>j*Math.PI/m), [u0,v0]=arc(.7,t[0]), [u1,v1]=arc(.7,t[1]); 
        f.block(Math.min(u0,u1)-.12,Math.max(u0,u1)+.12,Math.min(v0,v1)-.12,Math.max(v0,v1)+.12,0,.1); }
      f.block(4.82,5,y,y+3.15,0,.1); f.block(8.9,9.08,y,y+3.15,0,.1); f.block(4.82,9.08,y+2.95,y+3.15,0,.1);
      // Bowed balcony slabs with a white lattice of iron, and the same lattice round the terrace.
      const bow=(u:number)=>.35+.3*Math.sin((u-.5)/3.6*Math.PI), steps=detail ? 4 : 12;
      const lattice=(u0:number,u1:number,v0:number,v1:number,at:number)=>{
        kit.material='ironWhite'; f.block(u0,u1,v1-.05,v1,at-.03,at+.03); f.block(u0,u1,v0,v0+.04,at-.02,at+.02);
      };
      const cross=(p0:[number,number],p1:[number,number],v0:number,v1:number)=>{
        const q=(p:[number,number],v:number)=>{ const [x,z]=f.point(...p); return new Vector3(x,v,z); }, [x,z]=f.n;
        kit.material='ironWhite'; kit.beam(q(p0,v0),q(p1,v1),.03,.03,new Vector3(x,0,z)); kit.beam(q(p0,v1),q(p1,v0),.03,.03,new Vector3(x,0,z));
      };
      for(const at of [levels[1],levels[2]]) for(let i=0;i<steps;i++) {
        const u0=.5+3.6*i/steps, u1=.5+3.6*(i+1)/steps, o=bow((u0+u1)/2);
        kit.material='white'; f.block(u0,u1,at-.22,at,0,o+.06);
        lattice(u0,u1,at+.08,at+.8,o); if(!detail) cross([u0,o],[u1,o],at+.1,at+.76);
      }
      lattice(a,b,y+11.5,y+12.25,out); 
      if(!detail) { for(let i=0;i<14;i++) cross([a+(b-a)*i/14,out],[a+(b-a)*(i+1)/14,out],y+11.52,y+12.2);
        kit.material='white'; for(let i=0;i<6;i++) { const u=1.2+i*.37, p=(du:number,v:number)=>{ const [x,z]=f.point(u+du,.03); return new Vector3(x,y+v,z); }, [x,z]=f.n, up=new Vector3(x,0,z);
          kit.beam(p(0,11.6),p(.37,12),.06,.04,up); kit.beam(p(0,12),p(.37,11.6),.06,.04,up); } }
    }}],
  // 2063. Yellow, 1940s: a middle of three lights between two bays, lattices, a terrace before the attic.
  [1039920787,{floors:[4.55,3,4.77],
    rows:{0:[[boards(2.1,.58,2.75,'white'),glass(5,1.1,.1,3.1),glass(7.5,1,.1,3.1),glass(10.05,.95,.1,3.1),d(12.6,.6,2.6,{colour:'white',glazed:true})],
      ...[.95,1].map((y0,i)=>[roll(2.15,.92,y0,y0+1.15,i ? 0 : .95,{grid:[3,1]}),roll(5.25,.52,y0,y0+1.15,i ? .45 : .5),roll(7.4,.52,y0,y0+1.15,.5),roll(9.55,.52,y0,y0+1.15,.4),roll(12.65,.82,y0,y0+1.15,i ? .6 : .95)])]},
    look:{wall:'yellow',band:'white',wide:.09},
    draw:({kit,side,y,detail})=>{
      const f=side(0);
      kit.material='white'; f.block(0,.35,y,y+12.7,0,.12); f.block(14.55,15.35,y,y+12.7,0,.12);
      kit.material='yellow';
      f.block(3.6,11.3,y+4.45,y+4.7,0,.18); f.block(3.9,11,y+5.2,y+5.32,0,.14); f.block(3.9,11,y+7.1,y+7.2,0,.14); f.block(3.9,11,y+8.28,y+8.4,0,.14);
      f.block(.35,14.55,y+10.75,y+10.95,0,.2); f.block(3.6,11.3,y+10.95,y+11.15,0,.3);
      // The parapets of both ends, their heads cut in steps.
      for(const [a,b] of [[.35,3.6],[11.3,14.55]]) { f.slab(a,b,y+12.2,y+12.75,-.2,.06); f.slab(a+.4,b-.4,y+12.75,y+12.95,-.2,.06); f.slab(a+1.1,b-1.1,y+12.95,y+13.12,-.2,.06); }
      kit.material='limeCream'; f.slab(3.4,11.6,y+12,y+14.15,-4.2,-2.2);
      kit.material='glass'; for(const u of [5,7.5,10]) f.panel(u-.8,u+.8,y+13,y+13.7,-2.18);
      // The door in a moulded stone frame with a stepped head.
      kit.material='stone'; for(const u of [1.2,3]) f.block(u-.2,u+.2,y,y+2.9,0,.12);
      f.block(1,3.2,y+2.8,y+3.05,0,.18); f.block(1.4,2.8,y+3.05,y+3.35,0,.14); f.block(1.85,2.35,y+3.35,y+3.75,0,.14);
      kit.material='iron';
      f.block(3.6,11.3,y+13.02,y+13.07,.02,.07); f.block(3.6,11.3,y+12.38,y+12.42,.02,.07);
      if(!detail) {
        for(let u=3.7;u<11.3;u+=.28) f.block(u-.012,u+.012,y+12.38,y+13.05,.03,.055);
        kit.material='white';
        for(const u of [4.15,10.75]) for(const at of [5.6,8.75]) { for(const k of [-.13,0,.13]) f.block(u+k-.02,u+k+.02,y+at,y+at+.85,.02,.06); for(const k of [.1,.42,.74]) f.block(u-.2,u+.2,y+at+k-.02,y+at+k+.02,.02,.06); }
        for(const [a,b] of [[.8,3.2],[11.75,14.1]]) for(let u=a;u<b;u+=.3) f.block(u,u+.16,y+11.75,y+11.91,0,.03);
      }
    }}],
  // 2236, nº 148. Two rows of deep loggias, the left yellow, the right rose, brick piers between the lights.
  [956700821,{floors:[4.3,3.2,3.2,3.2,1.54],
    rows:{0:[[d(1.45,.45,2.6,{colour:'iron',glazed:true}),glass(4.65,1.15,.5,2.6),d(6.75,.45,2.6,{colour:'timberDark',glazed:true}),d(8.45,.45,2.6,{colour:'iron',glazed:true}),glass(10.9,1.6,.5,2.6),d(14.05,.55,2.7,{colour:'iron',glazed:true})],
      ...[0,1,2].map(()=>[open(3.95,3.7,'limeCream'),open(11.65,3.7,'rose')]),
      [w(3.3,.3,.45,1.05,{frame:'timber',grid:[1,1]}),w(6.7,.3,.45,1.05,{frame:'timber',grid:[1,1]})]]},
    look:{wall:'limeCream',band:'limeCream',wide:.05},
    draw:({kit,side,levels,y,detail})=>{
      const f=side(0), all={kit};
      for(let i=1;i<4;i++) {
        kit.material='white'; f.block(0,f.l,levels[i]-.2,levels[i]+.05,0,.12);
        if(!detail) { inside(f,.25,7.65,levels[i],2.85,4,i===1 ? 'yellow' : 'rose','yellow',[.7,.95,.6,.9])(all); inside(f,7.95,15.35,levels[i],2.85,4,'rose','yellow',i===1 ? [.7,.75,.95,.1] : [.85,.6,.95,.8])(all); }
      }
      kit.material='white'; f.block(0,f.l,levels[4]-.2,levels[4]+.05,0,.14);
      for(const [a,b] of [[0,.22],[7.67,7.93],[15.38,15.6]]) f.block(a,b,y+4.1,levels[4],0,.12);
      // Upright fins of concrete over the doors at both ends.
      if(!detail) { kit.material='concrete'; for(const a of [.6,12.9]) for(let k=0;k<6;k++) f.block(a+k*.34,a+k*.34+.1,y+3,y+4,0,.14); f.block(3.2,12.8,y+2.95,y+3.05,0,.08); }
    }}],
  // 1444, the corner of Rua João de Ruão. Pale, white pilasters, an iron balcony of four bays, two more round the corner.
  [723153458,{floors:[4.6,4.1,3.55,2.87],
    rows:{
      4:[[d(1.35,.55,3.2,{colour:'timber'}),glass(5.4,1.05,.4,3.1),d(8.6,.5,3.1,{glazed:true,colour:'iron'}),glass(11.5,1.5,.4,3.1),glass(15.4,1.4,.4,3.1)],
        [1.35,5.2,9.05,11.7,15.4].map(u=>w(u,.5,.8,2.8,{pane:'sash',grid:[3,5]})),
        [1.35,5.2,9.05,11.7,15.4].map((u,j)=>w(u,.5,j ? .1 : .4,2.4,{pane:'sash',grid:[3,5]})),
        [1.35,5.2,9.05,11.7,15.4].map(u=>w(u,.5,.45,1.95,{pane:'sash',grid:[3,4]}))],
      5:[[glass(1.6,1.2,.35,3.3)],[w(1.6,.75,.1,2.6,{grid:[3,3]})],[w(1.6,.75,.1,2.4,{grid:[3,3]})],[w(1.6,.6,.45,1.95,{grid:[3,3]})]],
      0:[[glass(2.7,1.3,.4,3.1),glass(6.9,1.4,.4,3.1)],
        [1.7,4.7,7.8].map(u=>w(u,.5,.8,2.8,{pane:'sash',grid:[3,5]})),[1.7,4.7,7.8].map(u=>w(u,.5,.1,2.4,{pane:'sash',grid:[3,5]})),[1.7,4.7,7.8].map(u=>w(u,.5,.45,1.95,{pane:'sash',grid:[3,4]}))],
    },
    look:{wall:'blue',band:'white',wide:.13,roundLights:[],stripTop:34.4},
    draw:({kit,side,round,y,levels,detail})=>{
      const long=side(4), short=side(0), line=round([4,0],[0,99]), bow=round([4,17.6],[0,1]), behind:P=[-560,-405];
      const ring=(path:P[],y0:number,y1:number,out:number,from=0)=>strip(kit,curved(moved(path,from,behind)),curved(moved(path,out,behind)),y0,y1);
      kit.material='white';
      ring(line,levels[1]-.25,levels[1],.12); ring(line,levels[2]-.7,levels[2]-.58,.07); ring(line,levels[3]-.2,levels[3],.1);
      ring(line,levels[3]+2.35,levels[3]+2.6,.25); ring(line,levels[3]+2.6,levels[3]+2.95,.5);
      for(const [f,us] of [[long,[0,3.3,7.2,10.4,13.6,17.3,18.7]],[short,[.1,3.2,6.3,9.4]]] as const) for(const u of us) f.block(u,u+.26,levels[1],levels[3]+2.6,0,.07);
      const rail=(path:P[],at:number,by:number)=>{
        kit.material='white'; ring(path,at-.24,at,by);
        kit.material='iron'; ring(path,at+.95,at+1,by-.03,by-.09); ring(path,at+.1,at+.14,by-.04,by-.08);
        if(detail) return;
        const edge=curved(moved(path,by-.06,behind));
        for(let i=1;i<edge.length;i++) { const [a,b]=[edge[i-1],edge[i]], n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/.16));
          for(let k=0;k<=n;k++) { const x=a[0]+(b[0]-a[0])*k/n, z=a[1]+(b[1]-a[1])*k/n; strip(kit,[[x-.012,z-.012],[x+.012,z-.012]],[[x-.012,z+.012],[x+.012,z+.012]],at+.1,at+.97); } }
      };
      rail(bow,levels[1]+.05,.95); rail(bow,levels[2]+.05,.95);
      rail([long.point(3.7),long.point(17.2)],levels[2]+.05,.9); rail([short.point(1.2),short.point(6)],levels[2]+.05,.9);
      kit.material='white';
      for(const [f,us] of [[long,[4.2,7.35,10.5,13.75,16.9]],[short,[2.9,5.7]]] as const) for(const u of us) { f.block(u-.14,u+.14,levels[2]-.5,levels[2]-.2,0,.7); f.block(u-.14,u+.14,levels[2]-.85,levels[2]-.5,0,.35); }
      if(!detail) { kit.material='dark'; for(const at of [levels[2]+1.5,levels[3]+1.3]) for(let j=-4;j<=4;j++) { const r=.22*Math.sqrt(1-(j/4.6)**2); long.block(7.2-r,7.2+r,at+j*.085-.043,at+j*.085+.043,0,.02); } }
    }}],
  // 2272, nº 14, the narrow corner of Rua Mário Pais. Cream over a blue shop, windows set in blue strips, a flat rounded canopy.
  [1973644977,{floors:[4.3,2.9,2.9,3.6],
    rows:{
      0:[[glass(5.6,1.4,.5,3.2),glass(9.3,1.1,.2,3.2),d(12,.75,3.2,{glazed:true,colour:'iron'}),d(17,.42,2.5,{colour:'dark'}),d(19.6,.5,2.6,{colour:'iron',glazed:true})],
        ...[0,1,2].map(()=>[roll(5.6,.9,1.15,2.3,.95,{rollerFinish:'doorGreen'}),roll(9.3,.8,1.15,2.3,.95,{rollerFinish:'doorGreen'}),roll(12,.75,1.15,2.3,.95,{rollerFinish:'doorGreen'}),glass(18.1,1.7,.1,2.3)])],
      7:[[glass(.75,.55,.7,3.3),d(3.15,.55,3.3,{glazed:true,colour:'iron'})],...[0,1,2].map(()=>[roll(3.15,.58,1.15,2.3,.95,{rollerFinish:'doorGreen'})])],
      8:[[glass(1.6,1.1,.7,3.1)],[],[],[]],
    },
    look:{wall:'limeCream',low:'blue',band:'limeCream',wide:0},
    draw:({kit,side,round,levels,detail})=>{
      const f=side(0), g=side(7), behind:P=[-552,-414], line=round([7,1.2],[0,14.9]);
      const ring=(path:P[],y0:number,y1:number,out:number)=>strip(kit,moved(path,0,behind),moved(path,out,behind),y0,y1);
      kit.material='blue';
      for(let i=1;i<4;i++) for(const [s,u,half] of [[f,5.6,.9],[f,9.3,.8],[f,12,.75],[g,3.15,.58]] as const) { s.block(u-half,u+half,levels[i]+.1,levels[i]+1.13,0,.02); s.block(u-half,u+half,levels[i]+2.32,levels[i]+2.75,0,.02); }
      kit.material='limeCream'; for(let i=1;i<4;i++) ring(line,levels[i]-.1,levels[i]+.06,.05);
      { const top:P[]=[...line]; strip(kit,curved(moved(top,-.3,behind)),curved(moved(top,.75,behind)),levels[3]+3.2,levels[3]+3.6); }
      // The stack of three boxed balconies.
      const a=14.9, b=21.3;
      kit.material='limeCream';
      for(const u of [a,b-.14]) f.block(u,u+.14,levels[1]-.12,levels[3]+3.5,0,1.05);
      for(const at of [levels[1],levels[2],levels[3],levels[3]+3.5]) f.block(a,b,at-.12,at+.05,0,1.05);
      kit.material='ironWhite';
      for(let i=1;i<4;i++) { f.block(a+.14,b-.14,levels[i]+.92,levels[i]+.98,.95,1.03); f.block(a+.14,b-.14,levels[i]+.12,levels[i]+.17,.95,1.03);
        if(!detail) for(let u=a+.3;u<b-.2;u+=.24) f.block(u-.045,u+.045,levels[i]+.15,levels[i]+.94,.97,1.01); }
    }}],
  // 3025, nº 20. The other face of the same house type as 2236: rose parapets, yellow loggias, a stone ground floor.
  [1982755016,{floors:[4.9,3.45,3.55,3.77],
    rows:{0:[[d(1.9,.42,2.4,{colour:'timberDark'}),glass(7.7,1.05,.9,2.8),d(11.1,.42,2.6,{colour:'timberDark'}),glass(12.95,1.1,.9,2.8),d(15.55,.5,2.9,{colour:'iron',glazed:true})],
      ...[0,1,2].map(()=>[open(3.75,3.45,'rose'),open(11.65,3.85,'rose')])]},
    look:{wall:'yellow',low:'limeTan',band:'limeTan',wide:.06},
    draw:({kit,side,levels,y,detail})=>{
      const f=side(0), all={kit};
      kit.material='limeCream';
      for(const at of [levels[1],levels[2],levels[3]]) f.block(0,f.l,at-.16,at+.05,0,.14);
      for(let i=1;i<4;i++) f.block(.3,15.5,levels[i]+1,levels[i]+1.07,-.14,.09);
      f.block(0,f.l,levels[3]+2.95,levels[3]+3.12,0,.14); f.block(7.22,7.78,y+4.8,levels[3]+2.95,0,.1);
      if(!detail) for(let i=1;i<4;i++) { inside(f,.3,7.2,levels[i],2.85,3,'yellow','yellow',[.5,.8,.2])(all); inside(f,7.8,15.5,levels[i],2.85,3,'yellow','yellow',[.3,.9,.6])(all); }
      if(!detail) { kit.material='limeTan'; for(let k=0;k<5;k++) f.block(14.95+k*.28,15.05+k*.28,y+3.2,y+4.4,0,.16); kit.material='concrete'; for(let k=0;k<4;k++) f.block(11.9,14,y+3.15+k*.14,y+3.22+k*.14,0,.06); }
    }}],
  // 3180. A white frame of four bays filled with glass over rose sills, a heavy canopy above the shop.
  [1995654104,{floors:[5.6,3.0,3.05,3.03],
    rows:{0:[[glass(1.75,1,.1,2.9),glass(4.6,1.7,.75,2.9),d(7.9,.6,2.9,{colour:'dark',glazed:true}),glass(10.4,1.3,.75,2.9),glass(13.1,1.1,.1,2.9)],
      ...[0,1,2].map(()=>[1.85,5.5,9.2,12.85].map(u=>glass(u,1.6,.5,2.6)))]},
    look:{wall:'white',low:'stoneSeMid',band:'white',wide:0},
    draw:({kit,side,y,detail})=>{
      const f=side(0), at=[6.3,9.75,13.2], columns=[.16,3.67,7.35,11.03,f.l-.16];
      kit.material='concrete'; f.block(0,f.l,y+5.55,y+6.3,0,1.2);
      kit.material='white'; f.block(0,f.l,y+6.3,y+14.6,0,.1); f.slab(0,f.l,y+14.6,y+16.6,-.25,.1);
      f.block(0,f.l,y+16.25,y+16.6,.1,.4);
      for(const u of columns) f.block(u-.16,u+.16,y+6.3,y+16.25,.1,.4);
      for(const low of at) {
        kit.material='white'; f.block(0,f.l,low+y+2.75,low+y+3.05,.1,.36);
        for(let i=0;i<4;i++) {
          const a=columns[i]+.16, b=columns[i+1]-.16;
          kit.material='rose'; f.block(a,b,y+low,y+low+.55,.1,.22);
          grid(kit,f,a,b,y+low+.55,y+low+2.75,.12,detail ? 1 : 3,detail ? 1 : 2);
        }
      }
    }}],
  // 1394, nº 10. Yellow: a balcony nearly the whole length on brackets, a boxed one over each end.
  [2140376740,{floors:[4.9,3.3,3.46],
    rows:{0:[[glass(3.2,1,.1,3.1),d(5.9,.8,3.1,{glazed:true,colour:'iron'}),d(9.2,.5,3.1,{glazed:true,colour:'iron'}),d(11.75,.5,3,{glazed:true,colour:'iron'}),d(14,.7,3.1,{glazed:true,colour:'iron'}),d(17.6,1.1,3.2,{glazed:true,colour:'iron'})],
      [3.8,7,10.3,13.6,17].map(u=>glass(u,.65,.1,2.35)),
      [w(3.85,.9,.1,2.2),w(6.6,.5,.6,2),...[9.7,12,14.2].map(u=>w(u,.55,.6,2)),w(17,.9,.1,2.2)]]},
    look:{wall:'yellow',band:'white',wide:.07},
    draw:({kit,side,y,levels,detail})=>{
      const f=side(0);
      kit.material='limeGrey'; for(const [a,b] of [[1.6,10.4],[13,19]]) { f.block(a,b,y+3.95,y+4.08,0,.08); for(const u of [a,b]) f.block(u-.07,u+.07,y,y+4,0,.08); }
      kit.material='iron'; for(const [u,half] of [[3.2,1],[5.9,.8],[9.2,.5],[14,.7],[17.6,1.1]]) for(let k=0;k<(detail ? 1 : 4);k++) f.block(u-half,u+half,y+3.4+k*.12,y+3.46+k*.12,0,.05);
      kit.material='yellow';
      f.block(.9,19.8,levels[1]-.15,levels[1]+.05,0,1.15); f.block(.9,19.8,levels[1]+.05,levels[1]+.8,1.03,1.15);
      for(const u of [.9,19.68]) f.block(u,u+.12,levels[1]+.05,levels[1]+.8,0,1.1);
      for(const u of [2,5,8,11,14,17,19.4]) { f.block(u-.13,u+.13,levels[1]-.4,levels[1]-.15,0,1); f.block(u-.13,u+.13,levels[1]-.7,levels[1]-.4,0,.5); }
      for(const [a,b] of [[2.2,5.5],[15.3,18.6]]) {
        f.block(a+.5,b-.5,levels[2]-.35,levels[2]-.2,0,.55); f.block(a+.25,b-.25,levels[2]-.2,levels[2]-.05,0,.75); f.block(a,b,levels[2]-.05,levels[2]+.05,0,.95);
        f.block(a,b,levels[2]+.05,levels[2]+.95,.83,.95); for(const u of [a,b-.12]) f.block(u,u+.12,levels[2]+.05,levels[2]+.95,0,.9);
      }
      kit.material='iron'; f.block(.95,19.75,levels[1]+.93,levels[1]+.97,1.06,1.1);
      if(!detail) for(let u=1;u<19.8;u+=2.35) f.block(u-.02,u+.02,levels[1]+.8,levels[1]+.95,1.06,1.1);
      kit.material='yellow'; f.slab(0,f.l,y+11.5,y+12.4,-.2,.05); f.slab(0,f.l,y+12.4,y+12.55,-.22,.15);
    }}],
  // 2112, nº 27. A low shop, red lines, small arched windows under the eaves.
  [613195428,{floors:[2.9,2.49],
    rows:{0:[[glass(3.6,2.6,.1,2.6),d(8.1,1.5,2.6,{glazed:true,colour:'iron'}),glass(13.4,.65,1.1,2.4)],
      [4.6,13].map(u=>w(u,.32,.95,1.7,{rise:.14,frame:'timberDark',grid:[2,1]}))]},
    look:{wall:'limeAsh',band:'limeAsh',wide:.05},
    draw:({kit,side,y,detail})=>{
      const f=side(0);
      kit.material='red'; f.block(0,f.l,y+3.55,y+3.65,0,.1); f.block(0,f.l,y+2.7,y+2.8,0,.08); f.block(9.8,f.l,y,y+.16,0,.05);
      kit.material='limeGrey'; f.block(0,f.l,y+2.8,y+3.55,0,.05);
      if(!detail) { kit.material='limeSmoke'; for(let u=10;u<14.8;u+=.22) f.block(u,u+.04,y+2.87,y+3.48,.05,.07); }
    }}],
  // 2342, nº 29–33. A low shop with one long pane.
  [512175131,{floors:[4.8,2.5],
    rows:{0:[[boards(2.35,1.25,3.3,'white'),glass(8.2,4.3,.55,3.4)],[]]},
    look:{wall:'limeCream',band:'limeCream',wide:.08},
    draw:({kit,side,y})=>{ const f=side(0); kit.material='stone'; f.block(0,f.l,y+4.72,y+4.92,0,.16); kit.material='limeSmoke'; f.block(0,f.l,y+4.1,y+4.14,0,.02); }}],
]);

/** Nº 2752 is flat and dark grey (CMC orthophoto, 2024) at 41.2 m; the block of the stairs behind it stands at 44.1 m, and beside
 * nº 2513 a lean-to climbs from 41.4 m (DGT laser, 2024). `u` runs along the front, `v` in from it. */
const onGlass=(u:number,v:number):P=>[-622.4+.752*u+.66*v,-452.6+.66*u-.752*v];
const glassRoof:CompoundRoof={slopes:[[0,0,41.2]],groups:[[0]],finish:'slate',caps:[
  {plane:[0,0,44.1],finish:'slate',ring:[onGlass(5,5.5),onGlass(12.2,5.5),onGlass(12.2,10.75),onGlass(8,11.05),onGlass(6.1,8.95),onGlass(5,8.85)]},
  {plane:[.293,-.334,39.98],finish:'slate',ring:[onGlass(12.25,3.2),onGlass(15.1,3.2),onGlass(15.4,10.5),onGlass(12.25,10.75)]},
]};

// Planes over the plots of nº 2513 and 1905, by metres across the front and into the depth.
const across:P=[.749,.6626], into:P=[.6655,-.7464];
const tilt=(u:number,v:number,height:number):[number,number,number]=>[across[0]*u+into[0]*v,across[1]*u+into[1]*v,height];
/** A flat red strip 3 m deep behind the front of nº 2513, then the two slopes. */
const redRoof:CompoundRoof={slopes:[tilt(0,0,40.05),tilt(0,2.2,33.2),tilt(0,.45,39.37),tilt(0,-.45,48.83)],groups:[[0],[1,2,3]],
  caps:[{plane:[0,0,40.09],finish:'red',ring:[[-612.3,-441.1],[-604.1,-433.8],[-602.04,-436.12],[-610.25,-443.44]]}]};
/** The terrace of nº 1905 and the body behind it: a ridge across, one along the yard wing, one more across at the left. */
const terrace=(o:P[]):NonNullable<House['lidar']>['parts']=>{
  const p:P=[-602.93,-435.16], q:P=[-595.14,-428.28];
  return [{ring:[o[0],o[1],q,p],edges:[0,1,-1,5],eaves:32.03,ridge:32.03,planes:[[0,0,32.03]],finish:'gravel',
    // (the deck counts as a fourth storey of 5 cm: a part keeps its measured storeys only when it has as many as the house)
    storeys:[4.05,3.6,3.65,.05]},
    {ring:[p,q,o[2],o[3],o[4],o[5]],edges:[-1,1,2,3,4,5],eaves:34.75,ridge:37,storeys:[4.05,3.6,3.7,2.72],over:[[0,32.03]],
      planes:[tilt(0,0,34.75),tilt(0,.52,33.97),tilt(0,-.5,39.8),tilt(.3,0,34.35),tilt(-.44,0,38.4),tilt(0,.55,28.9),tilt(0,-.55,45.1),tilt(-.5,0,39.15)],
      groups:[[0,2],[1,2],[1,3,4],[5,6,7]]}];
};

/** The cornice of nº 1444 stands at 35.75 m on the laser, 1.2 m over the lowest corner taken for its eaves before. */
export const castro479House=(h:House):House=>
  h.seed===723153458 && h.lidar?.eaves===34.52 && !h.front ? {...h,lidar:{...h.lidar,eaves:35.75}} :
  h.seed===1809290506 && h.lidar?.eaves===40.8 && !h.lidar.compound && !h.front ? {...h,lidar:{...h.lidar,compound:glassRoof}} :
  h.seed===1673775888 && h.lidar && !h.lidar.compound && !h.front ? {...h,lidar:{...h.lidar,eaves:40.05,ridge:44.1,compound:redRoof}} :
  h.seed===1507229152 && h.lidar && !h.lidar.parts && !h.front && h.outline?.length===6 ? {...h,lidar:{eaves:34.75,ridge:37,parts:terrace(h.outline)}} : h;

// Yard walls against a neighbour: edge, storeys from and below, stretch from the middle of the wall. No window opens into the house behind.
const closed=new Map<number,readonly [number,number,number,number,number][]>([
  [723153458,[[1,0,9,-9,9]]],[1973644977,[[6,0,9,-9,9]]],[1673775888,[[2,0,2,-9,9]]],[1982755016,[[4,0,9,-3,0]]],
  [1995654104,[[4,0,2,-9,9]]],[2140376740,[[2,0,2,-12,-1],[2,0,9,3,12]]],[512175131,[[2,1,2,-9,0]]],
  [1571571573,[[2,0,2,-9,9]]],[1507229152,[[2,0,9,-9,9]]],[987838854,[[4,3,4,-1,1]]],[1347095996,[[0,0,1,-9,9],[2,0,1,-9,1]]],
]);
const against=(h:House,k:number|undefined,i:number,u:number)=>
  closed.get(h.seed)?.some(([edge,from,to,a,b])=>edge===k && i>=from && i<to && u>=a && u<=b) ?? false;

export const castro479Seeds=[...fronts.keys()];
export const castro479Holes=(h:House,k:number|undefined,i:number,l:number):Hole[]|undefined=>
  k==null ? undefined : fronts.get(h.seed)?.rows[k]?.[i]?.map(o=>({...o,u:o.u-l/2}));

/** A look with a measured front laid over it: its storeys, the openings of each wall named in `rows`, what is drawn on it. */
export function dress(h:House,look:Look,front:Front|undefined):Look {
  const ring=h.outline;
  if (!front || !ring) return closed.has(h.seed) ? {...look,holes:(s,i,l)=>look.holes(s,i,l).filter(o=>!against(h,s.edge,i,o.u))} : look;
  const {holes}=look, {draw}=front;
  const shown:Look['front']=draw && ((f,heights,top,detail,settled)=>{
      if(front.parts && top-heights[0]<front.floors.reduce((a,b)=>a+b,0)-1) return;
      // A part behind the house can be as high as the front: only the wall on the street has the drawing.
      if(front.parts==='front') { const o=ring[0], q=ring[1], m=f.at(0,0,0), l=Math.hypot(q[0]-o[0],q[1]-o[1]); if(Math.abs((m.x-o[0])*(q[1]-o[1])-(m.z-o[1])*(q[0]-o[0]))/l>.2) return; }
      const levels=[...heights];
      const side=(k:number):Wall=>{
        const wall=wallOf(f.kit,ring,k); if(!front.follow || front.parts || !settled) return wall;
        const sunk=levels.map(v=>v-settled(k,v)); if(sunk.every(v=>v<.005)) return wall;
        const at=(v:number)=>{ let i=0; while(i+1<levels.length && v>levels[i+1]-.35) i++; return v-sunk[i]-(top-settled(k,top)-sunk[i])*Math.min(1,Math.max(0,v-top+1)); };
        return {...wall,level:at,block:(a,b,c,e,...more)=>wall.block(a,b,at(c),at(e),...more),slab:(a,b,c,e,...more)=>wall.slab(a,b,at(c),at(e),...more),panel:(a,b,c,e,...more)=>wall.panel(a,b,at(c),at(e),...more)};
      };
      // The line round a corner, from so far along one wall to so far along another, whichever way the outline runs.
      const round=([k,a]:[number,number],[m,b]:[number,number]):P[]=>{
        const first=side(k), last=side(m), n=ring.length, path:P[]=[first.point(Math.min(a,first.l))];
        for(let i=(k+1)%n;;i=(i+1)%n) { path.push(ring[i]); if(i===m) break; }
        path.push(last.point(Math.min(b,last.l)));
        return path.filter((p,i)=>!i || Math.hypot(p[0]-path[i-1][0],p[1]-path[i-1][1])>.05);
      };
      draw({kit:f.kit,side,round,y:levels[0],levels,detail});
    });
  return {...look,...plain,low:undefined,...front.look,floors:front.floors,
    ...(front.parts ? {front:undefined,wingFront:shown} : {front:shown}),
    holes:(s,i,l)=>(s.edge==null ? undefined : front.rows[s.edge]?.[i]?.map(o=>({...o,u:o.u-l/2}))) ??
      // The yard side of nº 1444 lies under a lower eave: its top windows keep below it.
      holes(s,i,l).filter(o=>!against(h,s.edge,i,o.u)).map(o=>h.seed===723153458 && i===3 ? {...o,y0:Math.min(o.y0,.5),y1:Math.min(o.y1,1.45)} : o)};
}

export const castro479=(h:House,look:Look):Look=>dress(h,look,fronts.get(h.seed));
