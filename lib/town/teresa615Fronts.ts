import { along, balusters, bars, coat, faces, glazed, rail, type Block, type Cut, type Wall } from './santana605Fronts.ts';
import { street } from './sousa608Fronts.ts';

// Rua de Santa Teresa, 2026 (ticket 615): openings and relief of the volumes in scripts/town/teresa615.mjs.
// Street View of September 2026 from six places, +-0.3 m where a wall was seen from two of them. Dossier: dossiers/today/rua-de-santa-teresa/615
const PALE = { frame: 'white', w: .12 }, EDGE = { frame: 'limeGrey', w: .12 }, STONE = { frame: 'stoneOld', w: .2 }, CREAM = { frame: 'limeFaint', w: .14 };
const grid = (cols: readonly (readonly [number, number])[], rows: readonly (readonly [number, number])[], pane: Cut[4], more?: Cut[5]): Cut[] => cols.flatMap(([a, b]) => rows.map(([y0, y1]): Cut => [a, b, y0, y1, pane, more]));
/** A slab with a solid painted parapet. */
const tray = (w: Wall, finish: string, a: number, b: number, y: number, d: number, h = .95) => { w.put(finish, a, b, y - .2, y, 0, d); w.put(finish, a, b, y, y + h, d - .12, d); for (const u of [a, b - .12]) w.put(finish, u, u + .12, y, y + h, 0, d - .12); };
const slab = (w: Wall, a: number, b: number, y: number, d: number, finish: string, iron: string) => { w.put(finish, a, b, y - .2, y, 0, d); rail(w, iron, a + .04, b - .04, y, d - .05); };
/** A parapet that hides the gutter. */
const parapet = (w: Wall, finish: string, edge: string, y0: number, y1: number) => { w.put(finish, 0, w.l, y0, y1, -.25, .02); w.put(edge, -.06, w.l + .06, y1, y1 + .1, -.3, .1); };

/** The workshop: blind gables, three flat arches between them, a wall with a balustrade along the street. */
const works: Block = {
  stacks: [{ at: [768.4, 241.4], w: .6, d: .6, top: 113.4 }],
  frame: 'dark', bare: true,
  cuts: { 0: [[10.6, 12.1], [13.3, 14.8], [16, 17.6]].map(([a, b]): Cut => [a, b, 105.7, 107.88, 'casement', { ...EDGE, rise: .22 }]), 1: [], 3: [], 4: [], 6: [] },
  skin: (w) => { if (w.id) return;
    w.put('limeDark', 9.2, 19.2, 109.1, 109.25, 0, .2); for (const u of [9.15, 19.15]) w.put('limeDark', u, u + .1, w.foot, 109.1, 0, .12);
    for (const [p, q, g0, g1] of [[[738.6, 281.4], [766.9, 272.2], 103, 105.2], [[766.9, 272.2], [782.7, 267.3], 105.2, 106.3]] as const) { const t = street(w, [...p], [...q], g0, g1), n = Math.round(t.s.l / 4.2), size = t.s.l / n;
      for (let i = 0; i < n; i++) { const a = i * size, b = a + size, y = t.g((a + b) / 2); t.s.put('limeSand', a, b, Math.min(t.g(a), t.g(b)) - 2, y + .85, -.28, 0); t.s.put('limeSand', a, b, y + 1.45, y + 1.6, -.3, .03);
        if (w.detail < 2) for (let u = a + .6; u < b - .3; u += w.detail ? .6 : .32) t.s.put('limeSand', u, u + .15, y + .85, y + 1.45, -.22, -.06); else t.s.put('limeSand', a, b, y + .85, y + 1.45, -.2, -.08);
        t.post('limeSand', a + .2, .5, 1.85); } }
    // the way in beside the flats: a white wall, black iron leaves
    const t = street(w, [782.7, 267.3], [796, 263], 106.3, 107.1); t.wall('white', .2, 6.9, 1.55, 'limeCream'); for (const u of [2.4, 4.7]) t.post('white', u, .36, 1.75); t.post('white', 6.9, .5, 2.15); t.post('white', 11.5, .8, 2.7, 'pointed'); t.wall('white', 11.9, t.s.l, 1.1); for (const [a, b] of [[7.15, 9.08], [9.12, 11.1]] as const) { t.grille('iron', a, b, .1, 2.05, .6); for (const u of [a, b - .06]) t.s.put('iron', u, u + .06, t.g(u) + .1, t.g(u) + 2.1, -.18, -.1); } },
};
const ROWS = [113.8, 116.4, 119.25, 122, 124.9, 127.65];
/** The flats: painted trays in a pattern of two storeys, white end walls. */
const flats: Block = {
  stacks: [{ at: [804.4, 248], w: 4.6, d: 5.4, top: 135.3 }, { at: [803.6, 247], w: 2.6, d: 1.8, top: 138.6, finish: 'limeGrey' }],
  cuts: { 0: [[14.45, 16.2, 127.65, 128.9, 'casement', CREAM], [14.45, 16.2, 122, 123.3, 'casement', CREAM], [14.45, 16.2, 116.4, 117.55, 'casement', CREAM],
    ...grid([[17.5, 19.2], [11.4, 13.1]], [[124.9, 126.1], [119.25, 120.4], [113.8, 114.9]], 'casement', CREAM), ...grid([[17.5, 19.2], [10.9, 12.6]], [[126.6, 128.75], [121, 123.15], [115.4, 117.55]], 'casement', PALE),
    ...grid([[14.1, 15.9]], [[123.85, 126], [118.2, 120.3], [112.6, 114.8]], 'casement', PALE), ...grid([[1, 3.2], [5.6, 7.8]], ROWS.map((y) => [y - 1.1, y + 1.05] as const), 'casement', PALE),
    [11.1, 13.3, 109.7, 111.85, 'door', { ...EDGE, colour: 'dark', glazed: true }], [1.4, 3.8, 110.3, 111.5, 'casement', EDGE], [5.6, 8.8, 110.3, 111.5, 'casement', EDGE]], 1: [113.2, 116, 118.8, 121.6, 124.45, 127.2].map((y): Cut => [5, 6.6, y - .5, y + 1.55, 'casement', PALE]), 6: [] },
  rest: true,
  skin: (w) => {
    if (w.id === 1) for (const y of [112.6, 115.4, 118.2, 121, 123.85, 126.6, 129.4]) tray(w, 'limeSky', 4.5, 7.5, y, 1.1);
    if (w.id === 6 && w.detail < 2) for (const y of [112.6, 115.4, 118.2, 121, 123.85, 126.6, 129.4]) w.put('limeGrey', 0, w.l, y, y + .06, 0, .02);
    if (w.id) return;
    coat(w, 'limeTan', 0, w.l, 112.4, 130.1); w.put('limeCream', -.1, w.l + .1, 129.85, 130.2, 0, .7);
    for (const y of [126.6, 121, 115.4]) { tray(w, 'limeSky', 16.85, 19.9, y, 1.1); tray(w, 'limeSky', 10, 13.3, y, 1.1); } for (const y of [123.85, 118.2]) tray(w, 'limeSky', 13.5, 16.6, y, 1.1);
    for (const y of [126.6, 123.85, 121, 118.2, 115.4]) tray(w, 'limeSky', .1, 9.8, y, 1.1); tray(w, 'limeSky', 0, w.l, 112.6, 1.2, 1.05);
    // a low white wall with slots before the strip of green
    const t = street(w, [796, 263], [818, 256.4], 107.5, 109.2), { s } = t; t.hedge(.3, 9.6, .6, 1.55, .9); for (const [a, b] of [[0, 10.4], [12.4, s.l]] as const) { t.wall('white', a, b, .5); t.sheets('white', a, b, .95, 1.1); if (w.detail < 2) for (let u = a; u < b - .2; u += .55) s.put('white', u, u + .3, t.g(u) + .4, t.g(u) + 1, -.24, -.04); } for (const u of [10.3, 12.5, s.l - .4]) t.post('limeSand', u, .6, 1.35); },
};
/** The yellow house: a white foot with the garage, broad sills, one balcony in the middle. */
const yellow: Block = {
  frame: 'white', bare: true,
  stacks: [{ at: [786.7, 289.2], w: .8, d: 1.4, top: 119.8 }],
  cuts: { 0: [[7.8, 9.9, 106.9, 109.35, 'door', { colour: 'doorGreen' }],
    ...grid([[1.1, 2.4], [4.5, 5.8], [7.9, 9.3]], [[110.85, 112.5]], 'casement', PALE), [1.1, 2.4, 114.3, 115.95, 'casement', PALE], [4.6, 5.8, 113.15, 116, 'casement', PALE], [7.9, 9.3, 114.3, 115.95, 'casement', PALE]],
    1: [[1, 1.8, 111.2, 112.4, 'casement', PALE], [1, 1.8, 114.4, 115.6, 'casement', PALE]],
    4: grid([[.5, 1.6], [3.5, 4.6], [7.3, 8.3], [12.6, 13.6]], [[110.85, 112.5], [114.3, 115.95]], 'casement', PALE), 5: [[.85, 2.5, 114.35, 116, 'casement', PALE]] },
  rest: true,
  skin: (w) => {
    if (w.id < 2) coat(w, 'white', 0, w.l, w.foot, 109.5, .04); parapet(w, 'limePrimrose', 'limeCream', 116.3, 116.85); w.put('limeCream', 0, w.l, 115.98, 116.1, 0, .12);
    if (w.id === 5) { for (const u of [1.37, 1.95]) w.put('white', u, u + .07, 114.35, 116, -.1, .02); w.put('limePrimrose', .6, 2.75, 114.1, 114.25, 0, .2); } if (w.id > 3) w.put('white', 0, w.l, 112.9, 113.08, 0, .05); if (w.id) return;
    // the narrow garden along Rua Aires de Campos: a white wall, posts and bars
    for (const [p, q, g0, g1, h] of [[[795.5, 299.5], [802, 280.5], 109, 108.45, 1.4], [[802, 280.5], [800.5, 278], 108.3, 108, 1.7], [[800.5, 278], [796.7, 280.1], 107.9, 107.3, 1.8]] as const) { const t = street(w, [...p], [...q], g0, g1), n = Math.max(1, Math.round(t.s.l / 3)); t.wall('white', 0, t.s.l, h, 'limeCream'); t.grille('iron', .1, t.s.l - .1, h + .08, h + .6); for (let i = 0; i <= n; i++) t.post('white', .18 + (t.s.l - .36) * i / n, .34, h + .7); }
    for (const [a, b] of [[1.1, 2.4], [4.5, 5.8]]) w.put('dark', a, b, 109.1, 109.38, .04, .05);
    for (const [a, b] of [[.7, 2.7], [4.2, 6.1], [7.5, 9.7]]) w.put('limePrimrose', a, b, 110.55, 110.72, 0, .32); for (const [a, b] of [[.7, 2.7], [7.5, 9.7]]) w.put('limePrimrose', a, b, 114, 114.17, 0, .32);
    w.put('limePrimrose', 3.6, 6.9, 112.9, 113.1, 0, .9); w.put('limePrimrose', 3.9, 6.6, 112.7, 112.9, 0, .6); rail(w, 'iron', 3.65, 6.85, 113.1, .85);
    // the terrace beside it: a white wall, bars, a green wicket
    const t = street(w, [784.9, 283.7], [779.2, 285.6], 106.6, 106); t.wall('white', 1.2, t.s.l, 1.5); t.grille('iron', 1.2, t.s.l, 1.5, 2.3); t.grille('doorGreen', 0, 1.2, .1, 1.8, .7); },
};
const green: Block = {
  frame: 'white',
  cuts: { 0: [...grid([[1.6, 3.1], [7.2, 8.7]], [[115.2, 116.6]], 'casement', PALE), [4.6, 5.9, 114.15, 116.5, 'casement', PALE]], 1: [[2, 2.8, 115.4, 116.4, 'casement', PALE]] },
  rest: true,
  skin: (w, v) => { if (w.id) return; w.put('limeCream', 0, w.l, 118.15, 118.35, 0, .2); w.put('limeGreen', 1, w.l, 113.66, 113.76, -.6, .02);
    // the lower wall stands back: two windows, a door in a brown recess, a balcony with white balusters over it
    const k: [number, number] = [(v[2][0] - v[1][0]) / 12.8 * .55, (v[2][1] - v[1][1]) / 12.8 * .55], s = along(w, [v[0][0] + k[0], v[0][1] + k[1]], [v[1][0] + k[0], v[1][1] + k[1]]);
    for (const [a, b] of [[1.6, 3.2], [7.3, 8.8]]) { s.put('white', a - .12, b + .12, 111.7, 113.27, 0, .05); glazed(s, 'white', a, b, 111.83, 113.14, .07, 2); if (w.detail < 2) s.put('limeFaint', a, b, 112.3, 113.14, .07, .11); }
    s.put('timberDark', 3.8, 6.6, 110.7, 113.66, 0, .04); s.put('limeCream', 4.55, 6.25, 110.75, 113.35, .04, .09); s.put('doorMaroon', 4.7, 6.1, 110.9, 113.2, .09, .12); if (w.detail < 2) { s.put('dark', 5.37, 5.43, 110.9, 113.2, .12, .13); s.put('glass', 4.85, 5.95, 112.75, 113.1, .12, .13); }
    s.put('stoneOld', 3.7, 6.7, 108.5, 110.75, 0, 1.3); w.put('limeCream', 3.8, 6.6, 113.95, 114.12, 0, .85); balusters(w, 'white', 3.85, 6.55, 114.12, .62, .8, .92); for (const u of [3.85, 6.43]) w.put('white', u, u + .12, 114.9, 115.04, 0, .7);
    const t = street(w, [820.2, 256.6], [829.8, 254.9], 109.6, 110.3); t.wall('limeAsh', 0, 3.6, 1.05); t.wall('limeAsh', 4.7, 7, 1.05); t.grille('iron', 0, 3.6, 1.05, 1.7); t.grille('iron', 3.6, 4.7, .1, 1.7, .5); t.grille('iron', 7, t.s.l, .1, 1.7, .5); for (const u of [3.6, 4.7, 7]) t.post('limeAsh', u, .35, 1.8); },
};
/** The white house under grey sheet, behind a high wall with dark boards. */
const sheetRoof: Block = {
  frame: 'white', bare: true,
  stacks: [{ at: [838, 242.2], w: 3.8, d: .7, top: 123.5, glass: true }],
  cuts: { 0: [...grid([[2.6, 3.8]], [[112.5, 114.05], [115.55, 117.1], [118.65, 120.25]], 'casement', EDGE), [6, 7.2, 111.5, 113.85, 'door', { ...EDGE, colour: 'white', glazed: true }], [6, 7.4, 114.55, 116.75, 'casement', EDGE], [5.6, 7.1, 117.9, 120.35, 'casement', EDGE],
    ...grid([[9.6, 10.8]], [[115.55, 117.1], [118.65, 120.25]], 'casement', EDGE)] },
  rest: true,
  skin: (w) => { w.put('limeCream', -.05, w.l + .05, 120.8, 121.05, 0, .4); if (w.id) return; slab(w, 4.7, 7.6, 117.85, .9, 'white', 'iron'); slab(w, 4.8, 7.6, 114.5, .9, 'white', 'iron');
    const t = street(w, [829.8, 254.9], [849.8, 249.4], 110.4, 111.6), { s } = t; for (const [a, b] of [[0, 8.2], [9.1, 15.9], [17.7, s.l]] as const) { t.wall('limeIce', a, b, 1.3); t.sheets('iron', a, b, 1.35, 2); } t.grille('iron', 8.2, 9.1, .1, 1.9, .5); t.grille('iron', 15.9, 17.7, .1, 2.1, .5); for (const u of [8.1, 9.2, 15.8, 17.8]) t.post('limeIce', u, .35, 2.05); },
};
/** The garage in the corner of the plot: only its wall to the street is seen. */
const corner: Block = {
  cuts: {}, skin: (w) => { if (w.id) return; const t = street(w, [849.8, 249.4], [858, 244.6], 111.7, 112.6), { s } = t; t.wall('limeIce', 0, 6.4, 1.5); t.sheets('iron', 0, 6.4, 1.5, 2.6); t.wall('limeSmoke', 6.4, 7, 2.4); t.wall('limeSmoke', 8.2, s.l, 2.4); t.sheets('limeGrey', 7, 8.2, -.7, 2.15); s.put('limeSmoke', 6.4, s.l, t.g(7.5) + 2.15, t.g(7.5) + 2.45, -.3, .03); },
};
/** The pink house: open loggias on round posts beside a bay with a stepped parapet. */
const pinkHouse: Block = {
  frame: 'white', bare: true, split: true,
  stacks: [{ at: [853.9, 225.9], w: .6, d: 1.1, top: 126.2 }, { at: [851.4, 233.3], w: .5, d: .7, top: 124.7 }],
  cuts: { 2: [[1.5, 2.7, 119.5, 120.75, 'casement', PALE], [1.5, 2.7, 116.1, 117.5, 'casement', PALE], [1.5, 2.7, 112.9, 114.2, 'casement', PALE]], 0: [...grid([[.5, 2.3], [3.4, 4.5]], [[115.1, 117.5], [118.65, 120.9]], 'casement', PALE), [.5, 2.3, 112, 114.2, 'casement', PALE]],
    11: grid([[.2, 1.4], [3.4, 4.6], [5.4, 6.7], [8.1, 8.9], [11.2, 12.4], [16, 17.2]], [[112.4, 113.7], [116.1, 117.35], [118.95, 120.2]], 'casement', PALE) },
  rest: true,
  skin: (w) => {
    if (w.id === 11) coat(w, 'limeBlush', 0, w.l, w.foot, 120.6);
    if ([2, 3].includes(w.id)) w.put('white', -.05, w.id === 2 ? w.l + .05 : 1.45, 122.15, 122.35, 0, .1); if (w.id === 2) { w.put('white', .8, w.l - .8, 122.8, 123.15, -.25, .03); w.put('white', -.05, w.l + .05, 122.75, 122.85, -.3, .08); }
    if (!w.id) { for (const y of [115, 118.6]) slab(w, .1, w.l, y, 1, 'rose', 'white'); w.put('rose', .1, w.l, 121.3, 121.6, 0, 1); for (const u of [.15, 2.65]) w.put('rose', u, u + .35, w.foot, 121.3, .6, .95);
      // the wall of its garden: pink posts and white laths on a grey foot, then white leaves
      const a = street(w, [858, 244.6], [861.8, 240.8], 112.6, 112.9), b = street(w, [861.8, 240.8], [865.6, 229], 112.9, 112.5); for (const [t, u0, u1] of [[a, 0, a.s.l], [b, 0, 3]] as const) { t.wall('limeSmoke', u0, u1, .95); for (const h of [1.1, 1.4, 1.7]) t.sheets('white', u0, u1, h, h + .18); for (let u = u0 + .2; u <= u1; u += 1.35) t.post('rose', u, .35, 1.95); }
      b.sheets('limeGrey', 3, 4, .05, 1.95); b.wall('limeSmoke', 4, 7.6, .95); b.sheets('white', 4, 7.6, .95, 1.8); b.sheets('white', 7.8, 11, .05, 1.85); for (const u of [3, 7.7, 11.1]) b.post('rose', u, .4, 2); } },
};
/** Iron curls in an opening: two pairs of scrolls that lean out from the middle. */
const curls = (w: Wall, a: number, b: number, y0: number, y1: number, d: number) => { if (w.detail > 1) return; const { kit } = w, at = (u: number, y: number) => w.f.at(u - w.l / 2, y, d), m = (a + b) / 2, h = y1 - y0, n = w.detail ? 5 : 9; kit.material = 'iron';
  for (const k of [-1, 1]) for (const [reach, top] of [[.95, .55], [.5, .95]] as const) { const R = (b - a) / 2 * reach; for (let i = 0; i < n; i++) { const p = (t: number) => { const c = Math.PI * 1.35 * t, r = 1 - .62 * t; return at(m + k * R * (.5 - Math.cos(c) * .5 * r), y0 + h * top * Math.min(1, Math.sin(Math.min(c, Math.PI / 2)) * (c > Math.PI / 2 ? .62 + .38 * Math.sin(c) : 1))); }; kit.beam(p(i / n), p((i + 1) / n), .025, .025, w.f.out); } } };
/** The corner house: a balcony wraps the corner, a band and a parapet run round, higher over the corner. */
const sandy: Block = {
  frame: 'white', bare: true,
  stacks: [{ at: [895.4, 230], w: 1.5, d: .8, top: 125.2, finish: 'limeTan' }],
  cuts: { 0: [...grid([[1.1, 2.3], [3.6, 5.1]], [[119.4, 121.15]], 'casement', EDGE), [8.7, 9.8, 118.75, 121.45, 'casement', EDGE], ...grid([[1.1, 2.3], [3.6, 5.1]], [[116.1, 117.65]], 'casement', EDGE), [7.2, 8.15, 115.6, 117.85, 'door', { ...EDGE, colour: 'door' }], [8.8, 9.9, 116.2, 118, 'casement', EDGE]],
    2: [[.5, 1.7, 116.1, 117.6, 'casement', EDGE], [.5, 1.6, 118.75, 121.45, 'casement', EDGE], ...grid([[4, 5.2], [7.6, 8.8]], [[116.1, 117.65], [119.4, 121.15]], 'casement', EDGE)], 3: [] },
  rest: true,
  skin: (w) => { if (w.id > 2) return; const long = w.id !== 1;
    w.put('limeCream', 0, w.l, 121.65, 121.8, 0, .1); parapet(w, 'limeTan', 'limeCream', 121.95, 122.4); w.put('limeCream', 0, w.l, 118.45, 118.58, 0, .05);
    const [a, b] = w.id === 0 ? [6.5, w.l] : w.id === 1 ? [0, w.l] : [0, 2.9]; w.put('limeTan', a, b, 122.4, 122.9, -.25, .04); if (w.detail < 2) for (let u = a + .1; u < b - .15; u += .32) w.put('limeCream', u, u + .16, 122.48, 122.82, .04, .07); w.put('limeCream', a, b, 122.9, 123, -.3, .1);
    const end = b + (w.id === 2 ? 0 : .5); w.put('limeTan', a, end, 118.4, 118.7, 0, 1); if (w.id === 0) w.put('limeTan', a, a + .12, 118.7, 119.6, 0, .9); if (w.id === 2) w.put('limeTan', b - .12, b, 118.7, 119.6, 0, .9);
    // the parapet of the balcony stands open in places, with iron curls in the openings
    const open = w.id === 0 ? [[7.1, 8.4], [9.2, 10.7]] : w.id === 1 ? [[.2, w.l - .1]] : [[.9, 2.2]]; let u0 = a; for (const [p, q] of [...open, [end, end]]) { if (p > u0) w.put('limeTan', u0, p, 118.7, 119.6, .88, 1); if (q > p) { w.put('limeTan', p, q, 118.7, 118.9, .88, 1); w.put('limeTan', p, q, 119.42, 119.6, .88, 1); curls(w, p, q, 118.9, 119.42, .94); } u0 = q; } w.put('limeCream', a, end, 119.6, 119.66, .84, 1.04);
    if (w.id === 0) { // a landing with curled rails, steps down to the path
      w.put('stoneOld', 6.9, 9, w.foot - 1, 115.55, 0, 1.05); const n = w.detail > 1 ? 3 : 12, low = 113.3; for (let i = 0; i < n; i++) w.put('stoneOld', 7.25, 8.35, w.foot - 1, 115.55 - (115.55 - low) * i / n, 1.05 + 3 * i / n, 1.05 + 3 * (i + 1) / n);
      for (const [p, q] of [[6.9, 7.25], [8.35, 9]]) { w.put('iron', p, q, 116.4, 116.45, .98, 1.02); curls(w, p, q, 115.6, 116.4, 1); } for (const u of [6.92, 8.96]) { w.put('iron', u, u + .04, 116.4, 116.45, 0, 1); w.put('iron', u, u + .04, 115.55, 116.4, .97, 1.01); }
      // its wall goes round the corner: a solid foot, short piers with the garden between them, a coping; an iron wicket
      const pts: readonly (readonly [number, number, number])[] = [[879.5, 226.5, 112.9], [878, 231.5, 113], [877.95, 232.6, 113], [878.1, 234.4, 113.05], [879, 236.6, 113.1], [880.8, 238.6, 113.2], [883.6, 240, 113.4]];
      for (let i = 1; i < pts.length; i++) { const [x0, z0, g0] = pts[i - 1], [x1, z1, g1] = pts[i], t = street(w, [x0, z0], [x1, z1], g0, g1), L = t.s.l; if (i === 2) { t.grille('iron', .1, L - .1, .1, 2, .5); curls(t.s, .15, L - .15, t.g(L / 2) + .7, t.g(L / 2) + 1.5, -.14); for (const u of [0, L]) t.post('white', u, .32, 2.15); continue; }
        t.wall('limeTan', 0, L, .9, 'limeCream'); t.sheets('limeCream', 0, L, 1.42, 1.55); const n = Math.max(1, Math.round(L / .66)); for (let j = 0; j <= n; j++) { const c = L * j / n, y = t.g(c); t.s.put('limeTan', Math.max(0, c - .18), Math.min(L, c + .18), y + .9, y + 1.45, -.26, -.02); } t.s.put('limeCream', 0, L, t.g(L / 2) + 1.45, t.g(L / 2) + 1.57, -.32, .04); } } },
};
const wing: Block = {
  cuts: { 0: [...grid([[8.6, 9.75], [13.1, 14.1]], [[119.3, 120.45]], 'casement', STONE)], 1: [], /* the yard side, free of the wing beside it */ 2: grid([[2.4, 3.5], [6.2, 7.3], [9.8, 10.9]], [[115, 116.6], [119, 120.3]], 'casement', STONE) },
  rest: true,
  skin: (w) => { if (w.id > 1) return; coat(w, 'limeMadder', 0, w.l, w.foot, 114.6); if (w.id) return; if (w.detail < 2) for (const [a, b] of [[8.6, 9.75], [13.1, 14.1]]) bars(w, 'iron', a, b, 119.3, 119.33, 120.45, .05); w.put('stoneOld', w.l - .45, w.l + .05, w.foot, 120.6, 0, .06);
    // the wall of the convent garden goes down the street from here
    for (const [p, q, g0, g1] of [[[875, 257.6], [862, 259.6], 113.4, 112.4], [[862, 259.6], [846, 264.6], 112.4, 111.2], [[846, 264.6], [826, 270.5], 111.2, 109.6]] as const) { const t = street(w, [...p], [...q], g0, g1); t.wall('white', 0, t.s.l, 3.3, 'stoneOld'); for (let i = 0; i < 4; i++) { const a = t.s.l * i / 4, b = t.s.l * (i + 1) / 4; t.s.put('limeMadder', a, b, Math.min(t.g(a), t.g(b)) - .3, t.g((a + b) / 2) + .95, 0, .03); } }
    // and round the corner up Rua Aires de Campos: a red foot, a cornice under the parapet, balls on the piers
    const way: readonly (readonly [number, number, number])[] = [[826, 270.5, 109.5], [821.5, 272, 109.4], [818.6, 273.6, 109.35], [816.4, 275.7, 109.2], [815, 278, 109.1], [811.8, 289, 108.8], [808.5, 300, 108.5]];
    for (let i = 1; i < way.length; i++) { const [x0, z0, g0] = way[i - 1], [x1, z1, g1] = way[i], t = street(w, [x0, z0], [x1, z1], g0, g1), L = t.s.l, g = (g0 + g1) / 2; t.s.put('white', 0, L, Math.min(g0, g1) - 1.5, 113.55, -.4, 0); t.s.put('limeMadder', 0, L, Math.min(g0, g1) - 1.5, g + 1.1, 0, .05); t.s.put('stoneOld', 0, L, 112.85, 113, 0, .12); t.s.put('stoneOld', 0, L, 113.55, 113.65, -.45, .06); }
    for (const [x, z] of [[826, 270.5], [815, 278], [811.8, 289], [808.5, 300]]) { const t = along(w, [x + .5, z - .3], [x - .5, z + .3]); t.put('white', .33, .83, 107.5, 113.9, -.4, .12); t.put('stoneOld', .26, .9, 113.9, 114.02, -.47, .19); t.put('stoneOld', .42, .74, 114.02, 114.35, -.3, .02); t.put('stoneOld', .36, .8, 114.35, 114.75, -.36, .08); } },
};
/** An old wall with a stone doorway and a steel window; the roof is a slab. */
const store: Block = {
  cuts: { 0: [[4.8, 6, 106, 108.4, 'door', { frame: 'limeCream', w: .32, colour: 'limeGrey' }], [7.1, 8, 108.1, 109.5, 'casement', EDGE]] },
  skin: (w) => { if (w.id) return; coat(w, 'limeGrey', 0, 4.3, w.foot, 107.1, .05); w.put('limeCream', 4.45, 6.35, 108.72, 109.3, 0, .1); w.put('limeCream', 4.3, 6.5, 109.3, 109.45, 0, .3); w.put('limeDark', 0, w.l, 109.85, 110.1, -.25, .08); },
};
/** From, to, foot, finish, leaves, glass above. */
const LEAVES: readonly (readonly [number, number, number, string, number, boolean])[] = [[2.4, 4.1, 104.45, 'lead', 2, false], [5.4, 7.2, 104.3, 'doorGreen', 3, true], [8.4, 10.3, 104.05, 'panelBrown', 4, false], [11.4, 13.4, 103.85, 'bronzeShadow', 2, true]];
const garages: Block = {
  split: true,
  cuts: { 0: LEAVES.map(([a, b, y]): Cut => [a, b, y, a < 8 ? 106.75 : 106.45, 'dark', { sill: true }]) },
  skin: (w) => { if (w.id > 2) { w.put('limeDark', 0, w.l, 107.15, 107.25, -.3, .1); return; } if (w.id === 1) { w.put('limeDark', 0, w.l, 106.8, 106.9, -.3, .1); return; } const m = w.id ? w.l - 7.6 : 7.6;
    for (const [a, b, y] of w.id ? [[0, m, 106.8], [m, w.l, 107.15]] : [[0, m, 107.15], [m, w.l, 106.8]]) w.put('limeDark', a - .05, b + .05, y, y + .1, -.3, w.id ? .1 : .22); if (w.id) return;
    // leaves: two of grey iron, four of brown boards, two black ones with glass above
    LEAVES.forEach(([a, b, y, finish, n, glass]) => { const top = a < 8 ? 106.75 : 106.45, mid = y + (top - y) * .42; w.put(finish, a, b, y, glass ? mid : top, -.12, -.06); if (glass) w.put('glass', a, b, mid, top, -.12, -.08); if (w.detail > 1) return;
      for (let i = 0; i <= n; i++) { const u = a + (b - a) * i / n; w.put(glass ? finish : 'dark', Math.max(a, u - (glass ? .05 : .015)), Math.min(b, u + (glass ? .05 : .015)), y, top, -.08, -.04); } if (glass) for (const v of [mid, top - .07]) w.put(finish, a, b, v, v + .07, -.08, -.04); });
    const t = street(w, [751.6, 293.5], [746.3, 295.2], 103.8, 103.4); t.wall('limeAsh', 0, 1, 1.65); t.wall('limeAsh', 4.1, t.s.l, 1.6); t.sheets('doorRed', 1, 4.1, .1, 1.6); },
};
const ANNEX = [1.7, 3.1] as const;
const stores: Block = {
  frame: 'white',
  stacks: [{ at: [746.5, 304.9], w: .7, d: 1.3, top: 118 }],
  cuts: { 0: [[1.5, 3.3, 103.6, 106.5, 'door', { ...STONE, colour: 'doorMaroon' }], [5, 6.2, 103.6, 106.55, 'door', { ...STONE, colour: 'doorMaroon' }], [8.2, 9.5, 103.6, 106.55, 'door', { ...STONE, colour: 'doorMaroon' }], ...grid([[1.8, 3], [5, 6.2], [8.2, 9.4]], [[107.9, 109.6], [111.3, 112.9]], 'casement', STONE)] },
  rest: true,
  skin: (w) => { w.put('stoneOld', 0, w.l, w.foot, w.id ? 102.75 : 103.75, 0, .05); w.put('limeCream', 0, w.l, 113.55, 113.8, 0, .25); if (w.id) return;
    // one storey more to the west, with a fourth brown door
    const s = along(w, [735.8, 298.5], [728, 301.3]); s.put('limeButter', 0, s.l, 100.5, 106.75, -5.6, 0); s.put('stoneOld', 0, s.l, 100.5, 103.4, -5.6, .05); s.put('limeCream', -.05, s.l + .15, 106.6, 106.9, -5.75, .15); s.put('gravel', .2, s.l - .2, 106.9, 106.93, -5.5, -.1);
    const [a, b] = ANNEX; s.put('stoneOld', a - .2, b + .2, 102.6, 106.1, 0, .08); s.put('doorMaroon', a, b, 102.6, 105.9, .08, .1); if (w.detail < 2) { s.put('dark', (a + b) / 2 - .015, (a + b) / 2 + .015, 102.6, 105.2, .1, .11); s.put('glass', a + .08, b - .08, 105.3, 105.8, .1, .11); } },
};
const plain: Block = { cuts: {}, rest: true, skin: () => {} }, blind: Block = { cuts: {}, skin: () => {} };
/** The workshop behind the flats: blind walls and the box of a stair on its roof. */
const yard: Block = { ...blind, stacks: [{ at: [812.8, 232.1], w: 2.7, d: 4.4, top: 112.6, finish: 'limeGrey' }] };
export const BLOCKS615: Record<number, Block> = { 645212705: works, 157494082: flats, 1694356235: yellow, 1547888589: green, 1484392340: sheetRoof, 1302199070: corner, 1508480130: pinkHouse, 2019684943: sandy, 2016506700: wing, 1883356737: store, 2101564001: garages, 104591672: stores, 1406880410: yard,
  983467850: plain, 219309805: plain, 995348246: plain, 1513646557: { ...plain, cuts: { 2: [] } }, 2049245148: plain, 1918045581: blind, 1750353712: blind, 1647571695: blind };
export const { relief: teresa615Relief, front: teresa615Front } = faces(BLOCKS615);
