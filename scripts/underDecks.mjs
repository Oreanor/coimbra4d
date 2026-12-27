// The land under a place that brings its own ground: terraces drawn at their measured heights (lib/town/monuments/gardenPlan.ts) are finer than the drawn land,
// whose points lie ten to twenty metres apart. So the land is let down under them until none of it comes up through a terrace, at any of the engine's grids,
// and is left as nearly as it goes as it was beside them. All of it is weighed at once (least squares): a height that lies under a deep floor goes down as far as
// it must, for nobody sees it; one outside keeps its place. (Pressed one after another, each as far as its share in a triangle, the heights outside went down with
// those inside and those behind them came up for it: till 26.12.2026 there was a pit of 5 m under the arches of the aqueduct and humps in the street behind.) General: whoever can say how high a floor lies at a place (null: no floor there) can use it.

/** which heights of the relief the drawn land is made of at a place, and how much of each (as gridGround and sampleDem have it); `grid` 0: the relief itself */
function rowOf(X, Y, grid, px, dw) {
  const sum = new Map(), put = (p, q, w) => { const k = Math.floor(p), l = Math.floor(q), s = p - k, t = q - l; for (const [c, d, f] of [[0, 0, (1 - s) * (1 - t)], [1, 0, s * (1 - t)], [0, 1, (1 - s) * t], [1, 1, s * t]]) if (f * w > 1e-6) { const m = (l + d) * dw + k + c; sum.set(m, (sum.get(m) ?? 0) + f * w); } };
  if (!grid) put(X - 0.5, Y - 0.5, 1);
  else {
    const cell = px / grid, x = X / cell, y = Y / cell, i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    for (const [a, b, w] of u + v <= 1 ? [[i, j, 1 - u - v], [i + 1, j, u], [i, j + 1, v]] : [[i + 1, j + 1, u + v - 1], [i, j + 1, 1 - u], [i + 1, j, 1 - v]]) put(a * cell - 0.5, b * cell - 0.5, w);
  }
  return [[...sum.keys()], [...sum.values()]];
}

/** a floor that lies more than DUG m under the land is a deep one; beside such a one, within RIM m, nothing can be held up */
const DUG = 1, RIM = 6;
/** how much it counts that no land comes up through a floor, that land outside keeps its height, that a street does, and the relief itself beside the drawn land; and how much that a height stays where it was: outside, and under a deep floor */
const W = { floor: 100, out: 1, street: 12, fine: 0.3 }, SOFT = { out: 0.02, in: 0.002 };

/**
 * dem: heights, dw to a row, px to a tile's side, `at`: metres to pixels of it; box: [x0, z0, x1, z1] to look at, m; floor(x, z): how high the floor lies or null;
 * street(x, z): whether a street runs there. Returns how far the land comes up through a floor at most (under 0: it lies as deep below all of them), and how far a street has moved, m.
 */
export function pressUnder(dem, { dw, px, at, box: [x0, z0, x1, z1], floor, street, grids = [96, 128, 192], under = 0.2, step = 2, turns = 6 }) {
  const rows = [], drawn = (of, r) => { let h = 0; for (let k = 0; k < r.m.length; k++) h += of[r.m[k]] * r.w[k]; return h; }, was = Float64Array.from(dem);
  // (whether a floor much lower than the land here lies within RIM m)
  const cut = (x, z, h) => { for (const d of [RIM / 2, RIM]) for (let k = 0; k < 8; k++) { const y = floor(x + Math.cos(k * Math.PI / 4) * d, z + Math.sin(k * Math.PI / 4) * d); if (y !== null && y < h - 1.5) return true; } return false; };
  for (let z = z0; z <= z1; z += step) for (let x = x0; x <= x1; x += step) {
    const y = floor(x, z), [X, Y] = at(x, z);
    for (const grid of y === null ? [0, ...grids] : grids) {
      const [m, w] = rowOf(X, Y, grid, px, dw), r = { m, w, grid }, h = drawn(was, r);
      if (y === null) { const way = street(x, z); rows.push({ ...r, y: h, c: (way ? W.street : W.out) * (grid ? 1 : W.fine), kind: way ? 1 : 2 }); continue; }
      rows.push({ ...r, y: y - under, c: W.floor, kind: 0, top: y });
      // (a floor that lies about where the land did, with no deeper one close by: the land is to stay just under it)
      if (y >= h - DUG && !cut(x, z, h)) rows.push({ ...r, y: Math.min(h, y - under), c: W.out, kind: 3 });
    }
  }
  // the unknowns: the heights of the relief that any of it is drawn from; row i asks for the sum of w times those in k, from first[i] on
  const no = new Map(), N = rows.length, first = new Int32Array(N + 1); rows.forEach((r, i) => { first[i + 1] = first[i] + r.m.length; });
  const k = new Int32Array(first[N]), w = new Float64Array(first[N]); rows.forEach((r, i) => r.m.forEach((m, j) => { let q = no.get(m); if (q === undefined) no.set(m, q = no.size); k[first[i] + j] = q; w[first[i] + j] = r.w[j]; }));
  const n = no.size, of = [...no.keys()], base = Float64Array.from(of, (m) => was[m]), v = base.slice(), [ax, az] = at(0, 0), metre = 100 / (at(100, 0)[0] - ax);
  // (what lies under a deep floor may go as deep as it takes; the rest is seen, or nearly, and is held near where it was)
  const soft = Float64Array.from(of, (m) => { const y = floor((m % dw + 0.5 - ax) * metre, (Math.floor(m / dw) + 0.5 - az) * metre); return y !== null && y < was[m] - DUG ? SOFT.in : SOFT.out; });
  const read = (i, a) => { let h = 0; for (let j = first[i]; j < first[i + 1]; j++) h += a[k[j]] * w[j]; return h; };
  // least squares, by conjugate gradients; a floor counts only where the land comes up through it, so it is asked again which do (`turns`), each time from where the last one ended
  for (let turn = 0; turn < turns; turn++) {
    const on = []; for (let i = 0; i < N; i++) if (rows[i].kind || read(i, v) > rows[i].y - 0.02) on.push(i);
    const times = (a, out) => { for (let i = 0; i < n; i++) out[i] = soft[i] * a[i]; for (const i of on) { const t = read(i, a) * rows[i].c; for (let j = first[i]; j < first[i + 1]; j++) out[k[j]] += t * w[j]; } };
    const g = new Float64Array(n), q = new Float64Array(n), diag = soft.slice(); for (let i = 0; i < n; i++) g[i] = soft[i] * base[i]; for (const i of on) for (let j = first[i], { c, y } = rows[i]; j < first[i + 1]; j++) { g[k[j]] += c * y * w[j]; diag[k[j]] += c * w[j] ** 2; }
    times(v, q); const e = g.map((b, i) => b - q[i]), p = e.map((b, i) => b / diag[i]); let rs = 0; for (let i = 0; i < n; i++) rs += e[i] * p[i]; const stop = Math.max(rs * 1e-6, 1e-6);
    for (let go = 0; go < 120 && rs > stop; go++) { times(p, q); let pq = 0, next = 0; for (let i = 0; i < n; i++) pq += p[i] * q[i]; const a = rs / pq; for (let i = 0; i < n; i++) { v[i] += a * p[i]; e[i] -= a * q[i]; next += e[i] * e[i] / diag[i]; } const b = next / rs; rs = next; for (let i = 0; i < n; i++) p[i] = e[i] / diag[i] + b * p[i]; }
  }
  // what still comes up by a hand's breadth
  for (let go = 0, more = true; go < 200 && more; go++) { more = false; for (let i = 0; i < N; i++) if (!rows[i].kind) { const e = read(i, v) - rows[i].y - under * 0.25; if (e > 0.005) { let l = 0; for (let j = first[i]; j < first[i + 1]; j++) l += w[j] * w[j]; for (let j = first[i]; j < first[i + 1]; j++) v[k[j]] -= e * w[j] / l; more = true; } } }
  for (let i = 0; i < n; i++) dem[of[i]] = v[i];
  let up = -Infinity, moved = 0; for (const r of rows) { const e = drawn(dem, r); if (!r.kind) up = Math.max(up, e - r.top); else if (r.kind === 1 && r.grid) moved = Math.max(moved, Math.abs(e - r.y)); }
  return { up, moved };
}
