import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { House } from './city.ts';
import type { Hole } from './houses.ts';
import type { Front } from './castro479.ts';
import { d, roll, w } from './flores483.ts';
import { surveyed, withFloor } from './montarroio506.ts';

// Rua do Milagre das Rosas, upper part, 2026 (ticket 568): low houses in pairs with their chimneys on the street wall, and the flats behind.
// Fronts off the Street View of 2022 and 2026, each frame laid flat on its wall; roofs in scripts/town/rosas568.mjs.
// Backs are not seen. See dossiers/today/rua-do-milagre-das-rosas/round-568.md. Metres along a wall from its left end as seen from outside.

type Side = ReturnType<Parameters<NonNullable<Front['draw']>>[0]['side']>;
const none: Hole[] = [];
const times = <T>(n: number, row: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => row(i));
const sash = (u: number, half: number, y0: number, y1: number, across = 2, more: Partial<Hole> = {}): Hole => w(u, half, y0, y1, { grid: [across, 1], ...more });
/** Louvred shutters, closed. */
const shut = (u: number, half: number, y0: number, y1: number, colour = 'doorGreen'): Hole => roll(u, half, y0, y1, 1, { rollerFinish: colour });
const blind = (u: number, half: number, y0: number, y1: number, drop: number): Hole => roll(u, half, y0, y1, drop);
/** The same shutters folded back on the wall. */
const leaves = (kit: MeshKit, f: Side, holes: readonly (readonly [number, number])[], y0: number, y1: number, colour = 'doorGreen') => {
  kit.material = colour; for (const [u, half] of holes) for (const [a, b] of [[u - half - .42, u - half - .02], [u + half + .02, u + half + .42]]) f.block(a, b, y0, y1, 0, .05);
};
/** A chimney on the street wall, drawn in towards the top and ending in two points. */
const chimney = (kit: MeshKit, f: Side, u: number, half: number, base: number, top: number, wall: string) => {
  kit.material = wall; const n = 6;
  for (let k = 0; k < n; k++) { const r = half * (1 - .22 * k / (n - 1)); f.slab(u - r, u + r, base + (top - .4 - base) * k / n, base + (top - .4 - base) * (k + 1) / n, -.55, .1); }
  const r = half * .78; for (const s of [-.5, .5]) { f.slab(u + s * r - .46 * r, u + s * r + .46 * r, top - .4, top - .18, -.5, .05); f.slab(u + s * r - .2 * r, u + s * r + .2 * r, top - .18, top, -.38, -.08); }
};
/** A little roof over the door, falling to the street. */
const canopy = (kit: MeshKit, f: Side, a: number, b: number, y: number, out: number, drop: number, colour: string) => {
  kit.material = colour; const n = 4; for (let k = 0; k < n; k++) f.slab(a, b, y - drop * (k + 1) / n, y - drop * k / n + .05, out * k / n, out * (k + 1) / n);
};
const rails = (kit: MeshKit, f: Side, a: number, b: number, y: number, top: number, out: number, colour: string, detail: number) => {
  kit.material = colour;
  f.slab(a, b, top - .05, top, out - .05, out); f.slab(a, b, y + .06, y + .1, out - .05, out);
  if (detail > 1) return;
  const n = Math.max(2, Math.round((b - a) / (detail ? .3 : .14)));
  for (let k = 0; k <= n; k++) { const u = a + (b - a) * k / n; f.slab(u - .012, u + .012, y, top, out - .04, out - .01); }
};
const gutter = (kit: MeshKit, f: Side, y: number) => { kit.material = 'doorGreen'; f.slab(0, f.l, y - .14, y - .02, -.05, .2); };

/** The flats: storeys of 2.9 m from 106.3. */
const BASE = 106.3, STEP = 2.9;
const fronts = new Map<number, Front>([
  // 4854. Nº 19, cream in panels, shutters half down.
  [246540805, { floors: [2.65],
    rows: { 0: [[blind(1.38, .38, 1, 1.95, .2), d(2.82, .31, 1.9, { colour: 'white' }), blind(5.28, .42, 1, 1.95, .2), blind(7.02, .42, 1, 1.95, .2)]] },
    look: { wall: 'limeCream', band: 'limeCream', wide: .2 },
    draw: ({ kit, side }) => { const f = side(0); gutter(kit, f, 102.75); chimney(kit, f, 4, .48, 100.9, 105.2, 'limeCream'); } }],
  // 5223. Nº 17, the other half, its green shutters closed.
  [927170625, { floors: [2.65],
    rows: { 0: [[shut(1.19, .42, 1, 2), shut(3.02, .42, 1, 2), d(5.87, .36, 1.95, { colour: 'white' }), shut(7.5, .42, 1, 2)]] },
    look: { wall: 'limeCream', band: 'limeCream', wide: .2 },
    draw: ({ kit, side }) => { const f = side(0); gutter(kit, f, 102.75); chimney(kit, f, 4.43, .46, 100.9, 105.2, 'limeCream'); } }],
  // 5289. Nº 7, white with frames of stone, red sheet over the door.
  [1565549876, { floors: [2.65],
    rows: { 0: [[shut(.95, .46, .7, 1.9), d(2.65, .45, 1.95, { colour: 'dark' }), shut(5.38, .46, .7, 1.9), shut(7.3, .46, .7, 1.9)]] },
    look: { wall: 'white', band: 'stoneAnca', wide: .16 },
    draw: ({ kit, side }) => { const f = side(0); gutter(kit, f, 106.6); chimney(kit, f, 3.95, .44, 104.9, 109, 'white'); canopy(kit, f, 1.8, 3.35, 106.35, .75, .5, 'red'); } }],
  // 4394. Nº 5, its shutters folded back, a clear hood over the door.
  [121342907, { floors: [2.6],
    rows: { 0: [[sash(1.35, .28, .7, 1.85), sash(3.05, .28, .7, 1.85), d(5.35, .34, 1.9, { colour: 'white' }), sash(6.75, .28, .7, 1.85)]] },
    look: { wall: 'white', band: 'white', wide: .1 },
    draw: ({ kit, side }) => { const f = side(0); gutter(kit, f, 106.55); leaves(kit, f, [[1.35, .28], [3.05, .28], [6.75, .28]], 104.65, 105.8); chimney(kit, f, 4.1, .46, 104.9, 109, 'white'); canopy(kit, f, 4.75, 6.4, 106.25, .8, .2, 'limeSand'); } }],
  // 6447. Nº 9, the south half of its pair: frames of dark grey.
  [983196416, { floors: [2.6],
    rows: { 0: [[shut(.83, .42, .65, 1.85, 'dark'), shut(2.73, .42, .65, 1.85, 'dark'), d(5.5, .36, 1.9, { colour: 'dark' }), sash(7.05, .36, .8, 1.85)]] },
    look: { wall: 'white', band: 'limeDark', wide: .18 },
    draw: ({ kit, side }) => { const f = side(0); gutter(kit, f, 105.2); leaves(kit, f, [[7.05, .36]], 103.4, 104.45, 'dark'); chimney(kit, f, 4.18, .46, 103.6, 107.2, 'white'); } }],
  // 7026. Nº 3, yellow ashlar laid bare, a band of plaster under the eaves and tiles over the door.
  [379852418, { floors: [2.7],
    rows: { 0: [[shut(.57, .38, .8, 1.95), d(1.76, .35, 2, { colour: 'dark' }), shut(4.58, .45, .8, 1.95)]] },
    look: { wall: 'dressed', band: 'white', wide: .14 },
    draw: ({ kit, side }) => {
      const f = side(0);
      kit.material = 'white'; f.block(0, f.l, 107.55, 107.9, 0, .04); for (const k of [1, 3]) { const s = side(k); s.block(0, s.l, 105.2, 107.9, 0, .03); }
      canopy(kit, f, .8, 2.7, 107.75, .8, .4, 'tile');
    } }],
  // 7245. Nº 1, white, its frames of pink marble.
  [216189858, { floors: [2.7],
    rows: { 0: [[shut(.97, .36, .8, 1.95, 'dark'), d(3.78, .34, 2, { colour: 'limeMauve', glazed: true }), sash(5.1, .3, .8, 1.95)]] },
    look: { wall: 'white', band: 'rose', wide: .15 },
    draw: ({ kit, side }) => { const f = side(0); gutter(kit, f, 107.9); leaves(kit, f, [[5.1, .24]], 106, 107.15, 'dark'); canopy(kit, f, 2.3, 4.25, 107.55, .8, .2, 'limeSand'); } }],
  // 6939. Nº 6, the right half of its pair: the way in stands back in a yellow porch under green sheet.
  [1091470258, { floors: [3.1],
    rows: { 0: [[sash(.62, .3, .9, 1.95), d(1.85, .3, 1.95, { colour: 'white' }), shut(4.55, .45, .75, 1.9)]] },
    look: { wall: 'white', band: 'limeHoney', wide: .18 },
    draw: ({ kit, side }) => {
      const f = side(0);
      kit.material = 'limeHoney'; f.block(2.3, f.l, 102.7, 103.8, 0, .03); f.block(0, .16, 103.15, 105.5, 0, .03); f.block(.94, 1.5, 103.15, 105.5, 0, .03);
      canopy(kit, f, 0, 2.3, 105.75, .9, .55, 'green'); kit.material = 'white'; f.slab(0, f.l, 106.12, 106.24, -.05, .2);
    } }],
  // 5639. The flat-roofed rooms behind it, one shuttered light to the garden.
  [1376570273, { floors: [3],
    rows: { 0: [[shut(2.85, .5, .8, 1.95)]] },
    look: { wall: 'white', band: 'white', wide: .06 } }],
  // 5572. A substation of the municipal services: steel doors over five steps, louvres, a slab for a roof.
  [1044090645, { floors: [4.13],
    rows: { 0: [[d(2.65, .75, 2.25, { blind: true, colour: 'sheetGrey', surveyedEntry: true }), shut(5.45, .35, .35, .85, 'limeSmoke')]], 1: [none], 2: [none], 3: [none] },
    look: { wall: 'white', band: 'white', wide: .12 },
    draw: ({ kit, side }) => {
      const f = side(0);
      kit.material = 'concrete'; for (const k of [0, 1, 2, 3]) { const s = side(k); s.slab(-.25, s.l + .25, 105.02, 105.2, -.05, .25); }
      for (let i = 0; i < 6; i++) f.slab(5.1, 5.8, 103.7 + i * .1, 103.76 + i * .1, 0, .04);
      for (let i = 0; i < 5; i++) f.block(1.6, 4.5 + i * .12, 99.6, 101.05 - i * .24, i * .32, (i + 1) * .32);
      f.block(0, 1.6, 99.6, 100.8, 0, .7);
    } }],
  // 6502. Nº 19 of the lane, cream; the door stands under a slope of tiles beside the chimney.
  [1743796533, { floors: [2.8],
    rows: { 0: [[sash(.55, .32, .85, 1.9), d(1.85, .32, 1.95, { colour: 'dark' }), blind(4.05, .42, .8, 1.95, .95), blind(6, .42, .8, 1.95, .95)]] },
    look: { wall: 'limeCream', band: 'white', wide: .1 },
    draw: ({ kit, side }) => { const f = side(0); chimney(kit, f, 2.75, .42, 104.9, 109.7, 'limeAsh'); canopy(kit, f, 0, 2.3, 107.2, .9, .45, 'tile'); } }],
  // 5387. Nº 17: two storeys, grey over a cream ground floor, and a cream strip up the middle.
  [1011228473, { floors: [2.95, 3.5],
    rows: { 0: [[sash(1, .38, 1, 2.05), sash(2.8, .38, 1, 2.05), d(5.1, .42, 2.1, { colour: 'limeDark' }), sash(7, .36, 1, 2.05)], [sash(1, .38, .95, 2), w(2.78, .4, .05, 2, { grid: [2, 1], raisedEntry: true }), w(5.3, .42, .05, 2, { grid: [2, 1], raisedEntry: true }), sash(7, .38, .95, 2)]] },
    look: { wall: 'limeSmoke', band: 'limeGrey', wide: .14 },
    draw: ({ kit, side, detail }) => {
      const f = side(0), low = [[1, .38, 1, 2.05], [2.8, .38, 1, 2.05], [5.1, .42, 0, 2.1], [7, .36, 1, 2.05]] as const; kit.material = 'limeCream';
      let from = 0;
      for (const [u, half, y0, y1] of low) { const a = u - half - .14, b = u + half + .14; f.block(from, a, 104.6, 107.45, 0, .03); if (y0) f.block(a, b, 104.6, 104.6 + y0 - .14, 0, .03); f.block(a, b, 104.6 + y1 + .14, 107.45, 0, .03); from = b; }
      f.block(from, f.l, 104.6, 107.45, 0, .03); f.block(3.72, 4.42, 107.45, 110, 0, .03);
      for (const u of [2.78, 5.3]) rails(kit, f, u - .42, u + .42, 107.6, 108.5, .12, 'dark', detail);
      kit.material = 'white'; const g = side(1); g.block(0, g.l, 104.6, 111, 0, .03); gutter(kit, f, 111.1);
    } }],
  // 1207. Five storeys behind long parapets: white to the lane with the stair tower between, brown with a dark shaft to the town.
  [61800624, { floors: [STEP, STEP, STEP, STEP, 121.1 - BASE - 4 * STEP],
    rows: {
      0: times(5, i => [blind(2.5, .65, .95, 2.15, [.7, .9, .6, .8, .5][i]), blind(5.9, .5, .95, 2.15, .9), w(12.45, .16, 1.9, 2.5), blind(14.4, .65, .95, 2.15, [.6, .8, .5, .9, .7][i]), blind(17.6, .75, .95, 2.15, [.9, .6, .8, .4, .9][i])]),
      2: times(5, i => [blind(2.4, .7, .95, 2.1, .9), blind(5.8, 1, .05, 2.1, .95), blind(8.1, .55, .95, 2.1, .6), blind(12.2, .5, .95, 2.1, .6), blind(14.7, 1.1, .05, 2.1, .95), blind(18.1, .65, .95, 2.1, .9)].map(o => i ? o : { ...o, y0: .95 })),
      3: times(5, i => i ? [w(6.55, .3, 1.5, 1.95), w(8.95, .3, 1.5, 1.95)] : []),
      // The south gable is not seen: it repeats the north one.
      1: times(5, i => i ? [w(5.15, .3, 1.5, 1.95), w(7.55, .3, 1.5, 1.95)] : []),
    },
    look: { wall: 'limeCream', band: 'limeCream', wide: .03, seenDoors: 'pavement' },
    draw: ({ kit, side, detail }) => {
      const f = side(0), e = side(2), n = side(3);
      for (let i = 1; i < 5; i++) {
        const y = BASE + i * STEP;
        kit.material = 'limeCream';
        for (const [a, b] of [[.05, 6.7], [13.4, f.l - .05]] as const) { f.block(a, b, y - .2, y, 0, 1); f.slab(a, b, y - .2, y + 1.05, .9, 1); for (const u of [a, b - .1]) f.block(u, u + .1, y, y + 1.05, 0, .9); }
        for (const [a, b, r0, r1] of [[.1, 9, 4.6, 7.2], [11.5, e.l - .1, 13.4, 16.3]] as const) {
          kit.material = 'limeCream'; e.block(a, b, y - .2, y, 0, 1);
          kit.material = 'panelBrown'; for (const [u, v] of [[a, r0], [r1, b]] as const) e.slab(u, v, y - .2, y + 1.05, .9, 1); for (const u of [a, b - .1]) e.block(u, u + .1, y, y + 1.05, 0, .9);
          rails(kit, e, r0, r1, y, y + 1.05, .97, 'ironWhite', detail);
        }
      }
      // The stair: a white tower to the lane, a shaft of dark boards to the town.
      kit.material = 'limeCream'; f.slab(8.3, 11.6, BASE - .3, 121.05, -.1, 1.3); f.slab(6.7, 6.9, BASE - .3, 121.05, -.1, 1); f.slab(13.2, 13.4, BASE - .3, 121.05, -.1, 1);
      kit.material = 'timberDark'; e.slab(9.05, 9.35, BASE, 120.95, -.1, 1.1); e.slab(11.15, 11.45, BASE, 120.95, -.1, 1.1); e.slab(9.35, 11.15, BASE, 120.95, -.1, .06);
      kit.material = 'panelBrown'; n.slab(7.2, 8.3, 109, 120.2, -.1, .04); for (const [u, v] of [[6.1, 7.2], [8.3, 9.4]] as const) { n.slab(u, v, 119.05, 119.35, -.1, .04); n.slab(u, v, 119.9, 120.2, -.1, .04); }
      for (const k of [0, 2]) { const s = side(k); kit.material = 'limeMauve'; s.block(0, s.l, BASE - .5, BASE + .75, 0, .03); kit.material = 'dark'; s.slab(-.1, s.l + .1, 120.85, 121.1, -.15, 1.15); }
    } }],
  // 1401. Nine garages in steps; no view shows their doors, they are drawn after the row across the yard, red sheet in cream walls.
  [387145964, { floors: [2.45],
    rows: Object.fromEntries(times(21, k => [k, [[0, 5, 7, 9, 11, 13, 15, 17, 19].includes(k) ? [d(1.3, .95, 2, { blind: true, colour: 'red' })] : none]])) as Front['rows'],
    look: { wall: 'limeCream', band: 'limeCream', wide: .04, seenDoors: 'pavement' } }],
]);

export const rosas568Seeds = [...fronts.keys()];
/** The rear halves behind the western row: 5413, 7021, 7456, 8251. No view shows them, and their walls stand against the neighbours, so they are left without windows. */
const rear: [number, Front][] = ([[174418001, 6, 1], [1307401850, 4, 1], [1483513361, 4, 2], [317256434, 6, 1]] as const).map(([seed, walls, floors]) =>
  [seed, { floors: Array(floors).fill(2.5), rows: Object.fromEntries(times(walls, k => [k, times(floors, () => none)])) as Front['rows'], look: {} }]);
export const rosas568 = surveyed(new Map([...fronts, ...rear]));
/** Ground floors stand over the street behind their garden walls; counted from the thresholds on the views. */
const FLOOR = new Map<number, number>([[246540805, 100.1], [927170625, 100.1], [1565549876, 103.95], [121342907, 103.95], [983196416, 102.6], [379852418, 105.2], [216189858, 105.2], [1091470258, 103.15], [1376570273, 103], [1044090645, 101.05], [1743796533, 104.7], [1011228473, 104.6], [61800624, BASE], [387145964, 102.3]]);
export const rosas568House = (h: House): House => {
  const y = FLOOR.get(h.seed);
  return y != null && h.front?.from === 2026 && h.front.profile?.fullDepth ? withFloor(h, y) : h;
};
