import type { Vector3 } from 'three';
import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade, type Facade, type Opening } from '../../src/world3d/landmarks/parts.ts';
import type { Detail } from './build.ts';
import type { Ground, House } from './city.ts';
import { archAt } from './glazing.ts';
import { like1934 } from './like1934.ts';

/**
 * Two houses by Raul Lino in the Bairro de Santa Cruz, off the photographs in Anacleto 2016 (figs. 29 and 26), the orthophoto
 * and the laser of 2024: Albino Caetano da Silva's (Rua Alexandre Herculano, 1908) and António Maria Pimenta's (Rua Venâncio Rodrigues 11, after 1908).
 * What no photograph shows, the backs and most of the flanks, is plain. Dossier: sites/coimbra-timeline/dossiers/today/raul-lino/README.md
 */
const CAETANO = 2125290965, PIMENTA = 1890770428;
export const isRaulLino = (h: House, year: number) => (h.seed === CAETANO && h.outline?.length === 12 || h.seed === PIMENTA && h.outline?.length === 9) && (year === 2026 || like1934(year));

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
type P3 = [number, number, number];
type XZ = [number, number];
const vec = ([x, y, z]: P3) => v3(x, y, z);

export function raulLino(kit: MeshKit, h: House, year: number, detail: Detail, ground?: Ground) {
  if (h.seed === CAETANO) caetano(kit, year, detail); else { pimenta(kit, year, detail); if (ground) railing(kit, year, ground, detail); }
}

/** The face from `a` to `b`, left to right as seen from outside. */
const side = (kit: MeshKit, a: XZ, b: XZ) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { f: facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -(b[1] - a[1]) / l, (b[0] - a[0]) / l), half: l / 2 };
};
/** A roof plane with the boards of its underside. */
function plane(kit: MeshKit, ...ring: P3[]) {
  kit.material = 'tile'; kit.fan(ring.map(vec), UP);
  kit.material = 'timber'; kit.fan(ring.map(([x, y, z]) => v3(x, y - .12, z)), DOWN);
}
/** The edge of the tiles between two points of the eaves. */
function lip(kit: MeshKit, detail: Detail, ...line: P3[]) {
  if (detail === 2) return;
  for (let i = 0; i + 1 < line.length; i++) {
    const a = vec(line[i]), b = vec(line[i + 1]), out = v3(-(b.z - a.z), 0, b.x - a.x);
    kit.material = 'tile'; for (const s of [1, -1]) kit.quad(a, b, b.clone().setY(b.y - .13), a.clone().setY(a.y - .13), out.clone().multiplyScalar(s));
  }
}
/** The turned-up tile at the corner of an eave. */
function horn(kit: MeshKit, x: number, y: number, z: number, dx: number, dz: number, detail: Detail) {
  if (detail > 0) return;
  const l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, tip = v3(x + ux * .42, y + .3, z + uz * .42), at = (s: number, v: number) => v3(x - uz * s, y + v, z + ux * s);
  kit.material = 'tile';
  kit.tri(at(-.09, .02), at(.09, .02), tip, UP); kit.tri(at(-.09, -.12), at(.09, -.12), tip, DOWN);
  for (const s of [-1, 1]) kit.tri(at(s * .09, -.12), at(s * .09, .02), tip, v3(-uz * s, 0, ux * s));
}
/** Sash bars inside an opening cut into a wall. */
function sash(kit: MeshKit, f: Facade, o: Opening, detail: Detail, depth: number, frame: string) {
  if (detail > 0) return;
  // (every upright goes up to the arch as the wall is cut, in ten pieces)
  const head = (u: number) => archAt(o, 10, u), b = (u0: number, u1: number, y0: number, y1: number, out = .05) => f.block(u0, u1, y0, y1, -depth, -depth + out);
  kit.material = frame;
  for (const s of [-1, 1]) b(o.u + s * (o.half - .04) - .04, o.u + s * (o.half - .04) + .04, o.y0, head(o.u + s * (o.half - .08)), .08);
  b(o.u - o.half, o.u + o.half, o.y0, o.y0 + .08, .08);
  if (o.rise === 0) b(o.u - o.half, o.u + o.half, o.spring - .08, o.spring, .08);
  const rail = o.y0 + (o.spring - o.y0) * (o.rise > 0 ? .86 : .68); b(o.u - o.half, o.u + o.half, rail - .04, rail + .04, .08);
  kit.material = 'white'; b(o.u - .035, o.u + .035, o.y0 + .08, head(o.u), .06);
  for (const s of [-.5, .5]) b(o.u + s * o.half - .014, o.u + s * o.half + .014, rail, head(o.u + s * o.half - Math.sign(s) * .014));
  for (const t of [.33, .66]) { const y = o.y0 + (rail - o.y0) * t; b(o.u - o.half, o.u + o.half, y - .014, y + .014); }
}
const flat = (u: number, half: number, y0: number, y1: number): Opening => ({ u, half, y0, spring: y1, rise: 0 });
/** A wall and its glazed openings; from afar only the panes. */
function glazed(kit: MeshKit, f: Facade, u0: number, u1: number, y0: number, y1: number, o: Opening[], detail: Detail, wall = 'limeOld', frame = 'doorGreen') {
  o = [...o].sort((a, b) => a.u - b.u); kit.material = wall;
  if (detail === 2) { f.panel(u0, u1, y0, y1, 0); kit.material = 'glass'; for (const w of o) f.panel(w.u - w.half, w.u + w.half, w.y0, w.spring + w.rise * .7, .03); return; }
  f.wall(u0, u1, y0, y1, o, detail === 0 ? 10 : 6, { depth: .2, reveal: wall, back: 'glass' });
  for (const w of o) sash(kit, f, w, detail, .2, frame);
}

// ---------------------------------------------------------------- Caetano da Silva, 1908
function caetano(kit: MeshKit, year: number, detail: Detail) {
  // u from the south end of the front (left from the street), d into the plot
  const at = (u: number, d: number): XZ => [495.2 + .073 * u - .9973 * d, 83.7 - .9973 * u - .073 * d], p = (u: number, d: number, y: number): P3 => { const [x, z] = at(u, d); return [x, y, z]; };
  const L = 12.33, W = 3.2, FOOT = 69.8, TOP = 82.55, S = L / 2;
  const { f } = side(kit, at(0, 0), at(L, 0)), n = detail === 0 ? 12 : 6;
  const groups = [[4.78, 5.92, 7.02], [8.98, 10.03, 11.08]].map((g) => g.map((u) => u - S)), a = W - S;
  // the tall block: low windows, windows, tiles, triple windows
  // six lights of the cellar, three and three under one flat arch: the outer ones have a slanting head (off the view of June 2026)
  const cellar = [[4.56, 73.4, 73.6], [5.66, 73.66, 73.66], [6.78, 73.6, 73.4], [8.98, 73.4, 73.6], [10.12, 73.66, 73.66], [11.28, 73.6, 73.4]].map(([u, l, r]) => ({ u: u - S, half: .44, l, r, top: Math.max(l, r) }));
  glazed(kit, f, a, S, FOOT, 74.55, cellar.map((o) => flat(o.u, o.half, 72.8, o.top)), detail);
  for (const { u, half, l, r, top } of cellar) if (l !== r) {
    const slant = (up0: number, up1: number, d: number) => kit.quad(f.at(u - half, l + up0, d), f.at(u + half, r + up0, d), f.at(u + half, Math.min(top + .01, r + up1), d), f.at(u - half, Math.min(top + .01, l + up1), d), f.out);
    kit.material = 'limeOld'; slant(0, 1, .005); kit.material = 'doorGreen'; if (detail < 2) slant(-.07, 0, .004);
  }
  if (detail < 2) { kit.material = 'limeCream'; for (const [u0, u1] of [[4, 7.35], [8.4, 11.85]]) f.block(u0 - S, u1 - S, 72.66, 72.8, 0, .1); }
  glazed(kit, f, a, S, 74.55, 78.35, groups.flat().map((u) => flat(u, .4, 75, 76.75)), detail);
  glazed(kit, f, a, S, 78.35, TOP, groups.flatMap(([l, m, r]) => [flat(l, .37, 79.35, 80.8), { u: m, half: .39, y0: 79.35, spring: 81.05, rise: .39 }, flat(r, .37, 79.35, 80.8)]), detail);
  if (detail < 2) {
    for (const [l, m, r] of groups) {
      kit.material = 'azulejo';
      for (const u of [l - .02, m, r + .02]) f.block(u - .45, u + .45, 77.05, 77.95, 0, .02);
      // the frieze, cut out for the hood of the arch
      for (const [u0, u1] of [[l - .6, m - .77], [m + .77, r + .6]]) f.block(u0, u1, 81.15, 82.1, 0, .02);
      kit.material = 'limeOld';
      const arch: Opening = { u: m, half: .5, y0: 81.05, spring: 81.05, rise: .5 };
      f.surround(arch, .26, .14, n, false);
      for (const [u0, u1] of [[l - .56, m - .5], [m + .5, r + .56]]) f.block(u0, u1, 80.95, 81.1, 0, .16);
      f.block(l - .62, r + .62, 78.22, 78.42, 0, .18);
      for (const u of [(l + m) / 2, (m + r) / 2]) { f.block(u - .085, u + .085, 79.35, 80.75, 0, .1); f.block(u - .13, u + .13, 80.75, 80.95, 0, .14); }
      f.block(l - .5, r + .5, 79.2, 79.35, 0, .1);
      for (const u of [l, m, r]) f.block(u - .46, u + .46, 74.88, 75, 0, .09);
    }
    kit.material = 'limeOld';
    for (const [u0, u1] of [[a, a + .85], [7.62 - S, 8.42 - S], [S - .75, S]]) { f.block(u0, u1, 74.55, 81.85, 0, .07); f.block(u0 - .06, u1 + .06, 81.85, 81.98, 0, .14); f.block(u0 - .13, u1 + .13, 81.98, 82.14, 0, .24); }
  }
  // the low wing over the gateway: an arch, a flat wall, a room with a row of windows between short columns
  glazed(kit, f, -S, a, 75.9, 78.25, [flat(1.02 - S, .5, 76.6, 77.85), flat(2.3 - S, .5, 76.6, 77.85)], detail);
  kit.material = 'limeOld';
  const gate: Opening = { u: 1.54 - S, half: .9, y0: FOOT, spring: 74.45, rise: .6 };
  if (detail === 2) { f.panel(-S, a, FOOT, 75.9, 0); kit.material = 'dark'; f.panel(gate.u - .9, gate.u + .9, FOOT, 74.8, .03); }
  else {
    f.wall(-S, a, FOOT, 75.9, [gate], n, { depth: 1.6, reveal: 'limeOld' }); kit.material = year === 2026 ? 'limeOld' : 'doorGreen'; f.fill(gate, -1.6, n);
    if (year === 2026) {
      // the porch has a door on the left; its gate and the one of the stair beside the house are of wrought iron
      kit.material = 'doorGreen'; f.block(gate.u - .85, gate.u - .05, FOOT, 74.55, -1.6, -1.52); kit.material = 'glass'; f.panel(gate.u - .72, gate.u - .18, 73.2, 74.35, -1.51);
      kit.material = 'iron';
      for (const [u0, u1, lo, hi] of [[gate.u - .88, gate.u + .88, 72.2, 73.65], [-1.12 - S, -.06 - S, 72.25, 73.55]]) {
        const count = Math.round((u1 - u0) / (detail ? .35 : .11)), mid = (u0 + u1) / 2;
        for (let i = 0; i <= count; i++) { const u = u0 + (u1 - u0) * i / count; f.block(u - .01, u + .01, lo, hi + .2 * (1 - Math.cos(Math.PI * (u - mid) / (u1 - u0))), -.12, -.1); }
        for (const y of [lo + .1, lo + .75, hi - .15]) f.block(u0, u1, y - .015, y + .015, -.125, -.095); f.block(mid - .03, mid + .03, lo, hi + .05, -.13, -.09);
      }
      kit.material = 'stone'; for (let i = 0; i < 14; i++) f.block(-1.15 - S, -.02 - S, 71.6, 72.3 + i * .17, -.75 - i * .29, -.46 - i * .29);
    }
    kit.material = 'limeOld'; f.block(-S, a, 75.8, 75.98, 0, .1); f.block(-S, a, 76.42, 76.58, 0, .08);
    for (const u of [.32, 1.66, 2.96]) { f.block(u - .11 - S, u + .11 - S, 76.58, 77.75, 0, .09); f.block(u - .16 - S, u + .16 - S, 77.75, 77.95, 0, .14); }
  }
  // the attic room, level with the front, its eave drawn up in the middle
  const r0 = 5.65 - S, r1 = 10.15 - S, rm = (r0 + r1) / 2, wave = (u: number) => 84.72 + .32 * Math.max(0, Math.cos((u - rm) / (r1 - r0) * Math.PI * 1.35)) ** 1.5, cut = detail === 0 ? 16 : 6;
  glazed(kit, f, r0, r1, TOP - .1, 84.55, [6.9, 7.9, 8.9].map((u) => flat(u - S, .37, 83.55, 84.3)), detail);
  const back = 4.4, q = (u: number, d: number, y: number): P3 => p(u + S, d, y);
  kit.material = 'limeOld';
  for (let i = 0; i < cut; i++) { const u0 = r0 + (r1 - r0) * i / cut, u1 = r0 + (r1 - r0) * (i + 1) / cut; kit.quad(f.at(u0, 84.55, 0), f.at(u1, 84.55, 0), f.at(u1, wave(u1), 0), f.at(u0, wave(u0), 0), f.out); }
  kit.material = 'brick';
  for (const [u, s] of [[r0, -1], [r1, 1]]) kit.quad(vec(q(u, 0, TOP - .1)), vec(q(u, back, TOP - .1)), vec(q(u, back, 84.7)), vec(q(u, 0, 84.7)), f.at(s, 0, 0).sub(f.at(0, 0, 0)));
  const e0 = r0 - .3, e1 = r1 + .3, crown = q(rm, 3.2, 85.6);
  for (let i = 0; i < cut; i++) { const u0 = e0 + (e1 - e0) * i / cut, u1 = e0 + (e1 - e0) * (i + 1) / cut; plane(kit, q(u0, -.35, wave(u0)), q(u1, -.35, wave(u1)), crown); lip(kit, detail, q(u0, -.35, wave(u0)), q(u1, -.35, wave(u1))); }
  plane(kit, q(e0, -.35, 84.72), crown, q(rm, 5.4, 85.6), q(e0, 5.4, 84.72)); plane(kit, q(e1, -.35, 84.72), crown, q(rm, 5.4, 85.6), q(e1, 5.4, 84.72));
  for (const [u, s] of [[e0, -1], [e1, 1]]) { const [x, y, z] = q(u, -.35, 84.72), t = f.at(s, 0, 1).sub(f.at(0, 0, 0)); horn(kit, x, y, z, t.x, t.z, detail); }
  // walls behind the front, closed boxes that stand into one another
  const box = (u0: number, u1: number, d0: number, d1: number, top: number, panes: [number, number][], faces = 'SNW') => {
    for (const [name, c, e] of [['S', at(u0, d1), at(u0, d0)], ['N', at(u1, d0), at(u1, d1)], ['W', at(u1, d1), at(u0, d1)]] as [string, XZ, XZ][]) {
      if (!faces.includes(name)) continue;
      const { f: g, half } = side(kit, c, e), count = Math.max(1, Math.round(half * 2 / 3.1));
      const o = name === 'N' ? [] : panes.flatMap(([y0, y1]) => Array.from({ length: count }, (_, i) => flat(-half + (i + .5) * half * 2 / count, .42, y0, y1)));
      let low = FOOT;
      for (const [y0, y1] of panes) { const cut = y1 + .5; glazed(kit, g, -half, half, low, cut, o.filter((w) => w.y0 === y0), detail); low = cut; }
      kit.material = 'limeOld'; g.panel(-half, half, low, top, 0);
    }
  };
  const rows: [number, number][] = [[75, 76.6], [79.2, 80.8]];
  box(W, L, 0, 11, TOP, [], 'SN');
  { const s = side(kit, at(W, 7.2), at(W, 0)); glazed(kit, s.f, -1.2, 1.2, 79.3, 81.2, [flat(0, .45, 79.7, 80.9)], detail); }
  box(0, W, 0, 7, 78.25, [], 'S'); box(12.3, 13.75, 5.2, 7.4, 82.2, [], 'SN');
  { const e = side(kit, at(12.3, 5.2), at(13.75, 5.2)); kit.material = 'limeOld'; e.f.panel(-e.half, e.half, FOOT, 82.2, 0); const w = side(kit, at(.9, 7.3), at(W, 7.3)); w.f.panel(-w.half, w.half, 78, 82.9, 0); }
  box(.9, 13.75, 7.3, 14.3, 82.9, rows, 'SNW'); box(2.4, 11.1, 14.3, 20.6, 81.6, rows, 'SNW');
  // roofs, eaves off the laser
  const g = .4, E = 82.6;
  plane(kit, p(W - g, -g, E), p(L + g, -g, E), p(7.75, 4.3, 85.5)); plane(kit, p(W - g, -g, E), p(7.75, 4.3, 85.5), p(7.75, 11.2, 85.55), p(W - g, 11.2, E)); plane(kit, p(L + g, -g, E), p(7.75, 4.3, 85.5), p(7.75, 11.2, 85.55), p(L + g, 11.2, E));
  lip(kit, detail, p(W - g, 7, E), p(W - g, -g, E), p(L + g, -g, E), p(L + g, 6, E));
  for (const [u, s] of [[W - g, -1], [L + g, 1]]) { const [x, y, z] = p(u, -g, E), t = f.at(s, 0, 1).sub(f.at(0, 0, 0)); horn(kit, x, y, z, t.x, t.z, detail); }
  plane(kit, p(-g, -g, 78.3), p(W, -g, 78.3), p(W, 1.4, 79.2)); plane(kit, p(-g, -g, 78.3), p(W, 1.4, 79.2), p(W, 5.8, 79.2), p(-g, 7.3, 78.3)); lip(kit, detail, p(-g, 7.3, 78.3), p(-g, -g, 78.3), p(W, -g, 78.3));
  const cw = 84 - .15, R = 12.05;
  plane(kit, p(.5, 15.2, 83), p(.5, 7, 83), p(3.7, R, 85.8)); plane(kit, p(3.7, R, 85.8), p(14, R, 85.8), p(14, 15.6, cw), p(4, 15.6, cw), p(.5, 15.2, 83)); plane(kit, p(.5, 7, 83), p(3.7, R, 85.8), p(14, R, 85.8), p(14, 5, 82.3), p(12.3, 5, 82.3), p(3, 7, 83.2));
  kit.material = 'limeOld'; kit.fan([p(13.75, 5.2, 82.2), p(13.75, 14.3, 82.2), p(13.75, 14.3, 84.3), p(13.75, R, 85.7), p(13.75, 5.2, 82.35)].map(vec), f.at(1, 0, 0).sub(f.at(0, 0, 0)));
  kit.fan([p(1, 14.3, 81.6), p(13.75, 14.3, 81.6), p(13.75, 14.3, 84.2), p(3.6, 14.3, 84.2), p(1, 14.3, 83)].map(vec), f.out.clone().negate());
  lip(kit, detail, p(14, 15.6, cw), p(4, 15.6, cw), p(.5, 15.2, 83), p(.5, 7, 83));
  plane(kit, p(2.1, 21, 82.2), p(2.1, 14.2, 82.2), p(5.3, 14.2, 83.9), p(5.3, 18, 83.9)); plane(kit, p(2.1, 21, 82.2), p(5.3, 18, 83.9), p(8.6, 21, 82.2)); plane(kit, p(8.6, 21, 82.2), p(5.3, 18, 83.9), p(5.3, 14.2, 83.9), p(8.6, 14.2, 82.2));
  plane(kit, p(8.6, 21, 81.9), p(8.6, 14.2, 81.9), p(11.4, 14.2, 81.6), p(11.4, 21, 81.6)); lip(kit, detail, p(11.4, 14.2, 81.6), p(11.4, 21, 81.6), p(8.6, 21, 81.9), p(8.6, 21, 82.2), p(2.1, 21, 82.2), p(2.1, 14.2, 82.2));
}

// ---------------------------------------------------------------- Pimenta, Rua Venâncio Rodrigues 11
const G = 82.1, SILL = G + 2.25, EAVE = 89.35, RIDGE = 92.4, MID = 572.45;
/** A round window in a square field of brick, on two squat columns under the springing. */
function bricked(kit: MeshKit, f: Facade, o: Opening, detail: Detail) {
  const n = detail === 0 ? 12 : 6, w = .42, top = o.spring + o.rise + .42, low = o.spring - .1, d = .05;
  kit.material = 'brick';
  if (detail === 2) { f.panel(o.u - o.half - w, o.u + o.half + w, o.spring + o.rise * .75, top, .02); return; }
  f.surround({ ...o, y0: low }, .16, d + .03, n);
  // the spandrels, out to the square
  const arc = Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (1 - i / n); return [o.u + Math.cos(a) * (o.half + .14), o.spring + Math.sin(a) * (o.rise + .14)]; });
  for (let i = 0; i < n; i++) kit.quad(f.at(arc[i][0], arc[i][1], d), f.at(arc[i + 1][0], arc[i + 1][1], d), f.at(arc[i + 1][0], top, d), f.at(arc[i][0], top, d), f.out);
  for (const s of [-1, 1]) f.block(Math.min(o.u + s * (o.half + .14), o.u + s * (o.half + w)), Math.max(o.u + s * (o.half + .14), o.u + s * (o.half + w)), low, top, 0, d);
  kit.material = 'marble';
  const m = o.half + w + .05;
  for (const s of [-1, 1]) f.block(o.u + s * m - .05, o.u + s * m + .05, o.y0, top + .1, 0, .07);
  f.block(o.u - m - .05, o.u + m + .05, top, top + .1, 0, .07); f.block(o.u - m - .1, o.u + m + .1, o.y0 - .16, o.y0, 0, .16);
  for (const s of [-1, 1]) { const u = o.u + s * (o.half + .2); f.block(u - .13, u + .13, o.y0, low - .3, 0, .16); f.block(u - .16, u + .16, o.y0, o.y0 + .14, 0, .2); f.block(u - .2, u + .2, low - .3, low, 0, .2); }
}
const round = (u: number): Opening => ({ u, half: .6, y0: SILL, spring: SILL + 2.2, rise: .6 });
/** Blue tiles under the eave, one field between each pair of white uprights. */
const frieze = (kit: MeshKit, f: Facade, fields: [number, number][], y: number) => { kit.material = 'azulejo'; for (const [a, b] of fields) f.block(a, b, y, y + .82, 0, .02); };

function pimenta(kit: MeshKit, year: number, detail: Detail) {
  const ring: XZ[] = [[577.8, 124], [567.3, 124], [567.3, 128.6], [566.4, 128.6], [566.4, 136.4], [567.1, 136.4], [567.1, 140.8], [574.9, 140.8], [577.8, 137.4]], FOOT = 80.2;
  const front = side(kit, ring[0], ring[1]), f = front.f, H = front.half, m = 572.55 - MID;
  // the street gable, clipped at the top; u runs from east to west
  const windows = [round(-2.95), round(2.95)], door = flat(m, .62, G + 1.2, G + 3.75);
  glazed(kit, f, -H, H, FOOT, G + 5.6, detail === 2 ? windows : [...windows, door], detail);
  for (const w of windows) bricked(kit, f, w, detail);
  if (detail < 2) { kit.material = 'timber'; f.panel(door.u - .6, door.u + .6, door.y0, door.y0 + .95, -.12); }
  const attic = [flat(m - .78, .6, G + 6.7, G + 8.05), flat(m + .78, .6, G + 6.7, G + 8.05)], slope = (RIDGE - EAVE) / 5.75, line = (u: number) => Math.min(91.25, EAVE + (H + .45 - Math.abs(u)) * slope - .16);
  glazed(kit, f, -1.75, 1.75, G + 5.6, G + 8.35, attic, detail);
  kit.material = 'limeOld';
  const k = H + .45 - (91.25 + .16 - EAVE) / slope; // half of the clipped top
  kit.fan([f.at(-1.75, G + 8.35, 0), f.at(1.75, G + 8.35, 0), f.at(k, 91.25, 0), f.at(-k, 91.25, 0)], f.out);
  for (const s of [-1, 1]) kit.fan([f.at(s * 1.75, G + 5.6, 0), f.at(s * H, G + 5.6, 0), f.at(s * H, line(H), 0), f.at(s * k, 91.25, 0), f.at(s * 1.75, G + 8.35, 0)], f.out);
  if (detail < 2) {
    frieze(kit, f, [[-5.05, -4.1], [-3.85, -1.9], [1.9, 3.85], [4.1, 5.05]], G + 6.0);
    kit.material = 'marble';
    for (const s of [-1, 1]) corner(f, s, H);
    f.block(m - 1.55, m + 1.55, G + 6.55, G + 6.7, 0, .08); f.block(-H, H, FOOT, G + .55, 0, .06);
  }
  // the flanks: the same windows and tiles towards the garden, plain walls behind
  for (let i = 1; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], { f: g, half } = side(kit, a, b), east = i === ring.length - 1, west = i === 3;
    const top = (z: number) => z > 137 ? 89.5 - (z - 137.4) * .57 : EAVE - .02, low = Math.min(top(a[1]), top(b[1]));
    const o = east ? [-4.6, -1.6, 1.4, 4.4].map(round) : west ? [-2, 2].map(round) : i === 6 ? [-2.2, 1.8].map((u) => flat(u, .5, G + 2.4, G + 3.9)) : [];
    glazed(kit, g, -half, half, FOOT, Math.min(low, G + 5.6), o, detail); for (const w of o) if (w.rise) bricked(kit, g, w, detail);
    kit.material = 'limeOld'; kit.quad(g.at(-half, Math.min(low, G + 5.6), 0), g.at(half, Math.min(low, G + 5.6), 0), g.at(half, top(b[1]), 0), g.at(-half, top(a[1]), 0), g.out);
    if (detail < 2 && (east || west)) { const c = Math.round(half * 2 / 1.7); frieze(kit, g, Array.from({ length: c }, (_, j) => [-half + (j + .1) * half * 2 / c, -half + (j + .9) * half * 2 / c] as [number, number]), G + 6.0); }
    if (east && detail < 2) { kit.material = 'marble'; corner(g, 1, half); }
  }
  // roof
  const N = 123.55, x0 = 566.7, x1 = 578.2, S = 132.5;
  const c0 = MID - k - .1, c1 = MID + k + .1, c = 91.5;
  plane(kit, [c0, c, N], [c1, c, N], [MID, RIDGE, 126]);
  plane(kit, [x1, EAVE, N], [c1, c, N], [MID, RIDGE, 126], [MID, RIDGE, S], [x1, EAVE + .1, 137.6]);
  plane(kit, [x0, EAVE, N], [c0, c, N], [MID, RIDGE, 126], [MID, RIDGE, S], [x0, EAVE + .1, 137.6]);
  plane(kit, [MID, RIDGE, S], [x1, EAVE + .1, 137.6], [575.2, 87.6, 141.2], [x0, 87.6, 141.2], [x0, EAVE + .1, 137.6]);
  plane(kit, [566, EAVE, 128.3], [MID, RIDGE, S], [568.9, RIDGE - .1, S]); plane(kit, [566, EAVE, 136.7], [MID, RIDGE, S], [568.9, RIDGE - .1, S]); plane(kit, [566, EAVE, 128.3], [566, EAVE, 136.7], [568.9, RIDGE - .1, S]);
  plane(kit, [569.1, 90.3, 136], [569.1, 90.3, 139.7], [571.4, 88.7, 141.3], [571.4, 88.7, 137.4]); plane(kit, [569.1, 90.3, 136], [569.1, 90.3, 139.7], [566.7, 88.7, 141.3], [566.7, 88.7, 137.4]); plane(kit, [569.1, 90.3, 139.7], [571.4, 88.7, 141.3], [566.7, 88.7, 141.3]);
  kit.material = 'limeOld'; kit.quad(v3(567.1, 87, 140.82), v3(571.1, 87, 140.82), v3(571.1, 88.9, 140.82), v3(567.1, 88.9, 140.82), v3(0, 0, 1)); kit.quad(v3(571.1, 87, 140.82), v3(571.1, 87, 137), v3(571.1, 88.9, 137), v3(571.1, 88.9, 140.82), v3(1, 0, 0));
  lip(kit, detail, [x1, EAVE + .1, 137.6], [x1, EAVE, N], [c1, c, N], [c0, c, N], [x0, EAVE, N], [x0, EAVE, 128.3]); lip(kit, detail, [566, EAVE, 128.3], [566, EAVE, 136.7]);
  horn(kit, x1, EAVE, N, 1, -1, detail); horn(kit, x0, EAVE, N, -1, -1, detail);
  if (detail === 0) for (const [x, y, z] of [[MID, RIDGE, 126], [c1, c, N + .1]]) { kit.material = 'brick'; spike(kit, x, y - .05, z, .1, .75); }
  // 2026: a small raised room behind the ridge, seen on the orthophoto and by the laser only
  if (year === 2026) {
    const X0 = 570.2, X1 = 573.8, Z0 = 128.1, Z1 = 131.3, T = 93.6, q: XZ[] = [[X1, Z0], [X0, Z0], [X0, Z1], [X1, Z1]];
    q.forEach((a, i) => { const s = side(kit, a, q[(i + 1) % 4]); kit.material = 'limeOld'; s.f.panel(-s.half, s.half, 91, T, 0); });
    const r: P3[] = [[X1 + .2, T, Z0 - .2], [X0 - .2, T, Z0 - .2], [X0 - .2, T, Z1 + .2], [X1 + .2, T, Z1 + .2]];
    r.forEach((a, i) => plane(kit, a, r[(i + 1) % 4], [572, 94.7, 129.7]));
  }
  porch(kit, detail);
}
const corner = (f: Facade, s: number, half: number) => { const a = s * half, b = s * (half - .75); f.block(Math.min(a, b), Math.max(a, b), 80.2, G + 5.55, 0, .09); f.block(Math.min(a, b) - .1, Math.max(a, b) + .1, G + 5.55, G + 5.7, 0, .17); f.block(Math.min(a, b) - .17, Math.max(a, b) + .17, G + 5.7, G + 5.85, 0, .24); };
function spike(kit: MeshKit, x: number, y: number, z: number, r: number, h: number) {
  const q = [[-r, -r], [r, -r], [r, r], [-r, r]];
  q.forEach(([a, b], i) => { const [c, d] = q[(i + 1) % 4]; kit.tri(v3(x + a, y, z + b), v3(x + c, y, z + d), v3(x, y + h, z), v3(a + c, .2, b + d)); });
}

/** The porch: brick to the height of a breast, two stout columns, its own tiled cap. Steps come up from the east. */
function porch(kit: MeshKit, detail: Detail) {
  const x0 = 571, x1 = 573.7, z0 = 122.2, z1 = 124, floor = G + 1.2, box = (xa: number, xb: number, za: number, zb: number, ya: number, yb: number) => kit.box((xa + xb) / 2, (za + zb) / 2, ya, yb, (xb - xa) / 2, (zb - za) / 2);
  kit.material = 'brick'; box(x0, x1, z0, z0 + .3, 80.6, floor + .95); box(x0, x0 + .3, z0, z1, 80.6, floor + .95); box(x1 - .3, x1, z0, z0 + .55, 80.6, floor + .95);
  kit.material = 'stone'; box(x0 + .1, x1, z0 + .1, z1, 80.6, floor);
  for (let i = 1; i < 7; i++) box(x1, x1 + .3 * i, z0 + .55, z1, 80.6, floor - .19 * (i - 1) - .19);
  kit.material = 'marble';
  for (const x of [x0 + .2, x1 - .2]) {
    const z = z0 + .2, base = floor + .95;
    if (detail < 2) { box(x - .22, x + .22, z - .22, z + .22, base, base + .12); box(x - .22, x + .22, z - .22, z + .22, base + 1.35, base + 1.55); }
    const n = detail === 0 ? 12 : 6, p = (i: number, y: number, r: number) => v3(x + Math.cos(i / n * Math.PI * 2) * r, y, z + Math.sin(i / n * Math.PI * 2) * r);
    for (let i = 0; i < n; i++) kit.quad(p(i, base, .17), p(i + 1, base, .17), p(i + 1, base + 1.4, .15), p(i, base + 1.4, .15), v3(Math.cos((i + .5) / n * Math.PI * 2), 0, Math.sin((i + .5) / n * Math.PI * 2)));
  }
  kit.material = 'timber'; const beam = floor + 2.5; box(x0 - .1, x1 + .1, z0 + .05, z0 + .3, beam, beam + .22); for (const x of [x0 + .2, x1 - .2]) box(x - .1, x + .1, z0 + .1, z1, beam, beam + .22);
  const y = beam + .22, e: P3[] = [[x0 - .5, y, z0 - .4], [x1 + .5, y, z0 - .4], [x1 + .5, y, z1], [x0 - .5, y, z1]], m = (x0 + x1) / 2, mid = y + .75;
  // a cap that steepens towards the top
  const i: P3[] = [[m - .75, mid, z0 + .55], [m + .75, mid, z0 + .55], [m + .75, mid, z1], [m - .75, mid, z1]], top: P3 = [m, y + 1.75, z1 - .35];
  for (const [a, b] of [[0, 1], [1, 2], [3, 0]]) { plane(kit, e[a], e[b], i[b], i[a]); plane(kit, i[a], i[b], top); lip(kit, detail, e[a], e[b]); }
  if (detail === 0) { spike(kit, top[0], top[1] - .06, top[2], .1, .35); horn(kit, e[0][0], y, e[0][2], -1, -1, 0); horn(kit, e[1][0], y, e[1][2], 1, -1, 0); }
}

/** The garden wall on the street: dark stone, four piers, iron rails and the gate by the east corner. By June 2026 its wall is cream and level, the iron all rust (Street View 40.2080821,-8.4187755). */
function railing(kit: MeshKit, year: number, ground: Ground, detail: Detail) {
  const now = year === 2026;
  const z = 121, posts = [566.8, 572.4, 578.4, 580, 582];
  const box = (xa: number, xb: number, ya: number, yb: number, w: number) => kit.box((xa + xb) / 2, z, ya, yb, (xb - xa) / 2, w);
  for (let i = 0; i < posts.length; i++) {
    const x = posts[i], big = i === 2 || i === 3, y = ground(x, z - .3), w = big ? .32 : .22, top = now ? 85.1 + (big ? .25 : 0) : Math.max(83.35, y + 1) + (big ? 1.35 : .85);
    kit.material = now ? 'stoneDark' : 'limeDark'; box(x - w, x + w, y - .8, top, w); box(x - w - .12, x + w + .12, top, top + .22, w + .12); if (big) box(x - w + .06, x + w - .06, top + .22, top + .5, w - .06);
    if (i + 1 === posts.length) break;
    const n = posts[i + 1], gate = i === 2, a = x + w, b = n - (i + 1 === 2 || i + 1 === 3 ? .32 : .22), low = Math.min(y, ground(n, z - .3)) - .8, crest = now ? 84.2 : Math.max(83.35, ground((a + b) / 2, z) + .85);
    if (!gate) { if (now) { kit.material = 'limeCream'; box(a, b, low, crest - .1, .18); kit.material = 'stoneDark'; box(a, b, crest - .1, crest, .22); } else box(a, b, low, crest, .18); }
    if (detail === 2) continue;
    kit.material = now ? 'terracottaBrown' : 'iron';
    const y0 = gate ? Math.max(y, ground(n, z)) + .1 : crest + .06, y1 = gate ? y0 + 2.1 : crest + (now ? .8 : .95);
    for (const v of gate ? [y0, y0 + .8, y1 - .1] : [y0, y1 - .14]) box(a, b, v, v + .04, .022);
    if (detail === 0) { const c = Math.floor((b - a) / (gate ? .17 : .22)); for (let j = 1; j < c; j++) { const u = a + (b - a) * j / c; box(u - .012, u + .012, y0, y1 + (j % 2 ? .12 : 0), .012); } }
  }
}
