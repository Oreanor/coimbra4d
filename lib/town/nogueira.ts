import type { Detail, MeshKit } from './build.ts';
import type { P, RoofPlane } from './city.ts';
import { elevation, roofFaces, roofHeight, wallProfile } from './roofPlanes.ts';
import { deck, faceOf } from './monuments/estrela.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';

// 13881, June 2026, from Rua Pedro Olaio. The two frames stand behind the
// masonry piers. The beam sizes and the run into the site are estimates.
export function nogueiraProps(kit:MeshKit,ring:readonly P[],base:number,foot:number,levels:readonly number[],detail:Detail) {
  if (detail===2 || ring.length!==4 || levels.length!==3 ||
      ring[0][0]!==-475.2 || ring[0][1]!==-264.1 || ring[1][0]!==-483.4 || ring[1][1]!==-253.1) return;
  const {f,half}=faceOf(kit,ring[0],ring[1]);
  // The four blocked arches still have their projecting keys.
  if (detail===0) {
    kit.material='stone';
    const bay=(half-.2)/2;
    for (const k of [-1.5,-.5,.5,1.5]) {
      const u=k*bay;
      const key=(y:number,r:number)=>[f.at(u-r,y,0),f.at(u+r,y,0),f.at(u+r,y,.14),f.at(u-r,y,.14)];
      kit.loft(key(base+2.98,.11),key(base+3.26,.17),[true,true]);
    }
  }
  const low=base+levels[0]-.62, mid=base+levels[0]+levels[1]-.22, high=mid+levels[2];
  const normal=f.at(1,0,0).sub(f.at(0,0,0));
  kit.material='rust';
  // The lowest tie runs below the two pairs of projecting balcony brackets.
  f.block(-half+.16,half-.16,low-.09,low+.09,0,.15);
  for(const y of [low,mid,high])
    kit.beam(f.at(-half+.16,y,-.59),f.at(half-.16,y,-.59),.19,.18,f.out,[true,true]);
  const back=4.75;
  for(const u of [-(half-.2)/2,(half-.2)/2]) {
    kit.beam(f.at(u,foot-.5,-.75),f.at(u,high,-.75),.18,.18,normal,[true,true]);
    kit.beam(f.at(u,foot-.5,-back),f.at(u,mid,-back),.18,.18,normal,[true,true]);
    for(const y of [low,mid]) kit.beam(f.at(u,y,-back),f.at(u,y,-.75),.18,.17,normal,[true,true]);
    for(const [a,b] of [[low,mid],[mid,high]])
      kit.beam(f.at(u,a,-back),f.at(u,b,-.75),.18,.18,normal,[true,true]);
  }
}

// 107, Rua da Nogueira. The ring follows the observed two-storey shops;
// only the outer corner along Carmo and Pedro Olaio carries the upper rows.
export function nogueiraCourt(path:readonly number[],outline:P[]) {
  if (path.join(',')!=='19,20,21,22,9,10,11,12,13,14,18') return;
  // Only the inner corners of the residential storeys move. Keep the
  // original street edge numbers and hence their observed window schedule.
  outline[4]=[-496.25,-261.3];
  outline[5]=[-504.55,-280.2];
  outline[8]=[-501.1,-289.05];
  outline[9]=[-485.35,-299.19];
}

export function nogueiraRoof(kit:MeshKit,r:P[],ledge:number,detail:Detail) {
  const [[x,z],[a,b]]=r,l=Math.hypot(a-x,b-z),ex=(a-x)/l,ez=(b-z)/l;
  const p=(u:number,v:number):P=>[x+ex*u+ez*v,z+ez*u-ex*v];
  const at=([x,z]:P,y:number)=>v3(x,y,z);
  const up=v3(0,1,0);
  const slopes:RoofPlane[]=[[-.27896,-.18063,25.46384],[.22753,.15192,28.35798]];
  const tile=[r[0],p(39.1,0),p(39.1,9.37),r[5],r[6],r[7]];
  kit.material='tile';
  for (const {plane,outline} of roofFaces(tile,slopes))
    kit.fan(outline.map(q=>at(q,elevation(plane,r[0],q))),up);
  kit.material='limeSand';
  for (const [i,q] of tile.entries()) {
    const t=tile[(i+1)%tile.length],dx=t[0]-q[0],dz=t[1]-q[1];
    const line=wallProfile(slopes,r[0],q,t);
    const along=(f:number,h:number)=>v3(q[0]+f*dx,h,q[1]+f*dz);
    for (let k=1;k<line.length;k++) {
      const [u,h]=line[k-1],[v,j]=line[k];
      kit.quad(along(u,ledge),along(v,ledge),along(v,j),along(u,h),v3(-dz,0,dx).normalize());
    }
  }
  function block(ring:P[],base:number,top:number,wall:string,finish:string) {
    kit.material=wall;
    for (const [i,q] of ring.entries()) {
      const t=ring[(i+1)%ring.length];
      kit.quad(at(q,base),at(t,base),at(t,top),at(q,top),v3(q[1]-t[1],0,t[0]-q[0]).normalize());
    }
    deck(kit,ring,top,finish);
  }
  function box(u:number,v:number,w:number,d:number) {
    return [p(u,v),p(u+w,v),p(u+w,v+d),p(u,v+d)];
  }
  for (const [u,v] of [[9.52,4.14],[18.26,4.21],[31.45,2.4],[33.7,4.05],[19.65,7.71],[25.82,7.16]]) {
    const base=roofHeight(slopes,r[0],p(u,v))-.14;
    block(box(u-.16,v-.16,.32,.32),base,28.49,'limeSand','stone');
    if (detail!==2) block(box(u-.21,v-.21,.42,.42),28.49,28.58,'stone','lead');
  }
  block(box(5.9,6.37,9.9,3.54),ledge,28.58,'limeSand','gravel');
  block([p(39.1,0),...r.slice(1,5),p(39.1,9.37)],ledge,26.24,'limeSand','gravel');
  // Clip the two smaller decks to the same inner wall. No sill is hidden
  // inside the floor slab where the two surveyed boundaries cross.
  block([r[22],r[23],r[24],r[0],r[7],r[8],r[9],[-498.1954,-265.72989],[-496.25,-261.3]],ledge,28.32,'limeSand','gravel');
  block([...r.slice(14,19),[-485.35,-299.19],[-490.77443,-295.6977]],ledge,28.38,'limeSand','gravel');
  // Parapet over the two-storey end by Direita, clear of the upper wing.
  if (detail!==2) for (const i of [15,16,17]) {
    const {f,half}=faceOf(kit,r[i],r[i+1]);
    kit.material='iron';
    const n=Math.ceil(2*half/1.35);
    for(let j=0;j<=n;j++) {
      const u=half*(2*j/n-1);
      f.block(u-.034,u+.034,28.35,29.3,-.17,-.1);
    }
    for(const y of [28.58,28.94,29.3]) f.block(-half,half,y-.03,y+.03,-.17,-.1);
  }
  block([[-501.97,-288.22],[-495.9,-292.14],[-499.4,-297.6],[-505.5,-293.65]],37.56,40.44,'white','gravel');
  block([[-505.91,-265.32],[-499,-268.22],[-501.5,-274.1],[-508.41,-271.2]],37.56,40.41,'white','gravel');
}

export function nogueiraRim(kit:MeshKit,ring:P[]) {
  const [a]=ring;
  const level=([x,z]:P)=>24.77067+.0591*(x-a[0])-.06198*(z-a[1]);
  kit.material='yellow';
  for (const [i,p] of ring.entries()) {
    const q=ring[(i+1)%ring.length],{f,half}=faceOf(kit,p,q);
    f.block(-half,half,Math.min(level(p),level(q))-.03,24.87,-.135,.015);
  }
}
