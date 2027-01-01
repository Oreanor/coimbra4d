import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { turned } from '../../src/world3d/landmarks/parts.ts';
import { ball, limb, rose } from './monuments/cruzArms.ts';

// The carving on the front of the Associação Comercial, Avenida Sá da Bandeira 78-92 (designed in 1909, opened in 1912): Mercury seated among children at their trades.
// Off a close photograph by R. Anacleto and a card of 1913, dossiers/today/avenida-sa-da-bandeira/school-trade-1131.md. Large masses only; faces and folds are kept plain.
// Metres from the middle of the front and over the cornice it stands on, `d` towards the street.
type Face=Parameters<typeof limb>[0];
type Seen={ point:(u:number,at:number)=>readonly [number,number] };
/** The wall as a face with its own middle and foot. */
export const faceAt=(kit:MeshKit,f:Seen,mid:number,y:number,d=0):Face=>{
  const at=(u:number,h:number,o:number)=>{ const [x,z]=f.point(mid+u,o+d); return v3(x,y+h,z); };
  return {kit,at,out:at(0,0,1).sub(at(0,0,0))};
};
type Pt=readonly [u:number,y:number,d:number,ru:number,rd:number];

/** The plate behind: a flat block with a bowed hood between two scrolled wings. */
const plate=(g:Face,detail:number)=>{
  const {kit}=g,n=detail ? 5 : 9,top:(readonly [number,number])[]=[[3.0,.02],[2.72,.16],[2.5,.42],[2.42,.72],[1.9,.8],[1.3,.84],[1.18,1.0],[1.16,1.3]];
  const ring=[...top.map(([u,y])=>[u,y] as const),...Array.from({length:n-1},(_,i)=>{ const u=1.16-2.32*(i+1)/n;return [u,1.28+.32*Math.sin(Math.PI*(u+1.28)/2.56)] as const; }),...top.slice().reverse().map(([u,y])=>[-u,y] as const)];
  const poly=(d0:number,d1:number)=>{ for(let i=0;i<ring.length-1;i++) { const [a,b]=[ring[i],ring[i+1]];
    kit.quad(g.at(a[0],0,d1),g.at(b[0],0,d1),g.at(b[0],b[1],d1),g.at(a[0],a[1],d1),g.out);kit.quad(g.at(a[0],0,d0),g.at(b[0],0,d0),g.at(b[0],b[1],d0),g.at(a[0],a[1],d0),g.out.clone().negate());
    const o=g.at(a[1]-b[1],b[0]-a[0],0).sub(g.at(0,0,0));if(o.y<0) o.negate();if(Math.abs(o.y)<1e-6 && o.length()<1e-6) continue;kit.quad(g.at(a[0],a[1],d0),g.at(b[0],b[1],d0),g.at(b[0],b[1],d1),g.at(a[0],a[1],d1),o.add(v3(0,1e-4,0))); } };
  poly(-.3,.05);
  // the hood over the head, on small blocks
  for(let i=0;i<n;i++) { const at=(t:number,h:number,d:number)=>g.at(-1.28+2.56*t,1.24+.32*Math.sin(Math.PI*t)+h,d),[a,b]=[i/n,(i+1)/n];
    kit.quad(at(a,0,.4),at(b,0,.4),at(b,.13,.4),at(a,.13,.4),g.out);kit.quad(at(a,.13,-.34),at(b,.13,-.34),at(b,.13,.4),at(a,.13,.4),v3(0,1,0));kit.quad(at(a,0,.05),at(b,0,.05),at(b,0,.4),at(a,0,.4),v3(0,-1,0));kit.quad(at(a,0,-.34),at(b,0,-.34),at(b,.13,-.34),at(a,.13,-.34),g.out.clone().negate());
    if(!detail) { const t=(i+.5)/n,w=.035;kit.quad(at(t-w,-.11,.33),at(t+w,-.11,.33),at(t+w,0,.33),at(t-w,0,.33),g.out);for(const s of [-1,1]) kit.quad(at(t+s*w,-.11,.05),at(t+s*w,-.11,.33),at(t+s*w,0,.33),at(t+s*w,0,.05),g.at(s,0,0).sub(g.at(0,0,0))); } }
  for(const s of [-1,1]) { kit.quad(g.at(s*1.28,1.24,-.34),g.at(s*1.28,1.24,.4),g.at(s*1.28,1.37,.4),g.at(s*1.28,1.37,-.34),g.at(s,0,0).sub(g.at(0,0,0)));
    // the scroll at the end of each wing
    const turns=detail ? 7 : 16;limb(g,Array.from({length:turns},(_,i)=>{ const a=i/(turns-1)*Math.PI*2.6,r=.2-.15*i/(turns-1);return [s*(2.3+Math.sin(a)*r),.6+Math.cos(a)*r,.09,.045,.06] as Pt; }),detail ? 4 : 6); }
};

export const mercury=(kit:MeshKit,f:Seen,mid:number,y:number,detail:number,stone='limeSmoke')=>{
  const g=faceAt(kit,f,mid,y);kit.material=stone;plate(g,detail);if(detail>1) return;
  const n=detail ? 5 : 11,l=(...p:Pt[])=>limb(g,p,n),head=(u:number,h:number,d:number,r:number)=>ball(g,g.at(u,h,d),r,detail ? 6 : 12,detail ? 4 : 8);
  // Mercury: a broad chest turned a little, the head to his left under a winged cap
  l([-.03,.36,.16,.2,.13],[-.01,.52,.18,.17,.13],[.02,.68,.2,.2,.14],[.04,.82,.19,.25,.13],[.05,.91,.17,.14,.09],[.07,.99,.18,.07,.07]);
  head(.09,1.09,.21,.105);l([.07,1.11,.21,.16,.17],[.072,1.135,.21,.155,.165],[.075,1.15,.21,.105,.11],[.08,1.19,.21,.095,.1],[.085,1.225,.21,.055,.06]);
  for(const s of [-1,1]) l([.08+s*.08,1.15,.2,.02,.03],[.08+s*.13,1.17,.18,.035,.025],[.08+s*.2,1.2,.16,.03,.02],[.08+s*.26,1.24,.15,.01,.01]);
  // one arm out with the staff, one resting on a sack
  l([-.08,.84,.19,.09,.09],[-.2,.82,.2,.088,.085],[-.34,.66,.24,.065,.065],[-.44,.58,.27,.055,.055],[-.6,.68,.28,.045,.045],[-.69,.74,.28,.055,.05]);
  l([.16,.85,.19,.09,.09],[.29,.81,.2,.088,.085],[.44,.64,.23,.065,.065],[.5,.56,.25,.055,.055],[.42,.47,.3,.045,.045],[.36,.45,.32,.055,.05]);
  l([-.5,.42,.22,.018,.018],[-.69,.74,.3,.018,.018],[-.82,.97,.3,.018,.018]);
  for(const s of [-1,1]) l([-.7,.76,.32,.014,.014],[-.74+s*.06,.84,.32,.016,.016],[-.78,.91,.32,.014,.014],[-.81+s*.05,.97,.32,.012,.012]);
  for(const s of [-1,1]) l([-.81,.95,.3,.02,.02],[-.82+s*.09,1.03,.28,.035,.015],[-.83+s*.16,1.06,.27,.01,.01]);
  // the knees wide, a cloth over the hips that falls to his left
  l([-.08,.4,.2,.13,.12],[-.24,.43,.34,.1,.1],[-.33,.42,.4,.085,.085],[-.36,.25,.34,.065,.07],[-.4,.1,.3,.045,.05],[-.47,.04,.35,.06,.035]);
  l([.08,.4,.2,.13,.12],[.25,.38,.35,.1,.1],[.34,.35,.4,.085,.085],[.27,.2,.35,.065,.07],[.18,.08,.31,.045,.05],[.1,.04,.36,.06,.035]);
  l([-.22,.45,.26,.05,.08],[0,.38,.33,.09,.09],[.25,.44,.29,.08,.09],[.5,.34,.22,.12,.08],[.72,.16,.18,.13,.07],[.92,.05,.16,.08,.05]);
  l([.05,.33,.3,.05,.06],[.02,.2,.28,.08,.05],[-.02,.07,.25,.1,.05],[-.02,.02,.22,.1,.04]);
  l([.52,.16,.16,.16,.1],[.56,.34,.18,.19,.13],[.56,.47,.18,.13,.1],[.57,.52,.18,.05,.05]);
  // a child reading, with a dog behind it
  const child=(u:number,s:number,lean:number)=>{ const q=(a:number,h:number,d:number,r:number,t:number):Pt=>[u+s*a,h,d,r,t];
    l(q(0,.06,.17,.13,.11),q(lean*.4,.2,.18,.125,.11),q(lean,.33,.18,.11,.09),q(lean*1.1,.39,.18,.05,.05));head(u+s*lean*1.35,.48,.2,.095);
    l(q(lean+.06,.33,.22,.045,.045),q(lean+.2,.22,.28,.04,.04),q(lean+.33,.25,.3,.035,.035));
    l(q(.04,.09,.22,.075,.07),q(.26,.17,.29,.06,.06),q(.4,.05,.28,.045,.045),q(.5,.03,.3,.045,.03));l(q(.02,.06,.16,.07,.06),q(.3,.06,.2,.055,.05),q(.52,.04,.2,.04,.03)); };
  child(-1.45,1,.03);l([-1.17,.16,.28,.03,.1],[-1.04,.3,.3,.03,.12],[-.95,.4,.3,.025,.1]);
  l([-2.35,.12,.13,.08,.07],[-2.1,.17,.16,.11,.09],[-1.8,.16,.16,.11,.09],[-1.62,.1,.14,.06,.06]);l([-2.12,.2,.17,.07,.07],[-2.2,.32,.2,.075,.075],[-2.28,.34,.22,.05,.05],[-2.36,.31,.23,.03,.03]);l([-2.16,.38,.19,.02,.02],[-2.13,.44,.18,.02,.015]);
  // a grown girl leaning on a bale, a child at its other end
  l([1.18,.1,.14,.17,.12],[1.24,.26,.17,.15,.12],[1.34,.42,.19,.13,.1],[1.38,.49,.19,.05,.05]);head(1.43,.58,.21,.1);l([1.33,.63,.19,.05,.05],[1.3,.52,.15,.05,.05],[1.27,.42,.12,.03,.03]);
  l([1.38,.43,.23,.05,.05],[1.58,.3,.28,.042,.042],[1.74,.3,.29,.035,.035]);l([1.1,.08,.18,.1,.08],[.98,.05,.22,.08,.05],[.86,.03,.2,.05,.03]);
  l([1.45,.12,.14,.1,.1],[1.6,.14,.16,.14,.13],[1.8,.14,.16,.14,.13],[1.93,.12,.14,.09,.1]);
  child(2.3,-1,.14);
};

/** A bunch of roses with a leaf to each side, as over the windows and on the corners. */
export const posy=(kit:MeshKit,f:Seen,u:number,y:number,half:number,d:number,detail:number,stone='limeSmoke')=>{
  if(detail>1) return;
  const g=faceAt(kit,f,u,y,d),r=half*.36;kit.material=stone;
  limb(g,[[-half*.8,r*.5,.02,r*.5,.05],[0,r*.9,.05,r*1.1,.09],[half*.8,r*.5,.02,r*.5,.05]],detail ? 4 : 8);if(detail) return;
  for(const [a,b,c] of ([[-.62,.55,.05],[0,.8,.1],[.62,.55,.05],[-.32,1.35,.06],[.32,1.35,.06]] as const).slice(0,half<.35 ? 3 : 5)) rose(g,half*a,r*b+r*.35,c,r);
  if(half>.35) for(const s of [-1,1]) limb(g,[[s*half*.75,r*.5,.04,r*.35,.03],[s*half*1.05,r*.05,.05,r*.3,.03],[s*half*1.2,-r*.7,.03,r*.06,.01]],detail ? 4 : 6);
};

/** The three bunches on the head of a window: one over the middle, one on either shoulder. */
export const garland=(kit:MeshKit,f:Seen,u:number,y:number,half:number,drop:number,detail:number)=>{
  posy(kit,f,u,y,.36,.12,detail);for(const s of [-1,1]) posy(kit,f,u+s*half,y-drop,.22,.12,detail);
};
/** A stone vase full of roses on a pier of the parapet. */
export const vase=(kit:MeshKit,f:Seen,u:number,y:number,d:number,detail:number)=>{
  const [x,z]=f.point(u,d),n=detail>1 ? 5 : detail ? 8 : 14;kit.material='limeSmoke';
  turned(kit,x,z,[[.2,y],[.2,y+.07],[.11,y+.13],[.16,y+.24],[.31,y+.42],[.36,y+.58],[.3,y+.62],[0,y+.66]],n);
  if(detail>1) return;
  const g=faceAt(kit,f,u,y+.66,d),k=detail ? 4 : 7;
  for(let i=0;i<k;i++) { const a=i/k*Math.PI*2;if(detail) ball(g,g.at(Math.cos(a)*.24,.06,Math.sin(a)*.24),.14,6,4);else rose(g,Math.cos(a)*.26,.06,Math.sin(a)*.26,.14); }
  if(detail) ball(g,g.at(0,.2,0),.16,6,4);else rose(g,0,.2,.05,.16);
};
