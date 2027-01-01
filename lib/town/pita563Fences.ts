import { Vector3 } from 'three';
import type { P } from './city.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { bar } from './henriques621Fences.ts';
import { plan, turned } from './surveyKit.ts';

// What stands between the houses of Travessa Coelho da Rocha and under the block on the slope, 2026, ticket 563. By rays from the
// Street View of April 2014 and January 2022, give or take 0.4 m. Absolute heights.
type Ends = readonly [number,number];
const run=(kit:MeshKit,a:P,b:P,foot:Ends,head:Ends,half:number,mat:string)=>{ kit.material=mat; bar(kit,a,b,foot,head,half); };
const mid=(a:P,b:P,k:number):P=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
/** The yard between the garage and the corner house: a grey rendered wall, pierced blocks of clay on its head, white pipes at both ends. */
export const fenceYard=(kit:MeshKit,detail:number)=>{ const a:P=[-1156.66,381.07], b:P=[-1151.5,379.2], y=(k:number)=>38.9-.45*k;
  run(kit,a,b,[36.7,36],[y(0),y(1)],.1,'limeSand'); run(kit,a,b,[y(0)+.29,y(1)+.29],[y(0)+.34,y(1)+.34],.07,'terracotta'); const n=detail ? 9 : 27; for(let i=0;i<=n;i++) { const p=mid(a,b,Math.min(.985,i/n)), q=mid(a,b,Math.min(1,i/n+.015)), h=y(i/n); run(kit,p,q,[h,h],[h+.3,h+.3],.05,'terracotta'); }
  if(!detail) for(let i=0;i<n;i++) { const p=mid(a,b,i/n), q=mid(a,b,(i+1)/n), h=y(i/n); run(kit,p,q,[h+.05,h+.22],[h+.08,h+.25],.03,'terracotta'); run(kit,p,q,[h+.22,h+.05],[h+.25,h+.08],.03,'terracotta'); }
  if(detail<2) for(const [k,top] of [[.01,39.2],[.97,38.6]] as const) { const p=mid(a,b,k); run(kit,[p[0]+.05,p[1]+.13],[p[0]+.13,p[1]+.1],[36.6,36.6],[top,top],.04,'ironWhite'); } };
/** Across the lane, behind a strip of grass: a wall of rough stone that holds the hill, one arched hollow in it. */
export const fenceLane=(kit:MeshKit,detail:number)=>{ const line:readonly (readonly [P,number])[]=[[[-1161,383.4],37.9],[[-1163,385.3],38.4],[[-1168.4,385.7],39.35],[[-1171,388],40.1]], M='slabPale';
  for(let i=0;i+1<line.length;i++) { const [a,f]=line[i], [b,g]=line[i+1]; if(i!==1) { run(kit,a,b,[f-.6,g-.6],[f+1.65,g+1.55],.25,M); continue; }
    const cut:readonly Ends[]=[[0,.38],[.38,.62],[.62,1]]; for(const [p,q] of cut) { const y=(k:number)=>f+(g-f)*k, t=(k:number)=>1.65-.1*k, top=(k:number)=>y(k)+t(k), c=mid(a,b,p), d=mid(a,b,q); if(p!==.38) run(kit,c,d,[y(p)-.6,y(q)-.6],[y(p)+t(p),y(q)+t(q)],.25,M);
      else { run(kit,c,d,[y(p)-.6,y(q)-.6],[y(p)+.3,y(q)+.3],.25,M); const n=detail ? 3 : 8, h=(k:number)=>.85+.45*Math.sin(Math.PI*k); for(let j=0;j<n;j++) { const u=j/n, v=(j+1)/n; run(kit,mid(c,d,u),mid(c,d,v),[y(p)+h(u),y(p)+h(v)],[top(p+(q-p)*u),top(p+(q-p)*v)],.25,M); } run(kit,[c[0],c[1]-.35],[d[0],d[1]-.35],[y(p)-.2,y(q)-.2],[y(p)+1.6,y(q)+1.6],.1,'rubbleDark'); } } }
  if(detail) return;
  // Courses of stones of every length, a little forward of the mortar.
  let n=7; const any=()=>(n=(n*73+41)%997)/997;
  for(let i=0;i+1<line.length;i++) { const [a,f]=line[i], [b,g]=line[i+1], l=Math.hypot(b[0]-a[0],b[1]-a[1]), s=b[0]<a[0] && b[1]>=a[1] ? -1 : 1, out:P=[-(b[1]-a[1])/l*s*.26,(b[0]-a[0])/l*s*.26];
    for(let r=0;r<5;r++) for(let u=any()*.2;u+.25<l;) { const w=Math.min(l-u,.28+any()*.42), k=u/l, k1=(u+w)/l, h=.05+any()*.05, y=(t:number)=>f+(g-f)*t+.02+r*.31; u+=w+.03+any()*.04; if(i===1 && k1>.37 && k<.63 && r<4) continue; const c=(t:number):P=>{ const m=mid(a,b,t); return [m[0]+out[0],m[1]+out[1]]; };
      run(kit,c(k),c(k1),[y(k)+h-.04,y(k1)+h-.04],[y(k)+.3,y(k1)+.27+h*.3],.03,['wall','stoneSe','limeHoney','rubbleGrey'][Math.floor(any()*4)]); } } };
/** Under 512: the floor of its terrace over the slope, a rail of five bars on the edge. */
export const apron512=(kit:MeshKit,o:readonly P[],detail:number)=>{ const s=plan([...o],2), t=plan([...o],1), D=2.2, far:P[]=[t.at(-.2,-D),t.at(t.l+1,-D),s.at(s.l+.6,-D)], near:P[]=[o[1],o[2],s.at(s.l+.6,0)];
  const v=(p:P,y:number)=>new Vector3(p[0],y,p[1]); kit.material='concrete'; for(let i=0;i<2;i++) { const q=turned([near[i],near[i+1],far[i+1],far[i]]), up=(y:number)=>q.map(p=>v(p,y)); kit.loft(up(63),up(66.98),[true,true]); }
  for(let i=0;i<2;i++) { const a=far[i], b=far[i+1]; kit.material='sheetGrey'; for(let k=1;k<=5;k++) { if(detail && k%2===0) continue; const y=66.98+k*.21; bar(kit,a,b,[y-.035,y-.035],[y,y],.02); } if(detail<2) { const l=Math.hypot(b[0]-a[0],b[1]-a[1]), n=Math.round(l/2); for(let k=0;k<=n;k++) { const p=mid(a,b,k/n); bar(kit,p,[p[0]+.05,p[1]],[66.98,66.98],[68.05,68.05],.025); } } } };
