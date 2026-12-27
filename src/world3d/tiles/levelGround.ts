// The relief under some great buildings has the building itself in it: the height data were taken from above, roof and
// all, and the ground in the game climbs to a false hill there (Todai-ji's court, the dome of Florence). A landmark
// may name rings (Landmark.level) with the height of the true ground at their corners: inside, the ground is the
// smooth sheet stretched between them. landmarks/trueGround holds more of the same: whole old towns whose streets are
// buried in roofs, and rings round which the ground runs over to the data's own. Done to the source pixels, each by its own place on the earth, so every tile
// that borrows them reads the same ground.

import { fromLandmarkFrame, LANDMARKS, toLandmarkFrame, type Landmark } from '../landmarks/registry.ts';
import { TRUE_GROUND, TRUE_TOWNS, type Corner } from '../landmarks/trueGround.ts';
import { DEM_SIZE } from './dem.ts';

/** The height over a point of the sheet stretched between a ring's corners, or null outside the ring
 *  (mean value coordinates: along the edges the straight line between the corners, a slope stays a slope). */
export function sheetAt(ring: readonly Corner[], x: number, z: number): number | null {
  let inside = false, sum = 0, weight = 0;
  const n = ring.length;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const [ax, az] = ring[i], [bx, bz] = ring[j];
    if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) inside = !inside;
  }
  if (!inside) return null;
  for (let i = 0; i < n; i++) {
    const [ax, az, h] = ring[i], [px, pz] = ring[(i + n - 1) % n], [qx, qz, qh] = ring[(i + 1) % n];
    const x0 = ax - x, z0 = az - z, x1 = px - x, z1 = pz - z, x2 = qx - x, z2 = qz - z;
    const r0 = Math.hypot(x0, z0), r1 = Math.hypot(x1, z1), r2 = Math.hypot(x2, z2);
    if (r0 < 1e-6) return h;
    const before = x1 * z0 - x0 * z1, after = x0 * z2 - x2 * z0, dot = x0 * x2 + z0 * z2;
    // on the edge to the next corner
    if (Math.abs(after) < 1e-9 && dot < 0) return (h * r2 + qh * r0) / (r0 + r2);
    let w = 0;
    if (Math.abs(before) > 1e-9) w += (r1 - (x1 * x0 + z1 * z0) / r0) / before;
    if (Math.abs(after) > 1e-9) w += (r2 - dot / r0) / after;
    sum += w * h; weight += w;
  }
  return sum / weight;
}

/** How far a point outside a ring is from it, and the sheet's height at the nearest place of its edge. */
export function edgeAt(ring: readonly Corner[], x: number, z: number): { distance: number; height: number } {
  let distance = Infinity, height = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, az, ah] = ring[j], [bx, bz, bh] = ring[i], dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    const d = Math.hypot(ax + dx * t - x, az + dz * t - z);
    if (d < distance) { distance = d; height = ah + (bh - ah) * t; }
  }
  return { distance, height };
}

type Frame = Pick<Landmark, 'anchor' | 'heading'>;
type Ring = { ring: readonly Corner[]; blend: number; box: [x0: number, z0: number, x1: number, z1: number] };
/** `apart`: what lies inside one of its rings is not drawn towards the edge of another. */
type Site = { frame: Frame; rings: Ring[]; town: boolean; apart: boolean };

/** What touches a tile of the relief: the towns first, the landmarks in them over them. */
function sitesOn(landmarks: readonly Landmark[], z: number, tx: number, ty: number) {
  const size = 2 ** z, found: Site[] = [];
  const add = (frame: Frame, rings: readonly (readonly Corner[])[], blend: number, town = false, apart = false) => {
    const own: Ring[] = [];
    for (const ring of rings) {
      const xs = ring.map((c) => c[0]), zs = ring.map((c) => c[1]);
      const box: Ring['box'] = [Math.min(...xs) - blend, Math.min(...zs) - blend, Math.max(...xs) + blend, Math.max(...zs) + blend];
      const at = [[0, 1], [2, 1], [2, 3], [0, 3]].map(([i, j]) => fromLandmarkFrame(frame, box[i], box[j]));
      const x = at.map(([lng]) => (lng + 180) / 360 * size - tx);
      const y = at.map(([, lat]) => (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * size - ty);
      if (Math.min(...x) < 1 && Math.max(...x) > 0 && Math.min(...y) < 1 && Math.max(...y) > 0) own.push({ ring, blend, box });
    }
    if (own.length) found.push({ frame, rings: own, town, apart });
  };
  if (landmarks === LANDMARKS) for (const { anchor, ground } of TRUE_TOWNS) add({ anchor, heading: 0 }, ground.rings, ground.blend, true);
  for (const landmark of landmarks) {
    if (landmark.level) add(landmark, landmark.level, 0);
    const ground = TRUE_GROUND[landmark.id];
    if (ground) add(landmark, ground.rings, ground.blend, false, ground.apart);
  }
  return found;
}

/** A town's sheet is kilometres wide and has no features: worked out at every eighth pixel, straight in between.
 *  Null where the square of the lattice is not all inside the ring. */
const STEP = 8, LATTICE = DEM_SIZE / STEP + 1;
function latticeOf(frame: Frame, ring: readonly Corner[], at: (i: number, j: number) => [number, number]) {
  const sheet = Array.from({ length: LATTICE * LATTICE }, (_, k) => sheetAt(ring, ...toLandmarkFrame(frame, ...at(k % LATTICE * STEP, Math.floor(k / LATTICE) * STEP))));
  return (i: number, j: number) => {
    const u = i / STEP, v = j / STEP, a = Math.floor(u), b = Math.floor(v), k = b * LATTICE + a, fu = u - a, fv = v - b;
    const p = sheet[k], q = sheet[k + 1], r = sheet[k + LATTICE], s = sheet[k + LATTICE + 1];
    return p === null || q === null || r === null || s === null ? null : (p * (1 - fu) + q * fu) * (1 - fv) + (r * (1 - fu) + s * fu) * fv;
  };
}

/** How far the water lies under the streets at a point of a tile, metres (`corner`: its north-west corner in Mercator
 *  metres; `x`, `z` from there), or null where no town of trueGround touches it. The same from whichever tile it is asked. */
export function quayOver(corner: readonly [number, number], span: number): ((x: number, z: number) => number) | null {
  const R = 6378137, lngLat = (x: number, z: number): [number, number] => [(corner[0] + x) / R * 180 / Math.PI, Math.atan(Math.sinh((corner[1] - z) / R)) * 180 / Math.PI];
  const ends = [lngLat(0, 0), lngLat(span, span)], near = TRUE_TOWNS.filter(({ anchor, ground, quay }) => {
    if (!quay) return false;
    const [a, b] = ends.map((p) => toLandmarkFrame({ anchor, heading: 0 }, ...p)), ring = ground.rings[0], xs = ring.map((c) => c[0]), zs = ring.map((c) => c[1]), e = ground.blend;
    return Math.min(...xs) - e < b[0] && Math.max(...xs) + e > a[0] && Math.min(...zs) - e < b[1] && Math.max(...zs) + e > a[1];
  });
  if (!near.length) return null;
  return (x, z) => {
    let deep = 0;
    for (const { anchor, ground: { rings: [ring], blend }, quay = 0 } of near) {
      const p = toLandmarkFrame({ anchor, heading: 0 }, ...lngLat(x, z));
      if (sheetAt(ring, ...p) !== null) { deep = Math.max(deep, quay); continue; }
      const t = edgeAt(ring, ...p).distance / blend;
      if (t < 1) deep = Math.max(deep, quay * (1 - t * t * (3 - 2 * t)));
    }
    return deep;
  };
}

/** Whether the ground at a point of a tile was set by hand, round a landmark (`level`, TRUE_GROUND), or null where no such place touches it.
 *  It has no noise to take out: the streets' grading leaves it as it is, terraces and all. Whole towns' sheets are gentle and graded like any ground. */
export function givenIn(corner: readonly [number, number], span: number): ((x: number, z: number) => boolean) | null {
  const R = 6378137, lngLat = (x: number, z: number): [number, number] => [(corner[0] + x) / R * 180 / Math.PI, Math.atan(Math.sinh((corner[1] - z) / R)) * 180 / Math.PI];
  const size = 2 * Math.PI * R / span, z = Math.round(Math.log2(size)), half = Math.PI * R;
  const sites = sitesOn(LANDMARKS, z, Math.round((corner[0] + half) / span), Math.round((half - corner[1]) / span)).filter(({ town }) => !town);
  if (!sites.length) return null;
  return (x, y) => sites.some(({ frame, rings }) => {
    const p = toLandmarkFrame(frame, ...lngLat(x, y));
    return rings.some(({ ring, box }) => p[0] >= box[0] && p[0] <= box[2] && p[1] >= box[1] && p[1] <= box[3] && sheetAt(ring, ...p) !== null);
  });
}

/** Takes the false hills out of a decoded tile of the relief, in place. */
export function levelGround(dem: Float32Array, z: number, tx: number, ty: number, landmarks: readonly Landmark[] = LANDMARKS) {
  const sites = sitesOn(landmarks, z, tx, ty), size = 2 ** z;
  if (!sites.length) return dem;
  const at = (i: number, j: number): [number, number] => [(tx + (i + 0.5) / DEM_SIZE) / size * 360 - 180,
    Math.atan(Math.sinh(Math.PI * (1 - 2 * (ty + (j + 0.5) / DEM_SIZE) / size))) * 180 / Math.PI];
  const towns = sites.map(({ frame, rings, town }) => town ? latticeOf(frame, rings[0].ring, at) : null);
  for (let j = 0; j < DEM_SIZE; j++) for (let i = 0; i < DEM_SIZE; i++) {
    const [lng, lat] = at(i, j);
    // each frame once a pixel, and only the rings in whose box it falls
    for (let s = 0; s < sites.length; s++) {
      const { frame, rings, apart } = sites[s], quick = towns[s]?.(i, j) ?? null;
      if (quick !== null) { dem[j * DEM_SIZE + i] = quick; continue; }
      const [x, z] = toLandmarkFrame(frame, lng, lat), k = j * DEM_SIZE + i;
      if (apart) {
        let own: number | null = null, near: { distance: number; height: number } | null = null, reach = 0;
        for (const { ring, blend, box } of rings) {
          if (x < box[0] || z < box[1] || x > box[2] || z > box[3]) continue;
          own = sheetAt(ring, x, z) ?? own;
          if (own !== null) continue;
          const edge = edgeAt(ring, x, z);
          if (edge.distance < blend && (!near || edge.distance < near.distance)) { near = edge; reach = blend; }
        }
        if (own !== null) dem[k] = own;
        else if (near) { const t = near.distance / reach; dem[k] = near.height + (dem[k] - near.height) * t * t * (3 - 2 * t); }
        continue;
      }
      for (const { ring, blend, box } of rings) {
        if (x < box[0] || z < box[1] || x > box[2] || z > box[3]) continue;
        const height = sheetAt(ring, x, z);
        if (height !== null) { dem[k] = height; continue; }
        if (!blend) continue;
        const edge = edgeAt(ring, x, z), t = edge.distance / blend;
        if (t < 1) dem[k] = edge.height + (dem[k] - edge.height) * t * t * (3 - 2 * t);
      }
    }
  }
  return dem;
}
