import type { Detail, MeshKit } from '../build.ts';
import type { CompoundRoof, P } from '../city.ts';
import { compoundFaces, elevation, roofHeight, wallProfile } from '../roofPlanes.ts';
import { faceOf } from './estrela.ts';
import { front, v3, window } from './modernParts.ts';

// 442, 2026. DGT planes based at the south-west corner, in the monument's
// compass frame. `floor`: the height of its zero over the sea; `wall`: the paint over the eave;
// `out`: how far the tiles reach past the walls (the laser of 2024 has them about 0.6 m out on three sides).
export function navarroRoof(kit:MeshKit, ring:P[], eave:number, detail:Detail, {floor, wall, out}:{floor:number; wall:string; out:number}) {
  const origin=ring[0];
  const local=(x:number,z:number):P=>[origin[0]+x+258.9,origin[1]+z-278.9];
  const west=(s:number,t:number):P=>[origin[0]+.486*s+.874*t,origin[1]-.874*s+.486*t];
  const westRooms=[6.35,9.95,13.23].map(s=>({
    ring:[west(s-1.09,.29),west(s-1.09,3.54),west(s+1.09,3.54),west(s+1.09,.29)],
    plane:[0,0,39.11-floor] as const,gable:.66,
  }));
  const well={ring:[local(-243.1,265.1),local(-244.87,268.4),local(-241.55,270.18),local(-239.78,266.88)],
    plane:[0,0,34-floor] as const,sunken:true};
  const lantern={ring:[local(-246.89,274.61),local(-248.02,276.75),local(-245.63,278.02),local(-244.5,275.88)],
    plane:[0,0,41.94-floor] as const};
  const model:CompoundRoof={
    slopes:[[-.40656,-.23271,45.922-floor],[.38376,.19614,37.334-floor],
      [.35418,-.39065,37.806-floor],[.18563,-.32562,35.159-floor],
      [-.31313,.5897,56.507-floor],[.95,-.56,20.4-floor]],
    groups:[[0,1,2,4],[3,4,5]],caps:[...westRooms,well,lantern],
  };
  const {slopes,groups}=model;
  const up=v3(0,1,0),at=([x,z]:P,y:number)=>v3(x,y,z);
  const level=(p:P)=>roofHeight(slopes,origin,p,groups);
  for (const {plane,outline} of compoundFaces(ring,model)) {
    kit.material=plane===well.plane?'dark':plane===lantern.plane?'lead':'tile';
    kit.fan(outline.map(p=>at(p,elevation(plane,origin,p))),up);
  }
  // Fill the vertical gap at each break in slope, including inside the well.
  function skirt(points:P[],base:number,inside=false,paint=wall) {
    kit.material=inside?'limeGrey':paint;
    points.forEach((p,i)=>{
      const q=points[(i+1)%points.length],dx=q[0]-p[0],dz=q[1]-p[1];
      const normal=v3(-dz,0,dx).normalize().multiplyScalar(inside?-1:1);
      const line=wallProfile(slopes,origin,p,q,groups);
      const point=(t:number,y:number)=>v3(p[0]+t*dx,y,p[1]+t*dz);
      for (let j=1;j<line.length;j++) {
        const [s,a]=line[j-1],[t,b]=line[j];
        kit.quad(point(s,base),point(t,base),point(t,b),point(s,a),normal);
      }
    });
  }
  skirt(ring,eave);
  // The eave, level all round to the lane, the avenue and the yard: the tiles flatten over the last two metres (the laser has 37.2-37.5 m along
  // all three walls, where the fitted planes run down to 36.4) and go on past the walls. At the back of the yard and the lane the house rises over them.
  const edge=37.27-floor, inner=2.1;
  const moved=(by:number)=>ring.map((p,i):P=>{
    const unit=(q:P,s:P)=>{const l=Math.hypot(s[0]-q[0],s[1]-q[1]);return [(s[0]-q[0])/l,(s[1]-q[1])/l];};
    const e=unit(ring[(i+3)%4],p),g=unit(p,ring[(i+1)%4]),n=[-e[1],e[0]],m=[-g[1],g[0]],k=by/(1+n[0]*m[0]+n[1]*m[1]);
    return [p[0]+(n[0]+m[0])*k,p[1]+(n[1]+m[1])*k];
  });
  const past=moved(out),back=moved(-inner),mid=(a:P,b:P,t:number):P=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  for (const [i,from] of [[3,.16],[0,0],[1,0]]) {
    const q=(i+1)%4,l=Math.hypot(ring[q][0]-ring[i][0],ring[q][1]-ring[i][1]),n=detail===2?2:Math.ceil(l/(detail?4:1.2));
    const cut=(k:number)=>{
      const t=from+(1-from)*k/n,w=mid(ring[i],ring[q],t),b=mid(back[i],back[q],t),h=level(w),hb=level(b),high=h>edge+1;
      return {o:at(mid(past[i],past[q],t),edge),w:at(w,high?edge+.18:Math.max(h,edge+(hb-edge)*out/(out+inner))),b:high||hb>edge+2.4?undefined:at(b,hb)};
    };
    const face=v3(-(ring[q][1]-ring[i][1]),0,ring[q][0]-ring[i][0]).normalize(),low=(p:ReturnType<typeof at>,by:number)=>v3(p.x,p.y-by,p.z);
    for (let k=0;k<n;k++) {
      const a=cut(k),c=cut(k+1);
      kit.material='tile'; kit.quad(a.o,c.o,c.w,a.w,up);
      if (a.b&&c.b) kit.quad(a.w,c.w,c.b,a.b,up);
      if (detail===2) continue;
      kit.quad(low(a.o,.09),low(c.o,.09),c.o,a.o,face);
      kit.material='brickRose'; kit.quad(low(a.w,.1),low(c.w,.1),low(c.o,.09),low(a.o,.09),v3(0,-1,0));
    }
  }
  skirt(well.ring,well.plane[2],true);
  skirt(lantern.ring,lantern.plane[2],false,'limeOld');
  const apex=at(local(-246.26,276.31),42.65-floor);
  kit.material='glass';
  lantern.ring.forEach((p,i)=>kit.tri(at(p,lantern.plane[2]),at(lantern.ring[(i+1)%4],lantern.plane[2]),apex,up));
  for (const room of westRooms) {
    const [a,b,c,d]=room.ring,y=room.plane[2];
    const {f,half}=faceOf(kit,d,a);
    const sill=Math.min(level(a),level(d));
    front(f,-half,half,sill,y,[window(sill+.26,1.04,.58,{frame:.1,bars:[2,2]})],
      {wall:'limeOld',trim:'white',roof:'tile'},detail,{n:1,cellar:false});
    kit.material='limeOld';
    for (const [p,q] of [[a,b],[b,c],[c,d]]) {
      const normal=v3(p[1]-q[1],0,q[0]-p[0]).normalize();
      kit.quad(at(p,level(p)),at(q,level(q)),at(q,y),at(p,y),normal);
    }
    for (const [p,q] of [[d,a],[b,c]]) {
      const peak=v3((p[0]+q[0])/2,y+room.gable,(p[1]+q[1])/2);
      kit.tri(at(p,y),at(q,y),peak,v3(p[1]-q[1],0,q[0]-p[0]).normalize());
    }
  }
}
