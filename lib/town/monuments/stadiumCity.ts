import * as THREE from 'three';
import type { Builder } from '../build.ts';
import { facade, v3, type Detail, type MeshKit } from './modernParts.ts';
import { bar, glassDoor, glazed, mass, sheet, sideOf, UP, wound, type P2 } from './eastParts.ts';

// The city's stadium of 2003 (António Monteiro and KSS): a horseshoe of two tiers under one roof, open to the north, where a low stand under white tents
// lies against the arc of the Alma centre; outside a front of dark glass between round silver towers with the stairs, a brow over it, a second storey of
// glass set back under a brow of its own, and over that the stepped underside of the upper tier and the frames that carry the roof.
//   KNOWN: plan and heights of roof, both brows, towers, tents, walks and the lower rows (laser of DGT 2024); the order of the storeys (photographs of 2008
//     to 2025); track and field (OpenStreetMap, air photographs of DGT 2018 and 2025). GUESS: the slope of the upper tier, which the roof hides.
// Two entries: the stands (`cityStadium`) and the ground between them (`cityField`), so that the eye may come down inside.

const AT = [1534.4, 530.2] as const, own = (x: number, z: number): P2 => [AT[0] - x, AT[1] - z];
/** the horseshoe's middle line, where its straight arms begin and where they bend */
const CX = 1531.5, Z0 = 578, Z1 = 690;
/** heights over the field: the first row, the head of the lower tier, the foot and the head of the upper one, the lower brow, the upper one, the roof's two edges */
const LOW0 = 0.7, LOW1 = 5.4, UP0 = 8.3, UP1 = 18.3, SILL = 7.8, LEDGE = 11.2, BROW = 15.6, ROOF_IN = 27.7, ROOF_OUT = 21.4, TOWER = 14.2, WALK = 7.05;
const F = { low0: 0.025, low1: 0.36, up1: 0.72, back: 0.76, roofIn: 0.035, roofOut: 0.788, upper: 0.87, brow: 0.906, wall: 0.985 };
/** A place in the horseshoe: `s` from the north-west end round the south to the north-east one, `f` from the edge of the track to the street. */
type Station = { t?: number; side: 1 | -1; a?: number };
const spot = (st: Station, f: number): P2 => { const a = 52 + 42.5 * f, b = 50.6 + 42.5 * f, z0 = Z0 + Math.max(0, f - 0.8) * 22; return st.a === undefined ? own(CX - st.side * a, z0 + (Z1 - z0) * st.t!) : own(CX - Math.cos(st.a) * a, Z1 + Math.sin(st.a) * b); };
const stations = (straight: number, bend: number): Station[] => [
  ...Array.from({ length: straight }, (_, i): Station => ({ side: 1, t: i / straight })), ...Array.from({ length: bend + 1 }, (_, i): Station => ({ side: 1, a: Math.PI * i / bend })),
  ...Array.from({ length: straight }, (_, i): Station => ({ side: -1, t: 1 - (i + 1) / straight }))];
/** The north stand, against the arc of the Alma centre. */
const [NX, NZ] = [1531.5, 608], north = (deg: number, f: number): P2 => {
  const a = deg * Math.PI / 180, dx = -Math.cos(a), dz = -Math.sin(a), ox = NX - 1536, oz = NZ - 613.7, b = ox * dx + oz * dz, out = -b + Math.sqrt(b * b - (ox * ox + oz * oz - 83.2 ** 2)), inn = 1 / Math.hypot(dx / 50, dz / 50.7), r = inn + (out - inn) * f; return own(NX + dx * r, NZ + dz * r);
};
const TOWERS: readonly P2[] = [[1437.2, 599.7], [1437.2, 630.5], [1437.2, 661.2], [1438.1, 697.5], [1449.6, 734.8], [1475.7, 764.4], [1511.8, 780.8], [1551.2, 780.7], [1586.8, 764.7], [1613, 735.6], [1625.1, 698], [1625.8, 661.4], [1625.8, 630.6], [1625.8, 600.4]];

export const cityStadium: Builder = (kit, _it, ground, detail) => {
  const ring = stations([8, 4, 1][detail], [18, 10, 5][detail]), n = ring.length - 1, at = (i: number, f: number, y: number) => { const p = spot(ring[i], f); return v3(p[0], y, p[1]); };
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
  tier(F.low0, LOW0, F.low1, LOW1, 8, 'azulejo'); piece(F.low1, LOW1, F.low1, UP0, 'glass', 'in'); if (detail < 2) { piece(F.low1 - 0.004, UP0 - 0.6, F.low1 - 0.004, UP0, 'ironWhite', 'in'); piece(F.low1 - 0.004, UP0 - 0.6, F.low1, UP0 - 0.6, 'ironWhite', 'down'); piece(F.low1 - 0.004, UP0, F.low1, UP0, 'ironWhite', 'up'); for (const i of [0, n]) kit.quad(at(i, F.low1 - 0.004, UP0 - 0.6), at(i, F.low1, UP0 - 0.6), at(i, F.low1, UP0), at(i, F.low1 - 0.004, UP0), v3(0, 0, 1)); }
  tier(F.low1, UP0, F.up1, UP1, 8, 'azulejo'); piece(F.up1, UP1, F.back, UP1, 'limeSmoke', 'up'); piece(F.back, UP1, F.back, UP1 + 1.1, 'limeSmoke', 'in');
  // its underside, in steps as it is seen from the street over the upper brow
  if (detail === 2) piece(F.back, BROW, F.back, UP1 + 1.1, 'limeSmoke', 'out');
  else {
    piece(F.back, UP1 - 0.8, F.back, UP1 + 1.1, 'limeSmoke', 'out'); const steps = detail ? 1 : 3, f0 = 0.67, df = (F.back - f0) / steps, dy = (UP1 - 0.8 - BROW) / steps;
    if (detail) piece(f0, BROW, F.back, UP1 - 0.8, 'limeSmoke', 'out'); else for (let k = 0; k < steps; k++) { piece(f0 + df * k, BROW + dy * k, f0 + df * k, BROW + dy * (k + 1), 'limeSmoke', 'out'); piece(f0 + df * k, BROW + dy * (k + 1), f0 + df * (k + 1), BROW + dy * (k + 1), 'limeAsh', 'down'); }
  }
  if (!detail) gangways();
  // ── the roof: a thin sheet that rises towards the field ──────────────────────
  piece(F.roofOut, ROOF_OUT, F.roofIn, ROOF_IN, 'lead', 'up'); piece(F.roofOut, ROOF_OUT - 0.7, F.roofIn, ROOF_IN - 0.7, 'limeSmoke', 'down'); piece(F.roofIn, ROOF_IN - 0.7, F.roofIn, ROOF_IN, 'ironWhite', 'in'); piece(F.roofOut, ROOF_OUT - 0.7, F.roofOut, ROOF_OUT, 'ironWhite', 'out');
  if (detail === 0) { // the joints of the roof, the row of lights along its edge
    for (const i of [2, 4, 6, 8, n - 8, n - 6, n - 4, n - 2]) { kit.material = 'iron'; bar(kit, at(i, F.roofOut, ROOF_OUT + 0.05), at(i, F.roofIn, ROOF_IN + 0.05), 0.2, 4); }
    kit.material = 'lead'; for (let i = 0; i < n; i++) { bar(kit, at(i, F.roofIn, ROOF_IN + 1.1), at(i + 1, F.roofIn, ROOF_IN + 1.1), 0.05, 3); bar(kit, at(i, F.roofIn, ROOF_IN), at(i, F.roofIn, ROOF_IN + 1.1), 0.05, 3); }
    kit.material = 'white'; for (let i = 0; i < n; i++) { const a = at(i, F.roofIn, ROOF_IN + 1.25), b = at(i + 1, F.roofIn, ROOF_IN + 1.25), m = Math.max(1, Math.round(a.distanceTo(b) / 3.4)); for (let k = 0; k < m; k++) { const p = a.clone().lerp(b, (k + 0.5) / m); kit.box(p.x, p.z, p.y - 0.2, p.y + 0.35, 0.3, 0.3, [false, true]); } }
  }
  // ── the street side ────────────────────────────────────────────────
  for (let i = 0; i < n; i++) {
    const [p, q] = [spot(ring[i], F.wall), spot(ring[i + 1], F.wall)], { f, half } = sideOf(kit, p, q);
    if (detail === 2) { kit.material = 'glass'; f.panel(-half, half, street, LEDGE, 0); continue; }
    kit.material = 'limeSmoke'; f.panel(-half, half, street, 2.9, 0);
    const low = Math.max(ground(f.at(-half, 0, 1).x, f.at(-half, 0, 1).z), ground(f.at(0, 0, 1).x, f.at(0, 0, 1).z), ground(f.at(half, 0, 1).x, f.at(half, 0, 1).z));
    if (low < -0.6) { glazed(f, -half + 0.5, half - 0.5, low + 0.15, 1.4, { pane: [2.4, 2], back: -0.05, frame: 'lead' }, detail); if (i % 2 === 0) { const o = f.at(0, 0, 1); glassDoor(f, 0, 1.2, ground(o.x, o.z), 2.5, 0.12, detail); } }
    kit.material = 'lead'; f.panel(-half, half, 1.5, 2.85, 0.08);
    glazed(f, -half, half, 2.9, SILL, { pane: [2.4, 1.6], frame: 'lead' }, detail);
    // over it the glass is set back behind pairs of slanting posts, under the lower brow
    const g = facade(kit, f.at(0, 0, -1.8).x, f.at(0, 0, -1.8).z, f.out.x, f.out.z); glazed(g, -half, half, SILL, LEDGE - 0.4, { pane: [2.4, 1.5], frame: 'lead' }, detail);
    kit.material = 'ironWhite'; f.kit.quad(f.at(-half, SILL, 0), f.at(half, SILL, 0), f.at(half, SILL, -1.8), f.at(-half, SILL, -1.8), UP);
    if (!detail) for (const u of [-half * 0.45, half * 0.45]) for (const s of [-1, 1]) bar(kit, f.at(u + s * 0.25, SILL, -0.5), f.at(u + s * 0.75, LEDGE - 0.4, -0.2), 0.17, 6);
    // the upper storey, farther back
    const h = sideOf(kit, spot(ring[i], F.upper), spot(ring[i + 1], F.upper)); glazed(h.f, -h.half, h.half, LEDGE, BROW - 0.4, { pane: [2.4, 2], frame: 'lead' }, detail);
  }
  const heel = detail === 2 ? F.back : 0.67;
  piece(F.upper, LEDGE, detail === 2 ? F.wall : 1, LEDGE, 'limeGrey', 'up'); piece(heel, BROW, detail === 2 ? F.upper : F.brow, BROW, 'limeGrey', 'up');
  const inset = (i: number, y: number) => at(i, F.wall, y).add(v3(i ? 1.8 : -1.8, 0, 0));
  if (detail < 2) {
    const y = LEDGE - 0.4, inner = (i: number) => i === 0 || i === n ? inset(i, y) : at(i, 0.94, y);
    piece(1, y, 1, LEDGE, 'ironWhite', 'out');
    for (let i = 0; i < n; i++) kit.quad(inner(i), inner(i + 1), at(i + 1, 1, y), at(i, 1, y), v3(0, -1, 0));
    piece(F.brow, BROW - 0.4, F.brow, BROW, 'ironWhite', 'out'); piece(F.upper, BROW - 0.4, F.brow, BROW - 0.4, 'ironWhite', 'down');
  }
  else piece(F.upper, LEDGE, F.upper, BROW, 'glass', 'out');
  // the truss that carries the roof
  if (detail < 2) {
    kit.material = 'lead'; const m = detail ? 1 : 2; for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { const t = (k + 0.5) / m, on = (f: number, y: number, s: number) => at(i, f, y).lerp(at(i + 1, f, y), Math.min(1, Math.max(0, s))); bar(kit, on(0.83, BROW, t), on(F.roofOut - 0.02, ROOF_OUT - 0.7, t - 0.5 / m), 0.16, 4); bar(kit, on(0.83, BROW, t), on(F.roofOut - 0.02, ROOF_OUT - 0.7, t + 0.5 / m), 0.16, 4); }
  }
  // ── the two ends to the north ────────────────────────────────────────
  // near by the wall follows the rows, or one looks in under each of them
  const rise = (f0: number, y0: number, f1: number, y1: number): P2[] => detail ? [] : Array.from({ length: 8 }, (_, k): P2[] => { const y = y0 + (y1 - y0) * (k + 1) / 8; return [[f0 + (f1 - f0) * k / 8, y], ...(k < 7 ? [[f0 + (f1 - f0) * (k + 1) / 8, y] as P2] : [])]; }).flat();
  for (const i of [0, n]) {
    const line: P2[] = [[F.low0, street], [F.low0, LOW0], ...rise(F.low0, LOW0, F.low1, LOW1), [F.low1, LOW1], [F.low1, UP0], ...rise(F.low1, UP0, F.up1, UP1), [F.up1, UP1], [F.back, UP1]];
    if (detail < 2) line.push([F.back, UP1 - 0.8]);
    if (!detail) for (let k = 2; k >= 0; k--) {
      const f = heel + (F.back - heel) * k / 3, dy = (UP1 - 0.8 - BROW) / 3;
      line.push([f, BROW + dy * (k + 1)], [f, BROW + dy * k]);
    }
    if (detail) line.push([heel, BROW]);
    // At the cut the brows turn towards the street. Follow their actual ends,
    // including the glass recessed parallel to the street, not along the cut.
    const rim = line.map(([f, y]) => at(i, f, y));
    if (detail === 2) rim.push(at(i, F.upper, BROW), at(i, F.upper, LEDGE), at(i, F.wall, LEDGE));
    else {
      rim.push(at(i, F.brow, BROW), at(i, F.brow, BROW - 0.4), at(i, F.upper, BROW - 0.4),
        at(i, F.upper, LEDGE), at(i, 1, LEDGE), at(i, 1, LEDGE - 0.4), inset(i, LEDGE - 0.4), inset(i, SILL), at(i, F.wall, SILL));
    }
    rim.push(at(i, F.wall, street));
    kit.material = 'limeSmoke';
    const flat = rim.map(p => new THREE.Vector2(p.x, p.y));
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(flat, [])) kit.tri(rim[a], rim[b], rim[c], v3(0, 0, 1));
    kit.material = 'ironWhite'; kit.quad(at(i, F.roofOut, ROOF_OUT - 0.7), at(i, F.roofOut, ROOF_OUT), at(i, F.roofIn, ROOF_IN), at(i, F.roofIn, ROOF_IN - 0.7), v3(0, 0, 1));
    if (detail < 2) { kit.material = 'lead'; for (const f of [0.42, 0.62]) bar(kit, at(i, f, UP0 + (UP1 - UP0) * (f - F.low1) / (F.up1 - F.low1)).setZ(at(i, 0, 0).z - 0.6), at(i, f - 0.02, ROOF_OUT - 0.8 + (ROOF_IN - ROOF_OUT) * (F.roofOut - f) / (F.roofOut - F.roofIn)).setZ(at(i, 0, 0).z - 0.6), 0.3, 6); }
  }
  // ── the round towers with the stairs ─────────────────────────────────
  for (const [x, z] of TOWERS) {
    const [cx, cz] = own(x, z), m = [16, 8, 5][detail], r = 3.1, circle = (y: number, R = r) => Array.from({ length: m }, (_, i) => v3(cx + Math.cos(i / m * Math.PI * 2) * R, y, cz + Math.sin(i / m * Math.PI * 2) * R));
    kit.material = 'lead'; kit.loft(circle(street), circle(TOWER), [false, true]);
    if (!detail) for (const y of [2.7, 5.5, 8.3, 11.1]) { kit.material = 'iron'; kit.loft(circle(y - 0.05, r + 0.03), circle(y + 0.05, r + 0.03)); }
  }
  northStand(kit, detail, street);
  // what joins the stands to the Alma centre: on the west a low block and a higher one, a stair up from the street before them; on the east a yard with a wall; the walk goes on
  const flat = (ring: readonly P2[], y: number, matter: string) => { kit.material = matter; sheet(kit, wound(ring.map(([x, z]) => own(x, z))), y); }, block = (ring: readonly P2[], top: number, parapet: number) => mass(kit, { ring: ring.map(([x, z]) => own(x, z)), foot: street, top, wall: 'limeSmoke', roof: 'limeAsh', trim: 'limeDark', parapet }, detail);
  block([[1443.6, 573], [1454.3, 573], [1454.3, 578], [1443.6, 578]], 2.9, 0); block([[1454.3, 573], [1467, 573], [1467, 578], [1454.3, 578]], 10.3, 0.1); block([[1606.5, 571.5], [1623, 571.5], [1623, 577.8], [1609, 577.8]], 14.7, 1.4);
  flat([[1464, 567], [1468, 566.6], [1470.5, 562.5], [1478, 570], [1477, 578], [1467, 578], [1467, 573], [1464, 573]], WALK - 0.05, 'limeAsh'); flat([[1600.5, 560], [1604.8, 566], [1606.5, 571.5], [1609, 577.8], [1588, 577.8], [1590, 569]], WALK - 0.05, 'limeAsh');
  if (detail < 2) {
    const m = detail ? 6 : 20; for (let k = 0; k < m; k++) { const [bx, bz] = own(1451 + 13 * k / m, 567.3), [ax, az] = own(1464, 573); kit.material = 'limeAsh'; kit.box((ax + bx) / 2, (az + bz) / 2, k ? 0.1 + (WALK - 0.15) * k / m : street, 0.1 + (WALK - 0.15) * (k + 1) / m, (bx - ax) / 2, (bz - az) / 2, [false, true]); }
  }
  // the tall screen round the machines, between the yard and the hall of glass
  { const p = own(1618.5, 568.6); kit.material = 'lead'; kit.box(p[0], p[1], street, 20.8, 10, 2.9, [false, true]); }
  // the glass block in the middle of the south side, between its two towers
  mass(kit, { ring: [[1515, 770], [1547.5, 770], [1547.5, 783.6], [1531.3, 785.4], [1515, 783.6]].map(([x, z]) => own(x, z)), foot: street, top: 17.7, wall: 'glass', roof: 'limeGrey', parapet: 0, side: (f, half) => { glazed(f, -half, half, street, 17.7, { pane: [2.4, 1.6], frame: 'lead', rim: 0.2 }, detail); return true; } }, detail);

  /** ways up between the seats */
  function gangways() {
    kit.material = 'concrete'; const line = (i: number, f0: number, y0: number, f1: number, y1: number, rows: number) => { const a = at(i, f0, 0), b = at(i, f1, 0), side = b.clone().sub(a).normalize(), w = v3(-side.z, 0, side.x).multiplyScalar(0.6), dy = (y1 - y0) / rows; for (let k = 0; k < rows; k++) { const p = a.clone().lerp(b, k / rows).setY(y0 + dy * (k + 1) + 0.03), q = a.clone().lerp(b, (k + 1) / rows).setY(y0 + dy * (k + 1) + 0.03), c = p.clone().setY(p.y - dy); kit.quad(p.clone().add(w), p.clone().sub(w), q.clone().sub(w), q.clone().add(w), UP); const o = side.clone().multiplyScalar(-0.02); kit.quad(c.clone().add(w).add(o), c.clone().sub(w).add(o), p.clone().sub(w).add(o), p.clone().add(w).add(o), side.clone().negate()); } };
    for (let i = 1; i < n; i += 2) { line(i, F.low0, LOW0, F.low1, LOW1, 8); line(i, F.low1, UP0, F.up1, UP1, 8); }
  }
};

/** The open stand to the north: rows of seats up to a walk along the Alma centre, white tents over the upper ones. */
function northStand(kit: MeshKit, detail: Detail, foot: number) {
  const n = [20, 10, 5][detail], a0 = 27, a1 = 153, deg = (i: number) => a0 + (a1 - a0) * i / n, at = (i: number, f: number, y: number) => { const p = north(deg(i), f); return v3(p[0], y, p[1]); }, walk = WALK, top = 6.1, f1 = 0.62;
  const piece = (f0: number, y0: number, g: number, y1: number, matter: string, up: boolean) => { kit.material = matter; for (let i = 0; i < n; i++) { const a = at(i, f0, y0), b = at(i + 1, f0, y0), c = at(i + 1, g, y1), d = at(i, g, y1); kit.quad(a, b, c, d, up ? UP : at(i, 0, 0).sub(at(i, 1, 0))); } };
  piece(0.03, -0.8, 0.03, LOW0, 'concrete', false); piece(0, 0.02, 0.03, 0.02, 'concrete', true);
  const rows = detail ? 1 : 8; if (detail) piece(0.03, LOW0, f1, top, 'azulejo', true); else for (let k = 0; k < rows; k++) { const [u, v, y, w] = [0.03 + (f1 - 0.03) * k / rows, 0.03 + (f1 - 0.03) * (k + 1) / rows, LOW0 + (top - LOW0) * k / rows, LOW0 + (top - LOW0) * (k + 1) / rows]; piece(u, y, u, w, k % 3 === 1 ? 'orange' : 'azulejo', false); piece(u, w, v, w, 'limeSmoke', true); }
  piece(f1, top, f1, walk, 'concrete', false); piece(f1, walk, 1, walk, 'limeAsh', true);
  // the wall under the walk, towards the Alma centre
  kit.material = 'limeSmoke'; for (let i = 0; i < n; i++) kit.quad(at(i, 1, foot), at(i + 1, 1, foot), at(i + 1, 1, walk), at(i, 1, walk), at(i, 1, 0).sub(at(i, 0, 0)));
  // its two ends stand on the ground
  for (const i of [0, n]) {
    const out = v3(i ? -1 : 1, 0, -0.4);
    for (let k = 0; k < rows; k++) {
      const u = 0.03 + (f1 - 0.03) * k / rows, v = 0.03 + (f1 - 0.03) * (k + 1) / rows;
      const y = LOW0 + (top - LOW0) * (k + 1) / rows;
      kit.quad(at(i, u, foot), at(i, u, detail ? LOW0 : y), at(i, v, y), at(i, v, foot), out);
    }
    kit.quad(at(i, f1, foot), at(i, f1, walk), at(i, 1, walk), at(i, 1, foot), out);
  }
  // ten tents, each drawn down to a point in its middle; a cabin between the two rows of five. Measured about the middle of the Alma centre's arc
  const q = (d: number, r: number, y: number) => { const a = d * Math.PI / 180, p = own(1536 - Math.cos(a) * r, 613.7 - Math.sin(a) * r); return v3(p[0], y, p[1]); };
  for (const from of [48, 97]) for (let k = 0; k < 5; k++) {
    const [d0, d1] = [from + k * 7 + 0.1, from + k * 7 + 6.9], c = [q(d0, 64, 13), q(d1, 64, 13), q(d1, 78, 13.1), q(d0, 78, 13.1)], tip = q((d0 + d1) / 2, 71.5, 11.2);
    kit.material = 'ironWhite'; for (let j = 0; j < 4; j++) { const [a, b] = [c[j], c[(j + 1) % 4]]; kit.tri(a, b, tip, UP); if (!detail) kit.tri(a.clone().setY(a.y - 0.05), b.clone().setY(b.y - 0.05), tip.clone().setY(tip.y - 0.05), v3(0, -1, 0)); }
    if (!detail) { kit.material = 'lead'; bar(kit, c[0].clone().setY(2.6), c[0], 0.09, 5); bar(kit, c[3].clone().setY(walk - 0.1), c[3], 0.09, 5); if (k === 4) { bar(kit, c[1].clone().setY(2.6), c[1], 0.09, 5); bar(kit, c[2].clone().setY(walk - 0.1), c[2], 0.09, 5); } }
  }
  if (detail < 2) for (const [x0, x1, top] of [[1531, 1542, 13.5], [1528.4, 1531, 10.1], [1542, 1544.6, 10.1]]) { const [bx, bz] = own(x0, 534.6), [ax, az] = own(x1, 543.6); kit.material = 'limeSmoke'; kit.box((ax + bx) / 2, (az + bz) / 2, 5, top, (bx - ax) / 2, (bz - az) / 2, [false, true]); if (top > 12 && !detail) glazed(facade(kit, (ax + bx) / 2, az - 0.02, 0, -1), -5, 5, 8.6, 12.4, { pane: [1.6, 2], frame: 'lead', back: -0.04 }, detail); }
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
