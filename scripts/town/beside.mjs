// Where a neighbour of 2026 or 1934 stands against a wall, and how high: the general rule puts windows on every free side and does not look
// next door (ticket 473). Written on the house as `beside`, in the terms of `adjoining`; lib/town/houses.ts leaves out what is covered.
// Houses with an observed `adjoining`, sides with an observed row of openings and the fronts seen from the street keep what they have.
import { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings, surveyedPlot } from '../../lib/town/houses.ts';
import { inRing } from '../../src/geometry/planar.ts';

/** Metres: between the places looked at, out from the wall (a slot of two hands between two houses has no windows either), the cell of the index. */
const STEP = 0.4, OUT = [0.06, 0.2], CELL = 24;
/** The frame round an opening, m. */
const WIDE = 0.12;

/** The height of a house over a place: the highest face there of the far model, which has the walls and the roofs in full. */
function heightsOf(h, year) {
  const kit = new MeshKit();
  buildHouse(kit, h, year, 2);
  const faces = [];
  for (const a of kit.parts.values()) for (let k = 0; k + 17 < a.length; k += 18) {
    const x = a[k], z = a[k + 2], u = a[k + 6], w = a[k + 8], p = a[k + 12], t = a[k + 14];
    const det = (u - x) * (t - z) - (w - z) * (p - x);
    if (Math.abs(det) > 1e-6) faces.push([x, a[k + 1], z, u, a[k + 7], w, p, a[k + 13], t, det]);
  }
  return (px, pz) => {
    let top = -Infinity;
    for (const [x, y, z, u, v, w, p, s, t, det] of faces) {
      const b = ((px - x) * (t - z) - (pz - z) * (p - x)) / det, c = ((u - x) * (pz - z) - (w - z) * (px - x)) / det;
      if (b >= -1e-6 && c >= -1e-6 && b + c <= 1 + 1e-6) top = Math.max(top, y + b * (v - y) + c * (s - y));
    }
    return top;
  };
}

const manual = (h) => !h.outline || h.adjoining || h.streetWalls?.length || h.front?.profile?.measured?.adjoining || h.front?.profile?.parts;
const round = (v) => Math.round(v * 100) / 100;

export function besideNeighbours(all, year = 2026) {
  // The street modules give a house another outline or floor when it is drawn: its walls are counted by that one, and `beside` is read by it.
  const houses = all.map((h) => h.outline ? surveyedPlot(h, year) : h);
  const cells = new Map(), key = (i, j) => i * 65536 + j, heights = new Map();
  for (const h of houses) if (h.outline) {
    const xs = h.outline.map((p) => p[0]), zs = h.outline.map((p) => p[1]);
    for (let i = Math.floor(Math.min(...xs) / CELL); i <= Math.floor(Math.max(...xs) / CELL); i++)
      for (let j = Math.floor(Math.min(...zs) / CELL); j <= Math.floor(Math.max(...zs) / CELL); j++) {
        const k = key(i, j);
        if (!cells.has(k)) cells.set(k, []);
        cells.get(k).push(h);
      }
  }
  const topAt = (h, x, z) => {
    let top = -Infinity;
    for (const o of cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) ?? []) {
      if (o === h || !inRing(x, z, o.outline)) continue;
      if (!heights.has(o)) heights.set(o, heightsOf(o, year));
      top = Math.max(top, heights.get(o)(x, z));
    }
    return top;
  };
  // most houses touch nobody: that is seen from the outlines alone, before any model is made
  const near = (h) => h.outline.some((a, i) => {
    const b = h.outline[(i + 1) % h.outline.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l;
    for (let u = Math.min(0.2, l / 2); u < l; u += 0.5) {
      for (const out of OUT) {
        const px = a[0] + x * u - z * out, pz = a[1] + z * u + x * out;
        if (cells.get(key(Math.floor(px / CELL), Math.floor(pz / CELL)))?.some((o) => o !== h && inRing(px, pz, o.outline))) return true;
      }
    }
    return false;
  });
  return all.map((raw, n) => {
    const h = houses[n];
    if (manual(raw) || manual(h) || !near(h)) return raw;
    const ring = h.outline;
    // how high the neighbour stands along a wall, `u` from its left end; out from the wall is to the left of its run
    const along = (edge) => {
      const a = ring[edge], b = ring[(edge + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l;
      return { l, at: (u) => Math.max(...OUT.map((out) => topAt(h, a[0] + x * u - z * out, a[1] + z * u + x * out))) };
    };
    const mine = (edge) => !(h.front && (edge === 0 || h.front.sides?.[edge]));
    const sections = openings(new MeshKit(), h, year), rows = [];
    // (the parts of a house in several volumes count their walls anew)
    if (sections.length !== ring.length || sections.some((s, i) => s.k !== i)) return raw;
    for (const { k, levels, floors, l } of sections) {
      if (!mine(k) || !floors.length) continue;
      const wall = along(k);
      if (Math.abs(wall.l - l) > 0.1) continue;
      for (const [i, holes] of floors.entries()) for (const o of holes) {
        if (k === 0 && i === 0 && o.pane === 'door') continue;
        const from = Math.max(0.05, l / 2 + o.u - o.half - WIDE), to = Math.min(l - 0.05, l / 2 + o.u + o.half + WIDE), n = Math.max(2, Math.ceil((to - from) / STEP));
        const sill = h.floor + levels[i] + o.y0; // (a roof that comes up to the frame leaves the light free)
        let top = -Infinity;
        for (let j = 0; j <= n; j++) top = Math.max(top, wall.at(from + (to - from) * j / n));
        if (top <= sill) continue;
        const start = round(l / 2 + o.u - o.half), end = round(l / 2 + o.u + o.half), same = rows.find((r) => r.edge === k && Math.abs(r.start - start) < 0.02 && Math.abs(r.end - end) < 0.02);
        // no higher than this opening: the wall above it is judged by itself
        const high = round(Math.min(top, h.floor + levels[i] + o.y1));
        if (same) same.top = Math.max(same.top, high); else rows.push({ edge: k, start, end, top: high });
      }
    }
    // the storeys under the street, on the falling side of the plot
    if (h.floor - h.foot > 1.4) for (const { k, l, floors } of sections) {
      if (!mine(k) || !floors.length || l < 2) continue;
      const wall = along(k), n = Math.ceil(l / 0.8);
      for (let i = 0; i < n; i++) {
        const top = Math.min(h.floor, wall.at((i + 0.5) * l / n));
        if (top < h.foot + 0.8) continue;
        const last = rows.at(-1), start = round(i * l / n), end = round((i + 1) * l / n);
        if (last?.below && last.edge === k && last.end === start && Math.abs(last.top - top) < 0.8) { last.end = end; last.top = Math.max(last.top, round(top)); }
        else rows.push({ edge: k, start, end, top: round(top), below: true });
      }
    }
    return rows.length ? { ...raw, beside: rows } : raw;
  });
}
