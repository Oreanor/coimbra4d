import type { P } from './city.ts';
import { along, coat, faces, glazed, plate, rail, steps, type Block, type Cut, type Wall } from './santana605Fronts.ts';
import { street } from './sousa608Fronts.ts';

// Bairro Silva Rosas and Azinhaga da Quinta do Narigão, 2026 (ticket 620): openings and relief of the volumes in scripts/town/rosas620.mjs.
// Street View of 2020-2026 from twelve places, +-0.2 m along the street. Dossier: dossiers/today/bairro-silva-rosas/620
type Span = readonly [number, number];
const grid = (cols: readonly Span[], rows: readonly Span[], more?: Cut[5], pane: Cut[4] = 'casement'): Cut[] => cols.flatMap(([a, b]) => rows.map(([y0, y1]): Cut => [a, b, y0, y1, pane, more]));
const STONE = { frame: 'limeCream', w: .2 }, GREY = { frame: 'limeGrey', w: .13 };
/** A slab with iron on it. */
const balcony = (w: Wall, a: number, b: number, y: number, d: number, finish: string, iron: string, h = .95) => { w.put(finish, a, b, y - .2, y, 0, d); rail(w, iron, a + .03, b - .03, y, d - .04, h); };
/** The sash round its opening in the colour of its own house, and the bar under the top light. */
const sash = (w: Wall, finish: string, a: number, b: number, y0: number, y1: number, bar = true) => { if (w.detail > 1) return; for (const u of [a, b - .07]) w.put(finish, u, u + .07, y0, y1, -.1, .01); for (const y of [y0, y1 - .07, ...(bar ? [y0 + (y1 - y0) * .68] : [])]) w.put(finish, a, b, y, y + .07, -.1, .01); };
/** A plain light over a door, in a white frame, and the two leaves under it. */
const light = (w: Wall, c: number) => { w.put('white', c - .47, c + .47, 108.62, 109.2, -.2, -.08); w.put('glass', c - .4, c + .4, 108.7, 109.12, -.08, -.07); if (w.detail > 1) return; w.put('iron', c - .012, c + .012, 106.4, 108.62, -.2, -.07); if (!w.detail) for (const u of [-.33, .1]) w.put('iron', c + u, c + u + .23, 107.35, 108.35, -.2, -.085); };
/** A row of houses of one storey: each has its colour, its foot and its sashes, a white strip stands between them. */
type Unit = { a: number; b: number; wall: string; foot: string; sash: string; leaf: string; wins: readonly number[]; door: number; glazed?: boolean };
const LOW: Span = [107.7, 109.2], HEAD = 109.2, SILL = 106.4;
const unitCuts = (units: readonly Unit[]): Cut[] => units.flatMap((v): Cut[] => [...v.wins.map((c): Cut => [c - .47, c + .47, ...LOW, 'casement', { transom: true, grid: [4, 3], frame: 'limeCream', w: .2 }]), [v.door - .47, v.door + .47, SILL, HEAD, 'door', { colour: v.leaf, blind: true, ...STONE }]]);
const unitSkin = (w: Wall, units: readonly Unit[]) => { for (const v of units) { coat(w, v.wall, v.a, v.b, 107, 109.75, .02); coat(w, v.foot, v.a, v.b, w.foot - .4, 107, .05); for (const c of v.wins) { sash(w, v.sash, c - .47, c + .47, ...LOW); if (w.detail < 2) { w.put(v.foot === 'limeDark' ? 'limeSmoke' : 'limeGrey', c - .5, c + .5, 105.98, 106.52, .05, .07); w.put('dark', c - .38, c + .38, 106.06, 106.44, .07, .08); if (!w.detail) for (let u = c - .3; u < c + .35; u += .12) w.put('iron', u, u + .02, 106.06, 106.44, .08, .1); } }
    light(w, v.door); w.put('limeCream', v.door - .75, v.door + .75, w.foot - .3, SILL, 0, .28); w.put('limeSmoke', v.door - .75, v.door + .75, w.foot - .3, SILL - .28, .28, .6); }
  for (const u of units.slice(1).map((v) => v.a)) w.put('white', u - .22, u + .22, w.foot - .4, 109.75, 0, .07); };
const cornice = (w: Wall, a = 0, b = w.l, y = 109.75, h = .3) => { w.put('white', a, b, y, y + h * .6, 0, .1); w.put('white', a - .02, b + .02, y + h * .6, y + h, 0, .2); };

const WEST: readonly Unit[] = [
  { a: 0, b: 8.2, wall: 'limePrimrose', foot: 'white', sash: 'white', leaf: 'sheetTar', wins: [2.5, 6.55], door: 4.6 },
  { a: 8.2, b: 16.3, wall: 'limePrimrose', foot: 'limeOld', sash: 'white', leaf: 'doorRed', wins: [9.8, 13.7], door: 11.7 },
  { a: 16.3, b: 23.9, wall: 'limeBlush', foot: 'limeBlush', sash: 'doorGreen', leaf: 'plasterDark', wins: [18.3, 22.3], door: 20.4 },
  { a: 23.9, b: 31.95, wall: 'limePrimrose', foot: 'limeDark', sash: 'plasterDark', leaf: 'sheetTar', wins: [25.35, 30.25], door: 27.6 },
  { a: 31.95, b: 44.3, wall: 'limeSalmon', foot: 'limeOld', sash: 'doorRed', leaf: 'door', wins: [33.4, 35.6, 39.15, 41.3, 43.2], door: 37.3 }];
/** The long row on the west side: five colours, one cornice. */
const row: Block = {
  frame: 'white', lights: [[881.2, 22, .35], [879.9, 24.8, .35]],
  stacks: [{ at: [882, 14.4], w: 1.3, d: .7, top: 112.6, finish: 'limeSmoke' }, { at: [878.4, 27.4], w: 1.2, d: .8, top: 113 }, { at: [872.8, 42], w: 1.3, d: .8, top: 112.4, finish: 'limeSmoke' }],
  cuts: { 0: unitCuts(WEST), 1: grid([[1.7, 2.6], [4.2, 5.1], [6.7, 7.6]], [LOW], { transom: true, grid: [4, 3], ...STONE }), 15: [],
    2: grid([[3, 3.9], [8, 8.9]], [LOW], GREY), 3: [], 4: [], 5: grid([[2.9, 3.9]], [LOW], GREY), 6: grid([[3.1, 4.1]], [LOW], GREY), 7: [], 8: [[1.1, 2, 106.2, 109, 'door', { colour: 'timberDark', fanlight: true, ...GREY }], ...grid([[4, 5]], [LOW], GREY)], 9: [], 10: [], 11: [], 12: grid([[3.1, 4.1]], [LOW], GREY), 13: [], 14: [] },
  skin: (w) => {
    if (w.id === 0) { unitSkin(w, WEST); cornice(w); w.put('white', 0, .3, w.foot - .4, 109.75, 0, .07); w.put('white', w.l - .4, w.l, w.foot - .4, 109.75, 0, .07);
      w.put('timberDark', 31.9, 32.02, 105.7, 110, .08, .2); w.put('limeCream', 8.45, 8.55, 105.7, 109.9, .07, .17);
      // the red box of a roof light over the fourth house
      w.put('sheetRust', 25.8, 30.6, 110.9, 111.75, -2.9, -1.5); if (w.detail < 2) w.put('glass', 26.1, 30.3, 111.1, 111.6, -1.5, -1.46);
      const s = street(w, [876.1, 53.2], [876.7, 51.85], 105.45, 105.45); s.sheets('iron', .05, s.s.l - .05, .05, 1); s.grille('iron', .05, s.s.l - .05, 1, 1.9, .03); }
    if (w.id === 1) { coat(w, 'limeSalmon', 0, w.l, 107, 109.75, .02); coat(w, 'limeOld', 0, w.l, w.foot - .4, 107, .05); cornice(w, -.1, w.l + .1); for (const u of [0, w.l - .4]) w.put('white', u, u + .4, w.foot - .4, 109.75, 0, .07); for (const [a, b] of [[1.7, 2.6], [4.2, 5.1], [6.7, 7.6]] as const) sash(w, 'doorRed', a, b, ...LOW); if (w.detail < 2) for (const c of [4.6, 7.2]) w.put('dark', c - .35, c + .35, 106.2, 106.5, .05, .07);
      // the gate and the garden wall on the lane
      const s = street(w, [884.7, 7.3], [878.5, 6.1], 104.91, 104.41); s.post('limeGrey', .35, .4, 2); s.sheets('rubbleDark', .6, 1.9, .1, 2.3); s.post('limeGrey', 2.1, .4, 2); s.wall('limeAsh', 2.3, s.s.l, 2.15); if (w.detail < 2) s.s.put('hedge', 2.4, s.s.l - 1.5, s.g(4) + .5, s.g(4) + 2.4, 0, .35); }
    if (w.id === 15) coat(w, 'limeOld', 0, w.l, w.foot - .4, 110, .02);
  },
};
const EAST: readonly Unit[] = [
  { a: 0, b: 8, wall: 'ochre', foot: 'limeSand', sash: 'doorMaroon', leaf: 'doorCrimson', wins: [1.4, 5.35], door: 3.25 },
  { a: 8, b: 16, wall: 'ochre', foot: 'limeSand', sash: 'doorMaroon', leaf: 'doorCrimson', wins: [9.55, 13.9], door: 11.8 }];
/** Two houses of ochre with crimson doors. */
const ochre: Block = {
  frame: 'white', lights: [[901.8, 38.3, .9]],
  cuts: { 0: unitCuts(EAST), 1: [], 2: [], 3: [], 4: grid([[1.4, 2.4], [4, 4.9]], [LOW], GREY), 5: [[1.2, 2.1, 106.1, 108.8, 'door', { colour: 'doorMaroon', fanlight: true, ...GREY }], ...grid([[4, 5]], [LOW], GREY)], 6: [], 7: [] },
  skin: (w) => { if (w.id) return; unitSkin(w, EAST); cornice(w); for (const u of [0, w.l - .45]) w.put('white', u, u + .45, w.foot - .4, 109.75, 0, .07); w.put('limeHoney', 7.72, 7.8, 105.7, 109.9, .08, .16); w.put('limeHoney', .5, .58, 105.7, 109.9, .03, .12); },
};
/** White, two storeys, green iron on two balconies. */
const green: Block = {
  frame: 'white',
  cuts: { 0: [...grid([[1.25, 2.2], [5.65, 6.6]], [[107.67, 109.25]], { transom: true, grid: [4, 3], ...STONE }), [3.58, 4.48, 106.25, 109.25, 'door', { colour: 'gateGreen', blind: true, ...STONE }],
    ...grid([[1.25, 2.2], [5.65, 6.6]], [[109.95, 112.05]], { colour: 'white', glazed: true, rollerDrop: .55, rollerFinish: 'limeFaint', ...STONE }, 'door')], 1: [[8.2, 8.5, 107.6, 108.5, 'dark', GREY]], 2: grid([[1.6, 2.6], [5.6, 6.6]], [[107.6, 109], [110.9, 112.2]], GREY), 3: [] },
  skin: (w) => {
    if (w.id) return; for (const c of [1.72, 6.12]) { sash(w, 'gateGreen', c - .47, c + .47, 107.67, 109.25); balcony(w, c - .98, c + .98, 109.93, .55, 'white', 'gateGreen'); w.put('white', c - .8, c + .8, 109.58, 109.74, 0, .4); if (w.detail < 2) { w.put('dark', c - .4, c + .4, 106, 106.5, 0, .03); if (!w.detail) for (let u = c - .35; u < c + .4; u += .12) w.put('iron', u, u + .02, 106, 106.5, .03, .05); } }
    w.put('limeDove', 3.62, 4.44, 108.1, 109.2, -.2, -.07); w.put('limeCream', 3.3, 4.75, w.foot - .3, 106.25, 0, .28); w.put('limeSmoke', 3.3, 4.75, w.foot - .3, 106, .28, .6); w.put('white', -.02, w.l + .02, 113.65, 113.85, 0, .14); w.put('white', -.05, w.l + .05, 113.85, 114, 0, .3); w.put('limeFaint', .05, .15, 105.8, 113.7, 0, .1);
    const s = street(w, [885.2, 55.5], [885.1, 57.15], 105.85, 105.85); s.sheets('gateGreen', .05, .75, .05, .75); s.grille('gateGreen', .05, .75, .75, 1.75, .03); s.post('white', .9, .16, 1.6); s.sheets('iron', 1, s.s.l - .05, .05, .55); s.grille('iron', 1, s.s.l - .05, .55, 1.25, .03);
  },
};
const ROWS = [[110.2, 111.75], [113.25, 114.8], [116.3, 117.8]] as const, LINEN = { rollerDrop: .96, rollerFinish: 'limeTan', grid: [3, 1] as const, ...GREY };
/** Coursed blocks on a coat of stone. */
const courses = (w: Wall, a: number, b: number, y0: number, y1: number, d = .05) => { if (w.detail > 1) return; for (let y = y0 + .75; y < y1; y += w.detail ? 1.5 : .75) w.put('limeRose', a, b, y, y + .03, d, d + .01); };
/** Flats on the corner: white walls, pink piers of blocks, yellow balconies cut into the corner between them, garages below. */
const corner: Block = {
  frame: 'door', stacks: [{ at: [890.6, 59.9], w: 1.2, d: .8, top: 121.3 }],
  cuts: { 0: [...grid([[2.1, 3.6], [5.25, 7.25], [8.9, 10.4]], ROWS, LINEN), ...([[1.5, 4.1], [5.1, 7.7], [8.7, 11.2]] as const).map(([a, b]): Cut => [a, b, 105.8, 108.15, 'door', { colour: 'doorRed', blind: true }])],
    1: [...grid([[.55, 4.75]], [[109.45, 112.1], [112.45, 115.15], [115.5, 118.3]], { recess: 1.25, colour: 'limeButter', frame: 'white', w: .01 }, 'dark'), [2.9, 4.6, 106.1, 108.5, 'dark', { recess: 1.1 }]],
    2: [...grid([[6, 7.3], [8.9, 10.2], [11.7, 12.9]], ROWS, LINEN)], 3: grid([[2, 3]], ROWS, GREY), 4: [], 5: [], 6: [], 7: [...grid([[5.6, 6]], [[110.2, 111.6], [113.3, 114.7], [116.3, 117.7]], undefined, 'dark'), ...grid([[2.4, 3.6]], ROWS, GREY)] },
  skin: (w) => {
    const out = w.id === 0 || w.id === 1 || w.id === 2 || w.id === 7; if (!out) { w.put('white', 0, w.l, 118.55, 119, 0, .25); return; } w.put('white', -.15, w.l + .15, 118.5, 118.95, 0, .4);
    if (w.id !== 2) { coat(w, 'limeButter', 0, w.l, w.foot - .4, 109, .03); w.put('white', -.12, w.l + .12, 109.02, 109.3, 0, .22); }
    if (w.id === 0) { coat(w, 'limeBlush', 11.5, w.l, 109.3, 118.5, .05); courses(w, 11.5, w.l, 109.3, 118.5); for (const [a, b] of [[4.1, 5.1], [7.7, 8.7]]) w.put('limeFaint', a, b, 105.5, 108.35, 0, .06); w.put('limeFaint', 1.35, 11.35, 108.15, 108.35, 0, .07);
      if (w.detail < 2) for (const [a, b] of [[1.5, 4.1], [5.1, 7.7], [8.7, 11.2]]) for (let i = 0; i < 4; i++) { const u = a + (b - a) * i / 4, v = a + (b - a) * (i + 1) / 4; w.put('door', v - .02, v + .02, 105.8, 108.15, -.1, -.02); w.put('dark', u + .12, v - .12, 107.6, 108, -.1, -.05); if (!w.detail) for (const y of [106, 106.55, 107.1]) w.put('doorMaroon', u + .1, v - .1, y, y + .4, -.1, -.06); } }
    if (w.id === 1) { for (const [a, b] of [[0, .5], [4.8, w.l]] as const) { coat(w, 'limeBlush', a, b, 109.3, 118.5, .07); courses(w, a, b, 109.3, 118.5, .07); }
      const back: Wall = { ...w, put: (f, a, b, c, d, e, g) => w.put(f, a, b, c, d, e - 1.22, g - 1.22) };
      for (const y of [109.45, 112.45, 115.5]) { back.put('limeButter', .55, 4.75, y, y + 2.65, 0, .03); for (const [a, b] of [[1, 1.95], [2.75, 3.95]] as const) { glazed(back, 'door', a, b, y + .75, y + 2.15, .04, 2); back.put('limeTan', a + .05, b - .05, y + (y < 110 && a > 2 ? 1.75 : .8), y + 2.12, .05, .09); if (w.detail < 2) { back.put('limeGrey', a - .1, b + .1, y + 2.15, y + 2.27, 0, .08); back.put('limeGrey', a - .1, b + .1, y + .62, y + .75, 0, .1); } } }
      for (const y of [112.1, 115.15]) { w.put('white', .45, 4.85, y, y + .75, -.1, .25); rail(w, 'iron', .5, 4.8, y + .78, .16, .5); }
      // openwork of cast blocks, the porch beside it
      w.put('limeDark', .1, 2.3, 106.3, 108.55, .03, .05); if (w.detail < 2) { const n = w.detail ? 4 : 7; w.kit.material = 'limeFaded'; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const u = .1 + 2.2 * i / n, v = 106.3 + 2.25 * j / n, p = (a: number, b: number) => w.f.at(a - w.l / 2, b, .09); w.kit.beam(p(u, v), p(u + 2.2 / n, v + 2.25 / n), .07, .07, w.f.out); w.kit.beam(p(u, v + 2.25 / n), p(u + 2.2 / n, v), .07, .07, w.f.out); } }
      const porch: Wall = { ...w, put: (f, a, b, c, d, e, g) => w.put(f, a, b, c, d, e - 1.07, g - 1.07) }; glazed(porch, 'limeHoney', 3.1, 4.4, 106.15, 108.2, .04, 4); w.put('limeWarm', 2.6, 4.8, w.foot - .3, 106.1, 0, 1);
      const s = street(w, [880.1, 70.3], [879.3, 72.9], 106.37, 106.41); s.wall('limeButter', 0, s.s.l, 1.1, 'limeSmoke'); const g = street(w, [879.3, 72.9], [878.9, 74.2], 106.41, 106.45); g.post('limeFaint', .1, .3, 1.3); g.grille('iron', .25, g.s.l - .15, .1, 1.35, .25);
      for (const [p, q, a, b] of [[[878.9, 74.2], [879.1, 76.2], 106.45, 106.61], [[879.1, 76.2], [880.3, 77.7], 106.61, 106.92], [[880.3, 77.7], [882.3, 78.3], 106.92, 107.29], [[882.3, 78.3], [885, 77.9], 107.29, 107.61], [[885, 77.9], [893, 74.4], 107.61, 108.54], [[893, 74.4], [900.6, 70.9], 108.54, 109.87]] as [P, P, number, number][]) street(w, p, q, a, b).wall('white', 0, Math.hypot(q[0] - p[0], q[1] - p[1]), 1.15, 'limeSmoke'); }
    if (w.id === 2) { coat(w, 'limeBlush', 0, 3.9, w.foot - .4, 118.5, .07); courses(w, 0, 3.9, 109.3, 118.5, .07); coat(w, 'limeBlush', 3.9, w.l, w.foot - .4, 112.25, .03); courses(w, 3.9, w.l, 109.3, 112.2, .03); for (const u of [4.2, 5.3, 7.9, 10.9, 13.3, 14.5]) w.put('limeBlush', u, u + .4, 108.6, 112.25, 0, .14); }
    if (w.id === 7) w.put('limeFaint', .1, .2, 105.9, 118.6, 0, .1);
  },
};
/** A deck for cars behind a yellow wall with rails between piers; a shed roof and a store under it. */
const deck: Block = {
  frame: 'limeGrey', cuts: { 0: [], 1: [], 2: [], 3: [], 4: [[7.4, 10.4, 103.3, 106, 'dark']], 5: [] },
  skin: (w) => {
    if (w.id === 3) { w.put('sheetGrey', .2, w.l - .2, 107.37, 107.45, -4, -.1); w.put('sheetRust', .1, w.l - .1, 107.3, 107.55, -4.15, -4); } if (w.id === 4 || w.id === 5 || w.id === 3) { w.put('limeSmoke', 0, w.l, 107.35, 107.5, -.15, 0); rail(w, 'sheetGrey', .1, w.l - .1, 107.5, -.05, .9, .5); }
    if (w.id) return; const s = street(w, [869.5, 69.8], [876.1, 53.2], 105.75, 105.6), L = s.s.l, Y = 'limePrimrose'; coat(w, 'limeSmoke', 0, w.l, w.foot - .4, 107.3, .02);
    for (const [a, b] of [[.1, 8.6], [9, 11], [15, L - .3]]) { s.s.put('limeDark', a, b, 104.9, 106.75, -.3, .02); s.s.put(Y, a, b, 106.75, 107.75, -.28, 0); for (const y of [108.05, 108.35, 108.65]) s.s.put('sheetGrey', a, b, y, y + .04, -.17, -.12); if (w.detail < 2) for (let u = a + .9; u < b; u += 1.1) s.s.put('sheetGrey', u, u + .04, 107.75, 108.68, -.17, -.12); }
    for (const u of [.2, 8.8, 11.2, 14.75, L - .15]) { s.s.put(Y, u - .24, u + .24, 104.9, 109, -.38, .08); s.s.put(Y, u - .28, u + .28, 109, 109.08, -.42, .12); }
    s.grille('doorMaroon', 11.5, 14.5, .55, 2.75, .05); s.s.put('doorMaroon', 11.5, 14.5, 107.2, 107.27, -.18, -.1); s.s.put('limeSmoke', 11.4, 14.6, 104.9, 106.1, -1.2, .1); steps(s.s, 'limeSmoke', 11.4, 11.41, 105.6, 106.1, .1, .5);
  },
};
/** A shell between two scrolls over a window. */
const SHELL = [[.78, 0], [.8, .1], [.6, .17], [.34, .24], [.2, .36], [.1, .44], [0, .46]] as const;
const shell = (w: Wall, a: number, b: number, y0: number, y1: number, sill = true) => { const c = (a + b) / 2, h = (b - a) / 2; w.put('limeCream', a - .24, b + .24, y1 + .14, y1 + .26, 0, .14); if (w.detail < 2) plate(w, 'limeCream', c, y1 + .26, .1, SHELL, (h + .24) / .8); if (!sill) return; w.put('limeCream', a - .26, b + .26, y0 - .16, y0, 0, .14); if (w.detail < 2) for (const u of [a - .2, b]) w.put('limeCream', u, u + .2, y0 - .32, y0 - .16, 0, .11); };
const LOW2: Span = [103.65, 105.85], UP2: Span = [108.1, 110.3], TALL = { frame: 'limeCream', w: .18, lowTransom: true };
/** The dormer of a row: cheeks and a small gable of its own, `v` the eaves of it. */
const dormer = (w: Wall, c: number, y: number, d: number, deep: number, wall: string) => { const at = (u: number, v: number, z: number) => w.f.at(u - w.l / 2, v, z), up = w.f.out.clone().set(0, 1, 0); w.put(wall, c - .62, c + .62, y, y + 1.35, d - deep, d); const face: Wall = { ...w, put: (f, a, b, e, g, m, n) => w.put(f, a, b, e, g, m + d, n + d) }; glazed(face, 'white', c - .36, c + .36, y + .25, y + 1.2, .03, 2);
  w.kit.material = wall; w.kit.tri(at(c - .62, y + 1.35, d), at(c + .62, y + 1.35, d), at(c, y + 1.75, d), w.f.out); w.kit.material = 'tile'; w.kit.quad(at(c - .8, y + 1.3, d + .15), at(c, y + 1.82, d + .15), at(c, y + 1.82, d - deep - .8), at(c - .8, y + 1.3, d - deep), up); w.kit.quad(at(c, y + 1.82, d + .15), at(c + .8, y + 1.3, d + .15), at(c + .8, y + 1.3, d - deep), at(c, y + 1.82, d - deep - .8), up); };
/** The pink end of the row: shells over its windows, an iron balcony over the door, a steel bay window at the back. */
const shells: Block = {
  frame: 'white', lights: [[869.3, -6, .35], [870.4, -9, .35]], stacks: [{ at: [867.4, -9.8], w: 1.1, d: .7, top: 116.3, finish: 'limeTerra' }],
  cuts: { 0: [...grid([[.95, 2.05], [6.65, 7.75]], [LOW2, UP2], TALL), [3.75, 4.95, 102.1, 105.85, 'door', { colour: 'plasterDark', fanlight: true, frame: 'limeCream', w: .22 }], [3.8, 4.9, 107.45, 110.3, 'door', { colour: 'white', glazed: true, frame: 'limeCream', w: .18 }]],
    1: grid([[2.4, 3.55], [7.5, 8.7]], [LOW2, UP2], TALL), 2: [...grid([[1.15, 2.1], [7.6, 8.5]], [[108.2, 110]], { lowTransom: true, frame: 'limeCream', w: .18 }), ...grid([[3.4, 4.8]], [[103.9, 105.2]], GREY)], 3: [] },
  skin: (w) => {
    if (w.id === 3) return; const back = w.id === 2; if (back) coat(w, 'limeAsh', 0, w.l, w.foot - .4, 111.7, .02); else { coat(w, 'limeOld', 0, w.l, w.foot - .4, 103.1, .05); w.put('limeCream', 0, w.l, 106.9, 107.15, 0, .09); }
    for (const [a, b, y0, y1, pane] of w.cuts) if (!back) shell(w, a, b, y0, y1, pane !== 'door');
    if (w.id === 0) { w.put('white', w.l - .75, w.l, w.foot - .4, 111.5, 0, .1); w.put('limeCream', w.l - .85, w.l + .1, 111.1, 111.5, 0, .16); w.put('limeCream', -.02, w.l + .2, 111.5, 111.75, 0, .14); w.put('limeCream', -.02, w.l + .25, 111.75, 112, 0, .3); balcony(w, 3, 5.7, 107.4, .75, 'limeCream', 'iron', .95); for (const u of [3.35, 5.05]) w.put('limeCream', u, u + .28, 106.85, 107.2, 0, .5); w.put('limeCream', 3.4, 5.3, 101.6, 102.1, 0, .32); w.put('timberDark', .02, .14, 102, 111.6, .1, .22); dormer(w, 4.35, 112.55, -1.2, 2, 'white'); }
    if (w.id === 1) { w.put('white', 0, .75, w.foot - .4, 111.5, 0, .1); w.put('white', w.l - .5, w.l, w.foot - .4, 111.4, 0, .1); w.put('limeCream', -.1, .85, 111.1, 111.5, 0, .16); const a = 5.3, b = 6.4; w.put('glass', a, b, 111.45, 113.15, 0, .03); if (w.detail < 2) { glazed(w, 'white', a, b, 111.45, 113.15, .03, 2); for (const u of [a - .18, b]) w.put('limeCream', u, u + .18, 111.45, 113.3, 0, .05); w.put('limeCream', a, b, 113.15, 113.3, 0, .05); shell(w, a, b, 111.45, 113.15); }
      w.kit.material = 'limeCream'; const p = (u: number, v: number) => w.f.at(u - w.l / 2, v, .1), m = w.l * .53; w.kit.beam(p(-.1, 111.95), p(m, 114.85), .26, .22, w.f.out); w.kit.beam(p(m, 114.85), p(w.l + .1, 111.3), .26, .22, w.f.out); }
    if (back) { w.put('limeCream', -.05, w.l, 111.2, 111.4, 0, .2); w.put('sheetGrey', 3, 6.9, 107.3, 107.5, 0, 1.25); w.put('sheetGrey', 3, 6.9, 110.6, 110.8, 0, 1.25); w.put('glass', 3.08, 6.82, 107.5, 110.6, 0, 1.18); if (w.detail < 2) { for (const u of [3, 4.25, 5.5, 6.8]) w.put('sheetGrey', u, u + .1, 107.5, 110.6, 1.12, 1.25); for (const u of [3, 6.8]) for (const d of [0, .6]) w.put('sheetGrey', u, u + .1, 107.5, 110.6, d, d + .1); w.put('sheetGrey', 3, 6.9, 108.5, 108.6, 1.1, 1.25); w.put('limeFaint', 3.15, 5.4, 109.6, 110.5, .9, 1.19); } dormer(w, 5, 112.2, -1.1, 2, 'limeBlush'); w.put('limeFaint', .1, .2, 104, 111.3, 0, .1); }
  },
};
const BAYS = [[1, 4.75], [5.75, 9.45], [10.45, 14.15], [15.15, 19.2]] as const, LEVELS = [[106.2, 107.75], [109, 110.55], [111.8, 113.4]] as const, OLIVE = 'oliveGrey';
const RIBBON = { grid: [4, 1] as const, rollerDrop: .35, rollerFinish: 'limeFaint' };
/** Brick flats: ribs up the front with slabs and ribbons of glass between them, the ground floor behind a walk, galleries at the back. */
const flats: Block = {
  frame: 'ironPale',
  stacks: ([[865.6, 6.4], [863.9, 11.1], [862.4, 15.6], [860.9, 20.4]] as P[]).map((at, i) => ({ at, w: .9, d: 3, top: [121.2, 120.1, 120.1, 120.2][i], finish: 'brickOrange' })),
  cuts: { 0: [...BAYS.flatMap(([a, b]) => LEVELS.map(([y0, y1]): Cut => [a, b, y0, y1, 'casement', RIBBON])), [1, 19.2, 101.95, 104.85, 'inner', { recess: 2.4, colour: 'brickOrange', walk: 'limeSmoke' }]], 1: [],
    2: [[1, 4.3], [5.2, 8.6], [9.5, 12.9]].flatMap(([a, b]) => [106.1, 108.9, 111.7].map((y): Cut => [a, b, y - .75, y + 1.6, 'dark', { recess: 1.5 }])), 3: [], 4: [[3.9, 4.55, 111.4, 112.9, 'dark'], [3.9, 4.55, 113.6, 115.3, 'dark'], [3.9, 4.55, 116, 117.7, 'dark']],
    5: [[6.6, 8.2, 104.2, 106, 'dark'], ...([107.6, 110.4, 113.2] as const).map((y): Cut => [6.6, 8.2, y, y + 1.4, 'casement', { frame: 'ironPale', w: .01 }]), ...LEVELS.map(([y0, y1]): Cut => [15.6, 17.3, y0, y1, 'casement', { grid: [2, 1] }])] },
  skin: (w) => {
    if (w.id === 0) { for (const [a, b] of BAYS) { coat(w, OLIVE, a - .05, b + .05, 104.85, 116, .03); if (w.detail < 2) for (const [y] of LEVELS) w.put('limeGrey', a, b, y - .08, y, 0, .09); }
      for (const [a, b] of [[0, 1], [4.75, 5.75], [9.45, 10.45], [14.15, 15.15], [19.2, w.l]] as const) { const m = (a + b) / 2; w.put('brickOrange', a, a + .28, w.foot - .4, 116.35, 0, .75); w.put('brickOrange', b - .28, b, w.foot - .4, 116.35, 0, .75); w.put(OLIVE, a + .28, b - .28, w.foot - .4, 116.2, 0, .55); w.put('limeFaint', m - .06, m + .06, 102, 115.9, .55, .67); }
      const back: Wall = { ...w, put: (f, a, b, c, d, e, g) => w.put(f, a, b, c, d, e - 2.36, g - 2.36) };
      glazed(back, 'limeFaint', 1.4, 4.4, 103.35, 104.5, .03, 3); back.put('limeTan', 1.45, 4.35, 103.9, 104.45, .04, .08); back.put('dark', 6.4, 9, 102.7, 104.8, 0, .02); glazed(back, 'sheetGrey', 7, 8.6, 102.75, 104.6, .03, 2); steps(back, 'limeSmoke', 6.3, 6.31, 101.95, 102.7, .02, .9); for (let i = 0; i < 4; i++) back.put('limeSmoke', 6.3, 9.1, 101.9, 102.7 - i * .18, .9 + i * .3, 1.2 + i * .3); back.put('limeSmoke', 6.3, 9.1, 101.9, 102.7, .02, .9);
      back.put('limeFaint', 15.3, 19, 102, 103.9, 0, .05); if (w.detail < 2) for (let y = 102.4; y < 103.9; y += .45) back.put('limeGrey', 15.3, 19, y, y + .03, .05, .06); glazed(back, 'sheetGrey', 15.3, 19, 104.15, 104.75, .03, 3); }
    if (w.id === 5) { w.put('limeSmoke', 0, 7.5, 117.55, 117.85, 0, .75); w.put('limeSmoke', 6.6, 8.2, 106, 107.6, 0, .03); for (const y of [109, 111.8]) w.put('limeSmoke', 6.6, 8.2, y, y + 1.4, 0, .03); w.put('limeSmoke', 6.6, 8.2, 114.6, 117.5, 0, .03); if (w.detail < 2) for (let u = 6.7; u < 8.2; u += w.detail ? .4 : .14) w.put('sheetRust', u, u + .03, 104.2, 106, .01, .04); coat(w, OLIVE, 15.5, 17.4, 104.85, 115.6, .03); w.put('limeFaint', .75, .87, 104, 117.5, .03, .15); }
    if (w.id === 4) { for (const [a, b] of [[104, 111.4], [112.9, 113.6], [115.3, 116], [117.7, 118.6]]) w.put('limeSmoke', 3.9, 4.55, a, b, -.02, .03); const p = (u: number, v: number) => w.f.at(u - w.l / 2, v, .35), m = 3.75; w.kit.material = 'limeSmoke'; w.kit.beam(p(-.4, 117.95), p(m, 120.65), .3, .8, w.f.out); w.kit.beam(p(m, 120.65), p(w.l + .7, 117.95), .3, .8, w.f.out); w.put('limeFaint', w.l - .2, w.l - .08, 104.5, 117.5, 0, .12); w.put('limeFaint', .1, .22, 104.5, 117.5, 0, .12); }
    if (w.id === 2) { for (const [a, b] of [[1, 4.3], [5.2, 8.6], [9.5, 12.9]]) for (const y of [106.1, 108.9, 111.7]) { w.put('limeSmoke', a, b, y - .95, y + .2, -.12, .02); if (w.detail < 2) { const back: Wall = { ...w, put: (f, p, q, c, d, e, g) => w.put(f, p, q, c, d, e - 1.47, g - 1.47) }; glazed(back, 'ironPale', a + .4, a + 1.7, y - .6, y + 1.3, .03, 2); glazed(back, 'ironPale', b - 1.2, b - .3, y + .2, y + 1.3, .03, 2); } } w.put('limeSmoke', -.1, w.l + .1, 115.35, 115.7, 0, .7); }
  },
};
/** Sheds: only a door to the lane or the yard. */
const shed: Block = { frame: 'limeGrey', cuts: { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [], 7: [] }, skin: () => {} };
const low: Block = { frame: 'limeGrey', cuts: { 0: [], 1: [], 2: [], 3: [[2, 2.9, 101.7, 103.7, 'door', { colour: 'timberDark', blind: true }]], 4: [], 5: [] }, skin: () => {} };
void along;

export const BLOCKS620: Record<number, Block> = { 976011680: row, 1887470936: ochre, 1094052578: green, 1001017281: corner, 1826569966: deck, 254831492: shells, 1578099670: flats, 1907811995: low, 867461570: shed, 516792579: shed, 776342466: shed };
export const { relief: rosas620Relief, front: rosas620Front } = faces(BLOCKS620);
