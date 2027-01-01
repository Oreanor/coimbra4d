import type { Builder } from '../build.ts';
import { boxFaces, facade, type Detail, type Facade, type MeshKit } from './medievalKit.ts';
import { flat, hole, leanTo, pierced, tiled, under, type Box } from './medievalParts.ts';
import { sash } from './lagrimasParts.ts';
import { alpendre1455 } from './alpendre1455.ts';

/**
 * The meat and fish halls of the Praça: sites/coimbra-timeline/dossiers/casa-dos-vinte-e-quatro/README.md. The frame looks west to the square, x runs south,
 * y = 0 is the square before the arches. Measures of 1532 (Tombo Antigo, in Alarcão 2022, pp. 140-144): the hall 13.7 m long inside, its entrances 3.7 m wide;
 * the notaries' lower floor 17.24 by 3.85 m, the upper one 11.4 by 3.3 m; a stone stair at their north end. Depth 8 m and height 5 m are Alarcão's guesses.
 */
const HALF = 7.35, DEPTH = 8, BAY = 3.0, FRONT = -DEPTH + 3.85, NORTH = -9.9, UPPER = -4.75, ARCH = 3.7, ARCHES = [-4.6, 0, 4.6];
/** Three open arches seen from both sides, the wall between them `t` thick. */
function arcade(kit: MeshKit, z: number, foot: number, top: number, crown: number, t: number, detail: Detail) {
  const row = ARCHES.map((u) => hole(u, ARCH, 0, crown)), f = facade(kit, 0, z, 0, 1), n = detail === 2 ? 4 : 10;
  kit.material = 'plaster'; f.wall(-HALF, HALF, 0, top, row, n, { depth: t, reveal: 'stoneOld' }); f.panel(-HALF, HALF, foot, 0, 0);
  const b = facade(kit, 0, z - t, 0, -1); kit.material = 'plaster'; b.wall(-HALF + t, HALF - t, 0, top, row, n);
  if (detail === 2) return;
  kit.material = 'stoneOld'; for (const o of row) f.surround(o, 0.3, 0.06, n);
  for (const u of [-6.9, -2.3, 2.3, 6.9]) f.block(u - 0.45, u + 0.45, crown - ARCH / 2 - 0.1, crown - ARCH / 2 + 0.1, 0, 0.12);
}
/** The windows of a floor, near by with their bars. */
function lights(f: Facade, u0: number, u1: number, y0: number, y1: number, us: readonly number[], w: number, low: number, h: number, detail: Detail) {
  const row = us.map((u) => hole(u, w, y0 + low, y0 + low + h, 0)); f.kit.material = 'plaster';
  pierced(f, u0, u1, y0, y1, [row], detail, { back: 'glass', trim: 'stoneOld', w: 0.16, depth: 0.3 }); for (const o of row) sash(f, o, detail, -0.24);
}
/** tabeliaesHall. look.sunk: how far the square has risen since 1511, m. */
export const tabeliaesHall: Builder = (kit, it, ground, detail) => {
  const s = Number(it.look?.sunk ?? 0), T = detail === 2, h1 = 5 - s, h2 = h1 + 3.2, h3 = h2 + 3.1, crown = 4.4 - s, back = -DEPTH, foot = under(ground, [NORTH - 1.5, back, HALF, 0]);
  // the hall: three arches to the square and one at either end, an open bay, the inner hall dark behind
  const t = 0.6; arcade(kit, 0, foot, h1, crown, t, detail);
  for (const x of [-1, 1]) {
    const f = facade(kit, x * HALF, -DEPTH / 2, x, 0), o = hole(x * (DEPTH / 2 - BAY / 2 - 0.2) * -1, 1.9, 0, 3.4 - s * 0.6); kit.material = 'plaster';
    f.wall(-DEPTH / 2, DEPTH / 2, 0, h1, [o], T ? 4 : 8, { depth: t, reveal: 'stoneOld' }); f.panel(-DEPTH / 2, DEPTH / 2, foot, 0, 0); if (!T) { kit.material = 'stoneOld'; f.surround(o, 0.2, 0.05, 8); }
    const i = facade(kit, x * (HALF - t), -DEPTH / 2, -x, 0); kit.material = 'plaster'; i.wall(x > 0 ? -DEPTH / 2 : -DEPTH / 2 + t, x > 0 ? DEPTH / 2 - t : DEPTH / 2, 0, h1 - 0.3, [{ ...o, u: -o.u }], T ? 4 : 8);
  }
  const inner = facade(kit, 0, -BAY - t, 0, 1); kit.material = 'plaster'; pierced(inner, -HALF + t, HALF - t, 0, h1 - 0.3, [ARCHES.map((u) => hole(u, 2.6, 0, 3.6 - s))], detail, { back: 'dark', trim: 'stoneOld', w: 0.22, depth: 0.4 });
  kit.material = 'stoneOld'; flat(kit, [-HALF, -BAY - t, HALF, 0], 0.02); const lid = h1 - 0.3; kit.material = 'timber'; kit.box(0, -(BAY + t * 2) / 2, lid, lid + 0.02, HALF - t, BAY / 2, [true, false]);
  if (!detail) for (let x = -6.4; x < 6.5; x += 0.8) kit.box(x, -(BAY + t * 2) / 2, lid - 0.2, lid, 0.09, BAY / 2, [true, false]);
  { const f = facade(kit, 0, back, 0, -1); kit.material = 'plaster'; f.panel(-HALF, -NORTH, foot, h2, 0); f.panel(-HALF, -UPPER, h2, h3, 0); }
  // the terrace over the open bay, from which the council watched the bulls
  kit.material = 'stoneOld'; flat(kit, [-HALF, FRONT, HALF, 0], h1); const wall = 0.3, high = h1 + 0.95;
  kit.material = 'plaster'; kit.box(0, -wall / 2, h1, high, HALF, wall / 2, [false, true]); for (const x of [-1, 1]) kit.box(x * (HALF - wall / 2), (FRONT - wall) / 2, h1, high, wall / 2, (-FRONT - wall) / 2, [false, true]);
  if (!T) { kit.material = 'stoneOld'; kit.box(0, -wall / 2, high, high + 0.1, HALF + 0.06, wall / 2 + 0.06, [true, true]); facade(kit, 0, 0, 0, 1).block(-HALF, HALF, h1 - 0.1, h1 + 0.08, 0, 0.1); }
  // the notaries' floors: the lower runs north to the stair, over the place where flour was weighed
  const f = facade(kit, 0, FRONT, 0, 1), door = hole(1.55, 1.1, h1, h1 + 2.2, 0); kit.material = 'plaster';
  const win = [-5.3, -1.6, 4.9].map((u) => hole(u, 1, h1 + 0.9, h1 + 2.2, 0));
  pierced(f, NORTH, HALF, h1, h2, [[win[0], win[1], door, win[2]]], detail, { back: 'glass', trim: 'stoneOld', w: 0.16, depth: 0.3 });
  if (!T) { for (const o of win) sash(f, o, detail, -0.24); kit.material = 'door'; f.fill(door, detail ? 0.06 : -0.26, 4); }
  lights(f, UPPER, HALF, h2, h3, [-2.9, 1.3, 5.5], 1, 0.95, 1.25, detail);
  const flour = hole((NORTH - HALF) / 2, 1.6, 0, 3.1 - s, 0.8); kit.material = 'plaster'; pierced(f, NORTH, -HALF, 0, h1, [[flour]], detail, { back: 'dark', trim: 'stoneOld', w: 0.18, depth: 0.4 }); f.panel(NORTH, -HALF, foot, 0, 0);
  // ends: to the south a bare wall, to the north the door at the head of the stair
  const mid = (back + FRONT) / 2, half = 3.85 / 2; { const e = facade(kit, HALF, mid, 1, 0); kit.material = 'plaster'; e.panel(-half, half, h1, h3, 0); const u = facade(kit, UPPER, mid, -1, 0); u.panel(-half, half, h2, h3, 0); }
  const n = facade(kit, NORTH, mid, -1, 0), in_ = hole(-half + 0.75, 0.95, h1, h1 + 2.1, 0); kit.material = 'plaster'; pierced(n, -half, half, foot, h2, [[in_]], detail, { back: 'door', trim: 'stoneOld', w: 0.16, depth: 0.25 });
  tiled(kit, [UPPER, back, HALF, FRONT], h3, h3 + 1.15, 'x', detail, { ends: ['gable', 'gable'], wall: 'plaster', tile: 'tileOld', over: 0.3 });
  leanTo(kit, [NORTH, back, UPPER, FRONT], 'l', h2, h2 + 1.3, detail, { over: 0.2, wall: 'plaster', tile: 'tileOld' });
  // the stone stair along the north end
  const x0 = NORTH - 1.4, x = (x0 + NORTH) / 2, end = back + 1.5, steps = T ? 5 : detail ? 9 : 27, run = -end / steps; kit.material = 'stoneOld';
  for (let i = 0; i < steps; i++) { const y = h1 * (i + 1) / steps, z = -run * (i + 0.5); kit.box(x, z, foot, y, 0.7, run / 2, [false, true]); if (!detail) kit.box(x0 + 0.11, z, y, y + 0.8, 0.11, run / 2, [false, true]); }
  kit.box(x, (back + end) / 2, foot, h1, 0.7, (end - back) / 2, [false, true]); if (!T) { kit.box(x0 + 0.11, (back + end) / 2, h1, h1 + 0.8, 0.11, (end - back) / 2, [false, true]); kit.box((x0 + 0.22 + NORTH) / 2, back + 0.11, h1, h1 + 0.8, (NORTH - x0 - 0.22) / 2, 0.11, [false, true]); }
};
/** marketShed: the older stalls, "new" in 1398: a low roof on posts against the backs of the houses. All of its form is a guess. */
export const marketShed: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, b: Box = [-w / 2, -d, w / 2, 0], foot = under(ground, b), low = 2.5, n = Math.round(w / 2.9), at = (i: number) => -w / 2 + 0.14 + (w - 0.28) * i / n;
  kit.material = 'plaster'; for (const [i, { f, half }] of boxFaces(kit, ...b).entries()) if (i === 2) f.panel(-half, half, foot, h, 0);
  const z = -d + 0.15; kit.box(0, z, foot, h - 0.12, w / 2, 0.15, [false, true]);
  kit.material = 'timber'; for (let i = 0; i <= n; i++) { kit.box(at(i), -0.14, foot, low, 0.13, 0.13, [false, true]); if (!detail && i < n) { const m = (at(i) + at(i + 1)) / 2; kit.material = 'stoneOld'; for (const s of [-1, 1]) kit.box(m + s * 0.75, -0.75, foot, 0.78, 0.13, 0.3, [false, true]); kit.box(m, -0.75, 0.78, 0.92, 1.05, 0.38, [true, true]); kit.material = 'timber'; } }
  kit.box(0, -0.14, low, low + 0.2, w / 2, 0.12, [true, true]); if (!detail) for (let i = 0; i <= n; i++) kit.box(at(i), -d / 2, low - 0.02, low + 0.14, 0.08, d / 2 - 0.3, [true, true]);
  leanTo(kit, b, 'f', low + 0.2, h, detail, { over: 0.45, wall: 'timber', tile: 'tileOld' });
};
export const PRACA_KINDS: Record<string, Builder> = { tabeliaesHall, marketShed, alpendre1455 };
