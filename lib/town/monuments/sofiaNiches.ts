import { robed } from '../../../src/world3d/landmarks/coimbraParts.ts';
import type { Detail, Facade } from './modernParts.ts';
import { facade, shaped, v3 } from './modernParts.ts';
import { ball, board, leaf, limb, net } from './cruzArms.ts';
import { boss, mould, ovalRing, roll, type P2 } from './cruzCarving.ts';
import { turned } from './medievalKit.ts';
import { inscription } from './stoneRelief.ts';

// The niches on the fronts of Carmo, the Terceiros and Graça in Rua da Sofia, and the king's arms on the gable of Graça. Measured through the cameras of the
// street panoramas of 2026 and off the photographs in Alta e Sofia, Planos Directores (2012), see dossiers/sofia-sculpture.md. Their statues are meshes of
// their own (sofiaFigures.ts); here are only the masses for the middle distance.
const STONE = 'stone', OLD = 'stoneOld', UP = v3(0, 1, 0);
type Hollow = { half: number; deep: number; sole: number; spring: number };
/** Every opening: half its width, how deep, its floor, where its arch begins. Of Carmo flat-headed, `top`. */
export const TERCEIROS = { half: .35, deep: .4, sole: 6.32, spring: 7.33 } as const, GRACA = { half: .37, deep: .3, sole: 6.3, spring: 7.23 } as const;
export const CARMO = { half: .4, deep: .38, sole: 18.35, top: 19.93, feet: 18.78 } as const;

/** A half-round hollow from the plane of `f` inwards: its wall, floor and head, plain or a shell whose ribs spread from the back over a lip. */
function hollow(f: Facade, { half, deep, sole, spring }: Hollow, ribs: number) {
  const { kit, at, out } = f, m = 16, ring = (r: number, y: number) => Array.from({ length: m + 1 }, (_, i) => at(Math.cos(i / m * Math.PI) * half * r, y, -Math.sin(i / m * Math.PI) * deep * r)), keep = kit.material;
  kit.material = OLD; net(f, [ring(1, sole), ring(1, spring)], out); kit.fan(ring(1, sole), UP);
  const fine = ribs ? 4 : 1, N = ribs ? ribs * fine : m, rows = 7;
  net(f, Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: N + 1 }, (_, k) => {
    const q = j / rows * Math.PI / 2, a = k / N * Math.PI, groove = ribs && j < rows ? .13 * Math.sin(q) ** 1.4 * (1 - Math.abs(Math.sin(a * ribs))) : 0, r = 1 - groove;
    return at(Math.cos(a) * Math.sin(q) * half * r, spring + Math.sin(a) * Math.sin(q) * half * r, -Math.cos(q) * deep * r);
  })), out);
  kit.material = STONE;
  const lip: readonly P2[] = ribs ? [[1, -.05], [.95, -.045], [.89, -.02], [.875, .005], [.9, .028], [1, .035]] : [[1, -.045], [.96, -.035], [.95, -.005], [.91, .01], [.91, .03], [1, .035]];
  for (let i = 1; i < lip.length; i++) net(f, [ring(lip[i - 1][0], spring + lip[i - 1][1]), ring(lip[i][0], spring + lip[i][1])], out);
  for (const e of [1, -1]) kit.fan([lip[5], ...lip.slice(0, 5)].map(([r, y]) => at(e * half * r, spring + y, 0)), out); // its two ends, seen from the front beside the imposts
  kit.material = keep;
}
/** What stands for a statue and its niche from across the street. */
function mass(f: Facade, o: Hollow, y: number, h: number, detail: Detail) {
  const { kit } = f; kit.material = 'stoneDark'; f.fill({ u: 0, half: o.half, y0: o.sole, spring: o.spring, rise: o.half }, .06, 4);
  const p = f.at(0, 0, .14); kit.material = 'carvedNova'; robed(kit, p.x, p.z, y, h, detail);
}

/** A niche of the Terceiros on a tower's front `f`: a shell on two small piers, its arch under a band of three steps, all in a flat frame. The wall is cut wider behind it. */
export function terceirosNiche(f: Facade, u: number, detail: Detail) {
  if (detail === 2) return;
  const { kit } = f, n = facade(kit, f.at(u, 0, .02).x, f.at(u, 0, .02).z, 0, 1), o = TERCEIROS, near = detail === 0; kit.material = STONE;
  for (const s of [-1, 1]) n.block(Math.min(s * .5, s * .68), Math.max(s * .5, s * .68), 6.12, 8.14, -.02, .05);
  n.block(-.5, .5, 6.12, 6.28, -.02, .06); n.block(-.5, .5, 8.02, 8.14, -.02, .03);
  // the sill of the window over it and the string under it
  n.block(-1.22, 1.22, 8.22, 8.4, -.02, .12); n.block(-1.22, 1.22, 5.72, 5.86, -.02, .09);
  if (!near) { mass(n, o, o.sole, 1.14, detail); return; }
  n.wall(-.5, .5, 6.28, 8.02, [{ u: 0, half: o.half, y0: o.sole, spring: o.spring, rise: o.half }], 16);
  hollow(n, o, 11);
  n.block(-.54, .54, 6.28, o.sole, 0, .09);
  for (const s of [-1, 1]) { const b = (a: number, c: number, y0: number, y1: number, d: number) => n.block(Math.min(s * a, s * c), Math.max(s * a, s * c), y0, y1, 0, d); b(.35, .455, o.sole, 7.27, .025); b(.335, .475, 7.27, 7.3, .04); b(.32, .49, 7.3, 7.335, .055); }
  mould(n, { u: 0, half: .465, y0: 7.335, spring: 7.335, rise: .465 }, [[0, 0], [0, .032], [.03, .032], [.04, .022], [.09, .022], [.1, .01], [.117, 0]], 16, 1, false);
  for (const [y0, y1, d] of [[7.81, 7.87, .035], [7.87, 7.94, .06], [7.94, 8.02, .09]] as const) n.block(-.5, .5, y0, y1, 0, d);
}

/** How much the cornice over the niche of Graça rises at x: level at its ends, bent up in the middle. */
const bend = (x: number) => { const t = Math.max(0, Math.min(1, (.46 - Math.abs(x)) / .34)); return .1 * t * t * (3 - 2 * t); };
/** The niche over the door of Graça: a half-round hollow between flat piers, a bent cornice over it, a shelf under it on which the two angels stand. */
export function gracaNiche(f: Facade, u: number, detail: Detail) {
  if (detail === 2) return;
  const { kit } = f, n = facade(kit, f.at(u, 0, .02).x, f.at(u, 0, .02).z, 0, 1), o = GRACA, { at } = n, y = 7.8; kit.material = STONE;
  for (const s of [-1, 1]) n.block(Math.min(s * .46, s * .65), Math.max(s * .46, s * .65), 6.24, y, -.02, .03);
  n.block(-1.06, 1.06, 6, 6.09, -.02, .28); n.block(-1.13, 1.13, 6.09, 6.17, -.02, .38, false);
  kit.quad(at(-1.13, 6.17, .38), at(1.13, 6.17, .38), at(1.13, 6.25, -.02), at(-1.13, 6.25, -.02), v3(0, 1, .2)); for (const s of [-1, 1]) kit.tri(at(s * 1.13, 6.17, .38), at(s * 1.13, 6.17, -.02), at(s * 1.13, 6.25, -.02), at(s, 0, 0).sub(at(0, 0, 0)));
  // the cornice: from the wall out under it, its face, and back over it
  const side = [[y - .03, 0], [y - .02, .04], [y + .01, .075], [y + .01, .13], [y + .055, .14], [y + .09, -.02]] as const, cols = detail ? 4 : 16, line = ([h, d]: readonly [number, number], grow = 0) => Array.from({ length: cols + 1 }, (_, i) => { const x = (i / cols * 2 - 1) * .57; return at(x * (1 + grow), h + bend(x), d); });
  for (let i = 1; i < side.length; i++) { const [a, b] = [side[i - 1], side[i]], A = line(a), B = line(b), to = at(0, b[1] - a[1] > 0 ? -(b[1] - a[1]) : a[1] - b[1], b[0] - a[0]).sub(at(0, 0, 0)); for (let k = 0; k < cols; k++) kit.quad(A[k], A[k + 1], B[k + 1], B[k], to); }
  for (const s of [0, cols]) kit.fan(side.map(q => line(q)[s]), at(s ? 1 : -1, 0, 0).sub(at(0, 0, 0)));
  // the wall between the arch and the bend
  for (let k = 0; k < cols; k++) { const [a, b] = [line([y, 0])[k], line([y, 0])[k + 1]], low = (p: typeof a) => v3(p.x, y - .03, p.z); kit.quad(low(a), low(b), b, a, n.out); }
  if (detail) { mass(n, o, o.sole, 1.24, detail); kit.material = 'carvedNova'; for (const s of [-1, 1]) { const p = at(s * .57, 0, .1); robed(kit, p.x, p.z, 6.24, .55, detail); } return; }
  n.wall(-.46, .46, 6.24, y, [{ u: 0, half: o.half, y0: o.sole, spring: o.spring, rise: o.half }], 16);
  hollow(n, o, 0);
  for (const s of [-1, 1]) { const b = (a: number, c: number, y0: number, y1: number, d: number) => n.block(Math.min(s * a, s * c), Math.max(s * a, s * c), y0, y1, 0, d); b(.37, .45, o.sole, 7.185, .022); b(.355, .46, 7.185, 7.215, .034); b(.345, .46, 7.215, 7.265, .046); }
}

/** What is cut into the frieze of the portal, the beginning of the introit of Our Lady: each word, its middle and its width; the heads of the two lines. */
const WORDS = [[5.487, [['SALVE', -1.31, .67], ['SANCTA', -.16, .82], ['PARENS', 1.23, .85]]], [5.312, [['ENIXA', -1.19, .68], ['PVERPERA', -.06, 1.1], ['REGEM', 1.22, .7]]]] as const;
/** The portal of Graça: a door in a moulded frame, a column on each side, a beam with an inscription, the cornice right under the shelf of the niche. `y0`: its floor. */
export function gracaPortal(f: Facade, u: number, y0: number, detail: Detail) {
  const { kit } = f, n = facade(kit, f.at(u, 0, 0).x, f.at(u, 0, 0).z, 0, 1), { at, block } = n, near = detail === 0, half = 1.02, top = 4.26, side = at(1, 0, 0).sub(at(0, 0, 0)), pair = [-1, 1] as const;
  kit.material = 'door'; n.panel(-half, half, y0, top, near ? .02 : .06); if (detail === 2) return;
  const both = (a: number, b: number, h0: number, h1: number, d0: number, d1: number) => { for (const s of pair) block(Math.min(s * a, s * b), Math.max(s * a, s * b), h0, h1, d0, d1); };
  if (near) for (let k = 0; k < 4; k++) { // two leaves, each of four rows of panels with a bar over every row
    const h = y0 + .16 + k * 1.06; both(.07, .48, h, h + .74, .02, .045); both(.55, .95, h, h + .74, .02, .045); both(.12, .9, h + .83, h + .93, .02, .06);
  }
  kit.material = STONE;
  const rim = near ? [[1.02, 1.13, .1], [1.13, 1.33, .15], [1.33, 1.45, .21]] as const : [[1.02, 1.45, .17]] as const;
  for (const [a, b, d] of rim) { both(a, b, y0, top + a - half, 0, d); block(-b, b, top + a - half, top + b - half, 0, d); }
  for (const s of pair) {
    const c = s * 1.75, p = at(c, 0, .26); block(c - .34, c + .34, y0, y0 + .16, 0, .6);
    if (!near) { block(c - .24, c + .24, y0 + .16, 4.87, 0, .5); continue; }
    turned(kit, p.x, p.z, [[.325, y0 + .16], [.34, y0 + .2], [.325, y0 + .25], [.285, y0 + .28], [.28, y0 + .31], [.31, y0 + .35], [.3, y0 + .4], [.262, y0 + .44], [.258, y0 + .5], [.258, y0 + 1.6], [.236, 3.2], [.21, 4.44], [.235, 4.455], [.238, 4.49], [.212, 4.51], [.214, 4.58], [.235, 4.69], [.275, 4.77], [.28, 4.8]], 18);
    // the capital: a leaf on each face, a scroll at each corner under the slab
    for (const [a, d] of [[0, .25], [-.235, 0], [.235, 0]]) limb(n, [[c + a * .9, 4.56, .26 + d * .9, .05, .03], [c + a * 1.02, 4.66, .26 + d * 1.02, .06, .03], [c + a * 1.2, 4.74, .26 + d * 1.2, .04, .03]], 7);
    for (const [a, d] of [[-.24, .24], [.24, .24]]) { limb(n, [[c + a * .72, 4.58, .26 + d * .72, .03, .03], [c + a * .86, 4.68, .26 + d * .86, .032, .032], [c + a * 1.03, 4.745, .26 + d * 1.03, .05, .05], [c + a * 1.06, 4.79, .26 + d * 1.06, .035, .035]], 8); }
    block(c - .31, c + .31, 4.79, 4.87, 0, .57);
  }
  // the beam, each course standing out as far to its sides as to the street
  for (const [h0, h1, d] of near ? [[4.87, 4.95, .39], [4.95, 5.03, .41], [5.03, 5.07, .45], [5.07, 5.11, .48], [5.11, 5.5, .4], [5.5, 5.54, .45], [5.54, 5.58, .51], [5.58, 5.61, .57], [5.61, 5.69, .66], [5.69, 5.73, .7]] as const : [[4.87, 5.11, .44], [5.11, 5.5, .4], [5.5, 5.73, .68]] as const) block(-1.63 - d, 1.63 + d, h0, h1, 0, d);
  both(1.74, 2.045, 5.11, 5.5, .4, .415);
  // the cornice sheds the rain
  const low = (s: number) => at(s * 2.33, 5.73, .7), high = (s: number) => at(s * 2.05, 6, .05);
  kit.quad(low(-1), low(1), high(1), high(-1), v3(0, 1, .3)); for (const s of pair) kit.tri(low(s), at(s * 2.33, 5.73, 0), high(s), side.clone().multiplyScalar(s).add(UP));
  if (!near) return;
  kit.material = 'stoneDark';
  for (const [head, line] of WORDS) for (const [word, mid, wide] of line) {
    const cells = [...word].reduce((s, c) => s + (c === 'I' ? .6 : 4), 0) + (word.length - 1) * 2.4; inscription(kit, (a, h, d) => at(mid + a, h, .4 + d), word, head, .004, wide / cells, .0238, .0085, 0, 2.4);
  }
}

/** The niche in the gable of Carmo under a little gable of its own: a flat-headed opening, two brackets, and a round bracket for the statue. Cut into the wall by gable(). */
export function carmoNiche(f: Facade, detail: Detail, STONE = 'stone') {
  if (detail === 2) return;
  const { kit, at } = f, { half, sole, top, feet, deep } = CARMO, side = at(1, 0, 0).sub(at(0, 0, 0)), peak = top + .74; kit.material = STONE;
  for (const s of [-1, 1]) f.block(Math.min(s * half, s * .6), Math.max(s * half, s * .6), sole, top, 0, .05);
  f.block(-.7, .7, sole - .08, sole, 0, .07); f.block(-.7, .7, top, top + .05, 0, .16); f.block(-.76, .76, top + .05, top + .12, 0, .24);
  shaped(f, 0, [[.7, top + .12], [0, peak]], 0, .05);
  for (const s of [-1, 1]) kit.beam(at(s * .76, top + .15, .11), at(0, peak + .04, .11), .22, .07, UP);
  if (detail) { kit.material = 'stoneDark'; f.panel(-half, half, sole, top, .03); const p = at(0, 0, .12); kit.material = 'carvedNova'; robed(kit, p.x, p.z, feet, 1, detail); return; }
  kit.material = OLD; f.panel(-half, half, sole, top, -deep); kit.quad(at(-half, top, 0), at(half, top, 0), at(half, top, -deep), at(-half, top, -deep), v3(0, -1, 0)); kit.quad(at(-half, sole, 0), at(half, sole, 0), at(half, sole, -deep), at(-half, sole, -deep), UP);
  for (const s of [-1, 1]) {
    kit.material = OLD; kit.quad(at(s * half, sole, 0), at(s * half, top, 0), at(s * half, top, -deep), at(s * half, sole, -deep), side.clone().multiplyScalar(-s));
    // a strip sunk into the jamb, the bracket over it with its three drops, a small one under it
    kit.material = STONE; f.block(s * .5 - .1, s * .5 + .1, top - .26, top - .22, .05, .08); f.block(s * .5 - .035, s * .5 + .035, sole + .06, top - .3, .05, .065);
    limb(f, [[s * .5, top - .01, .09, .075, .06], [s * .5, top - .08, .11, .08, .07], [s * .5, top - .15, .1, .07, .055], [s * .5, top - .21, .08, .05, .03]], 8);
    for (const k of [-1, 0, 1]) f.block(s * .5 + k * .05 - .014, s * .5 + k * .05 + .014, top - .31, top - .26, .05, .075);
    f.block(s * .5 - .09, s * .5 + .09, sole - .15, sole - .08, 0, .05);
    const g: P2[] = [[s * .09, top + .18], [s * .09, top + .52], [s * .5, top + .18]]; roll(f, [...g, g[0]], .035, .05, .07);
  }
  f.block(-.03, .03, top + .12, peak - .1, .05, .08);
  // the bowl under the statue, its belly in sixteen ribs, and the ring over it
  const lobes = 16, per = 5, belly = [[.012, .41], [.05, .398], [.095, .365], [.14, .315], [.178, .25], [.207, .18], [.224, .125], [.226, .1]] as const;
  net(f, belly.map(([b, h], i) => Array.from({ length: lobes * per }, (_, k) => { const a = k / (lobes * per) * Math.PI * 2, r = b * (1 - (i < belly.length - 1 ? .17 : .06) * (1 - Math.sin(k / per * Math.PI % Math.PI) ** .7)); return at(Math.cos(a) * r, feet - h, -.05 + Math.sin(a) * r); })), f.out, true);
  limb(f, ([[.2, .112], [.236, .104], [.236, .092], [.252, .088], [.255, .06], [.252, .036], [.237, .03], [.235, .004], [.232, 0]] as const).map(([b, h]) => [0, feet - h, -.05, b, b] as const), 24);
}

/** Portugal's arms on the gable of Graça: a shield under an open crown between two spheres on stands, a cornice over them, a tablet under a ledge below. `y`: its foot. */
export function royalPanel(f: Facade, u: number, y: number, detail: Detail) {
  if (detail === 2) return;
  const { kit } = f, n = facade(kit, f.at(u, 0, 0).x, f.at(u, 0, 0).z, 0, 1), w = { ...n, at: (a: number, h: number, d: number) => n.at(a, y + h, d) }, slab = (a: number, b: number, y0: number, y1: number, d0: number, d1: number) => n.block(a, b, y + y0, y + y1, d0, d1), near = detail === 0;
  kit.material = STONE; slab(-.66, .66, 0, 1.5, 0, .04); slab(-.71, .71, 1.5, 1.57, 0, .11); slab(-.78, .78, 1.57, 1.68, 0, .2); slab(-.64, .64, .38, .45, .04, .13);
  const arc = (y: number, b: number, h: number, n: number) => Array.from({ length: n }, (_, i): P2 => { const a = i / (n - 1) * Math.PI / 2; return [y - h * Math.sin(a), Math.max(.004, b * Math.cos(a) ** .86)]; });
  const SHIELD: P2[] = [[1.22, .335], [1.05, .34], ...arc(.87, .34, .372, near ? 15 : 7)], INNER: P2[] = [[1.08, .175], [.99, .175], ...arc(.9, .175, .194, 11)];
  board(w, SHIELD, .1, .04, near ? 8 : 2);
  slab(-.33, .33, 1.235, 1.255, .04, .165); slab(-.32, .32, 1.255, 1.305, .04, .145); slab(-.33, .33, 1.305, 1.325, .04, .165);
  if (!near) for (const k of [-2, -1, 0, 1, 2]) slab(k * .142 - .05, k * .142 + .05, 1.325, 1.45, .06, .13);
  if (!near) { for (const s of [-1, 1]) slab(s * .49 - .08, s * .49 + .08, .5, 1, .04, .12); slab(-.5, .5, .06, .34, .04, .08); return; }
  // the seven castles of the border round the five shields
  for (const [a, h] of [[0, 1.15], [-.255, 1.13], [.255, 1.13], [-.258, .9], [.258, .9], [-.17, .67], [.17, .67]]) {
    slab(a - .042, a + .042, h - .045, h, .1, .125); for (const t of [-.03, 0, .03]) slab(a + t - .01, a + t + .01, h, h + (t ? .022 : .04), .1, .122);
  }
  board(w, INNER, .12, .1, 6);
  for (const [line, top, d] of [[SHIELD, 1.2, .1], [INNER, 1.07, .12]] as const) { const g = line.filter(([, b]) => b > .07).map(([h, b]): P2 => [b - .016, Math.min(h, top)]); roll(w, [...g, [0, line[line.length - 1][0] + .016], ...g.map(([b, h]): P2 => [-b, h]).reverse()], .03, d, d + .022); slab(-line[0][1], line[0][1], line[0][0] - .03, line[0][0], d, d + .018); }
  for (const [a, h] of [[0, 1.005], [-.105, .895], [0, .895], [.105, .895], [0, .785]]) {
    board({ ...w, at: (p, q, d) => w.at(a + p, h + q, d) }, [[.045, .036], [-.005, .036], [-.03, .024], [-.046, .003]], .138, .12, 2);
    for (const [p, q] of [[-.018, .026], [.018, .026], [0, .004], [-.014, -.018], [.014, -.018]]) boss(w, a + p, h + q, .009, .138, .147);
  }
  // the crown's five flowers, each of three open petals round a bud, and a pearl between two of them
  for (const k of [-2, -1, 0, 1, 2]) {
    const c = k * .142; limb(w, [[c, 1.32, .1, .016, .014], [c, 1.365, .105, .013, .012]], 6); ball(w, w.at(c, 1.392, .128), .017, 7, 4);
    for (const s of [-1, 1]) { limb(w, [[c + s * .006, 1.368, .105, .01, .009], [c + s * .03, 1.376, .115, .02, .013], [c + s * .052, 1.398, .118, .017, .011], [c + s * .06, 1.424, .112, .006, .005]], 7); if (k < 2 && s > 0) { limb(w, [[c + .071, 1.32, .1, .008, .008], [c + .071, 1.342, .1, .006, .006]], 5); ball(w, w.at(c + .071, 1.352, .1), .012, 6, 4); } }
    limb(w, [[c, 1.395, .11, .012, .01], [c, 1.425, .118, .025, .013], [c, 1.455, .118, .021, .011], [c, 1.487, .108, .005, .005]], 7);
  }
  for (let k = 0; k < 9; k++) boss(w, -.28 + k * .07, 1.28, .016, .145, .158);
  // the king's sphere, twice: hoops round a ball, a stand under it, a small flame over it
  for (const s of [-1, 1]) {
    const a = s * .49, hoop = (e: readonly [number, number, number], g: readonly [number, number, number]) => limb(w, Array.from({ length: 11 }, (_, i) => { const t = i / 10 * Math.PI, c = Math.cos(t) * .086, q = Math.sin(t) * .086; return [a + e[0] * c + g[0] * q, .9 + e[1] * c + g[1] * q, .07 + e[2] * c + g[2] * q, .009, .009] as const; }), 5);
    ball(w, w.at(a, .9, .07), .078, 14, 9); ovalRing(w, a, .9, [[.112, .112, .04], [.109, .109, .075], [.09, .09, .075], [.087, .087, .05]], 20);
    hoop([1, 0, 0], [0, -.34, .94]); hoop([.9, s * .43, 0], [s * -.16, -.5, .85]); hoop([0, 1, 0], [s * .3, 0, .95]);
    limb(w, [[a, .8, .08, .03, .03], [a, .77, .08, .05, .035], [a, .74, .08, .024, .024], [a, .69, .08, .035, .03], [a, .63, .08, .062, .045], [a, .58, .08, .05, .04], [a, .54, .08, .028, .025], [a, .51, .08, .07, .045], [a, .45, .08, .075, .045]], 10);
    limb(w, [[a, 1, .07, .02, .02], [a, 1.04, .075, .042, .03], [a, 1.09, .075, .036, .026], [a + s * .012, 1.15, .07, .014, .012], [a + s * .02, 1.19, .065, .004, .004]], 8);
  }
  // the tablet with its rolled ends; its letters cannot be read from the street
  slab(-.5, .5, .06, .34, .04, .07); slab(-.47, .47, .085, .315, .07, .078); slab(-.66, .66, 0, .035, .04, .1);
  for (const s of [-1, 1]) { const spiral = (h: number, way: number) => roll(w, Array.from({ length: 13 }, (_, i): P2 => { const t = i / 12, r = .058 * (1 - t * .8), q = way * (Math.PI / 2 - t * Math.PI * 2.6); return [s * (.565 + Math.cos(q) * r), h + Math.sin(q) * r]; }), .026, .04, .085); spiral(.26, 1); spiral(.135, -1); leaf(w, [[s * .52, .2, .05], [s * .575, .2, .085], [s * .625, .2, .05]], .05, 2); }
}
