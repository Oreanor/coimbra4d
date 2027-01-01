import type { P } from './city.ts';
import { along, at, balcony, coat, entry, head, measuredFronts, rail, sloped, spun, type Block, type Cut, type More, type Wall } from './deus611.ts';
import { oval, plate } from './vasco522.ts';
import { side } from './canoFronts.ts';
import { junqueiroGardens } from './junqueiroYard.ts';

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
const fence = (w: Wall, a: number, b: number, d: number, low: number, top: number, finish: string, gate: readonly [number, number], iron = 'iron', high = .75) => { for (const [p, q] of [[a, gate[0]], [gate[1], b]]) if (q - p > .6) { w.put(finish, p, q, low, top, d - .22, d); w.put('limeGrey', p, q, top, top + .06, d - .26, d + .04); const f = along0(w, d - .11); rail(f, iron, p, q, top + .06, 0, high, .16); } };
/** The floor of the sunk garden before the front and beside it (junqueiroYard.ts leaves the ground out over it); `end` is the side wall that holds the higher ground next to it. */
const sunk = (w: Wall, seed: number, end?: number) => { for (const g of junqueiroGardens) if (g.seed === seed) for (const [a, b, d0, d1] of g.beds) w.put('limeSmoke', a, b, g.floor - 1.1, g.floor, d0 - .05, d1); if (end) w.put('limeAsh', end - .02, end + .18, 78.2, 84.6, 0, 3.6); };
/** A stone stair at right angles to the front: a landing at the door, steps down to the pavement and a parapet on either side. It hangs over the garden. */
const perron = (w: Wall, v: P[], finish: string, [a, b]: readonly [number, number], top: number, deep: number, foot: number, out: number, rim: number) => { const n = Math.round((top - foot) / .19), step = (out - deep) / (n - 1); w.put('limeGrey', a, b, top - .2, top, 0, deep); for (let i = 1; i < n; i++) w.put('limeGrey', a, b, top - .19 * i - .3, top - .19 * i, deep + step * (i - 1), deep + step * i);
  const f = pen(w, v), q = (u: number, d: number): P => { const c = f.at(u - w.l / 2, 0, d); return [c.x, c.z]; }; for (const u of [a, b]) { const p = q(u, 0), e = q(u, out + .15), c = along(w, p, e); sloped(c, p, e, finish, [[0, top - .4, top + rim, -.1, .1], [deep, top - .4, top + rim, -.1, .1], [out + .15, foot - .5, foot + rim + .15, -.1, .1]]); } };
/** One side of a lyre of wrought iron, from the eye of its upper curl to that of the lower: out of the middle and over the rail, m. */
const LYRE: readonly P[] = [[.085, .6], [.1, .645], [.15, .65], [.17, .59], [.14, .52], [.07, .45], [.03, .38], [.03, .31], [.07, .24], [.14, .17], [.165, .1], [.14, .045], [.095, .055], [.085, .1]];
/** A flat bar of iron along a line of points, `d` out of the wall, seen from both sides; `t` is half its width. */
const bent = (w: Wall, v: P[], pts: readonly P[], d: number, t = .011) => { const f = pen(w, v), at = (u: number, y: number, e: number) => f.at(u - w.l / 2, y, d + e); w.kit.material = 'iron';
  for (let i = 1; i < pts.length; i++) { const [p, q] = [pts[i - 1], pts[i]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), x = (q[1] - p[1]) / l * t, h = -(q[0] - p[0]) / l * t;
    for (const e of [1, -1]) w.kit.quad(at(p[0] - x, p[1] - h, e * .012), at(q[0] - x, q[1] - h, e * .012), at(q[0] + x, q[1] + h, e * .012), at(p[0] + x, p[1] + h, e * .012), e > 0 ? f.out : f.out.clone().negate()); } };
/** Two curls back to back about `c`, tied in the middle, `high` from the eye of the lower to that of the upper. */
const lyre = (w: Wall, v: P[], c: number, y: number, d: number, high = .6) => { const k = high / .6, way = LYRE.filter((_, i) => !w.detail || i % 2 || i === LYRE.length - 1);
  for (const s of [1, -1]) bent(w, v, way.map(([u, h]): P => [c + s * u, y + h * k]), d); w.put('iron', c - .05, c + .05, y + .33 * k, y + .365 * k, d - .018, d + .018); };
/** The railings of nos. 76 and 78 by panorama pVpslgETW4HGfhpLAqMR9A, headings 142 and 200: an upright every 0.62 m and a lyre on every second. At no. 76 the uprights are spears that rise
 * over the rail, at no. 78 posts with a ring under it. */
const lyres = (w: Wall, v: P[], a: number, b: number, y: number, d: number, spears: boolean) => { const top = spears ? .53 : .5, n = 2 * Math.round((b - a) / 1.24);
  w.put('iron', a, b, y + .05, y + .08, d - .012, d + .012); w.put('iron', a, b, y + top - .035, y + top, d - .016, d + .016); if (w.detail > 1) return;
  for (let k = 0; k <= n; k++) { const c = a + .04 + (b - a - .08) * k / n, one = k % 2 === 1;
    if (spears) { w.put('iron', c - .011, c + .011, y, y + .74, d - .011, d + .011); bent(w, v, [[c, y + .72], [c, y + .78]], d, .034); bent(w, v, [[c, y + .78], [c, y + .86]], d, .014); if (one) lyre(w, v, c, y, d); }
    else if (one) lyre(w, v, c, y + .05, d, .36); else { w.put('iron', c - .015, c + .015, y, y + top, d - .015, d + .015); w.put('iron', c - .026, c + .026, y + .33, y + .37, d - .026, d + .026); } } };
/** A balcony of no. 78: a band of crosses below, posts over it and a lyre in the middle. */
const crossed = (w: Wall, v: P[], a: number, b: number, y: number, d: number) => { w.put('limeGrey', a, b, y - .16, y, 0, d); w.put('limeGrey', a + .1, b - .1, y - .28, y - .16, 0, d * .6); const l = a + .05, r = b - .05, e = d - .05;
  for (const [h, t] of [[.9, .02], [.36, .012], [.06, .012]] as const) { w.put('iron', l, r, y + h - .03, y + h, e - t, e + t); if (w.detail < 2 || h > .5) for (const u of [l, r - .03]) w.put('iron', u, u + .03, y + h - .03, y + h, 0, e); } if (w.detail > 1) return;
  const n = Math.round((r - l) / .21); for (let i = 0; i < n; i++) { const p = l + (r - l) * i / n, q = l + (r - l) * (i + 1) / n; bent(w, v, [[p, y + .06], [q, y + .33]], e, .007); bent(w, v, [[p, y + .33], [q, y + .06]], e, .007); }
  const m = 6; for (let i = 0; i <= m; i++) { const c = l + .015 + (r - l - .03) * i / m; if (i === m / 2) lyre(w, v, c, y + .37, e, .44); else w.put('iron', c - .012, c + .012, y, y + .9, e - .012, e + .012); }
  for (const u of [l, r - .024]) for (let k = 1; k < 4; k++) w.put('iron', u, u + .024, y, y + .9, e * k / 4 - .012, e * k / 4 + .012); };
/** A small iron gate between two piers on the line of a garden wall. */
const wicket = (w: Wall, a: number, b: number, d: number, low: number, top: number, finish: string, lean: number) => { for (const u of [a - .4, b]) { w.put(finish, u, u + .4, low, top, d - .4, d); w.put('limeGrey', u - .04, u + .44, top, top + .08, d - .44, d + .04); } rail(along0(w, d - .2), 'iron', a, b, lean + .1, 0, top - lean - .25, .12); };
/** The same wall moved out by `d`. */
const along0 = (w: Wall, d: number): Wall => ({ ...w, cuts: [], put: (finish, u0, u1, y0, y1, d0, d1) => w.put(finish, u0, u1, y0, y1, d0 + d, d1 + d) });
/** The white cornice of the front; the other walls end in gables or in eaves of their own height. */
const eaves = (w: Wall, y: number) => w.id || w.put('white', -.02, w.l + .02, y - .28, y, 0, .24);

/** A low cellar light behind bars. It stands under a window of the same storey, where the wall keeps one opening only. */
const vent = (w: Wall, u: number, half: number, y0: number, y1: number, bars: string) => { w.put('limeGrey', u - half - .08, u + half + .08, y0 - .08, y1 + .08, 0, .06); w.put('dark', u - half, u + half, y0, y1, .06, .07); if (w.detail < 2) for (let k = u - half + .06; k < u + half; k += .17) w.put(bars, k, k + .04, y0, y1, .07, .1); };

/** A hipped roof with its eaves from `a` to `b`, `d0` to `d1` out of the wall; `lean` ends its ridge at the wall behind it. */
const hip = (w: Wall, v: P[], finish: string, a: number, b: number, d0: number, d1: number, y: number, rise: number, lean = false, id = w.id) => { const f = pen(w, v, id), l = side(w.kit, [v[id], v[(id + 1) % v.length]]).l, q = (u: number, h: number, d: number) => f.at(u - l / 2, h, d), in1 = Math.min((b - a) / 2, lean ? .9 : (d1 - d0) / 2), m = lean ? d0 : (d0 + d1) / 2, P1 = q(a + in1, y + rise, m), P2 = q(b - in1, y + rise, m), A = q(a, y, d1), B = q(b, y, d1), C = q(b, y, d0), D = q(a, y, d0), o = q(0, 0, 0), n = (u: number, d: number) => q(u, 1, d).sub(o), k = w.kit; k.material = finish;
  k.quad(A, B, P2, P1, n(0, 1)); k.tri(B, C, P2, n(1, 0)); k.tri(D, A, P1, n(-1, 0)); if (!lean) k.quad(C, D, P1, P2, n(0, -1)); k.quad(D, C, B, A, q(0, -1, 0).sub(o)); };
/** Crossed bars in rhombs over an opening, or over the lower part of one. */
const rhombs = (w: Wall, v: P[], finish: string, a: number, b: number, y0: number, y1: number, d = .05, step = .24) => { if (w.detail > 1) return; const s = w.detail ? step * 2 : step, h = y1 - y0; for (let k = a - h; k < b; k += s) for (const turn of [0, 1]) { const lo = Math.max(0, a - k), hi = Math.min(h, b - k); if (hi - lo < .05) continue; const q = (t: number): [number, number] => [k + t, turn ? y1 - t : y0 + t]; const [p, e] = [q(lo), q(hi)]; shape(w, v, finish, turn ? [[e[0], e[1]], [e[0], e[1] + .03], [p[0], p[1] + .03], [p[0], p[1]]] : [[p[0], p[1]], [e[0], e[1]], [e[0], e[1] + .03], [p[0], p[1] + .03]], d); } w.put(finish, a, b, y1 - .03, y1 + .02, d - .03, d); };
/** A canopy over a window with its two ends cut on the slant. */
const canopy = (w: Wall, v: P[], a: number, b: number, y: number) => prism(w, v, 'limeGrey', [[a, 0], [a + .3, .5], [b - .3, .5], [b, 0]], y, y + .16);
/** A figure seen whole from its middle: any outline with no point hidden from it. */
const star = (w: Wall, v: P[], finish: string, u: number, y: number, pts: [number, number][], d: number) => { for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; shape(w, v, finish, [[u, y], [u + a[0], y + a[1]], [u + b[0], y + b[1]]], d); } };

/** The metal of a shop window or a glazed door: its outer frame, the bars between its lights and one bar across. */
const metal = (w: Wall, finish: string, a: number, b: number, y0: number, y1: number, lights: number, across: number, d = -.02) => { if (w.detail > 1) return; for (let i = 0; i <= lights; i++) { const u = a + (b - a - .07) * i / lights; w.put(finish, u, u + .07, y0, y1, d - .07, d); } for (const y of [y0, across, y1 - .07]) w.put(finish, a, b, y, y + .07, d - .07, d); };

/** Nº 76: pink, five storeys from its sunk garden; a stair hangs over it to the door. */
const pink: Block = {
  cuts: { 0: [[2, 2.95, 85.84, 87.82, 'door', entry('timberDark', STONE)], [2.28, 2.98, 89.82, 91.5, 'casement', STONE], [2.28, 2.98, 92.32, 94.02, 'casement', STONE], [2.28, 2.98, 82.9, 84.8, 'casement', STONE],
    ...row([4.65, 7.48, 10.2], .42, 83.62, 84.87), ...row([4.65, 7.48, 10.2], .42, 86.74, 87.99), ...row([4.65, 10.2], .42, 89.85, 91.12), ...row([4.65, 10.2], .42, 92.92, 94.17), [7.03, 7.93, 89.02, 91.17, 'casement', open(STONE)], [7.03, 7.93, 92.15, 94.22, 'casement', open(STONE)], ...row([4.65, 7.48, 10.2], .42, 80.87, 82.07)] },
  skin: (w, v) => { eaves(w, 95.15); if (w.id) return; coat(w, 'pink', 0, w.l, w.foot, 85.17, .03); w.put('limeOld', 0, w.l, 85.17, 85.37, 0, .06); w.put('limeGrey', 2.14, 3.12, 91.5, 92.32, 0, .05);
    for (const y of [89.02, 92.15]) { w.put('limeGrey', 5.65, 8.95, y - .16, y, 0, .85); w.put('limeBlush', 5.65, 8.95, y, y + .32, .72, .82); for (const u of [5.65, 8.85]) w.put('limeBlush', u, u + .1, y, y + .32, 0, .72); rail(w, 'iron', 5.7, 8.9, y + .32, .78, .62, .14);
      for (const u of [6.1, 8.3]) for (const [h, d] of [[.16, .7], [.32, .5], [.5, .28]]) w.put('limeGrey', u, u + .22, y - .16 - h, y - h, 0, d); }
    // the stair from the small gate by the neighbour's wall; a dark light of the cellar under it
    sunk(w, 177414128); perron(w, v, 'limeBlush', [1.6, 3.2], 85.84, 1.1, 83.85, 2.75, .6); w.put('limeGrey', .05, 3.3, 83.5, 83.85, 2.7, 3.35); w.put('limeBlush', 1.25, w.l, w.foot, 84.27, 3.13, 3.35); w.put('limeGrey', 1.25, w.l, 84.27, 84.33, 3.09, 3.39); lyres(w, v, 1.65, w.l, 84.33, 3.24, true); wicket(w, .45, 1.2, 3.35, 83.3, 85.2, 'limeBlush', 83.8);
    // the flank of the green neighbour by the porch: pink as far as this house, under a flat top, with a trellis of laths on it
    for (const [p, q, a, b] of [[[20.2, -428.4], [19.8, -426.6], -.06, 1.84], [[19.8, -426.6], [20.19, -424.74], 0, 1.9]] as [P, P, number, number][]) { const f = along(w, p, q); f.put('limeBlush', a, b, 78.8, 88.1, 0, .07); f.put('limeMauve', a, b, 88.1, 89.35, 0, .07);
      if (w.detail > 1) continue; const from = Math.max(a, 0) + .12; for (let u = from; u < b; u += .44) f.put('limeTan', u, u + .05, 84.4, 88.1, .09, .13); for (let y = 84.45; y < 88.1; y += .4) f.put('limeTan', from - .05, b, y, y + .05, .13, .17); f.put('limeTan', from - .05, b, 88.02, 88.1, .07, .28); } },
};
/** Nº 78: pale yellow, a stone stair to the door, two round lights with iron rays over it. */
const cream: Block = {
  cuts: { 0: [[.85, 1.65, 85.85, 88.02, 'door', entry('timberDark', STONE)], ...row([3.87, 6.65, 9.35], .52, 83.57, 84.87), ...row([3.87, 6.65, 9.35], .52, 86.74, 88.02), ...row([6.65], .52, 89.85, 91.14), ...[3.87, 9.35].map((u): Cut => [u - .5, u + .5, 88.97, 91.14, 'casement', open(STONE)]),
    ...row([3.87, 9.35], .52, 92.92, 94.17), [6.17, 7.13, 92.12, 94.17, 'casement', open(STONE)]] },
  skin: (w, v) => { eaves(w, 95.15); if (w.id) return; w.put('limeGrey', 0, w.l, 85.39, 85.55, 0, .07); for (const [a, b, y] of [[2.55, 5.25, 88.97], [8.05, 10.9, 88.97], [5.45, 8.2, 92.12]]) { crossed(w, v, a, b, y, .9); for (const u of [a + .5, b - .7]) w.put('limeGrey', u, u + .2, y - .5, y - .16, 0, .5); }
    const n = w.detail ? 10 : 20; for (const y of [90.83, 93.97]) { shape(w, v, 'limeGrey', oval(1.2, y, .5, .5, n), .06, .06); shape(w, v, 'glass', oval(1.2, y, .37, .37, n), .07); if (w.detail > 1) continue;
      for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4, r = i % 2 ? .5 : .75, c = Math.cos(t), s = Math.sin(t); shape(w, v, 'iron', [[1.2 + .02 * s, y - .02 * c], [1.2 + r * c + .02 * s, y + r * s - .02 * c], [1.2 + r * c - .02 * s, y + r * s + .02 * c], [1.2 - .02 * s, y + .02 * c]], .1); } }
    sunk(w, 295089717); perron(w, v, 'limeGrey', [.35, 2.05], 85.82, .7, 84.1, 2.6, .5); w.put('limeGrey', .25, 2.15, 83.7, 84.1, 2.55, 3.5);
    w.put('limeGrey', 2.25, 15.3, w.foot, 84.68, 3.28, 3.5); w.put('limeGrey', 2.25, 15.3, 84.68, 84.74, 3.24, 3.54); lyres(w, v, 2.25, 15.3, 84.74, 3.39, false); wicket(w, .55, 1.75, 3.5, 83.5, 85.3, 'limeGrey', 84.1); },
};
/** Nº 80.7: grey, four axes; the two middle balconies have pointed heads over their doors. */
const grey: Block = {
  cuts: { 0: [...row([3.38, 6.7, 10.08, 13.33], .5, 83.4, 84.63), ...row([3.38, 6.7, 10.08, 13.33], .5, 86.45, 87.8), ...row([3.38, 13.33], .5, 89.6, 90.95), ...[6.7, 10.08].map((u): Cut => [u - .5, u + .5, 88.7, 90.9, 'casement', open(STONE)]), ...row([3.38, 6.7, 10.08, 13.33], .5, 92.65, 94.05), ...row([3.38, 6.7, 10.08, 13.33], .5, 80.8, 81.9)] },
  skin: (w, v) => { eaves(w, 95.1); if (w.id) return; w.put('limeGrey', 0, w.l, 85.5, 85.6, 0, .05);
    for (const u of [6.7, 10.08]) shape(w, v, 'limeGrey', [[u - .75, 91.08], [u + .75, 91.08], [u + .7, 91.2], [u + .3, 91.36], [u, 91.68], [u - .3, 91.36], [u - .7, 91.2]], .08, .08);
    for (const [a, b] of [[5.5, 7.9], [8.8, 11.3]]) { w.put('limeGrey', a, b, 88.54, 88.7, 0, .95); w.put('limeAsh', a, b, 88.7, 89.32, .8, .92); for (const u of [a, b - .12]) w.put('limeAsh', u, u + .12, 88.7, 89.32, 0, .8); rail(w, 'iron', a + .05, b - .05, 89.32, .88, .35, .2); for (const u of [a + .6, b - .8]) w.put('limeGrey', u, u + .22, 88.05, 88.54, 0, .6); }
    // the gate stands at the gap to nº 78: a bridge with rails leads along the flank to steps and the door on that side
    sunk(w, 654739910, w.l); fence(w, 0, w.l, 3.6, w.foot, 84.9, 'limeAsh', [0, 0], 'iron', .4); wicket(w, -1.35, -.25, 3.6, 78.2, 85.6, 'limeAsh', 84.3); w.put('limeGrey', -1.4, -.15, 84.05, 84.3, -2.8, 3.6);
    const f = pen(w, v), q = (u: number, d: number): P => { const c = f.at(u - w.l / 2, 0, d); return [c.x, c.z]; }, g = along(w, q(-1.35, 3.2), q(-1.35, -2.8)); rail(g, 'iron', 0, g.l, 84.3, 0, .9, .16); w.put('limeGrey', -1.45, -1.3, 83.8, 84.45, -2.8, 3.2);
    for (let i = 1; i < 7; i++) w.put('limeGrey', -1.3, -.05, 84.1 + .19 * (i - 1), 84.3 + .19 * i, -2.8 - .28 * i, -2.8 - .28 * (i - 1)); w.put('limeGrey', -1.3, -.05, 85.3, 85.5, -6, -4.45); w.put('limeGrey', -.08, 0, 85.5, 87.75, -5.75, -4.55); w.put('timberDark', -.1, -.02, 85.5, 87.6, -5.6, -4.7); },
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
      const line = along(w, [-30.7, -437.5], [-40.3, -439.8]), g: P[] = [[-30.7, -437.5], [-40.3, -439.8]], iron = 'doorGreen';
      // the wall climbs with the street; the iron of the small gate and of the great one is green
      for (const [a, e, top, gap] of [[-.3, 9, 85.35, [9, 9]], [9, 14.5, 85.7, [13.1, 14.5]], [14.5, 19.5, 86.05, [19.5, 19.5]]] as const) fence(line, a, e, .05, 82.5, top, 'limeTan', gap, iron); for (const [u, top] of [[-.3, 86.2], [4.4, 86.2], [9, 86.5], [12.75, 86.6], [14.5, 86.9], [17, 86.9]]) { line.put('white', u, u + .35, 82.5, top, -.3, .1); hip(line, g, 'white', u - .05, u + .4, -.35, .15, top, .14, false, 0); } rail(line, iron, 13.1, 14.5, 84.9, -.1, 1.6, .12);
      // the great gate, between nº 65 and its fellow: solid leaves that sink to the middle, a half-round over it
      const m = 21.4, half = 1.45, dip = (u: number, y: number, k: number) => y + k * ((u - m) / half) ** 2; for (const u of [m - half - .5, m + half]) { line.put('white', u, u + .5, 82.5, 87.1, -.42, .08); line.put('white', u - .04, u + .54, 86.55, 86.63, -.46, .12); line.put('white', u - .09, u + .59, 87.1, 87.28, -.51, .17); hip(line, g, 'white', u - .09, u + .59, -.51, .17, 87.28, .22, false, 0); }
      const n = w.detail ? 6 : 14, us = Array.from({ length: n + 1 }, (_, i) => m - half + 2 * half * i / n); for (const [lo, hi, d] of [[0, 0, -.16], [.32, .37, -.13], [.14, .18, -.13]] as const) sloped(line, g[0], g[1], iron, us.map((u) => [u, hi ? dip(u, 86.8 + lo, .25) : 84.6, dip(u, 86.8 + hi, .25), d - .04, d] as const));
      if (w.detail < 2) { for (let u = m - half + .1; u < m + half; u += w.detail ? .4 : .2) line.put(iron, u, u + .03, 85.7, dip(u, 87.15, .25), -.13, -.1); for (const u of [m - half, m - .03, m + half - .06]) line.put(iron, u, u + .06, 84.6, dip(u, 87.25, .25), -.14, -.08); for (const y of [85.75, 86]) line.put(iron, m - half, m + half, y, y + .04, -.13, -.08); }
      for (const [R, t] of [[.52, .045], [.33, .035]]) hood({ ...line, id: 0 }, g, iron, m, R, 87.12, R * 1.05, t, -.09); line.put(iron, m - .02, m + .02, 87.15, 87.85, -.13, -.09); if (!w.detail) for (const [a, y] of [[-.13, 87.5], [.13, 87.5], [-.2, 87.02], [.2, 87.02]]) shape({ ...line, id: 0 }, g, iron, oval(m + a, y, .07, .06, 6), -.08);
      line.put('limeTan', m + half + .5, 32, 82.5, 86.2, -.17, .05); line.put('limeGrey', m + half + .5, 32, 86.2, 86.28, -.2, .09);
      // the chimney of the wing ends in a small roof of tiles on four legs
      for (const [a, d] of [[8.85, -2.4], [9.35, -2.4], [8.85, -1.9], [9.35, -1.9]]) w.put(trim, a, a + .1, 94.5, 94.75, d, d + .1); hip(w, v, 'tile', 8.75, 9.55, -2.5, -1.7, 94.75, .3); }
    if (w.id === 3) { w.put('limeSmoke', 1.2, 5.4, w.foot, 84.62, 0, 1.5); for (const u of [1.25, 5.1]) w.put(trim, u, u + .25, 84.62, 88.2, 1.2, 1.45); w.put(trim, 1.2, 5.4, 88.2, 88.45, 1.1, 1.5); for (const u of [1.2, 5.15]) w.put(trim, u, u + .25, 88.2, 88.45, 0, 1.1); // its far end is a wall with a picture in tiles that looks to the street; steps and a white lattice on this side
      w.put('limeIce', 5.25, 5.4, 84.62, 88.2, 0, 1.35); w.put('azulejoWhite', 5.22, 5.25, 85.95, 87.3, .25, 1.15); w.put('cobalt', 5.2, 5.22, 86.03, 87.22, .33, 1.07); w.put('azulejoSky', 5.18, 5.2, 86.3, 87.05, .45, .95);
      for (let i = 0; i < 4; i++) w.put('limeGrey', .1 + .28 * i, 1.2, w.foot, 83.62 + .25 * i, .1, 1.2); w.put(trim, 1.5, 5.25, 84.72, 84.8, 1.3, 1.4); w.put(trim, 1.5, 5.25, 85.45, 85.55, 1.28, 1.42); rhombs({ ...w, id: 3 }, v, trim, 1.5, 5.25, 84.8, 85.45, 1.37, .22);
      w.put(trim, 1, 5.6, 88.4, 88.45, 0, 1.7); hip(w, v, 'tile', .95, 5.65, 0, 1.75, 88.45, .8, true); } },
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
const FINE: More = { frame: 'white', w: .08 };
/** Nº 118: crimson, white pilasters at its left end, a round-arched loggia under an open terrace. */
const crimson: Block = {
  cuts: { 0: [1.85, 5.5].flatMap((u) => [...row([u], .58, 84.75, 86.25, FINE), ...row([u], .58, 88.5, 90.15, FINE), ...row([u], .58, 92.3, 93.95, FINE)]), 1: [[1.3, 2.27, 83.69, 86.27, 'door', entry('white')], [.68, 2.76, 88.45, 89.95, 'dark', { recess: 1.5, rise: .8 } as More]] },
  skin: (w, v) => { if (w.id === 2) { w.put('limeRaspberry', 0, w.l, 90.4, 91.55, -.15, .01); w.put('white', 0, w.l, 90.95, 91.2, 0, .2); w.put('white', 0, w.l, 91.55, 92.03, -.12, -.04); } if (w.id > 1) { if (w.id > 2) eaves(w, 95.15); return; } const sill = (c: Cut) => { w.put('white', c[0] - .15, c[1] + .15, c[2] - .12, c[2], 0, .22); w.put('white', c[0] - .4, c[1] + .4, c[2] - .28, c[2] - .12, 0, .13); };
    if (!w.id) { eaves(w, 95.15); coat(w, 'limeOld', 0, w.l, w.foot, 84.1, .05); for (const u of [0, 3.25]) { w.put('white', u, u + .42, 84.1, 94.9, 0, .1); w.put('white', u - .05, u + .47, 94.5, 94.9, 0, .16); } shape(w, v, 'limeRaspberry', [[-.05, 95.1], [3.72, 95.1], [1.83, 96.3]], .1, .5); shape(w, v, 'white', [[-.1, 95.1], [1.83, 96.3], [3.77, 95.1], [3.77, 95.35], [1.83, 96.55], [-.1, 95.35]], .2, .3);
      for (const c of w.cuts) { sill(c); if (c[2] < 86) rhombs(w, v, 'white', c[0], c[1], c[2], c[2] + .72); } return; }
    // over the door, upwards: holes right through the wall in four rows, a shelf on two stepped brackets, the arch of the loggia standing on it
    coat(w, 'limeOld', 0, w.l, w.foot, 84.1, .05); rhombs(w, v, 'white', 1.3, 2.27, 84.75, 85.5); w.put('glass', 1.4, 2.17, 84.75, 85.62, -.06, .01); w.put('white', 1.3, 2.27, 83.6, 84.72, -.08, .02); const c = 1.72; if (w.detail < 2) [4, 3, 2, 1].forEach((n, i) => { for (let k = 0; k < n; k++) { const u = c + (k - (n - 1) / 2) * .41; w.put('dark', u - .07, u + .07, 87.93 - i * .15, 88.06 - i * .15, -.02, .03); } });
    w.put('white', 0, 3.5, 88.2, 88.45, 0, .42); for (const [a, b, k] of [[.12, .85, .14], [2.7, 3.42, -.14]]) { w.put('white', a, b, 88.03, 88.2, 0, .36); w.put('white', a + Math.max(0, k), b + Math.min(0, k), 87.86, 88.03, 0, .28); }
    hood(w, v, 'limeRaspberry', c, 1.04, 89.95, .8, .1, .03); w.put('limeCream', c - 1.04, c + 1.04, 88.45, 90.8, -1.55, -1.44); w.put('glass', c - .35, c + .35, 88.5, 90.3, -1.44, -1.42); for (const u of [c - 1.04, c + 1.01]) w.put('limeCream', u, u + .03, 88.45, 89.95, -1.44, -.02);
    w.put('white', -.05, w.l + .05, 90.95, 91.2, 0, .28); w.put('limeRaspberry', 0, w.l, 90.4, 91.55, -.15, .01); for (const [y0, y1] of [[91.55, 91.62], [91.95, 92.03]]) w.put('white', 0, w.l, y0, y1, -.16, .07); const n = w.detail ? 6 : 12, s = w.l / n; for (let i = 0; i < n; i++) { const [p, q] = i % 2 ? [91.93, 91.63] : [91.63, 91.93]; shape(w, v, 'white', [[s * i - .05, p], [s * i + .05, p], [s * (i + 1) + .05, q], [s * (i + 1) - .05, q]], .04, .08); }
    // to the next house: a low wall with one window in white ironwork, and a white gate into the passage
    const q: P[] = [v[2], [-112.1, -479.3]], g = { ...along(w, q[0], q[1]), id: 0 }; g.put('limeRaspberry', 0, 1.4, w.foot, 86.1, -.25, 0); g.put('limeGrey', 0, 1.42, 86.1, 86.17, -.28, .04); g.put('glass', .32, .98, 85.05, 85.9, 0, .02); for (const [a, b, y0, y1] of [[.24, 1.06, 84.97, 85.05], [.24, 1.06, 85.9, 85.98], [.24, .32, 85.05, 85.9], [.98, 1.06, 85.05, 85.9]]) g.put('white', a, b, y0, y1, 0, .06); rhombs(g, q, 'white', .32, .98, 85.05, 85.86, .09, .2);
    rail(g, 'ironWhite', 1.44, 2.28, 83.95, -.08, 1.8, .11); hood(g, q, 'ironWhite', 1.86, .42, 85.75, .35, .04, -.06); rhombs(g, q, 'ironWhite', 1.44, 2.28, 84.1, 84.9, -.07, .22); g.put('white', 2.28, g.l, w.foot, 86.5, -.25, 0); },
};
/** Nº 104-108: rose, arches at every level; the narrow ones above stand in pairs in a common frame. */
const pairs = [5.72, 7.12, 10.96, 12.36];
// Levels of both upper rows, of the arches and of the doors: a front view with both corners and the eaves in it. The map's ground stands a metre over the laser at the right end, so that door begins at the map's ground.
const arched: Block = {
  cuts: { 0: [[2.05, 3.05, 86.23, 88.55, 'door', entry('white', { rise: .5 })], ...[6.42, 11.66].map((u): Cut => [u - 1.2, u + 1.2, 87.35, 88.5, 'casement', { rise: .65, frame: 'white' }]), [15.05, 16.05, 87.06, 88.55, 'door', entry('white', { rise: .5 })],
    ...row([2.5, 15.6], .47, 91.2, 92.4, { rise: .4 }), ...row(pairs, .48, 90.15, 92.4, { rise: .42 }), ...row([2.5, 15.6], .47, 94.95, 96, { rise: .4 }), ...row(pairs, .48, 93.95, 96, { rise: .42 })] },
  skin: (w, v) => { eaves(w, 99.75); if (w.id) return; w.put('limeOld', 0, .55, w.foot, 99.5, 0, .08); for (const [a, b] of [[.55, 2.05], [3.05, 5.22], [7.62, 10.46], [12.86, 15.05], [16.05, w.l]]) w.put('limeOld', a, b, w.foot, 86.75, 0, .05); for (const y of [89.95, 93.65]) w.put('limeOld', 0, w.l, y, y + .16, 0, .09);
    for (const [u, half, y, rise] of [[2.55, .5, 88.55, .5], [6.42, 1.2, 88.5, .65], [11.66, 1.2, 88.5, .65], [15.55, .5, 88.55, .5]]) { hood(w, v, 'limeOld', u, half, y, rise, .24, .07); for (const s of [-1, 1]) w.put('limeOld', u + s * half - (s < 0 ? .24 : 0), u + s * half + (s > 0 ? .24 : 0), w.foot - .3, y, 0, .07); if (half > 1) { w.put('white', u - half, u + half, w.foot - .3, 87.35, -.1, .02); w.put('white', u - half, u + half, 88.45, 88.53, -.1, .04); for (const s of [-.42, .42]) w.put('white', u + s - .05, u + s + .05, 86, y + rise * .9, -.1, .05); } else { const k = w.detail ? 4 : 10; shape(w, v, 'glass', Array.from({ length: k + 1 }, (_, i): [number, number] => { const t = Math.PI * i / k; return [u + .44 * Math.cos(t), y + .04 + .42 * Math.sin(t)]; }), -.06); w.put('white', u - half, u + half, y - .05, y + .04, -.1, .0); } }
    for (const y of [92.4, 96]) { for (const u of [2.5, 15.6]) { hood(w, v, 'limeOld', u, .47, y, .4, .2, .07); const low = y > 95 ? 94.95 : 91.2; for (const s of [-.67, .47]) w.put('limeOld', u + s, u + s + .2, low, y, 0, .07); w.put('limeOld', u - .75, u + .75, low - .18, low, 0, .14); }
      for (const c of [6.42, 11.66]) { const low = y > 95 ? 93.95 : 90.15; for (const u of [c - .7, c + .7]) hood(w, v, 'limeOld', u, .48, y, .42, .2, .07); for (const [a, b] of [[c - 1.42, c - 1.18], [c - .22, c + .22], [c + 1.18, c + 1.42]]) { w.put('limeOld', a, b, low, y, 0, .07); w.put('limeOld', a - .03, b + .03, y - .06, y + .03, 0, .11); } w.put('limeOld', c - 1.5, c + 1.5, low - .16, low, 0, .14); for (const u of [c - .7, c + .7]) rail(w, 'iron', u - .5, u + .5, low, .12, .8, .11); } } },
};
/** Nº 84: cream, jets of water between the rows of windows, a passage behind an iron gate, two metal doors under a terrace. */
const jets: Block = {
  cuts: { 0: [...row([1.64, 4.77], .57, 85.7, 86.8), [2.9, 3.62, 83.9, 86.9, 'door', entry('doorRed', { blind: true })], [6.58, 7.6, 83.77, 87.3, 'dark', entry('dark', { recess: 1.6 })], ...row([1.62, 4.8, 7.1], .56, 89.15, 90.25), ...row([3.23], .43, 89.15, 90.25)], 1: [[.67, 2.15, 83.86, 86.8, 'door', entry('iron', { blind: true })], [2.65, 5.25, 83.82, 86.85, 'door', entry('slabHoney', { blind: true })]] },
  skin: (w, v) => { if (w.id === 1) { w.put('limeCream', 0, w.l, 88.1, 88.42, 0, .04); for (const u of [0, 2.15, w.l - .35]) { w.put('limeCream', u, u + .35, 88.42, 89.15, -.3, .03); w.put('white', u - .05, u + .4, 89.15, 89.24, -.34, .08); } for (const y of [88.58, 88.78, 88.98]) w.put('rust', .35, w.l - .35, y, y + .04, -.14, -.1); if (w.detail < 2) for (const u of [1.15, 1.3, 3.7, 3.85]) w.put('rust', u, u + .03, 88.42, 89.1, -.14, -.1);
      // the dark door has panes over its lower half, the gate is of ribbed sheets from top to foot
      w.put('glass', .77, 2.05, 85.35, 86.7, -.05, .0); if (w.detail < 2) { for (const u of [.77, 1.19, 1.62, 2.02]) w.put('iron', u, u + .04, 84, 86.75, -.04, .03); for (const y of [85.32, 86, 86.4]) w.put('iron', .7, 2.12, y, y + .05, -.04, .03); for (let u = 2.7; u < 5.25; u += w.detail ? .34 : .17) w.put('slabHoney', u, u + .07, 83.9, 86.75, -.05, .01); w.put('limeTan', 3.93, 3.97, 83.9, 86.8, -.05, .015); } w.put('limeGrey', .67, 2.15, w.foot, 83.95, 0, .06);
      const b = along0(w, -2.4); b.put('limeGrey', 2.7, 4.5, 90.62, 90.76, 0, .4); b.put('white', 3.05, 4.25, 89.1, 90.1, 0, .05); b.put('glass', 3.13, 4.17, 89.18, 90.02, .05, .07); b.put('limeCream', 0, w.l, 92.3, 93.1, -.2, .12); b.put('limeGrey', 0, w.l, 93.1, 93.18, -.24, .17);
      // two lights in the flank of the upper storey, over the terrace
      const t = [v[2][0] - v[1][0], v[2][1] - v[1][1]], s = Math.hypot(t[0], t[1]), c = along(w, v[1], [v[1][0] + t[1] / s * 2.4, v[1][1] - t[0] / s * 2.4]); for (const u of [.7, 1.7]) { c.put('white', u - .35, u + .35, 89.1, 90.2, 0, .05); c.put('glass', u - .27, u + .27, 89.18, 90.12, .05, .07); } return; }
    if (w.id === 0 || w.id === 9) { w.put('limeCream', -.03, w.l + .03, 92.3, 93.5, -.25, .03); w.put('limeGrey', -.06, w.l + .06, 93.5, 93.58, -.3, .07); }
    if (w.id) return; const a = .75, b = 5.9, m = 3.26, side = [1.64, 4.78]; w.put('limeOld', a, b, 91.1, 92.2, 0, .05); w.put('limeGrey', a - .15, b + .15, 92.2, 92.34, 0, .18); w.put('limeGrey', a - .15, b + .15, 90.98, 91.1, 0, .12); prism(w, v, 'limeGrey', [[m - .9, 0], [m - .75, .55], [m + .75, .55], [m + .9, 0]], 87.3, 87.5);
    // the white surround of the door stands on the pavement, with one sill of stone in it
    for (const u of [2.68, 3.62]) w.put('white', u, u + .22, w.foot, 87.1, 0, .06); w.put('white', 2.9, 3.62, 86.9, 87.1, 0, .06); w.put('limeOld', 2.9, 3.62, w.foot, 84.25, -.14, .05);
    if (w.detail < 2) for (let k = 0; k < 6; k++) { w.put('doorRed', 3.02, 3.5, 84.42 + k * .4, 84.72 + k * .4, -.1, -.03); w.put('glass', 3.07, 3.2, 84.47 + k * .4, 84.67 + k * .4, -.03, -.025); } for (const u of side) w.put('white', u - .75, u + .75, 85.55, 85.7, 0, .12); for (const [u, k] of [[1.62, .72], [3.23, .58], [4.8, .72], [7.1, .68]]) w.put('limeGrey', u - k, u + k, 89.02, 89.15, 0, .14); w.put('limeGrey', 6.3, w.l + .1, 91.55, 91.7, 0, .5);
    rail(w, 'iron', 6.58, 7.6, 84, -.1, 1.45, .12); hood(w, v, 'iron', 7.09, .49, 85.45, .3, .04, -.08); if (!w.detail) for (const [u, y] of [[6.84, 84.4], [7.34, 84.4], [6.84, 85], [7.34, 85], [7.09, 84.7]]) hood(w, v, 'iron', u, .1, y, .12, .025, -.06);
    // two green gates with points to nº 86, on white posts and a low step of brick
    const g = along(w, [-7.3, -442.3], v[0]); g.put('terracotta', 0, g.l, w.foot - .3, 84.15, -.35, 0); for (const u of [0, 1.1, g.l - .18]) { g.put('white', u, u + .18, 84.15, 86.1, -.25, -.05); g.put('white', u - .03, u + .21, 86.1, 86.18, -.28, -.02); } for (const [p, q] of [[.18, 1.1], [1.28, g.l - .18]]) { g.put('doorGreen', p + .02, q - .02, 84.2, 85.15, -.17, -.13); rail(g, 'doorGreen', p + .02, q - .02, 85.15, -.12, .95, .13); if (w.detail < 2) for (let u = p + .03; u < q - .03; u += .13) g.put('limeGrey', u, u + .025, 86.1, 86.24, -.155, -.13); }
    if (w.detail > 1) return; const n = w.detail ? 7 : 14; for (let i = 0; i < n; i++) shape(w, v, 'white', oval(a + (b - a) * (i + .5) / n, 91.65, (b - a) / n * .42, .4, 8), .09, .05);
    for (const u of side) { w.put('white', u - .7, u + .7, 87.1, 87.4, 0, .05); for (const s of [-1, 1]) for (const [r, top] of [[.55, 88.45], [.27, 88.75]] as const) { const k = w.detail ? 3 : 6, arc = Array.from({ length: k + 1 }, (_, i): [number, number] => { const t = Math.PI * i / k; return [u + s * r / 2 * (1 - Math.cos(t)), 87.5 + (top - 87.5) * Math.max(0, Math.sin(t)) ** .6]; });
      for (let i = 1; i < arc.length; i++) { const [p, q] = [arc[i - 1], arc[i]]; shape(w, v, 'white', [[p[0] - .05, p[1] - .02], [p[0] + .05, p[1] + .02], [q[0] + .05, q[1] + .02], [q[0] - .05, q[1] - .02]], .05, .05); } } }
    shape(w, v, 'white', [[m - .12, 87.75], [m + .12, 87.75], [m + .36, 88.3], [m - .36, 88.3]], .07, .07); shape(w, v, 'white', oval(m, 88.42, .3, .17, 8), .07, .07); },
};
/** Nº 86: blue-grey, two balconies on the left, the stair lit by two narrow windows one over the other. */
const slate: Block = {
  cuts: { 0: [...row([1.15, 4.3], .45, 85.3, 86.6), [6.45, 7.35, 83.56, 86.2, 'door', entry('timberDark', STONE)], [.7, 1.65, 87.9, 89.9, 'casement', open(STONE)], [.7, 1.65, 91.2, 93.2, 'casement', open(STONE)], ...row([4.3], .45, 88.5, 89.8), ...row([4.3], .45, 91.7, 93), [6.5, 7.45, 87.6, 89.8, 'casement', STONE], [6.5, 7.45, 90.9, 92.9, 'casement', STONE]] },
  skin: (w) => { eaves(w, 94.6); if (w.id) return; coat(w, 'limeSmoke', 0, w.l, w.foot, 84.7, .04); for (const y of [87.9, 91.2]) balcony(w, 'limeGrey', 'iron', .25, 2.45, y, .75); w.put('limeGrey', 6.2, 7.65, 86.45, 86.6, 0, .45); },
};
/** Nº 88: beige, flat on top; shelves on blocks under the middle pair, its attic set back a little. An open terrace with a pergola at either end: over the stair on the right, in two levels on the left. */
const SIDES = [1.5, 11.5], MID = [5.15, 7.9];
const beige: Block = {
  cuts: { 0: [[.4, 2.6, 86.5, 87.6, 'casement', PLAIN], ...row(MID, .62, 86.5, 87.6, PLAIN), [10.25, 12.7, 84.57, 87.65, 'door', entry('doorGreen', { blind: true })], ...row(SIDES, 1.1, 89.3, 90.9, PLAIN), ...row(MID, .64, 89.45, 90.95, PLAIN), ...row(SIDES, 1.05, 93, 94.45, PLAIN), ...row(MID, .66, 93, 94.4, PLAIN)],
    1: [[.3, 1.42, 88.6, 91.7, 'casement', PLAIN]], 5: [[4.25, 5.15, 88.64, 91.2, 'door', entry('doorGreen', WHITE)], [4.25, 5.15, 92.1, 94.5, 'casement', open(WHITE)]] },
  skin: (w, v) => { const wall = 'limeTan', bars = (a: number, b: number, y: number, d: number) => { w.put('iron', a, b, y + .58, y + .62, d - .03, d); if (w.detail < 2) for (let u = a; u <= b; u += .9) w.put('iron', u, u + .03, y, y + .6, d - .03, d); };
    if (w.id === 0 || w.id === 3 || w.id === 5) { w.put(wall, -.03, w.l + .03, 95.3, 96.3, -.25, .03); w.put('limeGrey', -.06, w.l + .06, 96.3, 96.38, -.3, .07); }
    if (w.id === 1) { w.put(wall, 0, w.l, 92, 93.05, -.2, .03); w.put('limeGrey', 0, w.l, 91.88, 92, 0, .1); w.put(wall, .1, 1.6, 87.45, 87.6, 0, .16); bars(.05, w.l, 93.05, -.05); if (w.detail < 2) { for (const u of [.64, 1.04]) w.put('white', u, u + .05, 88.6, 91.7, -.08, .02); for (const y of [89.3, 90.1, 90.9]) w.put('white', .3, 1.42, y, y + .05, -.08, .02); } w.put('white', 1.42, 1.56, 88.5, 91.85, 0, .1);
      w.put('limeOld', w.l - .3, w.l - .08, 93.05, 94.85, -.3, -.08); w.put('limeGrey', w.l - .3, w.l - .1, 94.85, 95.05, -4.1, .3); for (let d = -3.9; d < .1; d += .75) w.put('limeGrey', 0, w.l + .35, 95.05, 95.2, d, d + .12);
      // a brown iron gate between two piers leads back past the house
      const g = along(w, v[2], [-14.5, -443.7]); rail(g, 'rust', .08, 1.05, 84.2, -.15, 2.1, .1); g.put('rust', .08, 1.05, 84.2, 84.9, -.19, -.17); g.put(wall, 1.05, 1.5, 83.6, 86.6, -.4, 0); g.put('limeGrey', 1.02, 1.53, 86.6, 86.68, -.43, .03); g.put(wall, 1.5, g.l, 83.6, 86.2, -.25, -.05); return; }
    if (w.id === 2) { w.put(wall, 0, w.l, 92, 93.05, -.2, .02); bars(.05, w.l, 93.05, -.05); return; }
    if (w.id === 5) { const F = w.l, B = F - 5; w.put(wall, B, F, w.foot, 88.6, 0, 2.05); w.put(wall, B, F, 88.6, 88.95, 1.87, 2.07); w.put(wall, F - .2, F, 88.6, 88.95, 0, 1.87); bars(B, F - .05, 88.95, 2); w.put('iron', F - .08, F - .05, 89.53, 89.57, 0, 2);
      w.put(wall, B, F, 91.85, 92.05, 0, 2.07); w.put(wall, B, F, 92.05, 93.05, 1.87, 2.07); w.put(wall, F - .2, F, 92.05, 93.05, 0, 1.87); bars(B, F - .05, 93.05, 2); w.put('iron', F - .08, F - .05, 93.63, 93.67, 0, 2);
      for (const [y0, y1] of [[88.95, 91.85], [93.05, 94.85]]) spun(w, v[5], v[0], 'limeOld', F - .22, 1.87, [[.16, y0], [.16, y0 + .1], [.13, y0 + .15], [.12, y1 - .15], [.17, y1 - .05], [.17, y1]]);
      w.put('limeGrey', B, F + .3, 94.85, 95.05, 1.77, 1.97); for (let u = B + .1; u < F + .2; u += .75) w.put('limeGrey', u, u + .12, 95.05, 95.2, 0, 2.3); w.put(wall, B - 1.1, B, w.foot, 95.7, 0, 2.05);
      // the garden next to it: a maroon gate of sheet iron, then a white balustrade on a low wall that falls with the street
      const a: P = [-52.1, -449.7], z: P = [-35.4, -447.8], g = along(w, a, z), y = (u: number) => 86.38 - .046 * (u - 4.3), strip = (finish: string, lo: number, hi: number, d0: number, d1: number) => sloped(g, a, z, finish, [[4.5, lo ? y(4.5) + lo : 84.8, y(4.5) + hi, d0, d1], [g.l, lo ? y(g.l) + lo : 84.8, y(g.l) + hi, d0, d1]]);
      strip(wall, 0, 0, -.3, 0); strip('white', .001, .1, -.34, .05); strip('white', .78, .93, -.32, .03);
      for (const [u, top] of [[0, 87.75], [4.2, 87.7], [7.1, 87.42], [9.9, 87.3], [12.7, 87.17], [g.l - .35, 87]]) { g.put('white', u, u + .35, 84.8, top, -.36, .07); g.put('white', u - .05, u + .4, top, top + .1, -.41, .12); }
      if (w.detail < 2) for (let u = 4.7; u < g.l - .4; u += w.detail ? .6 : .3) { if ([7.1, 9.9, 12.7].some((q) => u > q - .1 && u < q + .42)) continue; const h = y(u) + .1; if (w.detail) g.put('white', u, u + .12, h, h + .7, -.2, -.08); else spun(g, a, z, 'white', u + .06, -.14, [[.07, h], [.05, h + .08], [.085, h + .24], [.045, h + .5], [.07, h + .69]]); }
      g.put('doorMaroon', .35, 4.2, 85.3, 87.15, -.2, -.15); for (const q of [85.62, 86.98, 87.3]) g.put('doorMaroon', .35, 4.2, q, q + .05, -.15, -.11); if (w.detail < 2) for (let u = .4; u < 4.2; u += w.detail ? .64 : .32) g.put('doorMaroon', u, u + .035, 85.3, 87.33, -.15, -.12);
      for (let i = 0; i < 11; i++) w.put(wall, B + .4 + .33 * i, B + .73 + .33 * i, w.foot, 88.6 - .29 * i, 2.05, 2.95); return; }
    if (w.id) return; for (const y of [88.95, 92.45]) { w.put('limeGrey', 4, 8.9, y, y + .22, 0, .45); for (let k = 0; k < 4; k++) w.put('limeGrey', 4.3 + k * 1.35, 4.58 + k * 1.35, y - .28, y, 0, .32); }
    for (const u of SIDES) { for (const y of [91.15, 94.65]) canopy(w, v, u - 1.45, u + 1.45, y); w.put('limeOld', u - 1.1, u + 1.1, 91.65, 92.6, 0, .02); for (const y of [89.16, 92.86]) w.put('limeGrey', u - 1.4, u + 1.4, y, y + .14, 0, .16); if (w.detail < 2) for (const y of [89.3, 93]) for (const k of [-.55, .55]) w.put('white', u + k - .05, u + k + .05, y, y + 1.55, -.09, .0); }
    for (const [u, k] of [[1.5, 1.1], [5.15, .62], [7.9, .62]]) { w.put('limeGrey', u - k - .2, u + k + .2, 86.34, 86.5, 0, .16); w.put('limeGrey', u - k - .1, u + k + .1, 87.6, 87.76, 0, .2); } for (const y of [90.95, 94.4]) for (const u of MID) w.put('limeGrey', u - .72, u + .72, y, y + .15, 0, .2);
    for (const u of [9.1, 13.45]) w.put(wall, u, u + .45, 84.6, 95.3, 0, .07); w.put('limeGrey', 9, 13.9, 88.35, 88.42, 0, .05); for (const u of [9, 13.3]) w.put('white', u, u + .65, 95.1, 95.3, 0, .2);
    // the gate: four panelled leaves and a light of wrought iron over them
    if (w.detail < 2) { for (let k = 0; k < 4; k++) { const a = 10.3 + k * .6; for (const [y0, y1] of [[84.8, 85.5], [85.65, 86.3], [86.45, 86.95]]) { w.put('doorGreen', a + .1, a + .5, y0, y1, -.07, -.02); } w.put('dark', a + .585, a + .61, 84.7, 87.05, -.07, -.03); } }
    w.put('doorGreen', 10.25, 12.7, 87.05, 87.15, -.08, .0); w.put('dark', 10.25, 12.7, 87.15, 87.62, -.08, -.04); if (!w.detail) for (let k = 0; k < 6; k++) hood(w, v, 'iron', 10.48 + k * .4, .16, 87.2, k % 2 ? .22 : .34, .03, .0);
    w.put(wall, 3.7, 11.2, 95.2, 98.9, -5.5, -.3); w.put('limeGrey', 3.6, 11.3, 98.9, 99.05, -5.6, -.2); },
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
/** The town on its hill over the river under a branch, in an oval; a scrolled border with a shelf on top and garlands of roses below, all of it blue on white. */
function picture(w: Wall, v: P[], u: number, y: number) {
  const n = w.detail > 1 ? 12 : w.detail ? 24 : 40, half: [number, number][] = [[.5, 1.23], [.62, 1.13], [.8, 1.05], [1.1, 1.1], [1.3, .97], [1.33, .75], [1.2, .6], [1.33, .4], [1.38, 0], [1.33, -.4], [1.2, -.57], [1.32, -.75], [1.3, -.95], [1.1, -.84], [.95, -.93], [.72, -1.06], [.42, -1.16], [.16, -1.27]], rim = (k: number): [number, number][] => [...half, ...half.map(([a, b]): [number, number] => [-a, b]).reverse()].map(([a, b]) => [a * k, b * k]);
  star(w, v, 'cobalt', u, y, rim(1), .03); star(w, v, 'azulejoWhite', u, y, rim(.965), .036); star(w, v, 'limeCobalt', u, y, rim(.925), .042); shape(w, v, 'azulejoWhite', oval(u, y, 1.1, .8, n), .05); shape(w, v, 'cobalt', oval(u, y, 1.05, .76, n), .055); shape(w, v, 'azulejoWhite', oval(u, y, 1, .71, n), .06); if (w.detail > 1) return;
  const put = (finish: string, pts: readonly (readonly [number, number])[], d = .066) => shape(w, v, finish, pts.map(([a, b]) => [u + a, y + b]), d), curl = (a: number, b: number, r: number) => { put('cobalt', oval(a, b, r, r, 10), .05); put('azulejoWhite', oval(a, b, r * .72, r * .72, 10), .054); put('cobalt', oval(a, b, r * .36, r * .36, 8), .058); };
  // the border: beads round the oval, scrolls at the corners, the shelf at the top, roses in garlands below
  put('azulejoWhite', [[-.5, 1.1], [.5, 1.1], [.5, 1.16], [-.5, 1.16]], .05); put('cobalt', [[-.55, 1.16], [.55, 1.16], [.5, 1.23], [-.5, 1.23]], .05); if (!w.detail) for (let i = 0; i < 36; i++) { const t = i * Math.PI / 18; put('azulejoWhite', oval(1.075 * Math.cos(t), .78 * Math.sin(t), .022, .022, 5), .058); }
  for (const s of [-1, 1]) { for (const [a, b, r] of [[.98, .9, .15], [1.18, .8, .1], [.7, 1, .09], [.5, 1, .06], [.84, .78, .07], [1.1, .6, .07], [1.22, .3, .08], [1.25, .05, .08], [1.22, -.22, .08], [1.02, -.66, .1]]) curl(s * a, b, r);
    for (const [a, b, c, d] of [[.2, 1.02, .46, 1.05], [.3, .94, .62, .87], [1.17, .5, 1.24, .4], [1.3, .2, 1.3, .12], [1.3, -.05, 1.3, -.13], [1.15, -.38, 1.22, -.5]]) put('azulejoWhite', [[s * a, b - .018], [s * c, d - .018], [s * c, d + .018], [s * a, b + .018]], .05);
    for (const [a, b, r] of [[1.22, -.74, .1], [1.05, -.78, .1], [.88, -.86, .1], [.7, -.95, .1], [.5, -1.02, .09], [.3, -1.08, .09]]) { put('cobalt', oval(s * a, b, r, r * .9, 8), .052); put('limeCobalt', oval(s * a, b, r * .74, r * .66, 8), .056); put('azulejoWhite', oval(s * a, b + .01, r * .34, r * .3, 6), .06); } } curl(0, -1.06, .13);
  // far hills, roofs of the town in rows down to the river, grass in front
  put('azulejoSky', [[-.96, .18], [-.5, .25], [0, .3], [.5, .22], [.96, .16], [.97, -.12], [-.97, -.12]]); put('azulejo', [[-.98, .02], [.98, .02], [.92, -.28], [-.92, -.28]], .07); put('limeCobalt', [[-.92, -.28], [.92, -.28], [.72, -.5], [.4, -.64], [-.4, -.64], [-.72, -.5]], .07);
  const roll = (i: number, k: number) => ((i * 73 + k * 151 + i * k * 31) % 97) / 97;
  for (let k = 0; k < 6; k++) { const wide = .5 + .09 * k, n = 9 + k; for (let i = 0; i < n; i++) { const a = -wide + 2 * wide * (i + .5 + .5 * (roll(i, k) - .5)) / n, y0 = .17 - k * .075 - .1 * (a / .9) ** 2 + .03 * roll(k, i), g = .025 + .03 * roll(i + 3, k), h = .04 + .05 * roll(i, k + 5), d = .072 + k * .0012; put(roll(i, k + 2) < .25 ? 'azulejoSky' : 'azulejoWhite', [[a - g, y0], [a + g, y0], [a + g, y0 + h], [a - g, y0 + h]], d); put(roll(i + 1, k) < .5 ? 'cobalt' : 'azulejo', [[a - g - .01, y0 + h], [a + g + .01, y0 + h], [a + g * (roll(k, i + 2) - .5), y0 + h + .035]], d + .0005); } }
  for (const [a, h, t] of [[-.28, .2, .03], [.12, .24, .035], [.46, .17, .03]]) { put('azulejoWhite', [[a - t, .08], [a + t, .08], [a + t, .08 + h], [a - t, .08 + h]], .0795); put('cobalt', [[a - t - .01, .08 + h], [a + t + .01, .08 + h], [a, .15 + h]], .08); }
  for (let i = 0; i < 9; i++) { const a = -.6 + i * .15; put('cobalt', [[a, -.6], [a + .03, -.6], [a + .07 * (i % 2 ? 1 : -1), -.36]], .078); }
  // the branch comes in from the upper right
  for (const [a, b, c, d] of [[.94, .05, .78, .2], [.78, .2, .72, .36], [.72, .36, .4, .46], [.4, .46, .08, .58], [.72, .36, .86, .46]]) { const l = Math.hypot(c - a, d - b), p = (d - b) / l * .025, q = -(c - a) / l * .025; put('cobalt', [[a + p, b + q], [c + p, d + q], [c - p, d - q], [a - p, b - q]].reverse() as [number, number][], .08); }
  for (const [a, b, r] of [[.1, .6, .12], [-.08, .55, .1], [.3, .53, .12], [.5, .5, .1], [.66, .46, .09], [.84, .42, .08]]) put('cobalt', oval(a, b, r, r * .55, 8), .079);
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
  cuts: { 0: [[1.25, 2.3, 83.75, 86.5, 'dark', entry('dark', { recess: 1.5 })]], 1: [[1.35, 2.45, 86.8, 88.4], [4.85, 5.95, 86.8, 88.4], [1.35, 2.45, 90.3, 91.9], [4.85, 5.95, 89.55, 91.9]].map(([a, b, y0, y1]): Cut => [a, b, y0, y1, 'plain', STONE]) },
  skin: (w, v) => { if (w.id === 1) for (const [a, b, y0, y1] of w.cuts) metal(w, 'rust', a, b, y0, y1, 2, y1 - .55); // red wood in all its windows
    if (w.id === 7) w.put('limeButter', 0, w.l, 87.5, 88.5, -.2, 0);
    if (w.id === 0) { w.put('white', -.05, w.l, 87.45, 87.6, 0, .2); for (const [a, b] of [[0, .45], [2.7, w.l]]) w.put('limeButter', a, b, 87.5, 89.4, -.35, 0); w.put('limeButter', 0, w.l, 89.36, 89.62, -.35, 0); w.put('limeGrey', -.1, w.l, 89.62, 89.76, -.45, .15); rail(w, 'rust', .45, 2.7, 87.6, -.2, .85, .12);
      // an open red gate of wrought iron in a deep niche, a pierced panel on either side of it
      rail(w, 'rust', 1.27, 2.28, 83.95, -.12, 1.45, .12); hood(w, v, 'rust', 1.775, .48, 85.4, .28, .04, -.1); if (!w.detail) for (const [u, y] of [[1.5, 84.3], [2.05, 84.3], [1.5, 84.9], [2.05, 84.9]]) hood(w, v, 'rust', u, .11, y, .13, .025, -.08);
      for (const u of [.72, 2.5]) { w.put('limeOld', u, u + .34, 84.5, 85.85, 0, .05); w.put('dark', u + .08, u + .26, 84.72, 85.45, .05, .055); if (!w.detail) for (let y = 84.74; y < 85.4; y += .12) w.put('limeOld', u + .08, u + .26, y, y + .05, .05, .07); } }
    if (w.id !== 1) return; w.put('white', 0, w.l + .02, 93.67, 93.95, 0, .24); w.put('limeOld', 0, w.l, 85.4, 85.55, 0, .07); for (const u of [0, 3.35]) { w.put('white', u, u + .58, 85.55, 93.6, 0, .07); if (w.detail < 2) for (const k of [.06, .2, .34, .48]) w.put('limeOld', u + k, u + k + .05, 85.8, 93.2, .07, .1); w.put('white', u - .06, u + .64, 93.2, 93.6, 0, .14); }
    for (const c of [1.9, 5.4]) vent(w, c, .7, 84.1, 84.98, 'rust'); balcony(w, 'limeGrey', 'iron', 4.1, 6.6, 89.55, .9); for (const u of [4.4, 6.05]) for (const [h, d] of [[.2, .75], [.42, .5], [.65, .25]]) w.put('limeGrey', u, u + .24, 89.39 - h, 89.55 - h, 0, d); },
};
/** Nº 89: warm brown tiles; nº 87 is a gate in the annex on its right, with a terrace over it. */
const ochre: Block = {
  cuts: { 0: [...row([1.25, 6.35], .5, 85, 86.35), [3.3, 4.25, 82.56, 86.3, 'door', entry('timberDark', STONE)], ...row([1.25, 6.35], .48, 88.1, 89.65), [3.3, 4.2, 87.6, 89.7, 'casement', open(STONE)]] },
  skin: (w) => { eaves(w, 91.55); if (w.id) return; coat(w, 'limeGrey', 0, w.l, w.foot, 84.1, .05); balcony(w, 'limeGrey', 'iron', 2.65, 4.85, 87.6, .7); for (const c of [1.3, 6.3]) vent(w, c, .3, 83.35, 83.8, 'iron'); w.put('limeGrey', 3.3, 4.25, w.foot, 82.85, -.14, .06);
    const a = w.l + .02, b = w.l + 2.05; w.put('mosaicUmber', a, a + .4, 81.5, 86.85, -3.3, 0); w.put('mosaicUmber', b - .4, b, 81.5, 86.85, -3.3, 0); w.put('mosaicUmber', a + .4, b - .4, 85.1, 86.85, -3.3, 0); w.put('doorGreen', a + .4, b - .4, 81.5, 85.1, -.3, -.25); w.put('limeGrey', a, b, 86.85, 87, -3.3, .1); rail(along0(w, 0), 'iron', a + .05, b, 87, 0, .85, .13); },
};
/** Nº 134: white tiles; two columns of faceted concrete balconies under a box of their shape, the last storey set back behind it. */
const UP = [84.4, 87.35, 90.3];
const facets: Block = {
  cuts: { 0: [[.5, 2.95, 80.58, 82.6, 'door', entry('white', { blind: true })], [5.4, 6.85, 80.69, 83.6, 'dark', entry('dark', { recess: 1.18 })], [7.35, 8.1, 80.71, 83.6, 'door', entry('doorGreen')], [8.45, 9.2, 81.6, 83.6, 'plain', PLAIN], [9.75, 11.6, 81.6, 83.6, 'plain', PLAIN], [12.1, 13.05, 81.5, 83.65, 'plain', PLAIN], [13.35, 14.6, 81.04, 83.05, 'door', entry('slabHoney', { blind: true })],
    ...UP.flatMap((y) => [...[.4, 12.75].map((a): Cut => [a, a + 1.75, y + 1, y + 2.25, 'casement', { frame: 'doorGreen', w: .07 }]), ...[3.3, 8.6].map((a): Cut => [a, a + 2.3, y + .08, y + 2.25, 'casement', { ...open(), frame: 'doorGreen', w: .07 }])])] },
  skin: (w, v) => { if (w.id > 1 && w.id < 5) eaves(w, 97.25); if (w.id) return; w.put('concrete', 0, w.l, 83.85, 84.4, 0, .12); const plan = (a: number, d: number): [number, number][] => [[a, 0], [a + .75, d], [a + 3.7, d], [a + 4.45, 0]], p = (a: number) => plan(a, 1.5);
    for (const a of [2.35, 7.55]) for (const y of [...UP, 92.95]) { const top = y > 92; prism(w, v, 'concrete', p(a), y - .2, y + .02); const q = p(a), f = pen(w, v), h = w.l / 2; for (let i = 1; i < q.length; i++) { const [s, e] = [q[i - 1], q[i]], to = (c: [number, number]): P => { const g = f.at(c[0] - h, 0, c[1]); return [g.x, g.z]; }, g = along(w, to(s), to(e)); g.put(i === 2 ? 'concrete' : 'limeAsh', 0, g.l, y + .02, y + .85, -.1, 0); if (!top) { g.put('timberDark', 0, g.l, y + 1.08, y + 1.14, -.08, -.02); for (const u of [.06, g.l / 2, g.l - .1]) g.put('timberDark', u, u + .04, y + .85, y + 1.1, -.07, -.03); } } if (top) prism(w, v, 'concrete', q, y + .8, y + .86); }
    // the white head of the front and the last storey behind it
    w.put('white', 0, w.l, 92.9, 94.75, -.2, .1); w.put('limeGrey', 0, w.l, 94.75, 94.82, -.25, .14); const b = along0(w, -1.25); for (const [a, e] of [[1, 2.6], [3.6, 5.8], [8.9, 11.1], [12.4, 14]]) { b.put('doorGreen', a - .07, e + .07, 95.48, 96.97, 0, .05); b.put('glass', a, e, 95.55, 96.9, .05, .07); } b.put('white', 0, w.l, 97, 97.25, 0, .24);
    // in the niche: steps, a glazed door, a hand rail; the gate that lifts has its ribs
    if (w.detail < 2) { for (let i = 0; i < 2; i++) w.put('limeOld', 5.4, 6.85, 80.5, 80.92 + .17 * i, -1.18, -.12 - .34 * i); metal(w, 'doorGreen', 5.4, 6.85, 81.1, 83.6, 2, 83.1, -1); w.put('doorGreen', 5.4, 6.85, 82, 82.08, -1.07, -1); for (let y = 80.95; y < 82.5; y += .28) w.put('limeGrey', .5, 2.95, y, y + .03, -.05, .0); w.put('limeTan', 13.96, 13.99, 81.15, 83, -.05, .0); } /* the storey set back stands 1.25 m behind the front */ w.put('glass', 5.4, 6.85, 81.1, 83.6, -1.17, -1.06); for (const [a, e, y0, y1, k] of [[8.45, 9.2, 81.6, 83.6, 1], [9.75, 11.6, 81.6, 83.6, 2], [12.1, 13.05, 81.5, 83.65, 1]]) metal(w, 'doorGreen', a, e, y0, y1, k, 82.95); w.put('limeGrey', 0, .5, w.foot, 80.95, 0, .05); w.put('limeGrey', 2.95, 5.4, w.foot, 80.95, 0, .05); w.put('limeGrey', 8.1, 13.35, w.foot, 81.35, 0, .05); },
};
/** Nº 91: brown glazed tiles, pale panels joining the windows from storey to storey, two columns of blind white balconies; one pale belt over the dark ground floor. */
const LIGHTS = [[1.05, 2.25], [5.25, 5.85], [8.3, 8.9], [12.35, 13.7]] as const, BOXES = [[2.4, 4.8], [9.35, 11.75]] as const, LEVEL = [85.68, 88.52, 91.38];
const belted: Block = {
  cuts: { 0: [[1.05, 3.9, 81.32, 84.5, 'door', entry('dark', { blind: true })], [5.85, 7.25, 81.67, 84.5, 'dark', entry('dark', { recess: 1.18 })], [7.4, 8.05, 82.65, 84.5, 'plain', PLAIN], [8.1, 9, 81.93, 84.5, 'door', entry('sheetGrey', { glazed: true })], [9.7, 13.6, 82.7, 84.5, 'plain', PLAIN],
    ...LEVEL.flatMap((y) => [...LIGHTS.map(([a, b]): Cut => [a, b, y, y + 1.43, 'casement', open()]), ...BOXES.map(([a, b]): Cut => [a + .5, b - .3, y, y + 1.3, 'casement', open()])])] },
  skin: (w) => { if (w.id > 1 && w.id < 5) { w.put('limeOld', -.02, w.l + .02, 96.65, 96.9, 0, .2); return; } if (w.id) return; const pale = 'limeOld'; coat(w, 'slateDark', 0, w.l, w.foot, 84.57, .04); w.put(pale, 0, w.l, 84.57, 85.66, 0, .1); w.put(pale, 0, w.l, 92.95, 94.25, -.2, .12); w.put('limeGrey', 0, w.l, 94.25, 94.32, -.25, .16);
    for (const y of LEVEL) { const next = y > 91 ? 92.95 : y + 2.84; for (const [a, b] of LIGHTS) { w.put(pale, a, b, y + 1.43, next, 0, .05); rail(w, 'iron', a, b, y, .07, .5, .12); } for (const [a, b] of BOXES) { w.put(pale, a + .5, b - .3, y + 1.3, next, 0, .05);
        const low = y - 1.11, top = y + .42; w.put(pale, a, b, low, top, 1.13, 1.25); for (const u of [a, b - .12]) w.put(pale, u, u + .12, low, top, 0, 1.13); w.put('limeGrey', a + .12, b - .12, y - .2, y - .05, 0, 1.13); w.put('limeGrey', a - .02, b + .02, top, top + .05, 1.1, 1.28); } }
    w.put('glass', 5.85, 7.25, 82.08, 84.5, -1.17, -1.06); w.put('slateDark', 8.1, 9, w.foot, 82.02, -.1, .05); for (const [a, e] of [[7.4, 8.05], [9.7, 13.6]]) w.put('limeGrey', a - .05, e + .05, 82.58, 82.68, -.1, .08);
    // the gate: three leaves under a louvred head; mullions of the shop window; steps in the niche
    if (w.detail < 2) { for (let y = 83.75; y < 84.45; y += w.detail ? .2 : .1) w.put('iron', 1.1, 3.85, y, y + .04, -.06, -.01); for (const u of [1.98, 2.92]) w.put('iron', u, u + .04, 81.45, 83.7, -.06, .0); metal(w, 'limeGrey', 9.7, 13.6, 82.7, 84.5, 3, 84.43); metal(w, 'limeGrey', 7.4, 8.05, 82.65, 84.5, 1, 83.8); metal(w, 'limeGrey', 8.1, 9, 82, 84.5, 1, 83.8); metal(w, 'limeGrey', 5.85, 7.25, 82.08, 84.5, 2, 83.8, -1); for (let i = 0; i < 2; i++) w.put('limeGrey', 5.85, 7.25, 81.5, 81.9 + .17 * i, -1.18, -.15 - .34 * i); } },
};
/** The garage by nº 97: a dark gate under a flat terrace with a lattice parapet. */
const garage: Block = {
  cuts: { 0: [[.7, 3.25, 84.05, 86.1, 'door', entry('doorGreen')]] },
  skin: (w) => { if (w.id > 1) return; w.put('limeGrey', 0, w.l, 86.35, 86.65, 0, .12); w.put('limeGrey', 0, w.l, 86.65, 87, -.16, .02); w.put('limeGrey', 0, w.l, 88.05, 88.2, -.2, .06); const n = Math.round(w.l / .32), s = w.l / n; for (let i = 0; i <= n; i++) w.put('limeGrey', Math.max(0, s * i - .06), Math.min(w.l, s * i + .06), 87, 88.05, -.13, -.02); if (w.detail < 2) for (const y of [87.3, 87.65]) w.put('limeGrey', 0, w.l, y, y + .08, -.13, -.02); },
};
export const { front: junqueiroFront, relief: junqueiroRelief } = measuredFronts({ 177414128: pink, 295089717: cream, 654739910: grey, 439123343: villa, 709224143: terrace, 301682245: crimson, 1467026795: arched, 796067580: jets, 194890713: slate, 837287654: beige, 1716128775: tiles, 1061192909: fluted, 1921939326: ochre, 1527095565: facets, 1051304366: belted, 530483916: garage });
