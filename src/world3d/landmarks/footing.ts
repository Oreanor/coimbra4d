import * as THREE from 'three';
import type { Landmark, LandmarkSolid } from './registry.ts';

// A landmark is level and the ground under it is not: where the ground falls away from its walls lower than its own
// foundations go, plain masonry runs on down to it. Made of the solids that begin at the ground, on the ground as it
// lies in the game and up to where the model's own faces end, so no model has to guess how deep to build. For collisions the solids go down too (solidFoot).

/** Solids that begin no higher than this over their level stand on the ground. */
const STANDS_AT = 0.6;
/** How far below its level such a solid still stops a car, metres. */
const FOOTING_DEPTH = 14;

/** Where a solid begins for whoever runs into it, over its base level. */
export const solidFoot = (solid: LandmarkSolid) => solid.base > STANDS_AT ? solid.base : solid.base - FOOTING_DEPTH;

/** A step along a wall, how deep the masonry goes into the ground, how far inside the wall's face it stays, how far up behind it. */
const STEP = 4, INTO = 0.6, INSIDE = 0.06, BEHIND = 0.12, LOWEST = 0.35;

/** Faces of a model this high over its level are not its foot; how fine its foot is known, metres. */
const LOW = 3, CELL = 1;
const cellOf = (x: number, z: number) => (Math.floor(x / CELL) + 32768) * 65536 + Math.floor(z / CELL) + 32768;
export type Foot = { at: (x: number, z: number) => number | null; key: string | null };

/** How low a model's own faces come at each place, and what its walls are made of down there. Tens of milliseconds for a palace: a little at a time. */
export function* footOf(parts: Iterable<readonly [key: string, geometry: THREE.BufferGeometry]>): Generator<void, Foot> {
  const lowest = new Map<number, number>(), walls = new Map<string, number>();
  const a = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3(), n = new THREE.Vector3();
  for (const [key, geometry] of parts) {
    const at = geometry.getAttribute('position'), rise = geometry.getAttribute('iGround');
    let wall = 0, work = 0;
    for (let i = 0; i + 2 < at.count; i += 3) {
      if (Math.min(at.getY(i), at.getY(i + 1), at.getY(i + 2)) > LOW) continue;
      a.fromBufferAttribute(at, i); u.fromBufferAttribute(at, i + 1).sub(a); v.fromBufferAttribute(at, i + 2).sub(a);
      const area = n.crossVectors(u, v).length() / 2;
      if (Math.abs(n.y) < area) wall += area;
      if (rise) { a.y += rise.getX(i); u.y += rise.getX(i + 1) - rise.getX(i); v.y += rise.getX(i + 2) - rise.getX(i); }
      const steps = Math.min(400, Math.ceil(Math.max(u.length(), v.length(), u.distanceTo(v)) / (CELL * 0.9)));
      if ((work += 4 + steps * steps / 2) > 8000) { work = 0; yield; }
      for (let j = 0; j <= steps; j++) for (let k = 0; j + k <= steps; k++) {
        const cell = cellOf(a.x + (u.x * j + v.x * k) / steps, a.z + (u.z * j + v.z * k) / steps), y = a.y + (u.y * j + v.y * k) / steps;
        if (!(lowest.get(cell)! <= y)) lowest.set(cell, y);
      }
    }
    if (!NO_STONE.test(key)) walls.set(key, wall);
  }
  const best = [...walls].sort((p, q) => q[1] - p[1])[0];
  return {
    key: best?.[1] ? best[0] : null,
    at(x, z) {
      const own = lowest.get(cellOf(x, z));
      if (own !== undefined) return own;
      let near: number | null = null;
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const y = lowest.get(cellOf(x + i * CELL, z + j * CELL)); if (y !== undefined && (near === null || y < near)) near = y; }
      return near;
    },
  };
}
/** What no foundation is made of. */
const NO_STONE = /glass|pane|screen|water|bath|dark|lead|copper|steel|iron|bronze|metal|gold|frame|rail|cable|lamp|leaf|wood|door|^leg$|^deck$/;

const inside = (ring: readonly (readonly [number, number])[], x: number, z: number) => {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) if ((ring[i][1] > z) !== (ring[j][1] > z) && x < (ring[j][0] - ring[i][0]) * (z - ring[i][1]) / (ring[j][1] - ring[i][1]) + ring[i][0]) c = !c;
  return c;
};

/**
 * The masonry under a landmark in its own frame, position and normal; `ground`: the ground over the landmark's, metres.
 * An empty geometry where nothing hangs, null while the ground is not known everywhere.
 */
export function footingUnder(landmark: Landmark, foot: Foot['at'], ground: (x: number, z: number) => number | null): THREE.BufferGeometry | null {
  const data: number[] = [], standing = landmark.collider.filter((s) => s.base <= STANDS_AT && !s.hip);
  for (const solid of standing) {
    const level = solid.lift ?? 0;
    for (let r = 0; r < solid.rings.length; r++) {
      const ring = solid.rings[r];
      let turn = 0;
      for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length]; turn += a[0] * b[1] - b[0] * a[1]; }
      // out of the solid: a court's edge faces into the court
      const side = Math.sign(turn) * (r ? -1 : 1);
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i], b = ring[(i + 1) % ring.length], length = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (length < 0.05) continue;
        const nx = (b[1] - a[1]) / length * side, nz = -(b[0] - a[0]) / length * side, n = Math.max(1, Math.ceil(length / STEP));
        const reach = (x: number, z: number) => Math.min(level, foot(x, z) ?? level + Math.min(0, solid.top));
        let last: [top: number, low: number] | null = null;
        for (let j = 0; j <= n; j++) {
          const x = a[0] + (b[0] - a[0]) * j / n, z = a[1] + (b[1] - a[1]) * j / n, here = ground(x, z);
          if (here === null) return null;
          const top = reach(x, z), low = Math.min(top, here - INTO), from = last;
          last = [top, low];
          if (!from || Math.max(from[0] - from[1], top - low) < INTO + LOWEST) continue;
          // between two solids of one body there is no face to carry down
          const mx = a[0] + (b[0] - a[0]) * (j - 0.5) / n + nx * 0.4, mz = a[1] + (b[1] - a[1]) * (j - 0.5) / n + nz * 0.4;
          const beyond = foot(mx, mz);
          if (beyond !== null && beyond > Math.min(from[0], top) - 0.5 && standing.some((o) => o !== solid && inside(o.rings[0], mx, mz) && !o.rings.slice(1).some((h) => inside(h, mx, mz)))) continue;
          const px = a[0] + (b[0] - a[0]) * (j - 1) / n - nx * INSIDE, pz = a[1] + (b[1] - a[1]) * (j - 1) / n - nz * INSIDE, qx = x - nx * INSIDE, qz = z - nz * INSIDE;
          const corners = [[px, from[0] + BEHIND, pz], [qx, top + BEHIND, qz], [qx, low, qz], [px, from[1], pz]];
          // seen from outside, whichever way the ring runs
          for (const k of side > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) data.push(...corners[k], nx, 0, nz);
        }
      }
    }
  }
  const geometry = new THREE.BufferGeometry(), buffer = new THREE.InterleavedBuffer(new Float32Array(data), 6);
  geometry.setAttribute('position', new THREE.InterleavedBufferAttribute(buffer, 3, 0));
  geometry.setAttribute('normal', new THREE.InterleavedBufferAttribute(buffer, 3, 3));
  if (data.length) { geometry.computeBoundingBox(); geometry.computeBoundingSphere(); }
  return geometry;
}
