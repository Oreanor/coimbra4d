import type { MeshKit, V3 } from '../../src/world3d/landmarks/meshKit.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import type { CompoundRoof, P, RoofPlane } from './city.ts';
import { roofHeight, wallProfile } from './roofPlanes.ts';

/** `spans` are the stretches with room for an eave, metres from the first corner; without them the whole wall has. */
type Wall = { l: number; party: boolean; edge?: number; spans?: readonly (readonly [number, number])[] };
type Roof = { ring: P[]; planes: readonly RoofPlane[]; groups?: number[][]; caps?: CompoundRoof['caps'] };
/** A stretch of an eave: along the wall from its first corner in metres, heights there, fall outwards. */
export type Lip = { from: number; to: number; start: number; end: number; fall: number };

/** Under this a surveyed plane is a deck, the same limit as for its covering. */
const PITCHED = 0.12, THICK = 0.09, UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);

const normalOf = (p: P, q: P): P => {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-6;
  return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l];
};
const inside = (ring: readonly P[], [x, z]: P) => {
  let on = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i], [c, d] = ring[j];
    if (b > z !== d > z && x < (c - a) * (z - b) / (d - b) + a) on = !on;
  }
  return on;
};

/** The walls of a roof with the stretches of the house's outline that have room for eaves: `free` holds [side of the outline, from, to].
 * A blind outer wall of a wing has no side number of its own and is found by its place. */
export const freeWalls = (ring: readonly P[], outline: readonly P[], free: readonly (readonly [number, number, number])[], edges?: readonly (number | undefined)[]): Wall[] => ring.map((p, i) => {
  const q = ring[(i + 1) % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-6;
  const edge = edges && edges[i]! >= 0 ? edges[i]! : outline.findIndex((a, k) => {
    const b = outline[(k + 1) % outline.length], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6, x = (b[0] - a[0]) / m, z = (b[1] - a[1]) / m;
    const along = (c: P) => (c[0] - a[0]) * x + (c[1] - a[1]) * z;
    return along(q) > along(p) && [p, q].every((c) => along(c) > -0.05 && along(c) < m + 0.05 && Math.abs((c[1] - a[1]) * x - (c[0] - a[0]) * z) < 0.05);
  });
  const a = outline[edge], own = free.filter(([k]) => k === edge);
  if (!a || !own.length) return { l, party: true, edge };
  const start = ((p[0] - a[0]) * (q[0] - p[0]) + (p[1] - a[1]) * (q[1] - p[1])) / l;
  return { l, party: false, edge, spans: own.map(([, u, v]) => [u - start, v - start] as const) };
});

/** Where a surveyed tiled roof comes down to a wall that nothing stands against. Gables, decks,
 * dormers standing on the wall itself and terraces sunk right behind it get no lip; before a dormer set back the tiles go on. */
export function eaveLips({ ring, planes, groups, caps }: Roof, walls: readonly Wall[]): Lip[][] {
  return ring.map((p, i) => {
    const s = walls[i];
    if (!s || s.party || s.edge == null || s.edge < 0) return [];
    const q = ring[(i + 1) % ring.length], [nx, nz] = normalOf(p, q), l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (l < 0.4) return [];
    const at = (u: number, back: number): P => [p[0] + (q[0] - p[0]) * u / l - nx * back, p[1] + (q[1] - p[1]) * u / l - nz * back];
    const line = wallProfile(planes, ring[0], p, q, groups);
    const spans = (s.spans ?? [[0, l]]).map(([u, v]) => [Math.max(0, u), Math.min(l, v)]);
    const cuts = [...spans.flat(), ...line.map(([t]) => t * l)];
    for (const cap of caps ?? []) for (const [x, z] of cap.ring) {
      const u = ((x - p[0]) * (q[0] - p[0]) + (z - p[1]) * (q[1] - p[1])) / l, back = -((x - p[0]) * nx + (z - p[1]) * nz);
      if (back < 0.4) cuts.push(u);
    }
    const height = (u: number) => {
      const t = u / l, k = Math.max(1, line.findIndex(([v]) => v >= t - 1e-9)), [a, b] = line[k - 1], [c, d] = line[k];
      return b + (d - b) * (t - a) / (c - a || 1);
    };
    const found: Lip[] = [], stops = [...new Set(cuts)].sort((a, b) => a - b);
    for (let k = 1; k < stops.length; k++) {
      const from = stops[k - 1], to = stops[k], mid = (from + to) / 2;
      if (to - from < 0.05 || !spans.some(([u, v]) => mid > u && mid < v) || caps?.some((cap) => inside(cap.ring, at(mid, 0.05)) || (cap.sunken && inside(cap.ring, at(mid, 0.3))))) continue;
      const fall = (roofHeight(planes, ring[0], at(mid, 0.25), groups) - roofHeight(planes, ring[0], at(mid, 0), groups)) / 0.25;
      if (fall < PITCHED) continue;
      found.push({ from, to, start: height(from), end: height(to), fall: Math.min(fall, 0.6) });
    }
    return found;
  });
}

/** What the eaves leave of a wall `l` metres long. */
export const between = (lips: readonly Lip[], l: number): [number, number][] =>
  [0, ...lips.map((v) => v.to)].map((from, k): [number, number] => [from, lips[k]?.from ?? l]).filter(([from, to]) => to - from > 0.05);

/** The mouldings of a cornice right under the eaves: they follow the edge of the tiles, which is not always level.
 * `at` takes metres along the wall from its first corner, height and depth. */
export function drawEaveCornice(kit: MeshKit, at: (u: number, y: number, d: number) => V3, lips: readonly Lip[], out: V3) {
  const along = at(1, 0, 0).sub(at(0, 0, 0));
  for (const [k, { from: a, to: b, start, end }] of lips.entries()) for (const [low, high, d] of [[0.27, 0.14, 0.1], [0.21, 0.15, 0.18]]) {
    kit.quad(at(a, start - low, d), at(b, end - low, d), at(b, end - high, d), at(a, start - high, d), out);
    kit.quad(at(a, start - high, 0), at(b, end - high, 0), at(b, end - high, d), at(a, start - high, d), UP);
    kit.quad(at(a, start - low, 0), at(b, end - low, 0), at(b, end - low, d), at(a, start - low, d), DOWN);
    if (lips[k + 1]?.from !== b) kit.quad(at(b, end - low, 0), at(b, end - low, d), at(b, end - high, d), at(b, end - high, 0), along);
    if (lips[k - 1]?.to !== a) kit.quad(at(a, start - low, 0), at(a, start - low, d), at(a, start - high, d), at(a, start - high, 0), along.clone().negate());
  }
}

/** The tiles carried out past the wall in the plane of their slope, with a soffit under them. Two
 * eaves meeting at a corner share a mitre. `lay` takes the tops, to go on with the tiles of their slopes. */
export function drawEaveLips(kit: MeshKit, roof: Roof, walls: readonly Wall[], out: number, tile: string, under: string, detail: 0 | 1 | 2, lay?: (face: V3[]) => void) {
  // a hand's breadth of tiles is not seen from afar
  if (detail === 2) return;
  const { ring } = roof, lips = eaveLips(roof, walls), n = ring.length;
  // how far a lip runs on past the corner k (or stops short of it), and the height of the shared tip
  const mitre = (k: number) => {
    const a = lips[(k + n - 1) % n].at(-1), b = lips[k][0], p = ring[k], before = ring[(k + n - 1) % n], after = ring[(k + 1) % n];
    if (!a || !b || b.from > 0.01 || a.to < Math.hypot(p[0] - before[0], p[1] - before[1]) - 0.01) return;
    const u = normalOf(before, p), v = normalOf(p, after), dot = u[0] * v[0] + u[1] * v[1], turn = u[0] * v[1] - u[1] * v[0];
    if (dot < -0.5 || Math.abs(turn) < 0.02) return;
    const run = -out * turn / (1 + dot);
    const rise = (lip: Lip) => (lip.end - lip.start) / (lip.to - lip.from);
    return { run, tip: (a.end + rise(a) * run - a.fall * out + b.start - rise(b) * run - b.fall * out) / 2 };
  };
  const corners = ring.map((_, k) => mitre(k));
  for (const [i, wall] of lips.entries()) {
    if (!wall.length) continue;
    const p = ring[i], q = ring[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]), [nx, nz] = normalOf(p, q), dx = (q[0] - p[0]) / l, dz = (q[1] - p[1]) / l;
    const point = (u: number, d: number, y: number) => v3(p[0] + dx * u + nx * d, y, p[1] + dz * u + nz * d), face = v3(nx, 0, nz), along = v3(dx, 0, dz);
    for (const [k, lip] of wall.entries()) {
      const first = k === 0 ? corners[i] : undefined, last = k === wall.length - 1 ? corners[(i + 1) % n] : undefined;
      const a = point(lip.from, 0, lip.start), b = point(lip.to, 0, lip.end);
      const c = point(lip.to + (last?.run ?? 0), out, last?.tip ?? lip.end - lip.fall * out), d = point(lip.from - (first?.run ?? 0), out, first?.tip ?? lip.start - lip.fall * out);
      kit.material = tile;
      if (lay) lay([a, d, c, b]); else kit.quad(a, d, c, b, UP);
      const [e, f, g, h] = [a, b, c, d].map((v: V3) => v.clone().addScaledVector(DOWN, THICK));
      kit.quad(h, g, c, d, face);
      if (!last && !(wall[k + 1] && wall[k + 1].from - lip.to < 1e-6)) kit.quad(b, c, g, f, along);
      if (!first && !(k && lip.from - wall[k - 1].to < 1e-6)) kit.quad(a, d, h, e, along.clone().negate());
      kit.material = under;
      kit.quad(e, f, g, h, DOWN);
    }
  }
}
