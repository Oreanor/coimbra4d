import { DOWN, UP, courtFaces, edge, facade, turned, v3 } from './medievalKit.ts';
import { coping, flat, flight, hole, hood, horseshoe, rampart, teeth, under, wing, type Box, type Hole, type P2 } from './medievalParts.ts';
import { FORUM_HILL } from './modernPalace.ts';
import { placeOf, within, type Part } from './modernParts.ts';
import type { Builder, MeshKit } from '../build.ts';

/*
 * What stood on the galleries of the forum and behind them from the 1080s to 1592 and 1684: the bishops' first house, the yard with its wall and
 * its horseshoe gate, São João with its little cloister. Plan: Silva 2015, O Museu Nacional Machado de Castro, vol. 2, fig. 222 (after Alarcão
 * 2008, fig. 52), laid on today's church and on the palace's south range, to about 1 m. Known of it by stones in place: the gate, the west end of the
 * church with the footings of two pillars, one side of the cloister, one door of the house. The heights and all roofs are guesses.
 *   bishopsHouse: the house along the north, three small houses along the south, a breast wall round the edge of the galleries. Before 1164 the three
 *     were other people's; in 1416 stables with a granary, a straw store and a mill stood there.
 *   bishopsYard: the wall from the church round to the gate, the steps up from it.
 *   horseshoeGate: stands to this day outside the museum. Two horseshoe arches one behind the other, merlons on the wall over them.
 *   canonsCloister: small arches on single columns. A side of it stands in the museum.
 *   churchSite: São João about 1185, being built anew.
 * Frame of the first two: the forum's (modernPalace.ts), x to the south, z to the west.
 */
export const HILL_PARTS = {
  bishopsHouse: { u: 12.4, v: 14.6, nx: 0, nz: 1, size: [63.1, 36.2, 9.6] },
  bishopsYard: { u: 43.9, v: -26.65, nx: 1, nz: 0, size: [10.2, 20.8, 2.7] },
  horseshoeGate: { u: 44.3, v: -29.35, nx: 1, nz: 0, size: [4.7, 2.1, 6.3], floor: 87.3 },
  canonsCloister: { u: -6.7, v: -22, nx: 0, nz: 1, size: [17.6, 19.1, 4.8] },
  churchSite: { u: 12.6, v: -24.5, nx: 0, nz: 1, size: [21, 30, 7.5] },
} satisfies Record<string, Part>;
/** Their places in the town, for data/monuments.json. */
export const hillPlaces = () => Object.fromEntries(Object.entries(HILL_PARTS).map(([id, part]) => [id, placeOf(FORUM_HILL, part)]));

/** The edge of the galleries' roof, on which all this stands: x0, z0, x1, z1. */
const TOP: Box = [-19.05, -21.5, 43.85, 14.55];

const bishopsHouse: Builder = (own, _it, land, detail) => within(own, HILL_PARTS.bishopsHouse, land, (kit, ground) => {
  const [x0, z0, x1, z1] = TOP, MID: P2 = [12.4, -3], T = detail === 2;
  kit.material = 'earth'; flat(kit, [0.4, -21.6, 43.6, 14.3], 0.05); flat(kit, [2.1, -24.6, 23.1, -21.6], 0.05);
  // the breast wall round the edge, with the hill's side open to the view
  if (!T) for (const [a, b] of [[[x0, z1], [x1, z1]], [[x0, z0], [x0, z1]], [[x1, z0], [x1, z1]]] as [P2, P2][]) { kit.material = 'stoneOld'; rampart(kit, a, b, 0.6, () => 1.5, ground, MID, detail, { teeth: null, breast: 0, piece: 80, ends: true }); }
  // the house: one long hall with its rooms, the door to the yard in the middle of its south side (one recorded jamb)
  const row = [[2.6, 3.9, 0.3]] as const;
  wing(kit, [-17, -21.4, 0.4, 11.3], 5.4, 9.4, ground, detail, { wall: 'plaster', long: 'z', ends: ['hip', 'hip'], rows: row, arched: true, bay: 4.4, foot: -1, trim: 'stoneOld' });
  const f = facade(kit, 0.4, -2.3, 1, 0), door = hole(0, 1.5, 0, 2.6); kit.material = 'door'; f.fill(door, 0.1, 8); hood(f, door, 0.3, 0.16, detail, 'stoneOld', true);
  // Fig. 2 and the facing text (photos 250–251) document one
  // jamb of the palace doorway. The opposite support is inferred.
  if (!detail) {
    kit.material = 'stoneOld';
    for (const s of [-1, 1]) {
      const u = s * 0.88;
      f.block(u - 0.135, u + 0.135, 0, 1.86, 0, 0.2);
      for (let k = 0; k < 3; k++) {
        const v = u - s * (0.05 + k * 0.055);
        f.block(v - 0.15, v + 0.15, 1.58 + k * 0.09, 1.67 + k * 0.09, 0.1, 0.265);
      }
    }
  }
  // the small houses along the south, their backs to the street
  for (const [a, b, e, wall] of [[2.4, 11.6, 3.6, 'plaster'], [-10.55, -0.8, 4, 'rough'], [-20.9, -10.55, 3.6, 'plaster']] as const) {
    wing(kit, [37.5, a, 43.9, b], e, e + 2.1, ground, detail, { wall, long: 'z', rows: [[2, 2.7, 0.18]], bay: 3.4, foot: -1.2, trim: 'stoneOld', windows: 'r' });
    const g = facade(kit, 37.5, (a + b) / 2, -1, 0), o = hole(0, 1.3, 0, 2.2, 0); if (T) continue;
    kit.material = 'stoneOld'; g.fill({ ...o, half: 0.85, spring: 2.4 }, 0.04, 2); kit.material = 'door'; g.fill(o, 0.08, 2);
  }
});

const bishopsYard: Builder = (own, _it, land, detail) => within(own, HILL_PARTS.bishopsYard, land, (kit, ground) => {
  const step = 1.6 / 10, top = 2.6, MID: P2 = [33, -26], wall = (a: P2, b: P2) => { kit.material = 'stoneOld'; rampart(kit, a, b, 0.7, () => top, ground, MID, detail, { teeth: null, breast: 0, piece: 80, ends: true }); };
  wall([23, -31.7], [42.3, -31.7]); wall([43.85, -21.4], [43.85, -27.2]);
  kit.material = 'earth'; flat(kit, [23.1, -31.1, 37.4, -21.5], 0.05); flat(kit, [37.4, -27.1, 43.4, -21.5], 0.05);
  kit.material = 'stoneOld'; kit.quad(v3(37.4, -3, -27.1), v3(43.4, -3, -27.1), v3(43.4, 0.05, -27.1), v3(37.4, 0.05, -27.1), v3(0, 0, -1));
  // up from the gate
  const f = facade(kit, 37.4, -29.1, 1, 0), n = detail ? 3 : 10, h = 1.6 / n;
  for (let i = 0; i < n; i++) f.block(-2, 2, -3, 0.05 - i * h, -0.1, (i + 1) * 4.7 / n);
  kit.material = 'paving'; flat(kit, [42, -31.1, 44, -27.1], -1.6 + step * 0.2);
});

/** look.back: what closes it: 'door', or 'iron' for the grating of our day. */
const horseshoeGate: Builder = (kit, it, ground, detail) => {
  const [w, t, h] = it.size, x = w / 2, top = h - 1, foot = under(ground, [-x, -t, x, 0]), back = String(it.look?.back ?? 'door');
  for (const [z, s] of [[0, 1], [-t, -1]]) {
    const f = facade(kit, 0, z, 0, s);
    const open=it.id==='bishops-gate' && back==='door';
    kit.material = 'stoneOld';
    if(open) f.wall(-x,x,foot,top,[{u:0,half:1.02,y0:0,spring:2.05,rise:1.5}],10,
      s>0 ? {depth:t,reveal:'stoneOld'} : {});
    else f.panel(-x,x,foot,top,0);
    horseshoe(f, 0, 1.02, 0, 2.05, detail, { back:open ? null : back, plate: 'stone', ring: ['stone', 'stoneOld'], frame: 'stone' });
    if (s > 0) { teeth(f, -x, x, top, detail, { w: 0.58, gap: 0.42, h: 0.95, thick: 0.5 }); flight(f, 0, 1.3, 0, ground, detail, { landing: 0.45, checkEdges: true }); }
  }
  for (const s of [-1, 1]) kit.quad(v3(s * x, foot, 0), v3(s * x, foot, -t), v3(s * x, top, -t), v3(s * x, top, 0), v3(s, 0, 0));
  if(it.id==='bishops-gate' && back==='door'){
    kit.material='paving'; flat(kit,[-1.02,-t,1.02,0],.02);
  }
  kit.material = 'stoneOld'; flat(kit, [-x, -t, x, 0], top);
};

const canonsCloister: Builder = (kit, it, _ground, detail) => {
  const [w, d, h] = it.size, W = 2.7, X = w / 2, open: Box = [-X + W, -d + W, X - W, -W], outer: Box = [-X, -d, X, 0], thick = 0.36, sill = 0.7, imp = 2.15, top = 3.3, high = h - 0.4;
  kit.material = 'earth'; flat(kit, open, 0.03);
  kit.material = 'paving'; for (const b of [[-X, -d, X, open[1]], [-X, open[3], X, 0], [-X, open[1], open[0], open[3]], [open[2], open[1], X, open[3]]] as Box[]) flat(kit, b, 0.1);
  // the walls round the walks
  for (const { f, half } of courtFaces(kit, outer)) {
    const p = f.at(0, 0, 0), g = facade(kit, p.x, p.z, -f.out.x, -f.out.z);
    kit.material = 'plaster'; g.panel(-half, half, -1.2, h, 0); if (detail < 2) { f.panel(-half, half, -0.2, high, 0.02); coping(g, -half, half, high, h, 0.5, false); }
  }
  for (const { f, half } of courtFaces(kit, open)) {
    const n = Math.round(half * 2 / 1.18), s = half * 2 / n, hs = Array.from({ length: n }, (_, k): Hole => ({ u: -half + (k + 0.5) * s, half: s / 2 - 0.15, y0: imp, spring: imp + 0.22, rise: s / 2 - 0.15 }));
    kit.material = 'stoneOld';
    if (detail) { f.panel(-half, half, -0.5, top, 0); kit.material = 'dark'; if (detail === 1) for (const q of hs) f.fill({ ...q, y0: sill }, 0.05, 3); else f.panel(-half + 0.3, half - 0.3, sill, 2.6, 0.05); continue; }
    f.block(-half, half, -0.5, sill, -thick, 0);
    const p = f.at(0, 0, -thick), g = facade(kit, p.x, p.z, -f.out.x, -f.out.z);
    f.wall(-half, half, imp, top, hs, 6, { depth: thick, reveal: 'stoneDark' }); kit.material = 'stoneOld'; g.wall(-half, half, imp, top, hs.map((q) => ({ ...q, u: -q.u })).reverse(), 6, {});
    kit.quad(f.at(-half, imp, 0), f.at(half, imp, 0), f.at(half, imp, -thick), f.at(-half, imp, -thick), DOWN);
    kit.material = 'stone'; for (let k = 0; k <= n; k++) { const q = f.at(Math.max(-half + 0.16, Math.min(half - 0.16, -half + k * s)), 0, -thick / 2); turned(kit, q.x, q.z, [[0.17, sill], [0.17, sill + 0.09], [0.11, sill + 0.16], [0.1, imp - 0.41], [0.125, imp - 0.37], [0.185, imp - 0.14]], 8);
      kit.box(q.x, q.z, imp - 0.14, imp, 0.225, 0.22);
    }
  }
  // one roof leaning in over the walks
  const e = 0.3, i: Box = [open[0] + e, open[1] + e, open[2] - e, open[3] - e], c = ([a, b, x, z]: Box, y: number) => [v3(a, y, b), v3(x, y, b), v3(x, y, z), v3(a, y, z)], low = c(i, top - 0.1), up = detail < 2 ? c([-X + 0.4, -d + 0.4, X - 0.4, -0.4], high) : c([-X, -d, X, 0], h);
  kit.material = 'tileOld'; for (let k = 0; k < 4; k++) kit.quad(low[k], low[(k + 1) % 4], up[(k + 1) % 4], up[k], UP);
  if (detail === 0) { kit.material = 'timber'; for (let k = 0; k < 4; k++) kit.quad(low[k], low[(k + 1) % 4], up[(k + 1) % 4], up[k], DOWN); }
};

/** A half-round wall of a chapel, open to its church in front: middle, radius outside, thickness, height. */
function bow(kit: MeshKit, x: number, z: number, r: number, thick: number, foot: number, top: number, n: number) {
  const at = (k: number, R: number): P2 => { const a = Math.PI * k / n; return [x + Math.cos(a) * R, z - Math.sin(a) * R]; }, p = ([a, b]: P2, y: number) => v3(a, y, b), i = r - thick;
  for (let k = 0; k < n; k++) {
    const { f, half } = edge(kit, at(k, r), at(k + 1, r), [x, z]), out = f.out.clone(); f.panel(-half, half, foot, top, 0);
    kit.quad(p(at(k, i), -0.3), p(at(k + 1, i), -0.3), p(at(k + 1, i), top), p(at(k, i), top), out.negate());
    kit.quad(p(at(k, r), top), p(at(k + 1, r), top), p(at(k + 1, i), top), p(at(k, i), top), UP);
  }
}
/**
 * São João about 1185: the old church is down, of the new one stand the feet of the walls and pillars, higher towards the altars, where one began. How far
 * it had come in just that year nobody knows.
 */
const churchSite: Builder = (kit, it, ground, detail) => {
  const [w, d] = it.size, X = w / 2, thick = 1.3, zE = -d + 5.6, N = 3.85, MID: P2 = [0, zE / 2], foot = under(ground, [-X, -d, X, 0]), T = detail === 2;
  const high = (_x: number, z: number) => Math.round((1.2 + 4.6 * Math.max(0, Math.min(1, (-z - 3) / 18))) / 0.45) * 0.45, wall = (a: P2, b: P2, top = high) => { kit.material = 'stone'; rampart(kit, a, b, thick, top, ground, MID, detail, { teeth: null, breast: 0, piece: 2.4, ends: true }); };
  kit.material = 'earth'; flat(kit, [-X + 1, zE + 0.5, X - 1, -0.5], 0.04); flat(kit, [-2.8, zE - 3.2, 2.8, zE + 0.5], 0.04);
  for (const s of [-1, 1]) {
    wall([s * X, 0], [s * X, zE]); wall([s * X, 0], [s * 1.9, 0], () => 1.35); wall([s * X, zE], [s * (N - 0.2), zE], () => 4.95);
    kit.material = 'stone'; bow(kit, s * 7, zE, 2.3, 0.9, foot, 4.05, [8, 5, 3][detail]);
    // the stepped sides of the west door, the first pillars: a square foot, an eight-sided base, the first drums
    if (!T) for (let i = 0; i < 3; i++) kit.box(s * (1.72 - i * 0.24), -0.55 - i * 0.3, -0.4, 1.7 - i * 0.2, 0.22, 0.24);
    for (const [k, up] of [0.9, 1.5, 3.1].entries()) { const z = -6.4 - k * 6.2; if (z < zE + 3) continue; kit.material = 'stone'; if (T) { kit.box(s * N, z, -0.4, up, 0.72, 0.72); continue; } kit.box(s * N, z, -0.4, 0.22, 0.95, 0.95); turned(kit, s * N, z, [[0.92, 0.2], [0.92, 0.45], [0.74, 0.62], [0.74, up], [0, up]], 8, Math.PI / 8); }
    if (T) continue;
    // a scaffold along the higher end of the side walls: poles, the bars from them into the wall, planks
    kit.material = 'timber'; const x = s * (X - thick - 1.5), us = [-13.6, -16.4, -19.2, -22];
    for (const z of us) { kit.box(x, z, -0.2, 6.9, 0.08, 0.08); for (const y of [2.1, 3.9]) kit.beam(v3(x - s * 0.2, y, z), v3(s * (X - thick + 0.05), y, z), 0.1, 0.1, UP, [true, true]); }
    for (const y of [2.2, 4]) { kit.beam(v3(x, y - 0.18, us[0] + 0.4), v3(x, y - 0.18, us[3] - 0.4), 0.1, 0.1, UP, [true, true]); kit.box(s * (X - thick - 0.72), (us[0] + us[3]) / 2, y - 0.04, y + 0.04, 0.6, 4.4); }
  }
  // the altar's chapel, stone ready for the wall
  kit.material = 'stone'; for (const s of [-1, 1]) kit.quad(v3(s * N, foot, zE), v3(s * N, foot, zE - 1.6), v3(s * N, 5.4, zE - 1.6), v3(s * N, 5.4, zE), v3(s, 0, 0));
  for (const s of [-1, 1]) { const i = s * (N - 1.1); kit.quad(v3(i, -0.3, zE), v3(i, -0.3, zE - 1.6), v3(i, 5.4, zE - 1.6), v3(i, 5.4, zE), v3(-s, 0, 0)); kit.quad(v3(i, 5.4, zE), v3(s * N, 5.4, zE), v3(s * N, 5.4, zE - 1.6), v3(i, 5.4, zE - 1.6), UP); kit.quad(v3(i, -0.3, zE), v3(s * N, -0.3, zE), v3(s * N, 5.4, zE), v3(i, 5.4, zE), v3(0, 0, 1)); }
  bow(kit, 0, zE - 1.6, N, 1.1, foot, 5.4, [10, 6, 4][detail]);
  if (!T) for (const [x, z, a, b, y] of [[-1.2, -9.4, 1.1, 0.6, 0.9], [1.9, -11.6, 0.8, 0.5, 0.5], [-7, -4.4, 0.9, 0.7, 0.55], [6.6, -8.6, 0.6, 1.2, 0.8]]) kit.box(x, z, -0.2, y, a, b);
};

export const HILL_KINDS: Record<string, Builder> = { bishopsHouse, bishopsYard, horseshoeGate, canonsCloister, churchSite };
