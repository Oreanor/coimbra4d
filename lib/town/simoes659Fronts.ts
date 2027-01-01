import type { P } from './city.ts';
import { along, coat, faces, gable, glazed, hoop, pier, rail, sheet, type Block, type Cut, type Wall } from './santana605Fronts.ts';
import { street } from './sousa608Fronts.ts';

// Rua Augusto Filipe Simões, 2026 (ticket 659): openings and relief of the volumes in scripts/town/simoes659.mjs.
// Street View of June and September 2026 from six places, +-0.2 m along the street. Dossier: dossiers/today/rua-filipe-simoes/659
type Span = readonly [number, number];
const grid = (cols: readonly Span[], rows: readonly Span[], more?: Cut[5], pane: Cut[4] = 'casement'): Cut[] => cols.flatMap(([a, b]) => rows.map(([y0, y1]): Cut => [a, b, y0, y1, pane, more]));
const GREY = { frame: 'limeGrey', w: .12 }, STONE = { frame: 'limeSand', w: .22, lowTransom: true };
/** The sash round its opening in the colour of its own house, and the bar under the top light. */
const sash = (w: Wall, finish: string, a: number, b: number, y0: number, y1: number, bar = true) => { if (w.detail > 1) return; for (const u of [a, b - .07]) w.put(finish, u, u + .07, y0, y1, -.1, .01); for (const y of [y0, y1 - .07, ...(bar ? [y0 + (y1 - y0) * .7] : [])]) w.put(finish, a, b, y, y + .07, -.1, .01); w.put(finish, (a + b) / 2 - .035, (a + b) / 2 + .035, y0, y1, -.1, .005); };
/** A roller blind let down over the upper `share` of an opening. */
const roller = (w: Wall, a: number, b: number, y0: number, y1: number, share: number) => { if (w.detail < 2) w.put('white', a, b, y1 - (y1 - y0) * share, y1, -.08, -.03); };
/** A point `u` along a wall and `d` out of it. */
const spot = (w: Wall, u: number, d: number): P => { const p = w.f.at(u - w.l / 2, 0, d); return [p.x, p.z]; };
const at = (w: Wall, u: number, y: number, d: number) => w.f.at(u - w.l / 2, y, d);
/** A small roof of tiles on a wall, sloping out of it and hipped at the ends. */
const hood = (w: Wall, a: number, b: number, low: number, high: number, d: number, hip = .5) => { const up = w.f.out.clone().set(0, 1, 0), { kit } = w; kit.material = 'tile'; kit.quad(at(w, a, low, d), at(w, b, low, d), at(w, b - hip, high, 0), at(w, a + hip, high, 0), up); kit.quad(at(w, a, low, 0), at(w, a, low, d), at(w, a + hip, high, 0), at(w, a + hip, high, 0), up); kit.quad(at(w, b, low, d), at(w, b, low, 0), at(w, b - hip, high, 0), at(w, b - hip, high, 0), up); w.put('white', a + .05, b - .05, low - .1, low, 0, d - .05); };
/** Stairs that come straight out of a wall, from `high` down to `low`, each step a box on the ground. */
const flight = (w: Wall, finish: string, a: number, b: number, high: number, low: number, d: number, run = .28) => { const n = w.detail > 1 ? 4 : Math.max(2, Math.round((high - low) / .17)), all = Math.round((high - low) / .17) * run; for (let i = 0; i < n; i++) w.put(finish, a, b, w.foot - 1, high - (high - low) * i / n, d + all * i / n, d + all * (i + 1) / n); };
/** A dormer out on the slope: the middle of its front, the way it looks, half its width, how far it runs back, eaves and ridge; `hip` leans the front of its roof in. */
const lucarne = (w: Wall, [x, z]: P, [dx, dz]: P, half: number, deep: number, foot: number, eave: number, ridge: number, hip: number, wall = 'white') => {
  const s = along(w, [x - dz * half, z + dx * half], [x + dz * half, z - dx * half]), e = .14, l = s.l, { kit } = s, up = s.f.out.clone().set(0, 1, 0), side = at(s, 1, 0, 0).sub(at(s, 0, 0, 0)); s.put(wall, 0, l, foot, eave, -deep, 0);
  if (w.detail < 2) glazed(s, 'white', half - Math.min(half - .2, .75), half + Math.min(half - .2, .75), eave - 1.05, eave - .12, .03, half > 1.2 ? 3 : 2);
  if (!hip) { kit.material = wall; kit.tri(at(s, 0, eave, 0), at(s, l, eave, 0), at(s, half, ridge, 0), s.f.out); }
  kit.material = 'tile'; for (const k of [-1, 1]) kit.quad(at(s, half + k * (half + e), eave, e), at(s, half, ridge + .08, hip ? -hip : e), at(s, half, ridge + .08, -deep), at(s, half + k * (half + e), eave, -deep), up.clone().addScaledVector(side, k));
  if (hip) kit.tri(at(s, -e, eave, e), at(s, l + e, eave, e), at(s, half, ridge + .08, -hip), up.clone().add(s.f.out)); s.put('limeCream', -e, l + e, eave - .08, eave, -deep, e - .02);
};
/** Iron of nested lozenges between short runs of bars, as on the terrace of the dark red villa. */
const lozenged = (w: Wall, finish: string, a: number, b: number, y: number, d: number, h = .82) => {
  for (const [q, s] of [[y + .08, .04], [y + h, .03], [y + h + .2, .04]]) w.put(finish, a, b, q, q + s, d - .035, d); if (w.detail > 1) return;
  const n = Math.max(1, Math.round((b - a) / 1.5)), step = (b - a) / n, m = y + .1 + (h - .1) / 2, r = (h - .1) / 2; w.kit.material = finish;
  for (let i = 0; i < n; i++) { const c = a + step * (i + .5), wide = Math.min(.55, step / 2 - .1);
    for (const k of w.detail ? [1] : [1, .5]) for (const [p, q] of [[[-1, 0], [0, 1]], [[0, 1], [1, 0]], [[1, 0], [0, -1]], [[0, -1], [-1, 0]]]) w.kit.beam(at(w, c + p[0] * wide * k, m + p[1] * r * k, d - .02), at(w, c + q[0] * wide * k, m + q[1] * r * k, d - .02), .03, .03, w.f.out);
    if (!w.detail) for (const e of [-1, 1]) for (const f of [-1, 1]) for (let j = 0; j < 4; j++) { const t = (k: number) => at(w, c + e * (wide * .78 - .13 * Math.cos(k * .8)), m + f * (r * .68 - .13 * Math.sin(k * .8)), d - .02); w.kit.beam(t(j), t(j + 1), .025, .025, w.f.out); }
    for (const u of [a + step * i, a + step * (i + 1) - .03]) w.put(finish, u, u + .03, y, y + h + .2, d - .035, d); if (!w.detail) for (const u of [c - wide - .09, c + wide + .06]) w.put(finish, u, u + .025, y + .08, y + h, d - .03, d - .005); } };
/** The head of an opening between posts with its corners rounded off. */
const haunch = (w: Wall, finish: string, a: number, b: number, y: number, d0: number, d1: number, r = .35) => { if (w.detail > 1) return; const { kit } = w, down = w.f.out.clone().set(0, -1, 0); kit.material = finish;
  for (const [u, k] of [[a, 1], [b, -1]] as const) { const p = (i: number, d: number) => at(w, u + k * r * (1 - Math.cos(Math.PI * i / 6)), y - r * (1 - Math.sin(Math.PI * i / 6)), d); for (let i = 0; i < 3; i++) { kit.tri(at(w, u, y, d1), p(i, d1), p(i + 1, d1), w.f.out); kit.tri(at(w, u, y, d0), p(i, d0), p(i + 1, d0), w.f.out.clone().negate()); kit.quad(p(i, d0), p(i + 1, d0), p(i + 1, d1), p(i, d1), down); } } };
const sides = (w: Wall, finish: string, y0: number, y1: number, s = .45, d = .05) => { for (const u of [0, w.l - s]) w.put(finish, u, u + s, y0, y1, 0, d); };

const PINK: readonly Span[] = [[112.9, 114.9], [116.6, 118.65]], SIDE: readonly Span[] = [[.35, 1.35], [3.15, 4.25], [4.95, 6.05], [8.2, 9.4]];
/** Pink between white strips: a tower of three storeys, a carved door under a stone gable, two axes to the right of them. */
const pink: Block = {
  frame: 'white', split: true, lights: [[713, 416.2, .5], [717.6, 422.6, .5]], stacks: [{ at: [714.5, 415], w: .9, d: .7, top: 123.6 }],
  cuts: { 0: [...grid([[2.3, 3.8]], [...PINK, [121, 122.55]], STONE), ...grid([[8.15, 9.25], [9.95, 10.95]], PINK, STONE), [5.9, 6.9, 112.9, 114.45, 'door', { colour: 'white', rise: .45 }], [5.9, 6.9, 116.6, 118.65, 'casement', STONE]], 1: grid(SIDE, PINK, STONE),
    2: grid([[1.6, 2.6], [5.2, 6.2]], PINK, GREY), 3: [], 4: grid([[1.5, 2.5]], PINK, GREY), 5: grid([[2, 3], [5, 6], [9.3, 10.3]], PINK, GREY) },
  skin: (w) => {
    if (w.id === 0) { lucarne(w, [718, 419.2], [.946, -.323], 1.4, 5.4, 120.2, 122.35, 123.1, 1.3, 'limeBlush'); lucarne(w, [714.1, 426.9], [.323, .946], 1.75, 5.2, 120, 122.2, 123, 1.6, 'limeBlush'); lucarne(w, [710.7, 415.5], [-.323, -.946], .9, 3.6, 120.6, 121.95, 122.7, 0, 'limeBlush'); }
    if (w.id > 1 && w.id !== 5) return; const tower = (u: number) => w.id === 0 ? u < 5.2 : u > w.l - 5.7;
    for (const [y0, y1] of [[115.35, 115.6], [112, 112.15]] as const) for (const [u, v] of w.id ? [[0, w.l]] : [[0, 5.5], [7.25, w.l]]) w.put('limeAsh', u, v, y0, y1, 0, .08);
    for (const u of w.id === 0 ? [0, 4.95, 7.1, w.l - .45] : [0, w.l - .45]) w.put('limeAsh', u, u + .42, w.foot, tower(u) ? 122.9 : 120.6, 0, .05);
    if (w.detail < 2) for (const [a, b, y0, y1, pane] of w.cuts) if (pane !== 'door') { const c = (a + b) / 2; w.put('limeSand', a - .3, b + .3, y1 + .22, y1 + .34, 0, .16); if (w.id === 0 && !w.detail) w.put('limeSand', c - .18, c + .18, y1 + .05, y1 + .42, 0, .12); w.put('limeSand', a - .28, b + .28, y0 - .34, y0 - .22, 0, .14); }
    if (w.id === 1 && w.detail < 2) for (const u of [.9, 3.7, 5.5, 8.8]) w.put('dark', u - .3, u + .3, 111, 111.4, .01, .03);
    if (w.id) return;
    // the stone round the door and the gable over its axis, with a window and a little roof of its own
    for (const u of [5.45, 6.9]) w.put('limeSand', u, u + .45, 112.85, 115.1, 0, .18); hoop(w, 'limeSand', 6.4, .5, 114.45, .45, .28, w.detail ? 5 : 9); w.put('limeSand', 5.3, 7.5, 115.1, 115.35, 0, .3); w.put('limeSand', 5.75, 7.05, 115.6, 116.35, 0, .12);
    w.put('limeBlush', 5.5, 7.3, 120, 121.9, -2.6, .04); w.put('limeSand', 5.4, 5.85, 119.7, 121.8, .04, .2); w.put('limeSand', 6.95, 7.4, 119.7, 121.8, .04, .2); w.put('limeSand', 5.85, 6.95, 119.7, 120.3, .04, .16); w.put('limeSand', 5.3, 7.5, 121.8, 122, -.1, .3); glazed(w, 'white', 5.95, 6.85, 120.35, 121.7, .06, 2); gable(w, 'limeSand', 6.4, .95, .25, 122, .45, 0, .18); w.put('tile', 5.35, 7.45, 121.95, 122.05, -2.8, 0);
    for (const u of [5.45, 7.05]) w.put('limeSand', u, u + .3, 122, 122.4, 0, .25);
    // the landing, its stair to the left and a picture of blue tiles
    w.put('limeBlush', 5.2, 8, w.foot - 1, 112.85, 0, 1.7); rail(w, 'iron', 5.25, 7.95, 112.85, 1.65, .95); const n = w.detail > 1 ? 5 : 15, low = 109.9; for (let i = 0; i < n; i++) { const u = 5.2 - 4.5 * i / n; w.put('limeSand', u - 4.5 / n, u, w.foot - 1, 112.85 - (112.85 - low) * (i + 1) / n, .05, 1.35); }
    if (w.detail < 2) { const z = 1.32; w.kit.material = 'iron'; w.kit.beam(at(w, 5.2, 113.75, z), at(w, .7, low + .9, z), .05, .05, w.f.out); for (let u = .8; u < 5.2; u += w.detail ? .75 : .25) { const y = low + (112.85 - low) * (u - .7) / 4.5; w.put('iron', u, u + .025, y, y + .9, z - .02, z + .01); } }
    w.put('white', 4.1, 4.85, 112.55, 113.95, 0, .05); w.put('azulejo', 4.2, 4.75, 112.7, 113.8, .05, .07);
    // pink wall, iron and green to the street, a gate of brown boards at the drive
    const s = street(w, [699.3, 418.4], [703.6, 431], 107.95, 108.1); s.wall('limeBlush', 0, s.s.l, .9, 'limeSand'); s.grille('iron', 0, s.s.l, 1, 1.7); s.hedge(0, s.s.l, .9, 2, 1); const g = street(w, [703.6, 431], [704.9, 434.9], 108.1, 108.1); for (const u of [.2, g.s.l - .2]) g.post('limeSand', u, .42, 1.9); g.sheets('timberDark', .42, g.s.l - .42, .75, 1.7); g.grille('timberDark', .42, g.s.l - .42, .1, .75, .03);
  },
};

const OCHRE: readonly Span[] = [[111.5, 112.65], [114.35, 115.55], [117.2, 118.45]], DOORS: readonly Span[] = [[110.35, 112.65], [113.2, 115.55], [116.05, 118.45]], FLAT = { frame: 'limeSand', w: .14 };
/** Three storeys of flats alike over a red door, narrow balconies of boards. */
const ochre: Block = {
  frame: 'white', stacks: [{ at: [719.5, 441.7], w: 1.3, d: 1.4, top: 123.8, glass: true }, { at: [725.7, 439.7], w: 1.2, d: .6, top: 123.3 }],
  lights: [[716, 444.4, .6], [716.7, 446.8, .6], [723.5, 437.2, .35], [718.7, 437.8, .3], [725.6, 442.8, .3]],
  cuts: { 0: [...grid([[1.75, 2.85], [6.9, 7.9], [9.9, 10.9], [14.85, 15.9]], OCHRE, FLAT), ...grid([[4.6, 5.6], [12.3, 13.3]], DOORS, { ...FLAT, colour: 'white', glazed: true }, 'door'), [7.95, 9.5, 107.95, 110.15, 'door', { colour: 'timberDark', glazed: true }]],
    1: grid([[2.6, 3.7], [7.7, 8.8], [12.9, 14]], OCHRE, FLAT), 2: grid([[2.4, 3.5], [6.6, 7.6], [10.8, 11.8], [14.8, 15.9]], OCHRE, FLAT), 3: grid([[2.6, 3.7], [7.7, 8.8], [12.9, 14]], OCHRE, FLAT) },
  skin: (w) => {
    sides(w, 'limeAsh', w.foot, 119.7); w.put('limeCream', -.1, w.l + .1, 119.75, 119.95, 0, .35);
    for (const [i, [a, b, y0, y1, pane]] of w.cuts.entries()) if (y1 > 111 && (pane === 'door' || i % 3)) roller(w, a, b, y0, y1, pane === 'door' ? .8 : .6);
    if (w.id) return; coat(w, 'doorRed', 7.1, 10.4, w.foot, 110.2, .05); w.put('doorRed', 7.1, 10.4, 110.2, 110.32, 0, .2);
    for (const y of [110.3, 113.15, 116]) for (const a of [3.75, 11.55]) { const b = a + 2.75; w.put('limeSand', a, b, y - .16, y, 0, .9); if (w.detail > 1) { w.put('timber', a, b, y + .15, y + .95, .84, .88); continue; } for (const h of [.22, .5, .8]) { w.put('timber', a, b, y + h, y + h + .15, .84, .88); for (const u of [a, b - .04]) w.put('timber', u, u + .04, y + h, y + h + .15, 0, .84); } for (const u of [a, (a + b) / 2, b - .06]) w.put('limeSmoke', u, u + .06, y, y + .98, .78, .84); }
    // stone, spikes and piers under pyramids, the gate before the door
    for (const [p, q] of [[[705, 435.2], [707.6, 443.9]], [[708.3, 446], [711.1, 453.2]]] as const) { const s = street(w, [...p], [...q], 108.05, 108.05); s.wall('limeSand', 0, s.s.l, .85, 'limeSmoke'); s.grille('iron', .1, s.s.l - .1, .95, 1.85); }
    const g = street(w, [707.6, 443.9], [708.3, 446], 108.05, 108.05); for (const u of [0, g.s.l]) pier(g.s, 'limeSand', u, .48, 107.5, 110.2, -.14); g.sheets('iron', .25, g.s.l - .25, .1, .8); g.grille('iron', .25, g.s.l - .25, .8, 2);
  },
};

const RED: readonly Span[] = [[111.35, 112.95], [114.8, 116.5]], WHITE = { frame: 'white', w: .22 };
/** Dark red: a tower with a white faceted bay, a wing behind a terrace on piers. */
const red: Block = {
  frame: 'white', split: true, stacks: [{ at: [726.5, 463.6], w: .6, d: .6, top: 121.6 }, { at: [730.2, 455.3], w: 1, d: .6, top: 120 }],
  cuts: { 0: [[1.85, 2.95, 111.5, 113.2, 'casement', WHITE], [1.85, 2.95, 118.45, 119.95, 'casement', WHITE], ...grid([[5.55, 6.65]], RED, WHITE)], 1: grid([[.9, 1.9], [5.2, 6.2], [9.6, 10.6]], RED, WHITE), 2: grid([[1.9, 2.9], [5.4, 6.4], [8.9, 9.9]], RED, WHITE), 3: grid([[1.5, 2.5]], RED, WHITE), 4: [],
    5: [], 6: [[1.35, 3.4, 114.8, 116.9, 'casement', WHITE], [1.6, 2.7, 111.2, 112.9, 'casement', WHITE]], 7: [] },
  skin: (w) => {
    for (const [i, [a, b, y0, y1]] of w.cuts.entries()) if (!(w.id === 6 && y1 > 116)) roller(w, a, b, y0, y1, i % 2 ? .75 : .9);
    // a pale cornice under the eaves, heads over the windows, and on the tower a band of tiles in its place
    if (w.id !== 6) w.put('limeCream', w.id ? -.05 : 4.2, w.l + .05, 117.35, 117.72, 0, .24); if (w.detail < 2) for (const [a, b, , y1] of w.cuts) if (!(w.id === 6 && y1 > 116)) w.put('limeCream', a - .32, b + .32, y1 + .2, y1 + .33, 0, .13);
    if (w.id === 0) {
      w.put('azulejoSky', 0, 4.2, 117.93, 118.2, 0, .03); for (const y of [117.89, 118.2]) w.put('limeCream', 0, 4.2, y, y + .04, 0, .05); if (w.detail < 2) for (let u = .12; u < 4.1; u += w.detail ? .6 : .3) w.put('azulejo', u, u + .17, 117.98, 118.15, .03, .035);
      w.put('limeCream', 0, 4.2, 120.15, 120.5, 0, .2); w.put('timberDark', -.1, 4.3, 120.5, 120.65, 0, .4);
      const q = [[1.15, 0], [1.75, .75], [3.05, .75], [3.65, 0]].map(([u, d]) => spot(w, u, d)), y0 = 114, y1 = 117.35, down = w.f.out.clone().set(0, -1, 0), c = 2.4, up = down.clone().negate();
      // it flares out of the wall like a trumpet; a small hipped roof of tiles lies on it
      const ring = (s: number, e: number, y: number) => [[-1.25, 0], [-.65, .75], [.65, .75], [1.25, 0]].map(([u, d]) => at(w, c + u * s, y, d * e)), R = [ring(1, 1, y0), ring(.94, .88, y0 - .1), ring(.66, .5, y0 - .28), ring(.46, .2, y0 - .5), ring(.4, .08, y0 - .76)];
      for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { const g = R[j], k = R[j + 1], n = w.f.out.clone().multiplyScalar(.6).add(down); if (i !== 1) n.addScaledVector(at(w, 1, 0, 0).sub(at(w, 0, 0, 0)), i - 1); w.kit.material = 'white'; w.kit.quad(g[i], g[i + 1], k[i + 1], k[i], n); }
      const e = [[-1.37, 0], [-.72, .9], [.72, .9], [1.37, 0]].map(([u, d]) => at(w, c + u, y1 + .1, d)), crown = [at(w, c - .5, y1 + .55, 0), at(w, c + .5, y1 + .55, 0)], axis = at(w, 1, 0, 0).sub(at(w, 0, 0, 0)); w.kit.material = 'tile'; w.kit.quad(e[1], e[2], crown[1], crown[0], up); w.kit.tri(e[0], e[1], crown[0], up.clone().addScaledVector(axis, -1)); w.kit.tri(e[2], e[3], crown[1], up.clone().add(axis)); w.kit.material = 'limeCream'; w.kit.quad(e[0], e[1], e[2], e[3], down);
      for (const i of [0, 1, 2]) { const s = along(w, q[i], q[i + 1]); s.put('white', 0, s.l, y0, y1, -.1, 0); s.put('limeCream', -.03, s.l + .03, y1 - .12, y1 + .08, -.1, .06); s.put('limeGrey', -.04, s.l + .04, y0 - .03, y0 + .12, -.1, .09); s.put('limeGarnet', .16, s.l - .16, 114.24, 114.72, 0, .012); s.put('limeCream', 0, s.l, 114.85, 115, 0, .08); if (w.detail < 2) s.put('white', i === 1 ? .17 : .25, s.l - (i === 1 ? .17 : .25), 115.5, 116.7, .03, .07); glazed(s, 'limeCream', i === 1 ? .12 : .2, s.l - (i === 1 ? .12 : .2), 115.1, 116.7, .03, i === 1 ? 2 : 1); }
      // red wall between pale piers, green behind the iron
      for (const [p, q] of [[[711.2, 453.5], [713.2, 459.3]], [[713.8, 461], [716.8, 470.3]]] as const) { const s = street(w, [...p], [...q], 108.05, 108.15), m = Math.round(s.s.l / 3.2); s.wall('limeMadder', 0, s.s.l, .8, 'limeSand'); s.grille('iron', 0, s.s.l, .9, 1.75); s.hedge(0, s.s.l, .8, 1.7, .9); for (let i = 0; i <= m; i++) s.post('limeSand', .2 + (s.s.l - .4) * i / m, .42, 2.05); }
      const g = street(w, [713.2, 459.3], [713.8, 461], 108.1, 108.1); g.sheets('sheetRust', .2, g.s.l - .2, .1, .9); g.grille('sheetRust', .2, g.s.l - .2, .9, 2); return; }
    if (w.id === 6) { // the terrace turns the corner; the white band over its windows
      const c = 2.375, { kit } = w, n = w.detail ? 4 : 8, half = Math.min(c - .12, w.l - c), p = (k: number, d: number, e = 0) => { const a = (k / n * 2 - 1) * .8, r = half / Math.sin(.8); return at(w, c + Math.sin(a) * (r + e), 117.45 + (Math.cos(a) - Math.cos(.8)) * r * .8 + e, d); }, up = w.f.out.clone().set(0, 1, 0);
      // the cornice rises in an arch over the window, tiles follow it back into the roof
      for (let k = 0; k < n; k++) { kit.material = 'limeGarnet'; kit.quad(at(w, c + half * (k / n * 2 - 1), 117.3, .03), at(w, c + half * ((k + 1) / n * 2 - 1), 117.3, .03), p(k + 1, .03), p(k, .03), w.f.out);
        kit.material = 'limeCream'; kit.quad(p(k, .2, -.22), p(k + 1, .2, -.22), p(k + 1, .2), p(k, .2), w.f.out); kit.quad(p(k, .03, -.22), p(k + 1, .03, -.22), p(k + 1, .2, -.22), p(k, .2, -.22), up.clone().negate()); kit.quad(p(k, .2), p(k + 1, .2), p(k + 1, .42, .12), p(k, .42, .12), w.f.out.clone().sub(up)); kit.material = 'tile'; kit.quad(p(k, .44, .2), p(k + 1, .44, .2), p(k + 1, -1.9, .2), p(k, -1.9, .2), up); kit.quad(p(k, .44, .1), p(k + 1, .44, .1), p(k + 1, .44, .2), p(k, .44, .2), w.f.out); }
      if (w.detail < 2) { const a = 1.35 - .2, b = 3.4 + .2; w.put('limeCream', a - .1, b + .1, 117.05, 117.17, 0, .14); kit.material = 'limeCream'; kit.tri(at(w, c - .8, 117.17, .1), at(w, c + .8, 117.17, .1), at(w, c, 117.5, .1), w.f.out); w.put('white', c - .13, c + .13, 114.8, 116.9, -.08, .04); for (const [e, f] of [[1.4, c - .15], [c + .15, 3.35]]) w.put('white', e, f, 115.1, 116.85, -.08, -.03);
        w.put('limeCream', .12, .98, 116.28, 117.14, 0, .04); w.put('azulejoSky', .18, .92, 116.34, 117.08, .04, .05); if (!w.detail) for (const u of [.24, .5, .76]) for (const y of [116.4, 116.64, 116.88]) w.put('azulejo', u, u + .13, y, y + .13, .05, .055); }
      // the terrace: posts under rounded heads, a white slab, stone piers and iron between them
      const P0 = [-1.9, .9, w.l - .5]; w.put('white', -2, w.l, 113.6, 113.8, 0, 2); w.put('limeGarnet', -2, w.l, 113.2, 113.6, 1.65, 1.95); for (const u of P0) w.put('limeGarnet', u, u + .42, w.foot - 1, 113.3, 1.5, 1.92); for (const [a, b] of [[P0[0] + .42, P0[1]], [P0[1] + .42, P0[2]]]) haunch(w, 'limeGarnet', a, b, 113.2, 1.65, 1.92);
      const Q = [-1.97, 1, w.l - .34]; for (const u of Q) { w.put('limeSand', u, u + .32, 113.8, 114.86, 1.64, 1.96); w.put('limeSand', u - .04, u + .36, 114.86, 114.96, 1.6, 2); } lozenged(w, 'iron', Q[0] + .32, Q[1], 113.8, 1.82); lozenged(w, 'iron', Q[1] + .32, Q[2], 113.8, 1.82); }
    if (w.id === 5) { coat(w, 'rubbleGrey', 0, w.l, w.foot, 117.5, .04); w.put('white', -2.2, w.l, 113.6, 113.8, 0, 2); w.put('rubbleGrey', -2.2, w.l - .3, w.foot - 1, 113.6, 1.6, 1.95); lozenged(w, 'iron', -2.2, w.l + 1.65, 113.8, 1.82); }
  },
};

/** One of the two steep gables: boards cut like lace along its edges, a star of white sticks, a spike. `c` its middle, `tone` its wall. */
const steep = (w: Wall, c: number, tone: string, frame: string) => {
  const { kit } = w, out = w.f.out, foot = 118.05, top = 122.55, half = 2.75; kit.material = tone; kit.tri(at(w, c - half, foot, .03), at(w, c + half, foot, .03), at(w, c, top - .05, .03), out);
  for (const k of [-1, 1]) { kit.material = 'brickRose'; kit.beam(at(w, c + k * (half + .3), foot - .45, .55), at(w, c, top + .12, .55), .34, .05, out); if (w.detail > 1) continue; for (let i = 1; i < 14; i++) { const u = c + k * (half + .3) * (1 - i / 14), y = foot - .45 + (top - foot + .57) * i / 14; w.put('brickRose', u - .07, u + .07, y - .42, y - .1, .53, .57); } }
  const y = top - .75; kit.material = 'white'; if (w.detail < 2) for (const [a, b] of [[[-.55, -.25], [.55, -.25]], [[-.3, -.75], [.25, .35]], [[.3, -.75], [-.25, .35]], [[0, -.8], [0, .6]]] as const) kit.beam(at(w, c + a[0], y + a[1], .5), at(w, c + b[0], y + b[1], .5), .06, .05, out);
  w.put('sheetRust', c - .06, c + .06, top, top + .9, .47, .6); w.put('sheetRust', c - .13, c + .13, top + .3, top + .45, .42, .65);
  glazed(w, frame, c - .45, c + .45, 118.65, 119.75, .06, 2); w.kit.material = 'glass'; for (let i = 0; i < 6; i++) { const p = (k: number) => at(w, c - Math.cos(Math.PI * k / 6) * .42, 119.75 + Math.sin(Math.PI * k / 6) * .42, .07); kit.tri(p(i), p(i + 1), at(w, c, 119.74, .07), out); } hoop(w, frame, c, .42, 119.75, .42, .09, w.detail ? 5 : 8); w.put('brickGlazed', c - .45, c + .45, 118.25, 118.55, .03, .07); };
const BLUE = 'azulejo', RUST = 'doorMaroon', TWIN: readonly Span[] = [[111.5, 113.3], [115, 116.9]];
/** A pair of villas, cream with blue-grey sashes to the north, white with red ones to the south. */
const pair: Block = {
  frame: 'white', lights: [[738.2, 486.4, .35]], stacks: [{ at: [736.2, 478.4], w: 1.2, d: .8, top: 122.8, finish: 'limeTerra' }, { at: [728.6, 472.3], w: .7, d: .6, top: 120.9 }],
  cuts: { 0: [...grid([[1.85, 2.7], [2.95, 3.8], [14.25, 15.1], [15.35, 16.2]], [[115.25, 117.05]]), [1.85, 3.8, 111.5, 112.8, 'casement', { rise: .5 }], [14.25, 16.2, 111.5, 112.8, 'casement', { rise: .5 }], [1.6, 3.6, 107.95, 109.95, 'door', { colour: 'shutter' }], [14.4, 16, 108, 109.3, 'casement'],
      ...grid([[5.3, 5.95], [6.6, 7.5], [8.5, 9.35], [10.1, 10.9]], [[114.85, 116.6]]), ...grid([[5.4, 6], [10.15, 10.8]], [[111.45, 113.2]]), ...grid([[6.45, 7.4], [8.6, 9.55]], [[110.15, 113.1]], { colour: 'doorGreen' }, 'door')],
    1: grid([[1.3, 2.3], [4.1, 4.85], [6.65, 7.65]], TWIN), 2: grid([[2.2, 3.2], [6, 7], [11, 12], [14.8, 15.8]], TWIN, GREY), 3: grid([[3.9, 4.9], [6.7, 7.5], [9.3, 10.3]], TWIN) },
  skin: (w) => {
    if (w.id === 2) { lucarne(w, [737, 476.1], [.945, -.327], .95, 4.6, 117.8, 120.45, 121.2, 0); lucarne(w, [738.4, 479.8], [.945, -.327], .95, 4.6, 117.8, 120.4, 121.15, 0); return; } const north = (u: number) => w.id === 3 || w.id === 0 && u < 8, tone = (u: number) => north(u) ? BLUE : RUST;
    if (w.id === 0) coat(w, 'limeFaint', 0, 8.02, w.foot, 117.3, .03); if (w.id === 3) coat(w, 'limeFaint', 0, w.l, w.foot, 117.3, .03);
    for (const [a, b, y0, y1, pane, m] of w.cuts) if (pane !== 'door') { sash(w, tone(a), a, b, y0, y1); if (m?.rise) { hoop(w, tone(a), (a + b) / 2, (b - a) / 2 - .08, y1, m.rise - .05, .1, w.detail ? 5 : 9); if (w.detail < 2) for (const u of [a + .6, b - .67]) w.put(tone(a), u, u + .07, y0, y1 + .3, -.1, .01); } w.put('limeCream', a - .12, b + .12, y0 - .12, y0, 0, .12); if (w.id === 0 && (b < 4 || a > 14) && y0 > 110) w.put('brickGlazed', a, b, y0 - .42, y0 - .14, .03, .06); }
    for (const y of [113.95]) w.put('limeCream', 0, w.l, y, y + .22, 0, .1); if (w.id) { w.put('limeCream', 0, w.l, 117.75, 117.95, 0, .2); return; }
    steep(w, 2.8, 'limeFaint', BLUE); steep(w, 15.2, 'white', RUST);
    for (const u of [0, 4.45, 12.95, w.l - .5]) if (w.detail < 2) for (let y = 108.1; y < 113.7; y += .55) w.put('limeSmoke', u, u + .5, y, y + .47, 0, .08); else w.put('limeSmoke', u, u + .5, 108, 113.8, 0, .08);
    for (const c of [2.82, 15.22]) { w.put('limeCream', c - 1.15, c + 1.15, 117.2, 117.32, 0, .14); w.put('limeCream', c - .55, c + .55, 117.32, 117.55, 0, .1); }
    // the low wall over the middle with its brick panels, and two small gabled dormers
    w.put('white', 5.6, 12.4, 117.35, 118.15, -.1, .1); w.put('limeCream', 5.6, 12.4, 118.15, 118.27, -.14, .18); for (const a of [5.9, 7, 8.5, 10.2]) w.put('brickGlazed', a, a + .9, 117.5, 117.95, .1, .13);
    for (const [c, f] of [[7.35, BLUE], [9.55, RUST]] as const) { const d = -1.1, face: Wall = { ...w, put: (m, a, b, e, g, x, z) => w.put(m, a, b, e, g, x + d, z + d) }, up = w.f.out.clone().set(0, 1, 0), { kit } = w; w.put('white', c - .5, c + .5, 118.2, 120.3, d - 2, d); glazed(face, f, c - .28, c + .28, 119.2, 120.2, .03, 2); kit.material = 'white'; kit.tri(at(w, c - .5, 120.3, d), at(w, c + .5, 120.3, d), at(w, c, 121.35, d), w.f.out); kit.material = 'tile'; for (const k of [-1, 1]) kit.quad(at(w, c + k * .68, 119.98, d + .25), at(w, c, 121.5, d + .25), at(w, c, 121.5, d - 2.9), at(w, c + k * .68, 119.98, d - 2), up.clone().addScaledVector(at(w, k, 0, 0).sub(at(w, 0, 0, 0)), 1)); w.put('sheetRust', c - .05, c + .05, 121.45, 122, d + .15, d + .25); }
    // one roof of tiles over both doors, a stair to each
    hood(w, 6, 10.05, 113.6, 114.45, 1.5, .6); for (const u of [6.1, 9.8]) w.put('white', u, u + .15, 113, 113.5, 0, 1.2); w.put('limeGrey', 6.1, 10, w.foot - 1, 110.1, 0, 1.2); for (const a of [6.3, 8.5]) flight(w, 'limeGrey', a, a + 1.3, 110.1, 108.4, 1.2); if (w.detail < 2) { rail(w, 'shutter', 7.65, 8.45, 110.1, 1.15); }
    // stone and iron to the street, green sheet gates with piers, white posts before the south half
    const run = (p: P, q: P, post: string, ends = 3) => { const s = street(w, p, q, 108.1, 108.15), n = Math.max(1, Math.round(s.s.l / 3)); s.wall(post === 'white' ? 'limeBlush' : 'rubbleGrey', 0, s.s.l, .85, 'limeSmoke'); s.grille(post === 'white' ? 'iron' : 'bronzeWorn', 0, s.s.l, .95, 2); for (let i = 0; i <= n; i++) if (i === 0 && ends & 1 || i === n && ends & 2) s.post(post, .2 + (s.s.l - .4) * i / n, .42, 2.25); };
    const gate = (p: P, q: P) => { const s = street(w, p, q, 108.1, 108.15); s.sheets('oliveGreen', .05, s.s.l - .05, .1, 1.1); s.grille('bronzeWorn', .05, s.s.l - .05, 1.1, 2.05); for (const u of [.02, s.s.l / 2, s.s.l - .02]) s.s.put('bronzeWorn', u - .03, u + .03, 107.9, 110.2, -.18, -.1); if (!w.detail) for (const u of [s.s.l * .25, s.s.l * .75]) s.s.put('limeSand', u - .1, u + .1, 108.7, 108.9, -.12, -.08); };
    run([717.1, 470.6], [718.3, 475.4], 'limeSand', 1); gate([718.3, 475.4], [719.4, 478.6]); run([719.4, 478.6], [720.5, 482], 'limeSand', 2); gate([720.5, 482], [720.9, 483.2]); run([720.9, 483.2], [722.9, 489.3], 'white');
    const arch = street(w, [722.9, 489.3], [723.6, 491.5], 108.15, 108.15), m = arch.s.l / 2; for (const u of [.15, arch.s.l - .15]) arch.post('white', u, .34, 2.5); arch.sheets('shutter', .35, arch.s.l - .35, .1, 1.1); arch.grille('iron', .35, arch.s.l - .35, 1.1, 2.1); arch.s.put('white', 0, arch.s.l, 110.6, 110.85, -.35, .07); arch.s.put('tile', -.15, arch.s.l + .15, 110.85, 110.98, -.5, .2); arch.s.put('tile', m - .9, m + .9, 110.98, 111.08, -.3, .02);
  },
};

const SMALL = { grid: [4, 5] as [number, number], frame: 'limeCream', w: .07 }, HIGH: Span = [117.6, 119.6];
/** Blue and white tiles in a frame under a window. */
const tiles = (w: Wall, a: number, b: number, y0: number, y1: number) => { w.put('azulejoSky', a, b, y0, y1, 0, .03); if (w.detail > 1) return; w.put('azulejo', a + .06, b - .06, y0 + .06, y1 - .06, .03, .04); for (let u = a + .18; u < b - .15; u += .24) w.put('white', u, u + .09, y0 + .1, y1 - .1, .04, .05); };
/** White, with sashes of many small panes: a bay to the right of the front, a ribbed half dome over the door in the corner. */
const villa: Block = {
  frame: 'white', lights: [[742.6, 501.3, .35]],
  cuts: { 0: [[2.1, 3.1, ...HIGH, 'casement', SMALL], [4.1, 5.05, ...HIGH, 'casement', SMALL], [3.95, 4.85, 112.05, 114.7, 'door', { colour: 'timberDark' }]], 1: [], 2: [[1.2, 2.3, ...HIGH, 'casement', SMALL], [4.1, 5.1, 116.85, 119.6, 'casement', SMALL], [2.55, 4.05, 114, 115.7, 'casement', { ...SMALL, rise: .35 }]],
    3: [...grid([[2.1, 3.1], [6.9, 7.9], [11.6, 12.6]], [HIGH], SMALL), [4.4, 5.5, 116.85, 119.6, 'casement', SMALL], ...grid([[2.1, 3.1], [6.9, 7.9], [11.6, 12.6]], [[113.2, 115.2]], SMALL)], 4: grid([[1, 2]], [HIGH], SMALL), 5: grid([[1.8, 2.8], [6, 7]], [[113.2, 115.2], HIGH], SMALL), 6: grid([[2.4, 3.4], [7, 8], [12.5, 13.5]], [[113.2, 115.2], HIGH], SMALL) },
  skin: (w) => {
    w.put('limeCream', -.05, w.l + .05, 119.95, 120.12, 0, .3); w.put('limeCream', 0, w.l, 113.45, 113.55, 0, .05);
    for (const [a, b, y0] of w.cuts) if (y0 > 113 && y0 !== 116.85) w.put('limeCream', a - .15, b + .15, y0 - .12, y0, 0, .16);
    const iron = (a: number, b: number) => { w.put('white', a, b, 116.62, 116.8, 0, .85); rail(w, 'iron', a + .03, b - .03, 116.8, .82, 1); }; if (w.id === 3) iron(3.7, 6.2);
    if (w.id === 0) { tiles(w, 2.1, 3.1, 117.05, 117.45); tiles(w, 4.1, 5.05, 117.05, 117.45);
      // the porch: a slab on two columns under the dome, a landing and a stair
      const c = 4.1, d = .75, r = .9, { kit } = w, n = w.detail ? 8 : 14, k = w.detail ? 2 : 4; w.put('white', c - 1.05, c + 1.05, 115.55, 115.9, 0, 1.75); w.put('limeCream', c - 1.15, c + 1.15, 115.85, 115.95, 0, 1.85); for (const u of [c - 1, c + .78]) w.put('white', u, u + .22, 112, 115.55, 1.45, 1.67);
      const p = (i: number, j: number) => { const a = 2 * Math.PI * i / n, e = Math.PI / 2 * j / k; return at(w, c + Math.cos(a) * Math.cos(e) * r, 115.95 + Math.sin(e) * .85, d + .1 + Math.sin(a) * Math.cos(e) * r); }; const mid = at(w, c, 115.95, d + .1);
      for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const q = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)], m = q[0].clone().add(q[2]).multiplyScalar(.5).sub(mid); kit.material = 'limeIce'; kit.quad(q[0], q[1], q[2], q[3], m); if (w.detail < 2) { kit.material = 'white'; kit.beam(q[0], q[3], .07, .05, m); } }
      w.put('limeGrey', c - 1.1, c + 1.1, w.foot - 1, 112, 0, 1.8); flight(w, 'limeGrey', c - .9, c + .9, 112, 108.7, 1.8, .24); if (w.detail < 2) for (const u of [c - 1.1, c + 1]) w.put('limeCream', u, u + .1, 112, 112.9, 0, 1.75); }
    if (w.id === 2) { tiles(w, 1.2, 2.3, 117.05, 117.45); tiles(w, 2.55, 4.05, 113.4, 113.82); iron(3.65, 5.65); hood(w, 2.05, 4.55, 116.2, 116.55, .6, .15); w.put('dark', 2.75, 3.75, 112.05, 112.5, 0, .02); if (w.detail < 2) for (let u = 2.8; u < 3.75; u += .14) w.put('iron', u, u + .03, 112.05, 112.5, .02, .05); w.put('limeCream', 2.65, 3.85, 111.95, 112.05, 0, .08);
      // a white wall, tall white posts, green over the iron
      const s = street(w, [723.6, 491.5], [730.7, 508.6], 108.15, 108.2); s.wall('white', 0, s.s.l, 1.05, 'limeCream'); s.grille('iron', 0, s.s.l, 1.15, 2); s.hedge(0, s.s.l, 1, 2.75, 1.2); for (let i = 0; i <= 5; i++) s.post('white', .25 + (s.s.l - .5) * i / 5, .46, 3.05); }
  },
};
/** The way in between two white piers: green doors under a small roof of tiles. */
const lodge: Block = { bare: true, cuts: { 0: [[.75, 2.95, 107.95, 110.9, 'door', { colour: 'shutter' }]], 1: [], 2: [], 3: [] }, skin: (w) => { if (w.id) return; w.put('white', 0, .45, w.foot, 111.6, 0, .12); w.put('white', w.l - .4, w.l, w.foot, 111.6, 0, .12); w.put('tile', -.1, w.l + .1, 111.35, 111.5, 0, .4); } };

const ARC = { rise: .42 }, TALL: Span = [115.95, 117.65];
/** White, a round corner to the crossing, arched windows; a glazed veranda over three garages behind a green parapet. */
const round: Block = {
  frame: 'white', split: true, lights: [[745.5, 512.3, .3]], stacks: [{ at: [740.2, 511.5], w: 1.5, d: .8, top: 121.9 }, { at: [746.7, 509], w: .9, d: .8, top: 121.9 }, { at: [749.6, 518], w: .9, d: .8, top: 121.9 }],
  cuts: { 0: [[.35, 8.7, 111.8, 113.85, 'plain']], 1: [[.5, 2.9, 111.8, 113.85, 'plain']], 2: [], 3: [], 4: [[.2, 1.6, 115.75, 118.3, 'casement', { transom: false }], [.4, 1.4, 113.5, 114.4, 'casement', { rise: .3 }]], 5: [], 6: [[.7, 1.6, ...TALL, 'casement', ARC], [.6, 1.6, 113.1, 114.3, 'casement']], 7: [], 8: [[1.5, 3.1, 110.6, 113.1, 'door', { colour: 'white', glazed: true }]],
    9: [...grid([[2.6, 3.5], [4, 5], [7.7, 8.7], [12.6, 13.5]], [TALL], ARC), ...grid([[3.2, 4.3], [7.6, 8.8], [12.5, 13.6]], [[112.4, 114]])], 10: [], 11: [], 12: grid([[3.2, 4.2], [7, 8]], [[112.4, 114], [116.2, 117.8]]) },
  skin: (w, v) => {
    const high = w.id >= 2 && w.id !== 7 && w.id !== 8, hoops = (s: Wall, a: number, b: number, y0: number, y1: number, h: number) => { if (w.detail > 1) return; for (const u of [a - .14, b]) s.put('limeCream', u, u + .14, y0, y1, 0, .07); hoop(s, 'limeCream', (a + b) / 2, (b - a) / 2, y1, h, .14, w.detail ? 5 : 9); s.put('limeCream', a - .22, b + .22, y0 - .14, y0, 0, .15); };
    if (high) { const end = w.id === 12 ? w.l - 3.3 : w.l, from = w.id === 9 ? 1.9 : 0; w.put('limeCream', from, end, 118.75, 118.95, 0, .18); w.put('white', from - .1, end + .1, 118.95, 119.2, 0, .5); w.put('limeCream', from, end, 115.25, 115.4, 0, .07); }
    for (const [a, b, y0, y1, , m] of w.cuts) if (m?.rise) hoops(w, a, b, y0, y1, m.rise);
    if (w.id >= 3 && w.id <= 5) { w.put('limeCream', -.15, w.l + .15, 115.3, 115.55, 0, .95); w.put('limeCream', 0, w.l, 115, 115.3, 0, .6); rail(w, 'iron', w.id === 3 ? .1 : -.25, w.id === 5 ? w.l - .1 : w.l + .25, 115.55, .92, 1.05, .13); }
    if (w.id === 4) for (const u of [.65, 1.1]) w.put('white', u, u + .07, 115.75, 118.3, -.06, .02);
    if (w.id === 8) { w.put('limeCream', -.05, w.l + .05, 113.95, 114.2, 0, .2); for (const u of [0, w.l - .35]) w.put('limeCream', u, u + .35, w.foot, 113.95, 0, .1); }
    if (w.id === 1) { w.put('limeCream', 0, w.l, 113.95, 114.25, 0, .2); return; } if (w.id) return;
    // the veranda: folding panes between pale posts, its eaves, and the terrace over the garages
    w.put('limeCream', -.1, w.l + .1, 113.95, 114.25, 0, .55); for (let i = 0; i <= 12; i++) w.put('limeSand', .35 + 8.35 * i / 12 - .05, .35 + 8.35 * i / 12 + .05, 111.8, 113.85, -.06, .05);
    w.put('white', -.1, w.l + .5, w.foot - 2.5, 111.45, 0, 1.75); const s = along(w, [731.5, 511.6], [734.9, 521.6]); s.put('white', 0, s.l, 106.5, 111.6, -.6, 0); s.put('limeCream', -.03, s.l + .03, 111.45, 111.6, 0, .08);
    for (const [a, b] of [[.3, 2.8], [3.5, 6], [6.7, 9]]) { s.put('limeSmoke', a - .06, b + .06, 107.6, 110.66, 0, .02); s.put('limeOld', a, b, 107.6, 110.6, .02, .05); if (!w.detail) for (const y of [108.4, 109.15, 109.9]) s.put('limeGrey', a, b, y, y + .02, .05, .06); }
    s.put('teotonioPier', .1, s.l - .1, 111.6, 112.7, -.14, -.06); s.put('shutter', .1, s.l - .1, 112.66, 112.74, -.18, -.02);
    // flowers cast on the sheet: a stem, a head, two leaves, every other one with a curled leaf
    if (w.detail < 2) for (let u = .3, i = 0; u < s.l - .25; u += w.detail ? .76 : .38, i++) { s.put('doorGreen', u - .012, u + .012, 111.68, 112.5, -.06, -.04); s.put('doorGreen', u - .05, u + .05, 112.46, 112.58, -.06, -.03); if (w.detail) continue; s.kit.material = 'doorGreen'; for (const [p, q] of [[[0, 112.2], [.13, 112.3]], [[0, 112.2], [-.13, 112.26]], [[0, 112.3], [.08, 112.4]]]) s.kit.beam(at(s, u + p[0], p[1], -.045), at(s, u + q[0], q[1], -.045), .035, .02, s.f.out); if (i % 2) for (let j = 0; j < 4; j++) { const t = (k: number) => at(s, u + .16 - Math.cos(k * .8) * .09, 112.02 + Math.sin(k * .8) * .09, -.045); s.kit.beam(t(j), t(j + 1), .035, .02, s.f.out); } } for (const u of [0, s.l - .12]) s.put('white', u, u + .12, 111.6, 112.8, -.3, 0);
    // three small arched windows and a large one over the veranda, a dormer on the slope above them
    const q = along(w, [v[0][0] + 3.3 * .962, v[0][1] - 3.3 * .281], v[2]); q.put('limeCream', 0, q.l, 118.75, 118.95, 0, .18); q.put('white', -.1, q.l + .1, 118.95, 119.2, 0, .5);
    for (const [a, b, y0, y1, h] of [[1.9, 2.8, 116.95, 117.65, .4], [4.5, 5.4, 116.95, 117.65, .4], [6.3, 7.2, 116.95, 117.65, .4], [8, 8.95, 115.95, 117.45, .45]]) { glazed(q, 'white', a, b, y0, y1, .03, 2); q.kit.material = 'glass'; const c = (a + b) / 2, n = 6, p = (k: number) => at(q, c - Math.cos(Math.PI * k / n) * (b - a) / 2, y1 + Math.sin(Math.PI * k / n) * h, .04); for (let i = 0; i < n; i++) q.kit.tri(p(i), p(i + 1), at(q, c, y1 - .01, .04), q.f.out); hoops(q, a, b, y0, y1, h); }
    lucarne(w, [739.8, 518.3], [-.951, .309], 1.35, 4.2, 119.2, 121, 121.65, 1.2);
    lucarne(w, [746.7, 522.4], [.31, .951], 1.35, 5, 119.4, 120.85, 121.5, 1.4);
    // two arched windows over the porch
    const r = along(w, v[7], [v[9][0] - .595, v[9][1] - 1.8]); r.put('limeCream', 0, r.l, 118.75, 118.95, 0, .18); r.put('white', 0, r.l + .1, 118.95, 119.2, 0, .5); for (const [a, b] of [[.6, 1.5], [2.3, 3.2], [4.4, 5.3]]) { glazed(r, 'white', a, b, ...TALL, .03, 2); r.kit.material = 'glass'; const c = (a + b) / 2, p = (k: number) => at(r, c - Math.cos(Math.PI * k / 6) * .45, TALL[1] + Math.sin(Math.PI * k / 6) * .42, .04); for (let i = 0; i < 6; i++) r.kit.tri(p(i), p(i + 1), at(r, c, TALL[1] - .01, .04), r.f.out); hoops(r, a, b, ...TALL, .42); }
    // the white wall and its hedge round the crossing, a gate at the end
    for (const [a, b, g0, g1] of [[[735, 521.9], [738.6, 529.4], 108.3, 108.45], [[738.6, 529.4], [740.9, 530.4], 108.45, 108.5], [[740.9, 530.4], [743.4, 529.3], 108.5, 108.6], [[743.4, 529.3], [751.6, 526], 108.6, 109.1]] as const) { const t = street(w, [...a], [...b], g0, g1); t.wall('white', 0, t.s.l, 1.3, 'limeCream'); t.grille('iron', 0, t.s.l, 1.4, 2.4); t.hedge(0, t.s.l, 1.3, 2.6, 1.1); t.post('white', t.s.l - .2, .42, 2.75); }
    const g = street(w, [751.6, 526], [753.2, 525.4], 109.1, 109.2); g.grille('iron', .1, g.s.l - .1, .1, 1.7); g.post('white', g.s.l, .42, 2.2);
  },
};

/** The long store: a blank wall with a band, its top stained grey, two barred windows near the far end. */
const store: Block = { cuts: { 0: [[48.6, 50.3, 109.37, 110.2, 'plain'], [53.3, 55.2, 109.37, 110.2, 'plain']] }, skin: (w) => { if (w.id > 0 && w.id < 3) return; w.put('limeSmoke', 0, w.l, 110.95, 111.12, 0, .1); w.put('limeGrey', 0, w.l, 111.12, 111.72, -.3, .03); if (w.id || w.detail > 1) return; for (const [a, b] of [[48.6, 50.3], [53.3, 55.2]]) for (let u = a; u < b; u += w.detail ? .5 : .17) w.put('shutter', u, u + .04, 109.37, 110.2, .02, .06); } };
const annexe: Block = { cuts: {}, skin: (w) => { if (w.id) return; w.put('limeSmoke', 0, w.l, 110.9, 111, 0, .1); w.put('white', 0, w.l, 111, 111.5, -.25, .02); } };
const plain: Block = { cuts: {}, skin: () => {} }, yard: Block = { cuts: { 0: grid([[1.9, 2.9]], [[111.4, 113], [114.6, 116.2]], GREY), 2: grid([[1.5, 2.6], [5, 6.1]], [[111.2, 112.6]], GREY), 6: grid([[2, 3], [8, 9]], [[111.2, 112.6]], GREY) }, skin: () => {} };

export const BLOCKS659: Record<number, Block> = { 254870939: store, 1863062189: annexe, 783420456: plain, 1686802678: pink, 29293965: ochre, 202165230: plain, 298269179: red, 1824281124: yard, 293470610: pair, 1040236107: villa, 1358861801: lodge, 121539049: round };
export const { relief: simoes659Relief, front: simoes659Front } = faces(BLOCKS659);
