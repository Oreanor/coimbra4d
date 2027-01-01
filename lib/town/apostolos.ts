import type { Vector3 } from 'three';
import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from './build.ts';
import type { Ground, House, P } from './city.ts';

// Couraça dos Apóstolos in 2026, off the street photographs of August 2025
// (library/coimbra/photos/commons/couraca-dos-apostolos). Only what a plain
// house front cannot carry. Dossier: today/matematica-apostolos/pass-65.md.
export const VILLA = 2113404544, ORANGE = 1992970018, MINT = 240467644, YARD = 569861731, CORNER = 416094080, FLORES6 = 1439939617;

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
/** Metres along a wall from its first corner, height over the sea, metres out of it. */
function wall(kit: MeshKit, a: P, b: P) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l;
  const out = v3(-uz, 0, ux), along = v3(ux, 0, uz), back = v3(-ux, 0, -uz), inward = v3(uz, 0, -ux);
  const at = (t: number, y: number, d: number): Vector3 => v3(a[0] + ux * t - uz * d, y, a[1] + uz * t + ux * d);
  const ground = (land: Ground, t: number, d: number) => { const p = at(t, 0, d); return land(p.x, p.z); };
  /** A slab between two stations. Its foot and head can differ at either end. */
  const slab = (m: string, t0: number, t1: number, low: readonly [number, number], high: readonly [number, number], d0: number, d1: number) => {
    kit.material = m;
    const [p, q] = low, [r, s] = high;
    kit.quad(at(t0, p, d1), at(t1, q, d1), at(t1, s, d1), at(t0, r, d1), out);
    kit.quad(at(t0, p, d0), at(t1, q, d0), at(t1, s, d0), at(t0, r, d0), inward);
    kit.quad(at(t0, r, d0), at(t1, s, d0), at(t1, s, d1), at(t0, r, d1), UP);
    kit.quad(at(t0, p, d0), at(t1, q, d0), at(t1, q, d1), at(t0, p, d1), DOWN);
    kit.quad(at(t0, p, d0), at(t0, p, d1), at(t0, r, d1), at(t0, r, d0), back);
    kit.quad(at(t1, q, d0), at(t1, q, d1), at(t1, s, d1), at(t1, s, d0), along);
  };
  const box = (m: string, t0: number, t1: number, y0: number, y1: number, d0: number, d1: number) => slab(m, t0, t1, [y0, y0], [y1, y1], d0, d1);
  return { l, at, out, ground, slab, box };
}

type Wall = ReturnType<typeof wall>;
/** A moulded stone head with a small tiled roof over a window or a door. `head` is the top of its stone frame. */
function tiledHood(kit: MeshKit, w: Wall, t: number, head: number, half: number, detail: Detail) {
  const { at, box, out } = w, a = t - half, b = t + half, eave = head + .2, top = head + .36, D = .36, lip = detail === 0 ? D + .025 : D;
  if (detail === 0) box('stoneOld', a + .16, b - .16, head, head + .11, 0, .1);
  box('stoneOld', a + .07, b - .07, head + .1, head + .2, 0, .22);
  kit.material = 'tile';
  kit.quad(at(a, eave, D), at(b, eave, D), at(b, top, 0), at(a, top, 0), UP);
  kit.quad(at(a, eave, 0), at(b, eave, 0), at(b, eave, lip), at(a, eave, lip), DOWN);
  kit.tri(at(a, eave, 0), at(a, eave, D), at(a, top, 0), at(0, 0, 0).sub(at(1, 0, 0)));
  kit.tri(at(b, eave, 0), at(b, eave, D), at(b, top, 0), at(1, 0, 0).sub(at(0, 0, 0)));
  if (detail > 0) return;
  // Cover tiles: a round of clay over every joint, open at the eaves.
  const n = Math.max(4, Math.round((b - a) / .19)), r = .062, along = at(1, 0, 0).sub(at(0, 0, 0)), back = along.clone().negate();
  for (let k = 0; k < n; k++) {
    const u = a + (b - a) * (k + .5) / n, e = lip, lift = .075;
    const p = at(u - r, eave, e), q = at(u, eave + lift, e), s = at(u + r, eave, e), p1 = at(u - r, top, 0), q1 = at(u, top + lift, 0), s1 = at(u + r, top, 0);
    kit.quad(p, q, q1, p1, back.clone().add(UP)); kit.quad(q, s, s1, q1, along.clone().add(UP)); kit.tri(p, s, q, out);
  }
}

/** The outer stair of the yellow villa rises over an arched porch to a tiled landing. */
function villa(kit: MeshKit, ring: P[], detail: Detail, land: Ground) {
  const w = wall(kit, ring[7], ring[8]), { at, slab, box, l } = w;
  const LOW = 66.9, HIGH = 69.35, FOOT = 1.65, TOP = 5.6, IN = 1.75, OUT = 2.1, end = l - .02, PLASTER = 'stone';
  const tread = (t: number) => LOW + (HIGH - LOW) * Math.min(1, Math.max(0, (t - FOOT) / (TOP - FOOT)));
  // The arch springs low from the pier and dies against the main house just past its crown.
  const left = 4.05, right = end, middle = 6.15, half = middle - left, spring = 66.75, rise = 2.15;
  const curve = (t: number, more = 0) => spring + (rise + more) * Math.sqrt(Math.max(0, 1 - ((t - middle) / (half + more)) ** 2));
  const foot = (t: number) => w.ground(land, t, OUT) - .3;
  const n = detail === 0 ? 14 : 6, last = Math.acos((middle - right) / half);
  const arch = [left, ...Array.from({ length: n - 1 }, (_, i) => middle - half * Math.cos(last * (i + 1) / n)), right];
  // The front wall, with its coping rising along the flight.
  const cuts = [-1.35, 0, FOOT, TOP, ...arch].sort((a, b) => a - b), head = (t: number) => t < 0 ? tread(0) + .92 + t * .95 : tread(t) + .92;
  for (let i = 1; i < cuts.length; i++) {
    const [a, b] = [cuts[i - 1], cuts[i]];
    if (b - a < 1e-4) continue;
    const open = a >= left - 1e-6, under = (t: number) => open ? curve(t) : foot(t);
    slab(PLASTER, a, b, [under(a), under(b)], [head(a), head(b)], IN, OUT);
    slab('stoneDark', a, b, [head(a), head(b)], [head(a) + .11, head(b) + .11], IN - .05, OUT + .06);
  }
  // Its plaster edge, and the smooth vault behind it.
  for (let i = 1; i < arch.length; i++) {
    const [a, b] = [arch[i - 1], arch[i]], [p, q] = [curve(a), curve(b)];
    kit.material = PLASTER; kit.quad(at(a, p, 0), at(b, q, 0), at(b, q, IN), at(a, p, IN), DOWN);
    if (detail === 2) continue;
    const ring = (t: number): readonly [number, number] => { const c = (t - middle) / half; return [Math.min(right, middle + (half + .24) * c), spring + (rise + .24) * Math.sqrt(Math.max(0, 1 - c * c))]; };
    const [A, B] = [ring(a), ring(b)], D = OUT + .05;
    kit.quad(at(a, p, D), at(b, q, D), at(B[0], B[1], D), at(A[0], A[1], D), w.out);
    kit.quad(at(a, p, OUT), at(b, q, OUT), at(b, q, D), at(a, p, D), DOWN);
    const c = ((a + b) / 2 - middle) / half, along = at(1, 0, 0).sub(at(0, 0, 0));
    kit.quad(at(A[0], A[1], OUT), at(B[0], B[1], OUT), at(B[0], B[1], D), at(A[0], A[1], D), along.multiplyScalar(c).addScaledVector(UP, Math.sqrt(Math.max(0, 1 - c * c))));
  }
  // Doors at both ends of the flight: the lower one on the flat, the upper one under the little roof.
  for (const [t, y] of [[.98, LOW], [6.5, HIGH]] as const) {
    if (detail < 2) { for (const s of [-1, 1]) box('stoneOld', t + s * .55 - .1, t + s * .55 + .1, y, y + 2.05, 0, .06); box('stoneOld', t - .65, t + .65, y + 2.05, y + 2.24, 0, .06); }
    box('wine', t - .45, t + .45, y, y + 2.05, 0, .03);
    if (detail === 0) { box('dark', t - .006, t + .006, y + .04, y + 2, .03, .034); for (const s of [-1, 1]) for (const [a, b] of [[.12, .62], [.76, 1.86]]) box('doorRed', t + s * .22 - .13, t + s * .22 + .13, y + a, y + b, .03, .042); }
  }
  // The narrow light beside the door under the vault. The pavement here lies well over the floor of the house.
  if (detail < 2) {
    const t = 5.12, y = 65.02, high = 1.02;
    box('stoneOld', t - .43, t + .43, y - .19, y + high + .19, 0, .05); box('glass', t - .25, t + .25, y, y + high, .04, .055);
    for (const s of [-1, 1]) { box('wine', t + s * .25 - .025, t + s * .25 + .025, y, y + high, .05, .085); if (detail === 0) box('white', t + s * .2 - .025, t + s * .2 + .025, y, y + high, .05, .075); }
    for (const v of [0, high - .05]) box('wine', t - .25, t + .25, y + v, y + v + .05, .05, .085);
    if (detail === 0) { box('white', t - .022, t + .022, y, y + high, .05, .075); for (const v of [.26, .51, .76]) box('white', t - .22, t + .22, y + v - .012, y + v + .012, .05, .07); }
  }
  // Tiled heads over every window seen from the street, and over the lower door.
  const front = wall(kit, ring[0], ring[1]), side = wall(kit, ring[8], ring[0]), bay = (front.l - .4) / 3;
  if (detail < 2) {
    for (const head of [64.86, 68.8, 72.37]) for (let k = 0; k < 3; k++) tiledHood(kit, front, .2 + bay * (k + .5), head, .98, detail);
    for (const t of [1.204, 3.815]) tiledHood(kit, w, t, 72.37, .98, detail);
    tiledHood(kit, w, .98, LOW + 2.24, .8, detail);
    tiledHood(kit, side, 3.26, 72.37, .98, detail);
  }
  // Solid ground under the lower half, an open vault below the landing.
  slab(PLASTER, 0, left, [foot(0), foot(left)], [tread(0) - .02, tread(FOOT)], 0, IN);
  const steps = detail === 0 ? 14 : 5;
  for (let i = 0; i < steps; i++) {
    const a = FOOT + (TOP - FOOT) * i / steps, b = FOOT + (TOP - FOOT) * (i + 1) / steps;
    box('stone', a, b, tread(a) - .25, tread(b), 0, IN);
  }
  box('stone', TOP, end, HIGH - .22, HIGH, 0, IN);
  box('stone', 0, FOOT, LOW - .15, LOW, 0, IN);
  // Low arched light under the flight.
  kit.material = 'stone';
  const lit = (r: number, m: string, d: number) => {
    kit.material = m;
    const ring = [at(1.8 - r, 64.95, d), at(1.8 + r, 64.95, d)];
    for (let i = 0; i <= 8; i++) { const c = Math.PI * i / 8; ring.push(at(1.8 + r * Math.cos(c), 65.6 + r * .5 * Math.sin(c), d)); }
    kit.fan(ring, w.out);
  };
  lit(.96, 'stoneOld', OUT + .02); lit(.76, 'glass', OUT + .035);
  if (detail === 0) {
    for (let i = -4; i <= 4; i++) { const wide = i % 2 ? .012 : .024, u = i * .19 * .96; box('white', 1.8 + u - wide, 1.8 + u + wide, 64.95, 65.6 + .38 * Math.sqrt(Math.max(0, 1 - (u / .76) ** 2)), OUT + .03, OUT + .055); }
    for (const y of [64.95, 65.2, 65.45, 65.68]) box('white', 1.8 - .75, 1.8 + .75, y, y + .025, OUT + .03, OUT + .052);
  }
  // The breast of the landing is one block of stone on a moulding.
  if (detail < 2) { box('stone', TOP + .1, end, HIGH + .16, HIGH + .92, OUT, OUT + .06); box('stoneOld', TOP, end, HIGH + .04, HIGH + .16, OUT, OUT + .15); }
  // Stone post and the little roof over the landing.
  const post = 5.95;
  box('stone', post - .1, post + .1, HIGH + 1.03, HIGH + 2.25, OUT - .27, OUT - .07);
  box('wine', post - .45, end, HIGH + 2.25, HIGH + 2.43, OUT - .29, OUT - .05);
  // Tiles above, boards below, an edge of wood between them; its free end is a hip.
  const cover = (y: number) => [at(post - .7, HIGH + 2.4 + y, OUT + .3), at(end, HIGH + 2.4 + y, OUT + .3), at(end, HIGH + 3.05 + y, .03), at(post - .2, HIGH + 3.05 + y, .03), at(post - .7, HIGH + 2.4 + y, .03)] as const;
  const [a, b, c, d, e] = cover(.03), [a0, b0, c0, d0, e0] = cover(-.05), away = at(0, 0, 1).sub(at(0, 0, 0)), aside = at(-1, 0, 0).sub(at(0, 0, 0));
  kit.material = 'tile'; kit.quad(a, b, c, d, UP); kit.tri(e, a, d, UP);
  kit.material = 'wine'; kit.quad(a0, b0, c0, d0, DOWN); kit.tri(e0, a0, d0, DOWN); kit.quad(a0, b0, b, a, away); kit.quad(e0, a0, a, e, aside);
  // Stone guard at the pavement, open for the way in.
  if (detail < 2) for (const [from, to] of [[0, 4.5], [5.6, end]] as const) {
    const count = Math.max(1, Math.round((to - from) / .55)), D = 3.75;
    const g = (t: number) => w.ground(land, t, D);
    for (let i = 0; i < count; i++) {
      const p = from + (to - from) * i / count, q = from + (to - from) * (i + 1) / count;
      slab('stone', p, q, [g(p) - .3, g(q) - .3], [g(p) + .28, g(q) + .28], D - .12, D + .12);
      slab('stone', p, q, [g(p) + .74, g(q) + .74], [g(p) + .92, g(q) + .92], D - .15, D + .15);
      slab('stone', p, p + .2, [g(p) + .28, g(p + .2) + .28], [g(p) + .74, g(p + .2) + .74], D - .1, D + .1);
      if (detail > 0) continue;
      // The openings are round-headed: the stone comes down in both corners.
      const a = p + .2, m = (a + q) / 2, r = (q - a) / 2, y = (t: number) => g(t) + .74, low = (t: number) => y(t) - r * (1 - Math.sqrt(Math.max(0, 1 - ((t - m) / r) ** 2)));
      for (let k = 0; k < 6; k++) {
        const c = m - r * Math.cos(Math.PI * k / 6), e = m - r * Math.cos(Math.PI * (k + 1) / 6);
        kit.material = 'stone';
        kit.quad(at(c, low(c), D + .1), at(e, low(e), D + .1), at(e, y(e), D + .1), at(c, y(c), D + .1), w.out);
        kit.quad(at(c, low(c), D - .1), at(e, low(e), D - .1), at(e, y(e), D - .1), at(c, y(c), D - .1), w.out.clone().negate());
        kit.quad(at(c, low(c), D - .1), at(e, low(e), D - .1), at(e, low(e), D + .1), at(c, low(c), D + .1), DOWN);
      }
    }
    slab('stone', to - .2, to, [g(to) - .3, g(to) - .3], [g(to) + .92, g(to) + .92], D - .14, D + .14);
  }
  // Stone course and the plain architectural frame of the relief over the pair of windows.
  const r = side, mid = 3.3, Y = 66.55;
  r.box('stone', OUT + .08, r.l, Y, Y + .13, 0, .13);
  if (detail === 2) return;
  r.box('stoneDark', mid - .38, mid + .38, Y + .13, Y + 1.12, 0, .06);
  for (const s of [-1, 1]) {
    r.box('stone', mid + s * .45 - .08, mid + s * .45 + .08, Y + .13, Y + 1.12, 0, .13);
    r.slab('stone', s < 0 ? mid - .88 : mid + .53, s < 0 ? mid - .53 : mid + .88, [Y + .13, Y + .13], s < 0 ? [Y + .3, Y + .8] : [Y + .8, Y + .3], 0, .1);
    r.box('stone', mid + s * .98 - .09, mid + s * .98 + .09, Y + .13, Y + .45, 0, .14);
  }
  r.box('stone', mid - .64, mid + .64, Y + 1.12, Y + 1.27, 0, .2);
}

/** The heavy concrete lip in front of the roof of the two houses of the 1960s. */
function concreteEaves(kit: MeshKit, ring: P[], eaves: number) {
  const w = wall(kit, ring[0], ring[1]);
  w.box('rubbleDark', 0, w.l, eaves - .3, eaves + .28, 0, .7);
  // It stands a little over the tiles, so its back is seen from the yard.
  kit.material = 'rubbleDark'; kit.quad(w.at(0, eaves - .3, 0), w.at(w.l, eaves - .3, 0), w.at(w.l, eaves + .28, 0), w.at(0, eaves + .28, 0), w.out.clone().negate());
}

/** White yard wall with a stone cap. The barred part stands towards the upper house. */
function yard(kit: MeshKit, detail: Detail, land: Ground) {
  const w = wall(kit, [-58.5, -169.4], [-44.6, -167.7]), n = 7;
  for (let i = 0; i < n; i++) {
    const a = w.l * i / n, b = w.l * (i + 1) / n, p = w.ground(land, a, 0), q = w.ground(land, b, 0), barred = i >= 3;
    const h = barred ? 1.15 : 1.95;
    w.slab('white', a, b, [p - .5, q - .5], [p + h, q + h], -.13, .13);
    w.slab('stoneDark', a, b, [p + h, q + h], [p + h + .1, q + h + .1], -.18, .18);
    if (!barred || detail === 2) continue;
    for (const y of [.2, 1.02]) w.slab('wine', a, b, [p + h + y, q + h + y], [p + h + y + .045, q + h + y + .045], -.02, .02);
    const bars = detail === 0 ? 13 : 5;
    for (let j = 0; j < bars; j++) {
      const t = a + (b - a) * (j + .5) / bars, y = p + (q - p) * (j + .5) / bars + h;
      w.box('wine', t - .014, t + .014, y + .1, y + 1.2, -.014, .014);
    }
  }
}

/** Two small lights in the gable above the long eastern balcony. */
function gable(kit: MeshKit, ring: P[], detail: Detail) {
  if (detail === 2) return;
  // LiDAR carries the gable up in the plane of the wall. Its apex stands left of the middle.
  const w = wall(kit, ring[2], ring[3]), mid = 3.05;
  w.box('tile', .02, w.l - .02, 99.97, 100.09, 0, .3);
  for (const s of [-1, 1]) {
    const t = mid + s * .72;
    w.box('stone', t - .43, t + .43, 100.3, 101.36, 0, .05);
    w.box('glass', t - .31, t + .31, 100.4, 101.24, .03, .065);
    w.box('white', t - .02, t + .02, 100.4, 101.24, .04, .085);
    w.box('white', t - .31, t + .31, 100.95, 100.99, .04, .085);
  }
}

/** Rua das Flores 6: two barred cellar lights at the foot of the wall on the upper street (inventory card, PDF p. 5). */
function cellarLights(kit: MeshKit, ring: P[], detail: Detail, land: Ground) {
  if (detail === 2) return;
  const w = wall(kit, ring[3], ring[4]);
  for (const t of [.33 * w.l, .84 * w.l]) {
    const y = w.ground(land, t, .3) + .12;
    w.box('dark', t - .27, t + .27, y, y + .5, 0, .015);
    if (detail === 0) for (let k = -2; k <= 2; k++) w.box('iron', t + k * .12 - .01, t + k * .12 + .01, y - .04, y + .56, .05, .07);
    if (detail === 0) for (const h of [.08, .42]) w.box('iron', t - .29, t + .29, y + h, y + h + .02, .05, .07);
  }
}

export function apostolos(kit: MeshKit, h: House, ring: P[], detail: Detail, land?: Ground) {
  if (!h.front?.profile || !land) return;
  if (h.seed === VILLA && ring.length === 9) villa(kit, ring, detail, land);
  if (h.seed === ORANGE || h.seed === MINT) concreteEaves(kit, ring, h.front.profile.eaves);
  if (h.seed === YARD) yard(kit, detail, land);
  if (h.seed === CORNER && ring.length === 5) gable(kit, ring, detail);
  if (h.seed === FLORES6 && ring.length === 5) cellarLights(kit, ring, detail, land);
}
