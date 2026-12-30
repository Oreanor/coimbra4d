import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import type { Detail, MeshKit } from './build.ts';
import type { House, P, RoofPlane } from './city.ts';
import { mass, sideOf, UP, glazed } from './monuments/eastParts.ts';

// Stadium, present day. Profiles from the 2024 cloud in metres above sea
// level. s follows edge zero, t points into the plot.
const twin=1659344371, tent=2105802160, lights=107386626, barrel=1607971630;
export const isArena=(h:House)=>!!h.outline && (h.seed===twin || h.seed===tent);
function frame(r:P[]) {
  const [[x,z],[a,b]]=r,l=Math.hypot(a-x,b-z),dx=(a-x)/l,dz=(b-z)/l;
  const p=(s:number,t:number):P=>[x+s*dx+t*dz,z+s*dz-t*dx];
  const point=(s:number,t:number,y:number)=>{const [u,v]=p(s,t);return v3(u,y,v)};
  return {dx,dz,p,point};
}

export function arena(k:MeshKit,h:House,detail:Detail) {
  const r=h.outline!, {p,point}=frame(r), foot=h.foot-.3;
  const deck=(ring:P[],top:number,roof='concrete')=>mass(k,{ring,top,foot,wall:'white',roof,parapet:0},detail);
  // Linearly interpolate the two gables independently to keep the surveyed
  // corners even where long walls are not quite parallel.
  function span(a:P,b:P,c:P,d:P,levels:number[],bands:number,wide:boolean) {
    const mix=(u:P,v:P,t:number):P=>[u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t];
    const at=(i:number,j:number,y=levels[i])=>{
      const t=i/(levels.length-1),[x,z]=mix(mix(a,b,t),mix(d,c,t),j);
      return v3(x,y,z);
    };
    for(let i=0;i<levels.length-1;i++){
      k.material='white';
      k.quad(at(i,0),at(i+1,0),at(i+1,1),at(i,1),UP);
      for(const j of [0,1]){
        const n=at(i,j).sub(at(i,1-j));
        k.quad(at(i,j,foot),at(i+1,j,foot),at(i+1,j),at(i,j),n);
      }
      if(detail===2)continue;
      k.material=wide?'glassRoof':'concrete';
      for(let j=wide?.5:1;j<bands;j++){
        const s=j/bands,offset=wide?.009:.0008;
        const pt=(i:number,t:number)=>at(i,t,levels[i]+.024);
        k.quad(pt(i,s-offset),pt(i+1,s-offset),pt(i+1,s+offset),pt(i,s+offset),UP);
      }
    }
    for(const i of [0,levels.length-1]){
      const u=at(i,0).sub(at(levels.length-1-i,0));u.y=0;
      k.material='white';
      k.quad(at(i,0,foot),at(i,1,foot),at(i,1),at(i,0),u);
      k.material='concrete';
      k.beam(at(i,0),at(i,1),.16,.19,UP);
    }
  }
  if(h.seed===tent) {
    span(r[0],r[1],r[2],r[3],[25.15,27.34,29.3,31.09,32.66,31.09,29.3,27.34,25.15],12,false);
  } else {
    const a=p(-1.05,16.76),b=r[2],c=r[5],d=r[8];
    span(a,b,c,d,[26.08,28.74,26.12,28.74,26.08],9,true);
    deck([r[10],a,d,r[9]],25.06);
    deck([b,r[3],r[4],c],25.04);
    const left=p(-.08,9.42),right=p(35.71,9.42);
    // The asymmetric ridge of the entrance block runs across the other two.
    span(left,r[0],r[1],right,[26.98,27.58,28.2,28.76,28.09],0,false);
    deck([left,right,b,r[11]],22.99);
    deck([d,c,r[6],r[7]],22.92);
    for(const [x,z,w] of [[-.08,9.42,5.25],[29,9.42,6.6],[-1.28,62.76,5.5],[28.7,62.76,6.92]]) {
      const t=z<20?16.64:70.43;
      deck([p(x,z+.02),p(x+w,z+.02),p(x+w,t),p(x,t)],23.95);
    }
    if(detail<2)for(let i=0;i<7;i++){
      const t=28+i*5.82;
      const panel=(s:number,v:number)=>point(36.05+s+v*.39,t+v-s*.39,26.64-s*.87);
      k.material='glass';
      k.quad(panel(0,0),panel(1.69,0),panel(1.69,4.52),panel(0,4.52),UP);
      k.material='ironWhite';
      for(const v of [0,2.26,4.52]){
        const a=panel(0,v),b=panel(1.69,v);
        k.beam(a,b,.09,.11,UP);
        for(const u of [a,b])k.beam(u,u.clone().setY(25.02),.085,.085,b.clone().sub(a));
      }
    }
  }
  // The old entry axis on the avenue is provisional. The long wings do
  // not carry rows of inferred domestic windows.
  const {f}=sideOf(k,r[0],r[1]), base=h.seed===tent?20.28:21.09;
  glazed(f,-2.35,2.35,base,base+2.7,{pane:[1.18,2.15],back:-.05,frame:'iron'},detail);
  k.material='concrete';
  f.block(-2.51,2.51,base+2.7,base+2.83,0,.52);
  const n=h.seed===tent?1:4;
  for(let i=0;i<n;i++)f.block(-2.57,2.57,foot,base-i*.17,0,.62+i*.32);
}

const curve=[[0,26.42],[4,27.42],[8,27.99],[12,28.23],[15,28.17],[19,27.64],[22,27.03],[26,25.61]];
export function stadiumPlot(h:House):House {
  if(!h.outline || (h.seed!==lights && h.seed!==barrel))return h;
  const profile=h.front?.profile,m=profile?.measured;
  if(!m || !profile || !h.front)return h;
  const {p,dx,dz}=frame(h.outline);
  let outline=h.outline,roof=m.roof;
  if(h.seed===lights){
    if(roof.panels?.length!==17)return h;
    const r=outline;
    outline=[r[0],p(48.45,0),p(48.45,7.06),...r.slice(3)];
    // Fit all eight rows around the short lights and recessed yard.
    const broken=[[2,10.4],[16.4,6.8],[28.4,13.8],[48,3.45]];
    const sections=[[22.1,2.34,24.1,1.28],[2,4.87,10.4,1.28],[22.1,5,24.1,1.28],
      ...[7.62,10.28,18.94,21.65].flatMap(t=>broken.map(([s,w])=>[s,t,w,1.35])),
      [2,13.48,49.5,1.36],[2,16.14,49.5,1.36],
      ...[13.3,25.55,45.1].flatMap(s=>[[s,9.7,2.08,1.35],[s,21.81,2.08,1.4]]),
      [13.9,3.2,1.14,1.2],[7.8,.35,1.1,1.33]];
    const panels=sections.map(([s,t,w,d])=>({
      kind:'skylight' as const,corner:p(s,t),across:[dz*d,-dx*d] as P,up:[dx*w,dz*w] as P
    }));
    roof={...roof,panels};
  } else {
    const slopes=curve.slice(1).map(([v,h],i):RoofPlane=>{
      const [u,y]=curve[i],m=(h-y)/(v-u);
      return [m*dz,-m*dx,y-u*m];
    });
    roof={...roof,slopes,groups:[slopes.map((_,i)=>i)]};
  }
  return {...h,outline,front:{...h.front,profile:{...profile,measured:{...m,outline,roof}}}};
}

export function stadiumTrim(k:MeshKit,h:House,detail:Detail) {
  if(!h.outline || (h.seed!==lights && h.seed!==barrel))return;
  const {p,point}=frame(h.outline);
  if(h.seed===lights && h.front?.profile?.measured?.roof.panels?.length===29){
    mass(k,{ring:[p(48.45,0),p(60.86,0),p(60.53,7.93),p(55.2,7.77),p(48.45,7.06)],
      top:25.41,foot:h.foot-.22,wall:'white',roof:'concrete',parapet:.22},detail);
  }
  if(h.seed!==barrel || detail!==0)return;
  k.material='ironWhite';
  for(let i=0;i<48;i++){
    const s=.26+i*.39,end=Math.min((23.42+.144*s)/1.01656,(23.96-s)/.247)-.06;
    for(let j=1;j<curve.length;j++){
      const [a,y]=curve[j-1],[b,z]=curve[j],t=Math.min(b,end);
      if(t<=a)break;
      k.beam(point(s-.115*a,a,y+.02),point(s-.115*t,t,y+.02+(z-y)*(t-a)/(b-a)),.052,.052,UP);
    }
  }
}
