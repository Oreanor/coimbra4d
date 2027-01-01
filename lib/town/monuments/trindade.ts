// The college of the Trinity (from 1575). A long range on the street in the north, a wide block across it from hill to lane, a small cloister a
// storey under the street beside the church, and a yard on the hill closed only by a wall in the south. Outline and roofs of the laser survey of
// July 2024; plans of the 17th century (after R. Lobo 1999) and of 2008 with photographs of 2005 in the University's "Planos directores" (2012),
// pp. 132-137; fronts and roof plan of the works of 2010-16 by Aires Mateus. The church is a model of its own. Dossier: dossiers/trindade.md.
// Heights are over 90.70 m, z outward to the street in the north, x to the west.
import type { Builder, Detail } from '../build.ts';
import type { Ground } from '../city.ts';
import { DOWN, facade, UP, v3, type Facade, type MeshKit } from './medievalKit.ts';
import { hole, leanTo, tiled, under, type Box, type Hole, type Rows } from './medievalParts.ts';
import { steps } from './modernParts.ts';
import { wall } from './santaRita.ts';
import { APRON_COURSES } from './altaWalk.ts';
import { BOX_END, BOX_FOOT, BOX_OUT, BOX_TOP, trindadeRoofs, YARD_EAVE } from './trindadeRoofs.ts';
import { CHURCH, CLOISTER, court, CROSS, DOOR, DOOR_HALF, DOOR_SILL, EAST, frontEnd, GATE, GATE_HALF, HALL, LIBRARY, NORTH, REBUILT, southEast, southWest, trindadePiers, WALK_TOP, walks, WALLED, well, WEST, WING, WING_END, YARD, yardWall } from './trindadePlan.ts';

const EAVES = 8.5, WELL_EAVES = 7.6;
type Four = readonly [number, number, number, number];
const row = (list: readonly Four[]): Hole[] => list.map(([u, w, y0, y1]) => hole(u, w, y0, y1, 0));
const same = (us: readonly number[], w: number, y0: number, y1: number): Hole[] => us.map((u) => hole(u, w, y0, y1, 0));

/** A strip of wall with an opening one can walk through. */
function gateway(f: Facade, u0: number, u1: number, y0: number, y1: number, o: Hole, detail: Detail) {
  const { kit } = f; kit.material = 'white';
  if (detail) { f.panel(u0, u1, y0, y1, 0); kit.material = 'dark'; f.fill(o, 0.06, 4); }
  else f.wall(u0, u1, y0, y1, [o], 8, { depth: 0.5, reveal: 'stone' });
  if (detail < 2) { kit.material = 'stone'; f.surround(o, 0.2, 0.1, detail ? 4 : 8); }
  if (!detail && o.rise) for (const s of [-1, 1]) f.block(o.u + s * (o.half + 0.12) - 0.2, o.u + s * (o.half + 0.12) + 0.2, o.spring - 0.12, o.spring + 0.06, 0, 0.18);
}
/** The top moulding where a wall is drawn in strips. */
function cornice(f: Facade, u0: number, u1: number, detail: Detail) {
  if (detail === 2) return;
  f.kit.material = 'stone'; f.block(u0, u1, EAVES - 0.68, EAVES - 0.54, 0, 0.12); f.block(u0, u1, EAVES - 0.54, EAVES - 0.42, 0, 0.26);
}
function pier(f: Facade, u: number, low: number, detail: Detail) { if (detail < 2) { f.kit.material = 'stone'; f.block(u - 0.45, u + 0.45, low, EAVES - 0.68, 0, 0.1); } }
/** A flat hood over a tall window. */
function hood(f: Facade, o: Hole, detail: Detail) { if (detail) return; f.kit.material = 'stone'; f.block(o.u - o.half - 0.32, o.u + o.half + 0.32, o.spring + 0.17, o.spring + 0.3, 0, 0.2); }

function streetFront(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  const f = facade(kit, 0, 0, 0, 1), low = under(ground, [EAST, -1, WEST, 1]), late = year >= WALLED;
  const plain = (u0: number, u1: number, rows: Rows, doors: readonly Hole[] = []) => wall(f, u0, u1, low, EAVES, rows, detail, doors, false);
  if (!late) plain(EAST, WEST, [row([[-34.3, 1, 3.2, 4.6], [-20, 1, 3, 4.4], [-6, 1, 2.6, 4], [3.7, 1, 2.4, 3.8]]), row([-31, -22, -13, 0.4, 9.2, 18.9, 33.4].map((u): Four => [u, 1, 5.7, 7.05]))]);
  else {
    const window = row([[-36.7, 1.15, 3.25, 5.95]]), old = row([[9.6, 1.2, 4.7, 7.15]]);
    plain(EAST, -35, [window], window);
    plain(-35, 8.2, [row([[-33.9, 1, 3.4, 4.9], [-30.7, 1.1, 2.8, 4.85], [-27.6, 1, 3.4, 4.9], [-21.6, 1, 2.95, 4.55], [-16.8, 1, 2.95, 4.5], [-12.3, 1, 2.95, 4.5], [-8.7, 1, 2.95, 4.5], [-0.5, 1, 2.35, 3.95], [1.8, 0.6, 3.6, 4], [5, 1.1, 1.1, 3.35], [6.4, 0.5, 3.15, 3.55]]),
      same([-34, -30.8, -27.7, -21.7, -16.8, -12.3, -5.8, 0.64, 4.9], 1, 5.7, 7.05)]);
    plain(8.2, 11, [old], old);
    plain(11, WEST, [row([[12, 1, 1.85, 3.15], [15.7, 1.15, 0.65, 2.8], [18.4, 2.3, 0.1, 3.15], [23.7, 1.2, 0.2, 2.75], [27.7, 1, -0.3, 2.3], [33.5, 1.25, -0.5, 2.6]]), same([14.2, 19, 23.7, 33.5], 1, 5.7, 7.05)]);
  }
  cornice(f, EAST, WEST, detail); pier(f, EAST + 0.45, low, detail); pier(f, WEST - 0.45, low, detail);
}

function eastFront(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  const f = facade(kit, EAST, 0, -1, 0), low = under(ground, [EAST - 1, WING_END, EAST, 0]), late = year >= WALLED, a = GATE - 1.4, b = GATE + 1.4, balcony = row([[-16.2, 1.2, 4.7, 7.15]]);
  wall(f, WING_END, a, low, EAVES, [row(late ? [[-28.9, 1.1, -1.3, 1.4], [-26.6, 1.15, 0.05, 1.4], [-22.6, 1.15, -0.45, 1.35]] : [[-27.9, 1, 0, 1.3], [-25.6, 1, 0, 1.3], [-21.5, 1.1, -0.3, 1.5]]), row([[-26.6, 1.15, 2.75, 4], [-22.6, 1.15, 2.75, 4.25]]), row([[-26.5, 1, 5.7, 7.05]])], detail, [], false);
  gateway(f, a, b, low, EAVES, hole(GATE, GATE_HALF * 2, 0.3, 4, 0.75), detail);
  wall(f, b, 0, low, EAVES, [row(late ? [[-13.5, 1.1, 0.95, 3.35], [-11.5, 1.1, 1.4, 3.25], [-5.7, 1.15, 2.05, 3.85], [-1.7, 0.8, 2.75, 3.2]] : [[-10.9, 1.1, 1.6, 3.2]]), [...balcony, ...row([[-5.7, 1, 5.7, 7.05]])]], detail, balcony, false);
  cornice(f, WING_END, 0, detail); pier(f, -0.45, low, detail);
  const s = facade(kit, (EAST + WING) / 2, WING_END, 0, -1); wall(s, -4.1, 4.1, under(ground, [EAST, WING_END - 1, WING, WING_END]), EAVES, [same([1.2], 0.9, 1.9, 3.3), same([1.2], 0.9, 5.7, 7.05)], detail);
}

function westFront(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  const f = facade(kit, WEST, 0, 1, 0), low = under(ground, [WEST, walks[1], WEST + 1, 0]), a = 16.15, end = 0.05 - frontEnd(year), // it runs to the face of the south wall
    tall = row([[5.15, 1.35, 0.55, 3.3], [9.4, 1.35, 0.55, 3.3], [13.7, 1.35, 0.55, 3.3]]);
  wall(f, 0, a, low, EAVES, [row([[2.5, 0.7, -1.5, -1], [5.15, 1, -2.6, -0.7], [9.4, 1.1, -3.4, -1.5], [14.35, 1.1, -2.9, -1.55]]), [...row([[2.1, 1.1, 1.55, 2.8]]), ...tall], same([2.1, 5.15, 9.4, 13.7], 1, 5.7, 7.15)], detail, [], false);
  for (const o of tall) hood(f, o, detail);
  // the porter's door, under its two windows
  gateway(f, a, end, low, -1, hole(-DOOR, DOOR_HALF * 2, DOOR_SILL, -2.25, 0), detail);
  wall(f, a, end, -1, EAVES, [same([17.25], 1.1, 1.55, 2.8), same([17.25], 1, 5.7, 7.15)], detail, [], false);
  cornice(f, 0, end, detail); pier(f, 0.45, low, detail);
  if (detail < 2) { kit.material = 'stone'; steps(f, -DOOR, DOOR_HALF + 0.35, DOOR_SILL, ground, detail, { landing: 0.9, spread: false, apron: APRON_COURSES }); }
}

/** The three faces of the yard, its ground, and the wall over the lane. */
function yard(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  const late = year >= WALLED, lane = year < REBUILT ? yardWall : [[southEast[0] + 0.06, southEast[1] + BOX_OUT] as const, ...yardWall.slice(1)], foot = -3, n = facade(kit, 0, NORTH, 0, -1), e = facade(kit, WING, 0, 1, 0), c = facade(kit, CROSS, 0, -1, 0);
  const us = late ? [0.85, -3.7, -7.9, -10.9, -14.8, -18.6, -22.5, -28.1] : [0.3, -4.4, -8.8, -15.7, -20.3, -24.3, -28.4], tall = [0, 1, 2, 7];
  const upper = us.map((x, i) => late && tall.includes(i) ? hole(-x, 1.2, 3.95, 6.4, 0) : hole(-x, 1, 5, 6.4, 0));
  wall(n, -CROSS, -WING, foot, EAVES, [late ? same(us.map((x) => -x), 1.15, 0.75, 3.2) : same([-0.4, 7, 15.8, 24], 1.1, 1.3, 3), upper], detail, late ? upper.slice(0, 3) : []);
  const a = -GATE - 1.4, b = -GATE + 1.4, high = (l: readonly number[]) => same(l, 1, 5.2, 6.6);
  wall(e, -NORTH, a, foot, EAVES, [row([[10, 1.1, 0.75, 2.9], [14, 1, 1.5, 2.9]]), high([10, 14])], detail, [], false);
  gateway(e, a, b, foot, 4.6, hole(-GATE, GATE_HALF * 2, YARD - 0.02, 4, 0.8), detail); wall(e, a, b, 4.6, EAVES, [high([-GATE])], detail, [], false);
  wall(e, b, -WING_END, foot, EAVES, [same([24, 27.4], 1, 1.5, 2.9), high([23.1, 27.1])], detail, [], false); cornice(e, -NORTH, -WING_END, detail);
  const arch = hole(-19.4, 1.7, 0.7, 3.5, 0.8);
  wall(c, lane[0][1], NORTH, foot, year < REBUILT ? EAVES : YARD_EAVE, [[...row([[-32.4, 1, 1.5, 3], [-29, 1.1, 0.75, 2.9], [-23.5, 1.1, 1.5, 3.1], [-14.5, 1.1, 0.75, 2.9], [-10.8, 1.1, 1.2, 2.9]]), arch], high([-31.8, -27.1, -22.5, -18.2, -13.9, -11])], detail);
  if (year >= REBUILT) { kit.material = 'white'; kit.tri(c.at(NORTH, YARD_EAVE, 0), c.at(-10, YARD_EAVE, 0), c.at(NORTH, EAVES - 0.05, 0), c.out); }
  if (detail < 2) { kit.material = 'timberDark'; c.fill(arch, detail ? 0.07 : -0.25, detail ? 4 : 8); }
  // the way through the east wing
  if (!detail) {
    const l = GATE - GATE_HALF, r = GATE + GATE_HALF, x0 = EAST + 0.4, x1 = WING - 0.4;
    kit.material = 'paving'; kit.quad(v3(EAST, 0.3, l), v3(WING, YARD, l), v3(WING, YARD, r), v3(EAST, 0.3, r), UP);
    kit.material = 'plaster'; kit.quad(v3(x0, 0.2, l), v3(x1, 0.2, l), v3(x1, 4.05, l), v3(x0, 4.05, l), v3(0, 0, 1)); kit.quad(v3(x0, 0.2, r), v3(x1, 0.2, r), v3(x1, 4.05, r), v3(x0, 4.05, r), v3(0, 0, -1)); kit.quad(v3(x0, 4.05, l), v3(x1, 4.05, l), v3(x1, 4.05, r), v3(x0, 4.05, r), DOWN);
  }
  kit.material = year >= REBUILT ? 'lawn' : 'earth';
  const edge = [[WING, NORTH], [CROSS, NORTH], ...yardWall, [WING, WING_END]] as const;
  for (let i = 1; i + 1 < edge.length; i++) kit.tri(v3(edge[0][0], YARD, edge[0][1]), v3(edge[i][0], YARD, edge[i][1]), v3(edge[i + 1][0], YARD, edge[i + 1][1]), UP);
  for (let i = 0; i + 1 < lane.length; i++) {
    const a = lane[i], b = lane[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l * 0.8, nz = -(b[0] - a[0]) / l * 0.8, out = v3(-nx, 0, -nz), top = 1.9, m = Math.max(1, Math.round(l / 8));
    kit.material = 'stoneOld';
    for (let k = 0; k < (detail === 2 ? 1 : m); k++) {
      const q = detail === 2 ? 1 : m, p = (t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] as const, s = p(k / q), e2 = p((k + 1) / q), low = Math.min(ground(s[0] - nx, s[1] - nz), ground(e2[0] - nx, e2[1] - nz)) - 0.8;
      kit.quad(v3(s[0], low, s[1]), v3(e2[0], low, e2[1]), v3(e2[0], top, e2[1]), v3(s[0], top, s[1]), out);
    }
    kit.quad(v3(a[0] + nx, 0.4, a[1] + nz), v3(b[0] + nx, 0.4, b[1] + nz), v3(b[0] + nx, top, b[1] + nz), v3(a[0] + nx, top, a[1] + nz), v3(nx, 0, nz));
    kit.material = 'stone'; kit.quad(v3(a[0], top, a[1]), v3(b[0], top, b[1]), v3(b[0] + nx, top, b[1] + nz), v3(a[0] + nx, top, a[1] + nz), UP);
  }
  if (detail) return;
  if (year >= 1641) { // the stone trough, dated 1641
    const x = -13, z = -20; kit.material = 'stone';
    for (const s of [-1, 1]) { kit.box(x + s * 1.1, z, YARD, YARD + 0.95, 0.13, 0.65); kit.box(x, z + s * 0.55, YARD, YARD + 0.85, 1, 0.12); }
    kit.material = 'water'; kit.quad(v3(x - 1, YARD + 0.6, z - 0.45), v3(x + 1, YARD + 0.6, z - 0.45), v3(x + 1, YARD + 0.6, z + 0.45), v3(x - 1, YARD + 0.6, z + 0.45), UP);
  }
}

/** The small cloister: four arches on square piers to a side, a storey of tall windows over them, and over that what each time added. */
function cloister(kit: MeshKit, detail: Detail, year: number) {
  const now = year >= REBUILT, [l, t, r, b] = court, half = (r - l) / 2, x = (l + r) / 2, z = (t + b) / 2, string = -0.2, first = 4.4;
  const [L, T, R, B] = now ? well : court;
  const faces = [[facade(kit, x, t, 0, 1), 's'], [facade(kit, r, z, -1, 0), 'w'], [facade(kit, x, b, 0, -1), 'n'], [facade(kit, l, z, 1, 0), 'e']] as const, high = { n: true, w: true, s: year >= LIBRARY, e: year >= WALLED };
  kit.material = 'paving'; kit.quad(v3(walks[0], CLOISTER + 0.04, walks[1]), v3(walks[2], CLOISTER + 0.04, walks[1]), v3(walks[2], CLOISTER + 0.04, walks[3]), v3(walks[0], CLOISTER + 0.04, walks[3]), UP);
  if (detail === 2) { kit.material = 'white'; for (const [f, s] of faces) f.panel(-half, half, CLOISTER, year >= REBUILT ? WELL_EAVES : high[s] ? EAVES : first, 0); return; }
  const span = half / 2, us = [-1.5, -0.5, 0.5, 1.5].map((k) => k * span), arches = us.map((u) => hole(u, span - 0.55, CLOISTER, -0.95, (span - 0.55) / 2));
  for (const [f, s] of faces) {
    kit.material = 'stone';
    if (detail) { f.panel(-half, half, CLOISTER, string, 0); kit.material = 'dark'; for (const o of arches) f.fill(o, 0.08, 4); }
    else { f.wall(-half, half, CLOISTER, string, arches, 8, { depth: 0.5, reveal: 'stone' }); }
    if (!now) {
      wall(f, -half, half, string, high[s] ? EAVES : first, [same(us, 1.05, 0.1, 2.9), ...(high[s] ? [s === 'n' ? same([0.4], 1, 5.6, 7) : same([-3.6, 0, 3.6], 1, 5.6, 7)] : [])], detail, [], Boolean(high[s]));
      if (!detail) { kit.material = 'stone'; f.block(-half, half, string - 0.14, string + 0.06, 0, 0.14); if (high[s]) f.block(-half, half, 3.9, 4.1, 0, 0.1); }
    }
  }
  if (now) {
    // since 2016 the upper storeys are drawn in towards the court, faced with pale stone, with deep plain openings
    for (const [f, H] of [[facade(kit, (L + R) / 2, T, 0, 1), (R - L) / 2], [facade(kit, R, (T + B) / 2, -1, 0), (B - T) / 2], [facade(kit, (L + R) / 2, B, 0, -1), (R - L) / 2], [facade(kit, L, (T + B) / 2, 1, 0), (B - T) / 2]] as const) {
      kit.material = 'marble'; const o = same([-3.3, -1.1, 1.1, 3.3], 1.05, 0.2, 2.9);
      if (detail) { f.panel(-H, H, string, WELL_EAVES, 0); kit.material = 'glass'; for (const q of o) f.fill(q, 0.05, 1); } else f.wall(-H, H, string, WELL_EAVES, o, 1, { depth: 0.9, reveal: 'marble', back: 'glass' });
    }
    kit.material = 'marble';
    for (const [x0, z0, x1, z1] of [[l, t, r, T], [l, B, r, b], [l, T, L, B], [R, T, r, B]]) kit.quad(v3(x0, string, z0), v3(x1, string, z0), v3(x1, string, z1), v3(x0, string, z1), DOWN);
  }
  if (detail) return;
  kit.material = 'stone'; for (const [px, pz] of trindadePiers()) { kit.box(px, pz, -2.28, -2.06, 0.36, 0.36); kit.box(px, pz, CLOISTER, CLOISTER + 0.3, 0.33, 0.33); }
  // the walks: vault, back walls, and the porter's way out to the street
  const [a, c, d, e] = walks, y0 = CLOISTER, y1 = WALK_TOP, p0 = DOOR - DOOR_HALF - 0.15, p1 = DOOR + DOOR_HALF + 0.15, lid = -2.1;
  kit.material = 'plaster';
  for (const [x0, z0, x1, z1] of [[a, b, d, e], [a, c, d, t], [a, t, l, b], [r, t, d, b]]) kit.quad(v3(x0, y1, z0), v3(x1, y1, z0), v3(x1, y1, z1), v3(x0, y1, z1), DOWN);
  kit.quad(v3(a, y0, c), v3(d, y0, c), v3(d, y1, c), v3(a, y1, c), v3(0, 0, 1)); kit.quad(v3(a, y0, e), v3(d, y0, e), v3(d, y1, e), v3(a, y1, e), v3(0, 0, -1)); kit.quad(v3(a, y0, c), v3(a, y0, e), v3(a, y1, e), v3(a, y1, c), v3(1, 0, 0));
  const back = (z0: number, z1: number, h0: number) => kit.quad(v3(d, h0, z0), v3(d, h0, z1), v3(d, y1, z1), v3(d, y1, z0), v3(-1, 0, 0)); back(c, p0, y0); back(p1, e, y0); back(p0, p1, lid);
  const w = WEST - 0.4; kit.quad(v3(d, y0, p0), v3(w, y0, p0), v3(w, lid, p0), v3(d, lid, p0), v3(0, 0, 1)); kit.quad(v3(d, y0, p1), v3(w, y0, p1), v3(w, lid, p1), v3(d, lid, p1), v3(0, 0, -1)); kit.quad(v3(d, lid, p0), v3(w, lid, p0), v3(w, lid, p1), v3(d, lid, p1), DOWN);
  kit.material = 'paving'; kit.quad(v3(d, DOOR_SILL, p0), v3(WEST, DOOR_SILL, p0), v3(WEST, DOOR_SILL, p1), v3(d, DOOR_SILL, p1), UP); kit.quad(v3(d, y0, p0), v3(d, y0, p1), v3(d, DOOR_SILL, p1), v3(d, DOOR_SILL, p0), v3(-1, 0, 0));
}

/** The block across the hill where it leaves the ranges: over the cloister, over the church and to the lane. */
function crossBlock(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  const w = facade(kit, HALL, 0, 1, 0), low = under(ground, [CROSS, -38, HALL, -20]);
  if (year < WALLED) wall(w, 4.2, 19, 4, EAVES, [same([5.6, 9.5, 14.6], 1, 5.6, 7)], detail);
  wall(w, 19, -southWest[1] - (year < REBUILT ? 0 : BOX_OUT), low, EAVES, [], detail, [], year < REBUILT);
  const dx = southWest[0] - southEast[0], dz = southWest[1] - southEast[1], l = Math.hypot(dx, dz), h = l / 2, front = (back: number) => facade(kit, (southWest[0] + southEast[0]) / 2 - dz / l * back, (southWest[1] + southEast[1]) / 2 + dx / l * back, dz / l, -dx / l), s = front(0);
  if (year < REBUILT) { wall(s, -h, h, low, EAVES, [same([-4.6, -1.5, 1.6, 4.7], 1.1, 4.9, 6.8)], detail); return; }
  // since 2016 the upper storey stands out over the Couraça as a blank white box; the old corner of the yard beside it keeps its cut stone
  const r = front(BOX_OUT), end = h - BOX_END, P = (u: number, y: number, d: number) => s.at(u, y, d);
  wall(r, -h, h, low, BOX_FOOT, [same([-5.4, -3.6, -1.8, 0], 0.32, -4.6, -2.2)], detail, [], false);
  kit.material = 'white'; r.panel(end, h, BOX_FOOT, YARD_EAVE, 0); kit.tri(r.at(end, YARD_EAVE, 0), r.at(h, YARD_EAVE, 0), r.at(end, BOX_TOP, 0), r.out);
  kit.quad(r.at(end, BOX_TOP, 0), r.at(h, YARD_EAVE, 0), v3(CROSS - 0.15, YARD_EAVE, southEast[1] + 0.2), P(end, BOX_TOP, 0), DOWN); // under the edge of the roof beside the box
  s.panel(-h, end, BOX_FOOT, BOX_TOP, 0);
  kit.quad(P(end, BOX_FOOT, 0), P(end, BOX_FOOT, -BOX_OUT), P(end, BOX_TOP, -BOX_OUT), P(end, BOX_TOP, 0), v3(-1, 0, 0)); kit.quad(P(-h, BOX_FOOT, 0), P(-h, BOX_FOOT, -BOX_OUT), P(-h, EAVES, -BOX_OUT), P(-h, EAVES, 0), v3(1, 0, 0)); kit.quad(P(-h, BOX_FOOT, 0), P(end, BOX_FOOT, 0), P(end, BOX_FOOT, -BOX_OUT), P(-h, BOX_FOOT, -BOX_OUT), DOWN);
  if (detail < 2) { kit.material = 'stoneOld'; r.block(h - 1, h, low, 1.7, 0, 0.05); }
}

function roofs(kit: MeshKit, detail: Detail, year: number) {
  const now = year >= REBUILT, [L, T, R, B] = court, inner = { over: 0.4, tile: 'tile', ends: false };
  trindadeRoofs(kit, detail, year);
  if (!now && year >= LIBRARY) {
    tiled(kit, [HALL - 3.9, -22.4, 37, T], EAVES, 10, 'x', detail, { over: 0.35, ends: ['open', 'open'] });
    // under its eave beside the east walk while that was low
    if (year < WALLED) wall(facade(kit, (HALL + L) / 2, T, 0, 1), -(L - HALL) / 2, (L - HALL) / 2, 4, EAVES, [], detail);
  } else if (!now) {
    // up to the nave, and before the church stood to the outer wall of the walk
    if (year >= CHURCH) leanTo(kit, [HALL, -22.4, R, T], 'f', 4.4, 6, detail, inner); else leanTo(kit, [HALL, -19.4, R, T], 'f', 4.4, 5.3, detail, inner);
    wall(facade(kit, R, (T - 19.4) / 2, -1, 0), -(T + 19.4) / 2, (T + 19.4) / 2, 4, EAVES, [], detail);
  }
  const high = year >= LIBRARY ? EAVES : 5.3; // the wall between the walk and the church
  wall(facade(kit, (HALL + R) / 2, -19.4, 0, -1), -(R - HALL) / 2, (R - HALL) / 2, CLOISTER - 3, high, [], detail, [], false); wall(facade(kit, (R + WEST) / 2, frontEnd(year) - 0.05, 0, -1), -(WEST - R) / 2, (WEST - R) / 2, CLOISTER - 3, EAVES, [], detail, [], false);
  if (year < WALLED) wall(facade(kit, (HALL + L) / 2, B, 0, -1), -(L - HALL) / 2, (L - HALL) / 2, 4, EAVES, [], detail);
  // over the east walk: low against the wall of the block, or flatter than the roof of the block and run up into it and into both its neighbours
  if (year < WALLED) leanTo(kit, [HALL, year < LIBRARY ? T - 3.6 : T, L, B], 'r', 4.4, 5.3, detail, inner); else if (!now) leanTo(kit, [13.52, T - 2.4, L, B + 2], 'r', EAVES, 9.58, detail, inner);
  if (year < 1900 || now || detail === 2) return;
  // a garret of the time of the tenants over the south of the block, and the chimney of a kitchen in the yard (photographs of 2005)
  const box: Box = [CROSS + 0.2, -32, HALL - 0.2, -23], us = same([-4.4, 0, 4.4], 1, 9.6, 10.9);
  wall(facade(kit, 9.5, box[3], 0, 1), -6.7, 6.7, 8.6, 11.4, [us], detail, [], false); wall(facade(kit, 9.5, box[1], 0, -1), -6.7, 6.7, 8.6, 11.4, [us], detail, [], false);
  for (const s of [-1, 1]) wall(facade(kit, 9.5 + s * 6.7, -27.5, s, 0), -4.5, 4.5, 8.4, 11.4, [], detail, [], false);
  tiled(kit, box, 11.4, 13.3, 'x', detail, { over: 0.3 });
  kit.material = 'plaster'; kit.box(-9.4, NORTH - 0.55, YARD, 11.2, 0.42, 0.42); kit.material = 'stone'; kit.box(-9.4, NORTH - 0.55, 11.2, 11.4, 0.52, 0.52);
}

/** From afar the windows are only panes laid on the walls. */
function panes(kit: MeshKit) {
  kit.material = 'glass';
  const lay = (f: Facade, us: readonly number[], h: number, y0: number, y1: number) => { for (const u of us) f.panel(u - h, u + h, y0, y1, 0.06); };
  const n = facade(kit, 0, 0, 0, 1), w = facade(kit, WEST, 0, 1, 0), e = facade(kit, EAST, 0, -1, 0), y = facade(kit, 0, NORTH, 0, -1);
  lay(n, [-34, -27.7, -21.7, -16.8, -12.3, -5.8, 0.6, 9.6, 14.2, 19, 23.7, 33.5], 0.6, 5.6, 7.1); lay(n, [-33.9, -21.6, -12.3, -0.5, 15.7, 27.7], 0.6, 2, 4);
  lay(w, [2.1, 5.15, 9.4, 13.7, 17.25], 0.6, 5.6, 7.2); lay(w, [5.15, 9.4, 13.7], 0.75, 0.5, 3.3); lay(e, [-26.5, -16.2, -5.7], 0.6, 5.4, 7.1); lay(y, [-0.8, 7.9, 14.8, 22.5], 0.7, 1, 6.4);
}

export const trindade: Builder = (kit, _it, ground, detail, year) => {
  if (detail === 2) panes(kit);
  streetFront(kit, ground, detail, year); eastFront(kit, ground, detail, year); westFront(kit, ground, detail, year); yard(kit, ground, detail, year); cloister(kit, detail, year); crossBlock(kit, ground, detail, year); roofs(kit, detail, year);
};
