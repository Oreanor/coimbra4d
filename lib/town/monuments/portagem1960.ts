import type { Builder } from '../build.ts';
import type { P } from '../city.ts';
import { thick } from '../../../src/world3d/landmarks/parts.ts';
import { deck, faceOf } from './estrela.ts';
import { longHouse, type Axes } from './longHouse2026.ts';
import { front, type Row, type Skin } from './modernParts.ts';
import { pinkDeck } from './portagemRoofs.ts';

// Two houses by the bridge as they were about 1960: the tourist office (№3737) and the long house beside it (№625), which both still stand.
// Measured off the negative portugal-407 (after 1954, before 1976) set on today's outline: two ends of each front and the corner between them give the scale along the avenue, good to about 0.3 m;
// checked by makers-49 from the far bank, and the roof by the card delcampe-2059825437. Both pictures are black and white: the red and the straw yellow are guesses by their tone.
// The letters on both roofs are left out, and no frame under them can be made out. Dossier: sites/coimbra-timeline/dossiers/year-1960/portagem-river-side.md. Metres along a front from its left end.
const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const length = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** The tourist office: a white ground floor with a wide glazed front under a thin slab, a dark red storey set back from its left end, three tall white windows in it, a white coping round a flat roof. */
export const turismo1960: Builder = (kit, it, ground, detail) => {
  const ring = it.outline!.map(([x, z]): P => [x - it.at[0], z - it.at[1]]), foot = Math.min(...ring.map(([x, z]) => ground(x, z))) - 1, S = 4.7, E = 9.72, END = 3.1;
  const white: Skin = { wall: 'white', trim: 'white', roof: 'gravel' }, red: Skin = { wall: 'red', trim: 'white', roof: 'gravel' };
  const x = mix(ring[0], ring[1], END / length(ring[0], ring[1])), z = mix(ring[5], ring[4], .252), low: P[] = [ring[0], x, z, ring[5]], high: P[] = [x, ring[1], ring[2], ring[3], ring[4], z];
  const street = faceOf(kit, ring[0], ring[1]), f = street.f, at = (u: number) => u - street.half, wide = street.half * 2;
  const piece = (a: number, b: number, y0: number, y1: number, rows: Row[], skin: Skin, n = 1) => front(f, at(a), at(b), y0, y1, rows, skin, detail, { n, cellar: false });
  piece(0, 3.38, foot, S, [{ y: 2.05, t: 3.5, w: .74, frame: .06, bars: [2, 1], deep: true }], white);
  piece(3.38, 5.88, foot, 2.45, [{ y: -.2, t: 2.25, w: .6, frame: .06, back: 'timberDark', deep: true }], white);
  piece(3.38, 5.88, 2.45, S, [{ y: 2.65, t: 3.35, w: .72, frame: .06, bars: [2, 1], deep: true }], white);
  piece(5.88, 6.9, foot, S, [], white);
  piece(6.9, 14, foot, S, [{ y: .35, t: 3.6, w: 3.4, frame: .05, bars: [8, 3], deep: true }], white);
  piece(14, 15.7, foot, S, [], white); piece(15.7, wide, foot, S, [], red);
  piece(END, 7.52, S, E, [], red); piece(7.52, 13.61, S, E, [{ y: 5.05, t: 8.15, w: .52, frame: .38, bars: [2, 4], deep: true }], red, 3); piece(13.61, wide, S, E, [], red);
  // the other walls: nothing is seen of them but the end over the low part, with one more white window
  for (const [a, b, y0, skin, rows] of [[ring[5], ring[0], foot, white, []], [ring[1], ring[2], foot, red, []], [ring[2], ring[3], foot, red, []], [ring[3], ring[4], foot, red, []], [ring[4], ring[5], foot, red, []],
    [z, x, S, red, [{ y: 5.3, t: 8.15, w: .5, frame: .36, bars: [2, 4], deep: true }]]] as [P, P, number, Skin, Row[]][]) {
    const w = faceOf(kit, a, b), back = a === ring[4];
    if (!back) front(w.f, -w.half, w.half, y0, y0 === foot && a === ring[5] ? S : E, rows, skin, detail, { n: 1, land: ground, cellar: false });
    else { const cut = -w.half + length(ring[4], z); front(w.f, -w.half, cut, foot, E, [], red, detail, { n: 1, land: ground, cellar: false }); front(w.f, cut, w.half, foot, S, [], white, detail, { n: 1, land: ground, cellar: false }); }
  }
  deck(kit, low, S, 'gravel'); pinkDeck(kit, high, E - .25, detail);
  // the breast of the low roof, dark with a pale top
  for (const [a, b] of [[z, ring[5]], [ring[5], ring[0]], [ring[0], x]] as [P, P][]) {
    const w = faceOf(kit, a, b); kit.material = 'red'; thick(w.f, -w.half, w.half, S, S + .78, -.2, .02); kit.material = 'white'; thick(w.f, -w.half, w.half, S + .78, S + .88, -.24, .06);
  }
  // the coping
  kit.material = 'white';
  for (const [i, p] of high.entries()) { const w = faceOf(kit, p, high[(i + 1) % high.length]); thick(w.f, -w.half, w.half, E - .74, E, -.25, .16); }
  if (detail === 2) return;
  // the slab over the glass on its small ribs; the ledge of the white wall; two pale strips down the red one
  f.block(at(6.6), at(14.3), S - .14, S + .04, 0, .95); f.block(at(0), at(6.6), S - .1, S + .02, 0, .1); f.block(at(14.3), at(15.7), S - .1, S + .02, 0, .1);
  if (detail === 0) for (let k = 0; k <= 8; k++) { const u = at(7.05 + k * .85); f.block(u - .03, u + .03, S - .34, S - .14, 0, .8); }
  for (const u of [4.15, 5.65]) f.block(at(u) - .05, at(u) + .05, S + .2, E - .74, 0, .1);
};

/** The long house: the upper floor and the roof are those of today (longHouse2026.ts), below are wide glass or doors. */
export const longHouse1960: Builder = (kit, it, ground, detail) => {
  // (the pavement falls half a metre along the front: what opens on it goes down with it)
  const fall = (y: number, u: number) => y - .5 * u / 32.6, shop = (u: number, w: number, n: number): Row => ({ y: fall(.1, u), t: 2.84, w, frame: .12, bars: [n, 1], deep: true });
  const door: Row = { y: fall(.05, 16.2), t: 2.75, w: .58, frame: .28, back: 'timberDark', deep: true }, side = (u: number): Row => ({ y: fall(.05, u), t: 2.55, w: .42, frame: .14, back: 'timberDark', deep: true });
  const down: Axes = [[7.35, shop(7.35, 2.1, 5)], [13.58, side(13.58)], [16.22, door], [18.84, side(18.84)], [25.4, shop(25.4, 2.8, 6)], [29.6, side(29.6)]];
  longHouse(kit, it, ground, detail, { walls: ['limePrimrose', 'limePrimrose', 'limePrimrose'], trim: 'white', frame: .2, down, dormers: false });
};
