import * as THREE from 'three';
import { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../../src/world3d/landmarks/parts.ts';
import type { Ground, P, Town as TownData } from './city.ts';
import { frameOf, groundFrom } from './build.ts';
import { collectFlows, type Flow } from './flow.ts';
import { buildHouse } from './houses.ts';
import { MONUMENTS } from './monuments/index.ts';
import { PALETTE } from './palette.ts';
import { buildWall } from './walls.ts';
import { buildWay } from './ways.ts';
import { inLand } from './yards.ts';
import { waterIn } from './years.ts';

// The town of a snapshot, cut into squares: which there are and what is in each (plotsOf), and the triangles of one of them (Builder).
// Nothing here knows of a scene or a page: a worker does it (town.worker.ts), or the page itself where there is none (Town.ts).

/** a square's side by detail, m: each is four of the one before */
export const SIDE = [120, 240, 480] as const;

/** A square, and what is drawn in it: numbers of houses and then buildings, and of walls and then streets. */
export type Plot = { key: string; detail: Detail; i: number; j: number; items: number[]; lines: number[] };
/**
 * What is drawn in it, in one piece: its corners, each kept once; of each the way its face looks (−127 … 127) and its paint; and `index`, which three of them make
 * a triangle. The triangles lie part by part (PARTS), and in a part paint by paint: `runs` says which of them have which paint, [paint, the first, how many], and
 * `parts` where each part begins and ends, and its box, PART numbers a part. All those are told in places of the index. And the room it all takes up.
 */
export type Built = { at: Float32Array; out: Int8Array; index: Uint16Array | Uint32Array; runs: [number, number, number][]; parts: Float32Array; box: number[]; ball: number[]; flows?: Flow[] };
/**
 * A square is cut in so many parts a side. They follow one another along a line that never leaps (Hilbert's), so those in view mostly lie together:
 * one draw from the first of them to the last (Town.narrow) leaves out nearly as much as one to each would.
 */
export const PARTS = 4;
/** what is told of a part: the place in the index where it begins, where the next one does, and its box; an empty one has none */
export const PART = 8;
/** by row and column of a part, its turn */
const TURNS = (() => {
  const turns = new Uint8Array(PARTS * PARTS);
  for (let turn = 0; turn < turns.length; turn++) {
    let x = 0, y = 0;
    for (let s = 1, t = turn; s < PARTS; s *= 2, t >>= 2) { const a = 1 & (t >> 1), b = 1 & (t ^ a); if (!b) { if (a) { x = s - 1 - x; y = s - 1 - y; } [x, y] = [y, x]; } x += s * a; y += s * b; }
    turns[y * PARTS + x] = turn;
  }
  return turns;
})();
/** The paints by number: the palette's names, and before them one for a name it has not. */
export const PAINTS = ['?', ...Object.keys(PALETTE)];
const NUMBER = new Map(PAINTS.map((name, n) => [name, n]));

export const keyOf = (d: number, i: number, j: number) => `${d}/${i}/${j}`;

/** How far from its line a wall or a way is drawn, m. A bridge goes on over the land until the land has come up to it (ways.ts, levelSpan). */
const ASIDE = 14, ONWARD = 300;
/** a line is walked in steps of so many metres to see which squares it goes through */
const PACE = 20;

/** Every square there is something in, by its key; its larger ones always come with it. */
export function plotsOf(town: TownData): Map<string, Plot> {
  const plots = new Map<string, Plot>();
  const add = (list: 'items' | 'lines', n: number, i: number, j: number) => {
    for (const detail of [0, 1, 2] as const) {
      const a = i >> detail, b = j >> detail, key = keyOf(detail, a, b);
      let plot = plots.get(key);
      if (!plot) plots.set(key, plot = { key, detail, i: a, j: b, items: [], lines: [] });
      if (plot[list].at(-1) === n) return; // (then its larger ones have it as well)
      plot[list].push(n);
    }
  };
  let n = 0;
  const at = (x: number, z: number) => add('items', n++, Math.floor(x / SIDE[0]), Math.floor(z / SIDE[0]));
  for (const { at: [x, z] } of town.houses) at(x, z);
  for (const it of town.monuments) { const a = it.turn * Math.PI / 180, back = it.size[1] / 2; at(it.at[0] - Math.sin(a) * back, it.at[1] + Math.cos(a) * back); }
  n = 0;
  const cells = (x0: number, z0: number, x1: number, z1: number, to: Map<string, [number, number]>) => {
    for (let i = Math.floor(x0 / SIDE[0]); i <= Math.floor(x1 / SIDE[0]); i++) for (let j = Math.floor(z0 / SIDE[0]); j <= Math.floor(z1 / SIDE[0]); j++) to.set(`${i}/${j}`, [i, j]);
  };
  const along = (line: readonly P[], by: number, whole: boolean) => {
    const to = new Map<string, [number, number]>();
    if (whole) cells(Math.min(...line.map((p) => p[0])) - by, Math.min(...line.map((p) => p[1])) - by, Math.max(...line.map((p) => p[0])) + by, Math.max(...line.map((p) => p[1])) + by, to);
    else for (let k = 0; k < line.length; k++) {
      const a = line[k], b = line[Math.min(k + 1, line.length - 1)], m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / PACE)), more = by + PACE / 2;
      for (let s = 0; s <= m; s++) { const x = a[0] + (b[0] - a[0]) * s / m, z = a[1] + (b[1] - a[1]) * s / m; cells(x - more, z - more, x + more, z + more, to); }
    }
    for (const [i, j] of to.values()) add('lines', n, i, j);
    n++;
  };
  for (const wall of town.walls) along([...wall.line, ...(wall.closed ? [wall.line[0]] : []), ...wall.towers.map((t) => t.at), ...wall.gates.map((g) => g.at)], wall.thick + ASIDE, false);
  for (const way of town.streets) along(way.line, way.kind === 'bridge' ? ONWARD : way.width / 2 + ASIDE, way.kind === 'square' || way.kind === 'bridge');
  return plots;
}

type Lists = Map<string, number[]>;
/** The triangles of a kit so far: 6 numbers a corner. Taken as they are: `finish` would copy each house's by itself and measure it, a quarter of the whole time. */
const listsOf = (kit: MeshKit): Lists => kit['parts'];
type Piece = { paint: number; at: Float32Array; out: Int8Array };
/** Corners `from` … `to` of a list into the arrays of a square, from corner `n` on. */
function pack(list: readonly number[], from: number, to: number, paint: number, at: Float32Array, out: Int8Array, n: number) {
  for (let k = from * 6, a = n * 3, b = n * 4; k < to * 6; k += 6, a += 3, b += 4) {
    at[a] = list[k]; at[a + 1] = list[k + 1]; at[a + 2] = list[k + 2];
    out[b] = Math.round(list[k + 3] * 127); out[b + 1] = Math.round(list[k + 4] * 127); out[b + 2] = Math.round(list[k + 5] * 127); out[b + 3] = paint;
  }
}
/** The box round the corners, and the ball about its middle, as three.js has them. */
function room(at: Float32Array) {
  if (!at.length) return { box: [0, 0, 0, 0, 0, 0], ball: [0, 0, 0, 0] };
  const box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]; let r = 0;
  for (let k = 0; k < at.length; k += 3) for (let c = 0; c < 3; c++) { const v = at[k + c]; if (v < box[c]) box[c] = v; if (v > box[c + 3]) box[c + 3] = v; }
  const x = (box[0] + box[3]) / 2, y = (box[1] + box[4]) / 2, z = (box[2] + box[5]) / 2;
  for (let k = 0; k < at.length; k += 3) r = Math.max(r, (at[k] - x) ** 2 + (at[k + 1] - y) ** 2 + (at[k + 2] - z) ** 2);
  return { box, ball: [x, y, z, Math.sqrt(r)] };
}

/** which corner of those kept so far is found under a number made of its own: one more than its own, 0 for none (used again and again) */
let known = new Int32Array(0);
/** The triangles of a square, three corners each and paint by paint, laid part by part and each corner kept once. */
function weave(at: Float32Array, out: Int8Array, { i, j, detail }: { i: number; j: number; detail: Detail }): Built {
  const corners = at.length / 3, triangles = corners / 3, side = SIDE[detail], count = PARTS * PARTS, turn = new Uint8Array(triangles), begin = new Uint32Array(count + 1);
  // (what stands on the edge of a square reaches out of it)
  const cell = (sum: number, o: number) => Math.min(PARTS - 1, Math.max(0, Math.floor((sum / 3 / side - o) * PARTS)));
  for (let t = 0, k = 0; t < triangles; t++, k += 9) begin[(turn[t] = TURNS[cell(at[k + 2] + at[k + 5] + at[k + 8], j) * PARTS + cell(at[k] + at[k + 3] + at[k + 6], i)]) + 1]++;
  for (let p = 0; p < count; p++) begin[p + 1] += begin[p];
  const order = new Uint32Array(triangles), next = begin.slice();
  for (let t = 0; t < triangles; t++) order[next[turn[t]]++] = t;
  // two corners are one if the card could not tell them apart: every bit the same, so what is drawn is the same
  const bits = new Uint32Array(at.buffer, at.byteOffset, corners * 3), faces = new Uint32Array(out.buffer, out.byteOffset, corners), size = 2 ** Math.ceil(Math.log2(corners * 1.5 + 2));
  if (known.length < size) known = new Int32Array(size); else known.fill(0, 0, size);
  const all = new Uint32Array(corners), kept = new Uint32Array(corners), runs: Built['runs'] = [], parts = new Float32Array(count * PART); let n = 0;
  for (let p = 0, place = 0; p < count; p++) {
    const box = parts.subarray(p * PART, (p + 1) * PART); box.set([place, place, Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]);
    let run: Built['runs'][number] | null = null;
    for (let o = begin[p]; o < begin[p + 1]; o++) for (let c = order[o] * 3, to = c + 3; c < to; c++) {
      const x = bits[c * 3], y = bits[c * 3 + 1], z = bits[c * 3 + 2], face = faces[c];
      let h = Math.imul(x, 0x9e3779b1) ^ Math.imul(y, 0x85ebca77) ^ Math.imul(z, 0xc2b2ae3d) ^ Math.imul(face, 0x27d4eb2f); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 13;
      let at0 = h & (size - 1), one = known[at0];
      for (; one; one = known[at0 = (at0 + 1) & (size - 1)]) { const k = kept[one - 1]; if (bits[k * 3] === x && bits[k * 3 + 1] === y && bits[k * 3 + 2] === z && faces[k] === face) break; }
      if (!one) { kept[n++] = c; one = known[at0] = n; }
      all[place] = one - 1;
      const paint = out[c * 4 + 3];
      if (run?.[0] === paint) run[2]++; else runs.push(run = [paint, place, 1]);
      place++;
      for (let a = 0; a < 3; a++) { const v = at[c * 3 + a]; if (v < box[2 + a]) box[2 + a] = v; if (v > box[5 + a]) box[5 + a] = v; }
    }
    box[1] = place;
  }
  const own = new Float32Array(n * 3), looks = new Int8Array(n * 4), to = new Uint32Array(own.buffer), as = new Uint32Array(looks.buffer);
  for (let k = 0; k < n; k++) { const c = kept[k]; to[k * 3] = bits[c * 3]; to[k * 3 + 1] = bits[c * 3 + 1]; to[k * 3 + 2] = bits[c * 3 + 2]; as[k] = faces[c]; }
  // (the last number of the short ones means something else to the card)
  return { at: own, out: looks, index: n < 65535 ? Uint16Array.from(all) : all, runs, parts, ...room(own) };
}

/** Whether a way is built, or is only the bare ground (yards.ts); by the river it is banked up out of the water, whatever it is of. */
export const isBuilt = (way: TownData['streets'][number], year: number, ground: Ground) => !inLand(way, year) || way.line.some(([x, z]) => ground(x, z) < waterIn(year) + 0.35);

export class Builder {
  /** what could not be drawn, once each */
  readonly troubles = new Set<string>();
  private readonly town: TownData;
  private readonly ground: Ground;
  private readonly plots: Map<string, Plot>;
  /** walls and streets run through many squares: each is drawn whole and then cut up. By detail: those that are, and the pieces by square */
  private readonly cut = [0, 1, 2].map(() => ({ done: new Set<number>(), pieces: new Map<string, Piece[]>() }));

  constructor(town: TownData, ground: Ground, plots = plotsOf(town)) { this.town = town; this.ground = ground; this.plots = plots; }

  /** The larger squares are all made: what is left of their streets here belongs to squares another worker has made. */
  farDone() { for (const d of [1, 2]) this.cut[d] = { done: new Set(), pieces: new Map() }; }

  private paintOf(name: string) { const n = NUMBER.get(name); if (n === undefined) this.troubles.add(`no colour ${name}`); return n ?? 0; }
  private attempt(draw: () => void) { try { draw(); } catch (error) { this.troubles.add(String(error)); } }

  /** The triangles of a square; it can be left off after each house and each street. */
  *build(key: string): Generator<void, Built> {
    const plot = this.plots.get(key), detail = plot?.detail ?? 0, { done, pieces } = this.cut[detail];
    for (const line of plot?.lines ?? []) if (!done.has(line)) { done.add(line); this.cutLine(line, detail); yield; }
    const kit = new MeshKit();
    const flows: Flow[] = [];
    for (const item of plot?.items ?? []) { this.item(kit, item, detail, flows); yield; }
    const lists = new Map([...listsOf(kit)].map(([name, list]) => [this.paintOf(name), list])), mine = pieces.get(key) ?? [];
    let n = 0;
    for (const list of lists.values()) n += list.length / 6;
    for (const p of mine) n += p.at.length / 3;
    const at = new Float32Array(n * 3), out = new Int8Array(n * 4);
    n = 0;
    for (const paint of [...new Set([...lists.keys(), ...mine.map((p) => p.paint)])].sort((a, b) => a - b)) {
      const list = lists.get(paint) ?? [];
      pack(list, 0, list.length / 6, paint, at, out, n); n += list.length / 6;
      for (const p of mine) if (p.paint === paint) { at.set(p.at, n * 3); out.set(p.out, n * 4); n += p.at.length / 3; }
    }
    // (the larger ones are kept for good by whoever asked; near ones are let go and asked for again)
    if (detail) pieces.delete(key);
    yield;
    const built = weave(at, out, plot ?? { i: 0, j: 0, detail });
    if (flows.length) built.flows = flows;
    return built;
  }

  private item(kit: MeshKit, n: number, detail: Detail, flows: Flow[]) {
    const { town, ground } = this;
    // (as if each had a kit of its own)
    kit.material = 'default'; kit.lift = null;
    if (n < town.houses.length) return this.attempt(() => buildHouse(kit, town.houses[n], town.year, detail, ground));
    const it = town.monuments[n - town.houses.length], draw = MONUMENTS[it.kind];
    if (!draw) return void this.troubles.add(`no drawing for ${it.kind}`);
    const own = new MeshKit(), to = frameOf(it.at, it.turn, it.floor), turn = new THREE.Matrix3().setFromMatrix4(to), v = new THREE.Vector3(), lists = listsOf(kit);
    if (!detail) collectFlows(own, flows, to);
    this.attempt(() => draw(own, it, groundFrom(it.at, it.turn, it.floor, ground), detail, town.year));
    for (const [name, list] of listsOf(own)) {
      let all = lists.get(name);
      if (!all) lists.set(name, all = []);
      for (let k = 0; k < list.length; k += 6) {
        v.fromArray(list, k).applyMatrix4(to); all.push(v.x, v.y, v.z);
        v.fromArray(list, k + 3).applyMatrix3(turn); all.push(v.x, v.y, v.z);
      }
    }
  }

  /** A wall or a street of one detail, each triangle to the square its middle is in. */
  private cutLine(n: number, detail: Detail) {
    const { town, ground } = this, kit = new MeshKit(), side = SIDE[detail], { pieces } = this.cut[detail];
    this.attempt(() => { if (n < town.walls.length) buildWall(kit, town.walls[n], ground, detail, town.year); else { const way = town.streets[n - town.walls.length]; if (isBuilt(way, town.year, ground)) buildWay(kit, way, ground, detail, town.year, town.streets); } });
    const mine: Plot[] = [];
    for (const [name, list] of listsOf(kit)) {
      const paint = this.paintOf(name), by = new Map<number, number[]>();
      for (let t = 0; t < list.length; t += 18) {
        const i = Math.floor((list[t] + list[t + 6] + list[t + 12]) / 3 / side), j = Math.floor((list[t + 2] + list[t + 8] + list[t + 14]) / 3 / side), k = i * 65536 + j, those = by.get(k);
        if (those) those.push(t); else by.set(k, [t]);
      }
      for (const [k, those] of by) {
        const j = (k & 65535) << 16 >> 16, i = Math.round((k - j) / 65536); let key = keyOf(detail, i, j);
        if (!this.plots.get(key)?.lines.includes(n)) {
          // it reaches further than was thought (ASIDE, ONWARD): drawn with the nearest of its squares, or it would be a hole
          if (!mine.length) for (const plot of this.plots.values()) if (plot.detail === detail && plot.lines.includes(n)) mine.push(plot);
          key = mine.reduce((a, b) => Math.hypot(b.i - i, b.j - j) < Math.hypot(a.i - i, a.j - j) ? b : a).key;
          this.troubles.add(`${n < town.walls.length ? town.walls[n].id : town.streets[n - town.walls.length].id} reaches out of its squares`);
        }
        const at = new Float32Array(those.length * 9), out = new Int8Array(those.length * 12);
        those.forEach((t, m) => pack(list, t / 6, t / 6 + 3, paint, at, out, m * 3));
        const here = pieces.get(key), piece = { paint, at, out };
        if (here) here.push(piece); else pieces.set(key, [piece]);
      }
    }
  }
}

/** All of it at once. */
export function whole(run: Generator<void, Built>): Built { for (;;) { const step = run.next(); if (step.done) return step.value; } }
/** The memory of a square's triangles, to be handed over instead of copied. */
export const handed = ({ at, out, index, parts }: Built) => [at.buffer, out.buffer, index.buffer, parts.buffer];
