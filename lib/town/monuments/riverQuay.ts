import type { Builder } from '../build.ts';
import type { P } from '../city.ts';
import type { GroundCut } from '../groundCut.ts';
import { facade, rail, v3, type Facade } from './modernParts.ts';

// The river wall of the right bank as it stands today, from below the bridge of Santa Clara to the end of the park, ticket 1083: the old
// wall of stone, the landing with its two flights, the corner behind it, the wall of concrete along the park with a strip of green before it.
// Line and heights: laser survey of DGT 2024 (half a metre). Looks: a flight of 2026 (YeG-fXj0oyE, frames 0025, 0076, 0177). The works on
// this bank were handed over to the builders in August 2020; that the new wall stands since 2021 is a guess.
// Dossier: sites/coimbra-timeline/dossiers/today/avenida-emidio-navarro/quay-1083.md
//
// All figures are metres from the forum, x east, z south, and heights over the sea; the builder takes its own place off them.

/** x, z, the top of the wall there, the ground eleven metres behind it. */
export type Station = readonly [number, number, number, number];
export const TOWN: readonly Station[] = [
  [-501.3, 142.1, 21.95, 21.45], [-484, 158.5, 22.15, 21.55], [-460, 177, 22.3, 21.8], [-440, 197.6, 22.5, 22.1], [-419, 214.3, 22.75, 22.7], [-408.9, 222.7, 22.85, 23],
  [-387.6, 238.9, 23.2, 23.5], [-368, 253, 23.35, 24.3], [-337, 277.5, 23.15, 24.15], [-325.6, 289.3, 23, 23.5], [-315.2, 298, 22.9, 23.3], [-304.5, 307.5, 22.8, 23.3],
  [-294, 311.6, 22.75, 23.1], [-283, 322, 22.65, 22.8], [-258.2, 350.8, 22.35, 22.3], [-249.5, 365.7, 22.12, 22.17],
];
/** Between these two the wall runs under the bridge: no walk is drawn behind it. */
export const BRIDGE = 7;
/** The old wall steps out to the river once more and ends in a pier. */
export const CORNER: readonly Station[] = [[-249.5, 365.7, 22.12, 22.17], [-252.3, 369.3, 22.1, 22.15], [-247.3, 378.5, 22.02, 22.1]];
export const PARK: readonly Station[] = [[-247.3, 378.5, 22.02, 22.1], [-217.9, 431, 21.9, 21.95], [-182.4, 497.7, 21.85, 21.9], [-155.7, 547.4, 21.68, 21.74], [-134.4, 588, 21.66, 21.7], [-118.6, 617.6, 21.83, 21.8], [-108.3, 637, 21.75, 21.7]];
/** The recess for the boats in the wall of the park: how far along it from its beginning, m. */
export const DOCK = { from: 117, to: 128, deep: 3, beam: 0.7, slab: 18.75, out: 5 } as const;
/** The landing: metres along the river from its middle (up the river), then out from the quay. Each length has one top, or goes from one to the next in steps. */
export const LANDING = {
  at: [-273, 338.5] as P, along: [0.652, 0.758] as P, back: -3.3, front: 2.9, top: 22.55,
  half: [[2.7, 6.5, 22.55, 21.2, 8], [6.5, 8.7, 21.2, 21.2, 0], [8.7, 10.9, 21.2, 20, 7], [10.9, 13.3, 20, 20, 0], [13.3, 17.3, 20, 18.5, 9], [17.3, 19, 18.5, 18.5, 0]] as readonly (readonly [number, number, number, number, number])[],
} as const;
const BED = 15, /** the land goes this far before the wall, and a flat bed takes its place, just under the river */ BEFORE = 14, SHALLOW = 17.9, STRIP = 11, EARTH = 16.5, COPING = 0.32, FROM = 2021, UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** To the right hand of the way from a to b, looking down on the map: the river. */
const right = (a: readonly number[], b: readonly number[]): P => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
/** The line moved `d` metres out to the river; at a bend both lengths share the corner. */
export const moved = (line: readonly Station[], i: number, d: number): P => {
  const n = [i, i + 1].filter((k) => k > 0 && k < line.length).map((k) => right(line[k - 1], line[k])), x = n.reduce((s, q) => s + q[0], 0) / n.length, z = n.reduce((s, q) => s + q[1], 0) / n.length, l = Math.max(0.35, x * x + z * z);
  return [line[i][0] + x * d / l, line[i][1] + z * d / l];
};
const landing = (u: number, v: number): P => { const { at, along: [a, b] } = LANDING; return [at[0] + a * u - b * v, at[1] + b * u + a * v]; };

/** The straight lengths of the wall, from one station to another; how far behind it the land may go too (under the walk, but not by the bridge), and how far before its beginning. */
const LENGTHS: readonly (readonly [readonly Station[], number, number, number, number])[] = [
  [TOWN, 0, 3, 4, 0], [TOWN, 3, 7, 4, 1], [TOWN, 7, 8, 0.4, 0], [TOWN, 8, 11, 4, 0], [TOWN, 11, 15, 7, 1], [PARK, 0, PARK.length - 1, 4, 14],
];
/** The wide mesh of the land makes a slope of ten metres and more of every upright bank: it is left out before the wall and under the landing. */
export const riverQuayCuts: GroundCut[] = LENGTHS.map(([line, i, k, behind, early]) => {
  const [a, b] = [line[i], line[k]], n = right(a, b), more = behind > 1 ? 1 : 0, p = (q: Station, u: number, d: number): P => [q[0] + n[1] * u + n[0] * d, q[1] - n[0] * u + n[1] * d];
  return { from: FROM, to: Infinity, above: -1e4, ring: [p(a, -early, -behind), p(b, more, -behind), p(b, more, BEFORE), p(a, -early, BEFORE)] };
});

export const riverQuay: Builder = (kit, it, ground, detail) => {
  const [X, Z] = it.at, F = it.floor ?? 0, at = ([x, z]: readonly number[], h: number) => v3(x - X, h - F, z - Z);
  const quad = (matter: string, a: Parameters<typeof kit.quad>[0], b: Parameters<typeof kit.quad>[0], c: Parameters<typeof kit.quad>[0], d: Parameters<typeof kit.quad>[0], n: P | typeof UP) => { kit.material = matter; kit.quad(a, b, c, d, 'x' in n ? n : v3(n[0], 0, n[1])); };
  const side = (p: readonly number[], q: readonly number[]): [Facade, number] => { const n = right(p, q); return [facade(kit, (p[0] + q[0]) / 2 - X, (p[1] + q[1]) / 2 - Z, n[0], n[1]), Math.hypot(q[0] - p[0], q[1] - p[1]) / 2]; };
  /** An upright wall under a flat coping, its top even with the ground behind. */
  const wall = (line: readonly Station[], face: string, coping: string, o: { rail?: (i: number) => boolean; foot?: number; hole?: readonly [number, number] } = {}) => {
    let run = 0;
    for (let i = 1; i < line.length; i++) {
      const [a, b] = [line[i - 1], line[i]], n = right(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), at0 = run; run += l;
      const p = (k: number, d: number) => moved(line, k, d), low = o.foot ?? BED, cut = o.hole && o.hole[0] < run && o.hole[1] > at0 ? [Math.max(0, o.hole[0] - at0) / l, Math.min(1, (o.hole[1] - at0) / l)] : null;
      const on = (t: number, d: number): P => { const [q, r] = [p(i - 1, d), p(i, d)]; return [mix(q[0], r[0], t), mix(q[1], r[1], t)]; }, top = (t: number) => mix(a[2], b[2], t);
      for (const [t0, t1] of cut ? [[0, cut[0]], [cut[1], 1]] : [[0, 1]]) if (t1 > t0) quad(face, at(on(t0, 0), low), at(on(t1, 0), low), at(on(t1, 0), top(t1) - COPING), at(on(t0, 0), top(t0) - COPING), n);
      if (cut) {
        const [t0, t1] = cut, D = -DOCK.deep, roof = (t: number) => top(t) - DOCK.beam;
        quad(face, at(on(t0, 0), roof(t0)), at(on(t1, 0), roof(t1)), at(on(t1, 0), top(t1) - COPING), at(on(t0, 0), top(t0) - COPING), n);
        quad('dark', at(on(t0, D), low), at(on(t1, D), low), at(on(t1, D), roof(t1)), at(on(t0, D), roof(t0)), n);
        quad('dark', at(on(t0, 0), roof(t0)), at(on(t1, 0), roof(t1)), at(on(t1, D), roof(t1)), at(on(t0, D), roof(t0)), DOWN);
        for (const [t, s] of [[t0, 1], [t1, -1]]) quad(face, at(on(t, 0), low), at(on(t, D), low), at(on(t, D), roof(t)), at(on(t, 0), roof(t)), [n[1] * s, -n[0] * s]);
      }
      quad(coping, at(p(i - 1, 0.08), a[2] - COPING), at(p(i, 0.08), b[2] - COPING), at(p(i, 0.08), b[2]), at(p(i - 1, 0.08), a[2]), n);
      quad(coping, at(p(i - 1, 0.08), a[2]), at(p(i, 0.08), b[2]), at(p(i, -0.6), b[2]), at(p(i - 1, -0.6), a[2]), UP);
      // (by the bridge no walk hides its back)
      if (line === TOWN && i - 1 === BRIDGE) quad(face, at(p(i - 1, -0.6), low), at(p(i, -0.6), low), at(p(i, -0.6), b[2]), at(p(i - 1, -0.6), a[2]), [-n[0], -n[1]]);
      if (detail < 2) quad(coping, at(p(i - 1, 0.08), a[2] - COPING), at(p(i, 0.08), b[2] - COPING), at(p(i, 0), b[2] - COPING), at(p(i - 1, 0), a[2] - COPING), DOWN);
      if (o.rail?.(i) && detail < 2) {
        // (open where one steps onto the landing)
        const [f, half] = side(a, b), { at: c, half: [[free]] } = LANDING, u = ((c[0] - a[0]) * (b[0] - a[0]) + (c[1] - a[1]) * (b[1] - a[1])) / l, near = Math.abs((c[0] - a[0]) * n[0] + (c[1] - a[1]) * n[1]) < 6 && u > free && u < l - free;
        for (const [p0, p1] of near ? [[0, u - free], [u + free, l]] : [[0, l]]) for (let k = 0, m = Math.max(1, Math.round((p1 - p0) / 10)); k < m; k++) { const [q, r] = [mix(p0, p1, k / m), mix(p0, p1, (k + 1) / m)]; rail(f, q - half, r - half, top((q + r) / 2 / l) - F, 0.95, -0.25, 'ironWhite', detail, false); }
      }
      // the slits of the drains, one in some 25 m
      if (face === 'concrete' && detail < 2) for (let d = Math.ceil((at0 - 12) / 25) * 25 + 12; d < run; d += 25) { const t = (d - at0) / l; if (t < 0.01 || t > 0.99 || (cut && t > cut[0] - 0.02 && t < cut[1] + 0.02)) continue; const [q, r] = [on(t - 0.12 / l, 0.015), on(t + 0.12 / l, 0.015)]; quad('dark', at(q, top(t) - 2.2), at(r, top(t) - 2.2), at(r, top(t) - 1), at(q, top(t) - 1), n); }
      // the joints of the cast lengths
      if (face === 'concrete' && detail === 0) { const m = Math.round(l / 6); for (let k = 1; k < m; k++) { const t = k / m; if (cut && t > cut[0] && t < cut[1]) continue; const [q, r] = [on(t - 0.02 / l, 0.012), on(t + 0.02 / l, 0.012)]; quad('stoneDark', at(q, 18), at(r, 18), at(r, top(t) - COPING), at(q, top(t) - COPING), n); } }
    }
  };
  /** What one walks on behind it, over the slope of the mesh; its far edge comes down to the land. */
  const walk = (line: readonly Station[], matter: (i: number) => string, skip = -1) => {
    const far = (i: number) => { const p = moved(line, i, -STRIP), h = line[i][3]; return Math.min(h + 0.3, Math.max(h - 1.5, F + ground(p[0] - X, p[1] - Z) + 0.03)); };
    for (let i = 1; i < line.length; i++) {
      if (i - 1 === skip) continue;
      const [a, b] = [line[i - 1], line[i]], [p, q, r, s] = [moved(line, i - 1, -0.6), moved(line, i, -0.6), moved(line, i, -STRIP), moved(line, i - 1, -STRIP)], n = right(a, b);
      quad(matter(i), at(p, a[2]), at(q, b[2]), at(r, far(i)), at(s, far(i - 1)), UP);
      quad(matter(i), at(s, far(i - 1) - 1.2), at(r, far(i) - 1.2), at(r, far(i)), at(s, far(i - 1)), [-n[0], -n[1]]);
      for (const [open, k, e] of [[i === 1 || i - 2 === skip, i - 1, -1], [i === line.length - 1 || i === skip, i, 1]] as const) if (open) quad(matter(i), at(moved(line, k, 0), BED), at(moved(line, k, -STRIP), BED), at(moved(line, k, -STRIP), far(k)), at(moved(line, k, 0), line[k][2]), [n[1] * e, -n[0] * e]);
    }
  };
  /** Along the park the bare earth goes on behind the walk as far as the lawns, over the lie of the land: the edge of the grass on frame 0177, 16-17 m from the wall. */
  const earth = () => {
    const step = detail ? 30 : 10, y = (p: P) => F + ground(p[0] - X, p[1] - Z) + 0.04;
    for (let i = 1; i < PARK.length - 1; i++) {
      const [a, b] = [PARK[i - 1], PARK[i]], count = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)), rows = [STRIP - 0.1, (STRIP + EARTH) / 2, EARTH].map((d) => [moved(PARK, i - 1, -d), moved(PARK, i, -d)] as const), p = (r: number, k: number): P => [mix(rows[r][0][0], rows[r][1][0], k / count), mix(rows[r][0][1], rows[r][1][1], k / count)];
      for (let k = 0; k < count; k++) for (let r = 1; r < rows.length; r++) { const ring = [p(r - 1, k), p(r - 1, k + 1), p(r, k + 1), p(r, k)]; quad('pathSand', at(ring[0], y(ring[0])), at(ring[1], y(ring[1])), at(ring[2], y(ring[2])), at(ring[3], y(ring[3])), UP); }
    }
  };
  /** The low bank with its bushes at the foot of a wall. */
  const bank = (line: readonly Station[], high: number, out: number) => { for (let i = 1; i < line.length; i++) { const n = right(line[i - 1], line[i]), p = (k: number, d: number, h: number) => at(moved(line, k, d), h); quad('hedge', p(i - 1, 0, high), p(i, 0, high), p(i, out * 0.55, high - 0.45), p(i - 1, out * 0.55, high - 0.45), UP); quad('hedge', p(i - 1, out * 0.55, high - 0.45), p(i, out * 0.55, high - 0.45), p(i, out, 17.2), p(i - 1, out, 17.2), v3(n[0], 1, n[1])); } };

  for (const [line, i, k, , early] of LENGTHS) { const [a, b] = [line[i], line[k]], n = right(a, b), p = (q: Station, u: number, d: number) => at([q[0] + n[1] * u + n[0] * d, q[1] - n[0] * u + n[1] * d], SHALLOW - i * 0.002); quad('bedEarth', p(a, -2 - early, -0.3), p(b, 2, -0.3), p(b, 2, BEFORE + 0.5), p(a, -2 - early, BEFORE + 0.5), UP); }
  const last = TOWN.length - 1;
  wall(TOWN, 'stoneOld', 'stone', { rail: (i) => i > last - 3 });
  wall(CORNER, 'stoneOld', 'stone', { rail: () => true });
  wall(PARK, 'concrete', 'concrete', { hole: [DOCK.from, DOCK.to] });
  walk([...TOWN, ...PARK], (i) => i <= BRIDGE ? 'paving' : 'pathSand', BRIDGE);
  earth();
  // the ground behind the step of the corner
  { const inner = [CORNER[0], CORNER[2]], p = [...CORNER.map((q, k) => at(moved(CORNER, k, -0.1), q[2] - 0.015)), ...[1, 0].map((k) => at(moved(inner, k, -2), inner[k][2] - 0.015))]; kit.material = 'pathSand'; for (let k = 2; k < p.length; k++) kit.tri(p[0], p[k - 1], p[k], UP); }
  { const [p, q] = [PARK.at(-2)!, PARK.at(-1)!], n = right(p, q), r = moved(PARK, PARK.length - 1, -0.6); quad('concrete', at(moved(PARK, PARK.length - 1, 0.08), BED), at(r, BED), at(r, q[2]), at(moved(PARK, PARK.length - 1, 0.08), q[2]), [-n[1], n[0]]); }
  bank([[...landing(19, LANDING.back), 0, 0], [CORNER[0][0], CORNER[0][1], 0, 0]] as readonly Station[], 18.2, 4);
  bank([[...TOWN[last - 3].slice(0, 2), 0, 0], [...landing(-19, LANDING.back), 0, 0]] as unknown as Station[], 18.2, 4);
  bank(CORNER.slice(1), 18.6, 5);
  { const along = (s: number): Station => { let i = 1, t = s; for (;; i++) { const l = Math.hypot(PARK[i][0] - PARK[i - 1][0], PARK[i][1] - PARK[i - 1][1]); if (t <= l || i === PARK.length - 1) return [mix(PARK[i - 1][0], PARK[i][0], t / l), mix(PARK[i - 1][1], PARK[i][1], t / l), 0, 0]; t -= l; } };
    const all = PARK.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - PARK[i][0], q[1] - PARK[i][1]), 0);
    bank([along(0), along(DOCK.from - 1)], 19, 5.5); bank([along(DOCK.to + 1), along(all)], 19, 5.5);
    // the slab the boats lie at
    const line = [along(DOCK.from), along(DOCK.to)], n = right(line[0], line[1]), q = (k: number, d: number, h: number) => at(moved(line, k, d), h), h = DOCK.slab;
    quad('concrete', q(0, 0.8, h), q(1, 0.8, h), q(1, DOCK.out, h), q(0, DOCK.out, h), UP); quad('concrete', q(0, DOCK.out, BED), q(1, DOCK.out, BED), q(1, DOCK.out, h), q(0, DOCK.out, h), n); quad('concrete', q(0, 0.8, BED), q(1, 0.8, BED), q(1, 0.8, h), q(0, 0.8, h), [-n[0], -n[1]]);
    for (const [k, e] of [[0, -1], [1, 1]] as const) quad('concrete', q(k, 0.8, BED), q(k, DOCK.out, BED), q(k, DOCK.out, h), q(k, 0.8, h), [n[1] * e, -n[0] * e]); }

  // two stout piers hold the step of the old wall
  for (const [x, z, h] of CORNER.slice(0, 2)) { const [ax, az] = LANDING.along, p: P = [x - 0.4 * ax, z - 0.4 * az], q: P = [x + 0.4 * ax, z + 0.4 * az]; kit.material = 'stoneOld'; side(p, q)[0].block(-0.4, 0.4, BED - F, h - F + 1, -0.55, 0.25); side(q, p)[0].panel(-0.4, 0.4, BED - F, h - F + 1, 0.55); }

  // ---- the landing: a platform level with the quay, and from it down both ways, by two more platforms, to the water
  const { back, front, top, half, along: [ax, az] } = LANDING, out: P = [-az, ax], L = (u: number, v: number, h: number) => at(landing(u, v), h);
  const block = (u0: number, u1: number, h0: number, h1 = h0) => { quad('stone', L(u0, back, h0), L(u1, back, h1), L(u1, front, h1), L(u0, front, h0), UP); quad('stoneOld', L(u0, front, BED), L(u1, front, BED), L(u1, front, h1), L(u0, front, h0), out); };
  block(-half[0][0], half[0][0], top);
  for (const s of [-1, 1]) {
    for (const [a, b, h, k, m] of half) {
      if (!m || detail === 2) { if (s < 0) block(-b, -a, k, h); else block(a, b, h, k); continue; }
      const count = detail ? Math.ceil(m / 3) : m;
      for (let i = 0; i < count; i++) {
        const [u0, u1] = [mix(a, b, i / count), mix(a, b, (i + 1) / count)], y = mix(h, k, (i + 1) / count), up = mix(h, k, i / count);
        if (s < 0) block(-u1, -u0, y); else block(u0, u1, y);
        quad('stoneDark', L(s * u0, back, y), L(s * u0, front, y), L(s * u0, front, up), L(s * u0, back, up), [ax * s, az * s]);
      }
    }
    const [, end, , low] = half.at(-1)!; quad('stoneOld', L(s * end, back, BED), L(s * end, front, BED), L(s * end, front, low), L(s * end, back, low), [ax * s, az * s]);
  }
  if (detail < 2) {
    const u = half[0][0], [f, l] = side(landing(-u, front), landing(u, front)); rail(f, -l, l, top - F, 0.95, -0.2, 'ironWhite', detail, false);
    // the flight up the river is closed: a rail right across its head
    const [g0, w0] = side(landing(u, front), landing(u, back)); rail(g0, -w0 + 0.3, w0 - 0.3, top - F, 0.95, -0.2, 'ironWhite', detail, false);
    for (const s of [-1, 1]) for (const v of [back + 0.05, front - 0.25]) { const [p, q] = [landing(s * u - 0.22, v - 0.22), landing(s * u + 0.22, v - 0.22)], [g, w] = side(p, q); kit.material = 'stoneOld'; g.block(-w, w, top - F, top - F + 1.05, 0, 0.44); side(q, p)[0].panel(-w, w, top - F, top - F + 1.05, 0); }
  }
};
export const RIVER_QUAY_KINDS: Record<string, Builder> = { riverQuay };
