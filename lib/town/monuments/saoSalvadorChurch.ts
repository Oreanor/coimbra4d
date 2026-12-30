import type { Builder } from '../build.ts';
import { facade, UP, v3 } from './medievalKit.ts';
import { archAt } from '../glazing.ts';
import { archSegments, corbels, hole, hood, orders, pierced } from './medievalParts.ts';

// Plot 1334. The present church occupies the strip between 2624 and 4134.
// DGT LO-175361, CMC 2024 and the two western views in the 2025 survey.
export const saoSalvadorChurch: Builder = (kit, _it, ground, detail) => {
  const axis = .445, half = 6.46, left = axis-half, right = axis+half, back = -19.77, front = .27;
  const height = (x: number, z: number) => Math.min(12.726 + .436*x, 13.113 - .435*x) - .0175*z;
  const eave = (x: number, z: number) => v3(x, height(x,z), z);
  const foot = -2.5;
  // A single continuous gable covers all three aisles. The north side steps
  // back at the corner of the house above the square.
  for (const [side, z0, z1] of [[left, front, -4.8], [-6.76, -4.8, back], [right, front, back]]) {
    const sign = Math.sign(side);
    kit.material = 'white';
    kit.quad(v3(side,foot,z0), v3(side,foot,z1), eave(side,z1), eave(side,z0), v3(sign,0,0));
    kit.material = 'tile';
    const x = side + sign*.06;
    kit.quad(eave(x,z0), eave(x,z1), eave(axis,z1), eave(axis,z0), UP);
    if (detail < 2) {
      kit.material = 'stone';
      kit.beam(eave(x,z0), eave(x,z1), .12, .17, UP);
    }
  }
  kit.material = 'white';
  kit.quad(v3(left,foot,-4.8),v3(-6.76,foot,-4.8),eave(-6.76,-4.8),eave(left,-4.8),v3(0,0,1));
  for (const x of [-6.76,right]) {
    kit.quad(v3(axis,foot,back),v3(x,foot,back),eave(x,back),eave(axis,back),v3(0,0,-1));
  }
  kit.material = 'tile';
  kit.beam(eave(axis,front), eave(axis,back), .17, .14, UP);

  const lower = facade(kit, axis, .65, 0, 1), upper = facade(kit, axis, front, 0, 1);
  kit.material = 'white';
  for (const sign of [-1,1]) {
    facade(kit, axis+sign*half, .65, sign, 0).panel(sign>0 ? 0 : front-.65, sign>0 ? .65-front : 0, foot, 7.08, 0);
    const x = sign*4.85;
    const o = hole(x, .62, 4.27, 4.99);
    pierced(lower, x-1.61, x+1.61, foot, 7.06, [[o]], detail, {depth:.44, trim:'stone', w:.09});
    if (detail === 0) {
      const rim = (angle:number, width:number) => {
        const r=.34+.067*Math.cos(4*angle)+width;
        return lower.at(x+r*Math.cos(angle),4.63+r*Math.sin(angle),.096);
      };
      for (let i=0;i<32;i++) {
        const a=i*Math.PI/16, b=(i+1)*Math.PI/16;
        kit.material='stone';
        kit.quad(rim(a,0),rim(b,0),rim(b,.116),rim(a,.116),lower.out);
        kit.material='dark';
        kit.tri(lower.at(x,4.63,.036),rim(a,0),rim(b,0),lower.out);
      }
      kit.material = 'white';
    }
  }
  const door = hole(0,4.35,1.04,6.12);
  kit.material = 'stoneOld';
  if (!detail) lower.wall(-3.24,3.24,foot,7.06,[door],10);
  else lower.panel(-3.24,3.24,foot,7.06,0);
  orders(lower,door,3,.32,.34,detail,{shaft:'stone',lintel:3.85});
  hood(lower,door,.19,.15,detail,'stone');
  if (!detail) {
    kit.material = 'door';
    lower.fill(hole(0,2.25,1.04,4.06,.22),-1.23,9);
    kit.material = 'stone';
    lower.block(-2.87,-1.23,3.79,3.96,-.17,.23);
    lower.block(1.23,2.87,3.79,3.96,-.17,.23);
    kit.material = 'dark';
    lower.block(-.018,.018,1.04,4.06,-1.23,-1.20);
    for (const x of [-.83,-.29,.29,.83]) for (const y of [1.37,2.25,3.13]) {
      kit.material = 'door';
      lower.block(x-.205,x+.205,y-.21,y+.37,-1.23,-1.18);
    }
  }
  corbels(lower,-half,half,6.92,detail,{m:'stone',h:.38,d:.29,shelf:.15,step:.63});
  kit.material = 'stoneOld';
  kit.quad(lower.at(-half,7.075,.29),lower.at(half,7.075,.29),upper.at(half,7.15,0),upper.at(-half,7.15,0),UP);
  // The landing crosses the door. On the higher side a few lower treads
  // disappear into the pavement.
  const base = Math.min(ground(-3.25,3.6),ground(3.25,3.6),-.4)-.4;
  const steps = detail===2 ? 1 : 10;
  for (let i=0;i<steps;i++) lower.block(-3.7,3.7,base,1.04-i*.17,i ? .76+(i-1)*.28 : -.04,.76+i*.28);

  kit.material = 'white';
  const lights = [-4.25,0,4.25].map(x=>hole(x,x===0 ? 1.65 : 1.12,7.44,x===0 ? 9.98 : 9.18,.23));
  pierced(upper,-half,half,7,10.18,[lights],detail,{trim:'stone',w:.14,back:'glass',depth:.24});
  if (detail<2) {
    const d = detail===0 ? -.215 : .08, segments = archSegments(lights, detail);
    kit.material = 'white';
    for (const o of lights) {
      for (const j of [-.5, 0, .5]) {
        const centre = o.u + o.half*j, left = centre - .019, right = centre + .019;
        // The narrow edge meets the same polygonal arch as the glass.
        const top = Math.min(archAt(o, segments, left), archAt(o, segments, right));
        upper.block(left, right, o.y0, top, d, d+.035);
      }
      for(let y=o.y0+.42;y<o.spring;y+=.43) upper.block(o.u-o.half,o.u+o.half,y-.019,y+.019,d,d+.035);
    }
  }
  kit.material = 'white';
  for (const sign of [-1,1]) {
    const x = sign*half, a = sign*1.78;
    kit.quad(upper.at(x,10.18,0),upper.at(a,10.18,0),upper.at(a,12.76,0),upper.at(x,10.37,0),upper.out);
    kit.quad(upper.at(x,10.18,-.21),upper.at(a,10.18,-.21),upper.at(a,12.76,-.21),
      upper.at(x,10.37,-.21),v3(0,0,-1));
    kit.quad(upper.at(x,10.37,0),upper.at(a,12.76,0),upper.at(a,12.76,-.21),
      upper.at(x,10.37,-.21),UP);
    kit.material='stone';
    kit.beam(upper.at(x,10.37,.05),upper.at(a,12.76,.05),.18,.17,UP);
    upper.block(a-.12,a+.12,7.17,13.43,0,.21);
    kit.material='white';
  }
  const niche = hole(0,1.16,10.77,12.6);
  pierced(upper,-1.78,1.78,10.18,13.39,[[niche]],detail,{trim:'stone',w:.19,back:'stoneDark',depth:.5});
  kit.material='stone';
  upper.block(-.93,.93,10.57,10.76,0,.32);
  upper.block(-2,2,13.33,13.57,0,.29);
  kit.tri(upper.at(-1.78,13.57,0),upper.at(1.78,13.57,0),upper.at(0,14.55,0),upper.out);
  upper.block(-1.78,1.78,12.67,13.42,-.33,0);
  facade(kit,axis,front-.33,0,-1).panel(-1.78,1.78,12.1,13.57,0);
  kit.tri(upper.at(-1.78,13.57,-.33),upper.at(1.78,13.57,-.33),upper.at(0,14.55,-.33),v3(0,0,-1));
  for(const s of [-1,1]) {
    kit.quad(upper.at(s*1.78,13.57,0),upper.at(0,14.55,0),
      upper.at(0,14.55,-.33),upper.at(s*1.78,13.57,-.33),UP);
  }
  for(const s of [-1,1]) kit.beam(upper.at(s*1.82,13.57,.14),upper.at(0,14.55,.14),.2,.23,UP);
  kit.box(axis,front+.055,14.38,14.85,.32,.225);
  kit.box(axis,front+.02,14.85,16.67,.095,.095);
  kit.box(axis,front+.02,15.92,16.1,.64,.095);
};
