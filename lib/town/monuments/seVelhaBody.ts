import { DOWN, UP, facade, turned, v3, type Facade, type MeshKit } from './medievalKit.ts';
import { flat, flight, hole, parapet, tiled, type Hole, type P2, type Rows, type Teeth } from './medievalParts.ts';
import { along, archivolt, battlement, bead, beads, face, hoop, merlon, ragged, shaft, stones, type Stones } from './seVelhaParts.ts';
import { BEHIND, mirror, plinth } from './seVelhaFront.ts';
import { upright } from '../glazing.ts';
import type { Detail } from '../build.ts';
import type { Ground } from '../city.ts';

// The long walls of the old cathedral, its transept, its east end with three apses and the gallery, its roofs.
// MEASURED: dossiers/se-velha-brief.md, sections 3, 6, 7 and 9. GUESSED: the north door before the 1530s, the twin of the north apse on the south till 1566.

/** The top of the walls; how far the nave and the arms of the transept reach to the sides; the east wall and its middle, which stands forward. */
export const WALL = 17.15;
const NAVE = 9.95, NORTH = 12.55, SOUTH = 12.75, EAST = -37.4, FORE = -38.3;
/** The buttresses of the nave, along z. */
const PIERS = [-23.95, -18.95, -13.85, -8.7];
/** The nave's windows, one to a bay. */
const BAYS = [-26, -21.1, -16.05, -11.1, -6.1];
/** Bishop Jorge de Almeida's garland of stone flames at the foot of the tower, over the gallery; taken off in 1932 (a photograph of 1929). */
const GARLAND: Teeth = { w: 0.42, gap: 0.2, h: 0.4, thick: 0.25, peak: 0.45 };
/** Merlons between the buttresses' own, along z (east of the carved door four, as on the photograph of 2026 and on the south side; the brief lists three). */
const TEETH_N = [-4.8, -5.8, -6.9, -7.9, -9.7, -10.7, -11.7, -12.6, -20, -21, -22, -22.95, -24.9, -25.9, -26.9], TEETH_MID = [-14.9, -15.9, -17, -18, -20], TEETH_S = [-4.9, -5.8, -6.8, -7.8, -9.7, -10.7, -11.8, -12.9, -15, -16.1, -17.2, -18.2, -20, -21, -22, -22.9, -24.9, -26, -27.2];

/** An outline of wall, left to right as seen from outside, in three heights: the black foot, the wall with its openings, the grey top. */
function run(kit: MeshKit, path: readonly P2[], m: Stones, foot: number, base: number, top: number, detail: Detail, open?: (f: Facade, half: number, a: P2, b: P2) => boolean, grey = 13, gap?: readonly [number, number]) {
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]], { f, half } = face(kit, a, b);
    kit.material = m.foot; const cutAt = gap && Math.abs(f.out.x) > 0.5 && Math.min(a[1], b[1]) < gap[0] && Math.max(a[1], b[1]) > gap[1] ? gap.map((z) => (z - (a[1] + b[1]) / 2) * -Math.sign(f.out.x)).sort((p, q) => p - q) : undefined;
    if (cutAt) { f.panel(-half, cutAt[0], foot, base, 0); f.panel(cutAt[1], half, foot, base, 0); f.panel(cutAt[0], cutAt[1], foot, -0.5, 0); } else f.panel(-half, half, foot, base, 0);
    kit.material = m.wall; if (!open?.(f, half, a, b)) f.panel(-half, half, base, grey, 0);
    if (detail < 2) ragged(f, -half, half, grey, grey + 1.6, m.wall, m.high); kit.material = m.high; f.panel(-half, half, detail < 2 ? grey + 1.6 : grey, top, 0);
  }
}
/** Rows of openings, low to high, each with what closes it; from afar they are painted on. */
function cut(f: Facade, half: number, y0: number, y1: number, rows: readonly { list: Hole[]; back: string; depth?: number }[], m: Stones, detail: Detail) {
  const { kit } = f; kit.material = m.wall;
  // (what is left open, `back` empty, is closed by the building that stands before it)
  if (detail) { f.panel(-half, half, y0, y1, 0); for (const r of rows) { if (!r.back) continue; kit.material = r.back === m.wall || r.back === m.mend ? 'stoneDark' : r.back; if (detail === 1) for (const q of r.list) f.fill(q, 0.05, 4); } kit.material = m.wall; return; }
  let y = y0; const used = rows.filter((r) => r.list.length);
  used.forEach((r, i) => { const crown = Math.max(...r.list.map((q) => q.spring + q.rise)), next = i + 1 < used.length ? (crown + Math.min(...used[i + 1].list.map((q) => q.y0))) / 2 : y1; kit.material = m.wall; f.wall(-half, half, y, next, [...r.list].sort((a, b) => a.u - b.u), 6, r.back ? { depth: r.depth ?? 0.35, reveal: m.wall, back: r.back } : {}); y = next; });
  kit.material = m.wall; if (y < y1) f.panel(-half, half, y, y1, 0);
}
/** The dress of a small round window: a shaft on each side, a block over it, a round arch. */
function dress(f: Facade, u: number, m: Stones, o: { reach: number; foot: number; cap: number; impost: number; yc: number; inner: number; outer: number; r?: number }) {
  const { kit } = f; kit.material = m.trim;
  for (const s of [-1, 1]) { const p = f.at(u + s * o.reach, 0, 0.07); shaft(kit, p.x, p.z, o.r ?? 0.09, o.foot, o.foot + 0.25, o.cap, o.impost - 0.15); f.block(Math.min(u + s * (o.inner + 0.06), u + s * (o.reach + 0.35)), Math.max(u + s * (o.inner + 0.06), u + s * (o.reach + 0.35)), o.impost - 0.15, o.impost, 0, 0.24); }
  archivolt(f, u, o.yc, [[o.outer, 0], [o.outer, 0.06], [o.outer - 0.12, 0.1], [Math.min(o.outer - 0.14, o.inner + 0.13), 0.05], [o.inner, 0.05], [o.inner, 0]], 8, Math.min(o.yc, o.impost));
}
const leads = (f: Facade, q: Hole, d: number) => { f.kit.material = 'iron'; for (let y = q.y0 + 0.4; y < q.spring; y += 0.4) f.panel(q.u - q.half, q.u + q.half, y, y + 0.025, d); upright(f, q, 6, q.u - 0.012, q.u + 0.012, q.y0, d); };

export function body(kit: MeshKit, foot: number, ground: Ground, detail: Detail, year: number) {
  const m = stones(year), carved = year >= 1535, before = !carved;
  for (const s of [-1, 1]) {
    // from the transept to the front: on the north the carved door hides the two middle buttresses
    const piers = s < 0 && carved ? [PIERS[0], PIERS[3]] : PIERS, line: P2[] = [[-NAVE, s < 0 ? -27.1 : -27.9], ...piers.flatMap((z): P2[] => [[-NAVE, z - 0.475], [-NAVE - 1, z - 0.475], [-NAVE - 1, z + 0.475], [-NAVE, z + 0.475]]), [-NAVE, BEHIND]], stair: P2[] = s < 0 ? [[-10.8, -27.9], [-10.8, -27.1]] : [], path = s < 0 ? [...stair, ...line] : mirror(line);
    // (the south side is dry and has kept its yellow: only the front, the north and the merlons are grey)
    run(kit, path, s > 0 ? { ...m, high: m.wall } : m, foot, 0.2, WALL, detail, (f, half, a, b) => {
      if (Math.abs(f.out.x) < 0.5 || Math.abs(Math.abs(a[0]) - NAVE) > 0.01) return false;
      const c = (a[1] + b[1]) / 2, U = (z: number) => -s * (z - c), here = BAYS.filter((z) => Math.abs(z - c) < half - 0.3 && !(s < 0 && carved && z === BAYS[2])); if (!here.length) return false;
      // (what lit the lower north wall before 1901 is not known: it stays bare)
      const high = here.map((z) => hole(U(z), 0.45, 10.1, 12)), low = s < 0 ? (year >= 1901 ? here.filter((z) => z !== BAYS[2]).map((z) => hole(U(z), 0.8, 4.2, 6.7)) : []) : here.includes(BAYS[4]) ? [hole(U(-6), 0.8, 4.1, 6.95)] : [], door = s < 0 && before && here.includes(BAYS[2]) ? [hole(U(BAYS[2]), 2.2, 0.21, 4.3)] : [], carvedDoor = s < 0 && carved && half > 5 ? [hole(U(BAYS[2]), 1.84, 0.21, 4.17)] : [];
      cut(f, half, 0.2, 13, [{ list: carvedDoor, back: '' }, { list: door, back: 'door', depth: 0.7 }, { list: low, back: m.mend, depth: 0.3 }, { list: high, back: 'glass' }], m, detail); if (detail) return true;
      for (const q of high) { dress(f, q.u, m, { reach: 0.5, foot: 9.6, cap: 11.25, impost: 11.75, yc: 11.88, inner: 0.27, outer: 0.47 }); leads(f, q, -0.32); if (year >= 1800 && year < 1900 && s < 0 && [BAYS[1], BAYS[3]].some((z) => Math.abs(q.u - U(z)) < 0.1)) { kit.material = 'rubbleSe'; f.panel(q.u - 0.225, q.u + 0.225, 10.1, 11, -0.3); } }
      for (const q of low) { kit.material = 'dark'; f.fill(hole(q.u, 0.2, 4.5, 6.2), -0.27, 3); kit.material = m.mend; f.surround(q, 0.1, 0.02, 6); }
      for (const q of door) { kit.material = m.trim; archivolt(f, q.u, q.spring, [[1.75, 0], [1.75, 0.08], [1.55, 0.12], [1.5, 0.05], [1.4, 0.05], [1.1, 0.05], [1.1, 0]], 10); }
      return true;
    }, 13, s < 0 && carved && !detail ? [BAYS[2] - 1.2, BAYS[2] + 1.2] : undefined);
    if (detail < 2) { kit.material = m.foot; const at = path.findIndex((p) => p[1] > BAYS[2]), parts: P2[][] = s < 0 && carved ? [[...path.slice(0, at), [-NAVE, -18.4]], [[-NAVE, -13.7], ...path.slice(at)]] : [path]; for (const part of parts) along(kit, part, plinth(0.2, foot), false); }
    if (s < 0 && before) { const land: Ground = (x, z) => Math.max(ground(x, z), year >= 1498 ? -1.1 : -99); flight(facade(kit, -NAVE, BAYS[2], -1, 0), 0, 1.5, 0.21, land, detail, { landing: 1.1, side: 0.1 }); }
    // the merlons, one on every buttress
    const f = facade(kit, s * NAVE, 0, s, 0), U = (z: number) => -s * z;
    if (detail === 2) { const [a, b] = [U(-27.5), U(BEHIND)].sort((x, y) => x - y); battlement(f, a, b, WALL); }
    else { kit.material = m.high; for (const z of s < 0 ? [...TEETH_N, ...(before ? TEETH_MID : [])] : TEETH_S) merlon(f, U(z), WALL, detail); for (const z of piers) merlon(f, U(z), WALL, detail, 1, 0.475); if (s < 0) merlon(facade(kit, -10.8, 0, -1, 0), -27.5, WALL, detail); }
    for (const z of piers) flat(kit, [Math.min(s * NAVE, s * (NAVE + 1)), z - 0.475, Math.max(s * NAVE, s * (NAVE + 1)), z + 0.475], WALL); if (s < 0) flat(kit, [-10.8, -27.9, -NAVE, -27.1], WALL);
  }
  if (detail === 0) { // spouts, small beasts; the downpipes of our own day
    kit.material = m.high; for (const z of [-19.8, -12.3, -7.1]) spout(facade(kit, -NAVE, z, -1, 0), 0, 16);
    if (year >= 1990) { kit.material = 'oxblood'; for (const z of [-23.35, -19.95, -12.15, -8.1]) kit.beam(v3(-NAVE - 0.07, foot + 1, z), v3(-NAVE - 0.07, 15.6, z), 0.1, 0.1, v3(1, 0, 0)); for (const y of [6.9, 12.5]) for (const [a, b] of [[-23.35, -20.4], [-11.7, -9.2]]) kit.beam(v3(-NAVE - 0.14, y, a), v3(-NAVE - 0.14, y, b), 0.09, 0.09, UP); }
  }
  transept(kit, m, foot, ground, detail, year); east(kit, m, foot, detail, year); roofs(kit, m, detail, year);
}
const spout = (f: Facade, u: number, y: number, long = 0.5) => { f.kit.beam(f.at(u, y - 0.04, 0), f.at(u, y + 0.04, long), 0.2, 0.24, UP, [false, true]); bead(f, u, y + 0.06, long - 0.02, 0.13, 4); };

const MID = -32.65;
function transept(kit: MeshKit, m: Stones, foot: number, ground: Ground, detail: Detail, year: number) {
  const north: P2[] = [[-NORTH - 0.3, EAST - 0.3], [-NORTH - 0.3, -35.5], [-NORTH, -35.5], [-NORTH, -29.8], [-NORTH - 0.3, -29.8], [-NORTH - 0.3, -27.9], [-10.8, -27.9]], south: P2[] = [[NAVE, -27.9], [SOUTH + 0.45, -27.9], [SOUTH + 0.45, -29.8], [SOUTH, -29.8], [SOUTH, -35.5], [SOUTH + 0.45, -35.5], [SOUTH + 0.45, EAST]];
  run(kit, north, m, foot, -0.25, WALL, detail, (f, half, a) => { if (a[0] !== -NORTH || Math.abs(f.out.x) < 0.5) return false; northEnd(f, half, m, ground, detail, year); return true; }, 15.3);
  run(kit, south, { ...m, high: m.wall }, foot, -0.25, WALL, detail, (f, half, a) => { if (a[0] !== SOUTH || Math.abs(f.out.x) < 0.5) return false; southEnd(f, half, m, detail); return true; }, 14.9);
  for (const [s, x] of [[-1, NORTH + 0.3], [1, SOUTH + 0.45]] as const) { const f = facade(kit, s * x, 0, s, 0); kit.material = m.high; if (detail === 2) { const [a, b] = [-s * EAST, s * 27.9].sort((p, q) => p - q); battlement(f, a, b, WALL); } else for (let i = 0; i < 9; i++) merlon(f, -s * (-28.4 - i * 1.09), WALL, detail, Math.abs(i - 4) < 3 ? (s < 0 ? -0.3 : -0.45) : 0); }
}

/** The north end: a door of the 1530s under two older blind arches, an arcade of five, three slits, a twin window under one arch. */
function northEnd(f: Facade, half: number, m: Stones, ground: Ground, detail: Detail, year: number) {
  const { kit } = f, carved = year >= 1530, wide = year >= 1717 && year < 1898, blind = [-2.1, 2.1].map((u) => hole(u, 1.36, -0.24, 4.05)), arcade = [-2.15, -1.08, -0.02, 1.05, 2.13].map((u) => hole(u, 0.82, 5.05, 7.75)), slits = [-2.1, 0, 2.1].map((u) => hole(u, 0.42, 10, 11.2)), twin = wide ? [hole(0, 2, 12, 15)] : [-0.35, 0.35].map((u) => hole(u, 0.45, 12.6, 14));
  const gate = carved ? { u: 0, half: 0.675, y0: 0, spring: 2.95, rise: 0 } : hole(0, 2.2, 0, 4.05);
  cut(f, half, -0.25, 15.3, [{ list: [...blind, gate], back: m.wall, depth: 0.3 }, { list: arcade, back: m.wall, depth: 0.25 }, { list: slits, back: 'dark' }, { list: twin, back: 'glass' }], m, detail);
  if (detail === 2) { kit.material = 'dark'; f.panel(-0.7, 0.7, 0, 2.9, 0.05); return; }
  kit.material = 'timberDark'; f.fill(gate, detail ? 0.12 : -0.27, 6);
  if (detail) { if (carved) { kit.material = 'stoneAnca'; for (const s of [-1, 1]) f.block(s < 0 ? -1.55 : 0.7, s < 0 ? -0.7 : 1.55, -0.25, 2.95, 0, 0.12); f.block(-1.55, 1.55, 2.95, 4.6, 0, 0.12); } return; }
  // strings, and the shafts of the arcade
  const p0 = f.at(-half, 0, 0), p1 = f.at(half, 0, 0), wall: P2[] = [[p0.x, p0.z], [p1.x, p1.z]], line = (y: number, h: number, d: number) => { kit.material = m.trim; along(kit, wall, [[0, y], [d * 0.8, y + h * 0.4], [d, y + h * 0.5], [d, y + h], [0, y + h + 0.03]], false); };
  line(4.65, 0.2, 0.13); line(8.45, 0.15, 0.13);
  kit.material = m.trim; for (const u of [-2.68, -1.61, -0.55, 0.51, 1.59, 2.67]) { const p = f.at(u, 0, 0.05); shaft(kit, p.x, p.z, 0.085, 4.86, 5.05, 7.0, 7.32); }
  for (const q of arcade) archivolt(f, q.u, q.spring, [[0.53, 0], [0.53, 0.08], [0.45, 0.1], [0.41, 0.05], [0.41, 0]], 8, 7.32);
  for (const q of blind) { archivolt(f, q.u, q.spring, [[1.05, 0], [1.05, 0.05], [0.9, 0.09], [0.76, 0.05], [0.68, 0.05], [0.68, 0]], 9, 3.1); for (const s of [-1, 1]) f.block(q.u + (s < 0 ? -1.1 : 0.62), Math.min(half, q.u + (s < 0 ? -0.62 : 1.1)), 2.85, 3.1, 0, 0.12); }
  if (!wide) { kit.material = m.trim; f.block(-1.25, 1.25, 11.75, 11.9, 0, 0.16); for (const [u, r] of [[-1, 0.09], [1, 0.09], [0, 0.07]]) { const p = f.at(u, 0, 0.06); shaft(kit, p.x, p.z, r, 11.9, 12.1, 13.45, 13.8); } archivolt(f, 0, 13.95, [[1.15, 0], [1.15, 0.08], [0.98, 0.13], [0.88, 0.05], [0.78, 0.07], [0.78, 0]], 10, 13.8); for (const q of twin) leads(f, q, -0.32); }
  else { kit.material = 'stone'; f.surround(twin[0], 0.16, 0.06, 10); leads(f, twin[0], -0.32); }
  if (!carved) { kit.material = m.trim; archivolt(f, 0, gate.spring, [[1.42, 0], [1.42, 0.1], [1.25, 0.14], [1.1, 0.06], [1.1, 0]], 10, 0); flight(f, 0, 1.2, 0, ground, detail, { landing: 0.8, side: 0.1 }); return; }
  // the door of the 1530s, called Santa Clara's: pilasters and columns, a small arched storey, a shell on top (white stone of Ançã)
  const W = 'stoneAnca', ledge = (u0: number, u1: number, y: number, h: number, d: number) => { f.block(u0, u1, y, y + h * 0.5, 0, d * 0.7); f.block(u0 - 0.04, u1 + 0.04, y + h * 0.5, y + h, 0, d); };
  kit.material = W; for (const s of [-1, 1]) { const at = (a: number, b: number, y0: number, y1: number, d: number) => f.block(Math.min(s * a, s * b), Math.max(s * a, s * b), y0, y1, 0, d); at(0.68, 1.55, -0.25, 2.95, 0.1); at(0.7, 1.52, -0.25, 0.35, 0.3); at(0.76, 1.02, 0.35, 2.6, 0.16); at(0.72, 1.06, 2.6, 2.85, 0.2); for (const u of [0.81, 0.89, 0.97]) { kit.material = 'stoneAncaOld'; f.panel(Math.min(s * (u - 0.018), s * (u + 0.018)), Math.max(s * (u - 0.018), s * (u + 0.018)), 0.45, 2.5, 0.18); kit.material = W; } const p = f.at(s * 1.3, 0, 0.2); shaft(kit, p.x, p.z, 0.1, 0.35, 0.52, 2.5, 2.86); }
  ledge(-1.55, 1.55, 2.86, 0.24, 0.36); f.block(-1.5, 1.5, 3.1, 4.4, 0, 0.08); ledge(-1.55, 1.55, 4.4, 0.22, 0.34);
  archivolt(f, 0, 3.12, [[1, 0.08], [1, 0.2], [0.9, 0.22], [0.88, 0.12], [0.7, 0.1], [0.66, 0.16], [0.6, 0.16], [0.6, 0.085]], 10); kit.material = 'stoneAncaOld'; f.fill({ u: 0, half: 0.6, y0: 3.12, spring: 3.12, rise: 0.6 }, 0.1, 8); for (let k = 0; k < 7; k++) { const a = Math.PI * (k + 0.5) / 7; bead(f, Math.cos(a) * 0.79, 3.12 + Math.sin(a) * 0.79, 0.1, 0.05, 4); }
  kit.material = W; hoop(f, 0, 3.4, 0.22, 0.05, 0.16, 10, 0.1); { const p = f.at(0, 0, 0.14); turned(kit, p.x, p.z, [[0.13, 3.22], [0.08, 3.4], [0.1, 3.5], [0.05, 3.55], [0.06, 3.6], [0, 3.65]], 6); } bead(f, 0, 4.05, 0.2, 0.09);
  for (const s of [-1, 1]) { for (const u of [1.14, 1.4]) { const p = f.at(s * u, 0, 0.17); turned(kit, p.x, p.z, [[0.07, 3.1], [0.045, 3.2], [0.045, 4.2], [0.08, 4.4]], 6); } bead(f, s * 1.0, 4.2, 0.08, 0.1); }
  // the shell, its ribs, worn figures in it; one beast left beside it
  archivolt(f, 0, 4.64, [[0.72, 0], [0.72, 0.2], [0.62, 0.2], [0.6, 0.05]], 9); const c = f.at(0, 4.66, 0.16); for (let k = 0; k < 9; k++) { const a = Math.PI * k / 9, b = Math.PI * (k + 1) / 9, q = (e: number, r: number, d: number) => f.at(Math.cos(e) * r, 4.66 + Math.sin(e) * r, d); kit.tri(c, q(a, 0.62, 0.05), q((a + b) / 2, 0.62, 0.13), f.out); kit.tri(c, q((a + b) / 2, 0.62, 0.13), q(b, 0.62, 0.05), f.out); } bead(f, 0, 5.38, 0.08, 0.13); { const p = f.at(-0.12, 0, 0.2); turned(kit, p.x, p.z, [[0.13, 4.64], [0.09, 4.9], [0.06, 5.0], [0.07, 5.08], [0, 5.16]], 6); }
  { const p = f.at(1.3, 0, 0.17); kit.box(p.x, p.z, 4.62, 4.85, 0.12, 0.2); bead(f, 1.3, 4.88, 0.24, 0.12); }
  flight(f, 0, 1.1, 0, ground, detail, { landing: 0.7, side: 0.06, rise: 0.16 });
}
/** The south end over the cloister: three slits close together, a lower twin window, bare wall above. */
function southEnd(f: Facade, half: number, m: Stones, detail: Detail) {
  const { kit } = f, twin = [-0.35, 0.35].map((u) => hole(u, 0.42, 12.2, 13.4)); cut(f, half, -0.25, 14.9, [{ list: [-1.5, 0, 1.5].map((u) => hole(u, 0.45, 9.2, 10.35)), back: 'dark' }, { list: twin, back: 'glass' }], m, detail); if (detail) return;
  kit.material = m.trim; f.block(-1.2, 1.2, 11.68, 11.8, 0, 0.15); for (const [u, r] of [[-1, 0.09], [1, 0.09], [0, 0.065]]) { const p = f.at(u, 0, 0.06); shaft(kit, p.x, p.z, r, 11.8, 11.98, 12.75, 13.02); } for (const s of [-1, 1]) f.block(s < 0 ? -1.4 : 0.8, s < 0 ? -0.8 : 1.4, 13.02, 13.15, 0, 0.2); archivolt(f, 0, 13.3, [[1.1, 0], [1.1, 0.07], [0.95, 0.13], [0.85, 0.05], [0.72, 0.06], [0.72, 0]], 10, 13.15);
}

/** The east wall, its forward middle with the gallery of six arches, and the apses. */
function east(kit: MeshKit, m: Stones, foot: number, detail: Detail, year: number) {
  const path: P2[] = [[SOUTH + 0.45, EAST], [6.5, EAST], [6.5, FORE], [-6.3, FORE], [-6.3, EAST], [-11.1, EAST], [-11.1, EAST - 0.3], [-NORTH - 0.3, EAST - 0.3]], C = 0.1, U = (x: number) => C - x;
  for (let i = 0; i + 1 < path.length; i++) {
    const { f, half } = face(kit, path[i], path[i + 1]), x = (path[i][0] + path[i + 1][0]) / 2; kit.material = m.wall;
    if (i === 2) { if (detail) { f.panel(-half, half, foot, WALL, 0); kit.material = 'stoneDark'; f.panel(U(3.66), U(-3.66), 15.35, 16.95, 0.04); } else gallery(f, half, U, foot, m); }
    else if (i === 4) { const arch = hole(x + 9.98, 2.08, -0.9, 11.3), slit = hole(x + 7.75, 0.24, 10.1, 11.3); if (detail) { f.panel(-half, half, foot, WALL, 0); if (detail === 1) { kit.material = 'stoneDark'; f.fill(arch, 0.03, 6); } } else { f.wall(-half, half, foot, WALL, [slit, arch], 10, { depth: 0.4, reveal: m.wall, back: m.wall }); kit.material = m.trim; archivolt(f, arch.u, arch.spring, [[1.3, 0], [1.3, 0.05], [1.12, 0.05], [1.04, 0]], 10); kit.material = 'dark'; f.fill(hole(arch.u, 0.2, 10.1, 11), -0.37, 3); f.fill(slit, -0.3, 3); kit.material = m.wall; spout(f, x + 10.2, 14.9); } }
    else f.panel(-half, half, foot, WALL, 0);
  }
  // its merlons; the middle piece over the gallery is higher and has none, but from bishop Almeida's time to 1932 a garland of flames
  const f = facade(kit, 0, EAST, 0, -1), g = facade(kit, 0, FORE, 0, -1); kit.material = m.high;
  if (detail === 2) { battlement(f, -SOUTH, -6.5, WALL); battlement(f, 6.3, NORTH, WALL); } else { for (const x of [-12.55, -11.5]) merlon(f, -x, WALL, detail, 0.3); for (const x of [-10.5, -9.5, -8.5, -7.5, 7.7, 8.6, 9.7, 10.8, 11.9, 12.95]) merlon(f, -x, WALL, detail); for (const x of [-6.05, -5, 5.4, 6.25]) merlon(g, -x, WALL, detail); }
  kit.material = m.wall; g.block(-4.2, 4.2, WALL, 17.7, -1, 0); kit.material = 'stoneSeStep'; flat(kit, [-6.3, FORE, 6.5, EAST], WALL);
  if (year >= 1482 && year < 1932 && detail < 2) { kit.material = 'stone'; parapet(g, -4.15, 4.15, 17.7, 0, detail, GARLAND); }
  mainApse(kit, m, foot, detail, year); northApse(kit, m, foot, detail, year, -1); if (year < 1566) northApse(kit, m, foot, detail, year, 1); else sacrament(kit, m, foot, detail, year);
}
function gallery(f: Facade, half: number, U: (x: number) => number, foot: number, m: Stones) {
  const { kit } = f, S = 1.22, L = U(3.66), R = U(-3.66), holes = Array.from({ length: 6 }, (_, i): Hole => ({ u: L + (i + 0.5) * S, half: 0.53, y0: 16.42, spring: 16.57, rise: 0.53 })), deep = -0.95;
  f.panel(-half, half, foot, 15.35, 0); f.panel(-half, L, 15.35, WALL, 0); f.panel(R, half, 15.35, WALL, 0); f.wall(L, R, 16.42, WALL, holes, 8, { depth: 0.36, reveal: m.wall });
  for (let i = 0; i <= 6; i++) { const u = L + i * S, a = Math.max(L, u - 0.08), b = Math.min(R, u + 0.08); kit.material = m.wall; kit.quad(f.at(a, 16.42, 0), f.at(b, 16.42, 0), f.at(b, 16.42, -0.36), f.at(a, 16.42, -0.36), DOWN); kit.material = m.trim; const p = f.at(Math.max(L + 0.1, Math.min(R - 0.1, u)), 0, -0.17); shaft(kit, p.x, p.z, 0.08, 15.35, 15.52, 16.12, 16.42); }
  // the passage behind it, with a doorway in its back wall behind the third arch from the north
  kit.material = m.wall; f.panel(L, R, 15.35, WALL, deep); kit.quad(f.at(L, 15.35, 0), f.at(R, 15.35, 0), f.at(R, 15.35, deep), f.at(L, 15.35, deep), UP); kit.material = 'stoneDark'; kit.quad(f.at(L, WALL - 0.02, -0.36), f.at(R, WALL - 0.02, -0.36), f.at(R, WALL - 0.02, deep), f.at(L, WALL - 0.02, deep), DOWN);
  for (const [u, s] of [[L, 1], [R, -1]]) kit.quad(f.at(u, 15.35, 0), f.at(u, 15.35, deep), f.at(u, WALL, deep), f.at(u, WALL, 0), f.at(s, 0, 0).sub(f.at(0, 0, 0)));
  kit.material = 'dark'; f.fill(hole(R - 2.5 * S, 0.7, 15.36, 16.9), deep + 0.03, 5);
}

type Round = { x: number; zc: number; r: number; edges: readonly number[]; eave: number; low: number; peak: number; step: number; tall: number; classic?: boolean };
/** A round apse: its outline from the wall round and back to it, corbels under a slab, and a tiled half cone without ridges. */
function roundWall(kit: MeshKit, o: Round, m: Stones, detail: Detail, tile: string) {
  const rad = (d: number) => d * Math.PI / 180, on = (d: number, r = o.r): P2 => [o.x + Math.sin(rad(d)) * r, o.zc - Math.cos(rad(d)) * r], edges = detail === 2 ? [90, 30, -30, -90] : o.edges, path: P2[] = [[o.x + o.r, FORE], ...edges.map((d) => on(d)), [o.x - o.r, FORE]], over = o.eave - o.r, y = o.low + o.tall;
  kit.material = m.trim;
  if (detail < 2) along(kit, path, [[0, y], [over * 0.7, y + 0.02], [over * 0.75, y + 0.2]], false);
  if (detail === 0) for (let i = 0; i + 1 < path.length; i++) { const { f, half } = face(kit, path[i], path[i + 1]), n = Math.max(1, Math.round(half * 2 / o.step)), w = o.classic ? 0.1 : 0.12; for (let k = 0; k < n; k++) { const u = -half + (k + 0.5) * half * 2 / n, P = (q: number, h: number, d: number) => [f.at(u - q, h, 0), f.at(u - q, h, d), f.at(u + q, h, d), f.at(u + q, h, 0)], R = k % 3 === 1 ? [P(w * 0.6, o.low, 0.02), P(w, o.low + o.tall * 0.35, over * 0.28), P(w, y, over * 0.7)] : [P(w * 0.7, o.low, 0.02), P(w, o.low + o.tall * 0.55, over * 0.55), P(w, y, over * 0.68)]; for (let j = 0; j + 1 < R.length; j++) for (const [a, b] of [[0, 1], [1, 2], [2, 3]]) kit.quad(R[j][a], R[j][b], R[j + 1][b], R[j + 1][a], a === 1 ? f.out.clone().add(v3(0, -0.4, 0)) : f.at(a ? 1 : -1, 0, 0).sub(f.at(0, 0, 0))); } }
  // the tiles
  kit.material = tile; const e = y + 0.2, rim: P2[] = [[o.x + o.eave, FORE], ...edges.map((d) => on(d, o.eave)), [o.x - o.eave, FORE]], tip = v3(o.x, o.peak, FORE);
  for (let i = 0; i + 1 < rim.length; i++) { const [a, b] = [rim[i], rim[i + 1]], mx = (a[0] + b[0]) / 2 - o.x, mz = (a[1] + b[1]) / 2 - FORE; kit.tri(v3(a[0], e, a[1]), v3(b[0], e, b[1]), tip, v3(mx, 3, mz)); if (detail < 2) kit.quad(v3(a[0], e - 0.1, a[1]), v3(b[0], e - 0.1, b[1]), v3(b[0], e, b[1]), v3(a[0], e, a[1]), v3(mx, 0, mz)); if (detail < 2) { const [c, d] = [path[i], path[i + 1]], k = over * 0.7 / o.r; kit.quad(v3(a[0], e - 0.1, a[1]), v3(b[0], e - 0.1, b[1]), v3(d[0] + (d[0] - o.x) * k, e - 0.1, d[1] + (d[1] - o.zc) * (i + 1 === path.length - 1 ? 0 : k)), v3(c[0] + (c[0] - o.x) * k, e - 0.1, c[1] + (c[1] - o.zc) * (i ? k : 0)), DOWN); } }
  return path;
}
/** The faces of an apse; those that hold windows are given by the angle of their middle. */
function roundFaces(kit: MeshKit, o: Round, path: P2[], m: Stones, foot: number, detail: Detail, rows: (angle: number) => Parameters<typeof cut>[4], more?: (f: Facade, angle: number) => void) {
  const mid = [NaN, ...o.edges.slice(1).map((d, i) => (d + o.edges[i]) / 2), NaN], top = o.low + o.tall + 0.05;
  for (let i = 0; i + 1 < path.length; i++) { const { f, half } = face(kit, path[i], path[i + 1]), a = detail === 2 ? NaN : mid[i], list = Number.isNaN(a) ? [] : rows(a); if (list.length) { cut(f, half, foot, top, list, m, detail); if (!detail) more?.(f, a); } else { kit.material = m.wall; f.panel(-half, half, foot, top, 0); } }
}
/** A half column on an apse: base, round shaft, leaves under the eaves. */
function column(kit: MeshKit, o: Round, angle: number, base: number, foot: number, m: Stones) { const a = angle * Math.PI / 180, x = o.x + Math.sin(a) * (o.r + 0.02), z = o.zc - Math.cos(a) * (o.r + 0.02), r = 0.225, top = o.low + o.tall; kit.material = m.wall; turned(kit, x, z, [[0.36, foot], [0.36, base]], 4, a); turned(kit, x, z, [[0.34, base], [0.34, base + 0.14], [0.26, base + 0.24], [0.3, base + 0.34], [r, base + 0.45], [r, top - 0.65], [0.27, top - 0.6], [r, top - 0.52], [0.3, top - 0.25], [0.4, top - 0.08], [0.4, top]], 8); }

function mainApse(kit: MeshKit, m: Stones, foot: number, detail: Detail, year: number) {
  const o: Round = { x: 0, zc: -40.45, r: 4.15, edges: [90, 74, 58, 30, 16, -16, -30, -58, -74, -90], eave: 4.85, low: 12.65, tall: 0.5, peak: 15.85, step: 0.55 }, path = roundWall(kit, o, m, detail, roofOf(year));
  roundFaces(kit, o, path, m, foot, detail, (a) => [0, 44, -44].some((q) => Math.abs(q - a) < 1) ? [{ list: [hole(0, 0.75, 5, 7.1)], back: m.wall, depth: 0.3 }, { list: [hole(0, 0.75, 8.6, 10.9)], back: 'glass', depth: 0.4 }] : [], (f) => {
    dress(f, 0, m, { reach: 0.52, foot: 5, cap: 6.6, impost: 6.95, yc: 6.95, inner: 0.375, outer: 0.85, r: 0.075 }); dress(f, 0, m, { reach: 0.54, foot: 8.6, cap: 10.05, impost: 10.5, yc: 10.52, inner: 0.375, outer: 0.84, r: 0.085 });
    kit.material = m.trim; beads(f, 0, 10.52, 0.62, 0.08, 0.045, 0.22); kit.material = 'dark'; f.panel(-0.08, 0.08, 5.3, 6.7, -0.27); leads(f, hole(0, 0.75, 8.6, 10.9), -0.37);
  });
  if (detail === 2) return; kit.material = m.trim;
  along(kit, path, [[0.27, foot], [0.27, 1], [0.2, 1.15], [0.24, 1.25], [0.08, 1.4], [0, 1.45]], false);
  for (const y of [7.05, 10.5]) along(kit, path, [[0, y - 0.02], [0.1, y + 0.05], [0.1, y + 0.12], [0, y + 0.14]], false);
  if (detail === 0) for (const a of [88, 23, -23, -88]) column(kit, o, a, 1.4, foot, m);
}
/** The northern apse; until 1566 the southern one was its twin (likely). */
function northApse(kit: MeshKit, m: Stones, foot: number, detail: Detail, year: number, s: number) {
  const o: Round = { x: s * 6.05, zc: -38.5, r: 2.7, edges: [90, 67, 44, 18, -18, -44, -67, -90], eave: 3.35, low: 7.6, tall: 0.45, peak: 9.7, step: 0.5 }, path = roundWall(kit, o, m, detail, roofOf(year));
  roundFaces(kit, o, path, m, foot, detail, (a) => Math.abs(a) < 1 ? [{ list: [hole(0, 0.62, 4.75, 6.4)], back: m.wall, depth: 0.3 }] : [], (f) => { dress(f, 0, m, { reach: 0.46, foot: 4.7, cap: 5.75, impost: 6.05, yc: 6.09, inner: 0.31, outer: 0.76, r: 0.07 }); kit.material = 'dark'; f.panel(-0.07, 0.07, 5.1, 6.15, -0.27); });
  if (detail === 2) return; kit.material = m.trim; along(kit, path, [[0, 6.03], [0.1, 6.08], [0.1, 6.15], [0, 6.17]], false); along(kit, path, [[0.22, foot], [0.22, 1], [0.15, 1.15], [0, 1.4]], false);
  if (detail === 0) { for (const a of [31, -31]) column(kit, o, a, 1.4, foot, m); const { f } = face(kit, path[s < 0 ? 6 : 2], path[s < 0 ? 7 : 3]); kit.material = 'dark'; f.panel(-0.06, 0.06, 5.1, 5.95, 0.025); }
}
/** The southern apse since 1566, the chapel of the Sacrament: wider and higher, a smooth round wall, classic brackets, a stone lantern under a ribbed cap. */
function sacrament(kit: MeshKit, m: Stones, foot: number, detail: Detail, year: number) {
  const o: Round = { x: 6.15, zc: -41.1, r: 3.7, edges: [90, 68, 46, 22, -22, -46, -68, -90], eave: 4.15, low: 11.05, tall: 0.35, peak: 12.6, step: 0.5, classic: true }, path = roundWall(kit, o, m, detail, roofOf(year));
  roundFaces(kit, o, path, m, foot, detail, (a) => Math.abs(a) < 1 ? [{ list: [{ u: 0, half: 0.65, y0: 7.3, spring: 9.5, rise: 0 }], back: 'glass', depth: 0.45 }] : [], (f) => { kit.material = 'stone'; f.surround({ u: 0, half: 0.65, y0: 7.3, spring: 9.5, rise: 0 }, 0.2, 0.05, 2); });
  if (detail < 2) { kit.material = m.trim; along(kit, path, [[0, 7.08], [0.12, 7.14], [0.12, 7.22], [0, 7.25]], false); }
  const x = 6.15, z = -40.9; kit.material = 'stoneAnca';
  if (detail === 2) { turned(kit, x, z, [[1, 11.6], [1, 14.4], [0, 15.4]], 5); return; }
  turned(kit, x, z, [[1.25, 11.6], [1.25, 12], [1.02, 12.1], [0.93, 12.15], [0.93, 14.1], [1.1, 14.25], [1.1, 14.4], [0.95, 14.45]], detail ? 6 : 12, Math.PI / 6); kit.material = 'stoneAncaOld'; turned(kit, x, z, [[0.95, 14.42], [0.88, 14.75], [0.62, 15.08], [0.2, 15.25], [0.1, 15.4], [0.17, 15.6], [0.08, 15.75], [0, 16.2]], detail ? 6 : 12, Math.PI / 6);
  if (detail === 0) for (let k = 0; k < 6; k++) { const e = (k + 0.5) * Math.PI / 3, c = facade(kit, x + Math.cos(e) * 0.93, z + Math.sin(e) * 0.93, Math.cos(e), Math.sin(e)), g = facade(kit, x + Math.cos(e + Math.PI / 6) * 0.91, z + Math.sin(e + Math.PI / 6) * 0.91, Math.cos(e + Math.PI / 6), Math.sin(e + Math.PI / 6)); kit.material = 'glass'; c.panel(-0.24, 0.24, 12.35, 13.95, 0.02); kit.material = 'stoneAnca'; g.block(-0.09, 0.09, 12.1, 14.12, 0, 0.1); }
}

export const roofOf = (year: number) => year >= 1950 ? 'tilePale' : 'tileOld';
/**
 * Low roofs behind the wall tops, hardly seen from the street: one gable over all three aisles whose slopes run on over both arms (the roof plan of 1962,
 * DES.00042098). The points of 2024 give the ridge at 18.4, the slopes 16.9 by the aisles' walls and 16.4 by the ends of the arms. Gutters of stone, of metal in our day.
 */
function roofs(kit: MeshKit, m: Stones, detail: Detail, year: number) {
  const tile = roofOf(year), metal = year >= 1950 ? 'lead' : 'paving', RIDGE = 18.4, half = NAVE - 1, FALL = 1.5 / half, at = (x: number) => RIDGE - Math.abs(x) * FALL, nave = 16.8, arm = 16.3, t = 0.45, w0 = -NORTH - 0.3, w1 = SOUTH + 0.45, back = EAST + 1, fore = -28.8;
  // the tops of the walls and their inner faces down to the gutters
  const rim = (b: readonly [number, number, number, number], low: number, nx: number, nz: number) => {
    kit.material = m.wall; flat(kit, [...b], WALL);
    const [x0, z0, x1, z1] = b, x = nx > 0 ? x1 : x0, z = nz > 0 ? z1 : z0;
    if (nx) kit.quad(v3(x, low, z0), v3(x, low, z1), v3(x, WALL, z1), v3(x, WALL, z0), v3(nx, 0, 0)); else kit.quad(v3(x0, low, z), v3(x1, low, z), v3(x1, WALL, z), v3(x0, WALL, z), v3(0, 0, nz));
  };
  for (const s of [-1, 1]) {
    const x = (a: number, b: number): [number, number] => a * s < b * s ? [a * s, b * s] : [b * s, a * s], end = s < 0 ? -w0 : w1, [a, b] = x(NAVE - t, NAVE), [c, d] = x(end - t, end), [e, g] = x(NAVE, end);
    rim([a, -27.9, b, BEHIND], nave, -s, 0); rim([c, EAST, d, -27.9], arm, -s, 0); rim([e, -27.9 - t, g, -27.9], arm, 0, -1);
    // the inner corner, where the two walls meet
    kit.quad(v3(a, arm, -27.9), v3(b, arm, -27.9), v3(b, WALL, -27.9), v3(a, WALL, -27.9), v3(0, 0, -1)); kit.quad(v3(s * NAVE, arm, -27.9 - t), v3(s * NAVE, arm, -27.9), v3(s * NAVE, WALL, -27.9), v3(s * NAVE, WALL, -27.9 - t), v3(-s, 0, 0));
    // the slope over the arm, its open edges closed down to the gutter
    const near = half * s, far = (end - 0.95) * s, p = (u: number, z: number, y = at(u)) => v3(u, y, z);
    kit.material = tile; kit.quad(p(near, back), p(far, back), p(far, fore), p(near, fore), v3(s * FALL, 1, 0));
    kit.material = m.wall; kit.quad(p(far, back), p(far, fore), p(far, fore, arm), p(far, back, arm), v3(s, 0, 0));
    for (const [z, n] of [[fore, 1], [back, -1]] as const) kit.quad(p(near, z), p(far, z), p(far, z, arm), p(near, z, arm), v3(0, 0, n));
    // where the gutter of the aisle steps down to that of the arm
    const [i, j] = x(half, NAVE - t); kit.quad(v3(i, arm, -27.9), v3(j, arm, -27.9), v3(j, nave, -27.9), v3(i, nave, -27.9), v3(0, 0, -1));
  }
  rim([w0, EAST - 0.3, -11.1, EAST + t], arm, 0, 1); rim([-11.1, EAST, w1, EAST + t], arm, 0, 1);
  kit.material = metal; flat(kit, [-NAVE + t, -27.9, NAVE - t, BEHIND], nave); flat(kit, [w0 + t, EAST + t, w1 - t, -27.9 - t], arm); flat(kit, [-NAVE + t, -27.9 - t, NAVE - t, -27.9], arm);
  tiled(kit, [-half, back, half, BEHIND - 0.9], at(half), RIDGE, 'z', detail, { wall: m.wall, over: 0, tile, edge: 0.05, ends: ['gable', 'gable'] });
  kit.material = m.wall; for (const [z, n, low] of [[back, -1, arm], [BEHIND - 0.9, 1, nave]] as const) kit.quad(v3(-half, low, z), v3(half, low, z), v3(half, at(half), z), v3(-half, at(half), z), v3(0, 0, n));
  for (const s of [-1, 1]) kit.quad(v3(s * half, nave, -27.9), v3(s * half, nave, BEHIND - 0.9), v3(s * half, at(half), BEHIND - 0.9), v3(s * half, at(half), -27.9), v3(s, 0, 0));
  if (detail < 2) { kit.material = m.high; turned(kit, -9.4, -28.9, [[1, arm], [1, WALL + 1], [1.08, WALL + 1.05], [0, WALL + 1.6]], detail ? 6 : 10); }
}
