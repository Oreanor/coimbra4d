import { boxOf, inRing, scanRing } from '../../src/geometry/planar.ts';
import { stands, type Known, type P, type Street, type Years } from './city.ts';
import type { SpeciesId } from '../species.ts';

// What people planted: gardens, closes of convents, avenues, riverside belts, and today's woods as the map has them, each with its years
// (data/greens.json, metres from the forum as in all the base). scripts/land.mjs sows them; what grows by itself, and the fields, are a rule
// there and keep out of these areas. `at` in an entry is single trees as a plan of the town has them, one by one.

export type Green = Years & Known & {
  id: string;
  /** a wood stands close, with undergrowth, on its own litter; scrub is low and thin, bushes and young trees; a marsh is reeds; a grove is open under its trees; a garden is trees strewn about lawns and beds; an orchard stands in rows;
   *  a row goes along a line or along streets; a hedge is clipped box, one length after another; trees are single ones; in the open nothing grows but grass */
  kind: 'wood' | 'scrub' | 'marsh' | 'grove' | 'garden' | 'orchard' | 'row' | 'hedge' | 'trees' | 'open';
  ring?: P[];
  line?: P[];
  /** streets by their id: a row stands on each pavement (or on the sides said), by the kerb */
  streets?: string[]; sides?: (1 | -1)[];
  /** single trees */
  at?: P[];
  /** surveyed in an open square inside a large building, with the same clearances as a row */
  onSquare?: boolean;
  /** the kinds and how many of each to the others */
  species: [SpeciesId, number][];
  /** from one to the next, m */
  spacing?: number;
  /** how big they stood in these years to the full grown, 1 if not said */
  size?: number;
  /** an orchard's rows, degrees from the east towards the south */
  turn?: number;
  /** what share of the places is planted, 0.92 if not said */
  share?: number;
  /** every tree within its ring is on a list: what an air photograph has there as a crown is that tree again, or its shadow (crowns.ts) */
  counted?: true;
};

export type Sown = { id: SpeciesId; x: number; y: number; size: number; /** 0..1 of a whole turn, for what has a long side */ turn?: number; /** it may stand on a pavement, or in a court */ row: boolean; green: Green };

const lot = (a: number, b: number, k: number) => { let n = Math.imul(Math.round(a * 10), 0x85ebca6b) ^ Math.imul(Math.round(b * 10), 0xc2b2ae35) ^ Math.imul(k, 0x27d4eb2f); n = Math.imul(n ^ (n >>> 15), 0x27d4eb2d); n = Math.imul(n ^ (n >>> 13), 0x165667b1); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const pick = (r: number, of: Green['species']) => { let sum = 0; for (const [, n] of of) sum += n; r *= sum; for (const [id, n] of of) if ((r -= n) < 0) return id; return of[0][0]; };

/** Whose ground a place is, `CELL` m fine: the areas of a year, a later one in the list lying over an earlier; undefined where nobody's is. */
export function groundsOf(greens: readonly Green[], year: number, reach: number) {
  const CELL = 3, wide = Math.ceil(2 * reach / CELL), map = new Uint16Array(wide * wide), areas = greens.filter((g) => g.ring && stands(g, year));
  const hits: number[] = [];
  areas.forEach(({ ring }, k) => {
    const [, minY, , maxY] = boxOf(ring!);
    const first = Math.max(0, Math.floor((minY + reach) / CELL));
    const last = Math.min(wide - 1, (maxY + reach) / CELL);
    for (let j = first; j <= last; j++) {
      scanRing(ring!, (j + 0.5) * CELL - reach, hits);
      for (let h = 0; h + 1 < hits.length; h += 2) {
        // Both endpoints count when a cell centre falls exactly on the boundary.
        const from = Math.max(0, Math.ceil((hits[h] + reach) / CELL - 0.5));
        const to = Math.min(wide - 1, Math.floor((hits[h + 1] + reach) / CELL - 0.5));
        if (from <= to) map.fill(k + 1, j * wide + from, j * wide + to + 1);
      }
    }
  });
  return (x: number, y: number): Green | undefined => { const i = Math.floor((x + reach) / CELL), j = Math.floor((y + reach) / CELL); return i >= 0 && j >= 0 && i < wide && j < wide ? areas[map[j * wide + i] - 1] : undefined; };
}

/** Places along a line, `every` m, the first half a step in: where, and which way the line goes there. */
export function along(line: readonly P[], every: number) {
  const out: { x: number; y: number; ux: number; uy: number }[] = []; let due = every / 2;
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1], dx = line[i][0] - ax, dy = line[i][1] - ay, l = Math.hypot(dx, dy);
    if (!l) continue;
    for (; due < l; due += every) out.push({ x: ax + dx * due / l, y: ay + dy * due / l, ux: dx / l, uy: dy / l });
    due -= l;
  }
  return out;
}

/** How wide a street's pavement is (ways.ts, pavingOf), and half its roadway. */
export const roadway = (width: number) => { const side = Math.min(3.4, Math.max(1.1, width * 0.19)); return { side, half: width / 2 - side }; };

/** Everything planted that stands in a year. Whether there is room for it (houses, streets, the river) is for the caller to say. */
export function sown(greens: readonly Green[], streets: readonly Street[], year: number, reach: number): Sown[] {
  const out: Sown[] = [], whose = groundsOf(greens, year, reach);
  const streetsById = new Map<string, Street[]>();
  for (const street of streets) {
    if (!stands(street, year)) continue;
    const group = streetsById.get(street.id);
    if (group) group.push(street); else streetsById.set(street.id, [street]);
  }
  greens.forEach((g, nth) => {
    if (!stands(g, year) || !g.species.length) return;
    const { ring, species, spacing = 8, size = 1, share = 0.92 } = g, salt = nth * 16, put = (x: number, y: number, row = false, turn?: number) => out.push({ id: pick(lot(x, y, 91), species), x, y, size, turn, row, green: g });
    for (const [x, y] of g.at ?? []) put(x, y, g.onSquare);
    const lines: { line: readonly P[]; off: number }[] = g.line ? [{ line: g.line, off: 0 }] : [];
    for (const id of g.streets ?? []) for (const s of streetsById.get(id) ?? []) for (const side of g.sides ?? [1, -1]) lines.push({ line: s.line, off: side * (roadway(s.width).half + 0.75) });
    for (const { line, off } of lines) for (const p of along(line, spacing)) if (lot(p.x, p.y, salt + 5) < share) put(p.x - p.uy * off, p.y + p.ux * off, true, g.kind === 'hedge' ? (Math.atan2(p.uy, p.ux) / (2 * Math.PI) + 1) % 1 : undefined);
    if (!ring || g.kind === 'open' || g.kind === 'row' || g.kind === 'hedge') return;
    const [x0, y0, x1, y1] = boxOf(ring);
    const place = (x: number, y: number, r: number) => { if (r < share && inRing(x, y, ring) && whose(x, y) === g) put(x, y); };
    if (g.kind === 'orchard') {
      const a = (g.turn ?? 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2 / spacing);
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const u = (i + (lot(i, j, salt + 1) - 0.5) * 0.14) * spacing, v = (j + (lot(i, j, salt + 2) - 0.5) * 0.14) * spacing; place(mx + u * c - v * s, my + u * s + v * c, lot(i, j, salt + 3)); }
      return;
    }
    // (one grid for all of them, so that two that touch do not stand in each other)
    for (let j = Math.floor(y0 / spacing); j <= y1 / spacing; j++) for (let i = Math.floor(x0 / spacing); i <= x1 / spacing; i++) place((i + 0.08 + lot(i, j, 1) * 0.84) * spacing, (j + 0.08 + lot(i, j, 2) * 0.84) * spacing, lot(i, j, 3));
  });
  return out;
}
