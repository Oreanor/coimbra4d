import type { Builder } from '../build.ts';
import { band, sheet, sideOf, UP, DOWN, type P2 } from './eastParts.ts';
import { boxFaces, crossOn, facade, fan, footOf, front, ledge, rowLayout, shaped, v3, walling, window, wing, type Detail, type Facade, type Row, type Skin } from './modernParts.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';

/**
 * The farm of the monks of São Jerónimo on the hill of Cumeada: the springs, the chapel, the monks' house and the main house. Dossier: sites/coimbra-timeline/dossiers/quinta-sao-jeronimo.md.
 *   KNOWN: plans, heights and roofs of all four by the laser of 2024 and the air photographs of 2004-2025; the springs and the chapel's front by photographs of 2012-13; the back of the main house
 *   by street panoramas of 2015-2026; what each is and of which century: Mascarenhas de Lemos 1996, J. M. O. Lemos 2004.
 *   GUESS: the front of the main house (told of in words only: a gallery of five bays between two small towers, arms in the gable, a round stair), the windows of the monks' house, the springs before their tiles.
 */
const LIME: Skin = { wall: 'white', trim: 'stone', roof: 'tile' }, PINK: Skin = { wall: 'pink', trim: 'stone', roof: 'tile' };

/** A moulding that climbs along a gable from one place of a face to another, `h` high and `d` out, with a row of tiles on it. */
function rake(f: Facade, [u0, y0]: P2, [u1, y1]: P2, h: number, d: number, stone: string, tiles: number, detail: Detail) {
  const { kit, at, out } = f, up = at(0, 1, 0).sub(at(0, 0, 0)).multiplyScalar(Math.abs(u1 - u0)).add(at(1, 0, 0).sub(at(0, 0, 0)).multiplyScalar(-(y1 - y0) * Math.sign(u1 - u0)));
  kit.material = stone; kit.quad(at(u0, y0 - h, d), at(u1, y1 - h, d), at(u1, y1, d), at(u0, y0, d), out); kit.quad(at(u0, y0 - h, 0), at(u1, y1 - h, 0), at(u1, y1 - h, d), at(u0, y0 - h, d), up.clone().negate());
  kit.material = tiles ? 'tile' : stone; const e = tiles ? 0.09 : 0;
  kit.quad(at(u0, y0 + e, d + e), at(u1, y1 + e, d + e), at(u1, y1 + e, -tiles), at(u0, y0 + e, -tiles), up);
  if (tiles && detail < 2) { kit.quad(at(u0, y0, d + e), at(u1, y1, d + e), at(u1, y1 + e, d + e), at(u0, y0 + e, d + e), out); kit.quad(at(u0, y0 + e, -tiles), at(u1, y1 + e, -tiles), at(u1, y1 - 0.3, -tiles), at(u0, y0 - 0.3, -tiles), out.clone().negate()); }
}

// ---- the springs -----------------------------------------------------------------
/** In metres over the bottom of the tank: the terrace before the springs, the head of the back wall. The middle of the main arch. */
export const SPRINGS = { terrace: 1.4, head: 6.6, middle: 1.5, side: [-2.17, 5.3], tank: [[-6, -0.45], [-6, -5.6], [2.2, -6.1], [5.2, -3.6], [5.2, -0.45]] as P2[] } as const;
const T = SPRINGS.terrace, HEAD = SPRINGS.head;
/** The walls that close the hollow, from the front on the left round to the front on the right, each corner with the height of its head over the terrace. */
const HOLLOW: readonly (readonly [number, number, number])[] = [[-9.6, -0.45, 1.9], [-9.35, -4.5, 4.9], [-8.7, -7.8, 5], [-8.1, -11, 5.2], [-6.4, -13.5, 5.2], [7, -13.5, 4.9], [7, -11, 4.9], [7.1, -8.5, 4.85], [7.6, -6, 4.75], [8.5, -3.5, 4.5], [9.9, -0.45, 4.2]];
/** A label of painted tiles in a scrolled outline, grey in the photograph of 2013; its verses are not written. */
function label(f: Facade, u: number, y: number, w: number, h: number, detail: Detail) {
  const { kit } = f; kit.material = 'mosaicGrey'; if (detail === 2) return f.panel(u - w, u + w, y, y + h, 0.05);
  shaped(f, u, [[0.6, 0], [0.94, 0.16], [1, 0.34], [0.88, 0.5], [0.94, 0.72], [0.98, 0.95], [0.72, 0.9], [0.3, 1]].map(([a, b]): P2 => [a * w, y + b * h]).sort((a, b) => a[1] - b[1]), 0, 0.04);
  if (!detail) { kit.material = 'limeIce'; shaped(f, u, [[0.44, 0.3], [0.56, 0.38], [0.56, 0.52], [0.44, 0.6]].map(([a, b]): P2 => [a * w, y + b * h]), 0.04, 0.055); }
}
/** The crest in the gap over the main arch: two pyramids on blocks, two discs that run into scrolls, a pier with a diamond under a pyramid. Off the photograph of 2013, 4 mm to a pixel. */
function crest(f: Facade, c: number, y: number, detail: Detail) {
  const { kit } = f; kit.material = 'stone';
  f.block(c - 2.08, c + 2.08, y - 0.06, y + 0.1, -0.35, 0.2); if (detail === 2) return f.block(c - 1.4, c + 1.4, y + 0.1, y + 0.75, -0.1, 0.06);
  for (const s of [-1, 1]) {
    const u = c + s * 1.7; shaped(f, u, [[0.17, y + 0.1], [0.17, y + 0.56], [0.2, y + 0.6], [0.16, y + 0.66], [0.04, y + 1.05]], -0.28, 0.06, true);
    // the disc and the scroll beside the pier, with the dip of stone between them
    const n = detail ? 4 : 9, d = Array.from({ length: n + 1 }, (_, i): P2 => { const a = Math.PI * i / n; return [Math.sin(a) * 0.3, y + 0.42 - Math.cos(a) * 0.32]; });
    shaped(f, c + s * 1.06, d, -0.2, 0.04, true); shaped(f, c + s * 0.44, d.map(([a, b]): P2 => [a * 0.45, y + 0.68 + (b - y - 0.42) * 0.5]), -0.2, 0.05, true);
    const dip = [[0.24, 0.62], [0.4, 0.46], [0.6, 0.38], [0.8, 0.42], [0.98, 0.6]];
    for (let i = 1; i < dip.length; i++) { const [[a, p], [b, q]] = [dip[i - 1], dip[i]], [l, r] = [c + s * a, c + s * b]; kit.quad(f.at(l, y + 0.1, 0.02), f.at(r, y + 0.1, 0.02), f.at(r, y + q, 0.02), f.at(l, y + p, 0.02), f.out); kit.quad(f.at(l, y + 0.1, -0.18), f.at(r, y + 0.1, -0.18), f.at(r, y + q, -0.18), f.at(l, y + p, -0.18), f.out.clone().negate()); kit.quad(f.at(l, y + p, 0.02), f.at(r, y + q, 0.02), f.at(r, y + q, -0.18), f.at(l, y + p, -0.18), UP); }
    if (!detail) { kit.material = 'stoneOld'; shaped(f, c + s * 1.06, d.map(([a, b]): P2 => [a * 0.72, y + 0.42 + (b - y - 0.42) * 0.72]), 0.04, 0.06); kit.material = 'stone'; }
  }
  shaped(f, c, [[0.25, y + 0.1], [0.25, y + 0.84], [0.31, y + 0.88], [0.31, y + 0.94], [0.22, y + 0.98], [0.04, y + 1.38]], -0.28, 0.12, true);
  if (!detail) { kit.material = 'stoneOld'; shaped(f, c, [[0, y + 0.3], [0.16, y + 0.52], [0, y + 0.74]], 0.12, 0.14); }
}
/** hieronymiteSprings: a hollow cut in the slope and lined with white walls, three springs in arches at its back, one at each side, a tank of water before them. look.plain: before the tiles and the crest of the 18th century;
 *  look.now: an iron railing round the tank, a plain door where the spring of the right side was. */
const hieronymiteSprings: Builder = (kit, it, ground, detail) => {
  const plain = !!it.look?.plain, now = !!it.look?.now, c = SPRINGS.middle, n = [12, 5, 3][detail], low = Math.min(footOf(ground, [-9.6, -13.5, 9.9, 0.3]), -0.9), thick = 0.5;
  const q = HOLLOW.map(([x, z]): P2 => [x, z]), away = q.map((p, i): P2 => { const k = (a: P2, b: P2): P2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }, a = k(q[Math.max(0, i - 1)], q[Math.max(1, i)]), b = k(q[Math.min(i, q.length - 2)], q[Math.min(i + 1, q.length - 1)]), w = 1 + a[0] * b[0] + a[1] * b[1]; return [(a[0] + b[0]) / w, (a[1] + b[1]) / w]; });
  const off = (i: number, d: number): P2 => [q[i][0] + away[i][0] * d, q[i][1] + away[i][1] * d];
  for (let i = 0; i + 1 < HOLLOW.length; i++) {
    const { f, half } = sideOf(kit, q[i], q[i + 1]), back = i === 4, a = T + (back ? 5.2 : HOLLOW[i][2]), b = T + HOLLOW[i + 1][2] * (back ? 0 : 1) + (back ? 5.2 : 0), flat = Math.min(a, b), spring = !back && (i === 1 || i === 7 && !now);
    kit.material = 'white';
    const arches = back ? [{ u: SPRINGS.side[0] - 0.3, half: 0.6, y0: T, spring: T + 0.98, rise: 0.58 }, { u: c - 0.3, half: 1.07, y0: T, spring: T + 2.24, rise: 1.04 }, { u: SPRINGS.side[1] - 0.3, half: 0.6, y0: T, spring: T + 0.98, rise: 0.58 }] : spring ? [{ u: 0, half: 0.62, y0: T + 1, spring: T + 1.95, rise: 0.62 }] : [];
    const head = back && !plain ? T + 4.5 : flat;
    if (detail < 2 && arches.length) for (const [k, o] of arches.entries()) {
      // (each arch has a depth of its own: the grotto of the middle runs in under the slope)
      const l = k ? (arches[k - 1].u + o.u) / 2 : -half, r = k + 1 < arches.length ? (o.u + arches[k + 1].u) / 2 : half;
      kit.material = 'white'; f.wall(l, r, T - 0.05, head, [o], n, { depth: back && k === 1 ? 1.5 : 0.55, reveal: back && k === 1 ? 'brickRose' : 'white', back: back && k === 1 ? 'brickRose' : 'stoneOld' });
    } else { f.panel(-half, half, T - 0.05, head, 0); kit.material = 'dark'; for (const o of arches) f.fill(o, 0.06, 2); }
    kit.material = 'white';
    if (back) { if (!plain) { f.panel(-half, c - 0.3 - 1.98, head, a, 0); f.panel(c - 0.3 + 1.98, half, head, a, 0); } for (const s of plain ? [] : [-1, 1]) kit.quad(f.at(c - 0.3 + s * 1.98, head, 0), f.at(c - 0.3 + s * 1.98, a, 0), f.at(c - 0.3 + s * 1.98, a, -thick), f.at(c - 0.3 + s * 1.98, head, -thick), v3(-s, 0, 0)); }
    else if (Math.abs(a - b) > 0.01) kit.tri(f.at(-half, flat, 0), f.at(half, flat, 0), a > b ? f.at(-half, a, 0) : f.at(half, b, 0), f.out);
    // its head and its back, and the earth that lies against it
    const p0 = q[i], p1 = q[i + 1], o0 = off(i, thick), o1 = off(i + 1, thick); kit.material = 'stoneOld';
    const cap = (s: P2, t: P2, so: P2, to: P2, y0: number, y1: number) => { kit.quad(v3(s[0], y0, s[1]), v3(t[0], y1, t[1]), v3(to[0], y1, to[1]), v3(so[0], y0, so[1]), UP); kit.quad(v3(so[0], low, so[1]), v3(to[0], low, to[1]), v3(to[0], y1, to[1]), v3(so[0], y0, so[1]), v3(so[0] - s[0], 0, so[1] - s[1])); };
    if (back) { const at = (x: number, d = 0): P2 => [x, -13.5 - d]; cap(p0, at(c - 1.98), o0, at(c - 1.98, thick), a, a); cap(at(c - 1.98), at(c + 1.98), at(c - 1.98, thick), at(c + 1.98, thick), head, head); cap(at(c + 1.98), p1, at(c + 1.98, thick), o1, a, a); } else cap(p0, p1, o0, o1, a, b);
    if (i) { const e = back ? 6.4 : 3, far = [off(i, e), off(i + 1, e)], y = (p: P2, top: number) => Math.min(ground(p[0], p[1]) + 0.05, top + 1.4), h = back ? [head, head] : [a, b]; kit.material = 'lawn'; kit.quad(v3(o0[0], h[0] - 0.2, o0[1]), v3(o1[0], h[1] - 0.2, o1[1]), v3(far[1][0], y(far[1], b), far[1][1]), v3(far[0][0], y(far[0], a), far[0][1]), UP); }
    if (detail === 2) continue;
    kit.material = 'stone';
    if (i >= 5) ledge(f, -half, half, T + 2.55, T + 2.72, 0.1, detail);
    if (!back) { if (spring) { f.block(-0.72, 0.72, T + 0.86, T + 1, 0, 0.16); if (!detail) { kit.material = 'stoneOld'; f.block(-0.1, 0.1, T + 1.45, T + 1.65, -0.55, -0.42); } } if (now && i === 7) { kit.material = 'ironPale'; f.panel(-0.42, 0.42, T, T + 2.05, 0.03); } continue; }
    const m = c - 0.3, arch = arches[1]; f.surround({ ...arch, y0: T + 2.36 - 0.12 }, 0.21, 0.07, n, false);
    for (const s of [-1, 1]) { const u = m + s * 1.18; f.block(u - 0.11, u + 0.11, T, T + 2.05, 0, 0.09); f.block(u - 0.17, u + 0.17, T + 2.05, T + 2.24, 0, 0.17); f.block(u - 0.16, u + 0.16, T, T + 0.16, 0, 0.14); }
    ledge(f, -5.85 + 0.0, m - 1.88, T + 2.4, T + 2.55, 0.12, detail); ledge(f, m + 1.77, half, T + 2.4, T + 2.55, 0.12, detail);
    // the spout in the grotto, a mask over a stone trough; in the small arches a seat of stone
    const g = facade(kit, c, -15, 0, 1); kit.material = 'stone'; g.block(-0.75, 0.75, T, T + 0.5, 0, 0.55); if (!detail) { shaped(g, 0, [[0.1, T + 1.05], [0.22, T + 1.2], [0.24, T + 1.42], [0.12, T + 1.6]], 0, 0.12); kit.material = 'dark'; g.panel(-0.07, 0.07, T + 1.13, T + 1.2, 0.13); kit.material = 'water'; g.panel(-0.03, 0.03, T + 0.5, T + 1.13, 0.16); kit.material = 'stone'; for (const k of [0, 2]) f.block(arches[k].u - 0.6, arches[k].u + 0.6, T, T + 0.4, -0.55, -0.12); }
    if (plain) { ledge(f, -half, half, head - 0.16, head + 0.02, 0.14, detail); continue; }
    label(f, m, T + 3.5, 0.79, 0.92, detail); for (const k of [0, 2]) label(f, arches[k].u, T + 1.62, 0.6, 0.66, detail); crest(f, m, head, detail);
  }
  // the terrace, the tank sunk in it, the front wall, which drops by two steps to the edge of the water
  kit.material = 'paving'; sheet(kit, [...q, ...[...SPRINGS.tank].reverse()], T);
  kit.material = 'stoneOld'; band(kit, SPRINGS.tank, -0.6, T); kit.material = 'water'; sheet(kit, SPRINGS.tank, 0.45);
  const wall = (x0: number, x1: number, top: number) => { kit.material = 'white'; kit.box((x0 + x1) / 2, -0.225, low, top, (x1 - x0) / 2, 0.225); if (!detail) { kit.material = 'stoneOld'; kit.box((x0 + x1) / 2, -0.225, top, top + 0.05, (x1 - x0) / 2, 0.25); } };
  for (const [a, b, y] of detail < 2 ? [[-10.1, -6, T], [-6, -5.5, T - 0.28], [-5.5, -5, T - 0.5], [-5, 4.2, 0.7], [4.2, 4.7, T - 0.45], [4.7, 5.2, T - 0.2], [5.2, 7.7, T]] : [[-10.1, -5.5, T], [-5.5, 4.7, 0.7], [4.7, 7.7, T]]) wall(a, b, y - (detail ? 0 : 0.05));
  // the stair at the right, down to the kitchen garden
  kit.material = 'stoneOld'; const step = [1, 2, 5][detail]; for (let i = 0; i < 16; i += step) { const z = -0.45 + i * 0.33, y = T - i * 0.17, g = ground(8.8, z + 0.5); if (i && y < g - 0.05) break; kit.box(8.8, z + 0.165 * step, Math.min(g, y) - 0.7, y, 1.1, 0.165 * step); }
  // the dry wall that holds the chapel's yard, over the walk behind the springs
  walling(kit, [-8, -20.3], [8, -20.3], 0.6, ground, 'rubbleGrey', detail, { top: T + 6.5 });
  if (now && detail < 2) { kit.material = 'ironGreen'; const line: P2[] = [[-9.3, -0.3], [-6.2, -0.3], [-6.2, -5.8], [2.3, -6.3], [5.4, -3.7], [5.4, -0.3], [7.5, -0.3]]; for (let i = 0; i + 1 < line.length; i++) for (const s of [0, 1]) { const { f, half } = s ? sideOf(kit, line[i + 1], line[i]) : sideOf(kit, line[i], line[i + 1]); f.panel(-half, half, T + 0.95, T + 1, 0.02); f.panel(-half, half, T + 0.08, T + 0.12, 0.02); const k = Math.round(half * 2 / (detail ? 0.6 : 0.16)); for (let j = 0; j <= k; j++) { const u = -half + 2 * half * j / k; f.panel(u - 0.012, u + 0.012, T + (j % 10 ? 0.1 : 0), T + 0.95, 0.02); } } }
};

// ---- the chapel -------------------------------------------------------------------
/** hieronymiteChapel: one nave; white front between two yellow strips, a gable drawn up steeply between two level ends with urns, a round window, a door under a broken curved gable. look.now: the round pavement of the 1990s. */
const hieronymiteChapel: Builder = (kit, it, ground, detail) => {
  const h = 3.65, D = -13.8, e = 5.55, top = 7.75, bend = 2.65, mid = 5.95, foot = Math.min(footOf(ground, [-h, D, h, 0.5]), -0.8), f = facade(kit, 0, 0, 0, 1), n = [14, 8, 6][detail];
  const sides: readonly Row[] = [window(3.1, 1.2, 0.35, { bars: [2, 2], deep: false })];
  for (const [i, { f: g, half }] of boxFaces(kit, -h, D, h, 0).entries()) { if (!i) continue; front(g, -half, half, foot, e, i === 2 ? [] : sides, LIME, detail, { n: 2, cellar: false, lite: false, far: 1 }); kit.material = 'stone'; if (detail < 2 && i !== 2) ledge(g, -half, half, e - 0.3, e, 0.24, detail); }
  // the front: the door, the round window cut in the wall, the gable
  const eye = { u: 0, y: 5.5, r: 0.4 }; kit.material = 'white'; f.panel(-h, h, foot, 4.9, 0);
  if (detail) f.panel(-h, h, 4.9, 5.9, 0); else { f.panel(-h, -0.6, 4.9, 6.1, 0); f.panel(0.6, h, 4.9, 6.1, 0); const o = Array.from({ length: n }, (_, k): P2 => { const a = -Math.PI * 3 / 4 + k / n * 2 * Math.PI; return [Math.cos(a) * eye.r, eye.y + Math.sin(a) * eye.r]; }), sq = (p: P2): P2 => { const m = 0.6 / Math.max(Math.abs(p[0]), Math.abs(p[1] - eye.y)); return [p[0] * m, eye.y + (p[1] - eye.y) * m]; }; for (let k = 0; k < n; k++) { const a = o[k], b = o[(k + 1) % n], [c, d] = [sq(a), sq(b)]; kit.material = 'white'; kit.quad(f.at(...a, 0), f.at(...b, 0), f.at(...d, 0), f.at(...c, 0), f.out); if (Math.abs(c[0] - d[0]) > 0.01 && Math.abs(c[1] - d[1]) > 0.01) { const corner: P2 = [Math.sign(c[0] + d[0]) * 0.6, eye.y + Math.sign(c[1] + d[1] - 2 * eye.y) * 0.6]; kit.tri(f.at(...c, 0), f.at(...d, 0), f.at(...corner, 0), f.out); } kit.material = 'stone'; kit.quad(f.at(...a, 0), f.at(...b, 0), f.at(...b, -0.3), f.at(...a, -0.3), f.at(0, eye.y, 0).sub(f.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0))); } }
  kit.material = 'glass'; const disc = (r: number, d: number) => { for (let k = 0; k < n; k++) { const [a, b] = [k, k + 1].map((t) => t / n * 2 * Math.PI); kit.tri(f.at(0, eye.y, d), f.at(Math.cos(a) * r, eye.y + Math.sin(a) * r, d), f.at(Math.cos(b) * r, eye.y + Math.sin(b) * r, d), f.out); } }; disc(0.41, detail ? 0.05 : -0.28);
  if (!detail) { kit.material = 'iron'; f.panel(-0.02, 0.02, eye.y - 0.4, eye.y + 0.4, -0.26); f.panel(-0.4, 0.4, eye.y - 0.02, eye.y + 0.02, -0.26); }
  if (detail < 2) { kit.material = 'stone'; for (let k = 0; k < n; k++) { const [a, b] = [k, k + 1].map((t) => t / n * 2 * Math.PI), p = (r: number, t: number, d: number) => f.at(Math.cos(t) * r, eye.y + Math.sin(t) * r, d); kit.quad(p(0.4, a, 0.07), p(0.4, b, 0.07), p(0.57, b, 0.07), p(0.57, a, 0.07), f.out); kit.quad(p(0.57, a, 0.07), p(0.57, b, 0.07), p(0.57, b, 0), p(0.57, a, 0), p(1, (a + b) / 2, 0).sub(p(0, 0, 0))); } }
  // (over the walls a gable of its own, 0.4 m thick, its foot as low as the head of the wall)
  const g0 = detail ? 5.9 : 6.1, at0 = bend * (top + 0.15 - g0) / (top + 0.15 - 5.9); kit.material = 'white';
  kit.tri(f.at(-at0, g0, 0), f.at(at0, g0, 0), f.at(0, top + 0.15, 0), f.out); kit.tri(f.at(-bend, 5.9, -0.4), f.at(bend, 5.9, -0.4), f.at(0, top + 0.15, -0.4), f.out.clone().negate());
  for (const s of [-1, 1]) {
    rake(f, [s * bend, 5.95], [0, top + 0.2], 0.26, 0.2, 'stone', 0.45, detail);
    kit.material = 'yellow'; f.panel(Math.min(s * h, s * 3.05), Math.max(s * h, s * 3.05), foot, 5.6, 0.02); { const g = facade(kit, s * h, -0.3, s, 0); g.panel(-0.3, 0.3, foot, e - 0.3, 0.02); }
    kit.material = 'stone'; const [a, b] = [Math.min(s * bend, s * 3.9), Math.max(s * bend, s * 3.9)]; f.block(a, b, 5.6, 5.86, -0.5, 0.22); kit.material = 'tile'; f.block(a - 0.06, b + 0.06, 5.86, 5.97, -0.55, 0.32);
    if (detail < 2) { kit.material = 'stone'; kit.box(s * 3.2, -0.15, 5.95, 6.5, 0.2, 0.2); kit.box(s * 3.2, -0.15, 6.5, 6.6, 0.3, 0.3); kit.material = 'stoneOld'; turned(kit, s * 3.2, -0.15, detail ? [[0.1, 6.6], [0.3, 6.9], [0, 7.5]] : [[0.12, 6.6], [0.1, 6.7], [0.27, 6.85], [0.3, 7], [0.2, 7.2], [0.07, 7.34], [0.05, 7.42], [0, 7.56]], detail ? 5 : 10); }
    // the roof: flatter by the eaves (the laser of 2024 has the bend), the eaves from below
    const p = (x: number, y: number, z: number) => v3(s * x, y, z), Z = D - 0.15, out = (a: P2, b: P2) => v3(s * (a[1] - b[1]), b[0] - a[0], 0).multiplyScalar(-1).setY(1);
    kit.material = 'tile'; for (const [a, b] of [[[4.1, e], [bend, mid]], [[bend, mid], [0, top]]] as [P2, P2][]) kit.quad(p(a[0], a[1], -0.35), p(a[0], a[1], Z), p(b[0], b[1], Z), p(b[0], b[1], -0.35), out(a, b));
    kit.material = 'white'; kit.quad(p(h, e, D), p(bend, e, D), p(bend, mid, D), p(h, e + 0.14, D), v3(0, 0, -1)); kit.quad(p(bend, e, D), p(0, e, D), p(0, top, D), p(bend, mid, D), v3(0, 0, -1));
    if (!detail) { kit.material = 'stone'; kit.quad(p(h, e - 0.01, 0), p(4.1, e - 0.01, 0), p(4.1, e - 0.01, Z), p(h, e - 0.01, Z), DOWN); }
  }
  kit.material = 'stone'; crossOn(f, 0, top + 0.2, 1.05, -0.1, detail); if (detail < 2) kit.box(0, D + 0.1, top - 0.1, top + 0.6, 0.12, 0.12);
  kit.material = 'doorGreen'; f.panel(-0.72, 0.72, 0.12, 3.05, 0.03);
  if (detail < 2) {
    kit.material = 'stone'; for (const s of [-1, 1]) { f.block(Math.min(s * 0.72, s * 1), Math.max(s * 0.72, s * 1), 0, 3.05, 0, 0.13); f.block(Math.min(s * 0.72, s * 1.1), Math.max(s * 0.72, s * 1.1), 2.5, 2.85, 0, 0.12); rake(f, [s * 1.15, 3.66], [s * 0.72, 3.74], 0.14, 0.26, 'stone', 0, detail); rake(f, [s * 0.72, 3.74], [s * 0.38, 4.1], 0.14, 0.26, 'stone', 0, detail); rake(f, [s * 0.38, 4.1], [s * 0.2, 4.12], 0.14, 0.26, 'stone', 0, detail); }
    f.block(-1, 1, 3.05, 3.5, 0, 0.13); f.block(-0.75, 0.75, 3.5, 3.72, 0, 0.1); f.block(-1.15, 1.15, Math.min(0, ground(0, 0.5)) - 0.3, 0.12, 0, 0.4);
    if (!detail) { for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { kit.material = 'doorGreen'; f.block(s * 0.37 - 0.25, s * 0.37 + 0.25, 0.27 + k * 0.46, 0.6 + k * 0.46, 0.03, 0.06); } kit.material = 'dark'; f.panel(-0.012, 0.012, 0.12, 3.05, 0.04); }
  }
  // the cross of the churchyard: a slab, a column of eight sides, a ball with a belt, a cross
  const X = 1.4, Z = 9.1, y = ground(X, Z); kit.material = 'stoneOld'; kit.box(X, Z, y - 0.5, y + 0.32, 0.8, 0.8); turned(kit, X, Z, [[0.19, y + 0.32], [0.16, y + 2.5], [0.27, y + 2.62], [0.27, y + 2.7], [0.1, y + 2.72]], detail ? 4 : 8);
  if (detail < 2) { const r = 0.25, c = y + 2.95, m = detail ? 3 : 7; turned(kit, X, Z, Array.from({ length: m + 1 }, (_, k): [number, number] => { const a = Math.PI * (k / m - 0.5); return [Math.max(0.01, Math.cos(a) * r), c + Math.sin(a) * r]; }), detail ? 5 : 12); crossOn(facade(kit, X, Z, 0, 1), 0, c + 0.22, 0.6, 0, detail); }
  if (it.look?.now) { const k = [28, 14, 8][detail], ring = Array.from({ length: k }, (_, i): P2 => { const a = i / k * 2 * Math.PI; return [2.5 + Math.cos(a) * 9.3, 11.2 + Math.sin(a) * 10.9]; }), rim = ring.map(([a, b]) => ground(a, b) + 0.07), mid = ground(2.5, 11.2) + 0.07; kit.material = 'cobbles'; for (let i = 0; i < k; i++) { const a = ring[i], b = ring[(i + 1) % k], half = (p: P2): P2 => [(p[0] + 2.5) / 2, (p[1] + 11.2) / 2], [c, d] = [half(a), half(b)], [yc, yd] = [c, d].map((p) => ground(p[0], p[1]) + 0.07); kit.quad(v3(a[0], rim[i], a[1]), v3(b[0], rim[(i + 1) % k], b[1]), v3(d[0], yd, d[1]), v3(c[0], yc, c[1]), UP); kit.tri(v3(c[0], yc, c[1]), v3(d[0], yd, d[1]), v3(2.5, mid, 11.2), UP); } }
};

// ---- the two houses ----------------------------------------------------------------
/** hieronymiteLodge: the old house of the monks, nearly square, under a pyramid of tiles: one floor to the yard above, two and a cellar over the terrace by the springs; windows with flat aprons of stone under the sill. look.arms: the tile panel with the arms. */
const hieronymiteLodge: Builder = (kit, it, ground, detail) => {
  const skin: Skin = { ...LIME, trim: 'stoneOld' }, main = window(0.95, 1.45, 0.48, { bars: [2, 3], frame: 0.17, deep: false }), lower = window(-3.1, 1.3, 0.45, { bars: [2, 2], frame: 0.17, deep: false }), box = [-6.4, -12, 6.4, 0] as const;
  wing(kit, { box, eaves: 3.4, rise: 2.8, roof: 'hip', skin, rows: [lower, main], faces: { f: [{ ...main, only: (i) => i !== 1 }] }, step: 3.3, frontCount: 3, quoins: 0.5, far: 2 }, ground, detail);
  const f = facade(kit, 0, 0, 0, 1), b = facade(kit, 0, -12, 0, -1), yard = ground(0, -13);
  kit.material = 'door'; f.panel(-0.6, 0.6, 0, 2.35, 0.05);
  if (detail < 2) {
    kit.material = 'stoneOld'; for (const s of [-1, 1]) f.block(Math.min(s * 0.6, s * 0.82), Math.max(s * 0.6, s * 0.82), 0, 2.35, 0, 0.1); f.block(-0.82, 0.82, 2.35, 2.6, 0, 0.1); if (ground(0, 1) < -0.05) for (let i = 0; i < 6; i++) { const y = -i * 0.17; if (y < ground(0, 1.1)) break; f.block(-1.1 - i * 0.1, 1.1 + i * 0.1, Math.min(y, ground(0, 1.1)) - 0.5, y, 0, 1 + i * 0.32); }
    // under each window of the upper row the apron, where the wing has put the window
    if (!detail) for (const [i, { f: g, half }] of boxFaces(kit, ...box).entries()) { const { n, pitch } = rowLayout(half * 2, [lower, main], { step: 3.3, n: i ? undefined : 3, quoins: 0.5 }); for (let k = 0; k < n; k++) { if (!i && k === 1) continue; const u = (k - (n - 1) / 2) * pitch, p = g.at(u, 0, 0.6); if (ground(p.x, p.z) < 0.3) g.block(u - 0.65, u + 0.65, 0.28, 0.78, 0, 0.05); } }
  }
  if (it.look?.arms) { kit.material = 'azulejo'; const g = yard < -3 ? b : f, y = yard < -3 ? -1.15 : 2.7; if (yard < -3) { g.panel(-0.55, 0.55, y, y + 1.3, 0.05); if (!detail) { kit.material = 'limeIce'; shaped(g, 0, [[0.05, y + 0.25], [0.28, y + 0.5], [0.3, y + 0.95]], 0.05, 0.07); } } }
};

/** Corners of the main house, metres from the middle of its front. */
const MAIN = { box: [-10.1, -9.9, 10.1, 0], hall: [-4.45, 3.25], eaves: 5.6, noble: 2.1 } as const;
/** hieronymiteHouse: over vaulted cells one noble floor, in its middle a gallery of five bays between two small towers, reached by half-round steps. look.state: 'cells': the low house of the 17th century the cells are left from;
 *  'first': as begun about 1750, white, without the kitchens behind; 'now': the works of the middle of the 19th century, pink, with the long low roof behind, the lantern and the chimneys. */
const hieronymiteHouse: Builder = (kit, it, ground, detail) => {
  const state = it.look?.state, now = state === 'now', skin = now ? PINK : LIME, [x0, z0, x1] = MAIN.box, e = MAIN.eaves, N = MAIN.noble, [c0, c1] = MAIN.hall, c = (c0 + c1) / 2, w = (c1 - c0) / 2, f = facade(kit, 0, 0, 0, 1);
  const cell = window(0.45, 0.75, 0.38, { bars: [2, 1], deep: false }), noble = window(2.95, 1.75, 0.52, { bars: [4, 4], deep: false, frame: 0.2 }), low = window(0.35, 1, 0.42, { bars: [2, 2], deep: false });
  // the low range to the north-west, in two lengths
  const range = () => { wing(kit, { box: [-31.2, -8.8, -18, -1], eaves: 2.3, rise: 1.3, roof: 'hip', skin, rows: [low], step: 3.4, hide: 'r', far: 1 }, ground, detail); wing(kit, { box: [-18, -10.4, x0, -0.3], eaves: 2.55, rise: 1.3, roof: 'hip', along: 'x', skin, rows: [low], step: 3.2, hide: 'r', far: 1 }, ground, detail); };
  if (state === 'cells') {
    wing(kit, { box: MAIN.box, eaves: 2.7, rise: 2.4, roof: 'hip', skin, rows: [cell], step: 2.6, quoins: 0.5, far: 3, faces: { f: [{ ...cell, only: (i, n) => i !== n >> 1 }] } }, ground, detail);
    const n = 8, pitch = (20.2 - 2 * 0.9) / n, u = pitch / 2; void u; kit.material = 'door'; f.panel(1.15 - 0.55, 1.15 + 0.55, 0, 2, 0.06); if (detail < 2) { kit.material = 'stone'; f.block(0.4, 0.6, 0, 2.2, 0, 0.1); f.block(1.7, 1.9, 0, 2.2, 0, 0.1); f.block(0.4, 1.9, 2, 2.22, 0, 0.1); }
    range(); return;
  }
  const back: readonly Row[] = [{ ...noble, y: 3.1, t: 4.85 }];
  wing(kit, { box: MAIN.box, eaves: e, rise: 1.25, roof: 'hip', skin, rows: [cell, noble], faces: { b: now ? back : [window(0, 0.8, 0.38, { bars: [2, 1], deep: false }), ...back] }, step: 3.2, hide: 'f', quoins: 0.5, far: 4 }, ground, detail);
  const foot = footOf(ground, MAIN.box), sides = [[x0, c0], [c1, x1]] as const;
  for (const [a, b] of sides) {
    const g = facade(kit, (a + b) / 2, 0.35, 0, 1), half = (b - a) / 2; front(g, -half, half, foot, e, [cell, noble], skin, detail, { n: 2, cellar: false, far: 1, land: ground });
    for (const s of [-1, 1]) { const h = facade(kit, (a + b) / 2 + s * half, 0.175, s, 0); kit.material = skin.wall; h.panel(-0.175, 0.175, foot, e, 0); }
    kit.material = 'stone'; if (detail < 2) { ledge(g, -half, half, N - 0.2, N, 0.08, detail); ledge(g, -half, half, e - 0.42, e, 0.25, detail); for (const s of [-1, 1]) g.block(s < 0 ? -half : half - 0.45, s < 0 ? -half + 0.45 : half, foot, e - 0.42, 0, 0.06); }
    // the tower's own roof, its ridge running back into the other
    wing(kit, { box: [a, -6.2, b, 0.35], eaves: e, rise: 1.4, roof: 'hip', along: b - a > 6.5 ? 'x' : 'z', skin, hide: 'frbl' }, ground, detail);
  }
  // the hall between them: a low wall, the gallery of five bays with its columns, the gable with the arms
  const step = 2 * w / 5, D = -2.6, m = facade(kit, c, 0, 0, 1), spring = N + 2, high = e - 0.55, n = [8, 4, 2][detail];
  const bays = Array.from({ length: 5 }, (_, i) => ({ u: -w + (i + 0.5) * step, half: step / 2 - 0.15, y0: N, spring, rise: 0.5 }));
  kit.material = skin.wall; m.panel(-w, w, foot, N, 0);
  if (detail === 2) { m.panel(-w, w, N, e, 0); kit.material = 'dark'; m.panel(-w + 0.3, w - 0.3, N + 0.2, high - 0.3, 0.05); }
  else {
    m.wall(-w, w, N, e, bays, n, { depth: 0.3, reveal: 'stone', jambs: false });
    kit.material = skin.wall; kit.quad(m.at(-w, high + 0.2, -0.3), m.at(w, high + 0.2, -0.3), m.at(w, high + 0.2, D), m.at(-w, high + 0.2, D), DOWN); m.panel(-w, w, N, high + 0.2, D); for (const s of [-1, 1]) kit.quad(m.at(s * w, N, -0.3), m.at(s * w, N, D), m.at(s * w, high + 0.2, D), m.at(s * w, high + 0.2, -0.3), v3(-s, 0, 0));
    kit.material = 'paving'; kit.quad(m.at(-w, N + 0.01, 0), m.at(w, N + 0.01, 0), m.at(w, N + 0.01, D), m.at(-w, N + 0.01, D), UP);
    kit.material = 'doorGreen'; m.panel(-0.6, 0.6, N, N + 2.4, D + 0.05); kit.material = 'glass'; for (const u of [-2 * step, 2 * step]) m.panel(u - 0.5, u + 0.5, N + 0.9, N + 2.4, D + 0.05); kit.material = 'stone'; for (const u of [-2 * step, 0, 2 * step]) m.block(u - 0.72, u + 0.72, N + 2.4, N + 2.6, D, D + 0.12);
    for (let i = 1; i < 5; i++) { const u = -w + i * step; m.block(u - 0.16, u + 0.16, N, spring, -0.3, 0.03); kit.quad(m.at(u - 0.15, N, -0.3), m.at(u + 0.15, N, -0.3), m.at(u + 0.15, spring, -0.3), m.at(u - 0.15, spring, -0.3), v3(0, 0, -1)); m.block(u - 0.2, u + 0.2, spring - 0.14, spring, -0.3, 0.06); m.block(u - 0.2, u + 0.2, N, N + 0.18, -0.3, 0.06); }
    // a rail of stone between the columns but in the middle, where the steps come up
    for (const i of [0, 1, 3, 4]) { const u = bays[i].u, h = bays[i].half; m.block(u - h, u + h, N + 0.78, N + 0.9, -0.24, 0.02); for (let k = 0; k < (detail ? 2 : 5); k++) { const a = u - h + (k + 0.5) * 2 * h / (detail ? 2 : 5); m.block(a - 0.07, a + 0.07, N, N + 0.78, -0.18, -0.04); } }
    ledge(m, -w, w, N - 0.2, N, 0.08, detail); ledge(m, -w, w, e - 0.3, e, 0.22, detail);
  }
  const peak = e + 1.5; kit.material = skin.wall; kit.tri(m.at(-w, e, 0), m.at(w, e, 0), m.at(0, peak, 0), m.out); kit.material = 'tile'; for (const s of [-1, 1]) kit.quad(m.at(s * (w + 0.2), e - 0.06, 0.25), m.at(0, peak + 0.02, 0.25), m.at(0, peak + 0.02, -5), m.at(s * (w + 0.2), e - 0.06, -5), v3(s * 1.5, w, 0));
  if (detail < 2) { for (const s of [-1, 1]) rake(m, [s * (w + 0.1), e + 0.02], [0, peak], 0.2, 0.2, 'stone', 0, detail); kit.material = 'stone'; shaped(m, 0, [[0.14, e + 0.16], [0.34, e + 0.36], [0.38, e + 0.72], [0.2, e + 0.95]], 0, 0.12); if (!detail) { kit.material = 'stoneOld'; shaped(m, 0, [[0.05, e + 0.27], [0.22, e + 0.42], [0.25, e + 0.68]], 0.12, 0.18); } }
  kit.material = 'stone'; fan(m, 0, 1.5, 4.3, Math.min(ground(c, 4), 0.3), N, detail); m.block(-1.5, 1.5, Math.min(0, foot), N, 0, 0.02);
  range(); if (!now) return;

  // behind: the kitchens under one long slope of tiles, over them a room with a window of its own
  const K = [-11.1, -21.3, 10] as const, yb = Math.min(ground(K[0], K[1]), ground(0, K[1]), ground(K[2], K[1]), -3) - 0.8, slope = (z: number) => 1.15 + (z - z0) / (z0 - K[1]) * 2.45, shut: readonly Row[] = [window(-2.9, 0.95, 0.5, { bars: [2, 2], deep: false })];
  { const g = facade(kit, (K[0] + K[2]) / 2, K[1], 0, -1), half = (K[2] - K[0]) / 2; front(g, -half, half, yb, slope(K[1]), shut, skin, detail, { step: 3.6, cellar: false, far: 3, land: ground }); if (detail < 2) { kit.material = 'stone'; ledge(g, -half, half, slope(K[1]) - 0.22, slope(K[1]), 0.14, detail); } }
  for (const s of [-1, 1]) { const x = s < 0 ? K[0] : K[2], n = v3(s, 0, 0); kit.material = skin.wall; kit.quad(v3(x, yb, K[1]), v3(x, yb, z0), v3(x, slope(z0), z0), v3(x, slope(K[1]), K[1]), n); }
  kit.material = 'tile'; const o = 0.4, E = slope(K[1] - o); kit.quad(v3(K[0] - o, slope(z0), z0), v3(K[2] + o, slope(z0), z0), v3(K[2] + o, E, K[1] - o), v3(K[0] - o, E, K[1] - o), v3(0, 1, -0.2));
  if (detail < 2) { kit.quad(v3(K[0] - o, E - 0.1, K[1] - o), v3(K[2] + o, E - 0.1, K[1] - o), v3(K[2] + o, E, K[1] - o), v3(K[0] - o, E, K[1] - o), v3(0, 0, -1)); for (const s of [-1, 1]) { const x = s < 0 ? K[0] - o : K[2] + o; kit.quad(v3(x, slope(z0) - 0.1, z0), v3(x, E - 0.1, K[1] - o), v3(x, E, K[1] - o), v3(x, slope(z0), z0), v3(s, 0, 0)); } kit.material = 'stone'; kit.quad(v3(K[0] - o, slope(z0) - 0.1, z0), v3(K[2] + o, slope(z0) - 0.1, z0), v3(K[2] + o, E - 0.1, K[1] - o), v3(K[0] - o, E - 0.1, K[1] - o), DOWN); }
  wing(kit, { box: [x0 + 0.1, -18, -2, z0], eaves: 2.05, rise: 0.8, roof: 'hip', along: 'x', skin, rows: [window(-0.1, 1.45, 0.55, { bars: [4, 3], deep: false, frame: 0.2 })], step: 4.5, hide: 'f', quoins: 0.45, foot: -2, cellar: false, far: 1 }, ground, detail);
  if (detail === 2) return;
  // the lantern of eight sides over the stair, the chimneys
  const L: P2 = [-3.5, -5.8]; kit.material = 'pink'; turned(kit, ...L, [[0.78, 6], [0.78, 7.35], [0.7, 7.4], [0.7, 8.2]], 8, Math.PI / 8, 'open'); kit.material = 'stone'; turned(kit, ...L, [[0.84, 7.28], [0.84, 7.4], [0.7, 7.42]], 8, Math.PI / 8, 'open'); turned(kit, ...L, [[0.72, 8.1], [0.9, 8.2], [0.9, 8.28]], 8, Math.PI / 8, 'open'); kit.material = 'tile'; turned(kit, ...L, [[0.9, 8.28], [0.3, 8.62], [0.1, 8.72]], 8, Math.PI / 8); kit.material = 'white'; if (!detail) turned(kit, ...L, [[0.1, 8.72], [0.13, 8.84], [0.04, 8.95], [0, 9.2]], 6);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, g = facade(kit, L[0] + Math.sin(a) * 0.647, L[1] + Math.cos(a) * 0.647, Math.sin(a), Math.cos(a)); kit.material = 'glass'; g.panel(-0.17, 0.17, 7.5, 8.02, 0.02); if (!detail) { kit.material = 'iron'; g.panel(-0.01, 0.01, 7.5, 8.02, 0.03); g.panel(-0.17, 0.17, 7.75, 7.77, 0.03); } }
  for (const [x, z, y, a, b] of [[6.8, -8.7, 8.1, 0.95, 0.5], [-9.3, -5.2, 8.1, 0.45, 0.8], [-7.6, -2.3, 7.4, 0.35, 0.5]] as const) { kit.material = 'pink'; kit.box(x, z, e, y - 0.25, a, b); kit.material = 'stone'; kit.box(x, z, y - 0.25, y - 0.12, a + 0.08, b + 0.08); kit.material = 'dark'; kit.box(x, z, y - 0.12, y, a - 0.06, b - 0.06); }
};
export const JERONIMO_ESTATE_KINDS: Record<string, Builder> = { hieronymiteSprings, hieronymiteChapel, hieronymiteLodge, hieronymiteHouse };
