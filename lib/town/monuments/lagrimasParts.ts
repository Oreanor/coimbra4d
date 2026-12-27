import { facade, turned, UP, DOWN, v3, type Facade, type MeshKit } from './medievalKit.ts';
import type { Hole } from './medievalParts.ts';
import type { Detail, Ground } from './modernParts.ts';

// What the buildings of the Quinta das Lágrimas share: joinery in the windows, turned balustrades, bosses of carved stone, chimneys, arcades one can walk behind, single flights of steps.

export type P3 = readonly [number, number, number];

/** White joinery before a pane: a frame, a light over a bar, two leaves with their panes. Under an arch its uprights go up to the height of the crown: what is over the arch hides behind the wall. */
export function sash(f: Facade, o: Hole, detail: Detail, d = -0.26, foot = 0.45) {
  if (detail) return;
  const { panel } = f, t = o.spring + o.rise, tall = t - o.y0, bar = tall > 2.6 ? o.spring - 0.62 : 0, l = o.u - o.half, r = o.u + o.half, up = bar || o.spring, low = tall > 2.6 ? o.y0 + foot : o.y0 + 0.06;
  f.kit.material = 'white';
  panel(l, l + 0.07, o.y0, t, d); panel(r - 0.07, r, o.y0, t, d); panel(o.u - 0.055, o.u + 0.055, o.y0, bar || t, d); panel(l, r, o.y0, low, d);
  if (!o.rise) panel(l, r, t - 0.07, t, d); if (bar) panel(l, r, bar - 0.05, bar + 0.05, d);
  for (let k = 1, n = tall > 2.6 ? 3 : 2; k < n; k++) { const y = low + (up - low) * k / n; panel(l, r, y - 0.02, y + 0.02, d); }
}
/** A block with its back closed too. */
export function slab(f: Facade, u0: number, u1: number, y0: number, y1: number, d0: number, d1: number) { f.block(u0, u1, y0, y1, d0, d1); f.kit.quad(f.at(u0, y0, d0), f.at(u1, y0, d0), f.at(u1, y1, d0), f.at(u0, y1, d0), f.out.clone().negate()); }
/** A round boss on a face: a scroll's eye, a rosette. */
export function boss(f: Facade, u: number, y: number, r: number, d: number, n = 8, from = 0) {
  const p = (k: number, q: number) => f.at(u + Math.cos(k / n * Math.PI * 2) * r, y + Math.sin(k / n * Math.PI * 2) * r, q);
  f.kit.fan(Array.from({ length: n }, (_, k) => p(k, d)), f.out);
  for (let k = 0; k < n; k++) f.kit.quad(p(k, from), p(k + 1, from), p(k + 1, d), p(k, d), p(k, 0).add(p(k + 1, 0)).multiplyScalar(0.5).sub(f.at(u, y, 0)));
}

/** A stone balustrade along a line of points at its foot: turned balusters, a coping, posts where told. `fine`: seen from near by. */
export function balustrade(kit: MeshKit, line: readonly P3[], h: number, detail: Detail, o: { fine?: boolean; posts?: readonly number[]; step?: number; m?: string } = {}) {
  const { fine = false, posts = [0, line.length - 1], step = 0.3, m = 'stoneOld' } = o, at = (p: P3, y = 0) => v3(p[0], p[1] + y, p[2]);
  kit.material = m;
  for (let i = 0; i + 1 < line.length; i++) {
    const [p, q] = [line[i], line[i + 1]], len = Math.hypot(q[0] - p[0], q[2] - p[2]), side = v3(q[2] - p[2], 0, p[0] - q[0]);
    if (detail) {
      for (const s of [-1, 1]) kit.quad(at(p), at(q), at(q, h * (detail === 1 ? 0.62 : 1)), at(p, h * (detail === 1 ? 0.62 : 1)), side.clone().multiplyScalar(s));
      if (detail === 1) kit.beam(at(p, h - 0.08), at(q, h - 0.08), 0.28, 0.16, UP, [true, true]);
      continue;
    }
    kit.beam(at(p, h - 0.08), at(q, h - 0.08), 0.28, 0.16, UP, [true, true]); kit.beam(at(p, 0.07), at(q, 0.07), 0.24, 0.14, UP, [true, true]);
    const n = Math.max(1, Math.round(len / step)), H = h - 0.3, slope = Math.abs(q[1] - p[1]) > 0.02 ? 0.05 : 0;
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n, y = p[1] + (q[1] - p[1]) * t + 0.14;
      turned(kit, p[0] + (q[0] - p[0]) * t, p[2] + (q[2] - p[2]) * t, fine ? [[0.06, y - slope], [0.05, y + H * 0.16], [0.095, y + H * 0.38], [0.04, y + H * 0.74], [0.07, y + H + slope]] : [[0.045, y - slope], [0.09, y + H * 0.36], [0.05, y + H + slope]], fine ? 6 : 4, Math.PI / 4);
    }
  }
  if (detail < 2) for (const i of posts) { const [x, y, z] = line[i]; kit.box(x, z, y - 0.05, y + h + 0.03, 0.2, 0.2); if (!detail) kit.box(x, z, y + h + 0.03, y + h + 0.1, 0.24, 0.24); }
}

/** A tall white chimney with an open head under a stone cap. */
export function stack(kit: MeshKit, x: number, z: number, y0: number, y1: number, detail: Detail) {
  if (detail === 2) return;
  kit.material = 'white'; kit.box(x, z, y0, y1 - 0.75, 0.27, 0.27);
  if (detail) { kit.box(x, z, y1 - 0.75, y1, 0.33, 0.33); return; }
  kit.material = 'stoneOld'; kit.box(x, z, y1 - 0.75, y1 - 0.66, 0.36, 0.36); kit.box(x, z, y1 - 0.24, y1 - 0.14, 0.42, 0.42); turned(kit, x, z, [[0.4, y1 - 0.14], [0.16, y1 + 0.02], [0, y1 + 0.12]], 6);
  kit.material = 'white'; turned(kit, x, z, [[0.29, y1 - 0.66], [0.29, y1 - 0.24]], 6);
  kit.material = 'dark'; for (let k = 0; k < 6; k++) { const a = (k + 0.5) * Math.PI / 3; facade(kit, x + Math.cos(a) * 0.253, z + Math.sin(a) * 0.253, Math.cos(a), Math.sin(a)).panel(-0.06, 0.06, y1 - 0.6, y1 - 0.3, 0.01); }
}

/** An arcade one can walk behind: arches cut in a wall half a metre thick, its ceiling, its floor `deep` metres back. */
export function walk(f: Facade, half: number, foot: number, top: number, arches: Hole[], deep: number, wall: string, detail: Detail) {
  const { kit, at } = f; kit.material = wall;
  if (detail) { f.panel(-half, half, foot, top, 0); kit.material = 'dark'; for (const o of arches) f.fill(o, 0.05, detail === 1 ? 4 : 2); return; }
  f.wall(-half, half, foot, top, arches, 10, { depth: 0.5, reveal: wall }); kit.material = wall; kit.quad(at(-half, top - 0.05, -0.5), at(half, top - 0.05, -0.5), at(half, top - 0.05, -deep), at(-half, top - 0.05, -deep), DOWN);
  kit.material = 'paving'; kit.quad(at(-half, 0.05, 0.02), at(half, 0.05, 0.02), at(half, 0.05, -deep), at(-half, 0.05, -deep), UP);
  kit.material = 'stone'; for (const o of arches) for (const s of [-1, 1]) { const a = o.u + s * o.half, b = o.u + s * (o.half + 0.16); f.block(Math.min(a, b), Math.max(a, b), o.spring - 0.12, o.spring, 0, 0.06); }
}

/** One straight flight down from a landing's edge at (x, z) the way (dx, dz) shows, with a solid stone rail on both sides. */
export function flight(kit: MeshKit, x: number, z: number, dx: number, dz: number, top: number, half: number, ground: Ground, detail: Detail) {
  if (detail === 2) return;
  const run = 0.3, rise = 0.17; let n = 1; while (n < 40 && top - n * rise > ground(x + dx * n * run, z + dz * n * run) + 0.04) n++;
  const f = facade(kit, x, z, dx, dz), k = detail ? 4 : 1, end = (n - 1) * run, last = top - (n - 1) * rise, low = ground(x + dx * end, z + dz * end) - 0.5, way = (s: number) => f.at(s, 0, 0).sub(f.at(0, 0, 0));
  kit.material = 'stoneOld'; for (let i = 1; i < n; i += k) f.block(-half, half, low, top - i * rise, (i - 1) * run, Math.min(end, (i - 1 + k) * run));
  for (const s of [-1, 1]) {
    for (const [e, w] of [[half, -s], [half + 0.2, s]]) kit.quad(f.at(s * e, low, 0), f.at(s * e, low, end), f.at(s * e, last + 0.85, end), f.at(s * e, top + 0.85, 0), way(w));
    kit.quad(f.at(s * half, low, end), f.at(s * (half + 0.2), low, end), f.at(s * (half + 0.2), last + 0.85, end), f.at(s * half, last + 0.85, end), f.out);
    kit.beam(f.at(s * (half + 0.1), top + 0.88, 0), f.at(s * (half + 0.1), last + 0.88, end), 0.3, 0.12, UP, [true, true]);
  }
}
