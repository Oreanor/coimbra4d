import type { P } from './city.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { bar } from './henriques621Fences.ts';

// What stands between the houses of Alameda da Conchada, 2026, ticket 557: garden walls, wickets, the public steps, three retaining walls.
// By rays from the Street View of September 2026 onto the line of the fronts, give or take 0.3 m. Absolute heights.
type Ends = readonly [number,number];
/** Metres along a line on the street and `v` into the plots behind it (the east side: -1). */
const along=(a:P,b:P,turn:1|-1)=>{ const l=Math.hypot(b[0]-a[0],b[1]-a[1]), e:P=[(b[0]-a[0])/l,(b[1]-a[1])/l], n:P=[e[1]*turn,-e[0]*turn]; return {l,at:(u:number,v=0):P=>[a[0]+e[0]*u+n[0]*v,a[1]+e[1]*u+n[1]*v]}; };
type Line = ReturnType<typeof along>;
/** A box between two points of the line, `v0` to `v1` deep, its foot and head level or climbing. */
const box=(kit:MeshKit,s:Line,u0:number,u1:number,v0:number,v1:number,foot:number|Ends,head:number|Ends,mat:string)=>{ const m=(v0+v1)/2, y=(k:number|Ends):Ends=>typeof k==='number' ? [k,k] : k; kit.material=mat; bar(kit,s.at(u0,m),s.at(u1,m),y(foot),y(head),(v1-v0)/2); };
/** The same run back from the street. */
const side=(kit:MeshKit,s:Line,u0:number,u1:number,v0:number,v1:number,foot:Ends,head:Ends,mat:string)=>{ const m=(u0+u1)/2; kit.material=mat; bar(kit,s.at(m,v0),s.at(m,v1),foot,head,(u1-u0)/2); };
const post=(kit:MeshKit,s:Line,u:number,foot:number,head:number,mat:string,cap=mat,half=.14,v=.05)=>{ box(kit,s,u-half,u+half,v-half,v+half,foot-.5,head-.1,mat); box(kit,s,u-half-.05,u+half+.05,v-half-.05,v+half+.05,head-.1,head,cap); };
/** Uprights between two rails; `curls` adds short cross pieces that stand for the scrolls. */
const rail=(kit:MeshKit,a:P,b:P,low:Ends,high:Ends,detail:number,mat:string,step=.13,curls=false)=>{ kit.material=mat; for(const y of [low,[high[0]-.05,high[1]-.05]] as Ends[]) bar(kit,a,b,y,[y[0]+.04,y[1]+.04],.015); if(detail>1) return;
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]), n=Math.max(1,Math.round(l/(detail ? step*4 : step))), p=(k:number):P=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k], y=(e:Ends,k:number)=>e[0]+(e[1]-e[0])*k;
  for(let i=0;i<=n;i++) { const q=p(i/n), lo=y(low,i/n), hi=y(high,i/n); bar(kit,q,[q[0]+.02,q[1]],[lo,lo],[hi,hi],.01); if(curls && !detail && i<n) for(const k of [.3,.7]) { const h=lo+(hi-lo)*k; bar(kit,q,p((i+1)/n),[h,h+(i%2 ? .09 : -.09)],[h+.025,h+(i%2 ? .115 : -.065)],.008); } } };
/** A gate with a closed foot and, if asked, a bow over its head. */
const gate=(kit:MeshKit,s:Line,u0:number,u1:number,foot:number,shut:number,head:number,detail:number,mat:string,{leaves=1,arch=0,curls=false,v=.05}:{leaves?:number;arch?:number;curls?:boolean;v?:number}={})=>{
  for(let i=0;i<leaves;i++) { const a=u0+(u1-u0)*(i+.02)/leaves, b=u0+(u1-u0)*(i+.98)/leaves; if(shut>foot+.05) box(kit,s,a,b,v-.015,v+.015,foot+.05,shut,mat); if(shut<head-.1) rail(kit,s.at(a,v),s.at(b,v),[Math.max(foot+.05,shut),Math.max(foot+.05,shut)],[head,head],detail,mat,.13,curls); }
  if(arch) { const n=detail ? 4 : 10, h=(k:number)=>head+arch*Math.sin(Math.PI*k); for(let i=0;i<n;i++) { const p=i/n, q=(i+1)/n; kit.material=mat; bar(kit,s.at(u0+(u1-u0)*p,v),s.at(u0+(u1-u0)*q,v),[h(p),h(q)],[h(p)+.04,h(q)+.04],.015); } } };
/** Steps that climb away from the street. */
const steps=(kit:MeshKit,s:Line,u0:number,u1:number,v0:number,v1:number,low:number,high:number,mat:string,detail:number)=>{ const n=detail ? 4 : Math.max(2,Math.round((high-low)/.17)); for(let i=0;i<n;i++) box(kit,s,u0,u1,v0+(v1-v0)*i/n,v1,low-.6,low+(high-low)*(i+1)/n,mat); };

const S='limeSand', W='white', C='concrete';
/** 2987 to 2947: dark stone blocks under a pale coping, a grille let into the top course, a rusty wicket in the middle; then a low white wall under iron pikes and an iron wicket between posts.
 *  The coping is level with the parapet under the arch of 2987. On the photograph it runs level; here it steps up at the wicket, as the ground does. */
export const fenceTiles=(kit:MeshKit,detail:number)=>{ const s=along([-378.1,-685.4],[-370.6,-679.7],1);
  for(const [a,b,oa,ob,top] of [[.03,2.46,.75,1.94,86.9],[3.76,5.88,4.23,5.21,87.2]] as const) {
    box(kit,s,a,b,0,.3,85,top-1.25,'stoneDark'); box(kit,s,a,b,0,.3,top-1.25,top-.51,'settsDark'); for(const [c,d] of [[a,oa],[ob,b]]) box(kit,s,c,d,0,.3,top-.51,top-.14,'settsDark'); box(kit,s,a,b+.04,-.05,.35,top-.14,top,'limeGrey'); rail(kit,s.at(oa,.15),s.at(ob,.15),[top-.5,top-.5],[top-.15,top-.15],detail,'rust',.16,true);
    if(detail<2) for(const y of [.51,.88,1.25]) box(kit,s,a,b,-.006,0,top-y-.012,top-y+.012,'stoneSeFoot');
    if(!detail) for(const [i,y] of [.51,.88,1.25].entries()) for(let u=a+(i%2 ? .5 : .9);u<b-.2;u+=.85) box(kit,s,u,u+.022,-.006,0,Math.max(85,top-y-.36),top-y,'stoneSeFoot'); }
  steps(kit,s,2.08,4.06,-.14,.3,85.8,86.14,C,2); gate(kit,s,2.5,3.72,86.14,86.14,87.05,detail,'rust',{leaves:2,curls:true,v:.12}); box(kit,s,3.09,3.13,.1,.14,86.2,87.35,'rust');
  for(const [u,top] of [[6.08,87.95],[8.14,88.1],[9.22,88.15]] as const) { post(kit,s,u,86,top,'limeAsh','limeGrey',.17,.12); box(kit,s,u-.21,u+.21,-.09,.33,85.4,86.85,'limeAsh'); }
  box(kit,s,6.29,7.93,.02,.22,85.5,86.95,W); rail(kit,s.at(6.29,.12),s.at(7.93,.12),[87,87],[87.72,87.72],detail,'iron',.13); if(!detail) for(let u=6.35;u<7.9;u+=.13) box(kit,s,u,u+.02,.11,.13,87.72,87.84,'iron');
  gate(kit,s,8.38,8.99,86.4,86.4,87.9,detail,'iron',{curls:true,v:.12}); };
/** 3112 to 4203: a low ochre wall under a rusty rail, a wicket beside the yellow house. */
export const fenceCorner=(kit:MeshKit,detail:number)=>{ const s=along([-303.6,-642.3],[-298.3,-636.3],1), l=s.l; box(kit,s,.05,l-1.35,0,.22,82.9,[85.1,84.75],'ribOchre'); box(kit,s,.05,l-1.3,-.04,.26,[85.1,84.75],[85.2,84.85],'limeTan'); rail(kit,s.at(.1,.11),s.at(l-1.4,.11),[85.22,84.87],[86.15,85.8],detail,'rust');
  for(const u of [l-1.2,l-.14]) post(kit,s,u,83.6,85.3,'ribOchre','limeTan',.12); gate(kit,s,l-1.06,l-.28,83.7,84.3,85.2,detail,'rust'); box(kit,s,.3,l-.3,3.4,3.6,83,85.9,'limeHoney'); };
/** East of 2947: a wicket, a double gate under a bow of iron, posts of white plaster, then a long pale wall with a darker foot. */
export const fenceGarden=(kit:MeshKit,detail:number)=>{ const s=along([-365.6,-673.3],[-360.1,-668.3],1); for(const u of [7.62,8.92,10.2,12.25,13.3]) post(kit,s,u,86,88.66,W,S,.16);
  gate(kit,s,7.8,8.74,86.15,86.3,88.1,detail,'iron',{curls:true}); gate(kit,s,10.38,12.07,86,87.05,88.1,detail,'sheetGrey',{leaves:2}); gate(kit,s,8.92,13.3,88.66,88.66,88.66,2,'rust',{arch:.85}); for(const [a,b] of [[9.08,10.04],[12.41,13.14]]) { box(kit,s,a,b,0,.2,85.6,87.2,W); rail(kit,s.at(a,.1),s.at(b,.1),[87.22,87.22],[88.1,88.1],detail,'iron'); }
  box(kit,s,13.46,20.5,0,.22,85,87.7,'pathSand'); box(kit,s,13.46,20.5,-.03,.25,85,86.4,'limeWarm'); box(kit,s,13.46,20.5,-.04,.26,87.7,87.8,S); };
/** nº 40: an iron wicket between two white posts. */
export const fenceWicket=(kit:MeshKit,detail:number)=>{ const s=along([-406.2,-729.8],[-405.2,-728.8],1); for(const u of [.16,1.26]) post(kit,s,u,86,88.3,W,W,.13); gate(kit,s,.3,1.12,86.2,86.9,88,detail,'iron',{curls:true}); steps(kit,s,.3,1.12,.4,2.2,86.2,86.7,C,detail); };
/** North of 3669, away from its corner: the wall of an outside stair, posts, a drive, a gate of white boards, the public steps up the hill. */
export const fenceNorth=(kit:MeshKit,detail:number)=>{ const s=along([-415.2,-744.8],[-420.66,-753.2],-1);
  box(kit,s,.03,2.5,0,.25,85.6,[88.6,87.7],'limeTan'); box(kit,s,.03,2.5,-.04,.29,[88.6,87.7],[88.7,87.8],'limeGrey'); box(kit,s,2.5,3.1,0,.3,85.7,87.8,'limeTan'); gate(kit,s,3.12,4.08,86.35,87,87.6,detail,'rust'); box(kit,s,4.1,4.8,0,.3,85.8,87.8,'limeTan'); box(kit,s,7.1,7.9,0,.3,86,87.8,'limeTan'); for(const [a,b] of [[2.5,3.1],[4.1,4.8],[7.1,7.9]]) box(kit,s,a-.04,b+.04,-.04,.34,87.8,87.9,'limeGrey');
  box(kit,s,7.9,8.7,0,.2,86,87.6,W); box(kit,s,8.7,10.4,.06,.1,86.7,87.7,'ironWhite'); if(!detail) for(let u=8.85;u<10.4;u+=.2) box(kit,s,u,u+.02,.045,.06,86.75,87.65,'limeSmoke');
  // The steps: white walls on both sides, the right one with a head in waves.
  steps(kit,s,10.6,12.3,.2,14,87,90.4,C,detail); side(kit,s,10.4,10.6,0,14,[86,89.5],[88,91.3],W); side(kit,s,7.2,7.24,.3,2.3,[86.5,86.6],[87.6,87.7],'rust'); const n=detail ? 7 : 42; for(let i=0;i<n;i++) { const v=(k:number)=>14*k/n, y=(k:number)=>88.1+3.3*k/n+.22*Math.abs(Math.sin(k/n*7*Math.PI)); side(kit,s,12.3,12.5,v(i),v(i+1),[86,86+3.4*(i+1)/n],[y(i),y(i+1)],W); }
  box(kit,s,12.5,16,0,.22,86.2,87.9,W); box(kit,s,12.5,16,-.04,.26,87.9,88,S); };
/** The wall that carries 1907: panels between ribs of concrete, one belt along it, the yard of the house on its head. */
export const fenceHill=(kit:MeshKit)=>{ for(const [s,top,mid,back] of [[along([-468.1,-828.8],[-462.5,-820],1),91.05,88.55,9],[along([-462.5,-820],[-449.4,-798.8],1),91.7,88.86,9.5]] as const) { const l=s.l;
    box(kit,s,0,l,0,.5,84.4,top,'limeGrey'); box(kit,s,0,l,-.1,.55,top-.3,top,'limeSand'); box(kit,s,0,l,-.06,0,mid,mid+.3,'limeSand'); const n=Math.round(l/5); for(let i=0;i<=n;i++) { const u=Math.min(l-.18,Math.max(.18,l*i/n)); box(kit,s,u-.18,u+.18,-.09,0,84.4,top,'limeSand'); }
    box(kit,s,0,Math.min(l,19.4),.5,back,84.4,90.95,'pathSand'); } };
/** The school: a wall with green mesh, one gate between two posts. */
export const fenceSchool=(kit:MeshKit,detail:number)=>{ const s=along([-510.6,-895],[-492.5,-871.3],1), y=(u:number)=>81.8+u*.05; // the pavement
  for(const [a,b,top] of [[6,16.9,84.1],[18.1,20.5,84.46],[20.5,29.8,84.67]] as const) { box(kit,s,a,b,0,.25,[y(a)-.6,y(b)-.6],top,'limeSmoke'); rail(kit,s.at(a+.05,.12),s.at(b-.05,.12),[top+.03,top+.03],[85.85,85.85],detail,'ironGreen',.1); if(detail<2) for(let u=a+.1;u<b;u+=2.4) box(kit,s,u,u+.06,.09,.15,top,85.95,'ironGreen'); }
  for(const u of [16.98,18.02]) box(kit,s,u-.14,u+.14,-.02,.28,82,85.25,'limeAsh'); gate(kit,s,17.14,17.88,82.75,82.8,85.1,detail,'ironGreen'); };
/** The long block: a low wall before its front, the high wall of its deck over Rua Aveiro with louvres and a rail. */
export const fenceBlock=(kit:MeshKit,detail:number)=>{ const s=along([-507.5,-736.9],[-463.75,-695],1), foot=(u:number)=>58.4+u*.08, top=(u:number)=>u<17 ? 69.3 : u<33 ? 69.3-(u-17)*.07 : 68.2, cuts=[0,17,33,s.l];
  for(let i=0;i<3;i++) { const a=cuts[i], b=cuts[i+1], h:Ends=[top(a),top(b)]; box(kit,s,a,b,0,.35,[foot(a)-1.2,foot(b)-1.2],h,'limeCream'); box(kit,s,a,b,-.05,.4,h,[h[0]+.12,h[1]+.12],S); rail(kit,s.at(a+.05,.18),s.at(b-.05,.18),[h[0]+.15,h[1]+.15],[h[0]+1,h[1]+1],detail,'iron',.16); }
  // Boards left their joints in the concrete.
  if(!detail) for(let k=1;k<11;k++) for(let i=0;i<3;i++) { const a=cuts[i], b=cuts[i+1], y=(u:number)=>top(u)-k*.85; if(y(b)>foot(b)+.2) box(kit,s,a,b,-.008,0,[y(a),y(b)],[y(a)+.02,y(b)+.02],'limeDark'); }
  box(kit,s,0,24,.35,2.2,57,68.1,C); box(kit,s,24,50,.35,3.6,58,68.1,C); if(detail<2) for(let u=5;u<s.l-3;u+=4.8) { box(kit,s,u,u+1.1,-.02,0,64.2,65.2,'dark'); if(!detail) for(let y=64.3;y<65.2;y+=.16) box(kit,s,u,u+1.1,-.05,-.02,y,y+.05,'limeSmoke'); }
  const f=along([-463.7,-722.1],[-501.1,-754.1],1); for(const [a,b] of [[1,15.4],[19.2,30.8],[34.6,48.4]]) { const y=(u:number)=>66.3-u*.022; box(kit,f,a,b,-2.8,-2.5,[y(a)-.7,y(b)-.7],[y(a)+1,y(b)+1],'limeDark'); } };
