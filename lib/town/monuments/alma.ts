import type { Builder } from '../build.ts';
import { v3, type Detail, type Facade, type MeshKit } from './modernParts.ts';
import { arc, band, bar, DOWN, glassDoor, glazed, joints, mass, plate, railing, sheet, sideOf, under, UP, wound, type P2 } from './eastParts.ts';

// The Alma centre by the stadium (it opened as Dolce Vita): shops on several levels over a car park, ten cinemas in a high curved block along the stadium's arc,
// a round hall of glass in the middle of the street front, reached from the sports halls over the street by a bridge.
//   KNOWN: the outline (OpenStreetMap, way 174739239), what is high and what is low, the drum, the rooflights, the curved block, the glass hall at the
//     south-east corner and the wavy glass front on the west (air photographs of DGT of 2018 and 2025, photographs of the west side); the street's level (DGT laser of 2024).
//     All heights of the roofs, the tilt of the drum's roof and the two screens of machines: laser of DGT 2024.
//     The street front, off the street views of Google of June and September 2026 (looked at only), measured by their cameras against the laser, good to 0.3 m:
//     the porch, the balcony and the cone of glass, the golden wall, the granite with its shutters, the flats over it, the one forked column of the bridge.
//   GUESS: the east side; what is behind the shutters; the door between the bridge and the cone, which the bridge hides.
// Measured in metres from the forum and turned into the house's own frame about the middle of its street front.

const AT = [1536.95, 464] as const, own = (x: number, z: number): P2 => [Math.round((AT[0] - x) * 100) / 100, Math.round((AT[1] - z) * 100) / 100], ringOf = (...ps: readonly P2[]) => ps.map(([x, z]) => own(x, z));
/** heights over the street before the drum */
const HIGH = 15.5, MID = 16.2, LOW = 5.7, FILM = 16.9;
/** the roof of the drum: one flat disc that rises towards the street */
const disc = (z: number) => 22.8 + 0.074 * (z - DZ);
/** the round hall, and the middle of the stadium's arc */
const [DX, DZ] = own(1533.8, 484.1), R = 18, [CX, CZ] = own(1536, 613.7), R0 = 83.7, R1 = 104.5, SPAN = 37.8;
const PANEL: readonly [number, number] = [2.6, 1.6];

// ── the parts, seen from above ─────────────────────────────────────
const WEST = ringOf([1443.9, 477], [1497, 477], [1497, 516.6], [1486.5, 521.6], [1486.5, 498.5], [1463, 498.5], [1463, 541.2], [1444.1, 541.2]);
const EAST = ringOf([1582.9, 477], [1629.7, 477], [1629.8, 541.6], [1609.7, 541.6], [1609.7, 498], [1593, 498], [1593, 526], [1582.9, 520.2]);
/** the wall of granite along the street: its corners stand on piers between two shutters */
const SCREENS = [ringOf([1443.8, 475.6], [1462.95, 472.1], [1494.9, 468.1], [1497, 467.95], [1497, 477], [1443.9, 477]), ringOf([1582.9, 468.1], [1614.6, 473], [1629.9, 474.9], [1629.7, 477], [1582.9, 477])];
/** the shutters in it, 7.1 m by 5, from the west; the granite runs on under the pale walls of the two blocks to these ends */
const SHUTTERS = [[1455.2, 1462.5], [1463.4, 1470.4], [1471.3, 1478.4], [1479.3, 1486.5], [1487.4, 1494.5], [1495.3, 1502.4], [1503.3, 1510.3], [1575.3, 1582.4], [1583.2, 1590.3], [1591.2, 1598.2], [1599.1, 1606.2], [1607.1, 1614.1], [1615, 1622.1]] as const;
const GRANITE_W = 1514.5, GRANITE_E = 1567, HEAD = 5, STONE = LOW + 1.4;
/** the flats over it: from where to where along the street, each home of two loggias between two windows; the three rows of openings */
const HOMES = [[1445.1, 1452.4], [1455.1, 1462.4], [1465.1, 1472.4], [1474.9, 1482.2], [1484.9, 1492.2], [1590.2, 1597.7], [1600.2, 1607.7], [1610.3, 1617.8], [1620.4, 1627.9]] as const, ROWS = [[8.1, 9.3], [10.75, 11.95], [13.4, 14.6]] as const;
const MIDDLE = ringOf([1497, 467.95], [GRANITE_W, 467], [1522.7, 466.6], [1522.7, 480], [1530, 485], [1541, 486], [1546.5, 485.2], [1556.2, 471.3], [1556.2, 466.7], [GRANITE_E, 467.3], [1582.9, 468.1], [1582.9, 477], [1582.9, 520.2], [1568, 514.2], [1552, 510.4], [1536, 509.2], [1520, 510.4], [1508, 513], [1497, 516.6], [1497, 477]);
const DECKS = [
  ringOf([1463, 498.5], [1486.5, 498.5], [1486.5, 521.6], [1478, 526.8], [1472, 531.1], [1484.6, 547.6], [1481.2, 549.4], [1478.1, 552], [1475.5, 554.9], [1473.6, 557], [1471.8, 559.5], [1469.7, 562.8], [1467.5, 566.4], [1450.5, 566.4], [1450.5, 558.3], [1444.2, 558.3], [1444.1, 541.2], [1463, 541.2]),
  ringOf([1593, 498], [1609.7, 498], [1609.7, 541.6], [1613, 541.6], [1613, 565.5], [1604.8, 565.6], [1602.2, 561.3], [1600, 558.2], [1598.3, 555.7], [1594.7, 551.7], [1591.4, 548.8], [1587.4, 547.6], [1600, 531.1], [1593, 526]),
];
const HALL = ringOf([1613, 541.6], [1629.8, 541.6], [1630.1, 565.4], [1613, 565.5]);
const WEDGE = ringOf([1556.7, 467.2], [1582.4, 468.6], [1582.4, 517.5], [1547.6, 484.6], [1556.7, 471.5]);
const SHARD = ringOf([1551.5, 489], [1582, 517], [1546, 509]);
/** the edge of the whole, for what has to know whether a wall is an outer one */
const EDGE = ringOf([1443.8, 475.6], [1467.2, 471.4], [1497, 467.9], [1523.9, 466.2], [1556.9, 466.7], [1582.9, 468.1], [1611.3, 472.6], [1629.9, 474.9], [1629.8, 540.3], [1630.1, 565.4], [1604.8, 565.6], [1598.3, 555.7], [1588.3, 546.4], [1575.1, 538.8], [1562.4, 534], [1549, 531.1], [1535.9, 530.2], [1521.8, 531.5], [1508.1, 534.9], [1491.5, 542.5], [1478.1, 552], [1467.5, 566.4], [1450.5, 566.4], [1450.5, 558.3], [1444.2, 558.3]);
const onEdge = (x: number, z: number, near = 1.1) => EDGE.some((p, i) => { const q = EDGE[(i + 1) % EDGE.length], l = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2, t = Math.max(0, Math.min(1, ((x - p[0]) * (q[0] - p[0]) + (z - p[1]) * (q[1] - p[1])) / l)); return Math.hypot(x - p[0] - (q[0] - p[0]) * t, z - p[1] - (q[1] - p[1]) * t) < near; });

/** the edge of the balcony round the drum, from west to east, and what its floor covers behind it */
const BALCONY = ringOf([1522.7, 466.8], [1525.5, 465.3], [1529, 464.3], [1533.4, 463.8], [1538, 463.9], [1542.5, 464.8], [1546.5, 466], [1550, 467.9], [1553, 470.2], [1555.5, 472.3]), BEHIND = ringOf([1546.6, 485], [1533.8, 480], [1522.7, 480]);
/** the glass over the balcony is a cone: its radius at the floor of the balcony and under the roof */
const DECK = 5.6, R_DECK = 12.9;

/** Where a place of the map lies along a wall. */
const along = (f: Facade, x: number) => { const a = f.at(0, 0, 0).x, b = f.at(1, 0, 0).x; return (AT[0] - x - a) / (b - a); };
/** A box let into a wall: its four sides and its back. */
function niche(f: Facade, a: number, b: number, y0: number, y1: number, deep: number, sides: string, back: string) {
  const { kit, at } = f, in_ = (u: number) => at(u, 0, 0).sub(at(0, 0, 0)); kit.material = sides;
  kit.quad(at(a, y0, 0), at(a, y1, 0), at(a, y1, -deep), at(a, y0, -deep), in_(1)); kit.quad(at(b, y0, 0), at(b, y1, 0), at(b, y1, -deep), at(b, y0, -deep), in_(-1));
  kit.quad(at(a, y0, 0), at(b, y0, 0), at(b, y0, -deep), at(a, y0, -deep), UP); kit.quad(at(a, y1, 0), at(b, y1, 0), at(b, y1, -deep), at(a, y1, -deep), DOWN);
  kit.material = back; f.panel(a, b, y0, y1, -deep);
}
/** Dark granite along the street with wide openings, their steel shutters down. */
function granite(f: Facade, u0: number, u1: number, foot: number, detail: Detail) {
  const { kit } = f, open = SHUTTERS.map(([a, b]) => [along(f, a), along(f, b)].sort((p, q) => p - q)).filter(([a, b]) => a > u0 - 0.05 && b < u1 + 0.05).sort((p, q) => p[0] - q[0]);
  if (detail === 2) { kit.material = 'graniteDark'; f.panel(u0, u1, foot, STONE, 0); kit.material = 'lead'; if (open.length) f.panel(open[0][0], open.at(-1)![1], foot, HEAD, 0.05); return; }
  kit.material = 'graniteDark'; f.panel(u0, u1, HEAD, STONE, 0);
  let from = u0;
  for (const [a, b] of [...open, [u1, u1]]) {
    kit.material = 'graniteDark'; if (a > from + 0.01) { f.panel(from, a, foot, HEAD, 0); if (!detail) joints(f, from, a, Math.max(foot, -2), HEAD, [1.4, 0.8], 'plasterDark'); }
    if (b > a) {
      niche(f, a, b, foot, HEAD, 0.3, 'graniteDark', 'lead'); if (!detail) { kit.material = 'limeDark'; for (let y = -1; y < HEAD - 0.1; y += 0.22) f.panel(a, b, y, y + 0.05, -0.28); }
    }
    from = b;
  }
  if (!detail) joints(f, u0, u1, HEAD, STONE, [1.4, 0.8], 'plasterDark');
}
/** Three storeys of flats: bands of pale panels, between them white wall, windows and deep loggias. */
function flats(f: Facade, half: number, foot: number, detail: Detail) {
  const { kit } = f, lines = [foot, ...ROWS.flat(), HIGH];
  kit.material = 'panelPale'; if (detail === 2) f.panel(-half, half, foot, HIGH, 0); else for (let i = 0; i < lines.length; i += 2) f.panel(-half, half, lines[i], lines[i + 1], 0);
  // window, two loggias, window: parts of a home's width
  const parts = [[0, 0.13, 0], [0.19, 0.46, 1], [0.54, 0.81, 1], [0.87, 1, 0]] as const, home = HOMES.map(([a, b]) => [along(f, a), along(f, b)].sort((p, q) => p - q)).filter(([a, b]) => a > -half && b < half).sort((p, q) => p[0] - q[0]);
  if (detail === 2) { for (const [y0, y1] of ROWS) { const a = Math.max(home[0][0], along(f, f.at(0, 0, 0).x > 0 ? 1488.4 : 1700)), b = home.at(-1)![1]; kit.material = 'limeDark'; f.panel(a, b, y0, y1, 0.05); } return; }
  for (const [y0, y1] of ROWS) {
    let from = -half;
    for (const [a, b] of home) for (const [s, t, deep] of parts) {
      const u = a + (b - a) * s, v = a + (b - a) * t; if (AT[0] - f.at(u, 0, 0).x > 1488.6 && AT[0] - f.at(v, 0, 0).x < 1590) continue; // the last home by the west block is cut short
      kit.material = from === -half ? 'panelPale' : 'white'; f.panel(from, u, y0, y1, 0); from = v;
      niche(f, u, v, y0, y1, deep ? 1.5 : 0.14, 'white', deep ? 'white' : 'glass');
      if (deep) { kit.material = 'glass'; f.panel(u + 0.25, v - 0.35, y0, y1 - 0.12, -1.47); } else if (!detail) { kit.material = 'iron'; for (const w of [u, v - 0.06]) f.panel(w, w + 0.06, y0, y1, -0.12); f.panel(u, v, y0, y0 + 0.06, -0.12); f.panel(u, v, y1 - 0.06, y1, -0.12); }
    }
    kit.material = 'panelPale'; f.panel(from, half, y0, y1, 0);
  }
  if (!detail) for (let i = 0; i < lines.length; i += 2) joints(f, -half, half, Math.max(lines[i], STONE), lines[i + 1], [2.45, 0.75], 'limeSmoke');
}

export const almaShopping: Builder = (kit, _it, ground, detail) => {
  const foot = under(ground, EDGE), from = (y: number) => (x: number, z: number) => onEdge(x, z) ? foot : y;
  const film = [...arc(CX, CZ, R1, 90 - SPAN, 90 + SPAN, [18, 10, 6][detail]), ...arc(CX, CZ, R0, 90 + SPAN, 90 - SPAN, [18, 10, 6][detail])];

  // ── the closed blocks ─────────────────────────────────────────────
  for (const ring of [WEST, EAST]) mass(kit, { ring, foot: from(LOW - 0.5), top: HIGH, parapet: 0.3, wall: 'limeSmoke', roof: 'lead', trim: 'limeDark', joints: PANEL, side: (f, half) => f.out.z > 0.9 && f.at(0, 0, 0).z > -20 ? (flats(f, half, LOW - 0.5, detail), true) : false }, detail);
  for (const ring of SCREENS) mass(kit, { ring, foot: from(LOW - 0.5), top: STONE, parapet: 1.3, wall: 'graniteDark', roof: 'gravel', trim: 'graniteDark', side: (f, half, low) => low === foot && f.out.z > 0.5 ? (granite(f, -half, half, foot, detail), true) : false }, detail);
  const recess = (x: number, z: number) => Math.abs(x - DX) < 23 && z > DZ - 3;
  mass(kit, {
    ring: MIDDLE, foot: (x, z) => onEdge(x, z) || recess(x, z) ? foot : z > -14 ? LOW - 0.5 : MID - 1.5, top: MID, parapet: 0.5, wall: 'panelPale', roof: 'concrete', trim: 'limeDark', joints: PANEL,
    side: (f, half, low) => {
      if (low !== foot) return false;
      const { x, z } = f.at(0, 0, 0), plain = (matter: string, y0: number, y1 = MID) => { kit.material = matter; f.panel(-half, half, y0, y1, 0); if (!detail) joints(f, -half, half, Math.max(y0, -1), y1, [2.4, 0.8], 'limeSmoke'); };
      // the three sides inside the cone are not seen
      if (recess(x, z) && z < DZ + 5 && f.out.x > -0.75 && f.out.x < 0.9) return true;
      // the golden wall that runs from the corner in behind the drum, with a door to the balcony; it stands over the roof
      if (recess(x, z) && f.out.x > 0.5 && f.out.z > 0.3) {
        plain('panelGold', foot); kit.material = 'panelGold'; f.panel(-half, half, MID, MID + 0.6, 0); kit.quad(f.at(-half, MID + 0.6, 0), f.at(half, MID + 0.6, 0), f.at(half, MID + 0.6, -0.35), f.at(-half, MID + 0.6, -0.35), UP); kit.quad(f.at(-half, MID, -0.35), f.at(half, MID, -0.35), f.at(half, MID + 0.6, -0.35), f.at(-half, MID + 0.6, -0.35), f.out.clone().negate());
        if (detail < 2) { const c = along(f, 1553.6); kit.material = 'dark'; f.panel(c - 0.8, c + 0.8, DECK, DECK + 3.4, 0.05); const w = along(f, 1550.6); f.panel(w - 1.9, w + 1.9, 10.4, 12.6, 0.05); }
        return true;
      }
      // pale panels to the street, on granite at the outer ends
      if (f.out.z > 0.9 && (along(f, GRANITE_W) < 0.1 - half && x > DX || along(f, GRANITE_E) > half - 0.1 && x < DX)) { granite(f, -half, half, foot, detail); plain('panelPale', STONE); return true; }
      if (z > DZ - 3) {
        plain('panelPale', foot);
        // the side of the west block beside the cone: a tall opening over the balcony
        if (detail < 2 && f.out.x < -0.9) { const c = AT[1] - 470.7 - z, u = c * (f.at(1, 0, 0).z - z); kit.material = 'dark'; f.panel(u - 1.4, u + 1.4, 9.6, 13.4, 0.05); }
        return true;
      }
      return false;
    },
  }, detail);
  mass(kit, { ring: film, foot, top: FILM, parapet: 0.5, wall: 'limeAsh', roof: 'limeGrey', trim: 'limeSmoke', joints: [3.4, 2.2] }, detail);
  for (const ring of DECKS) mass(kit, { ring, foot: (x, z) => onEdge(x, z) ? foot : LOW - 0.5, top: LOW + 1.4, parapet: 1.4, wall: 'limeSmoke', roof: 'limeSmoke', trim: 'limeDark', side: (f, half, low) => low === foot && f.out.x > 0.9 && half > 6 ? gate(f, half) : false }, detail);

  /** The low block at the south end of the west side: the way in for the cars, a wall of pale panels over it, a net of small windows. */
  function gate(f: ReturnType<typeof sideOf>['f'], half: number) {
    const y = ground(f.at(0, 0, 1).x, f.at(0, 0, 1).z);
    kit.material = 'limeSmoke'; f.panel(-half, half, foot, LOW + 1.4, 0); if (detail === 2) return true;
    const a = -5.4, b = 4.6;
    kit.material = 'dark'; f.panel(a, b, y, y + 2.7, 0.05); kit.material = 'red'; f.panel(a, b, y + 2.7, y + 2.95, 0.12);
    kit.material = 'limeAsh'; f.panel(a, b, y + 2.95, y + 5.2, 0.06);
    const top = Math.min(LOW - 0.6, y + 9.2); if (top > y + 6.4) glazed(f, a, b, y + 5.2, top, { pane: [1.55, 1.3], back: -0.08, rim: 0.2 }, detail);
    return true;
  }

  // ── the wedge of the roof beside the drum and the glass between them ─────────────
  const slope = (x: number, z: number) => MID - 0.4 + 0.5 * Math.max(0, Math.min(1, (z + 50) / 48)), wedge = wound(WEDGE);
  kit.material = 'limeAsh'; sheet(kit, wedge, slope); band(kit, wedge, MID - 0.9, ([x, z]) => slope(x, z), false, true);
  if (detail < 2) {
    const shard = wound(SHARD), ridge = (x: number) => MID + 0.15 + 0.5 * Math.max(0, Math.min(1, (x + 45) / 38));
    kit.material = 'glassClear'; sheet(kit, shard, (x) => ridge(x)); kit.material = 'ironWhite'; band(kit, shard, MID - 0.5, ([x]) => ridge(x), false, true);
    if (!detail) for (let i = 1; i < 6; i++) { const t = i / 6, a = SHARD[0], b = SHARD[1], c = SHARD[2], p: P2 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], q: P2 = [c[0] + (b[0] - c[0]) * t, c[1] + (b[1] - c[1]) * t]; bar(kit, v3(p[0], ridge(p[0]) + 0.06, p[1]), v3(q[0], ridge(q[0]) + 0.06, q[1]), 0.12, 4); }
  }

  // ── the drum: glass to the ground under a round balcony, and over it a cone of glass that opens towards its roof ──────────────
  const n = [48, 24, 11][detail], round = wound(arc(DX, DZ, R, 0, 360 - 360 / n, n - 1));
  for (let i = 0; i < n; i++) {
    const p = round[i], q = round[(i + 1) % n], { f, half } = sideOf(kit, p, q), open = f.out.z > -0.25, y0 = open ? DECK : MID - 1.5;
    if (f.out.z > 0.1) glazed(f, -half, half, foot, DECK - 1.6, { pane: [2.4, 2.4], rim: 0.1 }, detail);
    const rim = ([x, z]: P2) => disc(z) - 0.9, at = ([x, z]: P2, t: number, more = 0) => { const y = y0 + (rim([x, z]) - y0) * t, r = R_DECK + (R - R_DECK) * (y - DECK) / (rim([x, z]) - DECK) + more, l = Math.hypot(x - DX, z - DZ); return v3(DX + (x - DX) / l * r, y, DZ + (z - DZ) / l * r); };
    const out = v3(f.out.x, -0.3, f.out.z), face = (t0: number, t1: number, more = 0) => { const [a, b, c, d] = [at(p, t0, more), at(q, t0, more), at(q, t1, more), at(p, t1, more)]; kit.tri(a, b, c, out); kit.tri(a, c, d, out); };
    kit.material = 'glass'; face(0, 1);
    if (detail < 2) {
      kit.material = 'ironWhite'; const w = detail ? 0.09 : 0.05, side = v3(f.at(1, 0, 0).x - f.at(0, 0, 0).x, 0, f.at(1, 0, 0).z - f.at(0, 0, 0).z).multiplyScalar(w), a = at(p, 0, 0.06), b = at(p, 1, 0.06);
      kit.quad(a.clone().sub(side), a.clone().add(side), b.clone().add(side), b.clone().sub(side), out);
      const rows = detail ? 3 : 7; for (let k = 1; k < rows; k++) face(k / rows - 0.004, k / rows + 0.004, 0.06);
    }
    kit.material = 'lead'; for (const [a, b, c, d] of [[p, q, q, p]]) kit.quad(v3(a[0], rim(a), a[1]), v3(b[0], rim(b), b[1]), v3(c[0], rim(c) + 0.7, c[1]), v3(d[0], rim(d) + 0.7, d[1]), f.out);
  }
  balcony(kit, ground, detail);
  const lip = wound(arc(DX, DZ, detail === 2 ? R : R + 0.5, 0, 360 - 360 / n, n - 1)), top = (_: number, z: number) => disc(z);
  kit.material = 'ironWhite'; band(kit, lip, ([, z]) => disc(z) - 0.45, ([, z]) => disc(z), false, true); kit.material = 'limeGrey'; sheet(kit, lip, top);
  if (detail < 2) { kit.material = 'limeSmoke'; for (let i = 0; i < n; i++) { const j = (i + 1) % n, [a, b, c, d] = [lip[i], lip[j], round[j], round[i]].map(([x, z]) => v3(x, disc(z) - 0.45, z)); kit.quad(a, b, c, d, v3(0, -1, 0)); } }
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
  for (const [x0, x1] of [[1488.2, 1497], [1582.2, 1590.6]]) {
    const [[bx, bz], [ax, az]] = [own(x0, 487), own(x1, 513)]; kit.material = 'ironWhite'; kit.box((ax + bx) / 2, (az + bz) / 2, HIGH - 0.8, HIGH + 2.6, (bx - ax) / 2, (bz - az) / 2, [false, true]);
    kit.material = 'glassRoof'; for (const [z0, z1] of [[0.05, 0.36], [0.4, 0.62], [0.68, 0.95]]) kit.quad(v3(ax + 1.2, HIGH + 2.66, az + (bz - az) * z0), v3(bx - 1.2, HIGH + 2.66, az + (bz - az) * z0), v3(bx - 1.2, HIGH + 2.66, az + (bz - az) * z1), v3(ax + 1.2, HIGH + 2.66, az + (bz - az) * z1), UP);
  }
  // the machines along the edge of the curved block
  for (let i = 0; i < (detail ? 9 : 24); i++) { const k = detail ? 9 : 24, a = (90 - SPAN + 2 + (i + 0.5) * (SPAN * 2 - 4) / k) * Math.PI / 180, r = R1 - 2.2, l = (SPAN * 2 - 4) / k * Math.PI / 180 * r * 0.38, c = v3(CX + Math.cos(a) * r, 0, CZ + Math.sin(a) * r), t = v3(-Math.sin(a), 0, Math.cos(a)), o = v3(Math.cos(a), 0, Math.sin(a)), h = 0.7 + ((i * 7) % 5) * 0.22, q = (s: number, d: number, y: number) => c.clone().addScaledVector(t, s * l).addScaledVector(o, d * 0.9).setY(y); kit.material = i % 3 ? 'ironWhite' : 'lead'; kit.loft([q(-1, -1, FILM - 0.8), q(1, -1, FILM - 0.8), q(1, 1, FILM - 0.8), q(-1, 1, FILM - 0.8)], [q(-1, -1, FILM + h), q(1, -1, FILM + h), q(1, 1, FILM + h), q(-1, 1, FILM + h)], [false, true]); }
  // small lights and vents in the roofs of the two ends; the yards with the plant beside the stadium
  if (!detail) for (const [x0, s] of [[1448, 1], [1625, -1]] as const) for (let i = 0; i < 5; i++) for (let k = 0; k < 2; k++) { const [x, z] = own(x0 + s * k * 11, 484 + i * 11.4); kit.material = 'ironWhite'; kit.box(x, z, HIGH - 0.8, HIGH - 0.35, 0.6, 1.1, [false, true]); }
  for (const [x0, x1, z0, z1, top] of [[1443.7, 1463.4, 553.2, 558.8, 12.5], [1446, 1449.5, 543, 550, LOW + 1.6]]) { const [bx, bz] = own(x0, z0), [ax, az] = own(x1, z1); kit.material = 'lead'; kit.box((ax + bx) / 2, (az + bz) / 2, LOW, top, (bx - ax) / 2, (bz - az) / 2, [false, true]); }
};

/** Before the drum: the balcony with its rail of glass, the porch of metal under it, a low wall with a rail on either hand of the way down to the doors. */
function balcony(kit: MeshKit, ground: (x: number, z: number) => number, detail: Detail) {
  const rim = detail === 2 ? BALCONY.filter((_, i) => i % 3 === 0) : BALCONY, floor = wound([...rim, ...BEHIND]), low = DECK - 1.6;
  kit.material = 'limeSmoke'; sheet(kit, floor, DECK); kit.material = 'limeGrey'; sheet(kit, floor, low, DOWN);
  const edge = [...rim].reverse(); // from left to right, seen from the street
  for (let i = 0; i + 1 < edge.length; i++) {
    const { f, half } = sideOf(kit, edge[i], edge[i + 1]); kit.material = 'lead'; f.panel(-half, half, low, DECK + 0.06, 0);
    if (!detail) joints(f, -half, half, low, DECK + 0.06, [1.3, 3], 'limeDark');
  }
  // the rail, open where the bridge comes in
  const gate = [own(1535.6, 463.85), own(1531.4, 464)], [e, w] = gate, stops = (x: number) => (p: P2) => (p[0] - x);
  const left = [...edge.filter((p) => stops(e[0])(p) < -0.2), e], right = [w, ...edge.filter((p) => stops(w[0])(p) > 0.2)];
  for (const line of [left, right]) railing(kit, line.map(([x, z]) => v3(x, DECK, z)), detail, { glass: true, high: 1.15, post: 1.5 });
  // ── the porch ──
  const [x0, z1] = own(1536.4, 461.6), [x1, z0] = own(1529.3, 466.4), top = 2.65, leg = 0.62, y = Math.min(ground(x0, z1), ground(x1, z1), 0), front = facadeOf(kit, (x0 + x1) / 2, z1), h = (x1 - x0) / 2;
  if (detail === 2) { kit.material = 'limeSmoke'; kit.box((x0 + x1) / 2, (z0 + z1) / 2, y - 0.6, top, h, (z1 - z0) / 2, [false, true]); kit.material = 'glass'; front.panel(leg - h, h - leg, y - 0.6, 1.95, 0.05); return; }
  kit.material = 'limeSmoke';
  for (const s of [-1, 1]) kit.box((x0 + x1) / 2 + s * (h - leg / 2), (z0 + z1) / 2, y - 0.6, top, leg / 2, (z1 - z0) / 2, [false, true]);
  kit.box((x0 + x1) / 2, (z0 + z1) / 2, 1.95, top, h - leg, (z1 - z0) / 2, [true, true]);
  if (!detail) joints(front, -h, h, 1.95, top, [2.4, 2], 'limeDark');
  // a row of sliding doors, set back in it
  kit.material = 'glass'; front.panel(leg - h, h - leg, y - 0.6, 1.95, -1.2);
  kit.material = 'ironWhite'; const n = 8; for (let i = 0; i <= n; i++) { const u = (h - leg) * (2 * i / n - 1); front.block(Math.max(leg - h, u - 0.04), Math.min(h - leg, u + 0.04), y, 1.95, -1.2, -1.14); } front.block(leg - h, h - leg, 1.8, 1.95, -1.2, -1.12);
  for (const way of [ringOf([1556.4, 466.5], [1546.4, 463.7], [1536.9, 461.9]), ringOf([1528.8, 461.9], [1521.2, 463.5], [1516.5, 465.3])]) for (let i = 0; i + 1 < way.length; i++) {
    const { f, half } = sideOf(kit, way[i], way[i + 1]), lay = Math.min(ground(...way[i]), ground(...way[i + 1])), head = Math.max(ground(...way[i]), ground(...way[i + 1])) + 0.45, m = f.at(0, 0, 0);
    kit.material = 'concrete'; f.panel(-half, half, lay - 0.4, head, 0.12); f.panel(half, -half, lay - 0.4, head, -0.12);
    kit.quad(f.at(-half, lay - 0.4, -0.12), f.at(half, lay - 0.4, -0.12), f.at(half, head, -0.12), f.at(-half, head, -0.12), f.out.clone().negate());
    kit.quad(f.at(-half, head, 0.12), f.at(half, head, 0.12), f.at(half, head, -0.12), f.at(-half, head, -0.12), UP);
    for (const s of [-half, half]) kit.quad(f.at(s, lay - 0.4, 0.12), f.at(s, lay - 0.4, -0.12), f.at(s, head, -0.12), f.at(s, head, 0.12), f.at(s, 0, 0).sub(v3(m.x, 0, m.z)));
    railing(kit, [f.at(-half, head, 0), f.at(half, head, 0)], detail, { high: 0.9, rails: 4, post: 1.5 });
  }
}
const facadeOf = (kit: MeshKit, x: number, z: number) => sideOf(kit, [x - 1, z], [x + 1, z]).f;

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

/**
 * footbridge: a deck of steel over a street on one forked column; look.deck: its walk over the floor at the front, look.fall: how much lower its far end is,
 * look.column: how far the column stands from the front. The front is one of its ends.
 */
export const footbridge: Builder = (kit, it, ground, detail) => {
  const [w, d] = it.size, y0 = Number(it.look?.deck ?? 5), fall = Number(it.look?.fall ?? 0), y = (z: number) => y0 + fall * z / d, h = w / 2, ring: P2[] = [[-h, 0], [h, 0], [h, -d], [-h, -d]], z = -Number(it.look?.column ?? d / 2);
  const deck = wound(ring); kit.material = 'timberPale'; sheet(kit, deck, (_, v) => y(v)); kit.material = 'limeSmoke'; band(kit, deck, ([, v]) => y(v) - 0.62, ([, v]) => y(v) + 0.02, false, true); if (detail < 2) { kit.material = 'plasterDark'; sheet(kit, deck, (_, v) => y(v) - 0.22, DOWN); }
  const low = ground(0, z) - 0.6, fork = Math.min(y(z) - 1.6, 3.65); kit.material = 'limeSmoke';
  if (detail === 2) { bar(kit, v3(0, low, z), v3(0, y(z) - 0.3, z), 0.35, 3); return; }
  // beams across under it, braces between them, long ribs
  const n = Math.round(d / 2.9), at = (i: number) => -0.15 - (d - 0.3) * i / n;
  kit.material = 'timberWorn';
  for (let i = 0; i <= n; i++) { const v = at(i); kit.beam(v3(-h + 0.06, y(v) - 0.42, v), v3(h - 0.06, y(v) - 0.42, v), 0.16, 0.36, UP); if (!detail && i < n) { const q = at(i + 1); for (const s of [-1, 1]) kit.beam(v3(-s * (h - 0.1), y(v) - 0.5, v), v3(s * (h - 0.1), y(q) - 0.5, q), 0.09, 0.09, UP); } }
  if (!detail) for (const u of [-0.5, 0, 0.5]) kit.beam(v3(u * h, y(0) - 0.3, 0), v3(u * h, y(-d) - 0.3, -d), 0.08, 0.14, UP);
  if (!detail) { kit.material = 'timber'; for (let i = 1; i < d / 0.6; i++) { const v = -i * 0.6; kit.quad(v3(-h + 0.1, y(v) + 0.012, v - 0.02), v3(h - 0.1, y(v) + 0.012, v - 0.02), v3(h - 0.1, y(v) + 0.012, v + 0.02), v3(-h + 0.1, y(v) + 0.012, v + 0.02), UP); } }
  for (const s of [-1, 1]) railing(kit, [v3(s * (h - 0.06), y(0), 0), v3(s * (h - 0.06), y(-d), -d)], detail, { glass: true, high: 1.2, post: 2 });
  // the column: a round post, a wider foot, four arms up to the edges of the deck
  kit.material = 'limeSmoke'; bar(kit, v3(0, low, z), v3(0, fork, z), 0.26, detail ? 5 : 12); if (!detail) bar(kit, v3(0, low, z), v3(0, Math.max(low + 0.8, ground(0, z) + 0.45), z), 0.31, 12);
  for (const s of [-1, 1]) for (const t of [-1, 1]) { const v = z + t * 1.9; bar(kit, v3(0, fork - 0.15, z), v3(s * (h - 0.3), y(v) - 0.5, v), 0.15, detail ? 4 : 8); }
};

export const ALMA_KINDS: Record<string, Builder> = { almaShopping, footbridge };
