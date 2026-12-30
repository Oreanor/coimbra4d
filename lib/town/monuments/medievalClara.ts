import { boxFaces, courtFaces, facade, turned, v3 } from './medievalKit.ts';
import { cloister, flat, hole, hood, pierced, props, rose, string, tiled, under, wing, type Box } from './medievalParts.ts';
import { within } from './medievalVolumes.ts';
import { claraVelhaRuin } from './claraVelhaRuin.ts';
import { claraVelhaThen, claraVelhaToday } from './claraVelhaToday.ts';
import type { Builder, Detail, MeshKit } from '../build.ts';
import type { Monument } from '../city.ts';

// Santa Clara-a-Velha, the convent of Queen Isabel by the river: the church of 1316-1330 still stands.
//   MEASURED: the church (Macedo 2006, figs. 7, 19, 33-42; laser survey of 2024): 49.5 by 19.2 m in seven bays and three chapels, the bell wall
//   over the third bay from the west on the SOUTH side, the cloister door and the round light in the fourth, the great door on the north in the second from the altar.
//   MEASURED: the great cloister on the south, its walks, its garth and the chapter house, by the survey of the dig of 1995-2000 (its foundations lie open).
//   RESTORED: what rose on it, by its kind; the depth of the dormitory and the refectory; the small cloister but for its north walk.
// Everything is drawn over the church's OWN floor of 1330, whatever ground its year has: the river's floods laid some seven metres round it from
// the 14th century on (the nuns left in 1677), so it sinks by itself as the land of the years rises; the dig of 1995-2000 is a volume that cuts it free.
// Frame: the west gable, looking WSW; the river side (north) is on the left (medievalVolumes).

const HALF = 10;

/** look.flooded: how deep it stands in the silt, m (true: 6), only where no floor over the sea is given. */
export const santaClaraVelha: Builder = (own, it, land, detail, year) => {
  const w = within('santaClaraVelha', own, it, land), { kit } = w, asked = it.look?.flooded, deep = it.floor === undefined ? asked === true ? 6 : Number(asked) || 0 : 0, ground = deep ? (x: number, z: number) => w.ground(x, z) + deep : w.ground;
  const foot = Math.min(under(ground, [-HALF, -61, HALF, 0]), -1), silt = ground(0, 1.5);
  if (year===2026 && it.id==='santa-clara-velha') return claraVelhaToday(kit,foot,detail);
  // a farm, broken and walled up, until the works of 1934-35; what stood so already in 1777 is not known
  if (year >= 1840 && year < 1935) claraVelhaRuin(kit, foot, silt, detail, year);
  else claraVelhaThen(kit, foot, silt, detail);
  if (year < 1690 || year >= 1995 || silt < 3) return;
  // the pool that stood round it, where the land is flat enough for water to lie
  const pool = poolOf(it, ground); if (pool) { kit.material = 'water'; kit.fan(pool.ring.map(([x, z]) => v3(x, pool.level, z)), v3(0, 1, 0)); }
};
/** The street of Santa Clara and the houses on its near side, which the plan of 1932-34 shows as far down as z = 705: the pool ends before them (town metres), in every year, for nothing says that it was ever wider. */
const STREET = { x: -686, z: 708 };
/** The pool before the river side of the old church: it lies in the lowest of the land, as far as that lets it on every side, to the church's wall and to the street. Its edge in the church's own frame, null: no water stands there. */
export function poolOf(it: Pick<Monument, 'at' | 'turn'>, ground: (x: number, z: number) => number): { level: number; ring: [number, number][] } | null {
  const spots = [-34, -23, -12].flatMap((x) => [-66, -42, -18, 6].map((z) => ground(x, z))), low = Math.min(...spots), high = Math.max(...spots); if (high - low >= 1.5) return null;
  const level = low + 0.3, [cx, cz] = [-22, -30], a = it.turn * Math.PI / 180, street = (x: number, z: number) => it.at[1] - Math.sin(a) * x - Math.cos(a) * z < STREET.z && it.at[0] - Math.cos(a) * x + Math.sin(a) * z < STREET.x;
  const ring = Array.from({ length: 32 }, (_, i) => { const b = i / 32 * Math.PI * 2, [ox, oz] = [Math.cos(b), Math.sin(b)]; let r = 0; while (r < 38 && cx + ox * (r + 1) < -HALF - 0.2 && !street(cx + ox * (r + 1), cz + oz * (r + 1)) && ground(cx + ox * (r + 1), cz + oz * (r + 1)) < level) r += 1; return [ox * r, oz * r]; });
  // (a bank has no teeth)
  return ring.filter(([x, z]) => Math.hypot(x, z) > 5).length > 20 ? { level, ring: ring.map(([x, z], i) => { const [p, q] = [ring[(i + 31) % 32], ring[(i + 1) % 32]]; return [cx + (p[0] + 2 * x + q[0]) / 4, cz + (p[1] + 2 * z + q[1]) / 4]; }) } : null;
}
/** The great cloister as it was dug up in 1995-2000 (the survey after the dig, in Alarcão 2022, Coimbra em 1537, fig. 4; walks of 54, 54, 49 and 46 m, 3.6 m wide: Cruz 2011, p. 59): its garth, squared, and the walls behind its walks. */
const GARTH: Box = [16, -50, 52.4, -5.2], WALK = 4.4, SOUTH = 67.7;
const PIERS = { x: [-12.9, -20.3, -27.8, -36, -43.2], z: [21.7, 27.2, 32.6, 38.2, 44.3] };
/** The highest of the land in a court: its floor lies over all of it, as far as it may rise. */
const highest = (ground: (x: number, z: number) => number, [x0, z0, x1, z1]: Box) => Math.max(...[x0, (x0 + x1) / 2, x1].flatMap((x) => [z0, (z0 + z1) / 2, z1].map((z) => ground(x, z))));
/** What stood in the garth: the great tank of twelve metres, a bed on each side of the fountain house, small fountains. */
function garth(kit: MeshKit, y: number, detail: Detail) {
  if (detail === 2) return;
  const rim = ([x0, z0, x1, z1]: Box, t: number, h: number, fill: string, deep = 0.18) => {
    for (const b of [[x0, z0, x1, z0 + t], [x0, z1 - t, x1, z1], [x0, z0 + t, x0 + t, z1 - t], [x1 - t, z0 + t, x1, z1 - t]] as Box[]) { kit.material = 'stoneOld'; for (const { f, half } of boxFaces(kit, ...b)) f.panel(-half, half, y - 0.4, y + h, 0); flat(kit, b, y + h); }
    kit.material = fill; flat(kit, [x0 + t, z0 + t, x1 - t, z1 - t], y + h - deep);
  };
  rim([27.8, -29.8, 40.3, -17.3], 1, 0.35, 'water'); rim([29.9, -27.7, 38.2, -19.4], 0.35, 0.8, 'water', 0.25);
  rim([17.7, -48.4, 31.2, -41.4], 0.35, 0.5, 'hedge'); rim([41.8, -47.2, 52, -40.2], 0.35, 0.5, 'hedge');
  if (detail === 0) for (const [x, z, r] of [[23.5, -31, 1.6], [32.6, -34, 1.5], [44.2, -20.7, 1.2], [18.4, -22, 1.2]]) { kit.material = 'stoneOld'; turned(kit, x, z, [[r, y - 0.3], [r, y + 0.5], [r - 0.3, y + 0.5], [r - 0.3, y + 0.3]], 8); kit.material = 'water'; flat(kit, [x - r * 0.62, z - r * 0.62, x + r * 0.62, z + r * 0.62], y + 0.31); }
}
/** The great cloister on the south with the dormitory, the refectory and the chapter house round it, until the nuns left it to the river in 1677. look.state 'ruin': the pit of 1995-2000 round it and the church, with the foundations that lie open in it. */
export const santaClaraVelhaCloister: Builder = (own, it, land, detail, year) => {
  const [x0, z0, x1, z1] = GARTH, w = WALK, W0 = z1 + w, E0 = z0 - w, S0 = x1 + w;
  if (it.look?.state === 'ruin') {
    const { kit, ground } = within('santaClaraVelhaDig', own, it, land); if (detail === 2) return;
    const t = 0.35, top = 0.75, foot = Math.min(-0.5, under(ground, [x0 - 6, z0 - 14, SOUTH, z1 + 8]));
    const line = (b: Box, h = top) => { for (const { f, half } of boxFaces(kit, ...b)) { kit.material = 'rough'; f.panel(-half, half, foot, h, 0); } kit.material = 'stoneOld'; flat(kit, b, h); };
    line([x0 - t, z0 - t, x1 + t, z0 + t]); line([x0 - t, z1 - t, x1 + t, z1 + t]); line([x0 - t, z0 + t, x0 + t, z1 - t]); line([x1 - t, z0 + t, x1 + t, z1 - t]);
    // the walls behind the walks, thicker, with the doors through them; the chapter house and the rooms beside it on the south
    for (const [b, h] of [[[11.6, W0, 47, W0 + 1.6], 1.2], [[49, W0, S0 + 1.5, W0 + 1.6], 1], [[S0, -8.6, S0 + 1.5, W0], 1.2], [[S0, -29.6, S0 + 1.5, -10.2], 1.4], [[S0, -39, S0 + 1.5, -32.4], 1.4], [[S0, -52, S0 + 1.5, -41.2], 1.2], [[11, E0 - 1.6, 36.2, E0], 1.3], [[39, E0 - 1.6, S0 + 1.5, E0], 1.1],
      [[S0 + 1.5, -24.4, 66.6, -23.5], 1.5], [[S0 + 1.5, -29.6, 66.6, -28.7], 1.5], [[S0 + 1.5, -33.8, 66.6, -32.9], 1.6], [[S0 + 1.5, -47.6, 66.6, -46.4], 1.6], [[66.6, -47.6, SOUTH, -31.7], 1.9], [[66.6, -29.8, SOUTH, -20], 1.7]] as [Box, number][]) line(b, h);
    // the fountain house against the east walk
    line([32.6, -43.2, 33.2, z0 - t + 0.7]); line([40, -43.2, 40.6, z0 - t + 0.7]); line([32.6, -43.8, 40.6, -43.2]); kit.material = 'stoneOld'; turned(kit, 36.6, -46.6, [[2, 0], [2, 0.6], [1.6, 0.6], [1.6, 0.3], [0, 0.3]], 10);
    kit.material = 'gravel'; flat(kit, [x0 + t, z0 + t, x1 - t, z1 - t], 0.03); garth(kit, 0, detail);
    return;
  }
  const { kit, ground } = within('santaClaraVelhaCloister', own, it, land), up = highest(ground, GARTH), floor = Math.max(0, Math.min(up, 1.6)), foot = Math.min(-1, under(ground, [10, -64, SOUTH, 9])), high = year >= 1612 ? 2.4 : 0, Y = floor + 4.6 + high;
  cloister(kit, GARTH, detail, { bays: [15, 18], walk: w, floor, arch: 'pointed', top: 4.6, roofTop: high ? 5.9 : 6.2, upper: high, stone: 'stoneOld', well: false });
  // the nuns' way from the choir, under the round light (Macedo, fig. 38)
  if (detail < 2) { const f = facade(kit, x0 - w + 0.02, -24.75, 1, 0), o = hole(0, 2, floor + 0.12, floor + 4.1, 1.4); kit.material = 'door'; f.fill(o, 0.02, 8); hood(f, o, 0.42, 0.14, detail, 'stone', true); }
  // broad props between the arches, five on a side
  if (detail < 2) for (const [i, { f }] of courtFaces(kit, GARTH).entries()) for (const c of i % 2 ? PIERS.x : PIERS.z) { const m = i % 2 ? (z0 + z1) / 2 : (x0 + x1) / 2, u = i % 2 ? (f.out.x > 0 ? m - c : c - m) : f.out.z > 0 ? c - m : m - c; kit.material = 'stoneOld'; f.block(u - 0.6, u + 0.6, floor - 0.4, floor + 3.9, 0, 0.9); }
  if (up < floor + 0.4) garth(kit, floor + 0.03, detail);
  // the fountain house: open arches on three sides, a pointed roof
  const L: Box = [32.4, z0 - 0.2, 40.6, -41.4];
  if (detail < 2) for (const [i, { f, half }] of boxFaces(kit, ...L).entries()) { if (i === 2) continue; kit.material = 'stoneOld'; pierced(f, -half, half, floor - 0.4, floor + 4.3, [[-1, 1].map((s) => hole(s * half * 0.48, half * 0.62, floor + 0.6, floor + 3.4, half * 0.42))], detail, { back: 'dark', depth: 0.5 }); }
  if (detail < 2) tiled(kit, L, floor + 4.3, floor + 5.7, 'z', detail, { ends: ['open', 'hip'], wall: 'stoneOld' });
  const rows: [number, number, number][] = [[1.5, 2.5, 0.28], [5, 6.8, 0.45]], o = { wall: 'plaster', rows, arched: true, foot, level: floor };
  // the refectory on the river side, the dormitory on the west, the chapter house and the rooms beside it on the south
  wing(kit, [HALF + 0.6, E0 - 8.6, SOUTH, E0], floor + 8.6, floor + 11.6, ground, detail, { ...o, long: 'x', ends: ['gable', 'hip'] });
  wing(kit, [HALF + 1.5, W0, SOUTH, W0 + 8.8], floor + 8.4, floor + 11.2, ground, detail, { ...o, rows: [[1.5, 2.5, 0.28], [5.6, 6.8, 0.3]], bay: 1.9, long: 'x', ends: ['gable', 'hip'] });
  wing(kit, [S0, E0, SOUTH, W0], floor + 7.9, floor + 11.2, ground, detail, { ...o, long: 'z', ends: ['open', 'open'], faces: 'rl', reach: 4 });
  // the walk along the church has its own back wall
  kit.material = 'stoneOld'; const [a, b] = [E0, W0], f = facade(kit, HALF + 0.9, (a + b) / 2, -1, 0); f.panel(-(b - a) / 2, (b - a) / 2, foot, Y + 1.6, 0); kit.material = 'tile'; flat(kit, [HALF + 0.9, a, x0 - w, b], Y + 1.6);
};
/**
 * The second, smaller cloister to the south: of it only a run of 13 m of the north arcade and its corner were dug (the same survey, no. 9). Its other sides are by the
 * plan that António de Vasconcelos drew of the convent in 1928, a reconstruction: rooms on the west, the kitchen on the east, workshops on the south.
 */
export const santaClaraVelhaSmall: Builder = (own, it, land, detail) => {
  const open: Box = [SOUTH + 3.2, -30, SOUTH + 21.2, -12], w = 3, [x0, z0, x1, z1] = open, { kit, ground } = within('santaClaraVelhaSmall', own, it, land), up = highest(ground, open), floor = Math.max(0, Math.min(up, 1.6)), foot = Math.min(-1, under(ground, [SOUTH, z0 - w - 8, x1 + w + 8, 4]));
  cloister(kit, open, detail, { bays: [7, 7], walk: w, floor, arch: 'pointed', top: 3.8, roofTop: 5, stone: 'stoneOld' });
  const rows: [number, number, number][] = [[1.4, 2.3, 0.28], [4.6, 6, 0.4]], o = { wall: 'plaster', rows, arched: true, foot, level: floor }, e = floor + 7, r = floor + 9.6;
  wing(kit, [x1 + w, z0 - w - 8, x1 + w + 8, z1 + w + 8], e, r, ground, detail, { ...o, long: 'z', ends: ['hip', 'hip'] });
  for (const [a, b] of [[z0 - w - 8, z0 - w], [z1 + w, z1 + w + 8]]) wing(kit, [SOUTH, a, x1 + w, b], e, r, ground, detail, { ...o, long: 'x', ends: ['gable', 'open'], faces: 'frbl', reach: [0, 4] });
  kit.material = 'plaster'; const f = facade(kit, SOUTH - 0.1, (z0 + z1) / 2, -1, 0), half = (z1 - z0) / 2 + w; f.panel(-half, half, foot, floor + 5, 0); kit.material = 'tile'; flat(kit, [SOUTH - 0.1, z0 - w, SOUTH + 0.25, z1 + w], floor + 5);
};
