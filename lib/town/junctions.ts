import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from './build.ts';
import type { Ground, P, Street } from './city.ts';
import { pavingRank, courseOf, liftOf, pavingOf, type Paving } from './paving.ts';
import type { Path } from './walls.ts';
import { waterIn } from './years.ts';
import { streetGrade } from './streetGrade.ts';

// Where ways with pavements meet. Along its length such a street is a ribbon (ways.ts); a ribbon each, though, leaves scraps of kerb and holes between them
// where three ways come together at a sharp angle, or two run side by side. So near another way the ribbons stop, and one surface is
// laid for all of them: the roadways grown into one, its corners rounded as kerbs are, what is too narrow to stand on filled up with roadway;
// round it one kerb and one pavement. An island is left only where there is room for one.
//
// It is worked out on a net of small triangles, the same for whoever asks: at each knot how far it is to the roadway's edge, and to the pavement's outer
// edge. A straight kerb is straight in it to the millimetre, and neighbours always agree, so nothing gapes between them.

const UP = v3(0, 1, 0);
/** the net's cells, m, by detail; a block of it, cells */
const CELL = [2, 4], BLOCK = 20;
/** what is narrower than twice this between two roadways is roadway, and between two pavements pavement; corners are as round as that, m */
const FILL = 2.2, PAVE = 1.6;
/** the net does not see the thin end of a wedge between two ways: it fills up so much sooner, m */
const EARLY = 3;
/** within so much of a way's outer edge it has a say in how high the surface lies, m */
const NEAR = 3.3;
/** a kerb: its breadth and height, m, and how far down the outer side of a pavement goes */
const KERB = 0.2, KERB_HIGH = 0.13, SKIRT = 0.8;
/** a pavement goes under the edge of a square so far, m */
const UNDER = 0.15;

type Way = { way: Street; path: Path; /** half the roadway, and half of all of it */ road: number; half: number; paving: Paving; /** it has pavements */ paved: boolean; lift: number; rank: number; box: Box };
type Box = readonly [number, number, number, number];
/** A way with the lengths of its line that come by a block, [first point, last point]. */
type Passing = Way & { n: number; runs: [number, number][] };
/** Of a block's knots: how far to the roadway's edge, less than 0 on it, and to the outer edge of the pavement; which paved way is the nearest (its number, −1: none), and where along it; and the ways that come by. */
type Block = { road: Float32Array; out: Float32Array; whose: Int16Array; along: Float32Array; near: Passing[] };
/** A corner of a piece: its place on the plan, its height, and the two distances. */
type Knot = { x: number; z: number; y: number; road: number; out: number };

const boxOf = (line: readonly P[], by: number): Box => { let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity; for (const [x, z] of line) { a = Math.min(a, x); b = Math.min(b, z); c = Math.max(c, x); d = Math.max(d, z); } return [a - by, b - by, c + by, d + by]; };
const within = (b: Box, x: number, z: number, by = 0) => x > b[0] - by && x < b[2] + by && z > b[1] - by && z < b[3] + by;
const meet = (a: Box, b: Box) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
const toLine = (points: readonly P[], from: number, to: number, x: number, z: number) => {
  let least = Infinity;
  for (let i = from; i < to; i++) { const [ax, az] = points[i], dx = points[i + 1][0] - ax, dz = points[i + 1][1] - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), px = ax + dx * t - x, pz = az + dz * t - z, l = px * px + pz * pz; if (l < least) least = l; }
  return Math.sqrt(least);
};
const toWay = (w: Passing, x: number, z: number) => { let least = Infinity; for (const [a, b] of w.runs) least = Math.min(least, toLine(w.path.points, a, b, x, z)); return least; };
const isIn = (ring: readonly P[], x: number, z: number) => { let odd = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = [ring[i], ring[j]]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) odd = !odd; } return odd; };

export class Junctions {
  private readonly ways: Way[];
  private readonly squares: { ring: P[]; box: Box }[];
  private readonly ground: Ground;
  private readonly modern: boolean;
  private readonly cell: number;
  private readonly kerb: number;
  private readonly dry: number;
  private readonly blocks = new Map<string, Block>();
  private readonly heights = new Map<number, number>();
  private readonly found = new Map<string, [number, number][]>();
  private readonly grades = new Map<Street, ReturnType<typeof streetGrade>>();

  constructor(streets: readonly Street[], ground: Ground, detail: Detail, year: number) {
    this.modern = year === 2026;
    this.ground = ground; this.cell = CELL[detail] ?? CELL[1]; this.kerb = detail ? 0 : KERB; this.dry = waterIn(year) + 0.4;
    this.ways = streets.filter((s) => s.kind !== 'bridge' && s.kind !== 'square' && s.line.length > 1).map((way) => {
      const paving = pavingOf(way, year), path = courseOf(way), half = way.width / 2;
      return { way, path, half, road: half - (paving.side ?? 0), paving, paved: !!paving.side, lift: liftOf(way, detail), rank: pavingRank(way), box: boxOf(path.points, half) };
    });
    this.squares = streets.filter((s) => s.kind === 'square' && s.line.length > 2).map((s) => ({ ring: [...s.line, s.line[0]], box: boxOf(s.line, 0) }));
  }

  /** The lengths of a way that are laid together with others. */
  parts(street: Street): [number, number][] {
    const known = this.found.get(street.id); if (known) return known;
    const out: [number, number][] = [], me = this.ways.find((w) => w.way === street || w.way.id === street.id);
    if (me?.paved) {
      const { path, half } = me, L = path.length, n = Math.max(1, Math.ceil(L)),
        // so near that what is between them is filled up (FILL, PAVE): roadways with a pavement between, or two pavements
        reach = (w: Way) => Math.max(me.road + w.road + FILL * 2, w.paved ? half + w.half + PAVE * 2 : 0, half + w.half) + EARLY, others = this.ways.filter((w) => w !== me && meet(grown(w.box, reach(w)), me.box)).map((w) => {
          // (only the lengths of it that come by, each with the room it takes)
          const { points } = w.path, by = reach(w), runs: { box: Box; i: number }[] = []; for (let i = 0; i + 1 < points.length; i++) { const box = boxOf([points[i], points[i + 1]], by); if (meet(box, me.box)) runs.push({ box, i }); }
          return { points, by, runs };
        }), squares = this.squares.filter((q) => meet(grown(q.box, half + 1), me.box));
      for (let i = 0; i <= n; i++) {
        const s = L * i / n, { x, z } = path.spot(s);
        if (!others.some(({ points, by, runs }) => runs.some(({ box, i }) => within(box, x, z) && toLine(points, i, i + 1, x, z) < by)) && !squares.some((q) => within(q.box, x, z, half + 1) && this.toSquare(x, z, [q]) < half + 0.5)) continue;
        const last = out.at(-1), a = Math.max(0, s - 1), b = Math.min(L, s + 1);
        if (last && a - last[1] < 6) last[1] = b; else out.push([a, b]);
      }
      for (const part of out) { if (part[0] < 3) part[0] = 0; if (L - part[1] < 3) part[1] = L; }
    }
    this.found.set(street.id, out);
    return out;
  }

  /** How far to the edge of the nearest square, less than 0 in it. */
  private toSquare(x: number, z: number, among = this.squares) {
    let least = Infinity;
    for (const { ring, box } of among) if (within(box, x, z, 12)) { const off = toLine(ring, 0, ring.length - 1, x, z); least = Math.min(least, isIn(ring, x, z) ? -off : off); }
    return least;
  }

  private block(bi: number, bj: number): Block {
    const key = `${bi}/${bj}`; let block = this.blocks.get(key); if (block) return block;
    // a rim as wide as what is looked for in it
    const { cell } = this, reach = FILL + cell * 1.5, rim = Math.ceil(reach / cell) + 1, n = BLOCK + 1 + 2 * rim, x0 = (bi * BLOCK - rim) * cell, z0 = (bj * BLOCK - rim) * cell, size = (n - 1) * cell, here: Box = [x0 - 8, z0 - 8, x0 + size + 8, z0 + size + 8];
    const near: Passing[] = this.ways.map((w, n) => ({ ...w, n })).filter((w) => meet(w.box, here)).map((w) => {
      // only the lengths of it that come by here
      const { points } = w.path, runs: [number, number][] = [];
      for (let i = 0; i + 1 < points.length; i++) if (meet(boxOf([points[i], points[i + 1]], w.half), here)) { const last = runs.at(-1); if (last && last[1] === i) last[1] = i + 1; else runs.push([i, i + 1]); }
      return { ...w, runs };
    }).filter((w) => w.runs.length);
    const road = new Float32Array(n * n), out = new Float32Array(n * n), whose = new Int16Array((BLOCK + 1) ** 2).fill(-1), along = new Float32Array((BLOCK + 1) ** 2);
    for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k++) {
      const x = x0 + i * cell, z = z0 + j * cell; let r = 99, o = 99, own: Passing | null = null;
      for (const w of near) { const off = toWay(w, x, z); if (off - w.road < r) r = off - w.road; if (w.paved && off - w.half < o - 1e-6) { o = off - w.half; own = w; } }
      road[k] = r; out[k] = o;
      if (own && o < 6 && i >= rim && j >= rim && i <= rim + BLOCK && j <= rim + BLOCK) { const m = (j - rim) * (BLOCK + 1) + i - rim; whose[m] = own.n; along[m] = own.path.nearest([x, z]).s; }
    }
    const inner = (field: Float32Array, by: number) => {
      // everything nearer than `by` to a place that is `by` away from all of them is left out: so gaps fill up and corners are rounded
      const seams: number[] = [], done = new Float32Array((BLOCK + 1) ** 2), mark = (p: number, q: number, r: number) => { const ends: number[] = []; for (const [a, b] of [[p, q], [q, r], [r, p]]) if ((field[a] < by) !== (field[b] < by)) { const t = (by - field[a]) / (field[b] - field[a]), ax = a % n, az = (a - ax) / n, bx = b % n, bz = (b - bx) / n; ends.push(x0 + (ax + (bx - ax) * t) * cell, z0 + (az + (bz - az) * t) * cell); } if (ends.length === 4) seams.push(ends[0], ends[1], ends[2] - ends[0], ends[3] - ends[1]); };
      for (let j = 0; j + 1 < n; j++) for (let i = 0; i + 1 < n; i++) { const k = j * n + i; mark(k, k + 1, k + n + 1); mark(k, k + n + 1, k + n); }
      for (let j = 0, m = 0; j <= BLOCK; j++) for (let i = 0; i <= BLOCK; i++, m++) {
        const v = field[(j + rim) * n + i + rim]; if (v >= by) { done[m] = v; continue; }
        const x = x0 + (i + rim) * cell, z = z0 + (j + rim) * cell; let least = reach * reach * 1.4;
        for (let s = 0; s < seams.length; s += 4) { const dx = seams[s + 2], dz = seams[s + 3], px = x - seams[s], pz = z - seams[s + 1], t = Math.min(1, Math.max(0, (px * dx + pz * dz) / (dx * dx + dz * dz || 1))), qx = px - dx * t, qz = pz - dz * t, l = qx * qx + qz * qz; if (l < least) least = l; }
        done[m] = by - Math.sqrt(least);
      }
      return done;
    };
    block = { road: inner(road, FILL), out: inner(out, PAVE), whose, along, near };
    if (this.squares.length) for (let j = 0, m = 0; j <= BLOCK; j++) for (let i = 0; i <= BLOCK; i++, m++) if (block.out[m] < 3) block.out[m] = Math.max(block.out[m], -this.toSquare(x0 + (i + rim) * cell, z0 + (j + rim) * cell) - UNDER);
    this.blocks.set(key, block);
    return block;
  }

  /** The surface's height at a knot of the net: over the land, or as steep a pavement as one can walk where a bank rises beside it. */
  private height(i: number, j: number, near: readonly Passing[]) {
    const key = (i + 32768) * 65536 + j + 32768, known = this.heights.get(key); if (known !== undefined) return known;
    const { ground, cell: c } = this, x = i * c, z = j * c; let lift = 0, sum = 0, most = -Infinity, free = false;
    const beside: { w: Way; off: number }[] = [];
    for (const w of near) { if (!within(w.box, x, z, NEAR)) continue; const off = toWay(w, x, z), k = w.half + NEAR - off; if (k <= 0) continue; sum += k; lift += w.lift * k; if (w.paved) beside.push({ w, off }); else if (off < w.road) free = true; }
    const up = sum ? lift / sum : near[0]?.lift ?? 0.08, g = ground(x, z); let more = 0;
    // (lifted where a ridge of the land would come through between two knots)
    for (const [a, b] of [[c, 0], [0, c], [c, c]]) for (const k of [-1, 1]) more = Math.max(more, (ground(x + a * k / 2, z + b * k / 2) - (g + ground(x + a * k, z + b * k)) / 2) * 1.5 - up * 0.6);
    for (const { w, off } of beside) {
      if (off < w.road + 0.3) { free = true; break; }
      const p = w.path.spot(w.path.nearest([x, z]).s), d = Math.hypot(x - p.x, z - p.z) || 1, t = w.road / d;
      most = Math.max(most, Math.max(ground(p.x + (x - p.x) * t, p.z + (z - p.z) * t) + up, this.dry) + (d - w.road) * 0.3);
    }
    const bed = Math.max(g + up + more, this.dry);
    let y = free || most === -Infinity ? bed : Math.min(bed, most);
    // Sample the same transverse sections as the ribbons at their ends.
    // At a fork blend all approaches, regardless of which one draws this cell.
    let weight = 0, target = 0;
    if (this.modern) for (const { w, off } of beside) {
      if (w.paving.way !== 'asphalt') continue;
      let grade = this.grades.get(w.way);
      if (!grade) this.grades.set(w.way, grade = streetGrade(w.way, ground, w.road));
      const { s } = w.path.nearest([x, z]), p = w.path.spot(s);
      const k = Math.min(1, (w.half + NEAR - off) / NEAR) ** 2;
      target += k * grade(s, (x - p.x) * p.nx + (z - p.z) * p.nz);
      weight += k;
    }
    if (weight) y = Math.max(free ? y : y - 0.04, target / weight + up, this.dry);
    this.heights.set(key, y);
    return y;
  }

  /** How high the surface laid here together lies at a place. */
  top(x: number, z: number) {
    const { cell } = this, i = Math.floor(x / cell), j = Math.floor(z / cell), { near } = this.block(Math.floor(i / BLOCK), Math.floor(j / BLOCK)), u = x / cell - i, v = z / cell - j, [a, b, c, d] = [this.height(i, j, near), this.height(i + 1, j, near), this.height(i + 1, j + 1, near), this.height(i, j + 1, near)];
    return u >= v ? a + (b - a) * u + (c - b) * v : a + (c - d) * u + (d - a) * v;
  }

  /** Whether a place is laid here together, a hand's breadth inside its edge: a lane without pavements that comes in is not to be drawn over it a second time. */
  covers(x: number, z: number) {
    if (!this.ways.some((w) => w.paved && within(w.box, x, z, PAVE))) return false;
    const { cell } = this, i = Math.floor(x / cell), j = Math.floor(z / cell), bi = Math.floor(i / BLOCK), bj = Math.floor(j / BLOCK), { out, near } = this.block(bi, bj), k = (j - bj * BLOCK) * (BLOCK + 1) + i - bi * BLOCK, u = x / cell - i, v = z / cell - j;
    const [a, b, c, d] = [out[k], out[k + 1], out[k + BLOCK + 2], out[k + BLOCK + 1]];
    if ((u > v ? a + (b - a) * u + (c - b) * v : a + (c - d) * u + (d - a) * v) > -0.2) return false;
    let best: Passing | null = null, least = Infinity; for (const w of near) if (w.paved) { const off = toWay(w, x, z) - w.half; if (off < least - 1e-6) { least = off; best = w; } }
    if (!best) return false;
    const { s } = best.path.nearest([x, z]); return this.parts(best.way).some(([from, to]) => s >= from - 0.01 && s <= to + 0.01);
  }

  /** Lays what belongs to this way of the places it shares: every triangle is the nearest way's. `skip`: something else lies here, a bridge. */
  draw(kit: MeshKit, street: Street, skip: (x: number, z: number) => boolean) {
    const parts = this.parts(street); if (!parts.length) return;
    const { cell } = this, number = this.ways.findIndex((w) => w.way === street || w.way.id === street.id), me = this.ways[number], wide = me.half + PAVE * 2 + cell, cells = new Set<number>(), keyOf = (i: number, j: number) => (i + 32768) * 65536 + j + 32768;
    for (const [a, b] of parts) for (let s = a; ; s = Math.min(b, s + cell)) {
      const { x, z } = me.path.spot(s);
      for (let j = Math.floor((z - wide) / cell); j <= (z + wide) / cell; j++) for (let i = Math.floor((x - wide) / cell); i <= (x + wide) / cell; i++) cells.add(keyOf(i, j));
      if (s >= b) break;
    }
    // (everybody who asks must come to the same answer, or a triangle is laid twice or by nobody)
    const mine = (block: Block, ks: readonly number[], x: number, z: number) => {
      const { whose, along, near } = block, first = whose[ks[0]];
      if (first >= 0 && ks.every((k) => whose[k] === first)) return first === number && ks.some((k) => parts.some(([a, b]) => along[k] >= a - 0.01 && along[k] <= b + 0.01));
      let best = -1, least = Infinity; for (const w of near) if (w.paved) { const off = toWay(w, x, z) - w.half; if (off < least - 1e-6) { least = off; best = w.n; } }
      if (best !== number) return false;
      const { s } = me.path.nearest([x, z]); return ks.some((k) => whose[k] === number && parts.some(([a, b]) => along[k] >= a - 0.01 && along[k] <= b + 0.01)) || parts.some(([a, b]) => s >= a - 0.01 && s <= b + 0.01);
    };
    /** whole cells of plain roadway, to be laid in larger pieces */
    const plain = new Set<number>();
    for (const key of cells) {
      const i = Math.floor(key / 65536) - 32768, j = key % 65536 - 32768, bi = Math.floor(i / BLOCK), bj = Math.floor(j / BLOCK), block = this.block(bi, bj), { road, out, near } = block, k0 = (j - bj * BLOCK) * (BLOCK + 1) + i - bi * BLOCK, ks = [k0, k0 + 1, k0 + BLOCK + 2, k0 + BLOCK + 1], x = i * cell, z = j * cell;
      if (ks.every((k) => out[k] >= 0)) continue;
      const both = [[0, 1, 2], [0, 2, 3]].map((t) => mine(block, t.map((n) => ks[n]), x + cell * (t[1] === 1 ? 2 : 1) / 3, z + cell * (t[1] === 1 ? 1 : 2) / 3));
      if (!both[0] && !both[1]) continue;
      const knots = ks.map((k, n): Knot => ({ x: x + (n === 1 || n === 2 ? cell : 0), z: z + (n > 1 ? cell : 0), y: 0, road: road[k], out: out[k] }));
      if (knots.every((k) => skip(k.x, k.z))) continue;
      knots.forEach((k, n) => { k.y = this.height(i + (n === 1 || n === 2 ? 1 : 0), j + (n > 1 ? 1 : 0), near); });
      // A one-way Metrobus lane can pass between all four corners of a
      // 4 m cell. Split only cells along its course, on the same two planes.
      const step = near.reduce((by, w) => w.paving.way === 'busAsphalt' &&
        toWay(w, x + cell / 2, z + cell / 2) <= w.road + cell * Math.SQRT1_2
        ? Math.min(by, w.road < 3 ? 1 : 2) : by, cell);
      if (step === cell && both[0] && both[1] && knots.every((k) => k.road < 0 && k.out < 0) && near.every((w) => w.paving.way === me.paving.way || w.way.kind === 'steps' || knots.every((k) => toWay(w, k.x, k.z) >= w.road))) { plain.add(key); continue; }
      if (both[0]) this.lay(kit, [knots[0], knots[1], knots[2]], near, me, cell / step);
      if (both[1]) this.lay(kit, [knots[0], knots[2], knots[3]], near, me, cell / step);
    }
    // as large as they go without leaving the land by more than a finger's breadth
    const high = (i: number, j: number) => this.heights.get(keyOf(i, j))!;
    for (const key of plain) {
      const i = Math.floor(key / 65536) - 32768, j = key % 65536 - 32768; let w = 1, d = 1;
      const fits = (w: number, d: number) => {
        const a = high(i, j), b = high(i + w, j), c = high(i + w, j + d), e = high(i, j + d);
        for (let v = 0; v <= d; v++) for (let u = 0; u <= w; u++) { const s = u / w, t = v / d; if (Math.abs(high(i + u, j + v) - (s > t ? a + (b - a) * s + (c - b) * t : a + (c - e) * s + (e - a) * t)) > 0.012) return false; }
        return true;
      };
      const row = (from: number, to: number, at: number) => { for (let u = from; u < to; u++) if (!plain.has(keyOf(i + u, j + at))) return false; return true; };
      const column = (from: number, to: number, at: number) => { for (let v = from; v < to; v++) if (!plain.has(keyOf(i + at, j + v))) return false; return true; };
      for (let more = true; more && w < 10 && d < 10;) { more = false; if (column(0, d, w) && fits(w + 1, d)) { w++; more = true; } if (row(0, w, d) && fits(w, d + 1)) { d++; more = true; } }
      for (let u = 0; u < w; u++) for (let v = 0; v < d; v++) plain.delete(keyOf(i + u, j + v));
      // (every knot of its edge is a corner of it, or the land would glint through between it and its neighbours)
      const at = (u: number, v: number) => v3((i + u) * cell, high(i + u, j + v), (j + v) * cell), edge: [number, number][] = [];
      for (let u = 0; u < w; u++) edge.push([u, 0]); for (let v = 0; v < d; v++) edge.push([w, v]); for (let u = w; u > 0; u--) edge.push([u, d]); for (let v = d; v > 0; v--) edge.push([0, v]);
      kit.material = me.paving.way;
      if (w > 1 && d > 1) { const middle = at(w >> 1, d >> 1); edge.forEach((p, n) => { const q = edge[(n + 1) % edge.length]; kit.tri(middle, at(...p), at(...q), UP); }); }
      else for (let u = 0; u < w; u++) for (let v = 0; v < d; v++) { kit.tri(at(u, v), at(u + 1, v), at(u + 1, v + 1), UP); kit.tri(at(u, v), at(u + 1, v + 1), at(u, v + 1), UP); }
    }
  }

  /** One triangle of the net: cut along the kerb and along the outer edge. */
  private lay(kit: MeshKit, three: readonly Knot[], near: readonly Passing[], me: Way, divisions: number) {
    if (divisions > 1) {
      const mid = (a: Knot, b: Knot) => ({ x: (a.x+b.x)/2, z: (a.z+b.z)/2, y: (a.y+b.y)/2, road: (a.road+b.road)/2, out: (a.out+b.out)/2 });
      const [a,b,c] = three, u = mid(a,b), v = mid(b,c), w = mid(c,a);
      for (const piece of [[a,u,w],[b,v,u],[c,w,v],[u,v,w]]) this.lay(kit, piece, near, me, divisions / 2);
      return;
    }
    const { kerb } = this, whole = cut(three, 'out', 0, -1); if (whole.length < 3) return;
    const flat = (ring: readonly Knot[], h: number, m: string) => { if (ring.length < 3) return; kit.material = m; kit.fan(ring.map((k) => v3(k.x, k.y + h, k.z)), UP); };
    // the sides: of the kerb towards the roadway, of all of it outwards
    const side = (ring: readonly Knot[], of: 'road' | 'out', low: number, high: number) => { for (let n = 0; n < ring.length; n++) { const a = ring[n], b = ring[(n + 1) % ring.length]; if (a[of] !== 0 || b[of] !== 0) continue; const c = ring.find((k) => k[of] !== 0); if (!c) continue; const ux = b.x - a.x, uz = b.z - a.z, k = ux * (c.z - a.z) - uz * (c.x - a.x) > 0 ? 1 : -1; kit.material = 'stone'; kit.quad(v3(a.x, a.y + low, a.z), v3(b.x, b.y + low, b.z), v3(b.x, b.y + high, b.z), v3(a.x, a.y + high, a.z), v3(uz * k, 0, -ux * k)); } };
    const road = cut(whole, 'road', 0, -1), walk = cut(whole, 'road', 0, 1), HIGH = me.paving.high ?? KERB_HIGH;
    const skirt = this.modern && me.paving.way === 'asphalt' ? 5 : SKIRT;
    if (road.length > 2) { this.pave(kit, road, near, me); side(road, 'out', -skirt, 0); }
    if (walk.length < 3) return;
    side(walk, 'road', 0, HIGH); side(walk, 'out', -skirt, HIGH);
    if (kerb) { flat(cut(walk, 'road', kerb, -1), HIGH, me.paving.kerb!); flat(cut(walk, 'road', kerb, 1), HIGH, me.paving.walk!); } else flat(walk, HIGH, me.paving.walk!);
  }

  /** The roadway: of the greatest way that runs here, and where none does, of the nearest. */
  private pave(kit: MeshKit, ring: Knot[], near: readonly Passing[], me: Way) {
    const flat = (r: readonly Knot[], m: string) => { if (r.length < 3) return; kit.material = m; kit.fan(r.map((k) => v3(k.x, k.y, k.z)), UP); };
    const here = near.filter((w) => w.way.kind !== 'steps').map((w) => ({ w, off: ring.map((k) => within(w.box, k.x, k.z, 3) ? toWay(w, k.x, k.z) - w.road : 9) })).filter(({ off }) => off.some((v) => v < 0)).sort((a, b) => b.w.rank - a.w.rank || (a.w.way.id < b.w.way.id ? -1 : 1));
    if (here.every(({ w }) => w.paving.way === me.paving.way)) return flat(ring, me.paving.way);
    let rest: Knot[] = ring;
    for (const { w } of here) {
      const told = rest.map((k) => ({ ...k, off: toWay(w, k.x, k.z) - w.road }));
      flat(cut(told, 'off', 0, -1), w.paving.way); rest = cut(told, 'off', 0, 1);
      if (rest.length < 3) return;
    }
    flat(rest, me.paving.way);
  }
}
const grown = (b: Box, by: number): Box => [b[0] - by, b[1] - by, b[2] + by, b[3] + by];
/** What of a convex ring has a value below (`keep` −1) or above (1) a mark; on the cut the value is the mark itself. */
function cut<T extends Knot, K extends keyof T>(ring: readonly T[], of: K, mark: number, keep: 1 | -1): T[] {
  const out: T[] = [];
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i], q = ring[(i + 1) % ring.length], a = ((p[of] as number) - mark) * keep, b = ((q[of] as number) - mark) * keep;
    if (a >= 0) out.push(p);
    if ((a > 0 && b < 0) || (a < 0 && b > 0)) {
      // (from the same end whichever way round, so that neighbours cut at the same place)
      const [e, f] = p.x < q.x || (p.x === q.x && p.z < q.z) ? [p, q] : [q, p], t = (mark - (e[of] as number)) / ((f[of] as number) - (e[of] as number)), it = { ...e };
      for (const name of Object.keys(e) as K[]) (it as Record<K, number>)[name] = (e[name] as number) + ((f[name] as number) - (e[name] as number)) * t;
      // (an edge both ends of which lie on another cut stays on it)
      (it as Record<K, number>)[of] = mark; out.push(it);
    }
  }
  return out;
}

const KNOWN = new WeakMap<readonly Street[], WeakMap<Ground, Map<string, Junctions>>>();
/** The meetings of a town's ways; worked out once for all who draw one of them. */
export function junctionsOf(streets: readonly Street[], ground: Ground, detail: Detail, year: number): Junctions {
  let by = KNOWN.get(streets); if (!by) KNOWN.set(streets, by = new WeakMap());
  let all = by.get(ground); if (!all) by.set(ground, all = new Map());
  const key = `${detail}/${year}`; let it = all.get(key); if (!it) all.set(key, it = new Junctions(streets, ground, detail, year));
  return it;
}
