import { v3, type MeshKit, type Facade } from './modernParts.ts';
import type { Vector3 } from 'three';

export type Point = [number, number, number];
type Knot = [number, number, number, number];
type Section = [number, number, number, number, number];
export type Sculpt = { kit: MeshKit; point: (x: number, y: number, z: number) => Vector3; out: Vector3 };
export const tau = 2 * Math.PI;

/** Local units are a fraction of the full height of the sculpture. */
export function carving(f: Facade, x = 0, y = 0, z = 0, scale = 1): Sculpt {
  return { kit: f.kit, out: f.out, point: (a, b, d) => f.at(x + scale * a, y + scale * b, z + scale * d) };
}

export function skin(c: Sculpt, rings: Vector3[][]) {
  const n = rings[0].length, triangles = new Uint16Array((rings.length - 1) * n * 6);
  let k = 0;
  for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < n; j++) {
    const a = i * n + j, b = i * n + (j + 1) % n;
    triangles.set([a, b, b + n, a, b + n, a + n], k);
    k += 6;
  }
  c.kit.smoothSurface(rings.flat(), triangles);
}

/** A succession of offset, elliptical sections (height, centre, radii).
 * A changing phase twists the ridges of the cloth over the hip. */
export function loft(c: Sculpt, sections: Section[], n: number, folds = 0, twist = 0) {
  const ring = ([y, x, z, w, d]: Section, k: number) => Array.from({ length: n }, (_, j) => {
    const t = tau * j / n + twist * k / (sections.length - 1);
    const r = 1 + (j % 2 ? -folds : folds);
    return c.point(x + Math.sin(t) * w * r, y, z + Math.cos(t) * d * r);
  });
  const rings = sections.map(ring);
  skin(c, rings);
  for (const k of [0, sections.length - 1]) c.kit.fan(rings[k], v3(0, k ? 1 : -1, 0));
}

/** Bent tapered stone rod. Cross-sections are transported along the
 * axis so that a wrist can turn out of the plane of a sleeve. */
export function sweep(c: Sculpt, path: Knot[], n = 6) {
  const centers = path.map(([x, y, z]) => c.point(x, y, z));
  const unit = c.point(1, 0, 0).distanceTo(c.point(0, 0, 0));
  const rings: Vector3[][] = [];
  let u = c.out.clone();
  for (let i = 0; i < path.length; i++) {
    const t = centers[Math.min(i + 1, centers.length - 1)].clone().sub(centers[Math.max(0, i - 1)]).normalize();
    if (Math.abs(t.dot(u)) > .985) u = Math.abs(t.y) < .9 ? v3(0, 1, 0) : c.out.clone();
    u.addScaledVector(t, -u.dot(t)).normalize();
    const v = t.clone().cross(u), r = unit * path[i][3];
    const ring = Array.from({ length: n }, (_, j) => {
      const a = tau * j / n;
      return centers[i].clone().addScaledVector(u, r * Math.cos(a)).addScaledVector(v, r * Math.sin(a));
    });
    rings.push(ring);
    if (!i || i === path.length - 1) c.kit.fan(ring, t.multiplyScalar(i ? 1 : -1));
  }
  skin(c, rings);
}

/** A raised, tapering ridge with two bevels. Also works on curved
 * supports by supplying a local projection in c.point. */
export function leaf(c: Sculpt, path: Knot[], rise: number) {
  const { point, kit, out } = c;
  const rows = path.map(([x, y, z, r], i) => {
    const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], k = r / (Math.hypot(dx, dy) || 1);
    return [point(x - dy * k, y + dx * k, z), point(x, y, z + rise), point(x + dy * k, y - dx * k, z)];
  });
  for (let i = 1; i < rows.length; i++) for (let j = 0; j < 2; j++) {
    const a = rows[i - 1], b = rows[i];
    kit.quad(a[j], a[j + 1], b[j + 1], b[j], out);
  }
}

export function curl(c: Sculpt, x: number, y: number, z: number, r: number, side: number, angle = 0, n = 12) {
  leaf(c, Array.from({ length: n + 1 }, (_, i): Knot => {
    const t = i / n, a = angle + t * 2.46 * Math.PI, l = r * (1 - .88 * t);
    return [x + side * l * Math.cos(a), y + l * Math.sin(a), z, r * (.149 - .084 * t)];
  }), .157 * r);
}

export function oval(c: Sculpt, x: number, y: number, z: number, w: number, h: number, thickness: number, n = 16) {
  leaf(c, Array.from({ length: n + 1 }, (_, i): Knot => {
    const a = tau * i / n;
    return [x + w * Math.cos(a), y + h * Math.sin(a), z, thickness];
  }), thickness);
}

export function flower(c: Sculpt, x: number, y: number, z: number, r: number, n = 8) {
  const { kit, point, out } = c;
  const center = point(x, y, z + .37 * r);
  const at = (a: number, l: number, d: number) => point(x + Math.cos(a) * l * r, y + Math.sin(a) * l * r, z + d * r);
  for (let i = 0; i < n; i++) {
    const a = tau * i / n, b = a + Math.PI / n;
    const p = at(a, .28, .23), q = at(a + tau / n, .28, .23), mid = at(b, .731, .312);
    kit.tri(center, p, q, out);
    kit.tri(p, mid, q, out);
    kit.quad(p, at(a, .74, 0), at(b, 1, .05), mid, out);
    kit.quad(q, mid, at(b, 1, .05), at(a + tau / n, .74, 0), out);
  }
}
