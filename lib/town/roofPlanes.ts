import { ShapeUtils, Vector2 } from 'three';
import type { P, RoofPlane, CompoundRoof } from './city.ts';

/** Use a local origin so the slope coefficients can be rounded without
 * tilting an entire neighbourhood about the origin of the town. */
export function elevation(plane: RoofPlane, origin: P, p: P) {
  return plane[2] + plane[0]*(p[0]-origin[0]) + plane[1]*(p[1]-origin[1]);
}

export function roofHeight(planes: readonly RoofPlane[], origin: P, p: P, groups?: number[][]) {
  if (groups) {
    let top = -Infinity;
    for (const group of groups) {
      let level = Infinity;
      for (const i of group) level = Math.min(level, elevation(planes[i],origin,p));
      top = Math.max(top,level);
    }
    return top;
  }
  let h = Infinity;
  for (const plane of planes) h = Math.min(h, elevation(plane, origin, p));
  return h;
}

// Clip to the half-plane where this face is below its neighbour. Both
// faces meet on the same line, even with an offset ridge or unequal pitch.
function below(polygon: P[], origin: P, plane: RoofPlane, other: RoofPlane) {
  return clip(polygon, p => elevation(plane, origin, p) - elevation(other, origin, p));
}

function clip(polygon: P[], d: (p: P)=>number) {
  const clipped: P[] = [];
  for (let i=0; i<polygon.length; i++) {
    const p = polygon[i], q = polygon[(i+1)%polygon.length];
    const a = d(p), b = d(q);
    if (a<=0) clipped.push(p);
    if (a*b<0) {
      const t = a/(a-b);
      clipped.push([p[0]+(q[0]-p[0])*t, p[1]+(q[1]-p[1])*t]);
    }
  }
  return clipped;
}

/** One convex face can cut a re-entrant outline in two disjoint pieces.
 * Triangulate such outlines first to avoid bridging the gap. */
export function roofFaces(ring: P[], planes: readonly RoofPlane[]) {
  const convex = ring.every(([x,z],i) => {
    const [u,v] = ring[(i+1)%ring.length], [a,b] = ring[(i+2)%ring.length];
    return (u-x)*(b-v)-(v-z)*(a-u) <= 1e-8;
  });
  const bases = convex ? [ring] : ShapeUtils.triangulateShape(ring.map(p => new Vector2(...p)), [])
    .map(tri => tri.map(i => ring[i]));
  return pitched(bases,ring[0],planes);
}

function pitched(bases: P[][], origin: P, planes: readonly RoofPlane[]) {
  const faces: { plane: RoofPlane; outline: P[] }[] = [];
  for (const plane of planes) for (const base of bases) {
    let outline = base;
    for (const other of planes) {
      if (plane !== other) outline = below(outline, origin, plane, other);
      if (outline.length<3) break;
    }
    if (outline.length>=3) faces.push({ plane, outline });
  }
  return faces;
}

/** Where the actual planes meet the wall. Include a break only if the
 * intersection is on the roof, not above it under an extrapolated plane. */
export function wallProfile(planes: readonly RoofPlane[], origin: P, p: P, q: P, groups?: number[][]) {
  const at = (t: number): P => [p[0]+t*(q[0]-p[0]), p[1]+t*(q[1]-p[1])];
  const cuts = [0,1];
  for (let i=0; i<planes.length; i++) for (let j=i+1; j<planes.length; j++) {
    const a = elevation(planes[i], origin, p)-elevation(planes[j], origin, p);
    const b = elevation(planes[i], origin, q)-elevation(planes[j], origin, q);
    if (a*b>=0) continue;
    const t = a/(a-b), w = at(t);
    if (Math.abs(elevation(planes[i],origin,w)-roofHeight(planes,origin,w,groups))<1e-7) cuts.push(t);
  }
  return cuts.sort((a,b)=>a-b).filter((t,i,v)=>!i || t-v[i-1]>1e-9)
    .map(t => [t,roofHeight(planes,origin,at(t),groups)] as const);
}

/** The parts set into or onto a roof, each with its ring in the one direction the cut and the cheeks are drawn in. A plan given the other way round used to leave
 * the roof lying over a sunken terrace and to turn the cheeks inside out. */
export const capsOf = (model?: Pick<CompoundRoof, 'caps'>) => (model?.caps ?? []).map((cap) =>
  cap.ring.reduce((sum, p, i) => { const q = cap.ring[(i + 1) % cap.ring.length]; return sum + p[0] * q[1] - q[0] * p[1]; }, 0) > 0 ? { ...cap, ring: [...cap.ring].reverse() } : cap)
  .flatMap((cap): Cap[] => cap.hipRise || cap.ring.length < 5 ? [cap] : convexParts(cap.ring).map((part) => ({ ...cap, ...part })));

type Cap = NonNullable<CompoundRoof['caps']>[number] & { /** the sides that only part one piece of it from the next, by the corner each starts at: no wall there */ inner?: readonly number[] };

/** The hole for a cap is cut side by side, which is right only where it has no corner turned inwards: an L of a plant room came out with its notch filled aslant.
 * Such a ring is parted along the side that runs into the corner. A ring without one comes back as it is. */
export function convexParts(ring: P[]): { ring: P[]; inner?: number[] }[] {
  type Corner = { p: P; inner?: boolean };
  const done: Corner[][] = [], left: Corner[][] = [ring.map((p) => ({ p }))];
  while (left.length) {
    const r = left.pop()!, n = r.length, at = (i: number) => r[(i + n) % n].p;
    // the ring runs so that a corner turned outwards has a negative turn; one of under 5 cm is a slip of the pen
    const i = done.length + left.length > 40 ? -1 : r.findIndex((_, k) => {
      const [o, p, q] = [at(k - 1), at(k), at(k + 1)], turn = (p[0] - o[0]) * (q[1] - p[1]) - (p[1] - o[1]) * (q[0] - p[0]);
      return turn > 0.05 * Math.hypot(q[0] - o[0], q[1] - o[1]);
    });
    if (i < 0) { done.push(r); continue; }
    const o = at(i - 1), p = at(i), d = [p[0] - o[0], p[1] - o[1]];
    let hit: { j: number; s: number; t: number } | undefined;
    for (let k = 1; k < n - 1; k++) {
      const a = at(i + k), b = at(i + k + 1), e = [b[0] - a[0], b[1] - a[1]], D = d[0] * e[1] - d[1] * e[0];
      if (Math.abs(D) < 1e-9) continue;
      const t = ((a[0] - p[0]) * e[1] - (a[1] - p[1]) * e[0]) / D, s = ((a[0] - p[0]) * d[1] - (a[1] - p[1]) * d[0]) / D;
      if (t > 1e-6 && s > -1e-6 && s < 1 + 1e-6 && (!hit || t < hit.t)) hit = { j: (i + k) % n, s, t };
    }
    if (!hit) { done.push(r); continue; }
    const { j, s } = hit, a = r[j], b = r[(j + 1) % n], run = (from: number, to: number) => { const out: Corner[] = []; for (let k = from; ; k = (k + 1) % n) { out.push(r[k]); if (k === to) return out; } };
    const X: P = [p[0] + d[0] * hit.t, p[1] + d[1] * hit.t], next = (j + 1) % n;
    // the corner it meets, where it meets one, else a new one on that side
    const first = run(i, j), second = run(next, (i + n - 1) % n);
    if (s < 1e-3) left.push([...first.slice(0, -1), { p: a.p, inner: true }], [a, ...second, { p, inner: true }]);
    else if (s > 1 - 1e-3) left.push([...first, { p: b.p, inner: true }], [...second, { p, inner: true }]);
    else left.push([...first, { p: X, inner: true }], [{ p: X, inner: a.inner }, ...second, { p, inner: true }]);
  }
  return done.length === 1 ? [{ ring }] : done.map((r) => ({ ring: r.map(({ p }) => p), inner: r.flatMap(({ inner }, k) => inner ? [k] : []) }));
}

/** Add a branch by keeping the old face wherever ANY new pitch lies
 * below it. On the remainder the new branch wins. The pieces are convex
 * and disjoint, including at a valley or a crossing of several ridges. */
export function compoundFaces(ring: P[], model: CompoundRoof) {
  const { slopes, groups } = model, caps = capsOf(model);
  const branch = (indices: number[]) => indices.map(i=>slopes[i]);
  const origin=ring[0];
  let pieces=roofFaces(ring,branch(groups[0]));
  for (const indices of groups.slice(1)) {
    const next=branch(indices);
    const out: typeof pieces=[];
    for (const piece of pieces) {
      const {plane}=piece;
      if (next.includes(plane)) {
        out.push(piece);
        continue;
      }
      let rest=piece.outline;
      for (const q of next) {
        const keep=below(rest,origin,q,plane);
        if (keep.length>=3) out.push({plane,outline:keep});
        rest=below(rest,origin,plane,q);
        if (rest.length<3) break;
      }
      if (rest.length>=3) out.push(...pitched([rest],origin,next));
    }
    pieces=out;
  }

  // Cut the actual footprint out of the pitched roof. The vertical
  // reveals are built separately from the roof profile along each edge.
  for (const cap of caps) {
    const out: typeof pieces=[];
    for (const {plane,outline} of pieces) {
      // Avoid slicing distant faces on every successive dormer of a row.
      if (cap.ring.some(([x,z],i)=>{
        const [u,v]=cap.ring[(i+1)%cap.ring.length];
        return outline.every(p=>(u-x)*(p[1]-z)-(v-z)*(p[0]-x)>=0);
      })) {
        out.push({plane,outline});
        continue;
      }
      let rest=outline;
      for (const [i,[x,z]] of cap.ring.entries()) {
        const [u,v]=cap.ring[(i+1)%cap.ring.length];
        const side=([a,b]:P)=>(u-x)*(b-z)-(v-z)*(a-x);
        const keep=clip(rest,p=>-side(p));
        if (keep.length>=3) out.push({plane,outline:keep});
        rest=clip(rest,side);
        if (rest.length<3) break;
      }
    }
    if (cap.hipRise && cap.ring.length>4) {
      // A tent over a tower of many sides: every side climbs to one point over the middle.
      const r=cap.ring,n=r.length,top:P=[r.reduce((s,p)=>s+p[0],0)/n,r.reduce((s,p)=>s+p[1],0)/n];
      for (const [i,p] of r.entries()) {
        const q=r[(i+1)%n],x=q[1]-p[1],z=p[0]-q[0],f=cap.hipRise/(x*(top[0]-p[0])+z*(top[1]-p[1]));
        out.push({outline:[p,q,top],plane:[cap.plane[0]+x*f,cap.plane[1]+z*f,cap.plane[2]+f*(x*(origin[0]-p[0])+z*(origin[1]-p[1]))]});
      }
    } else if (cap.hipRise && cap.ring.length===4) {
      // Use the short sides as the two triangular ends. Retain the lower
      // plane at every corner, even on an inclined long dormer.
      const length=(p:P,q:P)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
      const r=cap.ring,rise=cap.hipRise;
      const [a,b,c,d]=length(r[0],r[1])>=length(r[1],r[2])?r:[r[1],r[2],r[3],r[0]];
      const cut=Math.min(.46,length(b,c)/2/length(a,b));
      const ridge=(f:number):P=>[(a[0]+d[0])*(1-f)/2+(b[0]+c[0])*f/2,
        (a[1]+d[1])*(1-f)/2+(b[1]+c[1])*f/2];
      const front=ridge(cut),back=ridge(1-cut);
      for (const outline of [[a,b,back,front],[b,c,back],[c,d,front,back],[d,a,front]]) {
        const [p,q,t]=outline, x=q[1]-p[1], z=p[0]-q[0];
        const f=rise/(x*(t[0]-p[0])+z*(t[1]-p[1]));
        out.push({outline,plane:[cap.plane[0]+x*f,cap.plane[1]+z*f,
          cap.plane[2]+f*(x*(origin[0]-p[0])+z*(origin[1]-p[1]))]});
      }
    } else if (cap.gable && cap.ring.length===4) {
      // The first edge climbs the main roof. Each lateral lip meets
      // the little ridge halfway across the width of the dormer.
      const [a,b,c,d]=cap.ring;
      const front:P=[(a[0]+d[0])/2,(a[1]+d[1])/2];
      const back:P=[(b[0]+c[0])/2,(b[1]+c[1])/2];
      const rise=cap.gable;
      const face=(p:P,q:P):RoofPlane=>{
        const x=q[1]-p[1],z=p[0]-q[0];
        const f=rise/(x*(front[0]-p[0])+z*(front[1]-p[1]));
        return [cap.plane[0]+x*f,cap.plane[1]+z*f,
          cap.plane[2]+f*(x*(origin[0]-p[0])+z*(origin[1]-p[1]))];
      };
      out.push({plane:face(a,b),outline:[a,b,back,front]},
        {plane:face(c,d),outline:[front,back,c,d]});
    } else out.push({plane:cap.plane,outline:cap.ring});
    pieces=out;
  }
  return pieces;
}
