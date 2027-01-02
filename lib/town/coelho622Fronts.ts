import type { P } from './city.ts';
import { along, balusters, coat, faces, glazed, pave, rail, sheet, steps, type Block, type Cut, type Wall } from './santana605Fronts.ts';
import { street } from './sousa608Fronts.ts';

// Rua Adolfo Coelho, the first half, 2026 (ticket 622): openings and relief of the volumes in scripts/town/coelho622.mjs.
// Street View of June 2026 from fifteen places, +-0.3 m where a wall was seen from the front, +-0.8 m along the street. Dossier: dossiers/today/rua-adolfo-coelho/622
type Span = readonly [number, number];
const grid = (cols: readonly Span[], rows: readonly Span[], more?: Cut[5], pane: Cut[4] = 'casement'): Cut[] => cols.flatMap(([a, b]) => rows.map(([y0, y1]): Cut => [a, b, y0, y1, pane, more]));
const STONE = { frame: 'limeCream', w: .16 }, WHITE = { frame: 'white', w: .14 }, OCHRE = { frame: 'limeHoney', w: .14 }, GREY = { frame: 'limeGrey', w: .12 }, WINE = { frame: 'doorMaroon', w: .07 };
const door = (colour: string, edge: Cut[5] = {}): Cut[5] => ({ colour, ...edge });
/** Windows laid on a wall the town gives no openings of its own. */
const lay = (w: Wall, frame: string, cols: readonly Span[], rows: readonly Span[], edge?: string, n = 2) => { for (const [a, b] of cols) for (const [y0, y1] of rows) { if (edge && w.detail < 2) { w.put(edge, a - .12, b + .12, y1, y1 + .13, 0, .05); w.put(edge, a - .12, b + .12, y0 - .13, y0, 0, .08); w.put(edge, a - .12, a, y0, y1, 0, .05); w.put(edge, b, b + .12, y0, y1, 0, .05); } glazed(w, frame, a, b, y0, y1, .03, n); } };
/** Roller shutters let down a part of the way, each opening by its own share. */
const rollers = (w: Wall, shares: readonly number[], finish = 'limeFaint') => { if (w.detail > 1) return; w.cuts.forEach(([a, b, y0, y1, pane], i) => { const s = shares[i % shares.length]; if (s && pane === 'casement') w.put(finish, a + .02, b - .02, y1 - (y1 - y0) * s, y1, -.1, -.04); }); };
/** A slab with iron on it. */
const balcony = (w: Wall, a: number, b: number, y: number, d: number, finish: string, iron: string, h = 1) => { w.put(finish, a, b, y - .18, y, 0, d); rail(w, iron, a + .03, b - .03, y, d - .04, h); };
/** A roof leaning on the wall: its heights at the wall and `d` out of it, at both ends. */
const lid = (w: Wall, finish: string, a: number, b: number, d: number, [ya, yb]: Span, [za, zb]: Span) => { const { f, kit } = w, p = (u: number, v: number, z: number) => f.at(u - w.l / 2, v, z), up = f.out.clone().set(0, 1, 0), t = .12, right = p(1, 0, 0).sub(p(0, 0, 0)).normalize(); kit.material = finish;
  kit.quad(p(a, za, d), p(b, zb, d), p(b, yb, 0), p(a, ya, 0), up); kit.quad(p(b, zb - t, d), p(a, za - t, d), p(a, ya - t, 0), p(b, yb - t, 0), up.clone().negate());
  kit.quad(p(a, za - t, d), p(b, zb - t, d), p(b, zb, d), p(a, za, d), f.out); kit.quad(p(a, ya - t, 0), p(a, za - t, d), p(a, za, d), p(a, ya, 0), right.clone().negate()); kit.quad(p(b, zb - t, d), p(b, yb - t, 0), p(b, yb, 0), p(b, zb, d), right); };
/** A round post. */
const column = (w: Wall, finish: string, u: number, d: number, r: number, y0: number, y1: number) => { const n = w.detail > 1 ? 6 : 12, ring = (y: number) => Array.from({ length: n }, (_, i) => w.f.at(u - w.l / 2 + Math.cos(i * 2 * Math.PI / n) * r, y, d + Math.sin(i * 2 * Math.PI / n) * r)); w.kit.material = finish; w.kit.loft(ring(y0), ring(y1), [false, false]); if (w.detail < 2) for (const y of [y0, y1 - .12]) w.put(finish, u - r - .05, u + r + .05, y, y + .12, d - r - .05, d + r + .05); };
/** A round light with openwork over it. */
const rose = (w: Wall, c: number, y: number, r: number) => { const n = w.detail ? 8 : 16, at = (k: number, q: number, d: number) => w.f.at(c - w.l / 2 - Math.cos(k * 2 * Math.PI / n) * q, y + Math.sin(k * 2 * Math.PI / n) * q, d), mid = w.f.at(c - w.l / 2, y, .03);
  w.kit.material = 'glass'; for (let k = 0; k < n; k++) w.kit.tri(at(k, r, .03), mid, at(k + 1, r, .03), w.f.out); w.kit.material = 'limeCream'; for (let k = 0; k < n; k++) w.kit.beam(at(k, r + .07, .04), at(k + 1, r + .07, .04), .14, .08, w.f.out);
  if (w.detail > 1) return; w.kit.material = 'iron'; for (let k = 0; k < n; k += w.detail ? 1 : 2) { w.kit.beam(at(k, r * .3, .06), at(k, r, .06), .03, .03, w.f.out); w.kit.beam(at(k, r * .55, .06), at(k + 2, r * .55, .06), .03, .03, w.f.out); } };
/** A point `u` along a wall and `d` out of it. */
const spot = (w: Wall, u: number, d: number): P => { const q = w.f.at(u - w.l / 2, 0, d); return [q.x, q.z]; };
/** A low wall under a grille, in steps with the street. */
const fence = (w: Wall, p: P, q: P, g0: number, g1: number, wall: string, h: number, iron?: string, top = h + .7, cap?: string) => { const s = street(w, p, q, g0, g1); s.wall(wall, 0, s.s.l, h, cap); if (iron) s.grille(iron, 0, s.s.l, h + .08, top, .03); return s; };
/** Two posts with leaves between them. */
const gate = (w: Wall, p: P, q: P, g0: number, g1: number, post: string, leaf: string, h: number, shut = false) => { const s = street(w, p, q, g0, g1); if (shut) s.sheets(leaf, .35, s.s.l - .35, .08, h); else s.grille(leaf, .35, s.s.l - .35, .08, h, .3); for (const u of [.18, s.s.l - .18]) s.post(post, u, .36, h + .2); return s; };

/** Terracotta flats: stone at the corners, round the openings and between the storeys, a dormer with a door over the middle axis. */
const terracotta: Block = {
  frame: 'white',
  stacks: [{ at: [662.3, -427.3], w: 1.1, d: .8, top: 147.6 }], lights: [[665.1, -424.9], [665.1, -419.9]],
  cuts: { 0: [...grid([[2.5, 3.5], [4.6, 5.8], [7, 8]], [[138.4, 139.75], [135.5, 136.9]], STONE), ...grid([[2.6, 3.5], [4.8, 5.7], [7.1, 8]], [[133.2, 134]], STONE)],
    1: [...grid([[1.4, 2.3], [3.5, 4.4], [5.6, 6.6]], [[138.3, 139.6]], STONE), ...grid([[1.4, 2.2], [5.5, 6.5]], [[135.5, 136.8]], STONE), [3.4, 4.3, 134.75, 136.95, 'door', door('timberDark', STONE)]],
    7: [...grid([[1, 2.1], [6.3, 7.3]], [[138.7, 140.3]], STONE), [3.5, 4.7, 138.4, 140.5, 'door', door('white', { glazed: true, ...STONE })], [1, 2.1, 135.5, 137, 'casement', STONE], [5.6, 6.7, 135.5, 137, 'casement', STONE], [3.6, 4.7, 134.9, 137.3, 'door', door('white', { glazed: true, ...STONE })], [3.8, 4.7, 131.5, 133.5, 'door', door('white')], [6.1, 7.5, 131.5, 133.6, 'door', door('gateGreen')]], 2: [], 3: [], 4: [], 5: [], 6: [] },
  skin: (w) => {
    if (![0, 1, 2, 7].includes(w.id)) return; rollers(w, [.3, 1, .6, 0, .8]);
    for (const y of [134.5, 138.1]) w.put('limeCream', -.03, w.l + .03, y, y + .2, 0, .07); if (w.id === 0) w.put('limeCream', -.1, w.l + .1, 140.6, 140.8, 0, .2);
    if (w.detail < 2) for (const u of [0, w.l - .5]) for (let y = w.foot + .1, i = 0; y < 140.3; y += .42, i++) w.put('limeCream', u ? u + (i % 2) * .16 : 0, u ? w.l : .5 - (i % 2) * .16, y, y + .38, 0, .05);
    if (w.id === 0) { // the dormer
      w.put('limeTerra', 4.1, 6.2, 139.9, 142.15, -2.2, -.02); lay(w, 'white', [[4.65, 5.65]], [[140.15, 141.9]], 'limeCream'); balcony(w, 4.3, 6, 140.1, .45, 'limeCream', 'iron', .8);
      const at = (u: number, v: number, z: number) => w.f.at(u - w.l / 2, v, z), up = w.f.out.clone().set(0, 1, 0); w.kit.material = 'limeTerra'; w.kit.tri(at(4.1, 142.15, -.02), at(6.2, 142.15, -.02), at(5.15, 143.05, -.02), w.f.out);
      w.kit.material = 'tile'; w.kit.quad(at(3.9, 142, .2), at(5.15, 143.1, .2), at(5.15, 143.1, -3), at(3.9, 142, -3), up); w.kit.quad(at(5.15, 143.1, .2), at(6.4, 142, .2), at(6.4, 142, -3), at(5.15, 143.1, -3), up); }
    if (w.id === 1) { lay(w, 'white', [[3.5, 4.4]], [[140.9, 142.3]], 'limeCream'); w.put('limeGrey', 3, 4.8, 133, 134.75, 0, 1.1); steps(w, 'limeGrey', .6, 3, 133, 134.75, .1, 1.1); rail(w, 'iron', 3, 4.8, 134.75, 1.08, .9); }
    if (w.id === 7) { lay(w, 'white', [[3.6, 4.6]], [[142, 143.5]], 'limeCream'); balcony(w, 3.1, 5.1, 138.38, .8, 'limeCream', 'iron'); balcony(w, 3, 5.3, 134.88, .9, 'limeCream', 'iron'); if (w.detail < 2) w.put('leaf', 3.2, 5.1, 135.5, 135.85, .88, 1.05);
      lid(w, 'limeSmoke', 2.9, 8, 2.3, [134.3, 134.3], [133.75, 133.75]); for (const u of [3, 5.4, 7.9]) w.put('limeGrey', u - .05, u + .05, 131, 133.75, 2.15, 2.25); }
    if (w.id) return;
    const s = fence(w, [654.4, -428], [655.3, -416.9], 131.05, 131.3, 'limeGrey', .55); for (let u = .2; u < s.s.l; u += 2.15) s.post('limeGrey', u, .22, 1.05); s.s.put('limeDark', 0, s.s.l, s.g(s.s.l / 2) + .85, s.g(s.s.l / 2) + .92, -.18, -.11);
    gate(w, [666.3, -416.7], [668.2, -416.6], 132.65, 132.85, 'limeCream', 'iron', 1.5);
  },
};
const wall2 = [[1.1, 2.1], [3.8, 4.8], [6.2, 7.3]] as const;
/** White with ochre stone: a balcony on two brackets, slots of the attic under the eaves. */
const ochre: Block = {
  frame: 'white',
  cuts: { 0: [...grid([[1.1, 2.1], [6.3, 7.3]], [[139.1, 140.7]], OCHRE), [3.7, 4.7, 138.42, 140.7, 'door', door('white', { glazed: true, ...OCHRE })], ...grid(wall2, [[135.8, 137.25]], OCHRE), [3, 5, 133.4, 134.75, 'door', door('limeSmoke')]],
    1: [...grid([[1.4, 2.4], [4.3, 5.2], [6.9, 7.8]], [[139.1, 140.6], [135.8, 137.2]], OCHRE)], 2: [], 3: grid([[2, 3], [6, 7]], [[139.1, 140.6], [135.8, 137.2]], OCHRE) },
  skin: (w) => {
    if (w.id === 2) return; rollers(w, [.3, .8, 0, 1, .5]); w.put('limeHoney', 0, w.l, 138.15, 138.35, 0, .05); for (const u of [0, w.l - .3]) w.put('limeHoney', u, u + .3, w.foot - .3, 142.7, 0, .05); w.put('timberDark', -.1, w.l + .1, 142.72, 142.95, 0, .4);
    if (w.id === 1) lay(w, 'white', [[4.3, 5.2]], [[142.95, 144.3]], 'limeHoney');
    if (w.id) return;
    balcony(w, 3.1, 5.7, 138.4, .95, 'limeCream', 'iron', 1.15); for (const u of [3.5, 5.1]) w.put('limeHoney', u, u + .22, 137.8, 138.22, 0, .65);
    for (const [a, b] of [[1.2, 2], [3.8, 4.7], [6.3, 7.2]]) { w.put('dark', a, b, 141.8, 142.3, 0, .02); w.put('limeHoney', a - .06, b + .06, 141.72, 141.8, 0, .05); } if (w.detail < 2) for (const [a, b] of [[1.3, 1.9], [6.5, 7]]) w.put('iron', a, b, 134.2, 134.55, 0, .03);
    // lozenges of concrete between posts
    const s = street(w, [668.4, -416.6], [678, -416.2], 132.85, 133.95); s.wall('limeGrey', 0, s.s.l, .35); for (let u = .2, i = 0; u < s.s.l; u += 2.3, i++) { s.post(i % 4 ? 'limeGrey' : 'white', u, .26, 1.2); const v = Math.min(s.s.l, u + 2.3), y = s.g((u + v) / 2); if (v - u < 1) continue; s.s.put('limeGrey', u, v, y + .98, y + 1.08, -.19, -.09); if (w.detail < 2) { const n = w.detail ? 3 : 6; w.kit.material = 'limeGrey'; for (let k = 0; k < n; k++) { const at = (k2: number, v2: number) => s.s.f.at(u + (v - u) * k2 / n - s.s.l / 2, y + v2, -.14); w.kit.beam(at(k, .38), at(k + 1, .98), .05, .06, s.s.f.out); w.kit.beam(at(k, .98), at(k + 1, .38), .05, .06, s.s.f.out); } } }
  },
};
/** White under a pent roof, maroon gutters; the side to the terrace of its neighbour is blank but for one window. */
const maroon: Block = {
  split: true,
  frame: 'doorMaroon', lights: [[686.6, -423.9, .9]],
  cuts: { 5: [[1, 2.1, 135.5, 136.9, 'casement', STONE], [2.9, 3.9, 134.6, 136.9, 'door', door('doorMaroon', STONE)], [5.3, 6.5, 135.5, 136.9, 'casement', STONE], ...grid([[1, 2.1], [5.3, 6.5]], [[138.4, 139.8]], WINE)], 0: [], 1: [], 2: [], 3: [], 4: grid([[3, 4], [6.5, 7.5]], [[138.5, 139.7], [135.5, 136.8]], WINE) },
  skin: (w) => {
    if (w.id === 0) { lay(w, 'doorMaroon', [[1.5, 2.2]], [[139.7, 140.5]]); w.put('doorMaroon', .05, .15, 135, 140.3, 0, .1); }
    if (w.id !== 5) return; w.put('doorMaroon', -.1, w.l + .1, 140.2, 140.34, .35, .48); lid(w, 'tile', 2.4, 4.4, 1.1, [138.1, 138.1], [137.5, 137.5]); for (const u of [2.5, 4.2]) w.put('limeCream', u, u + .16, 134.5, 137.4, .85, 1);
    const s = street(w, [680.3, -420.1], [688.7, -420.4], 134.3, 135.1); s.wall('limeGrey', 0, s.s.l, .3); for (let u = .12; u < s.s.l; u += 2) s.post('white', u, .16, 1.15); for (const h of [.42, .66, .9]) for (let u = .12; u < s.s.l - .2; u += 2) { const v = Math.min(s.s.l, u + 2), y = s.g((u + v) / 2) + h; s.s.put('white', u, v, y, y + .17, -.12, -.08); }
  },
};
/** Cream under a flat white edge: a strip and a portal in orange and black mosaic, a red terrace before it. */
const RIM = { frame: 'limeAsh', w: .1 };
const mosaic: Block = {
  frame: 'white', lights: [[690.5, -436.8], [692, -437], [694.3, -433], [691.5, -440.5]],
  cuts: { 2: ([[1.5, 2.6, 140.4, 142.4, 'door', door('white', { glazed: true, ...RIM })], [4.3, 5.4, 141.15, 142.3, 'casement', RIM], ...grid([[2.5, 3.7], [4.3, 5.4]], [[138.5, 139.55]], RIM), ...grid([[2.6, 3.7], [4.3, 5.5]], [[136.45, 137.05]], RIM)] as Cut[]).map(([a, b, ...rest]): Cut => [a + .5, b + .5, ...rest]), 0: [], 1: [], 3: [], 4: grid([[2.2, 3.3], [7.2, 8.3]], [[141.2, 142.4], [138.6, 139.7]]), 5: grid([[2, 3], [5.5, 6.5]], [[141.1, 142.3]]) },
  skin: (wall, v) => { const w: Wall = wall.id === 2 ? { ...wall, l: wall.l - .5, cuts: wall.cuts.map(([a, b, ...rest]): Cut => [a - .5, b - .5, ...rest]), put: (f, a, b, ...rest) => wall.put(f, a + .5, b + .5, ...rest) } : wall; // measured from the corner of the survey
    if (w.id === 3) w.put('white', -.1, 3, 143.45, 143.75, 0, .2); if (w.id !== 2) return; w.put('white', -.65, w.l + .15, 143.4, 143.72, 0, .7);  coat(w, 'plasterOrange', .35, 2.2, 135.7, 139.15, .04);
    const pin = (u: number, y: number, d: number) => wall.f.at(u + .5 - wall.l / 2, y, d);
    // orange mosaic with black bits: the portal, the ledge under two windows, the edge of the canopy, the whole parapet of the balcony
    const mosaic = (t: Wall, a: number, b: number, y0: number, y1: number, d: number) => { t.put('plasterOrange', a, b, y0, y1, d - .1, d); if (w.detail) return; for (let y = y0 + .04, i = 0; y < y1 - .06; y += .13, i++) for (let u = a + .04 + (i * 7 % 4) * .05; u < b - .05; u += .2) t.put('dark', u, u + .05, y, y + .07, d, d + .008); };
    mosaic(w, .35, .8, 135.7, 139.12, .16); mosaic(w, 1.66, 2.2, 135.7, 139.12, .16);
    // the door between them: a leaf with a little window, a light over it up to the canopy; it goes higher than the floor behind, so it is laid on the wall
    w.put('timber', .8, 1.66, 136.03, 139.12, 0, .05); w.put('timberHoney', .88, 1.58, 136.06, 138.66, .05, .08); w.put('glass', .87, 1.59, 138.75, 139.06, .05, .065); w.put('dark', 1.02, 1.44, 138.05, 138.5, .08, .09);
    if (w.detail < 2) for (const [y0, y1] of [[136.15, 136.5], [136.6, 136.95], [137.05, 137.4], [137.5, 137.85]] as const) w.put('timber', 1, 1.46, y0, y1, .08, .095);
    if (!w.detail) for (const [a, c, y] of [[1.02, 1.44, 138.05], [1.44, 1.02, 138.05]] as const) { w.kit.material = 'timberHoney'; w.kit.beam(pin(a, y, .095), pin(c, y + .45, .095), .025, .02, w.f.out); }
    // blinds, and white bars in diamonds before the windows of the cellar
    if (w.detail < 2) for (const [a, c, y0, y1] of [[2.5, 3.7, 138.72, 139.55], [4.3, 5.4, 138.72, 139.55], [1.5, 2.6, 140.9, 142.4], [4.3, 5.4, 141.35, 142.3]] as const) w.put('white', a + .03, c - .03, y0, y1, -.08, -.03);
    if (!w.detail) for (const [a, c] of [[2.6, 3.7], [4.3, 5.5]] as const) { const m = (a + c) / 2, y = [136.45, 136.75, 137.05]; w.kit.material = 'ironWhite'; for (const [u0, v0, u1, v1] of [[a, y[1], m, y[2]], [m, y[2], c, y[1]], [c, y[1], m, y[0]], [m, y[0], a, y[1]], [a, y[0], c, y[2]], [a, y[2], c, y[0]]] as const) w.kit.beam(pin(u0, v0, .03), pin(u1, v1, .03), .03, .03, w.f.out); }
    w.put('limeFaint', 2.55, 5.75, 138.02, 138.1, 0, .2); mosaic(w, 2.55, 5.75, 138.1, 138.42, .22);
    w.put('white', .2, 2.35, 139.1, 139.3, 0, .6); mosaic(w, .2, 2.35, 139.3, 139.42, .62);
    w.put('white', .95, 3.4, 140.12, 140.35, 0, 1); for (const u of [1.2, 2.95]) w.put('white', u, u + .2, 139.95, 140.12, 0, .8); mosaic(w, .95, 3.4, 140.35, 141.35, 1.02);
    for (const [e, k] of [[.95, -1], [3.4, 1]] as const) { const a = spot(wall, e + .5, 0), b = spot(wall, e + .5, 1.02); mosaic(k < 0 ? along(w, a, b) : along(w, b, a), 0, 1.02, 140.35, 141.35, .02); }
    const out: P = [688.8, -420.7], far: P = [695.6, -423.4]; pave(w, 'terracotta', [out, far, v[3], v[2]], 135.7, .12); w.put('terracotta', .7, 1.8, 135.3, 136.03, 0, .7);
    const s = fence(w, [689.5, -421], [695.6, -423.4], 135.2, 135.8, 'white', .5); for (let u = .1; u < s.s.l; u += .24) if (w.detail < 2) s.s.put('timber', u, u + .07, s.g(u) + .4, s.g(u) + 1.15, -.17, -.11); s.s.put('timber', 0, s.s.l, s.g(s.s.l / 2) + 1, s.g(s.s.l / 2) + 1.08, -.18, -.1);
  },
};
/** Grey render over a basement of stone: two doors in one portal with two round lights over them, a balcony round the corner. */
const grey: Block = {
  frame: 'white',
  cuts: { 0: [[5.2, 6.4, 140.75, 142.8, 'door', door('white', { glazed: true, ...GREY })], ...grid([[7.7, 8.8], [13.6, 14.5]], [[141.6, 142.55]], GREY), ...grid([[5.2, 6.4], [7.6, 8.8], [13.5, 14.5]], [[138.85, 139.8]], GREY), ...grid([[10.1, 11], [11.3, 12.2]], [[138.07, 139.94]], { colour: 'doorMaroon' }, 'door'), ...grid([[5.2, 6.3], [7.7, 8.5], [13.6, 14.5]], [[137.35, 137.87]])],
    1: [], 2: [], 3: [], 4: [...grid([[3, 4.2], [7.4, 8.6]], [[141.6, 142.7], [138.85, 139.9]], GREY)], 5: grid([[3, 4.2], [8, 9.2]], [[141.6, 142.7], [138.85, 139.9]], GREY), 6: [] },
  skin: (w) => {
    if (w.id === 6) { coat(w, 'limeSmoke', 0, w.l, 136, 143.6, .02); if (w.detail < 1) for (let y = 137; y < 143.5; y += .8) w.put('limeGrey', 0, w.l, y, y + .04, 0, .03); return; }
    rollers(w, [.4, .7, 0, 1, .3]); coat(w, 'rubbleGrey', 0, w.l, w.foot - .6, 138.05, .05); w.put('limeCream', 0, w.l, 138.02, 138.14, 0, .08); w.put('limeGrey', 0, w.l, 144, 144.28, 0, .35);
    if (w.id > 0 && w.id < 4) { balcony(w, 0, w.l, 140.7, .9, 'limeGrey', 'iron', 1.05); lay(w, 'white', [[w.l / 2 - .5, w.l / 2 + .5]], [[140.85, 142.8]]); if (w.id !== 2) { w.put('limeGrey', .2, w.l - .2, 138.3, 138.45, 0, .35); rail(w, 'iron', .2, w.l - .2, 138.45, .34, .4); } lay(w, 'white', [[w.l / 2 - .5, w.l / 2 + .5]], [[138.9, 139.9]]); }
    if (w.id) return;
    w.put('limeCream', 15.6, 16.1, w.foot, 144, 0, .14); balcony(w, 3.3, 6.9, 140.7, .9, 'limeGrey', 'iron', 1.1); rose(w, 10.6, 142.1, .4); rose(w, 11.7, 142.1, .4); w.put('limeGrey', 4.2, 6.8, 138.3, 138.42, 0, .35); rail(w, 'iron', 4.2, 6.8, 138.42, .34, .4);
    for (const [a, b] of [[9.7, 10.1], [11, 11.3], [12.2, 13.1]]) w.put('limeCream', a, b, 138.05, 139.94, 0, .12); w.put('limeCream', 9.7, 13.1, 139.94, 140.3, 0, .12); lid(w, 'tile', 9, 13.3, 1.1, [140.62, 140.62], [140.2, 140.2]);
    if (w.detail < 2) for (const c of [10.55, 11.75]) for (const y of [138.6, 139.3]) { w.kit.material = 'timberDark'; w.kit.beam(w.f.at(c - .18 - w.l / 2, y, -.02), w.f.at(c - w.l / 2, y + .25, -.02), .04, .04, w.f.out); w.kit.beam(w.f.at(c - w.l / 2, y + .25, -.02), w.f.at(c + .18 - w.l / 2, y, -.02), .04, .04, w.f.out); w.kit.beam(w.f.at(c - .18 - w.l / 2, y, -.02), w.f.at(c - w.l / 2, y - .25, -.02), .04, .04, w.f.out); w.kit.beam(w.f.at(c - w.l / 2, y - .25, -.02), w.f.at(c + .18 - w.l / 2, y, -.02), .04, .04, w.f.out); }
    for (let i = 0; i < 6; i++) w.put('limeGrey', 9.9, 12.4, 136, 138.05 - i * .2, 0, .9 + i * .32);
    for (const [p, q, a, b] of [[[695.8, -423.8], [704.2, -427.2], 135.85, 136.7], [[706.8, -428.3], [712.5, -431], 136.85, 137.05], [[712.5, -431], [714.9, -434.6], 137.05, 136.9]] as const) { const s = fence(w, [...p], [...q], a, b, 'rubbleGrey', .5, 'rust', 1.2); for (let u = .15; u < s.s.l; u += 2.4) s.post('limeGrey', u, .24, 1.3); } gate(w, [704.2, -427.2], [706.8, -428.3], 136.7, 136.85, 'limeGrey', 'rust', 1.25);
  },
};
const four = [[1.3, 2.4], [3.95, 5.05], [7.5, 8.6], [10.4, 11.5]] as const;
/** Red with white stone: a garage and a door on the street, a balcony on its end. */
const crimson: Block = {
  frame: 'white',
  cuts: { 1: [...grid(four, [[140.4, 141.6]], WHITE), [.6, 2.6, 136.3, 138.85, 'door', door('white', WHITE)], [4.05, 5, 136.25, 138.77, 'door', door('white', WHITE)], ...grid([[7.5, 8.6], [10.4, 11.5]], [[137.4, 138.4]], WHITE)], 0: [[4.1, 4.9, 139.5, 141.1, 'door', door('white', { glazed: true, ...WHITE })], [4.15, 4.9, 136.95, 139.05, 'door', door('white', WHITE)], [5.25, 6.02, 138.35, 139.05, 'casement', WHITE]],
    2: [...grid([[1.6, 2.7], [5.6, 6.7]], [[140.4, 141.9]], WHITE), [1.6, 2.7, 137.3, 138.6, 'casement', WHITE], [5.6, 6.7, 136.1, 138.3, 'door', door('timberDark', { rise: .4, ...WHITE })]], 3: grid([[2.4, 3.5], [6.6, 7.7], [11, 12.1]], [[140.4, 141.9], [137.3, 138.7]], WHITE) },
  skin: (w) => {
    rollers(w, [.2, .5, 0, .8]); w.put('white', 0, w.l, 139.3, 139.5, 0, .06); w.put('white', -.06, w.l + .06, 142.36, 142.66, 0, .22); w.put('doorMaroon', -.1, w.l + .1, 142.66, 142.78, 0, .4); for (const u of [0, w.l - .35]) w.put('white', u, u + .35, w.foot - .4, 142.5, 0, .05); if (w.id === 1 && w.detail < 2) for (const [a] of [[7.5], [10.4]]) w.put('white', a - .2, a + 1.3, 138.55, 138.68, 0, .16);
    // over the upper windows the white surround goes on round a red panel, under a cornice of its own
    if (w.id < 2 && w.detail < 2) for (const [a, b, y, top] of w.id ? four.map(([a, b]) => [a, b, 141.6, 142.28] as const) : [[4.1, 4.9, 141.1, 141.8] as const]) { for (const u of [a - .2, b]) w.put('white', u, u + .2, y, top, 0, .05); w.put('limeCrimson', a, b, y + .02, top, 0, .055); w.put('white', a - .28, b + .28, top, top + .16, 0, .14); }
    if (w.id === 1 && w.detail < 2) { w.put('white', .62, 2.58, 136.3, 138.83, -.08, -.03); if (!w.detail) for (let y = 136.6; y < 138.8; y += .3) w.put('limeGrey', .62, 2.58, y, y + .02, -.03, -.025); } // the gate of the garage: white boards
    if (w.id === 0) balcony(w, 2.7, 5.1, 139.48, .9, 'white', 'white', .9);
    if (w.id) return; const c: P[] = [[709, -424.2], [711.6, -425.4], [714.5, -426], [717.3, -425.3], [719.2, -423.7]]; for (let i = 1; i < c.length; i++) fence(w, c[i], c[i - 1], 137.3 - .05 * i, 137, 'white', 1.15, undefined, 0, 'limeGrey');
    const g = street(w, [681.6, -412.4], [693.4, -417.1], 134.2, 135.45); g.wall('rubbleGrey', 0, g.s.l, .6); g.grille('iron', 0, g.s.l, .68, 1.5, .03); g.hedge(.3, g.s.l - .3, .5, 1.7, .8);
  },
};
/** Ochre flats: panels of blue mosaic over the windows, the stair behind three strips of glass, a corner open on a round post. */
const panels: Block = {
  split: true,
  frame: 'white', lights: [[737.5, -450.2], [733.2, -448.2]],
  cuts: { 5: [...grid([[.1, 1.1]], [[143.3, 144.2], [140.7, 141.55]]), ...grid([[2.7, 4.1], [8.3, 9.8], [12.4, 13.9]], [[143.2, 144.2], [140.5, 141.55]]), ...grid([[2.7, 4.1], [8.3, 9.8], [12.4, 13.9]], [[139, 139.9]]), [5.5, 6.9, 138.2, 140.03, 'door', door('frameNavy', { glazed: true })]], 0: grid([[2.5, 3.7], [6, 7.2], [10, 11.2], [14, 15.2]], [[143.2, 144.3], [140.5, 141.6]]), 1: grid([[4, 5.2], [8.3, 9.5]], [[143.2, 144.3], [140.5, 141.6]]), 2: [], 3: [], 4: [], 6: [] },
  skin: (w, v) => {
    if (w.id === 2) { const s = along(w, [727.1, -440.3], v[4]), e = 1.4; lay(w, 'white', [[1.5, 2.8]], [[142.4, 144.4], [139.7, 141.7], [136.9, 138.9]], undefined, 3); for (const y of [139.5, 142.2]) { s.put('white', -.1, s.l, y - .2, y, -e, .1); s.put('white', -.1, s.l, y, y + .95, -.05, .1); s.put('white', -.1, .05, y, y + .95, -e, .1); s.put('white', -.13, s.l, y + .95, y + 1.05, -.08, .13); }
      column(s, 'limeOchre', .25, -.25, .17, 136.6, 145.5); s.put('white', -.9, s.l, 145.35, 145.6, -e - .2, .9); const o = v[3]; sheet(w, 'tile', [[727.1, -440.3], v[4], [o[0], o[1]], v[2]], [146.05, 146.2, 146.9, 146.7]); s.put('limeFaded', -.02, s.l, 145.6, 146.1, -.1, 0); }
    if (w.id === 6) { w.put('white', 6, 7.4, 137, 147, 0, .08); lay(w, 'white', [[6.2, 7.2]], [[143.56, 144.49], [140.68, 141.7], [138.1, 138.9]]); w.put('limeFaded', 11.2, 12.2, 146, 149.9, -.7, 0); return; }
    if ([0, 1, 5].includes(w.id)) w.put('white', w.id === 5 ? -.1 : -.5, w.l + .5, 145.35, 145.6, 0, .9); if (w.id !== 5) return;
    if (w.detail < 2) for (const [a, b] of [[2.7, 4.1], [8.3, 9.8], [12.4, 13.9]]) for (const [y0, y1] of [[144.25, 144.85], [141.6, 142.2]]) { w.put('azulejo', a, b, y0, y1, 0, .03); if (!w.detail) for (let u = a + .1, i = 0; u < b - .1; u += .2, i++) w.put(i % 2 ? 'azulejoBlue' : 'azulejoSky', u, u + .1, y0 + .1 + (i % 3) * .14, y0 + .2 + (i % 3) * .14, .03, .04); }
    for (const [a, b] of [[2.7, 4.1], [8.3, 9.8], [12.4, 13.9]]) for (const u of [a - .12, b]) w.put('white', u, u + .12, 140.4, 144.9, 0, .1);
    for (const u of [5.1, 5.85, 6.6]) glazed(w, 'white', u, u + .5, 141.5, 144.1, .04, 1); w.put('white', 4.7, 7.5, 140.5, 140.7, 0, 1.3); for (const u of [4.8, 7.3]) w.put('white', u, u + .14, 137.9, 140.5, 1, 1.14);
    for (const [p, q, a, b] of [[[727.4, -437.9], [736.3, -441], 137.62, 138.1], [[738.7, -441.9], [748, -445.5], 138.25, 138.87]] as const) { const s = fence(w, [...p], [...q], a, b, 'limeFaint', .45, 'iron', 1.2); s.hedge(.5, s.s.l - .5, .2, 1.15, .7); } gate(w, [736.3, -441], [738.7, -441.9], 138.1, 138.25, 'limeFaint', 'iron', 1.2);
  },
};
/** The old pink villa over the lane: windows by threes in stone under small cornices, a dark parapet. */
const pink: Block = {
  split: true,
  frame: 'white', stacks: [{ at: [665, -393.5], w: 1, d: .8, top: 145.1, finish: 'rubbleGrey' }, { at: [674.3, -387.5], w: 1.1, d: .7, top: 143.2, finish: 'limeSmoke' }],
  cuts: { 0: ([[2, 4], [5.5, 7.5], [9, 11], [12.5, 14.5]] as const).flatMap(([a, b]): Cut[] => [0, 1, 2].flatMap((i): Cut[] => { const s = (b - a - .24) / 3, u = a + i * (s + .12); return [[u, u + s, 138.2, 139.8, 'casement', {}], [u, u + s, 134.6, 136.3, 'casement', {}]]; })), 1: grid([[2.4, 3.5]], [[138.2, 139.7]], STONE), 2: [], 3: [], 4: grid([[4, 5.1], [9, 10.1], [14, 15.1]], [[138.2, 139.7], [134.7, 136.2]], STONE), 5: [...grid([[2.2, 3.3], [9.1, 10.2]], [[138.2, 139.8], [134.6, 136.3]], STONE), [5.6, 6.8, 137.55, 139.8, 'door', door('doorMaroon', { glazed: true, ...STONE })]] },
  skin: (w) => {
    if (w.id === 0) { for (const a of [2, 5.5, 9, 12.5]) for (const [y0, y1] of [[138.2, 139.8], [134.6, 136.3]]) { const b = a + 2; if (w.detail < 2) { for (const u of [a - .16, b]) w.put('limeCream', u, u + .16, y0 - .14, y1 + .18, 0, .06); w.put('limeCream', a, b, y1, y1 + .18, 0, .06); w.put('limeCream', a, b, y0 - .14, y0, 0, .1); for (const i of [1, 2]) { const u = a + i * ((b - a - .24) / 3 + .12) - .12; w.put('limeCream', u, u + .12, y0, y1, 0, .05); } } w.put('limeCream', a - .25, b + .25, y1 + .28, y1 + .45, 0, .2); if (w.detail < 2) for (let i = 0; i < 3; i++) { const s = (b - a - .24) / 3, u = a + i * (s + .12); if (y0 < 137) w.put('limeFaint', u, u + s, y0 + (a === 5.5 ? .8 : 0), y1, -.1, -.04); else { w.put('doorMaroon', u, u + .07, y0, y1, -.1, -.03); w.put('doorMaroon', u + s - .07, u + s, y0, y1, -.1, -.03); w.put('doorMaroon', u, u + s, y1 - .5, y1 - .43, -.1, -.03); } } }
      for (const u of [0, w.l - .5]) { w.put('limeCream', u, u + .5, w.foot - .4, 140.7, 0, .12); if (w.detail < 1) for (const y of [138.6, 135.2]) w.put('limeSmoke', u + .12, u + .38, y, y + 1.1, .12, .14); } }
    if (w.id === 5) { balcony(w, 4.9, 7.5, 137.5, .9, 'limeCream', 'rust'); w.put('limeCream', 5.4, 7, 141.6, 141.7, 0, .05); lay(w, 'doorMaroon', [[5.6, 6.8]], [[141.8, 142.9]], 'limeCream'); }
    if (w.id === 0 || w.id === 1) { w.put('limeCream', -.1, w.l + .1, 140.68, 140.92, 0, .3); w.put('limeDark', 0, w.l, 140.9, 141.9, -.2, .05); } if (w.id) return;
    const s = street(w, [677.9, -379], [675.7, -398.4], 130.6, 133.08); s.wall('rubbleGrey', 0, s.s.l, .6, 'limeGrey'); s.grille('rust', 0, s.s.l, .7, 1.6, .03); for (let u = .2; u < s.s.l; u += 2.45) s.post('limeGrey', u, .28, 1.5);
  },
};
/** The same work `by` farther out of the wall. */
const out = (w: Wall, by: number): Wall => ({ ...w, put: (finish, u0, u1, y0, y1, d0, d1) => w.put(finish, u0, u1, y0, y1, d0 + by, d1 + by) });
/** A tiled roof against a wall, hipped at its ends: `ia`, `ib`: how far its top stands in from them. */
const hood = (w: Wall, a: number, b: number, d: number, top: number, edge: number, ia: number, ib: number) => { const { f, kit } = w, p = (u: number, v: number, z: number) => f.at(u - w.l / 2, v, z), up = f.out.clone().set(0, 1, 0), right = p(1, 0, 0).sub(p(0, 0, 0)).normalize(); kit.material = 'tile';
  kit.quad(p(a, edge, d), p(b, edge, d), p(b - ib, top, 0), p(a + ia, top, 0), up); if (ib) kit.tri(p(b, edge, d), p(b, edge, 0), p(b - ib, top, 0), up); if (ia) kit.tri(p(a, edge, 0), p(a, edge, d), p(a + ia, top, 0), up);
  w.put('tile', a, b, edge - .09, edge, d - .06, d); w.put('tile', a, a + .06, edge - .09, edge, 0, d); w.put('tile', b - .06, b, edge - .09, edge, 0, d); kit.material = 'limeCream'; kit.quad(p(a, edge - .09, 0), p(b, edge - .09, 0), p(b, edge - .09, d), p(a, edge - .09, d), up.clone().negate()); };
/** The rail of a stair, `d` out of the wall, from the lower end to the upper one. */
const handrail = (w: Wall, finish: string, u0: number, y0: number, u1: number, y1: number, d: number, h: number) => { if (w.detail > 1) return; const p = (u: number, y: number) => w.f.at(u - w.l / 2, y, d), n = Math.round(Math.abs(u1 - u0) / (w.detail ? .5 : .16)); w.kit.material = finish; w.kit.beam(p(u0, y0 + h), p(u1, y1 + h), .05, .05, w.f.out);
  for (let i = 0; i <= n; i++) { const t = i / n, u = u0 + (u1 - u0) * t, y = y0 + (y1 - y0) * t; w.put(finish, u - .012, u + .012, y, y + h, d - .012, d + .012); } };
/** Two leaves without bars. */
const TWO = { ...STONE, grid: [2, 1] as const };
/** The crimson villa: a frieze of tiles under the eaves, its door in the garden under a hood, a porch with a stair to the street, loggias at two corners. Heights off two panoramas, the cameras solved on the
 *  eaves and the ground of the laser, +-0.15 m: 6IseRj1mMr_ykImkQFQ2Ug from the north, Dg2_QP44uoozrraXFNQQBg from the west. What is behind the loggias and on the east side is not seen. */
const villa: Block = {
  split: true,
  frame: 'white', stacks: [{ at: [693.6, -400.2], w: .9, d: 1.5, top: 149.7, finish: 'limeDamask' }, { at: [689.9, -393], w: 1, d: .8, top: 148.2, finish: 'limeCream', glass: true }], lights: [[693, -396.6], [685.6, -393.5], [688.6, -387.2]],
  cuts: { 1: [[1.75, 2.95, 141.1, 142.8, 'casement', TWO], [5.05, 6, 141.1, 142.8, 'casement', TWO], [1.6, 2.9, 137.25, 138.95, 'casement', TWO], [7.85, 9.1, 137.25, 138.95, 'casement', TWO], [7.95, 9.15, 140.4, 143.05, 'door', door('white', { glazed: true, ...STONE })], [4.7, 6.1, 136.05, 138.8, 'door', door('timberDark', STONE)], [4.6, 6, 133.4, 135.25, 'dark', { recess: 1 }]],
    3: [[.82, 1.5, 140.42, 142.9, 'dark', { recess: .22 }], [.82, 1.5, 133.9, 139.6, 'dark', { recess: .22 }]], 4: [[.12, 7.1, 140.42, 142.9, 'dark', { recess: .9 }], [.12, 7.1, 133.9, 139.6, 'dark', { recess: .9 }], [9.2, 10.4, 141.1, 142.7, 'casement', TWO], [9.2, 10.4, 137.25, 138.95, 'casement', TWO]],
    5: [...grid([[4.5, 5.7], [9, 10.2]], [[141.1, 142.7], [137.25, 138.95]], TWO), [12.4, 13.5, 137.25, 138.95, 'casement', TWO], [13.45, 15.63, 140.4, 142.9, 'dark', { recess: .25 }]], 6: [[.2, 2.3, 140.4, 142.9, 'dark', { recess: 1.2 }]], 7: [[.2, 1.1, 141.2, 142.5, 'casement', TWO]],
    8: [[2.3, 3.4, 141.15, 142.8, 'casement', TWO], [2.15, 3.55, 137.25, 138.95, 'casement', { ...STONE, grid: [3, 1] }]], 10: [[.4, 1.4, 141.15, 142.7, 'casement', TWO], [3.05, 4, 141.15, 142.7, 'casement', TWO], [3.05, 4, 137.35, 138.95, 'casement', TWO], [.31, 1.51, 136.45, 138.95, 'door', door('timberDark', STONE)]], 0: [], 2: [], 9: [], 11: [] },
  skin: (w) => {
    const low = [3, 4, 5, 6, 10, 11].includes(w.id); rollers(w, w.id === 10 ? [.85, .4, 1] : w.id === 8 ? [1, .3] : [.9, .5, .6, 1]);
    if (![3, 4, 6].includes(w.id)) w.put('limeCream', -.05, w.l + .05, 140.05, 140.24, 0, .07); else if (w.id === 4) w.put('limeCream', 7.1, w.l + .05, 140.05, 140.24, 0, .07);
    if (low) { w.put('limeCream', -.05, w.l + .05, 142.92, 143.06, 0, .14); w.put('limeCream', -.1, w.l + .1, 143.06, 143.16, 0, .26); } else {
      w.put('azulejoWhite', 0, w.l, 143.7, 144.3, 0, .03); w.put('limeCream', -.05, w.l + .05, 144.3, 144.62, 0, .12); w.put('limeCream', -.1, w.l + .1, 144.62, 145.04, 0, .3);
      if (w.detail < 2) for (const y of [143.72, 144.23]) w.put('azulejoBlue', 0, w.l, y, y + .04, .03, .035);
      if (w.detail < 1) { const n = Math.max(1, Math.round(w.l / .95)), s = w.l / n, at = (u: number, y: number) => w.f.at(u - w.l / 2, y, .04); for (let i = 0; i < n; i++) { const c = (i + .5) * s, k = i % 2 ? 1 : -1; w.kit.material = 'azulejoBlue'; w.put('azulejoBlue', c - .05, c + .05, 143.95, 144.05, .03, .045); w.kit.material = 'azulejoBlue';
        for (let j = 0; j < 6; j++) { const q = (e: number) => at(c - s / 2 + s * e / 6, 144 + k * .15 * Math.sin(e / 6 * Math.PI * 2)); w.kit.beam(q(j), q(j + 1), .045, .01, w.f.out); } } } }
    if (w.id === 8 || w.id === 9) w.put('limeGrey', -.06, w.l + .06, 133.8, 135.57, 0, .06); if (w.id === 2) w.put('limeGrey', -.06, w.l, 132.6, 134.32, 0, .06);
    if (w.id === 4 || w.id === 3) { const far = w.id === 4 ? 7.15 : .95; w.put('limeCream', w.id === 4 ? -.1 : -.4, far, 140.18, 140.42, -.1, .12); rail(w, 'rust', w.id === 4 ? .02 : -.38, far - .08, 140.42, .06, .9); }
    if (w.id === 3) for (const [y0, y1] of [[133.9, 139.6], [140.42, 142.9]]) w.put('limeFaint', .01, .71, y0, y1, -.21, -.19);
    if (w.id === 4) { // pale rooms behind, round posts from the garden to the roof
      w.put('limeGrey', .12, 7.1, 133.75, 133.93, -.88, .05); for (const [y0, y1, finish] of [[133.9, 136, 'limeGrey'], [136, 139.6, 'limeFaint'], [140.42, 142.9, 'limeFaint']] as const) w.put(finish, .12, 7.1, y0, y1, -.89, -.87); lay(out(w, -.87), 'white', [[2.1, 3.3], [4.6, 5.8]], [[137.25, 138.95], [140.5, 142.6]]); w.put('timberDark', 3.3, 4.3, 133.95, 135.85, -.88, -.83);
      for (const u of [.3, 1.45, 5.3]) column(w, 'limeGrey', u, -.2, .15, 133.8, 139.6); for (const u of [.3, 3.6, 6.9]) column(w, 'limeGrey', u, -.2, .12, 140.42, 142.9); }
    if (w.id === 5 || w.id === 6) { const [a, b, c, back] = w.id === 6 ? [.2, 2.3, 0, 1.18] : [13.45, 15.63, w.l - .2, .24]; w.put('limeCream', w.id === 6 ? -.1 : a - .1, w.id === 6 ? 2.35 : w.l + .1, 140.18, 140.4, -.1, .1); w.put('limeGrey', c - .015, c + .215, 140.4, 142.9, -.21, .015); rail(w, 'rust', a, b, 140.4, .03, .9);
      w.put('limeFaint', a, b, 140.4, 142.9, -back - .01, -back + .01); if (w.id === 6) lay(out(w, -1.17), 'white', [[.9, 1.8]], [[140.5, 142.5]]); }
    if (w.id === 10) { // the front door: two leaves under a light, a landing, its stair goes down along the wall to the right
      if (w.detail < 2) { w.put('glass', .37, 1.45, 138.62, 138.89, -.1, -.03); for (const u of [.36, .96]) for (const [y0, y1] of [[136.6, 137.35], [137.5, 138.45]]) { w.put('dark', u + .08, u + .44, y0, y1, -.1, -.045); w.put('timberDark', u + .11, u + .41, y0 + .03, y1 - .03, -.1, -.035); } w.put('dark', .9, .92, 136.5, 138.56, -.1, -.03); }
      w.put('limeDamask', .02, 2.05, 134, 136.22, 0, 1.36); w.put('limeCream', 0, 2.15, 136.22, 136.43, 0, 1.45); rail(out(w, 1.26), 'limeCream', .04, 2.02, 136.43, .13, .68); steps(w, 'limeGrey', 4.45, 2.1, 134.95, 136.43, .02, 1.36); handrail(w, 'limeCream', 4.4, 134.95, 2.1, 136.43, 1.33, .6);
      w.put('limeCream', 0, 2.15, 139.02, 139.24, 0, 1.25); for (const u of [.02, 1.95]) { w.put('limeCream', u, u + .17, 138.85, 139.02, 0, 1.05); w.put('limeCream', u, u + .17, 138.66, 138.85, 0, .5); } hood(w, 0, 2.45, 1.45, 140.02, 139.34, 0, 1.1); }
    // the eaves of the high body where the low wings lean on it
    if (w.id === 0) for (const [p, q] of [[[689.7, -399.3], [689.2, -397.3]], [[689.2, -397.3], [685.1, -396.5]], [[687.4, -385.5], [697.35, -386.9]], [[697.35, -386.9], [694.7, -401.5]]] as const) { const s = along(w, [...p], [...q]); s.put('limeCream', 0, s.l, 144.3, 144.62, 0, .12); s.put('limeCream', 0, s.l, 144.62, 145.04, 0, .3); }
    if (w.id !== 1) return; w.put('limeGrey', 6.75, w.l + .06, 132.6, 134.32, 0, .06); for (const y of [142.2]) w.put('limeFaint', 7.99, 9.11, y - 1.55, y + .8, -.1, -.03); balcony(w, 7.55, 9.6, 140.38, .95, 'limeCream', 'rust', 1); for (const u of [7.8, 9.1]) { w.put('limeCream', u, u + .24, 139.95, 140.2, 0, .8); w.put('limeCream', u, u + .24, 139.72, 139.95, 0, .4); }
    // the porch over the passage: a round post on a pedestal at its corner, a slimmer one by the stair, which goes down to the left
    w.put('limeDamask', 3.7, 4.45, 132.6, 135.75, 0, 1.6); w.put('limeDamask', 6.15, 6.75, 132.6, 135.75, 0, 1.6); w.put('limeDamask', 4.45, 6.15, 135.3, 135.75, 0, 1.6); w.put('limeGrey', 3.55, 6.95, 135.75, 136, 0, 1.8);
    w.put('limeGrey', 6.25, 6.75, 136, 136.95, 1.3, 1.8); w.put('limeGrey', 3.62, 3.92, 136, 136.95, 1.48, 1.78); column(w, 'limeGrey', 6.5, 1.55, .12, 136.95, 138.85); column(w, 'limeGrey', 3.77, 1.63, .1, 136.95, 138.85);
    w.put('limeCream', 3.62, 6.95, 138.85, 139.12, 1.4, 1.8); for (const u of [3.62, 6.67]) w.put('limeCream', u, u + .28, 138.85, 139.12, 0, 1.4); hood(w, 3.5, 7.15, 2.15, 140.04, 139.3, .95, .95);
    rail(out(w, 1.5), 'rust', 3.92, 6.25, 136, .13, .9); if (w.detail < 2) { w.put('rust', 6.48, 6.53, 136.85, 136.9, 0, 1.3); for (let d = .1; d < 1.3; d += w.detail ? .5 : .17) w.put('rust', 6.49, 6.515, 136, 136.88, d, d + .025); }
    steps(w, 'limeGrey', 1.7, 3.55, 134.85, 136, .4, 1.7); handrail(w, 'rust', 1.75, 134.85, 3.55, 136, 1.66, .9);
    // the garden as the laser has it: a terrace along the north side, white steps and a lower lawn on the street, a level lawn on the south that falls to the wall below
    const g = (u: number, d: number) => spot(w, u, d), lawn = (ring: readonly P[], y: number | readonly number[]) => sheet(w, 'lawn', ring, y);
    lawn([g(-3.1, 2.3), g(1.95, 2.3), g(1.95, -.3), g(-3.1, -.9)], 134.82); lawn([g(-3.1, 3.3), g(1.95, 3.3), g(1.95, 2.3), g(-3.1, 2.3)], [134.52, 134.48, 134.82, 134.82]); w.put('limeGrey', 1.9, 2.05, 133, 134.86, 0, 3.25); steps(w, 'limeFaint', 3.1, 2.05, 133.9, 134.82, 1.95, 3.15);
    lawn([[680.25, -399.2], [678.25, -409.2], [679.25, -409.2], [681.25, -399.2]], [134.52, 134.6, 134.82, 134.82]); lawn([[681.25, -399.2], [679.25, -409.2], [692, -409.2], [692, -399.2]], [134.82, 134.82, 135.05, 135.05]); lawn([[679.25, -409.2], [681.6, -412.3], [692, -412.3], [692, -409.2]], [134.82, 134.82, 135.1, 135.05]);
    lawn([[680.95, -393.5], [684.7, -394.2], [685.2, -391.6], [681.5, -391.6]], 133.86); lawn([[687.8, -385.3], [701, -387.2], [701, -380], [688.4, -380.6]], 133.9); lawn([[688.4, -380.6], [701, -380], [701, -379], [688.3, -377]], 133.9); lawn([[681.5, -391.6], [683.3, -380.2], [688.4, -380.6], [687.2, -391.6]], [133.85, 133.5, 133.9, 133.9]); lawn([[683.3, -380.2], [688.4, -380.6], [688.3, -377], [684, -377]], [133.5, 133.9, 133.9, 133.3]);
    lawn([[688.3, -377], [701, -379], [701, -376], [688.3, -374.3]], [133.9, 133.9, 131.8, 131.8]); lawn([[684, -377], [688.3, -377], [688.3, -374.3], [684.2, -374.3]], [133.3, 133.9, 131.8, 132.3]); lawn([[688.3, -374.3], [701, -376], [701, -372.9], [688.3, -371.4]], 131.8); lawn([[684.2, -374.3], [688.3, -374.3], [688.3, -371.4], [686.2, -371.4]], [132.3, 131.8, 131.8, 131.8]);
    for (const [p, q, y] of [[[701, -376], [701, -387], 133.95], [[701, -372.9], [701, -376], 131.85]] as const) { const s = along(w, [...p], [...q]); s.put('limeGrey', 0, s.l, 130.6, y, -.2, 0); }
    fence(w, [678, -409.3], [680, -399.2], 133.77, 133.53, 'limeGrey', .9, 'iron', 1.75, 'limeSmoke');
    // the wall that holds the garden on the street: level bays that step down between piers, the lawn behind as high as their top
    [134.45, 134.4, 134.2, 133.9, 133.6].forEach((top, i) => { const at = (t: number): P => [680 + 3.2 * t, -399.2 + 19.2 * t], t = street(w, at(i / 5), at((i + 1) / 5), top, top), L = t.s.l; t.s.put('limeGrey', 0, L, 133.53 - 2.23 * (i + 1) / 5 - 1, top, -.25, 0); t.s.put('limeSmoke', 0, L, top, top + .08, -.3, .05); t.grille('white', .1, L - .3, .12, .72); t.s.put('limeGrey', L - .36, L, 133.53 - 2.23 * (i + 1) / 5 - 1, top + .95, -.32, .04); });
    fence(w, [681.5, -412.5], [678, -409.3], 134.2, 133.77, 'limeGrey', 1.6, undefined, 0, 'limeSmoke');
    // the wall that holds the garden, with its weep holes; its top is level, its foot goes down with the ramp (ticket 1269)
    for (const [p, q, a, b, h] of [[[683.2, -380], [683.5, -373.5], 131.3, 129.6, 2], [[683.5, -373.5], [686.4, -370.9], 129.8, 129.5, 2.4], ...[0, 1, 2, 3, 4, 5, 6].map((i) => { const at = (t: number): P => [686.4 + 25.8 * t, -370.9 - 3.2 * t], a = i / 7, b = a + 1 / 7, [g, h] = [129.5 - 2.5 * a, 129.5 - 2.5 * b]; return [at(a), at(b), g, h, 132 - (g + h) / 2] as const; })] as const) { const s = street(w, [...p], [...q], a, b); s.wall('limeWarm', 0, s.s.l, h, 'limeSmoke'); if (w.detail < 2) for (let u = 1; u < s.s.l; u += 2.2) for (const v of [.7, 1.7]) s.s.put('dark', u + v * .4, u + v * .4 + .1, s.g(u) + v, s.g(u) + v + .1, 0, .01); }
  },
};
/** White with an open corner upstairs, a garage under tiles on its side, a white gate. */
const verandah: Block = {
  split: true,
  frame: 'white', stacks: [{ at: [779.5, -469], w: 1.2, d: 1.2, top: 147.9 }], lights: [[783, -474.2, .6], [781.9, -471, .5]],
  cuts: { 7: [...grid([[2.2, 3.4], [5.6, 6.9]], [[141.65, 142.95]], GREY), ...grid([[2.2, 3.1], [6, 6.8]], [[138.9, 140]], GREY), [8.9, 10.9, 140.98, 143.1, 'dark', { recess: 1.5 }]], 0: [[1.8, 3.2, 140.98, 143.1, 'dark', { recess: 1.5 }], ...grid([[5, 6.2]], [[141.6, 142.9], [138.8, 140]], GREY)], 1: [], 2: [], 3: grid([[1.2, 2.5]], [[141.65, 142.9], [138.8, 140]], GREY), 4: [], 5: grid([[2.1, 3.4]], [[141.65, 142.9], [138.8, 140]], GREY), 6: [] },
  skin: (w) => {
    if (w.id === 7 || w.id === 0 || w.id === 6) w.put('white', -.1, w.l + .1, 143.2, 143.48, 0, .5);
    const back: Wall = { ...w, put: (f, a, b, c, d, e, g) => w.put(f, a, b, c, d, e - 1.47, g - 1.47) };
    if (w.id === 7) { glazed(back, 'timberDark', 9.2, 10.3, 140.75, 142.8, .03, 2); balusters(w, 'white', 8.9, 10.95, 140.68, -.2, .05, .9); w.put('white', 8.8, w.l + .1, 140.45, 140.66, 0, .12); } if (w.id === 0) { glazed(back, 'timberDark', 2, 3, 140.75, 142.8, .03, 2); balusters(w, 'white', 1.8, 3.2, 140.68, -.2, .05, .9); w.put('white', -.1, 3.3, 140.45, 140.66, 0, .12); }
    if (w.id === 6) { if (w.detail < 2) for (let u = 8.9; u < 12.2; u += w.detail ? .5 : .22) w.put('white', u, u + .08, 140.9, 143.1, .02, .12); w.put('limeDark', 8.9, 12.2, 140.9, 143.1, 0, .02);
      w.put('white', 5.2, w.l, 134.5, 138.1, 0, 3.4); lid(w, 'tile', 5.2, w.l + .2, 3.7, [140.9, 138.55], [140.75, 138.4]); const at = (u: number, v: number, z: number) => w.f.at(u - w.l / 2, v, z); w.kit.material = 'white'; w.kit.quad(at(5.2, 138.1, 3.4), at(w.l, 138.1, 3.4), at(w.l, 138.35, 3.4), at(5.2, 140.65, 3.4), w.f.out); w.kit.quad(at(5.2, 138.1, 0), at(5.2, 138.1, 3.4), at(5.2, 140.65, 3.4), at(5.2, 140.8, 0), at(0, 0, 0).sub(at(1, 0, 0)));
      const g = along(w, [770.2, -479.6], [770.9, -476.3]); g.put('limeFaint', .5, 2.9, 135, 137.7, 0, .05); if (w.detail < 2) for (let y = 135.5; y < 137.6; y += .5) g.put('limeGrey', .5, 2.9, y, y + .03, .05, .06); }
    if (w.id) return; const s = street(w, [766.3, -476.7], [769.2, -462.9], 135.5, 138); s.wall('white', 0, s.s.l, 1, 'limeFaint'); s.grille('ironWhite', 0, s.s.l, 1.08, 1.8, .03); gate(w, [765.8, -479.8], [766.3, -476.7], 134.92, 135.5, 'white', 'ironWhite', 1.6);
  },
};
/** Pale pink on a red plinth: two white balconies to the lane. */
const twins: Block = {
  frame: 'white', lights: [[774.5, -490], [776, -490.3]],
  cuts: { 3: [...grid([[1.2, 2.7], [4.9, 6.4]], [[139, 141.35]], { colour: 'white', glazed: true, ...WHITE }, 'door'), ...grid([[1.2, 2.7], [4.9, 6.4]], [[136.7, 138.1]], WHITE)], 0: [...grid([[1.7, 2.7], [4.6, 5.6], [7.3, 8.4]], [[140.4, 141.1]], WHITE), ...grid([[1.7, 2.7], [7.2, 8.3]], [[137.25, 138]], WHITE), [4.7, 5.6, 135.95, 138.1, 'door', door('white', WHITE)]], 1: grid([[1.6, 2.8], [5, 6.2]], [[139.9, 141.2], [136.9, 138.1]], WHITE), 2: [] },
  skin: (w) => {
    if (w.id === 2) return; rollers(w, [.3, .6, 0, 1]); coat(w, 'limeTerra', 0, w.l, w.foot - .5, 135.8, .04); w.put('white', -.1, w.l + .1, 141.65, 141.9, 0, .4);
    if (w.id === 0) { w.put('limeGrey', 4.3, 6, 134.2, 135.95, 0, 1); steps(w, 'limeGrey', 2.6, 4.3, 134.6, 135.95, .1, 1); }
    if (w.id !== 3) return; for (const [a, b] of [[-.1, 2.9], [4.5, 7.5]]) balcony(w, a, b, 138.95, .95, 'white', 'ironWhite', 1.2);
    const s = street(w, [765, -487.3], [765.7, -481.4], 133.45, 134.7); s.wall('white', 0, s.s.l, 1.1, 'limeFaint'); if (w.detail < 2) for (let u = .2, i = 0; u < s.s.l - .3; u += .3, i++) s.s.put('terracotta', u, u + .28, s.g(u) + .75 + (i % 2) * .12, s.g(u) + .85 + (i % 2) * .12, 0, .03); gate(w, [765.7, -481.4], [765.8, -479.9], 134.7, 134.92, 'white', 'ironWhite', 1.5); gate(w, [764.9, -489], [765, -487.3], 133.1, 133.45, 'white', 'ironWhite', 1.5);
  },
};
/** A low house faced with greyish pink tiles, a small tiled roof over its door. */
const tiles: Block = {
  split: true,
  frame: 'white', lights: [[772, -497.4, .3]],
  cuts: { 3: [...grid([[.9, 2.1], [5.9, 7]], [[134.75, 136.55]], STONE), [3.6, 4.8, 134.53, 136.55, 'door', door('timberDark', STONE)]], 2: [...grid([[3.7, 4.7], [6.4, 7.5], [9.9, 10.75]], [[134.6, 135.4]], GREY), [9.9, 10.6, 133.2, 133.7, 'casement']], 1: grid([[1.6, 2.7], [5.2, 6.3]], [[137, 138.2], [134.7, 136]], GREY), 0: [] },
  skin: (w) => {
    if (w.id !== 3) return; coat(w, 'limeMauve', 0, w.l, 133.3, 137.4, .03); coat(w, 'limeSmoke', 0, w.l, w.foot - .5, 133.3, .05); if (w.detail < 1) { for (let y = 133.6; y < 137.4; y += .3) coat(w, 'limeRose', 0, w.l, y, y + .02, .035); } w.put('gateGreen', -.1, w.l + .1, 137.4, 137.54, .3, .43); w.put('gateGreen', .05, .15, 132.5, 137.4, .03, .13);
    lid(w, 'tile', 3, 5.4, 1.15, [137.35, 137.35], [136.85, 136.85]); for (const u of [3.05, 5.2]) { w.kit.material = 'timberDark'; w.kit.beam(w.f.at(u + .07 - w.l / 2, 136.1, .05), w.f.at(u + .07 - w.l / 2, 136.75, .9), .1, .1, w.f.out.clone().set(0, 1, 0)); }
    w.put('limeGrey', 3.2, 5.2, 132, 134.5, 0, 1.2); steps(w, 'limeGrey', .6, 3.2, 132.5, 134.5, .15, 1.2); rail(w, 'iron', 3.2, 5.2, 134.5, 1.18, .9);
    const s = street(w, [764, -498.3], [764.9, -489.1], 131.75, 133.1); s.wall('limeGrey', 0, s.s.l, .9, 'limeSmoke');
  },
};
/** The long white pavilion: stone at the arched windows, a tower with lights of glass brick. */
const pavilion: Block = {
  split: true,
  frame: 'white',
  cuts: { 2: [[22.5, 23.5, 142.4, 143.6, 'plain', OCHRE], [24.4, 25.2, 142.35, 143.5, 'casement', OCHRE], [26, 27.1, 142.35, 143.5, 'plain', OCHRE], [19.3, 20.4, 142.35, 143.3, 'casement', { rise: .35, ...OCHRE }], ...grid([[3.2, 4.3], [6, 7.1]], [[142.3, 143.2]], { rise: .35, ...OCHRE }), ...grid([[10.6, 11.7], [14, 15.1]], [[142.3, 143.3]], OCHRE), ...grid([[30.4, 31.5]], [[142.3, 143.2]], { rise: .35, ...OCHRE })], 0: [], 1: [], 3: grid([[3.6, 4.8]], [[142.3, 143.3]], { rise: .35, ...OCHRE }) },
  skin: (w) => {
    if (w.id === 0) { w.put('white', 4.5, 12.6, 148.5, 149.3, -.2, .1); lay(w, 'white', [[6, 7.1], [9.6, 10.7]], [[145.3, 147.5]], 'limeHoney'); return; } if (w.id !== 2) return;
    for (const [a, b] of [[22.5, 23.5], [26, 27.1]]) { w.put('brickOrange', a, b, 142.38, 143.58, -.12, -.06); if (w.detail < 1) for (let y = 142.5; y < 143.5; y += .12) w.put('limeGrey', a, b, y, y + .015, -.06, -.055); }
    for (const [a, b] of [[22.5, 23.6], [26, 27.2]]) { w.put('glassFrost', a, b, 145.3, 147.6, 0, .03); if (w.detail < 2) { for (let u = a; u < b; u += .22) w.put('limeGrey', u, u + .03, 145.3, 147.6, .03, .04); for (let y = 145.3; y < 147.6; y += .23) w.put('limeGrey', a, b, y, y + .03, .03, .04); for (const u of [a - .14, b]) w.put('limeHoney', u, u + .14, 145.15, 147.75, 0, .06); for (const y of [145.15, 147.6]) w.put('limeHoney', a - .14, b + .14, y, y + .15, 0, .08); } }
    w.put('limeHoney', 21, 29.1, 144.15, 144.35, 0, .08); w.put('white', 20.9, 29.2, 148.4, 148.65, 0, .25); w.put('white', 21, 29.1, 148.65, 149.35, -.2, .05); for (const u of [21, 24.8, 28.6]) { w.put('white', u, u + .5, 148.65, 149.7, -.35, .12); w.put('limeCream', u - .05, u + .55, 149.7, 149.8, -.4, .17); } w.put('limeSmoke', 0, w.l, w.foot - .4, 141, 0, .05);
    for (const [p, q, a, b] of [[[739.2, -434.5], [755.8, -440.6], 138.5, 139.36], [[755.8, -440.6], [762.3, -446.8], 139.36, 139.48], [[762.3, -446.8], [770, -455.2], 139.48, 138.95], [[770, -455.2], [787.5, -470.6], 138.95, 139.9]] as const) { const s = street(w, [...q], [...p], b, a), n = Math.max(1, Math.round(s.s.l / 5)); s.wall('white', 0, s.s.l, .7); if (a !== 138.95) for (let i = 0; i < n; i++) { const u = s.s.l * i / n, v = s.s.l * (i + 1) / n; balusters(s.s, 'limeGrey', u, v, s.g((u + v) / 2) + .68, -.25, -.03, .6); } s.grille('limeSmoke', 0, s.s.l, a !== 138.95 ? 1.32 : .75, 2, .02); }
  },
};
const FLOORS = [131.4, 134.4, 137.4, 140.4, 143.4];
/** Balconies one over another: a white parapet under two bars, dark rooms behind it. */
const deck = (s: Wall, l: number) => { for (const y of FLOORS) { s.put('white', 0, l, y - .18, y + .7, 0, .12); for (const h of [.86, 1.05]) s.put('limeGrey', 0, l, y + h, y + h + .05, .04, .09); s.put('dark', .15, l - .15, y + .7, y + 2.6, 0, .02); const n = Math.max(1, Math.floor(l / 3)); for (let k = 0; k < n; k++) { const a = .5 + k * (l - .6) / n; glazed(s, 'limeFaint', a, a + Math.min(1.8, (l - .6) / n - .5), y + .7, y + 2.3, .04, 2); } for (const u of [0, l - .15]) s.put('white', u, u + .15, y - .18, y + 2.82, 0, .12); } };
/** Flats over a podium of rough stone: stacks of balconies with white parapets, blue shutters, blue downpipes. */
const tower: Block = {
  frame: 'limeGrey', bare: true,
  cuts: { 6: [], 9: [[9.8, 10.8, 126.95, 129, 'door', door('limeSmoke')]], 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 7: [], 8: [], 10: [], 11: [], 12: [], 13: [], 14: [] },
  skin: (w) => {
    const rough = w.id > 2 && w.id < 7; coat(w, rough ? 'rubbleGrey' : 'limeFaint', 0, w.l, w.foot - 1, 131.35, .05); if (rough && w.detail < 2) for (let y = 125.6, r = 0; y < 131.2; y += .5, r++) for (let u = (r % 2) * .5; u < w.l - .9; u += w.detail ? 3.4 : 1.7) if (!(w.id === 6 && u < 9.1 && u > .1 && y < 130.1)) w.put(r % 3 ? 'rubbleDark' : 'limeWarm', u, u + .85, y, y + .42, .05, .09);
    if (w.id === 6) { for (const a of [1, 5]) glazed(w, 'frameNavy', a, a + 3.6, 126, 129.7, .08, 4); for (const u of [.7, 4.6, 8.6]) w.put('limeWarm', u, u + .4, 125.6, 129.9, 0, .2); w.put('limeWarm', .7, 9, 129.7, 130, 0, .2); }
    w.put('limeFaint', -.05, w.l + .05, 131.35, 132.4, -.25, .05); w.put('limeGrey', -.08, w.l + .08, 132.4, 132.5, -.3, .1); if (w.id) return;
    const parts = w.house.front!.profile!.parts!, ring = parts[1].ring as readonly P[], pent = parts[2].ring as readonly P[];
    ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length], s = along(w, [...p], [...q]), l = s.l; s.put('white', -.02, l + .02, 146.25, 147.25, -.2, .02); s.put('limeGrey', -.05, l + .05, 147.25, 147.32, -.25, .05); if (l < 2.4) return;
      const open = i === 0 || l > 8 && i !== 9;
      if (open) deck(s, l);
      for (const y of FLOORS) { if (open) continue;
        const n = Math.max(1, Math.floor(l / 3.2)); for (let k = 0; k < n; k++) { const c = l * (k + .5) / n, h = Math.min(.7, l / 2 - .4), down = [.35, 1, .6, .2][(k + Math.round(y)) % 4]; glazed(s, 'limeFaint', c - h, c + h, y + .95, y + 2.3, .03, 2); if (w.detail < 2) { s.put('blueSteel', c - h, c + h, y + 2.3 - 1.35 * down, y + 2.3, .05, .08); s.put('limeGrey', c - h - .08, c + h + .08, y + .85, y + .95, 0, .1); } } }
      if (!open && l > 4) s.put('blueSteel', .12, .24, 131.5, 146.2, 0, .1); });
    // the south-east balconies hang over the pavement
    const over = along(w, [751.4, -379.75], [760.3, -381.2]), D = 2.3; over.put('white', 0, over.l, 131.1, 146.3, 0, D); over.put('white', -.05, over.l + .05, 146.3, 147.25, 0, D + .05); deck({ ...over, put: (f, a, b, c, d, e, g) => over.put(f, a, b, c, d, e + D, g + D), f: { ...over.f, at: (a, b, c) => over.f.at(a, b, c + D) } }, over.l);
    pent.forEach((p, i) => { const s = along(w, [...p], [...pent[(i + 1) % pent.length]]); s.put('limeFaint', -.03, s.l + .03, 149.3, 149.45, -.15, .04); for (let u = 1; u < s.l - 2; u += 4) glazed(s, 'limeFaint', u, u + 1.6, 146.5, 148.5, .03, 2); });
    const duct = (x: number, z: number, top: number) => along(w, [x - .5, z], [x + .5, z]).put('limeFaint', 0, 1, 149.2, top, -.5, .5); duct(735.5, -388.5, 150.5); duct(752.5, -389.5, 150.3); duct(735.5, -384, 150.5);
  },
};
const OFFICE = [[134.05, 135.87], [131.25, 133.05], [128.6, 130.3], [126, 127.5]] as const, LOWER = [[123.3, 124.9], [120.6, 122.2], [117.8, 119.5], [115.2, 116.8]] as const;
const west = [[2.4, 3.7], [5.5, 6.8], [7.5, 8.8], [12, 13.2], [13.9, 15.2]] as const, east = [[1.6, 2.9], [3.7, 5], [8.2, 9.5], [10.2, 11.5], [13.3, 14.6]] as const, valley = [[1.5, 2.8], [4.5, 5.8], [7.5, 8.8], [10.5, 11.8], [13.5, 14.8]] as const;
const NAVY = { frame: 'blueSteel', w: .07 };
/** White offices: a broad frieze of slabs, windows by columns in blue frames, balconies in the recess between the wings. */
const offices: Block = {
  frame: 'blueSteel', bare: true,
  cuts: { 20: grid(west, OFFICE, NAVY), 14: grid(east, OFFICE, NAVY), 4: grid(valley, [...OFFICE, ...LOWER], NAVY), 8: grid(valley, [...OFFICE, ...LOWER], NAVY), 16: [], 18: [], 0: [], 1: [], 2: [], 3: [], 5: [], 6: grid([[2, 3.3], [5.3, 6.6]], [...OFFICE, ...LOWER], NAVY), 7: [], 9: [], 10: [], 11: [], 12: [], 13: [], 15: [], 17: [], 19: [], 21: [] },
  skin: (w) => {
    w.put('limeFaint', -.05, w.l + .05, 136.3, 138, 0, .25); if (w.detail < 2) { for (let u = 1.2; u < w.l; u += 1.2) w.put('limeGrey', u, u + .03, 136.3, 138, .25, .26); w.put('limeGrey', 0, w.l, 137.13, 137.16, .25, .26); }
    if (w.id === 20 || w.id === 14) for (const [a, b] of w.id === 20 ? west : east) for (const [y0, y1] of [[133.05, 134.05], [130.3, 131.25], [127.5, 128.6]]) w.put('limeGrey', a, b, y0 + .07, y1 - .07, 0, .04);
    if (w.id !== 18) return; const s = along(w, [716.7, -352.2], [709, -351.2]); for (const y of [133, 130.4]) { s.put('white', 0, s.l, y - .22, y, -1.9, 0); rail(s, 'blueSteel', 0, s.l, y, -.05, 1.05); }
    lay(w, 'blueSteel', [[.5, 1.8], [2.3, 3.6]], [[133.15, 135.3], [130.55, 132.6]]); w.put('white', .4, 3.7, 127.5, 130.05, 0, .7); glazed(w, 'blueSteel', .6, 3.5, 127.9, 129.8, .74, 4); const t = along(w, [717.1, -348.6], [713.9, -348.2]); lay(t, 'blueSteel', [[.8, 2.3]], [[133.15, 135.3], [130.55, 132.6], [127.8, 129.8]]);
  },
};
/** Garages in two steps: a pair of black leaves in each. */
const garages: Block = { bare: true, split: true, cuts: { 2: [[.6, 3.4, 129.9, 132.4, 'door', door('dark')], [3.9, 6.5, 129.9, 132.4, 'door', door('dark')], [7.7, 9.3, 129.5, 132.1, 'door', door('dark')], [9.6, 10.8, 129.5, 132.1, 'door', door('dark')]], 0: [], 1: [], 3: [] },
  skin: (w) => { const at = w.id === 2 ? 7.2 : 4.6, hi = w.id === 1, lo = w.id === 3; if (!lo) w.put('white', hi ? 0 : w.id === 2 ? 0 : at, hi ? w.l : w.id === 2 ? at : w.l, 134.1, 134.35, -.2, .03); if (!hi) w.put('white', lo ? 0 : w.id === 2 ? at : 0, lo ? w.l : w.id === 2 ? w.l : at, 133.4, 133.65, -.2, .03); } };
/** Sheds and small houses nobody sees from a street: what the orthophoto and the laser give, without openings. */
const shed: Block = { cuts: {}, skin: () => {} };
const flat: Block = { cuts: {}, bare: true, skin: () => {} };
const ivy: Block = { cuts: { 0: [[3.2, 4.2, 129.6, 131.7, 'door', door('timberWorn')], [5.6, 6.6, 130.4, 131.6, 'casement']] }, skin: (w) => { if (w.id === 3 || w.id === 2) for (let u = 0, i = 0; u < w.l - .2; u += 1.3, i++) w.put('hedge', u, Math.min(w.l, u + 1.3), w.foot - .3, 132 + (i * 5 % 4) * .5, 0, .18 + (i % 3) * .08); } };
/** A roof of sheets on posts: no walls under it. */
export const BLOCKS622: Record<number, Block> = { 1273775051: terracotta, 1922167986: ochre, 110885863: maroon, 2084052812: mosaic, 1495115535: grey, 503935822: crimson, 377370716: panels, 926270653: pink, 458246479: villa, 968108918: verandah, 1772802511: twins, 1563551420: tiles, 580632819: pavilion, 1150880328: tower, 1439891916: offices,
  1520189092: garages, 1896174203: shed, 1151734026: shed, 1814691284: shed, 269590845: shed, 600960598: flat, 91670853: ivy, 1159172003: shed, 303518761: shed, 1028160464: flat, 551265338: flat, 1220354363: flat };
export const { relief: coelho622Relief, front: coelho622Front } = faces(BLOCKS622);
