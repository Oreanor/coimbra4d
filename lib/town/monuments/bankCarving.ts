import type { Detail } from '../build.ts';
import { shaped, v3, type Facade } from './modernParts.ts';

// The carvings of the Bank of Portugal's front (bankHouse.ts), after portugal-645: on each pier a lion's head, leaves, a tablet, a winged medallion and an open book; cartouches on the parapet; the arms over the clock.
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
  for (const s of [-1, 1]) boss(f, u + s * w * 1.25, y + h * 0.5, w * 0.6, w * 0.6, 0.09, 0, 8); if (wide > 1) for (const s of [-1, 1]) { leaf(f, u + s * 0.2, y + 0.2, s > 0 ? -0.25 : Math.PI + 0.25, 0.42, 0.1, 0.13); leaf(f, u + s * 0.2, y + 0.36, s > 0 ? 0.15 : Math.PI - 0.15, 0.36, 0.09, 0.13); }
}
/** The long carving down a pier; `d` is its face. */
export function bankGarland(f: Facade, u: number, d: number, detail: Detail) {
  const { kit } = f; if (detail === 2) return; kit.material = 'stone';
  if (detail === 1) { f.block(u - 0.24, u + 0.24, 6.75, 7.3, d, d + 0.14); f.block(u - 0.36, u + 0.36, 5, 5.7, d, d + 0.12); f.block(u - 0.3, u + 0.3, 4.1, 4.5, d, d + 0.08); return; }
  // the lion's head in its mane
  for (let i = 0; i < 9; i++) { const a = i * Math.PI / 4.5 + Math.PI / 2; leaf(f, u + Math.cos(a) * 0.1, 7.05 + Math.sin(a) * 0.11, a, 0.19, 0.105, d, 0.12); }
  boss(f, u, 7.06, 0.2, 0.22, 0.17, d, 10); boss(f, u, 6.97, 0.1, 0.085, 0.13, d + 0.12, 8); for (const s of [-1, 1]) { boss(f, u + s * 0.15, 7.22, 0.055, 0.055, 0.1, d + 0.03, 6); boss(f, u + s * 0.08, 7.11, 0.045, 0.03, 0.05, d + 0.13, 6); } kit.material = 'timberDark'; f.block(u - 0.05, u + 0.05, 6.89, 6.905, d + 0.2, d + 0.235); kit.material = 'stone';
  // the ribbon down the middle, leaves, the tablet
  f.block(u - 0.03, u + 0.03, 3.85, 6.86, d, d + 0.05);
  for (const s of [-1, 1]) { leaf(f, u + s * 0.02, 6.5, s > 0 ? 0.65 : Math.PI - 0.65, 0.42, 0.075, d); leaf(f, u + s * 0.02, 6.5, s > 0 ? 1.1 : Math.PI - 1.1, 0.34, 0.06, d); leaf(f, u + s * 0.04, 5.86, s > 0 ? -0.5 : Math.PI + 0.5, 0.36, 0.07, d); }
  f.block(u - 0.33, u + 0.33, 6, 6.36, d, d + 0.07); f.block(u - 0.25, u + 0.25, 6.06, 6.3, d + 0.07, d + 0.1); for (const s of [-1, 1]) boss(f, u + s * 0.37, 6.18, 0.07, 0.07, 0.09, d, 8);
  // the winged medallion with a head seen from the side
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) leaf(f, u + s * 0.3, 5.42 - i * 0.08, s > 0 ? 0.85 - i * 0.3 : Math.PI - 0.85 + i * 0.3, 0.46 - i * 0.05, 0.095, d, 0.07);
  ring(f, u, 5.28, 0.29, 0.41, 0.1, d); boss(f, u, 5.28, 0.3, 0.3, 0.03, d, 14); boss(f, u + 0.01, 5.33, 0.12, 0.15, 0.1, d + 0.02, 10); boss(f, u - 0.11, 5.3, 0.05, 0.035, 0.06, d + 0.03, 6); boss(f, u + 0.02, 5.12, 0.15, 0.07, 0.07, d + 0.02, 10);
  // the open book, a knot of leaves under it
  const page = (s: number) => { const p = (k: number, y: number, e: number) => f.at(u + s * k, y, d + e); kit.quad(p(0, 4.32, 0.05), p(0.4, 4.42, 0.13), p(0.4, 4.74, 0.13), p(0, 4.64, 0.05), f.out.clone().add(v3(0, 0.1, 0))); kit.quad(p(0.4, 4.42, 0.13), p(0.4, 4.74, 0.13), p(0.4, 4.74, 0), p(0.4, 4.42, 0), p(1, 0, 0).sub(p(0, 0, 0))); kit.quad(p(0, 4.64, 0.05), p(0.4, 4.74, 0.13), p(0.4, 4.74, 0), p(0, 4.64, 0), v3(0, 1, 0)); kit.quad(p(0, 4.32, 0.05), p(0.4, 4.42, 0.13), p(0.4, 4.42, 0), p(0, 4.32, 0), v3(0, -1, 0)); }; page(-1); page(1);
  for (const s of [-1, 1]) { leaf(f, u + s * 0.02, 4.1, s > 0 ? 0.1 : Math.PI - 0.1, 0.38, 0.08, d); leaf(f, u, 4.02, s > 0 ? -0.75 : Math.PI + 0.75, 0.36, 0.07, d); } leaf(f, u, 3.98, -Math.PI / 2, 0.36, 0.06, d);
}
/** A shaped gable on the parapet with a cartouche, `w` half its width. */
export function bankShield(f: Facade, u: number, y: number, w: number, detail: Detail) {
  const { kit } = f; kit.material = 'stone'; if (detail === 2) { kit.tri(f.at(u - w, y + 0.7, 0.05), f.at(u + w, y + 0.7, 0.05), f.at(u, y + 1.35, 0.05), f.out); return; }
  shaped(f, u, detail ? [[w, y], [w, y + 0.75], [0.35, y + 1.3]] : [[w, y], [w, y + 0.72], [w * 0.86, y + 0.82], [w * 0.62, y + 0.95], [w * 0.45, y + 1.15], [w * 0.28, y + 1.3]], -0.25, 0.08); if (detail) { f.block(u - 0.35, u + 0.35, y + 0.2, y + 0.85, 0.08, 0.17); return; }
  boss(f, u, y + 0.55, 0.36, 0.25, 0.1, 0.08, 12); for (const s of [-1, 1]) { ring(f, u + s * 0.5, y + 0.72, 0.03, 0.13, 0.1, 0.08, 8); ring(f, u + s * 0.5, y + 0.36, 0.03, 0.12, 0.1, 0.08, 8); leaf(f, u + s * 0.34, y + 0.28, s > 0 ? -0.1 : Math.PI + 0.1, 0.36, 0.07, 0.08); leaf(f, u + s * 0.3, y + 0.86, s > 0 ? 0.1 : Math.PI - 0.1, 0.36, 0.07, 0.08); }
  for (let i = 0; i < 5; i++) leaf(f, u, y + 1.02, Math.PI * (0.14 + i * 0.18), 0.36, 0.085, 0.08, 0.1); boss(f, u, y + 1.02, 0.1, 0.1, 0.14, 0.08, 8);
}
/** The garland round the clock and the arms in the broken pediment; `y` is the top of its cornice. */
export function bankCoat(f: Facade, y: number, detail: Detail) {
  const { kit } = f; kit.material = 'stone'; if (detail) { shaped(f, 0, [[0.5, y], [0.5, y + 0.8], [0.2, y + 1.2]], -0.3, 0.25); return; }
  shaped(f, 0, [[0.42, y], [0.5, y + 0.3], [0.46, y + 0.75], [0.3, y + 0.92]], -0.35, 0.16);
  // the shield, the crown over it, a scroll and a spray to each side
  boss(f, 0, y + 0.42, 0.3, 0.36, 0.14, 0.16, 14); f.block(-0.3, 0.3, y + 0.84, y + 0.95, -0.1, 0.3); for (let i = -2; i <= 2; i++) boss(f, i * 0.13, y + 1.03, 0.065, 0.11, 0.1, 0.12, 6); boss(f, 0, y + 1.16, 0.12, 0.1, 0.14, 0.05, 8);
  for (const s of [-1, 1]) { ring(f, s * 0.44, y + 0.66, 0.04, 0.17, 0.14, 0.16, 12); ring(f, s * 0.46, y + 0.2, 0.04, 0.17, 0.14, 0.16, 12); leaf(f, s * 0.42, y + 0.4, s > 0 ? -0.2 : Math.PI + 0.2, 0.5, 0.11, 0.16, 0.1); }
  // leaves about the face of the clock
  const c = y - 0.18 - 1.35; for (const s of [-1, 1]) for (const [a, l] of [[0.95, 0.42], [0.45, 0.34], [-0.45, 0.34], [-0.95, 0.42]]) leaf(f, s * Math.cos(a) * 0.68, c + Math.sin(a) * 0.68, s > 0 ? a : Math.PI - a, l * 0.95, 0.15, -0.07, 0.12);
  boss(f, 0, c + 0.82, 0.2, 0.13, 0.14, -0.04, 10); boss(f, 0, c - 0.8, 0.16, 0.1, 0.12, -0.04, 10);
  for (let i = 0; i < 5; i++) ring(f, (i - 2) * 0.26, y - 0.18 - 2.3 - 0.42, 0.06, 0.15, 0.06, 0, 8);
}
