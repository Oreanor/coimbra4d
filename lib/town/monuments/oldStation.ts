import type { Builder } from '../build.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import { boxFaces, footOf, front, ledge, MeshKit, v3, window, wing, type Box, type Detail, type Ground, type Row, type Skin } from './modernParts.ts';

/**
 * The old station, Coimbra-B (ticket 1114). Its own frame: x along the line to the south, z to the platform of the west side, 0 its wall there.
 *   KNOWN of the house since 1934: its place, 40.3 by 8.6 m, the middle of the town side 1.5 m before the rest, eaves and ridge, by the laser survey and the air
 *     photograph of 2025; eleven windows over the platform, the middle one round-topped, pilasters at the corners, two chimneys, the flat canopy on brackets, by the photograph of 30 July 1970;
 *     three round-topped doors in the middle, and before the flat canopy a higher roof on cast posts, by the photographs of the reception of 1940 (portugal-304, -306); the south end with its two doors, 1955.
 *   KNOWN of the house of 1864: low wings with gables, a block of two floors over them, a lean-to roof on thin posts along the platform, a round tank on masonry (one photograph).
 *   GUESSED: which length each of its parts had: the block is put where the town side still stands forward; the town side's windows; the year when the white canopies came;
 *     the lengths of the canopies with lattice girders, seen in 1955 and 1970 only in part.
 * The names and notices that the photographs show are left out, as everywhere.
 */
const HALF = 20.15, DEEP = 8.55, EAVES = 8.7, RIDGE = 11.1, OVER = 0.45, MID = 6.1, OUT = 1.45;
/** (WIRED: the posts on the platform had gone by 1970, when wires hang over the line; they stood in 1955. The year between is a guess) */
export const ENLARGED = 1934, WIRED = 1964, NEW_CANOPIES = 2000;
const SKIN: Skin = { wall: 'white', trim: 'stone', roof: 'tile' };
/** The stone of 1934 is pale: in 1970 and in 2026 it hardly differs from the white wall. */
const HOUSE: Skin = { ...SKIN, trim: 'limeGrey' };
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
type P = readonly [x: number, y: number, z: number];
const at = (p: P) => v3(...p);

/** A thin roof over four corners in turn, with its underside and its edges. */
function sheet(kit: MeshKit, four: readonly [P, P, P, P], thick: number) {
  const top = four.map(at), low = four.map(([x, y, z]) => v3(x, y - thick, z)), mid = top.reduce((a, b) => a.clone().add(b)).multiplyScalar(0.25);
  kit.quad(top[0], top[1], top[2], top[3], UP); kit.quad(low[0], low[1], low[2], low[3], DOWN);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; kit.quad(top[i], top[j], low[j], low[i], top[i].clone().add(top[j]).multiplyScalar(0.5).sub(mid).setY(0)); }
}
/** The paved floor round the house; where the ground falls away it ends in a wall. */
function pavement(kit: MeshKit, [x0, z0, x1, z1]: Box, ground: Ground, y = -0.02) {
  let low = y;
  for (let i = 0; i <= 8; i++) for (const z of [z0, z1]) low = Math.min(low, ground(x0 + (x1 - x0) * i / 8, z));
  kit.material = 'paving'; kit.box((x0 + x1) / 2, (z0 + z1) / 2, low - 0.6, y, (x1 - x0) / 2, (z1 - z0) / 2, [false, true]);
}
function chimney(kit: MeshKit, x: number, z: number, y0: number, y1: number, half = 0.42) {
  kit.material = 'white'; kit.box(x, z, y0, y1 - 0.5, half, half * 0.8, [false, true]);
  kit.material = 'limeGrey'; kit.box(x, z, y1 - 0.5, y1 - 0.34, half + 0.09, half * 0.8 + 0.09);
  kit.material = 'white'; kit.box(x, z, y1 - 0.34, y1, half * 0.8, half * 0.6);
}

/** 1864: a low house with gables to the line's two ends, a block of two floors in its middle. */
function first(kit: MeshKit, ground: Ground, detail: Detail) {
  const low: Row[] = [window(0.05, 2.35, 0.55, { back: 'door', deep: false, only: (i) => i % 2 === 1 }), window(0.95, 1.45, 0.5, { only: (i) => i % 2 === 0 })], end = [window(0.95, 1.5, 0.5)], front = -3.3, back = -DEEP;
  pavement(kit, [-HALF - 1, back - 1.6, HALF + 3, 1.6], ground);
  // the far end stands forward to the edge of the lean-to
  wing(kit, { box: [-HALF, back, -14, 0], eaves: 3.7, rise: 2.5, along: 'z', roof: 'gable', skin: SKIN, rows: end, step: 3, over: 0.3, cellar: false }, ground, detail);
  // (the first of the two keeps its gable: over the lower roof of the far end one would see into it)
  for (const [x0, x1, hide] of [[-14, -MID, 'r'], [MID, HALF, 'l']] as const) wing(kit, { box: [x0, back, x1, front], eaves: 4.1, rise: 2.1, along: 'x', roof: 'gable', skin: SKIN, rows: low, faces: { l: [], r: end }, hide, step: 2.9, over: 0.3, cellar: false }, ground, detail);
  wing(kit, { box: [-MID, back - OUT, MID, front - 0.02], eaves: 7.9, rise: 2.3, along: 'x', skin: SKIN, rows: [...low, window(5, 1.6, 0.48)], faces: { l: [window(5, 1.6, 0.4)], r: [window(5, 1.6, 0.4)] }, step: 2.9, over: 0.4, cellar: false }, ground, detail);
  if (detail < 2) for (const x of [-2.6, 2.6]) chimney(kit, x, -6.9, 8.8, 11.2, 0.5);
  // the lean-to along the platform
  kit.material = 'tile'; sheet(kit, [[-14, 4.05, front + 0.03], [HALF + 0.2, 4.05, front + 0.03], [HALF + 0.2, 3.05, 0.5], [-14, 3.05, 0.5]], 0.14);
  kit.material = 'timber';
  if (detail < 2) kit.box((HALF - 14) / 2, 0.1, 2.84, 3, (HALF + 14) / 2, 0.08);
  const posts = detail === 0 ? 13 : detail === 1 ? 7 : 0;
  for (let i = 0; i < posts; i++) kit.box(-13.6 + i * (HALF + 13.4) / (posts - 1), 0.1, 0, 2.9, 0.08, 0.08);
  // the tank for the engines, on the town side before the gable: in the photograph its iron begins at the height of the ridge
  const x = HALF + 10, z = -12, foot = Math.min(ground(x, z), 0) - 0.6, n = detail === 0 ? 24 : detail === 1 ? 12 : 7;
  kit.material = 'stone'; turned(kit, x, z, [[3, foot], [2.85, 4.5], [3.1, 4.5], [3.1, 4.8]], n);
  kit.material = 'iron'; turned(kit, x, z, [[2.8, 4.8], [2.8, 8.6], [2.88, 8.6], [2.88, 8.75]], n);
}

type Part = [from: number, to: number, bays: number, rows: readonly Row[]];
const QUOIN = 0.85, BANDS = [[4.35, 0.16, 0.06]] as const;
/** A long front whose windows do not stand at one step: four, three close together, four. The axes are those of the photograph of 1970 (its camera solved with them: 7.4, 10.9, 14.3 and 17.8 m from the middle, 2.9 in it);
 *  the view from the town of 2026 has them at 7.5, 11 and 17.9. */
function longFront(kit: MeshKit, f: ReturnType<typeof boxFaces>[number]['f'], half: number, foot: number, parts: readonly Part[], land: Ground, detail: Detail) {
  let u = -half;
  for (const [from, to, n, rows] of parts) { front(f, u, from, foot, EAVES, [], HOUSE, detail); front(f, from, to, foot, EAVES, rows, HOUSE, detail, { n, land, cellar: false }); u = to; }
  front(f, u, half, foot, EAVES, [], HOUSE, detail);
  if (detail === 2) return;
  kit.material = 'limeGrey';
  for (const [y, h, d] of BANDS) ledge(f, -half, half, y, y + h, d, detail);
  if (detail === 0) for (const [a, b] of [[-half, -half + QUOIN], [half - QUOIN, half]]) f.block(a, b, foot, EAVES - 0.4, 0, 0.06);
  ledge(f, -half, half, EAVES - 0.42, EAVES, OVER * 0.55, detail);
}
/** The house of two floors since 1934. The chimneys rise at the very eaves over the platform (1970); the roof has none left in 2024 and 2026. */
function house(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  const low = window(0.05, 2.7, 0.6, { bars: [2, 3] }), high = window(5.25, 1.9, 0.52, { bars: [2, 3] }), plain: Row[] = [low, high];
  const round = (r: Row): Row => ({ ...r, t: r.t - r.w, rise: r.w, deep: false }), middle = (r: Row): Row[] => [{ ...r, only: (i) => i !== 1 }, { ...round(r), only: (i) => i === 1 }];
  // (the north end: a window and a door below towards the town, one window over them)
  const north: Row[] = [{ ...low, only: (i) => i < 2 }, { ...high, only: (i) => i === 1 }], more = { skin: HOUSE, eaves: EAVES, rise: RIDGE - EAVES, over: OVER, cellar: false } as const;
  wing(kit, { ...more, box: [-HALF, -DEEP, HALF, 0], along: 'x', hide: 'fb', step: 3.3, quoins: QUOIN, bands: BANDS, faces: { r: [{ ...low, only: (i) => i !== 1 }, high], l: north } }, ground, detail);
  const box: Box = [-HALF, -DEEP, HALF, 0], foot = footOf(ground, box), [line, , town] = boxFaces(kit, ...box), wings: Part[] = [-1, 1].map((s) => [s * 12.6 - 6.93, s * 12.6 + 6.93, 4, plain]);
  longFront(kit, line.f, HALF, foot, [wings[0], [-4.29, 4.29, 3, [round(low), ...middle(high)]], wings[1]], ground, detail);
  longFront(kit, town.f, HALF, foot, wings, ground, detail);
  // flat piers on both sides of the three round-topped doors, of stone below the band (1940) and white over it (1970)
  if (detail === 0) for (const x of [-5.15, 5.15]) for (const [matter, y0, y1] of [['limeGrey', -0.1, 4.35], ['white', 4.51, EAVES - 0.4]] as const) { kit.material = matter; kit.box(x, 0.02, y0, y1, 0.26, 0.05); }
  // the middle of the town side: three walls with three windows, the one between round-topped, and a hip that climbs to the ridge
  const own = new MeshKit(), fore: Box = [-MID, -DEEP - OUT, MID, -DEEP + 0.02];
  wing(own, { ...more, box: fore, roof: 'none', hide: 'fb', step: 3.05, quoins: QUOIN, bands: BANDS, faces: { l: [], r: [] } }, ground, detail);
  longFront(own, boxFaces(own, ...fore)[2].f, MID, foot, [[-5.04, 5.04, 3, [low, ...middle(high)]]], ground, detail);
  for (const [matter, g] of own.finish()) { const p = g.getAttribute('position'), q = (i: number) => v3(p.getX(i), p.getY(i), p.getZ(i)); kit.material = matter; for (let i = 0; i < p.count; i += 3) kit.tri(q(i), q(i + 1), q(i + 2)); }
  kit.material = 'tile';
  const e = -DEEP - OUT - OVER, w = MID + OVER, top = v3(0, RIDGE + 0.02, -DEEP / 2), a = v3(-w, EAVES, e), b = v3(w, EAVES, e), c = v3(w, EAVES + 0.02, -DEEP - OVER), d = v3(-w, EAVES + 0.02, -DEEP - OVER);
  kit.tri(a, b, top, v3(0, 1, -1)); kit.tri(b, c, top, v3(1, 1, 0)); kit.tri(d, a, top, v3(-1, 1, 0));
  if (detail === 0) { kit.material = 'stone'; kit.quad(a, b, c, d, DOWN); }
  if (detail < 2 && year < NEW_CANOPIES) for (const [x, y, half] of [[-5.95, 12.1, 0.5], [17.8, 11.6, 0.38]]) chimney(kit, x, -0.1 - half * 0.8, 8.6, y, half);
}

/** A light canopy over a platform, lowest along its middle where its posts stand. */
function butterfly(kit: MeshKit, x0: number, x1: number, a: readonly [number, number], b: readonly [number, number], detail: Detail, o: { from?: number; matter?: string } = {}) {
  const m0 = (a[0] + a[1]) / 2, m1 = (b[0] + b[1]) / 2, EDGE = 3.95, LOW = 3.55;
  kit.material = o.matter ?? 'white';
  for (const k of [0, 1]) sheet(kit, [[x0, EDGE, a[k]], [x1, EDGE, b[k]], [x1, LOW, m1], [x0, LOW, m0]], 0.16);
  if (detail === 2) return;
  const n = Math.max(2, Math.round((x1 - x0) / 7)), floor = o.from ?? 0;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, x = x0 + (x1 - x0) * t, m = m0 + (m1 - m0) * t;
    kit.material = 'iron'; kit.box(x, m, floor - 0.3, LOW - 0.14, 0.11, 0.11);
    if (detail === 0) for (const k of [0, 1]) kit.beam(v3(x, LOW - 0.2, m), v3(x, EDGE - 0.24, a[k] + (b[k] - a[k]) * t + (k ? -0.3 : 0.3) * Math.sign(a[1] - a[0])), 0.1, 0.16, UP);
  }
}
/** The light white roofs of our day, round the house and over the two platforms beyond the first tracks. */
function canopiesNow(kit: MeshKit, ground: Ground, detail: Detail) {
  butterfly(kit, -41, -21, [-13.5, 3.7], [-13.3, 3.7], detail);
  butterfly(kit, HALF + 0.05, 45, [-10.9, 3.6], [-7.9, 3.1], detail, { matter: 'lead' });
  butterfly(kit, 45, 73, [-7.9, 3.1], [-5.2, 2.2], detail);
  kit.material = 'white';
  sheet(kit, [[-21, 3.85, 0.02], [24.5, 3.85, 0.02], [24.5, 3.95, 3.7], [-21, 3.95, 3.7]], 0.16);
  // (the town side is roofed higher, and keeps clear of the middle that stands forward)
  for (const [x0, x1, z] of [[-21, -MID, -DEEP - 0.02], [-MID, MID, -DEEP - OUT - 0.02], [MID, 24.5, -DEEP - 0.02]]) sheet(kit, [[x0, 4.7, z], [x1, 4.7, z], [x1, 4.35, -14.2], [x0, 4.35, -14.2]], 0.16);
  if (detail < 2) {
    kit.material = 'iron';
    for (let x = -18; x <= 22; x += 5) { kit.box(x, 3.1, -0.3, 3.8, 0.09, 0.09); }
    // the old girder on cast posts is kept towards the town, painted green (seen from the street in 2026)
    lattice(kit, [-21, 4.16, -13.6], [24.5, 4.16, -13.6], 0.45, detail, 'ironGreen');
    for (let x = -18; x <= 22; x += 8) castPost(kit, x, -13.6, 3.71, detail, 1, 'ironGreen');
  }
  for (const [a, b] of [[[9.3, 20.6], [9.3, 20.6]], [[28.4, 37.6], [25.6, 33.4]]] as const) butterfly(kit, -20.5, 20.5, a, b, detail, { from: Math.min(ground(0, (a[0] + a[1]) / 2), 0) });
}
/** A lattice girder between two points at one height. */
function lattice(kit: MeshKit, a: P, b: P, high: number, detail: Detail, matter = 'iron') {
  const A = at(a), B = at(b), down = v3(0, -high, 0), along = B.clone().sub(A), n = Math.max(4, Math.round(along.length() / (high * 1.5)));
  kit.material = matter;
  kit.beam(A, B, 0.1, 0.08, UP); kit.beam(A.clone().add(down), B.clone().add(down), 0.1, 0.08, UP);
  if (detail > 0) return;
  const side = v3(-along.z, 0, along.x).normalize();
  for (let i = 0; i < n; i++) { const p = A.clone().addScaledVector(along, i / n), q = A.clone().addScaledVector(along, (i + 1) / n); if (i % 2) p.add(down); else q.add(down); kit.beam(p, q, 0.05, 0.04, side); }
}
const castPost = (kit: MeshKit, x: number, z: number, top: number, detail: Detail, stout = 1, matter = 'iron') => {
  kit.material = matter;
  const rings: [number, number][] = detail === 0 ? [[0.3, -0.3], [0.3, 0.06], [0.2, 0.16], [0.15, 0.75], [0.17, 0.82], [0.11, 0.9], [0.09, top - 0.2], [0.16, top]] : [[0.2, -0.3], [0.1, 0.9], [0.1, top]];
  turned(kit, x, z, rings.map(([r, y]) => [r * stout, y]), detail === 0 ? 8 : 5);
};
/** 1934 to the wires: an iron roof from the wall over the platform to a row of cast posts, whose arms bend out to the beam they carry. */
function platformRoof(kit: MeshKit, detail: Detail) {
  const WALL = 5.05, LIP = 4.5, EDGE = 4.05, Z = 3.3, BEAM = 4.4, n = 8;
  kit.material = 'lead';
  sheet(kit, [[-HALF, WALL, 0.02], [HALF, WALL, 0.02], [HALF, LIP, EDGE], [-HALF, LIP, EDGE]], 0.1);
  if (detail === 2) return;
  kit.material = 'iron'; kit.beam(v3(-HALF, BEAM, Z), v3(HALF, BEAM, Z), 0.12, 0.2, UP);
  for (let i = 0; i < n; i++) {
    const x = -HALF + 0.5 + (2 * HALF - 1) * i / (n - 1);
    castPost(kit, x, Z, BEAM - 0.08, detail, 1.35);
    if (detail > 0) continue;
    kit.beam(v3(x, WALL - 0.2, 0.03), v3(x, BEAM + 0.02, Z), 0.08, 0.12, UP);
    for (const side of [-1, 1]) for (let k = 0; k < 2; k++) {
      // (a quarter of a circle, from the post up to the beam)
      const on = (t: number) => v3(x + side * (0.1 + 0.8 * (1 - Math.cos(t))), BEAM - 0.9 + 0.8 * Math.sin(t), Z), p = on(k * Math.PI / 4), q = on((k + 1) * Math.PI / 4);
      if (Math.max(Math.abs(p.x), Math.abs(q.x)) < HALF) kit.beam(p, q, 0.06, 0.05, v3(0, 0, 1));
    }
  }
}
/** After the wires to the white roofs: a flat canopy on brackets. */
function flatCanopy(kit: MeshKit, detail: Detail) {
  const Y = 3.75, EDGE = 4.05;
  kit.material = 'plaster';
  sheet(kit, [[-HALF - 2.4, Y, 0.02], [HALF + 2.4, Y, 0.02], [HALF + 2.4, Y, EDGE], [-HALF - 2.4, Y, EDGE]], 0.17);
  sheet(kit, [[-HALF - 2.4, Y, -DEEP + 1.2], [-HALF - 0.02, Y, -DEEP + 1.2], [-HALF - 0.02, Y, 0.02], [-HALF - 2.4, Y, 0.02]], 0.17);
  if (detail < 2) for (let i = 0; i < 12; i++) { const x = (i - 5.5) * 3.64; kit.material = 'iron'; kit.beam(v3(x, 2.55, 0.03), v3(x, Y - 0.2, 2.9), 0.1, 0.12, UP); kit.beam(v3(x, Y - 0.25, 0.03), v3(x, Y - 0.25, EDGE - 0.15), 0.1, 0.14, UP); }
}
/** 1934 to the white roofs: the roof of the platform, a round dark one at the north end and, till the wires, one on lattice girders from the south end on. */
function canopiesThen(kit: MeshKit, detail: Detail, year: number) {
  const early = year < WIRED;
  if (early) platformRoof(kit, detail); else flatCanopy(kit, detail);
  // the round roof, over the way between the line and the yard
  const x0 = -41, x1 = -HALF - 2.5, z0 = -12.4, z1 = -1.2, steps = detail === 0 ? 10 : detail === 1 ? 6 : 4, arc = (i: number): readonly [number, number] => [z0 + (z1 - z0) * i / steps, 4.3 + 1.75 * (1 - (2 * i / steps - 1) ** 2)];
  kit.material = 'lead';
  for (let i = 0; i < steps; i++) { const [za, ya] = arc(i), [zb, yb] = arc(i + 1); sheet(kit, [[x0, ya, za], [x1, ya, za], [x1, yb, zb], [x0, yb, zb]], 0.1); }
  // the roof at the south end
  const s0 = HALF + 0.05, s1 = 58, sz = [-9.4, 2.4], ridge = (sz[0] + sz[1]) / 2;
  if (early) for (const z of sz) { kit.material = 'lead'; sheet(kit, [[s0, 5.1, ridge], [s1, 5.1, ridge], [s1, 4.45, z], [s0, 4.45, z]], 0.1); }
  if (detail === 2) return;
  for (const [from, to, n, zs, top, there] of [[x0, x1, 4, [z0 + 0.2, z1 - 0.2], 4.25, true], [s0, s1, 6, [sz[0] + 1.6, sz[1] - 1.6], 4.45, early]] as const) {
    if (!there) continue;
    for (const z of zs) lattice(kit, [from, top, z], [to, top, z], 0.45, detail);
    for (let i = 0; i < n; i++) { const x = from + 0.6 + (to - from - 1.2) * i / (n - 1); for (const z of zs) castPost(kit, x, z, top - 0.45, detail); lattice(kit, [x, top, zs[0]], [x, top, zs[1]], 0.45, detail); }
  }
}

export const oldStation: Builder = (kit, _it, ground, detail, year) => {
  if (year < ENLARGED) { first(kit, ground, detail); return; }
  house(kit, ground, detail, year);
  if (year < NEW_CANOPIES) { pavement(kit, [-43, -13.4, 60, 4.2], ground); canopiesThen(kit, detail, year); } else canopiesNow(kit, ground, detail);
};
export const OLD_STATION_KINDS: Record<string, Builder> = { oldStation };
