// The edges of a race track, from its centre lines alone: red and white kerbs in the
// bends, gravel outside the tight ones. All lengths are true metres.

export type Pt = [number, number];

export const RACE_TRACK_WIDTH = 13;
/** the kerb takes this much of the asphalt at its edge */
export const TRACK_KERB = 1.1;
/** Trees, fences and other things keep this far off the asphalt (m): gravel and room to run off. */
export const TRACK_CLEAR = 14;

/** m between the cross sections, and the length of one red or white block */
const STEP = 2;
/** the bend at a point is measured over so many sections either way */
const REACH = 6;
/** a bend wider than this has no kerb, one tighter than the second has gravel (m) */
const KERB_RADIUS = 160, GRAVEL_RADIUS = 95;
const GRAVEL_WIDTH = 12, GRAVEL_GAP = 0.4;

export type TrackStrip = { kind: 'red' | 'white' | 'gravel'; /** [on the road's side, off it] at either end */ from: [Pt, Pt]; to: [Pt, Pt] };

const dist = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/**
 * The map cuts a circuit into features at will, and a kerb must not know where: lines that go
 * on into each other are joined. Where the pit lane leaves, the straighter pair is the road.
 */
export function joinTracks(lines: readonly Pt[][], tolerance = 0.6): Pt[][] {
  const work = lines.filter(line => line.length > 1).map(line => line.map((p): Pt => [p[0], p[1]]));
  type End = { line: number; end: 0 | 1; p: Pt; out: Pt };
  const ends: End[] = [];
  work.forEach((line, i) => ([0, 1] as const).forEach(end => {
    const p = line[end ? line.length - 1 : 0];
    // the direction a few metres in: the last piece at a cut can be a few centimetres long
    const inner = (end ? line.slice().reverse() : line).find(q => dist(p, q) > 3) ?? line[end ? 0 : line.length - 1];
    const d = dist(p, inner) || 1;
    ends.push({ line: i, end, p, out: [(p[0] - inner[0]) / d, (p[1] - inner[1]) / d] });
  }));
  const cells = new Map<string, End[]>(), cell = 4, keyOf = (x: number, z: number) => x + ',' + z;
  for (const e of ends) {
    const key = keyOf(Math.floor(e.p[0] / cell), Math.floor(e.p[1] / cell)), list = cells.get(key);
    if (list) list.push(e); else cells.set(key, [e]);
  }
  const pairs: { a: End; b: End; dot: number }[] = [];
  for (const a of ends) {
    const cx = Math.floor(a.p[0] / cell), cz = Math.floor(a.p[1] / cell);
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) for (const b of cells.get(keyOf(cx + dx, cz + dz)) ?? []) {
      if (b.line * 2 + b.end <= a.line * 2 + a.end || dist(a.p, b.p) > tolerance) continue;
      const dot = -a.out[0] * b.out[0] - a.out[1] * b.out[1];
      if (dot > 0.6) pairs.push({ a, b, dot });
    }
  }
  pairs.sort((p, q) => q.dot - p.dot);
  const mate = new Map<End, End>();
  for (const { a, b } of pairs) if (!mate.has(a) && !mate.has(b)) { mate.set(a, b); mate.set(b, a); }

  const out: Pt[][] = [], used = new Set<number>();
  const walk = (first: End) => {
    const chain: Pt[] = [];
    for (let e: End | undefined = first; e && !used.has(e.line);) {
      used.add(e.line);
      const line = e.end ? work[e.line].slice().reverse() : work[e.line];
      for (const p of line) if (!chain.length || dist(chain[chain.length - 1], p) > 0.05) chain.push(p);
      e = mate.get(ends[e.line * 2 + (e.end ? 0 : 1)]);
    }
    if (chain.length > 1) out.push(chain);
  };
  for (const e of ends) if (!mate.has(e)) walk(e);
  for (const e of ends) if (!used.has(e.line)) walk(e);
  return out;
}

/** Cross sections every STEP metres, all the way round a closed circuit. */
function sectionsOf(line: Pt[]) {
  const closed = line.length > 3 && dist(line[0], line[line.length - 1]) < 1;
  const cum = [0];
  for (let i = 1; i < line.length; i++) cum.push(cum[i - 1] + dist(line[i - 1], line[i]));
  const total = cum[cum.length - 1], count = Math.max(1, Math.round(total / STEP));
  const points: Pt[] = [];
  for (let n = 0, i = 1; n < (closed ? count : count + 1); n++) {
    const s = total * n / count;
    while (i + 1 < line.length && cum[i] < s) i++;
    const t = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
    points.push([line[i - 1][0] + (line[i][0] - line[i - 1][0]) * t, line[i - 1][1] + (line[i][1] - line[i - 1][1]) * t]);
  }
  const at = (i: number) => closed ? (i + points.length * 4) % points.length : Math.max(0, Math.min(points.length - 1, i));
  const normals = points.map((_, i): Pt => {
    const a = points[at(i - 1)], b = points[at(i + 1)], d = dist(a, b) || 1;
    return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d];
  });
  /** signed: over nought where the normal's side is the inside of the bend */
  const bend = points.map((p, i) => {
    const a = points[at(i - REACH)], b = points[at(i + REACH)], la = dist(a, p), lb = dist(p, b);
    if (la < STEP || lb < STEP) return 0;
    const cross = (p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]), dot = (p[0] - a[0]) * (b[0] - p[0]) + (p[1] - a[1]) * (b[1] - p[1]);
    return Math.atan2(cross, dot) / ((la + lb) / 2);
  });
  return { points, normals, bend, closed, at };
}

/**
 * Kerbs lie on the inside through a bend and on the outside where cars run wide: before it and
 * after it. Gravel lies outside the tight ones. `room`: how far (m) past the edge at this
 * section nothing stands in the way, looking along the normal's side given.
 */
export function trackStrips(line: Pt[], room: (p: Pt, normal: Pt, reach: number) => number, width = RACE_TRACK_WIDTH): TrackStrip[] {
  const { points, normals, bend, closed, at } = sectionsOf(line);
  const n = points.length, out: TrackStrip[] = [];
  if (n < 2) return out;
  // Bends: runs of sections turning one way.
  const runs: { from: number; to: number; side: 1 | -1; tight: boolean }[] = [];
  const turning = (i: number) => Math.abs(bend[i]) > 1 / KERB_RADIUS ? Math.sign(bend[i]) : 0;
  let first = 0;
  if (closed) while (first < n && turning(first) && turning(at(first - 1)) === turning(first)) first++;
  for (let k = 0; k < n;) {
    const side = turning(at(first + k));
    let end = k + 1;
    while (end < n && turning(at(first + end)) === side) end++;
    if (side && end - k >= 4) {
      let tight = false;
      for (let j = k; j < end; j++) if (Math.abs(bend[at(first + j)]) > 1 / GRAVEL_RADIUS) tight = true;
      runs.push({ from: first + k, to: first + end - 1, side: side as 1 | -1, tight });
    }
    k = end;
  }
  const kerb = { '1': new Uint8Array(n), '-1': new Uint8Array(n) }, gravel = { '1': new Uint8Array(n), '-1': new Uint8Array(n) };
  const mark = (list: Uint8Array, from: number, to: number) => {
    for (let i = from; i <= to; i++) if (closed || i >= 0 && i < n) list[at(i)] = 1;
  };
  for (const { from, to, side, tight } of runs) {
    const half = (to - from) >> 1;
    mark(kerb[`${side}`], from, to);
    mark(kerb[`${-side as 1 | -1}`], from - 9, from + Math.min(3, half));
    mark(kerb[`${-side as 1 | -1}`], to - Math.min(4, half), to + 12);
    if (tight) mark(gravel[`${-side as 1 | -1}`], from + Math.min(3, half), to + 14);
  }
  // Nothing is a trap on the inside of the next bend.
  for (const { from, to, side } of runs) for (let i = from; i <= to; i++) gravel[`${side}`][at(i)] = 0;

  const half = width / 2;
  const edge = (i: number, side: number, off: number): Pt => [points[i][0] + normals[i][0] * side * off, points[i][1] + normals[i][1] * side * off];
  const each = (list: Uint8Array, take: (run: number[]) => void) => {
    let start = 0;
    if (closed) { while (start < n && list[start] && list[at(start - 1)]) start++; if (start === n) start = 0; }
    for (let k = 0; k < n;) {
      const run: number[] = [];
      while (k < n && list[at(start + k)]) run.push(at(start + k++));
      if (run.length > 2) take(run);
      if (!run.length) k++;
    }
  };
  for (const side of [1, -1] as const) {
    each(kerb[`${side}`], run => {
      for (let j = 1; j < run.length; j++) out.push({
        kind: j % 2 ? 'red' : 'white',
        from: [edge(run[j - 1], side, half - TRACK_KERB), edge(run[j - 1], side, half)],
        to: [edge(run[j], side, half - TRACK_KERB), edge(run[j], side, half)],
      });
    });
    each(gravel[`${side}`], run => {
      const wide = run.map((i, j) => {
        const free = room(edge(i, side, half + GRAVEL_GAP), [normals[i][0] * side, normals[i][1] * side], GRAVEL_WIDTH);
        return Math.min(free, GRAVEL_WIDTH, 1 + 2 * Math.min(j, run.length - 1 - j));
      });
      // It draws in gradually before whatever stands in its way.
      for (let j = 1; j < wide.length; j++) wide[j] = Math.min(wide[j], wide[j - 1] + 2);
      for (let j = wide.length - 2; j >= 0; j--) wide[j] = Math.min(wide[j], wide[j + 1] + 2);
      for (let j = 1; j < run.length; j++) if (wide[j - 1] > 0.5 && wide[j] > 0.5) out.push({
        kind: 'gravel',
        from: [edge(run[j - 1], side, half + GRAVEL_GAP), edge(run[j - 1], side, half + GRAVEL_GAP + wide[j - 1])],
        to: [edge(run[j], side, half + GRAVEL_GAP), edge(run[j], side, half + GRAVEL_GAP + wide[j])],
      });
    });
  }
  return out;
}

/** The start of a circuit: the middle of its start straight. `side`: to the normal of `u` or against it, away from the pits. */
export type RaceStart = { p: Pt; /** along the straight */ u: Pt; side: 1 | -1; /** the straight's length */ length: number };

/** A start straight is at least this long (m), and this much of it has the pit lane alongside. */
const START_STRAIGHT = 280, PIT_SHARE = 0.5, PIT_NEAR = 11, PIT_FAR = 75;

/**
 * No map says where a race starts. But the pit lane runs beside the start straight, and only
 * there does a circuit have a second lane so long and so close: of such straights the longest.
 * `edges`: the box the lines were read in; a straight cut there is left to the tiles that see it whole.
 */
export function raceStarts(tracks: readonly Pt[][], edges: [number, number, number, number]): RaceStart[] {
  const all = tracks.map(sectionsOf);
  type Found = RaceStart & { whole: boolean };
  const found: Found[] = [];
  const cell = PIT_FAR, grid = new Map<string, { p: Pt; u: Pt; track: number; i: number }[]>();
  all.forEach(({ points, normals }, track) => points.forEach((p, i) => {
    const key = Math.floor(p[0] / cell) + ',' + Math.floor(p[1] / cell), item = { p, u: [normals[i][1], -normals[i][0]] as Pt, track, i };
    const list = grid.get(key);
    if (list) list.push(item); else grid.set(key, [item]);
  }));
  const least = START_STRAIGHT / STEP;
  all.forEach(({ points, closed, at }) => {
    const n = points.length;
    if (n < least) return;
    for (let k = 0; k < n;) {
      // as far on as the line keeps within a metre or two of its chord
      let to = k + 10;
      const fits = (end: number) => {
        const a = points[at(k)], b = points[at(end)], d = dist(a, b);
        if (d < (end - k) * STEP * 0.97) return false;
        for (let q = 1; q < 8; q++) {
          const p = points[at(k + Math.round((end - k) * q / 8))];
          if (Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / d > 1.5) return false;
        }
        return true;
      };
      const last = closed ? k + n - 1 : n - 1;
      while (to + 5 <= last && fits(to + 5)) to += 5;
      if (to > last || to - k < least || !fits(to)) { k += 5; continue; }
      const a = points[at(k)], b = points[at(to)], length = dist(a, b), u: Pt = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
      // (a run ends a little short of where the line itself does)
      const rim = 40;
      const whole = [a, b].every(p => p[0] > edges[0] + rim && p[1] > edges[1] + rim && p[0] < edges[2] - rim && p[1] < edges[3] - rim);
      const beside = { '1': 0, '-1': 0 };
      let asked = 0;
      for (let i = k; i <= to; i += 5) {
        const p = points[at(i)], cx = Math.floor(p[0] / cell), cz = Math.floor(p[1] / cell);
        asked++;
        let near = Infinity, side: 1 | -1 = 1;
        for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) for (const o of grid.get((cx + dx) + ',' + (cz + dz)) ?? []) {
          const rx = o.p[0] - p[0], rz = o.p[1] - p[1], along = rx * u[0] + rz * u[1], off = -rx * u[1] + rz * u[0];
          if (Math.abs(along) > STEP || Math.abs(off) < PIT_NEAR || Math.abs(off) > PIT_FAR || Math.abs(o.u[0] * u[0] + o.u[1] * u[1]) < 0.985) continue;
          if (Math.abs(off) < near) { near = Math.abs(off); side = off > 0 ? 1 : -1; }
        }
        if (near < Infinity) beside[`${side}`]++;
      }
      const pits = beside['1'] >= beside['-1'] ? 1 : -1;
      if (beside[`${pits}`] >= asked * PIT_SHARE) found.push({ p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], u, side: -pits as 1 | -1, length, whole });
      k = to;
    }
  });
  // One start to a circuit: the pit lane beside it is a line of its own, and passes the same test.
  found.sort((p, q) => q.length - p.length);
  const out: Found[] = [];
  for (const f of found) if (!out.some(o => dist(o.p, f.p) < 1800)) out.push(f);
  // One cut short still holds its place, or the pit lane beside it would pass for the straight.
  return out.filter(f => f.whole).map(({ p, u, side, length }) => ({ p, u, side, length }));
}
