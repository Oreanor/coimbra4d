import { facade, strip } from '../../src/world3d/landmarks/parts.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress, type Front } from './castro479.ts';
import { boards, d, roll, w } from './flores483.ts';
import { around } from './surveyKit.ts';

// Travessa de Montarroio, the upper bend of Rua de Saragoça, Escadas da Saragoça and Travessa Guerra Junqueiro, 2026.
// Fronts off the Street View of June and September 2026 and the views of July 2020 on the stairs, roofs in scripts/town/montarroio506.mjs.
// See dossiers/today/travessa-de-montarroio/houses-506.md.
// Metres along a wall from its left end as seen from outside, heights over the floor of the storey; rails along the wall likewise.

type Draw = NonNullable<Front['draw']>;
type Side = ReturnType<Parameters<Draw>[0]['side']>;
const none: Hole[] = [];
const times = <T>(n: number, row: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => row(i));
const iron = (u: number, half: number, y1: number, a: number, b: number, more: Partial<Hole> = {}): Hole => w(u, half, .06, y1, { balcony: 'iron', rail: [a, b], ...more });

/** A box balcony of masonry: a slab and a parapet round it. */
const box = (kit: MeshKit, s: Side, a: number, b: number, y: number, out: number, material: string, high = .95) => {
  kit.material = material;
  s.block(a, b, y - .16, y, 0, out);
  s.slab(a, b, y, y + high, out - .1, out);
  for (const [u, v] of [[a, a + .1], [b - .1, b]]) s.block(u, v, y, y + high, 0, out - .1);
};
/** The bevelled concrete balcony of the stepped block: narrow at one end, a green rail over its parapet. */
const prow = (kit: MeshKit, s: Side, a: number, b: number, y: number, out: number, detail: number) => {
  const line = (more: number): P[] => [s.point(a, .02), s.point(a + .02, .45 + more), s.point(a + (b - a) * .28, out + more), s.point(b, out + more), s.point(b, .02)];
  const wall = [0, .1, .3, .9, 1].map(t => s.point(a + (b - a) * t, 0)), edge = line(0), inner = line(-.12);
  kit.material = 'concrete';
  strip(kit, wall as [number, number][], edge as [number, number][], y - .18, y);
  strip(kit, inner.slice(1, 4) as [number, number][], edge.slice(1, 4) as [number, number][], y, y + .82);
  s.block(b - .12, b, y, y + .82, 0, out - .12);
  if (detail) return;
  kit.material = 'ironGreen';
  const a1 = line(-.03).slice(1, 4) as [number, number][], a2 = line(-.09).slice(1, 4) as [number, number][];
  for (const h of [.98, 1.14]) strip(kit, a2, a1, y + h, y + h + .05);
};
/** Painted panels above and below the lights of one column. */
const inset = (kit: MeshKit, s: Side, u: number, half: number, y: number, y0: number, y1: number, top: number, material: string) => {
  kit.material = material;
  if (y0 > .15) s.block(u - half, u + half, y + .12, y + y0 - .04, 0, .025);
  if (top - y1 > .1) s.block(u - half, u + half, y + y1 + .04, y + top, 0, .025);
};

const fronts = new Map<number, Front>([
  // 2997, nº 36. Cream block of the 1940s round the bend: a bow of three lights, a flat front beside it, a flight of steps at its back.
  [1520729658, { parts: true, floors: [2.7, 3.35, 3.35, 4.3],
    rows: {
      10: [none, ...times(3, () => [w(1.75, .5, .85, 2.35, { grid: [2, 3] })])],
      0: [[boards(1.6, 1.15, 2.2, 'timber')], ...times(3, () => [w(.85, .45, .85, 2.35, { grid: [2, 3] }), w(2.35, .45, .85, 2.35, { grid: [2, 3] })])],
      1: [none, ...times(3, () => [w(1, .45, .85, 2.35, { grid: [2, 3] }), w(3.5, .48, .85, 2.35, { grid: [2, 3] })])],
      2: times(4, () => none),
      3: [none, ...times(2, () => [w(2.1, .75, .85, 2.35, { grid: [3, 3] })]), [w(2.1, .75, .06, 2.35, { grid: [3, 3] })]],
      4: [none, none, [boards(4.9, .45, 2.1, 'timber')], none], 5: [none, none, [w(2.1, .4, .9, 2.1, { grid: [2, 2] })], [w(2.1, .5, .9, 2.1, { grid: [2, 3] })]],
      8: times(4, () => none),
    },
    look: { wall: 'limeCream', band: 'limeCream', wide: .05, frame: 'white' },
    draw: ({ kit, side, round, levels, y, detail }) => {
      kit.material = 'limeCream';
      const bow = round([10, .8], [1, 4.4]) as [number, number][];
      for (const i of [1, 2, 3]) {
        const at = levels[i] ?? y + 2.7 + 3.35 * (i - 1), edge = out(bow, .28, [-150, -372]);
        strip(kit, bow, edge, at + .66, at + .8); strip(kit, bow, edge, at + 2.42, at + 2.54);
      }
      const f = side(3), top = levels[3] ?? y + 9.4;
      f.block(1.05, 3.15, levels[1] + .68, levels[1] + .8, 0, .2); f.block(1.05, 3.15, levels[2] + .68, levels[2] + .8, 0, .2);
      f.block(.7, 3.9, top - .22, top, 0, .85);
      balusters(kit, f, .7, 3.9, top, .85, detail);
    } }],
  // 3458, nº 38. One storey behind the terrace: a green wall to the lane without a window, white to the yard.
  [1393397103, { floors: [3.6], rows: { 0: [none], 1: [none], 5: [[w(4, .5, .9, 2.1), boards(8, .45, 2.1, 'timber'), w(12, .5, .9, 2.1)]] },
    look: { wall: 'green', band: 'white', wide: .05 },
    draw: ({ kit, side, y }) => { const f = side(0); kit.material = 'azulejoBlue'; f.block(0, f.l, y - .4, y + .75, 0, .03); } }],
  // 3953, nº 57. An ochre gable: the door under a balcony on two pillars, barred lights either side.
  [356170477, { floors: [3.25, 3.4],
    rows: { 0: [[w(5.5, .62, .75, 2.15, { frame: 'timber', grid: [2, 2], guard: true, fullGuard: true }), boards(9.4, .5, 2.2, 'doorRed'), w(12.7, .6, .75, 2.15, { frame: 'timber', grid: [2, 2], guard: true, fullGuard: true })],
      [boards(8.8, .55, 2.15, 'doorRed'), w(12.6, .6, .8, 2.05, { frame: 'timber', grid: [2, 2] })]],
      5: [[w(2.4, .5, .9, 2.1), w(5.7, .5, .9, 2.1)], [w(2.4, .5, .8, 2), w(5.7, .5, .8, 2)]] },
    look: { wall: 'limeSand', band: 'white', wide: .2, frame: 'white' },
    draw: ({ kit, side, y, levels, detail }) => {
      const f = side(0), top = levels[1] ?? y + 3.25;
      kit.material = 'white'; f.block(6.9, 13.4, top - .24, top, 0, 1.5);
      for (const u of [8.3, 12.4]) { f.block(u - .17, u + .17, y - .1, top - .24, 1.1, 1.42); f.block(u - .24, u + .24, y - .1, y + .9, 1.04, 1.48); }
      f.block(8.1, 9.5, top + 2.35, top + 2.45, 0, .22);
      kit.material = 'iron';
      f.slab(6.95, 13.35, top + .92, top + .97, 1.42, 1.47); f.slab(6.95, 13.35, top + .1, top + .14, 1.42, 1.47);
      for (const u of [6.95, 13.3]) { f.block(u, u + .05, top + .92, top + .97, 0, 1.42); f.block(u, u + .05, top + .1, top + .14, 0, 1.42); }
      if (!detail) for (let u = 6.97; u < 13.36; u += .16) f.slab(u, u + .025, top + .1, top + .95, 1.43, 1.455);
    } }],
  // 5342, nº 59. Two low storeys on the slope, the red door in the lower wall round the corner.
  [1926538065, { floors: [2.65, 2.65],
    rows: { 0: [[w(2.3, .5, 1.3, 2.15, { grid: [2, 2], guard: true, fullGuard: true }), w(5.2, .5, .85, 2, { grid: [2, 2], guard: true, fullGuard: true }), boards(8.1, .47, 2.1, 'doorRed')], [roll(2.6, .55, .75, 1.95, .9), roll(6.4, .55, .75, 1.95, .9)]],
      1: [[boards(2.2, .45, 2.1, 'doorRed'), roll(4.1, .5, .8, 2, .95)], [roll(1.4, .5, .75, 1.95, .95), roll(4, .5, .75, 1.95, .95)]],
      3: [none, none] },
    look: { wall: 'limeCream', band: 'limeGrey', wide: .13 },
    draw: ({ kit, side, y }) => { const f = side(1); kit.material = 'limeGrey'; f.block(1.4, 3, y + 2.3, y + 2.4, 0, .75); } }],
  // 5546. White, seen over the yards from the west: a door under a slab between two lights, two lights over them.
  [1043206231, { floors: [3.75, 3.85],
    rows: { 3: [[w(1.6, .5, .95, 2.2), boards(3.9, .45, 2.1, 'timber'), w(6.1, .5, .95, 2.2)], [w(2, .5, .9, 2.15), w(5.7, .5, .9, 2.15)]] },
    look: { wall: 'white', band: 'limeGrey', wide: .1 },
    draw: ({ kit, side, y }) => { const f = side(3); kit.material = 'white'; f.block(3.1, 4.7, y + 2.3, y + 2.42, 0, .7); } }],
  // 1267. Sheet metal over the yard between three houses: it has no windows.
  [109951205, { floors: [3.2], rows: Object.fromEntries(times(9, k => [k, [none]])), look: { wall: 'limeGrey', lowerStoreys: 0 } }],
  // 880, nº 42. Blue-green tiles between white bands, columns of windows with red panels, white balconies round the corner and up the street.
  [1326130773, { parts: true, floors: [3.05, 2.83, 2.83, 2.83, 2.56],
    rows: {
      0: [[{ u: 2.2, half: 1.25, y0: 0, y1: 2.45, pane: 'shop', blind: true, colour: 'white' }, d(5, .75, 2.2, { glazed: true, colour: 'limeGrey' }), w(7.9, 1.2, .65, 2.45, { grid: [3, 2], guard: true, fullGuard: true }), w(11.4, .85, 1.35, 2.7, { grid: [2, 2], guard: true, fullGuard: true })],
        ...times(4, i => [roll(1.9, .72, 1, 2.3, .75), roll(4.9, .8, 1, 2.3, .8), roll(8, .5, i ? .1 : 1, 2.3, .92), roll(11.4, .5, 1, 2.3, .7)])],
      1: [none, ...times(4, i => [roll(1.6, .62, i ? .1 : .95, 2.3, i ? .9 : .1, i ? {} : { guard: true, fullGuard: true })])],
      2: [none, [roll(5.4, .5, .95, 2.2, .1, { guard: true, fullGuard: true }), roll(9.3, .45, .95, 2.2, .1, { guard: true, fullGuard: true }), d(12.4, .8, 2.3, { glazed: true, colour: 'iron' }), roll(15.6, .5, .95, 2.2, .8), roll(18.4, .5, .95, 2.2, .8)],
        ...times(3, i => [roll(5.4, .5, 1, 2.3, i === 1 ? .1 : .95), roll(9.3, .5, .1, 2.3, .9), roll(12.4, .5, .1, 2.3, .9), roll(15.6, .5, 1, 2.3, .8), roll(18.4, .5, 1, 2.3, .8)])],
    },
    look: { wall: 'azulejoTeal', low: 'azulejoTeal', band: 'white', wide: .04 },
    draw: ({ kit, side, round, y, detail }) => {
      const at = times(6, i => y + [0, 3.05, 5.88, 8.71, 11.54, 13.3][i]);
      const [lane, corner, street] = [side(0), side(1), side(2)];
      // Rough grey stone to the sills of the ground floor; the shop, the door and the barred windows cut it.
      kit.material = 'graniteDark'; for (const [a, b] of [[0, .92], [3.5, 4.2], [5.8, 6.65], [9.15, 10.5], [12.3, lane.l]]) lane.block(a, b, y - .8, y + 1.3, 0, .03);
      // The green goes round the windows and the door of the balcony.
      kit.material = 'green'; corner.block(0, corner.l, at[1] - .1, at[1], 0, .015);
      for (let i = 1; i < 5; i++) { around(corner, 0, corner.l, at[i], at[i + 1], .015, [[1.6, .62, at[i] + (i > 1 ? .1 : .95), at[i] + 2.3]]);
        around(street, 8, 14, at[i], at[i + 1], .015, [[12.4, i > 1 ? .5 : .8, at[i], at[i] + 2.3]]); }
      // The window of the balcony at 9.3 m stands where two parts of the house meet: no wall of theirs is wide enough for it, so it is drawn on them.
      for (let i = 1; i < 5; i++) { const half = i > 1 ? .5 : .45, y0 = at[i] + (i > 1 ? .1 : .95), y1 = at[i] + (i > 1 ? 2.3 : 2.2), shut = y1 - (y1 - y0) * (i > 1 ? .9 : .1);
        kit.material = 'white'; street.block(9.3 - half, 9.3 + half, y0, y1, 0, .03); kit.material = 'glass'; street.block(9.3 - half + .05, 9.3 + half - .05, y0 + .05, shut, .03, .035);
        kit.material = 'limeAsh'; for (let y = shut; y < y1 - .05; y += detail ? .5 : .1) street.block(9.3 - half + .05, 9.3 + half - .05, y, Math.min(y1 - .04, y + (detail ? .5 : .085)), .03, .045); kit.material = 'green'; }
      for (let i = 1; i < 5; i++) {
        for (const [s, us] of [[lane, [[1.9, .72], [4.9, .8], [8, .5], [11.4, .5]]], [corner, [[1.6, .62]]], [street, [[5.4, .5], [15.6, .5], [18.4, .5]]]] as [Side, number[][]][])
          for (const [u, half] of us) inset(kit, s, u, half, at[i], s === corner && i > 1 || u === 8 && i > 1 ? 0 : .95, 2.3, i > 3 ? 2.3 : 2.7, 'red');
      }
      const line = round([0, .05], [2, street.l - .05]) as [number, number][], inside: P = [-122, -388];
      kit.material = 'white';
      for (let i = 1; i < 5; i++) strip(kit, line, out(line, .07, inside), at[i] - .2, at[i] + .06);
      for (let i = 2; i < 5; i++) {
        box(kit, lane, 6.5, 10, at[i], 1.15, 'white');
        box(kit, street, 8.1, 10.7, at[i], 1.1, 'white'); box(kit, street, 11.1, 13.8, at[i], 1.1, 'white');
        // The balcony that runs round the corner from the lane to the street.
        const bend = round([0, lane.l - .9], [2, .9]) as [number, number][], outer = out(bend, 1.05, inside), rim = out(bend, .94, inside);
        kit.material = 'white'; strip(kit, bend, outer, at[i] - .16, at[i]); strip(kit, rim, outer, at[i], at[i] + .95);
        for (const k of [0, bend.length - 1]) { const e = k ? -1 : 1, [a, b] = [bend[k], outer[k]], n = [bend[k + e][0] - a[0], bend[k + e][1] - a[1]], l = Math.hypot(...n as [number, number]), v = n.map(q => q / l * .1);
          strip(kit, [a, b], [[a[0] + v[0], a[1] + v[1]], [b[0] + v[0], b[1] + v[1]]], at[i], at[i] + .95); }
      }
      kit.material = 'white'; street.block(10.75, 11.05, at[1], at[5], 0, 1.15);
      if (!detail) { kit.material = 'limeGrey'; lane.block(9.55, 9.67, at[0], at[5], 0, .12); }
    } }],
  // 1416, nº 22. The entry across the corner under three curved balconies; piers and bands of pale plaster, panels of tile and of ochre.
  [1568408827, { floors: [3.2, 3.2, 3.2, 3.1],
    rows: {
      8: [[d(1.6, .75, 2.5, { glazed: true, colour: 'blue' })], ...times(3, () => [roll(.5, .38, 1.15, 2.25, .75), roll(1.6, .52, .06, 2.3, .55), roll(2.7, .38, 1.15, 2.25, .95)])],
      0: times(4, i => [roll(1.7, .85, i ? .95 : 1.2, i ? 2.4 : 2.6, i ? .92 : .65), roll(5.2, .6, 1, 2.3, .7), roll(7.6, .5, 1, 2.2, .95), ...(i ? [roll(9.8, .4, 1, 2.2, .9)] : [])]),
      7: times(4, i => [roll(2, .7, 1, 2.35, .85), roll(5, .7, 1, 2.35, .95), roll(8.2, .7, 1, 2.35, .9), roll(11.2, .6, 1, 2.35, .8), roll(14.4, .85, i ? .95 : .9, 2.4, .95)]),
    },
    look: { wall: 'limeAsh', band: 'limeGrey', wide: .05, frame: 'timber' },
    draw: ({ kit, side, round, levels, y, detail }) => {
      const at = times(5, i => levels[i] ?? y + 3.2 * i), top = y + 12.75;
      const [door, lane, street] = [side(8), side(0), side(7)];
      for (let i = 0; i < 4; i++) {
        for (const [u, half, y0] of [[1.7, .85, .95], [5.2, .6, 1], [7.6, .5, 1]]) inset(kit, lane, u, half + .12, at[i], i || u > 2 ? y0 : 1.2, 2.45, 2.5, 'limePeach');
        for (const [u, half] of [[2, .7], [5, .7], [8.2, .7], [11.2, .6], [14.4, .85]]) inset(kit, street, u, half + .12, at[i], .95, 2.45, 2.5, 'limePeach');
        kit.material = 'azulejoStraw';
        lane.block(2.8, 4.45, at[i] + .1, at[i] + 2.95, 0, .02); kit.material = 'azulejo'; street.block(12, 13.35, at[i] + .1, at[i] + 2.95, 0, .02); street.block(6, 7.3, at[i] + .1, at[i] + 2.95, 0, .02);
        kit.material = 'azulejoWhite'; door.block(.06, i ? .95 : .7, at[i] + .1, at[i] + (i ? 1.05 : 2.75), 0, .02); door.block(i ? 2.25 : 2.5, 3.1, at[i] + .1, at[i] + (i ? 1.05 : 2.75), 0, .02);
      }
      const line = round([7, .05], [0, lane.l - .05]) as [number, number][], inside: P = [-108, -369];
      kit.material = 'limeGrey';
      for (let i = 1; i < 4; i++) strip(kit, line, out(line, .1, inside), at[i] - .15, at[i] + .08);
      strip(kit, line, out(line, .16, inside), top - .1, top + .75);
      for (const [s, u] of [[lane, .1], [lane, 6.4], [lane, 8.7], [street, street.l - .1], [street, 9.7], [street, 3.5]] as [Side, number][]) s.block(u - .13, u + .13, at[0] - .5, top, 0, .17);
      for (let i = 1; i < 4; i++) {
        const n = 8, arc = times(n + 1, k => { const t = k / n; return [t * 3.2, .35 + .75 * Math.sin(Math.PI * t)]; });
        const wall = arc.map(([u]) => door.point(u, 0) as [number, number]), edge = arc.map(([u, v]) => door.point(u, v) as [number, number]), inner = arc.map(([u, v]) => door.point(u, v - .05) as [number, number]);
        kit.material = 'limeGrey'; strip(kit, wall, edge, at[i] - .16, at[i] + .02);
        kit.material = 'iron'; strip(kit, inner, edge, at[i] + .95, at[i] + 1); strip(kit, inner, edge, at[i] + .1, at[i] + .14);
        for (const u of [0, 3.16]) door.block(u, u + .04, at[i] + .95, at[i] + 1, 0, .34);
        if (!detail) for (let u = .02; u < 3.2; u += .14) { const v = .35 + .75 * Math.sin(Math.PI * u / 3.2); door.slab(u, u + .022, at[i] + .1, at[i] + .96, v - .045, v - .02); }
      }
    } }],
  // 1299. Five storeys of small pale blue tiles, bands and panels of white plaster, balconies like drawers at both corners.
  [545478427, { floors: [2.78, 2.78, 2.78, 2.78, 2.77],
    rows: {
      0: times(5, () => [roll(1.8, .45, .95, 2.15, .4), roll(5.1, .55, .95, 2.2, .97), roll(9, .75, .95, 2.2, .8), roll(11.2, .75, .95, 2.2, .75), roll(15, .55, .95, 2.2, .95)]),
      5: times(5, () => [roll(5.8, .75, .1, 2.2, .7)]), 1: times(5, () => [roll(2, .8, .1, 2.2, .8), roll(6.8, .6, .95, 2.2, .9), roll(11, .6, .95, 2.2, .9)]),
      2: times(5, () => [roll(2.2, .8, .1, 2.2, .8), roll(6, .6, .95, 2.2, .9), roll(8.8, .6, .95, 2.2, .9)]), 3: times(5, () => none), 4: times(5, () => none),
    },
    look: { wall: 'azulejo', band: 'white', wide: .04, frame: 'timber' },
    draw: ({ kit, side, round, levels, y }) => {
      const f = side(0), at = times(6, i => levels[i] ?? y + 2.78 * i);
      for (let i = 0; i < 5; i++) {
        for (const [u, half] of [[5.1, .55], [9, .75], [11.2, .75], [15, .55]]) inset(kit, f, u, half + .06, at[i], .95, 2.2, 2.55, 'white');
      }
      const line = round([5, .05], [1, side(1).l - .05]) as [number, number][];
      kit.material = 'white'; for (let i = 0; i < 5; i++) strip(kit, line, out(line, .06, [-72, -432]), at[i] - .2, at[i] + .08);
      f.block(9.95, 10.25, at[0] - 1, at[5], 0, .16);
      for (let i = 1; i < 5; i++) { box(kit, side(5), 3.9, 7.8, at[i], 1.05, 'limeDark'); box(kit, side(1), .1, 3.7, at[i], 1.05, 'limeDark'); }
    } }],
  // 3618. Galleries to the stairs behind the trees; the end wall to the east is blind.
  [714092868, { floors: [3.35, 3.35, 3.35],
    rows: { 0: times(3, i => [w(2.4, .8, .06, 2.3, { pane: 'plain', ...(i ? { balcony: 'iron' as const, rail: [.7, 4.2] as const } : {}) }), w(9, .8, .06, 2.3, { pane: 'plain', ...(i ? { balcony: 'iron' as const, rail: [7.2, 10.7] as const } : {}) })]), 3: times(3, () => none) },
    look: { wall: 'limeGrey', band: 'white', wide: .06 },
    draw: ({ kit, side, y }) => { const f = side(0); kit.material = 'white'; f.block(4.9, 6.5, y - .3, y + 9.9, 0, .22); } }],
  // 2341, nº 34–35. Shops behind dark blue tiles under a bright blue band, three storeys of white tile, a screen of blocks over the stairs.
  [739627175, { parts: true, floors: [4.7, 3.2, 3.2, 3.1],
    rows: {
      0: [times(4, i => ({ u: 4 + i * 4.75, half: 1.3, y0: [1.15, 1.05, .75, .2][i], y1: 3, pane: 'shop' as const, recess: .15, colour: 'blue' })),
        ...times(3, () => [roll(6.8, .55, 1, 2.05, .95), roll(11.2, .55, 1, 2.05, .95), roll(14.3, .55, 1, 2.05, .95), roll(18.3, .55, 1, 2.05, .95)])],
      8: [none, ...times(3, () => [w(3, .5, .9, 2.1), w(7.2, .5, .9, 2.1)])],
      9: [[w(1, .55, 1.5, 3.1, { grid: [2, 2], guard: true, fullGuard: true })]],
    },
    look: { wall: 'azulejoWhite', band: 'limeGrey', wide: .06, corners: undefined },
    draw: ({ kit, side, round, levels, y, detail }) => {
      const street = side(0), stairs = side(8), deck = 74.85, low = y - 1.2, inside: P = [-134, -429];
      // The dark tiled base, open where the shops are.
      const bays = times(4, i => [4 + i * 4.75 - 1.32, 4 + i * 4.75 + 1.32]);
      kit.material = 'azulejoBlue';
      for (let i = 0, a = 0; i < 5; i++) { const b = bays[i]?.[0] ?? street.l; street.block(a, b, low, deck - .1, 0, .05); a = bays[i]?.[1] ?? 0; }
      side(9).block(0, .43, low, deck - .1, 0, .05); side(9).block(1.57, side(9).l, low, deck - .1, 0, .05); side(9).block(.43, 1.57, low, y + 1.45, 0, .05); side(9).block(.43, 1.57, y + 3.15, deck - .1, 0, .05);
      stairs.block(stairs.l - 3.2, stairs.l, deck - 3.6, deck - .1, 0, .05);
      for (const [a, b] of bays) {
        kit.material = 'azulejoWhite'; street.block(a, b, y + 3.4, y + 4.1, 0, .04); kit.material = 'azulejoBlue'; street.block(a - .1, b + .1, y + 3.02, y + 3.4, 0, .14);
        kit.material = 'glass'; street.panel(a, b, y + 4.13, deck - .3, .03);
      }
      kit.material = 'blue'; const line = round([8, stairs.l - 3.2], [0, street.l - .05]) as [number, number][];
      kit.material = 'azulejoBlue'; strip(kit, line, out(line, .22, inside), deck - .28, deck + .06);
      // Iron rail round the terrace.
      const rim = round([8, stairs.l - 3.1], [0, 6.3]) as [number, number][]; kit.material = 'azulejoBlue';
      for (const h of [.1, 1]) strip(kit, rim, out(rim, .045, inside), deck + h, deck + h + .05);
      if (!detail) for (let i = 1; i < rim.length; i++) { const [a, b] = [rim[i - 1], rim[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        for (let t = .1; t < l; t += .16) { const p: [number, number] = [a[0] + (b[0] - a[0]) * t / l, a[1] + (b[1] - a[1]) * t / l], q: [number, number] = [p[0] + (b[0] - a[0]) / l * .02, p[1] + (b[1] - a[1]) / l * .02]; strip(kit, [p, q], out([p, q], .025, inside), deck + .1, deck + 1); } }
      // The end over the terrace: a screen of pierced blocks beside the stairs, open galleries beside the street.
      const [p, q]: P[] = [[-138.9, -437], [-138.6, -430.73]], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const f = facade(kit, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, -(q[1] - p[1]) / l, (q[0] - p[0]) / l), h = l / 2, eave = deck + 9.5;
      kit.material = 'rose'; f.block(-h, -h + .45, deck, eave, 0, .3); f.block(-h + 2.75, -h + 3, deck, eave, 0, .3);
      kit.material = 'azulejoBlue'; f.panel(-h + .45, -h + 2.75, deck, eave - .2, .04);
      if (!detail) { kit.material = 'azulejo'; for (let v = deck; v < eave - .2; v += .36) f.block(-h + .45, -h + 2.75, v, v + .07, .04, .16); for (let u = -h + .45; u < -h + 2.75; u += .33) f.block(u, u + .06, deck, eave - .2, .04, .14); }
      for (let i = 0; i < 3; i++) {
        const v = deck + 3.2 * i;
        kit.material = 'glass'; f.panel(-h + 3.6, -h + 5.2, v + .05, v + 2.2, .03); kit.material = 'white'; f.block(-h + 4.37, -h + 4.43, v + .05, v + 2.2, .03, .07);
        if (!i) continue;
        kit.material = 'white'; f.block(-h + 3, h + .1, v - .18, v, 0, 1.15);
        kit.material = 'azulejoBlue'; f.block(-h + 3, h + .1, v + .92, v + .97, 1.1, 1.15); f.block(-h + 3, h + .1, v + .1, v + .14, 1.1, 1.15);
        if (!detail) for (let u = -h + 3.02; u < h + .1; u += .15) f.block(u, u + .022, v + .1, v + .95, 1.115, 1.14);
      }
      // The gallery runs on over the shops along the first bay of the street.
      for (const i of [1, 2]) { const v = deck + 3.2 * i; kit.material = 'white'; street.block(6.4, 9.6, v - .18, v, 0, 1.05);
        kit.material = 'azulejoBlue'; street.block(6.4, 9.6, v + .92, v + .97, 1, 1.05); if (!detail) for (let u = 6.42; u < 9.6; u += .15) street.block(u, u + .022, v + .05, v + .95, 1.015, 1.04); }
      // Pink plaster to the stairs, open where the lights are.
      kit.material = 'rose';
      const ends = [0, 2.42, 3.58, 6.62, 7.78, stairs.l - 3.25];
      for (let i = 0; i < 6; i += 2) stairs.block(ends[i], ends[i + 1], deck, deck + 9.4, 0, .02);
      for (const u of [2.42, 6.62]) for (let i = 0; i < 4; i++) { const v = levels[i + 1] ?? y + 4.7 + 3.2 * i; stairs.block(u, u + 1.16, i ? v - 3.2 + 2.2 : deck, i < 3 ? v + .78 : deck + 9.4, 0, .02); }
    } }],
  // 5368, nº 37-A and 37-B. Two garages with brown leaves under the parapet of a terrace, a lean-to of cement round the corner.
  [2092931810, { floors: [3.5],
    rows: { 0: [[1.95, 5.5].map(u => ({ u, half: 1.35, y0: 0, y1: 2.5, pane: 'door' as const, colour: 'timberDark', blind: true, surveyedEntry: true }))], 1: [none],
      2: [[boards(1.2, .4, 2, 'doorGreen'), boards(2.6, .4, 2, 'timberDark')]], 3: [none], 4: [none] },
    look: { wall: 'rose', low: 'limeGrey', band: 'limeGrey', wide: .06 },
    draw: ({ kit, side, y }) => {
      const f = side(0), deck = 75.7;
      kit.material = 'limeDark'; f.block(0, f.l, deck - .12, deck + .1, 0, .1);
      for (const [k, a, b] of [[0, 0, 3.1], [0, 4.9, 7.55], [1, 0, 1.4], [2, 0, 4], [4, 0, 6.3]]) { const s = side(k); kit.material = 'limeDark'; s.slab(a, Math.min(b, s.l), deck, deck + 1, -.22, 0); }
      kit.material = 'rose'; f.block(.5, 2.7, deck + .28, deck + .8, 0, .02); f.block(5.3, 7.2, deck + .28, deck + .8, 0, .02);
      kit.material = 'iron'; f.slab(3.1, 4.9, deck + .05, deck + .95, -.12, -.08);
      kit.material = 'limeGrey'; f.block(3.35, 4.1, y - 1.2, y + 1.3, 0, .03);
    } }],
  // 2428, nº 38. A drum of glass over the entry at the corner, pale walls, a blank gable down the lane with balconies on both sides of it.
  [1359371722, { floors: [2.65, 2.65, 2.65, 2.6],
    rows: {
      0: [[w(2.4, .65, 1.05, 2.05, { grid: [3, 1], guard: true, fullGuard: true }), w(6.4, .5, 1.05, 2.05, { grid: [2, 1], guard: true, fullGuard: true }), w(10.3, .45, 1.05, 2, { grid: [2, 1], guard: true, fullGuard: true })],
        ...times(3, i => [i === 1 ? w(2.4, .65, .9, 2.1, { grid: [3, 1], frame: 'iron' }) : roll(2.4, .65, .9, 2.1, .97), i === 1 ? w(6.4, .5, .9, 2.1, { grid: [2, 1], frame: 'iron' }) : roll(6.4, .5, .9, 2.1, .6), iron(11.6, .7, 2.15, 9.9, 13.4)])],
      1: times(4, () => none), 6: times(4, () => none),
      5: [[roll(2.2, .75, .8, 2.05, .95), d(5, .55, 2.35, { glazed: true, colour: 'timber' })], ...times(3, i => [i === 1 ? w(2.2, .75, .9, 2.05, { grid: [3, 1], frame: 'azulejoBlue' }) : roll(2.2, .75, .9, 2.05, .8)])],
      2: times(4, i => [w(2.2, .8, .06, 2.2, { pane: 'plain', ...(i ? { balcony: 'iron' as const, rail: [.1, 4.2] as const } : {}) }), w(6, .6, .9, 2.1), w(9, .6, .9, 2.1)]),
    },
    look: { wall: 'limeCream', low: 'limeGrey', band: 'limeGrey', wide: .06 },
    draw: ({ kit, side, round, levels, y, detail }) => {
      const gable = side(1), lane = side(0), inside: P = [-19, -478];
      kit.material = 'white'; gable.block(0, gable.l, y + .4, y + 10.45, 0, .02);
      const drum = round([5, 4.2], [0, .4]) as [number, number][], skin = out(drum, .12, inside);
      kit.material = 'white'; strip(kit, drum, skin, y + 3.1, y + 10.4);
      kit.material = 'pitch'; strip(kit, drum, out(drum, .32, inside), y + 2.5, y + 3.1);
      const e = side(5), g = side(6);
      kit.material = 'glass'; e.panel(5.3, 7.35, y + 4, y + 9.6, .14); g.panel(.05, 1.5, y + 4, y + 9.6, .14);
      kit.material = 'white'; for (const u of [5.3, 5.98, 6.66, 7.3]) e.block(u - .05, u + .05, y + 3.9, y + 9.7, .12, .42); for (const u of [.75, 1.5]) g.block(u - .05, u + .05, y + 3.9, y + 9.7, .12, .42);
      if (!detail) { kit.material = 'iron'; for (let v = y + 4.6; v < y + 9.6; v += .62) { e.block(5.3, 7.35, v, v + .04, .13, .17); g.block(.05, 1.5, v, v + .04, .13, .17); } }
      kit.material = 'limeDark'; e.block(5.75, 7.4, y + .1, y + 1.75, 0, .05); g.block(0, 1.9, y + .1, y + 1.75, 0, .05);
      // Painted screens at the uphill end of the balconies over the lane.
      kit.material = 'azulejoBlue'; for (let i = 1; i < 4; i++) { const v = levels[i] ?? y + 2.65 * i; lane.block(13.3, 13.36, v, v + 1.5, 0, .55); }
    } }],
  // 7766. A garage with a dark roller door under a low tiled roof.
  [1224808161, { floors: [2.1], rows: { 0: [[{ u: 1.95, half: 1.3, y0: 0, y1: 1.95, pane: 'shop', blind: true, rollerDrop: 1, rollerFinish: 'iron', colour: 'iron' }]], 1: [none], 2: [none], 3: [none] },
    look: { wall: 'white', band: 'white', wide: .05 } }],
  // 1783, nº 27. Bare concrete stepping up the lane: bevelled balconies between fins, the way to the garages on the left.
  [1008390799, { parts: true, floors: [2.9, 2.85, 2.85, 2.35],
    rows: {
      0: [[{ u: 2.6, half: 1.55, y0: 0, y1: 2.5, pane: 'dark', own: true, recess: 1.2 }, boards(5.7, .5, 2.05, 'limeGrey'), { u: 7.3, half: .65, y0: 0, y1: 2.6, pane: 'dark', own: true, recess: 1 }, boards(11.9, .5, 2.1, 'limeDark'), boards(16.3, .5, 2.1, 'limeDark')],
        ...times(3, i => [2.6, 6.9, 11.9, 15.4, 19].map(u => roll(u, u > 18 ? .7 : .95, .1, i > 1 ? 1.95 : 2.2, .75)))],
      4: times(3, () => [w(2.6, .6, .9, 2.1), w(6.8, .6, .9, 2.1)]), 2: times(4, () => [w(2.6, .6, .9, 2.1), w(6.8, .6, .9, 2.1)]), 3: times(3, () => none), 1: times(4, () => none), 5: times(3, () => none),
    },
    look: { wall: 'concrete', band: 'concrete', wide: .05 },
    draw: ({ kit, side, y, detail }) => {
      const f = side(0);
      for (let i = 1; i < 4; i++) { const v = y + [0, 2.9, 5.75, 8.6][i]; for (const [a, b] of [[.5, 4.6], [5, 8.8], [9.3, 13.1], [13.5, 17.3], [17.7, 20.6]]) if (i < 3 || a > 9) prow(kit, f, a, b, v, 1.25, detail); }
      kit.material = 'concrete'; for (const u of [.2, 4.8, 9.05, 13.3, 17.5]) f.block(u - .14, u + .14, y - 1.6, y + (u > 9 ? 11 : 9.1), 0, .5);
    } }],
  // 3086. Cream, wine red joinery with a white inner frame, little roofs of tile over the lower openings.
  [352416398, { parts: true, floors: [3.55, 3.55],
    rows: {
      0: [[w(1.9, .62, .7, 2.7, { frame: 'white', grid: [2, 4], transom: true }), d(5.35, .95, 2.85, { colour: 'doorRed', fanlight: true }), w(8.8, .62, .7, 2.7, { frame: 'white', grid: [2, 4], transom: true })], [1.9, 5.35, 8.8].map(u => w(u, .62, .75, 2.5, { frame: 'white', grid: [2, 4], transom: true }))],
      1: [[w(2.6, .55, .7, 2.6, { frame: 'white', grid: [2, 4], transom: true })], [w(2.6, .55, .75, 2.5, { frame: 'white', grid: [2, 4], transom: true })]],
      3: times(2, () => [w(1.9, .55, .7, 2.5, { frame: 'white', grid: [2, 4] }), w(5.3, .55, .7, 2.5, { frame: 'white', grid: [2, 4] })]),
      5: times(2, () => [w(2.6, .5, .8, 2.4, { frame: 'white', grid: [2, 3] })]), 7: [none, none], 8: [none, none], 9: [none, none],
    },
    look: { wall: 'limeSand', band: 'limeGrey', wide: .22, frame: 'white' },
    draw: ({ kit, side, y, detail }) => {
      const f = side(0);
      for (const [u, half, top] of [[1.9, .95, 2.95], [5.35, 1.3, 3.1], [8.8, .95, 2.95]]) {
        kit.material = 'limeGrey'; f.block(u - half, u + half, y + top, y + top + .22, 0, .2);
        kit.material = 'tile'; f.block(u - half - .1, u + half + .1, y + top + .22, y + top + .3, 0, .36);
        if (!detail) for (let v = u - half - .05; v < u + half; v += .2) f.block(v, v + .11, y + top + .3, y + top + .35, 0, .36);
      }
      // Wine red outer frames.
      kit.material = 'doorRed';
      for (const [b, top] of [[y + .7, 2], [y + 4.3, 1.75]]) for (const u of b > y + 1 ? [1.9, 5.35, 8.8] : [1.9, 8.8]) for (const e of [-1, 1]) f.block(Math.min(u + e * .62, u + e * .54), Math.max(u + e * .62, u + e * .54), b, b + top, -.02, .015);
    } }],
  // 3492, nº 69. The lower end of the concrete block on the corner: roller doors under a band of slits, deep balconies above.
  [1319244187, { floors: [2.85, 3, 3, 2.95],
    rows: {
      0: [[{ u: 2.6, half: 1.4, y0: 0, y1: 2.3, pane: 'plain', guard: true, fullGuard: true }, boards(6.4, .5, 2.05, 'limeDark')], ...times(3, () => [roll(2.7, 1, .1, 2.25, .5), roll(7.8, 1, .1, 2.25, .85)])],
      3: [[2.4, 7.2].map(u => ({ u, half: 2.1, y0: 0, y1: 2.1, pane: 'shop' as const, blind: true, rollerDrop: 1, rollerFinish: 'limeGrey', colour: 'limeGrey' })),
        ...times(3, () => [roll(2, .75, .1, 2.2, .3), w(5, .75, .85, 2.15, { grid: [3, 1] }), { u: 8.6, half: 1, y0: .02, y1: 2.6, pane: 'loggia' as const, own: true, recess: 1 }])],
      1: times(4, () => none), 2: times(4, () => none),
    },
    look: { wall: 'concrete', band: 'concrete', wide: .05 },
    draw: ({ kit, side, levels, y, detail }) => {
      const f = side(0), g = side(3);
      for (let i = 1; i < 4; i++) { const v = levels[i] ?? y + 2.85 + 3 * (i - 1); prow(kit, f, .5, 5.1, v, 1.25, detail); prow(kit, f, 5.6, 10.2, v, 1.25, detail); box(kit, g, 7.4, 10, v, .75, 'concrete'); box(kit, g, .5, 3.4, v, .75, 'concrete'); }
      kit.material = 'concrete'; for (const u of [.2, 5.35, 10.5]) f.block(u - .14, u + .14, y - 1.6, y + 11.7, 0, .5);
      if (!detail) { kit.material = 'dark'; for (let u = .6; u < 9.8; u += .3) g.panel(u, u + .17, y + 2.3, y + 2.62, .02); }
    } }],
]);

/** A line set out from the wall, away from a point inside the house. */
function out(line: [number, number][], by: number, inside: P): [number, number][] {
  const normal = (a: P, b: P) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [(b[1] - a[1]) / l, (a[0] - b[0]) / l]; return (inside[0] - a[0]) * n[0] + (inside[1] - a[1]) * n[1] > 0 ? [-n[0], -n[1]] : n; };
  return line.map((p, i) => {
    const m = normal(line[Math.max(0, i - 1)], line[Math.max(1, i)]), n = i < line.length - 1 ? normal(p, line[i + 1]) : m, x = m[0] + n[0], z = m[1] + n[1], k = by * 2 / Math.max(.4, x * x + z * z);
    return [p[0] + x * k, p[1] + z * k];
  });
}
/** A parapet of turned balusters round a slab. */
function balusters(kit: MeshKit, s: Side, a: number, b: number, y: number, deep: number, detail: number) {
  kit.material = 'limeCream';
  s.slab(a, b, y, y + .12, deep - .16, deep); s.slab(a, b, y + .76, y + .9, deep - .18, deep);
  for (const [u, v] of [[a, a + .16], [b - .16, b]]) { s.block(u, v, y, y + .9, deep - .16, deep); s.block(u, v, y + .76, y + .9, 0, deep - .16); s.block(u, v, y, y + .12, 0, deep - .16); }
  if (detail) { s.slab(a, b, y + .12, y + .76, deep - .1, deep - .06); return; }
  for (let u = a + .32; u < b - .25; u += .25) { s.block(u - .035, u + .035, y + .12, y + .76, deep - .12, deep - .05); s.block(u - .065, u + .065, y + .2, y + .46, deep - .15, deep - .02); }
  for (const u of [a, b - .16]) for (let v = .18; v < deep - .25; v += .25) s.block(u + .04, u + .12, y + .12, y + .76, v, v + .08);
}

export const montarroio506Seeds = [...fronts.keys()];
/** The look of a surveyed front, its rows counted from the corner of the plot. */
export const surveyed = (fronts: ReadonlyMap<number, Front>) => (h: House, look: Look): Look => {
  const front = fronts.get(h.seed), ring = h.outline;
  // Without the measured roof the outline still begins at another corner, and the walls would be taken for one another.
  if (!front || !ring || h.front?.from !== 2026 || !h.front.profile?.fullDepth) return look;
  const rows: Record<string, Hole[][] | undefined> = Object.fromEntries(Object.entries(front.rows as Record<number, readonly (readonly Hole[])[]>).map(([k, floors]) => {
    const [a, b] = [ring[+k], ring[(+k + 1) % ring.length]], half = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2;
    return [k, floors.map((row, i) => (row as readonly Hole[]).map(o => {
      const own = o.rail ? { ...o, rail: [o.rail[0] - half, o.rail[1] - half] as const } : o;
      // Shops and doors stand on the pavement: a finer survey of the ground must not swallow them.
      if (i || (o.pane !== 'shop' && o.pane !== 'door')) return own;
      const low = ground(h, +k, o.u - o.half - .1, o.u + o.half + .1, half * 2) + .2;
      return low > o.y0 && low < o.y1 - 1 ? { ...own, y0: low } : own;
    }))];
  }));
  const own = dress(h, look, { ...front, rows: rows as Record<number, Hole[][]> });
  if (!front.parts) return own;
  // A volume may hold only a stretch of the wall: count from the corner of the plot, not of the volume.
  return { ...own, holes: (s, i, l) => {
    const row = s.edge == null ? undefined : rows[s.edge]?.[i];
    if (!row || s.edge == null) return own.holes(s, i, l);
    const [a, b] = [ring[s.edge], ring[(s.edge + 1) % ring.length]], full = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (Math.abs(full - l) < .05) return own.holes(s, i, l);
    const p = s.f.at(-l / 2, 0, 0), start = ((p.x - a[0]) * (b[0] - a[0]) + (p.z - a[1]) * (b[1] - a[1])) / full;
    return row.filter(o => o.u - o.half > start + .1 && o.u + o.half < start + l - .1).map(o => ({ ...o, u: o.u - start - l / 2, ...(o.rail ? { rail: [o.rail[0] + full / 2 - start - l / 2, o.rail[1] + full / 2 - start - l / 2] as const } : {}) }));
  } };
};

export const montarroio506 = surveyed(fronts);

/** The door stands lower or higher than the general rule for a slope puts it: level of the lowest full storey, off the panorama and the laser of the ground. */
const doors: Record<number, number> = { 1926538065: 59.65, 739627175: 70.2, 352416398: 90.5, 1326130773: 62, 2092931810: 72.2, 1319244187: 88.1, 2022356671: 69 };
export const montarroio506House = (h: House): House => {
  if (h.front?.from !== 2026 || !h.front.profile?.fullDepth) return h;
  // The tiles of nº 22 end behind its parapet.
  if (h.seed === 1568408827) return { ...h, eaves: undefined };
  return withFloor(h, doors[h.seed]);
};
/** The highest ground along a wall between two points, over the floor of the house. */
export function ground(h: House, k: number, a: number, b: number, l: number): number {
  const of = (i: number): readonly number[] => { const v = h.land?.[i % h.land.length]; return v == null ? [] : typeof v === 'number' ? [v] : v; };
  const line = [...of(k), ...of(k + 1).slice(0, 1)], n = line.length - 1;
  if (n < 1) return -Infinity;
  const at = (u: number) => { const t = Math.max(0, Math.min(1, u / l)) * n, i = Math.min(n - 1, Math.floor(t)); return line[i] + (line[i + 1] - line[i]) * (t - i); };
  let top = Math.max(at(a), at(b));
  for (let i = 0; i <= n; i++) if (i * l / n > a && i * l / n < b) top = Math.max(top, line[i]);
  return top;
}
/** The same house with its lowest full storey at another level: the ground stays where it was. */
export function withFloor(h: House, floor?: number): House {
  return floor ? { ...h, floor, foot: Math.min(h.foot ?? floor, floor), land: h.land?.map(v => typeof v === 'number' ? v + h.floor - floor : v.map(q => q + h.floor - floor)) } : h;
}
