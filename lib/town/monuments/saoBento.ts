import { frameOf, MeshKit, type Builder } from '../build.ts';
import { DOWN, turned, UP, type V3 } from './medievalKit.ts';
import { boxFaces, facade, finial, footOf, front, ledge, pilaster, steps, v3, window, type Box, type Detail, type Facade, type Ground, type Row, type Skin } from './modernParts.ts';

/**
 * Colégio de São Bento (begun before 1568, stands) and its church (hallowed 1634, pulled down 1932).
 * Sizes, sources and what is guessed: sites/coimbra-timeline/dossiers/bento-brief.md. Mostly S. A. de Castro's thesis of 2012 (its plans are
 * vectors: PDF 42, 125-143), Haupt's plan and front, and the photographs alta-43, 221, 298.
 *
 * `saoBento` is the whole college, by its outline on today's map (OpenStreetMap), which agrees with Castro's plans. `saoBentoWing` is the low
 * rooms under lean-to roofs at the foot of the garden front (air photograph of 2018), drawn in the frame of the first.
 */
const HOME = { at: [256.2, 207.5], turn: 320.4, floor: 90.5 } as const;
const X0 = -38.9, X1 = 38.9, Z0 = -61.5, EAVES = 14.4, RIDGE = 17.8, S1 = 5.2, S2 = 9.1;
/** the three bays at the south-west end of the north-west front stand 3.5 m forward of the rest: the map, Castro PDF 125, the wider bays on alta-43 */
const STEP = 19.8, SET = -3.5;
/** the ridges: north-west, south-east, between the courts, south-west, north-east (once there is a range) */
const RN = -10.5, RS = -54.4, RC = -13, RW = 31.5, RE = -33;
/** how far the tiles stand out over the wall: 0.85 m at both corners of the side by the aqueduct (panoramas of 2026), about 1 m by the laser */
const EDGE = 0.83;
const BAY = -Z0 / 12;
/**
 * The bays of the two long fronts, from the corner between them, measured from panoramas of September 2026 (ticket 1358): thirteen on the north-west front, 4.17 m apart; on the side by the
 * aqueduct nine, two before each pilaster and five between, a door in the second and the last but one. And the three rows of their openings, which the panoramas and the laser agree on to 0.2 m.
 */
const NORTH = { first: 4.5, step: 4.17, n: 13 }, EAST = [3.85, 9.6, 17.4, 23.2, 29, 34.8, 40.6, 48.4, 54.15], PIERS = [12.4, 45.6], DOORS = [1, 7];
const GLASS = 0.65, HIGH = { ground: [1.3, 3.16], low: [0.8, 2.82], first: [6.1, 8.23], second: [10.23, 12.3] } as const;
const YARD: Box = [-7, -47.3, 24.2, -17.5], WELL = [-2.2, STEP] as const, CHURCH = -12.4;
const SKIN: Skin = { wall: 'white', trim: 'base', roof: 'tileOld' }, STONE = 'base';
/** What the year decides: the mouldings of the 18th century, the range in the cloister's open side (date a guess), the front freed of the church. */
const state = (year: number) => ({ dressed: year >= 1700, closed: year >= 1880, freed: year >= 1932 });
const cloisterOf = (closed: boolean): Box => closed ? [-27, -38.5, -19, -26.1] : [-38.1, -42.6, -19, -22];

const tall = (dressed: boolean): Row[] => { const o: Partial<Row> = { frame: 0.2, bars: [2, 4], deep: true, ...(dressed ? { head: 'ledge' } : {}) }; return [window(S1 + 0.75, 2.8, 0.66, o), window(S2 + 0.75, 2.8, 0.66, o)]; };
const small = (dressed: boolean): Row[] => { const o: Partial<Row> = { frame: 0.2, bars: [3, 3], deep: true, ...(dressed ? { head: 'ledge' } : {}) }; return [window(S1 + 1.25, 1.95, 0.6, o), window(S2 + 1.25, 1.95, 0.6, o)]; };
const opening = ([y, t]: readonly [number, number], more: Partial<Row> = {}): Row => ({ y, t, w: GLASS, frame: 0.2, bars: [4, 6], deep: true, ...more });
/** The stone round one window of the 18th century: a cornice on consoles, a strip at each side, a panelled apron down to the floor line. On the ground floor only a frieze, a cornice and a sill. */
function carved(f: Facade, u: number, [y, t]: readonly [number, number], floor: number | null, detail: Detail, door = false) {
  const { kit } = f, top = t + (floor === null ? 0.56 : 0.75), wide = floor === null ? 1.2 : floor > 7 ? 1.28 : 1.42, half = floor === null ? 0.91 : 1.08;
  kit.material = STONE;
  if (detail === 1) { f.panel(u - wide, u + wide, top, top + 0.26, 0.1); if (floor !== null) f.panel(u - half, u + half, floor, y - 0.1, 0.05); return; }
  f.panel(u - half, u + half, t + 0.2, top, 0.05); f.block(u - wide, u + wide, top, top + 0.26, 0, floor === null ? 0.28 : 0.36);
  if (floor === null) { if (!door) f.block(u - 0.98, u + 0.98, y - 0.24, y - 0.16, 0, 0.1); return; }
  for (const s of [-1, 1]) { const a = u + s * 0.97; f.panel(a - 0.11, a + 0.11, y - 0.06, top - 0.42, 0.07); f.block(a - 0.13, a + 0.13, top - 0.42, top, 0, 0.2); }
  f.block(u - 1.2, u + 1.2, y - 0.2, y - 0.06, 0, 0.17);
  // the apron: a border round a panel that lies deeper
  const [b, c] = [floor, y - 0.2]; f.panel(u - half, u + half, b, c, 0.05); f.block(u - half, u + half, b, b + 0.14, 0, 0.12); f.block(u - half, u - half + 0.24, b + 0.14, c, 0, 0.1); f.block(u + half - 0.24, u + half, b + 0.14, c, 0, 0.1);
}
/** One storey over another at these places along a wall: the openings as holes, plain wall between them. What is in the lowest row is said for each place. */
function storeys(f: Facade, u0: number, u1: number, foot: number, at: readonly number[], low: (i: number) => Row, dressed: boolean, ground: Ground, detail: Detail) {
  const up = [opening(HIGH.first), opening(HIGH.second)], order = at.map((u, i) => ({ u, i })).sort((a, b) => a.u - b.u);
  if (detail === 2) { // far off a few dark patches over the whole of it
    const { kit } = f; kit.material = 'white'; f.panel(u0, u1, foot, EAVES, 0); kit.material = 'glass';
    for (const [y, t] of [HIGH.first, HIGH.second]) for (let k = 0; k < order.length; k += 2) { const a = order[k].u, b = order[Math.min(k + 1, order.length - 1)].u, m = (a + b) / 2, w = GLASS * (b > a ? 2 : 1); f.panel(m - w, m + w, y, t, 0.12); }
    return;
  }
  let from = u0;
  for (const { u, i } of order) {
    const r = low(i), h = 1.3;
    f.kit.material = 'white'; if (u - h > from + 1e-6) f.panel(from, u - h, foot, EAVES, 0);
    front(f, u - h, u + h, foot, EAVES, [r, ...up], SKIN, detail, { n: 1, land: ground, cellar: false }); from = u + h;
    if (dressed) { carved(f, u, [r.y, r.t], null, detail, !!r.back); carved(f, u, HIGH.first, S1 + 0.14, detail); carved(f, u, HIGH.second, HIGH.first[1] + 1.01, detail); }
  }
  f.kit.material = 'white'; if (u1 > from + 1e-6) f.panel(from, u1, foot, EAVES, 0);
}
const arch = (y: number, only?: Row['only']): Row => ({ y, t: 2.65, w: 1.35, rise: 1.35, frame: 0.22, bars: [4, 5], only });

/** Mouldings of a front from u0 to u1: cornice, string courses, piers up its height with a pinnacle over each. */
function dress(f: Facade, u0: number, u1: number, foot: number, dressed: boolean, piers: readonly (number | readonly [number, number])[], detail: Detail, usual = 0.42, turns: readonly [number, number] = [0, 0]) {
  const { kit } = f;
  if (detail === 2) return;
  kit.material = STONE; ledge(f, u0 - turns[0] * EDGE, u1 + turns[1] * EDGE, EAVES - 0.4, EAVES, EDGE + 0.02, detail); // `turns`: the ends where it goes round a corner
  if (!dressed) return;
  for (const y of [S1, S2]) { kit.material = STONE; f.block(u0, u1, y - 0.14, y + 0.14, 0, 0.14); }
  // under the cornice a frieze of stone down to its lowest moulding, which the windows touch
  f.panel(u0, u1, EAVES - 1.06, EAVES - 0.4, 0.05); if (detail === 0) f.block(u0, u1, EAVES - 1.06, EAVES - 0.94, 0, 0.1);
  for (const p of piers) { const [u, half] = typeof p === 'number' ? [p, usual] : p; kit.material = STONE; if (detail === 1) f.panel(u - half, u + half, foot, EAVES - 0.4, 0.09); else f.block(u - half, u + half, foot, EAVES - 0.4, 0, 0.09); }
}
/** The stone flames along the eaves: a block on the edge of the roof, an urn on it. */
function flame(kit: MeshKit, x: number, z: number, detail: Detail) {
  if (detail === 2) return;
  kit.material = STONE;
  if (detail === 0) for (const { f, half } of boxFaces(kit, x - 0.3, z - 0.3, x + 0.3, z + 0.3)) f.panel(-half, half, EAVES - 0.1, EAVES + 1.05, 0);
  if (detail === 0) kit.quad(v3(x - 0.3, EAVES + 1.05, z - 0.3), v3(x + 0.3, EAVES + 1.05, z - 0.3), v3(x + 0.3, EAVES + 1.05, z + 0.3), v3(x - 0.3, EAVES + 1.05, z + 0.3), UP);
  finial(kit, x, z, detail === 0 ? EAVES + 1.05 : EAVES, detail === 0 ? 1.5 : 2.4, detail, true);
}
/** One roof over all ranges: straight slopes from the eaves of the outline and of the courts up to ridges of one height. */
function roofs(kit: MeshKit, { closed, freed }: ReturnType<typeof state>, detail: Detail) {
  // the edge of the tiles lies in the cornice: a roof has no underside, and from below one would look through it
  const e = EDGE, i = 0.18, c = cloisterOf(closed), y = EAVES - 0.02, hip = -30.4, end = closed ? RE : hip;
  const lo = (x: number, z: number) => v3(x, y, z), hi = (x: number, z: number) => v3(x, RIDGE, z), q = (a: V3, b: V3, c: V3, d: V3) => kit.quad(a, b, c, d, UP);
  const [ox0, oz0, ox1, oz1] = [X0 - e, Z0 - e, X1 + e, e], back = SET + e, c0 = closed ? c[0] + i : ox0, cz0 = c[1] + i, cz1 = c[3] - i, c1 = c[2] - i, [yx0, yz0, yx1, yz1] = [YARD[0] + i, YARD[1] + i, YARD[2] - i, YARD[3] - i];
  // the ridge tiles bedded in lime
  const crest = (ax: number, az: number, bx: number, bz: number) => { if (detail) return; const f = ax === bx ? facade(kit, ax, (az + bz) / 2, 1, 0) : facade(kit, (ax + bx) / 2, az, 0, 1), h = Math.hypot(bx - ax, bz - az) / 2; f.block(-h, h, RIDGE - 0.12, RIDGE + 0.12, -0.16, 0.16); };
  kit.material = 'tilePale'; crest(end, RS, RW, RS); crest(end, RN, RW, RN); crest(RW, RS, RW, RN); crest(RC, RS, RC, RN); if (closed) crest(RE, RS, RE, RN);
  kit.material = SKIN.roof;
  q(lo(ox0, oz0), lo(ox1, oz0), hi(RW, RS), hi(end, RS)); q(lo(ox1, oz1), lo(ox1, oz0), hi(RW, RS), hi(RW, RN)); q(lo(STEP, oz1), lo(ox1, oz1), hi(RW, RN), hi(STEP, RN));
  if (freed) q(lo(ox0, back), lo(STEP, back), hi(STEP, RN), hi(end, RN));
  else { q(lo(ox0, back), lo(CHURCH, back), hi(CHURCH, RN), hi(end, RN)); q(lo(CHURCH, 0), lo(WELL[0], 0), hi(WELL[0], RN), hi(CHURCH, RN)); }
  q(lo(c0, cz0), lo(c1, cz0), hi(RC, RS), hi(end, RS)); q(lo(c0, cz1), lo(c1, cz1), hi(RC, RN), hi(end, RN)); q(lo(c1, cz1), lo(c1, cz0), hi(RC, RS), hi(RC, RN));
  q(lo(yx0, yz0), lo(yx1, yz0), hi(RW, RS), hi(RC, RS)); q(lo(yx0, yz1), lo(yx1, yz1), hi(RW, RN), hi(RC, RN)); q(lo(yx0, yz1), lo(yx0, yz0), hi(RC, RS), hi(RC, RN)); q(lo(yx1, yz1), lo(yx1, yz0), hi(RW, RS), hi(RW, RN));
  if (closed) { q(lo(ox0, back), lo(ox0, oz0), hi(RE, RS), hi(RE, RN)); q(lo(c0, cz1), lo(c0, cz0), hi(RE, RS), hi(RE, RN)); }
  else { kit.tri(lo(ox0, back), lo(ox0, cz1), hi(hip, RN), UP); kit.tri(lo(ox0, oz0), lo(ox0, cz0), hi(hip, RS), UP); }
  // where the deeper part ends its slope stands over the other
  kit.material = 'white'; if (freed) kit.tri(lo(STEP, oz1), lo(STEP, back), hi(STEP, RN), v3(-1, 0, 0)); else kit.tri(lo(CHURCH, 0), lo(CHURCH, back), hi(CHURCH, RN), v3(-1, 0, 0));
}
/** The small open lantern on the ridge over the garden, on the print of about 1885 (alta-221) only: what it was for and its years are not known. */
function ridgeLantern(kit: MeshKit, x: number, detail: Detail) {
  if (detail === 2) return;
  const y0 = RIDGE - 0.5, y1 = RIDGE + 1.5, w = 0.95;
  for (const { f, half } of boxFaces(kit, x - w, RS - w, x + w, RS + w)) { kit.material = 'white'; f.panel(-half, half, y0, y1, 0); kit.material = 'dark'; for (const s of [-1, 1]) f.panel(s * 0.42 - 0.27, s * 0.42 + 0.27, RIDGE + 0.45, y1 - 0.2, 0.03); }
  kit.material = SKIN.roof; turned(kit, x, RS, [[1.85, y1 - 0.02], [0.55, y1 + 0.85], [0, y1 + 0.95]], 4, Math.PI / 4); kit.material = 'stoneDark'; level(kit, [x - 1.3, RS - 1.3, x + 1.3, RS + 1.3], y1 - 0.02, DOWN);
  kit.material = STONE; finial(kit, x, RS, y1 + 0.8, 0.8, detail);
}
/** A side of the cloister: buttresses through the three storeys, an arch to a bay (open at first, glazed now), a window on each floor. */
function bays(f: Facade, half: number, n: number, glazed: boolean, detail: Detail) {
  const { kit } = f, s = half * 2 / n, o = { y0: 0.02, spring: 2.95, rise: 1.25, half: 1.25 }, us = Array.from({ length: n }, (_, k) => -half + (k + 0.5) * s), up = small(false);
  if (glazed) front(f, -half, half, -0.5, EAVES, [{ y: 0.9, t: 2.95, w: 1.25, rise: 1.25, frame: 0.2, bars: [4, 4] }, ...up], SKIN, detail, { n, cellar: false });
  else {
    if (detail === 0) { kit.material = STONE; f.wall(-half, half, 0.02, S1, us.map((u) => ({ ...o, u })), 8, { depth: 0.6, reveal: STONE }); }
    else { kit.material = 'white'; f.panel(-half, half, 0, S1, 0); if (detail === 1) { kit.material = 'dark'; for (const u of us) f.fill({ ...o, u }, 0.08, 4); } }
    front(f, -half, half, S1, EAVES, up, SKIN, detail, { n, cellar: false });
  }
  if (detail === 2) return;
  kit.material = STONE;
  for (let k = 1; k < n; k++) { const u = -half + k * s; pilaster(f, u, 0.4, 0, S1 - 0.1, 0.5, detail); kit.material = STONE; if (detail === 0) { f.block(u - 0.4, u + 0.4, S1 - 0.1, EAVES - 0.3, 0, 0.38); f.block(u - 0.48, u + 0.48, S2 - 0.3, S2, 0, 0.46); } else f.panel(u - 0.4, u + 0.4, S1 - 0.1, EAVES - 0.3, 0.38); }
  if (detail === 0) for (const y of [S1, S2]) f.block(-half, half, y - 0.1, y + 0.1, 0, 0.1);
}
const court = (kit: MeshKit, [x0, z0, x1, z1]: Box) => ({
  nw: { f: facade(kit, (x0 + x1) / 2, z1, 0, -1), half: (x1 - x0) / 2 }, se: { f: facade(kit, (x0 + x1) / 2, z0, 0, 1), half: (x1 - x0) / 2 },
  sw: { f: facade(kit, x1, (z0 + z1) / 2, -1, 0), half: (z1 - z0) / 2 }, ne: { f: facade(kit, x0, (z0 + z1) / 2, 1, 0), half: (z1 - z0) / 2 },
});
const level = (kit: MeshKit, [x0, z0, x1, z1]: Box, y: number, up: V3) => kit.quad(v3(x0, y, z0), v3(x1, y, z0), v3(x1, y, z1), v3(x0, y, z1), up);

/** saoBento: the whole college, its courts and its four sides. */
export const saoBento: Builder = (kit, _it, ground, detail, year) => {
  const now = state(year), { dressed, closed, freed } = now, foot = footOf(ground, [X0, Z0, X1, 0]), c = cloisterOf(closed);
  // ---- the north-west front ----
  const N = facade(kit, 0, SET, 0, 1), B = facade(kit, 0, 0, 0, 1), low = Math.max(foot, Math.min(-1.5, footOf(ground, [X0, SET - 1, X1, 0]))), up = tall(dressed), head = dressed ? { head: 'ledge' as const } : {};
  const sill = opening(HIGH.ground), door: Row = { y: 0.02, t: 3.16, w: 0.85, frame: 0.2, back: 'door' }, places = Array.from({ length: NORTH.n }, (_, i) => X0 + NORTH.first + i * NORTH.step);
  if (freed) {
    // (a door stands in the eleventh today; since when is not known)
    const way = (i: number): Row => year >= 1990 && i === 10 ? { ...door, w: 0.6, y: ground(places[i], SET + 0.6) + 0.03 } : sill;
    storeys(N, X0, STEP, low, places, way, dressed, ground, detail); dress(N, X0, STEP, low, dressed, [X0 + 0.65], detail, 0.65, [1, 0]);
    // `front` hands the wall over between rows by height, so a door and windows beside it are drawn as strips of their own
    const w = (X1 - STEP) / 3;
    storeys(B, STEP, X1, low, [0, 1, 2].map((k) => STEP + (k + 0.5) * w), (k) => k === 1 ? door : sill, dressed, ground, detail);
    kit.material = STONE; steps(B, STEP + w * 1.5, 1.3, 0, ground, detail); dress(B, STEP, X1, low, dressed, [STEP + 0.42, X1 - 0.42], detail, 0.42, [1, 1]); flame(kit, STEP + 0.4, -0.1, detail);
    const side = facade(kit, STEP, SET / 2, -1, 0); kit.material = 'white'; side.panel(SET / 2, -SET / 2, low, EAVES, 0); dress(side, SET / 2, -SET / 2, low, dressed, [], detail);
  } else {
    // before 1932 the church stood against it: five of the same bays beside it are free, a sixth would touch its wall (no picture shows them)
    storeys(N, X0, CHURCH, low, places.slice(0, 5), () => sill, dressed, ground, detail); dress(N, X0, CHURCH, low, dressed, [X0 + 0.65], detail, 0.65, [1, 0]);
    // the way into the college, between the church's front and the set-back wall: Castro PDF 125 (its height a guess)
    const G = facade(kit, CHURCH, SET / 2, -1, 0), y = Math.max(0.02, ground(CHURCH - 0.8, SET / 2) + 0.03);
    front(G, SET / 2, -SET / 2, low, EAVES, [{ ...door, ...head, y, t: y + 3, w: 0.95 }], SKIN, detail, { n: 1, cellar: false });
    if (detail < 2) { kit.material = STONE; ledge(G, SET / 2, -SET / 2, EAVES - 0.4, EAVES, 0.3, detail); }
    kit.material = 'white'; B.panel(CHURCH, WELL[0], low, EAVES, 0); B.panel(STEP, X1, low, EAVES, 0); dress(B, 26.1, X1, low, dressed, [X1 - 0.42], detail, 0.42, [0, 1]);
    // the well between church and college
    kit.material = 'white'; facade(kit, 0, RN, 0, 1).panel(WELL[0], WELL[1], -1, RIDGE, 0);
    for (const [x, s] of [[WELL[0], 1], [WELL[1], -1]]) kit.quad(v3(x, -1, 0.5), v3(x, -1, RN), v3(x, RIDGE, RN), v3(x, EAVES + 0.02, 0.5), v3(s, 0, 0));
    kit.material = 'paving'; level(kit, [WELL[0], RN, WELL[1], 0], 0.03, UP);
  }
  // ---- the south-west front: high arches below ----
  const W = facade(kit, X1, Z0 / 2, 1, 0), hw = -Z0 / 2, deep = Math.min(-1.5, footOf(ground, [X1 - 0.5, Z0, X1, 0]));
  front(W, -hw, hw, deep, EAVES, [arch(-0.9), ...small(dressed)], SKIN, detail, { n: 12, cellar: false, far: 6 });
  dress(W, -hw, hw, deep, dressed, [-hw + 0.42, -hw + 2 * BAY, hw - 2 * BAY, hw - 0.42], detail);
  if (dressed) { for (const z of [-0.1, -2 * BAY, Z0 + 2 * BAY, Z0 + 0.1]) flame(kit, X1 - 0.1, z, detail); } // none at the two corners of the side by the aqueduct (panoramas of 2026; alta-43 shows none at the north one)
  if (detail < 2) { kit.material = STONE; W.block(-hw, hw, -1.5, -1.3, 0, 0.16); }
  // ---- the garden front, seen from outside its left end lies to the south-west ----
  const S = facade(kit, 0, Z0, 0, -1), s = X1 / 7.5, a = -X1 + 7 * s, south = Math.min(-1.5, footOf(ground, [X0, Z0, X1, Z0 + 0.5]));
  front(S, -X1, a, south, EAVES, [window(1.2, 2.8, 0.7, { frame: 0.22, bars: [2, 4] }), ...small(dressed)], SKIN, detail, { n: 7, cellar: false, far: 4 });
  front(S, a, X1, south, EAVES, [{ ...arch(0.9), w: 1.1, rise: 1.1, t: 2.8 }, ...small(dressed)], SKIN, detail, { n: 8, cellar: false, far: 4 });
  dress(S, -X1, X1, south, dressed, [-X1 + 0.42, X1 - 0.42], detail, 0.42, [1, 1]);
  if (year >= 1860 && year < 1940) ridgeLantern(kit, 4.5, detail);
  // ---- the side by the aqueduct ----
  if (closed) {
    const h = (SET - Z0) / 2, E = facade(kit, X0, (SET + Z0) / 2, -1, 0), e = Math.min(-1.5, footOf(ground, [X0, Z0, X0 + 0.5, SET]));
    // panoramas of September 2026 through the arches: Y4I8V1uU4SQU6TS7kCDSFw, KnH6nHf4xz77ILeJKJ1RzA (dossiers/today/bairro-sousa-pinto/sao-bento-1358.md). A door and a low window are on a photograph
    // of about 1935-50 (alta-95); earlier is a guess. The ground falls to the south-east: only the first bay has its window at the height of the other front
    const from = Math.sign(E.at(1, 0, 0).z - E.at(0, 0, 0).z), at = (d: number) => from * (h - d), leaf = year >= 1932 ? DOORS : [];
    const low = (i: number): Row => { const y = ground(X0 - 0.8, SET - EAST[i]) + 0.05; return leaf.includes(i) ? { ...door, w: 0.78, y, t: i === 1 ? 3.16 : 2.95 } : opening(i ? HIGH.low : HIGH.ground); };
    storeys(E, -h, h, e, EAST.map(at), low, dressed, ground, detail); dress(E, -h, h, e, dressed, [at(0.65), ...PIERS.map(at), [at(57.05), 0.95]], detail, 0.62);
    if (dressed && detail === 0) { // a plinth that goes down with the ground, and iron before the low windows
      const cuts = [0, ...DOORS.filter(() => leaf.length).flatMap((i) => [EAST[i] - 0.98, EAST[i] + 0.98]), 2 * h];
      const top = (d: number) => ground(X0 - 0.8, SET - Math.min(d, 2 * h)) + 0.55;
      kit.material = STONE;
      for (let k = 0; k < cuts.length; k += 2) { const n = Math.ceil((cuts[k + 1] - cuts[k]) / 8), s = (cuts[k + 1] - cuts[k]) / n; for (let j = 0; j < n; j++) {
        const [p, q] = [cuts[k] + j * s, cuts[k] + (j + 1) * s].sort((x, y) => at(x) - at(y)), [A, B, C, D] = [E.at(at(p), e, 0.11), E.at(at(q), e, 0.11), E.at(at(q), top(q), 0.11), E.at(at(p), top(p), 0.11)];
        kit.quad(A, B, C, D, E.out); kit.quad(D, C, E.at(at(q), top(q), 0), E.at(at(p), top(p), 0), UP);
      } }
      kit.material = 'iron';
      for (const [i, d] of EAST.entries()) if (i && !leaf.includes(i)) { const [y, t] = HIGH.low; for (let j = 0; j < 5; j++) { const u = at(d) + (j - 2) * 0.26; E.panel(u - 0.018, u + 0.018, y, t, 0.02); } for (const v of [0.25, 0.5, 0.75]) E.panel(at(d) - GLASS, at(d) + GLASS, y + (t - y) * v - 0.018, y + (t - y) * v + 0.018, 0.02); }
    }
  } else {
    // two dormitories end here, a blind wall of one storey (its height a guess) runs from one to the other
    const e = footOf(ground, [X0, Z0, X0 + 0.5, 0]);
    for (const [z0, z1, out] of [[c[3], SET, 1], [Z0, c[1], -1]]) { const h = (z1 - z0) / 2, E = facade(kit, X0, (z0 + z1) / 2, -1, 0), far = Math.sign(E.at(1, 0, 0).z - E.at(0, 0, 0).z) * out; kit.material = 'white'; E.panel(-h, h, e, EAVES, 0); dress(E, -h, h, e, dressed, [far * (h - 0.42)], detail); }
    const B = facade(kit, X0, (c[1] + c[3]) / 2, -1, 0), b = (c[3] - c[1]) / 2, I = facade(kit, c[0], (c[1] + c[3]) / 2, 1, 0);
    kit.material = 'white'; B.panel(-b, b, e, S1, 0); I.panel(-b, b, 0, S1, 0); kit.material = STONE; level(kit, [X0, c[1], c[0], c[3]], S1, UP);
    if (detail === 0) B.block(-b, b, S1 - 0.22, S1, 0, 0.14);
    // the bare ends of the two ranges over that wall
    for (const s of [-1, 1]) { const z = s > 0 ? c[3] : c[1], f = facade(kit, (X0 + c[0]) / 2, z, 0, -s); kit.material = 'white'; f.panel(-0.4, 0.4, S1, EAVES, 0); }
  }
  // ---- the cloister ----
  const C = court(kit, c), walk = 4.4;
  bays(C.sw.f, C.sw.half, closed ? 3 : 5, closed, detail);
  if (closed) for (const s of [C.nw, C.se, C.ne]) front(s.f, -s.half, s.half, -0.5, EAVES, [window(1.4, 2, 0.6, { deep: false }), ...small(false)], SKIN, detail, { n: s === C.ne ? 3 : 1, cellar: false, lite: true });
  else {
    bays(C.nw.f, C.nw.half, 4, false, detail); bays(C.se.f, C.se.half, 4, false, detail);
    if (detail === 0) {
      const w: Box = [c[0], c[1] - walk, c[2] + 4.2, c[3] + walk], top = 4.85, V = court(kit, w); kit.material = 'white';
      for (const s of [V.nw, V.se, V.sw, V.ne]) if (s !== V.ne) s.f.panel(-s.half, s.half, 0, top, 0);
      for (const z of [c[3] + walk / 2, c[1] - walk / 2]) facade(kit, c[0], z, 1, 0).panel(-walk / 2, walk / 2, 0, top, 0);
      for (const b of [[w[0], c[3] - 0.6, w[2], w[3]], [w[0], w[1], w[2], c[1] + 0.6], [c[2] - 0.6, c[1] + 0.6, w[2], c[3] - 0.6]] as Box[]) level(kit, [b[0], b[1] + (b[1] === c[3] - 0.6 ? 0.6 : 0), b[2], b[3] - (b[3] === c[1] + 0.6 ? 0.6 : 0)], top, DOWN);
      kit.material = 'door'; for (const u of [-6.9, 0, 6.9]) V.sw.f.panel(u - 0.6, u + 0.6, 0.03, 2.5, 0.04);
    }
  }
  kit.material = 'paving'; level(kit, closed || detail > 0 ? c : [c[0], c[1] - walk, c[2] + 4.2, c[3] + walk], 0.03, UP);
  // ---- the closed service court: no picture of it, plain ----
  const Y = court(kit, YARD);
  for (const s of [Y.nw, Y.se, Y.sw, Y.ne]) front(s.f, -s.half, s.half, -0.5, EAVES, [window(1.4, 1.8, 0.55, { deep: false, bars: [2, 2] }), ...small(false).map((r) => ({ ...r, bars: [2, 2] as const }))], SKIN, detail, { n: 7, cellar: false, lite: true, far: 3 });
  kit.material = 'paving'; level(kit, YARD, 0.03, UP);
  if (detail === 0) for (const s of [...Object.values(Y), ...Object.values(C)]) { if (!closed && s === C.ne) continue; kit.material = STONE; ledge(s.f, -s.half, s.half, EAVES - 0.3, EAVES, 0.2, detail, false); }
  roofs(kit, now, detail);
};

/** A kit that draws in the college's frame for a row that stands in its own. */
class InHome extends MeshKit {
  readonly to: MeshKit; readonly m: ReturnType<typeof frameOf>;
  constructor(to: MeshKit, m: ReturnType<typeof frameOf>) { super(); this.to = to; this.m = m; }
  override tri(a: V3, b: V3, c: V3, out?: V3) { this.to.material = this.material; this.to.tri(a.clone().applyMatrix4(this.m), b.clone().applyMatrix4(this.m), c.clone().applyMatrix4(this.m), out?.clone().transformDirection(this.m)); }
}
/**
 * saoBentoWing: low rooms at the foot of the garden front, two deeper ones at its ends and a narrow one between, under lean-to roofs of new tiles.
 * Map and air photograph of 2018 give their outline only: heights are guesses, the walls, which no picture shows, stay plain.
 */
export const saoBentoWing: Builder = (own, it, land, detail) => {
  const m = frameOf(it.at, it.turn, it.floor ?? 87.1).invert().multiply(frameOf(HOME.at, HOME.turn, HOME.floor)), kit = new InHome(own, m) as MeshKit, lift = (it.floor ?? 87.1) - HOME.floor;
  const ground: Ground = (x, z) => { const p = v3(x, 0, z).applyMatrix4(m); return land(p.x, p.z) + lift; }, TOP = 0.7, FALL = 0.16, wide = -71.3, thin = -65.8, y = (z: number) => TOP - (Z0 - z) * FALL;
  for (const [x0, x1, z] of [[X0 + 0.5, -17.2, wide], [-17.2, 14.4, thin], [14.4, X1 - 0.9, wide]]) {
    const foot = Math.min(y(z) - 2, footOf(ground, [x0, z, x1, Z0])), S = facade(kit, (x0 + x1) / 2, z, 0, -1), h = (x1 - x0) / 2, deep = z === wide;
    kit.material = 'white'; S.panel(-h, h, foot, y(z), 0);
    // the flanks: whole at the outer ends, beside the narrow room only what stands out over it
    if (deep) for (const [x, s] of [[x0, -1], [x1, 1]]) kit.quad(v3(x, foot, z), v3(x, foot, Z0), v3(x, y(Z0), Z0), v3(x, y(z), z), v3(s, 0, 0));
    if (detail < 2) { kit.material = STONE; S.block(-h, h, y(z) - 0.2, y(z), 0, 0.12); }
    kit.material = 'tile'; const o = z - 0.1; kit.quad(v3(x0, y(o), o), v3(x1, y(o), o), v3(x1, TOP, Z0), v3(x0, TOP, Z0), UP);
  }
};

// ---------------------------------------------------------------------------------------------------------------- the church
const HALF = 10.75, BODY = -38, NAVE = -25, END = -47.5, LOW = 7.33, TOP = 18, PEAK = 21.5, MID = 3.9, MZ = (BODY + NAVE) / 2;
/** A ring standing out of a face, with its inner and outer edge. */
function hoop(f: Facade, u: number, y: number, r0: number, r1: number, d0: number, d1: number, n: number) {
  const p = (k: number, r: number, d: number) => { const t = k / n * Math.PI * 2; return f.at(u + Math.cos(t) * r, y + Math.sin(t) * r, d); }, c = f.at(u, y, 0);
  for (let k = 0; k < n; k++) { f.kit.quad(p(k, r0, d1), p(k + 1, r0, d1), p(k + 1, r1, d1), p(k, r1, d1), f.out); const away = p(k + 0.5, 1, 0).sub(c); f.kit.quad(p(k, r1, d0), p(k + 1, r1, d0), p(k + 1, r1, d1), p(k, r1, d1), away); f.kit.quad(p(k, r0, d0), p(k + 1, r0, d0), p(k + 1, r0, d1), p(k, r0, d1), away.clone().negate()); }
}
/** A framed window with grilles, laid on a wall. */
function pane(f: Facade, u: number, half: number, y0: number, y1: number, detail: Detail, w = 0.28, ears = false) {
  const { kit } = f;
  if (detail < 2) { kit.material = STONE; if (detail === 1) f.panel(u - half - w, u + half + w, y0 - w, y1 + w, 0.05); else { f.block(u - half - w, u - half, y0, y1, 0, 0.1); f.block(u + half, u + half + w, y0, y1, 0, 0.1); f.block(u - half - w, u + half + w, y0 - w, y0, 0, 0.1); f.block(u - half - w, u + half + w, y1, y1 + w, 0, 0.1); if (ears) for (const s of [-1, 1]) for (const y of [y0 - w, y1 + w - 0.3]) f.block(u + s * (half + w) - 0.12, u + s * (half + w) + 0.12, y - 0.06, y + 0.36, 0, 0.12); } }
  kit.material = 'glass'; f.panel(u - half, u + half, y0, y1, detail === 1 ? 0.09 : 0.03);
  if (detail === 0) { kit.material = 'iron'; for (let k = 1; k < 4; k++) { const a = u - half + k * half / 2; f.panel(a - 0.02, a + 0.02, y0, y1, 0.06); } for (let k = 1; k < 5; k++) { const y = y0 + (y1 - y0) * k / 5; f.panel(u - half, u + half, y - 0.02, y + 0.02, 0.06); } }
}
/** saoBentoChurch: porch of three arches, empty niches, two towers that were never raised, dome over the crossing. */
export const saoBentoChurch: Builder = (kit, _it, ground, detail) => {
  const body: Box = [-HALF, BODY, HALF, 0], foot = Math.min(-1, footOf(ground, [-HALF, END, HALF, 0])), F = facade(kit, 0, 0, 0, 1), n = detail === 0 ? 10 : 4, inner = 5.23;
  const gates = [[-MID, 1.15, 3.25, 1.2], [0, 1.47, 4.87, 1.47], [MID, 1.15, 3.25, 1.2]].map(([u, half, spring, rise]) => ({ u, half, y0: 0, spring, rise })), niches = [-MID, 0, MID].map((u) => ({ u, half: 0.8, y0: 7.45, spring: 9.75, rise: 0.8 }));
  // ---- the front ----
  kit.material = STONE; F.panel(-inner, inner, foot, 0, 0);
  if (detail === 0) {
    kit.material = 'white'; F.wall(-inner, inner, 0, LOW, gates, n, { depth: 1.1, reveal: STONE });
    F.wall(-inner, inner, LOW, 11.3, niches, n, { depth: 0.55, reveal: STONE, back: STONE }); F.panel(-inner, inner, 11.3, TOP, 0);
    // the porch behind the arches and the church door
    kit.material = 'white'; const P = facade(kit, 0, -7.9, 0, 1); P.panel(-inner, inner, 0, 6.9, 0);
    for (const s of [-1, 1]) { facade(kit, s * inner, -4.5, -s, 0).panel(-3.4, 3.4, 0, 6.9, 0); kit.quad(v3(s * inner, 6.9, -1.1), v3(s * inner, 6.9, -7.9), v3(0, 6.95, -7.9), v3(0, 6.95, -1.1), DOWN); }
    facade(kit, 0, -1.1, 0, -1).panel(-inner, inner, 6.4, 6.95, 0);
    kit.material = 'paving'; level(kit, [-inner, -7.9, inner, 0], 0.02, UP);
    kit.material = STONE; P.block(-1.35, -1, 0, 3.75, 0, 0.12); P.block(1, 1.35, 0, 3.75, 0, 0.12); P.block(-1.35, 1.35, 3.75, 4.1, 0, 0.16); kit.material = 'door'; P.panel(-1, 1, 0.03, 3.75, 0.04); kit.material = 'dark'; P.panel(-0.015, 0.015, 0.03, 3.75, 0.06);
    // iron grilles in the heads of the arches
    for (const g of gates) {
      kit.material = 'iron'; F.block(g.u - g.half, g.u + g.half, g.spring - 0.04, g.spring + 0.04, -0.6, -0.52);
      for (let i = -4; i <= 4; i++) { const x = i * g.half / 5, h = g.rise * Math.sqrt(1 - (x / g.half) ** 2); F.panel(g.u + x - 0.02, g.u + x + 0.02, g.spring - (g.u ? 0 : 1.1), g.spring + h, -0.55); }
      hoop(F, g.u, g.spring + g.rise * 0.42, g.rise * 0.2, g.rise * 0.25, -0.54, -0.5, 10);
    }
    for (const o of niches) for (let i = 1; i < 6; i++) { const t = Math.PI * i / 6; kit.material = 'stoneDark'; const a = F.at(o.u, o.spring, -0.5), b = F.at(o.u + Math.cos(t) * 0.74, o.spring + Math.sin(t) * 0.74, -0.5), w = v3(0, 0.025, 0); kit.quad(a.clone().sub(w), b.clone().sub(w), b.clone().add(w), a.clone().add(w), F.out); }
  } else {
    kit.material = 'white'; F.panel(-inner, inner, 0, TOP, 0);
    kit.material = 'dark'; for (const g of gates) F.fill(g, 0.1, n); if (detail === 1) { kit.material = STONE; for (const o of niches) F.fill(o, 0.1, n); }
  }
  for (const s of [-1, 1]) { kit.material = 'white'; F.panel(Math.min(s * inner, s * HALF), Math.max(s * inner, s * HALF), foot, TOP, 0); pane(F, s * 8.08, 0.6, 11.8, 13.95, detail); if (detail < 2) pane(F, s * MID, 0.59, 11.8, 13.95, detail, 0.26, true); }
  if (detail < 2) pane(F, -8.08, 0.6, 2.35, 3.2, detail, 0.24);
  // the round window in its square
  if (detail < 2) { kit.material = STONE; F.block(-1.8, 1.8, 11.55, 15.15, 0, 0.08); if (detail === 0) for (const a of [-1, 1]) for (const y of [11.55, 15.15]) F.block(a * 1.8 - 0.17, a * 1.8 + 0.17, y - 0.17, y + 0.17, 0, 0.12); hoop(F, 0, 13.35, 1.23, 1.55, 0.08, 0.24, detail === 0 ? 24 : 8); }
  kit.material = 'glass'; kit.fan(Array.from({ length: [24, 8, 6][detail] }, (_, k) => { const t = k / [24, 8, 6][detail] * Math.PI * 2; return F.at(Math.cos(t) * 1.25, 13.35 + Math.sin(t) * 1.25, 0.12); }), F.out);
  if (detail === 0) { kit.material = 'iron'; for (let i = -3; i <= 3; i++) { const x = i * 0.32, h = Math.sqrt(1.23 ** 2 - x * x); F.panel(x - 0.02, x + 0.02, 13.35 - h, 13.35 + h, 0.15); F.panel(-h, h, 13.35 + x - 0.02, 13.35 + x + 0.02, 0.15); } }
  if (detail < 2) {
    kit.material = STONE;
    for (const u of [-10.33, -5.68, 5.68, 10.33]) { pilaster(F, u, 0.42, Math.max(foot, -0.6), LOW - 0.33, 0.2, detail); kit.material = STONE; pilaster(F, u, 0.42, LOW, TOP - 1, 0.18, detail); }
    F.block(-HALF, HALF, TOP - 1, TOP - 0.85, 0, 0.1);
    for (const g of gates) if (detail === 0) F.surround(g, 0.22, 0.07, n);
    // the strips on both sides of the middle arch, up to the cornice: alta-223, alta-254
    for (const s of [-1, 1]) { pilaster(F, s * 2.1, 0.26, 0, LOW - 0.33, 0.14, detail); kit.material = STONE; }
    for (const s of [-1, 1]) { const a = Math.min(s * 2.46, s * inner), b = Math.max(s * 2.46, s * inner); F.block(a, b, 4.68, 4.92, 0, 0.16); if (detail === 0) { F.block(s * MID - 1.2, s * MID + 1.2, 5.2, 5.3, 0, 0.06); F.block(s * MID - 1.2, s * MID + 1.2, 6.3, 6.4, 0, 0.06); for (const t of [-1.2, 1.1]) F.block(s * MID + t, s * MID + t + 0.1, 5.3, 6.3, 0, 0.06); } }
    for (const o of niches) { if (detail === 0) F.surround(o, 0.2, 0.08, n); F.block(o.u - 1.2, o.u + 1.2, 10.82, 11.1, 0, 0.26); }
  }
  // ---- the gable, a window under a small gable of its own in it ----
  kit.material = 'white'; kit.tri(F.at(-HALF, TOP, 0), F.at(HALF, TOP, 0), F.at(0, PEAK, 0), F.out);
  if (detail < 2) {
    kit.material = STONE;
    for (const s of [-1, 1]) { const p = (a: number, y: number, d: number) => F.at(s * a, y, d); kit.quad(p(HALF, TOP, 0.16), p(0, PEAK, 0.16), p(0, PEAK - 0.34, 0.16), p(HALF - 1.05, TOP, 0.16), F.out); kit.quad(p(HALF, TOP + 0.03, 0.16), p(0, PEAK + 0.03, 0.16), p(0, PEAK + 0.03, -0.6), p(HALF, TOP + 0.03, -0.6), UP); if (detail === 0) kit.quad(p(HALF - 1.05, TOP, 0), p(0, PEAK - 0.34, 0), p(0, PEAK - 0.34, 0.16), p(HALF - 1.05, TOP, 0.16), DOWN); }
    pane(F, 0, 1, TOP + 0.04, 19.3, detail, 0.24); kit.material = STONE; F.block(-1.35, 1.35, 20.2, 20.42, 0, 0.3); kit.tri(F.at(-1.35, 20.42, 0.28), F.at(1.35, 20.42, 0.28), F.at(0, 21, 0.28), F.out);
  }
  // ---- the body: two orders all round, three high windows a side ----
  for (const [i, { f, half }] of boxFaces(kit, ...body).entries()) {
    if (i) { kit.material = 'white'; f.panel(-half, half, foot, TOP, 0); }
    if (detail < 2) { kit.material = STONE; for (const [y0, y1] of [[LOW - 0.33, LOW], [TOP - 0.36, TOP]]) ledge(f, -half, half, y0, y1, 0.36, detail); }
    if (i % 2 === 0) continue;
    const u = (z: number) => i === 1 ? -(z - BODY / 2) : z - BODY / 2;
    for (const z of [-11.7, -16.8, -21.9]) pane(f, u(z), 0.7, 8, 11.2, detail, 0.24);
    if (detail < 2) for (const z of [-0.42, -8.2, NAVE - 0.42, BODY + 0.42]) { kit.material = STONE; pilaster(f, u(z), 0.42, Math.max(foot, -0.6), LOW - 0.33, 0.18, detail); kit.material = STONE; pilaster(f, u(z), 0.42, LOW, TOP - 0.36, 0.16, detail); }
    // the gable of the transept
    kit.material = 'white'; const a = u(NAVE), b = u(BODY), m = u(MZ), g = f; kit.tri(g.at(a, TOP, 0), g.at(b, TOP, 0), g.at(m, PEAK, 0), g.out);
    if (detail < 2) { kit.material = STONE; for (const e of [a, b]) kit.quad(g.at(e, TOP + 0.03, 0.12), g.at(m, PEAK + 0.12, 0.12), g.at(m, PEAK + 0.12, -0.5), g.at(e, TOP + 0.03, -0.5), UP); if (detail === 0) for (const e of [a, b]) { const k = e < m ? 0.8 : -0.8; kit.quad(g.at(e, TOP, 0.12), g.at(m, PEAK + 0.12, 0.12), g.at(m, PEAK - 0.3, 0.12), g.at(e + k, TOP, 0.12), g.out); } }
  }
  // nave and transept roofs run into each other under the crossing
  kit.material = 'tileOld'; const y = TOP + 0.02;
  for (const s of [-1, 1]) {
    kit.quad(v3(s * (HALF + 0.15), y, -0.5), v3(s * (HALF + 0.15), y, MZ), v3(0, PEAK - 0.04, MZ), v3(0, PEAK - 0.04, -0.5), UP);
    const z = MZ + s * (NAVE - MZ + (s < 0 ? 0.15 : 0)); kit.quad(v3(-HALF + 0.2, y, z), v3(HALF - 0.2, y, z), v3(HALF - 0.2, PEAK - 0.02, MZ), v3(-HALF + 0.2, PEAK - 0.02, MZ), UP);
  }
  // ---- the crossing, dome and lantern ----
  const t = 6.1, high = 23.4, tower: Box = [-t, MZ - t, t, MZ + t];
  for (const { f, half } of boxFaces(kit, ...tower)) {
    kit.material = 'white'; f.panel(-half, half, TOP, high, 0);
    if (detail < 2) { kit.material = STONE; for (const s of [-1, 1]) if (detail === 0) f.block(Math.min(s * half, s * (half - 0.9)), Math.max(s * half, s * (half - 0.9)), TOP, high - 0.4, 0, 0.1); else f.panel(Math.min(s * half, s * (half - 0.9)), Math.max(s * half, s * (half - 0.9)), TOP, high - 0.4, 0.08); ledge(f, -half, half, high - 0.4, high, 0.34, detail); }
  }
  kit.material = 'tileOld'; level(kit, tower, high, UP);
  const m = [24, 12, 6][detail], cap = [16, 8, 4][detail];
  turned(kit, 0, MZ, (detail === 0 ? [0, 0.2, 0.4, 0.6, 0.8, 1] : [0, 0.5, 1]).map((k) => { const a = 0.32 + k * (1.28 - 0.32); return [4.62 * Math.cos(a), high + (Math.sin(a) - Math.sin(0.32)) * 2.12 / (Math.sin(1.28) - Math.sin(0.32))] as [number, number]; }), m);
  kit.material = 'white'; turned(kit, 0, MZ, [[1.3, 25.45], [1.3, 28.05]], cap);
  if (detail < 2) { kit.material = 'dark'; for (let k = 0; k < 8; k++) { const a = (k + 0.5) * Math.PI / 4, f = facade(kit, Math.cos(a) * 1.3, MZ + Math.sin(a) * 1.3, Math.cos(a), Math.sin(a)); if (detail === 0 || k % 2) f.fill({ u: 0, half: 0.3, y0: 25.75, spring: 27, rise: 0.3 }, 0.06, detail === 0 ? 6 : 2); } }
  kit.material = STONE; turned(kit, 0, MZ, [[1.3, 28.05], [1.65, 28.2], [1.65, 28.35], [1.3, 28.4]], cap);
  kit.material = 'tileOld'; turned(kit, 0, MZ, detail === 2 ? [[1.3, 28.4], [0, 29.6]] : [[1.3, 28.4], [1.15, 29], [0.7, 29.42], [0, 29.6]], cap);
  if (detail < 2) for (const a of [-1, 1]) for (const b of [-1, 1]) { kit.material = STONE; finial(kit, a * 5.65, MZ + b * 5.65, high, 1.6, detail); if (detail === 0) { finial(kit, a * 1.9, MZ + b * 5.75, high, 1.05, detail); finial(kit, a * 5.75, MZ + b * 1.9, high, 1.05, detail); } }
  // ---- the chancel ----
  const c = 6.1, ce = 16.7, cr = 18.3, chancel: Box = [-c, END, c, BODY];
  for (const [i, { f, half }] of boxFaces(kit, ...chancel).entries()) {
    if (!i) continue;
    kit.material = 'white'; f.panel(-half, half, foot, ce, 0);
    if (i === 2) { kit.tri(f.at(-half, ce, 0), f.at(half, ce, 0), f.at(0, cr, 0), f.out); if (detail < 2) { kit.material = STONE; for (const s of [-1, 1]) kit.quad(f.at(s * half, ce + 0.04, 0.1), f.at(0, cr + 0.1, 0.1), f.at(0, cr + 0.1, -0.5), f.at(s * half, ce + 0.04, -0.5), UP); } continue; }
    for (const u of [-1.45, 2.15]) pane(f, i === 1 ? -u : u, 0.75, 5.15, 8.7, detail, 0.24);
    if (detail < 2) { kit.material = STONE; ledge(f, -half, half, ce - 0.25, ce, 0.2, detail); }
  }
  kit.material = 'tileOld'; for (const s of [-1, 1]) kit.quad(v3(s * (c + 0.3), ce + 0.02, END + 0.1), v3(s * (c + 0.3), ce + 0.02, BODY), v3(0, cr, BODY), v3(0, cr, END + 0.1), UP);
  kit.material = STONE; steps(F, 0, inner, 0, ground, detail, { landing: 0.5, spread: false });
};
export const BENTO_KINDS: Record<string, Builder> = { saoBento, saoBentoWing, saoBentoChurch };
