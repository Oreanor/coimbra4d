// Piers from their outlines: OSM's man_made=pier, which the tiles carry as transportation
// polygons of class "pier". (The lines of that class either run round the same outline or are the
// walkways of a marina: they are not drawn, so nothing is drawn twice.)
//
// One rule for every pier, from a boat's mooring to a fairground on the sea: over land the deck
// lies on the ground, and from the shoreline on it goes gently up (or down from a high bank) to
// its own height over the water and stands there on piles. That height is a field on a grid eight
// times finer than the terrain's and nested in it, with the same diagonals, so on dry land it is
// the ground itself. Everything put on the ground asks for this field (roads, paths, bridge
// landings, houses), so it all comes to stand on the deck without a rule of its own.

import earcut from 'earcut';
import { classifyRings, type VectorTile } from '@mapbox/vector-tile';
import { clipHalf, clipSegment } from './groundVector.ts';
import { partTop } from './buildingForm.ts';
import { outlinesOf } from './tileReader.ts';

type Pt = [number, number];
type RGB = [number, number, number];
type Corner = [number, number, number, number];

/** cells of the deck's height field along one terrain cell */
export const PIER_PARTS = 8;
/** the planks over the field: under the paths' and roads' own asphalt, over the ground */
export const PIER_TOP = 0.09;
/** Paving tag of the planks (materials.ts): red holds their direction, 0…255 for half a turn. */
export const PLANKS = 249;

/** height of a deck over the water, out from the shore (m): of a pier people walk on, and of a mooring */
const DECK = 3, MOORING = 1.2;
/** a raft with no land near, smaller than this (m²), lies this high (m) */
const RAFT_AREA = 600, RAFT = 0.8;
/** slopes of the deck from the shore: up from a low one, down from a high one */
const CLIMB = 0.05, DROP = 0.08, GANGWAY = 0.15;
/** a bank this much (m) over the deck is a cliff: the deck ends at its foot instead of climbing it */
const CLIFF = 3.5;
/** no planks lie on a bank steeper than this: there the bank itself is seen */
const STEEP = 0.6;
/** the shore has no say farther than this (m) */
const REACH = 100;
/** the lowest a deck lies over the water (m) */
const LOWEST = 0.35;
/** Land under a pier this far (m) below the water beside it is the sea bed of the height data: the map calls the pier itself land. */
const SUNK = 0.2;
/** a pier narrower than this on the average (m) is a mooring: a beam along its edge, no railing */
const NARROW = 6;

/** A "house" that shares this much of its outline with the pier, and the pier with it, is the pier
 * itself mapped as a building, as long as it is no thicker (m) than a deck or a storey under one. */
const SAME = 0.9, THICK = 6;

/** Outlines of one pier meet this roughly (m) on the map: planks go over the seam, and no railing stands in it. */
const SEAM = 1.2;

const RAIL = 1.05, BEAM = 0.28;
/** what stops a car, whatever is drawn there (m over the planks) */
const GUARD = 0.75, GUARD_WIDTH = 0.3;
const FASCIA = 0.45;
const POST_STEP = 2.6, PILE_STEP = 6;

const TIMBER: RGB = [112, 88, 66];
const PILE: RGB = [88, 72, 57];
const RAILING: RGB = [226, 222, 211];

type Piece = {
  id: number;
  own: boolean;
  rings: Pt[][];
  box: [number, number, number, number];
  /** m² and m, without the cuts at a tile's edge */
  area: number; round: number;
  /** the group of touching pieces it is of */
  group: number;
};
type Group = { deck: number; /** of the water round it */ level: number; mooring: boolean; shore: [number, number, number][];
  /** nodes on a cliff's edge: the deck runs into its foot at this height */
  feet: Map<number, number>; planks: number };

export type PierSource = { vt: VectorTile; dx: number; dy: number };
export type PierWorld = {
  span: number;
  /** terrain cells along the tile */
  grid: number;
  toMerc: number;
  /** the ground as drawn, on dry land and up to the shoreline */
  driveAt: (x: number, z: number) => number;
  waterAt: (x: number, z: number) => number | null;
};
export type PierMesh = {
  tri(a: Pt, b: Pt, c: Pt, y: number, rgb: RGB): void;
  quad(corners: Corner[], rgb: RGB, facing?: 'up' | 'down'): void;
  bridgeSolids: number[];
  /** the planks are the ground here: what is laid while this is on can be driven on */
  captureSurface: boolean;
};
/** A line that goes onto a pier or off it: x0, z0, x1, z1, half width; `bridge`: high up it does not count. */
export type PierWay = { line: Pt[]; half: number; bridge: boolean };

/** What the piers of a tile take over from its houses, by the parts' ids. */
export type PierHouses = {
  /** the pier itself, drawn as a building: left out */
  decks: Set<string>;
  /** what stands on such a building: its heights are counted from the deck, this much (m) lower */
  lower: Map<string, number>;
};

export type Piers = {
  /** the height the ground is raised to here (m), or null away from every pier */
  at: (x: number, z: number) => number | null;
  /** on a pier's outline or inside it */
  over: (x: number, z: number) => boolean;
  /** is anything of a pier in this terrain cell */
  fine: (ci: number, cj: number) => boolean;
  /** a line that lies on piers from end to end: its bridge is the pier */
  carries: (line: Pt[]) => boolean;
  /** draw the piers of this tile */
  build: (mesh: PierMesh, ways: readonly PierWay[], lite: boolean) => void;
  houses: (vt: VectorTile) => PierHouses;
  /** does this tile hold a part of one */
  own: boolean;
};

function readPieces(sources: readonly PierSource[], span: number, toMerc: number): Piece[] {
  const out: Piece[] = [];
  for (const { vt, dx, dy } of sources) {
    const layer = vt.layers.transportation;
    if (!layer) continue;
    const k = span / layer.extent;
    for (let i = 0; i < layer.length; i++) {
      const feature = layer.feature(i);
      if (feature.type !== 3 || feature.properties.class !== 'pier') continue;
      for (const polygon of classifyRings(feature.loadGeometry())) {
        let area = 0, round = 0;
        const box: Piece['box'] = [Infinity, Infinity, -Infinity, -Infinity];
        const rings = polygon.map((source, r) => {
          const ring: Pt[] = [];
          for (let j = 0; j + 1 < source.length; j++) {
            const p = source[j], q = source[j + 1];
            if (p.x === q.x && p.y === q.y) continue;
            const a: Pt = [p.x * k + dx * span, p.y * k + dy * span];
            ring.push(a);
            area += (p.x * q.y - q.x * p.y) / 2 * (k / toMerc) ** 2;
            // the tile cut it there: no edge of the pier
            const cut = (u: number, v: number) => u === v && (u < 0 || u > layer.extent);
            if (!cut(p.x, q.x) && !cut(p.y, q.y)) round += Math.hypot(q.x - p.x, q.y - p.y) * k / toMerc;
            if (!r) { box[0] = Math.min(box[0], a[0]); box[1] = Math.min(box[1], a[1]); box[2] = Math.max(box[2], a[0]); box[3] = Math.max(box[3], a[1]); }
          }
          return ring;
        }).filter(ring => ring.length > 2);
        if (rings.length) out.push({ id: Number(feature.id ?? i), own: !dx && !dy, rings, box, area: Math.abs(area), round, group: -1 });
      }
    }
  }
  return out;
}

function inside({ rings, box }: Piece, x: number, z: number) {
  if (x < box[0] || x > box[2] || z < box[1] || z > box[3]) return false;
  let hit = false;
  for (const ring of rings) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j];
    if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
  }
  return hit;
}

function nearEdge({ rings, box }: Piece, x: number, z: number, within: number) {
  if (x < box[0] - within || x > box[2] + within || z < box[1] - within || z > box[3] + within) return false;
  for (const ring of rings) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, az] = ring[j], dx = ring[i][0] - ax, dz = ring[i][1] - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    if (Math.hypot(ax + dx * t - x, az + dz * t - z) <= within) return true;
  }
  return false;
}

/** The piers in and round a tile, or null where there are none. */
export function planPiers(sources: readonly PierSource[], w: PierWorld): Piers | null {
  const { span, grid, toMerc: M } = w;
  const pieces = readPieces(sources, span, M);
  // (a tile's own buffer reaches 30 m out: what is farther only matters to the roads that land on it)
  if (!pieces.length) return null;
  const cell = span / grid / PIER_PARTS, SIDE = 1 << 15;
  // the neighbours' cells too, so counted from a tile further out
  const from = 2 * grid * PIER_PARTS;
  const keyOf = (i: number, j: number) => (j + from) * SIDE + i + from;

  // ---- the cells of every piece, and the pieces that touch ----
  const cells = new Map<number, number>();
  const root = pieces.map((_, i) => i);
  const find = (i: number): number => root[i] === i ? i : root[i] = find(root[i]);
  const mark = (i: number, j: number, piece: number) => {
    const key = keyOf(i, j), other = cells.get(key);
    if (other === undefined) cells.set(key, piece);
    else if (find(other) !== find(piece)) root[find(piece)] = find(other);
  };
  pieces.forEach((piece, n) => {
    // Along the edge a little to either side as well: a corner cut by less than the step is found,
    // and a path that runs along the edge keeps both its sides on the deck.
    for (const ring of piece.rings) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [ax, az] = ring[j], [bx, bz] = ring[i];
      const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / (cell * 0.3)));
      for (let s = 0; s <= steps; s++) {
        const x = ax + (bx - ax) * s / steps, z = az + (bz - az) * s / steps, pad = 0.35 * cell;
        const i1 = Math.floor((x + pad) / cell), j1 = Math.floor((z + pad) / cell);
        for (let cj = Math.floor((z - pad) / cell); cj <= j1; cj++) for (let ci = Math.floor((x - pad) / cell); ci <= i1; ci++) mark(ci, cj, n);
      }
    }
    for (let j = Math.floor(piece.box[1] / cell); j <= piece.box[3] / cell; j++) {
      const z = (j + 0.5) * cell, hits: number[] = [];
      for (const ring of piece.rings) for (let i = 0, k = ring.length - 1; i < ring.length; k = i++) {
        const a = ring[i], b = ring[k];
        if ((a[1] > z) !== (b[1] > z)) hits.push((b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]);
      }
      hits.sort((a, b) => a - b);
      for (let h = 1; h < hits.length; h += 2) for (let i = Math.ceil(hits[h - 1] / cell - 0.5); (i + 0.5) * cell <= hits[h]; i++) mark(i, j, n);
    }
  });
  pieces.forEach((piece, i) => { piece.group = find(i); });
  const cellsOf = new Map<number, [number, number][]>(), coarse = new Set<number>();
  for (const [key, n] of cells) {
    const i = key % SIDE - from, j = Math.floor(key / SIDE) - from;
    const ci = Math.floor(i / PIER_PARTS), cj = Math.floor(j / PIER_PARTS);
    if (ci >= 0 && cj >= 0 && ci < grid && cj < grid) coarse.add(cj * grid + ci);
    const g = find(n), list = cellsOf.get(g);
    if (list) list.push([i, j]); else cellsOf.set(g, [[i, j]]);
  }

  // ---- a group: how high its deck is, and the shore it starts from ----
  const wetAt = (level: number, x: number, z: number) => w.waterAt(x, z) ?? (w.driveAt(x, z) < level - SUNK ? level : null);
  const groups = new Map<number, Group>();
  const groupOf = (g: number): Group => {
    let group = groups.get(g);
    if (group) return group;
    const members = pieces.filter(p => p.group === g);
    const area = members.reduce((s, p) => s + p.area, 0), round = members.reduce((s, p) => s + p.round, 0);
    const mooring = 2 * area < NARROW * round;
    const deck = mooring ? MOORING : DECK;
    // the planks lie across the way most of the outline runs
    let ux = 0, uz = 0;
    for (const { rings } of members) for (const ring of rings) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const dx = ring[i][0] - ring[j][0], dz = ring[i][1] - ring[j][1], d = Math.hypot(dx, dz), a = 2 * Math.atan2(dz, dx);
      ux += Math.cos(a) * d; uz += Math.sin(a) * d;
    }
    // (in steps, so that two tiles which see more and less of a long pier agree)
    const turn = Math.round((Math.atan2(uz, ux) / 2 + Math.PI / 2) / (Math.PI / 24)) % 24;
    const shore: Group['shore'] = [], feet: Group['feet'] = new Map();
    const reach = REACH * M;
    let land = false;
    const list = cellsOf.get(g)!, levels: number[] = [];
    const near = list.filter(([i, j]) => {
      const x = i * cell, z = j * cell;
      if (x < -reach || z < -reach || x > span + reach || z > span + reach) return false;
      const level = w.waterAt(x, z);
      if (level != null) levels.push(level);
      return true;
    });
    const level = levels.sort((a, b) => a - b)[levels.length >> 1] ?? -Infinity;
    for (const [i, j] of near) {
      const x = i * cell, z = j * cell;
      const corners = [[x, z], [x + cell, z], [x, z + cell], [x + cell, z + cell]].map(([u, v]) => ({ u, v, level: wetAt(level, u, v) }));
      const wet = corners.find(c => c.level != null);
      if (!wet) { land = true; continue; }
      for (const { u, v, level } of corners) {
        if (level != null) continue;
        const bank = w.driveAt(u, v) - wet.level!;
        if (bank > deck + CLIFF) feet.set(keyOf(Math.round(u / cell), Math.round(v / cell)), wet.level! + deck);
        else shore.push([u, v, bank]);
      }
    }
    // The land can be farther off than this tile needs to look for its heights.
    land ||= shore.length > 0 || feet.size > 0 || list.some(([i, j], n) => n % 4 === 0 && wetAt(level, (i + 0.5) * cell, (j + 0.5) * cell) == null);
    group = { mooring, shore, feet, level, planks: Math.round(turn * 255 / 24), deck: !land && area < RAFT_AREA ? RAFT : deck };
    groups.set(g, group);
    return group;
  };

  // ---- the height field ----
  const nodes = new Map<number, number>();
  const nodeAt = (g: number, i: number, j: number) => {
    const key = keyOf(i, j) * pieces.length + g;
    let h = nodes.get(key);
    if (h !== undefined) return h;
    const x = i * cell, z = j * cell, water = wetAt(groupOf(g).level, x, z);
    if (water == null) h = groupOf(g).feet.get(keyOf(i, j)) ?? w.driveAt(x, z);
    else {
      const { deck, shore, mooring } = groupOf(g);
      let sum = 0, weight = 0;
      for (const [sx, sz, bank] of shore) {
        const d = Math.hypot(sx - x, sz - z) / M;
        if (d >= REACH) continue;
        const off = bank - deck, length = Math.min(REACH, Math.abs(off) / (off < 0 ? CLIMB : mooring ? GANGWAY : DROP));
        const near = (1 - d / REACH) ** 2 / Math.max(d, 0.01) ** 4;
        if (d < length) sum += off * (1 - d / length) * near;
        weight += near;
      }
      h = water + Math.max(LOWEST, deck + (weight ? sum / weight : 0));
    }
    nodes.set(key, h);
    return h;
  };
  const cellAt = (x: number, z: number): [number, number, number] | null => {
    const i = Math.floor(x / cell), j = Math.floor(z / cell);
    let n = cells.get(keyOf(i, j));
    if (n !== undefined) return [i, j, n];
    // On the line between two cells the one with a deck counts.
    const fi = x / cell - i, fj = z / cell - j;
    const di = fi < 1e-3 ? -1 : fi > 1 - 1e-3 ? 1 : 0, dj = fj < 1e-3 ? -1 : fj > 1 - 1e-3 ? 1 : 0;
    if (!di && !dj) return null;
    for (const [a, b] of [[di, 0], [0, dj], [di, dj]]) if ((a || b) && (n = cells.get(keyOf(i + a, j + b))) !== undefined) return [i + a, j + b, n];
    return null;
  };
  const at = (x: number, z: number) => {
    const found = cellAt(x, z);
    if (!found) return null;
    const [i, j, n] = found, g = pieces[n].group;
    const u = Math.max(0, Math.min(1, x / cell - i)), v = Math.max(0, Math.min(1, z / cell - j));
    const b = nodeAt(g, i + 1, j), c = nodeAt(g, i, j + 1);
    const a = nodeAt(g, i, j), d = nodeAt(g, i + 1, j + 1);
    const h = u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
    // over the foot of a cliff the ground is its top
    const { feet } = groupOf(g);
    return feet.size && [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]].some(([p, q]) => feet.has(keyOf(p, q))) && w.waterAt(x, z) == null
      ? Math.max(h, w.driveAt(x, z)) : h;
  };
  const on = (x: number, z: number, slack: number) => !!cellAt(x, z) && pieces.some(p => inside(p, x, z) || slack > 0 && nearEdge(p, x, z, slack * M));

  const steep = (i: number, j: number) => {
    const hs = [0.02, 0.98].flatMap(u => [0.02, 0.98].map(v => at((i + u) * cell, (j + v) * cell) ?? 0));
    return Math.max(...hs) - Math.min(...hs) > STEEP * cell / M;
  };

  /** the part of the same deck another outline draws already (the map often has a pier and its upper storey) */
  const drawn = () => {
    const own = pieces.filter(p => p.own).sort((a, b) => b.area - a.area || a.id - b.id);
    return own.filter((p, n) => !own.slice(0, n).some(o => o.group === p.group && p.rings[0].every((a, i) => {
      const b = p.rings[0][(i + 1) % p.rings[0].length];
      return [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]].every(([x, z]) => inside(o, x, z) || nearEdge(o, x, z, 0.5 * M));
    })));
  };

  const build: Piers['build'] = (mesh, ways, lite) => {
    const shown = drawn(), half = GUARD_WIDTH * M, capture = mesh.captureSurface;
    // the stretches of the ways by these piers: a few of the tile's thousands
    const crossings: { a: Pt; b: Pt; wide: number }[] = [];
    for (const { line, half: wide, bridge } of ways) {
      const by = (x0: number, z0: number, x1: number, z1: number, pad: number) => shown.some(({ box }) =>
        x1 > box[0] - pad && x0 < box[2] + pad && z1 > box[1] - pad && z0 < box[3] + pad);
      const near: typeof crossings = [];
      for (let n = 1; n < line.length; n++) {
        const a = line[n - 1], b = line[n];
        if (by(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), wide + 2 * M)) near.push({ a, b, wide });
      }
      if (!near.length || bridge && ![line[0], line[line.length - 1]].some(([x, z]) => pieces.some(o => inside(o, x, z) || nearEdge(o, x, z, 8 * M)))) continue;
      crossings.push(...near);
    }
    for (const piece of shown) {
      const { mooring, planks, level } = groupOf(piece.group), waterAt = (x: number, z: number) => wetAt(level, x, z);
      const flat: number[] = [], holes: number[] = [];
      for (const ring of piece.rings) {
        if (flat.length) holes.push(flat.length / 2);
        for (const p of ring) flat.push(...p);
      }
      const ids = earcut(flat, holes, 2), point = (i: number): Pt => [flat[2 * ids[i]], flat[2 * ids[i] + 1]];
      const bare = cellsOf.get(piece.group)!.filter(([i, j]) => i >= 0 && j >= 0 && i < grid * PIER_PARTS && j < grid * PIER_PARTS && steep(i, j));
      const banks = new Set(bare.map(([i, j]) => keyOf(i, j)));
      for (let i = 0; i < ids.length; i += 3) lay([point(i), point(i + 2), point(i + 1)], bare, [planks, PLANKS, 0]);
      mesh.captureSurface = false;
      for (const ring of piece.rings) for (let i = 0; i < ring.length; i++) edge(ring[i], ring[(i + 1) % ring.length], piece, mooring, waterAt, banks);
      mesh.captureSurface = capture;
    }

    /** a face of the deck without the cells of a steep bank */
    function lay(face: Pt[], bare: [number, number][], rgb: RGB) {
      for (let n = 0; n < bare.length; n++) {
        const [x0, z0] = [bare[n][0] * cell, bare[n][1] * cell], x1 = x0 + cell, z1 = z0 + cell;
        const rest: Pt[][] = [];
        let left = face;
        for (const [a, b, c] of [[1, 0, -x0], [-1, 0, x1], [0, 1, -z0], [0, -1, z1]]) {
          if (left.length < 3) break;
          const out = clipHalf(left, -a, -b, -c);
          if (out.length > 2) rest.push(out);
          left = clipHalf(left, a, b, c);
        }
        if (left.length < 3) continue;
        for (const part of rest) lay(part, bare.slice(n + 1), rgb);
        return;
      }
      for (let i = 2; i < face.length; i++) mesh.tri(face[0], face[i - 1], face[i], PIER_TOP, rgb);
    }

    function edge(from: Pt, to: Pt, piece: Piece, mooring: boolean, waterAt: PierWorld['waterAt'], banks: Set<number>) {
      const c = clipSegment(...from, ...to, span);
      if (!c) return;
      const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
      const ux = (to[0] - from[0]) / length, uz = (to[1] - from[1]) / length;
      const start = (c[0] - from[0]) * ux + (c[1] - from[1]) * uz, end = (c[2] - from[0]) * ux + (c[3] - from[1]) * uz;
      if (end - start < 0.05 * M) return;
      const p = (s: number): Pt => [from[0] + ux * s, from[1] + uz * s];
      // which side the deck is on
      const [mx, mz] = p((start + end) / 2), probe = 0.05 * M;
      const side = inside(piece, mx - uz * probe, mz + ux * probe) ? 1 : -1;
      const nx = -uz * side, nz = ux * side;
      // the deck's own creases: its edge follows every one
      const cuts = [start, end];
      const lines = (a: number, d: number) => {
        if (Math.abs(d) < 1e-9) return;
        const lo = Math.min(a + d * start, a + d * end), hi = Math.max(a + d * start, a + d * end);
        for (let n = Math.floor(lo / cell) + 1; n * cell < hi; n++) cuts.push((n * cell - a) / d);
      };
      lines(from[0], ux); lines(from[1], uz); lines(from[0] + from[1], ux + uz);
      // where a road or a path goes on or off, or a bridge begins
      const gates: [number, number][] = [];
      for (const { a: [ax, az], b, wide } of crossings) {
        const bx = b[0] - ax, bz = b[1] - az, l = Math.hypot(bx, bz);
        const det = ux * bz - uz * bx;
        // One that only runs along the edge stays behind the railing.
        if (l < 1e-9 || Math.abs(det) < 0.25 * l) continue;
        const s = ((ax - from[0]) * bz - (az - from[1]) * bx) / det, t = ((ax - from[0]) * uz - (az - from[1]) * ux) / det;
        const slack = 1.5 * M / l;
        if (t < -slack || t > 1 + slack || s < start - wide || s > end + wide) continue;
        const reach = (wide + 0.4 * M) * l / Math.abs(det);
        gates.push([s - reach, s + reach]);
      }
      for (const [a, b] of gates) for (const s of [a, b]) if (s > start && s < end) cuts.push(s);
      cuts.sort((a, b) => a - b);
      /** how far out (mercator m) the next outline of the same deck is met here, 0 where there is none */
      const seam = (s: number) => {
        const [x, z] = p(s);
        for (const out of [SEAM, SEAM / 2, SEAM / 4]) if (pieces.some(o => o !== piece && o.group === piece.group && inside(o, x - nx * out * M, z - nz * out * M))) return out * M;
        return 0;
      };
      const bare = (s: number) => {
        const [x, z] = p(s), out = 0.05 * M;
        return !pieces.some(o => o !== piece && inside(o, x - nx * out, z - nz * out));
      };
      const over = (s: number) => {
        const [x, z] = p(s), out = 0.6 * M;
        const water = waterAt(x - nx * out, z - nz * out);
        if (water == null || seam(s)) return null;
        return at(x, z)! - water;
      };
      for (let n = 1; n < cuts.length; n++) {
        const s0 = cuts[n - 1], s1 = cuts[n], mid = (s0 + s1) / 2;
        if (s1 - s0 < 1e-3 * M) continue;
        if (banks.size) {
          const [x, z] = p(mid);
          if (banks.has(keyOf(Math.floor(x / cell), Math.floor(z / cell)))) continue;
        }
        const wide = seam(mid);
        if (wide && [s0, mid, s1].some(s => bare(s))) {
          const a = p(s0), b = p(s1), c: Pt = [b[0] - nx * wide, b[1] - nz * wide], d: Pt = [a[0] - nx * wide, a[1] - nz * wide];
          mesh.captureSurface = capture;
          const rgb: RGB = [groupOf(piece.group).planks, PLANKS, 0];
          mesh.tri(a, b, c, PIER_TOP, rgb);
          mesh.tri(a, c, d, PIER_TOP, rgb);
          mesh.captureSurface = false;
        }
        const height = over(mid);
        if (height == null || height < 0.2) continue;
        const a = p(s0), b = p(s1), ha = at(...a)!, hb = at(...b)!;
        if (Math.abs(ha - hb) > STEEP * (s1 - s0) / M + 0.1) continue;
        const level = Math.max(waterAt(...a) ?? -Infinity, waterAt(...b) ?? -Infinity);
        // the beam under the planks (a quay wall is there where the edge lies on land)
        if (level > -Infinity) mesh.quad([[...a, ha, -FASCIA], [...b, hb, -FASCIA], [...b, hb, PIER_TOP], [...a, ha, PIER_TOP]], TIMBER);
        if (gates.some(([lo, hi]) => mid > lo && mid < hi)) continue;
        const ai: Pt = [a[0] + nx * half, a[1] + nz * half], bi: Pt = [b[0] + nx * half, b[1] + nz * half];
        // Down to the bed: nothing swims in under the deck and comes up through it.
        const foot = (h: number) => h - height - 12;
        if (!lite) mesh.bridgeSolids.push(...a, ...b, ...bi, ...ai, foot(ha), ha + PIER_TOP + GUARD, foot(hb), hb + PIER_TOP + GUARD, 0);
        if (lite) continue;
        if (mooring) bar(a, b, ha, hb, PIER_TOP, BEAM, 0.2, TIMBER);
        else for (const y of [0.5, RAIL]) bar(a, b, ha, hb, y, y + 0.08, 0.08, RAILING);
      }
      if (lite) return;
      const stands = (s: number) => {
        const height = over(s);
        return height != null && height >= 0.2 && !gates.some(([lo, hi]) => s > lo && s < hi) ? height : null;
      };
      const each = (step: number, inset: number, put: (s: number) => void) => {
        const room = length - 2 * inset * M, count = Math.max(1, Math.round(room / (step * M)));
        if (room <= 0) return;
        for (let n = 0; n <= count; n++) { const s = inset * M + room * n / count; if (s >= start && s < end) put(s); }
      };
      if (!mooring) each(POST_STEP, 0.06, s => { if (stands(s) != null) post(p(s), 0.05, 0.05, at(...p(s))!, 0, RAIL + 0.1, RAILING); });
      each(mooring ? 4 : PILE_STEP, 0.4, s => {
        const [x, z] = p(s), height = over(s);
        if (height == null || waterAt(x, z) == null) return;
        for (const inset of mooring ? [0.3] : [0.5, 5]) {
          const q: Pt = [x + nx * inset * M, z + nz * inset * M];
          if (inset > 1 && (!inside(piece, ...q) || waterAt(...q) == null)) continue;
          post(q, mooring ? 0.12 : 0.2, 0, at(...q)!, -height - 6, 0, PILE);
        }
      });

      function bar(a: Pt, b: Pt, ha: number, hb: number, lo: number, hi: number, width: number, rgb: RGB) {
        const d = width * M, ai: Pt = [a[0] + nx * d, a[1] + nz * d], bi: Pt = [b[0] + nx * d, b[1] + nz * d];
        mesh.quad([[...a, ha, lo], [...b, hb, lo], [...b, hb, hi], [...a, ha, hi]], rgb);
        if (width > 0.1) mesh.quad([[...ai, ha, lo], [...bi, hb, lo], [...bi, hb, hi], [...ai, ha, hi]], rgb);
        mesh.quad([[...a, ha, hi], [...b, hb, hi], [...bi, hb, hi], [...ai, ha, hi]], rgb, 'up');
      }
      function post([x, z]: Pt, wide: number, inset: number, h: number, lo: number, hi: number, rgb: RGB) {
        const cx = x + nx * inset * M, cz = z + nz * inset * M, r = wide * M;
        const ring = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([e, f]): Pt => [cx + (ux * e + nx * f) * r, cz + (uz * e + nz * f) * r]);
        ring.forEach((q, i) => {
          const t = ring[(i + 1) % 4], light = i % 2 ? 0.85 : 1;
          mesh.quad([[...q, h, lo], [...t, h, lo], [...t, h, hi], [...q, h, hi]], [rgb[0] * light, rgb[1] * light, rgb[2] * light]);
        });
        if (hi > 0) mesh.quad(ring.map((q): Corner => [...q, h, hi]), rgb, 'up');
      }
    }
  };

  const houses: Piers['houses'] = vt => {
    const decks: PierHouses['decks'] = new Set(), lower: PierHouses['lower'] = new Map();
    const layer = vt.layers.building, shapes = outlinesOf(vt), own = pieces.filter(p => p.own);
    if (!layer || !shapes || !own.length) return { decks, lower };
    const { polygons, rings, points, xy, boxes } = shapes, k = span / layer.extent;
    const tops = new Map<Piece, number[]>(), standing: { id: string; base: number; ring: Pt[] }[] = [];
    for (let f = 0; f < layer.length; f++) {
      let props: Record<string, unknown> | undefined;
      for (let p = polygons[f]; p < polygons[f + 1]; p++) {
        const box = [0, 1, 2, 3].map(n => boxes[p * 4 + n] * k);
        const under = own.filter(o => box[0] < o.box[2] && box[2] > o.box[0] && box[1] < o.box[3] && box[3] > o.box[1]);
        if (!under.length) continue;
        props ??= layer.feature(f).properties;
        if (props.hide_3d === true || props.hide_3d === 'true') continue;
        const base = Math.max(0, Number(props.render_min_height ?? props.min_height ?? 0) || 0);
        const top = partTop(Number(props.render_height ?? props.height), base);
        const id = `${f}:${p - polygons[f]}`, shape: Pt[][] = [];
        for (let r = rings[p]; r < rings[p + 1]; r++) {
          const ring: Pt[] = [];
          for (let i = points[r]; i < points[r + 1]; i++) ring.push([xy[i * 2] * k, xy[i * 2 + 1] * k]);
          shape.push(ring);
        }
        const same = top - base <= THICK ? under.find(o => sameOutline(shape, box as Piece['box'], o)) : undefined;
        if (same) {
          decks.add(id);
          const known = tops.get(same);
          if (known) known.push(top); else tops.set(same, [top]);
        } else if (base > 0) standing.push({ id, base, ring: shape[0] });
      }
    }
    for (const { id, base, ring } of standing) {
      let most = 0;
      for (const [piece, known] of tops) {
        if (2 * ring.filter(([x, z]) => inside(piece, x, z) || nearEdge(piece, x, z, 0.5 * M)).length <= ring.length) continue;
        for (const top of known) if (top <= base + 0.5) most = Math.max(most, Math.min(top, base));
      }
      if (most) lower.set(id, most);
    }
    return { decks, lower };

    function sameOutline(shape: Pt[][], box: Piece['box'], pier: Piece) {
      const area = Math.abs(shape.reduce((sum, ring) => ring.reduce((s, a, i) => {
        const b = ring[(i + 1) % ring.length];
        return s + a[0] * b[1] - b[0] * a[1];
      }, sum), 0)) / 2 / M ** 2;
      if (area < SAME * pier.area || pier.area < SAME * area) return false;
      const house: Piece = { ...pier, rings: shape, box }, N = 48;
      let either = 0, both = 0;
      const x0 = Math.min(box[0], pier.box[0]), x1 = Math.max(box[2], pier.box[2]), z0 = Math.min(box[1], pier.box[1]), z1 = Math.max(box[3], pier.box[3]);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const x = x0 + (x1 - x0) * (i + 0.5) / N, z = z0 + (z1 - z0) * (j + 0.5) / N;
        const a = inside(house, x, z), b = inside(pier, x, z);
        if (a || b) either++;
        if (a && b) both++;
      }
      // (90% of each inside the other)
      return either > 0 && both >= SAME / (2 - SAME) * either;
    }
  };

  return {
    at,
    over: (x, z) => on(x, z, 1),
    fine: (ci, cj) => coarse.has(cj * grid + ci),
    carries: line => line.length > 1 && line.every(([x, z], i) => {
      if (!on(x, z, 1.5)) return false;
      if (!i) return true;
      const [ax, az] = line[i - 1], steps = Math.ceil(Math.hypot(x - ax, z - az) / (4 * M));
      for (let s = 1; s < steps; s++) if (!on(ax + (x - ax) * s / steps, az + (z - az) * s / steps, 1.5)) return false;
      return true;
    }),
    build,
    houses,
    own: pieces.some(p => p.own),
  };
}
