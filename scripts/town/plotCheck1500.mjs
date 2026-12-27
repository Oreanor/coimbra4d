// Geometric checks on the two published town files, independent of the order of the plots.
import earcut from 'earcut';
import { frontageGap, halvesOf, medievalRoute } from './earlyPlots.mjs';
import { footOf } from './widths.mjs';

export const samePlan = (h, g) => !!g && h.turn === g.turn && h.w === g.w && h.d === g.d &&
  JSON.stringify(h.at) === JSON.stringify(g.at) && JSON.stringify(footOf(h)) === JSON.stringify(footOf(g));

export function matchesHalf(h, wide, part) {
  if (!wide || wide.turn !== h.turn || h.d !== wide.d || Math.abs(h.w * 2 - wide.w) > .02) return false;
  const half = halvesOf(footOf(wide))[part - 1], ring = footOf(h);
  return ring.length === 4 && ring.every(([x, z], i) => Math.hypot(x - half[i][0], z - half[i][1]) <= .02);
}

// A separating-axis test on a concave outline would count a neighbour in an inner
// corner as intersecting it. Compare disjoint triangles and report actual m².
const cross = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
function triangles(r) {
  const idx = earcut(r.flat()), result = [];
  for (let i = 0; i < idx.length; i += 3) result.push(idx.slice(i, i + 3).map(j => r[j]));
  return result;
}
function clipArea(t, u) {
  let poly = t;
  const sign = Math.sign(cross(...u));
  for (let i = 0; i < 3; i++) {
    const next = [], a = u[i], b = u[(i + 1) % 3];
    for (let j = 0; j < poly.length; j++) {
      const p = poly[j], q = poly[(j + 1) % poly.length], x = sign * cross(a, b, p), y = sign * cross(a, b, q);
      if (x >= 0) next.push(p);
      if (x * y < 0) next.push(p.map((c, k) => c + (q[k] - c) * x / (x - y)));
    }
    poly = next;
    if (poly.length < 3) return 0;
  }
  let sum = 0;
  for (let i = 2; i < poly.length; i++) sum += cross(poly[0], poly[i - 1], poly[i]);
  return Math.abs(sum) / 2;
}
export function footprint(h) {
  const r = footOf(h), xs = r.map(p => p[0]), zs = r.map(p => p[1]);
  return { seed: h.seed, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs), pieces: triangles(r) };
}
export function sharedArea(a, b) {
  if (a.x1 <= b.x0 || b.x1 <= a.x0 || a.z1 <= b.z0 || b.z1 <= a.z0) return 0;
  let sum = 0;
  for (const p of a.pieces) for (const q of b.pieces) sum += clipArea(p, q);
  return sum;
}
export function largestOverlap(h, group, ignoreSelf = true) {
  const a = footprint(h);
  let seed = null, area = 0;
  for (const b of group) {
    if (ignoreSelf && h.seed === b.seed) continue;
    const value = sharedArea(a, b);
    if (value > area) { seed = b.seed; area = value; }
  }
  return { seed: area < .005 ? null : seed, area: Math.round(area * 100) / 100 };
}

export function pairedStreet(h, next, before, after) {
  for (const a of before) {
    if (a.kind === 'square' || a.kind === 'bridge' || frontageGap(h, a) > 3) continue;
    for (const b of after) {
      if (b.kind === 'square' || b.kind === 'bridge' || medievalRoute(a.id) !== medievalRoute(b.id)) continue;
      if (next.every(g => frontageGap(g, b) <= 3) && frontageGap(h, b) <= 3) return [a.id, b.id];
    }
  }
  return null;
}
export function nearestStreet(h, ways) {
  let best = Infinity, street;
  for (const way of ways) for (let j = 1; j < way.line.length; j++) {
    const [x, z] = way.line[j - 1], [xx, zz] = way.line[j], dx = xx - x, dz = zz - z;
    const u = h.at[0] - x, v = h.at[1] - z;
    const t = Math.max(0, Math.min(1, (u * dx + v * dz) / (dx * dx + dz * dz || 1)));
    const gap = Math.hypot(u - t * dx, v - t * dz) - way.width / 2;
    if (gap < best) { best = gap; street = way.id; }
  }
  return street;
}
