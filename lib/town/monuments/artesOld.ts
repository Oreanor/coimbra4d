import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Builder } from '../build.ts';
import { oldColumns } from './artesPlan.ts';
import { courtFaces, crossOn, facade, finial, footOf, ledge, portal, ringRoof, shaped, v3, wing, type Box, type Detail, type Facade, type Ground, type Skin } from './modernParts.ts';

/*
 * The College of Arts before the hospitals rebuilt it, off the survey of 1868 (A. A. da Costa Simões, Hospitaes da Universidade de Coimbra, 1869, plates 5 to 9,
 * 1:500): every window stands on its axis of the four outer fronts and the four of the court. The lengths of the plates are stretched by up to 2 % to the walls
 * of today; heights are taken from the floor of the court and agree from plate to plate within 0.5 m.
 *   LATE: on the plan of 1853 and not on Elsden's of 1773: the rooms over the northern gallery, the chapel by the south-east corner.
 *   Before it the small upper windows of the west front are drawn down to the dotted sills of the plate, as older openings of the same size as on the south: a guess.
 * Everything: sites/coimbra-timeline/dossiers/artes-hospital.md
 */
const SKIN: Skin = { wall: 'white', trim: 'stone', roof: 'tile' }, UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
export const LATE = 1853;
/** The grammar school in the building, whose own door is on the plates of 1868. */
const LYCEUM = 1836;
const E = 9.6, RIDGE = 4.25, D = 12.6, G = 4.1;

/** An opening: its axis, sill, top, half its width; `o`: h a moulding over it, d a door, b a balcony. */
type Hole = { u: number; y: number; t: number; w: number; o?: string };
type Band = { to: number; holes: Hole[] };
const row = (us: readonly number[], y: number, t: number, w: number, o?: string): Hole[] => us.map((u) => ({ u, y, t, w, o }));
/** Axes off a plate: pixels from its left corner to its right one, onto a wall so long. */
const axes = (left: number, right: number, length: number, px: readonly number[]) => px.map((p) => (p - left) / (right - left) * length - length / 2);

function wallOf(f: Facade, half: number, foot: number, bands: readonly Band[], land: Ground, detail: Detail) {
  const { kit, panel } = f, IN = 0.26;
  let y = foot;
  for (const { to, holes: all } of bands) {
    const holes = all.filter((h) => { const p = f.at(h.u, 0, 0.5); return land(p.x, p.z) < h.t - 0.7; }).sort((a, b) => a.u - b.u);
    kit.material = 'white';
    if (detail) panel(-half, half, y, to, 0);
    else {
      let from = -half;
      for (const h of holes) { const [a, b] = [h.u - h.w, h.u + h.w]; panel(from, a, y, to, 0); panel(a, b, y, h.y, 0); panel(a, b, h.t, to, 0); from = b; }
      panel(from, half, y, to, 0);
    }
    y = to;
    if (detail === 2) { for (const [i, h] of holes.entries()) if (i % 6 === 1) { kit.material = h.o === 'd' ? 'door' : 'glass'; panel(h.u - h.w, h.u + h.w, h.y, h.t, 0.1); } continue; }
    const side = f.at(1, 0, 0).sub(f.at(0, 0, 0)), back = side.clone().negate();
    for (const h of holes) {
      const [a, b] = [h.u - h.w, h.u + h.w], q = 0.17, pane = h.o === 'd' ? 'door' : 'glass';
      kit.material = 'stone';
      if (detail) { panel(a - q, b + q, h.y - q, h.t + q, 0.05); kit.material = pane; panel(a, b, h.y, h.t, 0.1); continue; }
      kit.quad(f.at(a, h.y, 0), f.at(a, h.t, 0), f.at(a, h.t, -IN), f.at(a, h.y, -IN), side); kit.quad(f.at(b, h.y, 0), f.at(b, h.t, 0), f.at(b, h.t, -IN), f.at(b, h.y, -IN), back);
      kit.quad(f.at(a, h.y, 0), f.at(b, h.y, 0), f.at(b, h.y, -IN), f.at(a, h.y, -IN), UP); kit.quad(f.at(a, h.t, 0), f.at(b, h.t, 0), f.at(b, h.t, -IN), f.at(a, h.t, -IN), DOWN);
      panel(a - q, a, h.y, h.t + q, 0.04); panel(b, b + q, h.y, h.t + q, 0.04); panel(a, b, h.t, h.t + q, 0.04); panel(a - q, b + q, h.y - q * 0.8, h.y, 0.04);
      if (h.o === 'h' || h.o === 'b') f.block(a - q - 0.12, b + q + 0.12, h.t + q + 0.08, h.t + q + 0.26, 0, 0.24);
      if (h.o === 'b') { f.block(a - 0.35, b + 0.35, h.y - 0.2, h.y, 0, 0.5); kit.material = 'iron'; f.block(a - 0.35, b + 0.35, h.y + 0.9, h.y + 0.95, 0.44, 0.49); for (let k = 0; k <= 8; k++) { const u = a - 0.33 + (b - a + 0.66) * k / 8; f.block(u - 0.015, u + 0.015, h.y, h.y + 0.9, 0.45, 0.48, false, false); } }
      kit.material = pane; panel(a, b, h.y, h.t, -IN);
      if (pane === 'door') continue;
      kit.material = 'white'; panel(h.u - 0.03, h.u + 0.03, h.y, h.t, -IN + 0.02);
      const n = Math.max(2, Math.round((h.t - h.y) / 0.8)); for (let k = 1; k < n; k++) { const t = h.y + (h.t - h.y) * k / n; panel(a, b, t - 0.025, t + 0.025, -IN + 0.02); }
    }
  }
}

/** A gable over the eaves with the little roof behind it, back to the ridge; `top`: what stands on it. */
function gable(f: Facade, u: number, half: number, detail: Detail, top: 'finial' | 'cross' | '', base = 11.5, apex = 13.95) {
  const { kit } = f;
  kit.material = 'white'; shaped(f, u, [[half, E - 0.3], [half, base], [0, apex]], -6, 0.1, true);
  kit.material = 'tile'; for (const s of [-1, 1]) kit.quad(f.at(u + s * (half + 0.15), base - 0.02, 0.16), f.at(u, apex + 0.07, 0.16), f.at(u, apex + 0.07, -6), f.at(u + s * (half + 0.15), base - 0.02, -6), f.at(s, 1, 0).sub(f.at(0, 0, 0)));
  if (detail === 2 || !top) return;
  kit.material = 'stone';
  for (const s of [-1, 1]) kit.beam(f.at(u + s * (half + 0.15), base + 0.05, 0.1), f.at(u, apex + 0.12, 0.1), 0.34, 0.28, UP);
  f.block(u - half - 0.2, u + half + 0.2, base - 0.22, base, 0.1, 0.3);
  const n = detail ? 8 : 14, disc = (r: number, d: number, m: string) => { kit.material = m; kit.fan(Array.from({ length: n }, (_, i) => f.at(u + Math.cos(i / n * Math.PI * 2) * r, base + 0.85 + Math.sin(i / n * Math.PI * 2) * r, d)), f.out); };
  disc(0.45, 0.14, 'stone'); disc(0.3, 0.17, 'dark');
  kit.material = 'stone';
  for (const s of [-1, 1]) { const p = f.at(u + s * (half + 0.05), 0, -0.1); finial(kit, p.x, p.z, base + 0.1, 1.15, detail); }
  if (top === 'cross') crossOn(f, u, apex + 0.1, 1.1, -0.1, detail); else { const p = f.at(u, 0, -0.1); finial(kit, p.x, p.z, apex + 0.1, 1.15, detail); }
}

/** A corner pier: a broad foot up to a metre under the floor, a moulded base, a shaft to the cornice. */
function pier(f: Facade, half: number, s: number, foot: number) {
  const at = (w: number, e: number, y0: number, y1: number, d: number) => f.block(s > 0 ? half - w : -half - e, s > 0 ? half + e : -half + w, y0, y1, 0, d);
  f.kit.material = 'stone'; at(1.6, 0.2, foot, -1, 0.2); at(1.45, 0.14, -1, 0.35, 0.14); at(1.55, 0.24, 0.35, 0.65, 0.24); at(1.3, 0.1, 0.65, E - 0.3, 0.1);
}

export function artesOld(kit: MeshKit, [w, d]: readonly number[], ground: Ground, detail: Detail, year: number) {
  const X = w / 2, box: Box = [-X, -d, X, 0], foot = footOf(ground, box), late = year >= LATE, T = detail === 2, back: Box = [-X + D, -d + D, X - D, -D], inner: Box = [-X + D + G, -d + D + G, X - D - G, -D - G];
  const f = facade(kit, 0, 0, 0, 1), l = facade(kit, -X, -d / 2, -1, 0), r = facade(kit, X, -d / 2, 1, 0), b = facade(kit, 0, -d, 0, -1);
  // west: plate 8, top left
  const W = axes(40, 1485, d, [104, 218, 339, 483, 637, 790, 927, 1068, 1196, 1273, 1408]), [wg, ws] = axes(40, 1485, d, [339, 1342]), corner = axes(40, 1485, d, [177])[0];
  const lowWest = W.slice(0, 7);
  wallOf(l, d / 2, foot, [
    { to: -3.6, holes: row(lowWest, -7, -3.78, 0.65) },
    { to: 0.5, holes: [...row(lowWest, -3.4, -0.95, 0.68), { u: W[7], y: -4.9, t: -2.1, w: 0.75, o: 'd' }, { u: W[8], y: -3.5, t: -2.1, w: 0.62 }, { u: W[9], y: -4.9, t: -2.1, w: 0.68, o: 'd' }] },
    { to: 5.6, holes: row(W, 1.45, 4.4, 0.7, 'h') },
    { to: E, holes: [{ u: corner, y: 6.75, t: 8.1, w: 0.45 }, ...row([wg, ws], 6.5, 9.1, 0.7), ...row([...W.slice(3, 10), W[10]], late ? 7.72 : 6.3, 9.15, 0.52)] },
  ], ground, detail);
  // south: plate 9, below
  const S = axes(157, 1707, w, [254, 357, 480, 555, 641, 713, 817, 1066, 1167, 1256, 1326, 1399, 1515, 1637]), [s0, s1, s2, door] = axes(157, 1707, w, [268, 936, 1577, 369]), school = year >= LYCEUM;
  wallOf(f, X, foot, [
    { to: 5.6, holes: row(S.filter((_, i) => i !== 1 || !school), 1.45, 4.4, 0.66, 'h') },
    { to: E, holes: [...row([s0, s1, s2], 6.4, 9.1, 0.72), ...row([door, ...S.slice(2)], 6.25, 9.1, 0.66)] },
  ], ground, detail);
  // north: plate 9, top left; its left end is the east
  const N = axes(375, 1912, w, [447, 577, 715, 840, 963, 1088, 1198, 1311, 1445, 1558, 1686, 1810]), [c0, c1, c2] = axes(375, 1912, w, [1384, 1527, 1622]), pick = (...i: number[]) => i.map((k) => N[k]);
  wallOf(b, X, foot, [
    { to: -3.9, holes: [...row(pick(0, 1, 2, 3, 4, 7, 8, 10), -8.2, -4.95, 0.68, 'd'), ...row([...pick(5, 6), c0, c1], -6.3, -4.95, 0.5)] },
    { to: -0.3, holes: row([...pick(3, 4, 5, 6, 7, 10), c2], -3.2, -1.5, 0.55) },
    { to: 5.6, holes: [...row(pick(1, 2, 3, 4, 5, 6, 7), 0.1, 4.6, 0.62), ...row(pick(0, 8, 9, 10, 11), 2.45, 4.6, 0.62)] },
    { to: E, holes: row(N, 7.65, 9.15, 0.5) },
  ], ground, detail);
  // east: plate 8, below; what the chapel's block hides there is filled from the plan of the same year, plate 6
  const R = (...px: number[]) => axes(37, 1473, d, px), [eg] = R(1162);
  wallOf(r, d / 2, foot, [
    { to: -0.3, holes: [{ u: eg, y: -4.9, t: -0.9, w: 0.5, o: 'd' }] },
    { to: 4.58, holes: [{ u: -d / 2 + 9.4, y: 1.45, t: 4.4, w: 0.66 }, ...row(R(579, 946, 1066), 1.75, 3.8, 0.55), { u: R(715)[0], y: 0.05, t: 3.8, w: 0.58, o: 'd' }, { u: R(784)[0], y: 0.1, t: 3.8, w: 0.58 }, { u: eg, y: 0.1, t: 3.8, w: 0.55 }, { u: R(1333)[0], y: -0.1, t: 2.9, w: 0.55 }] },
    { to: E, holes: [{ u: R(245)[0], y: 7.1, t: 9, w: 0.55 }, { u: R(452)[0], y: 6, t: 8.4, w: 0.5 }, ...row(R(545, 614, 977, 1026, 1100, 1162), 5.95, 8.3, 0.5), ...row(R(717, 785, 893), 6.45, 8.2, 0.58, late ? 'b' : undefined), { u: R(1333)[0], y: 4.78, t: 7, w: 0.55 }] },
  ], ground, detail);
  // piers, the band on top of the cellars, the cornice broken at the gables, the obelisks on the two corners by the square
  if (!T) {
    for (const [g, half] of [[f, X], [b, X], [l, d / 2], [r, d / 2]] as const) for (const s of [-1, 1]) pier(g, half, s, foot);
    kit.material = 'stone'; for (const [g, half] of [[b, X], [r, d / 2]] as const) ledge(g, -half, half, -0.35, -0.05, 0.12, detail);
    for (const [g, half, cut] of [[f, X, [s0, s1, s2]], [b, X, []], [l, d / 2, [wg, ws]], [r, d / 2, []]] as const) { let a = -half; for (const c of cut) { ledge(g, a, c - 2.55, E - 0.3, E, 0.3, detail); a = c + 2.55; } ledge(g, a, half, E - 0.3, E, 0.3, detail); }
    for (const s of [-1, 1]) finial(kit, s * (X - 0.5), -0.5, E, 3.4, detail);
  }
  gable(f, s0, 2.5, detail, 'finial'); gable(f, s1, 2.5, detail, 'cross'); gable(f, s2, 2.5, detail, 'finial'); gable(l, wg, 2.55, detail, 'finial'); gable(l, ws, 2.55, detail, 'finial'); gable(r, eg, 2.45, detail, 'finial', E + 0.05, 11.9);
  ringRoof(kit, box, back, E, RIDGE, SKIN, detail);
  // the door of the grammar school on its landing, a flight to the west of it and a slope to the east
  if (school && !T) {
    const u = S[1], [u0, u1] = axes(157, 1707, w, [213, 605]); portal(f, { u, half: 0.9, top: 3, beam: 3.6, y0: 0.6, gable: 'peak', columns: 0, out: 0.3 }, 'stone', detail);
    const land = (x: number) => ground(x, 1.2), n = [16, 5, 1][detail], low = Math.min(land(u0) - 0.1, 0.4), end = Math.min(land(u1), 0.5);
    kit.material = 'stone'; f.block(u - 1.5, u + 1.5, foot, 0.6, 0, 2.3);
    for (let k = 0; k < n; k++) f.block(u0 + (u - 1.5 - u0) * k / n, u0 + (u - 1.5 - u0) * (k + 1) / n, foot, low + (0.6 - low) * (k + 1) / (n + 1), 0, 2.3);
    kit.material = 'paving'; kit.quad(f.at(u + 1.5, 0.6, 0), f.at(u1, end, 0), f.at(u1, end, 2.3), f.at(u + 1.5, 0.6, 2.3), UP);
    kit.material = 'stone'; kit.quad(f.at(u + 1.5, foot, 2.3), f.at(u1, foot, 2.3), f.at(u1, end, 2.3), f.at(u + 1.5, 0.6, 2.3), f.out);
  }
  court(kit, back, inner, detail, late);
}

/** The court: its four walls, the gallery on single columns, the lean-to roof over it. The faces in the order of courtFaces: north, east, south, west. */
function court(kit: MeshKit, back: Box, inner: Box, detail: Detail, late: boolean) {
  const T = detail === 2, sides = courtFaces(kit, inner), walls = courtFaces(kit, back), level: Ground = () => 0;
  // plate 9, right; plate 8, right: each from the middle of its row of columns, pixels to the metre at the length of today
  const P = (mid: number, px: number, list: readonly number[]) => list.map((p) => (p - mid) / px);
  const north = P(868, 21.9, [342, 422, 498, 557, 634, 696, 789, 868, 966, 1058, 1110, 1184, 1245, 1340, 1396]);
  const east = P(877, 21.56, [509, 588, 637, 733, 831, 1028, 1107, 1189, 1266, 1330]), south = P(868, 21.9, [352, 439, 543, 651, 753, 1001, 1129, 1215, 1300, 1383]), west = P(905, 20.2, [470, 547, 635, 716, 796, 889, 1030, 1101, 1181, 1260]);
  const upper = [north, east, south, west], doors = [P(868, 21.9, [455, 610, 1007, 1150, 1290]), P(877, 21.56, [447, 688, 1197]), P(868, 21.9, [565, 703, 995, 1258]), P(905, 20.2, [484, 563, 611, 732, 880, 1025, 1175, 1312])];
  const gate = [0, null, 0, null];
  for (const [i, { f, half }] of walls.entries()) {
    const over = i === 0 && late;
    // the gate to the square is cut out by the walk's own plan
    const low: Hole[] = [...row(doors[i], 0.14, 2.75, 0.62, 'd'), ...(gate[i] === null ? [] : [{ u: 0, y: 0.14, t: i ? 3.26 : 3.2, w: i ? 1.22 : 0.8, o: 'd' }])];
    wallOf(f, half, -1, T ? [{ to: E, holes: [] }] : [{ to: 5.5, holes: low }, { to: E, holes: over ? [] : row(upper[i], 7.7, 9.1, 0.47) }], level, detail);
    if (!T && !over) { kit.material = 'stone'; ledge(f, -half, half, E - 0.25, E, 0.18, detail, false); }
  }
  if (!T) { gable(walls[2].f, 0, 2.4, detail, '', 11.55); gable(walls[1].f, P(877, 21.56, [933])[0], 2.2, detail, '', 11, 12.75);
  gable(walls[3].f, P(905, 20.2, [1343])[0], 2.7, detail, '', 11.5); gable(walls[1].f, P(877, 21.56, [415])[0], 2.35, detail, '', 11, 12.75); }
  kit.material = 'paving'; { const [a, t, c, e] = inner; kit.quad(v3(a, 0.04, t), v3(c, 0.04, t), v3(c, 0.04, e), v3(a, 0.04, e), UP); }
  for (const [i, { f, half }] of sides.entries()) {
    const over = i === 0 && late, q = (u: number, y: number, out: number) => f.at(u, y, out), h1 = half + G;
    kit.material = 'paving'; kit.quad(q(-half, 0.14, 0), q(half, 0.14, 0), q(h1, 0.14, -G), q(-h1, 0.14, -G), UP); f.panel(-half, half, -1, 0.14, 0);
    kit.material = 'stone'; if (T) f.panel(-half, half, 4.5, 4.9, 0.02); else f.block(-half - 0.2, half + 0.2, 4.55, 4.9, -0.5, 0.02);
    if (over) {
      // the rooms over it, their front on the columns, and a shed roof up to the eaves behind
      kit.material = 'white'; wallOf(f, h1, 4.9, [{ to: 8.5, holes: [...row(north.slice(1, -1).filter((_, k) => k !== 8), 5.75, 7.6, 0.33), { u: north[9], y: 5, t: 8.3, w: 0.36 }, ...row([north[0], north[14]], 7.1, 8.3, 0.28)] }], level, detail);
      kit.material = 'tile'; kit.quad(q(-h1, 8.45, 0.35), q(h1, 8.45, 0.35), q(h1, 9.62, -G + 0.45), q(-h1, 9.62, -G + 0.45), UP.clone().add(f.out));
      kit.material = 'timber'; kit.quad(q(-h1, 4.88, 0), q(h1, 4.88, 0), q(h1, 4.88, -G), q(-h1, 4.88, -G), DOWN);
      if (!T) { kit.quad(q(-h1, 8.43, 0), q(h1, 8.43, 0), q(h1, 8.43, 0.35), q(-h1, 8.43, 0.35), DOWN); }
    } else {
      kit.material = 'tile'; kit.quad(q(-half + 0.4, 4.9, 0.4), q(half - 0.4, 4.9, 0.4), q(h1, 6.5, -G), q(-h1, 6.5, -G), UP.clone().add(f.out));
      if (!T) { kit.material = 'timber'; kit.quad(q(-half + 0.4, 4.82, 0.4), q(half - 0.4, 4.82, 0.4), q(h1, 6.4, -G), q(-h1, 6.4, -G), DOWN); }
    }
    if (T) continue;
    kit.material = 'stone';
    for (const u of oldColumns(half, i % 2 === 0)) {
      if (i % 2 && Math.abs(u) > half) continue; // the corner ones belong to both rows
      const p = f.at(u, 0, -0.25);
      if (detail) { kit.box(p.x, p.z, 0.1, 4.55, 0.24, 0.24, [false, false]); continue; }
      kit.box(p.x, p.z, 0.1, 0.85, 0.36, 0.36);
      turned(kit, p.x, p.z, [[0.25, 0.85], [0.2, 4.2], [0.33, 4.55]], 8);
    }
  }
}

/**
 * The block across the lane from the south-east corner. Before LATE the low one on Elsden's plan, its look a guess; after it the terrace over the cisterns, the
 * chapel on it, which reaches over the lane to the college, and the shed with the kitchen's chimney: plates 6, 7 and 8.
 * Its own frame is the college's.
 */
export const artesBlock: Builder = (kit, it, ground, detail, year) => {
  const [cx, cz] = [Number(it.look?.x), Number(it.look?.z)], land: Ground = (x, z) => ground(x, z), low = (x: number, z: number): [number, number] => [x - cx, z - cz];
  const at = ([a, t, c, e]: Box): Box => { const [p, q] = low(a, t), [s, u] = low(c, e); return [p, q, s, u]; };
  if (year < LATE) { wing(kit, { box: at([41.2, -19.2, 50.3, -3.8]), eaves: 4, rise: 2.2, skin: SKIN, rows: [{ y: 1.2, t: 2.6, w: 0.45, frame: 0.15, bars: [2, 2] }], step: 4.6, cellar: false }, land, detail); return; }
  const deck = 5.4, body: Box = [41.5, -18.6, 53, -1.2], over: Box = [37.9, -18.6, 41.5, -1.2];
  wing(kit, { box: at(body), eaves: deck, rise: 0, roof: 'flat', parapet: 0.9, skin: { ...SKIN, roof: 'paving' }, rows: [], cellar: false }, land, detail);
  const [a, t, c, e] = at(over);
  kit.material = 'paving'; kit.quad(v3(a, deck + 0.02, t), v3(c, deck + 0.02, t), v3(c, deck + 0.02, e), v3(a, deck + 0.02, e), UP);
  kit.material = 'white'; kit.quad(v3(a, 4.3, t), v3(c, 4.3, t), v3(c, 4.3, e), v3(a, 4.3, e), DOWN);
  for (const [z, s] of [[t, -1], [e, 1]]) { const g = facade(kit, (a + c) / 2, z, 0, s), h = (c - a) / 2; kit.material = 'white'; g.panel(-h, h, 4.3, deck + 0.9, 0); kit.quad(g.at(-h, deck, -0.25), g.at(h, deck, -0.25), g.at(h, deck + 0.9, -0.25), g.at(-h, deck + 0.9, -0.25), v3(0, 0, -s)); kit.quad(g.at(-h, deck + 0.9, 0), g.at(h, deck + 0.9, 0), g.at(h, deck + 0.9, -0.25), g.at(-h, deck + 0.9, -0.25), UP); }
  // the chapel: two windows a side by the plan, their heights a guess
  const nave = at([37.9, -18.6, 51.2, -11.5]), panes = [{ y: 9, t: 11.3, w: 0.6, frame: 0.2, bars: [2, 3] as const, deep: false }];
  wing(kit, { box: nave, eaves: 13.6, rise: 3.5, roof: 'gable', along: 'x', skin: SKIN, faces: { f: panes, b: panes, l: [], r: [] }, step: 6.2, foot: deck - 0.1, hide: '', over: 0.3 }, land, detail);
  if (detail === 2) { kit.material = 'white'; kit.tri(v3(nave[0], 13.6, nave[1]), v3(nave[0], 13.6, nave[3]), v3(nave[0], 17.1, (nave[1] + nave[3]) / 2), v3(-1, 0, 0)); }
  if (detail < 2) { kit.material = 'stone'; finial(kit, nave[2] - 0.2, (nave[1] + nave[3]) / 2, 17, 1.2, detail); }
  // the shed by the kitchen and its chimney
  const shed = at([37.9, -26.4, 43.6, -21.6]), foot = footOf(land, shed) - 0.3;
  const S = facade(kit, (shed[0] + shed[2]) / 2, shed[3], 0, 1), N = facade(kit, (shed[0] + shed[2]) / 2, shed[1], 0, -1), O = facade(kit, shed[2], (shed[1] + shed[3]) / 2, 1, 0), h = (shed[2] - shed[0]) / 2, y0 = 7.4, y1 = 4.5;
  kit.material = 'white'; kit.quad(S.at(-h, foot, 0), S.at(h, foot, 0), S.at(h, y1, 0), S.at(-h, y0, 0), S.out); kit.quad(N.at(-h, foot, 0), N.at(h, foot, 0), N.at(h, y0, 0), N.at(-h, y1, 0), N.out);
  wallOf(O, (shed[3] - shed[1]) / 2, foot, [{ to: y1, holes: [{ u: 0, y: 1, t: 3.3, w: 0.6 }] }], land, detail);
  kit.material = 'tile'; kit.quad(v3(shed[0], y0 + 0.05, shed[3] + 0.25), v3(shed[2] + 0.35, y1 - 0.15, shed[3] + 0.25), v3(shed[2] + 0.35, y1 - 0.15, shed[1] - 0.25), v3(shed[0], y0 + 0.05, shed[1] - 0.25), v3(0.5, 1, 0));
  const [px, pz] = low(39.2, -22.4); kit.material = 'white'; kit.box(px, pz, foot, 15.6, 1.3, 0.8);
  kit.material = 'stone'; kit.box(px, pz, 15.2, 16, 1.55, 1.05);
};
export const ARTES_OLD_KINDS: Record<string, Builder> = { artesBlock };
