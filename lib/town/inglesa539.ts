import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import type { Detail } from './build.ts';
import type { CompoundRoof, House, HouseFront, P, RoofPlane } from './city.ts';
import { plan, turned } from './surveyKit.ts';

// Rotunda da Guarda Inglesa, 2026 (ticket 539): the pink house with its yard and what leans on it, and the brick hall with round
// windows across the road. Panoramas of September 2009, June and September 2026, orthophoto of 2025, DGT heights of 2024.
// What was seen from where: sites/coimbra-timeline/dossiers/today/rotunda-da-guarda-inglesa/README.md

const HALL = 1995342763, PINK = 1315744249, HUT = 1186407253, SHED = 1514122277, WING = 718813799, LEAN = 646151569, BACK = 1218119462;
/** First corner and number of corners: the plots these notes were taken on. */
const PLOTS: Record<number, readonly [number, number, number]> = {
  [HALL]: [-938.9, 247.4, 4], [PINK]: [-1034.6, 203.6, 10], [HUT]: [-1059.7, 221.9, 4], [SHED]: [-1023.6, 219.6, 4],
  [WING]: [-1021.8, 222.2, 4], [LEAN]: [-1048.3, 231.9, 5], [BACK]: [-1030.5, 242.9, 4],
};
const known = (h: House) => { const p = PLOTS[h.seed], r = h.outline; return !!p && r?.length === p[2] && r[0][0] === p[0] && r[0][1] === p[1]; };
export const isInglesaHall = (h: House) => known(h) && h.seed === HALL;

/** Metres along the street wall of the pink house from its north end, and away from the street: the frame of all roofs of the row. */
const ROW = plan([[-1039.6, 194.1], [-1034.6, 203.6], [-1053.8, 212], [-1053.8, 201.8]]);

/** A row of openings from their middles and widths in metres along a wall of length `l`. */
function bays(l: number, list: [number, string, number][]) {
  let row = '', end = 0; const weights: number[] = [], put = (kind: string, to: number) => { row += kind; weights.push(+(to - end).toFixed(3)); end = to; };
  for (const [at, kind, wide] of list) { put('-', at - wide / 2); put(kind, at + wide / 2); }
  put('-', l); return { row, weights };
}

export function inglesaPlot(h: House): House {
  if (!known(h) || h.front || h.streetWalls || h.seed === HALL) return h;
  const r = h.outline!, blank: HouseFront = { from: 2026, bare: true, wall: 'limeBlush', band: 'limeBlush', plinth: 'limeBlush', ground: '-', rows: [], roof: 'eaves', sides: Object.fromEntries(r.map((_, i) => [i, { ground: '-', rows: ['-'] }])) };
  const roof = (eaves: number, ridge: number, slopes: RoofPlane[], groups: number[][], more: Partial<CompoundRoof> = {}): House['lidar'] => ({ eaves, ridge, compound: { slopes, groups, ...more } });
  const pitch = (y: number, into: number, along: number) => ROW.pitch(y, into, along, r[0]);
  switch (h.seed) {
    // Hipped wing to the street with four dormers; behind it a long wing under one slope that climbs to the garden wall.
    case PINK: {
      const dormer = (s: number, d: number, south: boolean) => {
        const [w, k] = [.6, .95], q = turned([ROW.at(s - k, d - w), ROW.at(s + k, d - w), ROW.at(s + k, d + w), ROW.at(s - k, d + w)]);
        // (the window stands in the last edge, the one that looks down the slope)
        const face = ROW.at(s + (south ? k : -k), d), mid = (i: number) => Math.hypot((q[i][0] + q[(i + 1) % 4][0]) / 2 - face[0], (q[i][1] + q[(i + 1) % 4][1]) / 2 - face[1]);
        const i = [0, 1, 2, 3].reduce((a, b) => mid(b) < mid(a) ? b : a);
        return { ring: [1, 2, 3, 4].map(j => q[(i + j) % 4]), plane: [0, 0, 30.55] as RoofPlane, dormer: true, tiled: true, gable: .35 };
      };
      const street = bays(10.74, [[1.65, 'w', .95], [5.9, 's', 1.15], [8.75, 's', 1.15]]), doors = bays(10.74, [[5.9, 'd', 1.05], [8.75, 'd', 1.25]]);
      // Over the yard: three windows by the street, an open gallery beyond them
      const yard = bays(14.3, [[1.65, 'u', 2.5], [4.35, 'u', 2.5], [6.9, 'w', 1], [9.4, 'w', 1], [12.1, 'w', 1]]);
      return { ...h, floors: 2, front: { ...blank, ground: doors.row, groundWeights: doors.weights, rows: [street.row], upperWeights: street.weights, frame: 'timberDark',
        sides: Object.fromEntries(r.map((_, i) => [i, i === 9 ? { ground: '-', rows: [yard.row], upperWeights: yard.weights } : { ground: '-', rows: ['-'] }])) },
        lidar: roof(27.7, 31.1, [pitch(27.9, 0, .56), pitch(34.35, 0, -.555), pitch(27.55, .56, 0), pitch(20.6, .41, 0)], [[0, 1, 2], [3]],
          { caps: [dormer(8.3, 5.6, true), dormer(8.3, 10.9, true), dormer(3, 9.6, false), dormer(3, 13.1, false)] }) };
    }
    // Shed behind the yard wall, level with its coping.
    case SHED: return { ...h, floors: 1, front: blank, lidar: roof(23.95, 24.15, [pitch(24.15, -.05, 0)], [[0]], { finish: 'tile' }) };
    // One slope that climbs to the wall of the house pulled down beside it.
    case WING: return { ...h, floors: 1, front: { ...blank, wall: 'limeOld', band: 'limeOld', plinth: 'limeOld' }, lidar: roof(24.1, 25.1, [pitch(14.9, 0, .3)], [[0]]) };
    case LEAN: return { ...h, floors: 1, front: blank, lidar: roof(26.9, 29.2, [pitch(38.65, -.45, 0)], [[0]]) };
    case BACK: return { ...h, floors: 1, front: { ...blank, wall: 'limeOld', band: 'limeOld', plinth: 'limeOld' } };
    // A low hut let into the slope, its roof level with the garden behind.
    case HUT: return { ...h, floors: 1, front: { ...blank, wall: 'limeSmoke', band: 'limeSmoke', plinth: 'limeSmoke', roof: 'flat' }, lidar: roof(33.3, 33.3, [[0, 0, 33.3]], [[0]], { finish: 'red' }) };
  }
  return h;
}

const UP = v3(0, 1, 0);
const along = (kit: MeshKit, [x, z]: P, [u, v]: P) => { const l = Math.hypot(u - x, v - z); return { l, f: facade(kit, x, z, (z - v) / l, (u - x) / l) }; };
/** The face of a wall that looks away from `inside`, with its left end first. */
const outer = (kit: MeshKit, a: P, b: P, inside: P) => { const w = along(kit, a, b); return w.f.out.x * (inside[0] - a[0]) + w.f.out.z * (inside[1] - a[1]) < 0 ? { ...w, flip: false } : { ...along(kit, b, a), flip: true }; };

/** Yard wall of the pink house: tiled coping, two arched gates and a door between them. */
export function inglesaTrim(kit: MeshKit, h: House, detail: Detail) {
  if (detail === 2 || !known(h) || h.seed !== PINK || h.front?.from !== 2026) return;
  const save = kit.material, a = h.outline![0], b: P = [-1025.4, 216.4], { f, l, flip } = outer(kit, a, b, [-1040, 220]), n = (t: number) => flip ? l - t : t;
  const foot = h.foot - .4, base = 20.85, top = 24.05, T = .35, back = f.out.clone().negate();
  const gaps = [{ t: 8.6, w: 2.2, y: 3, arch: .35 }, { t: 11, w: 1.05, y: 2.35, arch: 0 }, { t: 13.6, w: 2.1, y: 3, arch: .35 }].map(g => ({ ...g, a: n(g.t) - g.w / 2, b: n(g.t) + g.w / 2 })).sort((p, q) => p.a - q.a);
  kit.material = 'limeBlush';
  const slab = (p: number, q: number, y0: number) => { f.block(p, q, y0, top, -T, 0); kit.quad(f.at(q, y0, -T), f.at(p, y0, -T), f.at(p, top, -T), f.at(q, top, -T), back); };
  let from = 0;
  for (const g of gaps) { slab(from, g.a, foot); slab(g.a, g.b, base + g.y - g.arch); from = g.b; }
  slab(from, l, foot);
  kit.material = 'tile';
  const eave = [f.at(0, top, .12), f.at(l, top, .12), f.at(l, top, -T - .12), f.at(0, top, -T - .12)], crest = [f.at(0, top + .14, -T / 2), f.at(l, top + .14, -T / 2)];
  kit.quad(eave[0], eave[1], crest[1], crest[0], UP); kit.quad(eave[3], eave[2], crest[1], crest[0], UP);
  for (const g of gaps) {
    const head = base + g.y, y = head - g.arch, N = detail ? 4 : 8, arc = (i: number) => y + g.arch * Math.sin(Math.PI * i / N), at = (i: number) => g.a + g.w * i / N;
    kit.material = 'ironGreen'; f.panel(g.a, g.b, foot, head, -.22);
    kit.quad(f.at(g.b, foot, -.26), f.at(g.a, foot, -.26), f.at(g.a, head, -.26), f.at(g.b, head, -.26), back);
    kit.material = 'stoneOld';
    for (const [p, q] of [[g.a - .22, g.a], [g.b, g.b + .22]]) f.block(p, q, base - .1, head + (g.arch ? 0 : .2), -.2, .05);
    if (!g.arch) f.block(g.a - .22, g.b + .22, head, head + .2, -.2, .05);
    else for (let i = 0; i < N; i++) kit.quad(f.at(at(i), arc(i), .05), f.at(at(i + 1), arc(i + 1), .05), f.at(at(i + 1), head + .22, .05), f.at(at(i), head + .22, .05), f.out);
    if (detail) continue;
    kit.material = 'dark';
    const leaves = g.arch ? 2 : 1, ribs = Math.round(g.w / .16);
    for (let i = 1; i < ribs; i++) { const u = g.a + g.w * i / ribs; f.block(u - .006, u + .006, base, y, -.22, -.21); }
    for (let i = 1; i < leaves; i++) { const u = g.a + g.w * i / leaves; f.block(u - .02, u + .02, base, y, -.22, -.2); }
    f.block(g.a, g.b, base + 1.15, base + 1.2, -.22, -.2);
  }
  kit.material = save;
}

/** The sports hall: a wide gable of pale brick under a deep concrete edge, a flat strip on the side of the road and a low one behind.
 * `u` runs along the gable with the round windows from the road, `v` away from that gable. */
export function inglesaHall(kit: MeshKit, h: House, detail: Detail) {
  const save = kit.material, [s, , x, o] = h.outline!;
  const U = Math.hypot(x[0] - o[0], x[1] - o[1]), V = Math.hypot(s[0] - o[0], s[1] - o[1]), foot = h.foot - .5;
  const spot = (u: number, v: number): P => [o[0] + (x[0] - o[0]) * u / U + (s[0] - o[0]) * v / V, o[1] + (x[1] - o[1]) * u / U + (s[1] - o[1]) * v / V];
  const at = (u: number, v: number, y: number) => { const [p, r] = spot(u, v); return v3(p, y, r); }, side = (du: number, dv: number) => at(du, dv, 0).sub(at(0, 0, 0));
  const L = 7.2, R = 41.8, M = 25, APEX = 34.6, EAVE = 31.2, BAND = 29.95, brick = 'brickPale', edge = 'limeDark';
  const roof = (u: number) => APEX - (APEX - EAVE) * Math.abs(u - M) / (u < M ? M - L : R - M);
  // Main hall
  for (const [v, n] of [[0, -1], [V, 1]] as const) {
    const out = side(0, n), w = n * .06;
    kit.material = brick; kit.quad(at(L, v, foot), at(R, v, foot), at(R, v, BAND), at(L, v, BAND), out);
    kit.material = edge; kit.quad(at(L - .06, v + w, BAND), at(M, v + w, BAND), at(M, v + w, APEX), at(L - .06, v + w, EAVE), out); kit.quad(at(M, v + w, BAND), at(R + .06, v + w, BAND), at(R + .06, v + w, EAVE), at(M, v + w, APEX), out);
    kit.quad(at(L, v, BAND), at(R, v, BAND), at(R, v + w, BAND), at(L, v + w, BAND), v3(0, -1, 0));
  }
  for (const [u, n] of [[L, -1], [R, 1]] as const) {
    const out = side(n, 0);
    kit.material = brick; kit.quad(at(u, 0, foot), at(u, V, foot), at(u, V, BAND), at(u, 0, BAND), out);
    kit.material = edge; kit.quad(at(u + n * .06, -.06, BAND), at(u + n * .06, V + .06, BAND), at(u + n * .06, V + .06, EAVE), at(u + n * .06, -.06, EAVE), out);
  }
  kit.material = 'white';
  const v0 = -.06, v1 = V + .06; kit.quad(at(L - .06, v0, EAVE), at(L - .06, v1, EAVE), at(M, v1, APEX), at(M, v0, APEX), UP); kit.quad(at(M, v0, APEX), at(M, v1, APEX), at(R + .06, v1, EAVE), at(R + .06, v0, EAVE), UP);
  if (detail < 2) {
    // Strips of duller sheet across the far slope, as on the orthophoto
    kit.material = 'limeSmoke';
    for (let v = 3; v < V - 2; v += 4.5) kit.quad(at(M + .4, v, roof(M + .4) + .04), at(M + .4, v + .9, roof(M + .4) + .04), at(R - .3, v + .9, roof(R - .3) + .04), at(R - .3, v, roof(R - .3) + .04), UP);
  }
  // Flat strip by the road, low strip on the far side with a higher middle
  const box = (u0: number, u1: number, v0: number, v1: number, top: number) => {
    const c: [number, number][] = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], out = [side(0, -1), side(1, 0), side(0, 1), side(-1, 0)];
    c.forEach(([p, r], i) => {
      const [p1, r1] = c[(i + 1) % 4]; kit.material = brick; kit.quad(at(p, r, foot), at(p1, r1, foot), at(p1, r1, top - .55), at(p, r, top - .55), out[i]);
      kit.material = edge; kit.quad(at(p, r, top - .55), at(p1, r1, top - .55), at(p1, r1, top), at(p, r, top), out[i]);
    });
    kit.material = 'white'; kit.quad(at(u0, v0, top), at(u1, v0, top), at(u1, v1, top), at(u0, v1, top), UP);
  };
  box(0, L, 0, V, 29.1); box(R, U, 8.5, 55, 27); box(R, U - .8, 18, 47, 29.05);
  if (detail === 2) { kit.material = save; return; }
  // Five round windows, 3.4 m across, with upright bars
  const face = (p: [number, number], q2: [number, number], inside: [number, number]) => outer(kit, spot(...p), spot(...q2), spot(...inside));
  const g = face([0, 0], [U, 0], [M, 30]), gu = (u: number) => g.flip ? g.l - u : u, Y = 26, N = detail ? 14 : 28, r = 1.7;
  for (const c of [17.4, 22.1, 26.9, 31.7, 36.4]) {
    const ring = (k: number, d: number) => Array.from({ length: N }, (_, i) => g.f.at(gu(c) + k * Math.cos(i * 2 * Math.PI / N), Y + k * Math.sin(i * 2 * Math.PI / N), d)), pane = ring(r, .02), rim = ring(r + .12, .03), rimIn = ring(r, .03);
    kit.material = 'glass'; for (let i = 1; i < N - 1; i++) kit.tri(pane[0], pane[i], pane[i + 1], g.f.out);
    kit.material = 'limeDark'; for (let i = 0; i < N; i++) { const j = (i + 1) % N; kit.quad(rimIn[i], rimIn[j], rim[j], rim[i], g.f.out); }
    kit.material = 'limeSmoke'; for (let i = -4; i <= 4; i++) { const t = i * .36, k = Math.sqrt(r * r - t * t) - .03; g.f.block(gu(c) + t - .06, gu(c) + t + .06, Y - k, Y + k, .02, .08); }
  }
  // Ribbons of windows: along the road and, as narrow slots, on the far side
  const ribbon = (w: ReturnType<typeof face>, v0: number, v1: number, y0: number, y1: number) => {
    const [p, t] = [w.flip ? w.l - v1 : v0, w.flip ? w.l - v0 : v1], n = Math.max(1, Math.round((v1 - v0) / 1.3));
    kit.material = 'glass'; w.f.panel(p, t, y0, y1, .03); kit.material = 'dark';
    for (let i = 0; i <= n; i++) { const m = p + (t - p) * i / n; w.f.block(m - .03, m + .03, y0, y1, .03, .07); }
    w.f.block(p, t, y0 - .06, y0, 0, .08); w.f.block(p, t, y1, y1 + .06, 0, .08);
  };
  const road = face([0, 0], [0, V], [M, 30]), far = face([R, 0], [R, V], [M, 30]), low = face([U, 0], [U, V], [M, 30]);
  ribbon(road, 34, 39.2, 26.3, 27.5); ribbon(road, 32.3, 42, 22.9, 23.9);
  for (const y of [23.2, 26]) { ribbon(far, 1.6, 4.4, y, y + .4); ribbon(far, 5.3, 8, y, y + .4); }
  for (const v of [10, 14.5, 49]) ribbon(low, v, v + 3, 23.2, 23.6);
  // Entrance and the half-round light over it
  const p = (v: number) => road.flip ? road.l - v : v, K = 10, arc = Array.from({ length: K + 1 }, (_, i) => road.f.at(p(31) + 1.4 * Math.cos(Math.PI * i / K), 26.3 + 1.4 * Math.sin(Math.PI * i / K), .03));
  kit.material = 'glass'; for (let i = 1; i < K; i++) kit.tri(arc[0], arc[i], arc[i + 1], road.f.out);
  road.f.panel(p(28.4) - 1.2, p(28.4) + 1.2, h.foot, 23.4, .03);
  kit.material = 'dark'; for (const m of [-1.2, 0, 1.2]) road.f.block(p(28.4) + m - .04, p(28.4) + m + .04, h.foot, 23.4, .03, .08);
  kit.material = save;
}
