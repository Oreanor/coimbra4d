import type { P } from './city.ts';
import { along, coat, faces, glazed, rail, sheet, steps, type Block, type Cut, type Wall } from './santana605Fronts.ts';
import { street } from './sousa608Fronts.ts';

// Largo da Conchada and Rua Rego do Bonfim, 2026 (ticket 588): openings and relief of the volumes in scripts/town/conchada588.mjs.
// Street View of September 2026 from three places on the square, of June 2026 from Rego do Bonfim; no. 1806 off January 2023, before its scaffold. Dossier: dossiers/today/largo-da-conchada/588
const STONE = { frame: 'limeCream', w: .1 }, THIN = { frame: 'limeSand', w: .07 };
type Span = readonly [number, number];
const grid = (cols: readonly Span[], rows: readonly Span[], pane: Cut[4], more?: Cut[5]): Cut[] => cols.flatMap(([a, b]) => rows.map(([y0, y1]): Cut => [a, b, y0, y1, pane, more]));
/** A point `u` along a wall and `d` out of it. */
const spot = (w: Wall, u: number, d: number): P => { const p = w.f.at(u - w.l / 2, 0, d); return [p.x, p.z]; };

const BLACK = 'iron', UP: readonly Span[] = [[86.7, 88.2], [90, 91.5]], ALL: readonly Span[] = [[83.5, 84.85], ...UP];
/** Smooth black bands between the rows of windows, rough white in the rows, a thin ledge at every sill and head. */
const bands = (w: Wall, a: number, b: number, low: number) => {
  for (const [y0, y1] of [[w.foot - 3, 83.4], [84.97, 86.58], [88.32, 89.88], [91.62, 93.1]] as const) if (y1 > low) coat(w, BLACK, a, b, Math.max(y0, low), y1);
  for (const y of [83.4, 84.87, 86.58, 88.22, 89.88, 91.52]) if (y > low) for (const [u, v] of clear(w, a, b, y, y + .1)) w.put('limeSand', u, v, y, y + .1, 0, .1);
  w.put(BLACK, a, b, 92.2, 93.15, -.28, .03); w.put('limeSand', a - .02, b + .02, 93.15, 93.25, -.32, .1); };
/** What is left of a band between the openings that reach across it. */
const clear = (w: Wall, a: number, b: number, y0: number, y1: number): Span[] => { let left: Span[] = [[a, b]]; for (const [p, q, c, d] of w.cuts) if (c < y1 - .02 && d > y0 + .02) left = left.flatMap(([u, v]): Span[] => [[u, Math.min(v, p)], [Math.max(u, q), v]]).filter(([u, v]) => v - u > .05); return left; };
/** The glazed corner over the gardens. */
const GLASS: readonly Span[] = [[83.5, 85.4], [86.8, 88.8], [89.95, 92.15]];
const deco: Block = {
  frame: 'white', bare: true,
  stacks: [{ at: [-251.8, -597], w: .5, d: .5, top: 95.9 }], lights: [[-258, -593.9], [-253.9, -593.9]],
  cuts: { 0: [...grid([[1.45, 3.05], [7.2, 8.15]], ALL, 'casement'), [4.45, 5.55, 82.45, 84.85, 'door', { frame: 'white', w: .14, colour: 'white', glazed: true }]], 1: [], 2: [], 3: grid([[.15, .95]], ALL, 'casement'),
    4: [...grid([[.8, 2.25], [4.3, 6.05], [8.2, 9.9], [12.1, 13.85]], ALL, 'casement'), ...grid([[15.75, 17.15]], GLASS, 'plain')],
    5: [...grid([[.12, 1.5]], GLASS, 'plain'), ...grid([[2.2, 4.4]], [[82.45, 84.85], [85.7, 88.2], [89.05, 91.5]], 'casement'), ...grid([[6.2, 7.5], [8.8, 10.1]], ALL, 'casement')],
    6: [...grid([[4.45, 5.75], [6.65, 7.95], [8.75, 10.05], [10.75, 12.05], [12.95, 14.25]], [[90, 91.5]], 'casement'), ...grid([[4.45, 5.75], [6.65, 7.95], [8.75, 10.05]], [[86.7, 88.2], [83.5, 84.85]], 'casement'), [13.2, 15.4, 86.5, 88.3, 'casement'], [16.4, 18.4, 86.5, 88.3, 'casement']] },
  skin: (w) => {
    bands(w, 0, w.l, w.foot - 3);
    if (w.id === 5) { // three decks behind grey parapets, a lower one beside them as the laser has it
      for (const y of [82.3, 85.5, 88.75]) { w.put('limeSmoke', .2, 4.8, y - .2, y, 0, 2.9); w.put('limeSmoke', .2, 4.8, y, y + 1.05, 2.78, 2.9); for (const u of [.2, 4.68]) w.put('limeSmoke', u, u + .12, y, y + 1.05, 0, 2.8); }
      w.put('limeCream', 4.8, 8, 87.4, 87.62, 0, 2.6); rail(w, 'iron', 4.8, 8, 87.62, 2.56);
      for (const [u, y] of [[.3, 88.5], [4.5, 88.5], [7.7, 87.4]] as const) w.put(BLACK, u, u + .16, w.foot - 3, y, 2.5, 2.66); return; }

    if (w.id === 4) { for (const [a, b] of [[8.3, 9.5], [12.3, 13.6]]) glazed(w, 'white', a, b, 81.6, 82.4, .06, 4); for (const u of [7, 14.9]) w.put(BLACK, u, u + .11, w.foot - 1, 92.9, .03, .14); }
    if (w.id === 6) {
      // the covered gallery over an empty shop window in its end to the square, a terrace on its roof: solid black parapets under pale ledges and low rails, white posts
      const a = 12.3, b = w.l, D = 2.3, edge: readonly Span[] = [[a, 0], [a, D - 1.4], [a + .55, D - .45], [a + 1.5, D], [b, D], [b, 0]], runs = edge.slice(1).map((q, i) => along(w, spot(w, ...edge[i]), spot(w, ...q)));
      for (const [u, d] of [[a + .2, D - 1.3], [a + 1.1, D - .15]] as const) { w.put('limeCream', u, b - .1, 85.3, 85.5, 0, d); w.put('white', u, b - .1, 88.5, 88.75, 0, d); w.put('limeGrey', u, b - .1, 88.75, 88.8, 0, d); }
      for (const [i, s] of runs.entries()) { const end = i === 4, n = Math.max(1, Math.round(s.l / 1.6)), from = end ? .4 : 0;
        for (const [y0, y1] of i ? [[84.85, 86.25], [88.5, 89.45]] : [[84.85, 85.5], [88.5, 89.45]]) s.put(BLACK, 0, s.l, y0, y1, -.14, 0);
        for (const y of i ? [86.25, 89.45] : [89.45]) { s.put('limeSand', -.02, s.l + .02, y, y + .13, -.2, .08); if (w.detail < 2) { s.put('limeCream', 0, s.l, y + .32, y + .37, -.09, -.04); for (let k = 0; k < n; k++) s.put('limeCream', s.l * (k + .5) / n, s.l * (k + .5) / n + .04, y + .13, y + .33, -.09, -.05); } }
        s.put(BLACK, 0, s.l, w.foot - 2, 83.45, -.14, 0); if (!end) s.put('white', 0, s.l, 83.45, 84.85, -.14, -.01); else { s.put('white', 0, .4, 83.45, 84.85, -.14, -.01); s.put('glass', from, s.l, 82.3, 84.8, -.12, -.06); s.put('limeGrey', from, s.l, 82.2, 82.3, -.14, .01); if (w.detail < 2) for (const k of [.5, .98]) s.put('limeGrey', from + (s.l - from) * k - .03, from + (s.l - from) * k, 82.3, 84.8, -.1, -.02); } }
      for (const [u, d] of [[b - .3, D - .3], [(a + b) / 2 + .6, D - .3], [a + 1.4, D - .32]]) w.put('white', u, u + .28, 86.38, 88.5, d, d + .28);
      // the stair between it and no. 3937 goes up along the gallery and round to its far end, behind a black wall with a pale rail
      const foot = 82.05, n = 19, r = (85.5 - foot) / n, run = .25, u0 = 12.9 + n * run; for (let i = 0; i < n; i++) w.put('limeSmoke', u0 - (i + 1) * run, u0 - i * run + .02, foot - .6, foot + (i + 1) * r, D + .02, D + 1.25);
      w.put('limeSmoke', 11.2, 12.9, foot - .6, 85.5, 0, D + 1.25); ramp(along(w, spot(w, 12.9, D + 1.4), spot(w, u0 + .1, D + 1.4)), BLACK, 'limeCream', 0, 86.4, u0 - 12.8, foot + .95, foot - .8);
      for (const [p, q] of [[[11.2, 0], [11.2, D + 1.4]], [[11.2, D + 1.4], [12.9, D + 1.4]]] as const) { const s = along(w, spot(w, p[0], p[1]), spot(w, q[0], q[1])); s.put(BLACK, 0, s.l, foot - .8, 86.36, -.16, 0); s.put('limeCream', 0, s.l, 86.36, 86.44, -.2, .04); }
      // a window in each of the two dormers
      for (const [u0, u1, y0, y1] of [[11.9, 14.4, 92.95, 93.8], [2.5, 4.2, 93.4, 94.8]]) { const s = along(w, spot(w, u0, -.5), spot(w, u1, -.5)); glazed(s, 'white', 0, s.l, y0, y1, .04, 3); } return; }
    if (w.id) return;
    // the faceted bay over the door
    const y0 = 85.4, y1 = 93.2, q = [[3.45, 0], [4.2, .95], [6.3, .95], [7.05, 0]].map(([u, d]) => spot(w, u, d)), down = w.f.out.clone().set(0, -1, 0), low = q.map(([x, z]) => down.clone().set(x, y0, z));
    w.put('white', 4.2, 6.3, y0 + .01, y1 - .01, -.05, .9); w.kit.material = 'white'; w.kit.quad(low[0], low[1], low[2], low[3], down); sheet(w, 'limeSand', q, y1);
    for (const i of [0, 1, 2]) { const s = along(w, q[i], q[i + 1]), [a, b] = i === 1 ? [.35, 1.75] : [.3, .95]; s.cuts = grid([[a, b]], UP, 'casement'); s.put('white', 0, s.l, y0, y1, -.12, 0); bands(s, 0, s.l, y0); for (const [c, e] of UP) glazed(s, 'white', a, b, c, e, .05, i === 1 ? 2 : 1); }
    // the fence of its strip of garden, then two black piers under stone caps
    const t = street(w, [-234.2, -593.6], [-236.8, -599.8], 82.2, 82); t.wall('white', 0, 4.15, .7); t.grille('iron', 0, 4.15, .7, 1.5); t.post(BLACK, .1, .2, 1.65); for (const u of [4.4, t.s.l - .1]) { t.post(BLACK, u, .4, 1.4); t.s.put('limeSand', u - .32, u + .32, t.g(u) + 1.4, t.g(u) + 1.52, -.46, .18); }
    // its white gate of slats stands open to the stair
    const leaf = along(w, [-236.95, -598.2], [-236, -597.85]), g = 82.1; if (w.detail < 2) { leaf.put('white', 0, leaf.l, g + .1, g + .75, -.05, 0); leaf.put('white', 0, leaf.l, g + 1.12, g + 1.24, -.05, 0); for (let i = 0; i < 6; i++) leaf.put('white', leaf.l * i / 5.5, leaf.l * i / 5.5 + .07, g + .75, g + 1.12, -.05, 0); }
  },
};

/** Shelves of stone under the windows, the narrow one on brackets; a green gutter; a garden behind green lattice. */
const garden: readonly (readonly [P, P, number, number])[] = [[[-232.1, -629.9], [-235.9, -626.3], 80.4, 80.9], [[-235.9, -626.3], [-237.1, -622], 80.9, 81.2], [[-237.1, -622], [-236.4, -617], 81.2, 81.5], [[-236.4, -617], [-232.1, -611.3], 81.5, 81.6], [[-232.1, -611.3], [-227.9, -606.6], 81.6, 81.9]];
/** Crossed bars between two rails. */
const lattice = (s: Wall, g: (u: number) => number, h0: number, h1: number) => { const at = (u: number, y: number) => s.f.at(u - s.l / 2, y, -.14), F = 'doorGreen'; s.kit.material = F; for (const h of [h0, h1]) s.kit.beam(at(0, g(0) + h), at(s.l, g(s.l) + h), .05, .05, s.f.out); if (s.detail > 1) return;
  const n = Math.max(2, Math.round(s.l / (s.detail ? .8 : .4))), t = s.l / n; for (let i = 0; i < n; i++) { const a = t * i, b = t * (i + 1); s.kit.beam(at(a, g(a) + h0), at(b, g(b) + h1), .03, .03, s.f.out); s.kit.beam(at(a, g(a) + h1), at(b, g(b) + h0), .03, .03, s.f.out); } };
const narrow = (low: number): Cut[] => grid([[.25, 1.2]], [[low, 84.75], [86.65, 88.2], [90.15, 91.75]], 'casement', THIN);
/** The four roof planes of no. 2574 in scripts/town/conchada588.mjs: east, north and height over the first corner. */
const PLANES = [[-.078, .213, 94], [.336, -.275, 92.48], [-.212, .152, 95.31], [-.237, -.251, 96.82]] as const;
/** A cornice and a gutter under a roof edge that is not level. */
const eave = (w: Wall, p: P, q: P, o: P) => { const n = 4, { f, kit } = w, y = (i: number) => Math.min(...PLANES.map(([a, b, c]) => a * (p[0] + (q[0] - p[0]) * i / n - o[0]) + b * (p[1] + (q[1] - p[1]) * i / n - o[1]) + c));
  for (let i = 0; i < n; i++) for (const [finish, d, t, z, k] of [['limeFaint', -.14, .17, .16, .32], ['tile', -.02, .12, .1, .7], ['doorGreen', -.06, .14, .5, .1]] as const) { kit.material = finish; kit.beam(f.at(w.l * (i / n - .5), y(i) + d, z), f.at(w.l * ((i + 1) / n - .5), y(i + 1) + d, z), t, k, f.out, [true, true]); } };
/** A plain solid parapet going down with a stair, its coping along the slope. */
const ramp = (w: Wall, wall: string, edge: string, u0: number, y0: number, u1: number, y1: number, foot: number) => { const { f, kit } = w, p = (u: number, v: number, z: number) => f.at(u - w.l / 2, v, z), back = f.out.clone().negate(), T = .16; kit.material = wall;
  kit.quad(p(u0, foot, 0), p(u1, foot, 0), p(u1, y1, 0), p(u0, y0, 0), f.out); kit.quad(p(u1, foot, -T), p(u0, foot, -T), p(u0, y0, -T), p(u1, y1, -T), back); kit.material = edge; kit.beam(p(u0, y0 + .03, -T / 2), p(u1, y1 + .03, -T / 2), .08, T + .08, f.out, [true, true]); };
/** The side to the yard: two rows of decks on stone brackets that step with the walls, a terrace below and an open stair in the corner. */
const yard = (w: Wall, v: P[]) => {
  const D = 1, [a, b, lip] = w.id === 2 ? [2.7, w.l + D, w.l + D] : w.id === 3 ? [0, w.l, w.l - D] : w.id === 4 ? [0, w.l + D, w.l + D] : [-D, 1.3, 1.3], from = w.id === 4 ? D : a;
  for (const [y, h] of [[85.75, .95], [89.1, .8]] as const) { w.put('limeFaint', a, b, y - .2, y, 0, D); w.put('white', from, lip, y - .2, y + h, D - .12, D); if (w.id === 2) w.put('white', a, a + .12, y, y + h, 0, D); if (w.id === 5) w.put('white', b - .12, b, y, y + h, 0, D);
    if (h < .9) { for (let u = from + .1; u < lip; u += 1.2) w.put('limeGrey', u, u + .04, y + h, y + h + .42, D - .08, D - .04); w.put('limeGrey', from, lip, y + h + .42, y + h + .46, D - .1, D - .03); w.put('doorGreen', from, lip, y - .26, y - .16, D - .04, D + .03); } else w.put('doorGreen', from, lip, y + h + .12, y + h + .17, D - .1, D - .05);
    if (w.detail < 2 && w.id !== 3) for (let u = a + .15; u < Math.min(b, w.l) - .2; u += 1.15) { w.put('stoneBuff', u, u + .22, y - .44, y - .2, 0, .78); w.put('stoneBuff', u, u + .22, y - .62, y - .44, 0, .45); } }
  if (w.id === 2) { w.put('white', 2.7, w.l + 1.2, w.foot - 3, 83.05, 0, 1.3); steps(w, 'limeFaint', .9, 2.7, 81.2, 83.05, .12, 1.2); ramp(w, 'white', 'limeFaint', .9, 81.9, 2.7, 83.7, w.foot - 3); }
  if (w.id === 4) for (const [p, q] of [[.5, .9], [1.05, 1.9]]) w.put('dark', p, q, 80.5, 81.9, .01, .03);
  if (w.id !== 5) return;
  // the stair: a deck over the corner on three posts, a flight under it, a solid parapet down to the garden
  const c: P = [v[5][0] + v[7][0] - v[6][0], v[5][1] + v[7][1] - v[6][1]], s = along(w, v[5], c), t = along(w, c, v[7]), down = w.f.out.clone().set(0, -1, 0), q = [v[5], c, v[7], v[6]];
  sheet(w, 'limeFaint', q, 89.1); w.kit.material = 'white'; const low = q.map(([x, z]) => down.clone().set(x, 88.8, z)); w.kit.quad(low[0], low[1], low[2], low[3], down);
  for (const [k, m] of [[s, 0], [t, .35]] as const) { k.put('white', 0, k.l, 88.5, 89.95, -.14, 0); for (let u = .1; u < k.l; u += 1.2) k.put('limeGrey', u, u + .04, 89.95, 90.3, -.1, -.06); k.put('limeGrey', .1, k.l - .1, 90.3, 90.34, -.12, -.05); for (const u of [.7, 1.9]) { k.put('limeSmoke', u, u + .8, 89.35, 89.65, 0, .01); } k.put('white', k.l - .35, k.l, w.foot - 3, 88.5, -.35, 0); if (!m) k.put('white', 0, .35, w.foot - 3, 88.5, -.35, 0); k.put('white', 0, k.l, w.foot - 3, 83.1, -.2, 0); }
  s.put('limeFaint', 0, s.l, 82.9, 83.1, -t.l + .1, -.1); s.put('limeFaint', 0, .9, 85.5, 85.75, -t.l + .1, -.2); s.put('limeFaint', 0, s.l, 85.5, 85.75, -t.l + .1, -t.l + 1.2); steps(s, 'stoneBuff', 3.2, .9, 83.1, 85.75, -1.7, -.6); ramp(s, 'white', 'limeFaint', .35, 86.6, 3.2, 84, 83.1);
  steps(s, 'stoneBuff', 5.9, 3.5, 81.1, 83.1, -1.5, -.2); ramp(s, 'white', 'limeFaint', 3.5, 84, 5.9, 82, w.foot - 3); };
const white: Block = {
  frame: 'white', bare: true,
  stacks: [{ at: [-228.2, -621.3], w: .8, d: .6, top: 94.7 }, { at: [-217, -618.6], w: 1.7, d: .8, top: 97.2 }], lights: [[-230.7, -619.3], [-228.4, -617.9], [-223.4, -619.4], [-226.1, -615.1]],
  cuts: { 0: [...grid([[2.7, 4.35], [8.9, 10.5]], [[83.2, 84.8], [86.7, 88.35], [90.25, 91.9]], 'casement', STONE), ...grid([[6.1, 7.1]], [[83.5, 84.8], [86.7, 88.35], [90.3, 91.9]], 'casement', STONE)], 8: narrow(83.5), 9: narrow(83.5), 10: narrow(83.5),
    2: [...grid([[1.55, 2.1]], [[83.5, 84.4], [86.9, 87.8], [90.45, 91.4]], 'casement', THIN), ...grid([[3.1, 3.7]], [[83.1, 84.8], [85.8, 88.1], [89.15, 91.6]], 'casement', THIN), ...grid([[4.4, 5.3]], [[83.08, 84.8], [85.78, 88.1], [89.13, 91.6]], 'door', { ...THIN, colour: 'white', glazed: true })], 3: [],
    4: grid([[.75, 1.8], [3.5, 4.55]], [[83.25, 84.8], [86.5, 88.2], [90.05, 91.75]], 'casement', THIN), 5: [[.7, 1.6, 86.5, 88.2, 'casement', THIN], [2.2, 3.1, 89.13, 91.5, 'door', { colour: 'doorGreen' }]], 6: [[1.2, 2.1, 85.78, 87.9, 'door', { colour: 'doorGreen' }]], 7: grid([[3.5, 4.4]], [[83.5, 84.8], [86.7, 88.2], [90.2, 91.75]], 'casement', THIN) },
  rest: true,
  skin: (w, v) => {
    if (w.id > 1 && w.id < 6) yard(w, v);
    if (w.id > 0 && w.id < 5) eave(w, v[w.id], v[(w.id + 1) % v.length], v[0]); else { w.put('limeFaint', -.05, w.l + .05, 91.95, 92.12, 0, .32); w.put('tile', -.1, w.l + .1, 92.1, 92.24, -.25, .45); w.put('doorGreen', -.1, w.l + .1, 92.05, 92.2, .45, .55); }
    if (w.id > 7) { for (const y of [86.45, 89.9]) { w.put('limeCream', -.12, w.l + .12, y - .14, y, 0, .5); w.put('limeCream', -.02, w.l + .02, y - .34, y - .14, 0, .28); } return; }
    if (w.id) return; w.put('doorGreen', .45, .57, w.foot, 92, 0, .12);
    for (const y of [83.2, 86.7, 90.25]) for (const [a, b] of [[2.35, 4.7], [8.55, 10.85]]) w.put('limeCream', a, b, y - .16, y, 0, .16);
    for (const y of [86.7, 90.3]) { w.put('limeCream', 5.7, 7.5, y - .16, y, 0, .38); for (const u of [5.85, 7.1]) w.put('limeCream', u, u + .25, y - .42, y - .16, 0, .26); }
    for (const [p, q, g0, g1] of garden) { const t = street(w, [...p], [...q], g0, g1); t.wall('limeAsh', 0, t.s.l, 1.25); lattice(t.s, t.g, 1.33, 2.05); }
    // the other street: a green gate, a stretch of lattice, then green sheets over the wall
    for (const [p, q, g0, g1, sheets] of [[[-216.6, -633.3], [-220, -632.9], 79.4, 79.5, 0], [[-220, -632.9], [-223.6, -632.4], 79.5, 79.7, 1], [[-223.6, -632.4], [-232.1, -629.9], 79.7, 80.4, 1]] as const) { const t = street(w, [...p], [...q], g0, g1); t.wall('limeAsh', 0, t.s.l, 1.5); if (sheets) t.sheets('gateGreen', 0, t.s.l, 1.5, 2.8); else { lattice(t.s, t.g, 1.55, 2.15); for (const u of [1.1, 2.25]) t.s.put('doorGreen', u, u + .06, 80.9, 81.65, -.17, -.11); } }
    const n = street(w, [-213.5, -633.7], [-216.6, -633.3], 79.3, 79.4); n.post('limeAsh', .15, .3, 2.1); n.sheets('doorGreen', .3, 1.55, .08, 2.05); n.sheets('doorGreen', 1.59, 2.8, .08, 2.05); n.post('limeAsh', 2.95, .32, 2.15);
    const t = street(w, [-227.9, -606.6], [-225.2, -604.4], 81.9, 82.05); t.post('limeAsh', .15, .36, 1.75); t.sheets('gateGreen', .4, 1.5, .05, 1.75); t.post('limeAsh', 1.7, .36, 1.75); t.wall('limeAsh', 1.9, t.s.l, 1.25); },
};

const ROWS: readonly Span[] = [[84.8, 86.3], [88.1, 89.8], [91.15, 92.75]];
/** A deck behind a parapet of bare concrete, on three brackets. */
const deck = (w: Wall, a: number, b: number, y: number) => { w.put('limeSmoke', a, b, y - .16, y, 0, 1.05); w.put('limeGrey', a, b, y, y + .95, .93, 1.05); for (const u of [a, b - .12]) w.put('limeGrey', u, u + .12, y, y + .95, 0, .95); if (w.detail < 2) for (const u of [a + .2, (a + b) / 2 - .1, b - .4]) w.put('limeSmoke', u, u + .2, y - .42, y - .16, 0, .75); };
/** Grey cement, a seam at every floor, two corners stepped back behind concrete decks. */
const grey: Block = {
  frame: 'white', bare: true, rest: true, stacks: [{ at: [-207.5, -606.5], w: 1.5, d: .7, top: 96.6, along: [.7, .71] }],
  cuts: { 0: [[.9, 1.75, 84.8, 86.3, 'casement'], [1, 2.9, 87, 89.8, 'door', { colour: 'white', glazed: true }], [1, 2.9, 90.2, 92.75, 'door', { colour: 'white', glazed: true }]], 2: grid([[1.2, 3.2], [4.3, 6.4]], ROWS, 'casement'),
    4: [[2.2, 3.6, 84.8, 86.3, 'casement'], [2, 4.2, 87, 89.8, 'door', { colour: 'white', glazed: true }], [2, 4.2, 90.2, 92.75, 'door', { colour: 'white', glazed: true }]], 8: [...grid([[.5, 3.4], [3.6, 6.5], [6.7, 9.6], [9.8, 12.7], [12.9, 15.7]], [[88.25, 89.85], [91.35, 93.1]], 'plain'), ...grid([[1.6, 2.9], [6, 7.3], [10.4, 11.7]], [[84.8, 86.3]], 'casement')], 9: grid([[.9, 2.5]], ROWS.slice(1), 'casement') },
  skin: (w) => {
    if (w.id < 5 || w.id === 9) for (const y of [84.2, 86.85, 90, 93]) for (const [a, b] of clear(w, 0, w.l, y, y + .12)) w.put('limeDark', a, b, y, y + .07, 0, .025); w.put('limeSmoke', -.02, w.l + .02, 93.3, 93.75, -.22, .06);
    if (w.id === 0) { deck(w, .5, w.l - .1, 87); deck(w, .5, w.l - .1, 90.15); rail(w, 'limeGrey', .6, w.l - .2, 83.9, .5, .85); }
    if (w.id === 4) { deck(w, 1, 5.4, 87); deck(w, 1, 5.4, 90.15); }
    if (w.id === 8) for (const y of [87, 90.1]) { w.put('limeSmoke', 0, w.l, y, y + 1.2, 0, .1); w.put('limeDark', 0, w.l, y - .25, y, 0, .16); for (const [a, b, y0, y1] of w.cuts) if (Math.abs(y0 - y - 1.25) < .1) glazed(w, 'white', a, b, y0, y1, .04, 4); }
    if (w.id === 9) w.put('timberDark', 5.4, 5.52, 83.5, 94.6, .02, .14);
    if (w.id === 2) { const t = street(w, [-221.8, -604.1], [-214.3, -595.9], 82.1, 82.4), s = street(w, [-214.3, -595.9], [-210.4, -592], 82.4, 83.2); t.wall('limeFaint', 0, t.s.l, .95); t.grille('limeGrey', 0, 5.2, .95, 1.75); t.wall('limeFaint', 5.2, t.s.l, 1.15); s.wall('limeFaint', 0, s.s.l, 1); for (const u of [.15, 2.6, 5.2]) t.post('limeFaint', u, .3, 1.75); } },
};

/** Stone below, olive above, shelves under the windows and a deck over the shop. */
const olive: Block = {
  frame: 'white', bare: true, rest: true,
  stacks: [{ at: [-237.5, -580.9], w: .9, d: .6, top: 95.3 }], lights: [[-238, -586.6], [-242.1, -583.2]],
  cuts: { 0: [[1.75, 3.5, 88.95, 90.7, 'door', { colour: 'white', glazed: true }], [5.95, 7.5, 89.45, 90.65, 'casement'], [1.65, 3.4, 86.75, 87.95, 'casement'], [5.95, 7.5, 86.75, 87.9, 'casement'], [1.4, 3.7, 83.25, 85.2, 'plain', { frame: 'white', w: .1 }], [6.1, 7.4, 83.12, 85.2, 'door', { frame: 'white', w: .1, colour: 'white', glazed: true }]],
    1: [...grid([[1.6, 2.9], [5.4, 6.4], [7.5, 8.5]], [[89.75, 91]], 'casement', THIN), [1.4, 2.7, 87.1, 88.15, 'casement', THIN], [5.5, 6.6, 86, 88.1, 'door', { ...THIN, colour: 'white' }], [7.5, 8.6, 87, 88.05, 'casement', THIN]], 7: [] },
  skin: (w) => {
    w.put('limeFaint', -.05, w.l + .05, 92.15, 92.36, 0, .28); w.put('tile', -.1, w.l + .1, 92.36, 92.5, -.3, .42);
    if (w.id === 1) { for (const [a, b] of [[5.2, 6.6], [7.3, 8.7]]) w.put('limeFaint', a, b, 89.58, 89.7, 0, .22); w.put('tile', 5.2, 8.9, 88.25, 88.4, 0, .75); return; }
    if (w.id) return; coat(w, 'limeFaint', 0, w.l, w.foot - 1, 85.75, .04); w.put('limeCream', 0, w.l, 85.75, 85.88, 0, .1); w.put('limeCream', w.l - .32, w.l, 85.88, 92.15, 0, .04);
    w.put('limeCream', .35, 3.85, 88.78, 88.95, 0, 1); rail(w, 'sheetGrey', .38, 3.82, 88.95, .96); w.put('limeCream', 1.1, 3.6, 86.3, 86.48, 0, .45); w.put('limeCream', 5.6, 7.9, 89.05, 89.22, 0, .4); w.put('limeCream', 5.55, 7.95, 86.3, 86.48, 0, .45); w.put('gateGreen', 4.45, 4.57, 83.2, 92.2, .04, .16);
    const s = along(w, spot(w, 2.7, -.7), spot(w, 5.5, -.7)); glazed(s, 'white', 0, s.l, 92.75, 93.5, .04, 4); },
};
const garage: Block = { frame: 'white',
  cuts: { 0: [[.15, 1, 82.6, 85.1, 'door', { colour: 'white' }], [1.15, 2.45, 83.8, 85.1, 'casement'], [2.65, 3.6, 82.6, 85.1, 'door', { colour: 'limeGrey' }]] },
  skin: (w) => { w.put('limeFaint', -.05, w.l + .05, 85.75, 85.95, -.2, .1); if (w.id > 1) return; coat(w, 'limeFaint', 0, w.l, w.foot - .5, 85.75, .02); w.put('limeGrey', 0, w.l, 86.85, 86.92, -.12, -.06); if (w.detail > 1) return; for (let u = 0; u < w.l; u += .2) w.put('limeGrey', u, u + .03, 85.95, 86.85, -.1, -.07); for (const y of [86.2, 86.5]) w.put('limeGrey', 0, w.l, y, y + .03, -.1, -.07); } };

/** The transformer house of 1963: barred slits in a niche under the eaves, more at the foot, a pale blue door up a step. */
const slit = (w: Wall, a: number, b: number, y0: number, y1: number) => { w.put('dark', a, b, y0, y1, .01, .03); if (w.detail > 1) return; const n = Math.round((b - a) / .42); for (let i = 0; i <= n; i++) { const u = a + (b - a - .04) * i / n; w.put('limeGrey', u, u + .04, y0, y1, .03, .06); } };
const power: Block = {
  cuts: { 0: [[2.1, 3.2, 78.05, 80.1, 'door', { colour: 'azulejoSky' }]] },
  skin: (w) => { w.put('limeSmoke', -.12, w.l + .12, 81.95, 82.2, -.3, .22); if (w.id) return;
    slit(w, 1.6, 2.9, 80.95, 81.4); slit(w, 3.7, 4.9, 80.95, 81.4); w.put('limeSmoke', .9, 5.4, 80.72, 80.88, 0, .22); for (const u of [.98, 5.25]) w.put('white', u, u + .08, 80.88, 81.5, 0, .1); w.put('white', .98, 5.33, 81.48, 81.6, 0, .1);
    coat(w, 'limeGrey', 0, w.l, w.foot - 2, 78.4, .05); slit(w, 3.9, 5.45, 77.75, 78.25); w.put('limeSmoke', 1.9, 3.4, w.foot - 2, 78.02, 0, .55); },
};
const blind: Block = { cuts: {}, skin: (w) => { w.put('white', -.1, w.l + .1, 81.62, 82.05, -.2, .16); if (!w.id) w.put('limeSmoke', 0, w.l, w.foot - 2, 78.3, 0, .02); } };
const plain: Block = { cuts: {}, rest: true, skin: () => {} };
const PINK = 'limeBlush';
/** Pink, a gallery of three bays along its west wall under the slope of the roof, another below it. */
const hipped: Block = { rest: true, frame: 'white',
  cuts: { 2: grid([[.9, 1.75], [4.1, 4.95], [6.3, 7.15], [9.1, 9.9]], [[82.47, 84.7]], 'door', { frame: 'limeCream', w: .07, colour: 'white', glazed: true }) },
  skin: (w, v) => { if (w.id !== 2) return; const d = 1.3, { kit } = w, a = (u: number, y: number, o: number) => w.f.at(u - w.l / 2, y, o), up = w.f.out.clone().set(0, 1, 0), down = up.clone().negate(), posts = [0, 3.68, 9.68, w.l - .34] as const;
    w.put('limeCream', 0, w.l, 82.18, 82.42, 0, d + .06); w.put(PINK, 0, w.l, 85.2, 85.45, d - .25, d); w.put('limeFaint', -.1, w.l + .1, 85.42, 85.58, d - .2, d + .16); kit.material = PINK; kit.quad(a(0, 85.2, 0), a(w.l, 85.2, 0), a(w.l, 85.2, d), a(0, 85.2, d), down);
    for (const u of posts) { w.put(PINK, u, u + .34, w.foot - 3, 82.18, d - .34, d); w.put(PINK, u, u + .34, 82.42, 85.2, d - .34, d); for (const [k, m] of [[u + .34, 1], [u, -1]] as const) { if (k > w.l - .1 || k < .1) continue; for (const top of [85.2, 82.18]) { kit.material = PINK; kit.tri(a(k, top, d - .02), a(k + m * .4, top, d - .02), a(k, top - .4, d - .02), w.f.out); } } }
    for (const [i, u] of [...posts].slice(0, 3).entries()) { const s: Wall = { ...w, f: { ...w.f, at: (p, y, q) => w.f.at(p, y, q + d - .2) }, put: (f, p, q, y0, y1, d0, d1) => w.put(f, p, q, y0, y1, d0 + d - .2, d1 + d - .2) }; rail(s, 'limeDark', u + .34, posts[i + 1], 82.42, .05, .8); }
    kit.material = 'tile'; const r = .92, h = 85.3 + .46 * d; kit.quad(a(-.1, 85.5, d + .3), a(w.l + .1, 85.5, d + .3), a(w.l - r, h, -.05), a(r, h, -.05), up); kit.tri(a(-.1, 85.5, d + .3), a(r, h, -.05), a(-.1, 85.35, -.05), up); kit.tri(a(w.l + .1, 85.5, d + .3), a(w.l + .1, 85.4, -.05), a(w.l - r, h, -.05), up); },
  stacks: [{ at: [-258.5, -580.5], w: 1.3, d: .9, top: 89, finish: 'brickGlazed' }] };
export const BLOCKS588: Record<number, Block> = { 982858870: deco, 242829784: white, 1824581767: grey, 676350241: olive, 611098330: garage, 1896370022: power, 1018643129: blind, 2131140616: hipped, 1468674950: plain };
export const { relief: conchada588Relief, front: conchada588Front } = faces(BLOCKS588);
