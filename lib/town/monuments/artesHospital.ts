// The College of Arts after its rebuilding by the hospitals (marked 1911 on the iron posts of the court). Plan and heights: artesPlan.ts. The court: a
// photograph of before 1938 (alta-346), an air view of the 1960s (portugal-547) and views of 2024 on Wikimedia Commons; the fronts: alta-71, portugal-557,
// gaps1-323 and the project of 1884 (coimbra-468). Dossier: dossiers/artes-hospital.md.
import { steepRoof } from '../../../src/world3d/landmarks/gothic.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import { ACROSS, BAY, BLOCK, columns, DECK, infill, LATER, PAVILION, SPRING, STAIR, TERRACE, WALK, WING, YARD, YARD_HIGH, YARD_LOW } from './artesPlan.ts';
import { courtFaces, facade, footOf, front, highOf, ledge, rail, v3, window, wing, type Box, type Detail, type Facade, type Row, type Skin } from './modernParts.ts';

type Ground = (x: number, z: number) => number;
const SKIN: Skin = { wall: 'white', trim: 'stone', roof: 'tile' }, UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
export const EAVES = 13.6;
const RIDGE = 16.4, INNER = 12.4, NORTH = 11.5, CREST = 14.4, X = 38, D = 72, O = 0.45, IN = 6.6, CUT = 26.2, BACK = YARD[1] - 4.3;

/** Outside: tall windows in every row, what lies in the ground left out. */
function outside(kit: MeshKit, detail: Detail, year: number, ground: Ground) {
  const foot = footOf(ground, [-X, -D, X, 0]), low = footOf(ground, [X, -34, 58, 7]);
  const tall = window(1.3, 4, 0.62, { bars: [2, 4] }), high = window(8, 4, 0.62, { bars: [2, 4] }), short = window(7.7, 2.9, 0.62, { bars: [2, 4] });
  const base = window(-4.6, 2.9, 0.62, { bars: [2, 4] });
  const o = { step: 5.1, cellar: false as const, far: detail === 2 ? 2 : 3, land: ground };
  const dress = (f: Facade, a: number, b: number, top: number) => { if (detail === 2) return; kit.material = 'stone'; for (const [y, h] of [[-0.35, 0.3], [6.6, 0.3]]) ledge(f, a, b, y, y + h, 0.12, detail); ledge(f, a, b, top - 0.42, top, 0.25, detail); };
  const wall = (f: Facade, a: number, b: number, top: number, rows: readonly Row[], y0 = foot, more = {}) => { front(f, a, b, y0, top + 0.17, rows, SKIN, detail, { ...o, ...more }); dress(f, a, b, top); };
  const s = facade(kit, 0, 0, 0, 1), n = facade(kit, 0, -D, 0, -1), l = facade(kit, -X, -D / 2, -1, 0), r = facade(kit, X, -D / 2, 1, 0);
  wall(s, -X, 46.5, EAVES, [tall, high], foot, { hide: (u: number, y: number) => Math.abs(u) < 3.4 && y < 6 || Math.abs(u) < 2 });
  // the west front falls away to the north: taller lights under that half, on either side of the middle bay
  wall(l, -D / 2, -1.6, EAVES, [window(-6.6, 4.6, 0.62, { bars: [2, 5] }), tall, high], foot, { far: 1 }); wall(l, 3.6, D / 2, EAVES, [window(-3.3, 2.1, 0.62, { bars: [2, 2] }), tall, high], foot, { far: 1 });
  wall(l, -1.6, 3.6, EAVES, []);
  wall(r, -D / 2 - infill(year)[1], D / 2, EAVES, [tall, high]);
  const ends = detail === 2 ? [] : [base, tall, high]; wall(n, CUT, X, EAVES, ends); wall(n, -X, -CUT, EAVES, ends);
  const m = facade(kit, 0, -71.4, 0, -1);
  wall(m, -CUT, CUT, NORTH, [base, tall, short], foot, { hide: (u: number) => year >= LATER && u > 1.8 && u < 22.3 });
  // the two wings stand higher than the range between them
  kit.material = 'white';
  for (const q of [-1, 1]) { const out = v3(-q, 0, 0); kit.quad(v3(q * CUT, foot, -D), v3(q * CUT, foot, -71.4), v3(q * CUT, NORTH, -71.4), v3(q * CUT, NORTH, -D), out); }
  r.panel(-22.8, 0, 11.9, EAVES, 0);
  if (year >= LATER) {
    const [x0, z0, x1, z1] = BAY, c = (x0 + x1) / 2, h = (x1 - x0) / 2, k = (z1 - z0) / 2, zc = (z0 + z1) / 2;
    for (const [f, w] of [[facade(kit, c, z0, 0, -1), h], [facade(kit, x0, zc, -1, 0), k], [facade(kit, x1, zc, 1, 0), k]] as const) wall(f, -w, w, 11.9, f.out.x && detail === 2 ? [] : [base, tall, short], foot, { far: 1 });
    kit.material = 'tile'; steepRoof(kit, x0 - O, z0 - O, x1 + O, -65.7, 11.9, CREST, 'z', [6, 0]);
  }
  // the eastern block with its canted end towards São Jerónimo, and what joins it to the college
  const lower = [window(-8.2, 2.9, 0.62, { bars: [2, 4] }), window(-3.6, 2.9, 0.62, { bars: [2, 4] }), tall, high];
  BLOCK.forEach(([a, b], i) => {
    const [c, d] = BLOCK[(i + 1) % BLOCK.length], len = Math.hypot(c - a, d - b), f = facade(kit, (a + c) / 2, (b + d) / 2, -(d - b) / len, (c - a) / len);
    if (i === 5) { kit.material = 'white'; f.panel(-len / 2, len / 2, low, EAVES, 0); return; }
    wall(f, -len / 2, len / 2, EAVES, lower, low, { n: len < 7 ? 1 : undefined, far: len < 7 ? 0 : 1 });
  });
  terrace(kit, YARD_LOW, 3.4, low); if (year >= LATER && detail < 2) {
    terrace(kit, YARD_HIGH, 6.8, low);
    const [a, b, c, d] = STAIR, z = (b + d) / 2, x = (a + c) / 2, up = 14.4; kit.material = 'white';
    facade(kit, c, z, 1, 0).panel(b - z, d - z, 3.4, EAVES, 0); for (const s of [-1, 1]) facade(kit, x, z + s * (d - z), 0, s).wall(a - x, c - x, 3.4, EAVES, [], 1);
    kit.material = 'tile'; kit.quad(v3(a - 1, up, b - 0.2), v3(a - 1, up, d + 0.2), v3(c + 0.3, EAVES, d + 0.2), v3(c + 0.3, EAVES, b - 0.2), UP);
    kit.material = 'white'; for (const e of [b, d]) kit.tri(v3(a, EAVES, e), v3(c, EAVES, e), v3(a, up - 0.21, e), v3(0, 0, e === b ? -1 : 1));
  }
  const [i0, j0, i1, j1] = infill(year), e = facade(kit, (i0 + i1) / 2, j0, 0, -1);
  wall(e, -(i1 - i0) / 2, (i1 - i0) / 2, 11.83, detail === 2 ? [] : [lower[1], tall, short], low);
  kit.material = 'stoneDark'; kit.quad(v3(i0, 12, j0), v3(i1, 12, j0), v3(i1, 12, j1), v3(i0, 12, j1), UP);
  kit.material = 'white'; facade(kit, 0, j1, 0, -1).panel(-i1, -i0, 11.9, EAVES, 0); facade(kit, i1, (j0 + j1) / 2, 1, 0).panel(0, (j1 - j0) / 2, low, 12, 0);
  if (year >= LATER) wing(kit, { box: WING, eaves: 13.9, rise: 2.3, along: 'z', skin: SKIN, rows: lower, step: 5.1, cellar: false, far: 1, leave: (face) => face === 'f' }, ground, detail);
}

/** The yard under the east front: walls up to a level floor. */
function terrace(kit: MeshKit, ring: readonly (readonly [number, number])[], top: number, foot: number) {
  kit.material = 'plaster';
  ring.forEach(([a, b], i) => { const [c, d] = ring[(i + 1) % ring.length], l = Math.hypot(c - a, d - b); if (a > 38 || c > 38) facade(kit, (a + c) / 2, (b + d) / 2, (d - b) / l, (a - c) / l).panel(-l / 2, l / 2, foot, top, 0); });
  kit.material = 'stoneDark'; kit.fan(ring.map(([x, z]) => v3(x, top, z)), UP);
}
function roofs(kit: MeshKit, detail: Detail, year: number) {
  const p = v3, R = X - IN, E = X + O, zr = -IN, zh = -65.4, zi = YARD[3] - O, xi = YARD[2] - O, zn = -D - O;
  kit.material = 'tile';
  // the south range runs on to the eastern block; its other sides turn round the court, one slope over range and gallery
  kit.quad(p(-E, EAVES, O), p(46.3, EAVES, O), p(52, RIDGE, zr), p(-R, RIDGE, zr), UP);
  kit.quad(p(-R, RIDGE, zr), p(R, RIDGE, zr), p(xi, INNER, zi), p(-xi, INNER, zi), UP);
  kit.quad(p(R, RIDGE, zr), p(52, RIDGE, zr), p(46.3, EAVES, zr * 2 - O), p(E, EAVES, zr * 2 - O), UP);
  kit.quad(p(-E, EAVES, O), p(-R, RIDGE, zr), p(-R, RIDGE, zh), p(-E, EAVES, zn), UP); kit.quad(p(E, EAVES, zr * 2 - O), p(R, RIDGE, zr), p(R, RIDGE, zh), p(E, EAVES, zn), UP);
  const cut = RIDGE - (RIDGE - INNER) * (R - CUT) / (R - xi), zc = zn + (cut - EAVES) / (RIDGE - EAVES) * (zh - zn);
  for (const s of [-1, 1]) {
    kit.fan([p(s * R, RIDGE, zr), p(s * xi, INNER, zi), p(s * xi, INNER, BACK), p(s * CUT, cut, BACK)], UP); kit.fan([p(s * R, RIDGE, zr), p(s * CUT, cut, BACK), p(s * CUT, cut, zc), p(s * R, RIDGE, zh)], UP);
    kit.fan([p(s * E, EAVES, zn), p(s * CUT, EAVES, zn), p(s * CUT, cut, zc), p(s * R, RIDGE, zh)], UP);
  }
  // what shows of the wings over the lower range, up to the very edge of their roof
  kit.material = 'white'; const lo = NORTH - 0.6;
  for (const s of [-1, 1]) { kit.fan([p(s * CUT, lo, -D), p(s * CUT, lo, BACK), p(s * CUT, cut, BACK), p(s * CUT, cut, zc), p(s * CUT, EAVES, -D)], p(-s, 0, 0)); kit.quad(p(s * xi, lo, BACK), p(s * CUT, lo, BACK), p(s * CUT, cut, BACK), p(s * xi, INNER, BACK), p(0, 0, -1)); }
  // the lower northern range
  kit.material = 'tile';
  const top = -65.7; kit.quad(p(-CUT, NORTH, -71.85), p(CUT, NORTH, -71.85), p(CUT, CREST, top), p(-CUT, CREST, top), UP); kit.quad(p(-CUT, CREST, top), p(CUT, CREST, top), p(CUT, NORTH, BACK + O), p(-CUT, NORTH, BACK + O), UP);
  const y0 = YARD[1];
  if (year < TERRACE) kit.quad(p(-xi, NORTH, BACK + O), p(xi, NORTH, BACK + O), p(xi, 10.2, y0 + O), p(-xi, 10.2, y0 + O), UP);
  else { kit.material = 'stoneDark'; kit.quad(p(-YARD[2], 10, BACK), p(YARD[2], 10, BACK), p(YARD[2], 10, y0), p(-YARD[2], 10, y0), UP); kit.material = 'white'; facade(kit, 0, BACK, 0, 1).panel(-CUT, CUT, 9.9, NORTH + 0.17, 0); }
  // the eastern block
  kit.material = 'tile'; const a = p(52, 16.3, 0.4), b = p(52, 16.3, -19.8), q = [p(46.05, EAVES, 1.9), p(49.1, EAVES, 6.6), p(55, EAVES, 6.6), p(57.95, EAVES, 3.2), p(57.95, EAVES, -25.95), p(46.05, EAVES, -25.95)];
  kit.tri(q[0], q[1], a, UP); kit.tri(q[1], q[2], a, UP); kit.tri(q[2], q[3], a, UP); kit.quad(q[3], q[4], b, a, UP); kit.tri(q[4], q[5], b, UP); kit.quad(q[5], q[0], a, b, UP);
  { // the range across the lower part between the two
    const [x0, z0, x1, z1] = ACROSS, y = 12.7, h = 15.4, m = (z0 + z1) / 2, l = 34.7, k = 49.3;
    kit.quad(p(x0, y, z0 - 0.3), p(x1, y, z0 - 0.3), p(k, h, m), p(l, h, m), UP); kit.quad(p(x0, y, z1 + 0.3), p(x1, y, z1 + 0.3), p(k, h, m), p(l, h, m), UP);
    kit.material = 'white'; facade(kit, 0, z0, 0, -1).panel(-x1, -x0, 11.9, y, 0); facade(kit, 0, z1, 0, 1).panel(x0, x1, 11.9, y, 0);
  }
  // the undersides of the eaves
  if (!detail) {
    kit.material = 'stone'; const y = EAVES - 0.02, strip = (u0: number, w0: number, u1: number, w1: number) => kit.quad(p(u0, y, w0), p(u1, y, w0), p(u1, y, w1), p(u0, y, w1), DOWN);
    strip(-E, 0, 46.5, O); strip(-E, zn, -X, O); strip(X, zn, E, -14); strip(-E, zn, -CUT, -D); strip(CUT, zn, E, -D);
  }
  // little towers at the inner corners of the north range, and the flues
  if (detail < 2) for (const x of [-23.95, 23.95]) {
    kit.material = 'white'; kit.box(x, -60.4, 11, 15.5, 1.5, 1.5, [false, false]);
    kit.material = 'tile'; steepRoof(kit, x - 1.8, -62.2, x + 1.8, -58.6, 15.5, 17.2, 'z', [1.79, 1.79]);
    kit.material = 'stone'; kit.quad(p(x - 1.8, 15.49, -62.2), p(x + 1.8, 15.49, -62.2), p(x + 1.8, 15.49, -58.6), p(x - 1.8, 15.49, -58.6), DOWN);
  }
  kit.material = 'white'; if (detail < 2) for (const [x, z, y] of [[36, -67.5, 17.8], [37.3, -17.2, 17.2]]) kit.box(x, z, EAVES, y, 0.5, 0.4);
}

/** Arches on the old columns below; above them an open walk under the roof on iron posts, closed on the north side. */
function court(kit: MeshKit, detail: Detail, year: number, ground: Ground) {
  const floor = highOf(ground, YARD, 1.5), y = floor + 0.075, G = WALK, T = detail === 2;
  courtFaces(kit, YARD).forEach(({ f, half }, side) => {
    const us = columns(half), north = side === 0, w = half + G, at = f.at, holes = us.slice(1).map((u, i) => { const h = (u - us[i]) / 2 - 0.22; return { u: (u + us[i]) / 2, half: h, y0: SPRING, spring: SPRING, rise: h > 1.4 ? 1.35 : h }; });
    const back = facade(kit, at(0, 0, -G).x, at(0, 0, -G).z, f.out.x, f.out.z);
    kit.material = 'white';
    if (detail) {
      f.panel(-half, half, -1, DECK, 0); kit.material = 'dark'; for (const [i, o] of holes.entries()) if (!T || i === holes.length >> 1) f.fill({ ...o, y0: floor }, 0.08, T ? 2 : 4);
    } else {
      f.wall(-half, half, SPRING, DECK, holes, 6, { depth: 0.45, reveal: 'stone', jambs: false }); kit.material = 'stone'; for (const o of holes) archivolt(f, o);
      kit.material = 'white'; back.panel(-w, w, y, 5.1, 0); kit.quad(at(-w, 5.1, -G), at(w, 5.1, -G), at(w, 5.1, -0.45), at(-w, 5.1, -0.45), DOWN); facade(kit, at(0, 0, -0.45).x, at(0, 0, -0.45).z, -f.out.x, -f.out.z).wall(-half, half, SPRING, 5.1, holes.map((o) => ({ ...o, u: -o.u })).reverse(), 6);
      for (const [i, o] of holes.entries()) if (i % 3 === 1 && !(side === 2 && Math.abs(o.u) < 3)) { kit.material = 'stone'; back.panel(o.u - 0.75, o.u + 0.75, y, 3, 0.03); kit.material = 'door'; back.panel(o.u - 0.55, o.u + 0.55, y, 2.8, 0.06); }
      paving(kit, f, half, y); shafts(kit, f, us, y);
    }
    if (north) {
      const top = year < TERRACE ? 10.2 : 10.1;
      if (year < TERRACE) { front(f, -half, half, DECK, top, [window(7.5, 1.95, 0.52, { bars: [2, 3] })], SKIN, detail, { n: holes.length, cellar: false, far: 3, lite: false }); if (!T) { kit.material = 'stone'; f.block(-half, half, top - 0.3, top, 0, 0.35); } }
      else {
        kit.material = 'glass'; f.panel(-half, half, DECK, 9.5, 0); kit.material = 'white'; f.panel(-half, half, 9.5, top, 0);
        if (!T) { kit.material = 'lead'; f.block(-half, half, 5.9, 6.85, 0, 0.1); f.block(-half, half, 9.45, 9.65, 0, 0.12); if (!detail) { f.panel(-half, half, 8.65, 8.73, 0.05); for (const u of [...us, ...holes.map((o) => o.u)]) f.panel(u - 0.05, u + 0.05, 6.85, 9.45, 0.05); } }
      }
      return;
    }
    // the open walk: its deck, wall, ceiling, posts and rail
    kit.material = 'paving'; kit.quad(at(-half, DECK, 0), at(half, DECK, 0), at(w, DECK, -G), at(-w, DECK, -G), UP);
    const doors = window(DECK + 0.05, 3.7, 0.55, { bars: [2, 4], only: (i) => i % 3 === 1 }), lights = window(DECK + 0.95, 2.8, 0.55, { bars: [2, 3], only: (i) => i % 3 !== 1 });
    front(back, -w, w, DECK, T ? INNER + 1.65 : INNER, [doors, lights], SKIN, detail, { step: 3.9, cellar: false, far: 1 });
    kit.material = 'plaster'; if (!T) kit.quad(at(-half - 0.1, INNER - 0.3, O - 0.05), at(half + 0.1, INNER - 0.3, O - 0.05), at(w, INNER - 0.3, -G), at(-w, INNER - 0.3, -G), DOWN);
    kit.material = 'stone'; const e = half - O; kit.quad(at(-e, INNER - 0.3, O), at(e, INNER - 0.3, O), at(e, INNER, O), at(-e, INNER, O), f.out);
    if (T) return;
    f.block(-half, half, DECK - 0.22, DECK, 0, 0.14); kit.material = 'bronzePatina';
    for (const u of us.slice(side === 2 ? 0 : 1)) { const q = at(u, 0, -0.16); if (detail) kit.box(q.x, q.z, DECK, INNER - 0.3, 0.09, 0.09, [false, false]); else turned(kit, q.x, q.z, [[0.13, DECK], [0.13, DECK + 1.05], [0.065, DECK + 1.15], [0.1, INNER - 0.3]], 4); }
    bars(f, -half, half, detail);
  });
  // where the side walks run on past the court to the north range
  kit.material = 'white'; const [l, t, r] = YARD, low = year < TERRACE ? 9.5 : 6.6;
  for (const [x, s] of [[l, 1], [r, -1]]) kit.quad(v3(x, low, BACK), v3(x, low, t), v3(x, INNER, t), v3(x, INNER, BACK), v3(s, 0, 0));
  kit.quad(v3(l - G, DECK, t), v3(l, DECK, t), v3(l, INNER, t), v3(l - G, INNER, t), v3(0, 0, 1)); kit.quad(v3(r, DECK, t), v3(r + G, DECK, t), v3(r + G, INNER, t), v3(r, INNER, t), v3(0, 0, 1));
  kit.material = 'lawn'; kit.quad(v3(l, floor + 0.04, t), v3(r, floor + 0.04, t), v3(r, floor + 0.04, YARD[3]), v3(l, floor + 0.04, YARD[3]), UP);
  if (year < LATER) return;
  // the arched pavilion against the western walk, a terrace on it
  const [x0, z0, x1, z1] = PAVILION, zc = (z0 + z1) / 2, xc = (x0 + x1) / 2;
  for (const [f, h, n] of [[facade(kit, x1, zc, 1, 0), (z1 - z0) / 2, 3], [facade(kit, xc, z1, 0, 1), (x1 - x0) / 2, 2], [facade(kit, xc, z0, 0, -1), (x1 - x0) / 2, 2]] as const) {
    front(f, -h, h, -1, DECK, [{ y: 1.3, t: 4, w: 0.72, rise: 0.72, bars: [3, 5] }], SKIN, detail, { n, cellar: false, far: 1, hide: () => T });
    if (!T) { kit.material = 'stone'; f.block(-h, h, DECK - 0.25, DECK, 0, 0.16); bars(f, -h, h, detail); }
  }
  kit.material = 'paving'; kit.quad(v3(x0, DECK, z0), v3(x1, DECK, z0), v3(x1, DECK, z1), v3(x0, DECK, z1), UP);
}
/** The flat stone band round an arch. */
function archivolt(f: Facade, o: { u: number; half: number; spring: number; rise: number }) {
  const n = 6, q = (i: number, g: number) => { const a = Math.PI * i / n; return f.at(o.u + Math.cos(a) * (o.half + g), o.spring + Math.sin(a) * (o.rise + g), 0.035); };
  for (let i = 0; i < n; i++) f.kit.quad(q(i, 0), q(i + 1, 0), q(i + 1, 0.14), q(i, 0.14), f.out);
}
/** The iron rail at the edge of the upper walk. */
function bars(f: Facade, a: number, b: number, detail: Detail) {
  if (detail) { rail(f, a, b, DECK, 1, -0.16, 'iron', detail, false); return; }
  f.kit.material = 'iron'; for (const [y, h] of [[DECK + 0.95, 0.05], [DECK + 0.1, 0.03]]) f.block(a, b, y, y + h, -0.18, -0.14);
  const n = Math.round((b - a) / 0.6); for (let i = 0; i <= n; i++) { const u = a + (b - a) * i / n; f.panel(u - 0.014, u + 0.014, DECK, DECK + 0.95, -0.16); }
}
/** Marble in two colours (alta-346). */
function paving(kit: MeshKit, f: Facade, half: number, y: number) {
  const G = WALK, at = (u: number, d: number, h = y) => f.at(u, h, -d), count = Math.round(2 * half / (G / 4)), du = 2 * half / count;
  kit.material = 'marble'; kit.quad(at(-half, 0), at(half, 0), at(half + G, G), at(-half - G, G), UP);
  kit.material = 'stoneDark'; for (let j = 0; j < 4; j++) for (let i = j % 2; i < count; i += 2) { const a = i * du - half, b = j * G / 4, h = y + 0.012; kit.quad(at(a, b, h), at(a + du, b, h), at(a + du, b + G / 4, h), at(a, b + G / 4, h), UP); }
}
/** The columns on their high feet; the pairs beside the wide arch share one. */
function shafts(kit: MeshKit, f: Facade, us: number[], y: number) {
  const m = us.length / 2; kit.material = 'stone';
  for (const [i, u] of us.entries()) {
    if (i === us.length - 1) break; // (the next side has the corner)
    const p = f.at(u, 0, -0.22), pair = i === m - 2 || i === m - 1 || i === m || i === m + 1;
    if (!pair) { kit.box(p.x, p.z, y - 0.04, y + 0.22, 0.5, 0.5, [false, true]); kit.box(p.x, p.z, y + 0.22, y + 1, 0.39, 0.39, [false, false]); kit.box(p.x, p.z, y + 1, y + 1.13, 0.45, 0.45, [false, true]); }
    turned(kit, p.x, p.z, [[0.32, y + 1.13], [0.25, y + 1.22], [0.22, 3.14], [0.36, 3.36]], 6); kit.box(p.x, p.z, 3.36, SPRING, 0.39, 0.39, [true, false]);
  }
  for (const [a, b] of [[us[m - 2], us[m - 1]], [us[m], us[m + 1]]]) {
    f.block(a - 0.5, b + 0.5, y - 0.04, y + 0.22, -0.72, 0.28); f.block(a - 0.39, b + 0.39, y + 0.22, y + 1, -0.61, 0.17); f.block(a - 0.45, b + 0.45, y + 1, y + 1.13, -0.67, 0.23);
    const g = facade(kit, f.at(0, 0, -0.67).x, f.at(0, 0, -0.67).z, -f.out.x, -f.out.z); g.panel(-b - 0.45, -a + 0.45, y, y + 1.13, 0);
  }
}

export function artesHospital(kit: MeshKit, detail: Detail, year: number, ground: Ground) {
  outside(kit, detail, year, ground); roofs(kit, detail, year); court(kit, detail, year, ground);
  if (detail === 2) return;
  // two lights side by side over the door
  const s = facade(kit, 0, 0, 0, 1); kit.material = 'stone'; s.panel(-1.3, 1.3, 7.8, 12.2, 0.05);
  for (const q of [-0.6, 0.6]) { kit.material = 'glass'; s.panel(q - 0.5, q + 0.5, 8, 12, 0.08); if (!detail) { kit.material = 'white'; s.panel(q - 0.03, q + 0.03, 8, 12, 0.1); for (const y of [8.8, 9.6, 10.4, 11.2]) s.panel(q - 0.5, q + 0.5, y - 0.03, y + 0.03, 0.1); } }
}
