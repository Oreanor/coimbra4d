// Aeminium: the theatre and the amphitheatre north of the forum. BOTH ARE HYPOTHESES: nothing of either has been dug up.
//
// THE THEATRE was proposed by V. G. Mantas (Biblos 68, 1992, p. 508) from the half round of plots by Rua das Flores and Rua Dr. João Jacinto;
// J. de Alarcão (2008, p. 54) also thought of the bend of Rua do Cabido. THE AMPHITHEATRE by J. de Alarcão (Coimbra: a montagem do cenário urbano,
// 2008, pp. 51-53) from the plots between Rua da Matemática and Couraça dos Apóstolos; he himself doubted it for the steepness of the hill.
// Who says what, page by page: sites/architecture/Aeminium-theatres/README.md.
//
//   OFF THE PLAN (Alarcão's fig. 35 as redrawn by Catarino et al. 2020, MYTRA 6, p. 258; 0.427 m to a pixel, some metres off): the places, the half
//   round of 49.6 m open to the north-north-west, the oval of 66 x 51 m with its arena of 38 x 27, its long axis from south-west to north-east. On other
//   prints of the same plan both signs are larger by a third or more.
//   GUESSED here: all that rises. Seats cut into the slope at one to two, plain walls where the hill falls away, one row of columns on the stage, the gates.
//   No ornament, no storeys of arches: nobody knows of any. The amphitheatre is drawn after its neighbour at Bobadela, 64.5 x 54.5 m (Carvalho et al. 2020,
//   p. 113), "of a very simple build, with benches of wood" (Mantas 2020, p. 484); that one side of such a building lay on the slope: Carvalho et al., p. 113.
//
// Their volumes for data/monuments.json:
//   id                 kind               from  to   at               turn   size               floor  trust  model
//   roman-theatre      romanTheatre       90    450  [-63.5, -143.6]  341.2  [49.6, 35.4, 8.7]  84     guess  rough
//   roman-amphitheatre romanAmphitheatre  90    450  [-12, -145.2]    339    [66, 51, 8.4]      89.5   guess  rough
// The years are a guess too: they only say that both are shown in the year 100. The way from the forum comes to the top row of each, on its axis.

import { v3 } from '../../../src/world3d/landmarks/meshKit.ts';
import { facade, turned, type Facade } from '../../../src/world3d/landmarks/parts.ts';
import type { Ground } from '../city.ts';
import type { Builder, Detail, MeshKit } from '../build.ts';

type Spot = readonly [number, number];
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0), HALF = Math.PI / 2;
const at = ([x, z]: Spot, y: number) => v3(x, y, z);

/** A box with only the faces named: f to z+, b to z-, r to x+, l to x-, t, d. */
function crate(kit: MeshKit, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, faces = 'fbrlt') {
  const p = v3;
  for (const f of faces) {
    if (f === 'f') kit.quad(p(x0, y0, z1), p(x1, y0, z1), p(x1, y1, z1), p(x0, y1, z1), v3(0, 0, 1));
    else if (f === 'b') kit.quad(p(x0, y0, z0), p(x1, y0, z0), p(x1, y1, z0), p(x0, y1, z0), v3(0, 0, -1));
    else if (f === 'r') kit.quad(p(x1, y0, z0), p(x1, y0, z1), p(x1, y1, z1), p(x1, y1, z0), v3(1, 0, 0));
    else if (f === 'l') kit.quad(p(x0, y0, z0), p(x0, y0, z1), p(x0, y1, z1), p(x0, y1, z0), v3(-1, 0, 0));
    else if (f === 't') kit.quad(p(x0, y1, z0), p(x1, y1, z0), p(x1, y1, z1), p(x0, y1, z1), UP);
    else kit.quad(p(x0, y0, z0), p(x1, y0, z0), p(x1, y0, z1), p(x0, y0, z1), DOWN);
  }
}
/** Where a wall over these places starts: a metre under the land, and under all that is dug out before it. */
const footOf = (ground: Ground, ...spots: Spot[]) => Math.min(-1.8, ...spots.map(([x, z]) => ground(x, z) - 1));

/** The heights of a bank of seats: the first row, the walk along the top, the head of the wall round it. */
type Rise = { first: number; walk: number; top: number };
/**
 * A stretch of seats, `n` pieces long: `spot(s, t)` is a place `s` of its length along and `t` of its depth out (0 at the foot, 1 on the outer wall).
 * A row is a riser and a tread, then come the walk and the wall round it, open in the piece `gap`; `seat`: what the rows are made of.
 */
function seats(kit: MeshKit, spot: (s: number, t: number) => Spot, n: number, rows: number, { first, walk, top }: Rise, ground: Ground, detail: Detail, gap = -1, seat = 'stoneOld') {
  const WALK = 0.86, WALL = 0.955, y = (k: number) => first + (walk - first) * k / rows, t = (k: number) => WALK * k / rows;
  for (let i = 0; i < n; i++) {
    const a = i / n, b = (i + 1) / n, inmost = spot((a + b) / 2, 0), outmost = spot((a + b) / 2, 1), into = v3(inmost[0] - outmost[0], 0, inmost[1] - outmost[1]), out = into.clone().negate();
    const riser = (u: number, y0: number, y1: number, to = into) => kit.quad(at(spot(a, u), y0), at(spot(b, u), y0), at(spot(b, u), y1), at(spot(a, u), y1), to);
    const tread = (u: number, w: number, y0: number, y1 = y0) => kit.quad(at(spot(a, u), y0), at(spot(b, u), y0), at(spot(b, w), y1), at(spot(a, w), y1), UP);
    kit.material = 'stone'; riser(0, -0.5, first);
    kit.material = seat;
    if (detail === 2) tread(0, WALK, first, walk); else for (let k = 0; k < rows; k++) { tread(t(k), t(k + 1), y(k)); riser(t(k + 1), y(k), y(k + 1)); }
    kit.material = 'paving'; tread(WALK, i === gap ? 1 : WALL, walk);
    const foot = footOf(ground, spot(a, 1), spot(b, 1), spot((a + b) / 2, 1.03)), head = i === gap ? walk : top;
    kit.material = 'rough'; riser(1, foot, head, out);
    if (i !== gap) { riser(WALL, walk, top); kit.material = 'stone'; tread(WALL, 1, top); }
    else for (const [s, k] of [[a, 1], [b, -1]] as const) { const [p, q] = [spot(s, WALL), spot(s, 1)], [m, o] = [spot(a, 1), spot(b, 1)]; kit.material = 'stone'; kit.quad(at(p, walk), at(q, walk), at(q, top), at(p, top), v3((o[0] - m[0]) * k, 0, (o[1] - m[1]) * k)); }
  }
  // its ends, row by row
  for (const [s, k] of [[0, 1], [1, -1]] as const) {
    const [p, q] = [spot(s, 0.5), spot(s + k * 0.02, 0.5)], away = v3(p[0] - q[0], 0, p[1] - q[1]), side = (u: number, w: number, y0: number, y1: number, y2 = y1) => kit.quad(at(spot(s, u), y0), at(spot(s, w), y0), at(spot(s, w), y2), at(spot(s, u), y1), away);
    kit.material = 'rough';
    if (detail === 2) side(0, WALK, -3.2, first, walk); else for (let j = 0; j < rows; j++) side(t(j), t(j + 1), -3.2, y(j));
    side(WALK, WALL, -3.2, walk); side(WALL, 1, footOf(ground, spot(s, 1)), top);
  }
}
/** Stairs between the seats: on every row a step of half its height, a metre wide; `s`: where along the stretch. */
function aisle(kit: MeshKit, spot: (s: number, t: number) => Spot, s: number, rows: number, { first, walk }: Rise) {
  const h = (walk - first) / rows, dt = 0.86 / rows;
  kit.material = 'stone';
  for (let k = 0; k < rows; k++) {
    const y = first + h * k, u = dt * (k + 0.5), w = dt * (k + 1), [p, q] = [spot(s, u), spot(s + 0.001, u)], one = 0.001 * 0.55 / (Math.hypot(q[0] - p[0], q[1] - p[1]) || 1);
    const [a, b, c, d] = [spot(s - one, u), spot(s + one, u), spot(s + one, w), spot(s - one, w)], along = v3(b[0] - a[0], 0, b[1] - a[1]), into = v3(a[0] - d[0], 0, a[1] - d[1]);
    kit.quad(at(a, y + h / 2), at(b, y + h / 2), at(c, y + h / 2), at(d, y + h / 2), UP); kit.quad(at(a, y), at(b, y), at(b, y + h / 2), at(a, y + h / 2), into);
    kit.quad(at(b, y), at(c, y), at(c, y + h / 2), at(b, y + h / 2), along); kit.quad(at(a, y), at(d, y), at(d, y + h / 2), at(a, y + h / 2), along.clone().negate());
  }
}
/** Steps from the top row out to the ground behind the wall, as many as it takes: the land there is drawn coarsely, and lies lower the coarser it is. */
function wayIn(kit: MeshKit, [x, z]: Spot, y: number, ground: Ground) {
  kit.material = 'stoneOld';
  for (let i = 0, from = z, h = y; i < 14; i++, h -= 0.17) { const to = from - (i ? 0.33 : 0.7), low = ground(x, to); crate(kit, x - 1.3, x + 1.3, Math.min(low, h) - 1, h, to, from, 'blrt'); from = to; if (low > h - 0.17) break; }
}
/** A plain pier against the wall at a place, looking out along (nx, nz). */
function pier(kit: MeshKit, [x, z]: Spot, nx: number, nz: number, foot: number, head: number) {
  const l = Math.hypot(nx, nz); kit.material = 'stoneOld'; facade(kit, x, z, nx / l, nz / l).block(-0.45, 0.45, foot, head, -0.1, 0.4);
}
/** A door shut in its stone frame, on a face. */
function door(f: Facade, u: number, half: number, y0: number, h: number, detail: Detail) {
  const { kit } = f, keep = kit.material;
  kit.material = 'door'; f.panel(u - half, u + half, y0, y0 + h, 0.03);
  if (detail === 0) { kit.material = 'stone'; f.block(u - half - 0.22, u - half, y0, y0 + h, 0, 0.1); f.block(u + half, u + half + 0.22, y0, y0 + h, 0, 0.1); f.block(u - half - 0.3, u + half + 0.3, y0 + h, y0 + h + 0.26, 0, 0.15); }
  kit.material = keep;
}

// ── the amphitheatre ─────────────────────────────────────────────────────────────────────────
// z = 0: the outer wall at the end of the short axis, down the slope; x: along the long axis, south-west on the right. y = 0: the arena.

/** half axes of the outer wall and of the arena */
const OVAL = { a: 33, b: 25.5, ia: 19, ib: 13.3 } as const, BANK: Rise = { first: 1.9, walk: 6.8, top: 8.4 };
/** half as wide as the gates are: the one down the slope, the one at the north-east end */
const GATE = { low: 1.5, end: 1.7 } as const;

const romanAmphitheatre: Builder = (kit, _it, ground, detail) => {
  const { a, b, ia, ib } = OVAL, wide = (t: number) => ia + (a - ia) * t, deep = (t: number) => ib + (b - ib) * t, on = (angle: number, t: number): Spot => [wide(t) * Math.cos(angle), -b + deep(t) * Math.sin(angle)];
  // two stretches between the two gates; the sides of a gate run level with its axis, not to the middle
  const low = (t: number) => Math.asin(GATE.low / wide(t)), end = (t: number) => Math.asin(GATE.end / deep(t));
  const between = (from: (t: number) => number, to: (t: number) => number) => (s: number, t: number): Spot => on(from(t) + (to(t) - from(t)) * s, t);
  const short = between((t) => HALF + low(t), (t) => Math.PI - end(t)), long = between((t) => Math.PI + end(t), (t) => 5 * HALF - low(t));
  const [n, m, rows] = ([[16, 49, 12], [8, 25, 5], [5, 16, 1]] as const)[detail];
  // (the way from the forum comes to the top of the seats up the slope: there the wall is open)
  seats(kit, short, n, rows, BANK, ground, detail, -1, 'timber'); seats(kit, long, m, rows, BANK, ground, detail, detail === 2 ? -1 : Math.floor(m / 3), 'timber');
  if (detail < 2) wayIn(kit, long((Math.floor(m / 3) + 0.5) / m, 1), BANK.walk, ground);
  // the arena
  kit.material = 'sand';
  const ring = [...Array.from({ length: n + 1 }, (_, i) => short(i / n, 0)), ...Array.from({ length: m + 1 }, (_, i) => long(i / m, 0))];
  ring.forEach((p, i) => kit.tri(v3(0, 0, -b), at(p, 0), at(ring[(i + 1) % ring.length], 0), UP));
  // the gates: a passage open to the sky between the seats, sloping to the ground outside, under the walk an arch
  for (const [p, q, half, nx, nz] of [[(t: number) => long(1, t), (t: number) => short(0, t), GATE.low, 0, 1], [(t: number) => short(1, t), (t: number) => long(0, t), GATE.end, -1, 0]] as const) {
    const o = p(1), mid: Spot = [nx ? o[0] : 0, nx ? -b : o[1]], f = facade(kit, mid[0], mid[1], nx, nz), out = v3(nx, 0, nz), sill = Math.max(-2.8, Math.min(1.2, ground(mid[0] + nx * 1.5, mid[1] + nz * 1.5) + 0.08)), { walk, top } = BANK, head = 4.4;
    const over = (t: number, u: number, y: number, y1 = y) => kit.quad(at(p(t), y), at(q(t), y), at(q(u), y1), at(p(u), y1), UP), face = (t: number, y0: number, y1: number, to = out) => kit.quad(at(p(t), y0), at(q(t), y0), at(q(t), y1), at(p(t), y1), to), back = out.clone().negate();
    kit.material = 'paving'; over(0, 1, 0, sill); over(0.86, 0.955, walk);
    kit.material = 'stone'; over(0.955, 1, top); face(0.86, head, walk, back);
    kit.material = 'rough'; face(0.955, walk, top, back); kit.quad(at(p(0.86), head), at(q(0.86), head), at(q(1), head), at(p(1), head), DOWN);
    f.wall(-half, half, footOf(ground, [mid[0] + nx, mid[1] + nz]), top, [{ u: 0, half: half - 0.25, y0: sill, spring: 2.5, rise: half - 0.25 }], detail === 0 ? 5 : detail === 1 ? 3 : 1, { depth: 0.9, reveal: 'stone' });
    if (detail === 0) { kit.material = 'stone'; f.surround({ u: 0, half: half - 0.25, y0: sill, spring: 2.5, rise: half - 0.25 }, 0.42, 0.08, 5); }
  }
  if (detail > 0) return;
  for (const s of [0.36, 0.72]) aisle(kit, short, s, rows, BANK); for (const s of [0.1, 0.22, 16.5 / 49, 0.45, 0.57, 0.69, 0.81, 0.92]) aisle(kit, long, s, rows, BANK);
  for (const [spot, count, step] of [[short, n, 3], [long, m, 3]] as const) for (let i = 2; i < count; i += step) { const p = spot(i / count, 1); if (Math.abs(p[0]) > 3 || p[1] > -b) pier(kit, p, p[0] / a ** 2, (p[1] + b) / b ** 2, footOf(ground, p), 6.2); }
};

// ── the theatre ──────────────────────────────────────────────────────────────────────────────
// z = 0: the outer wall of the stage building, down the slope; x: to the right of one who stands before it, that is west. y = 0: the orchestra.

/** the middle of the half round; its radius outside and at the foot of the seats; the stage's front and the wall behind it; how wide the stage is, half */
const HALF_ROUND = { z: -10.6, r: 24.8, r0: 8.2 } as const, STAGE = { front: -8, wall: -3.8, half: 15, y: 1.2 } as const, SLOPE: Rise = { first: 0.45, walk: 7.2, top: 8.7 };

/** A roof of four slopes over a box. */
function hip(kit: MeshKit, x0: number, x1: number, z0: number, z1: number, eaves: number, rise: number, detail: Detail) {
  const e = 0.35, [a, b, c, d] = [x0 - e, x1 + e, z0 - e, z1 + e], h = Math.min(b - a, d - c) / 2, y = eaves + rise, p = v3, ridge = [p(a + h, y, c + h), p(b - h, y, d - h)];
  const corner = [p(a, eaves, c), p(b, eaves, c), p(b, eaves, d), p(a, eaves, d)], [m, n] = ridge, tall = d - c > b - a;
  kit.material = 'tile';
  if (tall) { kit.tri(corner[0], corner[1], m, UP); kit.tri(corner[2], corner[3], n, UP); kit.quad(corner[1], corner[2], n, m, UP); kit.quad(corner[3], corner[0], m, n, UP); }
  else { kit.quad(corner[0], corner[1], n, m, UP); kit.quad(corner[2], corner[3], m, n, UP); kit.tri(corner[1], corner[2], n, UP); kit.tri(corner[3], corner[0], m, UP); }
  if (detail < 2) { kit.material = 'timber'; crate(kit, a, b, eaves - 0.14, eaves, c, d, 'fbrld'); }
}

const romanTheatre: Builder = (kit, _it, ground, detail) => {
  const { z: Z, r: R, r0 } = HALF_ROUND, { front, wall, half, y: H } = STAGE, [n, rows] = ([[29, 14], [15, 6], [9, 1]] as const)[detail];
  const spot = (s: number, t: number): Spot => { const r = r0 + (R - r0) * t, a = Math.PI * s; return [r * Math.cos(a), Z - r * Math.sin(a)]; };
  seats(kit, spot, n, rows, SLOPE, ground, detail, detail === 2 ? -1 : (n - 1) / 2);
  if (detail < 2) wayIn(kit, spot(0.5, 1), SLOPE.walk, ground);
  // the orchestra, and the way in between the seats and the stage, with a low room at each end
  kit.material = 'paving';
  for (let i = 0; i < n; i++) kit.tri(v3(0, 0, Z), at(spot(i / n, 0), 0), at(spot((i + 1) / n, 0), 0), UP);
  crate(kit, -R, R, 0, 0, Z, front, 't');
  kit.material = 'rough'; for (const s of [-1, 1]) crate(kit, Math.min(s * 19.6, s * R), Math.max(s * 19.6, s * R), footOf(ground, [s * (R + 1), -9]), 3.4, Z, front, 'rltb');
  // the stage: boards on a low wall of stone
  kit.material = 'timber'; crate(kit, -half, half, H, H, front, wall, 't'); kit.material = 'stone'; crate(kit, -half, half, -0.5, H, front, front, 'b');
  // the wall behind it with its three doors, one row of columns under a straight beam
  const back = facade(kit, 0, wall, 0, -1), TOP = 8.6, LOW = 7.5;
  kit.material = 'white'; back.panel(-half, half, H, TOP, 0); for (const u of [-8.6, 0, 8.6]) door(back, u, u ? 0.9 : 1.2, H, u ? 2.6 : 3.3, detail);
  if (detail < 2) {
    kit.material = 'stone'; crate(kit, -half + 0.4, half - 0.4, 5.7, 6.4, wall - 1.25, wall, 'brltd');
    for (const u of [-13.6, -11, -6.2, -2.6, 2.6, 6.2, 11, 13.6]) {
      const z = wall - 0.85;
      crate(kit, u - 0.42, u + 0.42, H, H + 0.7, z - 0.42, z + 0.42, 'fbrlt');
      if (detail) crate(kit, u - 0.26, u + 0.26, H + 0.7, 5.7, z - 0.26, z + 0.26, 'fbrl'); else { turned(kit, u, z, [[0.36, H + 0.7], [0.29, H + 0.9], [0.24, 5.4], [0.38, 5.55]], 8); crate(kit, u - 0.4, u + 0.4, 5.52, 5.7, z - 0.4, z + 0.4, 'fbrld'); }
    }
  }
  // the building behind it, under one slope of tiles, and a hall at each end of the stage
  const W = R, foot = [-W, -half, -4, 6, half, W].map((x) => footOf(ground, [x, 0.5], [x, 1.5])), low = Math.min(...foot), f = facade(kit, 0, 0, 0, 1), EAVES = 7;
  kit.material = 'rough'; f.panel(-W, W, low, 0, 0); kit.material = 'plaster'; f.panel(-half, half, 0, LOW, 0);
  kit.material = 'tile'; kit.quad(v3(-half, TOP + 0.1, wall - 0.3), v3(half, TOP + 0.1, wall - 0.3), v3(half, LOW - 0.02, 0.35), v3(-half, LOW - 0.02, 0.35), UP);
  if (detail < 2) { kit.material = 'timber'; kit.quad(v3(-half, TOP - 0.05, wall - 0.3), v3(half, TOP - 0.05, wall - 0.3), v3(half, LOW - 0.17, 0.35), v3(-half, LOW - 0.17, 0.35), DOWN); kit.quad(v3(-half, TOP - 0.05, wall - 0.3), v3(half, TOP - 0.05, wall - 0.3), v3(half, TOP + 0.1, wall - 0.3), v3(-half, TOP + 0.1, wall - 0.3), v3(0, 0, -1)); kit.quad(v3(-half, LOW - 0.17, 0.35), v3(half, LOW - 0.17, 0.35), v3(half, LOW - 0.02, 0.35), v3(-half, LOW - 0.02, 0.35), v3(0, 0, 1)); }
  for (const s of [-1, 1]) {
    const [x0, x1] = s < 0 ? [-W, -half] : [half, W], outer = s < 0 ? 'l' : 'r', inner = s < 0 ? 'r' : 'l', side = footOf(ground, [s * (W + 1), 0], [s * (W + 1), -4], [s * (W + 1), -8]);
    kit.material = 'plaster'; crate(kit, x0, x1, 0, EAVES, front, 0, `fb${outer}${inner}`); kit.quad(v3(s * half, EAVES, wall), v3(s * half, EAVES, 0), v3(s * half, LOW, 0), v3(s * half, TOP, wall), v3(s, 0, 0));
    kit.material = 'rough'; crate(kit, x0, x1, Math.min(low, side), 0, front, 0, outer);
    hip(kit, x0, x1, front, 0, EAVES, 1.9, detail);
    door(facade(kit, s * (half + W) / 2, front, 0, -1), 0, 0.9, 0, 2.5, detail); door(facade(kit, s * half, (front + wall) / 2, -s, 0), 0, 0.8, H, 2.4, detail);
  }
  // the door for the players, where the ground outside lets it be
  door(f, 6, 1, Math.max(-5, Math.min(3, ground(6, 0.8) + 0.1)), 2.6, detail);
  if (detail > 0) return;
  for (const s of [1 / 6, 2 / 6, 0.5, 4 / 6, 5 / 6]) aisle(kit, spot, s, rows, SLOPE);
  for (let i = 1; i < n; i += 3) { const p = spot(i / n, 1); if (Math.abs(p[0]) > 3) pier(kit, p, p[0], p[1] - Z, footOf(ground, p), 6.4); }
  kit.material = 'dark'; for (const u of [-20, -11, -5.5, 0, 11, 20]) f.panel(u - 0.35, u + 0.35, 4.9, 5.7, 0.02);
};

/**
 * How high the land may lie under them at most, m over the floor, in their own frame (Infinity: as it is). For whoever shapes the relief (scripts/land.mjs):
 * it is taken away under the arena, the orchestra and the seats, and stays as it was outside the walls. It never has to be raised: they stand on walls there.
 * (Well under the seats and deep under the arena: the land is drawn in triangles as wide as the bank. These numbers keep it out of sight at all three settings.)
 */
export function showLand(kind: string, x: number, z: number): number {
  const under = (deep: number) => Math.max(-3.5, 6.3 - deep);
  // (nor does it stand in the two gates)
  if (kind === 'romanAmphitheatre') { if (Math.abs(z + OVAL.b) < 3 && x < 0 && x > -OVAL.a) return -1; if (Math.abs(x) < 3 && z > -OVAL.b && z < 0) return -3.5; const k = Math.hypot(x / OVAL.a, (z + OVAL.b) / OVAL.b); return k < 0.4 ? -3.5 : k < 1 ? under((1 / k - 1) * Math.hypot(x, z + OVAL.b)) : Infinity; }
  if (kind !== 'romanTheatre' || z > 0 || Math.abs(x) > HALF_ROUND.r) return Infinity;
  if (z > HALF_ROUND.z) return -3.5;
  const r = Math.hypot(x, z - HALF_ROUND.z); return r < HALF_ROUND.r ? under(HALF_ROUND.r - r) : Infinity;
}

export const SHOWS: Record<string, Builder> = { romanTheatre, romanAmphitheatre };
