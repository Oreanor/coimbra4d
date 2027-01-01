import { SPECIES, type SpeciesId } from '../species.ts';
import type { P, Street } from './city.ts';
import { stands } from './city.ts';
import { groundsOf, roadway, type Green } from './greens.ts';

// The trees of today's town, one by one, as the air photographs of 2023 and 2025 have them (data/crowns.json.gz, made by
// sites/coimbra-timeline/data-in/crowns.py). Within their reach nothing else that is a tree is planted by rule: where the
// photograph has none there is none. What kind a tree is no photograph tells: it is taken from the list of the park or the
// avenue it stands in (data/greens.json), else from what is common there, and must be able to have so broad a crown.

export type Crowns = { reach: number; at: number[]; heights?: ReadonlyMap<number, number> };
export type Crown = { id: SpeciesId; x: number; y: number; size: number; lidar?: boolean; /** by the kerb of a street */ row: boolean };
/** The first snapshot the photographs speak for. */
export const PHOTO_FROM = 2018;
/** What was set down tree by tree, by plans and papers, stays as it is. */
const HAND = /^(botanico|sereia|manga)/;
const ANY: [SpeciesId, number][] = [['lime', 3], ['oak', 2], ['plane', 2], ['olive', 2], ['cherry', 2], ['ash', 1], ['cedar', 1], ['pine', 1], ['evergreenOak', 1]];
const TREES = new Map(SPECIES.filter((s) => s.height > 3 && s.form !== 'reeds' && s.form !== 'candle' && s.form !== 'palm').map((s) => [s.id as SpeciesId, s.height * s.spread]));
const TALL = new Map(SPECIES.map((s) => [s.id as string, s.height]));
const lot = (a: number, b: number) => { let n = Math.imul(Math.round(a * 10), 0x85ebca6b) ^ Math.imul(Math.round(b * 10), 0xc2b2ae35); n = Math.imul(n ^ (n >>> 15), 0x27d4eb2d); n = Math.imul(n ^ (n >>> 13), 0x165667b1); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const offLine = (x: number, y: number, a: P, b: P) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); };

/** The trees of the photographs, and `rules`: whether something else of a kind and size may still be planted at a place. */
export function photographed({ reach, at, heights }: Crowns, greens: readonly Green[], streets: readonly Street[], year: number, far: number) {
  const whose = groundsOf(greens, year, far), hand = greens.filter((g) => HAND.test(g.id) && g.ring && stands(g, year)), byHand = groundsOf(hand, year, far), out: Crown[] = [];
  // (a tree of a street that is on the map has its own entry, with its kind: the crown over it is the same tree)
  const mapped = greens.filter((g) => g.id.startsWith('street-tree-') && stands(g, year)).flatMap((g) => g.at ?? []);
  const near = streets.filter((s) => s.kind !== 'square' && stands(s, year)).map((s) => ({ s, reach: s.width / 2 + 3, x0: Math.min(...s.line.map((p) => p[0])) - 20, x1: Math.max(...s.line.map((p) => p[0])) + 20, y0: Math.min(...s.line.map((p) => p[1])) - 20, y1: Math.max(...s.line.map((p) => p[1])) + 20 }));
  const rows = new Map(greens.filter((g) => g.kind === 'row' && stands(g, year)).flatMap((g) => (g.streets ?? []).map((id) => [id, g] as const)));
  const counted = greens.filter((g) => g.counted && g.ring && stands(g, year)), told = counted.length ? groundsOf(counted, year, far) : undefined;
  for (let i = 0; i < at.length; i += 3) {
    const [x, y, r] = [at[i] / 10, at[i + 1] / 10, at[i + 2] / 10]; if (byHand(x, y) || told?.(x, y)) continue;
    let way: Street | undefined, best = Infinity;
    for (const n of near) if (x > n.x0 && x < n.x1 && y > n.y0 && y < n.y1) for (let k = 1; k < n.s.line.length; k++) { const d = offLine(x, y, n.s.line[k - 1], n.s.line[k]); if (d < n.reach && d < best) { best = d; way = n.s; } }
    // (a crown leans over the carriageway: its stem stands on the pavement)
    let px = x, py = y; const kerb = way && way.width >= 6 && way.kind !== 'lane' ? roadway(way.width).half + 0.75 : 0;
    if (way && best < kerb) { if (best < 0.5 || kerb - best > r + 0.5) continue; const [a, b] = foot(way.line, x, y); px = a + (x - a) * kerb / best; py = b + (y - b) * kerb / best; }
    if (mapped.some(([a, b]) => Math.abs(a - px) < 3 && Math.hypot(a - px, b - py) < 3)) continue;
    const kinds = ((way && rows.get(way.id)) ?? whose(x, y))?.species.filter(([id]) => TREES.has(id)) ?? [], wide = 2 * r, fits = (list: readonly [SpeciesId, number][]) => list.filter(([id]) => { const k = wide / TREES.get(id)!; return k > 0.3 && k < 1.35; });
    const height = year === 2026 ? heights?.get(at[i] * 100000 + at[i + 1]) : undefined;
    const pool = fits(kinds).length ? fits(kinds) : fits(ANY).length ? fits(ANY) : ANY;
    // Keep the park's species list and prefer forms that can have both the
    // photographed width and the measured height. A return may be a neighbour.
    const matched = height ? pool.filter(([id]) => {
      const ratio = height / TALL.get(id)! * TREES.get(id)! / wide;
      return ratio >= 0.6 && ratio <= 1.5;
    }) : [];
    const list = matched.length ? matched : pool;
    let t = lot(x, y) * list.reduce((a, [, n]) => a + n, 0), id = list[0][0];
    for (const [k, n] of list) if ((t -= n) < 0) { id = k; break; }
    const widthSize = Math.min(1.35, Math.max(0.3, wide / TREES.get(id)!));
    const size = height ? Math.max(0.25, 0.6 * widthSize, Math.min(1.6, 1.5 * widthSize, height / TALL.get(id)!)) : widthSize;
    out.push({ id, x: px, y: py, size, row: !!way, ...(height ? { lidar: true } : {}) });
  }
  return { trees: out, rules: (id: string, size: number, x: number, y: number) => Math.abs(x) > reach || Math.abs(y) > reach || TALL.get(id)! * size < 3 || !!byHand(x, y) };
}
function foot(line: readonly P[], x: number, y: number): P {
  let best = Infinity, at: P = line[0];
  for (let k = 1; k < line.length; k++) { const a = line[k - 1], b = line[k], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))), q: P = [a[0] + dx * t, a[1] + dy * t], d = Math.hypot(x - q[0], y - q[1]); if (d < best) { best = d; at = q; } }
  return at;
}
