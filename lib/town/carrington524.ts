import { strip } from '../../src/world3d/landmarks/parts.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { House } from './city.ts';
import type { Hole } from './houses.ts';
import type { Front } from './castro479.ts';
import { d, roll, w } from './flores483.ts';
import { surveyed, withFloor } from './montarroio506.ts';

// Rua Helena Carrington, Rua Fernando Duarte Brito and the filling station on Avenida Inês de Castro, 2026.
// Fronts off the Street View of June 2026, storeys tied to the ledges in the laser of 2024, roofs in scripts/town/carrington524.mjs.
// See dossiers/today/rua-helena-carrington/README.md. Nº 1236 is in parreirasBows.ts.
// Metres along a wall from its left end as seen from outside, heights over the floor of the storey.

type Draw = NonNullable<Front['draw']>;
type Side = ReturnType<Parameters<Draw>[0]['side']>;
type Pt = [number, number];
const none: Hole[] = [];
const times = <T>(n: number, row: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => row(i));
const open = (u: number, half: number): Hole => ({ u, half, y0: .04, y1: 2.5, pane: 'loggia', own: true, colour: 'white' });
const pane = (u: number, half: number, y0 = .95, y1 = 2.1, across = 2): Hole => w(u, half, y0, y1, { grid: [across, 1] });
const french = (u: number, half: number): Hole => w(u, half, .06, 2.25, { grid: [2, 1] });
/** One light in three has its roller blind down, as on the views. */
const light = (u: number, half: number, i: number): Hole => (i * 2 + Math.round(u)) % 3 ? pane(u, half) : roll(u, half, .95, 2.1, i % 2 ? .95 : .6);

const BASE = 21.3, L1 = 24.05;
/** Floors of the red and white blocks and of the olive ones. */
const red = (i: number) => L1 + 2.93 * (i - 1), olive = (i: number) => L1 + 2.95 * (i - 1);

// —— the red and white blocks
/** Painted tiles between the lights of a column, from the first floor to the roof. */
const column = (kit: MeshKit, f: Side, u: number, half: number, count: number, top: number, tiles: string) => {
  kit.material = tiles;
  for (let i = 1; i <= count; i++) f.block(u - half, u + half, i === 1 ? L1 - .1 : red(i) - .72, red(i) + .88, 0, .03);
  f.block(u - half, u + half, red(count) + 2.18, top, 0, .03);
};
const pier = (kit: MeshKit, f: Side, u: number, y0: number, top: number, tiles: string, out = .2) => { kit.material = tiles; f.block(Math.max(0, u - .17), Math.min(f.l, u + .17), y0, top, 0, out); };
/** A bay of loggias between two white fins; `band`: what the parapets under the rails are faced with. */
const bay = (kit: MeshKit, f: Side, a: number, b: number, count: number, top: number, band: string) => {
  kit.material = 'white';
  for (const [u, v] of [[a, a + .32], [b - .32, b]]) f.block(u, v, L1 - .3, top + .25, 0, .42);
  f.block(a + .32, b - .32, red(count) + 2.52, top + .25, 0, .42);
  kit.material = band;
  for (let i = 1; i <= count; i++) f.block(a + .32, b - .32, red(i) - .42, red(i) + .03, 0, .4);
};
/** The band of tiles over the ground storey and the piers under it. */
const plinth = (kit: MeshKit, f: Side, a: number, b: number, piers: readonly number[], tiles: string, foot = BASE - .4) => {
  kit.material = tiles;
  f.block(a, b, L1 - .85, L1 - .05, 0, .12);
  for (const u of piers) f.block(Math.max(a, u - .2), Math.min(b, u + .2), foot, L1 - .85, 0, .12);
};
const rim = (kit: MeshKit, f: Side, a: number, b: number, top: number, material: string) => { kit.material = material; f.slab(a, b, top - .3, top + .32, -.16, .05); };
/** White metal doors with a row of upright lights. */
const gate = (u: number, half: number): Hole => d(u, half, 2.05, { glazed: true, colour: 'limeGrey' });
/** The side to the yard, half a storey lower: garages, a strip of lights over them, the first floor on it. */
const garages = (kit: MeshKit, f: Side, doors: readonly (readonly [number, number])[], colour: string) => {
  for (const [u, half] of doors) {
    kit.material = colour; f.block(u - half, u + half, 20.35, 23.05, 0, .04);
    kit.material = 'dark'; for (let y = 20.7; y < 23; y += .42) f.block(u - half, u + half, y, y + .025, .04, .046);
  }
};
const highStrip = (u: number, half: number) => pane(u, half, 1.55, 2.25, 3);
/** The closed bay of the yard with one wide light to a storey. */
const box = (kit: MeshKit, f: Side, a: number, b: number, count: number, top: number) => {
  kit.material = 'white';
  for (let i = 2; i <= count + 1; i++) {
    const low = i === 2 ? red(2) - .25 : red(i - 1) + 2.18, high = i > count ? top + .1 : red(i) + .87;
    f.block(a, b, low, high, 0, .55);
    if (i <= count) for (const [u, v] of [[a, a + .32], [b - .32, b]]) f.block(u, v, high, red(i) + 2.18, 0, .55);
  }
};

// —— the olive blocks
/** A balcony that swells out of the wall in a curve at `a` and stops square at `b`. */
const swell = (kit: MeshKit, f: Side, a: number, b: number, y: number, deep: number, detail: number, full = false) => {
  const way = Math.sign(b - a), bend = Math.min(1.5, Math.abs(b - a) * .45);
  const arc = (out: number): Pt[] => times(7, k => { const t = Math.PI / 2 * k / 6; return f.point(a + way * bend * (1 - Math.cos(t)), Math.max(.01, (deep - out) * Math.sin(t))) as Pt; });
  const line = [...arc(0), f.point(b, deep) as Pt], back = line.map((_, k): Pt => f.point(k < 7 ? a + way * bend * (1 - Math.cos(Math.PI / 2 * k / 6)) : b, 0) as Pt), inner = [...arc(.1), f.point(b, deep - .1) as Pt];
  const lay = (p: Pt[], q: Pt[], y0: number, y1: number) => way > 0 ? strip(kit, p, q, y0, y1) : strip(kit, [...p].reverse(), [...q].reverse(), y0, y1);
  kit.material = 'ochreOlive';
  lay(back, line, y - .2, y + .02);
  if (full) { lay(back, line, y + .02, y + .9); return; }
  lay(inner.slice(0, 7), line.slice(0, 7), y + .02, y + 1.05);
  lay(inner.slice(6), line.slice(6), y + .02, y + .45);
  const [u0, u1] = [a + way * bend, b].sort((p, q) => p - q), end: Pt = way > 0 ? [b - .1, b] : [b, b + .1];
  f.block(end[0], end[1], y + .02, y + .45, 0, deep - .1);
  if (detail) return;
  kit.material = 'ironGreen';
  for (const h of [.58, .74, .9, 1.04]) { f.slab(u0, u1, y + h - .035, y + h, deep - .07, deep - .03); f.block(end[0] + .03, end[1] - .03, y + h - .035, y + h, 0, deep - .07); }
  for (const u of [u0 + .05, (u0 + u1) / 2, u1 - .05]) f.slab(u - .025, u + .025, y + .45, y + 1.04, deep - .07, deep - .03);
};
/** `flip`: the block across the street is the mirror image. */
const oliveBlock = (flip: boolean, gable: number): Front => {
  const l = 14.3, at = (u: number) => flip ? l - u : u;
  const sorted = (rows: Record<number, Hole[][]>) => Object.fromEntries(Object.entries(rows).map(([k, floors]) => [k, floors.map(row => [...row].sort((p, q) => p.u - q.u))]));
  return { floors: [L1 - BASE, 2.95, 2.95, 2.95, 2.95, 39.8 - olive(5)],
    rows: sorted({
      // The corner of the ground storey is an open passage.
      0: [[{ u: at(1.75), half: 1.35, y0: .04, y1: 2.5, pane: 'loggia', own: true, colour: 'white' }, d(at(7.2), 1.2, 2.3, { glazed: true, colour: 'dark' }), w(at(12), 1.35, .06, 2.4, { pane: 'shop' })],
        ...times(5, i => [french(at(2.2), .95), i % 3 === 2 ? roll(at(5.6), 1.15, .95, 2.1, .9) : pane(at(5.6), 1.15, .95, 2.1, 3), i % 4 === 3 ? roll(at(8.7), 1.15, .95, 2.1, .9) : pane(at(8.7), 1.15, .95, 2.1, 3), french(at(12.1), .95)])],
      2: [none, ...times(5, () => [1.9, 4.6, 8.9, 11.6].map(u => roll(at(u), .7, .06, 2.2, .55)))],
      [gable]: [none, ...times(5, () => [pane(gable === 1 ? 10 : 1.9, .32, 1.2, 2, 1)])],
    }),
    look: { wall: 'white', band: 'limeGrey', wide: .06, frame: 'timber' },
    draw: ({ kit, side, detail }) => {
      const street = side(0), yard = side(2), end = side(gable);
      for (let i = 1; i <= 6; i++) for (const [f, runs, deep] of [[street, [[.12, 3.95], [14.18, 10.35]], .85], [yard, [[.35, 6.3], [7.5, 13.4]], 1.25]] as const)
        for (const [a, b] of runs) swell(kit, f, f === street ? a : at(a), f === street ? b : at(b), i === 6 ? 38.9 : olive(i), deep, detail, i === 6);
      kit.material = 'ochreOlive'; street.block(3.95, 10.35, 38.9, 39.95, 0, .12);
      kit.material = 'limeTan';
      const [a, b] = gable === 1 ? [.6, 9] : [end.l - 9, end.l - .6];
      end.block(a, b, L1 - .6, 39.9, 0, .03);
      kit.material = 'doorGreen';
      for (const u of [2.2, 6, 9.8]) yard.block(at(u) - 1.2, at(u) + 1.2, 20.35, 23.1, 0, .04);
    } };
};

// —— the newer blocks
/** A slab with a parapet of glass or of level bars. */
const ledge = (kit: MeshKit, f: Side, a: number, b: number, y: number, deep: number, detail: number, bars = false) => {
  kit.material = 'white'; f.block(a, b, y - .24, y, 0, deep);
  if (!bars) { kit.material = 'glassFrost'; f.slab(a + .04, b - .04, y + .08, y + .95, deep - .07, deep - .04); for (const u of [a + .04, b - .07]) f.block(u, u + .03, y + .08, y + .95, 0, deep - .07); }
  kit.material = 'iron';
  for (const h of bars ? (detail ? [1] : [.2, .36, .52, .68, .84, 1]) : [.98]) { f.slab(a, b, y + h - .035, y + h, deep - .08, deep - .03); for (const u of [a, b - .04]) f.block(u, u + .04, y + h - .035, y + h, 0, deep - .08); }
  const n = Math.max(1, Math.round((b - a) / 1.9));
  for (let k = 0; k <= n; k++) { const u = a + .025 + (b - a - .05) * k / n; f.slab(u - .025, u + .025, y, y + 1, deep - .08, deep - .03); }
};

/** Which loggias of the two bays are closed with glass, from the bottom up. */
const shut = { a: [1, 0, 1, 1, 0, 0], b: [0, 0, 1, 0, 1, 0] };
const terracotta = 'brick', oxide = 'brickRed';

const fronts = new Map<number, Front>([
  [1059762892, oliveBlock(false, 3)],
  [844096071, oliveBlock(true, 1)],
  // 1662. Six storeys of loggias in two bays, columns of windows with red tiles, a red ground storey of shops.
  [1516581047, { floors: [L1 - BASE, ...times(5, () => 2.93), 42.1 - red(6)],
    rows: {
      0: [[gate(1.8, 1.05), gate(5.45, 1.3), gate(8.3, .8), d(11.1, 1.2, 2.2, { glazed: true, colour: 'dark' }), gate(14, .85), gate(16.9, 1.2)],
        ...times(6, i => [light(1.75, .55, i), shut.a[i] ? w(5.45, 1.45, 1, 2.45, { grid: [4, 1] }) : open(5.45, 1.45), light(8.25, .45, i), shut.b[i] ? w(11.1, 1.45, 1, 2.45, { grid: [4, 1] }) : open(11.1, 1.45), light(13.9, .45, i), light(16.5, .55, i)])],
      2: [none, [highStrip(1.6, .95), highStrip(4.2, .8), highStrip(7, 1.2), pane(9.4, .25, .9, 1.7, 1), pane(10.6, .25, .9, 1.7, 1), highStrip(13, 1.2), highStrip(16.7, 1.1)],
        ...times(5, i => [light(1.6, .5, i), light(4.2, .5, i), pane(7, 1.3, .95, 2.1, 3), pane(9.4, .25, .9, 1.7, 1), pane(10.6, .25, .9, 1.7, 1), pane(13, 1.3, .95, 2.1, 3), light(16.7, .5, i)])],
    },
    look: { wall: 'white', band: 'limeGrey', wide: .05, loggiaRails: true, railFinish: 'timber' },
    draw: ({ kit, side }) => {
      const f = side(0), y = side(2), top = 42.4;
      for (const [u, half] of [[1.75, .6], [8.25, .5], [13.9, .5], [16.5, .6]]) column(kit, f, u, half, 6, top, oxide);
      for (const [a, b] of [[3.65, 7.25], [9.3, 12.9]]) bay(kit, f, a, b, 6, top, 'white');
      plinth(kit, f, 0, f.l, [.2, 3.4, 7.2, 9.4, 12.8, 15.2, 18.9], oxide);
      rim(kit, f, 0, f.l, top, oxide); rim(kit, y, 0, y.l, top, oxide);
      for (const u of [.17, 15.1, 18.9]) pier(kit, f, u, L1 - .1, top, oxide);
      for (const u of [.17, 2.9, 5.5, 8.6, 11.4, 14.6, 18.9]) pier(kit, y, u, 20.3, u > 5 && u < 14 ? red(2) - .25 : top, oxide);
      for (const u of [1.6, 4.2, 16.7]) { kit.material = oxide; for (let i = 2; i <= 6; i++) y.block(u - .5, u + .5, red(i) - .7, red(i) + .88, 0, .03); }
      box(kit, y, 5.5, 8.6, 6, top); box(kit, y, 11.4, 14.6, 6, top);
      garages(kit, y, [[1.55, 1.1], [4.2, 1.05], [7.05, 1.25], [13, 1.25], [16.75, 1.6]], 'doorRed');
    } }],
  // 1230. The end of the same block: seven storeys to the street, five along Rua Dona Mor Dias.
  [428491815, { parts: true, floors: [L1 - BASE, ...times(5, () => 2.93), 42.1 - red(6)],
    rows: {
      0: [[gate(2.2, 1.2), gate(5.2, .9), gate(8.3, 1.2)], ...times(6, i => [i === 1 || i === 4 ? w(2.3, 1.45, 1, 2.45, { grid: [4, 1] }) : open(2.3, 1.45), light(5, .5, i), light(7.9, .55, i)])],
      1: [none, ...times(6, i => [light(1.1, .5, i)])],
      2: [[d(2.6, .8, 2.2, { glazed: true, colour: 'dark' })], ...times(4, i => [light(1, .5, i)])],
      3: [[gate(1.4, .9), gate(4.4, 1.3), gate(7.3, .8), gate(10.2, 1.3), gate(13, .8), gate(15.7, .9)], ...times(4, i => [light(1.4, .5, i), open(4.4, 1.45), light(7.3, .5, i), open(10.2, 1.45), light(13, .5, i), light(15.7, .5, i)])],
      5: [none, [highStrip(1.5, .95), highStrip(4.2, .95), highStrip(7.7, 1.2)], ...times(3, i => [light(1.5, .5, i), light(4.2, .5, i), pane(7.7, 1.2, .95, 2.1, 3)])],
      6: [none, ...times(6, () => [pane(1.7, .3, 1, 1.9, 1)])],
    },
    look: { wall: 'white', band: 'limeGrey', wide: .05, loggiaRails: true, railFinish: 'wine' },
    draw: ({ kit, side }) => {
      const f = side(0), s = side(1), t = side(2), g = side(3), y = side(5), top = 42.35, low = 36.45;
      for (const [w1, u, half, n, h] of [[f, 5, .55, 6, top], [f, 7.9, .6, 6, top], [s, 1.1, .55, 6, top], [t, 1, .55, 4, low], [g, 1.4, .55, 4, low], [g, 7.3, .55, 4, low], [g, 13, .55, 4, low], [g, 15.7, .55, 4, low]] as const) column(kit, w1, u, half, n, h, oxide);
      bay(kit, f, .5, 4.1, 6, top, 'white'); bay(kit, g, 2.6, 6.2, 4, low, 'white'); bay(kit, g, 8.4, 12, 4, low, 'white');
      plinth(kit, f, 0, f.l, [.2, 3.9, 6.6, 10.2], oxide); plinth(kit, g, 0, g.l, [.2, 2.9, 6.1, 8.5, 11.9, 14.3, 17.2], oxide);
      for (const u of [.17, 6.5, 10.2]) pier(kit, f, u, L1 - .1, top, oxide);
      pier(kit, s, .17, BASE - .3, top, oxide); pier(kit, g, .17, L1 - .1, low, oxide); pier(kit, g, 14.3, L1 - .1, low, oxide);
      rim(kit, f, 0, f.l, top, oxide); rim(kit, s, 0, s.l, top, oxide); for (const v of [t, g, y]) rim(kit, v, 0, v.l, low, oxide);
      for (const u of [.17, 2.9, 5.7]) pier(kit, y, u, 20.3, low, oxide);
      for (const u of [1.5, 4.2]) { kit.material = oxide; for (let i = 2; i <= 4; i++) y.block(u - .5, u + .5, red(i) - .7, red(i) + .88, 0, .03); }
      box(kit, y, 6.1, 9.6, 4, low);
      garages(kit, y, [[1.5, 1.15], [4.3, 1.15], [7.7, 1.4]], 'limeAsh');
    } }],
  // 1691. White with deep fins, bays of dark rails, red tiles on the ground storey and by the southern neighbour.
  [1650428657, { floors: [L1 - BASE, ...times(5, () => 2.93), 41.95 - red(6)],
    rows: {
      0: [[gate(1.6, 1.1), gate(5, 1.3), d(8.2, 1, 2.2, { glazed: true, colour: 'dark' }), gate(11.2, 1.3), d(14.6, .5, 2.15, { colour: 'slate' }), w(16.6, 1.1, .85, 2.15, { grid: [2, 1] })],
        ...times(6, i => [light(1.8, .55, i), i % 2 ? open(5, 1.45) : w(5, 1.45, 1, 2.45, { grid: [4, 1] }), light(8.2, .5, i), i === 0 || i > 3 ? open(11.6, 1.45) : w(11.6, 1.45, 1, 2.45, { grid: [4, 1] }), light(15, .6, i)])],
      2: [none, [highStrip(2, 1.1), highStrip(5.6, 1.2), highStrip(12.8, 1.2), highStrip(16.6, 1.1)], ...times(5, i => [light(2, .5, i), pane(5.6, 1.3, .95, 2.1, 3), pane(8.4, .25, .9, 1.7, 1), pane(10, .25, .9, 1.7, 1), pane(12.8, 1.3, .95, 2.1, 3), light(16.6, .5, i)])],
    },
    look: { wall: 'white', band: 'limeGrey', wide: .05, loggiaRails: true, railFinish: 'wine' },
    draw: ({ kit, side }) => {
      const f = side(0), y = side(2), top = 42.25;
      for (const [u, half] of [[1.8, .6], [8.2, .55], [15, .65]]) column(kit, f, u, half, 6, top, oxide);
      for (const [a, b] of [[3.2, 6.8], [9.8, 13.4]]) bay(kit, f, a, b, 6, top, 'white');
      plinth(kit, f, 0, f.l, [.2, 3.2, 6.8, 9.6, 13.3, 18.4], oxide);
      for (const u of [.17, 18.4]) pier(kit, f, u, L1 - .1, top, oxide);
      rim(kit, f, 0, f.l, top, 'white'); rim(kit, y, 0, y.l, top, oxide);
      for (const u of [.17, 3.7, 14.8, 18.4]) pier(kit, y, u, 20, top, oxide);
      box(kit, y, 4, 7.2, 6, top); box(kit, y, 11.2, 14.4, 6, top);
      garages(kit, y, [[2, 1.4], [5.6, 1.4], [12.8, 1.4], [16.6, 1.4]], 'doorRed');
    } }],
  // 1033. A porch with a terrace on the corner, fins and parapets of terracotta tiles on both streets.
  [851379053, { parts: true, floors: [L1 - BASE, ...times(5, () => 2.93), 41.7 - red(6)],
    rows: {
      0: [[{ u: 2.2, half: 1.75, y0: .04, y1: 1.75, pane: 'loggia', own: true, colour: 'white' }, d(5.7, .95, 2, { blind: true, colour: 'dark' }), d(8.1, .9, 2, { blind: true, colour: 'dark' }), gate(10.9, 1.2), d(13.9, .9, 2.1, { glazed: true, colour: 'dark' })],
        ...times(6, i => [light(5.6, .5, i), light(8, .5, i), i === 0 || i === 3 || i > 3 ? open(10.9, 1.4) : w(10.9, 1.4, 1, 2.45, { grid: [4, 1] }), light(13.7, .5, i)])],
      2: [none, ...times(6, () => [pane(1.6, .5, .95, 2.1)])],
      3: [none, ...times(4, i => [light(1.8, .5, i), light(4.3, .5, i), pane(6.9, .9, .95, 2.1, 3)])],
      5: [[gate(1.5, .9), d(4.3, .9, 2, { glazed: true, colour: 'limeGrey' }), gate(7.2, 1.2), d(9.8, .9, 2.1, { glazed: true, colour: 'limeGrey' }), d(12.8, 1.3, 2.05, { blind: true, colour: 'limeGrey' }), gate(15.8, 1.2), { u: 20, half: 1.6, y0: .04, y1: 1.75, pane: 'loggia', own: true, colour: 'white' }],
        ...times(4, i => [light(1.5, .5, i), i % 2 ? open(5.6, 1.4) : w(5.6, 1.4, 1, 2.45, { grid: [4, 1] }), light(9.4, .5, i), i ? open(12.7, 1.4) : w(12.7, 1.4, 1, 2.45, { grid: [2, 1] }), light(15.7, .55, i)])],
    },
    look: { wall: 'white', band: 'limeGrey', wide: .05, loggiaRails: true, railFinish: 'iron' },
    draw: ({ kit, side }) => {
      const f = side(0), s = side(5), top = 42, low = 36.15;
      for (const [u, half] of [[5.6, .55], [8, .55], [13.7, .55]]) column(kit, f, u, half, 6, top, terracotta);
      for (const [u, half] of [[1.5, .55], [9.4, .55], [15.7, .6]]) column(kit, s, u, half, 4, low, terracotta);
      bay(kit, f, 9.1, 12.7, 6, top, terracotta); bay(kit, s, 3.8, 7.4, 4, low, terracotta); bay(kit, s, 10.9, 14.5, 4, low, terracotta);
      for (const w1 of [f, s]) { kit.material = terracotta; w1.block(0, w1.l, L1 - .95, L1 - .02, 0, .14); }
      kit.material = 'white';
      for (const u of [4.55, 6.9, 15.4]) f.block(u - .17, u + .17, BASE - .3, top + .3, 0, .3);
      for (const u of [.2, 8.3, 17.2]) s.block(u - .17, u + .17, BASE - .3, low + .3, 0, .3);
      f.slab(0, 4.3, L1 - .02, L1 + .3, -.16, .14); s.slab(17.5, s.l, L1 - .02, L1 + .3, -.16, .14);
      rim(kit, f, 4.4, f.l, top, terracotta); rim(kit, s, 0, 17.3, low, terracotta);
      garages(kit, side(3), [[1.7, 1.1], [4.3, 1.1], [6.9, 1.1]], 'limeAsh');
    } }],
  // 1071, nº 28 at the other corner of Rua das Parreiras: white, long balconies of glass on three sides, a grey frame round the door.
  [1170073226, { floors: [3.6, 3.1, 3.1, 3.2, 3.38],
    rows: {
      0: [none, ...times(4, () => [french(3.2, 1.2), french(7.2, 1.2)])],
      1: [[pane(3.2, 1.35, 1.2, 2.6), pane(6.6, .75, 1.2, 2.6), d(9.6, .9, 2.4, { glazed: true, colour: 'dark' }), pane(14.6, 2, 1.2, 2.6, 4)],
        ...times(4, i => [french(3.4, 1.4), french(6.6, .7), i % 2 ? french(13.4, 1.8) : roll(13.4, 1.8, .06, 2.25, .9), french(18.2, 1.1)])],
      2: [[pane(8.5, 1.4, 1.1, 2.6, 3), pane(11.6, .8, 1.1, 2.6)], ...times(4, () => [pane(3, .8), french(8.2, 1.2), french(11.2, 1)])],
    },
    look: { wall: 'white', band: 'white', wide: .04, frame: 'iron' },
    draw: ({ kit, side, y, detail }) => {
      const e = side(1), floors = [3.6, 6.7, 9.8, 13];
      for (const at of floors) { ledge(kit, side(0), 1.4, 9.6, y + at, 1.2, detail); ledge(kit, e, 1.2, 7.9, y + at, 1.2, detail); ledge(kit, e, 10.9, 20.2, y + at, 1.2, detail); ledge(kit, side(2), 6.4, 13, y + at, 1.3, detail); }
      kit.material = 'white'; e.block(7.9, 10.9, y + 3.36, y + 16.4, 0, 1.2); for (const [a, b] of [[1, 1.2], [20.2, 20.4]]) e.block(a, b, y + 3.36, y + 16.4, 0, 1.2);
      e.block(1, 20.4, y + 16, y + 16.4, 0, 1.2);
      kit.material = 'concrete'; e.block(8.3, 10.9, y + 2.65, y + 2.95, 0, 1); e.block(8.3, 8.55, y - .2, y + 2.65, 0, 1); e.block(10.65, 10.9, y - .2, y + 2.65, 0, 1);
      kit.material = 'limeAsh'; e.block(0, 8.2, y - .5, y + 1, 0, .08); e.block(11, e.l, y - .5, y + 1, 0, .08);
    } }],
  // 768, nº 6–8 of Rua Fernando Duarte Brito: red-brown panels behind long balconies, a stair tower with a shaft of slats, a sheet of grey metal to the north.
  [1311124764, { parts: 'front', floors: [3.7, 3.02, 3.02, 3.06],
    rows: {
      0: [none, none, none, none],
      2: [[w(2.4, 1.5, .06, 2.7, { pane: 'shop' }), w(6.2, 1.5, .06, 2.7, { pane: 'shop' })], ...times(3, i => [2, 4.4, 6.8].map(u => roll(u, .8, .06, 2.2, i ? .95 : .75)))],
      3: [[w(3, 1.6, .06, 2.7, { pane: 'shop' })], ...times(3, i => i < 2 ? [pane(7.4, .8, .8, 1.5, 1)] : [])],
      4: [[2.4, 6, 9.6, 15.5, 19.1, 22.7, 26.3].map(u => w(u, 1.3, .06, 2.6, { pane: 'shop' })), ...times(3, () => [2, 5, 8, 11, 17, 20, 23, 26.5].map(u => french(u, .85)))],
      6: [[w(4.9, 3.6, .06, 2.7, { pane: 'shop' }), w(12.4, 2.1, .06, 2.7, { pane: 'shop' })], ...times(3, () => [french(2.4, .9), french(4.6, .5), french(8, 1), french(11.6, .6), french(14, .8)])],
    },
    look: { wall: 'white', band: 'panelBrown', wide: .03, frame: 'limeGrey' },
    draw: ({ kit, side, y, detail }) => {
      const tower = side(0), n = side(2), north = side(3), west = side(4), s = side(6), top = 34.1;
      const back = (f: Side, a: number, b: number, spans: readonly (readonly [number, number])[], heads = 2.25) => {
        kit.material = 'panelBrown';
        for (const at of [3.7, 6.72, 9.74]) {
          const edges = [a, ...spans.flatMap(([u, half]) => [u - half - .03, u + half + .03]), b];
          for (let k = 0; k < edges.length; k += 2) f.block(edges[k], edges[k + 1], y + at, y + at + 2.78, 0, .03);
          f.block(a, b, y + at + heads, y + at + 2.78, 0, .035);
        }
      };
      back(n, .15, 8.1, [[2, .8], [4.4, .8], [6.8, .8]], 2.2); back(s, .3, 15.8, [[2.4, .9], [4.6, .5], [8, 1], [11.6, .6], [14, .8]]); back(west, .3, 28.6, [2, 5, 8, 11, 17, 20, 23, 26.5].map(u => [u, .85] as const));
      for (const [f, a, b, deep] of [[n, 0, 8.3, 1.1], [s, 0, 15.9, 1.1], [west, .2, 28.8, 1.2]] as const) {
        for (const at of [3.7, 6.72, 9.74]) ledge(kit, f, a, b, y + at, deep, detail, true);
        kit.material = 'white'; f.block(a, b, top - .28, top + .12, 0, deep);
        for (const u of [a, b - .18]) f.block(u, u + .18, y + 3.46, top - .28, 0, deep - .12);
      }
      kit.material = 'white'; for (const u of [.3, 8]) n.block(u - .18, u + .18, y - .5, y + 3.46, .7, 1.05);
      for (const u of [.4, 4.2, 7.8, 11.4, 13.7, 17.3, 20.9, 24.5, 28.4]) west.block(u - .16, u + .16, y - 1, y + 3.46, .8, 1.12);
      kit.material = 'limeCream'; west.block(.1, 28.9, y - 1.2, y - .05, 0, 1.15);
      kit.material = 'dark'; tower.block(2.35, 4.35, y - .1, 34.4, 0, .03);
      kit.material = 'lead'; for (let h = y; h < 34.3; h += detail ? .8 : .2) tower.block(2.35, 4.35, h, h + (detail ? .5 : .09), .03, .09);
      tower.block(3.32, 3.38, y, 34.4, .03, .11);
      kit.material = 'lead';
      for (const [y0, y1] of [[y + 3.5, y + 4.48], [y + 5.22, y + 7.5], [y + 8.24, 34.45]]) north.block(0, 11.9, y0, y1, 0, .3);
      for (const [y0, y1] of [[y + 4.48, y + 5.22], [y + 7.5, y + 8.24]]) { north.block(0, 6.58, y0, y1, 0, .3); north.block(8.22, 11.9, y0, y1, 0, .3); }
    } }],
  // 3630. The shop of the filling station: a white box, glass to the pumps. Its signs are left out.
  [588937357, { floors: [4.3],
    rows: { 0: [none], 1: [[d(8.5, .6, 2.1, { blind: true, colour: 'limeGrey' })]], 2: [none], 3: [[2, 4.4, 6.8, 9.2].map(u => w(u, 1.05, .06, 2.7, { pane: 'shop' }))] },
    look: { wall: 'white', band: 'limeGrey', wide: .05, frame: 'limeGrey' },
    draw: ({ kit, side, y }) => {
      for (const k of [0, 1, 2]) { const f = side(k); kit.material = 'limeAsh'; for (let u = 1.6; u < f.l - .3; u += 1.6) f.block(u - .015, u + .015, y + .3, 25.9, 0, .012); f.block(0, f.l, y - .4, y + .3, 0, .05); }
      const n = side(3); kit.material = 'limeGrey'; n.block(0, n.l, y + 3, y + 3.45, 0, 1.4);
    } }],
  // 1823. A long low pavilion of pale boards with glass in the middle.
  [349473663, { floors: [3.85],
    rows: { 0: [none], 1: [none], 2: [none], 3: [[pane(2.9, .65, 2.05, 2.6, 1), d(4.6, .75, 2, { blind: true, colour: 'limeAsh' }), pane(4.6, .75, 2.05, 2.6, 2), pane(6.6, 1.05, 2.05, 2.6, 2), w(10.4, .85, .7, 2.6, { grid: [1, 2] }), w(12.6, 1.2, .7, 2.6, { grid: [2, 2] }), w(15, .85, .7, 2.6, { grid: [1, 2] }), d(16.5, .5, 2.6, { glazed: true, colour: 'limeGrey' }), pane(18.6, .7, 1, 2.3)]] },
    look: { wall: 'limeCream', band: 'white', wide: .06 },
    draw: ({ kit, side, y, detail }) => {
      const f = side(3); kit.material = 'white'; f.block(0, f.l, y + 2.95, y + 3.9, 0, .1);
      if (!detail) { kit.material = 'limeWarm'; for (const k of [0, 2]) { const g = side(k); for (let h = .3; h < 3.7; h += .3) g.block(0, g.l, y + h, y + h + .02, 0, .012); } }
    } }],
  // 7601. Not seen from the street: a hut of the mains by its size.
  [1354714735, { floors: [3], rows: { 0: [none], 1: [[d(2.5, .7, 2.1, { blind: true, colour: 'limeGrey' })]], 2: [none], 3: [none] }, look: { wall: 'limeCream', band: 'limeGrey', wide: .05 } }],
  // 8099. A shed of brick behind the garden wall.
  [1660303282, { floors: [5.1], rows: { 0: [none], 1: [none], 2: [none], 3: [[w(2, .45, 2.7, 3.9, { pane: 'dark' })]] }, look: { wall: 'limeRose', band: 'brick', wide: .1 },
    draw: ({ kit, side }) => { const f = side(3); kit.material = 'brick'; f.block(f.l - .35, f.l, 20, 25.2, 0, .03); } }],
]);

export const carrington524Seeds = [...fronts.keys()];
export const carrington524 = surveyed(fronts);
/** The street lies at 21.2–21.5 m, the yards at 20.5: the ground storey is counted from the street. */
const doors: Record<number, number> = { 1059762892: BASE, 844096071: BASE, 1516581047: BASE, 428491815: BASE, 1650428657: BASE, 851379053: BASE, 1170073226: 20.9, 1311124764: 21.3, 588937357: 21.7, 349473663: 21.75, 1354714735: 20.2, 1660303282: 20.2 };
export const carrington524House = (h: House): House => {
  if (h.front?.from !== 2026 || !h.front.profile?.fullDepth) return h;
  const own = withFloor(h, doors[h.seed]);
  // The wall of 1230 to the yard meets its neighbour only at the corner.
  return h.seed === 428491815 ? { ...own, open: [...own.open ?? [], 5] } : own;
};
