import type { Detail, MeshKit } from '../build.ts';
import { along, archLine, body, boss, budded, canopy, course, crocket, disc, drum, knob, leafCorbel, mould, ovalRing, palm, roll, rope, saint, shield, type Hat, type P2 } from './cruzCarving.ts';
import { archCurve, boxFaces, DOWN, facade, swept, turned, UP, v3, type Facade, type Hole } from './cruzKit.ts';

// The west front of Santa Cruz, 1507-31, in the frame and with the numbers of sites/coimbra-timeline/dossiers/santa-cruz-brief.md, parts 2 to 5:
// two towers that turn from square to octagon under stone spires, a middle body with its crown, and before the yellow wall a portal of white
// stone. Measured on the scan of the front, the drawing of 1997 and the photograph of 1 April 2026; its state in 1873 by the photograph of 1869.

/** What the front is made of, by year: clean and white when new, grown dark by the photographs, cleaned since. */
export function stones(year: number) {
  if (year < 1800) return { wall: 'stone', low: 'stone', course: 'stoneOld', top: 'stoneOld', white: 'marble', worn: 'marble', dark: 'stoneOld' };
  if (year < 1990) return { wall: 'stoneOld', low: 'stoneOld', course: 'stoneDark', top: 'stoneDark', white: 'limeGrey', worn: 'limeSmoke', dark: 'lichen' };
  return { wall: 'stone', low: 'dressedPale', course: 'stoneDark', top: 'stoneDark', white: 'marble', worn: 'limeCream', dark: 'lichen' };
}
const STRING: P2[] = [[0, -0.34], [0.03, -0.32], [0.05, -0.26], [0.12, -0.21], [0.14, -0.19], [0.14, -0.13], [0, 0]], PLAIN: P2[] = [[0, -0.34], [0.14, -0.19], [0.14, -0.13], [0, 0]];
const STRINGS = [5, 9.5, 14.6], D = 3.3, OCT: P2[] = [[-8.25, 0], [-6.35, 0], [-5.15, -1.2], [-5.15, -2.7], [-6.35, -3.9], [-8.25, -3.9], [-9.25, -2.9], [-9.25, -1]];

/** Bosses in a cornice's hollow, one every `step`. */
const bosses = (f: Facade, u0: number, u1: number, y: number, step: number, r: number, d0: number, d1: number) => { const n = Math.max(1, Math.round((u1 - u0) / step)); for (let i = 0; i < n; i++) boss(f, u0 + (i + 0.5) * (u1 - u0) / n, y, r, d0, d1, Math.PI / 4); };
/** A stone beast leaning out of a wall. */
function gargoyle(f: Facade, u: number, y: number, near: boolean) {
  const { kit, at } = f; if (!near) { kit.beam(at(u, y + 0.1, -0.1), at(u, y, 0.75), 0.3, 0.32, UP, [false, true]); return; }
  kit.beam(at(u, y + 0.12, -0.1), at(u, y + 0.16, 0.62), 0.32, 0.34, UP, [false, true]); kit.beam(at(u, y + 0.24, 0.5), at(u, y - 0.14, 0.92), 0.27, 0.28, UP, [true, true]);
  for (const s of [-1, 1]) { const p = at(u + s * 0.13, y + 0.33, 0.6); knob(kit, p.x, p.y, p.z, 0.07, 0.14); kit.beam(at(u + s * 0.2, y + 0.05, 0.05), at(u + s * 0.17, y - 0.22, 0.4), 0.1, 0.12, UP, [false, true]); }
}

function tower(kit: MeshKit, s: number, foot: number, detail: Detail, m: ReturnType<typeof stones>, year: number) {
  const near = detail === 0, [x0, x1] = s < 0 ? [-9.22, -4.6] : [4.6, 9.22], plan = [[x0, -D], [x1, -D], [x1, 0], [x0, 0]] as P2[], oct = OCT.map(([x, z]): P2 => [s < 0 ? x : -x, z]);
  for (const { f, half } of boxFaces(kit, x0, -D, x1, 0)) { kit.material = m.low; f.panel(-half, half, foot, 4.8, 0); kit.material = m.wall; f.panel(-half, half, 4.8, 14.6, 0); }
  kit.material = m.wall; kit.quad(v3(x0, 14.6, -D), v3(x1, 14.6, -D), v3(x1, 14.6, 0), v3(x0, 14.6, 0), UP);
  kit.fan(oct.map(([x, z]) => v3(x, 14.59, z)), DOWN);
  swept(kit, oct, [[0, 14.6], [0, 20.95]], false);
  kit.material = m.course;
  for (const y of STRINGS) swept(kit, plan, (near ? STRING : PLAIN).map(([o, h]): P2 => [o, y + h]), false);
  swept(kit, oct, (near ? STRING : PLAIN).map(([o, h]): P2 => [o, 18.3 + h]), false);
  // the corners left free by the octagon: small three-sided pyramids of stone
  for (const [cx, cz, a, b, hx, hz] of [[-9.22, 0, [-8.2, 0], [-9.22, -1.05], -8.75, -0.5], [-4.6, 0, [-5.85, 0], [-4.6, -1.25], -5.68, -0.66]] as const) {
    const k = -s, p = [v3(cx * k, 14.6, cz), v3(a[0] * k, 14.6, a[1]), v3(b[0] * k, 14.6, b[1])], tip = v3(hx * k, 15.6, hz), mid = p[0].clone().add(p[1]).add(p[2]).multiplyScalar(1 / 3);
    for (let i = 0; i < 3; i++) { const q = p[i].clone().add(p[(i + 1) % 3]).multiplyScalar(0.5).sub(mid); kit.tri(p[i], p[(i + 1) % 3], tip, q.setY(0.3)); }
  }
  // the cornice with its rosettes
  swept(kit, oct, (near ? [[0, 20.9], [0.04, 20.95], [0.1, 20.97], [0.3, 21.23], [0.33, 21.25], [0.33, 21.36], [0, 21.45]] : [[0, 20.9], [0.33, 21.25], [0.33, 21.36], [0, 21.45]]) as P2[]);
  if (near) oct.forEach((p, i) => { const q = oct[(i + 1) % 8], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [(q[1] - p[1]) / l * s, -(q[0] - p[0]) / l * s]; if ((p[1] + q[1]) / 2 < -3.5) return; const f = facade(kit, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, -n[0], -n[1]); bosses(f, -l / 2, l / 2, 21.08, 0.5, 0.11, 0.14, 0.27); });
  const front = facade(kit, s * 7.3, 0, 0, 1);
  kit.material = m.top; gargoyle(front, 0, 20.98, near);
  // the prior's arms: a square slab with a hat over the shield on the north tower, a rounded one on the south
  if (detail < 2) { kit.material = m.white; if (s < 0) { front.block(-0.3, 0.3, 19.5, 20.5, 0, 0.09); if (near) { shield(front, 0, 20.12, 0.36, 0.46, 0.09, 0.16); front.block(-0.2, 0.2, 20.2, 20.26, 0.09, 0.17); front.block(-0.09, 0.09, 20.26, 20.36, 0.09, 0.16); for (const t of [-1, 1]) roll(front, [[t * 0.19, 20.2], [t * 0.24, 19.95], [t * 0.23, 19.65]], 0.06, 0.09, 0.14); } } else { shield(front, 0, 20.42, 0.75, 0.84, 0, 0.09); if (near) { shield(front, 0, 20.22, 0.38, 0.48, 0.09, 0.16); roll(front, [[-0.3, 20.3], [0, 20.42], [0.3, 20.3]], 0.1, 0.05, 0.15); } } }
  // the spire: courses of stone, rings, four rows of curling leaves on its edges, a crown of leaves at its foot
  const X = s * 7.2, Z = -1.95, a0 = Math.PI / 8, r = (y: number) => { const t: P2[] = [[21.4, 1.8], [23.5, 1.13], [24.7, 0.73], [25.7, 0.3]]; for (let i = 1; i < t.length; i++) if (y <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (y - t[i - 1][0]) / (t[i][0] - t[i - 1][0]); return 0.3; };
  kit.material = m.top;
  turned(kit, X, Z, near ? [[1.8, 21.4], [1.13, 23.5], [0.76, 24.6], [0.86, 24.66], [0.86, 24.76], [0.72, 24.82], [0.42, 25.45], [0.5, 25.5], [0.48, 25.58], [0.34, 25.66], [0.2, 25.8]] : [[1.8, 21.4], [1.13, 23.5], [0.73, 24.7], [0.2, 25.8]], 8, a0);
  if (near) for (let k = 0; k < 16; k++) { const a = a0 + k * Math.PI / 8, R = 1.86, c = Math.cos(a), q = Math.sin(a), f = facade(kit, X + c * (k % 2 ? R * 0.93 : R), Z + q * (k % 2 ? R * 0.93 : R), c, q); kit.quad(f.at(-0.17, 21.4, 0), f.at(0.17, 21.4, 0), f.at(0.12, 21.72, 0.05), f.at(-0.12, 21.72, 0.05), f.out); kit.tri(f.at(-0.14, 21.7, 0.05), f.at(0.14, 21.7, 0.05), f.at(0, 21.86, 0.16), f.out.clone().add(UP)); }
  for (const [y, size] of near ? [[22.15, 0.48], [23.05, 0.47], [23.9, 0.43], [24.95, 0.34]] : [[22.4, 0.42], [23.8, 0.4]]) for (let k = 0; k < 8; k++) { const a = a0 + k * Math.PI / 4, c = Math.cos(a), q = Math.sin(a); crocket(kit, X + c * r(y), y, Z + q * r(y), c, q, size, near); }
  body(kit, X, Z, 25.75, near ? [[0, 0.16, 0.16], [0.16, 0.3, 0.3, 0, 0.3], [0.3, 0.2, 0.2], [0.42, 0.24, 0.24, 0, 0.3], [0.58, 0.08, 0.08]] : [[0, 0.16, 0.16], [0.2, 0.28, 0.28], [0.55, 0.08, 0.08]], near ? 8 : 5);
  budded(kit, X, 26.28, Z, 1.12, near, 0, 0.18);
}

/** The crown: middle body and the two recesses beside it, over the portal. */
function crown(kit: MeshKit, foot: number, detail: Detail, m: ReturnType<typeof stones>, year: number) {
  const near = detail === 0, H = 3.1, front = facade(kit, 0, 0, 0, 1);
  const flanks = [-1, 1].map((s) => ({ s, f: facade(kit, s * H, -D / 2, s, 0) }));
  kit.material = m.wall;
  front.wall(-H, H, 9, 21.3, [{ u: 0, half: 2.05, y0: 11.7, spring: 16.075, rise: 1.7 }], near ? 14 : 7);
  for (const { f } of flanks) f.panel(-D / 2, D / 2, 8, 21.3, 0);
  // the wall behind the crown, seen over the nave's roof
  const hind = facade(kit, 0, -D, 0, -1); hind.panel(-H, H, 16, 21.3, 0); for (const s of [-1, 1]) hind.panel(Math.min(s * H, s * 5.2), Math.max(s * H, s * 5.2), 16, 21.2, 0);
  // the recesses: a wall, broad steps of stone going back, a band, leaves, a slab
  for (const s of [-1, 1]) {
    const mid = s * 4.13, half = 1.04, f = facade(kit, mid, -0.65, 0, 1), lower = facade(kit, s * 3.9, -0.65, 0, 1), k = near ? 6 : 1;
    kit.material = m.wall; lower.panel(-0.8, 0.8, foot, 14.6, 0); f.panel(-half, half, 14.6, 18.3, 0); /* on to the slanting side of the tower */ kit.quad(v3(s * 5.17, 14.6, -0.65), v3(s * 5.8, 14.6, -0.65), v3(s * 5.8, 20.9, -0.65), v3(s * 5.17, 20.9, -0.65), v3(0, 0, 1));
    kit.material = m.course; course(lower, -0.8, 0.8, 14.6, near ? STRING : PLAIN); course(f, -half, half, 18.3, near ? STRING : PLAIN);
    kit.material = m.top;
    if (near) for (let i = 0; i < k; i++) { const y = 18.3 + i * 2 / k, d = -1.75 * i / k; kit.quad(f.at(-half, y, d), f.at(half, y, d), f.at(half, y + 0.07, d), f.at(-half, y + 0.07, d), f.out); kit.quad(f.at(-half, y + 0.07, d), f.at(half, y + 0.07, d), f.at(half, y + 2 / k, d - 1.75 / k), f.at(-half, y + 2 / k, d - 1.75 / k), v3(0, 1, 1)); }
    else kit.quad(f.at(-half, 18.3, 0), f.at(half, 18.3, 0), f.at(half, 20.3, -1.75), f.at(-half, 20.3, -1.75), v3(0, 1, 1));
    const g = facade(kit, mid, -2.4, 0, 1);
    kit.material = m.wall; g.panel(-half, half, 20.3, 21.05, 0); if (near) bosses(g, -half, half, 20.62, 0.5, 0.15, 0, 0.12);
    kit.material = m.course; g.block(-half, half, 20.95, 21.2, -0.9, 0.12); g.block(-half, half, 22.2, 22.45, -0.9, 0.1); g.block(-half, half, 22.45, 22.6, -0.9, 0.2);
    kit.quad(g.at(-half, 22.2, -0.9), g.at(half, 22.2, -0.9), g.at(half, 22.6, -0.9), g.at(-half, 22.6, -0.9), v3(0, 0, -1));
    kit.material = m.wall; for (const u of near ? [-0.68, 0, 0.68] : [-0.5, 0.5]) palm(kit, mid + u, 21.2, -2.55, near ? 0.66 : 0.8, 1, near);
    kit.material = m.top; for (const u of [-0.7, 0, 0.7]) if (year > 1990 && s < 0 && u > 0) body(kit, mid + u, -2.6, 22.6, [[0, 0.13, 0.13], [0.24, 0.12, 0.12]], 5); else budded(kit, mid + u, 22.6, -2.6, 0.9, near);
  }
  // the fourth string, broken by the window's hood
  kit.material = m.course;
  for (const [a, b] of [[-H - 0.14, -0.9], [0.9, H + 0.14]]) course(front, a, b, 18.3, near ? STRING : PLAIN);
  for (const { f } of flanks) course(f, -D / 2 + 1, D / 2, 18.3, near ? STRING : PLAIN);
  for (const s of [-1, 1]) course(front, s < 0 ? -H - 0.14 : 2.7, s < 0 ? -2.7 : H + 0.14, 14.6, near ? STRING : PLAIN);
  // the main cornice: a hollow with carved bosses, a rope over it
  const plan: P2[] = [[-H, -D], [H, -D], [H, 0], [-H, 0]];
  swept(kit, plan, (near ? [[0, 21.08], [0.05, 21.1], [0.09, 21.18], [0.16, 21.3], [0.3, 21.38], [0.33, 21.43], [0.33, 21.62], [0.1, 21.68]] : [[0, 21.08], [0.33, 21.4], [0.33, 21.62], [0.1, 21.68]]) as P2[]);
  if (near) {
    kit.material = m.wall; const squares = (f: Facade, u0: number, u1: number, n: number) => { for (let i = 0; i < n; i++) { const u = u0 + (i + 0.5) * (u1 - u0) / n; f.block(u - 0.12, u + 0.12, 21.13, 21.36, 0.02, 0.2); boss(f, u, 21.25, 0.12, 0.2, 0.25, Math.PI / 4); } };
    squares(front, -H, H, 12); for (const { f } of flanks) squares(f, -D / 2, D / 2, 6);
    rope(kit, v3(-H - 0.42, 21.56, 0.36), v3(H + 0.42, 21.56, 0.36), 0.11, 0.45); for (const s of [-1, 1]) rope(kit, v3(s * (H + 0.36), 21.56, -D), v3(s * (H + 0.36), 21.56, 0.36), 0.11, 0.45);
  }
  // arms of the prior, and two beasts under the cornice
  kit.material = m.white; if (detail < 2) { front.block(-0.36, 0.36, 20.12, 21.05, 0, 0.1); if (near) { shield(front, 0, 20.95, 0.5, 0.68, 0.1, 0.18); for (const s of [-1, 1]) roll(front, [[s * 0.36, 21.02], [s * 0.45, 20.8], [s * 0.38, 20.6], [s * 0.45, 20.35], [s * 0.36, 20.15]], 0.09, 0, 0.12); } }
  kit.material = m.top; for (const s of [-1, 1]) gargoyle(front, s * 2.2, 20.83, near && s < 0);
  if (near) { const p = front.at(2.2, 20.78, 0.72); knob(kit, p.x, p.y, p.z, 0.24, 0.3); }
  // the balustrade of leaves under its coping: open to the sky behind, for the coping is a frame, not a floor. Heights by the photographs of 2026, 1869 and about 1880, 0.2 to 0.3 lower than the brief's
  const hand = near;
  kit.material = m.wall; swept(kit, [[-3.05, -D + 0.1], [3.05, -D + 0.1], [3.05, -0.12], [-3.05, -0.12]], [[0, 21.6], [0, 21.88], [-0.1, 21.94]]);
  for (const [z, back] of [[-0.36, 0], [-2.98, 1]] as const) { for (const s of [-1, 1]) kit.box(s * 2.3, z, 21.9, 22.86, 0.2, 0.2, [false, false]); for (const u of [-1.66, -0.83, 0, 0.83, 1.66, -2.8, 2.8]) palm(kit, u, 21.94, z, Math.abs(u) > 2 ? 0.46 : 0.72, 0.9, hand && !back, back ? Math.PI : 0); }
  if (near) for (const s of [-1, 1]) for (const z of [-1.1, -1.85, -2.45]) palm(kit, s * 2.82, 21.94, z, 0.66, 0.9, true, s * Math.PI / 2);
  kit.material = m.wall; const slab: P2[] = [[-3, -D], [3, -D], [3, -0.12], [-3, -0.12]], hole: P2[] = [[-2.55, -D + 0.42], [2.55, -D + 0.42], [2.55, -0.62], [-2.55, -0.62]], TOP = 23.22;
  swept(kit, slab, (near ? [[0, 22.82], [0.08, 22.88], [0.12, 22.98], [0.24, 23.08], [0.27, 23.12], [0.27, TOP]] : [[0, 22.82], [0.27, 23.1], [0.27, TOP]]) as P2[], false);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, [a, b, c, d] = [slab[i], slab[j], hole[j], hole[i]], o = (p: P2, y: number) => v3(p[0] + Math.sign(p[0]) * 0.27, y, p[1] + (p[1] > -1.6 ? 0.27 : -0.27)); kit.quad(o(a, TOP), o(b, TOP), v3(c[0], TOP, c[1]), v3(d[0], TOP, d[1]), UP); kit.quad(v3(a[0], 22.82, a[1]), v3(b[0], 22.82, b[1]), v3(c[0], 22.82, c[1]), v3(d[0], 22.82, d[1]), DOWN); kit.quad(v3(c[0], 22.82, c[1]), v3(d[0], 22.82, d[1]), v3(d[0], TOP, d[1]), v3(c[0], TOP, c[1]), v3(-(c[0] + d[0]), 0, -(c[1] + d[1]) / 2 - 1.71)); }
  // four pillars, the crosses of the hind pair looking to the sides; in 1873 only the hind one on the north still had its cross, and a small cross stood on the slab's north side
  kit.material = m.top;
  for (const [x, z, y] of [[-2.32, -0.4, TOP], [2.32, -0.4, TOP], [-2.95, -2.1, TOP], [2.95, -2.1, TOP]] as const) {
    const whole = !(year >= 1800 && year < 1876) || (x < -2.5), high = whole ? 1.4 : x === -2.32 ? 1.3 : x > 2.5 ? 1.0 : 1.2;
    body(kit, x, z, y, [[0, 0.24, 0.24], [0.1, 0.24, 0.24], [0.16, 0.19, 0.19], [high, 0.18, 0.18]], near ? 8 : 4, 0, near ? Math.PI / 8 : Math.PI / 4);
    if (whole) { body(kit, x, z, y + 1.38, near ? [[0, 0.17, 0.17], [0.08, 0.26, 0.26], [0.18, 0.18, 0.18], [0.3, 0.26, 0.26, 0, 0.2], [0.42, 0.18, 0.18], [0.52, 0.22, 0.22], [0.62, 0.1, 0.1]] : [[0, 0.24, 0.24], [0.6, 0.2, 0.2]], near ? 8 : 4); budded(kit, x, y + 1.95, z, 0.92, near, Math.abs(x) > 2.5 ? Math.PI / 2 : 0); }
  }
  if (year >= 1800 && year < 1876) budded(kit, -2.75, TOP, -1.1, 0.8, near);
  // the great cross, a tree with its branches lopped, on a hill of skulls that stands within the balustrade and is seen between its leaves (its place by the photograph of 2026)
  const cz = -1.5, base = 24.2;
  kit.box(0, cz, 21.9, 22.75, 0.45, 0.4, [false, true]);
  body(kit, 0, cz, 22.7, [[0, 0.66, 0.58], [0.6, 0.56, 0.5], [1.1, 0.4, 0.36], [1.75, 0.2, 0.2]], near ? 8 : 5);
  if (near) for (let k = 0; k < 20; k++) { const a = k * 2.4, q = 0.62 - (k / 20) * 0.42; knob(kit, Math.cos(a) * q, 22.85 + k * 0.075, cz + Math.sin(a) * q * 0.9, 0.14); }
  turned(kit, 0, cz, [[0.17, base - 0.2], [0.165, 27.8]], near ? 7 : 4); { const n = near ? 7 : 4, ring = (x: number) => Array.from({ length: n }, (_, k) => v3(x, 26.55 + Math.cos(k / n * Math.PI * 2) * 0.165, cz + Math.sin(k / n * Math.PI * 2) * 0.165)); kit.loft(ring(-1.01), ring(1.01), [true, true]); }
  if (near) { for (let k = 0; k < 13; k++) { const y = base + 0.2 + k * 0.27; if (Math.abs(y - 26.55) > 0.2) for (const j of [0, 1, 2]) { const a = (j + (k % 2) / 2) * Math.PI * 2 / 3 + 0.3; knob(kit, Math.cos(a) * 0.17, y, cz + Math.sin(a) * 0.17, 0.085, 0.08); } } for (const [i, u] of [-0.92, -0.72, -0.52, -0.32, 0.32, 0.52, 0.72, 0.92].entries()) for (const j of [0, 1, 2]) { const a = (j + (i % 2) / 2) * Math.PI * 2 / 3; knob(kit, u, 26.55 + Math.cos(a) * 0.17, cz + Math.sin(a) * 0.17, 0.08, 0.085); } }
  if (year > 1900 && year < 1990 && detail < 2) { kit.material = 'iron'; kit.beam(v3(0.05, 26.5, cz - 0.16), v3(0.05, 31.4, cz - 0.16), 0.05, 0.05, v3(0, 0, 1), [false, true]); }
}

/** One of the two round piers of the portal, from the ground to its pinnacle. */
function pier(kit: MeshKit, s: number, foot: number, near: boolean, m: ReturnType<typeof stones>) {
  const X = s * 5.42, Z = 0.05, n = near ? 12 : 7, at = (a: number, r: number) => { const t = s > 0 ? a : Math.PI - a; return [X + Math.cos(t) * r, Z + Math.sin(t) * r] as const; }, look = (a: number) => (s > 0 ? 1 : -1) * (Math.PI / 2 - a);
  const ring = (matter: string, prof: P2[], cap = false) => { kit.material = matter; drum(kit, X, Z, prof, n, -0.45, Math.PI + 0.45, cap); };
  // (angles: 0 outwards, π/2 to the front, π inwards)
  const three = [0.55, Math.PI / 2, Math.PI - 0.55];
  ring(m.worn, near ? [[1.22, foot], [1.22, 0.02], [1.16, 0.08], [1.16, 0.2], [1.06, 0.26], [1.08, 0.35], [1.0, 0.4]] : [[1.22, foot], [1.18, 0.2], [1.0, 0.4]]);
  ring(m.worn, near ? [[0.94, 0.35], [0.98, 0.7], [0.9, 1.05], [0.98, 1.4], [1.04, 1.45], [0.98, 1.52]] : [[0.96, 0.35], [0.98, 1.5]]);
  if (near) for (let k = 0; k < 7; k++) { const [x, z] = at(0.15 + k * 0.47, 1.0), h = 0.45 + 0.3 * ((k * 7 % 5) / 4); body(kit, x, z, 0.33, [[0, 0.19, 0.17], [h * 0.4, 0.15, 0.16], [h * 0.75, 0.17, 0.13], [h, 0.06, 0.07]], 5, k); }
  ring(m.white, near ? [[0.94, 1.5], [0.94, 2.55]] : [[0.96, 1.5], [0.96, 2.6]]);
  ring(m.white, [[0.96, 2.55], [0.66, 2.62], [0.66, 5.85], [0.94, 5.9], [0.94, 7.12]]);
  ring(m.dark, near ? [[0.94, 7.1], [1.02, 7.14], [1.2, 7.24], [1.35, 7.28], [1.35, 7.36]] : [[0.94, 7.1], [1.35, 7.26], [1.35, 7.36]]); ring('lichen', [[1.35, 7.36], [0.8, 7.46]]);
  ring(m.white, [[0.84, 7.42], [0.84, 10.1], [0.92, 10.16], [0.92, 10.3], [0.58, 10.36], [0.58, 12.6]]);
  // thin shafts from the ground to the cornices
  if (near) for (const a of [0.12, 1.06, 2.08, 3.02]) { const [x, z] = at(a, 0.96); kit.material = m.white; turned(kit, x, z, [[0.13, 1.5], [0.075, 1.62], [0.075, 7.1]], 5); const [p, q] = at(a, 0.86); turned(kit, p, q, [[0.1, 7.44], [0.06, 7.55], [0.06, 10.1]], 5); }
  for (const [i, a] of three.entries()) {
    const [x, z] = at(a, 0.86), [cx, cz] = at(a, 0.92);
    kit.material = m.worn; leafCorbel(kit, cx, 2.66, cz, 0.3, 0.5, near);
    // two apostles turned outwards on the south pier, the other places empty
    if (s > 0 && i !== 1) { kit.material = m.white; saint(kit, x, 2.66, z, i ? 1.65 : 1.63, near, look(a), 'none', i ? 'book' : 'none'); }
    kit.material = m.dark; canopy(kit, x, 4.35, z, 0.36, 1.6, near);
  }
  if (near) for (const a of three) {
    const t = s > 0 ? a : Math.PI - a, f = facade(kit, X + Math.cos(t) * 0.93, Z + Math.sin(t) * 0.93, Math.cos(t), Math.sin(t)), g = facade(kit, X + Math.cos(t) * 0.83, Z + Math.sin(t) * 0.83, Math.cos(t), Math.sin(t));
    // candelabra in low relief below the cornice; small pointed niches and leaves on the second stage
    kit.material = m.white; roll(f, [[0, 6.02], [0, 6.95]], 0.09, 0, 0.05); for (const y of [6.2, 6.5, 6.78]) boss(f, 0, y, 0.12, 0, 0.06); f.block(-0.3, 0.3, 1.62, 1.68, 0.01, 0.05); f.block(-0.3, 0.3, 2.4, 2.46, 0.01, 0.05);
    roll(g, [[-0.2, 7.98], [-0.2, 8.55], [0, 8.95], [0.2, 8.55], [0.2, 7.98]], 0.09, 0, 0.08); g.block(-0.28, 0.28, 9.1, 9.17, 0, 0.06); kit.material = m.worn; g.panel(-0.16, 0.16, 7.98, 8.6, 0.012); const p = g.at(0, 0, 0.05); leafCorbel(kit, p.x, 7.98, p.z, 0.17, 0.3, true);
  }
  // the upper places: an apostle outside, an empty white niche inside
  kit.material = m.worn; for (const a of [1.05, 2.25]) { const [x, z] = at(a, 0.72); leafCorbel(kit, x, 10.62, z, 0.38, 0.66, near); }
  { const [x, z] = at(1.05, 0.76); kit.material = m.white; saint(kit, x, 10.62, z, s < 0 ? 1.72 : 1.76, near, look(1.05), 'none', 'book'); }
  { const [x, z] = at(2.25, 0.62); kit.material = m.white; body(kit, x, z, 10.62, [[0, 0.42, 0.42], [1.8, 0.42, 0.42]], near ? 10 : 5); }
  kit.material = m.dark; for (const a of near ? [0.4, 1.1, 1.75, 2.4, 3] : [1.1, 2.2]) { const [x, z] = at(a, 0.6); canopy(kit, x, 12.4, z, 0.3, 1.0, near); }
  // the pinnacle with its balls of leaves
  ring(m.worn, [[0.58, 12.55], [0.5, 13.2]]); kit.material = m.worn; body(kit, X, Z, 13.1, [[0, 0.5, 0.5], [0.12, 0.5, 0.5], [2.0, 0.3, 0.3], [2.12, 0.34, 0.34], [2.28, 0.12, 0.12]], near ? 8 : 5, 0, Math.PI / 8);
  kit.material = m.dark; for (const [y, r] of [[14.4, 0.37], [15.0, 0.31]]) for (let k = 0; k < (near ? 6 : 4); k++) { const a = k * Math.PI * 2 / (near ? 6 : 4) + (near ? 0.2 : Math.PI / 4), x = X + Math.cos(a) * (r + 0.12), z = Z + Math.sin(a) * (r + 0.12); if (near) body(kit, x, z, y, [[-0.2, 0.04, 0.04], [-0.06, 0.2, 0.2, 0, 0.3], [0.1, 0.19, 0.19, 0, 0.3], [0.2, 0.05, 0.05]], 6, a); else knob(kit, x, y, z, 0.2); }
}

/** The line where the white field ends beside and over the doctors: the concave brace down from the window, then the hood. */
const BRACE: P2[] = [[2.5, 15.8], [2.56, 15.0], [2.76, 14.4], [3.05, 13.98], [3.42, 13.68], [3.85, 13.42], [4.3, 13.08], [4.58, 12.6], [4.66, 12.2]];

function portal(kit: MeshKit, foot: number, detail: Detail, m: ReturnType<typeof stones>, year: number) {
  const near = detail === 0, n = near ? 16 : 8, P = facade(kit, 0, 0.3, 0, 1), W = facade(kit, 0, 0, 0, 1), G = facade(kit, 0, -0.56, 0, 1);
  for (const s of [-1, 1]) pier(kit, s, foot, near, m);
  // the white field: round the great arch, then up to the braces
  const arch: Hole = { u: 0, half: 4.35, y0: foot, spring: 4.6, rise: 4.3 };
  kit.material = m.white; P.wall(-4.66, 4.66, foot, 9.3, [arch], n);
  P.panel(-2.5, 2.5, 9.3, 11.74, 0);
  for (const s of [-1, 1]) {
    for (let i = 0; i < BRACE.length - 1; i++) { const [a, b] = [BRACE[i], BRACE[i + 1]]; kit.quad(P.at(s * a[0], 9.3, 0), P.at(s * b[0], 9.3, 0), P.at(s * b[0], b[1], 0), P.at(s * a[0], a[1], 0), P.out); kit.quad(P.at(s * a[0], a[1], 0), P.at(s * b[0], b[1], 0), P.at(s * b[0], b[1], -0.98), P.at(s * a[0], a[1], -0.98), v3(s * (a[1] - b[1]), b[0] - a[0], 0)); }
    kit.quad(P.at(s * 4.66, 8, 0), P.at(s * 4.66, 12.2, 0), P.at(s * 4.66, 12.2, -0.98), P.at(s * 4.66, 8, -0.98), v3(s, 0, 0));
    P.panel(Math.min(s * 2.2, s * 2.5), Math.max(s * 2.2, s * 2.5), 11.74, 15.8, 0); kit.quad(P.at(s * 2.5, 15.8, 0), P.at(s * 2.2, 15.8, 0), P.at(s * 2.2, 15.8, -0.4), P.at(s * 2.5, 15.8, -0.4), UP);
    kit.material = m.dark; roll(P, BRACE.slice(0, 6).map(([u, y]): P2 => [s * u, y]), 0.26, -0.02, 0.2); kit.material = m.white;
    // the hood over the two doctors
    const hood: Hole = { u: s * 3.53, half: 1.13, y0: 12.4, spring: 12.4, rise: 1.1 }, line = archLine(hood, 0.08, near ? 8 : 5).slice(1, -1);
    kit.material = m.dark; roll(P, line, 0.22, 0, 0.3);
    doctors(kit, P, s, near, m);
    kit.material = m.white;
  }
  // the great arch, three orders, leaves in their hollows
  const orders: P2[] = near ? [[0, 0], [0, 0.12], [0.1, 0.2], [0.2, 0.14], [0.27, 0.02], [0.27, -0.23], [0.34, -0.17], [0.42, -0.23], [0.53, -0.25], [0.53, -0.52], [0.6, -0.46], [0.68, -0.52], [0.8, -0.54], [0.8, -0.87]] : [[0, 0], [0, 0.14], [0.27, 0.1], [0.27, -0.25], [0.53, -0.25], [0.53, -0.54], [0.8, -0.54], [0.8, -0.87]];
  mould(P, arch, orders, n);
  if (near) {
    kit.material = m.dark; for (const [u, y, a] of along(archLine({ ...arch, y0: 2.6 }, 0.11, 24), 0.46)) boss(P, u, y, 0.15, 0.12, 0.31, a);
    kit.material = m.worn; for (const by of [0.47, 0.73]) for (const [u, y, a] of along(archLine({ ...arch, y0: 1.6 }, by, 24), 0.3)) boss(P, u, y, 0.1, by < 0.6 ? -0.25 : -0.54, by < 0.6 ? -0.1 : -0.4, a);
  }
  // the wall of the door
  door(kit, G, foot, detail, m, year, { ...arch, half: 3.55, rise: 3.3 });
  // three niches: sill, shafts, shells (heights by the photograph of 2026, 0.2 lower than the brief's)
  const N = facade(kit, 0, 0.62, 0, 1), us = [-1.37, 0, 1.37];
  kit.material = m.white; N.wall(-2.12, 2.12, 9.1, 11.4, us.map((u) => ({ u, half: 0.55, y0: 9.2, spring: 10.78, rise: 0.55 })), near ? 8 : 4, { depth: 0.3, reveal: m.white }); for (const s of [-1, 1]) facade(kit, s * 2.12, 0.46, s, 0).panel(-0.16, 0.16, 9.1, 11.4, 0);
  course(P, -2.3, 2.3, 9.2, near ? [[0, -0.34], [0.3, -0.26], [0.42, -0.2], [0.46, -0.1], [0.56, -0.06], [0.56, 0], [0, 0.01]] : [[0, -0.34], [0.54, -0.06], [0.54, 0], [0, 0.01]]);
  kit.material = m.dark; course(P, -2.35, 2.35, 11.33, near ? [[0.3, 0], [0.36, 0.03], [0.4, 0.12], [0.5, 0.18], [0.5, 0.26], [0, 0.38]] : [[0.3, 0], [0.5, 0.16], [0.5, 0.26], [0, 0.38]]);
  if (near) { kit.material = m.dark; for (const [u] of along([[-2.2, 0], [2.2, 0]], 0.36)) boss(P, u, 8.98, 0.13, 0.3, 0.46, Math.PI / 4); }
  kit.material = m.white; for (const u of [-2.0, -0.73, 0.73, 2.0]) { N.block(u - 0.07, u + 0.07, 9.2, 11.36, 0, 0.13); if (near) { N.block(u - 0.12, u + 0.12, 9.2, 9.6, 0, 0.18); N.block(u - 0.12, u + 0.12, 11.16, 11.34, 0, 0.17); } }
  if (near) for (const u of us) { const c = archCurve(0.55, 0.55, 10), low = P.at(u, 10.79, 0.04); c.slice(0, -1).forEach((p, i) => kit.tri(low, P.at(u + p[0], 10.78 + p[1], i % 2 ? 0.1 : 0.04), P.at(u + c[i + 1][0], 10.78 + c[i + 1][1], i % 2 ? 0.04 : 0.1), P.out)); }
  for (const [i, hat] of (['cap', 'veil', 'cap'] as Hat[]).entries()) saint(kit, us[i], 9.21, 0.6, 1.73, near, 0, hat, i === 2 ? 'harp' : i ? 'none' : 'book');
  window(kit, W, near, m, year);
}

/** Two doctors of the Church on their corbels, a column between them; Gregory and Ambrose on the north, Jerome and Augustine on the south. */
function doctors(kit: MeshKit, P: Facade, s: number, near: boolean, m: ReturnType<typeof stones>) {
  const who: [number, number, Hat][] = s < 0 ? [[-3.1, 1.86, 'tiara'], [-4.05, 1.9, 'mitre']] : [[3.1, 1.7, 'hood'], [4.05, 1.75, 'mitre']];
  for (const [u, h, hat] of who) {
    kit.material = m.worn; leafCorbel(kit, u, 10.56, 0.55, 0.33, 0.6, near); kit.material = m.white; saint(kit, u, 10.56, 0.58, h, near, 0, hat);
    if (near) { const c = archCurve(0.4, 0.4, 6), y = 12.16; kit.material = m.worn; roll(P, c.map(([a, b]): P2 => [u + a, y + b]), 0.12, 0, 0.12); kit.material = m.dark; boss(P, u, 12.85, 0.2, 0, 0.14); }
  }
  if (s > 0 && near) { kit.material = m.white; body(kit, 3.42, 0.72, 10.56, [[0, 0.14, 0.2], [0.2, 0.15, 0.2], [0.34, 0.1, 0.12], [0.42, 0.13, 0.12], [0.52, 0.05, 0.05]], 6); }
  kit.material = m.white; const x = s * 3.55;
  turned(kit, x, 0.5, near ? [[0.02, 9.85], [0.16, 10.05], [0.2, 10.2], [0.13, 10.3], [0.13, 11.3], [0.17, 11.35], [0.13, 11.4], [0.13, 12.05], [0.2, 12.12]] : [[0.02, 9.85], [0.18, 10.15], [0.14, 10.3], [0.14, 12.1]], near ? 8 : 5);
  kit.material = m.dark; body(kit, x, 0.5, 12.05, [[0, 0.14, 0.14], [0.2, 0.26, 0.26, 0, 0.25], [0.36, 0.22, 0.22]], near ? 8 : 5); if (near) boss(P, x, 13.1, 0.2, 0, 0.14);
  if (!near) return;
  // the branch below with its tendrils
  kit.material = m.worn; roll(P, [[x, 9.95], [x, 8.9]], 0.12, 0, 0.12); for (const t of [-1, 1]) { roll(P, [[x, 9.35], [x + t * 0.3, 9.5], [x + t * 0.5, 9.8], [x + t * 0.42, 10.05], [x + t * 0.28, 9.95]], 0.09, 0, 0.1); roll(P, [[x, 8.95], [x + t * 0.25, 9.0], [x + t * 0.36, 9.2], [x + t * 0.24, 9.27]], 0.08, 0, 0.09); boss(P, x + t * 0.5, 9.55, 0.09, 0, 0.09); }
}

/** The wall within the great arch: until 1770 or so a twin door under a blank field, then one wide door and an oval light. */
function door(kit: MeshKit, G: Facade, foot: number, detail: Detail, m: ReturnType<typeof stones>, year: number, arch: Hole) {
  const near = detail === 0, twin = year < 1700, doors: Hole[] = twin ? [-0.93, 0.93].map((u) => ({ u, half: 0.72, y0: 0, spring: 4.5, rise: 0 })) : [{ u: 0, half: 1.65, y0: 0, spring: 4.95, rise: 0 }], head = doors[0].spring;
  kit.material = m.white;
  let from = -3.56; for (const o of doors) { G.panel(from, o.u - o.half, foot, 4.96, 0); G.panel(o.u - o.half, o.u + o.half, foot, 0, 0); if (head < 4.96) G.panel(o.u - o.half, o.u + o.half, head, 4.96, 0); from = o.u + o.half; } G.panel(from, 3.56, foot, 4.96, 0);
  G.fill({ u: 0, half: 3.56, y0: 4.96, spring: 4.96, rise: 3.25 }, 0, near ? 16 : 8);
  for (const o of doors) {
    const [a, b] = [o.u - o.half, o.u + o.half], d = -1.7;
    kit.material = m.white; kit.quad(G.at(a, 0, 0), G.at(b, 0, 0), G.at(b, 0, d), G.at(a, 0, d), UP);
    for (const s of [-1, 1]) { const u = o.u + s * o.half; kit.quad(G.at(u, 0, 0), G.at(u, head, 0), G.at(u, head, -0.45), G.at(u, 0, -0.45), v3(-s, 0, 0)); }
    kit.quad(G.at(a, head, 0), G.at(b, head, 0), G.at(b, head, d), G.at(a, head, d), DOWN);
    kit.material = 'dark'; G.panel(a - 0.1, b + 0.1, -0.05, head + 0.1, d);
    // its leaves stand open within
    kit.material = 'door'; for (const s of [-1, 1]) { const u = o.u + s * o.half; kit.quad(G.at(u, 0, -0.45), G.at(u, head, -0.45), G.at(u - s * 0.12, head, d), G.at(u - s * 0.12, 0, d), v3(-s, 0, 0)); if (near) for (const [y0, y1] of [[0.4, 1.3], [1.6, 3], [3.3, head - 0.3]]) kit.beam(G.at(u - s * 0.08, (y0 + y1) / 2, -0.7), G.at(u - s * 0.13, (y0 + y1) / 2, d + 0.2), y1 - y0, 0.06, v3(1, 0, 0), [true, false]); }
    kit.material = m.white; mould(G, { ...o, half: o.half + 0.32, spring: o.spring + 0.32, y0: -0.05 }, near ? [[0, 0], [0, 0.09], [0.08, 0.13], [0.14, 0.08], [0.24, 0.1], [0.32, 0.03], [0.32, 0]] : [[0, 0], [0, 0.1], [0.32, 0.04], [0.32, 0]], 1);
  }
  if (twin) { kit.material = m.worn; turned(kit, 0, G.at(0, 0, 0.12).z, [[0.2, 0], [0.2, 0.5], [0.12, 0.6], [0.12, 4.0], [0.2, 4.4], [0.2, 4.6]], near ? 8 : 5); return; }
  if (near) { kit.material = m.white; for (const s of [-1, 1]) for (const [w, h] of [[0.26, 0.1], [0.13, 0.2]]) G.block(s < 0 ? -1.65 : 1.65 - w, s < 0 ? -1.65 + w : 1.65, 4.95 - h, 4.95, -0.4, -0.02); }
  // the oval light with its lattice
  kit.material = m.white; ovalRing(G, 0, 6.5, near ? [[1.95, 0.95, 0], [1.95, 0.95, 0.13], [1.86, 0.86, 0.18], [1.77, 0.78, 0.12], [1.72, 0.74, 0.14], [1.65, 0.7, 0.03]] : [[1.95, 0.95, 0], [1.93, 0.93, 0.16], [1.65, 0.7, 0.03]], near ? 28 : 14);
  kit.material = 'glass'; kit.fan(Array.from({ length: near ? 28 : 14 }, (_, k) => { const t = k / (near ? 14 : 7) * Math.PI; return G.at(Math.cos(t) * 1.66, 6.5 + Math.sin(t) * 0.71, 0.025); }), G.out);
  if (near) { kit.material = 'iron'; for (const s of [-1, 1]) for (let c = -2.1; c < 2.2; c += 0.28) { /* where the line y = s (u − c) meets the oval */ const [A, B] = [1.65 ** 2, 0.7 ** 2], q = A * B * (A + B - c * c); if (q <= 0) continue; const a = (A * c - Math.sqrt(q)) / (A + B), b = (A * c + Math.sqrt(q)) / (A + B), w = 0.014; kit.quad(G.at(a - w, 6.5 + s * (a - c), 0.045), G.at(a + w, 6.5 + s * (a - c), 0.045), G.at(b + w, 6.5 + s * (b - c), 0.045), G.at(b - w, 6.5 + s * (b - c), 0.045), G.out); } }
}

/** The great window: jambs of shafts, rosettes and cut-through vines going back in four steps, slender shafts outside, an ogee hood. */
function window(kit: MeshKit, W: Facade, near: boolean, m: ReturnType<typeof stones>, year: number) {
  const o: Hole = { u: 0, half: 2.28, y0: 11.7, spring: 16.075, rise: 1.925 }, k = 1 / 1.355, n = near ? 16 : 8, run = (matter: string, prof: P2[]) => { kit.material = matter; mould(W, o, prof, n, k); };
  if (near) {
    run(m.dark, [[0, 0], [0, 0.4], [0.05, 0.5], [0.13, 0.54], [0.21, 0.5], [0.26, 0.36]]); run(m.white, [[0.26, 0.36], [0.54, 0.32], [0.54, 0.4], [0.6, 0.43], [0.66, 0.38], [0.68, 0.1], [1.0, 0.08], [1.0, 0.16], [1.06, 0.19], [1.12, 0.13], [1.12, -0.3], [1.355, -1.1]]);
    kit.material = m.worn; for (const [u, y, a] of along(archLine(o, 0.4, 24, k), 0.3)) boss(W, u, y, 0.12, 0.34, 0.47, a); for (const [i, [u, y, a]] of along(archLine(o, 0.84, 28, k), 0.2).entries()) boss(W, u + Math.sin(a) * (i % 2 ? 0.06 : -0.06), y - Math.cos(a) * (i % 2 ? 0.06 : -0.06), 0.13, 0.08, 0.24, a + 0.5);
    // the shafts' bases and capitals
    for (const s of [-1, 1]) for (const [u, d, r] of [[2.15, 0.42, 0.17], [1.68, 0.34, 0.11], [1.22, 0.12, 0.1]]) for (const y of [11.74, 15.95]) { kit.material = u > 2 ? m.dark : m.white; const p = W.at(s * u, 0, d); body(kit, p.x, p.z, y, [[0, r, r], [0.12, r * 1.1, r * 1.1], [0.24, r * 0.75, r * 0.75]], 6); }
  } else { run(m.dark, [[0, 0], [0, 0.46], [0.26, 0.42]]); run(m.white, [[0.26, 0.42], [0.68, 0.3], [0.68, 0.1], [1.12, 0.1], [1.12, -0.3], [1.355, -1.1]]); }
  kit.material = m.dark; kit.quad(W.at(-2.28, 11.74, 0.4), W.at(2.28, 11.74, 0.4), W.at(0.95, 12.22, -1.1), W.at(-0.95, 12.22, -1.1), UP);
  // the glass
  const pane: Hole = { u: 0, half: 0.93, y0: 12.2, spring: 16.07, rise: 0.93 }; kit.material = 'glass'; W.fill(pane, -1.08, near ? 14 : 7);
  if (near) {
    const old = year > 1800 && year < 1990, cols = old ? 5 : 8, rows = old ? 14 : 22, top = (u: number) => 16.07 + Math.sqrt(Math.max(0, 0.93 ** 2 - u * u)); kit.material = 'iron';
    for (let i = 1; i < cols; i++) { const u = -0.93 + 1.86 * i / cols, w = old ? 0.018 : 0.009; W.panel(u - w, u + w, 12.2, top(u), -1.06); }
    for (let i = 1; i < rows; i++) { const y = 12.2 + 4.75 * i / rows, w = i % Math.round(rows / 5) ? (old ? 0.018 : 0.009) : 0.035, h = y > 16.07 ? Math.sqrt(Math.max(0, 0.93 ** 2 - (y - 16.07) ** 2)) : 0.93; W.panel(-h, h, y - w, y + w, -1.055); }
  }
  // slender pinnacled shafts beside it, on corbels
  for (const s of [-1, 1]) {
    const x = s * 2.42, z = 0.5; kit.material = m.white;
    turned(kit, x, z, near ? [[0.03, 9.0], [0.2, 9.35], [0.2, 9.5], [0.14, 9.6], [0.14, 11.1], [0.2, 11.2], [0.12, 11.3], [0.12, 12.9], [0.18, 13.0], [0.1, 13.1], [0.1, 14.6], [0.16, 14.7], [0.1, 14.8]] : [[0.03, 9.0], [0.18, 9.4], [0.14, 14.8]], near ? 6 : 4);
    kit.material = m.dark; body(kit, x, z, 14.75, [[0, 0.12, 0.12], [0.12, 0.17, 0.17], [1.5, 0.08, 0.08], [1.7, 0.16, 0.16], [2.15, 0, 0]], near ? 6 : 4);
    if (near) for (const y of [11.6, 12.3, 13.5, 14.2, 15.2, 15.7, 16.2]) for (const t of [-1, 1]) knob(kit, x + t * 0.15, y, z + 0.06, 0.09, 0.12);
    // the hood: from a knot of leaves over the crown of the arch up to its tip
    const line: P2[] = [[0.98, 17.9], [0.88, 18.18], [0.84, 18.42], [0.64, 18.7], [0.38, 18.96], [0.18, 19.24], [0, 19.62]].map(([u, y]): P2 => [s * u, y]);
    kit.material = m.white; for (let i = 1; i < line.length - 1; i++) kit.quad(W.at(0, line[i][1], 0.2), W.at(line[i][0], line[i][1], 0.2), W.at(line[i + 1][0], line[i + 1][1], 0.2), W.at(0, line[i + 1][1], 0.2), W.out);
    kit.quad(W.at(0, 17.6, 0.2), W.at(s * 0.95, 17.6, 0.2), W.at(s * 0.88, 18.18, 0.2), W.at(0, 18.18, 0.2), W.out);
    kit.material = m.dark; roll(W, line, 0.27, 0, 0.42); if (near) { const p = W.at(s * 1.0, 18.02, 0.42); body(kit, p.x, p.z, p.y, [[-0.2, 0.04, 0.04], [-0.06, 0.21, 0.2, 0, 0.3], [0.1, 0.2, 0.19, 0, 0.3], [0.22, 0.05, 0.05]], 6); }
  }
  kit.material = m.dark; knob(kit, 0, 19.62, W.at(0, 0, 0.28).z, 0.2, 0.26);
}

/** The whole front; from far off its outline only. */
export function cruzFront(kit: MeshKit, foot: number, detail: Detail, year: number) {
  const m = stones(year);
  if (detail < 2) { for (const s of [-1, 1]) tower(kit, s, foot, detail, m, year); crown(kit, foot, detail, m, year); portal(kit, foot, detail, m, year); return; }
  for (const s of [-1, 1]) {
    const [x0, x1] = s < 0 ? [-9.22, -4.6] : [4.6, 9.22], X = s * 7.2;
    kit.material = m.wall; for (const { f, half } of boxFaces(kit, x0, -D, x1, 0)) f.panel(-half, half, foot, 14.6, 0); kit.quad(v3(x0, 14.6, -D), v3(x1, 14.6, -D), v3(x1, 14.6, 0), v3(x0, 14.6, 0), UP); turned(kit, X, -1.95, [[2.15, 14.6], [2.15, 21]], 8, Math.PI / 8);
    kit.material = m.top; turned(kit, X, -1.95, [[2.4, 21], [2.4, 21.4], [1.2, 23.5], [0.3, 25.7], [0, 27]], 8, Math.PI / 8);
    kit.material = m.wall; const f = facade(kit, s * 4.1, -0.65, 0, 1), b = facade(kit, s * 4.1, -D, 0, -1); f.panel(-1.1, 1.1, foot, 18.3, 0); b.panel(-1.1, 1.1, 16, 22.4, 0); kit.material = m.top; kit.quad(f.at(-1.1, 18.3, 0), f.at(1.1, 18.3, 0), f.at(1.1, 20.4, -1.75), f.at(-1.1, 20.4, -1.75), v3(0, 1, 1)); facade(kit, s * 4.1, -2.4, 0, 1).block(-1.1, 1.1, 20.4, 22.5, -0.9, 0);
    kit.material = m.white; drum(kit, s * 5.42, 0, [[1.05, foot], [1, 7.3], [0.85, 10], [0.7, 12.8], [0.4, 15.2]], 4);
  }
  kit.material = m.wall; for (const { f, half } of boxFaces(kit, -3.1, -D, 3.1, 0)) f.panel(-half, half, 8, 21.3, 0); kit.quad(v3(-3.4, 21.6, -D), v3(3.4, 21.6, -D), v3(3.4, 21.6, 0.3), v3(-3.4, 21.6, 0.3), UP);
  for (const { f, half } of boxFaces(kit, -3.2, -D, 3.2, 0.1)) { kit.material = m.course; f.block(-half, half, 21.1, 21.7, 0, 0.2); kit.material = m.wall; f.panel(-half, half, 21.7, 23.22, 0); } kit.quad(v3(-3.2, 23.22, -D), v3(3.2, 23.22, -D), v3(3.2, 23.22, 0.1), v3(-3.2, 23.22, 0.1), UP);
  kit.material = m.top; for (const [x, z] of [[-2.32, -0.4], [2.32, -0.4], [-2.95, -2.1], [2.95, -2.1]]) kit.box(x, z, 23.2, year >= 1800 && year < 1876 && !(x < -2.5) ? 24.4 : 26, 0.2, 0.2, [false, true]); kit.box(0, -1.5, 23.2, 27.8, 0.2, 0.2, [false, true]); kit.beam(v3(-1, 26.55, -1.5), v3(1, 26.55, -1.5), 0.35, 0.35, UP, [true, true]);
  const P = facade(kit, 0, 0.3, 0, 1); kit.material = m.white; P.block(-4.66, 4.66, foot, 12.9, -0.95, 0); P.block(-2.4, 2.4, 12.9, 17.6, -0.4, 0); kit.quad(P.at(-2.4, 17.6, 0), P.at(2.4, 17.6, 0), P.at(0.5, 18.8, 0), P.at(-0.5, 18.8, 0), P.out);
  kit.material = m.worn; P.fill({ u: 0, half: 3.6, y0: 0, spring: 4.6, rise: 3.3 }, 0.05, 5); kit.material = 'dark'; P.panel(-1.65, 1.65, 0, 4.9, 0.1); P.fill({ u: 0, half: 0.95, y0: 12.2, spring: 16, rise: 0.95 }, 0.05, 4);
}

const GATE = 2.84;
/** The gate set before the door in 1858-61, free-standing, the same on both faces: aslant piers, a broken pediment of scrolls, angels with trumpets, two shields (brief, part 6). */
export function cruzArch(kit: MeshKit, detail: Detail, year: number) {
  const near = detail === 0, m = stones(year), stone = year > 1990 ? 'marble' : 'limeGrey', worn = year > 1990 ? 'limeSmoke' : m.dark, n = near ? 16 : 8, faces = [1, -1].map((k) => ({ k, f: facade(kit, 0, GATE + k * 0.39, 0, k) }));
  // x and z from the gate's middle, the north pier; the south one is its mirror
  const PIER: P2[] = [[-1.76, -0.39], [-2.12, -0.39], [-2.41, -0.79], [-3.19, -0.39], [-3.02, 0], [-3.19, 0.39], [-2.41, 0.79], [-2.12, 0.39], [-1.76, 0.39]];
  if (detail === 2) {
    kit.material = stone; for (const s of [-1, 1]) for (const { f, half } of boxFaces(kit, s * 2.47 - 0.7, GATE - 0.55, s * 2.47 + 0.7, GATE + 0.55)) { f.panel(-half, half, -0.8, 6, 0); }
    for (const { f } of faces) { mould(f, { u: 0, half: 2.42, y0: 4.9, spring: 4.9, rise: 2.3 }, [[0, -0.39], [0, 0], [0.65, 0], [0.65, -0.39]], 5, 1, false); f.block(-0.5, 0.5, 7, 9.1, -0.39, -0.1); for (const s of [-1, 1]) { kit.tri(f.at(s * 3.4, 6, 0.1), f.at(s * 2.2, 6, 0.1), f.at(s * 2.5, 7.3, 0.1), f.out); f.block(s * 1.2 - 0.35, s * 1.2 + 0.35, 6.6, 8.5, -0.39, 0); } }
    for (const s of [-1, 1]) kit.quad(v3(s * 3.4, 6, GATE - 0.5), v3(s * 3.4, 6, GATE + 0.5), v3(s * 2.5, 7.3, GATE + 0.5), v3(s * 2.5, 7.3, GATE - 0.5), v3(s, 1, 0)), kit.quad(v3(s * 1.77, 6, GATE - 0.55), v3(s * 1.77, 6, GATE + 0.55), v3(s * 3.17, 6, GATE + 0.55), v3(s * 3.17, 6, GATE - 0.55), UP);
    if (year < 1990) { kit.material = 'timber'; for (const { f } of faces) f.fill({ u: 0, half: 1.77, y0: -0.14, spring: 4.9, rise: 1.6 }, -0.35, 5); }
    return;
  }
  const round = (plan: P2[], prof: P2[], cap = true) => { swept(kit, plan, prof, false); if (cap) { const [o, y] = prof[prof.length - 1], c = [plan.reduce((a, p) => a + p[0], 0) / 9, GATE], ring = plan.map(([x, z]) => v3(x + Math.sign(x - c[0]) * o * 0.7, y, z + Math.sign(z - c[1]) * o * 0.7)); ring.forEach((p, i) => kit.tri(p, ring[(i + 1) % ring.length], v3(c[0], y, c[1]), UP)); } };
  for (const s of [-1, 1]) {
    const plan = PIER.map(([x, z]): P2 => [-s * x, z + GATE]), slim = PIER.map(([x, z]): P2 => [-s * (-2.45 + (x + 2.45) * 0.84), GATE + z * 0.84]);
    kit.material = stone; round(plan, near ? [[0.07, -0.8], [0.07, -0.02], [0, 0.06], [0, 0.98], [0.03, 1.02], [0.08, 1.06], [0.08, 1.15]] : [[0.05, -0.8], [0.05, 0], [0, 0.05], [0, 1], [0.07, 1.05], [0.07, 1.15]]);
    round(slim, [[0, 1.13], [0, 5.15]], false);
    // the pilasters, wider above than below, on the slanting faces
    for (const k of [-1, 1]) {
      const a = [s * 2.41, GATE + k * 0.79], b = [s * 3.19, GATE + k * 0.39], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l * s * k, nz = (b[0] - a[0]) / l * s * k, f = facade(kit, (a[0] + b[0]) / 2 - nx * 0.13, (a[1] + b[1]) / 2 - nz * 0.13, nx, nz), w0 = 0.21, w1 = 0.31, d = 0.13, side = f.at(1, 0, 0).sub(f.at(0, 0, 0));
      kit.material = stone;
      f.block(-0.34, 0.34, 1.15, 1.24, 0, d + 0.08); f.block(-0.3, 0.3, 1.24, 1.34, 0, d + 0.05); if (near) f.block(-0.26, 0.26, 1.34, 1.45, 0, d + 0.02);
      kit.quad(f.at(-w0, 1.4, d), f.at(w0, 1.4, d), f.at(w1, 4.8, d), f.at(-w1, 4.8, d), f.out); for (const t of [-1, 1]) kit.quad(f.at(t * w0, 1.4, -0.05), f.at(t * w0, 1.4, d), f.at(t * w1, 4.8, d), f.at(t * w1, 4.8, -0.05), side.clone().multiplyScalar(t));
      if (near) { for (const t of [-1, 1]) roll(f, [[t * (w0 - 0.05), 1.62], [t * (w1 - 0.06), 4.66]], 0.06, d, d + 0.035); roll(f, [[-w1 + 0.06, 4.66], [w1 - 0.06, 4.66]], 0.06, d, d + 0.035); roll(f, [[-w0 + 0.05, 1.62], [0, 1.72], [w0 - 0.05, 1.62]], 0.07, d, d + 0.05); }
      // an Ionic capital, its volutes aslant, a garland hanging between them
      f.block(-0.3, 0.3, 4.78, 5.0, 0, d + 0.06); f.block(-0.4, 0.4, 5.0, 5.12, 0, d + 0.12); for (const t of [-1, 1]) disc(f, t * 0.33, 4.88, 0.13, 0, d + 0.12, near ? 10 : 6);
      if (near) { roll(f, [[-0.27, 4.8], [-0.13, 4.62], [0, 4.57], [0.13, 4.62], [0.27, 4.8]], 0.09, d, d + 0.07); boss(f, 0, 4.88, 0.09, d + 0.06, d + 0.13); }
    }
    // the entablature breaks forward over each pilaster
    const PROFILE: P2[] = near ? [[0, 5.1], [0.04, 5.2], [0.04, 5.48], [0.08, 5.52], [0.08, 5.65], [0.18, 5.72], [0.3, 5.8], [0.34, 5.88], [0.34, 5.96], [0, 6]] : [[0, 5.1], [0.05, 5.5], [0.09, 5.65], [0.34, 5.88], [0.34, 5.96], [0, 6]];
    round(slim.map(([x, z]): P2 => [x, z]), PROFILE);
    // the inner pier that carries the arch
    for (const { f } of faces) { const u = (f.out.z > 0 ? 1 : -1) * s; f.block(Math.min(u * 1.775, u * 2.2), Math.max(u * 1.775, u * 2.2), -0.6, 4.7, -0.4, 0.02); f.block(Math.min(u * 1.72, u * 2.24), Math.max(u * 1.72, u * 2.24), 4.7, 4.9, -0.4, near ? 0.08 : 0.06); if (near) { for (const t of [1.84, 2.13]) roll(f, [[u * t, 1.3], [u * t, 4.5]], 0.05, 0.02, 0.05); f.block(Math.min(u * 1.74, u * 2.24), Math.max(u * 1.74, u * 2.24), -0.6, 1.1, -0.4, 0.05); } }
    kit.quad(v3(s * 1.775, -0.6, GATE - 0.4), v3(s * 1.775, -0.6, GATE + 0.4), v3(s * 1.775, 4.9, GATE + 0.4), v3(s * 1.775, 4.9, GATE - 0.4), v3(-s, 0, 0));
    // the broken scrolls: a stone roof that sweeps up to a volute, low in its middle
    const curve: [number, number, number][] = [[3.45, 5.98, 0.86], [3.32, 6.08, 0.84], [3.15, 6.25, 0.74], [3.04, 6.5, 0.62], [2.95, 6.75, 0.6], [2.8, 7.1, 0.7], [2.62, 7.24, 0.78], [2.45, 7.26, 0.8], [2.3, 7.18, 0.8]];
    for (let i = 0; i < curve.length - 1; i++) { const [a, b] = [curve[i], curve[i + 1]], up = v3(s * (b[1] - a[1]), a[0] - b[0], 0); for (const k of [-1, 1]) { kit.quad(v3(s * a[0], a[1], GATE), v3(s * a[0], a[1], GATE + k * a[2]), v3(s * b[0], b[1], GATE + k * b[2]), v3(s * b[0], b[1], GATE), up); kit.quad(v3(s * a[0], a[1], GATE + k * a[2]), v3(s * b[0], b[1], GATE + k * b[2]), v3(s * b[0], 5.95, GATE + k * b[2] * 0.9), v3(s * a[0], 5.95, GATE + k * a[2] * 0.9), v3(0, 0, k)); } }
    kit.quad(v3(s * 2.3, 5.9, GATE - 0.72), v3(s * 2.3, 5.9, GATE + 0.72), v3(s * 2.3, 7.18, GATE + 0.8), v3(s * 2.3, 7.18, GATE - 0.8), v3(-s, 0, 0));
    for (const { f } of faces) { const u = (f.out.z > 0 ? 1 : -1) * s; kit.material = stone; disc(f, u * 2.45, 7.05, 0.2, 0.2, 0.5, near ? 12 : 6); if (near) { disc(f, u * 2.45, 7.05, 0.09, 0.5, 0.55, 8); roll(f, [[u * 3.3, 6.12], [u * 3.0, 6.5], [u * 2.86, 6.95], [u * 2.62, 7.14]], 0.1, 0.18, 0.4); } }
    // iron ties to the portal
    kit.material = 'iron'; for (const y of [5.9, 5.0]) kit.beam(v3(s * 2.45, y, GATE - 0.6), v3(s * 2.75, y, 0.3), 0.07, 0.03, UP);
  }
  // the arch with its band, key and soffit
  const A: Hole = { u: 0, half: 2.425, y0: 4.9, spring: 4.9, rise: 2.3 };
  kit.material = stone;
  for (const { f } of faces) mould(f, A, near ? [[0, -0.4], [0, 0.06], [0.05, 0.12], [0.12, 0.1], [0.16, 0.04], [0.46, 0.02], [0.5, 0.07], [0.6, 0.05], [0.65, 0], [0.65, -0.4]] : [[0, -0.4], [0, 0.1], [0.14, 0.08], [0.18, 0.02], [0.65, 0], [0.65, -0.4]], n, 1.06, false);
  for (const { f, k } of faces) {
    kit.material = stone; roll(f, [[0, 6.45], [0, 6.85], [0, 7.15]], 0.42, 0, 0.3);
    // a shield in leafwork under a closed crown
    const z = GATE + k * 0.42, y = 7.82, e = near ? 14 : 8;
    ovalRing(f, 0, y, near ? [[0.56, 0.78, -0.3], [0.56, 0.78, 0.02], [0.5, 0.72, 0.16], [0.42, 0.62, 0.1], [0.36, 0.55, 0.16]] : [[0.56, 0.78, -0.3], [0.54, 0.76, 0.1], [0.36, 0.55, 0.14]], e); kit.fan(Array.from({ length: e }, (_, i) => { const t = i / e * Math.PI * 2; return f.at(Math.cos(t) * 0.36, y + Math.sin(t) * 0.55, near ? 0.16 : 0.14); }), f.out);
    if (near) { for (let i = 0; i < 12; i++) { const t = (i + 0.5) / 12 * Math.PI * 2, p = f.at(Math.cos(t) * 0.58, y + Math.sin(t) * 0.8, 0.04); knob(kit, p.x, p.y, p.z, 0.13); } f.block(-0.03, 0.03, 7.92, 8.28, 0.16, 0.21); f.block(-0.11, 0.11, 8.1, 8.16, 0.16, 0.21); shield(f, 0, 7.84, 0.34, 0.46, 0.16, 0.22); for (const [a, b] of [[0, 7.72], [-0.09, 7.63], [0.09, 7.63], [0, 7.55]]) boss(f, a, b, 0.045, 0.22, 0.26); }
    kit.material = worn; const c = f.at(0, 0, -0.12); body(kit, c.x, c.z, 8.56, near ? [[0, 0.3, 0.24], [0.1, 0.31, 0.25], [0.2, 0.38, 0.3, 0, 0.3], [0.32, 0.36, 0.28, 0, 0.12], [0.5, 0.26, 0.2, 0, 0.12], [0.62, 0.08, 0.08]] : [[0, 0.3, 0.24], [0.25, 0.37, 0.29], [0.62, 0.06, 0.06]], near ? 12 : 6, k > 0 ? 0 : Math.PI); knob(kit, c.x, 9.2, c.z, 0.08); /* the little cross is not there in 2026 */ if (year < 1990) kit.beam(v3(c.x, 9.28, c.z), v3(c.x, 9.52, c.z), 0.04, 0.04, v3(0, 0, 1), [false, true]); if (year < 1990) kit.beam(v3(c.x - 0.09, 9.43, c.z), v3(c.x + 0.09, 9.43, c.z), 0.04, 0.04, UP, [true, true]);
    // two angels seated on the arch, their wings spread, each with an iron trumpet
    for (const s of [-1, 1]) {
      const x = s * 1.28, zz = GATE + k * 0.3, face = (k > 0 ? 0 : Math.PI) + s * k * 0.35, q = (r: readonly number[]) => r as unknown as [number, number, number, number, number]; kit.material = worn;
      body(kit, x, zz, 6.85, near ? [[0, 0.3, 0.26, 0.12, 0.2], [0.22, 0.36, 0.34, 0.12, 0.22], [0.5, 0.3, 0.32, 0.12, 0.16], [0.72, 0.21, 0.2, 0.02, 0.1], [1.05, 0.2, 0.15], [1.26, 0.27, 0.16], [1.36, 0.17, 0.12], [1.42, 0.08, 0.08], [1.46, 0.07, 0.07, 0.02]].map(q) : [[0, 0.3, 0.3, 0.1], [0.5, 0.32, 0.32, 0.1], [1.26, 0.25, 0.15], [1.42, 0.07, 0.07]].map(q), near ? 9 : 5, face);
      body(kit, x, zz, 8.26, [[0, 0.06, 0.06, 0.02], [0.08, 0.12, 0.13, 0.02], [0.22, 0.13, 0.14, 0.02], [0.36, 0.04, 0.05]], near ? 6 : 4, face);
      const c0 = Math.cos(face), s0 = Math.sin(face), at = (u: number, h: number, w: number) => v3(x + u * c0 + w * s0, h, zz - u * s0 + w * c0);
      for (const t of [-1, 1]) { const wing = [at(t * 0.1, 8.0, -0.12), at(t * 0.4, 8.45, -0.22), at(t * 0.72, 8.62, -0.28), at(t * 0.82, 8.3, -0.3), at(t * 0.66, 7.8, -0.28), at(t * 0.36, 7.35, -0.2)], back = wing.map((p) => p.clone().add(at(0, 0, -0.06).sub(at(0, 0, 0)))), out = at(0, 0, 1).sub(at(0, 0, 0)); kit.fan(wing, out); kit.fan(back, out.clone().negate()); if (near) { wing.forEach((p, i) => { const j = (i + 1) % 6; kit.quad(p, wing[j], back[j], back[i], p.clone().add(wing[j]).multiplyScalar(0.5).sub(at(t * 0.45, 8.0, -0.2))); }); } }
      if (near) for (const t of [-1, 1]) { kit.beam(at(t * 0.23, 8.08, 0), at(t * 0.3, 7.8, 0.22), 0.13, 0.13, out0(at)); kit.beam(at(t * 0.3, 7.8, 0.22), t === s * k ? at(t * 0.2, 8.28, 0.3) : at(t * 0.05, 7.6, 0.4), 0.11, 0.11, UP, [true, true]); }
      kit.material = 'iron'; const mouth = v3(x + s * 0.05, 8.36, zz + k * 0.17), end = v3(x + s * 1.1, 8.12, zz + k * 0.62); kit.beam(mouth, end, 0.045, 0.045, UP, [true, true]); if (near) { const d = end.clone().sub(mouth).normalize(), u = v3(0, 1, 0).addScaledVector(d, -d.y).normalize(), w = d.clone().cross(u), ring = (p: number, r: number) => Array.from({ length: 6 }, (_, i) => end.clone().addScaledVector(d, p).addScaledVector(u, Math.cos(i / 3 * Math.PI) * r).addScaledVector(w, Math.sin(i / 3 * Math.PI) * r)); kit.loft(ring(-0.12, 0.025), ring(0.1, 0.09), [false, true]); }
    }
  }
  if (year > 1990) return;
  // the doors of the photographs: two leaves of three panels, stepped pyramids in the middle ones, a half round of two panels over a rail
  // One leaf swung inwards during visiting hours after the town hall took
  // the place of the old entrance. The historic photographs show it shut.
  const visiting = year >= 1876;
  if (visiting) { kit.material='timber'; kit.box(1.72,GATE-.88,-.14,4.82,.065,.88); }
  for (const { f,k } of faces) {
    kit.material = 'timber'; f.panel(visiting && k < 0 ? 0 : -1.79, visiting && k > 0 ? 0 : 1.79, -0.14, 4.92, -0.34); f.fill({ u: 0, half: 1.79, y0: 4.92, spring: 4.92, rise: 1.72 }, -0.34, n); f.block(-1.78, 1.78, 4.82, 5.02, -0.34, -0.22); f.block(-0.05, 0.05, -0.1, 4.82, -0.34, -0.27);
    for (const s of [-1, 1]) { if (!(visiting && s*k > 0)) for (const [a, b] of [[0.1, 0.95], [1.2, 3.55], [3.8, 4.65]]) { const [l, r] = [s < 0 ? -1.6 : 0.2, s < 0 ? -0.2 : 1.6]; f.block(l, r, a, b, -0.34, -0.29); if (near) for (const [q, d] of [[0.14, -0.25], [0.28, -0.21], [0.42, -0.17]]) if (b - a > 1 ? q < 0.5 : q < 0.2) f.block(l + q, r - q, a + q, b - q, -0.34, d); } if (near) roll(f, [[s * 0.15, 5.15], [s * 0.15, 6.3], [s * 0.85, 6.0], [s * 1.4, 5.5], [s * 1.55, 5.15], [s * 0.15, 5.15]], 0.09, -0.34, -0.28); }
  }
  // boards from the gate to the portal: slats on the north, one painted white on the south
  if (year < 1900) for (const s of [-1, 1]) { const f = facade(kit, s * 3.05, 1.5, s, 0), g = facade(kit, s * 2.98, 1.5, -s, 0); kit.material = s < 0 ? 'timber' : 'white'; f.panel(-0.9, 1.0, -0.3, 2.6, 0); g.panel(-1.0, 0.9, -0.3, 2.6, 0); kit.quad(f.at(-0.9, 2.6, 0), f.at(1.0, 2.6, 0), f.at(1.0, 2.6, -0.07), f.at(-0.9, 2.6, -0.07), UP); if (near && s < 0) for (let i = 0; i < 9; i++) f.panel(-0.88 + i * 0.21, -0.85 + i * 0.21, -0.3, 2.6, 0.012 + (kit.material = 'dark', 0)); }
}
const out0 = (at: (u: number, h: number, w: number) => ReturnType<typeof v3>) => at(0, 0, 1).sub(at(0, 0, 0));
