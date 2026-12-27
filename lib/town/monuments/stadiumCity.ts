import * as THREE from 'three';
import type { Builder } from '../build.ts';
import { facade, v3, type Detail, type MeshKit } from './modernParts.ts';
import { bar, glassDoor, glazed, mass, sheet, sideOf, UP, wound, type P2 } from './eastParts.ts';

// The city's stadium of 2003 (António Monteiro and KSS): a horseshoe of two tiers under one roof, open to the north, where a low stand under white tents
// lies against the arc of the Alma centre; outside four storeys of dark glass between round silver towers with the stairs, a thin brow over them, and the
// roof on a truss of steel above that.
//   KNOWN: both edges of the stands (OpenStreetMap, relation 2334826), roof, towers, tents, track and field (DGT air photographs of 2018 and 2025), the
//     face to the street (photographs of 2008 to 2025), the level of the field (DGT laser of 2024). GUESS: the slope of the tiers, the storeys' heights.
// Two entries: the stands (`cityStadium`) and the ground between them (`cityField`), so that the eye may come down inside.

const AT = [1534.4, 530.2] as const, own = (x: number, z: number): P2 => [AT[0] - x, AT[1] - z];
const Z0 = 579.6, Z1 = 696;
/** heights over the field: the first row, the head of the lower tier, the foot and the head of the upper one, the brow, the roof's two edges */
const LOW0 = 1.3, LOW1 = 8.4, UP0 = 11.4, UP1 = 20.6, BROW = 18.4, ROOF_IN = 29, ROOF_OUT = 24.4;
const F = { low0: 0.025, low1: 0.36, up1: 0.74, back: 0.8, roofIn: 0.105, roofOut: 0.83 };
/** A place in the horseshoe: `s` from the north-west end round the south to the north-east one, `f` from the edge of the track to the street. */
type Station = { z?: number; side: 1 | -1; a?: number };
const spot = (st: Station, f: number): P2 => { const cx = 1532.9 + 1.5 * f, a = 50.9 + 41.1 * f, b = 43.5 + 42 * f; return st.a === undefined ? own(cx - st.side * a, st.z!) : own(cx - Math.cos(st.a) * a, Z1 + Math.sin(st.a) * b); };
const stations = (straight: number, bend: number): Station[] => [
  ...Array.from({ length: straight }, (_, i): Station => ({ side: 1, z: Z0 + (Z1 - Z0) * i / straight })), ...Array.from({ length: bend + 1 }, (_, i): Station => ({ side: 1, a: Math.PI * i / bend })),
  ...Array.from({ length: straight }, (_, i): Station => ({ side: -1, z: Z1 - (Z1 - Z0) * (i + 1) / straight }))];
/** The north stand, against the arc of the Alma centre. */
const [NX, NZ] = [1533, 607], north = (deg: number, f: number): P2 => {
  const a = deg * Math.PI / 180, dx = -Math.cos(a), dz = -Math.sin(a), ox = NX - 1536, oz = NZ - 613.7, b = ox * dx + oz * dz, out = -b + Math.sqrt(b * b - (ox * ox + oz * oz - 83.2 ** 2)), inn = 1 / Math.hypot(dx / 50, dz / 50.7), r = inn + (out - inn) * f; return own(NX + dx * r, NZ + dz * r);
};
const TOWERS: readonly P2[] = [[1441.7, 599], [1441.7, 630], [1441.7, 660], [1441.9, 696.6], [1450, 734], [1475.8, 764], [1511.6, 780], [1551.4, 780], [1587.5, 764.4], [1613.9, 735.5], [1626.6, 698.2], [1626.8, 661], [1626.8, 630.4], [1626.8, 600]];

export const cityStadium: Builder = (kit, _it, ground, detail) => {
  const ring = stations([9, 4, 1][detail], [18, 10, 5][detail]), n = ring.length - 1, at = (i: number, f: number, y: number) => { const p = spot(ring[i], f); return v3(p[0], y, p[1]); };
  const street = Math.min(...[[1442, 600], [1442, 690], [1475, 764], [1531, 783], [1590, 764], [1626, 690], [1626, 600]].map(([x, z]) => { const p = own(x, z); return ground(...p); }), 0) - 1;
  /** one ring of the stands from edge to edge, facing `up` or towards the field (`inn`) or the street */
  const piece = (f0: number, y0: number, f1: number, y1: number, matter: string, face: 'up' | 'down' | 'in' | 'out') => {
    kit.material = matter;
    for (let i = 0; i < n; i++) { const a = at(i, f0, y0), b = at(i + 1, f0, y0), c = at(i + 1, f1, y1), d = at(i, f1, y1), mid = at(i, 0, 0).add(at(i + 1, 0, 0)).sub(at(i, 1, 0)).sub(at(i + 1, 1, 0)); kit.quad(a, b, c, d, face === 'up' ? UP : face === 'down' ? v3(0, -1, 0) : face === 'in' ? mid : mid.negate()); }
  };
  // ── the tiers ─────────────────────────────────────────────────
  piece(F.low0, -0.8, F.low0, LOW0, 'concrete', 'in'); piece(0, 0.02, F.low0, 0.02, 'concrete', 'up');
  const tier = (f0: number, y0: number, f1: number, y1: number, rows: number, seats: string) => {
    if (detail) { const parts = detail === 1 ? 3 : 1; for (let k = 0; k < parts; k++) piece(f0 + (f1 - f0) * k / parts, y0 + (y1 - y0) * k / parts, f0 + (f1 - f0) * (k + 1) / parts, y0 + (y1 - y0) * (k + 1) / parts, k % 2 ? 'limeAsh' : seats, 'up'); return; }
    const df = (f1 - f0) / rows, dy = (y1 - y0) / rows; for (let k = 0; k < rows; k++) { piece(f0 + df * k, y0 + dy * k, f0 + df * k, y0 + dy * (k + 1), k % 5 === 3 ? 'limeAsh' : seats, 'in'); piece(f0 + df * k, y0 + dy * (k + 1), f0 + df * (k + 1), y0 + dy * (k + 1), 'limeSmoke', 'up'); }
  };
  tier(F.low0, LOW0, F.low1, LOW1, 8, 'azulejo'); piece(F.low1, LOW1, F.low1, UP0, 'glass', 'in'); if (detail < 2) piece(F.low1, UP0 - 0.6, F.low1 - 0.004, UP0, 'ironWhite', 'in');
  tier(F.low1, UP0, F.up1, UP1, 8, 'azulejo'); piece(F.up1, UP1, F.back, UP1, 'limeSmoke', 'up'); piece(F.back, UP1, F.back, ROOF_OUT - 1.6, 'limeSmoke', 'in');
  if (!detail) gangways();
  // ── the roof: a thin sheet that rises towards the field ──────────────────────
  piece(F.roofOut, ROOF_OUT, F.roofIn, ROOF_IN, 'limeGrey', 'up'); piece(F.roofOut, ROOF_OUT - 0.7, F.roofIn, ROOF_IN - 0.7, 'limeSmoke', 'down'); piece(F.roofIn, ROOF_IN - 0.7, F.roofIn, ROOF_IN, 'ironWhite', 'in'); piece(F.roofOut, ROOF_OUT - 0.7, F.roofOut, ROOF_OUT, 'ironWhite', 'out');
  if (detail === 0) { // the joints of the roof, the row of lights along its edge
    for (let i = 1; i < n; i += 2) { kit.material = 'lead'; bar(kit, at(i, F.roofOut, ROOF_OUT + 0.05), at(i, F.roofIn, ROOF_IN + 0.05), 0.12, 4); }
    kit.material = 'white'; for (let i = 0; i < n; i++) { const a = at(i, F.roofIn, ROOF_IN + 0.35), b = at(i + 1, F.roofIn, ROOF_IN + 0.35), m = Math.max(1, Math.round(a.distanceTo(b) / 3.4)); for (let k = 0; k < m; k++) { const p = a.clone().lerp(b, (k + 0.5) / m); kit.box(p.x, p.z, p.y - 0.4, p.y + 0.35, 0.32, 0.32, [false, true]); } }
  }
  // ── the street side ────────────────────────────────────────────────
  for (let i = 0; i < n; i++) {
    const [p, q] = [spot(ring[i], 1), spot(ring[i + 1], 1)], { f, half } = sideOf(kit, p, q);
    if (detail === 2) { kit.material = 'glass'; f.panel(-half, half, street, BROW - 0.5, 0); continue; }
    kit.material = 'limeSmoke'; f.panel(-half, half, street, 5.9, 0);
    const low = Math.max(ground(f.at(-half, 0, 1).x, f.at(-half, 0, 1).z), ground(f.at(0, 0, 1).x, f.at(0, 0, 1).z), ground(f.at(half, 0, 1).x, f.at(half, 0, 1).z));
    if (low < 2) { glazed(f, -half + 0.5, half - 0.5, low + 0.15, 4.2, { pane: [2.4, 2], back: -0.05, frame: 'lead' }, detail); if (i % 2 === 0) { const o = f.at(0, 0, 1); glassDoor(f, 0, 1.2, ground(o.x, o.z), 2.6, 0.12, detail); } }
    kit.material = 'ironWhite'; f.panel(-half, half, 4.4, 5.7, 0.08);
    glazed(f, -half, half, 5.9, 12.6, { pane: [2.4, 1.65], frame: 'lead' }, detail);
    // over it a storey set back, behind pairs of slanting posts, under the brow
    const g = facade(kit, f.at(0, 0, -1.8).x, f.at(0, 0, -1.8).z, f.out.x, f.out.z); glazed(g, -half, half, 12.6, BROW - 0.5, { pane: [2.4, 2.6], frame: 'lead' }, detail);
    kit.material = 'ironWhite'; f.kit.quad(f.at(-half, 12.6, 0), f.at(half, 12.6, 0), f.at(half, 12.6, -1.8), f.at(-half, 12.6, -1.8), UP);
    if (!detail) for (const u of [-half * 0.45, half * 0.45]) for (const s of [-1, 1]) bar(kit, f.at(u + s * 0.3, 12.6, -0.5), f.at(u + s * 1.1, BROW - 0.5, -0.2), 0.17, 6);
  }
  piece(F.back, BROW, 1.025, BROW, 'limeGrey', 'up'); piece(1.025, BROW - 0.5, 1.025, BROW, 'ironWhite', 'out'); if (detail < 2) piece(0.94, BROW - 0.5, 1.025, BROW - 0.5, 'ironWhite', 'down');
  piece(F.back, BROW, F.back, ROOF_OUT - 1.6, 'glass', 'out');
  // the truss that carries the roof
  if (detail < 2) {
    kit.material = 'lead'; const m = detail ? 1 : 2; for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { const t = (k + 0.5) / m, on = (f: number, y: number, s: number) => at(i, f, y).lerp(at(i + 1, f, y), Math.min(1, Math.max(0, s))); bar(kit, on(0.9, BROW, t), on(F.roofOut - 0.02, ROOF_OUT - 0.7, t - 0.5 / m), 0.16, 4); bar(kit, on(0.9, BROW, t), on(F.roofOut - 0.02, ROOF_OUT - 0.7, t + 0.5 / m), 0.16, 4); }
    piece(F.back + 0.005, ROOF_OUT - 1.7, F.back + 0.012, ROOF_OUT - 1.4, 'lead', 'out');
  }
  // ── the two ends to the north ────────────────────────────────────────
  for (const i of [0, n]) {
    const line: P2[] = [[F.low0, street], [F.low0, LOW0], [F.low1, LOW1], [F.low1, UP0], [F.up1, UP1], [F.back, UP1], [F.back, BROW], [1, BROW], [1, street]];
    kit.material = 'limeSmoke'; const flat = line.map(([f, y]) => new THREE.Vector2(f * 41, y)); for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(flat, [])) kit.tri(...([a, b, c].map((k) => at(i, line[k][0], line[k][1])) as [THREE.Vector3, THREE.Vector3, THREE.Vector3]), v3(0, 0, 1));
    kit.material = 'ironWhite'; kit.quad(at(i, F.roofOut, ROOF_OUT - 0.7), at(i, F.roofOut, ROOF_OUT), at(i, F.roofIn, ROOF_IN), at(i, F.roofIn, ROOF_IN - 0.7), v3(0, 0, 1));
    if (detail < 2) { kit.material = 'lead'; for (const f of [0.42, 0.62]) bar(kit, at(i, f, UP0 + (UP1 - UP0) * (f - F.low1) / (F.up1 - F.low1)).setZ(at(i, 0, 0).z - 0.6), at(i, f - 0.02, ROOF_OUT - 0.8 + (ROOF_IN - ROOF_OUT) * (F.roofOut - f) / (F.roofOut - F.roofIn)).setZ(at(i, 0, 0).z - 0.6), 0.3, 6); }
  }
  // ── the round towers with the stairs ─────────────────────────────────
  for (const [x, z] of TOWERS) {
    const [cx, cz] = own(x, z), m = [16, 8, 5][detail], r = 2.7, circle = (y: number, R = r) => Array.from({ length: m }, (_, i) => v3(cx + Math.cos(i / m * Math.PI * 2) * R, y, cz + Math.sin(i / m * Math.PI * 2) * R));
    kit.material = 'limeAsh'; kit.loft(circle(street), circle(12.6)); kit.material = 'lead'; kit.loft(circle(12.6), circle(BROW + 1.4), [false, true]);
    if (!detail) for (const y of [3.4, 6.5, 9.6, 12.6, 15.4]) { kit.material = 'iron'; kit.loft(circle(y - 0.05, r + 0.03), circle(y + 0.05, r + 0.03)); }
  }
  northStand(kit, detail, street);
  // what joins the stands to the Alma centre: low blocks on both sides, with a walk over them, machines on the roof
  for (const part of [[[1442.8, 566.6], [1467.4, 566.6], [1470.6, 562.2], [1482, 572], [1481, 579.5], [1442.6, 579.5]], [[1604.8, 565.8], [1630, 565.6], [1630, 571.4], [1626.5, 571.4], [1626.5, 579.5], [1585, 579.5], [1584, 571], [1601.6, 561.4]]] as [number, number][][]) mass(kit, { ring: part.map(([x, z]) => own(x, z)), foot: street, top: 9.6, wall: 'limeSmoke', roof: 'limeAsh', trim: 'limeDark', parapet: 0.9 }, detail);
  if (detail < 2) for (const [x, z, a, b] of [[1456, 573, 6, 3.4], [1614, 574, 6, 3]]) { const p = own(x, z); kit.material = 'lead'; kit.box(p[0], p[1], 8.6, 11.8, a, b, [false, true]); }
  // the machines behind the south end, between its two towers
  mass(kit, { ring: [[1516.4, 781], [1546.3, 780.6], [1546.5, 783.9], [1531.3, 785], [1516.2, 783.8]].map(([x, z]) => own(x, z)), foot: street, top: 13.5, wall: 'limeSmoke', roof: 'lead', parapet: 0 }, detail);

  /** ways up between the seats */
  function gangways() {
    kit.material = 'concrete'; const line = (i: number, f0: number, y0: number, f1: number, y1: number, rows: number) => { const a = at(i, f0, 0), b = at(i, f1, 0), side = b.clone().sub(a).normalize(), w = v3(-side.z, 0, side.x).multiplyScalar(0.6), dy = (y1 - y0) / rows; for (let k = 0; k < rows; k++) { const p = a.clone().lerp(b, k / rows).setY(y0 + dy * (k + 1) + 0.03), q = a.clone().lerp(b, (k + 1) / rows).setY(y0 + dy * (k + 1) + 0.03), c = p.clone().setY(p.y - dy); kit.quad(p.clone().add(w), p.clone().sub(w), q.clone().sub(w), q.clone().add(w), UP); const o = side.clone().multiplyScalar(-0.02); kit.quad(c.clone().add(w).add(o), c.clone().sub(w).add(o), p.clone().sub(w).add(o), p.clone().add(w).add(o), side.clone().negate()); } };
    for (let i = 1; i < n; i += 2) { line(i, F.low0, LOW0, F.low1, LOW1, 8); line(i, F.low1, UP0, F.up1, UP1, 8); }
  }
};

/** The open stand to the north: rows of seats up to a walk along the Alma centre, white tents over the upper ones. */
function northStand(kit: MeshKit, detail: Detail, foot: number) {
  const n = [20, 10, 5][detail], a0 = 27, a1 = 153, deg = (i: number) => a0 + (a1 - a0) * i / n, at = (i: number, f: number, y: number) => { const p = north(deg(i), f); return v3(p[0], y, p[1]); }, walk = 7.8, f1 = 0.66;
  const piece = (f0: number, y0: number, g: number, y1: number, matter: string, up: boolean) => { kit.material = matter; for (let i = 0; i < n; i++) { const a = at(i, f0, y0), b = at(i + 1, f0, y0), c = at(i + 1, g, y1), d = at(i, g, y1); kit.quad(a, b, c, d, up ? UP : at(i, 0, 0).sub(at(i, 1, 0))); } };
  piece(0.03, -0.8, 0.03, LOW0, 'concrete', false); piece(0, 0.02, 0.03, 0.02, 'concrete', true);
  const rows = detail ? 1 : 8; if (detail) piece(0.03, LOW0, f1, walk, 'azulejo', true); else for (let k = 0; k < rows; k++) { const [u, v, y, w] = [0.03 + (f1 - 0.03) * k / rows, 0.03 + (f1 - 0.03) * (k + 1) / rows, LOW0 + (walk - LOW0) * k / rows, LOW0 + (walk - LOW0) * (k + 1) / rows]; piece(u, y, u, w, k % 3 === 1 ? 'orange' : 'azulejo', false); piece(u, w, v, w, 'limeSmoke', true); }
  piece(f1, walk, 1, walk, 'limeAsh', true);
  // its two ends stand on the ground
  for (const i of [0, n]) { kit.material = 'limeSmoke'; const p = [at(i, 0.03, foot), at(i, 0.03, LOW0), at(i, f1, walk), at(i, 1, walk), at(i, 1, foot)], out = v3(i ? -1 : 1, 0, -0.4); kit.tri(p[0], p[1], p[2], out); kit.tri(p[0], p[2], p[3], out); kit.tri(p[0], p[3], p[4], out); }
  for (const from of [48, 101]) for (let k = 0; k < 5; k++) {
    const [d0, d1] = [from + k * 6.9, from + k * 6.9 + 6.6], q = (d: number, f: number, y: number) => { const p = north(d, f); return v3(p[0], y, p[1]); }, c = [q(d0, 0.34, 9.2), q(d1, 0.34, 9.2), q(d1, 0.74, 10.4), q(d0, 0.74, 10.4)], top = q((d0 + d1) / 2, 0.55, 12.4);
    if (detail === 2) { kit.material = 'ironWhite'; if (k === 0) { const e = from + 5 * 6.9; kit.quad(c[0], q(e, 0.34, 9.2), q(e, 0.74, 10.4), c[3], UP); } continue; }
    kit.material = 'ironWhite'; for (let j = 0; j < 4; j++) { const [a, b] = [c[j], c[(j + 1) % 4]]; kit.tri(a, b, top, UP); if (!detail) kit.tri(a.clone().setY(a.y - 0.05), b.clone().setY(b.y - 0.05), top.clone().setY(top.y - 0.05), v3(0, -1, 0)); }
    if (!detail) { kit.material = 'lead'; for (const [j, f] of [[0, 0.34], [3, 0.74]] as const) bar(kit, c[j].clone().setY(f < 0.5 ? LOW0 + (walk - LOW0) * (f - 0.03) / (f1 - 0.03) - 0.3 : walk - 0.1), c[j], 0.09, 5); bar(kit, top.clone().setY(top.y - 0.2), top.clone().setY(top.y + 0.7), 0.06, 4); }
  }
}

/** cityField: the red track with its eight lanes, the grass, the marks; its box is the open ground between the stands. */
export const cityField: Builder = (kit, it, _ground, detail) => {
  const [w, d] = it.size, half = w / 2, m = [16, 8, 4][detail], bow = 0.99, oval = (inset: number): P2[] => { const a = half - inset, z0 = -d / 2 + (d / 2 - half * bow), z1 = -d / 2 - (d / 2 - half * bow); return [...Array.from({ length: m + 1 }, (_, i): P2 => [Math.cos(Math.PI * i / m) * a, z0 + Math.sin(Math.PI * i / m) * a * bow]), ...Array.from({ length: m + 1 }, (_, i): P2 => [-Math.cos(Math.PI * i / m) * a, z1 - Math.sin(Math.PI * i / m) * a * bow])]; };
  const flat = (x0: number, z0: number, x1: number, z1: number, y: number, matter: string) => { kit.material = matter; kit.quad(v3(x0, y, z0), v3(x1, y, z0), v3(x1, y, z1), v3(x0, y, z1), UP); };
  kit.material = 'red'; sheet(kit, wound(oval(-1.2)), 0.06);
  const g0 = -34.5, g1 = -146.5, gx = 35.6; flat(-gx, g0, gx, g1, 0.12, 'leaf'); if (detail === 2) return;
  // the lanes
  kit.material = 'white'; for (const k of detail ? [0, 8] : [0, 1, 2, 3, 4, 5, 6, 7, 8]) { const a = oval(3 + k * 1.22), b = oval(3.1 + k * 1.22); for (let i = 0; i < a.length; i++) { const j = (i + 1) % a.length; kit.quad(v3(a[i][0], 0.1, a[i][1]), v3(a[j][0], 0.1, a[j][1]), v3(b[j][0], 0.1, b[j][1]), v3(b[i][0], 0.1, b[i][1]), UP); } }
  // the marks of a field of 105 by 68 m, and its two goals
  const [X, N, S] = [34, (g0 + g1) / 2 + 52.5, (g0 + g1) / 2 - 52.5], c = (N + S) / 2, t = 0.14, line = (x0: number, z0: number, x1: number, z1: number) => flat(Math.min(x0, x1) - t / 2, Math.min(z0, z1) - t / 2, Math.max(x0, x1) + t / 2, Math.max(z0, z1) + t / 2, 0.16, 'white'), box = (z: number, s: number, a: number, b: number) => { line(-a, z - s * b, a, z - s * b); line(-a, z, -a, z - s * b); line(a, z, a, z - s * b); };
  line(-X, N, X, N); line(-X, S, X, S); line(-X, N, -X, S); line(X, N, X, S); line(-X, c, X, c); box(N, 1, 20.15, 16.5); box(S, -1, 20.15, 16.5);
  if (!detail) {
    box(N, 1, 9.15, 5.5); box(S, -1, 9.15, 5.5); kit.material = 'white'; for (let i = 0; i < 24; i++) { const p = (k: number, r: number) => v3(Math.cos(k / 24 * Math.PI * 2) * r, 0.16, c + Math.sin(k / 24 * Math.PI * 2) * r); kit.quad(p(i, 9.08), p(i + 1, 9.08), p(i + 1, 9.22), p(i, 9.22), UP); }
    for (const z of [N, S]) { bar(kit, v3(-3.66, 0, z), v3(-3.66, 2.44, z), 0.06, 5); bar(kit, v3(3.66, 0, z), v3(3.66, 2.44, z), 0.06, 5); bar(kit, v3(-3.72, 2.44, z), v3(3.72, 2.44, z), 0.06, 5); }
  }
};

export const STADIUM_KINDS: Record<string, Builder> = { cityStadium, cityField };
