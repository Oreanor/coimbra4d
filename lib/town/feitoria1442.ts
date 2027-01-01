import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { Front } from './castro479.ts';
import { d, roll, w } from './flores483.ts';
import type { Hole } from './houses.ts';
import { surveyed } from './montarroio506.ts';

// The corner of Rua da Feitoria dos Linhos and Travessa dos Martas, 2026 (house-1829864454): pale lilac over a white ground storey, four bays of
// balconies between white fins, a blank gable with one column of windows. Off the Street View of September 2026, ticket 1065;
// see dossiers/today/travessa-dos-martas/README.md. Metres along a wall from its left end as seen from outside, heights over the floor of the storey.

type Side = ReturnType<Parameters<NonNullable<Front['draw']>>[0]['side']>;
const SEED = 1829864454;
/** Ground storey, then three of 2.87 m up to the eaves at 33.5. */
const FLOORS = [4, 2.87, 2.87, 2.87];
/** Lights of the white base to the lane, and the fins between the balconies. */
const SLITS = [5.1, 5.83, 6.56, 7.29], HALF = .22, SILL = 2.16, HEAD = 3.83;
const FINS = [4.3, 7.8, 11.3, 14.8, 18.3], DEEP = .65;

const open = (i: number): Hole => ({ u: (FINS[i] + FINS[i + 1]) / 2, half: (FINS[i + 1] - FINS[i]) / 2 - .12, y0: .04, y1: 2.55, pane: 'loggia', own: true, colour: 'limeLilac' });
const shop = (u: number, half: number, y0 = .35): Hole => w(u, half, y0, 3.3, { pane: 'plain', grid: [2, 1] });
/** How far the roller blinds of the plain windows are let down. */
const window = (u: number, drop: number): Hole => roll(u, .66, .95, 2.3, drop);

/** The back wall of a balcony: a wide window and a door, both with blinds; the doors stand towards the middle of the front. */
function back(kit: MeshKit, f: Side, i: number, y: number, drop: number) {
  const a = FINS[i] + .12, b = FINS[i + 1] - .12, left = i < 2, win = left ? [a + .25, a + 1.95] : [b - 1.95, b - .25], door = left ? [b - 1.05, b - .2] : [a + .2, a + 1.05];
  const at = -1.14, out = -1.08, head = y + 2.15, edges = [a, ...[win, door].sort((p, q) => p[0] - q[0]).flat(), b];
  kit.material = 'limeLilac';
  f.block(a, b, head, y + 2.55, at, out); f.block(win[0], win[1], y, y + .9, at, out);
  for (let k = 0; k < edges.length; k += 2) f.block(edges[k], edges[k + 1], y, head, at, out);
  kit.material = 'limeCream';
  f.block(win[0], win[1], head - 1.25 * drop, head, at, at + .035); f.block(door[0], door[1], head - 2.1 * (1 - drop * .4), head, at, at + .035);
  kit.material = 'white';
  for (const u of [win[0], (win[0] + win[1]) / 2 - .03, win[1] - .06]) f.block(u, u + .06, y + .9, head, at, at + .03);
}

const fronts = new Map<number, Front>([[SEED, {
  floors: FLOORS,
  rows: {
    0: [SLITS.map(u => w(u, HALF, SILL, HEAD, { own: true, frame: 'doorGreen', grid: [1, 1], recess: .32 })), ...[.75, 1, .35].map(drop => [window(6.35, drop)])],
    1: [[shop(2.1, .9, .2), shop(6, 1.15), w(8.25, .25, 1.9, 3.3, { own: true, grid: [1, 2] }), d(11.35, .85, 3.1, { glazed: true, colour: 'timberDark' }), w(14.45, .25, 1.9, 3.3, { own: true, grid: [1, 2] }),
      // a pane and the glass door beside it under one head
      d(16.62, 1.27, 3.3, { glazed: true, colour: 'white' }), shop(20.3, 1.1)],
    ...[.95, 1, .7].map(drop => [window(2.1, drop), ...[0, 1, 2, 3].map(open), window(20.5, 1 - drop * .2)])],
  },
  look: { wall: 'limeHotel', band: 'stoneOld', wide: .15, frame: 'white', loggiaOpen: true },
  draw: ({ kit, side, y, levels, detail }) => {
    const lane = side(0), street = side(1), base = y + FLOORS[0], top = y + FLOORS.reduce((a, b) => a + b, 0);
    // The ground storey is white and stands a hand before the wall over it
    kit.material = 'white';
    const cover = (f: Side, holes: readonly (readonly [number, number, number, number])[], out: number) => {
      let u = 0;
      for (const [a, b, low, high] of holes) { f.block(u, a, y - .6, base, 0, out); if (low > 0) f.block(a, b, y - .6, y + low, 0, out); f.block(a, b, y + high, base, 0, out); u = b; }
      f.block(u, f.l, y - .6, base, 0, out);
    };
    cover(lane, SLITS.map(u => [u - HALF, u + HALF, SILL, HEAD] as const), .12);
    for (const u of SLITS) for (const [a, b] of [[u - HALF, u - HALF + .015], [u + HALF - .015, u + HALF]]) lane.block(a, b, y + SILL, y + HEAD, -.26, 0);
    const e = .15;
    cover(street, [[1.2 - e, 3 + e, .2 - e, 3.3 + e], [4.85 - e, 7.15 + e, .35 - e, 3.3 + e], [8, 8.5, 1.9, 3.3], [10.5 - e, 12.2 + e, 0, 3.1 + e], [14.2, 14.7, 1.9, 3.3], [15.35 - e, 17.9 + e, 0, 3.3 + e], [19.2 - e, 21.4 + e, .35 - e, 3.3 + e]], .1);
    // A foot of sandy stone slabs, the piers beside the street door
    kit.material = 'limeSand'; lane.block(0, lane.l, y - .6, y + 1.15, .12, .16);
    for (const u of [9.6, 13.1]) street.block(u - .2, u + .2, y - .6, base - .15, .1, .28);
    // Balconies between white fins
    for (let i = 1; i < 4; i++) {
      const at = levels[i];
      kit.material = 'concrete'; street.block(FINS[0] - .1, FINS[4] + .1, at - .2, at + .22, 0, DEEP);
      if (detail === 2) continue;
      for (let k = 0; k < 4; k++) {
        const a = FINS[k] + .1, b = FINS[k + 1] - .1;
        kit.material = 'iron'; street.block(a, b, at + .9, at + .94, DEEP - .07, DEEP - .03);
        const n = detail ? 7 : 24; for (let j = 0; j <= n; j++) { const u = a + (b - a) * j / n; street.block(u - .01, u + .01, at + .22, at + .9, DEEP - .06, DEEP - .04); }
        if (!detail) back(kit, street, k, at, [.95, .7, .9, 1][(k + i) % 4]);
      }
    }
    kit.material = 'white';
    for (const u of FINS) street.block(u - .1, u + .1, base + .2, top, 0, DEEP);
    street.block(FINS[0] - .1, FINS[4] + .1, top - .2, top + .05, 0, DEEP);
  },
}]]);

export const feitoria1442 = surveyed(fronts);
