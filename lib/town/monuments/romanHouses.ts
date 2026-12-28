// Houses of Aeminium, about the year 100, at the places where something of them was dug up. The list of the places, their plans and photographs:
// H. Catarino, R. C. da Silva, S. Filipe, P. C. Carvalho, "Aeminium", in Arquitectura doméstica urbana de la Lusitania romana, MYTRA 6, 2020, pp. 257-266 (below: C).
// What each dig found, what is taken from Conimbriga and what is made up: sites/coimbra-timeline/dossiers/roman-houses-aeminium.md.
//   aeminiumDomus: under the Pátio das Escolas. DUG UP, in the order of figs. 2 and 3 of C: a cistern with an apse and an open floor with a small basin over it, a press
//     on its north, a floor of mosaic, an open court in which a kitchen was made, a bath of three rooms. The front on the street, the garden and all heights: guesses.
//   paintedDomus: in the college of the Trinity. DUG UP: one room partly cut into the rock, red walls with yellow bands and a thin white line, a floor of lime and crushed tile.
//   cellarDomus: before the Old Cathedral. DUG UP: two walls 5 m apart that run SE-NW, plastered, shut on the SE by the cut rock, a floor of brick tiles; bricks of round columns.
//   romanHouse: the plainer ones. look.yard is what was found: 'tank' a tank lined with lime and crushed tile (Casa das Talhas), 'pebble' a corner of walls and a floor of pebbles on
//     a made-up terrace (Rua Fernandes Tomás 72-74), 'slab' a wall and a floor of Roman concrete (opposite the church of the Trinity); none: a piece of wall (Rua do Norte).
// All: walls of the hill's own limestone, uneven stones in lime (opus incertum), the foot cut into the soft rock, floors stepping down the slope (C, p. 265); roofs of tile at 25
// degrees (Correia 2013, Conimbriga, pp. 197, 239). Frame of each: the middle of its front, looking out along z+; its floor at 0.

import { v3, type V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import { turned, type Facade } from '../../../src/world3d/landmarks/parts.ts';
import type { Ground } from '../city.ts';
import type { Builder, Detail, MeshKit } from '../build.ts';
import { crate, footOf, gable, ringRoof, sides } from './roman.ts';

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
/** the rise of a roof of tegulae, 25 degrees; how far it stands out; how thick a wall shows in its openings */
const K = 0.466, OVER = 0.45, THICK = 0.32;
const STONE = 'rubbleGrey', LIME = 'rose';

type What = 'door' | 'gate' | 'slot' | 'shutters' | 'open';
/** An opening: its middle, half its width, its sill over the floor, its height. */
type Hole = { u: number; half: number; y: number; h: number; what: What };
const hole = (what: What, u: number, y: number, half: number, h: number): Hole => ({ what, u, y, half, h });

/** The highest land under an oblong: a floor laid in the open lies over it. */
const landOver = (ground: Ground, x0: number, x1: number, z0: number, z1: number) => {
  let top = -Infinity;
  for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) top = Math.max(top, ground(x0 + (x1 - x0) * i / 6, z0 + (z1 - z0) * j / 6));
  return top;
};
/** A wall from `y0` to `y1` with oblong holes cut out of it; those of one strip lie side by side. */
function cut(f: Facade, u0: number, u1: number, y0: number, y1: number, holes: Hole[]) {
  if (y1 - y0 < 1e-3) return;
  let from = u0;
  for (const o of holes.filter((it) => it.y < y1 - 1e-3 && it.y + it.h > y0 + 1e-3).sort((a, b) => a.u - b.u)) {
    const l = o.u - o.half, r = o.u + o.half, low = o.y, top = o.y + o.h;
    if (l > from + 1e-3) f.panel(from, l, y0, y1, 0);
    if (low > y0 + 1e-3) f.panel(l, r, y0, low, 0);
    if (top < y1 - 1e-3) f.panel(l, r, top, y1, 0);
    from = r;
  }
  if (u1 > from + 1e-3) f.panel(from, u1, y0, y1, 0);
}
/** What is in an opening: the thickness of the wall, a leaf, a grating, shutters laid back; before a door its sill and the steps down to the land. */
function fill(f: Facade, o: Hole, coat: string, detail: Detail, land?: (u: number, d: number) => number) {
  const { kit, at } = f, l = o.u - o.half, r = o.u + o.half, top = o.y + o.h, deep = -THICK, along = at(1, 0, 0).sub(at(0, 0, 0)), door = o.what === 'door' || o.what === 'gate';
  if (o.what !== 'open') {
    kit.material = coat;
    kit.quad(at(l, o.y, 0), at(l, top, 0), at(l, top, deep), at(l, o.y, deep), along); kit.quad(at(r, o.y, 0), at(r, top, 0), at(r, top, deep), at(r, o.y, deep), along.clone().negate());
    kit.quad(at(l, top, 0), at(r, top, 0), at(r, top, deep), at(l, top, deep), DOWN); kit.quad(at(l, o.y, 0), at(r, o.y, 0), at(r, o.y, deep), at(l, o.y, deep), UP);
    kit.material = door ? 'door' : 'dark'; f.panel(l, r, o.y, top, door ? deep + 0.1 : deep);
  }
  if (detail > 0) return;
  kit.material = 'timber'; f.block(l - 0.16, r + 0.16, top, top + 0.17, 0, 0.035);
  if (door) {
    kit.material = 'dark'; for (const u of o.what === 'gate' ? [o.u, o.u - o.half * 0.5, o.u + o.half * 0.5] : [o.u - o.half * 0.34, o.u + o.half * 0.34]) f.panel(u - 0.012, u + 0.012, o.y + 0.03, top, deep + 0.11);
    kit.material = 'timber'; for (const y of [o.y + o.h * 0.22, o.y + o.h * 0.74]) f.panel(l + 0.05, r - 0.05, y - 0.06, y + 0.06, deep + 0.125);
    const drop = o.y - (land?.(o.u, 0.5) ?? o.y), n = Math.min(14, Math.max(1, Math.ceil(drop / 0.2)));
    kit.material = 'stone'; for (let i = 0; i < n; i++) f.block(l - 0.14, r + 0.14, o.y - drop - 0.5, o.y - 0.02 - i * drop / n, i * 0.29, (i + 1) * 0.29);
  } else if (o.what === 'slot') {
    kit.material = 'iron'; for (const k of [-0.33, 0.33]) f.panel(o.u + o.half * k - 0.013, o.u + o.half * k + 0.013, o.y, top, -0.12); f.panel(l, r, o.y + o.h / 2 - 0.013, o.y + o.h / 2 + 0.013, -0.115);
  } else if (o.what === 'shutters') {
    kit.material = 'timber'; const w = o.half * 0.98; f.block(l - w - 0.03, l - 0.03, o.y, top, 0.01, 0.05); f.block(r + 0.03, r + w + 0.03, o.y, top, 0.01, 0.05);
  }
}
/** One outer wall: bare uneven stones from its foot to `base`, plaster over them, a painted foot if there is one, and its openings. `lines`: heights where one row of openings ends. */
function wall(f: Facade, half: number, foot: number, base: number, top: number, coat: string, holes: Hole[], detail: Detail, o: { stone?: string; red?: number; lines?: number[]; land?: (u: number, d: number) => number } = {}) {
  const { kit } = f, { stone = STONE, red = 0, lines = [] } = o, seen = detail < 2 ? holes : [];
  kit.material = stone; cut(f, -half, half, foot, base, seen);
  const rows = [base, ...(red && detail === 0 ? [base + red] : []), ...lines.filter((y) => y > base + red + 0.01 && y < top), top];
  for (let i = 1; i < rows.length; i++) { kit.material = red && detail === 0 && i === 1 ? 'red' : coat; cut(f, -half, half, rows[i - 1], rows[i], seen); }
  for (const it of seen) fill(f, it, coat, detail, o.land);
  // (the plaster stands out over the stones under it)
  if (detail === 0) { kit.material = red ? 'red' : coat; let from = -half; for (const it of [...seen.filter((q) => q.y < base && q.y + q.h > base).sort((a, b) => a.u - b.u), { u: half, half: 0 }]) { const to = it.u - it.half; if (to > from) f.block(from, to, base, base + 0.05, 0, 0.03); from = it.u + it.half; } }
}
/** A tiled roof of two slopes and the row of cover tiles on its ridge; how high the ridge is. */
function roof(kit: MeshKit, x0: number, x1: number, z0: number, z1: number, eaves: number, along: 'x' | 'z', coat: string, detail: Detail, tile = 'tile', over = OVER) {
  const span = along === 'x' ? z1 - z0 : x1 - x0, ridge = eaves + K * span / 2, e = over * 0.6;
  kit.material = tile; gable(kit, x0, x1, z0, z1, eaves, ridge, along, over, coat, detail);
  if (detail === 0) { const m = along === 'x' ? (z0 + z1) / 2 : (x0 + x1) / 2; kit.material = 'tilePale'; if (along === 'x') crate(kit, x0 - e, x1 + e, ridge - 0.07, ridge + 0.09, m - 0.11, m + 0.11, 'fbrlt'); else crate(kit, m - 0.11, m + 0.11, ridge - 0.07, ridge + 0.09, z0 - e, z1 + e, 'fbrlt'); }
  return ridge;
}
/** A roof of one slope, .14 thick: a, b its upper edge, c, d the lower one below b and a. */
function slope(kit: MeshKit, a: V3, b: V3, c: V3, d: V3, detail: Detail, tile = 'tile') {
  const low = (p: V3) => v3(p.x, p.y - 0.14, p.z), out = c.clone().sub(b).setY(0), side = b.clone().sub(a).setY(0);
  kit.material = tile; kit.quad(a, b, c, d, UP);
  if (detail === 2) return;
  kit.material = 'timber'; kit.quad(low(a), low(b), low(c), low(d), DOWN);
  kit.material = tile; kit.quad(d, c, low(c), low(d), out); kit.quad(b, c, low(c), low(b), side); kit.quad(a, d, low(d), low(a), side.negate());
}
/** A column of round bricks under plaster, red to the height of the hand; a square slab on it. */
function pillar(kit: MeshKit, x: number, z: number, y0: number, y1: number, r: number, detail: Detail) {
  if (detail > 0) { kit.material = 'white'; crate(kit, x - r, x + r, y0, y1, z - r, z + r, 'fbrl'); return; }
  const c = y1 - 0.12, m = y0 + (y1 - y0) * 0.36;
  kit.material = 'stone'; crate(kit, x - r * 1.45, x + r * 1.45, y0 - 0.1, y0 + 0.07, z - r * 1.45, z + r * 1.45, 'fbrlt');
  kit.material = 'red'; turned(kit, x, z, [[r * 1.22, y0 + 0.07], [r * 1.18, y0 + 0.15], [r, y0 + 0.2], [r * 0.97, m]], 10);
  kit.material = 'white'; turned(kit, x, z, [[r * 0.97, m], [r * 0.86, c - 0.14], [r * 1.02, c - 0.1], [r * 1.22, c]], 10);
  crate(kit, x - r * 1.35, x + r * 1.35, c, y1, z - r * 1.35, z + r * 1.35, 'fbrld');
}
/** A free wall round a yard, tiled on its top. */
function yardWall(kit: MeshKit, x0: number, x1: number, z0: number, z1: number, foot: number, top: number, detail: Detail, stone = STONE) {
  kit.material = stone; crate(kit, x0, x1, foot, top, z0, z1, detail === 2 ? 'fbrlt' : 'fbrl');
  if (detail === 2) return;
  kit.material = 'tileOld'; crate(kit, x0 - 0.08, x1 + 0.08, top, top + 0.09, z0 - 0.08, z1 + 0.08, 'fbrltd');
}
/** A basin above the ground: its rim, its sides lined with lime and crushed tile, the round bead along the foot of them, water. */
function basin(kit: MeshKit, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, t: number, water: number, detail: Detail, stone = STONE) {
  kit.material = stone; crate(kit, x0, x1, y0 - 0.4, y1, z0, z1, 'fbrl');
  const [a, b, c, d] = [x0 + t, x1 - t, z0 + t, z1 - t];
  kit.material = LIME;
  crate(kit, x0, x1, y1, y1, z0, c, 't'); crate(kit, x0, x1, y1, y1, d, z1, 't'); crate(kit, x0, a, y1, y1, c, d, 't'); crate(kit, b, x1, y1, y1, c, d, 't');
  for (const { f, half } of sides(kit, a, b, c, d, true)) { f.panel(-half, half, y0, y1, 0); if (detail === 0) kit.quad(f.at(-half, y0 + 0.12, 0), f.at(half, y0 + 0.12, 0), f.at(half, y0, 0.12), f.at(-half, y0, 0.12), f.at(0, 1, 1).sub(f.at(0, 0, 0))); }
  if (water > y0) { kit.material = 'water'; crate(kit, a, b, water, water, c, d, 't'); } else crate(kit, a, b, y0, y0, c, d, 't');
}
/** A jar for wine or oil, standing. */
function amphora(kit: MeshKit, x: number, z: number, y: number, k = 1) {
  kit.material = 'clay'; turned(kit, x, z, [[0.04 * k, y], [0.08 * k, y + 0.12 * k], [0.18 * k, y + 0.38 * k], [0.19 * k, y + 0.6 * k], [0.075 * k, y + 0.8 * k], [0.095 * k, y + 0.98 * k], [0.04 * k, y + 0.97 * k]], 7);
}
const lay = (kit: MeshKit, material: string, x0: number, x1: number, z0: number, z1: number, y: number) => { kit.material = material; crate(kit, x0, x1, y, y, z0, z1, 't'); };
/** The land before a face, for the steps of its doors. */
const landBy = (f: Facade, ground: Ground) => (u: number, d: number) => { const p = f.at(u, 0, d); return ground(p.x, p.z); };

// ── the plainer houses ──────────────────────────────────────────────────────────────────────────────────────────────────

/** look.deep: how deep the house is, its yard lies behind; look.floors; look.wall: its plaster; look.yard: see above; look.wing: how wide the wing on the right of the yard is. */
const romanHouse: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, X = w / 2, look = it.look ?? {}, D = Number(look.deep ?? d), floors = Number(look.floors ?? 1), coat = String(look.wall ?? 'plaster'), yard = look.yard as string | undefined;
  const eaves = h - K * D / 2, up = 3.15, foot = footOf(ground, -X, X, -d, 0), wing = Number(look.wing ?? 0), stone = yard === 'slab' ? 'rubbleGrey' : STONE;
  const faces = sides(kit, -X, X, -D, 0), [front, right, back, left] = faces, lines = floors > 1 ? [up] : [];
  // where the yard lies: over the highest land in it, but never over the floor
  const open = [-X, X - wing, -d, -D] as const, level = yard ? Math.min(-0.12, landOver(ground, ...open) + 0.12) : 0, low = level < -2.2;
  const room = (f: Facade, u: number) => landBy(f, ground)(u, 0.2);
  // the street front: a door, small barred windows high up, shutters above
  const holes: Hole[] = [hole('door', Number(look.door ?? 0) * X, 0, 0.55, 2.15)];
  for (const k of [-0.68, -0.3, 0.3, 0.68]) if (Math.abs(k * X - holes[0].u) > 1.5) holes.push(hole('slot', k * X, Math.max(1.95, room(front.f, k * X) + 1.1), 0.27, 0.5));
  if (floors > 1) for (const k of [-0.62, 0, 0.62]) holes.push(hole('shutters', k * X, up + 0.75, 0.36, 0.95));
  wall(front.f, X, foot, 0.5, eaves, coat, holes, detail, { stone, red: look.red ? 0.75 : 0, lines, land: landBy(front.f, ground) });
  // its sides: where the hill stands higher than the floor above, a door leads out there
  for (const { f, half } of [right, left]) {
    const far = f === right.f ? half * 0.62 : -half * 0.62, land = room(f, far), list: Hole[] = [];
    if (floors > 1) list.push(land > up - 0.5 ? hole('door', far, Math.max(up, land + 0.05), 0.48, 1.95) : hole('slot', far, up + 0.8, 0.27, 0.6));
    if (room(f, 0) < 1.2) list.push(hole('slot', 0, 1.95, 0.25, 0.5));
    wall(f, half, foot, 0.35, eaves, coat, list, detail, { stone, lines });
  }
  // the back, over the yard or the slope
  const behind: Hole[] = [], mid = yard && wing ? -(X - wing / 2) + X : 0; // (the back is seen from behind: its right is the left of the front)
  if (yard) behind.push(hole('door', mid + (wing ? 0.6 : 1.9), low ? level : Math.min(0, level + 0.1), 0.52, 2.05));
  if (low) behind.push(hole('slot', mid - 1.4, level + 1.2, 0.3, 0.5));
  for (const k of [-0.55, 0.15, 0.66]) { const u = k * X, y = floors > 1 ? up + 0.75 : 1.1; if (room(back.f, u) < y - 0.3 && !(wing && u < -X + wing + 0.4) && !behind.some((o) => o.y < y + 1 && o.y + o.h > y && Math.abs(o.u - u) < 1.1)) behind.push(hole('shutters', u, y, 0.36, 0.95)); }
  if (floors > 1 && yard) for (const k of [-0.2, 0.75]) if (!(wing && k * X < -X + wing + 0.4)) behind.push(hole('slot', k * X, 1.5, 0.27, 0.6));
  wall(back.f, X, foot, Math.max(yard ? level + 0.3 : -0.1, Math.min(0.2, low ? -0.35 : 0.2)), eaves, coat, behind, detail, { stone, lines: [...(low ? [-0.2] : []), 1.2, ...lines].filter((y, i, all) => all.indexOf(y) === i && !behind.some((o) => o.y < y && o.y + o.h > y)), land: yard ? () => level : landBy(back.f, ground) });
  roof(kit, -X, X, -D, 0, eaves, 'x', coat, detail);
  if (!yard) return;
  // the wing: lower than the house, its roof runs into the wall of it
  if (wing) {
    const x0 = X - wing, e = eaves - 0.9, [, , end, inner] = sides(kit, x0, X, -d, -D), outer = sides(kit, x0, X, -d, -D)[1];
    wall(outer.f, outer.half, foot, 0.35, e, coat, [hole('slot', 0, 1.9, 0.27, 0.5)], detail, { stone });
    wall(end.f, end.half, foot, 0.1, e, coat, [hole('shutters', 0, 1.1, 0.36, 0.95)], detail, { stone });
    wall(inner.f, inner.half, foot, level + 0.3, e, coat, [hole('gate', 0.2, level + 0.02, 1.05, 2.5)], detail, { stone, land: () => level });
    roof(kit, x0, X, -d, -D - 0.02, e, 'z', coat, detail);
  }
  // the terrace: a wall that holds it up, a floor, a low wall on it
  const x1 = X - wing, t = 0.45, top = level + 0.95;
  lay(kit, yard === 'pebble' ? 'cobbles' : yard === 'slab' ? 'limeGrey' : 'paving', -X, x1, -d, -D, level);
  yardWall(kit, -X, x1, -d, -d + t, foot, top, detail, stone); yardWall(kit, -X, -X + t, -d + t, -D, foot, top, detail, stone); if (!wing) yardWall(kit, X - t, X, -d + t, -D, foot, top, detail, stone);
  if (detail === 2) return;
  if (yard === 'tank') {
    // against the outer wall of the yard; the rain of the roof runs into it by a channel of cover tiles
    basin(kit, -X + 0.9, -X + 5.3, -d + 0.75, -d + 3.75, level, level + 1.05, 0.42, level + 0.8, detail);
    if (detail === 0) { kit.material = 'tileOld'; crate(kit, -X + 3, -X + 3.24, level + 1.12, level + 1.24, -d + 3.3, -D, 'fbrlt'); kit.material = 'stone'; crate(kit, -X + 2.95, -X + 3.29, level, level + 1.12, -D - 0.7, -D - 0.36, 'fbrl'); }
  } else if (detail === 0) {
    const z = -D - 0.42, x = yard === 'pebble' ? -X + 0.95 : X - 2.2;
    for (let i = 0; i < 6; i++) amphora(kit, x + i * 0.42, z - (i % 2) * 0.2, level, 0.95 + (i % 3) * 0.05);
  }
};

// ── before the Old Cathedral: the house over a cellar ───────────────────────────────────────────────────────────────────

const cellarDomus: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, X = w / 2, D = 6.4, wing = 4.4, eaves = h - K * D / 2, foot = footOf(ground, -X, X, -d, 0), coat = 'plaster';
  const [front, right, back, left] = sides(kit, -X, X, -D, 0), under = -2.05, level = Math.min(-0.1, landOver(ground, -X, X - wing, -d, -D) + 0.12);
  // the street climbs along the front: the door is at its upper end, and the cellar lies under the lower one, 5 m wide between its walls, open to the north-west
  const low = (f: Facade) => (u: number) => landBy(f, ground)(u, 0.2);
  const list = [hole('door', X * 0.62, 0, 0.65, 2.35)]; for (const k of [-0.76, -0.42, -0.08, 0.24]) list.push(hole('slot', k * X, 2, 0.28, 0.55)); for (const k of [-0.62, -0.2]) if (low(front.f)(k * X) < -1.05) list.push(hole('slot', k * X, -0.75, 0.3, 0.36));
  wall(front.f, X, foot, 0.12, eaves, coat, list, detail, { red: 0.95, land: () => 0 });
  // the steps go up along the wall from the higher end, so as to leave the street its width
  if (detail < 2) {
    const u = list[0].u, rise = 0.2, end = (n: number) => u + 0.75 + n * 0.28; let n = 1; while (n < 8 && -(n + 1) * rise > landBy(front.f, ground)(end(n), 0.4) + 0.02) n++;
    kit.material = 'stone'; front.f.block(u - 0.75, u + 0.75, foot, 0, 0, 0.85);
    for (let i = 0; i < n; i++) front.f.block(end(i), end(i + 1), foot, -(i + 1) * rise, 0, 0.85);
  }
  wall(right.f, right.half, foot, 0.35, eaves, coat, [hole('slot', 0, 2, 0.28, 0.55)], detail, {});
  wall(back.f, X, foot, level + 0.3, eaves, coat, [hole('door', 1.2, Math.min(0, level + 0.15), 0.6, 2.2), hole('slot', 5.2, 1.9, 0.28, 0.55)], detail, { red: 0.8, land: () => level });
  const way: Hole = hole('open', 0.2, under, 1.1, 1.8);
  wall(left.f, left.half, foot, 0.12, eaves, coat, [way, hole('shutters', 0.2, 1.1, 0.42, 1)], detail, {});
  if (detail < 2) {
    // one looks in: the plastered walls, the floor of brick tiles, the rock at the end (how long it was is not known: here as far as the land drawn stays under its floor)
    const x0 = -X, x1 = -X + 3.9, z0 = -D + 0.7, z1 = -0.7, c = under + 1.95; kit.material = 'white';
    crate(kit, x0, x1, under, c, z0, z0, 'f'); crate(kit, x0, x1, under, c, z1, z1, 'b'); lay(kit, 'brick', x0 + 0.02, x1, z0, z1, under + 0.02);
    kit.material = 'soffit'; crate(kit, x1, x1, under, c, z0, z1, 'l'); kit.material = 'timber'; crate(kit, x0, x1, c, c, z0, z1, 'd');
    const zc = -D / 2 + way.u; lay(kit, 'stone', x0 - 0.04, x0 + 0.02, zc - way.half, zc + way.half, under + 0.02); kit.material = STONE; for (const [a, b] of [[z0, zc - way.half], [zc + way.half, z1]]) crate(kit, x0 + 0.02, x0 + 0.02, under, c, a, b, 'r');
    if (detail === 0) { for (let i = 0; i < 6; i++) amphora(kit, x0 + 0.75 + i * 0.46, z0 + 0.3, under + 0.02); kit.material = 'stone'; const down = under - landBy(left.f, ground)(way.u, 0.3); for (let i = 0; i < Math.max(1, Math.ceil(down / 0.2)); i++) left.f.block(way.u - way.half - 0.1, way.u + way.half + 0.1, under - Math.max(0, down) - 0.4, under - i * 0.2, i * 0.28, (i + 1) * 0.28); }
  }
  roof(kit, -X, X, -D, 0, eaves, 'x', coat, detail);
  // behind: a small court with its columns, and a wing
  const x1 = X - wing, e = eaves - 1, wide = sides(kit, x1, X, -d, -D);
  wall(wide[1].f, wide[1].half, foot, 0.35, e, coat, [], detail); wall(wide[2].f, wide[2].half, foot, 0.35, e, coat, [hole('slot', 0, 1.9, 0.28, 0.5)], detail);
  wall(wide[3].f, wide[3].half, foot, level + 0.3, e, 'white', [hole('door', 0.3, Math.min(0, level + 0.15), 0.55, 2.1)], detail, { red: 0.8, land: () => level });
  roof(kit, x1, X, -d, -D - 0.02, e, 'z', coat, detail);
  lay(kit, LIME, -X, x1, -d, -D, level); yardWall(kit, -X, x1, -d, -d + 0.45, foot, level + 2.1, detail); yardWall(kit, -X, -X + 0.45, -d + 0.45, -D, foot, level + 2.1, detail);
  const zp = -D - 1.9, head = level + 2.5;
  slope(kit, v3(-X, head + 1.05, -D), v3(x1, head + 1.05, -D), v3(x1, head + 0.1, zp - 0.35), v3(-X, head + 0.1, zp - 0.35), detail);
  if (detail === 2) return;
  kit.material = 'timber'; crate(kit, -X + 0.1, x1, head - 0.12, head + 0.1, zp - 0.13, zp + 0.13, 'fbrld');
  for (let i = 0; i < 4; i++) pillar(kit, -X + 0.75 + i * (x1 + X - 1.15) / 3, zp, level, head - 0.12, 0.2, detail);
};

// ── in the college of the Trinity: the house with the painted room ──────────────────────────────────────────────────────

const paintedDomus: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, X = w / 2, a = 4.8, porch = 1.35, eaves = h - K * a / 2, foot = footOf(ground, -X, X, -d, 0), coat = 'white';
  const faces = sides(kit, -X, X, -d, 0), court = sides(kit, -X + a, X - a, -d + a, -a, true), level = Math.max(0.05, landOver(ground, -X + a, X - a, -d + a, -a) + 0.1, landOver(ground, -X + 0.2, -X + 4, -7.3, -2.7) + 0.3);
  const turn = Math.sign(faces[3].f.at(1, 0, 0).z - faces[3].f.at(0, 0, 0).z), room = hole('open', turn * (d / 2 - 5), level, 1.75, 2.55);
  for (const [i, { f, half }] of faces.entries()) {
    const land = landBy(f, ground), list: Hole[] = i === 0 ? [hole('door', X * 0.55, 0, 0.75, 2.6)] : i === 3 ? [room] : [];
    for (let u = -half + 2; u < half - 1.5; u += 3.3) if (!list.some((o) => Math.abs(o.u - u) < o.half + 0.9)) list.push(i === 2 ? hole('shutters', u, 1.1, 0.42, 1.05) : hole('slot', u, Math.max(2.1, land(u, 0.2) + 1.2), 0.28, 0.55));
    wall(f, half, foot, 0.35, eaves, coat, list, detail, { red: i === 0 ? 0.9 : 0, land });
  }
  if (detail === 0) { const { f } = faces[0], u = X * 0.55; kit.material = 'stone'; for (const s of [-1, 1]) f.block(u + s * 1.02 - 0.17, u + s * 1.02 + 0.17, 0, 2.8, 0, 0.13); f.block(u - 1.4, u + 1.4, 2.8, 3.06, 0, 0.24); }
  const box = (n: number): [number, number][] => [[-X + n, -d + n], [X - n, -d + n], [X - n, -n], [-X + n, -n]], inner = a + porch + 0.3, low = h - K * (a / 2 + porch + 0.3);
  kit.material = 'tile'; ringRoof(kit, box(-OVER), box(a / 2), box(inner), eaves - K * OVER, h, low, detail);
  // the painted room is open to a garden on the uphill side through a wide opening, two steps up (guess: where it looked is not known; so its walls can be seen)
  const rooms = [court[0], court[1], court[2], court[3]];
  for (const [i, { f, half }] of rooms.entries()) {
    const list = half > 3 ? [hole('door', -half * 0.5, level, 0.5, 2.1), hole('door', half * 0.45, level, 0.5, 2.1)] : [hole('door', i === 1 ? 0.4 : -0.4, level, 0.5, 2.1)];
    wall(f, half, level - 0.3, level, eaves, 'white', list, detail, { red: 0.9 });
  }
  if (detail < 2) {
    const { f } = faces[3], deep = -3.9, l = room.u - 2.3, r = room.u + 2.3, top = level + 3, side = f.at(1, 0, 0).sub(f.at(0, 0, 0));
    kit.material = 'red'; f.panel(l, r, level, top, deep); kit.quad(f.at(l, level, -0.02), f.at(l, top, -0.02), f.at(l, top, deep), f.at(l, level, deep), side); kit.quad(f.at(r, level, -0.02), f.at(r, top, -0.02), f.at(r, top, deep), f.at(r, level, deep), side.clone().negate());
    kit.material = LIME; for (const [p, q, z0, z1] of [[l, r, -0.02, deep], [room.u - room.half, room.u + room.half, 0.05, -0.02]]) kit.quad(f.at(p, level + 0.02, z0), f.at(q, level + 0.02, z0), f.at(q, level + 0.02, z1), f.at(p, level + 0.02, z1), UP); kit.material = 'timber'; kit.quad(f.at(l, top, 0), f.at(r, top, 0), f.at(r, top, deep), f.at(l, top, deep), DOWN);
    if (detail === 0) { const drop = Math.max(0.2, level - landBy(f, ground)(room.u, 0.5)), n = Math.min(6, Math.ceil(drop / 0.2)); kit.material = 'stone'; for (let i = 0; i < n; i++) f.block(room.u - room.half - 0.1, room.u + room.half + 0.1, level - drop - 0.5, level - i * drop / n, i * 0.3, (i + 1) * 0.3); }
    // yellow bands and the thin white line that makes the corners of a frame; how the fields went on is not known
    if (detail === 0) for (const [m, e, z] of [['yellow', 0.055, 0.012], ['white', 0.011, 0.02]] as const) {
      const k = m === 'white' ? 0.16 : 0, y0 = level + 0.75 + k, y1 = top - 0.45 - k; kit.material = m;
      for (const [p, q] of [[l + 0.12, room.u - 0.06], [room.u + 0.06, r - 0.12]]) { const [b, c] = [p + k, q - k]; for (const y of [y0, y1]) f.panel(b, c, y - e, y + e, deep + z); for (const u of [b, c]) f.panel(u - e, u + e, y0, y1, deep + z); }
    }
  }
  lay(kit, LIME, -X + a, X - a, -d + a, -a, level);
  if (detail === 2) return;
  const px = X - a - porch, p0 = -d + a + porch, p1 = -a - porch;
  for (const x of [-px, px]) for (const z of [p0, p1]) pillar(kit, x, z, level, low - 0.24, 0.19, detail);
  if (detail === 0) { kit.material = 'timber'; for (const z of [p0, p1]) crate(kit, -px - 0.2, px + 0.2, low - 0.24, low - 0.02, z - 0.12, z + 0.12, 'fbrld'); for (const x of [-px, px]) crate(kit, x - 0.12, x + 0.12, low - 0.24, low - 0.02, p0, p1, 'rld'); }
  basin(kit, -px + 0.45, px - 0.45, p0 + 0.3, p1 - 0.3, level + 0.02, level + 0.28, 0.24, level + 0.18, detail, 'stone');
};

// ── under the Pátio das Escolas ─────────────────────────────────────────────────────────────────────────────────────────
// The plan of the dig (C, fig. 2.1, 18 dots to the metre, north on its right) laid with its middle on the middle of the house: x = (down the page - 485) / 18, z = -8 - (across - 135) / 18.
// Dug up are x -12 … 12, z -24 … -8. South of that the rooms on the street, north of it the garden: guesses.

const aeminiumDomus: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, X = w / 2, foot = footOf(ground, -X, X, -d, 0), coat = 'ochre', W = -5.5, E = 2.6, S = -8, M = -12.7, N = -24;
  const main = h - K * -S / 2, wallTop = 2.7, at = (x0: number, x1: number, z0: number, z1: number) => Math.max(0.04, landOver(ground, x0, x1, z0, z1) + 0.1);
  const court = at(W, E, N, S), west = at(-X, W, M, S), work = at(-X, W, N, M), garden = at(-X, X, -d, N) + 0.1;
  // the rooms on the street
  const [front, right, back, left] = sides(kit, -X, X, S, 0), list = [hole('gate', 0, 0, 0.9, 2.75)]; for (const k of [-0.86, -0.66, -0.46, -0.25, 0.25, 0.46, 0.66, 0.86]) list.push(hole('slot', k * X, 2.3, 0.3, 0.6));
  wall(front.f, X, foot, 0.3, main, coat, list, detail, { red: 0.95, land: landBy(front.f, ground) });
  if (detail === 0) { const { f } = front; kit.material = 'stone'; for (const s of [-1, 1]) { f.block(s * 1.25 - 0.2, s * 1.25 + 0.2, 0, 3, 0, 0.16); f.block(s * 1.25 - 0.26, s * 1.25 + 0.26, 2.78, 3, 0, 0.21); } f.block(-1.65, 1.65, 3, 3.3, 0, 0.28); }
  for (const { f, half } of [right, left]) wall(f, half, foot, 0.3, main, coat, [hole('slot', -half * 0.45, 2.3, 0.3, 0.6), hole('slot', half * 0.45, 2.3, 0.3, 0.6)], detail, { red: 0.95 });
  wall(back.f, X, 0, 0.05, main, 'white', [hole('door', 1.4, court, 0.6, 2.2), hole('door', 8.6, west, 0.5, 2.1)], detail, { red: 1 });
  roof(kit, -X, X, S, 0, main, 'x', coat, detail);
  // the outer walls of the yards behind them
  const t = 0.5; yardWall(kit, -X, -X + t, -d, S, foot, wallTop, detail); yardWall(kit, X - t, X, -d, N, foot, wallTop, detail); yardWall(kit, -X + t, X - t, -d, -d + t, foot, wallTop, detail);
  // west: over the cistern an open floor of lime and crushed tile with a small basin; the round end of the cistern shows under it on the west, where it is let out
  lay(kit, LIME, -X + t, W, M, S, west); if (detail < 2) basin(kit, -8.9, -6.5, -11.6, -9.4, west + 0.01, west + 0.3, 0.22, west + 0.2, detail, 'stone');
  if (detail === 0) { kit.material = 'stone'; crate(kit, -10.95, -10.05, west, west + 0.55, -10.95, -10.05, 'fbrl'); for (const [x0, x1, z0, z1] of [[-10.95, -10.05, -10.95, -10.77], [-10.95, -10.05, -10.23, -10.05], [-10.95, -10.77, -10.77, -10.23], [-10.23, -10.05, -10.77, -10.23]]) crate(kit, x0, x1, west + 0.55, west + 0.55, z0, z1, 't'); lay(kit, 'dark', -10.77, -10.23, -10.77, -10.23, west + 0.3); }
  // the floor of mosaic, open to the court between columns as the walk of a peristyle: one of the two readings of the authors, the other is a dining room
  const tesserae: [string, number][] = [['white', 0], ['limeDark', 0.32], ['white', 0.42], ['red', 0.72], ['white', 0.8]];
  lay(kit, 'white', W, E, M, S, court);
  if (detail === 0) {
    for (const [i, [m, n]] of tesserae.slice(1).entries()) lay(kit, m, W + n, E - n, M + n, S - n, court + 0.004 * (i + 1));
    for (let i = 0; i < 9; i++) { const x = W + 1.35 + i * 0.675; for (let j = 0; j < 4; j++) { const z = M + 1.3 + j * 0.7, m = (i + j) % 3 === 0 ? 'blue' : (i + j) % 3 === 1 ? 'yellow' : 'red', y = court + 0.022; kit.material = m; kit.quad(v3(x - 0.24, y, z), v3(x, y, z - 0.24), v3(x + 0.24, y, z), v3(x, y, z + 0.24), UP); } }
  }
  const head = court + 2.75; slope(kit, v3(W, head + 1.9 * 0.98, S), v3(E, head + 1.9 * 0.98, S), v3(E, head - 0.1, M - 0.4), v3(W, head - 0.1, M - 0.4), detail);
  if (detail < 2) { kit.material = 'timber'; crate(kit, W, E, head - 0.26, head - 0.02, M + 0.02, M + 0.3, 'fbd'); for (let i = 0; i < 4; i++) pillar(kit, W + 0.35 + i * (E - W - 0.7) / 3, M + 0.16, court, head - 0.26, 0.2, detail); }
  // the open court, and in it the kitchen: a hearth of bricks and turned tiles, the floor about it burnt (whether a roof stood over it is not told: here none)
  lay(kit, 'earth', W, E, N, M, court);
  if (detail === 0) {
    lay(kit, 'bedEarth', -4.6, -0.3, -20.9, -16.2, court + 0.01); kit.material = 'brick'; crate(kit, -3.5, -1.2, court, court + 0.2, -19.1, -17.4, 'fbrlt'); lay(kit, 'tilePale', -3.36, -1.34, -18.96, -17.54, court + 0.21); lay(kit, 'dark', -2.9, -1.9, -18.6, -17.9, court + 0.22);
    kit.material = 'stone'; turned(kit, -0.4, -21.7, [[0.36, court], [0.36, court + 0.2], [0.3, court + 0.24], [0.12, court + 0.42], [0.02, court + 0.42]], 10);
  }
  // the press: a shed of its own north of the cistern, its wide door on the court; its mill
  const shed = sides(kit, -X, W, N, M), se = 3.4;
  for (const [i, { f, half }] of shed.entries()) wall(f, half, i === 1 ? court - 0.3 : foot, i === 1 ? court + 0.35 : work + 0.35, se, i === 1 ? 'white' : 'plaster', i === 1 ? [hole('gate', 3.6, court + 0.02, 1.15, 2.4)] : i === 3 ? [hole('slot', 0, 2.2, 0.28, 0.45)] : [], detail);
  roof(kit, -X, W, N, M, se, 'z', 'plaster', detail, 'tileOld');
  if (detail === 0) { kit.material = 'stoneOld'; turned(kit, W + 0.95, -23.1, [[0.62, court], [0.62, court + 0.12], [0.5, court + 0.16], [0.22, court + 0.78], [0.02, court + 0.78]], 12); }
  // the bath, in the east: a big room on the south, a small one, the heated one on the north under a vault with the flues of its walls, its fire outside
  const Z = -19.4, be = 3.5, warm = sides(kit, E, X, Z, S), hot = sides(kit, E, X, N, Z);
  wall(warm[1].f, warm[1].half, foot, 0.3, be, coat, [hole('slot', -2.6, 2.3, 0.34, 0.55), hole('slot', 2.2, 2.3, 0.34, 0.55)], detail, { red: 0.95 });
  wall(warm[3].f, warm[3].half, court - 0.3, court + 0.05, be, 'white', [hole('door', -1.6, court, 0.5, 2.05)], detail, { red: 1, land: () => court });
  roof(kit, E, X, Z, S, be, 'z', coat, detail);
  wall(hot[1].f, hot[1].half, foot, 0.3, 2.9, coat, [], detail, { red: 0.95 }); wall(hot[3].f, hot[3].half, court - 0.3, court + 0.05, 2.9, 'white', [], detail, { red: 1 });
  wall(hot[2].f, hot[2].half, foot, garden + 0.5, 2.9, 'plaster', [hole('slot', -2.4, garden + 0.02, 0.38, 0.62)], detail);
  const n = detail === 0 ? 10 : 6, hx = (X - E) / 2, mx = (X + E) / 2, rise = 1.75, arc = (i: number): [number, number] => { const v = Math.PI * i / n; return [mx - Math.cos(v) * (hx + 0.12), 2.9 + Math.sin(v) * rise]; };
  for (let i = 0; i < n; i++) { const [p, q] = [arc(i), arc(i + 1)]; kit.material = 'tile'; kit.quad(v3(p[0], p[1], N - 0.12), v3(q[0], q[1], N - 0.12), v3(q[0], q[1], Z), v3(p[0], p[1], Z), v3((p[0] + q[0]) / 2 - mx, 1, 0)); kit.material = 'plaster'; kit.tri(v3(mx, 2.9, N - 0.12), v3(p[0], p[1], N - 0.12), v3(q[0], q[1], N - 0.12), v3(0, 0, -1)); }
  if (detail === 0) { kit.material = 'brick'; for (const x of [E + 1.4, X - 1.4]) for (const z of [N + 1, Z - 1]) crate(kit, x - 0.16, x + 0.16, 3.2, 4.75, z - 0.16, z + 0.16, 'fbrlt'); const fx = mx + 2.4; kit.material = 'brick'; for (const s of [-1, 1]) crate(kit, fx + s * 0.62 - 0.2, fx + s * 0.62 + 0.2, garden, garden + 0.95, N - 1.1, N, 'fbrlt'); lay(kit, 'stoneDark', fx - 0.42, fx + 0.42, N - 1.1, N, garden + 0.02); kit.material = 'timberPale'; for (let i = 0; i < 4; i++) crate(kit, fx + 1.3, fx + 2.5, garden + i * 0.17, garden + i * 0.17 + 0.14, N - 1.1 - i * 0.02, N - 0.25, 'fbrlt'); }
  // the garden: a walk along the house, beds, a pool
  lay(kit, 'earth', -X + t, X - t, -d + t, N, garden);
  if (detail < 2 && Math.abs(garden - court) > 0.01) { kit.material = 'stone'; crate(kit, W, E, Math.min(garden, court) - 0.1, Math.max(garden, court), N - 0.16, N + 0.16, 'fbt'); }
  const gz = N - 2, gh = garden + 2.5; slope(kit, v3(-X + t, gh + 0.85, N + 0.02), v3(E, gh + 0.85, N + 0.02), v3(E, gh - 0.05, gz - 0.35), v3(-X + t, gh - 0.05, gz - 0.35), detail);
  if (detail === 2) return;
  kit.material = 'timber'; crate(kit, -X + t, E, gh - 0.24, gh, gz - 0.13, gz + 0.13, 'fbrd'); for (let i = 0; i < 6; i++) pillar(kit, -X + t + 0.4 + i * (E + X - t - 0.8) / 5, gz, garden, gh - 0.24, 0.18, detail);
  basin(kit, -4.4, 1.2, -d + 2.2, -d + 4.6, garden + 0.01, garden + 0.36, 0.3, garden + 0.26, detail, 'stone');
  if (detail === 0) { kit.material = 'hedge'; for (const [x0, x1] of [[-X + 1.3, -5.4], [2.4, X - 1.3]]) for (const [z0, z1] of [[-d + 1.4, -d + 3.2], [-d + 4, -d + 5.7]]) crate(kit, x0, x1, garden, garden + 0.5, z0, z1, 'fbrlt'); }
};

export const ROMAN_HOUSES: Record<string, Builder> = { romanHouse, cellarDomus, paintedDomus, aeminiumDomus };
