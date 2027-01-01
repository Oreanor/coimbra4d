import type { House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { facade, strip, type Plan } from '../../src/world3d/landmarks/parts.ts';
import { curved, dress, moved } from './castro479.ts';
import { d, roll, w } from './flores483.ts';
import { face, sheet, type Sheet, type Wall } from './carmo505.ts';
import { balcony, border, box, free, garage, light, lip, niche, raked, ribs } from './junqueiroFronts533.ts';

// The fronts of Rua Dom Afonso Castelo Branco, 2026: Street View of June and September 2026.
// Openings measured on the pictures, metres along the wall from its left end and over the floor of the house. Advertising and names are left out.
// See dossiers/today/rua-dom-afonso-castelo-branco/afonso-584.md. Roofs and yards: afonso584.ts.

type Box=readonly [number,number,number,number];
/** A place on the plan, so far along a wall and so far before it. */
export const spot=(f:Wall,u:number,by=0):[number,number]=>{ const v=f.at(u,0,by);return [v.x,v.z]; };
/** A box closed on every side, for what stands free. */
export const slab=(f:Wall,u0:number,u1:number,y0:number,y1:number,d0:number,d1:number)=>strip(f.kit,[spot(f,u0,d0),spot(f,u1,d0)],[spot(f,u0,d1),spot(f,u1,d1)],y0,y1);
/** Uprights between two rails. */
export const rail=(f:Wall,a:number,b:number,y0:number,y1:number,at:number,detail:number,iron='iron',step=.12,t=.009)=>{
  f.kit.material=iron;f.block(a,b,y1-.035,y1,at-.02,at+.02);if(detail>1) return;f.block(a,b,y0,y0+.03,at-.02,at+.02);
  const n=Math.max(1,Math.round((b-a)/(detail ? step*2.5 : step)));for(let i=0;i<=n;i++) { const u=a+(b-a)*i/n;f.block(u-t,u+t,y0,y1,at-t,at+t); }
};
/** Broad blocks of concrete under a slab, thinner towards the front. */
const corbels=(f:Wall,us:readonly number[],y:number,stone:string,detail:number)=>{ f.kit.material=stone;if(detail<2) for(const u of us) { f.block(u-.17,u+.17,y-.13,y,0,.64);f.block(u-.17,u+.17,y-.26,y-.13,0,.42); } };
/** A light with a blind in a case over it: what shows under the blind is a casement. */
export const blind=(u:number,half:number,y0:number,y1:number,drop:number,more:Partial<Hole>={}):Hole=>roll(u,half,y0,y1,drop,{pane:'casement',grid:[2,2],...more});
/** A shutter in the rough foot of a house, without a frame. */
export const shut=(u:number,half:number,y0:number,y1:number):Hole=>roll(u,half,y0,y1,1,{own:true});
export const pipe=(f:Wall,material:string,u:number,y0:number,y1:number)=>box(f,material,[u-.05,u+.05,y0,y1,.02,.12]);
/** An eave seen from below: a boarded edge, the gutter before it, tiles over it. */
export const eave=(f:Wall,y:number,{a=0,b=f.l,out=.7,board='limeOld',gutter='ironGreen'}:{ a?:number; b?:number; out?:number; board?:string; gutter?:string }={})=>{
  box(f,board,[a,b,y-.14,y-.02,0,out]);free(f,gutter,[a,b,y-.06,y+.07,out,out+.13]);lip(f,y+.03,{a,b,out:out+.02});
};

// ---- the three blocks of the west side
type Bays={ k?:number; us:readonly (readonly [number,number])[]; sills:readonly number[]; high?:number; field:readonly [number,number]; ends:readonly [number,number]; panel:string; low:number; top:number; band:readonly [number,number] };
const SPECKLED='mosaicSand', BAND='limeWarm', ROUGH='stoneBuff';
/** The windows of a storey: wide lights of two leaves, their blinds let down to different heights. */
const lights=(us:readonly (readonly [number,number])[],sill:number,high:number,drops:readonly number[])=>us.map(([a,b],i)=>blind((a+b)/2,(b-a)/2,sill,sill+high,drops[i%drops.length],{grid:[2,1]}));
/** Little tiles in three colours: the margin is the wall, plain plaster runs round the windows, a coloured field lies under each, a speckled one over the door. */
const tiled=(f:Wall,y:number,{us,sills,high=1.05,field,ends,panel,low,top,band}:Bays,detail:number)=>{
  const cuts:Box[]=us.flatMap(([a,b])=>sills.map(s=>[a,b,y+s-.98,y+s+high] as const));
  for(const [a,b] of [[ends[0],field[0]],[field[1],ends[1]]] as const) { f.kit.material=BAND;face(f,a,b,y+low,y+top,.03,cuts); }
  box(f,SPECKLED,[field[0],field[1],y+low,y+top,0,.012]);box(f,panel,...us.flatMap(([a,b])=>sills.map(s=>[a,b,y+s-.98,y+s-.06,0,.012] as const)));
  box(f,BAND,[0,f.l,y+band[0],y+band[1],0,.05]);
  box(f,'limeCream',...us.flatMap(([a,b])=>sills.flatMap(s=>[[a-.04,b+.04,y+s-.06,y+s,0,.1],[a-.04,b+.04,y+s+high,y+s+high+.07,0,.12]] as const)));
};
/** A white grille that swells out at its foot before a light of the ground floor. */
const swollen=(f:Wall,a:number,b:number,y0:number,y1:number,detail:number)=>{
  f.kit.material='white';const n=Math.round((b-a)/(detail ? .36 : .18)),mid=y0+(y1-y0)*.3;if(detail>1) return;
  f.block(a,b,y1-.03,y1,.04,.08);f.block(a,b,y0,y0+.03,.04,.24);
  for(let i=0;i<=n;i++) { const u=a+(b-a)*i/n;f.block(u-.014,u+.014,mid,y1,.05,.075);f.block(u-.014,u+.014,y0,mid,.2,.225);f.block(u-.014,u+.014,mid-.014,mid+.014,.05,.225); }
};
/** A door of two steps up in a dark frame: one broad leaf of glass with bars, a light beside it. */
const houseDoor=(f:Wall,a:number,b:number,y0:number,y1:number,by:number,detail:number,frame='timberDark')=>{
  f.kit.material='glass';f.panel(a,b,y0,y1,by);if(detail>1) return;const m=a+(b-a)*.68;
  box(f,frame,[a,a+.07,y0,y1,by,by+.06],[b-.07,b,y0,y1,by,by+.06],[m-.04,m+.04,y0,y1,by,by+.06],[a,b,y1-.08,y1,by,by+.06],[a,m,y0,y0+.22,by,by+.06],[a,b,y0+.5,y0+.56,by,by+.05],[a,b,y0+1.02,y0+1.14,by,by+.06]);
};
/** The way in goes back from the street between tiled jambs, steps before it. */
const porch=(f:Wall,a:number,b:number,y0:number,y1:number,deep:number,treads:readonly number[],detail:number)=>{
  box(f,SPECKLED,[a-.01,a+.012,y0,y1,-deep,0],[b-.012,b+.01,y0,y1,-deep,0]);houseDoor(f,a+.012,b-.012,y0,y1,-deep+.03,detail,'limeGrey');
  box(f,'limeSand',...treads.map((t,i)=>[a-.2-i*.05,b+.2+i*.05,t-.36,t,i*.3,i*.3+.34] as const));
};
/** Under the barred lights of the ground floor lie the same coloured fields as above. */
const under=(f:Wall,us:readonly (readonly [number,number])[],field:string,a:number,b:number,y0:number,sill:number,top:number)=>{
  f.kit.material=BAND;face(f,a,b,y0,top,.03,us.map(([u,v])=>[u,v,y0,top] as const));box(f,field,...us.map(([u,v])=>[u,v,y0,sill-.06,0,.012] as const));box(f,'limeCream',...us.map(([u,v])=>[u-.04,v+.04,sill-.06,sill,0,.1] as const));
};

// ---- the two blocks of the east side
/** Rough stone round a light, its blind white; `us` the axes. */
const row=(us:readonly number[],y0:number,y1:number,drops:readonly number[],half=.55):Hole[]=>us.map((u,i)=>blind(u,half,y0,y1,drops[i%drops.length]));
const flats=(f:Wall,us:readonly number[],ys:readonly number[],detail:number)=>{ for(const u of us) for(const h of ys) { balcony(f,u-1.22,u+1.22,h,detail,{out:.8,slab:.16,stone:'limeDark',iron:'slateDark',high:.95});corbels(f,[u-.68,u+.68],h-.16,'limeDark',detail); } };

/** A line of iron uprights and two rails along a curve. */
const curvedRail=(f:Wall,line:Plan,y0:number,high:number,detail:number,iron:string,step=.135)=>{
  const {kit}=f;kit.material=iron;
  const thin=(h:number,t:number)=>{ for(let i=0;i+1<line.length;i++) { const [a,b]=[line[i],line[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),g=facade(kit,(a[0]+b[0])/2,(a[1]+b[1])/2,(b[1]-a[1])/l,(a[0]-b[0])/l);g.block(-l/2,l/2,h,h+t,-.02,.02);if(detail<2) kit.quad(g.at(l/2,h,-.02),g.at(-l/2,h,-.02),g.at(-l/2,h+t,-.02),g.at(l/2,h+t,-.02),g.out.clone().negate()); } };
  thin(y0+high-.04,.045);if(detail>1) return;thin(y0+.07,.03);
  let left=0;const every=detail ? step*2.5 : step;
  for(let i=0;i+1<line.length;i++) { const [a,b]=[line[i],line[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/l,nz=(a[0]-b[0])/l;
    let s=left;for(;s<l;s+=every) { const t=s/l,g=facade(kit,a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,nx,nz);g.block(-.009,.009,y0,y0+high,-.009,.009);if(!detail) kit.quad(g.at(.009,y0,-.009),g.at(-.009,y0,-.009),g.at(-.009,y0+high,-.009),g.at(.009,y0+high,-.009),g.out.clone().negate()); }
    left=s-l; }
};
/** Green slats as high as a man, set edge on. */
export const slats=(f:Wall,a:number,b:number,y0:number,y1:number,at:number,detail:number,paint='slateDark')=>{
  const n=Math.round((b-a)/(detail>1 ? .5 : detail ? .28 : .14)),t=detail>1 ? .12 : detail ? .07 : .03;f.kit.material=paint;
  for(let i=0;i<=n;i++) { const u=a+(b-a)*i/n;slab(f,u-t/2,u+t/2,y0,y1,at-.06,at+.06); }
};

/** A wall that stands by itself from p to q, its left and right end as seen from the side it shows. */
export const along=(f:Wall,p:readonly [number,number],q:readonly [number,number]):Wall=>{ const l=Math.hypot(q[0]-p[0],q[1]-p[1]),g=facade(f.kit,(p[0]+q[0])/2,(p[1]+q[1])/2,-(q[1]-p[1])/l,(q[0]-p[0])/l);
  return {...f,...g,l,at:(u:number,h:number,by:number)=>g.at(u-l/2,h,by),block:(a:number,b:number,y0:number,y1:number,d0:number,d1:number)=>g.block(a-l/2,b-l/2,y0,y1,d0,d1),panel:(a:number,b:number,y0:number,y1:number,by:number)=>g.panel(a-l/2,b-l/2,y0,y1,by)} as Wall; };
/** A sloping coping that is also seen from over the roof. */
const coping=(f:Wall,material:string,a:[number,number],b:[number,number],t:number,d0:number,d1:number)=>{ raked(f,material,a,b,t,d0,d1);f.kit.quad(f.at(b[0],b[1],d0),f.at(a[0],a[1],d0),f.at(a[0],a[1]+t,d0),f.at(b[0],b[1]+t,d0),f.out.clone().negate()); };
/** Woven wire between two posts. */
export const mesh=(f:Wall,a:number,b:number,y0:number,y1:number,at:number,detail:number)=>{ const {kit}=f,back=f.out.clone().negate(),t=.006;
  free(f,'slate',[a,b,y1-.02,y1,at-.01,at+.01]);if(detail>1) return;
  const h=y1-y0,step=detail ? .42 : .16,n=Math.ceil((b-a+h)/step);kit.material='slate';
  for(let i=0;i<=n;i++) for(const s of [1,-1]) { const c=s>0 ? a-h+i*step : a+i*step,cut=(u:number)=>Math.max(a,Math.min(b,u)),u0=cut(c),u1=cut(c+s*h),v=(u:number)=>y0+(u-c)*s;if(Math.abs(u1-u0)<.03) continue;
    const [l,r]=u0<u1 ? [u0,u1] : [u1,u0],q=[f.at(l,v(l)-t,at),f.at(r,v(r)-t,at),f.at(r,v(r)+t,at),f.at(l,v(l)+t,at)] as const;kit.quad(q[0],q[1],q[2],q[3],f.out);kit.quad(q[1],q[0],q[3],q[2],back); } };

const sheets:Record<number,(h:House)=>Sheet>={
  // ---- west side, from the foot of the street
  // 2929, nº 5. Five storeys in little tiles, grey at the margins and pink under the windows; an open passage to the door at the left end.
  775762691:h=>{
    const k=1.37,us=[[1.65,3.2],[3.75,5.35],[8.85,10.4],[11,12.55]] as const,sills=[4.6,7.47,10.33,13.2].map(v=>v+k),drops=[[.55,.7,1,.8],[1,.35,.75,1],[.4,.45,.35,.45],[.45,.5,.6,1]];
    return {floors:[3.6+k,2.87,2.87,2.87,2.24],
      rows:{0:[[{u:3,half:2.9,y0:0,y1:2.85+k,pane:'dark',own:true,through:true},...[9.62,11.75].map(u=>w(u,.75,1.7+k,2.75+k,{pane:'plain',grid:[2,1]}))],...sills.map((s,i)=>lights(us,s,1.05,drops[i]))],
        3:[[],[],[],[w(4.5,.42,10.4+k,11.4+k)],[w(4.5,.42,13.25+k,14.2+k)]]},
      look:{wall:'mosaicPearl',band:BAND,wide:0},
      draw:({wall,y,detail})=>{ const f=wall(0),l=f.l,s=wall(3),{kit}=f;
        tiled(f,y,{us,sills,field:[5.35,8.85],ends:[1.6,12.6],panel:'mosaicRose',low:3.5+k,top:14.25+k,band:[2.85+k,3.55+k]},detail);eave(f,h.lidar!.eaves);
        // The passage: a floor of small stones, a speckled wall that comes forward to the right end, the door in it.
        const a=[1.9,-2.55] as const,b=[5.9,0] as const,len=Math.hypot(b[0]-a[0],b[1]-a[1]),p=spot(f,a[0],a[1]),q=spot(f,b[0],b[1]),g=facade(kit,(p[0]+q[0])/2,(p[1]+q[1])/2,-(q[1]-p[1])/len,(q[0]-p[0])/len);
        if((spot(f,3,0)[0]-p[0])*g.out.x+(spot(f,3,0)[1]-p[1])*g.out.z<0) g.out.negate();
        const wallAt=(m:string,u0:number,u1:number,y0:number,y1:number,by:number)=>{ kit.material=m;const c=(u:number,h0:number)=>{ const t=u/len;return f.at(a[0]+(b[0]-a[0])*t,h0,0).add(g.out.clone().multiplyScalar(by)).add(f.at(0,0,a[1]+(b[1]-a[1])*t).sub(f.at(0,0,0))); };kit.quad(c(u0,y0),c(u1,y0),c(u1,y1),c(u0,y1),g.out); };
        wallAt(SPECKLED,0,len,y,y+2.9+k,0);wallAt('limeSand',.3,1.9,y+.5,y+2.35+k,.03);wallAt('timberDark',.4,1.8,y+.6,y+2.25+k,.045);wallAt('glass',.5,1.38,y+.7,y+2.15+k,.055);wallAt('glass',1.46,1.72,y+.7,y+2.15+k,.055);
        const way=(u:number,by:number)=>f.at(u,y+.1+.17*u,by),up=f.at(0,1,0).sub(f.at(0,0,0)),step=(u:number,by:number,h0:number)=>f.at(a[0]+(b[0]-a[0])*u/len,h0,0).add(g.out.clone().multiplyScalar(by)).add(f.at(0,0,a[1]+(b[1]-a[1])*u/len).sub(f.at(0,0,0)));
        kit.material='limeSand';kit.quad(step(.2,0,y+.6),step(2,0,y+.6),step(2,.35,y+.6),step(.2,.35,y+.6),up);kit.quad(step(.2,.35,y),step(2,.35,y),step(2,.35,y+.6),step(.2,.35,y+.6),g.out);
        // Left of the door the way goes on into the dark, along the inside of the blind wall.
        kit.material='limeSmoke';kit.quad(way(.1,0),way(5.9,0),way(5.88,-.02),way(1.17,-2.6),up);
        kit.material='dark';kit.quad(f.at(1.1,y,-2.55),f.at(1.95,y,-2.55),f.at(1.95,y+2.85+k,-2.55),f.at(1.1,y+2.85+k,-2.55),f.out);kit.material='limeOld';kit.quad(f.at(.12,y,0),f.at(1.2,y,-2.56),f.at(1.2,y+2.85+k,-2.56),f.at(.12,y+2.85+k,0),f.at(1,0,0).sub(f.at(0,0,0)));
        kit.material='limeOld';kit.quad(f.at(1.16,y+2.84+k,-2.56),f.at(5.9,y+2.84+k,-2.56),f.at(5.9,y+2.84+k,0),f.at(.1,y+2.84+k,0),f.at(0,-1,0).sub(f.at(0,0,0)));
        for(const [u0,u1] of [[8.87,10.37],[11,12.5]] as const) swollen(f,u0,u1,y+1.66+k,y+2.75+k,detail);
        box(f,SPECKLED,[5.9,8.85,y+.6,y+2.85+k,0,.012]);under(f,us.slice(2),'mosaicRose',8.85,12.6,y+.9,y+1.7+k,y+2.85+k);pipe(f,'ironGreen',.08,y-.1,y+14.2+k);
        // The blind side is white over a grey foot.
        const skin=detail>1 ? .14 : .012;s.kit.material='limeOld';face(s,0,s.l,y+.6+k,y+15.7,skin,detail>1 ? [] : [10.4,13.25].map(h0=>[4.08,4.92,y+h0+k,y+h0+1+k] as const));box(s,'limeDark',[0,s.l,y-1.5,y+.6+k,0,skin+.01]); }};
  },
  // 2213, nº 7. The same house in brown tiles with blue fields.
  1084742124:h=>{
    const us=[[1.5,3.05],[3.65,5.17],[8.5,10.03],[10.6,12.15]] as const,sills=[5.1,7.97,10.85,13.7],drops=[[.1,.75,1,1],[.9,1,1,.3],[1,.6,1,.8],[.5,.8,.4,1]];
    return {floors:[4.1,2.87,2.88,2.85,2.25],
      rows:{0:[[...lights(us.slice(0,2),2.23,1.05,[1]),niche(6.62,.5,1.05,3.3,.5),...[9.27,11.38].map(u=>w(u,.75,2.3,3.28,{pane:'plain',grid:[2,1]}))],...sills.map((s,i)=>lights(us,s,1.05,drops[i]))]},
      look:{wall:'mosaicUmber',band:BAND,wide:0},
      draw:({wall,y,detail})=>{ const f=wall(0),l=f.l;
        tiled(f,y,{us,sills,field:[5.17,8.5],ends:[1.45,12.2],panel:'mosaicMist',low:4,top:14.75,band:[3.35,4.05]},detail);eave(f,h.lidar!.eaves-.02);
        // Lowest storey: the same order in a field of its own, the door in a speckled recess.
        f.kit.material=BAND;face(f,1.45,5.17,y-1,y+3.35,.03,us.slice(0,2).map(([a,b])=>[a,b,y+1.02,y+3.28] as const));
        box(f,'mosaicMist',...us.slice(0,2).map(([a,b])=>[a,b,y+1.02,y+2.17,0,.012] as const));box(f,'limeCream',...us.slice(0,2).map(([a,b])=>[a-.04,b+.04,y+2.17,y+2.23,0,.1] as const));
        f.kit.material=SPECKLED;face(f,5.17,8.5,y-.6,y+3.35,.012,[[6.12,7.12,y+1.05,y+3.3]]);porch(f,6.12,7.12,y+1.05,y+3.3,.5,[.74,.43,.12,-.19].map(t=>y+t),detail);
        under(f,us.slice(2),'mosaicMist',8.5,12.2,y-.2,y+2.28,y+3.35);
        for(const [a,b] of [[8.5,10.03],[10.6,12.15]] as const) swollen(f,a,b,y+2.2,y+3.3,detail);
        for(const u of [.1,l-.12]) pipe(f,'ironGreen',u,y-.9,y+14.7); }};
  },
  // 4332, nº 3. A yellow house of two storeys and a lived-in gable, set back over a raised garden; the street sees the garden wall in steps, its piers and the gate.
  1122579717:()=>({floors:[2.5,3.25,3.65],rows:{
      1:[[],[w(6.62,.47,3.34,4.85,{grid:[2,2],frame:'timberDark'}),d(4.05,.46,4.85,{y0:2.56,colour:'timberDark',raisedEntry:true,surveyedEntry:true})],[4,6.62].map(u=>w(u,.475,6.79,8.3,{grid:[2,2],frame:'timberDark'}))],
      2:[[],[w(1.2,.33,3.45,4.2,{pane:'plain',grid:[1,1],frame:'timberDark'}),w(3.9,.48,3.34,4.85,{grid:[2,2],frame:'timberDark'})],[1.1,3.9,6.6].map(u=>w(u,.47,6.79,8.3,{grid:[2,2],frame:'timberDark'}))],
      // No view from the yards: lights after those of the seen sides.
      ...Object.fromEntries(([[0,[2.6,7.5]],[3,[1.15]],[4,[]],[5,[1.65]],[6,[]],[7,[]]] as const).map(([e,us])=>[e,[[],us.map(u=>w(u,.47,3.34,4.85,{grid:[2,2],frame:'timberDark'})),us.map(u=>w(u,.47,6.79,8.3,{grid:[2,2],frame:'timberDark'}))]]))},
    look:{wall:'limeButter',band:'limeButter',wide:0,frame:'timberDark'},
    draw:({wall,y,detail})=>{ const f=wall(1),n=wall(2),{kit}=f,Y=(h:number)=>y+h-97.75,up=f.at(0,1,0).sub(f.at(0,0,0)),S='concrete';
      // Plain lintels and sills wider than the lights, a flat string between the storeys.
      const stones=(q:Wall,u:number,a:number,y0:number,y1:number)=>box(q,S,[u-a-.22,u+a+.22,y+y1,y+y1+.18,0,.05],[u-a-.22,u+a+.22,y+y0-.16,y+y0,0,.12]);
      for(const [q,u,a,y0,y1] of [[f,6.62,.47,3.34,4.85],[f,4,.475,6.79,8.3],[f,6.62,.475,6.79,8.3],[f,3.75,.33,10.2,11.2],[n,3.9,.48,3.34,4.85],[n,1.1,.47,6.79,8.3],[n,3.9,.47,6.79,8.3],[n,6.6,.47,6.79,8.3]] as const) stones(q,u,a,y0,y1);
      box(n,S,[.6,1.8,y+4.7,y+4.87,0,.05]);box(f,S,[3.35,4.75,y+4.85,y+5.03,0,.05],[3.4,4.7,y+1.4,y+2.56,0,.5]);light(f,3.75,.33,y+10.2,y+11.2,0,detail,{frame:'timberDark',cross:1});
      for(const q of [f,n]) box(q,'limeButter',[0,q.l,y+5.65,y+5.86,0,.04]);for(const q of [f,n]) box(q,'limeSmoke',[0,q.l,y+1,y+2.5,0,.02]);
      // The garden lies up to three metres over the yards below it: a slope of grass behind walls.
      const E=[334.95,-334.8] as const,N=[334.45,-343.7] as const,turf=(...p:readonly (readonly [number,number,number])[])=>{ kit.material='lawn';const [a,b,c,e]=p.map(([x,z,h])=>f.at(0,0,0).set(x,Y(h),z));kit.quad(a,b,c,e,up); };
      turf([328.75,-347,99.6],[329.85,-346.35,99.6],[334.2,-343.45,99.3],[327.6,-343.6,99.5]);turf([327.6,-343.6,99.5],[334.2,-343.45,99.3],[334.6,-340.4,98.9],[326.2,-339.5,99]);turf([326.2,-339.5,99],[334.6,-340.4,98.9],[334.8,-335,98.15],[328.5,-335.9,98.4]);turf([326.2,-339.5,99],[328.5,-335.9,98.4],[324,-337.6,98.45],[324,-340.23,98.7]);
      for(const [p,q,h0,h1] of [[[324,-337.6],[328.5,-335.9],98.5,98.45],[[328.5,-335.9],E,98.45,98.2],[[324,-340.3],[324,-337.6],98.75,98.5],[[330,-346.45],[328.7,-347.05],99.61,99.61]] as const) { const g=along(f,p,q),back=g.out.clone().negate();kit.material='limeDark';kit.quad(g.at(0,Y(94.6),0),g.at(g.l,Y(94.6),0),g.at(g.l,Y(h1),0),g.at(0,Y(h0),0),g.out);kit.quad(g.at(g.l,Y(94.6),-.02),g.at(0,Y(94.6),-.02),g.at(0,Y(h0),-.02),g.at(g.l,Y(h1),-.02),back); }
      // Towards the street the wall goes up in three steps between four piers with caps, a low beam and woven wire on each.
      const g=along(f,E,N),piers=[[0,.7,99.26],[2.5,3.2,99.72],[5.3,6,100.2],[g.l-.6,g.l,100.84]] as const;
      for(const [a,b,h] of piers) { free(g,S,[a,b,Y(95.8),Y(h-.14),-.55,.03]);free(g,'limeSmoke',[a-.07,b+.07,Y(h-.14),Y(h),-.62,.1]); }
      for(const [a,b,h,wire] of [[.7,2.5,98.26,99.07],[3.2,5.3,98.82,99.57],[6,g.l-.6,99.37,100.06]] as const) { free(g,'limeDark',[a,b,Y(95.8),Y(h),-.3,-.02]);free(g,'limeSmoke',[a,b,Y(h),Y(h+.16),-.42,-.2]);mesh(g,a,b,Y(h+.16),Y(wire),-.3,detail); }
      // The wall along the drive to the yard, level while the drive climbs to it.
      const s=along(f,[334.35,-343.72],[330,-346.6]),line=(u:number)=>Y(99.72+.28*u/s.l);kit.material='limeSand';kit.quad(s.at(0,Y(97.6),0),s.at(s.l,Y(97.6),0),s.at(s.l,line(s.l),0),s.at(0,line(0),0),s.out);kit.quad(s.at(s.l,Y(97.6),-.2),s.at(0,Y(97.6),-.2),s.at(0,line(0),-.2),s.at(s.l,line(s.l),-.2),s.out.clone().negate());
      kit.material='limeSmoke';kit.quad(s.at(0,line(0),0),s.at(s.l,line(s.l),0),s.at(s.l,line(s.l),-.2),s.at(0,line(0),-.2),up);free(s,'limeSand',[s.l-.02,s.l,Y(97.6),line(s.l),-.2,0]);
      // The gate to the yard of nº 1, two leaves of sheet and bars with a round head, between pink posts.
      const p=along(f,[335.5,-332],[E[0]+.03,E[1]]),a=.3,b=p.l-.3,m=(a+b)/2,top=(u:number)=>Y(97.72+.42*(1-((u-m)/(m-a))**2));
      free(p,'limeBlush',[0,a,Y(95),Y(97.95),-.3,.02],[b,p.l,Y(95),Y(97.95),-.3,.02]);const steps=detail>1 ? 2 : detail ? 6 : 14;
      for(let i=0;i<steps;i++) { const u=a+(b-a)*i/steps,v=a+(b-a)*(i+1)/steps;for(const [d0,c,lift] of [[-.16,'slateDark',-.05],[-.14,'iron',0]] as const) { kit.material=c;const lo=(x:number)=>c==='iron' ? top(x)-.05 : Y(95.2);kit.quad(p.at(u,lo(u),d0),p.at(v,lo(v),d0),p.at(v,top(v)+lift,d0),p.at(u,top(u)+lift,d0),p.out);kit.quad(p.at(v,lo(v),d0-.02),p.at(u,lo(u),d0-.02),p.at(u,top(u)+lift,d0-.02),p.at(v,top(v)+lift,d0-.02),p.out.clone().negate()); } }
      if(detail<2) { box(p,'iron',[m-.03,m+.03,Y(95.2),top(m),-.15,-.1],...[96.3,96.68,97.02].map(h=>[a,b,Y(h),Y(h+.03),-.15,-.11] as const));const k=detail ? 6 : 16;for(let i=1;i<k;i++) { const u=a+(b-a)*i/k;box(p,'iron',[u-.008,u+.008,Y(95.2),top(u)-.03,-.15,-.12]); } } }}),
  // 1182, nº 9, at the corner of the lane. Grey-brown tiles with yellow fields, the same order round the corner.
  1083512764:h=>{
    const us=[[1.9,3.55],[4.2,5.78],[9.5,11.1],[11.75,13.35]] as const,sills=[5.28,8.13,10.98,13.8],drops=[[.6,.65,1,1],[.65,.6,.5,1],[1,.9,1,.8],[.7,.9,1,1]];
    const side=[[4.5,5.85],[7.35,8.7],[9.65,11.15],[13.05,14.6],[15.2,16.7]] as const;
    return {floors:[4.25,2.86,2.85,2.85,2.29],
      rows:{0:[[...lights(us.slice(0,2),2.4,1.22,[1,.1]),niche(7.82,.52,1.2,3.55,.35),...[10.3,12.55].map(u=>w(u,.78,2.45,3.6,{pane:'plain',grid:[2,1]}))],...sills.map((s,i)=>lights(us,s,1.05,drops[i]))],
        1:[[w(8,.25,2.95,3.5,{pane:'dark'}),w(10.4,.25,2.95,3.5,{pane:'dark'}),...[13.8,15.95].map(u=>w(u,.6,2.85,3.6,{pane:'plain',grid:[2,1]}))],...[5.3,8.15,11,13.85].map((s,i)=>lights(side,s,1.05,drops[(i+1)%4]))]},
      look:{wall:'mosaicTaupe',band:BAND,wide:0},
      draw:({wall,y,detail})=>{ const f=wall(0),g=wall(1);
        tiled(f,y,{us,sills,field:[5.78,9.5],ends:[1.85,13.4],panel:'mosaicStraw',low:4.1,top:14.85,band:[3.6,4.15]},detail);eave(f,h.lidar!.eaves);
        f.kit.material=BAND;face(f,1.85,5.78,y-1,y+3.6,.03,us.slice(0,2).map(([a,b])=>[a,b,y+1.25,y+3.62] as const));
        box(f,'mosaicStraw',...us.slice(0,2).map(([a,b])=>[a,b,y+1.25,y+2.34,0,.012] as const));box(f,'limeCream',...us.slice(0,2).map(([a,b])=>[a-.04,b+.04,y+2.34,y+2.4,0,.1] as const));
        f.kit.material=SPECKLED;face(f,5.78,9.5,y-.3,y+3.6,.012,[[7.3,8.34,y+1.2,y+3.55]]);porch(f,7.3,8.34,y+1.2,y+3.55,.35,[.88,.56,.24].map(t=>y+t),detail);
        under(f,us.slice(2),'mosaicStraw',9.5,13.4,y+.1,y+2.43,y+3.6);
        for(const [a,b] of [[9.52,11.08],[11.77,13.33]] as const) swollen(f,a,b,y+2.4,y+3.6,detail);
        for(const u of [.12,f.l-.1]) pipe(f,'ironGreen',u,y-.6,y+14.7);
        // Along the lane: windows two and two beside the speckled field of the stairs, a blind stretch at the street.
        const ss=[5.3,8.15,11,13.85];
        tiled(g,y,{us:side.slice(2),sills:ss,field:[11.15,13.05],ends:[9.6,16.75],panel:'mosaicStraw',low:4.3,top:14.9,band:[4,4.3]},detail);
        g.kit.material=BAND;face(g,4.45,8.75,y+4.3,y+14.9,.03,side.slice(0,2).flatMap(([a,b])=>ss.map(v=>[a,b,y+v-.98,y+v+1.05] as const)));
        box(g,'mosaicStraw',...side.slice(0,2).flatMap(([a,b])=>ss.map(v=>[a,b,y+v-.98,y+v-.06,0,.012] as const)));box(g,'limeCream',...side.slice(0,2).flatMap(([a,b])=>ss.map(v=>[a-.04,b+.04,y+v-.06,y+v,0,.1] as const)));
        for(const [a,b] of [[13.2,14.4],[15.35,16.55]] as const) rail(g,a,b,y+2.87,y+3.58,.05,detail,'white',.13);
        eave(g,h.lidar!.eaves);pipe(g,'ironGreen',6.05,y+1.5,y+14.7); }};
  },
  // 2646, nº 11. White, three low storeys, green round white sashes, two pieces of the wall go up into small gables.
  670300441:()=>({floors:[2.95,2.95,3.1],
    rows:{0:[[w(2.13,.52,1.15,2.62),w(6,.76,1.15,2.62,{grid:[3,2]}),w(10.5,.5,1.75,2.62),w(14.05,.85,1.75,2.62,{grid:[3,1]})],
        [...[2.15,6.07,10.5].map(u=>w(u,.475,4.32,5.65)),w(14.15,.85,4.32,5.65,{grid:[3,2]})],[...[2.15,6.07,10.5].map(u=>w(u,.475,6.9,7.9)),w(14.15,.85,6.9,7.9,{grid:[3,1]})]],
      5:[[d(.55,.3,2.05,{colour:'white',blind:true}),w(1.75,.47,1.25,2.85),d(4.18,.67,2.85,{colour:'white',y0:.2,raisedEntry:true}),w(6.7,.47,1.25,2.85)],[1.7,4.2,6.7].map(u=>w(u,.47,4.5,5.8)),[w(4.2,.48,7.85,8.8)]],
      1:[[],[w(2.75,.45,4,5.6)],[w(1.1,.45,6.05,8.05)]]},
    look:{wall:'limeOld',band:'ironGreen',wide:.05},
    draw:({wall,y,detail})=>{ const f=wall(0),s=wall(5),n=wall(1),G='ironGreen';
      for(const [q,a] of [[f,-.6],[s,-.6]] as const) { q.kit.material='limeSand';face(q,0,q.l,y+a,y+1.62,.025,q===f ? [[1.55,2.7,y+1.1,y+1.7],[5.19,6.81,y+1.1,y+1.7]] : [[.2,.9,y-.6,y+1.7],[3.46,4.9,y-.6,y+1.7],[1.2,2.3,y+1.2,y+1.7],[6.15,7.25,y+1.2,y+1.7]]); }
      box(f,'limeCream',...[[2.15,.475,4.32],[6.07,.475,4.32],[10.5,.475,4.32],[14.15,.85,4.32],[2.15,.475,6.9],[6.07,.475,6.9],[10.5,.475,6.9],[14.15,.85,6.9]].map(([u,a,h])=>[u-a-.1,u+a+.1,y+h-.14,y+h-.05,0,.1] as const));
      // White bars before the lowest windows.
      for(const [q,u,a,y0,y1] of [[f,2.13,.52,1.15,2.62],[f,6,.76,1.15,2.62],[f,10.5,.5,1.75,2.62],[f,14.05,.85,1.75,2.62],[s,1.75,.47,1.25,2.85],[s,6.7,.47,1.25,2.85],[s,4.18,.67,.2,2.85]] as const) if(detail<2) { rail(q,u-a+.02,u+a-.02,y+y0+.04,y+y1-.04,.07,detail,'white',.48,.012);for(let h=y0+.22;h<y1-.1;h+=.2) box(q,'white',[u-a+.02,u+a-.02,y+h-.012,y+h+.012,.06,.08]); }
      // The eaves stop at the gables: a moulded box of wood, a green edge.
      const edge=(q:Wall,a:number,b:number)=>{ box(q,'limeTan',[a,b,y+8.72,y+8.82,0,.3],[a,b,y+8.82,y+8.94,0,.55]);free(q,G,[a,b,y+8.94,y+9.07,.5,.64]); };
      for(const [a,b] of [[-.1,4.95],[7.2,9.4],[11.62,f.l+.1]] as const) edge(f,a,b);for(const [a,b] of [[0,3.1],[5.3,s.l]] as const) edge(s,a,b);
      for(const [q,u] of [[f,6.07],[f,10.5],[s,4.2]] as const) for(const t of [-1,1]) { const foot:[number,number]=[u+t*1.22,y+8.93],head:[number,number]=[u,y+9.78];coping(q,'limeOld',t<0 ? foot : head,t<0 ? head : foot,.16,-.1,.1);coping(q,'limeCream',t<0 ? [foot[0],foot[1]+.1] : [head[0],head[1]+.1],t<0 ? [head[0],head[1]+.1] : [foot[0],foot[1]+.1],.06,-.14,.16); }
      for(const u of [.3,7.45,16.8]) pipe(f,'white',u,y+.2,y+8.75);
      // A balcony at the corner over the gate.
      balcony(n,.35,2.05,y+6.02,detail,{out:1,slab:.18,stone:'limeOld',iron:'limeCream',high:.95,bars:true}); }}),
  // 8008. The wall with the gates between nº 11 and nº 18, a strip of the plot only, the rest in the open to either side.
  1065112068:()=>({floors:[3],rows:{3:[[{...niche(.66,.43,.15,2.55,.12),walk:'limeSand'}]]},look:{wall:'limeOld',band:'white',wide:0},
    draw:({wall,y,detail})=>{ const f=wall(3),l=f.l,t=-.02;
      const gate=(a:number,b:number,y0:number,y1:number)=>{ box(f,'white',[a,b,y0,y1,-.1,-.05]);if(detail<2) ribs(f,'limeGrey',a,b,y0,y1,.12,-.05,false); };
      gate(.23,1.09,y-.1,y+2.55);
      free(f,'limeOld',[-1.9,-.04,y-.6,y+3.02,-.25,t],[l+.04,l+.5,y-.5,y+3.02,-.25,t]);free(f,'limeCream',[-1.95,l+.55,y+3.02,y+3.1,-.3,.04]);
      box(f,'limeSand',[-1.9,.2,y-.6,y+1,t,.03],[1.12,l+.5,y-.5,y+.95,t,.03]);
      // The gate of two unequal leaves by the corner of nº 11, green posts.
      free(f,'ironGreen',[-3.12,-3.04,y-.9,y+3.06,-.12,.02],[-1.96,-1.88,y-.9,y+3.06,-.12,.02]);free(f,'white',[-3.04,-2.64,y-.5,y+3,-.09,-.04],[-2.62,-1.96,y-.5,y+3,-.09,-.04]);if(detail<2) ribs(f,'limeGrey',-3.04,-1.96,y-.5,y+3,.12,-.04,false);
      // The old wall of the garden up to nº 18.
      free(f,'stoneOld',[l+.5,5.85,y-.4,y+2.75,-.45,.02],[l+.5,5.85,y+2.75,y+2.9,-.3,-.05]);
      if(detail<2) free(f,'white',[-1.9,l+.5,y+3.42,y+3.5,-.2,-.14],[-1.9,-1.82,y+3.1,y+3.42,-.2,-.14],[-.3,-.22,y+3.1,y+3.42,-.2,-.14],[1.3,1.38,y+3.1,y+3.42,-.2,-.14]); }}),
  // 3170, nº 18, at the corner of Rua Dr. António José de Almeida. Worn plaster of about 1900, tall windows in green and white, a bent iron balcony round three lights.
  1312788068:()=>{
    const tall=(u:number,half:number,y0:number,y1:number):Hole=>w(u,half,y0,y1,{transom:true,frame:'white',grid:[2,3]}),main=[4.75,7.5,10.26];
    return {floors:[4.3,4.35],
      rows:{0:[[tall(1.9,.45,1.2,2.97),...main.map(u=>tall(u,.45,1.42,3.35))],[tall(1.9,.45,5.38,7.05),...main.map(u=>tall(u,.45,5.4,7.22))]],1:[[],[]],
        2:[[tall(.69,.5,1.3,3.35),{...niche(2.15,.58,.3,3.21,.16),rise:.14},tall(3.7,.52,1.3,3.35),{...niche(6.75,.53,.2,3.35,.16),surveyedEntry:true,raisedEntry:true}],
          [tall(1.1,.25,4.95,7.2),{...tall(2.22,.5,4.95,7.06),rise:.14},tall(3.31,.24,4.95,7.2),tall(6.72,.47,5.4,7.2)]]},
      look:{wall:'limeFaint',band:'limeCream',wide:.13,frame:'white'},
      draw:({wall,y,detail})=>{ const f=wall(0),c=wall(1),n=wall(2),{kit}=f;
        const green=(q:Wall,u:number,half:number,y0:number,y1:number)=>{ if(detail<2) border(q,u,half,y+y0,y+y1,'doorGreen',.055,-.07);box(q,'doorGreen',[u-half,u+half,y+y1-.62,y+y1-.53,-.07,0]); };
        const head=(q:Wall,u:number,half:number,y1:number)=>box(q,'limeCream',[u-half-.18,u+half+.18,y+y1+.15,y+y1+.22,0,.1],[u-half-.25,u+half+.25,y+y1+.22,y+y1+.3,0,.17]);
        const sill=(q:Wall,u:number,half:number,y0:number)=>box(q,'limeCream',[u-half-.22,u+half+.22,y+y0-.17,y+y0-.04,0,.14]);
        const panel=(q:Wall,u:number,half:number,y0:number)=>{ box(q,'limeBlush',[u-half-.05,u+half+.05,y+y0-.85,y+y0-.2,0,.03]);if(detail<2) border(q,u,half-.1,y+y0-.74,y+y0-.32,'limeCream',.05,.03); };
        for(const [u,y0,y1] of [[1.9,1.2,2.97],[1.9,5.38,7.05]] as const) { green(f,u,.45,y0,y1);sill(f,u,.45,y0); }
        for(const u of main) { green(f,u,.45,1.42,3.35);head(f,u,.45,3.35);sill(f,u,.45,1.42);green(f,u,.45,5.4,7.22);head(f,u,.45,7.22);sill(f,u,.45,5.4);panel(f,u,.45,5.4); }
        for(const u of [.68,3.7]) { green(n,u,.52,1.3,3.35);sill(n,u,.52,1.3); }green(n,6.72,.47,5.4,7.2);sill(n,6.72,.47,5.4);panel(n,6.72,.47,5.4);head(n,6.72,.47,7.2);
        for(const [u,a] of [[1.1,.25],[2.22,.52],[3.3,.25]] as const) green(n,u,a,4.95,7.2);box(n,'limeCream',[.7,3.72,y+7.37,y+7.5,0,.13]);
        // Doors of two leaves under a fan of iron.
        for(const [u,a,y0] of [[2.15,.58,.3],[6.75,.53,.2]] as const) { box(n,'doorGreen',[u-a,u+a,y+y0,y+2.72,-.14,-.08]);kit.material='dark';n.panel(u-a,u+a,y+2.72,y+3.35,-.1);
          if(detail<2) { for(const s of [-1,1]) for(const [p,q] of [[.15,.85],[.98,2.2]] as const) border(n,u+s*a*.5,a*.36,y+y0+p,y+y0+q,'limeDark',.02,-.08);box(n,'doorGreen',[u-.03,u+.03,y+y0,y+2.72,-.08,-.055],[u-a,u+a,y+2.68,y+2.76,-.1,-.04]);rail(n,u-a+.03,u+a-.03,y+2.78,y+3.32,-.07,detail,'doorGreen',.12);if(!detail) for(const s of [-1,0,1]) border(n,u+s*a*.55,.14,y+2.9,y+3.2,'doorGreen',.025,-.06); }
          head(n,u,a,3.35);box(n,'limeCream',[u-a-.1,u+a+.1,y-.5,y+y0,0,.3]); }
        // String course, moulded cornice, downpipes, a grey foot.
        for(const [q,a] of [[f,2.83],[c,0],[n,0]] as const) { box(q,'limeCream',[a,q.l,y+4.22,y+4.34,0,.07],[a,q.l,y+7.86,y+7.94,0,.06],[a,q.l,y+8.2,y+8.34,0,.12],[a,q.l,y+8.34,y+8.56,0,.26]);lip(q,y+8.66,{a:a ? a-.25 : 0,out:.44}); }
        box(f,'limeCream',[0,2.83,y+7.3,y+7.45,0,.14]);lip(f,y+7.55,{a:-.1,b:2.75,out:.4});box(f,'limeTan',[0,f.l,y-1,y+.72,0,.03]);box(c,'limeTan',[0,c.l,y-.6,y+.72,0,.03]);
        kit.material='limeTan';face(n,0,n.l,y-1.2,y+.72,.03,[[1.45,2.85,y-1.2,y+.8],[6.1,7.4,y-1.2,y+.8]]);
        pipe(f,'timberWorn',2.9,y+.5,y+7.9);pipe(c,'limeGrey',.35,y+.4,y+8.2);pipe(n,'limeGrey',.07,y+.3,y+8.2);
        // The balcony: a thick slab of stone that swells before the middle light, the same line in the iron.
        const at=(u:number,v:number)=>spot(n,u,v),line=(out:number):Plan=>[[.2,.02],[.25,out*.55],[.75,out*.72],[1.25,out*.8],[1.7,out*.98],[2.2,out*1.04],[2.7,out*.98],[3.15,out*.8],[3.65,out*.72],[4.15,out*.55],[4.2,.02]].map(([u,v])=>at(u,v)),foot=[.2,.25,.75,1.25,1.7,2.2,2.7,3.15,3.65,4.15,4.2].map(u=>at(u,0));
        kit.material='limeTan';strip(kit,foot,line(.95),y+4.72,y+4.9);strip(kit,foot,line(.82),y+4.6,y+4.72);for(const u of [1.55,2.85]) { slab(n,u-.1,u+.1,y+4.34,y+4.6,0,.46);slab(n,u-.09,u+.09,y+4.14,y+4.34,0,.24); }
        curvedRail(n,line(.9),y+4.9,.98,detail,'iron',.12);if(!detail) { const r=line(.91);kit.material='iron';for(let i=1;i+2<r.length;i++) { const [p,q]=[r[i],r[i+1]],l=Math.hypot(q[0]-p[0],q[1]-p[1]),g=facade(kit,(p[0]+q[0])/2,(p[1]+q[1])/2,(q[1]-p[1])/l,(p[0]-q[0])/l),e=g.out.dot(n.out)<0 ? -.02 : .02;
          for(let j=0;j<10;j++) { const c0=(t:number)=>g.at(Math.cos(t)*.16,y+5.4+Math.sin(t)*.24,e),t=j*Math.PI/5;for(const no of [n.out,n.out.clone().negate()]) { const m=c0(t),o=c0(t+Math.PI/5),up=m.clone();up.y+=.03;const uq=o.clone();uq.y+=.03;kit.quad(m,o,uq,up,no); } } } } }};
  },

  // ---- east side, from the foot of the street
  // 1438, nº 1, on the round corner. White over a foot of rough stone, two balconies round the whole bend, four more on its straight sides.
  893093524:h=>{
    const k=.7,ring=h.outline!,half=.475,rows=(us:readonly number[],drops:readonly (readonly number[])[]):Hole[][]=>[[3.3,4.3],[6.2,7.2],[9.1,10.15]].map(([a,b],i)=>us.map((u,j)=>blind(u,half,a+k,b+k,drops[i][j%drops[i].length])));
    const door=(u:number,y0:number):Hole=>w(u,half,y0+k,y0+2.08+k,{grid:[2,3]});
    const west=rows([2.05,5.85,8.65,12.15],[[.1,.7,.2,.15],[.8,0,0,.3],[1,.3,.6,1]]),south=rows([1.83,5.25,8.1,11.3],[[.2,.15,.1,.6],[.8,0,0,.5],[.9,1,.4,.7]]),W=14.26-.45,lens=[2,4,6].map(e=>Math.hypot(ring[e+1][0]-ring[e][0],ring[e+1][1]-ring[e][1]));
    const swap=(list:Hole[],us:readonly number[],y0:number)=>list.map(o=>us.includes(o.u) ? door(o.u,y0) : o);
    return {floors:[2.25+k,2.87,2.9,4.28],
      rows:{0:[[w(12.35,.65,.55+k,1.6+k,{pane:'plain',grid:[2,1]})],west[0],swap(west[1],[5.85,8.65],5.12),west[2]],
        8:[[1.83,5.25,8.1,11.3].map(u=>w(u-.45,.48,.9+k,1.62+k,{pane:'plain',grid:[2,1]})),south[0].map(o=>({...o,u:o.u-.45})),swap(south[1],[5.25,8.1],5.12).map(o=>({...o,u:o.u-.45})),south[2].map(o=>({...o,u:o.u-.45}))],
        ...Object.fromEntries([2,4,6].map((e,i)=>{ const m=lens[i]/2;return [e,[i===1 ? [d(m,.52,1.8+k,{colour:'ironGreen',blind:true,y0:-.45+k,own:true})] : [w(m,.4,.75+k,1.55+k,{pane:'plain'})],[blind(m,half,3.3+k,4.3+k,i===1 ? .1 : .35)],[door(m,5.12)],[door(m,8.02)]]]; })),
        13:[[],[w(7.65,half,3.3+k,4.27+k,{grid:[2,2]})],[blind(7.65,half,6.2+k,7.2+k,.15)],[blind(7.65,half,9.1+k,10.1+k,.1)]],1:[[],[],[],[]],3:[[],[],[],[]],5:[[],[],[],[]],7:[[],[],[],[]]},
      look:{wall:'limeOld',band:'limeTan',wide:.15},
      draw:({wall,y,detail})=>{ const f=wall(0),s=wall(8),{kit}=f,v=y+k,north=wall(13),mid=ring.reduce<P>((t,p)=>[t[0]+p[0]/ring.length,t[1]+p[1]/ring.length],[0,0]),base=v+2.1,S=ROUGH;
        // The foot of rough stone goes round with the wall, cut out at every opening.
        kit.material=S;face(f,0,f.l,v-2,base,.05,[[11.55,13.15,v+.4,v+1.75]]);face(s,0,s.l,v-2,base,.05,[1.83,5.25,8.1,11.3].map(u=>[u-.45-.48,u-.45+.48,v+.9,v+1.62] as const));
        for(const [i,e] of [2,4,6].entries()) { const q=wall(e),m=q.l/2;kit.material=S;face(q,-.02,q.l+.02,v-2,base,.05,[i===1 ? [m-.7,m+.7,v-2,v+1.98] : [m-.55,m+.55,v+.6,v+1.7]]);
          if(i!==1 && detail<2) { // A lattice of bars set crosswise in a thin frame, a curl at every crossing.
            const [l0,l1,y0,y1]=[m-.45,m+.45,v+.64,v+1.68],mh=(y0+y1)/2,bar=(x:number,h0:number,x1:number,h1:number)=>raked(q,'white',[x,h0],[x1,h1],.02,.1,.12);
            box(q,'white',[l0,l1,y1,y1+.02,.1,.13],[l0,l1,y0,y0+.02,.1,.13],[l0,l0+.02,y0,y1,.1,.13],[l1-.02,l1,y0,y1,.1,.13]);
            bar(l0,mh,m,y1);bar(l0,y0,l1,y1);bar(m,y0,l1,mh);bar(l0,mh,m,y0);bar(l0,y1,l1,y0);bar(m,y1,l1,mh);
            if(!detail) for(const [x,h] of [[m,mh],[(l0+m)/2,(mh+y1)/2],[(m+l1)/2,(mh+y1)/2],[(l0+m)/2,(mh+y0)/2],[(m+l1)/2,(mh+y0)/2]] as const) border(q,x,.05,h-.05,h+.05,'white',.018,.115); }
          if(i===1 && detail<2) { box(q,'dark',[m-.012,m+.012,v-.4,v+1.78,-.1,-.06]);box(q,'limeTan',[m-.72,m+.72,v-.75,v-.45,0,.3],[m-.67,m-.52,v-.45,v+1.95,0,.06],[m+.52,m+.67,v-.45,v+1.95,0,.06],[m-.52,m+.52,v+1.8,v+1.95,0,.06]); } }
        for(const e of [1,3,5,7]) { const q=wall(e);box(q,S,[-.035,q.l+.035,v-2,base,0,.05]); }
        // Straight balconies with two short brackets, the pair round the bend with one under every joint.
        for(const [q,us] of [[f,[5.85,8.65]],[s,[4.8,7.65]]] as const) for(const u of us) balcony(q,u-1.3,u+1.3,v+5.1,detail,{out:.85,slab:.14,stone:'limeCream',iron:'doorGreen',high:.92});
        for(const [q,us] of [[f,[5.85,8.65]],[s,[4.8,7.65]]] as const) corbels(q,us.flatMap(u=>[u-.68,u+.68]),v+4.96,'limeCream',detail);
        const line:P[]=[spot(f,W-.35),...ring.slice(1,9),spot(s,.35)],behind=mid,out=(by:number)=>curved(moved(line,by,behind));
        for(const h0 of [5.1,8]) { kit.material='limeCream';strip(kit,out(.01),out(1),v+h0-.14,v+h0);strip(kit,out(.01),out(.94),v+h0-.2,v+h0-.14);curvedRail(f,[line[0] as [number,number],...out(.95),line[line.length-1] as [number,number]],v+h0,.92,detail,'doorGreen');
          kit.material='limeCream';for(const e of [1,3,5,7]) { const q=wall(e);slab(q,q.l/2-.13,q.l/2+.13,v+h0-.42,v+h0-.2,0,.72);slab(q,q.l/2-.13,q.l/2+.13,v+h0-.62,v+h0-.42,0,.4); } }
        // Small vents of stone under the windows.
        if(detail<2) { for(const u of [3.95,11]) for(const h0 of [5.35,8.25]) box(f,'limeTan',[u-.1,u+.1,v+h0,v+h0+.34,0,.14]);for(const u of [3.1,9.3]) for(const h0 of [5.35,8.25]) box(s,'limeTan',[u-.1,u+.1,v+h0,v+h0+.34,0,.14]); }
        // Cornice and gutter in one line round the house.
        const all:P[]=[spot(north,0),spot(f,0),...ring.slice(1,9),spot(s,s.l)],go=(by:number)=>moved(all,by,behind),top=h.lidar!.eaves;
        kit.material='limeOld';strip(kit,go(0),go(.09),top-1,top-.86);strip(kit,go(0),go(.2),top-.42,top-.25);strip(kit,go(0),go(.45),top-.25,top-.04);kit.material='ironGreen';strip(kit,go(.45),go(.57),top-.1,top+.05);kit.material='tile';strip(kit,go(0),go(.5),top-.03,top+.06);
        for(const [q,u] of [[f,f.l-.12],[s,.14],[f,.1],[s,s.l-.1]] as const) pipe(q,'ironGreen',u,v-.6,top-.3); }};
  },
  // 3261, the store beside the yard. A low front under a thick lip of concrete, two long lights.
  1312303341:()=>({floors:[3.8],rows:{0:[[w(2.09,.49,2.9,3.47,{pane:'plain',grid:[2,1]}),w(4.11,.51,2.9,3.47,{pane:'plain',grid:[2,1]})]]},look:{wall:'limeCream',band:'limeTan',wide:.06},
    draw:({wall,y})=>{ const f=wall(0),l=f.l;
      box(f,ROUGH,[0,l,y-1.5,y+2.06,0,.06]);box(f,'limeTan',[0,l,y+2.06,y+2.18,0,.1]);free(f,'concrete',[-.15,l+.05,y+3.53,y+3.86,-.3,.32]); }}),
  // 2020, nº 8. Grey plaster over a foot of hewn stone, windows in rough stone frames, balconies of iron; the blind end is a wall with windows now.
  560731353:h=>{
    const k=2.9,us=[1.45,4.2,7.03,9.9,12.88],v2=[2.72,5.6,8.55,11.45],drop=[[.5,1,0,.45,0],[.2,0,.6,0,.3],[1,0,.3,0,.2],[.4,1,.2,.9,.6]],rows=v2.map((a,i)=>row(us,a+k,a+1.08+k,drop[i])),B=[4.2,9.9];
    const doorway=(u:number,y0:number)=>w(u,.55,y0+k,y0+2.05+k,{grid:[2,3]}),gu=[2.25,5,7.5,10.1];
    rows[1]=rows[1].map(o=>B.includes(o.u) ? doorway(o.u,4.64) : o);rows[2]=rows[2].map(o=>B.includes(o.u) ? doorway(o.u,7.59) : o);
    return {floors:[2.4+k,2.22,2.95,2.95,3.02],
      rows:{0:[[...[4.35,9.9,12.88].map(u=>shut(u,.55,.1+k,1.12+k)),niche(7.03,.58,2.3,2.24+k,.15)],[...rows[0].filter(o=>o.u!==7.03),niche(7.03,.58,2.84+k,4+k,.12)],rows[1],rows[2],rows[3]],
        1:[[...gu.map(u=>blind(u,.5,2.45,3.65,.3))],gu.map(u=>blind(u,.5,2.42+k,3.5+k,u===2.25 ? 1 : .2)),[doorway(2.25,4.62),w(5,.5,5.3+k,6.4+k),w(7.5,.5,5.3+k,6.4+k),doorway(10.1,4.62)],gu.map((u,i)=>blind(u,.5,8.2+k,9.35+k,i%2 ? .5 : .1)),[...gu.map((u,i)=>blind(u,.5,11.1+k,12.35+k,i ? .3 : .8))]]},
      look:{wall:'limeSmoke',band:'limeTan',wide:.16},
      draw:({wall,y,detail})=>{ const f=wall(0),g=wall(1),v=y+k,l=f.l,D=[6.45,7.61] as const;
        f.kit.material=ROUGH;face(f,0,l,v-2.9,v+1.7,.05,[[3.8,4.9,v+.1,v+1.12],[9.35,10.45,v+.1,v+1.12],[12.33,13.43,v+.1,v+1.12],[D[0]-.2,D[1]+.2,v-2.9,v+1.7]]);
        // The door goes up through the foot of the house: a dark leaf, a head of stone, a light over it.
        box(f,'limeTan',[D[0]-.2,D[0],v-1.2,v+4.15,0,.07],[D[1],D[1]+.2,v-1.2,v+4.15,0,.07],[D[0],D[1],v+2.6,v+2.84,-.1,.07],[D[0],D[1],v+4,v+4.15,-.1,.07]);
        box(f,'slateDark',[D[0],D[1],v-1.2,v+2.62,-.14,-.09],[D[0],D[1],v+2.2,v+2.6,-.14,.005]);f.kit.material='glass';f.panel(D[0],D[1],v+2.84,v+4,-.1);if(detail<2) { box(f,'white',[D[0],D[1],v+2.84,v+2.91,-.1,-.06],[D[0],D[1],v+3.93,v+4,-.1,-.06],[7,7.06,v+2.84,v+4,-.1,-.06],[D[0],D[0]+.06,v+2.84,v+4,-.1,-.06],[D[1]-.06,D[1],v+2.84,v+4,-.1,-.06]);rail(f,D[0]+.1,D[0]+.42,v-.3,v+2.4,-.08,detail,'lead',.11); }
        flats(f,B,[v+4.62,v+7.57],detail);eave(f,h.lidar!.eaves,{out:.75,gutter:'limeDark'});
        // The gable: white, two balconies, a light under the ridge.
        g.kit.material='limeOld';const holes:Box[]=[...gu.map(u=>[u-.5,u+.5,v-.45,v+.75] as const),...gu.flatMap(u=>[[u-.5,u+.5,v+2.42,v+3.5],[u-.5,u+.5,v+8.2,v+9.35],[u-.5,u+.5,v+11.1,v+12.35]] as const),...[2.25,10.1].map(u=>[u-.55,u+.55,v+4.62,v+6.67] as const),...[5,7.5].map(u=>[u-.5,u+.5,v+5.3,v+6.4] as const)];
        face(g,0,g.l,y-.4,v+13.3,.015,holes);light(g,5.25,.5,v+14.15,v+14.8,0,detail,{stone:'limeTan',wide:.1,cross:1});
        for(const [a,b] of [[1.1,3.35],[9.05,11.15]] as const) { balcony(g,a,b,v+4.6,detail,{out:.8,slab:.16,stone:'limeCream',iron:'slateDark',high:.95});corbels(g,[a+.45,b-.45],v+4.44,'limeCream',detail); }
        box(g,'stoneOld',[0,g.l,y-.4,y+.35,0,.05]);pipe(g,'limeGrey',.12,y,v+13.2); }};
  },
  // 1910, nº 12. Its neighbour up the street, half a storey higher, an old brown door.
  1984647074:h=>{
    const us=[2.27,5.24,8.21,11.2,14.18],v2=[3.92,6.88,9.85,12.87],drop=[[1,1,0,0,0],[.1,0,1,0,.4],[.6,0,.5,0,.2],[.3,.9,.1,.6,1]],rows=v2.map((a,i)=>row(us,a,a+1.17,drop[i])),B=[5.24,11.2];
    const doorway=(u:number,y0:number)=>w(u,.55,y0,y0+2.05,{grid:[2,3]});
    rows[1]=rows[1].map(o=>B.includes(o.u) ? doorway(o.u,6) : o);rows[2]=rows[2].map(o=>B.includes(o.u) ? doorway(o.u,8.97) : o);
    return {floors:[3.4,2.55,2.98,2.97,2.73],
      rows:{0:[[w(5.3,.5,1.8,2.5,{pane:'dark'}),...[11.2,14.18].map(u=>shut(u,.55,1.35,2.6)),niche(8.21,.56,.55,3.24,.15)],...rows],
        3:[[],[],[w(11.05,.36,6.45,7.55),w(7.8,.3,7.4,8.1)],[w(7.8,.3,10,10.75)],[w(7.8,.3,12.95,13.6)]]},
      look:{wall:'limeSmoke',band:'limeTan',wide:.15},
      draw:({wall,y,detail})=>{ const f=wall(0),g=wall(3),l=f.l,D=[7.65,8.77] as const;
        f.kit.material=ROUGH;face(f,0,l,y-1.6,y+3,.05,[[4.65,5.95,y+1.65,y+2.65],[10.65,11.75,y+1.35,y+2.6],[13.63,14.73,y+1.35,y+2.6],[D[0]-.18,D[1]+.18,y-1.6,y+3]]);
        box(f,'limeTan',[D[0]-.18,D[0],y+.1,y+3.78,0,.07],[D[1],D[1]+.18,y+.1,y+3.78,0,.07],[D[0]-.18,D[1]+.18,y+3.24,y+3.77,0,.07],[D[0]-.25,D[1]+.25,y-.3,y+.55,0,.25],[D[0]-.25,D[1]+.25,y-.4,y+.2,.25,.56]);
        box(f,'timberWorn',[D[0],D[1],y+.55,y+3.35,-.14,-.09]);if(detail<2) { for(const s of [-1,1]) for(const [p,q] of [[.75,1.5],[1.62,3.1]] as const) border(f,8.21+s*.28,.2,y+p,y+q,'timberDark',.03,-.09);box(f,'timberDark',[8.19,8.23,y+.55,y+3.35,-.09,-.06]);rail(f,4.83,5.77,y+1.83,y+2.47,.04,detail,'iron',.12); }
        flats(f,B,[y+5.98,y+8.95],detail);eave(f,h.lidar!.eaves,{out:.75,gutter:'limeDark'});
        // The end to the villa: small lights of the stairs one over another, one under the ridge.
        light(g,7.8,.3,y+15.25,y+15.9,0,detail,{stone:'limeTan',wide:.09,cross:1});pipe(f,'limeDark',.12,y+2,y+14.3); }};
  },
  // 7560. An old wall with the green gate of a store, pots on the terrace over it.
  2005630399:()=>{ const k=.52;return {floors:[2.35+k],rows:{0:[[{...niche(2.42,1.37,.05,1.85+k,.16),walk:'limeSand'}]]},look:{wall:'limeCream',band:'limeSand',wide:.08},
    draw:({wall,y,detail})=>{ const f=wall(0),v=y+k,l=f.l,a=1.05,b=3.79;
      box(f,'gateGreen',[a,b,v-.9,v+1.85,-.14,-.09]);if(detail<2) { ribs(f,'ironGreen',a,b,v-.3,v+1.8,.11,-.09,false);box(f,'ironGreen',...[a,(a+b)/2-.02,b-.05].map(u=>[u,u+.05,v-.3,v+1.85,-.09,-.05] as const));f.kit.material='dark';for(const u of [1.45,2.05,2.78,3.4]) f.panel(u-.17,u+.17,v+1.38,v+1.65,-.05); }
      free(f,'limeTan',[0,1,v+2.3,v+3.2,-.35,.05],[3.6,l,v+2.3,v+3.3,-.35,.05]);rail(f,1,3.6,v+2.4,v+3.05,-.1,detail,'iron',.14);
      box(f,'limeSand',[0,l,v+2.22,v+2.34,0,.09]);if(detail<2) free(f,'terracotta',[1.5,1.75,v+2.36,v+2.58,-.45,-.22],[2.5,2.78,v+2.36,v+2.6,-.48,-.22]); }}; },
  // 5983. A garage in orange plaster with one storey over it, white bands, a garden and bamboo on the roof.
  3769386:()=>{ const k=.5;return {floors:[2.85+k,2.9],rows:{0:[[{...niche(4.77,1.27,.05,2.35+k,.35),walk:'limeSand'}],[1.765,4.675].map(u=>w(u,1.015,3.95+k,5.45+k,{pane:'plain',grid:[2,1],frame:'slateDark'}))]},look:{wall:'limeOchre',band:'limeOchre',wide:0,frame:'slateDark'},
    draw:({wall,y,detail})=>{ const f=wall(0),e=wall(1),v=y+k,l=f.l,O='limeOchre';
      box(f,'white',[0,l,v+2.75,v+2.9,0,.05]);box(f,O,[.4,2.98,v+3.5,v+3.8,0,.2],[3.35,6.05,v+3.5,v+3.8,0,.2]);
      // The wall goes up before the garden as a breast.
      free(f,O,[0,l,v+5.7,v+6.95,-.22,0]);free(e,O,[0,5.2,v+5.7,v+6.6,-.22,0]);box(f,'white',[0,l,v+6,v+6.2,0,.05]);free(f,'limeApricot',[-.03,l+.03,v+6.95,v+7.03,-.26,.05]);
      garage(f,'slateDark','dark',3.5,6.04,v-.7,v+2.35,detail,.55);if(detail<2) border(f,4.95,.42,v-.4,v+1.95,'dark',.02,-.085);
      // Bamboo over the breast: thin canes that lean out, long leaves hanging from their upper halves.
      const {kit}=f,n=detail>1 ? 12 : detail ? 40 : 120,m=detail>1 ? 3 : detail ? 5 : 12,wide=detail>1 ? .34 : detail ? .2 : .1,both=(p:ReturnType<Wall['at']>,q:ReturnType<Wall['at']>,r:ReturnType<Wall['at']>)=>{ kit.tri(p,q,r,f.out);kit.tri(p,r,q,f.out.clone().negate()); };
      for(let i=0;i<n;i++) { const r=((i*37)%17)/16,q=((i*23)%13)/12,t=((i*29)%19)/18,u=.3+(l-.6)*(i+.5)/n,by=-.4-2.6*q,high=1.1+1.1*r,lean=(t-.5)*.9,at=(k:number,du=0,dy=0,dv=0)=>f.at(u+lean*k*k+du,v+5.75+(1.1+high)*k+dy,by+.5*k*k*(1-q)+dv);
        kit.material='hedge';both(at(0,-.018),at(0,.018),at(1));
        for(let j=0;j<m;j++) { const k=.35+.65*(j+1)/m,side=(i+j)%2 ? 1 : -1,far=(.28+.26*((i*7+j*5)%11)/10)*(detail ? 1.6 : 1);kit.material=(i+j)%3 ? 'bambooLeaf' : 'hedge';both(at(k,0,0),at(k,side*far*.45,wide*.9+.03,.06*side),at(k,side*far,-.1-.1*r,.1*side));both(at(k,0,0),at(k,side*far*.5,-wide,.04),at(k,side*far,-.1-.1*r,.1*side)); } } }}; },
  // 5142. The street wall of the villa, pale coping and dark slats over it, up the street the box of the entrance, the gate and the wall to the corner.
  556391060:()=>({floors:[3.3],rows:{0:[[]]},look:{wall:'limeCream',band:'limeCream',wide:0},
    draw:({wall,y,detail})=>{ const f=wall(0),l=f.l,t=-.02;
      free(f,'limeCream',[-.02,l,y+3.3,y+3.42,-.3,.06]);slats(f,.1,l-.1,y+3.42,y+4.95,-.12,detail);
      // White, with a dark edge, beyond the left end of the plot.
      free(f,'limeOld',[-7.3,0,y-.9,y+4.7,-.35,t],[-.3,.02,y+4.7,y+5.15,-.35,t]);free(f,'slateDark',[-7.34,-.3,y+4.7,y+4.8,-.4,.03]);
      // The gate of slats on its rail, then wall and slats up to the pier of the corner.
      free(f,'slateDark',[-16.9,-7.35,y+.15,y+.3,-.2,-.1],[-16.9,-7.35,y+2.75,y+2.87,-.2,-.1]);slats(f,-16.85,-7.4,y+.2,y+2.9,-.15,detail);
      free(f,'limeCream',[-17.5,-16.9,y-.2,y+4.75,-.35,.35],[-23.75,-23.05,y+.5,y+4.75,.15,.85],[-23.85,-22.95,y+4.75,y+4.9,.05,.95],[-23.55,-22.85,y+.5,y+4.75,-1.55,-.85],[-23.65,-22.75,y+4.75,y+4.9,-1.65,-.75]);
      for(const [p,q] of [[spot(f,-23.1,.6),spot(f,-17.45,.3)],[spot(f,-23.2,-.9),spot(f,-23.4,.2)]] as const) { const w2=along(f,p,q),len=w2.l;
        const band=(m:string,y0:number,y1:number,d0:number,d1:number)=>{ f.kit.material=m;slab(w2,0,len,y0,y1,d0,d1); };band('limeCream',y+.2,y+3.45,-.28,0);band('limeTan',y+3.45,y+3.53,-.32,.04);slats(w2,.08,len-.08,y+3.53,y+4.7,-.13,detail); } }}),
  // 7580. The white end of the villa over its garden: a loggia with a guard of glass, an open frame on the roof.
  1367600575:()=>({floors:[3.2,2.7,2.7,2.55],rows:{0:[[],[w(2.6,.7,3.3,5.5,{pane:'plain',grid:[2,1],frame:'slateDark'})],[w(1.35,.75,6.05,8.2,{pane:'plain',grid:[2,1],frame:'slateDark'})],[w(2.9,.55,8.75,10.7,{pane:'plain',grid:[1,1],frame:'slateDark'})]],
      1:[[],[w(3.2,1.4,3.3,5.5,{pane:'plain',grid:[3,1],frame:'slateDark'})],[w(3.2,1.4,6.05,8.2,{pane:'plain',grid:[3,1],frame:'slateDark'})],[w(3.2,1.1,8.75,10.7,{pane:'plain',grid:[2,1],frame:'slateDark'})]]},look:{wall:'limeOld',band:'limeOld',wide:0,frame:'slateDark'},
    draw:({wall,y})=>{ const f=wall(0),l=f.l;
      box(f,'white',[.2,2.5,y+5.85,y+6.03,0,.95]);f.kit.material='glassFrost';free(f,'glassFrost',[.25,2.45,y+6.05,y+7.05,.88,.92],[.25,.29,y+6.05,y+7.05,0,.88],[2.41,2.45,y+6.05,y+7.05,0,.88]);
      free(f,'slateDark',[-.04,l+.04,y+11.15,y+11.27,-.3,.05]); }}),
};

export const afonsoFronts584Seeds=Object.keys(sheets).map(Number);
/** The openings of a wall are cut from left to right. */
const ordered=(h:House):Sheet|undefined=>{ const s=sheets[h.seed]?.(h);return s && {...s,rows:Object.fromEntries(Object.entries(s.rows).map(([e,list])=>[e,list.map(q=>q && [...q].sort((a,b)=>a.u-b.u))]))}; };
/** The openings as measured, by wall and storey: for the test and for the next hand. */
export const afonsoOpenings584=(h:House):Record<number,(Hole[]|undefined)[]>|undefined=>ordered(h)?.rows;
export const afonso584=(h:House,look:Look):Look=>{
  const own=h.front || !h.lidar ? undefined : ordered(h);
  if(!own) return look;
  return {...dress(h,look,sheet(h,own)),measuredStoreys:true,seam:undefined,parapet:undefined};
};
