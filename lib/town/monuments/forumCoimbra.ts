import type { Builder } from '../build.ts';
import { arc, band, glazed, mass, plate, railing, sheet, under, wound, type Mass, type P2 } from './eastParts.ts';
import { forumSouth } from './forumSouth.ts';
import { v3, type Detail, type Ground, type MeshKit } from './modernParts.ts';

/**
 * Forum Coimbra, opened on 26 April 2006: its volumes, roofs and the large parts of its walls, with no signs and nothing in the windows.
 * Plan and every height: the laser survey of 2024; what the walls are: Street View and photographs of 2017-2026 (dossiers/today/forum-coimbra.md).
 * Plans are written in the town's own metres (east, south), heights over the parking deck, 67.9 m. Lifts and air plant on the roofs are one plain body.
 */
const AT: P2 = [-1500, -280], DECK = 67.9;
const w = (r: readonly P2[]): P2[] => r.map(([x, z]) => [x - AT[0], z - AT[1]]);
const SLATE = 'stoneSeHigh', PALE = 'limeOld', CREAM = 'limeCream', STEEL = 'iron';

// The great roof over the food hall: a sheet of steel that rises to the west and ends in a ridge over a strip of glass, with a lower one before it.
// `s` runs along the ridge from the north, `d` across it to the east, from (-1468, -352).
type Line = readonly (readonly [number, number])[];
const on = (l: Line, s: number) => { if (s <= l[0][0]) return l[0][1]; for (let i = 1; i < l.length; i++) if (s <= l[i][0]) { const [a, b] = [l[i - 1], l[i]]; return a[1] + (b[1] - a[1]) * (s - a[0]) / (b[0] - a[0]); } return l[l.length - 1][1]; };
const RIDGE: Line = [[5.5, -12], [14, -6.5], [20, -4.5], [26, -2.5], [38, 1], [50, 3.5], [62, 4.5], [76, 4]], EAVES: Line = [[2, 15.5], [8, 19], [14, 21.5], [26, 25], [38, 27.7], [50, 29], [62, 29.7], [84, 30]], WEST: Line = [[10, -16.5], [33, -14.5], [50, -12.5], [62, -11], [76, -10.5]];
const place = (s: number, d: number): P2 => [-1468 + 0.437 * s + 0.9 * d - AT[0], -352 + 0.9 * s - 0.437 * d - AT[1]];
export const high = (s: number, d: number) => 87.344 - 0.018843 * s - 0.23348 * d - 0.000149 * s * s - 0.00023 * d * d - DECK;
export const lower = (s: number, d: number) => 84.105 - 0.074383 * s + 0.13741 * d + 0.0000274 * s * s + 0.00116 * d * d - 0.000115 * s * d - DECK;
/** Where the round drum at the south end cuts the roofs off. */
const drum = (d: number, most: number) => Math.abs(d - 0.6) < 13.1 ? Math.min(most, 90.4 - Math.sqrt(13.1 ** 2 - (d - 0.6) ** 2)) : most;

function wave(kit: MeshKit, detail: Detail) {
  const N = [12, 6, 3][detail], M = [4, 3, 1][detail], glass = { pane: [2.4, 2.2] as const, frame: STEEL };
  const grid = (h: typeof high, a: Line, b: Line, start: (f: number) => number, last: number) => Array.from({ length: N + 1 }, (_, i) => Array.from({ length: M + 1 }, (_, j) => {
    const f = j / M, s0 = start(f), s1 = drum(on(a, last) + (on(b, last) - on(a, last)) * f, last), s = s0 + (s1 - s0) * i / N, d = on(a, s) + (on(b, s) - on(a, s)) * f, [x, z] = place(s, d); return v3(x, h(s, d), z);
  }));
  const top = grid(high, RIDGE, EAVES, (f) => 5.5 - 4 * f, 84), low = grid(lower, WEST, RIDGE, (f) => 10.5 + 2 * f, 84);
  for (const [g, matter] of [[top, 'blue'], [low, 'lead']] as const) { kit.material = matter; for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) kit.quad(g[i][j], g[i][j + 1], g[i + 1][j + 1], g[i + 1][j], v3(0, 1, 0)); }
  const wall = (p: typeof top[0], foot: number, matter: string, out: (a: P2, b: P2) => P2) => { for (let i = 0; i + 1 < p.length; i++) { const [a, b] = [p[i], p[i + 1]], n = out([a.x, a.z], [b.x, b.z]); kit.material = matter; kit.quad(v3(a.x, foot, a.z), v3(b.x, foot, b.z), b, a, v3(n[0], 0, n[1])); } };
  const right = (a: P2, b: P2): P2 => [-(b[1] - a[1]), b[0] - a[0]], left = (a: P2, b: P2): P2 => [b[1] - a[1], -(b[0] - a[0])];
  const east = top.map((r) => r[M]), ridge = top.map((r) => r[0]), west = low.map((r) => r[0]);
  wall(ridge, 5.8, 'glass', right); wall(west, 5.8, PALE, right); wall(east, 0, 'glass', left); wall(top[0], 0, 'glass', left); wall(low[0], 5.8, PALE, left); wall(top[N], 0, 'glass', right); wall(low[N], 5.8, PALE, right);
  if (detail === 2) return;
  // the frame of the glass, the dark edge of the roof
  const rib = (a: THREE_V, b: THREE_V, out: P2, y0: number, y1: number, t = 0.05) => { const n = Math.hypot(...out), o = v3(out[0] / n * t, 0, out[1] / n * t); kit.quad(v3(a.x, y0, a.z).add(o), v3(b.x, y0, b.z).add(o), v3(b.x, y1, b.z).add(o), v3(a.x, y1, a.z).add(o), o); };
  for (const [line, foot, side] of [[east, 0, left], [top[0], 0, left], [ridge, 5.8, right]] as const) for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], out = side([a.x, a.z], [b.x, b.z]), n = Math.max(1, Math.round(a.distanceTo(b) / (glass.pane[0] * (detail + 1))));
    kit.material = STEEL; for (let k = 0; k < n; k++) { const p = a.clone().lerp(b, (k + 0.5) / n), q = a.clone().lerp(b, (k + 0.5) / n + 0.09 / a.distanceTo(b)); rib(p, q, out, foot, Math.min(p.y, q.y)); }
    for (let y = foot + 2.8; y < Math.min(a.y, b.y) - 0.8; y += 2.8 * (detail + 1)) rib(a, b, out, y - 0.05, y + 0.05);
    kit.material = 'lead'; const nn = Math.hypot(...out), o = v3(out[0] / nn * 0.3, 0, out[1] / nn * 0.3), drop = v3(0, -0.45, 0);
    kit.quad(a.clone().add(o).add(drop), b.clone().add(o).add(drop), b.clone().add(o), a.clone().add(o), o); kit.quad(a, b, b.clone().add(o), a.clone().add(o), v3(0, 1, 0)); kit.quad(a.clone().add(drop), b.clone().add(drop), b.clone().add(o).add(drop), a.clone().add(o).add(drop), v3(0, -1, 0));
  }
}
type THREE_V = ReturnType<typeof v3>;

const CENTRE = w([[-1428, -271]])[0], ring = (r: number, a0: number, a1: number, n: number) => arc(CENTRE[0], CENTRE[1], r, a0, a1, n), disc = (r: number, n: number) => ring(r, 0, 360 - 360 / n, n - 1);

/** The drum and the steps of roof round it, a wall of glass to the terrace under a pale band. */
function rotunda(kit: MeshKit, detail: Detail) {
  const n = [40, 20, 10][detail], flat = (r: number, top: number, wall: string) => mass(kit, { ring: disc(r, n), foot: 5, top, wall, roof: 'limeSmoke', parapet: 0 }, 2);
  flat(13.2, 11.25, PALE); if (detail < 2) flat(19, 7.2, PALE); flat(24, 6.5, PALE);
  const line = ring(35.6, -56, 102, [24, 12, 5][detail]), fan = wound([...line, CENTRE]); kit.material = 'limeSmoke'; sheet(kit, fan, 6.1);
  kit.material = PALE; for (const [a, s] of [[line[0], 1], [line[line.length - 1], -1]] as const) kit.quad(v3(a[0], 0, a[1]), v3(CENTRE[0], 0, CENTRE[1]), v3(CENTRE[0], 6.1, CENTRE[1]), v3(a[0], 6.1, a[1]), v3((a[1] - CENTRE[1]) * s, 0, -(a[0] - CENTRE[0]) * s));
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], out = v3((a[0] + b[0]) / 2 - CENTRE[0], 0, (a[1] + b[1]) / 2 - CENTRE[1]), face = (y0: number, y1: number, t: number) => { const o = out.clone().normalize().multiplyScalar(t); kit.quad(v3(a[0], y0, a[1]).add(o), v3(b[0], y0, b[1]).add(o), v3(b[0], y1, b[1]).add(o), v3(a[0], y1, a[1]).add(o), out); };
    kit.material = 'glass'; face(0, 4.7, 0); kit.material = PALE; face(4.7, 6.1, 0);
    if (detail === 2) continue; kit.material = STEEL; face(4.62, 4.74, 0.04); if (detail === 0) face(2.5, 2.6, 0.04);
    const o = out.clone().normalize().multiplyScalar(0.05); for (const t of detail ? [0.5] : [0.25, 0.75]) { const p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], e = 0.05 / Math.hypot(b[0] - a[0], b[1] - a[1]), q = [(b[0] - a[0]) * e, (b[1] - a[1]) * e]; kit.quad(v3(p[0] - q[0], 0, p[1] - q[1]).add(o), v3(p[0] + q[0], 0, p[1] + q[1]).add(o), v3(p[0] + q[0], 4.7, p[1] + q[1]).add(o), v3(p[0] - q[0], 4.7, p[1] - q[1]).add(o), out); }
  }
}

/** The outer line of the terrace, from the slate tower round to the south. */
const RIM: P2[] = [place(4, 17), place(8, 22), place(20, 28), place(32, 33.5), place(50, 36), place(62, 36.7), ...ring(40.8, -40, 60, 10)];
const TERRACE: P2[] = [...RIM, ...w([[-1412, -222], [-1431, -222], [-1437, -236]]), place(80, 24), place(50, 26), place(20, 18)];

/** Posts and beams of dark timber over a walk. */
function pergola(kit: MeshKit, line: readonly P2[], y: number, detail: Detail, out = 1.3) {
  if (detail === 2) return; kit.material = 'timberDark';
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = Math.max(1, Math.round(l / (detail ? 12 : 6)));
    const beam = (u0: number, u1: number, v0: number, v1: number, y0: number, y1: number) => { const p = (u: number, v: number, h: number) => v3(a[0] + t[0] * u - t[1] * v, h, a[1] + t[1] * u + t[0] * v); kit.loft([p(u0, v0, y0), p(u1, v0, y0), p(u1, v1, y0), p(u0, v1, y0)], [p(u0, v0, y1), p(u1, v0, y1), p(u1, v1, y1), p(u0, v1, y1)]); kit.quad(p(u0, v0, y1), p(u1, v0, y1), p(u1, v1, y1), p(u0, v1, y1), v3(0, 1, 0)); kit.quad(p(u0, v0, y0), p(u1, v0, y0), p(u1, v1, y0), p(u0, v1, y0), v3(0, -1, 0)); };
    for (const v of [-out, out - 0.12]) beam(0, l, v, v + 0.12, y - 0.3, y);
    for (let k = 0; k < n; k++) { const u = l * (k + 0.5) / n; beam(u - 0.1, u + 0.1, -out - 0.5, out + 0.5, y, y + 0.2); beam(u - 0.1, u + 0.1, -0.1, 0.1, 0, y); }
  }
}

function blocks(kit: MeshKit, ground: Ground, detail: Detail) {
  const box = (plan: readonly P2[], top: number, o: Partial<Mass> = {}) => { const r = w(plan); mass(kit, { ring: r, foot: under(ground, r), top, wall: PALE, roof: 'limeSmoke', trim: 'lead', parapet: 0.3, ...o }, detail); };
  // under and round the deck: the north arc and the south-west corner, whose tops are the parking, and the store in the west
  box([[-1580, -346], [-1537, -373], [-1520, -377], [-1500, -375.5], [-1481, -370.5], [-1481, -350], [-1508, -330], [-1530, -330], [-1556, -311], [-1566, -311]], 1, { wall: SLATE, roof: 'asphalt', parapet: 0.95 });
  box([[-1605, -286], [-1597, -293.5], [-1561.5, -309], [-1561.5, -284], [-1604, -270]], 1, { roof: 'asphalt', parapet: 0.95 });
  box([[-1611, -323], [-1580, -341], [-1562, -310], [-1597, -294]], 1.5, { parapet: 0.9, side: (f, h, foot) => {
    if (f.out.z > -0.5 || h < 10) return false; // the long side to the north-west: a dark band of ribs with a strip of glass over a white wall
    kit.material = PALE; f.panel(-h, h, foot, -4.6, 0); kit.material = 'glass'; f.panel(-h, h, -4.6, -3.4, 0); kit.material = 'limeDark'; f.panel(-h, h, -3.4, 1.5, 0); return true;
  } });
  box([[-1493, -366], [-1482, -367], [-1481, -352], [-1474, -330], [-1452, -294], [-1440, -282], [-1443, -252], [-1466, -279], [-1489, -291.5], [-1498, -303], [-1492, -320], [-1508, -330]], 6.4, { wall: SLATE, joints: [1.2, 1.2] });
  box([[-1532, -266], [-1489, -291.5], [-1466, -279], [-1520, -250]], 6.9, { wall: SLATE, joints: [1.2, 1.2] });
  // the hall of the cinemas: a pale box, a band of dark louvres under the edge of its roof
  const hall: P2[] = [[-1511.5, -253], [-1468.5, -277.7], [-1441.5, -234], [-1484, -208.5]], h = w(hall), louvre = (y0: number, y1: number) => { kit.material = 'hotelSpandrel'; band(kit, wound(h), y0, y1, false, true); };
  mass(kit, { ring: h, foot: under(ground, h), top: 10.4, wall: CREAM, roof: 'limeSmoke', trim: 'lead', parapet: 0 }, detail); louvre(10.4, 12);
  kit.material = 'hotelSpandrel'; band(kit, wound(h), 9.35, 12, true, true); if (detail === 2) { kit.material = 'lead'; }
  const eave = w([[-1513, -253.2], [-1468.2, -279.2], [-1440, -233.7], [-1484.4, -207]]), hole = w([[-1509, -252.4], [-1469.2, -275.2], [-1444, -234.6], [-1483.3, -211]]);
  kit.material = 'lead'; for (const [y, up] of [[12.3, 1], [12, -1]]) sheet(kit, wound(eave), y, v3(0, up, 0), [wound(hole)]); band(kit, wound(eave), 12, 12.3, false, true); band(kit, wound(hole), 12, 12.3, true, true);
  if (detail < 2) { const plant = w([[-1492, -236], [-1458, -254], [-1454, -242], [-1488, -226]]); mass(kit, { ring: plant, foot: 9, top: 10.9, wall: 'lead', roof: 'limeSmoke', parapet: 0 }, detail); }
  box([[-1523, -246], [-1512.5, -251.5], [-1485.5, -207.5], [-1498.5, -200]], 2.4, { wall: PALE });
  // the lower deck at the south: parking at 61.8 m, drawn 0.25 m higher where the slope of the model's ground would come through; open to the yard behind the gate, a pale parapet along the two streets (Street View 3PsiHQSINCJjfneF51Kjng)
  box([[-1481, -201.5], [-1466, -206], [-1452, -211], [-1441, -204.5], [-1428, -190], [-1466, -168]], -5.82, { roof: 'asphalt', parapet: 0 });
  { const l = w([[-1441, -204.5], [-1428, -190], [-1466, -168]]), i = w([[-1441.3, -204.2], [-1428.5, -190.1], [-1465.8, -168.5]]); kit.material = PALE; band(kit, l, -5.9, -4.87); band(kit, i, -5.9, -4.87, true); for (const k of [0, 1]) kit.quad(v3(l[k][0], -4.87, l[k][1]), v3(l[k + 1][0], -4.87, l[k + 1][1]), v3(i[k + 1][0], -4.87, i[k + 1][1]), v3(i[k][0], -4.87, i[k][1]), v3(0, 1, 0)); }
  box([[-1431, -218], [-1405, -234], [-1401, -226], [-1424, -212]], -5.0, { roof: 'asphalt', parapet: 0.95 });
  // between the deck and the hall: the pale house of the bays and the lower one by the gate
  box([[-1452.5, -211], [-1444, -216.5], [-1442, -225], [-1437, -225], [-1433.5, -213], [-1442, -207], [-1447.5, -203]], -1.2); box([[-1490, -203], [-1477.5, -211.5], [-1476.5, -208.5], [-1487, -200.5]], -2.6);
  if (detail < 2) box([[-1442, -206], [-1432, -211.5], [-1426, -204], [-1435, -199]], 1.8);
  // the north doors: a tall room of glass under a flat roof, a tower of slate by it
  box([[-1476, -375], [-1459, -368.5], [-1464, -353], [-1480, -358]], 8.2, { wall: 'glass', parapet: 0, side: (f, u, foot) => { kit.material = SLATE; f.panel(-u, u, foot, Math.max(foot, -4), 0); glazed(f, -u, u, Math.max(foot, -4), 8.2, { pane: [2.2, 2.4], frame: STEEL }, detail); return true; } });
  plate(kit, w([[-1478.5, -378.5], [-1455.5, -370], [-1461.5, -350], [-1482.5, -356]]), 8.9, 0.75, { top: 'limeSmoke', edge: 'lead', under: PALE }, detail);
  box([[-1457, -362], [-1451, -367.5], [-1446.5, -362], [-1452, -356.5]], 11.5, { wall: SLATE, joints: [1.2, 1.2], parapet: 0.1 });
}

/** The doors from the parking: a room of glass under a wide flat roof on thin posts. */
function deckDoors(kit: MeshKit, detail: Detail) {
  const roof = w([[-1567, -246], [-1536, -265], [-1522, -250], [-1556, -229]]), room = w([[-1554.5, -248], [-1534, -260.5], [-1525, -250], [-1547, -236.5]]);
  mass(kit, { ring: room, foot: -0.6, top: 11.4, wall: 'glass', roof: PALE, parapet: 0, side: (f, u, foot) => { glazed(f, -u, u, foot, 11.4, { pane: [1.8, 2.3], frame: STEEL }, detail); return true; } }, detail);
  plate(kit, roof, 12.1, 0.7, { top: 'limeSmoke', edge: STEEL, under: PALE }, detail);
  if (detail === 2) return; kit.material = STEEL;
  for (const [x, z] of w([[-1564, -245.5], [-1558.5, -249], [-1553, -252.5], [-1547.5, -255.8], [-1542, -259.3], [-1560.5, -239.5], [-1556, -232.5], [-1549.5, -236.2]])) kit.box(x, z, -0.6, 11.4, 0.16, 0.16);
  const pavilion = w([[-1546, -310], [-1532.5, -319.5], [-1524.5, -308.5], [-1537.5, -299.5]]); mass(kit, { ring: pavilion, foot: -0.6, top: 4.7, wall: SLATE, roof: 'limeSmoke', trim: 'lead', parapet: 0.1 }, detail);
}

export const forumCoimbra: Builder = (kit, _it, ground, detail) => {
  blocks(kit, ground, detail); forumSouth(kit, ground, detail, AT); wave(kit, detail); rotunda(kit, detail); deckDoors(kit, detail);
  mass(kit, { ring: TERRACE, foot: under(ground, TERRACE), top: 0.1, wall: SLATE, roof: 'paving', parapet: 0, joints: [1.6, 1.6] }, detail);
  railing(kit, RIM.map(([x, z]) => v3(x, 0.1, z)), detail, { rails: 3, post: 3 });
  pergola(kit, ring(38.4, -34, 54, 6), 3.4, detail); pergola(kit, w([[-1561, -300], [-1539, -264]]), 3.3, detail); pergola(kit, w([[-1528, -243], [-1502, -195]]), 3.4, detail, 2.6);
  // the walk from the deck over the road to the south
  const walk = w([[-1502, -191], [-1498.4, -192.5], [-1473.8, -149], [-1477.2, -147]]); plate(kit, walk, 0.2, 1.1, { top: 'paving', edge: 'concrete' }, detail);
  if (detail < 2) { kit.material = 'concrete'; for (const [x, z] of w([[-1496, -183], [-1487, -167], [-1478, -151]])) { const y = ground(x, z) - 0.5; if (y < -1) { const at = (h: number) => Array.from({ length: 8 }, (_, i) => v3(x + Math.cos(i * Math.PI / 4) * 0.45, h, z + Math.sin(i * Math.PI / 4) * 0.45)); kit.loft(at(y), at(-0.9)); } } }
};
