// Which walls of the measured houses of 2026 have room for tiled eaves (ticket 232). The survey gives a roof that ends flush with the
// wall; lib/town/eaveLips.ts carries it out as far as an ordinary roof, but only over the stretches written here as `eaves`:
// [side of the outline, from, to], m along the side. Nothing else stands within REACH of them.
// Fronts whose wall goes up past the tiles have no eaves: data/parapet-fronts.json, with the height where the laser caught it, or
// with the span where only a crest or a stone dormer does.
import { readFileSync } from 'node:fs';
import { eaveLips } from '../../lib/town/eaveLips.ts';
import { flushRoofs } from '../../lib/town/houses.ts';
import { wallProfile } from '../../lib/town/roofPlanes.ts';
import { inRing } from '../../src/geometry/planar.ts';

/** Metres: the overhang with a hand's breadth to spare, between the places looked at, the shortest stretch, the cell of the index. */
const REACH = 0.45, STEP = 0.12, SHORT = 0.8, CELL = 24;
const PARAPETS = Map.groupBy(JSON.parse(readFileSync(new URL('../../data/parapet-fronts.json', import.meta.url), 'utf8')), (p) => p.seed);
const round = (v) => Math.round(v * 100) / 100;

/** The plan of a monument: its outline, or the box it was placed by. */
const planOf = (m) => {
  if (m.outline) return m.outline;
  const a = m.turn * Math.PI / 180, x = Math.sin(a), z = -Math.cos(a), [w, d] = m.size, at = (u, v) => [m.at[0] + z * u - x * v, m.at[1] - x * u - z * v];
  return [at(-w / 2, 0), at(w / 2, 0), at(w / 2, d), at(-w / 2, d)];
};

export function freeEaves(houses, monuments = []) {
  const cells = new Map(), key = (i, j) => i * 65536 + j;
  const put = (ring, owner) => {
    const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]);
    for (let i = Math.floor((Math.min(...xs) - 1) / CELL); i <= Math.floor((Math.max(...xs) + 1) / CELL); i++)
      for (let j = Math.floor((Math.min(...zs) - 1) / CELL); j <= Math.floor((Math.max(...zs) + 1) / CELL); j++) {
        const k = key(i, j);
        if (!cells.has(k)) cells.set(k, []);
        cells.get(k).push([ring, owner]);
      }
  };
  // street modules draw some plots corrected
  const flush = new Map();
  for (const h of houses) if (h.outline) { const f = flushRoofs(h); if (f?.roofs.length) flush.set(h, f); put(f?.outline ?? h.outline, h); }
  for (const m of monuments) put(planOf(m), null);
  const taken = (x, z, own) => (cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) ?? []).some(([ring, h]) => h !== own && inRing(x, z, ring));

  const sidesFree = (h, outline) => outline.flatMap((a, i) => {
    const b = outline[(i + 1) % outline.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < SHORT) return [];
    const x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l, n = Math.max(2, Math.round(l / STEP)), found = [];
    let start = -1;
    for (let m = 0; m <= n + 1; m++) {
      const u = m / n * l;
      const free = m <= n && [0.08, 0.25, REACH].every((d) => !taken(a[0] + x * u - z * d, a[1] + z * u + x * d, h));
      if (free && start < 0) start = m;
      if (!free && start >= 0) { if ((m - 1 - start) / n * l >= SHORT) found.push([i, round(start / n * l), round((m - 1) / n * l)]); start = -1; }
    }
    // Eaves meeting at a corner share its tip. With something standing there each stops at its own wall.
    const tip = (k, u) => {
      const p = outline[(k + outline.length - 1) % outline.length], c = outline[k], q = outline[(k + 1) % outline.length];
      const v = Math.hypot(c[0] - p[0], c[1] - p[1]) || 1e-6, w = Math.hypot(q[0] - c[0], q[1] - c[1]) || 1e-6;
      const e = [(p[1] - c[1]) / v + (c[1] - q[1]) / w, (c[0] - p[0]) / v + (q[0] - c[0]) / w], s = REACH / Math.max(0.5, (e[0] ** 2 + e[1] ** 2) / 2);
      return [0.5, 1].some((g) => taken(c[0] + e[0] * s * g, c[1] + e[1] * s * g, h));
    };
    for (const f of found) {
      if (f[1] < 0.02 && tip(i)) f[1] = 0.03;
      if (f[2] > l - 0.02 && tip((i + 1) % outline.length)) f[2] = round(l - 0.03);
    }
    return found;
  });
  return houses.map((h) => {
    const survey = flush.get(h);
    if (!survey) return h;
    const { outline, roofs, wings } = survey, parapets = PARAPETS.get(h.seed) ?? [], rim = parapets.find((p) => p.side === 0)?.high;
    let eaves = parapets.reduce((rows, p) => rows.flatMap(([i, from, to]) => p.side !== i ? [[i, from, to]] : p.span
      ? [[i, from, Math.min(to, p.span[0])], [i, Math.max(from, p.span[1]), to]].filter(([, u, v]) => v - u >= SHORT / 2) : []), sidesFree(h, outline));
    const [roof] = roofs;
    // over the highest tiles that come down to the street
    if (rim && !wings) h = { ...h, rim: round(rim + Math.max(...wallProfile(roof.planes, outline[0], outline[0], outline[1], roof.groups).map(([, y]) => y))) };
    // of a single roof only the sides it comes down to are worth keeping
    if (!wings && roof.ring.length === outline.length) eaves = eaves.filter(([i, from, to]) => {
      const walls = outline.map((a, k) => { const b = outline[(k + 1) % outline.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { l, party: k !== i, edge: k, spans: [[from, to]] }; });
      return eaveLips({ ring: outline, planes: roof.planes, groups: roof.groups, caps: roof.caps }, walls)[i].length;
    });
    return eaves.length ? { ...h, eaves } : h;
  });
}
