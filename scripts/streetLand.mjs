// The land under the streets of a year. A street lies level from side to side, as it was laid: the land beside its middle takes the middle's height, and goes
// back to the hill's own a little way behind the houses' fronts. Along the street the slope is evened out where no cart could have gone up.
//
// The land is drawn by flat triangles ten to twenty metres wide, whose corners lie beside the street more often than in it. What is right in the relief
// would go up and down in waves there. So the corners round every street are moved, softly and as little as it takes, till the drawn land has the street's
// own height along its middle, at each of the engine's grids.

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** how far beside a street its height goes on, m, and in how many more it goes over into the hill's; how steep a way may be along itself, a stair, and the deck of a small bridge */
const FLAT = 2.5, EASE = 10, RISE = 0.28, STAIR = 0.65, DECK = 0.03;
/** ways nearer to each other than REACH m lie no more one above the other than a bank of CROSS between them can climb */
const REACH = 9, CROSS = 0.4;
/** the corners: how boldly a round mends (LAX), how much the edges of a lane of 4 m (EDGE; those of a broad street less, by the square of its breadth: they reach the ground its houses stand on), the relief itself (FINE) and the coarsest grid (COARSE) count beside the drawn middle, how much of what was moved each round gives back (BACK: the houses beside a street are to stay on their ground), how far a height may go at most, m */
const LAX = 0.6, EDGE = 0.35, FINE = 0.1, COARSE = 0.3, BACK = 0.05, MOST = 3;

/** The middles of the ways, a place every `pace` m or less: x, y, how far along, whose; of a bridge its two ends, for what lies under it is not its own. */
export function middles(ways, pace = 4) {
  return ways.map((way) => {
    const mids = [], line = way.kind === 'bridge' ? [way.line[0], way.line.at(-1)] : way.line;
    line.forEach((q, i) => {
      if (!i) { mids.push({ x: q[0], y: q[1], s: 0 }); return; }
      const p = line[i - 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = way.kind === 'bridge' ? 1 : Math.max(1, Math.ceil(l / pace)), from = mids.at(-1).s;
      if (l > 0.01) for (let k = 1; k <= n; k++) mids.push({ x: p[0] + (q[0] - p[0]) * k / n, y: p[1] + (q[1] - p[1]) * k / n, s: from + l * k / n });
    });
    return mids;
  });
}
/**
 * How high each of those places is to lie: as the land does, but nowhere steeper than a way of its kind may be, and alike where two ways meet.
 * `free(x, y)`: 0 where the land may not be moved (by a building's wall: what the ways have there, they keep), 1 where it may.
 */
export function levelled(ways, mids, land, free) {
  const all = [], links = [];
  for (const [w, list] of mids.entries()) {
    const raw = list.map((m) => land(m.x, m.y)), { kind } = ways[w], most = kind === 'steps' ? STAIR : kind === 'bridge' ? DECK : ways[w].rise ?? RISE; // (rise: a ramp known to be steeper)
    list.forEach((m, i) => { m.free = free(m.x, m.y); m.h = m.free > 0.5 ? (raw[Math.max(0, i - 1)] + 2 * raw[i] + raw[Math.min(raw.length - 1, i + 1)]) / 4 : raw[i]; m.way = w; if (i) links.push([all.length - 1, all.length, most * (m.s - list[i - 1].s) + 0.01]); all.push(m); });
  }
  // where another way passes or ends; and one that runs close by lies no more above it or below than the land between them can climb
  const near = new Map(), key = (x, y) => Math.floor(x / REACH) * 65536 + Math.floor(y / REACH);
  all.forEach((m, i) => { const k = key(m.x, m.y); (near.get(k) ?? near.set(k, []).get(k)).push(i); });
  all.forEach((m, i) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const j of near.get(key(m.x + a * REACH, m.y + b * REACH)) ?? []) if (j > i && all[j].way !== m.way) { const d = Math.hypot(all[j].x - m.x, all[j].y - m.y); if (d < REACH) links.push([i, j, d < 3 ? RISE * d + 0.02 : RISE * 3 + CROSS * (d - 3)]); } });
  for (let round = 0; round < 3000; round++) {
    let worst = 0;
    for (let n = 0; n < links.length; n++) {
      const [i, j, most] = links[round % 2 ? links.length - 1 - n : n], a = all[i], b = all[j], over = b.h - a.h, sum = a.free + b.free; if (Math.abs(over) <= most || sum < 0.02) continue;
      const by = over - Math.sign(over) * most; a.h += by * a.free / sum; b.h -= by * b.free / sum; worst = Math.max(worst, Math.abs(by));
    }
    if (worst < 0.01) break;
  }
  return mids;
}

/** Which heights of the relief the drawn land is made of at a place, and how much of each (as underDecks.mjs has it); `grid` 0: the relief itself. */
function rowOf(X, Y, grid, px, dw) {
  const sum = new Map(), put = (p, q, w) => { const k = Math.floor(p), l = Math.floor(q), s = p - k, t = q - l; for (const [c, d, f] of [[0, 0, (1 - s) * (1 - t)], [1, 0, s * (1 - t)], [0, 1, (1 - s) * t], [1, 1, s * t]]) if (f * w > 1e-6) { const m = (l + d) * dw + k + c; sum.set(m, (sum.get(m) ?? 0) + f * w); } };
  if (!grid) put(X - 0.5, Y - 0.5, 1);
  else {
    const cell = px / grid, x = X / cell, y = Y / cell, i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    for (const [a, b, w] of u + v <= 1 ? [[i, j, 1 - u - v], [i + 1, j, u], [i, j + 1, v]] : [[i + 1, j + 1, u + v - 1], [i, j + 1, 1 - u], [i + 1, j, 1 - v]]) put(a * cell - 0.5, b * cell - 0.5, w);
  }
  return sum;
}

/**
 * dem: heights, dw to a row, px to a tile's side; `at`: metres to pixels of it, `metre`: how wide a pixel is, m; `free`: for every height 0 … 1, how far it may be
 * moved (0 in a building and close by its walls, where the ground goes by its floor, and in the river). A small bridge among the ways moves no land, but its two ends are kept near one height. Returns how far the drawn land is off the middles after it, m.
 */
export function layStreets(dem, { dw, px, at, metre, ways, free, grids = [96, 128, 192], rounds = 60 }) {
  const dh = dem.length / dw, read = (grid) => (x, y) => { const [X, Y] = at(x, y), u = X - 0.5, v = Y - 0.5, i = Math.max(0, Math.min(dw - 2, Math.floor(u))), j = Math.max(0, Math.min(dh - 2, Math.floor(v))), a = u - i, b = v - j, m = j * dw + i; return (grid[m] * (1 - a) + grid[m + 1] * a) * (1 - b) + (grid[m + dw] * (1 - a) + grid[m + dw + 1] * a) * b; };
  const land = read(dem), may = read(free), mids = levelled(ways, middles(ways), land, may);
  // first the relief: every point near a street takes the height of the nearest place of its middle, of several streets the nearer one's the more
  const sum = new Map();
  for (const [w, way] of ways.entries()) if (way.kind !== 'bridge') {
    const half = way.width / 2 + FLAT, soft = half + EASE, more = soft / metre + 1, best = new Map(), line = mids[w];
    for (let n = 1; n < line.length; n++) {
      const a = line[n - 1], b = line[n], [ax, ay] = at(a.x, a.y), [bx, by] = at(b.x, b.y), dx = bx - ax, dy = by - ay, ll = dx * dx + dy * dy || 1;
      for (let j = Math.max(0, Math.floor(Math.min(ay, by) - more)); j <= Math.min(dh - 1, Math.max(ay, by) + more); j++) for (let i = Math.max(0, Math.floor(Math.min(ax, bx) - more)); i <= Math.min(dw - 1, Math.max(ax, bx) + more); i++) {
        const X = i + 0.5 - ax, Y = j + 0.5 - ay, t = Math.max(0, Math.min(1, (X * dx + Y * dy) / ll)), off = Math.hypot(X - dx * t, Y - dy * t) * metre; if (off >= soft) continue;
        const k = j * dw + i, old = best.get(k); if (!old || off < old[0]) best.set(k, [off, a.h + (b.h - a.h) * t]);
      }
    }
    for (const [k, [off, h]] of best) { const top = 1 - smooth(half, soft, off), v = (top / (1 + off)) ** 2, s = sum.get(k); if (!s) sum.set(k, [v * h, v, top]); else { s[0] += v * h; s[1] += v; s[2] = Math.max(s[2], top); } }
  }
  for (const [k, [h, all, top]] of sum) if (all > 1e-9) dem[k] += (h / all - dem[k]) * top * free[k];

  // then the drawn land: along the middles as high as the street is to lie, along the edges as nearly as it goes
  const rows = [], SPREAD = [[0, 0, 1], [1, 0, 0.5], [-1, 0, 0.5], [0, 1, 0.5], [0, -1, 0.5], [1, 1, 0.25], [1, -1, 0.25], [-1, 1, 0.25], [-1, -1, 0.25]];
  const ask = (x, y, y0, kind) => {
    const [X, Y] = at(x, y); if (X < 4 || Y < 4 || X > dw - 5 || Y > dh - 5) return;
    for (const grid of [0, ...grids]) {
      const row = rowOf(X, Y, grid, px, dw), wide = new Map(); let n = 0;
      for (const [m, w] of row) for (const [i, j, g] of SPREAD) { const k = m + j * dw + i, v = w * g * free[m] * free[k]; if (v > 1e-4) wide.set(k, (wide.get(k) ?? 0) + v); }
      for (const [m, w] of row) n += w * (wide.get(m) ?? 0);
      if (n > 0.02) rows.push({ m: [...row.keys()], w: [...row.values()], k: Int32Array.from(wide.keys()), v: Float32Array.from(wide.values(), (v) => v / Math.max(n, 0.12)), y: y0, kind, grid });
    }
  };
  for (const [w, line] of mids.entries()) if (ways[w].kind !== 'bridge') for (let n = 1; n < line.length; n++) {
    const a = line[n - 1], b = line[n], l = b.s - a.s; if (l < 0.05) continue; const nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l, half = Math.max(1, ways[w].width / 2 - 0.5);
    for (const t of l > 2.5 ? [0.25, 0.75] : [0.5]) { const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t, h = a.h + (b.h - a.h) * t; ask(x, y, h, 0); if (l > 2 && t < 0.5) for (const s of [-half, half]) ask(x + nx * s, y + ny * s, h, half); }
  }
  const moved = new Set(), base = dem.slice(), drawn = (r) => { let h = 0; for (let i = 0; i < r.m.length; i++) h += dem[r.m[i]] * r.w[i]; return h; };
  for (const r of rows) for (const k of r.k) moved.add(k);
  // (the first rounds are bold, the later ones settle what pulls both ways half way between)
  for (let go = 0; go < rounds; go++) { const lax = LAX * (1 - go / rounds) ** 1.5 + 0.02; for (let i = 0; i < rows.length; i++) {
    const r = rows[go % 2 ? rows.length - 1 - i : i], by = (r.y - drawn(r)) * lax * (r.kind ? EDGE * Math.min(1, 1.5 / r.kind) ** 2 : r.grid ? (r.grid < 128 ? COARSE : 1) : FINE); if (Math.abs(by) > 0.0005) for (let n = 0; n < r.k.length; n++) { const k = r.k[n]; dem[k] = Math.max(base[k] - MOST, Math.min(base[k] + MOST, dem[k] + by * r.v[n])); }
  } if (go < rounds - 6) for (const k of moved) dem[k] += (base[k] - dem[k]) * BACK; }
  const off = grids.map((grid) => { const all = rows.filter((r) => !r.kind && r.grid === grid).map((r) => Math.abs(drawn(r) - r.y)).sort((a, b) => a - b); return { grid, mean: all.reduce((s, v) => s + v, 0) / (all.length || 1), most: all.at(-1) ?? 0, few: all[Math.floor(all.length * 0.98)] ?? 0 }; });
  return { mids, off };
}
