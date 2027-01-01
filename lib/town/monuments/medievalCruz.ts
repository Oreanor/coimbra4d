import { ripple } from '../flow.ts';
import { range, courtSides } from '../../../src/world3d/landmarks/coimbraParts.ts';
import { CLOISTER_RANGES, CRUZ, type Range } from '../../../src/world3d/landmarks/santaCruzPlan.ts';
import { MONASTERY } from '../../../src/world3d/landmarks/santaCruzPastPlan.ts';
import { MeshKit, type Builder, type Detail } from '../build.ts';
import type { Ground } from '../city.ts';
import { along, budded, course, knob, palm, roll, rope, type P2 } from './cruzCarving.ts';
import { cruzArch, cruzFront, stones } from './cruzFront.ts';
import { silenceCourt } from './cruzCloister.ts';
import { mangaCourt, mangaSlope } from './mangaCourt.ts';
import { COURT, poolArms } from './mangaFrame.ts';
import { measured, ORIGIN } from './cruzKit.ts';
import { UP, boxFaces, facade, turned, v3 } from './medievalKit.ts';
import { apse, bellGable, cloister, coping, corbels, flat, flight, hole, leanTo, orders, parapet, pierced, pyramid, string, tiled, under, wing, type Box, type Hole } from './medievalParts.ts';
import { standing, within } from './medievalVolumes.ts';
import { passages, pierce, returnStair } from './cruzPassages.ts';
import { gardenSteps, nave as naveFloor, parlour, porch, portal, rise, side, west } from './cruzAccess.ts';
import { gateWalks, mangaWalks, openBay, REVEAL, WALK_DEPTH, type Arcade } from './cruzArcades.ts';

// The Augustinian monastery of Santa Cruz, founded in 1131, its chancel hallowed about 1150: every part a volume of its own, all in one frame:
// the west door on the church's floor, looking to the square (W); north is on the left (x < 0), the Cloister of Silence and the ranges there.
//   KNOWN: the church as rebuilt from 1507 (front 1513-18, portal 1522-31: cruzFront.ts), by the measured brief sites/coimbra-timeline/dossiers/santa-cruz-brief.md;
//   the Cloister of Silence (1517-22): cruzCloister.ts, its ranges by the engine's plan; the Manga fountain (1533).
//   RESTORED: the ranges on the square and round the Manga garden (plan of 1874, Magne's view of 1796, photographs of about 1890), the bell
//   tower (photographs before it was brought down on 3 January 1935; 45 m in all).
//   GUESSED: the first church, a plain mass, and its cloister.

const X = CRUZ.front.x, Z = CRUZ.front.z, Y = CRUZ.floor, NAMES: Record<string, string> = { stone: 'stoneOld', trim: 'stone', shade: 'stoneDark', plaster: 'plaster' };
/** What the engine's builders drew, in our frame: its parts set at their own heights over the anchor, its names made ours. */
function borrow(kit: MeshKit, model: MeshKit) {
  for (const [name, g] of model.finish()) {
    const p = g.getAttribute('position'), lift = g.getAttribute('iGround'), at = (i: number) => v3(p.getX(i) - X, p.getY(i) + (lift ? lift.getX(i) : 0) - Y, p.getZ(i) - Z);
    kit.material = NAMES[name] ?? name;
    for (let i = 0; i + 2 < p.count; i += 3) kit.tri(at(i), at(i + 1), at(i + 2));
    g.dispose();
  }
}
const mine = ([x0, z0, x1, z1]: readonly number[]): Box => [x0 - X, z0 - Z, x1 - X, z1 - Z];

const NAVE = { x: 7.1, z0: -38, z1: -3.3 }, EAST = { x0: -5.9, x1: 19.2, z0: -55.9, z1: -38, ridge: 11.4, top: 19.8, north: 14.8, south: 16.3 };
/** The church, in the brief's frame. look.state 'romanesque': the first one, until 1507. */
export const santaCruz: Builder = (own, it, land, detail, year) => {
  const { kit, ground } = measured('santaCruz', own, it, land);
  if (it.look?.state === 'romanesque') { firstChurch(kit, ground, detail, year); return; }
  const foot = under(ground, [-9.3, -55.9, 19.8, 1.2]);
  if (year >= 1876) {
    pierce(kit,year,19.34,ORIGIN.x,ORIGIN.z);
    const interior = within('santaCruz',own,it,land).kit;
    passages(interior,19.3,detail,[portal,naveFloor,side]);
    if (year < 1993) {
      interior.material='stone';
      for(let i=0;i<3;i++) interior.box(.49,-.55+i*.4,0,.18+i*.14,1.45,.2);
    }
  }
  cruzFront(kit, foot, detail, year); nave(kit, foot, detail, year); eastEnd(kit, foot, detail);
  // the rooms along the north side, seen since the monastery's front gave way to the town hall; before the reliquary hall (1731) the low roof of the chapter house
  if (year >= 1876) { const f = facade(kit, -9.9, -2.9, 0, 1), l = facade(kit, -10.55, -19.45, -1, 0); kit.material = stones(year).wall; f.panel(-0.65, 0.7, foot, 13, 0); kit.material = 'white'; l.panel(-16.55, 16.55, foot, 12.6, 0); facade(kit, -8.8, -36, 0, -1).panel(-1.75, 1.75, foot, 12.6, 0); kit.material = 'tile'; kit.quad(v3(-10.8, 12.5, -36.2), v3(-10.8, 12.5, -2.85), v3(-7.1, 13.9, -2.85), v3(-7.1, 13.9, -36.2), v3(-0.3, 1, 0)); kit.material = 'white'; for (const [z, k] of [[-2.9, 1], [-36, -1]]) kit.tri(v3(-10.55, 12.6, z), v3(-7.1, 12.6, z), v3(-7.1, 13.9, z), v3(0, 0, k)); }
  if (year < 1731) wing(kit, [-6, -64, 6.5, -55.8], 7.2, 9, ground, detail, { wall: 'white', tile: 'tileOld', long: 'x', ends: ['gable', 'gable'], faces: 'rbl', windows: '' });
};

/** The nave, 35 m under one roof: until 1935 its tiles lay over the walled-up parapet, only the crosses stood through them; since then the lace shows. */
function nave(kit: MeshKit, foot: number, detail: Detail, year: number) {
  const { x: H, z0, z1 } = NAVE, near = detail === 0, m = stones(year), high = year < 1935, half = (z1 - z0) / 2, mid = (z0 + z1) / 2, crosses = [-7.5, -13.2, -18.9, -24.6, -30.3].map((z) => z - mid);
  for (const s of [-1, 1]) {
    const f = facade(kit, s * H, mid, s, 0), u = (z: number) => -s * (z - mid);
    kit.material = 'white';
    // the one great window anybody has seen above the roofs, in the south wall
    const o: Hole = { u: u(-8.55), half: 2.15, y0: 13.4, spring: 15.2, rise: 2.3 };
    if (s > 0 && detail < 2) {
      f.wall(-half, half, foot, 17.9, [o], near ? 8 : 4, near ? { depth: 0.6 /* (before the lining of the nave) */, reveal: 'stoneOld', back: 'glass' } : {}); if (!near) { kit.material = 'glass'; f.fill(o, -0.05, 4); }
      kit.material = m.wall; f.surround(o, 0.3, 0.1, near ? 8 : 4);
      if (near) { const p = f.at(o.u, 0, -0.35); for (let i = 0; i < 6; i++) turned(kit, p.x, p.z, [[0.11, 13.4 + i * 0.55], [0.11, 13.95 + i * 0.55]], 4, i * 0.4); turned(kit, p.x, p.z, [[0.1, 16.6], [0.22, 16.75], [0.24, 16.9], [0.1, 17.1], [0.08, 17.3]], 7); }
    } else f.panel(-half, half, foot, 17.9, 0);
    // the cornice: bosses in a hollow, a thick rope over them
    kit.material = m.course;
    if (near) { course(f, -half, half, 17.9, [[0, 0], [0.05, 0.05], [0.1, 0.12], [0.26, 0.34], [0.3, 0.38], [0.3, 0.6], [0, 0.61]]); rope(kit, f.at(-half, 18.38, 0.3), f.at(half, 18.38, 0.3), 0.14, 0.8); for (const [a] of along([[-half, 0], [half, 0]], 1)) { const w = 0.14, c = [f.at(a - w, 18.05, 0.06), f.at(a + w, 18.05, 0.06), f.at(a + w, 18.26, 0.2), f.at(a - w, 18.26, 0.2)], top = f.at(a, 18.13, 0.28); c.forEach((p, i) => kit.tri(p, c[(i + 1) % 4], top, f.out)); } }
    else f.block(-half, half, 18.0, 18.5, 0, 0.32);
    // the parapet: palm leaves between posts, a moulded coping
    const wide = high || detail === 2; kit.material = m.wall;
    if (wide) f.panel(-half, half, 18.5, 19.55, 0.02);
    else { const n = near ? 32 : 11; f.block(-half, half, 18.5, 18.68, -0.3, 0.06); for (let i = 0; i < n; i++) { const a = -half + (i + 0.5) * half * 2 / n; if (crosses.some((c) => Math.abs(-s * c - a) < 0.6)) continue; const p = f.at(a, 0, -0.14); palm(kit, p.x, 18.66, p.z, near ? 0.8 : 1.4, 0.9, near && s > 0, s * Math.PI / 2); } }
    for (const c of crosses) { const p = f.at(-s * c, 0, -0.14); kit.material = m.wall; if (!wide) f.block(-s * c - 0.225, -s * c + 0.225, 18.5, 19.55, -0.35, 0.1); kit.material = m.top; if (detail < 2) budded(kit, p.x, high ? 20.1 : 19.88, p.z, 1.55, near, Math.PI / 2); }
    kit.material = m.course; f.block(-half, half, 19.52, 19.9, -0.34, 0.14); const g = facade(kit, s * (H - 0.34), mid, -s, 0); if (!high) { g.panel(-half, half, 19.52, 19.9, 0); kit.quad(f.at(-half, 19.52, -0.34), f.at(half, 19.52, -0.34), f.at(half, 19.52, 0.14), f.at(-half, 19.52, 0.14), v3(0, -1, 0)); if (detail === 2) { kit.material = m.wall; g.panel(-half, half, 18.5, 19.55, 0); } }
  }
  // the pinnacle with its double point on the south wall, and two gargoyles
  if (detail < 2) { kit.material = m.top; const x = H + 0.1, z = -14.3; turned(kit, x, z, [[0.3, 18.4], [0.3, 20.2], [0.4, 20.35], [0.26, 20.6], [0.2, 21.2], [0, 21.9]], near ? 6 : 4); if (near) for (const [y, r] of [[20.65, 0.3], [21.3, 0.22]]) for (const k of [0, 1, 2, 3]) knob(kit, x + Math.cos(k * 1.57) * r, y, z + Math.sin(k * 1.57) * r, 0.18, 0.2); if (near) for (const z of [-7.6, -20.4]) kit.beam(v3(H, 18.15, z), v3(H + 0.95, 18.05, z), 0.26, 0.3, v3(0, 1, 0), [false, true]); }
  // the roof
  const [e, y, r] = high ? [H + 0.25, 20.2, 22.5] : [H - 0.34, 18.7, 20], [a, b] = [z0, high ? z1 - 0.02 : z1];
  for (const s of [-1, 1]) { kit.material = high ? 'tileOld' : 'tile'; kit.quad(v3(s * e, y, a), v3(s * e, y, b), v3(0, r, b), v3(0, r, a), v3(s, 4, 0)); if (high) { kit.quad(v3(s * e, y, a), v3(s * e, y, b), v3(s * e, y - 0.18, b), v3(s * e, y - 0.18, a), v3(s, 0, 0)); kit.quad(v3(s * e, y - 0.18, a), v3(s * e, y - 0.18, b), v3(s * H, 19.88, b), v3(s * H, 19.88, a), v3(0, -1, 0)); } }
  if (near) kit.beam(v3(0, r + 0.02, a), v3(0, r + 0.02, b), 0.32, 0.2, UP, [true, true]);
  kit.material = 'white'; for (const [z, k] of [[z0, -1], [z1 - 0.03, 1]]) { const f = facade(kit, 0, z, 0, k); f.panel(-H, H, k < 0 ? foot : 17.5, high ? 19.95 : 18.5, 0); if (high) { f.panel(-e, e, 19.95, y, 0); } else f.panel(-H + 0.34, H - 0.34, 18.5, y, 0); kit.tri(f.at(-e, y, 0), f.at(e, y, 0), f.at(0, r - 0.01, 0), f.out); }
}
/** Chancel and sacristy under one gabled roof, its ridge over the sacristy; in each gable a half-round window, a round one and a little bell gable. The east gable by the Alvão photograph of about 1936. */
function eastEnd(kit: MeshKit, foot: number, detail: Detail) {
  const E = EAST, near = detail === 0, slope = (E.top - E.north) / (E.ridge - E.x0), m = 'white';
  kit.material = m;
  facade(kit, E.x0, (E.z0 + E.z1) / 2, -1, 0).panel(-8.95, 8.95, foot, E.north, 0);
  // (the south wall is thick and not square to the rest)
  const S: P2[] = [[19.8, -37], [19.8, -45], [17.9, -55.5], [17.9, E.z0]]; for (let i = 0; i < 3; i++) { const [a, b] = [S[i], S[i + 1]]; kit.quad(v3(a[0], foot, a[1]), v3(b[0], foot, b[1]), v3(b[0], E.south, b[1]), v3(a[0], E.south, a[1]), v3(1, 0, 0)); }
  for (const [z, k, x0, x1] of [[E.z0, -1, E.x0, 17.9], [-37, 1, 7.1, 19.8]] as const) {
    const f = facade(kit, E.ridge, z, 0, k), at = (x: number, y: number, d = 0) => f.at((x - E.ridge) * k, y, d), high = (x: number) => x < E.ridge ? E.top - (E.ridge - x) * slope : E.top - (x - E.ridge) * (E.top - E.south) / (x1 - E.ridge);
    kit.material = m; kit.quad(at(x0, foot), at(x1, foot), at(x1, high(x1)), at(x0, high(x0)), f.out); kit.tri(at(x0, high(x0)), at(x1, high(x1)), at(E.ridge, E.top), f.out);
    // three lights under a half round, a small round light over them
    const o: Hole = { u: 0, half: 4.0, y0: 11.1, spring: 11.2, rise: 4.0 };
    if (detail < 2) { kit.material = 'glass'; f.fill(o, 0.03, near ? 14 : 8); kit.material = 'stone'; f.surround(o, 0.32, 0.12, near ? 14 : 8); f.block(-4.3, 4.3, 10.8, 11.12, 0, 0.18); for (const s of [-1, 1]) f.block(s * 1.4 - 0.16, s * 1.4 + 0.16, 11.1, 11.2 + Math.sqrt(16 - 1.96) - 0.03, 0, 0.1);
      for (const [q, r, d] of [['stone', 0.9, 0.05], [k > 0 ? 'timber' : 'glass', 0.68, 0.08]] as const) { kit.material = q; kit.fan(Array.from({ length: near ? 14 : 8 }, (_, i) => { const t = i / (near ? 7 : 4) * Math.PI; return f.at(Math.cos(t) * r, 17.8 + Math.sin(t) * r, d); }), f.out); }
      kit.material = m; const g = facade(kit, E.ridge, z - k * 0.04, 0, k); bellGable(g, 0, 1.7, 19.3, 2.1, detail, 1); if (near) { kit.material = 'stone'; for (const s of [-1, 1]) roll(g, [[s * 0.85, 20.9], [s * 0.95, 20.3], [s * 1.2, 19.85], [s * 1.5, 19.3]], 0.28, -0.4, 0.05); }
    } else { kit.material = 'glass'; f.panel(-3, 3, 11.2, 14, 0.06); }
  }
  // the north part of the west side closes against the nave's end; the roof
  kit.material = 'tile'; const over = 0.35, z0 = E.z0 - 0.15, z1 = -36.85, top = E.top + 0.06;
  // (its south eaves are level and follow the wall, which draws in towards the east)
  { const line = [[20.15, z1], [20.15, -45], [18.25, -55.5], [18.25, z0]] as const, low = E.south - 0.1; for (let i = 0; i < 3; i++) { const [a, b] = [line[i], line[i + 1]], n = v3(1, 0, 0); kit.material = 'tile'; kit.quad(v3(a[0], low, a[1]), v3(b[0], low, b[1]), v3(E.ridge, top, b[1]), v3(E.ridge, top, a[1]), v3(1, 3, 0)); if (detail < 2) { kit.quad(v3(a[0], low, a[1]), v3(b[0], low, b[1]), v3(b[0], low - 0.16, b[1]), v3(a[0], low - 0.16, a[1]), n); kit.material = 'timber'; kit.quad(v3(a[0], low - 0.16, a[1]), v3(b[0], low - 0.16, b[1]), v3(b[0] - 0.45, low - 0.12, b[1]), v3(a[0] - 0.45, low - 0.12, a[1]), v3(0, -1, 0)); } } kit.material = 'tile'; }
  for (const [x, y, s] of [[E.x0 - over, E.north - over * slope, -1]] as const) {
    const zz = E.z1; kit.quad(v3(x, y, z0), v3(x, y, zz), v3(E.ridge, E.top + 0.06, zz), v3(E.ridge, E.top + 0.06, z0), v3(s, 3, 0)); if (detail < 2) { kit.quad(v3(x, y, z0), v3(x, y, zz), v3(x, y - 0.16, zz), v3(x, y - 0.16, z0), v3(s, 0, 0)); kit.material = 'timber'; kit.quad(v3(x, y - 0.16, z0), v3(x, y - 0.16, zz), v3(x - s * 0.6, y - 0.12, zz), v3(x - s * 0.6, y - 0.12, z0), v3(0, -1, 0)); kit.material = 'tile'; }
  }
  { const y = E.top + 0.06 - (E.ridge - 7.1) * slope * 1.01; kit.quad(v3(7.1, y, E.z1), v3(7.1, y, z1), v3(E.ridge, E.top + 0.06, z1), v3(E.ridge, E.top + 0.06, E.z1), v3(-1, 3, 0)); }
  if (near) kit.beam(v3(E.ridge, E.top + 0.08, z0 + 1), v3(E.ridge, E.top + 0.08, z1 - 1), 0.32, 0.2, UP, [true, true]);
}

/** The hall of the relics over the chapter house, from 1731: a plain white cube, two round-headed windows on every free side, a roof of four slopes. By the Alvão photograph of about 1936. */
export const santaCruzRelics: Builder = (own, it, land, detail) => {
  const { kit, ground } = measured('santaCruzRelics', own, it, land), b: Box = [-8.7, -71.9, 8, -55.3], foot = under(ground, b), E = 21.2, X = (b[0] + b[2]) / 2, Z = (b[1] + b[3]) / 2;
  for (const [i, { f, half }] of boxFaces(kit, ...b).entries()) {
    kit.material = 'white'; const slim = i === 1, w = slim ? 1.6 : 2.3;
    pierced(f, -half, half, foot, E, i ? [[-3.6, 3.6].map((u) => hole(u, w, 15, 19))] : [], detail, { back: 'glass', trim: 'stone', w: 0.28, depth: 0.45 });
    if (detail < 2) { kit.material = 'stone'; for (const s of [-1, 1]) f.block(Math.min(s * half, s * (half - 1.2)), Math.max(s * half, s * (half - 1.2)), foot, E - 0.4, 0, 0.06); course(f, -half - 0.3, half + 0.3, E - 0.4, detail ? [[0, 0], [0.36, 0.28], [0.36, 0.4], [0, 0.42]] : [[0.05, 0], [0.12, 0.08], [0.12, 0.14], [0.3, 0.26], [0.36, 0.3], [0.36, 0.4], [0, 0.42]]); }
  }
  kit.material = 'tile'; const o = 0.45, c = [v3(b[0] - o, E, b[1] - o), v3(b[2] + o, E, b[1] - o), v3(b[2] + o, E, b[3] + o), v3(b[0] - o, E, b[3] + o)], p = v3(X, 27, Z - 1.85), q = v3(X, 27, Z + 1.85);
  kit.tri(c[0], c[1], p, v3(0, 1, -1)); kit.tri(c[2], c[3], q, v3(0, 1, 1)); kit.quad(c[1], c[2], q, p, v3(1, 1, 0)); kit.quad(c[3], c[0], p, q, v3(-1, 1, 0));
  if (detail < 2) { c.forEach((a, i) => { const e = c[(i + 1) % 4], d = v3(a.x + e.x - 2 * X, 0, a.z + e.z - 2 * Z); kit.quad(a, e, e.clone().setY(E - 0.16), a.clone().setY(E - 0.16), d); }); kit.quad(c[0].clone().setY(E - 0.16), c[1].clone().setY(E - 0.16), c[2].clone().setY(E - 0.16), c[3].clone().setY(E - 0.16), v3(0, -1, 0)); }
  if (detail === 0) { for (const [a, e] of [[p, q], [c[0], p], [c[1], p], [c[2], q], [c[3], q]]) kit.beam(a, e, 0.3, 0.2, UP, [true, true]); }
};

/** The gate before the door, 1858-61; with the iron ties that hold it to the portal. */
export const santaCruzArch: Builder = (own, it, land, detail, year) => cruzArch(measured('santaCruzArch', own, it, land).kit, detail, year);

/** The refectory's front to the street on the north: four tall windows, three buttresses pointed in plan between them, fifteen small square lights, a gabled turret at each end. By the state's sheet of about 1935 (the brief, part 13); that it was so before, a guess. */
function refectory(kit: MeshKit, ground: Ground, detail: Detail) {
  const S = 3.8, f = facade(kit, -56.9, -55.3, -1, 0), near = detail === 0, foot = Math.min(...[-14, -7, 0, 7, 14].map((u) => { const p = f.at(u, 0, 3); return ground(p.x, p.z); })) - 0.4, over: ReturnType<typeof v3> = v3(-0.6, 1, 0);
  for (const u of [-12.15, -4.05, 4.05, 12.15]) {
    const o = hole(u, 2.5, S + 1.6, S + 5.8, 0); if (detail === 2) { kit.material = 'dark'; f.fill(o, 0.06, 1); continue; }
    kit.material = 'stone'; f.fill({ ...o, half: 1.55, y0: o.y0 - 0.3, spring: o.spring + 0.3 }, 0.03, 1); kit.material = 'stoneOld'; f.fill({ ...o, half: 1.38, y0: o.y0 - 0.13, spring: o.spring + 0.13 }, 0.06, 1); kit.material = 'glass'; f.fill(o, 0.09, 1);
    if (near) { kit.material = 'iron'; for (const t of [-0.42, 0.42]) f.panel(u + t - 0.02, u + t + 0.02, o.y0, o.spring, 0.115); for (const y of [1, 2, 3]) f.panel(u - 1.25, u + 1.25, o.y0 + y * 1.05 - 0.02, o.y0 + y * 1.05 + 0.02, 0.11); }
  }
  for (const [u, high] of [[-8.1, 7.9], [0, 7.4], [8.1, 7]]) {
    const [a, b, t] = [-2.8, 2.8, 0].map((d, i) => (y: number) => f.at(u + d, y, i === 2 ? 3.1 : 0)), top = S + high, low = top - 1.1; kit.material = 'plaster';
    kit.quad(a(foot), t(foot), t(low), a(top), f.at(u - 1, 0, 1).sub(f.at(u, 0, 0))); kit.quad(b(foot), t(foot), t(low), b(top), f.at(u + 1, 0, 1).sub(f.at(u, 0, 0))); kit.material = 'stoneOld'; kit.tri(a(top), b(top), t(low), over);
  }
  if (detail < 2) for (let k = 0; k < 15; k++) { const u = (k - 7) * 2.1; kit.material = 'stone'; f.panel(u - 0.8, u + 0.8, S + 8.2, S + 9.8, 0.03); kit.material = 'glass'; f.panel(u - 0.6, u + 0.6, S + 8.4, S + 9.6, 0.06); }
  for (const s of [-1, 1]) {
    const u = s * 15.4, y = S + 10.7, w = 1.15, top = y + 1.7; kit.material = 'plaster'; f.panel(u - w, u + w, y, top, 0.12); kit.tri(f.at(u - w, top, 0.12), f.at(u + w, top, 0.12), f.at(u, top + 0.85, 0.12), f.out);
    for (const t of [-1, 1]) { const n = f.at(t, 0, 0).sub(f.at(0, 0, 0)); kit.material = 'plaster'; kit.quad(f.at(u + t * w, y, 0.12), f.at(u + t * w, y, -3), f.at(u + t * w, top, -3), f.at(u + t * w, top, 0.12), n); kit.material = 'tile'; kit.quad(f.at(u + t * (w + 0.2), top - 0.1, 0.25), f.at(u + t * (w + 0.2), top - 0.1, -4), f.at(u, top + 0.92, -4), f.at(u, top + 0.92, 0.25), n.add(v3(0, 1.4, 0))); }
    if (detail < 2) for (const [m, r, d] of [['stone', 0.66, 0.15], ['glass', 0.5, 0.18]] as const) { kit.material = m; kit.fan(Array.from({ length: near ? 12 : 8 }, (_, i) => { const t = i / (near ? 6 : 4) * Math.PI; return f.at(u + Math.cos(t) * r, y + 1.05 + Math.sin(t) * r, d); }), f.out); }
  }
}

const COAT = { wall: 'plaster', trim: 'trim', roof: 'tile' };
/** The Cloister of Silence with the old refectory, dormitory and chapter house round it, as they stand. look.state 'romanesque': the first cloister, until 1517. */
export const santaCruzCloister: Builder = (own, it, land, detail, year) => {
  const { kit, ground } = within('santaCruzCloister', own, it, land), C = CRUZ.court, floor = C.floor - Y;
  if (detail < 2) pierce(kit,year,18.3);
  const routeKit = within('santaCruzCloister',own,it,land).kit;
  if (detail < 2 && year >= 1535 && year < 1876) passages(routeKit,18.3,detail,[rise]);
  if (it.look?.state === 'romanesque') {
    passages(routeKit,18.3,detail,[west]);
    // a guess, small enough for the walled close of cruzWalls.ts: walks round a court beside the church, a range on the north and one on the east
    // Conjectural access to the well through one existing west bay.
    cloister(kit, [-31.8, -61.3, -10.4, -40.4], detail, { bays: [6, 6], westAccessX: -26.45, walk: 3.2, floor, arch: 'round', top: 3.9, roofTop: 5.3, outside: ['stoneOld', 'rf'] });
    for (const [b, faces] of [[[-42.4, -68.1, -35, -36.65], 'frl'], [[-42.55, -71.8, -6.65, -64.45], 'frbl']] as [Box, string][]) wing(kit, b, floor + 6.6, floor + 8.8, ground, detail, { wall: 'plaster', tile: 'tileOld', level: floor, faces, rows: [[1.6, 2.6, 0.25], [4.4, 5.7, 0.4]], arched: true });
    return;
  }
  const model = new MeshKit();
  const frame = measured('santaCruzCloister', own, it, land), brief = frame.kit; // (the roof of the walks ends 10.13 over its floor)
  if (detail < 2) pierce(brief,year,18.34,ORIGIN.x,ORIGIN.z);
  silenceCourt(brief, floor - ORIGIN.y, [-43 - X - ORIGIN.x, -51.2 - Z - ORIGIN.z, -5.6 - X - ORIGIN.x, -18.3 - Z - ORIGIN.z], floor + 10.1, detail, year);
  // the walks' own back walls where no range of theirs stands: to the church, and to the ranges on the square
  model.lift = C.floor; model.material = 'plaster';
  facade(model, -5.6, -34.75, 1, 0).panel(-16.45, 16.45, -3, 10.4, 0); facade(model, -24.3, -18.3, 0, 1).panel(-18.7, 18.7, -3, 10.4, 0);
  for (const f of [facade(model, -5.6, -34.75, 1, 0), facade(model, -24.3, -18.3, 0, 1)]) coping(f, f.out.x ? -16.45 : -18.7, f.out.x ? 16.45 : 18.7, 9.6, 10.4, 0.5, detail < 2);
  refectory(brief, frame.ground, detail);
  // The garden is higher than Silêncio. Close the strip from the back of
  // the surviving range to the shortened pools after the east wing went.
  if (year >= 1935 && year < COURT.from) {
    kit.material = 'stoneOld';
    kit.box(-23.7, (-85.1 - 83.5) / 2, -1, floor + 3.9, 16.5, (85.1 - 83.5) / 2 + 0.06);
  }
  // (the refectory's outer wall and eaves by the sheet of about 1935; its windows there are drawn by hand)
  const inner: Range[] = CLOISTER_RANGES.map((r, i) => ({ ...r, ...(i ? {} : { box: [-56.2, r.box[1], r.box[2], r.box[3]] as Range['box'], eaves: 12.35, ridge: 16.2, dress: 'f' }), ends: (['gable gable', 'gable gable', 'gable hip'][i].split(' ')) as unknown as Range['ends'], hide: '' }));
  // since the street of 1888 one long house stands in place of the two ranges by the garden: santa-cruz-works, cruzHouses.ts
  for (const [i,r] of inner.entries()) {
    if (i && year >= 1888) continue;
    // The lower lights were set from the range datum. Keep their sills
    // above the higher Manga paving without raising the eaves or upper rows.
    const sill = 24.075 + .8 - 18.3 + Y - r.lift;
    const rows = i && year >= 1533 ? r.rows?.map(([lo, hi, width], row) => {
      const up = row ? 0 : Math.max(0, sill - lo);
      return [lo + up, hi + up, width] as const;
    }) : r.rows;
    range(model, { ...r, rows }, detail === 0 ? 1 : detail, COAT);
  }
  borrow(kit, model);
};

/** The upper lights are blind. Ground-floor arches have a reverse face,
 * a paved walk and a wall at the back, without opening up the entire wing. */
function gallery(f: ReturnType<typeof facade>, half: number, foot: number, eaves: number,
  floor: number, height: number, plan: Arcade, windows: Hole[][], detail: Detail, year: number) {
  const { kit } = f, bay = 2 * half / plan.bays, ceiling = floor + height + .42;
  const doors = Array.from({ length: plan.bays }, (_, k) =>
    hole(-half + (k + .5) * bay, plan.opening, floor, floor + height, height < 3.4 ? 1.1 : 1.5))
    .filter((_,k) => openBay(plan, plan.axis === 'x' && plan.outward === -1 ? plan.bays - 1 - k : k, year));
  kit.material = 'plaster';
  if (detail === 2) {
    pierced(f, -half, half, foot, eaves, [doors, ...windows], detail);
    return;
  }
  const p = f.at(0, 0, -REVEAL), reverse = facade(kit, p.x, p.z, -f.out.x, -f.out.z);
  const segments = detail === 0 ? 8 : 4;
  f.wall(-half, half, foot, ceiling, doors, segments, { depth: REVEAL, reveal: 'stone' });
  reverse.wall(-half, half, floor - .1, ceiling, doors.map(o => ({ ...o, u: -o.u })).reverse(), segments, {});
  kit.material = 'stone';
  if (!detail) for (const door of doors) f.surround(door, .14, .08, 8);
  kit.material = 'plaster';
  pierced(f, -half, half, ceiling, eaves, windows, detail, { trim: 'stone', w: .14, depth: .5 });
  f.panel(-half, half, floor - .25, ceiling, -WALK_DEPTH);
  kit.material = 'stoneOld';
  f.block(-half, half, floor - .2, floor + .3, -WALK_DEPTH, -WALK_DEPTH + .07);
  for (const sign of [-1, 1]) {
    // Keep the return clear of the adjacent range's gable.
    const u = sign * (half - .035);
    kit.quad(f.at(u, floor, -REVEAL), f.at(u, floor, -WALK_DEPTH),
      f.at(u, ceiling, -WALK_DEPTH), f.at(u, ceiling, -REVEAL), v3(-sign * f.out.z, 0, sign * f.out.x));
  }
  kit.material = 'paving';
  f.block(-half, half, floor - .38, floor, -WALK_DEPTH, -REVEAL);
  kit.material = 'timber';
  f.block(-half, half, ceiling, ceiling + .1, -WALK_DEPTH, -REVEAL);
  for (let k = 1; !detail && k < plan.bays; k++) {
    const u = -half + k * bay;
    f.block(u - .09, u + .09, ceiling - .18, ceiling, -WALK_DEPTH, -REVEAL);
  }
}

/** The monastery's front on the square: the dormitory's gable, five bays, the tall block over an open porch, and the court of the gate behind them; from about 1530 until the town hall took its place in 1876. */
/** The porch before the monastery's door: half round, fluted columns under a straight entablature and a dome with a lantern, about 3.6 m wide and 5 m high (told by Mendanha in 1540; drawn by Magne in 1796: Alarcão 2022, Coimbra em 1537, pp. 91-93, figs 37-38). x, z: its middle on the wall. */
function domedPorch(kit: MeshKit, x: number, z: number, y: number, ground: Ground, detail: Detail) {
  const n = detail ? 9 : 18, low = Math.min(...[-2, 0, 2].map((u) => ground(x + u, z + 2.4)));
  kit.material = 'stone';
  for (let k = 0; k < 7; k++) { const top = y - k * 0.17; if (k && top < low) break; turned(kit, x, z, [[1.95 + k * 0.3, k ? top - 0.4 : low - 0.4], [1.95 + k * 0.3, top], [0, top]], n); }
  for (let k = 0; k < 6; k++) { const a = Math.PI * (0.06 + 0.88 * k / 5); turned(kit, x + Math.cos(a) * 1.55, z + Math.sin(a) * 1.55, [[0.21, y], [0.21, y + 0.2], [0.14, y + 0.28], [0.125, y + 2.3], [0.21, y + 2.48], [0.21, y + 2.6]], detail ? 5 : 8); }
  turned(kit, x, z, [[0, y + 2.6], [1.8, y + 2.6], [1.8, y + 2.95], [1.98, y + 3.08], [1.98, y + 3.18], [1.62, y + 3.2], [1.56, y + 3.65], [1.3, y + 4.15], [0.85, y + 4.5], [0.3, y + 4.66], [0.26, y + 5], [0.34, y + 5.04], [0, y + 5.35]], n);
}
export const santaCruzRanges: Builder = (own, it, land, detail, year) => {
  // its heights by the photographs of 1869 and about 1880 (the brief, part 9): eaves at 18.9 m over the church's sill beside it (the brief says 17.7: both photographs give more), 14.2 m beyond. By then the porch and the columns were gone
  const TALL = 18.9, LOW = 14.24, late = year >= 1860;
  const { kit, ground } = within('santaCruzRanges', own, it, land), R = MONASTERY.ranges, G = MONASTERY.gate, level = (l: number) => l - Y, back = -18.6 - Z;
  if (detail < 2) returnStair(within('santaCruzRanges',own,it,land).kit,20,detail);
  pierce(kit,year,20);
  passages(within('santaCruzRanges',own,it,land).kit,20,detail,[porch,parlour]);
  type W = { box: readonly [number, number, number, number]; lift: number; eaves: number; ridge: number };
  const put = (r: W, long: 'x' | 'z', windows: string, rows: readonly (readonly [number, number, number])[], bay: number, ends: readonly ['gable' | 'hip', 'gable' | 'hip'] = ['gable', 'gable'], z0?: number, faces = 'frbl', x1?: number) => {
    const b = mine(r.box), q: Box = [b[0], z0 ?? b[1], x1 ?? b[2], b[3]];
    wing(kit, q, level(r.lift + r.eaves), level(r.lift + r.ridge), ground, detail, { wall: 'plaster', long, ends, windows, faces, level: level(r.lift), rows, bay, trim: 'stone', back: 'door' });
    if (detail < 2) for (const [i, { f, half }] of boxFaces(kit, ...q).entries()) if (windows.includes('frbl'[i])) string(f, -half, half, level(r.lift + r.eaves) - 0.4, detail, { h: 0.35, d: 0.22, m: 'stone' });
  };
  put(R.dormitory, 'z', 'fl', [[1.5, 2.5, 0.5], [4.4, 5.3, 0.5], [6.8, 9, 0.62], [10.4, 12.7, 0.62]], 4, ['gable', 'gable'], back);
  // (their walls towards the court of the gate are the court's own, with its arches)
  { const b = mine(R.square.box), bay = late ? 3.4 : 4.5, rows = [[6.4, 7.3, 0.4], [8.3, 10.4, 0.6], [11.3, 13.3, 0.6]] as const, half = (b[2] - b[0]) / 2, n = Math.round((half * 2 - 1.2) / bay), w = (half * 2 - 1.2) / n;
    wing(kit, b, LOW, LOW + 2.7, ground, detail, { wall: 'plaster', long: 'x', windows: 'f', faces: 'frl', rows: late ? rows : rows.slice(1), bay, trim: 'stone', back: 'door' });
    const f = facade(kit, (b[0] + b[2]) / 2, b[3], 0, 1); if (detail < 2) for (const y of [7.9, 10.95, LOW - 0.36]) string(f, -half, half, y, detail, { h: 0.2, d: 0.1, m: 'stone' });
    // Magne, 1796. Five axes above six low lights. Keep the cross and
    // the small pedimented door to the nearest pre-demolition snapshot.
    if (!late && detail < 2) {
      for (let j = 0; j < 6; j++) {
        const a = (j - 2.5) * 3.75;
        kit.material = 'stone'; f.panel(a - 0.72, a + 0.72, 6.18, 7.32, 0.04);
        kit.material = 'dark'; f.panel(a - 0.57, a + 0.57, 6.32, 7.18, 0.08);
      }
      if (!detail) for (const [bottom, top] of rows.slice(1)) for (let j = 0; j < n; j++) {
        const a = (j - 2) * w;
        kit.material = 'iron';
        for (let i = -2; i <= 2; i++) f.panel(a + i * 0.2 - 0.023, a + i * 0.2 + 0.023, bottom, top, 0.105);
        for (let y = bottom + 0.32; y < top; y += 0.34) f.panel(a - 0.6, a + 0.6, y, y + 0.04, 0.11);
      }
      if (year >= 1777) {
        const a = -w / 2, t = -half + 1.12;
        kit.material = 'stone';
        for (const [r, low, high] of [[0.59, -1, 0.56], [0.44, 0.56, 2.36], [0.63, 2.36, 2.58], [0.49, 2.58, 2.85], [0.13, 2.85, 7.55]]) f.block(a - r, a + r, low, high, 0.8 - r, 0.8 + r);
        f.block(a - 0.83, a + 0.83, 6.58, 6.82, 0.67, 0.94);
        f.block(t - 0.96, t + 0.96, -0.5, 2.65, 0, 0.22);
        kit.material = 'door'; f.panel(t - 0.68, t + 0.68, 0, 2.37, 0.23);
        kit.material = 'iron'; f.panel(t - 0.025, t + 0.025, 0, 2.37, 0.24);
        kit.material = 'stone';
        for (const s of [-1, 1]) kit.beam(f.at(t + s * 1.05, 2.63, 0.19), f.at(t, 3.43, 0.19), 0.18, 0.34, f.out);
        // a shed on posts against the dormitory, under its first low lights, as on the same drawing; its depth is a guess
        const [l, r] = [-half - 9.6, -half - 4.9];
        kit.material = 'timber';
        for (const u of [l + 0.15, (l + r) / 2, r - 0.15]) kit.beam(f.at(u, -0.6, 1.95), f.at(u, 2.02, 1.95), 0.12, 0.12, f.out);
        kit.beam(f.at(l, 2.06, 1.95), f.at(r, 2.06, 1.95), 0.1, 0.12, UP);
        const roof = (u: number, h: number, o: number) => f.at(u, h, o), n = detail ? 1 : 12;
        kit.material = 'timber'; kit.quad(roof(l, 2.1, 2.15), roof(r, 2.1, 2.15), roof(r, 2.78, 0.06), roof(l, 2.78, 0.06), v3(0, -1, 0));
        for (let i = 0; i < n; i++) { const [a0, a1] = [l + (r - l) * i / n, l + (r - l) * (i + (detail ? 1 : 0.94)) / n]; kit.quad(roof(a0, 2.16, 2.15), roof(a1, 2.16, 2.15), roof(a1, 2.84, 0.06), roof(a0, 2.84, 0.06), UP); }
      }
    }
    // small iron balconies before its tall windows, as in 1869
    if (late && detail < 2) for (const y of [8.3, 11.3]) for (let k = 0; k < n; k++) { const u = -half + 0.6 + (k + 0.5) * w; kit.material = 'stone'; f.block(u - 0.72, u + 0.72, y - 0.14, y, 0.08, 0.5); if (detail) continue; kit.material = 'iron'; f.block(u - 0.7, u + 0.7, y + 0.9, y + 0.95, 0.43, 0.48); for (let i = 0; i <= 8; i++) f.panel(u - 0.7 + i * 0.172, u - 0.676 + i * 0.172, y, y + 0.9, 0.46); } }
  put(R.gateNorth, 'z', '', [], 4, ['gable', 'gable'], back, 'bl'); put(R.gateEast, 'x', '', [], 4, ['gable', 'gable'], back, 'rb');
  { const q = mine(R.square.box), x = mine(R.gateNorth.box)[2]; kit.material = 'plaster'; facade(kit, (q[0] + x) / 2, q[1], 0, -1).panel(-(x - q[0]) / 2, (x - q[0]) / 2, -1, LOW, 0); }
  // the tall block stands on five columns
  const P = mine(R.popes.box), p: Box = [P[0], P[1], P[2] + 0.3, P[3]], top = TALL, loft = level(R.popes.lift + 4), deep = 2.8;
  wing(kit, [p[0], p[1], p[2], p[3] - deep], top - 0.2, top, ground, detail, { wall: 'plaster', windows: 'b', faces: 'frb', rows: [[9, 10.5, 0.5], [12.6, 14.2, 0.5]], level: level(R.popes.lift), bay: 3.6, over: 0, back: 'door' });
  { const z0 = mine(R.square.box)[1], z1 = p[3] - deep; kit.material = 'plaster'; facade(kit, p[0], (z0 + z1) / 2, -1, 0).panel(-(z1 - z0) / 2, (z1 - z0) / 2, under(ground, p), top, 0); }
  tiled(kit, p, top, top + 1.9, 'z', detail, { ends: ['hip', 'hip'], wall: 'plaster' });
  const u: Box = [p[0], p[3] - deep, p[2], p[3]];
  for (const [i, { f, half }] of boxFaces(kit, ...u).entries()) { if (i === 2) continue; kit.material = 'plaster'; /* three windows close together on every floor, the lowest narrow and round-headed: Magne 1796 */ const at = (k: number, w: number, a: number, b: number, rise: number) => hole(k * 2.65 + (p[2] - p[0]) / 2 - 6.45, w, a, b, rise), three = [-1, 0, 1], out = i ? [] : [three.map((k) => at(k, 1.35, 11.8, 14.3, 0)), three.map((k) => at(k, 1.35, 15.05, 17.3, 0))], o = { back: 'door', trim: 'stone', w: 0.2, depth: 0.25 } as const;
    if (late) { /* a plain wall to the ground: two doors and small barred windows over them were seen */ const low = under(ground, p), y = Math.max(0.6, ...[-1, 1].map((k) => ground(u[2] - 6.45 + k * 2.65, u[3] + 0.5))); pierced(f, -half, half, low, top, i ? [] : [[-1, 1].map((k) => at(k, 1.15, y, y + 2.7, 0)), [-1, 1].map((k) => at(k, 1.1, 6, 7.5, 0)), ...out], detail, o); if (detail < 2) for (const y of [11.45, 14.75, top - 0.36]) string(f, -half, half, y, detail, { h: 0.2, d: 0.1, m: 'stone' }); continue; }
    kit.material = 'plaster'; pierced(f, -half, half, loft, top, i ? [] : [[...three.map((k) => at(k, 0.6, k ? 6.2 : 7.1, k ? 9.6 : 8.95, 0.3)), at(2, 0.96, 7, 8.54, 0)], ...out], detail, o); if (detail < 2) for (const y of [loft, 11.45, 14.75]) string(f, -half, half, y, detail, { h: 0.3, d: 0.12, m: 'stone' }); }
  if (!late) { kit.material = 'timber'; flat(kit, u, loft, v3(0, -1, 0)); }
  if (late) { /* nothing stands open below */ } else if (detail < 2) for (let k = 0; k < 5; k++) { kit.material = 'stone'; const x = u[0] + 0.55 + k * (u[2] - u[0] - 1.1) / 4; turned(kit, x, u[3] - 0.42, [[0.42, -1.2], [0.42, 0.3], [0.3, 0.45], [0.27, loft - 0.4], [0.42, loft]], detail ? 5 : 8); }
  else { kit.material = 'plaster'; facade(kit, (u[0] + u[2]) / 2, u[3] - 0.4, 0, 1).block(-0.4, 0.4, -1, loft, -0.4, 0); }
  if (!late && detail < 2) {
    const f = facade(kit, (u[0] + u[2]) / 2, u[1], 0, 1);
    for (const a of [hole(-1.6, 1.38, 0, 2.64), hole(5.58, 1.05, 0, 2.28, 0), hole(-5.4, 1.25, 0.86, 2.83, 0), hole(2.42, 0.92, 1.16, 2.86, 0)]) {
      kit.material = a.y0 ? 'dark' : 'door'; f.fill(a, 0.04, 8);
      kit.material = 'stone'; f.surround(a, 0.14, 0.09, 8, !!a.y0);
      if (!detail && a.y0) {
        kit.material = 'iron';
        for (let x = a.u - a.half + 0.14; x < a.u + a.half; x += 0.16) f.panel(x, x + 0.04, a.y0, a.spring, 0.07);
      }
    }
  }
  // arches round the court of the gate
  const court = mine([G.x0, G.z0, G.x1, G.z1]), y = level(G.floor);
  kit.material = 'paving'; flat(kit, court, y + 0.05);
  // Mendanha, 1540: well at the centre of the open court. Shape estimated.
  if (!late && !detail) {
    kit.material='stoneOld';
    turned(kit,-29.85,-18.3,[[.8,.44],[.8,.58],[.72,.63],[.72,1.21],[.79,1.24],[.79,1.37],[.54,1.37],[.54,.48]],12);
    kit.material='dark'; turned(kit,-29.85,-18.3,[[.54,.49],[0,.49]],12);
  }
  for (const [i, { f, half }] of courtSides(kit, ...court).entries()) {
    const w = half * 2 / 4, t = i === 1 ? TALL : i === 2 ? LOW : y + G.tops[i];
    gallery(f, half, y - .5, t, y + .05, 3.55, gateWalks[i],
      [Array.from({ length: 4 }, (_, k) => hole(-half + (k + .5) * w, 1.1, y + 5.6, y + 7.6, 0))], detail, year);
  }
  if (detail === 2) return;
  // the door from the square, under its domed porch, close to the tall block; and the dormitory's round light
  const g = facade(kit, 0, mine(R.square.box)[3], 0, 1), door = hole(mine(R.popes.box)[0] - 2.05, 1.7, level(R.square.lift), level(R.square.lift) + 3.1, 0);
  kit.material = 'stone'; g.fill({ ...door, half: 1.35, spring: door.spring + 0.4 }, 0.06, 2); kit.material = 'door'; g.fill(door, 0.1, 2); if (!late) domedPorch(kit, door.u, mine(R.square.box)[3], 0.62, ground, detail);
  const D = mine(R.dormitory.box), e = facade(kit, (D[0] + D[2]) / 2, D[3], 0, 1), ey = level(R.dormitory.lift + R.dormitory.eaves) + 1.9;
  // The mapped edge of Largo de Sansão stops short of the recessed front.
  // Return the pavement up to each wall, including the doors behind the columns.
  kit.material = 'paving';
  for (const [left, right, wall] of [[D[0], D[2], D[3]], [D[2], p[0], mine(R.square.box)[3]], [p[0], p[2], late ? p[3] : u[1]]]) {
    const n = Math.ceil((right - left) / 2);
    const point = (i: number, d: number) => {
      const x = left + (right - left) * i / n, z = wall + d;
      return v3(x, ground(x, z) + 0.045, z);
    };
    for (let i = 0; i < n; i++) for (let j = 0; j < (wall === u[1] ? 4 : 3); j++)
      kit.quad(point(i, j), point(i + 1, j), point(i + 1, j + 1), point(i, j + 1), UP);
  }
  if (!late) {
    kit.material = 'stone';
    for (const s of [-1, 1]) {
      const t = s * 3.7;
      e.block(s * 5.65 - 0.44, s * 5.65 + 0.44, -0.6, ey - 2, 0, 0.22);
      e.block(s * 5.65 - 0.5, s * 5.65 + 0.5, ey - 2.42, ey - 2, 0, 0.34);
      for (const k of [-1, 1]) kit.beam(e.at(t + k * 0.93, 14.19, 0.12), e.at(t, 14.76, 0.12), 0.16, 0.24, e.out);
    }
    e.block(-1.32, 1.32, 11.55, 14.78, 0, 0.12);
    kit.material = 'door'; e.panel(-1.07, 1.07, 11.7, 14.55, 0.14);
    kit.material = 'iron';
    for (let k = -4; k <= 4; k++) e.panel(k * 0.23 - 0.025, k * 0.23 + 0.025, 11.7, 14.55, 0.16);
  }
  for (const [m, r, d] of [['stone', 0.95, 0.05], ['glass', 0.66, 0.09]] as const) { kit.material = m; kit.fan(Array.from({ length: 10 }, (_, k) => e.at(Math.cos(k * Math.PI / 5) * r, ey + Math.sin(k * Math.PI / 5) * r, d)), e.out); }
};

/**
 * The fountain of the Manga garden: a domed temple on eight columns, four round chapels joined to it by flying arches, eight pools beside four paths.
 * Measured: the sections, plan and fronts of 1957 (sites/coimbra-timeline/images/gaps1, SIPA DES.00011151, 11154); profile points are radius, height over the
 * beds. Where it stands, how far the pools reach and the garden since 1957: mangaFrame.ts, mangaCourt.ts. The chapels are ochre on the colour cards of the 1960s and
 * as dark against the white ranges on the photographs of 1943 and 1944; white before the works of 1935 to 1939. Since those works only a low round rim lies in the middle of the temple (the section of 1957, gaps1-210; gaps1-114, 1944; the cards); the basin of before is a guess. Its own frame: the temple is 9.7 m behind the front.
 */
export const mangaGarden: Builder = (own, it, land, detail, year) => {
  const { kit, ground } = standing('mangaGarden', own, it, land), z = -9.7, arm = 4.8, near = detail === 0, T = detail === 2, FLOOR = 1.07, wall = year >= 1936 ? 'ochre' : 'white', n = [24, 12, 8][detail];
  if (year >= 1888 && !T) {
    for (const [a,b,h] of gardenSteps(year)) {
      kit.material = 'stoneOld';
      kit.box((a+b)/2+23.6,z,-2.5,h-24.1,(b-a)/2+.002,1.02);
    }
  }
  // the temple
  kit.material = 'stone';
  turned(kit, 0, z, T ? [[3, -1], [3, FLOOR], [2.3, FLOOR], [2.3, 5.2]] : [[3, -1.2], [3, FLOOR - 0.12], [3.08, FLOOR - 0.12], [3.08, FLOOR], [0, FLOOR + 0.01]], n);
  if (!T) for (let k = 0; k < 8; k++) {
    // in pairs beside the diagonals
    const a = (Math.floor(k / 2) + 0.5) * Math.PI / 2 + (k % 2 ? 1 : -1) * 0.31, x = Math.cos(a) * 2.25, w = z + Math.sin(a) * 2.25;
    turned(kit, x, w, near ? [[0.3, FLOOR], [0.3, 1.55], [0.24, 1.6]] : [[0.28, FLOOR], [0.28, 1.6]], 4, Math.PI / 4 - a);
    turned(kit, x, w, near ? [[0.23, 1.58], [0.175, 1.7], [0.15, 4.75], [0.16, 4.8], [0.27, 5.12], [0.27, 5.24]] : [[0.18, 1.6], [0.17, 5.24]], near ? 8 : 4);
  }
  if (!T) { turned(kit, 0, z, year >= 1936 ? [[1.3, FLOOR], [1.3, FLOOR + 0.14], [1.06, FLOOR + 0.14], [1.06, FLOOR + 0.02], [0, FLOOR + 0.02]] : [[0.5, FLOOR], [0.5, 1.5], [0.3, 1.6], [0.3, 1.9], [0.85, 2.15], [0.85, 2.25], [0, 2.26]], near ? (year >= 1936 ? 24 : 12) : 6); turned(kit, 0, z, [[0, 5.23], [2.55, 5.24], [2.55, 5.72], [2.65, 5.8], [2.9, 6.0], [2.9, 6.08], [2.6, 6.12]], n); }
  kit.material = 'stoneOld'; turned(kit, 0, z, T ? [[2.9, 5.2], [2.6, 6.3], [1.9, 7.7], [0.8, 8.35]] : near ? [[2.6, 6.1], [2.62, 6.6], [2.42, 7.05], [2.1, 7.45], [1.82, 7.75], [1.5, 8], [1.15, 8.2], [0.82, 8.33]] : [[2.6, 6.1], [2.6, 6.6], [2.1, 7.45], [1.5, 8], [0.8, 8.33]], n);
  kit.material = wall;
  if (!near) turned(kit, 0, z, [[0.79, 8.3], [0.79, 10.1]], 8, Math.PI / 8);
  else for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4, r = 0.79 * Math.cos(Math.PI / 8), w = 0.79 * Math.sin(Math.PI / 8);
    const f = facade(kit, Math.sin(a) * r, z + Math.cos(a) * r, Math.sin(a), Math.cos(a));
    kit.material = wall;
    f.wall(-w, w, 8.27, 10.1, [hole(0, 0.34, 8.65, 9.72)], 6, { depth: 0.16, reveal: 'stone', back: 'dark' });
    kit.material = 'stone'; f.block(-0.22, 0.22, 8.57, 8.65, 0, 0.06);
  }
  kit.material = 'stone'; turned(kit, 0, z, T ? [[0.9, 10.1], [0, 12]] : [[0.79, 10.05], [0.93, 10.13], [0.72, 10.35], [0.5, 10.7], [0.2, 11.4], [0.07, 11.8], [0.13, 11.95], [0, 12.15]], 8, Math.PI / 8);
  if (near) { kit.material = 'stone'; for (let k = 0; k < 4; k++) { const a = (k + 0.5) * Math.PI / 2; for (const s of [-0.31, 0.31]) turned(kit, Math.cos(a + s) * 2.67, z + Math.sin(a + s) * 2.67, [[0.1, 6.08], [0.07, 6.2], [0.15, 6.38], [0.06, 6.55], [0, 6.65]], 6); } }
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    // a chapel: its wall, bell-shaped cap and lantern
    const tx = a * arm, tz = z + b * arm, q = Math.atan2(-b, -a), at = (r: number, h: number) => v3(a * r * Math.SQRT1_2, h, z + b * r * Math.SQRT1_2);
    kit.material = wall; turned(kit, tx, tz, [[1.65, -1.2], [1.65, 4.8]], near ? 20 : T ? 6 : n);
    kit.material = 'stone'; if (!T) turned(kit, tx, tz, [[1.65, 4.55], [1.82, 4.75], [1.82, 4.87], [1.7, 4.92]], near ? 20 : n);
    kit.material = 'stoneOld'; turned(kit, tx, tz, T ? [[1.82, 4.8], [0.85, 5.9], [0, 9]] : [[1.75, 4.88], [1.25, 5.35], [0.85, 5.9], [0.6, 6.35], [0.45, 6.8]], near ? 20 : T ? 6 : n);
    if (T) continue;
    kit.material = wall; turned(kit, tx, tz, [[0.47, 6.75], [0.47, 7.75]], 8); kit.material = 'stone'; turned(kit, tx, tz, [[0.47, 7.7], [0.6, 7.86], [0.32, 8.25], [0.12, 8.8], [0.06, 9.0], [0.1, 9.1], [0, 9.25]], 8);
    if (near) { kit.material = 'dark'; for (let k = 0; k < 4; k++) { const e = (k + 0.5) * Math.PI / 4 * 2 - Math.PI / 8, f = facade(kit, tx + Math.cos(e) * 0.44, tz + Math.sin(e) * 0.44, Math.cos(e), Math.sin(e)); f.panel(-0.09, 0.09, 6.95, 7.6, 0.02); } }
    const f = facade(kit, tx + Math.cos(q) * 1.63, tz + Math.sin(q) * 1.63, Math.cos(q), Math.sin(q));
    kit.material = 'door'; f.fill({ u: 0, half: 0.4, y0: FLOOR, spring: 2.75, rise: 0.02 }, 0.06, 2);
    if (near) for (const e of [q + Math.PI * 0.72, q - Math.PI * 0.72]) { const g = facade(kit, tx + Math.cos(e) * 1.63, tz + Math.sin(e) * 1.63, Math.cos(e), Math.sin(e)); kit.material = 'stone';
      g.block(-0.4, 0.4, 2.81, 4.58, -0.12, 0.035);
      for (const s of [-1, 1]) kit.quad(g.at(s * 0.2, 2.95, 0.04), g.at(s * 0.2, 4.43, 0.04), g.at(s * 0.34, 4.55, 0.14), g.at(s * 0.34, 2.83, 0.14), g.out);
      kit.material = 'dark'; g.panel(-0.2, 0.2, 2.95, 4.43, 0.04); }
    // the bridge over the water, and the flying arch: straight above, a quarter round below
    kit.material = 'stone'; kit.beam(at(2.9, FLOOR - 0.16), at(5.3, FLOOR - 0.16), 1.1, 0.3, UP);
    const m = near ? 8 : 3, half = 0.42, sx = -b * Math.SQRT1_2 * half, sz = a * Math.SQRT1_2 * half, up = (t: number) => at(2.75 + 2.65 * t, 6 - 1.4 * t), low = (t: number) => at(2.75 + 2.58 * Math.sin(t * Math.PI / 2), 3.2 + 2.1 * Math.cos(t * Math.PI / 2)), side = v3(sx, 0, sz), off = (p: ReturnType<typeof v3>, k: number) => p.clone().addScaledVector(side, k);
    kit.material = wall;
    for (let i = 0; i < m; i++) {
      const [s, t] = [i / m, (i + 1) / m], [A, B, C, D] = [low(s), low(t), up(t), up(s)];
      for (const k of [-1, 1]) kit.quad(off(A, k), off(B, k), off(C, k), off(D, k), side.clone().multiplyScalar(k));
      kit.quad(off(D, -1), off(C, -1), off(C, 1), off(D, 1), UP); kit.quad(off(A, -1), off(B, -1), off(B, 1), off(A, 1), v3(0, -1, 0).addScaledVector(v3(a, 0, b), -0.7));
    }
  }
  // the pools, two by two beside the paths, in their stone kerbs
  const arms = poolArms(year), LX = arms.south, K = 0.35;
  // The former bed of the Runa falls away beneath the west end. Give the
  // pools and paths a continuous garden terrace with a closed retaining face.
  const terrace: Box = [-LX, z - arms.east, LX, z + arms.west];
  if (year >= 1940 && year < 1985) mangaSlope(kit, ground, z, detail);
  if (year >= COURT.from) mangaCourt(kit, ground, z, year, detail);
  else { kit.material = 'lawn'; flat(kit, terrace, 0); }
  // Close the heads of the channels beneath the four diagonal bridges.
  if (!T) {
    kit.material = 'water';
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      const at = (u: number, v: number) => v3(a * u, 0.1, z + b * v);
      kit.quad(at(1.4, 1.4), at(3.05, 1.4), at(3.05, 3.05), at(1.4, 3.05), UP);
      kit.tri(at(3.05, 3.05), at(4.1, 3.05), at(3.05, 4.1), UP);
    }
  }
  kit.material = 'stoneOld';
  if (year < COURT.from) for (const { f, half } of boxFaces(kit, ...terrace)) {
    const n = near ? 12 : 1;
    for (let i = 0; i < n; i++) {
      const l = half * (2 * i / n - 1), r = l + 2 * half / n;
      const bottom = (u: number) => {
        const q = f.at(u, 0, 0);
        return f.at(u, Math.min(-0.3, ground(q.x, q.z) - 0.65), 0);
      };
      kit.quad(bottom(l), bottom(r), f.at(r, 0, 0), f.at(l, 0, 0), f.out);
    }
  }
  for (const a of [-1, 1]) for (const b of [-1, 1]) for (const turn of [0, 1]) {
    // `turn`: the pools beside the paths to the north and south
    const L = turn ? LX : b > 0 ? arms.west : arms.east, at = (u: number, v: number, h: number) => turn ? v3(b * v, h, z + a * u) : v3(a * u, h, z + b * v), kerb = (u0: number, v0: number, u1: number, v1: number) => { const [p, r] = [at(u0, v0, 0), at(u1, v1, 0)], [x0, x1] = [Math.min(p.x, r.x), Math.max(p.x, r.x)], [z0, z1] = [Math.min(p.z, r.z), Math.max(p.z, r.z)]; kit.box((x0 + x1) / 2, (z0 + z1) / 2, -0.8, 0.22, (x1 - x0) / 2, (z1 - z0) / 2); };
    kit.material = 'water'; kit.quad(at(1.4, 3.05, 0.1), at(4.1, 3.05, 0.1), at(4.1, L - K, 0.1), at(1.4, L - K, 0.1), UP);
    if (!detail) ripple(kit, at(2.75, 4.38, 0.1), 1.2);
    if (T) continue;
    kit.material = 'stone'; kerb(1.1, 3.05, 1.1 + K, L); kerb(4.4 - K, 5.6, 4.4, L); kerb(1.1, L - K, 4.4, L);
  }
  if (T) return;
  // four flights up between low cheeks
  for (const [ox, oz] of [[0, 1], [0, -1], [1, 0], [-1, 0]] as const) {
    const f = facade(kit, ox * 2.9, z + oz * 2.9, ox, oz), m = near ? 7 : 3, run = 2.1;
    kit.material = 'stone'; for (let i = 0; i < m; i++) f.block(-0.9, 0.9, -0.8, FLOOR * (m - i) / m, 0, run * (i + 1) / m);
    for (const s of [-1, 1]) {
      const a = s * 1.02 - 0.12, b = a + 0.24, high = FLOOR + 0.18, end = run + 0.1;
      f.block(a, b, -0.8, 0.36, 0, end);
      kit.quad(f.at(a, high, 0), f.at(b, high, 0), f.at(b, 0.36, end), f.at(a, 0.36, end), UP);
      for (const t of [-1, 1]) {
        const x = t > 0 ? b : a;
        kit.tri(f.at(x, 0.36, 0), f.at(x, high, 0), f.at(x, 0.36, end), v3(t * oz, 0, -t * ox));
      }
    }
  }
  kit.material = 'paving';
  for (const q of [[-1.1, z - arms.east, 1.1, z - 3], [-1.1, z + 3, 1.1, z + arms.west], [-LX, z - 1.1, -3, z + 1.1], [3, z - 1.1, LX, z + 1.1]] as Box[]) flat(kit, q, 0.06);
};
/** The ranges round the Manga garden, from the 1530s: the wings to the south and east (pulled down in the 1930s); look.wing 'north': the one that went for a street in 1888. */
export const mangaRanges: Builder = (own, it, land, detail, year) => {
  const north = it.look?.wing === 'north', { kit, ground } = within(north ? 'mangaNorth' : 'mangaRanges', own, it, land), M = MONASTERY.manga, floor = M.floor - Y;
  if (!north) {
    // Keep a continuous walk from the end of each arm to its arcade.
    // After 1888 the north edge is exposed to the new street.
    const left = year < 1888 ? -43.1 : -40.2;
    kit.material = 'paving';
    kit.box((left - 4.05) / 2, -101.2, -1, floor - 0.025, (-4.05 - left) / 2, 17.76);
    // The last full bay projects beyond the shortened garden after 1888.
    if (year >= 1888) kit.box(-39.7, -117.85, -1, floor - .025, .85, 1.05);
  }
  // each wing: its box, the side that looks into the garden, and from where to where the arches go
  const wings: [Box, 'f' | 'r' | 'b' | 'l'][] = north ? [[mine([-49.6, -100.3, -42.8, -64.3]), 'r'], [mine([-57, -80, -49, -64.3]), 'l']] : [[mine([-49.6, -111.8, -1.8, -100]), 'f'], [mine([-3.9, -100.3, 2, -64.4]), 'l']];
  for (const [b, inner] of wings) {
    const long = b[2] - b[0] > b[3] - b[1] ? 'x' : 'z', deep = Math.min(b[2] - b[0], b[3] - b[1]), garden = !(north && b[0] < mine([-56, 0, 0, 0])[0]);
    // Barbosa Lima / Pedroso (books-115): small attic lights over the two
    // flanks in the 19th century. East range raised after secularisation
    // (Lobo, p. 21). The date of the transition and heights are estimates.
    const raised = garden && year >= 1860, eaves = floor + (raised ? 9.55 : 6.9);
    const rows = [[1.6, 2.9, 0.5], [4.3, 5.9, 0.55], [7.6, 8.44, 0.42]] as const;
    const faces = garden ? 'frbl'.replace(inner, '') : 'frbl';
    wing(kit, b, eaves, eaves + deep * 0.27, ground, detail, { wall: 'plaster', long, windows: faces, faces, rows: raised ? rows : rows.slice(0, 2), level: floor, bay: 4.4, back: 'door' });
    if (!garden) continue;
    const { f, half } = boxFaces(kit, ...b)['frbl'.indexOf(inner)], n = Math.round(half * 2 / 4.4), w = half * 2 / n, at = (k: number) => -half + (k + 0.5) * w;
    const openings = [Array.from({ length: n }, (_, k) => hole(at(k), 1.1, floor + 4.3, floor + 5.9, 0))];
    if (raised) openings.push(Array.from({ length: n }, (_, k) => hole(at(k), 0.84, floor + 7.6, floor + 8.44, 0)));
    gallery(f, half, under(ground, b), eaves, floor - .025, 3.225,
      mangaWalks[north ? 0 : inner === 'f' ? 1 : 2], openings, detail, year);
    if (raised && detail < 2) for (const h of [3.7, 6.81, 9.28]) string(f, -half, half, floor + h, detail, { h: 0.15, d: 0.12, m: 'stone' });
  }
};

/**
 * The church of about 1150-1507: its place is known, its form a guess, so a plain mass. Its outline by J. de Alarcão 2022, Coimbra em 1537, fig. 22: a front 18.4 m wide,
 * a body of 14, a block of side chapels of 23.6, 49 m in all; one nave (A. Nogueira Gonçalves; other scholars have three) behind a porch tower with a low spire.
 */
// The early adros met the level of Sansão (Praça Oito de Maio, p. 3).
// Carry the sill to the square over the DEM. The slope and joints are
// interpolation between two doors, before the C16 change of level.
function earlyAdros(kit: MeshKit, ground: Ground, detail: Detail) {
  const count = [22, 11, 6][detail], rows = detail === 0 ? 8 : 4;
  const point = (i: number, j: number) => {
    const x = -16.3 + i * 25.3/count, t = j/rows, z = 1.16 + 6.9*t;
    const apron = Math.max(0, (t-.16)/.84);
    const y = Math.max(-.035, ground(x,1.2)+.13) * (1-apron) + (ground(x,z)+.155) * apron;
    return v3(x, Math.max(y,ground(x,z)+.125), z);
  };
  for (let i=0; i<count; i++) for (let j=0; j<rows; j++) {
    const a=point(i,j), b=point(i+1,j), c=point(i+1,j+1), d=point(i,j+1);
    kit.material = j===1 || j===rows-1 || i===0 || i===count-1 ? 'stoneOld' : 'paving';
    kit.quad(a,b,c,d,UP);
    const edge = (p: typeof a, q: typeof a, nx: number, nz: number) =>
      kit.quad(p,q,v3(q.x,ground(q.x,q.z)-.3,q.z),v3(p.x,ground(p.x,p.z)-.3,p.z),v3(nx,0,nz));
    if (!i) edge(a,d,-1,0);
    if (!j) edge(a,b,0,-1);
    if (i===count-1) edge(b,c,1,0);
    if (j===rows-1) edge(c,d,0,1);
  }
}

function firstChurch(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  const foot = under(ground, [-11.8, -49, 11.8, 0]), W = 11.8, N = 7, front = -3.7, cross = -19.6, back = -37.3, stone = 'stoneOld', small = (n: number, half: number, y0: number, y1: number) => Array.from({ length: n }, (_, k) => hole(-half + (k + 0.5) * half * 2 / n, 0.45, y0, y1));
  for (const s of [-1, 1]) {
    // the outer bodies of the front, the recesses beside the porch
    for (const [x0, x1, z, top] of [[5.6, 9.2, 0, 13], [4.2, 5.6, -0.8, 12.4]] as const) { const b: Box = s < 0 ? [-x1, front, -x0, z] : [x0, front, x1, z]; for (const [i, { f, half }] of boxFaces(kit, ...b).entries()) { kit.material = stone; pierced(f, -half, half, foot, top, i || z ? [] : [[hole(0, 0.45, 5, 6.8)]], detail); kit.material = stone; parapet(f, -half, half, top, 0.4, detail); } kit.material = 'paving'; flat(kit, b, top); }
    // the nave; beside its hind part the chapels under a lean-to
    const n = facade(kit, s * N, (front + back) / 2, s, 0), half = (front - back) / 2, b: Box = s < 0 ? [-W, back, -N, cross] : [N, back, W, cross], f = facade(kit, s * W, (back + cross) / 2, s, 0), l = (cross - back) / 2;
    kit.material = stone; pierced(n, -half, half, foot, 12.2, [small(6, half - 1, 9.8, 11.4)], detail); corbels(n, -half, half, 11.95, detail);
    kit.material = stone; pierced(f, -l, l, foot, 7, [small(3, l, 3.6, 5.4)], detail); corbels(f, -l, l, 6.75, detail);
    for (const [z, k] of [[back, -1], [cross, 1]]) { kit.material = stone; facade(kit, s * (W + N) / 2, z, 0, k).panel(-(W - N) / 2, (W - N) / 2, foot, 7, 0); }
    leanTo(kit, b, s < 0 ? 'l' : 'r', 7, 9, detail, { wall: stone, tile: 'tileOld' });
  }
  kit.material = stone; for (const [z, k] of [[front, 1], [back, -1]]) facade(kit, 0, z, 0, k).panel(-N, N, foot, 12.2, 0);
  tiled(kit, [-N, back, N, front], 12.2, 14.6, 'z', detail, { wall: stone, tile: 'tileOld' });
  for (const [x, r, top, peak, straight] of [[0, 3.15, 8.6, 10.6, 8.5], [-5.5, 2.2, 6, 7.4, 5], [5.5, 2.2, 6, 7.4, 5]]) { kit.material = stone; apse(kit, x, back, r, foot, top, detail, { straight, peak, rows: [{ y0: 3, top: 4.8, w: 0.45 }], roof: 'tileOld', every: 4 }); }
  // the bell gable of 1312 stood behind the chancel: here on the gable over it, its place and look a guess
  if (year >= 1312 && detail < 2) { kit.material = stone; bellGable(facade(kit, 0, back + 0.4, 0, -1), 0, 2, 13.9, 2.6, detail, 1); }
  // the porch tower: a round-headed door, a belfry, a low spire
  const T: Box = [-4.2, -4.6, 4.2, 1.2], top = 17.2;
  for (const [i, { f, half }] of boxFaces(kit, ...T).entries()) {
    const door: Hole = { u: 0, half: 1.9, y0: 0, spring: 3.2, rise: 1.9 };
    kit.material = stone; if (i === 0 && detail === 0) { f.wall(-half, half, foot, 7, [door], 10); f.panel(-half, half, 7, 13.4, 0); } else f.panel(-half, half, i === 2 ? 11 : foot, 13.4, 0);
    if (i === 0) {
      orders(f, door, 2, 0.4, 0.3, detail);
      // Conjectural plain leaves within the two orders. No sculptural programme survives.
      if (detail === 0) {
        kit.material = 'timber';
        for (let j = -5; j <= 5; j++) {
          const u = j * 0.23, h = door.spring + Math.sqrt(1.3 ** 2 - (Math.abs(u) + 0.02) ** 2);
          f.block(u - 0.016, u + 0.016, 0.01, h, -1.2, -1.172);
        }
        kit.material = 'iron';
        for (const s of [-1, 1]) for (const y of [0.55, 2.76]) f.block(s * 0.8 - 0.47, s * 0.8 + 0.47, y, y + 0.075, -1.17, -1.14);
      }
    }
    kit.material = stone; pierced(f, -half, half, 13.4, top, [[-1.4, 1.4].map((u) => hole(u, 1.0, 14.2, 16.3))], detail, { depth: 0.6 });
    if (i === 0 && detail < 2) { kit.material = 'dark'; f.fill(hole(0, 0.7, 8.6, 10.6), 0.05, 5); }
    corbels(f, -half, half, top - 0.25, detail);
  }
  kit.material = 'tileOld'; pyramid(kit, T, top, 20.3, 0.4, detail);
  if (year >= 1395) earlyAdros(kit, ground, detail);
  else flight(facade(kit, 0, T[3], 0, 1), 0, 2.4, 0, ground, detail, { landing: 1.2 });
}
