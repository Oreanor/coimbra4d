import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { arcade, crossOn, facade, finial, flatTop, footOf, front, ledge, pilaster, portal, shaped, steps, window, wing, type Box, type Skin } from './modernParts.ts';

/**
 * Small churches of the last three centuries that stand or stood outside the old parishes.
 * Sao Jose: J. Alves da Cunha, "Igreja de Sao Jose, Coimbra: historia da sua construcao", Lusitania Sacra 39 (2019), 269-302: photographs, plan, drawings.
 */
const SKIN: Skin = { wall: 'white', trim: 'white', roof: 'tile' };

/**
 * saoJose: the church of Alvaro da Fonseca, 1954-62.
 *   KNOWN: its plan (Cunha, fig. 13) and place (outline, aerial photographs): a nave 15.4 m wide, a gallery on either side, a transept, a round choir in a
 *   lower ring; three pointed arches under tall fins; the bell tower standing free on the east.
 *   GUESSED: heights, by the photograph after its opening, to about a metre.
 */
export const saoJose: Builder = (kit, _it, ground, detail) => {
  const near = detail === 0, H = 7.7, G = 12.2, TOP = 13, LOW = 7.6, f = facade(kit, 0, 0, 0, 1);
  const arches = { step: 4.6, spring: 2.2, rise: 2.6, w: 1.75, top: 6.2, deep: 2.6 }, foot = footOf(ground, [-G, -60, G, 0]);
  // the front: porch, fins, a plain parapet
  arcade(f, H, 0, arches, SKIN, detail, foot);
  kit.material = 'white'; f.panel(-H, H, 6.2, TOP, detail === 2 ? 0 : -0.5); if (detail < 2) { f.block(-H, -H + 0.9, 6.2, TOP, -0.5, 0); f.block(H - 0.9, H, 6.2, TOP, -0.5, 0); f.block(-H, H, TOP - 1.1, TOP, -0.5, 0.05); }
  if (detail < 2) { kit.material = 'glass'; f.panel(-H + 0.9, H - 0.9, 6.7, TOP - 1.1, -0.45); kit.material = 'white'; const n = near ? 18 : 9; for (let i = 0; i <= n; i++) { const u = -H + 0.9 + i * (H * 2 - 1.8) / n; f.block(u - 0.11, u + 0.11, 6.2, TOP - 1.1, -0.45, 0); } }
  for (const s of [-1, 1]) if (detail < 2) { const g = facade(kit, s * H, -1.6, s, 0); kit.material = 'white'; g.panel(-1.6, 1.6, foot, TOP, 0); } else { const g = facade(kit, s * H, -1.6, s, 0); g.panel(-1.6, 1.6, LOW, TOP, 0); }
  wing(kit, { box: [-H, -36.8, H, -3.2], eaves: TOP - 0.8, rise: 3.2, along: 'z', roof: 'gable', skin: SKIN, faces: { f: [], b: [], l: [], r: [] }, hide: 'b', over: 0.3 }, ground, detail);
  kit.material = 'white'; f.panel(-H, H, TOP - 0.2, TOP, -3.2);
  if (detail < 2) { const h = facade(kit, 0, -3.2, 0, -1); h.panel(-H, H, TOP - 0.9, TOP, -2.7); }
  // the galleries
  for (const s of [-1, 1]) {
    const box: Box = s > 0 ? [H, -30, G, -1.5] : [-G, -30, -H, -1.5], face = facade(kit, s * G, -15.75, s, 0), a = s > 0 ? -1 : 1;
    kit.material = 'white'; face.panel(-14.25, -10.8, foot, LOW, 0); face.panel(10.8, 14.25, foot, LOW, 0);
    if (detail === 2) { face.panel(-10.8, 10.8, foot, LOW, 0); kit.material = 'dark'; for (const u of [-5, 5]) face.panel(u - 2, u + 2, 0, 3.2, 0.1); } else arcade(face, 10.8, 0, { step: 3.6, spring: 1.7, rise: 2, w: 1.3, top: LOW, deep: 2.6 }, SKIN, detail, foot);
    kit.material = 'white'; const e = facade(kit, s * (H + G) / 2, -1.5, 0, 1); e.panel(-2.25, 2.25, foot, LOW, 0);
    if (detail < 2) { kit.material = 'dark'; e.panel(-1.3, 1.3, 0.1, LOW - 0.9, 0.06); face.panel(a * 12.6 - 1.2, a * 12.6 + 1.2, 0.1, LOW - 0.9, 0.06); }
    kit.material = 'gravel'; flatTop(kit, box, LOW, 0.4, SKIN, detail);
  }
  // the transept, the choir and the ring of small rooms round it
  wing(kit, { box: [-G, -37.5, G, -30], eaves: 10.2, rise: 2.4, along: 'x', roof: 'gable', skin: SKIN, faces: { f: [], b: [], l: [window(3.2, 4.2, 0.9, { bars: [3, 6] })], r: [window(3.2, 4.2, 0.9, { bars: [3, 6] })] }, over: 0.3, far: 1 }, ground, detail);
  const m = near ? 32 : detail ? 16 : 6, z = -47.5;
  wing(kit, { box: [-H + 0.4, z, H - 0.4, -36.8], eaves: 11.6, rise: 3.2, along: 'z', roof: 'gable', skin: SKIN, faces: { l: [], r: [] }, hide: 'fb', over: 0.2 }, ground, detail);
  kit.material = 'white'; turned(kit, 0, z, [[H - 0.4, foot], [H - 0.4, 11.6]], m);
  kit.material = 'tile'; turned(kit, 0, z, [[H - 0.1, 11.55], [0, 14.7]], m);
  for (const s of [-1, 1]) { kit.material = 'white'; const g = facade(kit, s * (G - 0.4), (z - 37.5) / 2, s, 0); g.panel((z + 37.5) / 2, -(z + 37.5) / 2, foot, 5, 0); if (near) front(g, (z + 37.5) / 2, -(z + 37.5) / 2, 0, 4.8, [window(1.6, 1.4, 0.55)], SKIN, 1, { cellar: false }); }
  kit.material = 'white'; turned(kit, 0, z, [[G - 0.4, foot], [G - 0.4, 5]], m);
  kit.material = 'tile'; turned(kit, 0, z, [[G - 0.1, 4.95], [H - 0.5, 7]], m);
  for (const s of [-1, 1]) { const x0 = Math.min(s * (H - 0.5), s * (G - 0.1)), x1 = Math.max(s * (H - 0.5), s * (G - 0.1)), y0 = s > 0 ? 7 : 4.95, y1 = s > 0 ? 4.95 : 7; const q = facade(kit, 0, 0, 0, 1); kit.quad(q.at(x0, y0, z), q.at(x1, y1, z), q.at(x1, y1, -37.4), q.at(x0, y0, -37.4), q.at(0, 1, 0).sub(q.at(0, 0, 0))); }
  if (detail < 2) for (let i = 0, n = near ? 20 : 9; i < n; i++) { // the light of the choir: tall windows all round
    const a = Math.PI * (i + 0.5) / n, g = facade(kit, Math.cos(a) * (H - 0.42), z - Math.sin(a) * (H - 0.42), Math.cos(a), -Math.sin(a)); kit.material = 'glass'; g.panel(-0.36, 0.36, 7.4, 10.9, 0.05);
  }
  // the bell tower: fluted, a gallery, a lantern, a cross; its foot is the mortuary
  const x = -17.6, t = -6.5;
  if (detail === 2) { kit.material = 'white'; kit.box(-16.3, -8.2, foot, 4.5, 4.1, 4.2, [false, true]); } else wing(kit, { box: [-20.4, -12.4, -G, -4], eaves: 4.2, rise: 0, roof: 'flat', parapet: 0.3, skin: SKIN, faces: { f: [window(1.4, 1.6, 0.5)], l: [window(1.4, 1.6, 0.5)], b: [], r: [] } }, ground, detail);
  kit.material = 'white'; kit.box(x, t, footOf(ground, [x - 2.4, t - 2.4, x + 2.4, t + 2.4]), 29, 2.3, 2.3, [false, true]);
  if (detail < 2) for (const [nx, nz] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const g = facade(kit, x + nx * 2.3, t + nz * 2.3, nx, nz); kit.material = 'white'; for (const u of near ? [-2.05, -1, 0, 1, 2.05] : [-2, 2]) g.block(u - 0.25, u + 0.25, 0, 28.6, 0, 0.28); if (near) { kit.material = 'dark'; for (const u of [-0.5, 0.5]) g.panel(u - 0.2, u + 0.2, 23.5, 28, 0.03); } }
  kit.material = 'white'; kit.box(x, t, 29, 29.7, 3, 3, [true, true]);
  { const r = 1.5; turned(kit, x, t, detail === 2 ? [[r, 29.7], [r, 34.4], [0, 37.4]] : [[r, 29.7], [r, 34], [r + 0.35, 34.1], [r + 0.35, 34.5], [0.9, 34.6], [0.7, 36], [0, 37.4]], near ? 12 : detail ? 6 : 4); }
  if (near) { kit.material = 'dark'; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, g = facade(kit, x + Math.sin(a) * 1.46, t + Math.cos(a) * 1.46, Math.sin(a), Math.cos(a)); g.panel(-0.35, 0.35, 30.2, 33.4, 0.08); } }
  if (detail < 2) { kit.material = 'iron'; crossOn(facade(kit, x, t, 0, 1), 0, 37.2, 2.2, 0, 1); kit.material = 'stone'; crossOn(f, 0, TOP, 2.6, -0.25, detail); }
  kit.material = 'stone'; steps(f, 0, G + 0.5, 0, ground, detail, { landing: 3 });
};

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
  kit.material = 'white'; const foot = footOf(ground, [-H, -0.3, H, 2]); f.panel(-H, H, foot, E, 0);
  shaped(f, 0, [[H, E], [H, E + 0.25], [H * 0.62, E + 0.5], [H * 0.36, E + h * 0.24], [0, E + h * 0.3]], -0.4, 0, true);
  // the forecourt, down to the ground
  kit.material = 'stoneOld'; kit.box(0, 0.9, foot, 0, H, 0.9, [false, true]);
  if (detail === 2) { kit.material = 'dark'; f.panel(-0.7, 0.7, 0, 2.6, 0.1); return; }
  portal(f, { half: 0.7, top: 2.1, rise: 0.45, beam: 3.2, gable: 'round', columns: 0, out: 0.28, door: 'dark' }, 'stoneOld', detail);
  for (const s of [-1, 1]) {
    pilaster(f, s * (H - 0.25), 0.25, 0, E, 0.12, detail);
    kit.material = 'dark'; f.panel(s * H * 0.6 - 0.16, s * H * 0.6 + 0.16, 1.3, 2.5, 0.04);
    kit.material = 'stoneOld'; f.block(Math.min(s * 1.05, s * (H - 0.5)), Math.max(s * 1.05, s * (H - 0.5)), 0, 0.45, 0, 0.42);
    if (near) finial(kit, s * (H - 0.3), -0.2, E + 0.25, 0.9, detail);
  }
  if (near) { kit.material = 'iron'; for (let i = -4; i <= 4; i++) f.panel(i * 0.15 - 0.02, i * 0.15 + 0.02, 0.05, 2.4, 0.12); for (const y of [0.1, 1.1, 2.05]) f.panel(-0.68, 0.68, y, y + 0.05, 0.13); }
  kit.material = 'stoneOld'; ledge(f, -H, H, E - 0.22, E + 0.02, 0.2, detail); crossOn(f, 0, E + h * 0.29, 0.8, -0.2, detail);
  const step = facade(kit, 0, 1.8, 0, 1); kit.material = 'stoneOld'; steps(step, 0, 1.1, 0, ground, detail, { landing: 0.35, spread: false });
};
