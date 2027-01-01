import type { P } from './city.ts';
import { along, balusters, bars, coat, faces, glazed, pave, rail, sheet, steps, type Block, type Cut, type Wall } from './santana605Fronts.ts';
import { arc, band, curve, level, raised, type Line } from './evenBand.ts';
import { street } from './sousa608Fronts.ts';

// Rua Aires de Campos and the south side of Rua Sousa Refoios, 2026 (ticket 668): openings and relief of the volumes in scripts/town/campos668.mjs.
// Street View of June and September 2026 from six places, +-0.2 m along the street. Dossier: dossiers/today/rua-sousa-refoios/668
type Span = readonly [number, number];
const grid = (cols: readonly Span[], rows: readonly Span[], more?: Cut[5], pane: Cut[4] = 'casement'): Cut[] => cols.flatMap(([a, b]) => rows.map(([y0, y1]): Cut => [a, b, y0, y1, pane, more]));
const at = (w: Wall, u: number, y: number, d: number) => w.f.at(u - w.l / 2, y, d);
/** The wall as lib/town/evenBand.ts asks for it. */
const plane = (w: Wall) => ({ point: (u: number, d = 0): P => { const p = at(w, u, 0, d); return [p.x, p.z]; }, level: (y: number) => y, n: [w.f.out.x, w.f.out.z] as P });
/** An even strip between two lines on a wall. */
const strip = (w: Wall, finish: string, low: Line, high: Line, d0: number, d1: number) => { w.kit.material = finish; band(w.kit, plane(w), low, high, d0, d1); };
/** A wall that ends in a curve through these points, and the moulding on it. */
const crown = (w: Wall, wall: string, edge: string, knots: readonly Span[], y0: number, t: number, d: number) => { const end = knots.length - 1, y = (u: number) => { let i = 1; while (i < end && knots[i][0] < u) i++; const [a, v] = knots[i - 1], [b, z] = knots[i], k = Math.min(1, Math.max(0, (u - a) / (b - a)));
    const m = (j: number) => j <= 0 || j >= end ? 0 : (knots[j][1] - knots[j - 1][1]) * (knots[j + 1][1] - knots[j][1]) <= 0 ? 0 : (knots[j + 1][1] - knots[j - 1][1]) / (knots[j + 1][0] - knots[j - 1][0]), h = b - a; // a smooth line through the knots that never swings over them
    return v * (1 + 2 * k) * (1 - k) ** 2 + z * k * k * (3 - 2 * k) + h * m(i - 1) * k * (1 - k) ** 2 - h * m(i) * k * k * (1 - k); };
  const line = curve(knots[0][0], knots[end][0], w.detail > 1 ? 12 : w.detail ? 24 : 48, y); strip(w, wall, level(line, y0), raised(line, .02), -.2, 0); strip(w, edge, line, raised(line, t), -.28, d); };
/** Half a ring over an opening. */
const arch = (w: Wall, finish: string, c: number, y: number, r0: number, r1: number, d0: number, d1: number, up = 1) => { const n = w.detail > 1 ? 4 : w.detail ? 7 : 14; strip(w, finish, arc(c, y, r0, Math.PI, 0, n, up), arc(c, y, r1, Math.PI, 0, n, up), d0, d1); };
/** A ball on a stone block. */
const ball = (w: Wall, finish: string, u: number, y: number, d: number, r = .17, foot = .3) => { const s = r * .9; w.put(finish, u - s, u + s, y, y + foot, d - s, d + s); if (w.detail > 1) return; const n = w.detail ? 5 : 8, m = w.detail ? 3 : 5; w.kit.material = finish;
  const ring = (k: number) => { const t = Math.PI * (k + .5) / m, q = Math.sin(t) * r; return Array.from({ length: n }, (_, i) => at(w, u + Math.cos(2 * Math.PI * i / n) * q, y + foot + r * .92 - Math.cos(t) * r, d + Math.sin(2 * Math.PI * i / n) * q)); };
  for (let k = 1; k < m; k++) w.kit.loft(ring(k - 1), ring(k), [k === 1, k === m - 1]); };
/** Roller blinds let down by these shares, one opening after another. */
const rollers = (w: Wall, shares: readonly number[], from = 0) => { if (w.detail > 1) return; w.cuts.forEach(([a, b, y0, y1, pane], i) => { const s = shares[i % shares.length]; if (s && pane === 'casement' && y0 > from) w.put('white', a, b, y1 - (y1 - y0) * s, y1, -.08, -.03); }); };
/** A slab out of the wall with a rail on it. */
const balcony = (w: Wall, stone: string, iron: string, a: number, b: number, y: number, d: number, h = .95) => { w.put(stone, a, b, y - .2, y, 0, d); rail(w, iron, a + .03, b - .03, y, d - .05, h); };
/** Iron bars before a window of the ground floor. */
const grate = (w: Wall, finish: string, a: number, b: number, y0: number, y1: number) => { if (w.detail > 1) return; for (const y of [y0 + .08, y1 - .1]) w.put(finish, a, b, y, y + .03, .05, .08); for (let u = a + .05; u < b; u += w.detail ? .4 : .14) w.put(finish, u, u + .025, y0, y1, .05, .08); };

// ---- nº 2903: the villa of the garden
const MAROON = { frame: 'limeGrey', w: .2 }, TILE = 'azulejoStraw', TRIM = 'limeFaint';
/** Painted tiles in a band: the ground of the drawing, leaves and flowers on it. */
const frieze = (w: Wall, a: number, b: number, y0: number, y1: number, d = .03) => { w.put(TILE, a, b, y0, y1, 0, d); if (w.detail) return; const h = y1 - y0, c = (y0 + y1) / 2; for (let u = a + .12, i = 0; u < b - .1; u += .26, i++) w.put(['azulejoBlue', 'yellow', 'azulejoTeal'][i % 3], u, u + .15, c - h * (i % 2 ? .3 : .1), c + h * (i % 2 ? .1 : .3), d, d + .01); };
/** A stone over the head of a window: a shell on a small cornice. */
const keyed = (w: Wall, c: number, half: number, y: number) => { w.put('limeGrey', c - half - .28, c + half + .28, y + .2, y + .3, 0, .13); w.put('limeGrey', c - .2, c + .2, y + .02, y + .48, 0, .1); if (!w.detail) for (const k of [-1, 1]) w.put('limeGrey', c + k * .3 - .1, c + k * .3 + .1, y + .28, y + .42, 0, .09); };
/** The curve of a gable over the cornice: half widths from the middle and heights. */
const scroll = (c: number, a: number, b: number, y: number, k = 1): Span[] => { const s: Span[] = [[.55, 1.48], [.9, 1.36], [1.15, 1.05], [1.35, .6], [1.75, .2]]; return [[a, y + .1], ...s.map(([u, v]): Span => [c - u * k, y + v * k]).reverse(), [c, y + 1.58 * k], ...s.map(([u, v]): Span => [c + u * k, y + v * k]), [b, y + .1]]; };
const villa: Block = {
  frame: 'doorMaroon', split: true, bare: true, arcs: 10, stacks: [{ at: [755.6, 431.6], w: .5, d: .9, top: 126.2 }, { at: [761.4, 431], w: .5, d: 1.1, top: 124.3 }],
  cuts: {
    0: [...grid([[1.65, 2.75], [3.4, 4.5]], [[115.1, 116.95]], MAROON), ...grid([[1.65, 2.75], [3.4, 4.5]], [[117.98, 120.5]], { ...MAROON, colour: 'doorMaroon', glazed: true }, 'door')], 1: [],
    2: [...grid([[.95, 1.72], [1.9, 2.67]], [[115.1, 117.03], [118.65, 120.7]], MAROON)], 3: [...grid([[1.5, 2.5]], [[115.1, 116.95], [118.6, 120.6]], MAROON)], 4: [], 5: [], 6: [], 7: [],
    8: grid([[1.2, 2.1], [3.4, 4.3]], [[115.1, 116.95], [118.6, 120.6], [122.3, 123.9]], MAROON),
    9: [[9.6, 10.7, 114.1, 116.95, 'door', { colour: 'timberDark', frame: 'limeGrey', w: .16 }], ...grid([[7.15, 8.05], [12.2, 13.05]], [[115.1, 117.05]], MAROON), ...grid([[7.15, 8.05], [12.2, 13.05]], [[118.65, 120.85]], MAROON),
      [1.5, 3.1, 115.0, 116.4, 'casement', { rise: .7, ...MAROON }], [1.5, 3.2, 118.6, 120.45, 'casement', { rise: .65, frame: 'limeGrey', w: .16 }], ...grid([[.3, 1.15], [3.45, 4.3]], [[122.35, 124.05]], { rise: .36, frame: 'limeFaint', w: .12 }), [1.6, 3, 122.3, 124.05, 'casement', { rise: .55, frame: 'limeFaint', w: .12 }]] },
  skin: (w) => {
    const main = w.id < 4, white = (a: number, b: number, y0: number, y1: number, d = .06) => w.put(TRIM, a, b, y0, y1, 0, d), top = w.id > 4 && w.id !== 9 ? 124.5 : 121.62;
    coat(w, TRIM, 0, w.l, w.foot, 115, .05); if (w.l < 1.2) { white(0, w.l, 115, top); return; } white(0, w.l, 117.4, 117.55, .08);
    for (const u of [0, w.l - .42]) white(u, u + .42, 115, top); w.put(TRIM, -.05, w.l + .05, top - .1, top + .08, 0, .32); w.put('limeGrey', -.05, w.l + .05, top + .08, top + .14, 0, .36);
    if (!w.detail) for (const [a, b, y0] of w.cuts) if (y0 > 114.9 && y0 < 115.2) w.put('limeDark', (a + b) / 2 - .32, (a + b) / 2 + .32, 113.45, 113.75, .05, .07);
    const gable = (c: number, a: number, b: number, win: Span, k = 1) => { const y = 121.75; crown(w, 'limeButter', 'limeGrey', scroll(c, a, b, y, k), y, .14, .1); glazed(w, 'doorMaroon', c - win[0] / 2, c + win[0] / 2, y + .18, y + .18 + win[1], .06, 2);
      for (const s of [-1, 1]) white(c + s * (win[0] / 2 + .09) - .09, c + s * (win[0] / 2 + .09) + .09, y + .1, y + .3 + win[1], .09); white(c - win[0] / 2 - .18, c + win[0] / 2 + .18, y + .2 + win[1], y + .36 + win[1], .11);
      // the parapet beside the curve: a low wall with a panel of tiles in it
      for (const [u, v] of [[a + .3, c - 1.45 * k], [c + 1.45 * k, b - .3]] as const) if (v - u > .5) { w.put('limeButter', u - .3, v + .3, y, y + .62, -.2, 0); w.put('limeGrey', u - .3, v + .3, y + .62, y + .74, -.26, .07); frieze(w, u + .05, v - .05, y + .16, y + .48); } };
    if (w.id === 0) { frieze(w, .6, w.l - .6, 120.98, 121.4); gable(3.05, 0, w.l, [.72, 1.02]); for (const u of [.25, w.l - .25]) ball(w, 'limeDark', u, 122.5, -.1); for (const c of [2.2, 3.95]) keyed(w, c, .55, 120.52);
      w.put('limeGrey', .75, 5.2, 117.72, 117.95, 0, .95); rail(w, 'iron', .8, 5.15, 117.95, .9, .85, .13); for (const u of [1.2, 2.95, 4.65]) { w.put('limeGrey', u, u + .2, 117.35, 117.72, 0, .7); w.put('limeGrey', u, u + .2, 117.1, 117.35, 0, .35); } }
    if (w.id === 2) { frieze(w, .5, w.l - .5, 120.98, 121.4); gable(1.95, 0, w.l, [.72, 1.02]); for (const u of [w.l - .25]) ball(w, 'limeDark', u, 122.5, -.1); keyed(w, 1.81, .86, 120.72); keyed(w, 1.81, .86, 117.05); w.put('limeGrey', .7, 2.92, 118.4, 118.52, 0, .14);
      // a garland of tiles under the window, its name left out
      for (const [u, v, y] of [[.35, 3.3, 118.3], [.6, 3.05, 118.1], [1, 2.65, 117.9], [1.4, 2.25, 117.72]] as const) frieze(w, u, v, y - .2, y); }
    if (w.id === 3) { // the wing under a terrace at the back
      const y = 121.5, n = (a: number, b: number, c: number, d: number, e: number, f: number, g = 'limeButter') => w.put(g, a, b, c, d, e, f); n(4.75, 9.35, w.foot, y, 0, 1.9); n(4.7, 9.4, y, y + .14, 0, 1.98, TRIM); const s = along(w, [757.65, 431.6], [757.05, 429.8]);
      balusters(s, 'limeGrey', .05, s.l, 121.64, -.2, 0, .95); for (const [a, b] of [[.2, .72], [1, 1.62]] as const) { glazed(s, 'doorMaroon', a, b, 118.8, 120.95, .05, 1); s.put('limeGrey', a - .12, b + .12, 118.66, 118.8, 0, .1); } s.put('limeDark', .25, .95, 113.4, 117.4, 0, .03); s.put(TRIM, 0, s.l, 117.4, 117.55, 0, .07);
      const b = along(w, [757.05, 429.8], [752.7, 431.2]); balusters(b, 'limeGrey', 0, b.l, 121.64, -.2, 0, .95); }
    if (!main && w.id !== 9) return; if (w.id !== 9) return;
    // the south front: a glazed oriel on two columns over the door, its terrace before the window of the gable; the wing with a curved head beside it
    const C = 10.15, a = C - 1.3, b = C + 1.3, D = 1.45; frieze(w, 5.3, 8.4, 120.98, 121.4); frieze(w, 11.9, w.l - .6, 120.98, 121.4); white(4.55, 5.0, 115, 124.5, .07); white(6.2, 6.5, 115, 121.5);
    gable(C, 5.2, w.l, [1.2, 1.5], 1.5); w.put('limeGrey', C - .75, C + .75, 123.72, 123.86, 0, .12); arch(w, 'limeGrey', C, 123.85, .62, .78, 0, .12);
    for (const [u, y] of [[C, 124.2], [C - 2.5, 122.5], [C + 2.5, 122.5], [w.l - .25, 122.5]] as const) ball(w, 'limeDark', u, y, -.1, .2, .4);
    w.put('limeButter', a, b, 117.3, 118.6, 0, D); w.put(TRIM, a - .05, b + .05, 118.5, 118.62, 0, D + .06); w.put(TRIM, a - .05, b + .05, 117.2, 117.34, 0, D + .06); w.put(TRIM, a - .1, b + .1, 121.35, 121.6, 0, D + .12); w.put('dark', a + .1, b - .1, 118.62, 121.35, 0, D - .12);
    const east = along(w, [at(w, b, 0, D).x, at(w, b, 0, D).z], [at(w, b, 0, 0).x, at(w, b, 0, 0).z]), west = along(w, [at(w, a, 0, 0).x, at(w, a, 0, 0).z], [at(w, a, 0, D).x, at(w, a, 0, D).z]), face = along(w, [at(w, a, 0, D).x, at(w, a, 0, D).z], [at(w, b, 0, D).x, at(w, b, 0, D).z]);
    for (const [s, n] of [[face, 2], [east, 1], [west, 1]] as const) for (let i = 0; i < n; i++) { const u = s.l * i / n, v = s.l * (i + 1) / n, m = (u + v) / 2, h = (v - u) / 2 - .1; s.put('glass', u + .1, v - .1, 118.95, 121.35, -.1, -.05); s.put('azulejoBlue', u + .1, v - .1, 120.55, 121.35, -.05, -.03); s.put('azulejoBlue', u + .1, v - .1, 118.62, 118.95, -.08, .01);
      for (const q of [u, v - .1]) s.put(TRIM, q, q + .1, 118.62, 121.35, -.12, .03); if (s.detail > 1) continue; for (const q of [m - h * .42, m + h * .42]) s.put(TRIM, q - .03, q + .03, 118.95, 120.5, -.05, 0); s.put(TRIM, u, v, 119.9, 119.96, -.05, 0);
      for (const q of [1, .68]) arch(s, TRIM, m, 120.5, h * q - .05, h * q, -.05, 0, .78 / h); }
    for (const s of [face, east, west]) balusters(s, 'limeGrey', 0, s.l, 121.6, -.2, 0, .9);
    for (const u of [a + .16, b - .16]) { w.put('limeGrey', u - .2, u + .2, 113.6, 114.25, D - .36, D + .04); w.put(TRIM, u - .12, u + .12, 114.25, 117, D - .28, D - .04); w.put('limeGrey', u - .2, u + .2, 117, 117.2, D - .36, D + .04); }
    // half-round steps before the door
    if (w.detail < 2) for (let i = 0; i < 7; i++) { const r = 2.55 - i * .24, y = 112.7 + (i + 1) * .2, n = w.detail ? 6 : 12, q = (j: number, v: number) => at(w, C + Math.cos(Math.PI * j / n) * r * 1.05, v, .05 + Math.sin(Math.PI * j / n) * r); w.kit.material = 'limeGrey';
      for (let j = 0; j < n; j++) { const o = q(j, y).sub(at(w, C, y, 0)).add(q(j + 1, y).sub(at(w, C, y, 0))); w.kit.quad(q(j, y - .22), q(j + 1, y - .22), q(j + 1, y), q(j, y), o); w.kit.tri(q(j, y), q(j + 1, y), at(w, C, y, 0), w.f.out.clone().set(0, 1, 0)); } } else w.put('limeGrey', C - 2, C + 2, 112.6, 113.9, 0, 2);
    { const c = 2.3, line: Span[] = [[0, 124.75], [.5, 124.85], [1, 125.2], [1.5, 125.55], [c, 125.75], [3.1, 125.55], [3.6, 125.2], [4.1, 124.85], [4.7, 124.75]]; crown(w, 'limeButter', 'limeGrey', line, 124.5, .14, .1); w.put(TRIM, -.05, 4.75, 124.4, 124.55, 0, .22); for (const u of [.2, 4.5]) ball(w, 'limeDark', u, 124.95, -.1, .18, .35); }
    w.put(TRIM, 0, 4.7, 121.5, 121.72, 0, .15);
    garden(w);
  },
};
/** The garden of the villa and of the offices beside it: the fountain in its ring of columns, the wall on the street. */
const garden = (w: Wall) => { const O: P = [762.8, 448.65], n = w.detail > 1 ? 10 : 24, up = w.f.out.clone().set(0, 1, 0), turn = (i: number, r: number, y: number) => w.f.out.clone().set(O[0] + Math.cos(2 * Math.PI * i / n) * r, y, O[1] - Math.sin(2 * Math.PI * i / n) * r);
  const disc = (r0: number, r1: number, y: number, finish: string, down = false) => { w.kit.material = finish; for (let i = 0; i < n; i++) w.kit.quad(turn(i, r0, y), turn(i + 1, r0, y), turn(i + 1, r1, y), turn(i, r1, y), down ? up.clone().negate() : up); };
  const hoopOf = (r: number, y0: number, y1: number, finish: string, inward = false) => { w.kit.material = finish; for (let i = 0; i < n; i++) { const o = turn(i + .5, 1, 0).sub(turn(i + .5, 0, 0)); w.kit.quad(turn(i, r, y0), turn(i + 1, r, y0), turn(i + 1, r, y1), turn(i, r, y1), inward ? o.negate() : o); } };
  // the ring over the columns, with painted tiles round it
  disc(2.88, 3.42, 116.97, 'limeFaint'); disc(2.9, 3.38, 116.5, 'limeFaint', true); hoopOf(3.38, 116.5, 116.85, TILE); hoopOf(3.42, 116.85, 116.97, 'limeGrey'); disc(3.37, 3.42, 116.86, 'limeGrey', true); hoopOf(2.88, 116.5, 116.97, 'limeFaint', true);
  if (!w.detail) for (let i = 0; i < 48; i++) { const t = i * 7.5 * Math.PI / 180, p: P = [O[0] + Math.cos(t) * 3.385, O[1] - Math.sin(t) * 3.385], q: P = [O[0] + Math.cos(t + .05) * 3.385, O[1] - Math.sin(t + .05) * 3.385]; along(w, p, q).put(i % 3 ? i % 3 > 1 ? 'azulejoTeal' : 'yellow' : 'azulejoBlue', 0, .17, 116.58 + (i % 2) * .08, 116.72 + (i % 2) * .06, 0, .01); }
  for (let i = 0; i < 8; i++) { const t = Math.PI * (i + .5) / 4, x = O[0] + Math.cos(t) * 3.14, z = O[1] - Math.sin(t) * 3.14, s = along(w, [x - Math.sin(t) * .14, z - Math.cos(t) * .14], [x + Math.sin(t) * .14, z + Math.cos(t) * .14]); s.put('limeFaint', 0, s.l, 112.3, 116.5, -.14, .14); s.put('limeGrey', -.05, s.l + .05, 116.3, 116.5, -.19, .19); if (w.detail < 2) for (const d of [.14, -.15]) s.put(TILE, .05, s.l - .05, 113.5, 116.2, d, d + .01); }
  // the basin, a low seat with tiles round it, two bowls on a stem
  hoopOf(3.3, 112.2, 112.75, TILE); disc(2.7, 3.35, 112.8, 'limeFaint'); hoopOf(3.35, 112.72, 112.8, 'limeFaint'); hoopOf(1.9, 112.2, 113.3, 'limeGrey'); disc(1.65, 1.95, 113.35, 'limeGrey'); hoopOf(1.65, 113, 113.35, 'limeGrey', true); disc(0, 1.66, 113.12, 'glass'); disc(1.9, 3.1, 112.62, 'paving');
  const rings = ([[.28, 112.7], [.2, 113.2], [.16, 114.5], [.25, 114.75], [.95, 115.05], [1, 115.2], [.3, 115.2], [.14, 115.35], [.13, 115.8], [.35, 116.05], [.45, 116.35], [.1, 116.35]] as const).map(([r, y]) => Array.from({ length: w.detail ? 6 : 12 }, (_, i, all = w.detail ? 6 : 12) => w.f.out.clone().set(O[0] + Math.cos(2 * Math.PI * i / all) * r, y, O[1] + Math.sin(2 * Math.PI * i / all) * r)));
  w.kit.material = 'limeGrey'; for (let i = 1; i < rings.length; i++) w.kit.loft(rings[i - 1], rings[i], [i === 1, i === rings.length - 1]);
  disc(0, .96, 115.21, 'glass'); disc(.9, 1, 115.215, 'limeGrey'); disc(0, .46, 116.36, 'limeGrey');
  pave(w, 'paving', [[763.6, 443.6], [760.6, 444.5], [761.5, 447], [764.6, 446]], 112.7); pave(w, 'paving', [[763.3, 452], [770, 449.9], [776.4, 447.9], [777, 450]], 112.7); pave(w, 'paving', [[763.3, 452], [766.5, 462.9], [769, 462.1], [766.6, 450.9]], 112.7);
  // wall, iron and stone posts on the street, in one piece for both plots
  const s = street(w, [781.5, 470], [768.6, 427.5], 113.35, 113.2), stone = 'limeGrey'; for (const u of [1, 3.4, 9.1, 15.2, 20.8, 23, 26.5, 31.7, 38.7, 43.9, 45.9]) { s.post(stone, u, .46, 2.05); s.s.put(stone, u - .32, u + .32, s.g(u) + 1.1, s.g(u) + 1.2, -.46, .18); s.s.put(stone, u - .15, u + .15, s.g(u) + 2.05, s.g(u) + 2.25, -.29, .01); s.post(stone, u, .34, 2.3, 'pointed'); }
  for (const [a, b] of [[1.25, 3.15], [3.65, 8.85], [9.35, 14.95], [15.45, 20.55], [23.25, 26.25], [26.75, 31.45], [31.95, 38.45], [38.95, 43.65]] as const) { s.wall('limeFaint', a, b, .68, stone); s.grille('iron', a, b, .76, 1.9, .03); }
  s.sheets('iron', 21.05, 21.85, .08, .95); s.grille('iron', 21.05, 21.85, .95, 1.85, .03); s.sheets('iron', 21.95, 22.75, .08, .95); s.grille('iron', 21.95, 22.75, .95, 1.85, .03); s.sheets('timber', 44.2, 45.65, .05, 1.35); s.s.put(stone, 44.1, 45.7, s.g(45) + 1.35, s.g(45) + 1.45, -.2, -.08); };

// ---- nº 1825: offices in slabs of stone
const STRIP = { frame: 'limeSmoke', w: .07 }, ROWS: readonly Span[] = [[121.87, 123.38], [117.7, 119.25]];
const strips = (a: number, b: number, n: number): Span[] => Array.from({ length: n }, (_, i) => [a + (b - a) * i / n + .03, a + (b - a) * (i + 1) / n - .03]);
const offices: Block = {
  // every pane is one sheet of glass on the photographs, so there are no leaves to draw
  frame: 'limeGrey', bare: true, rest: true,
  cuts: { 0: grid(strips(2.3, 6.9, 4), ROWS, STRIP, 'plain'), 1: [...grid(strips(9.3, 20.5, 10), ROWS, STRIP, 'plain'), ...grid(strips(10.2, 20, 8), [[112.75, 115.15]], STRIP, 'plain')], 3: [...grid(strips(3, 18.5, 12), ROWS, STRIP, 'plain')] },
  skin: (w) => {
    w.put('limeCream', 0, w.l, 124.2, 124.75, -.25, .02); w.put('limeGrey', -.02, w.l + .02, 124.75, 124.8, -.28, .05); if (w.detail < 2) { for (const h of [.16, .3]) w.put('limeAsh', .2, w.l - .2, 124.8 + h, 124.84 + h, -.16, -.12); for (let u = .3; u < w.l; u += 1.6) w.put('limeAsh', u, u + .04, 124.8, 125.12, -.16, -.12); }
    if (!w.detail) { for (let y = w.foot + .6; y < 124.1; y += .62) coat(w, 'limeSand', 0, w.l, y, y + .02, .006); for (let u = .8; u < w.l; u += .8) coat(w, 'limeSand', u, u + .02, w.foot, 124.2, .006); }
    if (w.id === 0) for (const [p, q] of [[[759.3, 469.6], [763.9, 468.1]], [[759.3, 469.6], [760, 471.8]], [[763.9, 468.1], [764.4, 469.7]]] as const) { const s = along(w, [...p], [...q]); s.put('limeAsh', 0, s.l, 124.2, 126.05, -.3, .3); } // the screen round the machines on the roof
    if (w.id === 0) { w.put('limeSmoke', 2.3, 6.9, 115.15, 117.65, 0, .03); for (const u of [2.4, 4.3, 6.2]) w.put('limeDark', u, u + .6, 114.72, 115.1, .0, .02); }
    if (w.id !== 1) return; // the stair hall before the wall: glass from the door to its roof
    const a = 3.7, b = 7.4, D = 1.47; w.put('limeFaint', a, b, w.foot, 120.25, 0, D); const f = along(w, [at(w, a, 0, D).x, at(w, a, 0, D).z], [at(w, b, 0, D).x, at(w, b, 0, D).z]); glazed(f, 'limeSmoke', .25, f.l - .2, 115.45, 119.95, .05, 4); if (w.detail < 2) for (const y of [116.55, 117.65, 118.75]) f.put('limeSmoke', .25, f.l - .2, y, y + .06, .05, .08);
    glazed(f, 'limeDark', .7, 3, 112.85, 115.1, .05, 3); f.put('limeFaint', .1, f.l, 115.15, 115.35, 0, 1.1); f.put('glass', .2, f.l - .1, 115.35, 115.4, 0, 1.3); steps(along(w, [769.5, 460.6], [769.2, 461.3]), 'limeGrey', 0, .7, 112.75, 112.85, -2.2, .2);
  },
};

// ---- nº 2029: white villa with a tower
const PLAIN = { frame: 'limeCream', w: .16 }, GREEN = 'doorGreen';
const tower: Block = {
  frame: 'white', split: true, rest: true, lights: [[798.5, 455.6, .3], [806.3, 459.7, .3], [800.4, 462.2, .3]], stacks: [{ at: [805, 454.6], w: .6, d: .6, top: 130 }],
  cuts: { 0: grid([[1.6, 2.6]], [[121.25, 123.45], [117.75, 119.8]], PLAIN), 1: [], 2: [...grid([[1.65, 2.35], [2.45, 3.15]], [[125.15, 127.3], [121.4, 123.75]], PLAIN), [1.95, 2.95, 116.9, 119.85, 'door', { colour: GREEN, frame: 'limeCream', w: .16, raisedEntry: true }]],
    3: [[.65, 1.65, 120.55, 123.3, 'door', { ...PLAIN, colour: 'white', glazed: true, raisedEntry: true }], [.6, 1.65, 117.75, 119.7, 'casement', PLAIN]],
    // the garden sides are not seen from a street: an even row on the two storeys
    ...Object.fromEntries(([[4, [[1.9, 2.9], [6.6, 7.6]]], [6, [[2.9, 3.9]]], [7, [[1.9, 2.9], [6.5, 7.5], [11, 12]]], [8, [[2.8, 3.8]]], [9, []], [10, [[2, 3], [6, 7]]]] as [number, Span[]][]).map(([i, c]) => [i, grid(c, [[121.25, 123.45], [117.75, 119.8]], PLAIN)])) },
  skin: (w) => {
    if (w.id === 1) return; const high = w.id === 2, top = high ? 128 : 124.05; w.put('soffit', 0, w.l, top - .12, top - .02, 0, .65); if (w.detail < 2) for (let u = .2; u < w.l; u += .95) w.put('limeSand', u, u + .14, top - .3, top - .12, 0, .6); w.put(GREEN, -.05, w.l + .05, top - .1, top + .06, .62, .74);
    if (!high) coat(w, 'limeCream', 0, w.l, w.foot, 117.35, .05); if (w.id !== 0 && w.id !== 2 && w.id !== 3) return;
    for (const [a, b, y0, y1, pane] of w.cuts) { if (pane === 'casement') { const c = (a + b) / 2; if (y0 < 119) grate(w, 'white', a, b, y0, y1); else w.put('white', a, b, y1 - (y1 - y0) * (w.id === 2 && y0 < 122 && a < 2 ? .5 : .97), y1, -.08, -.03); if (!high) { w.put('limeCream', c - .75, c + .75, y1 + .2, y1 + .3, 0, .12); w.put('limeCream', c - .5, c + .5, y1 + .3, y1 + .4, 0, .09); } w.put('limeCream', a - .2, b + .2, y0 - .16, y0, 0, .14); } }
    if (w.id === 0) { tallWall(w); return; }
    if (w.id === 3) { w.put('limeCream', -.1, 2.45, 120.3, 120.5, 0, .85); rail(w, GREEN, -.05, 2.4, 120.5, .8, .95, .13); for (const u of [.1, 2]) { w.put('limeCream', u, u + .2, 120, 120.3, 0, .65); w.put('limeCream', u, u + .2, 119.75, 120, 0, .35); } w.put('white', .67, 1.63, 120.6, 123.28, -.07, -.02); w.put('limeCream', .3, 2, 123.5, 123.62, 0, .12); return; }
    // the porch: a tiled hood on wooden struts, the landing, the stair straight down to the gate
    const p = (u: number, y: number, d: number) => at(w, u, y, d), k = w.kit, A = .2, B = 4.3, y = 120.05, d = 1.5, up = w.f.out.clone().set(0, 1, 0); k.material = 'tile'; k.quad(p(A, y, d), p(B, y, d), p(B - 1, y + .75, 0), p(A + 1, y + .75, 0), w.f.out); k.tri(p(B, y, d), p(B, y, 0), p(B - 1, y + .75, 0), up); k.tri(p(A, y, 0), p(A, y, d), p(A + 1, y + .75, 0), up);
    w.put('timberDark', A + .03, B - .03, y - .2, y - .02, 0, d - .03); k.material = 'timberDark'; for (const u of [1.05, 3.5]) { k.beam(p(u, 118.9, .06), p(u, y - .15, 1.25), .12, .12, w.f.out, [true, true]); w.put('limeCream', u - .12, u + .12, 118.55, 118.9, 0, .2); }
    w.put('white', .5, 4.4, w.foot, 116.7, 0, 1.6); w.put('limeCream', .45, 4.45, 116.7, 116.85, 0, 1.66); rail(w, GREEN, .5, 1.35, 116.85, 1.6, .95, .13); rail(w, GREEN, 2.95, 4.4, 116.85, 1.6, .95, .13);
    const s = along(w, [791.6, 461.9], [794.55, 460.85]); steps(s, 'limeCream', 0, s.l, 113.7, 116.85, -1.5, 0); for (const e of [0, -1.5]) { k.material = GREEN; k.beam(at(s, .1, 114.7, e), at(s, s.l, 117.8, e), .05, .05, s.f.out, [true, true]); if (w.detail < 2) for (let u = .15; u < s.l; u += w.detail ? .5 : .17) { const v = 113.75 + 3.1 * u / s.l; s.put(GREEN, u, u + .025, v, v + .97, e - .012, e + .012); } s.put('limeCream', -.15, .15, 113.3, 114.95, e - .15, e + .15); ball(s, 'limeCream', 0, 114.95, e, .17, .1); }
    const f = street(w, [793.6, 469.5], [789.2, 456], 113.95, 113.6), g = f.s; for (const u of [2.1, 7.5, 9.2]) { f.post('limeCream', u, .42, 1.75); ball(g, 'limeCream', u, f.g(u) + 1.8, -.14, .19, .12); } for (const [a, b] of [[2.3, 7.3], [9.4, 14.1]] as const) { f.wall('white', a, b, .62, 'limeCream'); f.grille(GREEN, a, b, .7, 1.5, .03); }
    f.sheets(GREEN, 7.72, 8.98, .05, .8); f.grille(GREEN, 7.72, 8.98, .8, 1.75, .03);
  },
};
/** The white wall between the two gardens, higher than the fences, with a rail over it. */
const tallWall = (w: Wall) => { const s = along(w, [789.2, 456.1], [786.7, 449.6]); s.put('white', 0, s.l, 112.9, 116.72, -.3, 0); s.put('limeGrey', 0, s.l, 112.9, 113.75, 0, .02); s.put('limeCream', 0, s.l, 116.72, 116.82, -.34, .04); rail(s, 'ironGreen', .1, s.l - .1, 116.82, -.1, 1.2, .14); s.put('limeCream', s.l - .35, s.l, 113, 116.82, -.3, .05);
  const e = along(w, [796, 454], [789.2, 456.1]); e.put('white', 0, e.l, 113, 116.72, -.3, 0); e.put('limeCream', 0, e.l, 116.72, 116.82, -.34, .04); const n = along(w, [786.7, 449.6], [793.3, 450.6]); n.put('white', .3, n.l, 113, 116.3, -.3, 0); };

// ---- nº 327: the long house on two streets
const BAND = { frame: 'limeCream', w: .11 }, IRON = 'ironGreen';
const NORTH: readonly Span[] = [[2.8, 4.1], [4.7, 6], [8.85, 10.05], [10.8, 11.95], [14.85, 15.95], [16.8, 17.95], [20.85, 21.95]], LOW: readonly Span[] = [[5, 6], [7, 8], [9, 9.95], [12.4, 13.4], [13.8, 14.9], [18.3, 19.4], [19.8, 20.9]];
const long: Block = {
  frame: 'white', split: true, rest: true,
  stacks: [{ at: [799.1, 441.2], w: .7, d: .7, top: 132.4 }], lights: [[801.9, 433.6], [805.2, 432.4], [809, 432.4, .28], [810.5, 433, .28], [803.5, 438.6], [806.5, 437.5], [808.8, 436.6, .28], [811.7, 438.1, .75], [814.9, 439.3, .75], [817.2, 440.1, .35], [820.8, 441.5, .75], [823.9, 442.6, .75]],
  cuts: {
    0: [...grid([[3, 4.1], [5.6, 6.7], [8.9, 10.05], [11, 12.2], [14.5, 15.6], [16.6, 17.7], [18.7, 19.8], [21, 22.2], [23, 24.3]], [[127.15, 128.5], [123.95, 125.3]], BAND), ...grid([[3, 4.1], [5.6, 6.7], [8.6, 9.7], [10.8, 11.9]], [[119.15, 122]], { ...BAND, colour: 'white', glazed: true, raisedEntry: true }, 'door'), ...grid([[14.5, 15.7], [16.2, 17.4], [17.9, 19.1], [21, 22.2], [23, 24.3]], [[120.1, 121.9]], BAND),
      ...grid([3.1, 4.2, 5.3, 6.4, 7.5, 8.6, 9.7, 10.8].map((u): Span => [u, u + .38]), [[114.95, 117.75]], { rise: .19, frame: 'limeCream', w: .07, grid: [1, 4] }), [17.35, 19.35, 114.85, 117.9, 'door', { colour: 'doorGreen', glazed: true, rise: .3, frame: 'limeCream', w: .12 }], ...grid([[13.9, 14.9], [15.3, 16.3], [22.6, 23.8], [23.95, 25.15]], [[115.35, 116.9]], BAND)],
    1: [...grid([[.6, 1.5], [2.5, 3.5]], [[120.75, 121.7], [124.1, 125.2]], BAND)], 2: [], 3: grid([[1.5, 2.6], [5, 6.1]], [[122.75, 124.45], [125.6, 127.5]], BAND), 4: [...grid([[1.5, 2.6], [4.4, 5.5], [8, 9.1], [11.2, 12.3], [14.5, 15.6], [17.2, 18.3]], [[122.75, 124.45], [125.6, 127.5]], BAND), /* a shed stands against the rest of the lowest row */ ...grid([[1.5, 2.6], [4.4, 5.5], [8, 9.1], [11.2, 12.3]], [[118.9, 120.5]], BAND)], 5: [],
    6: [...grid(NORTH, [[122.75, 124.45], [125.6, 127.5]], BAND), ...grid(LOW, [[119.15, 120.48]], BAND), [1.9, 4.2, 117.95, 120.1, 'door', { colour: 'doorGreen', rise: .55, glazed: true, frame: 'limeCream', w: .11 }]],
    7: grid([[2, 3.1], [5.4, 6.5]], [[119.2, 120.5], [122.75, 124.45], [125.6, 127.5]], BAND), 8: [...grid([[2, 3.05], [4.3, 5.3]], [[126, 127.55], [123.02, 124.5]], BAND), [1.75, 2.7, 118.3, 120.55, 'door', { colour: 'doorRed', ...BAND, raisedEntry: true }], ...grid([[3.25, 4.05], [4.7, 5.5]], [[119.2, 120.52]], BAND)], 9: [], 10: [], 11: [] },
  skin: (w) => {
    const west = w.id < 2 || w.id === 11, shade = [.95, .4, .97, .6, .97, .97, .3, .97];
    rollers(w, shade, 118.5); if (w.detail < 2) { w.kit.material = IRON; for (const [a, b, y0, y1, pane] of w.cuts) if (pane === 'casement' && y1 < 120.6) grate(w, IRON, a, b, y0, y1); }
    if (west) { // flat roof behind a parapet, white; a wall of pale panels under it
      const l = w.id === 11 ? w.l - 1.55 : w.id === 1 ? 2.9 : w.l, a = w.id === 11 ? 1.55 : 0; w.put('limeCream', a, a + l, 128.65, 129.6, -.25, .02); w.put('limeFaint', a - .02, a + l + .02, 129.6, 129.7, -.3, .07); coat(w, 'limeCream', 0, w.l, 113, 118.5, .02); if (w.id === 1) w.put('limeCream', 2.9, w.l, 130.9, 131.25, -.25, .03);
      if (w.id === 1) { if (w.detail < 2) for (let i = 0; i < (w.detail ? 8 : 17); i++) for (const u of [5.1, 5.55, 6]) w.put('dark', u, u + .24, 118.6 + i * .5 * (w.detail ? 2 : 1), 118.85 + i * .5 * (w.detail ? 2 : 1), 0, .02); w.put('limeGrey', 0, .18, w.foot, 129.6, 0, .05); return; }
      if (w.id === 11) { apse(w); return; }
      w.put('limeCream', 1.4, 13.2, 118.75, 119.05, 0, 1); rail(w, IRON, 1.45, 13.15, 119.05, .95, 1.1, .15); for (const u of [2.1, 5, 7.6, 10.3, 12.7]) w.put('limeCream', u, u + .2, 118.45, 118.75, 0, .8);
      // the entrance lies under one broad gable between piers of ashlar
      const k = w.kit, y = (u: number) => 118.2 + 1.35 * (1 - Math.abs(u - 20) / 7.4), p = (u: number, v: number, d: number) => at(w, u, v, d), up = w.f.out.clone().set(0, 1, 0); for (const [a, b] of [[12.6, 20], [20, 27.3]] as const) { k.material = 'limeFaint'; k.quad(p(a, y(a), .75), p(b, y(b), .75), p(b, y(b) + .38, .75), p(a, y(a) + .38, .75), w.f.out); k.quad(p(a, y(a) + .38, .75), p(b, y(b) + .38, .75), p(b, y(b) + .38, 0), p(a, y(a) + .38, 0), up); k.quad(p(a, y(a), 0), p(b, y(b), 0), p(b, y(b), .75), p(a, y(a), .75), up.clone().negate()); }
      for (const u of [12.4, 26.5]) { w.put('limeSand', u, u + .8, w.foot, 118.35, 0, .55); if (!w.detail) for (let v = 114; v < 118.3; v += .45) w.put('limeGrey', u - .01, u + .81, v, v + .03, 0, .56); }
      if (w.detail < 2) for (let u = 17.5; u < 19.3; u += .24) w.put('doorGreen', u, u + .03, 114.9, 117.9, .02, .05); court(w); return; }
    w.put('terracotta', -.05, w.l + .05, 128.28, 128.5, 0, .38); w.put('limeCream', 0, w.l, 128.1, 128.28, 0, .12); coat(w, 'limeCream', 0, w.l, w.foot, 118.6, .04);
    if (w.detail < 2 && (w.id === 6 || w.id === 7)) for (const u of w.id === 6 ? [13.35, 22.6] : [w.l - .5]) w.put('limeSmoke', u, u + .12, 117.5, 128.2, .03, .15);
    if (w.id === 9) { w.put('limeCream', w.l - .2, w.l, w.foot, 128.3, 0, .03); return; }
    if (w.id !== 6) { if (w.id === 8) { w.put('limeCream', 1.4, 3, 118.05, 118.25, 0, 1.1); rail(w, IRON, 1.4, 1.5, 118.25, 1.05); const s = along(w, [at(w, 2.9, 0, 1.1).x, at(w, 2.9, 0, 1.1).z], [at(w, 6.2, 0, 1.1).x, at(w, 6.2, 0, 1.1).z]); steps(s, 'limeCream', 3.3, 0, 116.2, 118.2, -1.05, 0); w.kit.material = IRON; w.kit.beam(at(s, 0, 119.15, 0), at(s, 3.3, 117.1, 0), .05, .05, s.f.out, [true, true]); if (w.detail < 2) for (let u = .1; u < 3.2; u += w.detail ? .5 : .16) s.put(IRON, u, u + .025, 118.2 - 2 * u / 3.3, 119.15 - 2.05 * u / 3.3, -.01, .015); } return; }
    if (w.detail < 2) { for (let i = 0; i < (w.detail ? 7 : 14); i++) { const y = 119.7 + i * .55 * (w.detail ? 2 : 1); w.put('dark', 23.4, 23.68, y, y + .28, 0, .02); } w.kit.material = IRON; for (let u = 2; u < 4.15; u += .22) w.put(IRON, u, u + .03, 118, 120.1, .02, .05); }
    // the wall of Rua Sousa Refoios: white panels between stone, three teeth over each, iron on top
    const n = street(w, [832.4, 433.9], [786.3, 417.9], 117.9, 114.1), s = n.s; n.post('limeCream', .2, .4, 1.55); n.post('limeCream', 3.25, .4, 1.55); n.sheets(IRON, .45, 3, .05, .2); n.grille(IRON, .45, 1.7, .2, 1.6, .03); n.grille(IRON, 1.76, 3, .2, 1.6, .03);
    n.wall('limeFaint', 3.5, s.l, 1.38, 'limeCream'); n.grille(IRON, 3.5, s.l, 1.46, 2.3, .03); if (w.detail < 2) for (let u = 3.5, i = 0; u < s.l - 1; u += 4.7, i++) { s.put('limeCream', u, u + .42, n.g(u) - .4, n.g(u) + 1.3, 0, .03); s.kit.material = 'limeSmoke'; if (!w.detail) for (let j = -1; j < 2; j++) { const c = Math.min(u + 2.5 + j * .36, s.l - .3), y = n.g(c) + 1.36; s.kit.tri(at(s, c - .15, y, .02), at(s, c, y - .36, .02), at(s, c + .15, y, .02), s.f.out); } }
  },
};
/** The round chapel end against the north wall, under tiles in rays. */
const apse = (w: Wall) => { const c = 5.05, r = 3.3, n = w.detail > 1 ? 5 : 10, p = (i: number, y: number, k = 1) => at(w, c - Math.cos(Math.PI * i / n) * r * k, y, Math.sin(Math.PI * i / n) * r * k), mid = (i: number) => p(i + .5, 0).sub(at(w, c, 0, 0)), k = w.kit, up = w.f.out.clone().set(0, 1, 0);
  for (let i = 0; i < n; i++) { k.material = 'green'; k.quad(p(i, 112.8), p(i + 1, 112.8), p(i + 1, 117.5), p(i, 117.5), mid(i)); k.material = 'glass'; k.quad(p(i, 116.75, 1.006), p(i + 1, 116.75, 1.006), p(i + 1, 117.2, 1.006), p(i, 117.2, 1.006), mid(i)); k.material = 'limeCream'; k.quad(p(i, 117.3, 1.05), p(i + 1, 117.3, 1.05), p(i + 1, 117.55, 1.08), p(i, 117.55, 1.08), mid(i)); k.quad(p(i, 117.3), p(i + 1, 117.3), p(i + 1, 117.3, 1.05), p(i, 117.3, 1.05), up.clone().negate());
    k.material = 'limeCream'; if (w.detail < 2) k.beam(p(i, 116.7, 1.01), p(i, 117.3, 1.01), .16, .1, mid(i)); k.material = 'tile'; k.tri(p(i, 117.55, 1.09), p(i + 1, 117.55, 1.09), at(w, c, 118.75, 0), up); } };
/** The court on Rua Aires de Campos: an iron fence before the door, a wall with iron on it beside the garden. */
const court = (w: Wall) => { const f = street(w, [786.6, 449.5], [784, 442.8], 113.85, 113.65); f.wall('limeCream', 0, f.s.l, .18); f.grille(IRON, .1, f.s.l, .2, 1.3, .03); const n = street(w, [784, 442.8], [777.9, 421.5], 113.65, 113.2); n.post('limeCream', .2, .4, 1.55); n.wall('limeFaint', .4, n.s.l, 1.38, 'limeCream'); n.grille(IRON, .4, n.s.l, 1.46, 2.25, .03);
  const e = street(w, [777.9, 421.5], [786.3, 417.9], 113.2, 114.1); e.wall('limeFaint', 0, e.s.l, 1.38, 'limeCream'); e.grille(IRON, 0, e.s.l, 1.46, 2.25, .03); const b = along(w, [784.1, 442.7], [790.6, 440.7]); b.put('limeFaint', 0, b.l, 112.9, 115.2, -.2, 0); };

// ---- nº 2995: garage wing between the two gardens
const wing: Block = { frame: 'white', bare: true, rest: true, cuts: { 0: [[1.3, 3.6, 117.9, 120.1, 'door', { colour: 'limeFaint' }]] }, skin: (w) => {
  w.put('white', 0, w.l, 124.1, 124.55, -.2, .02); w.put('limeGrey', -.02, w.l + .02, 124.55, 124.6, -.24, .05); if (w.id) return; w.put('limeSmoke', 1.1, 3.85, 120.35, 123.4, 0, .03); if (!w.detail) { for (const u of [1.75, 2.45, 3.15]) w.put('limeDark', u, u + .02, 120.35, 123.4, .03, .035); for (const y of [121.1, 121.9, 122.7]) w.put('limeDark', 1.1, 3.85, y, y + .02, .03, .035); }
  for (const u of [1.05, 3.62]) w.put('white', u, u + .22, w.foot, 120.15, 0, .05); w.put('white', 1.05, 3.84, 120.12, 120.28, 0, .06); if (w.detail < 2) { for (let u = 1.4; u < 3.55; u += w.detail ? .5 : .17) w.put('limeAsh', u, u + .02, 117.95, 120.05, -.06, -.03); w.put('limeGrey', 4.25, 4.35, 118, 123.9, .02, .12); }
  // rows of dark panels on its roof, as the orthophoto of 2024 has them
  if (w.detail < 2) for (const [x, z, a, b, l, k] of [[833.6, 438.2, .32, .95, 6.6, 1.5], [832, 443, .32, .95, 2.2, 1.5], [831.6, 449.4, .98, -.1, 4.4, 1.3], [833.6, 452.1, .98, -.1, 4.8, 1.3]] as const) { const q = (i: number, j: number, y: number): P & { y?: number } => Object.assign([x + a * i * l / 2 - b * j * k / 2, z + b * i * l / 2 + a * j * k / 2] as P, { y }), r = [q(-1, -1, 0), q(1, -1, 0), q(1, 1, 0), q(-1, 1, 0)]; sheet(w, 'slate', r, [124.5, 124.5, 124.75, 124.75]); }
} };

// ---- nº 2019: the villa with loggias on the avenue
const OLIVE = { frame: 'limeCream', w: .12 }, ROUGH = 'rubbleGrey';
const loggias: Block = {
  frame: 'doorGreen', split: true, rest: true, arcs: 10, stacks: [{ at: [863.3, 439.5], w: .95, d: .6, top: 131.3, finish: 'limeButter' }, { at: [864.6, 447.6], w: .5, d: .5, top: 131.5, finish: 'limeButter' }],
  cuts: {
    0: [...grid([[.35, 2.5], [2.85, 5.3]], [[126.65, 127.95]], { colour: 'limeButter' }, 'loggia'), ...grid([[.4, 2.4], [2.95, 5.1]], [[122.65, 124.25]], { rise: .95 }, 'loggia'), [2.9, 5.1, 119.45, 122.05, 'door', { colour: 'doorGreen' }], [7.9, 9.2, 126.05, 128.15, 'door', { ...OLIVE, colour: 'doorGreen', raisedEntry: true }], [7.9, 9.2, 123.2, 124.9, 'casement', OLIVE], [12.4, 14.2, 119.8, 121.9, 'loggia', { rise: .8 }]],
    2: [], 3: [], 4: [], 5: [[1.9, 3.1, 123.6, 124.75, 'casement', OLIVE]], 6: [[1.2, 2.5, 123.35, 124.75, 'casement', OLIVE], [1.3, 2.3, 126.6, 127.8, 'casement', OLIVE]],
    7: [...grid([[1.5, 2.7], [4.6, 5.8]], [[126.5, 127.8], [122.9, 124.5]], OLIVE), /* the side of the corner loggia: shallow, or it would run into the one on the avenue */ [8.5, 10.95, 126.65, 127.95, 'bare', { recess: .33 }], [8.7, 10.8, 122.65, 124.25, 'bare', { rise: .95, recess: .33 }]] },
  skin: (w) => {
    const low = w.id === 4 || w.id === 3 || w.id === 5; if (!low) { const y = 128.3; w.put('terracotta', -.05, w.id === 0 ? 11.65 : w.l + .05, y - .1, y + .1, 0, .42); w.put('limeCream', 0, w.id === 0 ? 11.6 : w.l, y - .3, y - .1, 0, .2); } else w.put('terracotta', -.05, w.l + .05, 125.4, 125.58, 0, .32);
    if (w.id === 7) { w.put('limeButter', 8.5, 10.95, 126.65, 127, -.12, .04); rail(w, 'iron', 8.75, 10.75, 122.65, -.1, .95, .14); for (const y of [126.5, 123.6]) w.put('limeCream', 8.2, w.l, y - .12, y, 0, .1); coat(w, ROUGH, 7.9, w.l, w.foot, 122.5, .07); }
    if (w.id === 6) { const s = along(w, [867.1, 434.9], [862.1, 439.9]); for (const [a, b] of [[1.75, 2.75], [4.1, 5.1]] as const) { glazed(s, 'limeCream', a, b, 127.3, 128.2, .05, 2); s.put('limeCream', a - .1, b + .1, 127.18, 127.3, 0, .1); } s.put('terracotta', -.3, s.l + .3, 128.78, 128.95, 0, 1.3); s.put('soffit', -.25, s.l + .25, 128.68, 128.78, 0, 1.2); return; } // the eaves reach far over the wing, by the laser
    if (w.id) return; coat(w, ROUGH, 0, 6.1, w.foot, 122.5, .07); coat(w, ROUGH, 0, .55, 122.5, 123.7, .07); w.put('limeCream', -.05, 5.95, 126.45, 126.6, 0, .12); for (const u of [0, 2.55, 5.35]) w.put('limeCream', u, u + .28, 126.6, 128.05, 0, .06);
    for (const [a, b] of [[.45, 2.35], [3, 5.05]] as const) { rail(w, 'iron', a, b, 122.65, -.1, .95, .14); w.put('limeCream', a - .1, b + .1, 122.45, 122.62, 0, .14); w.put('limeCream', (a + b) / 2 - .11, (a + b) / 2 + .11, 125.15, 125.85, 0, .16); }
    w.put('plasterOrange', .5, 2.3, 122.7, 124.9, -1.1, -1.05); if (w.detail < 2) for (let u = 2.95; u < 5.05; u += .26) w.put('ironGreen', u, u + .02, 119.5, 122, .01, .03);
    // the gable: a curved head, stone in low relief, the balcony on corbels
    const line: Span[] = [[5.9, 128.55], [6.9, 128.65], [7.5, 129], [7.95, 129.55], [8.55, 129.75], [9.15, 129.55], [9.6, 129], [10.2, 128.65], [11.6, 128.55]]; crown(w, 'limeButter', 'terracotta', line, 128.4, .16, .3); w.put('limeCream', 7.6, 9.5, 128.55, 128.68, 0, .1); if (w.detail < 2) for (const [u, h] of [[7.9, .1], [8.3, .25], [8.7, .25], [9.1, .1]] as const) w.put('limeCream', u - .18, u + .18, 128.68, 128.78 + h, 0, .08);
    balcony(w, 'limeCream', 'iron', 6.75, 10.35, 126.05, .95, 1.05); if (w.detail < 2) for (const u of [6.95, 7.7, 8.45, 9.2, 9.95]) { w.put('limeCream', u, u + .24, 125.6, 125.85, 0, .75); w.put('limeCream', u, u + .24, 125.35, 125.6, 0, .4); }
    for (const [u, y] of [[1.5, 129.05], [5.95, 129.1], [11.45, 129.1]] as const) { w.put('limeCream', u - .16, u + .16, y - .4, y + .3, -.3, .02); w.put('limeCream', u - .1, u + .1, y + .3, y + .7, -.24, -.04); w.put('limeCream', u - .05, u + .05, y + .7, y + .95, -.19, -.09); }
    // the wall of the avenue: cream over rough stone, posts of the same, rusty iron
    const g = street(w, [863.7, 460.9], [875.4, 453.6], 119.1, 119.9), s = g.s, e = street(w, [875.4, 453.6], [886, 444.8], 119.9, 120.6), put = (q: typeof g, a: number, b: number) => { q.wall('limeButter', a, b, 1.05); q.s.put(ROUGH, a, b, Math.min(q.g(a), q.g(b)) - .5, Math.min(q.g(a), q.g(b)) + .43, 0, .05); };
    for (const [a, b] of [[0, 2], [2, 5], [5, 8], [8, 10.5]] as const) put(g, a, b); for (const [a, b] of [[.35, 4], [4, 8]] as const) { s.put('limeCream', a, b, g.g(b) + 1.05, g.g(b) + 1.15, -.34, .1); bars(s, 'bronze', a + .05, b - .05, g.g(b) + 1.15, g.g(b) + 1.2, g.g(b) + 1.6, -.14); } s.put('limeButter', 8, 10.5, 120.5, 121, -.28, 0); s.put('limeCream', 8, 10.5, 121, 121.1, -.34, .05); if (w.detail < 2) for (let i = 0; i < 5; i++) s.put('limeButter', 9.7 + i * .16, 10.5, 121.1 + i * .12, 121.22 + i * .12, -.26, 0);
    for (const u of [10.8, 13.5]) { s.put(ROUGH, u - .3, u + .3, 119, 121.5, -.45, .15); s.put('limeCream', u - .38, u + .38, 121.5, 121.66, -.53, .23); s.put('limeCream', u - .22, u + .22, 121.66, 121.9, -.37, .07); ball(s, 'limeCream', u, 121.9, -.15, .13, .1); } for (const [a, b] of [[11.12, 12.12], [12.18, 13.18]] as const) { bars(s, 'bronze', a, b, 119.85, 120, 121.25, -.15); if (!w.detail) for (const y of [120.3, 120.75]) s.put('bronze', a, b, y, y + .04, -.17, -.13); }
    for (const [a, b] of [[0, 4.5], [4.5, 9], [9, e.s.l]] as const) { put(e, a, b); e.s.put('limeCream', a, b, e.g((a + b) / 2) + 1.05, e.g((a + b) / 2) + 1.15, -.34, .1); bars(e.s, 'bronze', a + .05, b - .05, e.g((a + b) / 2) + 1.15, e.g((a + b) / 2) + 1.2, e.g((a + b) / 2) + 1.6, -.14); }
    // and the one at the end of Rua Sousa Refoios, with an arched door under tiles
    const t = along(w, [857.6, 428.5], [853.3, 442.3]), stone = 'limeSmoke'; for (const [a, b] of [[0, 7.5], [10, t.l]] as const) { t.put(stone, a, b, 118.4, 121.25, -.3, 0); t.put('limeGrey', a, b, 121.25, 121.35, -.35, .05); t.put('limeGrey', a, b, 118.4, 119.75, 0, .03); } for (const [a, b] of [[7.5, 7.8], [9.7, 10]] as const) t.put(stone, a, b, 118.4, 121.5, -.35, .05);
    t.put('doorGreen', 7.8, 9.7, 119.2, 120.6, -.2, -.1); { const c = 8.75, n = w.detail > 1 ? 4 : 12, head = arc(c, 120.6, .96, Math.PI, 0, n); strip(t, 'doorGreen', level(head, 120.58), head, -.2, -.1); arch(t, stone, c, 120.6, .95, 1.27, -.35, .05, 1.1); arch(t, 'terracotta', c, 120.6, 1.24, 1.42, -.45, .2, 1.12); }
    for (const [a, b] of [[6.85, 7.5], [10, 10.65]] as const) t.put('terracotta', a, b, 121.35, 121.5, -.43, .19);
  },
};
// ---- sheds of the yards, nothing of them is seen from a street
const shed: Block = { rest: true, cuts: {}, skin: () => {} };

export const BLOCKS668: Record<number, Block> = { 1208588219: villa, 1075254894: offices, 2106671190: tower, 960570836: long, 1311195907: wing, 434112590: loggias, 1019371786: shed, 1326598028: shed, 704821808: { rest: true, cuts: {}, skin: () => {} } };
export const { relief: campos668Relief, front: campos668Front } = faces(BLOCKS668);
