import { jet, ringJets } from '../flow.ts';
import { robed } from '../../../src/world3d/landmarks/coimbraParts.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { facade, footOf, ledge, paved, round, shaped, v3, type Detail, type Facade, type MeshKit } from './modernParts.ts';

/**
 * The garden at the top of the canons' farm (Jogo da Bola, Parque de Santa Cruz, Jardim da Sereia), laid out about 1723-50.
 *   KNOWN: the plan: J. Baptista Lopes's sheet 11 of 1934, 1:1000, laid on today's streets, good to 4 m. The gate: photographs of about 1890, 1905 and
 *   1901-40 (Marburg). The cascade: Paz dos Reis's plate of 1905, square on, by the men before it; good to a tenth. What the figures are: M. Nunes 2005.
 *   RESTORED: the long stair, by the plan and a view of about 1900 of one of its round places; the wall of the top spring, by a card of about 1900.
 *   GUESSED: where between its landings the long stair has its flights: they go by the land.
 */
const UP = v3(0, 1, 0), TURN = 273.5;
/** at, turn, size, floor for data/monuments.json */
export const SEREIA = {
  'sereia-gate': { at: [563.8, -45.6], turn: TURN, size: [19.5, 7, 12.5], floor: 66.5 },
  'sereia-cascade': { at: [656, -40], turn: TURN, size: [19, 9, 9.4], floor: 69.2 },
  'sereia-stair': { at: [697, 7], turn: 315, size: [12, 12, 2], floor: 78.3 },
  'sereia-lake': { at: [719.5, -21], turn: 180, size: [31, 31, 1], floor: 80 },
} as const;
/** the drawings' ground plan is given from the forum: into the frame of an entry */
const framed = ({ at, turn }: { at: readonly number[]; turn: number }) => { const a = turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a); return ([x, z]: readonly [number, number]): [number, number] => { const dx = x - at[0], dz = z - at[1]; return [oz * dx - ox * dz, ox * dx + oz * dz]; }; };

const oval = (f: Facade, u: number, y: number, ru: number, ry: number, d: number, m: number) => f.kit.fan(Array.from({ length: m }, (_, i) => f.at(u + Math.cos(i / m * Math.PI * 2) * ru, y + Math.sin(i / m * Math.PI * 2) * ry, d)), f.out);
/** a vase with a ball on it, as they stand on every post of the garden */
function vase(kit: MeshKit, x: number, z: number, y: number, h: number, detail: Detail) {
  if (detail === 2) return;
  turned(kit, x, z, detail ? [[h * 0.2, y], [h * 0.3, y + h * 0.5], [0, y + h]] : [[h * 0.16, y], [h * 0.13, y + h * 0.12], [h * 0.22, y + h * 0.42], [h * 0.34, y + h * 0.5], [h * 0.34, y + h * 0.56], [h * 0.12, y + h * 0.68], [h * 0.08, y + h * 0.74], [h * 0.13, y + h * 0.86], [0, y + h]], detail ? 4 : 8);
}
/** a square post with a pyramid on it */
function needle(kit: MeshKit, x: number, z: number, y: number, h: number, detail: Detail, turn = 0) {
  kit.material = 'stone';
  turned(kit, x, z, detail ? [[0.42, y - 1], [0.42, y + h * 0.3], [0, y + h]] : [[0.5, y - 1], [0.5, y + 0.2], [0.42, y + 0.25], [0.42, y + h * 0.28], [0.52, y + h * 0.31], [0.52, y + h * 0.35], [0.3, y + h * 0.37], [0.05, y + h * 0.96], [0, y + h]], 4, Math.PI / 4 + turn);
}

/** sereiaGate: three arches of rough tufa between two painted turrets; nothing in `look`. */
export const sereiaGate: Builder = (kit, _it, ground, detail, year) => {
  const near = detail === 0, T = detail === 2, foot = footOf(ground, [-9.7, -3.2, 9.7, 3.2]);
  for (const s of [-1, 1]) {
    const x = s * 6.6, h = 3;
    for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]] as const) {
      const f = facade(kit, x + nx * h, nz * h, nx, nz);
      kit.material = 'white'; f.panel(-h, h, foot, 6.6, 0);
      if (T) continue;
      kit.material = 'stoneOld'; f.panel(-h, h, foot, 0.7, 0.05); ledge(f, -h, h, 6.3, 6.6, 0.22, detail);
      // painted plaster: strips up the sides, a curled frame over the window
      kit.material = 'limeSand'; for (const u of [-2.55, -1.75, 1.75, 2.55]) f.panel(u - 0.22, u + 0.22, 0.75, 6.2, 0.03);
      if (near && nx !== -s) { kit.material = 'limeTan'; f.surround({ u: 0, half: 0.95, y0: 4.55, spring: 4.6, rise: 0.75 }, 0.16, 0.05, 6); f.panel(-0.3, 0.3, 4.2, 5, 0.05); f.panel(-0.95, 0.95, 0.85, 1.15, 0.05); }
      if (nz === 1 || nx === s) { kit.material = 'stone'; f.panel(-0.85, 0.85, 1.35, 3.85, 0.05); kit.material = 'glass'; f.panel(-0.67, 0.67, 1.53, 3.67, 0.08); if (near) { kit.material = 'iron'; for (let i = 0; i < 6; i++) f.panel(-0.56 + i * 0.224 - 0.015, -0.56 + i * 0.224 + 0.015, 1.53, 3.67, 0.12); for (let i = 1; i < 8; i++) f.panel(-0.67, 0.67, 1.53 + i * 0.267 - 0.015, 1.53 + i * 0.267 + 0.015, 0.12); } }
      if (nx === -s) { kit.material = 'door'; f.panel(-0.55, 0.55, 0, 2.4, 0.06); }
    }
    // a bent roof, a smaller one on it
    const r = Math.SQRT2;
    kit.material = 'tileOld'; turned(kit, x, 0, T ? [[3.4 * r, 6.6], [1.5 * r, 9], [0, 12]] : [[3.45 * r, 6.55], [2.7 * r, 7.15], [2.0 * r, 8.0], [1.6 * r, 8.9]], 4, Math.PI / 4);
    if (T) continue;
    kit.material = 'white'; turned(kit, x, 0, [[1.5 * r, 8.7], [1.5 * r, 9.2]], 4, Math.PI / 4);
    kit.material = 'tileOld'; turned(kit, x, 0, [[1.85 * r, 9.15], [1.2 * r, 9.7], [0.6 * r, 10.7], [0.15 * r, 11.8]], 4, Math.PI / 4);
    kit.material = 'stone'; turned(kit, x, 0, [[0.2, 11.7], [0.12, 11.9], [0.2, 12.1], [0, 12.4]], 6);
  }
  // the arches, 0.8 m thick, seen from both sides
  const spans = [{ u: -2.6, half: 0.62, spring: 2.9 }, { u: 0, half: 1.45, spring: 3.35 }, { u: 2.6, half: 0.62, spring: 2.9 }], m = [10, 6, 3][detail], W = 3.6, high = 4.3;
  for (const nz of [1, -1]) {
    const f = facade(kit, 0, nz * 0.4, 0, nz);
    kit.material = 'foot'; let from = -W;
    for (const o of spans) {
      f.panel(from, o.u - o.half, 0, high, 0); from = o.u + o.half;
      for (let i = 0; i < m; i++) { const [a, b] = [Math.PI * (1 - i / m), Math.PI * (1 - (i + 1) / m)], p = [o.u + Math.cos(a) * o.half, o.spring + Math.sin(a) * o.half], q = [o.u + Math.cos(b) * o.half, o.spring + Math.sin(b) * o.half], top = Math.max(high, o.spring + o.half + 0.05); kit.quad(f.at(p[0], p[1], 0), f.at(q[0], q[1], 0), f.at(q[0], top, 0), f.at(p[0], top, 0), f.out); }
    }
    f.panel(from, W, 0, high, 0);
    if (T) continue;
    kit.material = 'stone';
    for (const o of spans) f.surround({ u: o.u, half: o.half, y0: o.spring, spring: o.spring, rise: o.half }, 0.2, 0.08, m);
    for (const u of [-3.42, -1.72, 1.72, 3.42]) { f.block(u - 0.27, u + 0.27, 0, 0.45, 0, 0.12); f.block(u - 0.27, u + 0.27, 2.75, 2.98, 0, 0.12); if (near) { kit.material = 'limeGrey'; f.panel(u - 0.13, u + 0.13, 0.7, 2.5, 0.03); kit.material = 'stone'; } }
    if (near) { kit.material = 'limeGrey'; f.panel(-0.95, 0.95, 5.15, 5.7, 0.06); }
  }
  for (const o of spans) for (let i = 0; i < m; i++) { const [a, b] = [Math.PI * i / m, Math.PI * (i + 1) / m], at = (t: number, z: number) => v3(o.u + Math.cos(t) * o.half, o.spring + Math.sin(t) * o.half, z); kit.material = 'foot'; kit.quad(at(a, -0.4), at(b, -0.4), at(b, 0.4), at(a, 0.4), v3(-Math.cos((a + b) / 2), -Math.sin((a + b) / 2), 0)); }
  kit.material = 'foot'; for (const o of spans) for (const s of [-1, 1]) kit.quad(v3(o.u + s * o.half, 0, -0.4), v3(o.u + s * o.half, 0, 0.4), v3(o.u + s * o.half, o.spring, 0.4), v3(o.u + s * o.half, o.spring, -0.4), v3(-s, 0, 0));
  const c = facade(kit, 0, 0, 0, 1);
  kit.material = 'limeGrey'; shaped(c, 0, [[1.95, 4.75], [1.75, 5], [1.75, 5.5], ...round(1.75, 5.5, 0.5, near ? 6 : 3)], -0.42, 0.42, true);
  kit.material = 'stone'; for (const s of [-1, 1]) c.block(s * 2.65 - 0.98, s * 2.65 + 0.98, high, high + 0.25, -0.55, 0.55);
  if (!T) for (const s of [-1, 0, 1]) {
    // Charity, Faith, Hope
    const x = s * 2.65, y = s ? high + 0.25 : 5.95; kit.material = 'stone'; kit.box(x, 0, y, y + 0.5, 0.36, 0.36); robed(kit, x, 0, y + 0.5, s ? 1.75 : 2, detail);
  }
  // broad steps up to it, and the floor under it
  kit.material = 'stone'; const f = facade(kit, 0, 0, 0, 1), low = ground(0, 5), n = T ? 1 : year < 1885 && low < -1.2 ? 12 : Math.max(1, Math.round(-low / 0.16)); // (thirteen of them until the square before it was filled up)
  f.block(-3.6, 3.6, foot, 0.03, -3, 1.4); if (!T) for (let i = 0; i < n; i++) f.block(-3.6, 3.6, foot, low * (i + 1) / (n + 1), 0, 1.4 + 0.36 * (i + 1));
};

/** sereiaCascade: the ball court between its low walls and benches, the platform, the cascade and the first flights beside it. */
export const sereiaCascade: Builder = (kit, _it, ground, detail) => {
  const near = detail === 0, T = detail === 2, f = facade(kit, 0, 0, 0, 1), arc = near ? 24 : 10;
  // the platform and the steps up to it, the whole breadth
  const low = Math.min(ground(-6, 17), ground(0, 17), ground(6, 17)), n = T ? 2 : Math.max(2, Math.round(-low / 0.16));
  kit.material = 'paving'; f.block(-9.4, 9.4, low - 1.5, 0, -1, 14);
  kit.material = 'stone'; for (let i = 1; i < n; i++) f.block(-9.4, 9.4, low - 1.5, low * i / n, 0, 14 + 0.36 * i);
  // the court: a sunken-looking middle walk between low walls, a walk on either side, benches with tiles along the trees
  const END = 80, step = T ? 40 : detail ? 12 : 6;
  paved(kit, [-10.5, 18.5, 10.5, END + 8], ground, 'pathSand', detail, { over: 0.08, step: near ? 4 : undefined });
  if (!T) for (const s of [-1, 1]) {
    for (let z = 19; z < END - 0.1; z += step) {
      const a = z, b = Math.min(END, z + step), wall = (u: number, half: number, up: number, matter: string) => { kit.material = matter; const y = (v: number) => ground(s * u, v), q = (k: number, v: number, h: number) => v3(s * u + k * half, y(v) + h, v); for (const k of [-1, 1]) kit.quad(q(k, a, -0.6), q(k, b, -0.6), q(k, b, up), q(k, a, up), v3(k, 0, 0)); kit.quad(q(-1, a, up), q(1, a, up), q(1, b, up), q(-1, b, up), UP); };
      wall(2.75, 0.2, 0.55, 'stone'); wall(10.3, 0.35, 0.5, 'stone'); wall(10.8, 0.16, 1.25, 'white');
      if (near) { kit.material = 'azulejo'; const x = s * 10.63; kit.quad(v3(x, ground(x, a) + 0.55, a), v3(x, ground(x, b) + 0.55, b), v3(x, ground(x, b) + 1.15, b), v3(x, ground(x, a) + 1.15, a), v3(-s, 0, 0)); }
    }
    for (const [u, v] of [[2.75, END + 0.3], [2.75, 18.6], [9.2, 14.6]] as const) { const y = v < 16 ? 0 : ground(s * u, v); kit.material = 'stone'; kit.box(s * u, v, y - 1, y + 1.15, 0.36, 0.36); kit.box(s * u, v, y + 1.15, y + 1.27, 0.44, 0.44); vase(kit, s * u, v, y + 1.27, 1.15, detail); }
  }
  // the rocks, eight ledges of them with their ferns, narrower to the top
  const L = T ? 3 : 8;
  for (let i = 0; i < L; i++) { const t = i / L, y0 = 5.1 * t, y1 = 5.1 * (i + 1) / L, w = 1.95 - 1.1 * t, z = 1.25 - 1.5 * t; kit.material = 'rough'; f.block(-w, w, i ? y0 - 0.2 : -1, y1 - 0.14, -2.2, z - 0.1); kit.material = 'hedge'; f.block(-w - 0.05, w + 0.05, y1 - 0.36, y1 + 0.06, -2.2, z + 0.05);
    if (near) {
      // Each ledge takes the next fall. Only the foot splashes into open water.
      for (const u of [-0.079, 0, 0.079]) {
        jet(kit, f.at(u, y1 + 0.063, z + 0.05), f.at(u, i ? y0 + 0.063 : 0.215, i ? z + 0.05 + 1.5 / L : 1.84), i ? 0 : 0.5, 0, 0.083);
      }
    }
  }
  // the frame that climbs beside them, curled at its foot and its head
  kit.material = 'limeOld';
  for (const s of [-1, 1]) {
    const inner = (y: number) => 1.98 - 1.1 * Math.min(1, y / 5.1), m = T ? 2 : 6;
    for (let i = 0; i < m; i++) { const [y0, y1] = [5.4 * i / m, 5.4 * (i + 1) / m], [a0, a1] = [inner(y0), inner(y1)], z0 = 1.35 - 1.5 * y0 / 5.1, z1 = 1.35 - 1.5 * y1 / 5.1, q = (u: number, y: number, z: number) => f.at(s * u, y, z); kit.quad(q(a0, y0, z0), q(a0 + 0.36, y0, z0), q(a1 + 0.36, y1, z1), q(a1, y1, z1), f.out); kit.quad(q(a0 + 0.36, y0, z0), q(a0 + 0.36, y0, -2.2), q(a1 + 0.36, y1, -2.2), q(a1 + 0.36, y1, z1), v3(s, 0.1, 0)); kit.quad(q(a0, y0, z0), q(a0, y0, -1), q(a1, y1, -1), q(a1, y1, z1), v3(-s, 0, 0)); }
    if (T) continue;
    // volute, post with a vase; the shell with its jet
    const roll = (u: number, y: number, r: number, z0: number, z1: number) => { const k = near ? 12 : 6, p = (i: number, z: number) => f.at(s * u + Math.cos(i / k * Math.PI * 2) * r, y + Math.sin(i / k * Math.PI * 2) * r, z); for (let i = 0; i < k; i++) kit.quad(p(i, z0), p(i + 1, z0), p(i + 1, z1), p(i, z1), v3(Math.cos((i + 0.5) / k * Math.PI * 2), Math.sin((i + 0.5) / k * Math.PI * 2), 0)); kit.fan(Array.from({ length: k }, (_, i) => p(i, z1)), f.out); };
    kit.material = 'limeOld'; roll(2.45, 0.95, 0.5, -0.4, 1.35); roll(1.38, 5.35, 0.26, -0.8, 0.05);
    kit.material = 'stone'; const p = f.at(s * 1.42, 0, -0.4); kit.box(p.x, p.z, 5.4, 5.75, 0.2, 0.2); vase(kit, p.x, p.z, 5.75, 0.95, detail);
    const b = f.at(s * 2.5, 0, 0.75); turned(kit, b.x, b.z, [[0.3, 1.4], [0.18, 1.75], [0.22, 2.3], [0.5, 2.85], [0.56, 3], [0, 2.95]], near ? 10 : 6);
    if (near) {
      kit.material = 'water'; turned(kit, b.x, b.z, [[0.45, 2.994], [0, 2.994]], 10);
      ringJets(kit, b.x, b.z, 3, [0.012, 3], [0.23, 2.994], 0.17, 8.44, 0.025);
    }
  }
  // the open oval with Our Lady of the Conception, vases and a needle over it
  kit.material = 'limeOld'; shaped(f, 0, [[1.35, 5.05], [1.3, 5.3], [0.98, 5.75], [0.84, 6.3], [0.84, 7.15], [1.08, 7.22], [1.08, 7.35], [0.7, 7.45], [0.35, 7.75], [0.2, 7.8]], -0.9, -0.35, true);
  if (!T) {
    kit.material = 'stone'; oval(f, 0, 6.3, 0.62, 1, -0.32, arc); kit.material = 'azulejo'; oval(f, 0, 6.3, 0.46, 0.83, -0.29, arc);
    kit.material = 'limeFaint'; const p = f.at(0, 0, -0.16); robed(kit, p.x, p.z, 5.62, 1.35, detail);
    kit.material = 'stone'; for (const s of [-1, 1]) { const q = f.at(s * 0.72, 0, -0.62); vase(kit, q.x, q.z, 7.4, 0.8, detail); }
    const q = f.at(0, 0, -0.62); turned(kit, q.x, q.z, [[0.24, 7.7], [0.24, 7.95], [0.32, 8], [0.32, 8.08], [0.17, 8.12], [0.04, 9.05], [0.09, 9.15], [0, 9.3]], 4, Math.PI / 4);
  }
  // the pool at its foot, in a curved kerb
  const pool = (r: number, y: number, matter: string) => { kit.material = matter; const k = near ? 14 : 6; kit.fan([...Array.from({ length: k + 1 }, (_, i) => f.at(Math.cos(Math.PI * i / k) * 3.1 * r, y, 0.9 + Math.sin(Math.PI * i / k) * 1.7 * r))], UP); };
  pool(1.08, 0.2, 'stone'); pool(0.98, 0.215, 'water');
  if (!T) { const k = near ? 14 : 6; kit.material = 'stone'; for (let i = 0; i < k; i++) { const p = (j: number) => f.at(Math.cos(Math.PI * j / k) * 3.35, 0, 0.9 + Math.sin(Math.PI * j / k) * 1.84), [a, b] = [p(i), p(i + 1)]; kit.quad(a, b, b.clone().setY(0.2), a.clone().setY(0.2), v3((a.x + b.x) / 2, 0, (a.z + b.z) / 2 - 0.9)); } }
  for (const s of [-1, 1]) {
    // the picture of tiles in its frame, Hagar on one side, Elisha on the other, two Evangelists by each
    const u = s * 5, zf = -1.3, g = facade(kit, 0, zf, 0, 1);
    kit.material = 'stoneOld'; shaped(g, u, [[1.35, 0.5], [1.5, 1.6], [1.1, 2.1], [1.3, 3], [1.3, 4], [0.95, 4.8], [0.45, 5.5], [0.25, 6.1], [0.1, 6.5]], -0.55, 0, true);
    kit.material = 'limeOld'; oval(g, u, 3.55, 1.12, 1.52, 0.05, arc); kit.material = 'azulejo'; oval(g, u, 3.55, 0.93, 1.32, 0.09, arc);
    if (T) continue;
    for (const k of [-1, 1]) { kit.material = 'stoneOld'; g.block(u + k * 1.6 - 0.35, u + k * 1.6 + 0.35, 2.75, 3, -0.4, 0.3); kit.material = 'stone'; const p = g.at(u + k * 1.6, 0, 0); robed(kit, p.x, p.z, 3, 1.35, detail); }
    // the green bank under it, a low wall with posts
    kit.material = 'hedge'; kit.quad(f.at(s * 2.9, 1.05, -0.3), f.at(s * 6.6, 1.05, -0.3), f.at(s * 6.6, 1.9, -1.8), f.at(s * 2.9, 1.9, -1.8), v3(0, 1, 0.5));
    kit.material = 'limeSand'; f.block(s * 4.75 - 1.85, s * 4.75 + 1.85, -1, 1, -0.4, 0);
    for (const v of [3.9, 5.15]) { kit.material = 'stone'; f.block(s * v - 0.24, s * v + 0.24, -1, 1.1, -0.45, 0.06); const p = f.at(s * v, 0, -0.2); vase(kit, p.x, p.z, 1.1, 0.75, detail); }
    // the flight beside it, up to where the land is
    const top = Math.max(0.6, ground(s * 8, -5.5)) + 0.04, m = near ? Math.max(3, Math.round(top / 0.16)) : 4, run = 4.6;
    kit.material = 'stone'; for (let i = 0; i < m; i++) f.block(s * 8 - 1.35, s * 8 + 1.35, -0.5, top * (i + 1) / m, -6.4, -0.3 - run * i / m);
    for (const e of [6.5, 9.5]) { kit.material = 'limeOld'; const q = (k: number, y: number, z: number) => v3(s * e + k * 0.15, y, z); for (const k of [-1, 1]) kit.quad(q(k, -1, 0), q(k, -1, -6.4), q(k, top + 0.75, -run), q(k, 0.75, 0), v3(k, 0, 0)); kit.quad(q(-1, 0.75, 0), q(1, 0.75, 0), q(1, top + 0.75, -run), q(-1, top + 0.75, -run), v3(0, 1, 0.3)); kit.quad(q(-1, -1, 0), q(1, -1, 0), q(1, 0.75, 0), q(-1, 0.75, 0), v3(0, 0, 1)); }
  }
};

/** Where the long stair goes, from the forum: the head of the right-hand flight, two round places, the spring at the top. */
const WAY: readonly (readonly [number, number])[] = [[661.6, -31.8], [673, -14], [697, 7], [724, 34]];
/** sereiaStair: the canons' stair: level stretches with short flights between, round places with a jet, the wall of the triton at the top. */
export const sereiaStair: Builder = (kit, it, ground, detail) => {
  const near = detail === 0, T = detail === 2, to = framed({ at: it.at, turn: it.turn }), way = WAY.map(to), R = [0, 5, 6, 5.5], half = 2.5;
  const over = (x: number, z: number, r: number) => { let y = -1e9; for (let i = 0; i < 8; i++) y = Math.max(y, ground(x + Math.cos(i * Math.PI / 4) * r, z + Math.sin(i * Math.PI / 4) * r)); return Math.max(y, ground(x, z)) + 0.05; };
  const level = way.map(([x, z], i) => i ? over(x, z, R[i] * 0.95) : ground(x, z) + 0.05);
  for (let i = 0; i + 1 < way.length; i++) {
    const [a, b] = [way[i], way[i + 1]], all = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / all, uz = (b[1] - a[1]) / all, s0 = R[i] * 0.93, s1 = all - R[i + 1] * 0.93, len = s1 - s0, stretches = Math.max(1, Math.round(len / 6.5)), one = len / stretches;
    const f = facade(kit, a[0], a[1], -uz, ux), at = (s: number, d: number) => ground(a[0] + ux * s - uz * d, a[1] + uz * s + ux * d), dir = f.at(1, 0, 0).sub(f.at(0, 0, 0)), sign = Math.sign(dir.x * ux + dir.z * uz) || 1;
    let y = level[i];
    for (let k = 0; k < stretches; k++) {
      const p = s0 + k * one, q = p + one, land = Math.max(...[-half, 0, half].map((d) => Math.max(at(q, d), at((p + q) / 2, d)))) + 0.05, top = Math.min(level[i + 1], Math.max(y, k === stretches - 1 ? level[i + 1] : land)), up = top - y, m = T ? 1 : Math.max(1, Math.round(up / 0.16)), box = (u0: number, u1: number, y0: number, y1: number, d0: number, d1: number) => f.block(Math.min(sign * u0, sign * u1), Math.max(sign * u0, sign * u1), y0, y1, d0, d1), bottom = Math.min(at(p, -half), at(p, half), at(p, 0)) - 0.8;
      kit.material = 'stone'; for (let j = 1; j < m && up > 0.05; j++) box(p + 0.36 * (j - 1), p + 0.36 * j, bottom, y + up * j / m, -half, half);
      const go = 0.36 * (m - 1); kit.material = 'paving'; box(p + go, q + 0.02, bottom, top, -half, half);
      if (!T) for (const d of [-1, 1]) { const out = d * (half + 0.2), [d0, d1] = [out - 0.2, out + 0.2]; kit.material = 'limeSand'; box(p, q, bottom, top + 0.5, d0, d1); if (near && k % 2) { kit.material = 'azulejo'; const e = d * (half - 0.01), c = (s: number, h: number) => f.at(sign * s, h, e); kit.quad(c(p + go + 0.3, top + 0.08), c(q - 0.3, top + 0.08), c(q - 0.3, top + 0.42), c(p + go + 0.3, top + 0.42), f.out.clone().multiplyScalar(-d)); } if (k % 2 === 0) { const w = f.at(sign * p, 0, out); needle(kit, w.x, w.z, top + 0.45, 1.9, detail); } }
      y = top;
    }
  }
  // the places
  for (let i = 1; i < way.length; i++) {
    const [x, z] = way[i], y = level[i], r = R[i], n = near ? 20 : 8, last = i === way.length - 1, low = Math.min(...Array.from({ length: 8 }, (_, k) => ground(x + Math.cos(k * Math.PI / 4) * r, z + Math.sin(k * Math.PI / 4) * r))) - 0.8;
    kit.material = 'paving'; turned(kit, x, z, [[r, low], [r, y], [0, y + 0.01]], n);
    // the jet in its lobed basin
    kit.material = 'stone'; turned(kit, x, z, [[1.35, y], [1.35, y + 0.2], [1.1, y + 0.2], [1.1, y + 0.1]], near ? 12 : 6); kit.material = 'water'; turned(kit, x, z, [[1.12, y + 0.12], [0, y + 0.13]], 8);
    if (T) continue;
    kit.material = 'stone'; turned(kit, x, z, [[0.22, y + 0.1], [0.14, y + 0.45], [0, y + 0.5]], 6);
    if (near) ringJets(kit, x, z, 4, [0.018, y + 0.495], [0.48, y + 0.126], 0.32, 4.95, 0.024);
    // round it a bench with a back of tiles, open where the stair comes in and goes on
    const ways = [way[i - 1], ...(last ? [] : [way[i + 1]])].map(([a, b]) => Math.atan2(b - z, a - x)), gap = Math.asin((half + 0.5) / r);
    for (let k = 0; k < n; k++) {
      const a0 = k / n * Math.PI * 2, a1 = (k + 1) / n * Math.PI * 2, mid = (a0 + a1) / 2; if (ways.some((w) => Math.abs(Math.atan2(Math.sin(mid - w), Math.cos(mid - w))) < gap + 0.02)) continue;
      const p = (a: number, q: number, h: number) => v3(x + Math.cos(a) * q, y + h, z + Math.sin(a) * q), inn = v3(-Math.cos(mid), 0, -Math.sin(mid));
      kit.material = 'stone'; kit.quad(p(a0, r - 0.65, 0), p(a1, r - 0.65, 0), p(a1, r - 0.65, 0.45), p(a0, r - 0.65, 0.45), inn); kit.quad(p(a0, r - 0.65, 0.45), p(a1, r - 0.65, 0.45), p(a1, r - 0.25, 0.45), p(a0, r - 0.25, 0.45), UP);
      kit.material = 'azulejo'; kit.quad(p(a0, r - 0.25, 0.45), p(a1, r - 0.25, 0.45), p(a1, r - 0.25, 1.1), p(a0, r - 0.25, 1.1), inn);
      kit.material = 'stone'; kit.quad(p(a0, r - 0.27, 1.1), p(a1, r - 0.27, 1.1), p(a1, r + 0.02, 1.1), p(a0, r + 0.02, 1.1), UP); kit.quad(p(a0, r, 0), p(a1, r, 0), p(a1, r, 1.1), p(a0, r, 1.1), inn.clone().negate());
    }
    for (const w of ways) for (const s of [-1, 1]) { const a = w + s * (gap + 0.03); needle(kit, x + Math.cos(a) * r, z + Math.sin(a) * r, y + 0.4, 3, detail, -a); }
    if (!last) continue;
    // Fonte da Nogueira: a wall of rough stone and shells, the niche, the triton with his dolphin under it
    const b = way[i - 1], l = Math.hypot(x - b[0], z - b[1]), nx = (b[0] - x) / l, nz = (b[1] - z) / l, g = facade(kit, x - nx * (r - 0.9), z - nz * (r - 0.9), nx, nz);
    kit.material = 'foot'; g.block(-4.2, 4.2, low, y + 2.3, -0.9, 0); kit.material = 'stone'; g.block(-4.3, 4.3, y + 2.3, y + 2.5, -1, 0.1);
    for (const s of [-1, 1]) { const p = g.at(s * 4.2, 0, 0.1); needle(kit, p.x, p.z, y + 0.4, 4.3, detail, -Math.atan2(nz, nx)); const q = g.at(s * 2.6, 0, -0.45); kit.material = 'stone'; vase(kit, q.x, q.z, y + 2.9, 1.7, detail); }
    kit.material = 'limeOld'; shaped(g, 0, [[3, y + 2.5], [2.9, y + 2.9], [1.8, y + 3], [1.15, y + 3.5], [0.95, y + 4.2], [0.95, y + 5], [1.2, y + 5.08], [1.2, y + 5.25], ...round(1.05, y + 5.25, 0.5, 4)], -0.8, 0.02, true); kit.material = 'stone'; shaped(g, 0, [[0.45, y + 5.7], [0.2, y + 6.3], [0.3, y + 6.4], [0.05, y + 7]], -0.6, -0.2, true);
    kit.material = 'dark'; g.fill({ u: 0, half: 0.42, y0: y + 3.2, spring: y + 4.35, rise: 0.42 }, 0.05, 6); kit.material = 'stone'; { const p = g.at(0, 0, 0.12); robed(kit, p.x, p.z, y + 3.2, 1.35, detail); const q = g.at(0, 0, 0.35); turned(kit, q.x, q.z, [[1.5, y], [1.5, y + 0.55], [1.25, y + 0.55], [1.25, y + 0.4]], near ? 12 : 6); }
    kit.material = 'rough'; { const p = g.at(0, 0, 0.1); turned(kit, p.x, p.z, [[1.05, y + 0.5], [0.9, y + 1.2], [0.6, y + 1.8], [0.2, y + 2.2]], 7); } kit.material = 'stoneDark'; for (const u of [-0.45, 0, 0.45]) { const p = g.at(u, 0, 0.95); robed(kit, p.x, p.z, y + 0.55, u ? 0.75 : 1.15, detail); }
    if (near) {
      const q = g.at(0, 0, 0.35);
      kit.material = 'water'; turned(kit, q.x, q.z, [[1.24, y + 0.47], [0, y + 0.47]], 12);
      jet(kit, g.at(0, y + 1.43, 1.08), g.at(0, y + 0.47, 1.365), 0.16);
    }
  }
};

/** sereiaLake: the round lake that fed the jets by its fall, its island; nothing in `look`. */
export const sereiaLake: Builder = (kit, _it, ground, detail) => {
  const n = [40, 20, 10][detail], z = -15.5, R = 15; let y = -1e9, low = 1e9;
  for (let i = 0; i < 16; i++) for (const r of [0, 5, 10, R]) { const g = ground(Math.cos(i * Math.PI / 8) * r, z + Math.sin(i * Math.PI / 8) * r); y = Math.max(y, g); low = Math.min(low, g); }
  const top = Math.min(y, 0.6) + 0.12;
  kit.material = 'water'; turned(kit, 0, z, [[R - 0.3, top], [0, top + 0.01]], n);
  kit.material = 'stone'; turned(kit, 0, z, [[R + 0.15, low - 0.8], [R + 0.15, top + 0.32], [R + 0.2, top + 0.34], [R + 0.2, top + 0.44], [R - 0.35, top + 0.44], [R - 0.35, top - 0.2]], n);
  turned(kit, 0, z, [[3.5, top - 0.3], [3.5, top + 0.4], [3.1, top + 0.4], [3.1, top + 0.3]], detail ? 10 : 24); kit.material = 'lawn'; turned(kit, 0, z, [[3.15, top + 0.32], [0, top + 0.42]], 12);
};
export const SEREIA_KINDS: Record<string, Builder> = { sereiaGate, sereiaCascade, sereiaStair, sereiaLake };
