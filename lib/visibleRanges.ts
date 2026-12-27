import * as THREE from 'three';
import type { SurfaceCells } from '../src/world3d/tiles/surfaceGeometry.ts';

/** Ordered runs in an immutable triangle index. Three draws the first run,
 * binding its program and VAO. Submit the rest together, as in HouseRuns.
 * Small gaps and overflow cost extra triangles, never missing ones. */
export class VisibleRanges {
  private readonly offsets = new Int32Array(24);
  private readonly counts = new Int32Array(24);
  private first = 0;
  private end = 0;
  private firstEnd = 0;
  private n = 0;
  private extra = 0;

  private readonly bytes: number;
  private readonly gap: number;
  constructor(bytes: number, gap: number) { this.bytes = bytes; this.gap = gap; }

  clear() { this.first = this.end = this.n = this.extra = 0; }

  add(start: number, end: number) {
    if (!this.end) this.first = start;
    else if (start - this.end >= this.gap && this.n < this.offsets.length) {
      if (!this.n) this.firstEnd = this.end;
      this.offsets[this.n] = start * this.bytes;
      this.counts[this.n++] = 0;
    } else start = this.end;
    if (this.n) {
      this.counts[this.n - 1] += end - start;
      this.extra += end - start;
    }
    this.end = end;
  }

  begin(geometry: THREE.BufferGeometry, split: boolean) {
    const end = split && this.n ? this.firstEnd : this.end;
    geometry.setDrawRange(this.first, end - this.first);
  }

  finish(renderer: THREE.WebGLRenderer) {
    if (!this.n) return;
    const gl = renderer.getContext();
    const ext = renderer.extensions.get('WEBGL_multi_draw') as WEBGL_multi_draw;
    ext.multiDrawElementsWEBGL(gl.TRIANGLES, this.counts, 0,
      this.bytes === 2 ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT, this.offsets, 0, this.n);
    renderer.info.update(this.extra, gl.TRIANGLES, 1);
  }
}

/** The map packs already contain the bounds of all triangles in each of
 * 8×8 cells. Keep the original order, including overlapping land covers. */
export class LandRanges {
  private readonly visible = new Uint8Array(64);
  private readonly box = new THREE.Box3();
  private readonly runs: VisibleRanges;
  private readonly cells: SurfaceCells;
  constructor(cells: SurfaceCells, bytes: number) {
    this.cells = cells;
    this.runs = new VisibleRanges(bytes, 384 * 3);
  }

  choose(view: THREE.Frustum, matrix: THREE.Matrix4, relief: number) {
    const { boxes, ends } = this.cells, { box, visible, runs } = this;
    // WorldTiles only translates and scales the horizontal axes.
    const m = matrix.elements, x = m[12], z = m[14], sx = m[0], sz = m[10];
    let changed = false;
    for (let b = 0; b < boxes.length; b += 8) {
      if (boxes[b] === Infinity) continue;
      box.min.set(x + boxes[b] * sx - 2, boxes[b + 1] + boxes[b + 6] * relief - 2, z + boxes[b + 2] * sz - 2);
      box.max.set(x + boxes[b + 3] * sx + 2, boxes[b + 4] + boxes[b + 7] * relief + 2, z + boxes[b + 5] * sz + 2);
      const hit = view.intersectsBox(box) ? 1 : 0;
      if (visible[b / 8] !== hit) { visible[b / 8] = hit; changed = true; }
    }
    if (changed) {
      runs.clear();
      let start = 0;
      for (let i = 0; i < ends.length; i++) {
        const packed = ends[i], end = packed >>> 6;
        if (visible[packed & 63]) runs.add(start, end);
        start = end;
      }
    }
    return runs;
  }
}
