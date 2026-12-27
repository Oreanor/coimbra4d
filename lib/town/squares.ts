import * as THREE from 'three';
import { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../../src/world3d/landmarks/parts.ts';
import type { Ground, Town as TownData } from './city.ts';
import { frameOf, groundFrom } from './build.ts';
import { collectFlows, type Flow } from './flow.ts';
import { buildHouse } from './houses.ts';
import { MONUMENTS } from './monuments/index.ts';
import { buildWall } from './walls.ts';
import { buildWay } from './ways.ts';
import { inLand } from './yards.ts';
import { waterIn } from './years.ts';
import { keyOf, PAINTS, PART, PARTS, plotsOf, SIDE, type Built, type Plot } from './plots.ts';

export { keyOf, PAINTS, PART, PARTS, plotsOf, SIDE, type Built, type Plot } from './plots.ts';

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
const NUMBER = new Map(PAINTS.map((name, n) => [name, n]));

type Lists = Map<string, number[]>;
/** The triangles of a kit so far: 6 numbers a corner. Taken as they are: `finish` would copy each house's by itself and measure it, a quarter of the whole time. */
const listsOf = (kit: MeshKit): Lists => kit['parts'];
// Smooth adjacent faces of the road before cutting it into display tiles.
// Keep the vertical faces of kerbs and retaining walls sharp.
function smoothStreet(list: number[]) {
  const normals = new Map<string, THREE.Vector3>(), at: THREE.Vector3[] = [];
  for (let i = 0; i < list.length; i += 6) {
    if (list[i+4] < 0.65) continue;
    const key = Math.round(list[i]*1000) + '/' + Math.round(list[i+1]*1000) + '/' + Math.round(list[i+2]*1000);
    let n = normals.get(key);
    if (!n) normals.set(key, n = new THREE.Vector3());
    n.x += list[i+3]; n.y += list[i+4]; n.z += list[i+5];
    at[i/6] = n;
  }
  for (const n of normals.values()) n.normalize();
  at.forEach((n, i) => n.toArray(list, i*6+3));
}
type Piece = { line: number; paint: number; at: Float32Array; out: Int8Array };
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

  /** The offline compiler tracks samples of a shared street once, for every square it crosses. */
  private readonly lineGround?: (n: number, detail: Detail) => Ground;
  constructor(town: TownData, ground: Ground, plots = plotsOf(town), lineGround?: (n: number, detail: Detail) => Ground) {
    this.town = town; this.ground = ground; this.plots = plots; this.lineGround = lineGround;
  }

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
    // A neighbouring square may have cut a street first. A partial rebuild
    // must emit exactly the same triangles in the same order as a clean one.
    if (this.lineGround) mine.sort((a, b) => a.line - b.line);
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
    const { town } = this, ground = this.lineGround?.(n, detail) ?? this.ground, kit = new MeshKit(), side = SIDE[detail], { pieces } = this.cut[detail];
    this.attempt(() => { if (n < town.walls.length) buildWall(kit, town.walls[n], ground, detail, town.year); else { const way = town.streets[n - town.walls.length]; if (isBuilt(way, town.year, ground)) buildWay(kit, way, ground, detail, town.year, town.streets); } });
    const mine: Plot[] = [];
    for (const [name, list] of listsOf(kit)) {
      if (town.year === 2026 && n >= town.walls.length && /^(asphalt|busAsphalt|marble|setts|stone)$/.test(name)) smoothStreet(list);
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
        const here = pieces.get(key), piece = { line: n, paint, at, out };
        if (here) here.push(piece); else pieces.set(key, [piece]);
      }
    }
  }
}

/** All of it at once. */
export function whole(run: Generator<void, Built>): Built { for (;;) { const step = run.next(); if (step.done) return step.value; } }
/** The memory of a square's triangles, to be handed over instead of copied. */
export const handed = ({ at, out, index, parts }: Built) => [at.buffer, out.buffer, index.buffer, parts.buffer];
