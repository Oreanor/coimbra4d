import { roll } from './cruzCarving.ts';
import { facade, v3, type Detail, type Facade, type MeshKit } from './modernParts.ts';
import { bud, DOWN, group, thick, turned, UP } from './pequenitosParts.ts';

/*
 * The Via Latina of the House of Coimbra: the upper wall, the terrace over the loggia, the porch, its stairs. The postcard taken from the south end of the court (delcampe-1461711664, the print itself
 * photographed aslant) was rectified by its frame and its camera solved from the tower, the columns, the windows, the merlons and both ridges, to about one pixel: 1.2 cm here. The distance of the porch
 * and of the stairs from the wall, which one view leaves open, follows from both having the same middle as the loggia; the laser then agrees on the ridge of the porch (4.25) and on the landing (0.66).
 * The stone on the top of the porch is empty on the postcard, and the laser finds nothing over it, though the drawing of August 1940 puts Learning there.
 */
export const V1 = 46.7, U0 = 14.65, FRONT = 41.3, UPPER = 40.1, WEST = 9.27, EAST = 20.4;
/** The middle of the porch, the wall of its front, the front of the stairs, the wall behind their landing. */
const MID = 14.9, PORCH = 41.6, STAIR = 42.6, BACK = 42.15, FLOOR = 0.6, TERRACE = 1.86;
export const X = (u: number) => u - U0, near = (detail: Detail, a: number, b: number, c: number) => [a, b, c][detail];
export const away = (f: Facade, u: number, y: number, d = 0) => f.at(u, y, d).sub(f.at(0, 0, 0));
type P2 = readonly [number, number];

/** An iron railing: pairs of waving rods that meet twice and part into a small oval between, their ends curled; a tie from oval to oval. `y` gives its foot and head along it, so a stair takes one too. */
export function railing(at: (t: number, h: number) => ReturnType<typeof v3>, out: ReturnType<typeof v3>, long: number, high: number, detail: Detail) {
  return (kit: MeshKit) => {
    const w = 0.013, bar = (a: readonly [number, number], b: readonly [number, number], q = w) => kit.beam(at(...a), at(...b), q, q, out); kit.material = 'iron';
    bar([0, high], [long, high], 0.022); bar([0, 0.01], [long, 0.01], 0.018); if (detail === 2) return;
    const n = Math.max(1, Math.round(long / (detail ? 0.4 : high * 0.42))), p = long / n;
    for (let i = 0; i < n; i++) { const c = (i + 0.5) * p; for (const s of [-1, 1]) {
      if (detail) { bar([c + s * p / 2, high], [c - s * p / 2, 0]); continue; }
      const line = [[0.5, 1], [0.08, 0.68], [0.22, 0.56], [0.22, 0.44], [0.08, 0.32], [0.5, 0]].map(([q, h]): [number, number] => [c + s * q * p, h * high]); for (let k = 0; k < 5; k++) bar(line[k], line[k + 1]);
      const hook = [[0.5, 0.97], [0.3, 0.99], [0.17, 0.93], [0.24, 0.86]].map(([q, h]): [number, number] => [c + s * q * p, h * high]); for (let k = 0; k < 3; k++) bar(hook[k], hook[k + 1], 0.01);
      bar([c + s * 0.22 * p, high / 2], [c + s * 0.5 * p, high / 2]); } }
  };
}

/** Merlons with a sloping front that juts over their foot and two rolls under the crown, `n` of them from the middle `u0` on every `pitch`. */
export function merlons(f: Facade, u0: number, pitch: number, n: number, w: number, y: number, foot: number, h: number, detail: Detail) {
  if (detail === 2) return; const { kit } = f; kit.material = 'marble';
  const prof = (detail ? [[0.1, 0], [-0.03, 0.86], [-0.07, 1], [-0.11, 0.96], [-0.11, 0]] : [[0.1, 0], [0.1, 0.03], [0.015, 0.58], [0.04, 0.6], [0.04, 0.68], [0, 0.72], [-0.015, 0.76], [0.01, 0.79], [0.01, 0.88], [-0.03, 0.94], [-0.06, 1], [-0.09, 1], [-0.11, 0.95], [-0.11, 0]]).map(([d, t]) => [d, y + foot + t * h]);
  for (let i = 0; i < n; i++) { const u = u0 + i * pitch, a = u - w / 2, b = u + w / 2; thick(f, a + 0.015, b - 0.015, y - 0.02, y + foot, -0.1, 0.03);
    for (let k = 0; k < prof.length; k++) { const p = prof[k], q = prof[(k + 1) % prof.length], c = f.at(u, y + foot + h * 0.45, -0.03), m = f.at(u, (p[1] + q[1]) / 2, (p[0] + q[0]) / 2), dd = q[0] - p[0], dy = q[1] - p[1], o = f.out.clone().multiplyScalar(dy).add(v3(0, -dd, 0)); if (o.dot(m.clone().sub(c)) < 0 && k !== 3 && k !== 6) o.negate();
      kit.quad(f.at(a, p[1], p[0]), f.at(b, p[1], p[0]), f.at(b, q[1], q[0]), f.at(a, q[1], q[0]), o); for (const [e, s] of [[a, -1], [b, 1]]) kit.tri(f.at(e, y + foot + h * 0.45, -0.03), f.at(e, p[1], p[0]), f.at(e, q[1], q[0]), away(f, s, 0)); } }
}

/** A flat shape on a face, its edge running back from `d1` to `d0`. */
function slab(f: Facade, line: readonly P2[], d0: number, d1: number) {
  const m = line.reduce((a, [u, y]) => [a[0] + u / line.length, a[1] + y / line.length], [0, 0]); f.kit.fan(line.map(([u, y]) => f.at(u, y, d1)), f.out);
  line.forEach((a, i) => { const b = line[(i + 1) % line.length], o = away(f, b[1] - a[1], a[0] - b[0]); if (o.dot(away(f, (a[0] + b[0]) / 2 - m[0], (a[1] + b[1]) / 2 - m[1])) < 0) o.negate(); f.kit.quad(f.at(...a, d0), f.at(...b, d0), f.at(...b, d1), f.at(...a, d1), o); });
}

/** A vase on a slender foot, `top` metres high, with a ball or a tuft of leaves in it. */
function vase(kit: MeshKit, x: number, z: number, y: number, top: number, r: number, ball: boolean, detail: Detail) {
  kit.material = 'marble'; const n = near(detail, 12, 7, 4), q = (t: number) => y + top * t;
  if (detail === 2) { turned(kit, x, z, [[r * 0.5, y], [r, q(0.5)], [0, q(1)]], 4); return; }
  turned(kit, x, z, ball ? [[r * 0.75, y], [r * 0.45, q(0.08)], [r * 0.4, q(0.16)], [r * 0.85, q(0.34)], [r * 0.95, q(0.46)], [r * 0.6, q(0.5)], [r * 0.6, q(0.54)], [r * 0.95, q(0.66)], [r * 1.02, q(0.77)], [r * 0.7, q(0.92)], [0, q(1)]] : [[r * 0.42, y], [r * 0.24, q(0.06)], [r * 0.2, q(0.2)], [r * 0.3, q(0.27)], [r * 0.92, q(0.47)], [r, q(0.5)], [r, q(0.53)], [r * 0.84, q(0.54)], [r * 0.3, q(0.52)]], n);
  if (ball) return; if (detail) { turned(kit, x, z, [[r * 0.5, q(0.55)], [r * 0.66, q(0.72)], [0, q(1)]], 6); return; }
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; bud(kit, x + Math.cos(a) * r * 0.3, q(0.66), z + Math.sin(a) * r * 0.3, r * 0.24, top * 0.13, a); } bud(kit, x, q(0.84), z, r * 0.3, top * 0.16);
}

/** A lantern on a thin iron post. */
export function lantern(kit: MeshKit, x: number, z: number, y: number, detail: Detail) {
  if (detail === 2) return; kit.material = 'iron'; turned(kit, x, z, [[0.035, y], [0.02, y + 0.07], [0.018, y + 0.78], [0.03, y + 0.8], [0.042, y + 0.83]], 6); kit.material = 'glass'; turned(kit, x, z, [[0.045, y + 0.83], [0.085, y + 0.99]], 4, Math.PI / 4);
  kit.material = 'iron'; turned(kit, x, z, [[0.145, y + 0.985], [0.09, y + 1.02], [0.05, y + 1.06], [0.03, y + 1.07], [0.03, y + 1.11], [0.05, y + 1.115], [0, y + 1.13]], 8);
  if (!detail) for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, q = (r: number, h: number) => v3(x + Math.cos(a) * r, h, z + Math.sin(a) * r); kit.beam(q(0.047, y + 0.83), q(0.087, y + 0.99), 0.012, 0.012, v3(Math.cos(a), 0, Math.sin(a))); }
}

/** The wall over the terrace: at each end a window with a round head on shoulders, three square ones with a cornice between; the merlons, which stand closer together on the east side. */
function upperWall(kit: MeshKit, detail: Detail) {
  const mid = (8.07 + EAST) / 2, f = facade(kit, X(mid), UPPER - V1, 0, 1), l = (EAST - 8.07) / 2, u = (a: number) => a - mid, m = near(detail, 8, 4, 3);
  kit.material = 'marble'; f.block(-l, l, 2.82, 2.87, 0, 0.05); f.block(-l, l, 2.87, 2.95, 0, 0.14); f.panel(-l, l, 2.95, 2.97, 0);
  if (!detail) for (let i = 0; i < 62; i++) f.block(-l + (i + 0.3) * l / 31, -l + (i + 0.6) * l / 31, 2.8, 2.88, 0, 0.1);
  const bars = (c: number, top: number) => { if (detail) return; kit.material = 'timber'; f.block(u(c) - 0.01, u(c) + 0.01, 2.02, top, 0.01, 0.022); for (const y of [2.16, 2.3, 2.44]) f.block(u(c) - 0.17, u(c) + 0.17, y - 0.009, y + 0.009, 0.01, 0.022); };
  for (const a of [9.95, 19.83]) { const o = { u: u(a), half: 0.17, y0: 2.02, spring: 2.47, rise: 0.06 }, h = { u: u(a), half: 0.095, y0: 2.5, spring: 2.56, rise: 0.095 }; kit.material = 'marble'; if (detail < 2) { const arch = { ...o, spring: 2.46, rise: 0.17 }; f.surround(arch, 0.085, 0.03, m + 2); f.fill(arch, 0.005, m + 2); } kit.material = 'glass'; f.fill(o, 0.01, 4); f.fill(h, 0.01, m); bars(a, 2.63); }
  for (const a of [11.09, 12.18, 13.27, 16.58, 17.675, 18.77]) { const o = { u: u(a), half: 0.175, y0: 2.02, spring: 2.54, rise: 0 }; kit.material = 'marble'; if (detail < 2) { f.surround(o, 0.06, 0.03, 1); f.block(o.u - 0.25, o.u + 0.25, 2.66, 2.69, 0, 0.05); f.block(o.u - 0.28, o.u + 0.28, 2.69, 2.735, 0, 0.09); } kit.material = 'glass'; f.fill(o, 0.01, 1); bars(a, 2.54); }
  merlons(f, u(8.61), 0.472, 11, 0.29, 2.95, 0.13, 0.28, detail); merlons(f, u(16.165), 0.441, 10, 0.28, 2.95, 0.13, 0.28, detail);
}

/** One side of the loggia, from the porch (`a` or `b`) to the way in at the end: three slender columns on pedestals and a square pier, a railing between them, a cellar with a small door and windows, the terrace with another railing. `s` is 1 where the columns begin at `a`. */
function loggia(kit: MeshKit, detail: Detail, foot: number, a: number, b: number, s: number, columns: readonly number[], pier: number) {
  const f = facade(kit, X((a + b) / 2), FRONT - V1, 0, 1), l = (b - a) / 2, D = FRONT - UPPER, u = (q: number) => q - (a + b) / 2, rail = (u0: number, u1: number, y: number, h: number, d: number) => railing((t, e) => f.at(u0 + t, y + e, d), f.out, u1 - u0, h, detail)(kit);
  const floor = (y: number) => kit.quad(f.at(-l, y, -D), f.at(l, y, -D), f.at(l, y, 0), f.at(-l, y, 0), UP);
  kit.material = 'white'; f.panel(-l, l, foot, 0.5, 0); kit.material = 'marble'; f.block(-l, l, 0.5, FLOOR, -0.02, 0.03); floor(FLOOR);
  f.block(-l, l, 1.65, 1.68, -0.18, 0.02); f.block(-l, l, 1.68, 1.77, -0.18, 0); f.block(-l, l, 1.77, TERRACE, -0.18, 0.07); floor(TERRACE); kit.material = 'white'; kit.quad(f.at(-l, 1.65, 0), f.at(l, 1.65, 0), f.at(l, 1.65, -D), f.at(-l, 1.65, -D), DOWN);
  for (const c of columns) { const q = f.at(u(c), 0, -0.09); kit.material = 'marble'; kit.box(q.x, q.z, 0.6, 0.88, 0.075, 0.075, [false, false]); if (detail === 2) { kit.box(q.x, q.z, 0.88, 1.66, 0.045, 0.045, [false, false]); continue; }
    kit.box(q.x, q.z, 0.6, 0.7, 0.1, 0.09, [false, true]); kit.box(q.x, q.z, 0.88, 0.95, 0.095, 0.09, [true, true]); kit.box(q.x, q.z, 0.95, 1.01, 0.08, 0.08, [false, true]); turned(kit, q.x, q.z, [[0.06, 1.01], [0.065, 1.03], [0.046, 1.06], [0.046, 1.3], [0.036, 1.57], [0.05, 1.59]], near(detail, 10, 6, 4)); kit.box(q.x, q.z, 1.62, 1.66, 0.065, 0.065, [true, false]);
    if (!detail) for (const e of [-1, 1]) for (const d of [-1, 1]) bud(kit, q.x + e * 0.055, 1.605, q.z + d * 0.03, 0.03); }
  // the pier before the porch goes up through the terrace to a post with a vase
  { const p = f.at(u(pier), 0, -0.1); kit.material = 'white'; kit.box(p.x, p.z, FLOOR, 1.66, 0.11, 0.11, [false, false]); const q = f.at(u(pier), 0, -0.02); kit.box(q.x, q.z, TERRACE, 2.2, 0.085, 0.085, [false, false]); kit.material = 'marble'; kit.box(q.x, q.z, 2.2, 2.26, 0.11, 0.11, [true, true]); vase(kit, q.x, q.z, 2.26, 0.4, 0.08, true, detail); }
  const ends = [s > 0 ? a : b, ...columns, pier]; for (let i = 0; i + 1 < ends.length; i++) { const [u0, u1] = [u(ends[i]), u(ends[i + 1])].sort((p, q) => p - q), m = (u0 + u1) / 2, door = !i; rail(u0 + 0.08, u1 - 0.08, 0.61, 0.3, -0.09); if (detail === 2) continue;
    // below, a small door in the end bay and then low windows, under flat arches
    const o = door ? { u: m, half: 0.12, y0: foot + 0.01, spring: 0.23, rise: 0.035 } : { u: m, half: 0.12, y0: 0.03, spring: 0.22, rise: 0.035 }; cellar(f, o, foot, door, detail); if (detail) continue;
    kit.material = 'marble'; const p = f.at(m - s * 0.03, 1.74, 0.02); bud(kit, p.x, p.y, p.z, 0.045, 0.045); for (const e of [-1, 1]) { const w = f.at(m - s * 0.03 + e * 0.035, 1.765, 0.02); bud(kit, w.x, w.y, w.z, 0.022); } // a mask on the frieze over each bay
    if (door) { const w = facade(kit, X((a + b) / 2), UPPER - V1, 0, 1), v = { u: s * (-l + 0.31), half: 0.17, y0: 0.6, spring: 1.49, rise: 0.07 }; kit.material = 'marble'; w.surround(v, 0.06, 0.02, 5); kit.material = 'door'; w.fill(v, 0.01, 5); } }
  rail(-l, l, 1.87, 0.34, 0.03);
}

/** A small door or window of the cellar under a flat arch, closed with boards. */
function cellar(f: Facade, o: { u: number; half: number; y0: number; spring: number; rise: number }, foot: number, door: boolean, detail: Detail) {
  const { kit } = f, m = o.u; kit.material = 'marble'; f.surround(o, 0.05, 0.015, 4); if (!door) f.block(m - 0.19, m + 0.19, -0.03, 0.03, 0, 0.05); kit.material = door ? 'door' : 'dark'; f.fill(o, 0.006, 4); if (detail) return;
  kit.material = 'timber'; for (const e of [-0.06, 0, 0.06]) f.block(m + e - 0.008, m + e + 0.008, door ? 0 : 0.04, door ? 0.2 : 0.14, 0.006, 0.016); f.block(m - 0.11, m + 0.11, 0.1, 0.115, 0.006, 0.016); if (door) for (const e of [-0.06, 0.06]) f.block(m + e - 0.045, m + e + 0.045, Math.max(-0.2, foot + 0.02), -0.03, 0.006, 0.018);
}

/** The porch: three arches between four pilasters on pedestals, open to the loggia at both sides under a barrel over each bay, a pediment divided by two strips, the arms of the king between them, vases on the slopes. */
function porch(kit: MeshKit, detail: Detail) {
  const W = 1.45, D = PORCH - UPPER, T = 0.18, f = facade(kit, X(MID), PORCH - V1, 0, 1), n = near(detail, 12, 6, 4), M = 'marble', bays = [-0.9, 0, 0.9], arches = bays.map(u => ({ u, half: 0.26, y0: FLOOR, spring: 2.33, rise: 0.26 })), top = 2.76;
  kit.material = M; f.wall(-W, W, FLOOR, top, arches, n, { depth: T, reveal: M }); facade(kit, X(MID), PORCH - V1 - T, 0, -1).wall(-W, W, FLOOR, top, arches, n);
  // the sides: the passage of the loggia below, an arch on to the terrace above it
  for (const q of [-1, 1]) for (const [o, t] of [[1, 0], [-1, T]]) { const e = facade(kit, X(MID) + q * (W - t), PORCH - V1 - D / 2, q * o, 0), h = D / 2, c = q * o * 0.1, low = { u: c, half: 0.45, y0: FLOOR, spring: 1.65, rise: 0 }, high = { u: c, half: 0.45, y0: TERRACE, spring: 2.33, rise: 0.3 }, r = t ? {} : { depth: T, reveal: M }; kit.material = M; e.wall(-h, h, FLOOR, 1.75, [low], 2, r); e.wall(-h, h, 1.75, top, [high], n, r); }
  kit.quad(f.at(-W, FLOOR, 0), f.at(W, FLOOR, 0), f.at(W, FLOOR, -D), f.at(-W, FLOOR, -D), UP);
  // a barrel over each bay
  kit.material = 'white'; { const r = [0.43, 0.43, 0.43], m = near(detail, 8, 4, 2); bays.forEach((u, i) => { const P = (k: number, d: number) => f.at(u + Math.cos(k / m * Math.PI) * r[i], 2.33 + Math.sin(k / m * Math.PI) * 0.38, d); for (let k = 0; k < m; k++) kit.quad(P(k, -T), P(k + 1, -T), P(k + 1, -D), P(k, -D), f.at(u, 2.33, 0).sub(P(k + 0.5, 0))); }); for (const [a, b] of [[-W + T, -1.33], [-0.47, -0.43], [0.43, 0.47], [1.33, W - T]]) if (b > a) kit.quad(f.at(a, 2.33, -T), f.at(b, 2.33, -T), f.at(b, 2.33, -D), f.at(a, 2.33, -D), DOWN); }
  if (detail < 2) { kit.material = 'door'; facade(kit, X(MID), UPPER - V1, 0, 1).fill({ u: 0, half: 0.3, y0: FLOOR, spring: 1.75, rise: 0.3 }, 0.012, 8); }
  for (const u of [-1.29, -0.41, 0.41, 1.29]) { kit.material = M; f.block(u - 0.085, u + 0.085, FLOOR, top, 0, 0.05); if (detail === 2) continue; f.block(u - 0.14, u + 0.14, FLOOR, 0.76, 0, 0.1); f.block(u - 0.11, u + 0.11, 0.76, 0.92, 0, 0.08); f.block(u - 0.14, u + 0.14, 0.92, 1, 0, 0.1); f.block(u - 0.1, u + 0.1, 1, 1.04, 0, 0.065); f.block(u - 0.1, u + 0.1, 2.68, top, 0, 0.065); }
  if (detail < 2) for (const o of arches) { f.surround(o, 0.09, 0.03, n, false); kit.material = M; for (const q of [-1, 1]) f.block(o.u + q * 0.3 - 0.055, o.u + q * 0.3 + 0.055, 2.26, 2.33, -0.02, 0.045); railing((t, h) => f.at(o.u - 0.25 + t, 0.61 + h, -0.05), f.out, 0.5, 0.34, detail)(kit); kit.material = M; }
  // three courses of the entablature go round the porch; the pediment rises three to four
  for (const [y0, y1, d] of [[top, 2.84, 0.06], [2.84, 2.9, 0.1], [2.9, 2.98, 0.17]]) f.block(-W - d + 0.05, W + d - 0.05, y0, y1, -D, d);
  const Y = 4.14, K = 0.75, line = (u: number) => Y - K * Math.abs(u), E = (Y - 2.98) / K; kit.tri(f.at(-E + 0.1, 2.98, 0.03), f.at(E - 0.1, 2.98, 0.03), f.at(0, Y - 0.1, 0.03), f.out);
  kit.material = 'tileOld'; for (const q of [-1, 1]) kit.quad(f.at(q * E, 2.99, 0), f.at(0, Y + 0.01, 0), f.at(0, Y + 0.01, -2.8), f.at(q * E, 2.99, -2.8), v3(q, 1, 0));
  kit.material = M; for (const q of [-1, 1]) { for (const [d, a, b] of detail === 2 ? [[0.17, 0, 0.2]] : [[0.17, 0, 0.1], [0.12, 0.1, 0.2], [0.07, 0.2, 0.28]]) { const at = (u: number, t: number, e: number) => f.at(q * u, line(u) - t, e), end = (t: number) => (Y - t - 2.98) / K; kit.quad(at(0, a, d), at(end(a), a, d), at(end(b), b, d), at(0, b, d), f.out); if (!a) kit.quad(at(0, 0, d), at(E, 0, d), at(E, 0, -0.06), at(0, 0, -0.06), v3(q * K, 1, 0)); kit.quad(at(0, b, d), at(end(b), b, d), at(end(b), b, 0.03), at(0, b, 0.03), v3(-q * K, -1, 0)); }
    kit.quad(f.at(0, Y, -0.06), f.at(q * E, 2.98, -0.06), f.at(q * (E - 0.1), 2.98, -0.06), f.at(0, Y - 0.1, -0.06), f.out.clone().negate()); if (detail === 2) continue;
    slab(f, [[q * 0.31, 2.98], [q * 0.51, 2.98], [q * 0.51, line(0.51) - 0.28], [q * 0.31, line(0.31) - 0.28]], 0.03, 0.08); // the strips over the inner pilasters
    roll(f, [[q * 0.95, 3.03], [q * 0.82, 3.04], [q * 0.72, 3.08], ...Array.from({ length: detail ? 5 : 12 }, (_, i, o = i / (detail ? 4 : 11)): [number, number] => [q * (0.635 + Math.cos(-Math.PI / 3 - o * 9) * 0.085 * (1 - 0.8 * o)), 3.13 + Math.sin(-Math.PI / 3 - o * 9) * 0.085 * (1 - 0.8 * o)])], 0.035, 0.03, 0.065); if (!detail) for (const [u, y, e] of [[0.8, 3.1, 0.03], [0.56, 3.03, 0.03], [0.9, 3.07, 0.024]]) { const p = f.at(q * u, y, 0.035); bud(kit, p.x, p.y, p.z, e, e, u * 90); } }
  if (detail < 2) arms(f, detail);
  for (const [u, big] of [[-1.3, 0], [-0.43, 1], [0.43, 1], [1.3, 0]]) { const p = f.at(u, 0, 0.03), y = line(u); kit.material = M; kit.box(p.x, p.z, y - 0.09, y + 0.1, 0.07, 0.07, [false, true]); vase(kit, p.x, p.z, y + 0.1, big ? 0.66 : 0.6, 0.155, false, detail); }
  { const p = f.at(0, 0, 0.03); kit.material = M; kit.box(p.x, p.z, Y - 0.16, 4.25, 0.135, 0.13, [false, false]); kit.box(p.x, p.z, 4.25, 4.28, 0.15, 0.145, [true, true]); }
}

/** The arms of the king in the middle field: an open crown with five tall leaves, a round shield, scrolls and leaves at its foot. */
function arms(f: Facade, detail: Detail) {
  const { kit } = f, leaf = (u: number, y: number, r: number, h = r, d = 0.05) => { const p = f.at(u, y, d); bud(kit, p.x, p.y, p.z, r, h, u * 20); }, n = near(detail, 12, 6, 4), P = (i: number, a: number, b: number, d: number) => f.at(Math.cos(i / n * Math.PI * 2) * a, 3.3 + Math.sin(i / n * Math.PI * 2) * b, d);
  kit.material = 'marble'; for (const [a0, b0, d0, a1, b1, d1] of [[0.13, 0.15, 0.03, 0.125, 0.145, 0.09], [0.125, 0.145, 0.09, 0.095, 0.115, 0.075]]) for (let i = 0; i < n; i++) kit.quad(P(i, a0, b0, d0), P(i + 1, a0, b0, d0), P(i + 1, a1, b1, d1), P(i, a1, b1, d1), P(i + 0.5, 1, 1, 0).sub(f.at(0, 3.3, 0)).multiplyScalar(a1 < 0.1 ? -0.3 : 1).add(f.out)); kit.fan(Array.from({ length: n }, (_, i) => P(i, 0.095, 0.115, 0.075)), f.out);
  f.block(-0.14, 0.14, 3.455, 3.5, 0.03, 0.1); for (const e of [-0.16, -0.08, 0, 0.08, 0.16]) leaf(e, 3.58 - Math.abs(e) * 0.14, 0.04, 0.085, 0.06); if (detail) return;
  for (const [u, y] of [[0, 3.37], [0, 3.3], [0, 3.23], [-0.05, 3.3], [0.05, 3.3]]) f.block(u - 0.018, u + 0.018, y - 0.02, y + 0.02, 0.075, 0.09);
  for (const q of [-1, 1]) { roll(f, [[q * 0.03, 3.1], [q * 0.12, 3.06], [q * 0.2, 3.08], [q * 0.24, 3.14], [q * 0.21, 3.19], [q * 0.17, 3.17], [q * 0.18, 3.14]], 0.03, 0.03, 0.075); roll(f, [[q * 0.14, 3.4], [q * 0.2, 3.38], [q * 0.22, 3.32], [q * 0.19, 3.28], [q * 0.16, 3.3]], 0.026, 0.03, 0.07); leaf(q * 0.25, 3.03, 0.034); leaf(q * 0.15, 3.02, 0.03); leaf(q * 0.07, 3.04, 0.034); } leaf(0, 3.08, 0.04, 0.05);
}

/** The stairs before the porch: three steps in half ellipses to a landing between two scrolled posts, a flight to each side behind its parapet, the gallery along the loggia; an oval opening in the wall behind the landing. */
function stairs(kit: MeshKit, detail: Detail, foot: number) {
  const f = facade(kit, X(MID), STAIR - V1, 0, 1), B = STAIR - BACK, R = STAIR - FRONT, end = 2.13, LAND = 0.085, T = 0.1, M = 'marble', flat = (u0: number, u1: number, y: number, d0: number, d1: number) => kit.quad(f.at(u0, y, d0), f.at(u1, y, d0), f.at(u1, y, d1), f.at(u0, y, d1), UP);
  kit.material = M; flat(-end, end, FLOOR, -R, -B);
  const m = near(detail, 20, 10, 6); for (const [a, b, y] of [[1.22, 1.02, -0.19], [1, 0.71, -0.06], [0.8, 0.46, LAND]]) { const ring = (h: number, k: number) => Array.from({ length: m + 1 }, (_, i) => f.at(Math.cos(i / m * Math.PI) * (a - k), h, Math.sin(i / m * Math.PI) * (b - k) - 0.01)); if (detail === 2) { kit.loft(ring(foot, 0), ring(y, 0), [false, true]); continue; } kit.loft(ring(foot, 0.025), ring(y - 0.045, 0.025)); kit.loft(ring(y - 0.045, 0), ring(y, 0), [true, true]); }
  flat(-0.63, 0.63, LAND, -B, 0);
  // the wall behind the landing with its coping and the oval
  const w = facade(kit, X(MID), BACK - V1, 0, 1); kit.material = 'white'; w.panel(-1.24, 1.24, LAND, 0.54, 0); kit.material = M; w.block(-0.5, 0.5, 0.54, FLOOR + 0.02, -0.06, 0.05);
  { const k = near(detail, 16, 8, 6), P = (i: number, a: number, b: number, d: number) => w.at(0.08 + Math.cos(i / k * Math.PI * 2) * a, 0.39 + Math.sin(i / k * Math.PI * 2) * b, d); if (detail < 2) for (const [a0, b0, d0, a1, b1, d1] of [[0.175, 0.105, 0, 0.165, 0.095, 0.035], [0.165, 0.095, 0.035, 0.135, 0.062, 0.03]]) for (let i = 0; i < k; i++) kit.quad(P(i, a0, b0, d0), P(i + 1, a0, b0, d0), P(i + 1, a1, b1, d1), P(i, a1, b1, d1), P(i + 0.5, 1, 1, 0).sub(w.at(0.08, 0.39, 0)).multiplyScalar(d0 ? 0.01 : 1).add(w.out)); kit.material = 'dark'; kit.fan(Array.from({ length: k }, (_, i) => P(i, 0.135, 0.062, 0.012)), w.out); }
  for (const q of [-1, 1]) {
    const Q = (u: number, y: number, d: number) => f.at(q * u, y, d), o = (u: number, y: number, d = 0) => away(f, q * u, y, d), box = (u0: number, u1: number, y0: number, y1: number, d0: number, d1: number) => f.block(Math.min(q * u0, q * u1), Math.max(q * u0, q * u1), y0, y1, d0, d1);
    // the face with the sloping top, and behind it the steps and the gallery beside them
    const top: P2[] = [[0.61, 0.32], [1.24, FLOOR + 0.02], [end, FLOOR + 0.02]]; kit.material = 'white'; kit.fan([Q(0.61, foot, 0), Q(end, foot, 0), Q(end, FLOOR + 0.02, 0), Q(1.24, FLOOR + 0.02, 0), Q(0.61, 0.32, 0)], f.out);
    kit.quad(Q(0.61, LAND, -T), Q(1.24, LAND, -T), Q(1.24, FLOOR, -T), Q(0.61, 0.32, -T), f.out.clone().negate()); kit.quad(Q(end, foot, 0), Q(end, foot, -R), Q(end, FLOOR, -R), Q(end, FLOOR, 0), o(1, 0)); kit.quad(Q(1.24, LAND, -T), Q(1.24, LAND, -B), Q(1.24, FLOOR, -B), Q(1.24, FLOOR, -T), o(-1, 0));
    kit.material = M; flat(q * 1.24, q * end, FLOOR, -B, -T); for (const [a, b] of [[top[0], top[1]], [top[1], top[2]]]) { kit.quad(Q(...a, 0.02), Q(...b, 0.02), Q(...b, -T), Q(...a, -T), UP); kit.quad(Q(a[0], a[1] - 0.04, 0.02), Q(b[0], b[1] - 0.04, 0.02), Q(...b, 0.02), Q(...a, 0.02), f.out); }
    for (let i = 0; i < 3; i++) box(0.63 + i * 0.205, 1.24, LAND, LAND + (i + 1) * 0.129, -B, -T);
    // the scrolled post at the landing, a square one with a lantern at the head of the flight, one with a small dome at the corner
    kit.material = M; box(0.42, 0.62, LAND, 0.58, -0.14, 0.015); if (detail < 2) { const k = near(detail, 12, 6, 4), c: P2 = [0.55, 0.64], S = (i: number, d: number) => Q(c[0] + Math.cos(i / k * Math.PI * 2) * 0.065, c[1] + Math.sin(i / k * Math.PI * 2) * 0.065, d); for (let i = 0; i < k; i++) kit.quad(S(i, -0.15), S(i + 1, -0.15), S(i + 1, 0.025), S(i, 0.025), o(Math.cos((i + 0.5) / k * Math.PI * 2), Math.sin((i + 0.5) / k * Math.PI * 2))); kit.fan(Array.from({ length: k }, (_, i) => S(i, 0.025)), f.out); kit.fan(Array.from({ length: k }, (_, i) => S(i, -0.15)), f.out.clone().negate()); kit.quad(Q(0.41, 0.58, 0.02), Q(0.53, 0.695, 0.02), Q(0.53, 0.695, -0.145), Q(0.41, 0.58, -0.145), o(-1, 1)); kit.tri(Q(0.41, 0.58, 0.02), Q(0.56, 0.58, 0.02), Q(0.53, 0.695, 0.02), f.out); kit.tri(Q(0.41, 0.58, -0.145), Q(0.56, 0.58, -0.145), Q(0.53, 0.695, -0.145), f.out.clone().negate()); }
    const post = (u: number, d: number, dome: boolean) => { const p = Q(u, 0, d); kit.material = 'white'; kit.box(p.x, p.z, FLOOR, 0.94, 0.07, 0.07, [false, false]); kit.material = M; kit.box(p.x, p.z, 0.94, 1, 0.09, 0.09, [true, true]); if (detail < 2) kit.box(p.x, p.z, FLOOR, 0.7, 0.085, 0.085, [false, true]); if (dome) turned(kit, p.x, p.z, [[0.085, 1], [0.08, 1.05], [0.05, 1.1], [0.025, 1.12], [0.03, 1.15], [0, 1.17]], near(detail, 10, 6, 4)); else lantern(kit, p.x, p.z, 1, detail); };
    post(1.41, -0.07, false); post(end - 0.09, -0.07, true);
    const run = (a: P2, b: P2, d: number, h: number) => railing((t, e) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = t / L; return Q(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + e, d); }, f.out, Math.hypot(b[0] - a[0], b[1] - a[1]), h, detail)(kit);
    run([0.64, 0.35], [1.24, 0.63], -0.05, 0.35); run([1.24, 0.63], [1.34, 0.63], -0.05, 0.35); run([1.48, 0.63], [end - 0.16, 0.63], -0.07, 0.35); railing((t, e) => Q(end - 0.09, 0.61 + e, -0.14 - t), o(1, 0), R - 0.2, 0.37, detail)(kit);
    if (detail < 2) cellar(f, { u: q * 1.67, half: 0.145, y0: foot + 0.01, spring: 0.29, rise: 0.04 }, foot, true, detail);
  }
}

/** At each end a way in under an arch, up a stair along the wall of the terrace. */
function ends(kit: MeshKit, detail: Detail, foot: number, g: ReturnType<typeof group>) {
  const pw = 1.08, n = near(detail, 12, 7, 5);
  for (const [a, s] of [[WEST, 1], [EAST - pw, -1]] as const) {
    const [x0, z0, x1, z1] = g.to([a, UPPER, a + pw, FRONT]), f = facade(kit, (x0 + x1) / 2, z1 + 0.02, 0, 1), l = pw / 2, arch = { u: s * -0.03, half: 0.27, y0: 0.62, spring: 1.56, rise: 0.27 };
    kit.material = 'white'; f.wall(-l, l, foot, 2.3, [arch], n, { depth: 0.2, reveal: 'white' }); for (const [x, q] of [[x0, -1], [x1, 1]] as const) { const e = facade(kit, x, (z0 + z1) / 2, q, 0), h = (z1 - z0) / 2; if (q === s) { e.panel(-h, h, foot, 0.6, 0); e.panel(-h, h, 1.66, 2.3, 0); e.block(q > 0 ? -h : h - 0.2, q > 0 ? -h + 0.2 : h, 0.6, 1.66, -0.02, 0); } else e.panel(-h, h, foot, 2.3, 0); }
    { const d = z1 - z0; kit.material = 'white'; for (const q of [-s]) kit.quad(f.at(q * l, 0.62, -0.2), f.at(q * l, 2.02, -0.2), f.at(q * l, 2.02, -d), f.at(q * l, 0.62, -d), away(f, -q, 0)); facade(kit, (x0 + x1) / 2, z1 - 0.18, 0, -1).wall(-l, l, 0.62, 2.3, [{ ...arch, u: -arch.u }], n); kit.quad(f.at(-l, 2.02, -0.2), f.at(l, 2.02, -0.2), f.at(l, 2.02, -d), f.at(-l, 2.02, -d), DOWN); kit.material = 'marble'; g.deck([x0, z0, x1, z1], 0.62); }
    kit.material = 'marble'; f.block(-l, l, 1.89, 1.98, 0, 0.05); f.block(-l, l, 2.23, 2.36, -0.12, 0.05); f.block(-l, l, 2.23, 2.36, -(z1 - z0), -(z1 - z0) + 0.1); g.deck([x0, z0, x1, z1], 2.3); if (detail < 2) f.surround(arch, 0.05, 0.015, n, false);
    // seven risers between the wall of the terrace and the tower; the lowest step passes round the post of the lamp
    const L = s > 0 ? -l + 0.2 : l - 0.2, R = L + s * 0.82; for (let i = 0; i < 6; i++) { const y1 = 0.6 - (i + 1) * 0.134, d1 = i === 5 ? 1.44 : 0.45 + i * 0.19, d0 = i ? d1 - 0.24 : 0, e = i === 5 ? [0.09, 0.44] : [0, 0], u = [L - s * e[0], R + s * e[1]].sort((p, q) => p - q); kit.material = 'marble'; f.block(u[0], u[1], foot, y1 - 0.04, d0, d1 - 0.02, false); f.block(u[0], u[1], y1 - 0.04, y1, d0, d1); }
    // the parapet of the stair with its railing, a lamp on the post at its foot
    const u = R + s * 0.08, run = 0.95, flare = s * 0.16, P = (t: number, h: number) => f.at(u - flare * (1 - t / run), 0.6 - 0.5 * t / run + h, t); kit.material = 'white'; for (const e of [-0.06, 0.06]) kit.quad(f.at(u - flare + e, foot, 0), P(0, 0).add(away(f, e, 0)), P(run, 0).add(away(f, e, 0)), f.at(u + e, foot, run), away(f, e, 0)); kit.material = 'marble'; for (const [e, h] of [[0.075, 0.02]]) { kit.quad(P(0, h).add(away(f, -e, 0)), P(0, h).add(away(f, e, 0)), P(run, h).add(away(f, e, 0)), P(run, h).add(away(f, -e, 0)), v3(0, 1, 0.5)); for (const q of [-e, e]) kit.quad(P(0, h).add(away(f, q, 0)), P(run, h).add(away(f, q, 0)), P(run, h - 0.05).add(away(f, q, 0)), P(0, h - 0.05).add(away(f, q, 0)), away(f, q, 0)); }
    f.block(u - 0.085, u + 0.085, foot, 0.29, run - 0.03, run + 0.27); f.block(u - 0.11, u + 0.11, 0.29, 0.37, run - 0.06, run + 0.3); railing((t, h) => P(t, h + 0.02), away(f, 1, 0), run - 0.05, 0.36, detail)(kit);
    { const p = f.at(u, 0, run + 0.12); lantern(kit, p.x, p.z, 0.37, detail); }
  }
}

export function viaLatina(kit: MeshKit, detail: Detail, foot: number, g: ReturnType<typeof group>) {
  upperWall(kit, detail); const pw = 1.08;
  loggia(kit, detail, foot, WEST + pw, MID - 1.45, 1, [10.96, 11.53, 12.09], 12.765); loggia(kit, detail, foot, MID + 1.45, EAST - pw, -1, [18.75, 18.19, 17.62], 16.95);
  porch(kit, detail); stairs(kit, detail, foot);
  ends(kit, detail, foot, g);
}
