import { v3, type MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../build.ts';
import type { Ground, P } from '../city.ts';
import { santaAnaCourt, santaAnaTrace } from '../santaAnaTrace.ts';

function wallPath(trace: P[]) {
  const directions = trace.slice(1).map(([x,z],i) => {
    const dx = x - trace[i][0], dz = z - trace[i][1], len = Math.hypot(dx,dz);
    return { x: dx/len, z: dz/len };
  });

  // A single cross section at each bend. Both runs share the same ridge
  // and inside corner, including their heights on the sloping terrain.
  const offsets = trace.map((_,i) => {
    const a = directions[i-1] ?? directions[i], b = directions[i] ?? a;
    const scale = 1 / (1 + a.x*b.x + a.z*b.z);
    return { x: (a.z+b.z)*scale, z: -(a.x+b.x)*scale };
  });
  return { trace, directions, offsets };
}
const enclosure = wallPath(santaAnaTrace), guestCourt = wallPath(santaAnaCourt);

export function santaAnaClose(kit: MeshKit, ground: Ground, detail: Detail) {
  for (const path of [enclosure, guestCourt]) {
    for (let i = 0; i < path.directions.length; i++) run(kit, ground, detail, path, i);
  }
}

function run(kit: MeshKit, ground: Ground, detail: Detail, path: ReturnType<typeof wallPath>, index: number) {
  const { trace, offsets, directions } = path;
  const start = trace[index], end = trace[index+1];
  const dx = end[0] - start[0], dz = end[1] - start[1], length = Math.hypot(dx, dz);
  const ux = dx / length, uz = dz / length, street = v3(-uz, 0, ux);
  const point = (s: number, y: number, depth: number) => {
    const joint = s === 0 ? index : s === length ? index+1 : null;
    if (joint !== null) {
      const [x,z] = trace[joint], offset = offsets[joint];
      return v3(x + offset.x*depth, y, z + offset.z*depth);
    }
    return v3(start[0] + ux*s + uz*depth, y, start[1] + uz*s - ux*depth);
  };
  const level = (s: number) => {
    const p = point(s, 0, 0);
    return ground(p.x, p.z);
  };
  const up = v3(0, 1, 0), back = street.clone().negate();
  // Secco p. 388 n. a. The mark faces the garden corner, well before the turn.
  const carve = path === enclosure && index === 0 && detail === 0;
  const width = 0.54, height = 2.48, mark = length - 4.5;
  const stops = [0, length];
  for (let s = 4; s < length - 1; s += 4) stops.push(s);
  if (carve) stops.push(mark - 0.16, mark + 0.16);
  stops.sort((a, b) => a - b);
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1], b = stops[i], ya = level(a), yb = level(b);
    const at = (s: number, h: number, d = 0) => point(s, ya + (yb - ya) * (s - a) / (b - a) + h, d);
    const face = (lo: number, hi: number, x = a, z = b) =>
      kit.quad(at(x, lo), at(z, lo), at(z, hi), at(x, hi), street);
    kit.material = 'wallRough';
    face(-1.2, 0.32);
    kit.material = 'plaster';
    if (carve && a < mark && b > mark) {
      // Carve the front mesh itself. Both arms share the same recess.
      const l = mark - 0.014, r = mark + 0.014, bottom = 1.18, top = 1.62;
      const low = 1.464, high = 1.492;
      face(0.32, bottom);
      face(top, height);
      for (const [lo, hi] of [[bottom, low], [high, top]]) {
        face(lo, hi, a, l);
        face(lo, hi, r, b);
      }
      const outline = [[l,bottom],[r,bottom],[r,low],[b,low],[b,high],[r,high],
        [r,top],[l,top],[l,high],[a,high],[a,low],[l,low]];
      kit.material = 'stoneDark';
      for (const [x, z, lo, hi] of [[l,r,bottom,top],[a,l,low,high],[r,b,low,high]]) {
        kit.quad(at(x,lo,0.022), at(z,lo,0.022), at(z,hi,0.022), at(x,hi,0.022), street);
      }
      outline.forEach(([s, h], j) => {
        const [t, k] = outline[(j + 1) % outline.length];
        kit.material = k === h && t > s ? 'stone' : 'foot';
        kit.quad(at(s,h), at(t,k), at(t,k,0.022), at(s,h,0.022), v3(ux*(h-k), t-s, uz*(h-k)));
      });
    } else face(0.32, height);
    kit.material = 'plaster';
    kit.quad(at(a,-1.2,width), at(b,-1.2,width), at(b,height,width), at(a,height,width), back);
    kit.material = 'wallCrest';
    for (const [d, normal] of [[0,street],[width,back]] as const) {
      kit.quad(at(a,height,d), at(b,height,d), at(b,height+0.14,width/2), at(a,height+0.14,width/2), normal.clone().add(up));
    }
    for (const s of [a,b]) if ((index === 0 && s === 0) || (index === directions.length-1 && s === length)) {
      const outward = v3(ux, 0, uz).multiplyScalar(s ? 1 : -1);
      kit.material = 'wallRough';
      kit.quad(at(s,-1.2), at(s,height), at(s,height,width), at(s,-1.2,width), outward);
      kit.tri(at(s,height), at(s,height+0.14,width/2), at(s,height,width), outward);
    }
  }
}
