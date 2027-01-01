import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress } from './castro479.ts';
import { boards, d, roll, w } from './flores483.ts';
import { face, sheet, type Sheet, type Wall } from './carmo505.ts';

// The fronts of Rua Guerra Junqueiro, first part, 2026: Street View of June 2026, nº 2001 also of January 2023.
// Openings measured on the pictures, metres along the wall from its left end and over the floor of the house.
// See dossiers/today/rua-guerra-junqueiro/parte-1-533.md. Roofs and yards: junqueiro533.ts.

type Box=readonly [number,number,number,number];
/** An opening with nothing of its own in it: what stands at the back of the recess is drawn by the front. */
export const niche=(u:number,half:number,y0:number,y1:number,recess:number):Hole=>({u,half,y0,y1,pane:'dark',own:true,recess});
type Balcony={ out?:number; slab?:number; stone?:string; iron?:string; high?:number; brackets?:readonly number[]; /** a closed front of this instead of iron */ solid?:string; /** bars that run along, not up */ bars?:true; /** turned posts of stone */ stones?:true; /** few bars over a band of crossed ones */ lattice?:true };
/** A bracket of stone that thins towards its foot. */
const bracket=(f:Wall,u:number,y:number,out:number,detail:number,half=.1,tall=.5)=>{
  const {kit}=f,side=f.at(1,0,0).sub(f.at(0,0,0)),p:[number,number][]=[[0,0],[out,0],[out,-.16],[.16,-tall],[0,-tall]];
  if(detail>1) { f.block(u-half,u+half,y-tall*.6,y,0,out*.7);return; }
  for(let i=1;i<4;i++) { const [v,h]=p[i],[w0,g]=p[i+1];kit.quad(f.at(u-half,y+g,w0),f.at(u+half,y+g,w0),f.at(u+half,y+h,v),f.at(u-half,y+h,v),f.at(0,w0-v,h-g).sub(f.at(0,0,0))); }
  for(const s of [-1,1]) for(let i=1;i<4;i++) kit.tri(f.at(u+s*half,y,0),f.at(u+s*half,y+p[i][1],p[i][0]),f.at(u+s*half,y+p[i+1][1],p[i+1][0]),side.clone().multiplyScalar(s));
};
export const balcony=(f:Wall,a:number,b:number,y:number,detail:number,{out=.85,slab=.16,stone='limeAsh',iron='iron',high=.95,brackets=[],solid,bars,stones,lattice}:Balcony={})=>{
  const {kit}=f;kit.material=stone;f.block(a,b,y-slab,y,0,out);
  for(const u of brackets) bracket(f,u,y-slab,out*.85,detail);
  if(solid) {
    kit.material=solid;f.block(a,b,y,y+high,out-.1,out);f.block(a,a+.1,y,y+high,0,out-.1);f.block(b-.1,b,y,y+high,0,out-.1);
    kit.quad(f.at(b-.1,y,out-.1),f.at(a+.1,y,out-.1),f.at(a+.1,y+high,out-.1),f.at(b-.1,y+high,out-.1),f.out.clone().negate());return;
  }
  const post=(u:number,v:number,r:number,y0:number,y1:number)=>f.block(u-r,u+r,y0,y1,v-r,v+r), edge=out-.05;
  if(stones) {
    f.block(a,b,y+high-.12,y+high,out-.2,out);f.block(a,a+.2,y+high-.12,y+high,0,out-.2);f.block(b-.2,b,y+high-.12,y+high,0,out-.2);
    for(const u of [a+.1,b-.1]) post(u,out-.1,.1,y,y+high-.12);
    const n=Math.round((b-a-.4)/(detail ? .5 : .28));
    for(let i=1;i<n;i++) { const u=a+.2+(b-a-.4)*i/n;if(detail) post(u,out-.1,.07,y,y+high-.12);else { post(u,out-.1,.075,y+.08,y+.42);post(u,out-.1,.04,y+.42,y+high-.12);post(u,out-.1,.07,y,y+.08); } }
    for(const u of [a+.1,b-.1]) for(let v=.15;v<out-.25;v+=.3) post(u,v,.055,y,y+high-.12);
    return;
  }
  kit.material=iron;
  const run=(h:number,t:number)=>{ f.block(a,b,h,h+t,edge-.02,edge+.02);f.block(a,a+.03,h,h+t,0,edge);f.block(b-.03,b,h,h+t,0,edge); };
  run(y+high-.04,.045);if(detail>1) { run(y+.45,.03);return; }
  run(y+.07,.03);
  if(bars) { for(const h of [.28,.46,.64]) run(y+h,.022);for(const u of [a+.02,(a+b)/2,b-.02]) post(u,edge,.016,y,y+high);return; }
  if(lattice) {
    run(y+.27,.022);const n=Math.round((b-a)/(detail ? .4 : .2)),t=(b-a)/n,v=edge+.004;
    if(!detail) for(let i=0;i<n;i++) for(const s of [0,1]) { const p=a+(i+s)*t,q=a+(i+1-s)*t;kit.quad(f.at(p-.008,y+.08,v),f.at(p+.008,y+.08,v),f.at(q+.008,y+.28,v),f.at(q-.008,y+.28,v),f.out); }
  }
  const step=lattice ? .4 : detail ? .32 : .135;
  for(let u=a+step;u<b-.03;u+=step) f.block(u-.009,u+.009,y,y+high,edge-.012,edge+.008);
  for(let v=step;v<edge;v+=step) for(const u of [a+.015,b-.015]) f.block(u-.009,u+.009,y,y+high,v-.009,v+.009);
};
/** A window in a wall that stands out before the wall of the house. */
export const light=(f:Wall,u:number,half:number,y0:number,y1:number,by:number,detail:number,{stone,wide=.14,frame='white',drop=0,blind='white',cross=2}:{ stone?:string; wide?:number; frame?:string; drop?:number; blind?:string; cross?:number }={})=>{
  const {kit}=f, low=y1-(y1-y0)*drop;
  if(stone) { kit.material=stone;f.block(u-half-wide,u+half+wide,y1,y1+wide,by,by+.05);f.block(u-half-wide-.05,u+half+wide+.05,y0-.12,y0,by,by+.09);for(const s of [-1,1]) f.block(Math.min(u+s*half,u+s*(half+wide)),Math.max(u+s*half,u+s*(half+wide)),y0,y1,by,by+.05); }
  if(low>y0) { kit.material='glass';f.panel(u-half,u+half,y0,low,by+.012);
    if(detail<2) { kit.material=frame;for(const v of [u-half+.03,u,u+half-.03]) f.block(v-.03,v+.03,y0,low,by+.012,by+.035);for(let i=0;i<=cross;i++) { const h=y0+(low-y0)*i/cross;f.block(u-half,u+half,Math.max(y0,h-.025),Math.min(low,h+.025),by+.012,by+.035); } } }
  if(drop) { kit.material=blind;f.block(u-half,u+half,low,y1,by,by+.04);if(!detail) { kit.material='limeGrey';for(let h=low+.09;h<y1;h+=.09) f.block(u-half,u+half,h,h+.012,by+.04,by+.045); } }
};
export const box=(f:Wall,material:string,...b:readonly (readonly [number,number,number,number,number,number])[])=>{ f.kit.material=material;for(const q of b) f.block(...q); };
/** Blocks that stand free: a garden wall, a parapet, a screen. They have a back. */
export const free=(f:Wall,material:string,...b:readonly (readonly [number,number,number,number,number,number])[])=>{ box(f,material,...b);
  for(const [u,v,y0,y1,d] of b) f.kit.quad(f.at(u,y0,d),f.at(v,y0,d),f.at(v,y1,d),f.at(u,y1,d),f.out.clone().negate()); };
/** The leaves of a wide door without a split in the middle, grooved across. */
export const garage=(f:Wall,colour:string,rib:string,a:number,b:number,y0:number,y1:number,detail:number,step=.28)=>{ box(f,colour,[a,b,y0,y1,-.12,-.085]);if(detail<2) ribs(f,rib,a,b,y0,y1,step,-.085); };
/** A plain light over the leaves of a door, under it a transom; with `bars` two crossed irons before the glass. */
const fan=(f:Wall,u:number,half:number,a:number,b:number,transom:string,detail:number,bars=false)=>{
  f.kit.material='glass';f.panel(u-half+.05,u+half-.05,a,b-.05,-.085);box(f,transom,[u-half,u+half,a-.11,a,-.12,-.05]);
  if(bars && !detail) { f.kit.material='iron';for(const k of [-.5,.5]) for(const s of [-1,1]) { const c=u+k*half,r=half*.45;f.kit.quad(f.at(c-s*r-.01,a+.02,-.075),f.at(c-s*r+.01,a+.02,-.075),f.at(c+s*r+.01,b-.07,-.075),f.at(c+s*r-.01,b-.07,-.075),f.out); } }
};
/** Thin slabs over windows. */
const canopies=(f:Wall,us:readonly number[],half:number,y:number,stone:string)=>box(f,stone,...us.map(u=>[u-half,u+half,y,y+.1,0,.38] as const));
/** The edge of the tiles over a wall, seen from below. */
export const lip=(f:Wall,y:number,{out=.42,a=0,b=f.l}:{ out?:number; a?:number; b?:number }={})=>box(f,'capTile',[a,b,y-.05,y+.07,.02,out]);
/** A strip of tiles or stone laid along a sloping line, and a board splayed under an eave. */
export const raked=(f:Wall,material:string,[a,p]:[number,number],[b,q]:[number,number],t:number,d0:number,d1:number)=>{
  const {kit}=f,up=f.at(0,1,0).sub(f.at(0,0,0)),along=f.at(1,0,0).sub(f.at(0,0,0)),no=(v:typeof up)=>v.clone().negate();kit.material=material;
  kit.quad(f.at(a,p,d1),f.at(b,q,d1),f.at(b,q+t,d1),f.at(a,p+t,d1),f.out);kit.quad(f.at(a,p+t,d0),f.at(b,q+t,d0),f.at(b,q+t,d1),f.at(a,p+t,d1),up);kit.quad(f.at(a,p,d0),f.at(b,q,d0),f.at(b,q,d1),f.at(a,p,d1),no(up));
  for(const [u,y,n] of [[a,p,no(along)],[b,q,along]] as const) kit.quad(f.at(u,y,d0),f.at(u,y,d1),f.at(u,y+t,d1),f.at(u,y+t,d0),n);
};
const splay=(f:Wall,material:string,[a,p]:[number,number],[b,q]:[number,number],rise:number,out:number)=>{
  const {kit}=f,down=f.at(0,-out,rise).sub(f.at(0,0,0)),along=f.at(1,0,0).sub(f.at(0,0,0));kit.material=material;
  kit.quad(f.at(a,p,.005),f.at(b,q,.005),f.at(b,q+rise,out),f.at(a,p+rise,out),down);
  for(const [u,y,n] of [[a,p,along.clone().negate()],[b,q,along]] as const) kit.tri(f.at(u,y,.005),f.at(u,y+rise,.005),f.at(u,y+rise,out),n);
};
/** A raised frame on the plaster. */
export const border=(f:Wall,u:number,half:number,y0:number,y1:number,stone:string,t=.09,by=0)=>box(f,stone,[u-half,u+half,y0,y0+t,by,by+.03],[u-half,u+half,y1-t,y1,by,by+.03],[u-half,u-half+t,y0+t,y1-t,by,by+.03],[u+half-t,u+half,y0+t,y1-t,by,by+.03]);
/** Grooves of a wide door or ribs of a metal wall. */
export const ribs=(f:Wall,material:string,a:number,b:number,y0:number,y1:number,step:number,by:number,across=true)=>{
  f.kit.material=material;if(across) for(let h=y0+step;h<y1-.02;h+=step) f.block(a,b,h-.012,h+.012,by,by+.012);else for(let u=a+step;u<b-.02;u+=step) f.block(u-.015,u+.015,y0,y1,by,by+.03);
};
/** A quatrefoil light in a broad frame of stone. */
const quatrefoil=(f:Wall,u:number,y:number,r:number,wide:number,stone:string,detail:number)=>{
  const n=detail ? 24 : 48, reach=(t:number)=>{ const q=((t+Math.PI/4)%(Math.PI/2)+Math.PI/2)%(Math.PI/2)-Math.PI/4;return .5*Math.cos(q)+Math.sqrt(.34-.25*Math.sin(q)**2); }, at=(i:number,k:number,by:number)=>{ const t=2*Math.PI*i/n;return f.at(u+Math.cos(t)*k*reach(t),y+Math.sin(t)*k*reach(t),by); };
  for(let i=0;i<n;i++) {
    f.kit.material='glass';f.kit.tri(f.at(u,y,.015),at(i,r,.015),at(i+1,r,.015),f.out);
    f.kit.material=stone;f.kit.quad(at(i,r,.07),at(i+1,r,.07),at(i+1,r+wide,.07),at(i,r+wide,.07),f.out);
    f.kit.quad(at(i,r+wide,0),at(i+1,r+wide,0),at(i+1,r+wide,.07),at(i,r+wide,.07),at(i+.5,1,0).sub(f.at(u,y,0)));
  }
  if(!detail) { f.kit.material='white';for(const s of [-.3,.3]) { f.block(u+s*r-.015,u+s*r+.015,y-r*.95,y+r*.95,.015,.035);f.block(u-r*.95,u+r*.95,y+s*r-.015,y+s*r+.015,.015,.035); } }
};
const boxesOf=(rows:readonly (readonly Hole[] | undefined)[],grow=0):Box[]=>rows.flatMap(r=>(r ?? []).map(o=>[o.u-o.half-grow,o.u+o.half+grow,o.y0-grow,o.y1+grow] as const));

const sheets:Record<number,(h:House)=>Sheet>={
  // ---- north side, from the east
  // 2960. Yellow, two balconies one over the other in the middle and a third before the gabled room in the roof.
  1972204004:()=>({floors:[3.95,3.85,4.61],
    rows:{0:[[boards(1.55,.5,2.55,'timberDark'),roll(4.45,.52,1.45,2.75,.22),roll(7.95,.5,1.45,2.75,.22)],
      [w(1.55,.5,5.2,7.05,{grid:[2,3],frame:'doorRed'}),w(4.5,.5,4,7.05,{grid:[2,4],frame:'doorRed'}),w(7.95,.5,5.2,7.05,{grid:[2,3],frame:'doorRed'})],
      [w(1.55,.48,9,10.8,{grid:[2,3]}),w(4.5,.5,7.85,10.8,{grid:[2,4]}),w(7.95,.48,9,10.8,{grid:[2,3]})]],1:[[],[],[]],7:[[],[],[]]},
    look:{wall:'limeButter',band:'limeAsh',wide:.2},
    draw:({wall,y,detail})=>{ const f=wall(0);
      box(f,'limeAsh',[.55,.85,y-.7,y+2.75,0,.09],[2.25,2.55,y-.7,y+2.75,0,.09],[.55,2.55,y+2.75,y+3.02,0,.09],[1.37,1.73,y+2.6,y+3.3,0,.14],[2.55,f.l,y-1.4,y-.05,0,.05]);
      lip(f,y+12.41);canopies(f,[4.45,7.95],.9,y+3.12,'white');canopies(f,[1.55,7.95],.95,y+7.45,'white');
      for(const h of [3.95,7.8]) balcony(f,2.95,6.05,y+h,detail,{brackets:[3.5,5.5]});
      balcony(f,3.25,6.5,y+11.75,detail,{out:.75,brackets:[3.8,5.95]});lip(f,y+13.69,{out:.45,a:2.7,b:7.2});
      box(f,'limeAsh',[4.35,5.4,y+11.78,y+13.3,0,.06]);light(f,4.88,.4,y+11.8,y+13.18,.06,detail); }}),
  // 2126, nº 16, the twin: two balconies side by side on each floor, thin slabs over the outer windows.
  1138593332:()=>({floors:[4.2,3.25,4.79],
    rows:{0:[[roll(2.3,.54,1.55,2.85,.25),roll(5.4,.54,1.6,2.85,.25),roll(8.05,.52,1.6,2.85,.25),d(10.85,.48,2.75,{colour:'doorRed',glazed:true})],
      [roll(2.3,.5,5.4,7,.18),w(5.2,.5,4.22,6.95,{grid:[2,4]}),w(7.7,.5,4.22,6.95,{grid:[2,4]}),roll(10.85,.45,5.4,7,.3)],
      [roll(2.3,.5,9.15,10.6,.95),roll(5.2,.48,7.5,10.5,.3),roll(7.7,.48,7.5,10.5,.3),roll(10.85,.45,9.15,10.6,.95)]],1:[[],[],[]],3:[[],[],[]]},
    look:{wall:'limeButter',band:'limeAsh',wide:.2},
    draw:({wall,y,detail})=>{ const f=wall(0);
      box(f,'limeAsh',[9.95,10.25,y-.5,y+3,0,.09],[11.45,11.75,y-.5,y+3,0,.09],[9.95,11.75,y+2.95,y+3.25,0,.09],[10.68,11.02,y+2.8,y+3.6,0,.14],[0,9.95,y-.9,y+.25,0,.05],[11.75,f.l,y-.9,y+.25,0,.05]);
      lip(f,y+12.24);canopies(f,[2.3],1,y+3.3,'limeGrey');canopies(f,[2.3,10.85],.95,y+7.3,'limeGrey');canopies(f,[2.3,5.2,7.7,10.85],.95,y+11.05,'limeGrey');
      for(const h of [4.2,7.45]) for(const [a,b] of [[3.95,6.43],[6.5,8.98]]) balcony(f,a,b,y+h,detail,{iron:'timber',stone:'limeGrey',brackets:[a+.5,b-.5]}); }}),
  // 3090, nº 7. White: the upper storeys stand out over two garages and the stair between them, closed balconies on the right.
  1209703036:()=>({floors:[2.85,3.1,4.98],
    rows:{0:[[d(2.07,1.32,2.65,{colour:'panelPale',blind:true}),niche(4.8,1,0,2.75,.9),d(7.65,1.45,2.6,{colour:'panelPale',blind:true})],[roll(7.9,.65,3.05,5.1,.5,{own:true})],[roll(7.9,.65,6.15,8.2,.4,{own:true})]],1:[[],[w(3.2,.16,4,5,{pane:'plain',own:true})],[]],3:[[],[],[]]},
    look:{wall:'white',low:'limeAsh',band:'limeAsh',wide:.05},
    draw:({wall,y,detail})=>{ const f=wall(0),{kit}=f,o=.7;
      box(f,'white',[0,5.35,y+2.85,y+10.95,0,o],[5.35,10,y+8.9,y+10.95,0,o]);
      for(const h of [3.05,6.03]) { balcony(f,5.35,10,y+h,detail,{out:o,slab:.22,stone:'white',solid:'white',high:1.2});box(f,'lead',[5.35,10,y+h+1.3,y+h+1.34,o-.07,o-.03]); }
      for(const [a,b] of [[3.45,5.6],[6.65,8.72]]) { light(f,2.68,.93,y+a,y+b,o,detail,{drop:.5,blind:'limeGrey'});box(f,'lead',[1.5,3.85,y+a-.24,y+a-.02,o,o+.22]);if(detail<2) box(f,'lead',...[.15,.33,.51,.69,.87].map(h=>[1.7,3.65,y+a+h,y+a+h+.03,o+.14,o+.17] as const)); }
      box(f,'lead',[1.5,3.8,y+9.28,y+9.48,o,o+.22]);
      box(f,'limeAsh',[0,.75,y-.5,y+2.85,0,o-.05],[3.4,3.82,y-.5,y+2.85,0,o-.05],[5.78,6.2,y-.5,y+2.85,0,o-.05],[9.15,f.l,y-.5,y+2.85,0,o-.05],[3.82,5.78,y-.5,y+.27,0,1.2],[3.82,5.78,y+.27,y+.53,0,.9],[3.82,5.78,y+.53,y+.8,-.88,.6]);
      kit.material='limeAsh';f.panel(3.82,5.78,y+.8,y+2.75,-.87);
      box(f,'doorMaroon',[3.92,4.76,y+.8,y+2.45,-.87,-.82]);kit.material='glassFrost';f.panel(4.84,5.72,y+.8,y+2.45,-.85);if(!detail) { ribs(f,'limeGrey',4.84,5.72,y+.8,y+2.45,.2,-.85);ribs(f,'limeGrey',4.84,5.72,y+.8,y+2.45,.2,-.86,false); }
      if(detail<2) for(const [a,b] of [[.75,3.39],[6.2,9.1]]) { garage(f,'panelPale','limeSmoke',a,b,y-.45,y+2.42,detail);box(f,'graniteDark',[a,b,y+2.42,y+2.64,-.12,-.06]); }
      // A white slab on thin posts over the edge of the terrace, the rail beside it.
      box(f,'white',[.3,6.3,y+12.8,y+13.1,-1,o]);box(f,'lead',...[.6,5.9].map(u=>[u-.05,u+.05,y+10.95,y+12.8,o-.35,o-.25] as const),[0,10,y+11.1,y+11.15,o-.07,o-.02]); }}),
  // 2625, nº 24. A stone ground floor, two rows of steel balconies, the top storey all glass under a flat eave.
  365500336:()=>({floors:[3.95,3.2,3.25,2],
    rows:{0:[[d(1.02,.47,2.9,{colour:'slateDark',blind:true,y0:.84,raisedEntry:true}),w(2.98,.95,2.2,2.87,{frame:'slateDark'}),niche(6,1.05,0,2.95,.7),d(9.86,1.38,2.9,{colour:'white',blind:true})],
      [roll(1.75,.62,4.02,6,.3),roll(4.8,.4,4.02,6,.6),roll(7.15,.4,4.02,6,.45),roll(10.2,.62,4.02,6,1)],
      [roll(1.75,.6,7.22,9,1),roll(4.72,.38,7.22,9,1),roll(7.2,.38,7.22,9,1),roll(10.1,.62,7.22,9,1)],[niche(6.15,5.75,10.5,12.2,.75)]],
      3:[[],[],[],[]],4:[[],[],[],[]],5:[[],[w(1.4,.4,4.3,5.8)],[],[]]},
    look:{wall:'white',low:'limeSmoke',band:'white',wide:.02,frame:'dark'},
    draw:({wall,y,detail})=>{ const f=wall(0),{kit}=f,steel='lead';
      kit.material='glass';f.panel(4.97,7.03,y-.2,y+2.95,-.66);box(f,'slateDark',...[5,5.98,6.98].map(u=>[u-.05,u+.05,y-.2,y+2.95,-.66,-.6] as const),[4.97,7.03,y+2.25,y+2.33,-.66,-.6]);
      kit.material='glass';f.panel(.42,11.88,y+10.5,y+12.2,-.7);box(f,'slateDark',...Array.from({length:13},(_,i)=>[.45+i*.945,.52+i*.945,y+10.5,y+12.2,-.7,-.64] as const),[.42,11.88,y+10.5,y+10.6,-.7,-.64],[.42,11.88,y+12.08,y+12.2,-.7,-.64]);
      box(f,'white',[-.1,f.l+.1,y+12.22,y+12.44,0,.4]);box(f,'limeDark',[.05,2.4,y+10.2,y+10.4,0,.85],[9.5,f.l-.05,y+10.2,y+10.4,0,.85]);
      box(f,steel,[.05,f.l-.05,y+10.86,y+10.9,-.06,-.02]);
      for(const [h,list] of [[3.95,[[.3,2.4],[4.2,5.4],[6.55,7.8],[9.35,11.7]]],[7.15,[[.35,2.4],[4.15,5.3],[6.6,7.8],[9.35,11.6]]]] as const) for(const [a,b] of list) balcony(f,a,b,y+h,detail,{out:.75,slab:.14,stone:'limeGrey',iron:steel,bars:true});
      box(f,'graniteDark',[.02,.12,y-.4,y+10.2,0,.1],[f.l-.12,f.l-.02,y-.6,y+10.2,0,.1]);
      garage(f,'white','limeGrey',8.5,11.22,y-.6,y+2.88,detail,.5);
      // A low wing of the same stone fills the gap to the stair of nº 3522, a terrace on it.
      box(f,'limeSmoke',[-2.5,0,y-.6,y+3.95,-6.5,-.02]);light(f,-1.35,1,y+2.25,y+2.9,-.02,detail,{frame:'slateDark',cross:1});
      box(f,steel,[-2.5,0,y+4.85,y+4.89,-.1,-.06],...[-2.45,-1.25,-.06].map(u=>[u-.02,u+.02,y+3.95,y+4.88,-.1,-.06] as const),...(detail<2 ? [.2,.4,.6].map(h=>[-2.5,0,y+3.95+h,y+3.98+h,-.1,-.07] as const) : [])); }}),
  // 3522, nº 26. Ochre with pale pilasters, green joinery, three balconies under a stepped head.
  // Two more windows of its ground floor in the passage to the west (u 9.55 and 6.05) lie under the ground as drawn.
  598169865:()=>({floors:[3,3.1,2.85,2.35],
    rows:{0:[[w(1.85,.5,.6,2.05),w(4.75,.5,.6,2.05),w(7.8,.5,.6,2.05)],[w(1.75,.5,3.9,5.35),w(4.85,.5,3.05,5.35),w(7.75,.5,3.9,5.35)],[w(1.75,.5,7.2,8.6),w(4.85,.48,6.15,8.6),w(7.75,.5,7.2,8.6)],[w(4.85,.45,8.95,10.85)]],
      1:[[w(4,.5,.7,2.1)],[w(4,.5,3.9,5.3)],[w(4,.5,7.1,8.5)],[]],3:[[w(12.15,.45,.6,2.05)],[w(7.55,.45,3.9,5.35),w(11.95,.42,3.9,5.35)],[w(7.55,.45,7.2,8.6),w(11.95,.42,7.2,8.6)],[]]},
    look:{wall:'limeFaded',band:'limeAsh',wide:.17},
    draw:({wall,y,detail})=>{ const f=wall(0),side=wall(3);
      // The frame in the wall is green, the leaves in it white.
      for(const [u,half,y0,y1] of [[1.85,.5,.6,2.05],[4.75,.5,.6,2.05],[7.8,.5,.6,2.05],[1.75,.5,3.9,5.35],[4.85,.5,3.05,5.35],[7.75,.5,3.9,5.35],[1.75,.5,7.2,8.6],[4.85,.48,6.15,8.6],[7.75,.5,7.2,8.6],[4.85,.45,8.95,10.85]]) border(f,u,half,y+y0,y+y1,'ironGreen',.07,-.06);
      for(const [u,half,y0,y1] of [[12.15,.45,.6,2.05],[7.55,.45,3.9,5.35],[11.95,.42,3.9,5.35],[7.55,.45,7.2,8.6],[11.95,.42,7.2,8.6]]) border(side,u,half,y+y0,y+y1,'ironGreen',.07,-.06);
      box(f,'limeAsh',[0,f.l,y-1.5,y-.12,0,.05]);canopies(f,[1.85,4.75,7.8],.75,y+2.27,'limeAsh');
      box(f,'limeOld',[0,.5,y+2.75,y+11.6,0,.07],[3,3.45,y+2.75,y+11.6,0,.07],[6.15,6.6,y+2.75,y+11.6,0,.07],[f.l-.5,f.l,y+2.75,y+11.6,0,.07]);
      for(const u of [1.75,7.8]) { border(f,u,.55,y+5.85,y+6.85,'limeOld');border(f,u,.7,y+10.1,y+10.85,'limeOld'); }
      // The head of the front: low over the sides, a step up over the middle.
      box(f,'limeFaded',[0,3,y+11,y+11.5,-.3,.03],[6.6,f.l,y+11,y+11.5,-.3,.03],[3,6.6,y+11,y+13.1,-.3,.03]);
      box(f,'limeOld',[-.05,3.05,y+11.4,y+11.62,-.32,.16],[6.55,f.l+.05,y+11.4,y+11.62,-.32,.16],[2.95,6.65,y+13,y+13.3,-.32,.2],[3,3.35,y+11.5,y+13,0,.08],[6.25,6.6,y+11.5,y+13,0,.08]);border(f,4.8,1.1,y+11.55,y+12.7,'limeOld');
      for(const [h,a,b] of [[2.95,3.4,6.35],[6.05,3.5,6.2],[8.8,3.65,6.05]]) balcony(f,a,b,y+h,detail,{iron:'ironGreen',slab:.2,high:.9,brackets:[a+.5,b-.5]}); }}),
  // 7912. Two garages in the street, a terrace on them behind a zigzag parapet, white beams on posts.
  // The ground drawn before it lies up to a metre over the laser of the street: the doors go up with it, under the same terrace.
  1482668708:()=>({floors:[2.42],rows:{0:[[d(1.5,1.05,2.18,{colour:'timberDark',blind:true}),d(3.75,.5,2.18,{colour:'timberDark',blind:true})]],1:[[]],2:[[]],3:[[]]},
    look:{wall:'white',band:'white',wide:.05},
    draw:({wall,y,detail})=>{ const f=wall(0),{kit}=f;
      for(const [a,b,n] of [[.45,2.55,4],[3.25,4.25,1]]) { garage(f,'timberDark','timberWorn',a,b,y-.35,y+2.16,detail,.14);f.kit.material='glassFrost';for(let i=0;i<n;i++) { const u=a+(b-a)*(i+.5)/n;f.panel(u-.1,u+.1,y+1.15,y+2,-.066); } }
      box(f,'white',[0,f.l,y+2.3,y+2.45,-.05,.08],[0,f.l,y+2.96,y+3.05,-.08,.03]);kit.material='white';
      const n=6;for(let i=0;i<n;i++) { const a=i*f.l/n,b=a+f.l/n,m=(a+b)/2;for(const [p,q,s,t] of [[a,2.45,m,2.96],[m,2.96,b,2.45]]) { kit.quad(f.at(p,y+q,-.02),f.at(p+.07,y+q,-.02),f.at(s+.07,y+t,-.02),f.at(s,y+t,-.02),f.out);kit.quad(f.at(p+.07,y+q,-.04),f.at(p,y+q,-.04),f.at(s,y+t,-.04),f.at(s+.07,y+t,-.04),f.out.clone().negate()); } }
      const post=(u:number,v:number)=>f.block(u-.06,u+.06,y+2.42,y+4.5,v-.06,v+.06);for(const v of [-.25,-3.6]) { for(const u of [.1,2.4,f.l-.1]) post(u,v);f.block(0,f.l,y+4.5,y+4.66,v-.06,v+.06); }
      if(detail<2) for(let u=.3;u<f.l;u+=.6) f.block(u-.03,u+.03,y+4.66,y+4.78,-3.8,0); }}),
  // 3432, nº 30. White over a granite terrace with a railing, stone balconies in the middle, red tiles bent over the cornice.
  837172486:()=>({floors:[4.8,3.95,3.46],
    rows:{0:[[w(1.72,.48,2.6,4.2,{frame:'dark'}),w(4,.44,1.55,4.2,{frame:'timberDark'}),w(6.25,.46,2.6,4.2,{frame:'dark'})],[w(1.72,.48,5.9,7.4,{frame:'dark'}),w(4,.46,5.37,7.35,{frame:'dark'}),w(6.2,.46,5.9,7.4,{frame:'dark'})],
      [w(1.72,.45,9.55,11,{frame:'timberDark'}),w(3.97,.46,9.35,11,{frame:'dark'}),w(6.2,.45,9.55,11,{frame:'timberDark'})]],1:[[w(3.7,.42,2.6,4,{frame:'dark'})],[w(3.95,.42,5.7,7.2,{frame:'dark'}),w(5.85,.42,5.7,7.2,{frame:'dark'}),w(8.55,.42,4.82,7,{frame:'timberDark'}),w(10.5,.5,5.6,7,{frame:'dark'})],
      [w(4.1,.42,9.55,11,{frame:'dark'}),w(6.15,.42,9.55,11,{frame:'dark'}),w(8.8,.42,9.55,11,{frame:'dark'})]],5:[[],[],[]]},
    look:{wall:'white',band:'limeOld',wide:.12},
    draw:({wall,y,detail})=>{ const f=wall(0);
      box(f,'limeOld',...[[1.72,4.45],[6.22,4.45],[1.72,7.62],[6.2,7.62],[1.72,11.2],[6.2,11.2]].map(([u,h])=>[u-.72,u+.72,y+h,y+h+.07,0,.13] as const),[0,f.l,y+4.68,y+4.78,0,.06],[0,f.l,y+8.15,y+8.23,0,.05],[0,f.l,y+11.9,y+12.14,0,.25]);lip(f,y+12.2,{out:.5});
      for(const h of [5.37,9.35]) balcony(f,2.8,5.2,y+h,detail,{out:.9,slab:.22,stone:'white',stones:true,brackets:[3.1,4.9]});
      // The wall to the yard of nº 28: three windows in its slope, as the laser has them, and the stair to the side door.
      const g=wall(1);box(g,'limeOld',[0,g.l,y+8.15,y+8.23,0,.05],[0,g.l,y+11.9,y+12.14,0,.25]);lip(g,y+12.2,{out:.5});
      for(const u of [4.5,7.5,10.5]) { box(g,'brickRed',[u-.55,u+.55,y+12.55,y+13.75,-.7,-.02]);light(g,u,.42,y+12.65,y+13.6,-.02,detail,{frame:'timberDark'}); }
      for(let i=0;i<14;i++) { const u=4.2+i*.25,top=y+2.38+i*.18;box(g,'limeAsh',[u,u+.25,y+1.6,top-.05,.02,1.1]);box(g,'graniteDark',[u-.03,u+.25,top-.05,top,.02,1.1]); }
      box(g,'limeAsh',[7.7,11.6,y+1.6,y+4.75,.02,1.3]);
      if(detail<2) { for(let i=0;i<14;i+=detail ? 4 : 2) { const u=4.3+i*.25,top=y+2.38+i*.18;box(g,'iron',[u-.012,u+.012,top,top+.92,1.02,1.05]); }box(g,'iron',[7.7,11.6,y+5.62,y+5.66,1.2,1.24]);for(let u=7.75;u<11.6;u+=detail ? .8 : .3) box(g,'iron',[u-.01,u+.01,y+4.75,y+5.62,1.21,1.23]); }
      for(let i=0;i<14;i++) { const u=4.2+i*.25,top=y+3.28+i*.18;box(g,'iron',[u,u+.25,top,top+.19,1.02,1.05]); }
      // The two windows in the slope, the terrace before the house and its railing.
      for(const u of [2.5,5.5]) { box(f,'brickRed',[u-.55,u+.55,y+12.55,y+13.75,-.7,-.02]);light(f,u,.42,y+12.65,y+13.6,-.02,detail,{frame:'timberDark'}); }
      box(f,'graniteRose',[-1.05,8,y+.45,y+1.32,0,1]);box(f,'limeGrey',[-1.07,8.02,y-1,y+.45,0,1.02]);box(f,'limeAsh',[-1.08,8.03,y+1.32,y+1.42,0,1.04],[3.3,4.75,y+1.42,y+1.55,0,.4],...[-1,3.05,5,7.85].map(u=>[u-.13,u+.13,y+1.42,y+2.5,.78,1.02] as const));
      box(f,'iron',[-1,7.9,y+2.3,y+2.34,.88,.92],[-1,7.9,y+1.52,y+1.55,.88,.92]);if(detail<2) { f.kit.material='iron';for(let u=-.85;u<7.8;u+=detail ? .4 : .15) f.block(u-.01,u+.01,y+1.42,y+2.34,.89,.91); } }}),
  // 8400. The store behind those railings, a plain door.
  2062396605:()=>({floors:[2.2],rows:{0:[[boards(1.35,.42,1.95,'ironGreen')]],1:[[]],2:[[]],3:[[]]},look:{wall:'white',band:'white',wide:.05}}),
  // 4305. In the depth of its yard: only the upper floor shows over the gate, in patterned tiles framed in ochre.
  713441139:()=>({floors:[3.2,2.93],rows:{0:[undefined,[w(2.1,.42,4.1,5.5,{frame:'timberDark'}),w(4.7,.42,4.1,5.5,{frame:'timberDark'})]]},
    look:{wall:'limeFaded',band:'limeFaded',wide:.14},
    draw:({wall,y})=>{ const f=wall(0);f.kit.material='limeMint';face(f,.3,f.l-.3,y+3.3,y+5.85,.02,[[1.52,2.68,y+3.95,y+5.65],[4.12,5.28,y+3.95,y+5.65]]);box(f,'limeFaded',[0,f.l,y+5.85,y+6.1,0,.16]); }}),
  // 3269, nº 40. Blue and white: coupled windows, two quatrefoils over the doors, a modillion cornice, a new storey behind it.
  1648497120:()=>{ const rows=[[w(1.2,.43,2.35,4.05,{grid:[2,3]}),w(2.4,.43,2.35,4.05,{grid:[2,3]}),boards(4.28,.52,4.05,'doorGreen'),w(6.19,.52,2.4,4.05,{grid:[2,3]}),boards(8,.44,4.05,'doorGreen')],
      [w(1.17,.44,5.9,7.45,{grid:[2,3]}),w(2.42,.44,5.9,7.45,{grid:[2,3]}),w(6.19,.44,5.9,7.45,{grid:[2,3]})],
      [w(1.12,.44,8.75,11.1,{grid:[2,4]}),w(2.37,.44,8.75,11.1,{grid:[2,4]}),...[4.33,6.18,8.05].map(u=>w(u,.43,9.6,11.05,{grid:[2,3]}))]];
    return {floors:[5.1,3.55,3.63],rows:{0:rows,1:[[],[],[]],4:[[],[],[]]},
      look:{wall:'limeLagoon',band:'white',wide:.15},
      draw:({wall,y,detail})=>{ const f=wall(0),{kit}=f;
        const flank=(k:number)=>{ const s=wall(k);kit.material='white';s.block(0,s.l,y-1,y+12.1,0,.02); };flank(1);flank(4);
        kit.material='limeAsh';face(f,0,f.l,y-.8,y+1.55,.05,[[3.6,4.95,y-1,y+5],[7.42,8.58,y-1,y+5]]);
        box(f,'white',[.5,3.1,y+4.55,y+5.45,0,.03],[3.5,5.05,y+4.2,y+5.5,0,.06],[7.3,8.7,y+4.2,y+5.5,0,.06],[0,f.l,y+5.6,y+5.8,0,.1],[.5,3.1,y+7.6,y+7.72,0,.12]);
        if(detail<2) for(const [a,b] of [[3.05,3.6],[4.95,5.6],[6.8,7.42]]) { kit.material='white';for(let u=a+.06;u<b-.04;u+=.13) f.block(u-.035,u+.035,y+1.6,y+2.3,0,.06); }
        for(const [u,half] of [[4.28,.52],[8,.44]]) fan(f,u,half,y+3.4,y+4.05,'doorGreen',detail);
        for(const u of [4.28,8.2]) quatrefoil(f,u,y+6.45,.42,.2,'white',detail);
        // The long white field of the three windows on the right and the brackets of the cornice.
        kit.material='white';face(f,3.75,8.65,y+9.45,y+11.25,.035,boxesOf([rows[2].slice(2)]).map(([a,b,c,e])=>[a,b,y+c,y+e] as const));box(f,'white',[3.65,8.75,y+9.3,y+9.45,0,.14],[0,f.l,y+11.5,y+11.66,0,.12],[0,f.l,y+11.86,y+12.05,0,.38]);
        if(detail<2) { kit.material='white';for(let u=.15;u<f.l;u+=detail ? .76 : .38) f.block(u-.06,u+.06,y+11.66,y+11.86,0,.3); }
        balcony(f,.05,3.3,y+8.65,detail,{out:.8,slab:.18,stone:'white',solid:'white',high:.55,brackets:[.6,1.7,2.8]});box(f,'ironGreen',...[.72,.9].map(h=>[.05,3.3,y+8.65+h,y+8.69+h,.73,.77] as const),...[.1,1.7,3.25].map(u=>[u-.02,u+.02,y+9.2,y+9.58,.73,.77] as const));
        // The storey put on between 2024 and 2026, back from the cornice.
        box(f,'limeLagoon',[.15,f.l-.1,y+12.2,y+14.75,-.8,-.56]);box(f,'lead',[.05,f.l,y+14.75,y+14.95,-.9,-.42]);for(const u of [1.9,7.3]) light(f,u,.6,y+13.35,y+14.35,-.56,detail,{stone:'white',wide:.1}); }}; },
  // 2001. Two houses under one roof: the yellow one of two storeys with a French window in its middle, and the white one with wine-red joinery on the corner of the yard.
  276965058:()=>{ const west=[2.35,5.05,7.85],east=[12.45,14.7,17], red={} as const, old={} as const;
    const rows=[[...west.map(u=>w(u,.46,1.97,3.55,old)),...east.map(u=>w(u,.46,2.75,4.3,red))],[w(west[0],.46,5.4,6.95,old),w(west[1],.46,4.62,7,old),w(west[2],.46,5.4,6.95,old),w(east[0],.46,5.9,7.5,red),w(east[1],.46,5.15,7.5,red),w(east[2],.46,5.9,7.5,red)]];
    return {floors:[4.6,4.5],rows:{0:rows,1:[[w(1.75,.5,2.9,4.25,red),boards(3.75,.48,4.15,'wine',{y0:1.95,raisedEntry:true}),boards(9,.45,4.25,'timberDark',{y0:2.6,raisedEntry:true})],[w(1.95,.5,5.75,7.45,red),w(4.6,.5,5.85,7.55,red),w(6.9,.45,4.7,6.2,red),w(9.1,.45,6.4,7.9,red)]],3:[[],[w(8.6,.35,5.8,6.9)]]},
      look:{wall:'white',band:'limeAsh',wide:.17},
      draw:({wall,y,detail})=>{ const f=wall(0),{kit}=f,mid=10.35,cut=boxesOf(rows,.17).map(([a,b,c,e])=>[a,b,y+c,y+e] as const);
        kit.material='limeHoney';face(f,.3,mid,y-.9,y+9.05,.02,cut);{ const g=wall(3);face(g,0,g.l,y-.9,y+9.05,.02,[[8.1,9.1,y+5.65,y+7.05]]); }
        rows.forEach(row=>row.forEach(o=>border(f,o.u,o.half,y+o.y0,y+o.y1,'wine',.05,-.06)));
        box(f,'limeAsh',[0,.3,y-.3,y+8.55,0,.07],[mid-.12,mid+.12,y-.3,y+8.55,0,.06],[0,mid,y+4.3,y+4.5,0,.08],[0,mid,y+8.55,y+8.7,0,.08],[0,mid,y+8.88,y+9.08,0,.25]);
        box(f,'white',[mid,f.l,y+4.62,y+4.72,0,.05],[mid,f.l,y+8.75,y+9.05,0,.2]);lip(f,y+9.12,{out:.36});
        for(const [u,foot] of [[west[1],4.62],[east[1],5.15]]) { box(f,'iron',[u-.5,u+.5,y+foot+.9,y+foot+.94,.04,.08],[u-.5,u+.5,y+foot+.06,y+foot+.09,.04,.07]);
          if(detail<2) { kit.material='iron';for(let v=u-.44;v<=u+.45;v+=detail ? .22 : .11) f.block(v-.01,v+.01,y+foot,y+foot+.92,.05,.07); } }
        // Lights of the dormers: old timber over the yellow house, red boards over the white one.
        for(const [u,m] of [[4.55,'timberWorn'],[7.2,'timberWorn'],[11.1,'brickRed'],[16.5,'brickRed']] as const) { box(f,m,[u-.84,u+.84,y+9.1,y+10.66,-.26,-.22]);light(f,u,.42,y+9.5,y+10.45,-.22,detail,{stone:m,wide:.1}); }
        // Small windows high in the gable over the yard, steps up to its two doors.
        const g=wall(1);light(g,5,.45,y+9.35,y+10.75,.01,detail,{stone:'limeAsh',frame:'wine'});light(g,2.3,.24,y+9.2,y+9.9,.01,detail,{stone:'limeAsh',wide:.08,frame:'wine',cross:1});
        for(const [u,top] of [[3.75,1.95],[9,2.6]]) box(g,'limeAsh',...[0,1,2,3].map(i=>[u-.65,u+.65,y-.3,y+top-i*.17,i*.28,(i+1)*.28+.001] as const));
        box(f,'graniteDark',[f.l-.12,f.l-.02,y-.2,y+8.8,0,.1]); }}; },
  // 841, nº 48. Black and white mosaic between white bands, brown balconies, a way through to the yard between round pillars.
  1800658007:()=>{ const pairs=[2.1,3.7], far=[20.35,22.2], mid=[8.6,14.5];
    const rows=(y0:number,y1:number):Hole[]=>[...pairs,...mid,...far].map((u,i)=>roll(u,.58,y0,y1,[.35,.3,.45,.2,.75,.5][i])), by=(a:Hole,b:Hole)=>a.u-b.u;
    return {floors:[3,3.05,3.1,3.59],
      rows:{0:[[...[2.15,3.7].map(u=>roll(u,.6,1.15,2.3,.98)),roll(6.05,.9,1.15,2.3,.98),niche(9.05,.8,0,2.68,1),niche(11.25,1.1,0,2.68,1.2),niche(13.35,.8,0,2.68,1),roll(16.9,.95,1.1,2.28,.98),roll(20.35,.6,1.1,2.28,.98),roll(22.2,.75,1.1,2.28,.98)],
        [...rows(3.25,5.3),roll(6.2,.72,3.1,5.25,.6),roll(11.55,.8,4.2,5.3,.35),roll(16.95,.72,3.1,5.25,.5)].sort(by),[...rows(6.3,8.25),roll(6.2,.72,6.15,8.2,.5),roll(11.55,.8,7.25,8.3,.75),roll(16.95,.72,6.15,8.2,.4)].sort(by),
        [...rows(9.42,11.4),roll(6.2,.72,9.25,11.3,.8),roll(11.55,.8,10.35,11.4,.9),roll(16.95,.72,9.25,11.3,.7)].sort(by),[]],3:[[],[],[],[],[]]},
      look:{wall:'mosaicGrey',band:'mosaicGrey',wide:.02,frame:'timberDark'},
      draw:({wall,y,detail})=>{ const f=wall(0),{kit}=f;
        box(f,'white',[0,f.l,y+2.75,y+3.22,0,.12],[0,f.l,y+5.88,y+6.28,0,.1],[0,f.l,y+8.95,y+9.4,0,.1],[0,f.l,y+12.05,y+12.74,0,.1]);
        for(const h of [3.05,6.1,9.2]) { for(const [a,b] of [[4.65,7.85],[15.25,18.6]]) balcony(f,a,b,y+h,detail,{out:1.15,slab:.22,stone:'limeGrey',solid:'brickPale',high:1});
          if(detail<2) for(const u of [...pairs,...mid,...far]) { box(f,'iron',[u-.72,u+.72,y+h+1.05,y+h+1.09,.13,.17],[u-.72,u+.72,y+h+.14,y+h+.17,.13,.16]);kit.material='iron';for(let v=u-.7;v<u+.71;v+=detail ? .35 : .14) f.block(v-.009,v+.009,y+h+.05,y+h+1.08,.135,.155); } }
        // Glazed doors on both sides of the way, green-black frames, pillars before them.
        for(const u of [9.05,13.35]) { kit.material='glass';f.panel(u-.78,u+.78,y-.2,y+2.68,-.95);box(f,'doorGreen',...[-.74,0,.74].map(s=>[u+s-.04,u+s+.04,y-.2,y+2.68,-.95,-.9] as const),[u-.78,u+.78,y+.35,y+.45,-.95,-.9],[u-.78,u+.78,y+2.05,y+2.15,-.95,-.9],[u-.78,u+.78,y-.2,y+.1,-.95,-.9]); }
        for(const u of [10.02,12.48]) { const n=detail ? 8 : 16,r=.2,at=(i:number,h:number)=>f.at(u+Math.cos(2*Math.PI*i/n)*r,h,-.02+Math.sin(2*Math.PI*i/n)*r);kit.material='limeAsh';for(let i=0;i<n;i++) kit.quad(at(i,y-.4),at(i+1,y-.4),at(i+1,y+2.76),at(i,y+2.76),at(i+.5,0).sub(f.at(u,0,-.02))); }
        // The storey that stands back: two rooms with windows over the last band.
        for(const [a,b] of [[4,11.2],[14.9,21.9]]) { kit.material='glass';f.panel(a+.3,b-.3,y+13,y+14,-.04);box(f,'white',...Array.from({length:Math.round(b-a)},(_,i)=>[a+.3+i*(b-a-.6)/Math.round(b-a-1)-.03,a+.3+i*(b-a-.6)/Math.round(b-a-1)+.03,y+13,y+14,-.04,0] as const)); }
        box(f,'graniteDark',...[.25,7.95,15.05,f.l-.25].map(u=>[u-.06,u+.06,y-.3,y+12.5,.1,.22] as const)); }}; },
  // 1308, nº 41. Cream, the same on both hands: two broad bays hung over the street, a round shaft over the door, wrought grilles.
  101112181:()=>{ const c=10.3, bays=[[.75,6.95],[13.65,19.85]] as const, pair=[[2.55,5.15],[15.45,18.05]] as const;
    const mid=(y0:number,y1:number)=>[8.35,12.25].map(u=>roll(u,.66,y0,y1,.45));
    return {floors:[4,3.5,3.74],
      rows:{0:[[...pair[0].map(u=>w(u,.66,1.75,3.1,{grid:[2,5],own:true})),w(8.15,.4,1.75,3.12,{grid:[2,4]}),d(c,.52,2.9,{colour:'timberDark',glazed:true}),w(12.45,.4,1.75,3.12,{grid:[2,4]}),...pair[1].map(u=>w(u,.66,1.75,3.1,{grid:[2,5],own:true}))],mid(5.2,6.75),mid(8.5,10)],1:[[],[w(3,.3,5.4,6.2),w(8,.3,5.4,6.2)],[w(3,.3,8.9,9.7),w(8,.3,8.9,9.7)]],7:[[],[],[]]},
      look:{wall:'limeButter',low:'limeButter',band:'limeAsh',wide:.1,frame:'limeFaint'},
      draw:({wall,y,detail})=>{ const f=wall(0),{kit}=f,by=.5;
        kit.material='limeAsh';face(f,0,f.l,y-.6,y+1.35,.05,[[c-.8,c+.8,y-1,y+4]]);
        bays.forEach(([a,b],i)=>{
          box(f,'limeButter',[a,b,y+4,y+11.24,0,by]);box(f,'limeAsh',[a-.06,b+.06,y+3.9,y+4.14,0,by+.1],[a-.12,b+.12,y+11.1,y+11.42,0,by+.2]);
          for(const [y0,y1,drop] of [[5.55,7.05,[0,.6]],[9.05,10.5,[1,.75]]] as const) { const [p,q]=pair[i];
            kit.material='limeAsh';f.block(p-1,q+1,y+y0-.3,y+y1+.22,by,by+.05);pair[i].forEach((u,k)=>light(f,u,.72,y+y0,y+y1,by+.05,detail,{frame:'limeFaint',drop:drop[i ? 1-k : k],blind:'limeFaint',cross:5})); }
          // The low pair in one broad frame with a shaped head and apron.
          const [p,q]=pair[i];kit.material='limeAsh';face(f,p-1.1,q+1.1,y+1.45,y+3.5,.07,pair[i].map(u=>[u-.66,u+.66,y+1.75,y+3.1] as const));f.block((p+q)/2-.45,(p+q)/2+.45,y+3.5,y+3.68,0,.07);f.block((p+q)/2-.22,(p+q)/2+.22,y+3.68,y+3.8,0,.07);box(f,'limeOld',[p-1.15,q+1.15,y+1.38,y+1.5,0,.14]);
        });
        box(f,'limeAsh',[bays[0][1],bays[1][0],y+4.42,y+4.9,0,.14],[bays[0][1],bays[1][0],y+7.75,y+8.2,0,.14],[bays[0][1],bays[1][0],y+11.05,y+11.35,0,.22],[c-.82,c-.55,y-.5,y+3.1,0,.14],[c+.55,c+.82,y-.5,y+3.1,0,.14],[c-.82,c+.82,y+3.02,y+3.35,0,.16]);
        // The shaft: half a pillar from over the door to above the cornice, a ball under it.
        const n=detail ? 6 : 12,r=.34,at=(i:number,h:number,k=1)=>f.at(c-Math.cos(Math.PI*i/n)*r*k,h,.1+Math.sin(Math.PI*i/n)*r*k);kit.material='limeAsh';
        for(let i=0;i<n;i++) { const o=at(i+.5,0).sub(f.at(c,0,.1));kit.quad(at(i,y+3.95),at(i+1,y+3.95),at(i+1,y+11.75),at(i,y+11.75),o);
          for(let j=0;j<4;j++) { const a=Math.PI/2*j/4,b=Math.PI/2*(j+1)/4;kit.quad(at(i,y+3.95-Math.sin(b)*r*.9,Math.cos(b)),at(i+1,y+3.95-Math.sin(b)*r*.9,Math.cos(b)),at(i+1,y+3.95-Math.sin(a)*r*.9,Math.cos(a)),at(i,y+3.95-Math.sin(a)*r*.9,Math.cos(a)),o);
            kit.quad(at(i,y+11.75+Math.sin(a)*r*.8,Math.cos(a)),at(i+1,y+11.75+Math.sin(a)*r*.8,Math.cos(a)),at(i+1,y+11.75+Math.sin(b)*r*.8,Math.cos(b)),at(i,y+11.75+Math.sin(b)*r*.8,Math.cos(b)),o); } }
        for(const h of [4.3,4.95,8.25]) box(f,'limeOld',[c-.4,c+.4,y+h,y+h+.1,0,.48]);
        // Bellied grilles over the two small windows, low irons along the ledges.
        for(const u of [8.15,12.45]) grille(f,u,y+1.62,y+3.3,detail);
        if(detail<2) { kit.material='iron';for(const [a,b] of [[bays[0][1]+.1,c-.45],[c+.45,bays[1][0]-.1]]) for(const h of [4.95,8.25]) { f.block(a,b,y+h+.2,y+h+.23,.08,.11);for(let u=a+.15;u<b;u+=.45) f.block(u-.012,u+.012,y+h,y+h+(Math.abs(u-(a+b)/2)<.35 ? .42 : .22),.085,.105); } } }}; },

  // ---- south side, from the west
  // 3722, nº 37. One low storey: two windows and a red door under shells of stone, rough base, heavy cornice.
  1955635780:()=>({floors:[4.75],rows:{0:[[roll(2.6,.52,2.2,3.85,.5),boards(4.95,.45,3.8,'doorMaroon'),roll(7,.52,2.2,3.85,.55)]],1:[[]],5:[[]]},
    look:{wall:'white',band:'limeTan',wide:.18},
    draw:({wall,y,detail})=>{ const f=wall(0);f.kit.material='limeGrey';face(f,0,f.l,y-.8,y+1.28,.05,[[4.32,5.58,y-1,y+4]]);box(f,'limeTan',[f.l-.35,f.l,y-.3,y+4.3,0,.06],[0,f.l,y+4.3,y+4.45,0,.1],[0,f.l,y+4.45,y+4.62,0,.24],[0,f.l,y+4.62,y+4.74,0,.38]);
      fan(f,4.95,.45,y+3.2,y+3.8,'doorMaroon',detail);
      for(const u of [2.6,7]) box(f,'limeTan',[u-.82,u+.82,y+1.98,y+2.16,0,.12]);for(const u of [2.6,4.95,7]) shell(f,u,y+4.03,detail); }}),
  // 2495, nº 31-35. A screen of squares in dark steel between two columns of tall windows, white shutters on the shops, the end set back in steps.
  1589038525:()=>({floors:[2.6,2.85,3.18],
    rows:{0:[[d(1.55,.65,2.25,{colour:'white',blind:true}),d(4.95,1.25,2.28,{colour:'white',blind:true}),d(8.2,1.4,2.28,{colour:'white',blind:true})],[roll(2.5,.52,2.85,4.85,.5),roll(7.7,.52,2.85,4.85,.95)],[roll(2.5,.52,5.6,7.35,.3),roll(7.7,.52,5.6,7.35,.6)]],
      1:[[],[],[]],4:[[],[w(.75,.35,3.2,4.7)],[w(.75,.35,5.9,7.3)]],5:[[],[],[]],6:[[d(.47,.33,2.3,{colour:'white',glazed:true,own:true})],[roll(.47,.32,2.85,4.7,.5,{own:true})],[roll(.47,.32,5.65,7.3,.5,{own:true})]],7:[[],[w(1.8,.28,3.4,4.35)],[w(1.8,.28,6.2,7.15)]]},
    look:{wall:'limeMint',band:'limeAsh',wide:.16},
    draw:({wall,y,detail})=>{ const f=wall(0),{kit}=f,a=3.75,b=6.45,y0=y+2.78,y1=y+7.35;
      box(f,'limeAsh',[a-.2,b+.2,y0-.14,y0,0,.1],[a-.2,a,y0,y1+.15,0,.08],[b,b+.2,y0,y1+.15,0,.08],[a,b,y1,y1+.15,0,.08],[0,f.l,y+2.33,y+2.42,0,.05]);
      kit.material='glassFrost';f.panel(a,b,y0,y1,.02);kit.material='doorGreen';const nu=5,nv=8;if(detail<2) { for(let i=0;i<=nu;i++) { const u=a+(b-a)*i/nu;f.block(u-.045,u+.045,y0,y1,.02,.09); } for(let j=0;j<=nv;j++) { const h=y0+(y1-y0)*j/nv;f.block(a,b,h-.045,h+.045,.02,.09); } }
      for(const [u,h] of [[2.5,2.85],[7.7,2.85],[2.5,5.6],[7.7,5.6]]) { box(f,'graniteDark',[u-.5,u+.5,y+h+.92,y+h+.97,.02,.06],[u-.5,u+.5,y+h+.06,y+h+.1,.02,.06]);if(detail<2) { kit.material='graniteDark';for(const s of [-1,1]) kit.quad(f.at(u-s*.49-.012,y+h+.1,.05),f.at(u-s*.49+.012,y+h+.1,.05),f.at(u+s*.49+.012,y+h+.92,.05),f.at(u+s*.49-.012,y+h+.92,.05),f.out); } }
      for(const [p,q,c] of [[.9,2.2,2],[3.7,6.2,3],[6.8,9.6,3]]) { garage(f,'white','white',p,q,y-.3,y+2.24,2);if(detail<2) box(f,'limeGrey',...Array.from({length:c-1},(_,i)=>[p+(q-p)*(i+1)/c-.012,p+(q-p)*(i+1)/c+.012,y-.3,y+2.24,-.085,-.08] as const)); }
      for(const k of [0,7,6,5,4]) { const s=wall(k);box(s,'limeAsh',[k ? 0 : -.1,s.l+(k===7 ? .1 : 0),y+8.05,y+8.25,0,.12],[k ? 0 : -.1,s.l+(k===7 ? .1 : 0),y+8.25,y+8.65,0,.32]); } }}),
  // 3221, nº 29. Raspberry plaster, white frames, two closed balconies in the middle, a tall light of the stair to the yard.
  1366669671:()=>({floors:[4.6,3.15,3.2],
    rows:{0:[[2.27,5.02,7.75].map(u=>roll(u,.6,1.98,3.62,1)),[w(2.35,.49,5.5,6.74,{grid:[2,3]}),w(5.03,.6,4.65,6.85,{grid:[2,4]}),w(7.72,.49,5.5,6.74,{grid:[2,3]})],[w(2.4,.49,8.82,10.04,{grid:[2,3]}),w(5.05,.55,7.8,10.04,{grid:[2,4]}),w(7.73,.49,8.82,10.04,{grid:[2,3]})]],
      1:[[boards(5.75,.5,2.8,'timberDark'),w(10.35,.28,1.4,2.85)],[w(4.25,.48,5.25,6.74),w(10.9,.32,5.2,6.45)],[w(4.25,.48,8.55,10),w(11.5,.34,8.65,9.9)]],5:[[],[],[]]},
    look:{wall:'limeMadder',band:'limeAsh',wide:.17,frame:'limeFaint'},
    draw:({wall,y,detail})=>{ const f=wall(0),{kit}=f,g=wall(1);
      for(const [h,a,b,out,high] of [[4.52,3.75,6.25,.66,.72],[7.72,3.9,6.25,.58,1]]) { balcony(f,a,b,y+h,detail,{out,slab:.14,stone:'limeAsh',solid:'limeMadder',high});box(f,'limeDark',[a-.05,b+.05,y+h+high,y+h+high+.09,out-.14,out+.05],[a-.05,a+.1,y+h+high,y+h+high+.09,0,out-.14],[b-.1,b+.05,y+h+high,y+h+high+.09,0,out-.14]);
        if(h<5) box(f,'iron',[a,b,y+h+high+.26,y+h+high+.29,out-.05,out-.02],...(detail<2 ? Array.from({length:10},(_,i)=>[a+.05+i*(b-a-.1)/9-.01,a+.05+i*(b-a-.1)/9+.01,y+h+high+.09,y+h+high+.27,out-.045,out-.025] as const) : [])); }
      // A keystone over the door of the balcony.
      box(f,'limeAsh',[4.92,5.14,y+6.85,y+7.16,0,.13]);
      box(f,'limeMadder',[0,f.l,y-.9,y+1.15,0,.04]);for(const u of [2.27,5.02,7.75]) { kit.material='dark';f.panel(u-.28,u+.28,y+.62,y+.9,.045); }
      splay(f,'limeAsh',[0,y+10.68],[f.l,y+10.68],.2,.4);
      for(let i=0;i<4;i++) light(g,7.9,.24,y+3.95+i*1.44,y+5.27+i*1.44,.01,detail,{stone:'limeAsh',wide:.14,cross:3}); }}),
  // 2620, nº 25. Yellow between pale blue pilasters: coupled windows in the middle, a balcony on three brackets, a low gable over them.
  1289216679:()=>{ const pair=[5.92,7.18];return {floors:[5.2,3.35,2.5],
    rows:{0:[[boards(2.8,.5,4.5,'timberDark'),...pair.map(u=>w(u,.43,2.8,4.6,{own:true})),w(10.19,.44,2.8,4.6)],
      [roll(2.82,.46,6.1,7.97,.3),...pair.map(u=>roll(u,.46,5.3,8,.5,{own:true})),roll(10.18,.46,6.1,7.97,.7)],[w(2.82,.42,9.25,10.02),...pair.map(u=>w(u,.43,8.95,10.85,{own:true})),w(10.18,.42,9.25,10.02)]],1:[[],[],[]],3:[[],[],[]]},
    look:{wall:'limeHoney',band:'limeIce',wide:.2},
    draw:({wall,y,detail})=>{ const f=wall(0),{kit}=f,blue='limeIce';
      kit.material=blue;face(f,0,f.l,y-.9,y+2.05,.07,[[2.05,3.55,y-1,y+5]]);
      for(const [y0,y1,half,ear] of [[2.8,4.6,.43,.26],[5.3,8,.46,0],[8.95,10.85,.43,0]]) face(f,pair[0]-half-.2,pair[1]+half+.2,y+y0-ear,y+y1+.2,.05,pair.map(u=>[u-half,u+half,y+y0,y+y1] as const));
      box(f,blue,...[[.02,.6],[4.35,4.93],[8.15,8.73],[11.75,12.33]].map(([a,b])=>[a,b,y+2.05,y+10.62,0,.08] as const),[0,f.l,y+5.18,y+5.34,0,.1],[0,f.l,y+8.62,y+8.74,0,.1],...[[2.8,.85],[6.55,1.42],[10.19,.85]].map(([u,s])=>[u-s,u+s,y+4.8,y+4.92,0,.16] as const));
      balcony(f,4.95,8.35,y+5.24,detail,{out:.62,slab:.14,stone:'limeAsh',iron:'limeAsh',high:.88,brackets:[5.4,6.65,7.9]});
      box(f,'limeAsh',[5.1,8.05,y+8.62,y+8.9,0,.28],...[5.35,6.57,7.8].map(u=>[u-.1,u+.1,y+8.44,y+8.62,0,.16] as const));
      // White boards splay out under the eaves at both sides and along the slopes of the gable.
      const top=(u:number)=>y+12.02-.25*Math.abs(u-6.55);splay(f,'white',[0,y+10.6],[5.3,y+10.6],.3,.42);splay(f,'white',[8.1,y+10.6],[f.l,y+10.6],.3,.42);
      for(const [a,b] of [[4.45,6.55],[6.55,8.65]]) { splay(f,'white',[a,top(a)-.3],[b,top(b)-.3],.28,.38);raked(f,'tile',[a-(a<5 ? .12 : 0),top(a)-(a<5 ? .03 : 0)],[b+(b>8 ? .12 : 0),top(b)-(b>8 ? .03 : 0)],.13,-.1,.44); }
      // A crest over the balcony, bowls of plaster beside the windows.
      shell(f,6.55,y+8.3,detail,'limeAsh');
      for(const [u,h,r] of [[1.9,6.3,.24],[3.74,6.3,.24],[9.28,6.3,.24],[11.1,6.3,.24],[1.95,9.55,.13],[3.69,9.55,.13],[9.28,9.55,.13],[11.06,9.55,.13]]) bowl(f,u,y+h,r,'limeAsh',detail);
      // Two little windows of the cellar in the base.
      for(const u of [6.1,7.3]) light(f,u,.3,y+.95,y+1.6,.07,detail,{stone:'limeAsh',wide:.07,frame:'iron'});
      fan(f,2.8,.5,y+3.85,y+4.5,'timberDark',detail); }}; },
  // 4216, nº 21. White, carved keys over every opening, a tall door at the left.
  693757757:()=>{ const bays=[1.65,4.55,7.25,9.5];return {floors:[4.9,4.64],
    rows:{0:[[boards(bays[0],.52,4.05,'doorMaroon'),...bays.slice(1).map(u=>w(u,.46,2.45,4.2))],[w(bays[0],.45,5.8,7.35),w(bays[1],.46,5,7.5),...bays.slice(2).map(u=>w(u,.46,5.9,7.5))]],1:[[],[]],5:[[],[]]},
    look:{wall:'white',band:'limeOld',wide:.16},
    draw:({wall,y,detail})=>{ const f=wall(0);f.kit.material='limeGrey';face(f,0,f.l,y-.9,y+1.2,.05,[[.9,2.4,y-1,y+5]]);
      box(f,'limeOld',[0,f.l,y+4.82,y+4.98,0,.09],[0,f.l,y+9.1,y+9.5,0,.22],[.72,1,y+3.05,y+4.15,0,.14],[2.3,2.58,y+3.05,y+4.15,0,.14],[.62,2.68,y+4.28,y+4.5,0,.24]);
      fan(f,bays[0],.52,y+3.45,y+4.05,'doorMaroon',detail,true);
      for(const [i,u] of bays.entries()) { if(i) box(f,'limeOld',[u-.82,u+.82,y+4.4,y+4.52,0,.18]);box(f,'limeOld',[u-.8,u+.8,y+7.68,y+7.8,0,.18],[u-.75,u+.75,y+(i===1 ? 4.86 : 5.6),y+(i===1 ? 4.98 : 5.76),0,.14]);
        if(detail<2) for(const h of [i ? 4.28 : 4.2,7.58]) key(f,u,y+h,detail); }
      box(f,'iron',[4.05,5.05,y+5.95,y+5.99,.04,.08]);if(detail<2) { f.kit.material='iron';for(let u=4.1;u<5.05;u+=detail ? .25 : .11) f.block(u-.01,u+.01,y+5,y+5.97,.05,.07); } }}; },
  // 2505, nº 17-19. One storey, a cornice and a parapet raised over the middle.
  1282874785:()=>({floors:[4.73],rows:{0:[[roll(2.15,.48,1.6,3.05,.9),d(4.3,.42,3.1,{colour:'white',glazed:true}),roll(6.45,.48,1.6,3,.6),boards(9.55,.48,3.15,'timberPale')]],1:[[]],5:[[]]},
    look:{wall:'white',band:'limeOld',wide:.15},
    draw:({wall,y,detail})=>{ const f=wall(0);fan(f,9.55,.48,y+2.68,y+3.15,'timberPale',detail);box(f,'limeOld',[0,f.l,y+3.84,y+4,0,.1],[0,f.l,y+4.28,y+4.55,0,.22],...[[2.15,3.3],[4.3,3.34],[6.45,3.28],[9.55,3.42]].map(([u,h])=>[u-.75,u+.75,y+h,y+h+.1,0,.14] as const));
      box(f,'white',[0,f.l,y+4.55,y+4.8,-.22,.05],[1.6,9,y+4.8,y+5.05,-.22,.05],[3.4,7.2,y+5.05,y+5.28,-.22,.05]);f.kit.material='white';f.kit.quad(f.at(f.l,y+4.55,-.22),f.at(0,y+4.55,-.22),f.at(0,y+4.8,-.22),f.at(f.l,y+4.8,-.22),f.out.clone().negate());f.kit.quad(f.at(9,y+4.8,-.22),f.at(1.6,y+4.8,-.22),f.at(1.6,y+5.05,-.22),f.at(9,y+5.05,-.22),f.out.clone().negate());f.kit.quad(f.at(7.2,y+5.05,-.22),f.at(3.4,y+5.05,-.22),f.at(3.4,y+5.28,-.22),f.at(7.2,y+5.28,-.22),f.out.clone().negate()); }}),
  // 2996, nº 17. Yellow on a base of rough stone, green rails on heavy white brackets.
  1844441972:()=>{ const u=[1.35,4.17,7.12,10.2];return {floors:[4.6,2.95,2.64],
    rows:{0:[[boards(1.28,.54,2.7,'timberPale'),...u.slice(1).map((v,i)=>roll(v,.51,2.66,3.86,[.85,1,1][i]))],[roll(u[0],.5,5.64,6.78,.95),roll(u[1],.5,4.7,6.82,.5),roll(u[2],.52,4.7,6.82,.8),roll(u[3],.5,5.64,6.78,.95)],[roll(u[0],.49,8.52,9.56,.5),roll(u[1],.5,7.62,9.56,.4),roll(u[2],.5,7.62,9.56,.6),roll(u[3],.49,8.52,9.56,.8)]],1:[[],[],[]],3:[[],[],[]]},
    look:{wall:'limeHoney',band:'limeAsh',wide:.17},
    draw:({wall,y,detail})=>{ const f=wall(0),{kit}=f,door=1.28;kit.material='limeGrey';face(f,0,f.l,y-.9,y+1.69,.08,[[.57,1.99,y-1,y+4]]);
      // A grille in place of glass over the door.
      kit.material='dark';f.panel(door-.54,door+.54,y+2.88,y+3.9,.02);box(f,'limeAsh',[.57,.74,y-.2,y+4.06,0,.06],[1.82,1.99,y-.2,y+4.06,0,.06],[.57,1.99,y+3.9,y+4.06,0,.06],[.74,1.82,y+2.71,y+2.88,0,.05]);
      if(!detail) { kit.material='lead';for(let i=-1;i<=3;i++) for(const s of [-1,1]) { const p=door-.54+i*.27,q=p+.54,lo=Math.max(door-.53,p),hi=Math.min(door+.53,q),h=(v:number)=>y+2.9+(s>0 ? (v-p)/(q-p) : 1-(v-p)/(q-p))*.98;if(hi-lo>.05) kit.quad(f.at(lo,h(lo)-.012,.035),f.at(hi,h(hi)-.012,.035),f.at(hi,h(hi)+.012,.035),f.at(lo,h(lo)+.012,.035),f.out); } }
      if(detail<2) for(const v of u.slice(1)) { kit.material='dark';f.panel(v-.3,v+.3,y+.75,y+1.2,.085); }
      for(const h of [4.72,7.6]) for(const v of [u[1],u[2]]) { const a=v-1.2,b=v+1.3;balcony(f,a,b,y+h,detail,{out:.72,slab:.12,stone:'limeGrey',iron:'ironGreen',high:.85,lattice:true,brackets:[a+.45,b-.5]}); }
      splay(f,'limeAsh',[0,y+10.66],[f.l,y+10.66],.2,.4); }}; },
  // 4112, nº 13. One storey of old plaster, three arched dormers in the slates over its cornice. The front is a good metre longer on the panorama than in the outline, the axes are drawn together evenly.
  397651925:()=>({floors:[4.84],rows:{0:[[w(.72,.34,1.65,3.35),w(2.75,.48,1.57,3.33),boards(4.6,.5,3.33,'doorMaroon'),w(6.6,.46,1.57,3.33),boards(8.2,.48,3.3,'timberDark')]],6:[[]]},
    look:{wall:'limeCream',band:'limeAsh',wide:.17},
    draw:({wall,y,detail})=>{ const f=wall(0),{kit}=f;kit.material='limeSmoke';face(f,0,f.l,y-1,y+.95,.05,[[3.93,5.27,y-1,y+4],[7.55,8.85,y-1,y+4]]);
      box(f,'limeCream',[1.27,1.45,y-.3,y+4.2,0,.05],[7.35,7.53,y-.3,y+4.2,0,.05],[0,f.l,y+4.15,y+4.28,0,.1],[0,f.l,y+4.28,y+4.6,0,.05],[0,f.l,y+4.6,y+4.82,0,.28]);box(f,'tile',[-.05,f.l+.05,y+4.82,y+4.92,0,.42]);for(const [u,half,y0,y1] of [[.72,.34,1.65,3.35],[2.75,.48,1.57,3.33],[6.6,.46,1.57,3.33]]) border(f,u,half,y+y0,y+y1,'doorRed',.06,-.06);fan(f,4.6,.5,y+2.8,y+3.33,'doorMaroon',detail);fan(f,8.2,.48,y+2.55,y+3.3,'timberDark',detail,true);
      for(const u of [2.7,4.6,6.5]) { const n=detail ? 5 : 10,half=.72,arch=(i:number,r:number,by:number)=>f.at(u-Math.cos(Math.PI*i/n)*r,y+6+Math.sin(Math.PI*i/n)*r*.55,by),o=.04;
        kit.material='limeAsh';f.block(u-half,u-.5,y+4.9,y+6,-.5,o);f.block(u+.5,u+half,y+4.9,y+6,-.5,o);
        for(let i=0;i<n;i++) { kit.material='limeAsh';kit.quad(arch(i,.5,o),arch(i+1,.5,o),arch(i+1,half,o),arch(i,half,o),f.out);kit.quad(arch(i,.5,o),arch(i+1,.5,o),arch(i+1,.5,o-.08),arch(i,.5,o-.08),f.at(u,y+6,0).sub(arch(i+.5,1,0)));kit.material='tile';kit.quad(arch(i,half+.05,o+.12),arch(i+1,half+.05,o+.12),arch(i+1,half+.05,-.55),arch(i,half+.05,-.55),arch(i+.5,1,0).sub(f.at(u,y+6,0)));
          kit.material='glass';kit.tri(f.at(u,y+6,o-.06),arch(i,.5,o-.06),arch(i+1,.5,o-.06),f.out); }
        kit.material='glass';f.panel(u-.5,u+.5,y+4.92,y+6,o-.06);if(detail<2) box(f,'white',...[-.46,0,.46].map(s=>[u+s-.035,u+s+.035,y+4.92,y+(s ? 6.05 : 6.25),o-.06,o] as const),[u-.5,u+.5,y+4.92,y+4.99,o-.06,o],[u-.5,u+.5,y+5.95,y+6.01,o-.06,o],[u-.5,u+.5,y+5.45,y+5.48,o-.06,o-.02]); } }}),
  // 4549, nº 9-11. Small and white, two windows over two and a door.
  781416423:()=>({floors:[2.32,1.86],rows:{0:[[w(3.28,.45,.95,1.9),d(5.1,.4,1.98,{colour:'white'}),w(6.57,.45,1,1.9)],[w(3.28,.45,2.9,3.75),w(6.57,.45,2.9,3.75)]],1:[[],[]],2:[[],[]],5:[[],[]]},
    look:{wall:'white',band:'limeCream',wide:.14},draw:({wall,y})=>{ const f=wall(0);f.kit.material='limeGrey';face(f,0,f.l,y-1.2,y+.3,.04,[[4.6,5.6,y-1,y+3]]);box(f,'lead',[0,f.l,y+4.05,y+4.18,0,.26]); }}),
  // 5107. A blank wall along the street, a low shed behind it.
  909242143:()=>({floors:[1.6],rows:{0:[[]],1:[[]],5:[[]]},look:{wall:'limeIce',band:'limeIce',wide:.05},
    draw:({wall,y})=>{ const f=wall(0);box(f,'limeIce',[0,f.l,y-.4,y+2.42,0,.22]);f.kit.material='limeIce';f.kit.quad(f.at(f.l,y+1.4,0),f.at(0,y+1.4,0),f.at(0,y+2.42,0),f.at(f.l,y+2.42,0),f.out.clone().negate());box(f,'limeOld',[0,f.l,y+2.42,y+2.52,-.03,.26]); }}),
  // 6019. The lowest of the row: a door between two small windows.
  1847362860:()=>({floors:[3.03],rows:{0:[[w(1.97,.37,.95,2.02),d(3.39,.42,2.25,{colour:'limeCream'}),roll(4.76,.39,.95,2.05,1,{rollerFinish:'limeSand'})]],1:[[]],3:[[]]},look:{wall:'white',band:'limeCream',wide:.12},draw:({wall,y})=>box(wall(0),'lead',[0,6.9,y+2.9,y+3.02,0,.24])}),
  // 5899. A white ground floor, dark ribbed metal over it.
  695042631:(h)=>{ const rows=[[w(1.27,.5,.95,1.95),d(3.02,.42,2,{colour:'white',own:true}),d(3.98,.34,2,{colour:'white',own:true}),w(5.3,.45,.98,2.02)],[w(1.1,.5,3.5,4.25,{own:true}),w(5.05,.5,3.5,4.25,{own:true})]];
    return {floors:[2.85,2.16],rows:{0:rows,1:[[],[]],3:[[],[]]},look:{wall:'white',band:'limeCream',wide:.1},
      draw:({wall,y,detail})=>{ const f=wall(0);f.kit.material='slateDark';face(f,0,f.l,y+2.85,y+5.01,.05,boxesOf([rows[1]],.06).map(([a,b,c,e])=>[a,b,y+c,y+e] as const));
        if(!detail) { f.kit.material='graniteDark';for(let u=.1;u<f.l;u+=.2) for(const [c,e] of Math.abs(u-1.1)<.58 || Math.abs(u-5.05)<.58 ? [[2.87,3.42],[4.33,5]] : [[2.87,5]]) f.block(u-.03,u+.03,y+c,y+e,.05,.085); }
        box(f,'limeCream',[2.5,4.42,y+2,y+2.1,0,.03],[2.5,2.6,y-.6,y+2,0,.03],[3.44,3.64,y-.6,y+2,0,.03],[4.32,4.42,y-.6,y+2,0,.03]);
        const g=wall(1),top=(s:number)=>{ const p=g.at(s,0,0);return Math.min(...h.lidar!.compound!.slopes.map(([a,b,c])=>a*(p.x-h.at[0])+b*(p.z-h.at[1])+c))-.02; };
        g.kit.material='slateDark';for(let i=0;i<8;i++) { const a=g.l*i/8,b=g.l*(i+1)/8;g.kit.quad(g.at(a,y+2.85,.05),g.at(b,y+2.85,.05),g.at(b,top(b),.05),g.at(a,top(a),.05),g.out); }
        for(const u of [1.1,5.05]) border(f,u,.58,y+3.42,y+4.33,'graniteDark',.08);
        box(f,'graniteDark',[0,f.l,y+4.9,y+4.97,.05,.46],[0,f.l,y+2.78,y+2.88,0,.12],[f.l-.12,f.l-.02,y-.2,y+4.95,.05,.16]); }}; },
  // 4270. A white ground floor under pale zinc, a stair behind a mesh gate between its halves.
  2012871650:()=>({floors:[5.5,2.55],rows:{0:[[roll(1.3,.78,3.55,5,.98,{rollerFinish:'slateDark',own:true,frame:'dark'}),niche(5,1.85,.8,5.45,1.6),roll(9,.95,3.5,5,1,{rollerFinish:'slateDark',own:true,frame:'dark'})],[roll(1.3,.78,6.1,7.55,.95,{rollerFinish:'slateDark',own:true,frame:'dark'}),niche(5,1.85,5.55,7.95,1.6),roll(9,.95,6.1,7.55,.95,{rollerFinish:'slateDark',own:true,frame:'dark'})]],1:[[],[]],5:[[],[]]},
    look:{wall:'white',band:'white',wide:.02},
    draw:({wall,y,detail})=>{ const f=wall(0),{kit}=f,zinc='blue',parts=[[0,3.15],[6.85,f.l]] as const;
      parts.forEach(([a,b],i)=>{ const u=i ? 9 : 1.3,half=i ? .95 : .78;kit.material=zinc;face(f,a,b,y+5.5,y+8.05,.06,[[u-half-.05,u+half+.05,y+6,y+7.62]]);if(detail<2) { kit.material='lead';for(let v=a+.3;v<b;v+=.6) for(const [c,e] of Math.abs(v-u)<half+.07 ? [[5.5,6],[7.62,8.05]] : [[5.5,8.05]]) f.block(v-.012,v+.012,y+c,y+e,.06,.1); } box(f,'graniteDark',[u-half,u+half,y+6.45,y+6.5,.06,.12]); });
      // The way in behind a screen of dark mesh, a leaf of it opens.
      kit.material='white';f.panel(3.17,6.83,y+5.5,y+7.9,-1.55);box(f,'slateDark',[3.17,6.83,y+.8,y+5.42,-.12,-.06]);box(f,'graniteDark',[3.17,3.25,y+.8,y+5.42,-.06,-.02],[6.75,6.83,y+.8,y+5.42,-.06,-.02],[4.95,5.01,y+.8,y+5.42,-.06,-.02],[5.01,6.75,y+3.1,y+3.16,-.06,-.02],[3.17,6.83,y+5.36,y+5.44,-.06,-.02]);
      if(!detail) { kit.material='graniteDark';for(let h=1;h<5.3;h+=.12) f.block(3.25,6.75,y+h-.008,y+h+.008,-.06,-.052); }
      for(const [u,half,y0,y1] of [[1.3,.78,3.57,5],[9,.95,3.52,5],[1.3,.78,6.16,7.55],[9,.95,6.16,7.55]]) { box(f,'slateDark',[u-half,u+half,y+y0,y+y1,-.02,.025]);if(detail<2) ribs(f,'graniteDark',u-half,u+half,y+y0,y+y1,detail ? .28 : .14,.025); }
      for(const [u,half] of [[1.3,.78],[9,.95]]) box(f,'limeGrey',[u-half-.08,u+half+.08,y+3.42,y+3.5,0,.1]); }}),
};

/** Half a bowl of plaster on a wall. */
function bowl(f:Wall,u:number,y:number,r:number,stone:string,detail:number) {
  if(detail>1) return;
  const {kit}=f,n=detail ? 4 : 8,m=detail ? 2 : 4,at=(i:number,j:number)=>{ const t=Math.PI*i/n,e=Math.PI/2*j/m;return f.at(u-Math.cos(t)*Math.cos(e)*r,y-Math.sin(e)*r*1.1,Math.sin(t)*Math.cos(e)*r); },c=f.at(u,y,0);kit.material=stone;
  for(let i=0;i<n;i++) { kit.tri(c,at(i,0),at(i+1,0),f.at(0,1,0).sub(f.at(0,0,0)));for(let j=0;j<m;j++) { const out=at(i+.5,j+.5).sub(c);if(j===m-1) kit.tri(at(i,j),at(i+1,j),at(i,m),out);else kit.quad(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),out); } }
}
/** A shell between two scrolls over an opening. */
function shell(f:Wall,u:number,y:number,detail:number,stone='limeTan') {
  const {kit}=f,n=detail ? 5 : 9;kit.material=stone;f.block(u-.72,u+.72,y,y+.08,0,.16);if(detail>1) return;
  for(let i=0;i<n;i++) { const a=Math.PI*(i+.12)/n,b=Math.PI*(i+.88)/n,m=(a+b)/2,at=(t:number,r:number,by:number)=>f.at(u-Math.cos(t)*r,y+.08+Math.sin(t)*r*.85,by);
    for(const [p,q] of [[a,m],[m,b]]) { kit.tri(f.at(u,y+.1,.07),at(p,.36,.05),at(q,.36,p===a ? .14 : .05),f.out);kit.tri(f.at(u,y+.1,.07),at(p,.36,p===a ? .05 : .14),at(q,.36,p===a ? .14 : .05),f.out); } }
  for(const s of [-1,1]) for(const [k,r] of [[.42,.12],[.62,.08]]) { const m=detail ? 5 : 8;for(let i=0;i<m;i++) { const at=(j:number,by:number)=>f.at(u+s*k+Math.cos(2*Math.PI*j/m)*r,y+.08+r+Math.sin(2*Math.PI*j/m)*r,by);kit.tri(f.at(u+s*k,y+.08+r,.12),at(i,.06),at(i+1,.06),f.out); } }
}
/** A carved key: a wedge of stone, on it three flowers over two drooping leaves and a bud. */
function key(f:Wall,u:number,y:number,detail:number) {
  const {kit}=f,o=.22,n=detail ? 8 : 16;kit.material='limeOld';const at=(s:number,h:number,by=o)=>f.at(u+s,y+h,by),dir=(s:number,h:number)=>f.at(s,h,0).sub(f.at(0,0,0));
  kit.quad(at(-.13,-.1),at(.13,-.1),at(.2,.36),at(-.2,.36),f.out);
  for(const s of [-1,1]) kit.quad(at(s*.13,-.1,0),at(s*.13,-.1),at(s*.2,.36),at(s*.2,.36,0),dir(s,0));
  kit.quad(at(-.13,-.1,0),at(.13,-.1,0),at(.13,-.1),at(-.13,-.1),dir(0,-1));kit.quad(at(-.2,.36,0),at(.2,.36,0),at(.2,.36),at(-.2,.36),dir(0,1));
  // Petals lie round a raised middle, every second point of the rim is drawn in.
  for(const [s,h,r] of [[0,.25,.085],[-.095,.14,.07],[.095,.14,.07]]) for(let i=0;i<n;i++) { const p=(j:number)=>{ const t=2*Math.PI*j/n,k=j%2 ? r*.72 : r;return at(s+Math.cos(t)*k,h+Math.sin(t)*k,o+(j%2 ? .012 : .035)); };kit.tri(at(s,h,o+.055),p(i),p(i+1),f.out); }
  // The leaves rise from the stem, bend over and hang.
  for(const s of [-1,1]) { const m=detail ? 3 : 6,bow=(i:number,r:number)=>{ const t=Math.PI*i/m;return at(s*(.065-Math.cos(t)*r),.01+Math.sin(t)*r*1.1-(i===m ? .05 : 0),r>.05 ? o+.005 : o+.06); };
    for(let i=0;i<m;i++) kit.quad(bow(i,.045),bow(i+1,.045),bow(i+1,.07),bow(i,.07),f.out); }
  f.block(u-.012,u+.012,y-.01,y+.18,o,o+.025);
  const bud=[[0,-.005],[.03,-.035],[0,-.08],[-.03,-.035]];for(let i=0;i<4;i++) { const p=bud[i],q=bud[(i+1)%4];kit.tri(at(0,-.035,o+.04),at(p[0],p[1],o+.005),at(q[0],q[1],o+.005),f.out); }
}
/** A grille that swells before a window, pointed above and below. */
function grille(f:Wall,u:number,y0:number,y1:number,detail:number) {
  const {kit}=f,out=.2,half=.52,m=(y0+y1)/2;kit.material='iron';
  f.block(u-half,u+half,y1-.03,y1,.05,out);f.block(u-half,u+half,y0,y0+.03,.05,out);if(detail>1) return;
  const n=detail ? 3 : 6;for(let i=0;i<=n;i++) { const v=u-half+2*half*i/n;f.block(v-.012,v+.012,y0,y1,out-.03,out-.006); }
  for(const s of [-1,1]) { f.block(u+s*half-.012,u+s*half+.012,y0,y1,.03,.055);
    if(!detail) { for(let i=-1;i<=1;i++) { const c=u+i*.34,w0=.17;kit.quad(f.at(c-s*w0-.01,m-.42,out),f.at(c-s*w0+.01,m-.42,out),f.at(c+.01,m,out),f.at(c-.01,m,out),f.out);kit.quad(f.at(c-s*w0-.01,m+.42,out),f.at(c-s*w0+.01,m+.42,out),f.at(c+.01,m,out),f.at(c-.01,m,out),f.out); } } }
  for(const [y,s] of [[y1,1],[y0,-1]]) { kit.quad(f.at(u-half,y,out-.02),f.at(u-half+.03,y,out-.02),f.at(u+.015,y+s*.3,out-.02),f.at(u-.015,y+s*.3,out-.02),f.out);kit.quad(f.at(u+half-.03,y,out-.02),f.at(u+half,y,out-.02),f.at(u+.015,y+s*.3,out-.02),f.at(u-.015,y+s*.3,out-.02),f.out); }
}

export const junqueiroFronts533Seeds=Object.keys(sheets).map(Number);
/** The openings as measured, by wall and storey: for the test and for the next hand. */
export const junqueiroOpenings533=(h:House)=>sheets[h.seed]?.(h).rows;
export const junqueiroSum533=(h:House)=>sheets[h.seed](h).floors.reduce((a,b)=>a+b,0);
export const junqueiro533=(h:House,look:Look):Look=>{
  const own=sheets[h.seed];
  if(!own || h.front || !h.lidar) return look;
  return {...dress(h,look,sheet(h,own(h))),measuredStoreys:true,seam:undefined,parapet:undefined};
};
