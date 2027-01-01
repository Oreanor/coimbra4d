import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { CompoundRoof, House, P, RoofPanel, RoofPart, RoofPlane } from './city.ts';

// Roofs and fronts of Rua do Corpo de Deus that the first pass left short, 2026 (ticket 19).
// Heights from the DGT laser survey of 2024; edges, dormers, lights and stacks from the CMC photographs of 2021 and 2024.
// Dossier: sites/coimbra-timeline/dossiers/today/corpo-luz/second19.md
export function corpoPlot(h: House): House {
  const r = h.outline, a = r?.[0], front = h.front, measured = front?.profile?.measured;
  if (!r || !a) return h;
  const b = r[1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l;
  /** `u` along the street from corner 0, `t` back from it. */
  const at = (u: number, t: number): P => [a[0] + x * u + z * t, a[1] + z * u - x * t];
  const flat = (y: number): RoofPlane => [0, 0, y];
  /** `y` high `t` back from the street, rising `rise` a metre away from it. */
  const pitch = (t: number, y: number, rise: number): RoofPlane => [rise * z, -rise * x, y - rise * t];
  const box = (u: number, t: number, half: number, long: number): P[] => [at(u + half, t), at(u + half, t + long), at(u - half, t + long), at(u - half, t)];
  const dormer = (u: number, t: number, half: number, long: number, y: number, gable: number) => ({ dormer: true, tiled: true, ring: box(u, t, half, long), plane: flat(y), gable });
  /** The same with its window to the yard. */
  const rear = (u: number, t: number, half: number, long: number, y: number, gable: number) => { const [p, q, v, w] = box(u, t, half, long); return { dormer: true, tiled: true, ring: [v, w, p, q], plane: flat(y), gable }; };
  const stack = ([px, pz]: P, y: number, half = 0.35) => ({ chimney: true, ring: [[px - half, pz + half], [px + half, pz + half], [px + half, pz - half], [px - half, pz - half]] as P[], plane: flat(y) });
  const light = (u: number, t: number, wide: number, long: number): RoofPanel => ({ kind: 'skylight', corner: at(u, t), across: [x * wide, z * wide], up: [z * long, -x * long] });
  const roofed = (roof: CompoundRoof, eaves = front!.profile!.eaves, ridge = front!.profile!.ridge, outline = r): House =>
    ({ ...h, outline, front: { ...front!, profile: { ...front!.profile!, eaves, ridge, fullDepth: true, measured: { ...measured, outline, roof } } } });

  switch (h.seed) {
    case 258531132: // 1558: two dormers and a wide light to the street, two small dormers to the yard
      if (a[0] !== -240.6 || !measured) break;
      return roofed({ ...measured.roof,
        caps: [dormer(2.7, 1.9, 0.65, 1.9, 56.85, 0.35), dormer(14.7, 1.9, 0.65, 1.9, 56.85, 0.35), rear(3.6, 7.8, 0.5, 1.2, 56.75, 0.2), rear(16.6, 7.8, 0.5, 1.2, 56.75, 0.2), stack([-238.3, -147.8], 58.7), stack([-248.5, -133], 57.6)],
        panels: [light(9.95, 2.9, 1.5, 1.9)] });
    case 168345074: { // 6273: three metres deeper than its plot, with a slope and two dormers to the yard
      if (a[0] !== -178.9 || !measured) break;
      const ring: P[] = [a, b, r[2], at(6.2, 6.7), at(6.2, 9.9), at(0.2, 9.3), r[3]];
      return roofed({ slopes: [measured.roof.slopes[0], pitch(5.8, 59.25, -0.52)], groups: [[0, 1]],
        caps: [...measured.roof.caps!, rear(2, 7.6, 0.65, 1.55, 58.35, 0.3), rear(4.55, 7.6, 0.65, 1.9, 58.35, 0.3)] }, front!.profile!.eaves, 59.3, ring);
    }
    case 406785458: { // 2394: the roof is lower in the yard behind the south half of the front, and lower again with a hip at the far end
      if (a[0] !== -275.3 || !measured) break;
      const [rise, fall] = measured.roof.slopes, X = (k: number): number => a[0] + k, on = (p: P, q: P, v: number): P => [v, p[1] + (q[1] - p[1]) * (v - p[0]) / (q[0] - p[0])];
      const from = (o: P, [e, s, y]: RoofPlane): RoofPlane => [e, s, y + e * (o[0] - a[0]) + s * (o[1] - a[1])];
      const s0 = on(b, r[2], X(6.4)), s1 = on(b, r[2], X(10.3)), n0: P = [s0[0], -40.7], n1: P = [s1[0], -40.7], s2 = on(b, r[2], X(19.4)), n2 = on(r[5], a, X(19.4));
      const main: P[] = [a, b, s0, n0, n1, s1, s2, n2], low: P[] = [n2, s2, r[2], r[3], r[4], r[5]], well: P[] = [n0, s0, s1, n1];
      const parts: RoofPart[] = [
        { ring: main, edges: [0, 1, -1, -1, -1, 1, -1, 5], eaves: front!.profile!.eaves, ridge: front!.profile!.ridge, planes: [rise, fall], groups: [[0, 1]], panels: measured.roof.panels },
        { ring: well, edges: [-1, 1, -1, -1], eaves: 46.6, ridge: 48.2, planes: [from(n0, [-0.41, 0, 48.2 + 0.41 * 6.4])] },
        { ring: low, edges: [-1, 1, 2, 3, 4, 5], eaves: 46, ridge: 47.2, planes: [[0.33, 0, 46.2], [0, -0.42, 47.75], [0, 0.42, 46.1]], groups: [[0, 1, 2]] },
      ];
      // Along wall 5 the runs count from the cut at the low end, 2.6 m on.
      return { ...h, adjoining: [measured.adjoining ?? []].flat().map((t) => (t.edge === 5 ? { ...t, start: 4.3 } : t)), front: { ...front!, profile: { ...front!.profile!, parts } } };
    }
    case 1391064109: // 4037: old tiles gone dark grey
      if (a[0] !== -226.5 || !front?.profile) break;
      return { ...h, front: { ...front, roofFinish: 'slate', profile: { ...front.profile, eaves: 58.13, ridge: 60.45 } } };
    case 1103426752: // 6679: the roof of 3623 lies against the foot of the back wall
      if (a[0] !== -261.6 || h.adjoining) break;
      return { ...h, adjoining: [{ edge: 2, start: 0, end: 3.7, top: 41.2, below: true }] };
  }
  return h;
}

/** 4037: one gable of dark tiles over the whole plot by the laser of 2024, 58.13 m along the street, the ridge 6.83 m behind it at 60.45 m. Undefined for any other house. Planes about corner 0 of `r`. */
export function corpoGable(h: House, r: P[]): CompoundRoof | undefined {
  const [a, b] = h.outline ?? [];
  if (h.seed !== 1391064109 || a?.[0] !== -226.5) return;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[1] - a[1]) / l, z = -(b[0] - a[0]) / l, d = (r[0][0] - a[0]) * x + (r[0][1] - a[1]) * z;
  return { finish: 'slate', slopes: [[.34 * x, .34 * z, 58.13 + .34 * d], [-.322 * x, -.322 * z, 62.65 - .322 * d]], groups: [[0, 1]],
    // the stack against the south wall: CMC 2024, top by the laser
    caps: [{ ring: [[-.38, -.3], [.38, -.3], [.38, .3], [-.38, .3]].map(([u, v]): P => [-221.2 + u * x + v * z, -135.8 + u * z - v * x]), plane: [0, 0, 61.1], chimney: true }] };
}
/** The front slope of 4037 goes on over the terrace: the city's card of 2006 calls the top storey a veranda. The posts are assumed. */
export function corpoVeranda(kit: MeshKit, h: House, attic: P[], ledge: number, far: boolean) {
  const r = h.outline, plane = r && corpoGable(h, r)?.slopes[0];
  if (!r || !plane) return;
  const y = ([px, pz]: P) => plane[2] + plane[0] * (px - r[0][0]) + plane[1] * (pz - r[0][1]), k = Math.hypot(plane[0], plane[1]), nx = plane[0] / k, nz = plane[1] / k;
  const eave = (p: P): P => [p[0] - nx * .28, p[1] - nz * .28], top = [eave(r[0]), attic[0], attic[1], eave(r[1])].map(p => v3(p[0], y(p) + .03, p[1]));
  kit.material = 'slate'; kit.loft(top.map(v => v3(v.x, v.y - .13, v.z)), top, [true, true]);
  if (far) return;
  kit.material = 'white';
  const l = Math.hypot(r[1][0] - r[0][0], r[1][1] - r[0][1]), ux = (r[1][0] - r[0][0]) / l, uz = (r[1][1] - r[0][1]) / l;
  for (const u of [.09, l / 2, l - .09]) {
    const c: P = [r[0][0] + ux * u + nx * .16, r[0][1] + uz * u + nz * .16], q = [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([i, j]): P => [c[0] + (ux * i + nx * j) * .06, c[1] + (uz * i + nz * j) * .06]);
    kit.loft(q.map(p => v3(p[0], ledge, p[1])), q.map(p => v3(p[0], y(p) - .09, p[1])), [false, false]);
  }
}

export type CardFront = { seed: number; first: number; floors: number; heights?: readonly number[]; ground: string; rows: readonly string[]; more?: Partial<NonNullable<House['front']>>;
  /** Height of the old eaves that go on in front of the low storey added over them. */
  lip?: number;
  /** The lowest corner of the roof, where that lies under the measured eaves: the walls end there and the gables go on. */
  eaves?: number;
  /** A lower roof against one of its walls. */
  adjoining?: NonNullable<House['adjoining']> };
/** Fronts by the city's cards of October 2006 (photograph and text), the heights of their storeys by the laser of 2024. */
const fronts: readonly CardFront[] = [
  { seed: 323116672, first: -235.6, floors: 3, heights: [4.7, 4.65, 1.9], eaves: 52.21, ground: 'dwd', rows: ['www', 'www'], lip: 50.3, more: { wall: 'white', pane: 'casement', frame: 'white' } }, // 5379
  { seed: 370180896, first: -259.3, floors: 3, heights: [4, 4, 2.55], ground: 'dd', rows: ['ww', 'ww'] }, // 7421
  { seed: 1650629252, first: -245.2, floors: 4, ground: 'dvdvd', rows: ['www', 'www', 'www'], more: { entryHeads: 'aa-' } }, // 2911
  { seed: 1134905159, first: -253.9, floors: 2, ground: 'dd-', rows: ['ww'] }, // 7138
  { seed: 1718200145, first: -242.9, floors: 4, heights: [4, 4, 4.05, 2.2], ground: 'dd', rows: ['ww', 'ss', 'ww'], lip: 55.5 }, // 5032
  { seed: 316351106, first: -206.9, floors: 4, ground: 'ddd', rows: ['www', 'wsw', 'www'] }, // 4978
  { seed: 2033625814, first: -268.9, floors: 5, heights: [3.7, 3.4, 3.3, 3.2, 2.05], ground: 'sdd', rows: ['jsj', 'wsw', 'wsw', 'www'], adjoining: [{ edge: 2, start: 0, end: 2.9, top: 43.2, below: true }] }, // 4024
  { seed: 819869066, first: -251.1, floors: 4, heights: [3.4, 3.3, 3, 2.05], eaves: 53.1, ground: 'dddh', rows: ['ww', 'ww', 'ww'] }, // 4245
  { seed: 1341510376, first: -211.3, floors: 5, ground: 'dd', rows: ['ww', 'll', 'ww', 'ww'] }, // 6378
  { seed: 1577454227, first: -201.8, floors: 4, ground: 'ddd', rows: ['www', 'wsw', 'jjj'] }, // 5116
];
export const corpoFront = (h: House): House => cardFront(h, fronts);
/** The storeys, openings and floor heights of the first entry that fits the house. */
export function cardFront(h: House, fronts: readonly CardFront[]): House {
  const known = fronts.find((f) => f.seed === h.seed && f.first === h.outline?.[0][0]);
  if (!known || h.front?.rows) return h;
  const { floors, heights, ground, rows, more, lip, eaves } = known, profile = h.front?.profile && { ...h.front.profile, ...(eaves && { eaves }) }, measured = profile?.measured;
  const front: NonNullable<House['front']> = { ...h.front, ...more, from: 2026, ground, rows, ...(heights && { storeyWeights: heights, lowStoreys: heights.some((y) => y < 2.3) }), ...(profile && { profile }) };
  if (known.adjoining) h = { ...h, adjoining: [h.adjoining ?? [], known.adjoining].flat() };
  if (lip == null || !profile || !measured) return { ...h, floors, front };
  const [p, q] = measured.outline, l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [(q[1] - p[1]) / l, (p[0] - q[0]) / l].map((v) => v * 0.5);
  const { slopes, ...roof } = measured.roof;
  const part: RoofPart = { ring: measured.outline, edges: measured.outline.map((_, i) => i), eaves: profile.eaves!, ridge: profile.ridge!, planes: slopes, groups: roof.groups, panels: roof.panels, caps: roof.caps,
    covers: [{ finish: 'tile', corners: [[p[0], p[1], lip], [q[0], q[1], lip], [q[0] - n[0], q[1] - n[1], lip - 0.16], [p[0] - n[0], p[1] - n[1], lip - 0.16]] }] };
  const { measured: _, ...rest } = profile;
  return { ...h, floors, ...(measured.adjoining && { adjoining: [measured.adjoining].flat() }), front: { ...front, profile: { ...rest, parts: [part] } } };
}
