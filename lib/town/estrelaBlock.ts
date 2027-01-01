import { onFloor } from './sameFloor.ts';
import type { House, P, RoofPanel, RoofPlane } from './city.ts';

// Rua da Estrela 761, the stepped block opposite the palace. Planes in
// metres relative to the first surveyed vertex, heights on the city datum.
const outline:P[]=[[-249.8,191.8],[-246.1,212.3],[-239.3,211.4],[-239.3,205.9],[-236.1,205.9],[-235.6,208.2],[-227,207.7],[-227,198.2],[-229.2,198.2],[-229.2,196.8],[-232.9,196.8],[-232.9,189.5],[-245.2,189]];

function frame(r:P[]) {
  const [[x,z],[a,b]]=r,l=Math.hypot(a-x,b-z),e=(a-x)/l,s=(b-z)/l;
  const at=(u:number,v:number):P=>[x+u*e+v*s,z+u*s-v*e];
  const box=(u:number,v:number,w:number,d:number)=>[at(u,v),at(u+w,v),at(u+w,v+d),at(u,v+d)];
  const light=(u:number,v:number,w:number,d:number):RoofPanel=>({
    kind:'skylight',corner:at(u,v),across:[e*w,s*w],up:[s*d,-e*d]});
  const stack=(u:number,v:number,h:number,w=.6,d=.6)=>({
    ring:box(u-w/2,v-d/2,w,d),plane:[0,0,h] as RoofPlane,chimney:true});
  return {light,stack};
}

export function estrelaBlock(h:House):House {
  const old=h.lidar;
  if(h.seed!==723529224 || !onFloor(h,46.34) || h.floors!==4 || h.front || old?.eaves!==59.7 ||
     old.ridge!==63.1 || old.parts || old.planes || old.compound ||
     JSON.stringify(h.outline)!==JSON.stringify(outline)) return h;
  const {light,stack}=frame(outline);
  return {...h,lidar:{eaves:59.7,ridge:65.16,compound:{finish:'tile',
    // Street hip, transverse ridge, stepped rear and northern wing.
    // The lower strip at the back is visible from the upper garden.
    groups:[[0,1,2,3],[0,4,5,6],[7,8,9,10],[11,12,13,14],[15]],
    slopes:[[.66093,-.05914,59.04657],[-.67984,.0691,64.39694],[.25528,.56358,59.27497],[-.04931,-.69312,73.84177],
      [.04744,.6764,58.3254],[-.0559,-.6483,69.20185],[-.68279,.02869,70.12384],
      [.61947,-.1892,54.01134],[-.74689,.0293,73.85879],[.07211,.68312,53.94673],[-.03198,-.63689,70.03144],
      [-.22842,-.6603,64.82822],[.63654,-.09723,56.70482],[-.69751,-.02154,70.54842],[.18729,.658,61.89521],
      [0,0,57.95]],
    panels:[light(6.15,2.15,1.22,1.05),light(9.36,1.86,1.16,1.11),
      light(11.9,6.46,1.04,.83),light(12.1,7.99,1.02,.92),light(12.76,9.57,.79,.78)],
    caps:[stack(18.14,15.39,65.16,1.43,1.51),stack(3.21,14.24,62.55,.62,.68),
      stack(8.39,11.58,63,.51,.51),stack(18.25,6.23,61.2,.65,.59)]}}};
}

