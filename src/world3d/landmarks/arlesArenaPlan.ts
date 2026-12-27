import type { Landmark, LandmarkSolid } from './registry.ts';

// The amphitheatre of Arles, metres, as it stands: +x along the long axis to the north gate, +z to the east. Sixty
// bays round an oval, two storeys of arches; the attic is gone, so the round backs of the upper gallery's vaults
// show along the rim, and three of the four towers of the Middle Ages still sit on them. One drives in on the long
// axis, through the north gate or the south one, and round the ground gallery.

export const ARLES = {
  bays: 60,
  /** half axes of the outer face; how deep its piers are, how deep the whole gallery is, the wall at its back */
  outer: { a: 68.08, b: 53.73 }, pier: 1.9, gallery: 6.5, back: 1.3,
  arena: { a: 34.63, b: 19.91 },
  /** the ledge between the storeys: its foot, its top (the upper gallery's floor) */
  ledge: [7.9, 9.2],
  /** the arches: sill and springing line of each storey */
  arches: [[0, 5.2], [10.1, 13.4]] as readonly (readonly [number, number])[],
  /** how thick the upper vaults are over their arches; the top of the walls between them; the straight, mended wall */
  back1: 0.95, shoulder: 15.1, mended: 16.6, top: 16.9,
  /** the way in along the long axis: half its width, its ceiling */
  way: 2.4, wayTop: 5.4,
  /** the towers over the gates: bay, half width, top. West the tallest; the southern one was pulled down */
  towers: [{ k: 45, half: 4.1, top: 30.6 }, { k: 0, half: 4.5, top: 27 }, { k: 15, half: 4.1, top: 25.2 }],
  /** the red fence of the bullring: how far inside the arena's wall, how high, half the gap at either end */
  fence: { in: 1.9, top: 1.35, gap: 3.4 },
} as const;

export type Point = [number, number];
export type ArlesBay = { x: number; z: number; nx: number; nz: number; half: number; from: Point; to: Point };

/** The bays, all as long: the first over the north gate, on towards the east (as the building's restorers number them). */
export function arlesBays(): ArlesBay[] {
  const { a, b } = ARLES.outer, n = ARLES.bays, fine = 6000, at = (t: number): Point => [a * Math.cos(t), b * Math.sin(t)];
  const length = [0];
  for (let i = 1; i <= fine; i++) {
    const p = at((i - 1) / fine * Math.PI * 2), q = at(i / fine * Math.PI * 2);
    length.push(length[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1]));
  }
  const corner = (k: number): Point => {
    const s = (((k - 0.5) / n) % 1 + 1) % 1 * length[fine];
    let lo = 0, hi = fine;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (length[m] <= s) lo = m; else hi = m; }
    return at((lo + (s - length[lo]) / (length[hi] - length[lo])) / fine * Math.PI * 2);
  };
  return Array.from({ length: n }, (_, k) => {
    const from = corner(k), to = corner(k + 1), l = Math.hypot(to[0] - from[0], to[1] - from[1]);
    return { x: (from[0] + to[0]) / 2, z: (from[1] + to[1]) / 2, nx: (to[1] - from[1]) / l, nz: -(to[0] - from[0]) / l, half: l / 2, from, to };
  });
}
export const BAYS: readonly ArlesBay[] = arlesBays();
const bay = (k: number) => BAYS[(k % ARLES.bays + ARLES.bays) % ARLES.bays];

/** Half the opening of a bay's arch: no two quite alike (3.4 to 4.7 m wide), the four on the axes the widest. */
export const arlesArch = (k: number) => k % 15 === 0 ? 2.35 : 1.98 + 0.14 * Math.sin(k * 2.7);

/** The joint before a bay, `d` metres out of the face (inwards: negative), square to both its neighbours. */
export function joint(k: number, d: number): Point {
  const p = bay(k - 1), q = bay(k), l = 1 + p.nx * q.nx + p.nz * q.nz;
  return [q.from[0] + (p.nx + q.nx) * d / l, q.from[1] + (p.nz + q.nz) * d / l];
}
/** Where the joint before bay `j` (halves and all) comes on another oval round the same middle. */
export function spoke(j: number, a: number, b: number): Point {
  const turn = (k: number) => { const p = bay(k).from; return Math.atan2(p[1] / ARLES.outer.b, p[0] / ARLES.outer.a); };
  const k = Math.floor(j), t0 = turn(k);
  let t1 = turn(k + 1);
  if (t1 < t0) t1 += Math.PI * 2;
  const t = t0 + (t1 - t0) * (j - k);
  return [a * Math.cos(t), b * Math.sin(t)];
}
/** The oval `d` metres out from the arena's wall, among the seats. */
export const tier = (d: number): [a: number, b: number] => [ARLES.arena.a + d, ARLES.arena.b + d * 1.01];

/** Half an oval (s: 1 east, −1 west), `gap` metres left out on either side of the long axis. */
export function halfRing(a: number, b: number, s: number, n: number, gap: number = ARLES.way): Point[] {
  const t = Math.asin(gap / b);
  return Array.from({ length: n + 1 }, (_, i) => { const u = t + (Math.PI - 2 * t) * i / n; return [a * Math.cos(u), s * b * Math.sin(u)]; });
}

/** The seats in steps for whoever climbs them: from the arena, metres out, and their height. */
export type Step = readonly [d: number, y: number];
export const STEPS_TODAY: readonly Step[] = [[0, 2.1], [2.6, 3.2], [4.9, 5.4], [7.6, 7], [10.4, 9], [14, 10], [17.8, 10.2]];

/** A stretch of the seats' section, from where the last one ended: a walk, a wall, or a slope of `rows`. */
export type SeatBand = { to: Step; stuff: string; rows?: number };
/** Four rows of great blocks, half of the next bank, and over them the bare slope under steel stands. */
export const SEATS_TODAY: { foot: number; bands: readonly SeatBand[] } = {
  foot: 2.1,
  bands: [
    { to: [0.9, 2.1], stuff: 'trim' }, { to: [4.3, 3.8], stuff: 'trim', rows: 4 }, { to: [4.9, 3.8], stuff: 'seats' }, { to: [4.9, 5], stuff: 'stone' },
    { to: [10.1, 8], stuff: 'seats', rows: 7 }, { to: [10.4, 8], stuff: 'seats' }, { to: [10.4, 8.7], stuff: 'rough' },
    { to: [17.6, 10.8], stuff: 'steel', rows: 9 }, { to: [18.2, 10.8], stuff: 'steel' }, { to: [18.2, 10.2], stuff: 'steel' }, { to: [27.2, 10.2], stuff: 'rough' },
  ],
};
/** The rail behind the last steel row. */
export const ARLES_BACK = { rail: 18.1, y: 10.8 } as const;

export const box = (x0: number, z0: number, x1: number, z1: number): Point[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** The two storeys of arches: piers one drives between, what is over them, the wall at the gallery's back.
 *  `shut`: bays whose arch is walled up; `ways`: bays the back wall is open in. */
export function ringSolids(top: number, ways: readonly number[] = [0, 30], shut: (k: number) => boolean = () => false): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], N = ARLES.bays, crown = ARLES.arches[0][1] + 2;
  const at = (k: number, u: number, d: number): Point => { const b = bay(k); return [b.x + b.nz * u + b.nx * d, b.z - b.nx * u + b.nz * d]; };
  for (let k = 0; k < N; k++) {
    // a pier: the halves of two neighbours; with the arch after it walled up it runs on to the next one
    const a = arlesArch((k + N - 1) % N), h = arlesArch(k);
    out.push({ rings: [[at(k - 1, -a, 0), joint(k, 0), at(k, h, 0), at(k, h, -ARLES.pier), at(k - 1, -a, -ARLES.pier)]], base: 0, top: crown });
    if (shut(k)) out.push({ rings: [[at(k, h, -0.2), at(k, -h, -0.2), at(k, -h, -1), at(k, h, -1)]], base: 0, top: crown });
  }
  const run = (k0: number, n: number, d0: number, d1: number): Point[] => [
    ...Array.from({ length: n + 1 }, (_, i) => joint(k0 + i, d0)), ...Array.from({ length: n + 1 }, (_, i) => joint(k0 + n - i, d1))];
  for (let k = 0; k < N; k += 5) out.push({ rings: [run(k - 2, 5, 0, -ARLES.pier)], base: crown, top });
  for (let k = 0; k < N; k += 5) {
    const list = [0, 1, 2, 3, 4].map((i) => k - 2 + i), open = list.find((i) => ways.includes((i + N) % N));
    const wall = (k0: number, n: number, base: number, y: number) => { if (n > 0) out.push({ rings: [run(k0, n, -ARLES.gallery + ARLES.back, -ARLES.gallery)], base, top: y }); };
    if (open === undefined) { wall(k - 2, 5, 0, top); continue; }
    wall(k - 2, open - k + 2, 0, top); wall(open + 1, k + 2 - open, 0, top); wall(open, 1, ARLES.wayTop, top);
    // the cheeks of the way
    for (const s of [-1, 1]) out.push({ rings: [[at(open, s * bay(open).half, -ARLES.gallery + ARLES.back), at(open, s * ARLES.way, -ARLES.gallery + ARLES.back), at(open, s * ARLES.way, -ARLES.gallery), at(open, s * bay(open).half, -ARLES.gallery)]], base: 0, top: ARLES.wayTop });
  }
  // the upper gallery's floor, over the ground one
  for (let k = 0; k < N; k += 5) out.push({ rings: [run(k - 2, 5, -ARLES.pier, -ARLES.gallery + ARLES.back)], base: ARLES.ledge[0] + 0.4, top: ARLES.ledge[1] });
  return out;
}

/** The banks of seats, open along the long axis up to the way's ceiling. `end`: how far out from the arena they reach. */
export function seatSolids(steps: readonly Step[], end: number): LandmarkSolid[] {
  const out: LandmarkSolid[] = [];
  steps.forEach(([d, y], i) => {
    const to = steps[i + 1]?.[0] ?? end, [a, b] = tier(d), [a1, b1] = tier(to);
    for (const s of [1, -1]) out.push({ rings: [[...halfRing(a, b, s, 16), ...halfRing(a1, b1, s, 16).reverse()]], base: 0, top: y });
    if (y > ARLES.wayTop + 0.5) for (const e of [1, -1]) out.push({ rings: [box(Math.min(e * a, e * a1), -ARLES.way, Math.max(e * a, e * a1), ARLES.way)], base: ARLES.wayTop, top: y });
  });
  return out;
}

/** A tower on the gallery, over the gate of its bay. */
export function towerSolid(k: number, half: number, top: number): LandmarkSolid {
  const b = bay(k), at = (u: number, d: number): Point => [b.x + b.nz * u + b.nx * d, b.z - b.nx * u + b.nz * d];
  return { rings: [[at(-half, 0.1), at(half, 0.1), at(half, -ARLES.gallery - 0.4), at(-half, -ARLES.gallery - 0.4)]], base: ARLES.shoulder, top };
}

export function arlesArenaSolids(): LandmarkSolid[] {
  const { fence, arena, towers } = ARLES, out = [...ringSolids(ARLES.top), ...seatSolids(STEPS_TODAY, 27.6)];
  for (const t of towers) out.push(towerSolid(t.k, t.half, t.top));
  for (const s of [1, -1]) {
    const o = halfRing(arena.a - fence.in, arena.b - fence.in, s, 18, fence.gap), i = halfRing(arena.a - fence.in - 0.3, arena.b - fence.in - 0.3, s, 18, fence.gap);
    for (let k = 0; k < 18; k += 3) out.push({ rings: [[...o.slice(k, k + 4), ...i.slice(k, k + 4).reverse()]], base: 0, top: fence.top });
  }
  return out;
}

/** The ring the map's own building is taken out in. */
export const ARLES_CLEAR: Point[] = Array.from({ length: 32 }, (_, i) => [71 * Math.cos(i / 32 * Math.PI * 2), 56.5 * Math.sin(i / 32 * Math.PI * 2)]);

export const ARLES_ENTRY: Landmark = {
  id: 'arles_amphitheatre',
  name: 'Амфитеатр в Арле',
  city: 'Arles',
  country: 'France',
  sourceRefs: [
    'S. Zugmeyer in M.-P. Rothé, M. Heijmans, Carte archéologique de la Gaule: Arles, Crau, Camargue (2008), p. 273-283, as put out by the city of Arles: axes 136.15 × 107.45 m, arena 69.26 × 39.82 m, 60 bays with arches 3.37-4.67 m wide, Tuscan pilasters below and Corinthian half columns above, radial vaults over the upper gallery, the section of the seats, Questel\'s elevation of 1845 (storeys, the west and north towers)',
    'OpenStreetMap outlines in the game\'s tiles: middle, turn, depth of the gallery, places and tops of the three towers (30, 27 and 25 m)',
    'Photographs on Wikimedia Commons (2008-2017): the round backs of the vaults, the mended straight wall in the south-west, the steel stands, the red fence. The arena lies some 4 m under the gate in truth and level with it here, the seats raised to match; which bays are mended and where the steel stands end is by eye',
  ],
  dimensionsMeters: [138.6, 30.6, 109.6],
  anchor: [4.630928, 43.677751],
  heading: 104.5 * Math.PI / 180,
  bounds: [-70.5, -3, -56.2, 70.5, 30.6, 56.2],
  lods: [360, 1100],
  clear: ARLES_CLEAR,
  collider: arlesArenaSolids(),
  status: 'review_needed',
  assetRequests: [],
};
