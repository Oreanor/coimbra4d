// Paços do Concelho beside Santa Cruz: Alexandre da Conceição, 1876-79.
// Local metres off the middle of its old outline, x to the right (to the church), z to the square; heights over 20.7 m, off the laser survey of 2024.
// Faces to both streets: townHallFront.ts. Roofs and the court: the survey and the plan of 1934, alta-423. Dossier: dossiers/town-hall.md.
import { steepRoof } from '../../../src/world3d/landmarks/gothic.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { stair } from './cruzAccess.ts';
import { pierce, returnStair } from './cruzPassages.ts';
import { courtFaces, facade, footOf, front, ledge, v3, type Box, type Detail, type Facade, type MeshKit, type Row, type Skin } from './modernParts.ts';
import { balustrade, belts, BELT, coursed, DOOR, doorway, EAVES, HIGH, hooded, hungLantern, keyed, LOW, pier, pierced, PIER, PLINTH, ROUND, rounded, sash } from './townHallFront.ts';
import { trophy } from './townHallTrophy.ts';

/** Both wings with what lies behind them, the tall middle, the block of the three doors before it. */
export const WHOLE: Box = [-24.1, -33.7, 22.2, 1], MIDDLE: Box = [-6.55, -26.8, 5.65, 1.5], DOORS: Box = [-7.25, 1, 6.35, 2.6];
/** The court behind the middle; the sunk place between the right wing's roofs, and the two shafts at its ends. */
export const COURT: Box = [-5.2, -33.7, 4.1, -26.8], SUNK: Box = [9.6, -26, 17, -22.8], SHAFTS: Box[] = [[9.6, -26, 11, -22.8], [14.9, -26, 17, -22.8]];
export const DECK = 13.95, RAIL = 14.8, PARAPET = 21.5;
const FRIEZE_TOP = 12.8, UP = v3(0, 1, 0), C = (MIDDLE[0] + MIDDLE[2]) / 2, COURT_FLOOR = 6.6, SHAFT_FLOOR = 1.5, SUNK_FLOOR = 11.4;
const SKIN: Skin = { wall: 'white', trim: 'stone', roof: 'tile' }, STONE: Skin = { ...SKIN, wall: 'stone' };
/** The side to Rua Olímpio Nicolau Rui Fernandes, from the middle of its wall: windows in three and four, a pier between them, the entrance that stands out at its far end (off the street views of June 2026, to about 0.3 m). */
const SIDE = { near: [7.9, 11.03, 14.16], far: [-6.9, -3.77, -0.64, 2.49], pier: 5.45, end: -9.15, out: 0.3 };
/** x0 z0 x1 z1, ridge, along, the hips at its low and its high end. */
const ROOFS: readonly (readonly [number, number, number, number, number, 'x' | 'z', number, number])[] = [
  [-23.7, -10.5, -6.6, 0.5, 16.6, 'x', 5.2, 5.2], [-23.7, -27.7, -6.6, -17.2, 16.6, 'x', 5.2, 5], [-23.7, -33.7, -11.7, -22.6, 16.7, 'z', 0, 5], [-12.3, -31.6, -6.9, -23, 15.6, 'z', 2.6, 2.6],
  [5.7, -10.5, 21.8, 0.5, 16.7, 'x', 5.2, 5.2], [5.7, -21.8, 21.4, -16.2, 15.5, 'x', 2.7, 2.7], [4.6, -33.3, 21.4, -27.6, 15.5, 'x', 2.8, 2.8],
];
const flat = (kit: MeshKit, [x0, z0, x1, z1]: Box, y: number) => kit.quad(v3(x0, y, z0), v3(x1, y, z0), v3(x1, y, z1), v3(x0, y, z1), UP);
/** A wall seen from behind. */
const back = (f: Facade, a: number, b: number, y0: number, y1: number, d: number) => f.kit.quad(f.at(a, y0, d), f.at(b, y0, d), f.at(b, y1, d), f.at(a, y1, d), f.out.clone().negate());

/** A plain parapet with its back and top. */
function guard(f: Facade, a: number, b: number, y0: number, y1: number, d: number, matter: string) {
  f.kit.material = matter; back(f, a, b, y0 - 0.1, y1, d - 0.35); f.kit.quad(f.at(a, y1, d), f.at(b, y1, d), f.at(b, y1, d - 0.35), f.at(a, y1, d - 0.35), UP);
}

/** The glazed lantern over the stairs, with its roof in two tiers. */
function lantern(kit: MeshKit, detail: Detail) {
  const x = -0.4, z = -19.1, r = 1.55, tier = (a: number, y: number, b: number, h: number) => {
    const p = (q: number, t: number) => [v3(x - q, t, z - q), v3(x + q, t, z - q), v3(x + q, t, z + q), v3(x - q, t, z + q)], lo = p(a, y), hi = p(b, h);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, n = v3((lo[i].x + lo[j].x) / 2 - x, a - b, (lo[i].z + lo[j].z) / 2 - z); if (b) kit.quad(lo[i], lo[j], hi[j], hi[i], n); else kit.tri(lo[i], lo[j], hi[i], n); }
  };
  for (const [nx, nz] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
    const f = facade(kit, x + nx * r, z + nz * r, nx, nz);
    kit.material = 'white'; f.panel(-r, r, 21, 24, 0);
    if (detail < 2) { kit.material = 'glass'; for (const u of [-0.72, 0.72]) f.panel(u - 0.6, u + 0.6, 22.5, 23.8, 0.03); }
  }
  kit.material = 'lead'; tier(r + 0.45, 24, 1.05, 24.6); tier(1.05, 24.6, 1.049, 24.9); tier(1.45, 24.85, 0, 25.9);
  if (!detail) turned(kit, x, z, [[0.1, 25.7], [0.05, 26], [0.11, 26.15], [0, 26.7]], 5);
}

/** The two street sides of the wings, with all their stone. */
function streets(kit: MeshKit, ground: (x: number, z: number) => number, detail: 0 | 1, foot: number) {
  const [x0, z0, x1, z1] = WHOLE, [m0, , m1] = MIDDLE, near = !detail, F = facade(kit, 0, z1, 0, 1), L = facade(kit, x0, (z0 + z1) / 2, -1, 0), l = (z1 - z0) / 2, bay = 3.475;
  const low: Row = { ...LOW, bars: [2, 3], frame: 0.34 }, high: Row = { ...HIGH, bars: [2, 3], frame: 0.3, head: 'ledge' };
  /** A stretch of wall with its windows. */
  const stretch = (f: Facade, a: number, b: number, us: readonly number[], step: number) => {
    if (!near) { const c = (us[0] + us[us.length - 1]) / 2, r = us.length * step / 2; front(f, c - r, c + r, foot, DECK, [low, high], SKIN, detail, { n: us.length }); kit.material = 'white'; f.panel(a, c - r, foot, DECK, 0); f.panel(c + r, b, foot, DECK, 0); return; }
    pierced(f, a, b, foot, DECK, [{ us, h: LOW }, { us, h: HIGH }], 'white');
    for (const u of us) { keyed(f, u); sash(f, u, LOW, 4.95, 3); hooded(f, u, HIGH); sash(f, u, HIGH, 10.2, 2); }
  };
  for (const c of [-14.75, 13.95]) {
    const left = c < 0, a = left ? x0 + ROUND : m1, b = left ? m0 : x1;
    stretch(F, a, b, [-1.5, -0.5, 0.5, 1.5].map((i) => c + i * bay), bay); belts(F, a, b, foot);
    if (left) pier(F, a, a + PIER, foot, FRIEZE_TOP, near); else pier(F, b - 0.8, b, foot, FRIEZE_TOP, near);
    const p = left ? a : a + 0.2, q = left ? b - 0.2 : b; balustrade(F, a, b, EAVES[1], RAIL, [0, 1, 2, 3, 4].map((i) => p + (q - p) * i / 4), near);
  }
  rounded(kit, x0 + ROUND, z1 - ROUND, foot, DECK, RAIL, detail);
  const e = l - ROUND; stretch(L, SIDE.pier, e, SIDE.near, 3.13); stretch(L, SIDE.end, SIDE.pier, SIDE.far, 3.13); belts(L, SIDE.end, e, foot);
  pier(L, e - PIER, e, foot, FRIEZE_TOP, near); pier(L, SIDE.pier - 0.42, SIDE.pier + 0.42, foot, FRIEZE_TOP, near);
  balustrade(L, SIDE.end, e, EAVES[1], RAIL, Array.from({ length: 8 }, (_, i) => SIDE.end + 0.2 + (e - SIDE.end - 0.2) * i / 7), near);
  // the entrance to the hall of the city, standing out of the wall
  const h = (l + SIDE.end) / 2, c = z0 + h, E = facade(kit, x0 - SIDE.out, c, -1, 0), sill = Math.max(ground(x0 - 1, c - 1), ground(x0 - 1, c + 1)) + 0.04, tall = { y: BELT[1] + 0.08, t: HIGH.t, w: 0.7 };
  if (near) { coursed(E, -h, h, foot, BELT[0], [0], 0.05); doorway(E, 0, sill); kit.material = 'stone'; E.block(-DOOR.w, DOOR.w, foot, sill, -0.5, 0.12); pierced(E, -h, h, BELT[0], DECK, [{ us: [0], h: tall }], 'white'); hooded(E, 0, tall, false); sash(E, 0, tall, 10.2, 3); ironGuard(E, 0, tall.w, tall.y); for (const s of [-1, 1]) E.block(s > 0 ? 1.05 : 0.9 - h, s > 0 ? h - 0.9 : -1.05, BELT[1], HIGH.y, 0, 0.05); }
  else { front(E, -h, h, foot, DECK, [{ y: sill, t: DOOR.t, w: DOOR.w, rise: DOOR.w, back: 'door', frame: 0 }, { ...high, y: tall.y, w: 0.7 }], SKIN, 1, { n: 1 }); kit.material = 'stone'; for (const s of [-1, 1]) E.panel(s > 0 ? 1 : -h, s > 0 ? h : -1, foot, BELT[0], 0.03); }
  for (const s of [-1, 1]) { pier(E, s > 0 ? h - 0.9 : -h, s > 0 ? h : 0.9 - h, BELT[1], FRIEZE_TOP, false); const r = facade(kit, x0 - SIDE.out / 2, c + s * h, 0, s); kit.material = 'stone'; r.panel(-SIDE.out / 2 - 0.05, SIDE.out / 2 + 0.05, foot, RAIL, 0); }
  belts(E, -h, h, PLINTH - 0.01); kit.material = 'stone'; for (const s of [-1, 1]) E.block(s > 0 ? DOOR.w : -h, s > 0 ? h : -DOOR.w, foot, PLINTH, 0, 0.12); balustrade(E, -h, h, EAVES[1], RAIL, [-h + 0.4, 0, h - 0.4], near, 0.4);
}
/** The low guard of cast iron in a window that comes down to its floor, painted white by 2020. */
function ironGuard(f: Facade, u: number, w: number, y: number, matter = 'white') {
  f.kit.material = matter; for (const q of [y + 0.06, y + 0.45, y + 0.86]) f.panel(u - w, u + w, q - 0.03, q + 0.03, 0.02);
  for (let i = 0; i <= 8; i++) { const x = u - w + 0.02 + (2 * w - 0.04) * i / 8; f.panel(x - 0.018, x + 0.018, y, y + 0.88, 0.015); }
}

export const cityHall: Builder = (kit, it, ground, detail, year) => {
  if (detail < 2) { returnStair(kit, 20.8, detail, -32.29, -3.14); pierce(kit, year, 20.8, -32.29, -3.14, [stair]); }
  const T = detail === 2, [x0, z0, x1, z1] = WHOLE, [m0, n0, m1, n1] = MIDDLE, foot = Math.min(-0.6, footOf(ground, WHOLE)), half = (m1 - m0) / 2, l = (z1 - z0) / 2;

  if (detail < 2) streets(kit, ground, detail as 0 | 1, foot);
  else {
    const F = facade(kit, 0, z1, 0, 1), L = facade(kit, x0, (z0 + z1) / 2, -1, 0), rows: Row[] = [{ ...LOW }, { ...HIGH }];
    for (const [a, b, c] of [[x0, m0, -14.75], [m1, x1, 13.95]]) { front(F, c - 6.95, c + 6.95, foot, DECK, rows, SKIN, detail, { n: 4 }); kit.material = 'white'; F.panel(a, c - 6.95, foot, DECK, 0); F.panel(c + 6.95, b, foot, DECK, 0); kit.material = 'stone'; F.panel(a, b, FRIEZE_TOP, RAIL, 0.1); guard(F, a, b, DECK, RAIL, 0.1, 'stone'); }
    front(L, -l, l, foot, DECK, [rows[1]], SKIN, detail, { n: 8 }); kit.material = 'stone'; L.panel(-l, l, FRIEZE_TOP, RAIL, 0.1); guard(L, -l, l, DECK, RAIL, 0.1, 'stone');
  }
  // the ends to the church and the cloister
  kit.material = 'white';
  facade(kit, x1, (z0 + z1) / 2, 1, 0).panel(-l, l, foot, DECK, 0);
  const B = facade(kit, 0, z0, 0, -1); B.panel(-x1, -COURT[2], foot, DECK, 0); B.panel(-COURT[0], -x0, foot, DECK, 0); B.panel(-COURT[2], -COURT[0], foot, COURT_FLOOR, 0);
  // where the roof of the cloister's range goes on, a little lower
  kit.tri(v3(-23.7, DECK, z0), v3(-11.7, DECK, z0), v3(-17.7, 16.68, z0), v3(0, 0, -1));

  // roofs: a level deck, and hipped ones over it
  kit.material = 'tile';
  for (const b of [...(T ? [[x0, z1 - ROUND, x0 + ROUND, z1]] : []), [x0 + ROUND, z1 - ROUND, m0, z1], [x0, n0, m0, z1 - ROUND], [x0, z0, COURT[0], n0], [m1, SUNK[3], x1, z1], [m1, n0, SUNK[0], SUNK[3]], [SUNK[2], n0, x1, SUNK[3]], [SUNK[0], n0, SUNK[2], SUNK[1]], [COURT[2], z0, x1, n0]] as unknown as Box[]) flat(kit, b, DECK);
  for (const [a, b, c, d, ridge, along, h0, h1] of ROOFS) steepRoof(kit, a, b, c, d, DECK, ridge, along, [h0, h1]);
  if (!T) {
    // a small upper room by the church
    const b: Box = [18.6, -15.2, 21.8, -10.9]; kit.material = 'white';
    for (const [x, z, nx, nz, r] of [[20.2, b[3], 0, 1, 1.6], [20.2, b[1], 0, -1, 1.6], [b[0], -13.05, -1, 0, 2.15], [b[2], -13.05, 1, 0, 2.15]]) facade(kit, x, z, nx, nz).panel(-r, r, DECK, 16.5, 0);
    kit.material = 'tile'; flat(kit, b, 16.5);
  }
  // the court and the shafts
  kit.material = 'white'; flat(kit, COURT, COURT_FLOOR); flat(kit, [SHAFTS[0][2], SUNK[1], SHAFTS[1][0], SUNK[3]], SUNK_FLOOR);
  const court = courtFaces(kit, COURT);
  for (const i of [1, 3]) front(court[i].f, -court[i].half, court[i].half, COURT_FLOOR, DECK, T ? [] : [{ y: 8.45, t: 10.8, w: 0.55, frame: 0.18 }], SKIN, detail, { n: 2 });
  for (const s of SHAFTS) {
    kit.material = 'dark'; flat(kit, s, SHAFT_FLOOR); kit.material = 'white';
    for (const [i, { f, half: h }] of courtFaces(kit, s).entries()) f.panel(-h, h, SHAFT_FLOOR, i === (s === SHAFTS[0] ? 1 : 3) ? SUNK_FLOOR : DECK, 0);
  }
  for (const z of [SUNK[1], SUNK[3]]) facade(kit, (SHAFTS[0][2] + SHAFTS[1][0]) / 2, z, 0, z === SUNK[1] ? 1 : -1).panel(-1.95, 1.95, SUNK_FLOOR, DECK, 0);

  // the middle: white between piers of stone, its plain sides over the wings' roofs
  const f = facade(kit, C, n1, 0, 1), depth = (n1 - n0) / 2, bay = 3.65, axes = [-bay, 0, bay], w = (DOORS[2] - DOORS[0]) / 2, edge = PARAPET - 1.4, sill = Math.max(...axes.map((u) => ground(C + u, DOORS[3] + 0.3)), -0.3) + 0.06;
  const first = { y: 7.42, t: 11.1, w: 0.62 }, second = { y: 13.8, t: 17.5, w: 0.62 }, dark = year < 1950 ? 'iron' : 'white';
  if (detail) {
    front(f, -bay * 1.5, bay * 1.5, 7, edge, [first, second].map((h) => ({ ...h, bars: [2, 4], frame: 0.3, head: 'ledge' })), SKIN, detail, { n: 3 });
    kit.material = 'stone'; for (const s of [-1, 1]) f.block(s > 0 ? half - 0.9 : -half, s > 0 ? half : 0.9 - half, 7, edge, 0, 0.02); if (!T) for (const u of [-bay / 2, bay / 2]) f.panel(u - 0.32, u + 0.32, 7, 19.1, 0.02);
  } else {
    pierced(f, -half, half, 7, edge, [{ us: axes, h: first }, { us: axes, h: second }], 'white'); kit.material = 'stone';
    for (const s of [-1, 1]) f.block(s > 0 ? half - 0.9 : -half, s > 0 ? half : 0.9 - half, 7, 19.1, 0, 0.1); for (const u of [-bay / 2, bay / 2]) f.block(u - 0.32, u + 0.32, 7, 19.1, 0, 0.08);
    for (const [a, b] of [[0.9 - half, -bay - 0.62], [0.62 - bay, -0.62], [0.62, bay - 0.62], [bay + 0.62, half - 0.9]]) f.block(a, b, 13.75, 14.85, 0, 0.06);
    for (const u of axes) { hooded(f, u, first, false); sash(f, u, first, 10.1, 3); hooded(f, u, second, false); sash(f, u, second, 16.5, 3); ironGuard(f, u, 0.62, 13.78, dark); }
  }
  kit.material = 'stone'; f.panel(-half, half, 19.1, edge, 0.06); f.panel(-half, half, 12.6, 13.35, 0.09);
  for (const s of [-1, 1]) facade(kit, C + s * half, (z1 + n1) / 2, s, 0).panel(-0.25, 0.25, 7, DECK, 0);
  for (const s of [-1, 1]) {
    const g = facade(kit, C + s * half, (n0 + n1) / 2, s, 0);
    front(g, -depth, depth, DECK, PARAPET, T ? [] : [{ y: 15.2, t: 17.5, w: 0.6, bars: [2, 3], frame: 0.22 }], SKIN, detail, { n: 6 });
    guard(g, -depth, depth, 20.5, PARAPET, 0, 'stone');
    if (T) continue;
    kit.material = 'stone'; ledge(g, -depth, depth, 19.3, 19.5, 0.1, detail); ledge(g, -depth, depth, 19.75, 20.1, 0.45, detail); ledge(g, -depth, depth, PARAPET - 0.17, PARAPET, 0.04, detail);
    if (!detail) { const e = -s * depth, o = e + s * 0.8; g.block(Math.min(e, o), Math.max(e, o), DECK, 19.3, 0, 0.08); }
  }
  const R = facade(kit, C, n0, 0, -1), a = C - COURT[2], b = C - COURT[0];
  kit.material = 'white'; R.panel(-half, half, DECK, PARAPET, 0); front(R, a, b, COURT_FLOOR, DECK, T ? [] : [{ y: 8.45, t: 10.8, w: 0.55, frame: 0.18 }], SKIN, detail, { n: 2 });
  guard(R, -half, half, 20.5, PARAPET, 0, 'stone');
  if (!T) { kit.material = 'stone'; ledge(R, -half, half, 19.75, 20.1, 0.45, detail); }
  kit.material = 'tile'; flat(kit, MIDDLE, 20.5); steepRoof(kit, m0 + 0.5, n0 + 0.5, m1 - 0.5, n1 - 0.6, 20.5, 22.7, 'z', [4, 4]);
  lantern(kit, detail);

  // the block of the three doors in channelled stone, and the balcony on it
  const D = facade(kit, C, DOORS[3], 0, 1), y = 7.4, sides = [-1, 1].map((s) => facade(kit, C + s * w, (DOORS[1] + DOORS[3]) / 2, s, 0));
  if (detail) {
    front(D, -bay * 1.5, bay * 1.5, foot, 7.2, [{ y: sill, t: DOOR.t, w: DOOR.w, rise: DOOR.w, back: 'door', frame: 0 }], STONE, detail, { n: 3 }); kit.material = 'stone';
    for (const s of [-1, 1]) D.panel(Math.min(s * bay * 1.5, s * w), Math.max(s * bay * 1.5, s * w), foot, 7.2, 0); for (const g of sides) g.panel(-0.8, 0.8, foot, 7.2, 0);
  } else {
    coursed(D, -w - 0.05, w + 0.05, foot, y - 0.4, axes, 0.05); for (const g of sides) coursed(g, -0.8, 0.8, foot, y - 0.4, [], 0.05);
    for (const u of axes) { doorway(D, u, sill); kit.material = 'stone'; D.block(u - DOOR.w, u + DOOR.w, foot, sill, -0.5, 0.14); }
    kit.material = 'stone'; for (const [p, q] of [[-w, -bay - DOOR.w], [DOOR.w - bay, -DOOR.w], [DOOR.w, bay - DOOR.w], [bay + DOOR.w, w]]) D.block(p, q, foot, 0.85, 0, 0.1);
    if (year > 1950) for (const u of [-5.3, -bay / 2, bay / 2, 5.3]) hungLantern(D, u, 4.65);
  }
  kit.material = 'stone'; flat(kit, DOORS, 7.2);
  if (T) { D.panel(-w, w, 7.2, 8.45, 0); guard(D, -w, w, 7.2, 8.45, 0, 'stone'); f.panel(-half, half, edge, PARAPET, 0); guard(f, -half, half, 20.5, PARAPET, 0, 'stone'); trophy(f, 1.6, edge, PARAPET, 1.86, detail); return; }
  ledge(f, -half, half, 13.35, 13.75, 0.3, detail); ledge(f, -half, half, 19.1, 19.3, 0.14, detail); ledge(f, -half, half, 19.75, edge, 0.5, detail);
  D.block(-w - 0.14, w + 0.14, y - 0.4, y - 0.22, -1.1, 0.1); D.block(-w - 0.26, w + 0.26, y - 0.22, y, -1.1, 0.24);
  D.block(-w, w, y + 0.87, y + 1.04, -0.34, -0.01);
  for (const s of [-1, 1]) D.block(s * (w - 0.21) - 0.16, s * (w - 0.21) + 0.16, y + 0.87, y + 1.04, -1.1, -0.34);
  const step = (2 * w - 0.42) / 3;
  for (let i = 0; i < 4; i++) D.block(-w + i * step, -w + i * step + 0.42, y, y + 1.05, -0.38, 0);
  if (detail) D.block(-w, w, y, y + 0.87, -0.25, -0.1);
  else {
    const spindle = (u: number, d: number) => turned(kit, C + u, DOORS[3] + d, [[0.105, y], [0.06, y + 0.22], [0.13, y + 0.42], [0.06, y + 0.74], [0.1, y + 0.87]], 4, 0, 'open');
    for (let i = 0; i < 3; i++) for (let j = 1; j <= 11; j++) spindle(-w + 0.42 + i * step + j * (step - 0.42) / 12, -0.18);
    for (const s of [-1, 1]) for (const d of [-0.62, -0.92]) spindle(s * (w - 0.21), d);
    kit.material = 'iron'; turned(kit, C, n1 - 0.9, [[0.07, 20.5], [0.05, 29.2], [0.1, 29.3], [0, 29.5]], 5);
  }
  for (const s of [-1, 1]) { const [p, q] = s > 0 ? [1.6, half] : [-half, -1.6]; balustrade(f, p, q, edge, PARAPET, [p + (s > 0 ? 0.25 : 0.26), q - (s > 0 ? 0.26 : 0.25)], !detail); }
  trophy(f, 1.6, edge, PARAPET, 1.86, detail);
};
