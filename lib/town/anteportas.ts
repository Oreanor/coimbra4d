import { turned } from '../../src/world3d/landmarks/parts.ts';
import type { Detail, MeshKit } from './build.ts';
import type { House, P } from './city.ts';
import type { Hole, Look, Side } from './houses.ts';
import { houseRing } from './footprint.ts';

// Houses whose upper floor stands on columns or posts over a covered way, 1395 and 1500: sites/coimbra-timeline/dossiers/houses-on-posts-1138/README.md
// Round the churchyard of Santa Cruz, about 1360 (D. José de Cristo, Miscelâneo, fl. 20, in Craveiro 2002, pp. 29-30): houses on columns, between the columns the doors where greens and
// fruit were sold, by the pillars seats of stone, the public street between these and the churchyard; the covered way was called "anteportas". The prior who died in 1414 pulled houses down
// to square the ground before the church, and by 1500 the row is gone. Which houses, how many columns, every size: a guess. No goods are shown.
/** What a house has at each end of its covered way: the open air, the way of the next house, or a wall. */
type End = 'open' | 'next' | 'wall';
type Row = { from: number; to: number; /** the covered way, m from the front inwards */ deep: number; of: 'stone' | 'timber'; ends: readonly [left: End, right: End]; seats?: true };
const SANTA_CRUZ = { from: 1131, to: 1414, deep: 1.9, of: 'stone', seats: true } as const;
const ROWS: Readonly<Record<number, Row>> = {
  1238690924: { ...SANTA_CRUZ, ends: ['open', 'next'] },
  1088325872: { ...SANTA_CRUZ, ends: ['next', 'next'] },
  1394900686: { ...SANTA_CRUZ, ends: ['next', 'open'] },
  // The corner house of the west side of the Praça, on posts of wood: a guess after Trindade 2002, pp. 56 and 74, and 2004, p. 133 (such houses stood on the squares and the busiest
  // streets, Coimbra among them). On the east side the ground climbs 0.4 m within the way, here it is level.
  864388281: { from: 1300, to: 1530, deep: 1.7, of: 'timber', ends: ['open', 'wall'] },
};
export const onPosts = (h: Pick<House, 'seed' | 'floors'>, year: number): Row | undefined => {
  const row = ROWS[h.seed];
  return row && h.floors > 1 && (year === 1395 || year === 1500) && year >= row.from && year < row.to ? row : undefined;
};
/** From the ground floor to the floor above it, and how far the beam over the posts comes down, m. */
const STOREY = 2.9, BEAM = 0.24, POST = 0.17;
export const HEAD = STOREY - BEAM;

/** Where the posts stand along a front `l` long; the one on the line to the next house belongs to the house on its left. */
export function postsOf(l: number, [left, right]: Row['ends']): number[] {
  const n = Math.max(2, Math.round(l / 2.4)), at = Array.from({ length: n - 1 }, (_, k) => -l / 2 + l * (k + 1) / n);
  return [...(left === 'open' ? [-l / 2 + 0.24] : []), ...at, ...(right === 'open' ? [l / 2 - 0.24] : right === 'next' ? [l / 2] : [])];
}
/** A seat by every second post, on its left; the rest of the bay stays open. */
const seatsOf = (posts: readonly number[], l: number): [number, number][] => posts.flatMap((u, k) => k % 2 && u - 1.15 > -l / 2 ? [[u - 1.1, u - POST - 0.04] as [number, number]] : []);

/** The look of such a house: the ground floor stands back, with doors only; the upper floor keeps its windows. */
export function raisedOnPosts(look: Look, h: House, year: number): Look {
  const row = onPosts(h, year);
  if (!row) return look;
  const { holes } = look;
  return {
    ...look, jetty: 0, ...(row.of === 'timber' && { posts: 'timber' }), floors: [STOREY, ...look.floors.slice(1)], colonnade: { 0: { depth: row.deep, count: 0, finish: 'timber', soffit: 'timber' } },
    holes(s, i, l) {
      if (i || !s.first) return holes(s, i, l);
      // the door by which the floor was set keeps its place; the doors of the shops stand to both sides of it
      const own = look.door ?? 0, gap = Math.max(1.4, Math.min(l / Math.max(2, Math.round(l / 2.2)), l / 2 - 0.8 + Math.abs(own))), doors: Hole[] = [{ u: own, half: 0.48, y0: 0, y1: 1.98, pane: 'door', blind: true }];
      for (const sign of [-1, 1]) for (let k = 1; Math.abs(own + sign * k * gap) + 0.78 < l / 2; k++) doors.push({ u: own + sign * k * gap, half: 0.5, y0: 0, y1: 1.98, pane: 'halfdoor' });
      return doors.sort((a, b) => a.u - b.u);
    },
  };
}

/** The columns or posts, the beam on them, the joists, the floor of the way and the seats. `side`: the front of the upper floor. */
export function drawPosts(kit: MeshKit, { f, l }: Side, h: House, look: Look, year: number, detail: Detail, land?: (x: number, z: number) => number) {
  const row = onPosts(h, year);
  if (!row) return;
  const keep = kit.material, y = h.floor, top = y + STOREY, under = y + HEAD, back = f.out.clone().negate(), posts = postsOf(l, row.ends);
  const box = (a: number, b: number, lo: number, hi: number, d0: number, d1: number) => { f.block(a, b, lo, hi, d0, d1); kit.quad(f.at(a, lo, d0), f.at(b, lo, d0), f.at(b, hi, d0), f.at(a, hi, d0), back); };
  const earth = (u: number) => { const p = f.at(u, 0, 0.1); return Math.min(y, land?.(p.x, p.z) ?? h.foot) - 0.25; };
  kit.material = 'slabWorn';
  box(-l / 2, l / 2, Math.min(earth(-l / 2), earth(0), earth(l / 2)), y + 0.01, -row.deep, 0.04);
  for (const [k, end] of row.ends.entries()) if (end === 'wall') {
    const u = (k ? 1 : -1) * l / 2; kit.material = look.low ?? look.wall; box(k ? u - 0.24 : u, k ? u : u + 0.24, y - 0.3, top, -row.deep - 0.02, -0.01);
  }
  kit.material = 'timber';
  box(-l / 2, l / 2, under, top, -0.3, -0.02);
  if (detail < 2) for (let k = 1, n = Math.round(l / 0.62); k < n; k++) { const u = -l / 2 + l * k / n; f.block(u - 0.055, u + 0.055, top - 0.15, top, -row.deep, -0.3, false); }
  for (const u of posts) {
    const p = f.at(u, 0, -0.16 - 0.02);
    if (row.of === 'stone') {
      kit.material = 'stoneOld';
      if (detail > 1) { turned(kit, p.x, p.z, [[0.16, y], [0.16, under]], 4); continue; }
      box(u - 0.21, u + 0.21, y, y + 0.24, -0.39, 0.03);
      turned(kit, p.x, p.z, [[0.16, y + 0.24], [0.145, under - 0.22]], 8, Math.PI / 8);
      box(u - 0.2, u + 0.2, under - 0.22, under, -0.37, 0.01);
    } else {
      kit.material = 'stoneOld'; box(u - 0.17, u + 0.17, y, y + 0.26, -0.34, 0);
      kit.material = 'timber'; box(u - 0.1, u + 0.1, y + 0.26, under, -0.27, -0.07);
      if (detail < 2) for (const sign of [-1, 1]) if (Math.abs(u + sign * 0.6) < l / 2 - 0.24) kit.beam(f.at(u, under - 0.62, -0.17), f.at(u + sign * 0.56, under - 0.02, -0.17), 0.1, 0.1, f.out);
    }
  }
  if (row.seats && detail < 2) for (const [a, b] of seatsOf(posts, l)) {
    kit.material = 'stoneOld'; box(a + 0.03, b, y, y + 0.36, -0.35, -0.01);
    kit.material = 'slabWorn'; box(a, b, y + 0.36, y + 0.45, -0.38, 0.02);
  }
  kit.material = keep;
}

/** What one walks about under such a house: the rooms behind, the posts with their seats and end walls, the floor of the way, and how high one may be. */
export function postSolids(h: House, year: number) {
  const row = onPosts(h, year), ring = houseRing(h);
  if (!row || ring.length !== 4) return undefined;
  const [a, b, c, d] = ring, l = Math.hypot(b[0] - a[0], b[1] - a[1]), e: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], side = Math.sign(e[0] * (d[1] - a[1]) - e[1] * (d[0] - a[0]));
  const at = (u: number, v: number): P => { const s = u + l / 2; return [a[0] + e[0] * s - e[1] * side * v, a[1] + e[1] * s + e[0] * side * v]; };
  const cell = (u0: number, u1: number, v0: number, v1: number): P[] => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
  /** along the side walls, `deep` in from the front */
  const inner = (from: P, to: P): P => { const along = Math.abs((to[0] - from[0]) * -e[1] * side + (to[1] - from[1]) * e[0] * side), t = row.deep / along; return [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t]; };
  const p = inner(a, d), q = inner(b, c), posts = postsOf(l, row.ends);
  return {
    rooms: [p, q, c, d] as P[], way: [a, b, q, p] as P[], ring,
    posts: posts.map((u) => cell(u - POST, u + POST, 0.02, 0.34)),
    walls: row.ends.flatMap((end, k) => end === 'wall' ? [k ? cell(l / 2 - 0.24, l / 2, 0, row.deep) : cell(-l / 2, -l / 2 + 0.24, 0, row.deep)] : []),
    seats: row.seats ? seatsOf(posts, l).map(([u, v]) => cell(u, v, 0, 0.38)) : [],
    low: h.floor + HEAD,
  };
}
