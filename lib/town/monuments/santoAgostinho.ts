import { facade, rect, swept, turned, v3 } from './medievalKit.ts';
import { flat, hole, hood, pierced, tiled, under, type Hole } from './medievalParts.ts';
import { figure } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';

// The lower garden chapel of the Augustinian canons in the Cerca de Santo Agostinho, above the market, and the walk between columns that leads to its door
// (sites/architecture/Santo-Agostinho/README.md; municipal inventory no. 180400).
//   KNOWN: the front, the north side with its one window, the vases, the high foot, the hipped back of the roof: photographs of 2012 (Almeida and others, figs. 2 and 3)
//   and of February and April 2026. No survey of it is at hand: heights are taken off the photograph of February 2026 by the outline of the map, good to some 0.4 m.
//   RESTORED: the walk, by Almeida's figs. 6 and 7 and an undated family photograph; three blind arches in the foot, by the same figs. and p. 493.
//   GUESSED: the attitude of the saint on the gable, the back and the hill side, which no photograph shows.

const EAVES = 5.6, RISE = 2.15, DOOR: Hole = { u: 0, half: 1.45, y0: 0, spring: 3.2, rise: 1.45 };

/** gardenChapel. size: across the front, deep, up to the ridge. look: shut, the arch closed with boards as in 2026; saint, the figure on the gable. */
const gardenChapel: Builder = (kit, it, ground, detail, year) => {
  const [w, d] = it.size, W = w / 2, look = it.look ?? {}, foot = under(ground, [-W - 0.6, -d, W, 0.6]), f = facade(kit, 0, 0, 0, 1), n = facade(kit, -W, -d / 2, -1, 0), D = d / 2;
  // the walls: the front with its arch, the north side with its window, the other two plain
  kit.material = 'plaster';
  if (detail === 0) f.wall(-W, W, foot, EAVES, [DOOR], 10, look.shut ? { depth: 0.35, reveal: 'stone', back: 'slats' } : { depth: d - 0.5, reveal: 'plaster', back: 'plaster' });
  else { f.panel(-W, W, foot, EAVES, 0); kit.material = look.shut ? 'slats' : 'dark'; f.fill(DOOR, 0.05, detail === 1 ? 5 : 2); }
  if (detail === 0 && !look.shut) { kit.material = 'paving'; flat(kit, [-DOOR.half, -d + 0.5, DOOR.half, 0], 0.01); }
  kit.material = 'plaster';
  pierced(n, -D, D, foot, EAVES, [[hole(0.1, 1.4, 0.45, 2.85, 0)]], detail, { back: 'dark', reveal: 'stone', trim: 'stone', w: 0.28 });
  facade(kit, W, -D, 1, 0).panel(-D, D, foot, EAVES, 0); facade(kit, 0, -d, 0, -1).panel(-W, W, foot, EAVES, 0);
  // its foot spreads down the slope
  if (foot < -2.2) { kit.material = 'rough'; swept(kit, rect(-W, -d, W, 0), [[0.36, foot], [0.28, -2.2], [0.03, -1.4]], false); }
  // stone: the arch on its two piers with caps and a keystone, the heads of the corners, the cornice, the edges of the gable
  hood(f, DOOR, 0.3, 0.07, detail, 'stone', true);
  kit.material = 'stone';
  if (detail < 2) {
    for (const s of [-1, 1]) { const a = s * (DOOR.half + 0.15); f.block(a - 0.22, a + 0.22, 3, 3.22, 0, 0.15); }
    if (detail === 0) { f.block(-0.2, 0.2, 4.55, 5.2, 0, 0.16); if (look.shut) { kit.material = 'timber'; for (let k = 0; k < 13; k++) { const u = -1.38 + k * 0.23; f.block(u - 0.08, u + 0.08, 0.05, 1.25, -0.3, -0.24); } kit.material = 'stone'; } }
    for (const g of [f, n]) { const h = g === f ? W : D; for (const s of [-1, 1]) { const a = s * (h - 0.3); g.block(a - 0.3, a + 0.3, 3.9, EAVES - 0.3, 0, 0.07); if (detail === 0) g.block(a - 0.12, a + 0.12, 3.55, 3.9, 0, 0.06); } }
  }
  swept(kit, rect(-W, -d, W, 0), detail === 2 ? [[0.16, EAVES - 0.3], [0.16, EAVES]] : [[0.02, EAVES - 0.35], [0.1, EAVES - 0.2], [0.22, EAVES - 0.08], [0.22, EAVES]]);
  // three slopes: a gable over the door, a hip behind
  tiled(kit, [-W, -d, W, -0.05], EAVES, EAVES + RISE, 'z', detail, { over: 0.3, ends: ['hip', 'gable'], wall: 'plaster', tile: 'tileOld' });
  if (detail < 2) {
    kit.material = 'stoneOld';
    for (const s of [-1, 1]) kit.beam(v3(s * (W + 0.25), EAVES + 0.02, 0.08), v3(0, EAVES + RISE + 0.16, 0.08), 0.34, 0.24, v3(0, 1, 0), [true, true]);
    // vases on the corners, a block on the top
    for (const s of [-1, 1]) for (const z of [-0.3, -d + 0.3]) {
      const x = s * (W - 0.15); kit.box(x, z, EAVES - 0.02, EAVES + 0.6, 0.26, 0.26);
      turned(kit, x, z, [[0.17, EAVES + 0.6], [0.11, EAVES + 0.72], [0.31, EAVES + 1.02], [0.27, EAVES + 1.17], [0.13, EAVES + 1.3], [0.22, EAVES + 1.38], [0.06, EAVES + 1.5], [0, EAVES + 1.56]], detail ? 5 : 9);
    }
    const top = EAVES + RISE + 0.55; kit.box(0, -0.2, EAVES + RISE - 0.1, top - 0.12, 0.38, 0.3); kit.box(0, -0.2, top - 0.12, top, 0.48, 0.38);
    if (look.saint) { kit.material = 'stone'; figure(kit, 0, -0.2, top, 1.5, detail); }
    // three blind arches low in the foot
    if (look.saint && detail === 0) for (const u of [-1.45, 0, 1.45]) { const o: Hole = { u, half: 0.45, y0: Math.max(-4.6, foot + 0.3), spring: -2.95, rise: 0.45 }; kit.material = 'stoneOld'; n.surround(o, 0.14, 0.4, 6); kit.material = 'plaster'; n.fill(o, 0.375, 6); }
  }
  // the wall with balusters of the stair that climbs from its corner to the terrace above: made after 1834, when the canons had gone (Almeida and others 2012, p. 493)
  if (year < 1841) return;
  const out = 4.6, low = 3.3, high = 5.1, at = (u: number) => low + (high - low) * (u - W) / out, m = detail === 0 ? 4 : 1;
  for (let k = 0; k < m; k++) {
    const [a, b] = [W + out * k / m, W + out * (k + 1) / m], floor = Math.min(ground(a, -0.2), ground(b, -0.2)) - 0.8;
    kit.material = 'limeGrey';
    for (const [z, s] of [[0, 1], [-0.4, -1]] as const) kit.quad(v3(a, floor, z), v3(b, floor, z), v3(b, at(b), z), v3(a, at(a), z), v3(0, 0, s));
  }
  kit.quad(v3(W + out, ground(W + out, -0.2) - 0.8, 0), v3(W + out, ground(W + out, -0.2) - 0.8, -0.4), v3(W + out, high, -0.4), v3(W + out, high, 0), v3(1, 0, 0));
  kit.material = 'stoneOld'; const along = v3(0, 1, 0);
  kit.beam(v3(W, low + 0.04, -0.2), v3(W + out, high + 0.04, -0.2), 0.5, 0.14, along, [true, true]);
  if (detail < 2) kit.beam(v3(W, low + 0.86, -0.2), v3(W + out, high + 0.86, -0.2), 0.34, 0.15, along, [true, true]);
  if (detail === 0) for (let k = 0; k < 14; k++) { const x = W + 0.3 + k * (out - 0.7) / 13, y = at(x) + 0.1; turned(kit, x, -0.2, [[0.09, y], [0.05, y + 0.12], [0.11, y + 0.3], [0.05, y + 0.56], [0.09, y + 0.7]], 6); }
  if (detail < 2) kit.box(W + out, -0.2, high - 0.1, high + 1.15, 0.2, 0.22);
};

/**
 * gardenWalk: the level walk of the third terrace. Its front is the wall that holds it up on the side of the valley; on that wall a low parapet and a row of Doric columns,
 * from each a rod across to the wall of the terrace above. size: along, across, high. The land under it is levelled in scripts/old/levels.json (almeida2012).
 */
const gardenWalk: Builder = (kit, it, ground, detail) => {
  const [l, d] = it.size, L = l / 2, bays = Math.round(l / 3.3), m = [Math.ceil(l / 5), Math.ceil(l / 10), Math.ceil(l / 22)][detail], x = (k: number) => -L + l * k / m;
  kit.material = 'paving'; flat(kit, [-L, -d, L, 0], -0.02);
  for (let k = 0; k < m; k++) {
    const [a, b] = [x(k), x(k + 1)], foot = Math.min(ground(a, 0), ground(b, 0), ground((a + b) / 2, 0), -0.2) - 0.8, over = (u: number) => Math.max(1.1, ground(u, -d - 0.3) + 0.35);
    kit.material = 'rough'; kit.quad(v3(a, foot, 0), v3(b, foot, 0), v3(b, 0.5, 0), v3(a, 0.5, 0), v3(0, 0, 1));
    kit.quad(v3(a, -0.1, -d), v3(b, -0.1, -d), v3(b, over(b), -d), v3(a, over(a), -d), v3(0, 0, 1));
    kit.quad(v3(a, -1.6, -d - 0.5), v3(b, -1.6, -d - 0.5), v3(b, over(b), -d - 0.5), v3(a, over(a), -d - 0.5), v3(0, 0, -1));
    if (detail < 2) { kit.material = 'stoneOld'; kit.quad(v3(a, over(a), -d), v3(b, over(b), -d), v3(b, over(b), -d - 0.5), v3(a, over(a), -d - 0.5), v3(0, 1, 0)); }
  }
  kit.material = 'stoneOld'; if (detail < 2) { kit.quad(v3(-L, -0.02, -0.45), v3(L, -0.02, -0.45), v3(L, 0.5, -0.45), v3(-L, 0.5, -0.45), v3(0, 0, -1)); } flat(kit, [-L, -0.45, L, 0], 0.5);
  for (const s of [-1, 1]) { kit.material = 'rough'; const foot = Math.min(ground(s * L, 0), ground(s * L, -d), -0.2) - 0.8; facade(kit, s * L, -d / 2, s, 0).panel(-d / 2, d / 2, foot, -0.02, 0); }
  if (detail === 2) return;
  for (let k = 0; k < bays; k++) {
    const u = -L + (k + 0.6) * l / bays;
    kit.material = 'stone'; turned(kit, u, -0.22, detail ? [[0.13, 0.5], [0.11, 2.45]] : [[0.18, 0.5], [0.18, 0.6], [0.14, 0.66], [0.115, 2.2], [0.14, 2.24], [0.12, 2.29], [0.19, 2.38], [0.19, 2.46]], detail ? 4 : 9);
    if (!detail) { kit.material = 'iron'; kit.beam(v3(u, 2.5, -0.22), v3(u, 2.62, -d), 0.045, 0.045, v3(0, 1, 0), [true, true]); }
  }
  if (!detail) { kit.material = 'iron'; kit.beam(v3(-L + 0.6 * l / bays, 2.5, -0.22), v3(L - 0.4 * l / bays, 2.5, -0.22), 0.045, 0.045, v3(0, 1, 0), [true, true]); }
};

export const AGOSTINHO_KINDS: Record<string, Builder> = { gardenChapel, gardenWalk };
