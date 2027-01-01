import type { CompoundRoof, House, HouseFront, P, RoofPart, RoofPlane } from './city.ts';

/**
 * Fronts that the plan of OpenStreetMap brings into the street, 2026 (ticket 1162). The laser of 2024 and the air photograph of 2025 both end
 * the roof further in, over open ground, and the corners of the neighbours lie on the new line. Only the wall moves: the plot in the data stays,
 * as with the row of Rua de Tomar (tomar585.ts). Where each number comes from: sites/coimbra-timeline/review/set-back-1162/README.md
 *
 * For every wall, by the edge of the plot: metres inwards at its beginning and at its end. The laser sees an eave .7 m before its wall
 * (the median of 1059 fronts that stand right), and this is added already.
 */
export const BACK: Readonly<Record<number, { /** A corner that moves, as the plan has it: once moved, the house is left alone. */ first: P; at?: number; corners: number; walls: Readonly<Record<number, readonly [number, number]>>; /** The face, where a street view shows it. */ floors?: number; front?: Partial<HouseFront> }>> = {
  // Avenida Dom Sesnando Davides: one line of two houses, a wedge that closes at the corner of №1664398722
  1498537208: { first: [-343.3, -249.7], corners: 4, walls: { 0: [3.3, 1.4] } },
  1428392621: { first: [-353.7, -241.9], corners: 4, walls: { 0: [3.6, 3.3] } },
  // Couraça dos Apóstolos by the corner of Rua Inácio Duarte: two houses on one plot, a green and a cream one, two bays each. Street View of September 2026:
  // doors, three rows of windows, and over the cornice a low attic, which the laser sees too (the cornice at 99.5, the edge of the roof at 100.6)
  250078415: { first: [29.6, -136.4], corners: 7, walls: { 0: [2.2, 2.2] }, floors: 5, front: {
    storeyWeights: [2.45, 2.45, 2.45, 2.45, 1.05], lowStoreys: true, pane: 'casement', bare: true, wallSection: [.5, 1, 'limeCream'],
    ground: 'dddd', rows: ['wwww', 'wwww', 'wwww', '-nnn'], entryWidths: { 1: .95, 2: 1.35, 3: 1.25, 4: 1.25 }, glazedDoors: [3, 4], pairedDoors: [2],
    entryColours: { 1: 'timberDark', 2: 'timberDark', 3: 'white', 4: 'white' },
    facingPanels: [.625, .875].map(u => ({ levels: [3, 4], span: [u - .09, u + .09] as const, height: [.03, .27] as const, finish: 'stoneAncaOld', depth: .02 })),
    // the yard is not seen: as many windows there as before, none in the attic
    sides: { 2: { ground: '-', rows: ['-', '-', '-', '-'] }, 4: { ground: 'd', rows: ['-', 'w', 'w', '-'] }, 5: { ground: 'd', rows: ['-', 'w', 'w', '-'] } } } },
  // №5219, its neighbour round the corner: the same line of the street; the plan runs its corner 1.1 m along the wall of the cream house
  1714156365: { first: [25.2, -142.5], at: 5, corners: 6, walls: { 5: [.9, .9] } },
  // Avenida Fernão de Magalhães, the long low hall: its yard side and its western end
  1845497138: { first: [-600, -103.3], at: 1, corners: 4, walls: { 1: [1.2, 1.2], 2: [2.2, 1.4] } },
  // Rua Coelho da Rocha, a pair under one line of eaves
  77529137: { first: [-1270.1, 406.8], corners: 8, walls: { 0: [2.2, 1.7] } },
  1436445734: { first: [-1268.4, 400.1], corners: 6, walls: { 0: [1.3, 1.8] } },
  // Largo do Romal, between two neighbours whose corners stand on this line
  567669753: { first: [-340.1, 53.8], corners: 6, walls: { 0: [2.3, 2.4] } },
};
export const setBackSeeds = Object.keys(BACK).map(Number);

const meet = ([a, b]: readonly [P, P], [c, d]: readonly [P, P]): P => {
  const [ux, uz] = [b[0] - a[0], b[1] - a[1]], [vx, vz] = [d[0] - c[0], d[1] - c[1]], t = ((c[0] - a[0]) * vz - (c[1] - a[1]) * vx) / (ux * vz - uz * vx);
  return [+(a[0] + ux * t).toFixed(3), +(a[1] + uz * t).toFixed(3)];
};
/** The ring with some of its edges moved inwards; the others keep their lines. */
export function movedIn(ring: readonly P[], walls: Readonly<Record<number, readonly [number, number]>>): P[] {
  const n = ring.length, area = ring.reduce((s, [x, z], i) => { const [p, q] = ring[(i + 1) % n]; return s + x * q - p * z; }, 0), side = Math.sign(area);
  const lines = ring.map((a, i): readonly [P, P] => {
    const b = ring[(i + 1) % n], by = walls[i];
    if (!by) return [a, b];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), v: P = [-side * (b[1] - a[1]) / l, side * (b[0] - a[0]) / l];
    return [[a[0] + v[0] * by[0], a[1] + v[1] * by[0]], [b[0] + v[0] * by[1], b[1] + v[1] * by[1]]];
  });
  return ring.map((p, i) => walls[i] || walls[(i + n - 1) % n] ? meet(lines[(i + n - 1) % n], lines[i]) : p);
}
/** The same slopes, counted from another corner. */
const from = (planes: readonly RoofPlane[], a: P, b: P) => planes.map(([x, z, y]): RoofPlane => [x, z, y + x * (b[0] - a[0]) + z * (b[1] - a[1])]);
const capsFrom = (caps: CompoundRoof['caps'], a: P, b: P) => caps?.map(c => ({ ...c, plane: from([c.plane], a, b)[0] }));

export function setBack1162(h: House): House {
  const it = BACK[h.seed], was = h.outline;
  if (!it || was?.length !== it.corners || was[it.at ?? 0][0] !== it.first[0] || was[it.at ?? 0][1] !== it.first[1]) return h;
  const outline = movedIn(was, it.walls), n = was.length, profile = h.front?.profile;
  // What is counted along a wall is counted from its first corner, which may have moved up the wall
  const shift = (e: number, t: number) => {
    const [a, b, c, d] = [was[e], was[(e + 1) % n], outline[e], outline[(e + 1) % n]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const s = ((c[0] - a[0]) * (b[0] - a[0]) + (c[1] - a[1]) * (b[1] - a[1])) / l;
    return +Math.max(0, Math.min(Math.hypot(d[0] - c[0], d[1] - c[1]), t - s)).toFixed(3);
  };
  const part = (p: RoofPart): RoofPart => {
    if (p.edges[0] !== 0) return p;
    const ring = [outline[0], outline[1], ...p.ring.slice(2)];
    return { ...p, ring, planes: p.planes && from(p.planes, p.ring[0], ring[0]), caps: capsFrom(p.caps, p.ring[0], ring[0]) };
  };
  const [a, b] = outline;
  return { ...h, ...(it.floors && { floors: it.floors }), outline, at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], w: Math.hypot(b[0] - a[0], b[1] - a[1]), turn: Math.atan2(a[1] - b[1], b[0] - a[0]) * 180 / Math.PI + (h.turn - Math.atan2(was[0][1] - was[1][1], was[1][0] - was[0][0]) * 180 / Math.PI),
    ...(h.open && { open: h.open.map(o => typeof o === 'number' ? o : [o[0], shift(o[0], o[1]), shift(o[0], o[2])] as typeof o) }),
    ...(h.eaves && { eaves: h.eaves.map(([e, s, t]) => [e, shift(e, s), shift(e, t)] as [number, number, number]) }),
    ...(profile && { front: { ...h.front!, ...it.front, profile: { ...profile,
      ...(profile.parts && { parts: profile.parts.map(part) }),
      ...(profile.measured && { measured: { ...profile.measured, outline, roof: { ...profile.measured.roof, slopes: from(profile.measured.roof.slopes, was[0], outline[0]), caps: capsFrom(profile.measured.roof.caps, was[0], outline[0]) } } }) } } }) };
}
