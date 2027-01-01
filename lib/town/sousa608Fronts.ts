import type { P } from './city.ts';
import { along, balusters, bars, coat, crown, faces, glazed, gable, pier, rail, sheet, type Block, type Cut, type Wall } from './santana605Fronts.ts';

// Rua Sousa Refoios and Rua Aires de Campos, 2026 (ticket 608): openings and relief of the volumes in scripts/town/sousa608.mjs.
// Street View of June and September 2026, +-0.3 m where a wall was seen from two places. Dossier: dossiers/today/rua-sousa-refoios/608
const STONE = { frame: 'limeCream', w: .2 }, PALE = { frame: 'white', w: .12 }, EDGE = { frame: 'limeGrey', w: .1 }, DARK = { frame: 'limeDark', w: .08 }, GREEN = { frame: 'doorGreen', w: .08 };
const grid = (cols: readonly (readonly [number, number])[], rows: readonly (readonly [number, number])[], pane: Cut[4], more?: Cut[5]): Cut[] => cols.flatMap(([a, b]) => rows.map(([y0, y1]): Cut => [a, b, y0, y1, pane, more]));
/** A slab out of the wall with a rail on it. */
const balcony = (w: Wall, a: number, b: number, y: number, d: number, finish: string, iron: string, h = .95) => { w.put(finish, a, b, y - .2, y, 0, d); rail(w, iron, a + .03, b - .03, y, d - .05, h); };
/** A solid parapet on a slab. */
const tray = (w: Wall, finish: string, a: number, b: number, y0: number, y1: number, d: number) => { w.put(finish, a, b, y0, y0 + .2, 0, d); w.put(finish, a, b, y0 + .2, y1, d - .12, d); for (const u of [a, b - .12]) w.put(finish, u, u + .12, y0 + .2, y1, 0, d - .12); };
/** A tiled hip roof on a block that leans on the wall. */
const hood = (w: Wall, a: number, b: number, y: number, top: number, d: number) => { const { f } = w, m = (a + b) / 2 - w.l / 2, p = (u: number, v: number, z: number) => f.at(u - w.l / 2, v, z), up = f.out.clone().set(0, 1, 0); w.kit.material = 'tile';
  const r0 = f.at(m, top, 0), r1 = f.at(m, top, Math.max(.05, d - (b - a) / 2));
  w.kit.quad(p(a, y, d), p(b, y, d), r1, r1, f.out); w.kit.quad(p(b, y, d), p(b, y, 0), r0, r1, up); w.kit.quad(p(a, y, 0), p(a, y, d), r1, r0, up); };
const dormer = (w: Wall, a: number, b: number, y0: number, y1: number, top: number, d: number) => { const c = (a + b) / 2;
  w.put('white', a, b, y0, y1, -1.7, d); w.put('glass', c - .4, c + .4, y0 + .3, y1 - .1, d, d + .02); w.put('white', c - .04, c + .04, y0 + .3, y1 - .1, d + .02, d + .05); gable(w, 'white', c, (b - a) / 2, .05, y1, top - y1 - .1, -.1, d);
  w.kit.material = 'tile'; const at = (u: number, v: number, z: number) => w.f.at(u - w.l / 2, v, z), up = w.f.out.clone().set(0, 1, 0), e = .18;
  w.kit.quad(at(a - e, y1 - .05, d + e), at(c, top, d + e), at(c, top, -1.9), at(a - e, y1 - .05, -1.9), up); w.kit.quad(at(c, top, d + e), at(b + e, y1 - .05, d + e), at(b + e, y1 - .05, -1.9), at(c, top, -1.9), up); };

/** A stone post that ends in a half-round head. */
const headed = (w: Wall, finish: string, c: number, size: number, y0: number, y1: number, d: number) => { const h = size / 2, { f, kit } = w, n = w.detail ? 4 : 8, p = (u: number, v: number, z: number) => f.at(c + u - w.l / 2, v, d + z), back = f.out.clone().negate(), right = p(1, 0, 0).sub(p(0, 0, 0)).normalize(); w.put(finish, c - h, c + h, y0, y1 - h, d - h, d + h); w.put(finish, c - h - .04, c + h + .04, y1 - h - .1, y1 - h, d - h - .04, d + h + .04); kit.material = finish;
  const q = (k: number) => [-Math.cos(Math.PI * k / n) * h, y1 - h + Math.sin(Math.PI * k / n) * h] as const; for (let k = 0; k < n; k++) { const [a, v] = q(k), [b, z] = q(k + 1); kit.quad(p(a, v, h), p(b, z, h), p(b, z, -h), p(a, v, -h), right.clone().multiplyScalar(a + b).setY(h)); kit.tri(p(a, v, h), p(0, y1 - h, h), p(b, z, h), f.out); kit.tri(p(a, v, -h), p(b, z, -h), p(0, y1 - h, -h), back); } };
/** What closes a garden to a street that climbs from `g0` to `g1`: heights are over the pavement, and long walls step with it. */
export const street = (w: Wall, p: P, q: P, g0: number, g1: number) => { const s = along(w, p, q), g = (u: number) => g0 + (g1 - g0) * u / s.l;
  const spans = (a: number, b: number) => { const n = Math.max(1, Math.round((b - a) / 3.5)); return Array.from({ length: n }, (_, i) => [a + (b - a) * i / n, a + (b - a) * (i + 1) / n] as const); };
  return { s, g,
    wall: (finish: string, a: number, b: number, h: number, cap?: string) => { for (const [u, v] of spans(a, b)) { const y = g((u + v) / 2) + h; s.put(finish, u, v, Math.min(g(u), g(v)) - .5, y, -.28, 0); if (cap) s.put(cap, u, v, y, y + .08, -.32, .04); } },
    post: (finish: string, c: number, size: number, h: number, head?: 'pointed' | 'round') => { if (head === 'round') headed(s, finish, c, size, g(c) - .5, g(c) + h, -.14); else if (head) pier(s, finish, c, size, g(c) - .5, g(c) + h, -.14); else { s.put(finish, c - size / 2, c + size / 2, g(c) - .5, g(c) + h, -.14 - size / 2, -.14 + size / 2); s.put(finish, c - size / 2 - .05, c + size / 2 + .05, g(c) + h, g(c) + h + .1, -.19 - size / 2, -.09 + size / 2); } },
    grille: (finish: string, a: number, b: number, h0: number, h1: number, solid = .05) => { for (const [u, v] of spans(a, b)) { const y = g((u + v) / 2); bars(s, finish, u, v, y + h0, y + h0 + solid, y + h1, -.14); } },
    sheets: (finish: string, a: number, b: number, h0: number, h1: number) => { for (const [u, v] of spans(a, b)) { const y = g((u + v) / 2); s.put(finish, u, v, y + h0, y + h1, -.17, -.12); } },
    hedge: (a: number, b: number, h0: number, h1: number, d = 1.3) => { for (const [u, v] of spans(a, b)) { const y = g((u + v) / 2); s.put('hedge', u, v, y + h0 - .4, y + h1, -.3 - d, -.24); } } }; };
/** Stone posts under a stone rail on a wall: a stout one every fourth. */
const posts = (s: Wall, a: number, b: number, y: number) => { const n = Math.max(1, Math.round((b - a) / 1.33)); s.put('limeCream', a, b, y, y + .07, -.33, .05); s.put('limeCream', a, b, y + .56, y + .7, -.28, .0);
  for (let i = 0; i <= n; i++) { const u = a + (b - a) * i / n, big = i % 3 === 0, h = big ? .24 : .12; s.put('limeCream', u - h, u + h, y + .07, y + (big ? .84 : .56), big ? -.36 : -.26, big ? .08 : -.02); } };

const ARCH = { rise: .48 }, LOW = { rise: .5 }, SIDE = { rise: .3 };
/** Stone round every opening with a round head: jambs, sill, hoop and key. */
const hoops = (w: Wall, s = .2) => { if (w.detail > 1) return; for (const [a, b, y0, y1, , m] of w.cuts) { const h = m?.rise; if (!h) continue; const c = (a + b) / 2, half = (b - a) / 2, n = w.detail ? 5 : 9, low = y0 < w.foot + 1.6;
  for (const u of [a - s, b]) { w.put('limeCream', u, u + s, low ? w.foot : y0, y1, 0, .07); w.put('limeCream', u - .05, u + s + .05, y1 - .05, y1 + .1, 0, .1); } if (!low) w.put('limeCream', a - s - .08, b + s + .08, y0 - .16, y0, 0, .12);
  const at = (k: number) => w.f.at(c - Math.cos(Math.PI * k / n) * (half + s / 2) - w.l / 2, y1 + Math.sin(Math.PI * k / n) * (h + s / 2), .035); w.kit.material = 'limeCream'; for (let k = 0; k < n; k++) w.kit.beam(at(k), at(k + 1), s, .07, w.f.out);
  w.put('limeCream', c - .1, c + .1, y1 + h - .02, y1 + h + s + .12, 0, .12); } };
const blue: Block = {
  stacks: [{ at: [683.5, 360.6], w: .7, d: 1.4, top: 117 }, { at: [682.4, 356.7], w: .6, d: .9, top: 116.3 }], lights: [[671.8, 348], [670.9, 348.8], [669.7, 350], [676.3, 351, .55], [671.5, 354]],
  cuts: {
    0: [[1.85, 2.95, 102.5, 104.5, 'door', { ...LOW, colour: 'lead' }], [4.35, 5.4, 103, 104.5, 'door', { ...LOW, colour: 'lead' }], [6.8, 7.8, 103.5, 104.5, 'casement', LOW], ...grid([[1.9, 2.9], [4.4, 5.35], [6.8, 7.75]], [[107.35, 108.8], [110.75, 112.25]], 'casement', ARCH)],
    1: [[1.65, 3.75, 104.05, 105, 'casement', { rise: .8 }], [1.65, 3.75, 106.7, 108.45, 'casement', { rise: .8 }], ...grid([[1.6, 2.5], [2.8, 3.65]], [[110.05, 112]], 'casement', { rise: .4 })],
    3: [[1.05, 1.95, 107.2, 108.5, 'casement', SIDE], [1.05, 1.95, 110.8, 112.2, 'casement', SIDE], [2.75, 3.6, 106.35, 108.2, 'door', { colour: 'white', frame: 'white', w: .1, raisedEntry: true, surveyedEntry: true }]],
    4: [[1, 1.95, 110.7, 112, 'casement', SIDE], [4.15, 4.9, 110.15, 111.9, 'door', { ...SIDE, colour: 'white', glazed: true }]],
    8: grid([[1.8, 2.9], [4.4, 5.5], [7.2, 8.2]], [[101.95, 104.35], [107.35, 108.8], [110.75, 112.25]], 'casement', ARCH),
    9: [[.95, 2.25, 101.85, 104.4, 'door', { ...LOW, rise: .62, colour: 'lead' }], ...grid([[1, 2.25]], [[106.6, 109.1], [110.6, 113]], 'casement', ARCH)] },
  skin: (w) => {
    hoops(w); const street = [0, 1, 8, 9].includes(w.id), side = w.id === 3 || w.id === 4; if (!street && !side && w.id !== 2) return;
    for (const y of [106.42, 109.72]) w.put('white', 0, w.l, y, y + .14, 0, .07); w.put('white', 0, w.l, side ? 113.25 : 114.05, side ? 113.5 : 114.35, 0, .25);
    if (w.id === 0) w.put('white', 0, .4, w.foot, 114.05, 0, .05); if (w.id === 9) for (const u of [0, w.l - .35]) w.put('white', u, u + .35, w.foot, 114.05, 0, .05);
    if (w.id === 1) { for (const u of [.5, w.l - .5]) w.put('white', u, u + .36, w.foot, 114.05, 0, .06); balcony(w, 1.35, 4.1, 109.98, .75, 'white', 'white'); balcony(w, 1.35, 4.1, 106.64, .75, 'white', 'white'); for (const y of [109.5, 106.16]) for (const u of [1.7, 3.5]) w.put('white', u, u + .22, y, y + .3, 0, .5); }
    if (w.id === 9) { balcony(w, .4, 2.8, 110.55, .7, 'white', 'white'); balcony(w, .4, 2.8, 106.55, .7, 'white', 'white'); gable(w, 'white', w.l / 2, 1.5, .5, 114.35, .9, -.3, .2); }
    // the terrace of no. 8288 leans on this wall lower down, so the town leaves it without openings: they are laid on it
    if (w.id === 4) for (const [a, b, y0, y1] of w.cuts) glazed(w, 'white', a, b, y0, y1 + .18, .03, 2);
    if (w.id === 3) for (let i = 0; i < 9; i++) w.put('white', 1.05 + i * .19, 2.7, 104.4 + i * .2, 104.6 + i * .2, .05, 1); },
};
/** The open terrace in front of the blue house, and the garage under a lower one before it. */
const deck: Block = { cuts: { 0: [[1.3, 1.95, 108.25, 109.45, 'casement', PALE]], 1: [[.65, 1.5, 106.3, 107.2, 'plain', PALE]], 2: [[.95, 3.55, 105, 107.15, 'door', { colour: 'white', frame: 'stoneOld', w: .25, blind: true }]] },
  skin: (w) => { const top = w.id === 0 || w.id === 4 ? 110 : w.id < 4 ? 107.75 : 0; if (!top) return; w.put('white', 0, w.l, top, top + .2, -.15, .12); rail(w, 'white', 0, w.l, top + .2, .05, .8, .14);
    // the garage itself is cream; the blue of the house ends at its corner, with a barred window
    if (w.id === 2 || w.id === 3) coat(w, 'limeCream', 0, w.l, w.foot, 107.75, .04); if (w.id === 1 && w.detail < 2) for (let u = .7; u < 1.5; u += .13) w.put('white', u, u + .025, 106.3, 107.2, .02, .05);
    if (w.id === 2) for (let y = 105.45; y < 107.1; y += .42) w.put('limeGrey', .95, 3.55, y, y + .03, 0, .03);
    if (w.id !== 0) return; const back = along(w, [685.8, 366.3], [689.7, 362.3]); back.put('white', 0, back.l, 110, 110.2, -.15, .12); rail(back, 'white', 0, back.l, 110.2, .05, .8, .14); back.put('white', 2, 3.3, 108.2, 109.6, 0, .04); glazed(back, 'white', 2.1, 3.2, 108.3, 109.5, .05, 2); } };

const villa: Block = {
  lights: [[706.3, 399.1], [710.1, 400.4]],
  cuts: {
    0: [...grid([[4.1, 5.2], [5.55, 6.6], [8.9, 9.95], [11.9, 13]], [[115.3, 116.6]], 'casement', PALE), ...grid([[5.2, 6.4], [8.8, 10]], [[112, 113.35]], 'casement', PALE), [11.95, 13.2, 110.85, 113.15, 'door', { ...PALE, colour: 'white' }]],
    1: [[1.4, 2.3, 115.7, 116.9, 'casement', PALE], [1.4, 2.35, 111.85, 113.5, 'casement', PALE]], 2: [[1.35, 2.25, 115.5, 116.8, 'casement', PALE]],
    4: [...grid([[1.65, 2.8], [4.65, 5.6], [6.05, 7]], [[114.95, 116.25], [111.7, 113.05]], 'casement', PALE), [1.8, 2.95, 109, 109.95, 'casement', PALE], [5.3, 6.4, 109.1, 110, 'casement', PALE]],
    5: [[.7, 1.8, 108.3, 110.4, 'door', { ...PALE, colour: 'limeDark', glazed: true }]] },
  skin: (w) => {
    if (w.id === 0) { // the garden wall: higher up the street, lower to the corner, where a small door stands under tiles; then along Rua Filipe Simões
      const n = street(w, [721, 393], [697.6, 385], 108.6, 106.3), s = n.s, e = street(w, [694.6, 386.9], [693.9, 402], 106.5, 107.1), f = street(w, [693.9, 402], [697.42, 414.24], 107.1, 107.4), c = street(w, [697.6, 385], [694.6, 386.9], 106.2, 106.4);
      for (const [q, a, b, y] of [[s, 0, 12.1, 110.65], [s, 12.1, 18.6, 109.24], [s, 18.6, s.l, 108.5], [e.s, 0, e.s.l, 108.5], [f.s, 0, f.s.l, 108.6]] as const) { q.put('white', a, b, 105.5, y, -.3, 0); posts(q, a, b, y); }
      const d = c.s; d.put('white', 0, d.l, 105.5, 108.5, -.3, 0); d.put('limeCream', .55, 2.1, 105.8, 108.45, 0, .1); d.put('limeSand', .8, 1.85, 106.35, 108.1, .1, .13); d.put('tile', .3, 2.35, 108.5, 108.62, -.35, .45); d.put('tile', .45, 2.2, 108.62, 108.74, -.35, .2);
    }
    if (w.id === 7) { // the way in from Rua Filipe Simões: a gate between two piers, a paved yard, a stair up to the terrace along the south side, a white wall to the pink neighbour
      const e = along(w, [693.9, 402], [698.45, 417.8]), stone = 'limeBlush', g = 107.65, [a, b] = [13.15, 16.1], cap = (c: number, top: number) => { e.put(stone, c - .2, c + .2, g - .6, top, -.34, .06); e.put('limeCream', c - .27, c + .27, top, top + .12, -.41, .13); };
      cap(12.93, 109.75); cap(16.32, 109.75); for (const [r, y0, y1] of [[.13, 0, .1], [.07, .1, .18], [.2, .18, .34], [.15, .34, .44], [.08, .44, .52]]) e.put('limeCream', 12.93 - r, 12.93 + r, 109.87 + y0, 109.87 + y1, -.14 - r, -.14 + r);
      e.put('ironGreen', a, b, g, 108.6, -.17, -.11); for (const [u0, u1, y0, y1] of [[a, b, 109.25, 109.32], [a, a + .06, 108.6, 109.25], [b - .06, b, 108.6, 109.25]]) e.put('ironGreen', u0, u1, y0, y1, -.17, -.11);
      if (w.detail < 2) { const { f, kit } = e, h = .65, s = w.detail ? .5 : .17; kit.material = 'ironGreen'; for (let u = a - h; u < b; u += s) for (const k of [0, 1]) { const u0 = Math.max(a, u), u1 = Math.min(b, u + h); if (u1 - u0 < .05) continue; const v = (q: number) => 108.6 + (k ? h - (q - u) : q - u); kit.beam(f.at(u0 - e.l / 2, v(u0), -.14), f.at(u1 - e.l / 2, v(u1), -.14), .03, .025, f.out); } }
      const n = along(w, [698.6, 417.2], [719.6, 411.7]); n.put('white', 0, n.l, 107.2, 111.1, -.12, .12); n.put('limeCream', 0, n.l, 111.1, 111.18, -.17, .17);
      // the terrace stands on a white wall at its foot, balustrades to either side of the stair
      const t = along(w, [706.1, 410.5], [707.6, 415]), top = 109.95, low = 108.5; const [s0, s1] = [1.5, 3.35];
      for (const [p, q] of [[0, s0], [s1, t.l]]) { t.put('white', p, q, low - .4, top, -.2, 0); if (q - p > .6) balusters(t, 'limeCream', p, q, top, -.22, .02, .8); } for (const u of [s0 - .12, s1 + .12]) { t.put('limeCream', u - .17, u + .17, low - .4, top + 1, -.28, .08); t.put('limeCream', u - .22, u + .22, top + 1, top + 1.08, -.33, .13); }
      const r = w.detail > 1 ? 4 : 9; for (let i = 0; i < r; i++) t.put('stoneBuff', s0 + .05, s1 - .05, low - .3, low + (top - low) * (i + 1) / r, -.35 - .28 * 9 * (i + 1) / r + 1.45, -.35 - .28 * 9 * i / r + 1.45); for (const u of [s0 - .1, s1 - .1]) for (let i = 0; i < 4; i++) t.put('white', u, u + .2, low - .4, low + .35 + i * .36, 1.1 - (i + 1) * .36, 1.1 - i * .36);
      sheet(w, 'limeSand', [[707.5, 414.7], [706.1, 410.5], [718.2, 407.6], [719.5, 411.6]], [top, top, 110.05, 110.05]);
    }
    if ([0, 1, 2, 3, 4, 9, 10, 7, 8].includes(w.id)) w.put('limeCream', 0, w.l, 117.35, 117.62, 0, .3);
    if (w.id === 0 || w.id === 4) for (const [a, b, y] of w.cuts) if (y > 114) w.put('white', a - .2, b + .2, y + 1.5, y + 1.6, 0, .1);
    if (w.id !== 5) return;
    w.put('white', 0, w.l, 110.55, 110.75, -.1, .12); balusters(w, 'white', 0, w.l, 110.75, -.15, .05, .85);
    for (const u of [.1, w.l / 2 - .12, w.l - .34]) w.put('white', u, u + .24, 110.75, 113.45, -.26, -.02); w.put('white', 0, w.l, 113.45, 113.65, -.3, .02); if (w.detail < 2) for (let u = .2; u < w.l; u += .7) w.put('white', u, u + .09, 113.65, 113.77, -1.5, .25);
    // the wall behind the terrace is a seam between two parts: its panes are laid on it
    const back = along(w, [704, 404.7], [705.8, 410.6]); for (const [y0, y1] of [[111.8, 113], [114.8, 116.1]]) { back.put('white', 2.2, 3.5, y0 - .12, y1 + .12, 0, .04); glazed(back, 'white', 2.3, 3.4, y0, y1, .05, 2); } back.put('limeCream', 0, back.l, 117.35, 117.62, 0, .3); },
};
const curved: Block = {
  stacks: [{ at: [745.5, 378.3], w: .6, d: .9, top: 122.4 }],
  rest: true, bare: true,
  cuts: {
    0: [[6, 7.2, 113.6, 115.2, 'casement', STONE], [2.7, 3.7, 112.6, 114.8, 'door', { ...STONE, colour: 'doorGreen', raisedEntry: true }]],
    1: [[3.1, 4.7, 112.9, 114.75, 'casement', STONE], [3.2, 4.6, 115.33, 117.35, 'casement', STONE], [7.1, 7.9, 112.6, 114.7, 'casement', STONE], [7.1, 8.1, 115.9, 117.2, 'casement', STONE]] },
  skin: (w) => {
    if (w.id === 0) { // from the villa's garden up to the gate of the next house
      const n = street(w, [739.4, 388.8], [758.5, 395.1], 110.1, 111.5), stone = 'limeCream'; n.wall('white', 0, 4.05, 1.5, stone); n.hedge(.3, 3.9, 1.5, 1.95, .9); for (const u of [4, 5.05]) n.post(stone, u, .25, 2.1); n.grille('ironGreen', 4.15, 4.9, .05, 1.95, 1.1);
      n.wall('white', 5.2, 8.9, 1.1, stone); n.grille('iron', 5.2, 8.9, 1.18, 2.05); n.post(stone, 9.1, .4, 2.45); n.post(stone, 10.3, .3, 2.45); n.grille('ironGreen', 9.3, 10.15, .1, 1.65, 1); n.s.put(stone, 8.8, 10.5, 113.1, 113.3, -.34, .06);
    }
    // the long eaves: the front has none, its gable covers the tiles
    if (w.id === 1 || w.id === 4) { const { f, kit } = w, p = (u: number, v: number, z: number) => f.at(u - w.l / 2, v, z), up = f.out.clone().set(0, 1, 0), y = 117.66; kit.material = 'tile'; kit.quad(p(0, y - .16, .32), p(w.l, y - .16, .32), p(w.l, y + .06, -.1), p(0, y + .06, -.1), up); w.put('tile', 0, w.l, y - .24, y - .16, .26, .34); w.put('white', 0, w.l, y - .3, y - .22, 0, .26); }
    if (w.id === 1) { // over the side balcony a gable of its own under tiles
      balcony(w, 2.55, 5.25, 115.3, .75, 'limeCream', 'ironGreen'); const { f, kit } = w, p = (u: number, v: number, z: number) => f.at(u - w.l / 2, v, z), up = f.out.clone().set(0, 1, 0), [a, c, b, e, t] = [2.35, 3.9, 5.45, 117.65, 119.2]; crown(w, 'white', 'white', [[a, e], [c, t], [b, e]], e - .1, .12, .12);
      kit.material = 'tile'; kit.quad(p(a - .25, e - .1, .35), p(c, t + .15, .35), p(c, t + .15, -2.1), p(a - .25, e - .1, .1), up); kit.quad(p(c, t + .15, .35), p(b + .25, e - .1, .35), p(b + .25, e - .1, .1), p(c, t + .15, -2.1), up); kit.material = 'tileOld'; const down = up.clone().negate(); kit.quad(p(a - .25, e - .16, .35), p(c, t + .09, .35), p(c, t + .09, 0), p(a - .25, e - .16, 0), down); kit.quad(p(c, t + .09, .35), p(b + .25, e - .16, .35), p(b + .25, e - .16, 0), p(c, t + .09, 0), down);
      for (const [q0, q1, v0, v1] of [[a - .25, c, e - .13, t + .12], [c, b + .25, t + .12, e - .13]]) { kit.material = 'tile'; kit.beam(p(q0, v0, .33), p(q1, v1, .33), .12, .08, f.out, [true, true]); } }
    if (w.id) return;
    // upper windows in stone frames with a low pierced parapet, between them a rose: a stone ring with a cross of bars
    for (const [a, b] of [[.85, 1.75], [6.1, 7.05]]) { w.put('limeCream', a - .24, b + .24, 116.28, 118, 0, .05); w.put('limeCream', a - .34, b + .34, 116.2, 116.34, 0, .16); glazed(w, 'white', a, b, 116.52, 117.75, .06, 2); w.put('white', a, b, 117.02, 117.07, .09, .13); if (w.detail < 2) { const { f, kit } = w, n = w.detail ? 3 : 6, s = (b - a) / n; kit.material = 'white'; for (let k = 0; k < n; k++) for (const [v, z] of [[116.54, 117.03], [117.03, 116.54]]) kit.beam(f.at(a + k * s - w.l / 2, v, .11), f.at(a + (k + 1) * s - w.l / 2, z, .11), .035, .03, f.out); } }
    { const { f, kit } = w, c = 3.95, y = 117.6, n = w.detail ? 8 : 16, at = (r: number, k: number, z: number) => f.at(c + Math.cos(2 * Math.PI * k / n) * r - w.l / 2, y + Math.sin(2 * Math.PI * k / n) * r, z); for (let k = 0; k < n; k++) { kit.material = 'dark'; kit.tri(f.at(c - w.l / 2, y, .03), at(.3, k, .03), at(.3, k + 1, .03), f.out); kit.material = 'limeCream'; kit.beam(at(.34, k, .04), at(.34, k + 1, .04), .12, .09, f.out, [true, true]); }
      if (w.detail < 2) { for (const [dx, dy] of [[1, 1], [1, -1]]) kit.beam(f.at(c - dx * .22 - w.l / 2, y - dy * .22, .05), f.at(c + dx * .22 - w.l / 2, y + dy * .22, .05), .07, .05, f.out); w.put('limeCream', c - .07, c + .07, y - .07, y + .07, .03, .09); } }
    { // the front stands before the tiles in a low curved gable: full shoulder to the left, a flare to the right
      const line: [number, number][] = [[-.15, 118.05], [.35, 118.65], [1, 119.1], [1.8, 119.4], [3.2, 119.75], [4.6, 120], [5.7, 119.55], [6.8, 118.95], [7.7, 118.45], [8.5, 118.15], [w.l + .15, 118.05]], { f, kit } = w, p = (u: number, v: number, z: number) => f.at(u - w.l / 2, v, z), up = f.out.clone().set(0, 1, 0), back = f.out.clone().negate(); crown(w, 'white', 'white', line, 117.5, .16, .2);
      for (let k = 1; k < line.length; k++) { const [a, v] = line[k - 1], [b, z] = line[k]; kit.material = 'tile'; kit.quad(p(a, v + .24, .42), p(b, z + .24, .42), p(b, z + .24, -.5), p(a, v + .24, -.5), up); kit.quad(p(a, v + .14, .42), p(b, z + .14, .42), p(b, z + .24, .42), p(a, v + .24, .42), f.out); kit.quad(p(b, 117.6, -.5), p(a, 117.6, -.5), p(a, v + .24, -.5), p(b, z + .24, -.5), back); kit.material = 'white'; const roof = (u: number) => Math.min(118.1 + .527 * u, 120.57 - .594 * (u - 4.7)) - .16; kit.quad(p(a, roof(a), .045), p(b, roof(b), .045), p(b, z + .05, .045), p(a, v + .05, .045), f.out); kit.quad(p(a, v + .15, .4), p(b, z + .15, .4), p(b, z + .15, .1), p(a, v + .15, .1), up.clone().negate()); } }
    w.put('white', 1.2, 5.2, 111.2, 112.55, 0, 1.7); for (const u of [1.2, 4.9]) w.put('white', u, u + .3, 112.55, 115.35, 1.4, 1.7); w.put('white', 1.1, 5.3, 115.35, 115.7, 0, 1.8); hood(w, .95, 5.45, 115.7, 117, 2); },
};
const dormers: Block = {
  stacks: [{ at: [759.8, 386.3], w: .8, d: .6, top: 122.8 }], lights: [[759.4, 380.9, .55], [755.4, 381.8]],
  rest: true,
  cuts: { 2: [],
    0: [...grid([[2, 2.85], [3.15, 4], [5.9, 6.8]], [[115.5, 117.8]], 'casement', STONE), ...grid([[1.9, 3], [3.5, 4.5], [5.1, 6.1], [6.7, 7.7]], [[113.5, 114.65]], 'plain', PALE)],
    1: [[1.2, 2.2, 116, 117.65, 'casement', STONE], [3.65, 4.75, 115.3, 117.75, 'casement', STONE], [6.3, 7.4, 116, 117.65, 'casement', STONE]] },
  skin: (w) => {
    if (w.id === 0) { // the grey gate, stone piers and dark sheets; the hedge of the corner
      const n = street(w, [739.4, 388.8], [761.1, 395.95], 110.1, 111.65), stone = 'limeCream'; n.sheets('slate', 11.1, 13.4, .06, 1.95); n.s.put('iron', 12.23, 12.27, n.g(12.2) + .06, n.g(12.2) + 1.95, -.11, -.1);
      n.wall('white', 13.9, 22.6, 1.35, stone); n.sheets('slate', 13.9, 22.6, 1.43, 1.95); for (const [u, a] of [[10.8, .5], [13.65, .5], [16.7, .36], [19.7, .36], [22.65, .36]]) n.post(stone, u, a, 2.35, 'round');
      // the pool in the front garden, level with the terrace round it
      const pool: P[] = [[753.8, 390.7], [758.4, 392.2], [757.4, 394.4], [752.9, 392.9]], edge: P[] = [[753.55, 390.3], [758.95, 392.05], [757.65, 394.85], [752.4, 393.1]]; sheet(w, 'white', edge, 111.68); sheet(w, 'water', pool, 111.71);
      for (const [p, q, a, b] of [[[761.1, 395.95], [763.6, 395.2], 111.65, 111.75], [[763.6, 395.2], [765, 393], 111.75, 111.7], [[765, 393], [766.1, 388.3], 111.7, 111.4]] as [P, P, number, number][]) { const c = street(w, p, q, a, b); c.wall('white', 0, c.s.l, .75); c.hedge(0, c.s.l, .75, 1.9, .9); }
    }
    if (w.id > 1) return; w.put('white', 0, w.l, 118.55, 118.75, 0, .1); w.put('white', 0, w.l, 119.3, 119.5, 0, .3);
    if (w.id) { balcony(w, 3.4, 5, 115.25, .6, 'limeCream', 'iron'); dormer(w, 3.7, 5.2, 119.3, 120.95, 121.75, .5); return; }
    balcony(w, 1.5, 8.1, 115.45, .95, 'white', 'iron', 1); dormer(w, 3.7, 5.3, 119.3, 121.05, 121.95, .5); for (const [a, b] of [[1.7, 4.3], [5.6, 7.1]]) w.put('limeCream', a, b, 118, 118.35, 0, .06); },
};
/** Two white blocks with green frames under a flat cornice; a broad rounded balcony on one, a short one on the other. */
const green: Block = {
  stacks: [{ at: [761.6, 363.8], w: .8, d: .8, top: 122.4 }], lights: [[760.1, 374.9], [758.8, 376.9], [765, 361]],
  cuts: {
    0: [...grid([[1.8, 3.2], [5.2, 6.8], [9.4, 11.1]], [[117, 118.65], [113.85, 115.25]], 'casement', GREEN), [9.6, 11.1, 110.6, 112.35, 'door', { ...GREEN, colour: 'limeDark' }]],
    4: grid([[.45, 2.2], [4.75, 6.85], [8.8, 10.5]], [[117, 118.6], [113.9, 115.2]], 'casement', PALE) },
  skin: (w) => {
    if (w.id === 0) { // concrete piers with green lattice and a gate of slanting bars
      const n = street(w, [766.6, 386.9], [775.5, 362.3], 111.35, 110.35), grey = 'limeGrey'; n.wall(grey, .4, 2.3, 1.3); n.wall(grey, 3.3, 6.7, 1.5); n.wall(grey, 7.9, 11.2, 1.2); for (const [u, a, h] of [[2.8, 1, 2.65], [7.3, 1.2, 2.6], [11.7, 1, 2.3], [15.2, .5, 2.3]]) { n.s.put(grey, u - a / 2, u + a / 2, n.g(u) - .5, n.g(u) + h, -.34, .04); n.s.put(grey, u - a / 2 - .05, u + a / 2 + .05, n.g(u) + h, n.g(u) + h + .08, -.38, .08); }
      for (const [a, b, h] of [[3.3, 6.7, 1.5], [7.9, 11.2, 1.2]]) { const y = n.g((a + b) / 2) + h, { f, kit } = n.s; for (const v of [y + .03, y + .97]) n.s.put('ironGreen', a, b, v, v + .05, -.17, -.11); for (const u of [a, (a + b) / 2 - .25, (a + b) / 2 + .2, b - .05]) n.s.put('ironGreen', u, u + .05, y, y + 1, -.17, -.11);
        if (w.detail < 2) { kit.material = 'ironGreen'; const step = w.detail ? .5 : .25; for (let u = a; u < b - .9; u += step) for (const k of [0, 1]) kit.beam(f.at(u + k * .9 - n.s.l / 2, y + .06, -.14), f.at(u + (1 - k) * .9 - n.s.l / 2, y + .96, -.14), .025, .02, f.out); } }
      n.grille('iron', 12.2, 13.53, .1, 2.15); n.grille('iron', 13.57, 14.9, .1, 2.15); if (w.detail < 2) { const { f, kit } = n.s, y = n.g(13.5), at = (u: number, v: number) => f.at(u - n.s.l / 2, y + v, -.1); kit.material = 'iron'; for (const k of [-1, 1]) for (const e of [0, .3]) kit.beam(at(13.55 + k * 1.3, 1.9 - e), at(13.55 + k * .05, .75 - e), .05, .03, f.out); }
    }
    if (w.id > 4) return; w.put('white', 0, w.l, 119.35, 119.55, 0, .3); if (w.id !== 0 && w.id !== 4) return;
    w.put('white', 0, w.l, 115.95, 116.08, 0, .07); const c = w.id ? 5.8 : 5.55, half = w.id ? 1.3 : 2.05, out = w.id ? .7 : 1, n = w.detail ? 3 : 6, y = 116.75;
    for (let i = 0; i < n; i++) { const d = out * i / n, e = out * (i + 1) / n, r = half * (1 - .35 * ((i + .5) / n) ** 3); w.put('white', c - r, c + r, y, y + .2, d, e); w.put('white', c - r, c - r + .1, y + .2, y + 1.05, d, e); w.put('white', c + r - .1, c + r, y + .2, y + 1.05, d, e); } w.put('white', c - half * .7, c + half * .7, y + .2, y + 1.05, out - .1, out); },
};
const UP = 119.25, MID = 116.25;
const flats: Block = {
  stacks: [{ at: [744.4, 418.2], w: 13.4, d: .8, top: 123.5, glass: true, along: [.998, -.06] }, { at: [740.1, 415.6], w: .6, d: 1, top: 123.9, along: [.94, .34] }, { at: [745.3, 422.8], w: 13.2, d: .8, top: 123.5, glass: true, along: [.998, -.06] }],
  cuts: {
    0: [[1.1, 3.6, 119.3, 120.1, 'plain'], [1.1, 3.6, 116.25, 116.95, 'plain']],
    2: [...grid([[2.25, 4.8], [7.3, 9.9], [10.3, 12.8]], [[UP, 121.4], [MID, 118.3], [113.05, 115.2]], 'plain', DARK), ...grid([[5.3, 6.6]], [[120.5, 121.3], [117.5, 118.25]], 'plain', DARK)],
    7: [...grid([[2.6, 3.4], [6.5, 7.35]], [[119.25, 121.3], [116.2, 118.2], [113.2, 115.15]], 'plain', DARK), ...grid([[8.4, 9.3]], [[120.65, 121.3], [117.6, 118.2], [114.55, 115.13]], 'plain', DARK)],
    9: [[.2, 3.1, 120.75, 121.25, 'plain'], [.2, 3.1, 117.75, 118.2, 'plain'], [.4, 2.8, 112.5, 115.2, 'door', { colour: 'limeDark', glazed: true }]] },
  skin: (w) => {
    if (w.id === 0) { // a white wall with a hedge over it, lower by steps down the street; an open path at the corner leads to the porch
      const n = street(w, [760, 408.5], [734.6, 399.3], 112.05, 110), s = n.s; for (const [a, b, y] of [[0, 8.7, 112.95], [8.7, 14, 112.7], [14, 19.5, 112.5], [19.5, s.l, 112.2]]) { s.put('white', a, b, 109.5, y, -.3, 0); if (a) s.put('hedge', a, b - .05, y - .4, y + 1.5, -1.7, -.35); }
      const k = street(w, [734.6, 399.3], [732.6, 403.6], 110, 110.4); k.s.put('white', 0, k.s.l, 109.5, 112.2, -.3, 0);
      const c = street(w, [765.5, 414.9], [762.4, 410], 112.6, 112.3); c.wall('white', 0, c.s.l, .8); const e = street(w, [768.3, 424], [765.5, 414.9], 113, 112.6); e.wall('white', 0, e.s.l, .8); e.hedge(0, e.s.l, .8, 1.8);
    }
    if ([0, 1, 8, 9, 10].includes(w.id)) { coat(w, 'slate', 0, w.l, w.foot, 122.6, .06); w.put('slate', 0, w.l, 122.6, 123.5, -.25, .06); } else if (w.id !== 2) w.put('white', 0, w.l, 122.6, 122.85, -.25, 0);
    if (w.id === 2) { const d = 1.3; w.put('white', -.1, w.l + .3, 122.3, 122.6, 0, d + .15);
      for (const y of [UP - .05, MID - .05]) { w.put('white', 0, w.l, y - .25, y, 0, d); rail(w, 'limeDark', .05, w.l - .05, y, d - .03, 1.1, .13); w.put('timber', .15, 1.25, y, y + 2.6, .02, .1); if (w.detail < 2) for (let k = 0; k < 12; k++) w.put('limeDark', .15, 1.25, y + .1 + k * .2, y + .16 + k * .2, .1, .12); } }
    if (w.id === 9) { w.put('doorMaroon', -1.4, 4.2, 116.1, 116.45, .06, 2.4); w.put('limeDark', -1.2, -.95, 112.4, 116.1, 2, 2.25); } },
};
const LEVELS = [121.7, 118.75, 115.9];
/** Flats with balconies that turn round the corner. */
const round: Block = {
  stacks: [{ at: [782.4, 397.1], w: 1.1, d: 1.1, top: 127.8 }, { at: [789.7, 395.6], w: 2.3, d: .7, top: 127.9 }], lights: [[789.4, 388.6, .5], [788, 392]],
  rest: true,
  cuts: {
    0: [...grid([[3.8, 5.9], [7.2, 8.1]], [[122, 123.15], [119.15, 120.3]], 'casement', EDGE), ...grid([[3.8, 5.9], [7.2, 8.1]], [[116.4, 117.6]], 'casement', EDGE), ...grid([[9.55, 10.75]], LEVELS.map((y) => [y + .03, y + 2.2] as const), 'casement', EDGE)],
    7: [...grid([[.15, 2.1]], [[121.1, 123], [118.3, 120], [115.45, 117.05]], 'plain', PALE), ...grid([[3.4, 8.1]], [[122.5, 124.1], [119.65, 121.25], [116.85, 118.1]], 'casement', EDGE), [3.4, 7.6, 114.1, 115.05, 'casement', EDGE]],
    8: LEVELS.map((y): Cut => [.35, 3.95, y + .03, y + 2.35, 'dark']) },
  skin: (w) => {
    if (w.id === 0) { // a hedge over a low white wall round the corner
      const line = [[779.9, 383.5, 111.3], [774.6, 394.1, 112.1], [775.5, 400.4, 112.6], [780.5, 404.1, 113.1], [786.7, 406.6, 113.5], [791.3, 408, 113.8]]; line.slice(1).forEach((q, i) => { const p = line[i], n = street(w, [p[0], p[1]], [q[0], q[1]], p[2], q[2]), a = i ? 0 : 1.4; n.wall('white', a, n.s.l, .55); n.hedge(a, n.s.l, .55, 2.4); if (i === 4) n.post('limeGrey', n.s.l, .4, 1.5); });
    }
    if (![0, 7, 8].includes(w.id)) return; const [a, b] = w.id === 0 ? [0, 2.5] : w.id === 7 ? [9.4, w.l] : [0, w.l];
    for (const y of LEVELS) { const d = w.id === 8 ? .75 : .45; w.put('white', a, b, y - .35, y + .02, 0, d); rail(w, 'white', a + .02, b - .02, y + .02, d - .06, .95, .14); if (w.id === 8) for (const u of [.5, 3.5]) w.put('white', u, u + .22, y, y + 2.5, .3, .52); }
    w.put('white', a, b, 124.75, 124.98, 0, w.id === 8 ? .85 : .55);
    if (w.id === 7) { w.put('white', 2.2, 2.75, w.foot, 124.9, 0, .25); coat(w, 'limeSmoke', .1, 2.15, 115, 124.3); }
    if (w.id === 0) { coat(w, 'limeSmoke', 8.6, 11.5, 115.9, 124.6); for (const y of LEVELS) balcony(w, 8.6, 11.5, y, .8, 'white', 'white'); } },
};
const SLABS = [122.5, 119.45, 116.45];
const long: Block = {
  stacks: [{ at: [807.1, 398.5], w: 2.4, d: .8, top: 128.5 }], lights: [[805.7, 401.4, .5]],
  rest: true,
  cuts: { 2: [], 0: [...grid([[6.65, 7.75], [8.9, 10.05], [12, 13.2], [14.35, 15.5]], [[123.1, 124.2], [120.4, 121.4], [117.6, 118.65]], 'casement', EDGE), ...grid([[1.1, 2.25], [4, 5.15], [17.5, 18.8]], SLABS.map((y) => [y + .2, y + 2.3] as const), 'casement', EDGE),
    [8.8, 10.1, 115.1, 116, 'casement', EDGE], [11.9, 13.2, 115.1, 116, 'casement', EDGE], [10.45, 11.5, 114.15, 116.05, 'door', { ...EDGE, colour: 'limeDark' }], [.15, 2.9, 114.12, 116.25, 'dark']] },
  skin: (w) => {
    if (w.id === 0) { // the drive under the house behind white bars; a low wall with a rail, and a wicket before the door
      const n = street(w, [794.2, 408.5], [812, 414.75], 113.9, 115.6); n.wall('white', -.1, 7, .8, 'limeGrey'); n.wall('white', 9.3, n.s.l, .8, 'limeGrey'); n.grille('limeGrey', 0, 7, .88, 1.32); n.grille('limeGrey', 9.4, n.s.l, .88, 1.32); n.grille('limeGrey', 7.7, 8.9, .1, 1.2); for (const u of [-.1, 7.4, 9.2]) n.post('limeGrey', u, .45, 1.35);
      const d = along(w, [794.2, 408.5], [795.7, 404.4]); bars(d, 'ironGreen', .2, d.l, 113.85, 113.9, 115.1); for (const [a, b] of [[.17, 1.5], [1.56, 2.88]]) bars(w, 'white', a, b, 114, 114.05, 115.4, -.1);
    } if (w.id) return;
    coat(w, 'limeSmoke', 0, 6.3, 116.6, 125.2); coat(w, 'limeSmoke', 16.4, 20.55, 116.6, 125.2); for (const y of SLABS) { tray(w, 'limeGrey', .02, 6.3, y, y + 1.38, 1.15); tray(w, 'limeGrey', 16.4, 20.55, y, y + 1.2, 1); }
    for (const y of [122.3, 119.3, 116.5]) w.put('limeGrey', 6.3, 16.4, y, y + .1, 0, .05); w.put('limeGrey', 10.1, 11.85, 116.15, 116.3, 0, .8); },
};
/** Cream flats of upright piers; the parapet hides the roof. */
const TOP = [122.95, 119.9], BARS = { frame: 'limeGrey', w: .07 };
const sunk = (w: Wall, a: number, b: number, floors: readonly number[]) => { for (const y of floors) { w.put('limeCream', a, b, y - .3, y + .35, 0, .7); rail(w, 'white', a + .02, b - .02, y + .35, .66, .65, .12); } for (const u of [a - .25, b]) w.put('limeCream', u, u + .25, w.foot, 127.5, 0, .75); w.put('limeCream', a, b, 125.9, 127.5, 0, .7); };
const piers: Block = {
  stacks: [{ at: [825.3, 407], w: 2.6, d: 1.7, top: 130.6, glass: true }, { at: [823.7, 411.7], w: 2.6, d: .9, top: 130.5, finish: 'brick' }, ...([[835, 412.3], [836.4, 411.5], [840.2, 411], [842.5, 404], [845, 399]] as P[]).map((at) => ({ at, w: .6, d: .7, top: 129.9 }))],
  lights: [[821, 404], [817.5, 408.5], [820.9, 409.8], [828.7, 406.8], [834, 408.7], [829.1, 412.7], [836.5, 415.3], [843.3, 401.8], [841.6, 406.2], [848.2, 403.4], [846.3, 408.8], [843.9, 415.5], [846.1, 404.5, .75], [843.7, 411.4, .75], [843, 413.3, .75]],
  bare: true,
  cuts: {
    15: [[5.4, 6.8, 116.65, 118.85, 'door', { ...BARS, colour: 'limeDark', glazed: true }], ...grid([[3.75, 5.15], [6.25, 7.5]], [[123.7, 125.25], [120.7, 122.2]], 'casement', BARS), ...grid([[.6, 2], [10.2, 11.7]], [[122.98, 125.1], [119.93, 122.1], [116.95, 119]], 'casement', BARS)],
    17: [...grid([[1.55, 2.95]], [[123.7, 125.3], [120.7, 122.2]], 'casement', BARS), ...grid([[5.7, 7.3]], [[122.98, 125], [119.93, 122.05]], 'casement', BARS)],
    19: [[1.4, 2.2, 124.1, 125.1, 'casement', BARS], [1.4, 2.3, 120.1, 121.9, 'casement', BARS]],
    0: [...grid([[.8, 2.1], [12.1, 13.6]], [[122.98, 125], [119.93, 122]], 'casement', BARS), [5.15, 6.1, 123.65, 125, 'casement', BARS], [8.2, 9.7, 123.65, 125.1, 'casement', BARS], [15.9, 17.6, 123.7, 125.3, 'casement', BARS], [4.15, 4.8, 119.93, 122, 'door', { ...BARS, colour: 'doorRed' }], [7.6, 8.5, 119.93, 121.95, 'door', { ...BARS, colour: 'timber' }]] },
  skin: (w) => {
    if (w.id === 16) { // low garden walls with cream bars, a wicket, and a solid wall to the drive
      const n = street(w, [812, 414.7], [834, 422.5], 115.7, 117.65), stone = 'limeCream'; for (const [a, b] of [[.1, 9.7], [11.3, 16.6]]) { n.wall(stone, a, b, .5); n.grille('limeCream', a, b, .55, 1.15); } n.grille('limeCream', 9.9, 11.1, .1, 1.1); n.wall(stone, 16.9, 21.3, 1.35, 'limeGrey'); for (const u of [.1, 3.3, 6.5, 9.7, 11.3, 13.9]) n.post(stone, u, .32, 1.15); n.post(stone, 16.6, .6, 1.4);
      // low walls divide the gardens up to the house
      for (const u of [.1, 3.3, 6.5, 13.9, 17]) { const t = u / n.s.l, p: P = [812 + 22 * t, 414.7 + 7.8 * t], q: P = [p[0] + 1.05, p[1] - 3], c = street(w, p, q, n.g(u), n.g(u)); c.wall(stone, .2, c.s.l, .5); }
    }
    if (w.id === 0 || (w.id > 12 && w.id < 20)) w.put('limeCream', 0, w.l, 126.6, 127.5, -.2, .02);
    if (w.id === 15) { sunk(w, .25, 2.35, [...TOP, 116.9]); sunk(w, 9.5, 12.6, [...TOP, 116.9]); for (const [a, b] of [[2.9, 4.2], [7.8, 8.7]]) { w.put('limeOld', a, b, 116.6, 119.4, 0, .03); if (w.detail < 2) for (let y = 116.7; y < 119.3; y += .2) w.put('limeSand', a, b, y, y + .07, .03, .06); } }
    if (w.id === 17) { sunk(w, 5.1, 8.4, TOP); for (const u of [1.2, 3.05]) w.put('limeCream', u, u + .25, w.foot, 127.5, 0, .3); for (const y of TOP) { w.put('limeCream', 1.45, 3.05, y - .3, y + .35, 0, .25); rail(w, 'white', 1.47, 3.03, y + .35, .22, .5, .12); } }
    if (w.id === 19) { w.put('limeCream', 3.9, 5.15, w.foot, 128, 0, .45); w.put('limeTerra', 3.85, 5.2, 128, 128.12, -.05, .5); w.put('dark', 7.15, 7.5, 118.2, 125.7, 0, .02); }
    if (w.id === 0) { sunk(w, .3, 3.5, TOP); sunk(w, 11.1, 14.8, TOP); for (const u of [5, 6.9, 10.2, 15.3, 18.2]) w.put('limeCream', u - .12, u + .12, w.foot, 127.5, 0, .3); for (const y of [123.2]) w.put('dark', 19.3, 19.7, y, 125.6, 0, .02); } },
};
/** Garages in a row, a garden terrace on their roof. */
const garages: Block = {
  cuts: { 0: ([[.7, 4.2, 119.8], [4.8, 7.9, 119.75], [8.2, 10.6, 119.7], [10.75, 13.1, 119.65], [14.85, 17.85, 119.55]] as const).map(([a, b, y]): Cut => [a, b, y, 121.35, 'door', { colour: 'white' }]).concat([[13.35, 14.3, 119.6, 121.05, 'door', { colour: 'limeGrey' }]]).sort((a, b) => a[0] - b[0]) },
  skin: (w) => { if (w.id === 0) for (const [a, b, , y] of w.cuts) if (y > 121 && w.detail < 2) for (const k of [0, 1, 2]) w.put('limeDark', a, b, 121.45 + k * .14, 121.51 + k * .14, 0, .03);
    w.put('limeGrey', 0, w.l, 121.9, 122.25, -.2, .08); if (w.id < 2) rail(w, 'white', 0, w.l, 122.25, -.05, .75, 1.3); },
};
const carport: Block = { cuts: { 0: [[.4, 2, 109.85, 111.7, 'door', { colour: 'limeGrey' }]] }, skin: () => {} };
/** Columns under a tiled roof on the garden side of the villa. */
const loggia: Block = { cuts: {}, skin: (w) => { if (w.id) return; const d = 2.3; balusters(w, 'white', 0, w.l, 113.2, -.25, 0, .8);
  for (const u of [0, w.l / 2 - .15, w.l - .3]) w.put('white', u, u + .3, 113.2, 115.75, -.3, 0); w.put('white', -.1, w.l + .1, 115.75, 116, -d, .15); w.put('dark', .1, w.l - .1, 113.3, 115.7, -d + .05, -d + .1);
  const p = (u: number, y: number, z: number) => w.f.at(u - w.l / 2, y, z), up = w.f.out.clone().set(0, 1, 0); w.kit.material = 'tile'; w.kit.quad(p(-.25, 116, .35), p(w.l + .25, 116, .35), p(w.l + .1, 117.3, -d), p(-.1, 117.3, -d), up);
  w.kit.material = 'white'; w.kit.quad(p(w.l + .1, 116, .15), p(w.l + .1, 116, -d), p(w.l + .1, 117.3, -d), p(w.l + .1, 117.3, -d), w.f.out.clone().set(-w.f.out.z, 0, w.f.out.x).negate()); } };
const blank: Block = { cuts: {}, skin: () => {} };

export const BLOCKS608: Record<number, Block> = { 1179546819: blue, 490538759: deck, 1054876350: villa, 534997802: curved, 1369373736: dormers, 542661455: green, 372133754: flats, 1095681368: round, 1652419975: long,
  1957447936: piers, 1040666960: garages, 1821083495: carport, 1566294566: loggia, 1983594933: blank, 937827868: blank, 339237112: blank };
export const { relief: sousa608Relief, front: sousa608Front } = faces(BLOCKS608);
