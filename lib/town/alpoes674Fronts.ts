import type { P } from './city.ts';
import { along, coat, faces, glazed, rail, type Block, type Cut, type Wall } from './santana605Fronts.ts';

// Azinhaga dos Alpões and the upper end of Rua de Santa Teresa, 2026 (ticket 674): openings and relief of the volumes in scripts/town/alpoes674.mjs.
// Street View of September 2026 from five places, +-0.2 m along the street. Dossier: dossiers/today/rua-de-santa-teresa/674
type Span = readonly [number, number];
const grid = (cols: readonly Span[], rows: readonly Span[], more?: Cut[5], pane: Cut[4] = 'casement'): Cut[] => cols.flatMap(([a, b]) => rows.map(([y0, y1]): Cut => [a, b, y0, y1, pane, more]));
const at = (w: Wall, u: number, y: number, d: number) => w.f.at(u - w.l / 2, y, d);
/** A roller blind let down over the upper `share` of an opening. */
const roller = (w: Wall, a: number, b: number, y0: number, y1: number, share: number, finish = 'white') => { if (w.detail < 2) w.put(finish, a, b, y1 - (y1 - y0) * share, y1, -.08, -.03); };
/** Blinds at uneven heights, as they hang on any one day. */
const rollers = (w: Wall, shares: readonly number[], finish?: string) => w.cuts.forEach(([a, b, y0, y1, pane], i) => { const s = shares[i % shares.length]; if (s && pane === 'casement') roller(w, a, b, y0, y1, s, finish); });
/** The leaf of a garage: boards across in a frame of its own, `panes` panes of glass on top. */
const leaf = (w: Wall, finish: string, a: number, b: number, y0: number, y1: number, panes = 0) => { w.put(finish, a, b, y0, y1, .01, .04); if (w.detail > 1) return; const n = Math.max(3, Math.round((y1 - y0) / .42)); for (let i = 1; i < n; i++) { const y = y0 + (y1 - y0) * i / n; w.put('limeDark', a + .06, b - .06, y, y + .025, .04, .05); }
  for (let i = 0; i < panes; i++) { const c = a + (b - a) * (i + .5) / panes; w.put('glass', c - .2, c + .2, y1 - .55, y1 - .2, .04, .055); } };
/** A concrete box before a balcony: floor, front and ends. */
const tray = (w: Wall, finish: string, a: number, b: number, low: number, high: number, d: number) => { w.put(finish, a, b, low, low + .2, 0, d); w.put(finish, a, b, low, high, d - .14, d); for (const u of [a, b - .14]) w.put(finish, u, u + .14, low, high, 0, d - .14); };
/** One thin rail on short posts over a parapet. */
const handrail = (w: Wall, finish: string, a: number, b: number, y: number, d: number) => { if (w.detail > 1) return; for (const h of [.14, .3]) w.put(finish, a, b, y + h, y + h + .04, d - .1, d - .06); for (let i = 0, n = Math.max(1, Math.round((b - a) / 1.4)); i <= n; i++) { const u = a + (b - a - .04) * i / n; w.put(finish, u, u + .04, y, y + .34, d - .1, d - .06); } };

/** A wall that follows the fall of the ground, from p to q, `h` high over it, `deep` below, its coping on top. Its face looks to the right of the way back from q to p. */
export const fall = (w: Wall, finish: string, cap: string | undefined, p: P, q: P, g0: number, g1: number, h: number, low0: number, low1 = low0, t = .28) => { const { f, l } = along(w, p, q), { kit } = w, at3 = (u: number, y: number, d: number) => f.at(u - l / 2, y, d), up = f.out.clone().set(0, 1, 0), back = f.out.clone().negate(), y0 = g0 + h, y1 = g1 + h;
  kit.material = finish; kit.quad(at3(0, low0, 0), at3(l, low1, 0), at3(l, y1, 0), at3(0, y0, 0), f.out); kit.quad(at3(l, low1, -t), at3(0, low0, -t), at3(0, y0, -t), at3(l, y1, -t), back);
  const side0 = at3(0, 0, 0).sub(at3(1, 0, 0)); kit.quad(at3(0, low0, -t), at3(0, low0, 0), at3(0, y0, 0), at3(0, y0, -t), side0); kit.quad(at3(l, low1, 0), at3(l, low1, -t), at3(l, y1, -t), at3(l, y1, 0), side0.clone().negate()); // its two ends
  if (!cap) { kit.quad(at3(0, y0, 0), at3(l, y1, 0), at3(l, y1, -t), at3(0, y0, -t), up); return; } kit.material = cap; const e = .05, c = .1;
  kit.quad(at3(0, y0 + c, e), at3(l, y1 + c, e), at3(l, y1 + c, -t - e), at3(0, y0 + c, -t - e), up); kit.quad(at3(0, y0, e), at3(l, y1, e), at3(l, y1 + c, e), at3(0, y0 + c, e), f.out); kit.quad(at3(l, y1, -t - e), at3(0, y0, -t - e), at3(0, y0 + c, -t - e), at3(l, y1 + c, -t - e), back); };
/** Paving at heights given for its four corners, lifted wherever the land as drawn would come through it. */
export const floor = (w: Wall, finish: string, [a, b, c, d]: readonly [P, P, P, P], ys: readonly [number, number, number, number], lift = .05) => { const far = (p: P, q: P) => Math.hypot(q[0] - p[0], q[1] - p[1]), step = w.detail ? 3 : 1.5, n = Math.max(1, Math.ceil(Math.max(far(a, b), far(d, c)) / step)), m = Math.max(1, Math.ceil(Math.max(far(a, d), far(b, c)) / step)), up = w.f.out.clone().set(0, 1, 0);
  const at3 = (i: number, j: number) => { const s = i / n, t = j / m, mix = (p: number, q: number, r: number, v: number) => (p * (1 - s) + q * s) * (1 - t) + (v * (1 - s) + r * s) * t, x = mix(a[0], b[0], c[0], d[0]), z = mix(a[1], b[1], c[1], d[1]), y = mix(...ys); return w.f.out.clone().set(x, Math.max(y, (w.land?.(x, z) ?? -99) + lift), z); };
  w.kit.material = finish; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) w.kit.quad(at3(i, j), at3(i + 1, j), at3(i + 1, j + 1), at3(i, j + 1), up); };
/** The south side of Rua Miguel Torga from the crossing down to no. 231: [place at the wall, height, place on the kerb, height]. The kerb lies on the edge of the asphalt as the town draws it (+.1 m), up to 1.2 m under the laser on the steep part. */
const TORGA: readonly (readonly [P, number, P, number])[] = [
  [[956, 270.9], 118.3, [956, 267.35], 118.5], [[966, 270.9], 118.12, [966, 267.3], 118.52], [[973, 270.9], 117.84, [973, 267.2], 118.28], [[984.6, 271.2], 117.4, [984.6, 267.15], 117.56], [[996, 269.8], 116.95, [996, 267.1], 116.62], [[1004, 269.7], 116.05, [1004.7, 265.95], 115.93],
  [[1012, 269.5], 115.35, [1012, 264.85], 115.14], [[1018.5, 268], 114.85, [1018.5, 263.85], 114.62], [[1024, 266.6], 114.6, [1026.6, 261.25], 114.38], [[1033, 263], 114.75, [1033.1, 258.95], 114.66], [[1041, 262], 114.5, [1038.9, 256.85], 114.56], [[1047, 259.7], 113.9, [1045, 253.5], 113.94], [[1053, 257.2], 112.6, [1051.1, 250], 112.5],
  [[1060, 254.4], 111.85, [1057.2, 246.6], 111.7], [[1069, 252.4], 111.5, [1063.4, 243.2], 111.53], [[1077.9, 250.7], 111.1, [1069.5, 239.8], 111.13]];
/** The white wall of Avenida Marnoco e Sousa, on the outer edge of its pavement, off the panorama: [place, height of the pavement]. */
const MARNOCO: readonly (readonly [P, number])[] = [[[952.6, 292.9], 117.64], [[949.2, 304.5], 117.33], [[947.1, 312.5], 116.97], [[945, 320.5], 117.22], [[942.8, 330.5], 117.25], [[940.6, 340.5], 118.4]];
/** The outer edge of the pavement as the town draws it, abreast of those places. */
const EDGE: readonly P[] = [[950.8, 292.6], [948.2, 304.5], [946.4, 312.5], [944.4, 320.5], [942.2, 330.5], [940.1, 340.5]];
/** Dark slabs in the pale stone of the square: middle, length along the street, breadth. Their number and spread follow the panorama, their places are free. */
const SLABS: readonly (readonly [number, number, number])[] = [[956.4, 274.3, 2.6], [959.8, 272.9, 2], [956.9, 278, 3], [960.6, 276.4, 2.4], [958.2, 281, 2.2], [961.6, 279.7, 2.8], [955.6, 283.2, 2.4], [959.6, 284.4, 3], [962.2, 283.2, 1.8], [956.8, 286.6, 2.8], [960.9, 287.4, 2.2], [954.9, 289.2, 2], [958.4, 289.9, 2.6], [962, 290.6, 2.4], [956.5, 292.6, 3], [960.3, 293.2, 2], [966.4, 274.2, 2.2], [971.2, 273.4, 2.6], [977.4, 273.2, 2.4], [964.2, 272.6, 1.8]];

// ---- Rua de Santa Teresa
const GREEN = { frame: 'white', w: .05 }, RIM = { frame: 'pitch', w: .06 };
/** White, white sashes in green outer frames: a garage under the balcony, two axes beside it. */
const whiteHouse: Block = {
  frame: 'white', lights: [[903, 237.2, .5], [901.4, 240.8, .5], [898.3, 240.6, .3]], stacks: [{ at: [905.7, 231.8], w: .9, d: 1, top: 130 }],
  cuts: { 0: [[1.4, 2.9, 121.35, 123.6, 'door', { colour: 'white', glazed: true, ...RIM }], ...grid([[4.3, 5.3], [6.3, 7.25]], [[121.95, 123.6], [118.5, 120.1]], RIM), [1.35, 2.8, 118.5, 120.15, 'casement', RIM], [4.3, 5.3, 116.05, 117.2, 'casement', RIM], [6.35, 7.35, 115.1, 118.1, 'door', { colour: 'pitch' }]],
    1: [], 2: grid([[1.3, 2.4], [5.6, 6.7]], [[118.4, 119.9], [121.8, 123.3]]), 3: [] },
  skin: (w) => {
    w.put('limeCream', -.05, w.l + .05, 123.95, 124.2, 0, .32); if (w.id) return;
    // pale bands under and over the sashes, piers between the axes, a garland under the lower window
    for (const [u, v] of [[0, .55], [3.35, 3.95], [7.75, w.l]] as const) w.put('white', u, v, w.foot, 123.95, 0, .07);
    for (const y of [121.75, 118.3]) w.put('limeSand', 4.1, 7.45, y, y + .12, 0, .1); for (const y of [123.68, 120.2]) w.put('limeCream', 4.1, 7.45, y, y + .1, 0, .09);
    w.put('limeSand', 1.1, 3.05, 118.3, 118.42, 0, .12); w.put('limeSand', 1.1, 3.05, 120.25, 120.37, 0, .12);
    if (!w.detail) for (let i = 0; i < 7; i++) { const c = 1.35 + i * .25; w.put('limeCream', c, c + .17, 117.75 + (i % 2) * .08, 118.0 + (i % 2) * .08, 0, .05); }
    tray(w, 'white', 1.05, 3.1, 121.0, 121.95, .85); rail(w, 'pitch', 1.05, 3.1, 121.95, .82, .32, .2); w.put('limeButter', 1.05, 3.1, 120.96, 121, 0, .85);
    w.put('limeCream', .78, 3.25, 117.3, 117.45, 0, .1); leaf(w, 'panelJade', .9, 3.1, 114.35, 117.2);
    if (w.detail < 2) for (let u = 4.35; u < 5.3; u += w.detail ? .4 : .18) w.put('pitch', u, u + .03, 116.05, 117.2, .03, .06);
  },
};
/** Its neighbour: cream below, white above, brown sashes, windows of a basement. */
const creamHouse: Block = {
  frame: 'doorMaroon', lights: [[906.2, 237.9, .6], [905.5, 242.6, .5]], stacks: [{ at: [909.4, 231.2], w: 1.1, d: .8, top: 128.9 }],
  cuts: { 0: [[.3, 1.15, 115.35, 118.05, 'door', { colour: 'timberDark' }], ...grid([[.3, 1.15], [1.85, 3.25], [4.3, 5.85]], [[118.6, 120.05], [121.95, 123.5]], GREEN), ...grid([[1.85, 3.1], [4.3, 5.85]], [[116.45, 117.25]], GREEN)],
    1: [], 2: grid([[1.2, 2.3], [4.4, 5.5]], [[118.6, 120.1], [121.9, 123.3]]), 3: [] },
  skin: (w) => {
    w.put('limeCream', -.05, w.l + .05, 124, 124.25, 0, .32); if (w.id) return;
    coat(w, 'white', 0, w.l, 120.9, 124, .04); w.put('limeCream', 0, w.l, 118.28, 118.42, 0, .09); w.put('limeCream', 1.5, 6.2, 120.3, 120.42, 0, .1); w.put('limeCream', 1.5, 6.2, 121.7, 121.82, 0, .1);
    for (const [u, v] of [[0, .27], [1.3, 1.72], [3.55, 3.97], [w.l - .5, w.l - .08]] as const) w.put('limeCream', u, v, 118.42, 124, 0, .07); coat(w, 'limeSand', 0, w.l, w.foot, 116.2, .06);
    if (!w.detail) for (const [a, b] of [[1.9, 3.2], [4.35, 5.8]] as const) for (let u = a; u < b - .1; u += .26) w.put('limeSand', u, u + .17, 120.6, 120.8, 0, .05);
  },
};

const DARK = { frame: 'white', w: .09 }, STONE = { frame: 'white', w: .26, lowTransom: true };
/** Dark grey flats: a white foot, balcony doors in the middle, a screen of lattice before the stair, the last storey open. */
const greyFlats: Block = {
  frame: 'white', stacks: [{ at: [915.5, 235.6], w: .7, d: .7, top: 133.9 }], lights: [[919, 236.6, .3]],
  cuts: { 0: [...grid([[4.15, 5.15], [6.6, 7.5]], [[117.28, 118.17]], DARK), [9.45, 10.15, 116.75, 119.25, 'door', { colour: 'white', glazed: true }], ...grid([[1.7, 2.6], [4.2, 5.1], [6.7, 7.45]], [[119.38, 120.8]], STONE),
      ...grid([[1.4, 2.9], [6.3, 7.8]], [[122.75, 123.9], [125.7, 126.85]], DARK), ...grid([[3.9, 5.4]], [[121.75, 123.9], [124.7, 126.85]], { ...DARK, colour: 'white', glazed: true }, 'door'), [1.35, 2.9, 128.6, 129.75, 'casement', DARK], [3.85, 10.5, 128.2, 130.1, 'bare', { recess: 1.15 }]],
    1: [], 2: grid([[1.6, 2.9], [4.9, 6], [8, 9.3]], [[119.5, 120.8], [122.6, 123.9], [125.6, 126.85], [128.5, 129.7]], DARK), 3: [] },
  skin: (w, v) => {
    w.put('limeSmoke', -.05, w.l + .05, 130.28, 130.36, 0, .45); w.put('dark', -.08, w.l + .08, 130.34, 130.46, .4, .5); // a thin slab, dark along its edge
    if (w.id === 0 || w.id === 2) coat(w, 'white', 0, w.l, w.foot, 119.3, .04); if (w.id) return;
    for (const [i, [a, b, y0, y1, pane]] of w.cuts.entries()) if (y0 > 119.3 && y1 < 130 && pane !== 'plain') roller(w, a, b, y0, y1, [.75, .5, .95, .6][i % 4]);
    for (const [a, b] of [[1.7, 2.6], [4.2, 5.1], [6.7, 7.45]] as const) { w.put('white', a - .35, b + .35, 121.08, 121.25, 0, .22); w.put('white', a - .3, b + .3, 119.25, 119.36, 0, .14); }
    leaf(w, 'limeCream', 1.1, 3.2, 115.9, 118.17, 4);
    for (const y of [121.7, 124.65]) { w.put('white', 3.45, 5.65, y - .14, y, 0, .85); rail(w, 'white', 3.45, 5.65, y, .82, 1); if (w.detail < 2) for (const u of [3.7, 5.2]) w.put('limeSmoke', u, u + .2, y - .42, y - .14, 0, .55); }
    // white strips crossing before the stair, in two fields: the band of the third floor runs between them
    for (const [y0, y1] of [[119.6, 124.22], [124.62, 127.35]] as const) { w.put('dark', 9.15, 10.35, y0, y1, .0, .02); w.kit.material = 'white'; const step = w.detail > 1 ? 1.2 : w.detail ? .6 : .3, tall = y1 - y0, wide = 1.2;
      for (let c = -wide; c < tall; c += step) for (const k of [1, -1]) { const lo = Math.max(0, c), hi = Math.min(tall, c + wide); if (hi - lo < .05) continue; const u = (y: number) => k > 0 ? 9.15 + y - c : 10.35 - y + c; w.kit.beam(at(w, u(lo), y0 + lo, .06), at(w, u(hi), y0 + hi, .06), .05, .03, w.f.out); }
      for (const u of [9.1, 10.33]) w.put('white', u, u + .06, y0, y1, 0, .09); for (const y of [y0 - .05, y1]) w.put('white', 9.1, 10.39, y, y + .05, 0, .09); }
    // the open storey: its floor, a thin rail, one post; the wall behind it
    w.put('white', 3.7, w.l, 127.68, 127.9, 0, .35); rail(w, 'white', 3.75, 10.9, 127.9, .32, .72, .13); w.put('limeSlate', 6.95, 7.15, 127.9, 130.15, .05, .25);
    // inside: a ceiling of a pale rose, all that is seen from the street; the two windows at the back are an assumption
    w.put('mosaicRed', 3.9, 10.45, 130.04, 130.09, -1.13, 0); if (w.detail < 2) { const back: Wall = { ...w, put: (f, u0, u1, y0, y1, d0, d1) => w.put(f, u0, u1, y0, y1, d0 - 1.13, d1 - 1.13) }; for (const [a, b] of [[4.3, 5.9], [7.7, 9.3]] as const) glazed(back, 'white', a, b, 128.3, 129.85, .03, 2); } w.put('limeDark', 3.86, 10.49, 128.2, 130.08, -1.16, -1.11);
    // low boxes of sheet that stand on the slopes
    const p = v[0], r = v[1], l = Math.hypot(r[0] - p[0], r[1] - p[1]), ux = (r[0] - p[0]) / l, uz = (r[1] - p[1]) / l;
    for (const [x, z, half, deep, low, high] of [[917.3, 244.7, 1.5, 3, 131.2, 133.3], [922.6, 246, 1.1, 3, 130.9, 132.9], [922.9, 239.3, 1.2, 3.8, 131.8, 133.1]] as const) { const s = along(w, [x - ux * half, z - uz * half], [x + ux * half, z + uz * half]); s.put('limeSmoke', 0, s.l, low, high - .1, -deep, 0); s.put('lead', -.08, s.l + .08, high - .1, high, -deep - .08, .08); if (w.detail < 2) glazed(s, 'white', .2, s.l - .2, high - .75, high - .15, .02, 2); }
  },
};

const BANDS: readonly Span[] = [[121.45, 122.75], [124.6, 125.95], [127.6, 128.9], [130.75, 132.1], [133.6, 134.95]], FLOORS = [120.5, 123.55, 126.55, 129.65, 132.6];
/** White flats in rows of brown glass, green garages under them; open balconies at the crossing. */
const bandFlats: Block = {
  frame: 'doorMaroon', stacks: [{ at: [936.8, 244.3], w: .9, d: 1.6, top: 139.2 }],
  cuts: { 0: [...grid([[0.05, 2.85], [3.25, 6.45], [7.05, 10.25]], BANDS), ...grid([[10.95, 13.3]], FLOORS.map((y) => [y + .05, y + 2.25] as const), { colour: 'doorMaroon', glazed: true }, 'door'), ...grid([[13.9, 17.9]], BANDS), [10.7, 13.3, 117.95, 120.1, 'door', { colour: 'doorMaroon', glazed: true }]],
    1: grid([[.4, 2.8]], BANDS), 2: grid([[.3, 2.5]], BANDS), 3: grid([[.5, 3.1], [3.9, 6.5]], BANDS), 4: [], 5: [], 6: grid([[.7, 2.2], [6.4, 7.9]], BANDS), 7: [], 8: grid([[.9, 2.4], [3.6, 4.6], [5.9, 7.4]], BANDS), 9: [] },
  skin: (w) => {
    w.put('white', 0, w.l, 135.4, 136.4, -.2, .02); if (w.id > 3) return;
    if (w.detail < 2) for (const [y0] of BANDS) for (const [a, b, c] of w.cuts) if (c === y0) w.put('shutter', a - .02, b + .02, y0 - .09, y0, 0, .05);
    rollers(w, w.id ? [.5, .9, 0] : [.9, .6, .95, .5, .85, .25, .95, .9, .7, .4, 0]);
    if (w.id) { for (const y of FLOORS) w.put('white', 0, w.l, y - .2, y + .9, 0, .12); return; }
    for (const [u, v] of [[2.85, 3.25], [6.45, 7.05], [10.25, 10.6]] as const) for (const [y0, y1] of BANDS) w.put('limeAsh', u, v, y0, y1, 0, .02);
    for (const [a, b, y1, finish] of [[.05, 2.35, 119.98, 'panelJade'], [3.25, 6.45, 119.98, 'limeOlive'], [6.95, 9.75, 119.98, 'panelJade']] as const) leaf(w, finish, a, b, 116.65 + a * .11, y1);
    for (const [u, v] of [[2.35, 3.25], [6.45, 6.95], [9.75, 10.6]] as const) w.put('limeSmoke', u, v, w.foot, 120.3, 0, .05); w.put('doorMaroon', 10.6, 13.5, 120.12, 120.34, 0, .12);
    // the open part steps out of the plane: trays of white, brown behind them
    for (const y of FLOORS) { coat(w, 'doorRed', 10.65, 13.65, y + .02, y + 2.5, .02); tray(w, 'white', 10.65, w.l, y - .25, y + .9, .85); } w.put('white', 10.65, w.l, 135.2, 136.9, 0, .85);
  },
};

// ---- concrete of Azinhaga dos Alpões
const TOPS = [121, 123.65, 126.3, 128.9, 131.5], HEADS = [122.45, 125.1, 127.7, 130.3, 132.9], ROWS: readonly Span[] = TOPS.map((y, i) => [y + .03, HEADS[i]] as const), TRAY = 'limeTan', BACK = 'rubbleGrey';
/** The long block: trays of concrete from end to end, one bay of balconies standing out. */
const longBlock: Block = {
  frame: 'dark', split: true, stacks: [{ at: [991, 281.7], w: .6, d: .6, top: 138.1 }, { at: [995.6, 283.3], w: .6, d: .6, top: 138 }],
  cuts: { 0: [...grid([[1.2, 3.4], [4.8, 7], [8.4, 10.6], [12, 14.2], [15.6, 17.8], [19, 21.2]], ROWS)], 1: [], 2: [], 3: grid([[1.8, 4.2]], ROWS), 4: [], 5: [...grid([[1.6, 3.4], [4.3, 5.8], [9.3, 10.9]], ROWS)], 7: [],
    6: [...grid([[1.5, 2.25], [9.7, 11.6], [13.7, 15.8], [17, 18.9], [20.3, 22.3], [24.5, 26.4]], ROWS), ...grid([[6.4, 8.8]], ROWS.map(([y, h]) => [y - .9, h] as const), { colour: 'dark', glazed: true }, 'door'), ...grid([[6.4, 7.8], [9.6, 10.9], [13.9, 15.2]], [[118.55, 119.6]])] },
  skin: (w) => {
    if (w.id === 7) { w.put(TRAY, 0, w.l, 132.9, 134.7, -.2, .02); return; } const d = w.id === 6 ? .5 : .35, a = w.id === 6 || w.id === 0 ? 0 : -.3, b = w.l + (w.id === 6 ? 0 : .3);
    for (const [y0, y1] of [[119.8, 121], ...HEADS.slice(0, 4).map((y, i) => [y, TOPS[i + 1]])]) w.put(TRAY, a, b, y0, y1, 0, d); w.put(TRAY, a, b, 132.9, 134.7, -.25, d);
    rollers(w, [.9, 0, .5, .95, 0, .7, .35, 0, .9, .6, 0]); if (w.id !== 6) return;
    for (const [i, y] of TOPS.entries()) { tray(w, TRAY, 6.05, 9.1, y - 1.2, y + .05, 1.25); handrail(w, 'white', 6.1, 9.05, y + .05, 1.22); if (i) w.put(TRAY, 6.05, 9.1, y - 1.2, y - .95, .4, 1.25); } w.put(TRAY, 6.05, 9.1, 132.95, 134.8, .4, 1.25);
    // the corner over the square stands on piers; shops behind it
    for (const u of [19.9, 22.4, 24.9, 27.1]) for (const z of [-.5, -2.7]) w.put('limeSmoke', u - .2, u + .2, 115.6, 119.8, z - .2, z + .2); w.put('limeSmoke', 19.5, w.l, 114, 117.4, -3.3, -.1);
    const s = along(w, [992.5, 276.6], [984.5, 277.3]); glazed(s, 'dark', .4, s.l - .2, 117.5, 119.6, .04, 6);
    // the south side of Rua Miguel Torga: pavement from the edge of the asphalt to the white wall, which goes on past no. 1269 to the gable of no. 231
    const north = w.f.out.clone().set(0, 0, -1), low = (p: P, y: number) => Math.min(y - 1, w.land ? w.land(p[0], p[1] + .4) - .6 : y - 6);
    for (let i = 1; i < TORGA.length; i++) { const [p, g0, a, h0] = TORGA[i - 1], [q, g1, b, h1] = TORGA[i];
      floor(w, i > 13 ? 'asphalt' : 'setts', [p, q, b, a], [g0, g1, h1, h0]); // cars stand before no. 231
      w.kit.material = 'limeCream'; const c = (v: P, y: number) => w.f.out.clone().set(v[0], y, v[1]); w.kit.quad(c(a, h0 - .4), c(b, h1 - .4), c(b, h1), c(a, h0), north);
      if (p[0] >= 996) fall(w, 'limeOld', 'limeGrey', q, p, g1, g0, .95, low(q, g1), low(p, g0)); }
    const end = TORGA[TORGA.length - 1]; fall(w, 'limeOld', undefined, end[2], end[0], end[3], end[1], 0, low(end[2], end[3]), low(end[0], end[1])); fall(w, 'limeOld', undefined, [996, 269.8], [984.6, 271.2], 116.95, 117.4, 0, 110);
  },
};
const LOW: readonly Span[] = [[122.9, 124.5], [125.9, 127.6]], HIGH: readonly Span[] = [...LOW, [128.95, 130.4]];
/** The pavilion on the square: trays over piers, glass behind them, a balcony cut into the corner. */
const pavilion: Block = {
  frame: 'dark', split: true, stacks: [{ at: [969.5, 282.4], w: .5, d: .5, top: 129.4 }],
  cuts: { 0: [...grid([[.35, 2.4], [4.4, 6.4], [8.3, 10.9]], HIGH), ...grid([[13.3, 15.4], [17, 19]], LOW)], 1: grid([[1.4, 4]], LOW), 2: [], 3: grid([[1.4, 3.1], [8.9, 9.6]], LOW), 4: grid([[.3, 2.4]], LOW.map(([y, h]) => [y - 1, h] as const), { colour: 'dark', glazed: true }, 'door'), 5: grid([[.4, 2.6]], LOW.map(([y, h]) => [y - 1, h] as const), { colour: 'dark', glazed: true }, 'door'), 6: [], 7: [], 8: [...grid([[1, 2.8]], LOW), ...grid([[5, 7.2], [8.6, 10.8], [12.4, 14.6]], HIGH)] },
  skin: (w) => {
    if (w.id === 9) return; rollers(w, [.95, .5, .9, 0, .7, .95]);
    const d = .4, band = (s: Wall, a: number, b: number, high: boolean, e = d) => { for (const [y0, y1] of [[121.5, 122.85], [124.55, 125.85], ...(high ? [[127.65, 128.9]] : [])]) s.put(TRAY, a, b, y0, y1, 0, e); s.put(TRAY, a, b, high ? 130.45 : 127.65, high ? 131.75 : 129.1, -.25, e); };
    if (w.id === 0) { band(w, 0, 12.35, true); band(w, 12.35, w.l + d, false); } else if (w.id === 8) { band(w, 0, 3.9, false); band(w, 3.9, w.l, true); } else if (w.id !== 4 && w.id !== 5) band(w, w.id === 1 ? 0 : -d, w.l + (w.id === 3 || w.id === 1 ? 0 : d), false);
    if (w.id === 4) { // the open corner: floors, fronts and the roof over them
      w.put('limeSmoke', 0, w.l, 127.6, 128.1, 0, 3.2); for (const y of [121.5, 124.5]) w.put('limeSmoke', 0, w.l, y, y + .3, 0, 3.2); w.put('panelBrown', 0, w.l, 127.56, 127.6, 0, 3.15);
      for (const s of [along(w, [963.95, 291.1], [964.2, 294.4]), along(w, [964.2, 294.4], [966.9, 294.1])]) { band(s, s.l < 3 ? -.3 : 0, s.l + (s.l < 3 ? 0 : .3), false); for (const y of [122.85, 125.85]) handrail(s, 'white', .1, s.l, y, .2); } return; }
    if (w.id) return;
    // piers in two rows under the trays, panes between posts behind them
    for (const [x, z] of [[964.9, 277], [964, 281.5], [964.3, 285.6], [964.7, 289.9], [965, 293.5], [968.2, 276.8], [972.5, 276.3], [977, 275.9], [981.5, 275.5]] as const) { const s = along(w, [x + .25, z], [x - .25, z]); s.put('limeGrey', 0, s.l, 115.5, 121.55, -.35, .35); }
    const s = along(w, [970.6, 278.6], [971.6, 292.7]), n = along(w, [984.5, 277.3], [970.6, 278.6]); s.put('limeCream', 0, s.l, 116, 121.5, 0, .03);
    for (const [a, b, y0, y1, k] of [[1.6, 3.7, 118.55, 120.75, 3], [4.5, 6.3, 118.55, 120.75, 2], [7, 9, 118, 121.1, 2], [9.7, 13, 118.1, 120.8, 3]] as const) glazed(s, 'dark', a, b, y0, y1, .06, k); n.put('limeCream', 0, n.l, 116, 121.5, 0, .03); for (const a of [1, 4.4, 7.8, 11]) glazed(n, 'dark', a, a + 2.4, 118.2, 120.8, .06, 2);
    // a parapet of the same concrete on the south edge of the square
    const t = along(w, [955, 296.3], [971.8, 295]); t.put('limeSmoke', 0, t.l, 105, 117.8, -.3, 0); t.put(TRAY, 0, t.l, 117.8, 118.7, -.25, 0); t.put('limeSmoke', -.03, t.l + .03, 118.7, 118.78, -.29, .04);
    const e = along(w, [971.8, 295], [971.5, 278.8]); e.put('limeSmoke', 0, e.l, 105, 117.8, -.3, 0); const Y = 117.84;
    // pale stone with dark slabs in it, from the pavement of the avenue to the house
    floor(w, 'setts', [[954.2, 270.9], [973, 270.9], [971.8, 295], [955, 296.3]], [Y, Y, Y, Y]); floor(w, 'setts', [[973, 270.9], [972, 278.8], [984.6, 277.5], [984.6, 271.2]], [Y, 117.7, 117.5, 117.4]);
    const rim: readonly (readonly [P, number, P])[] = [[[954.2, 270.9], 118.3, [956, 270.9]], [[954.2, 275], 118.18, [954.5, 275]], [[953.2, 280], 118.12, [954.6, 280]], [[952.5, 285], 118.02, [954.75, 285]], [[951.6, 289], 117.85, [954.9, 289]], [[950.8, 292.6], 117.64, [955, 292.6]]];
    for (let i = 1; i < rim.length; i++) { const [p, g, a] = rim[i - 1], [q, h, b] = rim[i]; floor(w, 'setts', [p, q, b, a], [g, h, Y, Y], .07); } floor(w, 'setts', [[950.8, 292.6], [952.6, 292.9], [955, 296.3], [955, 292.6]], [117.64, 117.64, Y, Y], .07);
    // The land of the app lies 0.2 to 0.35 m under this edge: a kerb closes it (ticket 674, the town of 02.01.2027).
    for (let i = 1; i < rim.length; i++) { const [p, g] = rim[i - 1], [q, h] = rim[i], v = ([x, z]: P, y: number) => w.f.out.clone().set(x, y, z); w.kit.material = 'limeSmoke'; w.kit.quad(v(p, g - 1.1), v(q, h - 1.1), v(q, h + .07), v(p, g + .07), w.f.out.clone().set(q[1] - p[1], 0, p[0] - q[0]).multiplyScalar(-1)); }
    if (w.detail < 2) for (const [x, z, len] of SLABS) { const y = Y + .05 - Math.max(0, x - 972) * .033; floor(w, 'settsDark', [[x - .3, z - len / 2], [x + .3, z - len / 2], [x + .3, z + len / 2], [x - .3, z + len / 2]], [y, y, y, y], .1); };
    // the low step at the corner of the pavement and the brown rails of tube on it
    fall(w, 'limeSmoke', undefined, [950.3, 293], [951.9, 288.2], Y - .12, Y + .06, 0, 117.2, 117.2, .25);
    if (w.detail < 2) { const P5: readonly (readonly [P, number])[] = [[[951.5, 287.2], 117.9], [[951.9, 289.4], 117.88], [[951.4, 291.1], 117.8], [[950.7, 292.4], 117.72], [[950.25, 293.7], 117.6]], v = (i: number, h: number) => w.f.out.clone().set(P5[i][0][0], P5[i][1] + h, P5[i][0][1]), up = w.f.out.clone().set(0, 1, 0); w.kit.material = 'rust';
      for (let i = 0; i < 5; i++) { w.kit.beam(v(i, -.3), v(i, 1), .06, .06, w.f.out); if (i) for (const h of [.5, 1]) w.kit.beam(v(i - 1, h), v(i, h), .06, .05, up); } }
    // the white wall goes south along the avenue, a pier of the tan parapet at its near end
    fall(w, 'limeOld', 'limeGrey', [955, 296.3], [952.6, 292.9], Y, Y, .86, 112, 114);
    for (let i = 1; i < MARNOCO.length; i++) { const [p, g0] = MARNOCO[i - 1], [q, g1] = MARNOCO[i]; floor(w, 'setts', [EDGE[i - 1], EDGE[i], q, p], [g0, g1, g1, g0], .03); const under = (v: P, g: number) => Math.min(g - 1, w.land ? w.land(v[0] + 1, v[1]) - .8 : g - 5); fall(w, 'limeOld', 'limeGrey', p, q, g0, g1, 1.15, under(p, g0), under(q, g1)); }
  },
};
/** Stores below the yard: doors are an assumption, nothing of this side is seen from a street. */
const stores: Block = { rest: true, cuts: { 0: [], 1: [], 2: [], 3: [] }, skin: (w) => { w.put('limeSmoke', -.05, w.l + .05, 109.3, 109.5, 0, .12); if (w.id === 2) for (let i = 0; i < 10; i++) leaf(w, 'limeSmoke', .5 + i * 3.15, 3 + i * 3.15, 107.1, 109.1); } };
const BROWN = { frame: 'limeSand', w: .16 };
/** Cream walls and tiles under the street. Of its north-east side four openings in stone are seen over the fence, and the higher white wall beyond them. */
const bank: Block = { rest: true, frame: 'doorMaroon', cuts: { 0: [], 2: [], 3: [[3.4, 4.6, 105.55, 106.8, 'plain'], [5.9, 6.6, 105.8, 106.95, 'casement', BROWN], [7.2, 7.9, 105.8, 106.95, 'plain', BROWN], [8.5, 9.3, 104.85, 106.95, 'door', { ...BROWN, colour: 'doorMaroon', glazed: true }]] },
  skin: (w) => { if (w.id !== 3) return; coat(w, 'white', 9.6, w.l, w.foot, 108.55, .05); w.put('limeSmoke', 9.52, 9.62, 104.6, 107.8, 0, .1); w.put('limeCream', 0, 9.6, 107.68, 107.82, 0, .16);
    w.put('limeButter', 3.42, 4.58, 105.57, 106.78, -.08, -.03); w.put('limeCream', 7.22, 7.88, 105.82, 106.93, -.08, -.03); // a pale blind, a shutter let down
    if (w.detail < 2) { for (const u of [6.13, 6.37]) w.put('doorMaroon', u - .015, u + .015, 105.85, 106.9, -.1, -.06); for (const y of [106.1, 106.38, 106.66]) w.put('doorMaroon', 5.93, 6.57, y - .015, y + .015, -.1, -.06); } } };
/** The old house below it is hidden on every side: plain walls with the windows of the town, no balconies. */
const plain: Block = { rest: true, frame: 'white', cuts: { 5: [], 6: [] }, skin: () => {} }, shed: Block = { cuts: { 1: [] }, skin: () => {} };

export const BLOCKS674: Record<number, Block> = { 381034559: whiteHouse, 1600959308: creamHouse, 2135928225: greyFlats, 1823393426: bandFlats, 547969830: pavilion, 1998221312: longBlock, 1653655351: stores, 1370592642: bank, 554399323: plain, 556126245: shed };
const made = faces(BLOCKS674);
export const alpoes674Relief = made.relief;
/** The town's own windows for no. 1973, without the balconies that go with them. */
export const alpoes674Front: typeof made.front = (h, plain0) => { const look = made.front(h, plain0); return h.seed !== 554399323 || look === plain0 ? look : { ...look, holes: (s, i, l) => look.holes(s, i, l).map((o) => o.balcony ? { ...o, balcony: undefined, rail: undefined, y0: .95 } : o) }; };
