import type { Builder } from '../build.ts';
import { UP, boxFaces, facade, turned, type Detail, type Facade, type MeshKit } from './medievalKit.ts';
import { shaped } from './modernParts.ts';
import { sash as bars } from './lagrimasParts.ts';
import { flat, hole, leanTo, pierced, tiled, under, wing, type Box, type Hole } from './medievalParts.ts';

/**
 * The leper hospital of São Lázaro: sites/coimbra-timeline/dossiers/hospital-de-sao-lazaro/README.md. All of it is drawn by Macomboa's plan of 1803; numbers here are points
 * of that plan as it is shown 1125 wide, 0.078 m each (the scale by its remains on the air photographs of 2004 and 2007). The frame looks north-west,
 * to the lane that ran down to the river: x runs to the river, z = 0 is the end wall of the kitchen, y = 0 the court.
 */
const S = 0.078, MID = 14.3, X = (py: number) => (1271 - py) * S - MID, Z = (px: number) => (px - 640) * S;
/** A block of the plan by its left, top, right and bottom. */
const on = (l: number, t: number, r: number, b: number): Box => [X(b), Z(l), X(t), Z(r)];
const ROW = [72, 141] as const, CHAPEL = on(201, 1341, 280, 1473), PORCH = on(201, 1290, 280, 1341), PASSAGE = on(164, 1341, 201, 1447), VESTRY = on(280, 1381, 318, 1438);
const MEN = on(349, 1271, 597, 1369), WOMEN = on(338, 1003, 438, 1202), OFFICE = on(301, 828, 438, 1003), THIRD = on(255, 840, 301, 905), KITCHEN = on(438, 1121, 640, 1210);
/** the doors of the ten houses, down the plan */
const DOORS = [823, 896, 972, 1036, 1090, 1145, 1201, 1266, 1316, 1427];
type Side = 'f' | 'r' | 'b' | 'l';
type Look = { wall: string; tile: string };

/** A block under its own roof: openings only in the sides that are given. */
function house(kit: MeshKit, b: Box, eaves: number, ridge: number, long: 'x' | 'z', ground: (x: number, z: number) => number, detail: Detail, look: Look, open: Partial<Record<Side, Hole[][]>>, o: { ends?: readonly ['gable' | 'hip' | 'open', 'gable' | 'hip' | 'open']; back?: string } = {}) {
  const foot = under(ground, b); for (const [i, { f, half }] of boxFaces(kit, ...b).entries()) { const rows = open['frbl'[i] as Side]; kit.material = look.wall; if (rows) pierced(f, -half, half, foot, eaves, rows, detail, { back: o.back ?? 'dark', trim: 'stoneOld', w: 0.14, depth: 0.28 }); else f.panel(-half, half, foot, eaves, 0); }
  tiled(kit, b, eaves, ridge, long, detail, { ends: o.ends ?? ['gable', 'gable'], wall: look.wall, tile: look.tile, over: 0.3 });
}
/** Leaves in the doors of a wall. */
const leaves = (f: Facade, doors: readonly Hole[], detail: Detail) => { if (detail === 2) return; f.kit.material = 'door'; for (const d of doors) f.fill(d, detail ? 0.05 : -0.18, 4); };
/** Four walls without a roof. */
function shell(kit: MeshKit, [x0, z0, x1, z1]: Box, foot: number, h: number, look: Look) {
  const t = 0.28, x = (x0 + x1) / 2, z = (z0 + z1) / 2; kit.material = look.wall;
  kit.box(x, z0 + t, foot, h * 0.86, (x1 - x0) / 2, t, [false, true]); kit.box(x, z1 - t, foot, h * 0.94, (x1 - x0) / 2, t, [false, true]);
  kit.box(x0 + t, z, foot, h, t, (z1 - z0) / 2, [false, true]); kit.box(x1 - t, z, foot, h * 0.78, t, (z1 - z0) / 2, [false, true]);
}
/** Steps going down from a landing at height `top`, their run along x or z. */
function stair(kit: MeshKit, along: 'x' | 'z', from: number, to: number, a: number, b: number, top: number, low: number, foot: number, detail: Detail) {
  const n = detail === 2 ? 2 : detail ? 5 : Math.max(2, Math.round((top - low) / 0.19)), step = (to - from) / n; kit.material = 'stoneOld';
  for (let i = 0; i < n; i++) { const m = from + step * (i + 0.5), y = top - (top - low) * i / n; if (along === 'x') kit.box(m, (a + b) / 2, foot, y, Math.abs(step) / 2, Math.abs(b - a) / 2, [false, true]); else kit.box((a + b) / 2, m, foot, y, Math.abs(b - a) / 2, Math.abs(step) / 2, [false, true]); }
}
/** The gate of King Manuel: a flat lintel cut by a moulding, the crowned arms between two armillary spheres (a print of it, alta-324). */
function gate(kit: MeshKit, foot: number, detail: Detail, carved: boolean, look: Look) {
  const z = Z(597), u = X(1237), half = 1.15, l = X(1271), r = X(1210), f = facade(kit, 0, z, 0, 1), top = carved ? 3.95 : 3.1, h = carved ? 2.65 : 2.35, t = 0.55, d = hole(u, half * 2, 0, h, 0);
  for (const [a, b] of [[l, u - half], [u + half, r]]) { kit.material = look.wall; kit.box((a + b) / 2, z - t / 2, foot, top, (b - a) / 2, t / 2, [false, true]); }
  kit.material = look.wall; kit.box(u, z - t / 2, h, top, half, t / 2, [true, true]); kit.material = 'stoneOld'; kit.box(u, z - t / 2, foot, 0.02, half, t / 2, [false, true]);
  if (detail === 2) return;
  kit.material = 'stoneOld'; for (const s of [-1, 1]) { f.block(u + s * (half + 0.2) - 0.2, u + s * (half + 0.2) + 0.2, 0, h, 0, 0.14); if (carved) f.block(u + s * (half + 0.2) - 0.28, u + s * (half + 0.2) + 0.28, 0, 0.4, 0, 0.22); }
  f.block(u - half - 0.4, u + half + 0.4, h, h + 0.32, 0, 0.14); kit.material = 'door'; f.block(u - half, u - half + 0.09, 0, d.spring, -1.5, -0.1); f.block(u + half - 0.09, u + half, 0, d.spring, -1.5, -0.1);
  if (!carved) return;
  kit.material = 'stoneOld'; f.block(u - half - 0.45, u + half + 0.45, h + 0.32, h + 0.42, 0, 0.26);
  shaped(f, u, [[0.1, h + 0.42], [0.27, h + 0.55], [0.3, h + 1]], 0, 0.22); shaped(f, u, [[0.33, h + 1], [0.4, h + 1.2], [0.2, h + 1.24]], 0, 0.3);
  if (detail) return;
  for (const k of [-0.28, -0.14, 0, 0.14, 0.28]) f.block(u + k - 0.04, u + k + 0.04, h + 1.2, h + 1.32, 0.1, 0.28);
  for (const s of [-1, 1]) { const p = f.at(u + s * 0.95, 0, 0.16); kit.material = 'stoneOld'; turned(kit, p.x, p.z, [[0.13, h + 0.42], [0.06, h + 0.52], [0.17, h + 0.62], [0.22, h + 0.76], [0.17, h + 0.9], [0.05, h + 0.98], [0, h + 1.04]], 8); }
}
/** The porch of the chapel: a breast wall and three openings between two columns, its roof leaning on the front. */
function porch(kit: MeshKit, foot: number, detail: Detail, look: Look) {
  const [x0, z0, x1, z1] = PORCH, t = 0.4, zm = (z0 + z1) / 2, head = 2.6;
  kit.material = look.wall; for (const z of [z0 + t / 2, z1 - t / 2]) kit.box((x0 + x1) / 2, z, foot, 3, (x1 - x0) / 2, t / 2, [false, true]);
  kit.box(x1 - t / 2, zm, head, 3, t / 2, (z1 - z0) / 2 - t, [true, true]); kit.box(x1 - t / 2, z0 + t + 0.5, foot, head, t / 2, 0.5, [false, true]); kit.box(x1 - t / 2, z1 - t - 0.5, foot, head, t / 2, 0.5, [false, true]);
  kit.material = 'stoneOld'; for (const s of [-1, 1]) kit.box(x1 - t / 2, zm + s * 1.2, foot, 0.85, t / 2 + 0.03, 0.55, [false, true]); kit.box(x1 - t / 2, zm, foot, 0.04, t / 2, 0.7, [false, true]);
  if (detail < 2) for (const s of [-1, 1]) turned(kit, x1 - t / 2, zm + s * 0.72, detail ? [[0.12, 0.85], [0.12, head]] : [[0.17, 0.85], [0.17, 0.95], [0.11, 1.02], [0.1, head - 0.28], [0.13, head - 0.24], [0.19, head - 0.06], [0.19, head]], detail ? 5 : 8);
  leanTo(kit, PORCH, 'r', 3, 4, detail, { wall: look.wall, tile: look.tile });
}

/**
 * lazaroHospital. look.state: 'old' (1210: that the house was of the same make is a guess: low houses in a row, a plain chapel, wards); 'full' (after the works of King Manuel,
 * as in 1803); 'late' (about 1852: the ends of the row have lost their roofs, a lean-to stands behind the men's ward); 'last' (a photograph of about 1990: the men's ward with
 * six windows on two floors, a house of two floors put over the chapel; the rest as on Costa's plan of 1893).
 */
export const lazaroHospital: Builder = (kit, it, ground, detail) => {
  const state = it.look?.state, old = state === 'old', last = state === 'last', worn = state === 'late' || last, T = detail === 2, look: Look = { wall: old ? 'plaster' : 'white', tile: 'tileOld' }, all = on(72, 806, 640, 1473), foot = under(ground, all);
  // the court: made level over the lower ground, on a wall of rough stone
  for (const b of [on(72, 806, 438, 1473), on(438, 1121, 640, 1473)]) { for (const [i, { f, half }] of boxFaces(kit, ...b).entries()) if (!(b[1] > -20 && i === 2)) { kit.material = 'rough'; f.panel(-half, half, foot, -0.02, 0); } kit.material = 'earth'; flat(kit, b, -0.02); }
  // the row of houses, each with a door and a window to the court, a chimney each
  const top = old ? 2.7 : 4.9, rise = 1.75, first = worn ? 935 : 700, end = worn ? 1364 : 1435, row = on(ROW[0], first, ROW[1], end), mid = (row[0] + row[2]) / 2, here = DOORS.filter((y) => y > first && y < end), doors = here.map((y) => hole(X(y) - mid, 0.95, 0, 2.05, 0));
  house(kit, row, top, top + rise, 'x', ground, detail, look, { f: [doors, ...old ? [] : [here.map((y) => hole(X(y) - mid, 0.75, 3, 4, 0))]] }, { ends: ['gable', 'gable'] });
  leaves(facade(kit, mid, row[3], 0, 1), doors, detail);
  if (!T && !old) for (const y of here) { kit.material = look.wall; kit.box(X(y) + 1.5, row[1] + 0.7, top - 0.2, top + rise + 0.75, 0.3, 0.26, [false, true]); kit.material = 'tileOld'; kit.box(X(y) + 1.5, row[1] + 0.7, top + rise + 0.75, top + rise + 0.85, 0.38, 0.34); }
  if (worn) { shell(kit, on(ROW[0], 700, ROW[1], 820), foot, 4.3, look); shell(kit, on(ROW[0], 820, ROW[1], 935), foot, 4.6, look); shell(kit, on(ROW[0], 1364, ROW[1], 1435), foot, 4.4, look); }
  // the chapel, its porch, the passage and the vestry beside it
  const front = CHAPEL[2], zm = (CHAPEL[1] + CHAPEL[3]) / 2, g = facade(kit, front, zm, 1, 0), way: Hole = hole(0, 1.35, 0, 2.55, 0.85), tall = last ? 9.6 : 4.9;
  const views = last ? [[hole(-1.4, 0.95, 5.4, 7, 0), hole(1.4, 0.95, 5.4, 7, 0)]] : [];
  house(kit, CHAPEL, tall, tall + 1.7, 'x', ground, detail, look, { r: [[way], ...last ? [[hole(0, 0.95, 4.4, 5.8, 0)], [hole(0, 0.95, 7.2, 8.8, 0)]] : []], ...last ? { f: views } : {} }, { ends: last ? ['hip', 'hip'] : ['gable', 'gable'], back: last ? 'glass' : 'dark' });
  leaves(g, [way], detail);
  if (!T && !old) { // the old cornice, and the two spouts on its corners
    kit.material = 'stoneOld'; g.block(-3.12, 3.12, 4.35, 4.6, 0, 0.16); for (const s of [-1, 1]) { const a = g.at(s * 3.05, 4.3, 0.1), b = g.at(s * 3.5, 4.22, 0.62); kit.beam(a, b, 0.2, 0.2, UP, [true, true]); if (!detail) turned(kit, b.x, b.z, [[0, 4.06], [0.14, 4.14], [0.15, 4.26], [0, 4.38]], 6); }
  }
  porch(kit, foot, detail, look);
  for (const [b, low, s] of [[PASSAGE, 'b', -1], [VESTRY, 'f', 1]] as const) {
    const f0 = under(ground, b); for (const [i, { f, half }] of boxFaces(kit, ...b).entries()) { if (i === (s < 0 ? 0 : 2)) continue; kit.material = look.wall; const d = s < 0 && i === 1 ? [hole(0, 0.95, 0, 2.05, 0)] : []; pierced(f, -half, half, f0, 2.7, [d], detail, { back: 'door', trim: 'stoneOld', w: 0.14, depth: 0.2 }); }
    leanTo(kit, b, low, 2.7, 3.8, detail, { wall: look.wall, tile: look.tile });
  }
  // the men's ward, once a granary: its door is at the head of an outer stair
  const high = last ? 6.9 : old ? 4.4 : 5.7, sash = Array.from({ length: 6 }, (_, i) => (i - 2.5) * 3.1), lights = last ? [sash.map((u, i) => i === 1 || i === 2 ? hole(u, 1.05, 0.1, 2.5, 0) : hole(u, 0.95, 1.1, 2.5, 0)), sash.map((u) => hole(u, 0.95, 4.3, 5.9, 0))] : old ? [[-6, 0, 6].map((u) => hole(u, 0.7, 2.3, 3.3, 0))] : [[-6.4, 0, 6.4].map((u) => hole(u, 0.7, 1.3, 2, 0)), [-7, -3.5, 0, 3.5, 7].map((u) => hole(u, 0.8, 3.7, 4.8, 0))];
  const up = old ? 1.2 : 3.1, enter = hole(-(X(1335) - (MEN[0] + MEN[2]) / 2), 1.05, up, up + 2.1, 0);
  house(kit, MEN, high, high + 2.2, 'z', ground, detail, look, { r: lights, b: [[enter]] }, { back: last ? 'glass' : 'dark' }); leaves(facade(kit, (MEN[0] + MEN[2]) / 2, MEN[1], 0, -1), [enter], detail);
  if (last) { const f = facade(kit, MEN[2], (MEN[1] + MEN[3]) / 2, 1, 0); for (const o of lights.flat()) bars(f, o, detail, -0.22); for (const o of [hole(0, 0.95, 4.4, 5.8, 0), hole(0, 0.95, 7.2, 8.8, 0)]) bars(g, o, detail, -0.22); }
  const [s0, s1] = [Z(334), MEN[1]]; kit.material = 'stoneOld'; kit.box((X(1347) + X(1326)) / 2, (s0 + s1) / 2, foot, up, (X(1326) - X(1347)) / 2, (s1 - s0) / 2, [false, true]);
  if (old) stair(kit, 'x', X(1326), X(1295), s0, s1, up - 0.19, 0, foot, detail);
  else { stair(kit, 'x', X(1326), X(1291), s0, s1, up - 0.19, 1.65, foot, detail); kit.material = 'stoneOld'; kit.box(X(1283), (s0 + s1) / 2, foot, 1.65, 0.62, (s1 - s0) / 2, [false, true]); stair(kit, 'z', s0, Z(293), X(1291), X(1275), 1.5, 0, foot, detail); }
  if (worn) { const b = on(349, 1369, 597, 1420), f0 = under(ground, b); for (const [i, { f, half }] of boxFaces(kit, ...b).entries()) if (i !== 1) { kit.material = look.wall; f.panel(-half, half, f0, 3.4, 0); } leanTo(kit, b, 'l', 3.4, 4.7, detail, { wall: look.wall, tile: look.tile }); }
  // the women's ward and the rooms beyond it, over store rooms
  const we = old ? 3.4 : 5.3, wx = (WOMEN[0] + WOMEN[2]) / 2, wz = (WOMEN[1] + WOMEN[3]) / 2, fl = old ? 0.35 : 2.7, wd = hole(-1.6, 1, fl, fl + 2.05, 0), low = [1076, 1142].map((y) => hole(-(X(y) - wx), 1, 0, 2.1, 0));
  house(kit, WOMEN, we, we + 2.1, 'x', ground, detail, look, { b: old ? [low] : [low, [1050, 1100, 1160].map((y) => hole(-(X(y) - wx), 0.8, 3.4, 4.5, 0))], l: [[wd]], f: old ? [] : [[-4.5, 4.5].map((u) => hole(u, 0.8, 3.4, 4.5, 0))] }, { ends: ['gable', old ? 'gable' : 'open'] });
  leaves(facade(kit, wx, WOMEN[1], 0, -1), low, detail); leaves(facade(kit, WOMEN[0], wz, -1, 0), [wd], detail);
  { const z = wz - 1.6, a = X(1202); kit.material = 'stoneOld'; kit.box(a - 0.6, z, foot, fl, 0.6, 0.75, [false, true]); if (!old) stair(kit, 'z', z + 0.75, z + 4.3, a - 1.2, a, fl - 0.19, 0, foot, detail); }
  if (!old) {
    const oe = 5.6, ox = (OFFICE[0] + OFFICE[2]) / 2, oz = (OFFICE[1] + OFFICE[3]) / 2, od = hole(Z(320) - oz, 1.05, 2.7, 4.8, 0);
    house(kit, OFFICE, oe, oe + 2.6, 'x', ground, detail, look, { l: [[od]], r: [[-3, 3].map((u) => hole(u, 0.8, 3.6, 4.7, 0))], b: [[hole(1.5, 1, 0, 2.1, 0)], [-3.6, 1.5].map((u) => hole(u, 0.8, 3.6, 4.7, 0))], f: [[-3.6, 3.6].map((u) => hole(u, 0.8, 3.6, 4.7, 0))] });
    leaves(facade(kit, OFFICE[0], oz, -1, 0), [od], detail); const a = OFFICE[0]; kit.material = 'stoneOld'; kit.box(a - 0.5, Z(319), foot, 2.7, 0.5, 1.35, [false, true]); stair(kit, 'x', a - 1, X(1057), Z(302), Z(336), 2.5, 0, foot, detail);
    const te = 4.6, tz = (THIRD[1] + THIRD[3]) / 2, td = hole(0, 0.95, 2.4, 4.3, 0); for (const [i, { f, half }] of boxFaces(kit, ...THIRD).entries()) if (i) { kit.material = look.wall; pierced(f, -half, half, foot, te, [i === 3 ? [td] : []], detail, { back: 'door', trim: 'stoneOld', w: 0.14, depth: 0.2 }); } leanTo(kit, THIRD, 'b', te, te + 0.75, detail, { wall: look.wall, tile: look.tile });
    kit.material = 'stoneOld'; kit.box(THIRD[0] - 0.5, tz, foot, 2.4, 0.5, 0.65, [false, true]); stair(kit, 'z', tz - 0.65, THIRD[1] - 2, THIRD[0] - 1, THIRD[0], 2.2, 0, foot, detail);
    if (!T) { kit.material = 'stoneOld'; const wx0 = X(946), wz0 = Z(286); turned(kit, wx0, wz0, [[0.75, -0.02], [0.75, 0.8], [0.5, 0.8]], detail ? 6 : 10, 0, 'open'); kit.material = 'dark'; turned(kit, wx0, wz0, [[0.52, 0.6], [0, 0.61]], detail ? 6 : 10); }
  }
  // the kitchen with its great flue
  const ke = old ? 2.8 : 3.3, kz = (KITCHEN[1] + KITCHEN[3]) / 2, kd = [541, 579].map((p) => hole(Z(p) - kz, 1, 0, 2.1, 0));
  house(kit, KITCHEN, ke, ke + 1.9, 'z', ground, detail, look, { l: [kd], r: [[-5, 5].map((u) => hole(u, 0.8, 1.2, 2.2, 0))] }, { ends: [old ? 'gable' : 'open', 'gable'] }); leaves(facade(kit, KITCHEN[0], kz, -1, 0), kd, detail);
  { const z = Z(521), h = ke + 3; kit.material = look.wall; kit.box(KITCHEN[2] - 0.55, z, 0, h, 0.6, 1.5, [false, true]); if (!T) { kit.material = 'tileOld'; kit.box(KITCHEN[2] - 0.55, z, h, h + 0.12, 0.7, 1.6); } }
  gate(kit, foot, detail, !old, look);
  // the wall between court and garden, a gate and steps in it
  const w0 = X(806), wall = (z0: number, z1: number) => { kit.material = look.wall; kit.box(w0 - 0.25, (z0 + z1) / 2, foot, 1.9, 0.25, (z1 - z0) / 2, [false, true]); }; wall(Z(141), Z(167)); wall(Z(181), old ? Z(338) : Z(301));
};

/** lazaroChapel: São Lourenço across the lane, a ruin in 1803. Its walls by the plan, all else a guess. */
export const lazaroChapel: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, b: Box = [-w / 2, -d, w / 2, 0], door = hole(0, 1.2, 0, 2.3, 0.6);
  wing(kit, b, h - 1.9, h - 0.5, ground, detail, { wall: 'plaster', tile: 'tileOld', long: 'z', faces: 'rbl', windows: 'rl', rows: [[1.9, 2.8, 0.22]], bay: 5 });
  const f = facade(kit, 0, 0, 0, 1); kit.material = 'plaster'; pierced(f, -w / 2, w / 2, under(ground, b), h - 1.9, [[door]], detail, { back: 'door', trim: 'stoneOld', w: 0.2, depth: 0.3 });
  if (detail < 2) { kit.material = 'stoneOld'; f.block(-0.05, 0.05, h - 0.45, h + 0.35, -0.2, -0.1); f.block(-0.24, 0.24, h - 0.02, h + 0.08, -0.2, -0.1); }
};
export const LAZARO_KINDS: Record<string, Builder> = { lazaroHospital, lazaroChapel };
