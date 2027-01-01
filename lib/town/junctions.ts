import { inRing } from '../../src/geometry/planar.ts';
import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from './build.ts';
import type { Ground, P, Street } from './city.ts';
import { TODAY_MOUTH } from './monuments/santaClaraHeads.ts';
import { pavingRank, courseOf, liftOf, pavingsOf, type Paving, type Pavings } from './paving.ts';
import type { Path } from './walls.ts';
import { waterIn } from './years.ts';
import { STREET_SKIRT, streetGrade } from './streetGrade.ts';
import { StreetIndex, boxOf, meet, type Box } from './streetIndex.ts';

// Where ways with pavements meet. Along its length such a street is a ribbon (ways.ts); a ribbon each, though, leaves scraps of kerb and holes between them
// where three ways come together at a sharp angle, or two run side by side. So near another way the ribbons stop, and one surface is
// laid for all of them: the roadways grown into one, its corners rounded as kerbs are, what is too narrow to stand on filled up with roadway;
// round it one kerb and one pavement. An island is left only where there is room for one.
//
// It is worked out on a net of small triangles, the same for whoever asks: at each knot how far it is to the roadway's edge, and to the pavement's outer
// edge. A straight kerb is straight in it to the millimetre, and neighbours always agree, so nothing gapes between them.

const UP = v3(0, 1, 0);
/** Held by a wall above the street beside them: never laid together with it (almeidaWall.ts). */
const APART = new Set(['rua-adolfo-coelho-3']);
/** the net's cells, m, by detail; a block of it, cells */
const CELL = [2, 4], BLOCK = 20;
/** what is narrower than twice this between two roadways is roadway, and between two pavements pavement; corners are as round as that, m */
const FILL = 2.2, PAVE = 1.6;
/** the net does not see the thin end of a wedge between two ways: it fills up so much sooner, m */
const EARLY = 3;
/** within so much of a way's outer edge it has a say in how high the surface lies, m */
const NEAR = 3.3;
/** a kerb: its breadth and height, m */
const KERB = 0.2, KERB_HIGH = 0.13;
/** a pavement goes under the edge of a square so far, m */
const UNDER = 0.15;
/** a strip down the middle from this share of the width is a roadway and goes on over a crossing; a gutter does not */
const STRIP = 0.35;

type Way = { n: number; way: Street; path: Path; /** half the roadway, and half of all of it */ road: number; half: number; paving: Paving; /** it has pavements */ paved: boolean; lift: number; rank: number; box: Box };
/** Only segments touching the block. Each stores x, z, dx, dz and squared length. */
type Passing = Way & { segments: Float64Array };
/** Of a block's knots: how far to the roadway's edge, less than 0 on it, and to the outer edge of the pavement; which paved way is the nearest (its number, −1: none), and where along it; and the ways that come by. */
type Block = { road: Float32Array; out: Float32Array; whose: Int16Array; along: Float64Array; near: Passing[] };
/** A corner of a piece: its place on the plan, its height, and the two distances. */
type Knot = { x: number; z: number; y: number; road: number; out: number; off?: number };

const within = (b: Box, x: number, z: number, by = 0) => x > b[0] - by && x < b[2] + by && z > b[1] - by && z < b[3] + by;
const toLine = (points: readonly P[], from: number, to: number, x: number, z: number) => {
  let least = Infinity;
  for (let i = from; i < to; i++) { const [ax, az] = points[i], dx = points[i + 1][0] - ax, dz = points[i + 1][1] - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), px = ax + dx * t - x, pz = az + dz * t - z, l = px * px + pz * pz; if (l < least) least = l; }
  return Math.sqrt(least);
};
// The along value is only needed for knots actually visited by an approach.
// Preserve the full projection for grading. Membership uses the original
// float32 station, including on the last centimetre of a shared interval.
function station(block: Block, k: number, way: Way, x: number, z: number) {
  const cached = block.along[k];
  if (!Number.isNaN(cached)) return cached;
  return block.along[k] = way.path.nearest([x, z]).s;
}

function shared(parts: readonly [number, number][], s: number) {
  for (let i = 0; i < parts.length; i++) {
    if (s >= parts[i][0] - 0.01 && s <= parts[i][1] + 0.01) return true;
  }
  return false;
}

function toWay(w: Passing, x: number, z: number) {
  const a = w.segments;
  let least = Infinity;
  for (let i = 0; i < a.length; i += 5) {
    const ax = a[i], az = a[i+1], dx = a[i+2], dz = a[i+3];
    const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / a[i+4]));
    const px = ax + dx * t - x, pz = az + dz * t - z, d = px * px + pz * pz;
    if (d < least) least = d;
  }
  return Math.sqrt(least);
}
// Rasterise each segment only where its way can affect the net. A seam
// needs both ends of a crossing edge. A drawn cell has at least one knot
// inside PAVE, so its other knots are at most a diagonal farther away.
// Account for the full pavement width when comparing roadway distances.
function distances(near: readonly Passing[], x0: number, z0: number, cell: number, n: number, rim: number) {
  const size = n * n, road = new Float64Array(size).fill(99), out = new Float64Array(size).fill(99);
  const whose = new Int16Array((BLOCK + 1) ** 2).fill(-1);
  const closest = new Float64Array(size).fill(Infinity), touched = new Uint16Array(size);
  const pavement = near.reduce((width, w) => Math.max(width, w.half - w.road), 0);
  // Ownership is needed to 6 m. Leave another metre for rounding and ties.
  const margin = Math.max(6, Math.max(FILL, PAVE) + cell * Math.SQRT2) + 1;
  for (const w of near) {
    const a = w.segments, radius = w.road + pavement + margin;
    let count = 0;
    for (let s = 0; s < a.length; s += 5) {
      const ax = a[s], az = a[s+1], dx = a[s+2], dz = a[s+3], length2 = a[s+4];
      const left = Math.max(0, Math.ceil((Math.min(ax, ax + dx) - radius - x0) / cell));
      const right = Math.min(n - 1, Math.floor((Math.max(ax, ax + dx) + radius - x0) / cell));
      const top = Math.max(0, Math.ceil((Math.min(az, az + dz) - radius - z0) / cell));
      const bottom = Math.min(n - 1, Math.floor((Math.max(az, az + dz) + radius - z0) / cell));
      for (let j = top; j <= bottom; j++) {
        const z = z0 + j * cell, alongZ = (z - az) * dz;
        for (let i = left, k = j * n + left; i <= right; i++, k++) {
          const x = x0 + i * cell;
          const t = Math.min(1, Math.max(0, ((x - ax) * dx + alongZ) / length2));
          const px = ax + dx * t - x, pz = az + dz * t - z, d = px * px + pz * pz;
          if (d >= closest[k]) continue;
          if (closest[k] === Infinity) touched[count++] = k;
          closest[k] = d;
        }
      }
    }
    // Apply each way once, in snapshot order. Preserve double precision
    // through the tie break, then round the finished fields as before.
    for (let p = 0; p < count; p++) {
      const k = touched[p], off = Math.sqrt(closest[k]);
      closest[k] = Infinity;
      if (off - w.road < road[k]) road[k] = off - w.road;
      if (!w.paved || off - w.half >= out[k] - 1e-6) continue;
      out[k] = off - w.half;
      if (out[k] >= 6) continue;
      const i = k % n - rim, j = Math.floor(k / n) - rim;
      if (i >= 0 && j >= 0 && i <= BLOCK && j <= BLOCK) whose[j * (BLOCK + 1) + i] = w.n;
    }
  }
  return { road: new Float32Array(road), out: new Float32Array(out), whose };
}


// A compiler supplies a different height sampler for each street. Share only
// the horizontal net. Grades and heights must record their own DEM dependencies.
type Plan = {
  ways: Way[];
  index: StreetIndex<Way>;
  widest: number;
  squares: { ring: P[]; box: Box }[];
  blocks: Map<number, Block>;
  found: Map<string, [number, number][]>;
  paved: Map<number, Way[]>;
};
const plans = new WeakMap<Pavings, Map<string, Plan>>();
const bin = (v: number) => Math.floor(v / 64);

export class Junctions {
  private readonly ways: Way[];
  private readonly index: StreetIndex<Way>;
  private readonly widest: number;
  private readonly squares: { ring: P[]; box: Box }[];
  private readonly ground: Ground;
  private readonly cell: number;
  private readonly kerb: number;
  private readonly strips: boolean;
  private readonly dry: number;
  private readonly blocks: Plan['blocks'];
  private readonly paved: Plan['paved'];
  private readonly heights = new Map<number, number>();
  private readonly found: Plan['found'];
  private readonly grades = new Map<Street, ReturnType<typeof streetGrade>>();

  constructor(streets: readonly Street[], ground: Ground, detail: Detail, year: number, plan = pavingsOf(streets, year)) {
    this.ground = ground; this.cell = CELL[detail] ?? CELL[1]; this.kerb = detail ? 0 : KERB; this.strips = detail < 2; this.dry = waterIn(year) + 0.4;
    let by = plans.get(plan);
    if (!by) plans.set(plan, by = new Map());
    const key = `${detail}/${year}`, known = by.get(key);
    if (known) {
      this.ways = known.ways; this.squares = known.squares; this.blocks = known.blocks;
      this.index = known.index; this.widest = known.widest;
      this.found = known.found; this.paved = known.paved;
      return;
    }
    this.blocks = new Map(); this.found = new Map(); this.paved = new Map();
    this.ways = streets.filter((s) => s.kind !== 'bridge' && s.kind !== 'square' && s.line.length > 1 && !APART.has(s.id)).map((way, n) => {
      const paving = plan.get(way)!, path = courseOf(way), half = way.width / 2;
      return { n, way, path, half, road: half - (paving.side ?? 0), paving, paved: !!paving.side, lift: liftOf(way, detail), rank: pavingRank(way), box: boxOf(path.points, half) };
    });
    this.index = new StreetIndex(this.ways);
    this.widest = this.ways.reduce((max, w) => Math.max(max, w.half, w.road), 0);
    this.squares = streets.filter((s) => s.kind === 'square' && s.line.length > 2).map((s) => ({ ring: [...s.line, s.line[0]], box: boxOf(s.line, 0) }));
    for (const w of this.ways) if (w.paved) {
      const [a,b,c,d] = grown(w.box, PAVE);
      for (let i = bin(a); i <= bin(c); i++) for (let j = bin(b); j <= bin(d); j++) {
        const k = i * 65536 + j, group = this.paved.get(k);
        if (group) group.push(w); else this.paved.set(k, [w]);
      }
    }
    by.set(key, { ways: this.ways, index: this.index, widest: this.widest, squares: this.squares, blocks: this.blocks, found: this.found, paved: this.paved });
  }

  /** The lengths of a way that are laid together with others. */
  parts(street: Street): [number, number][] {
    const known = this.found.get(street.id); if (known) return known;
    const out: [number, number][] = [], me = this.ways.find((w) => w.way === street || w.way.id === street.id);
    if (me?.paved) {
      const { path, half } = me, L = path.length, n = Math.max(1, Math.ceil(L)),
        // so near that what is between them is filled up (FILL, PAVE): roadways with a pavement between, or two pavements
        reach = (w: Way) => Math.max(me.road + w.road + FILL * 2, w.paved ? half + w.half + PAVE * 2 : 0, half + w.half) + EARLY,
        // A conservative search box, followed by the exact per-way reach.
        search = grown(me.box, Math.max(me.road, half) + this.widest + 2 * Math.max(FILL, PAVE) + EARLY + 1),
        others = this.index.query(search).filter((w) => w !== me && meet(grown(w.box, reach(w)), me.box)).map((w) => {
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
    for (const { ring, box } of among) if (within(box, x, z, 12)) { const off = toLine(ring, 0, ring.length - 1, x, z); least = Math.min(least, inRing(x, z, ring) ? -off : off); }
    return least;
  }

  private block(bi: number, bj: number): Block {
    const key = bi * 65536 + bj; let block = this.blocks.get(key); if (block) return block;
    // a rim as wide as what is looked for in it
    const { cell } = this, reach = FILL + cell * 1.5, rim = Math.ceil(reach / cell) + 1, n = BLOCK + 1 + 2 * rim, x0 = (bi * BLOCK - rim) * cell, z0 = (bj * BLOCK - rim) * cell, size = (n - 1) * cell, here: Box = [x0 - 8, z0 - 8, x0 + size + 8, z0 + size + 8];
    const near: Passing[] = [];
    for (const w of this.index.query(here)) {
      const { points } = w.path, segments: number[] = [];
      for (let i = 1; i < points.length; i++) {
        const a = points[i-1], b = points[i], h = w.half;
        if (Math.min(a[0], b[0]) - h >= here[2] || Math.max(a[0], b[0]) + h <= here[0]
          || Math.min(a[1], b[1]) - h >= here[3] || Math.max(a[1], b[1]) + h <= here[1]) continue;
        const dx = b[0] - a[0], dz = b[1] - a[1];
        segments.push(a[0], a[1], dx, dz, dx * dx + dz * dz || 1);
      }
      if (segments.length) near.push({ ...w, segments: new Float64Array(segments) });
    }
    const { road, out, whose } = distances(near, x0, z0, cell, n, rim);
    // the streets by the river open to the bridge of Santa Clara: within its mouth all is roadway
    if (near.some((w) => w.way.id === 'rotunda-da-portagem' || /^avenida-emidio-navarro-(oeste-)?cais$/.test(w.way.id))) for (let k = 0; k < n * n; k++) {
      const x = x0 + k % n * cell, z = z0 + Math.floor(k / n) * cell, edge = Math.min(99, ...TODAY_MOUTH.map(([ax, az], i) => { const [bx, bz] = TODAY_MOUTH[(i + 1) % TODAY_MOUTH.length], t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2))); return Math.hypot(ax + (bx - ax) * t - x, az + (bz - az) * t - z); }));
      if (edge < 40) road[k] = Math.min(road[k], inRing(x, z, TODAY_MOUTH) ? -edge : edge);
    }
    const along = new Float64Array(whose.length).fill(NaN);
    const inner = (field: Float32Array, by: number) => {
      // everything nearer than `by` to a place that is `by` away from all of them is left out: so gaps fill up and corners are rounded
      const done = new Float32Array((BLOCK + 1) ** 2), limit = reach * reach * 1.4;
      const least = new Float64Array(done.length);
      for (let j = 0, m = 0; j <= BLOCK; j++) for (let i = 0; i <= BLOCK; i++, m++) {
        const v = field[(j + rim) * n + i + rim];
        if (v >= by) done[m] = v;
        else least[m] = limit;
      }
      // Only knots inside the seam's expanded bounds can improve the
      // capped distance. Keep both directed edges in winding order.
      const radius = Math.sqrt(limit);
      const mark = (p: number, q: number, r: number, a: boolean, b: boolean, c: boolean) => {
        const u = a === b ? q : p, v = a === b ? r : q;
        const w = b === c || a === b ? r : q, h = w === r ? p : r;
        const t = (by - field[u]) / (field[v] - field[u]), f = (by - field[w]) / (field[h] - field[w]);
        const ux = u % n, uz = (u - ux) / n, vx = v % n, vz = (v - vx) / n;
        const wx = w % n, wz = (w - wx) / n, hx = h % n, hz = (h - hx) / n;
        const ax = x0 + (ux + (vx - ux) * t) * cell, az = z0 + (uz + (vz - uz) * t) * cell;
        const bx = x0 + (wx + (hx - wx) * f) * cell, bz = z0 + (wz + (hz - wz) * f) * cell;
        const dx = bx - ax, dz = bz - az, length2 = dx * dx + dz * dz || 1;
        const left = Math.max(0, Math.ceil((Math.min(ax, bx) - radius - x0) / cell) - rim);
        const right = Math.min(BLOCK, Math.floor((Math.max(ax, bx) + radius - x0) / cell) - rim);
        const top = Math.max(0, Math.ceil((Math.min(az, bz) - radius - z0) / cell) - rim);
        const bottom = Math.min(BLOCK, Math.floor((Math.max(az, bz) + radius - z0) / cell) - rim);
        for (let y = top; y <= bottom; y++) {
          const pz = z0 + (y + rim) * cell - az;
          for (let x = left, m = y * (BLOCK + 1) + left; x <= right; x++, m++) {
            if (least[m] === 0) continue;
            const px = x0 + (x + rim) * cell - ax;
            const along = Math.min(1, Math.max(0, (px * dx + pz * dz) / length2));
            const qx = px - dx * along, qz = pz - dz * along, d = qx * qx + qz * qz;
            if (d < least[m]) least[m] = d;
          }
        }
      };
      for (let j = 0; j + 1 < n; j++) for (let i = 0; i + 1 < n; i++) {
        const k = j * n + i, a = field[k] < by, b = field[k + 1] < by;
        const c = field[k + n + 1] < by, d = field[k + n] < by;
        if (a !== b || b !== c) mark(k, k + 1, k + n + 1, a, b, c);
        if (a !== c || c !== d) mark(k, k + n + 1, k + n, a, c, d);
      }
      for (let m = 0; m < done.length; m++) {
        if (done[m] === 0) done[m] = by - Math.sqrt(least[m]);
      }
      return done;
    };
    block = { road: inner(road, FILL), out: inner(out, PAVE), whose, along, near };
    const squares = this.squares.filter(q => meet(grown(q.box, 12), here));
    if (squares.length) for (let j = 0, m = 0; j <= BLOCK; j++) for (let i = 0; i <= BLOCK; i++, m++) if (block.out[m] < 3) block.out[m] = Math.max(block.out[m], -this.toSquare(x0 + (i + rim) * cell, z0 + (j + rim) * cell, squares) - UNDER);
    this.blocks.set(key, block);
    return block;
  }

  // An outer knot can be outside every approach but still support a cut
  // triangle. Prefer the block that actually lays pavement at that knot.
  // When both sides do, use a fixed order independent of the worker.
  private edgeLift(i: number, j: number) {
    for (let z = j; z >= j - 1; z--) for (let x = i; x >= i - 1; x--) {
      const bi = Math.floor(x / BLOCK), bj = Math.floor(z / BLOCK);
      const { out, near } = this.block(bi, bj);
      const k = (z - bj * BLOCK) * (BLOCK + 1) + x - bi * BLOCK;
      if (out[k] < 0 || out[k+1] < 0 || out[k+BLOCK+1] < 0 || out[k+BLOCK+2] < 0) return near[0]?.lift ?? 0.08;
    }
    return this.block(Math.floor(i / BLOCK), Math.floor(j / BLOCK)).near[0]?.lift ?? 0.08;
  }

  /** The surface's height at a knot of the net: over the land, or as steep a pavement as one can walk where a bank rises beside it. */
  private height(i: number, j: number, block: Block, knot: number) {
    const { near } = block;
    const key = (i + 32768) * 65536 + j + 32768, known = this.heights.get(key); if (known !== undefined) return known;
    const { ground, cell: c } = this, x = i * c, z = j * c; let lift = 0, sum = 0, most = -Infinity, free = false;
    const beside: { w: Way; off: number; s: number; p: ReturnType<Path['spot']> }[] = [];
    for (const w of near) {
      if (!within(w.box, x, z, NEAR)) continue;
      const off = toWay(w, x, z), k = w.half + NEAR - off;
      if (k <= 0) continue;
      sum += k; lift += w.lift * k;
      if (w.paved) {
        const s = block.whose[knot] === w.n ? station(block, knot, w, x, z) : w.path.nearest([x, z]).s;
        beside.push({ w, off, s, p: w.path.spot(s) });
      } else if (off < w.road) free = true;
    }
    const up = sum ? lift / sum : i % BLOCK === 0 || j % BLOCK === 0 ? this.edgeLift(i, j) : near[0]?.lift ?? 0.08;
    const g = ground(x, z); let more = 0;
    // (lifted where a ridge of the land would come through between two knots)
    for (let d = -c; d <= c; d += 2 * c) {
      more = Math.max(more,
        (ground(x + d / 2, z) - (g + ground(x + d, z)) / 2) * 1.5 - up * 0.6,
        (ground(x, z + d / 2) - (g + ground(x, z + d)) / 2) * 1.5 - up * 0.6,
        (ground(x + d / 2, z + d / 2) - (g + ground(x + d, z + d)) / 2) * 1.5 - up * 0.6);
    }
    for (const { w, off, p } of beside) {
      if (off < w.road + 0.3) { free = true; break; }
      const d = Math.hypot(x - p.x, z - p.z) || 1, t = w.road / d;
      most = Math.max(most, Math.max(ground(p.x + (x - p.x) * t, p.z + (z - p.z) * t) + up, this.dry) + (d - w.road) * 0.3);
    }
    const bed = Math.max(g + up + more, this.dry);
    let y = free || most === -Infinity ? bed : Math.min(bed, most);
    // Sample the same transverse sections as the ribbons at their ends.
    // At a fork blend all approaches, regardless of which one draws this cell.
    let weight = 0, target = 0;
    for (const { w, off, s, p } of beside) {
      let grade = this.grades.get(w.way);
      if (!grade) this.grades.set(w.way, grade = streetGrade(w.way, ground, w.road));
      const k = Math.min(1, (w.half + NEAR - off) / NEAR) ** 2;
      target += k * grade(s, (x - p.x) * p.nx + (z - p.z) * p.nz);
      weight += k;
    }
    if (weight) y = Math.max(free ? y : y - 0.04, target / weight + up, this.dry);
    // At the Portagem fork the Metrobus reservation leaves the shared
    // mesh between the upper street and the lower quay. The uphill road
    // must not lift half a lane above the independent transit ribbon.
    const fork = Math.hypot(x + 304, z - 254);
    if (fork < 32) for (const w of near) {
      if (w.way.id !== 'metrobus-cais') continue;
      const { s, away } = w.path.nearest([x, z]);
      if (away >= w.road + NEAR) continue;
      let grade = this.grades.get(w.way);
      if (!grade) this.grades.set(w.way, grade = streetGrade(w.way, ground, w.road));
      const p = w.path.spot(s), u = (x - p.x) * p.nx + (z - p.z) * p.nz;
      const level = Math.max(bed, grade(s, u, x, z) + w.lift);
      const blend = Math.min(1, (32 - fork) / 12, (w.road + NEAR - away) / 2);
      y += (level - y) * blend;
      break;
    }
    this.heights.set(key, y);
    return y;
  }

  /** How high the surface laid here together lies at a place. */
  top(x: number, z: number) {
    const { cell } = this, i = Math.floor(x / cell), j = Math.floor(z / cell);
    const bi = Math.floor(i / BLOCK), bj = Math.floor(j / BLOCK), block = this.block(bi, bj);
    const k = (j - bj * BLOCK) * (BLOCK + 1) + i - bi * BLOCK, u = x / cell - i, v = z / cell - j;
    const a = this.height(i, j, block, k), b = this.height(i + 1, j, block, k + 1);
    const c = this.height(i + 1, j + 1, block, k + BLOCK + 2), d = this.height(i, j + 1, block, k + BLOCK + 1);
    return u >= v ? a + (b - a) * u + (c - b) * v : a + (c - d) * u + (d - a) * v;
  }

  /** Whether a pavement lies at a place laid here together, inside its kerb: at a corner and at the mouth of a side street the roadway goes farther than along the street. */
  walked(x: number, z: number) {
    const { cell } = this, i = Math.floor(x / cell), j = Math.floor(z / cell), bi = Math.floor(i / BLOCK), bj = Math.floor(j / BLOCK), { road } = this.block(bi, bj), k = (j - bj * BLOCK) * (BLOCK + 1) + i - bi * BLOCK, u = x / cell - i, v = z / cell - j;
    const [a, b, c, d] = [road[k], road[k + 1], road[k + BLOCK + 2], road[k + BLOCK + 1]];
    return (u > v ? a + (b - a) * u + (c - b) * v : a + (c - d) * u + (d - a) * v) > this.kerb;
  }

  /** Whether a place is laid here together, a hand's breadth inside its edge (or as far from it as asked): a lane without pavements that comes in is not to be drawn over it a second time. */
  covers(x: number, z: number, inside = 0.2) {
    if (!this.paved.get(bin(x) * 65536 + bin(z))?.some((w) => within(w.box, x, z, PAVE))) return false;
    const { cell } = this, i = Math.floor(x / cell), j = Math.floor(z / cell), bi = Math.floor(i / BLOCK), bj = Math.floor(j / BLOCK), { out, near } = this.block(bi, bj), k = (j - bj * BLOCK) * (BLOCK + 1) + i - bi * BLOCK, u = x / cell - i, v = z / cell - j;
    const [a, b, c, d] = [out[k], out[k + 1], out[k + BLOCK + 2], out[k + BLOCK + 1]];
    if ((u > v ? a + (b - a) * u + (c - b) * v : a + (c - d) * u + (d - a) * v) > -inside) return false;
    let best: Passing | null = null, least = Infinity; for (const w of near) if (w.paved) { const off = toWay(w, x, z) - w.half; if (off < least - 1e-6) { least = off; best = w; } }
    if (!best) return false;
    const parts = this.parts(best.way);
    return parts.length > 0 && shared(parts, best.path.nearest([x, z]).s);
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
    const onPart = (block: Block, k: number, x: number, z: number) =>
      block.whose[k] === number && shared(parts, Math.fround(station(block, k, me, x, z)));
    const mine = (block: Block, k: number, x: number, z: number, lower: boolean) => {
      const { whose, near } = block;
      const b = k + (lower ? 1 : BLOCK + 1), c = k + BLOCK + 2;
      const first = whose[k], same = first >= 0 && first === whose[b] && first === whose[c];
      if (same) {
        if (first !== number) return false;
      } else {
        const cx = x + cell * (lower ? 2 : 1) / 3, cz = z + cell * (lower ? 1 : 2) / 3;
        let best = -1, least = Infinity;
        for (const w of near) if (w.paved) {
          const off = toWay(w, cx, cz) - w.half;
          if (off < least - 1e-6) { least = off; best = w.n; }
        }
        if (best !== number) return false;
      }
      if (onPart(block, k, x, z) || onPart(block, b, lower ? x + cell : x, lower ? z : z + cell)
        || onPart(block, c, x + cell, z + cell)) return true;
      if (same) return false;
      return shared(parts, me.path.nearest([x + cell * (lower ? 2 : 1) / 3, z + cell * (lower ? 1 : 2) / 3]).s);
    };
    /** whole cells of plain roadway, to be laid in larger pieces */
    const plain = new Set<number>();
    for (const key of cells) {
      const i = Math.floor(key / 65536) - 32768, j = key % 65536 - 32768;
      const bi = Math.floor(i / BLOCK), bj = Math.floor(j / BLOCK), block = this.block(bi, bj), { road, out, near } = block;
      const a = (j - bj * BLOCK) * (BLOCK + 1) + i - bi * BLOCK, b = a + 1, c = a + BLOCK + 2, d = a + BLOCK + 1;
      if (out[a] >= 0 && out[b] >= 0 && out[c] >= 0 && out[d] >= 0) continue;
      const x = i * cell, z = j * cell;
      const lower = mine(block, a, x, z, true), upper = mine(block, a, x, z, false);
      if (!lower && !upper) continue;
      if (skip(x, z) && skip(x + cell, z) && skip(x + cell, z + cell) && skip(x, z + cell)) continue;
      const knots: Knot[] = [
        { x, z, y: this.height(i, j, block, a), road: road[a], out: out[a] },
        { x: x + cell, z, y: this.height(i + 1, j, block, b), road: road[b], out: out[b] },
        { x: x + cell, z: z + cell, y: this.height(i + 1, j + 1, block, c), road: road[c], out: out[c] },
        { x, z: z + cell, y: this.height(i, j + 1, block, d), road: road[d], out: out[d] },
      ];
      // A one-way Metrobus lane can pass between all four corners of a
      // 4 m cell. Split only cells along its course, on the same two planes.
      const step = near.reduce((by, w) => w.paving.way === 'busAsphalt' &&
        toWay(w, x + cell / 2, z + cell / 2) <= w.road + cell * Math.SQRT1_2
        ? Math.min(by, w.road < 3 ? 1 : 2) : by, cell);
      if (step === cell && !me.paving.first && lower && upper && knots.every((k) => k.road < 0 && k.out < 0) && near.every((w) => (w.paving.way === me.paving.way && !this.strip(w)) || w.way.kind === 'steps' || knots.every((k) => toWay(w, k.x, k.z) >= w.road))) { plain.add(key); continue; }
      if (lower) this.lay(kit, [knots[0], knots[1], knots[2]], near, me, cell / step);
      if (upper) this.lay(kit, [knots[0], knots[2], knots[3]], near, me, cell / step);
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
    const side = (ring: readonly Knot[], of: 'road' | 'out', low: number, high: number) => {
      for (let n = 0; n < ring.length; n++) {
        const a = ring[n], b = ring[(n + 1) % ring.length];
        if (a[of] !== 0 || b[of] !== 0) continue;
        const c = ring.find(k => k[of] !== 0);
        if (!c) continue;
        const ux = b.x - a.x, uz = b.z - a.z;
        const k = ux * (c.z - a.z) - uz * (c.x - a.x) > 0 ? 1 : -1;
        // A reserved lane continues onto its own slightly recessed
        // ribbon. Carry its surfacing over that joint, clear of the kerbs.
        const x = (a.x + b.x) / 2, z = (a.z + b.z) / 2;
        const transit = !high && near.some(w => w.way.id === 'metrobus-cais' &&
          within(w.box, x, z, 0) && toWay(w, x, z) < w.road);
        kit.material = transit ? 'busAsphalt' : 'stone';
        kit.quad(v3(a.x, a.y + low, a.z), v3(b.x, b.y + low, b.z),
          v3(b.x, b.y + high, b.z), v3(a.x, a.y + high, a.z), v3(uz * k, 0, -ux * k));
      }
    };
    const road = cut(whole, 'road', 0, -1), walk = cut(whole, 'road', 0, 1), HIGH = me.paving.high ?? KERB_HIGH;
    if (road.length > 2) { this.pave(kit, road, near, me); side(road, 'out', -STREET_SKIRT, 0); }
    if (walk.length < 3) return;
    side(walk, 'road', 0, HIGH); side(walk, 'out', -STREET_SKIRT, HIGH);
    if (kerb) { flat(cut(walk, 'road', kerb, -1), HIGH, me.paving.kerb!); flat(cut(walk, 'road', kerb, 1), HIGH, me.paving.walk!); } else flat(walk, HIGH, me.paving.walk!);
  }

  /** Half the breadth of a roadway down the middle of a way, 0: none. */
  private strip(w: Way) { const { middle, worn = 0 } = w.paving; return this.strips && middle && worn >= STRIP ? w.half * worn : 0; }

  /** The roadway: of the greatest way that runs here, and where none does, of the nearest. */
  private pave(kit: MeshKit, ring: readonly Knot[], near: readonly Passing[], me: Way) {
    const flat = (r: readonly Knot[], m: string) => { if (r.length < 3) return; kit.material = m; kit.fan(r.map((k) => v3(k.x, k.y, k.z)), UP); };
    const made = (w: Way) => madeOf(w, ring[0].x, ring[0].z);
    // At a minor lane the kerbs turn out from the main street. Lay that
    // whole mouth with the street, up to the outside of its footway.
    // Otherwise an isolated tongue of lane paving cuts across the turn.
    // Most pieces only meet their own paving. Do the more expensive
    // ranking and clipping only when a different surface actually reaches it.
    const reaches = (w: Passing) => w.way.kind !== 'steps' && (w.paved || w.rank > me.rank)
      && ring.some(k => within(w.box, k.x, k.z, 3) && toWay(w, k.x, k.z) < w.road);
    if (!near.some(w => (w.paving.way !== me.paving.way || this.strip(w)) && reaches(w))) return flat(ring, made(me));
    // a strip of asphalt or of gravel between unpaved edges keeps its breadth
    const laid = (r: readonly Knot[], w: Passing) => {
      const wide = this.strip(w); if (!wide || r.length < 3) return flat(r, made(w));
      const told = r.map((k) => ({ ...k, off: toWay(w, k.x, k.z) - wide }));
      flat(cut(told, 'off', 0, -1), w.paving.middle!); flat(cut(told, 'off', 0, 1), w.paving.way);
    };
    const here = near.filter(reaches).sort((a, b) => b.rank - a.rank || (a.way.id < b.way.id ? -1 : 1));
    let rest = ring;
    for (const w of here) {
      const told = rest.map((k) => ({ ...k, off: toWay(w, k.x, k.z) - w.road }));
      laid(cut(told, 'off', 0, -1), w); rest = cut(told, 'off', 0, 1);
      if (rest.length < 3) return;
    }
    flat(rest, made(me));
  }
}
/** What a roadway is made of at a place: it may change on the way (`first`). */
const madeOf = (w: Way, x: number, z: number) => w.paving.first && w.path.nearest([x, z]).s < w.paving.first.to ? w.paving.first.way : w.paving.way;
const grown = (b: Box, by: number): Box => [b[0] - by, b[1] - by, b[2] + by, b[3] + by];
/** What of a convex ring has a value below (`keep` −1) or above (1) a mark; on the cut the value is the mark itself. */
function cut(ring: readonly Knot[], of: 'road' | 'out' | 'off', mark: number, keep: 1 | -1): readonly Knot[] {
  let count = 0;
  for (let i = 0; i < ring.length; i++) if ((ring[i][of]! - mark) * keep >= 0) count++;
  if (count === ring.length) return ring;
  if (!count) return [];
  const out: Knot[] = [];
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i], q = ring[(i + 1) % ring.length], a = (p[of]! - mark) * keep, b = (q[of]! - mark) * keep;
    if (a >= 0) out.push(p);
    if ((a > 0 && b < 0) || (a < 0 && b > 0)) {
      // Always start at the same end, so neighbours agree down to the last bit.
      const forward = p.x < q.x || (p.x === q.x && p.z < q.z);
      const e = forward ? p : q, f = forward ? q : p, t = (mark - e[of]!) / (f[of]! - e[of]!);
      const it: Knot = {
        x: e.x + (f.x - e.x) * t, z: e.z + (f.z - e.z) * t, y: e.y + (f.y - e.y) * t,
        road: of === 'road' ? mark : e.road + (f.road - e.road) * t,
        out: of === 'out' ? mark : e.out + (f.out - e.out) * t,
      };
      if (of === 'off') it.off = mark;
      out.push(it);
    }
  }
  return out;
}

const KNOWN = new WeakMap<Pavings, WeakMap<Ground, Map<string, Junctions>>>();
/** The meetings of a town's ways; worked out once for all who draw one of them. */
export function junctionsOf(streets: readonly Street[], ground: Ground, detail: Detail, year: number, plan = pavingsOf(streets, year)): Junctions {
  let by = KNOWN.get(plan); if (!by) KNOWN.set(plan, by = new WeakMap());
  let all = by.get(ground); if (!all) by.set(ground, all = new Map());
  const key = `${detail}/${year}`; let it = all.get(key); if (!it) all.set(key, it = new Junctions(streets, ground, detail, year, plan));
  return it;
}
