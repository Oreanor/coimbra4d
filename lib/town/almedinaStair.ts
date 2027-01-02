import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { Detail, Facade } from '../../src/world3d/landmarks/parts.ts';
import type { House, P } from './city.ts';
import { sheetWall, wallOf } from './almedinaFronts.ts';
import { recut } from './almeida562.ts';

// The yellow house 916084493 (Rua Arco de Almedina 10-12) and the stone stair that climbs along the tower to its green door, 2026 (ticket 1460).
// The outline of the map stops 1.9 m short of the true corner: it leaves out the wedge between the lane and the tower, where the stair ends.
// The corner was solved on a round panorama of March 2019 together with the eaves (40.62 m), the gable (41.6 m) and the cornice over the gate (33.23 m) of the laser of 2024. Along the walls 0.1 to 0.25 m;
// the panorama is stitched and its heights err by up to 0.75 m, so they were spread between the heights the laser knows. Rises and treads 0.02 m, counted on the picture: eleven rises to the sill of the door.
// The plates, the lids of the meters and the lettering of the street stay out. Dossier: today/arco-de-almedina/stairs-1460.md.
export const YELLOW = 916084493;

/** The corner of the way in under the tower; `s` runs from it west along the face of the tower, `w` out of that face. */
const J: P = [-261.8, 22.36], S: P = [-0.921, 0.39], W: P = [-0.39, -0.921];
const spot = (s: number, w: number): P => [J[0] + S[0] * s + W[0] * w, J[1] + S[1] * s + W[1] * w];
const local = (x: number, z: number): P => [(x - J[0]) * S[0] + (z - J[1]) * S[1], (x - J[0]) * W[0] + (z - J[1]) * W[1]];

/** Faces of the plaster: the corner on the lane, the corner by the small arch, and where the wall with the door meets the tower. The blank wall of the house stands THICK behind them. */
const A: P = [-265.76, 22.27], B: P = [-269.8, 23], T: P = spot(3.563, -0.05), THICK = 0.1;
const inward = ([x, z]: P, [a, b]: P, q: P): P => { const l = Math.hypot(b - z, a - x), n: P = [-(b - z) / l, (a - x) / l]; return [q[0] - n[0] * THICK, q[1] - n[1] * THICK]; };
const PLOT: P[] = [[-265.82, 22.38], [-269.82, 23.1], [-270.7, 27.1], [-268.5, 28.1], [-265.7, 26.7], spot(5.11, -0.05), inward(T, A, T)];

const old = (h: House) => h.seed === YELLOW && h.outline?.length === 5 && h.outline[0][0] === -267.6 && h.lidar?.compound?.slopes.length === 3;
/** The house with the wedge the map leaves out. Its gable spans the whole front; the roof comes down level over the wall with the door. */
export function yellowPlot(h: House): House {
  if (!old(h)) return h;
  const made = recut(h, PLOT, [0, 1, 2, 3, 4, 4, 0], [6]), [shed] = made.lidar!.compound!.slopes, run = Math.hypot(PLOT[1][0] - PLOT[0][0], PLOT[1][1] - PLOT[0][1]), [a, b] = [0.494 * (PLOT[1][0] - PLOT[0][0]) / run, 0.494 * (PLOT[1][1] - PLOT[0][1]) / run];
  return { ...made, lidar: { ...made.lidar!, compound: { ...made.lidar!.compound!, slopes: [shed, [a, b, GABLE.eaves], [-a, -b, GABLE.eaves + 0.494 * run], [S[0], S[1], GABLE.eaves]], groups: [[0, 3], [1, 2]] } } };
}
export const isYellow = (h: House, year: number) => year === 2026 && h.seed === YELLOW && h.outline?.length === PLOT.length;
/** The walls drawn here: the front, the wall with the door, and the two that stand against the tower. */
export const yellowBlank = (h: House, edge: number) => h.seed === YELLOW && h.outline?.length === PLOT.length && (edge === 0 || edge > 3);

export const GABLE = { eaves: 40.62, top: 41.63 } as const;
export const STAIR = { first: 0.97, tread: 0.2535, rises: 11, slab: 30.98, sill: 33.22, rail: 0.83, low: 0.53, inset: 0.27 } as const;
const RISE = (STAIR.sill - STAIR.slab) / STAIR.rises, END = STAIR.first + STAIR.tread * (STAIR.rises - 1), ROUND = 0.62;
/** The outer edge of the flight: it widens upwards, to the corner of the house. */
const outer = (s: number) => 1.42 + (s - STAIR.first) * (1.627 - 1.42) / (3.61 - STAIR.first);
const nose = (i: number) => STAIR.first + STAIR.tread * i, level = (i: number) => STAIR.slab + RISE * (i + 1);

/** What a walker stands on: the slab at the foot and the treads. */
export const stairFloors = () => [
  { ring: [spot(STAIR.first, -0.3), spot(3.62, -0.3), spot(3.62, outer(3.62)), spot(STAIR.first, outer(STAIR.first))], height: STAIR.slab, replace: true, slope: (x: number, z: number) => level(Math.max(0, Math.min(STAIR.rises - 1, Math.floor((local(x, z)[0] - STAIR.first) / STAIR.tread)))) },
  { ring: [spot(STAIR.first, -0.3), spot(STAIR.first, 1.45), spot(ROUND, 1.45), ...bow(0.5, 1.45, 5).map(([s, w]) => spot(s, w)), spot(0.12, -0.3)], height: STAIR.slab, replace: true },
];
/** The railing on the open side. */
export const stairRail = () => ({ ring: [spot(STAIR.first, outer(STAIR.first)), spot(3.6, outer(3.6)), spot(3.6, outer(3.6) - 0.08), spot(STAIR.first, outer(STAIR.first) - 0.08)], low: 29, high: STAIR.sill + STAIR.rail, full: STAIR.sill });

/** The rounded end of the slab: from the straight edge round to the tower. */
function bow(long: number, wide: number, n: number): [number, number][] { return Array.from({ length: n }, (_, i): [number, number] => { const g = (i + 1) / n * Math.PI / 2; return [ROUND - long * Math.sin(g), wide * Math.cos(g)]; }); }

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
function flight(kit: MeshKit, detail: Detail) {
  const { f } = wallOf(kit, J, spot(3.6, 0)), { at } = f, near = detail === 0, zero = at(0, 0, 0), way = (u: number, y: number, d: number) => at(u, y, d).sub(zero), east = way(-1, 0, 0);
  for (let i = 0; i < STAIR.rises; i++) {
    const s = nose(i), y = level(i), w = outer(s), end = i === STAIR.rises - 1 ? 3.7 : nose(i + 1) + 0.01, under = y - 0.075; kit.material = 'slabWorn';
    kit.quad(at(s, y - RISE, 0), at(s, y - RISE, w), at(s, under, w), at(s, under, 0), east);
    // the end of the step over the band of lime
    kit.tri(at(s, y - RISE, w), at(nose(i + 1), y, w), at(s, y, w), f.out);
    // the tread: a slab with a rounded edge before the riser and past the wall
    kit.material = 'slabPale'; const rows = (near ? [[0.022, 0], [0, 0.022], [0, 0.055], [0.022, 0.075]] : [[0, 0], [0, 0.075]]).map(([inset, drop]) => ({ u: s - 0.045 + inset, d: w + 0.05 - inset, y: y - drop }));
    kit.quad(at(rows[0].u, y, 0), at(end, y, 0), at(end, y, rows[0].d), at(rows[0].u, y, rows[0].d), UP);
    for (let k = 1; k < rows.length; k++) { const p = rows[k - 1], q = rows[k], t = near ? 2 - k : 0; kit.quad(at(q.u, q.y, 0), at(q.u, q.y, q.d), at(p.u, p.y, p.d), at(p.u, p.y, 0), way(-1, t, 0)); kit.quad(at(q.u, q.y, q.d), at(end, q.y, q.d), at(end, p.y, p.d), at(p.u, p.y, p.d), way(0, t, 1)); }
    const last = rows.at(-1)!; kit.quad(at(last.u, last.y, 0), at(end, last.y, 0), at(end, last.y, last.d), at(last.u, last.y, last.d), DOWN);
  }
  // the yellow wall under the flight, the band of lime along its slope; level at both ends
  const line = (s: number) => s < STAIR.first ? STAIR.slab : Math.min(STAIR.slab + RISE * (s - STAIR.first) / STAIR.tread, STAIR.sill - RISE);
  const cuts: [number, number, number, number][] = [[ROUND, STAIR.first, 0.15, 0.15], [STAIR.first, END, 0.17, 0.17], [END, 3.61, 0.15, 0.15]];
  for (const [p, q, a, b] of cuts) {
    const o = (s: number) => s < STAIR.first ? 1.42 : outer(s);
    kit.material = 'limeLemon'; kit.quad(at(p, 29.2, o(p)), at(q, 29.2, o(q)), at(q, line(q) - b, o(q)), at(p, line(p) - a, o(p)), f.out);
    if (detail === 2) continue;
    kit.material = 'white'; kit.quad(at(p, line(p) - a, o(p) + 0.015), at(q, line(q) - b, o(q) + 0.015), at(q, line(q), o(q) + 0.015), at(p, line(p), o(p) + 0.015), f.out); kit.quad(at(p, line(p), o(p) - 0.01), at(q, line(q), o(q) - 0.01), at(q, line(q), o(q) + 0.015), at(p, line(p), o(p) + 0.015), UP);
  }
  // the foot: a rounded slab on a low yellow base that runs round to the corner of the tower
  const n = [10, 6, 3][detail], base: [number, number][] = [[ROUND, 1.42], ...bow(0.68, 1.42, n)], slab: [number, number][] = [[STAIR.first, 1.41], [ROUND + 0.02, 1.41], [ROUND, 1.46], ...bow(0.5, 1.46, n)], bed = STAIR.slab - 0.12;
  const rim = (r: [number, number][], y0: number, y1: number) => { for (let i = 1; i < r.length; i++) { const [[a, b], [c, d]] = [r[i - 1], r[i]]; kit.quad(at(c, y0, d), at(a, y0, b), at(a, y1, b), at(c, y1, d), way(d - b, 0, a - c)); } };
  const lid = (r: [number, number][], y: number) => { for (let i = 1; i < r.length; i++) kit.quad(at(r[i][0], y, 0), at(r[i - 1][0], y, 0), at(r[i - 1][0], y, r[i - 1][1]), at(r[i][0], y, r[i][1]), UP); };
  kit.material = 'limeLemon'; rim(base, 29.8, bed); kit.material = 'limeTan'; lid(base, bed); kit.material = 'slabWorn'; rim(slab, bed, STAIR.slab); lid(slab, STAIR.slab);
  if (detail === 2) return;
  // the railing: two bars on thin posts, one to a tread, every third up to the upper bar; on the last tread it turns to the corner of the house
  kit.material = 'iron'; const post = (i: number) => ({ s: nose(i) + 0.05, w: outer(nose(i)) - STAIR.inset, y: level(i) }), P0 = post(1), P1 = post(STAIR.rises - 1), corner = { s: 3.6, w: 1.6 };
  for (const [h, t] of [[STAIR.rail, 0.042], [STAIR.low, 0.036]]) { kit.beam(at(P0.s, P0.y + h, P0.w), at(P1.s, P1.y + h, P1.w), t, t, f.out); kit.beam(at(P1.s, P1.y + h, P1.w), at(corner.s, P1.y + h, corner.w), t, t, UP); }
  for (let i = 1; i < STAIR.rises; i += 1) { const p = post(i), full = (i - 1) % 3 === 0; if (near || full) kit.beam(at(p.s, p.y, p.w), at(p.s, p.y + (full ? STAIR.rail : STAIR.low), p.w), 0.03, 0.03, f.out); }
  if (near) { const m = [(P1.s + corner.s) / 2, (P1.w + corner.w) / 2]; kit.beam(at(m[0], P1.y, m[1]), at(m[0], P1.y + STAIR.low, m[1]), 0.03, 0.03, f.out);
    // the curl at the lower end of the upper bar
    const c = [[0, 0], [-0.08, -0.05], [-0.1, -0.11], [-0.05, -0.14], [-0.02, -0.1]]; for (let i = 1; i < c.length; i++) kit.beam(at(P0.s + c[i - 1][0], P0.y + STAIR.rail + c[i - 1][1], P0.w), at(P0.s + c[i][0], P0.y + STAIR.rail + c[i][1], P0.w), 0.036, 0.036, f.out); }
}

/** Openings of the front (`u` from the corner on the lane) and of the wall with the door (`u` from the tower). */
export const YELLOW_LIGHTS = {
  gate: { a: 0.42, b: 3.04, y0: 29.58, y1: 32.66 }, cornice: [33.02, 33.25], balcony: { a: 0.74, b: 2.46, out: 0.34, high: 0.85 },
  front: [{ a: 1.2, b: 2.14, y0: 33.27, y1: 35.43, cols: 2, rows: 4, band: 0.18, rail: true }, { a: 3.1, b: 3.86, y0: 34.16, y1: 35.28, cols: 2, rows: 4, band: 0.15 }, { a: 1.16, b: 1.97, y0: 37.2, y1: 38.3, cols: 3, rows: 4, band: 0.17 }, { a: 0.78, b: 1.61, y0: 39.64, y1: 40.54, cols: 3, rows: 4, band: 0.15 }, { a: 2.57, b: 3.42, y0: 39.64, y1: 40.54, cols: 3, rows: 4, band: 0.15 }],
  door: { a: 0.3, b: 1.12, y0: 33.22, y1: 35.32 }, side: { a: 0.35, b: 1.18, y0: 37.27, y1: 38.55, cols: 3, rows: 4, band: 0.19 },
} as const;

/** The wrought gate of the gallery: four leaves of bars over closed panels, scrolls along the top, two oval medallions. */
function gate(f: Facade, detail: Detail) {
  const { kit, at } = f, { a, b, y0, y1 } = YELLOW_LIGHTS.gate, near = detail === 0, top = y1 - 0.22, low = y0 + 0.57, D = 0.05, stiles = [a + 0.03, 0.82, 1.64, 1.74, 2.52, b - 0.03]; kit.material = 'limeFaint';
  const block = (u0: number, u1: number, v0: number, v1: number, d = D + 0.03) => f.block(u0, u1, v0, v1, D - 0.02, d);
  const hoop = (u: number, y: number, r: number, v: number, w: number, d = D + 0.02) => { const n = 10, p = (i: number, k: number) => at(u + (r - k) * Math.cos(i * Math.PI * 2 / n), y + (v - k) * Math.sin(i * Math.PI * 2 / n), d); for (let i = 0; i < n; i++) kit.quad(p(i, w), p(i, 0), p(i + 1, 0), p(i + 1, w), f.out); };
  for (const u of stiles) block(u - 0.03, u + 0.03, y0, top); block(a, b, top, top + 0.06, D + 0.045);
  for (const [u0, u1] of [[a, 0.82], [0.82, 1.69], [1.69, 2.52], [2.52, b]]) {
    block(u0, u1, y0 + 0.02, low, D); if (near) block(u0 + 0.12, u1 - 0.12, y0 + 0.14, low - 0.12, D + 0.02);
    const n = near ? Math.round((u1 - u0) / 0.125) : 3; for (let i = 1; i < n; i++) { const u = u0 + (u1 - u0) * i / n; if (near) block(u - 0.011, u + 0.011, low, top, D + 0.012); else f.panel(u - 0.015, u + 0.015, low, top, D); }
    if (near) for (let k = 0, m = Math.round((u1 - u0) / 0.19); k < m; k++) { const u = u0 + (u1 - u0) * (k + 0.5) / m; hoop(u, low + 0.15, 0.085, 0.12, 0.026); }
  }
  for (const y of near ? [32.22, 31.87, 31.65, 31.25, 30.9, 30.5] : [31.87, 31.25]) block(a, b, y - 0.013, y + 0.013, D + 0.016);
  if (near) { for (let k = 0; k < 13; k++) hoop(a + (b - a) * (k + 0.5) / 13, y1 - 0.085, 0.085, 0.075, 0.026); for (const u of [0.62, 0.94, 1.56, 1.84, 2.4, 2.66, 2.88]) hoop(u, 31.45, 0.075, 0.17, 0.024); }
  for (const u of [1.24, 2.11]) { kit.material = 'dark'; if (near) { const n = 10; for (let i = 0; i < n; i++) kit.tri(at(u, 31.45, D + 0.022), at(u + 0.12 * Math.cos(i * Math.PI * 2 / n), 31.45 + 0.17 * Math.sin(i * Math.PI * 2 / n), D + 0.022), at(u + 0.12 * Math.cos((i + 1) * Math.PI * 2 / n), 31.45 + 0.17 * Math.sin((i + 1) * Math.PI * 2 / n), D + 0.022), f.out); } kit.material = 'limeFaint'; hoop(u, 31.45, 0.155, 0.205, 0.045, D + 0.04); }
}

/** A stone of one outline, from `d0` to `d1` before the wall; its foot lies on something. */
function shaped(f: Facade, outline: readonly (readonly [number, number])[], d0: number, d1: number) {
  const { kit, at } = f, zero = at(0, 0, 0), [p, q] = [outline[0], outline.at(-1)!], mid = at((p[0] + q[0]) / 2, p[1], d1);
  for (let i = 1; i < outline.length; i++) { const [a, b] = [outline[i - 1], outline[i]]; kit.tri(mid, at(...a, d1), at(...b, d1), f.out); kit.quad(at(...a, d0), at(...b, d0), at(...b, d1), at(...a, d1), at(a[1] - b[1], b[0] - a[0], 0).sub(zero)); }
}

export function yellowFront(kit: MeshKit, h: House, detail: Detail) {
  const keep = kit.material, { f, l } = wallOf(kit, inward(A, B, A), inward(A, B, B)), { at, block } = f, near = detail === 0, { gate: g, cornice: [c0, c1], balcony, front, door, side } = YELLOW_LIGHTS, sash = { kind: 'sash', frame: 'ironWhite' } as const;
  // the lane: pale yellow below with the gate in its white frame, darker yellow over the cornice, a gable over all
  sheetWall(f, { wall: 'limeLemon', stone: 'white', from: 0, to: l, foot: 29.2, head: c0, thick: THICK, lights: [{ ...g, kind: 'door', colour: 'dark', band: 0 }] }, detail);
  sheetWall(f, { wall: 'yellow', stone: 'limeTan', from: 0, to: l, foot: c0, head: GABLE.eaves - 0.02, thick: THICK, lights: front.map((o) => ({ ...o, ...sash })) }, detail);
  const { f: e, l: m } = wallOf(kit, inward(T, A, T), inward(T, A, A));
  sheetWall(e, { wall: 'yellow', stone: 'limeTan', from: 0, to: m, foot: 32.9, head: GABLE.eaves - 0.02, thick: THICK, lights: [{ ...door, kind: 'door', colour: 'doorGreen', cols: 5, band: 0.17 }, { ...side, ...sash }] }, detail);
  flight(kit, detail);
  if (detail === 2) { kit.material = 'white'; for (const [a, b, y0, y1] of [[0.06, g.a, 29.3, 33.02], [g.b, 3.46, 29.3, 33.02], [g.a, g.b, g.y1, 33.02]]) f.panel(a, b, y0, y1, 0.04); kit.material = 'slabWorn'; block(0, l - 0.05, c0, c1, 0, 0.42); kit.material = keep; return; }
  kit.material = 'yellow'; kit.tri(at(0, GABLE.eaves - 0.02, THICK), at(l, GABLE.eaves - 0.02, THICK), at(l / 2, GABLE.top - 0.02, THICK), f.out);
  // a dark green frame round each sash
  const green = (w: Facade, o: { a: number; b: number; y0: number; y1: number }) => { kit.material = 'doorGreen'; const t = 0.035; for (const [p, q, v0, v1] of [[o.a, o.a + t, o.y0, o.y1], [o.b - t, o.b, o.y0, o.y1], [o.a + t, o.b - t, o.y1 - t, o.y1], [o.a + t, o.b - t, o.y0, o.y0 + t]]) w.block(p, q, v0, v1, 0.04, 0.075); };
  if (near) { for (const o of front) green(f, o); green(e, side); }
  // the white frame of the gate: pilasters on pedestals, a lintel between two mouldings with a cut stone at each end
  const F = THICK - 0.005; kit.material = 'white';
  for (const [a, b] of [[0.06, g.a], [g.b, 3.46]]) { block(a, b, 29.2, g.y1, F, THICK + 0.05); block(a - 0.03, b + 0.03, 29.2, 30.28, F, THICK + 0.09); }
  block(0.06, 3.46, g.y1, c0, F, THICK + 0.05); block(0.03, 3.49, g.y1, g.y1 + 0.07, F, THICK + 0.09); block(0.03, 3.49, c0 - 0.07, c0, F, THICK + 0.1);
  if (near) for (const u of [0.24, 3.28]) { const [y0, y1, D] = [g.y1 + 0.085, c0 - 0.085, THICK + 0.05], tip = at(u, (y0 + y1) / 2, D + 0.05), r = [at(u - 0.11, y0, D), at(u + 0.11, y0, D), at(u + 0.11, y1, D), at(u - 0.11, y1, D)]; r.forEach((p, i) => { const q = r[(i + 1) % 4]; kit.tri(p, q, tip, p.clone().add(q).multiplyScalar(0.5).sub(at(u, (y0 + y1) / 2, D - 0.1))); }); }
  gate(f, detail);
  // the cornice over it, on which the balcony and two reclining scrolls of stone stand
  kit.material = 'slabWorn'; block(0, l - 0.06, c0, c0 + 0.1, 0, THICK + 0.24); block(-0.02, l - 0.04, c0 + 0.1, c1, 0, THICK + 0.38);
  const left = [[0.03, 0], [0.01, 0.12], [0.02, 0.24], [0.06, 0.35], [0.12, 0.43], [0.2, 0.47], [0.28, 0.46], [0.36, 0.42], [0.43, 0.35], [0.49, 0.28], [0.56, 0.23], [0.65, 0.2], [0.76, 0.18], [0.86, 0.14], [0.94, 0.08], [0.97, 0]], right = [[2.72, 0], [2.76, 0.07], [2.85, 0.13], [2.97, 0.18], [3.07, 0.25], [3.16, 0.31], [3.26, 0.33], [3.35, 0.3], [3.42, 0.26], [3.5, 0.27], [3.57, 0.33], [3.66, 0.38], [3.76, 0.4], [3.86, 0.37], [3.94, 0.3], [4, 0.19], [4.02, 0]];
  for (const r of [left, right]) shaped(f, r.map(([u, y]) => [u, c1 + y] as const), THICK - 0.01, THICK + 0.3);
  // the railing of the balcony: one bar that goes up and down in loops between two rails
  { const { a, b, out, high } = balcony, D = THICK + out, y0 = c1 + 0.07, y1 = c1 + high, n = near ? 13 : 7, u = (i: number) => a + 0.06 + (b - a - 0.12) * i / (n - 1), bar = (p: readonly [number, number, number], q: readonly [number, number, number], w: number) => kit.beam(at(...p), at(...q), w, w, Math.abs(p[1] - q[1]) > 0.1 ? f.out : UP); kit.material = 'iron';
    for (const [y, w] of [[y0, 0.03], [y1, 0.045]]) { bar([a, y, D], [b, y, D], w); for (const s of [a, b]) bar([s, y, THICK], [s, y, D], w); }
    for (const s of [a, b]) bar([s, c1, D], [s, y1, D], 0.034);
    const r = (b - a - 0.12) / (n - 1) / 2, v0 = y0 + 0.05 + r, v1 = y1 - 0.05 - r;
    for (let i = 0; i < n; i++) { bar([u(i), near ? v0 : y0, D], [u(i), near ? v1 : y1, D], 0.017); if (near && i < n - 1) { const s = i % 2 ? 1 : -1, c = u(i) + r, y = s < 0 ? v0 : v1; for (let k = 0; k < 4; k++) { const p = (j: number) => [c - r * Math.cos(j * Math.PI / 4), y + s * r * Math.sin(j * Math.PI / 4), D] as const; kit.beam(at(...p(k)), at(...p(k + 1)), 0.017, 0.017, f.out); } } } }
  // the cornice up the gable and along the wall with the door
  kit.material = 'limeTan'; const rake = (u: number) => GABLE.eaves + 0.494 * Math.min(u, l - u);
  for (const [down, tall, deep] of near ? [[0.02, 0.13, 0.36], [0.16, 0.15, 0.24]] : [[0.08, 0.26, 0.34]]) {
    for (const [p, q] of [[-0.1, l / 2], [l / 2, l + 0.02]]) kit.beam(at(p, rake(p) - down, deep / 2), at(q, rake(q) - down, deep / 2), tall, deep, f.out, [true, true]);
    kit.beam(e.at(0, GABLE.eaves - down, deep / 2), e.at(m + 0.12, GABLE.eaves - down, deep / 2), tall, deep, e.out, [true, true]);
  }
  // a strip of lead over the door; two green pipes
  kit.material = 'lead'; e.block(door.a - 0.2, door.b + 0.2, door.y1 + 0.18, door.y1 + 0.21, F, THICK + 0.12);
  kit.material = 'doorGreen'; const pipe = (r: ReturnType<typeof at>[], w = 0.085) => { for (let i = 1; i < r.length; i++) kit.beam(r[i - 1], r[i], w, w, Math.abs(r[i].y - r[i - 1].y) > 0.5 ? f.out : UP, [true, true]); };
  pipe([e.at(m - 0.09, GABLE.eaves - 0.2, THICK + 0.05), e.at(m - 0.09, 33.34, THICK + 0.05), at(0.0, 32.95, THICK + 0.08), at(0.0, 29.5, THICK + 0.08)]);
  pipe([at(l - 0.05, GABLE.eaves - 0.15, THICK + 0.05), at(l - 0.05, c1, THICK + 0.05)]);
  kit.material = keep;
}
