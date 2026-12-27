import { v3 } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Builder } from '../build.ts';

// Campo de Santa Cruz. The white full-size pitch and the two ochre cross
// pitches share a single artificial surface (CMC orthophoto, 2024).
export const sereiaPitch: Builder = (kit, m, ground, detail) => {
  const [width, depth] = m.size, X = width / 2, Z = depth / 2;
  const at = (x: number, z: number, h = 0) => v3(x, h, z - Z);
  const up = v3(0, 1, 0);
  kit.material = 'pitch';
  kit.quad(at(-X,-Z), at(X,-Z), at(X,Z), at(-X,Z), up);
  const bar = (x: number, z: number, a: number, b: number, h: number, w: number) =>
    kit.beam(at(x,z,h), at(a,b,h), w, w, up);
  const post = (x: number, z: number, top: number, r: number) =>
    kit.box(x, z-Z, 0, top, r, r);
  for (const sign of [-1,1]) for (const end of [true,false]) {
    const side = end ? Z : X, count = Math.ceil(2 * side / 3.8), high = end ? 5.5 : 2.4;
    const point = (i: number) => {
      const d = side * (2 * i / count - 1);
      return end ? [sign * X, d] as const : [d, sign * Z] as const;
    };
    for (let i=0; i<count; i++) {
      const [x,z] = point(i), [a,b] = point(i+1);
      kit.material = 'limeSmoke';
      const low = (x: number, z: number) => at(x,z,Math.min(-0.5,ground(x,z-Z)-1));
      kit.quad(low(x,z), low(a,b), at(a,b), at(x,z), end ? v3(sign,0,0) : v3(0,0,sign));
      if (detail === 2) continue;
      kit.material = 'iron';
      post(x,z,high,0.055);
      bar(x,z,a,b,high,0.055);
      if (!detail) {
        for (const h of [0.18,1.15,2.25]) bar(x,z,a,b,h,0.025);
        // Ball-stop net behind each goal, denser at the bottom.
        if (end) {
          for (let h=0.36; h<high; h+=0.36) bar(x,z,a,b,h,0.012);
          for (let j=1; j<10; j++) post(x,z+(b-z)*j/10,high,0.006);
        }
      }
    }
  }
  const line = (x: number, z: number, a: number, b: number, w = 0.13) => {
    const f = w / (2 * Math.hypot(a-x,b-z)), dx = (b-z)*f, dz = (x-a)*f;
    const h = kit.material === 'white' ? 0.025 : 0.015;
    kit.quad(at(x-dx,z-dz,h), at(a-dx,b-dz,h), at(a+dx,b+dz,h), at(x+dx,z+dz,h), up);
  };
  const circle = (x: number, z: number, r: number, from = 0, to = Math.PI*2) => {
    const n = Math.ceil((to-from) * (detail ? 4 : 12));
    for (let i=0; i<n; i++) {
      const a = from + (to-from)*i/n, b = from + (to-from)*(i+1)/n;
      line(x+r*Math.cos(a), z+r*Math.sin(a), x+r*Math.cos(b), z+r*Math.sin(b));
    }
  };
  // The removable short goals are against the touchlines in the air photo.
  const goal = (x: number, z: number, sign: number, small = false) => {
    const w = small ? 3 : 3.66, h = small ? 2 : 2.44;
    const p = (u: number, d = 0) => small ? [x+u,z+sign*d] as const : [x+sign*d,z+u] as const;
    kit.material = 'white';
    for (const k of [-1,1]) {
      post(...p(k*w),h,0.065);
      if (!detail) {
        bar(...p(k*w), ...p(k*w,1.65),0.065,0.075);
        kit.beam(at(...p(k*w),h),at(...p(k*w,1.65)),0.055,0.055,up);
      }
    }
    bar(...p(-w), ...p(w),h,0.13);
    if (!detail) {
      kit.material = 'limeGrey';
      for (let i=1; i<10; i++) bar(...p(-w,1.65-i*0.16), ...p(w,1.65-i*0.16),h*i/10,0.015);
      for (let u=-w; u<w; u+=0.28) kit.beam(at(...p(u),h),at(...p(u,1.65)),0.015,0.015,up);
    }
  };
  if (!detail) for (const x of [-24,24]) {
    kit.material = 'gold';
    circle(x,0,7.5); line(x-19,0,x+19,0,0.09);
    for (const k of [-1,1]) {
      line(x+k*19,-26,x+k*19,26,0.09);
      line(x-12,k*16,x+12,k*16,0.09);
      for (const s of [-1,1]) line(x+12*s,k*16,x+12*s,k*26,0.09);
    }
    for (const k of [-1,1]) goal(x,26*k,k,true);
  }
  kit.material = 'white';
  circle(0,0,9.15); line(0,-26,0,26);
  for (const k of [-1,1]) {
    kit.material = 'white';
    line(50*k,-26,50*k,26); line(-50,k*26,50,k*26);
    for (const [d,w] of [[16.5,20.15],[5.5,9.15]]) {
      const x = k*(50-d);
      line(x,-w,x,w);
      for (const s of [-1,1]) line(x,w*s,50*k,w*s);
    }
    const angle = k > 0 ? Math.PI : 0, arc = Math.acos(5.5/9.15);
    circle(k*39,0,9.15,angle-arc,angle+arc);
    line(k*39,-0.13,k*39,0.13,0.25);
    if (detail < 2) goal(50*k,0,k);
  }
};
