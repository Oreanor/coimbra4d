import { Vector3 } from 'three';
import type { CompoundRoof, House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress, type Front } from './castro479.ts';
import { d, roll, w } from './flores483.ts';
import { bars, planes } from './manuel512.ts';
import { garden, sheet } from './milagreLane552.ts';
import { layTiles } from './roofTiles.ts';
import { onFloor } from './sameFloor.ts';

// Praceta José de Campos Contente, 2026 (ticket 559): the three rows of flats round the square, the two corner blocks at its north end, the low houses and garages at its south end.
// Fronts off the Street View of October 2020, January 2023 and June 2026, scaled by the corners of the plots; roofs and eaves off the laser of 2024.
// See dossiers/today/praceta-jose-de-campos-contente/559.md. Metres along a wall from its left end, heights over the floor of the storey.
type Arg = Parameters<NonNullable<Front['draw']>>[0];
type Wall = ReturnType<Arg['side']>;
type Kit = Arg['kit'];
const none: Hole[][] = [[], [], [], []];
const gate = (u: number, half: number, top: number, colour: string): Hole => d(u, half, top, { blind: true, colour });
/** How far the blind of a window is let down: the days of the pictures, no two alike. */
const drop = (i: number, j: number) => [1, .55, .3, .85, 1, .45, .7][(i * 3 + j * 2) % 7];
/** The same for 756, whose white blinds are lost on its white walls when they are all the way down. */
const half = (i: number, j: number) => [.6, .35, .2, .5, .7, .3, .45][(i * 3 + j * 2) % 7];

// --- the flats: one drawing for the seven blocks round the square ---
type Flat = { /** windows at the ends and balconies, from the middle of the front */ a: number; b: number; wall: string; tile: string; foot?: string; under: string; over: string; rough: string; frame: string; zigzag?: true; /** the rough band runs the whole front, not only under the windows at the ends */ belt?: true };
const YELLOW: Flat = { a: 7.05, b: 3.1, wall: 'limeHoney', tile: 'azulejo', foot: 'rubbleGrey', under: 'pink', over: 'pink', rough: 'limeAsh', frame: 'white', zigzag: true, belt: true };
const PEACH: Flat = { a: 6.6, b: 2.95, wall: 'limeApricot', tile: 'mosaicGrey', under: 'limeCoral', over: 'limeCoral', rough: 'limeIce', frame: 'panelBrown' };
const CREAM: Flat = { a: 6.9, b: 3.2, wall: 'limeFaint', tile: 'mosaicSand', under: 'white', over: 'white', rough: 'limeCream', frame: 'panelBrown' };
/** Storey `i` of the front to the square: two windows at the ends, two behind the balconies, the way in between them at the foot. */
const square = (q: Flat, l: number, i: number, door = 'limeUltra', sill = .95): Hole[] => {
  const c = l / 2, blind = (u: number, half: number, y0: number, j: number) => roll(u, half, y0, 2.2, drop(i, j), { frame: q.frame });
  const mid = (u: number, j: number) => i ? d(u, .7, 2.25, { glazed: true, colour: q.frame }) : blind(u, .78, .8, j);
  return [blind(c - q.a, .78, .95, 0), mid(c - q.b, 1), ...(i ? [] : [d(c, .7, 2.2, { glazed: true, colour: door })]), mid(c + q.b, 2), blind(c + q.a, .78, i ? .95 : sill, 3)];
};
/** What stands on that front. `v` are the floors from the ground storey up, `eaves` the top of the wall. */
const drawSquare = (kit: Kit, f: Wall, q: Flat, v: readonly number[], eaves: number, detail: number) => {
  const c = f.l / 2;
  v.forEach((y, i) => {
    const top = v[i + 1] ?? eaves - .25;
    for (const s of [-1, 1]) {
      const a = c + s * q.a, b = c + s * q.b;
      kit.material = q.under; f.block(a - .78, a + .78, y + .32, y + .94, 0, .03); if (!i) f.block(b - .78, b + .78, y + .2, y + .79, 0, .03);
      kit.material = q.over; for (const u of [a, b]) f.block(u - .78, u + .78, y + 2.24, Math.min(y + 2.52, top - .02), 0, .03);
      if (i) { kit.material = q.rough; f.block(Math.max(.05, a - 1.05), Math.min(f.l - .05, a + 1.05), y - .28, y + .31, 0, .1); }
      for (const [x0, x1] of [[b - 1.9, b - .8], [b + .8, b + 1.9]]) {
        kit.material = !i && q.foot ? q.foot : q.tile; f.block(x0, x1, y + .02, Math.min(y + 2.52, top - .02), 0, .035);
        if (detail || !i && q.foot) continue;
        // rows of white between the blue, or the joints of the patterned tiles
        kit.material = q.zigzag ? 'white' : q.tile === 'mosaicSand' ? 'mosaicUmber' : 'limeAsh';
        for (let t = y + .96, n = 0; t < y + 2.45; t += .2, n++) for (let u = x0 + .03 + (n % 2) * .11; u + .11 < x1; u += .22) f.panel(u, u + (q.zigzag ? .11 : .17), t, t + (q.zigzag ? .11 : .03), .04);
      }
      if (!i) continue;
      // the balcony: a slab, a low wall along its edge, a rail over it
      kit.material = q.rough === 'limeIce' ? 'white' : 'limeAsh'; f.slab(b - 2.55, b + 2.55, y - .15, y, 0, 1); f.slab(b - 2.55, b + 2.55, y, y + .3, .92, 1); for (const u of [b - 2.55, b + 2.47]) f.slab(u, u + .08, y, y + .3, 0, .92);
      kit.material = 'iron'; bars(kit, f, b - 2.5, b + 2.5, y + .33, y + .98, .97, .13, detail);
    }
  });
  if (q.belt) for (const y of v.slice(1)) { kit.material = q.rough; f.block(c - q.a - 1.05, c + q.a + 1.05, y - .28, y, 0, .1); for (const [x0, x1] of [[c - q.a + 1.05, c - q.b - .8], [c - q.b + .8, c + q.b - .8], [c + q.b + .8, c + q.a - 1.05]]) f.block(x0, x1, y, y + .31, 0, .1); }
  kit.material = q.over; f.block(c - .78, c + .78, v[0] + 2.24, v[0] + 2.52, 0, .03);
  kit.material = 'white'; for (const s of [-1, 1]) f.block(c + s * (q.a - 1.2) - .05, c + s * (q.a - 1.2) + .05, v[0], eaves - .1, 0, .1);
  kit.material = q.rough === 'limeIce' ? 'limeIce' : 'limeAsh'; for (const [x0, x1] of [[0, c - .74], [c + .74, f.l]]) f.block(x0, x1, v[0] - .6, v[0] + .2, 0, .05);
};
/** The two small lights of the stairs on each storey of a gable, in a painted strip. */
const lights = (u: number): Hole[] => [w(u - .55, .34, 1.2, 1.9, { pane: 'plain', frame: 'panelBrown' }), w(u + .55, .34, 1.2, 1.9, { pane: 'plain', frame: 'panelBrown' })];
const gable = (u: number, n = 4): Hole[][] => Array.from({ length: n }, () => lights(u));
const strip = (kit: Kit, f: Wall, u: number, from: number, to: number, colour: string) => { kit.material = colour; for (const [a, b] of [[u - 1.15, u - .9], [u - .2, u + .2], [u + .9, u + 1.15]]) f.block(a, b, from, to, 0, .02); };
/** A strip of the roof past the walls: laid in tiles from near by, pale below. */
export const lip = (kit: Kit, f: Wall, c: readonly (readonly [number, number, number])[], detail: number) => {
  const p = c.map(([u, out, t]) => { const [x, z] = f.point(u, out); return new Vector3(x, t, z); });
  kit.material = 'tile'; if (detail) kit.quad(p[0], p[1], p[2], p[3], new Vector3(0, 1, 0)); else layTiles(kit, [p]);
  kit.material = 'limeAsh'; const q = p.map(v => v.clone().setY(v.y - .03)); kit.quad(q[0], q[1], q[2], q[3], new Vector3(0, -1, 0));
};
/** The roof runs out past the walls, tiles over a pale soffit. `rise` is its fall a metre, `a` and `b` how far it goes past the ends of the wall. */
const eave = (kit: Kit, f: Wall, y: number, rise: number, detail: number, out = .6, a = 0, b = 0) => {
  const low = y - out * rise; lip(kit, f, [[-a, -.05, y + .05 * rise + .03], [f.l + b, -.05, y + .05 * rise + .03], [f.l + b, out, low + .03], [-a, out, low + .03]], detail);
  kit.material = 'limeAsh'; f.slab(-a, f.l + b, low - .14, low + .02, out - .06, out);
};
/** The same along the two slopes of a gable, from the height of each wall to the ridge. */
const verge = (kit: Kit, f: Wall, left: number, at: number, top: number, right: number, detail: number, out = .4) => {
  for (const [u0, y0, u1, y1] of [[0, left, at, top], [at, top, f.l, right]]) {
    lip(kit, f, [[u0, -.35, y0 + .03], [u1, -.35, y1 + .03], [u1, out, y1 + .03], [u0, out, y0 + .03]], detail);
    const at = (u: number, y: number) => { const [x, z] = f.point(u, out); return new Vector3(x, y, z); }, [p, q] = [f.point(0, 0), f.point(0, 1)];
    kit.material = 'limeAsh'; for (const way of [1, -1]) kit.quad(at(u0, y0 - .16), at(u1, y1 - .16), at(u1, y1 + .03), at(u0, y0 + .03), new Vector3((q[0] - p[0]) * way, 0, (q[1] - p[1]) * way));
  }
};
/** Chimneys off the laser and the orthophoto of 2025: middle, half sizes along x and z, top; a dark slab over each. The foot is in the roof. */
export const chimneys = (kit: Kit, list: readonly (readonly [number, number, number, number, number])[]) => {
  for (const [x, z, a, b, top] of list) { garden(kit, [[x - a, z, top - .14, top - 2.6], [x + a, z, top - .14, top - 2.6]], b, 'limeAsh'); garden(kit, [[x - a - .07, z, top, top - .12], [x + a + .07, z, top, top - .12]], b + .07, 'terracottaBrown'); }
};

/** Storey `i` over the garages on the yard side: two flats about a pink box, each with a balcony and three windows. */
const yardSide = (l: number, i: number): Hole[] => {
  const c = l / 2, out: Hole[] = [];
  for (const [j, u] of [-7, -5.15, -3.35, 3.35, 5.15, 7].entries()) out.push(roll(c + u, Math.abs(u) < 4 ? .46 : .66, .95, 2.2, drop(i, j), { frame: 'panelBrown' }));
  return [...out.slice(0, 3), d(c - 1.55, .5, 2.2, { glazed: true, colour: 'white' }), d(c + 1.55, .5, 2.2, { glazed: true, colour: 'white' }), ...out.slice(3)];
};
const drawYard = (kit: Kit, f: Wall, v: readonly number[], eaves: number, box: string, detail: number) => {
  const c = f.l / 2;
  v.forEach((y, i) => {
    const roof = v[i + 1] ?? eaves - .05;
    kit.material = box; f.slab(c - .72, c + .72, y - .1, roof - .1, 0, 1);
    for (const s of [-1, 1]) {
      const a = Math.min(c + s * .72, c + s * 2.35), b = a + 1.63;
      kit.material = 'limeAsh'; f.slab(a, b, y - .16, y, 0, 1); kit.material = 'iron'; bars(kit, f, a + .03, b - .03, y + .06, y + .95, .97, .13, detail);
      // most of the balconies are glazed in
      if ((i + (s > 0 ? 1 : 0)) % 3 === 2) continue;
      kit.material = 'glass'; f.slab(a + .03, b - .03, y + .95, roof - .2, .9, .93); f.slab(s > 0 ? b - .05 : a + .02, s > 0 ? b - .02 : a + .05, y + .95, roof - .2, 0, .9);
      kit.material = i % 2 ? 'dark' : 'white'; for (const u of [a, (a + b) / 2, b - .06]) f.slab(u, u + .06, y, roof - .15, .9, .97); for (const t of [y + .95, roof - .2]) f.slab(a, b, t, t + .05, .9, .97);
    }
  });
};

/** A block of the square with its gardens: the front, the back, the gable if it has one. */
const flats = (q: Flat, floors: number[], eaves: number, at: { front: number; back: number; gable?: number; /** middle of the strip of the stairs in the gable, where it is not in the middle of the wall */ stair?: number; l: number; depth: number; strip?: string; garages?: true; plain?: number[]; /** the fall of the two slopes, front and back, and the ridge */ fall: [number, number]; ridge: number; /** top of the back wall, where the roof comes down lower there */ yard?: number; stacks: readonly (readonly [number, number, number, number, number])[]; /** sill of the last window at the foot, where the ground climbs to it */ sill?: number }, more?: Front['draw']): Front => {
  const low = at.garages ? 1 : 0, n = floors.length - low, pad: Hole[][] = low ? [[]] : [];
  return { floors,
    rows: { [at.front]: [...pad, ...Array.from({ length: n }, (_, i) => square(q, at.l, i, q === PEACH && at.gable === 1 ? 'blueSteel' : q === PEACH ? 'timberDark' : 'limeUltra', at.sill))],
      [at.back]: at.garages ? [[-6.3, -2.1, 2.1, 6.3].map((u, j) => gate(at.l / 2 + u, 1.2, 2.05, j % 2 ? 'panelBrown' : 'terracottaBrown')), ...[0, 1, 2].map(i => yardSide(at.l, i))] : Array.from({ length: n }, (_, i) => yardSide(at.l, i)),
      ...(at.gable !== undefined && { [at.gable]: [...pad, ...gable(at.stair ?? at.depth / 2, n)] }), ...Object.fromEntries((at.plain ?? []).map(k => [k, none])) },
    look: { wall: q.wall, band: q.wall, wide: .04, frame: q.frame },
    draw: x => {
      const { kit, side, levels, detail } = x, top = eaves, yard = at.yard ?? top;
      drawSquare(kit, side(at.front), q, levels.slice(low), top, detail);
      drawYard(kit, side(at.back), levels.slice(low), yard, at.garages ? 'pink' : 'white', detail);
      if (at.gable !== undefined) { const g = side(at.gable); strip(kit, g, at.stair ?? at.depth / 2, levels[low] - .3, top + .3, at.strip ?? 'white'); if (q === CREAM) { kit.material = 'white'; g.block(0, g.l, levels[1] - .08, levels[1] + .05, 0, .03); }
        // (the front lies to the left of the gable when it comes before it round the plot)
        const before = at.gable === (at.front + 1) % 4, [left, right] = before ? [top, yard] : [yard, top]; verge(kit, g, left, Math.min(Math.max((at.ridge - left) / at.fall[before ? 0 : 1], 1), g.l - 1), at.ridge, right, detail); }
      const ends = (k: number): [number, number] => [at.gable === (k + 1) % 4 ? .4 : 0, at.gable === (k + 3) % 4 ? .4 : 0];
      eave(kit, side(at.front), top, at.fall[0], detail, .6, ...ends(at.front)); eave(kit, side(at.back), yard, at.fall[1], detail, .6, ...ends(at.back));
      chimneys(kit, at.stacks);
      more?.(x);
    } };
};

export const hedge = (kit: Kit, line: readonly (readonly [number, number, number, number])[], half = .35) => garden(kit, line, half, 'hedge');
/** A gate or a fence of upright bars between two points of the town. */
export const fence = (kit: Kit, a: P, b: P, foot: number, top: number, colour: string, detail: number) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (t: number): [number, number] => [a[0] + (b[0] - a[0]) * t / l, a[1] + (b[1] - a[1]) * t / l];
  const bar = (t0: number, t1: number, y0: number, y1: number) => { const [p, q] = [at(t0), at(t1)]; garden(kit, [[p[0], p[1], y1, y0], [q[0], q[1], y1, y0]], .02, colour); };
  bar(0, l, top - .05, top); bar(0, l, foot + .1, foot + .15);
  for (let t = 0; t < l; t += detail ? .9 : .16) bar(t, Math.min(l, t + .03), foot, top);
};
/** A tall limewashed chimney in the front wall, narrower to the top, with two pointed hoods on it. */
const stack = (kit: Kit, f: Wall, a: number, b: number, foot: number, top: number) => {
  const neck = top - .5, m = (a + b) / 2, half = (b - a) / 2 - .12, out = new Vector3(f.point(0, 1)[0] - f.point(0, 0)[0], 0, f.point(0, 1)[1] - f.point(0, 0)[1]), along = new Vector3(f.point(1, 0)[0] - f.point(0, 0)[0], 0, f.point(1, 0)[1] - f.point(0, 0)[1]);
  const at = (u: number, d: number, y: number) => { const [x, z] = f.point(u, d); return new Vector3(x, y, z); };
  kit.material = 'limeAsh'; f.slab(a, b, foot, neck - 1.5, -.45, .12); f.slab(m - half, m + half, neck - 1.5, neck, -.45, .12);
  for (const s of [-1, 1]) kit.quad(at(m + s * (half + .12), .12, neck - 1.5), at(m + s * half, .12, neck - 1.1), at(m + s * half, -.45, neck - 1.1), at(m + s * (half + .12), -.45, neck - 1.5), along.clone().multiplyScalar(s).setY(.3));
  for (const [p, q] of [[m - half, m - .01], [m + .01, m + half]]) {
    const c = (p + q) / 2; kit.material = 'limeSmoke';
    for (const [d, way] of [[.12, 1], [-.45, -1]]) kit.quad(at(p, d, neck), at(q, d, neck), at(c + .01, d, top), at(c - .01, d, top), out.clone().multiplyScalar(way));
    kit.quad(at(p, .12, neck), at(c, .12, top), at(c, -.45, top), at(p, -.45, neck), along.clone().multiplyScalar(-1).setY(.4)); kit.quad(at(q, .12, neck), at(c, .12, top), at(c, -.45, top), at(q, -.45, neck), along.clone().setY(.4));
    kit.material = 'dark'; kit.quad(at(p + .09, .13, neck + .03), at(q - .09, .13, neck + .03), at(c + .01, .13, top - .12), at(c - .01, .13, top - .12), out);
  }
};
const shutters = (u: number, half = .42): Hole => w(u, half, .95, 2.05, { pane: 'plain', rollerDrop: 1, rollerFinish: 'doorGreen', frame: 'doorGreen' });

// --- 756: a balcony round each corner of the gables, one slab a storey: a blind breast and a low rail on it ---
const BAY = 1.25, BREAST = .57;
const corner = (kit: Kit, f: Wall, u0: number, u1: number, g: Wall, v0: number, v1: number, y: number, detail: number) => {
  kit.material = 'limeAsh';
  for (const [x, a, b] of [[f, u0, u1], [g, v0, v1]] as const) { x.slab(a, b, y - .16, y, 0, BAY); x.slab(a, b, y, y + BREAST, BAY - .1, BAY); const end = a < 0 ? b - .1 : a; x.slab(end, end + .1, y, y + BREAST, 0, BAY - .1); }
  kit.material = 'iron'; for (const [x, a, b] of [[f, u0, u1], [g, v0, v1]] as const) bars(kit, x, a, b, y + BREAST + .03, y + .95, BAY - .03, .13, detail);
};
/** A glazed bay hung on the wall over the ground storey: a box from `under` to the roof, a window the width of it on each of the floors `v`, the roof run on over it. `top` is the height of the roof at the wall. */
const hung = (kit: Kit, f: Wall, a: number, b: number, v: readonly number[], under: number, top: number, rise: number, detail: number, out = 1.4) => {
  const low = top - out * rise - .05, at = (u: number, o: number, y: number) => { const [x, z] = f.point(u, o); return new Vector3(x, y, z); }, p = at(0, 0, 0), along = at(1, 0, 0).sub(p);
  kit.material = 'limeOld'; f.slab(a, b, under, low, 0, out);
  kit.material = 'white';
  for (const [u, s] of [[a, -1], [b, 1]] as const) { f.slab(s < 0 ? u - .02 : u, s < 0 ? u : u + .02, under, low, 0, out + .02); kit.quad(at(u + s * .02, 0, low), at(u + s * .02, out, low), at(u + s * .02, .01, top - .05), at(u + s * .02, 0, top - .05), along.clone().multiplyScalar(s)); }
  f.slab(a, b, under - .06, under, 0, out + .03);
  for (const y of v) {
    const l = a + .2, r = b - .2, foot = y + .75, head = y + 2.35;
    kit.material = 'glass'; f.slab(l, r, foot, head, out, out + .015);
    kit.material = 'limeAsh'; f.slab(l - .05, r + .05, foot - .07, foot, out, out + .09); f.slab(l - .05, r + .05, head, head + .05, out, out + .06); f.slab(l, r, head - .58, head - .53, out, out + .045);
    for (let i = 0; i <= 3; i++) { const u = l + (r - l - .05) * i / 3; f.slab(u, u + .05, foot, head, out, out + .05); }
  }
  eave(kit, f, top, rise, detail, out + .35, .3 - a, b + .3 - f.l);
  // a board closes each end of that roof, between the tiles and the soffit
  const far = out + .35, edge = top - far * rise + .03; kit.material = 'limeAsh';
  for (const [u, s] of [[a - .3, -1], [b + .3, 1]] as const) for (const way of [1, -1]) kit.quad(at(u + s * .01, 0, top - .14), at(u + s * .01, far, edge - .17), at(u + s * .01, far, edge + .01), at(u + s * .01, 0, top + .04), along.clone().multiplyScalar(way));
};
/** The eaves of a wall between its hung bays, from `a` to `b` along it. */
const between = (kit: Kit, f: Wall, y: number, rise: number, detail: number, a: number, b: number, out = .5) => eave(kit, f, y, rise, detail, out, -a, b - f.l);
// The two halves step at x -1154.4; the walls stand back of the bays, which hang over the beds on the north and over the ramp on the south.
const LOW: P[] = [[-1142, 1023.7], [-1142, 1010.7], [-1145.4, 1010.7], [-1145.4, 1010], [-1154.4, 1010], [-1154.4, 1014], [-1151, 1014], [-1151, 1019.8], [-1157.6, 1019.8], [-1157.6, 1023.7]];
const HIGH: P[] = [[-1166, 1010], [-1166, 1023.7], [-1157.6, 1023.7], [-1157.6, 1019.8], [-1151, 1019.8], [-1151, 1014], [-1154.4, 1014], [-1154.4, 1010]];
const WHOLE: P[] = [...LOW.slice(0, 5), ...HIGH.slice(0, 3)];

const fronts = new Map<number, Front>([
  // 2309 and 2134. The east row, yellow: garages and balconies to the yard, blue and white tiles to the square.
  [150362838, flats(YELLOW, [2.6, 2.7, 2.75, 3.3], 108.2, { front: 0, back: 2, l: 16.9, depth: 10.9, garages: true, fall: [.36, .35], ridge: 109.95, yard: 107.85, stacks: [[-1105.6, 1060.7, .8, .3, 110.25], [-1110, 1055.9, .4, .25, 110.5]] })],
  [557346624, flats(YELLOW, [2.6, 2.75, 2.75, 3.3], 109.4, { front: 0, back: 2, gable: 1, l: 17.7, depth: 10.9, strip: 'pink', stair: 4.6, garages: true, fall: [.38, .35], ridge: 111.15, yard: 108.93, stacks: [[-1112.6, 1072.2, .25, .25, 112.3], [-1109.9, 1072.2, .4, .25, 111.6], [-1106.7, 1077.7, .35, .35, 111.5]] }, ({ kit, side, detail }) => {
    // the gable: the strip of the stairs is pink, and so is the wedge from it up to the corner of the front
    const g = side(1), at = (u: number, y: number) => { const [x, z] = g.point(u, .03); return new Vector3(x, y, z); };
    kit.material = 'pink'; kit.quad(at(.1, 109.3), at(3.65, 109.6), at(3.65, 110.72), at(.1, 109.4), new Vector3(0, 0, 1));
    kit.quad(at(3.45, 109.3), at(5.75, 109.3), at(5.75, 110.7), at(4.6, 111.1), new Vector3(0, 0, 1)); kit.quad(at(3.45, 109.3), at(4.6, 111.1), at(3.6, 110.7), at(3.45, 110.6), new Vector3(0, 0, 1));
    // the gardens down the street: a gate, a hedge on a low wall, a fence, the long grey wall to the corner
    fence(kit, [-1113.7, 1085.8], [-1113.7, 1087.9], 99.5, 100.75, 'iron', detail);
    garden(kit, [[-1113.7, 1087.9, 100.55, 99.4], [-1113.7, 1092.1, 100.95, 99.8]], .1, 'limeGrey'); hedge(kit, [[-1113.3, 1088.1, 101.35, 100.1], [-1113.3, 1091.9, 101.75, 100.3]]);
    fence(kit, [-1113.8, 1092.1], [-1113.9, 1097.5], 100.2, 101.5, 'iron', detail);
  })],
  // 1814 and 1705. The west row, peach: grey tiles and coral panels on all four storeys.
  [1582630080, flats(PEACH, [2.7, 2.7, 2.7, 3.35], 109.1, { front: 0, back: 2, gable: 1, l: 17.3, depth: 12.7, strip: 'limeIce', fall: [.31, .325], ridge: 111, yard: 108.87, stacks: [[-1151.4, 1044.2, .28, .7, 111.5]] }, ({ kit }) => {
    garden(kit, [[-1142.7, 1030.6, 97.55, 96.3], [-1150, 1029.7, 98.5, 97], [-1157.7, 1028.6, 99.4, 97.9]], .14, 'rubbleGrey');
  })],
  [602120245, flats(PEACH, [2.7, 2.65, 2.65, 3.4], 110.35, { front: 2, back: 0, gable: 1, l: 17.8, depth: 12.7, strip: 'limeIce', fall: [.32, .33], ridge: 112.4, stacks: [[-1151.9, 1061.3, .28, .7, 112.65]] })],
  // 1780 and 1795. The south row, cream: patterned tiles, white panels, blue doors.
  [1677248167, flats(CREAM, [2.6, 2.55, 2.6, 3.05], 111.1, { front: 1, back: 3, gable: 0, l: 17.4, depth: 12.6, fall: [.35, .35], ridge: 113.35, stacks: [[-1134.9, 1092, .45, .45, 113.6], [-1139.8, 1088, .22, .4, 113.5], [-1139.8, 1091.5, .22, .4, 113.3]] })],
  [1309126636, flats(CREAM, [2.6, 2.6, 2.6, 3], 112.15, { front: 0, back: 2, gable: 1, l: 17.7, depth: 12.6, sill: 1.3, fall: [.335, .335], ridge: 114.25, stacks: [[-1152, 1084.2, .25, .45, 114], [-1157, 1085.9, .25, .45, 114], [-1151.7, 1087.6, .3, .3, 115.3], [-1151.8, 1091.5, .45, .45, 115.3], [-1157, 1091.2, .22, .4, 114.2]] })],

  // 3123. The terracotta block at the corner: white panels round its corners with small balconies, long lights of the stairs in the gable.
  [1433475617, { floors: [3.05, 2.75, 2.75, 2.95],
    rows: {
      0: [[], ...[0, 1, 2].map(i => [roll(.75, .42, .9, 2.2, drop(i, 1)), w(7.1, 1.15, 1.25, 1.85, { grid: [3, 1] }), w(9.7, .3, 1.15, 1.85, { pane: 'plain' }), roll(12.6, .42, .9, 2.2, drop(i, 3))])],
      1: [[w(1.15, .75, 1.1, 2.3, { pane: 'plain' }), d(4.9, .5, 2.2, { blind: true, colour: 'white' }), w(8.9, .6, 1.2, 2.1, { pane: 'plain' })], ...[0, 1, 2].map(i => [roll(1.05, .65, .9, 2.2, drop(i, 0)), d(4.9, .5, 2.25, { glazed: true, colour: 'white' }), roll(9.1, .65, .9, 2.2, drop(i, 2))])],
      3: [[gate(3, .95, 2.3, 'green'), d(5.1, .5, 2.2, { colour: 'dark', blind: true }), d(8.7, .6, 2.2, { glazed: true, colour: 'dark' })], ...[0, 1, 2].map(i => [d(3.5, .42, 2.25, { glazed: true, colour: 'white' }), i === 1 ? d(5, .42, 2.25, { glazed: true, colour: 'white' }) : roll(5, .42, .1, 2.25, 1), roll(9.1, .6, .9, 2.2, drop(i, 4))])], 2: none },
    look: { wall: 'limeTerra', band: 'limeTerra', wide: .04, frame: 'white' },
    draw: ({ kit, side, levels, detail }) => {
      const g = side(0), s = side(1), n = side(3), eaves = 106.5;
      for (const [f, spans] of [[g, [[0, 1.45], [11.75, g.l]]], [s, [[0, 1.95], [7.95, s.l]]], [n, [[8.25, n.l]]]] as const) {
        kit.material = 'white'; f.block(0, f.l, levels[1] - .7, levels[1] - .12, 0, .04);
        for (const [a, b] of spans) for (let i = 1; i < 4; i++) {
          const y = levels[i], up = levels[i + 1] ?? eaves;
          kit.material = 'white'; f.block(a, b, y + 2.24, i < 3 ? up - .1 : eaves - .1, 0, .06); f.block(a, b, y - .12, y, 0, .5); f.block(a, b, y, y + .88, 0, .06);
          kit.material = 'ironWhite'; bars(kit, f, a, b, y + .04, y + .55, .47, .13, detail);
        }
      }
      // rails before the French windows
      kit.material = 'ironWhite'; for (let i = 1; i < 4; i++) { bars(kit, s, 4.3, 5.5, levels[i] + .05, levels[i] + 1, .1, .12, detail); for (const u of [3.5, 5]) bars(kit, n, u - .5, u + .5, levels[i] + .05, levels[i] + 1, .1, .12, detail); }
      // the white field under the verge of the gable
      const at = (u: number, y: number) => { const [x, z] = g.point(u, .03); return new Vector3(x, y, z); }; kit.material = 'white'; kit.quad(at(1.3, 105.95), at(11.75, 107.15), at(7.15, 108.85), at(7, 108.85), new Vector3(-1, 0, 0)); kit.quad(at(.1, 106.35), at(1.3, 105.95), at(7.05, 108.8), at(7, 108.85), new Vector3(-1, 0, 0));
      chimneys(kit, [[-1120.3, 1021.8, .3, .6, 109.7]]); verge(kit, g, 106.45, 7.14, 109.02, 106.84, detail, .3); eave(kit, n, 106.45, .36, detail, .3, 0, .3); eave(kit, s, 106.84, .36, detail, .3, .3);
      // rough walls of the two yards below the street
      garden(kit, [[-1131, 1028.6, 97, 95], [-1131, 1036.6, 98.05, 95.5], [-1119, 1036.7, 97.1, 95]], .14, 'rubbleGrey'); garden(kit, [[-1130.85, 1031.5, 97.1, 95], [-1118.9, 1031.6, 96.4, 94.6]], .12, 'rubbleGrey');
    } }],

  // 756. The white block at the other corner, in two halves a little over a metre and a half apart: glazed bays hung over the ground storey, balconies round the corners, a shop under the gable.
  [1231741823, { parts: 'front', floors: [3.65, 2.7, 2.65, 3.12],
    rows: {
      0: [[w(3.4, 1.55, .25, 2.48, { pane: 'shop', own: true, colour: 'limeScarlet' }), w(7.1, 1.55, .25, 2.48, { pane: 'shop', own: true, colour: 'limeScarlet' })], ...[0, 1, 2].map(i => [roll(2.6, .6, .05, 2.2, half(i, 0)), roll(5, .55, .95, 2.2, half(i, 3)), roll(9, .55, .95, 2.2, half(i, 2)), roll(11.4, .6, .05, 2.2, half(i, 5))])],
      1: none, 2: none,
      // (the way in lies back in the wall between the two bays)
      3: [[w(1.65, .95, 2.4, 3.25, { grid: [2, 1] }), d(7.6, 1.1, 3.1, { glazed: true, colour: 'limeAsh', recess: 1.1 })], ...[0, 1, 2].map(i => [roll(5.2, .62, .8, 2.2, half(i, 1)), roll(7.6, .7, .8, 2.2, half(i, 4))])],
      4: [[w(2.3, .75, 4.15, 4.9, { pane: 'plain' })], ...[0, 1, 2].map(i => [roll(5.3, .65, .8, 2.2, half(i, 3)), roll(9.1, .65, .05, 2.2, half(i, 1))])],
      5: [[w(2.3, .7, 4.15, 4.9, { pane: 'plain' })], ...[0, 1, 2].map(i => [roll(5.4, .5, .95, 2.2, half(i, 2)), roll(11, .6, .05, 2.2, half(i, 6))])],
      6: [[], ...[0, 1, 2].map(i => [roll(1.7, .6, .05, 2.2, half(i, 5)), roll(5.6, .6, .95, 2.2, half(i, 0))])],
      7: [[w(5.8, .8, 2.2, 2.9, { pane: 'plain' }), w(10.4, 1.2, 2, 2.8, { grid: [3, 1] })], ...[0, 1, 2].map(i => [roll(5, .35, 1.1, 2.1, half(i, 1)), roll(6.7, .6, .95, 2.2, half(i, 4)), roll(14.3, .65, .05, 2.2, half(i, 3))])] },
    look: { wall: 'limeOld', band: 'limeOld', wide: .04, frame: 'limeAsh' },
    draw: ({ kit, side, levels, y, detail }) => {
      const e = side(0), n = side(1), m = side(3), high = side(4), g = side(5), back = side(6), s = side(7), up = [5.25, 7.95, 10.6].map(t => y + t), low = levels.slice(1, 4);
      for (const v of low) { corner(kit, e, -BAY, 6.5, s, 12.1, s.l + BAY, v, detail); corner(kit, e, 7.6, e.l + BAY, n, -BAY, n.l, v, detail); }
      for (const v of up) { corner(kit, g, -BAY, 4.3, high, 7.9, high.l + BAY, v, detail); corner(kit, g, 6.5, g.l + BAY, back, -BAY, 3.1, v, detail); }
      hung(kit, m, 0, 3.5, low, low[0] - .16, 108.62, .42, detail); hung(kit, high, .7, 4, up, up[0] - .16, 110.1, .44, detail);
      hung(kit, s, .1, 3.4, low, low[0] - .16, 108.71, .42, detail); hung(kit, s, 8.8, 12.1, low, low[0] - .16, 108.71, .42, detail);
      // smooth white strips beside the windows, rough cream under and over them
      kit.material = 'white'; for (const [f, v, top, spans] of [[m, low, 108.4, [[3.52, 4.4], [5.98, 6.75], [8.45, 9]]], [high, up, 109.9, [[4.02, 4.45], [6.1, 7.85]]]] as const) for (const [a, b] of spans) f.block(a, b, v[0] - .16, top, 0, .05);
      // the shop: a red board over two panes and a door, nothing written on it
      kit.material = 'limeScarlet'; e.block(1.8, 8.7, y + 2.5, y + 3.05, 0, .06);
      kit.material = 'limeSmoke'; for (const [a, b] of [[0, 1.8], [5, 5.5], [8.7, e.l]]) e.block(a, b, y - 1, y + .25, 0, .05);
      // small lights under the two ridges
      for (const [f, u, v] of [[e, 4.5, 109.05], [e, 7.5, 109.05], [g, 3.3, 110.3], [g, 7.9, 110.9]] as const) { kit.material = 'limeAsh'; f.block(u - .42, u + .42, v, v + .95, 0, .05); kit.material = 'glass'; f.block(u - .34, u + .34, v + .08, v + .87, .05, .06); }
      chimneys(kit, [[-1152, 1016.5, .8, .35, 114.9], [-1148.6, 1013.6, .5, .35, 112], [-1146.4, 1012.3, .4, .35, 111.2], [-1161.2, 1015, .35, .35, 113.2], [-1159.2, 1014.6, .22, .65, 113.35], [-1148.7, 1020.4, .7, .3, 112.1]]);
      // the eaves between the bays, each half at its own height
      between(kit, n, 108.91, .42, detail, -.4, n.l - .3, .6); between(kit, m, 108.62, .42, detail, 3.8, m.l); between(kit, high, 110.1, .44, detail, -.2, .4); between(kit, high, 110.1, .44, detail, 4.3, high.l + .4);
      between(kit, back, 110.35, .43, detail, -.4, back.l + .2, .6); between(kit, s, 108.71, .42, detail, 3.7, 8.5); between(kit, s, 108.71, .42, detail, 12.4, s.l + .4);
      verge(kit, e, 108.71, 6.74, 111.54, 108.91, detail); verge(kit, g, 110.1, 7.06, 113.2, 110.35, detail);
      // the first bed starts at the corner of the house and steps up the street to a gate; the second, with its hedge, runs on from there to a tall bush at the yard
      garden(kit, [[-1141.9, 1009.2, 97.1, 95], [-1144, 1007.6, 97.15, 95.1], [-1146.7, 1006.8, 97.25, 95.3]], .1, 'limeAsh'); garden(kit, [[-1146.7, 1006.8, 97.6, 95.3], [-1154.2, 1005.9, 97.95, 96]], .1, 'limeAsh');
      hedge(kit, [[-1143.6, 1009, 97.9, 96], [-1146.9, 1007.7, 98, 96.2]], .6); hedge(kit, [[-1148, 1007.5, 98.3, 96.4], [-1153.6, 1006.8, 98.6, 96.6]], .5);
      fence(kit, [-1154.2, 1005.85], [-1155.5, 1005.7], 96.9, 98.1, 'iron', detail);
      garden(kit, [[-1155.5, 1005.7, 98.6, 96.3], [-1167, 1005.1, 99.9, 97.4]], .12, 'limeAsh'); hedge(kit, [[-1155.8, 1006.3, 99.6, 96.6], [-1166, 1005.7, 100.7, 97.6]], .5); hedge(kit, [[-1165.6, 1005.8, 102.4, 97.8], [-1167, 1005.7, 102.2, 97.8]], .7);
      garden(kit, [[-1143.3, 1028, 96.8, 95.5], [-1155, 1026.9, 98.1, 97]], .1, 'limeAsh');
    } }],

  // 7849. The hut behind the two ramps.
  [1747986915, { floors: [2.5], rows: { 0: none, 1: none, 2: none, 3: [[w(1.2, .4, 1, 1.9, { pane: 'plain' }), d(3.2, .45, 2, { blind: true, colour: 'timberDark' })]] }, look: { wall: 'limeTerra', band: 'limeTerra', wide: .04, frame: 'white' } }],

  // 4907. The low café at the head of the square: an open front under an awning, a blank white board over it.
  [945885972, { floors: [3.3], rows: { 0: none, 2: none, 3: none, 1: [[w(1.9, 1, .35, 2.5, { pane: 'shop', own: true, colour: 'dark' }), d(3.5, .5, 2.5, { glazed: true, colour: 'dark' }), w(5.1, .9, .35, 2.5, { pane: 'shop', own: true, colour: 'dark' })]] },
    look: { wall: 'limeTerra', band: 'limeTerra', wide: .04, frame: 'dark' },
    draw: ({ kit, side, y }) => {
      const f = side(1);
      kit.material = 'white'; f.slab(-.1, f.l + .1, y + 2.95, y + 3.55, -.1, .08);
      sheet(kit, f, [[.3, .05, y + 2.55], [6.5, .05, y + 2.55], [6.5, 4, y + 2], [.3, 4, y + 2]], 'white'); kit.material = 'white'; f.slab(.3, 6.5, y + 1.72, y + 2, 3.96, 4);
      kit.material = 'concrete'; f.slab(.2, 6.6, y - .7, y, 0, 4.1);
      for (const u of [.35, 6.4]) { kit.material = 'glass'; f.slab(u, u + .03, y + .1, y + 1.7, 1.2, 3.9); kit.material = 'limeAsh'; for (const o of [1.2, 3.85]) f.slab(u - .02, u + .05, y, y + 2.05, o, o + .07); }
      for (const [a, b] of [[.35, 1.6], [5.2, 6.43]]) { kit.material = 'glass'; f.slab(a, b, y + .1, y + 1.7, 3.88, 3.91); }
      garden(kit, [[-1157.9, 1071.3, 103.4, 100.5], [-1155.9, 1070.9, 103.3, 100.3]], .1, 'limeButter');
    } }],

  // 5067. Nº 11, the white house at the lower corner: green shutters, a tall chimney in the front, a hedge on its wall.
  [514011270, { floors: [2.9], rows: { 0: [[shutters(1), d(2.35, .38, 2.1, { colour: 'white', fanlight: true }), shutters(5.1), shutters(6.95)]], 1: none, 2: none, 3: [[w(2.6, .5, .95, 1.95)]], 4: none, 5: none },
    look: { wall: 'white', band: 'white', wide: .05, frame: 'white' },
    draw: ({ kit, side, y, detail }) => {
      const f = side(0), t = y + .85;
      stack(kit, f, 3.1, 4.1, y, 107.5);
      kit.material = 'doorGreen'; f.slab(-.05, f.l + .1, y + 2.82, y + 2.93, .3, .42); f.slab(f.l - .12, f.l - .04, y, y + 2.85, .02, .1);
      garden(kit, [[-1117.9, 1117.5, t, 101], [-1117.65, 1115.55, t, 101]]); fence(kit, [-1117.65, 1115.55], [-1117.55, 1114.75], 101.8, t, 'doorGreen', detail);
      garden(kit, [[-1117.55, 1114.75, t, 101], [-1117, 1109.6, t, 101], [-1117.3, 1107, 102.8, 100.8], [-1118.5, 1103.6, 102.2, 100.4], [-1120.3, 1101, 101.75, 100.2]]);
      hedge(kit, [[-1117.9, 1107, 103.9, 101.3], [-1119.2, 1103.8, 103.3, 100.9], [-1120.6, 1101.7, 102.9, 100.7]]);
      fence(kit, [-1120.3, 1101], [-1122.9, 1100.1], 100.6, 101.75, 'doorGreen', detail); garden(kit, [[-1122.9, 1100.1, 101.75, 100.2], [-1129.4, 1103.7, 102.3, 100.8]]); hedge(kit, [[-1123.5, 1101.1, 102.9, 100.6], [-1128.9, 1104.1, 103.3, 101]]);
    } }],
  // 6745, 5854, 6013 and 4666. What is built behind it: the back rooms and the garages of the yard, blank to the lane.
  [820898032, { floors: [2.9], rows: { 0: [[w(2.4, .9, 1, 2, { grid: [3, 1] })]], 1: none, 2: none, 3: none, 4: none, 5: none, 6: none, 7: none }, look: { wall: 'white', band: 'white', wide: .04, frame: 'white' } }],
  [2111644206, { floors: [2.2], rows: { 0: none, 1: none, 2: none, 3: none }, look: { wall: 'limeButter', band: 'limeButter', wide: 0 },
    draw: ({ kit, side, y }) => { const f = side(1); kit.material = 'limeSmoke'; f.slab(-.05, f.l + .05, y + 2.14, y + 2.24, -.12, .08); } }],
  [1862362196, { floors: [2.2], rows: Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map(k => [k, none])), look: { wall: 'limeButter', band: 'limeButter', wide: 0 } }],
  [950772761, { floors: [2.9], rows: Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map(k => [k, none])), look: { wall: 'white', band: 'white', wide: .04, frame: 'white' } }],

  // 5945 and 5172. The pair across the street: green shutters and a tiled hood, then blue borders; a tall chimney in each front.
  [1777897717, { floors: [2.9], rows: { 0: none, 2: none, 1: [[shutters(1.5), shutters(3.2), d(6.1, .4, 2.05, { colour: 'white', fanlight: true }), shutters(7.9)]], 3: [[shutters(3.6, .38), shutters(7.1, .48)]] },
    look: { wall: 'white', band: 'white', wide: .05, frame: 'white' },
    draw: ({ kit, side, y, detail }) => {
      const f = side(1); stack(kit, f, 3.95, 5, y, 106.95);
      sheet(kit, f, [[5.5, .02, y + 2.6], [6.9, .02, y + 2.6], [6.9, .75, y + 2.3], [5.5, .75, y + 2.3]], 'tile', 'white');
      garden(kit, [[-1113.9, 1097.5, 101.65, 99.8], [-1113.6, 1107.9, 102.65, 100.9], [-1113.2, 1110, 102.75, 101], [-1108.1, 1110.3, 102.75, 101]], .1, 'limeGrey'); fence(kit, [-1108.1, 1110.3], [-1107.2, 1110.35], 101.5, 102.7, 'doorGreen', detail); garden(kit, [[-1107.2, 1110.35, 102.75, 101], [-1103.6, 1110.5, 102.75, 101]], .1, 'limeGrey');
    } }],
  [878585331, { floors: [2.9], rows: { 0: none, 2: none, 3: none, 4: none, 5: none, 1: [[roll(1.05, .42, .95, 2.05, .5), d(2.2, .4, 2.05, { colour: 'white', blind: true }), roll(5.2, .42, .95, 2.05, .6), roll(6.9, .42, .95, 2.05, .6)]] },
    look: { wall: 'white', band: 'white', wide: .05, frame: 'white' },
    draw: ({ kit, side, y }) => {
      const f = side(1); stack(kit, f, 2.75, 3.85, y, 107);
      kit.material = 'limeCobalt'; f.block(0, 1.75, y - .3, y + .45, 0, .03); f.block(2.65, f.l, y - .3, y + .45, 0, .03); for (const u of [1.05, 5.2, 6.9]) { for (const [a, b] of [[u - .62, u - .44], [u + .44, u + .62]]) f.block(a, b, y + .45, y + 2.25, 0, .03); f.block(u - .44, u + .44, y + 2.07, y + 2.25, 0, .03); }
      garden(kit, [[-1103.4, 1110.5, 102.65, 101], [-1094.7, 1111, 102.5, 100.8]]);
    } }],
]);

type Roof = { was: number; floor?: number; floors: number; eaves: number; ridge: number; slopes: readonly (readonly [number, number, number])[]; groups: number[][]; finish?: CompoundRoof['finish']; ring?: P[] };
const roofs = new Map<number, Roof>([
  [150362838, { was: 98.07, floor: 96.85, floors: 4, eaves: 108.2, ridge: 109.95, slopes: [[0, .36, 108.2], [0, -.35, 111.66]], groups: [[0, 1]] }],
  [557346624, { was: 99.32, floor: 98, floors: 4, eaves: 109.4, ridge: 111.15, slopes: [[0, .38, 109.4], [0, -.35, 112.75]], groups: [[0, 1]] }],
  // the laser lays the roofs of the west and the south row over walls half a metre from the plotted ones
  [1582630080, { was: 97.99, floor: 97.65, floors: 4, eaves: 109.1, ridge: 111, slopes: [[0, .31, 109.1], [0, -.325, 113]], groups: [[0, 1]], ring: [[-1142.9, 1051.9], [-1142.6, 1034.6], [-1155.3, 1034.6], [-1155.6, 1051.4]] }],
  [602120245, { was: 100.03, floor: 98.95, floors: 4, eaves: 110.35, ridge: 112.4, slopes: [[0, .33, 110.32], [0, -.32, 114.46]], groups: [[0, 1]], ring: [[-1155.6, 1051.4], [-1155.6, 1069.2], [-1142.9, 1069.7], [-1142.9, 1051.9]] }],
  [1677248167, { was: 99.76, floor: 100.3, floors: 4, eaves: 111.1, ridge: 113.35, slopes: [[.35, 0, 111.25], [-.35, 0, 115.51]], groups: [[0, 1]], ring: [[-1125.4, 1095.6], [-1124.9, 1083], [-1142.3, 1083], [-1142.7, 1095.6]] }],
  [1309126636, { was: 100.89, floor: 101.35, floors: 4, eaves: 112.15, ridge: 114.25, slopes: [[0, .335, 112.15], [0, -.335, 116.37]], groups: [[0, 1]], ring: [[-1142.3, 1083], [-1160, 1083], [-1160, 1095.3], [-1142.7, 1095.6]] }],
  [1433475617, { was: 95.23, floors: 4, eaves: 106.7, ridge: 109, slopes: [[.36, 0, 106.45], [-.36, 0, 111.59]], groups: [[0, 1]] }],
  [1747986915, { was: 98.88, floors: 1, eaves: 101.4, ridge: 102.1, slopes: [[.14, 0, 101.4]], groups: [[0]] }],
  [945885972, { was: 102.22, floor: 101.8, floors: 1, eaves: 105.1, ridge: 105.1, finish: 'red', slopes: [[0, 0, 105.1]], groups: [[0]] }],
  [514011270, { was: 101.81, floor: 102.3, floors: 1, eaves: 105.2, ridge: 107, slopes: [[0, .5, 105.2], [0, -.5, 108.8], [-.13, 0, 105.4], [0, .5, 102]], groups: [[0, 1], [2, 3]] }],
  [820898032, { was: 101.99, floors: 1, eaves: 104.9, ridge: 105, slopes: [[-.12, 0, 104.8]], groups: [[0]] }],
  [2111644206, { was: 101.82, floors: 1, eaves: 103.95, ridge: 103.95, finish: 'slate', slopes: [[0, 0, 103.95]], groups: [[0]] }],
  [1862362196, { was: 102.37, floors: 1, eaves: 104.5, ridge: 104.5, finish: 'slate', slopes: [[0, 0, 104.5]], groups: [[0]] }],
  [950772761, { was: 102.32, floors: 1, eaves: 105.2, ridge: 105.25, slopes: [[0, .01, 105.2]], groups: [[0]] }],
  [1777897717, { was: 101.39, floor: 102.1, floors: 1, eaves: 105, ridge: 106.45, slopes: [[.48, 0, 105], [-.48, 0, 107.94]], groups: [[0, 1]], ring: [[-1111.9, 1102], [-1112.5, 1108.1], [-1103.5, 1108.55], [-1103.1, 1102.3]] }],
  [878585331, { was: 101.1, floor: 102.1, floors: 1, eaves: 105, ridge: 106.45, slopes: [[-.52, 0, 110.3], [.52, 0, 102.67], [0, -.42, 105.4], [-.8, 0, 109.1]], groups: [[0, 1], [2, 3]], ring: [[-1102.7, 1098.4], [-1103.5, 1108.55], [-1094.8, 1109.1], [-1094.4, 1102.8], [-1099.4, 1102.5], [-1099.1, 1098.4]] }],
]);
const BLOCK = 1231741823, blockWas = 95.77, blockFloor = 96.5;
const halves: NonNullable<House['lidar']> = { eaves: 108.62, ridge: 113.2, parts: [
  { ring: LOW, edges: [0, 1, 2, 3, -1, -1, -1, -1, -1, 7], eaves: 108.62, ridge: 111.54, storeys: [3.65, 2.7, 2.65, 3.12], planes: planes(LOW, [[.42, 0, 108.71], [-.42, 0, 114.37]]), groups: [[0, 1]] },
  { ring: HIGH, edges: [5, 6, -1, -1, -1, -1, -1, 4], eaves: 110.1, ridge: 113.2, storeys: [5.25, 2.7, 2.65, 3], planes: planes(HIGH, [[.44, 0, 110.1], [-.43, 0, 116.24]]), groups: [[0, 1]] },
] };

export const campos559Seeds = [...fronts.keys()];
export const campos559House = (h: House): House => {
  if (h.seed === BLOCK) return !h.outline || h.front || !onFloor(h, blockWas) ? h : { ...h, outline: WHOLE, floors: 4, floor: blockFloor, lidar: halves };
  const r = roofs.get(h.seed);
  if (!r || !h.outline || h.front || !onFloor(h, r.was)) return h;
  const ring = r.ring ?? [...h.outline];
  return { ...h, outline: ring, floors: r.floors, floor: r.floor ?? h.floor, lidar: { eaves: r.eaves, ridge: r.ridge, compound: { slopes: planes(ring, r.slopes), groups: r.groups, finish: r.finish } } };
};
export const campos559 = (h: House, look: Look): Look => {
  const f = fronts.get(h.seed), r = h.seed === BLOCK ? { was: blockWas, floor: blockFloor, ring: WHOLE } : roofs.get(h.seed);
  // The front goes with the walls and the roof: where the floor has left the one written down, all three keep the common rule.
  if (!r || !f || !h.outline || !(onFloor(h, r.was) || r.floor !== undefined && onFloor(h, r.floor))) return look;
  return dress(r.ring ? { ...h, outline: r.ring } : h, look, { ...f, look: { ...f.look, measuredStoreys: true }, follow: true });
};
