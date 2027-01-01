import * as THREE from 'three';
import { walkerHitRay } from '@/game/WalkerHitbox';
import { FIGHTER_ID } from '@/game/Fighter';
import { eastNorth, METERS_PER_DEGREE } from '@/game/meters';
import { intersectUfo, UFO_ID, type UfoPose } from '@/game/events/Invasion';
import type { LngLat } from '../mercator.ts';
import { latFrom01, lngFrom01, type MapCamera } from './camera.ts';

/** What picking asks of the map: its camera, its ground and water, and its walls. */
export interface PickedMap {
  readonly camera: MapCamera;
  groundAt(p: [number, number]): number | null;
  waterLevelAt(p: [number, number]): number | null;
  raycastBuildings(from: [number, number], fromAlt: number, to: [number, number], toAlt: number, mark?: boolean): { point: [number, number]; altitude: number } | null;
  unproject(point: [number, number]): { lng: number; lat: number };
}

/** The camera ray through a point of the screen: where it starts, its way (east, north, up) and how far to the far plane. */
export function screenRay(camera: MapCamera, x: number, y: number) {
  camera.update();
  const cam = camera, nx = (x / cam.state.width) * 2 - 1, ny = 1 - (y / cam.state.height) * 2;
  const [a, b] = [-1, 1].map((z) => { const p = new THREE.Vector4(nx, ny, z, 1).applyMatrix4(cam.invViewProj); return p.divideScalar(p.w); });
  const from: [number, number] = [lngFrom01(a.x / cam.worldSize), latFrom01(a.y / cam.worldSize)], cos = Math.cos(from[1] * Math.PI / 180);
  const de = (lngFrom01(b.x / cam.worldSize) - from[0]) * METERS_PER_DEGREE * cos, dn = (latFrom01(b.y / cam.worldSize) - from[1]) * METERS_PER_DEGREE, du = b.z - a.z;
  return { from, fromAlt: a.z, cos, de, dn, du, span: Math.hypot(de, dn, du) || 1 };
}

/**
 * The first wall under a point of the screen from `near` to `far` metres along the camera's ray, nothing if the ground
 * comes before it. Past `near`: the camera may stand inside a house, which is then drawn see-through.
 */
export function pickWall(map: PickedMap, x: number, y: number, near: number, far: number): LngLat | null {
  const { from, fromAlt, cos, de, dn, du, span } = screenRay(map.camera, x, y);
  const at = (m: number): [[number, number], number] => [[from[0] + de * m / span / (METERS_PER_DEGREE * Math.max(0.05, cos)), from[1] + dn * m / span / METERS_PER_DEGREE], fromAlt + du * m / span];
  const [start, startAlt] = at(near), [end, endAlt] = at(far), ground = pickGround(map, start, startAlt, end, endAlt);
  const [stop, stopAlt] = at(near + (far - near) * (ground?.t ?? 1));
  return map.raycastBuildings(start, startAlt, stop, stopAlt, false)?.point ?? null;
}

/** Find the first façade, ground, or airborne target along the cursor's camera ray. */
export function pickScreen(map: PickedMap, x: number, y: number, ufo?: UfoPose, aimDistance?: number,
  aircraft: { id: string; position: [number, number]; heading?: number; pose: { altitude: number; pitch?: number; roll?: number } }[] = [],
  walkers?: (from: LngLat, altitude: number, ray: { e: number; n: number; u: number }, max: number) => number | null,
  coins?: (from: LngLat, altitude: number, ray: { e: number; n: number; u: number }, max: number) => number | null):
  { point: [number, number]; altitude: number; wall: boolean; air?: boolean; aircraftId?: string; coin?: { point: LngLat; altitude: number } } {
  const cam = map.camera;
  const { from, fromAlt, cos, de, dn, du, span } = screenRay(map.camera, x, y);
  let airHit = null;
  let aircraftId: string | undefined;
  const ray = { e: de / span, n: dn / span, u: du / span };
  if (ufo) {
    const center = eastNorth(from, ufo.position);
    airHit = intersectUfo({ e: 0, n: 0, u: fromAlt }, ray,
      { e: center.east, n: center.north, u: ufo.altitude });
    if (airHit != null) aircraftId = UFO_ID;
  }
  for (const plane of aircraft) {
    const d = eastNorth(from, plane.position);
    const hit = walkerHitRay(FIGHTER_ID, { e: -d.east, n: -d.north, u: fromAlt - plane.pose.altitude }, ray,
      plane.heading ?? 0, plane.pose.pitch ?? 0, 0.1, airHit ?? 2400, 0, plane.pose.roll);
    if (hit != null && (airHit == null || hit < airHit)) { airHit = hit; aircraftId = plane.id; }
  }
  const walker = walkers?.(from, fromAlt, ray, Math.min(airHit ?? 2400, aimDistance ?? 1400));
  if (walker != null && (airHit == null || walker < airHit)) { airHit = walker; aircraftId = undefined; }
  const airReach = airHit != null && airHit <= 2400 ? Math.max(0.1, airHit) : null;
  const reach = airReach ?? aimDistance ?? 220;
  const s = reach / span;
  const to: [number, number] = [
    from[0] + (de * s) / (METERS_PER_DEGREE * Math.max(0.05, cos)),
    from[1] + (dn * s) / METERS_PER_DEGREE,
  ];
  const toAlt = fromAlt + du * s;
  // The ground first, then the buildings only up to it: the ray went on under the ground
  // and took a house behind the aim point for a wall, so every shot at the ground near
  // houses flew into the house (fields have none behind, and worked)
  const ground = pickGround(map, from, fromAlt, to, toAlt);
  const stop = ground ? Math.min(1, ground.t + 0.5 / reach) : 1;
  const wall = map.raycastBuildings(from, fromAlt,
    [from[0] + (to[0] - from[0]) * stop, from[1] + (to[1] - from[1]) * stop], fromAlt + (toAlt - fromAlt) * stop, false);
  let pickup: { coin: { point: LngLat; altitude: number } } | undefined;
  if (coins) {
    let limit = (ground?.t ?? 1) * reach;
    if (wall) {
      const d = eastNorth(from, wall.point);
      limit = Math.min(limit, d.east * ray.e + d.north * ray.n + (wall.altitude - fromAlt) * ray.u);
    }
    const t = coins(from, fromAlt, ray, limit);
    if (t != null) pickup = { coin: {
      point: [from[0] + t * ray.e / (METERS_PER_DEGREE * Math.max(0.05, cos)), from[1] + t * ray.n / METERS_PER_DEGREE],
      altitude: fromAlt + t * ray.u,
    } };
  }
  if (wall) return { point: wall.point, altitude: wall.altitude, wall: true, ...pickup };
  if (ground) return { point: ground.point, altitude: ground.altitude, wall: false, ...pickup };
  if (airReach != null || aimDistance != null || du > 0) return { point: to, altitude: toAlt, wall: false, air: true, aircraftId: airReach == null ? undefined : aircraftId, ...pickup };
  const g = map.unproject([x, y]);
  const altitude = map.groundAt([g.lng, g.lat]) ?? cam.state.elevation;
  return { point: [g.lng, g.lat], altitude, wall: false, ...pickup };
}

/**
 * Where a ray from → to first meets the ground (t along it, 0..1), walking it in 24 steps.
 * Plane unproject misses / returns null on steep near-car aims (the gun needs to pitch
 * below horizontal to hit the kerb).
 */
export function pickGround(map: Pick<PickedMap, 'groundAt' | 'waterLevelAt'>, from: [number, number], fromAlt: number, to: [number, number], toAlt: number, includeWater = false): { point: [number, number]; altitude: number; t: number } | null {
  const surface = (point: [number, number]) => {
    const ground = map.groundAt(point);
    const water = includeWater ? map.waterLevelAt(point) : null;
    return water == null ? ground : Math.max(ground ?? -Infinity, water);
  };
  let prevAlt = fromAlt;
  let prevG = surface(from);
  for (let i = 1; i <= 24; i++) {
    const t = i / 24;
    const p: [number, number] = [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
    const rayAlt = fromAlt + (toAlt - fromAlt) * t;
    const g = surface(p);
    if (g == null) { prevAlt = rayAlt; prevG = g; continue; }
    const above = prevG == null || prevAlt >= prevG - 0.4;
    const below = rayAlt <= g + 0.15;
    if (above && below) {
      // interpolate the crossing for a stable aim height
      const a0 = prevAlt - (prevG ?? g), a1 = rayAlt - g;
      const u = Math.abs(a0 - a1) < 1e-6 ? 1 : Math.max(0, Math.min(1, a0 / (a0 - a1)));
      const hit: [number, number] = [
        (from[0] + (to[0] - from[0]) * ((i - 1) / 24)) * (1 - u) + p[0] * u,
        (from[1] + (to[1] - from[1]) * ((i - 1) / 24)) * (1 - u) + p[1] * u,
      ];
      const alt = surface(hit) ?? g;
      return { point: hit, altitude: alt, t: (i - 1 + u) / 24 };
    }
    prevAlt = rayAlt;
    prevG = g;
  }
  return null;
}
