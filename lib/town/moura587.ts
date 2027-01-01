import type { MeshKit, V3 } from '../../src/world3d/landmarks/meshKit.ts';
import type { House, P } from './city.ts';
import { along, at, coat, entry, measuredFronts, pier, rail, sloped, spun, type Block, type Cut, type More, type Wall } from './deus611.ts';

// Travessa Moura e Sá, 2026 (ticket 587): openings and relief of the volumes in scripts/town/moura587.mjs.
// Street View of September 2026, heights against the laser of 2024, +-0.3 m. Dossier: dossiers/today/travessa-moura-e-sa
const NONE: More = { frame: 'limeGrey', w: .06 }, STONE: More = { frame: 'limeGrey', w: .2 }, WHITE: More = { frame: 'white', w: .2 };
/** A stone sill under an opening. */
const sills = (w: Wall, finish: string, cuts: readonly Cut[], over = .2) => { if (w.detail < 2) for (const [a, b, y] of cuts) w.put(finish, a - over, b + over, y - .12, y, 0, .14); };
/** A roller shutter let down from the head, as a share of the opening. */
const roller = (w: Wall, finish: string, [a, b, y0, y1]: readonly [number, number, number, number, ...unknown[]], share = .8) => { if (w.detail < 2) w.put(finish, a + .03, b - .03, y1 - (y1 - y0) * share, y1, -.07, -.03); };
/** A balcony with sides of concrete. */
const tub = (w: Wall, finish: string, a: number, b: number, y0: number, y1: number, d: number, t = .1) => { w.put(finish, a, b, y0, y0 + .18, 0, d); w.put(finish, a, b, y0 + .18, y1, d - t, d); for (const u of [a, b - t]) w.put(finish, u, u + t, y0 + .18, y1, 0, d - t); };
/** A hand rail on a few posts over such a balcony. */
const bar = (w: Wall, finish: string, a: number, b: number, y: number, h: number, d: number) => { w.put(finish, a, b, y + h - .05, y + h, d - .07, d - .02); for (const u of [a, b - .05]) w.put(finish, u, u + .05, y + h - .05, y + h, 0, d - .07); if (w.detail < 2) for (const u of [a, (a + b) / 2, b - .05]) w.put(finish, u, u + .05, y, y + h - .05, d - .07, d - .02); };
/** Blue tubes one over the other. */
const tubes = (w: Wall, a: number, b: number, y: number, d: number, n = 4, back = true) => { const s = w.detail > 1 ? 2 : 1; for (let i = 0; i < n; i += s) { const h = y + .2 * (i + 1); w.put('cobalt', a, b, h, h + .05, d - .05, d); if (back) for (const u of [a, b - .05]) w.put('cobalt', u, u + .05, h, h + .05, 0, d - .05); } if (w.detail < 2) for (const u of [a + .2, b - .25]) w.put('cobalt', u, u + .05, y, y + .2 * n, d - .09, d - .05); };
/** Two closed leaves of louvres. */
const louvres = (w: Wall, finish: string, [a, b, y0, y1]: readonly [number, number, number, number, ...unknown[]]) => { if (w.detail > 1) return; const m = (a + b) / 2;
  for (const [p, q] of [[a, m - .01], [m + .01, b]]) { w.put(finish, p, q, y0, y1, -.08, -.05); for (const u of [p, q - .07]) w.put(finish, u, u + .07, y0, y1, -.05, -.02); for (const y of [y0, (y0 + y1) / 2 - .04, y1 - .08]) w.put(finish, p + .07, q - .07, y, y + .08, -.05, -.02); if (!w.detail) for (let y = y0 + .12; y < y1 - .1; y += .075) w.put(finish, p + .07, q - .07, y, y + .035, -.05, -.03); } };
/** A light of the basement: a pane in its frame behind bars, drawn on the plinth. */
const light = (w: Wall, frame: string, bars: string, a: number, b: number, y0: number, y1: number, d = .05) => { if (w.detail > 1) return; w.put(frame, a - .12, b + .12, y0 - .1, y1 + .12, 0, d); w.put('glass', a, b, y0, y1, d, d + .01); for (let u = a + .1; u < b - .05; u += .16) w.put(bars, u, u + .025, y0, y1, d + .01, d + .03); w.put(bars, a, b, (y0 + y1) / 2, (y0 + y1) / 2 + .025, d + .01, d + .03); };

/** A ring of wrought iron. */
const curl = (w: Wall, p: P, q: P, finish: string, u: number, y: number, r: number, d: number) => { for (const s of [-1, 1]) sloped(w, p, q, finish, Array.from({ length: 6 }, (_, i) => { const a = Math.PI * i / 5, h = y + s * r * Math.sin(a); return [u - r * Math.cos(a), h - .016, h + .016, d - .02, d] as const; })); };
/** A parapet with two rows of square holes, climbing from the floor `y0` at `a` to `y1` at `b`. */
const pierced = (w: Wall, p: P, q: P, finish: string, a: number, b: number, y0: number, y1: number, d0: number, d1: number) => { const at = (u: number) => y0 + (y1 - y0) * (u - a) / (b - a), band = (s: number, e: number, low: number, high: number) => sloped(w, p, q, finish, [[s, at(s) + low, at(s) + high, d0, d1], [e, at(e) + low, at(e) + high, d0, d1]]);
  if (w.detail > 1) { band(a, b, -.25, .92); return; } for (const [low, high] of [[-.25, .2], [.38, .5], [.68, .92]]) band(a, b, low, high);
  for (const [low, high, off] of [[.2, .38, 0], [.5, .68, .16]]) for (let u = a - off; u < b; u += .32) { const s = Math.max(a, u), e = Math.min(b, u + .15); if (e > s + .02) band(s, e, low, high); } };

/** Nº 16, cream over a rust-brown plinth, two concrete balconies, a broad dormer over the cornice. */
const cream: Block = {
  cuts: { 0: [[1.5, 2.65, 108.9, 110, 'casement', NONE], [4.25, 5.15, 107.12, 109.95, 'door', entry('timberDark')], [6.75, 7.85, 108.95, 110.05, 'casement', NONE], [1.5, 2.65, 111.06, 113.2, 'casement', NONE], [4.35, 5.3, 112.35, 113.2, 'casement', NONE], [6.7, 7.8, 111.06, 113.2, 'casement', NONE]] },
  skin: (w, v) => { const rust = 'latticeRust';
    if (w.id === 1) { coat(w, 'limeSmoke', 0, w.l, 107.9, 110.6, .02); coat(w, rust, 0, w.l, w.foot, 107.9, .04);
      // a gate for cars to the yard, hung on piers of brick, between this house and the block to the south
      const p: P = [278.85, -472.5], q: P = [279.25, -468.1], g = along(w, p, q), L = g.l; for (const a of [0, L - .45]) pier(g, 'brickOrange', a, a + .42, 106.4, 108.4, -.42, 0);
      for (const [a, b] of [[.45, L / 2 - .02], [L / 2 + .02, L - .48]]) { g.put('iron', a, b, 106.95, 107.5, -.2, -.16); for (const y of [107.72, 107.95]) g.put('iron', a, b, y, y + .05, -.2, -.16); for (const u of [a, b - .06]) g.put('iron', u, u + .06, 106.95, 108.1, -.21, -.15); }
      sloped(w, p, q, 'iron', [[.45, 108.06, 108.12, -.2, -.16], [L / 2, 108.34, 108.4, -.2, -.16], [L - .48, 108.06, 108.12, -.2, -.16]]); return; }
    if (w.id) return;
    coat(w, rust, 0, w.l, w.foot, 107.87, .04); w.put('limeFaint', 0, w.l, 113.75, 114.25, 0, .07); w.put('timberDark', 0, w.l, 114.36, 114.46, .3, .42); w.put('timberDark', .02, .12, 107.2, 114.36, .04, .14);
    sills(w, 'limeGrey', w.cuts.filter((c) => c[2] > 108 && c[2] < 109)); for (const i of [0, 2, 3, 5]) roller(w, 'timberDark', w.cuts[i], i === 2 ? .35 : i === 3 ? .6 : .85);
    for (const [a, b] of [[.95, 3.25], [5.9, 8.45]]) { tub(w, 'limeSmoke', a, b, 110.75, 111.72, .85); bar(w, rust, a, b, 111.72, .33, .85); }
    // the dormer: a low band of panes in brown wood under an edge of tiles
    w.put('limeFaint', 2.9, 6.8, 114.4, 115.85, -.1, .01); w.put('glass', 3.2, 6.5, 114.95, 115.6, .01, .03); for (let i = 0; i < 5; i++) { const u = 3.16 + i * .815; w.put('timberDark', u, u + .08, 114.9, 115.65, .03, .06); } for (const y of [114.9, 115.58]) w.put('timberDark', 3.16, 6.5, y, y + .07, .03, .06); sloped(w, v[0], v[1], 'tile', [[2.8, 115.85, 115.98, -.1, .22], [6.9, 115.85, 115.98, -.1, .22]]);
    for (const a of [1.6, 6.8]) light(w, rust, rust, a, a + 1.05, 107.15, 107.6); if (w.detail < 2) w.put('glass', 4.4, 5, 109.25, 109.85, -.12, -.01); },
};
/** The added strip behind it, a glazed gallery under white sheet. Its east side is a guess. */
const strip: Block = { cuts: { 2: at([2.4, 6], .5, 111.6, 112.9, {}) },
  skin: (w) => { if (w.id !== 1) return; coat(w, 'limeSmoke', 0, w.l, 107.9, 110.6, .02); coat(w, 'latticeRust', 0, w.l, w.foot, 107.9, .04); w.put('glass', .1, w.l - .1, 111.9, 113.35, 0, .02); for (let i = 0; i < 6; i++) { const u = .08 + i * (w.l - .22) / 5; w.put('timberDark', u, u + .06, 111.9, 113.35, .02, .05); } for (const y of [111.86, 112.6, 113.32]) w.put('timberDark', .08, w.l - .08, y, y + .06, .02, .05); } };
/** Nº 14, sand-coloured, its stair in a bay lit by three slits. */
const bay: Block = {
  cuts: { 0: [[1.55, 2.75, 108.9, 110.25, 'casement', NONE], [6.1, 7.25, 108.9, 110.25, 'casement', NONE], [1.55, 2.7, 111.3, 114.1, 'casement', entry('white', NONE)], [6.1, 7.25, 111.3, 114.1, 'casement', entry('white', NONE)]], 2: [...at([2], .55, 108.9, 110.25, NONE), ...at([2, 6.6], .55, 111.5, 112.95, {})] },
  skin: (w) => { if (w.id) return; const sand = 'limeButter', d = .35;
    coat(w, 'limeTan', 0, w.l, w.foot, 107.8, .03); w.put(sand, 3.35, 3.9, w.foot, 114.55, 0, d); w.put(sand, 4.85, 5.4, w.foot, 114.55, 0, d); w.put(sand, 3.9, 4.85, 109.25, 110.8, 0, d); w.put(sand, 3.9, 4.85, 112.9, 114.55, 0, d);
    w.put('doorRed', 3.9, 4.85, 107.1, 109.25, 0, .06); if (w.detail < 2) { for (const u of [4, 4.43]) for (const y of [107.3, 108.3]) w.put('timberDark', u, u + .33, y, y + .8, .06, .075); w.put('limeGrey', 3.85, 4.9, 106.9, 107.1, 0, .6); }
    // the slits are panes with thin crossed bars between piers as deep as the bay
    w.put('glass', 3.9, 4.85, 110.8, 112.9, 0, .08); for (const u of [3.9, 4.16, 4.5, 4.77]) w.put(sand, u, u + (u > 4.1 && u < 4.7 ? .1 : .08), 110.8, 112.9, .08, d); if (!w.detail) for (const u of [3.98, 4.26, 4.6]) for (let y = 111; y < 112.9; y += .26) w.put('limeGrey', u, u + .17, y, y + .025, .08, .1);
    w.put('limeGrey', 2.95, 5.75, 109.45, 109.6, 0, .85); w.put(sand, 0, w.l, 114.45, 114.72, 0, .12);
    for (const c of w.cuts.slice(0, 2)) { w.put('limeGrey', c[0] - .1, c[1] + .1, c[3], c[3] + .22, 0, .18); sills(w, 'limeGrey', [c]); } roller(w, 'white', w.cuts[0], .95); roller(w, 'white', w.cuts[1], .3);
    for (const [a, b] of [[.75, 3.2], [5.6, 8.15]]) { tub(w, 'limeSmoke', a, b, 111.1, 112.05, .85); bar(w, 'latticeRust', a, b, 112.05, .35, .85); }
    for (const a of [1.65, 6.15]) light(w, 'limeGrey', 'white', a, a + .95, 107.02, 107.45); },
};
/** Nº 12, flats of the 1970s: brown tiles in three bands, two columns of concrete balconies over the garages. */
const tiled: Block = {
  cuts: { 0: [[.2, 2.5, 106.45, 108, 'door', entry('timberPale')], [3.05, 4.95, 106.5, 108, 'door', entry('iron')], [5.6, 7.75, 106.6, 108, 'door', entry('timberPale')], ...[108.44, 111.04, 113.64].flatMap((y) => [[.83, 2.65], [5.45, 7.25]].map(([a, b]): Cut => [a, b, y, y + 2.16, 'casement', entry('white')]))],
    2: [109.3, 111.9, 114.5].flatMap((y) => at([1.9, 6.3], .6, y, y + 1.2, NONE)) },
  skin: (w) => { if (w.id) return; const grey = 'limeSmoke';
    for (const [y0, y1] of [[108.8, 110.75], [111.35, 113.35], [113.9, 115.95]]) for (const [a, b] of [[0, .78], [2.7, 5.4], [7.3, w.l]]) w.put('mosaicTaupe', a, b, y0, y1, 0, .03);
    w.put('white', -.02, w.l + .02, 116.12, 116.24, 0, .82); w.put('sheetRust', -.05, w.l + .05, 116.2, 116.36, .82, .9);
    w.cuts.slice(3).forEach((c, i) => roller(w, 'white', c, [.75, .1, .8, .95, .75, .9][i]));
    for (const [i, y] of [108.4, 111, 113.6].entries()) { tub(w, grey, .5, 3, y - .25, y + .3, .95); tub(w, i ? grey : 'white', 4.6, 7.5, y - .25, y + .3, .95); rail(w, 'iron', i ? .52 : .15, i ? 2.98 : 3.6, y + .3, .93, .52, .12); rail(w, i > 1 ? 'ironWhite' : 'iron', i ? 4.62 : 4.2, i ? 7.48 : 7.85, y + .3, .93, .52, .12); }
    if (w.detail < 2) { for (let u = 3.15; u < 4.9; u += .22) w.put('white', u, u + .03, 106.5, 108, -.06, -.02); for (let y = 106.7; y < 108; y += .25) w.put('white', 3.08, 4.92, y, y + .03, -.06, -.02); w.put('iron', 5.5, 7.2, 108.75, 110.3, .05, .06); } },
};
const BRICK = 'brickOrange', CREAM = 'limeFaint', ROWS = [[109.6, 110.55], [112.35, 113.3], [115.05, 115.95]] as const, DOORS = [[108.72, 110.55], [111.42, 113.3], [114.08, 115.9]] as const;
/** Nº 18, flats of the 1980s in bright brick with cream panels and blue tubes. */
const brick: Block = {
  cuts: { 0: [[2.3, 4.1, 105.9, 107.95, 'door', entry('white')], [6.3, 7.85, 107.05, 107.95, 'casement', NONE], ...DOORS.map(([a, b]): Cut => [1.8, 3.8, a, b, 'casement', entry('white')]), ...ROWS.map(([a, b]): Cut => [6.43, 8.3, a, b, 'casement', NONE])],
    4: [[1.25, 2.8, 106.2, 108, 'door', entry('white')], [4.25, 6.1, 106.25, 108, 'door', entry('white')], ...ROWS.map(([a, b]): Cut => [.5, 2.35, a, b, 'casement', NONE]), ...DOORS.map(([a, b]): Cut => [4.2, 6.35, a, b, 'casement', entry('white')])],
    6: ROWS.flatMap(([a, b]) => at([3.2, 6.2, 11.8, 14.8], .6, a, b, NONE)),
    7: [[106.9, 107.7], [109.55, 110.4], [112.15, 113], [114.75, 115.55]].map(([a, b]): Cut => [5.35, 5.75, a, b, 'plain', NONE]).concat([[7.45, 9.6, 106.8, 107.75, 'casement', NONE], [7.5, 9.65, 114.5, 115.55, 'casement', NONE]]) },
  skin: (w, v) => {
    // the cream fascia hides the eaves and runs on over the glazed stair; a blue edge along its top
    if (w.id === 0) { const g = along(w, v[0], v[5]); g.put(CREAM, -.12, g.l + .02, 116.45, 117.95, -.3, .12); g.put('cobalt', -.15, g.l + .05, 117.95, 118.05, -.32, .16); g.put(CREAM, 8.75, 11.25, 116.35, 116.45, -.9, .1); }
    if (w.id === 7 || w.id === 6) { w.put(CREAM, -.1, w.l + .1, 116.45, 117.95, -.2, w.id === 7 ? .3 : .1); w.put('cobalt', -.12, w.l + .12, 117.95, 118.05, -.22, w.id === 7 ? .34 : .14); }
    if (w.id === 0) { coat(w, CREAM, 1.29, 6, 108.7, 110.75); coat(w, CREAM, 4.2, 8.35, 111.4, 113.5); coat(w, CREAM, 4.2, 6.05, 113.5, 116.3); roller(w, 'white', w.cuts[1], .1); w.cuts.slice(2, 5).forEach((c, i) => roller(w, 'white', c, [.15, .8, .9][i])); roller(w, 'white', w.cuts[6], .7);
      // corner balconies of brick wrapped in blue tubes
      for (const [y0, y1] of [[108.08, 108.66], [110.75, 111.35], [113.1, 113.75]]) { w.put(BRICK, -.7, 4.3, y0, y1, 0, 1); w.put(BRICK, -.7, 0, y0, y1, -1.3, 0); tubes(w, -.68, 4.28, y1, .97); if (w.detail < 2) for (let i = 0; i < 4; i++) w.put('cobalt', -.7, -.65, y1 + .2 * (i + 1), y1 + .2 * (i + 1) + .05, -1.3, 0); }
      // beds of plants behind a low wall of concrete
      w.put('concrete', -.6, 8.45, 104, 106.8, .95, 1.15); w.put('concrete', -.6, -.4, 104, 106.8, 0, .95); w.put('bedEarth', -.4, 8.45, 104, 106.6, 0, .95); if (w.detail < 2) for (let i = 0; i < 14; i++) { const u = -.2 + i * .6, h = .22 + .2 * Math.abs(Math.sin(i * 2.1)); sloped(w, v[0], v[1], 'hedge', [[u, 106.55, 106.62, .2, .75], [u + .28, 106.55, 106.6 + h, .15, .85], [u + .56, 106.55, 106.62, .25, .7]]); }
      w.put('cobalt', 8.55, 8.67, 106.6, 116.45, 0, .12); w.put(BRICK, 0, 8.75, 107.98, 108.12, 0, .05); }
    if (w.id === 2) { const d = .03; w.put('glass', .1, w.l - .1, 110.1, 114.5, 0, d); if (w.detail < 2) { for (let i = 0; i < 5; i++) { const u = .08 + i * (w.l - .22) / 4; w.put('cobalt', u, u + .07, 110.1, 114.5, d, .09); } for (let i = 0; i < 7; i++) w.put('cobalt', .08, w.l - .08, 110.06 + i * .735, 110.13 + i * .735, d, .09); }
      w.put(CREAM, 0, w.l, 109.4, 110.05, 0, 1.05); w.put('glass', .1, 2.25, 107.35, 109.35, 0, d); for (const u of [.05, .72, 1.45, 2.2]) w.put('timberDark', u, u + .08, 107.3, 109.4, d, .08); w.put('timberDark', .05, 2.28, 109.3, 109.4, d, .08);
      for (let i = 0; i < 8; i++) w.put('limeGrey', .02, w.l - .02, 105, 107.3 - i * .18, i ? .9 + .28 * (i - 1) : 0, .9 + .28 * i); }
    if (w.id === 4) { coat(w, CREAM, 2.8, 6.36, 108.7, 110.75); coat(w, CREAM, .5, 3.75, 111.35, 113.45); coat(w, CREAM, 2.8, 3.75, 113.45, 116.2); w.put('cobalt', .03, .15, 106.3, 116.45, 0, .12); w.put(BRICK, 0, w.l, 107.98, 108.12, 0, .05); for (const [y] of DOORS) tubes(w, 4.05, 6.5, y + .1, .16); w.cuts.slice(2, 5).forEach((c, i) => roller(w, 'white', c, [.25, .75, .95][i])); w.cuts.slice(5).forEach((c, i) => roller(w, 'white', c, [.25, .8, .85][i])); }
    // round balconies on the side of the lane
    if (w.id === 6) { const o = v[6], t: P = [(v[7][0] - o[0]) / w.l, (v[7][1] - o[1]) / w.l], r = 1.6, n = w.detail ? 6 : 12, on = (i: number): P => { const k = Math.PI * (i / n - .5), a = 8.8 + r * Math.sin(k), d = r * Math.cos(k); return [o[0] + t[0] * a - t[1] * d, o[1] + t[1] * a + t[0] * d]; };
      for (const [y, h, finish] of [[108.35, .95, BRICK], [111.05, .95, BRICK], [113.75, .95, BRICK], [116.5, 1.45, CREAM]] as const) { spun(w, v[6], v[7], finish, 8.8, 0, [[1.4, y - .2], [1.56, y - .08], [.05, y]]); for (let i = 0; i < n; i++) { const g = along(w, on(i), on(i + 1)); g.put(finish, 0, g.l, y - .12, y + h, -.1, 0); } } return; }
    if (w.id === 7) {
      // the rooms on the north come forward over two storeys; their roof is a terrace
      w.put(BRICK, 6.45, 11.3, 108, 114, 0, .85); tubes(w, 6.5, w.l + 1, 113.95, .84); for (const [y0, y1] of [[109.7, 110.75], [112.45, 113.45]]) { w.put('glass', 7.7, 9.9, y0, y1, .85, .86); w.put('white', 7.7, 9.9, y0 + .42, y1, .86, .89); if (w.detail < 2) { w.put('limeGrey', 7.6, 10, y0 - .08, y0, .85, .95); w.put('timberDark', 8.77, 8.83, y0, y0 + .42, .86, .88); } }
      w.put('cobalt', 6.2, 6.32, 105, 116.45, 0, .12);
      // the garage at the foot of the lane
      w.put('limeAsh', -2.75, .1, 102.3, 106.4, -8, -.02); w.put('cobalt', -2.3, -.08, 102.9, 105.35, -.02, .02); w.put('limeDark', -2.8, .1, 106.4, 106.46, -8, .03); if (w.detail < 2) for (let u = -2.25; u < -.1; u += .2) w.put('cobalt', u, u + .1, 102.95, 105.3, .02, .045); w.put('cobalt', -2.68, -2.58, 102.9, 106, 0, .1);
      // the lane ends over Rua Nicolau Chanterenne on a dark wall of concrete with a rail of green tubes
      const p: P = [299.5, -518.2], q: P = [278, -525.6], k = [[0, 102.45], [.6, 103.3], [3.7, 104.2], [6.8, 104.6], [10, 105.05], [13.2, 105.3], [16.4, 105.45], [22.7, 105.45]] as const;
      sloped(w, p, q, 'limeDark', k.map(([u, y]) => [u, 101.4, y + .3, -.35, 0] as const)); for (const h of [.72, 1.12]) sloped(w, p, q, 'ironGreen', k.slice(1).map(([u, y]) => [u, y + h, y + h + .05, -.2, -.15] as const));
      if (w.detail < 2) { const g = along(w, p, q); for (let u = .7; u < g.l; u += 1.6) { const i = Math.max(1, k.findIndex(([a]) => a >= u)), [a, y0] = k[i - 1], [b, y1] = k[i]; const y = y0 + (y1 - y0) * (u - a) / (b - a); g.put('ironGreen', u, u + .05, y + .25, y + 1.16, -.2, -.15); } } } },
};
/** The landing where the outer stair of nº 21 turns. */
const TURN = 109.3;
/** The empty plot south of nº 21: a low white wall, a grey pier, a rusty gate, the old wall along the lane, and the corner of a ruin behind it. `u` runs north from the first pier of the garden. */
const ruined = (w: Wall, p: P, q: P, g: Wall) => { const rust = 'rust', old = 'limeSand';
  g.put('white', -.25, 0, 106.3, 108.4, -.25, 0); g.put('limeBlush', -.25, 0, 108.4, 108.54, -.29, .04); g.put(old, -.55, -.25, 106.3, 108.82, -.32, .02);
  // the gate: thin bars, a cross below, curls above
  g.put(rust, -1.5, -.55, 108.46, 108.5, -.2, -.16); g.put(rust, -1.5, -.55, 107.88, 107.92, -.2, -.16); for (const u of [-1.5, -.59]) g.put(rust, u, u + .04, 107, 108.5, -.2, -.16);
  if (w.detail < 2) { for (let u = -1.37; u < -.62; u += .13) g.put(rust, u, u + .02, 107.05, 108.5, -.19, -.17); for (const k of [0, 1]) sloped(w, p, q, rust, [[-1.48, 107.08 + k * .78, 107.11 + k * .78, -.17, -.15], [-.57, 107.86 - k * .78, 107.89 - k * .78, -.17, -.15]]); if (!w.detail) for (const u of [-1.3, -1.11, -.94, -.75]) curl(w, p, q, rust, u, 108.14, .075, -.16); }
  // the old wall keeps two metres over the pavement
  const top = [[-17.7, 105.92], [-14.7, 106.15], [-11.7, 106.46], [-8.7, 106.78], [-6.2, 107.02], [-3.7, 106.98], [-1.5, 106.95]] as const, over = (u: number) => { const i = Math.max(1, top.findIndex(([a]) => a >= u)), [a, y] = top[i - 1], [b, z] = top[i]; return y + (z - y) * (u - a) / (b - a); };
  sloped(w, p, q, old, top.map(([u, y], i) => [u, y - .9, y + [2, 2.02, 2, 2.05, 1.98, 1.9, 2][i], -.35, 0] as const)); if (w.detail > 1) return;
  // its plaster has come off the stones in three places
  for (const patch of [[[-5.7, 1.3, 1.7], [-4.6, .5, 1.85], [-3.5, -.2, 1.8], [-2.8, -.2, 1], [-2.4, -.2, .5]], [[-12.6, -.2, .25], [-11, -.2, .7], [-9.9, -.2, .9], [-9.5, -.2, .45]], [[-9.1, -.2, .3], [-7.8, -.2, .6], [-6.8, -.2, .25]]] as const) sloped(w, p, q, 'rubbleWarm', patch.map(([u, a, b]) => [u, over(u) + a, over(u) + b, -.01, .012] as const));
  sloped(w, p, q, 'hedge', [[-4.4, 108.88, 108.96, -.35, .02], [-3.4, 108.8, 109.05, -.4, .05], [-2.4, 108.72, 109.02, -.4, .07], [-1.8, 108.45, 109.1, -.38, .07], [-1.5, 108.6, 109, -.35, .04]]);
  const c: P = [270.3, -479.2], s: P = [-.122, .992], m: P = [-.992, -.122], at = (a: number, b: number): P => [c[0] + s[0] * a + m[0] * b, c[1] + s[1] * a + m[1] * b], box: P[] = [at(2.6, 0), c, at(0, 2.5), at(2.6, 2.5)];
  for (const [i, line] of [[[0, 110.5], [.7, 110.55], [.72, 111.4], [2.6, 111.6]], [[0, 111.6], [2.5, 111.35]], [[0, 111.35], [2.6, 110.6]], [[0, 110.6], [2.5, 110.5]]].entries()) sloped(w, box[i], box[(i + 1) % 4], old, line.map(([u, y]) => [u, 106, y, -.3, 0] as const)); };
/** Nº 21 to 25, white, two green doors in stone frames, a hood of tiles over the upper windows, a glazed gallery and a stair to the garden. */
const hooded: Block = {
  cuts: { 0: [[2.75, 3.65, 106.95, 110.1, 'door', entry('doorGreen', STONE)], [4.25, 5.25, 106.95, 110.1, 'door', entry('doorGreen', STONE)], [2.05, 3.2, 112, 113.35, 'casement', WHITE], [3.95, 5.05, 111.35, 113.35, 'casement', entry('white', WHITE)]], 10: [[.7, 2.2, 111.9, 113.25, 'casement', WHITE]],
    4: [...at([2, 6], .5, 108.3, 109.8, WHITE), ...at([2, 6], .5, 111.8, 113.1, WHITE)], 6: at([1.5], .5, 111.6, 112.9, {}) },
  skin: (w, v) => { const tan = 'slabHoney', hood = (a: number, b: number, y: number, rise: number) => { const m = (a + b) / 2, q = (b - a) / 4; sloped(w, v[w.id], v[(w.id + 1) % v.length], 'tile', [[a, y, y + .1, 0, .42], [a + q * .8, y + .08, y + .18, 0, .46], [m, y + rise, y + rise + .12, 0, .5], [b - q * .8, y + .08, y + .18, 0, .46], [b, y, y + .1, 0, .42]]); };
    if (w.id === 0) { coat(w, tan, 0, w.l, w.foot, 107.95, .05); for (const [a, b] of [[0, .4], [w.l - .5, w.l]]) coat(w, 'white', a, b, 107.95, 114.5, .05); w.put('white', 0, w.l, 114.35, 114.65, 0, .16); hood(1.65, 5.45, 113.65, .45); tub(w, 'white', 3.55, 5.65, 110.85, 111.3, .65); w.put('latticeRust', 3.57, 5.63, 111.3, 111.42, .57, .63);
      for (const c of w.cuts.slice(2)) roller(w, 'white', c, .9); sills(w, 'white', w.cuts.slice(2, 3)); if (w.detail < 2) for (const [a, b] of [[2.85, 3.55], [4.35, 5.15]]) w.put('glass', a, b, 109.2, 110, -.12, -.01);
      // the garden to the south: two piers with a red gate, and a wall that climbs to the corner of the house
      const l = w.l, e = (u: number): P => [v[0][0] + (v[1][0] - v[0][0]) / l * u, v[0][1] + (v[1][1] - v[0][1]) / l * u], p = e(-4.65), q = e(0), g = along(w, p, q);
      for (const [a, b] of [[0, .4], [1.25, 1.68]]) { pier(g, 'white', a, b, 106.4, 109.3, -.42, 0); spun(w, p, q, 'white', (a + b) / 2, -.21, [[.24, 109.4], [.2, 109.5], [.06, 109.62], [.01, 109.66]]); }
      g.put('doorMaroon', .42, 1.23, 106.9, 107.75, -.2, -.17); rail(g, 'doorMaroon', .42, 1.23, 107.75, -.15, 1.35, .12); const climb = [[1.68, 108.55], [2.38, 108.55], [3.65, 109.8], [4.65, 109.8]] as const; sloped(w, p, q, 'white', climb.map(([u, y]) => [u, 106.3, y - .16, -.25, 0] as const)); sloped(w, p, q, 'limeBlush', climb.map(([u, y]) => [u, y - .16, y, -.29, .04] as const));
      // behind it the stair comes down to the gate from its landing at the corner of the house
      const n = w.detail > 1 ? 4 : 13, run = 2.47 / n, fall = (TURN - 106.95) / n; for (let i = 0; i < n; i++) g.put('limeGrey', 3.6 - (i + 1) * run, 3.6 - i * run, 106.3, TURN - (i + 1) * fall, -1.1, -.25); g.put('limeGrey', 3.6, 4.62, 106.3, TURN, -1.14, -.25); pierced(w, p, q, 'limeBlush', 1.13, 3.6, 106.95, TURN, -1.2, -1.1); g.put('limeBlush', 1.03, 1.18, 106.3, 107.95, -1.23, -1.07);
      ruined(w, p, q, g); }
    if (w.id === 10) { hood(.35, 2.55, 113.5, .3); roller(w, 'white', w.cuts[0], .9); const n = w.detail > 1 ? 3 : 8, s = 1.75 / n, drop = (110.85 - TURN) / n; for (let i = 0; i < n; i++) w.put('limeGrey', .35 + i * s, .35 + (i + 1) * s, 110.45 - (i + 1) * drop, 110.85 - (i + 1) * drop, 0, 1);
      // the landing before the door of the gallery, and the upper flight along the wall
      w.put('white', 0, .35, 110.55, 110.85, 0, 1.08); w.put('white', 0, .35, 110.85, 111.77, .98, 1.08); pierced(w, v[10], v[0], 'white', .35, 2.1, 110.85, TURN, .98, 1.08); }
    // the gallery: panes in brown wood over a white wall, on the south and by the stair
    if (w.id === 8 || w.id === 9) { const y0 = 111, y1 = 113.15; w.put('glass', .08, w.l - .08, y0, y1, 0, .02); const n = Math.max(2, Math.round(w.l / .75)); for (let i = 0; i <= n; i++) { const u = .05 + i * (w.l - .17) / n; w.put('timberDark', u, u + .07, y0, y1, .02, .06); } for (const y of [y0 - .03, y0 + .75, y1 - .05]) w.put('timberDark', .05, w.l - .05, y, y + .07, .02, .06);
      if (w.id === 9) { w.put('timberDark', .98, 1.88, 110.85, 112.75, .02, .07); if (w.detail < 2) for (let u = 1.1; u < 1.75; u += .2) w.put('limeSmoke', u, u + .1, 111.7, 112.6, .07, .08); } } },
};
/** The yard between nº 17 and nº 21: a white wall under tiles, a gate of old boards, and an iron gate to the garden of nº 17. */
const yard: Block = { cuts: { 0: [[4.55, 6.45, 106.5, 109.05, 'door', entry('timberDark')]] },
  skin: (w, v) => { if (w.id) return; const crest = [[0, 109.25], [1.7, 109.45], [4.7, 109.47], [6.3, 109.66], [w.l, 109.82]] as const, y = (u: number) => { const i = Math.max(1, crest.findIndex(([a]) => a >= u)), [a, p] = crest[i - 1], [b, q] = crest[i]; return p + (q - p) * (u - a) / (b - a); };
    // the wall is whole up to its tiles, which climb to the pier of the iron gate
    const wall = (a: number, b: number, foot: number) => sloped(w, v[0], v[1], 'white', [a, ...crest.map(([u]) => u).filter((u) => u > a && u < b), b].map((u) => [u, foot, y(u), -.25, .15] as const));
    wall(0, 4.55, w.foot); wall(4.55, 6.45, 109.05); wall(6.45, w.l, w.foot); coat(w, 'slabHoney', 0, w.l, w.foot, 107.8, .17); sloped(w, v[0], v[1], 'tile', crest.map(([u, h]) => [u, h, h + .12, -.3, .25] as const)); w.put('limeSmoke', 6.75, 6.87, 107.2, 109.55, .15, .25);
    // four narrow leaves of old boards fill the gateway
    w.put('timberDark', 4.55, 6.45, 106.5, 109.05, -.12, -.07); if (w.detail < 2) for (let i = 0; i < 4; i++) { const a = 4.55 + i * .475; if (i) w.put('dark', a - .012, a + .012, 106.5, 109.05, -.07, -.065); for (const [low, high] of [[106.68, 107.45], [107.57, 107.75], [107.87, 108.9]]) { w.put('timberWorn', a + .08, a + .395, low, high, -.07, -.06); w.put('timberDark', a + .11, a + .365, low + .03, high - .03, -.06, -.045); } }
    const q: P = [274.7, -502.3], g = along(w, v[1], q), rust = 'sheetRust'; pier(g, 'limeSmoke', -.28, .06, 106.2, 109.45, -.35, .21); pier(g, 'limeSmoke', g.l - .38, g.l - .06, 106.2, 109.4, -.3, .05);
    // wrought iron: a sheet below, curls in rows between the bars, lilies over the rail
    for (const [a, b] of [[.08, .74], [.78, g.l - .4]]) { g.put(rust, a, b, 106.6, 107.45, -.14, -.11); rail(g, rust, a, b, 107.45, -.09, 1.47, .165); if (w.detail > 1) continue; g.put(rust, a, b, 108.7, 108.74, -.13, -.1);
      for (let i = 0; i < 4; i++) { const u = a + (b - a) * (i + .5) / 4; if (!w.detail) for (const [h, r] of [[107.55, .07], [107.93, .08], [108.27, .08], [109.01, .065]]) curl(w, v[1], q, rust, u, h, r, -.1); }
      for (let u = a + .012, i = 0; u < b; u += .165, i++) { const tip = i % 2 ? 109.42 : 109.28; g.put(rust, u - .012, u + .012, 108.9, tip - .1, -.125, -.1); sloped(w, v[1], q, rust, [[u - .035, tip - .12, tip - .1, -.125, -.1], [u, tip - .12, tip, -.125, -.1], [u + .035, tip - .12, tip - .1, -.125, -.1]]); } } } };
/** Nº 17, weathered pink with stone round its openings. */
const pink: Block = {
  cuts: { 0: [...at([1.5, 4.35], .48, 108.3, 109.9, STONE), [6.85, 7.7, 106.45, 109.75, 'door', entry('timberWorn', STONE)], ...at([1.5, 4.35, 7.27], .48, 111.85, 113.35, STONE)], 5: [[5.2, 6, 108.5, 109.9, 'casement', STONE], [5.2, 6, 111.9, 113.2, 'casement', STONE], [2, 2.8, 111.9, 113.2, 'casement', STONE]], 2: at([1.3], .45, 111.4, 112.6, {}) },
  skin: (w) => { if (w.id === 5) coat(w, 'limeGrey', 0, w.l, w.foot, 113.7, .02); if (w.id) return; coat(w, 'limeTan', 0, w.l, w.foot, 107.6, .05); w.put('limeGrey', 0, w.l, 110.98, 111.1, 0, .07); w.put('limeGrey', 0, w.l, 113.55, 113.78, 0, .16); w.put('ironWhite', .03, .13, 106.5, 113.6, .03, .13);
    for (const c of w.cuts) { const door = c[4] === 'door', low = c[3] < 110; if (low && w.detail < 2) w.put('limeGrey', c[0] - .3, c[1] + .3, c[3] + .22, c[3] + .32, 0, .14); if (door) continue; w.put('limeGrey', c[0] - .05, c[1] + .05, c[3] - .18, c[3] + .03, 0, .2); roller(w, 'white', c, low ? .35 : .95); } sills(w, 'limeGrey', w.cuts.filter((c) => c[4] !== 'door'), .24);
    for (const [a, b] of [[1.15, 1.85], [4.05, 4.65]]) { w.put('limeGrey', a - .14, b + .14, 106.78, 107.38, .05, .08); w.put('dark', a, b, 106.9, 107.25, .08, .09); } if (w.detail < 2) { w.put('glass', 6.95, 7.6, 109.1, 109.65, -.12, -.01); for (const u of [6.93, 7.31]) for (const y of [106.7, 107.8]) w.put('timberDark', u, u + .31, y, y + .9, -.06, -.03); } },
};
/** Nº 15, a low house of rough plaster with green louvres and a green dormer. */
const green: Block = {
  cuts: { 0: [...at([1.75, 5.7], .46, 108.6, 110.1, WHITE), [3.2, 4.05, 106.5, 110, 'door', entry('doorGreen', WHITE)]], 1: at([2.8, 5.9], .53, 108.8, 110.45, WHITE), 4: at([1.1], .4, 108.4, 109.5, WHITE) },
  skin: (w, v) => { const trim = 'white', leaf = 'ironGreen';
    if (w.id === 1) { // the window of the attic in the gable
      w.put(trim, 3.35, 5.3, 111.75, 113.2, 0, .05); w.put('glass', 3.52, 5.13, 111.92, 113.03, .05, .06); w.put(trim, 4.28, 4.37, 111.92, 113.03, .06, .08); for (const c of w.cuts) louvres(w, leaf, c);
      // a green door under tiles closes the gap to the garages
      const p: P = [277.4, -519.2], g = along(w, v[1], p); g.put(trim, 0, g.l, 107.75, 107.95, -.25, 0); for (const u of [0, g.l - .25]) g.put(trim, u, u + .25, 104, 107.75, -.25, 0); g.put(trim, .25, g.l - .25, 104, 105.75, -.25, -.02); g.put(leaf, .25, g.l - .25, 105.75, 107.75, -.14, -.08); sloped(w, v[1], p, 'tile', [[-.1, 107.95, 108.1, -.4, .2], [g.l + .1, 107.95, 108.1, -.4, .2]]);
      // a white wall goes on from the door along the lane, before the terrace of the garages
      sloped(w, p, [277.9, -525.6], 'limeAsh', [[0, 102, 107.2, -.25, .1], [1, 102, 106.75, -.25, .1], [2.2, 102, 106.2, -.25, .1], [6.4, 102, 106, -.25, .1]]); return; }
    if (w.id) return; for (const [a, b] of [[0, .42], [w.l - .4, w.l]]) coat(w, trim, a, b, w.foot, 111.1, .06);
    w.put(trim, 0, w.l, 110.95, 111.15, 0, .1); w.put(trim, 0, w.l, 111.3, 111.55, 0, .26); if (w.detail < 2) for (let u = .05; u < w.l - .1; u += .24) w.put(trim, u, u + .12, 111.15, 111.3, 0, .18);
    for (const c of w.cuts) { if (w.detail < 2) for (const s of [c[0] - .3, c[1] + .08]) w.put(trim, s, s + .22, c[3] - .02, c[3] + .24, 0, .07); if (c[4] !== 'door') { louvres(w, leaf, c); w.put(trim, c[0] - .28, c[1] + .28, c[2] - .2, c[2] - .05, 0, .12); light(w, trim, 'iron', c[0] + .08, c[1] - .08, 106.75, 107.2, .06); } }
    if (w.detail < 2) { w.put('glass', 3.3, 3.95, 109.3, 109.9, -.12, -.01); for (const u of [3.27, 3.65]) for (const y of [106.7, 107.95]) w.put('doorGreen', u, u + .32, y, y + 1, -.05, -.02); }
    // the dormer is boarded green round its panes
    w.put(leaf, 2.98, 4.92, 112.1, 112.95, -1, -.96); w.put('glass', 3.25, 4.65, 112.3, 112.85, -.96, -.95); w.put(leaf, 3.91, 3.99, 112.3, 112.85, -.95, -.93); },
};
/** Nº 299 of Rua Nicolau Chanterenne: two garages under a terrace with pots. */
const garages: Block = { cuts: { 0: [[1.85, 3.65, 102.95, 104.85, 'door', entry('white')], [3.95, 5.75, 102.95, 104.85, 'door', entry('white')]] },
  skin: (w, v) => { if (w.id) return; w.put('limeGrey', -.03, w.l + .03, 105.3, 105.48, -.2, .05); rail(w, 'sheetRust', 0, w.l, 105.48, -.04, .9, .13); if (w.detail > 1) return; for (let i = 0; i < 6; i++) { const u = .6 + i * 1.2; spun(w, v[0], v[1], 'clay', u, -.45, [[.13, 105.4], [.2, 105.7], [.17, 105.7]]); spun(w, v[0], v[1], 'hedge', u, -.45, [[.1, 105.68], [.24, 105.9], [.16, 106.1], [.02, 106.15]]); } } };
const shed: Block = { cuts: { 3: [[.5, 3.6, 107.05, 109.3, 'door', entry('limeAsh')]] }, skin: () => undefined };
const plain: Block = { cuts: {}, skin: () => undefined };
/** The hall in the yard: one small window of it is seen from Rua Nicolau Chanterenne, the rest is a guess. */
const hall: Block = { cuts: { 0: [[14, 14.7, 111, 111.7, 'plain', NONE]], 2: at([1.5, 4], .6, 110.3, 111.5, NONE) }, skin: () => undefined };
/** Garages under the upper yard. */
const row: Block = { cuts: { 0: [[.5, 3.1], [3.7, 6.3], [6.9, 9.6]].map(([a, b]): Cut => [a, b, 103.35, 105.5, 'door', entry('limeAsh')]) }, skin: (w) => { if (w.id === 0) { w.put('limeDark', 10.3, w.l, 103, 106.05, 0, .04); w.put('limeGrey', 0, w.l, 105.95, 106.12, -.1, .08); } } };

const SEEDS: Record<number, Block> = { 1915120765: cream, 594914527: strip, 892913397: bay, 374171236: tiled, 1190185371: brick, 1133825347: hooded, 1099003765: yard, 397098706: pink, 534485748: green, 1277347981: garages, 124361927: shed, 1753689452: plain, 219997204: hall, 771360096: row };
/**
 * The low parts of nos. 14, 16 and 21 were read off the pictures from a pavement the old relief had 0.5-0.9 m too high, their tops off the laser. With the lane where the laser has it
 * (ticket 1277, scripts/town/mouraGround.mjs) the heights below the upper windows close up: each pair is a height as written above and the height it has.
 */
const CREAM_BAY = [[107.12, 106.5], [110, 109.85], [111, 111]] as const, LOWERED: Record<number, readonly (readonly [number, number])[]> = { 1915120765: CREAM_BAY, 594914527: CREAM_BAY, 892913397: CREAM_BAY, 1133825347: [[106.95, 106.55], [109.8, 109.35], [110.85, 110.7], [111.5, 111.5]] };
const settled = (seed: number, y: number) => { const k = LOWERED[seed]; if (!k || y >= k[k.length - 1][0]) return y; if (y <= k[0][0]) return y + k[0][1] - k[0][0]; const i = k.findIndex(([a]) => a >= y), [a, p] = k[i - 1], [b, q] = k[i]; return p + (q - p) * (y - a) / (b - a); };
const { relief } = measuredFronts(SEEDS), { front } = measuredFronts(Object.fromEntries(Object.entries(SEEDS).map(([seed, b]) => [seed, { ...b, cuts: Object.fromEntries(Object.entries(b.cuts).map(([id, cuts]) => [id, cuts.map(([u0, u1, y0, y1, ...rest]): Cut => [u0, u1, settled(+seed, y0), settled(+seed, y1), ...rest])])) }])));
export const mouraRelief = (kit: MeshKit, h: House, detail: number) => { if (!LOWERED[h.seed]) { relief(kit, h, detail); return; }
  const { trim } = kit, at = (p: V3) => p.clone().setY(settled(h.seed, p.y)); kit.trim = (a, b, c) => { const t = [at(a), at(b), at(c)] as const; return trim ? trim(...t) ?? [[...t]] : [[...t]]; };
  try { relief(kit, h, detail); } finally { kit.trim = trim; } };
/** The tiles of nº 18 end behind its fascia, those of the yard behind its wall. */
export const mouraFront: typeof front = (h, look) => { const own = front(h, look); return (h.seed === 1190185371 || h.seed === 1099003765) && h.front?.from === 2026 && own.roof ? { ...own, roof: { ...own.roof, over: .02 } } : own; };
