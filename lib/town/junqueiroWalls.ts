import type { P } from './city.ts';
import { along, at, balcony, coat, entry, head, measuredFronts, rail, type Block, type Cut, type More, type Wall } from './deus611.ts';
import { oval, plate } from './vasco522.ts';
import { side } from './canoFronts.ts';

// Rua Guerra Junqueiro, second part, 2026 (ticket 543): openings and relief of the volumes in scripts/town/junqueiro543.mjs.
// Street View of June 2026, cameras solved against the laser, +-0.3 m. Rear walls are not seen from the street and stay plain.
const STONE = { frame: 'limeGrey', w: .14 }, WHITE = { frame: 'white', w: .14 }, PLAIN: More = {}, open = (more: More = {}): More => entry('white', more);
/** Windows of the same width about their axes, with the same sill and head. */
const row = (us: readonly number[], half: number, y0: number, y1: number, more: More = STONE) => at(us, half, y0, y1, more);
const pen = (w: Wall, v: P[], id = w.id) => side(w.kit, [v[id], v[(id + 1) % v.length]]).f;
/** A flat figure on the wall, its points from the left corner of the wall and in heights above the sea. */
const shape = (w: Wall, v: P[], finish: string, ring: [number, number][], d: number, deep = 0) => { w.kit.material = finish; plate(pen(w, v), ring.map(([u, y]) => [u - w.l / 2, y]), d, deep); };
/** A band along an arch over an opening: from its springing up. */
const hood = (w: Wall, v: P[], finish: string, u: number, half: number, y: number, rise: number, thick = .16, d = .07) => { if (w.detail > 1) return; const n = w.detail ? 4 : 8, p = (k: number, r: number): [number, number] => { const a = Math.PI * (1 - k / n); return [u + (half + r) * Math.cos(a), y + (rise + r) * Math.sin(a)]; };
  for (let k = 0; k < n; k++) shape(w, v, finish, [p(k, 0), p(k + 1, 0), p(k + 1, thick), p(k, thick)], d, .04); };
/** An upright body on any plan along the wall: points from left to right, first out of the wall. */
const prism = (w: Wall, v: P[], finish: string, pts: [number, number][], y0: number, y1: number) => { const f = pen(w, v), up = f.at(0, 1, 0).sub(f.at(0, 0, 0)), q = (i: number, y: number) => f.at(pts[i][0] - w.l / 2, y, pts[i][1]); w.kit.material = finish;
  for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]]; w.kit.quad(q(i - 1, y0), q(i, y0), q(i, y1), q(i - 1, y1), f.at(-(b[1] - a[1]), 0, b[0] - a[0]).sub(f.at(0, 0, 0))); }
  for (const y of [y0, y1]) for (let i = 1; i < pts.length - 1; i++) w.kit.tri(q(0, y), q(i, y), q(i + 1, y), y === y1 ? up : up.clone().negate()); };
/** The low wall of a front garden on the line of the pavement, `d` before the house, with its rail; `gate` is left open. */
const fence = (w: Wall, a: number, b: number, d: number, low: number, top: number, finish: string, gate: readonly [number, number], iron = 'iron') => { for (const [p, q] of [[a, gate[0]], [gate[1], b]]) if (q - p > .6) { w.put(finish, p, q, low, top, d - .22, d); w.put('limeGrey', p, q, top, top + .06, d - .26, d + .04); const f = along0(w, d - .11); rail(f, iron, p, q, top + .06, 0, .75, .16); } };
/** The same wall moved out by `d`. */
const along0 = (w: Wall, d: number): Wall => ({ ...w, cuts: [], put: (finish, u0, u1, y0, y1, d0, d1) => w.put(finish, u0, u1, y0, y1, d0 + d, d1 + d) });
/** The white cornice of the front; the other walls end in gables or in eaves of their own height. */
const eaves = (w: Wall, y: number) => w.id || w.put('white', -.02, w.l + .02, y - .28, y, 0, .24);

/** A low cellar light behind bars. It stands under a window of the same storey, where the wall keeps one opening only. */
const vent = (w: Wall, u: number, half: number, y0: number, y1: number, bars: string) => { w.put('limeGrey', u - half - .08, u + half + .08, y0 - .08, y1 + .08, 0, .06); w.put('dark', u - half, u + half, y0, y1, .06, .07); if (w.detail < 2) for (let k = u - half + .06; k < u + half; k += .17) w.put(bars, k, k + .04, y0, y1, .07, .1); };

/** Nº 76: pink, five storeys from its garden; a bridge leads to the door. */
const pink: Block = {
  cuts: { 0: [[2, 2.95, 84.97, 86.95, 'door', entry('timberDark', STONE)], [2.28, 2.98, 88.95, 90.98, 'casement', STONE], [2.28, 2.98, 91.45, 93.15, 'casement', STONE], [2, 2.9, 82, 83.95, 'door', entry('timberDark', STONE)],
    ...row([4.65, 7.48, 10.2], .42, 82.75, 84), ...row([4.65, 7.48, 10.2], .42, 85.87, 87.12), ...row([4.65, 10.2], .42, 88.98, 90.25), ...row([4.65, 10.2], .42, 92.05, 93.3), [7.03, 7.93, 88.15, 90.3, 'casement', open(STONE)], [7.03, 7.93, 91.28, 93.35, 'casement', open(STONE)], ...row([4.65, 7.48, 10.2], .42, 80, 81.2)] },
  skin: (w) => { eaves(w, 95.15); if (w.id) return; coat(w, 'pink', 0, w.l, w.foot, 84.3, .03); w.put('limeOld', 0, w.l, 84.3, 84.5, 0, .06); w.put('limeGrey', 2.14, 3.12, 90.98, 91.45, 0, .05);
    for (const y of [88.15, 91.28]) { w.put('limeGrey', 5.65, 8.95, y - .16, y, 0, .85); w.put('limeBlush', 5.65, 8.95, y, y + .32, .72, .82); for (const u of [5.65, 8.85]) w.put('limeBlush', u, u + .1, y, y + .32, 0, .72); rail(w, 'iron', 5.7, 8.9, y + .32, .78, .62, .14);
      for (const u of [6.1, 8.3]) for (const [h, d] of [[.16, .7], [.32, .5], [.5, .28]]) w.put('limeGrey', u, u + .22, y - .16 - h, y - h, 0, d); }
    // the bridge: a slab on a side wall with a flat arch, and its parapets
    w.put('limeGrey', 1.55, 3.4, 84.72, 84.97, 0, 2.62); for (const u of [1.55, 3.22]) { w.put('limeBlush', u, u + .18, 84.35, 85.65, 0, 2.62); w.put('limeBlush', u, u + .18, w.foot, 84.35, 1.95, 2.62); w.put('limeGrey', u - .03, u + .21, 85.65, 85.72, 0, 2.66); }
    fence(w, .1, w.l, 2.62, w.foot, 84.55, 'limeBlush', [1.55, 3.4]); },
};
/** Nº 78: pale yellow, a stone stair to the door, two round lights with iron rays over it. */
const cream: Block = {
  cuts: { 0: [[.85, 1.65, 84.98, 87.15, 'door', entry('timberDark', STONE)], ...row([3.87, 6.65, 9.35], .52, 82.7, 84), ...row([3.87, 6.65, 9.35], .52, 85.87, 87.15), ...row([6.65], .52, 88.98, 90.27), ...[3.87, 9.35].map((u): Cut => [u - .5, u + .5, 88.1, 90.27, 'casement', open(STONE)]),
    ...row([3.87, 9.35], .52, 92.05, 93.3), [6.17, 7.13, 91.25, 93.3, 'casement', open(STONE)]] },
  skin: (w, v) => { eaves(w, 95.15); if (w.id) return; w.put('limeGrey', 0, w.l, 84.52, 84.68, 0, .07); for (const [a, b, y] of [[2.55, 5.25, 88.1], [8.05, 10.9, 88.1], [5.45, 8.2, 91.25]]) { balcony(w, 'limeGrey', 'iron', a, b, y, .9); for (const u of [a + .5, b - .7]) w.put('limeGrey', u, u + .2, y - .5, y - .16, 0, .5); }
    const n = w.detail ? 10 : 20; for (const y of [89.96, 93.1]) { shape(w, v, 'limeGrey', oval(1.2, y, .5, .5, n), .06, .06); shape(w, v, 'glass', oval(1.2, y, .37, .37, n), .07); if (w.detail > 1) continue;
      for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4, r = i % 2 ? .5 : .75, c = Math.cos(t), s = Math.sin(t); shape(w, v, 'iron', [[1.2 + .02 * s, y - .02 * c], [1.2 + r * c + .02 * s, y + r * s - .02 * c], [1.2 + r * c - .02 * s, y + r * s + .02 * c], [1.2 - .02 * s, y + .02 * c]], .1); } }
    w.put('limeGrey', .45, 2.05, 84.98 - .25, 84.98, 0, 1.1); w.put('limeGrey', .45, 2.05, w.foot, 84.73, 0, 1.1); for (let i = 0; i < 4; i++) w.put('limeGrey', .45, 2.05, w.foot, 84.84 - .14 * i, 1.1 + .36 * i, 1.46 + .36 * i);
    for (const u of [.25, 2.05]) { w.put('limeGrey', u, u + .2, w.foot, 85.75, 0, 1.3); w.put('limeGrey', u, u + .2, w.foot, 85.25, 1.3, 2.56); } fence(w, 0, w.l, 2.56, w.foot, 84.8, 'limeGrey', [.25, 2.25]); },
};
/** Nº 80: grey, four axes; the two middle balconies have pointed heads over their doors. */
const grey: Block = {
  cuts: { 0: [...row([3.38, 6.7, 10.08, 13.33], .5, 82.7, 83.93), ...row([3.38, 6.7, 10.08, 13.33], .5, 85.75, 87.1), ...row([3.38, 13.33], .5, 88.9, 90.25), ...[6.7, 10.08].map((u): Cut => [u - .5, u + .5, 88, 90.2, 'casement', open(STONE)]), ...row([3.38, 6.7, 10.08, 13.33], .5, 91.95, 93.35), ...row([3.38, 6.7, 10.08, 13.33], .5, 80.1, 81.2)] },
  skin: (w, v) => { eaves(w, 95.1); if (w.id) return; for (const y of [84.55, 87.6]) w.put('limeGrey', 0, w.l, y, y + .1, 0, .05);
    for (const u of [6.7, 10.08]) shape(w, v, 'limeGrey', [[u - .75, 90.38], [u + .75, 90.38], [u + .7, 90.5], [u + .3, 90.66], [u, 90.98], [u - .3, 90.66], [u - .7, 90.5]], .08, .08);
    for (const [a, b] of [[4.6, 8.1], [8.5, 11.6]]) { w.put('limeGrey', a, b, 87.84, 88, 0, .95); w.put('limeAsh', a, b, 88, 88.62, .8, .92); for (const u of [a, b - .12]) w.put('limeAsh', u, u + .12, 88, 88.62, 0, .8); rail(w, 'iron', a + .05, b - .05, 88.62, .88, .35, .2); for (const u of [a + .6, b - .8]) w.put('limeGrey', u, u + .22, 87.35, 87.84, 0, .6); }
    w.put('limeGrey', .2, 1.5, w.foot, 84.6, 0, 2.75); fence(w, 0, w.l, 2.75, w.foot, 84.75, 'limeAsh', [.2, 1.5]); },
};
/** Nº 82: the villa in its garden. Blue glass in two slits on the side; two porches on single columns. */
const slit = { colour: 'azulejo', frame: 'white', w: .08, rise: .14 } as More;
const villa: Block = {
  cuts: { 0: [[2.95, 3.55, 85.6, 88, 'casement', WHITE], [4.1, 5.4, 85.6, 88, 'casement', WHITE], [5.95, 6.55, 85.6, 88, 'casement', WHITE], [3.95, 5.55, 89.2, 91.85, 'casement', open({ rise: .5 })]], 1: [[.5, .78, 90.3, 92.1, 'plain', slit], [1.02, 1.3, 90.3, 92.1, 'plain', slit]],
    2: [[.85, 1.85, 84.62, 87.9, 'door', entry('doorGreen')], ...row([4.4, 8.1], .46, 86.15, 87.75, { ...WHITE, rise: .28 })], 3: [[2.3, 3.4, 84.62, 87.6, 'door', entry('doorGreen')], ...row([8], .45, 86.1, 87.8, WHITE)], 7: [[.55, 1.35, 86.1, 87.5, 'casement', { ...WHITE, rise: .3 }]] },
  skin: (w, v) => { const trim = 'white', low = w.id ? 90.4 : 93.95; if (w.id === 0 || w.id === 2) w.put(trim, -.02, w.l + .02, low - .25, low, 0, .22);
    if (w.id === 0) { for (const u of [0, w.l - .35]) w.put(trim, u, u + .35, w.foot, 93.7, 0, .05); w.put(trim, 0, w.l, 88.55, 88.75, 0, .08); for (const [a, b, y0, y1] of [[2.6, 6.9, 85.25, 85.45], [2.6, 6.9, 88.14, 88.34], [3.45, 6.05, 92.55, 92.8]]) w.put(trim, a, b, y0, y1, 0, .14);
      for (const u of [3.6, 5.72]) w.put(trim, u, u + .2, 88.75, 92.6, 0, .07); hood(w, v, trim, 4.75, .8, 91.85, .5); balcony(w, trim, 'iron', 3.5, 6, 89.2, .7); for (const [a, b] of [[2.85, 3.65], [4, 5.5], [5.85, 6.65]]) rail(w, 'iron', a, b, 85.6, .1, 2.35, .16); }
    if (w.id === 2) { // the porch in the corner: one column, a tiled roof, tiles by the door
      w.put(trim, 2.25, 2.5, 84.6, 88.3, 1.15, 1.4); w.put(trim, 0, 2.65, 88.3, 88.6, 1.05, 1.45); w.put(trim, 2.25, 2.55, 88.3, 88.6, 0, 1.05); const f = pen(w, v), q = (u: number, y: number, d: number) => f.at(u - w.l / 2, y, d); w.kit.material = 'tile'; const up = q(0, 1, .6).sub(q(0, 0, 0)); w.kit.quad(q(0, 88.6, 1.65), q(2.85, 88.6, 1.65), q(2.1, 89.5, 0), q(0, 89.5, 0), up); w.kit.tri(q(2.85, 88.6, 1.65), q(2.85, 88.6, 0), q(2.1, 89.5, 0), up);
      w.put('limeSmoke', 0, 2.65, w.foot, 84.62, 0, 1.45); w.put('azulejo', .1, .7, 85.6, 87.2, 0, .03); for (const u of [4.4, 8.1]) { hood(w, v, 'limeGrey', u, .46, 87.75, .28, .2, .12); w.put('limeGrey', u - .1, u + .1, 88, 88.4, 0, .16); }
      const line = along(w, [-30.7, -437.5], [-40.3, -439.8]), b = 21; fence(line, -.3, b, .05, 82.5, 85.35, 'limeIce', [13.1, 14.5]); for (const u of [-.3, 4.4, 9, 12.75, 14.5, b]) line.put('white', u, u + .35, 82.5, 86.35, -.3, .1); rail(line, 'doorGreen', 13.1, 14.5, 84.3, -.1, 1.9, .12); line.put('limeIce', b + .35, 32, 82.5, 86.2, -.17, .05); line.put('limeGrey', b + .35, 32, 86.2, 86.28, -.2, .09); }
    if (w.id === 3) { w.put('limeSmoke', 1.2, 5.4, w.foot, 84.62, 0, 1.5); for (const u of [1.25, 5.1]) w.put(trim, u, u + .25, 84.62, 88.2, 1.2, 1.45); w.put(trim, 1.2, 5.4, 88.2, 88.45, 1.1, 1.5); for (const u of [1.2, 5.15]) w.put(trim, u, u + .25, 88.2, 88.45, 0, 1.1); w.put('azulejo', 3.7, 5, 84.9, 87.4, 0, .03);
      const f = pen(w, v), q = (u: number, y: number, d: number) => f.at(u - w.l / 2, y, d); w.kit.material = 'tile'; w.kit.quad(q(1, 88.45, 1.7), q(5.6, 88.45, 1.7), q(5.6, 89.15, 0), q(1, 89.15, 0), q(0, 1, .5).sub(q(0, 0, 0))); } },
};
/** Nº 126: three storeys on a terrace held by a yellow wall on the street; a bay with slanted ends and a loggia over it. */
const terrace: Block = {
  cuts: { 0: [[1.5, 3.9, 86.1, 87.3, 'casement', WHITE], ...row([5.75], .45, 86.1, 87.3, WHITE), ...row([5.75], .5, 89.1, 90.85, WHITE), ...row([5.75], .5, 92.95, 94.6, WHITE), [2.2, 3.7, 92.3, 94.65, 'casement', open(WHITE)]], 4: [...row([2], .5, 86.1, 87.3, WHITE), ...row([1.05, 2.95], .42, 89.1, 90.85, WHITE), ...row([1.05, 2.95], .42, 92.95, 94.6, WHITE)] },
  skin: (w, v) => { eaves(w, 96.05); if (w.id === 4) { for (const y of [91.15]) w.put('azulejo', .6, 3.4, y, y + 1.3, 0, .03); head(w, 'white', w.cuts.filter((c) => c[2] > 88), .2); }
    if (w.id) return; const bay: [number, number][] = [[1, 0], [1.9, .9], [4, .9], [4.9, 0]]; prism(w, v, 'yellow', bay, 88.15, 92.3); for (const [y0, y1] of [[88, 88.2], [91.1, 91.25], [92.2, 92.4]]) prism(w, v, 'white', bay.map(([u, d]) => [u + (u < 3 ? -.06 : .06), d && d + .07]), y0, y1);
    w.put('white', 2.05, 3.85, 89.1, 90.9, .9, .94); w.put('glass', 2.15, 3.75, 89.2, 90.8, .94, .96); w.put('white', 2.92, 2.98, 89.2, 90.8, .96, .98); w.put('azulejo', 2.1, 3.8, 91.35, 92.1, .9, .93);
    const f = pen(w, v), h = w.l / 2; for (const [a, b] of [[bay[0], bay[1]], [bay[2], bay[3]]]) { const at3 = (k: number, y: number, o: number) => { const n = [-(b[1] - a[1]), b[0] - a[0]], s = Math.hypot(n[0], n[1]); return f.at(a[0] + (b[0] - a[0]) * k + n[0] / s * o - h, y, a[1] + (b[1] - a[1]) * k + n[1] / s * o); }, out = at3(0, 0, 1).sub(at3(0, 0, 0)); for (const [finish, p, q, y0, y1, o] of [['white', .16, .84, 89.1, 90.9, .03], ['glass', .24, .76, 89.2, 90.8, .05]] as const) { w.kit.material = finish; w.kit.quad(at3(p, y0, o), at3(q, y0, o), at3(q, y1, o), at3(p, y1, o), out); } }
    // the loggia: a rail, two columns and its roof
    for (const u of [1.95, 3.8]) w.put('white', u, u + .15, 92.4, 95.05, .68, .83); prism(w, v, 'white', [[1, 0], [1.85, .95], [4.05, .95], [4.9, 0]], 95.05, 95.3); rail(w, 'iron', 1.95, 3.95, 92.4, .82, .8, .12);
    w.put('white', 5.05, 6.45, 91.15, 91.3, 0, .3); w.put('white', 5.05, 6.45, 94.85, 95, 0, .3); w.put('azulejo', 5.2, 6.3, 91.4, 92.6, 0, .03); for (const y of [89, 92.85]) rail(w, 'iron', 5.15, 6.35, y, .15, .6, .12);
    // the wall on the street, its gate, and the paved ground it holds up
    const s = along(w, [-140.4, -489.8], [-124.6, -484]), wall = (a: number, b: number) => { s.put('yellow', a, b, 80.8, 85, -.35, 0); s.put('white', a, b, 85, 85.2, -.42, .1); rail(along0(s, -.15), 'iron', a, b, 85.2, 0, .8, .16); for (let u = a + .5; u + 2 < b; u += 2.5) s.put('limeFaded', u, u + 2, 83.2, 84.6, 0, .03); };
    wall(0, 6.9); wall(8.9, s.l); for (const u of [6.9, 8.6]) { s.put('white', u, u + .3, 80.8, 85.6, -.4, .06); } rail(s, 'doorGreen', 7.2, 8.6, 82.4, -.1, 2.1, .12); s.put('doorGreen', 7.2, 8.6, 82.4, 83.4, -.16, -.12);
    s.put('limeGrey', .3, 6.9, 84.75, 85, -3, -.35); s.put('limeGrey', 8.9, s.l - .2, 84.75, 85, -2.9, -.35); for (let i = 0; i < 8; i++) s.put('limeGrey', 7.2, 8.6, 81, 82.6 + .3 * i, -2.9, -.5 - .3 * i); },
};
/** Nº 118: crimson, white pilasters at its left end, a round-arched loggia under an open terrace. */
const crimson: Block = {
  cuts: { 0: [...row([1.85], .58, 84.5, 85.9), ...row([1.85], .55, 88.07, 89.65), ...row([1.85], .55, 92, 93.9), ...row([5.95], .5, 84.6, 86), ...row([5.95], .5, 88.1, 89.65), ...row([5.95], .5, 91.7, 93.1)], 1: [[1.45, 2.25, 83.5, 85.95, 'door', entry('white', STONE)], [.95, 2.95, 88, 89.3, 'dark', { recess: 1.5, rise: 1 } as More]] },
  skin: (w, v) => { if (w.id > 1) { if (w.id > 2) eaves(w, 95.15); return; } if (!w.id) { eaves(w, 95.15); coat(w, 'limeOld', 0, w.l, w.foot, 84.1, .05); for (const u of [0, 3.25]) { w.put('white', u, u + .42, 84.1, 94.9, 0, .1); w.put('white', u - .05, u + .47, 94.5, 94.9, 0, .16); } shape(w, v, 'limeRaspberry', [[-.05, 95.1], [3.72, 95.1], [1.83, 96.3]], .1, .5); shape(w, v, 'white', [[-.1, 95.1], [1.83, 96.3], [3.77, 95.1], [3.77, 95.35], [1.83, 96.55], [-.1, 95.35]], .2, .3);
      for (const c of w.cuts.filter((c) => c[2] < 86)) { for (let u = c[0] + .18; u < c[1]; u += .22) w.put('white', u, u + .03, c[2], c[3], .03, .06); for (let y = c[2] + .2; y < c[3]; y += .22) w.put('white', c[0], c[1], y, y + .03, .03, .06); } return; }
    coat(w, 'limeOld', 0, w.l, w.foot, 84.1, .05); hood(w, v, 'white', 1.95, 1, 89.3, 1, .12, .05); const c = 1.95; w.put('limeRaspberry', c - 1, c + 1, 88, 88.95, -.1, .06); w.put('white', c - 1.08, c + 1.08, 88.95, 89.04, -.14, .12); for (let u = c - .8; u < c + .85; u += .27) w.put('dark', u, u + .1, 88.4, 88.5, .06, .07); w.put('white', .25, 3.45, 87.85, 88, 0, .4);
    for (const u of [.5, 1.3, 2.35, 3]) for (const [h, d] of [[.14, .32], [.28, .2]]) w.put('white', u, u + .2, 87.85 - h, 87.99 - h, 0, d); w.put('glass', c - .6, c + .6, 88.05, 90, -1.46, -1.42);
    w.put('white', -.05, w.l + .05, 90.5, 90.8, 0, .28); for (const [y0, y1] of [[90.85, 90.95], [91.6, 91.72]]) w.put('white', 0, w.l, y0, y1, -.05, .09); const n = w.detail ? 6 : 12, s = w.l / n; for (let i = 0; i < n; i++) { const [p, q] = i % 2 ? [91.58, 90.97] : [90.97, 91.58]; shape(w, v, 'white', [[s * i - .05, p], [s * i + .05, p], [s * (i + 1) + .05, q], [s * (i + 1) - .05, q]], .05, .08); } },
};
/** Nº 104-108: rose, arches at every level; the narrow ones above stand in pairs in a common frame. */
const pairs = [5.72, 7.12, 10.96, 12.36];
const arched: Block = {
  cuts: { 0: [[2, 3.1, 86.97, 89.3, 'door', entry('timberDark', { rise: .55 })], ...[6.42, 11.66].map((u): Cut => [u - 1.5, u + 1.5, 87.32, 89.25, 'casement', { rise: .75, frame: 'white' }]), [15, 16.1, 86.97, 89.3, 'door', entry('white', { rise: .55 })],
    ...row([2.5, 15.6], .5, 92.45, 93.85, { rise: .4 }), ...row(pairs, .52, 91.55, 93.85, { rise: .42 }), ...row([2.5, 15.6], .5, 96.8, 98.15, { rise: .4 }), ...row(pairs, .52, 95.9, 98.15, { rise: .42 })] },
  skin: (w, v) => { eaves(w, 99.75); if (w.id) return; w.put('limeOld', 0, .55, w.foot, 99.5, 0, .08); coat(w, 'limeOld', .55, w.l, w.foot, 87.3, .05); for (const y of [91.15, 95.4]) w.put('limeOld', 0, w.l, y, y + .16, 0, .09);
    for (const [u, half, y, rise] of [[2.55, .55, 89.3, .55], [6.42, 1.5, 89.25, .75], [11.66, 1.5, 89.25, .75], [15.55, .55, 89.3, .55]]) { hood(w, v, 'limeOld', u, half, y, rise, .24, .07); for (const s of [-1, 1]) w.put('limeOld', u + s * half - (s < 0 ? .24 : 0), u + s * half + (s > 0 ? .24 : 0), 86.9, y, 0, .07); if (half > 1) { w.put('white', u - half + .05, u + half - .05, 87.3, 87.95, -.1, .02); for (const s of [-.55, .55]) w.put('white', u + s - .06, u + s + .06, 87.3, y + rise * .9, -.1, .05); } }
    for (const y of [93.85, 98.15]) { for (const u of [2.5, 15.6]) { hood(w, v, 'limeOld', u, .5, y, .4, .2, .07); for (const s of [-.7, .5]) w.put('limeOld', u + s, u + s + .2, y - 1.4, y, 0, .07); w.put('limeOld', u - .75, u + .75, y - 1.58, y - 1.4, 0, .14); }
      for (const c of [6.42, 11.66]) { const low = y - 2.3; for (const u of [c - .7, c + .7]) hood(w, v, 'limeOld', u, .52, y, .42, .18, .07); for (const [a, b] of [[c - 1.42, c - 1.22], [c - .18, c + .18], [c + 1.22, c + 1.42]]) w.put('limeOld', a, b, low, y, 0, .07); w.put('limeOld', c - 1.5, c + 1.5, low - .16, low, 0, .18); for (const u of [c - .7, c + .7]) rail(w, 'iron', u - .55, u + .55, low, .14, .75, .11); } } },
};
/** Nº 84: cream, jets of water between the rows of windows, a passage behind an iron gate, two metal doors under a terrace. */
const jets: Block = {
  cuts: { 0: [...row([1.9, 4.9], .45, 85.7, 86.7), [2.95, 3.85, 84.6, 86.85, 'door', entry('doorRed')], [6.4, 7.5, 84.05, 87.15, 'dark', entry('dark', { recess: 1.6 })], ...row([1.9, 3.4, 4.9, 7], .5, 89.25, 90.4)], 1: [[.5, 1.85, 84.1, 86.75, 'door', entry('iron')], [2.3, 4.75, 84.1, 86.75, 'door', entry('slabHoney')]] },
  skin: (w, v) => { if (w.id === 1) { w.put('limeGrey', 0, w.l, 88.1, 88.42, 0, .1); rail(along0(w, -.05), 'iron', 0, w.l, 88.42, 0, .85, .13); w.put('glass', .65, 1.7, 85.3, 86.5, .0, .03); const b = along0(w, -2.4); for (const u of [1.1, 3.8]) { b.put('white', u - .6, u + .6, 88.4 + (u < 2 ? 0 : .8), 90.7, 0, .05); b.put('glass', u - .5, u + .5, 88.5 + (u < 2 ? 0 : .8), 90.6, .05, .07); } b.put('limeCream', 0, w.l, 92.3, 93.1, -.2, .12); b.put('limeGrey', 0, w.l, 93.1, 93.18, -.24, .17); return; }
    if (w.id === 0 || w.id === 9) { w.put('limeCream', -.03, w.l + .03, 92.3, 93.5, -.25, .03); w.put('limeGrey', -.06, w.l + .06, 93.5, 93.58, -.3, .07); }
    if (w.id) return; const a = .9, b = 5.9, m = 3.4; w.put('limeOld', a, b, 91.1, 92.2, 0, .05); w.put('limeGrey', a - .15, b + .15, 92.2, 92.34, 0, .18); w.put('limeGrey', a - .15, b + .15, 90.98, 91.1, 0, .12); w.put('limeGrey', m - .9, m + .9, 87.15, 87.33, 0, .6); rail(w, 'iron', 6.4, 7.5, 84.1, -.1, 2.9, .12);
    if (w.detail > 1) return; const n = w.detail ? 7 : 14; for (let i = 0; i < n; i++) shape(w, v, 'limeOld', oval(a + (b - a) * (i + .5) / n, 91.65, (b - a) / n * .42, .4, 8), .09, .05);
    for (const u of [1.9, 4.9]) { w.put('limeOld', u - .7, u + .7, 87.1, 87.4, 0, .05); for (const s of [-1, 1]) for (const [r, top] of [[.55, 88.45], [.27, 88.75]] as const) { const k = w.detail ? 3 : 6, arc = Array.from({ length: k + 1 }, (_, i): [number, number] => { const t = Math.PI * i / k; return [u + s * r / 2 * (1 - Math.cos(t)), 87.5 + (top - 87.5) * Math.max(0, Math.sin(t)) ** .6]; });
      for (let i = 1; i < arc.length; i++) { const [p, q] = [arc[i - 1], arc[i]]; shape(w, v, 'limeOld', [[p[0] - .05, p[1] - .02], [p[0] + .05, p[1] + .02], [q[0] + .05, q[1] + .02], [q[0] - .05, q[1] - .02]], .05, .05); } } }
    shape(w, v, 'limeOld', [[m - .12, 87.6], [m + .12, 87.6], [m + .36, 88.2], [m - .36, 88.2]], .07, .07); shape(w, v, 'limeOld', oval(m, 88.32, .3, .17, 8), .07, .07); },
};
/** Nº 86: blue-grey, two balconies on the left, the stair lit by two narrow windows one over the other. */
const slate: Block = {
  cuts: { 0: [...row([1.15, 4.3], .45, 85.3, 86.6), [6.45, 7.35, 84, 86.2, 'door', entry('timberDark', STONE)], [.7, 1.65, 87.9, 89.9, 'casement', open(STONE)], [.7, 1.65, 91.2, 93.2, 'casement', open(STONE)], ...row([4.3], .45, 88.5, 89.8), ...row([4.3], .45, 91.7, 93), [6.5, 7.45, 87.6, 89.8, 'casement', STONE], [6.5, 7.45, 90.9, 92.9, 'casement', STONE]] },
  skin: (w) => { eaves(w, 94.6); if (w.id) return; coat(w, 'limeSmoke', 0, w.l, w.foot, 84.7, .04); for (const y of [87.9, 91.2]) balcony(w, 'limeGrey', 'iron', .25, 2.45, y, .75); w.put('limeGrey', 6.2, 7.65, 86.45, 86.6, 0, .45); },
};
/** Nº 88: beige, flat on top; shelves on blocks under the middle pair, its attic set back a little. */
const beige: Block = {
  cuts: { 0: [[1.8, 3.5, 86.5, 87.6, 'casement', PLAIN], ...row([5.6, 7.75], .5, 86.5, 87.6, PLAIN), [9.75, 11.55, 84.8, 87.2, 'door', entry('doorGreen', { rise: .3 })], [1.8, 3.5, 89.5, 90.95, 'casement', PLAIN], ...row([5.6, 7.75], .52, 89.5, 90.95, PLAIN), [9.85, 11.5, 89.5, 90.95, 'casement', PLAIN], [1.8, 3.5, 93, 94.4, 'casement', PLAIN], ...row([5.6, 7.75], .52, 93, 94.4, PLAIN), [9.85, 11.5, 93, 94.4, 'casement', PLAIN],
    [13.7, 14.8, 88.7, 91.4, 'casement', PLAIN], [13.7, 14.8, 92.3, 94.4, 'casement', PLAIN], [13.8, 14.7, 84.8, 87, 'door', entry('doorGreen')]], 3: [...row([2, 5.5], .8, 89.5, 90.95, PLAIN), ...row([2, 5.5], .8, 93, 94.4, PLAIN)] },
  skin: (w) => { if (w.id !== 2) { w.put('limeTan', -.03, w.l + .03, 95.3, 96.5, -.25, .03); if (!w.id) w.put('limeTan', 11.8, w.l + .03, 94.45, 95.3, -.1, .12); w.put('limeGrey', -.06, w.l + .06, 96.5, 96.58, -.3, .07); } if (w.id) return; for (const y of [88.95, 92.45]) { w.put('limeGrey', 4.7, 8.65, y, y + .22, 0, .45); for (let k = 0; k < 4; k++) w.put('limeGrey', 4.95 + k * 1.06, 5.2 + k * 1.06, y - .28, y, 0, .32); } for (const y of [91.15, 94.6]) for (const [a, b] of [[1.55, 3.75], [9.6, 11.75]]) w.put('limeGrey', a, b, y, y + .14, 0, .5); w.put('limeTan', 4.2, 11.2, 95.2, 98.65, -5.5, -.3); w.put('limeGrey', 4.1, 11.3, 98.65, 98.8, -5.6, -.2); },
};
/** Nº 72-74: white, paired windows in common stone frames, a picture of the town in tiles and a crowned saint over it. */
const PAIRS = [[1.9, 2.8], [3.2, 4.1], [8.4, 9.3], [9.7, 10.6]] as const, wine: More = { frame: 'wine', w: .05 };
const tiles: Block = {
  cuts: { 0: [...PAIRS.map(([a, b]): Cut => [a, b, 84.7, 86.7, 'casement', wine]), ...PAIRS.map(([a, b]): Cut => [a, b, 88.62, 90.7, 'casement', { ...open(), ...wine }])] },
  skin: (w, v) => { eaves(w, 92.25); if (w.id) return; coat(w, 'limeGrey', 0, w.l, w.foot, 83.95, .05); for (const u of [0, w.l - .4]) w.put('limeGrey', u, u + .4, 83.95, 92, 0, .06); w.put('limeGrey', 0, w.l, 88.1, 88.25, 0, .06);
    for (const [a, b] of [[1.9, 4.1], [8.4, 10.6]]) { for (const [y0, y1] of [[84.7, 86.7], [88.62, 90.7]]) { for (const [p, q] of [[a - .24, a - .05], [a + .95, b - .95], [b + .05, b + .24]]) w.put('limeGrey', p, q, y0, y1 + .05, 0, .07); w.put('limeGrey', a - .24, b + .24, y1 + .05, y1 + .3, 0, .09); w.put('limeGrey', a - .36, b + .36, y1 + .3, y1 + .42, 0, .22); } w.put('limeGrey', a - .32, b + .32, 84.5, 84.7, 0, .16); balcony(w, 'limeGrey', 'iron', a - .35, b + .35, 88.62, .55); }
    for (const c of [2.35, 3.65, 8.85, 10.15]) vent(w, c, .34, 83.15, 83.6, 'iron');
    picture(w, v, w.l / 2, 86.1); saint(w, v, w.l / 2, 89.75); },
};
/** The town on its hill over the river, in an oval; a scrolled blue border, and garlands of roses below it. */
function picture(w: Wall, v: P[], u: number, y: number) {
  const n = w.detail > 1 ? 12 : w.detail ? 24 : 48, lobes = (a: number, b: number, k: number): [number, number][] => Array.from({ length: n }, (_, i) => { const t = i * 2 * Math.PI / n, r = 1 + k * Math.abs(Math.cos(4 * t)) - k / 2; return [u + a * r * Math.cos(t), y + b * r * Math.sin(t)]; });
  shape(w, v, 'cobalt', lobes(1.42, 1.24, .1), .03, .03); shape(w, v, 'azulejoWhite', lobes(1.34, 1.16, .1), .04); shape(w, v, 'azulejo', oval(u, y + .06, 1.13, .93, n), .05); shape(w, v, 'azulejoWhite', oval(u, y + .06, 1.07, .87, n), .055); if (w.detail > 1) return;
  const put = (finish: string, pts: readonly (readonly [number, number])[], d = .062) => shape(w, v, finish, pts.map(([a, b]) => [u + a, y + .06 + b]), d);
  // hill, river, houses in rows, the tower of the university on top
  put('azulejoSky', [[-1, -.12], [-.5, .12], [.05, .33], [.5, .14], [1, -.12]]); put('azulejo', [[-.98, -.3], [.98, -.3], [.72, -.62], [.3, -.82], [-.3, -.82], [-.72, -.62]]); put('azulejoSky', [[-.85, -.42], [.85, -.42], [.8, -.47], [-.8, -.47]], .066);
  for (const [a, b, h] of [[-.8, -.22, .13], [-.58, -.2, .16], [-.36, -.22, .14], [-.14, -.2, .17], [.08, -.22, .15], [.3, -.2, .16], [.52, -.22, .14], [.72, -.22, .11], [-.46, -.02, .13], [-.24, .02, .15], [0, .04, .14], [.22, .02, .14], [.44, -.02, .12], [-.12, .2, .12], [.1, .2, .11]] as const) { put('azulejoWhite', [[a - .085, b - .05], [a + .085, b - .05], [a + .085, b + h * .6], [a - .085, b + h * .6]], .07); put('cobalt', [[a - .1, b + h * .6], [a + .1, b + h * .6], [a, b + h]], .072); }
  put('cobalt', [[-.045, .3], [.045, .3], [.045, .62], [0, .7], [-.045, .62]], .072);
  // a branch over the sky on the left
  for (const [a, b, r] of [[-.72, .34, .13], [-.55, .46, .14], [-.36, .58, .12], [-.84, .18, .1]] as const) put('cobalt', oval(a, b, r, r * .6, 8), .074);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const t = i / 5, a = s * (.25 + .85 * t), b = -1.2 + .32 * t * t; shape(w, v, i % 2 ? 'limeCoral' : 'rose', oval(u + a, y + b, .1, .085, 8), .07); shape(w, v, 'azulejoEmerald', oval(u + a + s * .08, y + b - .07, .06, .035, 6), .068); }
}
/** The queen saint: a pink mantle over a white robe, a veil and a crown, roses in her lap; flowers round the frame, a shield at her side. Large folds only. */
function saint(w: Wall, v: P[], u: number, y: number) {
  const put = (finish: string, pts: readonly (readonly [number, number])[], d: number) => shape(w, v, finish, pts.map(([a, b]) => [u + a, y + b]), d), box = (a: number, b: number): [number, number][] => [[-a, -b], [a, -b], [a, b], [-a, b]];
  shape(w, v, 'limeHoney', box(.76, 1.22).map(([a, b]) => [u + a, y + b]), .03, .03); put('azulejoWhite', box(.7, 1.16), .04); put('azulejoSky', box(.5, .96), .045); if (w.detail > 1) return;
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) put(['rose', 'limeCoral', 'azulejoEmerald'][i % 3], oval(s * .6, -1 + i * .25, .065, .065, 8), .05); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) put(['limeCoral', 'rose'][i % 2], oval(-.36 + i * .24, s * 1.06, .065, .06, 8), .05);
  put('limeSand', [[-.5, -.96], [.5, -.96], [.5, -.74], [-.5, -.7]], .05);
  put('pink', [[-.3, -.84], [.31, -.84], [.34, -.5], [.27, .02], [.23, .3], [.1, .42], [-.1, .42], [-.23, .3], [-.27, .02], [-.35, -.5]], .055); put('limeMadder', [[.12, -.84], [.31, -.84], [.34, -.5], [.27, .02], [.17, .2], [.2, -.4]], .058);
  put('azulejoWhite', [[-.15, -.82], [.12, -.82], [.15, -.3], [.1, .28], [0, .36], [-.1, .28], [-.17, -.3]], .06); put('limeAsh', [[-.02, -.82], [.05, -.82], [.05, -.1], [0, .1]], .063);
  put('pink', [[-.27, 0], [-.05, -.12], [.22, -.03], [.26, .08], [.05, .02], [-.24, .13]], .066); for (const [a, b] of [[-.06, -.02], [.03, -.05], [.1, 0]]) put('limeCoral', oval(a, b, .04, .04, 6), .07);
  put('azulejoWhite', [[-.13, .34], [.13, .34], [.12, .6], [.06, .7], [-.06, .7], [-.12, .6]], .066); put('limePeach', oval(0, .53, .065, .095, 10), .07); put('limeHoney', [[-.09, .67], [.09, .67], [.12, .82], [.05, .75], [0, .84], [-.05, .75], [-.12, .82]], .072);
  put('azulejoWhite', [[.28, -.82], [.45, -.82], [.46, -.6], [.27, -.6]], .06); put('cobalt', [[.3, -.78], [.37, -.83], [.44, -.78], [.43, -.63], [.31, -.63]], .064);
}
/** Nº 95: beige, fluted white pilasters between the axes, a red gate under a small loggia. */
const fluted: Block = {
  cuts: { 0: [[1.25, 2.3, 83.7, 86.5, 'door', entry('rust')]], 1: [...row([1.9, 5.4], .55, 86.8, 88.4), ...row([1.9], .55, 90.3, 91.9), [4.85, 5.95, 89.55, 91.9, 'casement', open(STONE)]] },
  skin: (w) => { if (w.id === 7) w.put('limeButter', 0, w.l, 87.5, 88.5, -.2, 0);
    if (w.id === 0) { w.put('white', -.05, w.l, 87.45, 87.6, 0, .2); for (const [a, b] of [[0, .45], [2.7, w.l]]) w.put('limeButter', a, b, 87.5, 89.4, -.35, 0); w.put('limeButter', 0, w.l, 89.36, 89.62, -.35, 0); w.put('limeGrey', -.1, w.l, 89.62, 89.76, -.45, .15); rail(w, 'rust', .45, 2.7, 87.6, -.2, .85, .12); }
    if (w.id !== 1) return; w.put('white', 0, w.l + .02, 93.67, 93.95, 0, .24); w.put('limeOld', 0, w.l, 85.4, 85.55, 0, .07); for (const u of [0, 3.35]) { w.put('white', u, u + .58, 85.55, 93.6, 0, .07); if (w.detail < 2) for (const k of [.06, .2, .34, .48]) w.put('limeOld', u + k, u + k + .05, 85.8, 93.2, .07, .1); w.put('white', u - .06, u + .64, 93.2, 93.6, 0, .14); }
    for (const c of [1.9, 5.4]) vent(w, c, .7, 84.1, 84.98, 'rust'); balcony(w, 'limeGrey', 'iron', 4.1, 6.6, 89.55, .9); for (const u of [4.4, 6.05]) for (const [h, d] of [[.2, .75], [.42, .5], [.65, .25]]) w.put('limeGrey', u, u + .24, 89.39 - h, 89.55 - h, 0, d); },
};
/** Nº 89: dark ochre tiles; nº 87 is a gate in the annex on its right, with a terrace over it. */
const ochre: Block = {
  cuts: { 0: [...row([1.25, 6.35], .5, 85, 86.35), [3.3, 4.25, 83.5, 86.4, 'door', entry('timberDark', STONE)], ...row([1.25, 6.35], .48, 88.1, 89.65), [3.3, 4.2, 87.6, 89.7, 'casement', open(STONE)]] },
  skin: (w) => { eaves(w, 91.55); if (w.id) return; coat(w, 'limeGrey', 0, w.l, w.foot, 84.1, .05); balcony(w, 'limeGrey', 'iron', 2.65, 4.85, 87.6, .7); for (const c of [1.3, 6.3]) vent(w, c, .3, 83.35, 83.8, 'iron'); for (let i = 0; i < 3; i++) w.put('limeGrey', 3.1, 4.45, w.foot, 83.5 - .2 * i, 0, .3 + .3 * i);
    const a = w.l + .02, b = w.l + 2.05; w.put('ochreOlive', a, a + .4, 81.5, 86.85, -3.3, 0); w.put('ochreOlive', b - .4, b, 81.5, 86.85, -3.3, 0); w.put('ochreOlive', a + .4, b - .4, 85.1, 86.85, -3.3, 0); w.put('doorGreen', a + .4, b - .4, 81.5, 85.1, -.3, -.25); w.put('limeGrey', a, b, 86.85, 87, -3.3, .1); rail(along0(w, 0), 'iron', a + .05, b, 87, 0, .85, .13); },
};
/** Nº 134: white tiles; two columns of faceted concrete balconies, and the last storey behind their roof. */
const facets: Block = {
  cuts: { 0: [[.5, 2, 82.5, 84.6, 'shop', { colour: 'doorGreen' }], ...[[2.5, 4], [4.2, 5.7], [6.4, 7.4], [8.9, 9.9]].map(([a, b]): Cut => [a, b, 82.5, 84.6, 'shop', { colour: 'doorGreen' }]), [10.15, 12, 81.35, 84.6, 'door', entry('slabHoney')], [12.45, 13.3, 81.35, 84.6, 'door', entry('doorGreen')], [13.55, 14.6, 82.6, 84.6, 'shop', { colour: 'doorGreen' }], [7.6, 8.7, 81.35, 84.5, 'door', entry('doorGreen')],
    ...[85.6, 88.6, 91.6].flatMap((y) => [...[.4, 12.75].map((a): Cut => [a, a + 1.75, y + 1.05, y + 2.2, 'casement', { frame: 'doorGreen', w: .07 }]), ...[3.3, 8.6].map((a): Cut => [a, a + 2.3, y + .08, y + 2.25, 'casement', { ...open(), frame: 'doorGreen', w: .07 }])]), ...[[1, 2.6], [3.6, 5.8], [8.9, 11.1], [12.4, 14]].map(([a, b]): Cut => [a, b, 95.55, 96.9, 'casement', { frame: 'doorGreen', w: .07 }])] },
  skin: (w, v) => { eaves(w, 97.25); if (w.id) return; w.put('concrete', 0, w.l, 84.85, 85.25, 0, .12); const plan = (a: number, d: number): [number, number][] => [[a, 0], [a + .75, d], [a + 3.7, d], [a + 4.45, 0]];
    for (const a of [2.35, 7.55]) { for (const y of [85.6, 88.6, 91.6]) { prism(w, v, 'concrete', plan(a, 1.5), y - .2, y + .02); const p = plan(a, 1.5), f = pen(w, v), h = w.l / 2; for (let i = 1; i < p.length; i++) { const [s, e] = [p[i - 1], p[i]], to = (q: [number, number]): P => { const c = f.at(q[0] - h, 0, q[1]); return [c.x, c.z]; }, g = along(w, to(s), to(e)); g.put(i === 2 ? 'concrete' : 'limeAsh', 0, g.l, y + .02, y + .98, -.1, 0); g.put('limeGrey', 0, g.l, y + .98, y + 1.05, -.12, .03); } } prism(w, v, 'concrete', plan(a, 1.5), 94.45, 94.7); }
    w.put('azulejoWhite', 0, w.l, 94.55, 94.75, 0, .2); for (const a of [2.35, 7.55]) { w.put('concrete', a + .75, a + 3.7, 94.7, 95.25, 1.38, 1.5); } },
};
/** The garage by nº 97: a dark gate under a flat terrace with a lattice parapet. */
const garage: Block = {
  cuts: { 0: [[.7, 3.25, 84.05, 86.1, 'door', entry('doorGreen')]] },
  skin: (w) => { if (w.id > 1) return; w.put('limeGrey', 0, w.l, 86.35, 86.65, 0, .12); w.put('limeGrey', 0, w.l, 86.65, 87, -.16, .02); w.put('limeGrey', 0, w.l, 88.05, 88.2, -.2, .06); const n = Math.round(w.l / .32), s = w.l / n; for (let i = 0; i <= n; i++) w.put('limeGrey', Math.max(0, s * i - .06), Math.min(w.l, s * i + .06), 87, 88.05, -.13, -.02); if (w.detail < 2) for (const y of [87.3, 87.65]) w.put('limeGrey', 0, w.l, y, y + .08, -.13, -.02); },
};
export const { front: junqueiroFront, relief: junqueiroRelief } = measuredFronts({ 177414128: pink, 295089717: cream, 654739910: grey, 439123343: villa, 709224143: terrace, 301682245: crimson, 1467026795: arched, 796067580: jets, 194890713: slate, 837287654: beige, 1716128775: tiles, 1061192909: fluted, 1921939326: ochre, 1527095565: facets, 530483916: garage });
