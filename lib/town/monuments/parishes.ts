import type { Builder } from '../build.ts';
import { crossOn, facade, finial, footOf, front, ledge, pilaster, portal, shaped, steps, window, wing, type Skin } from './modernParts.ts';
export { saoJose } from './joseChurch.ts';

/**
 * Small churches of the last three centuries that stand or stood outside the old parishes.
 * Sao Jose: J. Alves da Cunha, "Igreja de Sao Jose, Coimbra: historia da sua construcao", Lusitania Sacra 39 (2019), 269-302: photographs, plan, drawings.
 */
const SKIN: Skin = { wall: 'white', trim: 'white', roof: 'tile' };

/**
 * saoJoseFirst: the first church of the parish, blessed on 16 October 1932.
 *   KNOWN: the photograph of the procession of 1954 (Cunha, p. 269 ff.): a narrow house with a tiled roof, in the middle of its front a stepped tower of
 *   the taste of those years, three tall slits over the door, a cross; the site plan of 1939 for its shape, with the choir narrower and cut at the corners.
 *   GUESSED: its size, about 9 by 24 m, by the road beside it on that plan.
 */
export const saoJoseFirst: Builder = (kit, _it, ground, detail) => {
  const near = detail === 0, H = 4.4, E = 6.2, T = 1.9, f = facade(kit, 0, 0, 0, 1), side = [window(2.6, 2.1, 0.45, { bars: [2, 4] })];
  wing(kit, { box: [-H, -18.5, H, 0], eaves: E, rise: 2.4, along: 'z', roof: 'gable', skin: SKIN, faces: { f: [], b: [], l: side, r: side }, step: 3.6, over: 0.3 }, ground, detail);
  wing(kit, { box: [-3.1, -24, 3.1, -18.5], eaves: 5.2, rise: 1.8, along: 'z', skin: SKIN, faces: { b: [], l: side, r: side }, step: 5, hide: 'f' }, ground, detail);
  kit.material = 'white'; for (const s of [-1, 1]) { shaped(f, s * (T + (H - T) / 2 + 0.05), [[(H - T) / 2, E - 0.4], [(H - T) / 2, E + 0.9]], -0.5, 0.06, true); shaped(f, s * (T + 0.75), [[0.75, E + 0.8], [0.75, E + 1.9]], -0.5, 0.06, true); }
  const foot = Math.min(-1, ground(-2, 1) - 1, ground(2, 1) - 1), tower: [number, number, number][] = [[T, foot, 10], [T - 0.35, 10, 12.2], [T - 0.7, 12.2, 13.6], [T - 1.15, 13.6, 14.5]];
  for (const [r, a, b] of tower) { kit.material = 'white'; kit.box(0, -0.9, a, b, r, r, [false, true]); }
  const g = facade(kit, 0, -0.9 + T, 0, 1);
  if (near) { kit.material = 'stone'; for (const [r, , b] of tower) for (const [nx, nz] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) ledge(facade(kit, nx * r, -0.9 + nz * r, nx, nz), -r, r, b - 0.22, b, 0.08, detail); }
  kit.material = 'dark'; for (const u of detail === 2 ? [0] : [-0.85, 0, 0.85]) g.panel(u - 0.24, u + 0.24, 4.2, 8.6, 0.05);
  if (detail < 2) for (const [nx, nz] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const q = facade(kit, nx * (T - 0.35), -0.9 + nz * (T - 0.35), nx, nz); q.fill({ u: 0, half: 0.6, y0: 10.35, spring: 11.3, rise: 0.5 }, 0.04, near ? 6 : 3); }
  portal(g, { half: 0.85, top: 2.7, beam: 3.3, gable: 'none', columns: 0, out: 0.22 }, 'stone', detail);
  kit.material = 'stone'; if (detail < 2) crossOn(facade(kit, 0, -0.9, 0, 1), 0, 14.5, 1.7, 0, detail);
  kit.material = 'stone'; steps(g, 0, 1.6, 0, ground, detail);
};

/**
 * carmoChapel: Nossa Senhora do Carmo in Rua das Figueirinhas (now Martins de Carvalho), 1784-1903, falling to ruin since 1868.
 *   KNOWN: words only (J. J. Carvalhao Santos and others, Freguesia de Santa Cruz): 49 square metres, a stone forecourt up five steps, a fine doorway in the
 *   middle with a door of iron bars, a barred slit on either side, a stone bench all along the front; the street on its east and south.
 *   GUESSED: its heights, the gable, how far it had gone.
 */
export const carmoChapel: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, H = w / 2, E = h * 0.66, near = detail === 0, f = facade(kit, 0, 0, 0, 1), old: Skin = { wall: 'white', trim: 'stoneOld', roof: 'tile' };
  wing(kit, { box: [-H, -d, H, -0.3], eaves: E, rise: h * 0.2, along: 'z', roof: 'gable', skin: old, faces: { f: [], b: [], l: [], r: [] }, over: 0.25 }, ground, detail);
  kit.material = 'white'; const foot = footOf(ground, [-H, -0.3, H, 2]);
  // At close range the cornice of wing() already has ends on both side walls.
  f.block(-H, H, foot, near ? E - 0.42 : E, -0.3, 0, false, false);
  if (near) f.block(-H, H, E - 0.42, E, -0.3 + 0.25 * 0.55, 0, false, false);
  shaped(f, 0, [[H, E], [H, E + 0.25], [H * 0.62, E + 0.5], [H * 0.36, E + h * 0.24], [0, E + h * 0.3]], -0.4, 0, true);
  // the forecourt, down to the ground
  kit.material = 'stoneOld'; kit.box(0, 0.9, foot, 0, H, 0.9, [false, true]);
  if (detail === 2) { kit.material = 'dark'; f.panel(-0.7, 0.7, 0, 2.6, 0.1); return; }
  portal(f, { half: 0.7, top: 2.1, rise: 0.45, beam: 3.2, gable: 'round', columns: 0, out: 0.28, door: 'dark' }, 'stoneOld', detail);
  for (const s of [-1, 1]) {
    const u = s * (H - 0.25);
    if (near) pilaster(f, u, 0.25, 0, E, 0.12, detail);
    else f.block(u - 0.25, u + 0.25, 0, E, 0, 0.12);
    kit.material = 'dark'; f.panel(s * H * 0.6 - 0.16, s * H * 0.6 + 0.16, 1.3, 2.5, 0.04);
    kit.material = 'stoneOld'; f.block(Math.min(s * 1.05, s * (H - 0.5)), Math.max(s * 1.05, s * (H - 0.5)), 0, 0.45, 0, 0.42);
    if (near) finial(kit, s * (H - 0.3), -0.2, E + 0.25, 0.9, detail);
  }
  if (near) { kit.material = 'iron'; for (let i = -4; i <= 4; i++) f.panel(i * 0.15 - 0.02, i * 0.15 + 0.02, 0.05, 2.4, 0.12); for (const y of [0.1, 1.1, 2.05]) f.panel(-0.68, 0.68, y, y + 0.05, 0.13); }
  kit.material = 'stoneOld'; ledge(f, -H, H, E - 0.22, E + 0.02, 0.2, detail); crossOn(f, 0, E + h * 0.29, 0.8, -0.2, detail);
  const step = facade(kit, 0, 1.8, 0, 1); kit.material = 'stoneOld'; steps(step, 0, 1.1, 0, ground, detail, { landing: 0.35, spread: false });
};
