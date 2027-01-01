import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { House } from './city.ts';
import type { Hole } from './houses.ts';
import type { Front } from './castro479.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import { d, roll, w } from './flores483.ts';
import { surveyed, withFloor } from './montarroio506.ts';

// Rua Dona Mor Dias, the four blocks of flats, 2026 (ticket 519).
// Fronts off the Street View of June 2026, each frame laid flat on its wall; roofs in scripts/town/morDias519.mjs.
// The yards are not seen from the street: their bays come from the laser, their windows follow nº 1230 next door.
// See dossiers/today/rua-dona-mor-dias/README.md. Metres along a wall from its left end as seen from outside.

type Side = ReturnType<Parameters<NonNullable<Front['draw']>>[0]['side']>;
const none: Hole[] = [];
const times = <T>(n: number, row: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => row(i));
const BASE = 21.3, L1 = 24.05, STEP = 2.93, OUT = 1.2, TILES = 'brickRed';
const level = (i: number) => L1 + STEP * (i - 1);

const pane = (u: number, half: number, across = 2): Hole => w(u, half, .95, 2.15, { grid: [across, 1] });
/** One light in three has its roller blind down, as on the views. */
const light = (u: number, half: number, i: number): Hole => (i * 2 + Math.round(u)) % 3 ? pane(u, half) : roll(u, half, .95, 2.15, i % 2 ? .95 : .6);
const highStrip = (u: number, half: number): Hole => w(u, half, 1.55, 2.25, { grid: [3, 1] });
/** Metal doors with a row of upright lights over a solid foot. */
const gate = (u: number, half: number): Hole => d(u, half, 2.1, { glazed: true, colour: 'limeGrey' });
const shutter = (u: number, half: number): Hole => d(u, half, 2.1, { blind: true, colour: 'limeAsh' });
/** The way in, set back between the piers. */
const porch = (u: number): Hole => d(u, .8, 2.15, { glazed: true, colour: 'dark' });
/** The back wall of a loggia: two wide doors, their blinds at different heights. */
const back = (a: number, b: number, i: number): Hole[] => b - a < 5
  ? [roll((a + b) / 2, 1.05, .06, 2.15, [.4, .9, 1.6, .6][i % 4])]
  : [roll(a + 1.9, .95, .06, 2.15, [.9, .4, .7, .65][i % 4]), roll(b - 1.9, .95, .06, 2.15, [.5, .55, .4, .8][i % 4])];

/** A stack of loggias carried out over the pavement: white cheeks and parapets, rails of level tubes. `glazed`: storeys closed with glass. */
const bay = (kit: MeshKit, f: Side, a: number, b: number, count: number, top: number, rail: string, detail: number, glazed: readonly number[] = []) => {
  kit.material = 'white';
  for (const [u, v] of [[a, a + .25], [b - .25, b]]) f.block(u, v, L1 - .1, top, 0, OUT);
  for (let i = 1; i <= count + 1; i++) {
    const y = i > count ? top : level(i) + .12;
    if (i === 1) f.block(a + .25, b - .25, L1 - .1, y, 0, OUT);
    else { f.block(a + .25, b - .25, y - .3, y, 0, OUT - .12); f.block(a + .25, b - .25, level(i) - .6, y, OUT - .12, OUT); }
  }
  const l = a + .25, r = b - .25, posts = Math.max(2, Math.round((r - l) / 1.3));
  for (let i = 1; i <= count; i++) {
    const y = level(i) + .12;
    kit.material = rail;
    for (const h of detail > 1 ? [.9] : [.2, .42, .64, .92]) f.slab(l, r, y + h - .03, y + h + .03, OUT - .07, OUT - .01);
    if (detail < 2) for (let k = 0; k <= posts; k++) { const u = l + .15 + (r - l - .3) * k / posts; f.slab(u - .025, u + .025, y, y + .92, OUT - .1, OUT - .05); }
    if (!glazed.includes(i)) continue;
    const head = level(i + 1) - .6;
    kit.material = 'glass'; f.slab(l, r, y, head, OUT - .2, OUT - .17);
    kit.material = 'ironWhite';
    for (const h of [y + .95, head - .06]) f.slab(l, r, h, h + .06, OUT - .17, OUT - .13);
    if (detail < 2) { const n = Math.round((r - l) / .95); for (let k = 0; k <= n; k++) { const u = l + .03 + (r - l - .06) * k / n; f.slab(u - .03, u + .03, y, head, OUT - .17, OUT - .13); } }
  }
  // The band of tiles goes round the foot of the stack.
  kit.material = TILES; f.block(a - .02, b + .02, L1 - .72, L1 - .02, 0, OUT + .02);
};
/** Tiles between the lights of a column, up to the rim of the roof. */
const column = (kit: MeshKit, f: Side, u: number, half: number, count: number, top: number) => {
  kit.material = TILES;
  for (let i = 1; i <= count; i++) f.block(u - half, u + half, i === 1 ? L1 - .1 : level(i) - .74, level(i) + .88, 0, .03);
  f.block(u - half, u + half, level(count) + 2.2, top, 0, .03);
};
const pier = (kit: MeshKit, f: Side, u: number, y0: number, top: number, out = .2) => { kit.material = TILES; f.block(Math.max(0, u - .17), Math.min(f.l, u + .17), y0, top, 0, out); };
/** The band over the ground storey and the piers under it. `piers`: middle, half width and how far they come out. */
const ground = (kit: MeshKit, f: Side, a: number, b: number, piers: readonly (readonly [number, number, number?])[]) => {
  kit.material = TILES;
  f.block(a, b, L1 - .72, L1 - .02, 0, .1);
  for (const [u, half, out = .1] of piers) f.block(Math.max(0, u - half), Math.min(f.l, u + half), BASE - .6, L1 - .72, 0, out);
};
const rim = (kit: MeshKit, f: Side, a: number, b: number, top: number) => { kit.material = TILES; f.block(a, b, top - .75, top - .05, 0, .04); f.slab(a, b, top - .05, top + .25, -.16, .06); };
/** Closed bays of the yard from the second floor up, one wide light to a storey. */
const box = (kit: MeshKit, f: Side, a: number, b: number, count: number, top: number) => {
  kit.material = 'white';
  for (let i = 2; i <= count + 1; i++) {
    const low = i === 2 ? level(2) - .25 : level(i - 1) + 2.2, high = i > count ? top : level(i) + .9;
    f.block(a, b, low, high, 0, .7);
    if (i <= count) for (const [u, v] of [[a, a + .32], [b - .32, b]]) f.block(u, v, high, level(i) + 2.2, 0, .7);
  }
};

const HIGH = 36.35, LOW = 33.35;
/** The long block: three stacks of loggias, two columns of windows and a rib of tiles between each pair. The house east of it repeats the end. */
const long = (l: number, rail: string, ends: readonly [number, number], glazed: readonly (readonly number[])[], foot: readonly Hole[], yard: readonly (readonly [number, number])[]): Front => {
  const top = HIGH, mid = [8.75, 15.8] as const, cols = [3.8, 7.6, 16.9, 20.6], stacks = [[0, ends[0]], mid, [ends[1], l]] as const;
  return { floors: [L1 - BASE, STEP, STEP, STEP, top - level(4)],
    rows: {
      0: [[...foot], ...times(4, i => [...back(0, ends[0], i), light(cols[0], .42, i), light(cols[1], .42, i + 1), ...back(mid[0], mid[1], i), light(cols[2], .42, i), light(cols[3], .42, i + 2), ...back(ends[1], l, i + 1)])],
      2: [none, [2.4, 6, 19, 22.8].map(u => highStrip(u, 1.1)), ...times(3, i => [light(2.2, .5, i), light(5.2, .5, i + 1), pane((yard[0][0] + yard[0][1]) / 2, 1.05, 3), pane((yard[1][0] + yard[1][1]) / 2, 1.05, 3), light(19, .5, i), light(22.8, .5, i + 2)])],
    },
    look: { wall: 'white', band: 'limeGrey', wide: .05, seenDoors: 'pavement' },
    draw: ({ kit, side, detail }) => {
      const f = side(0), y = side(2);
      for (const u of cols) column(kit, f, u, .46, 4, top);
      stacks.forEach(([a, b], k) => bay(kit, f, a, b, 4, top + .1, rail, detail, glazed[k]));
      ground(kit, f, 0, l, [[2.9, .3, .9], [5.7, .25], [8.6, .3, .9], [12.3, .28, .9], [15.6, .3, .9], [18.9, .25], [21.8, .3, .9]]);
      for (const u of [5.7, 18.9]) pier(kit, f, u, L1 - .1, top + .25);
      rim(kit, f, 0, l, top); rim(kit, y, 0, y.l, top);
      for (const u of [2.2, 5.2, 19, 22.8]) { kit.material = TILES; for (let i = 2; i <= 4; i++) y.block(u - .5, u + .5, level(i) - .7, level(i) + .88, 0, .03); }
      for (const [a, b] of yard) box(kit, y, a, b, 4, top);
    } };
};

/** Ground before the school, m. */
const GROUND = 23.7;
/** The outline of the school: it has arms, so its middle does not tell the outside of a wall. */
const PLAN: readonly (readonly [number, number])[] = [[-487.4,1086.6],[-525.7,1101.1],[-521.1,1112.1],[-479.6,1095.7],[-472.8,1112.5],[-483.7,1117.1],[-477.3,1132.6],[-454.1,1123.5],[-460,1108.4],[-461.8,1108.9],[-468.2,1091.6],[-466.8,1091.1],[-471,1080.2],[-474.6,1081.5],[-475.5,1080.2],[-473.2,1079.3],[-474.6,1075.6],[-476.9,1076.5],[-481.4,1064.7],[-427.2,1043.2],[-431.3,1032.7],[-501.5,1060.1],[-497.4,1070.6],[-494.2,1069.2]];
/** Long walls of the school: outline side, length and, where a low range stands against it, the stretch free on the ground storey. */
const SCHOOL: readonly (readonly [number, number, number?, number?])[] = [[0, 41, 0, 32.5], [2, 44.6, 7, 44.6], [3, 18.1], [6, 24.9], [9, 18.4], [17, 12.7], [18, 58.3], [20, 75.4, 0, 57.5], [23, 18.7]];
/** Its gables: outline side, height at the corners and at the ridge. */
const GABLES: readonly (readonly [number, number, number])[] = [[1, 35.6, 38.5], [5, 35.8, 39.8], [7, 35.8, 39.8], [11, 35.6, 38.5], [19, 35.4, 38.5], [21, 35.4, 38.5]];
const bays = (l: number): number[] => { const n = Math.round(l / 3.75); return times(n, i => (i + .5) * l / n); };
/** One wall of a plot with arms, u from its left end as seen from outside. The outside is told by the way the outline runs, not by its middle. */
const wall = (kit: MeshKit, k: number) => {
  const ring = PLAN, a = ring[k], b = ring[(k + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const turn = Math.sign(ring.reduce((s, p, i) => { const q = ring[(i + 1) % ring.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0));
  const f = facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, turn * (b[1] - a[1]) / l, turn * (a[0] - b[0]) / l);
  return { l, n: f.at(0, 0, 1).sub(f.at(0, 0, 0)), at: (u: number, y: number, out: number) => f.at(u - l / 2, y, out), block: (u: number, v: number, y0: number, y1: number, d0: number, d1: number) => f.block(u - l / 2, v - l / 2, y0, y1, d0, d1) };
};

const fronts = new Map<number, Front>([
  // 1094. The middle of the eastern row, brown rails.
  [595073150, long(25.4, 'timber', [2.95, 21.55], [[], [], []],
    [gate(1.4, 1.15), shutter(4.3, 1.05), gate(7.1, 1), porch(9.9), gate(17.2, 1.15), w(20.35, 1.05, .5, 2.15, { pane: 'shop' }), gate(23.6, 1.2)], [[11, 13.4], [14.4, 17]])],
  // 1037. Its twin on the other side of the yard road, rails of dark red.
  [271769638, long(26, 'wine', [2.8, 21.8], [[2, 3], [1, 3, 4], [1]],
    [gate(1.4, 1.15), shutter(4.3, 1.15), gate(7.2, 1.15), porch(10.1), gate(13.95, 1.3), gate(17.35, 1.25), shutter(20.35, 1.2), gate(23.9, 1.3)], [[10.4, 13], [13.6, 16.4]])],
  // 1188. The east end: five storeys to the street, a wing of four along Rua Fernando Duarte de Brito.
  [2017308223, { parts: true, floors: [L1 - BASE, STEP, STEP, STEP, HIGH - level(4)],
    rows: {
      0: [[gate(2.2, .9), d(5.5, 1.1, 2.15, { glazed: true, colour: 'limeGrey' }), d(8.4, 1.05, 2.15, { glazed: true, colour: 'limeGrey' }), w(11.9, 1.15, .3, 2.15, { pane: 'shop' })],
        ...times(4, i => [light(1.4, .42, i), ...back(3.05, 7.4, i), light(8.15, .42, i + 1), ...back(9.9, 14.1, i + 1), light(15.05, .42, i)])],
      1: [none, ...times(4, i => [light(4.5, .4, i)])],
      2: [none, ...times(3, i => [light(2.5, .5, i + 1)])],
      3: [[gate(1.9, 1.15), gate(5.2, 1.15), gate(8.6, 1.15)], ...times(3, i => [light(2.3, .45, i), light(4.85, .45, i + 2), ...back(6.95, 10.7, i)])],
      5: [none, ...times(3, i => [light(1.7, .5, i)])],
      6: [none, [highStrip(5.4, 1.2)], ...times(3, i => [light(2, .5, i), pane(5.4, 1.2, 3), light(8.8, .5, i + 1)])],
    },
    look: { wall: 'white', band: 'limeGrey', wide: .05, seenDoors: 'pavement' },
    draw: ({ kit, side, detail }) => {
      const f = side(0), s = side(1), t = side(2), e = side(3), y = side(6);
      for (const u of [1.4, 8.15, 15.05]) column(kit, f, u, .46, 4, HIGH);
      column(kit, s, 4.5, .44, 4, HIGH); column(kit, t, 2.5, .54, 3, LOW); for (const u of [2.3, 4.85]) column(kit, e, u, .5, 3, LOW);
      bay(kit, f, 3.05, 7.4, 4, HIGH + .1, 'timber', detail, [4]); bay(kit, f, 9.9, 14.1, 4, HIGH + .1, 'timber', detail, [1, 3]); bay(kit, e, 6.95, e.l, 3, LOW + .1, 'timber', detail);
      ground(kit, f, 0, 13.6, [[.3, .3], [3.8, .45, .9], [7, .3, .9], [10.1, .3, .9], [13.4, .3, .9]]);
      ground(kit, e, 0, e.l, [[.35, .35], [3.5, .5], [6.9, .5], [10.1, .3, .9]]);
      pier(kit, f, 17.1, BASE - .3, HIGH + .25); pier(kit, e, .17, BASE - .3, LOW + .25);
      for (const v of [f, s, y]) rim(kit, v, 0, v.l, HIGH); for (const v of [t, e, side(5)]) rim(kit, v, 0, v.l, LOW);
    } }],
  // 1211. The west end, turned to the avenue with a wing of four storeys.
  [893984858, { parts: true, floors: [L1 - BASE, STEP, STEP, STEP, HIGH - level(4)],
    rows: {
      0: [[w(2.2, 1.3, .3, 2.15, { pane: 'shop' }), gate(5.2, 1.15), shutter(8.2, 1.2), gate(11.9, 1.35), gate(15.3, 1.3)],
        ...times(4, i => [light(8.2, .42, i), ...back(10, 13.75, i), light(14.75, .42, i + 1)])],
      2: [none, [highStrip(2.6, 1.1), highStrip(7.2, 1.2)], ...times(3, i => [light(2.6, .5, i), pane(7.2, 1.2, 3)])],
      5: [[gate(2.5, 1.3), gate(5.7, 1.2), shutter(8.9, 1.25)], ...times(3, i => [...back(.75, 4.1, i), light(6.05, .45, i), light(8.35, .45, i + 1)])],
      6: [none, ...times(3, i => [light(2.3, .45, i)])],
      7: [none, ...times(4, i => [light(.7, .4, i)])],
    },
    look: { wall: 'white', band: 'limeGrey', wide: .05, seenDoors: 'pavement' },
    draw: ({ kit, side, detail }) => {
      const f = side(0), y = side(2), g = side(5), t = side(6), s = side(7);
      for (const u of [8.2, 14.75]) column(kit, f, u, .46, 4, HIGH);
      for (const u of [6.05, 8.35]) column(kit, g, u, .5, 3, LOW); column(kit, t, 2.3, .5, 3, LOW); column(kit, s, .7, .44, 4, HIGH);
      bay(kit, f, 10, 13.75, 4, HIGH + .1, 'wine', detail, [4]); bay(kit, g, .75, 4.1, 3, LOW + .1, 'wine', detail, [1, 3]);
      ground(kit, f, 0, f.l, [[.3, .3], [3.8, .3], [6.7, .3], [10.1, .3, .9], [13.6, .3, .9], [17.1, .3]]);
      ground(kit, g, 0, g.l, [[.9, .25, .9], [4, .3, .9], [7.2, .3], [10.4, .3]]);
      pier(kit, f, 17.1, L1 - .1, HIGH + .25); pier(kit, f, .17, BASE - .3, HIGH + .25); for (const u of [7.2, 10.5]) pier(kit, g, u, L1 - .1, LOW + .25);
      for (const v of [f, y, side(3), s]) rim(kit, v, 0, v.l, HIGH); for (const v of [g, t]) rim(kit, v, 0, v.l, LOW);
    } }],
  // 65. The school behind the railings: three ranges of three storeys and the two arms between them, all under gables of tiles.
  [1749476578, { floors: [3.75, 3.8, 4.3],
    rows: { ...Object.fromEntries(times(PLAN.length, k => [k, [none, none, none]])), ...Object.fromEntries(SCHOOL.map(([k, l, from = 0, to = l]) => [k, times(3, i => bays(l).filter(u => i || (u > from && u < to)).map(u => w(u, l / bays(l).length / 2 - .3, [1.3, 1.4, 1.5][i], [3.25, 3.2, 3.45][i], { grid: [2, 2] })).concat(i || k !== 20 ? [] : [60.5, 63.7, 66.9, 70.1, 73.3].map(u => d(u, 1.2, 2.7, { glazed: true, colour: 'dark' }))))])) },
    look: { wall: 'white', band: 'white', wide: .04 },
    draw: ({ kit, detail }) => {
      for (const [k, l] of SCHOOL) {
        const f = wall(kit, k), n = bays(l).length;
        kit.material = 'ochre';
        for (const [a, b] of [[27.2, 27.75], [31, 31.6], [35.1, 35.6]]) f.block(0, l, a, b, 0, .12);
        for (let i = 0; i <= n; i++) f.block(Math.max(0, i * l / n - .17), Math.min(l, i * l / n + .17), GROUND, 35.6, 0, .14);
      }
      // The gables are white, edged with yellow along the slopes and the corners, with two bands across.
      for (const [k, foot, ridge] of GABLES) {
        const f = wall(kit, k), l = f.l;
        kit.material = 'ochre';
        for (const u of [0, l - .35]) f.block(u, u + .35, GROUND, foot, 0, .12);
        for (const y of [30.1, 34.1]) f.block(.35, l - .35, y, y + .4, 0, .1);
        if (detail < 2) for (const u of [0, l]) kit.beam(f.at(u, foot - .1, .06), f.at(l / 2, ridge - .25, .06), .4, .16, f.n);
      }
      // The roof over the way in, on posts.
      const f = wall(kit, 20);
      kit.material = 'white'; f.block(58.4, f.l, 27, 27.5, 0, 2.8);
      kit.material = 'concrete'; for (const u of [58.7, 63, 67.2, 71.4, 75]) f.block(u - .13, u + .13, GROUND - .4, 27, 2.4, 2.66);
    } }],
  // 807. The low range at the gate: blind walls of red brick under a flat roof.
  [2002511597, { floors: [3.6], rows: { 0: [[]], 2: [[]], 3: [[]], 4: [[]], 6: [[]] }, look: { wall: 'brick', band: 'brick', wide: .04 },
    draw: ({ kit, side }) => { kit.material = 'concrete'; for (const k of [0, 2, 3, 4, 6]) { const f = side(k); f.block(0, f.l, 27.05, 27.5, 0, .12); } } }],
  // 937. The long white range by the road, with a roof on posts before its north end.
  [1242830873, { floors: [3.6], rows: { 0: [[d(2.2, 1.2, 2.4, { glazed: true, colour: 'dark' }), d(12.2, .8, 2.4, { glazed: true, colour: 'dark' }), w(19, 1.6, 1.7, 2.2, { grid: [3, 1] })]], 1: [[]], 2: [[]], 3: [[]] }, look: { wall: 'white', band: 'white', wide: .04 },
    draw: ({ kit, side }) => {
      const f = side(0);
      kit.material = 'white'; f.block(0, 15.3, 27.05, 27.55, 0, 1.6); for (const u of [.2, 5.2, 10.2, 15.1]) f.block(u - .13, u + .13, GROUND - .3, 27.05, 1.3, 1.56);
    } }],
  // 5477. The covered way between the school and the low range.
  [1385201408, { floors: [3.15], rows: { 0: [[]], 2: [[]] }, look: { wall: 'white', band: 'white', wide: .04 } }],
  // 8303. The porter's lodge at the blue gate, under a wide grey slab.
  [1890918213, { floors: [3], rows: { 0: [[w(2.2, 1.5, .9, 2.5, { grid: [3, 1] }), d(5, .5, 2.4, { glazed: true, colour: 'dark' })]], 1: [[]], 2: [[]], 3: [[]] }, look: { wall: 'white', band: 'white', wide: .04 },
    draw: ({ kit, side }) => { const f = side(0); kit.material = 'concrete'; f.block(-3.2, f.l + .5, 25, 25.28, -1.2, 1.1); } }],
]);

export const morDias519Seeds = [...fronts.keys()];
export const morDias519 = surveyed(fronts);
const school = new Set([1749476578, 2002511597, 1242830873, 1385201408, 1890918213]);
/** The street lies at about 21.3 m, the yards a metre lower: the ground storey is counted from the street. */
export const morDias519House = (h: House): House => fronts.has(h.seed) && !school.has(h.seed) && h.front?.from === 2026 && h.front.profile?.fullDepth ? withFloor(h, BASE) : h;
