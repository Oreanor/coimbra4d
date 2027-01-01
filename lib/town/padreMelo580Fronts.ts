import { Vector3 } from 'three';
import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress, type Front } from './castro479.ts';
import { boards, w } from './flores483.ts';
import { door, sheet, type Wall } from './vieira523.ts';
import { oval, poly, rails } from './bandeira540.ts';
import { low, type Kit } from './almeida562.ts';
import { around } from './surveyKit.ts';
import { arc, band, curve, raised } from './evenBand.ts';
import { padreMelo580At, padreMelo580Seeds, padreMelo580Steps, placed } from './padreMelo580.ts';

// Rua Padre Melo, 2026 (ticket 580): fronts, garden walls, railings and gates.
// Off the Street View of September 2026 laid flat on the walls and on the lines of the fences that the laser shows, 5.05 m west and 3.25 m east of the middle of the street.
// Walls no street sees have one light in three metres and a door in the middle, a guess. Heights over the sea, metres along a wall from its left end.

type Draw = NonNullable<Parameters<typeof sheet>[4]>;
type Box = readonly [number, number, number, number];
const WHITE = 'white', BRICK = 'brickRed', WEST = -5.05, EAST = 3.25, CASE = { grid: [2, 2] as const, frame: 'white' }, SHUT = { grid: [2, 1] as const, frame: 'white', rollerDrop: .97, rollerFinish: 'white' };

// ---- small parts ------------------------------------------------------------------------------------------------
/** A solid of one section along the wall: [out from the wall, height] of its corners. */
const span = (kit: Kit, f: Wall, a: number, b: number, section: readonly (readonly [number, number])[]) => {
  const area = section.reduce((t, [d, y], i) => { const [p, q] = section[(i + 1) % section.length]; return t + y * p - q * d; }, 0), line = area > 0 ? section : [...section].reverse();
  const ring = (u: number) => line.map(([d, y]) => { const [x, z] = f.point(u, d); return new Vector3(x, y, z); }); kit.loft(ring(a), ring(b), [true, true]); };
/** A small roof of tiles leaning on a wall. */
const lean = (kit: Kit, f: Wall, a: number, b: number, [d0, y0]: readonly [number, number], [d1, y1]: readonly [number, number], of = 'tile') => { kit.material = of; span(kit, f, a, b, [[d0, y0 - .1], [d1, y1 - .1], [d1, y1], [d0, y0]]); };
/** A roof of tiles with its ridge along the wall, over a gate. */
const ridge = (kit: Kit, f: Wall, a: number, b: number, d: number, y0: number, y1: number, half: number) => { kit.material = 'tile'; span(kit, f, a, b, [[d - half, y0], [d + half, y0], [d + half, y0 + .07], [d, y1], [d - half, y0 + .07]]); };
/** The kitchen stack of these houses: it grows out of the front at the eave, narrows, and ends in two little pointed hoods. */
const stack = (kit: Kit, f: Wall, u: number, y: number, of: string) => {
  const top = y + 1.75; kit.material = of; poly(kit, f, [[u - .56, y - .35], [u + .56, y - .35], [u + .34, top], [u - .34, top]], -.5, .05);
  for (const s of [-.18, .18]) { kit.material = 'limeSmoke'; poly(kit, f, [[u + s - .17, top], [u + s + .17, top], [u + s, top + .36]], -.48, .04); kit.material = 'dark'; poly(kit, f, [[u + s - .09, top + .02], [u + s + .09, top + .02], [u + s, top + .23]], .04, .05); } };
const pipe = (kit: Kit, f: Wall, u: number, y0: number, y1: number, of = 'white') => { kit.material = of; f.slab(u - .045, u + .045, y0, y1, .02, .11); };
/** A band of colour at the foot of a wall that stops at its openings. */
const plinth = (kit: Kit, f: Wall, y0: number, y1: number, holes: readonly Box[], of: string, by = .03, a = 0, b = f.l) => { kit.material = of; around(f, a, b, y0, y1, by, holes); };
/** A surround of its own colour. */
const trim = (kit: Kit, f: Wall, [u, half, y0, y1]: Box, of: string, wide = .13, by = .045, sill = true) => { kit.material = of; for (const s of [-1, 1]) f.block(u + s * (half + wide / 2) - wide / 2, u + s * (half + wide / 2) + wide / 2, y0 - (sill ? wide : 0), y1 + wide, 0, by); f.block(u - half, u + half, y1, y1 + wide, 0, by); if (sill) f.block(u - half, u + half, y0 - wide, y0, 0, by + .03); };
/** A round light in a ring of stone. */
const round = (kit: Kit, f: Wall, u: number, y: number, r: number, of: string, glass = 'glass', up = 1) => { const line = (k: number) => arc(u, y, k, 0, Math.PI * 2, 20, (r * up + k - r) / k);
  kit.material = glass; poly(kit, f, oval(u, y, r, r * up, 20), 0, .012); kit.material = of; band(kit, f, line(r - .01), line(r + .12), 0, .05, false); };
/** A pane with its bars on a wall that stands back from the first. */
const inner = (kit: Kit, f: Wall, u: number, half: number, y0: number, y1: number, d: number, of: string, blind = true) => { kit.material = of; f.slab(u - half - .12, u + half + .12, y0 - .12, y1 + .12, d - .02, d + .05); kit.material = blind ? 'white' : 'glass'; f.slab(u - half, u + half, y0, y1, d, d + .06);
  kit.material = blind ? 'limeSmoke' : 'white'; if (blind) for (let y = y0 + .12; y < y1; y += .18) f.slab(u - half, u + half, y, y + .012, d + .055, d + .065); else f.slab(u - .025, u + .025, y0, y1, d + .05, d + .075); };
const post = (kit: Kit, f: Wall, a: number, b: number, y0: number, y1: number, at: number, of: string, cap = of) => { kit.material = of; f.slab(a, b, y0, y1, at - .3, at + .02); kit.material = cap; f.slab(a - .05, b + .05, y1, y1 + .07, at - .35, at + .07); };
/** Pierced blocks of concrete between two levels: rows of stars, or of long cells. */
const pierced = (kit: Kit, f: Wall, a: number, b: number, y0: number, y1: number, at: number, detail: number, kind: 'star' | 'cell', of = WHITE) => {
  kit.material = of; f.slab(a, b, y0, y0 + .04, at - .16, at); f.slab(a, b, y1 - .05, y1 + .03, at - .2, at + .04); if (detail > 1) { f.slab(a, b, y0, y1, at - .1, at - .08); return; }
  const n = Math.max(1, Math.round((b - a) / (kind === 'star' ? .3 : .2))), s = (b - a) / n, h = (y1 - y0 - .09) / 2, t = .022;
  for (let i = 0; i <= n; i++) for (let j = 0; j < 2; j++) { const u = a + s * i, y = y0 + .04 + h * j;
    const line = kind === 'star' ? [[0, 0], [.5, .5], [0, 1]] : [[.06, 0], [.34, .3], [.34, .7], [.06, 1]];
    for (const m of [-1, 1]) for (let k = 0; k + 1 < line.length; k++) { const [p, q] = line[k], [c, e] = line[k + 1], g = (v: number) => Math.min(b, Math.max(a, u + m * s * v)); if ((m < 0 && !i) || (m > 0 && i === n)) continue;
      poly(kit, f, [[g(p) - t, y + h * q], [g(p) + t, y + h * q], [g(c) + t, y + h * e], [g(c) - t, y + h * e]], at - .13, at - .03); } } };
/** Cast balusters under a rail that hangs between two piers. */
const garland = (kit: Kit, f: Wall, a: number, b: number, y0: number, y1: number, at: number, detail: number) => {
  const dip = (u: number) => .34 * Math.sin(Math.PI * (u - a) / (b - a)), n = detail > 1 ? 4 : 12, foot = curve(a, b, n, u => y0 + .36 - dip(u)), head = curve(a, b, n, u => y1 - .12 - dip(u));
  kit.material = WHITE; band(kit, f, foot.map(([u]) => [u, y0] as const), raised(foot, .04), at - .2, at, true); band(kit, f, head, raised(head, .11), at - .2, at + .02, true);
  if (detail < 2) for (let i = 1, m = Math.round((b - a) / .17); i < m; i++) { const u = a + (b - a) * i / m; f.slab(u - .035, u + .035, y0 + .34 - dip(u), y1 - .1 - dip(u), at - .14, at - .06); } };
/** A gate of bars, its head bowed by `rise`, closed below up to `plate`. */
const gate = (kit: Kit, f: Wall, a: number, b: number, y0: number, y1: number, at: number, detail: number, of: string, rise = 0, plate = y0 + .1, tips?: string) => {
  const up = (u: number) => y1 + rise * Math.sin(Math.PI * (u - a) / (b - a)), head = curve(a, b, rise ? 10 : 1, up); kit.material = of;
  f.slab(a, b, y0 + .05, plate, at - .04, at); band(kit, f, raised(head, -.05), head, at - .045, at + .005); for (const u of [a, (a + b) / 2 - .03, b - .06]) f.slab(u, u + .06, y0 + .05, up(u), at - .05, at + .01);
  const n = Math.round((b - a) / (detail > 1 ? .9 : detail ? .35 : .12)); for (let i = 1; i < n; i++) { const u = a + (b - a) * i / n; f.slab(u - .012, u + .012, plate, up(u) + (tips ? .08 : 0), at - .03, at - .006); }
  if (tips && !detail) { kit.material = tips; for (let i = 1; i < n; i++) { const u = a + (b - a) * i / n; poly(kit, f, [[u - .025, up(u) + .08], [u + .025, up(u) + .08], [u, up(u) + .2]], at - .03, at - .006); } } };
/** A wall whose top hangs in a curve between its ends. */
const hung = (kit: Kit, f: Wall, a: number, b: number, y0: number, y1: number, dip: number, at: number, of: string) => { const k = .28, head = curve(a + k, b - k, 12, u => y1 - dip * Math.sin(Math.PI * (u - a - k) / (b - a - 2 * k)) ** .6); kit.material = of; f.slab(a, a + k, y0, y1, at - .2, at); f.slab(b - k, b, y0, y1, at - .2, at); band(kit, f, head.map(([u]) => [u, y0] as const), head, at - .2, at); };
const hedge = (kit: Kit, f: Wall, a: number, b: number, y0: number, y1: number, at: number) => { kit.material = 'hedge'; f.slab(a, b, y0, y1, at - .95, at - .28); };

// ---- rows -------------------------------------------------------------------------------------------------------
/** Lights and a door in a wall that no street sees: one in three metres, and nothing where the wall is short. */
const yard = (h: House, k: number, way = true): Hole[] => { const r = h.outline!, p = r[k], q = r[(k + 1) % r.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.floor(l / 2.9); if (n < 1) return [];
  return Array.from({ length: n }, (_, i) => { const u = l * (i + .5) / n; return way && i === n >> 1 ? boards(u, .42, h.floor + 2.02, 'timberWorn', { y0: -99 }) : w(u, .45, h.floor + .95, h.floor + 2, CASE); }); };
const upper = (h: House, k: number, y: number): Hole[] => yard(h, k, false).map(o => ({ ...o, y0: y + .9, y1: y + 2 }));
const quiet = (h: House, rows: Record<number, Hole[]>): Record<number, Hole[]> => ({ ...Object.fromEntries(h.outline!.map((_, i) => [i, [] as Hole[]])), ...rows });
const make = (h: House, levels: number[], rows: Record<number, Hole[]>, look: Partial<Look>, draw?: Draw): Front => sheet(h, levels, quiet(h, rows), { wide: .02, ...look }, q => { steps(q.kit, h, look.wall!); draw?.(q); });
/** The walls between the levels of its roof. */
const steps = (kit: Kit, h: House, of: string) => { kit.material = of; for (const [p, q, foot, y0, y1] of padreMelo580Steps[h.seed] ?? []) {
  const [x, z] = padreMelo580At(p), [u, t] = padreMelo580At(q), l = Math.hypot(u - x, t - z), n = [-(t - z) / l * .07, (u - x) / l * .07], ring = (a: number, b: number) => [[x - n[0], a, z - n[1]], [x + n[0], a, z + n[1]], [u + n[0], b, t + n[1]], [u - n[0], b, t - n[1]]].map(c => new Vector3(...c as [number, number, number])).reverse(); kit.loft(ring(foot, foot), ring(y0, y1), [true, true]); } };
/** The place on the street turned to the wall: metres from its left end. */
const on = (h: House) => (s: number) => placed(h.seed, s)[0];
const line = (h: House, e: number) => placed(h.seed, 0, e)[1];
const bays = (list: readonly Box[], more: Partial<Hole> = SHUT) => list.map(([u, half, y0, y1]) => w(u, half, y0, y1, more));

// ---- west of the street ------------------------------------------------------------------------------------------
/** nº 1: square white tiles, a picture of tiles between two lights, a slit beside the stack. */
const n1 = (h: House) => { const X = on(h), D = line(h, WEST), L: Box[] = [[1.45, .42, 96.4, 97.4], [3.2, .42, 96.4, 97.4], [7.27, .41, 96.4, 97.4]], slit: Box = [4.55, .08, 96.7, 97.45];
  return make(h, [98.3], { 0: [...bays(L), w(...slit, { frame: 'timberWorn', grid: [1, 1] }), door(5.82, .4, 97.45, { glazed: true, grid: [2, 3], frame: 'white', colour: 'white' })], 2: yard(h, 2), 3: [w(3, .4, 96.4, 97.4, CASE)] }, { wall: 'azulejoWhite', band: WHITE, wide: .05 },
    ({ kit, f, v, detail }) => { stack(kit, f, 4.55, v(98.3), 'azulejoWhite'); pipe(kit, f, .08, v(95.4), v(98)); pipe(kit, f, f.l - .1, v(95.4), v(98));
      if (detail < 2) { kit.material = 'limeSmoke'; for (let y = 95.75; y < 97.9; y += .3) around(f, 0, f.l, v(y), v(y) + .008, .004, [...L, slit, [5.82, .4, 95, 97.45]].map(([u, a, p, q]) => [u, a + .06, v(p) - .06, v(q) + .06] as const)); }
      kit.material = 'azulejoSky'; f.block(2.02, 2.56, v(96.85), v(97.55), 0, .03); kit.material = 'ochre'; f.block(2.14, 2.44, v(96.9), v(97.15), .03, .035); kit.material = 'clay'; f.block(2.22, 2.34, v(97.1), v(97.4), .03, .036);
      const a = X(-22.4), b = X(-14.95); low(kit, f, a, b, v(94.8), v(95.9), D, WHITE); for (const [p, q] of [[-22.4, -21.3], [-20.7, -19.5], [-19, -17.3], [-16.9, -15.1]]) pierced(kit, f, X(p), X(q), v(95.95), v(96.55), D, detail, 'star'); kit.material = WHITE; for (const [p, q] of [[-21.3, -20.7], [-19.5, -19], [-17.3, -16.9], [-15.1, -14.65]]) f.slab(X(p), X(q), v(94.8), v(96.6), D - .22, D + .02);
      gate(kit, f, X(-14.62), X(-14.02), v(94.9), v(96.25), D, detail, 'ironWhite', 0, v(95.5)); kit.material = WHITE; f.slab(X(-14), X(-13.4), v(94.8), v(96.6), D - .22, D + .02); f.slab(X(-13.4), X(-12.5), v(94.8), v(96.35), D - .2, D);
    }); };
/** nº 3: cream, white round the openings, behind a plain wall with a steel door. */
const n3 = (h: House) => { const X = on(h), D = line(h, WEST), L: Box[] = [[1.1, .45, 96.45, 97.4], [5.15, .42, 96.45, 97.4], [7.15, .42, 96.45, 97.4]], all: Box[] = [...L, [2.45, .4, 95, 97.35], [3.88, .08, 96.7, 97.4]];
  return make(h, [98.3], { 0: [...bays(L), boards(2.45, .4, 97.35, 'limeAsh', { y0: -99 }), w(3.88, .08, 96.7, 97.4, { frame: 'timberWorn', grid: [1, 1] })], 1: [w(3.6, .4, 96.4, 97.4, CASE)], 2: yard(h, 2), 4: yard(h, 4, false) }, { wall: 'limeButter', band: WHITE },
    ({ kit, f, v }) => { plinth(kit, f, v(94.9), v(96.2), all.map(([u, a, p, q]) => [u, a, v(p), v(q)] as const), WHITE); for (const o of L) trim(kit, f, [o[0], o[1], v(o[2]), v(o[3])], WHITE); trim(kit, f, [2.45, .4, v(95.3), v(97.35)], WHITE, .13, .045, false); stack(kit, f, 3.9, v(98.3), 'limeButter'); pipe(kit, f, f.l - .08, v(95.3), v(98));
      lean(kit, f, 1.75, 3.15, [0, v(97.75)], [.75, v(97.55)], WHITE);
      kit.material = WHITE; f.slab(X(-12.5), X(-10.9), v(94.6), v(96.35), D - .2, D); f.slab(X(-9.8), X(-3.5), v(94.6), v(96.25), D - .2, D); kit.material = 'ironWhite'; f.slab(X(-10.86), X(-9.84), v(94.8), v(96.3), D - .1, D - .05); kit.material = 'limeDove'; f.slab(X(-11.9), X(-11.35), v(95.2), v(95.9), D, D + .02); f.slab(X(-8.7), X(-8), v(95.05), v(95.55), D, D + .02);
    }); };
/** The garden front of nº 5 and nº 7: brick below, a cast balustrade hung between piers above. */
const castWall = (kit: Kit, f: Wall, v: (y: number) => number, D: number, a: number, b: number, piers: readonly number[], y: number, detail: number) => {
  low(kit, f, a, b, v(93.9), v(y) - .08, D, BRICK); kit.material = WHITE; for (const u of piers) { f.slab(u - .2, u + .2, v(y), v(y) + .86, D - .26, D + .05); f.slab(u - .27, u + .27, v(y) + .86, v(y) + .96, D - .31, D + .1); if (!detail) { kit.material = 'limeCream'; f.slab(u - .07, u + .07, v(y) + .14, v(y) + .74, D + .05, D + .07); kit.material = WHITE; } }
  for (let i = 0; i + 1 < piers.length; i++) garland(kit, f, piers[i] + .2, piers[i + 1] - .2, v(y), v(y) + .84, D, detail); };
/** nº 5: white over brick, the door and its light in one brick frame. */
const n5 = (h: House) => { const X = on(h), D = line(h, WEST), L: Box[] = [[2.1, .42, 95.7, 96.85], [5.72, .42, 95.75, 96.8]], all: Box[] = [...L, [4.7, .42, 94.5, 96.8]];
  return make(h, [97.7], { 0: [...bays(L), w(4.7, .42, -99, 96.8, SHUT)], 3: [w(3, .4, 95.8, 96.8, CASE)] }, { wall: WHITE, band: BRICK },
    ({ kit, f, v, detail }) => { const V = (o: Box): Box => [o[0], o[1], v(o[2]), v(o[3])]; plinth(kit, f, v(94.5), v(95.6), all.map(V), BRICK, .04); trim(kit, f, V(L[0]), BRICK, .15); kit.material = BRICK; around(f, 4.13, 6.3, v(95.6), v(96.95), .05, all.map(V));
      kit.material = 'ironGreen'; f.slab(-.04, f.l, v(97.52), v(97.63), .28, .42); pipe(kit, f, f.l - .1, v(95), v(97.5), 'ironGreen');
      post(kit, f, X(-2.1), X(-1.62), v(94.3), v(95.9), D, BRICK, WHITE); gate(kit, f, X(-1.58), X(.78), v(94.5), v(95.65), D, detail, 'iron', 0, v(94.75), 'gold');
      kit.material = BRICK; f.slab(X(.8), X(1), v(94), v(95.9), D - .25, D); castWall(kit, f, v, D, X(.85), X(5.9), [X(1.4), X(3.2), X(5.1)], 95.05, detail); gate(kit, f, X(5.95), X(6.6), v(94.4), v(95.65), D, detail, 'iron', 0, v(94.65), 'gold');
      low(kit, f, X(6.65), X(7.6), v(94), v(95.05), D, BRICK);
    }); };
/** nº 7: cream over brick, green shutters, the door under a small roof on a brick pier, roofs of tiles over both gates. */
const n7 = (h: House) => { const X = on(h), D = line(h, WEST), L: Box[] = [[.72, .4, 95.65, 96.75], [4.45, .42, 95.65, 96.85]], all: Box[] = [...L, [1.85, .36, 94.5, 96.75]];
  return make(h, [97.7], { 0: [...bays(L, { pane: 'shutter', colour: 'ironGreen', blind: true }), boards(1.85, .36, 96.75, 'ironGreen', { y0: -99, fanlight: true })] }, { wall: 'limeButter', band: BRICK },
    ({ kit, f, v, detail }) => { const V = (o: Box): Box => [o[0], o[1], v(o[2]), v(o[3])]; plinth(kit, f, v(94.5), v(95.55), all.map(V), BRICK, .04); trim(kit, f, V(L[1]), BRICK, .12); kit.material = BRICK; around(f, .15, 2.4, v(95.55), v(96.85), .05, all.map(V));
      if (!detail) { kit.material = 'doorGreen'; for (const [u, a, p, q] of L) for (let y = p + .12; y < q - .08; y += .09) for (const s of [-.5, .5]) f.slab(u + s * a - a * .38, u + s * a + a * .38, v(y), v(y) + .012, .005, .02); }
      lean(kit, f, -.3, 2.45, [0, v(97.42)], [1.5, v(96.98)]); for (const u of [.02, 2.2]) { kit.material = BRICK; f.slab(u - .13, u + .13, v(94.3), v(96.9), 1.15, 1.4); }
      for (const [s0, s1, d] of [[7.6, 8.35, 0], [9.2, 9.9, 0], [15, 15.6, 0], [16.75, 17.25, 0]]) { kit.material = BRICK; f.slab(X(s0), X(s1), v(94), v(96.55), D - .5 + d, D); }
      ridge(kit, f, X(7.3), X(10.1), D - .25, v(96.55), v(97), .6); ridge(kit, f, X(14.8), X(17.45), D - .25, v(96.55), v(96.95), .55); for (const [p, q] of [[8.38, 9.17], [15.63, 16.72]]) gate(kit, f, X(p), X(q), v(94.3), v(95.75), D - .15, detail, 'pitch');
      castWall(kit, f, v, D, X(9.9), X(15), [X(10.12), X(11.55), X(13.25), X(14.78)], 94.85, detail);
    }); };
/** The garage between nº 7 and nº 9: two leaves of olive boards. */
const garage = (h: House) => make(h, [97.1], { 0: [boards(1.83, 1.62, 96.5, 'limeOlive', { y0: -99 })] }, { wall: 'limeAsh', band: 'limeAsh' }, ({ kit, f, v, detail }) => { kit.material = 'pitch'; if (detail < 2) for (const u of [.9, 2.75]) for (const y of [95.5, 96.2]) f.slab(u - .12, u + .12, v(y), v(y) + .1, .005, .03); f.slab(1.815, 1.845, v(94.75), v(96.5), .005, .02); });
/** The narrow passage beside nº 9: a round-headed door of iron under a little roof. */
const passage = (h: House) => make(h, [96.95], { 0: [boards(.95, .3, 96.3, 'ironWhite', { y0: -99, rise: .28 })] }, { wall: WHITE, band: WHITE }, ({ kit, f, v }) => lean(kit, f, .15, f.l, [0, v(97.05)], [.7, v(96.75)]));
/** nº 9: blue frames, a porch let into the corner, a blue railing with spikes on a white wall. */
const n9 = (h: House) => { const X = on(h), D = line(h, WEST), L: Box[] = [[1.3, .68, 95.35, 96.4], [3.7, .68, 95.35, 96.4], [6.15, .7, 95.35, 96.4]], B = 'cobalt';
  return make(h, [97.9], { 0: [...bays(L), { u: 9.62, half: 1.36, y0: -99, y1: 97.3, pane: 'dark', own: true, recess: 1.5, walk: 'tile', colour: WHITE }], 1: [w(4.2, .45, 95.5, 96.5, CASE)], 2: yard(h, 2), 3: [] }, { wall: WHITE, band: WHITE },
    ({ kit, f, v, detail }) => { for (const o of L) trim(kit, f, [o[0], o[1], v(o[2]), v(o[3])], B, .13); kit.material = WHITE; f.slab(8.27, 10.97, v(93.6), v(97.3), -1.5, -1.47); kit.material = B; f.slab(8.28, 9.36, v(94.62), v(96.5), -1.47, -1.44); kit.material = 'limeCream'; f.slab(8.4, 9.24, v(94.62), v(96.38), -1.45, -1.42); kit.material = B; f.slab(8.4, 9.24, v(94.62), v(95.3), -1.43, -1.4);
      kit.material = 'ironGreen'; f.slab(-.04, f.l + .04, v(97.72), v(97.84), .28, .42); pipe(kit, f, .1, v(94.6), v(97.7), 'ironGreen');
      low(kit, f, X(17.3), X(27), v(93.4), v(95.2), D, WHITE); kit.material = B; rails(f, X(17.3), X(26.9), v(95.3), v(95.95), D - .1, detail, .13); if (!detail) for (let u = X(17.3) + .13; u < X(26.9); u += .26) poly(kit, f, [[u - .035, v(95.95)], [u + .035, v(95.95)], [u, v(96.15)]], D - .12, D - .09);
      post(kit, f, X(26.95), X(28.4), v(93.4), v(95.3), D, WHITE); gate(kit, f, X(28.5), X(31.7), v(93.6), v(95.85), D, detail, B, .35, v(93.75), B); if (detail < 2) { kit.material = B; f.slab(X(28.5), X(31.7), v(94.65), v(94.72), D - .05, D + .01); }
      post(kit, f, X(31.75), X(32.3), v(93.3), v(95), D, WHITE);
    }); };
/** nº 11: two storeys behind a low front with a balcony over it, yellow round the lights, a brick stack on the north gable. */
const n11 = (h: House) => { const X = on(h), D = line(h, WEST), Y = 'yellow', back = 11.9 - 6.9;
  return make(h, [97.4], { 0: [w(1.5, .6, 95.9, 96.95, SHUT), boards(3.6, .45, 97, 'timberWorn', { y0: -99 }), w(6, .7, 95.9, 96.95, SHUT)], 1: [w(1.3, .32, 95.95, 96.6, CASE)], 2: yard(h, 2), 3: [w(4, .45, 95.9, 96.95, CASE), w(9, .45, 95.9, 96.95, CASE)] }, { wall: WHITE, band: Y, wide: .1 },
    ({ kit, f, side, v, detail }) => { const g = side(1), s = side(3), b = side(2);
      for (const q of [f, g, s]) plinth(kit, q, v(93.5), v(95), q === f ? [[3.6, .45, v(93), v(97)]] : [], BRICK, .03);
      for (const [u, a] of [[2.1, .75], [6.3, .75]]) inner(kit, f, u, a, v(98.9), v(99.95), -back + .07, Y); inner(kit, f, 4.2, .42, v(98), v(99.95), -back + .07, Y, false);
      // the balcony between the low roof and the house, open at both gables
      for (const q of [g, s]) { const at = q === g ? [3.35, 5] : [q.l - 5, q.l - 3.35]; kit.material = WHITE; q.slab(at[0], at[1], v(97.8), v(97.94), -.2, .03); q.slab(at[0], at[1], v(98.58), v(98.7), -.18, .03); const n = detail > 1 ? 3 : 8; for (let i = 0; i < n; i++) { const u = at[0] + (at[1] - at[0]) * (i + .5) / n; q.slab(u - .05, u + .05, v(97.94), v(98.58), -.13, -.02); } }
      round(kit, g, 7.6, v(99.5), .36, Y, 'dark', 1.25); round(kit, s, s.l - 7.6, v(99.5), .36, Y, 'dark', 1.25); if (detail < 2) for (const u of [3, 6]) inner(kit, b, u, .5, v(98.9), v(99.95), 0, Y);
      kit.material = BRICK; g.slab(10.5, 11.9, v(94.5), v(102.9), -.1, .42); kit.material = 'limeSmoke'; g.slab(10.4, 12, v(102.9), v(103), -.2, .52); kit.material = 'ironGreen'; f.slab(-.04, f.l + .04, v(97.35), v(97.46), .3, .44); pipe(kit, g, 5.1, v(95), v(100.5), 'ironGreen');
      gate(kit, f, X(32.4), X(35.5), v(93.2), v(94.85), D, detail, 'gateGreen', .45, v(93.95)); low(kit, f, X(35.55), X(41.7), v(93), v(94.85), D, WHITE); kit.material = WHITE; const top = curve(X(41.7), X(44.2), 10, u => v(94.85) - .38 * Math.sin(Math.PI * (u - X(41.7)) / 2.5)); band(kit, f, top.map(([u]) => [u, v(93)] as const), top, D - .24, D); f.slab(X(44.2), X(44.85), v(92.9), v(94.9), D - .24, D);
      kit.material = 'gateGreen'; rails(f, X(35.55), X(41.7), v(94.9), v(95.6), D - .12, detail); kit.material = WHITE; poly(kit, f, [[X(44.85), v(92.6)], [X(49), v(92.5)], [X(49), v(93.5)], [X(44.85), v(94.5)]], D - 1.7, D - 1.5);
    }); };
/** The long house of the north end: a low yellow front under a slab, grey walls with two blinds over it. Its name and its badge are left out. */
const school = (h: House) => { const Y = 'limeHoney', wing = [2.6, 5.8, 9, 12.2, 21.6, 24.8, 28].map(u => w(33.5 - u, .7, 93.9, 95.3, CASE));
  return make(h, [95.58], { 0: [w(5.7, 1.35, 93.5, 94.5, SHUT), boards(3.4, .5, 94.9, 'limeAsh', { y0: -99 }), w(9.35, 1.65, 93.5, 94.5, SHUT)], 4: [w(2.4, .8, 93.9, 95, CASE), boards(5.6, .5, 95, 'ironWhite', { y0: -99 }), w(8.6, .8, 93.9, 95, CASE), w(11.4, .8, 93.9, 95, CASE)], 6: [w(1.8, .8, 93.9, 95.1, CASE), w(5.2, .8, 93.9, 95.1, CASE)], 8: [w(2, .8, 93.5, 94.8, CASE), boards(5, .5, 94.9, 'ironWhite', { y0: -99 })], 10: [], 12: wing,
      14: [2.5, 6, 9.5, 12.6].map(u => w(u, .7, 93.9, 95.3, CASE)), 15: yard(h, 15, false) }, { wall: 'limeAsh', band: 'limeAsh', sideBase: undefined },
    ({ kit, f, side, v, detail }) => { const top = v(96.05), deep = 4.6;
      kit.material = Y; const holes: Box[] = [[5.7, 1.35, v(93.5), v(94.5)], [3.4, .5, v(92.9), v(94.9)], [9.35, 1.65, v(93.5), v(94.5)]]; around(f, 0, f.l, v(92.3), v(95.55), .03, holes); f.slab(0, f.l, v(95.5), top, -.18, .03); kit.material = 'limeCream'; f.slab(-.04, f.l + .04, top, top + .06, -.22, .07);
      kit.material = 'ochreOlive'; f.slab(1.7, 11.5, v(95.12), v(95.32), -.02, .95); pipe(kit, f, .55, v(93), v(95.4), 'ochre');
      for (const k of [1, 17]) { const q = side(k), b = Math.min(q.l, 4.6), a = k === 1 ? 0 : q.l - b; kit.material = Y; q.block(a, a + b, v(92.3), v(95.5), 0, .03); q.slab(a, a + b, v(95.5), top, -.18, .03); }
      // the grey front of the block behind stands up past its own roof
      kit.material = 'limeAsh'; f.slab(0, 12.7, v(95.4), v(99.75), -deep - .2, -deep + .05); kit.material = 'limeCream'; f.slab(-.04, 12.74, v(99.75), v(99.83), -deep - .24, -deep + .09); inner(kit, f, 5.3, 1.65, v(96.3), v(97.55), -deep + .05, 'limeAsh'); inner(kit, f, 11, 1.15, v(96.3), v(97.6), -deep + .05, 'limeAsh'); for (const u of [.45, 12.3]) { kit.material = WHITE; f.slab(u - .07, u + .07, v(95.5), v(99.2), -deep + .05, -deep + .19); }
      // lights of the upper storey over the flat roofs of the yards
      if (detail < 2) { for (const u of [2, 5, 8]) inner(kit, side(16), u < 8 ? u / 2 : 0.4, .3, v(96.2), v(97.2), 0, 'limeAsh'); }
      kit.material = 'gateGreen'; f.slab(f.l + .05, f.l + 2.1, v(92.6), v(94.9), -.35, -.28);
    }); };

// ---- east of the street -----------------------------------------------------------------------------------------
/** nº 18 and 20: pale yellow, two round lights, two French windows behind rails, the garage below. */
const n18 = (h: House) => { const X = on(h), D = line(h, EAST), G: Box[] = [[1.25, .45, 95.05, 95.95], [3.1, .45, 95.05, 95.95], [6.95, .43, 95.05, 95.95]], F: Box[] = [[3.1, .47, 96.82, 98.65], [5.4, .47, 96.82, 98.65]], GREEN = { ...CASE, rollerDrop: .5, rollerFinish: 'ironGreen' };
  return make(h, [96.75, 100.15], { 0: [...bays(G, GREEN), w(4.25, .12, 95.35, 95.95, { grid: [1, 1], frame: WHITE }), boards(5.35, .45, 96.1, 'limeAsh', { y0: -99 }), ...bays(F, { ...CASE, rollerDrop: .55, rollerFinish: 'ironGreen' })], 2: [...yard(h, 2), ...upper(h, 2, 96.75)] }, { wall: 'limePrimrose', band: WHITE },
    ({ kit, f, v, detail }) => { for (const [u, a, p, q] of [...G, ...F]) trim(kit, f, [u, a, v(p), v(q)], WHITE, .12); trim(kit, f, [5.35, .45, v(94.3), v(96.1)], WHITE, .12, .045, false); for (const u of [1.15, 6.95]) round(kit, f, u, v(98.5), .24, WHITE, 'ironGreen');
      kit.material = WHITE; f.block(0, f.l, v(96.6), v(96.72), 0, .05); kit.material = 'limeButter'; poly(kit, f, [[3.95, v(97)], [4.55, v(97)], [4.42, v(99.1)], [4.08, v(99.1)]], 0, .035); if (detail < 2) { kit.material = 'iron'; for (const u of [3.1, 5.4]) { rails(f, u - .6, u + .6, v(96.82), v(97.62), .3, detail, .12); for (const s of [-.6, .58]) f.slab(u + s, u + s + .02, v(97.58), v(97.62), 0, .3); } }
      lean(kit, f, 4.65, 6.2, [0, v(96.58)], [.7, v(96.32)]); kit.material = 'ironGreen'; f.slab(-.08, f.l + .04, v(99.95), v(100.06), .3, .44); pipe(kit, f, .08, v(94.5), v(99.9), 'ironGreen');
      kit.material = 'limeTan'; f.slab(.95, 1.45, v(100.3), v(101), -1, -.55); kit.material = 'limeSmoke'; f.slab(.88, 1.52, v(101), v(101.08), -1.07, -.48);
      // the way down to the garage
      kit.material = WHITE; f.block(.45, 2.15, v(92.9), v(94.05), 0, .05); kit.material = 'ironWhite'; f.block(.55, 2.05, v(92.9), v(93.95), .05, .07); kit.material = 'limeSmoke'; if (detail < 2) for (let y = 93.05; y < 93.95; y += .15) f.slab(.55, 2.05, v(y), v(y) + .012, .065, .08);
      for (const [p, q] of [[49.1, 47.3], [44.7, 42.9]]) hung(kit, f, X(p), X(q), v(92.9), v(95), .5, D, 'limePrimrose'); gate(kit, f, X(47.25), X(45.75), v(93), v(94.9), D, detail, 'ironGreen', -.25); gate(kit, f, X(45.7), X(44.75), v(92.9), v(94.9), D, detail, 'ironGreen', -.2); gate(kit, f, X(42.85), X(41.95), v(93.2), v(94.9), D, detail, 'ironGreen', -.2);
      post(kit, f, X(41.9), X(41.5), v(93), v(95), D, 'limePrimrose'); low(kit, f, X(41.5), X(39.1), v(93.1), v(94.2), D, 'limePrimrose'); kit.material = 'ironGreen'; rails(f, X(41.5), X(39.1), v(94.3), v(94.95), D - .1, detail);
    }); };
/** nº 16: a low house behind trees; of its front only the roof and the stack show. */
const n16 = (h: House) => { const X = on(h), D = line(h, EAST);
  return make(h, [96.5], { 0: [w(1.5, .42, 95, 95.95, SHUT), w(5.7, .42, 95, 95.95, SHUT), door(2.9, .4, 96.1, { glazed: true, colour: 'ironGreen' })], 1: [w(3.6, .4, 95, 95.95, CASE)], 2: yard(h, 2) }, { wall: WHITE, band: WHITE, wide: .1 },
    ({ kit, f, v, detail }) => { stack(kit, f, 4.15, v(96.5), 'limeAsh'); low(kit, f, X(39), X(29.5), v(93.3), v(94.8), D, 'limeSmoke'); kit.material = 'iron'; rails(f, X(39), X(29.5), v(94.9), v(95.3), D - .1, detail, .3); }); };
/** nº 14: a house in building: the frame of concrete up to the first floor, its posts waiting for the next. */
const n14 = (h: House) => { const X = on(h), D = line(h, EAST), C = 'concrete', open = (a: number, b: number): Hole => ({ u: (a + b) / 2, half: (b - a) / 2, y0: -99, y1: 96.95, pane: 'dark', own: true, recess: 2.6, walk: C, colour: 'brickPale' });
  return make(h, [97.35], { 0: [open(.35, 3.85), open(4.25, 6.65), open(7.05, 9.6)], 1: [open(.5, 7.3)], 2: [open(.4, 4.7), open(5.1, 9.5)], 3: [open(.5, 7.3)] }, { wall: C, band: C },
    ({ kit, f, v, detail }) => { kit.material = 'brickRose'; for (const [a, b] of [[.6, 1.8], [5.7, 6.65]]) f.slab(a, b, v(94.6), v(96.95), -1.6, -1.42); kit.material = C; f.slab(-.15, f.l + .15, v(97), v(97.36), -7.95, .15);
      for (const [u, d, y] of [[.15, 0, 99.8], [4.05, 0, 99.8], [6.85, 0, 99.8], [1.35, -5, 98.6], [6.1, -5, 98.9], [9.6, -5, 98.6]]) { kit.material = C; f.slab(u - .14, u + .14, v(97.3), v(y), d - .3, d); if (!detail) { kit.material = 'rust'; for (const a of [-.09, .09]) for (const b of [-.24, -.06]) f.slab(u + a - .008, u + a + .008, v(y), v(y) + .42, d + b - .008, d + b + .008); } }
      // boards along the edge of the slab
      kit.material = 'limeDamask'; for (const y of [97.82, 98.22]) for (const [a, b] of [[.3, 2.6], [4.4, 9.9]]) f.slab(a, b, v(y), v(y) + .12, -.25, -.21); kit.material = 'timberHoney'; for (const u of [1, 2.4, 5, 7.9, 9.6]) f.slab(u - .03, u + .03, v(97.3), v(98.4), -.3, -.25);
      const S = 'limeSmoke', G = 'ironGreen'; low(kit, f, X(28.5), X(26), v(93.4), v(94.85), D, S); kit.material = G; rails(f, X(28.5), X(26), v(94.95), v(95.85), D - .1, detail); post(kit, f, X(26), X(25.6), v(93.4), v(95.85), D, S); low(kit, f, X(25.6), X(23.6), v(93.4), v(95.25), D, S); post(kit, f, X(23.6), X(23.15), v(93.4), v(95.9), D, S); gate(kit, f, X(23.1), X(22.1), v(93.7), v(95.9), D, detail, G, 0, v(94.9)); post(kit, f, X(22.05), X(21.6), v(93.4), v(95.9), D, S); low(kit, f, X(21.6), X(16.9), v(93.4), v(95.3), D, S); kit.material = G; rails(f, X(21.6), X(16.9), v(95.4), v(95.95), D - .1, detail);
    }); };
/** nº 12: patterned tiles of pale violet over the whole front. */
const n12 = (h: House) => { const X = on(h), D = line(h, EAST), L: Box[] = [[2, .42, 96, 96.85], [5.5, .4, 96, 96.85]], all: Box[] = [...L, [4.5, .34, 94.5, 96.85]];
  return make(h, [97.8], { 0: [...bays(L), door(4.5, .34, 96.85, { glazed: true, grid: [2, 3], colour: WHITE, frame: WHITE })], 3: [w(3, .4, 96, 96.9, CASE)] }, { wall: 'azulejoLilac', band: WHITE, wide: .05, paintSides: true, sideBase: { 1: { wall: 'limeAsh', ground: '', rows: [] }, 2: { wall: 'limeAsh', ground: '', rows: [] }, 3: { wall: 'limeAsh', ground: '', rows: [] } } },
    ({ kit, f, v, detail }) => { if (detail < 2) { const t = .29, step = detail ? 2 : 1; kit.material = 'azulejoWhite'; for (let i = 0; i * t < f.l - .2; i += step) for (let y = 95.1, j = 0; y < 97.55; y += t * step, j++) { const u = .16 + i * t; if (all.some(([c, a, p, q]) => Math.abs(u - c) < a + .18 && y > p - .2 && y < q + .2)) continue; poly(kit, f, [[u - .1, v(y)], [u, v(y) - .1], [u + .1, v(y)], [u, v(y) + .1]], 0, .006); } }
      const S = 'limeSmoke', I = 'bridgeTeal'; post(kit, f, X(16.9), X(16.55), v(93.6), v(95.9), D, S); low(kit, f, X(16.5), X(10.7), v(93.6), v(95.45), D, S); kit.material = I; rails(f, X(16.5), X(10.7), v(95.55), v(96.05), D - .1, detail, .16); post(kit, f, X(10.7), X(10.4), v(93.6), v(96.1), D, S); gate(kit, f, X(10.35), X(9.6), v(93.9), v(96), D, detail, 'frameNavy', 0, v(94.9)); post(kit, f, X(9.55), X(9.2), v(93.6), v(96.1), D, S); low(kit, f, X(9.2), X(7.75), v(93.6), v(95.45), D, S); kit.material = I; rails(f, X(9.2), X(7.75), v(95.55), v(96.05), D - .1, detail, .16);
    }); };
/** nº 10: new and white, pale stone round the openings, a water heater on the roof. */
const n10 = (h: House) => { const X = on(h), D = line(h, EAST), S = 'limeCream', G: Box[] = [[4.1, .45, 95.75, 96.8], [5.65, .43, 95.75, 96.8]], F: Box[] = [[1.6, .42, 97.72, 99.5], [4.1, .42, 97.72, 99.5]];
  return make(h, [97.5, 100.7], { 0: [boards(1.65, .42, 96.8, 'limeAsh', { y0: -99 }), w(2.95, .09, 95.85, 96.8, { grid: [1, 1], frame: 'timberWorn' }), ...bays(G), w(...F[0], { ...SHUT, rollerDrop: .9 }), w(...F[1], { grid: [2, 2], frame: 'iron' })], 1: [w(5.2, .2, 98.35, 98.75, CASE)], 2: [...yard(h, 2), ...upper(h, 2, 97.5)], 3: [] }, { wall: WHITE, band: S },
    ({ kit, f, v, detail }) => { for (const [u, a, p, q] of [...G, ...F]) trim(kit, f, [u, a, v(p), v(q)], S, .14); trim(kit, f, [1.65, .42, v(94.95), v(96.8)], S, .14, .045, false); trim(kit, f, [2.95, .09, v(95.85), v(96.8)], S, .09); round(kit, f, 5.65, v(99.25), .22, S); kit.material = S; f.block(0, f.l, v(97.38), v(97.5), 0, .05);
      kit.material = 'iron'; if (detail < 2) for (let i = 0; i < 5; i++) f.slab(3.68, 4.52, v(97.85 + i * .2), v(97.85 + i * .2) + .025, .01, .035); kit.material = 'limeDove'; f.slab(-.02, f.l + .06, v(100.5), v(100.62), .3, .44); pipe(kit, f, f.l - .22, v(95), v(100.5), 'limeDove');
      // panel and drum of the heater on the street slope
      kit.material = 'slateDark'; span(kit, f, 2.9, 4.1, [[-1.1, v(101.3)], [-2.5, v(102.05)], [-2.5, v(102.12)], [-1.1, v(101.37)]]); kit.material = 'limeDove'; span(kit, f, 2.75, 4.25, oval(-2.75, v(102.3), .25, .25, 10));
      kit.material = WHITE; f.slab(X(7.4), X(6.72), v(93.9), v(95.9), D - .2, D); f.slab(X(5.88), X(-1), v(93.9), v(95.95), D - .2, D); f.slab(X(6.72), X(5.88), v(95.85), v(95.95), D - .2, D); kit.material = 'limeDove'; f.slab(X(6.7), X(5.9), v(94.3), v(95.85), D - .12, D - .06); f.slab(X(1.9), X(1.3), v(94.5), v(95.9), D, D + .02); if (detail < 2) f.slab(X(3.5), X(2.9), v(94.6), v(95.4), D, D + .015);
    }); };
/** The carport beside nº 8: dark green sheet behind a green gate. */
const carport = (h: House) => { const X = on(h), D = line(h, EAST); return make(h, [97.5], { 0: [boards(1.2, 1.08, 97.1, 'doorGreen', { y0: -99 })] }, { wall: 'doorGreen', band: 'doorGreen' }, ({ kit, f, v, detail }) => { if (!detail) { kit.material = 'ironGreen'; for (let u = .2; u < 2.3; u += .15) f.slab(u - .01, u + .01, v(95.15), v(97.05), .005, .02); } kit.material = 'limeTan'; f.slab(X(-1), X(-1.85), v(94.2), v(96.3), D - .2, D); gate(kit, f, X(-1.9), X(-3.9), v(94.4), v(95.95), D, detail, 'gateGreen', 0, v(95.05)); }); };
/** nº 8: white and low, boxes of dark green over the lights, a green awning at the door. */
const n8 = (h: House) => { const X = on(h), D = line(h, EAST), L: Box[] = [[1.35, .42, 96.5, 97.42], [3.05, .42, 96.5, 97.42], [6.95, .36, 96.5, 97.42]];
  return make(h, [98.3], { 0: [...bays(L, { ...SHUT, rollerDrop: .6 }), door(5.55, .36, 97.45, { glazed: true, grid: [1, 3], colour: WHITE, frame: WHITE })], 2: yard(h, 2), 3: yard(h, 3) }, { wall: WHITE, band: WHITE, wide: .05 },
    ({ kit, f, v, detail }) => { kit.material = 'doorGreen'; for (const [u, a, , q] of L) f.block(u - a, u + a, v(q) - .16, v(q) + .02, 0, .07); stack(kit, f, 4.3, v(98.3), WHITE); lean(kit, f, 4.95, 6.15, [0, v(97.9)], [.7, v(97.68)], 'gateGreen');
      const W = WHITE, B = 'brick'; post(kit, f, X(-4), X(-4.4), v(94.3), v(96.15), D, W); low(kit, f, X(-4.4), X(-8.65), v(94.3), v(95.45), D, W); pierced(kit, f, X(-4.4), X(-8.65), v(95.53), v(96.1), D, detail, 'cell'); for (const s of [-8.65, -9.4]) post(kit, f, X(s), X(s - .35), v(94.3), v(96.25), D, W, B); gate(kit, f, X(-9.02), X(-9.38), v(94.6), v(96.1), D, detail, 'gateGreen'); low(kit, f, X(-9.75), X(-11.85), v(94.3), v(95.5), D, W); pierced(kit, f, X(-9.75), X(-11.85), v(95.58), v(96.15), D, detail, 'cell');
    }); };
/** nº 6: two storeys of bare plaster with a faint stack drawn on it; trees hide the left half, filled after its neighbours. */
const n6 = (h: House) => { const X = on(h), D = line(h, EAST), S = 'limeTan', F: Box[] = [[1.3, .42, 99.15, 100.1], [7, .42, 99.15, 100.1]], G: Box[] = [[1.55, .42, 96.6, 97.5], [7, .42, 96.6, 97.5]];
  return make(h, [98.25, 101.4], { 0: [...bays(G, { ...SHUT, rollerDrop: .6 }), boards(2.95, .36, 97.4, 'timberDark', { y0: -99 }), ...bays(F)], 1: [w(3.4, .4, 99.15, 100.1, CASE), w(3.4, .4, 96.6, 97.5, CASE)], 2: [...yard(h, 2), ...upper(h, 2, 98.25)], 4: [w(1.6, .4, 99.15, 100.1, CASE)] }, { wall: 'limeAsh', band: S },
    ({ kit, f, v, detail }) => { for (const [u, a, p, q] of [...F, ...G]) trim(kit, f, [u, a, v(p), v(q)], S, .13); trim(kit, f, [2.95, .36, v(95.4), v(97.4)], S, .13, .045, false); for (const u of [2.75, 5.55]) round(kit, f, u, v(99.9), .22, S, 'dark'); kit.material = S; f.block(0, f.l, v(98.13), v(98.25), 0, .05); kit.material = 'limeDove'; poly(kit, f, [[3.95, v(98.5)], [4.65, v(98.5)], [4.48, v(100.9)], [4.12, v(100.9)]], 0, .03);
      kit.material = 'doorGreen'; f.slab(-.02, f.l + .08, v(101.2), v(101.32), .3, .44); pipe(kit, f, f.l - .08, v(95.5), v(101.2), 'doorGreen');
      const W = WHITE; low(kit, f, X(-11.9), X(-14.05), v(94.5), v(95.8), D, 'limeSmoke'); pierced(kit, f, X(-11.9), X(-14.05), v(95.88), v(96.5), D, detail, 'cell'); for (const s of [-14.05, -14.95]) post(kit, f, X(s), X(s - .4), v(94.5), v(96.5), D, W, 'brick'); gate(kit, f, X(-14.47), X(-14.93), v(94.8), v(96.4), D, detail, 'gateGreen'); low(kit, f, X(-15.35), X(-22.5), v(94.5), v(95.95), D, 'limeSmoke'); pierced(kit, f, X(-15.35), X(-22.5), v(96.03), v(96.6), D, detail, 'cell');
    }); };
/** nº 2 and 4: one long white house with green below and round the lights, paler green for the southern half. */
const n2 = (h: House) => { const X = on(h), D = line(h, EAST), A: Box[] = [[1.35, .4, 97.6, 98.5], [3.05, .4, 97.6, 98.5], [7.1, .4, 97.6, 98.5]], B: Box[] = [[9, .4, 97.6, 98.5], [12.9, .42, 97.6, 98.5], [14.85, .42, 97.6, 98.5]], DOORS: Box[] = [[5.55, .4, 95.6, 98.55], [10.5, .34, 95.6, 98.55]], G = 'gateGreen', P = 'limeOlive';
  return make(h, [99.5], { 0: [...bays([...A, ...B]), w(4.25, .07, 97.6, 98.5, { grid: [1, 1], frame: 'timberWorn' }), ...DOORS.map(([u, a, , q]) => door(u, a, q, { glazed: true, grid: [2, 3], colour: WHITE, frame: WHITE }))], 1: [w(3.3, .4, 97.6, 98.5, CASE)], 2: yard(h, 2), 3: [w(3.3, .4, 97.6, 98.5, CASE)] }, { wall: WHITE, band: WHITE },
    ({ kit, f, v, detail }) => { const V = (o: Box): Box => [o[0], o[1], v(o[2]), v(o[3])], all = [...A, ...B, ...DOORS].map(V); plinth(kit, f, v(95.8), v(97.35), all, G, .03, 0, 8.3); plinth(kit, f, v(95.8), v(97.35), all, P, .03, 8.3); for (const o of A) trim(kit, f, V(o), G, .15); for (const o of B) trim(kit, f, V(o), P, .15); kit.material = G; around(f, 5, 6.1, v(97.35), v(98.7), .045, all); kit.material = P; around(f, 9.55, 11.05, v(97.35), v(98.65), .045, all);
      stack(kit, f, 4.35, v(99.5), 'limeAsh'); lean(kit, f, 4.9, 6.65, [0, v(98.98)], [.7, v(98.85)], 'limeSmoke'); pipe(kit, f, 11.9, v(96.5), v(99.3), 'limeDove');
      const S = 'limeSmoke'; low(kit, f, X(-22.5), X(-29.85), v(94.9), v(96.15), D, S); hedge(kit, f, X(-22.9), X(-29.8), v(95.6), v(96.95), D); for (const s of [-29.85, -30.9]) post(kit, f, X(s), X(s - .4), v(94.9), v(96.6), D, S); gate(kit, f, X(-30.28), X(-30.87), v(95.2), v(96.55), D, detail, 'iron'); low(kit, f, X(-31.3), X(-42), v(95), v(96.2), D, S); hedge(kit, f, X(-31.4), X(-42), v(95.7), v(97.3), D);
    }); };

// ---- sheds and back buildings, seen from no street -----------------------------------------------------------------
const plainHouse = (levels: number[], of: string, doors: readonly number[], lights: readonly number[] = []) => (h: House) => make(h, levels, Object.fromEntries([...doors.map(k => [k, yard(h, k)] as const), ...lights.map(k => [k, yard(h, k, false)] as const)]), { wall: of, band: of });
/** The green shed on the slope of Rua do Alto da Conchada: a brown door in its side to the road, thin eaves. */
const shed = (h: House) => make(h, [96.5], { 1: [boards(3.3, .38, 96.05, 'timberWorn', { y0: -99 })] }, { wall: 'limeMint', band: 'limeMint' });

const fronts: Record<number, (h: House) => Front> = { 1894813755: n1, 942040497: n3, 950478615: n5, 705728338: n7, 412598817: garage, 1678358155: passage, 1735134994: n9, 55317099: n11, 6937049: school, 1962142170: shed,
  1925699471: n18, 1043554982: n16, 1472564610: n14, 1871013948: n12, 1279757627: n10, 364680471: carport, 340850630: n8, 920151260: n6, 1247809497: n2,
  396525070: plainHouse([97], WHITE, [4], [1]), 69004388: plainHouse([96.9], 'limeAsh', [3], [1]), 1087763776: plainHouse([95.5], 'limeAsh', [4], [0]), 704852825: plainHouse([95.3], 'limeAsh', [0], [2]), 477653781: plainHouse([95.2], 'limeAsh', [2], [0]),
  1825060375: plainHouse([96.4], 'limeAsh', [0]), 932711627: plainHouse([97.5], 'limeAsh', [0]), 286977653: plainHouse([98.5], WHITE, [1]), 1976624241: plainHouse([99.9], WHITE, [1], [2]), 1638521106: plainHouse([99], WHITE, [0]), 258642591: plainHouse([100.6], WHITE, [2]), 319156968: plainHouse([100.1], 'limeAsh', [0], [2]) };
const own = (h: House): Front | undefined => h.outline && h.lidar?.compound && !h.front ? fronts[h.seed]?.(h) : undefined;
export const padreMelo580 = (h: House, look: Look): Look => padreMelo580Seeds.includes(h.seed) ? { ...dress(h, look, own(h)), lowerStoreys: 0, chimneys: 0, seam: undefined, parapet: undefined } : look;
