// Airfields: the strips of the map's `aeroway` lines and the paint on them.
//
// The map gives a runway as a line cut at every tile's edge, often in several pieces. The pieces are
// joined over this tile and the ones round it, so both tiles at an edge find the same ends of the
// runway and lay the same paint. Everything here is flat outlines in tile units, bottom to top;
// groundVector drapes them on the terrain.

import type { VectorTile } from '@mapbox/vector-tile';

type Pt = [number, number];
/** a convex outline (or a mapped area with holes) of one colour */
export type AirfieldPiece = { rings: Pt[][]; color: string };
type VectorContext = (dx: number, dy: number) => VectorTile | undefined;

const APRON = '#bdbbb3';
const RUNWAY = '#55585c';
/** the paved margin of a runway, outside its white edge line */
const SHOULDER = '#85878a';
const TAXIWAY = '#8f9194';
const WHITE = '#eceae4';
const YELLOW = '#e8b52c';

const TAXI_WIDTH = 20;
const SHOULDER_WIDTH = 5;
/** a taxiway stops this far (m) from the runway's middle line */
const HOLD_AT = 70;
/** a runway this long (m) has the marks of a big airport: the touchdown bars and the aiming point */
const LONG = 1400;

/** Metres across, by the runway's length: a club's strip is no airliner's. */
export const runwayWidth = (length: number) => length < 1000 ? 24 : length < LONG ? 30 : 45;

type Line = { points: Pt[]; ref: string };
/** `from`…`to`: the part with a number, between its thresholds; null where the end is out of sight. */
export type Runway = { points: Pt[]; at: number[]; ref: string; from: number; to: number; startSeen: boolean; endSeen: boolean; width: number };

function* features(vt: VectorTile | undefined, type: number, cls: string) {
  const layer = vt?.layers.aeroway;
  if (!layer) return;
  for (let f = 0; f < layer.length; f++) {
    const feature = layer.feature(f);
    if (feature.type === type && String(feature.properties.class ?? '') === cls) yield { feature, extent: layer.extent };
  }
}

/** The part of a line inside [0, span]², in the pieces it falls into. */
function insideTile(line: Pt[], span: number): Pt[][] {
  const out: Pt[][] = [];
  let run: Pt[] = [];
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], d: Pt = [line[i + 1][0] - a[0], line[i + 1][1] - a[1]];
    let t0 = 0, t1 = 1;
    for (const k of [0, 1]) {
      if (d[k] === 0) { if (a[k] < 0 || a[k] > span) t1 = -1; continue; }
      const p = -a[k] / d[k], q = (span - a[k]) / d[k];
      t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q));
    }
    if (t1 - t0 < 1e-9) { if (run.length) out.push(run); run = []; continue; }
    if (!run.length) run.push([a[0] + d[0] * t0, a[1] + d[1] * t0]);
    run.push([a[0] + d[0] * t1, a[1] + d[1] * t1]);
    if (t1 < 1) { out.push(run); run = []; }
  }
  if (run.length) out.push(run);
  return out;
}

/** '4R/22L' and '04R/22L' are one runway. */
const cleanRef = (ref: unknown) => String(ref ?? '').toUpperCase().split('/').map(s => s.trim().replace(/^(\d)(?!\d)/, '0$1')).filter(s => /^\d\d[LCR]?$/.test(s)).join('/');

const heading = (a: Pt, b: Pt): Pt => {
  const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz) || 1;
  return [dx / len, dz / len];
};

/** The runways that reach this tile or the ones round it, each in one line. */
export function runways(vt: VectorTile, span: number, metersScale: number, vectors?: VectorContext): Runway[] {
  const lines: Line[] = [];
  const present = new Set<string>();
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const tile = dx || dy ? vectors?.(dx, dy) : vt;
    if (!tile) continue;
    present.add(`${dx},${dy}`);
    for (const { feature, extent } of features(tile, 2, 'runway')) {
      const k = span / extent;
      for (const line of feature.loadGeometry()) for (const piece of insideTile(line.map(p => [p.x * k, p.y * k] as Pt), span)) {
        const points = piece.filter((p, i) => !i || Math.hypot(p[0] - piece[i - 1][0], p[1] - piece[i - 1][1]) > 0.01);
        if (points.length > 1) lines.push({ points: points.map(p => [p[0] + dx * span, p[1] + dy * span]), ref: cleanRef(feature.properties.ref) });
      }
    }
  }
  /** a line running out of the tiles at hand goes on there: that is no end of a runway */
  const cut = (p: Pt) => {
    const eps = 2 / metersScale;
    for (const [x, z] of [[eps, 0], [-eps, 0], [0, eps], [0, -eps]]) {
      if (!present.has(`${Math.floor((p[0] + x) / span)},${Math.floor((p[1] + z) / span)}`)) return true;
    }
    return false;
  };
  const out: Runway[] = [];
  const near = 4 / metersScale;
  const left = new Set(lines);
  // the numbered pieces first: what has no number joins them, not the other way round
  for (const seed of [...lines].sort((a, b) => Number(!a.ref) - Number(!b.ref))) {
    if (!left.delete(seed)) continue;
    let chain = [seed];
    const points = () => chain.flatMap((l, i) => i ? l.points.slice(1) : l.points);
    const ref = seed.ref;
    for (let grown = true; grown;) {
      grown = false;
      const line = points(), head = line[0], tail = line.at(-1)!;
      const out0 = heading(line[1], head), out1 = heading(line.at(-2)!, tail);
      for (const other of left) {
        if (other.ref && ref && other.ref !== ref) continue;
        for (const flip of [false, true]) {
          const p = flip ? other.points.slice().reverse() : other.points;
          const starts = heading(p[0], p[1]), ends = heading(p.at(-2)!, p.at(-1)!);
          if (Math.hypot(p[0][0] - tail[0], p[0][1] - tail[1]) < near && starts[0] * out1[0] + starts[1] * out1[1] > 0.97) {
            chain = [...chain, { points: p, ref: other.ref }]; grown = true;
          } else if (Math.hypot(p.at(-1)![0] - head[0], p.at(-1)![1] - head[1]) < near && -(ends[0] * out0[0] + ends[1] * out0[1]) > 0.97) {
            chain = [{ points: p, ref: other.ref }, ...chain]; grown = true;
          }
          if (grown) break;
        }
        if (grown) { left.delete(other); break; }
      }
    }
    // always the same way along, whichever piece came first
    const first = chain[0].points[0], last = chain.at(-1)!.points.at(-1)!;
    if (last[0] - first[0] < -1e-6 || Math.abs(last[0] - first[0]) <= 1e-6 && last[1] < first[1]) {
      chain = chain.reverse().map(l => ({ points: l.points.slice().reverse(), ref: l.ref }));
    }
    const line = points(), at = [0];
    for (let i = 1; i < line.length; i++) at.push(at[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]) * metersScale);
    let from = 0, to = at.at(-1)!;
    if (ref) {
      let i = 0, s0 = Infinity, s1 = 0;
      for (const l of chain) {
        const a = at[i], b = at[i += l.points.length - 1];
        if (l.ref) { s0 = Math.min(s0, a); s1 = Math.max(s1, b); }
      }
      from = s0; to = s1;
    }
    const startSeen = from > 0 || !cut(line[0]), endSeen = to < at.at(-1)! || !cut(line.at(-1)!);
    out.push({ points: line, at, ref, from, to, startSeen, endSeen, width: startSeen && endSeen ? runwayWidth(to - from) : 45 });
  }
  return out;
}

/** The strips' middle lines and half widths, like roadStyle's roadSegments: the ground is graded under them. */
export function airfieldSegments(vt: VectorTile, span: number, metersScale: number): number[] {
  const out: number[] = [];
  for (const [cls, width] of [['runway', 45], ['taxiway', TAXI_WIDTH]] as const) {
    for (const { feature, extent } of features(vt, 2, cls)) {
      const k = span / extent;
      for (const line of feature.loadGeometry()) for (let i = 0; i + 1 < line.length; i++) {
        out.push(line[i].x * k, line[i].y * k, line[i + 1].x * k, line[i + 1].y * k, width / 2 / metersScale);
      }
    }
  }
  return out;
}

/** the paving and its margin with a step to spare: a service road ends here, metres from the runway's middle line */
const ROAD_KEPT_OFF = 45 / 2 + SHOULDER_WIDTH + 0.5;
/** a crumb of road (m) left between two cuts is no road */
const ROAD_CRUMB = 8;

/**
 * Service roads, tracks and paths stop at a runway's edge: the map leads them straight over it, and
 * their asphalt covered its paint. A public street that does cross one stays whole, as do tunnels and
 * bridges. Run once on a tile just read, before anything looks at its roads, so the asphalt, the
 * traffic and the places by the road all see the same ways. A tile is cut by its own lines alone:
 * it comes out the same as itself and as somebody's neighbour.
 */
export function clearRunways(vt: VectorTile, metres: number) {
  const roads = vt.layers.transportation;
  if (!roads) return;
  const strips: number[] = [];
  for (const { feature, extent } of features(vt, 2, 'runway')) {
    const k = roads.extent / extent;
    for (const line of feature.loadGeometry()) for (let i = 0; i + 1 < line.length; i++) {
      if (line[i].x !== line[i + 1].x || line[i].y !== line[i + 1].y) strips.push(line[i].x * k, line[i].y * k, line[i + 1].x * k, line[i + 1].y * k);
    }
  }
  if (!strips.length) return;
  const unit = metres / roads.extent, half = ROAD_KEPT_OFF / unit;
  type Feature = ReturnType<typeof roads.feature>;
  type Lines = ReturnType<Feature['loadGeometry']>;
  const kept: Feature[] = [];
  for (let f = 0; f < roads.length; f++) {
    const feature = roads.feature(f), p = feature.properties;
    if (feature.type === 2 && /^(service|track|path)$/.test(String(p.class ?? '')) && p.brunnel !== 'tunnel' && p.brunnel !== 'bridge') {
      const lines = feature.loadGeometry(), left = lines.flatMap(line => offStrips(line, strips, half, ROAD_CRUMB / unit)) as unknown as Lines;
      if (!left.length) continue;
      if (left.length !== lines.length || left.some((line, i) => (line as unknown) !== lines[i])) feature.loadGeometry = () => left;
    }
    kept.push(feature);
  }
  roads.length = kept.length;
  roads.feature = i => kept[i];
}

type Point = { x: number; y: number };
/** What is left of a line outside the strips; the line itself when they do not touch it. */
export function offStrips(line: Point[], strips: number[], half: number, crumb: number): Point[][] {
  /** by segment: the shares of it on a strip */
  let touched = false;
  const cuts = line.slice(1).map((q, i) => {
    const p = line[i], found: Pt[] = [];
    for (let s = 0; s < strips.length; s += 4) {
      const ax = strips[s], ay = strips[s + 1], len = Math.hypot(strips[s + 2] - ax, strips[s + 3] - ay);
      const ux = (strips[s + 2] - ax) / len, uy = (strips[s + 3] - ay) / len;
      let t0 = 0, t1 = 1;
      // along the strip from its start to its end, and across it to either side
      for (const [from, to, low, high] of [
        [(p.x - ax) * ux + (p.y - ay) * uy, (q.x - ax) * ux + (q.y - ay) * uy, 0, len],
        [(p.y - ay) * ux - (p.x - ax) * uy, (q.y - ay) * ux - (q.x - ax) * uy, -half, half],
      ]) {
        const d = to - from;
        if (Math.abs(d) < 1e-9) { if (from <= low || from >= high) t1 = -1; continue; }
        t0 = Math.max(t0, Math.min((low - from) / d, (high - from) / d));
        t1 = Math.min(t1, Math.max((low - from) / d, (high - from) / d));
      }
      if (t1 > t0) { found.push([t0, t1]); touched = true; }
    }
    return found.sort((a, b) => a[0] - b[0]);
  });
  if (!touched) return [line];
  const out: Point[][] = [];
  let run: Point[] = [line[0]];
  const end = () => {
    let length = 0;
    for (let i = 1; i < run.length; i++) length += Math.hypot(run[i].x - run[i - 1].x, run[i].y - run[i - 1].y);
    if (length > crumb) out.push(run);
    run = [];
  };
  cuts.forEach((found, i) => {
    const p = line[i], q = line[i + 1], at = (t: number) => ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t });
    let done = 0;
    for (const [t0, t1] of found) {
      if (t0 > done) { if (!run.length) run.push(at(done)); run.push(at(t0)); }
      if (t1 > done) { end(); done = t1; }
    }
    if (done < 1) { if (!run.length) run.push(at(done)); run.push(q); }
  });
  end();
  return out;
}

/** A line's strip as quads that share their mitred corners: no notch and no overlap at a bend. */
function strip(points: Pt[], left: number, right: number, out: (quad: Pt[]) => void) {
  const line = points.filter((p, i) => !i || Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]) > 1e-6);
  if (line.length < 2) return;
  const across = line.map((p, i): Pt => {
    const a = heading(line[Math.max(0, i - 1)], line[Math.max(1, i)]), b = heading(line[Math.min(line.length - 2, i)], line[Math.min(line.length - 1, i + 1)]);
    const x = -(a[1] + b[1]), z = a[0] + b[0], len = Math.hypot(x, z);
    if (len < 0.2) return [-a[1], a[0]];
    // as wide across the bend as along the straight, but no spike at a hairpin
    const wide = Math.min(1.6, 2 / len);
    return [x / len * wide, z / len * wide];
  });
  for (let i = 0; i + 1 < line.length; i++) {
    const p = line[i], q = line[i + 1], a = across[i], b = across[i + 1];
    out([[p[0] + a[0] * left, p[1] + a[1] * left], [q[0] + b[0] * left, q[1] + b[1] * left],
      [q[0] + b[0] * right, q[1] + b[1] * right], [p[0] + a[0] * right, p[1] + a[1] * right]]);
  }
}

const disc = ([x, z]: Pt, r: number): Pt[] => Array.from({ length: 12 }, (_, i) => [x + Math.cos(i * Math.PI / 6) * r, z + Math.sin(i * Math.PI / 6) * r]);

/** A sign's strokes on a field 3 wide and 5 high, its foot at 0 (across, up). */
const BAR = {
  top: [[0, 4.2], [3, 4.2], [3, 5], [0, 5]], middle: [[0, 2.1], [3, 2.1], [3, 2.9], [0, 2.9]], foot: [[0, 0], [3, 0], [3, 0.8], [0, 0.8]],
  leftUp: [[0, 2.5], [0.8, 2.5], [0.8, 5], [0, 5]], leftDown: [[0, 0], [0.8, 0], [0.8, 2.5], [0, 2.5]],
  rightUp: [[2.2, 2.5], [3, 2.5], [3, 5], [2.2, 5]], rightDown: [[2.2, 0], [3, 0], [3, 2.5], [2.2, 2.5]],
  one: [[1.1, 0], [1.9, 0], [1.9, 5], [1.1, 5]], flag: [[0.2, 3.7], [1.1, 4.2], [1.1, 5], [0.2, 4.4]],
  slope: [[0.4, 0], [1.3, 0], [3, 4.2], [2.1, 4.2]], leg: [[2.1, 0], [3, 0], [1.9, 2.1], [1, 2.1]],
} satisfies Record<string, Pt[]>;
const SIGNS: Record<string, (keyof typeof BAR)[]> = {
  0: ['top', 'foot', 'leftUp', 'leftDown', 'rightUp', 'rightDown'], 1: ['one', 'flag'],
  2: ['top', 'middle', 'foot', 'rightUp', 'leftDown'], 3: ['top', 'middle', 'foot', 'rightUp', 'rightDown'],
  4: ['leftUp', 'middle', 'rightUp', 'rightDown'], 5: ['top', 'middle', 'foot', 'leftUp', 'rightDown'],
  6: ['top', 'middle', 'foot', 'leftUp', 'leftDown', 'rightDown'], 7: ['top', 'slope'],
  8: ['top', 'middle', 'foot', 'leftUp', 'leftDown', 'rightUp', 'rightDown'], 9: ['top', 'middle', 'foot', 'leftUp', 'rightUp', 'rightDown'],
  L: ['leftUp', 'leftDown', 'foot'], C: ['top', 'foot', 'leftUp', 'leftDown'], R: ['top', 'middle', 'leftUp', 'leftDown', 'rightUp', 'leg'],
};

/** The number read by a pilot heading along (dx, dz), z to the south: the mapped one, or the compass's. */
export function runwayNumber(ref: string, [dx, dz]: Pt): string {
  const degrees = (Math.atan2(dx, -dz) * 180 / Math.PI + 360) % 360;
  const off = (n: string) => Math.abs(((Number(n.slice(0, 2)) * 10 - degrees) % 360 + 540) % 360 - 180);
  const mapped = ref.split('/').filter(Boolean).sort((a, b) => off(a) - off(b))[0];
  // by the wrong end or a wrong tag, better no lie on the asphalt
  if (mapped && off(mapped) < 60) return mapped;
  return String(Math.round(degrees / 10) || 36).padStart(2, '0');
}

/** All paving and paint of the airfields in this tile, bottom to top. `far`: without the thin yellow lines. */
export function airfieldPieces(vt: VectorTile, span: number, metersScale: number, vectors?: VectorContext, far = false): AirfieldPiece[] {
  const out: AirfieldPiece[] = [];
  if (!vt.layers.aeroway && !vectors) return out;
  const m = 1 / metersScale;
  const put = (color: string) => (outline: Pt[]) => {
    // only what touches the tile: the neighbours lay the rest
    if (outline.some(p => p[0] > 0) && outline.some(p => p[0] < span) && outline.some(p => p[1] > 0) && outline.some(p => p[1] < span)) out.push({ rings: [outline], color });
  };
  const areas = (cls: string, color: string) => {
    for (const { feature, extent } of features(vt, 3, cls)) {
      const k = span / extent;
      // outer rings and their holes, by which way they turn
      let rings: Pt[][] = [];
      for (const raw of feature.loadGeometry()) {
        const ring = raw.map(p => [p.x * k, p.y * k] as Pt);
        let area = 0;
        for (let i = 0; i < ring.length; i++) { const p = ring[i], q = ring[(i + 1) % ring.length]; area += p[0] * q[1] - q[0] * p[1]; }
        if (ring.length < 3 || !area) continue;
        if (area > 0 && rings.length) { out.push({ rings, color }); rings = []; }
        rings.push(ring);
      }
      if (rings.length) out.push({ rings, color });
    }
  };
  const taxi: Pt[][] = [];
  for (const { feature, extent } of features(vt, 2, 'taxiway')) {
    const k = span / extent;
    for (const line of feature.loadGeometry()) taxi.push(line.map(p => [p.x * k, p.y * k] as Pt));
  }
  const strips = runways(vt, span, metersScale, vectors);
  // a club's narrow strip has narrow ways to it
  const wide = strips.length && strips.every(r => r.width < 30) ? 12 : TAXI_WIDTH;
  areas('taxiway', TAXIWAY);
  for (const line of taxi) {
    strip(line, -wide / 2 * m, wide / 2 * m, put(TAXIWAY));
    for (const end of [line[0], line.at(-1)!]) put(TAXIWAY)(disc(end, wide / 2 * m));
  }
  areas('apron', APRON);
  if (!far) {
    for (const line of taxi) strip(line, -0.25 * m, 0.25 * m, put(YELLOW));
    for (const r of strips) holdingLines(r, taxi, wide, m, put(YELLOW));
  }
  // an outline is wider than the lines painted in it: it shows as the margin round the strip
  areas('runway', strips.length ? SHOULDER : RUNWAY);
  for (const r of strips) strip(r.points, -(r.width / 2 + SHOULDER_WIDTH) * m, (r.width / 2 + SHOULDER_WIDTH) * m, put(SHOULDER));
  for (const r of strips) strip(r.points, -r.width / 2 * m, r.width / 2 * m, put(RUNWAY));
  for (const r of strips) paintRunway(r, span, m, put(WHITE), put(YELLOW));
  return out;
}

/** Where a taxiway comes up to a runway: two whole lines and two broken ones across it, the whole ones on the waiting side. */
function holdingLines(r: Runway, taxi: Pt[][], wide: number, m: number, put: (outline: Pt[]) => void) {
  const hold = (r.width < 45 ? 40 : HOLD_AT) * m;
  for (let i = 0; i + 1 < r.points.length; i++) {
    const a = r.points[i], u = heading(a, r.points[i + 1]), len = Math.hypot(r.points[i + 1][0] - a[0], r.points[i + 1][1] - a[1]);
    const off = (p: Pt) => (p[1] - a[1]) * u[0] - (p[0] - a[0]) * u[1];
    for (const line of taxi) for (let j = 0; j + 1 < line.length; j++) {
      const p = line[j], q = line[j + 1], dp = off(p), dq = off(q), t = heading(p, q);
      if (Math.abs(t[1] * u[0] - t[0] * u[1]) < 0.35) continue;
      for (const side of [-1, 1]) {
        const f = (side * hold - dp) / (dq - dp);
        if (!(f >= 0 && f < 1)) continue;
        const x = p[0] + (q[0] - p[0]) * f, z = p[1] + (q[1] - p[1]) * f;
        const along = (x - a[0]) * u[0] + (z - a[1]) * u[1];
        if (along < 0 || along > len) continue;
        // towards the runway, along the taxiway
        const sign = (dq - dp) * side < 0 ? 1 : -1, v: Pt = [t[0] * sign, t[1] * sign];
        const box = (s0: number, s1: number, c0: number, c1: number) => put(([[s0, c0], [s1, c0], [s1, c1], [s0, c1]] as Pt[])
          .map(([s, c]) => [x + (v[0] * s - v[1] * c) * m, z + (v[1] * s + v[0] * c) * m]));
        const half = wide / 2;
        for (const row of [0, 1]) box(row * 0.8, row * 0.8 + 0.4, -half, half);
        for (const row of [2, 3]) for (let c = -half; c < half - 0.5; c += 2) box(row * 0.8, row * 0.8 + 0.4, c, c + 1);
      }
    }
  }
}

function paintRunway(r: Runway, span: number, m: number, white: (outline: Pt[]) => void, yellow: (outline: Pt[]) => void) {
  const { points, at, from, to, width } = r, total = at.at(-1)!, half = width / 2;
  /** the point `s` metres along and `c` across (to the right) */
  const place = (s: number, c: number): Pt => {
    let i = 0;
    while (i + 2 < points.length && at[i + 1] < s) i++;
    const u = heading(points[i], points[i + 1]), d = (s - at[i]) * m;
    return [points[i][0] + u[0] * d - u[1] * c * m, points[i][1] + u[1] * d + u[0] * c * m];
  };
  const quad = (put: typeof white, corners: Pt[]) => put(corners.map(([s, c]) => place(s, c)));
  const bar = (s0: number, s1: number, c0: number, c1: number) => quad(white, [[s0, c0], [s1, c0], [s1, c1], [s0, c1]]);
  // white lines along both sides
  const middle: Pt[] = [place(from, 0), ...points.filter((_, i) => at[i] > from + 0.1 && at[i] < to - 0.1), place(to, 0)];
  for (const side of [-1, 1]) strip(middle, side * (half - 0.6) * m, side * (half - 1.5) * m, white);

  const long = !(r.startSeen && r.endSeen) || to - from >= LONG;
  const ends: [boolean, number, 1 | -1][] = [[r.startSeen, from, 1], [r.endSeen, to, -1]];
  let clear0 = from, clear1 = to;
  for (const [seen, edge, dir] of ends) {
    if (!seen) continue;
    // `s` from the threshold on, `c` to the pilot's right
    const mark = (corners: Pt[]) => quad(white, corners.map(([s, c]) => [edge + dir * s, dir * c]));
    const box = (s0: number, s1: number, c0: number, c1: number) => mark([[s0, c0], [s1, c0], [s1, c1], [s0, c1]]);
    // the zebra: bars 1.8 m wide and as far apart, a wider gap in the middle
    const bars = Math.floor((half - 2.4) / 3.6);
    for (let i = 0; i < bars; i++) for (const side of [-1, 1]) box(6, 36, side * (1.8 + i * 3.6), side * (3.6 + i * 3.6));
    // the number, read top down by who comes in: the letter nearer
    const u = heading(place(edge, 0), place(edge + dir * 50, 0));
    const number = runwayNumber(r.ref, u), size = width < 30 ? 1.8 : 2.6;
    let s = 46;
    const row = (text: string) => {
      const step = 4.2 * size, start = -(text.length * step - 1.2 * size) / 2;
      [...text].forEach((sign, i) => {
        for (const name of SIGNS[sign] ?? []) mark((BAR[name] as Pt[]).map(([x, y]) => [s + y * size * 1.35, start + i * step + x * size]));
      });
      s += 5 * size * 1.35 + 6;
    };
    if (number.length > 2) row(number[2]);
    row(number.slice(0, 2));
    s += 6;
    if (dir > 0) clear0 = edge + s; else clear1 = edge - s;
    if (long) {
      // the touchdown bars, fewer and fewer, and the two broad blocks to aim at
      for (const [distance, count] of [[150, 3], [450, 2], [600, 1]]) {
        for (let i = 0; i < count; i++) for (const side of [-1, 1]) box(distance, distance + 22.5, side * (9 + i * 3.6), side * (11 + i * 3.6));
      }
      for (const side of [-1, 1]) box(300, 345, side * 9, side * 16);
    }
    // paving before the threshold: a short stretch is no place to roll (yellow chevrons), a long one
    // is there to roll through (white arrows up to the threshold)
    const before = dir > 0 ? from : total - to;
    if (before > 20) {
      const arrow = (put: typeof white, tip: number, wing: number, thick: number) => {
        for (const side of [-1, 1]) quad(put, ([[tip, 0], [tip - wing, side * wing], [tip - wing - thick, side * wing], [tip - thick, 0]] as Pt[]).map(([a, c]) => [edge + dir * a, dir * c]));
      };
      if (before <= 150) for (let a = -3; a > -before + half; a -= 30) arrow(yellow, a, half - 2, 1.4);
      else {
        for (let a = -8; a > -before + 34; a -= 60) {
          arrow(white, a, 5, 2);
          quad(white, ([[a - 4, -0.45], [a - 4, 0.45], [a - 30, 0.45], [a - 30, -0.45]] as Pt[]).map(([p, c]) => [edge + dir * p, dir * c]));
        }
      }
      box(0, 1.8, -half + 1.5, half - 1.5);
    }
  }

  // The broken middle line. Each tile fits whole periods between its own edges, a dash across every
  // edge, so the two sides meet without knowing how far the runway goes on.
  const stops = [clear0, clear1];
  const edges = new Set<number>();
  for (let i = 0; i + 1 < points.length; i++) for (const k of [0, 1]) for (const fixed of [0, span]) {
    const t = (fixed - points[i][k]) / (points[i + 1][k] - points[i][k]);
    const s = at[i] + t * (at[i + 1] - at[i]);
    if (!(t >= 0 && t <= 1) || s <= clear0 || s >= clear1) continue;
    const other = points[i][1 - k] + t * (points[i + 1][1 - k] - points[i][1 - k]);
    if (other < -1e-6 || other > span + 1e-6) continue;
    stops.push(s); edges.add(s);
  }
  stops.sort((a, b) => a - b);
  for (let i = 0; i + 1 < stops.length; i++) {
    const a = stops[i], b = stops[i + 1], mid = place((a + b) / 2, 0);
    if (b - a < 1 || mid[0] < 0 || mid[1] < 0 || mid[0] > span || mid[1] > span) continue;
    // at a tile's edge the pattern stands at the middle of a dash; by the number a dash begins
    const lead = (s: number) => edges.has(s) ? 0 : 15;
    const a0 = a + lead(a), b0 = b - lead(b);
    if (b0 - a0 < 40) { bar(a, b, -0.45, 0.45); continue; }
    const count = Math.max(1, Math.round((b0 - a0) / 55)), period = (b0 - a0) / count;
    for (let k = 0; k <= count; k++) bar(Math.max(a, a0 + k * period - 15), Math.min(b, a0 + k * period + 15), -0.45, 0.45);
  }
}
