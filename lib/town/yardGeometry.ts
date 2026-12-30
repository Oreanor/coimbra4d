import { boxOf, inRing, scanRing } from '../../src/geometry/planar.ts';
import type { P, Town } from './city.ts';

/** Sample the districts on an 8 m grid. Later districts cover earlier ones.
 * Keep the discrete owner separate from the smoothed density at the town edge. */
export function quarterGrid(quarters: NonNullable<Town['quarters']>, x0: number, z0: number, width: number, height: number) {
  const step = 8, cols = Math.ceil(width / step) + 2, rows = Math.ceil(height / step) + 2;
  const owner = new Int16Array(cols * rows).fill(-1), hits: number[] = [];
  let density = new Float32Array(cols * rows);
  quarters.forEach((q, index) => {
    if (q.kind === 'farms') return;
    const [west, north, east, south] = boxOf(q.outline);
    const first = Math.max(0, Math.floor((west - x0) / step));
    const last = Math.min(cols - 1, Math.floor((east - x0) / step) + 1);
    const top = Math.max(0, Math.floor((north - z0) / step));
    const bottom = Math.min(rows - 1, Math.floor((south - z0) / step) + 1);
    const value = q.kind === 'town' ? 1 : 0.35 + 0.65 * Math.min(1, q.built / 0.6);
    for (let j = top; j <= bottom; j++) {
      scanRing(q.outline, z0 + j * step, hits);
      // Compare in world coordinates to keep the same half-open edges as inRing.
      let i = first;
      for (let h = 0; h + 1 < hits.length; h += 2) {
        while (i <= last && x0 + i * step < hits[h]) i++;
        while (i <= last && x0 + i * step < hits[h + 1]) {
          const k = j * cols + i++;
          owner[k] = index;
          density[k] = value;
        }
      }
    }
  });

  for (let pass = 0; pass < 2; pass++) {
    const next = new Float32Array(density.length);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      let sum = 0, count = 0;
      for (let b = Math.max(0, j - 1); b <= Math.min(rows - 1, j + 1); b++) {
        for (let a = Math.max(0, i - 1); a <= Math.min(cols - 1, i + 1); a++) {
          sum += density[b * cols + a];
          count++;
        }
      }
      next[j * cols + i] = sum / count;
    }
    density = next;
  }

  // Open country can skip interpolation for every cell in the square.
  const occupied = new Uint8Array(density.length);
  for (let k = 0; k + cols + 1 < occupied.length; k++) {
    if (density[k] + density[k + 1] + density[k + cols] + density[k + cols + 1] > 0.02) occupied[k] = 1;
  }
  function townAt(x: number, z: number) {
    const u = (x - x0) / step, v = (z - z0) / step, i = Math.floor(u), j = Math.floor(v), k = j * cols + i;
    if (!occupied[k]) return null;
    const a = u - i, b = v - j;
    return (density[k] * (1 - a) + density[k + 1] * a) * (1 - b) +
      (density[k + cols] * (1 - a) + density[k + cols + 1] * a) * b;
  }
  function quarterAt(x: number, z: number) {
    const i = Math.round((x - x0) / step), j = Math.round((z - z0) / step);
    return i < 0 || j < 0 || i >= cols || j >= rows ? undefined : quarters[owner[j * cols + i]];
  }
  return { townAt, quarterAt };
}

/** Project many cell centres onto the same outline. Store the start, direction
 * and inverse squared length once per edge. */
function outlineDistance(ring: readonly P[]) {
  const edges = new Float64Array(ring.length * 5);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dz = b[1] - a[1];
    const k = i * 5;
    edges[k] = a[0];
    edges[k + 1] = a[1];
    edges[k + 2] = dx;
    edges[k + 3] = dz;
    edges[k + 4] = 1 / (dx * dx + dz * dz || 1);
  }
  return (x: number, z: number) => {
    let least = Infinity;
    for (let k = 0; k < edges.length; k += 5) {
      const px = x - edges[k], pz = z - edges[k + 1], dx = edges[k + 2], dz = edges[k + 3];
      const t = Math.max(0, Math.min(1, (px * dx + pz * dz) * edges[k + 4]));
      const u = px - dx * t, v = pz - dz * t;
      least = Math.min(least, u * u + v * v);
    }
    return Math.sqrt(least);
  };
}

type Grid = { x0: number; z0: number; cell: number; wide: number; high: number };

/** Visit the cell centres in a padded rectangle, clipped to the chart. */
export function gridVisitor({ x0, z0, cell, wide, high }: Grid) {
  return (ax: number, az: number, bx: number, bz: number, more: number, visit: (k: number, x: number, z: number) => void) => {
    const i0 = Math.max(0, Math.floor((ax - more - x0) / cell));
    const i1 = Math.min(wide - 1, Math.floor((bx + more - x0) / cell));
    const j0 = Math.max(0, Math.floor((az - more - z0) / cell));
    const j1 = Math.min(high - 1, Math.floor((bz + more - z0) / cell));
    for (let j = j0; j <= j1; j++) {
      const z = z0 + (j + 0.5) * cell;
      for (let i = i0; i <= i1; i++) visit(j * wide + i, x0 + (i + 0.5) * cell, z);
    }
  };
}

export type Plot = { at: P; turn: number; w: number; d: number; ring?: readonly P[] };

/** The nearest wall, its owner and the orientation of each plot for garden rows. */
export function plotGrid(lots: readonly Plot[], cells: number, depth: number, over: ReturnType<typeof gridVisitor>) {
  const wall = new Float32Array(cells).fill(depth), whose = new Int32Array(cells).fill(-1);
  const looks = lots.map(({ turn }) => ({ s: Math.sin(turn * Math.PI / 180), c: Math.cos(turn * Math.PI / 180) }));
  lots.forEach(({ at: [ax, az], w, d, ring }, id) => {
    const take = (k: number, off: number) => {
      if (off < wall[k]) { wall[k] = off; whose[k] = id; }
    };
    if (ring && ring.length > 2) {
      const [west, north, east, south] = boxOf(ring), distance = outlineDistance(ring);
      over(west, north, east, south, depth * 0.7, (k, x, z) => {
        // Only a strictly closer wall can change the owner. Compare edge
        // distances before testing the interior, even for overlapping lots.
        const limit = wall[k];
        if (!limit || x < west - limit || x > east + limit || z < north - limit || z > south + limit) return;
        const off = distance(x, z);
        if (off >= limit) return;
        const insideBox = x >= west && x <= east && z >= north && z <= south;
        take(k, insideBox && inRing(x, z, ring) ? 0 : off);
      });
      return;
    }
    const { s, c } = looks[id], far = Math.hypot(w / 2, d) + 1;
    over(ax - far, az - far, ax + far, az + far, depth, (k, x, z) => {
      const limit = wall[k];
      if (!limit) return;
      const px = x - ax, pz = z - az, u = Math.abs(px * c + pz * s) - w / 2;
      if (u >= limit) return;
      const out = px * s - pz * c, v = Math.max(out, -out - d);
      if (v >= limit) return;
      if (u <= 0 || v <= 0) take(k, Math.max(0, u, v));
      else take(k, Math.hypot(u, v));
    });
  });
  return { wall, whose, looks };
}
