import type { Detail, MeshKit } from '../build.ts';
import { UP, v3, type V3 } from './medievalKit.ts';
import { cuts, stair, nave, parlour, porch, portal, rise, side, west, type Cut } from './cruzAccess.ts';

// The last bay of the nave goes in under the lower roof of the east end: its ceiling, and what is cut out for it, keep below that roof and
// within its north wall, which stands 1.2 m inside that of the nave; only the side door goes through it.
const END = side[3], LOW = 33, INNER = -5.3;

// Subtract the same doorway from each overlapping skin (exterior, lining,
// plinth, etc.). Work in the monastery frame before the per-volume rotation.
export function pierce(kit: MeshKit, year: number, datum: number, dx = 0, dz = 0, rooms = cuts(year), sill = -Infinity) {
  const raw = kit.tri.bind(kit);
  const boxes = rooms.flatMap((c): Cut[] => c === nave ? [[c[0], END, c[2], c[3], c[4]], [INNER, c[1], c[2], END, LOW], [side[2], c[1], INNER, END, side[4]]] : [c]).map(([l,t,r,b,h]) => [l-dx,t-dz,r-dx,b-dz,h-datum] as const);
  if (!boxes.length) return;
  kit.tri = (a,b,c,out) => {
    const clip = (poly: V3[], index: number): void => {
      if (poly.length < 3) return;
      if (index === boxes.length) {
        for (let i=2;i<poly.length;i++) raw(poly[0],poly[i-1],poly[i],out);
        return;
      }
      const [l,t,r,w,top] = boxes[index];
      if (poly.every(p=>p.x<=l) || poly.every(p=>p.x>=r) || poly.every(p=>p.z<=t)
          || poly.every(p=>p.z>=w) || poly.every(p=>p.y>=top)) return clip(poly,index+1);
      const slice = (axis: 'x'|'y'|'z', edge: number, sign: number) => {
        const keep: V3[] = [], inside: V3[] = [];
        for (let i=0;i<poly.length;i++) {
          const p=poly[i], q=poly[(i+1)%poly.length], u=(p[axis]-edge)*sign, v=(q[axis]-edge)*sign;
          if (u<=0) keep.push(p);
          if (u>=0) inside.push(p);
          if (u*v<0) {
            const cut=p.clone().lerp(q,u/(u-v));
            keep.push(cut); inside.push(cut);
          }
        }
        clip(keep,index+1);
        poly=inside;
      };
      // Cut at the lintel first to preserve large areas of the upper facade.
      slice('y',top,-1); if(Number.isFinite(sill))slice('y',sill,1); slice('x',l,1); slice('x',r,-1); slice('z',t,1); slice('z',w,-1);
    };
    clip([a,b,c],0);
  };
  return () => { kit.tri = raw; };
}

export function passages(kit: MeshKit, datum: number, detail: Detail, rooms: Cut[]) {
  const p = (x:number,y:number,z:number) => v3(x,y-datum,z);
  const panel = (x:number,z:number,X:number,Z:number,lo:number,hi:number,nx:number,nz:number) =>
    kit.quad(p(x,lo,z),p(X,lo,Z),p(X,hi,Z),p(x,hi,z),v3(nx,0,nz));
  const slab = (l:number,t:number,r:number,b:number,h:number, down=false) =>
    kit.quad(p(l,h,t),p(r,h,t),p(r,h,b),p(l,h,b),down?v3(0,-1,0):UP);
  for (const room of rooms) {
    const [l,t,r,b,top] = room;
    const floor = room===west?20.32:room===porch?20.62:room===parlour?20.45:room===rise?20.3:19.34;
    kit.material = room===west?'rough':'plaster';
    if (room===side) {
      panel(l,t,r,t,floor,top,0,1); panel(l,b,r,b,floor,top,0,-1);
    } else {
      panel(l,room===nave?side[3]:t,l,b,floor-.2,top,1,0);
      if(room===nave) { panel(r,t,r,END,floor-.2,LOW,-1,0); panel(r,END,r,b,floor-.2,top,-1,0); }
      else panel(r,t,r,b,floor-.2,top,-1,0);
    }
    if (room===west || room===rise) {
      // Outer cheeks and top are exposed between the independent volumes.
      panel(l-.025,t,l-.025,b,floor-.2,top,-1,0);
      panel(r+.025,t,r+.025,b,floor-.2,top,1,0);
      slab(l-.025,t,r+.025,b,top+.025);
      if(room===rise) panel(l,t,r,t,floor-.2,24.075,0,-1);

    }
    if (room===portal) slab(l,t,r,b,top+.02);
    if (room===nave) {
      panel(INNER,t,r,t,floor,LOW,0,1); panel(l,t,INNER,t,floor,side[4],0,1);
      panel(INNER,END,r,END,LOW,top,0,1); panel(l,END,INNER,END,side[4],top,0,1);
      panel(l,b,portal[0],b,floor,top,0,-1); panel(portal[2],b,r,b,floor,top,0,-1);
      panel(portal[0],b,portal[2],b,portal[4],top,0,-1);
      panel(INNER,t,INNER,END,side[4],LOW,1,0);
      if (!detail) for (let i=0;i<5;i++) {
        const z=-5.4-7.18*i;
        kit.material='stone';
        for(const x of [l+.15,r-.15]) kit.box(x,z,floor-datum,top-datum,.15,.28);
        kit.material='stoneOld';
        kit.box(.49,z,top-datum-.38,top-datum,6.48,.24);
      }
    }
    kit.material = room===parlour?'timber':'stoneOld';
    if(room===nave) { slab(INNER,t,r,END,LOW,true); slab(l,t,INNER,END,side[4],true); slab(l,END,r,b,top,true); }
    else slab(l,t,r,b,top,true);
    kit.material = 'paving';
    if (room===rise && detail) {
      slab(l,-72.6,r,b,floor);
      kit.quad(p(l,floor,-72.6),p(r,floor,-72.6),p(r,24.075,-81),p(l,24.075,-81),UP);
      slab(l,t,r,-81,24.075);
    } else if (room===rise || room===porch || room===parlour) {
      const n=room===rise?20:1, step=room===rise?3.775/20:room===porch?-.17:-.15;
      let z=b;
      for(let i=0;i<=n;i++) {
        const next=i===n?t:room===rise?-72.6-.42*i:room===porch?-6.3:-36.57;
        const h=floor+i*step;
        kit.material=i%2?'stone':'paving'; slab(l,next,r,z,h);
        if(i) panel(l,z,r,z,h-step,h,0,Math.sign(step));
        z=next;
      }
    } else if (room===side) {
      let x=r;
      for(let i=0;i<=6;i++) {
        const next=i===6?l:-6.8-.36*i,h=floor+.16*i;
        kit.material=i%2?'stone':'paving'; slab(next,t,x,b,h);
        if(i) panel(x,t,x,b,h-.16,h,1,0);
        x=next;
      }
    } else slab(l,t,r,b,floor);
    if (!detail && room!==nave && room!==side) {
      for (const z of [t+.1,b-.1]) {
        const h=room===rise && z<t+.3?24.075:floor;
        kit.material='stone';
        for(const x of [l,r]) kit.box(x,z,h-datum,top-datum,.075,.1);
        kit.box((l+r)/2,z,top-datum-.13,top-datum,(r-l)/2,.1);
      }
    }
  }
}

// Return stair at the church end of the west walk. The upper landing is
// on the church side. Dimensions fitted to the two in-game floors.
export function returnStair(kit: MeshKit, datum: number, detail: Detail, dx=0, dz=0) {
  const [l,t,r,b,top] = stair, h = 20.3, mid = (l+r)/2;
  const p = (x:number,y:number,z:number) => v3(x-dx,y-datum,z-dz);
  const wall = (x:number,z:number,X:number,Z:number,lo:number,hi:number,nx:number,nz:number) =>
    kit.quad(p(x,lo,z),p(X,lo,Z),p(X,hi,Z),p(x,hi,z),v3(nx,0,nz));
  const tread = (a:number,c:number,z:number,Z:number,y:number,Y=y) =>
    kit.quad(p(a,y,z),p(c,y,z),p(c,Y,Z),p(a,Y,Z),UP);
  kit.material='plaster';
  wall(l,t,l,b,h,top,1,0); wall(r,t,r,b,h,top,-1,0); wall(l,b,r,b,h,top,0,-1);
  for (const sign of [-1,1]) {
    const x=mid+sign*.085;
    wall(x,t,x,-32.4,h,top,sign,0);
    const a=sign<0?l:mid, c=sign<0?mid:r;
    const H=sign<0?h:h+5.25;
    const bottom=sign<0?h+5.15:h, end=sign<0?top:H;
    for (const n of [-1,1]) wall(a,t+n*.01,c,t+n*.01,bottom,end,0,n);
    kit.material='stone';
    tread(a,c,t,-36.9,H);
    if(detail) tread(a,c,-36.9,-32.4,H,h+2.625);
    else for(let j=0;j<15;j++){
      const z=-36.9+.3*j,y=H-sign*.175*(j+1);
      kit.material=j%2?'paving':'stone';
      tread(a,c,z,z+.3,y);
      wall(a,z,c,z,y+sign*.175,y,0,sign);
    }
    kit.material='plaster';
  }
  wall(mid-.085,-32.4,mid+.085,-32.4,h,top,0,1);
  kit.material='paving'; tread(l,r,-32.4,b,h+2.625);
  kit.material='timber'; tread(r,l,t,b,top);
}
