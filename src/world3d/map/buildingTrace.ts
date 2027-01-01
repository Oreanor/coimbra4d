import { inPolygon } from '../../geometry/planar.ts';
import type { WorldTileData } from '../tiles/worldTile.ts';
import { latFromMercator, lngFromMercator, type LngLat } from '../mercator.ts';
import { hipClearance, roofClearanceAt, surfaceHeight as roofSurfaceHeight, type FaceScan, type RoofProfile } from '@/game/buildings/RoofGenerator';
import { METERS_PER_DEGREE } from '@/game/meters';
import type { Live } from './tileState.ts';

/** The houses a shot, a look or a car is tested against, each as an outline with a roof. */
export function footprintReader(f: WorldTileData['buildings']['footprints'], b: number, cx: number, cy: number) {
  return () => {
    const list: LngLat[][] = [];
    for (let ring = f.buildingStart[b]; ring < f.buildingStart[b + 1]; ring++) {
      const points: LngLat[] = [];
      for (let p = f.ringStart[ring]; p < f.ringStart[ring + 1]; p++) {
        points.push([lngFromMercator(cx + f.coords[p * 2]), latFromMercator(cy - f.coords[p * 2 + 1])]);
      }
      list.push(points);
    }
    return list;
  };
}

export type RayBuilding = {
  rings: LngLat[][]; crest: number; roof: RoofProfile; peak: number; under: number;
  box: [number, number, number, number]; live?: Live; index?: number;
};

export function rayBuilding(rings: LngLat[][], crest: number, roof: RoofProfile, base: number, live?: Live, index?: number): RayBuilding {
  const box: RayBuilding['box'] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [lng, lat] of rings[0]) {
    if (lng < box[0]) box[0] = lng;
    if (lat < box[1]) box[1] = lat;
    if (lng > box[2]) box[2] = lng;
    if (lat > box[3]) box[3] = lat;
  }
  return { rings, crest, roof, peak: crest + roof.peak, under: base > 0.3 ? crest + base : -Infinity, box, live, index };
}

function inBuilding(c: RayBuilding, p: LngLat) {
  return inPolygon(p, c.rings);
}

function topAt(c: RayBuilding, p: LngLat) {
  if (c.roof.surface) return c.crest + roofSurfaceHeight(c.roof.surface,p[0],p[1]);
  if (c.roof.hip) return c.crest + hipAt(p, c.rings, c.roof.peak, c.roof.hip);
  return c.roof.half > 0 ? c.crest + roofClearanceAt(0, 0, roofInMeters(c.roof, p[0], p[1])) : c.peak;
}

/** All contacts compete on the same segment parameter. Test the actual edges,
 * including courtyard edges, even when both ends of a step are outside. */
export function traceBuildings(candidates: RayBuilding[], from: LngLat, fromAlt: number, to: LngLat, toAlt: number,
  shadow: boolean, owners: boolean) {
  const east = METERS_PER_DEGREE * Math.cos(from[1] * Math.PI / 180);
  const dx = (to[0] - from[0]) * east, dz = (to[1] - from[1]) * METERS_PER_DEGREE, dh = toAlt - fromAlt;
  const point = (t: number): LngLat => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
  let nearest = Infinity, nx = 0, ny = 0, nz = 0;
  let hit: RayBuilding | undefined, a: LngLat | undefined, b: LngLat | undefined;
  for (const c of candidates) {
    const bottom = Math.max(c.under, c.crest - 0.5 + (c.roof.surface ? c.roof.eaves-c.roof.peak : 0));
    if (Math.min(fromAlt,toAlt) > c.peak || Math.max(fromAlt,toAlt) < bottom) continue;
    const span = segmentInBox(from[0],from[1],to[0],to[1],c.box);
    if (!span || span[0] > nearest) continue;
    let lo = span[0], hi = Math.min(nearest, span[1]);
    if (dh) {
      const t0 = (bottom - fromAlt) / dh, t1 = (c.peak - fromAlt) / dh;
      lo = Math.max(lo, Math.min(t0,t1));
      hi = Math.min(hi, Math.max(t0,t1));
      if (lo > hi) continue;
    }
    // A ray leaving the receiver at its starting point cannot hit it again.
    if (hi <= 0) continue;
    const pitched = !!c.roof.hip || !!c.roof.surface || c.roof.half > 0;
    if (lo === 0 || pitched || dh !== 0) {
      // The box entry is also the earliest possible roof/underside contact.
      // For a sloped roof refine the first crossing on its actual profile.
      let t = lo;
      const roofStart = pitched && !c.roof.hip ? c.crest + c.roof.eaves : bottom;
      const step = pitched ? 0.75 / Math.hypot(dx,dz,dh) : Infinity;
      while (t <= hi && t < nearest) {
        const p = point(t), height = fromAlt + dh*t;
        if (inBuilding(c,p) && (!pitched || height <= topAt(c,p) + 1e-8)) {
          if (t > lo) {
            let lower = Math.max(lo,t-step);
            for (let j = 0; j < 10; j++) {
              const mid = (lower + t) * 0.5, q = point(mid);
              if (inBuilding(c,q) && fromAlt + dh*mid <= topAt(c,q)) t = mid;
              else lower = mid;
            }
          }
          nearest = t; hit = c; nx = nz = 0; ny = dh > 0 && c.under > -Infinity ? -1 : 1;
          break;
        }
        if (!pitched || t >= hi || (height <= roofStart && dh <= 0)) break;
        t = Math.min(hi,t+step);
      }
    }
    if (!dx && !dz) continue;
    for (const ring of c.rings) {
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const start = ring[j], end = ring[i];
        const ex = (end[0]-start[0])*east, ez = (end[1]-start[1])*METERS_PER_DEGREE;
        const den = dx*ez - dz*ex;
        if (Math.abs(den) < 1e-10) continue;
        const ax = (start[0]-from[0])*east, az = (start[1]-from[1])*METERS_PER_DEGREE;
        const t = (ax*ez - az*ex) / den;
        if (t < 0 || t > 1 || t > nearest + 1e-10 || t < lo - 1e-10 || t > hi + 1e-10) continue;
        const v = (ax*dz - az*dx) / den;
        if (v < 0 || v > 1) continue;
        if (pitched && fromAlt + dh*t > topAt(c,point(t)) + 1e-8) continue;
        const inv = Math.sign(den) / Math.hypot(ex,ez);
        nx = -ez*inv; ny = 0; nz = ex*inv;
        nearest = t; hit = c; a = start; b = end;
      }
    }
  }
  if (!hit) return null;
  const altitude = fromAlt + dh*nearest;
  let shadowBoundary;
  if (shadow) {
    if (!ny && a && b) {
      const base = Math.max(hit.crest,hit.under);
      shadowBoundary = [[{point:a,altitude:base},{point:b,altitude:base},
        {point:b,altitude:topAt(hit,b)},{point:a,altitude:topAt(hit,a)}]];
    } else shadowBoundary = hit.rings.map(ring=>ring.map(point=>({point,altitude})));
  }
  const building = owners && hit.live && hit.index != null ? {tile:hit.live.key,index:hit.index} : undefined;
  return { point:point(nearest), altitude, normal:[nx,ny,nz] as [number,number,number], building, shadowBoundary };
}

/** A pyramid's height over its base at a point (rings in lng/lat). */
export function hipAt(point: LngLat, rings: [number, number][][], peak: number, scan: FaceScan) {
  const east = METERS_PER_DEGREE * Math.cos(point[1] * Math.PI / 180);
  const local = (lng: number, lat: number): [number, number] => [(lng - point[0]) * east, (lat - point[1]) * METERS_PER_DEGREE];
  return hipClearance(0, 0, rings[0].map(([lng, lat]) => local(lng, lat)), peak, scan);
}

/** Ridge lng/lat (in RoofPoint.x/z) → true meters relative to an origin. A pyramid is measured by its outline (hipAt). */
export function roofInMeters(roof: RoofProfile, originLng: number, originLat: number): RoofProfile {
  if (roof.hip) return roof;
  if (roof.half <= 0 || !roof.ridgeA || !roof.ridgeB) {
    return { eaves: roof.eaves, peak: roof.peak, half: 0, ridgeA: null, ridgeB: null };
  }
  const cos = Math.cos(originLat * Math.PI / 180);
  const toLocal = (lng: number, lat: number) => ({
    x: (lng - originLng) * METERS_PER_DEGREE * cos,
    z: (lat - originLat) * METERS_PER_DEGREE,
  });
  return {
    eaves: roof.eaves,
    peak: roof.peak,
    half: roof.half,
    ridgeA: toLocal(roof.ridgeA.x, roof.ridgeA.z),
    ridgeB: toLocal(roof.ridgeB.x, roof.ridgeB.z),
  };
}

/** The share of the way from (ax, ay) to (bx, by) at which the segment enters and leaves the box; null when it misses it (Liang-Barsky). */
export function segmentInBox(ax: number, ay: number, bx: number, by: number, box: readonly [number, number, number, number]): [number, number] | null {
  let t0 = 0, t1 = 1;
  // (one axis, then the other, no lists: a long ray asks this of thousands of houses)
  const dx = bx - ax, dy = by - ay;
  if (dx === 0) {
    if (ax < box[0] || ax > box[2]) return null;
  } else {
    t0 = Math.max(t0, ((dx > 0 ? box[0] : box[2]) - ax) / dx);
    t1 = Math.min(t1, ((dx > 0 ? box[2] : box[0]) - ax) / dx);
  }
  if (dy === 0) {
    if (ay < box[1] || ay > box[3]) return null;
  } else {
    t0 = Math.max(t0, ((dy > 0 ? box[1] : box[3]) - ay) / dy);
    t1 = Math.min(t1, ((dy > 0 ? box[3] : box[1]) - ay) / dy);
  }
  return t0 <= t1 ? [t0, t1] : null;
}
