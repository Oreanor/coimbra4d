import { v3, type V3 } from '../../src/world3d/landmarks/meshKit.ts';
import type { Facade } from '../../src/world3d/landmarks/parts.ts';
import type { MeshKit } from './build.ts';

// What stands in the open shops of Aeminium (year 100). Everything keeps inside its shop, on the shop's own floor: nothing hangs over a
// slope or lies in the way. No people. Aeminium's own shops are not known: this is carried over from Conimbriga, 15 km away
// (V. H. Correia 2013, printed pages):
//   DUG UP THERE: thresholds cut for shutters of boards, the boards themselves gone (p. 246); counters by the entrance of two eating
//   houses next to baths; an oven made of a half-buried storage jar with a floor of tiles, in a portico on the street (pp. 59-60); a
//   storage jar (p. 196); millstones, quarried on the spot (p. 78).
//   GUESSED: what is sold where (the author's own list on p. 335 is a guess too), the shapes of the wine jars, how many there are, that the boards of an
//   open shop lean on its side wall, and the oven inside a shop: the houses here have no porticoes.

/** What a shop deals in: wine in jars; oil or grain in great sunk jars; flour; hot food; its oven. `shut`: behind its boards. */
export type Trade = 'wine' | 'store' | 'mill' | 'food' | 'oven' | 'shut';
/** How deep one looks into an open shop, m. */
export const SHOP_DEEP = 1.45;

const UP = v3(0, 1, 0);
const dice = (seed: number, n: number) => { let h = Math.imul(seed ^ Math.imul(n + 1, 0x9e3779b1), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

/** A round body about an axis from `base` along `axis` (a jar may lean): [radius, how far along], from its foot to its mouth, open and dark at the top. */
function round(kit: MeshKit, base: V3, axis: V3, profile: readonly (readonly [number, number])[], n: number, mouth: string | null = 'dark') {
  const a = axis.clone().normalize(), s = v3(a.y, -a.x, 0).normalize(), t = a.clone().cross(s);
  const dir = (k: number) => { const w = k / n * Math.PI * 2; return s.clone().multiplyScalar(Math.cos(w)).addScaledVector(t, Math.sin(w)); };
  const at = (k: number, [r, h]: readonly [number, number]) => base.clone().addScaledVector(a, h).addScaledVector(dir(k), r);
  for (let i = 0; i + 1 < profile.length; i++) for (let k = 0; k < n; k++) {
    const [p, q] = [profile[i], profile[i + 1]], out = dir(k + 0.5).multiplyScalar(q[1] - p[1]).addScaledVector(a, p[0] - q[0]);
    if (p[0] < 1e-3) kit.tri(at(k, p), at(k + 1, q), at(k, q), out); else kit.quad(at(k, p), at(k + 1, p), at(k + 1, q), at(k, q), out);
  }
  if (mouth) { const keep = kit.material, top = profile[profile.length - 1]; kit.material = mouth; kit.fan(Array.from({ length: n }, (_, k) => at(k, top)), a); kit.material = keep; }
}
/** A box in the frame of a face, without the side it stands on. */
function crate(f: Facade, u0: number, u1: number, y0: number, y1: number, d0: number, d1: number) {
  const { kit, at } = f, o = at(0, 0, 0), right = at(1, 0, 0).sub(o), out = f.out;
  kit.quad(at(u0, y0, d1), at(u1, y0, d1), at(u1, y1, d1), at(u0, y1, d1), out); kit.quad(at(u0, y0, d0), at(u1, y0, d0), at(u1, y1, d0), at(u0, y1, d0), out.clone().negate());
  kit.quad(at(u1, y0, d0), at(u1, y0, d1), at(u1, y1, d1), at(u1, y1, d0), right); kit.quad(at(u0, y0, d0), at(u0, y0, d1), at(u0, y1, d1), at(u0, y1, d0), right.clone().negate());
  kit.quad(at(u0, y1, d0), at(u1, y1, d0), at(u1, y1, d1), at(u0, y1, d1), UP);
}

/** A jar of about 0.95 m for wine or oil: a spike for a foot, two handles from the shoulder to the lip. */
export function amphora(kit: MeshKit, base: V3, axis: V3, hands: V3, big = 1) {
  const a = axis.clone().normalize(), s = hands.clone().addScaledVector(a, -hands.dot(a)).normalize(), flat = a.clone().cross(s);
  round(kit, base, a, [[0, 0], [0.05, 0.12], [0.15, 0.36], [0.155, 0.56], [0.06, 0.74], [0.075, 0.95]].map(([r, h]) => [r * big, h * big] as const), 6);
  for (const k of [-1, 1]) {
    const p = (r: number, h: number) => base.clone().addScaledVector(a, h * big).addScaledVector(s, k * r * big), q = [p(0.13, 0.6), p(0.17, 0.72), p(0.14, 0.89), p(0.06, 0.9), p(0.06, 0.84), p(0.115, 0.74)];
    for (const o of [flat, flat.clone().negate()]) { kit.quad(q[0], q[1], q[5], q[0], o); kit.quad(q[1], q[2], q[4], q[5], o); kit.tri(q[2], q[3], q[4], o); }
  }
}
/** A great storage jar let into the floor: its shoulders and mouth stand out, a wooden lid lies on some. */
export function sunkJar(kit: MeshKit, x: number, y: number, z: number, r: number, lid: boolean) {
  round(kit, v3(x, y, z), UP, [[r, -0.05], [r * 0.97, 0.16], [r * 0.66, 0.36], [r * 0.6, 0.38], [r * 0.7, 0.47]], 9, lid ? null : 'dark');
  if (lid) { const keep = kit.material; kit.material = 'timber'; round(kit, v3(x, y, z), UP, [[r * 0.74, 0.47], [r * 0.74, 0.52]], 9, 'timber'); kit.material = keep; }
}
/** A mill turned by hand: the hollow stone on the fixed one, its handle. */
function handMill(kit: MeshKit, x: number, y: number, z: number) {
  kit.material = 'stoneDark'; round(kit, v3(x, y, z), UP, [[0.27, 0], [0.27, 0.13]], 9, 'stoneDark');
  kit.material = 'stoneOld'; round(kit, v3(x, y, z), UP, [[0.23, 0.13], [0.23, 0.27], [0.07, 0.24]], 9);
  kit.material = 'timber'; round(kit, v3(x + 0.18, y + 0.26, z), UP, [[0.02, 0], [0.02, 0.2]], 4, 'timber');
}

/** An open shop between u = l and r of a face, its floor at y0, its back `SHOP_DEEP` behind the wall: the floor, what is sold, the boards that shut it at night. */
export function shopWares(f: Facade, l: number, r: number, y0: number, y1: number, trade: Trade, seed: number) {
  const { kit, at } = f, D = -SHOP_DEEP, w = r - l, t = (n: number) => dice(seed, n), flip = t(0) < 0.5, U = (v: number) => flip ? r - v : l + v, y = y0 + 0.01;
  const spot = (v: number, d: number) => at(U(v), y, d), out = f.out, right = at(1, 0, 0).sub(at(0, 0, 0)), span = (a: number, b: number, h0: number, h1: number, d0: number, d1: number) => crate(f, Math.min(U(a), U(b)), Math.max(U(a), U(b)), h0, h1, d0, d1);
  kit.material = 'paving'; kit.quad(at(l, y, D), at(r, y, D), at(r, y, 0), at(l, y, 0), UP);
  // the groove its boards slide in, and the boards, a stack of them on edge along the side wall
  kit.material = 'dark'; kit.quad(at(l, y + 0.004, -0.16), at(r, y + 0.004, -0.16), at(r, y + 0.004, -0.1), at(l, y + 0.004, -0.1), UP);
  kit.material = 'timber'; const n = 2 + Math.floor(t(1) * 2); for (let i = 0; i < n; i++) span(i * 0.055, i * 0.055 + 0.045, y, Math.min(y1 - 0.12, y0 + 2.2) - i * 0.03, -0.62 + i * 0.05, -0.32 + i * 0.03);
  const clay = t(2) < 0.5 ? 'clay' : 'clayPale', free = 0.3; // (by the boards nothing stands)
  /** jars leaning on the back wall, side by side */
  const row = (from: number, to: number, many: number) => { kit.material = clay; const m = Math.max(1, Math.min(many, Math.floor((to - from) / 0.36))); for (let i = 0; i < m; i++) { const v = from + (to - from) * (i + 0.5) / m + (t(10 + i) - 0.5) * 0.05; amphora(kit, spot(v, D + 0.36), out.clone().multiplyScalar(-0.2).addScaledVector(UP, 1).addScaledVector(right, (t(20 + i) - 0.5) * 0.12), right, 0.95 + t(30 + i) * 0.1); } };
  if (trade === 'wine') row(0.12, w - 0.1, 5);
  else if (trade === 'store') {
    const R = Math.min(0.4, (w - free) / 4.4), m = w > 1.5 ? 2 : 1;
    for (let i = 0; i < m; i++) { const p = spot(free + (w - free) * (i + 0.5) / m, D + R + 0.12 + (i % 2) * 0.1); kit.material = 'clay'; sunkJar(kit, p.x, y, p.z, R, t(3 + i) < 0.5); }
  } else if (trade === 'mill') {
    const p = spot(w * 0.62, D + 0.62); handMill(kit, p.x, y, p.z);
    // a spare stone, on edge against the back
    kit.material = 'stoneOld'; const q = spot(w * 0.3, D + 0.16); round(kit, q.addScaledVector(UP, 0.25), out, [[0.26, -0.06], [0.26, 0.07]], 10, 'stoneOld');
    if (w > 1.7) row(w - 0.5, w - 0.1, 1);
  } else {
    // hot food: a masonry counter beside the way in, bowls and jugs on it; or the oven
    if (trade === 'food') {
      const a = Math.max(0.75, w * 0.42), d0 = -0.85, d1 = -0.28, h = y0 + 0.92;
      kit.material = 'red'; span(a, w - 0.02, y, h - 0.07, d0, d1); kit.material = 'stone'; span(a - 0.05, w - 0.02, h - 0.07, h, d0 - 0.04, d1 + 0.05);
      const many = Math.max(2, Math.floor((w - a) / 0.32));
      for (let i = 0; i < many; i++) { const p = at(U(a + 0.12 + (w - a - 0.26) * i / Math.max(1, many - 1)), h, (d0 + d1) / 2 + (t(40 + i) - 0.5) * 0.2), jug = t(50 + i) < 0.5; kit.material = t(60 + i) < 0.5 ? 'clay' : 'clayPale'; round(kit, p, UP, jug ? [[0.05, 0], [0.085, 0.1], [0.04, 0.2], [0.05, 0.25]] : [[0.045, 0], [0.12, 0.08]], 6); }
      row(0.12, w - 0.1, 3);
    } else {
      // a storage jar laid down and half buried in a clay bench, its mouth to the shop, a floor of tiles in it
      const v = w * 0.56, R = Math.min(0.42, w * 0.24), p = spot(v, D), h = R * 1.05; kit.material = 'render'; span(v - R * 1.25, v + R * 1.25, y, y + 0.34, D, D + 0.86);
      kit.material = 'clay'; const n = 8, ring = (k: number, d: number, s: number) => { const a = Math.PI * k / n; return at(U(v) - Math.cos(a) * R * s, y + 0.34 + Math.sin(a) * h * s, d); }, face = D + 0.8;
      for (let k = 0; k < n; k++) { const m = Math.PI * (k + 0.5) / n, o = right.clone().multiplyScalar(-Math.cos(m)).addScaledVector(UP, Math.sin(m)); kit.quad(ring(k, D, 1), ring(k + 1, D, 1), ring(k + 1, face, 0.86), ring(k, face, 0.86), o); kit.quad(ring(k, face, 0.86), ring(k + 1, face, 0.86), ring(k + 1, face, 0.6), ring(k, face, 0.6), out); }
      kit.material = 'dark'; kit.fan(Array.from({ length: n + 1 }, (_, k) => ring(k, face - 0.002, 0.6)), out);
      kit.material = 'brick'; const e = R * 0.6; kit.quad(at(U(v) - e, y + 0.35, face - 0.1), at(U(v) + e, y + 0.35, face - 0.1), at(U(v) + e, y + 0.35, face + 0.06), at(U(v) - e, y + 0.35, face + 0.06), UP);
      if (p && w > 1.9) row(w - 0.42, w - 0.06, 1);
    }
  }
}
/** A shop shut: boards one beside another in their groove, and the narrow leaf one still goes in by. */
export function shopShut(f: Facade, l: number, r: number, y0: number, y1: number, d: number, seed: number) {
  const { kit, panel } = f, w = r - l, n = Math.max(3, Math.round(w / 0.3)), leaf = dice(seed, 5) < 0.5 ? 0 : n - 1;
  kit.material = 'timber'; panel(l, r, y0, y1, d);
  kit.material = 'door'; panel(l + w * leaf / n, l + w * (leaf + 1) / n, y0 + 0.02, Math.min(y1, y0 + 2), d + 0.03);
  kit.material = 'dark'; for (let i = 1; i < n; i++) panel(l + w * i / n - 0.012, l + w * i / n + 0.012, y0, y1, d + 0.012);
}
