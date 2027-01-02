import { BANK_RUN, bankRise, fitBrookBanks } from './bridgeBanks.ts';
import { inRing } from '../../src/geometry/planar.ts';
import { coimbraBridge } from '../../cities/coimbra/bridges.ts';
import { carriedOn, isViaduct, viaduct, viaductSpan } from './monuments/viaduct.ts';
import { EARLY_TOWER, PARAPET_OVERHANG, PORTAGEM_WALL, portagemFork, portagemWalk, westSill } from './monuments/portagem.ts';
import { earlyArches, MANUELINE_GATE, manuelineArches, type Arch } from './monuments/mondego.ts';
import { rivet, runoff, wornEdge } from './monuments/bridgeWear.ts';
import { bridgeRelief } from './monuments/bridgeRelief.ts';
import { isPortela, portela } from './monuments/portela.ts';
import { isRailway, rails } from './monuments/rails.ts';
import { behindWalls, ON_QUAY } from './monuments/cityParkPlan.ts';
import { BANK, beforeBank, LENGTH, squareLand, TODAY_MOUTH, WALK } from './monuments/santaClaraHeads.ts';
import { halvesOf, partedLand } from './monuments/maioSquare.ts';
import { tramRails } from './monuments/tram.ts';
import { trainsIn, tramsIn } from './monuments/tram1960.ts';
import { clearOf, FRONTS, tramWires } from './monuments/tramWires.ts'; import { mains1960 } from './monuments/mains1960.ts';
import { dinisPaving, monumentalSteps } from './monuments/dinis.ts';
import { largaLamps, largaWall, portaFerreaLamps, portaFerreaPaving } from './monuments/portaFerreaPaving.ts';
import { sansaoLines } from './monuments/sansaoLines.ts';
import { seNovaPaving } from './monuments/seNovaPaving.ts';
import { velhaBed, velhaFootway, velhaRing, velhaTerrace } from './monuments/velhaTerrace.ts';
import { VIEIRA, vieiraEdges1960 } from './monuments/vieira1960.ts';
import { vieiraFence1960 } from './monuments/vieiraFence.ts';
import { TOVIM_ROAD, tovimPavement } from './monuments/tovim1960.ts';
import { feira1395 } from './monuments/praca1395.ts';
import { santaAnaClose } from './monuments/santaAnaClose.ts';
import { STREETS as BY_TRINITY, streetBed } from './monuments/trindadeChurchPlan.ts';
import { v3, type MeshKit, type V3 } from '../../src/world3d/landmarks/meshKit.ts';
import { edges, merlonRow } from '../../src/world3d/landmarks/fortParts.ts';
import { facade, ngon, swept, turned, type Facade, type Plan, type Profile } from '../../src/world3d/landmarks/parts.ts';
import type { Detail } from './build.ts';
import type { Ground, P, Street, Town } from './city.ts';
import { besideLate, lateStreet } from './lateWays.ts';
import { well, WELLS } from './marketWays.ts';
import { besideIn1570 } from './closes1570.ts';
import { pracaWalks } from './pracaWalks.ts';
import { forumBenches, romanStreet } from './romanWays.ts';
import { archHole, chance, clamp, mix, pathOf, pierced, railing, reveal, voussoirs, type Path } from './walls.ts';
import { junctionsOf } from './junctions.ts';
import { bedOf, drape, drapedTop } from './draped.ts';
import { StreetIndex, boxOf, meet, type Box } from './streetIndex.ts';
import { stairProfile, isStreet, STREET_SKIRT, streetGrade, hillLane } from './streetGrade.ts';
import { pavingRank, courseOf, roomOf, eased, LIFT, liftOf, pavingOf, pavingsOf, seedOf, type Paving, type Pavings, type Pattern } from './paving.ts';
import { almeidaBed } from './almeidaYard.ts';
import { anteroBed, anteroEdge } from './anteroWalk.ts';
import { beforeWalls, navarroBed, walkEdge } from './navarroWalk.ts';
import { almeidaWall } from './almeidaWall.ts';
import { beiraBed, beiraRock } from './beiraRoad.ts';
import { arcosLand, arcosPaving, arcosRing } from './arcosPaving.ts';
import { laneGap } from './almedinaSquare.ts';
import { gardenWalk } from './gardenWalk.ts';
import { sousaWalk } from './sousaWalk.ts';
import { waterIn } from './years.ts';
import { steelLamp, tallLamp } from './monuments/tallLamp.ts';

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
  } else if (p.side) {
    // Keep the break in slope at the kerb even when the pavement loses
    // its separate colour. Otherwise its bank tilts the entire roadway.
    const r = w - p.side;
    add(-w, -r, 0, p.way, 8); add(-r, r, 0, p.way, 8); add(r, w, 0, p.way, 8);
  } else if (p.rims && detail < 2) { add(-w, -w + 0.32, 0.15, 'stoneOld'); add(-w + 0.32, w - 0.32, 0, detail ? p.way : p.slabs!, detail ? 3.2 : 1.1); add(w - 0.32, w, 0.15, 'stoneOld'); }
  else if (p.slabs && detail === 0) add(-w, w, 0, p.slabs, 1.1);
  else if (p.middle && detail < 2) { const e = w * p.worn!; add(-w, -e, 0, p.way); add(-e, e, 0, p.middle); add(e, w, 0, p.way); }
  else if (p.way === 'busAsphalt') add(-w, w, 0, p.way, detail === 2 || w < 3 ? w : w/2);
  else add(-w, w, 0, p.middle === 'asphalt' ? p.middle : p.way, detail === 2 ? 8 : 3.2);
  return out;
}

/**
 * Strips laid along a path from `a` to `b`; `y(s, x, z)`: the bed's height; `skirt`: how far its sides go down. `on`: another way's roadway lies here;
 * `under`: another way lies over this one. `fit`: it goes with the land, lifted where a ridge would come through, one length where the land is flat.
 */
function ribbon(kit: MeshKit, path: Path, strips: readonly Strip[], a: number, b: number, step: number, y: (s: number, x: number, z: number, u: number) => number, skirt: number, seed = 0, { on, under, base, fit = 0, room = null }: { /** how much of its width there is between the houses */ room?: ReturnType<typeof roomOf>; on?: (x: number, z: number) => boolean; under?: (x: number, z: number) => boolean; base?: Ground; /** how near the land may come, m */ fit?: number } = {}) {
  const meets = (s: number, u: number) => { const p = path.spot(s); return on!(p.x + p.nx * u, p.z + p.nz * u); }, walks = on ? strips.filter((s) => s.low).map((s) => (s.u0 + s.u1) / 2) : [];
  // shorter lengths where a pavement leaves off, so that it does so in the right place
  let ss = path.cuts(a, b, step).flatMap((s, i, all) => { const e = all[i + 1]; return e !== undefined && walks.some((u) => meets(s, u) !== meets(e, u)) ? [0, 1, 2, 3].map((k) => s + (e - s) * k / 4) : [s]; });
  const us = [strips[0].u0, ...strips.map((s) => s.u1)], place = (s: number, u0: number) => { const p = path.spot(s), r = room?.(s), u = r ? r.mid + u0 * r.share : u0, x = p.x + p.nx * u, z = p.z + p.nz * u; return v3(x, y(s, x, z, u), z); }, over = (p: V3, h: number) => v3(p.x, p.y + h, p.z);
  let bed = ss.map((s) => us.map((u) => place(s, u))), low = ss.slice(1).map((e, i) => { const m = path.spot((ss[i] + e) / 2); return strips.map((s) => { const u = (s.u0 + s.u1) / 2; return !!s.low && !!on?.(m.x + m.nx * u, m.z + m.nz * u); }); });
  if (fit) {
    // (half as much again: a ridge need not run through the very middle)
    const more = bed.map((r) => r.map(() => 0));
    const lift = (want: number, i: number, j: number, k: number, l: number) => {
      const by = (want - (bed[i][j].y + bed[k][l].y) / 2) * 1.5 - fit;
      if (by <= 0) return;
      more[i][j] = Math.max(more[i][j], by);
      more[k][l] = Math.max(more[k][l], by);
    };
    for (let i = 0; i < ss.length; i++) for (let j = 0; j < us.length; j++) {
      const m = (ss[i] + ss[i + 1]) / 2, u = (us[j] + us[j + 1]) / 2, along = i + 1 < ss.length, across = j + 1 < us.length;
      if (along) lift(place(m, us[j]).y, i, j, i + 1, j);
      if (across) lift(place(ss[i], u).y, i, j, i, j + 1);
      if (along && across) lift(place(m, u).y, i, j, i + 1, j + 1);
    }
    bed.forEach((r, i) => r.forEach((p, j) => { p.y += more[i][j]; }));
  }
  // Adjacent quads and the later sinking pass share the same corners.
  const covered = under && bed.map(row => row.map(p => under(p.x, p.z)));
  let gone = low.map((r, i) => r.map((_, j) => {
    if (!covered || !under || !covered[i][j] || !covered[i+1][j] || !covered[i+1][j+1] || !covered[i][j+1]) return false;
    const a = bed[i][j], b = bed[i+1][j+1];
    return under((a.x + b.x) / 2, (a.z + b.z) / 2);
  }));
  // where it goes in under a greater way it dives, so that no corner of it comes up through the other's paving
  // The transit surface continues in the junction. Only recess its overlap
  // a few centimetres or the ground shows through the last partial quad.
  const dip = strips[0].m === 'busAsphalt' ? 0.025 : 0.16;
  // Only after fitting the exposed part, sink the overlap to the underlying
  // ground. A banked edge of the minor road could otherwise poke through.
  if (covered) bed.forEach((row, i) => row.forEach((p, j) => {
    if (covered[i][j]) p.y = Math.min(p.y, base?.(p.x, p.z) ?? p.y) - dip;
  }));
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

/** What the ways near this one do to it: `on`: a place is on another's roadway, there a pavement and its kerb leave off; `under`: another, greater way lies over it there. */
const SPANS = new WeakMap<Ground, WeakMap<Street, Span>>();
type Neighbour = { o: Street; box: Box; square: boolean; path: Path; half: number };
type Neighbours = { near: Neighbour[]; bridges: Street[] };
type Layout = {
  index: StreetIndex<{ o: Street; box: Box }>;
  spans: { o: Street; box: Box }[];
  found: WeakMap<Street, Neighbours>;
};
const layouts = new WeakMap<Pavings, Layout>();
// The same streets meet at every detail. Only their plan is shared: bridge
// decks and grades must still be sampled with this line's own ground.
function neighbours(way: Street, others: readonly Street[], plan: Pavings) {
  let layout = layouts.get(plan);
  if (!layout) {
    const entries = others.filter(o => o.line.length > 1)
      .map(o => ({ o, box: boxOf(o.line, o.kind === 'square' ? 0.5 : o.width / 2) }));
    const spans = others.filter(o => o.kind === 'bridge').map(o => ({ o, box: boxOf(o.line, 260) }));
    layouts.set(plan, layout = { index: new StreetIndex(entries), spans, found: new WeakMap() });
  }
  const known = layout.found.get(way);
  if (known) return known;
  const me = boxOf(way.line, way.width);
  const near = layout.index.query(me).filter(({ o }) => o.id !== way.id)
    .map(({ o, box }) => ({ o, box, square: o.kind === 'square', path: o.kind === 'square' ? pathOf(o.line, true) : courseOf(o), half: o.width / 2 - (plan.get(o)!.side ?? 0) }));
  const bridges = layout.spans.filter(b => meet(b.box, me)).map(b => b.o);
  const result = { near, bridges };
  layout.found.set(way, result);
  return result;
}
function spanned(way: Street, ground: Ground, others: readonly Street[]): Span {
  let spans = SPANS.get(ground);
  if (!spans) SPANS.set(ground, spans = new WeakMap());
  let span = spans.get(way);
  if (!span) {
    span = bridgeKind(way).span(way, ground, others);
    spans.set(way, span);
  }
  return span;
}

function nearWay({ box }: Neighbour, x: number, z: number, padding: number) {
  return x > box[0] - padding && x < box[2] + padding &&
    z > box[1] - padding && z < box[3] + padding;
}

function holds(n: Neighbour, x: number, z: number, padding: number) {
  if (!nearWay(n, x, z, padding)) return false;
  return n.square ? inRing(x, z, n.o.line) : n.path.nearest([x, z]).away < n.half + padding;
}

/** A causeway replaces the road below. A high modern deck leaves room for cross traffic. */
function coveredByBridge(way: Street, bridges: Span[], ground: Ground) {
  const path = way.kind === 'square' ? null : courseOf(way);
  function across(bridge: Span, s: number, x: number, z: number) {
    if (!path) return true;
    const p = bridge.path.spot(s), q = path.spot(path.nearest([x, z]).s);
    return Math.abs(p.tx * q.tx + p.tz * q.tz) < 0.88 * Math.hypot(p.tx, p.tz) * Math.hypot(q.tx, q.tz);
  }
  return (x: number, z: number) => {
    for (const bridge of bridges) {
      const { s, away } = bridge.path.nearest([x, z]);
      if (away >= bridge.half(s) + 0.6) continue;
      // The clamped endpoint includes the street behind the apron at Portagem.
      if (bridge.way.id === 'ponte-de-santa-clara' && !s) continue;
      if (bridge.way.id === 'ponte-de-santa-clara' && way.id === 'largo-da-portagem' && s < santaClaraPiers(bridge.L)[0]) return true;
      const up = bridge.deck(s) - ground(x, z);
      if (!(up > 0.12)) continue;
      if (up > 2.6 && bridge.way.from >= 1950) {
        if (up > 4.5 && isViaduct(bridge.way.id)) continue;
        if (across(bridge, s, x, z)) continue;
      }
      return true;
    }
    return false;
  };
}

function meeting(way: Street, others: readonly Street[], ground: Ground, plan: Pavings) {
  const { near, bridges } = neighbours(way, others, plan);
  const bus = way.id.startsWith('metrobus-'), rank = pavingRank(way);
  const greater = near.filter(({ o }) => {
    if (o.kind === 'bridge' || o.kind === 'steps') return false;
    const other = pavingRank(o);
    return other > rank || (!bus && other === rank && o.id > way.id);
  });
  /** (the streets by the river of today open to the bridge of Santa Clara between the kerbs of its head) */
  const clara = way.from >= 2025 && bridges.some((o) => o.id === 'ponte-de-santa-clara');
  const bridged = coveredByBridge(way, bridges.map(o => spanned(o, ground, others)), ground);
  const loose = new Map(near.map((n) => [n, bare(plan.get(n.o)!)]));
  // From afar, the separate ribbons take the place of the junction net.
  // Lay a reserved lane on the grade of the carriageway it shares.
  const roads = bus ? near.filter(n => plan.get(n.o)!.way === 'asphalt') : [];
  const grades = new Map<Street, ReturnType<typeof streetGrade>>();
  function sharedGrade(x: number, z: number) {
    let high = ground(x,z);
    for (const n of roads) {
      if (!nearWay(n, x, z, 1)) continue;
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
    soft(x: number, z: number, by = 0) {
      let up: number | null = null;
      for (const n of near) {
        if (!holds(n, x, z, by)) continue;
        if (!loose.get(n)) return null;
        up = Math.max(up ?? 0, liftOf(n.o, 0));
      }
      return up;
    },
    on: (x: number, z: number, by = 0) => near.some(n => holds(n, x, z, by)) || clara && inRing(x, z, TODAY_MOUTH),
    bridged, sharedGrade,
    under: (x: number, z: number) => bridged(x, z) || greater.some((n) => {
      if (!nearWay(n, x, z, 0)) return false;
      if (n.square && !inRing(x, z, n.o.line)) return false;
      const { s, away } = n.path.nearest([x, z]);
      if (n.square) return away > .25;
      // The rounded mouth of Travessa covers the cross street too. Leaving
      // both surfaces exposed there cuts triangular holes in the asphalt.
      const cap = way.id.startsWith('rua-martins-de-carvalho') && n.o.id === 'travessa-martins-de-carvalho';
      return away < n.o.width / 2 - .25 && (cap || s > .01) && s < n.path.length - .01;
    }),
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
  const top = ([x, z]: P, over: number) => { const s = soft(x, z); return v3(x, bed(x, z) + (s === null ? 0 : Math.max(0, s * LIFT[detail] - up)) + over, z); };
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
function street(kit: MeshKit, way: Street, ground: Ground, detail: Detail, year: number, others?: readonly Street[], plan?: Pavings) {
  // After demolition the width fit no longer follows the right edge of the yard.
  // Keep the 13881 wall clear without shifting the left edge or the street axis.
  const lane = year === 2026 && way.id === 'beco-do-bacalhau' && way.width === 3 &&
    JSON.stringify(way.line) === '[[-476,-266.5],[-455,-248.8],[-433.6,-277]]' &&
    way.room && JSON.stringify(way.room.slice(0, 6)) === '[0,-1.5,1.5,30.7,-1.5,1.5]'
    ? { width: 3, room: [0,-1.5,1.15, 10.9,-1.5,.78, 13.9,-1.5,.78, 14.9,-1.5,1.5, ...way.room.slice(3)] }
    : way;
  const p = plan?.get(way) ?? pavingOf(way, year), up = liftOf(way, detail), dry = waterIn(year) + 0.4, soil = BY_TRINITY.test(way.id) ? streetBed(ground, year) : ground, bed: Ground = (x, z) => Math.max(soil(x, z) + up, dry), path = courseOf(way), strips = stripsOf(p, way.width, detail), room = p.side ? null : roomOf(lane), { on, under: below, bridged, soft, sharedGrade } = others ? meeting(way, others, ground, plan!) : { on: undefined, under: undefined, bridged: undefined, soft: undefined, sharedGrade: undefined }, seed = seedOf(way.id);
  // where it meets others they are all laid as one (junctions.ts), and it is a ribbon only between those places
  const bus = p.way === 'busAsphalt';
  const meets = others && p.side && detail < 2 ? junctionsOf(others, ground, detail, year, plan) : null, shared = meets?.parts(way) ?? [], alone: [number, number][] = []; let from = 0;
  for (const [a, b] of shared) { if (a > from + 0.05) alone.push([from, a]); from = b; } if (from < path.length - 0.05) alone.push([from, path.length]);
  const gap = laneGap(way.id, year); if (gap) alone.splice(0, alone.length, ...alone.flatMap(([a, b]): [number, number][] => [[a, Math.min(b, gap[0])], [Math.max(a, gap[1]), b]]).filter(([a, b]) => b > a + 0.05));
  meets?.draw(kit, way, bridged!);
  // a lane without pavements of its own ends where it comes to such a place: its mouth is laid there with the rest
  const net = others && !p.side && detail < 2 ? junctionsOf(others, ground, detail, year, plan) : null, under = net ? (x: number, z: number) => below!(x, z) || net.covers(x, z) : below;
  const kerb = way.width / 2 - (p.side ?? 0);
  const grade = isStreet(way) ? streetGrade(way, soil, kerb) : null;
  const calcada = way.id === 'rua-ferreira-borges-1392' && year >= 1468 && year < 1859;
  const lie = (s: number, x: number, z: number) => {
    if (!grade) return bed(x, z);
    const c = path.spot(s), dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz);
    const h = grade(s, dx * c.nx + dz * c.nz, x, z) + up;
    // At the arch the street opens into the old sloping toll yard.
    // Fade the crossfall correction before the joint with the square.
    if (calcada && s > path.length - 13) {
      return mix(bed(x, z), Math.max(h, bed(x, z)), clamp((path.length - s) / 13, 0, 1));
    }
    if (bus && detail === 2 && sharedGrade) return Math.max(dry, h, sharedGrade(x,z) + up + 0.1);
    // Allow the uphill pavement to meet its bank without rolling the whole lane onto it.
    const land = bed(x, z) - 0.04;
    return Math.max(dry, h, p.side ? Math.min(land, h + Math.max(0, d - kerb) * 0.14) : land);
  };
  const laid: ReturnType<typeof ribbon>[] = [];
  const fork = way.id.startsWith('rua-martins-de-carvalho') || way.id === 'travessa-martins-de-carvalho';
  const step = (fork || calcada || hillLane(way)) && detail === 0 ? .8 : p.slabs && detail === 0 ? 1.35 : (bus ? [1.5,3,5] : [2.5,5,11])[detail];
  // Recess the shared paving below the landing, not below the raw hillside.
  const overlap: Ground = fork ? (x, z) => Math.hypot(x + 174, z + 200) < 10
    ? lie(path.nearest([x, z]).s, x, z) : bed(x, z) : bed;
  // (a roadway that changes its stone on the way is laid in two lengths)
  const firsts = p.first && stripsOf({ ...p, way: p.first.way }, way.width, detail), lengths = alone.flatMap(([a, b]): [number, number, typeof strips][] => !firsts || a >= p.first!.to ? [[a, b, strips]] : b <= p.first!.to ? [[a, b, firsts]] : [[a, p.first!.to, firsts], [p.first!.to, b, strips]]);
  for (const [a, b, strips] of lengths) laid.push(ribbon(kit, path, strips, a, b, step, lie, STREET_SKIRT, seed, { on, under, base: bus ? undefined : overlap, fit: up * 0.6, room }));
  // round ends, so that no corner is left open where ways meet
  if (!path.loop) for (const s of [0, path.length]) {
    const line = path.spot(s), here = room?.(s) ?? { mid: 0, share: 1 }, e = { ...line, x: line.x + line.nx * here.mid, z: line.z + line.nz * here.mid }, k = s ? 1 : -1, r = (way.width / 2 - (p.side ?? 0)) * here.share, n = [8, 5, 3][detail];
    // Keep the last cross section under the rounded end and the last
    // rows of paving, easing back to the ground beyond the street.
    const endBed: Ground = (x, z) => {
      const d = ((x - e.x) * e.tx + (z - e.z) * e.tz) * k;
      if (d < 0) return lie(path.nearest([x, z]).s, x, z);
      return mix(lie(s, x, z), overlap(x, z), clamp(d / Math.max(1, r), 0, 1));
    };
    if (soft && !p.side && !p.slabs && !bare(p) && detail < 2 && soft(e.x, e.z, 1) !== null && !bridged!(e.x, e.z)) { frayed(kit, path, k, p, way.width / 2, endBed, up, detail, seed + (s ? 50 : 0), soft, room); continue; }
    if (on && !on(e.x, e.z, way.width / 2 + 1) || shared.some(([a, b]) => s >= a && s <= b)) continue;
    const landing = fork && Math.hypot(e.x + 174, e.z + 200) < 10;
    const endSurface = landing ? laid[s ? laid.length - 1 : 0] : undefined;
    const point = (u: number, d = 0) => {
      const x = e.x + e.nx * u + e.tx * d, z = e.z + e.nz * u + e.tz * d;
      // Share the fitted ribbon height along the diameter, including its centre.
      if (endSurface && !d && here.share > 0) {
        const height = endSurface(s, u / here.share);
        if (height !== null) return v3(x, height, z);
      }
      const y = endBed(x, z) - 0.004;
      return v3(x, net && under!(x, z) ? (bus ? y - 0.025 : Math.min(y, bed(x, z)) - 0.16) : y, z);
    };
    const middle = point(0);
    // A solid fan from the wider end used to cover the next street's
    // gutter or wheel track. Split the cap at the same offsets as its bed.
    const strip = detail < 2 && p.middle ? r * p.worn! : 0;
    const us = Array.from({ length: n + 1 }, (_, i) => Math.cos(Math.PI * i / n) * r);
    if (strip) { us.push(strip, -strip); us.sort((a, b) => b - a); }
    const rim = us.map(u => point(u, k * Math.sqrt(Math.max(0, r * r - u * u))));
    if (under && (under(e.x, e.z) || rim.every((q) => under(q.x, q.z)))) continue; // (its end lies in a greater way: nothing of it stands out beyond)
    // Continue the retaining face around the exposed end of the hillside landing.
    if (landing) {
      kit.material = 'stoneDark';
      const foot = rim.map(q => v3(q.x, Math.min(q.y - .25, ground(q.x, q.z) - .4), q.z));
      for (let i = 1; i < rim.length; i++) {
        const a = rim[i - 1], b = rim[i];
        if (us[i - 1] - us[i] < 1e-5) continue;
        kit.quad(a, b, foot[i], foot[i - 1], v3((a.x + b.x) / 2 - e.x, 0, (a.z + b.z) / 2 - e.z));
      }
    }
    if (strip) {
      const base = us.map(u => point(u));
      for (let i = 0; i + 1 < us.length; i++) {
        if (us[i] - us[i + 1] < 1e-5) continue;
        kit.material = Math.abs(us[i] + us[i + 1]) < 2 * strip ? p.middle! : p.way;
        if (i) kit.tri(base[i], rim[i], rim[i + 1], UP);
        if (i + 2 < us.length) kit.tri(base[i], rim[i + 1], base[i + 1], UP);
      }
      continue;
    }
    kit.material = !s && p.first ? p.first.way : p.way;
    for (let i = 0; i < n; i++) kit.tri(middle, rim[i], rim[i + 1], UP);
  }
  // (the upper half of Praça 8 de Maio stood over the land)
  const trams = detail < 2 ? tramsIn(way, year) : [], raised = trams.length ? partedLand(ground, year) : ground;
  // the squares the rails run over, as they are paved
  const squares = !trams.length ? [] : (others ?? []).filter((o) => o.kind === 'square').flatMap((o) => (halvesOf(o.id, ground, year) ?? [{ line: o.line, ground: o.id === 'largo-da-portagem' && o.from === 1954 ? squareLand(ground) : ground }]).map((q) => ({ line: q.line, top: drapedTop(bedOf(q.ground, liftOf(o, detail), detail ? 8 : 4), detail ? 8 : 4) })));
  const paved: Ground = (x, z) => {
    const { s, away } = path.nearest([x, z]), m = path.spot(s);
    const u = (x - m.x) * m.nx + (z - m.z) * m.nz;
    // inside a square its own paving is drawn, and neither the bed of the street that runs into it nor their junction
    const over = squares.filter((q) => inRing(x, z, q.line)).map((q) => q.top(x, z));
    let h = Math.max(over.length ? Math.max(...over) : bed(x, z), meets && (!over.length || meets.covers(x, z, -0.1)) ? meets.top(x, z) : -Infinity, raised(x, z));
    if (away <= kerb && s > 0 && s < path.length) {
      for (const piece of laid) h = Math.max(h, piece(s, u) ?? -Infinity);
    }
    return h;
  };
  for (const tram of trams) {
    tramRails(kit, tram, raised, paved, detail);
    tramWires(kit, tram, paved, { path, kerb, half: way.width / 2, built: way.built, on, fronts: FRONTS.has(way.id), clear: clearOf(others ?? [way], year), year }, detail);
  }
  if (year === 1960) mains1960(kit, way.id, paved, ground, detail);
  if (isRailway(way.id)) rails(kit, path, paved, detail);
  if (trams.length) for (const train of trainsIn(way, year)) tramRails(kit, train, ground, paved, detail);
  if (p.pattern && !detail) {
    // two sets of slanting lines through each strip of the street, in short lengths that lie on its paving as it has been laid
    const top = (s: number, u: number) => { for (const f of laid) { const y = f(s, u); if (y !== null) return y; } return null; };
    const lie = (s: number, u: number) => { const e = path.spot(s), x = e.x + e.nx * u, z = e.z + e.nz * u; return v3(x, (top(s, u) ?? Math.max(bed(x, z), meets?.top(x, z) ?? -Infinity) + (Math.abs(u) > kerb ? p.high ?? 0.13 : 0)) + 0.03, z); };
    const rhombs = ({ of, line, broad, long, beside }: Pattern, from: number, to: number, across: number) => {
      const wide = (to - from) / across, parts = Math.max(2, Math.ceil((to - from) / 0.7)), run = long * across, slant = Math.hypot(long, wide) / wide / 2, at = (s: number) => p.pattern!(path.spot(clamp(s, 0, path.length)).z)?.of === of, turn = (s: number, l: number) => { const a = path.spot(clamp(s, 0, path.length)), b = path.spot(clamp(s + l, 0, path.length)); return a.tx * b.tx + a.tz * b.tz; }, whole = (s: number, l: number) => at(s) && at(s + l) && turn(s, l) > 0.955; kit.material = of; // (no rhomb is broken off, nor laid round a bend: its lines would curl there)
      // (a band that goes over the whole street is laid whole or not at all: of one half under another way only a stump would be left)
      const cut = (n: number, k: number) => !beside && !!on && Array.from({ length: parts }, (_, i) => (i + 0.5) / parts).some((q) => { const m = path.spot(clamp((n + across * q) * long, 0, path.length)), u = k > 0 ? mix(from, to, q) : mix(to, from, q); return on(m.x + m.nx * u, m.z + m.nz * u); });
      for (let n = -across; n * long < path.length; n++) for (const k of [-1, 1]) if (whole(n * long, run) && !cut(n, k)) for (let i = 0, w = (n % 2 ? line : broad ?? line) * slant; i < parts; i++) {
        const a = n * long + run * i / parts, b = a + run / parts, u = k > 0 ? mix(from, to, i / parts) : mix(to, from, i / parts), v = k > 0 ? mix(from, to, (i + 1) / parts) : mix(to, from, (i + 1) / parts); if (a - w < 0.05 || b + w > path.length - 0.05) continue;
        const m = path.spot((a + b) / 2); if (on?.(m.x + m.nx * (u + v) / 2, m.z + m.nz * (u + v) / 2)) continue;
        if (beside && meets && top((a + b) / 2, (u + v) / 2) === null && !meets.walked(m.x + m.nx * (u + v) / 2, m.z + m.nz * (u + v) / 2)) continue;
        kit.quad(lie(a - w, u), lie(b - w, v), lie(b + w, v), lie(a + w, u), UP);
      }
    };
    const half = kerb - 0.05, edge = way.width / 2 - 0.02, seen = new Set<Pattern>(); for (let s = 0; s <= path.length; s += 2) { const q = p.pattern(path.spot(s).z); if (q) seen.add(q); }
    for (const q of seen) if (!q.beside) rhombs(q, -edge, edge, q.across); else { if (q.across) rhombs(q, -half, half, q.across); for (const k of [-1, 1]) rhombs(q, Math.min(k * (kerb + 0.2), k * edge), Math.max(k * (kerb + 0.2), k * edge), q.beside); }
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
    const line = (a: number, half: number) => {
      const l = paint(a, -half), r = paint(a, half), p = paint(a + 1, -half), q = paint(a + 1, half);
      if (l && r && p && q) kit.quad(l, p, q, r, UP);
    };
    const set = p.seam ? p.first?.to ?? 0 : Infinity;
    for (let s = 3; s + 4 < Math.min(path.length, set); s += 7) {
      const m = path.spot(s + 1.5);
      if (on?.(m.x, m.z) || shared.some(([a, b]) => s + 3 > a && s < b)) continue;
      for (let a = s; a < s + 3; a++) line(a, 0.06);
    }
    if (p.seam) kit.material = p.seam;
    for (let s = set; s + 1 < path.length; s++) {
      const m = path.spot(s + 0.5);
      if (!on?.(m.x, m.z) && !shared.some(([a, b]) => s + 1 > a && s < b)) line(s, 0.15);
    }
  }
  // on the stones as they are laid, which go with the land a length at a time
  const laidBed = (x: number, z: number) => {
    const { s } = path.nearest([x, z]), c = path.spot(s), u = (x - c.x) * c.nx + (z - c.z) * c.nz;
    for (const piece of laid) { const y = piece(s, u); if (y != null) return y; }
    return lie(s, x, z);
  };
  if (year === 100 && p.rims && detail < 2 && others) romanStreet(kit, way, path, laidBed, detail, others, (x, z) => !below?.(x, z));
  if (year === 650 && p.slabs && detail < 2 && way.kind !== 'bridge') lateStreet(kit, way, path, laidBed, detail, (x, z) => !below?.(x, z));
  if (year === 650 && others) besideLate(kit, way, path, (x, z) => Math.max(ground(x, z), on?.(x, z) ? -Infinity : path.nearest([x, z]).away < way.width / 2 ? laidBed(x, z) : -Infinity), detail);
}

// ── stairs ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────

/** A stair up the hill: level treads, each a riser over the last where the land has come up to it; long treads where the hill is gentle. */
function steps(kit: MeshKit, way: Street, ground: Ground, detail: Detail, year: number, others: readonly Street[] = []) {
  const { whole, path, from, to, w, up, L, runs } = stairProfile(way, ground, detail, others);
  // it ends at the edge of the street it comes to: no tread of it lies on the roadway. What is open in the corner between them is paved level with the land
  if (detail < 2) for (const [a, b] of [[Math.max(0, from - w * 1.5), from], [to, Math.min(whole.length, to + w * 1.5)]]) if (b - a > 0.1) ribbon(kit, whole, [{ u0: -w, u1: w, h: 0, m: year < 500 || detail ? 'paving' : 'cobbles' }], a, b, 1, (_, x, z) => ground(x, z) + up * 0.45, 0.4);
  if (detail === 2) { ribbon(kit, path, [{ u0: -w, u1: w, h: 0, m: 'paving' }], 0, L, 10, (_, x, z) => ground(x, z) + up, 1, 0, { fit: up * 0.6 }); return; }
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
      kit.material = way.id === 'escadas-das-figueirinhas' ? 'wallRough' : 'stoneDark'; for (const k2 of [-1, 1]) kit.quad(at(s, k2 * w, foot(s, k2 * w)), at(e, k2 * w, foot(e, k2 * w)), at(e, k2 * w, r.y), at(s, k2 * w, r.y), v3(m.nx * k2, 0, m.nz * k2));
    }
    const next = runs[i + 1], p = path.spot(Math.min(r.b, L - 0.03));
    kit.material = stone;
    if (next) { const [lo, hi, k] = next.y > r.y ? [r.y, next.y, -1] : [next.y, r.y, 1]; kit.quad(at(r.b, -w, lo), at(r.b, w, lo), at(r.b, w, hi), at(r.b, -w, hi), v3(p.tx * k, 0, p.tz * k)); }
  }
  for (const [s, r, k] of [[0, runs[0], -1], [L, runs.at(-1)!, 1]] as const) { const p = path.spot(s ? L - 0.03 : 0.03); kit.material = stone;
    const base = way.id === 'escadas-das-figueirinhas' ? Math.min(r.y - .8, ground(p.x,p.z) - .8) : r.y - .8;
    kit.quad(at(s, -w, base), at(s, w, base), at(s, w, r.y), at(s, -w, r.y), v3(p.tx * k, 0, p.tz * k));
  }
}

// ── squares ────────────────────────────────────────────────────────────────────────────────────────────────────────────────

function square(kit: MeshKit, way: Street, ground: Ground, detail: Detail, year: number) {
  const ring = pathOf(way.line, true).points.slice(0, -1);
  if (ring.length < 3) return;
  const republica = way.id === 'praca-da-republica-hoje';
  const c = (republica || (way.id.startsWith('largo-da-portagem-') && year < 1859) || (way.id === 'largo-da-se-velha' && year >= 1960) || way.id === 'rua-nicolau-chanterenne-square') && detail < 2 ? 2 : [4, 8, 20][detail], bed = bedOf(ground, liftOf(way, detail), c, undefined, ON_QUAY.has(way.id) ? behindWalls : way.id === 'largo-da-portagem' && way.from === 1954 ? (x, z) => beforeBank(x, z) && beforeWalls(x, z) : year >= 1934 && (way.id === 'largo-da-portagem-2025' || way.id === 'passeio-navarro-casas-1') ? beforeWalls : undefined), up = ([x, z]: P) => v3(x, bed(x, z), z);
  kit.material = pavingOf(way, year).way;
  drape(kit, ring, bed, c);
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
type Span = { way: Street; path: Path; W: number; L: number; from: number; to: number; half: (s: number) => number; deck: (s: number, u?: number) => number; bed: ReturnType<typeof bedUnder> };
/** A bridge's line and heights, from its way and the land; `others`: the ways round it. */
type ToSpan = (way: Street, ground: Ground, others?: readonly Street[]) => Span;
// A pier or tower can straddle the shoreline even with its centre on dry land.
// Sample both ends of its footprint in the same frame used to draw it.
const bedUnder = (path: Path, ground: Ground, half: (s: number) => number) => (s: number, halfLength = 0, halfWidth = half(s), offset = 0) => {
  const p = path.spot(s);
  let low = Infinity;
  for (const a of halfLength ? [-halfLength, 0, halfLength] : [0]) for (const k of [-1, -0.5, 0, 0.5, 1]) {
    const d = offset + halfWidth * k;
    low = Math.min(low, ground(p.x + p.tx * a + p.nx * d, p.z + p.tz * a + p.nz * d, 'foundation'));
  }
  return low;
};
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
const BANK_TRANSITION = 7;
/**
 * A level bridge. At either end it goes on over the land until the land has come up to it (`slopes`: how steeply it comes down to meet it, first and last end).
 * `beyond`: how far it goes on at its last end, where that is known; `before`: how far at least at its first (a tower stands there).
 */
function levelSpan(way: Street, ground: Ground, level: number, slopes: readonly [number, number], others: readonly Street[] = [], beyond?: number, half: (s: number, from: number, L: number) => number = () => way.width / 2, before = 1): Span {
  const roads = [...others, ...SOUTH], land = ([x, z]: readonly [number, number]) => ground(x, z) + 0.1, D = Math.max(level, land(way.line[0]), land(way.line.at(-1)!));
  const reach = (line: P[], slope: number, far?: number, least = 1): { line: P[]; y: number; slope: number } => {
    const p = pathOf(line), at = (s: number): P => { const q = p.spot(s); return [q.x, q.z]; };
    let s = far ?? least, k = slope;
    if (far === undefined) { while (s < Math.min(p.length, 90 + 1e3 * k) && land(at(s)) < D - k * s) s++; if (!k && s >= 90) { k = 0.08; for (s = least; s < p.length && land(at(s)) < D - k * s;) s++; } }
    s = Math.min(s, p.length);
    return { line: [...p.points.filter((_, i) => p.at[i] < s - 1), at(s)], y: Math.min(D, land(at(s))), slope: Math.max(k, (D - land(at(s))) / s) };
  };
  const [first, last] = [reach(onward([...way.line].reverse(), roads), slopes[0], undefined, before), reach(onward(way.line, roads), slopes[1], beyond)];
  const path = pathOf(eased([...first.line.reverse(), ...way.line.slice(1), ...last.line.slice(1)], 14)), L = path.length, from = path.nearest(way.line[0]).s, to = path.nearest(way.line.at(-1)!).s, wide = (s: number) => half(s, from, L);
  // At Portagem the uphill side of the street sometimes rises above
  // the level roadway. Ease just the city end up to that bank, finishing
  // before the tower so the datum of every arch stays unchanged.
  const approach = way.id === 'ponte-afonsina' ? from - 2 * EARLY_TOWER : way.id === 'ponte-romana' ? from : 0;
  const run = Math.min(BANK_TRANSITION, approach);
  const banked = way.id === 'ponte-afonsina';
  const rise = run > 2 && first.y === D
    ? bankRise(path, ground, D, run, wide(0) - (banked ? PORTAGEM_WALL : 0.45), banked) : null;
  const deck = (s: number, u = 0) => rise && s < run ? D + rise(u) * (1 - s / run)
    : Math.min(D, first.y + first.slope * s, last.y + last.slope * (L - s));
  // A chord across the break of slope cuts into the road by several cm.
  // Keep the same stations for the roadway, kerbs and masonry.
  if (way.from < 1513) {
    const breaks = [first.slope ? (D - first.y) / first.slope : 0, last.slope ? L - (D - last.y) / last.slope : L];
    if (rise) breaks.push(run);
    const cuts = path.cuts;
    path.cuts = (a, e, step) => {
      const ss = cuts(a, e, step);
      for (const s of breaks) if (s > a && s < e && ss.every(t => Math.abs(t - s) > 0.025)) ss.push(s);
      return ss.sort((x, y) => x - y);
    };
  }
  return { way, path, W: way.width, L, from, to, half: wide, deck, bed: bedUnder(path, ground, wide) };
}
function deckPaving(way: Street, width: number, year: number) {
  return pavingOf(way.id.startsWith('local/') ? { ...way, width } : { kind: 'bridge', width }, year);
}
/** The roadway on a bridge, with what it is paved with in its year. */
function roadOn(kit: MeshKit, b: Span, detail: Detail, year: number, wide: number, step: number, from = 0, to = b.L) {
  const strips = stripsOf(deckPaving(b.way, wide, year), wide, detail);
  const surface = (s: number, _x: number, _z: number, u: number) => b.deck(s, u) + 0.02;
  const seed = seedOf(b.way.id);
  // Only the sloping entrance twists across the road. Subdivide its paving
  // without adding joints to the parapets, arches or the rest of the deck.
  if (!from && b.way.id === 'ponte-afonsina' && [-wide / 2, wide / 2].some(u => b.deck(0, u) !== b.deck(0))) {
    const end = Math.min(to, BANK_TRANSITION, b.from - 2 * EARLY_TOWER);
    if (end > 0) {
      const bank = strips.flatMap(strip => strip.u0 < 0 && strip.u1 > 0
        ? [{ ...strip, u1: 0 }, { ...strip, u0: 0 }] : [strip]);
      ribbon(kit, b.path, bank, from, end, 0.25, surface, 0.2, seed);
      from = end;
    }
  }
  if (to > from) ribbon(kit, b.path, strips, from, to, step, surface, 0.2, seed);
}
/** A place beside the line: `d` to its right, at a height. */
const beside = (b: Span, s: number, y: number, d: number) => { const p = b.path.spot(s); return v3(p.x + p.nx * d, y, p.z + p.nz * d); };
/** The two faces of a length of a bridge, looking out, with the roadway's height at their two ends. */
function facesOf(kit: MeshKit, b: Span, a: number, e: number, half: (s: number) => number = b.half) {
  // u runs with the line on its right-hand side, against it on the left
  return [[a, e, 1], [e, a, -1]].map(([s, t, k]) => { const p = beside(b, s, 0, k * half(s)), q = beside(b, t, 0, k * half(t)), l = p.distanceTo(q), u = q.clone().sub(p).divideScalar(l); return { f: facade(kit, (p.x + q.x) / 2, (p.z + q.z) / 2, -u.z, u.x), y0: b.deck(s, k * half(s)), y1: b.deck(t, k * half(t)), h: l / 2 }; });
}
/** Plain walls under the roadway from `a` to `e`, down into the ground. */
function solid(kit: MeshKit, b: Span, a: number, e: number, material: string, half?: (s: number) => number) {
  if (e - a < 0.02) return;
  const ss = b.path.cuts(a, e, 9); kit.material = material;
  for (let i = 0; i + 1 < ss.length; i++) for (const { f, y0, y1, h } of facesOf(kit, b, ss[i], ss[i + 1], half)) { const foot = Math.min(b.bed(ss[i]), b.bed(ss[i + 1])) - 2; kit.quad(f.at(-h, foot, 0), f.at(h, foot, 0), f.at(h, y1, 0), f.at(-h, y0, 0), f.out); }
}
/** Stone parapets. Split the runs at the actual openings, including
 * at distant levels of detail. The facing stones are conjectural. */
function parapets(kit: MeshKit, b: Span, a: number, e: number, step: number, h: number, thick: number, detail: Detail, panels = false, sides: readonly number[] = [-1, 1]) {
  if (e <= a) return;
  const afonsine = b.way.id === 'ponte-afonsina' && !detail;
  const ss = b.path.cuts(a, e, panels && !detail ? 3.8 : step);
  for (let i = 0; i + 1 < ss.length; i++) {
    const [s, t] = [ss[i], ss[i + 1]], m = b.path.spot((s + t) / 2);
    for (const k of sides) {
      const o = v3(m.nx * k, 0, m.nz * k);
      const at = (q: number, y: number, d: number) => beside(b, q, b.deck(q, k * b.half(q)) + y, k * (b.half(q) + PARAPET_OVERHANG - d));
      // Coimbra Medieval, Ponte Real: splayed coping above coursed ashlar.
      const close = s < a + 7 || t > e - 7 || (s < b.from + 14 && t > b.from);
      const stone = afonsine ? 'wallDressed' : 'wallCrest';
      const cap = detail ? h : h - (afonsine ? 0.21 : 0.16);
      const lip = detail ? 0 : afonsine ? -0.13 : 0.04;
      kit.material = stone;
      kit.quad(at(s, -0.3, 0), at(t, -0.3, 0), at(t, cap, 0), at(s, cap, 0), o);
      const inward = o.clone().negate();
      kit.quad(at(s, 0, thick), at(t, 0, thick), at(t, cap, thick), at(s, cap, thick), inward);
      if (!detail) {
        // Short coping stones at the entrances. Farther along, use the
        // masonry shader for the body and keep longer slabs between the entrances.
        const early = b.way.from < 1513;
        const count = close ? Math.max(1, Math.round((t - s) / (early ? 1.16 : 1.5))) : 1;
        for (let j = 0; j < count; j++) {
          const edge = (f: number, y: number, d: number) => at(s, y, d).lerp(at(t, y, d), f / count);
          kit.material = (i + j) % 4 === 1 ? 'base' : 'wallQuoin';
          const joint = (j > 0 || early && i > 0 && t - s > 0.65) && close ? 0.018 * count / (t - s) : 0;
          const seed = chance(Math.round(s) + 17 * j, k);
          const chip = !joint && (t - s) / count > 0.66 && (close ? seed < 0.71 : seed < 0.062);
          kit.quad(edge(j, cap, 0), edge(j + 1, cap, 0), edge(j + 1, h, -lip), edge(j, h, -lip), o);
          const l = edge(j, h, thick + lip), r = edge(j + 1, h, thick + lip);
          if (chip) {
            wornEdge(kit, l, r, edge(j, h, -lip), edge(j + 1, h, -lip),
              edge(j, cap, thick), edge(j + 1, cap, thick), inward, seed);
          } else {
            kit.quad(edge(j, cap, thick), edge(j + 1, cap, thick), r, l, inward);
            kit.quad(edge(j + joint, h, -lip), edge(j + 1, h, -lip), r, edge(j + joint, h, thick + lip), UP);
          }
          if (joint && early) {
            // Continue the bed joint down the sloping inner face of the cap.
            const seam = (d: number, y: number, depth: number) => edge(d, y, depth + 0.004);
            kit.material = 'stoneDark';
            kit.quad(seam(j, cap, thick), seam(j + joint, cap, thick),
              seam(j + joint, h, thick + lip), seam(j, h, thick + lip), inward);
          }
          if (joint && seed < 0.59) {
            const stain = (x: number, drop: number) => edge(j + x * count / (t - s), cap - drop, thick + 0.009);
            runoff(kit, stain, inward, 0.09 + seed * 0.13, (0.33 + seed) * cap, k);
          }
          if (joint) {
            kit.material = 'foot';
            kit.quad(edge(j, h, -lip), edge(j + joint, h, -lip), edge(j + joint, h, thick + lip), edge(j, h, thick + lip), UP);
          }
        }
        // Raised divisions on the inner face, visible from the prison c. 1870 (Coimbra 159).
        if (panels && i && t - s > 0.22) {
          kit.material = 'foot';
          kit.quad(at(s, -0.22, -0.012), at(s + 0.11, -0.22, -0.012), at(s + 0.11, cap, -0.012), at(s, cap, -0.012), o);
          kit.material = 'stoneDark';
          kit.quad(at(s, 0, thick + 0.015), at(s + 0.11, 0, thick + 0.015), at(s + 0.11, cap, thick + 0.015), at(s, cap, thick + 0.015), o.clone().negate());
        }
      }
      kit.material = stone;
      if (detail) kit.quad(at(s, h, 0), at(t, h, 0), at(t, h, thick), at(s, h, thick), UP);
      for (const [q, c] of [[s, -1], [t, 1]]) if (q === a || q === e) {
        const end = v3(m.tx * c, 0, m.tz * c);
        kit.quad(at(q, -0.3, 0), at(q, -0.3, thick), at(q, cap, thick), at(q, cap, 0), end);
        if (!detail) kit.quad(at(q, cap, 0), at(q, cap, thick), at(q, h, thick + lip), at(q, h, -lip), end);
      }
    }
  }
}
/** A pier across the river, its two ends sharp, round or flat, from under the river's bed. */
function pier(kit: MeshKit, b: Span, s: number, thick: number, long: number, top: number, end: 'sharp' | 'round' | 'flat', detail: Detail, lean = 0, offset = 0) {
  const p = b.path.spot(s), h = thick / 2, w = long / 2, n = end === 'round' ? [6, 4, 2][detail] : 1;
  const half: Plan = end === 'flat' ? [[h, w], [-h, w]] : end === 'sharp' ? [[h, w - h * 1.3], [0, w], [-h, w - h * 1.3]] : Array.from({ length: n + 1 }, (_, i): [number, number] => { const a = Math.PI * i / n; return [Math.cos(a) * h, w - h + Math.sin(a) * h]; });
  const ring = (y: number, k: number) => [...half.map(([a, d]) => [a, d - k]), ...half.map(([a, d]) => [-a, -d + k])].map(([a, d]) => v3(p.x + p.tx * a + p.nx * (d + offset), y, p.z + p.tz * a + p.nz * (d + offset))), foot = Math.min(top, b.bed(s, h, w - lean, offset)) - 3;
  kit.loft(ring(foot, lean), ring(top, 0), [false, true]);
}

/** An arch: where its middle is on the line, half its width, its crown's height over the sea. */
// Use a circular segment through the impost points, including for
// the four flattened openings on the Santa Clara side of the bridge.
function archSection(half: number, top: number, radius: number, foot: number, n: number): Plan {
  const angle = Math.asin(half / radius);
  const curve = Array.from({ length: n + 1 }, (_, i): [number, number] => {
    const a = angle * (2 * i / n - 1);
    return [radius * Math.sin(a), top - radius * (1 - Math.cos(a))];
  });
  return [[-half, foot], ...curve, [half, foot]];
}
/** `n` alike between `a` and `e`, on piers so thick, their crowns so far under the roadway. */
const alike = (b: Span, a: number, e: number, n: number, thick: number, under: number): Arch[] => Array.from({ length: n }, (_, i) => { const s = a + (e - a) * (i + 0.5) / n; return { s, half: ((e - a) / n - thick) / 2, top: b.deck(s) - under }; });
/** Round arches of stone, plain walls beside them; `nose`: the piers' sharp ends: how thick at most, how high over the sea (none: to the arches' haunches). */
function arched(kit: MeshKit, b: Span, arches: readonly Arch[], { face, trim, nose }: { face: string; trim: string; nose: { thick: number; top?: number } }, detail: Detail, year: number, start = 0) {
  const fine = [12, 8, 4][detail], gap = (i: number) => i < 0 || i + 1 >= arches.length ? 5 : arches[i + 1].s - arches[i + 1].half - arches[i].s - arches[i].half;
  let done = start;
  for (const [i, { s, half, top, radius = half }] of arches.entries()) {
    const q = Math.min(half + Math.min(2.5, gap(i - 1) / 2, gap(i) / 2), s, b.L - s), bed = Math.min(b.bed(s), b.bed(s - half * 0.8), b.bed(s + half * 0.8)), foot = Math.min(bed, b.bed(s - q), b.bed(s + q)) - 3;
    // an arch the ground has risen to its crown is not cut open; its springing is the bridge's own: sand and water rise round it, they do not lift it
    // The change of bond is interpretive. The extent of the work
    // between the third and seventh arches is unknown (Alarcão fig. 18).
    const rebuilt = b.way.id === 'ponte-afonsina' && year === 1500 && i >= 3 && i < 6;
    const relief = b.way.id === 'ponte-manuelina' && half === 1.75;
    const facing = rebuilt || relief ? 'wallDressed' : face;
    if (top - bed >= 0.7) {
      // Finer curves where one can look up into the first vaults or
      // compare the rebuilt openings with the older span beside them.
      const close = !detail && b.way.from < 1513 && (i < 2 || rebuilt && i === 3);
      const hole = archSection(half, top, radius, foot, half < 3.2 ? (close ? 12 : Math.min(fine, 8)) : close ? 16 : fine);
      solid(kit, b, done, s - q, face); done = s + q;
      const faces = facesOf(kit, b, s - q, s + q);
      {
        // Connect the actual opposite outlines, even on a bend where
        // extruding two half-vaults leaves daylight along the crown.
        const [front, back] = faces.map(v => v.f);
        const point = ([x, y]: P, t: number) => front.at(x, y, detail < 2 ? 0.05 : 0).lerp(back.at(-x, y, detail < 2 ? 0.05 : 0), t);
        for (let j = 1; j < hole.length; j++) {
          const a = hole[j - 1], c = hole[j], jamb = j === 1 || j === hole.length - 1;
          const normal = front.at(c[1] - a[1], a[0] - c[0], 0).sub(front.at(0, 0, 0));
          // Carry the radial divisions of the ring through the barrel.
          // Block lengths and staggered joints are conjectural.
          const seams = detail || jamb || b.way.from >= 1400 ? [0, 1] : j % 2 ? [0, 0.2, 0.6, 1] : [0, 0.4, 0.8, 1];
          for (let t = 1; t < seams.length; t++) {
            const l = seams[t - 1], r = seams[t];
            kit.material = jamb ? 'wallFoot' : detail ? trim : [trim, 'stoneOld', 'base', 'stone'][(j + 3 * t + i) % 4];
            kit.quad(point(a, l), point(c, l), point(c, r), point(a, r), normal);
          }
        }
      }
      for (const { f, y0, y1, h } of faces) {
        kit.material = facing; pierced(f, -h, h, y0, y1, hole);
        if (!detail && half > 3.2) {
          // Leave the raised ring and the renewed facing clear.
          const seed = chance(i + 1, f.out.z), x = -half - 0.93;
          const y = mix(y0, y1, (x + h) / (2 * h)) - 0.29;
          if (x > -h + 0.27) runoff(kit, (u, drop) => f.at(x + u, y - drop, 0.012),
            f.out, 0.22 + 0.19 * seed, 0.84 + 1.65 * seed, seed * 2 - 1);
        }
        // Alarcão p. 99 suggests an 88 cm vault over the main river.
        const ring = b.way.id === 'ponte-manuelina' && half >= 4 ? 0.88 : 0.5;
        if (detail < 2) voussoirs(f, hole, ring, 0.05, detail ? [trim] : [trim, trim, trim === 'stone' ? 'base' : 'stone', trim]);
        // A stepped area of renewed facing, clear of the arch ring.
        // Repairs are attested, but individual patches cannot be located.
        if (!detail && b.way.id === 'ponte-manuelina' &&
          ((year >= 1660 && i === 4) || (year >= 1777 && i === 10) || (year === 1873 && i === 1))) {
          const y = Math.min(y0, y1) - 1.65;
          const x = half + ring + 0.1;
          if (h > x + 0.65 && y > foot + 0.5) {
            kit.material = 'wallDressed';
            f.panel(x, h - 0.05, y, y + 0.57, 0.026);
            f.panel(x - 0.36, h - 0.33, y + 0.57, y + 0.88, 0.026);
            f.panel(x + 0.28, h - 0.09, y - 0.34, y, 0.026);
          }
        }
        // The extra pair of impost courses at the stilted arch (fig. 18).
        if (detail < 2 && arches[i].stilt) for (const sign of [-1, 1]) {
          const y = hole[1][1], x = sign * (half + 0.63);
          kit.material = 'stone';
          f.block(x - 0.68, x + 0.68, y - 0.26, y, 0, 0.16);
          kit.material = 'base';
          f.block(x - 0.61, x + 0.61, y - 0.38, y - 0.26, 0, 0.10);
        }
        // Radial mortar lines follow the actual ring width, even on a segmental vault.
        // The small causeway openings keep the wedge joints in colour.
        if (!detail && (half > 3.1 || relief || b.way.id !== 'ponte-manuelina')) {
          kit.material = 'foot';
          for (const [x, y] of hole.slice(2, -2)) {
            const nx = x / radius, ny = (y - top + radius) / radius;
            const joint = (w: number, t: number) => f.at(x + w * nx - t * ny, y + w * ny + t * nx, 0.056);
            kit.quad(joint(0, -0.015), joint(0, 0.015), joint(ring, 0.015), joint(ring, -0.015), f.out);
          }
        }
      }
    }
    if (i + 1 === arches.length || top - bed < 0.7 && arches[i + 1].top - b.bed(arches[i + 1].s) < 0.7) continue;
    const g = gap(i), m = s + half + g / 2, p = b.path.spot(m), w = Math.min(g, nose.thick) / 2, long = w * 1.5;
    const y = nose.top ?? Math.min(b.deck(m) - 1.3, top - half * 0.55);
    const low = b.bed(m, w, b.half(m) + long) - 3;
    if (y < low + 3.2) continue;
    kit.material = trim;
    for (const k of [-1, 1]) {
      const at = (u: number, h: number, d: number) => v3(p.x + p.tx * u + p.nx * k * (b.half(m) + d), h, p.z + p.tz * u + p.nz * k * (b.half(m) + d)), out = v3(p.nx * k, 0, p.nz * k);
      // Use the shared bond on the two inclined faces of each cutwater.
      for (const c of [-1, 1]) {
        const a = at(c * w, y, 0), point = at(0, y, long), ridge = at(0, y + long * 0.55, 0);
        const normal = out.clone().add(v3(p.tx * c, 0, p.tz * c));
        const roof = normal.clone().add(UP);
        kit.material = rebuilt ? 'wallDressed' : 'wallFoot';
        kit.quad(at(c * w, low, 0), at(0, low, long), point, a, normal);
        if (!detail && b.way.from < 1513 && half < 3.2) {
          // The two sloping caps of a small cutwater meet at a common
          // ridge. Keep the bed joint continuous around the nose.
          const left = a.clone().lerp(ridge, 0.48), right = point.clone().lerp(ridge, 0.48);
          kit.material = 'stoneOld';
          kit.quad(a, point, right, left, roof);
          kit.material = 'foot';
          const l = a.clone().lerp(ridge, 0.51), r = point.clone().lerp(ridge, 0.51);
          kit.quad(left, right, r, l, roof);
          kit.material = 'base';
          kit.tri(l, r, ridge, roof);
        } else kit.tri(a, point, ridge, roof);
      }
    }
  }
  solid(kit, b, done, b.L, face);
}

const romanKerb = (b: Span, s: number) => 0.15 * clamp(Math.min(s, b.L - s) / 1.2, 0, 1);

/** Transverse courses with staggered joints. The paving at Vila Formosa
 * (vila1.jpg) is a regional analogy only. Use continuous kerbs, so their
 * side faces need not be tessellated at every slab joint. */
function coursedDeck(kit: MeshKit, b: Span, clear: number, a: number, e: number, year: number) {
  const medieval = b.way.id === 'ponte-afonsina', kerbs = year < 500;
  const beyond = medieval && e < b.L ? pavingOf({ kind: 'bridge', width: clear }, year) : null;
  const rim = clear / 2, inner = rim - (kerbs ? 0.32 : 0);
  const cols = medieval ? 16 : 8, pitch = 2 * inner / cols;
  const ss = b.path.cuts(a, e, medieval ? 0.6 : 1.21);
  // A shallow flush joint at the gate keeps the wheel track level.
  const recess = medieval ? -0.0015 : -0.008;
  if (kerbs) {
    for (const q of [a + 1.2, e - 1.2]) if (ss.every(s => Math.abs(s - q) > 0.025)) ss.push(q);
    ss.sort((x, y) => x - y);
  }
  const seed = seedOf(b.way.id);
  const at = (s: number, u: number, h = 0) => beside(b, s, b.deck(s) + 0.02 + h, u);
  // Lay whole flags on a continuous recessed bed. Only the narrow
  // joints expose the bed. The surface remains closed even at a T joint
  // after positions have been rounded to float32 on opposite courses.
  for (let i = 1; i < ss.length; i++) {
    const s = ss[i - 1], t = ss[i];
    const joint = Math.min(0.018 + 0.012 * chance(seed, i), (t - s) * 0.08);
    kit.material = chance(seed + i, 1) < 0.35 ? 'rubbleDark' : 'lichen';
    kit.quad(at(s, -inner, recess), at(t, -inner, recess),
      at(t, inner, recess), at(s, inner, recess), UP);
    // Interpolate on the edge rather than moving the station: the
    // normal at a turn is the mitre, different from either straight.
    const inset = (u: number) => at(s, u).lerp(at(t, u), joint / (t - s));
    let left = -inner;
    for (let j = 2 - i % 2, stone = 0; left < inner; j += 2, stone++) {
      const centre = j >= cols ? inner : (j - cols / 2) * pitch;
      const seam = j >= cols ? 0 : joint * (0.32 + chance(i, j) * 0.33);
      const right = centre - seam;
      const tone = chance(seed + i * 7.3, stone + 1.3);
      kit.material = tone < 0.28 ? 'slabWorn' : tone < 0.54 ? 'slabPale' : 'paving';
      // Let the last few courses give way to the surface of the long
      // approach stone by stone. The extent of this paving is conjectural.
      if (beyond && e - t < 2.4 * chance(seed + stone, 31)) {
        kit.material = beyond.middle && Math.abs(left + right) < clear * beyond.worn! ? beyond.middle : beyond.way;
      }
      kit.quad(inset(left), at(t, left), at(t, right), inset(right), UP);
      left = centre + seam;
    }
  }
  // Align the joints at the two landings with the actual paving courses.
  const ends = kerbs ? ss.filter((s, i) => s <= b.from + 8 || s >= e - 11 ||
    i % 5 === 0 || b.path.at.some(q => Math.abs(s - q) < 0.001) ||
    Math.abs(b.deck(s + 0.1) + b.deck(s - 0.1) - 2 * b.deck(s)) > 0.001) : b.path.cuts(a, e, 6);
  for (let i = 1; i < ends.length; i++) {
    const s = ends[i - 1], t = ends[i], p = b.path.spot((s + t) / 2);
    for (const k of [-1, 1]) {
      const x = k * inner, z = k * rim, out = v3(k * p.nx, 0, k * p.nz);
      kit.material = 'stoneOld';
      if (kerbs) {
        const left = romanKerb(b, s), right = romanKerb(b, t);
        const inward = out.clone().negate();
        kit.material = chance(seed + i, k) < 0.35 ? 'base' : 'stoneOld';
        kit.quad(at(s, x), at(s, x, left), at(t, x, right), at(t, x), inward);
        kit.quad(at(s, x, left), at(s, z, left), at(t, z, right), at(t, x, right), UP);
        if (left === 0.15 && right === left && t - s < 1.3 && t - s > 0.1) {
          kit.material = 'stoneDark';
          const u = x - k * 0.004;
          kit.quad(at(s, u), at(s, u, left), at(s + 0.022, u, left), at(s + 0.022, u), inward);
          kit.quad(at(s, u, 0.154), at(s, z, 0.154), at(s + 0.022, z, 0.154), at(s + 0.022, u, 0.154), UP);
        }
        kit.material = 'stoneOld';
      }
      kit.quad(at(s, z, -0.22), at(t, z, -0.22), at(t, z, 0), at(s, z, 0), out);
    }
  }
}

// Hypothetical crossing. No secure identification of Roman piers (Garcia 2020, p. 2). The level, masonry and arch spacing are inferred.
const romanSpan: ToSpan = (way, ground, others) => levelSpan(way, ground, 12.8, [0, 0.06], others);
function roman(kit: MeshKit, b: Span, detail: Detail, year: number) {
  arched(kit, b, earlyArches(b.from, b.L, b.deck, year), { face: 'wallFoot', trim: 'stone', nose: { thick: 4.8 } }, detail, year);
  parapets(kit, b, 0, b.L, 8, 0.95, 0.45, detail);
  const clear = b.W - 2 * (0.45 - PARAPET_OVERHANG);
  if (!detail && year <= 650 && b.way.id === 'ponte-romana') coursedDeck(kit, b, clear, 0, b.L, year);
  else roadOn(kit, b, detail, year, clear, detail ? 6 : 1.4);
}
// Work in 1131–32 may have retained earlier piers (Alarcão 2012, pp. 18, 40–47).
// (its tower stands on the land before the first arch: `before`)
// Alarcão (2022), fig. 7, left-hand plan. The 10 m bar is 72 pixels
// on our copy. About 43 px between the walls, 55 px across both.
// The 6 m in the street record is the clear road, including at the fork.
const afonsineSpan: ToSpan = (way, ground, others) => {
  const width = way.width + (way.id === 'ponte-afonsina' ? 2 * (PORTAGEM_WALL - PARAPET_OVERHANG) : 0);
  return levelSpan({ ...way, width }, ground, 14.7, [0, 0.06], others, undefined, undefined, 10);
};
function afonsine(kit: MeshKit, b: Span, detail: Detail, year: number) {
  const tower = b.from > 9, town = b.from - 2 * EARLY_TOWER, river = tower ? b.from : 0;
  // Do not run parapets or a solid spandrel through the side gate.
  if (tower) solid(kit, b, 0, town, 'wallRough');
  arched(kit, b, earlyArches(b.from, b.L, b.deck, year), { face: 'wallRough', trim: 'stoneOld', nose: { thick: 5 } }, detail, year, river);
  const wall = PORTAGEM_WALL, fork = portagemFork(b, year);
  const run = (a: number, e: number, sides?: readonly number[]) =>
    parapets(kit, b, a, e, 8, 1.48, wall, detail, false, sides);
  if (tower) {
    run(0, town);
    // Close the projecting cheeks where the deck is wider than the tower.
    for (const [s, sign] of [[town, 1], [river, -1]]) {
      const p = b.path.spot(s), normal = v3(p.tx * sign, 0, p.tz * sign);
      const y = b.deck(s), low = b.bed(s) - 3;
      kit.material = 'stoneOld';
      if (b.half(s) > EARLY_TOWER) for (const k of [-1, 1]) {
        const at = (u: number, h: number) => beside(b, s, h, k * u);
        kit.quad(at(EARLY_TOWER, low), at(b.half(s), low), at(b.half(s), y), at(EARLY_TOWER, y), normal);
      }
    }
  }
  if (fork) {
    run(river, b.L, [-1]);
    run(river, fork.start, [1]);
    run(fork.end, b.L, [1]);
  } else run(river, b.L);
  const clear = b.W - 2 * (wall - PARAPET_OVERHANG);
  if ((year === 1395 || year === 1500) && !detail) {
    // The stone surface in Coimbra Medieval is a conjecture for the late crossing.
    const end = Math.min(b.from + 32, b.L);
    coursedDeck(kit, b, clear, Math.max(0, town), end, year);
    if (town > 0) roadOn(kit, b, detail, year, clear, 6, 0, town);
    if (end < b.L) roadOn(kit, b, detail, year, clear, 6, end, b.L);
  } else roadOn(kit, b, detail, year, clear, 6);
  if (tower) firstToll(kit, b, detail, year);
}
/** Dressed jambs and springing courses. The joints and stone sizes are inferred. */
function gateStones(f: Facade, u: number, deck: number, half: number, height: number, hole: Plan, detail: Detail) {
  if (detail === 2) return;
  const { kit } = f, spring = deck + height - half, n = detail ? 1 : Math.round((spring - deck) / 0.43);
  voussoirs(f, hole, 0.45, 0.08, ['stone', 'base', 'stone', 'stoneOld']);
  for (const k of [-1, 1]) {
    const x = u + k * (half + 0.22);
    for (let i = 0; i < n; i++) {
      const y = deck + i * (spring - deck) / n;
      kit.material = i % 2 ? 'base' : 'stone';
      f.block(x - 0.22, x + 0.22, y, y + (spring - deck) / n - 0.012, 0, 0.075);
    }
    kit.material = 'stone';
    f.block(x - 0.29, x + 0.29, spring - 0.14, spring + 0.04, 0, 0.14);
    f.block(x - 0.26, x + 0.26, deck, deck + 0.25, 0, 0.13);
    if (!detail) {
      // Thin deposits on one jamb. Break at the first recessed joint.
      if (k === 1) runoff(kit, (q, drop) => f.at(x + 0.084 + q, spring - 0.14 - drop, 0.08),
        f.out, 0.073, 0.26, k);
      runoff(kit, (q, drop) => f.at(x + k * 0.31 + q, spring - 0.14 - drop, 0.009),
        f.out, 0.116, k === 1 ? 0.59 : 0.95, -k);
      kit.material = 'stone';
    }
  }
}

// Alarcão 2022, fig. 7. The horizontal band sits about 45 pixels
// above the deck, the sills about 67 (72 px = 10 m). Reveal depths,
// stone joints and the unseen faces are inferred.
function upperTollWall(f: Facade, half: number, band: number, top: number, detail: Detail) {
  const { kit } = f, sill = band + 3.06, head = sill + 1.48;
  kit.material = 'rough';
  if (detail === 2) { f.panel(-half, half, band, top, 0); return; }
  f.panel(-half, half, band, sill, 0);
  f.panel(-half, half, head, top, 0);
  // Rounded paired lights and the ledge below the battlements in
  // Alarcão 2012, fig. 40. Only the town front is visible there.
  kit.material = 'stoneOld';
  f.block(-half, half, band - 0.06, band + 0.06, 0, 0.085);
  f.block(-half, half, top - 0.84, top - 0.72, 0, 0.09);
  f.block(-0.67, 0.67, sill - 0.11, sill, -0.42, 0.09);
  for (const sign of [-1, 1]) {
    const u = sign * 0.31;
    const light = archHole('round', 0.19, head - sill, sill, sill, detail ? 4 : 6, u);
    kit.material = 'rough';
    pierced(f, Math.min(0, sign * half), Math.max(0, sign * half), head, head, light);
    kit.material = 'stoneDark';
    reveal(f, light, 0, -0.42);
    kit.material = 'dark';
    kit.fan(light.map(([x, h]) => f.at(x, h, -0.42)), f.out);
    if (!detail) {
      voussoirs(f, light, 0.10, 0.035, ['stoneOld', 'base', 'stone']);
      for (let i = 0; i < 4; i++) {
        const x = sign * 0.55, y = sill + i * (head - sill - 0.19) / 4;
        kit.material = i % 2 ? 'stoneOld' : 'base';
        f.panel(x - 0.05, x + 0.05, y, y + 0.31, 0.035);
      }
    }
  }
  kit.material = 'stoneOld';
  f.block(-0.12, 0.12, sill, head - 0.19, 0, 0.035);
}

// Anjinho, III, pp. 1304–06, considers a west door. B04 (00:42)
// shows it shut, below the roadway. Keep its threshold on the bank,
// with the closed leaves still outside the hidden edge of the deck.
function westTollGate(f: Facade, half: number, foot: number, sill: number, band: number, detail: Detail) {
  const { kit, at } = f, radius = 1.14, spring = sill + 1.85, recess = 0.42;
  const n = [12, 8, 4][detail];
  const gate = archHole('round', radius, 1.85 + radius, sill, sill, n);
  kit.material = 'rough';
  f.panel(-half, half, foot, sill, 0);
  pierced(f, -half, half, band, band, gate);
  kit.material = 'stoneDark';
  reveal(f, gate, 0, -recess);
  kit.material = 'stone';
  f.block(-1.48, 1.48, sill - 0.2, sill, -recess, 0.23);
  kit.material = 'timberDark';
  kit.fan(gate.map(([x, h]) => at(x, h, -recess)), f.out);
  if (detail === 2) return;
  voussoirs(f, gate, 0.32, 0.065, ['stoneOld', 'base', 'stone']);
  for (const d of [-1, 1]) {
    const x = d * (radius + 0.16);
    for (let j = 0; j < 5; j++) {
      const y = sill + 0.37 * j;
      kit.material = j % 2 ? 'stoneOld' : 'base';
      f.block(x - 0.16, x + 0.16, y, y + 0.36, 0, 0.065);
    }
  }
  if (detail) return;
  // Cut the planks to the polygonal intrados. A circular top sampled
  // only at the plank edges would leave dark wedges above the doors.
  const crown = gate.slice(1, -1), skin = -recess + 0.018;
  for (let i = 0; i < 12; i++) {
    const a = radius * (i / 6 - 1), e = a + radius / 6;
    const left = a + (i === 6 ? 0.018 : 0.006), right = e - (i === 5 ? 0.018 : 0.006);
    kit.material = i % 4 === 1 ? 'timberWorn' : 'doorRed';
    for (let j = 1; j < crown.length; j++) {
      const [x, y] = crown[j - 1], [u, v] = crown[j];
      const l = Math.max(left, x), r = Math.min(right, u);
      if (r - l < 0.001) continue;
      const head = (p: number) => mix(y, v, (p - x) / (u - x));
      kit.quad(at(l, sill, skin), at(r, sill, skin), at(r, head(r), skin), at(l, head(l), skin), f.out);
    }
  }
  for (const y of [sill + 0.42, spring - 0.21]) for (const d of [-1, 1]) {
    const x = d * 0.67;
    kit.material = 'iron';
    f.block(x - 0.46, x + 0.46, y, y + 0.09, skin, skin + 0.035);
    kit.material = 'dark';
    for (const dx of [-0.36, 0, 0.36])
      f.panel(x + dx - 0.023, x + dx + 0.023, y + 0.022, y + 0.068, skin + 0.041);
  }
}

// The excavators describe a round arch fragment and a possible barrel
// vault. The coursing, joint spacing and depth here are conjectural.
function vaultedPassage(f: Facade, hole: Plan, deck: number, deep: number, detail: Detail) {
  const { kit, at } = f;
  kit.material = 'stoneOld';
  if (detail) return reveal(f, hole, 0, -deep);
  const spring = hole[1][1];
  const side = (x: number): Plan => Array.from({ length: 5 }, (_, i) => [x, deck + (spring - deck) * i / 5]);
  const line = [hole[0], ...side(hole[1][0]), ...hole.slice(1, -1), ...side(hole.at(-2)![0]).reverse(), hole.at(-1)!];
  for (let j = 1; j < line.length; j++) {
    const [a, b] = [line[j - 1], line[j]];
    const facing = at(b[1] - a[1], a[0] - b[0], 0).sub(at(0, 0, 0));
    const course = (d0: number, d1: number, tone: string) => {
      kit.material = tone;
      kit.quad(at(...a, -d0), at(...b, -d0), at(...b, -d1), at(...a, -d1), facing);
    };
    let start = 0;
    for (let i = 0; i < (j % 2 ? 5 : 6); i++) {
      const end = deep * Math.min(1, (i + (j % 2 ? 1 : 0.5)) / 5);
      course(start, end - 0.016, ['stoneOld', 'stone', 'stoneOld', 'base'][(j + i * 3) % 4]);
      course(end - 0.016, end, 'stoneDark');
      start = end;
    }
  }
}

// Fig. 34, section A–B. Height 2.03 above the excavation datum,
// springing at 0.46 + 0.91. Fig. 37 suggests an earlier barrel vault.
// The lower segment could date anywhere between 1250 and 1513 (p. 66).
function chamberVault(f: Facade, room: number, spring: number, rise: number, detail: Detail) {
  const { kit, at } = f, count = [12, 8, 4][detail];
  const radius = (room * room + rise * rise) / (2 * rise);
  const angle = 2 * Math.atan(rise / room);
  const arc: Plan = Array.from({ length: count + 1 }, (_, i) => {
    const a = angle * (2 * i / count - 1);
    return [radius * Math.sin(a), spring + rise - radius * (1 - Math.cos(a))];
  });
  // From the bridge-side return to the opposite one. Close both
  // lunettes on precisely the same vertices as the intrados.
  for (let i = 1; i <= count; i++) {
    const [x, y] = arc[i - 1], [u, v] = arc[i];
    kit.material = 'stoneOld';
    for (const d of [0, 2 * room]) {
      kit.quad(at(x, spring, d), at(u, spring, d), at(u, v, d), at(x, y, d),
        at(0, 0, d ? -1 : 1).sub(at(0, 0, 0)));
    }
    const normal = at(v - y, x - u, 0).sub(at(0, 0, 0));
    const courses = detail ? 1 : 5;
    for (let j = 0; j < courses; j++) {
      const a = 2 * room * j / courses, b = 2 * room * (j + 1) / courses;
      kit.material = detail ? 'stoneOld' : ['stoneOld', 'stone', 'base', 'stoneOld'][(i + 3 * j) % 4];
      kit.quad(at(x, y, a), at(u, v, a), at(u, v, b), at(x, y, b), normal);
    }
  }
}

// The 0.30 m corner stones are visible only on the river side (fig. 34).
// Their probable use as upper door pivots is discussed on p. 62.
function pivotStones(f: Facade, room: number, deck: number) {
  const { kit, at } = f;
  for (const k of [-1, 1]) {
    const base = deck + 3.10, height = k < 0 ? 0.26 : 0.22;
    const ring = (y: number) => [at(k * room, y, 0), ...Array.from({ length: 7 }, (_, i) => {
      const a = i * Math.PI / 12;
      return at(k * (room - 0.30 * Math.cos(a)), y, 0.30 * Math.sin(a));
    })];
    kit.material = 'stone';
    kit.loft(ring(base), ring(base + height), [true, true]);
  }
}

function firstToll(kit: MeshKit, b: Span, detail: Detail, year: number) {
  const half = EARLY_TOWER, deep = EARLY_TOWER, s = b.from - deep, p = b.path.spot(s), deck = Math.min(b.deck(s - deep), b.deck(s + deep));
  const foot = b.bed(s, deep, half) - 2, band = deck + 6.24, top = deck + 12.45;
  // Alarcão 2012, figs. 34–37. Only the internal width was measured.
  // The door, square plan and absolute levels are the author's estimates.
  const room = 3.15 / 2, door = 1.32, height = 1.98 + door;
  const late = year === 1500;
  const crown = late ? 16.72 - 14.61 + 2.03 : 6.30 - 0.88;
  const rise = late ? 2.03 - 0.46 - 0.91 : room;
  const springing = deck + crown - rise;
  const hole = archHole('round', door, height, deck, foot, [12, 8, 4][detail]);
  for (const k of [1, -1]) {
    const f = facade(kit, p.x + p.tx * k * deep, p.z + p.tz * k * deep, p.tx * k, p.tz * k);
    kit.material = 'rough'; pierced(f, -half, half, band, band, hole);
    vaultedPassage(f, hole, deck, deep - room, detail);
    gateStones(f, 0, deck, door, height, hole, detail);
    if (detail < 2) {
      // Continue the impost to both corners as on the town side in fig. 40.
      kit.material = 'stoneOld';
      const y = deck + height - door;
      for (const k of [-1, 1]) {
        const a = k * (door + 0.51), b = k * half;
        f.block(Math.min(a, b), Math.max(a, b), y - 0.11, y + 0.015, 0, 0.10);
      }
    }
    upperTollWall(f, half, band, top, detail);

    const inFace = facade(kit, p.x + p.tx * k * room, p.z + p.tz * k * room, -p.tx * k, -p.tz * k);
    const inSide = facade(kit, p.x + p.nx * k * room, p.z + p.nz * k * room, -p.nx * k, -p.nz * k);
    kit.material = 'stoneOld'; pierced(inFace, -room, room, springing, springing, hole);
    inSide.panel(-room, room, foot, springing, 0);
    if (k > 0) {
      chamberVault(inFace, room, springing, rise, detail);
      if (!detail) pivotStones(inFace, room, deck);
    }
    if (!detail) {
      voussoirs(inFace, hole, 0.13, 0.035, ['stone', 'base', 'stoneOld']);
      for (let i = 0; i < 9; i++) {
        const y0 = deck + i * (springing - deck) / 9, y1 = deck + (i + 1) * (springing - deck) / 9;
        for (let j = 0; j < 5; j++) {
          const a = -room + (j - (i % 2) / 2) * room / 2;
          if (a >= room) break;
          kit.material = ['stoneOld', 'base', 'stoneOld', 'stone'][(i + 3 * j) % 4];
          inSide.panel(Math.max(a, -room) + 0.008, Math.min(a + room / 2, room) - 0.008, y0, y1 - 0.018, 0.013);
        }
      }
    }
    const side = facade(kit, p.x + p.nx * k * half, p.z + p.nz * k * half, p.nx * k, p.nz * k);
    if (k > 0 && year === 1500) {
      westTollGate(side, deep, foot, westSill(b), band, detail);
    } else {
      kit.material = 'rough';
      side.panel(-deep, deep, foot, band, 0);
    }
    upperTollWall(side, deep, band, top, detail);
    // Alternating returns of the corner stones. Course heights inferred.
    if (!detail) for (const wall of [side, f]) for (const sign of [-1, 1]) {
      for (let j = 0; j < 26; j++) {
        const y = top - (j + 1) * 0.56, x = sign * half;
        const end = x - sign * ((j + (wall === side ? 1 : 0)) % 2 ? 0.68 : 1.03);
        kit.material = ['stoneOld', 'base', 'stoneOld', 'rough'][(j + 2 * k + 2) % 4];
        wall.panel(Math.min(x, end), Math.max(x, end), y, y + 0.54, 0.012);
      }
    }
  }
  const plan = ([[half, deep], [-half, deep], [-half, -deep], [half, -deep]] as const).map(([d, u]): [number, number] => [p.x + p.nx * d + p.tx * u, p.z + p.nz * d + p.tz * u]);
  // Fig. 40 shows an open walk set below a continuous parapet.
  const walk = top - 0.72, inset = 0.50;
  const [q0, q1, q2, q3] = plan.map(([x, z]) => v3(x, walk, z));
  kit.material = 'stoneOld';
  kit.quad(q0, q1, q2, q3, v3(0, 1, 0));
  edges(plan, (a, c, w) => {
    const at = (point: [number, number], y: number, d: number) =>
      v3(mix(point[0], p.x, d / half), y, mix(point[1], p.z, d / half));
    kit.quad(at(a, top, 0), at(c, top, 0), at(c, top, inset), at(a, top, inset), v3(0, 1, 0));
    kit.quad(at(a, top, inset), at(c, top, inset), at(c, walk, inset), at(a, walk, inset), w.clone().negate());
    if (detail < 2) merlonRow(kit, a, c, w, () => top, 0.88, 0.63, 1.08, inset, null, false, 0);
  });
}
/**
 * King Manuel's, done in 1513, measured off its elevations and plans of December 1781 and of September 1848 (sites/coimbra-timeline/images/coimbra/1781-old-bridge-soundings-coimbra-257.jpg,
 * 1848-old-bridge-at-low-water-coimbra-258.jpg), which agree within 2-5 m, by the scale of 1781 (its bar is 30 braças of 2.2 m: so the roadway comes out 6.5 m wide, the tower 13.8 m, as Lopes 2017 has them, and the plan of 1845
 * has the round place as far from the quay): the arches' middles from the toll tower's river face, and their widths; the round place that
 * gave it its name, "Ponte do O"; past it a causeway, broader and broader, with small arches. 26 are drawn in 1781; Pacheco 2013, p. 236, counts 24.
 */
const MANUELINE = {
  // Fig. 33 gives 6.16 m clear and 7.70 m across the parapets.
  width: MANUELINE_GATE.width, wall: MANUELINE_GATE.wall,
  O: 322, R: 10.9, ramp: 2.6, grade: 0.34, small: [15, 40, 51, 63, 75, 88, 99, 111, 133, 155, 170, 182], causeway: 219,
  deck: MANUELINE_GATE.deck,
};
const manuelineSpan: ToSpan = (way, ground, others) => {
  const { O, causeway, deck, width } = MANUELINE, known = pathOf(way.line).length;
  return levelSpan({ ...way, width }, ground, deck, [0, 0.05], others, known > O + 20 ? causeway - (known - O) : causeway, (s, from, L) => width / 2 - PARAPET_OVERHANG + clamp((s - from - O) / Math.max(1, L - from - O), 0, 1) * 6.5, 14.08);
};
const hasToll = (b: Span, year: number) => year < 1837 && b.from > 11;
function manueline(kit: MeshKit, b: Span, detail: Detail, year: number) {
  const { small, R, wall, ramp } = MANUELINE, O = b.from + MANUELINE.O, tower = hasToll(b, year);
  const start = O - Math.sqrt(R * R - (b.half(O) + 0.02) ** 2);
  const end = O + Math.sqrt(R * R - (b.half(O + R) + 0.02) ** 2);
  const entrance = tower ? b.from : 0;
  const arches = manuelineArches(b.from, year);
  arched(kit, b, [...arches, ...small.map((s) => ({ s: O + s, half: 3.1, top: b.deck(O + s) - 0.8 }))], { face: 'wallRough', trim: 'stoneOld', nose: { thick: 4.8, top: 14 } }, detail, year, entrance);
  parapets(kit, b, entrance, start, 6, 1, wall, detail, year === 1873);
  parapets(kit, b, end, b.L, 8, 1, wall, detail);
  // The municipal order of 1524 required carriers to bring sand for
  // repairs. Alarcão (p. 47) suggests a compacted gravel surface.
  const clear = b.W / 2 - wall;
  if (year === 1570) ribbon(kit, b.path, [{ u0: -clear, u1: clear, h: 0, m: 'gravel' }], entrance, O, 7, s => b.deck(s) + 0.02, 0.2);
  else roadOn(kit, b, detail, year, clear * 2, 7, entrance, O);
  // past the round place: worn gravel between earth, as broad as the causeway
  const ss = b.path.cuts(O, b.L, 9);
  for (let i = 0; i + 1 < ss.length; i++) for (const [p, q, m] of [[-1, -0.5, 'earth'], [-0.5, 0.5, 'gravel'], [0.5, 1, 'earth']] as const) { const at = (s: number, k: number) => beside(b, s, b.deck(s) + 0.02, k * (b.half(s) + PARAPET_OVERHANG - wall)); kit.material = m; kit.quad(at(ss[i], p), at(ss[i + 1], p), at(ss[i + 1], q), at(ss[i], q), UP); }
  const p = b.path.spot(O), y = b.deck(O), plan = ngon(p.x, p.z, R, [40, 24, 16][detail]);
  kit.material = 'wallFoot'; swept(kit, plan, [[0.5, b.bed(O) - 3], [0.2, y - 1.2], [0, y - 0.3], [0, y + 0.01]]);
  kit.material = year < 1550 ? 'gravel' : 'paving'; kit.fan(ngon(p.x, p.z, R - 0.4, 24).map(([x, z]) => v3(x, y + 0.026, z)), UP);
  // Vivian, c.1836–39: broad curved copings. End each quadrant at
  // the straight parapet and at the edge of the landing, even at low LOD.
  for (const dir of [-1, 1]) for (const side of [-1, 1]) {
    const s = dir < 0 ? start : end, a0 = Math.asin((b.half(s) + 0.02) / R), a1 = Math.acos(ramp / R);
    const n = [7, 4, 2][detail];
    const point = (i: number, inner: number, h: number) => {
      if (!i) return beside(b, s, b.deck(s) + h, side * (b.half(s) + 0.02 - inner));
      const a = a0 + (a1 - a0) * i / n, d = (R - inner) * Math.sin(a), u = i === n ? ramp : (R - inner) * Math.cos(a);
      return v3(p.x + p.tx * dir * u + p.nx * side * d, y + h, p.z + p.tz * dir * u + p.nz * side * d);
    };
    for (let i = 0; i < n; i++) {
      const o = point(i, 0, 0).sub(point(i, wall, 0)), q = i + 1;
      kit.material = 'wallCrest';
      kit.quad(point(i, 0, -0.3), point(q, 0, -0.3), point(q, 0, 1), point(i, 0, 1), o);
      kit.quad(point(i, wall, 0), point(q, wall, 0), point(q, wall, 1), point(i, wall, 1), o.clone().negate());
      kit.material = i % 3 ? 'stone' : 'base';
      kit.quad(point(i, 0, 1), point(q, 0, 1), point(q, wall, 1), point(i, wall, 1), UP);
    }
    kit.quad(point(n, 0, 0), point(n, wall, 0), point(n, wall, 1), point(n, 0, 1), v3(-p.tx * dir, 0, -p.tz * dir));
  }
  for (const k of [-1, 1]) {
    const at = (d: number, h: number, u: number) => v3(p.x + p.nx * k * (R + d) + p.tx * u, h, p.z + p.nz * k * (R + d) + p.tz * u), fall = y - b.bed(O) + 0.6, long = fall / MANUELINE.grade, foot = b.bed(O) - 2, out = v3(p.nx * k, 0, p.nz * k);
    kit.material = 'cobbles';
    kit.quad(at(-0.65, y + 0.026, -ramp), at(0, y + 0.02, -ramp), at(0, y + 0.02, ramp), at(-0.65, y + 0.026, ramp), UP);
    kit.quad(at(0, y + 0.02, -ramp), at(long, y - fall, -ramp), at(long, y - fall, ramp), at(0, y + 0.02, ramp), UP);
    kit.material = 'wallDressed';
    for (const w of [-1, 1]) {
      kit.quad(at(-0.65, foot, w * ramp), at(0, foot, w * ramp), at(0, y + 0.02, w * ramp), at(-0.65, y + 0.026, w * ramp), v3(p.tx * w, 0, p.tz * w));
      kit.quad(at(0, foot, w * ramp), at(long, foot, w * ramp), at(long, y - fall, w * ramp), at(0, y + 0.02, w * ramp), v3(p.tx * w, 0, p.tz * w));
    }
    kit.quad(at(long, foot, -ramp), at(long, foot, ramp), at(long, y - fall, ramp), at(long, y - fall, -ramp), out);
  }
  // The 1781 plan and the low-water survey of 1848 show two rows
  // beyond the round place. Only the 1777 snapshot is close in date.
  // Crown shapes and intervals are approximate.
  if (year === 1777 && detail < 2) for (let i = 0; i < 32; i++) {
    const s = O + 18 + (b.L - O - 24) * i / 31;
    for (const side of [-1, 1]) {
      const q = beside(b, s, b.deck(s), side * (b.half(s) - 0.97));
      const h = 5.7 + 0.65 * Math.sin(i * 5 + side);
      kit.material = 'timber';
      kit.beam(q, q.clone().addScaledVector(UP, 2.6), 0.21, 0.21, v3(1, 0, 0));
      kit.material = i % 3 ? 'hedge' : 'leaf';
      turned(kit, q.x, q.z, [[0, q.y + 1.85], [1.32, q.y + 2.55], [0.98, q.y + h * 0.76], [0, q.y + h]], detail || i % 4 ? 4 : 5);
    }
  }
  // Almeida (1822) counts from Coimbra. One royal device on each
  // parapet. The construction of the rings is a reconstruction.
  if (detail < 2) for (const k of [-1, 1]) {
    const s = arches[7].s, q = beside(b, s, b.deck(s) + 1, k * (b.half(s) + PARAPET_OVERHANG - wall / 2));
    kit.material = 'stone'; turned(kit, q.x, q.z, [[0.28, q.y - 0.02], [0.2, q.y + 0.16], [0.13, q.y + 0.44], [0.2, q.y + 0.53]], detail ? 5 : 8);
    armillary(kit, q.clone().addScaledVector(UP, 0.94), detail);
  }
  // Hydrometro to the right of the first arch in the 1848 elevation
  // (fig. 51, pp. 97, 107). Metre incisions only. Survival to 1873
  // and groove lengths are inferred. Zero is 2.64 m below the crown.
  if (year === 1873 && !detail) {
    const first = arches[0], zero = first.top - 2.64;
    const p = b.path.spot(first.s), q = beside(b, first.s, 0, b.half(first.s));
    const gauge = facade(kit, q.x, q.z, p.nx, p.nz);
    for (let j = 0; j <= 5; j++) {
      const y = zero + j;
      kit.material = 'stoneDark';
      gauge.panel(6.48, 7.12, y - 0.024, y + 0.018, 0.023);
      kit.material = 'stone';
      gauge.panel(6.48, 7.12, y - 0.04, y - 0.024, 0.024);
    }
  }
  // Coimbra 159: lanterns on alternating sides before demolition.
  // Their spacing and profiles are estimates from the oblique photograph.
  if (year === 1873 && !detail) for (let i = 0; i < 10; i++) {
    const s = b.from + 13 + 31 * i, q = beside(b, s, b.deck(s) + 1, (i % 2 ? 1 : -1) * (b.half(s) + PARAPET_OVERHANG - wall / 2));
    kit.material = 'iron'; turned(kit, q.x, q.z, [[0.13, q.y], [0.09, q.y + 0.2], [0.047, q.y + 0.28], [0.044, q.y + 1.68], [0.16, q.y + 1.78]], 6);
    kit.material = 'glassClear'; turned(kit, q.x, q.z, [[0.14, q.y + 1.77], [0.21, q.y + 2.16]], 4);
    kit.material = 'iron'; turned(kit, q.x, q.z, [[0.25, q.y + 2.16], [0.04, q.y + 2.31], [0, q.y + 2.42]], 4);
  }
  if (tower) toll(kit, b, b.deck(b.from), detail, year);
}
function armillary(kit: MeshKit, centre: V3, detail: Detail) {
  const n = detail ? 8 : 14;
  for (const [normal, r, w] of [[v3(1, 0, 0), 0.44, 0.07], [v3(0, 0, 1), 0.44, 0.07],
    [UP, 0.455, 0.072], [v3(0.52, 0.8, 0.3).normalize(), 0.47, 0.105]] as const) {
    const x = v3(0, 1, 1).cross(normal).normalize(), z = x.clone().cross(normal);
    const at = (i: number, k: number) => centre.clone().addScaledVector(x, r * Math.cos(2 * Math.PI * i / n))
      .addScaledVector(z, r * Math.sin(2 * Math.PI * i / n)).addScaledVector(normal, k * w / 2);
    kit.material = normal === UP ? 'base' : 'stone';
    for (let i = 0; i < n; i++) {
      const a = at(i, 1), b = at(i, -1), c = at(i + 1, -1), d = at(i + 1, 1);
      kit.quad(a, b, c, d); kit.quad(d, c, b, a);
    }
  }
}

// Alarcão 2022, pp. 28–32, figs. 7–11. The long dimension runs
// WITH the bridge. The second gate turns onto the Rossio da Portagem.
const TOLL = { half: 5.83, deep: 7.04, offset: -1.55, exit: 2.45, door: 1.43, height: 4.65 };
function toll(kit: MeshKit, b: Span, deck: number, detail: Detail, year: number) {
  const { half, deep, offset, exit, door, height } = TOLL;
  const s = b.from - deep, p = b.path.spot(s), foot = b.bed(s, deep, half, offset) - 2;
  // Hoefnagel (world-68, drawn c.1566) shows a low hipped cap. The
  // merlons in Alarcão fig. 7 are a reconstruction of the earlier phase.
  const top = deck + (year < 1566 ? 13.75 : 12.35);
  const c = beside(b, s, 0, offset), along = v3(p.tx, 0, p.tz), across = v3(-p.nx, 0, -p.nz);
  const point = (d: number, u: number, h: number) => c.clone().addScaledVector(along, d).addScaledVector(across, u).addScaledVector(UP, h);
  const plan: Plan = [[deep, half], [-deep, half], [-deep, -half], [deep, -half]].map(([d, u]) => {
    const a = point(d, u, 0); return [a.x, a.z];
  });
  const ceiling = deck + 5.42;
  // Face both skins of the chamber and line the two openings through
  // the full wall thickness. There is no through arch in the rear wall.
  for (const front of [true, false]) {
    const axis = front ? along : across, radius = front ? deep : half, inside = front ? 4.92 : 3.25;
    const wide = front ? half : deep, innerWidth = front ? 3.25 : 4.92, u = front ? offset : exit;
    const wall = (d: number, k: number) => facade(kit, c.x + axis.x * d, c.z + axis.z * d, axis.x * k, axis.z * k);
    const f = wall(radius, 1), inner = wall(inside, -1);
    const hole = (x: number) => archHole('round', door, height, deck, foot, [14, 8, 4][detail], x);
    kit.material = 'rough';
    pierced(f, -wide, wide, top, top, hole(u));
    wall(-radius, -1).panel(-wide, wide, foot, top, 0);
    kit.material = 'stoneDark';
    pierced(inner, -innerWidth, innerWidth, ceiling, ceiling, hole(-u));
    wall(-inside, 1).panel(-innerWidth, innerWidth, deck, ceiling, 0);
    kit.material = 'stoneOld'; reveal(f, hole(u), 0, inside - radius);
    gateStones(f, u, deck, door, height, hole(u), detail);
    if (front) {
      kit.material = 'stoneOld'; f.panel(u - door, u + door, foot, deck, 0);
      if (year < 1836) {
        bridgeRelief(f, u, deck + 6.62, detail);
        if (!detail) for (const k of [-1, 1]) {
          runoff(kit, (x, drop) => f.at(u + k * 0.46 + x, deck + 5.67 - drop, 0.009),
            f.out, 0.12, 0.34 + k * 0.09, k);
        }
      }
    } else if (year >= 1566 && year < 1836 && detail < 2) {
      // Figueiredo, Coimbra antiga e moderna, pp. 84–85. The figure on
      // the Rossio side was replaced several times. Dress and scale inferred.
      const y = deck + 7.95;
      const niche = { u, half: 0.65, y0: y, spring: y + 1.65, rise: 0.65 };
      kit.material = 'stoneDark'; f.fill(niche, 0.04, 12);
      kit.material = 'stoneOld'; f.surround(niche, 0.19, 0.32, 12);
      kit.material = 'stone'; f.block(u - 0.96, u + 0.96, y - 0.25, y, 0, 0.48);
      kit.material = 'base'; f.block(u - 0.8, u + 0.8, y - 0.37, y - 0.25, 0, 0.36);
      const saint = f.at(u, y, 0.24);
      kit.material = 'stone';
      turned(kit, saint.x, saint.z, [[0.35, y], [0.35, y + 0.13], [0.3, y + 0.18],
        [0.22, y + 1], [0.29, y + 1.26], [0.14, y + 1.4], [0.16, y + 1.57],
        [0.13, y + 1.68], [0, y + 1.71]], detail ? 6 : 12);
      if (!detail) {
        for (const k of [-1, 1]) {
          kit.beam(f.at(u + k * 0.23, y + 1.24, 0.22), f.at(u + k * 0.32, y + 0.96, 0.31), 0.14, 0.15, UP);
          kit.beam(f.at(u + k * 0.32, y + 0.96, 0.31), f.at(u + k * 0.09, y + 1.12, 0.49), 0.12, 0.12, UP);
        }
        f.block(u - 0.13, u + 0.13, y + 1.02, y + 1.28, 0.4, 0.49);
        for (const k of [-1, 0, 1]) kit.beam(f.at(u + k * 0.11, y + 0.88, 0.43), f.at(u + k * 0.18, y + 0.17, 0.49), 0.04, 0.05, f.out);
      }
    }
    if (!detail) for (const face of [f, wall(-radius, -1)]) for (const k of [-1, 1]) {
      // Alternating dressed quoins, suggested by the regular ashlar in fig. 7.
      for (let i = 0; i < 17; i++) {
        const y = deck + (top - deck - 0.3) * i / 17, w = (i % 2 === 0) === front ? 0.96 : 0.58;
        kit.material = i % 3 ? 'stoneOld' : 'base';
        face.panel(k * (wide - w), k * wide, y, y + (top - deck - 0.3) / 17 - 0.022, 0.025);
      }
    }
  }
  kit.material = 'paving'; kit.fan(plan.map(([x, z]) => v3(x, deck + 0.02, z)), UP);
  kit.material = 'stoneDark'; kit.fan(plan.map(([x, z]) => v3(x, ceiling, z)), DOWN);
  kit.material = 'stoneOld'; swept(kit, plan, [[0, top - 0.3], [0.25, top - 0.1], [0.25, top]], year < 1566);
  if (year < 1566) {
    if (detail < 2) edges(plan, (a, q, out) => {
      merlonRow(kit, a, q, out, () => top, 1.48, 1.13, 1.82, 0.75, null);
      kit.material = 'stone'; merlonRow(kit, a, q, out, () => top + 1.47, 0.16, 1.25, 1.82, 0.85, null, false, 0.05);
      kit.material = 'stoneOld';
    });
  } else {
    kit.material = 'tileOld';
    const ridge = year < 1600 ? 2.45 : 3.4;
    swept(kit, plan, [[0, top], [0.55, top - 0.05], [0.55, top + 0.08], [-5.8, top + ridge]]);
    if (!detail) {
      kit.material = 'timber';
      edges(plan, (a, b, out) => {
        const f = facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, out.x, out.z);
        const n = Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / 0.64);
        for (let i = 0; i < n; i++) {
          const u = (i - (n - 1) / 2) * 0.64;
          // Seat the rafter under the roof. The top and rear are buried.
          const a = f.at(u - 0.055, top - 0.17, 0.49), b = f.at(u + 0.055, top - 0.17, 0.49);
          const c = f.at(u + 0.055, top, 0.49), d = f.at(u - 0.055, top, 0.49);
          kit.quad(a, b, c, d, f.out);
          kit.quad(a, b, f.at(u + 0.055, top - 0.17, 0), f.at(u - 0.055, top - 0.17, 0), DOWN);
          for (const k of [-1, 1]) {
            const x = u + k * 0.055;
            kit.quad(f.at(x, top - 0.17, 0), k < 0 ? a : b, k < 0 ? d : c, f.at(x, top, 0), f.at(k, 0, 0).sub(f.at(0, 0, 0)));
          }
        }
      });
    }
  }
}
// Of 1875, on the piers of the old one (Lopes 2017, p. 28); its height over the water after photographs of the 1930s.
const ironSpan: ToSpan = (way, ground, others) => levelSpan({ ...way, width: Math.max(7, way.width) }, ground, 21.6, [0.08, 0.05], others);
// From the city bank, Simões de Castro, O Occidente 280 (1886), pp. 219, 221.
// The seven piers reused old foundations. Scale the survey to the map centreline.
const IRON_SPANS = [34.2, 32, 23.8, 23.8, 23.8, 28, 28, 23.8];
function iron(kit: MeshKit, b: Span, detail: Detail, year: number) {
  const { W, to } = b, g = W / 2 - 1.35, low = -0.75, high = 1.75, wall = () => W / 2 - 0.3;
  const joints = [b.from], scale = (to - b.from) / IRON_SPANS.reduce((a, v) => a + v, 0);
  for (const span of IRON_SPANS) joints.push(joints.at(-1)! + span * scale);
  // Alarcão, fig. 21 and p. 53. By 1934 the city quay had taken
  // the first bay. Leave all surviving bearings at their original stations.
  if (year >= 1934) joints.shift();
  const from = joints[0], l = to - from;
  for (const s of joints.slice(1, -1)) {
    const y = b.deck(s) + low;
    kit.material = 'wallFoot'; pier(kit, b, s, 3.3, W + 1.2, y - 0.5, 'round', detail);
    kit.material = 'stone'; pierCap(kit, b, s, 3.9, W + 1.8, y - 0.5, y, detail);
    if (!detail) {
      kit.material = 'iron';
      kit.beam(beside(b, s, y + 0.22, -g), beside(b, s, y + 0.22, g), 0.46, 0.44, UP);
    }
  }
  // The quay and the free-standing piers have different bonds.
  for (const [s, t] of [[0, from + 3], [to - 3, b.L]]) solid(kit, b, s, t, 'wallDressed', wall);
  for (const [s, k] of [[from + 3, 1], [to - 3, -1]]) { const p = b.path.spot(s), w = wall(), foot = b.bed(s) - 2; kit.material = 'wallDressed'; kit.quad(beside(b, s, foot, -w), beside(b, s, foot, w), beside(b, s, b.deck(s) - 0.1, w), beside(b, s, b.deck(s) - 0.1, -w), v3(p.tx * k, 0, p.tz * k)); }
  kit.material = 'iron';
  // Long chords between bearings. The short diagonals overlap to form
  // diamonds (Coimbra 136, 226), with a deeper upright over each pier.
  for (const side of [-1, 1]) for (let i = 1; i < joints.length; i++) {
    const a = joints[i - 1], e = joints[i], m = b.path.spot((a + e) / 2);
    const at = (s: number, y: number, d = 0) => beside(b, s, b.deck(s) + y, side * (g + d)), out = v3(m.nx * side, 0, m.nz * side);
    const both = (p: V3, q: V3, r: V3, u: V3) => { kit.quad(p, q, r, u, out); kit.quad(p, q, r, u, out.clone().negate()); };
    kit.beam(at(a, high), at(e, high), 0.2, 0.42, out);
    kit.beam(at(a, low + 0.2), at(e, low + 0.2), 0.42, 0.42, out);
    if (detail === 2) {
      both(at(a, low + 0.4), at(e, low + 0.4), at(e, low + 0.8), at(a, low + 0.8));
      both(at(a, high - 0.3), at(e, high - 0.3), at(e, high), at(a, high)); continue;
    }
    kit.beam(at(a, -0.15, 1.3), at(e, -0.15, 1.3), 0.12, 0.2, out);
    const bays = Math.max(1, Math.round((e - a) / (detail ? 5 : 3.8)));
    for (let j = 0; j < bays; j++) {
      const s = a + (e - a) * j / bays;
      kit.beam(at(s, low + 0.3), at(s, high), j ? 0.13 : 0.31, j ? 0.2 : 0.37, out);
      if (!detail) kit.beam(at(s, low + 0.2, 0.1), at(s, -0.2, 1.27), 0.1, 0.1, v3(m.tx, 0, m.tz));
    }
    // Coimbra 136 and 226. The cap broadens at the panel joints.
    // Infer the shape of the gussets, number of rivets and oxidation.
    if (!detail) {
      const along = v3(m.tx, 0, m.tz);
      for (let j = 0; j < bays; j++) {
        // Keep the main splice and one intermediate joint per span.
        if (j && j !== Math.floor(bays / 2)) continue;
        const s = a + (e - a) * j / bays, radius = j ? 0.16 : 0.31;
        kit.material = 'bronze';
        const lid = (k: number, d: number) => at(s + k * radius, high + 0.122, d * 0.218);
        kit.quad(lid(-1, -1), lid(-1, 1), lid(1, 1), lid(1, -1), UP);
        for (const k of [-1, 1]) {
          kit.quad(lid(k, -1), lid(k, 1), at(s + k * radius, high + 0.099, 0.218),
            at(s + k * radius, high + 0.099, -0.218), along.clone().multiplyScalar(k));
        }
        for (const sign of [-1, 1]) {
          const normal = out.clone().multiplyScalar(sign);
          const plate = (x: number, y: number) => at(s + x, high + y, sign * 0.218);
          kit.material = 'bronzeWorn';
          kit.quad(lid(-1, sign), lid(1, sign), plate(radius, -0.11), plate(-radius, -0.11), normal);
          if (!j) {
            // The deeper bearing plate narrows onto the paired upright.
            kit.quad(plate(-radius, -0.11), plate(radius, -0.11),
              plate(0.14, -0.48), plate(-0.14, -0.48), normal);
          }
          kit.material = 'iron';
          for (const x of [-1, 1]) {
            rivet(kit, plate(x * (radius - 0.059), 0), normal, along, 0.034);
            if (!j) rivet(kit, plate(x * 0.089, -0.34), normal, along, 0.035);
          }
        }
      }
      kit.material = 'iron';
    }
    const n = bays * (detail ? 2 : 4), w = 0.067;
    for (let j = -1; j < n; j++) for (const k of [1, -1]) {
      const p = Math.max(0, j), q = Math.min(n, j + 2), z = 0.65;
      const end = (t: number, dy: number) => at(a + (e - a) * t / n, z + k * (t - j - 1) * 1.04 + dy, k * 0.03);
      both(end(p, -w), end(q, -w), end(q, w), end(p, w));
    }
  }
  // Coimbra 99, looking along the deck. Broad end plates with two
  // rows of rivets and a finer diamond band along each outside footway.
  if (!detail) for (const side of [-1, 1]) {
    for (const s of [from, to]) {
      const m = b.path.spot(s), dir = s === from ? -1 : 1;
      const plate = (y: number, d: number) => beside(b, s, b.deck(s) + y, side * g + d);
      const t = v3(m.tx * dir, 0, m.tz * dir);
      // The end plate has to cover the post as well as both webs.
      kit.material = 'bronzeWorn';
      kit.beam(plate(-0.2, 0).addScaledVector(t, 0.13), plate(high + 0.1, 0).addScaledVector(t, 0.13),
        0.44, 0.1, t, [true, true]);
      kit.material = 'concrete';
      for (const u of [-0.105, 0.105]) for (let j = 0; j < 12; j++) {
        const a = plate(0.1 + j * 0.145, u);
        rivet(kit, a.addScaledVector(t, 0.181), t, v3(m.nx, 0, m.nz), 0.028);
      }
      kit.material = 'iron';
    }
    const count = Math.ceil(l / 0.98);
    for (let i = 0; i < count; i++) {
      const a = from + l * i / count, e = from + l * (i + 1) / count, p = b.path.spot(a);
      const edge = (s: number, y: number) => beside(b, s, b.deck(s) + y, side * (W / 2 - 0.05));
      const y = i % 2 ? 0.72 : 0.99;
      for (const face of [-1, 1]) kit.quad(edge(a, y - 0.022), edge(e, 1.71 - y - 0.022), edge(e, 1.71 - y + 0.022), edge(a, y + 0.022), v3(p.nx * face, 0, p.nz * face));
    }
  }
  kit.material = 'iron';
  // Keep the entire mapped 5 m railway crossing open at the Rossio.
  // Stop the raised footways before the rails, including their returns.
  const quay = year >= 1934 ? Math.min(from, b.from + 7.5) : 0;
  if (detail < 2) for (const side of [-1, 1]) {
    bridgeRail(kit, b.path.cuts(quay, b.L, 13).map((s) => beside(b, s, b.deck(s), side * (W / 2 - 0.05))), 1, detail, { gap: 3.3 });
  }
  // Portugal 311 (1934). The walkways are higher than the transverse
  // timber roadway. Lay the darker joints flush, with occasional groups
  // of replacement planks. Their locations and age are conjectural.
  for (const side of [-1, 1]) {
    const rim = side * (g + 0.1), edge = side * W / 2;
    ribbon(kit, b.path, [{ u0: Math.min(rim, edge), u1: Math.max(rim, edge), h: 0.05, m: 'timber' }], from, to, 6, b.deck, 0.25);
  }
  const cuts = b.path.cuts(from, to, detail ? 6 : 0.36);
  for (let i = 1; i < cuts.length; i++) {
    const a = cuts[i - 1], e = cuts[i], seam = detail ? e : e - Math.min(0.014, (e - a) * 0.1);
    const at = (s: number, k: number) => beside(b, s, b.deck(s) + 0.02, k * (g + 0.1));
    kit.material = !detail && year >= 1934 && (i % 173 < 4 || i % 227 === 36) ? 'timberPale' : 'timberWorn';
    kit.quad(at(a, -1), at(seam, -1), at(seam, 1), at(a, 1), UP);
    if (!detail) {
      kit.material = 'timberDark';
      kit.quad(at(seam, -1), at(e, -1), at(e, 1), at(seam, 1), UP);
    }
  }
  for (const [s, t] of [[0, from], [to, b.L]]) ribbon(kit, b.path, [{ u0: -W / 2, u1: W / 2, h: 0, m: 'gravel' }], s, t, 6, (q) => b.deck(q) + 0.02, 0.25);
  if (quay && quay < from) for (const side of [-1, 1]) {
    const at = (s: number, d: number, h: number) => beside(b, s, b.deck(s) + h, side * d);
    const ss = b.path.cuts(quay, from, detail ? 6 : 1.15);
    const y = (s: number) => 0.021 + 0.029 * Math.min(1, (s - quay) / 1.65);
    const rim = g + 0.1;
    for (let i = 1; i < ss.length; i++) {
      const s = ss[i - 1], t = ss[i], p = b.path.spot(s);
      kit.material = !detail && i % 4 === 2 ? 'slabWorn' : 'paving';
      kit.quad(at(s, rim, y(s)), at(t, rim, y(t)), at(t, W / 2, y(t)), at(s, W / 2, y(s)), UP);
      kit.material = 'stoneDark';
      kit.quad(at(s, rim, 0.02), at(t, rim, 0.02), at(t, rim, y(t)), at(s, rim, y(s)),
        v3(-p.nx * side, 0, -p.nz * side));
    }
  }
  underside(kit, b, W, -0.25, 'iron', 6, from, to);
}
// Keep the posts under the handrail at the intermediate level as well.
function bridgeRail(kit: MeshKit, line: V3[], height: number, detail: Detail, options: Parameters<typeof railing>[4] = {}) {
  railing(kit, line, height, detail, options);
  if (detail === 2 || line.length < 2) return;
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], dir = b.clone().sub(a).setY(0);
    if (dir.lengthSq() < 1e-8) continue;
    if (detail === 1) {
      const n = Math.ceil(dir.length() / 6);
      for (let j = i === 1 ? 0 : 1; j <= n; j++) {
        const p = a.clone().lerp(b, j / n);
        kit.beam(p.clone().addScaledVector(UP, -0.06), p.clone().addScaledVector(UP, height), 0.065, 0.065, dir);
      }
    } else {
      // Wider socket and a collar immediately below the rail at each return.
      for (const p of [i === 1 ? a : null, i === line.length - 1 ? b : null]) if (p) {
        const finish = kit.material, tangent = dir.clone().normalize(), cross = tangent.clone().cross(UP);
        kit.material = finish === 'white' ? 'concrete' : 'bronzeWorn';
        kit.beam(p.clone().addScaledVector(UP, 0.012), p.clone().addScaledVector(UP, 0.048),
          0.21, 0.32, tangent, [false, true]);
        for (const sign of [-1, 1]) {
          const base = p.clone().addScaledVector(tangent, sign * 0.112).addScaledVector(UP, 0.048);
          rivet(kit, base, UP, cross, 0.026);
        }
        kit.material = finish;
        kit.beam(p.clone().addScaledVector(UP, -0.06), p.clone().addScaledVector(UP, 0.14), 0.14, 0.14, dir, [false, true]);
        kit.beam(p.clone().addScaledVector(UP, height - 0.12), p.clone().addScaledVector(UP, height - 0.04), 0.095, 0.095, dir, [true, true]);
      }
    }
  }
}
function pierCap(kit: MeshKit, b: Span, s: number, thick: number, long: number, y0: number, y1: number, detail: Detail) {
  const p = b.path.spot(s), h = thick / 2, w = long / 2, n = [6, 4, 2][detail], half = Array.from({ length: n + 1 }, (_, i): [number, number] => { const a = Math.PI * i / n; return [Math.cos(a) * h, w - h + Math.sin(a) * h]; }), ring = (y: number) => [...half, ...half.map(([a, d]) => [-a, -d])].map(([a, d]) => v3(p.x + p.tx * a + p.nx * d, y, p.z + p.tz * a + p.nz * d));
  kit.loft(ring(y0), ring(y1), [true, true]);
}
function underside(kit: MeshKit, b: Span, wide: number, y: number, material: string, step: number, from = 0, to = b.L) {
  const ss = b.path.cuts(from, to, step), w = wide / 2; kit.material = material;
  for (let i = 0; i + 1 < ss.length; i++) kit.quad(beside(b, ss[i], b.deck(ss[i]) + y, -w), beside(b, ss[i + 1], b.deck(ss[i + 1]) + y, -w), beside(b, ss[i + 1], b.deck(ss[i + 1]) + y, w), beside(b, ss[i], b.deck(ss[i]) + y, w), DOWN);
}
const RIB_OFFSET = 0.25; // depth below the roadway where the ribs start
/** Beams along the bridge whose undersides rise from the piers to the middle of each span: `at`: the supports, `deep`: at a support and in mid-span. */
function haunched(kit: MeshKit, b: Span, at: readonly number[], ribs: readonly number[], thick: number, deep: readonly [number, number], material: string, detail: Detail) {
  const n = [10, 6, 4][detail]; kit.material = material;
  for (const u of ribs) for (let i = 0; i + 1 < at.length; i++) for (let k = 0; k < n; k++) {
    const y = (t: number) => -RIB_OFFSET - deep[1] - (deep[0] - deep[1]) * Math.abs(t * 2 - 1) ** 2.1, [p, q] = [k / n, (k + 1) / n], [s, t] = [at[i] + (at[i + 1] - at[i]) * p, at[i] + (at[i + 1] - at[i]) * q], m = b.path.spot((s + t) / 2), [ds, dt] = [b.deck(s), b.deck(t)];
    for (const w of [-1, 1]) kit.quad(beside(b, s, ds + y(p), u + w * thick / 2), beside(b, t, dt + y(q), u + w * thick / 2), beside(b, t, dt - 0.2, u + w * thick / 2), beside(b, s, ds - 0.2, u + w * thick / 2), v3(m.nx * w, 0, m.nz * w));
    kit.quad(beside(b, s, ds + y(p), u - thick / 2), beside(b, t, dt + y(q), u - thick / 2), beside(b, t, dt + y(q), u + thick / 2), beside(b, s, ds + y(p), u + thick / 2), DOWN);
  }
}
function slabEdge(kit: MeshKit, b: Span, wide: number, thick: number, material: string, step: number, from = 0) {
  const ss = b.path.cuts(from, b.L, step), w = wide / 2; kit.material = material;
  for (let i = 0; i + 1 < ss.length; i++) for (const k of [-1, 1]) { const m = b.path.spot((ss[i] + ss[i + 1]) / 2), [y, z] = [b.deck(ss[i]), b.deck(ss[i + 1])]; kit.quad(beside(b, ss[i], y - thick, k * w), beside(b, ss[i + 1], z - thick, k * w), beside(b, ss[i + 1], z + 0.2, k * w), beside(b, ss[i], y + 0.2, k * w), v3(m.nx * k, 0, m.nz * k)); }
}
/** The five spans of the bridge of 1954 from one bank to the other, m (Lopes 2017, p. 28): on the plan of 1960 and on today's map the river walls stand 190 m apart as well, the western one at the end of the line. */
const SANTA_CLARA = { spans: [35, 40, 40, 40, 35], banks: 24.5, rise: 0.87 } as const;
/** How far before the bank the footways of the bridge begin, m: there the pavements of the square come up to them. */
export const MOUTH = 3.2;
/** Where those spans begin and end along it. */
export function santaClaraPiers(length: number) {
  const a = Math.max(0.5, length - 190), k = (length - a) / 190;
  return SANTA_CLARA.spans.reduce<number[]>((at, l) => [...at, at.at(-1)! + l * k], [a]);
}
/** The roadway rises from either bank to the middle: on the postcard Hilda 89 (delcampe-301316651), its camera worked out from the piers and the lamps, by 0.87 m, and both ends lie within 0.1 m of one height. That height is the streets' beside them, by the laser of 2024. */
const humped = (b: Span): Span => {
  const [a] = santaClaraPiers(b.L);
  return { ...b, deck: (s) => { const t = clamp((s - a) / (b.L - a), 0, 1); return b.deck(s) + SANTA_CLARA.rise * 4 * t * (1 - t); } };
};
/** Where the footways of the bridge begin on the town's side, along it. */
const santaClaraMouth = (length: number) => { const s = santaClaraPiers(length)[0] - MOUTH; return s > 1 ? s : 0; };
/** On the town's side the roadway comes over the square without its footways; there the land and the asphalt of the square are left out under it (coveredByBridge, bridgeWayCuts). */
const overSquare = (b: Span): Span => { const turn = santaClaraMouth(b.L); return { ...b, half: (s) => b.half(s) - (s < turn ? 3 : 0) }; };
const santaClaraSpan: ToSpan = (way, ground, others) => {
  if (way.id !== 'ponte-de-santa-clara') return humped(spanOf(way, ground, SANTA_CLARA.banks, 0.04));
  // Until the roundabout of today an island with a lawn lay at the head of the bridge, where the mapped line begins: it starts 11 m farther on (plan of 1960, coimbra-46),
  // as high as the highest of the bank there.
  if (others?.some(o => o.id === 'largo-da-portagem' && o.from === 1954)) {
    const p = pathOf(way.line).spot(11), line: P[] = [[p.x, p.z], ...way.line.slice(1)];
    const bank = [0, 3, 6, 9].flatMap(s => [-6, 0, 6].map(u => ground(p.x + p.tx * s + p.nx * u, p.z + p.tz * s + p.nz * u)));
    return overSquare(humped(spanOf({ ...way, line }, ground, SANTA_CLARA.banks, 0.04, [Math.max(...bank) + 0.09, SANTA_CLARA.banks])));
  }
  // The mapped west end is still over water. At the opposite end the
  // cambered carriageway of the roundabout stands above the terrain.
  // Its uphill edge must meet the deck before the street mesh is clipped.
  const circle = others?.find(o => o.id === 'rotunda-da-portagem');
  let head = ground(...way.line[0]) + 0.09;
  if (circle) {
    const path = courseOf(circle), p = pathOf(way.line).spot(0);
    const grade = streetGrade(circle, ground, circle.width / 2 - (pavingOf(circle, 2026).side ?? 0));
    for (const k of [-1, 0, 1]) {
      const x = p.x + k * p.nx * way.width / 3, z = p.z + k * p.nz * way.width / 3;
      const { s, away } = path.nearest([x, z]), q = path.spot(s);
      if (away <= circle.width / 2) {
        const u = (x - q.x) * q.nx + (z - q.z) * q.nz;
        head = Math.max(head, grade(s, u, x, z) + liftOf(circle, 0));
      }
    }
  }
  return overSquare(humped(spanOf(way, ground, SANTA_CLARA.banks, 0.04, [head, SANTA_CLARA.banks])));
};
function santaClara(kit: MeshKit, b: Span, detail: Detail, year: number) {
  // Edgar Cardoso, opened 30.10.1954: five spans, 35 and 40 m, four piers a metre thick, 19.5 m long at the top, 6.5 m high; roadway 12 m, pavements 3 m each (Lopes 2017, p. 28)
  const W = Math.max(12, b.W), at = santaClaraPiers(b.L), wide = { ...b, W };
  // the tops of the piers 3.6 m and the crowns of the girders 1.25 m under the roadway, the outer girders 8 m from its middle (the same postcard)
  for (const s of at.slice(1, -1)) { kit.material = 'concrete'; pier(kit, wide, s, 1.1, W + 1.5, b.deck(s) - 3.6, 'round', detail, 1.6); }
  haunched(kit, b, at, detail < 2 ? [-W * 0.428, -W * 0.143, W * 0.143, W * 0.428] : [-W * 0.428, W * 0.428], 0.6, [3.35, 1], 'concrete', detail);
  for (const [s, t] of [[santaClaraMouth(b.L), at[0]], [at.at(-1)!, b.L]]) { if (t - s > 0.1) for (const { f, y0, y1, h } of facesOf(kit, b, s, t, () => W * 0.44)) { const foot = Math.min(b.bed(s), b.bed(t)) - 2; kit.material = 'concrete'; kit.quad(f.at(-h, foot, 0), f.at(h, foot, 0), f.at(h, y1 - 0.1, 0), f.at(-h, y0 - 0.1, 0), f.out); } const last = s === at.at(-1), e = last ? s : t, k = last ? -1 : 1, p = b.path.spot(e); kit.quad(beside(b, e, b.bed(e) - 2, -W * 0.44), beside(b, e, b.bed(e) - 2, W * 0.44), beside(b, e, b.deck(e) - 0.1, W * 0.44), beside(b, e, b.deck(e) - 0.1, -W * 0.44), v3(p.tx * k, 0, p.tz * k)); }
  const turn = santaClaraMouth(b.L); underside(kit, b, W, -0.3, 'concrete', 8, turn); slabEdge(kit, b, W, 0.3, 'concrete', 8, turn);
  // Three-metre footways on each side, leaving four traffic lanes.
  const width = W - 0.02, walk = Math.min(3, W / 6);
  // (on the town's side they turn away round both corners by the slabs: the plan of 1960 and the aerial photograph of 2025; before that the roadway alone)
  const paved = pavingOf(b.way, year), deck = (s: number) => b.deck(s) + 0.02;
  // (1.4 m wider than that: there the asphalt of the square leaves off)
  if (turn) ribbon(kit, b.path, stripsOf({ ...paved, side: 0 }, width - 2 * walk + 1.4, detail), 0, turn, 6, deck, 0.2, seedOf(b.way.id));
  ribbon(kit, b.path, stripsOf({ ...paved, side: walk }, width, detail), turn, b.L, 6, deck, 0.2, seedOf(b.way.id));
  kit.material = 'white';
  if (!detail && year >= 2000) {
    const lane = (width - 2 * walk) / 4;
    for (const u of [-lane, 0, lane]) for (let a = 0; a < b.L; a += 6) {
      const e = Math.min(b.L, a + (u ? 3 : 6));
      const mark = (s: number, d: number) => beside(b, s, b.deck(s) + 0.04, u + d);
      kit.quad(mark(a, -0.06), mark(e, -0.06), mark(e, 0.06), mark(a, 0.06), UP);
    }
  }
  if (detail === 2) return;
  // From slab to slab (santaClaraHeads.ts) a railing of long upright rings under a thin rail, over a projecting white fascia: Hilda 89, and the street panoramas of 2026, where it is
  // the same and of a pale ochre. The rings stand 0.51 m apart there, here 0.7, to keep within a bridge's share of triangles.
  const [first, last] = [Math.max(0, at[0] - 0.6), b.L], ss = b.path.cuts(first, last, 6);
  for (const k of [-1, 1]) {
    const d = k * (W / 2 - 0.2), on = (s: number, y: number, u = d) => beside(b, s, b.deck(s) + y, u);
    for (let i = 1; i < ss.length; i++) {
      const [a, e] = [ss[i - 1], ss[i]], m = b.path.spot((a + e) / 2);
      kit.material = 'white'; kit.beam(on(a, -0.07, d + k * 0.2), on(e, -0.07, d + k * 0.2), 0.18, 0.13, UP);
      kit.material = 'sand'; kit.beam(on(a, 1.18), on(e, 1.18), 0.07, 0.05, UP); kit.beam(on(a, 0.24), on(e, 0.24), 0.03, 0.03, UP);
      const n = Math.max(1, Math.round((e - a) / (detail ? 1.4 : 0.7))), half = (e - a) / n * 0.34, t = detail ? 0.04 : 0.022;
      for (let j = 0; j < n; j++) for (const face of [-1, 1]) {
        const s = a + (e - a) * (j + 0.5) / n, normal = v3(m.nx * face, 0, m.nz * face);
        for (const h of [-half, half]) {
          kit.quad(on(s + h - t, detail ? 0.24 : 0.42), on(s + h + t, detail ? 0.24 : 0.42), on(s + h + t, detail ? 1.16 : 1), on(s + h - t, detail ? 1.16 : 1), normal);
          if (!detail) for (const [y, tip] of [[1, 1.16], [0.42, 0.25]]) kit.tri(on(s + h - t, y), on(s + h + t, y), on(s, tip), normal);
        }
      }
    }
  }
  // The lamps: a pair over each pier and one at the head of the bridge (the last pair stands on the western bank). Today's steel ones are in the same places, and white masts
  // stand in the middle of the first span and of the last.
  const inward = (s: number, k: number): P => { const p = b.path.spot(s); return [-p.nx * k, -p.nz * k]; };
  for (const s of [at[0] - 1.9, ...at.slice(1, -1)]) if (s > 0) for (const k of [-1, 1]) {
    const p = beside(b, s, b.deck(s) + 0.14, k * 6.8), [nx, nz] = inward(s, k);
    if (year < 2000) tallLamp(kit, [p.x, p.z], p.y, detail, 9.9, 0.93, 8); else steelLamp(kit, [p.x, p.z], p.y, detail, s < at[0] && k < 0 ? [[nx, nz], [-nx, -nz]] : [[nx, nz]]);
  }
  if (year >= 2000) for (const s of [at[0] + 17.5, at[5] - 17.5]) for (const k of [-1, 1]) { const p = beside(b, s, b.deck(s), k * 6.9); kit.material = 'white'; turned(kit, p.x, p.z, [[0.06, p.y], [0.035, p.y + 10], [0, p.y + 10.05]], detail ? 4 : 6); }
}
// (at either end it goes on into the viaducts of the IC2 and stays up)
const acudeSpan: ToSpan = (way, ground, others) => spanOf(way, ground, 24, 0.06, [way.line[0], way.line.at(-1)!].map((p) => carriedOn(p, others, ground)));
function acude(kit: MeshKit, b: Span, detail: Detail, year: number) {
  // CNPGB, Coimbra1des and the downstream photo of 2 Nov 2023.
  // The nine gates occupy the channel, not the entire length of the road.
  const W = b.W, n = 9, pitch = Math.min(18.4, (b.L - 8) / n), half = 1.5;
  const first = Math.min(8, (b.L - n * pitch) / 2), last = first + n * pitch;
  const at = (s: number, y: number, d: number) => beside(b, s, y, d);
  const slab = 1.05;
  const service = Math.min(21.65, b.deck(first) - 4.5, b.deck(last) - 4.5);
  const crest = Math.min(waterIn(2026) + 0.35, service - 3.3);
  for (let i = 0; i <= n; i++) {
    const s = first + pitch * i, p = b.path.spot(s), top = b.deck(s) - slab;
    const base = Math.min(b.bed(s, half, W / 2 + 1), crest) - 2;
    kit.material = 'concrete';
    // Rectangular lower buttress with sloping downstream nose.
    const corners = (y: number, nose: number) => [[-half, -W / 2], [half, -W / 2], [half, nose], [-half, nose]].map(([a, d]) => at(s + a, y, d));
    kit.loft(corners(base, W / 2 + 1), corners(crest, W / 2 + 1));
    kit.loft(corners(crest, W / 2 + 1), corners(service - 1.6, W / 2 - 2));
    kit.loft(corners(service - 1.6, W / 2 - 2), corners(service, W / 2 - 2), [false, true]);
    // Two rows of round columns with flared heads below the traffic deck.
    for (const k of [-1, 1]) {
      const q = at(s, 0, k * W * 0.31);
      turned(kit, q.x, q.z, [[0.66, service - 0.1], [0.66, top - 1.15], [0.86, top - 0.73], [1.32, top - 0.36], [2.4, top + 0.04]], [12, 8, 5][detail]);
    }
    if (i === n) continue;
    const a = s + half, e = s + pitch - half;
    // Curved sector gate. The top lip stands out from the dark skin.
    kit.material = 'iron';
    for (const k of [-1, 1]) {
      const out = v3(p.nx * k, 0, p.nz * k);
      const gate = (x: number, t: number) => at(x, crest - t * 5, k * 0.12 + 1.6 - 1.45 * t * t);
      for (let j = 0; j < 4; j++) kit.quad(gate(a, j / 4), gate(e, j / 4), gate(e, (j + 1) / 4), gate(a, (j + 1) / 4), out);
      if (k === -1 && detail < 2) for (const x of [a + 0.3, e - 0.3]) {
        kit.beam(gate(x, 0.1), at(x, crest - 1.5, -4.8), 0.33, 0.35, UP);
        kit.beam(gate(x, 0.85), at(x, crest - 1.5, -4.8), 0.33, 0.35, UP);
      }
    }
    if (detail < 2) kit.beam(at(a, crest - 1.5, -4.8), at(e, crest - 1.5, -4.8), 0.35, 0.35, UP);
    kit.beam(at(a, crest, 1.6), at(e, crest, 1.6), 0.42, 0.15, UP);
  }
  kit.material = 'concrete';
  kit.beam(at(first, service - 0.36, 0), at(last, service - 0.36, 0), 6.2, 0.72, UP, [true, true]);
  if (last < b.L - 24) {
    const s = (b.L + last) / 2;
    pier(kit, b, s, 2.4, W * 0.68, b.deck(s) - slab, 'round', detail);
  }
  for (const k of [-1, 1]) {
    const d = k * 2.97;
    kit.material = 'concrete';
    kit.beam(at(first, service - 0.76, d), at(last, service - 0.76, d), 0.42, 0.5, UP, [true, true]);
    kit.material = 'rust';
    bridgeRail(kit, [at(first, service, d), at(last, service, d)], 1.05, detail, { gap: 1.5, rails: [0.45, 1] });
    kit.material = 'iron';
    if (!detail) {
      for (let s = first + 0.45; s < last; s += 0.45) {
        const p = b.path.spot(s);
        for (const w of [-1, 1]) kit.quad(at(s - 0.019, service, d), at(s + 0.019, service, d), at(s + 0.019, service + 1.05, d), at(s - 0.019, service + 1.05, d), v3(p.nx * w, 0, p.nz * w));
      }
      kit.beam(at(first, b.deck(first) - 1.53, d), at(last, b.deck(last) - 1.53, d), 0.22, 0.21, UP);
      for (let s = first; s < last; s += pitch / 4) {
        const p = b.path.spot(s);
        kit.beam(at(s, b.deck(s) - slab, d), at(s, b.deck(s) - 1.53, d), 0.07, 0.07, v3(p.tx, 0, p.tz));
      }
    }
  }
  underside(kit, b, W, -slab, 'concrete', 8);
  slabEdge(kit, b, W, slab, 'concrete', 8);
  roadOn(kit, b, detail, year, W - 0.02, 8);
  kit.material = 'ironWhite';
  for (const k of [-1, 1]) bridgeRail(kit, b.path.cuts(0, b.L, 8).map(s => at(s, b.deck(s) + 0.13, k * (W / 2 - 0.2))), 1, detail, { gap: 3, rails: [0.48, 1] });
  roadLamps(kit, b, detail, true);
}
// (its eastern end goes on into the viaduct of Avenida Mendes Silva)
const rainhaSpan: ToSpan = (way, ground, others) => spanOf(way, ground, 28, 0.04, [way.line[0], way.line.at(-1)!].map((p) => carriedOn(p, others, ground)));
/** Lampposts beside the road. Rainha Santa has slim white poles with
 * projecting turquoise arms, the weir has dark right-angle brackets. */
function roadLamps(kit: MeshKit, b: Span, detail: Detail, weir: boolean) {
  if (detail === 2) return;
  const n = Math.round(b.L / (weir ? 23 : 29));
  for (let i = 0; i < n; i++) for (const k of [-1, 1]) {
    const s = b.L * (i + 0.5) / n, d = k * (b.W / 2 - (weir ? 0.55 : 1.65));
    const at = (u: number, y: number) => beside(b, s, b.deck(s) + y, d - k * u);
    const p = b.path.spot(s), h = weir ? 8.5 : 10.2;
    kit.material = weir ? 'iron' : 'ironWhite';
    kit.beam(at(0, 0), at(0, h + (weir ? 0.08 : 0.92)), 0.13, 0.13, v3(p.tx, 0, p.tz), [false, true]);
    if (!weir) kit.material = 'bridgeTeal';
    kit.beam(at(weir ? 0 : -0.85, h), at(1.3, h), 0.09, 0.09, UP);
    kit.beam(at(1, h), at(1.7, h), 0.34, 0.17, UP, [true, true]);
  }
}

// LNEC 49P016, Figs. 1–3. The town line includes both approaches.
// Centre the measured spans in it, leaving the excess on the approaches.
function rainhaStations(L: number) {
  const scale = Math.min(1, L / 330.3), a = (L - 327.23 * scale) / 2;
  return [0, 45.3, 231.3, 281.93, 327.23].map(s => a + scale * s);
}

function rainha(kit: MeshKit, b: Span, detail: Detail, year: number) {
  const W = Math.max(16, b.W), supports = rainhaStations(b.L), [anchor, mast, far] = supports;
  const y = b.deck(mast), H = 68.5, lean = Math.tan(8 * Math.PI / 180);
  const p = b.path.spot(mast), normal = v3(p.nx, 0, p.nz);
  const at = (s: number, h: number, d: number) => beside(b, s, b.deck(s) + h, d);
  const tower = (h: number, a: number, d: number) => v3(p.x + p.tx * (a - lean * h) + p.nx * d, y + h, p.z + p.tz * (a - lean * h) + p.nz * d);
  kit.material = 'concrete';
  for (const s of supports) {
    const base = b.deck(s) - 3.7;
    pier(kit, b, s, s === mast ? 5 : 2.2, 11.5, base, 'flat', detail);
  }
  kit.material = 'ironWhite';
  const ring = (h: number, a: number, d: number) => [tower(h, -a, -d), tower(h, a, -d), tower(h, a, d), tower(h, -a, d)];
  kit.loft(ring(-3.7, 2.6, 1.45), ring(H, 1.2, 0.98), [false, true]);
  for (const k of [-1, 1]) {
    kit.beam(tower(35, 0, k * 1.23), tower(H + 0.35, 0, k * 0.98), 2.45, 0.16, normal, [false, true]);
  }

  // Nineteen pairs over the channel and nine pairs of backstays.
  // Lower sleeves and anchorage blocks after the August 2024 photographs.
  for (const k of [-1, 1]) {
    const d = k * (W / 2 + 3.7);
    kit.material = 'concrete';
    kit.beam(at(anchor, -2.9, d), beside(b, anchor, b.bed(anchor, 5, 1.8, d) - 2, d), 9, 3.6, normal, [true, true]);
    const stay = (head: V3, foot: V3) => {
      kit.material = 'ironWhite';
      kit.beam(head, foot, 0.155, 0.155, normal);
      if (detail < 2) {
        kit.material = 'bridgeTeal';
        kit.beam(foot, foot.clone().lerp(head, 3.2 / head.distanceTo(foot)), 0.29, 0.29, normal, [false, true]);
      }
    };
    for (let i = 0; i < 19; i += detail === 2 ? 2 : 1) {
      const t = i / 18, s = mast + (far - mast) * (0.105 + 0.83 * t);
      stay(tower(35 + 29 * t, 1, k * 0.32), at(s, 0.24, k * 0.32));
    }
    for (let i = 0; i < 9; i += detail === 2 ? 2 : 1) {
      stay(tower(35 + 29 * i / 8, -1, k * 0.62), at(anchor + 3.6 - i * 0.9, -3.1, d));
    }
  }

  // Continuous lower slab, 11.50 m across. Triangular steel webs
  // connect it to the upper roadway. Do not put piers in the main span.
  const stations = [0, ...supports, b.L];
  for (let j = 1; j < stations.length; j++) {
    const ss = b.path.cuts(stations[j - 1], stations[j], [3.75, 7.5, 15][detail]);
    for (let i = 1; i < ss.length; i++) {
      const s = ss[i - 1], t = ss[i], mid = (s + t) / 2;
      kit.material = 'concrete';
      kit.quad(at(s, -3.7, -5.75), at(t, -3.7, -5.75), at(t, -3.7, 5.75), at(s, -3.7, 5.75), DOWN);
      kit.quad(at(s, -3.32, -5.75), at(t, -3.32, -5.75), at(t, -3.32, 5.75), at(s, -3.32, 5.75), UP);
      for (const k of [-1, 1]) {
        kit.material = 'concrete';
        const d = k * 5.75;
        kit.quad(at(s, -3.7, d), at(t, -3.7, d), at(t, -3.32, d), at(s, -3.32, d), normal.clone().multiplyScalar(k));
        if (j === 2) {
          kit.quad(at(s, -3.32, d), at(t, -3.32, d), at(t, -0.33, d), at(s, -0.33, d), normal.clone().multiplyScalar(k));
          kit.beam(at(s, -3.35, d), at(s, -0.34, k * (W / 2 - 1)), 0.32, 0.38, UP);
        } else {
          kit.material = 'bridgeTeal';
          for (const q of [s, t]) kit.beam(at(mid, -3.42, k * 5.54), at(q, -0.27, k * (W / 2 - 2.8)), 0.23, 0.23, UP);
        }
      }
    }
  }
  underside(kit, b, W, -0.35, 'concrete', 8);
  slabEdge(kit, b, W, 0.35, 'concrete', 8);
  const width = W - 0.02;
  ribbon(kit, b.path, stripsOf({ ...pavingOf(b.way, year), side: 1.85 }, width, detail), 0, b.L, 6, s => b.deck(s) + 0.02, 0.2, seedOf(b.way.id));
  const ss = b.path.cuts(0, b.L, 10);
  for (let i = 1; i < ss.length; i++) {
    const s = ss[i - 1], t = ss[i];
    kit.material = 'concrete';
    kit.beam(at(s, 0.16, 0), at(t, 0.16, 0), 1.52, 0.36, UP);
    for (const k of [-1, 1]) {
      const edge = k * (W / 2 - 0.22), curb = k * (W / 2 - 1.85);
      kit.material = 'bridgeTeal';
      for (const h of detail ? [1.32] : [0.55, 0.92, 1.32]) kit.beam(at(s, h, edge), at(t, h, edge), 0.09, 0.09, UP);
      for (const q of detail ? [s] : [s, (s + t) / 2]) kit.beam(at(q, 0.1, edge), at(q, 1.32, edge), 0.09, 0.09, normal);
      if (i === ss.length - 1) kit.beam(at(t, 0.1, edge), at(t, 1.32, edge), 0.09, 0.09, normal);
      if (!detail && (i === 1 || i === ss.length - 1)) {
        const q = i === 1 ? s : t;
        kit.beam(at(q, 0.12, edge), at(q, 0.24, edge), 0.24, 0.19, normal, [false, true]);
      }
      if (detail === 2) continue;
      kit.material = 'iron';
      for (const d of [k * 0.8, curb]) {
        kit.beam(at(s, 0.54, d), at(t, 0.54, d), 0.11, 0.24, UP);
        kit.beam(at(s, 0.06, d), at(s, 0.53, d), 0.1, 0.09, normal);
      }
      kit.material = 'white';
      for (const f of [0, 1, 2, 3]) {
        const d = mix(k * 1.18, curb - k * 0.36, f / 3), e = f === 0 || f === 3 ? t : (s + t) / 2;
        kit.quad(at(s, 0.045, d - 0.06), at(e, 0.045, d - 0.06), at(e, 0.045, d + 0.06), at(s, 0.045, d + 0.06), UP);
      }
    }
  }
  roadLamps(kit, b, detail, false);
}
const pedroInesSpan: ToSpan = (way, ground) => {
  // The mapped line ends in the channel. Fit the documented length along
  // its axis between the two dry banks (estimated landings in the town grid).
  if (way.id === 'ponte-pedro-e-ines') {
    const scale = 274.5 / Math.hypot(257, 94);
    way = { ...way, line: [[150, 1118], [150 - 257 * scale, 1118 + 94 * scale]] };
  }
  const flat = spanOf(way, ground, null), { L } = flat, { centre, scale } = pedroLayout(L);
  const a = flat.deck(0), e = flat.deck(L), top = Math.max(a, e, waterIn(2026) + 8);
  // Fit the two straight ramps to the actual landings, rounding the crest.
  const ramp = (d: number, run: number, land: number) => {
    const radius = 12 * scale;
    const drop = d < radius ? d * d / (2 * radius) : d - radius / 2;
    return mix(top, land, drop / (run - radius / 2));
  };
  return { ...flat, deck: (s) => s < centre ? ramp(centre - s, centre, a) : ramp(s - centre, L - centre, e) };
};
// Adão da Fonseca et al., pp. 3–4. The 6 m counterspan is on the
// city side. The centre of the 110 m arch is not halfway along the walk.
function pedroLayout(L: number) {
  const scale = L / 274.5, centre = 125 * scale;
  const edge = (s: number, side: number) => {
    const t = clamp((side * (s - centre) + 12 * scale) / (6 * scale), 0, 1);
    // The walkable edge follows the same chords as the glass and fascia.
    const n = Math.ceil(6 * scale / 0.75 - 0.01), i = Math.floor(t * n);
    const smooth = (x: number) => x * x * (3 - 2 * x);
    return side * 4 * mix(smooth(i / n), smooth((i + 1) / n), t * n - i);
  };
  return { scale, centre, edge };
}

function pedroInes(kit: MeshKit, b: Span, detail: Detail) {
  const { L } = b, { scale, centre, edge } = pedroLayout(L);
  const stations = [0, 6, 70, 113, 119, 131, 137, 180, 244, 274.5].map(x => x * scale);
  const tones = ['hotelGlass', 'yellow', 'green', 'rose'];
  // Coimbra 2021 (55, 56). Irregular laminated glass above a pale
  // shoe, with a continuous dark handrail. The colour sequence is inferred.
  for (let section = 1; section < stations.length; section++) {
    const ss = b.path.cuts(stations[section - 1], stations[section], section === 4 || section === 6 ? 0.75 : [4.5, 6, 12][detail]);
    for (let i = 1; i < ss.length; i++) {
      const a = ss[i - 1], e = ss[i], m = b.path.spot((a + e) / 2);
      const at = (s: number, y: number, side: number, inset = 0) => beside(b, s, b.deck(s) + y, edge(s, side) - side * inset);
      // Board joints share the surface, so they cannot flicker above it.
      const boards = detail ? 1 : Math.ceil((e - a) / 0.44);
      for (let j = 0; j < boards; j++) {
        const s = a + (e - a) * j / boards, t = a + (e - a) * (j + 1) / boards;
        const seam = detail ? t : t - 0.016;
        kit.material = 'timber';
        kit.quad(at(s, 0, -1), at(seam, 0, -1), at(seam, 0, 1), at(s, 0, 1), UP);
        if (!detail) {
          kit.material = 'timberWorn';
          kit.quad(at(seam, 0, -1), at(t, 0, -1), at(t, 0, 1), at(seam, 0, 1), UP);
        }
      }
      kit.material = 'ironWhite';
      kit.quad(at(a, -0.9, -1, 0.65), at(e, -0.9, -1, 0.65), at(e, -0.9, 1, 0.65), at(a, -0.9, 1, 0.65), DOWN);
      for (const k of [-1, 1]) {
        const out = v3(m.nx * k, 0, m.nz * k);
        kit.material = 'ironWhite';
        kit.quad(at(a, -0.9, k, 0.65), at(e, -0.9, k, 0.65), at(e, 0.02, k), at(a, 0.02, k), out);
        if (detail === 2) continue;
        const rail = (s: number, y: number) => at(s, y, k, 0.055);
        kit.beam(rail(a, 0.05), rail(e, 0.05), 0.13, 0.1, UP);
        kit.material = 'timberDark';
        const ends: [boolean, boolean] = [a === 0, e === L];
        kit.beam(rail(a, 1.16), rail(e, 1.16), 0.11, 0.08, UP, ends);
        if (!detail) for (const q of [a, e]) if (q === 0 || q === L) {
          kit.material = 'ironWhite';
          kit.beam(rail(q, 0.03), rail(q, 1.13), 0.08, 0.075, out);
          kit.material = 'iron';
          for (const y of [0.12, 1.08]) kit.beam(rail(q, y - 0.04), rail(q, y + 0.04), 0.12, 0.13, out, [true, true]);
        }
        const count = detail ? 1 : Math.ceil((e - a) / 1.55);
        for (let j = 0; j < count; j++) {
          const s = a + (e - a) * j / count, t = a + (e - a) * (j + 1) / count;
          const index = Math.floor(a * 2) + j + (k === 1 ? 2 : 0);
          const lo = [0.26, 0.92, 0.54, 0.74][index % 4], hi = [0.92, 0.54, 0.74, 0.26][index % 4];
          // Linear interpolation keeps the pane corners on the two rails at the curves.
          const pane = (x: number, y: number) => rail(a, y).lerp(rail(e, y), (x - a) / (e - a));
          for (const face of [out, out.clone().negate()]) {
            kit.material = tones[index % 4];
            kit.quad(pane(s, 0.09), pane(t, 0.09), pane(t, hi - 0.014), pane(s, lo - 0.014), face);
            kit.material = tones[(index + 1) % 4];
            kit.quad(pane(s, lo + 0.014), pane(t, hi + 0.014), pane(t, 1.14), pane(s, 1.14), face);
            if (!detail) {
              kit.material = 'ironWhite';
              kit.quad(pane(s, lo - 0.014), pane(t, hi - 0.014), pane(t, hi + 0.014), pane(s, lo + 0.014), face);
              const stile = (x: number, y: number) => pane(s + x, y).addScaledVector(face, 0.008);
              kit.quad(stile(-0.02, 0.08), stile(0.02, 0.08), stile(0.02, 1.14), stile(-0.02, 1.14), face);
              const clip = (x: number, h: number) => pane(s + x, lo + h).addScaledVector(face, 0.014);
              kit.quad(clip(-0.05, 0), clip(0, -0.05), clip(0.05, 0), clip(0, 0.05), face);
            }
          }
        }
      }
    }
  }
  kit.material = 'ironWhite';
  // The arms meet in a V at the water, above short concrete footings.
  for (const sign of [-1, 1]) {
    const start = centre + sign * 55 * scale, spring = Math.min(b.bed(start) + 0.3, b.deck(start) - 2);
    for (const central of [true, false]) {
      const n = [16, 9, 6][detail], end = central ? centre : start + sign * 36 * scale;
      const rib = (t: number) => {
        const s = start + (end - start) * t;
        const u = sign * 2 * (central ? 1 - t ** 3 : 1);
        const crown = b.deck(end) - 1.04;
        return beside(b, s, spring + (crown - spring) * t * (2 - t), u);
      };
      for (let i = 0; i < n; i++) kit.beam(rib(i / n), rib((i + 1) / n), 1.35, 1.8, UP);
    }
    kit.material = 'concrete';
    pier(kit, b, start, 3.2, 3.6, spring, 'round', detail, 0, sign * 2);
    kit.material = 'ironWhite';
  }
  // Counterspan on the city side and the support by the rowing channel.
  kit.material = 'concrete';
  for (const [s, offset] of [[6 * scale, -2], [244 * scale, 2]]) {
    pier(kit, b, s, 1.4, 3.3, b.deck(s) - 0.9, 'round', detail, 0, offset);
  }
}
/** Only legacy bridges infer the structure from the construction date. */
const concreteDeck = (way: Street) => way.bridgeStyle ? way.bridgeStyle === 'concrete-deck' : way.from >= 1875;
const smallSpan: ToSpan = (way, ground, others) => {
  if (concreteDeck(way)) return spanOf(way, ground, null);
  // over a brook: a man's height over its bed and a step over the higher bank; carts went over it, so the way up is long and easy
  const path = pathOf(way.line), [a, m, b] = [0, 0.5, 1].map((t) => { const p = path.spot(path.length * t); return ground(p.x, p.z); });
  const span = levelSpan(way, ground, Math.max(m + 2.6, Math.max(a, b) + 0.7), [0.1, 0.1], others);
  return { ...span, ...fitBrookBanks(span.path, ground, span.deck) };
};
function small(kit: MeshKit, b: Span, detail: Detail, year: number) {
  const { L, W, way } = b;
  if (!concreteDeck(way)) {
    const l = b.to - b.from, n = Math.max(1, Math.round(l / 9)), a = Math.min(2.5, l * 0.14), thick = n > 1 ? 1.8 : 0.6;
    arched(kit, b, alike(b, b.from + a, b.to - a, n, thick, 0.55), { face: way.from < 500 ? 'wallFoot' : 'wallRough', trim: 'stoneOld', nose: { thick } }, detail, year);
    parapets(kit, b, 0, L, 4, 0.8, 0.35, detail);
    const clear = W - 2 * (0.35 - PARAPET_OVERHANG);
    if (!detail && year <= 650 && way.id === 'via-olisipo-bracara--20-ponte') coursedDeck(kit, b, clear, 0, L, year);
    else roadOn(kit, b, detail, year, clear, 2.5);
    return;
  }
  const n = Math.max(1, Math.round(L / 18));
  for (let i = 1; i < n; i++) { kit.material = 'concrete'; pier(kit, b, L * i / n, 1, W * 0.8, b.deck(L * i / n) - 1.2, 'flat', detail); }
  haunched(kit, b, [0, L], [-W * 0.3, W * 0.3], 0.5, [0.95, 0.95], 'concrete', 2); underside(kit, b, W, -0.3, 'concrete', 10); slabEdge(kit, b, W, 0.3, 'concrete', 10); roadOn(kit, b, detail, year, W - 0.02, 6);
  kit.material = 'iron'; for (const k of [-1, 1]) bridgeRail(kit, b.path.cuts(0, L, 6).map((s) => beside(b, s, b.deck(s) + 0.13, k * (W / 2 - 0.15))), 1, detail);
}
type BridgeBuilder = { span: ToSpan; draw: (kit: MeshKit, b: Span, detail: Detail, year: number) => void };
const bridges: Record<ReturnType<typeof coimbraBridge>, BridgeBuilder> = {
  viaduct: { span: viaductSpan, draw: viaduct },
  portela: { span: viaductSpan, draw: portela },
  acude: { span: acudeSpan, draw: acude },
  pedroInes: { span: pedroInesSpan, draw: pedroInes },
  rainha: { span: rainhaSpan, draw: rainha },
  small: { span: smallSpan, draw: small },
  roman: { span: romanSpan, draw: roman },
  afonsine: { span: afonsineSpan, draw: afonsine },
  manueline: { span: manuelineSpan, draw: manueline },
  iron: { span: ironSpan, draw: iron },
  santaClara: { span: santaClaraSpan, draw: santaClara },
};

export function bridgeKind(way: Pick<Street, 'id' | 'from' | 'line'>): BridgeBuilder {
  return bridges[way.id.startsWith('local/') ? 'small' : coimbraBridge(way)];
}
/** Width from the deck edge to the kerb, including the slab margin. */
function bridgeWalk(b: Span, year: number) {
  const { draw } = bridgeKind(b.way);
  if (draw === santaClara) return Math.min(3, b.W / 6) + 0.01;
  if (draw === rainha) return 1.86;
  if (draw === acude || (draw === small && concreteDeck(b.way))) {
    const side = deckPaving(b.way, b.W - 0.02, year).side;
    if (side) return side + 0.01;
  }
  return 0;
}
/** Short transitions to the bank. Distances are fits to the model terrain.
 * At a continuing viaduct only overlap the slabs, leaving the space below open. */
function approaches(b: Span, ground: Ground, year: number, others?: readonly Street[]) {
  const { id } = b.way;
  if (isViaduct(id) && id !== 'viaduto-da-ponte-da-portela') return [];
  const draw = bridgeKind(b.way).draw, foot = draw === pedroInes;
  // (on the square of 1954, which slopes across, the roadway runs out farther)
  const met = id === 'ponte-de-santa-clara' && (others ?? []).some((o) => o.id === 'largo-da-portagem' && o.from === 1954);
  if (met) ground = squareLand(ground);
  return [0, b.L].map((s) => {
    const turn = !s && draw === manueline && hasToll(b, year);
    const origin = turn ? b.from - TOLL.deep - TOLL.exit : s, q = b.path.spot(origin);
    const p = turn ? { x: q.x + (TOLL.offset - TOLL.half) * q.nx, z: q.z + (TOLL.offset - TOLL.half) * q.nz,
      tx: q.nx, tz: q.nz, nx: -q.tx, nz: -q.tz } : q;
    const k = s ? 1 : -1, half = turn ? TOLL.door : foot ? 2 : b.half(s), offset = foot ? k * half : 0;
    const raised = (id === 'ponte-acude' || id === 'ponte-rainha-santa-isabel') && carriedOn([p.x, p.z], others, ground) !== null;
    const length = raised ? (!s && id === 'ponte-acude' ? 10 : 2)
      : s && id === 'ponte-ferroviaria-da-portela' ? 56
      : s && id === 'ponte-de-santa-clara' ? 38 : met && !s ? 7 : BANK_RUN;
    const at = (d: number, u: number, y: number) => v3(p.x + k * d * p.tx + (offset + u) * p.nx, y, p.z + k * d * p.tz + (offset + u) * p.nz);
    const top = b.deck(turn ? b.from : s) + (foot ? 0 : 0.02);
    // At Santa Clara the street finishes above the bare terrain. Match
    // its crossfall across the apron and use this profile for the eye too.
    const street = id === 'ponte-de-santa-clara' && others?.find(o =>
      (s ? /^avenida-joao-das-regras(-1960)?$/ : /^rotunda-da-portagem$/).test(o.id));
    const path = street && courseOf(street);
    const walk = id === 'ponte-de-santa-clara' && !s && santaClaraMouth(b.L) ? 0 : bridgeWalk(b, year);
    const pavement = street ? pavingOf(street, year).side ?? 0 : 0;
    const grade = street && streetGrade(street, ground, street.width / 2 - pavement);
    // The west landing continues into a narrower street, offset from
    // the bridge axis. Bring BOTH kerbs and both railings onto it.
    const tip = at(length, 0, 0);
    const near = path && path.nearest([tip.x, tip.z]);
    const qEnd = street && path && near && s && near.away < 2 && pavement ? path.spot(near.s) : null;
    const shift = qEnd ? (qEnd.x - tip.x) * p.nx + (qEnd.z - tip.z) * p.nz : 0;
    const width = qEnd && street ? street.width / 2 : half;
    const section = (d: number) => {
      // Complete the taper before the street pavement rises through
      // the approach. Follow the actual avenue axis on the shared run.
      const t = qEnd ? clamp((d - length + 19) / 13, 0, 1) : 0;
      const along = qEnd ? p.tx * qEnd.tx + p.tz * qEnd.tz : 0;
      const skew = qEnd && Math.abs(along) > 0.9 ? (qEnd.tx * p.nx + qEnd.tz * p.nz) / along : 0;
      const edge = mix(half, width, t);
      return { centre: (shift + skew * (d - length)) * t, edge, kerb: edge - mix(walk, pavement, t) };
    };
    const height = (d: number, u: number) => {
      const lip = !s && id === 'ponte-afonsina' ? b.deck(0, u) + 0.02 : top;
      if (raised || d <= 0) return lip;
      // Follow each longitudinal strip to the corresponding point on
      // the final cross-section, including the outer edge of the walk.
      const strip = section(d);
      const end = at(length, qEnd ? shift + (u - strip.centre) * width / strip.edge : u, 0), t = d / length;
      const bank = ground(end.x, end.z);
      if (street && path && grade) {
        const { s, away } = path.nearest([end.x, end.z]), q = path.spot(s);
        const u = (end.x - q.x) * q.nx + (end.z - q.z) * q.nz;
        const up = liftOf(street, 0);
        const h = grade(s, u, end.x, end.z) + up;
        // The uphill edge follows the same banked pavement as street().
        const shoulder = qEnd ? Math.max(0, away - width + pavement) : 0;
        const level = Math.max(h, Math.min(bank + up - 0.04, h + shoulder * 0.14));
        const fade = clamp((street.width / 2 + 3 - away) / 3, 0, 1);
        return mix(top, mix(bank, Math.max(level - 0.012, bank), fade), t);
      }
      const ramp = lip + (bank - lip) * t;
      if (!s && (id === 'ponte-romana' || id === 'ponte-afonsina')) {
        const q = at(d, u, 0);
        return Math.max(ramp, ground(q.x, q.z) + 0.055 * (1 - t));
      }
      if (!turn) return ramp;
      // The Rossio rises unevenly beside the chapel. Keep the dressed landing
      // above the bank, using the same profile when walking and when drawing it.
      const q = at(d, u, 0);
      return Math.max(ramp, ground(q.x, q.z) + 0.095 * Math.min(1, d * 2));
    };
    // Continue a raised walk onto a matching pavement. Taper at a bare bank.
    const lift = (d: number) => qEnd ? 0.13 : 0.13 * clamp((length - d) / Math.min(length, 4), 0, 1);
    return { p, k, half, offset, length, at, height, raised, foot, top, turn, walk, lift, section };
  });
}

function drawApproaches(kit: MeshKit, b: Span, ground: Ground, detail: Detail, year: number, others?: readonly Street[]) {
  portagemWalk(b, ground, year, others, detail)?.draw(kit);
  for (const { p, k, half, length, at, height, raised, foot, top, turn, walk, lift, section } of approaches(b, ground, year, others)) {
    const boards = foot && !detail;
    const n = boards ? 1 : Math.ceil(half);
    const earlyBank = k < 0 && (b.way.id === 'ponte-romana' || b.way.id === 'ponte-afonsina');
    const rows = Math.ceil(turn ? length * 4 : earlyBank ? length : boards ? length / 0.44 : length / 3);
    const distances = Array.from({ length: rows + 1 }, (_, i) => length * i / rows);
    if (boards) {
      // Continue the narrow deck joints right through the landing.
      for (let i = rows; i > 0; i--) distances.splice(i, 0, distances[i] - 0.016);
    }
    if (walk && detail < 2 && length > 4 && !distances.includes(length - 4)) {
      distances.push(length - 4);
      distances.sort((a, b) => a - b);
    }
    const { id } = b.way;
    const paving = pavingOf(b.way, year);
    const stone = b.way.bridgeStyle ? !concreteDeck(b.way) : b.way.from < 1950 || isPortela(id);
    const surface = foot ? 'timber' : id === 'ponte-ferroviaria-da-portela' && year < 2010 ? 'gravel'
      : id === 'ponte-da-portela-1873' || id === 'ponte-de-ferro' || (id === 'ponte-manuelina' && year === 1570) ? 'gravel'
      : isPortela(id) ? 'asphalt' : paving.way;
    const wall = stone ? 'wallDressed' : 'concrete';
    const kerb = detail === 2 ? 0 : walk;
    const cols = 2 * n + (kerb ? 6 : 0);
    const row = (d: number) => {
      const cross = section(d), road = kerb ? cross.kerb : cross.edge;
      const us = Array.from({ length: 2 * n + 1 }, (_, j) => road * (j / n - 1));
      if (kerb) {
        // Duplicate the two kerb lines for the vertical risers.
        us.unshift(-cross.edge, -road - 0.2, -road);
        us.push(road, road + 0.2, cross.edge);
      }
      return us.map((x, j) => {
        const u = cross.centre + x;
        const high = kerb && (j < 3 || j > cols - 3) ? lift(d) : 0;
        const point = at(d, u, height(d, u) + high);
        const low = raised ? top - 0.45 : Math.min(point.y, ground(point.x, point.z, 'foundation')) - 1;
        return { point, base: at(d, u, low) };
      });
    };
    let last = row(0);
    for (let i = 1; i < distances.length; i++) {
      const next = row(distances[i]);
      for (let j = 0; j < cols; j++) {
        const a = last[j], c = last[j + 1], e = next[j], f = next[j + 1];
        const band = Math.min(j, cols - 1 - j);
        if (kerb && band === 2) {
          kit.material = paving.kerb ?? 'stone';
          const side = j < cols / 2 ? 1 : -1;
          kit.quad(a.point, e.point, f.point, c.point, v3(side * p.nx, 0, side * p.nz));
          continue;
        }
        kit.material = kerb && band < 2 ? (band ? paving.kerb ?? 'stone' : paving.walk ?? 'marble')
          : boards && i % 2 === 0 ? 'timberWorn' : surface;
        kit.quad(a.point, e.point, f.point, c.point, UP);
        kit.material = wall;
        if (raised) kit.quad(a.base, e.base, f.base, c.base, DOWN);
        if (i === 1) kit.quad(a.base, c.base, c.point, a.point, v3(-k * p.tx, 0, -k * p.tz));
        if (i === distances.length - 1) kit.quad(e.base, f.base, f.point, e.point, v3(k * p.tx, 0, k * p.tz));
      }
      kit.material = wall;
      for (const j of [0, cols]) {
        const side = j ? 1 : -1;
        kit.quad(last[j].base, next[j].base, next[j].point, last[j].point, v3(side * p.nx, 0, side * p.nz));
      }
      last = next;
    }
    // The branch already reaches the city end. Carry the track across
    // the opposite approach, using the same grade as its gravel surface.
    if (id === 'ponte-ferroviaria-da-portela' && k === 1 && year < 2010 && detail < 2) {
      const end = at(length, 0, 0);
      const track = pathOf([[p.x, p.z], [end.x, end.z]]);
      rails(kit, track, (x, z) => height(clamp((x - p.x) * p.tx + (z - p.z) * p.tz, 0, length), 0), detail);
    }
    if (b.way.id === 'ponte-de-santa-clara' && k === 1 && detail < 2) {
      kit.material = 'white';
      for (const side of [-1, 1]) {
        // round the outer edge of the block that carries the slabs, then along the avenue
        const along = (d: number) => { const cross = section(d), u = cross.centre + side * (cross.edge - 0.2); return at(d, u, height(d, u) + lift(d) - 0.02); };
        const { to, out } = BANK, far = to - LENGTH, rail = [0, far].map(d => at(d, side * (out - 0.2), WALK - 0.02)).concat(along(far), distances.filter(d => d > far + 0.1).map(along));
        bridgeRail(kit, rail, 1.05, detail, { gap: detail ? 6 : 1.05, rails: [0.08, 1] });
      }
    }
  }
}

/** The height of a bridge's roadway at a place, for whoever walks over it: null beside it. It goes on over the land at both ends, till it meets the street. */
export function deckOf(way: Street, ground: Ground, others?: readonly Street[], year = 2026): (x: number, z: number) => number | null {
  const b = bridgeKind(way).span(way, ground, others), round = bridgeKind(way).draw === manueline ? b.from + MANUELINE.O : null;
  const walk = portagemWalk(b, ground, year, others);
  const ends = approaches(b, ground, year, others), footway = ends[0]?.foot ? pedroLayout(b.L) : null;
  return (x, z) => {
    const ramp = walk?.floor(x, z);
    if (ramp != null) return ramp;
    const { s, away } = b.path.nearest([x, z]);
    if (ends[0]?.turn && s <= b.from) {
      const { p, height, length, half, top } = ends[0];
      const d = (p.x - x) * p.tx + (p.z - z) * p.tz, u = (x - p.x) * p.nx + (z - p.z) * p.nz;
      if (d >= 0) return d <= length && Math.abs(u) <= half ? height(d, u) : null;
      return d >= -2 * TOLL.half && Math.abs(u + TOLL.exit) <= TOLL.deep ? top : null;
    }
    if (ends.length && (s < 1e-6 || s > b.L - 1e-6)) {
      const { p, k, offset, section, height, length, walk, lift } = ends[s < 1e-6 ? 0 : 1];
      const d = k * ((x - p.x) * p.tx + (z - p.z) * p.tz), u = (x - p.x) * p.nx + (z - p.z) * p.nz - offset;
      if (d > 0) {
        const cross = section(d), away = Math.abs(u - cross.centre);
        return d <= length && away <= cross.edge + 1e-6
          ? height(d, u) + (walk && away >= cross.kerb ? lift(d) : 0) : null;
      }
    }
    if (footway) {
      const p = b.path.spot(s), u = (x - p.x) * p.nx + (z - p.z) * p.nz;
      return u >= footway.edge(s, -1) - 1e-6 && u <= footway.edge(s, 1) + 1e-6 ? b.deck(s) : null;
    }
    if (away <= b.half(s)) {
      const romanWall = way.id === 'ponte-romana' ? 0.45 : way.id === 'via-olisipo-bracara--20-ponte' ? 0.35 : 0;
      if (year < 500 && romanWall && away >= b.half(s) - (romanWall - PARAPET_OVERHANG) - 0.32) {
        return b.deck(s) + 0.02 + romanKerb(b, s);
      }
      if (way.id === 'ponte-afonsina' && s < b.from) {
        const p = b.path.spot(s);
        return b.deck(s, (x - p.x) * p.nx + (z - p.z) * p.nz) + 0.02;
      }
      const clara = way.id === 'ponte-de-santa-clara', walk = ends[clara ? 1 : 0]?.walk;
      return b.deck(s) + 0.02 + (walk && !(clara && s < santaClaraMouth(b.L)) && away >= b.half(s) - walk ? 0.13 : 0);
    }
    if (round === null) return null;
    const p = b.path.spot(round), dx = x - p.x, dz = z - p.z, y = b.deck(round);
    if (Math.hypot(dx, dz) <= MANUELINE.R) return y + 0.02;
    if (Math.abs(dx * p.tx + dz * p.tz) > MANUELINE.ramp) return null;
    const run = Math.abs(dx * p.nx + dz * p.nz) - MANUELINE.R;
    if (run <= 0) return y + 0.02;
    const fall = y - b.bed(round) + 0.6;
    return run * MANUELINE.grade <= fall ? y + 0.02 - run * MANUELINE.grade * (1 + 0.02 / fall) : null;
  };
}

/**
 * A street, stair, square or bridge, in metres from the forum; heights over the sea. `others`: the ways it may meet; given them, pavements and kerbs
 * leave off where another roadway comes in, what lies under a greater way is not drawn, only ends that meet something are rounded, and a bridge goes on along the road it leads to.
 */
export function buildWay(kit: MeshKit, way: Street, ground: Ground, detail: Detail, year: number, others?: readonly Street[], quarters?: Town['quarters']) {
  const plan = others && pavingsOf(others, year, quarters);
  if (way.line.length < 2) return;
  if (way.id === 'largo-da-portagem' && way.from === 1954) ground = squareLand(ground);
  // (the lane about the lawn is a part of the square: drawn as a street, level across, it would stand in steps on the slope)
  if (way.id === 'praca-joao-paulo-ii' && year >= 1990) return;
  if (way.id === 'arcos-do-jardim') ground = arcosLand(ground);
  ground = anteroBed(navarroBed(beiraBed(velhaBed(almeidaBed(ground, year, way.id), year, way.id), year, way.id), year), year);
  walkEdge(kit, way.id, ground, year, detail); anteroEdge(kit, way.id, ground, year, detail);
  if (year === 1873 && way.id === 'alameda-do-jardim-botanico-1790') santaAnaClose(kit, ground, detail);
  if (year === 1570 || year === 1500) besideIn1570(kit, way, ground, detail, year);
  if (way.kind === 'bridge') { const { span, draw } = bridgeKind(way); const b = span(way, ground, others); draw(kit, b, detail, year); drawApproaches(kit, b, ground, detail, year, others); }
  else if (way.kind === 'square') {
    const halves = halvesOf(way.id, ground, year), velha = way.id === 'largo-da-se-velha' && year >= 1960;
    if (halves) for (const half of halves) square(kit, { ...way, line: half.line }, half.ground, detail, year); else square(kit, velha ? { ...way, line: velhaRing(way.line, year) } : way.id === 'arcos-do-jardim' ? { ...way, line: arcosRing(way.line) } : way, ground, detail, year);
    if (year === 1395 && way.id === 'praca-do-comercio-1377')
      feira1395(kit, bedOf(ground, liftOf(way, detail), detail ? 8 : 4), detail);
    if (way.id === 'praca-do-comercio-1500' && year < 1700) pracaWalks(kit, bedOf(ground, liftOf(way, detail), detail ? 8 : 4), detail);
    if (way.id === 'praca-8-de-maio' && year < 1858) sansaoLines(kit, way.line, bedOf(ground, liftOf(way, detail), [4, 8, 20][detail]), detail);
    if (way.id === 'largo-da-porta-ferrea') { const bed = bedOf(ground, liftOf(way, detail), [4, 8, 20][detail]); portaFerreaPaving(kit, bed, detail, year); portaFerreaLamps(kit, bed, detail, year); }
    if (velha) { const bed = bedOf(ground, liftOf(way, detail), [2, 2, 20][detail]), { way: paving } = pavingOf(way, year); velhaFootway(kit, bed, paving, year, detail); if (year === 2026) velhaTerrace(kit, bed, detail, paving); }
    if (way.id === 'largo-da-feira-dos-estudantes' && year >= 1956) seNovaPaving(kit, bedOf(ground, liftOf(way, detail), [4, 8, 20][detail]), detail);
    if (year === 1000) for (const w of WELLS) if (w.id === way.id) well(kit, bedOf(ground, liftOf(way, detail), detail ? 8 : 4), w.at, detail);
    if (year === 100 && way.id === 'forum-front-square' && detail < 2) forumBenches(kit, bedOf(ground, liftOf(way, detail), detail ? 8 : 4));
    if (way.id === 'arcos-do-jardim') arcosPaving(kit, bedOf(ground, liftOf(way, detail), [4, 8, 20][detail]), detail);
    if (way.id === 'largo-dom-dinis') dinisPaving(kit, bedOf(ground, liftOf(way, detail), [4, 8, 20][detail]), detail, year);
    if (detail < 2) {
      const land = halves ? halves[0].ground : ground, paved = drapedTop(bedOf(land, liftOf(way, detail), detail ? 8 : 4), detail ? 8 : 4);
      for (const tram of tramsIn(way, year)) {
        tramRails(kit, tram, land, paved, detail);
        tramWires(kit, tram, paved, tram.beside ? { path: pathOf(tram.line), kerb: 0, half: 0, clear: clearOf(others ?? [way], year), year } : null, detail);
      }
      for (const train of trainsIn(way, year)) tramRails(kit, train, land, paved, detail);
    }
  }
  else if (way.kind === 'steps') {
    // The thin OSM centreline duplicates the full surveyed flight.
    if (way.id === 'escadas-monumentais-hoje' && others?.some((w) => w.id === 'escadas-monumentais')) return;
    // Drawn with its landings and walls by monuments/montarroioSteps.ts.
    if (way.id === 'escadas-de-montarroio') return;
    if (way.id === 'escadas-monumentais') monumentalSteps(kit, way, ground, detail);
    else steps(kit, way, ground, detail, year, others);
  }
  else if (year === 2026 && way.id === 'rua-da-nogueira' && way.width === 7 &&
    JSON.stringify(way.line.slice(7, 13)) === '[[-486.3,-253.3],[-483.8,-256.2],[-481.4,-259.4],[-479,-262.6],[-476.6,-265.8],[-474.4,-269.1]]') {
    // At 13881 the nominal 7 m paving extended into the former house.
    // Follow the surviving facade, tapering back beyond both ends (1369).
    const length = Math.hypot(8.2, 11), trim = kit.trim;
    const fit = (p: V3) => {
      const x = p.x + 479.3, z = p.z + 258.6;
      const along = Math.abs((11*z - 8.2*x) / length), depth = (11*x + 8.2*z) / length;
      if (along >= 10.7 || depth <= -.55 || depth > 3) return p;
      const d = Math.min(1, (10.7 - along) / 2.7) * (depth + .55) * .5 / length;
      return v3(p.x - 11*d, p.y, p.z - 8.2*d);
    };
    kit.trim = (a, b, c) => {
      const u = fit(a), v = fit(b), w = fit(c);
      return trim?.(u, v, w) ?? [[u, v, w]];
    };
    try { street(kit, way, ground, detail, year, others, plan); }
    finally { kit.trim = trim; }
  }
  else street(kit, way, ground, detail, year, others, plan);
  if (way.id === 'rua-larga') { largaWall(kit, ground, year); largaLamps(kit, ground, detail, year); }
  if (way.id === VIEIRA.id) { vieiraEdges1960(kit, way, ground, detail); vieiraFence1960(kit, way, ground, detail); }
  if (way.id === TOVIM_ROAD && year === 1960) tovimPavement(kit, way, ground, detail);
  sousaWalk(kit, way, ground, detail, year); gardenWalk(kit, way, ground, detail, year);
  almeidaWall(kit, way, detail, year);
  beiraRock(kit, way, ground, detail, year);
  if (way.id === 'praca-da-republica-faixa' && others && detail < 2) {
    const junction = junctionsOf(others, ground, detail, year, plan);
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
