import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { House } from './city.ts';
import type { Hole } from './houses.ts';
import type { Front } from './castro479.ts';
import { d, roll, w } from './flores483.ts';
import { surveyed, withFloor } from './montarroio506.ts';
import { around } from './surveyKit.ts';

// Rua de Aveiro, 2026: the north row from the terrace nº 239 to nº 177 and the two towers at the top of the street.
// Fronts off the Street View of March 2022, January 2023, July and September 2026, storeys tied to the laser of 2024, roofs in scripts/town/aveiro546.mjs.
// See dossiers/today/rua-de-aveiro/README.md for what is seen and what is supposed.
// Metres along a wall from its left end as seen from outside, heights over the floor of the storey.

type Draw = NonNullable<Front['draw']>;
type Side = ReturnType<Parameters<Draw>[0]['side']>;
const none: Hole[] = [];
const times = <T>(n: number, row: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => row(i));
const pane = (u: number, half: number, y0 = .95, y1 = 2.1, across = 2, up = 1): Hole => w(u, half, y0, y1, { grid: [across, up] });
const shop = (u: number, half: number, y0: number, y1: number): Hole => w(u, half, y0, y1, { pane: 'shop' });
/** A leaf of slats or of metal that does not begin at the floor of the storey. */
const leaf = (u: number, half: number, y0: number, y1: number, colour: string, glazed = false): Hole => ({ ...d(u, half, y1, glazed ? { glazed: true, colour } : { blind: true, colour }), y0 });
/** Lights of the walls nobody has seen: evenly spaced, plain. */
const even = (l: number, n: number, y0 = .95, y1 = 2.1): Hole[] => times(n, i => pane(l * (i + .5) / n, .55, y0, y1));

/** A balcony with a solid parapet. */
const box = (kit: MeshKit, f: Side, a: number, b: number, y: number, out: number, high: number, material: string, from = 0) => {
  kit.material = material;
  f.block(a, b, y - .2, y, from, out);
  f.slab(a, b, y, y + high, out - .1, out);
  for (const [u, v] of [[a, a + .1], [b - .1, b]]) f.block(u, v, y, y + high, from, out - .1);
};
/** Upright bars under a handrail along the outer edge. */
const rail = (kit: MeshKit, f: Side, a: number, b: number, y: number, out: number, detail: number, material: string, high = 1) => {
  kit.material = material;
  f.slab(a, b, y + high - .06, y + high, out - .08, out - .02); f.slab(a, b, y + .08, y + .12, out - .07, out - .03);
  const step = detail ? 1.2 : .16, n = Math.max(1, Math.round((b - a) / step));
  for (let i = 0; i <= n; i++) { const u = a + .02 + (b - a - .04) * i / n; f.slab(u - .018, u + .018, y, y + high - .06, out - .07, out - .03); }
};
/** Steel lights over a whole opening, standing at `at` from the wall. */
const lights = (kit: MeshKit, f: Side, a: number, b: number, y0: number, y1: number, at: number, across: number, up: number, frame: string) => {
  kit.material = 'glass'; f.panel(a, b, y0, y1, at);
  kit.material = frame;
  for (let i = 0; i <= across; i++) { const u = a + (b - a) * i / across; f.block(Math.max(a, u - .03), Math.min(b, u + .03), y0, y1, at, at + .05); }
  for (let j = 0; j <= up; j++) { const y = y0 + (y1 - y0) * j / up; f.block(a, b, Math.max(y0, y - .03), Math.min(y1, y + .03), at, at + .05); }
};

// —— the towers
const RISE = 3.08;
/** Eleven storeys: glass between piers below, two long balconies, nine rows of short ones in three groups, blind bays with lights in their cheeks behind. */
const tower = (o: { base: number; first: number; top: number; wall: string; panel: string; spandrel: string }): Front => {
  const up = (i: number) => o.first + RISE * (i - 1), upper = <T>(row: (i: number) => T) => times(10, i => row(i + 1));
  const groups: readonly (readonly [number, number])[] = [[.3, 9.4], [9.9, 15], [18, 23.4]];
  const doors = (i: number) => [2.2, 6.6, 12.4, 16.5, 20.4].map((u, k) => k === 3 ? pane(u, .6, .9, 2.1) : (i * 3 + k) % 4 === 1 ? roll(u, k < 2 ? 1.4 : 1.3, .06, 2.2, .9) : w(u, k < 2 ? 1.4 : 1.3, .06, 2.2, { grid: [3, 1] }));
  const cheek = (u: number, half: number) => [none, ...upper(i => [i % 3 ? pane(u, half, .9, 2.1) : roll(u, half, .9, 2.1, .8)])];
  return { follow: true, floors: [o.first - o.base, ...times(9, () => RISE), o.top - up(10)],
    rows: {
      0: [[1.9, 5.1, 8.3, 11.5, 14.8, 18.2, 21.6].map((u, k) => k === 4 ? d(u, 1.3, 2.6, { glazed: true, colour: 'limeGrey' }) : shop(u, 1.35, .1, 2.6)), ...upper(doors)],
      1: [none, ...upper(() => none)],
      2: cheek(1.5, .55), 3: cheek(.9, .45), 4: [none, ...upper(() => none)], 5: cheek(.9, .45),
      6: [none, ...upper(() => [pane(1.1, .5, .9, 2.1), w(2.3, .5, .4, 2.5, { grid: [2, 3] }), pane(3.6, .5, .9, 2.1)])],
      7: cheek(.9, .45), 8: [none, ...upper(() => none)], 9: cheek(.9, .45), 10: cheek(1.4, .55), 11: [none, ...upper(() => none)],
    },
    look: { wall: o.wall, band: 'white', wide: .04, frame: 'white' },
    draw: ({ kit, side, detail }) => {
      const south = side(0), l = south.l;
      kit.material = 'limeTan';
      for (let k = 1; k < 12; k++) { const f = side(k); for (let i = 1; i <= 10; i++) f.block(0, f.l, up(i) - .42, up(i) + .2, 0, .04); if (k !== 4 && k !== 8) around(f, 0, f.l, o.top - .5, o.top - .1, .06, k === 6 ? [[2.3, .5, 0, up(10) + 2.5]] : []); }
      // Piers and the beam of the ground storey, the lights over the glass.
      for (const u of [.2, 3.5, 6.7, 9.9, 13.1, 16.5, 19.9, l - .25]) south.block(u - .2, u + .2, o.base - 1.5, o.first - .25, 0, .35);
      south.block(0, l, o.base + 2.65, o.base + 2.95, 0, .3);
      kit.material = 'glass'; south.panel(.4, l - .4, o.base + 2.95, o.first - .3, .04);
      // The first two run the whole length, the lower with a parapet, the upper behind a rail.
      box(kit, south, 0, l, up(1), 1.6, 1.05, 'white'); 
      kit.material = 'limeTan'; south.block(0, l, up(2) - .28, up(2), 0, 1.6); rail(kit, south, 0, l, up(2), 1.6, detail, 'ironWhite');
      for (let i = 3; i <= 10; i++) for (const [a, b] of groups) {
        const top = Math.min(b, l - .05); kit.material = 'white';
        south.block(a, top, up(i) - .2, up(i), 0, 1.5); south.slab(a, top - .9, up(i), up(i) + 1, 1.4, 1.5); south.block(a, a + .1, up(i), up(i) + 1, 0, 1.4);
        rail(kit, south, top - .9, top, up(i), 1.5, detail, 'ironWhite');
      }
      // The strip of lights between the groups, panels under its sills.
      kit.material = o.spandrel;
      for (let i = 1; i <= 10; i++) { south.block(15.4, 17.6, up(i) - .3, up(i) + .85, 0, .06); for (const k of [2, 10]) { const f = side(k), c = k === 2 ? 1.5 : 1.4; f.block(c - .55, c + .55, up(i) + .22, up(i) + .86, 0, .05); } }
      kit.material = o.panel;
      for (let i = 3; i <= 10; i++) for (const [a, b] of [[3.8, 5.0], [8.2, 10.9], [13.9, 15.2], [17.8, 19]]) south.block(a, b, up(i), up(i) + 2.7, 0, .04);
      // The shaft of the stairs: two white fins from the ground to over the eaves.
      const yard = side(6); kit.material = 'white';
      for (const u of [1.75, 2.9]) yard.block(u - .1, u + .1, o.first - 2, o.top + .9, 0, .75);
    } };
};

/** Orange plaster of the pair nº 223-227. */
const orange = 'plasterOrange';
const fronts = new Map<number, Front>([
  // 5155. A terrace of rough stone with a rail, no house.
  [853988216, { floors: [2.4], rows: Object.fromEntries(times(10, k => [k, [none]])), look: { wall: 'rubbleWarm', band: 'concrete', wide: .05 },
    draw: ({ kit, side, detail }) => { for (const k of [0, 1, 9]) { const f = side(k); rail(kit, f, .1, f.l - .1, 33.2, 0, detail, 'iron', .9); } } }],
  // 2288, nº 229-239. Yellow over a foot of pale stone, a lower strip of small lights under the eaves; the western half opens on a narrow terrace.
  [179317891, { floors: [3.75, 1.6],
    rows: { 0: [[leaf(1, .5, .9, 3, 'dark'), pane(1.95, .34, 1.65, 2.95, 1), pane(2.92, .34, 1.65, 2.95, 1), pane(3.87, .34, 1.65, 2.95, 1), leaf(5, .55, .1, 3, 'dark'), pane(6.2, .36, 1.65, 2.95, 1), pane(7.8, .38, 1.65, 2.95, 1),
        w(11.6, 1, .95, 3, { pane: 'shop' }), leaf(13.4, .35, .95, 3, 'dark'), pane(14.7, .3, 1.6, 2.95, 1), leaf(16.3, .5, .95, 3, 'dark')],
        [1.95, 2.92, 3.85, 7.8, 12.4, 13.5, 15.4].map(u => pane(u, .36, .45, 1.4, 1))],
      1: [none, [1.4, 3.4, 5.4].map(u => pane(u, .3, .5, 1.3, 1))], 2: [none, none], 3: [none, none] },
    look: { wall: 'yellow', band: 'yellow', wide: .03, frame: 'dark' },
    draw: ({ kit, side, y, detail }) => {
      const f = side(0); kit.material = 'limeAsh';
      f.block(1.5, 4.45, y - .8, y + 1.6, 0, .05); f.block(5.55, 8.7, y - 1, y + 1.6, 0, .05); f.block(.05, .5, y - .8, y + 1.6, 0, .05);
      kit.material = 'dark'; f.block(5.8, 6.6, y + .05, y + 1.35, .05, .08); f.block(3.4, 4.2, y + .1, y + .7, .05, .08);
      kit.material = 'limeGrey'; f.block(8.78, 8.9, y - .4, y + 5.2, 0, .12);
      kit.material = 'rubbleWarm'; f.block(9.6, 17.4, y - 4, y + .92, 0, 1.15);
      kit.material = 'concrete'; f.block(9.6, 17.4, y + .92, y + .97, 0, 1.2); for (const [i, u] of [9.35, 9.1, 8.85, 8.6].entries()) f.block(u - .15, u + .15, y - 1.5, y + .72 - i * .2, .15, 1.15);
      rail(kit, f, 9.6, 17.3, y + .97, 1.15, detail, 'iron', .95);
      kit.material = 'lead'; f.block(0, f.l, y + 5.22, y + 5.36, 0, .22);
    } }],
  // 2891, nº 225a-227. A foot of pale slabs, a storey of steel lights, two of windows with blinds, a shaft of stair lights over the door.
  [1787372007, { floors: [2.3, 2.8, 2.95, 2.9],
    rows: { 0: [[pane(13.4, .55, 1.15, 1.9, 2), pane(15.3, .55, 1.15, 1.9, 2)],
        [leaf(.65, .45, -.0, 2.5, 'iron', true), shop(1.85, .6, 0.02, 2.4), shop(4.7, 1.7, .02, 2.4), leaf(8.5, .55, 0, 2.5, 'door')],
        [pane(.75, .6, 1, 2.3), pane(5.2, .7, 1, 2.3), w(8.5, .62, .1, 2.6, { grid: [3, 3] }), roll(10.4, .62, 1, 2.35, .85), roll(13.2, .62, 1, 2.35, .8), roll(15.2, .62, 1, 2.35, .9)],
        [pane(.75, .6, 1, 2.3), pane(5.2, .7, 1, 2.3), w(8.5, .62, .1, 2.5, { grid: [3, 3] }), pane(10.4, .62, 1, 2.35), roll(13.2, .62, 1, 2.35, .45), roll(15.2, .62, 1, 2.35, .85)]],
      1: times(4, () => none), 2: [none, even(16.9, 5), even(16.9, 5), even(16.9, 5)], 3: times(4, () => none) },
    look: { wall: orange, band: 'limeAsh', wide: .07, frame: 'limeGrey' },
    draw: ({ kit, side, y }) => {
      const f = side(0), a = y + 2.3; kit.material = 'limeAsh';
      f.block(9.25, 12.8, y - 1.5, a, 0, .08); f.block(13.98, 14.72, y - 1.5, a, 0, .08); f.block(15.88, f.l, y - 1.5, a, 0, .08); f.block(12.8, 15.9, y - 1.5, y + 1.12, 0, .08); f.block(12.8, 15.9, y + 1.93, a, 0, .08);
      for (const [u0, u1] of [[9.6, 11.65], [12.05, 14.25], [14.6, 16.4]]) lights(kit, f, u0, u1, a + .06, a + 2.45, .02, 4, 4, 'mosaicRed');
      kit.material = 'mosaicRed'; f.block(9.15, 9.3, a, y + 10.7, 0, .06);
      kit.material = 'iron'; f.block(0, f.l, y + 10.78, y + 10.95, 0, .3);
    } }],
  // 2479, nº 223-225. The other half: glazed balconies with slots over the shop, open ones round the corner, a dark strip between them.
  [1405674646, { floors: [3.6, 2.8, 2.8],
    rows: { 0: [[shop(3.6, .75, 1.15, 3), shop(5.6, .9, 1.05, 3), leaf(8.8, .4, .7, 2.75, 'limeGrey', true), shop(10.7, 1.35, .75, 2.75), d(13.6, 1.05, 2.35, { glazed: true, colour: 'limeGrey' })],
        ...times(2, i => [roll(2, 1, .06, 2.3, i ? .9 : .5), roll(4.3, .85, .06, 2.3, .7), pane(5.85, .4, 1, 2.3), pane(13.1, .62, 1.1, 2.3, 3)])],
      1: times(3, () => none), 2: [none, even(15.1, 5), even(15.1, 5)], 3: [none, [pane(6.3, .5)], [pane(6.3, .5)]] },
    look: { wall: orange, band: 'limeAsh', wide: .06, frame: 'limeGrey' },
    draw: ({ kit, side, y, detail }) => {
      const f = side(0), l1 = y + 3.6, slots = (a: number, b: number, at: number, out: number) => {
        kit.material = 'dark'; for (const c of [a + (b - a) * .25, a + (b - a) * .75]) for (const s of [-.24, 0, .24]) f.block(c + s - .05, c + s + .05, at + .3 + Math.abs(s) * .3, at + .75 - Math.abs(s) * .3, out, out + .012);
      };
      kit.material = 'panelBrown'; f.block(6.5, 8.15, y - .5, y + 9.1, 0, .06); f.block(0, 2.8, y - .5, l1 - .2, 0, .05); f.block(4.38, 4.66, y - .5, l1 - .2, 0, .05); f.block(2.8, 6.5, y - .5, y + 1, 0, .05);
      for (const k of [0, 1]) {
        const at = l1 + 2.8 * k;
        box(kit, f, 8.2, 12, at, .95, .85, orange); slots(8.2, 12, at, .95);
        lights(kit, f, 8.25, 11.95, at + .85, at + 2.6, .9, 5, 2, 'limeGrey');
        kit.material = 'glass'; for (const u of [8.24, 11.94]) f.block(u, u + .03, at + .85, at + 2.6, 0, .9);
        box(kit, f, .1, 6.4, at, .95, .8, orange); slots(.1, 6.4, at, .95);
        if (!detail) { kit.material = 'iron'; f.slab(.1, 6.4, at + .92, at + .96, .88, .92); }
      }
      kit.material = 'concrete'; f.block(12.4, 14.9, y + 2.4, y + 2.75, 0, .9);
      kit.material = 'panelBrown'; f.block(8.2, 12, y + 9.0, y + 9.2, 0, .95);
      kit.material = 'iron'; f.block(0, f.l, y + 9.08, y + 9.24, 0, .3);
    } }],
  // 3154, nº 221. Five garages under a flat roof with a dark edge.
  [1395825839, { parts: true, floors: [3.55],
    rows: { 0: [[1.75, 3.95, 6.7, 9.5, 12.8].map((u, i) => leaf(u, i < 2 ? .98 : 1.15, i < 2 ? 1 - i * .3 : .35, i < 2 ? 2.8 - i * .2 : 2.25, 'doorRed'))], 1: [none], 2: [none], 3: [none] },
    look: { wall: orange, band: 'concrete', wide: .05 },
    draw: ({ kit, side, detail }) => {
      const f = side(0); kit.material = 'panelBrown'; f.block(0, 5.3, 41.75, 42.15, 0, .45); f.block(5.3, f.l, 41.15, 41.55, 0, .45);
      if (!detail) { kit.material = 'timber'; for (const [i, u] of [1.75, 3.95, 6.7, 9.5, 12.8].entries()) for (let h = .3; h < 1.7; h += .3) f.block(u - 1, u + 1, 38.5 + (i < 2 ? 1 - i * .3 : .35) + h, 38.52 + (i < 2 ? 1 - i * .3 : .35) + h, -.05, .02); }
    } }],
  // 7771. The covered way between the garages and nº 207; only its roof is known.
  [2070198465, { floors: [5.6], rows: { 0: [none], 1: [leaf(1.4, 1.1, 2.9, 5, 'iron')].map(o => [o]), 2: [none], 3: [none] }, look: { wall: 'limeCream', band: 'concrete', wide: .05 } }],
  // 2092, nº 207. Cream blocks blind to the street at both ends, red rails, balconies between them.
  [1343182651, { floors: [3.4, 3.3, 3.3, 3.3],
    rows: { 0: [[pane(2.2, .72, 1.2, 2.25, 3), pane(5.7, .72, 1.2, 2.25, 3), pane(8.3, .75, 1.2, 2.25, 3), d(11.5, 1, 2.35, { glazed: true, colour: 'limeGrey' }), pane(14.3, .8, 1.6, 2.1, 3)],
        ...times(3, i => [roll(2.85, .42, .06, 2.3, i ? .6 : .75), i ? w(5.3, 1, .06, 2.35, { grid: [2, 1] }) : w(5.3, .9, .5, 2.35, { grid: [2, 1] }), pane(7.6, .2, .75, 2.3, 1), pane(8.65, .2, .75, 2.3, 1), i ? w(11.2, 1, .06, 2.35, { grid: [2, 1] }) : w(11.2, .9, .5, 2.35, { grid: [2, 1] }), roll(13.45, .42, .06, 2.3, i === 1 ? .4 : .7)])],
      1: [none, ...times(3, () => [5, 6, 7.6, 8.5].map(u => pane(u, .28, 1, 1.9, 1)))], 2: [none, ...times(3, () => even(15.9, 6))], 3: [none, ...times(3, () => [5, 7].map(u => pane(u, .28, 1, 1.9, 1)))] },
    look: { wall: 'limeCream', band: 'limeCream', wide: .03, frame: 'white' },
    draw: ({ kit, side, y, detail }) => {
      const f = side(0), at = (i: number) => y + 3.4 + 3.3 * i, eaves = 52.95;
      kit.material = 'limeCream';
      for (const [a, b] of [[0, 2.15], [14.1, f.l]]) { f.block(a, b, at(0) - .1, eaves, 0, 1.25); f.block(a, b, at(0) - .5, at(0) - .1, 0, .8); }
      for (const u of [3.55, 12.8]) f.block(u - .12, u + .12, at(0) - .3, eaves, 0, 1);
      f.block(2.15, 14.1, at(0) - .3, at(0), 0, .35);
      for (const i of [1, 2]) for (const [a, b] of [[3.6, 7], [9.5, 12.75]]) { box(kit, f, a, b, at(i), 1.35, .55, 'limeCream'); rail(kit, f, a, b, at(i) + .55, 1.35, detail, 'red', .45); }
      for (const [a, b] of [[4.3, 6.3], [10.2, 12.2]]) rail(kit, f, a, b, at(0) + .15, .45, detail, 'red', .85);
      for (const i of [0, 1, 2]) for (const [a, b] of [[2.2, 3.4], [12.95, 14.05]]) rail(kit, f, a, b, at(i), .4, detail, 'red', .95);
      kit.material = 'panelBrown'; around(side(1), 0, side(1).l, y - 2, y + .85, .04, [[7.6, .6, 0, y - .36], [8.5, .29, y - 1.8, y - .78]]);
      for (const k of [0, 3]) { const s = side(k), cut = k ? [[0, s.l]] : [[0, 10.45], [12.55, s.l]]; for (const [a, b] of cut) s.block(a, b, y - 2, y + .85, 0, .04); }
      if (!detail) { kit.material = 'red'; for (const [u, h] of [[2.2, .72], [5.7, .72], [8.3, .75]]) for (let v = -h; v <= h; v += .16) f.block(u + v - .012, u + v + .012, y + 1.2, y + 2.25, .02, .045); }
    } }],
  // 3032, nº 195. Grey: two balconies with blind parapets, the stairs behind tall lights, shops under deep loggias, a parapet before the tiles.
  [1828766965, { floors: [3.1, 3.15, 3.95],
    rows: { 0: [[shop(1.9, .8, .3, 2.5), shop(3.9, .65, .25, 2.5), shop(5.6, .7, .15, 2.5), d(8.9, 1, 2.2, { glazed: true, colour: 'dark' }), pane(12.2, .42, 1.3, 2.45), roll(13.8, .75, 1.3, 2.5, .4)],
        ...times(2, i => [{ u: 2.6, half: 1.9, y0: .04, y1: 2.6, pane: 'loggia', own: true, colour: 'limeSmoke' } as Hole, w(8.9, 1.05, .15, 2.55, { grid: [4, 2] }), pane(12.2, .42, .9, 2.2), roll(13.8, .75, .06, 2.3, i ? .5 : .75)])],
      1: times(3, () => none), 2: [none, even(13.5, 4), even(13.5, 4)], 3: times(3, () => none), 4: times(3, () => none), 5: times(3, () => none) },
    look: { wall: 'limeSmoke', band: 'limeSmoke', wide: .03, frame: 'dark' },
    draw: ({ kit, side, y }) => {
      const f = side(0), a = y + 3.1, b = a + 3.15;
      for (const at of [a, b]) { box(kit, f, 10.75, 14.75, at, 1.2, 1.1, 'limeSmoke'); box(kit, f, .3, 4.9, at, .9, 1.1, 'limeSmoke'); }
      kit.material = 'limeSmoke'; f.block(7.55, 7.75, y + 2.5, y + 10.8, 0, .3); f.block(10.05, 10.25, y + 2.5, y + 10.8, 0, .3);
      f.block(0, 7.6, y + 9.4, y + 10.75, 0, .9); f.block(10.2, f.l, y + 9.5, y + 10.75, 0, 1.2); f.block(7.6, 10.2, y + 9.7, y + 11, 0, .6);
      kit.material = 'limeAsh'; f.block(10.3, f.l, y - 2, y - .75, 0, .05);
      for (const u of [11.4, 12.35, 13.3, 14.25, 15.1]) { kit.material = 'dark'; f.block(u - .22, u + .22, y - .65, y - .2, 0, .012); kit.material = 'limeAsh'; for (const h of [-.5, -.35]) f.block(u - .22, u + .22, y + h, y + h + .03, .012, .03); }
    } }],
  // 4801. In the yard, out of sight of the street: only the flat roof and the size are known.
  [718630881, { floors: [3.3, 3.4], rows: { 0: [none, none], 1: [none, none], 2: [none, none], 3: [none, none], 4: [[d(3, .6, 2.1, { blind: true, colour: 'limeGrey' }), pane(6, .6), pane(9.5, .6)], even(12.5, 4)], 5: [none, even(5, 1)] }, look: { wall: 'limeCream', band: 'limeGrey', wide: .05 } }],
  // 6995. A cottage below the street in the yard, not seen.
  [1235735492, { floors: [5.1], rows: { 0: [none], 1: [none], 2: [[pane(3, .5, 3, 4.1), pane(6.4, .5, 3, 4.1)]], 3: [[d(1.8, .5, 2.1, { blind: true, colour: 'door' })]] }, look: { wall: 'limeCream', band: 'limeGrey', wide: .06 } }],
  // 2853, nº 181. Three storeys over the shop and a deep porch, two rounded balconies, the western wall blind.
  [1804547249, { parts: 'front', floors: [3.1, 3.1, 3.1, 4],
    rows: { 0: [none, [shop(1.2, .75, .6, 2.6), leaf(2.5, .4, .4, 2.6, 'limeGrey', true), leaf(4.75, .75, .35, 2.45, 'limeCream')],
        [leafed(1.1), pane(2.25, .5, .9, 1.9), pane(4.6, .45, .8, 1.95, 1)], [leafed(1.1), pane(3, .45, 1, 2.1, 2), pane(4.6, .45, 1, 2.1, 2)]],
      1: times(4, () => none), 2: [none, none, even(5.2, 2), even(5.2, 2)], 3: [none], 4: [none], 5: [none], 6: times(4, () => none) },
    look: { wall: 'limeWarm', band: 'limeWarm', wide: .04, frame: 'white' },
    draw: ({ kit, side, y, detail }) => {
      const f = side(0);
      for (const at of [y + 6.2, y + 9.3]) {
        const a = .35, b = 3.1, deep = .95, arc = times(detail ? 4 : 8, i => { const n = (detail ? 4 : 8) - 1, t = Math.PI / 2 * i / n; return [b - 1.1 + 1.1 * Math.sin(t), deep * Math.cos(t)] as const; });
        const line = [[a, 0], [a, deep], ...arc] as const; kit.material = 'limeWarm';
        for (let i = 1; i < line.length; i++) { const [u0, d0] = line[i - 1], [u1, d1] = line[i]; if (u1 - u0 < .01) { f.block(u0, u0 + .1, at - .2, at + 1, 0, d1); continue; } f.block(u0, u1, at - .2, at, 0, Math.max(.02, (d0 + d1) / 2)); f.slab(u0, u1, at, at + 1, Math.max(0, (d0 + d1) / 2 - .1), Math.max(.02, (d0 + d1) / 2)); }
      }
      kit.material = 'limeGrey'; f.block(f.l - .16, f.l - .06, y + 3, y + 13.1, 0, .1);
      // The porch is a deep recess: a pier either side, a beam, two steps.
      kit.material = 'limeWarm'; f.block(3.25, 3.5, y + 2.6, y + 6.05, 0, .3); f.block(f.l - .3, f.l, y + 2.6, y + 6.05, 0, .3); f.block(3.25, f.l, y + 5.75, y + 6.05, 0, .3);
      kit.material = 'concrete'; f.block(3.5, f.l - .3, y + 2.2, y + 3.4, 0, .3); f.block(3.6, f.l - .3, y + 2.2, y + 3.2, .3, .6);
      kit.material = 'limeDark'; f.block(0, f.l, y + 6.02, y + 6.08, 0, .03);
    } }],
  // 4241, nº 177. Sand over granite: garage, glass blocks, a recessed door; a white screen on one side, a pergola on the other.
  [154218420, { parts: true, floors: [3.5, 3.95],
    rows: { 0: [[leaf(3.1, 1.55, .9, 3, 'slate'), pane(5.5, .42, 1.6, 2.9, 4, 5), pane(6.95, .65, 1.6, 2.9, 5, 5), d(9.05, .85, 2.9, { glazed: true, colour: 'iron' }), leaf(11.4, .75, .5, 1.95, 'white')],
        [pane(3.7, 1.05, 1.15, 2.4, 2), pane(5.5, .42, 1.15, 2.4, 2), pane(7, .65, 1.15, 2.4, 3), pane(9, 1.05, 1.15, 2.4, 2)]],
      1: [none, none], 2: [none, even(14.5, 5)], 3: [none, none] },
    // The low strip of 2853 stands against the foot of the back wall.
    look: { wall: 'wall', band: 'graniteDark', wide: .03, frame: 'iron', adjoiningBelow: [{ edge: 2, start: 0, end: 16, top: 47, below: true }] },
    draw: ({ kit, side, y, detail }) => {
      const f = side(0), e = side(3), end = 10.2; kit.material = 'limeSmoke';
      const cuts = [[1.55, 4.65, .9, 3], [5.08, 5.92, 1.6, 2.9], [6.3, 7.6, 1.6, 2.9], [8.2, 9.9, 0, 2.9]]; let u = 0;
      for (const [a, b, lo, hi] of cuts) { f.block(u, a, y - 1.5, y + 3.35, 0, .05); f.block(a, b, y + hi, y + 3.35, 0, .05); if (lo > .1) f.block(a, b, y - 1.5, y + lo, 0, .05); u = b; }
      f.block(u, end, y - 1.5, y + 3.35, 0, .05); e.block(0, e.l, y - 1, y + 3.35, 0, .05);
      // The bay of the two middle lights stands a hand forward.
      kit.material = 'wall'; f.block(4.7, 8, y + 3.35, y + 4.6, 0, .18); f.block(4.7, 8, y + 5.93, y + 7.6, 0, .18); for (const [a, b] of [[4.7, 5.05], [5.95, 6.32], [7.68, 8]]) f.block(a, b, y + 4.6, y + 5.93, 0, .18);
      kit.material = 'white'; f.slab(end, f.l, y + 3, y + 4.75, -.2, 0); f.slab(end, f.l, y + 5.9, y + 6.15, -.2, 0); for (const [a, b] of [[end, end + .25], [11.9, 12.2], [f.l - .25, f.l]]) f.slab(a, b, y + 4.75, y + 5.9, -.2, 0); f.block(end, 10.65, y - 1, y + 3, 0, .02); 
      kit.material = 'lead';
      for (const v of [0, 1.7, 3.4]) { f.slab(.02, .18, y + 4, y + 6.3, -v - .16, -v); f.slab(.02, 1.3, y + 6.3, y + 6.5, -v - .16, -v); }
      f.slab(.02, .18, y + 6.3, y + 6.5, -3.5, 0); if (!detail) f.slab(1.05, 1.2, y + 6.3, y + 6.5, -3.5, 0);
    } }],
  // 7691. A low roof in the yards, not seen from anywhere.
  [1258033955, { floors: [2], rows: { 0: [none], 1: [none], 2: [[d(2.9, .5, 1.8, { blind: true, colour: 'door' })]], 3: [none] }, look: { wall: 'limeSand', band: 'limeSand', wide: .05 } }],
  // 6580. A hut of grey concrete under a tree: a green door, a strip of glass.
  [1080998573, { floors: [2.9], rows: { 0: [[pane(1, .55, 1.6, 2.4, 2), leaf(2.3, .45, .3, 2.3, 'doorGreen')]], 1: [none], 2: [none], 3: [none] }, look: { wall: 'concrete', band: 'concrete', wide: .05 } }],
  // 2114. A long low roof behind the hedge of the old grounds: only its form is known.
  [1917338814, { floors: [2.6], rows: { 0: [none], 1: [none], 2: [none], 3: [none], 4: [[2, 5, 8, 11, 14, 17].map((u, i) => i === 2 ? d(u, .55, 2.1, { blind: true, colour: 'door' }) : pane(u, .5, 1.25, 2))], 5: [none] }, look: { wall: 'limeCream', band: 'limeCream', wide: .06 } }],
  // 979. A long shed under sheets: strips of glass along its lower side, supposed from the gaps in the laser.
  [444481630, { floors: [3.9], rows: { 0: [none], 1: [none], 2: [times(8, i => pane(2.4 + i * 4, 1.5, 1.2, 2.6, 4, 2))], 3: [times(2, i => pane(2.8 + i * 5.4, 1.5, 1.2, 2.6, 4, 2))], 4: [[d(2.2, .9, 2.3, { blind: true, colour: 'limeGrey' })]] }, look: { wall: 'limeGrey', band: 'limeGrey', wide: .05 } }],
  // 314 (four lights of the even row would stand in the slope). A long old range of one storey under a gable, behind the wall of the old grounds; its fronts are not seen.
  [622236314, { floors: [3.5], rows: { 0: [times(16, i => i % 5 === 2 ? d(2.5 + i * 3.85, .6, 2.3, { blind: true, colour: 'door' }) : pane(2.5 + i * 3.85, .5, .95, 2.2, 2, 3)).filter((_, i) => ![4, 6, 11, 13].includes(i))], 1: [none], 2: [none], 3: [[pane(3, .5, .95, 2.2, 2, 3), pane(7.2, .5, .95, 2.2, 2, 3)]] }, look: { wall: 'limeCream', band: 'stoneOld', wide: .1, frame: 'white' } }],
  [1475412369, tower({ base: 80.3, first: 84.7, top: 115.3, wall: 'red', panel: 'red', spandrel: 'white' })],
  [2093416, tower({ base: 77.5, first: 81.5, top: 112, wall: 'limeAsh', panel: 'limeAsh', spandrel: 'limeSky' })],
]);
/** A balcony door behind the parapet. */
function leafed(u: number): Hole { return w(u, .55, .06, 2.1, { grid: [2, 1] }); }

/** Levels of the lowest full storey, off the panoramas and the laser of the ground. */
const doors: Record<number, number> = { 853988216: 30.8, 179317891: 35.2, 1787372007: 34.5, 1405674646: 37, 1395825839: 38.5, 2070198465: 36.5, 1343182651: 39.7, 1828766965: 43.4, 718630881: 40.5, 1235735492: 38.2,
  1804547249: 42.8, 154218420: 47, 1258033955: 41.35, 1080998573: 63.7, 1917338814: 58.9, 444481630: 40, 622236314: 57.7, 1475412369: 80.3, 2093416: 77.5 };
export const aveiro546Seeds = [...fronts.keys()];
export const aveiro546 = surveyed(fronts);
export const aveiro546House = (h: House): House => h.front?.from === 2026 && h.front.profile?.fullDepth ? withFloor(h, doors[h.seed]) : h;
