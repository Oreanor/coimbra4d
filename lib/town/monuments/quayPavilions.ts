import type { Builder, Detail } from '../build.ts';
import type { Ground } from '../city.ts';
import { boxFaces, type MeshKit, v3 } from './modernParts.ts';

// The glass cabin of the car park on the Avenida Navarro and the pavilion on the island by the bridge, both on the town plan of 1960 (coimbra-46).
// The cabin was measured on the card delcampe-1265799188, its camera worked out from the masts and the trees of the quay; the pavilion on two cards of its own, their cameras from the
// lamps and the kerbs of the islands. What is a guess: sites/coimbra-timeline/dossiers/year-1960/navarro-pavilions.md. No signs, no goods.

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
type P = readonly [number, number];

/** A raised island: its kerb, and the ground on it. The ring goes round once. */
function island(kit: MeshKit, ring: readonly P[], middle: P, top: string, high: number, wide: number, low: number) {
  const inner = ring.map(([x, z]): P => { const dx = x - middle[0], dz = z - middle[1], l = Math.hypot(dx, dz); return [x - dx / l * wide, z - dz / l * wide]; });
  for (let i = 0; i < ring.length; i++) {
    const k = (i + 1) % ring.length, [a, b, c, d] = [ring[i], ring[k], inner[k], inner[i]], at = ([x, z]: P, y: number) => v3(x, y, z);
    kit.material = 'kerb'; kit.quad(at(a, low), at(b, low), at(b, high), at(a, high), v3((a[0] + b[0]) / 2 - middle[0], 0, (a[1] + b[1]) / 2 - middle[1])); kit.quad(at(a, high), at(b, high), at(c, high), at(d, high), UP);
    kit.material = top; kit.tri(at(d, high), at(c, high), at(middle, high), UP);
  }
}
/** How deep the walls go: under the lowest ground round the place. */
const under = (ground: Ground, ring: readonly P[]) => Math.min(0, ...ring.map(([x, z]) => ground(x, z))) - 0.3;

/** Half the side of the cabin, its sill, the top of the panes, the under side and the top of the slab, how far that comes out, m. */
const H = 1.25, BACK = -2 * H, SILL = 1.28, HEAD = 2.16, SLAB = 2.28, TOP = 2.41, OVER = 0.5;

const quayCabin: Builder = (kit, _it, ground, detail) => {
  // rounded towards the avenue, as its kerb is on the card
  const n = [12, 6, 4][detail], r = 1.75, ring: P[] = [[r, BACK - 0.4], [r, 0.75], ...Array.from({ length: n - 1 }, (_, i): P => { const a = Math.PI * (i + 1) / n; return [Math.cos(a) * r, 0.75 + Math.sin(a) * r]; }), [-r, 0.75], [-r, BACK - 0.4]], low = under(ground, ring), y = 0.13;
  island(kit, ring, [0, -0.6], 'asphalt', y, 0.22, low);
  for (const [i, { f, half }] of boxFaces(kit, -H, BACK, H, 0).entries()) {
    // the lower wall, over it a strip of small panes; the door is at the river's end of the side towards the station
    kit.material = 'white'; f.panel(-half, half, y, SILL, 0);
    if (detail === 2) { kit.material = 'glass'; f.panel(-half, half, SILL, HEAD, 0); kit.material = 'white'; f.panel(-half, half, HEAD, SLAB, 0); continue; }
    kit.material = 'glass'; f.panel(-half + 0.08, half - 0.08, SILL + 0.06, HEAD, -0.06);
    kit.material = 'white'; f.block(-half, half, SILL, SILL + 0.06, -0.1, 0.05); f.block(-half, half, HEAD, SLAB, -0.1, 0.02); for (const s of [-1, 1]) f.block(s * half - (s > 0 ? 0.1 : 0), s * half + (s < 0 ? 0.1 : 0), SILL, HEAD, -0.1, 0.02);
    const bars = detail ? 2 : 6, a = -half + 0.1, b = half - 0.1;
    for (let k = 1; k < bars; k++) { const u = a + (b - a) * k / bars; f.block(u - 0.02, u + 0.02, SILL + 0.06, HEAD, -0.06, 0); }
    if (!detail) f.block(a, b, (SILL + HEAD) / 2 + 0.01, (SILL + HEAD) / 2 + 0.05, -0.06, 0);
    // (on the card the door is a paler leaf of the whole height)
    if (i === 1) { const u = 0.72; kit.material = 'ironWhite'; f.block(u - 0.42, u + 0.42, y + 0.03, SILL - 0.05, 0, 0.03); }
  }
  // the flat slab over it all
  const o = H + OVER, z0 = BACK - OVER, z1 = OVER, q = (x: number, h: number, z: number) => v3(x, h, z);
  kit.material = 'concrete'; kit.quad(q(-o, TOP, z1), q(o, TOP, z1), q(o, TOP, z0), q(-o, TOP, z0), UP);
  kit.material = 'white'; kit.quad(q(-o, SLAB, z1), q(o, SLAB, z1), q(o, SLAB, z0), q(-o, SLAB, z0), DOWN);
  for (const { f, half } of boxFaces(kit, -o, z0, o, z1)) f.panel(-half, half, SLAB, TOP, 0);
};

/** The pavilion by the bridge, measured on the cards delcampe-2523472364 and 2059825437: blind walls under a flat slab, straight towards the station and round towards the bridge. Its front is
 *  WIDE long and BODY deep; the slab goes on over a porch. The round pavement is the ring on the town plan. `HALF`: half the slab's breadth at so much behind its front edge. */
const WIDE = 5.05, BODY = 2.3, EAVES = 2.25, LID = 2.5, LIP = 0.2;
const HALF = [[0, 2.93], [1.44, 2.7], [2.9, 2.42], [3.9, 2.33], [4.6, 2.05], [5.2, 1.55], [5.63, 0.77], [5.75, 0]] as const;
const quayRound: Builder = (kit, _it, ground, detail) => {
  const n = [28, 14, 10][detail], y = 0.13, plate = Array.from({ length: n }, (_, i): P => { const a = (i + 0.5) / n * 2 * Math.PI; return [Math.cos(a) * 4, -1 + Math.sin(a) * 4]; });
  island(kit, plate, [0, -1], 'paving', y, 0.25, under(ground, plate));
  // the body. Two low windows in the left half of its front; the glass and the door under the porch are a guess after the pale frames on the second card
  const open = [[-1.82, -1.3], [-0.93, -0.36]] as const, h = WIDE / 2;
  for (const [i, { f, half }] of boxFaces(kit, -h, -BODY, h, 0).entries()) {
    const front = f.out.z > 0.5, back = f.out.z < -0.5; kit.material = 'white';
    if (!front && !back) { f.panel(-half, half, y, EAVES, 0); continue; }
    const holes = front ? open.map(([a, b]) => [a, b, 1.6, 2.1] as const) : [[-2.1, -1.2, y + 0.02, 2.05], [-0.9, 2.1, 0.95, 2.05]] as const;
    if (detail === 2) { f.panel(-half, half, y, EAVES, 0); kit.material = 'glass'; for (const [a, b, lo, hi] of holes) f.panel(a, b, lo, hi, 0.05); continue; }
    let from = -half;
    for (const [a, b, lo, hi] of holes) {
      kit.material = 'white'; f.panel(from, a, y, EAVES, 0); f.panel(a, b, y, lo, 0); f.panel(a, b, hi, EAVES, 0); from = b;
      const door = lo < 0.5, D = front ? -0.05 : -0.14, side = f.at(1, 0, 0).sub(f.at(0, 0, 0)), rim = (u: number, out: typeof side) => kit.quad(f.at(u, lo, 0), f.at(u, lo, D), f.at(u, hi, D), f.at(u, hi, 0), out);
      rim(a, side); rim(b, side.clone().negate()); kit.quad(f.at(a, lo, 0), f.at(b, lo, 0), f.at(b, lo, D), f.at(a, lo, D), UP); kit.quad(f.at(a, hi, 0), f.at(b, hi, 0), f.at(b, hi, D), f.at(a, hi, D), DOWN);
      kit.material = 'glass'; f.panel(a, b, lo, hi, D);
      if (detail) continue;
      kit.material = 'ironWhite'; const bars = front || door ? 1 : 4, w = 0.025;
      for (const u of [a + w, b - w]) f.block(u - w, u + w, lo, hi, D, D + 0.04); for (const t of [lo + w, hi - w]) f.block(a + 2 * w, b - 2 * w, t - w, t + w, D, D + 0.04);
      for (let k = 1; k < bars; k++) { const u = a + (b - a) * k / bars; f.block(u - w, u + w, lo + 2 * w, hi - 2 * w, D, D + 0.04); }
      if (!front) f.block(a + 2 * w, b - 2 * w, 1.55, 1.59, D, D + 0.04);
    }
    kit.material = 'white'; f.panel(from, half, y, EAVES, 0);
    if (back && !detail) { kit.material = 'concrete'; f.block(-0.95, 2.15, 0.9, 0.95, 0, 0.28); }
  }
  // the slab: a fascia, over it a thin paler rim set out a little
  const ends = detail === 2 ? HALF.filter((_, k) => k % 2 === 0 || k === 7) : HALF, edge = (grow: number): P[] => [...ends.map(([v, w]): P => [w + (w ? grow : 0), LIP + grow - v * (1 + grow / 3)]), ...ends.slice(0, -1).reverse().map(([v, w]): P => [-w - grow, LIP + grow - v * (1 + grow / 3)])];
  const band = (ring: P[], a: number, b: number) => { for (let k = 0; k < ring.length; k++) { const p = ring[k], q = ring[(k + 1) % ring.length], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 2.2]; kit.quad(v3(p[0], a, p[1]), v3(q[0], a, q[1]), v3(q[0], b, q[1]), v3(p[0], b, p[1]), v3(m[0], 0, m[1])); } };
  const lid = (ring: P[], h: number, out: typeof UP) => { const c = v3(0, h, -2); for (let k = 0; k < ring.length; k++) { const p = ring[k], q = ring[(k + 1) % ring.length]; kit.tri(v3(p[0], h, p[1]), v3(q[0], h, q[1]), c, out); } };
  const low = edge(0), rim = edge(0.05); kit.material = 'white'; lid(low, EAVES, DOWN); band(low, EAVES, detail === 2 ? LID : LID - 0.09);
  if (detail < 2) { band(rim, LID - 0.09, LID); rim.forEach((p, k) => { const e = (k + 1) % rim.length; kit.quad(v3(p[0], LID - 0.09, p[1]), v3(rim[e][0], LID - 0.09, rim[e][1]), v3(low[e][0], LID - 0.09, low[e][1]), v3(low[k][0], LID - 0.09, low[k][1]), DOWN); }); }
  kit.material = 'concrete'; lid(detail === 2 ? low : rim, LID, UP);
  // two round planters before the front, each with a small bush
  if (detail < 2) for (const [x, z] of PLANTERS) { const m = detail ? 6 : 10, r = 0.34, c = Array.from({ length: m }, (_, k): P => [Math.cos(k / m * 2 * Math.PI), Math.sin(k / m * 2 * Math.PI)]);
    c.forEach((p, k) => { const q = c[(k + 1) % m], at = (e: P, s: number, t: number) => v3(x + e[0] * s, t, z + e[1] * s), out = v3(p[0] + q[0], 0, p[1] + q[1]);
      kit.material = 'concrete'; kit.quad(at(p, r - 0.05, y), at(q, r - 0.05, y), at(q, r, 0.8), at(p, r, 0.8), out); kit.quad(at(p, r, 0.8), at(q, r, 0.8), at(q, r - 0.06, 0.8), at(p, r - 0.06, 0.8), UP);
      kit.material = 'leaf'; kit.tri(at(p, r - 0.06, 0.78), at(q, r - 0.06, 0.78), v3(x, 1.25, z), v3(out.x, 1, out.z)); }); }
};
/** Where the planters stand before its front. */
const PLANTERS: P[] = [[-3.2, 1.5], [-1.1, 2.1]];

export const QUAY_CABIN_KINDS: Record<string, Builder> = { quayCabin, quayRound };
