import type { Front } from './castro479.ts';
import { cornice } from './camilo651.ts';
import type { P } from './city.ts';
import { arc, band } from './evenBand.ts';
import { d, w } from './flores483.ts';
import type { Hole } from './houses.ts';
import { axes, prism, upright } from './machado613.ts';
import { garden } from './milagreLane552.ts';
import { along, arcade, archBand, balusters, blind, boxBalcony, boxes, clad, CUT, eave, frame, ironBalcony, leaf, light, on, paling, PLAIN, plot, pyramid, inward, row, skin, slatBalcony, stack, stair, steps, WHITE, wider, type Kit, type Roof, type Wall } from './marnocoParts.ts';

// Avenida Marnoco e Sousa, 2026 (ticket 662), from its upper end down to nº 39: the villas, the block of red brick, the garages between them.
// Fronts off the Street View of September 2026, laid on the walls of the plots; roofs off the laser of 2024 and the orthophotograph of 2025.
// See dossiers/today/avenida-marnoco-e-sousa/662.md.

// ---- 1602, nº 52 ----
const S1602 = axes([917.7, 365.5], [921.4, 353.2], [910, 356]);
/** Back from a point of the plan to metres along this front and in from it. */
const S1602in = (x: number, z: number): P => { const o = S1602(0, 0), a = S1602(1, 0), b = S1602(0, 1); return [(x - o[0]) * (a[0] - o[0]) + (z - o[1]) * (a[1] - o[1]), (x - o[0]) * (b[0] - o[0]) + (z - o[1]) * (b[1] - o[1])]; };
const PINK: P[] = [[917.7, 365.5], S1602(4.55, 0), S1602(4.55, -.3), S1602(8.5, -.3), S1602(8.5, 0), [921.4, 353.2], [904, 347.8], [899.9, 360.1]];
const CREAM = 'limeCream';
/** Stone work about a window of this villa: jambs on corbels, a round head over every light, a wavy gable with a flower on it. */
const carved = (kit: Kit, f: Wall, u: number, half: number, foot: number, spring: number, lights: number, detail: number, garland = false) => {
  const r = half / lights, n = detail > 1 ? 4 : detail ? 7 : 10, t = .13; kit.material = CREAM;
  for (const s of [-1, 1]) { f.block(Math.min(u + s * half, u + s * (half + t)), Math.max(u + s * half, u + s * (half + t)), foot, spring, 0, .1); f.block(u + s * (half + t / 2) - .12, u + s * (half + t / 2) + .12, foot - .16, foot, 0, .15); f.block(u + s * (half + t / 2) - .1, u + s * (half + t / 2) + .1, spring - .08, spring + .08, 0, .15); }
  for (let i = 0; i < lights; i++) { const c = u - half + r * (2 * i + 1); archBand(kit, f, c, spring, r - .03, .13, CREAM, detail, 0, .1); if (garland && detail < 2) for (const s of [-1, 1]) band(kit, f, arc(c + s * r * .42, spring + r * .42, r * .3, Math.PI, 2 * Math.PI, n), arc(c + s * r * .42, spring + r * .42, r * .44, Math.PI, 2 * Math.PI, n), .02, .09); }
  const top = (x: number) => { const q = Math.abs(x - u) / (half + t); return spring + r + .2 + .42 * Math.max(0, 1 - q) ** 2.2 - .2 * q; }, line = Array.from({ length: 2 * n + 1 }, (_, i) => u - half - t + (half + t) * i / n); kit.material = CREAM;
  band(kit, f, line.map(x => [x, top(x) - .1] as const), line.map(x => [x, top(x)] as const), 0, .12);
  if (detail < 2) { f.block(u - .07, u + .07, spring + r + .6, spring + r + .86, .02, .13); f.block(u - .14, u + .14, spring + r + .68, spring + r + .78, .03, .12); }
};
/** A parapet cut through with rings, on a slab with corbels. */
const pierced = (kit: Kit, f: Wall, a: number, b: number, y0: number, y1: number, at: number, detail: number) => {
  kit.material = CREAM; f.slab(a, b, y0, y0 + .12, at - .08, at + .08); f.slab(a, b, y1 - .12, y1, at - .1, at + .1); if (detail > 1) { f.slab(a, b, y0 + .1, y1 - .1, at - .03, at + .03); return; }
  const n = Math.max(1, Math.round((b - a) / (y1 - y0))), h = (b - a) / n, m = (y0 + y1) / 2, r = Math.min(h, y1 - y0 - .2) / 2;
  for (let i = 0; i < n; i++) { const c = a + h * (i + .5); for (const [from, to] of [[0, Math.PI], [Math.PI, 2 * Math.PI]]) band(kit, f, arc(c, m, r - .09, from, to, detail ? 5 : 8), arc(c, m, r, from, to, detail ? 5 : 8), at - .05, at + .05, false); if (!detail) for (const q of [Math.PI / 2, Math.PI * 7 / 6, Math.PI * 11 / 6]) f.slab(c + Math.cos(q) * r * .52 - .06, c + Math.cos(q) * r * .52 + .06, m + Math.sin(q) * r * .52 - .06, m + Math.sin(q) * r * .52 + .06, at - .05, at + .05); f.slab(c - h / 2, c - h / 2 + .07, y0 + .1, y1 - .1, at - .05, at + .05); }
  f.slab(b - .07, b, y0 + .1, y1 - .1, at - .05, at + .05);
};
const WINE: Partial<Hole> = { frame: 'ironWhite', pane: 'casement', grid: [2, 1] };
/** Two lights side by side, each under its own round head. */
const twin = (u: number, half: number, y0: number, y1: number, more: Partial<Hole> = WINE): Hole[] => [-1, 1].map(s => w(u + s * half / 2, half / 2 - .05, y0, y1, { ...more, rise: half / 2 - .05, grid: [1, 1], own: true }));

// ---- 3054, nº 30: the corner of the tower is cut off ----
const TOWER30: P[] = [[844.8, 465.9], [849.3, 463.1], [848.9, 462.2], [853.4, 459], [851.6, 456.3], [852.61, 455.52], [852.95, 454.1], [851.6, 451.7], [850.7, 452.6], [848.4, 449], [838.4, 455.4]];
// ---- 1484, nº 28: a terrace is let into its east side ----
const S1484 = axes([827, 477.7], [840.2, 469.5], [826, 464]);
const GRANITE: P[] = [[827, 477.7], [840.2, 469.5], S1484(15.5, 6.8), S1484(13, 6.8), S1484(13, 9.2), S1484(15.5, 9.2), [832, 455.8], [818.8, 464]];
// ---- 2345, nº 22: the block alone, without the ruined front of the older house before it ----
const NEW22: P[] = [[754.5, 520.6], [764.9, 516.9], [760.4, 503.3], [749.9, 506.9]];

const BRICK = 'brickRed', CONCRETE = 'limeAsh';
/** A strip of windows one over another between ribs of concrete: blinds over them, concrete between. */
export const ribbonOf = (us: readonly number[], half: number, y0: number, y1: number, drop: number): Hole[] => us.map(u => blind(u, half, y0, y1, drop, { own: true }));
export const between = (kit: Kit, f: Wall, a: number, b: number, heads: readonly number[], sills: readonly number[], top: number, colour: string) => { kit.material = colour; heads.forEach((y, i) => f.block(a, b, y, sills[i + 1] ?? top, 0, .05)); };

const CREAMPOST = 'stoneAncaOld';
export const east = new Map<number, Front>([
  // 1377, nº 54. A long wall of pale stone with dark panels, the door in it; behind it a low white house about a court, a box of dark glass over the terrace.
  [900016640, { floors: [4.3, 3.85], rows: { 0: [[], []], 1: [[], []], 2: [[], []], 3: [[], []], 4: [[], row([2, 4.2, 6.4], .5, .9, 2.4, PLAIN)], 5: [[], []] }, look: { wall: 'limeIce', wide: 0, base: undefined },
    draw: ({ kit, side, detail }) => {
      const f = side(0), stone = 'limeFaint', dark = 'slateDark'; kit.material = stone; f.slab(-.2, 7, 118.3, 123.15, -.35, .02); f.slab(8.9, 18, 118.3, 123.15, -.35, .02); f.slab(7, 8.9, 122.2, 123.15, -.35, .02); f.slab(-.25, 18.05, 123.15, 123.25, -.4, .08);
      kit.material = dark; for (const [a, b] of [[.25, 5.6], [9.5, 17.7]]) { kit.material = dark; f.slab(a, b, 119.25, 122.3, .02, .05); }
      kit.material = 'limeFaint'; for (const [a, b] of [[5.6, 7], [8.9, 9.5]]) f.slab(a, b, 118.4, 122.3, .02, .1); f.slab(5.6, 9.5, 122.2, 123.1, .02, .1);
      kit.material = 'sheetGrey'; f.slab(7, 7.98, 118.7, 122.2, -.3, -.24); kit.material = 'dark'; f.slab(7.98, 8.9, 118.7, 122.2, -.32, -.3);
      if (detail < 2) upright(kit, f.point(-.1, -.15), f.point(17.9, -.15), 123.28, 123.95, 'ironWhite', detail);
      const g = on(kit, plot(f, 6.8, 9.5, -6.5, -5.2), 0); prism(kit, plot(f, 6.8, 9.5, -6.5, -5.2), 122.8, 127, 'slateDark', 'slateDark'); light(kit, g, 1.35, 1.1, 123, 126.6, { frame: 'slateDark', cols: 2 });
      kit.material = 'limeSmoke'; for (const [a, b, v, t] of [[1, 6, 10.9, 128.3], [3, 5, 22, 127.1]]) f.slab(a, b, 126.5, t, -v - .7, -v);
    } }],
  // 1602, nº 52. The pink villa of a later Manueline: a tower in the middle with the door, a pierced balcony, pairs of lights under carved heads.
  [1530259168, { floors: [2.27, 3.55, 4.85, 2.15], rows: {
      0: [[], row([2.25 - .58, 2.25 + .58], .45, .35, 2.05, { ...WINE, rise: .45, own: true }), twin(2.3, .6, .75, 2.15), []], 1: [[], [], [], []],
      2: [[], [leaf(1.95, .58, .05, 2.15, 'doorMaroon', { rise: .58, own: true })], [w(1.95, .6, .1, 2.2, { ...WINE, rise: .3, own: true })], twin(1.95, .6, .1, 1.2)], 3: [[], [], [], []],
      4: [[], row([2.05 - .58, 2.05 + .58], .45, .35, 2.05, { ...WINE, rise: .45, own: true }), twin(2, .6, .75, 2.15), []],
      5: [[], [...twin(3.4, .6, .5, 2), ...twin(9.1, .6, .5, 2), ...twin(14.8, .6, .5, 2)], [...twin(3.4, .6, .75, 2.15), ...twin(9.1, .6, .75, 2.15), ...twin(14.8, .6, .75, 2.15)], []],
      6: [[], row([3, 6.5, 10], .5, .6, 2.3, WINE), row([3, 6.5, 10], .5, .8, 2.4, WINE), []],
      7: [[], [...twin(3.6, .6, .5, 2), ...twin(9.3, .6, .5, 2), ...twin(15, .6, .5, 2)], [...twin(3.6, .6, .75, 2.15), ...twin(9.3, .6, .75, 2.15), ...twin(15, .6, .75, 2.15)], []] },
    look: { wall: 'limeRose', band: CREAM, wide: 0, base: undefined, frame: 'doorMaroon', stripTop: 129.6 },
    draw: ({ kit, side, levels, detail }) => {
      const [, one, two, three] = levels, left = side(0), mid = side(2), right = side(4);
      for (const k of [0, 4, 5, 6, 7]) { const f = side(k); cornice(kit, f, 129.72, .35, CREAM, k === 4 ? 0 : -.35, k === 0 ? f.l : f.l + .35); kit.material = CREAM; f.block(0, f.l, two - .2, two - .03, 0, .08); }
      kit.material = CREAM; for (const k of [1, 2, 3]) side(k).block(0, side(k).l, two - .2, two - .03, 0, .08);
      for (const [f, a, b] of [[left, 2.25, 2.3], [right, 2.05, 2]] as const) {
        carved(kit, f, a, 1.1, one + .25, one + 2.05, 2, detail, true); kit.material = CREAM; f.block(a - 1.25, a + 1.25, one + .2, one + .35, 0, .14); f.block(a - .09, a + .09, one + .35, one + 2.15, 0, .08);
        carved(kit, f, b, .6, two + .1, two + 2.15, 2, detail); pierced(kit, f, b - .62, b + .62, two + .05, two + .74, .07, detail); kit.material = CREAM; f.block(b - .04, b + .04, two + .75, two + 2.3, 0, .06);
      }
      carved(kit, mid, 1.95, .6, one + 1.5, one + 2.15, 1, detail); carved(kit, mid, 1.95, .62, two + 1.5, two + 2.2, 1, detail); frame(kit, mid, 1.95, .6, three + .1, three + 1.55, CREAM, .1);
      kit.material = CREAM; mid.slab(.55, 3.35, two - .3, two - .05, -.02, .8); for (const u of [.8, 2.86]) { mid.slab(u, u + .25, two - .62, two - .3, -.02, .5); mid.slab(u, u + .25, two - .85, two - .62, -.02, .25); }
      pierced(kit, mid, .55, 3.35, two - .05, two + .85, .7, detail); for (const u of [.55, 3.23]) { kit.material = CREAM; mid.slab(u, u + .12, two - .05, two + .85, 0, .7); }
      // the landing before the door and the two flights down along the wall
      kit.material = 'stoneOld'; mid.slab(.9, 3, 118.9, one + .02, -.02, 1.35); pierced(kit, mid, .9, 3, one + .02, one + .85, 1.28, detail);
      stair(kit, mid, .9, -1.9, .72, .55, one + .02, 119.2, 118.9, 12, CREAM, detail); stair(kit, mid, 3, 5.8, .72, .55, one + .02, 119.2, 118.9, 12, CREAM, detail);
      kit.material = 'doorMaroon'; for (const [f, u] of [[left, left.l - .1], [right, .1]] as const) f.block(u - .06, u + .06, 119.1, 129.5, 0, .12);
      // the head of the tower: two stepped gables under a lip of tiles
      for (const [a, b, y] of [[-.15, 1.2, 131.75], [1.2, 3.1, 132.35], [3.1, 4.1, 131.95]]) { kit.material = 'limeRose'; mid.slab(a + .1, b - .05, 131.2, y, -2.2, .01); kit.material = 'tileOld'; mid.slab(a, b, y, y + .12, -2.3, .22); }
      kit.material = CREAM; mid.block(0, mid.l, 130.95, 131.1, 0, .1);
      const at = (x: number, z: number) => S1602in(x, z), tower = [S1602(4.5, .02), S1602(8.5, .02), S1602(8.5, 2.2), S1602(4.5, 2.2)], wing = [S1602(-.3, 5.2), S1602(6, 5.2), S1602(6, 14), S1602(-.3, 14)], north = [S1602(9.5, 7.3), S1602(12.7, 7.3), S1602(12.7, 12.7), S1602(9.5, 12.7)], back = [S1602(3.7, 17.2), S1602(8.4, 17.2), S1602(8.4, 18.75), S1602(3.7, 18.75)];
      skin(kit, tower, 129.6, () => 131.74, 'limeRose', [0]); skin(kit, wing, 129.7, (x, z) => { const [u, v] = at(x, z); return Math.min(130.45 + .28 * v, 135.8 - .28 * v, 136.4 - .5 * u) - .03; }, 'limeRose'); skin(kit, north, 130, () => 132.33, 'doorMaroon'); skin(kit, back, 129.7, () => 132.58, 'limeRose');
      stack(kit, 905.6, 350.5, .35, 130, 133.4);
      const P0: P = [921.5, 366], P1: P = [926.5, 348];
      paling(kit, along(P0, P1, [[-1, 119.75, 118.9], [3.6, 119.85, 118.9]]), detail, { high: 1.7, pier: CREAMPOST, step: 4.6, thick: .24 }); paling(kit, along(P0, P1, [[3.6, 119.85, 118.95], [5.8, 119.85, 118.95]]), detail, { high: 1.6, gate: true, pier: '', sheet: 'iron' }); paling(kit, along(P0, P1, [[5.8, 119.9, 118.9], [17.6, 119.9, 118.6]]), detail, { high: 1.7, pier: CREAMPOST, step: 5.8, thick: .24 });
    } }],
  // 2040, nº 42. White, a loggia of two storeys at the left, dark green shutters.
  [1221811546, { floors: [2.25, 2.95, 2.9], rows: {
      0: [[], row([2.5, 7, 11.5, 16], .55, 1, 2.3), row([2.5, 7, 11.5, 16], .55, 1.05, 2.4)],
      1: [[], [{ u: 2.98, half: 2.75, y0: .05, y1: 2.55, pane: 'loggia', own: true, colour: 'limeOld' }, w(8.27, .6, .2, 2.4, { ...WHITE })], [{ u: 2.98, half: 2.75, y0: .05, y1: 2.5, pane: 'loggia', own: true, colour: 'limeOld' }, w(8.04, .55, 1.2, 2.65, { ...WHITE })]],
      2: [[], row([3, 8, 13], .55, 1, 2.3), row([3, 8, 13], .55, 1.05, 2.4)], 3: [[], row([3], .5, 1, 2.3), row([3], .5, 1.05, 2.4)], 4: [[], [], []], 5: [[], [d(2.4, .5, 2.2, { glazed: true, colour: 'ironWhite' })], row([2.4], .5, 1.05, 2.4)] },
    look: { wall: 'white', band: 'stone', wide: .1, loggiaOpen: true, base: undefined, frame: 'ironWhite' },
    draw: ({ kit, side, levels, detail }) => {
      const f = side(1), [, one, two] = levels, green = 'doorGreen';
      eave(kit, [0, 1, 2, 3, 4, 5].map(k => side(k).point(0)), .6, 128.05, 128.35, 'limeOld', 'limeOld', 'tileOld');
      // the back wall of the loggia, its doors and its window
      light(kit, f, 2.75, .7, two + .1, two + 2.2, { cols: 2, rows: 3, out: -1.06 }); light(kit, f, 5.2, .35, two + .1, two + 2.2, { cols: 1, rows: 3, out: -1.06 }); light(kit, f, 2.9, .85, one + .7, one + 2.1, { cols: 4, rows: 2, out: -1.06 });
      kit.material = green; for (const [a, b] of [[1.5, 2.02], [3.5, 4.02], [4.4, 4.82]]) f.slab(a, b, two + .1, two + 2.2, -1.06, -1); kit.material = 'timberHoney'; f.slab(4.75, 5.5, one + .05, one + 2.1, -1.06, -1);
      kit.material = 'stoneOld'; f.slab(0, 5.95, two - .25, two + .03, -1.1, .12); for (const y of [one, two]) { f.slab(.02, .3, y, y + 2.6, -.28, .02); }
      if (detail < 2) upright(kit, f.point(.25, .02), f.point(5.75, .02), two + .1, two + 1, 'iron', detail);
      // shutters laid back on the wall
      kit.material = green; f.block(6.72, 7.44, two + 1.2, two + 2.65, 0, .06); f.block(8.64, 9.36, two + 1.2, two + 2.65, 0, .06);
      frame(kit, f, 8.04, 1.36, two + 1.15, two + 2.7, 'stone', .1, .1); ironBalcony(kit, f, 7.25, 9.3, .4, one + .17, detail, { slab: 'stone', thick: .22 });
      for (const k of [0, 2]) for (const u of k ? [3, 8, 13] : [2.5, 7, 11.5, 16]) for (const s of [-1, 1]) { kit.material = green; const c = u + s * .98; side(k).block(c - .3, c + .3, two + 1, two + 2.45, 0, .06); }
      steps(kit, f, 5.2, .7, 0, 2.6, one + .03, 119.8, 12, 'stoneOld', detail); kit.material = 'stoneOld'; f.slab(.1, 4.5, one - .25, one + .03, -.1, .1);
      { const [x, z] = side(0).point(12.2, -.5); stack(kit, x, z, .4, 127.8, 131); }
      const A: P = [913, 390], B: P = [919, 373];
      const top = (q: [number, number, number, number][]) => garden(kit, q.map(([x, z, y]) => [x, z, y + 1.15, y - .05] as const), .42, 'hedge');
      for (const [a, b] of [[4.5, 8.4], [10.6, 18.3]]) { const line = along(A, B, [[a, 120.4, 119.2], [b, 120.4, 119]]); paling(kit, line, 2, { wall: 'limeOld', high: .8, pier: CREAMPOST, step: 9, thick: .22 }); top(line); }
      paling(kit, along(A, B, [[8.4, 120.5, 119.5], [10.6, 120.5, 119.5]]), detail, { high: 1, gate: true, pier: '', sheet: 'iron' });
    } }],
  // 2422, nº 34. A pink villa behind a porch of three stone arches with a terrace on it, a little tower of green tiles, a dormer.
  [793269410, { floors: [2.9, 3.3, 3.1], rows: {
      0: [[], [leaf(2.6, .55, .05, 2.3, 'timberDark'), blind(5.75, .95, .05, 2.3, .95), blind(9.2, .95, .05, 2.3, .95)], [w(3.2, 1.25, .05, 2.5, { pane: 'casement', frame: 'ironWhite', grid: [4, 1] }), blind(6.1, .62, .9, 2.5, 1), blind(8.9, 1.1, .05, 2.5, 1)]],
      1: [[], row([3, 9], .55, .9, 2.4), row([3, 9], .55, .9, 2.3)], 2: [[], [], []], 3: [[], [], []], 4: [[], row([2.4], .5, .9, 2.4), row([2.4], .5, .9, 2.3)], 5: [[], [], []], 6: [[], row([2.2, 5.8], .5, .9, 2.4), row([2.2, 5.8], .5, .9, 2.3)], 7: [[], row([2.6, 7.8], .55, .9, 2.4), row([2.6, 7.8], .55, .9, 2.3)], 8: [[], [], []], 9: [[], [], []] },
    look: { wall: 'rose', band: 'stone', wide: .14, base: undefined, frame: 'ironWhite' },
    draw: ({ kit, side, levels, detail }) => {
      const f = side(0), [, one, two] = levels, stone = 'stoneOld'; for (const k of [0, 1, 4, 6, 7]) cornice(kit, side(k), 129.75, .45, 'limeCream');
      // the porch: a floor on a wall, three arches in front and one at either end, the terrace with its balusters
      prism(kit, plot(f, -.15, 11.75, -.02, 3.1), 120, one + .02, stone, 'stone'); kit.material = stone; f.slab(-.25, 11.85, one - .25, one + .02, 2.9, 3.25);
      arcade(kit, f, -.1, 11.7, [[2.25, 1.5], [5.8, 1.5], [9.35, 1.5]], one + .02, 125.2, 1.3, 126.62, 2.72, 3.05, 'stone', detail);
      for (const u of [-.1, 11.4]) { kit.material = 'stone'; f.slab(u, u + .3, 126.3, 126.62, 0, 2.72); f.slab(u, u + .3, one, 126.62, 0, .5); }
      kit.material = stone; for (const u of [.25, 4.02, 7.57, 11.35]) { f.slab(u - .32, u + .32, 125.05, 125.25, 2.66, 3.12); f.slab(u - .45, u + .45, 126.4, 126.72, 2.7, 3.4); f.slab(u - .3, u + .3, 126.1, 126.4, 2.7, 3.25); }
      for (const c of [2.25, 5.8, 9.35]) archBand(kit, f, c, 125.2, 1.5, .2, stone, detail, 3.05, 3.1, 1.3 / 1.5);
      prism(kit, plot(f, -.2, 11.8, -.02, 3.2), 126.62, two + .12, stone, 'stone', 'limeCream');
      for (const [a, b] of [[.5, 3.7], [4.35, 7.25], [7.9, 11.1]]) balusters(kit, f, a, b, 2.88, one + .02, one + .78, 'limeCream', detail); balusters(kit, f, -.1, 11.7, 3, two + .12, two + .78, 'limeCream', detail); kit.material = 'limeCream'; for (const u of [-.12, 3.8, 7.35, 11.28]) f.slab(u, u + .45, two + .1, two + .82, 2.76, 3.22);
      for (const s of [0, 11.55]) { kit.material = 'limeCream'; f.slab(s, s + .12, two + .12, two + .78, 0, 2.9); }
      stair(kit, f, -.15, -3.1, 2.3, .7, one + .02, 120.5, 120, 15, stone, detail);
      // the tower in green tiles and its three lights
      const box = plot(f, .35, 4.45, -5.9, -1.3), t = on(kit, box, 0); prism(kit, box, 129.5, 133.45, 'tileGreen', 'tileOld'); pyramid(kit, box, 133.45, 135.1, 'tileOld'); kit.material = 'limeOld'; t.block(.75, 3.35, 131.1, 131.25, 0, .12); t.block(.8, 3.3, 131.25, 132.3, 0, .05);
      for (const c of [1.25, 2.05, 2.85]) { light(kit, t, c, .28, 131.3, 132.25, { out: .055 }); archBand(kit, t, c, 132.25, .28, .14, 'limeOld', detail, .0, .08); kit.material = 'glass'; const n = 8; band(kit, t, arc(c, 132.25, .28, Math.PI, 0, n).map(([x]) => [x, 132.25] as const), arc(c, 132.25, .28, Math.PI, 0, n), 0, .06); }
      { const [x, z] = f.point(2.4, -3.6); kit.material = 'iron'; prism(kit, [[x - .05, z - .05], [x + .05, z - .05], [x + .05, z + .05], [x - .05, z + .05]], 135, 137, 'iron', 'iron'); const v = on(kit, [[x - .5, z], [x + .5, z], [x + .5, z + .05], [x - .5, z + .05]], 0); v.slab(0, 1, 136.1, 136.16, -.03, .03); v.slab(.1, .42, 136.2, 136.75, -.02, .02); }
      const dorm = plot(f, 6.6, 8.1, -3, -1), q = on(kit, dorm, 0); prism(kit, dorm, 130, 131.5, 'limeCream', 'tileOld'); pyramid(kit, dorm, 131.5, 132.1, 'tileOld', .25); light(kit, q, .75, .45, 130.5, 131.35);
      { const [x, z] = f.point(9, -10.7); stack(kit, x, z, .5, 130, 135.5, 'limeCream'); }
      const A: P = [881, 448], B: P = [899, 414]; paling(kit, along(A, B, [[7, 121.05, 119.5], [27.3, 121.1, 119.8]]), detail, { wall: 'stoneBuff', high: 1.35, pier: 'slateDark', iron: 'iron', sheet: 'slateDark', step: 4.9, over: .02 });
      paling(kit, along(A, B, [[27.5, 121.1, 119.8], [32.5, 121.1, 119.9]]), detail, { high: 1.35, gate: true, pier: CREAMPOST, sheet: 'slateDark', step: 5, thick: .32, over: .1 });
    } }],
  // 3054, nº 30. The white house with the great round window of three lights, tiles under the windows, an eight-sided tower at the door.
  [201651436, { floors: [3.55, 4.15, 3.55, 3.05], rows: {
      0: [[], [w(1.15, .5, .5, 1.95, { frame: 'ironWhite', pane: 'lattice', own: true }), w(2.66, .78, .5, 2.75, { frame: 'ironWhite', pane: 'casement', grid: [2, 1], own: true }), w(4.17, .5, .5, 1.95, { frame: 'ironWhite', pane: 'lattice', own: true })], row([1.9, 3.42], .6, .6, 2.6, { ...PLAIN, rise: .22, own: true }), row([1.95, 3.35], .48, .55, 2.2, PLAIN)],
      1: [[], [], [], []], 2: [[w(2.7, .6, 1.2, 2.2, { pane: 'shutter', colour: 'timberDark', frame: 'stone' })], [w(2.7, .8, .4, 2.55, { frame: 'ironWhite', pane: 'casement', grid: [3, 1], transom: true })], [w(2.7, .8, .35, 2.55, { frame: 'ironWhite', pane: 'casement', grid: [3, 1], transom: true })], []],
      3: [[], [w(1.7, .35, .4, 2.5, PLAIN)], [w(1.7, .35, .8, 2.35, { ...PLAIN, rise: .35 })], []], 4: [[], [leaf(.72, .5, .1, 2.35, 'timberHoney')], [w(.72, .45, .4, 2.3, PLAIN)], [w(.72, .42, .15, 2.5, PLAIN)]],
      5: [[], [], [w(.72, .3, .4, 2.3, PLAIN)], [w(.72, .3, .15, 2.5, PLAIN)]], 6: [[], [w(1.3, .35, .5, 2.4, PLAIN)], [w(1.3, .35, .4, 2.3, PLAIN)], [w(1.3, .35, .15, 2.5, PLAIN)]], 7: [[], [], [], []], 8: [[], [], [], []],
      9: [[], row([3], .5, .7, 2.5, PLAIN), row([3], .5, .6, 2.4, PLAIN), []], 10: [[], row([2.2, 5.8, 9.8], .48, .7, 2.5, PLAIN), [w(2.2, .48, .6, 2.4, PLAIN), w(6.1, .5, .6, 2.6, PLAIN), w(9.8, .48, .6, 2.5, PLAIN)], [w(9.8, .45, .1, 2.3, PLAIN)]] },
    // (the two walls of the lower part end under its own roof; their windows and mouldings stay where they were measured)
    look: { wall: 'white', band: 'limeFaint', wide: .13, base: ['stoneAncaOld', 2.9], frame: 'ironWhite', stripTop: 128, eavesDrop: { 2: .001, 3: .001 } },
    draw: ({ kit, side, levels, detail }) => {
      const f = side(0), m = side(2), [, one, two, three] = levels, stone = 'limeFaint';
      // the round window: two sides of a ring that stop at a taller light in the middle
      const c = 2.66, y = one + 1, R = 2.15, n = detail > 1 ? 6 : 14, from = (s: number) => s < 0 ? [Math.PI * 1.08, Math.PI * .585] : [-.08 * Math.PI, Math.PI * .415]; kit.material = stone;
      for (const s of [-1, 1]) { const [a, b] = from(s); band(kit, f, arc(c, y, R - .32, a, b, n), arc(c, y, R, a, b, n), 0, .12); f.block(c + s * .92 - .14, c + s * .92 + .14, one + .45, one + 3, 0, .12); }
      f.block(c - 1.05, c + 1.05, one + 2.78, one + 3.1, 0, .14); f.block(c - .72, c + .72, one + 3.1, one + 3.3, 0, .1); f.block(c - R - .05, c + R + .05, one + .3, one + .5, 0, .2);
      for (const s of [-1, 1]) { kit.material = 'ironWhite'; const r = R - .34, line = Array.from({ length: 9 }, (_, i) => c + s * (1.07 + (r - 1.1) * i / 8)).sort((p, q) => p - q), h = (x: number) => Math.sqrt(Math.max(0, r * r - (x - c) ** 2)); band(kit, f, line.map(x => [x, Math.max(one + .5, y - h(x))] as const), line.map(x => [x, y + h(x)] as const), .012, .03); }
      kit.material = 'azulejoStraw'; for (const s of [-1, 1]) f.block(Math.min(c + s * .75, c + s * 1.5), Math.max(c + s * .75, c + s * 1.5), one - .25, one + .3, 0, .04);
      // the pair of the first floor with its columns and the panel of tiles, the pair of the second
      kit.material = stone; for (const u of [1.14, 2.66, 4.18]) { f.block(u - .11, u + .11, two + .55, two + 2.55, 0, .16); f.block(u - .17, u + .17, two + 2.35, two + 2.6, 0, .2); } f.block(.95, 4.37, two + .42, two + .58, 0, .24);
      { const line = Array.from({ length: 11 }, (_, i) => .85 + 3.62 * i / 10), h = (x: number) => two + 2.72 + .38 * (1 - ((x - 2.66) / 1.81) ** 2); band(kit, f, line.map(x => [x, h(x)] as const), line.map(x => [x, h(x) + .2] as const), 0, .2); }
      kit.material = 'azulejoStraw'; f.block(1.05, 4.27, two - .35, two + .42, 0, .04); if (detail < 2) for (let i = 0; i < 9; i++) { const u = 1.25 + i * .355; kit.material = i % 2 ? 'azulejoTeal' : 'azulejo'; f.block(u - .1, u + .1, two - .07, two + .13, .04, .05); f.block(u - .05, u + .05, two - .17, two + .23, .04, .052); } kit.material = 'limeOchre'; for (const y of [two - .35, two + .36]) f.block(1.05, 4.27, y, y + .05, 0, .05); kit.material = 'azulejoStraw'; f.block(1.3, 2.5, three + .05, three + .42, 0, .04); f.block(2.8, 4, three + .05, three + .42, 0, .04);
      kit.material = stone; f.block(1.25, 4.05, three + .42, three + .55, 0, .14); f.block(1.3, 4, three + 2.3, three + 2.46, 0, .12);
      for (const [k, top] of [[0, 131.5], [2, 129.35], [10, 128.9]] as const) cornice(kit, side(k), top, k === 10 ? .2 : .38, 'limeOld', k === 2 ? 0 : -.38, side(k).l + (k === 2 ? .1 : .38));
      { const g = side(10), [p, q] = [g.point(g.l, 0), side(0).point(side(0).l, 0)], b = axes(p, q, side(4).point(0)); skin(kit, [b(9.15, 4.56), b(10.8, 4.56), b(13.2, 8.35), b(9.15, 8.35)], 128.2, () => 131.47, 'white', [1]);
        skin(kit, [b(.05, .05), b(5.33, .05), b(5.33, 12.2), b(.05, 12.2)], 128, (x, z) => Math.min(131.35, 134.5 - .52 * inward(on(kit, [p, q, side(4).point(0)], 0), x, z)[1]), 'white', [0, 2, 3]); }
      // the front of the lower part goes up before its roof to the cornice, which turns the corner
      { const r = side(3), jog = side(1); kit.material = 'white'; jog.slab(0, jog.l, 120.1, 131.3, -.1, .012); m.slab(0, m.l, 128.1, 129.02, -.3, 0); m.slab(0, m.l + .05, 128.42, 129.02, -.3, .055); r.slab(0, .6, 128.42, 129.02, -.3, .055); cornice(kit, r, 129.35, .38, 'limeOld', -.38, .75);
        // behind it the side wall goes up with the slope to the tower, a thin edge of tiles on top
        const us = [0, .35, r.l], rake = (u: number) => Math.max(129.02, 128.9 + .55 * u); kit.material = 'white'; band(kit, r, us.map(u => [u, 128.1] as const), us.map(u => [u, rake(u)] as const), -.34, .045);
        const vs = [.62, r.l]; kit.material = 'tile'; band(kit, r, vs.map(u => [u, rake(u)] as const), vs.map(u => [u, rake(u) + .09] as const), -.36, .1); }
      { const g = side(10), a = g.l - 5.4; cornice(kit, g, 131.5, .3, 'limeOld', a, g.l + .3); }
      // carved heads over the two windows of the lower part
      kit.material = stone; for (const t of [one + 2.55, two + 2.55]) { const line = Array.from({ length: 11 }, (_, i) => 1.7 + 2 * i / 10), h = (x: number) => t + .24 + .34 * Math.max(0, 1 - ((x - 2.7) / .62) ** 2); band(kit, m, line.map(x => [x, t + .06] as const), line.map(x => [x, h(x)] as const), 0, .12); m.block(1.55, 1.85, t - .35, t + .25, 0, .1); m.block(3.55, 3.85, t - .35, t + .25, 0, .1); m.block(1.6, 3.8, t - 2.35, t - 2.2, 0, .14); }
      { const g = side(10), [p, q] = [g.point(g.l, 0), side(0).point(side(0).l, 0)], b = axes(p, q, side(4).point(0))  , block = [b(.05, .05), b(5.25, .05), b(5.25, 5.1), b(.05, 5.1)]; skin(kit, block, 128, (x, z) => { const [u] = inward(on(kit, [p, q, side(4).point(0)], 0), x, z); return 131.4 + .6 * u - .05 > 133 ? 131.3 : Math.min(131.3, 131.4 + .6 * u); }, 'white', [0, 1, 3]); }
      // the upright edge of the roof plane at the corner of the tower would show as a strip of tiles: the wall goes round it
      { const e: P = [-.85, .53], c: P = [851.65, 451.97], q = (u: number, v: number): P => [c[0] + e[0] * u + e[1] * v, c[1] + e[1] * u - e[0] * v]; prism(kit, [q(-.14, -.137), q(.2, -.137), q(.2, .145), q(-.14, .145)], 128.1, 131.3, 'white', 'white', 'white'); }
      // the tower: a cornice, the balcony round its top storey
      // eight-sided by the air photograph of 2025; its three sides towards the house stand over the block behind and are a guess
      const ring = [4, 5, 6, 7].map(k => side(k).point(0)), all: P[] = [...ring, [850.25, 452.68], [849.55, 454.15], [849.9, 455.75], [850.7, 456.5]]; eave(kit, all, .4, 131.35, 131.6, 'limeOld'); eave(kit, all, .25, 131.1, 131.35, 'limeOld'); prism(kit, wider(all, .1), 130.81, 131.1, 'white', 'white', 'white'); kit.material = 'white'; side(4).slab(-.05, .36, 130.25, 130.82, -.1, .1); pyramid(kit, all, 131.62, 132.7, 'tile', .3);
      const edge = wider(all, .75); prism(kit, edge, three - .2, three, 'limeOld', 'limeFaint', 'limeOld'); prism(kit, wider(all, .4), three - .5, three - .2, 'limeOld', 'limeFaint', 'limeOld'); if (detail < 2) for (const i of [0, 1, 2]) upright(kit, edge[i], edge[i + 1], three + .08, three + .95, 'iron', detail);
      // behind the balcony a white strip of terrace lies before the end of the low roof (air photograph of 2025): that end is a white wall up to its thin edge of tiles. GUESSED: the railing goes on round the strip
      { const e = side(8), h = (u: number) => 128.18 + .52 * Math.max(0, 4 - u); kit.material = 'white'; band(kit, e, [-.1, 4, e.l + .1].map(u => [u, 128] as const), [-.1, 4, e.l + .1].map(u => [u, h(u)] as const), -.7, -.52); kit.material = 'tile'; band(kit, e, [-.1, 4].map(u => [u, h(u)] as const), [-.1, 4].map(u => [u, h(u) + .09] as const), -1, -.48);
        if (detail < 2) { const end = e.point(e.l - .06, -.06); for (const [a, b] of [[edge[3], e.point(.25, .1)], [e.point(.25, .1), end], [end, e.point(e.l - .06, -.52)]] as const) upright(kit, a, b, 128.28, three + .95, 'iron', detail); } }
      // the block between the tower and the house is under tiles too
      prism(kit, [[851.56, 456.32], [851.6, 451.84], [848.16, 453.98], [850.16, 457.19]], 131.46, 131.58, 'tile', 'tile');
      const door = side(4); steps(kit, door, .7, 1, 0, 3, one + .02, 117.9, 15, 'stone', detail);
      const back = side(10); ironBalcony(kit, back, 9, 10.6, .7, three + .02, detail, { brackets: 2 });
      const A: P = [823, 487], B: P = [858, 467], line = (q: readonly (readonly [number, number, number])[]) => along(A, B, q);
      paling(kit, line([[30.6, 119.15, 117.2], [39, 119.1, 117.6]]), detail, { high: 1.25, pier: CREAMPOST, step: 4.2, thick: .28 }); paling(kit, line([[39.1, 119, 118.3], [41, 119, 118.4]]), detail, { high: 1.15, gate: true, pier: '', sheet: 'iron' }); paling(kit, line([[41, 119.15, 117.8], [49, 119.5, 118]]), detail, { high: 1.2, pier: CREAMPOST, step: 4, thick: .28 });
    } }],
  // 1484, nº 28. White over rough stone: two arches of a porch, a loggia with round columns over it, a long iron balcony on corbels.
  [59981135, { floors: [3.45, 3.55, 3.05], rows: {
      0: [[w(8.78, .62, 2.25 - .05, 2.85, { ...WHITE, grille: 'bars' })], [{ u: 1.98, half: 1.38, y0: .05, y1: 2.05, rise: 1.15, pane: 'loggia', own: true, colour: 'limeOld' }, { u: 5.5, half: 1.3, y0: .95, y1: 2.05, rise: 1.1, pane: 'loggia', own: true, colour: 'limeOld' }, w(8.78, .63, .95, 2.35, { ...WHITE, grid: [3, 3] }), w(13.8, .63, .95, 2.35, { ...WHITE, grid: [3, 3] })], [{ u: 3.5, half: 3.35, y0: 1, y1: 2.75, pane: 'loggia', own: true, colour: 'limeOld' }, w(11.4, 1.02, .25, 2.6, { ...WHITE, grid: [4, 3] })]],
      1: [[], row([2.2, 4.8], .55, .95, 2.35), row([2.2, 4.8], .55, .95, 2.35)], 2: [[], [], []], 3: [[], [d(1.2, .5, 2.2, { glazed: true, colour: 'ironWhite' })], row([1.2], .5, .95, 2.35)], 4: [[], [], []], 5: [[], row([3.4], .55, .95, 2.35), row([3.4], .55, .95, 2.35)],
      6: [[], row([3, 7.7, 12.4], .55, .95, 2.35), row([3, 7.7, 12.4], .55, .95, 2.35)], 7: [[], [w(2.6, .5, .95, 2.35, WHITE), w(7.2, .6, .95, 2.35, WHITE), w(11.6, .5, .95, 2.35, WHITE)], [w(3.5, .5, .95, 2.35, WHITE), w(6.5, .3, 1.4, 2.2, WHITE), w(8, .3, 1.4, 2.2, WHITE), w(11.9, .75, .95, 2.4, { ...WHITE, grid: [3, 3] })]] },
    look: { wall: 'white', band: 'limeFaint', wide: .22, loggiaOpen: true, base: undefined, frame: 'ironWhite' },
    draw: ({ kit, side, levels, detail }) => {
      const f = side(0), [, one, two] = levels, rough = 'stoneAncaOld', fine = 'limeFaint', e = 126.55;
      const holes = boxes([[w(8.78, .62, 2.2, 2.85)], [w(8.78, .63, .95, 2.35), w(13.8, .63, .95, 2.35)], [w(11.4, 1.02, .25, 2.6)]], levels, .02); clad(kit, f, holes, 7.1, f.l, 115.9, two - .55, .06, fine); kit.material = rough; f.block(7.05, f.l, two - .6, two - .12, 0, .16); clad(kit, f, boxes([[], [], [w(11.4, 1.02, .25, 2.6)]], levels, .02), 10.05, 12.75, two + .2, two + 2.95, .05, rough);
      // the two arches of the porch in rough stone
      const down = 115.9, sp = one + 2.05; kit.material = rough; f.block(0, .6, down, sp, 0, .1); f.block(3.36, 4.2, down, sp, 0, .1); f.block(6.8, 7.08, down, sp, 0, .1); f.block(.6, 3.36, down, one + .05, 0, .1); f.block(4.2, 6.8, down, one + .95, 0, .1); archBand(kit, f, 1.98, sp, 1.38, .5, rough, detail, 0, .1, 1.15 / 1.38); archBand(kit, f, 5.5, sp, 1.3, .5, rough, detail, 0, .1, 1.1 / 1.3);
      kit.material = 'stone'; f.block(4.1, 6.9, one + .88, one + 1, -.12, .14); f.block(.1, 6.95, two + .92, two + 1.04, -.15, .08);
      // inside: the door, the barred window; over them the windows of the loggia, its two columns
      light(kit, f, 2.6, .55, one + .9, one + 2.5, { out: -1.06, rows: 2 }); kit.material = 'iron'; if (detail < 2) upright(kit, f.point(2.05, -.98), f.point(3.15, -.98), one + .9, one + 2.5, 'iron', detail); kit.material = 'timberDark'; f.slab(6.05, 6.75, one + .05, one + 2.2, -1.06, -1);
      for (const u of [2.5, 5.9]) { light(kit, f, u, .7, two + .2, two + 2.2, { out: -1.06, cols: 4, rows: 2 }); }
      for (const u of [.4, 3.75]) { const [x, z] = f.point(u, -.22), r = .17, m = detail ? 6 : 12; prism(kit, Array.from({ length: m }, (_, i): P => [x + Math.cos(i / m * 2 * Math.PI) * r, z + Math.sin(i / m * 2 * Math.PI) * r]), two + 1.02, two + 2.6, 'stone', 'stone'); kit.material = 'stone'; f.slab(u - .27, u + .27, two + 2.58, two + 2.76, -.48, .03); f.slab(u - .24, u + .24, two + 1, two + 1.14, -.46, .02); }
      // the white teeth under the red edge of the tiles
      for (let k = 0; k < 8; k++) { if (k === 2 || k === 3 || k === 4) continue; const s = side(k); kit.material = 'white'; s.slab(-.3, s.l + .3, e - .25, e - .02, -.1, .28); kit.material = 'tile'; if (!detail) for (let u = 0; u < s.l; u += .32) s.slab(u, u + .16, e - .14, e - .02, .28, .36); }
      // the long balcony, the corbels under it, the sills on brackets
      ironBalcony(kit, f, 9.55, 13.45, .85, two + .22, detail, { slab: 'stone', brackets: 0 }); kit.material = fine; for (const u of [7.25, 9.9, 12.5, 15.05]) { f.slab(u - .3, u + .3, two - .62, two - .1, 0, .42); f.slab(u - .25, u + .25, two - .9, two - .62, 0, .2); } for (const u of [10.3, 12.7]) f.slab(u - .35, u + .35, two - .22, two + .02, 0, .5);
      kit.material = 'limeOld'; for (const u of [8.78, 13.8]) { f.slab(u - 1.05, u + 1.05, one + .62, one + .85, 0, .34); for (const s of [-.7, .7]) f.slab(u + s - .14, u + s + .14, one + .4, one + .62, 0, .22); }
      stair(kit, f, .6, -2.9, .65, .55, one + .05, 117.3, 115.7, 16, rough, detail); kit.material = rough; f.slab(.55, 3.4, 115.8, one + .05, 0, 1.25); garden(kit, [[...f.point(1.2, 1.25), one + .95, 115.8], [...f.point(3.4, 1.25), one + .95, 115.8]], .12, rough);
      prism(kit, [S1484(13, 6.8), S1484(15.5, 6.8), S1484(15.5, 9.2), S1484(13, 9.2)], 116, two - .5, 'white', 'stoneOld'); { const a = S1484(15.45, 6.85), b = S1484(15.45, 9.15); if (detail < 2) upright(kit, a, b, two - .45, two + .5, 'iron', detail); }
      for (const [u, v, r, t] of [[14.2, 13.8, .42, 129.9], [4, 7.5, .34, 130.6], [1, 9.5, .25, 128.3], [9.5, 15.2, .22, 128.4]]) { const [x, z] = S1484(u, v); stack(kit, x, z, r, 126.6, t, 'white', 'white'); }
      const A: P = [823, 487], B: P = [858, 467]; garden(kit, along(A, B, [[3.4, 118.5, 114.6], [22, 118.55, 116.2], [30.6, 118.75, 117]]), .22, 'dressedPale'); garden(kit, along(A, B, [[3.3, 118.62, 118.5], [22, 118.67, 118.55], [30.7, 118.87, 118.75]]), .28, 'stoneOld'); garden(kit, along([822.4, 485.7], [857.4, 465.7], [[5, 119.35, 118.3], [20, 119.4, 118.3]]), .5, 'hedge'); prism(kit, plot(on(kit, [A, B, [840, 460]], 0), 21.9, 22.6, -.45, .12), 116, 118.95, rough, 'stoneOld');

    } }],
  // 5437. The narrow annex behind the white wall, its gable to the avenue; the wall itself with a grey foot, the green gate.
  [348471869, { floors: [3.3], rows: { 0: [row([1.4], .4, 1.3, 2.1)], 1: [[3.5, 8.5, 13.5].map(u => w(u, .5, 1.6, 2.5, PLAIN))], 2: [[]], 3: [[4, 10, 16].map(u => w(u, .5, 1.1, 2.3, PLAIN))] }, look: { wall: 'white', band: 'stone', wide: .1, base: undefined },
    draw: ({ kit }) => {
      const line: [number, number, number, number][] = [[792.9, 467.9, 117.05, 113.4], [796.6, 481.5, 117.1, 113.3], [800.2, 494.5, 117.15, 113.2], [803.6, 497.4, 117.25, 113.2], [813, 492.2, 117.6, 114], [823.2, 486.6, 117.9, 114.8]]; garden(kit, line, .14, 'white'); /* from the last post of the fence of 2029 it turns in between the two gardens */ garden(kit, [[793, 467.95, 117.05, 113.4], [796.4, 466.85, 117.2, 113.6]], .14, 'white'); garden(kit, [[796.4, 466.85, 116.8, 113.6], [798.1, 466.25, 116.8, 113.8]], .14, 'white');
      garden(kit, line.map(([x, z, , foot], i) => [x + (i < 2 ? -.05 : .03), z + (i < 2 ? .01 : .05), foot + 1.05, foot] as const), .13, 'limeSmoke'); garden(kit, [[823.3, 486.5, 117.8, 115.2], [825.6, 485.2, 117.8, 115.3]], .04, 'gateGreen');
    } }],
  // 545, nº 26. Four storeys of red brick between ribs and bands of pale concrete, boxes of balconies, the bays at the corner.
  [747819626, { floors: [2.76, 2.95, 2.95, 2.95, 2.39], rows: {
      0: [0, 1, 2, 3, 4].map(i => i ? [...ribbonOf([3.05, 4.5], .5, .95, 2.25, [.5, .7, .4, .6][i - 1]), blind(9.2, .85, .1, 2.25, .55), blind(11.1, .7, .1, 2.25, .2)].map(o => i === 4 ? { ...o, y1: 2 } : o) : [w(3.8, 1.2, 1.1, 2.6, { ...PLAIN, grille: 'bars' }), w(10, 1.7, 1, 2.6, { ...PLAIN, grille: 'bars' })]), 1: [[], [], [], [], []],
      2: [[], ...[1, 2, 3, 4].map(i => [blind(1.3, .8, .9, i === 4 ? 2 : 2.25, [.5, .5, .3, .2][i - 1], { own: true })])], 3: [[], ...[1, 2, 3, 4].map(i => [blind(1, .55, .9, i === 4 ? 2 : 2.25, .4, { own: true }), blind(5.4, 1, .9, i === 4 ? 2 : 2.25, .5, { own: true })])], 4: [[], ...[1, 2, 3, 4].map(() => row([3.6], .4, 1, 1.9, PLAIN))],
      5: [[], ...[1, 2, 3, 4].map(i => [blind(1.7, 1.1, .1, i === 4 ? 2 : 2.2, .1), blind(4.6, .55, .9, i === 4 ? 2 : 2.2, .5, { own: true }), blind(8.6, .7, .9, i === 4 ? 2 : 2.2, .5), blind(12, .7, .9, i === 4 ? 2 : 2.2, .3), blind(16, 1.1, .1, i === 4 ? 2 : 2.2, .4)])],
      6: [[], ...[1, 2, 3, 4].map(() => row([4, 7.2, 10.4], .6, .9, 2, PLAIN))], 7: [[], ...[1, 2, 3, 4].map(() => row([2.1], .6, .9, 2, PLAIN))], 19: [[], ...[1, 2, 3, 4].map(() => row([3.5, 7.5, 11.5], .55, .9, 2, PLAIN))] },
    look: { wall: BRICK, band: CONCRETE, wide: .06, base: undefined, frame: 'ironWhite' },
    draw: ({ kit, side, levels, detail }) => {
      const top = 125.55, f = side(0), up = levels.slice(1), heads = (y1: number) => up.map((v, i) => v + (i === 3 ? 2 : y1)), sills = (y0: number) => up.map(v => v + y0);
      for (let k = 0; k < 20; k++) { const s = side(k); kit.material = CONCRETE; const from = [8, 10, 12, 14, 16, 17].includes(k) ? 124.95 : 124.15; s.slab(-.06, s.l + .06, from, top, -.25, .12); }
      // the strip with the rib in the middle, the bays at the corner, in concrete between the windows
      between(kit, f, 2.5, 5.05, heads(2.25), sills(.95), top, CONCRETE); kit.material = CONCRETE; f.slab(3.62, 3.95, 113.2, 126.1, -.1, .28); f.block(2.35, 2.52, 112.6, 124.2, 0, .1); f.block(5.03, 5.2, 112.6, 124.2, 0, .1); f.block(2.5, 5.05, up[0] - .35, up[0] + .95, 0, .05);
      for (const [k, a, b] of [[2, .35, 2.25], [3, .3, 1.7], [3, 4.2, 6.6], [5, 3.9, 5.3]] as const) { const s = side(k); between(kit, s, a, b, heads(2.25), sills(.9), top, CONCRETE); kit.material = CONCRETE; for (const u of [a, b]) s.block(u - .1, u + .1, 113, 124.2, 0, .14); s.block(a, b, up[0] - .6, up[0] + .9, 0, .05); }
      kit.material = CONCRETE; { const s = side(4); s.block(0, s.l, 111.4, 125, 0, .1); s.slab(0, s.l, 125, 126.6, -.25, .1); s.slab(.2, 2.6, up[0] - .5, up[0] - .2, 0, 1.6); } { const s = side(6); s.block(-.02, 1.2, 112.8, 124.2, 0, .12); }
      for (const [i, y] of up.entries()) { boxBalcony(kit, f, 7.85, 12.15, 1.5, y, .85, CONCRETE); for (const [a, b] of [[.15, 3.3], [14.6, 17.6]]) { const s = side(5); if (a < 1) { ironBalcony(kit, s, a, b, 1.1, y, detail, { slab: CONCRETE, thick: .45, high: .9 }); } else boxBalcony(kit, s, a, b, 1.2, y, .9, CONCRETE); } if (i === 3) { kit.material = CONCRETE; f.slab(7.85, 11.9, 124.7, 125.2, 0, 1.3); } }
      // fins of brick at the ends, the lift over the roof
      kit.material = BRICK; f.slab(-.02, 1, 111.2, 125.3, -.1, .55); { const s = side(6), r = plot(s, 5.2, 10.9, -21.8, -15.8); prism(kit, r, 125, 128.2, CONCRETE, 'roofFelt'); stack(kit, ...s.point(6.5, -18), .4, 128, 129); }
      const wall = (q: [number, number, number, number][]) => { garden(kit, q, .14, BRICK); garden(kit, q.map(([x, z, y]) => [x, z, y + .1, y] as const), .2, CONCRETE); garden(kit, q.map(([x, z, y]) => [x, z, y + .75, y - .1] as const), .01, 'hedge'); };
      wall([[771.8, 516.9, 113.05, 110.7], [784, 510.9, 113.2, 111.9]]); wall([[786.4, 509.6, 113.3, 112.1], [790.6, 506.6, 113.5, 112.4], [791.6, 502.5, 113.7, 112.5], [790, 496.3, 113.9, 112.6]]); wall([[789.7, 495, 114.1, 112.7], [784.4, 475.6, 114.8, 113]]);
      garden(kit, [[773, 514.9, 113.75, 111.8], [783.4, 509.7, 113.9, 112], [788.9, 505.9, 114.1, 112.2], [789.8, 502, 114.2, 112.3], [783.2, 477.5, 115.2, 113]], .55, 'hedge');
    } }],
  // 4518, the garages let in between nº 22 and nº 26.
  [1964484599, { floors: [3.38], rows: { 0: [[w(2.75, 1.9, .1, 2.5, { pane: 'shutter', colour: 'limeGrey', frame: 'limeAsh' })]], 1: [[]], 2: [[]], 3: [[]] }, look: { wall: 'limeOld', band: CONCRETE, wide: .1, base: undefined }, draw: ({ kit, side }) => { const f = side(0); kit.material = CONCRETE; f.slab(-.02, f.l, 113.7, 114.2, -.2, .1); } }],
  // 2345, nº 22. A new white block of four storeys, its works nearly done; before it the wall of the house that stood here.
  [81652528, { floors: [3.3, 2.75, 2.75, 2.23], rows: { 0: [[w(7.9, 1.6, .15, 2.4, { ...PLAIN, frame: 'slateDark' })], ...[1, 2, 3].map(() => [w(7.8, 1.3, .6, 1.95, { ...PLAIN, frame: 'slateDark' }), w(2.3, .9, .6, 1.95, { ...PLAIN, frame: 'slateDark' })])], 1: [[], ...[1, 2, 3].map(() => row([4, 10.5], .7, .7, 1.95, { ...PLAIN, frame: 'slateDark' }))], 2: [[], ...[1, 2, 3].map(() => row([2.7, 8.3], 1.1, .1, 1.95, { ...PLAIN, frame: 'slateDark' }))], 3: [[], ...[1, 2, 3].map(() => row([4, 10.5], .6, .7, 1.95, { ...PLAIN, frame: 'slateDark' }))] },
    look: { wall: 'limeOld', wide: 0, base: undefined, frame: 'slateDark' },
    draw: ({ kit, side }) => {
      const f = side(0); for (let k = 0; k < 4; k++) { kit.material = 'limeGrey'; side(k).slab(-.03, side(k).l + .03, 121.72, 121.95, -.3, .04); kit.material = 'limeOld'; side(k).slab(0, side(k).l, 120.6, 121.72, -.25, .01); }
      kit.material = 'limeAsh'; f.slab(5.6, f.l + .1, 112.3, 112.55, -.1, 1.9); prism(kit, [[754.5, 520.6], [756.4, 525.9], [762.2, 523.4], [760.3, 518.6]], 109.2, 109.95, 'limeAsh', 'stoneOld');
      const A: P = [757, 527], B: P = [770, 520.5]; garden(kit, along(A, B, [[.1, 111.7, 109], [.5, 111.7, 109]]), .18, 'rubbleGrey'); garden(kit, along(A, B, [[1.6, 111.75, 109.2], [6.6, 112, 109.8]]), .18, 'rubbleGrey'); garden(kit, along(A, B, [[6.6, 111.4, 110], [11, 111.6, 110.3]]), .03, 'ironWhite');
    } }],
  // 7241, the garage under the terrace of the corner house: a wide door, a row of rings over it, a pergola.
  [1771058751, { floors: [4.75], rows: { 0: [[w(3, 1.65, .15, 3.1, { pane: 'shutter', colour: 'limeIce', frame: 'limeGrey' })]], 1: [[]], 2: [[]], 3: [[]] }, look: { wall: 'white', wide: 0, base: undefined },
    draw: ({ kit, side, detail }) => {
      const f = side(0), y = 110.85; kit.material = 'white'; for (const k of [0, 1, 3]) side(k).slab(0, side(k).l, y - .1, y + .1, -.25, .1); kit.material = 'limeGrey'; for (let i = 1; i < 5; i++) f.block(1.35, 4.65, 106.25 + i * .59, 106.28 + i * .59, 0, .03);
      kit.material = 'white'; if (detail < 2) for (let i = 0; i < 9; i++) for (const [a, b] of [[0, Math.PI], [Math.PI, 2 * Math.PI]]) band(kit, f, arc(1.1 + i * .48, y - .45, .13, a, b, 6), arc(1.1 + i * .48, y - .45, .22, a, b, 6), 0, .05, false);
      kit.material = 'timberHoney'; for (const v of [-.3, -4.2]) { f.slab(-.3, f.l + 2.5, 113, 113.22, v - .08, v + .08); for (const u of [.2, 4.9]) f.slab(u - .08, u + .08, y, 113, v - .08, v + .08); } for (let u = 0; u < 7.5; u += 1.05) f.slab(u - .06, u + .06, 113.22, 113.38, -4.7, .2);
    } }],
  // 751, nº 39. Bands of brick and raw concrete, boards for the rails of the balconies, a low roof that stands far out over a soffit of timber.
  [249702019, { floors: [3.6, 2.95, 2.65], rows: {
      0: [[], [blind(1.15, .48, .7, 2, 1)], [w(1.15, .48, .2, 1.95, { frame: 'timberDark', pane: 'casement', grid: [1, 1] })]], 1: [[], row([5, 11], .4, 1, 2.1, PLAIN), row([5, 11], .4, 1, 2.1, PLAIN)], 2: [[], row([3.6], .7, .9, 2.1, PLAIN), row([3.6], .7, .9, 2.1, PLAIN)], 4: [[], row([3.6], .7, .9, 2.1, PLAIN), row([3.6], .7, .9, 2.1, PLAIN)], 6: [[], row([3.6], .7, .9, 2.1, PLAIN), row([3.6], .7, .9, 2.1, PLAIN)],
      7: [[], row([5, 12], .5, .9, 2.1, PLAIN), row([5, 12], .5, .9, 2.1, PLAIN)], 8: [[w(4.9, 1.1, .6, 2.5, { frame: 'limeGrey', pane: 'casement', grid: [3, 1] })], [blind(5.9, 1, .05, 2.15, .9), w(1.1, .5, .3, 2.1, PLAIN)], [w(5.9, 1, .05, 2.05, { frame: 'timberDark', pane: 'casement', grid: [2, 1] }), w(1.1, .5, .3, 2, PLAIN)]], 9: [[], [], []],
      10: [[], [blind(1.5, .42, .85, 2.05, .9), d(4.9, .6, 2.1, { glazed: true, colour: 'timberDark' })], [w(1.5, .42, .85, 1.95, { frame: 'timberDark', pane: 'casement', grid: [1, 1] }), d(4.9, .6, 2.05, { glazed: true, colour: 'timberDark' })]], 11: [[], [], []], 3: [[], [], []], 5: [[], [], []] },
    look: { wall: 'brickOrange', wide: 0, base: undefined, frame: 'timberDark' },
    draw: ({ kit, side, levels }) => {
      const [, one, two] = levels, raw = 'limeSmoke', boards = 'rust', ring = Array.from({ length: 12 }, (_, k) => side(k).point(0)); eave(kit, ring, 1.15, 114.45, 114.75, 'limeAsh', 'timberWorn', 'tile'); eave(kit, ring, 1.2, 114.75, 114.87, 'tileOld');
      for (const k of [0, 1, 7, 8, 10]) { const s = side(k); kit.material = raw; s.block(0, s.l, one - .75, one - .1, 0, .06); }
      const a = side(0), b = side(10), c = side(8); kit.material = raw; for (const u of [.3, 1.75]) a.block(u, u + .3, one, 114.5, 0, .05); a.block(.6, 1.75, one + 2, two + .2, 0, .04); a.block(.6, 1.75, one, one + .7, 0, .04);
      for (const [u, half, y0, y1] of [[1.5, .42, one + .85, one + 2.05], [1.5, .42, two + .85, two + 1.95]]) frame(kit, b, u, half, y0, y1, 'limeIce', .22, 0);
      for (const y of [one, two]) { slatBalcony(kit, c, .2, 7.2, 1.15, y - .02, raw, boards); slatBalcony(kit, b, 3.7, 6.3, 1.55, y - .02, raw, boards); kit.material = boards; for (let i = 0; i < 4; i++) a.slab(.55, 1.8, y + .15 + i * .23, y + .31 + i * .23, .05, .1); }
      kit.material = 'limeIce'; for (const [s, u] of [[a, .25], [c, 1.7]] as const) s.slab(u - .05, u + .05, 105.5, 114.4, .1, .2);
      for (const [x, z] of [[695.5, 547.6], [686.6, 544.6], [684.7, 548.7], [700.2, 543.6]]) stack(kit, x, z, .45, 115, 117.9, 'limeIce', 'limeIce');
      // the wall of rough stone up the street with the hedge on it, the panels of the gate
      const A: P = [690, 560], B: P = [712, 551], stone = 'stoneBuff'; garden(kit, [[680.6, 562.4, 106.3, 103.1], [686.5, 560.9, 106.45, 103.7], [692, 559.3, 106.75, 104.2]], .2, stone); garden(kit, [[680.8, 561.8, 108.2, 106.2], [691.6, 558.8, 108.4, 106.4]], .4, 'hedge');
      garden(kit, along(A, B, [[2, 108, 104.5], [8.2, 107.9, 105.3]]), .05, 'limeFaint'); prism(kit, plot(on(kit, [A, B, [690, 540]], 0), 8.2, 9.4, -.3, .3), 104.8, 107.3, stone, 'stoneOld'); garden(kit, along(A, B, [[9.4, 108.05, 105.5], [14.8, 108.1, 105.8]]), .05, 'limeFaint'); garden(kit, along(A, B, [[14.8, 107.7, 105.4], [20.3, 107.75, 106]]), .2, stone); garden(kit, along(A, B, [[14.8, 108.15, 107.7], [20.3, 108.25, 107.75]]), .05, 'limeFaint');
    } }],
  // 4448, a lean-to under the trees behind the wall of the garden (its yard side is not seen from anywhere).
  [1753503995, { floors: [1.9], rows: { 0: [[]], 1: [[]], 2: [[]], 3: [[]] }, look: { wall: 'limeOld', wide: 0, base: undefined } }],
]);

export const eastRoofs = new Map<number, Roof>([
  [900016640, { was: 118.52, floors: 2, eaves: 126.67, ridge: 126.67, finish: 'white', from: [[927, 347.9], [929.8, 334.6]], slopes: [[0, 0, 126.67], [0, CUT, 126.6 - CUT * 10.5], [-CUT, 0, 126.6 + CUT * 11], [0, 0, 122.85], [-CUT, 0, 122.8 + CUT * 6.4], [0, 0, 122.5], [0, CUT, 122.5 - CUT * 5.5], [0, 0, 119], [0, CUT, 126.6 - CUT * 5.6], [CUT, 0, 126.6 - CUT * 6.1], [-CUT, 0, 126.6 + CUT * 8.9], [0, 0, 125.4], [0, CUT, 125.4 - CUT * 10.4], [-CUT, 0, 125.4 + CUT * 10.6]], groups: [[0, 1, 2], [3, 4], [5, 6], [7], [0, 8, 9, 10], [11, 12, 13]] }],
  [1530259168, { was: 118.93, floors: 4, eaves: 131.75, ridge: 133.1, ring: PINK, from: [[917.7, 365.5], [921.4, 353.2]], slopes: [
    [.5, 0, 129.65], [-.5, 0, 129.65 + 6.4], [0, .5, 129.65], [0, -.5, 129.65 + 9.1], /* the wing to the south */ [0, .28, 130.45], [0, -.28, 135.8], [0, CUT, 132 - CUT * 5.2], [0, -CUT, 132 + CUT * 14], [-.5, 0, 136.4], /* the box to the north */ [0, 0, 132.35], [CUT, 0, 132.3 - CUT * 9.5], [0, CUT, 132.3 - CUT * 7.2], [0, -CUT, 132.3 + CUT * 12.7],
    /* the tower before, the one behind */ [CUT, 0, 132 - CUT * 4.5], [-CUT, 0, 132 + CUT * 8.5], [0, -CUT, 132 + CUT * 2.2], [0, 0, 131.75], [0, CUT, 132.6 - CUT * 17.2], [CUT, 0, 132.6 - CUT * 3.7], [-CUT, 0, 132.6 + CUT * 8.4], [0, 0, 132.6]], groups: [[0, 1, 2, 3], [4, 5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]] }],
  [1221811546, { was: 119.99, floors: 3, eaves: 128.09, ridge: 130.6, from: [[893.5, 377.4], [911.8, 383.3]], slopes: [[0, .46, 128.15], [0, -.46, 128.15 + .46 * 11], [-.45, 0, 128.1 + .45 * 19.2], [.45, 0, 128.1]], groups: [[0, 1, 2, 3]] }],
  [793269410, { was: 120.49, floors: 3, eaves: 129.79, ridge: 133.2, from: [[884.9, 430.8], [888.5, 419.8]], slopes: [[0, .5, 129.75], [0, -.5, 136.6], [.5, 0, 131.9], [-.5, 0, 135.55]], groups: [[0, 1, 2, 3]] }],
  [201651436, { was: 117.19, floors: 4, eaves: 131.49, ridge: 132.9, ring: TOWER30, from: [[838.4, 455.4], [844.8, 465.9]], slopes: [
    [-.6, 0, 131.4 + .6 * 12.3], [.52, 0, 128.2], [0, .55, 131.35], [0, -.5, 131.4 + 2.65], /* the lower part behind it and beside it */ [-.55, 0, 129.3 + .55 * 9.6], [0, -CUT, 129 + CUT * 11.2], /* the tower: it ends behind the front of the lower part */ [0, 0, 131.5], [CUT, 0, 131.5 - CUT * 4], [0, CUT, 131.5 - CUT * 9.2], [0, 0, 128.2], [0, -CUT, 131.4 + CUT * 5.3], [-CUT, 0, 131.5 + CUT * 7.6]], groups: [[0, 1, 2, 3, 10], [1, 4, 5], [6, 7, 8, 11], [9]] }],
  [59981135, { was: 116.5, floors: 3, eaves: 126.55, ridge: 130, ring: GRANITE, from: [[827, 477.7], [840.2, 469.5]], slopes: [[.5, 0, 126.55], [-.28, 0, 126.55 + .28 * 15.5], [0, .5, 126.55], [0, -.5, 134.55]], groups: [[0, 1, 2, 3]] }],
  [348471869, { was: 115.95, floors: 1, eaves: 119.25, ridge: 120.3, from: [[822.4, 480.9], [815.6, 461.8]], slopes: [[0, .58, 119.3], [0, -.58, 119.3 + .58 * 3.5]], groups: [[0, 1]] }],
  [747819626, { was: 111.14, floors: 5, eaves: 125.14, ridge: 127.6, from: [[779.1, 476.8], [765.4, 480.9]], slopes: [[.24, 0, 125.8], [-.3, 0, 129.75], [0, .5, 125.6], [0, -CUT, 127.6 + CUT * 18.8], [0, -.35, 135.5], [0, .29, 120.1], [.3, 0, 123.9]], groups: [[0, 1, 2, 3], [4, 5, 6]] }],
  [1964484599, { was: 110.52, floors: 1, eaves: 113.9, ridge: 113.9, finish: 'gravel', from: [[766.8, 519.2], [771.8, 516.9]], slopes: [[0, 0, 113.9]], groups: [[0]] }],
  [81652528, { was: 109.72, floors: 4, eaves: 120.75, ridge: 120.75, finish: 'gravel', ring: NEW22, from: [[754.5, 520.6], [764.9, 516.9]], slopes: [[0, 0, 120.75]], groups: [[0]] }],
  [1771058751, { was: 106.1, floors: 1, eaves: 110.85, ridge: 110.85, finish: 'gravel', from: [[708.4, 551.1], [713, 548.4]], slopes: [[0, 0, 110.85]], groups: [[0]] }],
  [249702019, { was: 105.72, floors: 3, eaves: 114.92, ridge: 117.6, from: [[679.7, 539.3], [685.1, 555.7]], slopes: [[.31, 0, 114.92], [-.31, 0, 114.92 + .31 * 17.3], [0, .32, 115], [0, -.26, 120.6]], groups: [[0, 1, 2, 3]] }],
  [1753503995, { was: 101.46, floors: 1, eaves: 103.36, ridge: 104.3, from: [[732.1, 595.8], [728.9, 579.9]], slopes: [[0, .25, 102.5]], groups: [[0]] }],
]);
