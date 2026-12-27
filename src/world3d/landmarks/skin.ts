import type * as THREE from 'three';
import { landmarkSolidTop, type Landmark, type LandmarkSolid } from './registry.ts';

// What wheels and feet stand on upon a landmark. Its solids are few and flat-topped: a dome is a stack of drums, a
// pitched roof a box, and whoever stood on them stood in the stone up to the knee. The solids still say where there is
// something to stand on and where a wall is; how high its top lies is read here from the faces the model is drawn with.

/** Triangles are looked up by squares of this side; the surface is worked out on a lattice this fine, a block at a time (m). */
const CELL = 2, STEP = 0.5, BLOCK = 16;
/** steeper faces than this (their normal's rise) are walls: nobody stands on them, and they cover next to nothing */
const WALL = 0.05;
/** a drawn top this much lower than the solid's still belongs to it; a face this near is the same one (m) */
const BELOW = 2.5, SAME = 0.05;
/** nodes round a block that its smoothing reads */
const EDGE = 2, SIDE = BLOCK + 1, WIDE = SIDE + EDGE * 2;

const cellOf = (x: number, z: number) => (Math.floor(x / CELL) + 32768) * 65536 + Math.floor(z / CELL) + 32768;

const inside = (ring: LandmarkSolid['rings'][number], x: number, z: number) => {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) if ((ring[i][1] > z) !== (ring[j][1] > z) && x < (ring[j][0] - ring[i][0]) * (z - ring[i][1]) / (ring[j][1] - ring[i][1]) + ring[i][0]) c = !c;
  return c;
};
const within = ({ rings }: LandmarkSolid, x: number, z: number) => inside(rings[0], x, z) && !rings.some((ring, i) => i > 0 && inside(ring, x, z));

/**
 * Levels a block's lattice to what is at least a metre and a half wide (its two outer rows are only read). Narrower things
 * carry nobody and swallow nobody: a balustrade, a cross, a statue on the parapet; the gap between two merlons.
 */
function broad(field: Float32Array) {
  const low = new Float32Array(field.length);
  for (let j = 1; j < WIDE - 1; j++) for (let i = 1; i < WIDE - 1; i++) {
    let least = Infinity;
    for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) least = Math.min(least, field[(j + q) * WIDE + i + p]);
    low[j * WIDE + i] = least;
  }
  for (let j = EDGE; j < WIDE - EDGE; j++) for (let i = EDGE; i < WIDE - EDGE; i++) {
    let most = 0;
    for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) most = Math.max(most, low[(j + q) * WIDE + i + p]);
    field[j * WIDE + i] = most;
  }
}

export class LandmarkSkin {
  /** corners of the faces, nine numbers each */
  private faces = new Float32Array(9 * 4096);
  private count = 0;
  private cells = new Map<number, number[]>();
  private blocks = new WeakMap<LandmarkSolid, Map<number, Float32Array>>();

  /** Takes the model's faces in, a little at a time. */
  *take(geometries: Iterable<THREE.BufferGeometry>): Generator<void, void> {
    let work = 0;
    for (const geometry of geometries) {
      const at = geometry.getAttribute('position'), rise = geometry.getAttribute('iGround'), index = geometry.getIndex();
      const corners = index?.count ?? at.count, p = new Float32Array(9);
      for (let i = 0; i + 2 < corners; i += 3) {
        for (let k = 0; k < 3; k++) {
          const v = index ? index.getX(i + k) : i + k;
          p[k * 3] = at.getX(v); p[k * 3 + 1] = at.getY(v) + (rise ? rise.getX(v) : 0); p[k * 3 + 2] = at.getZ(v);
        }
        if (++work > 3000) { work = 0; yield; }
        const ux = p[3] - p[0], uy = p[4] - p[1], uz = p[5] - p[2], vx = p[6] - p[0], vy = p[7] - p[1], vz = p[8] - p[2];
        const ny = uz * vx - ux * vz, size = Math.hypot(uy * vz - uz * vy, ny, ux * vy - uy * vx);
        if (!(Math.abs(ny) > size * WALL)) continue;
        if (this.count * 9 === this.faces.length) { const more = new Float32Array(this.faces.length * 2); more.set(this.faces); this.faces = more; }
        this.faces.set(p, this.count * 9);
        const x0 = Math.floor(Math.min(p[0], p[3], p[6]) / CELL), x1 = Math.floor(Math.max(p[0], p[3], p[6]) / CELL);
        const z0 = Math.floor(Math.min(p[2], p[5], p[8]) / CELL), z1 = Math.floor(Math.max(p[2], p[5], p[8]) / CELL);
        for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
          const key = cellOf(x * CELL, z * CELL), list = this.cells.get(key);
          if (list) list.push(this.count); else this.cells.set(key, [this.count]);
          work += 0.2;
        }
        this.count++;
      }
    }
    this.faces = this.faces.slice(0, this.count * 9);
  }

  /** (what faceTop finds over a point: heights, and whether each looks up) */
  private heights: number[] = [];
  private up: boolean[] = [];

  /**
   * The drawn top over a point, looking up from `top`: a face met from behind has stone under it, so we are inside and
   * go on up to it; one met from below is a ceiling with air under it, and there we stop. With nothing over it, the
   * nearest face below.
   */
  private faceTop(x: number, z: number, top: number) {
    const { faces, heights, up } = this;
    const list = this.cells.get(cellOf(x, z));
    if (!list) return top;
    heights.length = up.length = 0;
    let under = -Infinity;
    for (const t of list) {
      const o = t * 9, ax = faces[o], az = faces[o + 2], dx = x - ax, dz = z - az;
      const ux = faces[o + 3] - ax, uz = faces[o + 5] - az, vx = faces[o + 6] - ax, vz = faces[o + 8] - az;
      const den = ux * vz - uz * vx, u = (dx * vz - dz * vx) / den, v = (ux * dz - uz * dx) / den;
      if (!(u >= -1e-6 && v >= -1e-6 && u + v <= 1 + 1e-6)) continue;
      const y = faces[o + 1] * (1 - u - v) + faces[o + 4] * u + faces[o + 7] * v, looksUp = den < 0;
      if (y <= top + SAME) { if (looksUp && y > under) under = y; continue; }
      let i = heights.length;
      while (i > 0 && heights[i - 1] > y) { heights[i] = heights[i - 1]; up[i] = up[i - 1]; i--; }
      heights[i] = y; up[i] = looksUp;
    }
    let level = -Infinity;
    for (let i = 0; i < heights.length && up[i]; i++) level = heights[i];
    return level > -Infinity ? level : under > top - BELOW ? under : top;
  }

  private block(solid: LandmarkSolid, bx: number, bz: number) {
    let own = this.blocks.get(solid);
    if (!own) this.blocks.set(solid, own = new Map());
    const key = (bx + 32768) * 65536 + bz + 32768;
    let block = own.get(key);
    if (block) return block;
    const top = (solid.lift ?? 0) + solid.top;
    // how far the drawn top is over the solid's, and how far under it (only within its outline: beyond is somebody else's)
    const over = new Float32Array(WIDE * WIDE), below = new Float32Array(WIDE * WIDE);
    for (let j = 0; j < WIDE; j++) for (let i = 0; i < WIDE; i++) {
      // (a hair off the lattice: models love whole metres, and an edge has no height of its own)
      const x = (bx * BLOCK + i - EDGE) * STEP + 0.013, z = (bz * BLOCK + j - EDGE) * STEP + 0.017, d = this.faceTop(x, z, top) - top;
      if (d > 0) over[j * WIDE + i] = d;
      else if (d < 0 && within(solid, x, z)) below[j * WIDE + i] = -d;
    }
    broad(over); broad(below);
    block = new Float32Array(SIDE * SIDE);
    for (let j = 0; j < SIDE; j++) for (let i = 0; i < SIDE; i++) { const o = (j + EDGE) * WIDE + i + EDGE; block[j * SIDE + i] = top + over[o] - below[o]; }
    own.set(key, block);
    return block;
  }

  /** The drawn top of a solid over a point of the landmark's frame, metres over its base level. */
  topOf(solid: LandmarkSolid, x: number, z: number) {
    const gx = x / STEP, gz = z / STEP, bx = Math.floor(gx / BLOCK), bz = Math.floor(gz / BLOCK);
    const block = this.block(solid, bx, bz);
    const i = Math.min(BLOCK - 1, Math.floor(gx - bx * BLOCK)), j = Math.min(BLOCK - 1, Math.floor(gz - bz * BLOCK));
    const fx = gx - bx * BLOCK - i, fz = gz - bz * BLOCK - j, o = j * SIDE + i;
    return (block[o] * (1 - fx) + block[o + 1] * fx) * (1 - fz) + (block[o + SIDE] * (1 - fx) + block[o + SIDE + 1] * fx) * fz - (solid.lift ?? 0);
  }
}

const skins = new WeakMap<Landmark, LandmarkSkin>();
/** The model that stands is known face by face from now on; null: it is gone. */
export function setSkin(landmark: Landmark, skin: LandmarkSkin | null) { if (skin) skins.set(landmark, skin); else skins.delete(landmark); }

/** The top of a solid as it is drawn over a point of the landmark's frame (m over its base level); the solid's own while its model is not known. */
export function drawnTop(landmark: Landmark, solid: LandmarkSolid, x: number, z: number) {
  const skin = solid.hip ? undefined : skins.get(landmark);
  return skin ? skin.topOf(solid, x, z) : landmarkSolidTop(solid, x, z);
}
