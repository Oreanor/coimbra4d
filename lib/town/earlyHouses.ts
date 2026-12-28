import { v3, type V3 } from '../../src/world3d/landmarks/meshKit.ts';
import { turned, type Facade } from '../../src/world3d/landmarks/parts.ts';
import type { MeshKit } from './build.ts';
import type { Hole } from './houses.ts';

// Evidence and limits by phase: sites/catalog/facts/early-houses.md.
// Dimensions, choices and placement within a plot are illustrative.
const up = v3(0, 1, 0);
type Roll = (i: number) => number;

/** A stone sill in pieces. The two lips leave a real recess at the plane of the shutters. */
function shopSill(f: Facade, a: number, b: number, y: number, shut: boolean) {
  const { kit, at } = f;
  const n = Math.max(2, Math.round((b-a)/.76));
  kit.material = 'stoneDark';
  kit.quad(at(a,y+.017,0),at(b,y+.017,0),at(b,y+.017,-.22),at(a,y+.017,-.22),up);
  for (let k=0; k<n; k++) {
    const l = a+(b-a)*k/n+.005, r = a+(b-a)*(k+1)/n-.005;
    kit.material = k%2 ? 'stoneOld' : 'stone';
    const lip = (front: number,back: number) => {
      kit.quad(at(l,y+.05,front),at(r,y+.05,front),at(r,y+.05,back),at(l,y+.05,back),up);
      f.panel(l,r,y+.012,y+.05,front);
    };
    lip(0,-.095);
    kit.quad(at(l,y+.012,-.095),at(r,y+.012,-.095),at(r,y+.05,-.095),at(l,y+.05,-.095),f.out.clone().negate());
    if (!shut) lip(-.165,-.22);
  }
}

/** Preserve the old opening around a later narrow door or high light. */
function patch(f: Facade, o: Hole, y: number, left: number, right: number, ceiling: number, simple: boolean) {
  const old = o.infill!;
  const a = Math.max(left,o.u-old.half), b = Math.min(right,o.u+old.half);
  const low = y+old.y0, top = simple ? y+old.y1 : Math.min(ceiling-.16,y+old.y1);
  if (a >= o.u-o.half || b <= o.u+o.half || top <= low) return;
  const { kit } = f;
  const course = (l: number, r: number, bottom: number, head: number, i: number) => {
    if (r-l < .03 || head-bottom < .025) return;
    kit.material = 'rubbleDark';
    f.panel(l,r,bottom,head,simple ? .05 : .039);
    if (simple) return;
    const n = Math.max(1,Math.round((r-l)/.47));
    const joint = (j: number) => {
      const offset = ((old.seed+i*13+j*23)%11-5)*.032;
      return l+(r-l)*(j+(j && j<n ? (i%2 ? .12 : -.12)+offset : 0))/n;
    };
    for (let k=0; k<n; k++) {
      kit.material = ['rubbleGrey','rough','stoneOld','foot'][(i*3+k+old.seed) & 3];
      f.panel(joint(k)+.009,joint(k+1)-.009,bottom+.009,head-.009,.048);
    }
  };
  const n = simple ? 1 : Math.max(1,Math.round((top-low)/.27));
  for (let i=0; i<n; i++) {
    const level = (j: number) => low+(top-low)*(j+(j>0 && j<n ? ((old.seed+j*5)%7-3)*.06 : 0))/n;
    const lo = level(i), hi = level(i+1);
    const sill = Math.min(hi,Math.max(lo,y+o.y0)), head = Math.max(lo,Math.min(hi,y+o.y1));
    course(a,b,lo,sill,i);
    course(a,o.u-o.half,sill,head,i);
    course(o.u+o.half,b,sill,head,i);
    course(a,b,head,hi,i);
  }
  kit.material = 'timber';
  if (!simple) f.block(a,b,top,top+.14,0,.065);
}

/** Relief stays inside the reveal, including on a narrow lane. */
export function earlyOpening(f: Facade, o: Hole, y: number, left: number, right: number, ceiling: number, simple: boolean) {
  if (o.infill) patch(f,o,y,left,right,ceiling,simple);
  if (simple) return;
  const a = o.u-o.half, b = o.u+o.half, low = y+o.y0, top = y+o.y1;
  const { kit } = f;
  if (o.pane === 'taberna') shopSill(f,a,b,low,o.trade==='shut');
  if (o.pane !== 'taberna' && o.pane !== 'door') return;
  kit.material = 'timber';
  if (!o.rise) {
    f.panel(a,b,top-.12,top,0);
    kit.quad(f.at(a,top-.12,0),f.at(b,top-.12,0),f.at(b,top-.12,-.094),f.at(a,top-.12,-.094),up.clone().negate());
  }
  const posts = o.pane === 'taberna' ? .105 : .075;
  for (const x of [a,b-posts]) {
    kit.material = 'stoneOld';
    f.panel(x,x+posts,low,low+.24,-.01);
    kit.material = 'timber';
    const head = o.rise ? top : top-.12;
    f.panel(x,x+posts,low+.24,head,-.01);
    const edge = x===a ? x+posts : x, normal = f.at(o.u,0,0).sub(f.at(edge,0,0));
    kit.quad(f.at(edge,low,-.01),f.at(edge,head,-.01),f.at(edge,head,-.09),f.at(edge,low,-.09),normal);
  }
}

export function plankDoor(f: Facade, a: number, b: number, low: number, top: number, d: number) {
  const { kit } = f;
  const count = Math.max(4, Math.round((b-a)/.19));
  kit.material = 'timberDark';
  f.panel(a,b,low,top,d+.003);
  for(let i=0;i<count;i++) {
    kit.material = i%3 ? 'door' : 'timber';
    f.panel(a+(b-a)*i/count+.007,a+(b-a)*(i+1)/count-.007,low,top,d+.008);
  }
  kit.material = 'timberDark';
  for (const height of [.33,top-low-.34]) {
    const end = a+Math.min(.38,(b-a)*.32);
    f.panel(a,end,low+height,low+height+.052,d+.015);
  }
}

/** Cantaber suggests planted compartments in the water, not a transferable plan. */
export function basin(kit: MeshKit, opening: V3[], y: number, late: boolean, roll: Roll) {
  const span = Math.min(...opening.map((p,i)=>p.distanceTo(opening[(i+1)%4])));
  const dry = late && roll(183)<.76;
  const garden = !late && span>2.65 && roll(184)<.55;
  const centre = opening.reduce((c,p)=>c.add(p),v3(0,0,0)).multiplyScalar(.25);
  const ring = (scale: number, height: number) => opening.map(p=>centre.clone().lerp(p,scale).setY(y+height));
  const size = Math.min(.8,1-.48/span), inner = size-.26/span;
  if (inner < .2) return;
  const rim = dry ? .12 : .19;
  const outside = ring(size,rim), inside = ring(inner,rim);
  kit.material = dry ? 'stoneDark' : 'stone';
  kit.loft(ring(size,.03),outside);
  const foot = ring(inner,.03);
  for (let i=0; i<4; i++) {
    const j = (i+1)%4;
    kit.quad(foot[i],foot[j],inside[j],inside[i],centre.clone().sub(inside[i]));
    kit.quad(outside[i],outside[j],inside[j],inside[i],up);
  }
  kit.material = dry ? 'earth' : 'water';
  kit.fan(ring(inner,rim-.045),up);
  if (!garden) return;
  kit.material = 'stoneOld';
  kit.loft(ring(inner*.48,.03),ring(inner*.48,.29),[false,true]);
  kit.material = 'earth';
  kit.fan(ring(inner*.39,.3),up);
  kit.material = 'leaf';
  turned(kit,centre.x,centre.z,[[.13,y+.3],[.26,y+.49],[.15,y+.66],[0,y+.72]],7);
}

/** Water jar. Local evidence for the neck, handle and painted bands only. */
function jar(kit: MeshKit, p: V3, along: V3, painted: boolean) {
  const { x,y,z } = p;
  kit.material = painted ? 'clay' : 'clayPale';
  turned(kit,x,z,[[.09,y],[.145,y+.14],[.14,y+.23],[.065,y+.32],[.062,y+.415],[.077,y+.45],[.056,y+.45]],10);
  kit.material = 'dark';
  turned(kit,x,z,[[.055,y+.452]],10);
  const normal = along.clone().cross(up);
  const at = (u: number,h: number) => p.clone().addScaledVector(along,u).addScaledVector(up,h);
  const handle = [at(.057,.39),at(.133,.38),at(.19,.31),at(.184,.25),at(.13,.21)];
  kit.material = painted ? 'clay' : 'clayPale';
  for (let i=1;i<handle.length;i++) kit.beam(handle[i-1],handle[i],.034,.028,normal,[true,true]);
  if (painted) {
    kit.material = 'white';
    for (const h of [.338,.369]) turned(kit,x,z,[[.067,y+h],[.067,y+h+.012],[0,y+h+.012]],10);
  }
}

/** Paving follows the four walls, with an optional unpaved bed on larger plots. */
export function pavedCourt(kit: MeshKit, corners: V3[], roll: Roll) {
  const lengths = corners.map((p,i)=>p.distanceTo(corners[(i+1)%4]));
  const w = Math.min(lengths[0],lengths[2]), d = Math.min(lengths[1],lengths[3]);
  const nx = Math.max(3,Math.round(w/(.55+.24*roll(190))));
  const nz = Math.max(3,Math.round(d/(.42+.2*roll(191))));
  const y = corners[0].y+.04;
  const point = (s: number,t: number) => corners[0].clone().lerp(corners[1],s)
    .lerp(corners[3].clone().lerp(corners[2],s),t).setY(y);
  const planting = Math.min(w,d)>3.15 && roll(81)<.7;
  const mx = Math.max(1,Math.round(nx*.26)), mz = Math.max(1,Math.round(nz*.26));
  for (let j=0;j<nz;j++) {
    const joint = (i: number) => (i+(i===0 || i===nx || i===mx || i===nx-mx ? 0 : j%2 ? .18 : -.12))/nx;
    for (let i=0;i<nx;i++) {
      if (planting && i>=mx && i<nx-mx && j>=mz && j<nz-mz) continue;
      const a = joint(i)+.008/w, b = joint(i+1)-.008/w, c = j/nz+.008/d, e = (j+1)/nz-.008/d;
      kit.material = ['stoneOld','paving','paving','base'][Math.floor(4*roll(200+i+j*32))];
      kit.quad(point(a,c),point(b,c),point(b,e),point(a,e),up);
    }
  }
  if (planting) {
    const p = point(.45+.1*roll(80),.5), r = Math.min(.85,w*.2,d*.2);
    kit.material = 'timber';
    turned(kit,p.x,p.z,[[.085,y-.04],[.055,y+1.6]],5);
    kit.material = 'leaf';
    turned(kit,p.x,p.z,[[.17,y+1.12],[r,y+1.85],[r*.78,y+2.55],[0,y+3.06]],7,.4);
  }
  // Keep the vessel in a corner on the paving, clear of the central passage.
  if (Math.min(w,d)>2.6 && roll(193)<.72) {
    const a = point(0,0), along = point(1,0).sub(a).normalize(), back = point(0,1).sub(a).normalize();
    if (Math.abs(along.dot(back)) < .28) jar(kit,a.addScaledVector(along,.25).addScaledVector(back,.25),along,roll(194)<.55);
  }
}

/** First run of cover tiles on a level drip edge. Correia p. 202 n. 216.
 * The pitch across the row follows the tegula. The section is conjectural. */
export function coverTiles(kit: MeshKit, a: V3, b: V3, out: V3, slope: number, tile: string) {
  const width = a.distanceTo(b), count = Math.floor(width/.42);
  if (count < 2) return;
  const along = b.clone().sub(a).normalize();
  const length = .53 / Math.hypot(1,slope);
  const inward = out.clone().negate().addScaledVector(up,slope);
  for (let i=1;i<count;i++) {
    const lip = a.clone().lerp(b,i/count).addScaledVector(inward,-.025);
    const run = Math.min(length, width*Math.min(i,count-i)/count-.16);
    const edge = (side: number,h: number) => lip.clone().addScaledVector(along,side).addScaledVector(up,h);
    const l = edge(-.085,0), m = edge(0,.084), r = edge(.085,0);
    kit.material = tile;
    for (const [p,q] of [[l,m],[m,r]])
      kit.quad(p,q,q.clone().addScaledVector(inward,run),p.clone().addScaledVector(inward,run),up);
    kit.material = 'timberDark';
    kit.tri(l,m,r,out);
  }
}
