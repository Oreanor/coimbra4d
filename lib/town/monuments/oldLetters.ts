import { figure } from '../../../src/world3d/landmarks/parts.ts';
import { facade, swept, turned, UP, v3, type Facade, type MeshKit, type Plan } from './medievalKit.ts';
import { flat, hole, pierced, tiled, type Hole } from './medievalParts.ts';
import { footOf, rail, type Detail, type Ground } from './modernParts.ts';
import type { Builder } from '../build.ts';

// The first Faculty of Letters, by Augusto da Silva Pinto: designed in 1911, built 1912-29 on the walls begun for a students' theatre; its walls went into the General Library after 1951.
//   KNOWN: the plan, the front and the roofs, off the drawings of 1934 by L. Vilas Boas (A Rua Larga de Coimbra, 2010; images/alta, alta-231, 232, 233), read to some 0.2 m; the east side, off the
//   survey of the works' commission at 1:100 (alta-49); the look of the front (alta-116), of the back (alta-342), of the lawns and the way before it (P154 in sites/architecture/photos, seen from the
//   University's tower: the same picture as gaps1-548).
//   RESTORED: how high the floor lies over the street: the drawing has the street 0.5 m under the doors on the east and 1.9 m on the west; the back windows, off a slanting photograph.
//   GUESSED: the west side, drawn like the east one; the second lamp. The words round the arch over the middle and those on the back are not drawn; of the relief there is only its mass.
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
  if (detail === 2) { f.kit.material = 'stone'; f.panel(u0, u1, y, top, 0); return; }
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
    const a = s * (half - 0.45); f.block(a - 0.42, a + 0.42, 8.2, 10.9, 0, 0.16); f.block(a - 0.4, a + 0.4, 12.9, 16.05, 0, 0.14);
    f.block(s * 2.1 - 0.3, s * 2.1 + 0.3, out ? (s === out ? 3.6 : BAND) : 3.4, 7.6, 0, 0.14); f.block(s * 2.15 - 0.27, s * 2.15 + 0.27, 12.9, 15.7, 0, 0.18);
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
  kit.material = 'paving'; flat(kit, [u - half, -4.5, u + half, SET], CORNICE); flat(kit, [u - half, BLOCK, u + half, -4.5], 16.9);
  if (detail === 2) return;
  kit.material = 'stone'; f.surround(o, 0.42, 0.14, detail ? 4 : 8); gablet(f, 0, 1.55, 9.55, 1.15, 0.45);
  rail(f, -half, half, CORNICE, 0.95, 0.2, 'stone', detail); rail(f, -1.5, 1.5, BAND, 0.95, 0.16, 'stone', detail); rail(b, -half, half, 16.9, 0.9, -0.15, 'stone', detail);
  if (!detail) { joints(f, -half, half, 0.1, BAND - 0.3, [o], 0.012); bars(f, w, 2); kit.material = 'stone'; f.block(-0.2, 0.2, 4.15, BAND - 0.25, 0, 0.24); }
}

function middle(kit: MeshKit, foot: number, detail: Detail) {
  const f = facade(kit, 0, 0, 0, 1), doors = [-6.9, 0, 6.9].map(door), great = [-6.9, 0, 6.9].map((u) => hole(u, 3.2, 6.1, 9.8)), attic = both([5.55, 7, 8.45]).map((u) => square(u, 1.02, 13.7, 16.1)), relief = hole(0, 3.5, 13.8, 17, 0.75);
  kit.material = 'stone'; pierced(f, -MID, MID, foot, BAND, [doors], detail, { depth: 0.6, back: 'door', reveal: 'stoneOld' });
  kit.material = 'white'; pierced(f, -MID, MID, BAND, CORNICE, [great], detail, { depth: 0.45, back: 'glass', reveal: 'stone' });
  kit.material = 'white'; pierced(f, -MID, MID, CORNICE, 17.7, detail === 2 ? [both([7]).map((u) => square(u, 3.9, 13.7, 16.1))] : [attic], detail, { depth: 0.4, back: 'glass', reveal: 'stone' });
  for (const s of [-1, 1]) { const g = facade(kit, s * MID, -4.35, s, 0); kit.material = 'white'; g.panel(-4.35, 4.35, CORNICE, 18.4, 0); kit.material = 'stone'; g.panel(s > 0 ? -4.35 : 3.85, s > 0 ? -3.85 : 4.35, foot, CORNICE, 0); if (detail < 2) { g.block(-4.35, 4.35, 17.2, 17.7, 0, 0.4); g.block(-4.35, 4.35, CORNICE, 13.4, 0, 0.12); } }
  const b = facade(kit, 0, BLOCK, 0, -1); kit.material = 'white'; b.panel(-MID, MID, 16, 18.4, 0);
  ledges(f, -MID, MID, detail === 2 ? [...farBeam, [17.2, 18.4, 0.35]] : [...MAIN, [BAND - 0.25, BAND, 0.2], [CORNICE, 13.4, 0.12], [16.7, 17.2, 0.12], [17.2, 17.7, 0.5], [17.7, 18.4, 0.12]]);
  tiled(kit, [-MID, BLOCK, MID, -0.25], 18.4, 20.25, 'x', detail, { over: 0.05, ends: ['hip', 'hip'] });
  // the gable over the middle and the arch under it
  kit.material = 'stone'; f.block(-4.9, 4.9, 17.45, 17.95, 0, 0.75); kit.material = 'white'; kit.tri(f.at(-4.7, 17.95, 0.3), f.at(4.7, 17.95, 0.3), f.at(0, 20.2, 0.3), f.out);
  kit.material = 'stone'; for (const s of [-1, 1]) {
    kit.quad(f.at(s * 5, 17.95, 0.75), f.at(0, 20.25, 0.75), f.at(0, 20.6, 0.75), f.at(s * 5, 18.25, 0.75), f.out);
    kit.quad(f.at(s * 5, 18.25, 0.75), f.at(0, 20.6, 0.75), f.at(0, 20.6, -1.6), f.at(s * 5, 18.25, -1.6), v3(s * 0.45, 1, 0));
    if (detail < 2) kit.quad(f.at(s * 5, 17.95, 0.75), f.at(0, 20.25, 0.75), f.at(0, 20.25, 0.3), f.at(s * 5, 17.95, 0.3), v3(-s * 0.45, -1, 0));
  }
  kit.material = 'stoneOld'; f.fill(relief, 0.04, detail ? 3 : 8);
  if (detail === 2) return;
  kit.material = 'stone'; f.surround(relief, 0.5, 0.2, detail ? 3 : 8);
  // the great order: broad flat piers at the ends, a pier and a half column on each side of the middle
  for (const s of [-1, 1]) {
    for (const [u, w] of [[10.35, 1.7], [4, 1]] as const) { kit.material = 'stone'; f.block(s * u - w / 2, s * u + w / 2, BAND, 10.9, 0, 0.32); f.block(s * u - w / 2 - 0.12, s * u + w / 2 + 0.12, 10.45, 10.9, 0, 0.45); f.block(s * u - w / 2 - 0.12, s * u + w / 2 + 0.12, BAND, 5.6, 0, 0.45); f.block(s * u - w / 2, s * u + w / 2, 10.9, 11.85, 0, 0.5); f.block(s * u - w / 2 - 0.1, s * u + w / 2 + 0.1, 11.85, CORNICE, 0, 0.85); f.block(s * u - w / 2, s * u + w / 2, foot, BAND - 0.25, 0, 0.18); }
    kit.material = 'stone'; turned(kit, s * 3.05, 0.12, [[0.48, BAND], [0.48, 5.55], [0.34, 5.65], [0.3, 10.3], [0.46, 10.6], [0.46, 10.9]], detail ? 5 : 10); f.block(s * 3.05 - 0.45, s * 3.05 + 0.45, 10.9, 11.85, 0, 0.5);
    for (const u of [2.95, 4.1]) f.block(s * u - 0.32, s * u + 0.32, 13.4, 16.7, 0, 0.26);
    for (const u of [4.85, 9.15]) f.block(s * u - 0.18, s * u + 0.18, 13.4, 16.2, 0, 0.1); for (const u of [6.275, 7.725]) f.block(s * u - 0.2, s * u + 0.2, 13.4, 16.2, 0, 0.1);
  }
  for (const o of great) { kit.material = 'stone'; f.surround(o, 0.7, 0.2, detail ? 4 : 8, false); for (const s of [-1, 1]) f.block(o.u + s * (o.half + 0.35) - 0.35, o.u + s * (o.half + 0.35) + 0.35, BAND, 8.2, 0, 0.14); f.block(o.u - 0.28, o.u + 0.28, 9.7, 10.75, 0, 0.36); rail(f, o.u - 1.6, o.u + 1.6, BAND, 0.95, 0.16, 'stone', detail); }
  for (const o of doors) { kit.material = 'stone'; f.surround(o, 0.42, 0.14, detail ? 4 : 8); f.block(o.u - 0.22, o.u + 0.22, 4.15, BAND - 0.25, 0, 0.26); }
  if (detail) return;
  joints(f, -MID, MID, 0.1, BAND - 0.3, doors, 0.012);
  for (const o of great) bars(f, o, 3); for (const o of attic) bars(f, o, 1);
  // hanging garlands over the attic windows, the arms in the gable, the mass of the relief
  kit.material = 'stoneOld';
  for (const s of [-1, 1]) for (const u of [5.55, 7, 8.45]) for (const e of [-1, 1]) { const a = s * u, p = [f.at(a, 16.32, 0.16), f.at(a + e * 0.62, 16.6, 0.16), f.at(a + e * 0.62, 16.42, 0.16), f.at(a, 16.14, 0.16)] as const; kit.quad(p[0], p[1], p[2], p[3], f.out); }
  f.block(-0.55, 0.55, 18.35, 19.35, 0.3, 0.5); f.block(-0.35, 0.35, 19.35, 19.6, 0.3, 0.5);
  figure(kit, 0, 0.12, 13.9, 2.7, detail);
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
    kit.material = 'white'; pierced(f, -l / 2, l / 2, 0.9, CORNICE - 0.3, detail === 2 ? [rows[0], rows[1]].map((r) => r.filter((_, i) => i % 2 === 0)) : [[...rows[0], over], [...rows[1], pair[0]], [...rows[2], pair[1]]], detail, { depth: 0.3, back: 'glass', reveal: 'stone', trim: 'stone', w: 0.16 });
    kit.material = 'stoneOld'; pierced(f, -l / 2, l / 2, foot, 0.9, detail === 2 ? [] : [[...arches, entry]], detail, { depth: 0.35, back: 'dark', reveal: 'stoneOld' });
    ledges(f, -l / 2, l / 2, detail === 2 ? [[11.5, 12.05, 0.35]] : [[0.75, 1.3, 0.14], [5.75, 5.95, 0.08], [11.2, 11.6, 0.12], [11.6, 12.05, 0.42]]);
    if (detail < 2) { kit.material = 'stone'; for (const w of [0.2, 8.1, 12.2, 20.9, 28.6]) f.block(on(w) - 0.28, on(w) + 0.28, 1.3, 11.2, 0, 0.12); }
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
    if (detail < 2) { kit.material = 'stone'; for (let i = 0; i < us.length; i++) for (const e of [-0.85, 0.85]) b.block(us[i] + e - 0.2, us[i] + e + 0.2, 1.3, 11.2, 0, 0.12); }
    if (!detail) for (const r of rows) for (const o of r) bars(b, o, 1);
  }
  // the head of the great hall: three tall windows under a gable
  const tall = [-3.87, 0, 3.87].map((u) => hole(u, 1.9, 1.9, 10.7)), low = [-3.87, 0, 3.87].map((u) => hole(u, 1.5, u ? -3 : -4.4, -0.4));
  kit.material = 'white'; pierced(c, -7, 7, 0.9, 12.7, [tall], detail, { depth: 0.35, back: 'glass', reveal: 'stone', trim: 'stone', w: 0.2 });
  kit.material = 'stoneOld'; pierced(c, -7, 7, foot, 0.9, detail === 2 ? [] : [low], detail, { depth: 0.35, back: 'dark', reveal: 'stone', trim: 'stone', w: 0.2 });
  kit.material = 'white'; kit.tri(c.at(-7, 12.9, 0.05), c.at(7, 12.9, 0.05), c.at(0, 15.5, 0.05), c.out);
  for (const s of [-1, 1]) { const g = facade(kit, s * 7, z + 0.7, s, 0); kit.material = 'white'; g.panel(-0.7, 0.7, foot, 12.7, 0);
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
  const plan: Plan = [[-HALL, R], [HALL, R], [HALL, B], [-HALL, B]]; kit.material = 'stone'; swept(kit, plan, detail === 2 ? [[0.3, tier - 0.5], [0.3, tier], [-0.5, tier]] : [[0, tier - 0.55], [0.12, tier - 0.5], [0.42, tier - 0.2], [0.45, tier], [-0.45, tier], [-0.45, mid]], false);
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
    const x = s * 3.75, z = GARDEN - 0.35, g = ground(x, z), n = detail ? 4 : 7; kit.material = 'iron'; turned(kit, x, z, [[0.2, g - 0.3], [0.2, g + 0.5], [0.09, g + 0.7], [0.06, g + 3.3], [0.1, g + 3.4], [0, g + 3.5]], n);
    for (const [dx, h] of [[-0.42, 3.25], [0, 3.65], [0.42, 3.25]]) { if (!detail && dx) { kit.material = 'iron'; kit.beam(v3(x, g + 3.05, z), v3(x + dx, g + h - 0.05, z), 0.05, 0.05, v3(0, 0, 1), [true, true]); } kit.material = 'white'; turned(kit, x + dx, z, [[0.05, g + h - 0.04], [0.17, g + h + 0.06], [0.2, g + h + 0.19], [0.12, g + h + 0.34], [0, g + h + 0.39]], n); }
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
