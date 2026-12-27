import * as THREE from 'three';
import { MeshKit, v3, type V3 } from '../../src/world3d/landmarks/meshKit.ts';
import { reach, postHeight, type Mount } from './lamps.ts';

// Each model is built once, with the wick at the origin, the wall behind it.
// The two gas brackets share the lantern photographed at the Sé Nova.
const iron = '#343438', bronze = '#97663e', stone = '#c9ad84';
const across = v3(1, 0, 0);
function strap(kit: MeshKit, points: V3[], width: number) {
  for (let i = 1; i < points.length; i++) kit.beam(points[i-1], points[i], width, width, across);
}
function scroll(kit: MeshKit, z: number, y: number, r: number, side: number) {
  const coil = Array.from({ length: 19 }, (_, i) => {
    const a = i * 0.39, d = r * (1 - 0.047 * i);
    return v3(0, y + Math.cos(a) * d, z + side * Math.sin(a) * d);
  });
  strap(kit, coil, 0.019);
}
function bracket(kit: MeshKit, depth: number) {
  kit.material = iron;
  kit.box(0, -depth, -0.75, -0.255, 0.062, 0.044);
  kit.box(0, -depth / 2, -0.359, -0.315, 0.027, depth / 2);
  kit.box(0, -depth * 0.52, -0.31, -0.292, 0.012, depth * 0.47);
  for (const y of [-0.29, -0.69]) kit.box(0, -depth + 0.047, y - 0.018, y + 0.018, 0.019, 0.022);
  scroll(kit, -depth + 0.19, -0.53, 0.184, 1);
  scroll(kit, -depth + 0.17, -0.449, 0.095, 1);
  scroll(kit, -0.25, -0.466, 0.12, -1);
  const a = v3(0, -0.344, -depth + 0.09), b = v3(0, -0.354, -0.08);
  strap(kit, new THREE.CubicBezierCurve3(a, v3(0, -0.56, -depth * 0.64), v3(0, -0.94, -0.17), b).getPoints(15), 0.027);
  if (depth > 1) {
    scroll(kit, -0.67, -0.46, 0.113, 1);
    scroll(kit, -0.36, -0.54, 0.058, 1);
    strap(kit, new THREE.QuadraticBezierCurve3(v3(0,-0.352,-1.12), v3(0,-0.7,-0.64), v3(0,-0.418,-0.44)).getPoints(10), 0.019);
    strap(kit, new THREE.QuadraticBezierCurve3(v3(0,-0.36,-1.23), v3(0,-0.77,-0.44), v3(0,-0.49,-0.385)).getPoints(9), 0.016);
  }
  kit.lathe([[0.006,-0.46],[0.038,-0.413],[0.023,-0.392],[0.036,-0.35],[0.03,-0.27],[0.106,-0.199]], 8);
}
function column(kit: MeshKit) {
  kit.material = iron;
  const foot = -postHeight;
  kit.lathe([[0.195,foot-0.24],[0.195,foot+0.1],[0.158,foot+0.15],[0.158,foot+0.22],
    [0.124,foot+0.26],[0.107,foot+0.86],[0.134,foot+0.91],[0.134,foot+0.97],[0.073,foot+1.12],
    [0.05,-0.61],[0.072,-0.58],[0.056,-0.51],[0.102,-0.39],[0.064,-0.31],[0.143,-0.205]], 12);
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5;
    const at = (r: number, y: number) => v3(r*Math.cos(a), y, r*Math.sin(a));
    kit.beam(at(0.072,foot+1.12), at(0.05,-0.61), 0.011, 0.011, at(1,0));
  }
  kit.box(0, 0, -0.8, -0.774, 0.32, 0.016);
}
function gas(kit: MeshKit, mount: 'gas' | 'short' | 'post') {
  if (mount === 'post') column(kit);
  else bracket(kit, reach[mount]);
  kit.material = iron;
  const n = 6;
  kit.lathe([[0.117,-0.21],[0.148,-0.189],[0.148,-0.159]], n);
  kit.lathe([[0.093,0.273],[0.111,0.286],[0.07,0.303],[0.032,0.344],[0.032,0.365],
    [0.055,0.402],[0.056,0.414],[0.015,0.425],[0,0.47]], n);
  const at = (i: number, r: number, y: number) => v3(r*Math.cos(i*Math.PI/3), y, r*Math.sin(i*Math.PI/3));
  // Open ring at the shoulder. The upper panes look through to the burner.
  const band = (i: number) => [at(i,0.23,0.11), at(i,0.251,0.11), at(i,0.251,0.131), at(i,0.23,0.131)];
  for (let i = 0; i < n; i++) {
    kit.material = iron;
    kit.loft(band(i),band(i+1));
    kit.beam(at(i,0.236,0.119),at(i,0.258,0.151),0.008,0.008,at(i,1,0));
    const rib = (k: number) => [at(k,0.14,-0.17), at(k,0.238,0.12), at(k,0.088,0.283)];
    const [a,b,c] = rib(i), [d,e,f] = rib(i+1);
    kit.beam(a,b,0.017,0.016,at(i,1,0));
    kit.beam(b,c,0.012,0.012,at(i,1,0));
    kit.beam(at(i,0.022,-0.3), a, 0.013, 0.013, at(i,1,0));
    kit.material = 'glass';
    kit.quad(a,b,e,d,at(i+0.5,1,0));
    kit.quad(b,c,f,e,at(i+0.5,1,0));
  }
  kit.material = bronze;
  kit.lathe([[0.04,-0.16],[0.016,-0.143],[0.009,-0.102],[0.022,-0.09],[0.014,-0.065]], 8);
}

function shrine(kit: MeshKit) {
  kit.material = stone;
  kit.box(0,-0.11,-0.265,-0.19,0.296,0.195);
  kit.box(0,-0.13,-0.31,-0.265,0.25,0.144);
  kit.material = '#604a38';
  kit.box(0,-0.222,-0.19,0.32,0.216,0.027);
  kit.material = stone;
  for (const s of [-1,1]) {
    kit.box(s*0.23,-0.144,-0.19,0.29,0.036,0.119);
    kit.box(s*0.23,-0.144,0.26,0.305,0.05,0.13);
  }
  for (let i = 0; i < 12; i++) {
    const p = (t: number, r: number, z: number) => v3(r*Math.cos(t*Math.PI/12),0.3+r*Math.sin(t*Math.PI/12),z);
    const rim = (t: number) => [p(t,0.186,0),p(t,0.274,0),p(t,0.274,-0.26),p(t,0.186,-0.26)];
    kit.material = stone;
    kit.loft(rim(i), rim(i+1));
    kit.material = '#604a38';
    kit.tri(v3(0,0.3,-0.19),p(i,0.2,-0.19),p(i+1,0.2,-0.19),v3(0,0,1));
  }
  kit.material = bronze;
  kit.box(0,-0.181,0.093,0.381,0.014,0.018);
  kit.box(0,-0.18,0.278,0.301,0.086,0.019);
}
function hanging(kit: MeshKit) {
  kit.material = iron;
  kit.box(0,-reach.oil,0.08,0.49,0.038,0.033);
  kit.box(0,-0.2,0.4,0.43,0.015,0.25);
  kit.beam(v3(0,0.125,-0.43),v3(0,0.407,-0.1),0.02,0.02,across);
  for (let i = 0; i < 3; i++) {
    const a = i*2*Math.PI/3;
    kit.beam(v3(0,0.42,0),v3(0.123*Math.cos(a),-0.072,0.123*Math.sin(a)),0.008,0.008,across);
  }
  kit.lathe([[0.102,0.267],[0.04,0.304],[0.017,0.334]], 8);
}
function watch(kit: MeshKit) {
  kit.material = iron;
  kit.box(0,-reach.watch,-0.71,-0.26,0.055,0.045);
  kit.beam(v3(0,-0.62,-0.46),v3(0,-0.26,0),0.034,0.04,across);
  kit.box(0,-0.22,-0.335,-0.302,0.016,0.24);
  kit.lathe([[0.044,-0.43],[0.085,-0.37],[0.091,-0.26],[0.14,-0.16]], 8);
  kit.lathe([[0.164,-0.108],[0.173,-0.076]], 8);
  for (let i = 0; i < 8; i++) {
    const a = i*Math.PI/4;
    kit.beam(v3(0.08*Math.sin(a),-0.29,0.08*Math.cos(a)), v3(0.17*Math.sin(a),-0.05,0.17*Math.cos(a)),0.018,0.018,across);
  }
}

export function lantern(mount: Mount) {
  const kit = new MeshKit();
  if (mount === 'watch') watch(kit);
  else if (mount === 'niche' || mount === 'oil') {
    if (mount === 'niche') shrine(kit);
    else hanging(kit);
    kit.material = bronze;
    kit.lathe([[0.063,-0.19],[0.066,-0.168],[0.044,-0.14],[0.115,-0.099],[0.128,-0.065],[0.101,-0.055]], 12);
    kit.material = '#352518';
    kit.lathe([[0.018,-0.055],[0.009,-0.033]], 6);
  } else gas(kit,mount);
  kit.material = 'flame';
  kit.lathe(mount === 'watch' ? [[0.08,-0.161],[0.125,-0.057],[0.088,0.04],[0.051,0.136],[0,0.31]]
    : [[0.009,-0.068],[0.036,-0.014],[0.024,0.034],[0,0.115]], 8);

  // The glass is drawn after the opaque frame so the burner can be seen through it.
  const parts = kit.finish(), glass = parts.get('glass');
  parts.delete('glass');
  const data: number[] = [];
  for (const [name, part] of parts) {
    const pos = part.getAttribute('position'), n = part.getAttribute('normal');
    const flame = name === 'flame', c = new THREE.Color(flame ? '#fff1aa' : name);
    for (let i = 0; i < pos.count; i++) data.push(pos.getX(i),pos.getY(i),pos.getZ(i),n.getX(i),n.getY(i),n.getZ(i),c.r,c.g,c.b,+flame);
    part.dispose();
  }
  const body = new THREE.BufferGeometry(), buffer = new THREE.InterleavedBuffer(new Float32Array(data), 10);
  body.setAttribute('position', new THREE.InterleavedBufferAttribute(buffer,3,0));
  body.setAttribute('normal', new THREE.InterleavedBufferAttribute(buffer,3,3));
  body.setAttribute('tint', new THREE.InterleavedBufferAttribute(buffer,4,6));
  return { body, glass };
}
