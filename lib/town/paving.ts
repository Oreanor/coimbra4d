import type { Detail } from './build.ts';
import type { P, Street } from './city.ts';
import { clamp, pathOf, type Path } from './walls.ts';

// What ways are paved with in each age, how high over the land each kind lies, and the course a way takes along its line.
// Shared by the ways themselves (ways.ts) and the places where they meet (junctions.ts).

export const seedOf = (id: string) => { let h = 7; for (const c of id) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; return Math.abs(h % 9973); };
export type Paving = { /** the roadway */ way: string; /** big slabs, one by one */ slabs?: readonly string[]; /** a strip down the middle: a gutter, or what wheels and feet have worn */ middle?: string; /** its share of the width */ worn?: number;
  /** pavements: their width, m, what of, their kerbs */ side?: number; walk?: string; kerb?: string; /** upright stones along both edges of a Roman way */ rims?: boolean; lines?: boolean; /** all on one level, for walkers: how high the pavements lie over the roadway, m, where it is not a kerb's height */ high?: number; /** a pattern of other stones in the setts, from place to place along it */ pattern?: (z: number) => Pattern | null };
/** Rhombs from wall to wall: of what, how broad their lines are, how long a rhomb is along the street, m; how many lie side by side in the roadway and in each pavement (0: one goes over the whole width). */
export type Pattern = { of: string; line: number; long: number; across: number; beside: number };
/** The main street under the wall: paved with stone long before the others (hence its old name, the Calçada), and since the end of the 20th century for walkers. */
const CALCADA = /^rua-(ferreira-borges|visconde-da-luz)(-\d+)?$/;
const RHOMBS: Pattern = { of: 'settsDark', line: 0.17, long: 1.9, across: 2, beside: 2 }, BANDS: Pattern = { of: 'paving', line: 0.5, long: 7, across: 1, beside: 0 };
/**
 * What is laid in the pale setts of the main street of today, by metres south of the forum (looked at in 2026 on panoramas of 2014 and 2018): small dark rhombs in Rua
 * Visconde da Luz and in the south of Rua Ferreira Borges, broad grey bands by the stairs of São Tiago and before the gate of Almedina, and between those two plain slabs.
 */
const inSetts = (z: number): Pattern | null => (z < -46 || z > 52 ? RHOMBS : z > -20 && z < 9 ? null : BANDS);
/** How a way of a year was paved. Nobody recorded it street by street: a rule by its kind, its width and the time. */
export function pavingOf({ kind, width, id = '' }: Pick<Street, 'kind' | 'width'> & { id?: string }, year: number): Paving {
  const main = kind === 'street' || kind === 'road' || kind === 'bridge', side = clamp(width * 0.19, 1.1, 3.4);
  if (year < 500) return kind === 'square' ? { way: 'paving' } : main || width >= 4 ? { way: 'paving', slabs: ['paving', 'stoneOld', 'paving', 'stoneDark'], rims: width >= 4 } : { way: 'gravel' };
  // Some of the earlier paving might still have been usable. Its extent in the 7th century is unknown.
  if (year === 650 && (id.startsWith('decumanus-') || id === 'cardo-maximus' || kind === 'bridge'))
    return { way: 'stoneOld', slabs: ['stoneOld', 'paving', 'stoneDark', 'stoneOld', 'gravel'] };
  if (year < 1400) return kind === 'square' ? { way: 'earth' } : main ? { way: 'earth', middle: 'gravel', worn: 0.45 } : { way: 'earth' };
  if (year < 1850) return kind === 'square' ? { way: year < 1700 ? 'gravel' : 'cobbles' } : kind === 'road' ? { way: 'earth', middle: 'gravel', worn: 0.55 } : kind === 'lane' && year < 1550 ? { way: 'earth' } : { way: 'cobbles', middle: 'paving', worn: 0.5 / width };
  // the railway to Lousã, and the red lanes of the Metrobus on its bed: no pavements
  if (/^linha-/.test(id)) return { way: 'gravel' };
  if (id.startsWith('metrobus-')) return { way: 'busAsphalt', lines: width >= 6 };
  if (id === 'praca-da-republica-hoje') return { way: 'setts' };
  // The climb to the Arco do Castelo (alta-102, 144, 280), and the walk from
  // Porta Férrea towards D. Dinis (Rua Larga panorama, June 2026).
  if ((year === 1934 && id === 'rua-de-sao-bento') || (year >= 1960 && id === 'rua-larga'))
    return { way: 'cobbles', side, walk: 'setts', kerb: 'stone' };
  if (id === 'largo-dom-dinis') return { way: 'setts' };
  // setts, never asphalt (data/cards/rua-ferreira-borges.json); today pale ones with a pattern
  if (CALCADA.test(id)) { if (year >= 1990) return { way: 'setts', side, walk: 'setts', kerb: 'settsDark', high: 0.02, pattern: inSetts }; if (year < 1920) return { way: 'cobbles', side, walk: 'paving', kerb: 'stone' }; }
  if (year < 1920) return kind === 'square' ? { way: 'gravel' } : main && width >= 6 ? { way: 'gravel', side, walk: 'paving', kerb: 'stone' } : kind === 'road' ? { way: 'gravel' } : { way: 'cobbles', middle: 'paving', worn: 0.5 / width };
  if (year < 1960) return kind === 'square' ? { way: 'cobbles' } : main && width >= 6 ? { way: kind === 'road' ? 'asphalt' : 'cobbles', side, walk: 'marble', kerb: 'stone' } : { way: 'cobbles' };
  return kind === 'square' ? { way: 'marble' } : main && width >= 5.5 ? { way: 'asphalt', side, walk: 'marble', kerb: 'stone', lines: width >= 8 } : kind === 'road' ? { way: 'asphalt' } : { way: 'cobbles' };
}

export const RANK = { lane: 0, steps: 0, street: 1, road: 2, square: 3, bridge: 4 } as const;
// In a shared surface, the reserved lane continues across the wider carriageway.
export const pavingRank = (w: Street) => w.id.startsWith('metrobus-') ? 290 : RANK[w.kind] * 100 + w.width;
export const liftOf = (way: Street, detail: Detail) => (0.06 + RANK[way.kind] * 0.018 + seedOf(way.id) % 7 * 0.002) * [1, 2.5, 6][detail];

/** A map's line often ends in a little hook that only says which street it joins: within the street's own half width it is no part of it. */
export function unhooked(line: readonly P[], width: number): P[] {
  const hook = (p: P[]) => { while (p.length > 2) { const [a, b, c] = p, u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]], l = Math.hypot(u[0], u[1]); if (l > width / 2 || u[0] * v[0] + u[1] * v[1] > 0.6 * l * Math.hypot(v[0], v[1])) break; p.shift(); } return p.reverse(); };
  return hook(hook([...line]));
}
/** A line with its corners eased, so that a wide way does not fold on the inner side of a bend. */
export function eased(line: readonly P[], by: number, sweep = false): P[] {
  const out: P[] = [line[0]];
  for (let i = 1; i + 1 < line.length; i++) {
    const [a, b, c] = [line[i - 1], line[i], line[i + 1]], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), turn = Math.abs(Math.atan2((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])));
    if (turn < (sweep ? 0.02 : 0.12) || la < 0.3 || lc < 0.3) { out.push(b); continue; }
    // On the long, shallow bends at the aqueduct a fillet of one metre
    // leaves a visible kink. Use the same tangent length along both kerbs.
    const k = Math.min(sweep ? 8 : by * Math.min(1.6, turn), la * 0.46, lc * 0.46), p: P = [b[0] + (a[0] - b[0]) * k / la, b[1] + (a[1] - b[1]) * k / la], q: P = [b[0] + (c[0] - b[0]) * k / lc, b[1] + (c[1] - b[1]) * k / lc], n = Math.max(sweep ? 8 : 2, Math.ceil(turn / 0.35));
    for (let j = 0; j <= n; j++) { const t = j / n, e = 1 - t; out.push([p[0] * e * e + 2 * b[0] * e * t + q[0] * t * t, p[1] * e * e + 2 * b[1] * e * t + q[1] * t * t]); }
  }
  out.push(line.at(-1)!);
  return out;
}

const COURSES = new WeakMap<Street, Path>();
/** The middle of a street as it is drawn: without its hooks, its corners eased. */
export function courseOf(way: Street): Path {
  let path = COURSES.get(way);
  if (!path) COURSES.set(way, path = pathOf(eased(unhooked(way.line, way.width), Math.max(2, way.width * 0.75), way.id === 'calcada-martim-de-freitas')));
  return path;
}
/** What there is of a way at a place along it: the middle of it, m to the side of its line, and what share of its width; none where it is as wide all along. */
export function roomOf({ room, width }: Pick<Street, 'room' | 'width'>): ((s: number) => { mid: number; share: number }) | null {
  if (!room || room.length < 6) return null;
  return (s) => { let i = 0; while (i + 6 < room.length && s > room[i + 3]) i += 3; const t = clamp((s - room[i]) / (room[i + 3] - room[i] || 1), 0, 1), a = room[i + 1] + (room[i + 4] - room[i + 1]) * t, b = room[i + 2] + (room[i + 5] - room[i + 2]) * t; return { mid: (a + b) / 2, share: (b - a) / width }; };
}
