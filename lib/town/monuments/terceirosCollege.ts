import type { Builder } from '../build.ts';
import { steepRoof } from '../../../src/world3d/landmarks/gothic.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import { arcade, courtFaces, facade, footOf, ledge, pilaster, PLAIN, rail, v3, wing, within, type Box, type Detail, type Facade, type Ground, type MeshKit } from './modernParts.ts';
import { storey, type Hole } from './saoTomas.ts';
import { CHANCEL, COURT, GARDEN_ROOF, LINK, NORTH, REAR, SACRISTY, STREET, TODAY, UPPER, UPPER_AT, WALKS, WING } from './terceirosPlan.ts';

// The house of the Third Order in Rua da Sofia, drawn by its measured plans of 2012 (terceirosPlan.ts): a street range of three times three
// windows between flat piers, a cloister of five arches a side with an open walk on top, the kitchen's range, the refectory's range.
// By the year: before 1710 two floors and no wing (a guess); then the front of today and the wing; the refectory raised by a floor late in the
// 19th century; after about 1936 the clinic's wing of four floors, and what else it built.
// Heights: the west front and the section, and the laser. y over the street before the middle of the range.
const EAVES = 12.1, RISE = 3.5, CLOISTER = 3.7, WALK = 8.1, UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);

/** Walls of a box, each face by its name with its own openings (u along the face from its middle). */
function walls(kit: MeshKit, [x0, z0, x1, z1]: Box, y0: number, y1: number, faces: Partial<Record<'f' | 'r' | 'b' | 'l', readonly Hole[]>>, detail: Detail) {
  const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, w = (x1 - x0) / 2, d = (z1 - z0) / 2;
  if (faces.f) storey(facade(kit, mx, z1, 0, 1), -w, w, y0, y1, faces.f, detail);
  if (faces.r) storey(facade(kit, x1, mz, 1, 0), -d, d, y0, y1, faces.r, detail);
  if (faces.b) storey(facade(kit, mx, z0, 0, -1), -w, w, y0, y1, faces.b, detail);
  if (faces.l) storey(facade(kit, x0, mz, -1, 0), -d, d, y0, y1, faces.l, detail);
}
/** Tiles over a box with its ends hipped or cut upright (0), and the boards under the eaves. */
function roof(kit: MeshKit, [x0, z0, x1, z1]: Box, y: number, rise: number, along: 'x' | 'z', ends: readonly [number, number], detail: Detail, over = 0.45) {
  const [a, b] = ends.map((e) => e ? over : 0), [X0, Z0, X1, Z1] = along === 'x' ? [x0 - a, z0 - over, x1 + b, z1 + over] : [x0 - over, z0 - a, x1 + over, z1 + b];
  kit.material = 'tile'; steepRoof(kit, X0, Z0, X1, Z1, y, y + rise, along, [ends[0], ends[1]]);
  if (detail === 0) { kit.material = 'stone'; kit.quad(v3(X0, y - 0.02, Z0), v3(X1, y - 0.02, Z0), v3(X1, y - 0.02, Z1), v3(X0, y - 0.02, Z1), DOWN); }
}
/** The upright end of such a roof, under its tiles. */
function gable(kit: MeshKit, at: number, a: number, b: number, y: number, rise: number, across: 'x' | 'z', s: number, over = 0.45) {
  const m = (a + b) / 2, lift = rise * over / ((b - a) / 2 + over), p = (t: number, h: number) => across === 'x' ? v3(t, h, at) : v3(at, h, t), out = across === 'x' ? v3(0, 0, s) : v3(s, 0, 0);
  kit.material = 'white'; kit.quad(p(a, y), p(b, y), p(b, y + lift), p(a, y + lift), out); kit.tri(p(a, y + lift), p(b, y + lift), p(m, y + rise), out);
}
/** A flat roof behind a low edge. */
function deck(kit: MeshKit, [x0, z0, x1, z1]: Box, y: number) { kit.material = 'concrete'; kit.quad(v3(x0, y, z0), v3(x1, y, z0), v3(x1, y, z1), v3(x0, y, z1), UP); }
const evenly = (n: number, half: number, hole: Omit<Hole, 'u'>, shift = 0): Hole[] => Array.from({ length: n }, (_, i) => ({ u: -half + (i + 0.5) * 2 * half / n + shift, ...hole }));

// the axes of the front, in threes between the piers (planos directores 5, p. 422)
const AXES = [-4.1, -0.05, 3.7, 8.2, 12.1, 15.9, 20.5, 24.4, 28.2], PIERS = [-6.45, 5.9, 18.2, 29.45];
const TOP = { half: 0.62, y0: 8.75, y1: 10.55, rise: 0.35 }, MAIN = { half: 0.64, y0: 4.45, y1: 6.75, rise: 0.4 }, LOW = { half: 0.56, y1: 2.95, rise: 0.4 };

function street(kit: MeshKit, ground: Ground, detail: Detail, old: boolean) {
  const [x0, z0, x1, z1] = STREET, foot = footOf(ground, STREET) - 0.3, mx = (x0 + x1) / 2, top = old ? OLD : EAVES, f = facade(kit, 0, z1, 0, 1);
  const base = (u: number) => Math.max(-0.4, ground(u, z1)) + 0.12;
  // doors to the street, but the middle three have the college's own between two windows
  storey(f, x0, x1, foot, 3.9, AXES.map((u, i) => i === 4 ? { u, half: 0.95, y0: base(u), y1: 3.05, back: 'door', plain: true } : { u, ...LOW, ...(i === 3 || i === 5 ? { y0: 1.15 } : { y0: base(u), back: 'door' }) }), detail);
  if (old) storey(f, x0, x1, 3.9, top, AXES.map((u) => ({ u, half: 0.55, y0: 5, y1: 7 })), detail);
  else {
    storey(f, x0, x1, 3.9, 7.9, AXES.map((u) => ({ u, ...MAIN })), detail);
    storey(f, x0, x1, 7.9, top, AXES.map((u, i) => ({ u, ...TOP, ...(i > 2 && i < 6 ? { y0: 8.2 } : {}) })), detail);
  }
  if (detail < 2) {
    kit.material = 'stone';
    f.block(AXES[4] - 1.4, AXES[4] - 0.95, foot, 3.35, 0, 0.2); f.block(AXES[4] + 0.95, AXES[4] + 1.4, foot, 3.35, 0, 0.2); f.block(AXES[4] - 1.55, AXES[4] + 1.55, 3.35, 3.65, 0, 0.32);
    ledge(f, x0, x1, top - 0.4, top, 0.5, detail);
    // the hoods, straight over a round head
    if (!old) { for (const u of AXES) { kit.material = 'stone'; f.block(u - 0.92, u + 0.92, 7.35, 7.5, 0, 0.18); } }
  }
  if (!old) {
    kit.material = 'stone';
    for (const u of PIERS) { pilaster(f, u, 0.5, 1.7, top - 0.4, 0.16, detail); if (detail < 2) { f.block(u - 0.62, u + 0.62, foot, 1.55, 0, 0.3); f.block(u - 0.72, u + 0.72, 1.55, 1.75, 0, 0.4); } }
    // the balcony over the middle three, on nine corbels
    if (detail < 2) {
      const a = 6.45, b = 17.75;
      kit.material = 'stone'; f.block(a, b, 7.98, 8.16, 0, 1);
      if (!detail) for (let i = 0; i < 9; i++) { const u = a + 0.35 + i * (b - a - 0.7) / 8; f.block(u - 0.13, u + 0.13, 7.55, 7.98, 0, 0.78); f.block(u - 0.13, u + 0.13, 7.25, 7.55, 0, 0.4); }
      rail(f, a, b, 8.16, 0.95, 0.94, 'timber', detail, false);
      for (const u of [a + 0.03, b - 0.03]) { kit.material = 'timber'; const p = f.at(u, 0, 0.5); kit.box(p.x, p.z, 9, 9.11, 0.05, 1); if (!detail) for (const e of [0.1, 0.35, 0.6, 0.85]) { const q = f.at(u, 0, e); kit.box(q.x, q.z, 8.16, 9, 0.05, 0.05); } }
    }
  }
  walls(kit, STREET, foot, top, { l: [], r: [] }, detail);
  // towards the cloister: blind behind the gallery, windows on the walk above it
  walls(kit, STREET, foot, WALK, { b: [] }, detail);
  walls(kit, STREET, WALK, top, { b: evenly(5, 10, { half: 0.6, y0: WALK + 0.1, y1: Math.min(10.4, top - 0.7) }, -(18.4 - mx)) }, detail);
  roof(kit, STREET, top, RISE, 'x', [5.2, 0], detail, 0.9);
  // over the walls of the church's tower the end is closed
  gable(kit, x1, z0, z1, top, RISE, 'z', 1, 0.9);
}
const OLD = 9.6, DECK = { ...PLAIN, roof: 'concrete' };

function cloister(kit: MeshKit, detail: Detail) {
  const [x0, z0, x1, z1] = WALKS;
  kit.material = 'paving'; kit.quad(v3(x0, CLOISTER, z0), v3(x1, CLOISTER, z0), v3(x1, CLOISTER, z1), v3(x0, CLOISTER, z1), UP);
  for (const [i, { f, half }] of courtFaces(kit, COURT).entries()) {
    arcade(f, half, CLOISTER, { step: 3.2, spring: 2.35, rise: 1.15, w: 1.15, top: WALK - CLOISTER, deep: [3.3, 3.5, 3.6, 3][i] - 0.05, past: 2.9 }, PLAIN, detail);
    if (detail < 2) { kit.material = 'stone'; f.block(-half, half, WALK - 0.25, WALK + 0.06, 0, 0.14); }
    rail(f, -half, half, WALK + 0.06, 0.9, -0.1, 'iron', detail, false);
    if (!detail) { kit.material = 'stone'; for (let k = 0; k <= 5; k++) { const u = Math.max(-half + 0.13, Math.min(half - 0.13, -half + k * half * 0.4)); f.block(u - 0.13, u + 0.13, WALK + 0.06, WALK + 1.02, -0.24, 0.02); } }
  }
  // the wall between the gallery and the church's chapels, whose roof is as high as the walk
  walls(kit, WALKS, -1.5, WALK, { r: [] }, 2);
  // the walk on top of the galleries
  kit.material = 'paving'; const [a, b, c, d] = COURT, y = WALK + 0.02;
  for (const [l, t, r, m] of [[x0, z0, x1, b], [x0, d, x1, z1], [x0, b, a, d], [c, b, x1, d]]) kit.quad(v3(l, y, t), v3(r, y, t), v3(r, y, m), v3(l, y, m), UP);
  // a low basin in the middle, a guess for its form
  if (detail < 2) { kit.material = 'stone'; turned(kit, (a + c) / 2, (b + d) / 2, [[1.3, CLOISTER], [1.3, CLOISTER + 0.55], [1.05, CLOISTER + 0.55], [1.05, CLOISTER + 0.4], [0, CLOISTER + 0.4]], detail ? 6 : 12); }
}

/** The wing of 1697 along the street: three floors under a roof of its own, lower than the rest. Its windows are after the plan of 2012 for the 19th century. */
function oldWing(kit: MeshKit, ground: Ground, detail: Detail) {
  const [x0, , x1, z1] = WING, foot = footOf(ground, WING) - 0.3, top = 11.5, n = 7, half = (x1 - x0) / 2, mx = (x0 + x1) / 2, f = facade(kit, mx, z1, 0, 1), axes = evenly(n, half - 0.6, { half: 0.55, y0: 0, y1: 0 }).map((o) => o.u);
  storey(f, -half, half, foot, 3.9, axes.map((u, i) => ({ u, half: 0.55, y0: i % 3 === 1 ? Math.max(0, ground(mx + u, z1)) + 0.12 : 1.5, y1: 3, back: i % 3 === 1 ? 'door' : undefined })), detail);
  storey(f, -half, half, 3.9, 7.9, axes.map((u) => ({ u, half: 0.58, y0: 4.7, y1: 6.7 })), detail);
  storey(f, -half, half, 7.9, top, axes.map((u) => ({ u, half: 0.55, y0: 8.5, y1: 10.2 })), detail);
  walls(kit, WING, foot, top, { l: [{ u: 0, half: 0.55, y0: 4.7, y1: 6.7 }, { u: 0, half: 0.55, y0: 8.5, y1: 10.2 }].slice(0, 1), b: evenly(6, half - 1, { half: 0.55, y0: 8.4, y1: 10.1 }) }, detail);
  if (detail < 2) { kit.material = 'stone'; ledge(f, -half, half, top - 0.35, top, 0.3, detail); f.block(-half, -half + 0.6, foot, top - 0.35, 0, 0.08); }
  roof(kit, WING, top, 2.5, 'x', [4.7, 0], detail, 0.6); gable(kit, x1, WING[1], z1, top, 2.5, 'z', 1, 0.6);
}

/** The wing of about 1936: four floors, paired windows, a passage under its north end, a heavy cornice. */
function clinicWing(kit: MeshKit, ground: Ground, detail: Detail) {
  const box = TODAY.wing, [x0, , x1, z1] = box, foot = footOf(ground, box) - 0.3, top = 14.4, f = facade(kit, 0, z1, 0, 1), y = (u: number) => Math.max(0, ground(u, z1)) + 0.12;
  const single = [-29, -21.15, -16.3, -8.8], double = [-25.05, -12.55];
  storey(f, x0, x1, foot, 3.9, [{ u: -33.5, half: 1.3, y0: y(-33.5), y1: 3.1, rise: 0.7, back: 'dark' }, ...[...single, ...double].map((u) => ({ u, half: 0.75, y0: y(u), y1: 3.1, back: 'door' }))], detail);
  for (const [a, b, lo, hi] of [[3.9, 7.4, 4.6, 6.5], [7.4, 10.8, 7.95, 9.85], [10.8, top, 11.3, 13.15]]) storey(f, x0, x1, a, b, [...(a > 5 ? [{ u: -33.5, half: 0.85, y0: lo, y1: hi }] : []), ...single.map((u) => ({ u, half: 0.6, y0: lo, y1: hi })), ...double.map((u) => ({ u, half: 1.2, y0: lo, y1: hi }))], detail);
  walls(kit, box, foot, top, { l: [], b: [{ half: 0.6, y0: 4.6, y1: 6.5 }].flatMap((h) => evenly(6, 13, h)) }, detail);
  if (detail < 2) {
    for (const u of [-31.4, -18.8]) { kit.material = 'stone'; pilaster(f, u, 0.5, 1.6, top - 0.7, 0.16, detail); f.block(u - 0.62, u + 0.62, foot, 1.6, 0, 0.3); }
    kit.material = 'stone'; f.block(x0, x1, top - 0.7, top - 0.35, 0, 0.3); f.block(x0 - 0.3, x1, top - 0.35, top, 0, 0.6);
  }
  roof(kit, box, top, 1.1, 'x', [4.8, 0], detail, 0.6);
  // the end over the lower roof of the college
  walls(kit, box, EAVES, top, { r: [] }, detail); gable(kit, x1, box[1], z1, top, 1.1, 'z', 1, 0.6);
}

function clinic(kit: MeshKit, ground: Ground, detail: Detail) {
  const T = TODAY, row = (y: number, t: number, w = 0.6) => ({ y, t, w }), up = [row(12.6, 14.3), row(16.2, 18)];
  clinicWing(kit, ground, detail);
  // the kitchen's range raised by two floors, and the flat piece between it and the refectory
  wing(kit, { box: T.north, eaves: 20.6, rise: 1.9, along: 'z', step: 4.2, rows: up, faces: { b: [] }, skin: PLAIN, cellar: false }, ground, detail);
  wing(kit, { box: T.link, eaves: 21.6, rise: 0, roof: 'flat', parapet: 0.3, rows: [], skin: DECK, cellar: false }, ground, detail);
  storey(facade(kit, WALKS[0], (T.strip[1] + T.strip[3]) / 2, 1, 0), -(T.strip[3] - T.strip[1]) / 2, (T.strip[3] - T.strip[1]) / 2, CLOISTER, 17.6, [WALK + 0.1, 12.6].flatMap((y) => evenly(5, 10.6, { half: 0.55, y0: y, y1: y + 2.1 })).slice(0, 5), detail);
  walls(kit, T.strip, EAVES - 1, 17.6, { f: [], b: [] }, detail);
  deck(kit, T.strip, 17.6);
  // the refectory's range, a floor and a half higher than it was
  wing(kit, { box: T.rear, eaves: 18.4, rise: 3, along: 'x', step: 4.8, hide: 'f', rows: [row(14.6, 16.6, 0.9)], skin: PLAIN, cellar: false }, ground, detail);
  rearFront(kit, T.rear, 18.4, detail);
  wing(kit, { box: T.back, eaves: 18.3, rise: 0, roof: 'flat', parapet: 0.4, rows: [row(14.6, 16.4)], step: 5, skin: DECK, cellar: false }, ground, detail);
  wing(kit, { box: [27.2, -31.5, 39, -28.6], eaves: 11, rise: 0, roof: 'flat', parapet: 0.3, rows: [], skin: DECK, cellar: false }, ground, detail);
  // what looks to the garden: the ward, the low deck behind it, the shafts of the lifts
  wing(kit, { box: T.ward, eaves: 20.6, rise: 1.8, along: 'x', hide: 'r', step: 3.6, rows: [row(4.6, 6.6), row(8.4, 10.4), row(12.4, 14.4), row(16.4, 18.4)], skin: PLAIN, cellar: false }, ground, detail);
  wing(kit, { box: T.low, eaves: 14.3, rise: 0, roof: 'flat', parapet: 0.4, hide: 'r', rows: [row(11, 12.8)], step: 4.5, skin: DECK, cellar: false }, ground, detail);
  wing(kit, { box: T.lift, eaves: 26.6, rise: 0, roof: 'flat', parapet: 0.5, rows: [row(17, 18.6), row(21, 22.6)], step: 7, skin: DECK, cellar: false }, ground, detail);
  wing(kit, { box: T.stack, eaves: 24.3, rise: 0, roof: 'flat', parapet: 0.5, rows: [], skin: DECK, cellar: false }, ground, detail);
  // (`within` goes from the whole to a part: this is the way back)
  const { u, v, nx, nz } = UPPER_AT;
  within(kit, { u: v * nx - u * nz, v: -u * nx - v * nz, nx: -nx, nz, size: [42.8, 11.3, 20.3] }, ground, (own, land) => {
    wing(own, { box: UPPER, eaves: 17.7, rise: 2.6, step: 4.5, skin: PLAIN, rows: [row(9.3, 10.9, 0.9), row(13.6, 15.2, 0.9)] }, land, detail);
  });
  wing(kit, { box: GARDEN_ROOF, eaves: 10.5, rise: 0.87, skin: PLAIN, over: 0.16, cellar: false, rows: [] }, ground, detail);
}

/** The refectory's side to the cloister: blind under the walk, tall windows on it, a row more where it was raised. */
function rearFront(kit: MeshKit, box: Box, top: number, detail: Detail) {
  const w = (box[2] - box[0]) / 2, high = top > 13;
  walls(kit, box, CLOISTER, WALK, { f: [] }, detail);
  walls(kit, box, WALK, Math.min(top, 12.9), { f: evenly(4, w - 1.5, { half: 0.65, y0: WALK + 0.1, y1: Math.min(10.7, top - 0.6) }) }, detail);
  if (high) walls(kit, box, 12.9, top, { f: evenly(6, w - 0.8, { half: 0.9, y0: 14.5, y1: 16.7 }) }, detail);
  if (detail < 2) { kit.material = 'stone'; ledge(facade(kit, (box[0] + box[2]) / 2, box[3], 0, 1), -w, w, top - 0.35, top, 0.22, detail); }
}

function old(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  const top = year < 1710 ? OLD : EAVES, foot = Math.min(...[NORTH, LINK, REAR, CHANCEL].map((b) => footOf(ground, b))) - 0.3, rear = year >= 1880 ? 18.4 : top;
  const small = { half: 0.5, y0: 5.2, y1: 6.7 }, tall = { half: 0.58, y0: WALK + 0.1, y1: Math.min(10.4, top - 0.6) };
  // the kitchen under the library; its roof runs on into the street range's
  const [nx0, nz0, nx1, nz1] = NORTH, mz = (nz0 + nz1) / 2, d = (nz1 - nz0) / 2;
  storey(facade(kit, nx0, mz, -1, 0), -d, d, foot, 7.6, evenly(3, d, small), detail); if (top > 8.4) storey(facade(kit, nx0, mz, -1, 0), -d, d, 7.6, top, year < 1710 ? [] : evenly(3, d, { half: 0.55, y0: 8.7, y1: 10.4 }), detail);
  walls(kit, NORTH, foot, top, { b: [] }, detail); gable(kit, nz0, nx0, nx1, top, RISE, 'x', -1);
  roof(kit, [nx0, nz0, nx1, -4.3], top, RISE, 'z', [0, 0], detail);
  // the side of both to the cloister
  const h = (WALKS[3] - WALKS[1]) / 2, court = facade(kit, WALKS[0], (WALKS[1] + WALKS[3]) / 2, 1, 0);
  storey(court, -h, h, foot, WALK, [], detail); storey(court, -h, h, WALK, top, evenly(5, h - 1, tall), detail);
  walls(kit, LINK, foot, top, { l: [], b: [] }, detail); roof(kit, LINK, top, 1.5, 'z', [2.8, 0], detail);
  walls(kit, REAR, foot, rear, { b: evenly(4, 9, { half: 0.6, y0: top - 2.6, y1: top - 0.9 }), r: [], l: [] }, detail); rearFront(kit, REAR, rear, detail);
  roof(kit, REAR, rear, rear > top ? 3 : 3.3, 'x', [4.9, 4.9], detail);
  walls(kit, SACRISTY, foot, 9.4, { f: [], b: [], r: [] }, detail); roof(kit, SACRISTY, 9.4, 1, 'z', [2, 2], detail, 0.3);
  walls(kit, CHANCEL, foot, 11, { l: [], b: [], r: [{ u: 0, half: 0.6, y0: 7.6, y1: 9.4 }] }, detail); roof(kit, CHANCEL, 11, 1.7, 'z', [3.9, 0], detail); gable(kit, CHANCEL[3], CHANCEL[0], CHANCEL[2], 11, 1.7, 'x', 1);
  walls(kit, CHANCEL, foot, 11, { f: [] }, 2);
}

const terceirosCollege: Builder = (kit, _it, ground, detail, year = 2026) => {
  street(kit, ground, detail, year < 1710);
  cloister(kit, detail);
  if (year >= 1936) { clinic(kit, ground, detail); return; }
  if (year >= 1710) oldWing(kit, ground, detail);
  old(kit, ground, detail, year);
};
export const TERCEIROS_KINDS: Record<string, Builder> = { terceirosCollege };
