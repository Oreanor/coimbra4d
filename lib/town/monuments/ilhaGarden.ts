import type { Builder } from '../build.ts';
import { ShapeUtils, Vector2 } from 'three';
import { v3, type Detail, type MeshKit } from './modernParts.ts';

/**
 * ilhaGarden: what stands in Rua da Ilha between the old University Press and Santa Rita: the white wall with its green door, the small garden it holds up, the stairs out of it
 * between two high walls, the low block faced with slabs, the lane and the lawn above. Dossier: sites/coimbra-timeline/dossiers/university-press/README.md, ticket 451.
 * Drawn in metres east and south of [-150, 106], heights over the garden (73.6).
 *   KNOWN: the lines and heights by the laser of 2024 and the air photograph of the city of 2024, to about 0.2 m; the door, the coping, the slabs, slits and grilles by Street View
 *   of March 2022, along the walls to about 0.3 m, and photographs of 2025.
 *   GUESSED: what is behind the green door, the back of the block, the walls towards the lane where no picture shows them.
 */
type P2 = readonly [number, number];
type V3 = ReturnType<typeof v3>;
export type GardenFloor = { ring: P2[]; y: number };

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
/** the outer line of the white wall from the press to the corner of the block, then the front of the block as far as the barred house */
const W0: P2 = [4.14, -20.5], W1: P2 = [-0.3, 0.2], B0: P2 = [-0.32, 0.5], B1: P2 = [-0.66, 8.72];
const COPING = 1.3, ROOF = 4.67, RIM = 4.92;
/** the wall between the garden and the stairs, from its foot to the street, and the one that holds the lane */
const NORTH: readonly P2[] = [[9, -3.8], [2.4, -0.5], [-0.1, 0.3]], SOUTH: readonly P2[] = [[14.0, -6.6], [11.4, -3.4], [10.1, -2.3], [6.9, -0.35], [4.9, 0.95]];
const LANE_WALL: readonly P2[] = [[22.2, -10.6], [17.2, -7.0], [12.7, -1.5], [5.4, 2.35]];
/** the way up: eight steps out of the garden, then ten and ten beside the wall */
const treads: GardenFloor[] = [];
{
  const flight = (a: P2, b: P2, half: number, n: number, y0: number, y1: number) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], at = (s: number, d: number): P2 => [a[0] + t[0] * s - t[1] * d, a[1] + t[1] * s + t[0] * d];
    for (let i = 0; i < n; i++) treads.push({ ring: [at(l * i / n, -half), at(l * (i + 1) / n, -half), at(l * (i + 1) / n, half), at(l * i / n, half)], y: y0 + (y1 - y0) * (i + 1) / n });
  };
  flight([9.1, -5.6], [10, -4.1], 0.68, 8, 0, 1.4);
  treads.push({ ring: [[9.35, -3.75], [10.6, -4.5], [11.35, -3.45], [10.05, -2.35], [8.9, -3.4]], y: 1.4 });
  flight([9.75, -3.25], [7.6, -1.85], 0.95, 10, 1.4, 3.15);
  treads.push({ ring: [[8.16, -1.07], [7.12, -2.67], [6.05, -2], [7.1, -0.35]], y: 3.15 });
  flight([6.65, -1.25], [3.9, 0.55], 0.98, 10, 3.15, 4.9);
  treads.push({ ring: [[4.55, 1.4], [3.35, -0.95], [2.4, -0.45], [1.5, -0.15], [1.8, 0.5], [2.5, 1.6]], y: 4.9 });
  treads.push({ ring: [[4.4, 1.3], [4.72, 1.16], [4.97, 1], [5.42, 2.35], [5.1, 1.6]], y: 4.93 }); // the corner behind the end of the south wall
}
const GARDEN: P2[] = [[4.5, -20.4], [11.3, -11.7], [10.15, -10.85], [13.45, -6.75], [10.6, -4.6], [9.1, -3.9], [2.4, -0.6], [0.05, 0.2]];
const LAWNS: readonly P2[][] = [
  [[4.35, -18.2], [9.3, -12.9], [7, -12], [2.95, -9], [2.6, -9.6]],
  [[8.1, -11.3], [3.7, -8.1], [3.1, -6.9], [3, -5.7], [3.4, -3.9], [4.3, -2.4], [5.1, -2.4], [8.1, -4.4], [8.7, -6.4], [8.2, -8.6]],
];
const TOP: P2[] = [[-0.3, 0.25], [-0.1, 0.25], [2.4, -0.5], [2.6, 0.45], [3.6, 1.4], [8.4, 6.4], [13.2, 13.2], [16.4, 15.1], [-0.63, 8.75]];
/** the lane from the head of the stairs to the south-east, and the piece of it along the back of the press: [left, right, height] */
const LANE: readonly (readonly [P2, P2, number])[] = [[[2.3, 0.45], [5.2, 1.6], 4.95], [[3.6, 1.4], [5.4, 2.4], 5.2], [[6.4, 5.1], [7.7, 4.2], 5.7], [[9.4, 8.3], [10.4, 7.2], 6.45], [[12.6, 12.3], [14.3, 11.2], 6.8], [[15.4, 14.6], [17.6, 13.2], 7.1]];
const BEHIND: readonly (readonly [P2, P2, number])[] = [[[4.9, 1.05], [5.4, 2.3], 5.3], [[10.1, -2.2], [12.7, -1.4], 5.55], [[11.6, -3.3], [13.9, -2.9], 5.6], [[14.0, -6.5], [17.2, -6.9], 6.05], [[20.6, -12], [22.2, -10.5], 6.1]];
const LAWN: P2[] = [[5.4, 2.4], [12.7, -1.4], [17.2, -6.9], [22.2, -10.5], [23.4, 4], [20.5, 13.2], [17.6, 13.2], [14.3, 11.2], [10.4, 7.2], [7.7, 4.2]];
const LAWN_Y = 7.75;
const strip = (rows: typeof LANE): GardenFloor[] => rows.slice(1).map(([a, b, y], i) => { const [c, d, h] = rows[i]; return { ring: [c, d, b, a], y: (y + h) / 2 }; });
/** Everything one walks on, for solids.ts. */
export const GARDEN_FLOORS: readonly GardenFloor[] = [{ ring: GARDEN, y: 0 }, ...treads, { ring: TOP, y: ROOF }, ...strip(LANE), ...strip(BEHIND), { ring: LAWN, y: LAWN_Y }];

/** A wall's line: `s` along it, `y` up, `d` out to the right of the way from a to b (to the west where it runs south). */
function line(a: P2, b: P2) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, tz = (b[1] - a[1]) / l;
  return { l, out: v3(-tz, 0, tx), way: v3(tx, 0, tz), at: (s: number, y: number, d: number): V3 => v3(a[0] + tx * s - tz * d, y, a[1] + tz * s + tx * d) };
}

export const ilhaGarden: Builder = (kit, _it, ground, detail) => {
  const near = detail === 0, far = detail === 2;
  const foot = (p: P2) => ground(p[0], p[1]) - 0.6;
  const flat = (ring: readonly P2[], y: number, matter: string) => {
    kit.material = matter;
    for (const [i, j, k] of ShapeUtils.triangulateShape(ring.map(([x, z]) => new Vector2(x, z)), [])) kit.tri(v3(ring[i][0], y, ring[i][1]), v3(ring[j][0], y, ring[j][1]), v3(ring[k][0], y, ring[k][1]), UP);
  };
  type Line = ReturnType<typeof line>;
  const panel = (f: Line, s0: number, s1: number, y0: number, y1: number, d: number, back = false) => kit.quad(f.at(s0, y0, d), f.at(s1, y0, d), f.at(s1, y1, d), f.at(s0, y1, d), back ? f.out.clone().negate() : f.out);
  /** a box along the wall, from depth d0 to d1, without its underside unless asked for */
  const block = (f: Line, s0: number, s1: number, y0: number, y1: number, d0: number, d1: number, under = false) => {
    panel(f, s0, s1, y0, y1, Math.max(d0, d1)); panel(f, s0, s1, y0, y1, Math.min(d0, d1), true);
    kit.quad(f.at(s0, y1, d0), f.at(s1, y1, d0), f.at(s1, y1, d1), f.at(s0, y1, d1), UP);
    if (under) kit.quad(f.at(s0, y0, d0), f.at(s1, y0, d0), f.at(s1, y0, d1), f.at(s0, y0, d1), DOWN);
    kit.quad(f.at(s0, y0, d0), f.at(s0, y1, d0), f.at(s0, y1, d1), f.at(s0, y0, d1), f.way.clone().negate()); kit.quad(f.at(s1, y0, d0), f.at(s1, y1, d0), f.at(s1, y1, d1), f.at(s1, y0, d1), f.way);
  };
  /** what goes a hand deep into a face: the wall round it, its cheeks, what stands in it */
  const cut = (f: Line, s0: number, s1: number, y0: number, y1: number, holes: readonly { s0: number; s1: number; y0: number; y1: number; fill: string }[], wall: string, depth: number) => {
    const xs = [...new Set([s0, s1, ...holes.flatMap((h) => [h.s0, h.s1])])].sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i++) {
      const m = (xs[i] + xs[i + 1]) / 2, own = holes.filter((h) => m > h.s0 && m < h.s1).sort((a, b) => a.y0 - b.y0);
      let y = y0; kit.material = wall;
      for (const h of own) { if (h.y0 > y + 0.01) panel(f, xs[i], xs[i + 1], y, h.y0, 0); y = h.y1; }
      panel(f, xs[i], xs[i + 1], y, y1, 0);
    }
    for (const h of holes) {
      kit.material = wall;
      kit.quad(f.at(h.s0, h.y1, 0), f.at(h.s1, h.y1, 0), f.at(h.s1, h.y1, -depth), f.at(h.s0, h.y1, -depth), DOWN); kit.quad(f.at(h.s0, h.y0, 0), f.at(h.s1, h.y0, 0), f.at(h.s1, h.y0, -depth), f.at(h.s0, h.y0, -depth), UP);
      kit.quad(f.at(h.s0, h.y0, 0), f.at(h.s0, h.y1, 0), f.at(h.s0, h.y1, -depth), f.at(h.s0, h.y0, -depth), f.way); kit.quad(f.at(h.s1, h.y0, 0), f.at(h.s1, h.y1, 0), f.at(h.s1, h.y1, -depth), f.at(h.s1, h.y0, -depth), f.way.clone().negate());
      kit.material = h.fill; panel(f, h.s0, h.s1, h.y0, h.y1, -depth);
    }
  };
  /** A wall between two grounds, its top going from height to height at the corners of its line. */
  const high = (pts: readonly P2[], tops: readonly number[], thick: number, matter: string, base: number | null, cap = 'slabWorn') => {
    const n = pts.length, side = (i: number, d: number): P2 => { // mitred at the corners
      const p = pts[Math.max(0, i - 1)], q = pts[i], r = pts[Math.min(n - 1, i + 1)], a = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, b = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1;
      let nx = -((q[1] - p[1]) / a + (r[1] - q[1]) / b), nz = (q[0] - p[0]) / a + (r[0] - q[0]) / b; const m = Math.hypot(nx, nz); nx /= m; nz /= m;
      return [q[0] + nx * d, q[1] + nz * d];
    };
    for (let i = 0; i + 1 < n; i++) {
      const [a, b, c, d] = [side(i, thick / 2), side(i + 1, thick / 2), side(i + 1, -thick / 2), side(i, -thick / 2)], f = line(pts[i], pts[i + 1]), low = (p: P2) => base ?? foot(p), q = (p: P2, y: number) => v3(p[0], y, p[1]);
      kit.material = matter;
      kit.quad(q(a, low(a)), q(b, low(b)), q(b, tops[i + 1]), q(a, tops[i]), f.out); kit.quad(q(d, low(d)), q(c, low(c)), q(c, tops[i + 1]), q(d, tops[i]), f.out.clone().negate());
      if (i === 0) kit.quad(q(a, low(a)), q(d, low(d)), q(d, tops[0]), q(a, tops[0]), f.way.clone().negate());
      if (i + 2 === n) kit.quad(q(b, low(b)), q(c, low(c)), q(c, tops[n - 1]), q(b, tops[n - 1]), f.way);
      kit.material = cap; kit.quad(q(a, tops[i]), q(b, tops[i + 1]), q(c, tops[i + 1]), q(d, tops[i]), UP);
    }
  };

  // the white wall to the street: its door in a frame of stone at the upper end, a weathered coping all along
  const w = line(W0, W1), thick = 0.6, frame = [w.l - 2, w.l - 0.4] as const, door = [frame[0] + 0.34, frame[1] - 0.32] as const, sill = Math.min(-1.05, ground(...at2(w.at((door[0] + door[1]) / 2, 0, 0.5))) + 0.06);
  const base = Math.min(foot(W0), foot(W1), foot([1.9, -10]));
  if (far) { kit.material = 'white'; block(w, 0, w.l, base, COPING, -thick, 0); }
  else {
    cut(w, 0, w.l, base, 1.13, [{ s0: door[0], s1: door[1], y0: sill, y1: 0.87, fill: 'shutter' }], 'white', 0.24);
    kit.material = 'white'; panel(w, 0, w.l, -0.5, 1.13, -thick, true);
    for (const [s, k] of [[0, -1], [w.l, 1]] as const) kit.quad(w.at(s, base, 0), w.at(s, 1.13, 0), w.at(s, 1.13, -thick), w.at(s, base, -thick), w.way.clone().multiplyScalar(k));
    kit.material = 'stoneOld';
    block(w, 0, w.l, 1.13, COPING, -thick - 0.05, 0.09, true);
    block(w, frame[0], door[0], sill - 0.4, 0.87, 0, 0.035, true); block(w, door[1], frame[1], sill - 0.4, 0.87, 0, 0.035, true); block(w, frame[0] - 0.04, frame[1] + 0.04, 0.87, 1.13, 0, 0.05, true); block(w, door[0] - 0.02, door[1] + 0.02, sill - 0.4, sill, -0.24, 0.05);
    if (near) { // the boards of the door, its little window behind bars
      const m = (door[0] + door[1]) / 2, half = (door[1] - door[0]) / 2, d = -0.24;
      kit.material = 'shutter'; for (const [y0, y1] of [[sill + 0.12, sill + 0.95], [sill + 1.05, 0.78]] as const) if (y1 - y0 > 0.3) block(w, m - half + 0.1, m + half - 0.1, y0, y1, d, d + 0.03, true);
      kit.material = 'iron'; panel(w, m - 0.17, m + 0.17, 0.18, 0.62, d + 0.04);
    }
  }
  // the garden: a walk of slabs round two lawns, stepping stones across the greater one
  flat(GARDEN, 0, 'slabPale');
  if (!far) for (const l of LAWNS) flat(l, 0.03, 'lawn');
  if (near) for (let i = 0; i < 7; i++) for (const k of [0, 1]) { const x = 7.25 + k * 0.62 + i * 0.13, z = -10.1 + i * 0.68; flat([[x, z], [x + 0.52, z - 0.06], [x + 0.58, z + 0.5], [x + 0.04, z + 0.54]], 0.05, 'slabPale'); }

  // the stairs between their walls
  for (const t of far ? treads.filter((q) => q.ring.length > 4) : treads) {
    flat(t.ring, t.y, 'stoneOld');
    const n = t.ring.length, cx = t.ring.reduce((s, p) => s + p[0], 0) / n, cz = t.ring.reduce((s, p) => s + p[1], 0) / n;
    t.ring.forEach((p, i) => { const q = t.ring[(i + 1) % n], drop = far ? t.y + 0.8 : n === 4 && i % 2 ? 0.25 : 0.6; if (!far && n === 4 && i === 1) return; kit.material = 'stoneOld'; kit.quad(v3(p[0], t.y - drop, p[1]), v3(q[0], t.y - drop, q[1]), v3(q[0], t.y, q[1]), v3(p[0], t.y, p[1]), v3((p[0] + q[0]) / 2 - cx, 0, (p[1] + q[1]) / 2 - cz)); });
  }
  const rest = -0.8;
  high([[8.35, -5.25], [9, -3.95]], [0.75, 2.1], 0.22, 'limeWarm', rest); high([[9.85, -6.05], [10.75, -4.55]], [0.75, 2.1], 0.22, 'limeWarm', rest);
  high([[...NORTH[0]], [7.4, -3], [6.5, -2.55], [4.2, -1.4], [3.4, -1], NORTH[1], NORTH[2]], [2.3, 3.7, 4.0, 4.75, 5.3, 5.4, 5.05], 0.3, 'limeWarm', rest);
  high(SOUTH, [6.9, 6.9, 6.7, 6.6, 6.35], 0.32, 'limeWarm', rest);
  if (!far) { // the small window over the wall of the garden, dark behind its frame
    const n = line([6.5, -2.55], NORTH[1]), y0 = COPING + 0.15, d = 0.17, s = 3.19; kit.material = 'white'; block(n, s - 0.42, s + 0.42, y0 - 0.12, y0 + 1.08, 0.1, d, true); kit.material = 'dark'; panel(n, s - 0.27, s + 0.27, y0, y0 + 0.94, d + 0.012);
  }
  // the end of that wall in the street, limed white
  kit.material = 'white'; { const y = foot([-0.8, 0.2]); block(line([-0.31, 0.12], [-0.33, 0.5]), 0, 0.38, y, 5.05, -0.5, 0.02); }

  // the low block: its front of slabs in bond, slits for air under the roof, two grilles, the door at the upper end
  const f = line(B0, B1), low = Math.min(foot([-1.2, 0.6]), foot([-1.4, 8.6])), dy = Math.min(1.1, Math.max(ground(-1.3, 7.8), low + 0.65)), D0 = 7.02, D1 = Math.min(f.l - 0.1, 7.98);
  const slits = [5.2, 6.52].flatMap((s) => Array.from({ length: 5 }, (_, i) => ({ s0: s + i * 0.22, s1: s + i * 0.22 + 0.11, y0: 3.32, y1: 3.86, fill: 'dark' }))).filter((h) => h.s1 < f.l - 0.1);
  if (far) { kit.material = 'slabHoney'; panel(f, 0, f.l, low, RIM, 0); }
  else {
    cut(f, 0, f.l, low, RIM - 0.12, [...(near ? slits : []), { s0: 4.2, s1: 4.5, y0: 0.7, y1: 1.24, fill: 'iron' }, { s0: 4.7, s1: 5, y0: 0.7, y1: 1.24, fill: 'iron' }, { s0: D0, s1: D1, y0: dy, y1: 2.3, fill: 'iron' }], 'slabHoney', 0.14);
    kit.material = 'slabWorn'; block(f, 0, f.l, RIM - 0.12, RIM, -0.3, 0.06, true);
    if (near) {
      kit.material = 'jamb'; const row = 0.58, clear = (s0: number, s1: number, y0: number, y1: number) => ![[5.15, 7.6, 3.27, 3.91], [4.15, 5.05, 0.65, 1.29], [D0 - 0.03, D1 + 0.03, dy, 2.33]].some(([a, b, c, d]) => s1 > a && s0 < b && y1 > c && y0 < d);
      const joint = (s0: number, s1: number, y0: number, y1: number) => { if (clear(s0, s1, y0, y1)) panel(f, s0, s1, y0, y1, 0.006); };
      for (let y = RIM - 0.12 - row, k = 0; y > low + 0.5; y -= row, k++) {
        for (let s = 0; s < f.l - 0.01; s += 0.575) joint(s, Math.min(f.l, s + 0.575), y - 0.006, y + 0.006);
        for (let s = (k % 2 ? 1.15 : 0.575); s < f.l - 0.2; s += 1.15) joint(s - 0.006, s + 0.006, y, y + row);
      }
      kit.material = 'iron'; for (const s of [4.2, 4.7]) for (let y = 0.76; y < 1.22; y += 0.09) block(f, s, s + 0.3, y, y + 0.03, -0.14, -0.05);
    }
  }
  flat(TOP, ROOF, 'concrete');
  kit.material = 'concrete'; panel(f, 0, f.l, ROOF, RIM - (far ? 0 : 0.12), -0.3, true); if (far) { kit.quad(f.at(0, RIM, 0), f.at(f.l, RIM, 0), f.at(f.l, RIM, -0.3), f.at(0, RIM, -0.3), UP); }

  // the lane above, the wall that holds the lawn over it, the hedge along the roof
  const way = (rows: typeof LANE, matter: string) => rows.slice(1).forEach(([a, b, y], i) => {
    const [c, d, h] = rows[i]; kit.material = matter; kit.quad(v3(c[0], h, c[1]), v3(d[0], h, d[1]), v3(b[0], y, b[1]), v3(a[0], y, a[1]), UP);
    const m = [(a[0] + b[0] + c[0] + d[0]) / 4, (a[1] + b[1] + c[1] + d[1]) / 4]; kit.material = 'limeWarm';
    for (const [p, q, u, v] of [[c, a, h, y], [d, b, h, y]] as const) kit.quad(v3(p[0], Math.min(foot(p), u - 0.2), p[1]), v3(q[0], Math.min(foot(q), v - 0.2), q[1]), v3(q[0], v, q[1]), v3(p[0], u, p[1]), v3((p[0] + q[0]) / 2 - m[0], 0, (p[1] + q[1]) / 2 - m[1]));
  });
  way(LANE, 'slabWorn'); way(BEHIND, 'slabWorn');
  { const [a, b, y] = BEHIND[BEHIND.length - 1]; kit.material = 'limeWarm'; kit.quad(v3(a[0], Math.min(foot(a), y - 0.2), a[1]), v3(b[0], Math.min(foot(b), y - 0.2), b[1]), v3(b[0], y, b[1]), v3(a[0], y, a[1]), v3(0.7, 0, -0.7)); }
  flat(LAWN, LAWN_Y, 'lawn');
  high([...LANE_WALL].reverse(), LANE_WALL.map(() => LAWN_Y - 0.02), 0.34, 'limeWarm', null);
  LAWN.forEach((p, i) => { const q = LAWN[(i + 1) % LAWN.length]; if (i < 3) return; const lo = (r: P2) => Math.min(foot(r), LAWN_Y - 0.3); kit.material = i < 6 ? 'earth' : 'limeWarm'; kit.quad(v3(p[0], lo(p), p[1]), v3(q[0], lo(q), q[1]), v3(q[0], LAWN_Y, q[1]), v3(p[0], LAWN_Y, p[1]), v3((p[0] + q[0]) / 2 - 15, 0, (p[1] + q[1]) / 2 - 2)); });
  hedge(kit, [[1.9, 1], [3.4, 2.1], [6, 5.1], [9.1, 8.4], [12.3, 12.5], [14.6, 14.2]], ROOF - 0.05, 1.45, detail);
};
const at2 = (p: V3): P2 => [p.x, p.z];

/** A clipped hedge along a line: straight sides, its top a little narrower. */
function hedge(kit: MeshKit, pts: readonly P2[], y: number, high: number, detail: Detail) {
  kit.material = 'hedge';
  for (let i = 0; i + 1 < pts.length; i++) {
    const f = line(pts[i], pts[i + 1]), h = 0.5, k = detail === 2 ? h : 0.38, s0 = i ? -0.12 : 0, s1 = f.l + (i + 2 < pts.length ? 0.12 : 0), t = y + high;
    for (const s of [1, -1]) kit.quad(f.at(s0, y, s * h), f.at(s1, y, s * h), f.at(s1, t, s * k), f.at(s0, t, s * k), f.out.clone().multiplyScalar(s));
    kit.quad(f.at(s0, t, -k), f.at(s1, t, -k), f.at(s1, t, k), f.at(s0, t, k), UP);
    for (const [s, w] of [[s0, -1], [s1, 1]] as const) kit.quad(f.at(s, y, -h), f.at(s, y, h), f.at(s, t, k), f.at(s, t, -k), f.way.clone().multiplyScalar(w));
  }
}
export const ILHA_GARDEN_KINDS = { ilhaGarden };
