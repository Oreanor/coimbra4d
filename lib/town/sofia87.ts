import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { House, P, RoofPart, RoofPlane } from './city.ts';
import type { Look } from './houses.ts';

// Rua da Sofia 87 (1405), 2026, ticket 484. The Sofia front from Street View of June 2026, the roof from the DGT laser survey of 2024 and the
// CMC photograph of the same year. Dossier: sites/coimbra-timeline/dossiers/today/beco-de-sao-boaventura/sofia87.md
export function sofia87(h: House): House {
  const r = h.outline, front = h.front;
  if (h.seed !== 2095244356 || r?.[0][0] !== -406.2 || r.length !== 6 || !front?.profile || front.profile.parts) return h;
  /** Along edge `i` from its first corner, and back from it. */
  const frame = (i: number) => {
    const a = r[i], b = r[(i + 1) % 6], l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l;
    const at = (u: number, t: number): P => [a[0] + x * u + z * t, a[1] + z * u - x * t];
    return { at,
      /** `y` high `t` back from the edge, rising `rise` a metre away from it, counted from `o`. */
      pitch: (o: P, t: number, y: number, rise: number): RoofPlane => [rise * z, -rise * x, y + rise * ((o[0] - a[0]) * z - (o[1] - a[1]) * x - t)],
      dormer: (u: number, half: number, long: number) => ({ dormer: true, tiled: true, ring: [at(u + half, 0.2), at(u + half, long), at(u - half, long), at(u - half, 0.2)], plane: [0, 0, 35.75] as RoofPlane, gable: 0.6 }) };
  };
  const square = frame(0), lane = frame(1), sofia = frame(2), from = 3, to = 10.45, deep = 3.6;
  const attic: P[] = [sofia.at(from, 0), sofia.at(to, 0), sofia.at(to, deep), sofia.at(from, deep)], [p, q, v, w] = attic;
  // The walls to the street stand on strips of their own, for they have other floor heights than the square and the lane.
  const thin = 0.6, on = (a: P, b: P, d: number): P => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l]; };
  const k = on(r[2], r[1], thin), m = on(r[3], r[4], thin), left = sofia.at(from, thin), right = sofia.at(to, thin);
  const planes = (o: P) => [square.pitch(o, 0, 33.6, 0.7), square.pitch(o, 5.5, 37.5, -0.85), lane.pitch(o, 0, 33.45, 0.62), lane.pitch(o, 6.5, 37.5, -0.36), sofia.pitch(o, 0, 33.45, 0.6)];
  const groups = [[0, 1, 2], [0, 2, 3, 4]], [ground, first, second, top] = LEVELS, storeys = [first - ground, second - first, top - second];
  const parts: RoofPart[] = [
    { ring: [r[0], r[1], k, left, w, v, right, m, r[4], r[5]], edges: [0, 1, -1, -1, -1, -1, -1, 3, 4, 5], eaves: 33.5, ridge: 37.5, planes: planes(r[0]), groups,
      caps: [square.dormer(4.6, 1.15, 3.4), square.dormer(8.6, 1.15, 3.4), lane.dormer(4.5, 1.25, 3.8), lane.dormer(9.4, 1.25, 3.8),
        { chimney: true, ring: [[-388.4, -359.2], [-387.6, -359.2], [-387.6, -359.9], [-388.4, -359.9]], plane: [0, 0, 39.6] }],
      panels: [{ kind: 'skylight', corner: square.at(12, 0.9), across: [0.65, 0.25], up: [0.3, -0.75] }] },
    { ring: [k, r[2], p, left], edges: [1, 2, -1, -1], eaves: 33.5, ridge: 33.8, planes: planes(k), groups, storeys: [...storeys, 33.5 - top] },
    { ring: [q, r[3], m, right], edges: [2, 3, -1, -1], eaves: 33.5, ridge: 33.8, planes: planes(q), groups, storeys: [...storeys, 33.5 - top] },
    { ring: attic, edges: [2, -1, -1, -1], eaves: 36.05, ridge: 37.4, planes: [sofia.pitch(p, 0, 36.05, 0.38)], storeys: [...storeys, 36.05 - top] },
  ];
  const { boxDormers: _, pitchedDormers: _p, dormerFinish: _f, reverse: _r, ...face } = front;
  return { ...h, front: { ...face, profile: { eaves: 33.5, ridge: 37.5, fullDepth: true, parts } } };
}

/** Floors of the Sofia front, absolute: the base, the first and second floor, the attic. */
const LEVELS = [19.66, 25.05, 28.7, 32.1] as const;
/** The pavement of the Sofia, which falls away from the lane corner. */
const paved = (u: number) => 21.14 - 0.02 * u;
/** [middle from the lane corner, half width, sill, head], absolute. */
type Opening = readonly [number, number, number, number, ('shop' | 'casement')?, string?];
const openings: readonly (readonly Opening[])[] = [
  [[2.1, 0.65, paved(2.1) + 0.4, 24.05, 'shop'], [4.4, 0.62, paved(4.4) + 0.4, 24.05, 'shop'], [6.95, 0.55, paved(6.95), 24.05, 'shop'], [9.3, 0.55, paved(9.3) + 0.4, 24.05, 'shop'], [11.55, 0.55, paved(11.55), 24.05, undefined, 'limeGrey']],
  [2.2, 4.4, 6.85, 9.3, 11.55].map((u) => [u, 0.55, 25.95, 27.5, 'casement'] as const),
  [[2.2, 0.55, 29.45, 30.95, 'casement'], ...[4.4, 6.85, 9.3].map((u) => [u, 0.5, 28.75, 31, 'casement'] as const), [11.55, 0.55, 29.45, 30.95, 'casement']],
  [[4.55, 0.5, 33.05, 34.55, 'casement'], [6.8, 0.5, 32.15, 34.6, 'casement'], [9.05, 0.5, 33.05, 34.55, 'casement']],
];
const changed = (h: House) => h.seed === 2095244356 && h.front?.profile?.parts?.length === 4;
/** Where a stretch of the Sofia wall starts, by its length. */
const start = (l: number) => l > 5 ? 3 : l > 2.5 ? 0 : 10.45;

export function sofia87Look(h: House, look: Look): Look {
  if (!changed(h)) return look;
  return { ...look, holes: (s, i, l) => {
    if (s.edge === 1) { // the lane: a side door, two rows above a blind stretch
      if (l < 5 || i === 1) return [];
      return i ? [2.07, 5.82, 9.56, 13.31].map((u) => ({ u: u - l / 2, half: 0.56, y0: 0.85, y1: 2.35, pane: 'sash' as const, sill: true }))
        : [{ u: 9.56 - l / 2, half: 0.56, y0: 1.15, y1: 3.3, pane: 'door' as const, raisedEntry: true }];
    }
    if (s.edge !== 2) return look.holes(s, i, l);
    const from = start(l);
    return (openings[i] ?? []).filter(([u, half]) => u - half > from && u + half < from + l).map(([u, half, y0, y1, pane, colour]) =>
      ({ u: u - from - l / 2, half, y0: y0 - LEVELS[i], y1: y1 - LEVELS[i], pane: pane ?? 'door' as const, ...(colour && { colour }), ...(!i && y0 === paved(u) && { raisedEntry: true }), ...(i && y0 - LEVELS[i] > 0.2 && { sill: true }) }));
  } };
}

/** The long balcony of the second floor and the short one of the attic, on stone brackets. */
export function sofia87Rails(kit: MeshKit, h: House, detail: 0 | 1 | 2) {
  if (!changed(h)) return;
  const [p, q] = [h.outline![2], h.outline![3]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), x = (q[0] - p[0]) / l, z = (q[1] - p[1]) / l;
  const at = (u: number, d: number, y: number) => v3(p[0] + x * u - z * d, y, p[1] + z * u + x * d);
  const out = v3(-z, 0, x), along = v3(x, 0, z), up = v3(0, 1, 0);
  const box = (u0: number, u1: number, d0: number, d1: number, y0: number, y1: number) => {
    kit.quad(at(u0, d1, y0), at(u1, d1, y0), at(u1, d1, y1), at(u0, d1, y1), out);
    kit.quad(at(u0, d0, y0), at(u1, d0, y0), at(u1, d0, y1), at(u0, d0, y1), out.clone().negate());
    kit.quad(at(u0, d0, y1), at(u1, d0, y1), at(u1, d1, y1), at(u0, d1, y1), up);
    kit.quad(at(u0, d0, y0), at(u1, d0, y0), at(u1, d1, y0), at(u0, d1, y0), up.clone().negate());
    for (const [u, dir] of [[u0, along.clone().negate()], [u1, along]] as const) kit.quad(at(u, d0, y0), at(u, d1, y0), at(u, d1, y1), at(u, d0, y1), dir);
  };
  for (const [u0, u1, y, brackets] of [[3.55, 10.4, 28.7, 6], [5.6, 8, 32.1, 2]] as const) {
    const deep = 0.75, rail = y + 0.95;
    kit.material = 'limeSand';
    box(u0, u1, 0, deep, y - 0.16, y);
    for (let i = 0; i < brackets; i++) { const u = u0 + 0.3 + (u1 - u0 - 0.6) * i / (brackets - 1); box(u - 0.1, u + 0.1, 0, 0.5, y - 0.36, y - 0.16); box(u - 0.1, u + 0.1, 0, 0.25, y - 0.55, y - 0.36); }
    kit.material = 'iron';
    const line = (a: number, b: number, d0: number, d1: number, at: number, high: number) => box(a, b, d0, d1, at, at + high), d = deep - 0.06;
    for (const [level, high] of [[y + 0.06, 0.03], [y + 0.72, 0.03], [rail - 0.04, 0.045]] as const) {
      line(u0 + 0.03, u1 - 0.03, d, d + 0.03, level, high);
      for (const u of [u0 + 0.03, u1 - 0.06]) line(u, u + 0.03, 0, d, level, high);
    }
    if (detail === 2) continue;
    const step = detail ? 0.3 : 0.13, count = Math.round((u1 - u0 - 0.1) / step);
    for (let i = 0; i <= count; i++) { const u = u0 + 0.04 + (u1 - u0 - 0.1) * i / count; line(u, u + 0.018, d + 0.006, d + 0.024, y, 0.95); }
    for (const u of [u0 + 0.036, u1 - 0.054]) for (let t = step; t < d; t += step) line(u, u + 0.018, t, t + 0.018, y, 0.95);
  }
}
