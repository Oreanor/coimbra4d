import { inPolygon, inRing } from '../../geometry/planar.ts';
// The landmark library (docs/OCR_LANDMARKS_TASKS.md): where each real landmark stands, how it
// is turned, the ground it clears of map buildings and the simple solids cars hit. Plain data
// and arithmetic, no three.js: the tile worker reads it to leave out the OSM parts a model
// replaces. The models themselves: landmarks/models.

import { hipClearance, type FaceScan } from '../../game/buildings/RoofGenerator.ts';
import { LANDMARKS } from '#world-entries';
export { LANDMARKS };
import type { PastLook } from './past.ts';

export type LandmarkStatus = 'pending' | 'in_progress' | 'awaiting_asset' | 'review_needed' | 'done';

/**
 * A collider in the model's own frame: a footprint (metres, x and z) raised from `base` to `top` over the ground;
 * `lift`: the ground under it over the anchor's (m, with the relief), for a model that follows the ground (the Kremlin);
 * `hip`: its top is a pyramid, climbing from `top` all along its outline to `peak` over `apex`, and stood on where the
 * model draws it, steps and all (RoofProfile.hip).
 */
export type LandmarkSolid = { rings: [number, number][][]; base: number; top: number; lift?: number; hip?: { peak: number; apex: [number, number]; scan: FaceScan } };

/** The top of a solid over a point inside it (m over its base level): its face there, if it has one. */
export function landmarkSolidTop(solid: LandmarkSolid, x: number, z: number) {
  if (!solid.hip) return solid.top;
  return hipClearance(x, z, solid.rings[0], solid.hip.peak, solid.hip.scan);
}

export type Landmark = {
  id: string;
  /** A piece of another landmark (its id): that one's pin and panel stand for both. */
  part?: string;
  name: string;
  city: string;
  country: string;
  sourceRefs: string[];
  /** width (x), height, depth (z) of the whole model, metres */
  dimensionsMeters: [number, number, number];
  /** the model's origin on the map: lng, lat (the centre of its footprint, at the ground) */
  anchor: [number, number];
  /** the turn about the vertical, radians counter-clockwise seen from above, of the model's +x from east */
  heading: number;
  /** the model's box in its own frame: min x, y, z, max x, y, z */
  bounds: [number, number, number, number, number, number];
  /** LOD switch distances (m from the camera): LOD0 nearer than [0], LOD1 nearer than [1], else LOD2 */
  lods: [number, number];
  /** OSM building parts whose middle falls in this ring (model frame) are not drawn by the tiles */
  clear: [number, number][];
  /** More such rings, for a model spread out along a line (the Kremlin's wall and towers) */
  clearRings?: [number, number][][];
  /** Ground the model lays out itself, paths, steps, beds and trees: strips along a line (model frame), `half` metres to
   *  either side. The map's own footpaths and plants stay out of it (tiles/landmarkGrounds); `under`: streets with their
   *  pavements pass beneath, only the map's footbridges over them go. */
  grounds?: readonly { from: [number, number]; to: [number, number]; half: number; under?: boolean }[];
  /** Leave larger structures around the replaced parts, such as Fort Wood. */
  clearMaxSpan?: number;
  /** People travel from it: the tickets are sold at its panel, and the map's own point of that kind beside it is not shown. */
  hub?: 'airport' | 'port' | 'station';
  /** Where the height data took the building's roof for ground: rings (model frame) with the true ground's height above
   *  the sea at each corner; the relief inside is stretched between them (tiles/levelGround). */
  level?: readonly (readonly (readonly [x: number, z: number, height: number])[])[];
  /** On an old look: rings (model frame) that were sea in that year, up to the shore of then; today's quays and roads there are gone (tiles/oldShore). Houses go by `clear`. */
  sea?: readonly (readonly [x: number, z: number][])[];
  /** An attached building: keep openings on neighbouring facades outside its clear ring. */
  attached?: boolean;
  /** OSM building parts left standing whose middle falls in this ring (model frame) are bare stone walls in this
   *  colour: no windows, doors or roof, a flat top a shade darker (Fort Wood's granite star under the statue) */
  stone?: { ring: [number, number][]; rgb: [number, number, number] };
  /** An imported model that tapers to the top (a pyramid) set this many metres into the ground: grown so that its
   *  cut at the ground is still `dimensionsMeters` wide, and its top stands at the given height. */
  sink?: number;
  /** the place in its frame whose ground is its zero (or `y` over it), if not the anchor: the front door of a church on a slope */
  seat?: readonly [x: number, z: number, y?: number];
  collider: LandmarkSolid[];
  status: LandmarkStatus;
  assetRequests: string[];
};

const METERS_PER_DEGREE_LAT = 111_194.9;

/** A point on the map in a landmark's own frame (metres, x and z). */
export function toLandmarkFrame(l: Pick<Landmark, 'anchor' | 'heading'>, lng: number, lat: number): [number, number] {
  const east = (lng - l.anchor[0]) * METERS_PER_DEGREE_LAT * Math.cos(l.anchor[1] * Math.PI / 180);
  const north = (lat - l.anchor[1]) * METERS_PER_DEGREE_LAT;
  // scene z is south: the frame's +x is at `heading` from east, +z at heading − 90° (to its right)
  const c = Math.cos(l.heading), s = Math.sin(l.heading);
  return [east * c + north * s, east * s - north * c];
}

/** A point of a landmark's frame on the map: lng, lat. */
export function fromLandmarkFrame(l: Pick<Landmark, 'anchor' | 'heading'>, x: number, z: number): [number, number] {
  const c = Math.cos(l.heading), s = Math.sin(l.heading);
  const east = x * c + z * s, north = x * s - z * c;
  return [
    l.anchor[0] + east / (METERS_PER_DEGREE_LAT * Math.cos(l.anchor[1] * Math.PI / 180)),
    l.anchor[1] + north / METERS_PER_DEGREE_LAT,
  ];
}

/**
 * The ground a landmark stands on, for its model and its solids alike, or null while a tile under it is not in.
 * A sunk one (a pyramid) stands on the mean of its corners: the relief there may hold the monument itself, as at
 * Giza, where the middle reads 35 m over the sand.
 */
export function landmarkGround(l: Landmark, groundAt: (lng: number, lat: number) => number | null): number | null {
  if (!l.sink) {
    if (!l.seat) return groundAt(l.anchor[0], l.anchor[1]);
    const [x, z, y = 0] = l.seat, height = groundAt(...fromLandmarkFrame(l, x, z));
    return height == null ? null : height - y;
  }
  const [x0, , z0, x1, , z1] = l.bounds;
  let sum = 0;
  for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) {
    const height = groundAt(...fromLandmarkFrame(l, x, z));
    if (height == null) return null;
    sum += height;
  }
  return sum / 4;
}

/** What stands: today's landmarks, or for a visitor of the past (game/world/PastVisit) those of that year. */
let standing: readonly Landmark[] = LANDMARKS;
/** Whose rings keep the map's houses off: today's, whatever the year, and in the past those of all the landmark's looks:
 *  one ground serves every year, so only going there and back changes it. */
let clearing: readonly Landmark[] = LANDMARKS;
/** All that takes a place on the ground now: today's landmarks and, on a visit to the past, those of its every year. */
export const landmarksOnGround = () => clearing;

/** From here on the landmarks are those of an old look; null: today's again. `looks`: all of the same landmark. Each thread has its own. */
export function stand(look: PastLook | null, looks: readonly PastLook[] = look ? [look] : []) {
  const gone = (l: Landmark) => l.id === look!.of && !look!.stays || l.part === look!.of && !look!.keeps?.includes(l.id) || look!.hides?.includes(l.id);
  standing = look ? [...LANDMARKS.filter((l) => !gone(l)), ...look.shows] : LANDMARKS;
  clearing = looks.length ? [...LANDMARKS, ...looks.flatMap(({ shows }) => shows)] : LANDMARKS;
}

/** Whether a map building whose middle is here gives way to a landmark's model. */
export function clearedByLandmark(lng: number, lat: number, span = 0, corners?: () => [number, number][]) {
  for (const l of clearing) {
    // a quick box first: a few hundred metres round the anchor
    if (Math.abs(lat - l.anchor[1]) > 0.01 || Math.abs(lng - l.anchor[0]) > 0.015) continue;
    if (l.clearMaxSpan !== undefined && span > l.clearMaxSpan) continue;
    const given = (at: [number, number]) => { const [x, z] = toLandmarkFrame(l, ...at); return inRing(x, z, l.clear) || Boolean(l.clearRings?.some((ring) => inRing(x, z, ring))); };
    if (given([lng, lat])) return true;
    // a wall round a corner: its middle is beside the line, nearly all its corners are on it
    if (!l.clearRings || !corners) continue;
    const all = corners();
    if (all.filter(given).length >= all.length * 0.85) return true;
  }
  return false;
}

/** The stone colour a building part left standing at (lng, lat) takes from a landmark, or null. */
export function stoneOfLandmark(lng: number, lat: number): [number, number, number] | null {
  for (const l of LANDMARKS) {
    if (!l.stone) continue;
    if (Math.abs(lat - l.anchor[1]) > 0.01 || Math.abs(lng - l.anchor[0]) > 0.015) continue;
    const [x, z] = toLandmarkFrame(l, lng, lat);
    if (inRing(x, z, l.stone.ring)) return l.stone.rgb;
  }
  return null;
}

/** Each landmark's solids with the circle round each (frame metres), made when first asked. */
const solidCircles = new WeakMap<Landmark, { solid: LandmarkSolid; x: number; z: number; r: number }[]>();

/** A landmark's solids that come within `radius` metres of a point (lng, lat): all of a small one, the near pieces of a long wall. */
export function landmarkSolidsNear(l: Landmark, lng: number, lat: number, radius: number) {
  let circles = solidCircles.get(l);
  if (!circles) {
    circles = l.collider.map((solid) => {
      const ring = solid.rings[0];
      let x = 0, z = 0;
      for (const p of ring) { x += p[0]; z += p[1]; }
      x /= ring.length; z /= ring.length;
      const r = ring.reduce((m, p) => Math.max(m, Math.hypot(p[0] - x, p[1] - z)), 0);
      return { solid, x, z, r };
    });
    solidCircles.set(l, circles);
  }
  const [x, z] = toLandmarkFrame(l, lng, lat);
  return circles.filter((c) => Math.hypot(c.x - x, c.z - z) < radius + c.r).map((c) => c.solid);
}

const NO_SOLIDS: { landmark: Landmark; solids: LandmarkSolid[] }[] = [];

/** Each landmark whose footprint covers a point (lng, lat), with its solids over it (holes left out), lowest first. */
export function landmarkSolidsAt(lng: number, lat: number) {
  // (asked for every step of every beast and bot, and nearly always the answer is none)
  let out = NO_SOLIDS;
  for (const l of standing) {
    const reach = landmarkReach(l);
    if (Math.abs(lat - l.anchor[1]) * METERS_PER_DEGREE_LAT > reach) continue;
    const point = toLandmarkFrame(l, lng, lat);
    if (Math.abs(point[0]) > reach || Math.abs(point[1]) > reach) continue;
    const near = reach > 400 ? landmarkSolidsNear(l, lng, lat, 0) : l.collider;
    const solids = near.filter((s) => inPolygon(point, s.rings));
    if (!solids.length) continue;
    if (out === NO_SOLIDS) out = [];
    out.push({ landmark: l, solids: solids.sort((a, b) => (a.lift ?? 0) + a.base - (b.lift ?? 0) - b.base) });
  }
  return out;
}

/** Whether a car fits through a landmark here: nothing of its models stands lower than a gate's arch. */
export function freeUnderLandmarks(lng: number, lat: number) {
  return landmarkSolidsAt(lng, lat).every(({ solids }) => solids.every((s) => s.base + (s.lift ?? 0) >= 2.1 || s.top + (s.lift ?? 0) <= 0.4));
}

/** How far a landmark's model reaches from its anchor (m, level). */
export function landmarkReach(l: Landmark) {
  const known = reaches.get(l);
  if (known !== undefined) return known;
  const [x0, , z0, x1, , z1] = l.bounds;
  const reach = Math.max(Math.hypot(x0, z0), Math.hypot(x1, z0), Math.hypot(x1, z1), Math.hypot(x0, z1));
  reaches.set(l, reach);
  return reach;
}
const reaches = new WeakMap<Landmark, number>();

/** Metres from a point to the box round a landmark's walls; 0 inside it. */
export function landmarkDistance(landmark: Landmark, lng: number, lat: number) {
  const [x, z] = toLandmarkFrame(landmark, lng, lat), [x0, , z0, x1, , z1] = landmark.bounds;
  return Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
}

/** The landmarks within `radius` metres of a point. */
export function landmarksNear(lng: number, lat: number, radius: number) {
  return standing.filter((l) => {
    const east = (lng - l.anchor[0]) * METERS_PER_DEGREE_LAT * Math.cos(l.anchor[1] * Math.PI / 180);
    const north = (lat - l.anchor[1]) * METERS_PER_DEGREE_LAT;
    return Math.hypot(east, north) < radius;
  });
}
