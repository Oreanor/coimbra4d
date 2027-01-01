import type { P } from './city.ts';
import { along, coat, faces, glazed, sheet, type Block, type Cut, type Wall } from './santana605Fronts.ts';
import { street } from './sousa608Fronts.ts';

// Rua Frei Brás de Braga, 2026 (ticket 689): openings and relief of the volumes in scripts/town/bras689.mjs.
// Street View of January 2022 and June 2026 from five places, +-0.3 m along the street. Dossier: dossiers/today/rua-frei-bras-de-braga/689
type Span = readonly [number, number];
export const grid = (cols: readonly Span[], rows: readonly Span[], more?: Cut[5], pane: Cut[4] = 'casement'): Cut[] => cols.flatMap(([a, b]) => rows.map(([y0, y1]): Cut => [a, b, y0, y1, pane, more]));
export const at = (w: Wall, u: number, y: number, d: number) => w.f.at(u - w.l / 2, y, d);
/** Roller blinds let down by these shares, one opening after another. */
export const rollers = (w: Wall, finish: string, shares: readonly number[], from = 0) => { if (w.detail > 1) return; w.cuts.forEach(([a, b, y0, y1, pane], i) => { const s = shares[i % shares.length]; if (s && pane === 'casement' && y0 > from) w.put(finish, a, b, y1 - (y1 - y0) * s, y1, -.08, -.03); }); };
/** What is seen from below of a slab. */
export const under = (w: Wall, finish: string, ring: readonly P[], y: number) => { const down = w.f.out.clone().set(0, -1, 0), p = ([x, z]: P) => down.clone().set(x, y, z); w.kit.material = finish; for (let i = 2; i < ring.length; i++) w.kit.tri(p(ring[0]), p(ring[i - 1]), p(ring[i]), down); };
/** A round post. */
export const post = (w: Wall, finish: string, [x, z]: P, r: number, y0: number, y1: number) => { const n = w.detail > 1 ? 6 : w.detail ? 9 : 16, q = (i: number, y: number) => w.f.out.clone().set(x + Math.cos(2 * Math.PI * i / n) * r, y, z + Math.sin(2 * Math.PI * i / n) * r); w.kit.material = finish; for (let i = 0; i < n; i++) w.kit.quad(q(i, y0), q(i + 1, y0), q(i + 1, y1), q(i, y1), w.f.out.clone().set(Math.cos(2 * Math.PI * (i + .5) / n), 0, Math.sin(2 * Math.PI * (i + .5) / n))); };
/** A round plate on a wall. */
export const disc = (w: Wall, finish: string, c: number, y: number, r: number, d: number) => { const n = w.detail ? 8 : 18, q = (i: number) => at(w, c + Math.cos(2 * Math.PI * i / n) * r, y + Math.sin(2 * Math.PI * i / n) * r, d), m = at(w, c, y, d); w.kit.material = finish; for (let i = 0; i < n; i++) w.kit.tri(m, q(i), q(i + 1), w.f.out); };
export const behind = (p: P, q: P, u: number, d = 0): P => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), x = (q[0] - p[0]) / l, z = (q[1] - p[1]) / l; return [p[0] + x * u + z * d, p[1] + z * u - x * d]; };

// ---- nº 659: the long block. Metres along the street from its west corner, and metres into the plot
const Q = (u: number, v: number): P => [581.6 + .885 * u - .4656 * v, 1014.5 - .4656 * u - .885 * v], O = 2.68, BROWN = 'timberDark', PIPE = 'limeLichen', GREEN = 'panelJade', CREAM = 'teotonioPale';
const SASH = { frame: BROWN, w: .05, colour: BROWN }, ROWS: readonly Span[] = [[37.64, 39.2], [40.47, 42], [43.26, 44.8], [46.1, 47.6], [49, 50.5]], BAYS: readonly Span[] = [[3.9, 5.9], [7.1, 9.1], [9.95, 11.5], [12.5, 14]];
const TALL: readonly Span[] = [[36.9, 39.05], [39.75, 41.9], [42.55, 44.7], [45.35, 47.5], [48.25, 50.3]], face = .54;
const shift = (spans: readonly Span[], by: number): Span[] => spans.map(([a, b]) => [a - by, b - by]);
const holes = (w: Wall, c: number) => { if (w.detail < 2) for (const u of [c - .28, c + .28]) disc(w, 'dark', u, 51.85, .17, .012); };
const long: Block = {
  frame: BROWN, split: true, bare: true, stacks: [{ at: Q(6, 9), w: .7, d: .7, top: 55 }, { at: Q(12.2, 9.4), w: .7, d: .7, top: 56 }, { at: Q(16.2, 5.5), w: .6, d: .6, top: 55.7 }],
  cuts: {
    0: grid(shift(BAYS, O), ROWS, SASH), 1: [], 2: grid([[1, 2.6]], ROWS, SASH), 15: [],
    ...Object.fromEntries(Array.from({ length: 11 }, (_, i) => [3 + i, [...grid([[face - .37, face + .37]], TALL, SASH), ...grid([[face - .37, face + .37]], [[51.42, 52.25]], SASH)]])),
    ...Object.fromEntries(Array.from({ length: 6 }, (_, i) => [23 + i, grid([[.11, .72]], ROWS, SASH)])),
    // the north side is not seen from a street: a row of the same windows on every storey
    17: grid([[1, 2.3], [4.2, 5.5]], ROWS, SASH), 19: [], 20: grid([[1.2, 2.7], [4.4, 5.9], [7.4, 8.9]], ROWS, SASH), 14: grid([[2.2, 3.5]], ROWS, SASH),
    21: [...grid([[4.4, 5.25]], [38.2, 41.03, 43.86, 46.69, 49.5].map((y): Span => [y, y + .95]), SASH)] },
  skin: (w) => {
    const blank = (b: number) => w.put(CREAM, 0, b, 53.1, 53.55, -.22, 0);
    if (w.id >= 3 && w.id < 14) { w.put('limeCream', -.02, w.l + .02, 53.2, 53.5, -.15, .06); if (!w.detail && w.cuts.length) for (const y of [51.42, 36.9]) { const h = y > 50 ? .83 : .75; w.kit.material = BROWN; w.kit.beam(at(w, face - .37, y, 0), at(w, face + .37, y + h, 0), .04, .04, w.f.out); w.kit.beam(at(w, face + .37, y, 0), at(w, face - .37, y + h, 0), .04, .04, w.f.out); } return; }
    if (w.id >= 23) { w.put(CREAM, 0, w.l, 52.4, 53.5, -.2, 0); rollers(w, 'white', [0, .25, 0, .4, 0]); return; }
    if (w.id === 2) { holes(w, 1.8); rollers(w, 'white', [.25, .6, .25, .9, .4]); blank(w.l); if (w.detail < 2) w.put(PIPE, 3.3, 3.42, 36.6, 53.2, .02, .14); return; }
    if (w.id === 21) { if (w.detail < 2) for (const [a, b] of [[.4, 2.2], [4.1, 5.25]] as const) { w.put(GREEN, a, b, 34.4, 35.45, -.05, .02); if (!w.detail) for (let y = 34.5; y < 35.4; y += .11) w.put('ironGreen', a + .05, b - .05, y, y + .02, .02, .025); } w.put(CREAM, 0, w.l, 52.45, 52.75, -.2, .02); return; }
    if (w.id) return;
    const U = (u: number) => u - O, top = (a: number, b: number, h: number) => w.put(CREAM, U(a), U(b), 52.3, h, -.25, 0);
    top(O, 9.8, 53.5); top(9.8, 15.6, 53.7); coat(w, 'limeFaint', 0, U(15.6), 48.2, 52.4, .02); for (const [a, b] of BAYS) holes(w, U((a + b) / 2)); rollers(w, 'white', [.25, .7, .25, .9, .45, .25, .9, .3], 36);
    if (w.detail < 2) for (const u of [9.35, 15.3]) w.put(PIPE, U(u), U(u) + .13, 33, 53.2, .02, .16);
    { const s = along(w, Q(18.9, 15.6), Q(18.9, 0)); s.put(CREAM, 0, s.l, 52.9, 55.05, -.3, .02); const m = along(w, Q(9.8, 14.9), Q(9.8, 0)); m.put(CREAM, 0, m.l, 52.3, 54.75, -.12, .12); } // firewalls over the tiles
    // what is seen from below where the shops stand back
    for (const r of [[Q(2.6, 3.95), Q(-.1, 3.95), Q(-.1, 1.96), Q(-1.67, 1.96), ...Array.from({ length: 5 }, (_, i): P => { const a = (-133.1 + 9.5 * i) * Math.PI / 180; return Q(2.3 + 5 * Math.cos(a), 5 + 5 * Math.sin(a)); }), Q(2.68, 0)], [Q(2.6, 0), Q(9.4, 0), Q(9.4, .6), Q(2.6, .6)], [Q(9.4, 0), Q(14, 0), Q(14, 1.2), Q(9.4, 1.2)], [Q(14, 0), Q(15.6, 0), Q(15.6, .6), Q(14, .6)]]) under(w, 'limeCream', r, 35.745);
    { const s = along(w, Q(-.1, 2), Q(2.6, 2)); s.put(GREEN, -.2, s.l, 35.5, 35.74, -.12, .12); s.put('brickPale', 0, s.l, 32, 32.72, -1.9, .5); post(w, GREEN, Q(-.15, 2), .22, 32.1, 35.74); }
    // the hall: a door of brown metal and glass deep between two walls
    { const s = along(w, Q(9.4, 1.2), Q(14, 1.2)); glazed(s, BROWN, 1.1, 4.1, 33.3, 35.35, .03, 4); s.put(BROWN, 1.1, 4.1, 35.35, 35.5, 0, .1); s.put('marble', .3, 4.4, 32.6, 33.3, 0, 1.1); s.put('limeCream', 0, s.l, 35.5, 35.74, 0, .1); }
    // louvres of green metal on a foot of tile under the balconies
    w.put('brickPale', U(15.6), U(18.9), 32.6, 33.9, 0, .1); for (let i = 0; i < 4; i++) for (const y of [34.1, 34.95]) { const a = U(15.75) + i * .78; w.put(GREEN, a, a + .68, y, y + .7, 0, .04); if (!w.detail) for (let v = y + .08; v < y + .65; v += .1) w.put('ironGreen', a + .04, a + .64, v, v + .02, .04, .045); }
    // the column of balconies and its blank side; a closed room over them with a round window
    const a = U(15.6), b = U(18.9), D = 1.2; w.put(CREAM, b - .16, b, 38.8, 49.05, 0, D);
    for (const [y0, y1, y2] of [[38.8, 40.4, 41.3], [41.3, 43.4, 43.9], [43.9, 46.3, 46.6], [46.6, 49.05, 49.05]] as const) { const h = Math.min(y1, y0 + 1.25); w.put(CREAM, a, b - .16, y0, h, D - .12, D); w.put(CREAM, a, a + .12, y0, h, 0, D - .12); w.put(CREAM, a + .12, b - .16, y0, y0 + .2, 0, D - .12); if (y2 > h + .1) { w.put('glass', a + .7, b - .7, h - .9, y2 - .15, 0, .03); if (w.detail < 2) for (const u of [a + .7, (a + b) / 2 - .03, b - .76]) w.put(BROWN, u, u + .06, h - .9, y2 - .15, .03, .06); } }
    under(w, 'limeCream', [Q(15.6, -D), Q(18.9, -D), Q(18.9, 0), Q(15.6, 0)], 38.795); for (const u of [a, b - .25]) { w.put(CREAM, u, u + .25, 38.3, 38.8, 0, .8); w.put(CREAM, u, u + .25, 37.9, 38.3, 0, .4); }
    w.put(CREAM, a, b, 49.05, 54.3, 0, D); disc(w, BROWN, (a + b) / 2 - .3, 51.65, .85, D + .012); disc(w, 'glass', (a + b) / 2 - .3, 51.65, .75, D + .022); if (w.detail < 2) { const c = (a + b) / 2 - .3; w.put(BROWN, c - .03, c + .03, 50.9, 52.4, D + .02, D + .05); w.put(BROWN, c - .75, c + .75, 51.62, 51.68, D + .02, D + .05); }
    // the covered places for cars, a terrace over them
    const g = U(18.9), e = U(32.4); w.put(CREAM, g, e, 36.1, 36.6, -2.35, 0); w.put(CREAM, U(25.3), e, 36.1, 36.6, -7.1, -2.35); w.put(CREAM, g, e, 36.6, 37.6, -.2, 0); { const s = along(w, Q(32.4, 0), Q(32.4, 7.1)); s.put(CREAM, .2, s.l, 36.6, 37.6, -.2, 0); s.put(CREAM, 0, s.l, 33, 36.1, -.25, 0); }
    sheet(w, 'paving', [Q(18.9, .2), Q(25.3, .2), Q(25.3, 2.3), Q(18.9, 2.3)], 36.62); sheet(w, 'paving', [Q(25.3, .2), Q(32.2, .2), Q(32.2, 7.1), Q(25.3, 7.1)], 36.62); under(w, 'limeCream', [Q(18.9, 0), Q(29.3, 0), Q(29.3, 2.35), Q(18.9, 2.35)], 36.09);
    w.put(GREEN, g, U(29.3), 32.9, 36.09, -2.35, -2.25); for (const u of [24.1, 28.85]) w.put(CREAM, U(u), U(u) + .45, 32.9, 36.1, -.45, 0); w.put(CREAM, U(29.3), e, 32.9, 36.1, -7, 0); w.put(GREEN, U(29.9), U(31.5), 33.6, 35.7, 0, .04); if (!w.detail) for (const u of [30.3, 30.7, 31.1]) w.put('ironGreen', U(u), U(u) + .02, 33.65, 35.65, .04, .045);
  },
};

// ---- nº 2091: white flats, loggias to the west
const WHITE = { frame: 'white', w: .06 }, BLIND = 'limeOlive', WEST: readonly Span[] = [[36.9, 38.5], [39.9, 41.55]], EAST: readonly Span[] = [[36.95, 38.55], [39.95, 41.5], [43.1, 44.7]];
const flats: Block = {
  frame: 'limeDark', split: true, bare: true, stacks: [{ at: [557.2, 1024.3], w: .8, d: .8, top: 44.9 }, { at: [561.5, 1016.5], w: .9, d: .9, top: 46.9 }],
  cuts: {
    0: grid([[1.3, 3.4]], WEST, WHITE), 1: grid([[2, 3.4]], [[37, 38.2], [40, 41.2]], WHITE),
    2: [...grid([[4.7, 7.1]], EAST, WHITE), ...grid([[.15, .85], [1.6, 2.9]], [[37, 38.2], [40, 41.2]], WHITE), ...grid([[.5, 3.55], [4.2, 7.9]], [[32.5, 35.3]], undefined, 'loggia')],
    3: [[.9, 2.1, 43.1, 44.6, 'casement', WHITE], [.1, 4, 33, 35.35, 'plain', { frame: 'limeDark', w: .06 }]], 4: [], 5: [[.3, .85, 37.1, 37.9, 'casement', WHITE], [.1, .75, 40, 40.7, 'casement', WHITE]], 6: [],
    7: [...grid([[1.3, 2.6]], [[36.9, 38.4], [39.75, 41.3]], WHITE), [1.3, 2.6, 43.3, 44, 'casement', WHITE], [1.3, 2.6, 33.1, 35.25, 'door', { colour: 'limeDark', glazed: true }]],
    // the north wall stands over a garden and is not seen: a pair of windows on every storey
    8: grid([[1, 2.2]], EAST, WHITE), 9: [], 10: grid([[1.2, 2.4]], EAST, WHITE), 11: [...grid([[.25, 3.3]], WEST, WHITE), [.3, 3.3, 33.9, 35.25, 'loggia']], 12: [],
    13: grid([[2.5, 2.95]], WEST, WHITE), 14: [[.5, 3.2, 33.9, 35, 'casement', WHITE]], 15: [] },
  skin: (w, v) => {
    rollers(w, BLIND, w.id === 2 ? [.55, .7, .5, .3, .3, .6, .6] : w.id === 7 ? [.55, .55, 0] : [.3, .55]);
    const lip = (a: number, b: number, y: number, h: number) => { w.put('white', a, b, y, y + h, -.2, .015); w.put('limeAsh', a, b, y + h, y + h + .05, -.24, .05); };
    if (w.id === 2) { lip(-.05, 3.7, 42.3, 1.1); lip(3.7, w.l, 45.5, .3); { const s = along(w, behind(v[2], v[3], 3.7, 2.6), behind(v[2], v[3], 3.7)); s.put('white', 0, s.l, 45.5, 45.8, -.2, .015); } under(w, 'white', [behind(v[0], v[1], 0, 1.6), v[0], v[1], v[2], v[13]], 35.345); }
    if (w.id === 3 || w.id === 7) lip(0, w.l, 45.5, .3); if (w.id === 7) w.put('white', 0, w.l, 44.1, 45.5, -.2, .015); // the roof falls behind this wall, the wall keeps its height
    if (w.id === 0 || w.id === 1 || w.id > 13) lip(-.02, w.l + .02, 42.6, .5);
    if (w.id === 3 && w.detail < 2) { for (const u of [1, 2, 3]) w.put('limeDark', u - .03, u + .03, 33, 35.35, -.05, .03); w.put('limeDark', .1, 4, 34.9, 34.97, -.05, .03); w.put('white', w.l - .12, w.l - .02, 33, 45.5, .02, .12); }
    if (w.id === 5) { // the slot: a wall with a tall window above, a balcony below
      w.put('white', 0, w.l, 41.1, 45.85, 0, .95); w.put('white', 0, w.l, 44.8, 45.85, .95, 1.215); w.put('white', 0, w.l, 32.5, 35.8, 0, 1.2); w.put('white', -.05, w.l + .05, 35.55, 37, 1.55, 1.7); w.put('white', -.05, w.l + .05, 35.55, 35.75, .8, 1.56);
      w.put('limeDark', .72, 1.3, 41.5, 43.95, .95, .98); w.put('glass', .78, 1.24, 41.56, 43.89, .98, .99); if (w.detail < 2) for (const y of [42.1, 43.1]) w.put('limeDark', .72, 1.3, y, y + .05, .98, 1.01); w.put('ironGreen', w.l - .7, w.l - .05, 35.85, 37.9, 0, .04); }
    if (w.id === 0) { const s = along(w, behind(v[0], v[1], 0, 1.5), behind(v[0], v[1], 4, 1.5)); s.put('glass', 1.9, 3.1, 33.4, 34.9, 0, .03); if (w.detail < 2) { for (const u of [1.9, 2.47, 3.04]) s.put('limeDark', u, u + .06, 33.4, 34.9, .03, .06); w.put('white', .05, .15, 32, 42.6, .02, .12); } post(w, 'brickPale', behind(v[0], v[1], 5.15, .4), .25, 31.8, 35.35); }
    if (w.id === 14) { // the loggias: two storeys open to the west and round the corner, parapets, a wall between them
      const c = behind(v[15], v[0], 2.6), n = behind(v[13], v[14], 3.4), open = [v[15], c, n, v[14]] as const;
      for (const [y0, y1] of [[35.35, 36.9], [38.5, 40]] as const) { w.put('white', 0, w.l, y0, y1, -.16, 0); under(w, 'white', open, y0); sheet(w, 'brickPale', [...open], y0 + .22); const s = along(w, v[15], c); s.put('white', 0, s.l, y0, y1, -.16, 0); }
      under(w, 'white', open, 41.695); w.put('white', 3.3, 3.5, 35.35, 41.7, -1.95, -.16); w.put('white', 0, .2, 35.35, 41.7, -1.6, 0); w.put('white', w.l - .3, w.l, 35.35, 41.7, -.3, 0);
      const s = along(w, n, c); for (const y of [35.6, 38.75]) for (const [a, b] of [[.7, 3], [5.6, 7.9]] as const) { s.put('glass', a, b, y, y + 2.2, 0, .03); s.put(BLIND, a, b, y + 1, y + 2.2, .03, .06); if (w.detail < 2) for (const u of [a, (a + b) / 2 - .03, b - .06]) s.put('limeDark', u, u + .06, y, y + 2.2, .03, .07); } }
  },
};

// ---- nº 5256: white, seen through a tree: a glazed strip under the eave; the rest is supposed
const wing: Block = { frame: 'white', split: true, bare: true, cuts: { 0: grid([[1, 2.1], [4.1, 5.2]], [[37.2, 38.6], [40.4, 41.8]], WHITE), 1: grid([[3.4, 4.5], [7.6, 8.7]], [[37.2, 38.6], [40.4, 41.8], [43.6, 44.9]], WHITE), 2: [], 3: [], 4: [] },
  skin: (w, v) => { if (w.id === 0 || w.id === 1) w.put('white', 0, w.id ? 2.3 : w.l, 42.5, 43.45, -.15, .01); if (w.id) return; const t: P = [v[4][0] + (v[0][0] - v[4][0]) * .73, v[4][1] + (v[0][1] - v[4][1]) * .73], s = along(w, t, behind(v[1], v[2], 2.3)); glazed(s, 'white', 2.2, s.l - .5, 43.7, 45.2, .03, 5); s.put('timberDark', 2.1, s.l - .4, 43.55, 43.7, 0, .12); s.put('limeDark', .6, 1.5, 42.65, 44.7, 0, .04); } };

// ---- the old wall of the street with sheds behind it: plaster on dark stone, tiles along the top
const wall = (height: number, cuts: Block['cuts'], more?: (w: Wall) => void): Block => ({ frame: 'white', bare: true, cuts: { 0: [], ...cuts }, skin: (w) => { if (w.id) return; coat(w, 'rubbleDark', -.02, w.l + .02, w.foot - .5, 33.35, .08); w.put('moss', 0, w.l, 33.35, 33.4, 0, .1); w.put('tile', -.05, w.l + .05, height, height + .14, -.25, .16); more?.(w); } });
/** What is left of that wall where no shed leans on it. */
const ruin = (w: Wall, p: P, q: P, g0: number, g1: number, h: number, sheets = false) => { const s = street(w, p, q, g0, g1); s.wall('rubbleDark', 0, s.s.l, h, sheets ? undefined : 'moss'); if (sheets) { s.s.put('ribMoss', 0, s.s.l, g0 + h - .1, g0 + 2.7, -.16, -.12); if (!w.detail) for (let u = .1; u < s.s.l; u += .3) s.s.put('ribMoss', u, u + .12, g0 + h, g0 + 2.69, -.12, -.09); } };
const shed = (cuts: Block['cuts']): Block => ({ frame: 'white', bare: true, cuts, skin: () => {} }), DOOR = { colour: 'timberWorn' };
/** The yard beside the flats: low walls, the grey one runs on to the street. */
const yard: Block = { frame: 'white', bare: true, cuts: {}, skin: (w) => { if (w.id) return; for (const [p, q] of [[[547.2, 1030.6], [541.7, 1018.6]], [[541.7, 1018.6], [547.9, 1016.8]], [[547.9, 1016.8], [554.2, 1013.6]]] as [P, P][]) { const s = street(w, p, q, 33.1, 33.7); s.wall('limeGrey', 0, s.s.l, .95, 'limeAsh'); } } };

export const BLOCKS689: Record<number, Block> = { 446348946: long, 1753468617: flats, 877461736: wing, 812027910: yard,
  560582261: wall(35.65, { 2: [[4, 5, 31.9, 33.8, 'door', DOOR]] }, (w) => ruin(w, [586.1, 1020.7], [578.4, 1025], 32.35, 32.25, 1.1, true)), 1445466600: wall(35.6, { 2: [[5, 6, 32, 33.9, 'door', DOOR]] }), 462616948: wall(36.45, { 2: [[2, 3, 32.2, 34.1, 'door', DOOR]] }),
  469319991: wall(35.15, { 2: [[7, 8, 31.4, 33.3, 'door', DOOR]] }, (w) => { ruin(w, [562, 1031.4], [552, 1036], 32.15, 32.3, 1); ruin(w, [552, 1036], [544.2, 1040.2], 32.3, 32.6, 1); }),
  // sheds of the gardens, seen from the air only: a door each
  1913918396: shed({ 1: [[5, 7.2, 31.2, 33.4, 'door', DOOR]] }), 1685452423: shed({ 3: [[2, 3.1, 30.5, 32.4, 'door', DOOR]] }), 1256073912: shed({ 2: [[4, 5, 30.1, 32.1, 'door', DOOR]] }), 1355566948: shed({ 2: [[2.6, 3.6, 32.1, 34.1, 'door', DOOR]] }), 553086697: shed({ 2: [[1.5, 2.4, 35.4, 37.4, 'door', DOOR]] }) };
export const { relief: bras689Relief, front: bras689Front } = faces(BLOCKS689);
