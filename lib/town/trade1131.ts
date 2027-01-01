import type { House, P } from './city.ts';
import type { Look } from './houses.ts';
import { dress } from './castro479.ts';
import { arched, door3, front, G23, hood } from './bandeira540.ts';
import { faceAt, garland, mercury, posy, vase } from './mercury1131.ts';
import { line } from './saragoca510.ts';
import { plan } from './surveyKit.ts';
import { d, w } from './flores483.ts';
import { ball } from './monuments/cruzArms.ts';

// Associação Comercial de Coimbra, Avenida Sá da Bandeira 78-92, as it was built: designed in 1909, opened on 1 January 1912. It stood free, with two windows either side of the middle
// and a gate in each gap (card posted in 1913). The plan of 1934 still has it 21.4 m long; the outer bays of today are later. dossiers/today/avenida-sa-da-bandeira/school-trade-1131.md.
export const TRADE=1006544851, TRADE_YEARS=[1912,1934] as const;
const FROM=4.5, TO=25.5, L=TO-FROM, C=L/2, WINGS=[2.3,5,16,18.7];
const whole=(h:House)=>h.seed===TRADE && h.outline?.length===4 && h.w>29;

const face=()=>front({length:L,floors:[5.45,5.4],
  rows:([[...WINGS.map(u=>d(u,.74,4.05,{colour:'timberDark'})),door3(C-.9,.62,3.55,.6,'timberDark'),door3(C+.9,.62,3.55,.6,'timberDark')],
    [...WINGS.map(u=>w(u,.55,6.45,8.85,G23)),arched(C,1.6,6.55,8.2,1.5,{grid:[4,1]})]]).map(row=>row.sort((a,b)=>a.u-b.u)),
  look:{wall:'limeCream',band:'limeTan',wide:.24,frame:'white',onSteps:true,frontAfar:true},
  draw:({kit,f,y,around,detail})=>{
    kit.material='limeTan'; around(0,L,-1,.75,.06); around(C-2.3,C+2.3,.75,3.6,.1); hood(kit,f,C,2,y+3.6,1.3,.35,.25); hood(kit,f,C,1.84,y+8.2,1.74,.3,.22);
    const posts=[.02,C-3.7,C+3.1,L-.62];
    for(const u of posts) f.block(u,u+.6,y+.75,y+10.5,0,.14);
    if(!detail) { kit.material='limeSmoke'; for(const u of posts) for(let t=1.2;t<5;t+=.5) f.block(u,u+.6,y+t,y+t+.04,.14,.15); }
    line(kit,f,'limeTan',y+5.3,y+5.5,.16);
    // the frieze of dark tiles under the cornice of the wings
    for(const [a,b] of [[.62,C-3.7],[C+3.7,L-.62]] as const) { kit.material='limeTan'; f.block(a,b,y+9.6,y+9.72,0,.1); f.block(a,b,y+10.36,y+10.5,0,.1); kit.material='azulejoBlue'; f.panel(a,b,y+9.72,y+10.36,.02);
      if(!detail) { kit.material='azulejoStraw'; for(let u=a+.3;u<b-.2;u+=.5) { f.panel(u-.12,u+.12,y+9.9,y+10.18,.03); f.panel(u+.2,u+.3,y+9.98,y+10.1,.03); } } }
    kit.material='limeTan'; for(const [a,b] of [[-.05,C-3.7],[C+3.7,L+.05]] as const) { f.slab(a,b,y+10.5,y+10.7,-.3,.25); f.slab(a,b,y+10.7,y+10.95,-.4,.4); }
    // the middle goes up to the carving
    kit.material='limeCream'; f.slab(C-3.4,C+3.4,y+10.1,y+12,-1.2,.05); kit.material='limeTan'; for(const u of [C-3.7,C+3.1]) { f.block(u-.02,u+.62,y+10.1,y+12.4,0,.2); f.slab(u-.02,u+.62,y+12.9,y+13.05,-.4,.25); }
    f.slab(C-3.8,C+3.8,y+12,y+12.4,-1.2,.3); f.slab(C-3.95,C+3.95,y+12.4,y+12.9,-1.2,.5);
    mercury(kit,f,C,y+12.9,detail);
    for(const u of [C-3.39,C+3.41]) posy(kit,f,u,y+13.05,.36,0,detail);
    for(const u of [.32,L-.32]) { kit.material='limeTan'; f.slab(u-.3,u+.3,y+10.95,y+11.15,-.25,.3); vase(kit,f,u,y+11.15,.02,detail); }
    for(const [u,v] of [[C-1.75,9.3],[C,10],[C+1.75,9.3]] as const) posy(kit,f,u,y+v,.42,.2,detail);
    for(const u of WINGS) { kit.material='limeTan'; f.block(u-.85,u+.85,y+9.02,y+9.14,0,.14); f.block(u-.85,u+.85,y+6.12,y+6.3,0,.18); f.block(u-1,u+1,y+4.25,y+4.42,0,.18); garland(kit,f,u,y+9.12,.74,.42,detail); posy(kit,f,u,y+4.42,.34,.06,detail); }
    // the balcony of the middle window
    kit.material='limeTan'; f.slab(C-2.5,C+2.5,y+5.55,y+5.85,-.02,.95); f.slab(C-2.5,C+2.5,y+5.85,y+6.6,.75,.95); for(const u of [C-2.5,C+2.3]) f.slab(u,u+.2,y+5.85,y+6.6,-.02,.75);
    for(const u of [C-2.1,C,C+2.1]) { f.slab(u-.2,u+.2,y+5.1,y+5.55,0,.75); f.slab(u-.16,u+.16,y+4.75,y+5.1,0,.4); }
    if(!detail) { kit.material='limeSmoke'; for(let u=C-2.25;u<C+2.3;u+=.36) f.slab(u,u+.16,y+6,y+6.42,.94,.97); }
    // the gates in the gaps on both sides: piers with a ball, a low wall, iron
    for(const [a,b,c,e] of [[-3.5,-1.1,-FROM,0],[L+1.1,L+3.5,L,L+FROM]] as const) {
      kit.material='limeTan'; for(const [p,q] of [[c,a-.2],[b+.2,e]] as const) f.slab(p,q,y-1.2,y+.45,-.2,.05);
      for(const u of [a,b]) { kit.material='limeTan'; f.slab(u-.2,u+.2,y-1.2,y+2.05,-.3,.1); f.slab(u-.27,u+.27,y+2.05,y+2.18,-.37,.17); const g=faceAt(kit,f,u,y,-.1); ball(g,g.at(0,2.38,0),.21,detail ? 6 : 12,detail ? 3 : 7); }
      if(detail>1) continue; kit.material='iron'; const bars=(p:number,q:number,lo:number,hi:number,step:number)=>{ f.slab(p,q,y+hi-.1,y+hi-.06,-.1,-.06); f.slab(p,q,y+lo+.06,y+lo+.1,-.1,-.06); for(let u=p+.05;u<q;u+=detail ? .6 : step) f.slab(u-.012,u+.012,y+lo,y+hi,-.092,-.068); };
      bars(a+.2,b-.2,-.1,1.95,.14); for(const [p,q] of [[c,a-.2],[b+.2,e]] as const) bars(p,q,.45,1.6,.16);
      if(!detail) f.slab((a+b)/2-.03,(a+b)/2+.03,y-.1,y+2.05,-.11,-.05);
    }
  }});

/** The roof, four slopes over the cornice. */
const slopes=(r:P[],y:number)=>[0,1,2,3].map(k=>plan(r,k).pitch(y,.5,0,r[0]));
/** The plan without its later ends, the ground along the walls cut to match. */
export const trade1934Plot=(h:House):House=>{
  if(!whole(h) || h.front) return h;
  const [a,b,c,e]=h.outline!,at=(p:P,q:P,t:number):P=>[Math.round((p[0]+(q[0]-p[0])*t)*100)/100,Math.round((p[1]+(q[1]-p[1])*t)*100)/100],s=FROM/h.w,t=TO/h.w;
  const ring=[at(a,b,s),at(a,b,t),at(e,c,t),at(e,c,s)],land=h.land?.map(v=>Array.isArray(v) ? v : [v]);
  /** the land at a share of the way along a side */
  const on=(k:number,x:number)=>{ const q=[...land![k],land![(k+1)%4][0]],i=Math.min(q.length-2,Math.floor(x*(q.length-1))),m=x*(q.length-1)-i;return q[i]+(q[i+1]-q[i])*m; };
  const run=(k:number,x0:number,x1:number)=>Array.from({length:8},(_,i)=>Math.round(on(k,x0+(x1-x0)*i/8)*100)/100);
  const top=h.floor+10.95;
  return {...h,outline:ring,at:at(ring[0],ring[1],.5),w:L,joined:[true,true],open:undefined,eaves:undefined,beside:undefined,
    ...(land && {land:[run(0,s,t),on(0,t),run(2,1-t,1-s),on(2,1-s)]}),
    front:{from:TRADE_YEARS[0],whole:true,frame:'white',wall:'white',roof:'eaves',profile:{eaves:top,ridge:top+4.3}}};
};
export const trade1934=(h:House,look:Look):Look=>{
  if(h.seed!==TRADE || h.outline?.length!==4 || h.w>29) return look;
  return {...dress(h,look,face()),chimneys:0,roof:{...look.roof,compound:{slopes:slopes(h.outline!,h.floor+10.95),groups:[[0,1,2,3]]}}};
};
