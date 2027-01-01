import type { V3 } from '../../src/world3d/landmarks/meshKit.ts';
import type { P } from './city.ts';
import { along, coat, faces, glazed, rail, sheet, type Block, type Cut, type Wall } from './santana605Fronts.ts';
import { street } from './sousa608Fronts.ts';

// Rua Filipe Hodart and Rua Virgílio Correia, 2026 (ticket 610): openings and relief of the volumes in scripts/town/hodart610.mjs.
// Street View of June and September 2026 from nine places, +-0.3 m where a wall was seen from two of them. Dossier: dossiers/today/rua-filipe-hodart/610
type Span = readonly [number, number];
const grid = (cols: readonly Span[], rows: readonly Span[], more?: Cut[5], pane: Cut[4] = 'casement'): Cut[] => cols.flatMap(([a, b]) => rows.map(([y0, y1]): Cut => [a, b, y0, y1, pane, more]));
const SAND = { frame: 'limeSand', w: .1 }, PALE = { frame: 'limeFaint', w: .1 }, THIN = { frame: 'limeGrey', w: .07 };
/** Roller shutters let down a part of the way, each opening by its own share. */
const rollers = (w: Wall, shares: readonly number[], finish = 'limeFaint') => { if (w.detail > 1) return; w.cuts.forEach(([a, b, y0, y1, pane], i) => { const s = shares[i % shares.length]; if (!s || pane !== 'casement') return; w.put(finish, a + .02, b - .02, y1 - (y1 - y0) * s, y1, -.1, -.04); }); };
/** A gallery before the wall: slabs, parapets over a narrow gap, walls at both ends and the roof edge over all. */
const gallery = (w: Wall, a: number, b: number, d: number, slabs: readonly number[], top: number, face: (s: Wall, a: number, b: number, y: number, d: number) => void, ends: Span = [1, 1]) => {
  for (const y of slabs) { w.put('white', a, b, y - .2, y, 0, d); face(w, a, b, y, d); }
  for (const [k, u] of [[ends[0], a], [ends[1], b - .14]]) if (k) w.put('white', u, u + .14, slabs[0] - .2, top, 0, d);
  w.put('white', a - .1, b + .1, top, top + .3, 0, d + .25); };
/** A pale panel over a gap with a white sill. */
const panel = (finish: string) => (w: Wall, a: number, b: number, y: number, d: number) => { w.put('white', a, b, y, y + .12, d - .1, d); w.put(finish, a, b, y + .27, y + 1.06, d - .09, d); w.put('white', a, b, y + 1.06, y + 1.12, d - .13, d + .03);
  if (w.detail < 2) for (let u = a; u < b; u += 2.1) w.put('white', u, u + .1, y, y + 1.06, d - .15, d - .09); };
/** A peach kerb with slots under an iron rail. */
const kerb = (w: Wall, a: number, b: number, y: number, d: number) => { w.put('limeApricot', a, b, y - .2, y + .42, d - .12, d); w.put('white', a, b, y + .42, y + .48, d - .15, d + .02); if (w.detail < 2) for (let u = a + .5; u < b - .6; u += 1.6) w.put('dark', u, u + .45, y + .02, y + .14, d, d + .015); rail(w, 'iron', a, b, y + .48, d - .02, .55); };
/** A solid slab of concrete for a parapet. */
const solid = (w: Wall, a: number, b: number, y: number, d: number) => { w.put('limeFaint', a, b, y, y + 1.15, d - .12, d); };
/** Glass from edge to edge behind a net of bars. */
const curtain = (w: Wall, a: number, b: number, y0: number, y1: number, nx: number, ny: number, d = .05, bar = 'limeSmoke', glass = 'limeSteel') => { w.put(glass, a, b, y0, y1, 0, d); if (w.detail > 1) return; for (let i = 0; i <= nx; i++) { const u = a + (b - a - .07) * i / nx; w.put(bar, u, u + .07, y0, y1, d, d + .05); } for (let i = 0; i <= ny; i++) { const y = y0 + (y1 - y0 - .07) * i / ny; w.put(bar, a, b, y, y + .07, d, d + .05); } };
/** A drum round `c`. */
const drum = (w: Wall, finish: string, [x, z]: P, r: number, y0: number, y1: number, caps: [boolean, boolean] = [true, true]) => { const n = w.detail > 1 ? 8 : 18, ring = (y: number) => Array.from({ length: n }, (_, i) => w.f.out.clone().set(x + Math.cos(i * 2 * Math.PI / n) * r, y, z + Math.sin(i * 2 * Math.PI / n) * r)); w.kit.material = finish; w.kit.loft(ring(y0), ring(y1), caps); };
/** A broken wall of rubble: its tops at even steps from p to q, and where ivy hangs over it. */
const ruin = (w: Wall, p: P, q: P, foot: number, tops: readonly number[], ivy: readonly Span[] = [], finish = 'rubbleGrey') => { const s = along(w, p, q), n = tops.length; tops.forEach((y, i) => s.put(finish, s.l * i / n, s.l * (i + 1) / n, foot, y, -.5, 0));
  for (const [a, far] of ivy) for (let u = a, i = 0, b = Math.min(far, s.l - .01); u < b - .05; u += 1.7, i++) { const e = Math.min(b, u + 1.7), y = Math.max(...tops.slice(Math.floor(u / s.l * n), Math.ceil(e / s.l * n))); s.put('hedge', u, e, foot + .3 + (i * 7 % 5) * .25, y + .15 + (i * 3 % 4) * .12, -.6, .16 + (i * 5 % 3) * .09); } return s; };
const flue = (w: Wall, at: P, r: number, y0: number, y1: number) => { drum(w, 'white', at, r, y0, y1); drum(w, 'limeGrey', at, r + .1, y1 - .35, y1 - .2); };

const DOORS = { frame: 'limeSand', w: .1, colour: 'limeFaint' };
const LOW: Span = [113.72, 114.7], SECOND: Span = [116.38, 117.42], THIRD: Span = [118.95, 120.5], FOURTH: Span = [121.95, 123.45];
/** Pink flats with a grey-blue storey, loggias on both arms and a stair behind leaded lights in the bend. */
const arms: Block = {
  frame: 'limeGrey', bare: true,
  stacks: [{ at: [522.4, -543.3], w: .5, d: .5, top: 127.2 }],
  lights: [[504.4, -534.4, .35], [504.4, -533.1, .35], [511.4, -535.4], [515.7, -537.9, .3], [520.6, -543.2, .3], [521.6, -542.5, .3]],
  cuts: { 8: [...grid([[.6, 2], [4.9, 6.3], [9.3, 10.7]], [LOW, SECOND, THIRD, FOURTH], SAND), ...[[2.5, 3.2], [8, 8.7]].flatMap(([a, b]): Cut[] => [[a, b, 118.42, 120.55, 'door', DOORS], [a, b, 121.52, 123.5, 'door', DOORS]])],
    6: [...grid([[.4, 1.8], [5.1, 6.5], [9.9, 11.3]], [LOW, SECOND, THIRD, FOURTH], SAND), ...[[2.7, 3.4], [8.5, 9.2]].flatMap(([a, b]): Cut[] => [[a, b, 118.42, 120.55, 'door', DOORS], [a, b, 121.52, 123.5, 'door', DOORS]])],
    9: grid([[4.3, 5.4]], [LOW, SECOND, [119.35, 120.45], [122.1, 123.4]], SAND), 5: grid([[5.6, 6.7]], [LOW, SECOND, [119.35, 120.45], [122.1, 123.4]], SAND), 7: [[2.9, 5.7, 114.72, 116.5, 'door', { colour: 'doorGreen', glazed: true }]],
    0: [], 1: [], 2: [], 3: grid([[1, 1.9], [4, 5.2]], [SECOND, THIRD, FOURTH], SAND), 4: [], 10: grid([[1, 2.2]], [SECOND, THIRD, FOURTH], SAND) },
  skin: (w) => {
    rollers(w, [1, .75, 1, .6, 1, 1, .35]);
    if (w.id === 6) coat(w, 'limeOld', 0, w.l, w.foot - .5, 115.4, .03);
    if ([5, 6, 8, 9].includes(w.id)) { coat(w, w.id === 6 ? 'limeIce' : 'limeDove', 0, w.l, 115.4, w.id % 3 ? 118.2 : 118.25, .03); if (w.detail < 2 && w.id !== 6) for (const y of [113.2, 113.95, 114.7]) w.put('limeBlush', 0, w.l, y, y + .03, 0, .02); }
    if (w.id === 9 || w.id === 5) w.put('white', -.1, w.l + .1, 124.05, 124.3, 0, .45);
    if (w.id === 8) gallery(w, 0, 11.7, 1.1, [118.4, 121.5], 124.15, panel('limeIce'), [0, 1]);
    if (w.id === 6) { gallery(w, 0, 12.9, 1, [118.4, 121.5], 124.15, panel('limeFaint'), [1, 0]); w.put('limeDove', -.03, 0, 118.2, 124.15, 0, 1); }
    if (w.id === 7) { w.put('white', -.1, w.l + .1, 124.15, 124.45, 0, 1.15); for (const u of [2.75, 4.25]) { curtain(w, u, u + 1.2, 118.2, 120.7, 3, 5, .03, 'white', 'glassFrost'); curtain(w, u, u + 1.2, 120.85, 122.95, 3, 4, .03, 'white', 'glassFrost'); w.put('limeGrey', u - .1, u + 1.3, 117.95, 118.1, 0, .1); }
      curtain(w, 2.6, 4.2, 116.75, 117.45, 4, 2, .03, 'white', 'glassFrost'); curtain(w, 4.4, 6, 116.75, 117.45, 4, 2, .03, 'white', 'glassFrost'); w.put('white', 2.35, 2.55, 114.6, 117.6, 0, .1); w.put('white', 6.05, 6.25, 114.6, 117.6, 0, .1); w.put('white', 2.35, 6.25, 116.55, 116.72, 0, .7);
      // the path and its steps from the gate to the door
      const up = along(w, [516.9, -529], [520.9, -531.2]); for (let i = 0; i < 6; i++) up.put('limeGrey', .1, 4, 112.4, 113.5 + .2 * i, 0, 2.1 - .33 * i);
      flue(w, [512.5, -538.5], .75, 124.5, 127.8); }
    if (w.id) return;
    // the lean-to on the yard side has red sheets of its own
    const F = 'rubbleWarm', fence = (p: P, q: P, g0: number, g1: number) => { const s = street(w, p, q, g0, g1); s.wall(F, 0, s.s.l, .62, 'limeGrey'); s.grille('iron', 0, s.s.l, .72, 1.05, .03); };
    { const s = street(w, [502.1, -523.6], [516.4, -524.5], 113.75, 113.5); s.wall('limeOld', 0, s.s.l, .62, 'limeGrey'); s.grille('iron', 0, s.s.l, .72, 1.05, .03); } fence([521.7, -527.8], [526.6, -533.3], 113.25, 112.95); fence([526.6, -533.3], [532.3, -541.2], 112.95, 112.3);
    const g = street(w, [516.4, -524.5], [521.7, -527.8], 113.45, 113.25); g.post(F, .25, .5, 1); g.post(F, g.s.l - .25, .5, 1); g.grille('iron', .5, g.s.l - .5, .08, 1, .05);
    const d = street(w, [497.9, -523.3], [502.1, -523.6], 113.8, 113.7); d.sheets('dark', .25, d.s.l - .25, .08, 1.35); for (const u of [.12, d.s.l - .12]) d.post('limeCream', u, .3, 1.5);
  },
};
const ROW2: Span = [117.42, 118.55], ROW3: Span = [120.25, 121.5], ROW4: Span = [123.5, 124.55], SLIT3: Span = [120.85, 121.5], SLIT4: Span = [123.75, 124.5];
/** Its white pair: a peach storey, loggias round the bend with a wall down the middle, a portal of glass bricks. */
const bend: Block = {
  frame: 'limeGrey', bare: true,
  stacks: [{ at: [481, -531.6], w: .9, d: .5, top: 128.9 }],
  lights: [[464.1, -539.2], [468, -538.7, .35], [468.5, -537.1, .3], [470.9, -535.8], [467, -532.2], [475.4, -530.2], [479, -530.4, .5], [482.8, -532.6, .55], [477.5, -535.2, .3]],
  cuts: { 0: [...grid([[6.5, 8.4], [10.7, 12.5]], [ROW2, ROW3, [123.5, 124.5]], THIN), ...grid([[2.7, 4.3]], [[114.5, 115.6], ROW2, ROW3, ROW4], THIN)], 1: [...grid([[.6, 2.3], [4, 5.2]], [SLIT3, SLIT4], THIN), [2.1, 3.1, 115.3, 116.35, 'plain'], [3.5, 4.5, 115.3, 116.35, 'plain']],
    2: [...grid([[1.8, 3.5], [5.6, 7.4]], [[115.2, 115.6], ROW2, ROW3, ROW4], THIN), ...grid([[10.5, 12.3]], [[115.2, 115.6], ROW2, ROW3, ROW4], THIN)], 3: grid([[3, 4.25]], [[114.6, 115.6], [117.3, 118.4], [120, 121.2], [122.95, 124]], THIN),
    4: grid([[1.5, 2.7]], [ROW2, ROW3, ROW4], THIN), 5: [], 6: [], 7: [], 8: [], 9: grid([[2.5, 3.7]], [ROW2, ROW3, ROW4], THIN), 10: grid([[3.4, 4.6], [7.6, 8.8]], [ROW2, ROW3, ROW4], THIN) },
  skin: (w) => {
    rollers(w, [.7, 1, .5, 1, .8]);
    const D = 1, TOP = 125.2;
    if (w.id < 3) { coat(w, 'limeApricot', w.id === 1 ? 0 : .02, w.id === 2 ? 8.3 : w.l, 116.45, 119.4, .03); coat(w, 'limeIce', 0, w.l, w.foot - .5, 116.4, .02); }
    if (w.id === 0) gallery(w, 4.5, 13.7, D, [119.85, 123.1], TOP, kerb, [1, 0]);
    if (w.id === 2) { gallery(w, -.1, 8.3, D, [119.85, 123.1], TOP, kerb, [0, 1]); w.put('white', 8.3, w.l + .1, TOP, TOP + .3, 0, .6); if (w.detail < 2) for (const [y0, y1] of [ROW2, ROW3, ROW4]) for (let y = y0 - .5; y < y1 + .3; y += .24) for (const [a, b] of [[9.4, 10.35], [12.45, 13.4]]) w.put('limeGrey', a, b, y, y + .05, 0, .02); }
    if (w.id === 3) { coat(w, 'limeApricot', 0, w.l, 116.45, 119.4, .02); w.put('white', 0, w.l, TOP - .15, TOP + .1, 0, .4); }
    if (w.id !== 1) { if (!w.id) for (const r of [.1, 3.9]) w.put('white', r, r + .6, TOP, TOP + .3, 0, .5); return; }
    gallery(w, -.45, w.l + .25, D, [119.85, 123.1], TOP, kerb, [0, 0]); w.put('white', 3.3, 3.5, 117.6, TOP, 0, D + .2);
    // the portal
    w.put('white', 1.3, 5.3, 118.45, 118.75, 0, 1.2); for (const u of [1.3, 5.05]) w.put('white', u, u + .25, 114, 118.5, 0, 1.2); curtain(w, 1.7, 4.9, 117.5, 118.4, 12, 4, .06, 'limeGrey', 'glassFrost'); for (const [a, b] of [[1.7, 2.05], [4.55, 4.9]]) curtain(w, a, b, 115.3, 117.5, 2, 9, .06, 'limeGrey', 'glassFrost'); w.put('white', 3.15, 3.45, 114.4, 117.5, 0, .1);
    for (const a of [2.1, 3.5]) { glazed(w, 'iron', a, a + 1, 115.3, 117.45, .05, 2); w.put('limeGrey', a - .1, a + 1.1, 114.2, 115.3, 0, .5); w.put('limeGrey', a - .1, a + 1.1, 114.2, 115, .5, .9); }
    flue(w, [472.8, -533.2], .95, 126, 132.1);
    // the fence: a low white wall, black gates before the portal, pale posts at the drive to the garages
    const low = (p: P, q: P, g0: number, g1: number) => { const s = street(w, p, q, g0, g1); s.wall('white', 0, s.s.l, .75, 'limeFaint'); s.grille('iron', 0, s.s.l, .83, 1.25, .03); return s; };
    low([454.4, -536.1], [465.2, -523], 115.6, 115.3); const gate = street(w, [465.2, -523], [470.6, -521.8], 115.1, 114.7); for (const u of [.25, 2.75, 5.25]) gate.post('white', u, .5, 1.5); for (const a of [.5, 3]) gate.sheets('iron', a, a + 2, .1, 1.3);
    low([470.6, -521.8], [485.8, -522.2], 114.7, 114.1); low([485.8, -522.2], [493.6, -522.9], 114.1, 113.95); const g = street(w, [493.6, -522.9], [497.6, -523.2], 113.95, 113.85); g.grille('iron', .35, g.s.l - .35, .1, 1.5, .28); for (const u of [.18, g.s.l - .18]) g.post('limeCream', u, .36, 1.75);
    const side = street(w, [497.6, -523.2], [497.6, -539.4], 113.8, 110.9); side.wall('white', 0, side.s.l, 1.1);
  },
};
const RED2: Span = [117.85, 119], RED3: Span = [120.8, 122];
/** Red over a white ground floor, balconies in the corner beside a wing, a stair behind a tall light. */
const red: Block = {
  frame: 'limeGrey',
  stacks: [{ at: [549.5, -521.3], w: 1.7, d: .6, top: 126.5 }], lights: [[548.9, -533.1], [546.9, -530.4], [554.6, -528.4], [552.7, -525.8]],
  cuts: { 4: grid([[2.5, 4]], [[115.05, 116.15], RED2, RED3], PALE), 2: [[1.6, 3.9, 113.85, 116.1, 'door', { colour: 'doorGreen', glazed: true, ...PALE }], ...grid([[5.3, 6.9], [8.1, 9.4]], [[114.7, 116.1]], PALE), ...grid([[5.3, 6.9]], [[116.85, 119.05], [119.9, 122]], PALE), ...grid([[8.1, 9.4]], [RED2, RED3], PALE)], 3: [],
    5: [...grid([[1.2, 2.5], [5.8, 7.1], [9.4, 10.7], [12.8, 13.9]], [RED2, RED3], PALE), ...grid([[3.4, 4.3], [9.6, 10.6]], [[115, 116]], PALE)], 1: grid([[1.5, 2.8], [6, 7.2], [10.3, 11.5]], [[115, 116.1], RED2, RED3], PALE), 0: grid([[1.6, 2.9], [7, 8.2], [12.4, 13.7]], [RED2, RED3], PALE) },
  skin: (w) => {
    rollers(w, [1, .85, 1, .5]); coat(w, 'limeOld', 0, w.l, w.foot - .5, 116.65, .03); w.put('limeFaint', -.05, w.l + .05, 116.62, 116.8, 0, .09); if (w.detail < 2) coat(w, 'limeFaint', 0, w.l, 119.7, 119.85, .07); w.put('white', -.1, w.l + .1, 122.45, 122.75, 0, .5);
    for (const u of [0, w.l - .14]) w.put('limeFaint', u, u + .14, 116.7, 122.5, 0, .06);
    if (w.id === 2) { for (const y of [116.82, 119.88]) { w.put('limeSmoke', 4.6, w.l, y - .2, y, 0, 1.1); rail(w, 'ironWhite', 4.6, w.l - .1, y, 1.08, 1, .14); } coat(w, 'limeCoral', 4.4, w.l, 116.8, 122.45, .02); curtain(w, 1.5, 2.5, 117.2, 121.9, 2, 8, .05, 'white'); w.put('limeFaint', 1.25, 1.5, 116.7, 122.4, 0, .25); w.put('limeFaint', 2.5, 2.75, 116.7, 122.4, 0, .25); w.put('white', 1.3, 4.2, 116.3, 116.5, 0, 1.1); }
    if (w.id === 5 && w.detail < 2) for (let u = .3; u < w.l; u += 1.1) w.put('stoneBuff', u, u + 1.05, w.foot - .3, 113.9, .03, .07);
    if (w.id) return;
    const s = street(w, [544.4, -540.4], [536.9, -530.7], 112.1, 112.5); s.wall('rubbleWarm', 0, s.s.l, .85); s.hedge(.2, s.s.l, .6, 2.05, 1.5);
    const g = street(w, [536.9, -530.7], [534.9, -527.9], 112.5, 112.7); g.grille('ironWhite', .2, 1.65, .12, 1.45); g.grille('ironWhite', 1.7, g.s.l - .25, .12, 1.45); for (const u of [.1, g.s.l - .1]) g.post('limeCream', u, .3, 1.55);
    const h = street(w, [536.3, -526.6], [551, -516.7], 113.1, 113.5); h.hedge(0, h.s.l, 0, 3, 1);
    // the old high wall of the next plot, under ivy
    ruin(w, [548.2, -546.6], [544.5, -540.6], 111.3, [114.7, 114.4, 114.2], [[0, 3.6]], 'limeOld');
  },
};
const Y1: Span = [116.8, 117.95], Y2: Span = [119.9, 121.1], Y3: Span = [122.95, 124.1], Y4: Span = [126, 127.3], YELLOW = [Y1, Y2, Y3, Y4];
const DEEP = { colour: 'gateGreen' }, IRON = { frame: 'limeSmoke', w: .05 };
/** Yellow flats: corners of dressed stone, two balconies round one of them, the stair a strip of glass, green garages below. */
const yellow: Block = {
  frame: 'limeFaint', bare: true,
  stacks: [{ at: [481.1, -503.1], w: 1.5, d: .8, top: 132.9, finish: 'limeTan' }],
  cuts: { 7: [...grid([[3.1, 4.5], [5.9, 7.2]], [[114.3, 115.4], ...YELLOW], PALE), ...grid([[10.2, 11.6]], YELLOW, PALE), ...grid([[10.4, 11.5]], [[114.3, 115.4]], PALE)], 0: [...grid([[2.1, 3.5], [4.7, 6]], YELLOW, PALE), ...grid([[8.4, 9.8], [11.6, 13]], YELLOW, PALE), ...grid([[2.2, 3.4], [11.6, 13]], [[114.3, 115.4]], PALE)],
    4: [[2.1, 4.5, 113.5, 115.45, 'door', DEEP], [5, 7.4, 113.5, 115.45, 'door', DEEP], ...grid([[4.3, 6.2]], [[116.8, 117.85], [119.85, 120.95], [122.75, 123.9], [125.7, 127]], IRON, 'plain'), ...grid([[6.5, 7.3]], [[116.8, 117.85], [119.85, 120.95], [122.75, 123.9], [125.7, 127]], IRON)],
    6: [...grid([[1.6, 2.5], [3.7, 4.9]], YELLOW, PALE), [.5, 1.9, 113.45, 115.4, 'door', DEEP], [3.1, 5.3, 113.45, 115.4, 'door', DEEP]], 5: [], 1: [...grid([[1.4, 2.7], [5.2, 6.4], [8.6, 9.8]], YELLOW, PALE)], 2: [], 3: grid([[1.4, 2.6]], YELLOW, PALE) },
  skin: (w) => {
    rollers(w, [1, .6, 1, .3, 1, .8]); const eave = [128.1, 128.15, 127.95, 127.8, 127.6, 127.5, 127.55, 127.75][w.id]; w.put('limeFaint', -.1, w.l + .1, eave - .4, eave, 0, w.id === 0 || w.id === 7 ? .8 : .55); if (w.id !== 2 && w.id !== 5) w.put('limeTan', 0, w.l, 118.55, 118.67, 0, .05);
    if (w.detail < 2) for (const y of [115.9, 116.45, 118.05]) coat(w, 'limeTan', 0, w.l, y, y + .04, .02);
    const rustic = (a: number, b: number, y0 = w.foot - .5) => { coat(w, 'limeCream', a, b, y0, 127.5, .06); if (w.detail < 1) for (let y = y0 + .4; y < 127.5; y += .42) w.put('limeSmoke', a, b, y, y + .03, .06, .065); };
    const slabs = (a: number, b: number) => { for (const y of [121.9, 125]) { w.put('limeSmoke', a, b, y - .18, y, 0, 1.05); panel('limeFaint')(w, a, b, y, 1.05); } };
    if (w.id === 7) { rustic(0, .6, 118.67); rustic(8.55, 9.3, 118.67); slabs(8.6, w.l + 1.05); w.put('limeFaint', 8.6, 8.72, 123.05, 125, 0, 1); }
    if (w.id === 0) { rustic(7.35, 8.25); rustic(13.15, 14.9, 118.67); slabs(-1.05, 7.3); w.put('limeFaint', -.8, 8.3, 127.7, 128.15, .8, 1.15); }
    if (w.id === 4) { for (const [y0, y1] of [[117.9, 119.6], [119.75, 122.5], [122.65, 125.1], [125.2, 126.75]]) curtain(w, 2.1, 2.9, y0, y1, 1, Math.round((y1 - y0) / .55), .03, 'limeDark', 'glass'); if (w.detail < 2) for (const u of [3.3, 6.2]) w.put('limeDark', u, u + .03, 113.6, 115.4, .01, .03); }
    if (w.id) return;
    // the low wall round the corner, in steps along Rua Filipe Hodart
    const low = (p: P, q: P, g0: number, g1: number, h: number, rough = false) => { const s = street(w, p, q, g0, g1); s.wall(rough ? 'rubbleWarm' : 'limeGrey', 0, s.s.l, h, rough ? undefined : 'limeSmoke'); };
    low([485.3, -512.9], [481, -512.9], 114.2, 114.3, .95, true); low([481, -512.9], [476, -512.8], 114.3, 114.45, 1.05, true); low([476, -512.8], [470.5, -512.5], 114.45, 114.7, 1.05, true); low([470.5, -512.5], [466, -510.6], 114.7, 115.05, .95);
    low([466, -510.6], [463.8, -505.5], 115.05, 115.3, .8); low([463.8, -505.5], [463, -497.5], 115.3, 115.7, .8); low([463, -497.5], [463.8, -492.2], 115.7, 116.2, .8); low([463.8, -492.2], [466, -489.7], 116.2, 116.5, .8); low([466, -489.7], [474.3, -487.8], 116.5, 116.65, .7); low([474.3, -487.8], [480.4, -486.2], 116.65, 116.75, .8);
    // a narrow iron gate between two posts, then the wall of the next garden under pale screens
    const way = street(w, [480.4, -486.2], [481.8, -485.8], 116.75, 116.78); for (const u of [.1, way.s.l - .1]) way.post('limeGrey', u, .22, 1.2); way.grille('iron', .22, way.s.l - .22, .1, 1.05);
    const side = street(w, [482.3, -485.6], [486.5, -496.6], 116.78, 116.9); side.wall('limeGrey', 0, side.s.l, .95); for (let i = 0; i < 9; i++) side.sheets('limeCream', side.s.l * i / 9 + .02, side.s.l * (i + 1) / 9 - .02, .95, 1.8);
  },
};
/** The clinic: glass to the street and along the yard between white edges, a dark blank wall over the entrance. No lettering. */
const clinic: Block = {
  frame: 'limeSmoke', bare: true,
  cuts: { 4: [[3.7, 6.9, 113.25, 115.8, 'plain', { recess: 1.6 }]], 3: [[1, 4.4, 113.9, 115.7, 'plain'], [5.2, 9, 113.7, 115.7, 'plain'], [9.8, 13.6, 113.5, 115.7, 'plain'], [14.4, 19.4, 113.4, 115.7, 'plain']], 5: [], 0: [], 1: [], 2: [] },
  skin: (w) => {
    if (w.id === 3) { curtain(w, .6, w.l - .05, 116, 124.2, 15, 7, .06); w.put('white', 0, w.l, 124.2, 124.85, 0, .22); w.put('white', 0, w.l, 115.7, 116, 0, .22); w.put('white', 0, .6, 116, 124.2, 0, .22); }
    if (w.id === 4) { curtain(w, .2, 3.5, 116.05, 124.5, 4, 7, .06); w.put('white', 0, 3.5, 124.5, 125.5, 0, .2); w.put('white', 0, .2, 113, 124.5, 0, .2); w.put('white', 0, 3.5, 115.75, 116.05, 0, .2); glazed(w, 'limeSmoke', .25, 3.4, 113.3, 115.7, .03, 4);
      // beside it a strip of panes and a dark blank wall under a dark roof edge, each storey with its hood
      curtain(w, 3.55, 4.95, 116.35, 125.05, 1, 6, .03, 'limeDark', 'limeSteel'); w.put('timberDark', 4.95, 7.1, 116.1, 125.1, 0, .1); w.put('timberDark', 3.5, 7.1, 125.1, 125.5, 0, .7); w.put('timberDark', 6.95, 7.1, 116.1, 125.5, .1, .7); w.put('timberDark', 3.6, 7, 120.9, 121.1, .03, 1);
      w.put('timberDark', 3.5, 7.1, 115.95, 116.12, 0, 1.3); w.put('white', 7.1, w.l, 125.2, 125.5, 0, .15); }
    if (w.id) return;
    const s = street(w, [534.5, -526.2], [524.3, -517.2], 112.8, 113.25); s.wall('white', 0, 5.6, 1.9); s.wall('white', 9, s.s.l, 1.9); s.sheets('limeFaint', 5.7, 8.9, .1, 1.75);
    const a = street(w, [551, -513.4], [534.5, -526.2], 113.4, 112.8); a.wall('white', 0, a.s.l, 1.7); const b = street(w, [524.3, -517.2], [536.8, -503.3], 113.3, 114.3); b.wall('white', 0, b.s.l, 2.2); sheet(w, 'limeGrey', [[537.5, -521.5], [527.8, -513.5], [525.5, -516.6], [534.3, -524.6]], 113.32);
  },
};
const T1: Span = [117.9, 119.8], T2: Span = [120.8, 122.7], T3: Span = [123.65, 125.6], TIERS = [T1, T2, T3];
/** Flats in pale tile over an arcade of round posts: a red glass bay over the bend, windows in pairs under white panels, drums for balconies at both ends. */
const arcade: Block = {
  frame: 'doorMaroon', bare: true,
  stacks: [{ at: [666.5, -632.6], w: .8, d: 1.6, top: 130.1 }, { at: [673, -637], w: 1, d: 1.4, top: 129.7 }, { at: [667.4, -639.1], w: .7, d: .7, top: 130.5 }],
  cuts: { 1: [...grid([[.9, 1.95], [2.15, 3]], TIERS), ...[[.8, 3.2], [3.6, 5.1]].map(([a, b]): Cut => [a, b, 113.1, 116.7, 'plain', { recess: 2.4, walk: 'limeGrey' }])], 2: [...grid([[2.3, 3.1], [3.45, 4.3]], TIERS), ...[[.35, 1.8], [2.2, 4.9]].map(([a, b]): Cut => [a, b, 113.1, 116.7, 'plain', { recess: 2.4, walk: 'limeGrey' }])],
    0: [...grid([[1, 2.4]], TIERS, { glazed: true }, 'door'), [.5, 3.7, 113.2, 116.3, 'plain']], 3: [...grid([[1.2, 2.6]], TIERS, { glazed: true }, 'door'), [.5, 3.2, 113.2, 116.3, 'plain']], 4: grid([[.15, .95], [2.1, 2.85]], TIERS), 10: grid([[2.9, 3.6], [4.4, 5.1]], TIERS), 5: [], 6: [], 7: grid([[1.5, 2.9], [4.4, 5.8]], TIERS), 8: [], 9: [] },
  skin: (w, v) => {
    const TILE = 'slabHoney', beige = (a: number, b: number) => { coat(w, TILE, a, b, 116.85, 127.5, .03); w.put(TILE, a, b, 126.2, 127.5, -.22, 0); w.put('limeFaint', a, b, 127.42, 127.54, -.26, .05); };
    // white panels fill each column between the windows, red rails stand before them
    const columns = (cols: readonly Span[]) => { for (const [a, b] of cols) { for (const [y0, y1] of [[119.8, 120.35], [122.7, 123.2], [125.6, 127.1]]) w.put('limeFaint', a, b, y0, y1, .03, .05); if (w.detail < 2) for (const [y] of TIERS) { for (const h of [.25, .5]) w.put('wine', a - .12, b + .12, y + h, y + h + .05, .1, .14); for (const u of [a - .12, b + .07]) w.put('wine', u, u + .05, y + .2, y + .55, .03, .14); } } };
    const post = (u: number) => { const c = w.f.at(u - w.l / 2, 0, -.15); drum(w, 'brickRose', [c.x, c.z], .24, w.foot - .3, 116.86); };
    const bay = (a: number, b: number, n: number) => { w.put('limeCrimson', a, b, 117.5, 126.35, .03, .1); for (const [y0, y1] of [[117.7, 120.1], [120.75, 123.1], [123.8, 126.2]]) for (let i = 0; i < n; i++) { const c = a + (b - a) * i / n, e = (b - a) / n; glazed(w, 'wine', c + .08, c + e - .05, y0, y1, .12, 1); } };
    // balconies fill a corner cut out of the block: a drum beside the front, a straight parapet with a rail on to the next wall
    const balconies = (c: P, from: P, out: P, to: P, drumLast: boolean) => { const ring = [from, out, to].map((p) => [...p] as P), long = drumLast ? along(w, ring[0], ring[1]) : along(w, ring[1], ring[2]), front = drumLast ? along(w, ring[1], ring[2]) : along(w, ring[0], ring[1]);
      for (const y of [117.45, 120.4, 123.4, 126.55]) { drum(w, 'white', c, 1.15, y - .2, y + 1.05, [true, false]); drum(w, 'limeGrey', c, 1.03, y - .02, y + .02); drum(w, 'limeFaint', c, 1.04, y + 1.04, y + 1.05);
        sheet(w, 'limeGrey', [ring[2], ring[1], ring[0], ring[0]], y); w.kit.material = 'white'; w.kit.tri(...ring.map((p) => w.f.out.clone().set(p[0], y - .2, p[1])) as [V3, V3, V3], w.f.out.clone().set(0, -1, 0));
        for (const s of [long, front]) { s.put('white', 0, s.l, y - .2, y + .72, -.1, 0); rail(s, 'wine', 0, s.l, y + .72, .02, .32, .5); } } };
    rollers(w, [1, .9, .4, 1, 1, .2]);
    if (w.id === 1) { beige(0, w.l); columns([[.9, 1.95], [2.15, 3]]); bay(3.45, w.l, 2); for (const u of [.6, 3.4]) post(u); }
    if (w.id === 2) { beige(0, w.l); columns([[2.3, 3.1], [3.45, 4.3]]); bay(0, 1.6, 2); for (const u of [.02, 2, 5.1]) post(u); const k = v[3]; balconies([k[0] - .35, k[1] - 1.05], [k[0], k[1]], [675.6, -646], v[4], false); drum(w, 'brickRose', [675.45, -645.6], .24, w.foot - .3, 117.3); }
    if (w.id === 0) { coat(w, TILE, 0, w.l, 116.85, 126.3, .02); balconies([676.95, -630.6], v[0], [677.4, -628.2], v[1], true); drum(w, 'brickRose', [677, -628.7], .24, w.foot - .3, 117.3); }
    if (w.id === 3) coat(w, TILE, 0, w.l, 116.85, 126.3, .02);
    if (w.id === 4 || w.id === 10) { const a = w.id === 10 ? 2.55 : 0; beige(a, w.l); columns(w.id === 4 ? [[.15, .95], [2.1, 2.85]] : [[2.9, 3.6], [4.4, 5.1]]); }
    if (w.id >= 5 && w.id <= 8) w.put('limeCream', 0, w.id === 8 ? 1 : w.l, 126.2, 127.5, -.22, 0);
    // the low wing: a white parapet over a plain band, empty panes that run on under the flats
    if (w.id === 10) { w.put('white', 0, 2.5, 117.1, 119.05, -.2, .02); w.put('limeCrimson', -.1, 5.6, 116.2, 116.65, 0, .14); for (const [a, b, n] of [[.15, 1.6, 2], [1.95, 5.3, 4]] as const) glazed(w, 'limeGrey', a, b, 113.25, 116, .04, n); }
    if (w.id === 9) { w.put('white', 3.6, w.l, 117.1, 119.05, -.2, .02); const back = along(w, [673.3, -625], [663, -631.9]); back.put(TILE, 0, back.l, 117.2, 127.5, -.2, .03); back.put('limeFaint', 0, back.l, 127.42, 127.54, -.26, .05); }
  },
};
const plain: Block = { cuts: {}, bare: true, skin: () => {} };
const shed: Block = { cuts: {}, bare: true, skin: (w) => { w.put('limeDark', -.1, w.l + .1, 112.25, 112.48, 0, .2); } };
/** Garages of the yard between the two blocks: grey leaves, one left open on a dark room. */
const garages: Block = { bare: true, cuts: { 2: [[.8, 2.4, 111.5, 113.3, 'door', { colour: 'limeSmoke' }], [2.7, 5.2, 111.5, 113.3, 'dark', { recess: 1.5 }], [5.4, 7.5, 111.5, 113.3, 'door', { colour: 'limeSmoke' }], [7.7, 8.9, 111.5, 113.3, 'door', { colour: 'limeSmoke' }], [9.3, 11.4, 111.5, 113.3, 'door', { colour: 'limeSmoke' }]] }, skin: (w) => { w.put('limeDark', -.1, w.l + .1, 113.45, 113.68, 0, w.id === 2 ? .7 : .1); } };
/** The hut of earth and rubble: patches of its render are left, ivy comes over from the ruin. */
const hut: Block = { cuts: {}, skin: (w) => { const at = [[.5, 1.9, 113.4, 114.6], [3.1, 4.2, 112.6, 113.6], [5.2, 6.4, 113.7, 114.8]] as const; if (w.detail < 2) for (const [a, b, y0, y1] of at) if (b < w.l) w.put('limeTan', a, b, y0, y1, 0, .015); w.put('stoneDark', 0, w.l, w.foot - .4, w.foot + .45, 0, .05); } };
const tiled: Block = { cuts: {}, skin: () => {} };
/** A long ruin over the street behind its garden wall: ivy over the front, one empty window, tiles left over the far end. */
const long: Block = {
  cuts: {}, skin: (w, v) => { if (w.id) return; const on = (p: P, q: P, d: number): P => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) * d / l, p[1] + (q[1] - p[1]) * d / l]; };
    const s = ruin(w, on(v[2], v[3], 6.7), v[3], 114, [118.9, 119.3, 119.5, 119.4, 119.2, 119.3, 119, 118.6], [[0, 7.4], [12.6, 21.1]]); s.put('dark', 9.2, 10.4, 116.2, 117.9, -.02, .02); for (const u of [9, 10.4]) s.put('stoneOld', u, u + .2, 116.1, 118.1, 0, .05); s.put('stoneOld', 9, 10.6, 117.9, 118.1, 0, .05);
    ruin(w, v[3], v[0], 114, [118.2, 117.6, 118.4, 118], [[1, 6]]); ruin(w, v[0], on(v[1], v[0], 6.7), 114.3, [117.9, 118.2, 117.4, 118.4, 119, 119.3], [[5, 14]]);
    for (const d of [9.2, 18.9]) ruin(w, on(v[3], v[2], d), on(v[0], v[1], d), 114.6, [118, 117.3, 117.8], [[d / 4, d / 4 + 2.4]]);
    const end = along(w, on(v[1], v[0], 6.7), on(v[2], v[3], 6.7)); end.put('rubbleGrey', 0, end.l, 114.6, 117.4, -.3, 0);
    // the wall that holds the garden over Rua Filipe Hodart
    for (const [p, q, g0, g1] of [[[570.5, -577.7], [566, -571.8], 110.2, 110.4], [[566, -571.8], [561.6, -566], 110.4, 110.7], [[561.6, -566], [554.6, -558.2], 110.7, 111], [[554.6, -558.2], [548.2, -546.6], 111, 111.6]] as const) { const g = street(w, [...p], [...q], g0, g1); g.wall('limeWarm', 0, g.s.l, 4.35, 'limeSmoke'); if (w.detail < 2 && p[0] < 562) for (const [a, b, y] of [[.3, 1.9, 3.9], [1.9, 2.6, 4.2], [6.4, 9.2, 4.1]]) g.s.put('hedge', a, b, g.g(a) + y, g.g(a) + 4.6, -.5, .1); } },
};
const stubs: Block = { cuts: {}, skin: (w, v) => { if (w.id) return; ruin(w, v[2], v[3], 114.6, [116.3, 117, 117.1, 116.6, 116.2, 115.9], [[0, 3], [13, 22]]); ruin(w, v[3], v[0], 115, [116.5, 116.9, 116.6], [[3, 7]]); ruin(w, v[0], v[1], 115, [117.3, 117.1, 116.6, 116.4, 116.3, 116.1], [[6, 20]]); ruin(w, v[1], v[2], 114.5, [116, 116.3, 116.1]); } };
const scrub: Block = { cuts: {}, skin: (w, v) => { ruin(w, v[w.id], v[(w.id + 1) % v.length], 93.4, w.l > 5 ? [96.6, 96.9, 96.3, 96.5] : [96.5], w.id % 3 ? [[0, w.l]] : []); } };
export const BLOCKS610: Record<number, Block> = { 1844490144: arms, 1310243352: bend, 1228848498: red, 42520042: yellow, 1413219171: clinic, 1777984801: arcade, 1092992572: garages, 728185012: shed, 838667052: hut, 243086419: tiled, 571758710: plain, 332989752: plain, 1395804361: long, 1954754321: stubs, 1992527311: scrub };
export const { relief: hodart610Relief, front: hodart610Front } = faces(BLOCKS610);
