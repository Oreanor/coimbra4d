import type { Landmark, LandmarkSolid } from './registry.ts';

// The Louvre, metres, from the middle of the glass pyramid: +x to the square court and Perrault's
// colonnade, +z to the Seine. Every wing and pavilion follows the tiles' outline
// (scripts/landmark-plan.mjs); the long wings along the rue de Rivoli run 7° askew to the rest.
// The ground falls some twenty metres from the square court to the river and the gardens (the
// relief's own shape), so each part has its `lift`: how far its floor stands over the pyramid's.

type P = [number, number];
export type Quad = readonly [P, P, P, P];
/** A box in the order −z side from −x to +x, then the +z side back. */
const q = (x0: number, z0: number, x1: number, z1: number): Quad => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** What a front is dressed in; '' is bare. nap: Napoleon III's fronts to the courts, riv: to the rue de Rivoli, sein: the Grande Galerie, cour: the square court, out: its outer sides, plain: the small courts. */
export type Front = '' | 'nap' | 'riv' | 'sein' | 'cour' | 'out' | 'plain';
/** A way through between the faces −z and +z: its x on each, half its width, where the arch springs. */
export type Gate = { n: number; s: number; half: number; spring: number };
export type Wing = { q: Quad; lift: number; order: 'nap' | 'sein' | 'cour'; fronts: readonly [Front, Front, Front, Front]; gates?: readonly Gate[]; foot: number };
export type Pavilion = { q: Quad; lift: number; from?: number; line: number; eaves: number; top: number; show: string; grand?: boolean; gates?: readonly Gate[]; foot: number };

/** The wings' heights: the storeys' tops, the cornice, the top of the roof or rail. */
export const ORDERS = {
  nap: { ground: 6.4, cornice: 18.4, top: 25.4 },
  sein: { ground: 5.8, cornice: 16, top: 21.8 },
  cour: { ground: 6.2, cornice: 22.6, top: 24 },
} as const;
const SULLY = 1.9, RICH = 1.6, DENON = -2.4;

const wing = (box: Quad, lift: number, order: Wing['order'], fronts: Wing['fronts'], foot = -7, gates?: Gate[]): Wing => ({ q: box, lift, order, fronts, foot, gates });
/** the passage under the Richelieu wing, from the rue de Rivoli to the pyramid */
const RICHELIEU_WAY = [{ n: 2.6, s: 2.6, half: 2.6, spring: 3.4 }];

export const WINGS: readonly Wing[] = [
  // round the square court: west (Lemercier and Lescot), north, south; the colonnade is drawn apart
  wing(q(128, -58.5, 149, -7), SULLY, 'cour', ['', 'cour', '', 'nap']), wing(q(129, 12.5, 149, 64), SULLY, 'cour', ['', 'cour', '', 'nap']),
  wing(q(147, -73.5, 183, -58.5), SULLY, 'cour', ['out', '', 'cour', '']), wing(q(237, -73.5, 272.5, -58.5), SULLY, 'cour', ['out', '', 'cour', '']),
  wing(q(183, -77, 199, -58.5), SULLY, 'cour', ['out', '', 'cour', '']), wing(q(221, -77, 237, -58.5), SULLY, 'cour', ['out', '', 'cour', '']),
  wing(q(148, 64, 200, 88.3), SULLY, 'cour', ['cour', '', 'out', '']), wing(q(220.5, 64, 272, 88.3), SULLY, 'cour', ['cour', '', 'out', '']),
  // Richelieu: to the pyramid, to the rue de Rivoli, between the covered courts
  wing([[-63, -84.5], [-10, -83], [-10, -63.5], [-63, -65]], RICH, 'nap', ['plain', '', 'nap', '']), wing([[13, -82.5], [66, -80.5], [66, -61.3], [13, -63]], RICH, 'nap', ['plain', '', 'nap', '']),
  wing([[88, -80], [117, -80], [117, -60.3], [88, -60.8]], RICH, 'nap', ['plain', '', 'nap', '']), wing(q(117, -72.5, 128, -60.3), RICH, 'nap', ['riv', '', 'nap', '']),
  wing([[14, -138.7], [117, -126.5], [117, -108.5], [14, -118.5]], RICH, 'nap', ['riv', 'riv', 'plain', '']), wing([[-84, -150.6], [-9, -141.2], [-9, -120.6], [-84, -129.8]], RICH, 'nap', ['riv', '', 'plain', '']),
  wing([[-84.5, -129.8], [-65, -127.4], [-65, -86], [-85, -86]], RICH, 'nap', ['', 'plain', '', 'nap']), wing(q(-9, -121, 14, -83), RICH, 'nap', ['', 'plain', '', 'plain'], -7, RICHELIEU_WAY),
  wing(q(69, -112.5, 84, -81), RICH, 'nap', ['', 'plain', '', 'plain']), wing(q(103, -110.5, 117, -80), RICH, 'nap', ['', 'riv', '', 'plain']),
  // Denon: to the pyramid, between its courts, the Grande Galerie along the Seine
  wing([[-67, 63.4], [-13, 65], [-13, 85], [-67, 84]], DENON, 'nap', ['nap', '', 'plain', '']), wing([[10, 65.2], [66, 66.6], [66, 87], [10, 86]], DENON, 'nap', ['nap', '', 'plain', '']),
  wing(q(88, 67.2, 129, 79.5), DENON, 'nap', ['nap', '', 'plain', '']),
  wing(q(-90, 84.5, -69.5, 125.5), DENON, 'nap', ['', 'plain', '', 'nap'], -9), wing(q(-16, 85, 10, 126), DENON, 'nap', ['', 'plain', '', 'plain'], -9),
  wing(q(64.5, 88, 74, 126), DENON, 'nap', ['', 'plain', '', 'plain'], -9), wing(q(93, 79.5, 115.8, 124.5), DENON, 'nap', ['', 'riv', '', 'plain'], -14),
  wing(q(-90, 125.5, 105, 138.7), DENON, 'sein', ['plain', '', 'sein', ''], -17),
  // the Grande Galerie on to the west, with the three great arches of the Carrousel
  wing(q(-111, 124, -90, 138.3), -3.4, 'sein', ['sein', '', 'sein', ''], -15),
  wing(q(-157, 123.8, -123, 139), -5, 'sein', ['', '', '', ''], -14, [{ n: -151.4, s: -151.6, half: 3.2, spring: 5 }, { n: -140.6, s: -140.3, half: 3.2, spring: 5 }, { n: -130.4, s: -130.2, half: 3.2, spring: 5 }]),
  wing(q(-189, 124, -168, 137.8), -5.6, 'sein', ['sein', '', 'sein', ''], -15), wing(q(-254.5, 105, -189, 137), -6.4, 'nap', ['nap', 'riv', 'sein', 'riv'], -14), wing(q(-351, 116.7, -254.5, 136.7), -7.8, 'sein', ['sein', '', 'sein', ''], -14),
  // the northern arm: Rohan with its passages, on to the pavilion of Marsan
  wing([[-125, -156.5], [-84, -150.6], [-84, -129.8], [-127, -134.9]], 0.4, 'nap', ['riv', '', 'nap', ''], -6, [{ n: -118.6, s: -121.2, half: 2.6, spring: 3.6 }, { n: -110.5, s: -113, half: 2.6, spring: 3.6 }, { n: -103.6, s: -105.9, half: 2.6, spring: 3.6 }, { n: -94, s: -96.3, half: 2.6, spring: 3.6 }]),
  wing([[-223, -167.6], [-125, -156.5], [-127, -134.9], [-223, -146.5]], 0.4, 'nap', ['riv', '', 'nap', '']),
  wing([[-272, -173.8], [-223, -167.6], [-223, -138.2], [-272, -143.8]], -0.6, 'nap', ['riv', 'riv', 'nap', '']), wing([[-323.5, -180], [-272, -173.8], [-272, -143.8], [-325.5, -150]], -2.6, 'nap', ['riv', '', 'nap', '']),
];

const pav = (box: Quad, lift: number, line: number, eaves: number, top: number, show: string, o: Partial<Pavilion> = {}): Pavilion => ({ q: box, lift, line, eaves, top, show, foot: -8, ...o });
export const PAVILIONS: readonly Pavilion[] = [
  // the clock pavilion between the two courts, with the way through
  pav(q(125.5, -7, 151.5, 12.5), SULLY, 22.6, 30.5, 46, '13', { grand: true }),
  pav(q(126, -75.5, 147, -58.5), SULLY, 22.6, 24.4, 34.5, '03'), pav(q(128, 64, 148, 90), SULLY, 22.6, 24.4, 34.5, '23', { foot: -9 }),
  // Richelieu's side: Richelieu, Turgot, Colbert, and the middle of the front to the rue de Rivoli
  pav(q(-10, -84, 13, -60), RICH, 18.4, 24.5, 41, '2', { grand: true, gates: RICHELIEU_WAY }), pav([[-85, -86], [-63, -85.5], [-63, -64.3], [-85, -65]], RICH, 18.4, 23, 36.5, '23'), pav(q(66, -81, 88, -58.8), RICH, 18.4, 23, 36.5, '2'),
  pav([[-9, -142.6], [14, -139.9], [14, -118.5], [-9, -121]], RICH, 18.4, 23, 37, '0', { gates: [{ n: 2.9, s: 2.6, half: 2.6, spring: 3.4 }] }),
  // Denon's side: Denon, Mollien, Daru, and the end of the small gallery on the quay
  pav(q(-13, 61.6, 10, 85.5), DENON, 18.4, 24.5, 41, '0', { grand: true }), pav(q(-89.5, 61.8, -67, 84.5), DENON, 18.4, 23, 36.5, '03'), pav(q(66, 64.6, 88, 88), DENON, 18.4, 23, 36.5, '0'),
  pav(q(105, 124.5, 116, 143), DENON, 16, 18.6, 27, '123', { foot: -17 }),
  // the Carrousel's two pavilions, Flore; Rohan over its passages, Marsan
  pav(q(-123, 122, -111, 141.4), -3.8, 16, 20.4, 32, '02', { foot: -15 }), pav(q(-168, 121.5, -157, 141.2), -5.4, 16, 20.4, 32, '02', { foot: -15 }),
  pav([[-376, 113], [-351.5, 116], [-355.5, 144], [-379.4, 141.5]], -8.6, 18.4, 24.5, 43, '0123', { grand: true, foot: -13 }),
  pav([[-112, -155.5], [-98, -153.8], [-98, -129.6], [-112, -130.6]], 0.4, 18.4, 23, 35, '02', { from: 18 }),
  pav([[-343.2, -182.4], [-323.5, -180], [-326.3, -149.4], [-346.5, -152]], -4.6, 18.4, 24.5, 43, '0123', { grand: true }),
];

/** Perrault's east front: the ground storey, the paired columns, the entablature; the gallery's depth; the middle with its way in. */
export const COLONNADE = {
  lift: SULLY, x0: 270.5, x1: 291.5, z0: -59, z1: 64, foot: -8, base: 8.6, capital: 20.4, frieze: 22.9, rail: 24.6, deep: 4.2, pairs: 7, r: 0.58,
  mid: { z0: -12, z1: 16.2, x0: 268.5, x1: 293.8, way: 2.4, half: 2.6, spring: 4.6, rise: 5 },
  ends: [q(272.5, -85, 293.3, -59), q(272, 64, 293.6, 89.6)] as readonly Quad[],
} as const;
/** The middles of the north and south sides of the square court, each with a way through (x). */
export const COURT_GATES = [{ q: q(199, -81.2, 221, -57), way: 209.5 }, { q: q(200, 61.2, 220.5, 91.6), way: 210.4 }] as const;
/** The way under the clock pavilion (z). */
export const CLOCK_WAY = { z: 2.2, half: 2.6, spring: 3.4 } as const;

/** The courts under glass: Marly, Puget and Khorsabad on Richelieu's side, Visconti on Denon's. */
export const GLASS_ROOFS: readonly { q: Quad; y: number; lift: number }[] = [
  { q: [[-65, -127.4], [-9, -120.6], [-9, -83], [-65, -84.6]], y: 15.6, lift: RICH }, { q: [[14, -118.5], [69, -112.2], [69, -80.6], [14, -82.5]], y: 15.6, lift: RICH }, { q: [[84, -111], [103, -109], [103, -80], [84, -80]], y: 15.6, lift: RICH },
  { q: q(10, 86, 64.5, 125.5), y: 7, lift: DENON },
];
/** The great pyramid, 35.4 m wide and 21.6 m high, the three small ones [x, z, lift], and the granite basins between them. */
export const PYRAMID = { half: 17.7, base: 0.5, top: 21.6, small: [[1.6, -45.8, 2.9], [45.9, 0.7, 0.3], [-1, 45.7, -3]], smallHalf: 4, smallTop: 4.9,
  basins: [{ ring: [[-15.5, -20.5], [15.5, -20.5], [0, -36]], lift: 2 }, { ring: [[20.5, -15.5], [20.5, 15.5], [36, 0]], lift: 0.4 }, { ring: [[-15.5, 20.5], [15.5, 20.5], [0, 36]], lift: -2 }] as { ring: P[]; lift: number }[] } as const;
/** The arch of the Carrousel: its middle, turn, half sizes across and along the way through. */
export const ARCH = { x: -229.4, z: -4.6, turn: -6.6 * Math.PI / 180, long: 9.2, deep: 3.3, lift: -8.2, height: 14.6, top: 19, ways: [[-6.1, 1.35, 3.4], [0, 2.1, 6.2], [6.1, 1.35, 3.4]] } as const;

const box = (x0: number, z0: number, x1: number, z1: number): P[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
/** The solids of a building on four corners, its ways through left open and a lintel put over each. */
function pierced(c: Quad, foot: number, top: number, lift: number, gates: readonly Gate[] = []): LandmarkSolid[] {
  if (!gates.length) return [{ rings: [c.map(([x, z]): P => [x, z])], base: foot, top, lift }];
  const out: LandmarkSolid[] = [], [a, b, d, e] = c;
  const north = (x: number): P => [x, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])], south = (x: number): P => [x, e[1] + (d[1] - e[1]) * (x - e[0]) / (d[0] - e[0])];
  let n = a[0], s = e[0];
  for (const g of [...gates].sort((p, r) => p.n - r.n)) {
    out.push({ rings: [[north(n), north(g.n - g.half), south(g.s - g.half), south(s)]], base: foot, top, lift }, { rings: [[north(g.n - g.half), north(g.n + g.half), south(g.s + g.half), south(g.s - g.half)]], base: g.spring + g.half * 0.55, top, lift });
    n = g.n + g.half; s = g.s + g.half;
  }
  out.push({ rings: [[north(n), b, d, south(s)]], base: foot, top, lift });
  return out;
}
/** The same for a way along x at a given z. */
const across = (x0: number, z0: number, x1: number, z1: number, z: number, half: number, over: number, foot: number, top: number, lift: number): LandmarkSolid[] => [
  { rings: [box(x0, z0, x1, z - half)], base: foot, top, lift }, { rings: [box(x0, z + half, x1, z1)], base: foot, top, lift }, { rings: [box(x0, z - half, x1, z + half)], base: over, top, lift }];

/** `now`: with the glass pyramids of 1989. */
export function louvreSolids(now = true): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], C = COLONNADE, M = C.mid, W = CLOCK_WAY;
  for (const w of WINGS) out.push(...pierced(w.q, w.foot, ORDERS[w.order].top, w.lift, w.gates));
  for (const p of PAVILIONS) {
    if (p.from) { out.push(...pierced(p.q, p.from, p.eaves, p.lift)); continue; }
    if (p === PAVILIONS[0]) out.push(...across(125.5, -7, 151.5, 12.5, W.z, W.half, W.spring + 1.4, p.foot, p.eaves, p.lift));
    else out.push(...pierced(p.q, p.foot, p.eaves, p.lift, p.gates));
    // the roof, drawn in
    const m = p.q.map(([x, z]): P => [x, z]), cx = m.reduce((s, r) => s + r[0], 0) / 4, cz = m.reduce((s, r) => s + r[1], 0) / 4;
    out.push({ rings: [m.map(([x, z]): P => [cx + (x - cx) * 0.7, cz + (z - cz) * 0.7])], base: p.eaves, top: p.eaves + (p.top - p.eaves) * 0.75, lift: p.lift });
  }
  for (const [z0, z1] of [[C.z0, M.z0], [M.z1, C.z1]]) out.push({ rings: [box(C.x0, z0, C.x1, z1)], base: C.foot, top: C.rail, lift: C.lift });
  out.push(...across(M.x0, M.z0, M.x1, M.z1, M.way, M.half, M.spring + 1.4, C.foot, C.rail, C.lift));
  for (const e of C.ends) out.push(...pierced(e, C.foot - 1, C.rail, C.lift));
  for (const g of COURT_GATES) out.push(...pierced(g.q, C.foot - 1, 25, SULLY, [{ n: g.way, s: g.way, half: 2.6, spring: 3.4 }]));
  // the pyramids: solid up to where they have drawn in by a car's width, then smaller
  const Y = PYRAMID;
  if (now) for (const [k, t] of [[1, 0.18], [0.82, 0.45], [0.55, 0.8]]) out.push({ rings: [box(-Y.half * k, -Y.half * k, Y.half * k, Y.half * k)], base: k === 1 ? -3 : Y.top * (1 - k), top: Y.top * t, lift: 0 });
  if (now) for (const [x, z, lift] of Y.small) out.push({ rings: [[[x - Y.smallHalf * 1.4, z], [x, z - Y.smallHalf * 1.4], [x + Y.smallHalf * 1.4, z], [x, z + Y.smallHalf * 1.4]]], base: -2, top: 2.6, lift });
  if (now) for (const b of Y.basins) out.push({ rings: [b.ring.map(([x, z]): P => [x, z])], base: -2, top: 0.45, lift: b.lift });
  // the arch of the Carrousel stands across the axis: its piers, and the rest over the ways
  const A = ARCH, c = Math.cos(A.turn), s = Math.sin(A.turn), at = (u: number, d: number): P => [A.x + d * c - u * s, A.z + d * s + u * c];
  const piece = (u0: number, u1: number, base: number, top: number) => out.push({ rings: [[at(u0, -A.deep), at(u1, -A.deep), at(u1, A.deep), at(u0, A.deep)]], base, top, lift: A.lift });
  let from = -A.long as number;
  for (const [u, half, spring] of A.ways) { piece(from, u - half, -3, A.height); piece(u - half, u + half, spring + half * 0.5, A.height); from = u + half; }
  piece(from, A.long, -3, A.height);
  return out;
}

export const LOUVRE_ENTRY: Landmark = {
  id: 'louvre',
  name: 'Лувр',
  city: 'Paris',
  country: 'France',
  sourceRefs: [
    'OpenFreeMap tile 14/8298/5636 (OSM outline with its courts, the pyramids, the passages\' roads): anchor, turn, every wing and pavilion (landmarks/louvrePlan); terrarium DEM for the levels of the parts',
    'structurae.net/structures/louvre-pyramid: the pyramid 35.42 m wide, 21.64 m high; en.wikipedia.org/wiki/Louvre_Palace: the names and places of the wings and pavilions, the square court about 160 m a side, the Grande Galerie about 460 m; the heights of the wings, roofs and the colonnade by eye',
  ],
  dimensionsMeters: [675, 48, 328],
  anchor: [2.335852, 48.86101],
  // +x along the axis to the square court, +z to the Seine
  heading: -19.2 * Math.PI / 180,
  bounds: [-381.5, -25, -184.5, 296.5, 50.5, 146],
  lods: [500, 1700],
  clear: [[-352, -187], [-223, -172], [-98, -157], [120, -131], [120, -90], [297, -90], [297, 94], [120, 146], [-385, 147], [-385, 108], [-352, 108]],
  collider: louvreSolids(),
  status: 'review_needed',
  assetRequests: [],
};
