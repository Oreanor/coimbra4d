import type { Detail } from './build.ts';
import type { House } from './city.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';

// Rua Ferreira Borges, east side, 2026: the top floor of three houses stands back
// behind a strip of tiles (LiDAR 2024, orthophoto 2024, street view 04.2014).
// The roof planes are in scripts/town/trace/ferreira-borges.mjs; here only the
// wall of the gallery that closes the step between them. Its joinery is simplified.
type Plane = readonly [number, number, number];
type Gallery = { back: number; low: Plane; high: Plane; lights: number; wall: string; frame: string; rail?: 'iron' | 'white'; out: number; under: string };
const GALLERIES: Record<number, Gallery> = {
  // 2841: glazed from end to end
  923752252: { back: 1.25, low: [.5408, .1091, 42.249], high: [.4408, .0613, 44.618], lights: 8, wall: 'white', frame: 'white', out: .3, under: 'white' },
  // 4663: low, behind a balustrade
  697140260: { back: 1.35, low: [.2, .03, 41.75], high: [.3543, .0956, 42.8], lights: 3, wall: 'white', frame: 'white', rail: 'white', out: .3, under: 'white' },
  // 3313: behind a rail, under a dark overhang
  630795133: { back: .85, low: [.2882, .0607, 41.577], high: [.2831, .0597, 43.151], lights: 4, wall: 'plaster', frame: 'white', rail: 'iron', out: .5, under: 'timberDark' },
};
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);

export function borgesGallery(kit: MeshKit, h: House, detail: Detail) {
  const g = GALLERIES[h.seed], ring = h.outline, planes = h.lidar?.compound?.slopes;
  // only on the roof it was measured with
  if (!g || !ring || h.front || h.streetWalls || !planes?.some(p => p.every((v, i) => v === g.low[i]))) return;
  const saved = kit.material, [a, b] = ring, l = Math.hypot(b[0] - a[0], b[1] - a[1]), half = l / 2 - .01;
  let f = facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[1] - a[1]) / l, -(b[0] - a[0]) / l);
  if (f.out.x > 0) f = facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -f.out.x, -f.out.z);
  const on = ([x, z, y]: Plane, u: number, d: number) => { const p = f.at(u, 0, d); return y + x * (p.x - a[0]) + z * (p.z - a[1]); };
  const d = .12 - g.back, foot = (u: number) => on(g.low, u, d) - .05, head = (u: number) => on(g.high, u, d) - .02;
  kit.material = g.wall;
  // the side walls are not square to the front: where they stand at a depth behind it
  const n = ring.length, along = (p: readonly number[], x: number) => { const o = f.at(0, 0, 0), e = f.at(1, 0, 0), q = [f.at(0, 0, 1).x - o.x, f.at(0, 0, 1).z - o.z]; return x ? (p[0] - o.x) * q[0] + (p[1] - o.z) * q[1] : (p[0] - o.x) * (e.x - o.x) + (p[1] - o.z) * (e.z - o.z); };
  const sides = [[a, ring[n - 1]], [b, ring[2]]].map(([p, q]) => [along(p, 0), along(p, 1), along(q, 0), along(q, 1)] as const).sort((p, q) => p[0] - q[0]);
  const side = (s: number, t: number) => { const [u0, d0, u1, d1] = sides[s < 0 ? 0 : 1]; return u0 + (u1 - u0) * (t - d0) / (d1 - d0) - s * .01; };
  const west = side(-1, d), east = side(1, d);
  const wall = [f.at(west, foot(west), d), f.at(east, foot(east), d), f.at(east, head(east), d), f.at(west, head(west), d)] as const;
  kit.quad(...wall, f.out); kit.quad(...wall, f.out.clone().negate());
  // returns at both ends close the slot in front of the step of the roof
  const inner = -g.back - .2;
  for (const s of [-1, 1]) {
    const u = side(s, d), v = side(s, inner), p = [f.at(u, foot(u), d), f.at(v, on(g.low, v, inner) - .05, inner), f.at(v, on(g.high, v, inner) - .02, inner), f.at(u, head(u), d)] as const;
    const out = f.at(s, 0, 0).sub(f.at(0, 0, 0));
    kit.quad(...p, out); kit.quad(...p, out.clone().negate());
  }
  // the tiles run out over the gallery, in the plane of the roof behind
  const lip = (s: number, k: number) => { const t = d + k * g.out, u = side(s, t); return f.at(u, on(g.high, u, t) - .02, t); };
  const raise = (p: ReturnType<typeof lip>, y: number) => p.clone().addScaledVector(UP, y);
  kit.material = 'tile'; kit.quad(raise(lip(-1, -1), .06), raise(lip(1, -1), .06), raise(lip(1, 1), .06), raise(lip(-1, 1), .06), UP);
  kit.material = g.under; kit.quad(lip(-1, -1), lip(1, -1), lip(1, 1), lip(-1, 1), DOWN);
  kit.quad(raise(lip(-1, 1), 0), raise(lip(1, 1), 0), raise(lip(1, 1), .06), raise(lip(-1, 1), .06), f.out);
  if (detail === 2) { kit.material = saved; return; }
  const step = (2 * half - .3) / g.lights, wide = g.lights > 4 ? step / 2 - .035 : Math.min(.62, step / 2 - .2);
  for (let i = 0; i < g.lights; i++) {
    const u = (west + east) / 2 - half + .15 + step * (i + .5), y0 = Math.max(foot(u - wide), foot(u + wide)) + (g.lights > 4 ? .55 : .3), y1 = Math.min(head(u - wide), head(u + wide)) - .2;
    if (y1 - y0 < .4) continue;
    kit.material = g.frame; f.panel(u - wide - .05, u + wide + .05, y0 - .05, y1 + .05, d + .02);
    kit.material = 'glass'; f.panel(u - wide, u + wide, y0, y1, d + .03);
    if (detail) continue;
    kit.material = g.frame;
    f.block(u - .025, u + .025, y0, y1, d + .02, d + .06);
    const bar = y0 + (y1 - y0) * .68; f.block(u - wide, u + wide, bar - .02, bar + .02, d + .02, d + .055);
  }
  if (g.rail) {
    // it stands on the strip of tiles, a little behind the front
    const r = -.28, n = Math.round(2 * half / (detail ? 1.2 : .2)), high = .78;
    kit.material = g.rail === 'iron' ? 'iron' : 'white';
    const w = g.rail === 'iron' ? .014 : .045, rail = Math.max(on(g.low, -half, r), on(g.low, half, r)) + high;
    f.block(-half, half, rail - .05, rail, r - .035, r + .035);
    for (let i = 0; i <= n; i++) { const u = -half + w + (2 * half - 2 * w) * i / n; f.block(u - w, u + w, on(g.low, u, r) - .03, rail - .05, r - w, r + w); }
  }
  kit.material = saved;
}
