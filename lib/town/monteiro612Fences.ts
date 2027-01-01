import type { P } from './city.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { bar } from './henriques621Fences.ts';

// Garden walls and gates of Rua Pedro Monteiro and the corner of Rua Correia Teles, 2026, ticket 612.
// Feet by rays from the Street View onto the ground of the laser, give or take 0.4 m. Plan coordinates, absolute heights.
type Ends = readonly [number,number];
const put=([x,z]:P,[u,v]:P,k:number):P=>[x+(u-x)*k,z+(v-z)*k];
const mid=(y:Ends,k:number)=>y[0]+(y[1]-y[0])*k;
/** A wall with its coping; it goes half a metre into the ground. */
const wall=(kit:MeshKit,a:P,b:P,ground:Ends,tall:number,mat:string,cap:string,half=.12)=>{ const t:Ends=[ground[0]+tall,ground[1]+tall];
  kit.material=mat; bar(kit,a,b,[ground[0]-.5,ground[1]-.5],[t[0]-.08,t[1]-.08],half); kit.material=cap; bar(kit,a,b,[t[0]-.08,t[1]-.08],t,half+.04); };
const post=(kit:MeshKit,p:P,half:number,ground:number,tall:number,mat:string,cap=mat)=>{ const a:P=[p[0]-half,p[1]], b:P=[p[0]+half,p[1]]; kit.material=mat; bar(kit,a,b,[ground-.5,ground-.5],[ground+tall-.1,ground+tall-.1],half);
  kit.material=cap; bar(kit,[a[0]-.05,a[1]],[b[0]+.05,b[1]],[ground+tall-.1,ground+tall-.1],[ground+tall,ground+tall],half+.05); };
/** Upright bars between two rails, from `low` to `high` over the ground. */
const rail=(kit:MeshKit,a:P,b:P,ground:Ends,low:number,high:number,detail:number,mat:string,step=.13)=>{ kit.material=mat;
  for(const y of [low+.04,high-.08]) bar(kit,a,b,[ground[0]+y,ground[1]+y],[ground[0]+y+.04,ground[1]+y+.04],.015); if(detail>1) return;
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]), n=Math.max(1,Math.round(l/(detail ? step*4 : step)));
  for(let i=0;i<=n;i++) { const k=i/n, p=put(a,b,k), y=mid(ground,k); bar(kit,p,[p[0]+.02,p[1]],[y+low,y+low],[y+high,y+high],.01); } };
/** Leaves of iron, closed for `shut` metres at the foot. */
const gate=(kit:MeshKit,a:P,b:P,ground:Ends,tall:number,shut:number,detail:number,mat:string,leaves=1)=>{ for(let i=0;i<leaves;i++) { const p=put(a,b,(i+.02)/leaves), q=put(a,b,(i+.98)/leaves), g:Ends=[mid(ground,i/leaves),mid(ground,(i+1)/leaves)];
  if(shut>0) { kit.material=mat; bar(kit,p,q,[g[0]+.05,g[1]+.05],[g[0]+shut,g[1]+shut],.015); } if(shut<tall-.1) rail(kit,p,q,g,Math.max(.05,shut),tall,detail,mat); } };
const line=(kit:MeshKit,points:readonly (readonly [number,number,number])[],draw:(a:P,b:P,ground:Ends)=>void)=>{ for(let i=0;i+1<points.length;i++) { const [x,z,y]=points[i], [u,v,w]=points[i+1]; draw([x,z],[u,v],[y,w]); } };

/** A stone wall and a wrought iron wicket south of 2643. */
export const fence2643=(kit:MeshKit,detail:number)=>{ for(const p of [[833.35,55.5],[833.3,56.9]] as P[]) post(kit,p,.2,101.5,2.2,'stone'); gate(kit,[833.35,55.75],[833.3,56.65],[101.5,101.5],1.95,.8,detail,'iron');
  wall(kit,[833.25,57.15],[832.9,60.5],[101.5,101.5],1.6,'rubbleGrey','stone'); };
/** 836: a white wall bent round the corner on a foot of stone, black rails higher up Rua Correia Teles. */
export const fence836=(kit:MeshKit,detail:number)=>{
  line(kit,[[844,104.2,102.7],[836.8,109.8,102.1],[831.3,112.3,101.8],[828.5,114,101.6],[828.3,118,101.4],[827.7,121.6,101.3]],(a,b,g)=>{ kit.material='rubbleGrey'; bar(kit,a,b,[g[0]-.3,g[1]-.3],[g[0]+.3,g[1]+.3],.15); wall(kit,a,b,g,1.25,'limeCream','rubbleGrey'); });
  line(kit,[[850.9,101.2,103.3],[846.8,102.5,103],[845.1,103.5,102.85]],(a,b,g)=>{ wall(kit,a,b,g,.7,'white','stone'); rail(kit,a,b,g,.7,1.55,detail,'iron'); });
  for(const [x,z,y] of [[845.1,103.5,102.85],[844,104.2,102.75],[827.65,121.8,101.3],[827.2,124,101.3]] as const) post(kit,[x,z],.17,y,1.85,'white'); gate(kit,[844.95,103.6],[844.15,104.1],[102.85,102.75],1.7,.1,detail,'iron'); gate(kit,[827.6,122],[827.2,123.8],[101.3,101.3],1.75,.1,detail,'iron',2); };
/** 4439: a low wall with a rail, a wicket, then sheets of blue and white. */
export const fence4439=(kit:MeshKit,detail:number)=>{ const run=(a:P,b:P,g:Ends)=>{ wall(kit,a,b,g,.95,'limeSmoke','limeDark'); rail(kit,a,b,g,.95,1.75,detail,'iron'); };
  run([827,124.4],[826.1,129],[101.3,101.2]); run([825.6,130.9],[824.1,136],[101.2,101.1]); for(const p of [[826.1,129.1],[825.6,130.8]] as P[]) post(kit,p,.17,101.2,1.9,'limeSand','limeDark'); gate(kit,[826.03,129.35],[825.67,130.55],[101.2,101.2],1.7,.7,detail,'iron');
  const a:P=[823.7,136.3], b:P=[821.3,144.1]; for(let i=0;i<8;i++) { kit.material=i%2 ? 'ironWhite' : 'limeSky'; bar(kit,put(a,b,i/8),put(a,b,(i+1)/8),[100.6,100.5],[103,102.9],.03); } };
/** A plain wall and a grey gate: 3539. */
export const fence3539=(kit:MeshKit,detail:number)=>{ wall(kit,[820.4,146.7],[815,154.5],[100.75,100.8],2,'limeSmoke','limeSmoke'); gate(kit,[814.8,154.8],[811.4,159.3],[100.8,101],1.9,1.8,detail,'sheetGrey',2); };
/** White with pink fields between the posts: 2217. */
export const fence2217=(kit:MeshKit,detail:number)=>{ const run=(a:P,b:P,g:Ends)=>{ wall(kit,a,b,g,1.35,'white','white'); const n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/2.3)); kit.material='limeRosa';
    for(let i=0;i<n;i++) { const k=i/n, m=(i+1)/n; bar(kit,put(a,b,k+.08/n),put(a,b,m-.08/n),[mid(g,k)+.25,mid(g,m)+.25],[mid(g,k)+1.1,mid(g,m)+1.1],.135); } };
  run([809.4,160.5],[804.5,165.9],[101,100.95]); run([804.5,165.9],[799.9,169.4],[100.95,101.2]); run([798.5,170.6],[795.5,173],[101.3,101.5]); for(const [x,z] of [[809.4,160.5],[804.5,165.9],[799.8,169.45],[798.6,170.5],[795.5,173]]) post(kit,[x,z],.19,101.1,1.75,'white'); gate(kit,[799.6,169.65],[798.8,170.3],[101.2,101.3],1.5,.6,detail,'ironWhite'); };
/** Plastered fields, posts with vases and wrought iron: 2212. */
export const fence2212=(kit:MeshKit,detail:number)=>{ const V='limeCream';
  wall(kit,[770.1,186.1],[768,189.4],[101.2,100.8],2,V,'stone'); wall(kit,[766.9,191],[766.4,194.8],[100.6,100.1],1.5,V,'stone'); line(kit,[[766.4,194.8,100.1],[765.3,198.5,99.5],[764.2,201.6,99]],(a,b,g)=>{ wall(kit,a,b,g,1.3,V,'stone'); rail(kit,a,b,g,1.3,2.1,detail,'iron'); });
  for(const [x,z,y] of [[767.9,189.5,100.8],[766.95,190.95,100.6]] as const) { post(kit,[x,z],.24,y,2.4,V,'stone'); kit.material='stone'; bar(kit,[x-.1,z],[x+.1,z],[y+2.4,y+2.4],[y+2.55,y+2.55],.1); bar(kit,[x-.19,z],[x+.19,z],[y+2.55,y+2.55],[y+2.85,y+2.85],.19); } gate(kit,[767.72,189.75],[767.1,190.7],[100.8,100.6],2.1,.9,detail,'iron'); };
/** The white retaining wall with a net over it, in the bend: 6821 and 4839. */
export const fence4839=(kit:MeshKit,detail:number)=>{ line(kit,[[761.9,207.9,98.4],[764,211.9,99]],(a,b,g)=>{ wall(kit,a,b,g,1.9,'white','white'); rail(kit,a,b,g,1.9,2.8,detail,'ironWhite',.25); }); gate(kit,[764.1,212.1],[765.1,213.9],[99,99.7],1.8,.4,detail,'ironWhite'); };
/** A low white wall with a black rail before the flats 1263. */
export const fence1263=(kit:MeshKit,detail:number)=>{ line(kit,[[873,91,106.2],[869.4,92.5,105.7],[865.5,93.8,105.2],[863.3,94,104.9]],(a,b,g)=>{ wall(kit,a,b,g,.75,'limeSmoke','limeSmoke'); rail(kit,a,b,g,.75,1.5,detail,'iron'); });
  for(const [x,z,y] of [[863.3,94,104.9],[862.1,94.5,104.8]] as const) post(kit,[x,z],.13,y,1.5,'limeSmoke'); gate(kit,[863.1,94.1],[862.3,94.4],[104.9,104.8],1.5,.1,detail,'iron'); line(kit,[[862.1,94.5,104.8],[856.5,97.8,104.1],[850.9,101.2,103.3]],(a,b,g)=>{ wall(kit,a,b,g,.75,'limeSmoke','limeSmoke'); rail(kit,a,b,g,.75,1.5,detail,'iron'); }); };
/** A pink wall with flat stone posts and a coping that climbs Rua Correia Teles: 3413 and the yard beside it. */
export const fence3413=(kit:MeshKit,detail:number)=>{ const S='stoneOld'; gate(kit,[848,92.65],[848.75,92.25],[103.2,103.25],1.9,.3,detail,'iron'); for(const p of [[847.95,92.7],[848.9,92.15]] as P[]) post(kit,p,.14,103.2,2,'limeRosa',S);
  line(kit,[[849,92.1,103.3],[852.2,90.6,103.6],[855.8,88.9,104.1],[859.5,87.05,104.6],[864,85.2,105],[866.3,82,105.1]],(a,b,g)=>{ wall(kit,a,b,g,.65,'limeRosa',S); kit.material=S; bar(kit,a,b,[g[0]+1.32,g[1]+1.32],[g[0]+1.45,g[1]+1.45],.13); post(kit,a,.15,g[0],1.5,S);
    if(detail>1) { bar(kit,a,b,[g[0]+.65,g[1]+.65],[g[0]+1.32,g[1]+1.32],.04); return; } const l=Math.hypot(b[0]-a[0],b[1]-a[1]), n=Math.round(l/(detail ? .6 : .3)); for(let i=1;i<n;i++) { const p=put(a,b,i/n), q=put(a,b,i/n+.14/l), y=mid(g,i/n); bar(kit,p,q,[y+.65,y+.65],[y+1.32,y+1.32],.05); } }); post(kit,[866.3,82],.15,105.1,1.5,S); };
