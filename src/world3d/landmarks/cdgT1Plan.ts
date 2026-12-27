import type { Landmark, LandmarkSolid } from './registry.ts';

// The drum of Terminal 1 at Charles de Gaulle, metres: a round concrete building with a court in the
// middle, crossed by escalator tubes. Its edge follows the tiles' outline (scripts/landmark-plan.mjs);
// the storeys are drawn as decks with parapets, a blind wall between them.

export const CDG = {
  /** the edge, the walls set back behind the decks, the ground floor, the court */
  r: 94.2, back: 87, foot: 86.5, court: 24.2,
  /** the decks: floor, the parapet's top; below the blind wall and above it (the last is the roof) */
  decks: [[5.9, 8.2], [10.9, 13], [22.4, 24.4], [27, 29], [31.6, 33.6]], blind: [15.2, 21.4],
  /** the storeys seen from the court */
  floors: [6.4, 10.4, 14.4, 18.4, 22.4, 27], roof: 31.6, courtFloor: 4,
  /** where the two access roads come in (radians), and half the gap */
  gates: [0.97, 2.007], gate: 0.075,
  /** the tubes [from (radians), its height, to, its height] */
  tubes: Array.from({ length: 3 }, (_, k) => k * Math.PI * 2 / 3).flatMap((a) => [[a, 10.6, a + 2.3, 14.6], [a + 0.4, 14.6, a + 2.7, 18.6]]) as [number, number, number, number][],
  tube: 1.35, piers: 48,
} as const;

type P2 = [number, number];
const arc = (r: number, a0: number, a1: number, n: number): P2[] => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [Math.cos(a) * r, Math.sin(a) * r]; });
const circle = (r: number, n: number) => arc(r, 0, Math.PI * 2, n).slice(0, -1);
/** The parapet of the first deck runs from one gate to the other, both ways round. */
const runs = (): P2[] => { const [a, b] = CDG.gates, g = CDG.gate; return [[a + g, b - g], [b + g, a - g + Math.PI * 2]]; };

export function cdgSolids(): LandmarkSolid[] {
  const C = CDG, out: LandmarkSolid[] = [], n = 48;
  out.push({ rings: [circle(C.foot, n), circle(C.court, 24)], base: 0, top: C.roof });
  out.push({ rings: [circle(C.court + 0.4, 24)], base: 0, top: C.courtFloor });
  // the decks hang out over the ground: a road may pass under the edge, and in on the first deck
  out.push({ rings: [circle(C.r, n), circle(C.foot - 0.1, n)], base: 4.7, top: C.decks[0][0] });
  for (const [a, b] of runs()) out.push({ rings: [[...arc(C.r, a, b, 24), ...arc(C.r - 0.6, b, a, 24)]], base: C.decks[0][0], top: C.decks[0][1] });
  out.push({ rings: [circle(C.r, n), circle(C.foot - 0.1, n)], base: 9.7, top: C.decks[4][0] });
  out.push({ rings: [circle(C.r, n), circle(C.r - 0.6, n)], base: C.decks[4][0], top: C.decks[4][1] });
  for (let k = 0; k < C.piers; k++) {
    const a = (k + 0.5) / C.piers * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), p = (r: number, w: number): P2 => [c * r - s * w, s * r + c * w];
    out.push({ rings: [[p(C.foot - 0.5, -0.8), p(89.6, -0.8), p(89.6, 0.8), p(C.foot - 0.5, 0.8)]], base: 0, top: 4.8 });
  }
  for (const [a, y0, b, y1] of C.tubes) {
    const p = [Math.cos(a) * C.court, Math.sin(a) * C.court], q = [Math.cos(b) * C.court, Math.sin(b) * C.court], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const nx = -(q[1] - p[1]) / l * C.tube, nz = (q[0] - p[0]) / l * C.tube, at = (t: number, s: number): P2 => [p[0] + (q[0] - p[0]) * t + nx * s, p[1] + (q[1] - p[1]) * t + nz * s];
    for (let i = 0; i < 4; i++) out.push({ rings: [[at(i / 4, -1), at((i + 1) / 4, -1), at((i + 1) / 4, 1), at(i / 4, 1)]], base: y0 + (y1 - y0) * i / 4 - C.tube, top: y0 + (y1 - y0) * (i + 1) / 4 + C.tube });
  }
  return out;
}

export const CDG_T1_ENTRY: Landmark = {
  id: 'cdg_t1',
  hub: 'airport',
  name: 'Терминал 1 аэропорта Шарль-де-Голль',
  city: 'Roissy-en-France',
  country: 'France',
  sourceRefs: [
    'OpenFreeMap tile 14/8307/5625 (OSM building, 0-5 m only): anchor, the round outline 188 m across, where the access bridges reach it (landmarks/cdgT1Plan)',
    'bybeton.fr: discs about 200 m across with blind concrete walls round a wide central light well, transparent escalator tubes crossing between the third and the fifth level; Architectuul: the storeys\' uses, four upper floors for cars and offices; the height (33.6 m), the court\'s width, the bands of the outer wall and the tubes\' places by eye',
  ],
  dimensionsMeters: [188.4, CDG.decks[4][1], 188.4],
  anchor: [2.54185, 49.014401],
  heading: 0,
  bounds: [-94.4, -3, -94.4, 94.4, 35, 94.4],
  lods: [420, 1500],
  clear: circle(30, 12),
  collider: cdgSolids(),
  status: 'review_needed',
  assetRequests: [],
};
