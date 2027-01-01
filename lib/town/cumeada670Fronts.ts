import type { P } from './city.ts';
import { along, coat, faces, glazed, pave, rail, sheet, type Block, type Cut, type Wall } from './santana605Fronts.ts';
import { arc, band, curve, level, raised, type Line } from './evenBand.ts';
import { street } from './sousa608Fronts.ts';

// Rua da Cumeada, Bairro Silva Rosas 7-15 and the brick house on Rua Correia Teles, 2026 (ticket 670): openings and relief of the volumes in scripts/town/cumeada670.mjs.
// Street View of June 2020, January 2022 and 2023, September 2026 from nine places, +-0.3 m along the street. Dossier: dossiers/today/rua-da-cumeada/670
type Span = readonly [number, number];
const grid = (cols: readonly Span[], rows: readonly Span[], more?: Cut[5], pane: Cut[4] = 'casement'): Cut[] => cols.flatMap(([a, b]) => rows.map(([y0, y1]): Cut => [a, b, y0, y1, pane, more]));
const at = (w: Wall, u: number, y: number, d: number) => w.f.at(u - w.l / 2, y, d);
/** The wall as lib/town/evenBand.ts asks for it. */
const plane = (w: Wall) => ({ point: (u: number, d = 0): P => { const p = at(w, u, 0, d); return [p.x, p.z]; }, level: (y: number) => y, n: [w.f.out.x, w.f.out.z] as P });
/** An even strip between two lines on a wall. */
const strip = (w: Wall, finish: string, low: Line, high: Line, d0: number, d1: number) => { w.kit.material = finish; band(w.kit, plane(w), low, high, d0, d1); };
/** A wall that stands `d` metres before this one, from u to v. */
const before = (w: Wall, a: number, b: number, d0: number, d1 = d0) => { const p = at(w, a, 0, d0), q = at(w, b, 0, d1); return along(w, [p.x, p.z], [q.x, q.z]); };
/** Roller blinds let down by these shares, one opening after another. */
const rollers = (w: Wall, finish: string, shares: readonly number[], from = 0) => { if (w.detail > 1) return; w.cuts.forEach(([a, b, y0, y1, pane], i) => { const s = shares[i % shares.length]; if (s && pane === 'casement' && y0 > from) w.put(finish, a, b, y1 - (y1 - y0) * s, y1, -.08, -.03); }); };
/** Iron bars before a window. */
const grate = (w: Wall, finish: string, a: number, b: number, y0: number, y1: number, d = .05) => { if (w.detail > 1) return; for (const y of [y0 + .08, y1 - .1]) w.put(finish, a, b, y, y + .03, d, d + .03); for (let u = a + .05; u < b; u += w.detail ? .4 : .14) w.put(finish, u, u + .025, y0, y1, d, d + .03); };
/** A door of a garage in level boards, a hand deep in its opening. */
const shutter = (w: Wall, finish: string, line: string, a: number, b: number, y0: number, y1: number, d: number, step = .5) => { w.put(finish, a, b, y0, y1, d - .04, d); if (!w.detail) for (let y = y0 + step; y < y1 - .1; y += step) w.put(line, a, b, y, y + .02, d, d + .006); };

// ---- nº 388: the block of flats
const WINDOW = { frame: 'limeGrey', w: .05 }, GLAZED = 'pitch', HIGH: readonly Span[] = [[131, 132.3], [133.4, 134.9], [135.8, 137.45]];
const COLUMNS: readonly Span[] = [[5.25, 6.6], [8, 9.35], [10.75, 12.05], [18.4, 19.75], [21.5, 22.9], [24.25, 25.65]];
/** A bay of green metal and glass, three storeys on a slab, its head pointed; the lowest storey is an open balcony with a grid in it. */
const bay = (w: Wall, c: number) => { const h = 1.65, D = 1.1, y0 = 132.6, y1 = 139.55, top = 140.75, a = c - h, b = c + h, p = (u: number, y: number, d: number) => at(w, u, y, d), k = w.kit, right = p(1, 0, 0).sub(p(0, 0, 0)).normalize();
  w.put(GLAZED, a, b, y0, y0 + .75, 0, D); const face = before(w, a, b, D), e = before(w, b, b, D, 0), o = before(w, a, a, 0, D);
  for (const [s, n] of [[face, 3], [e, 1], [o, 1]] as const) for (const [v0, v1, open] of [[133.35, 134.95, true], [135.25, 137, false], [137.3, 139.45, false]] as const) { s.put('glass', 0, s.l, v0, v1, -.1, -.04); s.put(GLAZED, 0, s.l, v1, v1 + .3, -.1, .02); if (s.detail > 1) continue; for (let i = 0; i <= n * (open ? 2 : 1); i++) { const u = (s.l - .07) * i / (n * (open ? 2 : 1)); s.put(GLAZED, u, u + .07, v0, v1, -.06, .02); } s.put(GLAZED, 0, s.l, v0 + .75, v0 + .81, -.06, .02); }
  k.material = GLAZED; k.quad(p(a, y1, D), p(b, y1, D), p(c + .55, top, D), p(c - .55, top, D), w.f.out); k.material = 'glass'; k.quad(p(c - .9, y1 + .05, D + .015), p(c + .9, y1 + .05, D + .015), p(c + .4, top - .15, D + .015), p(c - .4, top - .15, D + .015), w.f.out);
  k.material = GLAZED; for (const [u, v, s] of [[a, c - .55, -1], [b, c + .55, 1]] as const) k.quad(p(u, y1, D), p(v, top, D), p(v, top, -2.6), p(u, y1, -2.6), right.clone().multiplyScalar(s).setY(1)); k.quad(p(c - .55, top, D), p(c + .55, top, D), p(c + .55, top, -2.6), p(c - .55, top, -2.6), w.f.out.clone().set(0, 1, 0)); };
const flats: Block = {
  frame: 'limeDark', split: true, bare: true,
  stacks: [{ at: [971.3, 92.3], w: .8, d: 3.6, top: 143.2, finish: 'limeTan' }, { at: [985.4, 63.9], w: .8, d: 2.2, top: 143.2, finish: 'limeTan' }, { at: [977.3, 80.2], w: .9, d: .7, top: 142.9, finish: 'limeTan' }],
  cuts: {
    0: [...grid(COLUMNS, HIGH, WINDOW), ...grid([[2.45, 3.75], [28.55, 29.85]], [HIGH[0]], WINDOW), ...grid([[2.7, 4.05], [5.25, 6.6], [7.95, 9.4], [10.8, 12.15], [18.4, 19.75], [21.5, 22.9], [24.25, 25.65], [28.4, 29.8]], [[128.35, 129.95]], WINDOW)],
    // the sides to the gardens are not seen from a street: an even row on every storey
    1: grid([[4, 5.2], [11.6, 12.8]], [[128.6, 130], ...HIGH], WINDOW), 3: grid([[4, 5.2], [11.6, 12.8]], [[128.6, 130], ...HIGH], WINDOW), 2: grid([[2.4, 4], [6.2, 7.6], [11.4, 12.8], [18.6, 20], [24.6, 26], [28.8, 30.4]], [[123.3, 124.7], [125.9, 127.4], [128.6, 130.1], ...HIGH], WINDOW) },
  skin: (w) => {
    w.put('concrete', -.1, w.l + .1, 138.55, 138.95, 0, .28); w.put('concrete', -.1, w.l + .1, 138.95, 139.35, 0, .62); rollers(w, 'white', [.97, .6, .97, .35, .97, .97, .97, .9, .97, .2, .97], 127);
    if (w.id === 2) { // floors of the two terraces in the roof
      for (const [a, b, c, d] of [[1.35, 4.65, 12.15, 14.65], [26.75, 30.05, 11.55, 14.05]] as const) { const q = (u: number, v: number): P => [982.5 + .451 * u - .893 * v, 98.3 - .893 * u - .451 * v]; sheet(w, 'paving', [q(a, c), q(b, c), q(b, d), q(a, d)], 139.53); } return; }
    if (w.id) return; w.put('concrete', 0, w.l, 127, 128.15, 0, .05); for (const [a, b, y0, y1] of w.cuts) if (y0 > 128 && y1 < 130.1) grate(w, 'ironGreen', a - .12, b + .12, y0 - .05, y1 + .2, .12);
    if (w.detail < 2) for (const u of [.3, 12.7, 17]) w.put('ironWhite', u, u + .11, 128, 138.6, .03, .14); bay(w, 3); bay(w, 29.3);
    // the door under a concrete slab: a pier with three slots, glass beside it; the gable over them
    w.put('concrete', 12.95, 17.9, 131.9, 132.85, 0, 1.55); w.put('concrete', 12.75, 18.1, 132.6, 132.95, 0, 1.7); w.put('concrete', 13.1, 14.4, 127.6, 131.9, 0, 1.2); if (w.detail < 2) for (const u of [13.35, 13.67, 13.99]) w.put('dark', u, u + .16, 128.5, 131.7, 1.2, 1.21); w.put('concrete', 16.7, 17, 127.6, 131.9, 0, 1.2); glazed(w, 'limeDark', 14.4, 16.7, 128.1, 131.9, .1, 3); w.put('concrete', 14.4, 16.7, 127.5, 128.1, 0, 1.3);
    for (const [a, b] of [[13.15, 13.5], [15.35, 16.35]] as const) w.put('glass', a, b, 132.95, 138.5, 0, .025); if (w.detail < 2) { for (const u of [13.13, 13.47, 15.33, 15.66, 15.99, 16.32]) w.put('limeDark', u, u + .05, 132.95, 138.5, .0, .05); for (const y of [134.3, 135.7, 137.1]) for (const [a, b] of [[13.15, 13.5], [15.35, 16.35]] as const) w.put('limeDark', a, b, y, y + .05, 0, .05); }
    { const k = w.kit, p = (u: number, y: number, d: number) => at(w, u, y, d), c = 14.55, h = 1.9; for (const s of [-1, 1]) { k.material = 'concrete'; k.beam(p(c, 142.55, .2), p(c + s * h, 141.1, .2), .35, .6, w.f.out, [true, true]); } }
    // a low wall along the pavement before the ground floor
    for (const [a, b] of [[-.4, 12.8], [18.2, w.l]] as const) { w.put('limeSmoke', a, b, 127, 128.1, 1.3, 1.5); w.put('concrete', a, b, 128.1, 128.2, 1.25, 1.55); }
  },
};

// ---- nº 995: brick and raw concrete on the corner of Rua Correia Teles
const RAW = 'concrete', LOUVRE = 'timberWorn', RED = 'brickOrange', TIMBER = 'timberHoney', WHITE = 'ironWhite', DARK = { frame: RAW, w: .04 };
/** A rail of white bars that belly out halfway up. */
const bellied = (w: Wall, a: number, b: number, y: number, d: number) => { w.put(WHITE, a, b, y + .92, y + .98, d - .05, d + .01); if (w.detail > 1) return; w.put(WHITE, a, b, y + .1, y + .13, d - .03, d); w.kit.material = WHITE;
  for (let u = a + .04; u < b; u += w.detail ? .6 : .24) { const p = ([[y + .05, d - .02], [y + .32, d + .1], [y + .58, d - .03], [y + .93, d - .03]] as const).map(([v, z]) => at(w, u, v, z)); if (w.detail) { w.kit.beam(p[0], p[3], .03, .03, w.f.out); continue; } for (let i = 1; i < 4; i++) w.kit.beam(p[i - 1], p[i], .03, .03, w.f.out); } };
/** A window between two shutters of slats, three metres in all. */
const paired = (c: number): Cut[] => [[c - .58, c + .58, 117.2, 118.8, 'casement', DARK]];
const leaves = (w: Wall, c: number) => { for (const s of [-1, 1]) { const a = Math.min(c + s * .6, c + s * 1.55), b = a + .95; w.put(LOUVRE, a, b, 117.15, 118.82, 0, .05); if (!w.detail) for (let y = 117.25; y < 118.8; y += .12) w.put('dark', a + .04, b - .04, y, y + .02, .05, .055); } };
/** A stretch of wall in squared rubble under a slab. */
const rubble = (s: Wall, a: number, b: number, y0: number, y1: number, finish = 'rubbleWarm') => { s.put(finish, a, b, y0, y1, -.3, 0); s.put('limeGrey', a, b, y1, y1 + .07, -.34, .04); };
const brick: Block = {
  frame: 'timberDark', split: true, bare: true, stacks: [{ at: [901, 88.2], w: 1, d: .9, top: 123.5, finish: RED }],
  cuts: { 0: [[.8, 4.7, 117.14, 118.72, 'loggia'], [5.25, 5.75, 117.2, 118.8, 'casement', DARK], [7.3, 7.85, 117.2, 118.8, 'casement', DARK], ...paired(10.3), ...paired(14.5)], 1: [], 2: [[.75, 4.3, 117.3, 118.8, 'casement', { ...DARK, grid: [7, 1] }], ...paired(7.1), ...paired(11.5), ...paired(15.9)], 3: [], 4: [] },
  skin: (w) => {
    const fascia = (s: Wall, a: number, b: number) => { for (const [y0, y1, d] of [[116.35, 116.8, .28], [116.8, 117.14, .1], [118.83, 119.4, .1], [119.4, 119.97, .28]] as const) s.put(RAW, a, b, y0, y1, -.02, d); };
    if (w.id < 3 || w.id === 4) fascia(w, w.id ? 0 : -.1, w.id === 2 ? 20.05 : w.id === 4 ? w.l : w.l + .1);
    if (w.id === 0) { leaves(w, 10.3); leaves(w, 14.5); bellied(w, .85, 4.65, 117.14, -.06); bellied(w, 16.95, w.l, 117.14, .05); if (w.detail < 2) w.put(LOUVRE, 3.1, 4.6, 117.2, 118.7, -1.12, -1.08); }
    if (w.id === 1) { bellied(w, 0, 5.9, 117.14, .05);
      // what is seen from below of the roof over the loggias and of the floor under them
      const O: P[] = [[911.3, 94.6], [917.7, 75.9], [911.3, 73.7], [893.3, 82.5], [891.1, 87.2]], down = w.f.out.clone().set(0, -1, 0), q = (i: number, y: number) => down.clone().set(O[i][0], y, O[i][1]); w.kit.material = RAW; for (const y of [118.84, 116.36]) for (let i = 1; i < 4; i++) w.kit.tri(q(0, y), q(i, y), q(i + 1, y), down);
      // the attic in its two bands of brick and concrete, and the glass roof behind it
      for (const [p, q] of [[[907.9, 89], [911.5, 78.4]], [[911.5, 78.4], [898.1, 85.2]], [[898.1, 85.2], [902.2, 87]]] as [P, P][]) { const s = along(w, p, q); s.put(RAW, -.1, s.l + .1, 122.45, 123.02, -.02, .22); s.put(RAW, 0, s.l, 121.6, 121.8, -.02, .06); }
      sheet(w, 'glassRoof', [[904, 91.9], [905.1, 88.4], [901.1, 87], [899.9, 90.5]], 122.4); }
    if (w.id === 2) { for (const c of [7.1, 11.5, 15.9]) leaves(w, c); deck(w); }
    if (w.id === 3) { w.put(RAW, 0, w.l, 107, 114.95, -.02, .12); const s = along(w, [893.3, 82.5], [891.1, 87.2]); fascia(s, -.1, s.l + .1); bellied(s, .8, 4.4, 117.14, -.06); }
  },
};
/** All that lies under the upper storey: the living rooms, the deck over the pavement, the shops, both gardens and their walls. */
const deck = (w: Wall) => { const G = 113.98;
  // the avenue: brick behind a court, one barred window, a door in a recess, three garages
  const e = along(w, [910.16, 94.21], [916.05, 76.99]), y = 116.3; glazed(e, 'timberDark', 1.4, 3.8, 114.95, 116.2, .03, 4); grate(e, 'iron', 1.35, 3.85, 114.9, 116.25, .1); e.put(RAW, .8, 5.1, 113.5, 114.75, .9, 1.15); e.put('dark', 5.25, 7.15, G, y, 0, .02); e.put('doorRed', 6.25, 7.12, G + .05, 116.1, .02, .07); if (!e.detail) for (const v0 of [114.2, 114.85, 115.5]) for (const u of [6.35, 6.74]) e.put('door', u, u + .28, v0, v0 + .45, .07, .085); e.put(RAW, 5.2, 7.2, 113.4, 114.02, 0, .6); e.put('hedge', 5.3, 6.1, G, 115, .1, .5);
  for (const [a, b] of [[9.25, 11.55], [11.8, 14], [14.3, 16.5]] as const) shutter(e, LOUVRE, 'dark', a, b, G, 116.12, .05, .18); if (!e.detail) for (const [a, b] of [[7.9, 8.6]] as const) { e.put('brickRed', a, b, 115, 115.75, 0, .012); }
  // the rooms to Rua Correia Teles open on the deck
  const n = along(w, [911.92, 75.13], [894.2, 83.78]); for (const [a, b] of [[4.6, 6.6], [9.2, 11.2], [13.6, 15.6]] as const) { n.put(LOUVRE, a, b, 114.02, 116.05, 0, .05); n.put(RAW, a - .15, b + .15, 116.05, 116.25, 0, .1); if (!n.detail) for (let u = a + .1; u < b; u += .14) n.put('dark', u, u + .02, 114.1, 116, .05, .055); }
  // the deck: a concrete edge, the rail on it, boards under it
  w.put(RAW, 3.4, w.l, 113.2, 114, -.02, .1); bellied(w, 3.55, w.l - .1, 114, .02); for (let u = 3.55; u < w.l - .2; u += 2.5) { const b = Math.min(u + 2.5, w.l - .1); w.kit.material = 'timberDark'; w.kit.quad(at(w, u, 113.22, 0), at(w, b, 113.22, 0), at(w, b, 113.22, -3), at(w, u, 113.22, -3), w.f.out.clone().set(0, -1, 0)); }
  if (w.detail < 2) for (const h of [0, .5, 1, 1.5]) w.put('iron', 3.5, 3.56, 114 + h, 114.05 + h, -1.15, 0); if (w.detail < 2) for (let d = -1.15; d < 0; d += .16) w.put('iron', 3.5, 3.54, 114, 115.7, d, d + .03);
  // shops between posts of timber; the pavement falls two metres and a half along them
  const s = before(w, 3.5, w.l - .9, -2.62), g = (u: number) => 111 - 2.55 * u / s.l, pane = (a: number, b: number, k: number) => { const q = Math.ceil((b - a) / 1.25), sill = g(a) + k; s.put('glass', a, b, sill, 112.55, 0, .03); s.put('dark', a, b, g(b) - .6, sill, 0, .06); if (s.detail < 2) for (let i = 0; i <= q; i++) { const u = a + (b - a - .1) * i / q; s.put(TIMBER, u, u + .1, sill, 112.55, .03, .1); } s.put(TIMBER, a, b, sill, sill + .07, .03, .1); };
  s.put(TIMBER, 0, s.l, 112.55, 113.22, 0, .12); for (const [a, b] of [[.9, 5.6], [6.8, 11.6], [12.1, 16.6]] as const) pane(a, b, .35); for (const [a, b] of [[0, .9], [5.6, 6.8], [11.6, 12.1]] as const) s.put(TIMBER, a, b, g(b) - .6, 112.55, 0, .08); s.put('glass', 16.7, 18.6, g(18.6) + .1, 112.55, 0, .03); if (s.detail < 2) for (const u of [16.6, 17.6, 18.5]) s.put(TIMBER, u, u + .1, g(18.6), 112.55, .03, .1); s.put(TIMBER, 16.7, 18.6, 111, 111.1, .03, .1); s.put(TIMBER, 18.6, s.l, 107.6, 112.55, 0, .08);
  // round posts of dark metal on blocks of stone
  for (const u of [6.6, 11.6, 16.6, 21.4]) { const f = g(u - 3.5), m = w.detail > 1 ? 5 : w.detail ? 7 : 12, r = .2, d = -1; w.put('limeDark', u - .33, u + .33, f - .6, f + .55, d - .33, d + .33); w.kit.material = 'bronze'; const q = (i: number, h: number) => at(w, u + Math.cos(2 * Math.PI * i / m) * r, h, d + Math.sin(2 * Math.PI * i / m) * r); for (let i = 0; i < m; i++) w.kit.quad(q(i, f + .5), q(i + 1, f + .5), q(i + 1, 113.25), q(i, 113.25), q(i + .5, 0).sub(at(w, u, 0, d))); }
  { const a = before(w, 3.52, 3.52, -2.9, 0); a.put('rubbleWarm', 0, a.l, 109.5, 113.2, 0, .12); const b = before(w, w.l - .15, w.l - .15, 0, -2.6); b.put('plasterDark', 0, b.l, 107, 113.2, 0, .06); } // the two ends of the covered way
  // the corner garden, a storey over the street at its low end
  const H: P[] = [[908.15, 75.24], [913, 72.35], [920.2, 70.9], [921.4, 75.2], [919.9, 77.9]]; for (const [i, a, k] of [[0, 109.5, 115.15], [1, 110.8, 114.1], [2, 111.5, 114.1], [3, 112, 114.6]] as const) { const t = along(w, H[i + 1], H[i]); rubble(t, 0, t.l, a, k); if (i === 1 || i === 2) bellied(t, .1, t.l - .1, 114.17, -.1); }
  { const t = along(w, H[0], [H[0][0] + 1.32, H[0][1] + 2.7]); t.put('rubbleWarm', 0, t.l, 109.5, 114, -.05, .1); }
  for (const r of [[[908.3, 75.3], [913, 72.5], [917.5, 76.1], [911.9, 75.2]], [[913, 72.5], [920, 71.1], [921.1, 75.2], [917.5, 76.1]]] as [P, P, P, P][]) sheet(w, 'lawn', r, 113.95);
  // the court of the avenue behind a wall of grey rubble, a wicket and a long gate of iron
  const c = along(w, [913.7, 95.7], [919.9, 77.9]); sheet(w, 'paving', [[910.3, 94.4], [913.5, 95.6], [919.7, 77.9], [916.2, 76.9]], 113.95); c.put('limeGrey', 0, c.l, 112.4, 113.95, -.25, -.03);
  for (const [a, b] of [[0, 4.6], [6, 9.4], [17, c.l]] as const) rubble(c, a, b, 113, 114.85, 'rubbleDark'); for (const [a, b] of [[4.65, 5.95], [9.45, 16.95]] as const) { c.put('iron', a, b, 114.85, 114.92, -.18, -.12); c.put('iron', a, b, 113.98, 114.08, -.18, -.12); if (c.detail < 2) for (let u = a; u < b; u += c.detail ? .5 : .17) c.put('iron', u, u + .03, 114, 114.9, -.165, -.135); } };

// ---- nº 1707: one storey in two halves, rose and white
const STONE = { frame: 'limeCream', w: .22 }, GREEN = 'doorGreen', SPLIT = 8.75;
const low: Block = {
  frame: 'white', split: true, rest: true, stacks: [{ at: [905.9, 21], w: 1.2, d: 1.2, top: 114 }, { at: [902.5, 24.6], w: .5, d: .5, top: 113.2 }],
  cuts: { 0: [[1.5, 2.45, 107.97, 109.47, 'casement', STONE], [5.75, 6.65, 107.97, 109.47, 'casement', STONE], [3.6, 4.55, 106.75, 109.5, 'door', { ...STONE, colour: 'white', transom: true }], [10.2, 11, 107.97, 109.43, 'casement', STONE], [14, 14.8, 107.97, 109.43, 'casement', STONE], [12.15, 12.95, 106.7, 109.43, 'door', { ...STONE, colour: 'white', transom: true }]] as Cut[] },
  skin: (w) => {
    if (w.id) return; coat(w, 'limeRosa', 0, SPLIT, w.foot, 109.75, .02); coat(w, 'limeTan', 0, SPLIT, w.foot, 107.15, .05); coat(w, 'limeSmoke', SPLIT, w.l, w.foot, 107.2, .04);
    w.put('white', -.02, w.l, 109.72, 109.86, 0, .16); w.put('white', -.02, w.l, 109.86, 110.08, 0, .34); if (w.detail < 2) for (const u of [.12, SPLIT, w.l - .2]) w.put('ironWhite', u, u + .1, 106.2, 109.8, .02, .12);
    for (const [a, b] of [[1.5, 2.45], [5.75, 6.65], [10.2, 11], [14, 14.8]] as const) { w.put('dark', a, b, 106.45, 107, .03, .055); grate(w, 'iron', a, b, 106.42, 107.02, .055); }
    if (w.detail < 2) for (const [a, b, y0, y1] of w.cuts) if (y0 > 107.5 && a < SPLIT) { for (const u of [a, b - .05]) w.put(GREEN, u, u + .05, y0, y1, -.08, .0); for (const y of [y0, y1 - .05, y0 + 1]) w.put(GREEN, a, b, y, y + .05, -.08, .0); } else if (y0 > 107.5) w.put('white', a, b, a < 12 ? y0 + .03 : y0 + .55, y1, -.07, -.02); if (w.detail < 2) for (const y of [109.5]) for (const u of [3.6, 4.5]) w.put(GREEN, u, u + .05, 106.75, y, -.02, .03);
  },
};
// ---- nº 3405: the balcony from wall to wall under a big eave
const wide: Block = {
  frame: 'white', split: true, rest: true, stacks: [{ at: [911.3, 9.4], w: .6, d: .6, top: 116.4 }],
  cuts: { 0: [[2.1, 3.5, 109.35, 111.15, 'door', { colour: 'white', raisedEntry: true }], [5.55, 7.1, 109.35, 111.25, 'door', { colour: 'white', raisedEntry: true }], [1.4, 3.2, 106.1, 108.4, 'door', { colour: 'white' }], [3.9, 4.85, 106.15, 108.45, 'door', { colour: 'doorRed' }], [5.55, 7.3, 107.15, 108.42, 'casement', { frame: 'limeMint', w: .05 }]], 1: [], 5: [] },
  skin: (w) => {
    if (w.id) return; coat(w, 'limeMint', 0, w.l, w.foot, 112.5, .02); coat(w, 'limeSand', 0, w.l, w.foot, 106.95, .05); for (const [a, b, y0, y1] of w.cuts) if (b - a > 1.3) { const k = y0 > 107; w.put('white', a, b, k ? y0 + .05 : y0, y1, -.07, -.02); if (!w.detail) for (let y = y0 + .15; y < y1; y += .15) w.put('limeGrey', a, b, y, y + .015, -.02, -.016); }
    const D = 1.05; w.put('white', 0, w.l - .35, 108.75, 109.3, 0, D); rail(w, GREEN, .05, w.l - .4, 109.3, D - .05, 1.05, .15); w.put('white', -.15, w.l + .05, 112.02, 112.3, 0, 1.15); w.put('white', -.15, w.l + .05, 112.3, 112.42, 0, 1.25); w.put(GREEN, -.18, w.l + .06, 112.33, 112.45, 1.25, 1.37); w.put('white', -.1, w.l, 114.1, 114.35, -.7, -.35); w.put(GREEN, -.1, w.l, 114.3, 114.42, -.35, -.24);
    { const k = w.kit, p = (u: number, y: number, d: number) => at(w, u, y, d), up = w.f.out.clone().set(0, 1, 0); k.material = 'tile'; k.quad(p(-.15, 112.45, 1.25), p(w.l + .05, 112.45, 1.25), p(w.l + .05, 112.86, 0), p(-.15, 112.86, 0), up); } if (w.detail < 2) w.put(GREEN, .05, .16, 106, 112.1, .03, .14);
  },
};
// ---- nº 3546: the curved gable, a round window under it
const C = 3.8, SWELL: readonly Span[] = [[C - 1.35, 114.2], [C - 1, 114.28], [C - .72, 114.62], [C - .4, 114.95], [C, 115.08], [C + .4, 114.95], [C + .72, 114.62], [C + 1, 114.28], [C + 1.35, 114.2]];
/** A smooth line through knots that never swings over them. */
const smooth = (knots: readonly Span[], n: number) => { const end = knots.length - 1, m = (j: number) => j < 1 || j >= end || (knots[j][1] - knots[j - 1][1]) * (knots[j + 1][1] - knots[j][1]) <= 0 ? 0 : (knots[j + 1][1] - knots[j - 1][1]) / (knots[j + 1][0] - knots[j - 1][0]);
  return curve(knots[0][0], knots[end][0], n, (u) => { let i = 1; while (i < end && knots[i][0] < u) i++; const [a, v] = knots[i - 1], [b, z] = knots[i], h = b - a, k = Math.min(1, Math.max(0, (u - a) / h)); return v * (1 + 2 * k) * (1 - k) ** 2 + z * k * k * (3 - 2 * k) + h * m(i - 1) * k * (1 - k) ** 2 - h * m(i) * k * k * (1 - k); }); };
const curved: Block = {
  frame: 'white', split: true, rest: true, stacks: [{ at: [899, 27.4], w: .6, d: 1.5, top: 116.6 }],
  cuts: { 0: [...grid([[.95, 1.85], [5.6, 6.5]], [[110.35, 112.05]], { ...STONE, w: .17, colour: 'white', glazed: true, raisedEntry: true }, 'door'), ...grid([[.95, 1.9], [5.55, 6.5]], [[107.98, 109.5]], STONE), [3.3, 4.25, 106.65, 109.5, 'door', { ...STONE, w: .17, colour: GREEN }]], 7: [] },
  skin: (w) => {
    if (w.id) return; coat(w, 'limeSmoke', 0, w.l, w.foot, 107.3, .04);
    // the moulding goes over the gable in one line with the eaves
    const n = w.detail > 1 ? 10 : w.detail ? 20 : 44, line = smooth(SWELL, n); for (const [a, b] of [[-.05, C - 1.35], [C + 1.35, w.l + .05]] as const) { w.put('white', a, b, 113.72, 113.95, 0, .18); w.put('white', a, b, 113.95, 114.2, 0, .38); w.put(GREEN, a, b, 114.1, 114.24, .38, .5); }
    strip(w, 'white', level(line, 113.7), raised(line, .02), -.25, 0); strip(w, 'white', raised(line, -.48), raised(line, -.25), 0, .18); strip(w, 'white', raised(line, -.25), line, -.25, .38); strip(w, 'tile', line, raised(line, .1), -.9, .46); strip(w, 'white', level(line, 114), raised(line, .02), -.9, -.75);
    // the round window in a ring of stone
    { const y = 111.63, k = w.kit, m = w.detail > 1 ? 8 : w.detail ? 14 : 28, p = (i: number, r: number, d: number) => at(w, C + Math.cos(2 * Math.PI * i / m) * r, y + Math.sin(2 * Math.PI * i / m) * r, d); k.material = 'glass'; for (let i = 0; i < m; i++) k.tri(p(i, .42, .02), p(i + 1, .42, .02), at(w, C, y, .02), w.f.out); for (const up of [1, -1]) strip(w, 'limeCream', arc(C, y, up > 0 ? .42 : .6, Math.PI, 0, m / 2, up), arc(C, y, up > 0 ? .6 : .42, Math.PI, 0, m / 2, up), 0, .07); }
    for (const c of [1.4, 6.05]) { w.put('limeCream', c - .72, c + .72, 110.12, 110.3, 0, .48); w.put('limeCream', c - .6, c + .6, 110.0, 110.12, 0, .36); rail(w, 'ironGreen', c - .68, c + .68, 110.3, .44, .95, .13); }
    if (w.detail < 2) { for (const u of [.1, w.l - .22]) w.put(GREEN, u, u + .12, 106.2, 113.9, .03, .15); for (let i = 0; i < 5; i++) { w.put('limeSmoke', 3.42 + i * .16, 3.44 + i * .16, 108.95, 109.45, -.05, .01); w.put('limeSmoke', 3.34, 4.2, 108.98 + i * .11, 109 + i * .11, -.05, .01); } w.put(GREEN, 3.3, 4.25, 108.84, 108.94, -.06, .02); for (const y of [106.85, 107.35]) for (const u of [3.4, 3.83]) w.put('dark', u, u + .32, y, y + .38, -.045, -.03); }
  },
};
// ---- nº 3530 and 3029: garages on the lane
const LEAF = 'ironGreen', PALE = 'limeLichen';
/** What both walls have along the lane: a white band of roughcast under the tiles, a green foot between the doors. */
const lane = (w: Wall, doors: readonly Span[]) => { let u = 0; for (const [a, b] of [...doors, [w.l, w.l] as Span]) { if (a > u) w.put(LEAF, u, a, w.foot, 128.15, 0, .04); u = b; } w.put('white', 0, w.l, 130.75, 130.92, 0, .05); w.put('white', 0, w.l, 131.3, 131.5, 0, .1); };
const garages: Block = { frame: 'white', lights: [[998.6, 94.6], [1000, 96.7], [996, 99.2], [998.2, 101.8], [1001.6, 91.4]], cuts: { 0: [[.8, 2.2, 127.6, 129.95, 'door', { colour: PALE }], ...grid([[4.75, 7.7], [8.5, 11.85], [12.45, 15.75]], [[127.45, 130]], { colour: LEAF }, 'door')], 1: [], 2: [], 3: [] },
  skin: (w) => { if (w.id) return; lane(w, [[.8, 2.2], [4.75, 7.7], [8.5, 11.85], [12.45, 15.75]]); if (w.detail > 1) return; for (const [a, b] of [[4.75, 7.7], [8.5, 11.85], [12.45, 15.75]] as const) shutter(w, LEAF, GREEN, a, b, 127.45, 130, -.05, .36); w.put('limeDark', 2.65, 3.6, 129.2, 129.95, 0, .04); if (!w.detail) for (const y of [129.35, 129.55, 129.75]) w.put('dark', 2.72, 3.53, y, y + .05, .04, .045); w.put('limeGrey', 2.7, 3.4, 127.3, 128.6, .1, .5); grate(w, 'pitch', .85, 2.15, 127.65, 129.9, -.03); } };
const yard: Block = { frame: 'white', cuts: { 0: [[.6, 3.8, 127.35, 130.3, 'door', { colour: PALE }], [5.75, 6.75, 127.35, 130.05, 'door', { colour: PALE }]], 1: [], 2: [], 3: [] },
  skin: (w) => { if (w.id) return; lane(w, [[.6, 3.8], [5.75, 6.75]]); for (const [a, b] of [[8.2, 11.6], [11.6, 15.1]] as const) w.put('hedge', a, b, 126.9, a < 9 ? 130.2 : 129.9, .12, 1.25);
    if (w.detail > 1) return; w.put('pitch', 2.17, 2.23, 127.4, 130.25, -.05, .02); for (const y of [128.35, 129.3]) w.put('pitch', .62, 3.78, y, y + .06, -.05, .01); if (!w.detail) for (let u = .72; u < 3.75; u += .19) { w.put('pitch', u, u + .025, 127.45, 130.2, -.05, 0); w.put('pitch', u - .04, u + .065, 129, 129.1, -.05, .005); w.put('pitch', u - .04, u + .065, 128, 128.1, -.05, .005); } } };
// ---- nº 1494: flat roofs round a yard; the doors to the yard are supposed, nothing of them is seen from a street
const row: Block = { frame: 'white', cuts: { 4: [1.1, 4.1, 7.1, 10.1, 13.1, 16.1, 19.1].map((u): Cut => [u, u + 2.4, 126.95, 129.2, 'door', { colour: 'limeGrey' }]), ...Object.fromEntries([0, 1, 2, 3, 5, 6, 7].map((i) => [i, []])) }, skin: (w) => { w.put('limeGrey', -.04, w.l + .04, 130, 130.16, -.1, .1); } };
// ---- nº 4411: the white villa in its garden
const CREAM = { frame: 'limeCream', w: .12 }, FLOORS: readonly Span[] = [[127.4, 129], [130.6, 132.2], [133.6, 135.1]];
const villa: Block = {
  frame: 'white', split: true, lights: [[973.4, 104.9, .35], [971.3, 109.3, .35]], stacks: [{ at: [974.5, 109.7], w: .6, d: .9, top: 137.9 }],
  cuts: { 0: [...grid([[1.6, 2.6], [5.1, 6.1]], FLOORS, CREAM)], 1: [...grid([[1.5, 2.6], [5.2, 6.3]], FLOORS, CREAM), ...grid([[9, 10]], FLOORS.slice(0, 2), CREAM)], 3: [...grid([[1.2, 2.3]], FLOORS.slice(0, 2), CREAM), ...grid([[5.2, 6.3], [8.9, 10]], FLOORS, CREAM)], 2: [...grid([[1, 2.1], [3.3, 4.4], [5.6, 6.7]], [[131.75, 133.95]], { ...CREAM, colour: 'white', glazed: true, raisedEntry: true }, 'door'), ...grid([[1, 2.1], [5.6, 6.7]], [FLOORS[0]], CREAM)] },
  skin: (w) => {
    const top = 135.5; w.put('limeCream', -.05, w.l + .05, top - .45, top - .2, 0, .12); if (w.id !== 2) w.put('limeCream', -.05, w.id === 1 ? 7.8 : w.l + .05, top - .2, top + .2, 0, .45); rollers(w, 'limeAsh', [.9, .4, .95]);
    const t: readonly [number, number] | undefined = w.id === 2 ? [0, w.l] : w.id === 1 ? [7.8, w.l] : w.id === 3 ? [0, 3.6] : undefined; if (t) { w.put('white', t[0], t[1], top - .2, 136.05, -.2, .02); w.put('limeCream', t[0], t[1], 136.05, 136.13, -.25, .07); }
    if (w.id === 2) { w.put('limeCream', -.3, w.l + .3, 131.45, 131.7, 0, 2); rail(w, 'iron', -.25, w.l + .25, 131.7, 1.95, 1, .14); for (const u of [0, w.l / 2 - .15, w.l - .3]) w.put('white', u, u + .3, 124.4, 131.45, 1.6, 1.9); }
    if (w.id === 0) { // the wall of the lane: grey, a white wicket by the block of flats, a hedge further down
      const a = street(w, [985.7, 103.3], [981.8, 99.6], 127.66, 127.66), b = street(w, [981.5, 110.8], [985.7, 103.3], 127.45, 127.66), e = street(w, [969.5, 137.5], [981.5, 110.8], 126.75, 127.45); a.wall('limeSmoke', 0, 3.7, 1.45, 'limeGrey'); a.post('limeSmoke', 3.85, .3, 1.5); a.grille('ironWhite', 4, 4.95, .1, 1.3, .03); a.post('limeSmoke', 5.1, .3, 1.5); b.wall('limeSmoke', 0, b.s.l, 1.45, 'limeGrey'); e.hedge(0, e.s.l, 0, 1.9, .9); }
  },
};
// ---- sheds of the gardens, nothing of them is seen from a street
const shed = (cuts: readonly Cut[]): Block => ({ frame: 'white', cuts: { 0: cuts }, skin: () => {} });

export const BLOCKS670: Record<number, Block> = { 1136796975: flats, 533914530: brick, 1938402264: low, 1958166469: wide, 1976163486: curved, 1175924484: garages, 1552620098: yard, 1368677290: row, 1668013599: villa,
  1968389093: shed([[.6, 1.5, 124, 126, 'door', { colour: 'timber' }], [2.3, 3.3, 126.8, 127.7, 'casement']]), 883509683: shed([[1.6, 2.5, 123.4, 125.3, 'door', { colour: 'timber' }]]), 1215163154: shed([[2, 3, 123.1, 125.1, 'door', { colour: 'limeGrey' }]]) };
export const { relief: cumeada670Relief, front: cumeada670Front } = faces(BLOCKS670);
