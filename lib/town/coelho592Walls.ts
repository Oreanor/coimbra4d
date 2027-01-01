import type { House, P } from './city.ts';
import type { Look } from './houses.ts';
import { along, at, coat, entry, measuredFronts, rail, sloped, type Block, type Cut, type More, type Wall } from './deus611.ts';

// Rua Coelho da Rocha, second part, the western row, 2026 (ticket 592): openings and relief of the volumes in scripts/town/coelho592.mjs.
// Street View of June 2026, +-0.3 m along the wall and in height. Rear walls are not seen from the street and stay plain.
const TAN: More = { frame: 'limeTan', w: .14 }, GREY: More = { frame: 'limeGrey', w: .14 }, deep: More = { recess: 1 };
const out = (w: Wall, d: number): Wall => ({ ...w, cuts: [], put: (finish, u0, u1, y0, y1, d0, d1) => w.put(finish, u0, u1, y0, y1, d0 + d, d1 + d) });
/** White shutters of slats in their frame on any wall, two leaves. */
const shut = (w: Wall, a: number, b: number, y0: number, y1: number, d: number, frame = 'limeTan') => { w.put(frame, a - .14, b + .14, y0 - .12, y1 + .14, d, d + .05); w.put('white', a, b, y0, y1, d + .05, d + .09);
  if (w.detail > 1) return; w.put('limeGrey', (a + b) / 2 - .02, (a + b) / 2 + .02, y0, y1, d + .09, d + .1); if (!w.detail) for (let y = y0 + .2; y < y1 - .1; y += .2) w.put('limeGrey', a + .1, b - .1, y, y + .03, d + .09, d + .1); };
/** Anything a fence can be drawn on: the wall of a house or the face of one. */
export type Ground = Pick<Wall, 'put' | 'detail'>;
/** One length of a fence, from `a` to `b` along the front: a wall, a pier, pipes one over another, or a gate of bars from `foot` up, its lower part `blind` or not. */
export type Bit = { a: number; b: number; top: number } & ({ is: 'wall'; of: string } | { is: 'pier'; of: string; cap?: number } | { is: 'pipes'; of: string; at: readonly number[] } | { is: 'gate'; of: string; foot: number; blind?: number; leaves?: number; flat?: true });
/** The fence of a house on the line of the pavement, `d` before its front; `low` is under the ground. Cameras solved against the corners of the houses and the laser of 2024, +-0.25 m. */
export const fence = ({ put, detail }: Ground, d: number, low: number, bits: readonly Bit[]) => { for (const t of bits) { const { a, b, top } = t;
  if (t.is === 'wall') { put(t.of, a, b, low, top, d - .2, d); put('limeGrey', a, b, top, top + .05, d - .23, d + .03); }
  else if (t.is === 'pier') { put(t.of, a, b, low, top, d - .32, d + .05); put('limeGrey', a - .03, b + .03, top, top + .06, d - .35, d + .08); if (t.cap) { put(t.of, a + .08, b - .08, top + .06, top + .06 + t.cap * .5, d - .24, d - .03); put(t.of, a + .2, b - .2, top + .06 + t.cap * .5, top + .06 + t.cap, d - .17, d - .1); } }
  else if (t.is === 'pipes') for (const y of t.at) put(t.of, a, b, y, y + .04, d - .13, d - .09);
  else { const n = t.leaves ?? 1, k = (b - a) / n; for (let i = 0; i < n; i++) { const p = a + k * i + .02, q = a + k * (i + 1) - .02; for (const y of [t.foot, top - .05]) put(t.of, p, q, y, y + .05, d - .14, d - .1); for (const u of [p, q - .05]) put(t.of, u, u + .05, t.foot, top, d - .14, d - .1);
      if (t.blind) put(t.of, p, q, t.foot, t.blind, d - .13, d - .11); if (detail > 1) continue;
      if (t.flat) for (let y = t.foot + .1; y < top - .08; y += .12) put(t.of, p, q, y, y + .06, d - .13, d - .11); else for (let u = p + .1; u < q; u += detail ? .3 : .12) put(t.of, u, u + .025, t.blind ?? t.foot, top, d - .13, d - .105); } } } };
/** A garden wall on any line from `p` to `q`: its top at places along it, `low` under the ground. */
export const bank = (kit: Wall['kit'], p: P, q: P, finish: string, low: number, tops: readonly (readonly [u: number, y: number])[], cap = true) => { const line = along({ kit, cuts: [], detail: 0 } as unknown as Wall, p, q); sloped(line, p, q, finish, tops.map(([u, y]) => [u, low, y, -.1, .1] as const)); if (cap) sloped(line, p, q, 'limeGrey', tops.map(([u, y]) => [u, y, y + .05, -.13, .13] as const)); };
/** White shutters over the windows of a wall that are cut in it. */
const shutters = (w: Wall, half: number, rows: readonly (readonly [u: number, y0: number, y1: number])[], frame: string) => { for (const [u, y0, y1] of rows) shut(w, u - half, u + half, y0, y1, -.06, frame); };
const under = (w: Wall, y: number) => w.put('limeOld', -.02, w.l + .02, y - .3, y - .05, 0, .28);
/** A slab with a rail on three sides. */
const slab = (w: Wall, a: number, b: number, y: number, d: number, finish: string, iron: string, from = 0) => { w.put(finish, a, b, y - .26, y, from, d); rail(w, iron, a + .04, b - .04, y, d - .04, .95, .15); if (w.detail > 1) return;
  for (const u of [a + .04, b - .065]) { w.put(iron, u, u + .025, y + .9, y + .95, 0, d - .04); if (!w.detail) for (let k = .15; k < d - .1; k += .2) w.put(iron, u, u + .025, y, y + .92, k, k + .025); } };

/** Nº 198: rose over a white cellar; the right half stands back behind a pier at the corner. */
const rose: Block = {
  cuts: { 1: [[4.8, 5.55, 60.35, 62.2, 'door', entry('white')], [8.1, 8.85, 64.7, 65.85, 'casement', GREY], [8.25, 8.85, 62.3, 63.05, 'casement', GREY], [9.2, 9.8, 62.3, 63.05, 'casement', GREY]], 0: [[1, 2.35, 57.95, 59.85, 'door', entry('white')], [3.95, 4.7, 59.15, 59.85, 'casement', { frame: 'white', w: .07 }], ...at([1.65], .62, 61.15, 62.35, GREY), ...at([1.65], .62, 64.25, 65.5, GREY), [3.17, 5.95, 60.33, 62.92, 'dark', deep], [3.17, 5.95, 63.36, 65.8, 'dark', deep]] },
  skin: (w) => { if (w.id === 2) return; under(w, w.id ? 66.35 : 66.5); coat(w, 'limeOld', 0, w.l, w.foot - .2, 60.25, .05); if (w.id) return;
    for (const [y0, y1] of [[60.33, 62.92], [63.36, 65.8]]) w.put('rose', 3.13, 5.99, y0 - .04, y1 + .04, -.99, -.95); w.put('limeOld', 5.95, w.l, 60.25, 66.2, 0, .03);
    shut(w, 3.95, 4.95, 61.25, 62.4, -.95, 'limeGrey'); shut(w, 4, 4.9, 63.38, 65.5, -.95, 'limeGrey'); slab(w, 2.85, 6.75, 63.34, .5, 'limeBlush', 'iron'); shutters(w, .62, [[1.65, 61.15, 62.35], [1.65, 64.25, 65.5]], 'limeGrey');
    fence(w, 3.5, 57.2, [{ is: 'gate', a: -.5, b: 2.35, top: 59.35, of: 'iron', foot: 58.45, leaves: 2 }, { is: 'pier', a: 2.45, b: 3.03, top: 59.7, of: 'limeGrey' }, { is: 'wall', a: 3.03, b: 6.14, top: 58.8, of: 'limeGrey' }, { is: 'pier', a: 3.78, b: 4.25, top: 59.7, of: 'limeGrey' }, { is: 'pier', a: 4.87, b: 5.41, top: 59.7, of: 'limeGrey' }, { is: 'pier', a: 6.14, b: 6.81, top: 59.7, of: 'limeGrey' },
      { is: 'pipes', a: 3.03, b: 6.14, top: 0, of: 'white', at: [59.05, 59.4] }, { is: 'gate', a: 6.81, b: 7.69, top: 59.6, of: 'rust', foot: 58.25 }, { is: 'pier', a: 7.69, b: 8.28, top: 59.7, of: 'limeGrey' }, { is: 'gate', a: 8.28, b: 10.3, top: 59.1, of: 'rust', foot: 58.1, leaves: 2 }]); },
};
/** Nº 206: its pair, white, over brown stone. */
const pale: Block = {
  cuts: { 3: [[5.28, 5.97, 60.55, 62.45, 'door', entry('white', TAN)], [2.68, 3.68, 64.75, 65.75, 'casement', TAN]], 0: [...at([4.6], .62, 61.2, 62.45, TAN), ...at([4.6], .62, 64.3, 65.55, TAN), [.42, 2.98, 60.4, 62.92, 'dark', deep], [.42, 2.98, 63.36, 65.8, 'dark', deep]] },
  skin: (w, v) => { if (w.id === 1) return; under(w, w.id === 3 ? 66.3 : 66.4); if (w.id !== 3) coat(w, 'rubbleWarm', 0, w.l, w.foot - .2, 60.3, .05); if (w.id === 3) shut(w, 2.68, 3.68, 64.75, 65.75, -.06); if (w.id) return;
    for (const [y0, y1] of [[60.4, 62.92], [63.36, 65.8]]) w.put('white', .38, 3.02, y0 - .04, y1 + .04, -.99, -.95);
    shut(w, 1.15, 2.2, 61.25, 62.45, -.95); shut(w, 1.2, 2.15, 63.38, 65.5, -.95); slab(w, -.45, 3.3, 63.34, .5, 'limeOld', 'white'); shutters(w, .62, [[4.6, 61.2, 62.45], [4.6, 64.3, 65.55]], 'limeTan');
    fence(w, 3.4, 57.6, [{ is: 'gate', a: -3.4, b: -1.12, top: 60.15, of: 'white', foot: 58.95, leaves: 2 }, { is: 'pier', a: -1.12, b: -.5, top: 60.25, of: 'white', cap: .35 }, { is: 'gate', a: -.5, b: .22, top: 60.05, of: 'white', foot: 58.9 }, { is: 'pier', a: .22, b: .8, top: 60.25, of: 'white', cap: .35 }, { is: 'wall', a: .8, b: 1.93, top: 60.2, of: 'white' },
      { is: 'wall', a: 1.93, b: 5.55, top: 59.5, of: 'white' }, { is: 'pier', a: 3.14, b: 3.55, top: 60.2, of: 'white' }, { is: 'pier', a: 4.28, b: 4.74, top: 60.2, of: 'white' }, { is: 'pipes', a: 1.93, b: 5.55, top: 0, of: 'iron', at: [59.7, 60] }]);
    // the white wall between this drive and nº 208, up to the yard
    const f = frameOf(v[0], v[1]); bank(w.kit, f(-3.25, -3.4), f(-3.25, 8.3), 'white', 57.6, [[0, 60.35], [5, 60.7], [11.7, 62.4]]); },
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
  cuts: { 0: [[.3, 2.45, 59.1, 61, 'door', entry('doorGreen')], ...at([1.25], .68, 62.25, 63.5, { frame: 'limeTan', w: .09 }), ...at([1.25], .68, 65.25, 66.45, { frame: 'limeTan', w: .09 })], 1: [[.3, 2.45, 59.1, 61, 'door', entry('doorGreen')]],
    4: [[3.8, 4.6, 64.75, 66.6, 'door', entry('timberDark', TAN)], [5.8, 6.55, 66.2, 66.95, 'casement', TAN], [8.45, 9.2, 66.2, 66.95, 'casement', TAN], [6.1, 6.95, 63.05, 63.9, 'casement', TAN], [8.5, 9.35, 63.05, 63.9, 'casement', TAN]] },
  skin: (w, v) => { if (w.id === 4) { under(w, 67.2); return; } if (w.id) return; w.put('limeOld', 0, w.l, 67.15, 67.45, 0, .3); band(w, 0, .57);
    const f = frameOf(v[0], v[1]); behind(w, f(2.83, 1.05), ring0(v, 4), [.9, 2.3], 'white', 'limeOld', false); fence(w, 3.2, 58.4, [{ is: 'pier', a: -.6, b: .2, top: 60.9, of: 'limeGrey' }, { is: 'gate', a: .2, b: 2.5, top: 60.85, of: 'doorGreen', foot: 59.65, blind: 60.3, leaves: 2 }, { is: 'pier', a: 2.5, b: 3.07, top: 60.9, of: 'limeGrey' }, { is: 'gate', a: 3.07, b: 5.5, top: 60.75, of: 'doorGreen', foot: 59.6, blind: 60.25, leaves: 2 }, { is: 'pier', a: 5.5, b: 5.75, top: 60.7, of: 'limeGrey' }, { is: 'wall', a: 5.75, b: 8.9, top: 60.3, of: 'limeGrey' }]); },
};
/** Nº 214: its pair in pale green, with a brown gate and a black one. */
const mint: Block = {
  cuts: { 0: [[.7, 2.6, 59.15, 61, 'door', entry('doorRed')]], 1: [[.35, 2.2, 59.15, 61, 'door', entry('iron')], ...at([1.6], .68, 62.25, 63.5, { frame: 'limeTan', w: .09 }), ...at([1.6], .68, 65.25, 66.45, { frame: 'limeTan', w: .09 })] },
  skin: (w, v) => { if (w.id === 4) { under(w, 67.1); return; } if (w.id === 1) { w.put('limeOld', 0, w.l, 67.05, 67.35, 0, .3); band(w, 2.28, w.l); coat(w, 'limeOld', 0, w.l, w.foot - .2, 61.35, .03); return; } if (w.id) return;
    const f = frameOf(v[0], v[1]); coat(w, 'limeOld', 0, w.l, w.foot - .2, 61.2, .03); behind(w, f(w.l, 1.05), ring0(v, 5), [.9, 2.35], 'limeCream', 'limeMint', true); },
};
/** A point `u` along and `v` behind the wall from a to b. */
function frameOf(a: P, b: P) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l; return (u: number, v: number): P => [a[0] + x * u + z * v, a[1] + z * u - x * v]; }
/** Nº 220: gates, a blue storey, a cream one behind a long balcony, and a ledge of tiles under the white top. */
const blue: Block = {
  cuts: { 1: [[4.2, 5, 66.5, 68.45, 'door', entry('timberDark', TAN)]], 3: [[1.55, 2.45, 67.3, 68.35, 'casement', TAN], [1.65, 2.55, 64.2, 65.05, 'casement', TAN]],
    0: [[.65, 2.7, 60.15, 62.2, 'door', entry('doorRed', { blind: true })], [3.5, 5.55, 60.15, 62.2, 'door', entry('slate')], ...at([1.65, 4.5], .6, 63.3, 64.5, TAN), ...at([1.65, 4.5], .55, 65.72, 67.5, { ...TAN, raisedEntry: true })] },
  skin: (w) => { if (w.id === 3) { if (w.detail < 2) for (const [a, b, y0, y1] of [[1.55, 2.45, 67.3, 68.35], [1.65, 2.55, 64.2, 65.05]]) { for (let u = a; u < b; u += .15) w.put('rust', u, u + .02, y0, y1, .1, .12); for (const y of [y0, y1 - .03]) w.put('rust', a, b, y, y + .03, 0, .12); } return; } if (w.id > 1 && w.id < 5) return; if (w.id) { w.put('limeOld', 0, w.l, 69.3, 69.55, 0, .25); return; } coat(w, 'limeLagoon', .25, w.l - .25, 62.75, 65.3, .03); coat(w, 'limeLagoon', 3.05, w.l - .25, w.foot - .2, 62.55, .03);
    for (const u of [0, w.l - .25]) coat(w, 'white', u, u + .25, 62.55, 68.4, .05); w.put('white', 0, w.l, 62.5, 62.75, 0, .07); coat(w, 'limeOld', 0, w.l, 68.6, 69.35, .02); w.put('limeOld', 0, w.l, 69.35, 69.62, 0, .3);
    slab(w, .05, w.l + .3, 65.7, .9, 'limeGrey', 'iron'); w.put('tile', -.1, w.l + .1, 68.36, 68.46, 0, .6); w.put('tile', -.1, w.l + .1, 68.46, 68.56, 0, .35); w.put('limeOld', -.1, w.l + .1, 68.26, 68.36, 0, .5);
    // the wooden gate on the left has three leaves with slats at the head, in a surround of bare stone
    coat(w, 'limeRose', .25, 3.05, w.foot - .2, 62.5, .03); if (w.detail < 2) { for (const u of [1.33, 2.01]) w.put('dark', u - .012, u + .012, 60.2, 62.15, -.05, .005); for (const u of [.72, 1.4, 2.08]) for (let y = 61.65; y < 62.1; y += .09) w.put('doorMaroon', u, u + .55, y, y + .05, -.05, .01); }
    fence(w, 3.3, 59.2, [{ is: 'pier', a: 7.4, b: 8.1, top: 60.95, of: 'limeGrey' }, { is: 'pier', a: 9.1, b: 9.8, top: 60.95, of: 'limeGrey' }]); },
};
/** Next to it: cream over stone, the left half back behind a pier, a long brown balcony. */
const cream: Block = {
  cuts: { 3: [[6, 6.6, 62.5, 64.25, 'door', entry('doorMaroon', TAN)], [3.74, 4.35, 66.3, 67.2, 'casement', TAN], [3.74, 4.35, 63.15, 64.2, 'casement', TAN]], 0: [...at([4.8], .72, 63.35, 64.5, TAN), ...at([4.8], .72, 66.25, 67.45, TAN), [.35, 3.35, 62.5, 65.1, 'dark', deep], [.35, 3.35, 65.48, 67.75, 'dark', deep]] },
  skin: (w, v) => { if (w.id === 1) return; w.put('dark', -.02, w.l + .02, 68.02, 68.22, 0, .3); if (w.id === 3) { w.put('white', 3.65, 4.45, 67.2, 67.4, 0, .1); return; } coat(w, 'limeTan', 0, w.l, w.foot - .2, 62.4, .05); if (w.id) return;
    for (const [y0, y1] of [[62.5, 65.1], [65.48, 67.75]]) w.put('limeCream', .31, 3.39, y0 - .04, y1 + .04, -.99, -.95);
    w.put('limeTan', 1.2, 2.6, 63.25, 64.75, -.95, -.9); w.put('timberDark', 1.34, 2.46, 63.4, 64.6, -.9, -.87); w.put('glass', 1.44, 2.36, 63.5, 64.5, -.87, -.85);
    w.put('limeTan', 1.2, 2.5, 65.48, 67.6, -.95, -.9); w.put('white', 1.3, 2.4, 65.48, 67.5, -.9, -.87); for (const u of [1.4, 1.9]) w.put('glass', u, u + .42, 65.95, 67.35, -.87, -.85); slab(w, -.6, 3.6, 65.45, .75, 'doorMaroon', 'iron'); const B = 'oxblood', f = frameOf(v[0], v[1]), y = 61.95, t = 62.5;
    // brown walls round the garden; the black gate shuts the drive to nº 224, whose brown wall climbs beside it in steps
    fence(w, 3.1, 60, [{ is: 'pier', a: -4.5, b: -3.85, top: 63.1, of: B }, { is: 'gate', a: -3.85, b: -1.4, top: 62.95, of: 'iron', foot: 61.75, leaves: 2 }, { is: 'pier', a: -1.4, b: -.7, top: 62.75, of: B }, { is: 'wall', a: -.7, b: 6.45, top: y, of: B }, ...[1.6, 4.2, 5.8].map((a) => ({ is: 'pier', a, b: a + .65, top: t, of: B }) as const), { is: 'pipes', a: -.7, b: 5.8, top: 0, of: 'iron', at: [62.1, 62.25, 62.4] }]);
    bank(w.kit, f(6.35, -3.1), f(6.35, 0), B, 60, [[0, t], [3.1, t]]); for (let i = 0; i < 6; i++) bank(w.kit, f(-4.2, -3 + 1.9 * i), f(-4.2, -3 + 1.9 * (i + 1)), B, 60, [[0, 62.75 + .11 * i], [1.9, 62.75 + .11 * i]], false); bank(w.kit, f(-4.4, -3), f(-4.4, 8.4), 'limeGrey', 60, [[0, 63.15], [11.4, 63.75]], false); },
};
/** Nº 224: cream, two doors on a balcony almost as long as the house. */
const plain: Block = {
  cuts: { 1: [[3.25, 4, 63.05, 65.05, 'door', entry('timberDark', TAN)]], 3: [[2, 2.8, 67.8, 68.6, 'casement', TAN], [2, 2.8, 65.1, 65.7, 'casement', TAN]], 0: [...at([1.95, 5.3], .55, 64.35, 65.5, TAN), ...at([1.95, 5.3], .55, 66.72, 68.45, { ...TAN, raisedEntry: true })] },
  skin: (w) => { if (w.id > 1) return; w.put('dark', -.02, w.l + .02, 69.42, 69.6, 0, .32); w.put('limeOld', -.02, w.l + .02, 69.2, 69.42, 0, .26); coat(w, 'limeTan', 0, w.l, w.foot - .2, 63.55, .05); if (w.id) return; w.put('white', 0, .25, w.foot, 69.2, 0, .07);
    slab(w, .75, 6.9, 66.7, .9, 'limeOld', 'iron'); fence(w, 3.5, 60.6, [{ is: 'wall', a: 0, b: 8.05, top: 62.88, of: 'limeCream' }, { is: 'pipes', a: 0, b: 8.05, top: 0, of: 'iron', at: [62.98, 63.2] }, { is: 'pier', a: 7.95, b: 8.4, top: 63.75, of: 'limeCream' }, { is: 'gate', a: 8.4, b: 8.95, top: 63.6, of: 'iron', foot: 62.1, flat: true }, { is: 'pier', a: 8.95, b: 9.75, top: 63.75, of: 'limeCream' }]); if (w.detail < 2) for (let u = .1; u < 7.9; u += w.detail ? .8 : .4) w.put('iron', u, u + .03, 62.9, 63.24, 3.37, 3.4); },
};
/** Its pair in a cold white; over the slope a dark attic with a strip of windows under a thin roof. */
const attic: Block = {
  cuts: { 0: [...at([2, 5.5], .6, 64.35, 65.5, TAN), ...at([2, 5.5], .6, 66.72, 68.45, { ...TAN, raisedEntry: true })] },
  skin: (w) => { if (w.id > 0 && w.id < 11) return; w.put('dark', -.02, w.l + .02, 69.42, 69.6, 0, .32); w.put('limeOld', -.02, w.l + .02, 69.2, 69.42, 0, .26); coat(w, 'limeTan', 0, w.l, w.foot - .2, 63.55, .05); if (w.id) return; w.put('white', w.l - .25, w.l, w.foot, 69.2, 0, .07);
    slab(w, .05, 6.55, 66.7, .9, 'limeOld', 'iron'); fence(w, 3.5, 61.2, [{ is: 'wall', a: 0, b: w.l - .45, top: 63.2, of: 'limeGrey' }, { is: 'pier', a: w.l - .45, b: w.l - .1, top: 63.5, of: 'limeGrey' }, { is: 'pipes', a: 0, b: w.l - .45, top: 0, of: 'iron', at: [63.3, 63.48] }]); if (w.detail < 2) for (let u = .1; u < w.l - .5; u += w.detail ? .8 : .4) w.put('iron', u, u + .03, 63.22, 63.5, 3.37, 3.4);
w.put('slate', 3.75, 7.15, 69.9, 71.35, -.95, -.9); w.put('glass', 3.9, 7, 70.55, 71.2, -.9, -.88); if (w.detail < 2) for (let u = 3.9; u <= 7; u += .62) w.put('dark', u - .03, u + .03, 70.55, 71.2, -.88, -.86); w.put('dark', 3.6, 7.3, 71.38, 71.5, -3.75, -.6); w.put('white', 3.7, 7.2, 71.5, 71.54, -3.65, -.7); },
};
const { front, relief } = measuredFronts({ 800381598: rose, 849764589: pale, 892384397: green, 465650899: mint, 1528225072: blue, 1038712279: cream, 1954581662: plain, 1461828079: attic });
export const coelhoRelief = relief;
/** The five axes of nº 203 on its wall to the street, in metres from the left. */
export const AXES = [3, 6.45, 9.35, 12.3, 15.9];
/** Half the width of its white strips: the windows fill them from side to side. */
export const STRIP = .75;
/** How far its white shutters are down, June 2026, by storey and axis. */
const SHUTTERS = [[1, 1, 0, 1, 1], [.5, 1, .95, 1, 0], [0, 1, .6, 1, .4], [.6, 0, .3, 0, 0]];
/** The four axes of nº 225 on its wall to the street in the two upper storeys, from the left, and how far the white shutters are down. */
const WIDE = [2.25, 5.66, 10.07, 13.7], DOWN = [[.3, 0, 1, .5], [1, 1, 1, 1]];
/** The measured houses of the western row, and two that keep their record: the axes of nº 203, and nº 194 without a cornice. */
export function coelhoFront(h: House, look: Look): Look {
  const own = front(h, look);
  if (h.front?.from !== 2026) return own;
  if (h.seed === 1419683859) return { ...own, cornice: undefined };
  // nº 227: the wall of brown stone on its southern end has the door at the head of the stair and no window
  if (h.seed === 873037256) return { ...own, holes: (s, i, l) => s.edge === 3 ? [] : own.holes(s, i, l) };
  if (h.seed === 592070109) return { ...own, holes: (s, i, l) => { const all = [...own.holes(s, i, l)].sort((a, b) => a.u - b.u); if (s.edge !== 2 || all.length !== 4) return all;
    // (the entrance stands left of the middle, between the two gates)
    if (!i) return all.map((o, k) => k === 2 ? { ...o, u: 7.95 - l / 2, half: .62 } : o).filter((_, k) => k !== 1);
    return all.map((o, k) => ({ ...o, u: WIDE[k] - l / 2, half: .9, ...DOWN[i - 1][k] ? { rollerDrop: DOWN[i - 1][k], rollerFinish: 'white' } : {} })); } };
  if (h.seed !== 1138704139) return own;
  return { ...own, railFinish: 'limeGrey', holes: (s, i, l) => { const all = own.holes(s, i, l); if (s.edge !== 2 || all.length !== 5) return all;
    return [...all].sort((a, b) => a.u - b.u).map((o, k) => { const u = AXES[k] - l / 2; if (!i && k === 2) return { ...o, u }; // (the entrance keeps its white frame)
      return { ...o, u, half: STRIP - .06, sill: false, frame: 'timberDark', ...SHUTTERS[i]?.[k] ? { rollerDrop: SHUTTERS[i][k], rollerFinish: 'white' } : {}, ...o.balcony ? { rail: [u - 1.4, u + 1.4] as const } : {} }; }); } };
}
