import { UP, boxFaces, domeProfile, facade, latin, rect, swept, turned, v3, type Facade } from './medievalKit.ts';
import { apse, belfry, bellGable, cloister, corbels, flat, flight, hole, hood, leanTo, orders, pierced, props, pyramid, rose, string, tiled, towerBox, twin, under, wing, type Box, type Hole, type P2 } from './medievalParts.ts';
import type { Ground } from '../city.ts';
import type { Builder, Detail, MeshKit } from '../build.ts';
import { santaJusta } from './santaJusta.ts';
import { saoJoaoAlmedina } from './saoJoaoAlmedina.ts';
import { saoSalvadorDoor } from './saoSalvadorChapels.ts';
import { saoSalvadorChurch } from './saoSalvadorChurch.ts';

// The parish churches and small monasteries of the Middle Ages, by one rule from their size and dress.
// After what is known of those of Coimbra: S. Cristóvão (pulled down about 1860; plan and front in an old lithograph, MNMC inv. AG97:
// three aisles of four bays, three apses, a stepped door in a forepart with a corbelled ledge, a window over it), S. Tiago and
// S. Salvador (which stand), the town view of 1598 (gabled fronts with a round light, a tall tower with a pointed roof).

export type Dress = 'romanesque' | 'gothic' | 'baroque';
export type Church = {
  /** the middle of its front, and which way z of the front lies */
  x: number; z: number; w: number; d: number; h: number;
  dress: Dress; apses: number; aisles: boolean;
  /** left, right: a square tower over that side of the front; twin: two small ones; gable: bells in a slab on the front; none */
  tower: string;
  wall: string;
  /** sides another building stands against: l, r */
  shut?: string;
  /** false: something else stands before its west wall */
  front?: boolean;
  /** half the middle aisle, m, where it has been measured */
  nave?: number;
  /** the chancel and the chapels end in a straight wall, as before the Romanesque */
  square?: boolean;
  /** how far a straight-ended chancel stands out, m, where it has been measured */
  chancel?: number;
  /** what the front and the bell towers are of, where that is not the walls' plaster (baroque) */
  face?: string;
};

export function drawChurch(kit: MeshKit, c: Church, ground: Ground, detail: Detail) {
  if (c.dress === 'baroque') baroque(kit, c, ground, detail); else old(kit, c, ground, detail);
}

/** Romanesque and Gothic: a nave, two lower aisles or none, apses, a stepped door under a round light. */
function old(kit: MeshKit, c: Church, ground: Ground, detail: Detail) {
  const { x, z, w, d, h, aisles, apses, shut = '', wall } = c, gothic = c.dress === 'gothic', trim = wall === 'stone' ? 'stoneOld' : 'stone';
  const N = aisles ? c.nave ?? w * 0.27 : w / 2, W = w / 2, r = Math.min(aisles ? N * 0.88 : w * 0.33, 5), p = c.chancel ?? r + 1.4, z0 = z - d + p, front = z - 0.9;
  const foot = under(ground, [x - W, z - d, x + W, z]), pitch = gothic ? 0.72 : 0.52, eaves = h - N * pitch, side = aisles ? eaves - Math.min(2, h * 0.14) : eaves, low = aisles ? side - (W - N) * 0.42 : eaves;
  const len = front - z0, bays = Math.max(2, Math.round(len / 4.6)), bw = len / bays;
  // the long sides
  for (const s of [-1, 1]) {
    const f = facade(kit, x + s * W, (front + z0) / 2, s, 0), half = len / 2, us = Array.from({ length: bays }, (_, i) => -half + (i + 0.5) * bw), open = !shut.includes(s < 0 ? 'l' : 'r');
    const y0 = Math.max(1.6, low * 0.38), y1 = Math.min(low - 0.9, y0 + (gothic ? low * 0.4 : 1.9)), gate = s < 0 ? bays - 2 : 1, dug = (u: number, up = y0 - 0.4) => { const q = f.at(u, 0, 0.6); return ground(q.x, q.z) > up; };
    // (no door where the hill or a street stands over its sill)
    const door = open && detail === 0 && bays > 2 && !dug(us[gate], 0.5);
    kit.material = wall;
    pierced(f, -half, half, foot, low, open ? [door ? [hole(us[gate], 1.5, 0.1, 2.9, gothic ? 1 : 0.75)] : [], us.filter((u, i) => !(door && i === gate && y0 < 3.4) && !dug(u)).map((u) => hole(u, gothic ? 1 : 0.5, y0, y1, gothic ? 0.85 : 0.25))] : [], detail, { trim, w: 0.16 });
    if (door) { const q = us[gate]; kit.material = 'door'; f.fill(hole(q, 1.4, 0.1, 2.85, gothic ? 0.95 : 0.7), -0.4, 6); flight(f, q, 0.95, 0.1, ground, detail, { landing: 0.5 }); }
    if (open) { kit.material = wall; props(f, Array.from({ length: bays + 1 }, (_, i) => Math.max(-half + 0.45, Math.min(half - 0.45, -half + i * bw))), 0.8, gothic ? 0.8 : 0.45, foot, low - (gothic ? 0.6 : 0.9), detail); corbels(f, -half, half, low - (gothic ? 0.5 : 0.42), detail, { m: trim, d: 0.26 }); }
    if (!aisles) continue;
    const g = facade(kit, x + s * N, (front + z0) / 2, s, 0); kit.material = wall;
    pierced(g, -half, half, side - 0.6, eaves, [us.map((u) => hole(u, 0.7, side + 0.35, eaves - 0.45))], detail, { depth: 0.3 });
    leanTo(kit, s < 0 ? [x - W, z0, x - N, front] : [x + N, z0, x + W, front], s < 0 ? 'l' : 'r', low, side, detail, { ends: true, wall });
  }
  tiled(kit, [x - N, z0, x + N, front], eaves, h, 'z', detail, { wall, over: aisles ? 0.35 : 0.4 });
  // the back wall and the apses on it
  const b = facade(kit, x, z0, 0, -1); kit.material = wall; b.panel(-W, W, foot, low, 0); if (aisles) b.panel(-N, N, low, eaves, 0);
  const look = { straight: 1.4, sides: gothic ? 5 : 8, shafts: !gothic, corbel: true, pointed: gothic };
  if (c.square) {
    const eastward = (a: number, b: number, deep: number, top: number, ridge: number) => wing(kit, [a, z0 - deep, b, z0 + 0.1], top, ridge, ground, detail, { wall, long: 'z', ends: ['gable', 'open'], faces: 'rbl', windows: 'b', rows: [[top * 0.45, top * 0.45 + 1.6, 0.4]], bay: 9, foot, back: 'dark' });
    eastward(x - r, x + r, p, eaves - 0.9, Math.min(h - 0.5, eaves - 0.9 + r * pitch));
    if (apses >= 3 && aisles) for (const s of [-1, 1]) eastward(s < 0 ? x - W : x + r, s < 0 ? x - r : x + W, p * 0.55, low - 0.7, low - 0.7 + (W - r) * pitch / 2);
  } else {
    kit.material = wall;
    apse(kit, x, z0, r, foot, eaves - 0.9, detail, { ...look, peak: Math.min(h - 0.5, eaves - 0.9 + r * 0.62), rows: [{ y0: 2.4, top: gothic ? eaves - 1.8 : Math.min(eaves - 1.7, 5), w: gothic ? 1 : 0.7 }], every: gothic ? 1 : 2 });
    if (apses >= 3 && aisles) for (const s of [-1, 1]) { const q = (W - N) * 0.42; kit.material = wall; apse(kit, x + s * (W + N) / 2, z0, q, foot, low - 0.7, detail, { ...look, straight: 0.8, peak: low - 0.7 + q * 0.6, rows: [{ y0: 2.2, top: 3.7, w: 0.5 }], sides: gothic ? 5 : 6, every: gothic ? 2 : 3 }); }
  }
  if (c.front === false) { const f = facade(kit, x, front, 0, 1); kit.material = wall; f.panel(-W, W, foot, low, 0); if (N < W) f.panel(-N, N, low, eaves, 0); return; }
  facadeOld(kit, c, { N, W, front, foot, low, side, eaves, h, gothic, trim }, ground, detail);
}
type Lines = { N: number; W: number; front: number; foot: number; low: number; side: number; eaves: number; h: number; gothic: boolean; trim: string };
function facadeOld(kit: MeshKit, c: Church, l: Lines, ground: Ground, detail: Detail) {
  const { N, W, front, foot, low, side, eaves, h, gothic, trim } = l, { x, z, w, wall } = c, f = facade(kit, x, front, 0, 1), P = Math.min(N - 0.15, Math.max(2.1, w * 0.19)), top = Math.min(low - 0.3, P * 2 + 1.6);
  const door: Hole = { u: 0, half: P * 0.72, y0: 0, spring: 0, rise: gothic ? P * 0.95 : P * 0.72 }; door.spring = Math.max(1.9, top - 0.55 - door.rise);
  kit.material = wall;
  // (left out behind the forepart: the door goes deeper than that)
  f.panel(-W, -P, foot, low, 0); f.panel(P, W, foot, low, 0); f.panel(-P, P, top, low, 0); if (N < W) f.panel(-N, N, low, eaves, 0);
  // the forepart with the door
  const g = facade(kit, x, z, 0, 1), deep = z - front;
  if (detail === 0) g.wall(-P, P, foot, top, [door], gothic ? 10 : 10); else g.panel(-P, P, foot, top, 0);
  for (const s of [-1, 1]) { kit.material = wall; facade(kit, x + s * P, (z + front) / 2, s, 0).panel(-deep / 2, deep / 2, foot, top, 0); }
  orders(g, door, 3, 0.5, door.half * 0.21, detail, { shaft: 'stone', ring: trim });
  hood(g, door, 0.2, 0.12, detail, trim);
  corbels(g, -P, P, top - 0.02, detail, { m: trim, h: 0.4, d: 0.3, shelf: 0.22 });
  kit.material = 'tile'; const e = 0.3; kit.quad(v3(x - P - e, top + 0.2, z + e), v3(x + P + e, top + 0.2, z + e), v3(x + P + e, top + 0.7, front), v3(x - P - e, top + 0.7, front), UP);
  flight(g, 0, door.half + 0.5, 0, ground, detail, { landing: 0.7 });
  const y = (top + 0.8 + eaves + (h - eaves) * 0.35) / 2, R = Math.min(1.5, N * 0.3, (eaves + (h - eaves) * 0.5 - top - 0.8) / 2);
  if (R > 0.35) { if (gothic || w > 13) rose(f, 0, y + 0.1, R, detail); else twin(f, 0, Math.min(1.7, R * 2), y - R, y + R, detail); }
  if (l.N < l.W && detail < 2) { kit.material = 'dark'; for (const s of [-1, 1]) f.fill(hole(s * (N + W) / 2, 0.45, low * 0.5, low * 0.5 + 1.5, gothic ? 0.4 : 0.22), 0.05, 5); }
  kit.material = wall; props(f, [-W + 0.5, W - 0.5, ...(N < W ? [-N, N] : [])].filter((u) => Math.abs(u) > P + 0.3), 0.9, 0.5, foot, low - 0.7, detail);
  if (c.tower === 'left' || c.tower === 'right') {
    const s = c.tower === 'left' ? -1 : 1, t = Math.min(5, Math.max(3.2, w * 0.26)), a = x + s * W - (s > 0 ? t : 0), b: Box = [a - (s < 0 ? 0.3 : 0), front - t, a + t + (s > 0 ? 0.3 : 0), front + 0.3], up = h + t * 0.35;
    kit.material = wall; towerBox(kit, b, foot, up, detail, { teeth: null, open: [[hole(0, 0.4, 4, 5.4)]] }); string(facade(kit, (b[0] + b[2]) / 2, b[3], 0, 1), -t / 2, t / 2, up - 0.1, detail);
    kit.material = wall; const y1 = belfry(kit, b, up, up + t * 0.85, detail, { w: t * 0.3, wall, trim, pointed: gothic });
    kit.material = 'tile'; pyramid(kit, b, y1, y1 + t * 0.95, 0.3, detail);
  } else if (c.tower === 'gable') { kit.material = wall; const wide = Math.min(2.6, N * 0.8); bellGable(facade(kit, x, front + 0.02, 0, 1), -Math.max(wide / 2, N - wide / 2 - 0.1), wide, eaves + 0.15, 2.6, detail, wide > 2.2 ? 2 : 1); }
  kit.material = trim; if (detail < 2) latin(kit, x, front - 0.2, h, 1.1, detail);
}

/** Of the 17th and 18th centuries: a plastered box with stone corners, a curved gable, a straight-headed door under a pediment. */
function baroque(kit: MeshKit, c: Church, ground: Ground, detail: Detail) {
  const { x, z, w, d, h, wall, shut = '', face = wall } = c, W = w / 2, twinned = c.tower === 'twin', t = twinned ? Math.min(3.4, w * 0.2) : Math.min(4.6, w * 0.28), chancel = d * 0.27, z0 = z - d + chancel, eaves = h * 0.72, foot = under(ground, [x - W, z - d, x + W, z]);
  const f = facade(kit, x, z, 0, 1), door = hole(0, Math.min(2, w * 0.15), 0, Math.min(3.6, eaves * 0.4), 0), mid = eaves * 0.56, q = Math.min(1.25, w * 0.085), wide = W * 0.56;
  // the front: two rows of windows round the door, corner pilasters, a cornice
  kit.material = face;
  const lower = [-wide, wide].map((u) => hole(u, q, 1.4, Math.min(3.2, mid - 0.8), 0)), upper = [-wide, 0, wide].map((u) => hole(u, q, mid, Math.min(eaves - 1.1, mid + 2.3), 0));
  pierced(f, -W, W, foot, eaves, [w > 8 ? [lower[0], door, lower[1]] : [door], upper], detail, { back: 'glass', trim: 'stone', w: 0.24, depth: 0.35 });
  if (detail < 2) {
    kit.material = 'door'; f.fill(door, detail === 0 ? -0.3 : 0.07, 2);
    kit.material = 'stone'; for (const s of [-1, 1]) f.block(s < 0 ? -W : W - 0.8, s < 0 ? -W + 0.8 : W, foot, eaves - 0.5, 0, 0.18);
    f.block(-W - 0.1, W + 0.1, eaves - 0.5, eaves, -0.2, 0.42); if (detail === 0) f.block(-W, W, foot, 0.7, 0, 0.24);
    // the door's own columns and broken gable
    const e = door.half + 0.75, y = door.spring + 0.45; for (const s of [-1, 1]) { f.block(s * e - 0.22, s * e + 0.22, 0, y, 0, 0.35); if (detail === 0) kit.quad(f.at(s * (e + 0.3), y + 0.4, 0.45), f.at(s * 0.5, y + 1.25, 0.45), f.at(s * 0.5, y + 1.5, 0.45), f.at(s * (e + 0.3), y + 0.65, 0.45), f.out); }
    f.block(-e - 0.35, e + 0.35, y, y + 0.4, 0, 0.5);
  }
  flight(f, 0, door.half + 1.3, 0, ground, detail, { landing: 1, m: 'stone' });
  // the curved gable
  const g0 = twinned ? W - t : W * 0.96, rise = h - eaves, line: P2[] = detail === 2 ? [[g0, eaves], [0, h]] : [[g0, eaves], [g0 * 0.93, eaves + rise * 0.3], [g0 * 0.78, eaves + rise * 0.42], [g0 * 0.6, eaves + rise * 0.5], [g0 * 0.47, eaves + rise * 0.72], [g0 * 0.3, eaves + rise * 0.92], [g0 * 0.12, h]];
  const all: P2[] = [...line.map(([u, y]): P2 => [-u, y]), ...[...line].reverse()].filter((p, i, l) => !i || p[0] !== l[i - 1][0] || p[1] !== l[i - 1][1]), back = facade(kit, x, z - 0.6, 0, -1);
  kit.material = face;
  for (let i = 0; i < all.length - 1; i++) { const [a, b] = [all[i], all[i + 1]]; f.kit.quad(f.at(a[0], eaves, 0), f.at(b[0], eaves, 0), f.at(...b, 0), f.at(...a, 0), f.out); kit.quad(back.at(-a[0], eaves - 0.5, 0), back.at(-b[0], eaves - 0.5, 0), back.at(-b[0], b[1], 0), back.at(-a[0], a[1], 0), back.out); }
  kit.material = 'stone';
  for (let i = 0; i < all.length - 1; i++) { const [a, b] = [all[i], all[i + 1]], up = f.at(a[1] - b[1], b[0] - a[0], 0).sub(f.at(0, 0, 0)); kit.quad(f.at(...a, 0.15), f.at(...b, 0.15), f.at(...b, -0.65), f.at(...a, -0.65), up); if (detail === 0) kit.quad(f.at(a[0], a[1] - 0.28, 0.15), f.at(b[0], b[1] - 0.28, 0.15), f.at(...b, 0.15), f.at(...a, 0.15), f.out); }
  if (detail < 2) { kit.material = 'glass'; f.fill(hole(0, q * 1.2, eaves + rise * 0.22, eaves + rise * 0.62), 0.05, 6); latin(kit, x, z - 0.25, h - 0.05, 1.3, detail); }
  // the nave behind it, the narrower chancel, a sacristy in its corner
  const nave: Box = [x - W, z0, x + W, z], low = eaves - 0.6, n = Math.max(2, Math.round((z - z0) / 5));
  for (const s of [-1, 1]) {
    const g = facade(kit, x + s * W, (z + z0) / 2, s, 0), half = (z - z0) / 2, open = !shut.includes(s < 0 ? 'l' : 'r');
    kit.material = wall; pierced(g, -half, half, foot, low, open ? [Array.from({ length: n }, (_, i) => hole(-half + (i + 0.5) * half * 2 / n, 1.1, low * 0.55, low - 0.9, 0))] : [], detail, { back: 'glass', trim: 'stone', w: 0.2, depth: 0.3 });
    if (detail < 2 && open) { kit.material = 'stone'; g.block(-half, half, low - 0.5, low - 0.18, 0, 0.25); g.block(half - 0.7, half, foot, low, 0, 0.12); g.block(-half, -half + 0.7, foot, low, 0, 0.12); }
  }
  kit.material = wall; facade(kit, x, z0, 0, -1).panel(-W, W, foot, low, 0);
  tiled(kit, [nave[0], z0, nave[2], z - 0.6], low, Math.min(h - 0.4, low + W * 0.42), 'z', detail, { ends: ['hip', 'open'], wall });
  const hw = W * 0.62, cb: Box = [x - hw, z - d, x + hw, z0 + 0.1], ce = low * 0.8;
  wing(kit, cb, ce, ce + hw * 0.45, ground, detail, { wall, long: 'z', ends: ['hip', 'open'], faces: 'rbl', windows: 'rl', rows: [[ce * 0.5, ce - 0.9, 0.5]], bay: 4, foot, back: 'glass' });
  if (d > 18) { const s = c.tower === 'right' ? -1 : 1, sb: Box = s > 0 ? [x + hw, z - d + 0.8, x + W, z0 + 0.1] : [x - W, z - d + 0.8, x - hw, z0 + 0.1]; for (const [i, { f: g, half }] of boxFaces(kit, ...sb).entries()) if (i === 2 || i === (s > 0 ? 1 : 3)) { kit.material = wall; g.panel(-half, half, foot, ce * 0.5, 0); } leanTo(kit, sb, s > 0 ? 'r' : 'l', ce * 0.5, ce * 0.5 + (W - hw) * 0.4, detail, { wall }); }
  // the bells
  const tower = (b: Box, y0: number, up: number, tall: number, bulb: boolean) => {
    for (const { f: g, half } of boxFaces(kit, ...b)) { kit.material = face; g.panel(-half, half, y0, up, 0); if (detail < 2) { kit.material = 'stone'; for (const s of [-1, 1]) g.block(s < 0 ? -half : half - 0.45, s < 0 ? -half + 0.45 : half, y0, up, 0, 0.12); } }
    const y = belfry(kit, b, up, up + tall, detail, { w: (b[2] - b[0]) * 0.32, wall: face, trim: 'stone' }), X = (b[0] + b[2]) / 2, Z = (b[1] + b[3]) / 2, r = (b[2] - b[0]) / 2;
    if (!bulb) { kit.material = 'tile'; pyramid(kit, b, y, y + r * 1.1, 0.2, detail, 'stone'); return; }
    kit.material = 'stone'; turned(kit, X, Z, [[r * 1.25, y], [r * 1.1, y + r * 0.35], [r * 0.95, y + r * 0.8], [r * 0.45, y + r * 1.35], [r * 0.4, y + r * 1.9], [r * 0.12, y + r * 2.2], [0, y + r * 3]], [8, 6, 4][detail], Math.PI / 4);
  };
  if (twinned) for (const s of [-1, 1]) tower(s < 0 ? [x - W, z - t, x - W + t, z] : [x + W - t, z - t, x + W, z], low, eaves, t * 1.05, false);
  else if (c.tower === 'left' || c.tower === 'right') { const s = c.tower === 'left' ? -1 : 1, b: Box = s < 0 ? [x - W - t * 0.55, z - t - 0.5, x - W + t * 0.45, z - 0.5] : [x + W - t * 0.45, z - t - 0.5, x + W + t * 0.55, z - 0.5]; tower(b, foot, h * 0.95, t * 1.15, true); }
  else if (c.tower === 'gable') { kit.material = wall; bellGable(facade(kit, x - W + 1.4, z - 0.4, 0, 1), 0, 1.9, eaves, 2.6, detail); }
}

const dressOf = (v: unknown): Dress => v === 'gothic' || v === 'baroque' ? v : 'romanesque';
const towerOf = (v: unknown, or: string) => v === true ? 'left' : v === false ? 'none' : typeof v === 'string' ? v : or;

/** look: dress, tower ('left' | 'right' | 'twin' | 'gable' | 'none'), apses (1 | 3), aisles, square (its east end), chancel (its depth, m), shut (l, r: a side another building leans on), nave (half its middle aisle, m), wall and, of a baroque one, face (names of the palette: of the walls, of the front with its bell towers). */
export const parishChurch: Builder = (kit, it, ground, detail, year) => {
  if (it.id === 'sao-salvador' && year >= 1743) return saoSalvadorChurch(kit, it, ground, detail, year);
  if (it.id === 'sao-salvador') {
    // four bays to the chapels, all ending straight; how deep the first chancel was and how high the walls is a guess
    drawChurch(kit, { x: .445, z: .4, w: 12.92, d: 23.8, h: 12.5, dress: 'romanesque', apses: 3, aisles: true, tower: 'none', square: true, chancel: 3.6, nave: 2.7, wall: 'stoneOld', front: false }, ground, detail);
    return saoSalvadorDoor(kit, ground, detail);
  }
  if (it.id === 'santa-justa') return santaJusta(kit, it, ground, detail, year);
  if (it.id === 'sao-joao') return saoJoaoAlmedina(kit, it, ground, detail, year);
  const [w, d, h] = it.size, l = it.look ?? {}, dress = dressOf(l.dress), apses = Number(l.apses ?? (w > 11 ? 3 : 1));
  drawChurch(kit, { x: 0, z: 0, w, d, h, dress, apses, aisles: Boolean(l.aisles ?? (apses >= 3 || w > 11)), tower: towerOf(l.tower, 'gable'), square: Boolean(l.square), chancel: l.chancel === undefined ? undefined : Number(l.chancel), shut: l.shut === undefined ? undefined : String(l.shut), wall: String(l.wall ?? (dress === 'baroque' ? 'white' : 'stoneOld')), nave: l.nave === undefined ? undefined : Number(l.nave), face: l.face === undefined ? undefined : String(l.face) }, l.level ? (px, pz) => (pz > -0.5 ? Math.max(0, ground(px, pz)) : ground(px, pz)) : ground, detail);
};

/**
 * A cloister with ranges round it; the church beside it is a volume of its own. look: dress ('romanesque' | 'gothic' | 'baroque'), church (the side it
 * stands on, seen from the front: 'left' | 'right' | 'back' | 'front': there the walk's own wall closes the court; none: ranges on all four), upper
 * (a second storey over the walks), wall (a name of the palette), gate (where the way in is along the front, -1 .. 1).
 */
export const monastery: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, l = it.look ?? {}, dress = dressOf(l.dress), plain = dress === 'baroque', wall = String(l.wall ?? (plain ? 'white' : 'plaster')), church = String(l.church ?? ''), W = w / 2;
  const deep = Math.min(8, Math.max(4.6, Math.min(w, d) * 0.2)), walk = Math.min(3.6, Math.min(w, d) * 0.09 + 0.8), up = plain || l.upper ? 3 : 0;
  const eaves = Math.min(h * 0.78, plain ? 8.4 : 7), ridge = Math.min(h, eaves + deep * 0.32), m = { wall, back: plain ? 'glass' : 'dark', arched: !plain, rows: (plain ? [[1.1, 2.6, 0.5], [eaves - 3.4, eaves - 1.5, 0.55]] : [[1.4, 2.3, 0.25], [eaves - 2.4, eaves - 1, 0.4]]) as [number, number, number][] };
  // where a range stands it takes `deep` off the court, on the church's side only a wall does
  const off = (s: string) => church === s ? 0.6 : deep, court: Box = [-W + off('left') + walk, -d + off('back') + walk, W - off('right') - walk, -off('front') - walk];
  const front: Box = [-W, -deep, W, 0], back: Box = [-W, -d, W, -d + deep], z0 = church === 'back' ? -d : -d + deep, z1 = church === 'front' ? 0 : -deep;
  if (church !== 'front') wing(kit, front, eaves, ridge, ground, detail, { ...m, long: 'x', ends: ['hip', 'hip'] });
  if (church !== 'back') wing(kit, back, eaves, ridge, ground, detail, { ...m, long: 'x', ends: ['hip', 'hip'] });
  for (const s of [-1, 1]) if (church !== (s < 0 ? 'left' : 'right')) wing(kit, s < 0 ? [-W, z0, -W + deep, z1] : [W - deep, z0, W, z1], eaves, ridge, ground, detail, { ...m, long: 'z', ends: [church === 'back' ? 'hip' : 'open', church === 'front' ? 'hip' : 'open'], faces: `rl${church === 'back' ? 'b' : ''}${church === 'front' ? 'f' : ''}`, reach: [church === 'back' ? 0 : deep / 2, church === 'front' ? 0 : deep / 2] });
  const top = Math.min(eaves - 0.3, 5.3 + up), floor = Math.min(1.5, Math.max(-0.2, ground((court[0] + court[2]) / 2, (court[1] + court[3]) / 2)));
  if (church) {
    const b: Box = church === 'left' ? [-W, z0, -W + 0.6, z1] : church === 'right' ? [W - 0.6, z0, W, z1] : church === 'back' ? [-W + deep, -d, W - deep, -d + 0.6] : [-W + deep, -0.6, W - deep, 0], foot = under(ground, b);
    for (const { f, half } of boxFaces(kit, ...b)) { kit.material = wall; f.panel(-half, half, foot, floor + top, 0); }
    kit.material = 'tile'; flat(kit, b, floor + top);
  }
  // the way in: in the front, unless that stands high over a slope and the back lies nearer the ground
  const gateAt = W * Number(l.gate ?? (church === 'left' ? -0.55 : church === 'right' ? 0.55 : 0)), drop = -ground(gateAt, 2), behind = church !== 'back' && drop > 4 && Math.abs(ground(gateAt, -d - 2)) < drop / 2;
  if (church !== 'front') { const f = behind ? facade(kit, gateAt, -d, 0, -1) : facade(kit, gateAt, 0, 0, 1), gate = hole(0, 2, 0, 3, plain ? 0 : 1); if (detail < 2) { hood(f, gate, 0.3, 0.14, detail, 'stone', true); kit.material = 'door'; f.fill(gate, 0.09, 8); flight(f, 0, 1.4, 0, ground, detail); } }
  if (court[2] - court[0] > 3 && court[3] - court[1] > 3) cloister(kit, court, detail, { bays: [Math.max(2, Math.round((court[2] - court[0]) / 3.4)), Math.max(2, Math.round((court[3] - court[1]) / 3.4))], walk, floor, arch: dress === 'gothic' ? 'pointed' : 'round', top: 3.7, roofTop: 5, upper: up ? Math.max(0, Math.min(up, eaves - 5.2)) : 0, stone: 'stone' });
};
