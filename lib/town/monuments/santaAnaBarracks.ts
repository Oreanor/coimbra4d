import type { Builder } from '../build.ts';
import { arcade, courtFaces, facade, footOf, front, ledge, pilaster, portal, rim, shaped, v3, window, wing, type Box, type Detail, type Facade, type Ground, type MeshKit, type Row, type Skin } from './modernParts.ts';

// The barracks of Santa Ana. Heights over 99.7 m, off the laser survey of 2024; outline and courts off the town plan of 1934, which lies within a metre of it.
// The front looks north, over Rua Infantaria 23: project of 1909, photograph of 26.2.1961, the street in 2026. (It was once set to the west here by mistake.)
// The record keeps the western wall as its z = 0, x to the south; so the front is the wall at x = -H, and its own u runs to the west.

const UP = v3(0, 1, 0);
const WHITE: Skin = { wall: 'white', trim: 'stone', roof: 'tile' };
/** the yards and the ground floor lie so much over the record's floor */
const FLOOR = 3.2, BACK = 86.4, EAVES = 12.9, RIDGE = 17.4;
const LOW = window(5.1, 1.9, 0.52, { bars: [2, 3], frame: 0.24, head: 'ledge', deep: true }), HIGH = window(9.9, 1.6, 0.52, { bars: [2, 3], frame: 0.24, head: 'ledge', deep: true });
const PLAIN: Row[] = [window(5.1, 1.7, 0.5), window(9.7, 1.6, 0.5)];

type P = readonly [number, number, number];
const quad = (kit: MeshKit, a: P, b: P, c: P, d: P, out = UP) => kit.quad(v3(...a), v3(...b), v3(...c), v3(...d), out);
const tri = (kit: MeshKit, a: P, b: P, c: P, out = UP) => kit.tri(v3(...a), v3(...b), v3(...c), out);

/** A pilaster that keeps its sides at the middle distance too: the corners of the house show them. */
function pier(f: Facade, u: number, w: number, y0: number, y1: number, d: number, detail: Detail) { if (detail === 1) f.block(u - w, u + w, y0, y1, 0, d); else pilaster(f, u, w, y0, y1, d, detail); }

/** A stone balcony with balusters. */
function stoneBalcony(f: Facade, u: number, half: number, y: number, out: number, detail: Detail) {
  f.kit.material = 'stone';
  f.block(u - half, u + half, y - 0.25, y, 0, out);
  if (detail) { f.block(u - half, u + half, y, y + 0.95, out - 0.2, out); return; }
  f.block(u - half, u + half, y + 0.8, y + 0.95, out - 0.24, out); f.block(u - half, u + half, y, y + 0.12, out - 0.24, out);
  for (const s of [-1, 1]) { f.block(u + s * (half - 0.12) - 0.12, u + s * (half - 0.12) + 0.12, y + 0.12, y + 0.8, out - 0.24, out); f.block(u + s * (half - 0.08) - 0.08, u + s * (half - 0.08) + 0.08, y, y + 0.95, 0, out - 0.24); }
  const n = Math.round((2 * half - 0.5) / 0.26);
  for (let i = 0; i < n; i++) { const a = u - half + 0.25 + (i + 0.5) * (2 * half - 0.5) / n; f.block(a - 0.06, a + 0.06, y + 0.12, y + 0.8, out - 0.18, out - 0.06); }
}

/** The front, `far` to either side of the axis of its gable; `end` its length to the east. */
function north(kit: MeshKit, H: number, ground: Ground, detail: Detail) {
  const f = facade(kit, -H, -BACK / 2, -1, 0), half = BACK / 2, foot = footOf(ground, [-H, -BACK, -H + 1, 0]);
  // bays: from, to, whether below there are windows too, how many beside one another
  const bays: [number, number, boolean, number][] = [[-3.3, 3.3, false, 3]];
  for (const s of [-1, 1]) {
    for (const [u, w] of [[4.95, 1.65], [8.45, 1.35], [11.15, 1.35], [13.85, 1.35], [17.9, 1.65], [21.2, 1.65], [24.7, 1.6], [33.5, 1.65], [36.8, 1.65], [40.2, 1.75]]) bays.push([s * u - w, s * u + w, true, 1]);
    bays.push([s * 28.9 - 2.6, s * 28.9 + 2.6, false, 2]);
  }
  if (detail === 2) {
    kit.material = 'white'; f.panel(-half, half, foot, EAVES, 0); kit.material = 'stone'; f.panel(-half, half, foot, 4, 0.1); f.block(-half, half, EAVES - 0.3, 13.8, -0.35, 0.15);
    kit.material = 'glass'; for (const s of [-1, 1]) for (const u of [11.15, 21.2, 36.8]) for (const r of [LOW, HIGH]) f.panel(s * u - 2.2, s * u + 2.2, r.y + 0.2, r.t, 0.12); f.panel(-2.6, 2.6, HIGH.y, HIGH.t, 0.12);
  } else {
    bays.sort((a, b) => a[0] - b[0]);
    let u = -half;
    for (const [a, b, low, n] of bays) { if (a > u + 0.01) front(f, u, a, foot, EAVES, [], WHITE, detail, { cellar: false }); front(f, Math.max(a, u), b, foot, EAVES, low ? [LOW, HIGH] : [HIGH], WHITE, detail, { n, cellar: false }); u = b; }
    front(f, u, half, foot, EAVES, [], WHITE, detail, { cellar: false });
    // plinth, course, cornice; piers of the full height
    kit.material = 'stone';
    let from = -half;
    for (const [a, b] of [[-30.7, -27.1], [-1.5, 1.5], [27.1, 30.7], [half, half]]) { f.block(from, a, foot, 4, 0, 0.12); from = b; }
    ledge(f, -half, half, 8.75, 9.05, 0.16, detail); ledge(f, -half, half, 12.5, EAVES, 0.4, detail);
    for (const s of [-1, 1]) for (const [p, w] of [[6.9, 0.5], [15.4, 0.5], [42.7, 0.5]]) { pier(f, s * p, w, 4, 12.5, 0.2, detail); kit.material = 'stone'; f.block(Math.max(-half, s * p - w - 0.15), Math.min(half, s * p + w + 0.15), foot, 4.2, 0, 0.42); }
    // the parapet: open between the gable and the next piers, else a plain wall
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-half, -15.4] : [15.4, half]; f.block(a, b, 12.9, 13.8, -0.35, 0.06);
      const [c, d] = s < 0 ? [-15.4, -7.2] : [7.2, 15.4];
      if (detail) { f.block(c, d, 12.9, 13.8, -0.3, 0.06); continue; }
      f.block(c, d, 13.62, 13.8, -0.3, 0.08); f.block(c, d, 12.9, 13.05, -0.3, 0.08);
       for (let i = 0, n = 26; i < n; i++) { const t = c + (i + 0.5) * (d - c) / n; f.block(t - 0.07, t + 0.07, 13.05, 13.62, -0.18, -0.04); }
    }
    // the great door under its long balcony, a gate for wagons in each wing, a small balcony between
    f.block(-3.2, 3.2, 4, 8.5, 0, 0.14); f.block(-3.2, -1.5, foot, 4, 0, 0.16); f.block(1.5, 3.2, foot, 4, 0, 0.16);
    const n = facade(kit, -H - 0.14, -BACK / 2, -1, 0);
    portal(n, { half: 1.15, top: 6.1, rise: 1.15, beam: 7.9, y0: 2.65, gable: 'none', columns: 0, out: 0.2 }, 'stone', detail);
    stoneBalcony(f, 0, 3.6, 9.1, 1.2, detail);
    kit.material = 'stone'; for (const s of [-1, 1]) for (const c of [1.2, 3.2]) f.block(s * c - 0.2, s * c + 0.2, 8.2, 8.9, 0, 0.8);
    for (const s of [-1, 1]) {
      const g = s * 28.9, arch = { u: g, half: 1.35, y0: foot, spring: 5.9, rise: 1.35 };
      kit.material = 'stone'; f.block(g - 2.35, g - 1.35, foot, 8.75, 0, 0.55); f.block(g + 1.35, g + 2.35, foot, 8.75, 0, 0.55); 
      const o = f.at(g, 0, 0.55), e = facade(kit, o.x, o.z, -1, 0); e.wall(-1.35, 1.35, foot, 8.75, [{ ...arch, u: 0, half: 1.34, rise: 1.34 }], detail ? 4 : 9, { depth: 0.5, reveal: 'stone', back: 'door' });
      stoneBalcony(f, g, 2.35, 9.05, 0.85, detail);
      stoneBalcony(f, s * 11.15, 1.15, 9.5, 0.6, detail);
    }
  }
  // the inner side of the parapet, over the roof; behind the balusters, of each piece
  { const g = facade(kit, -H + 0.35, -BACK / 2, 1, 0); kit.material = 'stone'; for (const [a, b] of detail === 0 ? [[-half, -15.4], [-7.2, 7.2], [15.4, half]] : [[-half, half]]) g.panel(a, b, EAVES - 0.1, 13.8, detail === 2 ? 0 : 0.01);
    if (!detail) for (const [c, d] of [[-15.4, -7.2], [7.2, 15.4]]) {
      g.panel(c, d, 13.62, 13.8, -0.05); g.panel(c, d, EAVES - 0.1, 13.05, -0.05);
      for (let i = 0, n = 26; i < n; i++) { const t = c + (i + 0.5) * (d - c) / n; g.panel(t - 0.07, t + 0.07, 13.05, 13.62, -0.17); }
    } }
  // the gable, its arms left as a plain field (sculpture: see the dossier)
  kit.material = 'stone'; shaped(f, 0, [[7.3, 12.9], [7.3, 13.5], [0, 16.4]], -6.2, 0.2);
  if (detail < 2) {
    kit.material = 'white'; f.kit.tri(f.at(-5.6, 13.6, 0.24), f.at(5.6, 13.6, 0.24), f.at(0, 15.85, 0.24), f.out);
    kit.material = 'stone'; for (const s of [-1, 1]) kit.beam(f.at(s * 7.5, 13.5, 0.2), f.at(0, 16.45, 0.2), 0.6, 0.3, v3(0, 1, 0)); f.block(-7.4, 7.4, 13.1, 13.5, 0.2, 0.5);
  }
  kit.material = 'tile'; for (const s of [-1, 1]) kit.quad(f.at(s * 7.4, 13.53, 0), f.at(s * 7.4, 13.53, -6.2), f.at(0, 16.46, -6.2), f.at(0, 16.46, 0), UP);
}

/** The main block: w along the western wall, two yards behind one another. */
export function barracks(kit: MeshKit, w: number, ground: Ground, detail: Detail, year: number) {
  const T = detail === 2, H = w / 2, late = year > 1934, d = 92.4;
  const court: Box = [-32.2, -44.7, 38.2, -16.8], yard: Box = [-40.2, -85.7, 41.2, -61.4];
  north(kit, H, ground, detail);
  // the outer walls to west, south and east
  const outer = { eaves: 12.7, rise: 0, roof: 'none' as const, skin: WHITE, step: 4.6, rows: PLAIN, far: 4, cellar: false };
  wing(kit, { ...outer, box: [-H, -d, H, 0], hide: 'lb', quoins: 0.9, bands: [[8.75, 0.25, 0.12]] }, ground, detail);
  wing(kit, { ...outer, box: [-39.7, -d, H, -80], hide: 'flr' }, ground, detail);
  { const e = facade(kit, (-H - 39.7) / 2, -BACK, 0, -1); front(e, -(H - 39.7) / 2, (H - 39.7) / 2, footOf(ground, [-H, -BACK, -39.7, -80]), EAVES, [], WHITE, detail, { cellar: false }); }
  // the great yard: arches below, windows above (the plan of 1905 has a walk behind piers on both floors)
  for (const { f, half } of courtFaces(kit, court)) {
    if (!T) arcade(f, half, FLOOR, { step: 4.2, w: 1.5, spring: 2.4, rise: 1.5, top: 4.5, deep: 3 }, WHITE, detail, FLOOR - 0.5);
    front(f, -half, half, T ? FLOOR - 0.5 : FLOOR + 4.5, 11.1, T ? [] : [window(8.4, 1.6, 0.5)], WHITE, detail, { step: 4.2, cellar: false, far: 3 });
    if (detail === 0) { kit.material = 'stone'; ledge(f, -half, half, 10.8, 11.1, 0.2, detail, false); }
  }
  for (const [i, { f, half }] of courtFaces(kit, yard).entries()) front(f, -half, half, 2.4, [12.7, 12.9, 12.9, 12.9][i], T ? [] : PLAIN, WHITE, detail, { step: 4.8, cellar: false, far: 3 });
  kit.material = 'paving';
  for (const [[x0, z0, x1, z1], y, g] of [[court, FLOOR, 3], [yard, 2.9, 0]] as const) kit.quad(v3(x0 - g, y, z0 - g), v3(x1 + g, y, z0 - g), v3(x1 + g, y, z1 + g), v3(x0 - g, y, z1 + g), UP);
  // one roof about the great yard, its ridge nearer the outer walls; the southern range runs on past the second yard
  const E = 0.45, S = H + E, W = E, crest: Box = [-45, -55.4, 46.9, -6], inner: Box = [court[0] + E, court[1] + E, court[2] - E, court[3] - E];
  kit.material = 'tile';
  rim(kit, crest, inner, 15.7, 11.1);
  quad(kit, [-H, 12.7, W], [S, 12.7, W], [46.9, 15.7, -6], [-45, 15.7, -6]);
  quad(kit, [S, 12.7, W], [S, 12.7, -d - E], [46.9, 15.7, -88], [46.9, 15.7, -6]);
  quad(kit, [-39.5, 12.9, -61.4 - E], [yard[2] - E, 12.9, -61.4 - E], [46.9, 15.7, -55.4], [-45, 15.7, -55.4]);
  quad(kit, [yard[2] - E, 12.9, -61.4 - E], [yard[2] - E, 12.9, -d - E], [46.9, 15.7, -88], [46.9, 15.7, -55.4]);
  tri(kit, [S, 12.7, -d - E], [yard[2] - E, 12.9, -d - E], [46.9, 15.7, -88]);
  // the eastern range, low and narrow
  quad(kit, [-42, 12.7, yard[1] + E], [44, 12.7, yard[1] + E], [44, 14.3, -89], [-42, 14.3, -89]);
  quad(kit, [-42, 12.7, -d - E], [44, 12.7, -d - E], [44, 14.3, -89], [-42, 14.3, -89]);
  // the northern range stands over the rest
  const R = -45, a = -7, b = -82, in1 = -36.5, in2 = -39.7;
  quad(kit, [-H, EAVES, W], [-H, EAVES, -BACK - 0.2], [R, RIDGE, b], [R, RIDGE, a]);
  tri(kit, [-H, EAVES, W], [in1, 12.8, W], [R, RIDGE, a]);
  // (past the great yard it meets the range between the yards in a valley, from its eaves up to the wall over the second yard)
  const low = RIDGE - (in2 - R) * (RIDGE - 12.8) / (in1 - R), vale = -58.1;
  const wall = yard[0], top = 15.4 + (in2 - wall) * (RIDGE - 15.4) / (in2 - R), hip = (z: number) => EAVES + (z + BACK + 0.2) * (RIDGE - EAVES) / (b + BACK + 0.2), end = b - (RIDGE - top) * (b + BACK + 0.2) / (RIDGE - EAVES);
  quad(kit, [in1, 12.8, W], [in1, 12.8, -61.4], [in2, low, vale], [R, RIDGE, a]); tri(kit, [in2, low, vale], [R, RIDGE, vale], [R, RIDGE, a]);
  quad(kit, [in2, low, vale], [in2, low, -61.4], [R, RIDGE, -61.4], [R, RIDGE, vale]);
  quad(kit, [in2, 15.4, -61.4], [in2, 15.4, end], [wall, top, end], [R, RIDGE, -61.4]); tri(kit, [wall, top, end], [R, RIDGE, b], [R, RIDGE, -61.4]);
  quad(kit, [-H, EAVES, -BACK - 0.2], [wall, EAVES, -BACK - 0.2], [wall, top, end], [R, RIDGE, b]);
  kit.material = 'white'; quad(kit, [R, RIDGE, -61.4], [in2, 15.4, -61.4], [in2, 12.8, -61.4], [R, 12.8, -61.4], v3(0, 0, 1));
  quad(kit, [yard[0], 12.8, -61.42], [in2, 12.8, -61.42], [in2, 15.4, -61.42], [yard[0], 15.5, -61.42], v3(0, 0, -1));
  tri(kit, [in2, low, vale], [in2, low, -61.4], [in2, 12.8, -61.4], v3(1, 0, 0));
  // its wall over the second yard, up to the slope and at the end down along the hip
  { const out = v3(1, 0, 0), z = yard[1];
    quad(kit, [wall, 12.8, -61.4], [wall, top, -61.4], [wall, top, end], [wall, 12.8, end], out); quad(kit, [wall, 12.8, end], [wall, top, end], [wall, hip(z), z], [wall, 12.8, z], out);
    quad(kit, [wall, 12.6, z], [wall, hip(z), z], [wall, EAVES, -BACK - 0.2], [wall, 12.6, -BACK - 0.2], out); }
  // (one chimney behind the front, photographs of 1961 and 2026)
  if (!T) { kit.material = 'white'; kit.box(-43.6, -71, 15, 19, 0.4, 0.4); }
  if (!late) return;
  // raised since: three attics over the western wall, a wider piece of the eastern range with lean-tos to either side
  const attic = T ? [] : [window(13.4, 1.2, 0.5)];
  for (const [x0, x1] of [[-38.4, -25.4], [-9, 5.2], [25.2, 37.6]]) wing(kit, { box: [x0, -5.8, x1, 0.2], eaves: 15.4, rise: 2, along: 'x', foot: 12.4, skin: WHITE, faces: { f: attic, r: [], b: [], l: [] }, step: 4, cellar: false, over: 0.35 }, ground, detail);
  for (const box of [[-18.6, -98.2, -5.6, -d + 0.3], [37.4, -103.2, H - 0.04, -d + 0.3]] as Box[]) wing(kit, { box, eaves: 10.5, rise: 0.4, skin: WHITE, faces: { l: [], r: [], b: [window(7.9, 1.2, 0.5)] }, hide: 'f', step: 4, cellar: false, over: 0.2 }, ground, detail);
  wing(kit, { box: [-5.6, -96.6, 37.4, -d + 6.7], eaves: 12.9, rise: 2.5, along: 'x', roof: 'gable', skin: WHITE, faces: { b: PLAIN.slice(1), f: [], l: [], r: [] }, step: 4.8, cellar: false }, ground, detail);
}

/** The corner on the street, behind the front: an arm bent along the slanting street in 1934, a closed block about a light well since. x and z as in the main block. */
export function corner(kit: MeshKit, [ox, oz]: readonly [number, number], ground: Ground, detail: Detail, year: number) {
  const T = detail === 2, late = year > 1934, at = (u: number, y: number, v: number): P => [u - ox, y, v - oz], land = ground;
  const wall = (a: readonly [number, number], b: readonly [number, number], side: number, rows: readonly Row[], street: boolean) => {
    const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), f = facade(kit, (a[0] + b[0]) / 2 - ox, (a[1] + b[1]) / 2 - oz, side * dz / l, -side * dx / l);
    const low = Math.min(...[a, b].map(([x, z]) => land(x - ox, z - oz))) - 1.2, top = street ? 13.6 : 12.9;
    front(f, -l / 2, l / 2, Math.min(low, 3), top, rows, WHITE, detail, { step: 3.6, land, cellar: false, far: 2, quoins: street ? 0.7 : 0 });
    if (street) { const p = f.at(0, 0, T ? 0 : -0.35); kit.material = 'stone'; facade(kit, p.x, p.z, -side * dz / l, side * dx / l).panel(-l / 2, l / 2, EAVES - 0.2, 13.6, 0); }
    if (T) return f;
    kit.material = 'stone';
    if (street) { ledge(f, -l / 2, l / 2, 12.5, EAVES, 0.36, detail); ledge(f, -l / 2, l / 2, 8.75, 9.05, 0.16, detail); for (const s of [-1, 1]) pier(f, s * (l / 2 - 0.65), 0.6, Math.min(low, 3), 12.5, 0.25, detail); f.block(-l / 2, l / 2, 13.4, 13.6, -0.35, 0.05); }
    return f;
  };
  const A = [-49.6, -86.4] as const, B = [-49.4, -102.6] as const, C = [-32.3, -117.8] as const, D = [-32.2, -104] as const, F = [-39.3, -98.6] as const, G = [-39.3, -92] as const, rows = [LOW, HIGH];
  // (photograph of 1961: beside the front a wagon door between stone piers under a balcony, then a tall door, a pier, and windows below only past it)
  const side = wall(A, B, 1, [{ ...LOW, only: (i) => i === 0 }, HIGH], true);
  if (!T) for (const [u, h, jamb] of [[2.6, 1.5, 0.9], [-1.4, 0.75, 0.3]]) {
    const p = side.at(u, 0, 2), g = land(p.x, p.z), t = 6.4; kit.material = 'stone';
    for (const e of [-1, 1]) side.block(u + e * h - (e < 0 ? jamb : 0), u + e * h + (e < 0 ? 0 : jamb), g - 0.8, t, 0, 0.35);
    side.block(u - h - jamb, u + h + jamb, t, t + 0.5, 0, 0.42); kit.material = 'door'; side.panel(u - h, u + h, g - 0.3, t, 0.06);
    if (h > 1) { kit.material = 'stone'; side.block(u - h - jamb, u + h + jamb, t + 0.5, 8.75, 0, 0.3); stoneBalcony(side, u, 2.4, 9.05, 0.8, detail); } else { kit.material = 'stone'; pier(side, -3.2, 0.6, g - 0.8, 12.5, 0.25, detail); }
  }
  wall(B, C, 1, rows, true); wall(D, F, 1, PLAIN, false); wall(F, G, 1, PLAIN, false);
  const Y = 12.9, r0 = at(-44.5, 15.2, -84), r1 = at(-44.4, 15.2, -100.4), r2 = at(-32.2, 15.2, -111.2), q = (p: readonly [number, number], y = Y) => at(p[0], y, p[1]);
  kit.material = 'tile';
  quad(kit, q([A[0], -84]), q(B), r1, r0); quad(kit, q(B), q(C), r2, r1); quad(kit, q(D), q(F), r1, r2); quad(kit, q(F), q([G[0], -84]), r0, r1);
  kit.material = late ? 'tile' : 'white'; tri(kit, q(C), q(D), r2, v3(1, 0, 0));
  if (!late) { wall(C, D, 1, PLAIN, false); return; }
  const I = [-19.4, -118.8] as const, K = [-20, -92.4] as const, L = [-33, -92.4] as const;
  wall(C, I, 1, rows, true); wall(I, K, 1, PLAIN, false); wall(L, [-32.7, -103.9], 1, PLAIN, false);
  const s0 = at(-26.2, 15.1, -92.4), s1 = at(-26, 15.1, -112.2);
  kit.material = 'tile'; quad(kit, q(I), q(K), s0, s1); tri(kit, q(C), q(I), s1); quad(kit, q(C), q(L), s0, s1);
  kit.material = 'white'; tri(kit, q(L), q(K), s0, v3(0, 0, 1));
}

/** The low range along the street to the east, later than the plan of 1934: one floor on ground 7 m higher. */
export function store(kit: MeshKit, w: number, d: number, ground: Ground, detail: Detail) {
  wing(kit, { box: [-w / 2, -d, w / 2, 0], eaves: 5, rise: 2.7, along: 'x', skin: WHITE, rows: [window(1.5, 1.5, 0.6)], step: 4.2, far: 4 }, ground, detail);
}

/** Before the front: the outside stair to the great door, a flight between two blocks of dressed stone, and the bank held up level to either side of it. Its record looks north; z = 0 at the street, x to the west. */
export function forecourt(kit: MeshKit, w: number, d: number, ground: Ground, detail: Detail) {
  const half = 6.5, flight = 3.9, top = 2.6, low = ground(0, -0.5) - 0.02, n = detail === 2 ? 3 : detail ? 8 : Math.round((top - low) / 0.165), land = 2.2, go = (d - land) / n;
  const slab = (x0: number, x1: number, z0: number, z1: number, y: number, foot = low - 1.5) => kit.box((x0 + x1) / 2, (z0 + z1) / 2, foot, y, (x1 - x0) / 2, (z1 - z0) / 2);
  kit.material = 'stone';
  slab(-flight, flight, -d, -d + land, top);
  for (let i = 0; i < n; i++) slab(-flight, flight, -d + land + i * go, -d + land + (i + 1) * go, top - (i + 1) * (top - low) / n + (i === n - 1 ? 0.03 : 0));
  for (const s of [-1, 1]) { const [a, b] = s > 0 ? [flight, half] : [-half, -flight]; slab(a, b, -d, -d + 5.4, 2.4); slab(a, b, -d + 5.4, -0.3, 0.75); }
  // (laser survey: the bank lies at -0.4 to 0.5 m, the street beside it falls from there to -5)
  for (const [a, b, y] of [[half, w / 2, 0.25], [-22, -half, 0.45]] as const) {
    const foot = Math.min(ground(a, 0), ground(b, 0), ground(a, -d), ground(b, -d)) - 1;
    kit.material = 'white'; slab(a, b, -0.75, -0.4, y + 0.35, foot); slab(b - 0.35, b, -d, -0.75, y + 0.35, foot);
    if (detail < 2) { kit.material = 'stone'; slab(a, b, -0.8, -0.35, y + 0.45, y + 0.35); }
    kit.material = 'lawn'; kit.quad(v3(a, y, -d), v3(b, y, -d), v3(b, y, -0.75), v3(a, y, -0.75), UP);
  }
}

export const parts: Record<string, Builder> = {
  corner: (kit, it, ground, detail, year) => corner(kit, [-34.5, -84], ground, detail, year),
  store: (kit, it, ground, detail) => store(kit, it.size[0], it.size[1], ground, detail),
  forecourt: (kit, it, ground, detail) => forecourt(kit, it.size[0], it.size[1], ground, detail),
};
