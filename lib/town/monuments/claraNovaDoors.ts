// The two stone fronts of Santa Clara a Nova: the door of the church and the porch of the gate tower. Drawn over the photographs of Conway (makers-372, makers-371).
// Angels, the queen, the two reclining figures and the arms are for the sculptor; what is here is architecture.
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import { crossOn, type Detail, type Facade, type MeshKit } from './modernParts.ts';
import { slab } from './townHallFront.ts';

type P = readonly [number, number];
/** A band of even width along a line in the face, from depth 0 to `d`: `lean` moves the line to one side of the band. */
function band(f: Facade, line: readonly P[], w: number, d0: number, d: number, edges = true) {
  const { kit, at, out } = f, o = at(0, 0, 0), rim = line.map(([a, b], i) => { const [p, q] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, x = -(q[1] - p[1]) / l * w / 2, y = (q[0] - p[0]) / l * w / 2; return [[a - x, b - y], [a + x, b + y]] as const; });
  for (let i = 0; i + 1 < rim.length; i++) { const [[a, b], [e, g]] = [rim[i], rim[i + 1]], n = at(b[0] - a[0], b[1] - a[1], 0).sub(o); kit.quad(at(...a, d), at(...e, d), at(...g, d), at(...b, d), out); if (!edges) continue; kit.quad(at(...b, d0), at(...g, d0), at(...g, d), at(...b, d), n); kit.quad(at(...a, d0), at(...e, d0), at(...e, d), at(...a, d), n.clone().negate()); }
}
/** A scroll: a round eye standing out of the face, with a spiral on it. */
function scroll(f: Facade, u: number, y: number, r: number, d0: number, d: number, s: number, near: boolean) {
  const n = near ? 14 : 7, ring = Array.from({ length: n }, (_, i) => [u + Math.cos(i / n * Math.PI * 2) * r, y + Math.sin(i / n * Math.PI * 2) * r] as const); slab(f, ring, d0, d); if (!near) return;
  band(f, Array.from({ length: 12 }, (_, i) => { const t = i / 11, a = Math.PI * (0.5 + 3 * t), q = r * (0.86 - 0.7 * t); return [u + s * Math.cos(a) * q, y + Math.sin(a) * q] as const; }), r * 0.2, d, d + r * 0.12);
}
const both = (draw: (s: number) => void) => { for (const s of [-1, 1]) draw(s); };
const curve = (pts: readonly P[], n: number): P[] => { // through all the points, rounded (Catmull-Rom)
  const out: P[] = []; for (let i = 0; i + 1 < pts.length; i++) { const [a, b, c, e] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]]; for (let k = 0; k < n; k++) { const t = k / n, q = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t ** 3); out.push([q(0), q(1)]); } } out.push(pts[pts.length - 1]); return out;
};

/** The door of the church, its middle at `u`, its sill at `y`. It fills the 5 m between the two middle pilasters: `W` and `H` bring the measures below to that. */
export function churchDoor(f: Facade, u: number, y: number, d: Detail) {
  const { kit, panel } = f, near = d === 0, W = 0.83, H = 0.87, U = (a: number) => u + a * W, Y = (h: number) => y + h * H, block = (a: number, b: number, p: number, q: number, d0: number, d1: number) => f.block(U(a), U(b), Y(p), Y(q), d0, d1);
  kit.material = 'door'; panel(U(-1.26), U(1.26), Y(0), Y(4.28), 0.04); if (d === 2) return;
  if (near) { block(-0.03, 0.03, 0, 4.2, 0.04, 0.09); both((s) => { for (const [p, q] of [[0.3, 1.5], [1.7, 2.9], [3.1, 4]]) block(Math.min(s * 0.2, s * 1.1), Math.max(s * 0.2, s * 1.1), p, q, 0.04, 0.08); }); }
  kit.material = 'stone'; both((s) => { const [a, b] = s > 0 ? [1.26, 1.7] : [-1.7, -1.26]; block(a, b, 0, 4.28, 0, 0.16); }); block(-1.7, 1.7, 4.28, 4.72, 0, 0.16);
  if (near) { both((s) => block(s > 0 ? 1.5 : -1.7, s > 0 ? 1.7 : -1.5, 0, 4.5, 0.16, 0.22)); block(-1.7, 1.7, 4.5, 4.72, 0.16, 0.22); }
  // pilasters on plinths, entablature, cornice
  both((s) => { const at = (a: number, b: number, p: number, q: number, e: number) => block(Math.min(s * a, s * b), Math.max(s * a, s * b), p, q, 0, e); at(1.7, 2.86, 0, 0.5, 0.42); at(1.76, 2.62, 0.5, 4.5, 0.32); at(2.62, 2.78, 0.5, 4.5, 0.16); at(1.72, 2.82, 4.42, 4.72, 0.4); at(1.76, 2.78, 4.72, 5.5, 0.34); if (near) at(1.95, 2.44, 0.8, 4.2, 0.36); });
  block(-1.76, 1.76, 4.72, 5.5, 0, 0.2); block(-2.95, 2.95, 5.5, 5.62, 0, 0.42); block(-3.1, 3.1, 5.62, 5.8, 0, 0.62);
  // the storey over it: a sunk panel for the arms between two short pilasters, scrolls at their feet
  block(-1.6, 1.6, 5.8, 8.3, 0, 0.14); both((s) => block(s > 0 ? 1.28 : -1.6, s > 0 ? 1.6 : -1.28, 5.95, 8.2, 0.14, 0.3)); block(-1.6, 1.6, 8.2, 8.42, 0.1, 0.32); block(-1.6, 1.6, 5.8, 5.98, 0.1, 0.3); block(-1.7, 1.7, 8.42, 8.95, 0, 0.2);
  both((s) => { const at = (a: number, b: number, p: number, q: number, e: number) => block(Math.min(s * a, s * b), Math.max(s * a, s * b), p, q, 0, e); at(1.64, 2.46, 5.8, 6.1, 0.42); at(1.72, 2.34, 6.1, 8.05, 0.32); at(1.64, 2.42, 7.1, 7.22, 0.38); at(1.68, 2.38, 8.42, 8.95, 0.34); at(1.6, 2.5, 8.3, 8.44, 0.42);
    kit.material = 'stone'; for (const a of [1.7, 2.34]) scroll(f, U(s * a), Y(8.18), 0.15, 0, 0.44, s * (a > 2 ? 1 : -1), near);
    scroll(f, U(s * 2.62), Y(6.42), 0.28, 0, 0.34, s, near); band(f, curve([[U(s * 2.92), Y(6.6)], [U(s * 2.62), Y(6.95)], [U(s * 2.46), Y(7.3)], [U(s * 2.44), Y(7.75)]], near ? 4 : 1), 0.16, 0, 0.3); });
  block(-2.62, 2.62, 8.95, 9.08, 0, 0.44); block(-2.9, 2.9, 9.08, 9.26, 0, 0.62);
  // the broken pediment rolls up into two scrolls; the cross stands between them
  both((s) => { const line = curve([[2.9, 9.34], [2.45, 9.5], [2.05, 9.95], [1.6, 10.28], [1.2, 10.3]], near ? 5 : 1).map(([a, b]) => [U(s * a), Y(b)] as const), under = line.map(([a, b]) => [a, b - 0.24] as const);
    slab(f, [[U(s * 2.75), Y(9.26)], ...under.slice(1), [U(s * 0.95), Y(9.26)]], 0, 0.3); band(f, line, 0.22, 0, 0.62); scroll(f, U(s * 1.2), Y(9.98), 0.32, 0, 0.6, -s, near); });
slab(f, [[U(-0.95), Y(9.26)], [U(0.95), Y(9.26)], [U(0.36), Y(9.8)], [U(-0.36), Y(9.8)]], 0, 0.3); block(-0.42, 0.42, 9.8, 9.92, 0, 0.36);
  crossOn(f, u, Y(9.9), 0.85, 0.2, d);
}

/** Bulb, tapering shaft and a bunch of leaves on top, as they stand along the terrace. `h`: how high. */
export function spire(kit: MeshKit, x: number, z: number, y: number, h: number, d: Detail) {
  if (d === 2) return; const q = (r: number, t: number): [number, number] => [r * h, y + t * h]; kit.material = 'stone';
  turned(kit, x, z, d ? [q(0.12, 0), q(0.19, 0.24), q(0, 1)] : [q(0.13, 0), q(0.13, 0.12), q(0.07, 0.15), q(0.19, 0.26), q(0.18, 0.33), q(0.1, 0.39), q(0.052, 0.83), q(0.095, 0.88), q(0.085, 0.96), q(0, 1)], d ? 4 : 8, d ? Math.PI / 4 : 0);
}

/** A pine cone on a square stand, over the piers of the church. */
export function cone(kit: MeshKit, x: number, z: number, y: number, h: number, d: Detail) {
  if (d === 2) return; const q = (r: number, t: number): [number, number] => [r * h, y + t * h]; kit.material = 'stone';
  turned(kit, x, z, d ? [q(0.24, 0), q(0.24, 0.4)] : [q(0.24, 0), q(0.22, 0.3), q(0.29, 0.33), q(0.29, 0.4)], 4, Math.PI / 4);
  turned(kit, x, z, d ? [q(0.12, 0.4), q(0.22, 0.65), q(0, 1)] : [q(0.12, 0.4), q(0.1, 0.46), q(0.2, 0.56), q(0.22, 0.68), q(0.15, 0.84), q(0.05, 0.93), q(0, 1)], d ? 4 : 8, d ? Math.PI / 4 : 0);
}
/** A close iron grating before a window, `gap` between its bars. */
export function grating(f: Facade, u: number, half: number, y0: number, y1: number, at: number, gap: number, d: Detail) {
  if (d) return; f.kit.material = 'iron'; const n = Math.round(half * 2 / gap), m = Math.round((y1 - y0) / gap);
  for (let i = 1; i < n; i++) { const a = u - half + i / n * half * 2; f.panel(a - 0.018, a + 0.018, y0, y1, at + 0.01); } for (let i = 1; i < m; i++) { const b = y0 + i / m * (y1 - y0); f.panel(u - half, u + half, b - 0.018, b + 0.018, at); }
}
/** Blocks of stone up a wall, one over another with a gap between them. */
export function blocks(f: Facade, u: number, half: number, y0: number, y1: number, d: Detail) {
  if (d === 2) return; f.kit.material = 'stone'; if (d === 1) { f.panel(u - half, u + half, y0, y1, 0.08); return; }
  const n = Math.max(2, Math.round((y1 - y0) / 0.52)), h = (y1 - y0) / n; for (let i = 0; i < n; i++) f.block(u - half, u + half, y0 + i * h, y0 + (i + 1) * h - 0.09, 0, 0.12);
}

/** Doors, shell-headed windows, columns and gable of the porch on its stone front (16.2 m long, 6.5 m to the terrace). */
export function porchDoors(f: Facade, rear: Facade, d: Detail) {
  const { kit, at, block, panel } = f, near = d === 0; if (d === 2) return;
  // the door under a low arch, its moulded frame
  kit.material = 'door'; const arch = { u: 0, half: 0.97, y0: 0.3, spring: 3.62, rise: 0.22 }; f.fill(arch, 0.05, 6); if (near) { kit.material = 'dark'; panel(-0.02, 0.02, 0.3, 3.7, 0.07); }
  /** A window that widens downwards like a bell, a grille in it, two scrolls over it. */
  const bell = (u: number, y: number, w: number, h: number) => {
    const side = curve([[w, y], [w * 0.86, y + h * 0.25], [w * 0.66, y + h * 0.6], [w * 0.58, y + h * 0.84]], near ? 3 : 1), top = curve([[w * 0.58, y + h * 0.84], [w * 0.36, y + h * 0.97], [0, y + h]], near ? 2 : 1), half = [...side, ...top.slice(1)], ring = [...half.map(([a, b]) => [u + a, b] as const), ...half.slice(0, -1).reverse().map(([a, b]) => [u - a, b] as const)];
    kit.material = 'glass'; for (let i = 0; i + 1 < half.length; i++) { const [[a, b], [e, g]] = [half[i], half[i + 1]]; if (Math.abs(g - b) < 1e-6) continue; kit.quad(at(u - a, b, 0.05), at(u + a, b, 0.05), at(u + e, g, 0.05), at(u - e, g, 0.05), f.out); }
    kit.material = 'stone'; band(f, ring, 0.26, 0, near ? 0.2 : 0.07, near); band(f, [[u - w - 0.1, y - 0.02], [u + w + 0.1, y - 0.02]], 0.16, 0, 0.2);
    if (near) { kit.material = 'white'; const wide = (b: number) => { for (let i = 0; i + 1 < half.length; i++) if (b <= half[i + 1][1]) return half[i][0] + (half[i + 1][0] - half[i][0]) * (b - half[i][1]) / (half[i + 1][1] - half[i][1]); return 0; }; for (const t of [0.2, 0.42, 0.64, 0.84]) { const b = y + h * t, a = wide(b); panel(u - a, u + a, b - 0.02, b + 0.02, 0.09); } for (const k of [-0.66, -0.33, 0, 0.33, 0.66]) band(f, side.map(([a, b]) => [u + a * k, b] as const).concat([[u + 0.55 * w * k, y + h * (1 - 0.16 * k * k * 1.6)]]), 0.04, 0.07, 0.1); }
    if (near) both((s) => { kit.material = 'stone'; band(f, curve([[w * 1.12, y + h * 0.98], [w * 0.92, y + h * 1.06], [w * 0.6, y + h * 1.26], [w * 0.36, y + h * 1.38]], near ? 4 : 1).map(([a, b]) => [u + s * a, b] as const), 0.14, 0, 0.36); scroll(f, u + s * w * 0.3, y + h * 1.29, 0.15, 0, 0.36, -s, near); });
  };
  bell(0, 4.12, 1.08, 1.42); for (const u of [-4.3, 4.3]) bell(u, 4.2, 0.84, 1.16);
  kit.material = 'stone'; f.surround(arch, 0.3, 0.16, near ? 6 : 2); both((s) => { block(s > 0 ? 1.27 : -1.42, s > 0 ? 1.42 : -1.27, 0.3, 4.05, 0, 0.1);
    // the blind panels at the sides, in a frame with a sill
    kit.material = 'rough'; panel(s * 4.3 - 0.72, s * 4.3 + 0.72, 1.42, 3.98, 0.04); kit.material = 'stone'; for (const [a, b] of [[-0.98, -0.72], [0.72, 0.98]]) block(s * 4.3 + a, s * 4.3 + b, 0.7, 4.12, 0, 0.14); block(s * 4.3 - 0.72, s * 4.3 + 0.72, 1.2, 1.42, 0, 0.16);
    // a niche between two pilasters, a shelf on a drop under it
    const o = { u: s * 6.85, half: 0.46, y0: 2.05, spring: 3.7, rise: 0.46 }; kit.material = 'rough'; f.fill(o, 0.03, near ? 6 : 4); kit.material = 'stone'; if (near) f.surround(o, 0.1, 0.09, 6); block(o.u - 0.56, o.u + 0.56, 1.92, 2.05, 0, 0.3); if (near) slab(f, [[o.u - 0.4, 1.92], [o.u - 0.3, 1.7], [o.u, 1.4], [o.u + 0.3, 1.7], [o.u + 0.4, 1.92]], 0, 0.14);
    for (const u of [5.95, 7.72]) { block(s * u - 0.4, s * u + 0.4, 0, 0.95, 0, 0.24); block(s * u - 0.32, s * u + 0.32, 0.95, 5.2, 0, 0.16); block(s * u - 0.4, s * u + 0.4, 5.2, 5.45, 0, 0.24); block(s * u - 0.32, s * u + 0.32, 5.45, 6.05, 0, 0.18); }
    // two Tuscan columns on one pedestal, their own piece of entablature
    block(s * 2.38 - 0.86, s * 2.38 + 0.86, 0, 1, 0, 1.38); for (const u of [1.95, 2.81]) { const p = at(s * u, 0, 0.94); block(s * u - 0.38, s * u + 0.38, 1, 1.12, 0.56, 1.32); turned(kit, p.x, p.z, near ? [[0.37, 1.12], [0.37, 1.22], [0.31, 1.28], [0.31, 2.9], [0.26, 5.08], [0.3, 5.12], [0.27, 5.17], [0.36, 5.3]] : [[0.32, 1.12], [0.28, 5.3]], near ? 12 : 4, 0, 'open'); block(s * u - 0.38, s * u + 0.38, 5.3, 5.42, 0.56, 1.32); block(s * u - 0.3, s * u + 0.3, 1, 5.42, 0, 0.1); }
    block(s * 2.38 - 0.82, s * 2.38 + 0.82, 5.42, 6.05, 0, 1.28); block(s * 2.38 - 1, s * 2.38 + 1, 6.05, 6.2, 0, 1.4); block(s * 2.38 - 1.1, s * 2.38 + 1.1, 6.2, 6.5, 0, 1.55); });
  // the gable, broken forward over the columns; the two reclining figures lie on its lower slopes
  slab(f, [[-3.3, 6.5], [3.3, 6.5], [1.2, 7.5], [0, 7.92], [-1.2, 7.5]], 0, 0.9);
  both((s) => { band(f, [[s * 3.5, 6.56], [s * 1.12, 7.68]], 0.2, 0, 1.52); band(f, [[s * 1.3, 7.42], [0, 8]], 0.2, 0, 1.2); kit.material = 'stone'; scroll(f, s * 0.52, 8.2, 0.24, 0.3, 0.7, s, near); band(f, curve([[s * 0.5, 8.42], [s * 0.26, 8.5], [s * 0.16, 8.9]], near ? 3 : 1), 0.12, 0.3, 0.7); });
  // seen from the terrace: the back of the gable and of its crest
  kit.material = 'stone'; slab(rear, [[-3.55, 6.5], [3.55, 6.5], [1.2, 7.78], [0, 8.08], [-1.2, 7.78]], -0.02, 0); both((s) => slab(rear, Array.from({ length: near ? 14 : 7 }, (_, i, n = near ? 14 : 7) => [s * 0.52 + Math.cos(i / n * Math.PI * 2) * 0.24, 8.2 + Math.sin(i / n * Math.PI * 2) * 0.24] as const), -0.32, -0.3));
  const crest = at(0, 0, 0.48), thin = Math.abs(f.out.x) > 0.5; kit.box(crest.x, crest.z, 7.9, 8.95, thin ? 0.18 : 0.2, thin ? 0.2 : 0.18); kit.box(crest.x, crest.z, 8.95, 9.08, thin ? 0.25 : 0.28, thin ? 0.28 : 0.25);
}
