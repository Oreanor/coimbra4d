import { pierce } from './cruzPassages.ts';
import type { Builder } from '../build.ts';
import { churchFrame } from './cruzForecourt.ts';
import { archCurve, boxFaces, facade, UP, v3, type Facade, type Hole } from './cruzKit.ts';
import { flat, hole, pierced, props, under } from './medievalParts.ts';

import { sides, TOP, TOWER, THICK, DEEP, TOWERS } from './cruzClosePlan.ts';

// The surviving opening sets the envelope. Individual blocks, joints and
// timber work are conjectural. No heraldry, portcullis or battlements.
function gateFinish(f: Facade, o: Hole, depth: number, segments: number) {
  const { kit } = f, { u, half: r, spring, y0 } = o;
  const w = r > 1 ? .33 : .26;
  // Two facets per stone, including the keystone. The recessed joints
  // follow the chords of the opening, so the soffit meets the wall exactly.
  const arc = archCurve(r, o.rise, segments);
  const centre = f.at(u, spring, 0);
  for (let i=0; i<segments; i++) {
    const [x,y] = arc[i], [dx,dy] = [arc[i+1][0]-x,arc[i+1][1]-y];
    const outward = f.at(u-dy,spring+dx,0).sub(centre);
    const section = (t: number, d: number) => {
      const point = (k: number) => f.at(u+(x+dx*t)*k,spring+(y+dy*t)*k,d);
      return { inner:point(1), outer:point(1+w/r), t };
    };
    const joint = .009 / Math.hypot(dx,dy);
    const left = i>0 && i%2===0, right = i<segments-1 && i%2===1;
    const profile = [section(0,left ? .098 : .115)];
    if (left) profile.push(section(joint,.115));
    if (right) profile.push(section(1-joint,.115));
    profile.push(section(1,right ? .098 : .115));
    kit.material = Math.floor(i/2)%4 === 1 ? 'stoneOld' : 'stone';
    for (let j=1; j<profile.length; j++) {
      const {inner:a,outer:b,t:t0} = profile[j-1], {inner:c,outer:d,t:t1} = profile[j];
      kit.quad(a,b,d,c,f.out);
      const start = section(t0,0), end = section(t1,0);
      kit.quad(a,c,end.inner,start.inner,outward.clone().negate());
      kit.quad(b,d,end.outer,start.outer,outward);
    }
  }
  kit.material = 'stoneOld';
  f.block(u-r-w,u+r+w,y0-.28,y0,0,.15);
  const rows = Math.round((spring-y0)/.34), step = (spring-y0)/rows;
  for (const sign of [-1,1]) {
    const edge = u + sign*r;

    for (let j=0; j<rows; j++) {
      const end = edge + sign*(w + (j%2 ? 0 : .065));
      kit.material = j%3 === 1 ? 'stoneOld' : 'stone';
      const base = y0+j*step;
      f.block(Math.min(edge,end),Math.max(edge,end),j ? base+.009 : y0,j===rows-1 ? spring : base+step-.009,0,.115);
      if (j) {
        kit.material = 'stoneDark';
        f.block(Math.min(edge,edge+sign*w),Math.max(edge,edge+sign*w),base-.009,base+.009,0,.098);
      }
    }
    const a = u + sign * .12, b = edge - sign * .025;
    kit.material = 'iron';
    for (const y of [y0+.38,spring-.28]) {
      f.block(Math.min(a,b), Math.max(a,b), y, y+.075, -depth+.025, -depth+.056);
      for (const t of [.1,.8]) {
        const x = a+(b-a)*t;
        f.block(x-.023,x+.023,y+.014,y+.061,-depth+.056,-depth+.078);
      }
    }
  }
  kit.material = 'timber';
  const n = Math.round(r/.205);
  for(let i=1-n; i<n; i++) {
    const x = i*r/n, h = spring + Math.sqrt(r*r-x*x)-.024;
    f.block(u+x-.013,u+x+.013,y0,h,-depth,-depth+.025);
  }
}

export const santaCruzWalls: Builder = (own, it, ground, detail, year) => {
  const { kit, land } = churchFrame(own, it, ground), wall = 'wallRough';
  kit.material = 'stoneOld';
  for(let i=0;i<5;i++) kit.box(-13.9,-34.925+i*.35,-1.34,.98-.16*i,.91,.19);
  pierce(kit,year,19.34,.49,.125);

  for (const { nx,nz,at,mid,half,k,gates,us,box } of sides) {
    const f = nx ? facade(kit, at, mid, nx, 0) : facade(kit, mid, at, 0, nz);
    const g = nx ? facade(kit, at - nx * THICK, mid, -nx, 0) : facade(kit, mid, at - nz * THICK, 0, -nz);
    const foot = under(land, box);
    const doors = gates.map(([a, w, h]) => { const p = nx ? land(at + nx, a) : land(a, at + nz), y = Math.max(foot + 0.2, p); return hole((a - mid) * k, w, y, y + h); }).sort((a, b) => a.u - b.u);
    kit.material = wall;
    const depth = .62;
    if (!detail && doors.length) {
      let start = -half;
      for (const [i,door] of doors.entries()) {
        const end = i+1 < doors.length ? (door.u+doors[i+1].u)/2 : half;
        const segments = 2 * (door.half>1 ? 15 : 11);
        kit.material = wall;
        f.wall(start,end,foot,TOP,[door],segments,{ depth, reveal:'stoneOld', back:'door' });
        gateFinish(f,door,depth,segments);
        start = end;
      }
    } else pierced(f,-half,half,foot,TOP,[doors],detail,{back:'door'});
    kit.material = wall;
    g.panel(-half, half, foot, TOP, 0);
    kit.material = 'stoneOld'; flat(kit, box, TOP);
    if (!detail) {
      const n = Math.ceil(half*2/1.1), w = half*2/n;
      for(let i=0; i<n; i++) f.block(-half+w*i+.012,-half+w*(i+1)-.012,TOP-.19,TOP+.04,-THICK,.063);
    }
    kit.material = wall; props(f, us, 1, DEEP, foot, TOP - 0.5, detail);
    for (const [u, s] of [[-half, -1], [half, 1]]) kit.quad(f.at(u, foot, 0), f.at(u, foot, -THICK), f.at(u, TOP, -THICK), f.at(u, TOP, 0), f.at(s, 0, 0).sub(f.at(0, 0, 0)));
  }
  for (const b of TOWERS) { const foot = under(land, b); kit.material = wall; for (const { f, half } of boxFaces(kit, ...b)) { f.panel(-half, half, foot, TOWER, 0); if (detail < 2) { kit.material = 'stoneOld'; f.block(-half - 0.1, half + 0.1, TOWER - 0.25, TOWER, 0, 0.1); kit.material = wall; } } kit.material = 'stoneOld'; kit.quad(v3(b[0], TOWER, b[1]), v3(b[2], TOWER, b[1]), v3(b[2], TOWER, b[3]), v3(b[0], TOWER, b[3]), UP); }
};
