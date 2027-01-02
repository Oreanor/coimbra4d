import { CEILING, CITY_ORIGIN } from '../cities/active.ts';
import { inReach, keptIn } from './reach.ts';
import type { LngLat } from '../src/world3d/mercator.ts';
import { EYE, metresFrom, moved } from './FreeEye.ts';

// From where the eye is to a place one has touched, as if one flew there oneself: up out of the street, over the roofs in an arc, the eye on
// the place all the way, and gently down before its front.

const RAD = Math.PI / 180;
/** What one flies to: its middle, its foot and its top over the sea, how wide it is, m, and where its front looks, degrees from north (none: any side is as good). */
export type Goal = { at: LngLat; base: number; top: number; wide: number; front?: number; /** how far off to stop, m; none: as far as the whole of it is seen from */ off?: number };
export type Pose = { at: LngLat; altitude: number; heading: number; tilt: number };
/** What stands in the way (TownMap has it all). */
export type Around = {
  floorAt(at: LngLat, from: number | null): number | null;
  topAt(at: LngLat): number | null;
  behindHouses(eye: LngLat, altitude: number, at: LngLat, height: number): boolean;
};

/** air between the way and the roofs under it, m */
const CLEAR = 8;
/** the pace of a long flight, m/s in the middle of the way about twice that; and how long one lasts, s */
const PACE = 170, SHORTEST = 2.6, LONGEST = 9;
/** how far down one may look at the goal, degrees, the flatter the better, and what each costs against a turn of so many half circles */
const DOWN = [[9, 0], [16, 0.12], [25, 0.3], [36, 0.6], [50, 1]] as const;
/** … and into a yard or a narrow lane, from so far off, m, if it is not seen from close by */
const DEEP = [...DOWN, [62, 1.3], [74, 1.6]] as const, OVER = 40;

/** what it costs if a part of the goal is behind a neighbour's roof: its lower half, its left or its right */
const COVERED = 0.3;

const ease = (v: number) => { const t = Math.max(0, Math.min(1, v)); return t * t * t * (t * (t * 6 - 15) + 10); };
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** the same turn, the short way: −180 … 180 */
const short = (deg: number) => ((deg + 180) % 360 + 360) % 360 - 180;
const bearing = (from: LngLat, to: LngLat) => { const [e, n] = metresFrom(to, from); return Math.atan2(e, n) / RAD; };
const apart = (a: LngLat, b: LngLat) => Math.hypot(...metresFrom(a, b));

/** From how far off the whole of it is seen, m. */
export const standOff = ({ base, top, wide, off }: Goal) => off ?? Math.max(40, Math.min(260, 15 + Math.max((top - base) * 1.9, wide * 0.95) + wide * 0.25));
/** What one looks at: a little over the middle of it. */
const heart = (goal: Goal) => mix(goal.base, goal.top, 0.45);
const lookAt = (at: LngLat, altitude: number, goal: Goal) => ({ heading: (bearing(at, goal.at) + 360) % 360, tilt: Math.atan2(heart(goal) - altitude, Math.max(1, apart(at, goal.at))) / RAD });

/** Whether one is there already and sees it: then there is nowhere to fly. */
export const isThere = (from: Pose, goal: Goal, around: Around) => {
  const look = lookAt(from.at, from.altitude, goal);
  return Math.hypot(apart(from.at, goal.at), from.altitude - heart(goal)) < standOff(goal) * 1.35 && Math.abs(short(look.heading - from.heading)) < 25 && Math.abs(look.tilt - from.tilt) < 15
    && !around.behindHouses(from.at, from.altitude, goal.at, heart(goal));
};

/** Whether a wall stands before a place on the ground. `behindHouses` passes over what is close by a building, and here that is all there is. */
function walled(eye: LngLat, altitude: number, goal: Goal, around: Around) {
  const [east, north] = metresFrom(goal.at, eye), far = Math.hypot(east, north), aim = heart(goal);
  for (let d = 0; d < far - 0.5; d += 0.75) { const top = around.topAt(moved(eye, east * d / far, north * d / far)); if (top != null && mix(altitude, aim, d / far) < top) return true; }
  return false;
}
/** Whether one can stand on this side of the goal, so many degrees over it, and see it: where, and what of it is covered. */
function stand(goal: Goal, side: number, down: number, around: Around): { pose: Pose; covered: number } | null {
  const off = standOff(goal), aim = heart(goal), flat = off * Math.cos(down * RAD), at = moved(goal.at, Math.sin(side * RAD) * flat, Math.cos(side * RAD) * flat), altitude = aim + off * Math.sin(down * RAD);
  const [east, north] = metresFrom(at, CITY_ORIGIN); if (!inReach(east, -north)) return null;
  const under = Math.max(around.floorAt(at, null) ?? -Infinity, around.topAt(at) ?? -Infinity);
  if (altitude < under + 4 || around.behindHouses(at, altitude, goal.at, aim) || goal.off != null && walled(at, altitude, goal, around)) return null;
  const wing = goal.wide * 0.3, across = (by: number) => moved(goal.at, Math.cos(side * RAD) * by, -Math.sin(side * RAD) * by);
  let covered = 0;
  for (const [part, height] of [[goal.at, mix(goal.base, goal.top, 0.15)], [across(wing), aim], [across(-wing), aim]] as const) if (around.behindHouses(at, altitude, part, height)) covered += COVERED;
  return { pose: { at, altitude, ...lookAt(at, altitude, goal) }, covered };
}
/** Walled in on every side: from above, on the side one came from. */
function above(goal: Goal, side: number, around: Around): Pose {
  // (not past the edge of the town: with the first key the eye would jump back to it)
  const off = standOff(goal), flat = off * 0.5, there = moved(goal.at, Math.sin(side * RAD) * flat, Math.cos(side * RAD) * flat), [east, north] = metresFrom(there, CITY_ORIGIN), [x, z] = keptIn(east, -north), at = inReach(east, -north) ? there : moved(CITY_ORIGIN, x, -z), altitude = Math.max(goal.top, around.topAt(at) ?? -Infinity, around.floorAt(at, null) ?? -Infinity) + off;
  return { at, altitude, ...lookAt(at, altitude, goal) };
}
/** On which side of the goal one is, degrees from north. */
const sideOf = (from: Pose, goal: Goal) => apart(from.at, goal.at) > 5 ? bearing(goal.at, from.at) : from.heading + 180;

/** Where to stop: before its front if that can be seen, else the nearest side that can, rather than on a far way round it. */
export function restBy(from: Pose, goal: Goal, around: Around): Pose {
  const came = sideOf(from, goal);
  let best: Pose | null = null, least = Infinity;
  for (const [down, dear] of goal.off === OVER ? DEEP : DOWN) for (let side = 0; side < 360; side += 15) {
    const cost = dear + Math.abs(short(side - came)) / 180 * 0.5 + (goal.front == null ? 0 : Math.abs(short(side - goal.front)) / 180 * 0.8);
    if (cost >= least) continue;
    const it = stand(goal, side, down, around); if (!it || cost + it.covered >= least) continue;
    least = cost + it.covered; best = it.pose;
  }
  if (!best && goal.off != null && goal.off < OVER) return restBy(from, { ...goal, off: OVER }, around);
  return best ?? above(goal, came, around);
}

/** how steeply one looks down at most before the next side is tried, degrees */
const STEEP = 25;
/** The same place from another side: a quarter of the way round it, or, where neighbours hide it there, the next quarter. */
export function turnedBy(from: Pose, goal: Goal, around: Around): Pose {
  const came = sideOf(from, goal);
  for (const flat of [true, false]) for (const quarter of [90, 180, 270]) {
    let best: Pose | null = null, least = Infinity;
    for (const [down, dear] of DOWN) for (const aside of flat && down > STEEP ? [] : [0, 15, -15]) {
      const cost = dear + Math.abs(aside) / 180; if (cost >= least) continue;
      const it = stand(goal, came + quarter + aside, down, around); if (!it || cost + it.covered >= least) continue;
      least = cost + it.covered; best = it.pose;
    }
    if (best) return best;
  }
  return above(goal, came + 90, around);
}

export class Flight {
  readonly to: Pose;
  readonly seconds: number;
  private readonly from: Pose;
  private readonly goal: Goal;
  private spent = 0;
  private readonly off0: number;
  private readonly off1: number;
  private readonly side0: number;
  private readonly turn: number;
  /** the height of the way over the roofs, over the sea */
  private readonly high: number;
  /** what part of the time one only rises at the start, and only sinks at the end */
  private readonly still: number = 0.4;

  /** `to`: where to stop, if not where one sees it best. */
  constructor(from: Pose, goal: Goal, around: Around, to = restBy(from, goal, around)) {
    this.from = from; this.goal = goal;
    this.to = to;
    this.off0 = apart(from.at, goal.at); this.off1 = apart(this.to.at, goal.at);
    const side1 = bearing(goal.at, this.to.at);
    this.side0 = this.off0 > 5 ? bearing(goal.at, from.at) : side1;
    this.turn = short(side1 - this.side0);
    const way = apart(from.at, this.to.at);
    this.seconds = Math.max(SHORTEST, Math.min(LONGEST, SHORTEST + way / PACE));
    const need: number[] = [];
    for (let i = 0; i <= 100; i++) { const at = this.over(i / 100); need.push(Math.max(around.floorAt(at, null) ?? -Infinity, around.topAt(at) ?? -Infinity) + CLEAR); }
    // (never over the height the eye may rise to, whatever the ground under the way)
    const least = Math.max(from.altitude, this.to.altitude, ...need), low = Math.min(...need) - CLEAR;
    this.high = Math.max(least, Math.min(Math.max(from.altitude, this.to.altitude) + way * 0.12, Number.isFinite(low) ? low + CEILING - 20 : Infinity));
    // the softest way that hits nothing: rising and going on at once, or first up and then on
    for (const still of [0, 0.08, 0.16, 0.24, 0.32]) {
      let clear = true;
      for (let i = 1; i < 100 && clear; i++) { const k = this.along(i / 100, still); clear = k < 0.004 || k > 0.996 || this.levelAt(i / 100) >= need[Math.round(k * 100)] - CLEAR + EYE; }
      if (clear) { this.still = still; break; }
    }
  }

  private along(t: number, still = this.still) { return ease((t - still) / (1 - 2 * still)); }
  private levelAt(t: number) { return t < 0.5 ? mix(this.from.altitude, this.high, ease(t / 0.5)) : mix(this.high, this.to.altitude, ease((t - 0.5) / 0.5)); }
  /** Only on the way down: a short flight may start close to its end but climb far above it. */
  get landing() { return this.spent >= this.seconds / 2 ? this.to : undefined; }
  /** Over what place one is when `k` of the way is done: straight at it, and round it to its front only when near. */
  private over(k: number): LngLat {
    const off = mix(this.off0, this.off1, k), side = (this.side0 + this.turn * k * k) * RAD;
    return moved(this.goal.at, Math.sin(side) * off, Math.cos(side) * off);
  }
  /** Where one is and looks after `t` of the time, 0 … 1. */
  at(t: number): Pose {
    if (t >= 1) return this.to;
    const at = this.over(this.along(t)), altitude = this.levelAt(t), look = lookAt(at, altitude, this.goal), k = ease(t / 0.5);
    return { at, altitude, heading: (this.from.heading + short(look.heading - this.from.heading) * k + 360) % 360, tilt: mix(this.from.tilt, look.tilt, k) };
  }
  /** `dt` seconds on; null: it is over. */
  step(dt: number): Pose | null {
    if (this.spent >= this.seconds) return null;
    this.spent += dt;
    return this.at(this.spent / this.seconds);
  }
}
