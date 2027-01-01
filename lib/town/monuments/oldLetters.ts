import { bracket, capital, garlands, lamp, masses, wisdom } from './oldLettersRelief.ts';
import { DOWN, facade, swept, turned, UP, v3, type Facade, type MeshKit, type Plan } from './medievalKit.ts';
import { flat, hole, pierced, tiled, type Hole } from './medievalParts.ts';
import { footOf, rail, type Detail, type Ground } from './modernParts.ts';
import type { Builder } from '../build.ts';

// The first Faculty of Letters, by Augusto da Silva Pinto: designed in 1911, built 1912-29 on the walls begun for a students' theatre; its walls went into the General Library after 1951.
//   KNOWN: the plan, the front and the roofs, off the drawings of 1934 by L. Vilas Boas (A Rua Larga de Coimbra, 2010; images/alta, alta-231, 232, 233), read to some 0.2 m; the east side, off the
//   survey of the works' commission at 1:100 (alta-49); the look of the front (alta-116), of the back (alta-342), of the lawns and the way before it (P154 in sites/architecture/photos, seen from the
//   University's tower: the same picture as gaps1-548).
//   KNOWN of the middle: its wall stands 0.25 m before the corner blocks and its piers 0.9 m, by the plan of 1934 (alta-233) and by two photographs with solved cameras (alta-116, coimbra-55), which agree to 0.1 m.
//   RESTORED: how high the floor lies over the street: the drawing has the street 0.5 m under the doors on the east and 1.9 m on the west; the back windows, off a slanting photograph.
//   GUESSED: the west side, drawn like the east one; the second lamp. The words round the arch over the middle and those on the back are not drawn. The carving is in oldLettersRelief.ts.
// Own frame: x = 0 the axis (+x is WEST, for the front looks north), z = 0 the front, y = 0 the sill of the doors.

const HALF = 23.2, MID = 11.2, CORNER = 14.75, BLOCK = -8.7, BACK = -37.5, SET = -0.5, BAND = 5.1, CORNICE = 12.3, HALL = 6.9;
/** The back corners: the plot narrows, on the west along the palace. */
const WEST = 20.3, EAST = -22.6;
const GARDEN = 10.7, TERRACE = 5, WIDE = 17.4;
/** Stairs up to the terrace: before the middle door and the two outer ones. */
const STAIRS = [[-12.95, 1.45], [0, 3.4], [12.95, 1.45]] as const;
const door = (u: number): Hole => hole(u, 2.6, 0, 4.3), square = (u: number, w: number, y0: number, top: number): Hole => hole(u, w, y0, top, 0);
const both = (us: readonly number[]) => [...us.map((u) => -u).reverse(), ...us];

/** White bars in an opening: `across` upright ones between its sides, one at the springing. */
function bars(f: Facade, o: Hole, across: number, d = -0.36) {
  f.kit.material = 'white';
  const top = o.spring;
  for (let i = 1; i <= across; i++) { const u = o.u - o.half + 2 * o.half * i / (across + 1); f.panel(u - 0.05, u + 0.05, o.y0, top, d); }
  f.panel(o.u - o.half, o.u + o.half, o.rise > 0 ? o.spring - 0.06 : (o.y0 + top) / 2 - 0.03, o.rise > 0 ? o.spring + 0.06 : (o.y0 + top) / 2 + 0.03, d);
  if (o.rise > 0) for (const a of [0.25, 0.5, 0.75]) { const s = Math.cos(a * Math.PI), h = Math.sin(a * Math.PI); f.kit.quad(f.at(o.u - 0.04, o.spring, d), f.at(o.u + 0.04, o.spring, d), f.at(o.u + s * o.half + 0.04, o.spring + h * o.rise, d), f.at(o.u + s * o.half - 0.04, o.spring + h * o.rise, d), f.out); }
}
/** A frame round a square opening, its face falling to the opening as a moulding does: the sides have sixty of them. */
function framed(f: Facade, o: Hole, w = 0.16, d = 0.08) {
  const { kit, at } = f, [a, b, y, t] = [o.u - o.half, o.u + o.half, o.y0, o.spring], along = at(1, 0, 0).sub(at(0, 0, 0)), back = along.clone().negate(); kit.material = 'stone';
  const inner = [[a, y], [b, y], [b, t], [a, t]] as const, outer = [[a - w, y - w], [b + w, y - w], [b + w, t + w], [a - w, t + w]] as const, sides = [DOWN, along, UP, back];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, [p, q, r, v] = [inner[i], inner[j], outer[j], outer[i]];
    kit.quad(at(...p, 0.01), at(...q, 0.01), at(...r, d), at(...v, d), f.out); kit.quad(at(...v, 0), at(...r, 0), at(...r, d), at(...v, d), sides[i]); }
}
/** The joints of the rusticated storey, broken by the openings. */
function joints(f: Facade, u0: number, u1: number, y0: number, y1: number, holes: readonly Hole[], d: number) {
  f.kit.material = 'stoneDark';
  for (let y = y0; y < y1 - 0.2; y += 0.58) {
    let a = u0;
    for (const o of holes) { const e = o.half + 0.42; if (y < o.spring + o.rise + 0.4 && o.u + e > u0 && o.u - e < u1) { if (o.u - e > a) f.panel(a, o.u - e, y, y + 0.045, d); a = Math.max(a, o.u + e); } }
    if (u1 > a) f.panel(a, u1, y, y + 0.045, d);
  }
}
/** Ledges along a face: [bottom, top, how far out]. */
const ledges = (f: Facade, u0: number, u1: number, list: readonly (readonly [number, number, number])[], d = 0) => { 
  f.kit.material = 'stone';
  for (const [a, b, projection] of list) {
    // At a shared course only the wider stone has an exposed edge.
    const top = !list.some(([base, , depth]) => base === b && depth >= projection);
    const bottom = !list.some(([, end, depth]) => end === a && depth >= projection);
    f.block(u0, u1, a, b, d, d + projection, top, bottom);
  }
};
/** The great beam under the attic: beam, frieze and cornice. */
const MAIN = [[10.9, 11.25, 0.16], [11.25, 11.85, 0.1], [11.85, CORNICE, 0.6]] as const;
const farBeam = [[10.9, CORNICE, 0.45]] as const;
/** A little gable on two sides over a window. */
function gablet(f: Facade, u: number, half: number, y: number, rise: number, d: number) {
  const { kit, at } = f; kit.material = 'stone';
  f.block(u - half, u + half, y, y + 0.18, 0, d); kit.tri(at(u - half, y + 0.18, d - 0.08), at(u + half, y + 0.18, d - 0.08), at(u, y + rise, d - 0.08), f.out);
  for (const s of [-1, 1]) kit.quad(at(u + s * half, y + 0.18, 0), at(u + s * half, y + 0.18, d), at(u, y + rise + 0.12, d), at(u, y + rise + 0.12, 0), v3(0, 1, 0).add(at(s, 0, 0)).sub(at(0, 0, 0)));
}
/** A parapet: piers at its ends, balusters between them. */
function parapet(f: Facade, u0: number, u1: number, y: number, top: number, end: number, detail: Detail) {
  if (detail) { const back = detail === 2 ? -0.05 : -0.35; f.kit.material = 'stone'; if (detail === 2) f.panel(u0, u1, y, top, 0); else f.block(u0, u1, y, top, back, 0, true, false); f.kit.quad(f.at(u0, y, back), f.at(u1, y, back), f.at(u1, top, back), f.at(u0, top, back), f.out.clone().negate()); return; }
  f.kit.material = 'stone'; for (const [a, b] of [[u0, u0 + end], [u1 - end, u1]]) { f.block(a, b, y, top, -0.45, 0); f.kit.quad(f.at(a, y, -0.45), f.at(b, y, -0.45), f.at(b, top, -0.45), f.at(a, top, -0.45), f.out.clone().negate()); }
  rail(f, u0 + end, u1 - end, y, top - y - 0.12, -0.22, 'stone', detail);
}

/** A corner block's face, on the front or on its side: three windows under a half-round one, three more in the attic. `out`: which end is the outer one (+1, −1; 0 on the sides, where nothing steps). */
function corner(f: Facade, half: number, foot: number, out: number, detail: Detail) {
  const { kit } = f, sills = out ? [5.6, 4.8, 4] : [4, 4, 4], three = [-1.35, 0, 1.35].map((u, i) => square(u, 1.02, out < 0 ? sills[2 - i] : sills[i], 7.45));
  const moon = hole(0, 3.6, 8.2, 10), attic = [-1.35, 0, 1.35].map((u) => square(u, 1, 13.2, 15.6));
  kit.material = 'white'; pierced(f, -half, half, foot, CORNICE, detail === 2 ? [[square(0, 3.6, 4.4, 7.45)], [moon]] : [three, [moon]], detail, { depth: 0.4, back: 'glass', reveal: 'stone' });
  kit.material = 'white'; pierced(f, -half, half, CORNICE, 16.4, detail === 2 ? [[square(0, 3.6, 13.2, 15.6)]] : [attic], detail, { depth: 0.4, back: 'glass', reveal: 'stone' });
  // the dressed foot; on the front it climbs with the stair behind it
  const side = (a: number, b: number): [number, number] => out < 0 ? [-b, -a] : [a, b], pieces: [number, number, number][] = out ? [[-half, -1.9, BAND], [-1.9, -0.68, 4.75], [-0.68, 0.68, 4.35], [0.68, 1.95, 3.6], [1.95, half, 2.95]] : [[-half, half, 3.4]];
  for (const [a, b, y] of pieces) { const [l, r] = side(a, b); kit.material = 'stone'; if (detail === 2) f.panel(l, r, foot, y, 0.06); else { f.block(l, r, foot, y - 0.22, 0, 0.1); f.block(l, r, y - 0.22, y, 0, 0.26); } if (!detail) joints(f, l, r, 0.1, y - 0.2, [], 0.105); }
  ledges(f, -half, half, detail === 2 ? farBeam : MAIN);
  parapet(f, -half, half, 16.8, 18.1, 1.05, detail);
  if (detail === 2) { kit.material = 'stone'; f.panel(-half, half, 16.3, 16.8, 0.3); return; }
  ledges(f, -half, half, [[7.6, 8.2, 0.14], [CORNICE, 12.9, 0.12], [16.05, 16.35, 0.12], [16.35, 16.8, 0.45]]);
  kit.material = 'stone'; f.surround(moon, 0.7, 0.16, detail ? 4 : 8, false);
  for (const s of [-1, 1]) {
    const a = s * (half - 0.45); f.block(a - 0.42, a + 0.42, 8.2, 10.9, 0, 0.16); f.block(a - 0.4, a + 0.4, 12.9, 16.05, 0, 0.14, false, false);
    f.block(s * 2.1 - 0.3, s * 2.1 + 0.3, out ? (s === out ? 3.6 : BAND) : 3.4, 7.6, 0, 0.14, false, false); f.block(s * 2.15 - 0.27, s * 2.15 + 0.27, 12.9, 15.7, 0, 0.18);
    // between the three windows a pillar
    const low = (out ? (s === out ? sills[2] : sills[1]) : 4) - 0.1; f.block(s * 0.68 - 0.15, s * 0.68 + 0.15, low, 7.6, 0, 0.1); f.block(s * 0.68 - 0.15, s * 0.68 + 0.15, 12.9, 15.75, 0, 0.1);
  }
  if (detail) return;
  for (const o of three) bars(f, o, 1); for (const o of attic) bars(f, o, 1); bars(f, moon, 5);
}

/** The bays between: one storey over a door, a window with a gable; over it a terrace, the attic stands back. */
function recess(kit: MeshKit, s: number, foot: number, detail: Detail) {
  const u = s * 12.975, half = (CORNER - MID) / 2, f = facade(kit, u, SET, 0, 1), o = door(0), w = square(0, 2.05, 6.1, 9.2);
  kit.material = 'stone'; pierced(f, -half, half, foot, BAND, [[o]], detail, { depth: 0.5, back: 'door', reveal: 'stoneOld' });
  kit.material = 'white'; pierced(f, -half, half, BAND, CORNICE, [[w]], detail, { depth: 0.4, back: 'glass', reveal: 'stone', trim: 'stone', w: 0.28 });
  ledges(f, -half, half, detail === 2 ? farBeam : [...MAIN, [BAND - 0.25, BAND, 0.2]]);
  const b = facade(kit, u, -4.5, 0, 1); kit.material = 'white'; pierced(b, -half, half, CORNICE, 16.9, detail === 2 ? [] : [[square(0, 1.1, 14, 15.6)]], detail, { depth: 0.3, back: 'glass', reveal: 'stone' });
  kit.material = 'paving'; flat(kit, [u - half, -4.5, u + half, SET], CORNICE); flat(kit, [u - half, BLOCK, u + half, -4.5], 16.9); kit.material = 'white'; facade(kit, u, BLOCK, 0, -1).panel(-half, half, 15.5, 16.9, 0);
  if (detail === 2) return;
  kit.material = 'stone'; f.surround(o, 0.42, 0.14, detail ? 4 : 8); gablet(f, 0, 1.55, 9.55, 1.15, 0.45);
  rail(f, -half, half, CORNICE, 0.95, 0.2, 'stone', detail); rail(f, -1.5, 1.5, BAND, 0.95, 0.16, 'stone', detail); rail(b, -half, half, 16.9, 0.9, -0.15, 'stone', 1);
  if (!detail) { joints(f, -half, half, 0.1, BAND - 0.3, [o], 0.012); bars(f, w, 2); kit.material = 'stone'; f.block(-0.2, 0.2, 4.15, BAND - 0.25, 0, 0.24); }
}

/** The wall of the middle and the piers in its centre, out from the line of the corner blocks. */
const WALL = 0.25, AHEAD = 0.65;
/** The centre: from its opening to the outer edge of its piers; the relief's sill and the crown of the arch over it. */
const IN = 2.64, OUT = 4.45, FLOOR = 13.1, SILL = 13.58, CROWN = 16.72;
/** The great beam of the middle runs a little higher than that of the corners: under it, its frieze, its cornice, its top. */
const BEAM = 10.75, FRIEZE = 11.45, LIP = 12.15, TOP = 12.58;
/** How far the arch falls from its crown. */
const fall = (u: number) => -0.35 * (u / IN) ** 2;
/** The slope of the gable: the upper edge of its cornice. */
const GABLE = 20.32, RUN = 4.88, slope = (u: number) => GABLE - 0.505 * Math.abs(u);

/** The centre of the front: two great piers from the ground to the gable, between them the door, the balcony, the window and the relief under its arch. */
function centre(kit: MeshKit, f: Facade, foot: number, detail: Detail) {
  const out = AHEAD, mid = (IN + OUT) / 2, half = (OUT - IN) / 2;
  const beam = (y0: number, y1: number, more: number, d: number, ends = true) => { for (const s of [-1, 1]) f.block(s * mid - half - more, s * mid + half + more, y0, y1, 0, d, ends, ends); };
  /** One step of the sloping cornice, between two depths under its upper edge: its face and its underside. It ends on the cornice of the piers. */
  const step = (high: number, low: number, d: number) => { const end = Math.min(RUN, (GABLE - low - 17.5) / 0.505);
    for (const s of [-1, 1]) {
      kit.quad(f.at(s * end, slope(end) - low, d), f.at(s * RUN, slope(RUN) - high, d), f.at(0, GABLE - high, d), f.at(0, GABLE - low, d), f.out); if (end < RUN) kit.tri(f.at(s * end, 17.5, d), f.at(s * RUN, 17.5, d), f.at(s * RUN, slope(RUN) - high, d), f.out); else kit.tri(f.at(s * RUN, slope(RUN) - low, d), f.at(s * RUN, slope(RUN) - high, d), f.at(0, GABLE - low, d), f.out);
      kit.quad(f.at(s * end, slope(end) - low, 0.45), f.at(s * end, slope(end) - low, d), f.at(0, GABLE - low, d), f.at(0, GABLE - low, 0.45), v3(-s * 0.5, -1, 0));
    } };
  kit.material = 'stone';
  if (detail === 2) {
    beam(foot, TOP, 0, out); beam(TOP, 17.5, 0, out - 0.1);
    kit.material = 'stoneOld'; f.panel(-IN, IN, TOP, CROWN, 0.03); kit.material = 'stone'; f.block(-IN, IN, CROWN, 17.9, 0, 0.5);
  } else {
    beam(foot, BAND - 0.25, 0, out); if (!detail) { beam(foot, 0.85, 0.1, out + 0.1); beam(BAND - 0.25, BAND, 0.08, out + 0.14); } beam(detail ? BAND - 0.25 : BAND, 5.66, 0, out + 0.03); beam(5.66, BEAM, -0.03, out - 0.25, false);
    beam(BEAM, FRIEZE, 0.03, out + 0.06); beam(FRIEZE, LIP, 0, out + 0.02, false); beam(LIP, TOP, 0.3, out + 0.5); beam(TOP, detail ? SILL : 13.38, 0.02, out + 0.06); if (!detail) beam(13.38, SILL, 0.1, out + 0.14); beam(SILL, CROWN, -0.05, out - 0.1, false); beam(CROWN, 17.1, 0, out + 0.03); beam(17.1, 17.5, 0.3, out + 0.36);
    for (const s of [-1, 1]) {
      f.block(s * 3.97 - 0.46, s * 3.97 + 0.46, 5.66, BEAM, 0.4, out); if (!detail) f.block(s * 3.97 - 0.53, s * 3.97 + 0.53, 5.66, 5.95, 0.4, out + 0.07); if (!detail) f.block(s * 3.97 - 0.55, s * 3.97 + 0.55, 10.4, BEAM, 0.4, out + 0.1);
      turned(kit, s * 3.05, WALL + 0.38, detail ? [[0.34, 5.66], [0.3, 10.3], [0.42, BEAM]] : [[0.42, 5.66], [0.42, 5.85], [0.33, 5.95], [0.29, 10.25], [0.4, 10.48], [0.42, BEAM]], detail ? 6 : 10);
      for (const u of [3.1, 3.92]) { f.block(s * u - 0.31, s * u + 0.31, SILL, detail ? CROWN : 16.16, out - 0.1, out, false, false); if (!detail) capital(f, s * u, 0.31, 16.16, CROWN, out); }
      // the sides of the recess: two narrow strips
      for (const [u, w] of detail ? [[2.23, 0.8]] as const : [[2.02, 0.38], [2.45, 0.38]] as const) { f.block(s * u - w / 2, s * u + w / 2, SILL, 16.42, 0, 0.2); f.block(s * u - w / 2 - 0.03, s * u + w / 2 + 0.03, FLOOR, SILL, 0, 0.26); if (!detail) f.block(s * u - w / 2 - 0.02, s * u + w / 2 + 0.02, 16.05, 16.3, 0, 0.26); }
      if (!detail) bracket(f, s * 1.98, 0.42, 3.05, BAND - 0.25, 0.68);
    }
    f.block(-IN, IN, TOP, FLOOR, 0, out - 0.02);
    f.block(-IN, IN, BAND - 0.25, BAND, 0, 0.84); if (!detail) rail(f, -2.5, 2.5, BAND, 0.95, 0.66, 'stone', 0); else { f.block(-2.5, 2.5, BAND, BAND + 0.95, 0.58, 0.74, true, false); kit.quad(f.at(-2.5, BAND, 0.58), f.at(2.5, BAND, 0.58), f.at(2.5, BAND + 0.95, 0.58), f.at(-2.5, BAND + 0.95, 0.58), f.out.clone().negate()); }
    kit.material = 'stoneOld'; f.panel(-IN - 0.06, IN + 0.06, FLOOR, 17.1, 0.02);
    // the arch: its section carried from side to side
    kit.material = 'stone'; const n = detail ? 5 : 10, ribs: readonly (readonly [y: number, d: number])[] = detail ? [[CROWN, 0.02], [CROWN, 0.5], [17.64, 0.5], [17.64, 0.7], [18.06, 0.7], [18.06, 0.45]] : [[CROWN, 0.02], [CROWN, 0.46], [16.9, 0.46], [16.9, 0.54], [17.06, 0.54], [17.06, 0.48], [17.64, 0.48], [17.64, 0.58], [17.86, 0.58], [17.86, 0.74], [18.06, 0.74], [18.06, 0.45]];
    for (let j = 0; j + 1 < ribs.length; j++) { const [[y0, d0], [y1, d1]] = [ribs[j], ribs[j + 1]], to = y1 > y0 ? f.out : d1 > d0 ? DOWN : UP;
      for (let i = 0; i < n; i++) { const a = -IN + 2 * IN * i / n, b = a + 2 * IN / n; kit.quad(f.at(a, y0 + fall(a), d0), f.at(b, y0 + fall(b), d0), f.at(b, y1 + fall(b), d1), f.at(a, y1 + fall(a), d1), to); } }
    for (const s of [-1, 1]) kit.quad(f.at(s * IN, 17.5, 0.4), f.at(s * IN, 17.5, 0.74), f.at(s * IN, 18.06 + fall(IN), 0.74), f.at(s * IN, 18.06 + fall(IN), 0.4), f.at(s, 0, 0).sub(f.at(0, 0, 0)));
  }
  // the gable over it
  kit.material = 'white'; const w = [-4.45, -IN, 0, IN, 4.45], low = (u: number) => Math.abs(u) > IN ? 17.5 : 18 + fall(u), cut = (u: number) => slope(u) - 0.55;
  for (let k = 0; k < 4; k++) { const n = detail === 0 && (k === 1 || k === 2) ? 5 : detail === 2 ? 1 : 2; for (let i = 0; i < n; i++) { const a = w[k] + (w[k + 1] - w[k]) * i / n, b = w[k] + (w[k + 1] - w[k]) * (i + 1) / n, e = 1e-6; kit.quad(f.at(a, low(a + e), 0.5), f.at(b, low(b - e), 0.5), f.at(b, Math.max(17.5, cut(b)), 0.5), f.at(a, Math.max(17.5, cut(a)), 0.5), f.out); } }
  kit.material = 'stone'; step(0, detail === 2 ? 0.5 : 0.24, 1.05); if (detail < 2) step(0.24, 0.6, 0.86);
  for (const s of [-1, 1]) { kit.quad(f.at(s * RUN, 17.5, -1.6), f.at(s * RUN, 17.5, 1.05), f.at(s * RUN, slope(RUN), 1.05), f.at(s * RUN, slope(RUN), -1.6), f.at(s, 0, 0).sub(f.at(0, 0, 0)));
    kit.quad(f.at(s * RUN, slope(RUN), 1.05), f.at(0, GABLE, 1.05), f.at(0, GABLE, -1.6), f.at(s * RUN, slope(RUN), -1.6), v3(s * 0.45, 1, 0)); if (detail < 2) kit.quad(f.at(s * (OUT + 0.25), 17.5, 0.45), f.at(s * RUN, 17.5, 0.45), f.at(s * RUN, 17.5, 1.05), f.at(s * (OUT + 0.25), 17.5, 1.05), DOWN); }
  kit.fan([f.at(-RUN, 17.5, -1.6), f.at(RUN, 17.5, -1.6), f.at(RUN, slope(RUN), -1.6), f.at(0, GABLE, -1.6), f.at(-RUN, slope(RUN), -1.6)], f.out.clone().negate());
  if (detail === 2) return;
  const own = facade(kit, 0, 0, 0, 1);
  if (detail) { masses(own); return; }
  joints(f, IN + 0.02, OUT - 0.02, 0.9, BAND - 0.3, [], out + 0.012); joints(f, -OUT + 0.02, -IN - 0.02, 0.9, BAND - 0.3, [], out + 0.012);
  wisdom(own); lamp(own);
}

function middle(kit: MeshKit, foot: number, detail: Detail) {
  const f = facade(kit, 0, WALL, 0, 1), doors = [-6.9, 0, 6.9].map(door), great = [-6.9, 0, 6.9].map((u) => hole(u, 3.2, 6.1, 9.8)), attic = [5.43, 6.87, 8.31].map((u) => square(u, 1.08, 13.5, 15.9));
  kit.material = 'stone'; pierced(f, -MID, MID, foot, BAND, [doors], detail, { depth: 0.6, back: 'door', reveal: 'stoneOld' });
  kit.material = 'white'; pierced(f, -MID, MID, BAND, TOP, [great], detail, { depth: 0.45, back: 'glass', reveal: 'stone' });
  for (const s of [-1, 1]) { const [a, b] = s > 0 ? [IN, MID] : [-MID, -IN]; kit.material = 'white'; pierced(f, a, b, TOP, 17.7, detail === 2 ? [[square(s * 6.87, 3.9, 13.5, 15.9)]] : [attic.map((o) => ({ ...o, u: s * o.u })).sort((p, q) => p.u - q.u)], detail, { depth: 0.4, back: 'glass', reveal: 'stone' }); }
  for (const s of [-1, 1]) {
    const h = (WALL - BLOCK) / 2, g = facade(kit, s * MID, BLOCK + h, s, 0), low = WALL - SET; kit.material = 'white'; g.panel(-h, h, CORNICE, 18.4, 0); kit.material = 'stone'; g.panel(s > 0 ? -h : h - low, s > 0 ? low - h : h, foot, TOP, 0);
    if (detail < 2) { g.block(-h, h, 17.1, 17.5, 0, 0.4); g.block(-h, h, CORNICE, 13.4, 0, 0.12); }
    ledges(f, s > 0 ? OUT : -MID, s > 0 ? MID : -OUT, detail === 2 ? [[17.1, 18.4, 0.35]] : [[13.3, 13.5, 0.16], [CROWN, 17.1, 0.12], [17.1, 17.5, 0.5], [17.5, 18.4, 0.12]]);
  }
  const b = facade(kit, 0, BLOCK, 0, -1); kit.material = 'white'; b.panel(-MID, MID, 16, 18.4, 0);
  ledges(f, -MID, MID, detail === 2 ? [[BEAM, TOP, 0.45]] : [[BEAM, FRIEZE, 0.16], [FRIEZE, LIP, 0.1], [LIP, TOP, 0.6], [BAND - 0.25, BAND, 0.2], [TOP, 13.3, 0.12]]);
  if (detail < 2) for (const s of [-1, 1]) { const g = facade(kit, s * MID, WALL - 0.4, s, 0); kit.material = 'stone'; g.block(-0.4, 0.4, LIP, TOP, 0, 0.5); g.block(-0.4, 0.4, BEAM, LIP, 0, 0.1); }
  tiled(kit, [-MID, BLOCK, MID, WALL + 0.02], 18.4, 20.15, 'x', detail, { over: 0.05, ends: ['hip', 'hip'] });
  centre(kit, f, foot, detail);
  if (detail === 2) return;
  // the great order: broad flat piers at the ends
  for (const s of [-1, 1]) {
    const u = s * 10.35, w = 1.7; kit.material = 'stone'; f.block(u - w / 2, u + w / 2, BAND, BEAM, 0, 0.22, false, false); f.block(u - w / 2 - 0.12, u + w / 2 + 0.12, 10.35, BEAM, 0, 0.35); f.block(u - w / 2 - 0.12, u + w / 2 + 0.12, BAND, 5.6, 0, 0.35); f.block(u - w / 2, u + w / 2, BEAM, LIP, 0, 0.4, false, true); f.block(u - w / 2 - 0.1, u + w / 2 + 0.1, LIP, TOP, 0, 0.75); f.block(u - w / 2, u + w / 2, foot, BAND - 0.25, 0, 0.14, false, false);
    for (const q of [4.67, 9.07]) f.block(s * q - 0.18, s * q + 0.18, 13.5, 16, 0, 0.1); for (const q of [6.15, 7.59]) f.block(s * q - 0.17, s * q + 0.17, 13.5, 16, 0, 0.1);
  }
  for (const o of great) { kit.material = 'stone'; f.surround(o, 0.7, 0.2, detail ? 4 : 8, false); for (const s of [-1, 1]) f.block(o.u + s * (o.half + 0.35) - 0.35, o.u + s * (o.half + 0.35) + 0.35, BAND, 8.2, 0, 0.14); f.block(o.u - 0.28, o.u + 0.28, 9.7, 10.75, 0, 0.36); if (o.u) rail(f, o.u - 1.6, o.u + 1.6, BAND, 0.95, 0.16, 'stone', detail); }
  for (const o of doors) { kit.material = 'stone'; f.surround(o, 0.42, 0.14, detail ? 4 : 8); f.block(o.u - 0.22, o.u + 0.22, 4.15, BAND - 0.25, 0, 0.26); }
  if (detail) return;
  joints(f, -MID, -OUT, 0.1, BAND - 0.3, doors, 0.012); joints(f, OUT, MID, 0.1, BAND - 0.3, doors, 0.012);
  for (const o of great) bars(f, o, 3);
  for (const s of [-1, 1]) { for (const o of attic) bars(f, { ...o, u: s * o.u }, 1); garlands(f, attic.map((o) => s * o.u).sort((p, q) => p - q), 16.44, 0.01); }
}

/** What the sides show, by the way along them from the front block, m: the survey of the east side at 1:100. */
const WAY = [1.15, 3.75, 6.3, 13.75, 16.4, 19.1], LAST = [22.5, 24.7, 27];
/** The three storeys of the wings and of the back; `at`: broad windows, `thin`: narrow ones with a small one between. */
const storeys = (at: readonly number[], thin: readonly number[], w = 1.35) => [
  [...at.map((u) => square(u, w, 1.8, 4.4)), ...thin.map((u) => square(u, 0.92, 1.8, 4.4))], [...at.map((u) => square(u, w, 6.4, 8.7)), ...thin.map((u) => square(u, 0.92, 6.4, 8.7))], [...at.map((u) => square(u, w, 9.25, 10.5)), ...thin.map((u) => square(u, 0.92, 9.25, 10.5))]];

function sides(kit: MeshKit, ground: Ground, detail: Detail) {
  for (const s of [-1, 1]) {
    const p = [s * HALF, BLOCK], q = [s > 0 ? WEST : EAST, BACK], l = Math.hypot(q[0] - p[0], q[1] - p[1]), f = facade(kit, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, s * (p[1] - q[1]) / l, s * (q[0] - p[0]) / l);
    const foot = footOf(ground, [Math.min(p[0], q[0]), BACK, Math.max(p[0], q[0]), BLOCK]), on = (w: number) => s > 0 ? w - l / 2 : l / 2 - w;
    const rows = storeys(WAY.map(on), LAST.map(on)), arches = WAY.map((w) => hole(on(w), 2, -1.1, 0.05)), entry = hole(on(10.1), 1.8, -3, 0.05), over = hole(on(10.1), 1.9, 1.8, 5.1), pair = [square(on(10.1), 2.3, 6.4, 8.7), square(on(10.1), 2.3, 9.25, 10.5)];
    kit.material = 'white'; pierced(f, -l / 2, l / 2, 0.9, CORNICE - 0.3, detail === 2 ? [rows[0], rows[1]].map((r) => r.filter((_, i) => i % 2 === 0)) : [[...rows[0], over], [...rows[1], pair[0]], [...rows[2], pair[1]]], detail, { depth: 0.3, back: 'glass', reveal: 'stone' });
    if (!detail) { for (const r of rows) for (const o of r) framed(f, o); for (const o of pair) framed(f, o); kit.material = 'stone'; f.surround(over, 0.16, 0.08, 8); }
    kit.material = 'stoneOld'; if (detail) pierced(f, -l / 2, l / 2, foot, 0.9, detail === 2 ? [] : [[...arches, entry]], detail, { depth: 0.35, back: 'dark', reveal: 'stoneOld' }); else f.wall(-l / 2, l / 2, foot, 0.9, [...arches, entry].sort((a, b) => a.u - b.u), 4, { depth: 0.35, back: 'dark', reveal: 'stoneOld' });
    ledges(f, -l / 2, l / 2, detail === 2 ? [[11.5, 12.05, 0.35]] : [[0.75, 1.3, 0.14], [5.75, 5.95, 0.08], [11.2, 11.6, 0.12], [11.6, 12.05, 0.42]]);
    if (detail < 2) { kit.material = 'stone'; for (const w of [0.2, 8.1, 12.2, 20.9, 28.6]) f.block(on(w) - 0.28, on(w) + 0.28, 1.3, 11.2, 0, 0.12, false, false); }
    if (!detail) { for (const r of rows) for (const o of r) bars(f, o, 1); bars(f, over, 1); for (const o of pair) bars(f, o, 3); kit.material = 'door'; f.panel(entry.u - 0.9, entry.u + 0.9, -3, entry.spring, -0.3); }
  }
}

function behind(kit: MeshKit, ground: Ground, detail: Detail) {
  const foot = footOf(ground, [EAST, BACK - 1, WEST, BACK]), b = facade(kit, 0, BACK, 0, -1), z = BACK - 0.4, c = facade(kit, 0, z, 0, -1);
  // the two wings of the back: u = −x
  for (const [u0, u1, us] of [[-WEST, -7, [-18.6, -16.2, -13.6, -11.2, -8.8]], [7, -EAST, [8.8, 11.2, 13.6, 17, 19.4]]] as const) {
    const rows = storeys([], us), small = us.map((u) => square(u, 0.8, -1.6, -0.5));
    kit.material = 'white'; pierced(b, u0, u1, 0.9, CORNICE - 0.3, detail === 2 ? rows.slice(0, 2) : rows, detail, { depth: 0.3, back: 'glass', reveal: 'stone' });
    kit.material = 'stoneOld'; pierced(b, u0, u1, foot, 0.9, detail === 2 ? [] : [small], detail, { depth: 0.3, back: 'dark', reveal: 'stone' });
    ledges(b, u0, u1, detail === 2 ? [[11.5, 12.05, 0.35]] : [[0.75, 1.3, 0.14], [11.2, 11.6, 0.12], [11.6, 12.05, 0.42]]);
    if (detail < 2) { kit.material = 'stone'; for (let i = 0; i < us.length; i++) for (const e of [-0.85, 0.85]) b.block(us[i] + e - 0.2, us[i] + e + 0.2, 1.3, 11.2, 0, 0.12, false, false); }
    if (!detail) for (const r of rows) for (const o of r) bars(b, o, 1);
  }
  // the head of the great hall: three tall windows under a gable
  const tall = [-3.87, 0, 3.87].map((u) => hole(u, 1.9, 1.9, 10.7)), low = [-3.87, 0, 3.87].map((u) => hole(u, 1.5, u ? -3 : -4.4, -0.4));
  kit.material = 'white'; if (detail) pierced(c, -7, 7, 0.9, 12.7, [tall], detail, { back: 'glass' }); else { c.wall(-7, 7, 0.9, 12.7, tall, 6, { depth: 0.35, back: 'glass', reveal: 'stone' }); kit.material = 'stone'; for (const o of tall) c.surround(o, 0.2, 0.08, 6); }
  kit.material = 'stoneOld'; pierced(c, -7, 7, foot, 0.9, detail === 2 ? [] : [low], detail, { depth: 0.35, back: 'dark', reveal: 'stone' });
  kit.material = 'white'; kit.tri(c.at(-7, 12.9, 0.05), c.at(7, 12.9, 0.05), c.at(0, 15.5, 0.05), c.out);
  for (const s of [-1, 1]) { const g = facade(kit, s * 7, z + 0.7, s, 0); kit.material = 'white'; g.panel(-0.7, 0.7, foot, 13.35, 0);
    kit.material = 'stone'; kit.quad(c.at(s * 7.4, 12.9, 0.5), c.at(0, 15.6, 0.5), c.at(0, 15.95, 0.5), c.at(s * 7.4, 13.25, 0.5), c.out);
    kit.material = 'tile'; kit.quad(c.at(s * 7.4, 13.25, 0.5), c.at(0, 15.95, 0.5), c.at(0, 15.95, -1.4), c.at(s * 7.4, 13.25, -1.4), v3(-s * 0.36, 1, 0)); }
  ledges(c, -7.2, 7.2, detail === 2 ? [[12.6, 12.95, 0.45]] : [[12.55, 12.95, 0.5], [0.75, 1.3, 0.14]]);
  if (!detail) for (const o of tall) bars(c, o, 1);
}

/** The roofs behind the front block: a slope up from the eaves all round, a flat walk, the hall's own roof with its skylight. */
function roofs(kit: MeshKit, ground: Ground, detail: Detail) {
  const e = 0.45, eave = 12.05, walk = 16.3, run = 7.5, z0 = BACK - e, z1 = BACK + run;
  for (const s of [-1, 1]) {
    const x = s > 0 ? WEST : EAST, a = v3(s * (HALF + e), eave, BLOCK), b = v3(x + s * e, eave, z0), c = v3(x - s * run, walk, z1), d = v3(s * (HALF - run), walk, BLOCK);
    kit.material = 'tile'; kit.quad(a, b, c, d, v3(s * 0.5, 1, 0)); kit.quad(b, v3(s * HALL, eave, z0), v3(s * HALL, walk, z1), c, v3(0, 1, -0.5));
    // the back wall of the corner block over that slope
    const f = facade(kit, s * (CORNER + HALF) / 2, BLOCK, 0, -1), h = (HALF - CORNER) / 2; kit.material = 'white'; f.panel(-h, h, eave - 0.5, 16.8, 0); parapet(f, -h, h, 16.8, 18.1, 1.05, detail);
    kit.material = 'paving'; flat(kit, [s > 0 ? CORNER : -HALF, BLOCK, s > 0 ? HALF : -CORNER, 0], 16.85);
    const g = facade(kit, s * CORNER, BLOCK / 2, -s, 0); kit.material = 'white'; g.panel(BLOCK / 2, -BLOCK / 2, CORNICE, 16.8, 0); g.panel(s > 0 ? -BLOCK / 2 + SET : BLOCK / 2, s > 0 ? -BLOCK / 2 : BLOCK / 2 - SET, footOf(ground, [-HALF, SET, HALF, 0]), CORNICE, 0); parapet(g, BLOCK / 2, -BLOCK / 2, 16.8, 18.1, 1.05, detail);
  }
  kit.material = 'paving'; kit.quad(v3(HALF - run, walk, BLOCK), v3(-HALF + run, walk, BLOCK), v3(EAST + run, walk, z1), v3(WEST - run, walk, z1), UP);
  // the hall
  const low = walk + 0.35, W = 9.9, N = 2.05, top = 20.5, A = -11.5, B = -26.1, C = -19.5, D = -33, R = -36.5, mid = low + (top - low) * (W - HALL) / (W - N), tier = 19.1;
  kit.material = 'tile'; kit.quad(v3(-W, low, A), v3(W, low, A), v3(N, top, C), v3(-N, top, C), v3(0, 1, 0.5)); kit.quad(v3(-HALL, mid, R), v3(HALL, mid, R), v3(N, top, D), v3(-N, top, D), v3(0, 1, -0.5));
  for (const s of [-1, 1]) {
    kit.material = 'tile'; kit.quad(v3(s * W, low, A), v3(s * W, low, B), v3(s * N, top, B), v3(s * N, top, C), v3(s * 0.5, 1, 0)); kit.quad(v3(s * HALL, mid, B), v3(s * HALL, mid, R), v3(s * N, top, D), v3(s * N, top, B), v3(s * 0.5, 1, 0));
    const g = facade(kit, s * W, (A + B) / 2, s, 0), h = (A - B) / 2; kit.material = 'white'; g.panel(-h, h, walk - 0.1, low, 0);
    kit.quad(v3(s * W, walk, B), v3(s * HALL, walk, B), v3(s * HALL, mid, B), v3(s * W, low, B), v3(0, 0, -1));
    // the hall's head stands out over the back slope, with a row of small lights
    const k = facade(kit, s * HALL, (B + R) / 2, s, 0), m = (B - R) / 2; kit.material = 'white'; pierced(k, -m, m, eave, tier - 0.5, detail === 2 ? [] : [[-3.6, -1.8, 0, 1.8, 3.6].map((u) => square(u, 1.1, 16.8, 18.1))], detail, { depth: 0.2, back: 'glass', reveal: 'stone' });
  }
  const front = facade(kit, 0, A, 0, 1); kit.material = 'white'; front.panel(-W, W, walk - 0.1, low, 0); const r = facade(kit, 0, R, 0, -1); kit.material = 'white'; r.panel(-HALL, HALL, CORNICE, tier - 0.5, 0);
  const plan: Plan = [[-HALL, R], [HALL, R], [HALL, B], [-HALL, B]]; kit.material = 'stone'; swept(kit, plan, detail === 2 ? [[0, tier - 0.5], [0.3, tier - 0.5], [0.3, tier], [-0.5, tier], [-0.5, mid]] : [[0, tier - 0.55], [0.12, tier - 0.5], [0.42, tier - 0.2], [0.45, tier], [-0.45, tier], [-0.45, mid]], false);
  // the skylight
  kit.material = 'lead'; for (const [f, h] of [[facade(kit, 0, C, 0, 1), N], [facade(kit, 0, D, 0, -1), N], [facade(kit, N, (C + D) / 2, 1, 0), (C - D) / 2], [facade(kit, -N, (C + D) / 2, -1, 0), (C - D) / 2]] as const) f.panel(-h, h, top - 0.1, top + 0.45, 0);
  tiled(kit, [-N, D, N, C], top + 0.45, 21.5, 'z', detail === 0 ? 1 : detail, { over: 0.05, ends: ['hip', 'hip'], tile: 'glassRoof' });
}

/** The terrace before the doors, the lawns falling from it to the street, the stairs between them. */
function garden(kit: MeshKit, ground: Ground, detail: Detail) {
  const foot = footOf(ground, [-HALF, 0, HALF, GARDEN]), street = (x: number) => Math.min(-0.15, ground(x, GARDEN) + 0.12);
  /** the lawn's own level */
  const y = (x: number, z: number) => { const over = Math.max(0, (Math.abs(x) - WIDE) / (HALF - WIDE)), top = -0.04 - over * (x > 0 ? 0.9 : 0.2), t = Math.max(0, (z - TERRACE) / (GARDEN - TERRACE)); return top * (1 - t) + street(x) * t; };
  kit.material = 'paving'; flat(kit, [-WIDE, SET, WIDE, TERRACE], 0);
  const t = facade(kit, 0, TERRACE, 0, 1); kit.material = 'kerb'; t.panel(-WIDE, WIDE, foot, 0, 0);
  const patch = (x0: number, x1: number, z0: number, z1: number) => {
    // The upper side strips are planes. Downhill, sample both ends and the midpoint.
    const n = detail === 0 && z1 > TERRACE ? 2 : 1; kit.material = 'lawn';
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n, c = z0 + (z1 - z0) * j / n, d = z0 + (z1 - z0) * (j + 1) / n; kit.quad(v3(a, y(a, c), c), v3(b, y(b, c), c), v3(b, y(b, d), d), v3(a, y(a, d), d), UP); }
  };
  /** a white kerb along a lawn's edge, down into the ground */
  const kerb = (x0: number, z0: number, x1: number, z1: number) => {
    if (detail === 2) return; const p = v3(x0, y(x0, z0), z0), q = v3(x1, y(x1, z1), z1), l = Math.hypot(x1 - x0, z1 - z0), nx = (z1 - z0) / l * 0.15, nz = -(x1 - x0) / l * 0.15, h = 0.12; kit.material = 'kerb';
    const at = (v: typeof p, s: number, up: number) => v3(v.x + nx * s, up, v.z + nz * s);
    kit.quad(at(p, -1, p.y + h), at(q, -1, q.y + h), at(q, 1, q.y + h), at(p, 1, p.y + h), UP);
    for (const s of [-1, 1]) kit.quad(at(p, s, foot), at(q, s, foot), at(q, s, q.y + h), at(p, s, p.y + h), v3(nx * s, 0, nz * s));
  };
  const cuts = [-HALF, ...STAIRS.flatMap(([u, h]) => [u - h, u + h]), HALF];
  for (let i = 0; i < cuts.length; i += 2) {
    const [a, b] = [cuts[i], cuts[i + 1]], first = i === 0, last = i === cuts.length - 2;
    if (first) { patch(-HALF, -WIDE, 0.02, TERRACE); patch(-HALF, -WIDE, TERRACE, GARDEN); patch(-WIDE, b, TERRACE, GARDEN); } else if (last) { patch(WIDE, HALF, 0.02, TERRACE); patch(WIDE, HALF, TERRACE, GARDEN); patch(a, WIDE, TERRACE, GARDEN); } else patch(a, b, TERRACE, GARDEN);
    kerb(a, GARDEN, b, GARDEN); if (!first) kerb(a, TERRACE, a, GARDEN); if (!last) kerb(b, TERRACE, b, GARDEN);
    kerb(first ? -WIDE : a, TERRACE, last ? WIDE : b, TERRACE);
  }
  for (const s of [-1, 1]) { kerb(s * HALF, 0.02, s * HALF, TERRACE); kerb(s * HALF, TERRACE, s * HALF, GARDEN); kerb(s * WIDE, 0.02, s * WIDE, TERRACE); if (detail === 2) { const f = facade(kit, s * HALF, GARDEN / 2, s, 0); kit.material = 'kerb'; f.panel(-GARDEN / 2, GARDEN / 2, foot, -0.6, 0); } }
  // two short flights with a landing between them
  for (const [u, h] of STAIRS) {
    const low = Math.min(...[u - h, u, u + h].map((x) => ground(x, GARDEN))), n = Math.max(2, Math.round(-low / 0.16)), up = Math.ceil(n / 2), rise = -low / n; kit.material = 'stone';
    if (detail === 2) { kit.quad(v3(u - h, 0, TERRACE), v3(u + h, 0, TERRACE), v3(u + h, low, GARDEN), v3(u - h, low, GARDEN), UP); continue; }
    const f = facade(kit, u, 0, 0, 1), far = (i: number) => i < up ? TERRACE + 0.36 * i : GARDEN - 0.36 * (n - 1 - i);
    for (let i = 0; i < n; i++) { const top = -i * rise, z = i ? far(i) : TERRACE; if (i) kit.quad(v3(u - h, top, far(i - 1) || TERRACE), v3(u + h, top, far(i - 1)), v3(u + h, top, z), v3(u - h, top, z), UP); f.panel(-h, h, i === n - 1 ? low - 0.5 : top - rise, top, z); }
  }
  // the pavement along the street
  kit.material = 'paving'; const N = detail === 0 ? 8 : 3, lift = 0.1, edge = GARDEN + 3.7;
  for (let i = 0; i < N; i++) { const a = -HALF + 2 * HALF * i / N, b = a + 2 * HALF / N, g = (x: number, z: number) => ground(x, z) + lift; kit.quad(v3(a, g(a, GARDEN), GARDEN), v3(b, g(b, GARDEN), GARDEN), v3(b, g(b, edge), edge), v3(a, g(a, edge), edge), UP); if (detail < 2) kit.quad(v3(a, g(a, edge) - 0.4, edge), v3(b, g(b, edge) - 0.4, edge), v3(b, g(b, edge), edge), v3(a, g(a, edge), edge), v3(0, 0, 1)); }
  if (detail === 2) return;
  // lamps of three globes at the foot of the middle stair
  for (const s of [-1, 1]) {
    const x = s * 3.75, z = GARDEN - 0.35, g = ground(x, z), n = detail ? 4 : 6; kit.material = 'iron'; turned(kit, x, z, [[0.2, g - 0.3], [0.2, g + 0.5], [0.09, g + 0.7], [0.06, g + 3.3], [0.1, g + 3.4], [0, g + 3.5]], n);
    for (const [dx, h] of [[-0.42, 3.25], [0, 3.65], [0.42, 3.25]]) { if (!detail && dx) { kit.material = 'iron'; kit.beam(v3(x, g + 3.05, z), v3(x + dx, g + h - 0.05, z), 0.05, 0.05, v3(0, 0, 1), [true, true]); } kit.material = 'white'; turned(kit, x + dx, z, [[0.05, g + h - 0.04], [0.18, g + h + 0.08], [0.18, g + h + 0.26], [0, g + h + 0.39]], n); }
  }
}

/** oldFaculty. size: its front, its depth without the garden, up to the parapet; `at` is the middle of the front. */
const oldFaculty: Builder = (kit, _, ground, detail) => {
  const foot = footOf(ground, [-HALF, BLOCK, HALF, 0]), h = (HALF - CORNER) / 2;
  middle(kit, foot, detail);
  for (const s of [-1, 1]) { recess(kit, s, foot, detail); corner(facade(kit, s * (CORNER + h), 0, 0, 1), h, foot, s, detail); corner(facade(kit, s * HALF, BLOCK / 2, s, 0), -BLOCK / 2, foot, 0, detail); }
  sides(kit, ground, detail); behind(kit, ground, detail); roofs(kit, ground, detail); garden(kit, ground, detail);
};

export const OLD_LETTERS: Record<string, Builder> = { oldFaculty };
