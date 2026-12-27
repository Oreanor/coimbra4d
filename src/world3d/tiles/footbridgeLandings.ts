// A raised walk belongs to the houses it joins: it ends at their walls and goes on inside
// them unseen. The houses stay, however the map draws the line: up to the wall, a step short
// of it, into the hall, or right through the building.

import type { BuildingBlock } from './footbridge.ts';
import { segmentDistance, type PlannedRoad, type RoadDeck, type RoadPoint, type RoadSurfaces } from './roadNetwork.ts';
import { deckSections } from './roadSurface.ts';

/** A deck this low (m) over the ground is a ramp: it takes no storey of a house. */
const RAISED = 1.8;
/** A roof this far (m) under the walk still cuts into its slab. */
const SLAB = 1;
/** With this much (m) of the house above it, a walk passes inside and not over the roof. */
export const STOREY = 2.2;
/** The map stops a walk this short (m) of the wall it leads to. */
const REACH = 1.5;
/** The end goes this deep (m) into the wall: no daylight between them. */
const TUCK = 0.08;
/** The end follows a slanting wall up to this many half widths ahead or behind. */
const SLANT = 2;
/** A stretch this short (m) inside a house is only its wall. */
const STUB = 0.5;

/** One house's share of a walk. `site`: a patch of floor in its middle, `h`: the height there. */
export type Indoors = { deck: RoadDeck; site: RoadPoint[]; h: number };
export type FootbridgeLandings = {
  /** The stretches inside houses. Drawn only where no such house gets built after all. */
  indoors: Map<number, Indoors[]>;
  /** (x, z) belongs to a house that a walk ends at. */
  joined: (x: number, z: number) => boolean;
};

type Span = { from: number; to: number };
/** A place along the deck. At a wall the section slants: its left edge is `slant` ahead of the axis. */
type Cut = { s: number; slant: number; wall: boolean };
/** One section: the axis, the left edge and the right one. */
type Station = { s: number; sides: [RoadPoint, RoadPoint, RoadPoint] };

/** Even-odd over all rings: a courtyard is outdoors. */
export function within(rings: RoadPoint[][], x: number, z: number) {
  let inside = false;
  for (const ring of rings) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, az] = ring[i], [bx, bz] = ring[j];
    if (az > z !== bz > z && x < (bx - ax) * (z - az) / (bz - az) + ax) inside = !inside;
  }
  return inside;
}

/** The stretches of a line that lie in the house, by distance along the deck. */
function indoorSpans(stations: Station[], side: number, rings: RoadPoint[][]) {
  const cuts: number[] = [stations[0].s, stations[stations.length - 1].s];
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i - 1], b = stations[i], [px, pz] = a.sides[side], [qx, qz] = b.sides[side];
    const dx = qx - px, dz = qz - pz;
    for (const ring of rings) for (let j = 0, k = ring.length - 1; j < ring.length; k = j++) {
      const [ux, uz] = ring[k], ex = ring[j][0] - ux, ez = ring[j][1] - uz, det = dx * ez - dz * ex;
      if (Math.abs(det) < 1e-12) continue;
      const t = ((ux - px) * ez - (uz - pz) * ex) / det, v = ((ux - px) * dz - (uz - pz) * dx) / det;
      if (t >= 0 && t <= 1 && v >= 0 && v <= 1) cuts.push(a.s + (b.s - a.s) * t);
    }
  }
  cuts.sort((a, b) => a - b);
  const spans: Span[] = [];
  for (let i = 1, n = 1; i < cuts.length; i++) {
    const from = cuts[i - 1], to = cuts[i], s = (from + to) / 2;
    if (to - from < 1e-6) continue;
    while (n < stations.length - 1 && stations[n].s < s) n++;
    const a = stations[n - 1], b = stations[n], t = (s - a.s) / (b.s - a.s || 1), p = a.sides[side], q = b.sides[side];
    if (within(rings, p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t)) spans.push({ from, to });
  }
  return merge(spans);
}

function merge(spans: Span[], gap = 1e-6) {
  const out: Span[] = [];
  for (const { from, to } of spans.sort((a, b) => a.from - b.from)) {
    const last = out[out.length - 1];
    if (last && from <= last.to + gap) last.to = Math.max(last.to, to); else out.push({ from, to });
  }
  return out;
}

/** What two lists of stretches have in common. */
function shared(a: Span[], b: Span[]) {
  const out: Span[] = [];
  for (const p of a) for (const q of b) if (Math.min(p.to, q.to) > Math.max(p.from, q.from)) out.push({ from: Math.max(p.from, q.from), to: Math.min(p.to, q.to) });
  return out;
}

/** The deck between two cuts. */
function slice(deck: RoadDeck, from: Cut, to: Cut, fresh: () => number): RoadDeck {
  const { s, nodes, approach } = deck, last = s.length - 1;
  /** where a new station lies: whole numbers are stations of the source deck */
  const at = (v: number) => {
    let i = 1;
    while (i < last && s[i] < v) i++;
    return i - 1 + (v - s[i - 1]) / (s[i] - s[i - 1] || 1);
  };
  const where = [at(from.s)];
  // The slanting end must not fold back over the station before it.
  for (let i = 0; i <= last; i++) if (s[i] - from.s > Math.abs(from.slant) * 1.1 + 1e-6 && to.s - s[i] > Math.abs(to.slant) * 1.1 + 1e-6) where.push(i);
  where.push(at(to.s));
  const mix = (values: number[]) => where.map(u => {
    const i = Math.max(0, Math.min(last - 1, Math.floor(u)));
    return values[i] + (values[i + 1] - values[i]) * (u - i);
  });
  const points = (values: RoadPoint[]) => {
    const x = mix(values.map(p => p[0])), z = mix(values.map(p => p[1]));
    return x.map((v, i): RoadPoint => [v, z[i]]);
  };
  const along = mix(s), half = mix(deck.half!), pts = points(deck.pts), frame = points(deck.frame!);
  for (const [n, m, cut] of [[0, 1, from], [where.length - 2, where.length - 1, to]] as const) if (cut.wall) {
    const dx = pts[m][0] - pts[n][0], dz = pts[m][1] - pts[n][1], length = Math.hypot(dx, dz) || 1;
    const i = cut === from ? n : m, lean = cut.slant / half[i];
    frame[i] = [(-dz + dx * lean) / length, (dx + dz * lean) / length];
  }
  return {
    ...deck, pts, half, frame, s: along.map(v => v - along[0]), h: mix(deck.h), bed: mix(deck.bed),
    length: to.s - from.s, nodes: nodes && where.map(u => Number.isInteger(u) ? nodes[u] : fresh()),
    approach: approach && { ...approach, rise: mix(approach.rise), flat: mix(approach.flat),
      left: where.map(u => approach.left[Math.round(u)]), right: where.map(u => approach.right[Math.round(u)]) },
  };
}

/** A patch of the walk, at most a stride long, half-way along it. */
function middle({ pts, s, h, length }: RoadDeck, toMerc: number) {
  const i = Math.max(1, s.findIndex(v => v >= length / 2)), a = pts[i - 1], b = pts[i], run = s[i] - s[i - 1] || 1, t = (length / 2 - s[i - 1]) / run;
  const dx = (b[0] - a[0]) / run, dz = (b[1] - a[1]) / run, x = a[0] + dx * t * run, z = a[1] + dz * t * run;
  const along = Math.min(0.5 * toMerc, length / 4), across = 0.4 * toMerc;
  return { h: h[i - 1] + (h[i] - h[i - 1]) * t, site: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]): RoadPoint =>
    [x + dx * along * p - dz * across * q, z + dz * along * p + dx * across * q]) };
}

/** The deck with a step added at its free ends, to look for a wall there. */
function reachOut(deck: RoadDeck, free: boolean[], reach: number, fresh: () => number): RoadDeck {
  const { pts, half, frame, h, bed, nodes, approach } = deck;
  const [before, after] = free.map(Number), last = pts.length - 1;
  if (!before && !after) return deck;
  const pad = <T>(list: T[]) => [...list.slice(0, before), ...list, ...(after ? [list[last]] : [])];
  const step = (i: number, j: number): RoadPoint => {
    const dx = pts[i][0] - pts[j][0], dz = pts[i][1] - pts[j][1], length = Math.hypot(dx, dz) || 1;
    return [pts[i][0] + dx / length * reach, pts[i][1] + dz / length * reach];
  };
  const line = pad(pts), ids = nodes && pad(nodes), s = pad(deck.s).map(v => v + before * reach);
  if (before) { line[0] = step(0, 1); s[0] = 0; if (ids) ids[0] = fresh(); }
  if (after) { line[line.length - 1] = step(last, last - 1); s[s.length - 1] += reach; if (ids) ids[ids.length - 1] = fresh(); }
  return {
    ...deck, pts: line, s, h: pad(h), bed: pad(bed), half: pad(half!), frame: pad(frame!), nodes: ids, length: s[s.length - 1],
    approach: approach && { ...approach, rise: pad(approach.rise), flat: pad(approach.flat), left: pad(approach.left), right: pad(approach.right) },
  };
}

/**
 * Cut every raised walk of the plan at the walls of the houses it meets. A walk over a low roof
 * that neither starts nor ends there is a real crossing and stays whole.
 * `continues`: another deck goes on from this end.
 */
export function landFootbridges(plan: Map<number, PlannedRoad>, isWalk: (id: number) => boolean,
  blocksNear: (x0: number, z0: number, x1: number, z1: number) => Iterable<BuildingBlock>,
  at: RoadSurfaces, continues: (deck: RoadDeck, end: number) => boolean): FootbridgeLandings {
  const { toMerc } = at, reach = REACH * toMerc;
  const indoors = new Map<number, Indoors[]>(), houses = new Set<BuildingBlock>();
  // (the planner numbers its own cuts down from -1)
  let node = -1e9;
  const fresh = () => node--;
  const crests = new Map<BuildingBlock, number>();
  const crestOf = (block: BuildingBlock) => {
    let crest = crests.get(block);
    if (crest === undefined) crests.set(block, crest = Math.max(...block.rings[0].map(p => at.groundAt(...p))));
    return crest;
  };
  const changes: (() => void)[] = [];
  for (const [id, planned] of plan) if (isWalk(id)) for (const own of planned.decks) {
    if (!own.half || !own.frame || own.seams || !own.h.some((h, i) => h - own.bed[i] >= RAISED)) continue;
    const free = [0, own.pts.length - 1].map(end => own.h[end] - own.bed[end] >= RAISED && !continues(own, end));
    const deck = reachOut(own, free, reach, fresh);
    const { s, h, bed } = deck, length = s[s.length - 1];
    /** the walk as mapped, without the added steps */
    const start = free[0] ? reach : 0, end = length - (free[1] ? reach : 0);
    const stations = deckSections(deck, 0, true).map(({ x, z, left, right }, i): Station => ({ s: s[i], sides: [[x, z], left, right] }));
    const xs = stations.flatMap(t => t.sides.map(p => p[0])), zs = stations.flatMap(t => t.sides.map(p => p[1]));
    const found: Span[] = [], blocks: BuildingBlock[] = [];
    for (const block of blocksNear(Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs))) if (block.solid) {
      const roof = crestOf(block) + block.top;
      /** how far the roof stands over the walk there, null where the two pass clear of each other */
      const headroom = ({ from, to }: Span) => {
        const mid = (from + to) / 2, i = Math.max(1, s.findIndex(v => v >= mid)), t = (mid - s[i - 1]) / (s[i] - s[i - 1] || 1);
        const height = h[i - 1] + (h[i] - h[i - 1]) * t, ground = bed[i - 1] + (bed[i] - bed[i - 1]) * t;
        const floor = block.base > 0 ? crestOf(block) + block.base : ground;
        return height - ground < RAISED || roof <= height - SLAB || floor >= height + RAISED ? null : roof - height;
      };
      const atEnd = ({ from, to }: Span) => (free[0] && from <= start + reach) || (free[1] && to >= end - reach);
      // Inside is where the whole width is: a walk along a wall only leans on it.
      const lines = [0, 1, 2].map(side => indoorSpans(stations, side, block.rings));
      const met = lines.reduce(shared).filter(span => {
        const over = headroom(span);
        return over != null && (over >= STOREY || atEnd(span));
      });
      const last = lines.flat().filter(span => atEnd(span) && headroom(span) != null);
      if (last.length) houses.add(block);
      // The map can end the axis just past a corner of the house: any line finds the wall.
      if (!met.some(atEnd)) met.push(...last.filter(span => (free[0] && span.to <= start + reach) || (free[1] && span.from >= end - reach)));
      if (met.length) { found.push(...met); blocks.push(block); }
    }
    if (!found.length) continue;
    const gap = 0.5 * toMerc, spans = merge(found, gap);
    const edges = [1, 2].map(side => merge(blocks.flatMap(block => indoorSpans(stations, side, block.rings)), gap));
    /** Both edges of the walk come to the wall, so its end lies along it. */
    const wallAt = (span: Span, side: 'from' | 'to'): Cut => {
      const most = SLANT * deck.half![0], into = side === 'from' ? 1 : -1;
      const [l, r] = edges.map(list => list.find(e => e.from < span.to && e.to > span.from)?.[side] ?? span[side]);
      const slant = Math.max(-most, Math.min(most, (l - r) / 2));
      // Beyond that slant the edge that is late to the wall decides.
      return { s: into * (Math.max(into * l, into * r) - Math.abs(slant) + TUCK * toMerc), slant, wall: true };
    };
    const outdoors: RoadDeck[] = [], hidden: Indoors[] = [];
    const add = (from: Cut, to: Cut) => {
      // No stump behind the house it has just come through.
      const loose = (!from.wall && free[0]) || (!to.wall && free[1]);
      if (to.s - from.s > (loose ? reach : 1e-3)) outdoors.push({ ...slice(deck, from, to, fresh), landed: [from.wall, to.wall] });
    };
    let open: Cut = { s: start, slant: 0, wall: false };
    for (const span of spans) {
      const enter = span.from > 1e-6 ? wallAt(span, 'from') : null, leave = span.to < length - 1e-6 ? wallAt(span, 'to') : null;
      if (enter) add(open, enter);
      const from = enter && enter.s > start ? enter : { s: start, slant: 0, wall: false };
      const to = leave && leave.s < end ? leave : { s: end, slant: 0, wall: false };
      // House by house: one of them may give way to a road while the next stays.
      let begin: Cut = from;
      for (const v of [...found.flatMap(e => [e.from, e.to]).sort((a, b) => a - b), Infinity]) {
        const stop: Cut = v < to.s - STUB * toMerc ? { s: v, slant: 0, wall: false } : to;
        if (stop.s - begin.s < STUB * toMerc) continue;
        const inside = slice(deck, begin, stop, fresh);
        hidden.push({ deck: inside, ...middle(inside, toMerc) });
        begin = stop;
        if (stop === to) break;
      }
      open = leave ?? { s: Infinity, slant: 0, wall: true };
    }
    if (open.s < end) add(open, { s: end, slant: 0, wall: false });
    // Until every walk is measured the others ask where this one goes on.
    changes.push(() => {
      planned.decks.splice(planned.decks.indexOf(own), 1, ...outdoors);
      if (hidden.length) indoors.set(id, [...indoors.get(id) ?? [], ...hidden]);
    });
  }
  for (const change of changes) change();
  const joined = [...houses], slack = 0.3 * toMerc;
  return {
    indoors,
    joined: (x, z) => joined.some(b => x >= b.minX - slack && x <= b.maxX + slack && z >= b.minZ - slack && z <= b.maxZ + slack
      && (within(b.rings, x, z) || b.rings.some(ring => ring.some((p, i) => segmentDistance(x, z, p, ring[(i + 1) % ring.length]) < slack)))),
  };
}
