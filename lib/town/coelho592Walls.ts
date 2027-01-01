import type { House, P } from './city.ts';
import type { Look } from './houses.ts';
import { along, at, coat, entry, measuredFronts, rail, type Block, type Cut, type More, type Wall } from './deus611.ts';

// Rua Coelho da Rocha, second part, the western row, 2026 (ticket 592): openings and relief of the volumes in scripts/town/coelho592.mjs.
// Street View of June 2026, +-0.3 m along the wall and in height. Rear walls are not seen from the street and stay plain.
const TAN: More = { frame: 'limeTan', w: .14 }, GREY: More = { frame: 'limeGrey', w: .14 }, deep: More = { recess: 1 };
const out = (w: Wall, d: number): Wall => ({ ...w, cuts: [], put: (finish, u0, u1, y0, y1, d0, d1) => w.put(finish, u0, u1, y0, y1, d0 + d, d1 + d) });
/** White shutters of slats in their frame on any wall, two leaves. */
const shut = (w: Wall, a: number, b: number, y0: number, y1: number, d: number, frame = 'limeTan') => { w.put(frame, a - .14, b + .14, y0 - .12, y1 + .14, d, d + .05); w.put('white', a, b, y0, y1, d + .05, d + .09);
  if (w.detail > 1) return; w.put('limeGrey', (a + b) / 2 - .02, (a + b) / 2 + .02, y0, y1, d + .09, d + .1); if (!w.detail) for (let y = y0 + .2; y < y1 - .1; y += .2) w.put('limeGrey', a + .1, b - .1, y, y + .03, d + .09, d + .1); };
/** The low wall of a front garden on the line of the pavement, `d` before the house, with its piers; the gate is left open. */
const garden = (w: Wall, a: number, b: number, d: number, top: number, finish: string, gate: readonly [number, number] = [b, b], iron?: string) => { const low = Math.min(w.foot, top - 1) - 1.2;
  for (const [p, q] of [[a, gate[0]], [gate[1], b]]) if (q - p > .3) { w.put(finish, p, q, low, top, d - .2, d); w.put('limeGrey', p, q, top, top + .05, d - .24, d + .04); if (iron) rail(out(w, d - .1), iron, p + .05, q - .05, top + .05, 0, .5, .2); }
  for (const u of gate) if (gate[1] > gate[0]) { const s = u === gate[0] ? -1 : 0; w.put(finish, u + s * .32, u + (s + 1) * .32, low, top + .45, d - .28, d + .06); w.put('limeGrey', u + s * .32 - .03, u + (s + 1) * .32 + .03, top + .45, top + .52, d - .31, d + .09); } };
const under = (w: Wall, y: number) => w.put('limeOld', -.02, w.l + .02, y - .3, y - .05, 0, .28);
/** A slab with a rail on three sides. */
const slab = (w: Wall, a: number, b: number, y: number, d: number, finish: string, iron: string, from = 0) => { w.put(finish, a, b, y - .26, y, from, d); rail(w, iron, a + .04, b - .04, y, d - .04, .95, .15); if (w.detail > 1) return;
  for (const u of [a + .04, b - .065]) { w.put(iron, u, u + .025, y + .9, y + .95, 0, d - .04); if (!w.detail) for (let k = .15; k < d - .1; k += .2) w.put(iron, u, u + .025, y, y + .92, k, k + .025); } };

/** Nº 198: rose over a white cellar; the right half stands back behind a pier at the corner. */
const rose: Block = {
  cuts: { 0: [[1, 2.35, 57.95, 59.85, 'door', entry('white')], [3.95, 4.7, 59.15, 59.85, 'casement', { frame: 'white', w: .07 }], ...at([1.65], .62, 61.15, 62.35, GREY), ...at([1.65], .62, 64.25, 65.5, GREY), [3.17, 5.95, 60.33, 62.92, 'dark', deep], [3.17, 5.95, 63.36, 65.8, 'dark', deep]] },
  skin: (w) => { if (w.id === 2) return; under(w, w.id ? 66.35 : 66.5); coat(w, 'limeOld', 0, w.l, w.foot - .2, 60.25, .05); if (w.id) return;
    for (const [y0, y1] of [[60.33, 62.92], [63.36, 65.8]]) w.put('rose', 3.13, 5.99, y0 - .04, y1 + .04, -.99, -.95); w.put('limeOld', 5.95, w.l, 60.25, 66.2, 0, .03);
    shut(w, 3.95, 4.95, 61.25, 62.4, -.95, 'limeGrey'); shut(w, 4, 4.9, 63.38, 65.5, -.95, 'limeGrey'); slab(w, 2.85, 6.75, 63.34, .5, 'limeBlush', 'iron'); garden(w, -.1, 6.2, 2.1, 59.3, 'limeGrey', [4.4, 5.5]); },
};
/** Nº 206: its pair, white, over brown stone. */
const pale: Block = {
  cuts: { 0: [...at([4.6], .62, 61.2, 62.45, TAN), ...at([4.6], .62, 64.3, 65.55, TAN), [.42, 2.98, 60.4, 62.92, 'dark', deep], [.42, 2.98, 63.36, 65.8, 'dark', deep]] },
  skin: (w) => { if (w.id === 1) return; under(w, w.id === 3 ? 66.3 : 66.4); coat(w, 'rubbleWarm', 0, w.l, w.foot - .2, 60.3, .05); if (w.id) return;
    for (const [y0, y1] of [[60.4, 62.92], [63.36, 65.8]]) w.put('white', .38, 3.02, y0 - .04, y1 + .04, -.99, -.95);
    shut(w, 1.15, 2.2, 61.25, 62.45, -.95); shut(w, 1.2, 2.15, 63.38, 65.5, -.95); slab(w, -.45, 3.3, 63.34, .5, 'limeOld', 'white'); garden(w, .1, w.l, 2.4, 60.5, 'white', [.35, 1.35]); },
};
/** The wall behind the two balconies of nº 208 and nº 214, with the screen at its end and the balconies: rails, a blind middle, rails. `a` and `b` go from the inner corner to the open one. */
const behind = (w: Wall, inner: P, open: P, doors: readonly [number, number], blind: string, edge: string, flip: boolean) => {
  const b = flip ? along(w, open, inner) : along(w, inner, open), L = b.l, m = (p: number, q: number): [number, number] => flip ? [L - q, L - p] : [p, q], put = (f: string, p: number, q: number, y0: number, y1: number, d0: number, d1: number) => { const [s, t] = m(p, q); b.put(f, s, t, y0, y1, d0, d1); };
  put(edge, L - .02, L + 1.35, w.foot - .2, 66.1, -.22, 0);
  for (const [y, top, shade] of [[61.4, 63.55, 'glass'], [64.5, 66.6, 'glass']] as const) { const [p, q] = doors; put('limeTan', p - .12, q + .12, y, top + .12, 0, .05); put(shade, p, q, y, top, .05, .07); put('white', p, q, top - .3, top, .07, .11); if (w.detail < 2) put('timberDark', (p + q) / 2 - .04, (p + q) / 2 + .04, y, top - .3, .07, .1);
    const D = 1.3, E = L + 1.35; put('limeOld', 0, E, y - .2, y, 0, D); const g = 1.3, h = E - 1.5;
    put(blind, g, h, y, y + .85, D - .1, D); put('limeOld', 0, E, y + .85, y + .93, D - .12, D + .02); put('limeOld', E - .1, E, y, y + .12, 0, D); put('limeOld', E - .1, E, y + .85, y + .93, 0, D);
    if (w.detail < 2) { const gap = w.detail ? .36 : .13; for (const [s, t] of [[.05, g], [h, E]]) for (let u = s; u < t; u += gap) put('iron', u, u + .025, y, y + .86, D - .06, D - .035); for (let k = .1; k < D - .1; k += gap) put('iron', E - .06, E - .035, y + .12, y + .86, k, k + .025); } }
  // the ceiling under the eaves
  put('limeOld', 0, L + .2, 66.75, 66.95, 0, 1.4);
};
const ring0 = (v: P[], i: number): P => v[i];
/** One stone frame runs over the party wall from a window of nº 208 to one of nº 214. */
const band = (w: Wall, a: number, b: number) => { for (const [y0, y1] of [[62.25, 63.5], [65.25, 66.45]]) { w.put('limeTan', a, b, y0 - .12, y0, 0, .08); w.put('limeTan', a, b, y1, y1 + .1, 0, .06); } };
/** Nº 208: white, its balconies to the right over the green gates. */
const green: Block = {
  cuts: { 0: [[.3, 2.45, 59.1, 61, 'door', entry('doorGreen')], ...at([1.25], .68, 62.25, 63.5, { frame: 'limeTan', w: .09 }), ...at([1.25], .68, 65.25, 66.45, { frame: 'limeTan', w: .09 })], 1: [[.3, 2.45, 59.1, 61, 'door', entry('doorGreen')]] },
  skin: (w, v) => { if (w.id === 4) { under(w, 67.2); return; } if (w.id) return; w.put('limeOld', 0, w.l, 67.15, 67.45, 0, .3); band(w, 0, .57);
    const f = frameOf(v[0], v[1]); behind(w, f(2.83, 1.05), ring0(v, 4), [.9, 2.3], 'white', 'limeOld', false); garden(w, 0, 6.1, 2.1, 59.9, 'limeGrey', [1.1, 5.2]); },
};
/** Nº 214: its pair in pale green, with a brown gate and a black one. */
const mint: Block = {
  cuts: { 0: [[.7, 2.6, 59.15, 61, 'door', entry('doorMaroon')]], 1: [[.35, 2.2, 59.15, 61, 'door', entry('iron')], ...at([1.6], .68, 62.25, 63.5, { frame: 'limeTan', w: .09 }), ...at([1.6], .68, 65.25, 66.45, { frame: 'limeTan', w: .09 })] },
  skin: (w, v) => { if (w.id === 4) { under(w, 67.1); return; } if (w.id === 1) { w.put('limeOld', 0, w.l, 67.05, 67.35, 0, .3); band(w, 2.28, w.l); coat(w, 'limeOld', 0, w.l, w.foot - .2, 61.35, .03); return; } if (w.id) return;
    const f = frameOf(v[0], v[1]); coat(w, 'limeOld', 0, w.l, w.foot - .2, 61.2, .03); behind(w, f(w.l, 1.05), ring0(v, 5), [.9, 2.35], 'limeCream', 'limeMint', true); },
};
/** A point `u` along and `v` behind the wall from a to b. */
function frameOf(a: P, b: P) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l; return (u: number, v: number): P => [a[0] + x * u + z * v, a[1] + z * u - x * v]; }
/** Nº 220: gates, a blue storey, a cream one behind a long balcony, and a ledge of tiles under the white top. */
const blue: Block = {
  cuts: { 0: [[.65, 2.7, 60.15, 62.2, 'door', entry('shutter')], [3.5, 5.55, 60.15, 62.2, 'door', entry('slate')], ...at([1.65, 4.5], .6, 63.3, 64.5, TAN), ...at([1.65, 4.5], .55, 65.72, 67.5, { ...TAN, raisedEntry: true })] },
  skin: (w) => { if (w.id > 1 && w.id < 5) return; if (w.id) { w.put('limeOld', 0, w.l, 69.3, 69.55, 0, .25); return; } coat(w, 'limeLagoon', .25, w.l - .25, 62.75, 65.3, .03); coat(w, 'limeLagoon', 3.05, w.l - .25, w.foot - .2, 62.55, .03);
    for (const u of [0, w.l - .25]) coat(w, 'white', u, u + .25, 62.55, 68.4, .05); w.put('white', 0, w.l, 62.5, 62.75, 0, .07); coat(w, 'limeOld', 0, w.l, 68.6, 69.35, .02); w.put('limeOld', 0, w.l, 69.35, 69.62, 0, .3);
    slab(w, .05, w.l + .3, 65.7, .9, 'limeGrey', 'iron'); w.put('tile', -.1, w.l + .1, 68.36, 68.46, 0, .6); w.put('tile', -.1, w.l + .1, 68.46, 68.56, 0, .35); w.put('limeOld', -.1, w.l + .1, 68.26, 68.36, 0, .5); },
};
/** Next to it: cream over stone, the left half back behind a pier, a long brown balcony. */
const cream: Block = {
  cuts: { 0: [...at([4.8], .72, 63.35, 64.5, TAN), ...at([4.8], .72, 66.25, 67.45, TAN), [.35, 3.35, 62.5, 65.1, 'dark', deep], [.35, 3.35, 65.48, 67.75, 'dark', deep]] },
  skin: (w) => { if (w.id === 1) return; w.put('dark', -.02, w.l + .02, 68.02, 68.22, 0, .3); coat(w, 'limeTan', 0, w.l, w.foot - .2, 62.4, .05); if (w.id) return;
    for (const [y0, y1] of [[62.5, 65.1], [65.48, 67.75]]) w.put('limeCream', .31, 3.39, y0 - .04, y1 + .04, -.99, -.95);
    w.put('limeTan', 1.2, 2.6, 63.25, 64.75, -.95, -.9); w.put('timberDark', 1.34, 2.46, 63.4, 64.6, -.9, -.87); w.put('glass', 1.44, 2.36, 63.5, 64.5, -.87, -.85);
    w.put('limeTan', 1.2, 2.5, 65.48, 67.6, -.95, -.9); w.put('white', 1.3, 2.4, 65.48, 67.5, -.9, -.87); for (const u of [1.4, 1.9]) w.put('glass', u, u + .42, 65.95, 67.35, -.87, -.85); slab(w, -.6, 3.6, 65.45, .75, 'doorMaroon', 'iron'); garden(w, -.2, w.l, 1.5, 62.1, 'limeTerra', [.6, 1.7]); },
};
/** Nº 224: cream, two doors on a balcony almost as long as the house. */
const plain: Block = {
  cuts: { 0: [...at([1.95, 5.3], .55, 64.35, 65.5, TAN), ...at([1.95, 5.3], .55, 66.72, 68.45, { ...TAN, raisedEntry: true })] },
  skin: (w) => { if (w.id > 1) return; w.put('dark', -.02, w.l + .02, 69.42, 69.6, 0, .32); w.put('limeOld', -.02, w.l + .02, 69.2, 69.42, 0, .26); coat(w, 'limeTan', 0, w.l, w.foot - .2, 63.55, .05); if (w.id) return; w.put('white', 0, .25, w.foot, 69.2, 0, .07);
    slab(w, .75, 6.9, 66.7, .9, 'limeOld', 'iron'); garden(w, 0, w.l + 1, 1.8, 63.4, 'limeCream', [7.2, 8.2], 'iron'); },
};
/** Its pair in a cold white; over the slope a dark attic with a strip of windows under a thin roof. */
const attic: Block = {
  cuts: { 0: [...at([2, 5.5], .6, 64.35, 65.5, TAN), ...at([2, 5.5], .6, 66.72, 68.45, { ...TAN, raisedEntry: true })] },
  skin: (w) => { if (w.id > 0 && w.id < 11) return; w.put('dark', -.02, w.l + .02, 69.42, 69.6, 0, .32); w.put('limeOld', -.02, w.l + .02, 69.2, 69.42, 0, .26); coat(w, 'limeTan', 0, w.l, w.foot - .2, 63.55, .05); if (w.id) return; w.put('white', w.l - .25, w.l, w.foot, 69.2, 0, .07);
    slab(w, .05, 6.55, 66.7, .9, 'limeOld', 'iron'); garden(w, 0, w.l, 1.8, 63.6, 'limeGrey', undefined, 'iron');
w.put('slate', 3.75, 7.15, 69.9, 71.35, -.95, -.9); w.put('glass', 3.9, 7, 70.55, 71.2, -.9, -.88); if (w.detail < 2) for (let u = 3.9; u <= 7; u += .62) w.put('dark', u - .03, u + .03, 70.55, 71.2, -.88, -.86); w.put('dark', 3.6, 7.3, 71.38, 71.5, -3.75, -.6); w.put('white', 3.7, 7.2, 71.5, 71.54, -3.65, -.7); },
};
const { front, relief } = measuredFronts({ 800381598: rose, 849764589: pale, 892384397: green, 465650899: mint, 1528225072: blue, 1038712279: cream, 1954581662: plain, 1461828079: attic });
export const coelhoRelief = relief;
/** The five axes of nº 203 on its wall to the street, in metres from the left. */
export const AXES = [3, 6.45, 9.35, 12.3, 15.9];
/** The measured houses of the western row, and two that keep their record: the axes of nº 203, and nº 194 without a cornice. */
export function coelhoFront(h: House, look: Look): Look {
  const own = front(h, look);
  if (h.front?.from !== 2026) return own;
  if (h.seed === 1419683859) return { ...own, cornice: undefined };
  if (h.seed !== 1138704139) return own;
  return { ...own, holes: (s, i, l) => { const all = own.holes(s, i, l); return s.edge === 2 && all.length === 5 ? [...all].sort((a, b) => a.u - b.u).map((o, k) => ({ ...o, u: AXES[k] - l / 2 })) : all; } };
}
