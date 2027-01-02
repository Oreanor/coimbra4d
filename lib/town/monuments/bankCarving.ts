import type { Detail } from '../build.ts';
import { shaped, v3, type Facade } from './modernParts.ts';

// The carvings of the Bank of Portugal's front (bankHouse.ts), after portugal-645: on each pier a lion's head, leaves, a tablet, a winged medallion and an open book; cartouches on the parapet; the frame of the clock, five lapping discs under it, the arms over it.
// Few large forms: what the picture does not show clearly is left smooth.

/** A smooth boss, an oval or round swelling on the wall. */
function boss(f: Facade, u: number, y: number, rx: number, ry: number, h: number, d: number, n = 8) {
  const { kit } = f, rings: [number, number][] = rx < 0.25 ? [[1, 0], [0.62, 0.8]] : [[1, 0], [0.82, 0.62], [0.45, 0.93]], last = rings.length - 1, p = (i: number, [k, e]: [number, number]) => f.at(u + Math.cos(i / n * Math.PI * 2) * rx * k, y + Math.sin(i / n * Math.PI * 2) * ry * k, d + h * e), c = f.at(u, y, d);
  for (let i = 0; i < n; i++) { for (let k = 0; k < last; k++) kit.quad(p(i, rings[k]), p(i + 1, rings[k]), p(i + 1, rings[k + 1]), p(i, rings[k + 1]), p(i + 0.5, rings[k]).sub(c).add(f.out.clone().multiplyScalar(rx * (k ? 1.5 : 0.6)))); kit.tri(p(i, rings[last]), p(i + 1, rings[last]), f.at(u, y, d + h), f.out); }
}
/** A raised ring. */
function ring(f: Facade, u: number, y: number, r0: number, r1: number, h: number, d: number, n = 10) {
  const { kit } = f, p = (i: number, r: number, e: number) => f.at(u + Math.cos(i / n * Math.PI * 2) * r, y + Math.sin(i / n * Math.PI * 2) * r, d + e), c = f.at(u, y, d);
  for (let i = 0; i < n; i++) { const o = p(i + 0.5, 1, 0).sub(c), m = (r0 + r1) / 2; kit.quad(p(i, r1, 0), p(i + 1, r1, 0), p(i + 1, m, h), p(i, m, h), o.clone().add(f.out)); kit.quad(p(i, r0, 0), p(i + 1, r0, 0), p(i + 1, m, h), p(i, m, h), f.out.clone().sub(o)); }
}
/** A leaf with a ridge, from its foot along an angle (0 to the right, a quarter turn is up). */
function leaf(f: Facade, u: number, y: number, a: number, l: number, w: number, d: number, h = 0.07) {
  const { kit } = f, c = Math.cos(a), s = Math.sin(a), p = (k: number, o: number, e: number) => f.at(u + c * l * k - s * o, y + s * l * k + c * o, d + e);
  for (const t of [-1, 1]) { kit.tri(p(0, 0, h * 0.5), p(0.45, t * w, 0), p(0.5, 0, h), f.out.clone().add(p(0, t, 0).sub(p(0, 0, 0)))); kit.tri(p(0.45, t * w, 0), p(1, 0, h * 0.3), p(0.5, 0, h), f.out.clone().add(p(0, t, 0).sub(p(0, 0, 0)))); }
}
/** The stone at the crown of an opening: a console with two little scrolls, `h` high. */
export function keystone(f: Facade, u: number, y: number, h: number, wide = 1) {
  const { kit } = f, w = 0.13 * wide; kit.material = 'stone'; f.block(u - w, u + w, y, y + h * 0.72, 0, 0.13 + 0.03 * wide); f.block(u - w * 1.7, u + w * 1.7, y + h * 0.72, y + h * 0.86, 0, 0.2); f.block(u - w * 1.1, u + w * 1.1, y + h * 0.86, y + h, 0, 0.12); if (h < 0.5) return;
  for (const s of [-1, 1]) boss(f, u + s * w * 1.25, y + h * 0.5, w * 0.6, w * 0.6, 0.09, 0, 6); if (wide > 1) for (const s of [-1, 1]) { leaf(f, u + s * 0.2, y + 0.2, s > 0 ? -0.25 : Math.PI + 0.25, 0.42, 0.1, 0.13); leaf(f, u + s * 0.2, y + 0.36, s > 0 ? 0.15 : Math.PI - 0.15, 0.36, 0.09, 0.13); }
}
/** A lion's head: one thick mane of heavy locks (the ears are lost in it), a broad face, brows, a nose, the two halves of the muzzle over a dark mouth. */
function lion(f: Facade, u: number, y: number, d: number) {
  const { kit } = f, n = 18, lock = [0.2, 0.9, -0.7, 1, -0.5, 0.6, -0.9, 0.8, -0.3], w = (i: number) => lock[(i % n) % lock.length];
  const p = (i: number, k: number, h: number, jag: number) => { const a = i / n * Math.PI * 2, r = k * (1 + w(i) * jag); return f.at(u + Math.cos(a) * 0.32 * r, y + Math.sin(a) * 0.39 * r, d + h + w(i) * jag * 0.25); }, c = f.at(u, y, d), rows: [number, number, number][] = [[1, 0, 0.07], [0.84, 0.12, 0.13], [0.55, 0.18, 0.04]];
  for (let i = 0; i < n; i++) { for (let k = 0; k < 2; k++) kit.quad(p(i, ...rows[k]), p(i + 1, ...rows[k]), p(i + 1, ...rows[k + 1]), p(i, ...rows[k + 1]), p(i, ...rows[k]).sub(c).multiplyScalar(k ? 0.3 : 1).add(f.out.clone().multiplyScalar(0.3))); kit.tri(p(i, ...rows[2]), p(i + 1, ...rows[2]), f.at(u, y, d + 0.18), f.out); }
  boss(f, u, y + 0.03, 0.185, 0.235, 0.1, d + 0.15, 10); boss(f, u, y - 0.22, 0.08, 0.055, 0.1, d + 0.16, 6);
  for (const s of [-1, 1]) { boss(f, u + s * 0.055, y - 0.11, 0.088, 0.078, 0.11, d + 0.21, 7); boss(f, u + s * 0.095, y + 0.09, 0.07, 0.035, 0.07, d + 0.21, 6); }
  const nose = (k: number, v: number, e: number) => f.at(u + k, y + v, d + e), [a0, a1, b0, b1] = [nose(-0.03, 0.12, 0.25), nose(0.03, 0.12, 0.25), nose(-0.05, -0.05, 0.35), nose(0.05, -0.05, 0.35)], low = [nose(-0.05, -0.05, 0.2), nose(0.05, -0.05, 0.2)]; kit.quad(a0, a1, b1, b0, f.out); kit.tri(a0, b0, low[0], nose(-1, 0, 0).sub(nose(0, 0, 0))); kit.tri(a1, b1, low[1], nose(1, 0, 0).sub(nose(0, 0, 0)));
  kit.material = 'timberDark'; kit.quad(b0, b1, nose(0.03, -0.085, 0.325), nose(-0.03, -0.085, 0.325), f.out); for (const s of [-1, 1]) f.panel(u + s * 0.085 - 0.03, u + s * 0.085 + 0.03, y + 0.03, y + 0.055, d + 0.256); f.block(u - 0.085, u + 0.085, y - 0.19, y - 0.168, d + 0.2, d + 0.285); kit.material = 'stone';
}
/** A spread wing on the wall: five feathers in one surface, fanned from the rim of the medallion out and up. */
function wing(f: Facade, u: number, y: number, d: number, s: number) {
  const { kit } = f, p = (x: number, v: number, h: number) => f.at(u + s * x, y + v, d + h), root = p(0.1, 0.34, 0.12), tips: [number, number][] = [[0.63, 0.64], [0.63, 0.52], [0.58, 0.4], [0.51, 0.29], [0.43, 0.19]], edge = [p(0.14, 0.52, 0.06), ...tips.flatMap(([x, v], i) => i ? [p(x * 0.94 + 0.01, v + 0.055, 0.045), p(x, v, 0.07)] : [p(x, v, 0.07)]), p(0.34, 0.16, 0.05)], drop = [p(0.14, 0.52, 0), ...tips.flatMap(([x, v], i) => i ? [p(x * 0.94 + 0.01, v + 0.055, 0), p(x, v, 0)] : [p(x, v, 0)]), p(0.34, 0.16, 0)], c = p(0.35, 0.38, 0);
  for (let i = 0; i + 1 < edge.length; i++) { kit.tri(root, edge[i], edge[i + 1], f.out); kit.quad(edge[i], edge[i + 1], drop[i + 1], drop[i], drop[i].clone().add(drop[i + 1]).multiplyScalar(0.5).sub(c)); }
  leaf(f, u + s * 0.12, y + 0.44, s > 0 ? 0.36 : Math.PI - 0.36, 0.46, 0.06, d + 0.05, 0.07);
}
/** A head in profile, in low relief inside its ring. */
function profile(f: Facade, u: number, y: number, d: number) {
  const { kit } = f, line: [number, number][] = [[0.02, 0.2], [-0.07, 0.185], [-0.12, 0.12], [-0.125, 0.05], [-0.175, -0.01], [-0.13, -0.04], [-0.135, -0.085], [-0.1, -0.125], [-0.035, -0.13], [-0.02, -0.2], [0.1, -0.2], [0.1, -0.11], [0.155, -0.02], [0.16, 0.08], [0.11, 0.165]], p = (i: number, k: number, h: number) => { const [a, b] = line[i % line.length]; return f.at(u + a * k * 1.25, y + 0.01 + b * k * 1.25, d + h); }, c = f.at(u, y, d);
  for (let i = 0; i < line.length; i++) { kit.quad(p(i, 1, 0), p(i + 1, 1, 0), p(i + 1, 0.86, 0.07), p(i, 0.86, 0.07), p(i, 1, 0).add(p(i + 1, 1, 0)).multiplyScalar(0.5).sub(c).add(f.out.clone().multiplyScalar(0.05))); kit.tri(p(i, 0.86, 0.07), p(i + 1, 0.86, 0.07), f.at(u, y, d + 0.1), f.out); }
  boss(f, u + 0.03, y - 0.235, 0.15, 0.05, 0.07, d, 6);
}
/** The long carving down a pier; `d` is its face. */
export function bankGarland(f: Facade, u: number, d: number, detail: Detail) {
  const { kit } = f; if (detail === 2) return; kit.material = 'stone';
  if (detail === 1) { f.block(u - 0.24, u + 0.24, 6.75, 7.3, d, d + 0.14); f.block(u - 0.36, u + 0.36, 5, 5.7, d, d + 0.12); f.block(u - 0.3, u + 0.3, 4.1, 4.5, d, d + 0.08); return; }
  lion(f, u, 7.16, d);
  // the ribbon down the middle, leaves, the tablet
  f.block(u - 0.03, u + 0.03, 3.85, 6.86, d, d + 0.05);
  for (const s of [-1, 1]) { leaf(f, u + s * 0.02, 6.5, s > 0 ? 0.65 : Math.PI - 0.65, 0.42, 0.075, d); leaf(f, u + s * 0.02, 6.5, s > 0 ? 1.1 : Math.PI - 1.1, 0.34, 0.06, d); leaf(f, u + s * 0.04, 5.86, s > 0 ? -0.5 : Math.PI + 0.5, 0.36, 0.07, d); }
  f.block(u - 0.33, u + 0.33, 6, 6.36, d, d + 0.07); f.block(u - 0.25, u + 0.25, 6.06, 6.3, d + 0.07, d + 0.1); for (const s of [-1, 1]) boss(f, u + s * 0.37, 6.18, 0.07, 0.07, 0.09, d, 8);
  // the medallion, its two wings rising from behind it, a head seen from the side
  wing(f, u, 5.28, d, -1); wing(f, u, 5.28, d, 1); ring(f, u, 5.28, 0.27, 0.4, 0.12, d, 12); profile(f, u, 5.3, d);
  // the open book, a knot of leaves under it
  const page = (s: number) => { const p = (k: number, y: number, e: number) => f.at(u + s * k, y, d + e); kit.quad(p(0, 4.32, 0.05), p(0.4, 4.42, 0.13), p(0.4, 4.74, 0.13), p(0, 4.64, 0.05), f.out.clone().add(v3(0, 0.1, 0))); kit.quad(p(0.4, 4.42, 0.13), p(0.4, 4.74, 0.13), p(0.4, 4.74, 0), p(0.4, 4.42, 0), p(1, 0, 0).sub(p(0, 0, 0))); kit.quad(p(0, 4.64, 0.05), p(0.4, 4.74, 0.13), p(0.4, 4.74, 0), p(0, 4.64, 0), v3(0, 1, 0)); kit.quad(p(0, 4.32, 0.05), p(0.4, 4.42, 0.13), p(0.4, 4.42, 0), p(0, 4.32, 0), v3(0, -1, 0)); }; page(-1); page(1);
  for (const s of [-1, 1]) { leaf(f, u + s * 0.02, 4.1, s > 0 ? 0.1 : Math.PI - 0.1, 0.38, 0.08, d); leaf(f, u, 4.02, s > 0 ? -0.75 : Math.PI + 0.75, 0.36, 0.07, d); } leaf(f, u, 3.98, -Math.PI / 2, 0.36, 0.06, d);
}
/** A shaped gable on the parapet with a cartouche, `w` half its width. */
export function bankShield(f: Facade, u: number, y: number, w: number, detail: Detail) {
  const { kit } = f; kit.material = 'stone'; if (detail === 2) { kit.tri(f.at(u - w, y + 0.7, 0.05), f.at(u + w, y + 0.7, 0.05), f.at(u, y + 1.35, 0.05), f.out); return; }
  shaped(f, u, detail ? [[w, y], [w, y + 0.75], [0.35, y + 1.3]] : [[w, y], [w, y + 0.72], [w * 0.86, y + 0.82], [w * 0.62, y + 0.95], [w * 0.45, y + 1.15], [w * 0.28, y + 1.3]], -0.25, 0.08); if (detail) { f.block(u - 0.35, u + 0.35, y + 0.2, y + 0.85, 0.08, 0.17); return; }
  boss(f, u, y + 0.55, 0.36, 0.25, 0.1, 0.08, 10); for (const s of [-1, 1]) { ring(f, u + s * 0.5, y + 0.72, 0.03, 0.13, 0.1, 0.08, 7); ring(f, u + s * 0.5, y + 0.36, 0.03, 0.12, 0.1, 0.08, 7); leaf(f, u + s * 0.34, y + 0.28, s > 0 ? -0.1 : Math.PI + 0.1, 0.36, 0.07, 0.08); leaf(f, u + s * 0.3, y + 0.86, s > 0 ? 0.1 : Math.PI - 0.1, 0.36, 0.07, 0.08); }
  for (let i = 0; i < 5; i++) leaf(f, u, y + 1.02, Math.PI * (0.14 + i * 0.18), 0.36, 0.085, 0.08, 0.1); boss(f, u, y + 1.02, 0.1, 0.1, 0.14, 0.08, 8);
}
/** The garland round the clock and the arms in the broken pediment; `y` is the top of its cornice. */
export function bankCoat(f: Facade, y: number, detail: Detail) {
  const { kit } = f; kit.material = 'stone'; if (detail) { shaped(f, 0, [[0.5, y], [0.5, y + 0.8], [0.2, y + 1.2]], -0.3, 0.25); return; }
  shaped(f, 0, [[0.42, y], [0.5, y + 0.3], [0.46, y + 0.75], [0.3, y + 0.92]], -0.35, 0.16);
  // the shield, the crown over it, a scroll and a spray to each side
  boss(f, 0, y + 0.42, 0.3, 0.36, 0.14, 0.16, 14); f.block(-0.3, 0.3, y + 0.84, y + 0.95, -0.1, 0.3); for (let i = -2; i <= 2; i++) boss(f, i * 0.13, y + 1.03, 0.065, 0.11, 0.1, 0.12, 6); boss(f, 0, y + 1.16, 0.12, 0.1, 0.14, 0.05, 8);
  for (const s of [-1, 1]) { ring(f, s * 0.44, y + 0.66, 0.04, 0.17, 0.14, 0.16, 8); ring(f, s * 0.46, y + 0.2, 0.04, 0.17, 0.14, 0.16, 8); leaf(f, s * 0.42, y + 0.4, s > 0 ? -0.2 : Math.PI + 0.2, 0.5, 0.11, 0.16, 0.1); }
  // the frame of the clock: one plate of strapwork with a wavy edge, scrolls at its corners, a roll over the face
  const c = y - 0.18 - 1.35, row: [number, number][] = [[0.34, -0.86], [0.58, -0.76], [0.66, -0.56], [0.6, -0.36], [0.71, -0.12], [0.66, 0.12], [0.75, 0.34], [0.7, 0.56], [0.8, 0.72], [0.79, 0.94], [0.58, 1.03], [0.36, 0.94], [0.26, 1.04]];
  shaped(f, 0, row.map(([w, v]): [number, number] => [w, c + v]), -0.08, 0.04, false);
  for (const s of [-1, 1]) {
    // its raised edge, all the way up
    const q = (k: number, inset: number, h: number) => f.at(s * (row[k][0] - inset), c + row[k][1], h), side = f.at(s, 0, 0).sub(f.at(0, 0, 0)); for (let k = 0; k + 1 < row.length - 1; k++) { kit.quad(q(k, 0, 0.04), q(k + 1, 0, 0.04), q(k + 1, 0.035, 0.12), q(k, 0.035, 0.12), side.clone().add(f.out)); kit.quad(q(k, 0.035, 0.12), q(k + 1, 0.035, 0.12), q(k + 1, 0.11, 0.04), q(k, 0.11, 0.04), f.out.clone().sub(side)); }
    ring(f, s * 0.48, c - 0.66, 0.03, 0.16, 0.13, 0.04, 7); ring(f, s * 0.66, c + 0.84, 0.03, 0.15, 0.13, 0.04, 7); leaf(f, s * 0.54, c + 0.9, s > 0 ? Math.PI - 0.25 : 0.25, 0.3, 0.07, 0.04, 0.08); leaf(f, s * 0.36, c - 0.68, s > 0 ? Math.PI + 0.2 : -0.2, 0.36, 0.08, 0.04, 0.08);
  }
  const e = (i: number, x: number) => { const a = (i / 5 - 0.5) * Math.PI; return f.at(x, c + 0.8 + Math.sin(a) * 0.12, 0.04 + Math.cos(a) * 0.14); }; for (let i = 0; i < 5; i++) kit.quad(e(i, -0.25), e(i, 0.25), e(i + 1, 0.25), e(i + 1, -0.25), e(i, 0).add(e(i + 1, 0)).multiplyScalar(0.5).sub(f.at(0, c + 0.8, 0.04))); for (const s of [-1, 1]) ring(f, s * 0.27, c + 0.8, 0.02, 0.13, 0.14, 0.04, 8);
  // five discs under it, each lapping over the one before
  for (let k = 0; k < 5; k++) { const x = (k - 2) * 0.27, v = y - 0.18 - 2.3 - 0.42, h = 0.05 + k * 0.022, n = 10, q = (i: number, r: number, t: number) => f.at(x + Math.cos(i / n * Math.PI * 2) * r, v + Math.sin(i / n * Math.PI * 2) * r, t), m = f.at(x, v, 0); for (let i = 0; i < n; i++) { kit.quad(q(i, 0.225, 0), q(i + 1, 0.225, 0), q(i + 1, 0.2, h), q(i, 0.2, h), q(i + 0.5, 1, 0).sub(m)); kit.tri(q(i, 0.2, h), q(i + 1, 0.2, h), f.at(x, v, h + 0.015), f.out); } }
}
