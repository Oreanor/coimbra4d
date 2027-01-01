import type { House, P, RoofPanel, RoofPart, RoofPlane } from './city.ts';

// Three houses of Rua da Sofia, 2026: two whose top stands back from the street and one with a range against its back (ticket 23, second pass).
// Heights from the DGT laser survey of 2024; edges, dormers, stacks and lights from the CMC photograph of 2024.
// Dossier: sites/coimbra-timeline/dossiers/today/rua-da-sofia/setbacks.md
type More = Partial<RoofPart>;

export function sofiaPlot(h: House): House {
  const r = h.outline, a = r?.[0];
  // 3671: the narrow range of 3275 stands against its back wall under the same slope, so there are no windows there.
  if (r && a?.[0] === -395.7 && h.seed === 1466468885 && !h.adjoining) return { ...h, adjoining: [{ edge: 2, start: 0, end: 10.85, top: 33.9, below: true }] };
  if (!r || !a || (h.seed !== 832764554 && h.seed !== 289573950)) return h;
  const b = r[1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l;
  /** `u` along the street from corner 0, `t` back from it. */
  const at = (u: number, t: number): P => [a[0] + x * u + z * t, a[1] + z * u - x * t];
  const depth = (p: P) => (p[0] - a[0]) * z - (p[1] - a[1]) * x;
  /** The place on a side wall so far back from the street. */
  const on = (p: P, q: P, t: number): P => { const k = (t - depth(p)) / (depth(q) - depth(p)); return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; };
  /** A plane that is `y` high `t` back from the street and rises `rise` a metre away from it, counted from corner `o`. */
  const pitch = (o: P, t: number, y: number, rise: number): RoofPlane => [rise * z, -rise * x, y + rise * (depth(o) - t)];
  const flat = (y: number): RoofPlane => [0, 0, y];
  const box = (u: number, t: number, half: number, long: number): P[] => [at(u + half, t), at(u + half, t + long), at(u - half, t + long), at(u - half, t)];
  const stack = (u: number, t: number, y: number, half = 0.35, long = 0.7) => ({ chimney: true, ring: box(u, t, half, long), plane: flat(y) });
  const light = (u: number, t: number, wide: number, long: number, kind: RoofPanel['kind'] = 'skylight', count?: number): RoofPanel =>
    ({ kind, corner: at(u, t), across: [x * wide, z * wide], up: [z * long, -x * long], ...(count && { count }) });
  const { profile: _, ...face } = h.front ?? {};
  const parted = (eaves: number, ridge: number, parts: RoofPart[]): House => ({ ...h, front: h.front && face, lidar: { eaves, ridge, parts } });

  if (h.seed === 832764554) { // 1726: a terrace behind the parapet, then the roof
    if (r.length !== 6 || a[0] !== -419.4) return h;
    const s = (t: number) => on(a, r[5], t), n = (t: number) => on(b, r[2], t), rim = 0.4, step = 2.3;
    /** The inner face of the parapet at either end. */
    const inner = (side: (t: number) => P, t: number, way: number): P => { const [e, f] = side(t); return [e + x * way * 0.3, f + z * way * 0.3]; };
    // The terrace of 1315 lies against both walls of the inner corner.
    const low = [2, 3].map((edge) => ({ edge, start: 0, end: edge === 2 ? 6.54 : 7.6, top: 24.9, below: true }));
    return { ...parted(37.65, 43.3, [
      { ring: [a, b, n(step), inner(n, step, -1), inner(n, rim, -1), inner(s, rim, 1), inner(s, step, 1), s(step)], edges: [0, 1, -1, -1, -1, -1, -1, 5], eaves: 37.65, ridge: 37.65, planes: [flat(37.65)], finish: 'white' },
      { ring: [inner(s, rim, 1), inner(n, rim, -1), inner(n, step, -1), inner(s, step, 1)], edges: [-1, -1, -1, -1], eaves: 36.65, ridge: 36.65, planes: [flat(36.65)], finish: 'gravel' },
      { ring: [s(step), n(step), r[2], r[3], r[4], r[5]], edges: [-1, 1, 2, 3, 4, 5], eaves: 39.6, ridge: 43.3,
        planes: [pitch(s(step), step, 39.6, 0.438), pitch(s(step), 10.9, 43.35, -0.535)], groups: [[0, 1]],
        caps: [stack(0.6, 10.6, 44), stack(0.6, 15.2, 43.6)],
        panels: [light(1.9, 4.6, 0.7, 0.7), light(6.3, 6.1, 0.7, 0.7), light(2.6, 7, 0.95, 2.4, 'solar', 3)] },
    ]), adjoining: low };
  }
  // 2828: eaves, three gabled dormers behind a gutter, two more to the yard behind a strip of terrace
  if (r.length !== 4 || a[0] !== -352.4) return h;
  const s = (t: number) => on(a, r[3], t), n = (t: number) => on(b, r[2], t), front = 2.1, back = 18, o = s(front);
  const dormer = (u: number, t: number, half: number, long: number, y: number) => ({ dormer: true, ring: box(u, t, half, long), plane: flat(y), gable: 0.4 });
  const rear = (u: number, t: number, half: number, long: number, y: number) => { const [p, q, v, w] = box(u, t, half, long); return { dormer: true, ring: [v, w, p, q], plane: flat(y), gable: 0.4 }; };
  const more: More = {
    groups: [[0, 1]],
    caps: [...[1.35, 3.7, 6.05].map((u) => dormer(u, front + 0.15, 0.95, 2.15, 38)), ...[2.1, 4.7].map((u) => rear(u, 15.5, 1, 2.3, 38)), stack(0.5, 15.2, 39.5, 0.35, 2.2), stack(6.8, 15, 39, 0.35, 1.8)],
    panels: [light(2.3, 6.1, 0.8, 0.9), light(0.9, 7.9, 1.7, 1.7), light(0.9, 10.4, 1.7, 1.4), light(4.3, 11.2, 0.8, 0.9), light(3, 12, 0.9, 1)],
  };
  return parted(35.53, 41.05, [
    { ring: [a, b, n(front), s(front)], edges: [0, 1, -1, 3], eaves: 35.53, ridge: 36, planes: [pitch(a, 0, 35.55, 0.2)] },
    { ring: [s(front), n(front), n(back), s(back)], edges: [-1, 1, -1, 3], eaves: 36.7, ridge: 41.05, planes: [pitch(o, front, 36.7, 0.56), pitch(o, 10, 41.05, -0.56)], ...more },
    { ring: [s(back), n(back), r[2], r[3]], edges: [-1, 1, 2, 3], eaves: 35.6, ridge: 36, planes: [pitch(s(back), back, 36, -0.15)] },
  ]);
}
