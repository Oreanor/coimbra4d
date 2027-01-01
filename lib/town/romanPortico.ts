import { v3, type V3 } from '../../src/world3d/landmarks/meshKit.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import type { Detail, MeshKit } from './build.ts';
import type { Ground, House } from './city.ts';
import type { Hole, Look, Side } from './houses.ts';

// A walk behind pillars along a main street, in front of the shops. In Conimbriga it stands on the plot of the house and not on the street, 2.4 to 3.2 m deep with
// a pillar every 2.4 m (Correia 2013, pp. 245-246, figs. 55, 75). West of the forum of Aeminium four bases at even steps were dug up (Silva 2011, pp. 82-84), and
// Alarcão (2008, p. 59) takes the main street by the forum for one with porticoes. Which other houses had one, and the rooms over it, are an assumption.

/** `rise`: its floor over the floor of the house; `holes`: what opens behind it, on a wall so long, measured from its floor. */
export type Portico = { deep: number; rise: number; holes: (l: number) => Hole[] };
type P = readonly [number, number];
const PIER = 0.46, STEP = 2.45, HEAD = 2.6;
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);

/** Shops side by side as wide as the rooms behind them, and a narrow door to the house at one end where there is room for both. */
export function shopRooms(l: number, left: boolean): { door?: number; shops: { u: number; half: number }[] } {
  const strip = l >= 5.4 ? 1.5 : 0, free = l - 0.4 - strip, n = Math.max(1, Math.round(free / 4.5)), w = free / n, from = -l / 2 + 0.2 + (left ? strip : 0);
  return { door: strip ? (left ? -1 : 1) * (l / 2 - 0.2 - strip / 2) : undefined,
    shops: Array.from({ length: n }, (_, k) => ({ u: from + w * (k + 0.5), half: Math.min(2, w / 2 - 0.36) })) };
}

/** How high the floor of a walk would lie, or nothing where the plot is too small for it or its street too steep. */
export function porticoRise(h: House, deep: number): number | undefined {
  if (h.w < 4.4 || h.d < deep + 4 || (h.d >= 7.4 && h.d < 2 * (deep + 1.5)) || (h.outline && h.outline.length !== 4)) return;
  const land = (h.land ?? [0, 0, 0, 0]).map((v) => typeof v === 'number' ? [v] : v), corner = (i: number) => land[i]?.[0] ?? 0;
  const front = [...land[0] ?? [0], corner(1)], back = [corner(1) + (corner(2) - corner(1)) * deep / h.d, corner(0) + (corner(3) - corner(0)) * deep / h.d];
  const high = Math.max(...front), rise = Math.max(0, high + 0.07, ...back.map((y) => y + 0.05));
  return rise <= 1.15 && rise - high <= 0.8 && rise - Math.min(...front) <= 2.2 ? rise : undefined;
}

/** The openings between the pillars, in the front wall of the house. */
export function pillared(l: number, { rise }: Portico): Hole[] {
  const n = Math.max(2, Math.round((l - PIER) / STEP)), step = (l - PIER) / n;
  return Array.from({ length: n }, (_, k) => ({ u: -l / 2 + PIER / 2 + step * (k + 0.5), half: (step - PIER) / 2, y0: 0, y1: rise + HEAD, pane: 'dark' as const, through: true, own: true, walk: 'paving' }));
}

type Row = (f: Side['f'], l: number, y: number, y0: number, y1: number, holes: Hole[], wall: string, look: Look, detail: Detail, plain: boolean) => void;
export function drawPortico(kit: MeshKit, h: House, ring: readonly P[], side: Side, look: Look, detail: Detail, row: Row, ground?: Ground) {
  const p = look.portico!, { f, l } = side, F = h.floor + p.rise, C = h.floor + look.floors[0] - 0.14, bays = pillared(l, p), top = h.floor + Math.min(bays[0].y1, look.floors[0] - 0.16);
  // the corners behind the walk, along the side walls of the plot
  const near = (u: number) => { const q = f.at(u, 0, 0), i = [0, 1].sort((a, b) => Math.hypot(ring[a][0] - q.x, ring[a][1] - q.z) - Math.hypot(ring[b][0] - q.x, ring[b][1] - q.z))[0]; return i; };
  const behind = (u: number): V3 => {
    const i = near(u), [x, z] = ring[i], [a, b] = ring[i ? 2 : 3], dx = a - x, dz = b - z, along = -(dx * f.out.x + dz * f.out.z), t = p.deep / Math.max(along, p.deep);
    return v3(x + dx * t, 0, z + dz * t);
  };
  const a = f.at(-l / 2, 0, 0), b = f.at(l / 2, 0, 0), c = behind(-l / 2), d = behind(l / 2), at = (q: V3, y: number) => v3(q.x, y, q.z), m = c.clone().lerp(d, 0.5), width = Math.hypot(c.x - d.x, c.z - d.z), right = b.clone().sub(a).setY(0).normalize();
  kit.material = 'paving'; kit.quad(at(a, F), at(b, F), at(d, F), at(c, F), UP);
  kit.material = 'timberDark'; kit.quad(at(a, C), at(b, C), at(d, C), at(c, C), DOWN);
  kit.material = look.wall;
  // (a hand's breadth inside the plot: the foot of the next house stands out from its wall)
  for (const [p, q, k] of [[a, c, 1], [b, d, -1]] as const) { const side = right.clone().multiplyScalar(k), by = side.clone().multiplyScalar(0.05), P = p.clone().add(by), Q = q.clone().add(by); kit.quad(at(P, F), at(Q, F), at(Q, C), at(P, C), side); }
  // the pillars have a back and sides too, and a beam runs over them
  let from = -l / 2;
  for (const u of [...bays.map((o) => [o.u - o.half, o.u + o.half]), [l / 2, l / 2]]) { if (u[0] - from > 0.02) f.block(from, u[0], F, top, -PIER, -0.01); from = u[1]; }
  f.block(-l / 2, l / 2, top, C, -PIER, -0.01);
  const foot = look.base && h.floor + look.base[1];
  if (foot && foot > F && detail === 0) { kit.material = look.base![0]; from = -l / 2 + 0.02; for (const u of [...bays.map((o) => [o.u - o.half, o.u + o.half]), [l / 2 - 0.02, 0]]) { f.block(from - 0.012, u[0] + 0.012, F, foot, -PIER - 0.012, 0.02); from = u[1]; } }
  kit.material = 'stoneOld'; f.block(-l / 2, l / 2, Math.min(h.foot, F - 0.3) - 0.3, F, -PIER, 0.06);
  // steps where the street lies lowest under the floor by the least
  const drop = (o: Hole) => { const q = f.at(o.u, 0, 0.5); return ground ? F - ground(q.x, q.z) : 0; }, entry = bays.reduce((x, y) => drop(y) < drop(x) ? y : x), down = drop(entry), n = Math.min(4, Math.ceil(down / 0.21 - 0.1) - 1);
  if (detail < 2) for (let k = 1; k <= n; k++) f.block(entry.u - entry.half + 0.08, entry.u + entry.half - 0.08, F - down - 0.3, F - k * down / (n + 1), 0.06 + (k - 1) * 0.27, 0.06 + k * 0.27);
  if (detail === 0) { kit.material = 'timber'; const many = Math.max(2, Math.round(l / 0.9)); for (let k = 0; k < many; k++) { const u = -l / 2 + l * (k + 0.5) / many; f.block(u - 0.07, u + 0.07, C - 0.17, C, 0.05 - p.deep, -PIER); } }
  const g = facade(kit, m.x, m.z, f.out.x, f.out.z), holes = p.holes(width);
  if (detail) { kit.material = look.wall; g.panel(-width / 2, width / 2, F, C, 0); }
  row(g, width, F, F, C, holes, look.wall, { ...look, portico: undefined, land: undefined }, detail, true);
}
