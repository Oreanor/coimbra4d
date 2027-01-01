import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { House } from './city.ts';
import type { Hole } from './houses.ts';
import type { Front } from './castro479.ts';
import { turned } from '../../src/world3d/landmarks/parts.ts';
import { d, roll, w } from './flores483.ts';
import { surveyed, withFloor } from './montarroio506.ts';
import { arc, band, curve, level, raised } from './evenBand.ts';

// Estrada da Beira and the lanes beside it, 2026 (ticket 548): the villas at the fork and the flats below them.
// Fronts off the Street View of September 2026, each frame laid flat on its wall and tied to the eaves the laser gives;
// roofs in scripts/town/beira548.mjs. Backs are not seen from the street.
// See dossiers/today/estrada-da-beira/round-548.md. Metres along a wall from its left end as seen from outside.

type Side = ReturnType<Parameters<NonNullable<Front['draw']>>[0]['side']>;
const none: Hole[] = [];
const times = (n: number): Hole[][] => Array.from({ length: n }, () => []);
const sash = (u: number, half: number, y0: number, y1: number, across = 2, more: Partial<Hole> = {}): Hole => w(u, half, y0, y1, { grid: [across, 2], ...more });
/** Walled up with bare brick to the reveal. */
const bricked = (u: number, half: number, y0: number, y1: number): Hole => roll(u, half, y0, y1, 1, { rollerFinish: 'brickRed' });
/** A glazed door on a balcony, above the street. */
const tall = (u: number, half: number, y1: number, frame: string, more: Partial<Hole> = {}): Hole => w(u, half, .05, y1, { grid: [2, 4], frame, raisedEntry: true, ...more });
const rails = (kit: MeshKit, f: Side, a: number, b: number, y: number, top: number, out: number, colour: string, detail: number) => {
  kit.material = colour;
  f.slab(a, b, top - .05, top, out - .05, out); f.slab(a, b, y + .06, y + .1, out - .05, out);
  for (const u of [a, b - .04]) f.slab(u, u + .04, top - .05, top, 0, out);
  if (detail > 1) return;
  const n = Math.max(2, Math.round((b - a) / (detail ? .3 : .14)));
  for (let k = 0; k <= n; k++) { const u = a + (b - a) * k / n; f.slab(u - .012, u + .012, y, top, out - .04, out - .01); }
};
/** A balcony: its slab on brackets, and the rails. */
const balcony = (kit: MeshKit, f: Side, a: number, b: number, y: number, out: number, slab: string, iron: string, detail: number) => {
  kit.material = slab; f.block(a, b, y - .16, y, 0, out);
  for (const u of [a + .35, b - .35]) { f.block(u - .1, u + .1, y - .42, y - .16, 0, out * .65); f.block(u - .1, u + .1, y - .62, y - .42, 0, out * .3); }
  rails(kit, f, a, b, y, y + 1, out - .04, iron, detail);
};
/** An arcade before the wall: piers, and round arches between them, from the floor `y` to the springing and up to `top`. */
const arcade = (kit: MeshKit, f: Side, feet: readonly number[], half: number, y: number, spring: number, top: number, d0: number, d1: number) => {
  feet.forEach((u, i) => {
    f.slab(u - half, u + half, y, top, d0, d1);
    const next = feet[i + 1]; if (next == null) return;
    const a = u + half, b = next - half, head = arc((a + b) / 2, spring, (b - a) / 2, Math.PI, 0, 12, Math.min(1, (top - .05 - spring) * 2 / (b - a)));
    band(kit, f, head, level(head, top), d0, d1, false);
  });
};
/** A curved gable over the wall, its crown at the middle. */
const gable = (kit: MeshKit, f: Side, a: number, b: number, y: number, rise: number, wall: string, trim: string) => {
  const top = curve(a, b, 28, (u) => y + rise * (.5 - .5 * Math.cos(Math.PI * 2 * (u - a) / (b - a))) ** .8);
  kit.material = wall; band(kit, f, level(top, y - .05), raised(top, -.02), -.28, .02);
  kit.material = trim; band(kit, f, raised(top, -.32), top, -.3, .16);
  kit.material = 'tile'; band(kit, f, top, raised(top, .1), -.45, .3);
};
const pinnacle = (kit: MeshKit, f: Side, u: number, y: number, at: number) => { kit.material = 'stoneOld'; f.slab(u - .2, u + .2, y, y + .35, at - .2, at + .2); f.slab(u - .12, u + .12, y + .35, y + .7, at - .12, at + .12); f.slab(u - .05, u + .05, y + .7, y + 1, at - .05, at + .05); };

/** The flats of nº 780 and nº 1135: floor of the first storey, and the rise of each. */
const FIRST = 27.65, RISE = 3;
const pane = (a: number, b: number): Hole => w((a + b) / 2, (b - a) / 2, .05, 2.3, { grid: [b - a > 2.4 ? 3 : b - a > 1.2 ? 2 : 1, 1], frame: 'dark', raisedEntry: true });
/** The wall behind the long balconies is clad in dark boards, all round the lights. */
const boarded = (kit: MeshKit, f: Side, lights: readonly (readonly [number, number])[]) => {
  kit.material = 'timberDark';
  let from = 0; for (const [a, b] of [...lights, [f.l, f.l]] as const) { if (a > from) f.block(from, a, FIRST, FIRST + 5 * RISE - .3, 0, .03); from = b; }
  for (const [a, b] of lights) for (let i = 0; i < 5; i++) f.block(a, b, FIRST + i * RISE + 2.34, FIRST + (i + 1) * RISE - .28, 0, .03);
};
/** The glass of the ground floor, cut off below by the bank of the garden. */
const shopLight = (a: number, b: number, y0 = .35): Hole => w((a + b) / 2, (b - a) / 2, y0, 2.9, { pane: 'shop', frame: 'sheetGrey' });
/** Five balconies from end to end and the roof over them: white soffits, dark edges, thin posts, boxes of brown slats. */
const decks = (kit: MeshKit, f: Side, boxes: readonly (readonly [number, number])[], detail: number) => {
  for (let i = 0; i < 6; i++) {
    const y = FIRST + i * RISE;
    kit.material = 'limeFaint'; f.block(0, f.l, y - .24, y - .02, 0, 1.45); kit.material = 'dark'; f.slab(0, f.l, y - .28, y, 1.42, 1.5);
    if (i === 5) continue;
    rails(kit, f, .03, f.l - .03, y, y + 1.05, 1.47, 'dark', detail);
    for (const [a, b] of boxes) {
      const n = detail ? 1 : Math.round((b - a) / .2);
      kit.material = 'panelBrown'; for (let k = 0; k < n; k++) f.slab(a + (b - a) * k / n, a + (b - a) * (k + (n > 1 ? .7 : 1)) / n, y, y + RISE - .28, 1.2, 1.3);
      for (const u of [a, b - .08]) f.slab(u, u + .08, y, y + RISE - .28, 0, 1.25);
    }
  }
  kit.material = 'dark'; const n = Math.max(2, Math.round(f.l / 3.3)); for (let k = 0; k <= n; k++) { const u = .05 + (f.l - .1) * k / n; f.slab(u - .05, u + .05, FIRST, FIRST + 5 * RISE, 1.38, 1.48); }
};
const fronts = new Map<number, Front>([
  // 1609. The yellow mansion: four bays, a shield of blue tiles in the crest, stone vases at the corners.
  [847133899, { floors: [2.7, 3.5, 4.4],
    rows: { 0: [[1.95, 4.1, 7.25, 9.5].map(u => w(u, .48, 1.15, 2.1, { frame: 'wine' })),
      [1.95, 4.1, 7.25, 9.5].map(u => w(u, .52, .75, 2.15, { grid: [3, 4], frame: 'wine', rise: .22 })),
      [w(1.95, .5, .75, 2.34, { grid: [3, 5], frame: 'wine', rise: .2 }), tall(4.1, .5, 2.34, 'wine', { grid: [3, 6], rise: .2 }), tall(7.25, .5, 2.34, 'wine', { grid: [3, 6], rise: .2 }), w(9.5, .5, .75, 2.34, { grid: [3, 5], frame: 'wine', rise: .2 })]] },
    look: { wall: 'yellow', band: 'stoneAnca', wide: .24, low: 'limeFaint', seenDoors: 'pavement' },
    draw: ({ kit, side, detail }) => {
      const f = side(0), y = 28.5;
      kit.material = 'stoneAnca'; for (const [a, b] of [[0, .55], [f.l - .75, f.l]] as const) f.slab(a, b, 22.3, 32.5, -.05, .08);
      f.block(0, f.l, 24.9, 25.02, 0, .08); f.block(0, f.l, 28.15, 28.4, 0, .1);
      // The cornice climbs over the middle in one wave, the yellow wall with it.
      const wave = curve(2.9, 8.3, 28, (u) => .95 * (.5 - .5 * Math.cos(Math.PI * 2 * (u - 2.9) / 5.4)) ** .8);
      for (const [low, high, out] of [[32.35, 32.9, .28], [32.7, 32.9, .38]] as const) { f.slab(0, 2.9, low, high, -.05, out); f.slab(8.3, f.l, low, high, -.05, out); band(kit, f, raised(wave, low), raised(wave, high), -.3, out); }
      kit.material = 'yellow'; band(kit, f, level(wave, 32.3), raised(wave, 32.4), -.28, .008);
      kit.material = 'tile'; band(kit, f, raised(wave, 32.9), raised(wave, 33), -.45, .44);
      // A bowed hood on a keystone over every window of the top storey.
      kit.material = 'stoneAnca';
      for (const u of [1.95, 4.1, 7.25, 9.5]) { const hood = curve(u - .72, u + .72, 12, (x) => 31.26 + .1 * (1 + Math.cos(Math.PI * 2 * (x - u) / 1.44))); band(kit, f, hood, raised(hood, .15), 0, .24); f.block(u - .15, u + .15, 30.95, 31.4, 0, .15); }
      balcony(kit, f, 2.85, 5.45, y, .75, 'stoneOld', 'iron', detail); balcony(kit, f, 5.95, 8.6, y, .75, 'stoneOld', 'iron', detail);
      // The shield of blue tiles, cut to its outline: a bearded mask among scrolls, drooping to a point.
      const edge = [[31.38, .05], [31.55, .2], [31.75, .36], [31.95, .58], [32.2, .74], [32.38, .78], [32.46, .98], [32.72, 1], [32.86, .84], [33.02, .66], [33.16, .4], [33.24, .12]] as const;
      kit.material = 'azulejoBlue'; band(kit, f, edge.map(([h, half]) => [5.6 - half, h] as const), edge.map(([h, half]) => [5.6 + half, h] as const), 0, .05);
      if (!detail) {
        kit.material = 'azulejoSky';
        // A pale line inside the edge, and a scroll on either side of the mask.
        for (const way of [-1, 1]) {
          const line = edge.map(([h, half]) => [5.6 + way * (half - Math.min(.07, half)), h] as const); band(kit, f, line, edge.map(([h, half]) => [5.6 + way * Math.max(0, half - .1), h] as const), .05, .062, false);
          const turn = (u: number, h: number, a: number, from: number) => { const to = from + 4.6, at = (x: number) => way > 0 ? x : Math.PI - x; band(kit, f, arc(5.6 + way * u, h, a - .035, at(from), at(to), 14), arc(5.6 + way * u, h, a, at(from), at(to), 14), .05, .062, false); };
          turn(.52, 32.6, .2, .6); turn(.38, 32.14, .15, -2.2);
        }
        band(kit, f, arc(5.6, 32.45, .2, Math.PI, 0, 10), arc(5.6, 32.62, .2, Math.PI, 0, 10), .05, .07, false); band(kit, f, [[5.43, 32.4], [5.6, 32.08], [5.77, 32.4]], [[5.4, 32.45], [5.6, 32.5], [5.8, 32.45]], .05, .07, false);
      }
      pinnacle(kit, f, .3, 33, -.25); pinnacle(kit, f, f.l - .4, 33, -.25);
    } }],
  // 3859. Three storeys the colour of a pale rose, the long side ochre.
  [1479543755, { floors: [4.2, 2.95, 2.8],
    rows: { 0: [[sash(1.75, .55, 1.9, 3.1), d(4.9, .5, 2.75, { colour: 'timberDark', rise: .5, blind: true }), sash(8.15, .5, 1.9, 3.1)],
        [roll(1.85, .6, .75, 2.1, 1), roll(4.9, .5, .05, 2.1, .4, { raisedEntry: true }), roll(8.25, .52, .75, 2.1, .75)],
        [roll(1.85, .6, .75, 2.05, 1), roll(4.95, .58, .75, 2.05, .8), roll(8.25, .52, .75, 2.05, 1)]],
      5: [none, [sash(1.7, .5, .75, 2.05), sash(5, .5, .75, 2.05), roll(9, .6, .75, 2.1, .7)], [sash(1.7, .5, .75, 2), sash(5, .5, .75, 2), sash(9, .6, .75, 2.05)]],
      1: [none, none, none] },
    look: { wall: 'limeBlush', band: 'limeSand', wide: .17 },
    draw: ({ kit, side, detail }) => {
      const f = side(0), s = side(5);
      kit.material = 'limeGrey'; for (const [a, b] of [[0, 4.2], [5.6, f.l]] as const) f.block(a, b, 21.6, 23.2, 0, .04);
      // The long wall is ochre: washed on between the windows.
      kit.material = 'limeHoney';
      for (const [a, b] of [[0, 1], [2.4, 4.3], [5.7, 8.2], [9.8, s.l]] as const) s.block(a, b, 22, 31.7, 0, .02);
      for (const [a, b] of [[1, 2.4], [4.3, 5.7], [8.2, 9.8]] as const) for (const [y0, y1] of [[22, 27], [28.75, 29.95], [31.65, 31.75]] as const) s.block(a, b, y0, y1, 0, .02);
      balcony(kit, f, 3.7, 6.8, 26.45, .8, 'limeSand', 'iron', detail);
    } }],
  // 2371. Empty these many years: windows walled up with brick, one balcony left.
  [2095223124, { floors: [3.9, 2.9, 2.75],
    rows: { 0: [[w(3.35, .5, 2.2, 3.25, { grid: [2, 2] })], [{ ...bricked(3.4, .55, .05, 2.05), raisedEntry: true }], [3.4, 8.9, 13.95, 17.85].map(u => bricked(u, .52, .7, 1.75))] },
    look: { wall: 'limeOld', band: 'limeGrey', wide: .16, seenDoors: 'pavement' },
    draw: ({ kit, side, detail }) => balcony(kit, side(0), 2.45, 4.45, 26.5, .6, 'limeSand', 'rust', detail) }],
  // 4604. One low storey on the pavement, door frames of pink stone.
  [1815754984, { floors: [3.1],
    rows: { 0: [[w(1.95, .5, 1.1, 2.3, { grille: 'bars' }), d(4.75, .5, 2.35, { colour: 'dark', blind: true }), d(7.65, .55, 2.35, { colour: 'dark', blind: true }), w(10.5, .5, 1.1, 2.3, { grille: 'bars' })]] },
    look: { wall: 'limeOld', band: 'limeRose', wide: .2 },
    draw: ({ kit, side }) => { const f = side(0); kit.material = 'limeHoney'; for (const [a, b] of [[0, 4.02], [5.48, 6.87], [8.43, f.l]] as const) f.block(a, b, 22, 23.05, 0, .03); kit.material = 'limeGrey'; f.block(0, f.l, 25.35, 25.55, 0, .14); } }],
  // 3031. The rose villa with the tower: a loggia of two arches under a balcony, the window of the tower in a tall blind arch.
  [1938053350, { floors: [4.35, 2.85],
    rows: { 0: [[w(1.75, .45, 1.5, 2.8, { grille: 'bars' }), d(4.5, .5, 2.8, { colour: 'timberDark' })], [roll(2.65, .55, .05, 2, .9, { raisedEntry: true }), sash(4.95, .5, .9, 2)]],
      1: [none, none], 2: [[{ ...d(2.45, 1, 2.3, { blind: true, colour: 'white' }) }], [roll(2.5, .7, .7, 2.1, .95)]] },
    look: { wall: 'limeRose', band: 'limeSand', wide: .15, seenDoors: 'pavement' },
    draw: ({ kit, side, detail }) => {
      const f = side(0), t = side(2);
      kit.material = 'limeRose'; arcade(kit, f, [.2, 2.95, 5.65], .28, 23, 25.3, 27.3, .95, 1.25); f.block(-.08, .25, 23, 27.3, 0, 1.25);
      balcony(kit, f, -.1, 5.75, 27.45, 1.45, 'limeSand', 'iron', detail);
      kit.material = 'limeSand'; for (let k = 0; k < 7; k++) f.block(.3 + k * .85, .5 + k * .85, 29.6, 29.86, 0, .36);
      // The niche: a raised rim up both sides and round the head.
      for (const u of [1.35, 3.57]) t.block(u, u + .08, 27.3, 29.55, 0, .07);
      band(kit, t, arc(2.5, 29.55, 1.07, Math.PI, 0, 14), arc(2.5, 29.55, 1.15, Math.PI, 0, 14), 0, .07);
      t.block(1.7, 3.3, 27.75, 27.95, 0, .3); t.block(2.35, 2.65, 30.6, 31, 0, .3);
      // The white chimney on the back slope, and the two clay finials on the short ridge of the spire.
      if (detail > 1) return;
      kit.material = 'limeCream'; f.slab(8.62, 9.26, 31, 33.35, -6.9, -6.3); f.slab(8.52, 9.36, 33.35, 33.5, -7, -6.2); kit.material = 'tile'; f.slab(8.66, 9.22, 33.5, 33.8, -6.86, -6.34);
      kit.material = 'tile'; for (const u of [7.8, 8.4]) { const c = f.point(u, -1.05); turned(kit, c[0], c[1], [[.15, 34.2], [.12, 34.5], [.17, 34.62], [.07, 34.78], [0, 35.25]], detail ? 5 : 10); }
    } }],
  // 2817. The rose half of the pair: a terrace on arches in the corner, the bay beside it in line with nº 2692.
  [2119177309, { floors: [6.1, 3],
    rows: { 0: [[w(3.3, .5, 2.6, 4.5, { grid: [2, 4], frame: 'doorGreen' })], [tall(3.3, .5, 1.5, 'doorGreen')]], 1: [none, none],
      2: [[w(2.1, .52, 3.2, 4.65, { grid: [3, 3], frame: 'doorGreen' })], [tall(2.1, .48, 2.25, 'doorGreen')]] },
    look: { wall: 'limeBlush', band: 'limeSand', wide: .16 },
    draw: ({ kit, side, detail }) => {
      const f = side(0), t = side(2);
      kit.material = 'limeCream'; arcade(kit, f, [.9, 2.75, 4.5, 6], .15, 24.5, 26.3, 27.9, 2, 2.3); f.block(.75, f.l, 24.3, 24.5, 0, 2.3); f.block(.75, f.l, 27.7, 27.95, 0, 2.3); rails(kit, f, .75, 6.1, 27.95, 28.8, 2.25, 'iron', detail);
      kit.material = 'limeRose'; f.block(.75, f.l, 22, 24.3, 0, 2.25);
      kit.material = 'limeSand'; t.block(0, t.l, 30.9, 31.25, 0, .25); balcony(kit, t, 1.35, 2.85, 28.15, .3, 'limeSand', 'ironGreen', detail);
    } }],
  // 2692. The red half: a French window in the bay, a porch of three white arches in the corner.
  [352992560, { floors: [5.8, 3],
    rows: { 0: [[w(1.75, .55, 3.2, 4.75, { grid: [2, 3], frame: 'doorGreen' })], [tall(1.75, .5, 2.4, 'doorGreen')]], 1: [none, none],
      2: [[{ ...d(.85, .45, 4.5, { colour: 'doorGreen' }), y0: 2.4, raisedEntry: true }, w(3.1, .45, 3.2, 4.5, { grid: [2, 3], frame: 'doorGreen' })], [sash(.95, .42, .5, 1.75, 2, { frame: 'doorGreen' }), sash(3.25, .42, .5, 1.75, 2, { frame: 'doorGreen' })]] },
    look: { wall: 'mosaicRed', band: 'limeSand', wide: .2, seenDoors: 'pavement' },
    draw: ({ kit, side, detail }) => {
      const f = side(0), t = side(2);
      kit.material = 'limeSand'; f.block(0, f.l, 30.8, 31.2, 0, .25); t.block(0, t.l, 30.5, 30.9, 0, .22);
      // The stone under the sill runs down to a point.
      for (const [h, y] of [[.7, 24.95], [.45, 24.8], [.2, 24.65]] as const) f.block(1.75 - h, 1.75 + h, y, y + .16, 0, .06);
      // A pointed arch in the basement, dark behind its stone frame.
      const point = (half: number, top: number) => Array.from({ length: 17 }, (_, k) => { const t = 1 - Math.abs(k / 8 - 1); return [1.75 + Math.sign(k - 8) * half * (1 - t * t), 23.4 + (top - 23.4) * t] as const; }), inner = point(.52, 24.55);
      kit.material = 'limeSand'; for (const u of [1.05, 2.27]) f.block(u, u + .18, 22.2, 23.4, 0, .08); band(kit, f, inner, point(.7, 24.78), 0, .08, false);
      kit.material = 'dark'; band(kit, f, level(inner, 23.39), inner, 0, .02, false);
      kit.material = 'dark'; f.block(1.22, 2.28, 22.2, 23.4, 0, .02);
      balcony(kit, f, 1, 2.5, 28.05, .32, 'limeSand', 'ironGreen', detail);
      kit.material = 'limeCream'; arcade(kit, t, [.12, 1.55, 3, 4.5], .11, 25.3, 26.25, 27.4, 1, 1.2); t.block(0, t.l, 24.5, 24.62, 0, 1.25);
      kit.material = 'mosaicRed'; t.block(0, t.l, 21.9, 24.5, 0, 1.2); t.slab(0, 4.6, 24.6, 25.2, 1.1, 1.2);
      kit.material = 'tile'; t.block(-.1, t.l + .15, 27.4, 27.52, 0, 1.45); t.block(-.1, t.l + .15, 27.52, 27.68, 0, .75);
    } }],
  // 2337. The sand-coloured villa: a bay under a curved gable, a terrace with white balusters on columns.
  [789254678, { floors: [5.1, 3.1],
    rows: { 0: [[w(2.6, .55, 2.6, 4, { grid: [3, 3] })], [w(2.6, .5, .6, 1.95, { grid: [2, 3] })]], 1: [none, none],
      2: [[w(1.7, .6, 2.45, 3.85, { grid: [3, 3] }), w(4.55, .6, 2.45, 3.85, { grid: [3, 3] })], [tall(1.7, .6, 1.75, 'white', { grid: [3, 3] }), tall(4.55, .6, 1.75, 'white', { grid: [3, 3] })]] },
    look: { wall: 'limeTan', band: 'limeCream', wide: .14 },
    draw: ({ kit, side, detail }) => {
      const f = side(0), t = side(2);
      kit.material = 'doorGreen';
      for (const [g, u, h, y0, y1] of [[f, 2.6, .55, 24.2, 25.6], [f, 2.6, .5, 27.3, 28.65], [t, 1.7, .6, 24.05, 25.45], [t, 4.55, .6, 24.05, 25.45], [t, 1.7, .6, 26.75, 28.45], [t, 4.55, .6, 26.75, 28.45]] as const) for (const [a, b] of [[u - h - .58, u - h - .08], [u + h + .08, u + h + .58]] as const) g.block(a, b, y0, y1, 0, .06);
      kit.material = 'limeCream'; f.block(0, f.l, 26.2, 26.35, 0, .08); for (const u of [1.7, 4.55]) t.block(u - .85, u + .85, 28.7, 28.95, 0, .12);
      gable(kit, f, .1, 5.4, 29.7, 1.35, 'limeTan', 'limeCream');
      kit.material = 'limeCream'; band(kit, f, arc(2.75, 29.95, .31, Math.PI * 2, 0, 20), arc(2.75, 29.95, .52, Math.PI * 2, 0, 20), .02, .2, false);
      kit.material = 'dark'; band(kit, f, arc(2.75, 29.95, .32, -Math.PI, 0, 10), arc(2.75, 29.95, .32, Math.PI, 0, 10), .02, .08, false);
      // The terrace, as deep as the bay stands out.
      kit.material = 'limeCream'; t.block(0, t.l, 26.15, 26.45, 0, 2); t.slab(0, t.l, 27.25, 27.4, 1.8, 2);
      for (const u of [.1, t.l / 2, t.l - .15]) t.slab(u - .12, u + .12, 23.4, 27.3, 1.78, 2);
      if (detail < 2) { const n = detail ? 14 : 28; for (let k = 1; k < n; k++) { const u = t.l * k / n; t.slab(u - .06, u + .06, 26.45, 27.25, 1.84, 1.96); } }
      kit.material = 'limeTan'; t.block(0, t.l, 21.5, 23.4, 0, 2);
    } }],
  // 3235. The rose house of the 1930s on the corner: windows in pairs over one sill, a solid balcony, a round-ended wing.
  [752955158, { floors: [1.8, 3.4, 3.4],
    rows: { 0: [[w(6.9, .5, .6, 1.1, { grille: 'grid' }), w(8.35, .5, .6, 1.1, { grille: 'grid' })],
        [w(1.9, .48, .75, 2.1, { frame: 'limeCream' }), { ...d(4.5, .55, 2.15, { colour: 'doorGreen' }), raisedEntry: true }, sash(6.9, .5, .75, 2.1, 2, { frame: 'limeCream' }), sash(8.4, .5, .75, 2.1, 2, { frame: 'limeCream' })],
        [sash(1.9, .5, .6, 1.8, 2, { frame: 'doorGreen' }), tall(4.55, .62, 1.8, 'doorGreen'), sash(6.95, .5, .6, 1.8, 2, { frame: 'doorGreen' }), sash(8.4, .5, .6, 1.8, 2, { frame: 'doorGreen' })]],
      1: [none, none, none],
      2: [none, [{ ...roll(2.2, .9, .1, 2.1, 1, { rollerFinish: 'timberWorn' }), raisedEntry: true }], [tall(2.2, .85, 1.5, 'doorGreen', { grid: [4, 2] })]] },
    look: { wall: 'limeRose', band: 'limeBlush', wide: .05, low: 'limeGrey', seenDoors: 'pavement' },
    draw: ({ kit, side, detail }) => {
      const f = side(0), t = side(2);
      kit.material = 'limeSand'; f.block(6.1, 9.2, 23.75, 23.9, 0, .14); f.block(6.1, 9.2, 27.05, 27.2, 0, .14); f.block(1.2, 2.6, 23.75, 23.9, 0, .14); f.block(0, f.l, 29.75, 30.1, 0, .35);
      // The way in: six steps between two sloping cheeks.
      for (let k = 0; k < 6; k++) { kit.material = 'stoneOld'; f.block(3.9, 5.1, 21.5, 23.15 - k * .28, k * .3, k * .3 + .3); kit.material = 'limeRose'; for (const u of [3.7, 5.1]) f.block(u, u + .2, 21.5, 24 - k * .28, k * .3, k * .3 + .3); }
      kit.material = 'limeRose'; f.block(3.5, 6.1, 26.3, 26.5, 0, .9); f.slab(3.5, 6.1, 26.5, 27.45, .78, .9); for (const u of [3.5, 5.98]) f.slab(u, u + .12, 26.5, 27.45, 0, .8);
      t.block(0, t.l, 26.15, 26.4, 0, 1.6); t.slab(0, t.l, 26.4, 27.1, 1.48, 1.6);
      for (const u of [.6, 3.6]) { t.block(u, u + .3, 25.75, 26.15, 0, 1.3); t.block(u, u + .3, 25.3, 25.75, 0, .7); }
      t.block(0, t.l, 21.5, 23.2, 0, 1.5); t.slab(0, t.l, 23.2, 23.9, 1.38, 1.5); rails(kit, t, 0, t.l, 23.9, 24.3, 1.48, 'iron', detail);
    } }],
  // 780. The east half of the flats: ochre behind the balconies at the end, a white fin at the corner.
  [212769296, { floors: [FIRST - 24.4, RISE, RISE, RISE, RISE, RISE],
    rows: { 0: [none, ...[0, 1, 2, 3, 4].map(i => [[1.1, 2.1], [5.4, 6.4], [7.1, 8.1], [10, 10.9]].map(([a, b]) => ({ ...pane(a, b), ...(i ? {} : { y0: .8 }) })))],
      1: [[shopLight(13, 16), shopLight(17, 20)], ...[0, 1, 2, 3, 4].map(() => [pane(1.2, 4.2), pane(8, 11.2), pane(15.8, 17.6), pane(18, 19.3)])], 2: times(6), 3: times(6), 4: times(6), 6: times(6) },
    look: { wall: 'ochre', band: 'ochre', wide: .03, seenDoors: 'pavement' },
    draw: ({ kit, side, detail }) => {
      const e = side(0), f = side(1);
      decks(kit, e, [[2.4, 4.8], [8.3, 9.8]], detail); boarded(kit, f, [[1.2, 4.2], [8, 11.2], [15.8, 17.6], [18, 19.3]]); decks(kit, f, [[5.2, 7.6], [11.6, 15.2], [20.2, 22.4]], detail);
      kit.material = 'limeFaint'; e.slab(-.12, .1, 26, 43.1, -.05, 1.6);
    } }],
  // 1135. The west half: pale marble and dark zinc at the end, the ground floor all of green glass.
  [1921579556, { floors: [FIRST - 24.4, RISE, RISE, RISE, RISE, RISE],
    rows: { 0: [[shopLight(3.5, 6), shopLight(6.4, 9.2), shopLight(9.6, 12.4), shopLight(12.8, 17.6)], ...[0, 1, 2, 3, 4].map(() => [pane(.2, 2.1), pane(2.5, 5.8), pane(9.8, 11.2), pane(14.9, 17.9)])],
      1: [[shopLight(1.3, 6.5), shopLight(7.9, 14.7)],
        ...[0, 1, 2, 3, 4].map(i => [roll(5.1, 1.5, .8, 2.45, 1, { rollerFinish: 'sheetGrey' }), roll(8.28, .38, .35, 2.45, 1, { rollerFinish: 'sheetGrey' }), roll(13.35, 1.25, .8, 2.45, i === 2 ? .3 : 1, { rollerFinish: 'sheetGrey' })])], 3: times(6) },
    look: { wall: 'limeFaint', band: 'dark', wide: .04, seenDoors: 'pavement' },
    draw: ({ kit, side, detail }) => {
      const f = side(0), s = side(1);
      boarded(kit, f, [[.2, 2.1], [2.5, 5.8], [9.8, 11.2], [14.9, 17.9]]); decks(kit, f, [[6.2, 9.4], [12.3, 14.6]], detail);
      // Zinc on between the lights of the right half.
      kit.material = 'slateDark'; s.block(8.72, 12, FIRST, 42.65, 0, .05); s.block(14.7, s.l, FIRST, 42.65, 0, .05);
      for (let i = 0; i <= 5; i++) s.block(12, 14.7, i ? FIRST + (i - 1) * RISE + 2.52 : FIRST, i < 5 ? FIRST + i * RISE + .73 : 42.65, 0, .05);
      kit.material = 'stoneAnca'; s.block(0, s.l, FIRST - .3, FIRST - .12, 0, .04);
    } }],
  // 7780. The garage between nº 2692 and nº 2337, closed by its doors to the street.
  [31074532, { floors: [2.9], rows: { 0: [[d(1.75, 1.15, 2.2, { colour: 'dark', blind: true })]], 1: [none], 2: [none], 3: [none] }, look: { wall: 'limeBlush', band: 'limeBlush', wide: .05 } }],
  // 7046. The stone garage at the gate of nº 2817, open to the street.
  [504180399, { floors: [2.3], rows: { 0: [[d(2.3, 1.35, 1.95, { colour: 'dark', blind: true })]], 1: [none], 2: [none], 3: [none], 4: [none], 5: [none], 6: [none] }, look: { wall: 'stoneOld', band: 'stoneOld', wide: .05 } }],
  // 7996. A wall of stone with the gate of a garage and a wicket, between nº 1609 and nº 3859: a plain terrace above.
  [348152298, { floors: [2.5], rows: { 0: [[d(1.25, 1.02, 2.15, { colour: 'doorGreen', blind: true }), d(2.75, .27, 2, { colour: 'dark', glazed: true, grille: 'diamond' })]] }, look: { wall: 'stoneOld', band: 'stoneOld', wide: .05 } }],
]);

export const beira548Seeds = [...fronts.keys()];
export const beira548 = surveyed(fronts);
/** Ground storeys are counted from the street before each house, not from the middle of its plot. */
const FLOOR = new Map<number, number>([[847133899, 22.3], [1479543755, 22.25], [2095223124, 22.65], [1815754984, 22.5], [1938053350, 23.1], [2119177309, 22.2], [352992560, 22], [789254678, 21.6], [752955158, 21.5], [212769296, 24.4], [1921579556, 24.4], [348152298, 21.7], [31074532, 21.9], [504180399, 22.8],
  // Low buildings whose ground the laser gives beside the wall: 3156, 3216, 8111, 8169, 4048.
  [133842502, 69.2], [1103838064, 28.7], [56421479, 26.5], [1117018293, 28.6], [980927010, 38.5]]);
export const beira548House = (h: House): House => {
  const y = FLOOR.get(h.seed);
  return y != null && h.front?.from === 2026 && h.front.profile?.fullDepth ? withFloor(h, y) : h;
};
