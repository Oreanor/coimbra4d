import type { Builder } from '../build.ts';
import { apse, bellGable, belfry, corbels, flat, flight, hole, hood, leanTo, pierced, props, pyramid, rose, tiled, towerBox, under, wing, type Box, type Hole } from './medievalParts.ts';
import { boxFaces, facade, turned, v3 } from './medievalKit.ts';

/**
 * What stood beyond the bridge, on the river's left bank, and was given up to its floods: the first church of the Franciscans, and the house
 * and the hospice that Queen Isabel had built beside her convent of Santa Clara.
 */
const OLD = 'stoneOld', lancet = (u: number, w: number, y0: number, y1: number): Hole => hole(u, w, y0, y1, w * 0.85);

/**
 * São Francisco da Ponte, begun about 1247. Its plan by the drawing made for the works of 1524-27, which shows the head and the first bays, and the
 * reconstruction from it in Alarcão 2022 (Coimbra em 1537, pp. 24-26, figs 5-6): three naves on six columns a side, the side ones lower, 19.7 m wide; a
 * transept of 34.6 m, longer on the south; three many-sided chapels with ribbed vaults; a round stair in the corner of the south arm, thought to
 * be that of the bell tower. Everything over the ground is by its kind. The front is that of the nave; its axis lies AX beside the middle of the whole.
 */
const AX = -2.95, N = 4.7, A = 9.85, CROSS = [-43.5, -34.4] as const, ARMS = [AX - 14.3, AX + 20.2] as const, NAVE = { eaves: 12.2, ridge: 15.2 }, AISLE = [6.4, 9] as const;
export const friarsChurch: Builder = (kit, it, ground, detail) => {
  const foot = under(ground, [ARMS[0], -54, ARMS[1], 0]), z0 = CROSS[1], long = -z0, bays = Array.from({ length: 6 }, (_, i) => (i + 0.5) * long / 6), f = facade(kit, AX, 0, 0, 1);
  // the front: the nave's gable, the lower aisles beside it
  kit.material = OLD; pierced(f, -N, N, foot, NAVE.eaves, [[lancet(0, 2.6, 0, 4.6)]], detail, { back: 'door', reveal: OLD, trim: 'stone', w: 0.45, depth: 0.7 });
  rose(f, 0, 9, 1.5, detail);
  for (const s of [-1, 1]) {
    const g = facade(kit, AX + s * (N + A) / 2, 0, 0, 1), h = (A - N) / 2; kit.material = OLD; pierced(g, -h, h, foot, AISLE[0], [[lancet(0, 0.7, 2.6, 5)]], detail, { back: 'dark', trim: 'stone', w: 0.16 });
    const b: Box = s < 0 ? [AX - A, z0, AX - N, 0] : [AX + N, z0, AX + A, 0]; leanTo(kit, b, s < 0 ? 'l' : 'r', AISLE[0], AISLE[1], detail, { wall: OLD, over: 0.4 });
    // the aisle's own wall: open to the light on the north, blind on the south, where the cloister's walk leans on it
    const w = facade(kit, AX + s * A, z0 / 2, s, 0), half = long / 2; kit.material = OLD; pierced(w, -half, half, foot, AISLE[0], s < 0 ? [bays.map((z) => lancet(half - z, 0.8, 2.6, 5.2))] : [], detail, { back: 'dark', trim: 'stone', w: 0.16 });
    kit.material = OLD; if (s < 0) props(w, Array.from({ length: 7 }, (_, i) => -half + 0.5 + i * (long - 1) / 6), 0.9, 0.8, foot, 5.6, detail); corbels(w, -half, half, AISLE[0] - 0.25, detail, { step: 1 });
    // over its roof the nave
    const c = facade(kit, AX + s * N, z0 / 2, s, 0); kit.material = OLD; pierced(c, -half, half, AISLE[0], NAVE.eaves, [bays.map((z) => lancet(s < 0 ? half - z : z - half, 0.8, 9.7, 11.4))], detail, { back: 'dark', trim: 'stone', w: 0.14 }); corbels(c, -half, half, NAVE.eaves - 0.25, detail, { step: 1 });
  }
  tiled(kit, [AX - N, z0 - 4, AX + N, 0], NAVE.eaves, NAVE.ridge, 'z', detail, { ends: ['open', 'gable'], wall: OLD, tile: 'tileOld' });
  if (detail < 2) { hood(f, lancet(0, 2.6, 0, 4.6), 0.9, 0.25, detail, 'stone', true); flight(f, 0, 1.8, 0, ground, detail); }
  // the transept, with a window in the end of each arm
  const [c0, c1] = CROSS, T: Box = [ARMS[0], c0, ARMS[1], c1];
  for (const [i, { f: g, half }] of boxFaces(kit, ...T).entries()) { kit.material = OLD; pierced(g, -half, half, foot, NAVE.eaves, i % 2 ? [[lancet(0, 1.6, 6, 10.4)]] : [], detail, { back: 'dark', trim: 'stone', w: 0.2 }); corbels(g, -half, half, NAVE.eaves - 0.25, detail, { step: 1 }); if (i % 2) props(g, [-half + 0.6, half - 0.6], 1, 0.9, foot, 9.5, detail); }
  tiled(kit, T, NAVE.eaves, NAVE.ridge - 0.1, 'x', detail, { wall: OLD, tile: 'tileOld' });
  // the north arm has a door of its own
  const north = facade(kit, ARMS[0], (c0 + c1) / 2, -1, 0); if (detail < 2) { const d = lancet(0, 1.3, 0, 2.8); kit.material = 'door'; north.fill(d, 0.05, 6); hood(north, d, 0.3, 0.14, detail, 'stone', true); flight(north, 0, 0.9, 0, ground, detail, { run: 0.28 }); }
  // three chapels, the middle one the deepest
  const look = { sides: 5, roof: 'tileOld', every: 1, pointed: true };
  const peak = 13.6;
  kit.material = OLD; apse(kit, AX, c0, N, foot, 10.6, detail, { ...look, straight: 5.2, peak, shafts: true, rows: [{ y0: 3.4, top: 9, w: 1 }] });
  // Carry both slopes of the high chapel up to the transept roof. The lower chapels end below its eaves.
  const meet = c0 + (c1 - c0) / 2 * (peak - NAVE.eaves) / (NAVE.ridge - 0.1 - NAVE.eaves);
  kit.material = look.roof;
  for (const s of [-1, 1]) kit.tri(v3(AX + s * (N + 0.42), 10.6 - 0.02, c0), v3(AX, peak, c0), v3(AX, peak, meet), v3(s, 1, 0));
  for (const s of [-1, 1]) { kit.material = OLD; apse(kit, AX + s * 7.3, c0, 2.6, foot, 7, detail, { ...look, straight: 2, peak: 9, rows: [{ y0: 2.8, top: 5.8, w: 0.7 }] }); }
  // the bell tower over the south arm and the round stair up to it
  const x = AX + A + 0.4, B: Box = [x, c1 - 5.1, x + 5, c1 - 0.1]; kit.material = OLD;
  for (const { f: g, half } of boxFaces(kit, ...B)) { kit.material = OLD; g.panel(-half, half, NAVE.eaves - 1, 14.2, 0); } kit.material = OLD;
  belfry(kit, B, 14.2, 18.4, detail, { arches: 1, w: 1.3, wall: OLD, pointed: true }); kit.material = 'tileOld'; pyramid(kit, B, 18.4, 21, 0.3, detail, OLD);
  kit.material = OLD; turned(kit, AX + A - 0.35, c1 + 0.45, [[1.15, foot], [1.15, 13], [0, 14.4]], [10, 7, 5][detail]);
};

/**
 * Queen Isabel's house, begun about 1322, fallen in the earthquake of February 1559. Its place, its outline and the passage on an arch to the hospice by the plan that
 * António de Vasconcelos drew in 1928; two floors, plain walls, pointed windows with bevelled edges (two such were dug up) and a terrace towards
 * the river and the town by the papers read by Cruz 2011, pp. 71-75. How its rooms and its roofs lay is a guess.
 */
export const queensPalace: Builder = (kit, it, ground, detail) => {
  const [w, d] = it.size, W = w / 2, back = -d + 11, rows: [number, number, number][] = [[1.4, 2.3, 0.25], [5, 6.8, 0.42]], o = { wall: OLD, rows, arched: true, tile: 'tileOld', bay: 4.4, foot: under(ground, [-W, -d, W, 0]) }, T = [-7.5, 8.5] as const;
  wing(kit, [-W, -d, W, back], 8, 11.2, ground, detail, { ...o, long: 'x', ends: ['gable', 'gable'] });
  for (const [a, b] of [[-W, T[0]], [T[1], W]]) wing(kit, [a, back - 0.2, b, 0], 7.6, 10.4, ground, detail, { ...o, long: 'x', ends: ['gable', 'gable'], faces: 'frl' });
  // the terrace between them, on arches, with a stair along its front
  const c = (T[0] + T[1]) / 2, h = (T[1] - T[0]) / 2, y = 3.9, f = facade(kit, c, -1.2, 0, 1); kit.material = OLD;
  pierced(f, -h, h, o.foot, y, [[-4.8, 0, 4.8].map((u) => lancet(u, 2.6, 0, 3))], detail, { back: 'dark', reveal: OLD, trim: 'stone', w: 0.2, depth: 0.8 });
  kit.material = 'paving'; flat(kit, [T[0], back, T[1], -1.2], y);
  if (detail < 2) {
    // Both the parapet and its coping are seen from the terrace as well as the river.
    const inside = facade(kit, c, -1.2, 0, -1);
    kit.material = OLD;
    f.block(-h, h, y, y + 0.95, -0.35, 0);
    inside.panel(-h, h, y, y + 0.95, 0.35);
    kit.material = 'stone';
    f.block(-h, h, y + 0.95, y + 1.1, -0.42, 0.07);
    inside.panel(-h, h, y + 0.95, y + 1.1, 0.42);
    const g = facade(kit, c, back, 0, 1), q = lancet(-3, 1.4, y, y + 2.6); kit.material = 'door'; g.fill(q, 0.09, 6); hood(g, q, 0.25, 0.12, detail, 'stone', true);
  }
  // the way in, on the ground floor beside the terrace
  if (detail < 2) { const g = facade(kit, (-W + T[0]) / 2, 0, 0, 1), q = lancet(0, 1.7, 0, 3); kit.material = 'door'; g.fill(q, 0.1, 6); hood(g, q, 0.35, 0.15, detail, 'stone', true); flight(g, 0, 1.2, 0, ground, detail); }
  // the passage to the hospice across the lane
  const P: Box = [9, -0.2, 13.4, 6.9]; kit.material = OLD;
  for (const [i, { f: g, half }] of boxFaces(kit, ...P).entries()) { if (i % 2 === 0) continue; kit.material = OLD; if (detail === 2) g.panel(-half, half, 3.4, 7, 0); else { g.wall(-half, half, o.foot, 7, [lancet(i === 1 ? 0.1 : -0.1, 4.6, 0, 3.7)], 8, { depth: 4.4, reveal: OLD }); kit.material = 'dark'; for (const u of [-1.4, 1.4]) g.fill(lancet(u, 0.6, 4.9, 6.2), 0.06, 5); } }
  if (detail === 2) flat(kit, P, 3.4, v3(0, -1, 0)); tiled(kit, P, 7, 8.5, 'z', detail, { ends: ['open', 'gable'], tile: 'tileOld', wall: OLD });
  { const g = facade(kit, (P[0] + P[2]) / 2, P[3], 0, 1); kit.material = OLD; g.panel(-2.2, 2.2, detail === 2 ? 3.4 : o.foot, 7, 0); }
};
/** The tower that the same plan sets on the convent's wall north of the house: "there may have been a tower of defence" (Cruz 2011, p. 43). */
export const queensTower: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, b: Box = [-w / 2, -d, w / 2, 0]; kit.material = OLD;
  towerBox(kit, b, under(ground, b), h, detail, { open: [[lancet(0, 0.35, 4, 5.2)], [lancet(0, 0.8, 8.4, 9.8)]] });
  if (detail < 2) { const f = facade(kit, 0, 0, 0, 1), q = lancet(0, 1.1, 0, 2.3); kit.material = 'door'; f.fill(q, 0.06, 6); hood(f, q, 0.25, 0.1, detail, 'stone', true); }
};
/**
 * The hospice for fifteen poor men and fifteen poor women, about 1328-1559, by the same plan: two wings, each round a small yard, and between them the chapel, whose
 * front stands out towards the convent. Low walls and roofs are by its kind.
 */
export const queensHospice: Builder = (kit, it, ground, detail) => {
  const [w, d] = it.size, W = w / 2, D = 6.6, C = 4.2, foot = under(ground, [-W, -d, W, 4]), rows: [number, number, number][] = [[1.5, 2.8, 0.35]], o = { wall: 'plaster', rows, arched: true, foot, tile: 'tileOld' }, e = 4.2, r = 6.4;
  for (const [z0, z1] of [[-d, -d + D], [-D, 0]]) for (const s of [-1, 1]) wing(kit, s < 0 ? [-W, z0, -C, z1] : [C, z0, W, z1], e, r, ground, detail, { ...o, long: 'x', ends: s < 0 ? ['hip', 'open'] : ['open', 'hip'], faces: s < 0 ? 'fbl' : 'fbr' });
  for (const s of [-1, 1]) wing(kit, s < 0 ? [-W, -d + D, -W + D, -D] : [W - D, -d + D, W, -D], e, r, ground, detail, { ...o, long: 'z', ends: ['open', 'open'], faces: 'rl', reach: D / 2 });
  // the chapel: one nave with props and a straight end
  const z1 = 4, z0 = -d + 0.6, f = facade(kit, 0, z1, 0, 1), long = z1 - z0, eaves = 7.4, ridge = 10.4;
  // The rear wings project past the chapel. Return their walls up to the pitch.
  for (const x of [-C, C]) {
    const out = v3(-Math.sign(x), 0, 0), slope = (r - e) / (D / 2);
    kit.material = o.wall;
    kit.quad(v3(x, foot, -d), v3(x, foot, z0), v3(x, e + (z0 + d) * slope, z0), v3(x, e, -d), out);
    if (detail < 2) {
      // Match the tile edge and timber soffit of tiled() at the exposed end only.
      const over = 0.4, thick = 0.14, low = e - over * slope, edge = -d - over;
      kit.material = o.tile;
      kit.quad(v3(x, low, edge), v3(x, e, -d), v3(x, e - thick, -d), v3(x, low - thick, edge), out);
      kit.material = 'timber';
      kit.tri(v3(x, low - thick, edge), v3(x, e - thick, -d), v3(x, low - thick + 0.02, -d), out);
    }
  }
  kit.material = OLD; pierced(f, -C, C, foot, eaves, [[lancet(0, 1.8, 0, 3.4)]], detail, { back: 'door', reveal: OLD, trim: 'stone', w: 0.35, depth: 0.5 }); rose(f, 0, 6.2, 0.9, detail);
  for (const s of [-1, 1]) { const g = facade(kit, s * C, (z0 + z1) / 2, s, 0), h = long / 2, at = [-0.36, -0.12, 0.12, 0.36].map((k) => k * long); kit.material = OLD; pierced(g, -h, h, foot, eaves, [at.map((u) => lancet(u, 0.7, 4.9, 6.8))], detail, { back: 'dark', trim: 'stone', w: 0.14 }); props(g, [-h + 0.5, -long * 0.24, 0, long * 0.24, h - 0.5], 0.8, 0.8, foot, 6, detail); }
  const b = facade(kit, 0, z0, 0, -1); kit.material = OLD; pierced(b, -C, C, foot, eaves, [[lancet(0, 1.2, 3.4, 6.8)]], detail, { back: 'dark', trim: 'stone', w: 0.2 });
  tiled(kit, [-C, z0, C, z1], eaves, ridge, 'z', detail, { wall: OLD, tile: 'tileOld' }); kit.material = OLD; if (detail < 2) bellGable(facade(kit, 0, z1 - 0.15, 0, 1), 0, 1.7, ridge - 0.3, 1.8, detail);
  // a door for the men and one for the women
  if (detail < 2) { flight(f, 0, 1.3, 0, ground, detail); for (const s of [-1, 1]) { const g = facade(kit, s * W * 0.6, 0, 0, 1), q = lancet(0, 1.3, 0, 2.6); kit.material = 'door'; g.fill(q, 0.1, 6); hood(g, q, 0.25, 0.12, detail, 'stone', true); flight(g, 0, 1, 0, ground, detail); } kit.material = 'earth'; for (const s of [-1, 1]) flat(kit, s < 0 ? [-W + D, -d + D, -C, -D] : [C, -d + D, W - D, -D], 0.03); }
};
export const LEFT_BANK: Record<string, Builder> = { friarsChurch, queensPalace, queensTower, queensHospice };
