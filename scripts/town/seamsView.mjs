// What of a body is seen from behind: the eye of seams.mjs.
/** One view without perspective: what is met first in every cell, and whether from behind. Far off (`broad`) a line thinner than three cells is let pass; `coarse`: larger cells, for the round of all the monuments; `least`: m², less is not told.
 * `at`: three corners of three numbers to a face, in metres; `of`: its matter; `whose`: the body it belongs to; `own`: how many of the faces are looked at, the rest only hide. */
export function view({ at, of, whose, own }, [bearing, down], { broad = false, coarse = false, least = 0.5 } = {}) {
  const a = bearing * Math.PI / 180, b = down * Math.PI / 180, d = [Math.sin(a) * Math.cos(b), -Math.sin(b), Math.cos(a) * Math.cos(b)], r = [Math.cos(a), 0, -Math.sin(a)];
  const u = [d[1] * r[2] - d[2] * r[1], d[2] * r[0] - d[0] * r[2], d[0] * r[1] - d[1] * r[0]], n = at.length / 3, N = own * 3, P = new Float64Array(at.length);
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < n; i++) {
    const [x, y, z] = [at[3 * i], at[3 * i + 1], at[3 * i + 2]], p = x * r[0] + y * r[1] + z * r[2], q = x * u[0] + y * u[1] + z * u[2];
    P[3 * i] = p; P[3 * i + 1] = q; P[3 * i + 2] = x * d[0] + y * d[1] + z * d[2]; if (i >= N) continue; x0 = Math.min(x0, p); x1 = Math.max(x1, p); y0 = Math.min(y0, q); y1 = Math.max(y1, q);
  }
  const cell = coarse ? Math.max(0.2, (x1 - x0) / 700, (y1 - y0) / 700) : Math.max(0.1, (x1 - x0) / 1500, (y1 - y0) / 1500), w = Math.ceil((x1 - x0) / cell) + 2, h = Math.ceil((y1 - y0) / cell) + 2, near = new Float64Array(w * h).fill(Infinity), face = new Int32Array(w * h).fill(-1), back = new Uint8Array(w * h);
  const front = new Float64Array(w * h).fill(Infinity), shown = new Int32Array(w * h).fill(-1); // (what the viewer draws there: it leaves out every back)
  for (let f = 0; f < n / 3; f++) {
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = P.subarray(9 * f, 9 * f + 9), area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (Math.abs(area) < 1e-9) continue;
    // the frame of the view has its third axis away from the eye: a face turned to the eye runs the other way round in it
    const other = f >= own, behind = !other && facesAway(at, f, d);
    const i0 = Math.max(0, Math.floor((Math.min(ax, bx, cx) - x0) / cell)), i1 = Math.min(w - 1, Math.ceil((Math.max(ax, bx, cx) - x0) / cell)), j0 = Math.max(0, Math.floor((Math.min(ay, by, cy) - y0) / cell)), j1 = Math.min(h - 1, Math.ceil((Math.max(ay, by, cy) - y0) / cell));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = x0 + (i + 0.5) * cell, y = y0 + (j + 0.5) * cell, s = ((x - ax) * (cy - ay) - (cx - ax) * (y - ay)) / area, t = ((bx - ax) * (y - ay) - (x - ax) * (by - ay)) / area; if (s < -1e-6 || t < -1e-6 || s + t > 1 + 1e-6) continue;
      const z = az + s * (bz - az) + t * (cz - az), k = j * w + i;
      if (!behind && z < front[k]) { front[k] = z; shown[k] = f; }
      // two faces on one plane: the one turned to the eye is seen
      if (z < near[k] - 0.02 || (z < near[k] + 0.02 && back[k] && !behind)) { near[k] = z; face[k] = f; back[k] = behind ? 1 : 0; }
    }
  }
  // a lining right before a wall that faces the eye: the back is not drawn, the wall is, and nothing is open
  for (let k = 0; k < back.length; k++) if (back[k] && front[k] < near[k] + 0.35) { back[k] = 0; near[k] = front[k]; face[k] = shown[k]; }
  const where = (k) => { const p = x0 + (k % w + 0.5) * cell, q = y0 + (Math.floor(k / w) + 0.5) * cell, z = near[k]; return [0, 1, 2].map((i) => p * r[i] + q * u[i] + z * d[i]); };
  // what lies at the very foot is hidden by the ground
  for (let k = 0; k < back.length; k++) if (back[k] && where(k)[1] < 0.3) back[k] = 0;
  const seen = new Uint8Array(w * h), holes = [];
  for (let k = 0; k < back.length; k++) {
    if (!back[k] || seen[k]) continue;
    const heap = [k]; seen[k] = 1;
    for (let i = 0; i < heap.length; i++) for (const e of [-1, 1, -w, w, -w - 1, -w + 1, w - 1, w + 1]) { const q = heap[i] + e; if (q >= 0 && q < back.length && back[q] && !seen[q]) { seen[q] = 1; heap.push(q); } }
    const wide = !broad || heap.some((q) => [-1, 0, 1].every((e) => [-w, 0, w].every((o) => back[q + e + o])));
    const area = heap.length * cell * cell; if (area >= least && wide) holes.push({ area, at: where(heap[heap.length >> 1]), matter: of[face[heap[heap.length >> 1]]], of: whose[face[heap[heap.length >> 1]]] });
  }
  return { w, h, face, back, holes, d };
}
function facesAway(at, f, d) {
  const o = 9 * f, e = [at[o + 3] - at[o], at[o + 4] - at[o + 1], at[o + 5] - at[o + 2]], g = [at[o + 6] - at[o], at[o + 7] - at[o + 1], at[o + 8] - at[o + 2]];
  return (e[1] * g[2] - e[2] * g[1]) * d[0] + (e[2] * g[0] - e[0] * g[2]) * d[1] + (e[0] * g[1] - e[1] * g[0]) * d[2] > 0;
}
