import type { Builder } from '../build.ts';
import { v3, type Detail, type MeshKit } from './modernParts.ts';
import { arc, band, bar, glassDoor, glazed, mass, plate, railing, sheet, sideOf, under, UP, wound, type P2 } from './eastParts.ts';

// The Alma centre by the stadium (it opened as Dolce Vita): shops on several levels over a car park, ten cinemas in a high curved block along the stadium's arc,
// a round hall of glass in the middle of the street front, reached from the sports halls over the street by a bridge.
//   KNOWN: the outline (OpenStreetMap, way 174739239), what is high and what is low, the drum, the rooflights, the curved block, the glass hall at the
//     south-east corner and the wavy glass front on the west (air photographs of DGT of 2018 and 2025, photographs of the west side); the street's level (DGT laser of 2024).
//   GUESS: the heights to a metre or so (off the shadows), the panes and doors of the drum's front, for which no free photograph was found; the east side.
// Measured in metres from the forum and turned into the house's own frame about the middle of its street front.

const AT = [1536.95, 464] as const, own = (x: number, z: number): P2 => [Math.round((AT[0] - x) * 100) / 100, Math.round((AT[1] - z) * 100) / 100], ringOf = (...ps: readonly P2[]) => ps.map(([x, z]) => own(x, z));
/** heights over the street before the drum */
const HIGH = 15, MID = 12.5, LOW = 5.5, FILM = 18, SCREEN = 11, DRUM = 18.5;
/** the round hall, and the middle of the stadium's arc */
const [DX, DZ] = own(1534.2, 483.8), R = 18, [CX, CZ] = own(1536, 613.7), R0 = 83.7, R1 = 104.5, SPAN = 37.8;
const PANEL: readonly [number, number] = [2.6, 1.6];

// ── the parts, seen from above ─────────────────────────────────────
const WEST = ringOf([1443.9, 478], [1497, 478], [1497, 516.6], [1486.5, 521.6], [1486.5, 498.5], [1463, 498.5], [1463, 541.2], [1444.1, 541.2]);
const EAST = ringOf([1582.9, 478], [1629.7, 478], [1629.8, 541.6], [1609.7, 541.6], [1609.7, 498], [1593, 498], [1593, 526], [1582.9, 520.2]);
const SCREENS = [ringOf([1443.8, 475.6], [1467.2, 471.4], [1497, 467.9], [1497, 478], [1443.9, 478]), ringOf([1582.9, 468.1], [1611.3, 472.6], [1629.9, 474.9], [1629.7, 478], [1582.9, 478])];
const MIDDLE = ringOf([1497, 467.9], [1523.9, 466.2], [1530, 478], [1545, 481], [1551, 480], [1556.9, 466.7], [1582.9, 468.1], [1582.9, 520.2], [1568, 514.2], [1552, 510.4], [1536, 509.2], [1520, 510.4], [1508, 513], [1497, 516.6]);
const DECKS = [
  ringOf([1463, 498.5], [1486.5, 498.5], [1486.5, 521.6], [1478, 526.8], [1472, 531.1], [1484.6, 547.6], [1481.2, 549.4], [1478.1, 552], [1475.5, 554.9], [1473.6, 557], [1471.8, 559.5], [1469.7, 562.8], [1467.5, 566.4], [1450.5, 566.4], [1450.5, 558.3], [1444.2, 558.3], [1444.1, 541.2], [1463, 541.2]),
  ringOf([1593, 498], [1609.7, 498], [1609.7, 541.6], [1613, 541.6], [1613, 565.5], [1604.8, 565.6], [1602.2, 561.3], [1600, 558.2], [1598.3, 555.7], [1594.7, 551.7], [1591.4, 548.8], [1587.4, 547.6], [1600, 531.1], [1593, 526]),
];
const HALL = ringOf([1613, 541.6], [1629.8, 541.6], [1630.1, 565.4], [1613, 565.5]);
const WEDGE = ringOf([1556.9, 466.7], [1582.9, 468.1], [1582.9, 518], [1551, 480]);
const SHARD = ringOf([1551.5, 489], [1582, 517], [1546, 509]);
/** the edge of the whole, for what has to know whether a wall is an outer one */
const EDGE = ringOf([1443.8, 475.6], [1467.2, 471.4], [1497, 467.9], [1523.9, 466.2], [1556.9, 466.7], [1582.9, 468.1], [1611.3, 472.6], [1629.9, 474.9], [1629.8, 540.3], [1630.1, 565.4], [1604.8, 565.6], [1598.3, 555.7], [1588.3, 546.4], [1575.1, 538.8], [1562.4, 534], [1549, 531.1], [1535.9, 530.2], [1521.8, 531.5], [1508.1, 534.9], [1491.5, 542.5], [1478.1, 552], [1467.5, 566.4], [1450.5, 566.4], [1450.5, 558.3], [1444.2, 558.3]);
const onEdge = (x: number, z: number, near = 1.1) => EDGE.some((p, i) => { const q = EDGE[(i + 1) % EDGE.length], l = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2, t = Math.max(0, Math.min(1, ((x - p[0]) * (q[0] - p[0]) + (z - p[1]) * (q[1] - p[1])) / l)); return Math.hypot(x - p[0] - (q[0] - p[0]) * t, z - p[1] - (q[1] - p[1]) * t) < near; });

export const almaShopping: Builder = (kit, _it, ground, detail) => {
  const foot = under(ground, EDGE), from = (y: number) => (x: number, z: number) => onEdge(x, z) ? foot : y;
  const film = [...arc(CX, CZ, R1, 90 - SPAN, 90 + SPAN, [18, 10, 6][detail]), ...arc(CX, CZ, R0, 90 + SPAN, 90 - SPAN, [18, 10, 6][detail])];

  // ── the closed blocks ─────────────────────────────────────────────
  mass(kit, { ring: WEST, foot: from(LOW), top: HIGH, wall: 'limeSmoke', roof: 'lead', trim: 'limeDark', joints: PANEL }, detail);
  mass(kit, { ring: EAST, foot: from(LOW), top: HIGH, wall: 'limeSmoke', roof: 'lead', trim: 'limeDark', joints: PANEL }, detail);
  for (const ring of SCREENS) mass(kit, { ring, foot: from(SCREEN - 0.5), top: SCREEN, parapet: SCREEN - LOW, wall: 'limeGrey', roof: 'gravel', trim: 'limeDark', joints: PANEL }, detail);
  mass(kit, {
    ring: MIDDLE, foot: from(MID - 1.5), top: MID, wall: 'limeGrey', roof: 'concrete', trim: 'limeDark', joints: PANEL,
    // between the drum and the wedge the wall is set back, and of glass, with the doors from the street
    side: (f, half, low) => {
      if (low !== foot && Math.abs(f.at(0, 0, 0).x + 10) < 12 && f.out.z > 0.1) { glazed(f, -half, half, foot, MID, { pane: [1.6, 2.4], rim: 0.2 }, detail); if (half > 6) glassDoor(f, 0, 1.6, 0, 2.6, 0.1, detail); return true; }
    },
  }, detail);
  mass(kit, { ring: film, foot, top: FILM, wall: 'limeAsh', roof: 'limeGrey', trim: 'limeSmoke', joints: [3.4, 2.2] }, detail);
  for (const ring of DECKS) mass(kit, { ring, foot: (x, z) => onEdge(x, z) ? foot : LOW - 0.5, top: LOW + 1, parapet: 1, wall: 'limeSmoke', roof: 'limeSmoke', trim: 'limeDark', side: (f, half, low) => low === foot && f.out.x > 0.9 && half > 6 ? gate(f, half) : false }, detail);

  /** The low block at the south end of the west side: the way in for the cars, a wall of pale panels over it, a net of small windows. */
  function gate(f: ReturnType<typeof sideOf>['f'], half: number) {
    const y = ground(f.at(0, 0, 1).x, f.at(0, 0, 1).z);
    kit.material = 'limeSmoke'; f.panel(-half, half, foot, LOW + 1, 0); if (detail === 2) return true;
    const a = -5.4, b = 4.6;
    kit.material = 'dark'; f.panel(a, b, y, y + 2.7, 0.05); kit.material = 'red'; f.panel(a, b, y + 2.7, y + 2.95, 0.12);
    kit.material = 'limeAsh'; f.panel(a, b, y + 2.95, y + 5.2, 0.06);
    const top = Math.min(LOW - 0.6, y + 9.2); if (top > y + 6.4) glazed(f, a, b, y + 5.2, top, { pane: [1.55, 1.3], back: -0.08, rim: 0.2 }, detail);
    return true;
  }

  // ── the wedge of the roof beside the drum and the glass between them ─────────────
  const slope = (x: number, z: number) => MID + 0.4 + 2.2 * Math.max(0, Math.min(1, (z + 50) / 48)), wedge = wound(WEDGE);
  kit.material = 'limeAsh'; sheet(kit, wedge, slope); band(kit, wedge, MID - 0.2, ([x, z]) => slope(x, z), false, true);
  if (detail < 2) {
    const shard = wound(SHARD), ridge = (x: number) => MID + 0.5 + 1.1 * Math.max(0, Math.min(1, (x + 45) / 38));
    kit.material = 'glassClear'; sheet(kit, shard, (x) => ridge(x)); kit.material = 'ironWhite'; band(kit, shard, MID - 0.2, ([x]) => ridge(x), false, true);
    if (!detail) for (let i = 1; i < 6; i++) { const t = i / 6, a = SHARD[0], b = SHARD[1], c = SHARD[2], p: P2 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], q: P2 = [c[0] + (b[0] - c[0]) * t, c[1] + (b[1] - c[1]) * t]; bar(kit, v3(p[0], ridge(p[0]) + 0.06, p[1]), v3(q[0], ridge(q[0]) + 0.06, q[1]), 0.12, 4); }
  }

  // ── the drum ──────────────────────────────────────────────────────
  const n = [36, 20, 12][detail], round = wound(arc(DX, DZ, R, 0, 360 - 360 / n, n - 1));
  for (let i = 0; i < n; i++) {
    const { f, half } = sideOf(kit, round[i], round[(i + 1) % n]), open = f.out.z > -0.12, low = open ? foot : MID - 1.5;
    glazed(f, -half, half, low, 16.4, { pane: [1.6, 2.35], rim: 0.1 }, detail);
    kit.material = 'lead'; f.block(-half - 0.05, half + 0.05, 16.4, 17.2, -0.2, 0.3);
    if (detail < 2 && open && f.out.z > 0.2) { kit.material = 'lead'; f.block(-half - 0.09, half + 0.09, LOW - 0.35, LOW, 0, f.out.z > 0.75 ? 1.5 : 0.5); }
  }
  const lip = wound(arc(DX, DZ, R + 0.3, 0, 360 - 360 / n, n - 1)), eye = wound(arc(DX, DZ, R - 2.6, 0, 360 - 360 / n, n - 1));
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = v3(lip[i][0], 17.2, lip[i][1]), b = v3(lip[j][0], 17.2, lip[j][1]), c = v3(eye[j][0], DRUM, eye[j][1]), d = v3(eye[i][0], DRUM, eye[i][1]); kit.material = 'glass'; kit.quad(a, b, c, d, UP); if (!detail && i % 2 === 0) { kit.material = 'ironWhite'; bar(kit, a, d, 0.09, 4); } }
  kit.material = 'ironWhite'; sheet(kit, eye, DRUM);
  // the doors: from the street, and on the level of the bridge
  const front = sideOf(kit, [DX - 3, DZ + Math.sqrt(R * R - 9)], [DX + 3, DZ + Math.sqrt(R * R - 9)]).f;
  glassDoor(front, -1.7, 1.4, 0, 2.7, 0.35, detail); glassDoor(front, 1.7, 1.4, 0, 2.7, 0.35, detail);

  // ── the hall of glass at the south-east corner ───────────────────────
  const hall = wound(HALL), y1 = 16;
  for (let i = 0; i < 4; i++) {
    const { f, half } = sideOf(kit, hall[i], hall[(i + 1) % 4]), p = f.at(0, 0, 1.5), street = f.out.x < -0.5;
    glazed(f, -half, half, Math.min(street || f.out.z < -0.5 ? foot : LOW, LOW), y1, { pane: [2, 2.3], rim: 0.2 }, detail);
    if (street) glassDoor(f, 0, 1.9, ground(p.x, p.z), 2.7, 0.1, detail);
  }
  kit.material = 'glassRoof'; sheet(kit, [hall[0], hall[1], hall[2], hall[3]], y1);
  if (detail < 2) { const xs = [Math.min(...hall.map((p) => p[0])), Math.max(...hall.map((p) => p[0]))], zs = [Math.min(...hall.map((p) => p[1])), Math.max(...hall.map((p) => p[1]))], m = (xs[0] + xs[1]) / 2; kit.material = 'glassRoof'; for (const x of xs) kit.quad(v3(x, y1 + 0.02, zs[0]), v3(x, y1 + 0.02, zs[1]), v3(m, y1 + 1.2, zs[1]), v3(m, y1 + 1.2, zs[0]), UP); kit.material = 'lead'; for (const [z, s] of [[zs[0], -1], [zs[1], 1]]) kit.tri(v3(xs[0], y1, z), v3(xs[1], y1, z), v3(m, y1 + 1.2, z), v3(0, 0, s)); }

  west(kit, foot, ground, detail);

  if (detail === 2) return;
  // ── on the roofs ──────────────────────────────────────────────────
  // two long rooflights over the galleries of shops
  for (const [x0, x1] of [[1488.6, 1495.6], [1584.4, 1591.4]]) {
    const [[bx, bz], [ax, az]] = [own(x0, 487), own(x1, 513)]; kit.material = 'ironWhite'; kit.box((ax + bx) / 2, (az + bz) / 2, HIGH - 0.8, HIGH + 1.4, (bx - ax) / 2, (bz - az) / 2, [false, true]);
    kit.material = 'glassRoof'; for (const [z0, z1] of [[0.05, 0.36], [0.4, 0.62], [0.68, 0.95]]) kit.quad(v3(ax + 1.2, HIGH + 1.46, az + (bz - az) * z0), v3(bx - 1.2, HIGH + 1.46, az + (bz - az) * z0), v3(bx - 1.2, HIGH + 1.46, az + (bz - az) * z1), v3(ax + 1.2, HIGH + 1.46, az + (bz - az) * z1), UP);
  }
  // the machines along the edge of the curved block
  for (let i = 0; i < (detail ? 9 : 24); i++) { const k = detail ? 9 : 24, a = (90 - SPAN + 2 + (i + 0.5) * (SPAN * 2 - 4) / k) * Math.PI / 180, r = R1 - 2.2, l = (SPAN * 2 - 4) / k * Math.PI / 180 * r * 0.38, c = v3(CX + Math.cos(a) * r, 0, CZ + Math.sin(a) * r), t = v3(-Math.sin(a), 0, Math.cos(a)), o = v3(Math.cos(a), 0, Math.sin(a)), h = 0.7 + ((i * 7) % 5) * 0.22, q = (s: number, d: number, y: number) => c.clone().addScaledVector(t, s * l).addScaledVector(o, d * 0.9).setY(y); kit.material = i % 3 ? 'ironWhite' : 'lead'; kit.loft([q(-1, -1, FILM - 0.8), q(1, -1, FILM - 0.8), q(1, 1, FILM - 0.8), q(-1, 1, FILM - 0.8)], [q(-1, -1, FILM + h), q(1, -1, FILM + h), q(1, 1, FILM + h), q(-1, 1, FILM + h)], [false, true]); }
  // small lights and vents in the roofs of the two ends; the yards with the plant beside the stadium
  if (!detail) for (const [x0, s] of [[1448, 1], [1625, -1]] as const) for (let i = 0; i < 5; i++) for (let k = 0; k < 2; k++) { const [x, z] = own(x0 + s * k * 11, 484 + i * 11.4); kit.material = 'ironWhite'; kit.box(x, z, HIGH - 0.8, HIGH - 0.35, 0.6, 1.1, [false, true]); }
  for (const [x0, x1, z0, z1] of [[1452, 1465, 556, 564.5], [1446, 1449.5, 543, 550]]) { const [bx, bz] = own(x0, z0), [ax, az] = own(x1, z1); kit.material = 'lead'; kit.box((ax + bx) / 2, (az + bz) / 2, LOW, LOW + 2.6, (bx - ax) / 2, (bz - az) / 2, [false, true]); }
};

/** The west side: a bay of glass that swells out over the pavement, two storeys between thin sheets of roof, by a wall of grey stone. */
function west(kit: MeshKit, foot: number, ground: (x: number, z: number) => number, detail: Detail) {
  const [x0, z0] = own(1444, 500), [, z1] = own(1444, 535), n = [16, 8, 4][detail], bow = (s: number, more: number): P2 => [x0 + (Math.sin(Math.PI * s) ** 0.8) * 2.4 + more * Math.min(1, Math.sin(Math.PI * s) * 3), z0 + (z1 - z0) * s], line = (more: number) => Array.from({ length: n + 1 }, (_, i) => bow(i / n, more)), shut = (l: P2[]): P2[] => [...l, [x0 - 0.5, z1], [x0 - 0.5, z0]];
  const mid = -0.4, top = LOW - 0.2, wall = line(0);
  // it looks west, to +x; z0 > z1, so its left end is at z0
  for (let i = 0; i < n; i++) {
    const { f: g, half } = sideOf(kit, wall[i], wall[i + 1]);
    glazed(g, -half, half, foot, mid, { pane: [2.2, 2.6] }, detail); glazed(g, -half, half, mid, top, { pane: [1.1, 2.9] }, detail);
    const p = g.at(0, 0, 1); if (detail === 0 && (i === 7 || i === 9)) glassDoor(g, 0, 0.95, ground(p.x, p.z), 2.5, 0.1, detail);
  }
  plate(kit, shut(line(0.9)), mid + 0.35, 0.5, { top: 'lead', edge: 'lead', under: 'limeGrey' }, detail); plate(kit, shut(line(0.9)), top + 0.5, 0.5, { top: 'limeTan', edge: 'lead', under: 'limeGrey' }, detail);
  if (detail === 0) for (const s of [0.2, 0.4, 0.6, 0.8]) { const p = bow(s, 0.45), y = ground(p[0], p[1]) - 0.4; kit.material = 'ironWhite'; bar(kit, v3(p[0], y, p[1]), v3(p[0], mid, p[1]), 0.22, 8); }
}

/** footbridge: a deck over a street on one forked column; look.deck: its walk over the floor. The front is one of its ends. */
export const footbridge: Builder = (kit, it, ground, detail) => {
  const [w, d] = it.size, y = Number(it.look?.deck ?? 5), h = w / 2, ring: P2[] = [[-h, 0], [h, 0], [h, -d], [-h, -d]];
  plate(kit, ring, y, 0.22, { top: 'timberPale', edge: 'lead', under: 'lead' }, detail);
  if (detail === 2) { kit.material = 'lead'; bar(kit, v3(0, ground(0, -d * 0.5) - 0.6, -d * 0.5), v3(0, y - 0.2, -d * 0.5), 0.4, 3); return; }
  if (!detail) { kit.material = 'timber'; for (let i = 1; i < d / 0.6; i++) { const z = -i * 0.6; kit.quad(v3(-h + 0.1, y + 0.012, z - 0.02), v3(h - 0.1, y + 0.012, z - 0.02), v3(h - 0.1, y + 0.012, z + 0.02), v3(-h + 0.1, y + 0.012, z + 0.02), UP); } }
  // two beams under it, the glass at its sides
  for (const s of [-1, 1]) { kit.material = 'lead'; kit.beam(v3(s * h * 0.55, y - 0.45, 0), v3(s * h * 0.55, y - 0.45, -d), 0.28, 0.5, UP); railing(kit, [v3(s * (h - 0.06), y, 0), v3(s * (h - 0.06), y, -d)], detail, { glass: true, post: 2 }); }
  const z = -d * 0.5, low = ground(0, z) - 0.6, fork = (y - 0.7) * 0.45; kit.material = 'lead';
  bar(kit, v3(0, low, z), v3(0, fork, z), 0.32, detail ? 5 : 10); for (const s of [-1, 1]) bar(kit, v3(0, fork - 0.1, z), v3(s * h * 0.55, y - 0.65, z), 0.22, detail ? 4 : 8);
};

export const ALMA_KINDS: Record<string, Builder> = { almaShopping, footbridge };
