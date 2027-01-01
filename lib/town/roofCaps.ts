import type { MeshKit, V3 } from '../../src/world3d/landmarks/meshKit.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import type { P } from './city.ts';

/** A stretch where a roof needs a row of tiles over it. `a` and `b` point from its line down (or in) over the slopes beside it. */
export type Seam = { kind: 'ridge' | 'verge'; from: V3; to: V3; up: V3; a: V3; b: V3 };

/** Half the width of a row and its rise over the slopes, m: as wide as one tile of the slopes, 3.4 m / 11 (lib/looks/surfaces.ts). */
const HALF = 0.155, RISE = 0.09;
/** How far a row on an edge stands out of the wall under it, m. */
const OUT = 0.03;
/** Lines apart by less are one seam; a shorter stretch gets no tiles; slopes nearer in direction than this are one. */
const TOUCH = 0.03, SHORT = 0.3, SAME = 0.985;

type Edge = { from: V3; to: V3; along: V3; length: number; normal: V3; inward: V3; middle: V3 };

function edgesOf(face: readonly V3[]): Edge[] {
  const normal = v3(0, 0, 0), middle = v3(0, 0, 0);
  for (const [i, p] of face.entries()) {
    const q = face[(i + 1) % face.length];
    normal.add(p.clone().sub(face[0]).cross(q.clone().sub(face[0])));
    middle.addScaledVector(p, 1 / face.length);
  }
  if (normal.lengthSq() < 1e-8) return [];
  normal.normalize();
  if (normal.y < 0) normal.negate();
  return face.flatMap((from, i) => {
    const to = face[(i + 1) % face.length], along = to.clone().sub(from), length = along.length();
    if (length < SHORT) return [];
    along.divideScalar(length);
    const inward = normal.clone().cross(along);
    // an outline can turn in on itself, so go by the way round and not by its middle
    if (turn(face) < 0) inward.negate();
    return [{ from, to, along, length, normal, inward, middle }];
  });
}

/** Above 0 where the outline goes round so that its inside is at `normal × along`. */
function turn(face: readonly V3[]) {
  let area = 0;
  for (const [i, p] of face.entries()) { const q = face[(i + 1) % face.length]; area += p.z * q.x - p.x * q.z; }
  return area;
}

/** The stretch of `e` that `f` lies along, m from the start of `e`. */
function shared(e: Edge, f: Edge): readonly [number, number] | undefined {
  // in plain numbers, for a roof round a court has a million pairs
  const o = e.from, d = e.along;
  let s = 0, t = 0;
  for (const p of [f.from, f.to]) {
    const x = p.x - o.x, y = p.y - o.y, z = p.z - o.z, along = x * d.x + y * d.y + z * d.z;
    if (Math.hypot(x - along * d.x, y - along * d.y, z - along * d.z) > TOUCH) return;
    s = t; t = along;
  }
  const start = Math.max(0, Math.min(s, t)), end = Math.min(e.length, Math.max(s, t));
  return end - start > 0.01 ? [start, end] : undefined;
}

/** Where the edges of a face lie, for a quick look at which faces can touch. */
function boxOf(edges: readonly Edge[]) {
  const box = [Infinity, Infinity, -Infinity, -Infinity];
  for (const { from, to } of edges) for (const p of [from, to]) {
    box[0] = Math.min(box[0], p.x); box[1] = Math.min(box[1], p.z); box[2] = Math.max(box[2], p.x); box[3] = Math.max(box[3], p.z);
  }
  return box;
}
const meet = (a: readonly number[], b: readonly number[]) => a[0] <= b[2] + TOUCH && b[0] <= a[2] + TOUCH && a[1] <= b[3] + TOUCH && b[1] <= a[3] + TOUCH;

/** One seam for the stretches that follow each other on one line between the same slopes: a roof round a court is cut into many small faces. */
export function joined(seams: readonly Seam[]): Seam[] {
  const left = [...seams], out: Seam[] = [];
  const same = (s: Seam, t: Seam) => s.kind === t.kind && s.up.dot(t.up) > 0.999 && Math.abs(s.to.clone().sub(s.from).normalize().dot(t.to.clone().sub(t.from).normalize())) > 0.9995;
  while (left.length) {
    let seam = left.pop()!;
    for (let i = 0; i < left.length; i++) {
      const t = left[i];
      if (!same(seam, t)) continue;
      const ends = [seam.from, seam.to], others = [t.from, t.to];
      const k = ends.findIndex((p) => others.some((q) => p.distanceTo(q) < TOUCH));
      if (k < 0) continue;
      const far = others[0].distanceTo(ends[k]) < TOUCH ? others[1] : others[0];
      seam = k ? { ...seam, to: far } : { ...seam, from: far };
      left.splice(i, 1); i = -1;
    }
    out.push(seam);
  }
  return out;
}

/** Ridges and hips, where two slopes fall away from each other, and the sloping edges for which `free` holds.
 * Valleys and level edges get nothing: the water runs off there. */
export function roofSeams(faces: readonly (readonly V3[])[], free: (from: V3, to: V3) => boolean): Seam[] {
  const all = faces.map(edgesOf), seams: Seam[] = [], boxes = all.map(boxOf);
  for (const [i, edges] of all.entries()) {
   const beside: number[] = [];
   for (let j = 0; j < all.length; j++) if (j !== i && meet(boxes[i], boxes[j])) beside.push(j);
   for (const e of edges) {
    const taken: (readonly [number, number])[] = [];
    for (const j of beside) for (const f of all[j]) {
      const stretch = shared(e, f);
      if (!stretch) continue;
      taken.push(stretch);
      if (j < i || stretch[1] - stretch[0] < SHORT || e.normal.dot(f.normal) > SAME) continue;
      // both slopes have to go down from the seam as seen from the other
      if (f.inward.dot(e.normal) > -1e-3) continue;
      const at = (s: number) => e.from.clone().addScaledVector(e.along, s);
      seams.push({ kind: 'ridge', from: at(stretch[0]), to: at(stretch[1]), up: e.normal.clone().add(f.normal).normalize(), a: e.inward, b: f.inward });
    }
    if (Math.abs(e.along.y) < 0.12) continue;
    let start = 0;
    for (const [from, to] of [...taken.sort((p, q) => p[0] - q[0]), [e.length, e.length] as const]) {
      if (from - start >= SHORT) {
        const p = e.from.clone().addScaledVector(e.along, start), q = e.from.clone().addScaledVector(e.along, from);
        if (free(p, q)) seams.push({ kind: 'verge', from: p, to: q, up: e.normal, a: e.inward, b: e.inward.clone().negate() });
      }
      start = Math.max(start, to);
    }
   }
  }
  return seams;
}

/** Whether a stretch runs along one of the open sides of an outline. */
export const alongSides = (ring: readonly P[], open: readonly boolean[]) => (from: V3, to: V3) => ring.some(([x, z], i) => {
  if (!open[i]) return false;
  const [u, w] = ring[(i + 1) % ring.length], l = Math.hypot(u - x, w - z) || 1e-6;
  return [from, to].every((p) => Math.abs((p.x - x) * (w - z) - (p.z - z) * (u - x)) / l < 0.05);
});

/** The rows on edges without the stretches where the wall goes up past the tiles, a stack in the plane of a gable: each from a place on the plan to another. */
export const withoutGaps = (seams: readonly Seam[], gaps: readonly (readonly [P, P])[]): Seam[] => gaps.reduce<Seam[]>((all, gap) => all.flatMap((s) => {
  const along = s.to.clone().sub(s.from), l = Math.hypot(along.x, along.z); if (s.kind !== 'verge' || l < SHORT) return [s];
  const [u, v] = gap.map(([x, z]) => ((x - s.from.x) * along.x + (z - s.from.z) * along.z) / l / l).sort((p, q) => p - q), off = gap.some(([x, z]) => Math.abs((x - s.from.x) * along.z - (z - s.from.z) * along.x) / l > 0.1);
  if (off || v <= 0 || u >= 1) return [s];
  const at = (t: number) => s.from.clone().addScaledVector(along, t);
  return [...(u * l > SHORT ? [{ ...s, to: at(u) }] : []), ...((1 - v) * l > SHORT ? [{ ...s, from: at(v) }] : [])];
}), [...seams]);

/** The direction of a row on the plan, in sixths of a half turn: the length of its normals tells the material which way to count the tiles.
 * A paint for each direction took twenty more of the 256 there can be. The squares of the lengths are 1, 0.9 and so on to 0.5 (lib/looks/masonry.ts reads them). */
export const WAYS = 6;
export const lengthOf = (way: number) => Math.sqrt(1 - 0.1 * way);
const wayOf = (d: V3) => ((Math.round(Math.atan2(d.z, d.x) / Math.PI * WAYS) % WAYS) + WAYS) % WAYS;
/** The rows are of the tile of the slopes. */
const rowOf = (tile: string) => tile === 'tileSheen' ? 'capTileOld' : 'cap' + (/^tile(Old|Pale|Limed)$/.test(tile) ? 'T' + tile.slice(1) : 'Tile');

/** Slopes as triangles, with the box round them: least x and z, most x and z. */
export type Cover = { faces: readonly (readonly V3[])[]; box: readonly number[] };
export const coverOf = (face: readonly V3[]): Cover => ({ faces: face.slice(2).map((p, i) => [face[0], face[i + 1], p]), box: [Math.min(...face.map((p) => p.x)), Math.min(...face.map((p) => p.z)), Math.max(...face.map((p) => p.x)), Math.max(...face.map((p) => p.z))] });

/** Whether a slope passes over or under a place at a height from `low` to `high` of `y`. */
export function passes(slopes: readonly Cover[], { x, y, z }: V3, low: number, high: number) {
  return slopes.some((s) => x > s.box[0] - 0.01 && x < s.box[2] + 0.01 && z > s.box[1] - 0.01 && z < s.box[3] + 0.01 && s.faces.some(([a, b, c]) => {
    const d = (b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x), u = ((x - a.x) * (c.z - a.z) - (z - a.z) * (c.x - a.x)) / d, v = ((b.x - a.x) * (z - a.z) - (b.z - a.z) * (x - a.x)) / d;
    const up = a.y + u * (b.y - a.y) + v * (c.y - a.y) - y;
    return u > -1e-3 && v > -1e-3 && u + v < 1.001 && up > low && up < high;
  }));
}

/** The lengths of a seam that can be seen: where two parts of a building run into each other, a hip of one can lie under a slope of the other. */
export function seen(seam: Seam, slopes: readonly Cover[]): Seam[] {
  const { from, to, a, b } = seam, n = Math.max(1, Math.round(from.distanceTo(to) / 0.5)), at = (i: number) => from.clone().lerp(to, i / n), out: Seam[] = [];
  const hidden = (i: number) => (seam.kind === 'verge' ? [a, a.clone().negate(), null] : [a, b, null]).some((way) => {
    // (over the seam itself: a ridge that comes in from the side at the same height leaves the row whole)
    const p = at(i + 0.5), { y } = p; if (way) p.addScaledVector(way, 0.25 / Math.max(0.01, way.length())).y = y;
    return passes(slopes, p, 0.02, 0.5);
  });
  for (let i = 0, start = -1; i <= n; i++) {
    const shut = i === n || hidden(i);
    if (!shut && start < 0) start = i;
    if (shut && start >= 0) { if (i - start > 1 || n === 1) out.push(start === 0 && i === n ? seam : { ...seam, from: at(start), to: at(i) }); start = -1; }
  }
  return out;
}

/** One half round over each seam, with one column of the tiles of the slopes drawn on it: a tile each would take ten times the triangles.
 * The sine of a normal to the side is the place across the row (0.9 at its edges), which the material reads. The upper end of a row on a sloping edge is under the ridge. */
export function drawRoofCaps(kit: MeshKit, seams: readonly Seam[], tile = 'tile') {
  for (const { kind, from, to, up, a, b } of seams) {
    const along = to.clone().sub(from), dir = along.clone().normalize();
    kit.material = rowOf(tile);
    const long = lengthOf(wayOf(along));
    const top = up.clone().addScaledVector(dir, -up.dot(dir)).normalize(), side = dir.clone().cross(top);
    if (side.dot(b) < 0) side.negate();
    // place across the row, then how far out over which slope and how high. On an edge the row hangs over the wall and comes down before the ends of the tiles.
    const shape: (readonly [number, V3, number, number])[] = kind === 'ridge'
      ? [[-1, a, HALF, -0.01], [-0.64, a, HALF * 0.64, RISE * 0.82], [0, a, 0, RISE], [0.64, b, HALF * 0.64, RISE * 0.82], [1, b, HALF, -0.01]]
      : [[-1, a, 2 * HALF - OUT, -0.01], [-0.64, a, 0.22, 0.055], [0, a, HALF - OUT, 0.085], [0.8, b, 0, 0.065], [1, b, OUT, -0.095]];
    const across = (p: V3) => shape.map(([, way, out, rise]) => p.clone().addScaledVector(way, out).addScaledVector(up, rise));
    const start = across(from), end = across(to), heart = from.clone().addScaledVector(up, -HALF);
    for (let i = 0; i + 1 < start.length; i++) {
      const p = start[i], step = start[i + 1].clone().sub(p), s = shape[i][0], t = shape[i + 1][0];
      step.addScaledVector(dir, -step.dot(dir));
      kit.bend = (q) => {
        const share = Math.min(1, Math.max(0, q.clone().sub(p).dot(step) / step.lengthSq())), sine = 0.9 * (s + (t - s) * share);
        return top.clone().multiplyScalar(Math.sqrt(1 - sine * sine)).addScaledVector(side, sine).multiplyScalar(long);
      };
      kit.quad(p, start[i + 1], end[i + 1], end[i], p.clone().add(start[i + 1]).multiplyScalar(0.5).sub(heart));
    }
    kit.bend = null;
    if (kind === 'ridge' || from.y < to.y) kit.fan(start, along.clone().negate());
    if (kind === 'ridge' || from.y >= to.y) kit.fan(end, along);
  }
}
