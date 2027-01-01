import { bars, coat, faces, rail, type Block, type Cut, type Wall } from './santana605Fronts.ts';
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
  cuts: { 0: [[10.6, 12.1], [13.3, 14.8], [16, 17.6]].map(([a, b]): Cut => [a, b, 105.7, 107.95, 'casement', { ...EDGE, rise: .42 }]), 1: [], 3: [], 4: [], 6: [] },
  skin: (w) => { if (w.id) return;
    w.put('limeDark', 9.2, 19.2, 109.1, 109.25, 0, .2); for (const u of [9.15, 19.15]) w.put('limeDark', u, u + .1, w.foot, 109.1, 0, .12);
    for (const [p, q, g0, g1] of [[[738.6, 281.4], [766.9, 272.2], 103, 105.2], [[766.9, 272.2], [782.7, 267.3], 105.2, 106.3]] as const) { const t = street(w, [...p], [...q], g0, g1), n = Math.round(t.s.l / 4.2), size = t.s.l / n;
      for (let i = 0; i < n; i++) { const a = i * size, b = a + size, y = t.g((a + b) / 2); t.s.put('limeSand', a, b, Math.min(t.g(a), t.g(b)) - 2, y + .85, -.28, 0); t.s.put('limeSand', a, b, y + 1.45, y + 1.6, -.3, .03);
        if (w.detail < 2) for (let u = a + .6; u < b - .3; u += w.detail ? .6 : .32) t.s.put('limeSand', u, u + .15, y + .85, y + 1.45, -.22, -.06); else t.s.put('limeSand', a, b, y + .85, y + 1.45, -.2, -.08);
        t.post('limeSand', a + .2, .5, 1.85); } } },
};
const ROWS = [113.8, 116.4, 119.25, 122, 124.9, 127.65];
/** The flats: painted trays in a pattern of two storeys, white end walls. */
const flats: Block = {
  stacks: [{ at: [804.4, 248], w: 4.6, d: 5.4, top: 135.3 }, { at: [803.6, 247], w: 2.6, d: 1.8, top: 138.6, finish: 'limeGrey' }],
  cuts: { 0: [[14.45, 16.2, 127.65, 128.9, 'casement', CREAM], [14.45, 16.2, 122, 123.3, 'casement', CREAM], [14.45, 16.2, 116.4, 117.55, 'casement', CREAM],
    ...grid([[17.5, 19.2], [11.4, 13.1]], [[124.9, 126.1], [119.25, 120.4], [113.8, 114.9]], 'casement', CREAM), ...grid([[17.5, 19.2], [10.9, 12.6]], [[126.6, 128.75], [121, 123.15], [115.4, 117.55]], 'casement', PALE),
    ...grid([[14.1, 15.9]], [[123.85, 126], [118.2, 120.3], [112.6, 114.8]], 'casement', PALE), ...grid([[1, 3.2], [5.6, 7.8]], ROWS.map((y) => [y - 1.1, y + 1.05] as const), 'casement', PALE),
    [11.1, 13.3, 109.7, 111.85, 'door', { ...EDGE, colour: 'dark', glazed: true }], [1.4, 3.8, 110.3, 111.5, 'casement', EDGE], [5.6, 8.8, 110.3, 111.5, 'casement', EDGE]], 6: [] },
  rest: true,
  skin: (w) => {
    if (w.id === 6 && w.detail < 2) for (const y of [112.6, 115.4, 118.2, 121, 123.85, 126.6, 129.4]) w.put('limeGrey', 0, w.l, y, y + .06, 0, .02);
    if (w.id) return;
    coat(w, 'limeTan', 0, w.l, 112.4, 130.1); w.put('limeCream', -.1, w.l + .1, 129.85, 130.2, 0, .7);
    for (const y of [126.6, 121, 115.4]) { tray(w, 'limeSky', 16.85, 19.9, y, 1.1); tray(w, 'limeSky', 10, 13.3, y, 1.1); } for (const y of [123.85, 118.2]) tray(w, 'limeSky', 13.5, 16.6, y, 1.1);
    for (const y of [126.6, 123.85, 121, 118.2, 115.4]) tray(w, 'limeSky', .1, 9.8, y, 1.1); tray(w, 'limeSky', 0, w.l, 112.6, 1.2, 1.05);
    // a low white wall with slots before the strip of green
    const t = street(w, [796, 263], [818, 256.4], 107.5, 109.2), { s } = t; for (const [a, b] of [[0, 10.4], [12.4, s.l]] as const) { t.wall('white', a, b, .5); t.sheets('white', a, b, .95, 1.1); if (w.detail < 2) for (let u = a; u < b - .2; u += .55) s.put('white', u, u + .3, t.g(u) + .4, t.g(u) + 1, -.24, -.04); } for (const u of [10.3, 12.5, s.l - .4]) t.post('limeSand', u, .6, 1.35); },
};
/** The yellow house: a white foot with the garage, broad sills, one balcony in the middle. */
const yellow: Block = {
  frame: 'white', bare: true,
  stacks: [{ at: [786.7, 289.2], w: .8, d: 1.4, top: 119.8 }],
  cuts: { 0: [[7.8, 9.9, 106.9, 109.35, 'door', { colour: 'doorGreen' }],
    ...grid([[1.1, 2.4], [4.5, 5.8], [7.9, 9.3]], [[110.85, 112.5]], 'casement', PALE), [1.1, 2.4, 114.3, 115.95, 'casement', PALE], [4.6, 5.8, 113.15, 116, 'casement', PALE], [7.9, 9.3, 114.3, 115.95, 'casement', PALE]],
    1: [[1, 1.8, 111.2, 112.4, 'casement', PALE], [1, 1.8, 114.4, 115.6, 'casement', PALE]] },
  rest: true,
  skin: (w) => {
    if (w.id < 2) coat(w, 'white', 0, w.l, w.foot, 109.5, .04); parapet(w, 'limePrimrose', 'limeCream', 116.3, 116.85); w.put('limeCream', 0, w.l, 115.98, 116.1, 0, .12); if (w.id) return;
    for (const [a, b] of [[1.1, 2.4], [4.5, 5.8]]) w.put('dark', a, b, 109.1, 109.38, .04, .05);
    for (const [a, b] of [[.7, 2.7], [4.2, 6.1], [7.5, 9.7]]) w.put('limePrimrose', a, b, 110.55, 110.72, 0, .32); for (const [a, b] of [[.7, 2.7], [7.5, 9.7]]) w.put('limePrimrose', a, b, 114, 114.17, 0, .32);
    w.put('limePrimrose', 3.6, 6.9, 112.9, 113.1, 0, .9); w.put('limePrimrose', 3.9, 6.6, 112.7, 112.9, 0, .6); rail(w, 'iron', 3.65, 6.85, 113.1, .85);
    // the terrace beside it: a white wall, bars, a green wicket
    const t = street(w, [784.9, 283.7], [779.2, 285.6], 106.6, 106); t.wall('white', 1.2, t.s.l, 1.5); t.grille('iron', 1.2, t.s.l, 1.5, 2.3); t.grille('doorGreen', 0, 1.2, .1, 1.8, .7); },
};
const green: Block = {
  frame: 'white',
  cuts: { 0: [[2.9, 4.2, 110.8, 113.2, 'door', { ...EDGE, colour: 'doorMaroon' }], ...grid([[.1, 1.8], [5.6, 7.2]], [[111.8, 113.1]], 'casement', PALE), ...grid([[.2, 1.7], [2.8, 4.2], [5.7, 7.2]], [[115.2, 116.6]], 'casement', PALE)], 1: [[2, 2.8, 115.4, 116.4, 'casement', PALE]] },
  rest: true,
  skin: (w) => { if (w.id) return; w.put('limeGreen', 2.6, 4.5, 113.45, 113.65, 0, .8); w.put('stoneOld', 2.3, 4.8, 110.1, 110.75, 0, 1.3); w.put('limeCream', 0, w.l, 118.15, 118.35, 0, .2);
    const t = street(w, [820.2, 256.6], [829.8, 254.9], 109.6, 110.3), { s } = t; t.wall('limeAsh', 0, 3.6, 1.05); t.wall('limeAsh', 4.7, 7, 1.05); t.grille('iron', 0, 3.6, 1.05, 1.7); t.grille('iron', 3.6, 4.7, .1, 1.7, .5); t.grille('iron', 7, s.l, .1, 1.7, .5); for (const u of [3.6, 4.7, 7]) t.post('limeAsh', u, .35, 1.8); },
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
  cuts: {}, skin: (w) => { if (w.id) return; const t = street(w, [849.8, 249.4], [858, 244.6], 111.7, 112.6), { s } = t; t.wall('limeIce', 0, 6.4, 1.5); t.sheets('iron', 0, 6.4, 1.5, 2.6); t.wall('limeSmoke', 6.4, 7, 2.4); t.wall('limeSmoke', 8.2, s.l, 2.4); t.sheets('limeGrey', 7, 8.2, .05, 2.1); s.put('limeSmoke', 6.4, s.l, t.g(7.5) + 2.15, t.g(7.5) + 2.45, -.3, .03); },
};
/** The pink house: open loggias on round posts beside a bay with a stepped parapet. */
const pinkHouse: Block = {
  frame: 'white', bare: true,
  stacks: [{ at: [853.9, 225.9], w: .6, d: 1.1, top: 126.2 }, { at: [851.4, 233.3], w: .5, d: .7, top: 124.7 }],
  cuts: { 2: [[1.5, 2.7, 119.5, 120.75, 'casement', PALE], [1.5, 2.7, 116.1, 117.5, 'casement', PALE], [1.5, 2.7, 112.9, 114.2, 'casement', PALE]], 0: [...grid([[.5, 2.3], [3.4, 4.5]], [[115.1, 117.5], [118.65, 120.9]], 'casement', PALE), [.5, 2.3, 112, 114.2, 'casement', PALE]] },
  rest: true,
  skin: (w) => {
    if ([2, 3].includes(w.id)) w.put('white', -.05, w.id === 2 ? w.l + .05 : 1.45, 122.15, 122.35, 0, .1); if (w.id === 2) { w.put('white', .8, w.l - .8, 122.8, 123.15, -.25, .03); w.put('white', -.05, w.l + .05, 122.75, 122.85, -.3, .08); }
    if (!w.id) { for (const y of [115, 118.6]) slab(w, .1, w.l, y, 1, 'rose', 'white'); w.put('rose', .1, w.l, 121.3, 121.6, 0, 1); for (const u of [.15, 2.65]) w.put('rose', u, u + .35, w.foot, 121.3, .6, .95);
      // the wall of its garden: pink posts and white laths on a grey foot, then white leaves
      const a = street(w, [858, 244.6], [861.8, 240.8], 112.6, 112.9), b = street(w, [861.8, 240.8], [865.6, 229], 112.9, 112.5); for (const [t, u0, u1] of [[a, 0, a.s.l], [b, 0, 3]] as const) { t.wall('limeSmoke', u0, u1, .95); for (const h of [1.1, 1.4, 1.7]) t.sheets('white', u0, u1, h, h + .18); for (let u = u0 + .2; u <= u1; u += 1.35) t.post('rose', u, .35, 1.95); }
      b.sheets('limeGrey', 3, 4, .05, 1.95); b.wall('limeSmoke', 4, 7.6, .95); b.sheets('white', 4, 7.6, .95, 1.8); b.sheets('white', 7.8, 11, .05, 1.85); for (const u of [3, 7.7, 11.1]) b.post('rose', u, .4, 2); } },
};
/** The corner house: a balcony wraps the corner, a band and a parapet run round, higher over the corner. */
const sandy: Block = {
  frame: 'white', bare: true,
  stacks: [{ at: [895.4, 230], w: 1.5, d: .8, top: 125.2, finish: 'limeTan' }],
  cuts: { 0: [...grid([[1.1, 2.3], [3.6, 5.1]], [[119.4, 121.15]], 'casement', EDGE), [8.7, 9.8, 118.75, 121.45, 'casement', EDGE], ...grid([[1.1, 2.3], [3.6, 5.1]], [[116.1, 117.65]], 'casement', EDGE), [7.2, 8.15, 115.6, 117.85, 'door', { ...EDGE, colour: 'door' }], [8.8, 9.9, 116.2, 118, 'casement', EDGE]],
    2: [[.5, 1.7, 116.1, 117.6, 'casement', EDGE], [.5, 1.6, 118.75, 121.45, 'casement', EDGE], ...grid([[4, 5.2], [7.6, 8.8]], [[116.1, 117.65], [119.4, 121.15]], 'casement', EDGE)] },
  rest: true,
  skin: (w) => { if (w.id > 2) return; const long = w.id !== 1;
    w.put('limeCream', 0, w.l, 121.65, 121.8, 0, .1); parapet(w, 'limeTan', 'limeCream', 121.95, 122.4); w.put('limeCream', 0, w.l, 118.45, 118.58, 0, .05);
    const [a, b] = w.id === 0 ? [6.5, w.l] : w.id === 1 ? [0, w.l] : [0, 2.9]; w.put('limeTan', a, b, 122.4, 122.9, -.25, .04); if (w.detail < 2) for (let u = a + .1; u < b - .15; u += .32) w.put('limeCream', u, u + .16, 122.48, 122.82, .04, .07); w.put('limeCream', a, b, 122.9, 123, -.3, .1);
    w.put('limeTan', a, b + (w.id === 2 ? 0 : .5), 118.4, 118.7, 0, 1); w.put('limeTan', a, b + (w.id === 2 ? 0 : .5), 118.7, 119.5, .88, 1); if (w.id === 0) w.put('limeTan', a, a + .12, 118.7, 119.5, 0, .9); if (w.id === 2) w.put('limeTan', b - .12, b, 118.7, 119.5, 0, .9);
    if (w.detail < 2 && long) for (let u = a + .6; u < b - .4; u += .5) w.put('limeDark', u, u + .3, 118.95, 119.3, 1, 1.01);
    if (w.id === 0) { w.put('limeTan', 7, 8.35, 118, 118.1, 0, .5); w.put('stoneOld', 6.6, 10.2, w.foot, 115.55, 0, 1);
      for (const [p, q, g0, g1] of [[[879.5, 226.5], [878, 231.5], 112.9, 113], [[878, 231.5], [878.9, 236.5], 113, 113.1], [[878.9, 236.5], [883.6, 240], 113.1, 113.4]] as const) { const t = street(w, [...p], [...q], g0, g1); t.wall('limeTan', 0, t.s.l, 1.55, 'limeCream'); if (w.detail < 2) for (let u = .5; u < t.s.l - .3; u += .62) { const y = t.g(u); t.s.put('limeDark', u, u + .28, y + .95, y + 1.3, 0, .01); } if (g0 === 113) { t.sheets('lead', 3.2, 4.2, .1, 1.9); for (const u of [3.1, 4.3]) t.post('limeGrey', u, .35, 2.1); } } } },
};
const wing: Block = {
  cuts: { 0: [...grid([[8.6, 9.75], [13.1, 14.1]], [[119.3, 120.45]], 'casement', STONE)], 1: [] },
  rest: true,
  skin: (w) => { if (w.id > 1) return; coat(w, 'limeMadder', 0, w.l, w.foot, 114.6); if (w.id) return; if (w.detail < 2) for (const [a, b] of [[8.6, 9.75], [13.1, 14.1]]) bars(w, 'iron', a, b, 119.3, 119.33, 120.45, .05); w.put('stoneOld', w.l - .45, w.l + .05, w.foot, 120.6, 0, .06);
    // the wall of the convent garden goes down the street from here
    for (const [p, q, g0, g1] of [[[875, 257.6], [862, 259.6], 113.4, 112.4], [[862, 259.6], [846, 264.6], 112.4, 111.2], [[846, 264.6], [826, 270.5], 111.2, 109.6]] as const) { const t = street(w, [...p], [...q], g0, g1); t.wall('white', 0, t.s.l, 3.3, 'stoneOld'); for (let i = 0; i < 4; i++) { const a = t.s.l * i / 4, b = t.s.l * (i + 1) / 4; t.s.put('limeMadder', a, b, Math.min(t.g(a), t.g(b)) - .3, t.g((a + b) / 2) + .95, 0, .03); } } },
};
/** An old wall with a stone doorway and a steel window; the roof is a slab. */
const store: Block = {
  cuts: { 0: [[4.8, 6, 106, 108.4, 'door', { frame: 'limeCream', w: .32, colour: 'limeGrey' }], [7.1, 8, 108.1, 109.5, 'casement', EDGE]] },
  skin: (w) => { if (w.id) return; coat(w, 'limeGrey', 0, 4.3, w.foot, 107.1, .05); w.put('limeCream', 4.45, 6.35, 108.72, 109.3, 0, .1); w.put('limeCream', 4.3, 6.5, 109.3, 109.45, 0, .3); w.put('limeDark', 0, w.l, 109.85, 110.1, -.25, .08); },
};
const garages: Block = {
  cuts: { 0: [[5.1, 7.3, 104.15, 106.45, 'dark', EDGE], [8.3, 10.4, 104.5, 106.55, 'door', { colour: 'doorRed' }], [11.35, 13.35, 104.12, 106.2, 'dark', { frame: 'iron', w: .08 }]] },
  skin: (w) => { if (w.id) return; w.put('limeAsh', 0, w.l, 106.62, 107, -.25, .03); w.put('limeDark', 0, w.l, 107, 107.12, -.3, .25);
    const t = street(w, [751.6, 293.5], [746.3, 295.2], 103.8, 103.4); t.wall('limeAsh', 0, 1, 1.65); t.wall('limeAsh', 4.1, t.s.l, 1.6); t.sheets('doorRed', 1, 4.1, .1, 1.6); },
};
const stores: Block = {
  frame: 'white',
  stacks: [{ at: [746.5, 304.9], w: .7, d: 1.3, top: 118 }],
  cuts: { 0: [[1.5, 3.3, 103.6, 106.5, 'door', { ...STONE, colour: 'doorMaroon' }], [5, 6.2, 103.6, 106.55, 'door', { ...STONE, colour: 'doorMaroon' }], [8.2, 9.5, 103.6, 106.55, 'door', { ...STONE, colour: 'doorMaroon' }], ...grid([[1.8, 3], [5, 6.2], [8.2, 9.4]], [[107.9, 109.6], [111.3, 112.9]], 'casement', STONE)] },
  rest: true,
  skin: (w) => { w.put('stoneOld', 0, w.l, w.foot, w.id ? 102.95 : 103.75, 0, .05); w.put('limeCream', 0, w.l, 113.55, 113.8, 0, .25); },
};
const plain: Block = { cuts: {}, rest: true, skin: () => {} }, blind: Block = { cuts: {}, skin: () => {} };
/** The workshop behind the flats: blind walls and the box of a stair on its roof. */
const yard: Block = { ...blind, stacks: [{ at: [812.8, 232.1], w: 2.7, d: 4.4, top: 112.6, finish: 'limeGrey' }] };
export const BLOCKS615: Record<number, Block> = { 645212705: works, 157494082: flats, 1694356235: yellow, 1547888589: green, 1484392340: sheetRoof, 1302199070: corner, 1508480130: pinkHouse, 2019684943: sandy, 2016506700: wing, 1883356737: store, 2101564001: garages, 104591672: stores, 1406880410: yard,
  983467850: plain, 219309805: plain, 995348246: plain, 1513646557: plain, 2049245148: plain, 1918045581: blind, 1750353712: blind, 1647571695: blind };
export const { relief: teresa615Relief, front: teresa615Front } = faces(BLOCKS615);
