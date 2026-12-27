import type { Landmark, LandmarkSolid } from './registry.ts';
import type { PastLook } from './past.ts';
import { ABBAS, BAHAI_ENTRIES, boxRing, groundAt, own, TERRACES, type P2, type Terrace } from './bahaiGardensPlan.ts';
import { lot } from './oldPlan.ts';

// The Shrine of the Báb before today's gardens, in their frame and on their ground (bahaiGardensPlan): the stone house
// of six rooms (1909), of nine (1929), and the house within its arcade under the dome (1953), with the simple terraces
// that climbed to it from the street before the nineteen of today. Plain numbers, no three.js.

type Piece = Terrace['piece'];
/** The house by its south wall: six rooms, two deep, then nine, three deep. Its other sides stay. */
export const HOUSE = { half: 9.6, front: 9.6, floor: 0.75, wall: 6.1, parapet: 6.8 } as const;
export const YARD = { x: 19, z0: -15, z1: 21, level: 0.4 } as const;

/** One of the first terraces: a bank behind a low wall, a path of steps through its middle. */
export type Bank = { id: string; back: number; front: number; half: number; bow: number; level: number };
const BANKS: readonly Bank[] = TERRACES.filter((t) => t.piece === 'lower' && t.kind !== 'bridge').map((t) =>
  ({ id: t.id, back: t.back, front: t.back + (t.id === 't1' ? 12 : 6.5), half: t.id === 't1' ? 13 : 15, bow: 0.8, level: t.level }));
/** A stretch of steps: from where to where down the axis, its two levels. */
export type Climb = { from: number; to: number; high: number; low: number };
export const CLIMB_HALF = 1.7;
/** Each path runs from the foot of what is above to the next terrace; at Abbas street it comes down to the pavement and goes on across. */
function climbs(banks: readonly Bank[], top: { front: number; level: number } | null): Climb[] {
  const stops = [...(top ? [top] : []), ...banks], over = (z: number) => groundAt(0, z) + 0.12, [a, b] = [ABBAS.z - ABBAS.half - 2, ABBAS.z + ABBAS.half + 2];
  const out = stops.slice(1).flatMap((low, i): Climb[] => {
    const up = stops[i], back = (low as Bank).back;
    return up.front < ABBAS.z && back > ABBAS.z ? [{ from: up.front, to: a, high: up.level, low: over(a) }, { from: b, to: back, high: over(b), low: low.level }] : [{ from: up.front, to: back, high: up.level, low: low.level }];
  });
  const last = stops[stops.length - 1];
  return [...out, { from: last.front, to: 336, high: last.level, low: over(336) }];
}

/** An olive or a cypress of the bare hill. */
export type Wild = readonly [x: number, z: number, h: number, kind: 'olive' | 'cypress'];
function wild(z0: number, z1: number, half: number, step: number, keep: (x: number, z: number) => boolean): Wild[] {
  const out: Wild[] = [];
  for (let z = z0 + step / 2, k = 1; z < z1; z += step) for (let x = -half + step / 2; x < half; x += step, k++) {
    const u = x + (lot(k) - 0.5) * step * 0.8, v = z + (lot(k + 0.4) - 0.5) * step * 0.8, share = lot(k + 0.7);
    if (share < 0.55 && keep(u, v)) out.push([Math.round(u * 10) / 10, Math.round(v * 10) / 10, 3.6 + lot(k + 0.2) * 1.8, share < 0.06 ? 'cypress' : 'olive']);
  }
  return out;
}

export type Year = { year: 1909 | 1929 | 1953; until: number; /** the south wall of the house; null: the shrine of today */ south: number | null; banks: readonly Bank[]; climbs: readonly Climb[]; trees: Record<Piece, readonly Wild[]>; row: readonly P2[] };
function yearOf(year: Year['year'], until: number, south: number | null, count: number): Year {
  const banks = BANKS.slice(BANKS.length - count), top = TERRACES.find((t) => t.id === 't10')!;
  const street = (z: number) => Math.abs(z - ABBAS.z) < ABBAS.half + 7, way = count ? 18 : 0;
  return {
    year, until, south, banks, climbs: count ? climbs(banks, south === null ? { front: top.front, level: top.level } : null) : [],
    trees: {
      upper: wild(-396, -124, 34, 13.5, () => true),
      shrine: south === null ? [] : wild(-70, 30, 52, 13.5, (x, z) => Math.abs(x) > YARD.x + 3 || z < YARD.z0 - 4),
      lower: wild(south === null ? 50 : 34, 332, 40, 13.5, (x, z) => !street(z) && (Math.abs(x) > way || z < (banks[0]?.back ?? 1e3) - 6)),
    },
    // the cypresses along the yard, more of them once it is kept as a garden
    row: south === null ? [] : [-1, 1].flatMap((s) => (year === 1909 ? [-10, 6] : [-12, -4, 4, 12]).map((z): P2 => [s * (YARD.x - 2.2), z])),
  };
}
export const YEARS: readonly Year[] = [yearOf(1909, 1929, -3.2, 0), yearOf(1929, 1948, -9.6, 7), yearOf(1953, 1990, null, 9)];

/** A bank's outline: its front from left to right, then its back. */
export const bankRing = (b: Bank, n = 8): P2[] => [...Array.from({ length: n + 1 }, (_, i): P2 => { const u = -1 + 2 * i / n; return [u * b.half, b.front - b.bow * u * u]; }), [b.half, b.back], [-b.half, b.back]];

function solids(y: Year, piece: Piece): LandmarkSolid[] {
  if (piece === 'shrine' && y.south === null) return BAHAI_ENTRIES[0].collider;
  const out: LandmarkSolid[] = [], put = (ring: P2[], ground: number, top: number) => out.push({ rings: [ring], base: 0, top: top - ground, lift: ground });
  if (piece === 'shrine') {
    const g = groundAt(0, YARD.z1);
    put(boxRing(-YARD.x, YARD.z0, YARD.x, YARD.z1), g, YARD.level);
    put(boxRing(-HOUSE.half, y.south!, HOUSE.half, HOUSE.front), g, HOUSE.parapet);
  }
  if (piece === 'lower') {
    for (const b of y.banks) put(bankRing(b, 4), groundAt(0, b.front), b.level);
    for (const c of y.climbs) {
      const n = Math.max(3, Math.round((c.high - c.low) / 0.6)), at = (k: number) => c.from + (c.to - c.from) * k / n;
      for (let i = 0; i < n; i++) { const top = c.high + (c.low - c.high) * (i + 0.5) / n; put(boxRing(-CLIMB_HALF - 0.4, at(i), CLIMB_HALF + 0.4, at(i + 1)), Math.min(groundAt(0, at(i + 1)), top - 0.1), top); }
    }
  }
  for (const [x, z, h] of y.trees[piece]) put(boxRing(x - 0.25, z - 0.25, x + 0.25, z + 0.25), groundAt(x, z), groundAt(x, z) + h * 0.6);
  return own(piece, out);
}

const SOURCES = [
  'news.bahai.org/story/252, bahaipedia.org and en.wikipedia.org, Shrine of the Báb; bahai-library.com/chronology/1909-03-21-01: a simple rectangular mausoleum of six rooms in local stone, 21 March 1909; three rooms added in 1928 to 1929, a square of nine; the arcade finished in 1950, the drum in March 1952, the dome in 1953, about 40 m in all',
  'Ugo Giachery, Shoghi Effendi: Recollections (bahai-library.com), and iranicaonline.org, Haifa: nine preliminary terraces from the foot of the hill, planned by \'Abdu\'l-Bahá, taken up in 1923, the last two, nearest to the shrine, finished in early 1951; today\'s built from 1990 (dl.bahai.org, The Shrine of the Báb)',
  'Guesses: the height of the old house, its doors and windows, the flat roof; how many of the first terraces were ready in 1929 (seven are shown), their size and walls, which stand at the levels of today\'s; the olives and cypresses on the hill',
];
const PIECE: readonly Piece[] = ['shrine', 'upper', 'lower'];
const BOX: Record<Piece, Landmark['bounds']> = { shrine: [-57, -3, -76, 57, 41, 37], upper: [-41, -3, -164, 41, 10, 124], lower: [-44, -5, -164, 44, 11, 150] };
const HOUSE_BOX: Landmark['bounds'] = [-52, -3, -68, 57, 9, 22];
const NAMES = { 1909: 'Усыпальница Баба: дом из шести комнат', 1929: 'Усыпальница Баба: дом из девяти комнат', 1953: 'Усыпальница Баба: купол и первые террасы' } as const;

export const BAHAI_GARDENS_PAST: PastLook[] = YEARS.map((y): PastLook => ({
  of: 'bahai_gardens', year: y.year, until: y.until,
  shows: PIECE.map((piece, i): Landmark => {
    const { part: _part, ...today } = BAHAI_ENTRIES[i], b = piece === 'shrine' && y.south !== null ? HOUSE_BOX : BOX[piece];
    return { ...today, id: `bahai_gardens@${y.year}${i ? `-${piece}` : ''}`, name: NAMES[y.year], sourceRefs: SOURCES, bounds: b, dimensionsMeters: [b[3] - b[0], b[4] - b[1], b[5] - b[2]], collider: solids(y, piece) };
  }),
}));
