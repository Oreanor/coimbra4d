import { freitas, gradeHalf, gradeRules, hillLane } from '../../cities/coimbra/streetGrades.ts';
export { hillLane };
import type { Ground, Street, Town } from './city.ts';
import { isRailway } from './monuments/rails.ts';
import { anteroBed } from './anteroWalk.ts';
import { navarroBed } from './navarroWalk.ts';
import { eased, courseOf, liftOf, pavingsOf, pavingRank, roomOf } from './paving.ts';
import { keyOf, SIDE, type Plot } from './plots.ts';
import { clamp, mix, pathOf, type Path } from './wallPath.ts';
import { waterIn } from './years.ts';

/** Below the downhill edge of a levelled road, down into the bank (m). */
export const STREET_SKIRT = 5;

/** How far the downhill edge may stand over the hillside (m): FILL is what a
 * levelled cross section may add, MOST also covers easing along the road.
 * On a steeper bank the road leans with it. The drawn land has cells of
 * 10-20 m and cannot be cut for a lane, so a level one stood on a wall
 * of up to 6.7 m that no source speaks of. Where a house below hides
 * that wall the street stays level (streetSides.ts). */
const FILL = 0.2, MOST = 0.35;

export const isStreet = (way: Street) => (way.kind === 'road' || way.kind === 'street' || way.kind === 'lane') && !isRailway(way.id);

export function surveyedGrade(s: number) {
  const { heights, step } = freitas;
  const u = clamp(s / step, 0, heights.length - 1), i = Math.min(heights.length - 2, Math.floor(u)), t = u - i;
  // Reflect the penultimate station at the junction so the last metre
  // meets the level roundabout with zero grade.
  const a = heights[Math.max(0, i - 1)], b = heights[i], c = heights[i + 1], d = heights[i + 2] ?? b;
  // Uniform cubic B-spline. No overshoot at the foot of the descent.
  return (a * (1 - t) ** 3 + b * (4 - 6*t*t + 3*t**3) + c * (1 + 3*t + 3*t*t - 3*t**3) + d*t**3) / 6;
}

/** Grade of the road before the small rendering offset. Sample in metres,
 * independent of the spacing of the map vertices and the rendering detail. */
export function streetGrade(way: Street, ground: Ground, halfRoad: number) {
  const path = courseOf(way), L = path.length;
  if (way.id === freitas.id) {
    // The survey starts at the centre of the first cross-section. The
    // rounded cap behind it rests on the sloping Largo Dom Dinis.
    const start = path.spot(0);
    return (s:number, _u:number, x?:number, z?:number) => {
      const h=surveyedGrade(s);
      if (s>0 || x==null || z==null) return h;
      const back=Math.abs((x-start.x)*start.nz-(z-start.z)*start.nx);
      const land=ground(x,z);
      return mix(h,clamp(h,land,land+.015),clamp(back/4,0,1));
    };
  }
  const room = halfRoad === way.width / 2 ? roomOf(way) : null;
  const n = Math.max(1, Math.ceil(L / 2)), step = L / n;
  const sample = Array.from({ length: n + 1 }, (_, i) => {
    const p = path.spot(i * step), at = (u: number) => ground(p.x + u * p.nx, p.z + u * p.nz);
    // Sample the strip that actually fits between the houses. A bank or
    // doorstep beyond the narrowed edge must not lift the entire street.
    const r = room?.(i * step), mid = r?.mid ?? 0, half = gradeHalf(way, halfRoad) * (r?.share ?? 1);
    const left = at(mid - half), right = at(mid + half);
    // Level to within 3% as long as that takes little fill, else with the bank.
    const slope = half > 0 ? (right - left) / (2 * half) : 0;
    const held = !!(+(way.built?.[Math.round(i / n * (way.built.length - 1))] ?? 0) & (slope > 0 ? 1 : 2));
    const lean = half > 0 && !held ? Math.max(0.03, Math.abs(slope) - FILL / (2 * half)) : 0.03;
    const fall = clamp(slope, -lean, lean);
    const centre = at(mid);
    const height = (slope: number) => Math.max(centre, left + slope * half, right - slope * half) - mid * slope;
    return { h: height(fall), fall, height, held: +held };
  });
  // Extend the end gradients so a straight climb stays straight. On a
  // loop the first and last section have the same neighbours.
  const index = (i: number) => path.loop ? (i % n + n) % n : clamp(i, 0, n);
  const smooth = sample.map(({ height }, i) => {
    let mid = 0, fall = 0, held = 0;
    for (let k = -4; k <= 4; k++) {
      const j = index(i + k), weight = (5 - Math.abs(k)) / 25;
      const v = sample[j], delta = path.loop ? 0 : i + k - j;
      const slope = delta ? (v.h - sample[j - Math.sign(delta)].h) * Math.sign(delta) : 0;
      mid += (v.h + delta * slope) * weight;
      fall += v.fall * weight;
      held += v.held * weight;
    }
    return { h: mid, fall, held, raise: height(fall) - 0.025 - mid };
  });
  // Where a crest would break through, ease both approaches up to it.
  // Clipping just the one low section leaves a sharp hump in the road.
  for (let i = 0; i <= n; i++) {
    let raise = 0;
    for (let k = -4; k <= 4; k++) {
      const t = Math.abs(k) / 5;
      raise = Math.max(raise, smooth[index(i + k)].raise * (1 - t * t * (3 - 2 * t)));
    }
    smooth[i].h += raise;
  }
  const { fade: fadeAt, landing, hill, bed, exit } = gradeRules(way);
  const landingHeight = landing ? ground(landing.x, landing.sampleZ) + landing.rise : 0;
  const grade = (s: number, u: number, x?: number, z?: number) => {
    const q = clamp(s / step, 0, n), i = Math.min(n - 1, Math.floor(q));
    const a = smooth[i], b = smooth[i + 1];
    const level = mix(a.h + u * a.fall, b.h + u * b.fall, q - i);
    if (bed) {
      const p = path.spot(s), east = x ?? p.x + p.nx*u, south = z ?? p.z + p.nz*u;
      const weight = bed.weight?.(east, south);
      if (weight === undefined || weight > 0 || bed.exclusive) {
        const bank = ground(east, south);
        const fitted = clamp(level, bank + bed.low, bank + bed.high);
        return weight === undefined ? fitted : mix(level, fitted, weight);
      }
    }
    if (exit && halfRoad < way.width / 2 && u > halfRoad && L - s < exit.length) {
      const p = path.spot(s);
      const land = ground(x ?? p.x + p.nx * u, z ?? p.z + p.nz * u);
      const weight = clamp((s - L + exit.length) / exit.blend, 0, 1) * clamp((u - halfRoad) / (way.width / 2 - halfRoad), 0, 1);
      return mix(level, Math.min(level, land - exit.drop), weight);
    }
    if (hill) {
      const p = path.spot(s), east = x ?? p.x + p.nx*u, south = z ?? p.z + p.nz*u;
      const weight = hill(east, south);
      if (weight) {
        const bank = ground(east, south);
        // Keep a small bed under the stone. The existing material lift
        // is added once outside this function in both the mesh and floor.
        return mix(level, clamp(level, bank-.015, bank+.04), weight);
      }
    }
    if (!fadeAt) return level;
    const p = path.spot(s), east = x ?? p.x + p.nx * u, south = z ?? p.z + p.nz * u;
    const fade = fadeAt(east, south);
    if (!fade) return level;
    const fit = room?.(s), half = halfRoad * (fit?.share ?? 1);
    const edge = Math.max(0, Math.min(s, L - s, half - Math.abs(u - (fit?.mid ?? 0))));
    const land = ground(east, south);
    // On a steep bank the downhill edge is a retaining wall. Evaluate
    // both sides together so the road never rolls down to the house below.
    const mid = fit?.mid ?? 0;
    const side = (v: number) => ground(p.x + p.nx * v, p.z + p.nz * v);
    const slope = Math.abs(side(mid + half) - side(mid - half)) / (2 * half || 1);
    const blend = clamp((.25 - slope) / .16, 0, 1);
    const fitted = mix(level, clamp(level, land, land + 0.035 + edge * 0.16), fade * blend);
    if (!landing) return fitted;
    // Both branches cross a single sloping landing above the retaining wall.
    // Keep the branch descending to Manga from cutting into the upper street.
    const dx = east - landing.x, dz = south - landing.z;
    const t = clamp((landing.radius - Math.hypot(dx, dz)) / landing.blend, 0, 1);
    return mix(fitted, Math.max(land, landingHeight + landing.dx * dx + landing.dz * dz), t * t * (3 - 2 * t));
  };
  return (s: number, u: number, x?: number, z?: number) => {
    const p = path.spot(s), level = grade(s, u, x, z);
    const q = clamp(s / step, 0, n), i = Math.min(n - 1, Math.floor(q));
    const most = ground(x ?? p.x + p.nx * u, z ?? p.z + p.nz * u) + MOST;
    return level > most ? mix(most, level, mix(smooth[i].held, smooth[i + 1].held, q - i)) : level;
  };
}

/** What of a stair lies clear of the streets it comes to: from where to where along it. A way that ends where the stair begins is none of them: the one goes on as the other. */
function clearOf(way: Street, path: Path, others: readonly Street[]): [number, number] {
  const ends = [path.spot(0), path.spot(path.length)], near = others.filter((o) => o.id !== way.id && o.kind !== 'steps' && o.kind !== 'square' && o.kind !== 'bridge' && ends.some((e) => o.line.some((p, i) => { if (!i) return false; const q = o.line[i - 1], r = o.width + 1; return e.x > Math.min(p[0], q[0]) - r && e.x < Math.max(p[0], q[0]) + r && e.z > Math.min(p[1], q[1]) - r && e.z < Math.max(p[1], q[1]) + r; }))).map((o) => ({ half: o.width / 2, path: courseOf(o) }));
  const on = (s: number) => { const e = path.spot(s); return near.some((o) => { const n = o.path.nearest([e.x, e.z]); return n.away < o.half && n.s > 0.6 && n.s < o.path.length - 0.6; }); };
  let from = 0, to = path.length; const most = Math.max(0, path.length - 1.5) / 2;
  while (from < most && on(from)) from += 0.1; while (path.length - to < most && on(to)) to -= 0.1;
  return [from, to];
}
const figStair = 'escadas-das-figueirinhas';
type Tread = { a: number; b: number; y: number };

// Alarcão suggests returns and landings but gives no tread count. At each
// return bridge the slope with one level platform. Propagate its height
// back down the flight so a turn never needs a double-height riser.
function figueirinhasSteps(path: Path, ground: Ground, w: number, up: number, detail: 0 | 1,
  turns: number[][], runs: Tread[], others: readonly Street[]) {
  const count = Math.ceil(path.length / .075), ds = path.length / count;
  const levels = Array.from({ length: count + 1 }, (_, i) => {
    const p = path.spot(i * ds);
    return up + Math.max(...[-w, 0, w].map(u => ground(p.x + u * p.nx, p.z + u * p.nz)));
  });
  for (const [a,b] of turns) {
    const start = Math.max(0, Math.floor((a - .4) / ds));
    const end = Math.min(count + 1, Math.ceil((b + .4) / ds) + 1);
    levels.fill(Math.max(...levels.slice(start,end)),start,end);
  }
  // At Corpo de Deus the outer kerb rests on fill. Using the bare DEM for
  // the top step used to leave a ledge over 1.5 m high at that end.
  for (const [i,id] of [[0,'rua-martins-de-carvalho-1400'],[count,'rua-do-corpo-de-deus-1400']] as const) {
    const road = others.find(s => s.id === id);
    if (!road) continue;
    const {x,z} = path.spot(i * ds), course = courseOf(road);
    const {s} = course.nearest([x,z]), p = course.spot(s);
    const level = streetGrade(road,ground,road.width/2)(s, (x-p.x)*p.nx + (z-p.z)*p.nz, x,z);
    levels[i] = Math.max(levels[i], level + liftOf(road,detail));
  }
  for (let i = count - 1; i >= 0; i--) levels[i] = Math.max(levels[i], levels[i+1] - ds * .62);
  const rise = detail ? .51 : .17;
  let a = 0, y = levels[0] + .04;
  for (let i = 1; i <= count; i++) {
    if (levels[i] <= y) continue;
    const b = (i - 1) * ds;
    if (b > a) runs.push({ a, b, y });
    y += rise;
    a = b;
  }
  runs.push({ a, b: path.length, y });
}

// The landings, the visible treads and the walking surface must use the same clipping.
export function stairProfile(way: Street, ground: Ground, detail: 0 | 1 | 2, others: readonly Street[]) {
  const whole = pathOf(eased(way.line, way.width * 0.6)), w = way.width / 2, up = liftOf(way, detail), [from, to] = clearOf(way, whole, others);
  const path: Path = from > 0 || to < whole.length ? { ...whole, length: to - from, spot: (s) => whole.spot(s + from), cuts: (a, b, step) => whole.cuts(a + from, b + from, step).map((s) => s - from) } : whole, L = path.length;
  const runs: { a: number; b: number; y: number }[] = [];
  if (detail === 2) return { whole, path, from, to, w, up, L, runs };
  if (way.id === figStair) {
    const turns = [[2,3], [4,5]].map(pair => pair.map(i => whole.nearest(way.line[i]).s - from));
    figueirinhasSteps(path, ground, w, up, detail, turns, runs, others);
    return { whole, path, from, to, w, up, L, runs };
  }
  const n = Math.max(4, Math.ceil(L / 0.25)), raw = Array.from({ length: n + 1 }, (_, i) => { const p = path.spot(L * i / n), g = [-w, -w / 2, 0, w / 2, w].map((u) => ground(p.x + p.nx * u, p.z + p.nz * u)); const by = Math.min(1, Math.min(i, n - i) * L / n / 6) * 0.4; return Math.min(Math.max(...g), g[2] + by); });
  const land = raw.map((_, i) => { let sum = 0, m = 0; for (let k = -3; k <= 3; k++) if (raw[i + k] !== undefined) { sum += raw[i + k]; m++; } return Math.max(sum / m, raw[i] - 0.05); });
  const riser = detail ? 0.5 : 0.17;
  let y = land[0] + up, a = 0;
  for (let i = 1; i <= n; i++) {
    let next = y;
    // up as soon as the land comes through the tread, down when it has fallen a riser below it
    while (next < land[i] + 0.03) next += riser;
    while (next > land[i] + riser + 0.06) next -= riser;
    if (next !== y || i === n) { const s = i === n ? L : L * (i - (next > y ? 1 : 0.5)) / n; if (s > a + 0.02) { runs.push({ a, b: s, y }); a = s; } y = next; }
  }
  return { whole, path, from, to, w, up, L, runs };
}

/** On the downhill side the road can be above eye level from the bare
 * hillside. Use the same profile at walking height, even while the nearest
 * display tile is loading. Only sample streets the eye actually visits. */
export function streetFloor(town: Town, land: Ground, plots: ReadonlyMap<string, Plot>) {
  const ground = anteroBed(navarroBed(land, town.year), town.year);
  const stairs = new Map<Street, ReturnType<typeof stairProfile>>();
  const grades = new Map<Street, ReturnType<typeof streetGrade>>();
  const dry = waterIn(town.year) + 0.4;
  // where the stairs of Montarroio stand as an object, one walks on its own steps (solids.ts)
  const built = town.monuments.some((m) => m.kind === 'montarroioSteps');
  return (x: number, z: number) => {
    const plot = plots.get(keyOf(0, Math.floor(x / SIDE[0]), Math.floor(z / SIDE[0])));
    let floor: number | null = null, rank = -Infinity;
    for (const n of plot?.lines ?? []) {
      const way = town.streets[n - town.walls.length];
      if (way?.kind === 'steps' && (way.id === 'escadas-de-montarroio' && !built || way.id === 'azinhaga-da-praca-1444' ||
        way.id === 'escada-porta-almedina-1395' || way.id === figStair)) {
        let flight = stairs.get(way);
        if (!flight) {
          flight = stairProfile(way, ground, 0, town.streets);
          stairs.set(way,flight);
        }
        const { whole, from, to, runs, w } = flight;
        const { s, away } = whole.nearest([x, z]);
        if (away <= w && s > from && s < to) {
          const tread = runs.find(r => s - from <= r.b);
          if (tread) floor = Math.max(floor ?? -Infinity, tread.y);
        }
        continue;
      }
      if (!way || !isStreet(way) || way.line.length < 2 || pavingRank(way) < rank) continue;
      const path = courseOf(way), { s, away } = path.nearest([x, z]);
      if (away > way.width / 2 && !way.room) continue;
      const paving = pavingsOf(town.streets, town.year, town.quarters).get(way)!;
      const p = path.spot(s), kerb = way.width / 2 - (paving.side ?? 0);
      const room = !paving.side ? roomOf(way)?.(s) : null;
      const distance = room ? Math.hypot(x - p.x - p.nx * room.mid, z - p.z - p.nz * room.mid) : away;
      if (distance > way.width / 2 * (room?.share ?? 1)) continue;
      let grade = grades.get(way);
      if (!grade) grades.set(way, grade = streetGrade(way, ground, kerb));
      rank = pavingRank(way);
      const u = (x - p.x) * p.nx + (z - p.z) * p.nz;
      const walk = paving.side && away > kerb ? paving.high ?? 0.13 : 0;
      floor = Math.max(dry, grade(s, u, x, z) + liftOf(way, 0)) + walk;
    }
    return floor;
  };
}
