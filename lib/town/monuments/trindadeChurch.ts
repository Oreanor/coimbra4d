// The church of the college of the Trinity (first stones 1587, finished about 1630): a wide gable between two stone piers, a portal with the cross
// of the order, a small belfry in the corner with the college, and along the Couraça an open gallery on the roof of the side chapels, which fell in
// 1988. Outline and roofs of the laser survey of July 2024; west and south fronts of the works of 2010-16 by Aires Mateus; plans after R. Lobo in the
// University's "Planos directores" (2012), pp. 134-136; photographs alta-208, alta-209, alta-77, portugal-715. Dossier: dossiers/trindade-church.md.
// Heights are over 82.60 m; those of the drawings go through `l`, over the sill of the great door.
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder, Detail } from '../build.ts';
import type { Ground } from '../city.ts';
import { DOWN, facade, UP, v3, type Facade, type MeshKit } from './medievalKit.ts';
import { hole, leanTo, pierced, pyramid, tiled, under, type Hole, type Rows } from './medievalParts.ts';
import { sash } from './santaRita.ts';
import { LIBRARY, type P } from './trindadePlan.ts';
import { AXIS, EAST_END, FACE, FALLEN, LANDING, NORTH_SIDE, OLD_LANDING, PLATFORM, apronAt, apronBoxes, bedRings, bedTop, REBUILT, SILL, slabRing, SOUTH_SIDE, STAIR, stairAt, STAIR_LOW, STEPS, stepsAt, stepsPoint } from './trindadeChurchPlan.ts';

const l = (level: number) => level + SILL, APEX = 16.4, PITCH = 0.627, BELT = 10.88, TOP = 11.85;
/** Half the front from its axis to the north and to the south. */
const HN = AXIS - NORTH_SIDE, HS = SOUTH_SIDE - AXIS, NAVE_N = -3.95, NAVE_S = 6.8, BELFRY = [AXIS - 8.6, AXIS - 5.35] as const, BELFRY_BACK = FACE - 3.65;
/** The slope of the nave in the south as surveyed, and the flatter one of the gallery between its wall and the columns, that rises till it lies on the nave. */
const RIDGE = l(16.33), SLOPE = 0.61, EAVE = l(14.5), LIE = 0.2, FOOT = l(13.45), naveAt = (x: number) => RIDGE - SLOPE * (x - AXIS), galleryAt = (x: number) => EAVE + LIE * (SOUTH_SIDE - 0.25 - x), MEET = (RIDGE + SLOPE * AXIS - EAVE - LIE * (SOUTH_SIDE - 0.25)) / (SLOPE - LIE);
const gable = (u: number) => l(APEX - PITCH * Math.abs(u));
const glass = { back: 'glass', trim: 'stone', w: 0.18, depth: 0.3 };

/** The mouldings that crown the piers and run along the Couraça. */
function crown(f: Facade, u0: number, u1: number, detail: Detail) {
  f.kit.material = 'stone';
  if (detail === 2) { f.block(u0, u1, l(11.23), l(TOP), 0, 0.3); return; }
  for (const [a, b, d] of detail ? [[BELT, 11.48, 0.12], [11.48, TOP, 0.34]] : [[BELT, 11, 0.17], [11, 11.41, 0.08], [11.41, 11.57, 0.2], [11.57, 11.73, 0.32], [11.73, TOP, 0.42]]) f.block(u0 - (u0 < -1 ? d : 0), u1 + d, l(a), l(b), 0, d);
}

/** The portal: a pair of Doric columns on a pedestal at each side, pyramids over them, and between those the cross of the Trinity under a broken pediment. */
function portal(f: Facade, detail: Detail) {
  const { kit } = f, b = (u0: number, u1: number, y0: number, y1: number, d: number) => f.block(u0, u1, l(y0), l(y1), 0, d);
  const door = hole(0, 2.2, l(0.1), l(4.43), 0);
  kit.material = 'timberDark'; f.fill(door, detail ? 0.06 : -0.3, 1);
  if (!detail) { // two panelled leaves under a barred light
    const p = (u0: number, u1: number, y0: number, y1: number, d: number) => f.block(u0, u1, l(y0), l(y1), -0.3, d, false, false);
    kit.material = 'glass'; f.panel(-1.02, 1.02, l(3.42), l(4.36), -0.28); kit.material = 'timberDark'; p(-1.1, 1.1, 3.28, 3.42, -0.2); for (const u of [-0.5, 0, 0.5]) p(u - 0.03, u + 0.03, 3.42, 4.4, -0.24); p(-1.1, 1.1, 3.86, 3.92, -0.24);
    kit.material = 'timber'; for (const s of [-1, 1]) for (const [y0, y1] of [[0.3, 1.05], [1.2, 2.2], [2.35, 3.12]]) for (const c of [0.3, 0.8]) p(s * c - 0.19, s * c + 0.19, y0, y1, -0.26);
    kit.material = 'timberDark'; p(-0.05, 0.05, 0.1, 3.28, -0.22);
  }
  kit.material = 'stone';
  if (detail === 2) { for (const s of [-1, 1]) f.panel(Math.min(s * 1.3, s * 2.6), Math.max(s * 1.3, s * 2.6), l(0), l(5.75), 0.4); f.panel(-1.45, 1.45, l(5.75), l(8.75), 0.2); f.panel(-2.6, 2.6, l(4.7), l(5.75), 0.4); return; }
  const pairs = [-2.35, -1.76, 1.76, 2.35];
  for (const s of [-1, 1]) {
    const c = s * 2.05, e = (h: number, y0: number, y1: number, d: number) => b(c - h, c + h, y0, y1, d);
    e(0.7, -0.35, 0.48, 0.86); e(0.62, 0.48, 1.62, 0.78); e(0.7, 1.62, 1.78, 0.86); e(0.66, 1.78, 5.05, 0.12);
    // the entablature steps forward over the pair
    e(0.62, 5.05, 5.45, 0.72); e(0.72, 5.45, 5.58, 0.84); e(0.86, 5.58, 5.75, 0.98); e(0.6, 5.75, 6.18, 0.66);
    if (!detail) { b(s * 1.38 - 0.13, s * 1.38 + 0.13, 4.2, 4.66, 0.15); b(s * 1.24 - 0.13, s * 1.24 + 0.13, 0.1, 4.45, 0.12); b(s * 1.33 - 0.14, s * 1.33 + 0.14, 0.02, 0.42, 0.15); }
  }
  b(-1.45, 1.45, 4.66, 5.05, 0.06); if (!detail) b(-1.37, 1.37, 4.43, 4.66, 0.13);
  b(-1.45, 1.45, 5.05, 5.45, 0.3); b(-1.45, 1.45, 5.45, 5.58, 0.4); b(-1.45, 1.45, 5.58, 5.75, 0.55);
  const n = detail ? 5 : 12;
  for (const u of pairs) {
    const p = f.at(u, 0, 0.45), x = p.x, zz = p.z;
    if (!detail) turned(kit, x, zz, [[0.25, l(1.78)], [0.25, l(1.86)], [0.21, l(1.95)]], n);
    turned(kit, x, zz, [[0.195, l(1.9)], [0.2, l(2.9)], [0.165, l(4.7)]], n);
    if (!detail) turned(kit, x, zz, [[0.165, l(4.66)], [0.2, l(4.7)], [0.165, l(4.74)], [0.17, l(4.84)], [0.25, l(4.94)]], n);
    f.block(u - 0.26, u + 0.26, l(4.94), l(5.05), 0.19, 0.71);
    turned(kit, x, zz, detail ? [[0.17, l(6.18)], [0.17, l(7.2)], [0, l(8.4)]] : [[0.24, l(6.18)], [0.24, l(6.28)], [0.2, l(6.3)], [0.2, l(6.72)], [0.26, l(6.76)], [0.26, l(6.84)], [0.13, l(6.92)], [0.24, l(7.1)], [0.24, l(7.56)], [0.06, l(8.22)]], 4, Math.PI / 4);
    if (!detail) turned(kit, x, zz, [[0.02, l(8.18)], [0.1, l(8.27)], [0.1, l(8.36)], [0, l(8.44)]], 6);
  }
  // the upper storey, a panel with the cross in a ring between two pilasters
  b(-1.46, 1.46, 5.75, 6.18, 0.36); b(-1.45, 1.45, 6.18, 8.4, 0.12);
  for (const s of [-1, 1]) { b(s * 1.24 - 0.18, s * 1.24 + 0.18, 6.18, 8.2, 0.26); b(s * 1.24 - 0.24, s * 1.24 + 0.24, 8.2, 8.4, 0.34); }
  b(-1.5, 1.5, 8.4, 8.72, 0.34); b(-1.66, 1.66, 8.72, 8.86, 0.52);
  const cy = l(7.31), ring = (r: number, d: number, m: number) => Array.from({ length: m }, (_, i) => f.at(Math.cos(i / m * Math.PI * 2) * r, cy + Math.sin(i / m * Math.PI * 2) * r, d)), m = detail ? 10 : 32;
  const flat = (r0: number, r1: number, d0: number, d1: number) => { const A = ring(r0, d0, m), B = ring(r1, d1, m); for (let i = 0; i < m; i++) kit.quad(A[i], A[(i + 1) % m], B[(i + 1) % m], B[i], f.out); };
  flat(0.98, 0.98, 0.12, 0.2); flat(0.86, 0.98, 0.2, 0.2);
  kit.material = 'stoneDark'; kit.fan(ring(0.86, 0.14, m), f.out);
  if (!detail) for (let i = 0; i < m; i++) { const A = ring(0.86, 0.14, m), B = ring(0.86, 0.2, m); kit.quad(A[i], A[(i + 1) % m], B[(i + 1) % m], B[i]); }
  kit.material = 'limeOld';
  for (let k = 0; k < 4; k++) { // a cross pattée: arms narrow in the middle, hollow at the sides, wide at the ring
    const a = k * Math.PI / 2, q = (r: number, w: number) => f.at(Math.cos(a) * r - Math.sin(a) * w, cy + Math.sin(a) * r + Math.cos(a) * w, 0.19), steps = detail ? 1 : 6, wide = (t: number) => 0.07 + 0.43 * t ** 2.4;
    for (let i = 0; i < steps; i++) { const [t, s] = [i / steps, (i + 1) / steps], r = (x: number) => 0.7 * x; kit.quad(q(r(t), -wide(t)), q(r(t), wide(t)), q(r(s), wide(s)), q(r(s), -wide(s)), f.out); }
  }
  // two pieces of a round pediment that end in scrolls, a small block between them
  kit.material = 'stone';
  const N = detail ? 2 : 7, arc = (t: number) => { const a = 0.98 - t * 0.62; return [Math.sin(a) * 2.2, 8.86 + (Math.cos(a) - Math.cos(0.98)) * 1.9] as const; };
  for (const s of [-1, 1]) {
    for (let i = 0; i < N; i++) {
      const [u0, y0] = arc(i / N), [u1, y1] = arc((i + 1) / N), th = 0.24, low = (y: number) => Math.max(8.86, y - th), P = (u: number, y: number, d: number) => f.at(s * u, l(y), d);
      kit.quad(P(u0, low(y0), 0.5), P(u1, low(y1), 0.5), P(u1, y1, 0.5), P(u0, y0, 0.5), f.out); kit.quad(P(u0, y0, 0), P(u1, y1, 0), P(u1, y1, 0.5), P(u0, y0, 0.5), v3(s * u0, 1.2, 0)); kit.quad(P(u0, low(y0), 0.2), P(u1, low(y1), 0.2), P(u1, low(y1), 0.5), P(u0, low(y0), 0.5), DOWN);
      kit.quad(P(u0, 8.86, 0.2), P(u1, 8.86, 0.2), P(u1, low(y1), 0.2), P(u0, low(y0), 0.2), f.out);
    }
    if (!detail) { const r = [[0.02, 0.5], [0.1, 0.44], [0.23, 0.5]] as const, seg = 12; // the scroll, a drum seen from the front
      const R = (rad: number, d: number, i: number) => f.at(s * 0.68 + Math.cos(i / seg * 2 * Math.PI) * rad, l(9.12) + Math.sin(i / seg * 2 * Math.PI) * rad, d);
      for (let i = 0; i < seg; i++) { for (let k = 0; k < 2; k++) kit.quad(R(r[k][0], r[k][1], i), R(r[k][0], r[k][1], i + 1), R(r[k + 1][0], r[k + 1][1], i + 1), R(r[k + 1][0], r[k + 1][1], i), f.out); kit.quad(R(0.24, 0.1, i), R(0.24, 0.1, i + 1), R(0.24, 0.5, i + 1), R(0.24, 0.5, i), f.at(Math.cos((i + .5) / seg * 2 * Math.PI), Math.sin((i + .5) / seg * 2 * Math.PI), 0).sub(f.at(0, 0, 0))); }
    }
  }
  b(-0.36, 0.36, 8.86, 9.36, 0.28); b(-0.42, 0.42, 9.36, 9.46, 0.36);
}

/** The window of the upper choir under its hood, broken upward in the middle. */
function choirWindow(f: Facade, o: Hole, detail: Detail, bars: boolean) {
  if (detail) return;
  const { kit } = f, P = (u: number, y: number, d: number) => f.at(u, l(y), d);
  kit.material = 'lead';
  const top = o.spring + o.rise * 0.8;
  if (bars) for (const u of [-0.44, 0, 0.44]) f.block(u - 0.03, u + 0.03, o.y0, u ? o.spring + o.rise * 0.8 : o.spring + o.rise, -0.26, -0.2, false, false);
  if (bars) for (let i = 1; i < 6; i++) { const y = o.y0 + (top - o.y0) * i / 6; f.block(-o.half, o.half, y - 0.025, y + 0.025, -0.26, -0.2, false, false); }
  kit.material = 'stone';
  f.block(-1.2, 1.2, l(9.5), l(9.66), 0, 0.2); for (const s of [-1, 1]) f.block(s * 1.17 - 0.1, s * 1.17 + 0.1, l(12.6), l(13.4), 0, 0.12);
  const line = [[-1.45, 13.62], [-0.92, 13.62], [0, 13.98], [0.92, 13.62], [1.45, 13.62]] as const, th = 0.2, d = 0.34;
  for (let i = 0; i < 4; i++) { const [a, y0] = line[i], [c, y1] = line[i + 1]; kit.quad(P(a, y0, d), P(c, y1, d), P(c, y1 + th, d), P(a, y0 + th, d), f.out); kit.quad(P(a, y0 + th, 0), P(c, y1 + th, 0), P(c, y1 + th, d), P(a, y0 + th, d), UP); kit.quad(P(a, y0, 0), P(c, y1, 0), P(c, y1, d), P(a, y0, d), DOWN); }
  for (const s of [-1, 1]) { const e = s * 1.45; kit.quad(P(e, 13.62, 0), P(e, 13.62, d), P(e, 13.82, d), P(e, 13.82, 0), v3(s, 0, 0)); }
  f.block(-1.12, 1.12, l(13.3), l(13.62), 0, 0.1); kit.tri(P(-0.92, 13.62, 0.1), P(0.92, 13.62, 0.1), P(0, 13.98, 0.1), f.out);
}

function west(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  const f = facade(kit, AXIS, FACE, 0, 1), low = under(ground, [NORTH_SIDE, FACE, SOUTH_SIDE, FACE + 1]), P = (u: number, y: number) => f.at(u, y, 0), m = 1.6, t = l(TOP), h = l(13.75);
  const door = hole(0, 2.2, l(0.1), l(4.43), 0), big = hole(0, 1.76, l(9.66), l(13.02), 0.27), small = hole(-6.83, 0.6, l(7.95), l(8.75), 0);
  kit.material = 'white';
  if (detail) f.panel(-m, m, low, h, 0); else { f.wall(-m, m, low, l(7), [door], 1, { depth: 0.36, reveal: 'stone' }); f.wall(-m, m, l(7), h, [big], 8, { depth: 0.3, reveal: 'stone', back: 'glass' }); }
  kit.material = 'white'; pierced(f, -HN, -m, low, t, [[small]], detail, glass); kit.material = 'white'; f.panel(m, HS, low, t, 0);
  for (const [a, b] of [[-7.3, -m], [7.3, m]]) { kit.tri(P(a, t), P(b, t), P(b, gable(b)), f.out); }
  kit.quad(P(-m, h), P(m, h), P(m, gable(m)), P(-m, gable(m)), f.out); kit.tri(P(-m, gable(m)), P(m, gable(m)), P(0, gable(0)), f.out);
  if (detail) { kit.material = 'glass'; f.fill(big, 0.05, detail === 1 ? 6 : 1); }
  if (detail < 2) { kit.material = 'stone'; f.surround(big, 0.22, 0.12, detail ? 4 : 8); if (!detail) sash(f, small); }
  choirWindow(f, big, detail, year < REBUILT);
  // the thin edge of the gable, and its back over the roof
  kit.material = 'stone';
  for (const s of [-1, 1]) {
    const a = s * 7.3, up = v3(s * PITCH, 1, 0), q = (u: number, dy: number, d: number) => f.at(u, gable(u) + dy, d);
    kit.quad(q(a, 0.1, 0.08), q(0, 0.1, 0.08), q(0, 0.1, -0.25), q(a, 0.1, -0.25), up);
    if (detail < 2) { kit.quad(q(a, -0.01, 0.08), q(0, -0.01, 0.08), q(0, 0.1, 0.08), q(a, 0.1, 0.08), f.out); kit.quad(q(a, -0.01, 0), q(0, -0.01, 0), q(0, -0.01, 0.08), q(a, -0.01, 0.08), DOWN); }
    kit.material = 'white'; kit.quad(f.at(a, t, -0.25), f.at(0, t, -0.25), q(0, 0.1, -0.25), q(a, 0.1, -0.25), f.out.clone().negate()); kit.material = 'stone';
  }
  // the piers and what stands on them
  for (const [a, b] of [[-HN, -7.36], [HS - 1.33, HS]]) {
    kit.material = 'stoneOld'; if (detail < 2) f.block(a, b, low, l(BELT), 0, 0.1); else f.panel(a, b, low, l(BELT), 0.05);
    const c = (a + b) / 2, g = facade(kit, AXIS + c, FACE, 0, 1); crown(g, -(b - a) / 2, (b - a) / 2, detail);
  }
  if (detail < 2) { const x = NORTH_SIDE + 0.68, z = FACE - 0.55; kit.material = 'stone'; kit.box(x, z, l(TOP), l(13.05), 0.45, 0.45); if (!detail) { kit.box(x, z, l(TOP), l(12.1), 0.52, 0.52); kit.box(x, z, l(13.05), l(13.2), 0.54, 0.54); } turned(kit, x, z, [[0.2, l(13.18)], [0.36, l(13.35)], [0.33, l(13.45)], [0.05, l(14.65)]], detail ? 4 : 8, Math.PI / 4); }
  portal(f, detail);
  // since the platform went the lane falls away under the pedestals: they go down to it
  if (year >= REBUILT && detail < 2) { kit.material = 'stone'; for (const c of [-2.05, 2.05]) f.block(c - 0.7, c + 0.7, low, l(-0.35), 0, 0.86); }
}

/** The long side over the Couraça. */
function south(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  const f = facade(kit, SOUTH_SIDE, 0, 1, 0), low = under(ground, [SOUTH_SIDE, EAST_END, SOUTH_SIDE + 1, FACE]), us = [8.4, 14, 19.6], sq = (u: number, w: number, y0: number, y1: number): Hole => hole(u, w, l(y0), l(y1), 0);
  const rows: Rows = [us.map((u) => sq(u, 1.35, 3.7, 6.85)), [sq(4, 0.6, 7.6, 9.15), ...us.map((u) => sq(u, 0.95, 7.7, 9.05))]];
  kit.material = 'white'; pierced(f, -FACE, -EAST_END, low, l(BELT), rows, detail, glass);
  if (!detail) for (const r of rows) for (const o of r) sash(f, o);
  if (detail === 2) { kit.material = 'glass'; for (const o of rows[0]) f.fill(o, 0.05, 1); }
  kit.material = 'white'; f.panel(-FACE, -EAST_END, l(BELT), l(TOP), 0); crown(f, -FACE, -EAST_END, detail);
  kit.material = 'stoneOld'; if (detail < 2) { f.block(-FACE - 0.1, 0.5, low, l(BELT), 0, 0.1); f.block(-EAST_END - 0.9, -EAST_END, low, l(BELT), 0, 0.1); }
  if (detail < 2) { // the sloping foot of the corner
    const x0 = SOUTH_SIDE - 1.5, x1 = SOUTH_SIDE, z0 = FACE - 1.6, z1 = FACE, y = l(-0.3), e = 0.6, a = [v3(x0, y, z1 + 0.1), v3(x1 + 0.1, y, z1 + 0.1), v3(x1 + 0.1, y, z0)], b = [v3(x0 - 0.2, low, z1 + e), v3(x1 + e, low, z1 + e), v3(x1 + e, low, z0 - 0.2)];
    kit.quad(b[0], b[1], a[1], a[0], v3(0, 0.2, 1)); kit.quad(b[1], b[2], a[2], a[1], v3(1, 0.2, 0)); kit.quad(b[0], a[0], v3(x0, y, z1), v3(x0 - 0.2, low, z1), v3(-1, 0, 0)); kit.quad(b[2], a[2], v3(x1, y, z0), v3(x1, low, z0 - 0.2), v3(0, 0, -1));
  }
  const deck = l(12.05), z0 = EAST_END, z1 = FACE - 0.55, ledge = SOUTH_SIDE - 1.3;
  kit.material = 'stone'; kit.quad(v3(ledge, l(TOP), z0), v3(SOUTH_SIDE, l(TOP), z0), v3(SOUTH_SIDE, l(TOP), FACE), v3(ledge, l(TOP), FACE), UP);
  if (year >= FALLEN) { // the terrace, since the works of 2010-16 sunk behind a broad parapet of pale stone
    kit.material = year >= REBUILT ? 'marble' : 'paving'; kit.quad(v3(NAVE_S, deck, z0), v3(SOUTH_SIDE - 0.1, deck, z0), v3(SOUTH_SIDE - 0.1, deck, FACE), v3(NAVE_S, deck, FACE), UP);
    kit.box(SOUTH_SIDE - 0.65, (z0 + z1) / 2, l(TOP), l(12.61), 0.57, (z1 - z0) / 2); kit.material = 'white'; facade(kit, 0, FACE, 0, 1).panel(NAVE_S, SOUTH_SIDE - 0.1, l(TOP) - 0.1, deck, 0); return;
  }
  loggia(kit, detail, deck, z0, FACE);
}

/** The open gallery on the roof: slim stone columns on pedestals, iron rails between them, a bench along the wall, a tiled lean-to over all. */
function loggia(kit: MeshKit, detail: Detail, deck: number, z0: number, z1: number) {
  const BACK = NAVE_S, x = SOUTH_SIDE - 0.4, top = l(14.98), room = z1 - 2.5, f = facade(kit, x, 0, 1, 0), wallFace = facade(kit, BACK, 0, 1, 0);
  kit.material = 'paving'; kit.quad(v3(BACK, deck, z0), v3(x, deck, z0), v3(x, deck, room), v3(BACK, deck, room), UP);
  kit.material = 'white'; wallFace.panel(-room, -z0, deck, top, 0);
  // the room over the corner, with a window to each street
  const r0 = SOUTH_SIDE - 2.55, w = facade(kit, (r0 + SOUTH_SIDE) / 2, z1 - 0.05, 0, 1), s = facade(kit, SOUTH_SIDE - 0.05, 0, 1, 0), high = l(14.75), win = (u: number): Hole => hole(u, 0.95, l(13), l(14.05), 0), look = { ...glass, back: 'dark' };
  kit.material = 'white'; pierced(w, -1.275, 1.275, l(TOP) - 0.1, high, [[win(-0.1)]], detail, look); kit.material = 'white'; pierced(s, -z1 + 0.05, -room, l(TOP) - 0.1, high, [], detail, look);
  kit.material = 'white'; facade(kit, 0, room, 0, -1).panel(-SOUTH_SIDE + 0.05, -r0, deck, high, 0); facade(kit, r0, 0, -1, 0).panel(room, z1 - 0.05, l(12), high, 0);
  kit.material = 'stone'; if (detail < 2) { w.block(-1.35, 1.35, high - 0.14, high, 0, 0.12); s.block(-z1 - 0.05, -room, high - 0.14, high, 0, 0.12); }
  kit.material = 'tile'; pyramid(kit, [r0, room, SOUTH_SIDE - 0.05, z1 - 0.05], high, high + 0.75, 0.22, detail === 0 ? 1 : detail);
  // its roof lies on the nave in the north and runs into the roof of the college in the east; the west end is walled up, inside and out
  leanTo(kit, [MEET, z0 - 5, SOUTH_SIDE - 0.25, room], 'r', EAVE, galleryAt(MEET), detail, { over: 0.55, ends: false });
  kit.material = 'white'; kit.tri(v3(MEET, naveAt(MEET), room), v3(r0, naveAt(r0), room), v3(r0, galleryAt(r0), room), v3(0, 0, 1)); kit.quad(v3(BACK, deck, room), v3(r0, deck, room), v3(r0, galleryAt(r0) - 0.02, room), v3(BACK, top - 0.02, room), v3(0, 0, -1));
  if (detail === 2) { kit.material = 'stoneDark'; f.panel(-room, -z0, l(TOP), l(12.7), 0); return; }
  kit.material = 'timber'; kit.quad(v3(BACK, l(14.82), z0), v3(SOUTH_SIDE - 0.25, l(14.32), z0), v3(SOUTH_SIDE - 0.25, l(14.32), room), v3(BACK, l(14.82), room), DOWN);
  f.block(-room, -z0, l(14.28), l(14.5), -0.12, 0.12);
  const zs = [-6.2, -9.4, -12.6, -15.7, -18.9].concat(-3), n = detail ? 4 : 8; kit.material = 'stone';
  f.block(-room, -z0, l(TOP), l(12.3), -0.18, 0.18);
  for (const z of zs) {
    kit.box(x, z, l(12.3), l(12.98), 0.2, 0.2); if (!detail) kit.box(x, z, l(12.98), l(13.06), 0.25, 0.25);
    turned(kit, x, z, detail ? [[0.12, l(12.98)], [0.1, l(14.28)]] : [[0.17, l(13.06)], [0.17, l(13.12)], [0.125, l(13.17)], [0.13, l(13.5)], [0.105, l(14.08)], [0.15, l(14.12)], [0.11, l(14.15)], [0.17, l(14.22)]], n); if (!detail) kit.box(x, z, l(14.2), l(14.28), 0.19, 0.19);
  }
  kit.material = 'iron';
  f.block(-room, -z0, l(12.94), l(12.98), -0.02, 0.02);
  if (!detail) { f.block(-room, -z0, l(12.36), l(12.39), -0.015, 0.015); for (let u = -room + 0.2; u < -z0; u += 0.24) f.panel(u - 0.012, u + 0.012, l(12.36), l(12.95), 0.005); kit.material = 'stone'; kit.box(BACK + 0.22, (z0 + room) / 2, deck, l(12.5), 0.22, (room - z0) / 2); }
}

/** The roof of the nave, its slopes unlike: down to the chapels in the north, and to the gallery in the south. */
function nave(kit: MeshKit, detail: Detail, year: number) {
  const now = year >= REBUILT, tile = now ? 'marble' : 'tile', z0 = -28.6, z1 = FACE - 0.22, ridge = RIDGE, n = FOOT, sx = NAVE_S, s = naveAt(sx);
  kit.material = tile;
  kit.quad(v3(NAVE_N, n, z0), v3(NAVE_N, n, z1), v3(AXIS, ridge, z1), v3(AXIS, ridge, z0), v3(-0.5, 1, 0)); kit.quad(v3(sx, s, z0), v3(sx, s, z1), v3(AXIS, ridge, z1), v3(AXIS, ridge, z0), v3(0.6, 1, 0));
  if (year < FALLEN) { const x = SOUTH_SIDE - 2.55, y = naveAt(x); kit.quad(v3(x, y, FACE - 2.5), v3(x, y, z1), v3(sx, s, z1), v3(sx, s, FACE - 2.5), v3(0.6, 1, 0)); }
  // the slope runs on to the belfry before the end of the library
  const [, bx] = BELFRY, low = n - 0.6 * (NAVE_N - bx); kit.quad(v3(bx, low, BELFRY_BACK), v3(bx, low, z1), v3(NAVE_N, n, z1), v3(NAVE_N, n, BELFRY_BACK), v3(-0.5, 1, 0));
  if (detail === 0) kit.beam(v3(AXIS, ridge + 0.02, z0), v3(AXIS, ridge + 0.02, z1), 0.3, 0.2, UP, [true, true]);
  kit.material = 'white'; if (year >= FALLEN) facade(kit, NAVE_S, 0, 1, 0).panel(-z1, -EAST_END, l(12), s, 0);
  // over the north chapels: the library's walls since 1700, before that a low roof under the nave
  const g = facade(kit, NAVE_N, 0, 1, 0), high = now ? 17.3 : 16.6, e = -2.5;
  kit.quad(v3(bx, low - 0.1, e), v3(NAVE_N, low - 0.1, e), v3(NAVE_N, high, e), v3(bx, now ? high : high + 0.36, e), v3(0, 0, 1));
  if (year >= LIBRARY) {
    g.panel(2.5, -EAST_END, n - 0.3, high, 0);
    if (now) { kit.material = 'marble'; kit.quad(v3(NORTH_SIDE, high, EAST_END), v3(NAVE_N, high, EAST_END), v3(NAVE_N, high, -2.5), v3(NORTH_SIDE, high, -2.5), UP); kit.material = 'white'; facade(kit, NORTH_SIDE, 0, -1, 0).panel(EAST_END, -2.5, 16, high, 0); }
  } else {
    facade(kit, NAVE_N, 0, -1, 0).panel(EAST_END, -2.5, l(11), n, 0);
    tiled(kit, [NORTH_SIDE, -7.4, NAVE_N, -2.5], 16.6, 17.4, 'z', detail, { over: 0.2, ends: ['gable', 'open'] }); kit.material = 'white'; g.panel(2.5, 7.4, n - 0.3, 16.6, 0); facade(kit, (NORTH_SIDE + NAVE_N) / 2, -7.4, 0, -1).panel(-(NAVE_N - NORTH_SIDE) / 2, (NAVE_N - NORTH_SIDE) / 2, l(10), 16.6, 0);
  }
}

/** The belfry in the corner between the gable and the college. */
function tower(kit: MeshKit, detail: Detail, year: number) {
  const now = year >= REBUILT, [x0, x1] = BELFRY, z1 = FACE - 0.45, z0 = BELFRY_BACK, X = (x0 + x1) / 2, Z = (z0 + z1) / 2, hx = (x1 - x0) / 2, hz = (z1 - z0) / 2;
  for (const [x, z, nx, nz, h] of [[X, z1, 0, 1, hx], [X, z0, 0, -1, hx], [x1, Z, 1, 0, hz], [x0, Z, -1, 0, hz]] as const) {
    const f = facade(kit, x, z, nx, nz);
    const bell = hole(0, 1.05, l(14.9), l(15.88), 0.52); kit.material = 'white';
    if (nz === 1 && !detail) { // a second, blind arch under the first looks over the gable
      const under = hole(0, 0.95, l(12.8), l(13.72), 0.475); f.wall(-h, h, l(11), l(14.63), [under], 8, { depth: 0.5, reveal: 'stone', back: 'white' }); kit.material = 'stone'; f.surround(under, 0.17, 0.06, 8); kit.material = 'white';
    } else f.panel(-h, h, l(11), l(14.63), 0);
    if (!detail) { // the room of the bell from within
      const w = facade(kit, x - nx * 0.42, z - nz * 0.42, -nx, -nz), k = h - 0.42; w.panel(-k, -0.53, l(14.63), l(16.6), 0); w.panel(0.53, k, l(14.63), l(16.6), 0); w.panel(-0.53, 0.53, l(16.38), l(16.6), 0);
    }
    if (detail) { f.panel(-h, h, l(14.63), l(16.7), 0); kit.material = 'dark'; f.fill(bell, 0.05, detail === 1 ? 5 : 2); } else f.wall(-h, h, l(14.63), l(16.7), [bell], 8, { depth: 0.42, reveal: 'stone' });
    if (detail === 2) continue;
    kit.material = 'stone'; if (!detail) f.surround(bell, 0.15, 0.07, 8);
    for (const s of [-1, 1]) { const u = s * (h - 0.24); f.block(u - 0.24, u + 0.24, l(14.76), l(16.55), 0, 0.1); if (!detail) { f.block(u - 0.28, u + 0.28, l(14.76), l(14.94), 0, 0.15); f.block(u - 0.28, u + 0.28, l(16.44), l(16.6), 0, 0.15); f.block(s * 0.62 - 0.14, s * 0.62 + 0.14, l(15.82), l(15.93), 0, 0.1); } }
    f.block(-h - 0.1, h + 0.1, l(14.63), l(14.76), 0, 0.1); f.block(-h - 0.14, h + 0.14, l(16.6), l(16.72), 0, 0.14);
  }
  if (!detail) { kit.material = 'white'; kit.quad(v3(x0, l(14.66), z0), v3(x1, l(14.66), z0), v3(x1, l(14.66), z1), v3(x0, l(14.66), z1), UP); kit.quad(v3(x0, l(16.6), z0), v3(x1, l(16.6), z0), v3(x1, l(16.6), z1), v3(x0, l(16.6), z1), DOWN); }
  if (!detail && !now) { kit.material = 'bronze'; turned(kit, X, Z, [[0.4, l(15.05)], [0.33, l(15.2)], [0.24, l(15.6)], [0.12, l(15.78)], [0, l(15.8)]], 12); kit.material = 'timberDark'; kit.box(X, Z, l(15.8), l(15.92), hx - 0.4, 0.06); }
  kit.material = 'white'; kit.quad(v3(x0, l(16.7), z0), v3(x1, l(16.7), z0), v3(x1, l(16.7), z1), v3(x0, l(16.7), z1), UP);
  // a low roof straight on the cornice, below the tips of the pinnacles (laser survey; photograph of 2017)
  kit.material = now ? 'marble' : 'tile'; pyramid(kit, [x0 + 0.06, z0 + 0.06, x1 - 0.06, z1 - 0.06], l(16.72), l(17.95), 0, detail === 0 ? 1 : detail);
  if (detail === 2) return;
  kit.material = 'stone'; if (!now) turned(kit, X, Z, [[0.16, l(17.8)], [0.1, l(18.12)], [0.06, l(18.15)], [0.06, l(18.45)]], 4, Math.PI / 4);
  for (const a of [-1, 1]) for (const b of [-1, 1]) turned(kit, X + a * (hx - 0.2), Z + b * (hz - 0.2), detail ? [[0.16, l(16.7)], [0, l(18.1)]] : [[0.17, l(16.72)], [0.17, l(17.28)], [0.22, l(17.32)], [0.1, l(17.4)], [0.16, l(17.58)], [0.03, l(17.98)], [0.08, l(18.05)], [0, l(18.15)]], 4, Math.PI / 4);
}

/** The platform before the door and the stair down along the front behind a low wall: nine steps, a rough landing, and the flight to the street. */
function stair(kit: MeshKit, ground: Ground, detail: Detail) {
  const f = facade(kit, 0, FACE, 0, 1), [p0, p1] = PLATFORM, foot = (x: number) => Math.min(ground(x, FACE), ground(x, FACE + LANDING)) - 0.6;
  kit.material = 'stone'; f.block(p0, p1, Math.min(foot(p0), foot(p1)), SILL, 0, LANDING);
  if (detail === 2) { return; }
  const [x0, x1] = STAIR, { from, to, high, low } = OLD_LANDING, o = LANDING - 0.35;
  for (const [a, b, y0, y1, n] of [[x0, from, SILL, high, 9], [to, x1, low, STAIR_LOW, 13]] as const) {
    const m = detail ? Math.ceil(n / 3) : n, run = (b - a) / m;
    for (let i = 0; i < m; i++) { const u = a + i * run, y = y0 - (i + 1) * (y0 - y1) / m; f.block(u, u + run, Math.min(foot(u + run), y - 0.3), y, 0, o); }
  }
  // the landing, a little down to the street; its last flag is the first step of the flight below
  const q = (x: number, h: number, d: number) => f.at(x, h, d), quad = (x: number, y: number, xx: number, yy: number) => kit.quad(q(x, y, o), q(xx, yy, o), q(xx, yy, 0), q(x, y, 0), UP);
  f.block(from, to, foot(to), low, 0, o); quad(from, high, to, low);
  // the wall outside the steps goes down with them, with a post at the top, on the landing and at the street
  const up = 0.45, y = (x: number) => stairAt(x) + up, stops = [x0, from, to, x1];
  for (let i = 1; i < stops.length; i++) {
    const [a, b] = [stops[i - 1], stops[i]];
    kit.quad(q(a, foot(a), o + 0.35), q(b, foot(b), o + 0.35), q(b, y(b), o + 0.35), q(a, y(a), o + 0.35), f.out); kit.quad(q(a, y(a) - 0.95, o), q(b, y(b) - 0.95, o), q(b, y(b), o), q(a, y(a), o), f.out.clone().negate()); kit.quad(q(a, y(a), o), q(b, y(b), o), q(b, y(b), o + 0.35), q(a, y(a), o + 0.35), UP);
  }
  kit.quad(q(x1, foot(x1), o), q(x1, foot(x1), o + 0.35), q(x1, y(x1), o + 0.35), q(x1, y(x1), o), v3(1, 0, 0));
  for (const x of [x0, to - 0.2, x1]) { const z = FACE + o + 0.175; kit.box(x, z, stairAt(x) - 0.8, stairAt(x) + 0.8, 0.24, 0.24); if (!detail) kit.box(x, z, stairAt(x) + 0.8, stairAt(x) + 0.9, 0.29, 0.29); }
  f.block(p0 + 0.24, p1 - 0.24, SILL, SILL + 0.45, LANDING - 0.35, LANDING);
  if (!detail) f.block(-1.35 + AXIS, 1.35 + AXIS, SILL, l(0.1), -0.3, 0.42);
}

/** The street before the foot of the steps, from the heights of the laser survey over into the land. */
function apron(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  kit.material = 'cobbles';
  const y = (x: number, z: number) => apronAt(x, z, ground(x, z) + 0.03, year);
  for (const [x0, z0, x1, z1] of apronBoxes(year)) {
    const size = [0.6, 1.2, 5][detail], n = Math.ceil((x1 - x0) / size), m = Math.ceil((z1 - z0) / size), p = (i: number, k: number) => { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * k / m; return v3(x, y(x, z), z); };
    for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) kit.quad(p(i, k + 1), p(i + 1, k + 1), p(i + 1, k), p(i, k), UP);
  }
}

/** Since the works: one step at the door, and where the lane drops to the Couraça two flights along it, askew to the front, between beds held by white walls. */
function garden(kit: MeshKit, ground: Ground, detail: Detail) {
  const { at, turn, land: [a, b], foot, wide, high, mid, low, slab } = STEPS;
  kit.material = 'stone'; facade(kit, 0, 0, 0, 1).block(-1.35 + AXIS, 1.35 + AXIS, SILL - 1, detail === 2 ? SILL : l(0.1), FACE - 0.3, FACE + 0.45); kit.material = 'concrete';
  const s = facade(kit, at[0], at[1], Math.sin(turn), Math.cos(turn)), rings = bedRings();
  const down = Math.min(low - 0.4, ...[...rings, slabRing()].flat().map(([x, z]) => ground(x, z) - 0.5));
  for (const [u0, u1, y0, y1, n] of [[0, a, high, mid, 10], [b, foot, mid, low, 7]] as const) {
    const m = detail === 2 ? 1 : detail ? 3 : n, run = (u1 - u0) / m;
    for (let i = 0; i < m; i++) s.block(u0 + i * run, u0 + (i + 1) * run, down, y0 + (y1 - y0) * (i + (m === 1 ? 0.5 : 1)) / m, 0, wide);
  }
  // the edge of the lane over the first step, as high as the lane comes there
  for (let i = 0, m = [5, 2, 1][detail]; i < m; i++) {
    const v0 = wide * i / m, v1 = wide * (i + 1) / m, y = Math.max(high, ...[v0, v1].map((v) => { const [x, z] = stepsPoint(-0.1, v); return Math.min(high + 0.6, ground(x, z) + 0.03); }));
    s.block(-0.3, 0.01, down, y, v0, v1); const q = [[-0.3, v0], [0.01, v0]].map(([u, v]) => stepsPoint(u, v)); kit.quad(v3(q[1][0], down, q[1][1]), v3(q[0][0], down, q[0][1]), v3(q[0][0], y, q[0][1]), v3(q[1][0], y, q[1][1]), v3(-Math.sin(turn), 0, -Math.cos(turn)));
  }
  s.block(a, b, down, mid, 0, wide); if (detail < 2) s.block(foot, slab, down, low - 0.02, 0, wide);
  for (const [i, ring] of rings.entries()) {
    const top = (p: P) => bedTop(i, p[0], p[1]), mx = ring.reduce((n, p) => n + p[0], 0) / 4, mz = ring.reduce((n, p) => n + p[1], 0) / 4;
    for (const [k, p] of ring.entries()) {
      const q = ring[(k + 1) % 4], e = Math.hypot(q[0] - p[0], q[1] - p[1]); let nx = (q[1] - p[1]) / e, nz = (p[0] - q[0]) / e;
      if (nx * (p[0] - mx) + nz * (p[1] - mz) < 0) { nx = -nx; nz = -nz; }
      kit.material = 'white'; kit.quad(v3(p[0], down, p[1]), v3(q[0], down, q[1]), v3(q[0], top(q), q[1]), v3(p[0], top(p), p[1]), v3(nx, 0, nz));
      // where the lane beyond lies higher than the bed, that wall goes up with it
      if (k && (i || k === 3)) for (let n = 0, m = detail ? 2 : 6; n < m; n++) {
        const w = (t: number): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], u = w(n / m), v = w((n + 1) / m), out = 0.15, h = Math.min(top(u) + 1.8, Math.max(ground(u[0] + nx * out, u[1] + nz * out), ground(v[0] + nx * out, v[1] + nz * out)) + 0.12);
        if (h <= Math.min(top(u), top(v)) + 0.02) continue;
        const f = facade(kit, (u[0] + v[0]) / 2, (u[1] + v[1]) / 2, nx, nz), g = e / m / 2, y = Math.min(top(u), top(v)) - 0.1; f.block(-g, g, y, h, -0.22, 0.01);
        kit.quad(f.at(g, y, -0.22), f.at(-g, y, -0.22), f.at(-g, h, -0.22), f.at(g, h, -0.22), v3(-nx, 0, -nz));
      }
    }
    // toward the middle by the breadth of the wall
    const inner = ring.map((p): P => { const r = 0.32 / Math.hypot(p[0] - mx, p[1] - mz); return [p[0] + (mx - p[0]) * r, p[1] + (mz - p[1]) * r]; }), lid = (...c: P[]) => { const [p, q, r, t] = c.map((c) => v3(c[0], top(c), c[1])); kit.quad(p, q, r, t, UP); };
    if (detail === 2) { kit.material = 'hedge'; lid(ring[0], ring[1], ring[2], ring[3]); continue; }
    kit.material = 'concrete'; for (let k = 0; k < 4; k++) lid(ring[k], ring[(k + 1) % 4], inner[(k + 1) % 4], inner[k]);
    kit.material = 'bedEarth'; lid(inner[0], inner[1], inner[2], inner[3]);
    // low bushes, in clumps
    kit.material = 'hedge';
    const c = i ? 4 : 5, r = i ? 3 : 1;
    for (let m = 0; m < c; m++) for (let n = 0; n < r; n++) {
      const t = (m + 0.5) / c, w = (n + 0.5) / r, x = (inner[0][0] * (1 - t) + inner[1][0] * t) * (1 - w) + (inner[3][0] * (1 - t) + inner[2][0] * t) * w, z = (inner[0][1] * (1 - t) + inner[1][1] * t) * (1 - w) + (inner[3][1] * (1 - t) + inner[2][1] * t) * w;
      const y = top([x, z]), h = 0.35 + 0.25 * ((m * 7 + n * 3 + i) % 4) / 3, d = i ? 0.42 : 0.5; turned(kit, x, z, [[d * 0.85, y - 0.3], [d, y + h * 0.5], [d * 0.4, y + h], [0, y + h + 0.03]], detail ? 5 : 8);
    }
  }
  if (detail) return;
  // the iron hand-rails on both sides of the steps
  kit.material = 'iron';
  for (const v of [0.08, wide - 0.08]) {
    const stops = [0.02, a / 2, a, b, (b + foot) / 2, foot].map((u) => { const [x, z] = stepsPoint(u, v); return v3(x, stepsAt(x, z), z); });
    for (const p of stops) kit.box(p.x, p.z, p.y - 0.1, p.y + 0.92, 0.04, 0.04);
    for (let i = 1; i < stops.length; i++) for (const y of [0.5, 0.9]) kit.beam(stops[i - 1].clone().setY(stops[i - 1].y + y), stops[i].clone().setY(stops[i].y + y), 0.04, 0.04, UP);
  }
}

export const trindadeChurch: Builder = (kit, _it, ground, detail, year) => {
  west(kit, ground, detail, year); south(kit, ground, detail, year); nave(kit, detail, year); tower(kit, detail, year); (year < REBUILT ? stair : garden)(kit, ground, detail); apron(kit, ground, detail, year);
};
