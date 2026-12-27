// Independent check against the two planes fitted from withheld returns.
// Compare the intersection in plan to shared edges of the actual roof mesh.
import { inside } from '../../../scripts/town/outlines.mjs';

export function crestCollector() {
  const edges = new Map(), crests = [];
  function triangle(position,normal,k) {
    const x = normal.getX(k), z = normal.getZ(k), length = Math.hypot(x,z);
    if (normal.getY(k)<.7 || length<.1) return;
    const points = [k,k+1,k+2].map(i=>[position.getX(i),position.getZ(i),position.getY(i)]);
    const key = points.map(p=>p.map(c=>Math.round(c*1000)).join(','));
    for (let i=0; i<3; i++) {
      const j = (i+1)%3, a=points[i], b=points[j];
      if (Math.hypot(b[0]-a[0],b[1]-a[1])<.01) continue;
      const id = [key[i],key[j]].sort().join('/');
      const other = edges.get(id);
      // The outward normals point away from the seam on a ridge.
      const outward = x*(points[(i+2)%3][0]-a[0])+z*(points[(i+2)%3][1]-a[1]);
      if (outward<=0) continue;
      if (other && (other[0]*x+other[1]*z)/length<-.8) crests.push([a.slice(0,2),b.slice(0,2)]);
      edges.set(id,[x/length,z/length]);
    }
  }
  return { triangle, crests };
}

export function referenceRidge(ring, planes) {
  if (planes?.length!==2) return;
  const [a,b]=planes;
  const d=([x,z])=>(x-ring[0][0])*(a[0]-b[0])+(z-ring[0][1])*(a[1]-b[1])+a[2]-b[2];
  const ends = [];
  for (const [i,p] of ring.entries()) {
    const q=ring[(i+1)%ring.length], u=d(p), v=d(q);
    if (u===0) ends.push(p);
    if (u*v<0) ends.push([p[0]+(q[0]-p[0])*u/(u-v), p[1]+(q[1]-p[1])*u/(u-v)]);
  }
  if (ends.length!==2) return;
  const [[x,z],[u,v]]=ends, length=Math.hypot(x-u,z-v);
  if (length>=3) return { x,z,dx:(u-x)/length,dz:(v-z)/length,length };
}

export function compareRidge(reference, ring, crests) {
  const {x,z,dx,dz,length}=reference;
  const segments = crests.filter(([[a,b],[c,d]])=>inside(ring,(a+c)/2,(b+d)/2));
  if (!segments.length) return;
  let gap=0, angle=0;
  // Sample five interior points on the reference. Use the nearest actual
  // segment, including its finite length. Compare unoriented axes modulo 180°.
  for (const t of [.1,.3,.5,.7,.9]) {
    const px=x+t*length*dx, pz=z+t*length*dz;
    let nearest=Infinity, degrees=0;
    for (const [[a,b],[c,d]] of segments) {
      const u=c-a, v=d-b, l=Math.hypot(u,v);
      const q=Math.max(0,Math.min(1, ((px-a)*u+(pz-b)*v)/(l*l)));
      const dist=Math.hypot(px-a-q*u,pz-b-q*v);
      if (dist<nearest) {
        nearest=dist;
        degrees=Math.acos(Math.min(1,Math.abs((u*dx+v*dz)/l)))*180/Math.PI;
      }
    }
    gap+=nearest/5;
    angle+=degrees/5;
  }
  return { gap, angle };
}
