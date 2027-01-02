import type { Builder } from '../build.ts';
import { band, drawnIn, flight, glazed, joints, mass, plate, sheet, sideOf, under, wound, type P2 } from './eastParts.ts';
import { LANE, laneLevel } from './forumLane.ts';
import { v3, type Detail, type Facade, type Ground, type MeshKit } from './modernParts.ts';

/**
 * What stands at the south foot of Forum Coimbra, the great store beside it, and the two long basins below the theatre of the Cerca.
 * Plans and heights: the laser survey of 2024 and the air photograph of 2021 (DGT); walls: Street View of 2022 and 2026. No names or posters.
 * Plans are in the town's metres (east, south); every height here is over the sea, taken down to the building's floor by the caller.
 * (dossiers/today/forum-coimbra.md, dossiers/today/cerca-theatre.md)
 */
type Hole = readonly [u0: number, u1: number, y0: number, y1: number];
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0), DECK = 67.9, ROAD = 61.95;
/** A wall with openings beside each other. */
function pierced(f: Facade, u0: number, u1: number, y0: number, y1: number, holes: readonly Hole[]) {
  let u = u0; for (const [a, b, c, d] of holes) { f.panel(u, a, y0, y1, 0); f.panel(a, b, y0, c, 0); f.panel(a, b, d, y1, 0); u = b; } f.panel(u, u1, y0, y1, 0);
}
/** The cheeks, the head and the foot of an opening, `deep` into the wall. */
function reveal({ kit, at }: Facade, [u0, u1, y0, y1]: Hole, deep: number) {
  const q = (a: readonly [number, number], b: readonly [number, number], n: ReturnType<typeof v3>) => kit.quad(at(a[0], a[1], 0), at(b[0], b[1], 0), at(b[0], b[1], -deep), at(a[0], a[1], -deep), n), along = at(1, 0, 0).sub(at(0, 0, 0));
  q([u0, y0], [u0, y1], along); q([u1, y0], [u1, y1], along.clone().negate()); q([u0, y1], [u1, y1], DOWN); q([u0, y0], [u1, y0], UP);
}
/** A free wall of some thickness along a line. */
function freeWall(kit: MeshKit, a: P2, b: P2, y0: number, y1: number, thick: number, matter: string, holes: readonly Hole[] = []) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: P2 = [-(b[1] - a[1]) / l * thick, (b[0] - a[0]) / l * thick], c: P2 = [b[0] - n[0], b[1] - n[1]], d: P2 = [a[0] - n[0], a[1] - n[1]];
  kit.material = matter; const front = sideOf(kit, a, b), back = sideOf(kit, c, d);
  pierced(front.f, -l / 2, l / 2, y0, y1, holes); pierced(back.f, -l / 2, l / 2, y0, y1, holes.map(([p, q, r, s]) => [-q, -p, r, s] as const).reverse());
  for (const h of holes) reveal(front.f, h, thick);
  for (const [p, q] of [[b, c], [d, a]]) { const e = sideOf(kit, p, q); e.f.panel(-e.half, e.half, y0, y1, 0); }
  sheet(kit, wound([a, b, c, d]), y1); return front.f;
}

/** The south foot of the centre: the tower of slate and its white neighbour, the way in under the deck, the walls of baskets of stone, the gate of the yard. `at`: the middle of the centre. */
export function forumSouth(kit: MeshKit, ground: Ground, detail: Detail, at: P2) {
  const w = (r: readonly P2[]): P2[] => r.map(([x, z]) => [x - at[0], z - at[1]]), y = (h: number) => h - DECK, foot = (r: readonly P2[]) => Math.min(under(ground, r), y(61));
  const tower = w([[-1503.5, -198], [-1498, -202.5], [-1493.3, -194.5], [-1499, -191]]), slim = w([[-1498, -203.3], [-1494.5, -203.8], [-1490.2, -196.5], [-1493.3, -194.5]]);
  mass(kit, { ring: tower, foot: foot(tower), top: y(75.9), wall: 'stoneSeHigh', roof: 'limeSmoke', trim: 'stoneSeFoot', parapet: 1.9, joints: [0.95, 0.95] }, detail);
  mass(kit, { ring: slim, foot: foot(slim), top: y(74.4), wall: 'limeOld', roof: 'limeSmoke', trim: 'lead', parapet: 1.4 }, detail);
  // the deck over the way in, its white wall with a pair of doors, the drive and a small door
  const deck = w([[-1499, -191.5], [-1514, -179.5], [-1519.5, -176.5], [-1528, -190], [-1513, -205]]); kit.material = 'asphalt'; sheet(kit, wound(deck), y(68.06));
  const { f, half } = sideOf(kit, deck[1], deck[0]), low = y(ROAD), doors: Hole = [half - 2.5, half - 0.6, low, low + 2.5], drive: Hole = [half - 9, half - 5, low, low + 2.55], small: Hole = [half - 10.2, half - 9.5, low, low + 2.1];
  kit.material = 'limeOld'; pierced(f, -half, half, foot(deck), y(68.8), detail === 2 ? [drive] : [small, drive, doors]);
  const back = sideOf(kit, deck[0], deck[1]).f; back.panel(-half, half, y(68), y(68.8), 0.25); kit.quad(f.at(-half, y(68.8), 0), f.at(half, y(68.8), 0), f.at(half, y(68.8), -0.25), f.at(-half, y(68.8), -0.25), UP);
  kit.material = 'plasterDark'; reveal(f, drive, 3); f.panel(drive[0], drive[1], drive[2], drive[3], -3); kit.material = 'asphalt'; kit.quad(f.at(drive[0], low + 0.03, 0), f.at(drive[1], low + 0.03, 0), f.at(drive[1], low + 0.03, -3), f.at(drive[0], low + 0.03, -3), UP);
  if (detail < 2) for (const h of [doors, small]) { kit.material = 'limeOld'; reveal(f, h, 0.2); kit.material = 'iron'; f.panel(h[0], h[1], h[2], h[3], -0.2); if (h === doors && detail === 0) { kit.material = 'dark'; const m = (h[0] + h[1]) / 2; f.panel(m - 0.02, m + 0.02, h[2], h[3], -0.18); } }
  kit.material = 'asphalt'; { const lane = w(LANE); sheet(kit, wound(lane), (x, z) => y(laneLevel(x + at[0], z + at[1]))); }
  // the baskets of stone round the drive and the hill of grass over them
  const line = w([[-1507.1, -185], [-1505, -179.5], [-1503.8, -174], [-1504, -168.5], [-1506.5, -164.5], [-1511.5, -162], [-1518, -159.5], [-1524, -157]]), top = y(65.9), inner = w([[-1507.9, -185.3], [-1505.6, -179.6], [-1504.4, -174], [-1504.6, -168.7], [-1506.9, -165], [-1511.7, -162.6], [-1518.2, -160.1], [-1524.2, -157.6]]);
  kit.material = 'rubbleGrey'; band(kit, line, foot(line), top, true); for (let i = 0; i + 1 < line.length; i++) kit.quad(v3(line[i][0], top, line[i][1]), v3(line[i + 1][0], top, line[i + 1][1]), v3(inner[i + 1][0], top, inner[i + 1][1]), v3(inner[i][0], top, inner[i][1]), UP);
  if (detail === 0) for (let i = 0; i + 1 < line.length; i++) { const s = sideOf(kit, line[i + 1], line[i]); joints(s.f, -s.half, s.half, low, top, [2, 1], 'rubbleDark'); }
  const rows: (readonly [number, number, number])[][] = [inner.map(([x, z]) => [x, z, top] as const),
    ([[-1514, -181, 67.95], [-1513.5, -177.5, 68], [-1513.5, -173, 67.95], [-1513.5, -170, 67.9], [-1515, -167.5, 67.2], [-1519, -166.5, 67.3], [-1523, -164.5, 66.9], [-1528, -162, 66.6]] as const).map(([x, z, h]) => [x - at[0], z - at[1], y(h)] as const),
    ([[-1518.6, -178.3, 68.2], [-1519.5, -176.4, 68.35], [-1520, -173, 68.4], [-1521, -170, 68.3], [-1522, -168, 68.05], [-1524, -167, 68.05], [-1527, -166, 67.9], [-1531, -164.5, 67.9]] as const).map(([x, z, h]) => [x - at[0], z - at[1], y(h)] as const)];
  kit.material = 'lawn'; const p = (r: number, i: number, d = 0) => v3(rows[r][i][0], rows[r][i][2] - d, rows[r][i][1]);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) { kit.tri(p(r, i), p(r, i + 1), p(r + 1, i + 1), UP); kit.tri(p(r, i), p(r + 1, i + 1), p(r + 1, i), UP); }
  for (let i = 0; i < 7; i++) kit.quad(p(2, i, 2.2), p(2, i + 1, 2.2), p(2, i + 1), p(2, i), v3(rows[2][i][0] - rows[0][i][0], 0, rows[2][i][1] - rows[0][i][1]));
  for (const [i, s] of [[0, -1], [7, 1]]) for (let r = 0; r < 2; r++) kit.quad(p(r, i, 2.2), p(r + 1, i, 2.2), p(r + 1, i), p(r, i), v3(0, 0, s));
  // the wall of the yard, a door in its corner, the gate
  const [a, b, c, d] = w([[-1492.6, -200.6], [-1487.5, -200], [-1486.3, -198.5], [-1478.1, -184.9]]), yard = y(61), high = y(DECK), l = Math.hypot(d[0] - c[0], d[1] - c[1]), gate: Hole = [-l / 2 + 0.3, -l / 2 + 7.3, y(61.9), y(66.4)];
  freeWall(kit, a, b, yard, high, 0.35, 'limeOld'); freeWall(kit, b, c, yard, high, 0.35, 'limeOld');
  const g = freeWall(kit, c, d, yard, high, 0.35, 'limeOld', [gate]); if (detail < 2) { const s = sideOf(kit, a, b); kit.material = 'limeDark'; s.f.panel(-0.2, 0.8, y(61.9), y(64), 0.03); }
  const [u0, u1] = gate, bars = y(65.5); kit.material = 'iron';
  if (detail === 0) { for (let u = u0 + 0.1; u < u1; u += 0.22) g.block(u, u + 0.08, gate[2] + 0.1, bars, -0.24, -0.16); for (const [e, h] of [[0.1, 0.22], [bars - gate[2] - 0.12, bars - gate[2]]]) g.block(u0, u1, gate[2] + e, gate[2] + h, -0.26, -0.14); }
  else for (const [e, h] of [[0.1, 0.3], [1.7, 1.9], [bars - gate[2] - 0.2, bars - gate[2]]]) g.block(u0, u1, gate[2] + e, gate[2] + h, -0.26, -0.14);
}

// The store: `d` runs along its front to the south-east, `s` from the front into the house, both from (-1485.2, -80.5).
const STORE: P2 = [-1455, -105], FLOOR = 70.36;
const from = (d: number, s: number): P2 => [-1485.2 + 0.59808 * d + 0.80143 * s - STORE[0], -80.5 + 0.80143 * d - 0.59808 * s - STORE[1]];
const o = (h: number) => h - FLOOR;
/** The folds of its roof across the front, over the sea. */
const FOLDS = [[-41, 77.2], [-36.5, 77.4], [-27, 78.3], [-19, 77.65], [-6, 78.7], [0, 78.12], [5, 77.65], [14, 78.35], [23.5, 77.45], [25, 77.3], [32.3, 76.85]] as const;
const roofAt = (d: number) => { for (let i = 1; i < FOLDS.length; i++) if (d <= FOLDS[i][0]) { const [a, b] = [FOLDS[i - 1], FOLDS[i]]; return o(a[1] + (b[1] - a[1]) * (d - a[0]) / (b[0] - a[0])); } return o(FOLDS[FOLDS.length - 1][1]); };
const seen = (x: number, z: number): P2 => { const p = x + 1485.2, q = z + 80.5; return [0.59808 * p + 0.80143 * q, 0.80143 * p - 0.59808 * q]; };
/** px of the air photograph of 2021, 7.567 to a metre */
const pixel = (x: number, y: number): P2 => seen(-1520 + (x - 151) / 7.567, -160 + y / 7.567);
const LIGHTS = [[627, 160], [702, 160], [608, 237], [481, 278], [387, 355], [462, 355], [724, 280], [797, 280], [624, 360], [702, 357], [528, 437], [605, 435], [438, 505], [509, 512], [820, 402], [893, 403], [798, 478], [673, 520], [575, 597], [652, 595]] as const;
const PANELS = [[380, 402, 430, 358, 457, 392, 407, 432], [466, 320, 567, 243, 600, 280, 500, 362], [610, 206, 663, 168, 693, 202, 640, 248], [523, 487, 578, 440, 625, 492, 572, 545], [511, 543, 540, 520, 558, 547, 533, 568], [610, 465, 638, 442, 657, 466, 630, 490], [620, 405, 680, 360, 723, 412, 663, 467], [707, 384, 738, 362, 757, 388, 727, 410], [718, 330, 775, 286, 817, 342, 765, 387], [657, 570, 770, 482, 780, 498, 670, 585], [570, 636, 622, 598, 635, 616, 585, 655]] as const;

export const forumStore: Builder = (kit, _it, ground, detail) => {
  const deep = o(75.5); // Both outer walls of the open equipment pit meet its floor.
  const WHITE = 'ironWhite', BROWN = 'orange', BLUE = 'azulejoBlue', [slab, beam, rim, front] = [o(69.8), o(71.1), o(79), o(79.9)];
  const plan = ([[-41, 5.3], [0, 5.3], [0, 2], [25, 2], [25, 4.5], [32.3, 4.5], [32.3, 46.8], [23.5, 46.8], [23.5, 71.5], [-36.5, 71.5], [-36.5, 21.5], [-41, 21.5]] as const).map(([d, s]) => [d, s] as const), ring = plan.map(([d, s]) => from(d, s)), back = drawnIn(ring, 0.3), low = under(ground, ring);
  for (let i = 0; i < plan.length; i++) {
    const j = (i + 1) % plan.length, [p, q] = [plan[i], plan[j]], { f, half } = sideOf(kit, ring[i], ring[j]);
    const street = i < 5, top = street ? front : rim, entry = i > 0 && i < 4, open = i >= 5;
    kit.material = entry ? BLUE : i === 4 ? BROWN : WHITE;
    const foot = entry ? o(75.6) : open ? beam : low;
    // (the wall to the south-east, seen from no street, is white like the rest: a guess)
    if (i === 9) { const cut = 7.6 - half; kit.material = BROWN; f.panel(-half, cut, foot, top, 0); kit.material = WHITE; f.panel(cut, half, foot, top, 0); }
    else f.panel(-half, half, foot, top, 0);
    if (detail === 0 && kit.material === WHITE) joints(f, -half, half, Math.max(foot, 0), top - 0.3, [2.2, 20], 'limeAsh');
    if (open) { kit.material = 'concrete'; f.panel(-half, half, slab, beam, 0.04); if (detail < 2) kit.quad(f.at(-half, beam, 0.04), f.at(half, beam, 0.04), f.at(half, beam, 0), f.at(-half, beam, 0), UP); }
    // the back of the parapet, its coping, and the end of the high one where it stands over the low one
    kit.material = WHITE; const k = (i + plan.length - 1) % plan.length, inside = i === 5 || i === 6 ? deep : Math.min(roofAt(p[0]), roofAt(q[0])) - 0.6, v = (r: P2, y: number) => v3(r[0], y, r[1]), [a, b, c, e] = [ring[i], ring[j], back[j], back[i]], was = k < 5 ? front : rim;
    kit.quad(v(e, inside), v(c, inside), v(c, top), v(e, top), f.out.clone().negate());
    if (was !== top) for (const s of [1, -1]) kit.quad(v(a, rim), v(e, rim), v(e, front), v(a, front), v3(-(e[1] - a[1]) * s, 0, (e[0] - a[0]) * s));
    kit.material = 'limeAsh'; kit.quad(v(a, top), v(b, top), v(c, top), v(e, top), UP);
  }
  // the folded roof, with a pit for the machines at the south-east
  const pit = [21.7, 46.8] as const, piece = (d0: number, d1: number, s0: number, s1: number, y0: number, y1: number) => { const c = (d: number, s: number, y: number) => { const [x, z] = from(d, s); return v3(x, y, z); }; kit.quad(c(d0, s0, y0), c(d0, s1, y0), c(d1, s1, y1), c(d1, s0, y1), UP); };
  kit.material = 'limeAsh'; for (let i = 0; i + 1 < FOLDS.length; i++) { const [d0, d1] = [FOLDS[i][0], FOLDS[i + 1][0]], s0 = d0 < 0 ? 5.3 : d0 < 25 ? 2 : 4.5, s1 = d1 <= -36.5 ? 21.5 : d1 <= 23.5 ? 71.5 : pit[0]; piece(d0, d1, s0, s1, roofAt(d0), roofAt(d1)); }
  piece(23.5, 32.3, pit[0], pit[1], deep, deep);
  kit.material = WHITE; { const e = [from(23.5, pit[0]), from(23.5, pit[1]), from(32.3, pit[0])]; kit.quad(v3(e[0][0], deep, e[0][1]), v3(e[1][0], deep, e[1][1]), v3(e[1][0], roofAt(23.5), e[1][1]), v3(e[0][0], roofAt(23.5), e[0][1]), v3(0.598, 0, 0.801)); kit.quad(v3(e[0][0], deep, e[0][1]), v3(e[2][0], deep, e[2][1]), v3(e[2][0], roofAt(32.3), e[2][1]), v3(e[0][0], roofAt(23.5), e[0][1]), v3(0.801, 0, -0.598)); }
  const block = (d0: number, d1: number, s0: number, s1: number, y0: number, y1: number, matter: string) => mass(kit, { ring: [from(d0, s0), from(d1, s0), from(d1, s1), from(d0, s1)], foot: y0, top: y1, wall: matter, roof: matter, parapet: 0 }, 2);
  if (detail < 2) {
    for (const s of [27.2, 40]) block(25.4, 28.6, s - 4, s + 4, deep, deep + 1.8, 'limeGrey');
    for (const [x, z] of LIGHTS) { const [d, s] = pixel(x, z), y = roofAt(d); block(d - 0.9, d + 0.9, s - 0.9, s + 0.9, y - 0.2, y + 0.4, 'glassRoof'); }
    kit.material = 'hotelSpandrel'; for (const q of PANELS) { const c = [0, 2, 4, 6].map((k) => { const [d, s] = pixel(q[k], q[k + 1]), [x, z] = from(d, s); return v3(x, roofAt(d) + 0.25, z); }); kit.quad(c[0], c[1], c[2], c[3], UP); }
  }
  // it stands on posts over the falling ground: the underside, posts at its edge, a dark wall further in (what is behind it, seen from no street, is a guess)
  kit.material = 'concrete'; sheet(kit, wound(ring), slab, DOWN);
  const inner = [from(-30.5, 12), from(17.5, 12), from(17.5, 65.5), from(-30.5, 65.5)], base = under(ground, inner); mass(kit, { ring: inner, foot: base, top: slab - 0.01, wall: 'plasterDark', roof: 'concrete', parapet: 0 }, 2);
  const posts = [...[71.1, 60.8, 50.6, 40.4, 30.2, 22].map((s) => [-36.1, s]), ...[-26, -16, -6, 4, 14, 23.1].map((d) => [d, 71.1]), ...[61, 51].map((s) => [23.1, s]), ...[46.4, 36, 26, 16].map((s) => [31.9, s]), [-40.6, 21.1]];
  kit.material = 'concrete'; for (const [d, s] of posts) { const [x, z] = from(d, s), y = ground(x, z) - 0.5; if (y < slab) kit.box(x, z, y, slab, 0.6, 0.6); }
  // two stairs of concrete from the floor of the store down to the ground
  if (detail < 2) for (const [side, edge, s] of [[-1, -36.5, 51.8], [1, 23.5, 54.2]]) {
    const at = (d: number, t: number, y: number) => { const [x, z] = from(edge + side * d, s + t); return v3(x, y, z); }, g = ground(...from(edge + side * 3.6, s + 1.4)), half = (0 + g) / 2, land = (d0: number, d1: number, t0: number, t1: number, y: number) => plate(kit, [at(d0, t0, 0), at(d1, t0, 0), at(d1, t1, 0), at(d0, t1, 0)].map((v) => [v.x, v.z] as const), y, 0.25, { top: 'concrete', edge: 'concrete' }, detail);
    land(0, 4.6, 1.4, 2.9, 0); land(0, 4.6, -2.9, -1.5, half);
    flight(kit, at(1.2, 1.4, 0), at(1.2, -1.5, half), 1.7, detail, 'concrete'); flight(kit, at(3.5, -1.5, half), at(3.5, 1.4, g), 1.7, detail, 'concrete');
    kit.material = 'concrete'; for (const [d, t] of [[4.3, 2.6], [4.3, -2.6]]) { const v = at(d, t, 0); kit.box(v.x, v.z, g - 0.5, t > 0 ? -0.2 : half - 0.2, 0.35, 0.35); }
  }
  // the way in: a blue front without its name over a wall of glass, a white canopy before it; at its left the roof over the goods
  { const { f, half } = sideOf(kit, from(0, 3.4), from(25, 3.4)); glazed(f, -half, half, 0.3, o(75.6), { pane: [2.1, 2.6], frame: 'ironWhite' }, detail); kit.material = 'concrete'; f.panel(-half, half, low, 0.3, 0); }
  plate(kit, [from(0, -0.4), from(25, -0.4), from(25, 3.4), from(0, 3.4)], o(74.6), 0.35, { top: WHITE, edge: WHITE }, detail);
  kit.material = WHITE; for (const d of [0.15, 24.85]) block(d - 0.15, d + 0.15, 1.9, 5.3, low, o(75.6), WHITE);
  // the green of the ball court before the white wall
  if (detail < 2) { kit.material = 'lawn'; sheet(kit, wound([from(-37, -13.5), from(-1, -13.5), from(-1, 2.6), from(-37, 2.6)]), o(70.8)); }
  plate(kit, [from(-52, 5), from(-43, 5), from(-43, 11.6), from(-52, 11.6)], o(74.5), 0.4, { top: WHITE, edge: WHITE }, detail);
  kit.material = WHITE; for (const [d, s] of [[-51.6, 5.4], [-43.4, 5.4], [-51.6, 11.2], [-43.4, 11.2]]) { const [x, z] = from(d, s); kit.box(x, z, ground(x, z) - 0.5, o(74.2), 0.3, 0.3); }
};

/** The two basins on the terrace below the theatre: a rim of stone round still water, a walk between them, a dry channel behind. */
const POOL: P2 = [-316, -407], q = (r: readonly P2[]): P2[] => r.map(([x, z]) => [x - POOL[0], z - POOL[1]]);
const BODY = q([[-335.8, -428.9], [-304.6, -383.4], [-298.1, -390.1], [-328.2, -433]]), BASINS = [q([[-331.9, -426], [-319.4, -409.1], [-316.4, -411], [-328.9, -428.2]]), q([[-316.8, -406.4], [-305.4, -388.1], [-302.7, -390], [-314.3, -408.1]])], CHANNEL = q([[-326.9, -430.4], [-314.9, -412.6], [-313.8, -413.4], [-325.8, -431.2]]), CHANNEL2 = q([[-312.2, -408.6], [-301.2, -392.2], [-300.1, -393], [-311.1, -409.4]]);
export const cercaPool: Builder = (kit, _it, ground, detail) => {
  const top = -0.1, water = -0.45, low = under(ground, BODY), body = wound(BODY), holes = [...BASINS, ...(detail < 2 ? [CHANNEL, CHANNEL2] : [])].map((r) => wound(r));
  kit.material = 'rubbleGrey'; band(kit, body, low, top - 0.18, false, true); kit.material = 'stoneAncaOld'; band(kit, body, top - 0.18, top, false, true);
  sheet(kit, body, top, UP, holes);
  for (const [i, r] of holes.entries()) { const y = i < 2 ? water : -1.3; kit.material = 'stoneOld'; band(kit, r, y - 0.05, top, true, true); kit.material = i < 2 ? 'water' : 'gravel'; sheet(kit, r, y); }
  // the pale kerb round each basin and the small grating at the head of the walk
  if (detail < 2) { for (const r of holes.slice(0, 2)) { kit.material = 'stoneAnca'; const n = r.length; for (let i = 0; i < n; i++) { const a = r[i], b = r[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), e: P2 = [-(b[1] - a[1]) / l * 0.6, (b[0] - a[0]) / l * 0.6]; kit.quad(v3(a[0], top + 0.03, a[1]), v3(b[0], top + 0.03, b[1]), v3(b[0] + e[0], top + 0.03, b[1] + e[1]), v3(a[0] + e[0], top + 0.03, a[1] + e[1]), UP); } }
    const [gx, gz] = q([[-317.5, -408.1]])[0]; kit.material = 'iron'; sheet(kit, wound([[gx - 0.8, gz + 0.1], [gx + 0.1, gz + 0.9], [gx + 0.8, gz - 0.1], [gx - 0.1, gz - 0.9]]), top + 0.05); }
};
export const FORUM_SOUTH_KINDS: Record<string, Builder> = { forumStore, cercaPool };
