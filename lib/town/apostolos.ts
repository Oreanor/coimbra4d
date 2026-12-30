import type { Vector3 } from 'three';
import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from './build.ts';
import type { Ground, House, P } from './city.ts';

// Couraça dos Apóstolos in 2026, off the street photographs of August 2025
// (library/coimbra/photos/commons/couraca-dos-apostolos). Only what a plain
// house front cannot carry. Dossier: today/matematica-apostolos/pass-65.md.
export const VILLA = 2113404544, YARD = 569861731, CORNER = 416094080;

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

/** The outer stair of the yellow villa rises over an arched porch to a tiled landing. */
function villa(kit: MeshKit, ring: P[], detail: Detail, land: Ground) {
  const w = wall(kit, ring[7], ring[8]), { at, slab, box, l } = w;
  const LOW = 66.9, HIGH = 69.35, FOOT = 1.5, TOP = 5.5, IN = 1.75, OUT = 2.1, end = l - .02;
  const tread = (t: number) => LOW + (HIGH - LOW) * Math.min(1, Math.max(0, (t - FOOT) / (TOP - FOOT)));
  const left = 4.15, right = 7.35, middle = (left + right) / 2, half = (right - left) / 2, spring = 66.75, rise = 1.6;
  const foot = (t: number) => w.ground(land, t, OUT) - .3;
  const n = detail === 0 ? 14 : 6;
  // The front wall, with its coping rising along the flight.
  const cuts = [0, FOOT, left, ...Array.from({ length: n - 1 }, (_, i) => middle - half * Math.cos(Math.PI * (i + 1) / n)), right, end, TOP].sort((a, b) => a - b);
  for (let i = 1; i < cuts.length; i++) {
    const [a, b] = [cuts[i - 1], cuts[i]];
    if (b - a < 1e-4) continue;
    const under = (t: number) => t > left - 1e-6 && t < right + 1e-6 && a >= left - 1e-6 && b <= right + 1e-6
      ? spring + rise * Math.sqrt(Math.max(0, 1 - ((t - middle) / half) ** 2)) : foot(t);
    slab('yellow', a, b, [under(a), under(b)], [tread(a) + .92, tread(b) + .92], IN, OUT);
    slab('stoneOld', a, b, [tread(a) + .92, tread(b) + .92], [tread(a) + 1.03, tread(b) + 1.03], IN - .05, OUT + .06);
  }
  // Solid ground under the lower half, an open vault below the landing.
  slab('yellow', 0, left, [foot(0), foot(left)], [tread(0) - .02, tread(FOOT)], 0, IN);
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
  lit(.94, 'stone', OUT + .02); lit(.76, 'glass', OUT + .035);
  if (detail === 0) for (let i = -3; i <= 3; i++) box('white', 1.8 + i * .22 - .018, 1.8 + i * .22 + .018, 64.95, 65.92 - Math.abs(i) * .055, OUT + .03, OUT + .055);
  // Stone post and the little roof over the landing.
  const post = 5.95;
  box('stone', post - .1, post + .1, HIGH + 1.03, HIGH + 2.25, OUT - .27, OUT - .07);
  box('wine', post - .45, end, HIGH + 2.25, HIGH + 2.43, OUT - .29, OUT - .05);
  kit.material = 'tile';
  const [a, b, c, d] = [at(post - .7, HIGH + 2.4, OUT + .3), at(end, HIGH + 2.4, OUT + .3), at(end, HIGH + 3.05, .03), at(post - .2, HIGH + 3.05, .03)];
  kit.quad(a, b, c, d, UP); kit.material = 'wine'; kit.quad(a, b, c, d, DOWN);
  kit.material = 'tile'; kit.tri(at(post - .7, HIGH + 2.4, .03), a, d, UP);
  // Stone guard at the pavement, open for the way in.
  if (detail < 2) for (const [from, to] of [[0, 4.5], [5.6, end]] as const) {
    const count = Math.max(1, Math.round((to - from) / .55)), D = 3.75;
    const g = (t: number) => w.ground(land, t, D);
    for (let i = 0; i < count; i++) {
      const p = from + (to - from) * i / count, q = from + (to - from) * (i + 1) / count;
      slab('stone', p, q, [g(p) - .3, g(q) - .3], [g(p) + .28, g(q) + .28], D - .12, D + .12);
      slab('stone', p, q, [g(p) + .74, g(q) + .74], [g(p) + .92, g(q) + .92], D - .15, D + .15);
      slab('stone', p, p + .2, [g(p) + .28, g(p + .2) + .28], [g(p) + .74, g(p + .2) + .74], D - .1, D + .1);
    }
    slab('stone', to - .2, to, [g(to) - .3, g(to) - .3], [g(to) + .92, g(to) + .92], D - .14, D + .14);
  }
  // Stone course and the plain architectural frame of the relief over the pair of doors.
  const r = wall(kit, ring[8], ring[0]), mid = 3.3, Y = 66.55;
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

export function apostolos(kit: MeshKit, h: House, ring: P[], detail: Detail, land?: Ground) {
  if (!h.front?.profile || !land) return;
  if (h.seed === VILLA && ring.length === 9) villa(kit, ring, detail, land);
  if (h.seed === YARD) yard(kit, detail, land);
  if (h.seed === CORNER && ring.length === 5) gable(kit, ring, detail);
}
