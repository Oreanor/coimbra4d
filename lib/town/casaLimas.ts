import type { Vector3 } from 'three';
import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade, type Facade, type Opening } from '../../src/world3d/landmarks/parts.ts';
import type { Detail } from './build.ts';
import type { Ground, House } from './city.ts';
import { archAt } from './glazing.ts';

/**
 * Casa dos Limas, Avenida Dias da Silva 165: designed in 1915 by Augusto Silva Pinto, stone by João Machado; the Faculty of Economics since 1975.
 * Plan and heights: laser of 2024. Fronts to the avenue, to the south and to the north: photographs of 2025 (GualdimG, Threeohsix); back: those of the former students.
 * The carved leaves and the painted tiles are flat here. Its colour of 1934 is that of the oldest photographs, of the 1970s.
 * Dossier: sites/coimbra-timeline/dossiers/today/casa-dos-limas-376/README.md
 */
const SEED = 1507925176;
export const isCasaLimas = (h: House, year: number) => h.seed === SEED && h.outline?.length === 6 && h.outline[2][0] === 1412.5 && year >= 1916;

const UP = v3(0, 1, 0);
/** Ground floor, the two lines between the floors, underside and top of the cornice, break and ridge of the roof. */
const FLOOR = 157.4, BELT = 162.1, SILL = 163.05, FRIEZE = 165.75, EAVES = 166.7, BREAK = 169.75, RIDGE = 172, INSET = .85;
/** Metres along the front from the south corner of the plot, metres back from it: the main block, the shaft of the tower, the low wing. */
const M = { s0: -.6, s1: 12.4, t0: 0, t1: 15.1 }, W = { s0: 11.2, s1: 16.5, t0: .15, t1: 6.1 }, L = { s0: 12.4, s1: 20.7, t0: 6.9, t1: 14.9 };
const BAY = 1.3, DECK = 166.05, GALLERY = 171.2, CAP = 174.4, SKIRT = 176.4, TIP = 177.75, TERRACE = 161.9;

type P = readonly [s: number, t: number];
type Kind = 'low' | 'tall' | 'french' | 'pair' | 'arched' | 'archPair' | 'loft' | 'plain' | 'vent' | 'main' | 'door' | 'slit' | 'wing';
type Hole = readonly [u: number, kind: Kind];
/** Half width, sill, spring and rise of the head. */
const SIZE: Record<Kind, readonly [number, number, number, number]> = {
  low: [.62, 158.45, 160.75, .22], tall: [.6, 163.15, 165.2, 0], french: [.6, 162.2, 165.2, 0], pair: [.46, 158.45, 160.7, .22], arched: [.7, 162.5, 164.7, .6], archPair: [.52, 163.25, 164.75, .52],
  loft: [.55, 167.3, 169.2, .15], plain: [.52, 171.35, 173.1, .5], vent: [.4, 155.9, 156.6, 0], main: [.78, FLOOR, 160.2, .62], door: [.45, FLOOR, 159.8, 0], slit: [.2, 163.3, 164.65, .2], wing: [.46, 158.6, 160.3, .22],
};
const opening = ([u, kind]: Hole): Opening => { const [half, y0, spring, rise] = SIZE[kind]; return { u, half, y0, spring, rise }; };
const twin = (u: number, kind: Kind, gap = .62): Hole[] => [[u - gap, kind], [u + gap, kind]];

export function casaLimas(kit: MeshKit, h: House, year: number, detail: Detail, ground?: Ground) {
  const [ox, oz] = h.outline![2], S = [.3816, -.9243], T = [-.9243, -.3816], now = year >= 1995, wall = now ? 'pink' : 'white', trim = 'stoneAnca', n = detail ? 4 : 8;
  const at = (s: number, t: number, y: number) => v3(ox + S[0] * s + T[0] * t, y, oz + S[1] * s + T[1] * t);
  const land = (s: number, t: number) => { const p = at(s, t, 0); return ground?.(p.x, p.z) ?? h.floor; };
  /** The face of a wall from one corner to the next, seen from outside with the first on the left. */
  const run = (a: P, b: P): { f: Facade; l: number } => {
    const p = at(a[0], a[1], 0), q = at(b[0], b[1], 0), l = Math.hypot(q.x - p.x, q.z - p.z);
    return { f: facade(kit, (p.x + q.x) / 2, (p.z + q.z) / 2, -(q.z - p.z) / l, (q.x - p.x) / l), l: l / 2 };
  };
  const strip = (f: Facade, a: number, b: number, y0: number, y1: number, d: number, paint = trim) => { kit.material = paint; f.block(a, b, y0, y1, 0, d); };
  const band = (f: Facade, l: number, y0: number, y1: number, holes: Hole[], paint = wall) => {
    const list = holes.map(opening); kit.material = paint;
    if (detail === 2) { f.panel(-l, l, y0, y1, 0); holes.forEach(([, k], i) => { const o = list[i]; kit.material = k === 'door' || k === 'main' ? 'doorRed' : 'glass'; f.panel(o.u - o.half, o.u + o.half, o.y0, o.spring + o.rise * .6, .03); }); return; }
    f.wall(-l, l, y0, y1, list, n, { depth: .24, reveal: trim, back: 'glass' });
    holes.forEach(([, k], i) => dress(kit, f, list[i], k, trim, detail));
  };
  const cornice = (f: Facade, a: number, b: number, top: number, out = .5) => {
    strip(f, a - out * .4, b + out * .4, top - .42, top - .22, out * .4); strip(f, a - out, b + out, top - .22, top, out);
  };
  const line = (f: Facade, l: number, y: number) => { if (detail < 2) strip(f, -l - .05, l + .05, y - .07, y + .07, .07); };
  const foot = (f: Facade, l: number, vents: number[] = []) => { band(f, l, 151.5, FLOOR - .1, vents.map((u) => [u, 'vent']), 'plaster'); strip(f, -l - .06, l + .06, FLOOR - .12, FLOOR + .06, .08); };

  // The main block: front to the avenue as far as the bay of the tower, south, back, and what of the north side stands free
  const front = run([M.s0, M.t0], [10.9, M.t0]), south = run([M.s0, M.t1], [M.s0, M.t0]), back = run([M.s1, M.t1], [M.s0, M.t1]), north = run([M.s1, W.t1], [M.s1, M.t1]);
  const mid = (10.9 + M.s0) / 2, axes = [1.5, 5.5, 9.25].map((s) => s - mid), sides = [-4.75, 0, 4.75], rear = [-3.9, 0, 3.9];
  for (const q of [front, south, back, north]) foot(q.f, q.l, q === south ? sides : q === back ? rear : []);
  band(front.f, front.l, FLOOR - .1, BELT, [[axes[0], 'low'], [axes[1], 'main'], [axes[2], 'low']]);
  band(front.f, front.l, BELT, EAVES, [[axes[0], 'tall'], [axes[1] - 1.08, 'slit'], [axes[1], 'arched'], [axes[1] + 1.08, 'slit'], [axes[2], 'tall']]);
  band(south.f, south.l, FLOOR - .1, BELT, sides.map((u) => [u, 'low'])); band(south.f, south.l, BELT, EAVES, sides.map((u) => [u, u ? 'tall' : 'french']));
  band(back.f, back.l, FLOOR - .1, BELT, rear.map((u) => [u, 'low'])); band(back.f, back.l, BELT, EAVES, rear.map((u) => [u, u ? 'tall' : 'french']));
  band(north.f, north.l, FLOOR - .1, EAVES, []);
  for (const { f, l } of [front, south, back, north]) {
    line(f, l, BELT); line(f, l, SILL); cornice(f, -l, l, EAVES);
    if (detail < 2) strip(f, -l, l, FRIEZE - .08, FRIEZE, .06);
  }
  if (detail < 2) {
    strip(front.f, -front.l + .6, front.l, FRIEZE + .06, FRIEZE + .34, .02, now ? 'limeCream' : 'rose');
    for (const [q, a, b] of [[front, 1, 0], [south, 1, 1], [back, 1, 1], [north, 0, 1]] as const) { if (a) strip(q.f, -q.l - .04, -q.l + .6, FLOOR, EAVES - .4, .05, now ? 'white' : trim); if (b) strip(q.f, q.l - .6, q.l + .04, FLOOR, EAVES - .4, .05, now ? 'white' : trim); }
    for (const u of [axes[0], axes[2]]) apron(kit, front.f, u, .75, trim);
    for (const { f } of [south, back]) ironBalcony(kit, f, 0, 1.05, BELT, detail);
    portal(kit, front.f, axes[1], trim, detail);
  }
  mansard(kit, at, detail, trim, [mid + axes[0] + .8, 5.6, 8.75], sides, rear);

  // The tower: a bay with cut corners below, a terrace on it, the shaft with an iron gallery, a slate cap
  const bay: P[] = [[10.9, 0], [12.15, -BAY], [15.3, -BAY], [W.s1, -.1], [W.s1, W.t1], [M.s1, W.t1]], faces = bay.slice(1).map((q, i) => run(bay[i], q));
  faces.forEach(({ f, l }, i) => {
    foot(f, l);
    if (i === 1) { band(f, l, FLOOR - .1, BELT, twin(0, 'pair', .56)); band(f, l, BELT, DECK, twin(0, 'archPair', .56)); }
    else if (i === 3) { band(f, l, FLOOR - .1, BELT, twin(0, 'pair', .56)); band(f, l, BELT, DECK, [[0, 'tall']]); }
    else { band(f, l, FLOOR - .1, BELT, i === 0 ? [[0, 'door']] : []); band(f, l, BELT, DECK, []); }
  });
  if (detail < 2) apron(kit, faces[1].f, 0, 1.2, trim);
  const deck: P[] = [[10.75, -BAY - .15], [W.s1 + .15, -BAY - .15], [W.s1 + .15, W.t0], [10.75, W.t0]];
  slab(kit, at, deck, DECK - .35, DECK, trim);
  if (detail < 2) for (const [a, c, e] of [[bay[0], [10.9, -BAY], bay[1]], [bay[2], [W.s1, -BAY], bay[3]]] as const) {
    // the cut corner grows out to the square one over a carved shell, plain here
    const y = DECK - .34, tip = at((a[0] + e[0]) / 2, (a[1] + e[1]) / 2, y - 1.15), out = at(c[0] * 2 - (a[0] + e[0]) / 2, c[1] * 2 - (a[1] + e[1]) / 2, y - .6).sub(at(c[0], c[1], y)); kit.material = trim;
    kit.tri(at(a[0], a[1], y), tip, at(c[0], c[1], y), out); kit.tri(at(c[0], c[1], y), tip, at(e[0], e[1], y), out);
  }
  balustrade(kit, run(deck[0], deck[1]), DECK, .95, trim, detail); balustrade(kit, run(deck[1], deck[2]), DECK, .95, trim, detail); balustrade(kit, run(deck[3], deck[0]), DECK, .95, trim, detail);
  const shaft: P[] = [[W.s0, W.t0], [W.s1, W.t0], [W.s1, W.t1], [W.s0, W.t1]];
  shaft.forEach((p, i) => {
    const { f, l } = run(p, shaft[(i + 1) % 4]);
    band(f, l, i === 1 || i === 0 ? DECK - .1 : 161.5, GALLERY, i === 3 ? [] : [[0, 'loft']]);
    band(f, l, GALLERY, CAP, i === 0 ? twin(.1, 'plain', .58) : [[0, 'plain']]);
    line(f, l, 169.75); cornice(f, -l, l, CAP, .55);
    if (detail < 2) { strip(f, -l, l, CAP - .8, CAP - .46, .03, 'stoneOld'); kit.material = trim; for (let k = 0; k <= 6; k++) { const u = -l + k * l / 3; f.block(u - .1, u + .1, GALLERY - .5, GALLERY - .2, 0, .7); } }
  });
  const grow = (d: number): P[] => [[W.s0 - d, W.t0 - d], [W.s1 + d, W.t0 - d], [W.s1 + d, W.t1 + d], [W.s0 - d, W.t1 + d]], ring = grow(.9);
  slab(kit, at, ring, GALLERY - .2, GALLERY, trim);
  ring.forEach((p, i) => ironRail(kit, run(p, ring[(i + 1) % 4]), GALLERY, detail));
  skirt(kit, at, grow(.5), grow(-.55), CAP, SKIRT, 'slate'); slab(kit, at, grow(-.35), SKIRT - .02, SKIRT + .14, 'slate');
  const top = grow(-.35), peak = at((W.s0 + W.s1) / 2, (W.t0 + W.t1) / 2, TIP); kit.material = 'tile';
  top.forEach((p, i) => { const q = top[(i + 1) % 4]; kit.tri(at(p[0], p[1], SKIRT + .14), at(q[0], q[1], SKIRT + .14), peak, UP); });

  // The low wing at the back, a terrace behind a parapet with a pierced strip, and its chimney
  const low: P[] = [[W.s1, W.t1], [W.s1, L.t0], [L.s1, L.t0], [L.s1, L.t1], [L.s0, L.t1]], thick = .22;
  const within: P[] = [[W.s1 - thick, W.t1], [W.s1 - thick, L.t0 + thick], [L.s1 - thick, L.t0 + thick], [L.s1 - thick, L.t1 - thick], [L.s0, L.t1 - thick]];
  low.slice(1).forEach((q, i) => {
    const { f, l } = run(low[i], q); foot(f, l, i === 2 ? [-2, 2] : []);
    band(f, l, FLOOR - .1, TERRACE + .8, i === 1 ? twin(-.3, 'wing', .56) : i === 3 ? [[1.6, 'low']] : []);
    strip(f, -l - .08, l + .08, TERRACE - .25, TERRACE - .05, .12); strip(f, -l - .05, l + .05, TERRACE + .72, TERRACE + .84, .06);
    if (detail < 2 && (i === 1 || i === 3)) { const u = i === 1 ? -.3 : 1.6; strip(f, u - .95, u + .95, TERRACE + .12, TERRACE + .6, .02); kit.material = 'dark'; for (const v of [-.62, 0, .62]) f.panel(u + v - .19, u + v + .19, TERRACE + .2, TERRACE + .52, .03); }
    kit.material = trim; const a = low[i], [u0, v0] = within[i], [u1, v1] = within[i + 1], out = f.out.clone().negate();
    const p = at(a[0], a[1], TERRACE + .84), r = at(q[0], q[1], TERRACE + .84), down = v3(0, -.9, 0); const a1 = at(u0, v0, TERRACE + .84), b1 = at(u1, v1, TERRACE + .84); kit.quad(p, r, b1, a1, UP);
    kit.material = wall; kit.quad(a1, b1, b1.clone().add(down), a1.clone().add(down), out);
  });
  kit.material = 'gravel'; kit.quad(at(L.s0, W.t1, TERRACE), at(L.s1, W.t1, TERRACE).lerp(at(W.s1, W.t1, TERRACE), 1), at(W.s1, L.t1, TERRACE), at(L.s0, L.t1, TERRACE), UP); kit.quad(at(W.s1, L.t0, TERRACE), at(L.s1, L.t0, TERRACE), at(L.s1, L.t1, TERRACE), at(W.s1, L.t1, TERRACE), UP);
  stack(kit, at, [19.95, 8.4, 20.72, 9.6], TERRACE - .5, 167.7, wall, trim); stack(kit, at, [7.9, 7.6, 8.8, 8.5], 170.6, 172.75, wall, trim);
  terrace(kit, at, run, land, mid + axes[1], trim, detail);
}

type At = (s: number, t: number, y: number) => Vector3;
type Run = (a: P, b: P) => { f: Facade; l: number };

/** Frame, dark sash and white joinery of a window, or the leaves of a door. */
function dress(kit: MeshKit, f: Facade, o: Opening, kind: Kind, trim: string, detail: Detail) {
  const n = detail === 0 ? 8 : 4, { u, half, y0, spring, rise } = o, door = kind === 'main' || kind === 'door', narrow = kind === 'slit';
  kit.material = trim;
  if (kind !== 'main') f.surround(o, narrow ? .1 : .2, .07, n);
  if (!door) f.block(u - half - .24, u + half + .24, y0 - .16, y0, 0, .14);
  if (!door && !narrow && kind !== 'archPair' && kind !== 'arched') { const y = spring + rise + .2; f.block(u - half - .26, u + half + .26, y, y + .16, 0, .13); }
  if (kind === 'low' || kind === 'tall' || kind === 'french') for (const s of [-1, 1]) f.block(u + s * (half + .19) - .1, u + s * (half + .19) + .1, spring - .1, spring + rise + .5, 0, .16);
  if (detail > 0) { if (door) { kit.material = 'doorRed'; f.panel(u - half, u + half, y0, spring, -.2); } return; }
  const bar = (a: number, b: number, c: number, d: number, z = -.17) => f.block(a, b, c, d, -.24, z);
  if (door) {
    kit.material = 'doorRed'; f.block(u - half, u + half, y0, spring, -.24, -.18);
    const leaves = kind === 'main' ? [-1, 1] : [0], w = kind === 'main' ? half / 2 : half;
    for (const s of leaves) for (const [a, b] of [[.15, .85], [1, 2.15]]) f.block(u + s * half / 2 - w + .1, u + s * half / 2 + w - .1, y0 + a, y0 + b, -.18, -.14);
    kit.material = 'iron'; if (kind === 'main') for (let i = -3; i <= 3; i++) bar(u + i * .2 - .012, u + i * .2 + .012, spring, spring + rise * Math.sqrt(1 - (i * .2 / half) ** 2)); return;
  }
  kit.material = 'doorGreen'; for (const s of [-1, 1]) bar(u + s * (half - .035) - .035, u + s * (half - .035) + .035, y0, archAt(o, n, u + s * (half - .07))); bar(u - half, u + half, y0, y0 + .06); // (up to the arch itself)
  if (narrow) return;
  const lift = spring - (rise > .4 ? 0 : .35); bar(u - half, u + half, lift - .04, lift + .04, -.15);
  kit.material = 'white'; bar(u - .045, u + .045, y0 + .06, lift, -.16); for (const s of [-1, 1]) bar(u + s * (half - .1) - .03, u + s * (half - .1) + .03, y0 + .06, lift);
  bar(u - half + .07, u + half - .07, y0 + .06, y0 + .16); bar(u - half + .07, u + half - .07, y0 + (lift - y0) * .5 - .02, y0 + (lift - y0) * .5 + .02, -.19);
}

/** The panel of painted tiles in a stone frame under a window of the upper floor. */
function apron(kit: MeshKit, f: Facade, u: number, half: number, trim: string) {
  kit.material = trim; f.block(u - half - .12, u + half + .12, BELT + .08, SILL - .02, 0, .1);
  kit.material = 'ochre'; f.panel(u - half + .16, u + half - .16, BELT + .28, SILL - .16, .11); kit.material = 'roofGreen';
  for (const s of [-1, 1]) f.panel(u + s * half * .55 - .13, u + s * half * .55 + .13, BELT + .34, SILL - .22, .12);
}

/** The great doorway: two round bands on side piers, and over it the round balcony of stone. */
function portal(kit: MeshKit, f: Facade, u: number, trim: string, detail: Detail) {
  const n = detail ? 6 : 12, [half, y0, spring, rise] = SIZE.main, door = { u, half, y0, spring, rise }; kit.material = trim;
  f.surround(door, .28, .1, n); f.surround({ u, half: half + .28, y0, spring, rise: rise + .28 }, .3, .2, n);
  for (const s of [-1, 1]) { f.block(u + s * 1.5 - .16, u + s * 1.5 + .16, y0, BELT - .1, 0, .12); f.block(u + s * 1.42 - .2, u + s * 1.42 + .2, spring - .1, spring + .2, 0, .3); }
  const m = detail ? 8 : 16, r = 1.72, deep = 1.15, point = (i: number, k: number, y: number) => { const a = Math.PI * i / m; return f.at(u - Math.cos(a) * r * k, y, Math.sin(a) * deep * k); };
  for (let i = 0; i < m; i++) {
    const out = point(i, 1, 0).add(point(i + 1, 1, 0)).sub(f.at(u, 0, 0).multiplyScalar(2));
    for (const [k0, y1, k1, y2] of [[.72, BELT - .35, 1, BELT - .05], [1, BELT - .05, 1, BELT + .15]]) kit.quad(point(i, k0, y1), point(i + 1, k0, y1), point(i + 1, k1, y2), point(i, k1, y2), out);
    kit.tri(point(i, .72, BELT - .35), point(i + 1, .72, BELT - .35), f.at(u, BELT - .35, 0), UP.clone().negate()); kit.tri(point(i, 1, BELT + .15), point(i + 1, 1, BELT + .15), f.at(u, BELT + .15, 0), UP);
    for (const [y1, y2] of detail ? [[BELT + .15, BELT + 1.1]] : [[BELT + .15, BELT + .3], [BELT + .95, BELT + 1.1]]) {
      kit.quad(point(i, 1, y1), point(i + 1, 1, y1), point(i + 1, 1, y2), point(i, 1, y2), out); kit.quad(point(i, .88, y1), point(i + 1, .88, y1), point(i + 1, .88, y2), point(i, .88, y2), out.clone().negate());
      kit.quad(point(i, .88, y2), point(i + 1, .88, y2), point(i + 1, 1, y2), point(i, 1, y2), UP);
      if (!detail) kit.quad(point(i, .88, y1), point(i + 1, .88, y1), point(i + 1, 1, y1), point(i, 1, y1), UP.clone().negate());
    }
    if (!detail) for (const q of [.25, .75]) kit.beam(point(i + q, .94, BELT + .3), point(i + q, .94, BELT + .95), .12, .1, out);
  }
}

/** A stone balustrade with its rail, seen from both sides. */
function balustrade(kit: MeshKit, { f, l }: ReturnType<Run>, y: number, high: number, trim: string, detail: Detail) {
  kit.material = trim;
  const bar = (a: number, b: number, y0: number, y1: number, d: number) => { f.block(a, b, y0, y1, -d, 0); kit.quad(f.at(a, y0, -d), f.at(b, y0, -d), f.at(b, y1, -d), f.at(a, y1, -d), f.out.clone().negate()); };
  if (detail) { bar(-l, l, y, y + high, .2); return; }
  bar(-l, l, y, y + .16, .2); bar(-l, l, y + high - .14, y + high, .24); for (const s of [-1, 1]) bar(s * (l - .13) - .13, s * (l - .13) + .13, y, y + high + .06, .26);
  const count = Math.max(2, Math.round(l * 2 / .3)); for (let i = 1; i < count; i++) { const u = -l + 2 * l * i / count; bar(u - .075, u + .075, y + .16, y + high - .14, .13); }
}
function ironRail(kit: MeshKit, { f, l }: ReturnType<Run>, y: number, detail: Detail) {
  if (detail === 2) return; kit.material = 'iron';
  const bar = (a: number, b: number, y0: number, y1: number) => { f.block(a, b, y0, y1, -.05, 0); kit.quad(f.at(a, y0, -.05), f.at(b, y0, -.05), f.at(b, y1, -.05), f.at(a, y1, -.05), f.out.clone().negate()); };
  bar(-l, l, y + .95, y + 1); bar(-l, l, y + .1, y + .14);
  const count = Math.round(l * 2 / (detail ? .5 : .16)); for (let i = 0; i <= count; i++) { const u = -l + 2 * l * i / count; bar(u - .012, u + .012, y, y + .96); }
}
function ironBalcony(kit: MeshKit, f: Facade, u: number, half: number, y: number, detail: Detail) {
  kit.material = 'stoneAnca'; f.block(u - half, u + half, y - .14, y + .04, 0, .75); for (const s of [-1, 1]) f.block(u + s * half * .7 - .1, u + s * half * .7 + .1, y - .5, y - .14, 0, .4);
  kit.material = 'iron'; const count = detail ? 5 : 14;
  for (const v of [.12, .98]) { f.block(u - half, u + half, y + v, y + v + .04, .68, .72); for (const s of [-1, 1]) f.block(u + s * (half - .02) - .02, u + s * (half - .02) + .02, y + v, y + v + .04, 0, .72); }
  for (let i = 0; i <= count; i++) { const v = u - half + 2 * half * i / count; f.block(v - .012, v + .012, y + .04, y + 1, .69, .715); }
}

function slab(kit: MeshKit, at: At, ring: readonly P[], y0: number, y1: number, paint: string) {
  kit.material = paint; const p = (y: number) => ring.map(([s, t]) => at(s, t, y)); kit.quad(...p(y1) as [Vector3, Vector3, Vector3, Vector3], UP); kit.quad(...p(y0) as [Vector3, Vector3, Vector3, Vector3], UP.clone().negate()); skirt(kit, at, ring, ring, y0, y1, paint);
}
function skirt(kit: MeshKit, at: At, low: readonly P[], high: readonly P[], y0: number, y1: number, paint: string) {
  kit.material = paint; const c = at((low[0][0] + low[2][0]) / 2, (low[0][1] + low[2][1]) / 2, y0 - 1);
  low.forEach((p, i) => { const j = (i + 1) % low.length, a = at(p[0], p[1], y0), b = at(low[j][0], low[j][1], y0), out = a.clone().add(b).multiplyScalar(.5).sub(c); kit.quad(a, b, at(high[j][0], high[j][1], y1), at(high[i][0], high[i][1], y1), out); });
}
function stack(kit: MeshKit, at: At, [s0, t0, s1, t1]: number[], y0: number, y1: number, wall: string, trim: string) {
  const ring = (g: number): P[] => [[s0 - g, t0 - g], [s1 + g, t0 - g], [s1 + g, t1 + g], [s0 - g, t1 + g]]; slab(kit, at, ring(0), y0, y1 - .2, wall); slab(kit, at, ring(.1), y1 - .2, y1 - .08, trim); slab(kit, at, ring(-.05), y1 - .08, y1, 'dark');
}

/** Steep slate below, flat tiles above; dormers with stone fronts and round heads on the three free sides. */
function mansard(kit: MeshKit, at: At, detail: Detail, trim: string, front: number[], sides: number[], rear: number[]) {
  const box = (d: number): P[] => [[M.s0 + d, M.t0 + d], [M.s1 - d, M.t0 + d], [M.s1 - d, M.t1 - d], [M.s0 + d, M.t1 - d]], low = box(-.1), high = box(INSET);
  skirt(kit, at, low, high, EAVES - .02, BREAK, 'slate'); slab(kit, at, box(INSET - .12), BREAK - .02, BREAK + .1, 'lead');
  const [a, b, c, d] = box(INSET - .12).map(([s, t]) => at(s, t, BREAK + .1)), s = (M.s0 + M.s1) / 2, half = (M.s1 - M.s0) / 2 - INSET, p = at(s, M.t0 + INSET + half, RIDGE), q = at(s, M.t1 - INSET - half, RIDGE); kit.material = 'tile';
  kit.tri(a, b, p, UP); kit.quad(b, c, q, p, UP); kit.tri(c, d, q, UP); kit.quad(d, a, p, q, UP);
  const n = detail ? 3 : 7, mid = (M.t0 + M.t1) / 2, face = (s0: number, t0: number, ds: number, dt: number) => { const o = at(s0, t0, 0), e = at(s0 + ds, t0 + dt, 0).sub(o); return facade(kit, o.x, o.z, e.x, e.z); };
  const list: Facade[] = [...front.map((v) => face(v, M.t0 + .12, 0, -1)), ...sides.map((u) => face(M.s0 + .12, mid - u, -1, 0)), ...rear.map((u) => face(s - u, M.t1 - .12, 0, 1))];
  for (const f of list) {
    const o: Opening = { u: 0, half: .42, y0: EAVES + .2, spring: EAVES + 1.65, rise: .2 }, top = EAVES + 2.15;
    kit.material = trim; f.wall(-.7, .7, EAVES - .02, top, [o], n, detail === 2 ? { back: 'glass', depth: .02 } : { depth: .16, reveal: trim, back: 'glass' });
    f.block(-.8, .8, top, top + .14, -1, .1); for (const v of [-1, 1]) kit.quad(f.at(v * .7, EAVES, 0), f.at(v * .7, top, 0), f.at(v * .7, top, -1), f.at(v * .7, EAVES, -1), f.at(v, 0, 0).sub(f.at(0, 0, 0)));
    if (detail) continue;
    f.surround(o, .14, .06, n); for (const v of [-1, 1]) { f.block(v * .72 - .1, v * .72 + .1, EAVES, EAVES + .35, 0, .12); f.block(v * .62 - .1, v * .62 + .1, top - .25, top + .05, 0, .14); }
    kit.material = 'white'; f.block(-.035, .035, o.y0, archAt(o, n, 0), -.16, -.1); f.block(-.42, .42, o.y0, o.y0 + .08, -.16, -.1); f.block(-.42, .42, o.spring - .33, o.spring - .27, -.16, -.1);
  }
}

/** The raised walk before the front with its balustrade, and the steps down to the garden. */
function terrace(kit: MeshKit, at: At, run: Run, land: (s: number, t: number) => number, door: number, trim: string, detail: Detail) {
  const s0 = -1, s1 = 12.6, t0 = -3, half = 1.45, y = FLOOR - .02, gate = [door - half, door + half];
  kit.material = 'plaster'; for (const [a, b] of [[[M.s0, 0], [s0, 0]], [[s0, 0], [s0, t0]], [[s0, t0], [s1, t0]], [[s1, t0], [s1, -1.3]]] as [P, P][]) { const { f, l } = run(a, b); f.panel(-l, l, 154, y - .15, 0); kit.material = trim; f.block(-l - .08, l + .08, y - .15, y, 0, .08); kit.material = 'plaster'; }
  kit.material = 'slabPale'; kit.quad(at(s0, t0, y), at(s1, t0, y), at(s1, 0, y), at(s0, 0, y), UP);
  for (const [a, b] of [[[s0, 0], [s0, t0]], [[s0, t0], [gate[0], t0]], [[gate[1], t0], [s1, t0]], [[s1, t0], [s1, -1.35]]] as [P, P][]) balustrade(kit, run(a, b), y, .9, trim, detail);
  const base = land(door, t0 - 2), count = Math.max(1, Math.min(12, Math.round((y - base) / .165))), { f } = run([gate[0], t0], [gate[1], t0]), rise = (y - base) / count, deep = .31; kit.material = 'stoneOld';
  if (detail === 2) { f.block(-half, half, base - .3, y - rise, 0, count * deep * .6); return; }
  for (let i = 1; i < count; i++) f.block(-half + .2, half - .2, i === count - 1 ? base - .4 : y - (i + 1) * rise - .02, y - i * rise, 0, i * deep);
  const end = (count - 1) * deep + .15; kit.material = trim;
  for (const s of [-1, 1]) {
    const x = (v: number) => s * (half - v), q = (v: number, up: number, d: number) => f.at(x(v), up, d), out = f.at(s, 0, 0).sub(f.at(0, 0, 0));
    for (const [v, dir] of [[0, out], [.24, out.clone().negate()]] as const) kit.quad(q(v, base - .4, 0), q(v, base - .4, end), q(v, base + .9, end), q(v, y + .9, 0), dir);
    kit.quad(q(0, y + .9, 0), q(.24, y + .9, 0), q(.24, base + .9, end), q(0, base + .9, end), UP); f.block(Math.min(x(-.06), x(.3)), Math.max(x(-.06), x(.3)), base - .4, base + 1.05, end - .05, end + .3);
  }
}
