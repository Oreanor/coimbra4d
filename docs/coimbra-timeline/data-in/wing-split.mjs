// A house of one outline that is tall in one place and low in another (a tower on a shop floor, flats with garages behind) cut into pieces of one height each,
// where the map has its parts with their storeys (building:part). Used by wing-apply.mjs.
import { area, inside, plain } from '../../../scripts/town/outlines.mjs';

/** m: a part's corner this near the outline is meant to be on it; the smallest piece kept, m² */
const SNAP = 0.45, LEAST = 28;
const near = (p, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))), q = [a[0] + dx * t, a[1] + dz * t]; return [Math.hypot(p[0] - q[0], p[1] - q[1]), q]; };
function snapped(ring, rings) {
  const out = ring.map((p) => { let best = SNAP, to = p; for (const r of rings) for (const q of r) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best) { best = d; to = q; } } if (to !== p) return to; for (const r of rings) r.forEach((a, i) => { const [d, q] = near(p, a, r[(i + 1) % r.length]); if (d < best) { best = d; to = q; } }); return to; });
  return out.filter((p, i) => { const q = out[(i + 1) % out.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.02; });
}
/** Every edge of these rings and lines, cut wherever another meets it. */
function pieces(rings, lines) {
  const edges = [...rings.flatMap((r) => r.map((a, i) => [a, r[(i + 1) % r.length]])), ...lines], out = new Map(), nodes = [], node = (p) => { let i = nodes.findIndex((q) => Math.abs(p[0] - q[0]) < 0.1 && Math.abs(p[1] - q[1]) < 0.1); if (i < 0) i = nodes.push(p) - 1; return i; }; // (corners closer than a hand are one)
  for (const [a, b] of edges) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), at = [0, 1];
    for (const [c, d] of edges) {
      for (const p of [c, d]) { const [far] = near(p, a, b); if (far < 0.08) at.push(((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / (l * l)); }
      const rx = b[0] - a[0], rz = b[1] - a[1], sx = d[0] - c[0], sz = d[1] - c[1], w = rx * sz - rz * sx; if (Math.abs(w) < 1e-9) continue;
      const t = ((c[0] - a[0]) * sz - (c[1] - a[1]) * sx) / w, u = ((c[0] - a[0]) * rz - (c[1] - a[1]) * rx) / w; if (t > 0 && t < 1 && u >= 0 && u <= 1) at.push(t);
    }
    const all = at.filter((t) => t >= 0 && t <= 1).sort((p, q) => p - q).filter((t, i, s) => !i || (t - s[i - 1]) * l > 0.06);
    if ((1 - all.at(-1)) * l > 1e-6) all.length > 1 ? all[all.length - 1] = 1 : all.push(1);
    for (let i = 0; i + 1 < all.length; i++) { const p = [a[0] + rx0(a, b) * all[i], a[1] + rz0(a, b) * all[i]], q = [a[0] + rx0(a, b) * all[i + 1], a[1] + rz0(a, b) * all[i + 1]], k = [node(p), node(q)]; if (k[0] !== k[1]) out.set([Math.min(...k), Math.max(...k)].join(' '), [nodes[k[0]], nodes[k[1]], ...k]); }
  }
  return [...out.values()];
}
const rx0 = (a, b) => b[0] - a[0], rz0 = (a, b) => b[1] - a[1];
/** The rings round each kind of ground, `kind(x, z)` saying what lies where; its own ground is on the same hand all the way round, a hole's ring runs the other way. */
function regions(edges, kind) {
  const by = new Map();
  for (const [p, q, a, b] of edges) {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / l * 0.05, nz = (q[0] - p[0]) / l * 0.05, mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2, one = kind(mx + nx, mz + nz), other = kind(mx - nx, mz - nz); if (one === other) continue;
    if (one !== null) by.set(one, [...(by.get(one) ?? []), { p, q, a, b }]); if (other !== null) by.set(other, [...(by.get(other) ?? []), { p: q, q: p, a: b, b: a }]);
  }
  const out = new Map();
  for (const [k, list] of by) {
    const from = new Map(); for (const e of list) from.set(e.a, [...(from.get(e.a) ?? []), e]); const loops = [];
    for (const first of list) {
      if (first.used) continue; const loop = []; let e = first;
      while (e && !e.used) { e.used = true; loop.push(e.p); const on = (from.get(e.b) ?? []).filter((o) => !o.used), dir = Math.atan2(e.q[1] - e.p[1], e.q[0] - e.p[0]); e = on.length < 2 ? on[0] : on.map((o) => [((Math.atan2(o.q[1] - o.p[1], o.q[0] - o.p[0]) - dir + 3 * Math.PI) % (2 * Math.PI)), o]).sort((s, t) => t[0] - s[0])[0][1]; }
      if (loop.length > 2) loops.push(loop);
    }
    out.set(k, loops);
  }
  return out;
}
/** Storeys close enough to be one height. */
const alike = (a, b) => Math.abs(a - b) <= (Math.min(a, b) >= 8 ? 2 : 1);
/**
 * `ring`: the whole outline, its ground to the same hand as in data/outlines.json.gz; `floors`: of the whole; `parts`: [{ ring, floors | null, size }].
 * @returns {{ ring: [number, number][], floors: number }[] | null} the first is the largest of the house's own height, or null: it is one height, or nothing sound comes of it
 */
export function split(ring, floors, parts) {
  const size = Math.abs(area(ring)), use = parts.filter((p) => p.floors && p.size >= 45 && p.size < size * 0.97 && (p.size > size * 0.06 || p.size > 150)), kinds = [{ floors, size: 0 }];
  // heights: each part goes to the one it is like, the largest first
  for (const p of [...use].sort((a, b) => b.size - a.size)) { let k = kinds.find((q) => alike(q.floors, p.floors)); if (!k) kinds.push(k = { floors: p.floors, size: 0 }); p.kind = kinds.indexOf(k); k.size += p.size; k.sum = (k.sum ?? 0) + p.size * p.floors; }
  for (const k of kinds.slice(1)) k.floors = Math.round(k.sum / k.size);
  const cut = use.filter((p) => p.kind > 0); if (!cut.length) return null;
  const done = []; for (const p of [...use].sort((a, b) => b.size - a.size)) { p.on = snapped(p.ring, [ring, ...done]); if (p.on.length > 2) done.push(p.on); }
  const small = use.filter((p) => p.on.length > 2).sort((a, b) => a.size - b.size); let what = (x, z) => inside(ring, x, z) ? small.find((p) => inside(p.on, x, z))?.kind ?? 0 : null;
  // what is left of the house's own height is only a rim: it goes to the largest other
  const own = (() => { let n = 0, of = 0; const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]), step = Math.sqrt(size / 900); for (let x = Math.min(...xs) + step / 2; x < Math.max(...xs); x += step) for (let z = Math.min(...zs) + step / 2; z < Math.max(...zs); z += step) { const k = what(x, z); if (k !== null) { of++; if (k === 0) n++; } } return n / of; })();
  let first = 0; if (own * size < 45 || own < 0.08) { first = kinds.indexOf([...kinds.slice(1)].sort((a, b) => b.size - a.size)[0]); const was = what; what = (x, z) => { const k = was(x, z); return k === 0 ? first : k; }; }
  const lines = [], halves = []; let all;
  for (let tries = 0; tries < 6; tries++) {
    const kind = (x, z) => { const k = what(x, z); return k === null ? null : [k, ...halves.filter((h) => h.kind === k).map((h) => ((x - h.at[0]) * h.n[0] + (z - h.at[1]) * h.n[1] > 0 ? 1 : 0))].join(':'); };
    const found = regions(pieces([ring, ...small.map((p) => p.on)], lines), kind); all = []; let hole = null;
    for (const [k, loops] of found) for (const loop of loops) { const a = area(loop); if (a > 0) all.push({ kind: +k.split(':')[0], ring: area(ring) > 0 ? loop : [...loop].reverse(), size: Math.abs(a) }); else if (Math.abs(a) > 3) hole ??= { kind: +k.split(':')[0], loop }; }
    if (!hole) break; if (tries === 5) return null;
    // a tower that stands free in the middle of its low part: that is cut in two through the middle of the tower, square to its longest side
    const m = hole.loop.reduce((s, p) => [s[0] + p[0] / hole.loop.length, s[1] + p[1] / hole.loop.length], [0, 0]), long = ring.map((a, i) => [a, ring[(i + 1) % ring.length]]).sort((s, t) => Math.hypot(t[1][0] - t[0][0], t[1][1] - t[0][1]) - Math.hypot(s[1][0] - s[0][0], s[1][1] - s[0][1]))[0], l = Math.hypot(long[1][0] - long[0][0], long[1][1] - long[0][1]), n = [(long[1][0] - long[0][0]) / l, (long[1][1] - long[0][1]) / l];
    halves.push({ kind: hole.kind, at: m, n }); lines.push([[m[0] - n[1] * 400, m[1] + n[0] * 400], [m[0] + n[1] * 400, m[1] - n[0] * 400]]);
  }
  const clean = all.map((r) => ({ ...r, ring: plain(r.ring) })).map((r) => ({ ...r, size: Math.abs(area(r.ring)) })).filter((r) => r.ring.length > 2 && r.size >= LEAST), sum = clean.reduce((s, r) => s + r.size, 0);
  if (sum < size * 0.93 || sum > size * 1.02 || clean.length > 24) return null;
  clean.sort((a, b) => (b.kind === first) - (a.kind === first) || b.size - a.size); if (clean[0].kind !== first || clean.length < 2) return null;
  // (what is left between two parts and is too narrow to be a house of its own is as low as the lower of them)
  const low = Math.min(...clean.map((r) => kinds[r.kind].floors)), slim = (r) => { const round = r.ring.reduce((l, p, i) => { const q = r.ring[(i + 1) % r.ring.length]; return l + Math.hypot(q[0] - p[0], q[1] - p[1]); }, 0) / 2; return r.size / round < 3.6; };
  return clean.map((r, i) => ({ ring: r.ring, floors: i && r.kind === first && slim(r) ? low : kinds[r.kind].floors, own: r.kind === first }));
}
/** The largest piece of a house that lies on none of these others: where the map lets a canopy run over a shop, or the file has a corner of the same building already. */
export function without(ring, others) {
  const on = others.map((o) => snapped(o, [ring])), found = regions(pieces([ring, ...on], []), (x, z) => (inside(ring, x, z) && !on.some((o) => inside(o, x, z)) ? '0' : null)); let best = null, most = 0;
  for (const loops of found.values()) for (const loop of loops) if (area(loop) > most) { most = area(loop); best = plain(area(ring) > 0 ? loop : [...loop].reverse()); }
  return best;
}
