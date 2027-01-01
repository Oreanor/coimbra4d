import type { Builder } from '../build.ts';
import { facade } from './medievalKit.ts';
import { cloister, flight, hole, hood, wing, type Box } from './medievalParts.ts';

/**
 * The low court by the old church of Santa Justa. An epitaph of 1155 tells of a cloister with houses joined to it, one of them a barn by 1381; the prior's house
 * had a porch in 1404 and stood by the church, where "Quintal do Prior" lay north of the chancel (Campos and Botelho 2017). Nothing of them has been dug up:
 * sizes, order and look are guesses. The frame looks west with the church on its right; its wall closes the court there.
 */
export const santaJustaCourt: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, R = w / 2, L = -R, plain = { wall: 'plaster', tile: 'tileOld', arched: true }, small = [[1.2, 2, 0.22]] as const, deep = 4.4, back = -d + 5.6;
  const front: Box = [L, -deep, R, 0], side: Box = [L, back, L + deep, -deep], prior: Box = [L, -d, R, back];
  wing(kit, front, 3.3, 4.9, ground, detail, { ...plain, long: 'x', ends: ['hip', 'gable'], rows: small });
  wing(kit, side, 3.3, 4.9, ground, detail, { ...plain, long: 'z', ends: ['open', 'open'], faces: 'rl', rows: small, reach: [0, deep / 2] });
  wing(kit, prior, 5.6, h, ground, detail, { ...plain, long: 'x', ends: ['hip', 'gable'], rows: [...small, [3.6, 4.8, 0.36]] });
  // the way in, and the prior's door
  if (detail < 2) for (const [f, u, wide] of [[facade(kit, 0, 0, 0, 1), 1.2, 1.9], [facade(kit, L, (prior[1] + prior[3]) / 2, -1, 0), 0, 1.1]] as const) {
    const o = hole(u, wide, 0, wide > 1.5 ? 2.6 : 2.1); kit.material = 'door'; f.fill(o, 0.09, 8); hood(f, o, 0.24, 0.12, detail, 'stoneOld', true); flight(f, u, wide / 2 + 0.3, 0, ground, detail);
  }
  const walk = 1.9, x0 = L + deep + walk, x1 = R - walk, z0 = back + walk, z1 = -deep - walk;
  cloister(kit, [x0, z0, x1, z1], detail, { bays: [3, 2], walk, floor: Math.min(0.6, Math.max(-0.2, ...[x0, x1].flatMap((x) => [z0, z1].map((z) => ground(x, z) + 0.05)))), arch: 'round', top: 2.5, roofTop: 3.2, stone: 'stoneOld', roof: 'tileOld' });
};
