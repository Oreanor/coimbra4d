import { isBar, isHeld, layRoofs, wantsRows, type Held } from './tiledRoofs.ts';
import * as THREE from 'three';
import { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../../src/world3d/landmarks/parts.ts';
import type { Ground, Town as TownData } from './city.ts';
import { frameOf, groundFrom, type Builder as Draw } from './build.ts';
import { collectFlows, type Flow } from './flow.ts';
import { buildTypicalHouse } from '../architecture/index.ts';
import { buildHouse } from './houses.ts';
import { MONUMENTS } from '#city-monuments';
import { drawStructure } from './structures.ts';
import { isStreet } from './streetGrade.ts';
import { grade, LEVELS } from './trust.ts';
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
// A paint is one byte of a vertex: the 257th would silently be drawn in the colour of the first (1 January 2027: pink window frames all over the town).
if (PAINTS.length > 256) throw new Error(`palette.ts has ${PAINTS.length - 1} colours, there is room for 255`);

type Lists = Map<string, number[]>;
/** The triangles of a kit so far: 6 numbers a corner. Taken as they are: `finish` would copy each house's by itself and measure it, a quarter of the whole time. */
const listsOf = (kit: MeshKit): Lists => kit['parts'];

// One synchronous pass at a time per worker. Keep the table for ordinary
// streets, but let unusually large structures release their scratch space.
function normalTable(size: number) {
  return {
    slots: new Uint32Array(2 * size), corners: new Uint32Array(size),
    coords: new Float64Array(3 * size), sums: new Float64Array(3 * size),
  };
}

// Walls and stairs don't need surface smoothing. Decide the square from
// the original double-precision triangle before packing its corners.
class LineKit extends MeshKit {
  readonly groups = new Map<string, Map<number, Corners>>();
  private readonly side: number;
  private readonly colour: (name: string) => number;
  constructor(side: number, colour: (name: string) => number) {
    super();
    this.side = side; this.colour = colour;
  }
  protected override emitTriangle(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3,
    na: THREE.Vector3, nb: THREE.Vector3, nc: THREE.Vector3) {
    const i = Math.floor((a.x + b.x + c.x) / 3 / this.side);
    const j = Math.floor((a.z + b.z + c.z) / 3 / this.side), key = i * 65536 + j;
    let group = this.groups.get(this.material);
    if (!group) this.groups.set(this.material, group = new Map());
    let list = group.get(key);
    if (!list) group.set(key, list = new Corners(this.colour(this.material)));
    list.triangle(a, b, c, na, nb, nc);
  }
}
let scratch = normalTable(0);
// A change of stone (even at every Roman slab) doesn't break the surface.
// Share normals before cutting into tiles, keeping kerb faces and walls sharp.
function smoothStreet(lists: Lists, road: boolean) {
  // On bridges the same stone is also used for arches and parapets.
  const surface = [...lists].filter(([name]) => /^(asphalt|busAsphalt|marble|setts|settsDark|paving|slabPale|slabWorn)$/.test(name)
    || road && /^(stone|stoneOld|stoneDark|cobbles|earth|gravel)$/.test(name));
  const count = surface.reduce((sum, [, list]) => sum + list.length / 6, 0);
  if (!count) return;
  const size = 2 ** Math.ceil(Math.log2(count)), mask = 2 * size - 1;
  const table = size <= scratch.corners.length ? scratch : normalTable(size);
  if (size <= 65536) scratch = table;
  const { slots, corners, coords, sums } = table;
  slots.fill(0, 0, mask + 1);
  let used = 0, next = 0;
  for (const [, list] of surface) for (let i = 0; i < list.length; i += 6) {
    if (list[i+4] < 0.65) continue;
    const x = Math.round(list[i]*1000), y = Math.round(list[i+1]*1000), z = Math.round(list[i+2]*1000);
    // Hash only to locate a slot. Equality still uses all three millimetre coordinates.
    const hash = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791);
    let slot = (hash ^ (hash >>> 16)) & mask, k = slots[slot] - 1;
    while (k >= 0 && (coords[k] !== x || coords[k+1] !== y || coords[k+2] !== z)) {
      slot = (slot + 1) & mask;
      k = slots[slot] - 1;
    }
    if (k < 0) {
      k = used; used += 3; slots[slot] = k + 1;
      coords[k] = x; coords[k+1] = y; coords[k+2] = z;
      sums[k] = sums[k+1] = sums[k+2] = 0;
    }
    corners[next++] = k;
    sums[k] += list[i+3]; sums[k+1] += list[i+4]; sums[k+2] += list[i+5];
  }
  const normal = new THREE.Vector3();
  for (let k = 0; k < used; k += 3) normal.fromArray(sums, k).normalize().toArray(sums, k);
  next = 0;
  for (const [, list] of surface) for (let i = 0; i < list.length; i += 6) {
    if (list[i+4] < 0.65) continue;
    const k = corners[next++];
    list[i+3] = sums[k]; list[i+4] = sums[k+1]; list[i+5] = sums[k+2];
  }
}
export type Piece = { line: number; paint: number; at: Float32Array; out: Int8Array };

// Building coordinates are final town metres. Store them just once at the
// precision used by the renderer. Street smoothing still works in doubles.
class Corners {
  count = 0;
  at = new Float32Array(3 * 96);
  out = new Int8Array(4 * 96);
  readonly paint: number;
  constructor(paint: number) { this.paint = paint; }

  reserve(extra: number) {
    const needed = this.count + extra;
    if (needed * 4 <= this.out.length) return;
    const size = Math.max(needed, this.out.length / 2);
    const at = new Float32Array(3 * size), out = new Int8Array(4 * size);
    at.set(this.at); out.set(this.out);
    this.at = at; this.out = out;
  }
  add(p: THREE.Vector3, normal: THREE.Vector3) {
    const { at, out } = this, n = this.count++, i = n * 3, j = n * 4;
    at[i] = p.x; at[i + 1] = p.y; at[i + 2] = p.z;
    out[j] = Math.round(normal.x * 127); out[j + 1] = Math.round(normal.y * 127);
    out[j + 2] = Math.round(normal.z * 127); out[j + 3] = this.paint;
  }
  flat(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, normal: THREE.Vector3) {
    const { at, out, count } = this, i = count * 3, j = count * 4;
    this.count += 3;
    at[i] = a.x; at[i+1] = a.y; at[i+2] = a.z;
    at[i+3] = b.x; at[i+4] = b.y; at[i+5] = b.z;
    at[i+6] = c.x; at[i+7] = c.y; at[i+8] = c.z;
    out[j] = out[j+4] = out[j+8] = Math.round(normal.x * 127);
    out[j+1] = out[j+5] = out[j+9] = Math.round(normal.y * 127);
    out[j+2] = out[j+6] = out[j+10] = Math.round(normal.z * 127);
    out[j+3] = out[j+7] = out[j+11] = this.paint;
  }
  triangle(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3,
    na: THREE.Vector3, nb: THREE.Vector3, nc: THREE.Vector3) {
    this.reserve(3);
    if (na === nb && na === nc) return this.flat(a, b, c, na);
    this.add(a, na); this.add(b, nb); this.add(c, nc);
  }
}

/** Whether the three corners from `k` on have one normal: a carved surface has one to each. */
const flatFace = (list: readonly number[], k: number) => [3, 4, 5].every((i) => Math.abs(list[k + i] - list[k + i + 6]) < 1e-6 && Math.abs(list[k + i] - list[k + i + 12]) < 1e-6);

class BuildingKit extends MeshKit {
  readonly byPaint = new Map<number, Corners>();
  private readonly spare = new Map<number, Corners>();
  private last?: Corners;
  private name?: string;
  /** While set, the slopes under tiles that nobody has laid are kept here (tiledRoofs.ts). */
  private held: Held[] | null = null;
  private rows = false;
  private readonly colour: (name: string) => number;

  constructor(colour: (name: string) => number) {
    super();
    this.colour = colour;
  }
  vertices(name: string) {
    if (this.name === name) return this.last!;
    const paint = this.colour(name);
    let list = this.byPaint.get(paint);
    if (!list) this.byPaint.set(paint, list = this.spare.get(paint) ?? new Corners(paint));
    this.name = name;
    return this.last = list;
  }
  protected override emitTriangle(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3,
    na: THREE.Vector3, nb: THREE.Vector3, nc: THREE.Vector3) {
    if (this.held) {
      if (na === nb && na === nc && isHeld(this.material, na)) return void this.held.push({ material: this.material, face: [a.clone(), b.clone(), c.clone()] });
      if (this.material.startsWith('cap')) this.rows = true;
    }
    this.vertices(this.material).triangle(a, b, c, na, nb, nc);
  }

  /** Draws a house, and then the tiles of the roofs it has of its own. */
  tiled(draw: () => void) {
    const held: Held[] = this.held = []; this.rows = false;
    try { draw(); } finally { this.held = null; layRoofs(this, held, wantsRows(held, this.rows)); }
  }

  /** Reuse frequent paint buffers. A very large monument must not set the
   * memory footprint of this worker for the rest of the session. */
  reset() {
    for (const [paint, list] of this.byPaint) {
      list.count = 0;
      if (list.at.byteLength + list.out.byteLength <= 64 * 1024) this.spare.set(paint, list);
      else this.spare.delete(paint);
    }
    this.byPaint.clear();
    this.name = this.last = undefined;
  }
}
/** Corners `from` … `to` of a list into the arrays of a square, from corner `n` on. */
function pack(list: readonly number[], from: number, to: number, paint: number, at: Float32Array, out: Int8Array, n: number) {
  for (let k = from * 6, a = n * 3, b = n * 4; k < to * 6; k += 6, a += 3, b += 4) {
    at[a] = list[k]; at[a + 1] = list[k + 1]; at[a + 2] = list[k + 2];
    out[b] = Math.round(list[k + 3] * 127); out[b + 1] = Math.round(list[k + 4] * 127); out[b + 2] = Math.round(list[k + 5] * 127); out[b + 3] = paint;
  }
}
/** The box round the corners, and the ball about its middle, as three.js has them. */
function* room(at: Float32Array, sliced: boolean) {
  if (!at.length) return { box: [0, 0, 0, 0, 0, 0], ball: [0, 0, 0, 0] };
  const box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]; let r = 0;
  for (let k = 0; k < at.length; k += 3) {
    if (sliced && !(k & 32767)) yield;
    for (let c = 0; c < 3; c++) { const v = at[k + c]; if (v < box[c]) box[c] = v; if (v > box[c + 3]) box[c + 3] = v; }
  }
  const x = (box[0] + box[3]) / 2, y = (box[1] + box[4]) / 2, z = (box[2] + box[5]) / 2;
  for (let k = 0; k < at.length; k += 3) {
    if (sliced && !(k & 32767)) yield;
    r = Math.max(r, (at[k] - x) ** 2 + (at[k + 1] - y) ** 2 + (at[k + 2] - z) ** 2);
  }
  return { box, ball: [x, y, z, Math.sqrt(r)] };
}

/** which corner of those kept so far is found under a number made of its own: one more than its own, 0 for none (used again and again) */
let spareIndex = new Int32Array(0);
/** The triangles of a square, three corners each and paint by paint, laid part by part and each corner kept once. */
function* weave(at: Float32Array, out: Int8Array, tags: Uint8Array, { i, j, detail }: { i: number; j: number; detail: Detail }, sliced: boolean): Generator<void, Built> {
  const corners = at.length / 3, triangles = corners / 3, side = SIDE[detail], count = PARTS * PARTS, turn = new Uint8Array(triangles), begin = new Uint32Array(count + 1);
  // (what stands on the edge of a square reaches out of it)
  const cell = (sum: number, o: number) => Math.min(PARTS - 1, Math.max(0, Math.floor((sum / 3 / side - o) * PARTS)));
  for (let t = 0, k = 0; t < triangles; t++, k += 9) {
    if (sliced && !(t & 16383)) yield;
    begin[(turn[t] = TURNS[cell(at[k + 2] + at[k + 5] + at[k + 8], j) * PARTS + cell(at[k] + at[k + 3] + at[k + 6], i)]) + 1]++;
  }
  for (let p = 0; p < count; p++) begin[p + 1] += begin[p];
  const order = new Uint32Array(triangles), next = begin.slice();
  for (let t = 0; t < triangles; t++) {
    if (sliced && !(t & 32767)) yield;
    order[next[turn[t]]++] = t;
  }
  // two corners are one if the card could not tell them apart: every bit the same, so what is drawn is the same
  const bits = new Uint32Array(at.buffer, at.byteOffset, corners * 3), faces = new Uint32Array(out.buffer, out.byteOffset, corners), size = 2 ** Math.ceil(Math.log2(corners * 1.5 + 2));
  // A suspended generator must own its index until the last face is deduplicated.
  const known = spareIndex.length < size ? new Int32Array(size) : spareIndex.fill(0, 0, size);
  spareIndex = new Int32Array(0);
  const all = corners < 65535 ? new Uint16Array(corners) : new Uint32Array(corners);
  const kept = new Uint32Array(corners), runs: Built['runs'] = [], parts = new Float32Array(count * PART); let n = 0;
  for (let p = 0, place = 0; p < count; p++) {
    const from = place;
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    let run: Built['runs'][number] | null = null;
    for (let o = begin[p]; o < begin[p + 1]; o++) {
      if (sliced && !(o & 2047)) yield;
      // A triangle always comes from one material list.
      const first = order[o] * 3, paint = out[first * 4 + 3] & 255;
      if (run?.[0] === paint) run[2] += 3; else runs.push(run = [paint, place, 3]);
      for (let c = first; c < first + 3; c++) {
        const x = bits[c * 3], y = bits[c * 3 + 1], z = bits[c * 3 + 2], face = faces[c];
        let h = Math.imul(x, 0x9e3779b1) ^ Math.imul(y, 0x85ebca77) ^ Math.imul(z, 0xc2b2ae3d) ^ Math.imul(face, 0x27d4eb2f); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 13;
        let at0 = h & (size - 1), one = known[at0];
        for (; one; one = known[at0 = (at0 + 1) & (size - 1)]) { const k = kept[one - 1]; if (bits[k * 3] === x && bits[k * 3 + 1] === y && bits[k * 3 + 2] === z && faces[k] === face && tags[k] === tags[c]) break; }
        if (!one) { kept[n++] = c; one = known[at0] = n; }
        all[place++] = one - 1;
        const a = at[c * 3], b = at[c * 3 + 1], d = at[c * 3 + 2];
        if (a < x0) x0 = a; if (a > x1) x1 = a;
        if (b < y0) y0 = b; if (b > y1) y1 = b;
        if (d < z0) z0 = d; if (d > z1) z1 = d;
      }
    }
    parts.set([from, place, x0, y0, z0, x1, y1, z1], p * PART);
  }
  if (known.length > spareIndex.length) spareIndex = known;
  const own = new Float32Array(n * 3), looks = new Int8Array(n * 4), to = new Uint32Array(own.buffer), as = new Uint32Array(looks.buffer);
  const trust = new Uint8Array(n);
  for (let k = 0; k < n; k++) {
    if (sliced && !(k & 16383)) yield;
    const c = kept[k]; to[k * 3] = bits[c * 3]; to[k * 3 + 1] = bits[c * 3 + 1]; to[k * 3 + 2] = bits[c * 3 + 2]; as[k] = faces[c]; trust[k] = tags[c];
  }
  // (the last number of the short ones means something else to the card)
  const index = n < 65535 && all instanceof Uint32Array ? new Uint16Array(all) : all;
  return { at: own, out: looks, trust, index, runs, parts, ...yield* room(own, sliced) };
}

/** Even an earth road needs its own grade. The yard map still supplies the worn margins and unpaved squares. */
export const isBuilt = (way: TownData['streets'][number], year: number, ground: Ground, cityId?: string) =>
  isStreet(way) || !inLand(way, year, cityId) || way.line.some(([x, z]) => ground(x, z) < waterIn(year) + 0.35);

export class Builder {
  /** what could not be drawn, once each */
  readonly troubles = new Set<string>();
  private readonly town: TownData;
  private readonly ground: Ground;
  private readonly plots: Map<string, Plot>;
  private spareKits?: BuildingKit[];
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

  /** Cut only the lines assigned to this worker. Other squares keep their
   * pieces here until requested, including when a neighbouring worker asks. */
  roads(key: string, lines: readonly number[]) {
    const detail = this.plots.get(key)!.detail, { done, pieces } = this.cut[detail];
    for (const line of lines) if (!done.has(line)) {
      done.add(line);
      this.cutLine(line, detail);
    }
    const mine = pieces.get(key) ?? [];
    if (detail) pieces.delete(key);
    return mine;
  }

  /** The triangles of a square; it can be left off after each house and each street. */
  *build(key: string, roads?: readonly Piece[], sliced = false): Generator<void, Built> {
    const plot = this.plots.get(key), detail = plot?.detail ?? 0, { done, pieces } = this.cut[detail];
    if (!roads) for (const line of plot?.lines ?? []) if (!done.has(line)) { done.add(line); this.cutLine(line, detail); yield; }
    // Keep each building's evidence on its actual triangles, including
    // balconies and eaves. A footprint lookup would also colour the street.
    const kits = this.spareKits ?? Array.from({ length: LEVELS.length + 1 }, () => new BuildingKit(name => this.paintOf(name)));
    // A caller can suspend this generator and start another square.
    this.spareKits = undefined;
    const flows: Flow[] = [];
    const { houses, houseEvidence, monuments } = this.town;
    for (const item of plot?.items ?? []) {
      const code = item < houses.length ? houseEvidence?.[item] : monuments[item - houses.length].trust;
      yield* this.item(kits[code ? LEVELS.indexOf(grade[code]) + 1 : 0], item, detail, flows, sliced);
      yield;
    }
    const lists = kits.map(kit => kit.byPaint);
    const local = pieces.get(key) ?? [], mine = roads ?? local;
    // A neighbouring square may have cut a street first. A partial rebuild
    // must emit exactly the same triangles in the same order as a clean one.
    if (this.lineGround) local.sort((a, b) => a.line - b.line);
    let n = 0;
    for (const group of lists) for (const list of group.values()) n += list.count;
    for (const p of mine) n += p.at.length / 3;
    const at = new Float32Array(n * 3), out = new Int8Array(n * 4), tags = new Uint8Array(n);
    n = 0;
    for (const paint of [...new Set([...lists.flatMap(group => [...group.keys()]), ...mine.map((p) => p.paint)])].sort((a, b) => a - b)) {
      for (const [tag, group] of lists.entries()) {
        const list = group.get(paint);
        if (!list) continue;
        const { count } = list;
        for (let offset = 0; offset < count;) {
          const end = sliced ? Math.min(offset + 65536, count) : count;
          at.set(list.at.subarray(offset * 3, end * 3), n * 3);
          out.set(list.out.subarray(offset * 4, end * 4), n * 4);
          tags.fill(tag, n, n + end - offset);
          n += end - offset;
          offset = end;
          if (sliced && offset < count) yield;
        }
      }
      for (const p of mine) if (p.paint === paint) { at.set(p.at, n * 3); out.set(p.out, n * 4); n += p.at.length / 3; }
      if (sliced) yield;
    }
    for (const kit of kits) kit.reset();
    this.spareKits = kits;
    // (the larger ones are kept for good by whoever asked; near ones are let go and asked for again)
    if (detail || this.lineGround) pieces.delete(key);
    yield;
    const built = yield* weave(at, out, tags, plot ?? { i: 0, j: 0, detail }, sliced);
    if (flows.length) built.flows = flows;
    return built;
  }

  private *item(kit: BuildingKit, n: number, detail: Detail, flows: Flow[], sliced: boolean) {
    const { town, ground } = this;
    // (as if each had a kit of its own)
    kit.material = 'default'; kit.lift = null;
    if (n < town.houses.length) {
      const house = town.houses[n];
      return this.attempt(() => {
        if (house.profile) buildTypicalHouse(kit, house.profile, house, detail, { litWindows: town.lighting?.windows }, ground);
        else if (detail) buildHouse(kit, house, town.year, detail, ground);
        else kit.tiled(() => buildHouse(kit, house, town.year, detail, ground));
      });
    }
    const it = town.monuments[n - town.houses.length], draw: Draw | undefined = it.blocks ? drawStructure : MONUMENTS[it.kind];
    if (!draw) return void this.troubles.add(`no drawing for ${it.kind}`);
    const own = new MeshKit(), to = frameOf(it.at, it.turn, it.floor), turn = new THREE.Matrix3().setFromMatrix4(to);
    const v = new THREE.Vector3(), normal = new THREE.Vector3();
    if (!detail) collectFlows(own, flows, to);
    this.attempt(() => draw(own, it, groundFrom(it.at, it.turn, it.floor, ground), detail, town.year, { streets: town.streets, quarters: town.quarters, ground }));
    if (sliced) yield;
    const held: Held[] = [], plain: Held[] = [], corner = (k: number, list: readonly number[]) => new THREE.Vector3().fromArray(list, k).applyMatrix4(to);
    for (const [name, list] of listsOf(own)) {
      const all = kit.vertices(name), tiles = !detail && name.startsWith('tile');
      all.reserve(list.length / 6);
      for (let k = 0; k < list.length; k += 6) {
        if (sliced && k && k % (6 * 8190) === 0) yield;
        if (tiles && k % 18 === 0 && flatFace(list, k)) {
          const into = isHeld(name, normal.fromArray(list, k + 3)) ? held : isBar(name, normal) ? plain : null;
          if (into) { into.push({ material: name, face: [corner(k, list), corner(k + 6, list), corner(k + 12, list)] }); k += 12; continue; }
        }
        all.add(v.fromArray(list, k).applyMatrix4(to), normal.fromArray(list, k + 3).applyMatrix3(turn));
      }
    }
    if (sliced) yield;
    layRoofs(kit, held, true, plain);
  }

  /** A wall or a street of one detail, each triangle to the square its middle is in. */
  private cutLine(n: number, detail: Detail) {
    const { town } = this, ground = this.lineGround?.(n, detail) ?? this.ground, side = SIDE[detail], { pieces } = this.cut[detail];
    const mine: Plot[] = [];
    const save = (k: number, paint: number, at: Float32Array, out: Int8Array) => {
      const j = (k & 65535) << 16 >> 16, i = Math.round((k - j) / 65536); let key = keyOf(detail, i, j);
      if (!this.plots.get(key)?.lines.includes(n)) {
        // it reaches further than was thought (ASIDE, ONWARD): drawn with the nearest of its squares, or it would be a hole
        if (!mine.length) for (const plot of this.plots.values()) if (plot.detail === detail && plot.lines.includes(n)) mine.push(plot);
        key = mine.reduce((a, b) => Math.hypot(b.i - i, b.j - j) < Math.hypot(a.i - i, a.j - j) ? b : a).key;
        this.troubles.add(`${n < town.walls.length ? town.walls[n].id : town.streets[n - town.walls.length].id} reaches out of its squares`);
      }
      const here = pieces.get(key), piece = { line: n, paint, at, out };
      if (here) here.push(piece); else pieces.set(key, [piece]);
    };
    const wall = n < town.walls.length, way = town.streets[n - town.walls.length];
    const kit = wall || way.kind === 'steps' ? new LineKit(side, name => this.paintOf(name)) : new MeshKit();
    this.attempt(() => {
      if (wall) return buildWall(kit, town.walls[n], ground, detail, town.year);
      if (!isBuilt(way, town.year, ground, town.cityId)) return;
      buildWay(kit, way, ground, detail, town.year, town.streets, town.quarters);
      if (way.kind !== 'steps') smoothStreet(listsOf(kit), isStreet(way));
    });
    if (kit instanceof LineKit) {
      for (const group of kit.groups.values()) for (const [k, list] of group) {
        save(k, list.paint, list.at.slice(0, list.count * 3), list.out.slice(0, list.count * 4));
      }
      return;
    }
    for (const [name, list] of listsOf(kit)) {
      const paint = this.paintOf(name), by = new Map<number, number[]>();
      for (let t = 0; t < list.length; t += 18) {
        const i = Math.floor((list[t] + list[t + 6] + list[t + 12]) / 3 / side), j = Math.floor((list[t + 2] + list[t + 8] + list[t + 14]) / 3 / side), k = i * 65536 + j, those = by.get(k);
        if (those) those.push(t); else by.set(k, [t]);
      }
      for (const [k, those] of by) {
        const at = new Float32Array(those.length * 9), out = new Int8Array(those.length * 12);
        those.forEach((t, m) => pack(list, t / 6, t / 6 + 3, paint, at, out, m * 3));
        save(k, paint, at, out);
      }
    }
  }
}

/** All of it at once. */
export function whole(run: Generator<void, Built>): Built { for (;;) { const step = run.next(); if (step.done) return step.value; } }
/** The memory of a square's triangles, to be handed over instead of copied. */
export const handed = ({ at, out, trust, index, parts }: Built) => [at.buffer, out.buffer, trust.buffer, index.buffer, parts.buffer];
