import { castleFlight, castleSideLevel } from './alcacovaWalk.ts';
import { ShapeUtils, Vector2 } from 'three';
import { UP, boxFaces, courtFaces, facade, v3, type Facade } from './medievalKit.ts';
import { flat, hole, parapet, pierced, string, tiled, under, type Box, type Hole, type P2, type Teeth } from './medievalParts.ts';
import { buildHouse } from '../houses.ts';
import type { Ground, Monument } from '../city.ts';
import type { Builder, Detail, MeshKit } from '../build.ts';

/*
 * The castle at the eastern corner of the walls and what came after it: the volumes of sites/coimbra-timeline/castle (volumes.json, README.md), each in a frame
 * of its own, its true outline in the entry's `outline`. PLAN: Elsden's survey of November 1772, right to about half a metre. HEIGHTS: the keep's by its section
 * of the same year; the five-sided tower's by the 22.9 m on record; those of the rest are guesses, and their entries say so. The walls between them: walls.ts.
 */
// Elsden VII. Keep the surveyed roof walk and overall height (the separate
// dimensions in Anjinho III pp. 1016–17 fall 0.27 m short when added).
const KEEP_TEETH: Teeth = { w: 1.06, gap: 0.62, h: 1.06, thick: 0.5 };
const BIG: Teeth = { w: 1.02, gap: 0.64, h: 1.05, thick: 0.5 }, SMALL: Teeth = { w: 0.9, gap: 0.7, h: 0.95, thick: 0.5 };
/** The share of the teeth already broken: none while the castle was held, then what the entry says (look.worn). */
const wornIn = (year: number, it: Monument, or = 0.3) => year < 1600 ? 0 : Number(it.look?.worn ?? or);

// ── outlines ───────────────────────────────────────────────────────────────────────────────────────────────────────────────

/** An entry's outline in its own frame, going round so that its outside is on the right of `sides`, begun at the side that looks most to the front. */
function ringOf(it: Monument): P2[] {
  const [w, d] = it.size, a = it.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), away = (p: P2, q: P2): P2 => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; };
  let ring: P2[] = it.outline ? it.outline.map(([X, Z]) => { const x = X - it.at[0], z = Z - it.at[1]; return [oz * x - ox * z, ox * x + oz * z]; }) : [[-w / 2, 0], [w / 2, 0], [w / 2, -d], [-w / 2, -d]];
  if (ring.reduce((s, p, i) => { const q = ring[(i + 1) % ring.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) > 0) ring = ring.reverse();
  // (of the long sides: a chamfer that happens to look straight ahead is no front)
  const long = ring.map((p, i) => { const q = ring[(i + 1) % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return away(p, q)[1] * Math.min(1, l / 3); }), k = long.indexOf(Math.max(...long));
  return [...ring.slice(k), ...ring.slice(0, k)];
}
type Side = { f: Facade; half: number; p: P2; q: P2; out: P2 };
const sidesOf = (kit: MeshKit, ring: readonly P2[]): Side[] => ring.map((p, i) => { const q = ring[(i + 1) % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), out: P2 = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; return { f: facade(kit, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, ...out), half: l / 2, p, q, out }; });
/** The side that looks most to a point of the compass, degrees. */
const towards = (sides: readonly Side[], it: Monument, azimuth: number) => { const a = (azimuth - it.turn) * Math.PI / 180, x = -Math.sin(a), z = Math.cos(a); return sides.reduce((m, s) => (s.out[0] * x + s.out[1] * z) * Math.min(1, s.half / 1.2) > (m.out[0] * x + m.out[1] * z) * Math.min(1, m.half / 1.2) ? s : m); };
const lid = (kit: MeshKit, ring: readonly P2[], y: number | ((x: number, z: number) => number)) => { const at = ([x, z]: P2) => v3(x, typeof y === 'number' ? y : y(x, z), z), v = ring.map((p) => new Vector2(...p)); for (const [a, b, c] of ShapeUtils.triangulateShape(v, [])) kit.tri(at(ring[a]), at(ring[b]), at(ring[c]), UP); };
const footOf = (ring: readonly P2[], ground: Ground) => Math.min(0, ...ring.map((p) => ground(...p))) - 1;
const mean = (ring: readonly P2[]): P2 => [ring.reduce((s, p) => s + p[0], 0) / ring.length, ring.reduce((s, p) => s + p[1], 0) / ring.length];
/** The same outline drawn in (or out) by so much, corner by corner. */
const inset = (ring: readonly P2[], by: number): P2[] => ring.map((p, i) => {
  const o = ring[(i + ring.length - 1) % ring.length], q = ring[(i + 1) % ring.length], n = (a: P2, b: P2): P2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }, [a, b] = [n(o, p), n(p, q)], k = by / Math.max(0.35, 1 + a[0] * b[0] + a[1] * b[1]);
  return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k];
});
/** Four broken walls round what fell in between them: a box cut off at `top`, its edge jagged, the middle sunk; `wall` thick. */
function broken(kit: MeshKit, [x0, z0, x1, z1]: Box, foot: number, top: number, wall: number, detail: Detail, side: string) {
  const n = [9, 5, 1][detail], drop = Math.min(2, (top - foot) * 0.3), jag = (x: number, z: number) => { const v = Math.sin(x * 12.99 + z * 78.23) * 43758.55; return v - Math.floor(v); };
  const X = (i: number) => x0 + (x1 - x0) * i / n, Z = (j: number) => z0 + (z1 - z0) * j / n, high = (i: number, j: number) => { const x = X(i), z = Z(j), deep = Math.min(x - x0, x1 - x, z - z0, z1 - z); return top - 1.3 * jag(i + 1, j + 1) - (detail < 2 && deep > wall ? drop : 0); }, at = (i: number, j: number) => v3(X(i), high(i, j), Z(j));
  for (let i = 0; i < n; i++) {
    kit.material = side;
    for (const [j, o] of [[0, v3(0, 0, -1)], [n, v3(0, 0, 1)]] as const) kit.quad(v3(X(i), foot, Z(j)), v3(X(i + 1), foot, Z(j)), at(i + 1, j), at(i, j), o);
    for (const [j, o] of [[0, v3(-1, 0, 0)], [n, v3(1, 0, 0)]] as const) kit.quad(v3(X(j), foot, Z(i)), v3(X(j), foot, Z(i + 1)), at(j, i + 1), at(j, i), o);
    kit.material = 'rough'; for (let j = 0; j < n; j++) { kit.tri(at(i, j), at(i + 1, j), at(i + 1, j + 1), UP); kit.tri(at(i, j), at(i + 1, j + 1), at(i, j + 1), UP); }
  }
}

// ── the two great towers ───────────────────────────────────────────────────────────────────────────────────────────────────

/** The keep: sixteen metres square on a low plinth, sharp and blind, one door twelve metres up at its back; its roof steps down to a room open to the sky, with the cistern's mouth in its floor. */
export const castleKeep: Builder = (kit, it, ground, detail, year) => {
  const [w, d, h] = it.size, b: Box = [-w / 2, -d, w / 2, 0], foot = under(ground, b), walk = h - 2.35, K = -d / 2, worn = wornIn(year, it, 0.15), sill = 11.9;
  if (detail < 2) for (const { f, half } of boxFaces(kit, b[0] - 0.4, b[1] - 0.4, b[2] + 0.4, b[3] + 0.4)) { kit.material = 'stoneOld'; f.panel(-half, half, foot, 0.65, 0); kit.quad(f.at(-half, 0.65, 0), f.at(half, 0.65, 0), f.at(half - 0.4, 0.85, -0.4), f.at(-half + 0.4, 0.85, -0.4), UP); }
  for (const [i, { f, half }] of boxFaces(kit, ...b).entries()) {
    kit.material = 'stone';
    pierced(f, -half, half, foot, walk, i === 2 ? [[hole(0, 1.35, sill, sill + 2.64)]] : [], detail, { trim: 'stoneOld', depth: 1, back: 'dark' });
    kit.material = 'stone'; parapet(f, -half, half, walk, h - walk - KEEP_TEETH.h, detail, KEEP_TEETH, worn);
    // before the high wall came up to the door (1376), a wooden stair went to it from the lower walk beside it
    if (i === 2 && year < 1376 && detail < 2) {
      const low = 8, n = detail ? 5 : 15, run = 5.2; kit.material = 'timber';
      f.block(-0.95, 0.95, sill - 0.14, sill, 0, 1.3);
      for (let k = 0; k < n; k++) { const y = sill - (k + 1) * (sill - low) / (n + 1), u = 0.95 + k * run / n; f.block(u, u + run / n + 0.03, y - 0.08, y, 0.06, 1.2); }
      for (const o of [1.24, 0.1]) kit.beam(f.at(0.95, sill - 0.2, o), f.at(0.95 + run, low, o), 0.1, 0.22, f.out);
      for (const u of [-0.85, 0.85, 3]) kit.beam(f.at(u, (u > 1 ? sill - (u - 0.95) / run * (sill - low) : sill) - 0.1, 1.2), f.at(u, low - 1.5, 1.2), 0.16, 0.16, f.out);
      for (const [u, y] of [[-0.9, 0], [0.9, 0], [0.95 + run, low - sill]] as const) kit.beam(f.at(u, sill + y, 1.24), f.at(u, sill + y + 1, 1.24), 0.08, 0.08, f.out);
      kit.beam(f.at(-0.9, sill + 0.95, 1.24), f.at(0.9, sill + 0.95, 1.24), 0.07, 0.07, UP); kit.beam(f.at(0.9, sill + 0.95, 1.24), f.at(0.95 + run, low + 0.95, 1.24), 0.07, 0.07, UP);
    }
  }
  kit.material = 'paving';
  if (detail === 2) { flat(kit, b, walk); return; }
  // the roof: a walk, two broad steps down inwards, the open room
  const ring = (r0: number, y0: number, r1: number, y1: number) => { for (const { f, half } of boxFaces(kit, -r0, K - r0, r0, K + r0)) kit.quad(f.at(-half, y0, 0), f.at(half, y0, 0), f.at(half - r0 + r1, y1, r1 - r0), f.at(-half + r0 - r1, y1, r1 - r0), UP); }, r = w / 2 - 0.5, room = 2.9, floor = 12.6;
  ring(r, walk, 5.3, walk); ring(5.3, walk - 0.45, 4.1, walk - 0.45); ring(4.1, walk - 0.9, room, walk - 0.9);
  kit.material = 'stoneOld'; for (const [q, y0, y1] of [[5.3, walk - 0.45, walk], [4.1, walk - 0.9, walk - 0.45], [room, floor, walk - 0.9]] as const) for (const { f, half } of courtFaces(kit, [-q, K - q, q, K + q])) { kit.material = q === room ? 'stone' : 'stoneOld'; f.panel(-half, half, y0, y1, 0); if (q === room && detail === 0) { kit.material = 'dark'; f.fill(hole(0, 1.35, floor, floor + 2.3), 0.05, 6); } }
  kit.material = 'paving'; flat(kit, [-room, K - room, room, K + room], floor);
  kit.material = 'dark'; flat(kit, [-0.55, K - 0.55, 0.55, K + 0.55], floor + 0.04);
};

/** The five-sided tower: smooth stone low down, coarser above; its flat side to the yard, with the stone stair along it to the door. */
export const castleTowerFive: Builder = (kit, it, ground, detail, year) => {
  const ring = ringOf(it), sides = sidesOf(kit, ring), foot = footOf(ring, ground), h = it.size[2], walk = h - 2.2, worn = wornIn(year, it), smooth = 5.5, inner = sides[0], yard = 1.9, sill = 7.4;
  for (const [i, s] of sides.entries()) {
    const { f, half } = s, door = s === inner ? hole(-half + 1.5, 1.2, sill, sill + 2.3) : null, wall = i === sides.length - 1 ? hole(half - 2.3, 0.95, 11.9, 13.9) : null, slit = s === inner ? hole(-1.5, 0.3, 14, 15.7, 0) : i === 1 ? hole(0, 0.3, 14, 15.7, 0) : null;
    kit.material = 'stone'; f.panel(-half, half, foot, smooth, 0);
    kit.material = 'rough'; pierced(f, -half, half, smooth, walk, [door ? [door] : [], [wall, slit].filter((q): q is Hole => !!q)], detail, { trim: 'stone', depth: 0.8, back: door || wall ? 'door' : 'dark' });
    if (detail === 0) { kit.material = 'stone'; for (const e of [-1, 1]) for (let k = 0; k < 17; k++) { const w = k % 2 ? 0.6 : 1; f.block(e < 0 ? -half : half - w, e < 0 ? -half + w : half, smooth + k * 0.9, smooth + 0.8 + k * 0.9, 0, 0.03); } }
    // the plinth, on the outer sides only
    if (s !== inner && detail < 2) { const y = Math.min(0.4, Math.min(...[-half, 0, half].map((u) => { const p = f.at(u, 0, 0.4); return ground(p.x, p.z); })) + 1.3); kit.material = 'stoneOld'; f.panel(-half - 0.3, half + 0.3, foot, y, 0.45); kit.quad(f.at(-half - 0.3, y, 0.45), f.at(half + 0.3, y, 0.45), f.at(half, y + 0.3, 0), f.at(-half, y + 0.3, 0), UP); for (const e of [-1, 1]) kit.quad(f.at(e * (half + 0.3), foot, 0), f.at(e * (half + 0.3), foot, 0.45), f.at(e * (half + 0.3), y, 0.45), f.at(e * half, y + 0.3, 0), f.at(e, 0, 0).sub(f.at(0, 0, 0))); }
    kit.material = 'rough'; parapet(f, -half, half, walk, 1.15, detail, BIG, worn);
  }
  kit.material = 'paving'; lid(kit, ring, walk);
  if (detail === 2) return;
  // twenty high steps up the flat side from the yard, the landing at their head
  const { f, half } = inner, n = detail ? 5 : 20, deep = 1.98, u0 = -half + 0.45, u1 = -half + 2.6, run = 6.6; kit.material = 'stoneDark';
  f.block(u0, u1, foot, sill, 0, deep);
  for (let k = 1; k < n; k++) f.block(u1 + (k - 1) * run / n, u1 + k * run / n, foot, sill - k * (sill - yard) / n, 0, deep);
};
/** What rose inside a tower's merlons: a low tiled roof. Its floor is the tower's walk. */
export const castleRoof: Builder = (kit, it, _ground, _detail) => {
  const ring = inset(ringOf(it), Number(it.look?.inside ?? 1.2)), m = mean(ring), h = it.size[2], low = 0.9;
  for (const { f, half, p, q } of sidesOf(kit, ring)) { kit.material = 'rough'; f.panel(-half, half, -0.6, low, 0); kit.material = 'tileOld'; kit.tri(v3(p[0], low, p[1]), v3(q[0], low, q[1]), v3(m[0], h, m[1]), UP); }
};

// ── what is known by its outline alone ─────────────────────────────────────────────────────────────────────────────────────

/** The repairs of 1573 mention one light looking towards S. Martinho.
 * The location and the floor of that window remain conjectural. */
export const castleTower: Builder = (kit, it, ground, detail, year) => {
  const ring = ringOf(it), h = it.size[2], foot = footOf(ring, ground), walk = h - 1.65, wall = it.look?.plaster ? 'plaster' : 'rough';
  const sides = sidesOf(kit, ring), light = towards(sides, it, 116);
  for (const [i, side] of sides.entries()) {
    const { f, half } = side;
    kit.material = wall;
    const rows = side === light ? [[hole(0, .7, walk - 2.3, walk - 1)]] : [];
    pierced(f, -half, half, foot, walk, [...(i === 0 ? [[hole(0, 1, 0, 2.1)]] : []), ...rows], detail, { trim: 'stoneOld', depth: 0.6 });
    kit.material = wall; parapet(f, -half, half, walk, 0.7, detail, SMALL, wornIn(year, it));
  }
  kit.material = 'paving'; lid(kit, ring, walk);
  if (!it.look?.roof || detail === 2) return;
  const r = inset(ring, 0.9), m = mean(r); for (const { f, half, p, q } of sidesOf(kit, r)) { kit.material = wall; f.panel(-half, half, walk, walk + 0.5, 0); kit.material = 'tileOld'; kit.tri(v3(p[0], walk + 0.5, p[1]), v3(q[0], walk + 0.5, q[1]), v3(m[0], h + 0.5, m[1]), UP); }
};
/** Plain masonry on a known outline: a gatehouse with its walk and teeth, the thick end of a wall. look.teeth, look.postern (the side it is on), look.loop. */
const block = (it: Monument, kit: MeshKit, ground: Ground, detail: Detail, year: number, o: { teeth: boolean; wall: string; walk: number }) => {
  const ring = ringOf(it), sides = sidesOf(kit, ring), foot = footOf(ring, ground), postern = it.look?.postern ? towards(sides, it, COMPASS[String(it.look.postern)] ?? 0) : null;
  for (const s of sides) {
    const { f, half } = s, out = f.at(0, 0, 0.8), land = ground(out.x, out.z), rows: Hole[][] = [];
    if (s === postern) rows.push([hole(0, 1.25, land, land + 2.2)]);
    if (half > 2.4 && o.walk - land > 6) rows.push((half > 5 ? [-0.45, 0.45] : [0]).map((u) => hole(u * half, 0.3, o.walk - 3, o.walk - 1.6, 0)));
    kit.material = o.wall; pierced(f, -half, half, foot, o.walk, rows, detail, { trim: 'stoneOld', depth: 0.6 });
    kit.material = o.wall; if (o.teeth) parapet(f, -half, half, o.walk, 0.85, detail, SMALL, wornIn(year, it));
  }
  kit.material = o.teeth ? 'paving' : 'rough'; lid(kit, ring, o.walk);
};
const COMPASS: Record<string, number> = { north: 0, east: 90, south: 180, west: 270 };
export const castleGatehouse: Builder = (kit, it, ground, detail, year) => block(it, kit, ground, detail, year, { teeth: true, wall: 'rough', walk: it.size[2] - 1.8 });
export const castleSouthBlock: Builder = (kit, it, ground, detail, year) => block(it, kit, ground, detail, year, { teeth: false, wall: 'rough', walk: it.size[2] });

/** Houses leaning on the castle's walls: ordinary houses of their time on their true outline. */
export const castleHouses: Builder = (kit, it, ground, detail, year) => {
  const ring = ringOf(it), floors = Number(it.look?.floors ?? 2), [w, d] = it.size, seed = [...it.id].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7) >>> 1, front = Math.hypot(ring[1][0] - ring[0][0], ring[1][1] - ring[0][1]);
  // look.row: so many houses side by side along the front, each on the ground before its own door
  const row = Number(it.look?.row ?? 0);
  if (row && ring.length === 4) {
    const [a, b, c, e] = ring, on = (p: P2, q: P2, t: number): P2 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    for (let i = 0; i < row; i++) {
      const own = [on(a, b, i / row), on(a, b, (i + 1) / row), on(e, c, (i + 1) / row), on(e, c, i / row)], mid = on(own[0], own[1], 0.5), base = ground(mid[0], mid[1] + 0.6);
      buildHouse(kit, { at: [0, 0], turn: 180, w: front / row, d, floor: base, foot: footOf(own, (x, z) => ground(x, z)), floors, seed: seed + i * 7919, outline: own, kind: 'house' }, year, detail);
    }
    return;
  }
  buildHouse(kit, { at: [0, 0], turn: 180, w: Math.min(w, front), d, floor: 0, foot: footOf(ring, ground), floors, seed, outline: ring, kind: 'house' }, year, detail);
};
/** A little chapel over a gate: white, a window, a gable with a cross. */
export const castleChapel: Builder = (kit, it, _ground, detail) => {
  const [w, d, h] = it.size, b: Box = [-w / 2, -d, w / 2, 0], eaves = h * 0.68;
  for (const [i, { f, half }] of boxFaces(kit, ...b).entries()) { kit.material = 'white'; pierced(f, -half, half, -0.6, eaves, i === 0 ? [[hole(0, 0.8, 1, 2.3)]] : [], detail, { trim: 'stone' }); }
  tiled(kit, b, eaves, h, 'z', detail, { wall: 'white', tile: 'tileOld', over: 0.25 });
  if (detail < 2) { kit.material = 'stone'; const f = facade(kit, 0, 0, 0, 1); f.block(-0.06, 0.06, h - 0.1, h + 0.8, -0.2, -0.06); f.block(-0.26, 0.26, h + 0.4, h + 0.52, -0.2, -0.06); }
};
/** An open tank by the road: low stone walls, water between them. */
export const castleTank: Builder = (kit, it, ground) => {
  const ring = ringOf(it), foot = footOf(ring, ground), low = Math.max(0, ...ring.map((p) => ground(...p))), top = low + Math.min(it.size[2], 1.2), inner = inset(ring, 0.35);
  for (const [i, { f, half, p, q }] of sidesOf(kit, ring).entries()) {
    kit.material = 'stoneOld'; f.panel(-half, half, foot, top, 0);
    const [a, b] = [inner[i], inner[(i + 1) % inner.length]]; kit.quad(v3(p[0], top, p[1]), v3(q[0], top, q[1]), v3(b[0], top, b[1]), v3(a[0], top, a[1]), UP);
    kit.material = 'stoneDark'; kit.quad(v3(a[0], top - 0.4, a[1]), v3(b[0], top - 0.4, b[1]), v3(b[0], top, b[1]), v3(a[0], top, a[1]), f.out.clone().negate());
  }
  kit.material = 'water'; lid(kit, inner, top - 0.35);
};
/** The pier an arch of the street leans on: solid rubble as high as the arch's end; look.rise: how much its top climbs from its left end to its right one; look.door: the side of the little door high in it, look.sill how high. */
export const castleArchBlock: Builder = (kit, it, ground, detail) => {
  const ring = ringOf(it), sides = sidesOf(kit, ring), foot = footOf(ring, ground), h = it.size[2], door = it.look?.door ? towards(sides, it, COMPASS[String(it.look.door)] ?? 90) : null, sill = Number(it.look?.sill ?? 6.2), rise = Number(it.look?.rise ?? 0), top = (x: number) => h + rise * Math.min(1, Math.max(0, x / it.size[0] + 0.5));
  for (const s of sides) { kit.material = 'rough'; pierced(s.f, -s.half, s.half, foot, h, s === door ? [[hole(0, 1.1, sill, sill + 2.7)]] : [], detail, { depth: 1.4, trim: 'stoneOld' }); kit.material = 'rough'; if (rise) kit.quad(v3(s.p[0], h, s.p[1]), v3(s.q[0], h, s.q[1]), v3(s.q[0], top(s.q[0]), s.q[1]), v3(s.p[0], top(s.p[0]), s.p[1]), s.f.out); }
  kit.material = 'stoneOld'; lid(kit, ring, top);
};
/** Ground made up inside walls, level and higher than the land about it; look.steps: a flight down along the side that looks to this point of the compass, from a landing at its right end. */
export const madeGround: Builder = (kit, it, ground, detail) => {
  const ring = ringOf(it), sides = sidesOf(kit, ring), foot = footOf(ring, ground);
  kit.material = 'foot'; for (const { f, half } of sides) f.panel(-half, half, foot, 0, 0);
  kit.material = 'earth'; lid(kit, ring, 0.02);
  if (!it.look?.steps || detail === 2) return;
  const { f, half } = towards(sides, it, COMPASS[String(it.look.steps)] ?? 0), p = it.id==='castle-yard' ? f.at(.12-half,0,1.05) : f.at(0,0,.8), drop = -ground(p.x, p.z);
  const oldCount = Math.min(24, Math.ceil(drop / .26));
  const {count:n,run} = it.id==='castle-yard' ? castleFlight(half*2,drop) :
    {count:oldCount,run:Math.min(.34,(half*2-1.2)/Math.max(oldCount,1))};
  kit.material = 'stoneOld';
  if (drop > 0.3) f.block(half - 1.2, half, foot, -0.02, 0, 1.1);
  for (let k = 1; k < n; k++) {
    const right=half-1.2-(k-1)*run;
    f.block(right-run,right,foot,-k*drop/n,0,1.1);
    // Continue the lower course past the diagonal approach from the lane.
    if (it.id==='castle-yard') for(let j=1;j<=4;j++){
      const level=castleSideLevel(k,n,j);
      if(level!=null)f.block(right-run,right,foot,-level*drop/n,1.1+.33*(j-1),1.1+.33*j);
    }
  }
};
/** A stair of stone along the inner side of a wall up to its walk: `size` its length, width and height; it climbs to the right of one who stands before it. */
export const wallStair: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, n = detail === 0 ? Math.round(h / 0.25) : detail === 1 ? 6 : 1, f = facade(kit, 0, -d, 0, 1), foot = under(ground, [-w / 2, -d, w / 2, 0]), g = facade(kit, 0, -d, 0, -1); kit.material = 'stoneOld';
  if (detail === 2) { for (const s of [f, g]) { const k = s === f ? 1 : -1, z = s === f ? d : 0; kit.quad(s.at(-w / 2, foot, z), s.at(w / 2, foot, z), s.at(w / 2, k > 0 ? h : 0, z), s.at(-w / 2, k > 0 ? 0 : h, z), s.out); } kit.quad(f.at(-w / 2, 0, 0), f.at(w / 2, h, 0), f.at(w / 2, h, d), f.at(-w / 2, 0, d), UP); kit.quad(f.at(w / 2, foot, 0), f.at(w / 2, foot, d), f.at(w / 2, h, d), f.at(w / 2, h, 0), v3(1, 0, 0)); kit.quad(f.at(-w / 2, foot, 0), f.at(-w / 2, foot, d), f.at(-w / 2, 0, d), f.at(-w / 2, 0, 0), v3(-1, 0, 0)); return; }
  for (let k = 0; k < n; k++) { const [a, b] = [-w / 2 + k * w / n, -w / 2 + (k + 1) * w / n], y = (k + 1) * h / n; f.block(a, b, foot, y, 0, d); g.panel(-b, -a, foot, y, 0); }
};

// ── the observatory begun on it, and what was left of the keep ─────────────────────────────────────────────────────────────

/** What was left of the keep after 1774: its foot in dressed stone, broken off, rubble on it. */
export const castleKeepStump: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, b: Box = [-w / 2, -d, w / 2, 0]; broken(kit, b, under(ground, b), h, 3.6, detail, 'stone');
};
export const rubbleHeap: Builder = (kit, it, ground, detail) => {
  const ring = ringOf(it), m = mean(ring), foot = footOf(ring, ground), h = it.size[2], mid = inset(ring, Math.min(it.size[0], it.size[1]) * 0.24), jag = (x: number, z: number) => h * (0.62 + 0.14 * Math.sin(x * 2.1 + z)); kit.material = 'rough';
  for (const [i, { p, q, f }] of sidesOf(kit, ring).entries()) { const [a, b] = [mid[i], mid[(i + 1) % mid.length]]; kit.quad(v3(p[0], foot, p[1]), v3(q[0], foot, q[1]), v3(b[0], jag(...b), b[1]), v3(a[0], jag(...a), a[1]), f.out.clone().add(UP)); kit.tri(v3(a[0], jag(...a), a[1]), v3(b[0], jag(...b), b[1]), v3(m[0], h, m[1]), UP); }
  if (detail === 0) for (let k = 0; k < 14; k++) { const a = k * 2.4, r = 0.35 + (k % 5) * 0.16; kit.box(m[0] + Math.cos(a) * it.size[0] * r * 0.6, m[1] + Math.sin(a) * it.size[1] * r * 0.6, foot, h * (1 - r) * 0.8, 0.35, 0.3); }
};

/**
 * The ground floor of the observatory, all that was ever built of it: an arcade in banded ashlar to the street, a walk behind it, bare rooms open to the sky
 * round the keep's stump (M. A. Macomboa's plan of 1799; the front and its measures: the drawings of 1773-74; the end with its door and four windows: the street's
 * profile of about 1790). Under a roof, as the hospital's laundry, its arches are walled up with a light over each (photographs of about 1940); when that was
 * done nobody says: here with the roof, whose entry gives the year (look.shut).
 */
export const observatoryBegun: Builder = (kit, it, ground, detail, year) => {
  const [w, d, h] = it.size, b: Box = [-w / 2, -d, w / 2, 0], foot = under(ground, b), n = Number(it.look?.arches ?? 13), m = Number(it.look?.endArches ?? 5), shut = year >= Number(it.look?.shut ?? 1870), step = 4.05, high = 4.7, deep = 5.4, thick = 1.1;
  for (const [i, { f, half }] of boxFaces(kit, ...b).entries()) {
    // front, right, back, left
    const count = i === 0 ? n : i === 2 ? n : m, s = i === 0 ? step : (half * 2 - 3.2) / count, h0 = Array.from({ length: count }, (_, k): Hole => hole((k - (count - 1) / 2) * s, i === 0 ? 2.5 : i === 2 ? 1.6 : 2, i === 0 ? 0 : 1.1, i === 0 ? high : high - 0.3)), door = i % 2 ? h0[i === 1 ? count - 1 : 0] : null;
    if (door) { door.y0 = 0; }
    const holes = i === 2 ? h0.filter((_, k) => k % 3 === 1) : h0, open = i === 0 && !shut;
    kit.material = 'stone';
    if (open && detail < 2) {
      f.wall(-half, half, foot, h, holes, detail ? 4 : 8, { depth: thick, reveal: 'stoneDark' });
      const c = f.at(0, 0, -thick), g = facade(kit, c.x, c.z, -f.out.x, -f.out.z), e = f.at(0, 0, -deep), back = facade(kit, e.x, e.z, f.out.x, f.out.z);
      kit.material = 'stoneOld'; g.wall(-half + thick, half - thick, foot, h, holes.map((q) => ({ ...q, u: -q.u })).reverse(), detail ? 4 : 8, {});
      kit.material = 'rough'; pierced(back, -half + thick, half - thick, foot, h, [[-0.6, 0, 0.6].map((u) => hole(u * half, 1.6, 0, 3))], detail, { depth: 0.9 });
      kit.material = 'earth'; flat(kit, [b[0] + thick, -deep, b[2] - thick, -thick], 0.04);
    } else {
      const o = { depth: shut ? 0.35 : 0.9, trim: 'stoneOld', w: 0.28, back: shut ? 'plaster' : i === 0 ? 'dark' : 'stoneDark' };
      pierced(f, -half, half, foot, h, [holes], detail, o);
      if (shut && detail < 2) for (const q of holes) { kit.material = 'glass'; f.fill({ u: q.u, half: q.half - 0.15, y0: q.spring + 0.05, spring: q.spring + 0.05, rise: q.rise - 0.15 }, detail ? 0.08 : -0.3, 6); if (q === door || (i === 0 && holes.indexOf(q) === (n - 1) / 2)) { kit.material = 'door'; f.panel(q.u - q.half + 0.15, q.u + q.half - 0.15, 0, q.spring - 0.15, detail ? 0.08 : -0.3); } }
    }
    // the bands of its masonry, and flat piers at the corners
    if (detail === 0) { kit.material = 'stoneDark'; const gaps = [-half, ...holes.flatMap((q) => [q.u - q.half - 0.3, q.u + q.half + 0.3]), half]; for (let y = 0.65; y < h - 0.7; y += 0.62) for (let k = 0; k < gaps.length; k += 2) if (gaps[k + 1] - gaps[k] > 0.2) f.panel(gaps[k], gaps[k + 1], y, y + 0.06, 0.02); }
    if (detail < 2) { kit.material = 'stone'; for (const e of [-1, 1]) f.block(e < 0 ? -half - 0.15 : half - 1.25, e < 0 ? -half + 1.25 : half + 0.15, foot, h - 0.35, 0, 0.15); }
    string(f, -half - (i % 2 ? 0 : 0.3), half + (i % 2 ? 0 : 0.3), h - 0.36, detail, { h: 0.36, d: 0.3, m: 'stone' });
  }
  if (shut) { kit.material = 'stoneDark'; flat(kit, b, h - 0.02); return; }
  // the bare tops of its walls, the rooms open to the sky
  const inside: Box = [b[0] + thick, b[1] + thick, b[2] - thick, -deep - thick], tops: Box[] = [[b[0], b[1], b[2], inside[1]], [b[0], inside[1], inside[0], 0], [inside[2], inside[1], b[2], 0], [inside[0], inside[3], inside[2], -deep], [inside[0], -thick, inside[2], 0]];
  kit.material = 'stoneOld'; if (detail === 2) { flat(kit, b, h); return; } for (const q of tops) flat(kit, q, h);
  kit.material = 'rough'; for (const { f, half } of courtFaces(kit, inside)) f.panel(-half, half, foot, h, 0); for (const { f, half } of courtFaces(kit, [b[0] + thick, -deep, b[2] - thick, -thick]).filter((_, k) => k % 2)) f.panel(-half, half, foot, h, 0);
  kit.material = 'earth'; flat(kit, inside, 0.06);
  // cross walls on both sides of the stump, begun and left lower
  for (const x of [-w * 0.3, w * 0.22, w * 0.36]) { kit.material = 'rough'; kit.box(x, (inside[1] + inside[3]) / 2, -0.4, h - 1.4, 0.45, (inside[3] - inside[1]) / 2); }
};
/** Its roof: low, hipped, old tiles; look.chimney: the top of the laundry's brick chimney over the GROUND floor, m (this entry's floor is the wall's top). */
export const observatoryRoof: Builder = (kit, it, _ground, detail) => {
  const [w, d, h] = it.size, b: Box = [-w / 2, -d, w / 2, 0], low = Number(it.look?.wall ?? 6.4), top = Number(it.look?.chimney ?? 0) - low;
  tiled(kit, b, 0, h, 'x', detail, { ends: ['hip', 'hip'], wall: 'stone', tile: 'tileOld', over: 0.45 });
  if (detail < 2) { kit.material = 'stone'; for (const { f, half } of boxFaces(kit, ...b)) f.panel(-half, half, -0.4, 0.02, -0.02); }
  if (top <= 0) return;
  const x = w * 0.08, z = -d * 0.66; kit.material = 'brick'; const s = [0.75, 0.5]; const r = (k: number, y: number) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, c]) => v3(x + a * k, y, z + c * k)); kit.loft(r(s[0], -0.3), r(s[1], top - 0.5)); kit.loft(r(s[1] + 0.12, top - 0.5), r(s[1] + 0.12, top), [true, true]);
};

/** The kinds of the castle's place, in the order of its story. */
export const CASTLE: Record<string, Builder> = {
  castleKeep, castleTowerFive, castleRoof, castleTower, castleGatehouse, castleSouthBlock, castleHouses, castleChapel, castleTank, castleArchBlock, madeGround, wallStair,
  castleKeepStump, rubbleHeap, observatoryBegun, observatoryRoof,
};
