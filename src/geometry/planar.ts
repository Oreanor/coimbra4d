type Point = readonly [number, number];
type Ring = readonly Point[];
export type Box = readonly [number, number, number, number];

export function boxOf(points: Ring, padding = 0): Box {
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const [x, z] of points) {
    x0 = Math.min(x0, x); z0 = Math.min(z0, z);
    x1 = Math.max(x1, x); z1 = Math.max(z1, z);
  }
  return [x0 - padding, z0 - padding, x1 + padding, z1 + padding];
}

// Only called for edges straddling z. The strict comparison counts a shared vertex once.
function crossing(a: Point, b: Point, z: number) {
  return (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0];
}

export function inRing(x: number, z: number, ring: Ring) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j];
    if ((a[1] > z) !== (b[1] > z) && x < crossing(a, b, z)) hit = !hit;
  }
  return hit;
}

/** Unordered boundaries, including separate islands and nested cutouts. */
export function inEvenOdd(x: number, z: number, rings: readonly Ring[]) {
  let hit = false;
  for (const ring of rings) if (inRing(x, z, ring)) hit = !hit;
  return hit;
}

/** A single outer boundary followed by holes. */
export function inPolygon([x, z]: Point, rings: readonly Ring[]) {
  if (!rings.length || !inRing(x, z, rings[0])) return false;
  for (let i = 1; i < rings.length; i++) if (inRing(x, z, rings[i])) return false;
  return true;
}

/** Sorted endpoints for a horizontal raster row. Reuse the buffer across rows. */
export function scanRing(ring: Ring, z: number, hits: number[]) {
  hits.length = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j];
    if ((a[1] > z) !== (b[1] > z)) hits.push(crossing(a, b, z));
  }
  hits.sort((a, b) => a - b);
}

export function segmentDistanceSquared(point: Point, a: Point, b: Point) {
  const dx = b[0] - a[0], dz = b[1] - a[1];
  const x = point[0] - a[0], z = point[1] - a[1];
  const t = Math.max(0, Math.min(1, (x * dx + z * dz) / (dx * dx + dz * dz || 1)));
  return (x - t * dx) ** 2 + (z - t * dz) ** 2;
}

/** How far a circle must move to clear the nearest edge, including holes. */
export function polygonPenetrationDepth(point: Point, radius: number, polygon: readonly Ring[]) {
  let nearestSquared = Infinity;
  for (const ring of polygon) {
    for (let i = 0; i < ring.length; i++) {
      nearestSquared = Math.min(nearestSquared, segmentDistanceSquared(point, ring[i], ring[(i + 1) % ring.length]));
    }
  }
  if (!Number.isFinite(nearestSquared)) return 0;

  const distance = Math.sqrt(nearestSquared);
  if (inPolygon(point, polygon)) return radius + distance;
  return distance < radius ? radius - distance : 0;
}

export function circleHitsPolygon(point: Point, radius: number, polygon: readonly Ring[]) {
  if (inPolygon(point, polygon)) return true;
  const limit = radius * radius;
  for (const ring of polygon) {
    for (let i = 0; i < ring.length; i++) {
      if (segmentDistanceSquared(point, ring[i], ring[(i + 1) % ring.length]) <= limit) return true;
    }
  }
  return false;
}
