import type { Builder } from '../build.ts';
import type { Ground, P } from '../city.ts';
import { bedOf, drapedTop } from '../draped.ts';
import { pathOf } from '../walls.ts';
import { alongWay } from './alongWay.ts';
import { balustrade } from './lagrimasParts.ts';
import { v3 } from './modernParts.ts';

// What closed the front gardens of the villas at the Cruz de Celas: the card delcampe-441037247 (Hilda 17) shows their whole row along the pavement. From the corner by the villa with the tower: a
// rendered wall with turned balusters between piers and a gate of iron lattice; a plain wall with two rails between posts before the house of the loggias; two gates and a wicket; a wall with a fine
// railing between posts before the last villa. Where it runs: the kerb of the town plan of 1960 (Gonçalves 2010, fig. 32) and the breadth of the pavement off the card. Where the piers stand and how
// high they are: measured on the card with the camera of the bed of the cross (celasBed.ts), good to 0.3 m near by and to 1 m at the far end. Each bay is level and the next one a little higher or
// lower, as on the card. A guess: the colours, what the fence did round the corner (not built), and the year, for the card bears none; the cross on it is of 1956.
// The young trees along the kerb are in data/greens.json. Dossier: sites/coimbra-timeline/dossiers/year-1960/fences.md.

export const LINE: P[] = [[1062.4, -479.9], [1085.5, -521], [1092.7, -535.1]];
type Span = readonly [number, number];
/** Walls: from where to where along the line, how high, and what stands on them between the posts. */
export const WALLS: readonly { from: number; to: number; high: number; on: 'balusters' | 'rails' | 'bars' | 'nothing' }[] = [
  ...([[1.1, 3.5], [3.5, 5.95], [5.95, 8.85], [11.5, 14.5], [14.5, 17.65], [17.65, 21], [21, 24.95]] as Span[]).map(([from, to]) => ({ from, to, high: 1.18, on: 'balusters' as const })),
  ...([[26.6, 30.6], [30.6, 34.6], [34.6, 38.8]] as Span[]).map(([from, to]) => ({ from, to, high: 2, on: 'rails' as const })),
  { from: 41.3, to: 43.2, high: 2, on: 'nothing' },
  ...([[48.7, 52.2], [52.2, 55.6], [57.5, 60.1], [60.1, 62.6]] as Span[]).map(([from, to]) => ({ from, to, high: 1.75, on: 'bars' as const })),
];
/** Piers: where, half their side, how high. */
export const PIERS: readonly (readonly [number, number, number])[] = [
  [1.1, 0.21, 2.55], [3.5, 0.21, 2.55], [5.95, 0.21, 2.55], [8.85, 0.25, 2.5], [11.5, 0.25, 2.5], [14.5, 0.21, 2.55], [17.65, 0.21, 2.55], [21, 0.21, 2.55], [24.95, 0.25, 2.5], [26.6, 0.25, 2.3],
  [28.5, 0.2, 2.95], [30.6, 0.2, 2.95], [34.6, 0.2, 2.95], [38.8, 0.22, 2.75], [41.3, 0.22, 2.4], [43.2, 0.18, 2.25], [44.8, 0.36, 3.1], [48.7, 0.28, 2.8], [52.2, 0.2, 2.8], [55.6, 0.2, 2.8], [57.5, 0.2, 2.8], [60.1, 0.2, 2.75], [62.6, 0.2, 2.75],
];
/** Gates of iron: from where to where, how high, how high their solid foot. */
export const GATES: readonly { from: number; to: number; high: number; foot: number; lattice?: boolean }[] = [
  { from: 9.1, to: 11.25, high: 2, foot: 0.05, lattice: true }, { from: 25.2, to: 26.35, high: 2, foot: 0.05 }, { from: 39.02, to: 41.08, high: 1.75, foot: 0.6 },
  { from: 43.38, to: 44.44, high: 1.9, foot: 0.05 }, { from: 45.16, to: 48.42, high: 2, foot: 1.05, lattice: true }, { from: 55.8, to: 57.3, high: 2.1, foot: 0.05 },
];

const celasFences: Builder = (kit, it, ground, detail) => {
  if (detail === 2) return;
  const [x0, z0] = it.at, floor = it.floor ?? 118.6, path = pathOf(LINE.map(([x, z]): P => [x - x0, z - z0])), { at, face, flat, pier, UP } = alongWay(kit, (s) => path.spot(s));
  // the pavement before it lies a kerb's height over the setts, and those on the land smoothed as celasBed has it
  const town: Ground = (x, z) => ground(x - x0, z - z0) + floor, bed = drapedTop(bedOf(town, 0.1, 4), 4), walk = (s: number, u = -0.2) => { const p = path.spot(s), [x, z] = [p.x + p.nx * u + x0, p.z + p.nz * u + z0]; return Math.max(bed(x, z), town(x, z)) + 0.13 - floor; };
  const T = 0.24, zero = () => 0, back = () => T, mid = T / 2;
  for (const { from, to, high, on } of WALLS) {
    const top = walk((from + to) / 2) + high, crest = () => top, n = detail ? 1 : Math.ceil((to - from) / 1.5);
    kit.material = 'plaster';
    for (let i = 0; i < n; i++) { const [a, b] = [from + (to - from) * i / n, from + (to - from) * (i + 1) / n]; face(a, b, zero, (s) => walk(s) - 0.4, crest, -1); face(a, b, back, (s) => walk(s) - 0.9, crest, 1); }
    kit.material = 'stone'; const lid = () => top + 0.09, o = () => -0.05, q = () => T + 0.05; face(from, to, o, crest, lid, -1); face(from, to, q, crest, lid, 1); flat(from, to, o, q, lid);
    const ends = [at(from + 0.2, mid, top + 0.09), at(to - 0.2, mid, top + 0.09)] as const, over = (k: 0 | 1, y: number) => ends[k].clone().setY(ends[k].y + y), m = path.spot((from + to) / 2), side = v3(m.nx, 0, m.nz);
    if (on === 'balusters') balustrade(kit, ends.map((e) => [e.x, e.y, e.z] as const), 0.84, detail, { fine: true, posts: [], step: 0.28, m: 'plaster' });
    if (on === 'rails') { kit.material = 'iron'; for (const y of detail ? [0.7] : [0.35, 0.7]) kit.beam(over(0, y), over(1, y), 0.045, 0.045, UP); }
    if (on === 'bars') {
      kit.material = 'iron'; for (const y of [0.1, 0.82]) kit.beam(over(0, y), over(1, y), 0.035, 0.035, UP);
      const k = Math.round((to - from) / (detail ? 0.6 : 0.14)); for (let i = 1; i < k; i++) { const p = ends[0].clone().lerp(ends[1], i / k); kit.beam(p, p.clone().setY(p.y + 0.95), 0.018, 0.018, side); }
    }
  }
  for (const [s, r, high] of PIERS) {
    const y = walk(s), head = y + high; kit.material = 'plaster'; pier(s, mid, r, y - 0.6, detail ? head : head - 0.2, !!detail);
    if (!detail) { kit.material = 'stone'; pier(s, mid, r + 0.07, head - 0.2, head - 0.08, true, true); pier(s, mid, r + 0.02, head - 0.08, head); }
  }
  for (const { from, to, high, foot, lattice } of GATES) {
    const y = walk((from + to) / 2) + 0.04, p = path.spot((from + to) / 2), side = v3(p.nx, 0, p.nz), way = v3(p.tx, 0, p.tz), pt = (s: number, h: number) => at(s, mid, y + h); kit.material = 'iron';
    for (const h of [foot, high]) kit.beam(pt(from, h), pt(to, h), 0.05, 0.04, UP);
    for (const s of [from + 0.03, (from + to) / 2, to - 0.03]) kit.beam(pt(s, 0), pt(s, high), 0.05, 0.04, side);
    if (foot > 0.3) for (const k of [-1, 1]) face(from, to, () => mid + k * 0.01, () => y, () => y + foot, k);
    if (detail) { for (const k of [-1, 1]) face(from, to, () => mid + k * 0.01, () => y + foot, () => y + foot + (high - foot) * 0.5, k); continue; }
    if (!lattice) { const n = Math.round((to - from) / 0.13); for (let i = 1; i < n; i++) { const s = from + (to - from) * i / n; kit.beam(pt(s, foot), pt(s, high + 0.08), 0.02, 0.02, side); } continue; }
    // a lattice of flat bars laid crosswise, cut off by the frame
    const w = to - from, h = high - foot, step = 0.22;
    for (const k of [-1, 1]) for (let c = step / 2; c < w + h; c += step) { const a = Math.max(0, c - h), b = Math.min(w, c), x = (v: number) => k > 0 ? from + v : to - v; if (b - a > 0.05) kit.beam(pt(x(a), foot + c - a), pt(x(b), foot + c - b), 0.016, 0.016, way); }
  }
};
export const CELAS_FENCE_KINDS: Record<string, Builder> = { celasFences };
