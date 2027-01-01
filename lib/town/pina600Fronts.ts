import type { P } from './city.ts';
import { along, balusters, coat, crown, faces, glazed, hoop, rail, type Block, type Cut, type Wall } from './santana605Fronts.ts';
import { street } from './sousa608Fronts.ts';

// Rua Dom Manuel de Bastos Pina and Vila Branca, 2026 (ticket 600): openings and relief of the volumes in scripts/town/pina600.mjs.
// Street View of September 2026 from six places, +-0.3 m where a wall was seen from two of them. Dossier: dossiers/today/rua-bastos-pina/600
const SAND = { frame: 'limeSand', w: .17 }, CREAM = { frame: 'limeCream', w: .22 }, THIN = { frame: 'limeGrey', w: .06 };
type Span = readonly [number, number];
const grid = (cols: readonly Span[], rows: readonly Span[], pane: Cut[4], more?: Cut[5]): Cut[] => cols.flatMap(([a, b]) => rows.map(([y0, y1]): Cut => [a, b, y0, y1, pane, more]));
/** A slab on two brackets with an iron rail. */
const balcony = (w: Wall, a: number, b: number, y: number, d: number, iron: string, slab = 'limeSmoke') => { w.put(slab, a, b, y - .18, y, 0, d); if (w.detail < 2) for (const u of [a + .25, b - .5]) w.put(slab, u, u + .25, y - .48, y - .18, 0, d * .6); rail(w, iron, a + .03, b - .03, y, d - .04); };
/** A gallery behind panes of glass. */
const gallery = (w: Wall, a: number, b: number, y: number, d: number, under: string) => { w.put('white', a, b, y - .22, y, 0, d); w.put(under, a, b, y - .3, y - .22, 0, d - .05); w.put('hotelGlass', a, b, y + .05, y + .95, d - .06, d - .03); w.put('iron', a, b, y + .95, y + 1, d - .08, d - .01);
  if (w.detail < 2) for (let u = a; u < b; u += 1.9) w.put('iron', u, u + .04, y, y + .95, d - .09, d - .02); };
/** What the three houses of flats share: a foot of sandstone with barred lights, frames of the same stone, a green gutter and pipes. */
const flats = (cuts: readonly Cut[], foot: number, eaves: number, lights: readonly Span[], low: Span, balconies: readonly (readonly [number, number, number])[], more?: Partial<Block>): Block => ({
  frame: 'white', bare: true, rest: true, cuts: { 0: cuts }, ...more,
  skin: (w) => { if (w.id) return; coat(w, 'limeSand', 0, w.l, w.foot - 2, foot, .05); w.put('limeCream', 0, w.l, eaves - .3, eaves - .12, 0, .22); w.put('tile', -.02, w.l + .02, eaves - .1, eaves, 0, .42); w.put('gateGreen', 0, w.l, eaves - .12, eaves, .42, .54); w.put('gateGreen', w.l - .2, w.l - .08, w.foot + .3, eaves - .1, 0, .12);
    // the light over the door: two openings of one storey do not stand over each other in the wall itself
    for (const [a, b, y0, y1] of cuts) if (cuts.some((c) => c[4] === 'door' && c[0] === a && c[3] < y0)) glazed(w, 'timberDark', a, b, y0, y1, .03, 2);
    for (const [a, b] of lights) { w.put('dark', a, b, low[0], low[1], .05, .06); if (w.detail < 2) for (let u = a; u < b; u += .2) w.put('iron', u, u + .03, low[0], low[1], .06, .1); if (w.detail < 2) for (const k of [.33, .66]) w.put('iron', a, b, low[0] + (low[1] - low[0]) * k, low[0] + (low[1] - low[0]) * k + .03, .06, .1); }
    for (const [a, b, y] of balconies) balcony(w, a, b, y, .95, 'timberHoney'); } });
const first: Block = flats([
  ...grid([[.6, 2], [2.35, 3.65], [4.65, 6], [6.8, 8.1], [9, 10.2], [11.25, 12.45], [13.8, 15.1]], [[106.5, 107.65]], 'casement', SAND), ...grid([[.6, 2], [2.35, 3.65], [4.65, 6], [11.25, 12.45], [13.8, 15.1]], [[103.45, 104.6]], 'casement', SAND), ...grid([[6.8, 8.1], [9, 10.2]], [[102.6, 104.6]], 'casement', SAND),
  ...grid([[.6, 2], [2.35, 3.65], [4.65, 6.05], [6.75, 8], [11.25, 12.45], [13.8, 15.1]], [[100.3, 101.45]], 'casement', SAND), [9.1, 10.3, 97.35, 99.85, 'door', { ...SAND, colour: 'door' }], [9.1, 10.3, 100.05, 101.45, 'casement', SAND]], 99.3, 108.45, [[4.9, 6], [6.8, 7.9], [11.3, 12.4], [13.9, 15]], [98.05, 98.75], [[5.7, 8.15, 102.55], [8.2, 10.6, 102.55]], { stacks: [{ at: [370.2, -343], w: 1.5, d: .8, top: 113.4 }], lights: [[366.9, -336.3, .3]] });
const passage: Block = flats([
  ...grid([[.9, 2.2], [4.3, 5.6], [7.7, 9]], [[108.3, 109.5]], 'casement', SAND), ...grid([[.9, 2.2], [7.7, 9]], [[105.1, 106.35]], 'casement', SAND), [4.3, 5.6, 104.1, 106.35, 'casement', SAND],
  ...grid([[1, 2.2], [4.4, 5.7]], [[101.8, 103.1]], 'casement', SAND), [7, 9.3, 99.1, 102.85, 'dark', { ...SAND, recess: 2.5 }]], 101, 110.25, [[1, 2.2], [4.5, 5.6]], [99.75, 100.5], [[3.7, 6.3, 104.05]], { stacks: [{ at: [375.9, -336], w: .7, d: .7, top: 113.6 }, { at: [379.7, -345.7], w: .8, d: .7, top: 114.9 }] });
const third: Block = flats([
  ...grid([[.2, 1.3], [2.4, 3.7], [4.75, 6], [7.1, 8.3], [9.7, 10.9]], [[109.45, 110.75]], 'casement', SAND), ...grid([[.2, 1.3], [7.1, 8.3], [9.7, 10.9]], [[106.4, 107.6]], 'casement', SAND), ...grid([[2.4, 3.7], [4.75, 6]], [[105.5, 107.6]], 'casement', SAND),
  ...grid([[.2, 1.3], [2.4, 3.7], [7.1, 8.3], [9.7, 10.9]], [[103.2, 104.35]], 'casement', SAND), [4.9, 6.1, 101.4, 103.5, 'door', { ...SAND, colour: 'door' }], [4.9, 6.1, 103.68, 104.45, 'casement', SAND]], 102, 111.5, [[.3, 1.3], [2.5, 3.7], [7.2, 8.3], [9.7, 10.9]], [101.1, 101.9], [[2.1, 6.3, 105.4]], { stacks: [{ at: [381.7, -346.3], w: 1.6, d: .7, top: 114.9 }, { at: [388.5, -348.8], w: .7, d: .7, top: 114.9 }] });
// its left side stands against no. 1438
first.cuts[7] = [];
/** The new white house: stone-coloured frames, a French window in a rounded gable, the door and dormer of a narrow strip beside it. */
const rounded: Block = {
  frame: 'white', bare: true, rest: true,
  stacks: [{ at: [399.6, -350.6], w: .7, d: .7, top: 114 }],
  cuts: { 0: [[.4, 1.65, 102.35, 105.5, 'door', { ...SAND, colour: 'white' }], [3.65, 5.75, 102.95, 105.65, 'door', { ...SAND, colour: 'white', glazed: true }], [8.15, 9.45, 104.15, 105.8, 'casement', SAND], [11.2, 12.4, 103.5, 105.75, 'door', { ...SAND, colour: 'white' }],
    ...grid([[.4, 1.45], [4.2, 5.2], [8.2, 9.35], [11.35, 12.4]], [[107.45, 108.95]], 'casement', SAND)] },
  skin: (w) => { if (w.id) return; coat(w, 'limeSand', 0, w.l, w.foot - 1.5, 103, .04); w.put('limeSand', 10.05, 10.35, 103, 111, 0, .05); w.put('limeSand', w.l - .3, w.l, 103, 111, 0, .05); w.put('limeSand', 0, .25, 103, 111, 0, .05);
    const g: Wall = { ...w, f: { ...w.f, at: (u, y, d) => w.f.at(u, y, d + .1) }, put: (finish, a, b, y0, y1, d0, d1) => w.put(finish, a, b, y0, y1, d0 + .1, d1 + .1) }; crown(g, 'white', 'tile', [[1.3, 111.5], [2.1, 112.35], [3.2, 113], [4.7, 113.35], [6.2, 113], [7.3, 112.35], [8.1, 111.5]], 111, .12, .22);
    for (const [a, b] of [[0, 2.5], [6.9, w.l]]) { w.put('limeSand', a, b, 110.85, 111.1, 0, .25); w.put('tile', a, b, 111.1, 111.25, -.1, .42); }
    w.put('white', 3.7, 5.6, 110, 111.02, 0, .1); g.put('limeSand', 4, 5.3, 110.1, 112.5, .01, .05); glazed(g, 'white', 4.2, 5.1, 110.2, 112.35, .07, 2); rail(g, 'iron', 4, 5.3, 110.15, .3, .9, .1); for (const a of [2.45, 6.2]) { g.put('limeSand', a - .13, a + .93, 111.25, 112.1, .01, .05); glazed(g, 'white', a, a + .8, 111.38, 111.97, .07, 2); }
    w.put('white', 10.5, 12.3, 110.9, 112.3, -2.2, -.35); w.put('tile', 10.35, 12.45, 112.3, 112.45, -2.3, -.1); glazed({ ...w, put: (f, a, b, y0, y1, d0, d1) => w.put(f, a, b, y0, y1, d0 - .35, d1 - .35) }, 'white', 10.8, 12, 111.35, 112.1, .03, 2); },
};
const gate: Block = { cuts: {}, skin: (w) => { if (w.id) return; const t = street(w, [406.9, -345], [416.1, -348.6], 103.1, 104.3); t.s.put('limeSmoke', 0, 2.8, 101.5, 108, -.28, .03); t.s.put('white', 2.8, t.s.l, 102.5, 107.8, -.28, 0); t.s.put('limeCream', 0, t.s.l, 107.8, 107.9, -.32, .04); t.s.put('sheetGrey', 5.2, 7.7, 103.6, 106.35, 0, .04); } };

const PINK = 'limeSalmon';
/** The kept front with its carved window and stone balcony, then the door, and galleries of glass over a wall of pale boards. */
const pair: Block = {
  frame: 'iron', bare: true,
  stacks: [{ at: [419, -357.5], w: .9, d: .7, top: 120.8 }, ...([[432, -364.6, 13], [439.2, -368, 2.3], [443, -366.5, 2.3], [432.6, -369.2, 2.6]] as const).map(([x, z, s]) => ({ at: [x, z] as P, w: s, d: 1.5, top: 119.8, finish: 'lead', glass: true, along: [.954, .3] as P }))], lights: [[422.9, -354.2], [420.5, -359.8], [425.2, -357.6]],
  cuts: { 0: [[7.35, 8.5, 107.7, 109.85, 'plain', CREAM], [9.85, 11.15, 107.65, 109.85, 'plain', CREAM], [2.5, 3.6, 107.6, 109.75, 'plain', CREAM], [2.45, 3.55, 105.2, 106.5, 'plain', CREAM], [9.9, 11.1, 106.2, 106.6, 'plain', CREAM],
    [1.85, 2.75, 111.1, 113.15, 'plain', CREAM], [3.15, 4.05, 111.1, 113.15, 'plain', CREAM], [7.2, 8.45, 111.05, 113.15, 'plain', CREAM], [9.75, 10.4, 111.05, 112.55, 'plain', { rise: .33 }], [10.75, 11.4, 111.05, 112.55, 'plain', { rise: .33 }],
    [2.45, 3.55, 114.15, 116.6, 'plain', CREAM], [7.25, 8.4, 114.4, 116.5, 'plain', CREAM], [9.95, 11.15, 114.45, 116.6, 'plain', CREAM]],
    9: [],
    10: [...grid([[8.6, 10.6]], [[110.55, 112.9], [113.95, 116.3]], 'plain', THIN), [6, 7.2, 111.3, 112.9, 'plain', CREAM]], 3: grid([[1.2, 3.6]], [[112.2, 114.4], [115, 117.1]], 'plain', THIN) },
  rest: true,
  skin: (w, v) => {
    const old = (a: number, b: number, y0: number, y1: number) => { coat(w, PINK, a, b, y0, y1); for (const y of [110.1, 113.5]) coat(w, 'white', a, b, y, y + .24, .07); w.put('white', a, b, 117.15, 117.45, 0, .18); w.put('tile', a, b, 117.5, 117.62, -.1, .4); };
    if (w.id === 9) old(0, w.l, 106.95, 117.2);
    if (w.id === 10) { old(0, w.l, 106.95, 117.2); for (const y of [110.45, 113.85]) balcony(w, 5.7, w.l - .4, y, 1.1, 'iron', PINK); }
    if (w.id === 3) { for (const y of [112.15, 114.9]) gallery(w, 0, w.l, y, 1.3, 'lead'); w.put('white', 0, w.l, 117.75, 118.2, 0, 1.4); }
    if (w.id) return; old(0, 12.5, 106.95, 117.2);
    for (const u of [0, 5.75, 12.15]) w.put('white', u, u + .35, w.foot, 117.2, 0, .08);
    w.put('limeCream', 7.13, 7.35, w.foot, 107.5, 0, .06); w.put('limeCream', 8.5, 8.72, w.foot, 107.5, 0, .06);
    // the carved pair: columns, sill, entablature and a scrolled crest
    for (const u of [9.5, 10.44, 11.42]) { w.put('limeCream', u, u + .3, 111, 112.55, 0, .1); w.put('limeCream', u - .04, u + .34, 112.5, 112.66, 0, .15); } w.put('limeCream', 9.45, 11.77, 112.95, 113.2, 0, .1); w.put('limeCream', 9.3, 11.9, 110.82, 111, 0, .16); w.put('limeCream', 9.35, 11.87, 113.2, 113.34, 0, .2);
    for (const c of [10.07, 11.07]) for (const k of [-1, 1]) w.put('limeCream', c + k * .28 - .07, c + k * .28 + .07, 112.72, 112.98, 0, .09);
    crown(w, 'limeCream', 'limeCream', [[9.5, 113.38], [10, 113.5], [10.25, 113.66], [10.62, 113.8], [11, 113.66], [11.25, 113.5], [11.75, 113.38]], 113.3, .07, .12);
    for (const [a, b] of [[7, 8.65], [1.65, 4.25]]) w.put('limeCream', a, b, 113.34, 113.46, 0, .16);
    w.put('limeCream', 1.5, 4.5, 113.85, 114.08, 0, .85); for (const u of [1.9, 3.8]) w.put('limeCream', u, u + .28, 113.4, 113.85, 0, .6); balusters(w, 'limeCream', 1.5, 4.5, 114.08, .66, .84, .85); for (const u of [1.5, 4.34]) w.put('limeCream', u, u + .16, 114.08, 114.95, 0, .66);
    // the house behind stands a metre and a half back
    const at = (u: number, d: number): P => { const p = w.f.at(u - w.l / 2, 0, d); return [p.x, p.z]; }, s = along(w, at(12.5, -1.5), at(w.l, -1.5));
    glazed(s, 'iron', .5, 2, 105.9, 108.65, .04, 2); s.put('lead', .1, 2.35, 108.7, 109.1, 0, 1.4); s.put('dark', 2.1, 2.32, 105.9, 108.2, .9, 1.45);
    for (const [a, b] of [[3.6, 5.8], [7.2, 9.4], [10.6, 12.6], [14, 15.9]]) for (const [y0, y1] of [[109.3, 111.45], [112.2, 114.3], [114.95, 117.1]]) { glazed(s, 'iron', a, b, y0, y1 - .35, .03, 2); s.put('sheetGrey', a, b, y1 - .35, y1, 0, .05); }
    for (const y of [112.15, 114.9]) gallery(s, 2.4, s.l, y, 1.5, 'lead'); s.put('white', 2.4, s.l, 117.75, 118.2, 0, 1.55); s.put('lead', 2.4, s.l, 117.65, 117.75, 0, 1.5);
    w.put('limeAsh', 14.9, w.l, w.foot, 110.35, 0, .12); if (w.detail < 2) for (let y = 105.6; y < 110.3; y += .32) w.put('limeSmoke', 14.9, w.l, y, y + .02, .12, .13); w.put('sheetGrey', 15.75, 18.4, 106.7, 109.25, .12, .15); w.put('limeAsh', 14.9, 15.15, w.foot, 110.35, -1.5, .12);
    w.put('hotelGlass', 26, w.l, 110.35, 111.15, -.05, -.02); w.put('iron', 26, w.l, 111.15, 111.19, -.08, .01);
    const t = street(w, [443, -361], [452.9, -365.7], 107.9, 109.6), { s: r } = t; t.wall('limeAsh', 0, 5.9, 2.9); t.sheets('sheetGrey', 5.9, 8.8, .05, 2.7); t.wall('limeAsh', 8.8, r.l, 2.7);
    // the bank behind the court is held by a high white wall
    const h = along(w, [446.4, -372.5], [453.4, -371.2]); h.put('white', 0, h.l, 108.5, 119.1, -.3, 0); const k = along(w, [453.4, -371.2], [453, -365.8]); k.put('white', 0, k.l, 108.5, 116.2, 0, .3); },
};
const ROWS: readonly Span[] = [[115.6, 116.75], [118.2, 119.35], [120.8, 121.95]], DEEP: readonly Span[] = [[115.5, 117.05], [118.1, 119.65], [120.7, 122.1]], SHUT = { frame: 'limeSand', w: .05 };
/** White flats in steps, each corner hanging over a cut-off foot of dark brick. */
const stepped: Block = {
  frame: 'white',
  stacks: [{ at: [449.5, -346.2], w: .7, d: .7, top: 126.6 }, { at: [457.6, -351.9], w: .7, d: .7, top: 125.9 }],
  cuts: { 0: [...grid([[1, 2.4], [11.7, 12.85]], DEEP, 'casement', SHUT), ...grid([[3.2, 4.2], [5.8, 6.9], [9.1, 10.9]], ROWS, 'casement', SHUT)], 1: [], 2: grid([[.6, 1.7]], ROWS, 'casement', SHUT), 3: grid([[.8, 2]], ROWS, 'casement', SHUT), 4: grid([[.5, 1.3], [1.8, 2.8]], ROWS, 'casement', SHUT), 5: grid([[.8, 2]], ROWS, 'casement', SHUT), 6: grid([[.5, 1.4], [2.1, 3.1]], ROWS, 'casement', SHUT),
    7: grid([[.8, 2.2]], ROWS, 'casement', SHUT), 8: grid([[.5, 1.4], [2.1, 3.1]], ROWS, 'casement', SHUT), 9: [...grid([[1.6, 2.75], [3.1, 4.2]], ROWS, 'casement', SHUT), ...grid([[5.9, 7.05]], DEEP, 'casement', SHUT)],
    // the side to the gardens: no balconies on it from the street or from the air, its windows are a guess
    10: grid([[1.2, 2.3], [4.6, 5.7], [8, 9.1], [11.4, 12.5], [14.6, 15.7]], ROWS, 'casement', SHUT), 11: [], 12: grid([[1.2, 2.3], [3.9, 5], [6.6, 7.7]], ROWS, 'casement', SHUT), 13: [] },
  rest: true,
  skin: (w, v) => {
    if (w.id < 10 && w.id !== 1) { w.put('limeCream', -.1, w.l + .1, 122.25, 122.4, 0, .5); w.put('tile', -.15, w.l + .15, 122.4, 122.52, 0, .6); }
    // closes the corner against the next house
    if (w.id === 12) w.put('white', w.l - .35, w.l + .08, w.foot - 1, 123.95, -.4, .02);
    if (w.id) return; const on = (p: P, q: P, d: number): P => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) * d / l, p[1] + (q[1] - p[1]) * d / l]; }, down = w.f.out.clone().set(0, -1, 0), low = (p: P, y: number) => down.clone().set(p[0], y, p[1]);
    const cut = [[3, 1.2, 111.7], [5, 1.5, 111], [7, 1.6, 110.4], [9, 1.7, 110.05]] as const; let from = v[2];
    for (const [i, d, top] of cut) { const a = on(v[i], v[i - 1], d), b = on(v[i], v[i + 1], d), face = along(w, a, b), side = along(w, from, a), back = along(w, b, v[i + 1]); w.kit.material = 'white'; w.kit.quad(low(a, 113.85), low(v[i], 113.85), low(b, 113.85), low(b, 113.85), down);
      for (const s of [side, face, back]) s.put('brickGlazed', 0, s.l, w.foot - 2.5, top, 0, .05); if (i > 3) glazed(face, 'white', face.l / 2 - .5, face.l / 2 + .5, top + 1.75, top + 2.75, .04, 2); from = v[i + 1]; }
    const west = along(w, on(v[9], v[10], 1.7), v[10]); glazed(west, 'white', 1.5, 2.5, 112.4, 113.5, .04, 2); glazed(west, 'white', 4.3, 5.35, 112.3, 114.1, .04, 2); west.put('limeCream', 2.7, 5.1, 106.5, 109.65, .05, .08); west.put('gateGreen', 2.8, 5, 106.5, 109.55, .08, .11);
    // the side to the square: shops left empty behind plain glass
    w.put('brickGlazed', 0, 3.5, w.foot - 1, 112.65, 0, .05); w.put('brickGlazed', 5.5, 6.55, w.foot - 1, 112.65, 0, .05); w.put('brickGlazed', 8.05, w.l, w.foot - 1, 112.4, 0, .05); for (const [a, b, y0, y1] of [[.5, 2.7, 112.7, 114.2], [3.55, 4.5, 111.95, 113.9], [4.55, 5.5, 111.95, 113.9], [6.6, 8, 111.95, 114.2], [8.8, 10.6, 112.5, 113.9]]) glazed(w, 'white', a, b, y0, y1, .07, 2); w.put('limeSand', 0, w.l, 111.5, 111.9, 0, 1.6);
    // between it and no. 677: a stained wall, an iron gate between stone piers, a pale wall down the street and a second gate at the corner of no. 677
    const old = street(w, [438.9, -345.95], [443.6, -344.5], 106.25, 106.57); old.wall('limeAsh', 0, old.s.l, 1.6);
    const way = street(w, [437.3, -345.1], [438.9, -345.95], 106.05, 106.25), e = way.s.l; for (const u of [.02, e - .02]) way.post('stoneOld', u, .36, 2.1, 'pointed'); way.grille('iron', .2, e - .2, .1, 2); way.sheets('iron', .2, e - .2, .1, .75); hoop(way.s, 'iron', e / 2, e / 2 - .22, way.g(0) + 2, .42, .05, w.detail ? 4 : 8);
    const pale = street(w, [427.8, -340.75], [437.3, -345.1], 104.65, 106.05); pale.wall('limeBlush', 0, pale.s.l, 2.1, 'limeCream');
    const low677 = street(w, [426.75, -340.2], [427.8, -340.75], 104.5, 104.65), f = low677.s.l; for (const u of [.02, f - .02]) low677.post('stoneOld', u, .28, 2.35, 'pointed'); low677.sheets('iron', .14, f - .14, .1, 2.1);
    // a hipped roof of tiles over the way in, on the wall of no. 677 behind the gate
    const eave = along(w, [433.8, -337.65], [430.8, -338.65]), at = (u: number, y: number, d: number) => eave.f.at(u - eave.l / 2, y, d), up = w.f.out.clone().set(0, 1, 0), L = eave.l; w.kit.material = 'tile'; w.kit.quad(at(0, 109, 1.7), at(L, 109, 1.7), at(L - 1, 109.8, 0), at(1, 109.8, 0), up); for (const [u, v] of [[0, 1], [L, L - 1]] as const) w.kit.quad(at(u, 109, 0), at(u, 109, 1.7), at(v, 109.8, 0), at(v, 109.8, 0), up);
    eave.put('white', .1, L - .1, 108.85, 109, 0, 1.6); for (const u of [.15, L - .35]) eave.put('white', u, u + .2, 104, 108.85, 1.35, 1.55); },
};
const ORANGE = 'plasterOrange';
/** Fields of green mosaic between white bands round the bend, orange round the windows, a stair behind glass between two strips of dark tile. */
const mosaic: Block = {
  frame: 'timberDark', bare: true,
  lights: [[470.2, -379]],
  cuts: { 0: [[1, 2, 115.55, 117.2, 'casement'], [3.8, 5.9, 115.75, 117.25, 'casement'], ...grid([[1.4, 2.5], [4, 6]], [[118.2, 120.3], [121.25, 123.1]], 'casement'), [.6, 2.4, 112.5, 114.3, 'lattice'], [3.7, 5.5, 111.7, 114.3, 'door', { colour: 'white' }]],
    1: [[.35, 2, 112.75, 115.1, 'door', { frame: 'white', w: .08, colour: 'white', glazed: true }], [4.5, 6.4, 115.75, 117.3, 'casement'], ...grid([[4.4, 6.4]], [[118.2, 120.3], [121.25, 123.1]], 'casement'), [4.6, 6.4, 113.4, 114.4, 'casement']],
    2: grid([[.5, 1.6]], [[115.6, 117.1], [118.5, 120], [121.4, 122.9]], 'casement'), 3: [], 9: grid([[4.75, 5.85]], [[115.6, 117.2], [118.8, 120.5], [121.7, 123.4]], 'casement') },
  rest: true,
  skin: (w) => { if (![0, 1, 2, 3, 9].includes(w.id)) return; const bend = w.id < 3;
    if (bend) coat(w, 'gateGreen', 0, w.l, w.foot, 123.3, .03);
    for (const [a, b, y0, y1] of w.cuts) { const top = [115, 117.65, 120.7, 123.3].find((y) => y > y1) ?? y1; if (y0 < 115 && w.id) continue; const low = y0 > 121 ? 121.4 : y0 > 118 ? 118.35 : y0 > 115 ? 115.35 : y0; w.put(ORANGE, a, b, y1, top, 0, .05); if (low < y0) w.put(ORANGE, a, b, low, y0, 0, .05); }
    for (const [y0, y1] of [[114.55, 115.35], [117.6, 118.35], [120.65, 121.4]]) coat(w, 'limeFaint', 0, w.l, y0, y1, .06); w.put('limeFaint', -.05, w.l + .05, 123.25, 124.05, 0, .25);
    if (w.id === 0) for (const y of [118.15, 121.2]) balcony(w, 1.1, 6.3, y, 1.05, 'iron', 'limeFaint');
    if (w.id === 1) { for (const y of [118.15, 121.2]) balcony(w, 4.1, 7.7, y, 1.05, 'iron', 'limeFaint'); w.put('limeCream', .3, 2.05, 115.1, 116.45, 0, .1); glazed(w, 'limeGrey', .3, 2.05, 116.45, 123.2, .1, 2); if (w.detail < 2) for (let y = 116.9; y < 123; y += .48) w.put('limeGrey', .3, 2.05, y, y + .05, .1, .14); for (const u of [-.1, 2.05]) w.put('wine', u, u + .4, w.foot, 123.25, 0, .22); }
    // the old wall of the garden before its gable
    if (w.id === 9) { const s = along(w, [453.2, -365.8], [462.8, -370]); for (let i = 0; i < 3; i++) s.put('limeFaint', s.l * i / 3, s.l * (i + 1) / 3, 108.5, 114.6 + .35 * i, -.35, 0); } },
};
const villa: Block = {
  frame: 'white', rest: true,
  cuts: { 0: grid([[1.05, 2.05], [3.35, 4.4], [5.5, 6.6]], [[119.5, 120.9], [121.95, 123.25]], 'casement', { frame: 'limeCream', w: .12 }) },
  skin: (w) => { if (w.id) return; w.put('limeCream', 3, 4.5, 123.85, 126.15, 0, .05); glazed(w, 'white', 3.15, 4.35, 124, 126, .07, 2); const t = along(w, [446.4, -372.5], [453.4, -371.2]); rail(t, 'timberHoney', 0, t.l, 119.1, -.1, 1); },
};
const garage: Block = { cuts: { 0: [[1.2, 3.5, 118.25, 120.4, 'door', { colour: 'dark' }]] }, skin: () => {} };
const plain: Block = { cuts: {}, rest: true, skin: () => {} }, blind: Block = { cuts: {}, skin: () => {} };
export const BLOCKS600: Record<number, Block> = { 738670110: first, 2020280695: passage, 1880214535: third, 116137152: rounded, 47562605: gate, 89443819: pair, 102271473: stepped, 1068419638: mosaic, 674588542: villa, 849360755: garage,
  1006424534: plain, 547244384: plain, 552470927: plain, 2094676560: plain, 1058849027: plain, 37746685: plain, 378001243: blind, 1687234113: blind };
export const { relief: pina600Relief, front: pina600Front } = faces(BLOCKS600);
