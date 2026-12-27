import type { Landmark, LandmarkSolid } from './registry.ts';

// Bilbao airport's terminal, metres; x = 0 on its line of symmetry, +z to the airfield, -z to the
// town and the drop-off road. The plan follows the tiles' outline (scripts/landmark-plan.mjs): a
// three-cornered hall with a curved front, a long gallery across its point. The roofs are given
// here as formulas, so that the collider and the model are one shape.

type P2 = [number, number];
type P3 = [number, number, number];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export const BILBAO = {
  /** the hall's front corner, the tip of the roof over the airfield, the platform it stands on */
  corner: 72, tip: [29, 27], platform: 7,
  /** the gallery: its ends at the back and at the front, the back wall at the hall and at an end, the front glass's foot and head */
  gallery: { back: 152.7, front: 168, z0: -9.3, z1: 0.2, foot: 20.4, head: 22.6, eave: 23.6, high: 12.6, low: 9.6 },
  /** the arching bridges to the aircraft */
  bridges: [-140.5, -91, -47.2, 0, 40.6, 96.4], bridge: 34.4,
} as const;

/** The hall's front wall and the canopy's outer edge over a line x. */
export const bilbaoFront = (x: number) => -72 + 13.5 * (x / 72) ** 2;
export const bilbaoCanopy = (x: number) => -85.6 + 24.4 * (x / 70) ** 2;
export const CANOPY_HALF = 66;

/** The roof's free edge on the right half, from the front corner back along the hall's side and out to the tip. */
const EDGE: readonly P3[] = [[73.4, 9.9, -59.4], [66.5, 11.3, -36], [57, 13.4, -12], [38, 17.2, 5.5], [17.5, 22.7, 17.5], [0, 29, 27]];
export function bilbaoEdge(v: number): P3 {
  const f = Math.min(1, Math.max(0, v)) * (EDGE.length - 1), j = Math.min(EDGE.length - 2, Math.floor(f)), t = f - j;
  const p = (i: number): P3 => i < 0 ? EDGE[0].map((c, k) => 2 * c - EDGE[1][k]) as P3 : i >= EDGE.length ? EDGE[EDGE.length - 1].map((c, k) => 2 * c - EDGE[EDGE.length - 2][k]) as P3 : EDGE[i];
  const [a, b, c, d] = [p(j - 1), p(j), p(j + 1), p(j + 2)];
  return [0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)) as P3;
}
/** The top of the hall's roof: `u` from the ridge to the free edge, `v` from the front to the tip, `s` the side. */
export function bilbaoRoof(u: number, v: number, s: number): P3 {
  const e = bilbaoEdge(v), ridge = [0, 12.4 + (BILBAO.tip[0] - 12.4) * v ** 1.6, mix(-73.4, BILBAO.tip[1], v)], hump = Math.sin(Math.PI * u) * (1 - v);
  return [s * mix(ridge[0], e[0], u), mix(ridge[1], e[1], u) + 2 * hump, mix(ridge[2], e[2], u) - 3.4 * hump * (1 - v)];
}
/** The foot of the glass under the roof's free edge. */
export function bilbaoGlass(v: number, s: number): P2 {
  const e = bilbaoEdge(v), q = bilbaoEdge(v + 0.02), p = bilbaoEdge(v - 0.02), dx = q[0] - p[0], dz = q[2] - p[2], l = Math.hypot(dx, dz), d = mix(1.4, 8.5, v ** 1.6);
  // inwards: to the axis and to the front; the two sides meet under the tip
  return v > 0.995 ? [0, BILBAO.tip[1] - 11] : [s * Math.max(0, e[0] + dz / l * -d), e[2] + dx / l * d];
}
/** The gallery's roof line (its eave) and its ends, `t` 0 at the middle … 1 at an end. */
export const bilbaoEave = (t: number) => mix(BILBAO.gallery.high, BILBAO.gallery.low, Math.max(0, (t - 0.3) / 0.7) ** 1.3);
export const bilbaoEnd = (z: number) => { const g = BILBAO.gallery; return g.back + (z - g.z1) / (g.head - g.z1) * (g.front - g.back); };
export const bilbaoBack = (t: number) => mix(BILBAO.gallery.z0, BILBAO.gallery.z1, Math.min(1, Math.max(0, (t - 0.36) / 0.64)));

const box = (x0: number, z0: number, x1: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export function bilbaoSolids(): LandmarkSolid[] {
  const B = BILBAO, g = B.gallery, out: LandmarkSolid[] = [];
  const xs = [-72, -54, -36, -18, 0, 18, 36, 54, 72];
  // the hall's platform, then its glass, then the roof in strips
  out.push({ rings: [[...xs.map((x): P2 => [x, bilbaoFront(x)]), [55, -9], [-55, -9]]], base: 0, top: 9.8 });
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const t = (k: number) => 0.0 + k / 4, a = t(i), b = t(i + 1), z = (q: number, back: boolean) => back ? bilbaoBack(q) : g.head;
      const x = (q: number, zz: number) => s * (q < 1 ? q * g.back : bilbaoEnd(zz));
      out.push({ rings: [[[x(a, z(a, true)), z(a, true)], [x(b, z(b, true)), z(b, true)], [x(b, g.head), g.head], [x(a, g.head), g.head]]], base: 0, top: bilbaoEave((a + b) / 2) });
    }
    for (let j = 0; j < 8; j++) for (const [u0, u1] of [[0, 0.5], [0.5, 1]]) {
      const p = [bilbaoRoof(u0, j / 8, s), bilbaoRoof(u1, j / 8, s), bilbaoRoof(u1, (j + 1) / 8, s), bilbaoRoof(u0, (j + 1) / 8, s)], y = p.map((q) => q[1]);
      out.push({ rings: [p.map((q): P2 => [q[0], q[2]])], base: Math.max(j < 5 ? 9 : 12, Math.min(...y) - 1), top: Math.max(...y) });
    }
  }
  // the canopy over the drop-off, open underneath
  for (let i = 0; i < 8; i++) { const a = mix(-CANOPY_HALF, CANOPY_HALF, i / 8), b = mix(-CANOPY_HALF, CANOPY_HALF, (i + 1) / 8); out.push({ rings: [[[a, bilbaoCanopy(a)], [b, bilbaoCanopy(b)], [b, bilbaoFront(b)], [a, bilbaoFront(a)]]], base: 5.6, top: 8 }); }
  for (const x of B.bridges) { out.push({ rings: [box(x - 1.7, g.head, x + 1.7, B.bridge)], base: 4.4, top: 8 }); out.push({ rings: [box(x - 1.4, B.bridge - 2, x + 1.4, B.bridge - 0.6)], base: 0, top: 4.6 }); }
  return out;
}

export const BILBAO_ENTRY: Landmark = {
  id: 'bilbao',
  hub: 'airport',
  name: 'Аэропорт Бильбао',
  city: 'Bilbao',
  country: 'Spain',
  sourceRefs: [
    'OpenFreeMap tile 14/8059/6001 (OSM building, 0-5 m only): anchor, turn, the hall, the gallery with its six bridges, the canopy (landmarks/bilbaoAirportPlan)',
    'Building magazine (Bilbao spreads its wings): the ribbed roof low on the town side, rising to a point 29 m over the ground at the runway, a two-storey concrete platform, a cantilevered curving canopy, a four-storey glazed gallery 337 m long; calatrava.com: triangular hall, canted glass, aluminium on the wings; the roof\'s curve, the ribs and the gallery\'s height by eye',
  ],
  dimensionsMeters: [338, BILBAO.tip[0], 120],
  anchor: [-2.906321, 43.304835],
  // +x along the gallery (east-south-east), +z to the airfield
  heading: -26.7 * Math.PI / 180,
  bounds: [-169.5, -3, -86, 169.5, BILBAO.tip[0] + 0.5, 34.8],
  lods: [420, 1500],
  clear: box(-60, -84, 60, 20),
  collider: bilbaoSolids(),
  status: 'review_needed',
  assetRequests: [],
};
