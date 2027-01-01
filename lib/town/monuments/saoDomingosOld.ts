import type { Builder } from '../build.ts';
import { UP, boxFaces, facade, v3 } from './medievalKit.ts';
import { belfry, cloister, corbels, flat, flight, hole, hood, leanTo, pierced, props, pyramid, rose, tiled, towerBox, under, wing, type Box, type Hole } from './medievalParts.ts';

/**
 * The first house of the Dominicans, by the river: 1227 to 1546 (sites/coimbra-timeline/dossiers/old-sao-domingos/README.md). Every frame here looks west: x runs
 * to the south, the altars lie at the far end.
 */
const OLD = 'stoneOld', lancet = (u: number, w: number, y0: number, y1: number): Hole => hole(u, w, y0, y1, w * 0.85), LIGHT = { back: 'dark', trim: 'stone', w: 0.16 };

/**
 * The church by the drawing of 1521 (Torre do Tombo, CC 1-27-39; Marado, fig. 4.15): three naves under timber roofs, the side ones 16 palms wide and 14 fathoms
 * long; a transept whose arms are 20 palms deep and 30 long; five chapels in one straight wall, the great one in the middle; a door to the cloister
 * in the north wall, another in the south. A palm is 0.22 m, a fathom 2.2 m. All heights are by its kind.
 */
const N = 3.4, A = 8.3, ARM = 13.6, CROSS = -31, HEAD = -38.6, END = -44, NAVE = { eaves: 11, ridge: 13.6 }, AISLE = [5.8, 8] as const;
export const oldDominicanChurch: Builder = (kit, _it, ground, detail) => {
  const foot = under(ground, [-ARM, END, ARM, 0]), long = -CROSS, half = long / 2, bays = Array.from({ length: 6 }, (_, i) => (i + 0.5) * long / 6), f = facade(kit, 0, 0, 0, 1), door = lancet(0, 2.4, 0, 4.4);
  kit.material = OLD; pierced(f, -N, N, foot, NAVE.eaves, [[door]], detail, { back: 'door', reveal: OLD, trim: 'stone', w: 0.4, depth: 0.7 }); rose(f, 0, 8.4, 1.25, detail);
  for (const s of [-1, 1]) {
    const g = facade(kit, s * (N + A) / 2, 0, 0, 1), h = (A - N) / 2; kit.material = OLD; pierced(g, -h, h, foot, AISLE[0], [[lancet(0, 0.6, 2.5, 4.6)]], detail, LIGHT);
    leanTo(kit, s < 0 ? [-A, CROSS, -N, 0] : [N, CROSS, A, 0], s < 0 ? 'l' : 'r', AISLE[0], AISLE[1], detail, { wall: OLD, over: 0.4, tile: 'tileOld' });
    // windows to the south alone: along the north wall lies the cloister, west of it a bare stretch
    const w = facade(kit, s * A, CROSS / 2, s, 0), side = 24.5 - half; kit.material = OLD; pierced(w, -half, half, foot, AISLE[0], s > 0 ? [bays.map((z) => half - z).filter((u) => Math.abs(u + side) > 1.6 && Math.abs(u - side) > 1.6).map((u) => lancet(u, 0.7, 2.6, 4.8))] : [], detail, LIGHT);
    kit.material = OLD; if (s > 0) props(w, Array.from({ length: 7 }, (_, i) => -half + 0.5 + i * (long - 1) / 6), 0.8, 0.7, foot, 5, detail); corbels(w, -half, half, AISLE[0] - 0.25, detail, { step: 1 });
    if (s > 0 && detail < 2) { const u = w.at(1, 0, 0).z < w.at(0, 0, 0).z ? side : -side, d = lancet(u, 1.5, 0, 3); kit.material = 'door'; w.fill(d, 0.05, 6); hood(w, d, 0.3, 0.14, detail, 'stone', true); flight(w, u, 1, 0, ground, detail, { run: 0.28 }); }
    const c = facade(kit, s * N, CROSS / 2, s, 0); kit.material = OLD; pierced(c, -half, half, AISLE[0], NAVE.eaves, [bays.map((z) => lancet(half - z, 0.7, 8.7, 10.3))], detail, LIGHT); corbels(c, -half, half, NAVE.eaves - 0.25, detail, { step: 1 });
  }
  tiled(kit, [-N, CROSS - 3.4, N, 0], NAVE.eaves, NAVE.ridge, 'z', detail, { ends: ['open', 'gable'], wall: OLD, tile: 'tileOld' });
  if (detail < 2) { hood(f, door, 0.8, 0.25, detail, 'stone', true); flight(f, 0, 1.7, 0, ground, detail); }
  // the transept
  const T: Box = [-ARM, HEAD, ARM, CROSS];
  for (const [i, { f: g, half: h }] of boxFaces(kit, ...T).entries()) { kit.material = OLD; pierced(g, -h, h, foot, NAVE.eaves - 1.2, i % 2 && g.out.x > 0 ? [[lancet(0, 1.3, 4.6, 8.4)]] : [], detail, LIGHT); corbels(g, -h, h, NAVE.eaves - 1.45, detail, { step: 1 }); if (i % 2) props(g, [-h + 0.6, h - 0.6], 0.9, 0.8, foot, 8, detail); }
  tiled(kit, T, NAVE.eaves - 1.2, NAVE.ridge - 0.4, 'x', detail, { wall: OLD, tile: 'tileOld' });
  // five chapels with one straight wall behind: the lower ones lean on the transept, the great one stands out over them
  for (const s of [-1, 1]) {
    const b: Box = s < 0 ? [-ARM, END, -N, HEAD] : [N, END, ARM, HEAD], g = facade(kit, (b[0] + b[2]) / 2, END, 0, -1), h = (ARM - N) / 2, e = facade(kit, s * ARM, (END + HEAD) / 2, s, 0), eh = (HEAD - END) / 2;
    kit.material = OLD; pierced(g, -h, h, foot, 5.4, [[lancet(-h / 2, 0.7, 2.2, 4.4), lancet(h / 2, 0.7, 2.2, 4.4)]], detail, LIGHT); props(g, [-h + 0.5, 0, h - 0.5], 0.8, 0.7, foot, 4.6, detail);
    kit.material = OLD; e.panel(-eh, eh, foot, 5.4, 0); leanTo(kit, b, 'b', 5.4, 7.4, detail, { wall: OLD, over: 0.4, tile: 'tileOld' });
  }
  const M: Box = [-N, END, N, HEAD + 0.3], back = facade(kit, 0, END, 0, -1), mh = (M[3] - M[1]) / 2; kit.material = OLD; pierced(back, -N, N, foot, 8.8, [[lancet(0, 1.5, 3, 7.4)]], detail, LIGHT);
  for (const s of [-1, 1]) { const g = facade(kit, s * N, (M[1] + M[3]) / 2, s, 0); kit.material = OLD; g.panel(-mh, mh, foot, 8.8, 0); }
  tiled(kit, [-N, END, N, HEAD + 1.4], 8.8, 10.8, 'z', detail, { ends: ['gable', 'open'], wall: OLD, tile: 'tileOld' });
};

/**
 * The cloister and the rooms by the walls dug up in 2006-08 (Almeida and others 2013, fig. 4): a court of 17.5 by 19 m between the walls, open to the west but for
 * its own wall; a range 8.5 m wide on the east, running on to the arm of the church; rooms on the north, a lower house behind them, and a line of
 * supports along the east side. How high it all stood, and what was a door or a window, is a guess.
 */
export const oldDominicanHouse: Builder = (kit, _it, ground, detail) => {
  const rows = [[1.3, 2.3, 0.28], [4.4, 5.9, 0.36]] as [number, number, number][], look = { wall: 'plaster', tile: 'tileOld', arched: true, rows };
  const E: Box = [-17.3, -26.2, 13.1, -16.8], NR: Box = [-9.7, -17.2, -1.5, 0], LOW: Box = [-17.3, -17.2, -9.7, -5], WALL: Box = [-1.6, -0.9, 17.2, 0];
  wing(kit, E, 6.8, 9.2, ground, detail, { ...look, long: 'x', ends: ['hip', 'gable'] });
  wing(kit, NR, 6.6, 8.8, ground, detail, { ...look, long: 'z', ends: ['open', 'hip'], faces: 'frl', reach: [4, 0] });
  wing(kit, LOW, 3.6, 5.6, ground, detail, { ...look, rows: rows.slice(0, 1), long: 'z', ends: ['open', 'hip'], faces: 'frl' });
  // the west walk's own wall with the way in
  const foot = under(ground, WALL), f = facade(kit, 7.8, 0, 0, 1), gate = lancet(2.4, 1.9, 0, 3.1); kit.material = OLD;
  for (const { f: g, half } of boxFaces(kit, ...WALL)) { kit.material = OLD; g.panel(-half, half, foot, 5, 0); }
  kit.material = 'tileOld'; flat(kit, WALL, 5);
  if (detail < 2) { kit.material = 'door'; f.fill(gate, 0.08, 8); hood(f, gate, 0.3, 0.14, detail, 'stone', true); flight(f, 2.4, 1.3, 0, ground, detail); }
  cloister(kit, [2.4, -13.4, 13.7, -4.4], detail, { bays: [4, 3], walk: 3.5, floor: Math.min(1, Math.max(-0.2, ground(8, -9))), arch: 'pointed', top: 3.3, roofTop: 4.7, stone: 'stone' });
  // the eastern gallery on its supports
  const G: Box = [-15.5, -30.9, 0, -26.2], gf = facade(kit, -7.75, G[1], 0, -1), n = 5, gh = 7.75; kit.material = OLD;
  pierced(gf, -gh, gh, under(ground, G), 3, [Array.from({ length: n }, (_, i) => hole(-gh + (i + 0.5) * gh * 2 / n, 2.1, 0, 2.6, 0.7))], detail, { back: 'dark', depth: 0.5 });
  for (const s of [-1, 1]) { const g = facade(kit, s < 0 ? G[0] : G[2], (G[1] + G[3]) / 2, s, 0); kit.material = OLD; g.panel(-2.35, 2.35, under(ground, G), 3, 0); }
  leanTo(kit, G, 'b', 3, 4.5, detail, { wall: OLD, tile: 'tileOld' });
};

/**
 * The bell tower, from which the place was called: "Chão da Torre", "Ruínas da Torre" on Baptista's plan of 1845. look.ruin: what was left of it over the sand,
 * the walls broken off, the corner towards the hill the highest.
 */
export const oldDominicanTower: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, b: Box = [-w / 2, -d, w / 2, 0], foot = under(ground, b), hw = w / 2, t = 1.3;
  if (!it.look?.ruin) {
    kit.material = OLD; towerBox(kit, b, foot, h - 6.6, detail, { teeth: null, open: [[hole(0, 0.4, 5, 6.4, 0)], [hole(0, 0.4, 9.4, 10.8, 0)]] });
    kit.material = OLD; belfry(kit, b, h - 6.6, h - 2.4, detail, { arches: 1, w: 1.4, wall: OLD, pointed: true }); kit.material = 'tileOld'; pyramid(kit, b, h - 2.4, h, 0.3, detail, OLD); return;
  }
  kit.material = 'earth'; flat(kit, [-hw + t, -d + t, hw - t, -t], Math.max(0.2, ground(0, -d / 2) + 0.4));
  // each side in lengths of its own height, the tops of the broken masonry sloping between them
  const row = (ax: 'x' | 'z', at: number, from: number, to: number, tops: readonly number[]) => {
    const n = tops.length - 1, l = (to - from) / n;
    for (let i = 0; i < n; i++) {
      const u0 = from + i * l, u1 = u0 + l, y0 = tops[i] * h, y1 = tops[i + 1] * h, p = (u: number, v: number, y: number) => ax === 'x' ? v3(u, y, at + v) : v3(at + v, y, u), q = [-t / 2, t / 2];
      kit.quad(p(u0, q[0], y0), p(u1, q[0], y1), p(u1, q[1], y1), p(u0, q[1], y0), UP);
      for (const v of q) kit.quad(p(u0, v, foot), p(u1, v, foot), p(u1, v, y1), p(u0, v, y0), ax === 'x' ? v3(0, 0, v) : v3(v, 0, 0));
    }
    for (const [u, y, o] of [[from, tops[0] * h, from - to], [to, tops[n] * h, to - from]]) { const p = (v: number, k: number) => ax === 'x' ? v3(u, k, at + v) : v3(at + v, k, u); kit.quad(p(-t / 2, foot), p(t / 2, foot), p(t / 2, y), p(-t / 2, y), ax === 'x' ? v3(o, 0, 0) : v3(0, 0, o)); }
  };
  kit.material = OLD;
  row('x', -d + t / 2, -hw, hw, [0.5, 0.58, 0.72, 0.7, 0.9, 1, 0.97]); row('z', hw - t / 2, -d, 0, [0.97, 0.93, 0.95, 0.66, 0.6, 0.34]);
  row('z', -hw + t / 2, -d, 0, [0.5, 0.42, 0.44, 0.22, 0.2]); row('x', -t / 2, -hw, hw, [0.2, 0.17, 0.12, 0.13, 0.28, 0.34]);
};

export const OLD_DOMINICANS: Record<string, Builder> = { oldDominicanChurch, oldDominicanHouse, oldDominicanTower };
