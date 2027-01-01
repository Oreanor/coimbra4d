import type { Vector3 } from 'three';
import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade, turned, type Facade, type Opening } from '../../src/world3d/landmarks/parts.ts';
import type { Detail } from './build.ts';
import type { Ground, House } from './city.ts';

/**
 * The knitting mill A Ideal at the river end of Rua do Arnado: put up for the Sociedade de Malhas (founded 1917), burnt 2011, made anew 2019-23.
 * Street front: elevation in Vale 2016, PDF 90; ends and all heights: elevation of the architects (afasia 2024, ferrand-17) on the laser of 2024;
 * garden front: ferrand-6. Colours of 1934 are those of the photographs before the fire (Ferreira 2012, PDF 52). East end as the west one.
 * Its painted and iron lettering is left out. Dossier: sites/coimbra-timeline/dossiers/today/fabrica-ideal-368/README.md
 */
const SEED = 2056740802;
export const isFabricaIdeal = (h: House, year: number) => h.seed === SEED && h.outline?.length === 4 && h.outline[0][0] === -834.4 && year >= 1917;

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
const FOOT = 19, BASE = 22.3, BELT = 27.5, ATTIC = 32.4, EAVES = 34.5, SLOPE = .466, OVER = .5, RIDGE_IN = 5.4, COURT = 10.4;
/** The middle of the street front stands two storeys over the wings. */
const MIDDLE = 6.65, TALL = 38.55;

type Kind = 'window' | 'low' | 'french' | 'lowFrench' | 'gate' | 'wide' | 'attic' | 'vent' | 'blind' | 'upper' | 'upperFrench' | 'eye' | 'loft';
type Hole = readonly [u: number, kind: Kind];
/** Half width, sill, spring and rise of the head. */
const SIZE: Record<Kind, readonly [number, number, number, number]> = {
  window: [.58, 28.7, 30.85, .22], french: [.58, 27.6, 30.85, .22], low: [.58, 23.65, 25.55, .22], lowFrench: [.58, 22.6, 25.55, .22], blind: [.58, 22.9, 25.55, .22], gate: [.85, 22.6, 25.5, .25],
  wide: [1, 22.6, 25.6, .25], attic: [.48, 32.72, 33.85, 0], vent: [.62, 21.3, 22, 0], upper: [.62, 33.3, 35.12, .24], upperFrench: [.62, 32.5, 35.12, .24], eye: [.48, 36.5, 37.4, 0], loft: [.5, 32.5, 34.55, .14],
};
const opening = ([u, kind]: Hole): Opening => { const [half, y0, spring, rise] = SIZE[kind]; return { u, half, y0, spring, rise }; };
const both = (us: readonly number[]) => [...us.map((u) => -u), ...us].sort((a, b) => a - b);
const row = (us: readonly number[], kind: Kind | ((u: number) => Kind)): Hole[] => us.map((u) => [u, typeof kind === 'string' ? kind : kind(u)]);
type Paint = { wall: string; trim: string; sash: string };

export function fabricaIdeal(kit: MeshKit, h: House, year: number, detail: Detail, ground?: Ground) {
  const [o, e, , w] = h.outline!, S = Math.hypot(e[0] - o[0], e[1] - o[1]), D = Math.hypot(w[0] - o[0], w[1] - o[1]), now = year > 2015;
  const sx = (e[0] - o[0]) / S, sz = (e[1] - o[1]) / S, dx = (w[0] - o[0]) / D, dz = (w[1] - o[1]) / D;
  /** Metres along the street from the river end, metres back from it. */
  const at: At = (s, d, y) => v3(o[0] + sx * s + dx * d, y, o[1] + sz * s + dz * d);
  const face = (s: number, d: number, nx: number, nz: number) => { const p = at(s, d, 0); return facade(kit, p.x, p.z, nx, nz); };
  const street = face(S / 2, 0, -dx, -dz), east = face(S, D / 2, sx, sz), garden = face(S / 2, D, dx, dz), west = face(0, D / 2, -sx, -sz);
  const paint: Paint = now ? { wall: 'rose', trim: 'foot', sash: 'doorRed' } : { wall: 'ochre', trim: 'white', sash: 'white' };
  const band = (f: Facade, a: number, b: number, y0: number, y1: number, holes: Hole[]) => {
    const here = holes.filter(([u]) => u > a && u < b), list = here.map(opening); kit.material = paint.wall;
    if (detail === 2) { f.panel(a, b, y0, y1, 0); kit.material = 'glass'; here.forEach(([, k], i) => { if (k !== 'blind') f.panel(list[i].u - list[i].half, list[i].u + list[i].half, list[i].y0, list[i].spring + list[i].rise * .6, .03); }); return; }
    f.wall(a, b, y0, y1, list, detail === 0 ? 8 : 4, { depth: .24, reveal: paint.trim, back: 'glass' });
    here.forEach(([, k], i) => dress(kit, f, list[i], k, paint, detail));
  };
  const strip = (f: Facade, a: number, b: number, y0: number, y1: number, d: number) => { kit.material = paint.trim; f.block(a, b, y0, y1, 0, d); };
  const cornice = (f: Facade, a: number, b: number, top: number, t = 1) => { strip(f, a, b, top - .5 * t, top - .3 * t, .12); strip(f, a, b, top - .3 * t, top - .15 * t, .28); strip(f, a, b, top - .15 * t, top, .44); };
  const pier = (f: Facade, a: number, b: number, y0: number, y1: number) => { if (detail < 2) strip(f, a, b, y0, y1, .07); };
  const pipe = (f: Facade, u: number) => { if (detail) return; kit.material = 'iron'; f.block(u - .05, u + .05, BASE - .6, EAVES - .4, .02, .13); };

  // Rua do Arnado
  const half = S / 2, wing = [8.6, 11.45, 14.3, 18.27, 21.11, 23.93], doors = [11.45, 21.11], first = both([3.8, ...wing]), isDoor = (u: number) => doors.includes(Math.abs(u));
  band(street, -half, half, FOOT, BASE, row(first.filter((u) => !isDoor(u)), 'vent'));
  band(street, -half, half, BASE, BELT, row([...first, 0].sort((a, b) => a - b), (u) => !u || isDoor(u) ? 'gate' : 'low'));
  band(street, -half, half, BELT, ATTIC, row([...first, 0].sort((a, b) => a - b), (u) => u ? 'window' : 'french'));
  for (const s of [-1, 1]) band(street, s < 0 ? -half : MIDDLE, s < 0 ? -MIDDLE : half, ATTIC, EAVES, row(both([8.6, 10.6, 12.3, 14.3, 18.27, 20.25, 21.95, 23.93]), 'attic'));
  band(street, -MIDDLE, MIDDLE, ATTIC, 36, row([-3.8, 0, 3.8], (u) => u ? 'upper' : 'upperFrench'));
  band(street, -MIDDLE, MIDDLE, 36, TALL, row([-3.8, 0, 3.8], 'eye'));
  // garden: doors to the ground only since the works of 2019-23
  const axes = both([4.9, 9.6, 14, 18.45, 22.8]), all = [...axes, 0].sort((a, b) => a - b);
  band(garden, -half, half, FOOT, BASE, []);
  band(garden, -half, half, BASE, BELT, now ? [[-22.8, 'low'], [-18.45, 'low'], [-14, 'low'], [-9.6, 'lowFrench'], [-7.6, 'lowFrench'], [-3.15, 'lowFrench'], [-.4, 'wide'], [2.3, 'lowFrench'], [7.5, 'lowFrench'], [9.6, 'lowFrench'], [14, 'lowFrench'], [16, 'lowFrench'], [18.45, 'blind'], [22.8, 'low']] : row(all, 'low'));
  band(garden, -half, half, BELT, ATTIC, row(all, (u) => u ? 'window' : 'french'));
  for (const s of [-1, 1]) band(garden, s < 0 ? -half : 2.8, s < 0 ? -2.8 : half, ATTIC, EAVES, row(axes, 'attic'));
  band(garden, -2.8, 2.8, ATTIC, 35.3, [[0, 'loft']]);
  // both ends
  const edge = D / 2, side = [2.42, 7.4, 12.15], bay = 5.15;
  for (const f of [west, east]) {
    band(f, -edge, edge, FOOT, BASE, f === west ? row([-2.42, 2.42, 7.4, 12.15], 'vent') : []);
    band(f, -edge, edge, BASE, BELT, row(both(side), (u) => Math.abs(u) < 5 ? 'lowFrench' : 'low'));
    band(f, -edge, edge, BELT, ATTIC, row(both(side), (u) => Math.abs(u) < 5 ? 'french' : 'window'));
    for (const s of [-1, 1]) band(f, s < 0 ? -edge : bay, s < 0 ? -bay : edge, ATTIC, EAVES, row(both(side), 'attic'));
    band(f, -bay, bay, ATTIC, 35.4, row([-2.42, 2.42], 'attic'));
  }

  // belts, corner strips and cornices
  for (const [f, l] of [[street, half], [garden, half], [west, edge], [east, edge]] as const) {
    for (const y of [BELT, ATTIC]) strip(f, -l - .06, l + .06, y - .12, y + .1, .08);
    for (const s of [-1, 1]) pier(f, Math.min(s * l, s * (l - .4)), Math.max(s * l, s * (l - .4)), FOOT, EAVES - .4);
    const gap = f === street ? MIDDLE : f === garden ? 2.8 : bay;
    cornice(f, -l - .44, -gap, EAVES); cornice(f, gap, l + .44, EAVES);
  }
  for (const s of [-1, 1]) {
    pier(street, Math.min(s * MIDDLE, s * (MIDDLE - .3)), Math.max(s * MIDDLE, s * (MIDDLE - .3)), FOOT, TALL - .5);
    for (const u of [16.35]) { pipe(street, s * u); pipe(garden, s * u); }
    for (const f of [west, east]) {
      pier(f, Math.min(s * bay, s * (bay - .4)), Math.max(s * bay, s * (bay - .4)), FOOT, 34.9);
      cornice(f, Math.min(s * 2.2, s * (bay + .2)), Math.max(s * 2.2, s * (bay + .2)), 35.4, .7);
      kit.material = paint.wall; cheek(kit, f, s * bay, EAVES - .6, 35.4, .6, s);
    }
  }
  if (detail < 2) { strip(street, -MIDDLE, MIDDLE, 37.65, 37.78, .1); for (const f of [west, east]) { kit.material = paint.trim; f.surround({ u: 0, half: 1.5, y0: 32.85, spring: 34.35, rise: 0 }, .1, .05, 1); } }
  curved(kit, street, 2.1, TALL - .1, 39.05, 39.95, paint, detail); curved(kit, garden, 2.8, 35.3, 35.4, 36.4, paint, detail);
  for (const f of [west, east]) curved(kit, f, 2.15, 35.3, 35.8, 36.75, paint, detail);

  // the middle over the roofs
  const m0 = half - MIDDLE, m1 = half + MIDDLE, flankW = face(m0, COURT / 2, -sx, -sz), flankE = face(m1, COURT / 2, sx, sz), rear = face(half, COURT, dx, dz);
  for (const [f, u] of [[flankW, COURT / 2 - 2.6], [flankE, 2.6 - COURT / 2]] as const) band(f, -COURT / 2, COURT / 2, 34, TALL, [[u, 'eye']]);
  band(rear, -MIDDLE, MIDDLE, 34, TALL, []);
  cornice(street, -MIDDLE - .44, -2.1, TALL); cornice(street, 2.1, MIDDLE + .44, TALL);
  for (const [f, l] of [[flankW, COURT / 2], [flankE, COURT / 2], [rear, MIDDLE]] as const) cornice(f, -l - .44, l + .44, TALL);
  if (detail < 2) {
    // the little balcony over the main door
    kit.material = paint.trim; street.block(-1.15, 1.15, BELT - .1, BELT + .08, 0, .8);
    kit.material = 'iron'; for (const y of [BELT + .15, BELT + 1]) street.block(-1.1, 1.1, y, y + .04, .72, .76);
    for (const u of [-1.1, 1.06]) street.block(u, u + .04, BELT + 1, BELT + 1.04, 0, .72);
    if (!detail) for (let i = 0; i <= 18; i++) street.block(-1.1 + i * .121, -1.08 + i * .121, BELT + .1, BELT + 1, .73, .75, false, false);
  }
  entrances(kit, street, garden, now, detail, ground, h);

  // tiles: four wings round a low middle, and the hipped roof of the tall part
  slopes(kit, at, 0, 0, S, D, EAVES, RIDGE_IN, [[[half - MIDDLE, half + MIDDLE]], [[edge - bay, edge + bay]], [[half - 2.8, half + 2.8]], [[edge - bay, edge + bay]]]);
  const top = EAVES + (RIDGE_IN + OVER) * SLOPE, low = top - (COURT - RIDGE_IN) * SLOPE, r = RIDGE_IN, c = COURT;
  kit.material = 'tile';
  for (const [a, b, p, q] of [[at(r, r, top), at(S - r, r, top), at(S - c, c, low), at(c, c, low)], [at(S - r, r, top), at(S - r, D - r, top), at(S - c, D - c, low), at(S - c, c, low)],
    [at(S - r, D - r, top), at(r, D - r, top), at(c, D - c, low), at(S - c, D - c, low)], [at(r, D - r, top), at(r, r, top), at(c, c, low), at(c, D - c, low)]]) kit.quad(a, b, p, q, UP);
  slopes(kit, at, m0, 0, m1, COURT, TALL, COURT / 2, [[[MIDDLE - 2.1, MIDDLE + 2.1]], [], [], []]);
  court(kit, at, [c, S - c, c, D - c], low, now);
  if (now && detail < 2) topside(kit, at, detail);
}

/** Lights and flues of the works of 2019-23, placed by the air photograph ferrand-1 (about 0.3 m) and the laser of 2024. Machines on the metal roofs are left out. */
function topside(kit: MeshKit, at: At, detail: Detail) {
  const side = (a: readonly [number, number], b: readonly [number, number], y0: number, y1: number) => { const o = at(b[1], -b[0], 0).sub(at(a[1], -a[0], 0)); kit.quad(at(...a, y0), at(...b, y0), at(...b, y1), at(...a, y1), o); };
  const crate = (s0: number, s1: number, d0: number, d1: number, y0: number, y1: number, top: string) => {
    kit.material = 'lead'; side([s0, d0], [s1, d0], y0, y1); side([s1, d0], [s1, d1], y0, y1); side([s1, d1], [s0, d1], y0, y1); side([s0, d1], [s0, d0], y0, y1);
    kit.material = top; kit.quad(at(s0, d0, y1), at(s1, d0, y1), at(s1, d1, y1), at(s0, d1, y1), UP);
  };
  crate(25, 28, 6.4, 8.1, 39.5, 40.9, 'glass'); crate(26.4, 27.1, 9.9, 10.5, 38.6, 39.25, 'glass'); crate(19.9, 20.9, 5.6, 7, 38.7, 39.95, 'lead'); crate(19.8, 20.3, 3.9, 4.3, 38.9, 39.5, 'lead');
  for (const [s, d, y] of [[44.4, 10.6, 36.3], [43.9, 20.4, 36.1], [34.6, 10.3, 35], [9.7, 8.5, 35.8], [6.2, 16, 36.9]] as const) {
    const p = at(s, d, 0), n = detail ? 5 : 10; kit.material = 'lead'; turned(kit, p.x, p.z, [[.2, y - .3], [.2, y + .9], [.3, y + .95], [.3, y + 1.15], [0, y + 1.25]], n);
  }
}

/** Frame, white joinery and the guard of a tall window. */
function dress(kit: MeshKit, f: Facade, o: Opening, kind: Kind, paint: Paint, detail: Detail) {
  const n = detail === 0 ? 8 : 4, { u, half, y0, spring, rise } = o, small = kind === 'attic' || kind === 'eye' || kind === 'vent', tall = kind === 'french' || kind === 'lowFrench' || kind === 'upperFrench' || kind === 'loft';
  const door = kind === 'gate' || kind === 'wide';
  if (kind === 'blind') { kit.material = paint.wall; f.fill(o, -.05, n); kit.material = paint.trim; f.surround(o, .2, .05, n); return; }
  kit.material = paint.trim; if (kind !== 'loft') f.surround(o, small ? .08 : .23, small ? .03 : .06, n);
  if (!tall && !small) f.block(u - half - .23, u + half + .23, y0 - .2, y0, 0, door ? .16 : .06);
  if (detail > 0) return;
  const bar = (a: number, b: number, c: number, d: number, z = -.17) => f.block(a, b, c, d, -.24, z);
  kit.material = small ? 'white' : paint.sash;
  for (const s of [-1, 1]) bar(u + s * (half - .03) - .03, u + s * (half - .03) + .03, y0, spring);
  kit.material = 'white'; bar(u - .04, u + .04, y0, spring + rise * .8, -.16); bar(u - half, u + half, y0, y0 + .07);
  if (small) { bar(u - half, u + half, (y0 + spring) / 2 - .02, (y0 + spring) / 2 + .02, -.19); return; }
  const lift = spring - .3; bar(u - half, u + half, lift - .05, lift + .05, -.15);
  const from = tall || door ? y0 + .8 : y0;
  if (door && kind === 'gate') { kit.material = 'doorGreen'; f.panel(u - half + .06, u + half - .06, y0, lift, -.2); for (const s of [-1, 1]) for (const [a, b] of [[.15, 1.1], [1.25, 2.3]]) f.block(u + s * half / 2 - half * .32, u + s * half / 2 + half * .32, y0 + a, y0 + b, -.2, -.17); return; }
  if (from > y0) f.block(u - half, u + half, y0, from, -.24, -.18);
  bar(u - half, u + half, from + (lift - from) * .5 - .02, from + (lift - from) * .5 + .02, -.19);
  if (kind === 'wide') for (const s of [-1, 1]) bar(u + s * half / 2 - .025, u + s * half / 2 + .025, y0, spring, -.18);
  if (!tall || kind === 'lowFrench' && y0 < BASE) return;
  kit.material = 'iron';
  for (const v of [.1, .95]) f.block(u - half, u + half, y0 + v, y0 + v + .035, -.07, -.03);
  for (let i = 1; i < 10; i++) f.block(u - half + i * half / 5 - .01, u - half + i * half / 5 + .01, y0 + .12, y0 + .95, -.06, -.04, false, false);
}

/** The end of a wall that rises over the eaves, seen from the side. */
function cheek(kit: MeshKit, f: Facade, u: number, y0: number, y1: number, deep: number, s: number) {
  kit.quad(f.at(u, y0, 0), f.at(u, y1, 0), f.at(u, y1, -deep), f.at(u, y0, -deep), f.at(s, 0, 0).sub(f.at(0, 0, 0)));
  kit.quad(f.at(u, y1, 0), f.at(0, y1, 0), f.at(0, y1, -deep), f.at(u, y1, -deep), UP); kit.quad(f.at(u, y0, -deep), f.at(0, y0, -deep), f.at(0, y1, -deep), f.at(u, y1, -deep), f.out.clone().negate());
}

/** A gable with a flat arch for its top and a cornice that follows it; what was painted or cast on it is left out. */
function curved(kit: MeshKit, f: Facade, half: number, y0: number, spring: number, crown: number, paint: Paint, detail: Detail) {
  const rise = crown - spring, r = (half * half + rise * rise) / 2 / rise, n = detail === 0 ? 14 : detail === 1 ? 8 : 4, deep = .55, span = Math.asin(half / r);
  const p = (i: number, grow: number, d: number) => { const a = -span + 2 * span * i / n; return f.at(Math.sin(a) * (r + grow), crown - r + Math.cos(a) * (r + grow), d); };
  kit.material = paint.wall;
  f.panel(-half, half, y0, spring, 0);
  kit.quad(f.at(-half, y0, -deep), f.at(half, y0, -deep), f.at(half, spring, -deep), f.at(-half, spring, -deep), f.out.clone().negate());
  for (const s of [-1, 1]) kit.quad(f.at(s * half, y0, 0), f.at(s * half, spring, 0), f.at(s * half, spring, -deep), f.at(s * half, y0, -deep), f.at(s, 0, 0).sub(f.at(0, 0, 0)));
  for (let i = 0; i < n; i++) { kit.tri(p(i, 0, 0), p(i + 1, 0, 0), f.at(0, spring, 0), f.out); kit.tri(p(i, 0, -deep), p(i + 1, 0, -deep), f.at(0, spring, -deep), f.out.clone().negate()); }
  kit.material = paint.trim;
  for (const [g0, g1, d] of detail === 2 ? [[0, .32, .3]] : [[-.12, .06, .12], [.06, .32, .34]]) {
    for (let i = 0; i < n; i++) {
      const up = p(i, 1, 0).add(p(i + 1, 1, 0)).sub(p(i, 0, 0)).sub(p(i + 1, 0, 0));
      kit.quad(p(i, g0, d), p(i + 1, g0, d), p(i + 1, g1, d), p(i, g1, d), f.out); kit.quad(p(i, g1, d), p(i + 1, g1, d), p(i + 1, g1, -deep), p(i, g1, -deep), up); kit.quad(p(i, g0, d), p(i + 1, g0, d), p(i + 1, g0, 0), p(i, g0, 0), up.clone().negate());
      kit.quad(p(i, 0, -deep), p(i + 1, 0, -deep), p(i + 1, g1, -deep), p(i, g1, -deep), f.out.clone().negate());
    }
    for (const [i, s] of [[0, -1], [n, 1]]) kit.quad(p(i, g0, d), p(i, g1, d), p(i, g1, -deep), p(i, g0, -deep), f.at(s, 0, 0).sub(f.at(0, 0, 0)));
  }
}

/** Steps of the street door, and those before the wide garden door of today. */
function entrances(kit: MeshKit, street: Facade, garden: Facade, now: boolean, detail: Detail, ground: Ground | undefined, h: House) {
  for (const [f, u, half] of now ? [[street, 0, 1.1], [garden, -.4, 1.5]] as const : [[street, 0, 1.1]] as const) {
    const p = f.at(u, 0, 1), land = ground?.(p.x, p.z) ?? h.floor, n = Math.min(9, Math.round((22.4 - land) / .17)); if (n < 1) continue;
    kit.material = 'stoneOld';
    if (detail === 2) { f.block(u - half, u + half, land - .3, 22.4, 0, 1); continue; }
    for (let i = 0; i < n; i++) f.block(u - half, u + half, i === n - 1 ? land - .4 : 22.4 - (i + 1) * .17 - .02, 22.4 - i * .17, 0, .5 + i * .28);
  }
}

type At = (s: number, d: number, y: number) => Vector3;
/** The outer slopes of a roof on a rectangle, up to `run` in from the walls. The eaves are left out where a gable breaks them. */
function slopes(kit: MeshKit, at: At, s0: number, d0: number, s1: number, d1: number, eave: number, run: number, gaps: [number, number][][]) {
  const foot = eave + OVER * SLOPE, top = foot + run * SLOPE;
  const sides: [number, (t: number, k: number, y: number) => Vector3][] = [[s1 - s0, (t, k, y) => at(s0 + t, d0 + k, y)], [d1 - d0, (t, k, y) => at(s1 - k, d0 + t, y)], [s1 - s0, (t, k, y) => at(s1 - t, d1 - k, y)], [d1 - d0, (t, k, y) => at(s0 + k, d1 - t, y)]];
  sides.forEach(([l, p], i) => {
    kit.material = 'tile'; kit.quad(p(0, 0, foot), p(l, 0, foot), p(l - run, run, top), p(run, run, top), UP);
    const out = p(0, -1, 0).sub(p(0, 0, 0)), cuts = [-OVER, ...gaps[i].flat(), l + OVER];
    for (let j = 0; j < cuts.length; j += 2) {
      const a = cuts[j], b = cuts[j + 1], a1 = Math.max(a, 0), b1 = Math.min(b, l); kit.material = 'tile';
      kit.quad(p(a, -OVER, eave + .02), p(b, -OVER, eave + .02), p(b1, 0, foot), p(a1, 0, foot), UP);
      kit.quad(p(a, -OVER, eave - .1), p(b, -OVER, eave - .1), p(b, -OVER, eave + .02), p(a, -OVER, eave + .02), out);
      kit.material = 'lead'; kit.quad(p(a, -OVER, eave - .1), p(b, -OVER, eave - .1), p(b1, 0, eave - .1), p(a1, 0, eave - .1), DOWN);
    }
  });
}

/** Over the low middle: today seven leaning metal roofs with glass to the east; before the fire unknown, here one flat ridge of tiles. */
function court(kit: MeshKit, at: At, [s0, s1, d0, d1]: number[], y: number, now: boolean) {
  if (!now) {
    const m = (d0 + d1) / 2, top = y + 1.4, k = 4; kit.material = 'tile';
    kit.quad(at(s0, d0, y), at(s1, d0, y), at(s1 - k, m, top), at(s0 + k, m, top), UP); kit.quad(at(s0, d1, y), at(s1, d1, y), at(s1 - k, m, top), at(s0 + k, m, top), UP);
    kit.tri(at(s0, d0, y), at(s0, d1, y), at(s0 + k, m, top), UP); kit.tri(at(s1, d0, y), at(s1, d1, y), at(s1 - k, m, top), UP); return;
  }
  const n = 7, step = (s1 - s0) / n, east = at(1, 0, 0).sub(at(0, 0, 0)), back = at(0, 1, 0).sub(at(0, 0, 0)), top = y + 1.25;
  for (let i = 0; i < n; i++) {
    const a = s0 + i * step, b = a + step; kit.material = 'lead';
    kit.quad(at(a, d0, y), at(b, d0, top), at(b, d1, top), at(a, d1, y), UP);
    kit.tri(at(a, d1, y), at(b, d1, y), at(b, d1, top), back); kit.tri(at(a, d0, y), at(b, d0, y), at(b, d0, top), back.clone().negate());
    kit.material = 'glass'; kit.quad(at(b, d0, y), at(b, d1, y), at(b, d1, top), at(b, d0, top), east);
  }
}
