import type { Builder } from '../build.ts';
import { jet } from '../flow.ts';
import { facade, rect, swept, turned, UP, type Detail, type Facade } from './medievalKit.ts';
import { footOf } from './modernParts.ts';
import { flat } from './medievalParts.ts';

// Gazeta de Coimbra, 5 Apr 1924, Fontes e Chafarizes VII, nos. 3 and 4.
// The tall stone obelisk is attested in 1835. The sun and inscriptions were part
// of that day's illumination. The arms and date 1864 belong to the Feira in the Alta.
// No dimensions or reliable count of the bicas. Both records have trust 'guess'.
function spout(f: Facade, level: number, water: number, detail: Detail, running = true) {
  const { kit, at } = f;
  if (detail === 2) return;
  kit.material = 'stoneDark';
  f.block(-0.14, 0.14, level - 0.14, level + 0.15, 0, 0.06);
  kit.material = 'iron';
  kit.beam(at(0, level, 0.04), at(0, level - 0.032, 0.35), 0.075, 0.075, UP, [false, true]);
  if (detail || !running) return;
  jet(kit, at(0, level - 0.032, 0.35), at(0, water, 0.64), 0.17);
}

/** Fountain raised in the open square in 1612. Low tank and steps by analogy. */
export const marketObelisk: Builder = (kit, _m, ground, detail) => {
  const z = -2.15, y = Math.max(0, ...[-1.85, 0, 1.85].flatMap(x => [ground(x, z + 1), ground(x, z - 1)]));
  const foot = footOf(ground, [-2.15, -4.3, 2.15, 0]), turn = Math.PI / 8;
  kit.material = 'stoneDark'; turned(kit, 0, z, [[2.15, foot], [2.15, y + 0.12]], 8, turn);
  kit.material = 'stoneOld';
  turned(kit, 0, z, [[1.89, y + 0.12], [1.89, y + 0.27]], 8, turn);
  kit.material = 'stone';
  turned(kit, 0, z, [[1.66, y + 0.27], [1.58, y + 0.38], [1.61, y + 0.76],
    [1.69, y + 0.82], [1.69, y + 0.91], [1.45, y + 0.91], [1.45, y + 0.63]], 8, turn);
  kit.material = 'water'; turned(kit, 0, z, [[1.447, y + 0.754]], 8, turn);
  const post = rect(-0.38, z - 0.38, 0.38, z + 0.38);
  kit.material = 'stoneOld';
  swept(kit, post, [[0.12, y + 0.69], [0.12, y + 0.9], [0, y + 1.04], [0, y + 1.63],
    [0.095, y + 1.71], [0.095, y + 1.82], [0, y + 1.89]]);
  kit.material = 'stone';
  swept(kit, post, [[-0.045, y + 1.89], [-0.24, y + 4.93], [-0.378, y + 5.25]]);
  for (const sign of [-1, 1]) spout(facade(kit, 0, z + sign * 0.38, 0, sign), y + 1.39, y + 0.754, detail);
};

/** The 1859 replacement was against the houses, near the foot of Rua do Cego.
 * Plain backing and trough in the absence of an elevation. */
export const marketSpout: Builder = (kit, _m, ground, detail, year) => {
  const foot = footOf(ground, [-2.06, -3.8, 2.06, 1]), f = facade(kit, 0, 0, 0, 1);
  const y = Math.max(0, ground(-1.5, 0.8), ground(1.5, 0.8)), wet = year < 1889;
  // The masonry holds back the ground of the former house plot. Do not cover a shop door.
  const high = Math.max(y + 1.8, ground(0, -3.8) + 0.28);
  kit.material = 'rough'; kit.box(0, -2.02, foot, high, 2.06, 1.78);
  kit.material = 'stoneDark'; kit.box(0, -2.02, high, high + 0.14, 2.06, 1.83);
  kit.material = 'stoneOld';
  swept(kit, rect(-1.37, -0.57, 1.37, 0), [[0, foot], [0, y + 2.65], [0.12, y + 2.75], [0.12, y + 2.86], [0, y + 2.95]]);
  kit.material = 'stone';
  f.block(-1.55, 1.55, foot, y + 0.18, 0, 1.09);
  for (const sign of [-1, 1]) {
    f.block(sign * 1.18 - 0.1, sign * 1.18 + 0.1, y + 0.68, y + 2.65, 0, 0.065);
    f.block(sign * 1.26 - 0.09, sign * 1.26 + 0.09, y + 0.18, y + 0.71, 0, 0.82);
  }
  f.block(-1.35, 1.35, y + 0.18, y + 0.71, 0.82, 0.99);
  kit.material = wet ? 'water' : 'stoneDark';
  flat(kit, [-1.17, 0, 1.17, 0.82], y + (wet ? 0.585 : 0.22));
  spout(f, y + 1.31, y + 0.585, detail, wet);
};
