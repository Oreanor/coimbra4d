import { carriedOn, isViaduct, viaduct, viaductSpan } from './monuments/viaduct.ts';
import { isPortela, portela } from './monuments/portela.ts';
import { isRailway, rails } from './monuments/rails.ts';
import { tramRails, tramSection } from './monuments/tram.ts';
import { dinisPaving, monumentalSteps } from './monuments/dinis.ts';
import * as THREE from 'three';
import { v3, type MeshKit, type V3 } from '../../src/world3d/landmarks/meshKit.ts';
import { edges, merlonRow } from '../../src/world3d/landmarks/fortParts.ts';
import { facade, ngon, swept, turned, type Plan, type Profile } from '../../src/world3d/landmarks/parts.ts';
import type { Detail } from './build.ts';
import type { Ground, P, Street } from './city.ts';
import { archHole, chance, clamp, mix, pathOf, pierced, railing, reveal, voussoirs, type Path } from './walls.ts';
import { junctionsOf } from './junctions.ts';
import { streetGrade } from './streetGrade.ts';
import { pavingRank, courseOf, roomOf, eased, liftOf, pavingOf, seedOf, type Paving, type Pattern } from './paving.ts';
import { waterIn } from './years.ts';

export { pavingOf };

// Streets, stairs, squares and bridges. A street lies a hand's breadth over the land and goes with it in small lengths, lifted
// where a ridge of the land's mesh (cells of ten metres and more) would come through between them. Each kind lies
// a little higher than the last, and each way a hair's breadth from its like, so that where two cross neither shimmers.

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);

// ── what they are paved with ───────────────────────────────────────────────────────────────────────────────────────────────

/** A strip along a way: between two places across it, `h` over its bed; `m`: its material, or several for slabs. */
type Strip = { u0: number; u1: number; h: number; m: string | readonly string[]; /** what lies here where another way comes in */ low?: string };
function stripsOf(p: Paving, width: number, detail: Detail): Strip[] {
  const w = width / 2, out: Strip[] = [], add = (u0: number, u1: number, h: number, m: Strip['m'], wide = 3.2, low?: string) => { const n = Math.max(1, Math.ceil((u1 - u0) / wide - 0.01)); for (let i = 0; i < n; i++) out.push({ u0: u0 + (u1 - u0) * i / n, u1: u0 + (u1 - u0) * (i + 1) / n, h, m, low }); };
  if (p.side && detail < 2) {
    const r = w - p.side, k = detail ? 0 : 0.2, high = p.high ?? 0.13;
    add(-w, -r - k, high, p.walk!, 3.2, p.way); if (k) add(-r - k, -r, high, p.kerb!, 1, p.way);
    add(-r, r, 0, p.way);
    if (k) add(r, r + k, high, p.kerb!, 1, p.way); add(r + k, w, high, p.walk!, 3.2, p.way);
  } else if (p.rims && detail < 2) { add(-w, -w + 0.32, 0.15, 'stoneOld'); add(-w + 0.32, w - 0.32, 0, detail ? p.way : p.slabs!, detail ? 3.2 : 1.1); add(w - 0.32, w, 0.15, 'stoneOld'); }
  else if (p.slabs && detail === 0) add(-w, w, 0, p.slabs, 1.1);
  else if (p.middle && detail < 2) { const e = w * p.worn!; add(-w, -e, 0, p.way); add(-e, e, 0, p.middle); add(e, w, 0, p.way); }
  else if (p.way === 'busAsphalt') add(-w, w, 0, p.way, detail === 2 || w < 3 ? w : w/2);
  else add(-w, w, 0, p.way, detail === 2 ? 8 : 3.2);
  return out;
}

/** Where a net with meshes of `c` metres must lie so that no ridge of the land comes through it: `low`: how near it may come. */
function bedOf(ground: Ground, up: number, c: number, low = up * 0.4): Ground {
  return (x, z) => { const g = ground(x, z); let more = 0; for (const [a, b] of [[c, 0], [0, c], [c, c], [c, -c]]) for (const k of [-1, 1]) more = Math.max(more, (ground(x + a * k / 2, z + b * k / 2) - (g + ground(x + a * k, z + b * k)) / 2) * 1.5 - up + low); return g + up + more; };
}
/**
 * Strips laid along a path from `a` to `b`; `y(s, x, z)`: the bed's height; `skirt`: how far its sides go down. `on`: another way's roadway lies here;
 * `under`: another way lies over this one. `fit`: it goes with the land, lifted where a ridge would come through, one length where the land is flat.
 */
function ribbon(kit: MeshKit, path: Path, strips: readonly Strip[], a: number, b: number, step: number, y: (s: number, x: number, z: number) => number, skirt: number, seed = 0, { on, under, fit = 0, room = null }: { /** how much of its width there is between the houses */ room?: ReturnType<typeof roomOf>; on?: (x: number, z: number) => boolean; under?: (x: number, z: number) => boolean; /** how near the land may come, m */ fit?: number } = {}) {
  const meets = (s: number, u: number) => { const p = path.spot(s); return on!(p.x + p.nx * u, p.z + p.nz * u); }, walks = on ? strips.filter((s) => s.low).map((s) => (s.u0 + s.u1) / 2) : [];
  // shorter lengths where a pavement leaves off, so that it does so in the right place
  let ss = path.cuts(a, b, step).flatMap((s, i, all) => { const e = all[i + 1]; return e !== undefined && walks.some((u) => meets(s, u) !== meets(e, u)) ? [0, 1, 2, 3].map((k) => s + (e - s) * k / 4) : [s]; });
  const us = [strips[0].u0, ...strips.map((s) => s.u1)], place = (s: number, u0: number) => { const p = path.spot(s), r = room?.(s), u = r ? r.mid + u0 * r.share : u0, x = p.x + p.nx * u, z = p.z + p.nz * u; return v3(x, y(s, x, z), z); }, over = (p: V3, h: number) => v3(p.x, p.y + h, p.z);
  let bed = ss.map((s) => us.map((u) => place(s, u))), low = ss.slice(1).map((e, i) => { const m = path.spot((ss[i] + e) / 2); return strips.map((s) => { const u = (s.u0 + s.u1) / 2; return !!s.low && !!on?.(m.x + m.nx * u, m.z + m.nz * u); }); });
  if (fit) {
    // (half as much again: a ridge need not run through the very middle)
    const more = bed.map((r) => r.map(() => 0)), lift = (want: number, at: [number, number][]) => { const by = (want - at.reduce((t, [i, j]) => t + bed[i][j].y, 0) / at.length) * 1.5 - fit; if (by > 0) for (const [i, j] of at) more[i][j] = Math.max(more[i][j], by); };
    for (let i = 0; i < ss.length; i++) for (let j = 0; j < us.length; j++) {
      const m = (ss[i] + ss[i + 1]) / 2, u = (us[j] + us[j + 1]) / 2, along = i + 1 < ss.length, across = j + 1 < us.length;
      if (along) lift(place(m, us[j]).y, [[i, j], [i + 1, j]]);
      if (across) lift(place(ss[i], u).y, [[i, j], [i, j + 1]]);
      if (along && across) lift(place(m, u).y, [[i, j], [i + 1, j + 1]]);
    }
    bed.forEach((r, i) => r.forEach((p, j) => { p.y += more[i][j]; }));
  }
  let gone = low.map((r, i) => r.map((_, j) => { if (!under) return false; const c = [bed[i][j], bed[i + 1][j], bed[i + 1][j + 1], bed[i][j + 1]]; return c.every((q) => under(q.x, q.z)) && under((c[0].x + c[2].x) / 2, (c[0].z + c[2].z) / 2); }));
  // where it goes in under a greater way it dives, so that no corner of it comes up through the other's paving
  // The transit surface continues in the junction. Only recess its overlap
  // a few centimetres or the ground shows through the last partial quad.
  const dip = strips[0].m === 'busAsphalt' ? 0.025 : 0.16;
  if (under) for (const r of bed) for (const p of r) if (under(p.x, p.z)) p.y -= dip;
  if (fit) {
    // where the land is flat one length does for several
    if (strips.every((s) => typeof s.m === 'string')) {
      const keep = [0];
      for (let i = 0, k = 1; i + 1 < ss.length; i = k, keep.push(k)) {
        const fits = (e: number) => { for (let m = i + 1; m < e; m++) { const t = (ss[m] - ss[i]) / (ss[e] - ss[i]); if (bed[m].some((p, j) => Math.hypot(p.x - bed[i][j].x - (bed[e][j].x - bed[i][j].x) * t, p.z - bed[i][j].z - (bed[e][j].z - bed[i][j].z) * t) > 0.04 || Math.abs(p.y - bed[i][j].y - (bed[e][j].y - bed[i][j].y) * t) > 0.012) || low[m].some((v, j) => v !== low[i][j]) || gone[m].some((v, j) => v !== gone[i][j])) return false; } return true; };
        k = i + 1;
        while (k + 1 < ss.length && ss[k + 1] - ss[i] < 24 && fits(k + 1)) k++;
      }
      low = keep.slice(0, -1).map((i) => low[i]); gone = keep.slice(0, -1).map((i) => gone[i]); ss = keep.map((i) => ss[i]); bed = keep.map((i) => bed[i]);
    }
  }
  for (let i = 0; i + 1 < ss.length; i++) {
    const m = path.spot((ss[i] + ss[i + 1]) / 2), hs = strips.map((s, j) => low[i][j] ? 0 : s.h);
    for (const [j, s] of strips.entries()) {
      const h = hs[j], [p, q, r, t] = [bed[i][j], bed[i + 1][j], bed[i + 1][j + 1], bed[i][j + 1]];
      if (gone[i][j]) continue;
      kit.material = h < s.h && s.low ? s.low : typeof s.m === 'string' ? s.m : s.m[Math.floor(chance(seed + i * 3.7, j + 1.3) * s.m.length)];
      kit.quad(over(p, h), over(q, h), over(r, h), over(t, h), UP);
      const side = (k: number, left: number, w: number) => { if (left >= h - 0.001) return; const e = bed[i][j + k], f = bed[i + 1][j + k]; kit.quad(over(e, left), over(f, left), over(f, h), over(e, h), v3(m.nx * w, 0, m.nz * w)); };
      if (h > 0) kit.material = 'stone';
      side(0, j ? hs[j - 1] : -skirt, -1); side(1, j + 1 < strips.length ? hs[j + 1] : -skirt, 1);
    }
  }
  /** how high its top lies at a place, as it is drawn; null: it is not there */
  return (s: number, u: number): number | null => {
    const i = ss.findIndex((e, n) => n + 1 < ss.length && s >= e && s <= ss[n + 1]), j = strips.findIndex((e) => u >= e.u0 && u <= e.u1); if (i < 0 || j < 0 || gone[i][j]) return null;
    const a = (s - ss[i]) / (ss[i + 1] - ss[i]), c = (u - strips[j].u0) / (strips[j].u1 - strips[j].u0), [p, q, r, t] = [bed[i][j].y, bed[i + 1][j].y, bed[i + 1][j + 1].y, bed[i][j + 1].y];
    return (a >= c ? p + a * (q - p) + c * (r - q) : p + c * (t - p) + a * (r - t)) + (low[i][j] ? 0 : strips[j].h);
  };
}

// ── streets ────────────────────────────────────────────────────────────────────────────────────────────────────────────────

const inside = ([x, z]: P, ring: readonly P[]) => { let odd = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = [ring[i], ring[j]]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) odd = !odd; } return odd; };
/** What the ways near this one do to it: `on`: a place is on another's roadway, there a pavement and its kerb leave off; `under`: another, greater way lies over it there. */
const BOXES = new WeakMap<Street, readonly number[]>(), SPANS = new WeakMap<Ground, WeakMap<Street, Span>>();
function spanned(o: Street, ground: Ground, others: readonly Street[]): Span { let of = SPANS.get(ground); if (!of) SPANS.set(ground, of = new WeakMap()); let b = of.get(o); if (!b) of.set(o, b = bridgeKind(o).span(o, ground, others)); return b; }
function meeting(way: Street, others: readonly Street[], ground: Ground, year: number) {
  const box = (s: Street, by: number) => { let b = BOXES.get(s); if (!b) BOXES.set(s, b = [Math.min(...s.line.map((p) => p[0])), Math.min(...s.line.map((p) => p[1])), Math.max(...s.line.map((p) => p[0])), Math.max(...s.line.map((p) => p[1]))]); return [b[0] - by, b[1] - by, b[2] + by, b[3] + by]; }, me = box(way, way.width);
  const near = others.filter((o) => o.id !== way.id && o.line.length > 1).map((o) => ({ o, box: box(o, o.kind === 'square' ? 0.5 : o.width / 2) })).filter(({ box: b }) => b[0] < me[2] && b[2] > me[0] && b[1] < me[3] && b[3] > me[1])
    .map(({ o, box }) => ({ o, box, square: o.kind === 'square', path: o.kind === 'square' ? pathOf(o.line, true) : courseOf(o), half: o.width / 2 - (pavingOf(o, year).side ?? 0) }));
  const at = ({ box: b }: (typeof near)[number], x: number, z: number, by: number) => x > b[0] - by && x < b[2] + by && z > b[1] - by && z < b[3] + by, rank = pavingRank;
  const bus = way.id.startsWith('metrobus-');
  const greater = near.filter(({ o }) => o.kind !== 'bridge' && o.kind !== 'steps' && (rank(o) > rank(way) || (!bus && rank(o) === rank(way) && o.id > way.id)));
  // a bridge goes on over the land as a causeway: the street under it is not there
  const over = others.filter((o) => o.kind === 'bridge').map((o) => ({ o, b: box(o, 260) })).filter(({ b }) => b[0] < me[2] && b[2] > me[0] && b[1] < me[3] && b[3] > me[1]).map(({ o }) => spanned(o, ground, others));
  // (but what runs across under a deck on piers, high enough to go through, is)
  const mine = way.kind === 'square' ? null : courseOf(way), across = (b: Span, s: number, x: number, z: number) => { if (!mine) return true; const p = b.path.spot(s), q = mine.spot(mine.nearest([x, z]).s); return Math.abs(p.tx * q.tx + p.tz * q.tz) < 0.88 * Math.hypot(p.tx, p.tz) * Math.hypot(q.tx, q.tz); };
  const bridged = (x: number, z: number) => over.some((b) => { const { s, away } = b.path.nearest([x, z]); if (away >= b.half(s) + 0.6) return false; const up = b.deck(s) - ground(x, z); return up > 0.12 && !(up > 2.6 && b.way.from >= 1950 && (up > 4.5 && isViaduct(b.way.id) || across(b, s, x, z))); });
  const holds = (n: (typeof near)[number], x: number, z: number, by: number) => at(n, x, z, by) && (n.square ? inside([x, z], n.o.line) : n.path.nearest([x, z]).away < n.half + by), loose = new Map(near.map((n) => [n, bare(pavingOf(n.o, year))]));
  // From afar, the separate ribbons take the place of the junction net.
  // Lay a reserved lane on the grade of the carriageway it shares.
  const roads = bus ? near.filter(n => pavingOf(n.o,year).way === 'asphalt') : [];
  const grades = new Map<Street, ReturnType<typeof streetGrade>>();
  function sharedGrade(x: number, z: number) {
    let high = ground(x,z);
    for (const n of roads) {
      if (!at(n,x,z,1)) continue;
      const { s, away } = n.path.nearest([x,z]);
      if (away > n.o.width/2+1) continue;
      let grade = grades.get(n.o);
      if (!grade) grades.set(n.o, grade = streetGrade(n.o,ground,n.half));
      const p = n.path.spot(s);
      // The far ribbon includes the uphill pavement. Follow the same
      // crossfall out to that edge, including the cut into the slope.
      const shoulder = Math.max(0, Math.min(away,n.o.width/2) - n.half);
      // Allow for interpolation between the coarse 11 m asphalt sections,
      // using the same clearance as the far ribbon's terrain fit.
      high = Math.max(high, grade(s,(x-p.x)*p.nx+(z-p.z)*p.nz) + shoulder*0.14 + liftOf(n.o,2)*0.6);
    }
    return high;
  }
  return {
    /** the ground here is another way's bare earth or gravel: how high that lies over the land; null: it is paved, or no way at all */
    soft: (x: number, z: number, by = 0) => { let up: number | null = null; for (const n of near) if (holds(n, x, z, by)) { if (!loose.get(n)) return null; up = Math.max(up ?? 0, liftOf(n.o, 0)); } return up; },
    /** a paved way lies here */
    hard: (x: number, z: number, by = 0) => near.some((n) => !loose.get(n) && holds(n, x, z, by)),
    on: (x: number, z: number, by = 0) => near.some((n) => at(n, x, z, by) && (n.square ? inside([x, z], n.o.line) : n.path.nearest([x, z]).away < n.half + by)),
    bridged, sharedGrade,
    under: (x: number, z: number) => bridged(x, z) || greater.some((n) => { if (!at(n, x, z, 0)) return false; const { s, away } = n.path.nearest([x, z]); return n.square ? inside([x, z], n.o.line) && away > 0.25 : away < n.o.width / 2 - 0.25 && s > 0.01 && s < n.path.length - 0.01; }),
  };
}
/** Nothing laid: earth or gravel from side to side. */
const bare = (p: Paving) => !p.side && !p.slabs && (p.way === 'earth' || p.way === 'gravel');
/**
 * The end of a paved way on bare ground. Nobody cut such paving off with a rule: its stones thin out over a few metres, one row reaching further than the next, with gravel
 * trodden out before them. `k`: which end, -1 the first; `soft`: the bare way it runs into.
 */
function frayed(kit: MeshKit, path: Path, k: 1 | -1, p: Paving, half: number, bed: Ground, up: number, detail: Detail, seed: number, soft: (x: number, z: number, by?: number) => number | null, room: ReturnType<typeof roomOf>) {
  const end = k > 0 ? path.length : 0, e = path.spot(end), place = (d: number, u0: number): P => { const r = room?.(end + Math.min(0, d) * k), u = r ? r.mid + u0 * r.share : u0; if (d > 0) return [e.x + e.nx * u + e.tx * d * k, e.z + e.nz * u + e.tz * d * k]; const q = path.spot(end + d * k); return [q.x + q.nx * u, q.z + q.nz * u]; };
  const far = clamp(half * 0.8, 1.4, 3.6), wide = [0.55, 1.1][detail] ?? 2, back = Math.min(path.length * 0.45, half + 14), wave = (n: number, u: number) => { const i = Math.floor(u), t = u - i, s = t * t * (3 - 2 * t); return chance(seed + n, i) * (1 - s) + chance(seed + n, i + 1) * s; };
  const top = ([x, z]: P, over: number) => { const s = soft(x, z); return v3(x, bed(x, z) + (s === null ? 0 : Math.max(0, s * [1, 2.5, 6][detail] - up)) + over, z); };
  const lay = (material: string, u0: number, u1: number, from: number, long: number, over: number) => { kit.material = material; const n = Math.max(1, Math.ceil(long / 1.3)); for (let i = 0; i < n; i++) { const [a, b] = [from + long * i / n, from + long * (i + 1) / n]; kit.quad(top(place(a, u0), over), top(place(b, u0), over), top(place(b, u1), over), top(place(a, u1), over), UP); } };
  /** where, along a row of stones, the way itself leaves off: at the edge of what it runs into, or at its own end */
  const edge = (u: number) => { if (soft(...place(0, u)) === null) return 0; for (let d = -0.4; d > -back; d -= 0.4) if (soft(...place(d, u)) === null) return d; return null; };
  const row = (count: number, w: number, layer: (u0: number, u1: number, from: number, long: number, i: number) => void, seeds: number, reach: number) => { for (let i = 0; i < count; i++) { const u0 = -w + 2 * w * i / count, u1 = u0 + 2 * w / count, u = (u0 + u1) / 2, from = edge(clamp(u, -half, half)); if (from !== null) layer(u0, u1, from, reach * (0.25 + 0.75 * wave(seeds, u / 1.7 + 40)) * (1 - 0.45 * Math.abs(u / w) ** 3), i); } };
  const n = Math.max(2, Math.round(2 * half / wide));
  if (soft(...place(Math.max(-back, (edge(0) ?? 0) + 0.8), 0)) === null || p.way !== 'gravel') row(Math.max(2, Math.ceil(n / 2)), half + 0.35, (u0, u1, from, long) => lay('gravel', u0, u1, from - 0.5, long + 0.5, 0.016 * (detail + 1)), 11, far * 1.7);
  row(n, half, (u0, u1, from, long, i) => {
    const m = p.middle && Math.abs(u0 + u1) < 2 * half / n ? p.middle : p.way; lay(m, u0, u1, from - 0.5, long + 0.5, 0.03 * (detail + 1));
    // a stone or two left lying by themselves
    if (!detail && chance(seed + 3, i) > 0.45) { const at = from + long + 0.25 + chance(seed + 5, i) * 0.9, c = (u0 + u1) / 2, r = 0.14 + chance(seed + 6, i) * 0.1; lay(p.way, c - r, c + r, at, r * 2, 0.034); }
  }, 23, far);
}
/** A street on the land; by the river it is banked up out of the water. */
function street(kit: MeshKit, way: Street, ground: Ground, detail: Detail, year: number, others?: readonly Street[]) {
  const p = pavingOf(way, year), up = liftOf(way, detail), dry = waterIn(year) + 0.4, bed: Ground = (x, z) => Math.max(ground(x, z) + up, dry), path = courseOf(way), strips = stripsOf(p, way.width, detail), room = p.side ? null : roomOf(way), { on, under: below, bridged, soft, hard, sharedGrade } = others ? meeting(way, others, ground, year) : { on: undefined, under: undefined, bridged: undefined, soft: undefined, hard: undefined, sharedGrade: undefined }, seed = seedOf(way.id);
  // where it meets others they are all laid as one (junctions.ts), and it is a ribbon only between those places
  const bus = p.way === 'busAsphalt';
  const meets = others && p.side && detail < 2 ? junctionsOf(others, ground, detail, year) : null, shared = meets?.parts(way) ?? [], alone: [number, number][] = []; let from = 0;
  for (const [a, b] of shared) { if (a > from + 0.05) alone.push([from, a]); from = b; } if (from < path.length - 0.05) alone.push([from, path.length]);
  meets?.draw(kit, way, bridged!);
  // a lane without pavements of its own ends where it comes to such a place: its mouth is laid there with the rest
  const net = others && !p.side && detail < 2 ? junctionsOf(others, ground, detail, year) : null, under = net ? (x: number, z: number) => below!(x, z) || net.covers(x, z) : below;
  // a pavement at the foot of a steep bank goes no steeper than one can walk: the bank comes down over it
  const kerb = way.width / 2 - (p.side ?? 0);
  const grade = year === 2026 && p.way === 'asphalt' ? streetGrade(way, ground, kerb) : null;
  const lie = (s: number, x: number, z: number) => {
    if (bus && detail === 2 && sharedGrade) return Math.max(dry, sharedGrade(x,z) + up + 0.1);
    if (!p.side && !grade) return bed(x, z);
    const c = path.spot(s), dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz);
    if (grade) {
      const h = grade(s, dx * c.nx + dz * c.nz) + up;
      // Allow the uphill pavement to meet its bank without rolling the whole lane onto it.
      return Math.max(dry, h, Math.min(bed(x, z) - 0.04, h + Math.max(0, d - kerb) * 0.14));
    }
    return d < kerb + 0.3 ? bed(x, z) : Math.min(bed(x, z), bed(c.x + dx * kerb / d, c.z + dz * kerb / d) + (d - kerb) * 0.3);
  };
  const laid: ReturnType<typeof ribbon>[] = [];
  const step = p.slabs && detail === 0 ? 1.35 : (bus ? [1.5,3,5] : [2.5,5,11])[detail];
  for (const [a, b] of alone) laid.push(ribbon(kit, path, strips, a, b, step, lie, grade ? 5 : [0.8, 0.9, 1][detail], seed, { on, under, fit: up * 0.6, room }));
  // round ends, so that no corner is left open where ways meet
  if (!path.loop) for (const s of [0, path.length]) {
    const line = path.spot(s), here = room?.(s) ?? { mid: 0, share: 1 }, e = { ...line, x: line.x + line.nx * here.mid, z: line.z + line.nz * here.mid }, k = s ? 1 : -1, r = (way.width / 2 - (p.side ?? 0)) * here.share, n = [8, 5, 3][detail];
    if (soft && !p.side && !p.slabs && !bare(p) && detail < 2 && !hard!(e.x, e.z, 1) && !bridged!(e.x, e.z)) { frayed(kit, path, k, p, way.width / 2, bed, up, detail, seed + (s ? 50 : 0), soft, room); continue; }
    if (on && !on(e.x, e.z, way.width / 2 + 1) || shared.some(([a, b]) => s >= a && s <= b)) continue;
    const rim = Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * i / n, u = Math.cos(a) * r, d = Math.sin(a) * r * k, x = e.x + e.nx * u + e.tx * d, z = e.z + e.nz * u + e.tz * d; return v3(x, bed(x, z) - 0.004, z); }), middle = v3(e.x, bed(e.x, e.z) - 0.004, e.z);
    if (under && (under(e.x, e.z) || rim.every((q) => under(q.x, q.z)))) continue; // (its end lies in a greater way: nothing of it stands out beyond)
    if (net) for (const q of [middle, ...rim]) if (under!(q.x, q.z)) q.y -= bus ? 0.025 : 0.16;
    kit.material = p.way;
    for (let i = 0; i < n; i++) kit.tri(middle, rim[i], rim[i + 1], UP);
  }
  const tram = year === 1934 && detail < 2 && tramSection(way);
  if (tram) tramRails(kit, tram, ground, (x, z) => {
    const { s, away } = path.nearest([x, z]), m = path.spot(s);
    const u = (x - m.x) * m.nx + (z - m.z) * m.nz;
    let h = Math.max(bed(x, z), meets?.top(x, z) ?? -Infinity);
    if (away <= kerb && s > 0 && s < path.length) {
      for (const piece of laid) h = Math.max(h, piece(s, u) ?? -Infinity);
    }
    return h;
  }, detail);
  if (p.pattern && !detail) {
    // two sets of slanting lines through each strip of the street, in short lengths that lie on its paving as it has been laid
    const top = (s: number, u: number) => { for (const f of laid) { const y = f(s, u); if (y !== null) return y; } return null; };
    const lie = (s: number, u: number) => { const e = path.spot(s), x = e.x + e.nx * u, z = e.z + e.nz * u; return v3(x, (top(s, u) ?? Math.max(bed(x, z), meets?.top(x, z) ?? -Infinity) + (Math.abs(u) > kerb ? p.high ?? 0 : 0)) + 0.03, z); };
    const rhombs = ({ of, line, long, beside }: Pattern, from: number, to: number, across: number) => {
      const wide = (to - from) / across, parts = Math.max(2, Math.ceil((to - from) / 0.7)), run = long * across, w = line / 2 * Math.hypot(long, wide) / wide, at = (s: number) => p.pattern!(path.spot(clamp(s, 0, path.length)).z)?.of === of, turn = (s: number, l: number) => { const a = path.spot(clamp(s, 0, path.length)), b = path.spot(clamp(s + l, 0, path.length)); return a.tx * b.tx + a.tz * b.tz; }, whole = (s: number, l: number) => at(s) && at(s + l) && turn(s, l) > 0.955; kit.material = of; // (no rhomb is broken off, nor laid round a bend: its lines would curl there)
      // (a band that goes over the whole street is laid whole or not at all: of one half under another way only a stump would be left)
      const cut = (n: number, k: number) => !beside && !!on && Array.from({ length: parts }, (_, i) => (i + 0.5) / parts).some((q) => { const m = path.spot(clamp((n + across * q) * long, 0, path.length)), u = k > 0 ? mix(from, to, q) : mix(to, from, q); return on(m.x + m.nx * u, m.z + m.nz * u); });
      for (let n = -across; n * long < path.length; n++) for (const k of [-1, 1]) if (whole(n * long, run) && !cut(n, k)) for (let i = 0; i < parts; i++) {
        const a = n * long + run * i / parts, b = a + run / parts, u = k > 0 ? mix(from, to, i / parts) : mix(to, from, i / parts), v = k > 0 ? mix(from, to, (i + 1) / parts) : mix(to, from, (i + 1) / parts); if (a - w < 0.05 || b + w > path.length - 0.05) continue;
        const m = path.spot((a + b) / 2); if (on?.(m.x + m.nx * (u + v) / 2, m.z + m.nz * (u + v) / 2)) continue;
        kit.quad(lie(a - w, u), lie(b - w, v), lie(b + w, v), lie(a + w, u), UP);
      }
    };
    const half = kerb - 0.05, edge = way.width / 2 - 0.02, seen = new Set<Pattern>(); for (let s = 0; s <= path.length; s += 2) { const q = p.pattern(path.spot(s).z); if (q) seen.add(q); }
    for (const q of seen) if (!q.beside) rhombs(q, -edge, edge, q.across); else { rhombs(q, -half, half, q.across); for (const k of [-1, 1]) rhombs(q, Math.min(k * (kerb + 0.2), k * edge), Math.max(k * (kerb + 0.2), k * edge), q.beside); }
  }
  if (p.lines && detail < 2) {
    kit.material = 'white';
    const paint = (s: number, u: number) => {
      const e = path.spot(s), x = e.x + e.nx * u, z = e.z + e.nz * u;
      for (const piece of laid) {
        const y = piece(s, u);
        if (y != null) return v3(x, y + 0.016 * (detail + 1), z);
      }
      return null;
    };
    for (let s = 3; s + 4 < path.length; s += 7) {
      const m = path.spot(s + 1.5);
      if (on?.(m.x, m.z) || shared.some(([a, b]) => s + 3 > a && s < b)) continue;
      for (let a = s; a < s + 3; a++) {
        const l = paint(a, -0.06), r = paint(a, 0.06), p = paint(a + 1, -0.06), q = paint(a + 1, 0.06);
        if (l && r && p && q) kit.quad(l, p, q, r, UP);
      }
    }
  }
}

// ── stairs ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────

/** What of a stair lies clear of the streets it comes to: from where to where along it. A way that ends where the stair begins is none of them: the one goes on as the other. */
function clearOf(way: Street, path: Path, others: readonly Street[]): [number, number] {
  const ends = [path.spot(0), path.spot(path.length)], near = others.filter((o) => o.id !== way.id && o.kind !== 'steps' && o.kind !== 'square' && o.kind !== 'bridge' && ends.some((e) => o.line.some((p, i) => { if (!i) return false; const q = o.line[i - 1], r = o.width + 1; return e.x > Math.min(p[0], q[0]) - r && e.x < Math.max(p[0], q[0]) + r && e.z > Math.min(p[1], q[1]) - r && e.z < Math.max(p[1], q[1]) + r; }))).map((o) => ({ half: o.width / 2, path: courseOf(o) }));
  const on = (s: number) => { const e = path.spot(s); return near.some((o) => { const n = o.path.nearest([e.x, e.z]); return n.away < o.half && n.s > 0.6 && n.s < o.path.length - 0.6; }); };
  let from = 0, to = path.length; const most = Math.max(0, path.length - 1.5) / 2;
  while (from < most && on(from)) from += 0.1; while (path.length - to < most && on(to)) to -= 0.1;
  return [from, to];
}
/** A stair up the hill: level treads, each a riser over the last where the land has come up to it; long treads where the hill is gentle. */
function steps(kit: MeshKit, way: Street, ground: Ground, detail: Detail, year: number, others: readonly Street[] = []) {
  const whole = pathOf(eased(way.line, way.width * 0.6)), w = way.width / 2, up = liftOf(way, detail), [from, to] = clearOf(way, whole, others);
  // it ends at the edge of the street it comes to: no tread of it lies on the roadway. What is open in the corner between them is paved level with the land
  const path: Path = from > 0 || to < whole.length ? { ...whole, length: to - from, spot: (s) => whole.spot(s + from), cuts: (a, b, step) => whole.cuts(a + from, b + from, step).map((s) => s - from) } : whole, L = path.length;
  if (detail < 2) for (const [a, b] of [[Math.max(0, from - w * 1.5), from], [to, Math.min(whole.length, to + w * 1.5)]]) if (b - a > 0.1) ribbon(kit, whole, [{ u0: -w, u1: w, h: 0, m: year < 500 || detail ? 'paving' : 'cobbles' }], a, b, 1, (_, x, z) => ground(x, z) + up * 0.45, 0.4);
  if (detail === 2) { ribbon(kit, path, [{ u0: -w, u1: w, h: 0, m: 'paving' }], 0, L, 10, (_, x, z) => ground(x, z) + up, 1, 0, { fit: up * 0.6 }); return; }
  const n = Math.max(4, Math.ceil(L / 0.25)), raw = Array.from({ length: n + 1 }, (_, i) => { const p = path.spot(L * i / n), g = [-w, -w / 2, 0, w / 2, w].map((u) => ground(p.x + p.nx * u, p.z + p.nz * u)); const by = Math.min(1, Math.min(i, n - i) * L / n / 6) * 0.4; return Math.min(Math.max(...g), g[2] + by); });
  const land = raw.map((_, i) => { let sum = 0, m = 0; for (let k = -3; k <= 3; k++) if (raw[i + k] !== undefined) { sum += raw[i + k]; m++; } return Math.max(sum / m, raw[i] - 0.05); });
  const riser = detail ? 0.5 : 0.17, runs: { a: number; b: number; y: number }[] = [];
  let y = land[0] + up, a = 0;
  for (let i = 1; i <= n; i++) {
    let next = y;
    // up as soon as the land comes through the tread, down when it has fallen a riser below it
    while (next < land[i] + 0.03) next += riser;
    while (next > land[i] + riser + 0.06) next -= riser;
    if (next !== y || i === n) { const s = i === n ? L : L * (i - (next > y ? 1 : 0.5)) / n; if (s > a + 0.02) { runs.push({ a, b: s, y }); a = s; } y = next; }
  }
  const stone = year < 1850 ? 'stoneOld' : 'stone', at = (s: number, u: number, h: number) => { const p = path.spot(s); return v3(p.x + p.nx * u, h, p.z + p.nz * u); };
  for (const [i, r] of runs.entries()) {
    const ss = path.cuts(r.a, r.b, 3);
    for (let k = 0; k + 1 < ss.length; k++) {
      const [s, e] = [ss[k], ss[k + 1]], m = path.spot((s + e) / 2), foot = (q: number, u: number) => { const p = path.spot(q); return Math.min(r.y - 0.2, ground(p.x + p.nx * u, p.z + p.nz * u)) - 0.5; };
      const lip = detail === 0 && runs[i + 1] ? Math.min(0.3, r.b - r.a) : 0, last = k + 2 === ss.length;
      // the edge of a tread is of dressed stone, what lies behind it of small stones
      const low = runs[i + 1]?.y < r.y, high = runs[i - 1]?.y < r.y, s1 = high && !k ? Math.min(e, s + lip) : s, e1 = low && last ? Math.max(s1, e - lip) : e;
      kit.material = stone; if (s1 > s) kit.quad(at(s, -w, r.y), at(s1, -w, r.y), at(s1, w, r.y), at(s, w, r.y), UP); if (e1 < e) kit.quad(at(e1, -w, r.y), at(e, -w, r.y), at(e, w, r.y), at(e1, w, r.y), UP);
      kit.material = year < 500 || detail ? 'paving' : 'cobbles'; if (e1 > s1) kit.quad(at(s1, -w, r.y), at(e1, -w, r.y), at(e1, w, r.y), at(s1, w, r.y), UP);
      kit.material = 'stoneDark'; for (const k2 of [-1, 1]) kit.quad(at(s, k2 * w, foot(s, k2 * w)), at(e, k2 * w, foot(e, k2 * w)), at(e, k2 * w, r.y), at(s, k2 * w, r.y), v3(m.nx * k2, 0, m.nz * k2));
    }
    const next = runs[i + 1], p = path.spot(Math.min(r.b, L - 0.03));
    kit.material = stone;
    if (next) { const [lo, hi, k] = next.y > r.y ? [r.y, next.y, -1] : [next.y, r.y, 1]; kit.quad(at(r.b, -w, lo), at(r.b, w, lo), at(r.b, w, hi), at(r.b, -w, hi), v3(p.tx * k, 0, p.tz * k)); }
  }
  for (const [s, r, k] of [[0, runs[0], -1], [L, runs.at(-1)!, 1]] as const) { const p = path.spot(s ? L - 0.03 : 0.03); kit.material = stone; kit.quad(at(s, -w, r.y - 0.8), at(s, w, r.y - 0.8), at(s, w, r.y), at(s, -w, r.y), v3(p.tx * k, 0, p.tz * k)); }
}

// ── squares ────────────────────────────────────────────────────────────────────────────────────────────────────────────────

/** What of a convex ring lies on one side of a line of the grid. */
const cutBy = (ring: P[], axis: 0 | 1, at: number, keep: 1 | -1): P[] => ring.flatMap((p, i) => { const q = ring[(i + 1) % ring.length], a = (p[axis] - at) * keep, b = (q[axis] - at) * keep, out: P[] = a >= 0 ? [p] : []; if ((a > 0 && b < 0) || (a < 0 && b > 0)) { const t = a / (a - b); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } return out; });
function square(kit: MeshKit, way: Street, ground: Ground, detail: Detail, year: number) {
  const ring = pathOf(way.line, true).points.slice(0, -1);
  if (ring.length < 3) return;
  const republica = way.id === 'praca-da-republica-hoje';
  const c = republica && detail < 2 ? 2 : [4, 8, 20][detail], bed = bedOf(ground, liftOf(way, detail), c), up = ([x, z]: P) => v3(x, bed(x, z), z), flat = ring.map((p) => new THREE.Vector2(...p));
  kit.material = pavingOf(way, year).way;
  for (const face of THREE.ShapeUtils.triangulateShape(flat, [])) {
    const t = face.map((i) => ring[i]), [x0, x1] = [Math.min(...t.map((p) => p[0])), Math.max(...t.map((p) => p[0]))];
    for (let i = Math.floor(x0 / c); i * c < x1; i++) {
      const column = cutBy(cutBy(t, 0, i * c, 1), 0, (i + 1) * c, -1);
      if (column.length < 3) continue;
      const z0 = Math.min(...column.map((p) => p[1])), z1 = Math.max(...column.map((p) => p[1]));
      for (let j = Math.floor(z0 / c); j * c < z1; j++) { const cell = cutBy(cutBy(column, 1, j * c, 1), 1, (j + 1) * c, -1); if (cell.length > 2) kit.fan(cell.map(up), UP); }
    }
  }
  const edge = pathOf(ring, true), turn = ring.reduce((s, p, i) => { const q = ring[(i + 1) % ring.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) > 0 ? -1 : 1, ss = edge.cuts(0, edge.length, c);
  if (republica && detail < 2) {
    // The continuous eight-loop calçada inlay. CMC 2021, before the works.
    const N = detail ? 192 : 384, a = 12.35, b = 5.4, angle = Math.PI / 8 + 0.07;
    const pair = (i: number) => {
      const t = i * 2 * Math.PI / N, u = angle + t, v = angle - 7*t;
      const x = 511.5 + a*Math.cos(u) + b*Math.cos(v), z = -46.8 + a*Math.sin(u) + b*Math.sin(v);
      const dx = -a*Math.sin(u) + 7*b*Math.sin(v), dz = a*Math.cos(u) - 7*b*Math.cos(v);
      const half = 0.5 / Math.hypot(dx, dz);
      return [-half, half].map(k => v3(x-k*dz, bed(x-k*dz,z+k*dx)+0.025, z+k*dx));
    };
    kit.material = 'settsDark';
    let [l,r] = pair(0);
    for (let i=1; i<=N; i++) {
      const [p,q] = pair(i);
      kit.quad(l,p,q,r,UP);
      l = p; r = q;
    }
  }
  kit.material = 'stone';
  for (let i = 0; i + 1 < ss.length; i++) { const [p, q, m] = [edge.spot(ss[i]), edge.spot(ss[i + 1]), edge.spot((ss[i] + ss[i + 1]) / 2)], [a, b] = [up([p.x, p.z]), up([q.x, q.z])]; kit.quad(v3(a.x, a.y - 0.6, a.z), v3(b.x, b.y - 0.6, b.z), b, a, v3(m.nx * turn, 0, m.nz * turn)); }
}

// ── bridges ────────────────────────────────────────────────────────────────────────────────────────────────────────────────

/** `from`, `to`: where the way's own line begins and ends on `path`, which goes on by the ways up to the bridge; `half`: half its breadth. */
type Span = { way: Street; path: Path; W: number; L: number; from: number; to: number; half: (s: number) => number; deck: (s: number) => number; bed: (s: number) => number };
/** A bridge's line and heights, from its way and the land; `others`: the ways round it. */
type ToSpan = (way: Street, ground: Ground, others?: readonly Street[]) => Span;
const bedUnder = (path: Path, ground: Ground, half: (s: number) => number) => (s: number) => { const p = path.spot(s); return Math.min(...[-1, -0.5, 0, 0.5, 1].map((k) => ground(p.x + p.nx * half(s) * k, p.z + p.nz * half(s) * k))); };
/** A bridge that comes down to the streets within its own length: from the street at one end up to `level` and down to the street at the other. */
function spanOf(way: Street, ground: Ground, level: number | null, slope = 0.06, held: readonly (number | null)[] = []): Span {
  const path = pathOf(way.line), L = path.length, W = way.width, land = (s: number) => { const p = path.spot(s); return ground(p.x, p.z); }, ends = [held[0] ?? land(0) + 0.09, held[1] ?? land(L) + 0.09], D = Math.max(level ?? -Infinity, Math.min(...ends), Math.max(...ends) - L * 0.02), half = () => W / 2;
  const ramp = ends.map((e) => clamp(Math.abs(D - e) / slope, Math.min(6, L * 0.3), L * 0.46)), ease = (t: number) => { const k = clamp(t, 0, 1); return k * k * (3 - 2 * k) * 0.35 + k * 0.65; };
  const deck = (s: number) => s < L / 2 ? ends[0] + (D - ends[0]) * ease(s / ramp[0]) : ends[1] + (D - ends[1]) * ease((L - s) / ramp[1]);
  return { way, path, W, L, from: 0, to: L, half, deck, bed: bedUnder(path, ground, half) };
}
/** The way out of Santa Clara as the streets have it in all ages: what a bridge goes on along at its southern end when the ways round it are not told. */
const SOUTH: Pick<Street, 'kind' | 'line'>[] = [{ kind: 'road', line: [[-512.7, 432.3], [-540, 479], [-614, 566], [-690, 637]] }, { kind: 'road', line: [[-540, 479], [-614, 566], [-690, 637]] }, { kind: 'road', line: [[-662, 611], [-690, 637], [-777, 653]] }];
/** Where the way goes on from a line's end: along the road that begins there and turns the least, else straight on. */
function onward(line: readonly P[], others: readonly Pick<Street, 'kind' | 'line'>[]): P[] {
  const [a, b] = [line.at(-2)!, line.at(-1)!], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  let best = 0.25, out: P[] = [b, [b[0] + t[0] * 240, b[1] + t[1] * 240]];
  for (const o of others) if (o.kind === 'road' || o.kind === 'street' || o.kind === 'lane') for (const way of [o.line, [...o.line].reverse()]) {
    const [p, q] = way, m = Math.hypot(q[0] - p[0], q[1] - p[1]), cos = ((q[0] - p[0]) * t[0] + (q[1] - p[1]) * t[1]) / m;
    if (Math.hypot(p[0] - b[0], p[1] - b[1]) < 4 && cos > best) { best = cos; out = [b, ...way.slice(1)]; }
  }
  return out;
}
/**
 * A level bridge. At either end it goes on over the land until the land has come up to it (`slopes`: how steeply it comes down to meet it, first and last end).
 * `beyond`: how far it goes on at its last end, where that is known; `before`: how far at least at its first (a tower stands there).
 */
function levelSpan(way: Street, ground: Ground, level: number, slopes: readonly [number, number], others: readonly Street[] = [], beyond?: number, half: (s: number, from: number, L: number) => number = () => way.width / 2, before = 1): Span {
  const roads = [...others, ...SOUTH], land = ([x, z]: readonly [number, number]) => ground(x, z) + 0.1, D = Math.max(level, land(way.line[0]), land(way.line.at(-1)!));
  const reach = (line: P[], slope: number, far?: number, least = 1): { line: P[]; y: number; slope: number } => {
    const p = pathOf(line), at = (s: number): P => { const q = p.spot(s); return [q.x, q.z]; };
    let s = far ?? least, k = slope;
    if (far === undefined) { while (s < Math.min(p.length, 90 + 1e3 * k) && land(at(s)) < D - k * s) s++; if (!k && s >= 90) { k = 0.08; for (s = 1; s < p.length && land(at(s)) < D - k * s;) s++; } }
    s = Math.min(s, p.length);
    return { line: [...p.points.filter((_, i) => p.at[i] < s - 1), at(s)], y: Math.min(D, land(at(s))), slope: Math.max(k, (D - land(at(s))) / s) };
  };
  const [first, last] = [reach(onward([...way.line].reverse(), roads), slopes[0], undefined, before), reach(onward(way.line, roads), slopes[1], beyond)];
  const path = pathOf(eased([...first.line.reverse(), ...way.line.slice(1), ...last.line.slice(1)], 14)), L = path.length, from = path.nearest(way.line[0]).s, to = path.nearest(way.line.at(-1)!).s, wide = (s: number) => half(s, from, L);
  return { way, path, W: way.width, L, from, to, half: wide, deck: (s) => Math.min(D, first.y + first.slope * s, last.y + last.slope * (L - s)), bed: bedUnder(path, ground, wide) };
}
/** The roadway on a bridge, with what it is paved with in its year. */
function roadOn(kit: MeshKit, b: Span, detail: Detail, year: number, wide: number, step: number, from = 0, to = b.L) {
  ribbon(kit, b.path, stripsOf(pavingOf({ kind: 'bridge', width: wide }, year), wide, detail), from, to, step, (s) => b.deck(s) + 0.02, 0.2, seedOf(b.way.id));
}
/** A place beside the line: `d` to its right, at a height. */
const beside = (b: Span, s: number, y: number, d: number) => { const p = b.path.spot(s); return v3(p.x + p.nx * d, y, p.z + p.nz * d); };
/** The two faces of a length of a bridge, looking out, with the roadway's height at their two ends. */
function facesOf(kit: MeshKit, b: Span, a: number, e: number, half: (s: number) => number = b.half) {
  // u runs with the line on its right-hand side, against it on the left
  return [[a, e, 1], [e, a, -1]].map(([s, t, k]) => { const p = beside(b, s, 0, k * half(s)), q = beside(b, t, 0, k * half(t)), l = p.distanceTo(q), u = q.clone().sub(p).divideScalar(l); return { f: facade(kit, (p.x + q.x) / 2, (p.z + q.z) / 2, -u.z, u.x), y0: b.deck(s), y1: b.deck(t), h: l / 2 }; });
}
/** Plain walls under the roadway from `a` to `e`, down into the ground. */
function solid(kit: MeshKit, b: Span, a: number, e: number, material: string, half?: (s: number) => number) {
  if (e - a < 0.02) return;
  const ss = b.path.cuts(a, e, 9); kit.material = material;
  for (let i = 0; i + 1 < ss.length; i++) for (const { f, y0, y1, h } of facesOf(kit, b, ss[i], ss[i + 1], half)) { const foot = Math.min(b.bed(ss[i]), b.bed(ss[i + 1])) - 2; kit.quad(f.at(-h, foot, 0), f.at(h, foot, 0), f.at(h, y1, 0), f.at(-h, y0, 0), f.out); }
}
/** Solid parapets on both sides. */
function parapets(kit: MeshKit, b: Span, a: number, e: number, step: number, h: number, thick: number, material: string, skip?: (s: number) => boolean) {
  const ss = b.path.cuts(a, e, step);
  for (let i = 0; i + 1 < ss.length; i++) {
    const [s, t] = [ss[i], ss[i + 1]], m = b.path.spot((s + t) / 2);
    if (skip?.((s + t) / 2)) continue;
    kit.material = material;
    for (const k of [-1, 1]) { const o = v3(m.nx * k, 0, m.nz * k), at = (q: number, y: number, d: number) => beside(b, q, b.deck(q) + y, k * (b.half(q) + 0.02 - d)); kit.quad(at(s, -0.3, 0), at(t, -0.3, 0), at(t, h, 0), at(s, h, 0), o); kit.quad(at(s, 0, thick), at(t, 0, thick), at(t, h, thick), at(s, h, thick), o.clone().negate()); kit.quad(at(s, h, 0), at(t, h, 0), at(t, h, thick), at(s, h, thick), UP);
      for (const [q, c] of [[s, -1], [t, 1]]) if (q < a + 0.01 || q > e - 0.01 || skip?.(q + c * 0.1)) kit.quad(at(q, -0.3, 0), at(q, -0.3, thick), at(q, h, thick), at(q, h, 0), v3(m.tx * c, 0, m.tz * c)); }
  }
}
/** A pier across the river, its two ends sharp, round or flat, from under the river's bed. */
function pier(kit: MeshKit, b: Span, s: number, thick: number, long: number, top: number, end: 'sharp' | 'round' | 'flat', detail: Detail, lean = 0) {
  const p = b.path.spot(s), h = thick / 2, w = long / 2, n = end === 'round' ? [6, 4, 2][detail] : 1;
  const half: Plan = end === 'flat' ? [[h, w], [-h, w]] : end === 'sharp' ? [[h, w - h * 1.3], [0, w], [-h, w - h * 1.3]] : Array.from({ length: n + 1 }, (_, i): [number, number] => { const a = Math.PI * i / n; return [Math.cos(a) * h, w - h + Math.sin(a) * h]; });
  const ring = (y: number, k: number) => [...half.map(([a, d]) => [a, d - k]), ...half.map(([a, d]) => [-a, -d + k])].map(([a, d]) => v3(p.x + p.tx * a + p.nx * d, y, p.z + p.tz * a + p.nz * d)), foot = b.bed(s) - 3;
  kit.loft(ring(foot, lean), ring(top, 0), [false, true]);
}

/** An arch: where its middle is on the line, half its width, its crown's height over the sea. */
type Arch = { s: number; half: number; top: number };
/** `n` alike between `a` and `e`, on piers so thick, their crowns so far under the roadway. */
const alike = (b: Span, a: number, e: number, n: number, thick: number, under: number): Arch[] => Array.from({ length: n }, (_, i) => { const s = a + (e - a) * (i + 0.5) / n; return { s, half: ((e - a) / n - thick) / 2, top: b.deck(s) - under }; });
/** Round arches of stone, plain walls beside them; `nose`: the piers' sharp ends: how thick at most, how high over the sea (none: to the arches' haunches). */
function arched(kit: MeshKit, b: Span, arches: readonly Arch[], { face, trim, nose }: { face: string; trim: string; nose: { thick: number; top?: number } }, detail: Detail) {
  const fine = [12, 7, 4][detail], gap = (i: number) => i < 0 || i + 1 >= arches.length ? 5 : arches[i + 1].s - arches[i + 1].half - arches[i].s - arches[i].half;
  let done = 0;
  for (const [i, { s, half, top }] of arches.entries()) {
    const q = Math.min(half + Math.min(2.5, gap(i - 1) / 2, gap(i) / 2), s, b.L - s), bed = Math.min(b.bed(s), b.bed(s - half * 0.8), b.bed(s + half * 0.8)), foot = Math.min(bed, b.bed(s - q), b.bed(s + q)) - 3;
    // an arch the ground has risen to its crown is not cut open; its springing is the bridge's own: sand and water rise round it, they do not lift it
    if (top - bed >= 0.7) {
      const whole = Math.max(top - bed, half + 0.2), hole = archHole('round', half, whole, top - whole, foot, fine);
      solid(kit, b, done, s - q, face); done = s + q;
      for (const { f, y0, y1, h } of facesOf(kit, b, s - q, s + q)) { kit.material = face; pierced(f, -h, h, y0, y1, hole); kit.material = trim; reveal(f, hole, 0, -b.half(s) - 0.02); if (detail < 2) voussoirs(f, hole, 0.5, 0.05, [trim]); }
    }
    if (i + 1 === arches.length || top - bed < 0.7 && arches[i + 1].top - b.bed(arches[i + 1].s) < 0.7) continue;
    const g = gap(i), m = s + half + g / 2, p = b.path.spot(m), w = Math.min(g, nose.thick) / 2, long = w * 1.5, y = nose.top ?? Math.min(b.deck(m) - 1.3, top - half * 0.55), low = b.bed(m) - 3;
    if (y < low + 3.2) continue;
    kit.material = trim;
    for (const k of [-1, 1]) {
      const at = (u: number, h: number, d: number) => v3(p.x + p.tx * u + p.nx * k * (b.half(m) + d), h, p.z + p.tz * u + p.nz * k * (b.half(m) + d)), out = v3(p.nx * k, 0, p.nz * k);
      for (const c of [-1, 1]) { kit.quad(at(c * w, low, 0), at(0, low, long), at(0, y, long), at(c * w, y, 0), out.clone().add(v3(p.tx * c, 0, p.tz * c))); kit.tri(at(c * w, y, 0), at(0, y, long), at(0, y + long * 0.55, 0), out.clone().add(v3(p.tx * c, 1, p.tz * c))); }
    }
  }
  solid(kit, b, done, b.L, face);
}

// The piers of the Roman bridge were found under the later one; its height is made up: 13 m over the sea, level as Roman bridges are.
const romanSpan: ToSpan = (way, ground, others) => levelSpan(way, ground, 12.8, [0, 0.06], others);
function roman(kit: MeshKit, b: Span, detail: Detail, year: number) {
  const e = b.to + (b.L - b.to) * 0.35;
  arched(kit, b, alike(b, 6, e, Math.max(3, Math.round((e - 6) / 21.5)), 4.8, 1.15), { face: 'stoneOld', trim: 'stone', nose: { thick: 4.8 } }, detail);
  parapets(kit, b, 0, b.L, 8, 0.95, 0.45, 'stoneOld'); roadOn(kit, b, detail, year, b.W - 0.9, detail ? 6 : 1.4);
}
// Of 1132, on the Roman footings, perhaps with twelve arches (Alarcão 2012, after Lopes 2017, p. 29); the next one's arches stood 5 m higher.
// (its tower stands on the land before the first arch: `before`)
const afonsineSpan: ToSpan = (way, ground, others) => levelSpan(way, ground, 14.7, [0, 0.06], others, undefined, undefined, 10);
function afonsine(kit: MeshKit, b: Span, detail: Detail, year: number) {
  arched(kit, b, alike(b, b.from + 3, b.to - 3, 12, 5, 1.15), { face: 'rough', trim: 'stoneOld', nose: { thick: 5 } }, detail);
  parapets(kit, b, 0, b.L, 8, 0.9, 0.45, 'rough'); roadOn(kit, b, detail, year, b.W - 0.9, 6);
  if (b.from > 9) firstToll(kit, b, detail);
}
/**
 * The first tower at the town's end, of 1131 or somewhat later: its walls were met in 1981 in the Largo da Portagem. Smaller than King Manuel's; its two doors lay in one line,
 * nearly as wide as the tower inside, under a barrel vault (Alarcão 2012, pp. 61-63, as Gervásio and Garcia tell it, 2018, p. 6). Its outer size and height are after Alarcão 2022, fig. 7; its merlons are a guess.
 */
function firstToll(kit: MeshKit, b: Span, detail: Detail) {
  const half = 3.6, deep = 3.6, s = b.from - deep, p = b.path.spot(s), deck = Math.min(b.deck(s - deep), b.deck(s + deep)), foot = b.bed(s) - 2, top = deck + 13, hole = archHole('round', 1.9, 3.1, deck, foot, [12, 7, 4][detail]);
  for (const k of [1, -1]) { const f = facade(kit, p.x + p.tx * k * deep, p.z + p.tz * k * deep, p.tx * k, p.tz * k); kit.material = 'rough'; pierced(f, -half, half, top, top, hole); kit.material = 'stoneOld'; reveal(f, hole, 0, -deep - 0.02); if (detail < 2) { voussoirs(f, hole, 0.5, 0.05, ['stone']); kit.material = 'dark'; f.panel(-0.14, 0.14, deck + 6.6, deck + 7.7, 0.04); } }
  for (const k of [-1, 1]) { const f = facade(kit, p.x + p.nx * k * half, p.z + p.nz * k * half, p.nx * k, p.nz * k); kit.material = 'rough'; f.panel(-deep, deep, foot, top, 0); if (detail < 2) { kit.material = 'dark'; f.panel(-0.14, 0.14, deck + 6.2, deck + 7.3, 0.04); } }
  const plan = ([[half, deep], [-half, deep], [-half, -deep], [half, -deep]] as const).map(([d, u]): [number, number] => [p.x + p.nx * d + p.tx * u, p.z + p.nz * d + p.tz * u]);
  // the walk behind the merlons
  const [q0, q1, q2, q3] = plan.map(([x, z]) => v3(x, top - 0.05, z)); kit.material = 'stoneOld'; kit.quad(q0, q1, q2, q3, v3(0, 1, 0));
  if (detail < 2) edges(plan, (a, c, w) => merlonRow(kit, a, c, w, () => top, 1, 0.8, detail ? 3 : 1.5, 0.5, null));
}
/**
 * King Manuel's, done in 1513, measured off its elevations and plans of December 1781 and of September 1848 (docs/coimbra-timeline/images/coimbra/1781-old-bridge-soundings-coimbra-257.jpg,
 * 1848-old-bridge-at-low-water-coimbra-258.jpg), which agree within 2-5 m, by the scale of 1781 (its bar is 30 braças of 2.2 m: so the roadway comes out 6.5 m wide, the tower 13.8 m, as Lopes 2017 has them, and the plan of 1845
 * has the round place as far from the quay): the arches' middles from the toll tower's river face, and their widths; the round place that
 * gave it its name, "Ponte do O"; past it a causeway, broader and broader, with small arches. 26 are drawn in 1781; Pacheco 2013, p. 236, counts 24.
 */
const MANUELINE = {
  arches: [[19, 11.7], [36, 10.9], [54, 11.3], [69, 11.7], [86, 14.0], [111, 12.1], [135, 13.8], [161, 16.3], [190, 10.0], [215, 16.1], [245, 13.0], [272, 9.3], [286, 5.8], [299, 6.4]],
  O: 322, R: 10.9, small: [15, 40, 51, 63, 75, 88, 99, 111, 133, 155, 170, 182], causeway: 219,
  /** the roadway: over the sand as drawn in 1781, the parapet's top some 6.5 m; the crowns: arches of about 5 m that showed 2.1 m over it */
  deck: 21, crown: 18,
};
const manuelineSpan: ToSpan = (way, ground, others) => {
  const { O, causeway, deck } = MANUELINE, known = pathOf(way.line).length;
  return levelSpan(way, ground, deck, [0, 0.05], others, known > O + 20 ? causeway - (known - O) : causeway, (s, from, L) => 3.08 + clamp((s - from - O) / Math.max(1, L - from - O), 0, 1) * 6.5, 13);
};
function manueline(kit: MeshKit, b: Span, detail: Detail, year: number) {
  const { arches, small, R, deck, crown } = MANUELINE, O = b.from + MANUELINE.O, inO = (s: number) => Math.abs(s - O) < Math.sqrt(R * R - b.half(O) ** 2) - 0.05, tower = year < 1857, inTower = (s: number) => tower && s > b.from - 11.7 && s < b.from;
  arched(kit, b, [...arches.map(([s, w]) => ({ s: b.from + s, half: w / 2, top: crown })), ...small.map((s) => ({ s: O + s, half: 3.1, top: b.deck(O + s) - 0.8 }))], { face: 'rough', trim: 'stoneOld', nose: { thick: 4.8, top: 14 } }, detail);
  parapets(kit, b, 0, b.L, 5, 1, 0.45, 'stoneOld', (s) => inO(s) || inTower(s)); roadOn(kit, b, detail, year, b.W - 0.8, 7, 0, O);
  // past the round place: worn gravel between earth, as broad as the causeway
  const ss = b.path.cuts(O, b.L, 9);
  for (let i = 0; i + 1 < ss.length; i++) for (const [p, q, m] of [[-1, -0.5, 'earth'], [-0.5, 0.5, 'gravel'], [0.5, 1, 'earth']] as const) { const at = (s: number, k: number) => beside(b, s, b.deck(s) + 0.02, k * (b.half(s) - 0.4)); kit.material = m; kit.quad(at(ss[i], p), at(ss[i + 1], p), at(ss[i + 1], q), at(ss[i], q), UP); }
  const p = b.path.spot(O), y = b.deck(O), plan = ngon(p.x, p.z, R, [32, 18, 10][detail]), ramp = 2.6;
  kit.material = 'rough'; swept(kit, plan, [[0.5, b.bed(O) - 3], [0.2, y - 1.2], [0, y - 0.3], [0, y + 0.01]]);
  kit.material = year < 1550 ? 'gravel' : 'paving'; kit.fan(ngon(p.x, p.z, R - 0.4, 24).map(([x, z]) => v3(x, y + 0.026, z)), UP);
  for (const [i, u] of plan.entries()) {
    const w = plan[(i + 1) % plan.length], [mx, mz] = [(u[0] + w[0]) / 2 - p.x, (u[1] + w[1]) / 2 - p.z], along = mx * p.tx + mz * p.tz;
    // open to the roadway, and to the two ramps down to the water
    if (Math.abs(mx * p.nx + mz * p.nz) < b.half(O) - 0.2 || Math.abs(along) < ramp || detail === 2) continue;
    const l = Math.hypot(mx, mz), f = facade(kit, p.x + mx, p.z + mz, mx / l, mz / l), h = Math.hypot(w[0] - u[0], w[1] - u[1]) / 2; kit.material = 'stoneOld';
    f.panel(-h, h, y - 0.3, y + 0.95, 0); kit.quad(f.at(-h, y, -0.6), f.at(h, y, -0.6), f.at(h, y + 0.95, -0.6), f.at(-h, y + 0.95, -0.6), f.out.clone().negate()); kit.quad(f.at(-h, y + 0.95, 0), f.at(h, y + 0.95, 0), f.at(h, y + 0.95, -0.6), f.at(-h, y + 0.95, -0.6), UP);
  }
  for (const k of [-1, 1]) {
    const at = (d: number, h: number, u: number) => v3(p.x + p.nx * k * (R - 0.6 + d) + p.tx * u, h, p.z + p.nz * k * (R - 0.6 + d) + p.tz * u), fall = y - b.bed(O) + 0.6, long = fall / 0.34, foot = b.bed(O) - 2, out = v3(p.nx * k, 0, p.nz * k);
    kit.material = 'cobbles'; kit.quad(at(0, y + 0.02, -ramp), at(long, y - fall, -ramp), at(long, y - fall, ramp), at(0, y + 0.02, ramp), UP);
    kit.material = 'rough'; for (const w of [-1, 1]) kit.quad(at(0, foot, w * ramp), at(long, foot, w * ramp), at(long, y - fall, w * ramp), at(0, y + 0.02, w * ramp), v3(p.tx * w, 0, p.tz * w));
    kit.quad(at(long, foot, -ramp), at(long, foot, ramp), at(long, y - fall, ramp), at(long, y - fall, -ramp), out);
  }
  // the spheres of King Manuel over the eighth arch (Pacheco 2013, p. 236)
  if (detail < 2) for (const k of [-1, 1]) { const s = b.from + arches[7][0], q = beside(b, s, b.deck(s) + 1, k * (b.half(s) - 0.2)); kit.material = 'stone'; turned(kit, q.x, q.z, [[0.3, q.y - 0.02], [0.22, q.y + 0.35], [0.12, q.y + 0.5], [0.36, q.y + 0.72], [0.46, q.y + 1], [0.36, q.y + 1.28], [0, q.y + 1.42]], detail ? 5 : 9); }
  if (tower && b.from > 11) toll(kit, b, deck, detail);
}
/** The toll tower the bridge ended in: 14.08 by 11.66 m (Lopes 2017, p. 29, after Alarcão 2012), as high as the elevation of 1781 has it, under a roof of tiles (Hoefnagel, 1572); pulled down in 1857. */
function toll(kit: MeshKit, b: Span, deck: number, detail: Detail) {
  const p = b.path.spot(b.from - 5.83), side = -2.4, top = deck + 11.9, foot = b.bed(b.from - 5.83) - 2, hole = (u: number) => archHole('round', 2.1, 4.6, deck, foot, [12, 7, 4][detail], u), c = [p.x + p.nx * side, p.z + p.nz * side], faces = [1, -1].map((k) => facade(kit, c[0] + p.tx * k * 5.83, c[1] + p.tz * k * 5.83, p.tx * k, p.tz * k));
  // the way runs through it off its middle: the tower stands out up the river
  const off = faces.map((f) => { const m = f.at(0, 0, 0); const u = f.at(1, 0, 0).sub(m); return (p.x - c[0]) * u.x + (p.z - c[1]) * u.z; });
  for (const [i, f] of faces.entries()) { kit.material = 'rough'; pierced(f, -7.04, 7.04, top, top, hole(off[i])); kit.material = 'stoneOld'; reveal(f, hole(off[i]), 0, -5.85); if (detail < 2) voussoirs(f, hole(off[i]), 0.55, 0.06, ['stone']); }
  for (const k of [-1, 1]) { const f = facade(kit, c[0] + p.nx * k * 7.04, c[1] + p.nz * k * 7.04, p.nx * k, p.nz * k); kit.material = 'rough'; f.panel(-5.83, 5.83, foot, top, 0); if (detail < 2) for (const u of [-2.4, 2.4]) { kit.material = 'stoneOld'; f.panel(u - 0.65, u + 0.65, deck + 5.6, deck + 7.6, 0.04); kit.material = 'dark'; f.panel(u - 0.42, u + 0.42, deck + 5.8, deck + 7.35, 0.07); } }
  if (detail < 2) for (const f of faces) for (const u of [-3.6, 0, 3.6]) { kit.material = 'stoneOld'; f.panel(u - 0.65, u + 0.65, deck + 6.3, deck + 8.3, 0.04); kit.material = 'dark'; f.panel(u - 0.42, u + 0.42, deck + 6.5, deck + 8.05, 0.07); }
  const plan = ([[7.04, 5.83], [-7.04, 5.83], [-7.04, -5.83], [7.04, -5.83]] as const).map(([d, u]): [number, number] => [c[0] + p.nx * d + p.tx * u, c[1] + p.nz * d + p.tz * u]);
  kit.material = 'stoneOld'; swept(kit, plan, [[0, top - 0.3], [0.25, top - 0.1], [0.25, top]], false); kit.material = 'tileOld'; swept(kit, plan, [[0, top], [0.55, top - 0.05], [0.55, top + 0.08], [-5.8, top + 3.4]]);
}
// Of 1875, on the piers of the old one (Lopes 2017, p. 28); its height over the water after photographs of the 1930s.
const ironSpan: ToSpan = (way, ground, others) => levelSpan({ ...way, width: Math.max(7, way.width) }, ground, 21.6, [0.08, 0.05], others);
function iron(kit: MeshKit, b: Span, detail: Detail) {
  // lattice girders a man's height over the roadway, footways outside them, stout round-ended piers (photographs of Horácio Novais, 1930s).
  // Its spans are counted off a photograph: about 25 m.
  const { W, from, to } = b, l = to - from, n = Math.max(2, Math.round(l / 25)), g = W / 2 - 1.35, low = -0.75, high = 1.75, wall = () => W / 2 - 0.3;
  for (let i = 1; i < n; i++) { const s = from + l * i / n, y = b.deck(s) + low; kit.material = 'stoneOld'; pier(kit, b, s, 3.3, W + 1.2, y - 0.5, 'round', detail); kit.material = 'stone'; pierCap(kit, b, s, 3.9, W + 1.8, y - 0.5, y, detail); }
  // the ways up to it, between walls of stone
  for (const [s, t] of [[0, from + 3], [to - 3, b.L]]) solid(kit, b, s, t, 'stoneOld', wall);
  for (const [s, k] of [[from + 3, 1], [to - 3, -1]]) { const p = b.path.spot(s), w = wall(), foot = b.bed(s) - 2; kit.material = 'stoneOld'; kit.quad(beside(b, s, foot, -w), beside(b, s, foot, w), beside(b, s, b.deck(s) - 0.1, w), beside(b, s, b.deck(s) - 0.1, -w), v3(p.tx * k, 0, p.tz * k)); }
  kit.material = 'iron';
  const bay = l / n / Math.round(l / n / [3.3, 6, l / n][detail]), ss = b.path.cuts(from, to, bay);
  for (const side of [-1, 1]) for (let i = 0; i + 1 < ss.length; i++) {
    const [s, t] = [ss[i], ss[i + 1]], m = b.path.spot((s + t) / 2), at = (q: number, y: number, d = 0) => beside(b, q, b.deck(q) + y, side * (g + d)), out = v3(m.nx * side, 0, m.nz * side), both = (p: V3, q: V3, r: V3, u: V3) => { kit.quad(p, q, r, u, out); kit.quad(p.clone(), q.clone(), r.clone(), u.clone(), out.clone().negate()); };
    kit.beam(at(s, high), at(t, high), 0.2, 0.42, out); kit.beam(at(s, low + 0.2), at(t, low + 0.2), 0.42, 0.42, out);
    if (detail === 2) { both(at(s, low + 0.4), at(t, low + 0.4), at(t, low + 0.8), at(s, low + 0.8)); both(at(s, high - 0.3), at(t, high - 0.3), at(t, high), at(s, high)); continue; }
    kit.beam(at(s, low + 0.3), at(s, high - 0.1), 0.16, 0.2, out);
    // the lattice: two crossings to a bay
    const w = 0.055, [y0, y1] = [low + 0.4, high - 0.1], c = detail ? 1 : 2;
    for (let k = -1; k < c; k++) for (const slant of [1, -1]) {
      const u0 = k / c, u1 = u0 + (c === 1 ? 1 : 1), cut = (u: number) => clamp(u, 0, 1), yOf = (u: number) => { const r = (u - u0) / (u1 - u0); return slant > 0 ? y0 + (y1 - y0) * r : y1 - (y1 - y0) * r; }, [p, q] = [cut(u0), cut(u1)];
      if (q - p < 0.01) continue;
      const [sp, sq] = [s + (t - s) * p, s + (t - s) * q]; both(at(sp, yOf(p) - w, slant * 0.03), at(sq, yOf(q) - w, slant * 0.03), at(sq, yOf(q) + w, slant * 0.03), at(sp, yOf(p) + w, slant * 0.03));
    }
    // the footway outside, on brackets
    kit.beam(at(s, -0.15, 1.3), at(t, -0.15, 1.3), 0.12, 0.2, out);
    if (detail === 0 && i % 2 === 0) kit.beam(at(s, low + 0.2, 0.1), at(s, -0.2, 1.25), 0.1, 0.1, v3(m.tx, 0, m.tz));
  }
  if (detail < 2) for (const side of [-1, 1]) railing(kit, b.path.cuts(0, b.L, bay * 2).map((s) => beside(b, s, b.deck(s), side * (W / 2 - 0.05))), 1, detail, { gap: 3.3 });
  ribbon(kit, b.path, [{ u0: -W / 2, u1: -g - 0.1, h: 0.05, m: 'timber' }, { u0: -g - 0.1, u1: g + 0.1, h: 0, m: 'gravel' }, { u0: g + 0.1, u1: W / 2, h: 0.05, m: 'timber' }], from, to, 6, (s) => b.deck(s), 0.25);
  for (const [s, t] of [[0, from], [to, b.L]]) ribbon(kit, b.path, [{ u0: -W / 2, u1: W / 2, h: 0, m: 'gravel' }], s, t, 6, (q) => b.deck(q), 0.25);
  underside(kit, b, W, -0.25, 'iron', 6, from, to);
}
function pierCap(kit: MeshKit, b: Span, s: number, thick: number, long: number, y0: number, y1: number, detail: Detail) {
  const p = b.path.spot(s), h = thick / 2, w = long / 2, n = [6, 4, 2][detail], half = Array.from({ length: n + 1 }, (_, i): [number, number] => { const a = Math.PI * i / n; return [Math.cos(a) * h, w - h + Math.sin(a) * h]; }), ring = (y: number) => [...half, ...half.map(([a, d]) => [-a, -d])].map(([a, d]) => v3(p.x + p.tx * a + p.nx * d, y, p.z + p.tz * a + p.nz * d));
  kit.loft(ring(y0), ring(y1), [true, true]);
}
function underside(kit: MeshKit, b: Span, wide: number, y: number, material: string, step: number, from = 0, to = b.L) {
  const ss = b.path.cuts(from, to, step), w = wide / 2; kit.material = material;
  for (let i = 0; i + 1 < ss.length; i++) kit.quad(beside(b, ss[i], b.deck(ss[i]) + y, -w), beside(b, ss[i + 1], b.deck(ss[i + 1]) + y, -w), beside(b, ss[i + 1], b.deck(ss[i + 1]) + y, w), beside(b, ss[i], b.deck(ss[i]) + y, w), DOWN);
}
/** Beams along the bridge whose undersides rise from the piers to the middle of each span: `at`: the supports, `deep`: at a support and in mid-span. */
function haunched(kit: MeshKit, b: Span, at: readonly number[], ribs: readonly number[], thick: number, deep: readonly [number, number], material: string, detail: Detail) {
  const n = [10, 6, 4][detail]; kit.material = material;
  for (const u of ribs) for (let i = 0; i + 1 < at.length; i++) for (let k = 0; k < n; k++) {
    const y = (t: number) => -0.25 - deep[1] - (deep[0] - deep[1]) * Math.abs(t * 2 - 1) ** 2.1, [p, q] = [k / n, (k + 1) / n], [s, t] = [at[i] + (at[i + 1] - at[i]) * p, at[i] + (at[i + 1] - at[i]) * q], m = b.path.spot((s + t) / 2), [ds, dt] = [b.deck(s), b.deck(t)];
    for (const w of [-1, 1]) kit.quad(beside(b, s, ds + y(p), u + w * thick / 2), beside(b, t, dt + y(q), u + w * thick / 2), beside(b, t, dt - 0.2, u + w * thick / 2), beside(b, s, ds - 0.2, u + w * thick / 2), v3(m.nx * w, 0, m.nz * w));
    kit.quad(beside(b, s, ds + y(p), u - thick / 2), beside(b, t, dt + y(q), u - thick / 2), beside(b, t, dt + y(q), u + thick / 2), beside(b, s, ds + y(p), u + thick / 2), DOWN);
  }
}
function slabEdge(kit: MeshKit, b: Span, wide: number, thick: number, material: string, step: number) {
  const ss = b.path.cuts(0, b.L, step), w = wide / 2; kit.material = material;
  for (let i = 0; i + 1 < ss.length; i++) for (const k of [-1, 1]) { const m = b.path.spot((ss[i] + ss[i + 1]) / 2), [y, z] = [b.deck(ss[i]), b.deck(ss[i + 1])]; kit.quad(beside(b, ss[i], y - thick, k * w), beside(b, ss[i + 1], z - thick, k * w), beside(b, ss[i + 1], z + 0.2, k * w), beside(b, ss[i], y + 0.2, k * w), v3(m.nx * k, 0, m.nz * k)); }
}
const santaClaraSpan: ToSpan = (way, ground) => spanOf(way, ground, 23.4, 0.04);
function santaClara(kit: MeshKit, b: Span, detail: Detail, year: number) {
  // Edgar Cardoso, opened 30.10.1954: five spans, 35 and 40 m, four piers a metre thick, 19.5 m long at the top, 6.5 m high; roadway 12 m, pavements 3 m each (Lopes 2017, p. 28)
  const W = Math.max(12, b.W), parts = [11.5, 35, 40, 40, 40, 35, 11.5], all = parts.reduce((s, p) => s + p, 0), at = parts.slice(0, -1).reduce((l, p) => [...l, l.at(-1)! + p * b.L / all], [0]).slice(1), wide = { ...b, W };
  for (const s of at.slice(1, -1)) { kit.material = 'concrete'; pier(kit, wide, s, 1.1, W + 1.5, b.deck(s) - 3.1, 'round', detail, 1.6); }
  haunched(kit, b, at, detail < 2 ? [-W * 0.4, -W * 0.14, W * 0.14, W * 0.4] : [-W * 0.4, W * 0.4], 0.6, [3, 0.9], 'concrete', detail);
  for (const [s, t] of [[0, at[0]], [at.at(-1)!, b.L]]) { for (const { f, y0, y1, h } of facesOf(kit, b, s, t, () => W * 0.44)) { const foot = Math.min(b.bed(s), b.bed(t)) - 2; kit.material = 'concrete'; kit.quad(f.at(-h, foot, 0), f.at(h, foot, 0), f.at(h, y1 - 0.1, 0), f.at(-h, y0 - 0.1, 0), f.out); } const e = s ? s : t, k = s ? -1 : 1, p = b.path.spot(e); kit.quad(beside(b, e, b.bed(e) - 2, -W * 0.44), beside(b, e, b.bed(e) - 2, W * 0.44), beside(b, e, b.deck(e) - 0.1, W * 0.44), beside(b, e, b.deck(e) - 0.1, -W * 0.44), v3(p.tx * k, 0, p.tz * k)); }
  underside(kit, b, W, -0.3, 'concrete', 8); slabEdge(kit, b, W, 0.3, 'concrete', 8);
  roadOn(kit, b, detail, year, W - 0.02, 6);
  kit.material = 'white';
  if (detail < 2) for (const k of [-1, 1]) railing(kit, b.path.cuts(0, b.L, 6).map((s) => beside(b, s, b.deck(s) + 0.13, k * (W / 2 - 0.2))), 1.05, detail, { gap: detail ? 6 : 0.75, rails: [0.08, 1] });
  if (detail < 2) for (let i = 0; i < 9; i++) for (const k of [-1, 1]) { const s = b.L * (i + 0.5) / 9, p = beside(b, s, b.deck(s), k * (W / 2 - 0.6)); kit.material = 'white'; turned(kit, p.x, p.z, [[0.14, p.y], [0.08, p.y + 8.2], [0.32, p.y + 9]], detail ? 4 : 6); turned(kit, p.x, p.z, [[0, p.y + 8.95], [0.85, p.y + 9.05], [0.85, p.y + 9.12], [0, p.y + 9.3]], detail ? 6 : 12); }
}
// (at either end it goes on into the viaducts of the IC2 and stays up)
const acudeSpan: ToSpan = (way, ground, others) => spanOf(way, ground, 24, 0.06, [way.line[0], way.line.at(-1)!].map((p) => carriedOn(p, others, ground)));
function acude(kit: MeshKit, b: Span, detail: Detail, year: number) {
  // the weir under a road, 1981: nine openings of 15.4 m, piers 3 m thick, 24 m long, the road 22 m wide (Lopes 2017, p. 37)
  const W = Math.max(12, b.W), n = 9, pitch = b.L / n, wide = { ...b, W };
  for (let i = 1; i < n; i++) { kit.material = 'concrete'; pier(kit, wide, pitch * i, 3, W + 3, b.deck(pitch * i) - 1.4, 'round', detail); }
  for (let i = 0; i < n; i++) { const [s, t] = [pitch * i + 1.5, pitch * (i + 1) - 1.5]; for (const { f, h } of facesOf(kit, b, s, t, () => 1.2)) { const y = waterIn(2026) + 0.35; kit.material = 'iron'; f.panel(-h, h, y - 4.5, y, 0); kit.quad(f.at(-h, y, 0), f.at(h, y, 0), f.at(h, y, -1.2), f.at(-h, y, -1.2), UP); } }
  underside(kit, b, W, -1.4, 'concrete', 12); slabEdge(kit, b, W, 1.4, 'concrete', 12); roadOn(kit, b, detail, year, W - 0.02, 8);
  kit.material = 'iron'; for (const k of [-1, 1]) railing(kit, b.path.cuts(0, b.L, 8).map((s) => beside(b, s, b.deck(s) + 0.13, k * (W / 2 - 0.2))), 1, detail);
}
// (its eastern end goes on into the viaduct of Avenida Mendes Silva)
const rainhaSpan: ToSpan = (way, ground, others) => spanOf(way, ground, 28, 0.04, [way.line[0], way.line.at(-1)!].map((p) => carriedOn(p, others, ground)));
function rainha(kit: MeshKit, b: Span, detail: Detail, year: number) {
  // Rainha Santa Isabel, 2004: a road deck hung from one mast in its middle by a single row of stays; the mast's place and height by eye
  const W = Math.max(16, b.W), mast = b.L * 0.36, H = 62, p = b.path.spot(mast), y = b.deck(mast), wide = { ...b, W };
  for (let s = b.L * 0.09; s < b.L; s += b.L * 0.09) if (Math.abs(s - mast) > 5 && (s < mast || s > mast + b.L * 0.42)) { kit.material = 'concrete'; pier(kit, wide, s, 1.6, W * 0.5, b.deck(s) - 2.4, 'flat', detail); }
  kit.material = 'concrete'; pier(kit, wide, mast, 6, W * 0.8, y - 2.4, 'round', detail);
  kit.loft([[-2.2, -1.6], [2.2, -1.6], [2.2, 1.6], [-2.2, 1.6]].map(([a, d]) => v3(p.x + p.tx * a + p.nx * d, y - 2.4, p.z + p.tz * a + p.nz * d)), [[-1.1, -0.9], [1.1, -0.9], [1.1, 0.9], [-1.1, 0.9]].map(([a, d]) => v3(p.x + p.tx * a + p.nx * d, y + H, p.z + p.tz * a + p.nz * d)), [false, true]);
  if (detail < 2) { kit.material = 'white'; for (let i = 1; i <= (detail ? 7 : 14); i++) { const k = i / (detail ? 7 : 14); for (const [w, far] of [[-1, mast * 0.94], [1, Math.min(b.L * 0.42, b.L - mast)]]) kit.beam(v3(p.x, y + H * (0.42 + 0.55 * k), p.z), beside(b, mast + w * far * k, b.deck(mast + w * far * k), 0), 0.14, 0.14, v3(p.nx, 0, p.nz)); } }
  haunched(kit, b, [0, b.L], [-W * 0.18, W * 0.18], 1, [1.9, 1.9], 'concrete', 2); underside(kit, b, W, -0.35, 'concrete', 14); slabEdge(kit, b, W, 0.35, 'concrete', 14); roadOn(kit, b, detail, year, W - 0.02, 10);
  kit.material = 'iron'; for (const k of [-1, 1]) railing(kit, b.path.cuts(0, b.L, 12).map((s) => beside(b, s, b.deck(s) + 0.13, k * (W / 2 - 0.2))), 1, detail);
}
const pedroInesSpan: ToSpan = (way, ground) => {
  const flat = spanOf(way, ground, null), { L } = flat, mid = flat.deck(L / 2), top = Math.max(waterIn(2026) + 8, mid);
  return { ...flat, deck: (s) => flat.deck(s) + (top - mid) * Math.sin(Math.PI * clamp(s / L, 0, 1)) };
};
function pedroInes(kit: MeshKit, b: Span, detail: Detail) {
  // Cecil Balmond and António Adão da Fonseca, 2006: 274.5 m, a deck 4 m wide in two halves set beside one another that meet in a place 8 m wide; panes in four colours (Lopes 2017, p. 19)
  const { L } = b, water = waterIn(2026), half = 2, step = [4, 8, 16][detail], tones = ['blue', 'green', 'yellow', 'rose'];
  for (const [from, to, u] of [[0, L / 2 + 5, -half], [L / 2 - 5, L, half]]) {
    const ss = b.path.cuts(from, to, step);
    for (let i = 0; i + 1 < ss.length; i++) {
      const [s, t] = [ss[i], ss[i + 1]], m = b.path.spot((s + t) / 2), at = (q: number, y: number, d: number) => beside(b, q, b.deck(q) + y, u + d);
      kit.material = 'timber'; kit.quad(at(s, 0, -half), at(t, 0, -half), at(t, 0, half), at(s, 0, half), UP);
      kit.material = 'white'; kit.quad(at(s, -0.7, -half * 0.7), at(t, -0.7, -half * 0.7), at(t, -0.7, half * 0.7), at(s, -0.7, half * 0.7), DOWN);
      for (const k of [-1, 1]) {
        const o = v3(m.nx * k, 0, m.nz * k); kit.material = 'white'; kit.quad(at(s, -0.7, k * half * 0.7), at(t, -0.7, k * half * 0.7), at(t, 0.02, k * half), at(s, 0.02, k * half), o);
        // no parapet where the halves open on one another
        if (detail === 2 || (k * u < 0 && Math.abs((s + t) / 2 - L / 2) < 5)) continue;
        kit.material = tones[(i + (k > 0 ? 2 : 0)) % 4]; for (const w of [1, -1]) kit.quad(at(s + 0.1, 0.05, k * (half - 0.05)), at(t - 0.1, 0.05, k * (half - 0.05)), at(t - 0.1, 1.15, k * (half - 0.05)), at(s + 0.1, 1.15, k * (half - 0.05)), o.clone().multiplyScalar(w));
      }
    }
  }
  // the arches under it, springing from the river
  kit.material = 'white';
  for (const [from, to, u] of [[L * 0.3, L * 0.7, -half], [L * 0.3, L * 0.7, half]]) { const n = [14, 8, 5][detail], y = (t: number) => water - 1 + (b.deck(L / 2) - 1.1 - water + 1) * (1 - (t * 2 - 1) ** 2); for (let i = 0; i < n; i++) { const [p, q] = [i / n, (i + 1) / n]; kit.beam(beside(b, from + (to - from) * p, y(p), u), beside(b, from + (to - from) * q, y(q), u), 1.5, 0.9, UP); } }
  kit.material = 'concrete'; for (const k of [0.3, 0.7]) pier(kit, b, L * k, 4, 9, water + 0.6, 'round', detail);
}
/** Any other bridge, over a brook or a road: stone arches till the 1870s, a flat deck after. */
const smallSpan: ToSpan = (way, ground, others) => {
  if (way.from >= 1875) return spanOf(way, ground, null);
  // over a brook: a man's height over its bed and a step over the higher bank; carts went over it, so the way up is long and easy
  const path = pathOf(way.line), [a, m, b] = [0, 0.5, 1].map((t) => { const p = path.spot(path.length * t); return ground(p.x, p.z); });
  return levelSpan(way, ground, Math.max(m + 2.6, Math.max(a, b) + 0.7), [0.1, 0.1], others);
};
function small(kit: MeshKit, b: Span, detail: Detail, year: number) {
  const { L, W, way } = b;
  if (way.from < 1875) {
    const l = b.to - b.from, n = Math.max(1, Math.round(l / 9)), a = Math.min(2.5, l * 0.14), thick = n > 1 ? 1.8 : 0.6;
    arched(kit, b, alike(b, b.from + a, b.to - a, n, thick, 0.55), { face: way.from < 500 ? 'stoneOld' : 'rough', trim: 'stoneOld', nose: { thick } }, detail); parapets(kit, b, 0, L, 4, 0.8, 0.35, 'stoneOld'); roadOn(kit, b, detail, year, W - 0.7, 2.5);
    return;
  }
  const n = Math.max(1, Math.round(L / 18));
  for (let i = 1; i < n; i++) { kit.material = 'concrete'; pier(kit, b, L * i / n, 1, W * 0.8, b.deck(L * i / n) - 1.2, 'flat', detail); }
  haunched(kit, b, [0, L], [-W * 0.3, W * 0.3], 0.5, [0.95, 0.95], 'concrete', 2); underside(kit, b, W, -0.3, 'concrete', 10); slabEdge(kit, b, W, 0.3, 'concrete', 10); roadOn(kit, b, detail, year, W - 0.02, 6);
  kit.material = 'iron'; for (const k of [-1, 1]) railing(kit, b.path.cuts(0, L, 6).map((s) => beside(b, s, b.deck(s) + 0.13, k * (W / 2 - 0.15))), 1, detail);
}
/** Which bridge it is: by its name where its time alone does not tell, else by the year it was built in and its length. */
export function bridgeKind({ id, from, line }: Pick<Street, 'id' | 'from' | 'line'>): { span: ToSpan; draw: (kit: MeshKit, b: Span, detail: Detail, year: number) => void } {
  if (isViaduct(id)) return { span: viaductSpan, draw: viaduct };
  if (isPortela(id)) return { span: viaductSpan, draw: portela };
  if (/a[cç]ude|weir/i.test(id)) return { span: acudeSpan, draw: acude };
  if (/pedro|ines|inês/i.test(id)) return { span: pedroInesSpan, draw: pedroInes };
  if (/rainha|europa|isabel/i.test(id)) return { span: rainhaSpan, draw: rainha };
  if (pathOf(line).length < 110 || from >= 1970) return { span: smallSpan, draw: small };
  return from < 1000 ? { span: romanSpan, draw: roman } : from < 1400 ? { span: afonsineSpan, draw: afonsine } : from < 1800 ? { span: manuelineSpan, draw: manueline } : from < 1920 ? { span: ironSpan, draw: iron } : { span: santaClaraSpan, draw: santaClara };
}
/** The height of a bridge's roadway at a place, for whoever walks over it: null beside it. It goes on over the land at both ends, till it meets the street. */
export function deckOf(way: Street, ground: Ground, others?: readonly Street[]): (x: number, z: number) => number | null {
  const b = bridgeKind(way).span(way, ground, others), round = bridgeKind(way).draw === manueline ? b.from + MANUELINE.O : null;
  return (x, z) => { const { s, away } = b.path.nearest([x, z]); if (away <= b.half(s)) return b.deck(s) + 0.02; if (round === null) return null; const p = b.path.spot(round); return Math.hypot(x - p.x, z - p.z) < MANUELINE.R ? b.deck(round) + 0.02 : null; };
}

/**
 * A street, stair, square or bridge, in metres from the forum; heights over the sea. `others`: the ways it may meet; given them, pavements and kerbs
 * leave off where another roadway comes in, what lies under a greater way is not drawn, only ends that meet something are rounded, and a bridge goes on along the road it leads to.
 */
export function buildWay(kit: MeshKit, way: Street, ground: Ground, detail: Detail, year: number, others?: readonly Street[]) {
  if (way.line.length < 2) return;
  if (way.kind === 'bridge') { const { span, draw } = bridgeKind(way); draw(kit, span(way, ground, others), detail, year); }
  else if (way.kind === 'square') {
    square(kit, way, ground, detail, year);
    if (way.id === 'largo-dom-dinis' && !detail) dinisPaving(kit, bedOf(ground, liftOf(way, detail), 4));
    const tram = year === 1934 && detail < 2 && tramSection(way);
    if (tram) tramRails(kit, tram, ground, bedOf(ground, liftOf(way, detail), detail ? 8 : 4), detail);
  }
  else if (way.kind === 'steps') {
    // The thin OSM centreline duplicates the full surveyed flight.
    if (way.id === 'escadas-monumentais-hoje' && others?.some((w) => w.id === 'escadas-monumentais')) return;
    if (way.id === 'escadas-monumentais' && detail < 2) monumentalSteps(kit, way, ground, detail);
    else steps(kit, way, ground, detail, year, others);
  }
  else { street(kit, way, ground, detail, year, others); if (isRailway(way.id)) rails(kit, courseOf(way), (x, z) => ground(x, z) + liftOf(way, detail), detail); }
  if (way.id === 'praca-da-republica-faixa' && others && detail < 2) {
    const junction = junctionsOf(others, ground, detail, year);
    const mark = (x: number, u: number) => {
      const z = -45 + (x-553)*0.065 + u;
      return v3(x, junction.top(x,z) + 0.03, z);
    };
    kit.material = 'white';
    for (let x = 547.4; x < 559.5; x += 1.05) for (let u=-2.5; u<2.5; u++) {
      kit.quad(mark(x,u), mark(x+0.5,u), mark(x+0.5,u+1), mark(x,u+1), UP);
    }
  }
}
