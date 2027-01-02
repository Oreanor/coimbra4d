import { archAt } from './glazing.ts';
import type { Vector3 } from 'three';
import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade, type Facade, type Opening } from '../../src/world3d/landmarks/parts.ts';
import type { Detail } from './build.ts';
import type { Ground, House } from './city.ts';
import { like1934 } from './like1934.ts';

/**
 * The palace of bishop Bastos Pina at the Botanical Garden (1878), later the maternity clinic, now offices.
 * Front: the measured elevation in Franco 2014, p. 42 (all heights below are metres over its ground line, scaled by the 34.87 m of the plan),
 * against four street photographs (library/coimbra/photos/commons/paco-bastos-pina). Roof of 2026: orthophoto of 2024 and laser of 2024.
 * The elevation, undated, has a lower roof without dormers, but the attic was fit to live in by 1898 (Costa Simões, there p. 41) and taken by the clinic
 * in 1911 (p. 43): so 1934 has the roof of today without the grey metal part at the back, by assumption. Flanks: axes by the rhythm of the front; the back is seen by nobody.
 * Dossier: sites/coimbra-timeline/dossiers/today/paco-bastos-pina/README.md
 */
const SEED = 173541035, BASE = 93.35, PLINTH = 1.07, BELT = 5.23, UPPER = 5.93, ENTABLATURE = 10.47, CORNICE = 11.5, PARAPET = 12.7;
const AXES = [6.14, 9.15, 12.16, 15.17], MIDDLE = 2.33, HALF = 4.84;
export const isBastosPina = (h: House, year: number) => h.seed === SEED && h.outline?.length === 4 && (year === 2026 || like1934(year));

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
type Kind = 'low' | 'high' | 'door' | 'plain';

export function bastosPina(kit: MeshKit, h: House, year: number, detail: Detail, ground?: Ground) {
  const [sw, se, ne, nw] = h.outline!, front = Math.hypot(sw[0] - nw[0], sw[1] - nw[1]), deep = Math.hypot(ne[0] - nw[0], ne[1] - nw[1]);
  const sx = (sw[0] - nw[0]) / front, sz = (sw[1] - nw[1]) / front, dx = (ne[0] - nw[0]) / deep, dz = (ne[1] - nw[1]) / deep;
  /** Metres from the street wall into the plot, metres from the north wall, metres over the ground line. */
  const at = (d: number, s: number, y: number) => v3(nw[0] + dx * d + sx * s, BASE + y, nw[1] + dz * d + sz * s);
  const face = (d: number, s: number, nx: number, nz: number) => { const p = at(d, s, 0); return facade(kit, p.x, p.z, nx, nz); };
  const west = face(0, front / 2, -dx, -dz), south = face(deep / 2, front, sx, sz), north = face(deep / 2, 0, -sx, -sz), east = face(deep, front / 2, dx, dz);
  const flank = Array.from({ length: 7 }, (_, i) => (i - 3) * (deep / 2 - 2.26) / 3), back = [-1, 1].flatMap((s) => AXES.map((u) => s * u)).concat(-3, 0, 3).sort((a, b) => a - b);

  wall(kit, west, front / 2, [...AXES.map((u) => -u).reverse(), ...AXES], detail, true);
  wall(kit, south, deep / 2, flank, detail);
  wall(kit, north, deep / 2, flank, detail);
  wall(kit, east, front / 2, back, detail);
  middle(kit, west, detail);
  roof(kit, at, front, deep, year, detail);
  if (ground) fence(kit, ground, detail);
}

const hole = (u: number, kind: Kind): Opening => kind === 'high' || kind === 'plain' ? { u, half: .72, y0: BASE + 6.2, spring: BASE + 9.56, rise: .19 }
  : kind === 'door' ? { u, half: .7, y0: BASE + .58, spring: BASE + 3.3, rise: .7 } : { u, half: .72, y0: BASE + 1.3, spring: BASE + 3.75, rise: .7 };

/** One side: dressed foot, two storeys of plaster between dressed corners, belt, entablature and parapet. */
function wall(kit: MeshKit, f: Facade, half: number, axes: number[], detail: Detail, front = false) {
  const n = detail === 0 ? 8 : 4, y = (v: number) => BASE + v;
  // the middle of the front stands in stone before the wall and is drawn apart
  const parts: [number, number][] = front ? [[-half, -HALF], [HALF, half]] : [[-half, half]];
  for (const [u0, u1] of parts) {
    const here = axes.filter((u) => u > u0 && u < u1);
    kit.material = 'marble'; f.panel(u0, u1, BASE - 2.4, y(PLINTH), .06);
    f.block(u0, u1, y(PLINTH) - .08, y(PLINTH), 0, .06);
    for (const [kind, y0, y1] of [['low', PLINTH, BELT], ['high', UPPER, ENTABLATURE]] as const) {
      kit.material = 'rose';
      const o = here.map((u) => hole(u, kind));
      if (detail === 2) { f.panel(u0, u1, y(y0), y(y1), 0); kit.material = 'glass'; for (const w of o) f.panel(w.u - w.half, w.u + w.half, w.y0, w.spring + w.rise * .6, .03); }
      else { f.wall(u0, u1, y(y0), y(y1), o, n, { depth: .24, reveal: 'marble', back: 'glass' }); for (const w of o) windowOf(kit, f, w, kind, detail); }
    }
    kit.material = 'marble';
    f.block(u0, u1, y(BELT), y(BELT + .3), 0, .1); f.block(u0, u1, y(BELT + .3), y(UPPER - .22), 0, .05); f.block(u0, u1, y(UPPER - .22), y(UPPER), 0, .16);
  }
  if (detail < 2) for (const s of [-1, 1]) for (const [y0, y1, rows] of [[PLINTH, BELT, 7], [UPPER, ENTABLATURE, 8]]) {
    // courses of dressed stone, long to the front and to the flank alike
    kit.material = 'marble'; const e = s * half, step = (y1 - y0) / rows;
    if (detail === 1) { f.block(Math.min(e, e - s * .72), Math.max(e, e - s * .72), y(y0), y(y1), 0, .06); continue; }
    for (let i = 0; i < rows; i++) f.block(Math.min(e, e - s * .72), Math.max(e, e - s * .72), y(y0 + i * step + .025), y(y0 + (i + 1) * step - .025), 0, .07);
  }
  kit.material = 'marble';
  const end = half + .3;
  f.block(-half, half, y(ENTABLATURE), y(CORNICE - .4), 0, .08);
  f.block(-end + .15, end - .15, y(CORNICE - .4), y(CORNICE - .2), 0, .18);
  f.block(-end, end, y(CORNICE - .2), y(CORNICE + .1), 0, .32);
  f.block(-half, half, y(CORNICE + .1), y(PARAPET - .15), -.35, .02);
  f.block(-half - .1, half + .1, y(PARAPET - .15), y(PARAPET), -.4, .12);
}

/** Frame, bars and what guards the foot of one opening. */
function windowOf(kit: MeshKit, f: Facade, o: Opening, kind: Kind, detail: Detail) {
  const n = detail === 0 ? 8 : 4;
  kit.material = 'marble';
  f.surround(o, .2, .07, n);
  if (kind !== 'door') f.block(o.u - .98, o.u + .98, o.y0 - .16, o.y0, 0, .17);
  f.block(o.u - .13, o.u + .13, o.spring + o.rise - .02, o.spring + o.rise + .34, 0, .13);
  if (detail > 0) return;
  const lift = kind === 'door' ? o.spring - .02 : o.y0 + (o.spring - o.y0) * .72;
  kit.material = kind === 'door' ? 'doorGreen' : 'iron';
  if (kind === 'door') {
    f.panel(o.u - o.half, o.u + o.half, o.y0, lift, -.2);
    for (const s of [-1, 1]) for (const [a, b] of [[.12, .9], [1.02, 1.8], [1.92, 2.55]]) f.block(o.u + s * .35 - .24, o.u + s * .35 + .24, o.y0 + a, o.y0 + b, -.2, -.17);
  }
  for (const s of [-1, 1]) f.block(o.u + s * (o.half - .035) - .035, o.u + s * (o.half - .035) + .035, o.y0, archAt(o, n, o.u + s * (o.half - .07)), -.24, -.17, false, false);
  f.block(o.u - .05, o.u + .05, o.y0, o.spring + o.rise, -.24, -.16, false, false);
  f.block(o.u - o.half, o.u + o.half, lift - .05, lift + .05, -.24, -.15);
  if (kind === 'door') return;
  f.block(o.u - o.half, o.u + o.half, o.y0, o.y0 + .09, -.24, -.17, true, false);
  for (const t of [.27, .5]) f.block(o.u - o.half, o.u + o.half, o.y0 + (o.spring - o.y0) * t - .02, o.y0 + (o.spring - o.y0) * t + .02, -.24, -.19);
  if (kind !== 'high') return;
  kit.material = 'iron';
  for (const v of [.1, .98]) f.block(o.u - o.half, o.u + o.half, o.y0 + v, o.y0 + v + .045, -.08, -.03);
  for (let i = 1; i < 10; i++) f.block(o.u - o.half + i * .144 - .011, o.u - o.half + i * .144 + .011, o.y0 + .14, o.y0 + .98, -.066, -.044, false, false);
}

/** The stone middle: three doors, a balcony on the belt, Ionic pilasters and the gable with the bishop's arms. */
function middle(kit: MeshKit, f: Facade, detail: Detail) {
  const D = .28, y = (v: number) => BASE + v, n = detail === 0 ? 8 : 4;
  // the face stands D before the wall; parts.ts cuts openings at depth 0, so take a face moved out
  const o0 = f.at(0, 0, D), g = facade(kit, o0.x, o0.z, f.out.x, f.out.z);
  kit.material = 'marble';
  for (const s of [-1, 1]) { const u = s * HALF; kit.quad(f.at(u, BASE - 2.4, 0), f.at(u, BASE - 2.4, D), f.at(u, y(CORNICE), D), f.at(u, y(CORNICE), 0), f.at(s, 0, 0).sub(f.at(0, 0, 0))); }
  g.panel(-HALF, HALF, BASE - 2.4, y(.58), 0);
  for (const [kind, y0, y1] of [['door', .58, BELT], ['plain', UPPER, ENTABLATURE]] as const) {
    const o = [-MIDDLE, 0, MIDDLE].map((u) => hole(u, kind));
    kit.material = 'marble';
    if (detail === 2) { g.panel(-HALF, HALF, y(y0), y(y1), 0); kit.material = kind === 'door' ? 'doorGreen' : 'glass'; for (const w of o) g.panel(w.u - w.half, w.u + w.half, w.y0, w.spring + w.rise * .6, .03); }
    else {
      g.wall(-HALF, HALF, y(y0), y(y1), o, n, { depth: .24, reveal: 'marble', back: 'glass' });
      for (const w of o) windowOf(kit, g, w, kind, detail);
      kit.material = 'marble';
      if (kind === 'plain') for (const w of o) { g.block(w.u - .6, w.u + .6, y(10.02), y(10.12), 0, .06); g.block(w.u - .6, w.u + .6, y(10.26), y(10.36), 0, .06); }
    }
    if (detail < 2) for (const u of [-4.41, -3.54, -1.19, 1.19, 3.54, 4.41]) {
      const w = .25, low = kind === 'door' ? .58 : UPPER;
      kit.material = 'marble';
      g.block(u - w - .06, u + w + .06, y(low), y(low + .35), 0, .2);
      g.block(u - w, u + w, y(low + .35), y(y1 - .28), 0, .13);
      g.block(u - w - .07, u + w + .07, y(y1 - .12), y(y1), 0, .22);
      g.block(u - w, u + w, y(y1 - .28), y(y1 - .12), 0, .16);
      if (kind === 'plain' && detail === 0) for (const s of [-1, 1]) disc(kit, g, u + s * .25, y(y1 - .24), .11, .11, .2, 10);
    }
  }
  kit.material = 'marble';
  g.block(-HALF, HALF, y(BELT), y(UPPER - .2), 0, .12);
  g.block(-HALF - .2, HALF + .2, y(UPPER - .2), y(UPPER), 0, 1.05);
  for (const u of [-3.98, -1.19, 1.19, 3.98]) if (detail < 2) g.block(u - .16, u + .16, y(BELT + .1), y(UPPER - .2), 0, .8);
  // balustrade: piers between runs of turned posts
  const R = 1.0, piers = [-HALF, -3.4, -1.19, 1.19, 3.4, HALF];
  if (detail === 2) g.block(-HALF, HALF, y(UPPER), y(UPPER + 1), .85, R);
  else {
    g.block(-HALF - .1, HALF + .1, y(UPPER), y(UPPER + .14), R - .26, R); g.block(-HALF - .12, HALF + .12, y(UPPER + .86), y(UPPER + 1.02), R - .28, R + .02);
    for (const s of [-1, 1]) g.block(s * HALF - .1, s * HALF + .1, y(UPPER + .86), y(UPPER + 1.02), 0, R - .28);
    for (const u of piers) g.block(u - .17, u + .17, y(UPPER + .14), y(UPPER + .86), R - .25, R - .01, false, false);
    for (let i = 0; i + 1 < piers.length; i++) {
      const a = piers[i] + .17, b = piers[i + 1] - .17, count = Math.floor((b - a) / .27);
      for (let k = 0; k < count; k++) {
        const u = a + (k + .5) * (b - a) / count;
        if (detail === 1) { g.block(u - .06, u + .06, y(UPPER + .14), y(UPPER + .86), R - .19, R - .07, false, false); continue; }
        g.block(u - .045, u + .045, y(UPPER + .14), y(UPPER + .86), R - .175, R - .085, false, false);
        g.block(u - .085, u + .085, y(UPPER + .24), y(UPPER + .5), R - .215, R - .045);
      }
    }
  }
  // steps to the three doors
  kit.material = 'marble';
  for (let i = 0; i < 3; i++) g.block(-HALF - .1 + i * .15, HALF + .1 - i * .15, BASE - 2.4, y(.18 + i * .2), 0, 1.5 - i * .35);
  // entablature and gable
  g.block(-HALF, HALF, y(ENTABLATURE), y(CORNICE - .4), 0, .08);
  g.block(-HALF - .12, HALF + .12, y(CORNICE - .4), y(CORNICE - .2), 0, .18);
  g.block(-HALF - .22, HALF + .22, y(CORNICE - .2), y(CORNICE + .1), 0, .34);
  const e = HALF + .22, foot = CORNICE + .1, apex = 14.05, t = .36;
  kit.tri(g.at(-e, y(foot), 0), g.at(e, y(foot), 0), g.at(0, y(apex), 0), g.out);
  kit.tri(g.at(-e, y(foot), -.6), g.at(e, y(foot), -.6), g.at(0, y(apex), -.6), g.out.clone().negate());
  for (const s of [-1, 1]) {
    const p = (u: number, v: number, d: number) => g.at(s * u, y(v), d), k = (apex - foot) / e;
    const skew = g.at(-s * k, 1, 0).sub(g.at(0, 0, 0)).negate();
    kit.quad(p(e, foot, .34), p(0, apex, .34), p(0, apex - t, .34), p(e - t / k, foot, .34), g.out);
    kit.quad(p(e - t / k, foot, .34), p(0, apex - t, .34), p(0, apex - t, 0), p(e - t / k, foot, 0), skew);
    kit.material = 'lead'; kit.quad(p(e, foot, .36), p(0, apex, .36), p(0, apex, -.6), p(e, foot, -.6), UP); kit.material = 'marble';
  }
  if (detail === 2) return;
  // the arms: a plain oval shield in its rim under the hat, a leaf scroll to either side; carved simply
  const c = y(12.62);
  disc(kit, g, 0, c, .5, .72, .16, 20); kit.material = 'stoneSeNew'; disc(kit, g, 0, c, .36, .56, .2, 20); kit.material = 'marble';
  g.block(-.42, .42, c + .7, c + .77, 0, .22); disc(kit, g, 0, c + .82, .2, .14, .2, 12);
  if (detail === 0) for (const s of [-1, 1]) for (const [u, v, r] of [[.98, -.18, .34], [1.68, -.34, .25], [2.25, -.47, .17]]) scroll(kit, g, s, u, c + v, r);
}

/** A flat oval boss standing `d` out of a face. */
function disc(kit: MeshKit, f: Facade, u: number, y: number, rx: number, ry: number, d: number, n: number) {
  const p = (i: number, k: number, r = 1) => { const a = i / n * Math.PI * 2; return f.at(u + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r, k); };
  for (let i = 0; i < n; i++) {
    const a = (i + .5) / n * Math.PI * 2;
    kit.quad(p(i, 0), p(i + 1, 0), p(i + 1, d * .8), p(i, d * .8), f.at(Math.cos(a), Math.sin(a), 0).sub(f.at(0, 0, 0)));
    kit.tri(p(i, d * .8), p(i + 1, d * .8), f.at(u, y, d), f.out);
  }
}
/** One turn of a leaf scroll in low relief. */
function scroll(kit: MeshKit, f: Facade, side: number, u: number, y: number, r: number) {
  const n = 14, p = (i: number, w: number, d: number): Vector3 => { const a = Math.PI + i / n * Math.PI * 3, q = r * (1 - .62 * i / n) + w; return f.at(side * (u + Math.cos(a) * q), y + Math.sin(a) * q, d); };
  for (let i = 0; i < n; i++) {
    const w = .055 * (1 - .4 * i / n);
    kit.quad(p(i, -w, .09), p(i + 1, -w, .09), p(i + 1, w, .09), p(i, w, .09), f.out);
    for (const s of [-1, 1]) kit.quad(p(i, s * w, 0), p(i + 1, s * w, 0), p(i + 1, s * w, .09), p(i, s * w, .09), p(i, s * (w + 1), 0).sub(p(i, 0, 0)));
  }
}

type At = (d: number, s: number, y: number) => Vector3;
/** Four tiled wings round a middle hall between two light wells. */
function roof(kit: MeshKit, at: At, front: number, deep: number, year: number, detail: Detail) {
  // the laser has the parapet at 12.5 and the foot of the tiles behind it at 13.0 to 13.4; from the street they rise straight from behind it
  const eave = 12.9, gutter = PARAPET - .1, top = 15.95, inner = 15.25;
  const E = .4, d0 = 4.3, d1 = 18, s0 = 5, s1 = 29.9, D = deep - E, S = front - E;
  const W = { d0: 8.7, d1: 14, s0: 8.1, s1: 27 };
  // the drawn land under the wells is not cut: a dark floor deep in each will do
  const slope = (a: Vector3, b: Vector3, c: Vector3, d: Vector3) => { kit.material = 'tile'; kit.quad(a, b, c, d, UP); };
  slope(at(E, E, eave), at(E, S, eave), at(d0, s1, top), at(d0, s0, top));
  slope(at(D, E, eave), at(D, S, eave), at(d1, s1, top), at(d1, s0, top));
  slope(at(E, E, eave), at(D, E, eave), at(d1, s0, top), at(d0, s0, top));
  slope(at(E, S, eave), at(D, S, eave), at(d1, s1, top), at(d0, s1, top));
  slope(at(d0, s0, top), at(d0, s1, top), at(W.d0, W.s1, inner), at(W.d0, W.s0, inner));
  slope(at(d1, s0, top), at(d1, s1, top), at(W.d1, W.s1, inner), at(W.d1, W.s0, inner));
  slope(at(d0, s0, top), at(d1, s0, top), at(W.d1, W.s0, inner), at(W.d0, W.s0, inner));
  slope(at(d0, s1, top), at(d1, s1, top), at(W.d1, W.s1, inner), at(W.d0, W.s1, inner));
  // gutter behind the parapet, a low kerb of stone from it up to the tiles
  kit.material = 'lead';
  for (const [a, b, c, d] of [[[0, 0], [0, front], [E, S], [E, E]], [[deep, 0], [deep, front], [D, S], [D, E]], [[0, 0], [deep, 0], [D, E], [E, E]], [[0, front], [deep, front], [D, S], [E, S]]] as [number, number][][])
    kit.quad(at(a[0], a[1], gutter), at(b[0], b[1], gutter), at(c[0], c[1], gutter), at(d[0], d[1], gutter), UP);
  kit.material = 'marble';
  for (const [a, b, out] of [[[E, E], [E, S], [-1, 0]], [[D, E], [D, S], [1, 0]], [[E, E], [D, E], [0, -1]], [[E, S], [D, S], [0, 1]]] as [number, number][][])
    kit.quad(at(a[0], a[1], gutter), at(b[0], b[1], gutter), at(b[0], b[1], eave), at(a[0], a[1], eave), at(out[0], out[1], 0).sub(at(0, 0, 0)));
  // walls of the wells and the hall between them
  const m0 = 12.9, m1 = 22.2, mid = (m0 + m1) / 2, low = inner - 1.35, floor = PLINTH;
  const side = (a: Vector3, b: Vector3, y: number, out: Vector3) => kit.quad(v3(a.x, BASE + y, a.z), v3(b.x, BASE + y, b.z), b, a, out);
  const dir = (d: number, s: number) => at(d, s, 0).sub(at(0, 0, 0));
  kit.material = 'rose';
  for (const [a, b, hall, sign] of [[W.s0, m0, m0, 1], [m1, W.s1, m1, -1]] as const) {
    side(at(W.d0, a, inner), at(W.d0, b, inner), floor, dir(1, 0)); side(at(W.d1, a, inner), at(W.d1, b, inner), floor, dir(-1, 0));
    const wing = sign > 0 ? W.s0 : W.s1;
    side(at(W.d0, wing, inner), at(W.d1, wing, inner), floor, dir(0, sign)); side(at(W.d0, hall, low), at(W.d1, hall, low), floor, dir(0, -sign));
    if (detail < 2) { kit.material = 'glass'; for (const y of [1.6, 6.4]) for (const d of [W.d0 + 1.3, W.d1 - 1.3]) for (const [s, o] of [[wing, sign], [hall, -sign]]) kit.quad(at(d - .5, s + o * .03, y), at(d + .5, s + o * .03, y), at(d + .5, s + o * .03, y + 2.4), at(d - .5, s + o * .03, y + 2.4), dir(0, o)); kit.material = 'rose'; }
    kit.material = 'stoneDark'; kit.quad(at(W.d0, a, floor), at(W.d1, a, floor), at(W.d1, b, floor), at(W.d0, b, floor), UP); kit.material = 'rose';
  }
  side(at(W.d0, m0, inner), at(W.d0, m1, inner), low, dir(1, 0)); side(at(W.d1, m0, inner), at(W.d1, m1, inner), low, dir(-1, 0));
  slope(at(W.d0, m0, low), at(W.d1, m0, low), at(W.d1, mid, inner), at(W.d0 + 1.2, mid, inner));
  slope(at(W.d0, m1, low), at(W.d1, m1, low), at(W.d1, mid, inner), at(W.d0 + 1.2, mid, inner));
  kit.tri(at(W.d0, m0, low), at(W.d0, m1, low), at(W.d0 + 1.2, mid, inner), UP);
  // dormers off the orthophoto, wall face `d` from the eave, ridge running back into the slope
  const pitch = (top - eave) / (d0 - E), row = (u: number, wallOf: (along: number, into: number, y: number) => Vector3, half: number, out: Vector3, along: Vector3, lit = true) => {
    const p = (a: number, i: number, y: number) => wallOf(u + a, i, y), F = 1.05, ridge = 15.6, drop = half * .62, cheek = half - .2;
    const back = (y: number) => E + (y - eave) / pitch, eaves = ridge - drop, foot = eave + (F - E) * pitch;
    kit.material = 'tile';
    for (const s of [-1, 1]) kit.quad(p(s * half, F - .3, eaves), p(0, F - .3, ridge), p(0, back(ridge), ridge), p(s * half, back(eaves), eaves), UP);
    kit.material = 'rose';
    const h = ridge - cheek * .62;
    kit.quad(p(-cheek, F, foot), p(cheek, F, foot), p(cheek, F, h), p(-cheek, F, h), out); kit.tri(p(-cheek, F, h), p(cheek, F, h), p(0, F, ridge), out);
    for (const s of [-1, 1]) kit.tri(p(s * cheek, F, foot), p(s * cheek, F, h), p(s * cheek, back(h), h), along.clone().multiplyScalar(s));
    if (detail === 2) return;
    kit.material = 'limeOld'; // the white verge
    for (const s of [-1, 1]) { kit.quad(p(s * half, F - .3, eaves), p(0, F - .3, ridge), p(0, F - .3, ridge - .24), p(s * half, F - .3, eaves - .24), out); kit.quad(p(s * half, F - .3, eaves - .24), p(0, F - .3, ridge - .24), p(0, F, ridge - .24), p(s * half, F, eaves - .24), DOWN); }
    if (!lit) return;
    kit.material = 'iron'; kit.quad(p(-.48, F - .02, foot + .12), p(.48, F - .02, foot + .12), p(.48, F - .02, foot + 1.02), p(-.48, F - .02, foot + 1.02), out);
    kit.material = 'glass'; for (const s of [-1, 1]) kit.quad(p(s * .23 - .18, F - .04, foot + .18), p(s * .23 + .18, F - .04, foot + .18), p(s * .23 + .18, F - .04, foot + .96), p(s * .23 - .18, F - .04, foot + .96), out);
  };
  for (const s of [5.5, 10.9, 24, 30.1 - .4]) row(s, (a, i, y) => at(i, a, y), 1.45, dir(-1, 0), dir(0, 1));
  for (let k = 0; k < 6; k++) {
    row(4.1 + k * 2.8, (a, i, y) => at(a, i, y), 1.38, dir(0, -1), dir(1, 0));
    row(4.3 + k * 2.8, (a, i, y) => at(a, front - i, y), 1.38, dir(0, 1), dir(1, 0));
  }
  for (const s of [5.8, 8.6, 26.3, 29.1]) row(s, (a, i, y) => at(deep - i, a, y), 1.38, dir(1, 0), dir(0, 1));
  if (year !== 2026) return;
  // the grey metal roof over the middle of the back, no older than the offices
  const A = 12.8, B = 22.1, high = 16.15, edge = 15.6, rear = deep - .9;
  kit.material = 'lead'; kit.quad(at(16.8, A, high - .25), at(16.8, B, high - .25), at(19, B, high), at(19, A, high), UP); kit.quad(at(19, A, high), at(19, B, high), at(rear, B, edge), at(rear, A, edge), UP);
  kit.material = 'rose'; kit.quad(at(rear, A, eave - .1), at(rear, B, eave - .1), at(rear, B, edge), at(rear, A, edge), dir(1, 0));
  for (const [s, o] of [[A, -1], [B, 1]]) { kit.quad(at(rear, s, eave - .1), at(19, s, eave), at(19, s, high), at(rear, s, edge), dir(0, o)); kit.quad(at(16.8, s, eave), at(19, s, eave), at(19, s, high), at(16.8, s, high - .25), dir(0, o)); }
}

/** The garden wall along the avenue: plinth, stone piers, iron railing and two gates (photographs 01 and 02, line off the orthophoto). */
const LINE: [number, number][] = [[527.7, 566.4], [529, 573.8], [530, 577.6], [539, 622.2], [540.2, 626.6], [541.4, 631.6]], GATES = [1, 3];
function fence(kit: MeshKit, ground: Ground, detail: Detail) {
  for (let i = 0; i + 1 < LINE.length; i++) {
    const [a, b] = [LINE[i], LINE[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, gate = GATES.includes(i);
    const count = gate ? 1 : Math.max(1, Math.round(l / 3.6)), y = (t: number) => ground(a[0] + ux * t, a[1] + uz * t);
    for (let k = 0; k < count; k++) {
      const t0 = k * l / count, t1 = (k + 1) * l / count, tm = (t0 + t1) / 2, f = facade(kit, a[0] + ux * tm, a[1] + uz * tm, -uz, ux), h = (t1 - t0) / 2, low = Math.min(y(t0), y(t1)), g = Math.max(y(t0), y(t1));
      const both = (u0: number, u1: number, y0: number, y1: number, w: number) => { f.block(u0, u1, y0, y1, -w, w, true, false); const r = facade(kit, a[0] + ux * tm, a[1] + uz * tm, uz, -ux); r.panel(-u1, -u0, y0, y1, w); };
      kit.material = 'limeGrey';
      for (const s of k === 0 ? [-1, 1] : [1]) {
        const big = gate, w = big ? .45 : .3, tall = big ? 3 : 2.55;
        if (!big && (GATES.includes(i - 1) && k === 0 && s < 0 || GATES.includes(i + 1) && k === count - 1 && s > 0)) continue;
        both(s * h - w, s * h + w, low - .6, g + tall, w); both(s * h - w - .13, s * h + w + .13, g + tall, g + tall + .28, w + .13);
        if (big) { const m = f.at(s * h, g + tall + .28, 0), q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, r]) => v3(m.x + p * .36, m.y, m.z + r * .36)); for (let j = 0; j < 4; j++) { const c = q[j], d = q[(j + 1) % 4]; kit.tri(c, d, v3(m.x, m.y + 1.25, m.z), v3((c.x + d.x) / 2 - m.x, .3, (c.z + d.z) / 2 - m.z)); } }
      }
      if (!gate) both(-h, h, low - .6, g + .95, .2);
      const y0 = gate ? g + .12 : g + .95, y1 = gate ? g + 2.55 : g + 2.3;
      kit.material = 'iron';
      if (detail === 2) continue;
      for (const v of gate ? [0, 1, 2.35] : [.06, 1.12]) both(-h, h, y0 + v, y0 + v + .05, .025);
      if (detail === 0) { const bars = Math.floor(h * 2 / .17); for (let j = 1; j < bars; j++) { const u = -h + j * h * 2 / bars; both(u - .012, u + .012, y0, y1, .012); } }
      if (gate) { both(-.05, .05, y0, y1 + .5, .04); arch(kit, f, h, y1); }
    }
  }
}
/** The crest of a gate: a bow from pier to pier with a ring in it. */
function arch(kit: MeshKit, f: Facade, h: number, y: number) {
  const n = 14, strip = (p: (i: number, w: number) => Vector3) => { for (let i = 0; i < n; i++) for (const s of [1, -1]) kit.quad(p(i, -.03), p(i + 1, -.03), p(i + 1, .03), p(i, .03), f.out.clone().multiplyScalar(s)); };
  strip((i, w) => { const u = -h * .8 + i / n * h * 1.6; return f.at(u, y + 1.35 * Math.cos(u / h / .8 * Math.PI / 2) ** 1.6 + w, 0); });
  for (const [u, r, v] of [[0, .34, .62], [-.62 * h * .8, .24, .3], [.62 * h * .8, .24, .3]]) strip((i, w) => f.at(u + Math.cos(i / n * Math.PI * 2) * (r + w), y + v + Math.sin(i / n * Math.PI * 2) * (r + w), 0));
}
