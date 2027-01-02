import { CEILING, CITY_ORIGIN } from '../cities/active.ts';
import type { View } from '../cities/places.ts';
import { keptIn } from './reach.ts';
import type { Flight, Pose } from './Flight.ts';
import type { PlaceMap } from './PlaceMap.ts';
import type { LngLat } from '../src/world3d/mercator.ts';

// An eye without a body: it flies and looks anywhere over a small piece of land. The map's camera turns round a
// point it looks at, so that point is put a little way before the eye.

/** a person's eyes over the ground, m */
export const EYE = 1.7;
export const clampTilt = (degrees: number) => Math.max(-88, Math.min(85, degrees));
/** Same boundary for choosing the floor and stopping a climb under a bridge. */
export const DECK_DEPTH = 2.5;
export function deckStop(deck: number, from: number, to: number) {
  const underside = deck - DECK_DEPTH;
  if (from <= underside) return Math.min(to, underside);
  return Math.max(to, Math.min(from, deck + EYE));
}
/** cruise, m/s, once W or S has gathered it */
export const CRUISE = 28;
/** how quickly that speed is gathered, 1/s */
const GATHER = 9;
/** A and D, degrees a second */
const TURN = 72;
const EARTH = 6_371_008.8, RAD = Math.PI / 180, FOV = 36.87 * RAD;

export const metresFrom = (at: LngLat, from: LngLat): [number, number] =>
  [(at[0] - from[0]) * RAD * EARTH * Math.cos(from[1] * RAD), (at[1] - from[1]) * RAD * EARTH];
export const moved = (at: LngLat, east: number, north: number): LngLat =>
  [at[0] + east / (RAD * EARTH * Math.cos(at[1] * RAD)), at[1] + north / (RAD * EARTH)];

/** How near the camera draws, m, for an eye this high: what it can meet up there is no nearer. */
export const nearFor = (height: number) => Math.min(20, Math.max(0.3, height * 0.12));

/** The map's camera for an eye at a place, `altitude` m over the sea. */
export function cameraFor(at: LngLat, altitude: number, height: number, heading: number, tilt: number, rows: number) {
  const near = nearFor(height), ahead = Math.min(30, Math.max(20, near / 0.025)), pitch = 90 + tilt, flat = Math.sin(pitch * RAD) * ahead;
  const center = moved(at, Math.sin(heading * RAD) * flat, Math.cos(heading * RAD) * flat);
  const pixels = rows / (2 * Math.tan(FOV / 2) * ahead);
  const zoom = Math.log2(pixels * 2 * Math.PI * EARTH * Math.cos(center[1] * RAD) / 512);
  return { near, view: { center, zoom, pitch, bearing: heading, elevation: altitude - Math.cos(pitch * RAD) * ahead } };
}

export class FreeEye {
  at: LngLat = CITY_ORIGIN;
  /** over the sea, m; null until there is ground under it */
  altitude: number | null = null;
  height = EYE;
  heading = 0;
  tilt = 0;
  /** along the way it looks, m/s: + forward, − back */
  pace = 0;
  /** on its way to a place by itself (Flight.ts), until it is there or whoever looks takes over */
  flight: Flight | null = null;

  go(view: View) {
    this.at = view.at; this.height = view.height; this.heading = view.heading; this.tilt = view.tilt;
    this.altitude = null; this.pace = 0; this.flight = null;
  }

  /** `dt` seconds on with the flight. */
  glide(dt: number) {
    const pose = this.flight?.step(dt);
    if (!pose) { this.flight = null; return; }
    this.at = pose.at; this.altitude = pose.altitude; this.heading = pose.heading; this.tilt = pose.tilt; this.pace = 0;
  }

  look(right: number, up: number) {
    this.heading = (this.heading + right + 360) % 360;
    this.tilt = clampTilt(this.tilt + up);
  }

  /** A (−1) and D (+1), for `dt` seconds. */
  turn(right: number, dt: number) {
    if (right) this.look(right * TURN * dt, 0);
  }

  /**
   * W (+1) or S (−1) flies where it looks, gathering a steady pace; let go, it comes to rest.
   * E and Q still rise and sink. `fast` is Shift.
   */
  fly(wish: number, up: number, fast: boolean, dt: number) {
    const want = wish * CRUISE * (fast ? 3 : 1);
    if (wish * this.pace <= 0) this.pace = 0;
    if (wish) this.pace += (want - this.pace) * (1 - Math.exp(-GATHER * dt));
    if (this.pace) {
      const t = this.tilt * RAD, h = this.heading * RAD, dist = this.pace * dt, flat = Math.cos(t) * dist;
      const [x, y] = metresFrom(moved(this.at, Math.sin(h) * flat, Math.cos(h) * flat), CITY_ORIGIN);
      // (at the edge of the town it slides along it; the same edge in every year, so that one can stay in one place and change the year)
      const [east, south] = keptIn(x, -y);
      this.at = moved(CITY_ORIGIN, east, -south);
      const rise = Math.sin(t) * dist;
      if (this.altitude != null) this.altitude += rise;
      else this.rise(rise);
    }
    if (up) this.rise(up * Math.max(3, this.height * 0.8) * (fast ? 2.5 : 1) * dt);
  }

  rise(metres: number) {
    const height = Math.max(EYE, Math.min(CEILING, this.height + metres));
    if (this.altitude != null) this.altitude += height - this.height;
    this.height = height;
  }

  /** After a step: stay out of houses and walls, sliding along them if need be. */
  hold(map: { blocked?(at: LngLat, altitude: number): boolean; topAt?(at: LngLat): number | null; verticalStop?(at: LngLat, from: number, to: number): number }, was: LngLat, wasAlt: number | null) {
    if (!map.blocked || this.altitude == null || this.at === was && this.altitude === wasAlt) return;
    if (wasAlt != null && this.altitude !== wasAlt && map.verticalStop) {
      const stop = map.verticalStop(was, wasAlt, this.altitude);
      if (this.at === was) this.height += stop - this.altitude;
      this.altitude = stop;
    }
    // At 30 fps Shift covers 2.8 m. A thin wall can lie entirely between
    // the two positions. Keep the original target in unobstructed flight.
    if (this.at !== was && wasAlt != null) {
      const target = this.at, altitude = this.altitude;
      const [east, north] = metresFrom(target, was);
      const steps = Math.ceil(Math.hypot(east, north, altitude - wasAlt) / 0.9);
      if (steps > 1) {
        let last = was, level = wasAlt;
        const dx = (target[0] - was[0]) / steps, dy = (target[1] - was[1]) / steps;
        let sliding = false;
        for (let i = 1; i <= steps; i++) {
          this.at = !sliding && i === steps ? target : [last[0] + dx, last[1] + dy];
          this.altitude = i === steps ? altitude : wasAlt + (altitude - wasAlt) * (i / steps);
          if (map.blocked(this.at, this.altitude)) {
            this.slide(map, last, level);
            if (this.at === last && this.altitude === level) return;
            sliding = true;
          }
          last = this.at;
          level = this.altitude;
        }
        return;
      }
    }
    if (!map.blocked(this.at, this.altitude)) return;
    // A wheel step can cross the roof in one event. Land on it when
    // descending from above, without lifting someone under an arch.
    if (this.at === was && wasAlt != null) {
      const top = this.altitude < wasAlt ? map.topAt?.(was) : null;
      const stop = top != null && wasAlt >= top + EYE ? top + EYE : wasAlt;
      this.height += stop - this.altitude;
      this.altitude = stop;
      this.pace = 0;
      return;
    }
    this.slide(map, was, wasAlt);
  }

  private slide(map: { blocked?(at: LngLat, altitude: number): boolean }, was: LngLat, wasAlt: number | null) {
    const [east, north] = metresFrom(this.at, was);
    const slide = (e: number, n: number) => {
      this.at = moved(was, e, n);
      if (map.blocked!(this.at, this.altitude!)) return false;
      // Returning to the same spot is a stop, even if E/Q changed altitude.
      if (Math.abs(e) + Math.abs(n) < 1e-6) {
        this.at = was;
        this.pace = 0;
      }
      return true;
    };
    if (slide(east, 0) || slide(0, north)) return;
    this.at = was;
    if (wasAlt != null) this.altitude = wasAlt;
    this.pace = 0;
  }

  /** Set the map's camera; the ground is looked up anew each time. */
  show(map: Pick<PlaceMap, 'floorAt' | 'setNear'> & { jumpTo(view: ReturnType<typeof cameraFor>['view'], landing?: Pose): unknown; topAt?(at: LngLat): number | null }, rows: number) {
    const ground = map.floorAt(this.at, this.altitude);
    if (ground != null) {
      // it keeps its level over hill and dale, as long as there is room over the ground
      if (this.altitude == null) this.altitude = ground + this.height;
      this.altitude = Math.max(ground + EYE, Math.min(ground + CEILING, this.altitude));
      this.height = this.altitude - ground;
    }
    const top = map.topAt?.(this.at);
    if (top != null && this.altitude != null && this.altitude < top + EYE) {
      this.altitude = ground != null ? Math.min(ground + CEILING, top + EYE) : top + EYE;
      if (ground != null) this.height = this.altitude - ground;
    }
    const { near, view } = cameraFor(this.at, this.altitude ?? this.height, this.height, this.heading, this.tilt, rows);
    map.setNear(near);
    map.jumpTo(view, this.flight?.landing);
  }
}

/** Whether the land stands between the eye and a point: looked up along the way, no nearer than the point's own hill. */
export function hiddenByLand(ground: (at: LngLat) => number | null, eye: LngLat, eyeAltitude: number, at: LngLat, altitude: number, steps = 40) {
  for (let i = 1; i < steps; i++) {
    const t = i / steps, land = ground([eye[0] + (at[0] - eye[0]) * t, eye[1] + (at[1] - eye[1]) * t]);
    if (land != null && land > eyeAltitude + (altitude - eyeAltitude) * t + 1) return true;
  }
  return false;
}
