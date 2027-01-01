import { ShapeUtils, Vector2 } from 'three';
import type { MeshKit, V3 } from '../../src/world3d/landmarks/meshKit.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';

/**
 * How the tiles lie on a slope. Tilers begin at a straight edge and not at the line of the steepest fall: on a crooked slope the rows
 * would be cut aslant along every side of it. So the rows turn a little, to lie along as much of the edges as they can, the top one
 * first, and they are counted from the top.
 *
 * Nothing is added to the corners for it (lib/looks/surfaces.ts reads it back):
 * - the way the tiles run is the way the normal leans, so the normal is turned by as much;
 * - a normal shorter than one says that a tile begins at the first corner of each triangle, a yet shorter one that it is halfway down a tile.
 */
const UP = v3(0, 1, 0), DEGREE = Math.PI / 180;
/** The most the rows turn from the steepest fall: water still has to run down a tile. */
const MOST = 25 * DEGREE;
/** An edge this near to the rows or the columns has them along it; from the second on it has not at all. */
const ALONG = 1 * DEGREE, ASLANT = 4 * DEGREE;
/** A shorter edge has no say, m. */
const SHORT = 0.6;
/** The lengths of a normal that say so. The corners keep a normal in steps of 1/127, and of those near this length the best in direction is taken. */
const WHOLE = [0.875, 0.93] as const, HALF = [0.79, 0.845] as const;

/** A tile as seen, across and down the slope, m (lib/looks/surfaces.ts). */
const TILE = [3.4 / 11, 3.4 / 7] as const;

const wrap = (a: number, turn: number) => a - turn * Math.round(a / turn);

type Edge = { from: V3; to: V3; length: number; height: number; row: number; column: number };
export type Frame = { way: number; fall: number; pitch: number; origin: V3 };

const near = (a: V3, b: V3) => a.distanceToSquared(b) < 1e-7;
const area = (face: readonly V3[]) => face.reduce((sum, p, i) => { const q = face[(i + 1) % face.length]; return sum + p.z * q.x - p.x * q.z; }, 0) / 2;
/** How far `c` lies to the inner side of a → b on the plan, m. */
const inside = (a: V3, b: V3, c: V3) => ((b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z)) / (Math.hypot(b.x - a.x, b.z - a.z) || 1);
/** The upward normal of a flat face, by all of its corners: the first three can be in one line. */
export function upOf(face: readonly V3[]) {
  const n = v3(0, 0, 0);
  for (let i = 1; i + 1 < face.length; i++) n.add(face[i].clone().sub(face[0]).cross(face[i + 1].clone().sub(face[0])));
  return n.y < 0 ? n.negate() : n;
}
/** Every corner is asked about every side: over a side of a few centimetres a face can turn in with no corner that shows it. */
const convex = (face: readonly V3[]) => face.every((p, i) => face.every((q) => inside(p, face[(i + 1) % face.length], q) > -1e-3));

/** The pieces of one slope, the same way round, whole ones cut where they turn in and cut ones joined where they do not. */
export function partsOf(pieces: readonly (readonly V3[])[]): V3[][] {
  const parts = pieces.filter((face) => face.length > 2 && Math.abs(area(face)) > 1e-5).flatMap((face): V3[][] => {
    const round = area(face) < 0 ? [...face].reverse() : [...face];
    if (convex(round)) return [round];
    return ShapeUtils.triangulateShape(round.map((p) => new Vector2(p.x, p.z)), []).map((t) => t.map((i) => round[i])).map((t) => area(t) < 0 ? t.reverse() : t);
  });
  for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) {
    const a = parts[i], b = parts[j];
    const k = a.findIndex((p, k) => b.some((q, m) => near(p, b[(m + 1) % b.length]) && near(a[(k + 1) % a.length], q)));
    if (k < 0) continue;
    // round a from the far end of the shared edge to its near end, then round b but for the two corners they share
    const m = b.findIndex((q) => near(q, a[(k + 1) % a.length]));
    const both = [...a.slice(k + 1), ...a.slice(0, k + 1), ...[...b.slice(m), ...b.slice(0, m)].slice(2)];
    if (both.length !== a.length + b.length - 2 || !convex(both)) continue;
    parts[i] = both; parts.splice(j, 1); j = i;
  }
  return parts;
}

/** The way the tiles of one flat slope run on the plan (an angle, downhill) and the corner their rows begin at; none where it is too flat or too steep for tiles. */
export function tileFrame(parts: readonly (readonly V3[])[]): Frame | undefined {
  const n = v3(0, 0, 0);
  for (const face of parts) n.add(upOf(face));
  if (n.lengthSq() < 1e-8) return;
  n.normalize();
  const level = Math.hypot(n.x, n.z);
  if (level < 0.06 || n.y < 0.4) return;
  const pitch = level / n.y, fall = Math.atan2(n.z, n.x), edges: Edge[] = [];
  for (const face of parts) for (const [i, from] of face.entries()) {
    const to = face[(i + 1) % face.length];
    // (a cut between two parts is no edge of the slope)
    if (parts.some((other) => other !== face && other.some((p, k) => near(p, to) && near(other[(k + 1) % other.length], from)))) continue;
    const dx = to.x - from.x, dz = to.z - from.z, plan = Math.hypot(dx, dz), on = Math.atan2(dz, dx);
    // a row lies along the edge when the way down the tiles is square to it: it has to lean by as much as the edge itself climbs
    const lean = Math.acos(Math.max(-1, Math.min(1, pitch * (to.y - from.y) / Math.max(plan, 1e-6))));
    const row = [on + lean, on - lean].map((a) => wrap(a - fall, 2 * Math.PI)).sort((a, b) => Math.abs(a) - Math.abs(b))[0];
    edges.push({ from, to, length: from.distanceTo(to), height: (from.y + to.y) / 2, row, column: wrap(on - fall, Math.PI) });
  }
  const corners = parts.flat(), high = Math.max(...corners.map((p) => p.y)), low = Math.min(...corners.map((p) => p.y));
  const long = edges.filter((e) => e.length >= SHORT), whole = long.reduce((sum, e) => sum + e.length, 0);
  // the eave is no top: a slope that ends in a point has none
  const head = long.filter((e) => Math.abs(e.row) <= MOST && e.height > high - 0.35 * (high - low)).sort((a, b) => b.height - a.height)[0];
  const fits = (off: number) => { const d = Math.abs(off); return d <= ALONG ? 1 : d >= ASLANT ? 0 : 1 - (d - ALONG) / (ASLANT - ALONG); };
  const score = (turn: number) => long.reduce((sum, e) => sum + e.length * (e === head ? 1.6 * fits(turn - e.row) : Math.max(fits(turn - e.row), fits(turn - e.column))), 0)
    - 0.0025 * Math.abs(turn) / DEGREE * whole;
  let turn = 0, best = score(0);
  for (const e of long) for (const a of [e.row, e.column]) if (Math.abs(a) <= MOST && score(a) > best + 1e-6) { turn = a; best = score(a); }
  // the rows begin at the end of the top edge where the columns are straight as well, else at the highest corner
  let origin = corners.reduce((m, p) => p.y > m.y + 1e-6 ? p : m);
  if (head && fits(turn - head.row) > 0) {
    const straight = (p: V3) => Math.max(0, ...edges.filter((e) => e !== head && (near(e.from, p) || near(e.to, p))).map((e) => e.length * fits(turn - e.column)));
    origin = straight(head.to) > straight(head.from) ? head.to : head.from;
  }
  return { way: fall + turn, fall, pitch, origin };
}

/** The normal that leans the way the tiles run, of the steps the corners keep. */
function leaning({ way, pitch }: Frame, [short, long]: readonly [number, number]): V3 {
  const want = v3(Math.cos(way) * pitch, 1, Math.sin(way) * pitch).normalize(), best = v3(0, 0, 0);
  let least = Infinity;
  for (let length = short; length <= long; length += 0.002) {
    const x = Math.round(want.x * length * 127), y = Math.round(want.y * length * 127), z = Math.round(want.z * length * 127);
    const off = Math.abs(wrap(Math.atan2(z, x) - way, 2 * Math.PI)) + 0.5 * Math.abs(Math.hypot(x, z) / y - pitch);
    if (off < least) { least = off; best.set(x / 127, y / 127, z / 127); }
  }
  return best;
}

/** A point of `part` where a tile begins both ways, as counted from `origin`, or, with `half`, halfway down one; none in a part too small to have it. */
function beginning(part: readonly V3[], origin: V3, normal: V3, half: number): V3 | undefined {
  // the axes of the material, and the plane of the slope
  const n = normal.clone().normalize(), side = v3(-n.z, 0, n.x).normalize(), down = n.clone().cross(side);
  const plane = upOf(part).normalize();
  const middle = part.reduce((m, p) => m.addScaledVector(p, 1 / part.length), v3(0, 0, 0)), from = middle.clone().sub(origin);
  const i = Math.round(from.dot(side) / TILE[0]), j = Math.round(from.dot(down) / TILE[1]), det = side.dot(down.clone().cross(plane));
  let best: V3 | undefined, depth = 0.01;
  for (let a = i - 3; a <= i + 3; a++) for (let b = j - 3; b <= j + 3; b++) {
    const p = down.clone().cross(plane).multiplyScalar(a * TILE[0]).addScaledVector(plane.clone().cross(side), (b + half) * TILE[1])
      .addScaledVector(side.clone().cross(down), part[0].clone().sub(origin).dot(plane)).divideScalar(det).add(origin);
    const d = Math.min(...part.map((q, k) => inside(q, part[(k + 1) % part.length], p)));
    if (d > depth) { depth = d; best = p; }
  }
  return best;
}

/** Whether `face` lies in the plane of `slope` and touches its outline: tiles run out over a wall in the plane of their slope. */
export function carriesOn(slope: readonly V3[], face: readonly V3[]) {
  const n = upOf(slope).normalize(), way = Math.sign(area(slope)) || 1;
  return face.every((p) => Math.abs(p.clone().sub(slope[0]).dot(n)) < 0.04) &&
    face.some((p) => slope.every((q, i) => way * inside(q, slope[(i + 1) % slope.length], p) > -0.02));
}

/** One flat slope under tiles, in one piece or in several. `beyond`: what carries on with its rows past the walls, and has no say in how they run. */
export function layTiles(kit: MeshKit, pieces: readonly (readonly V3[])[], beyond: readonly (readonly V3[])[] = []) {
  // an eaves can be twisted, its corners not in one plane: cut in another way it would be another surface
  const twisted = [...pieces, ...beyond].filter((face) => { const n = upOf(face).normalize(); return face.some((p) => Math.abs(n.x * (p.x - face[0].x) + n.y * (p.y - face[0].y) + n.z * (p.z - face[0].z)) > 0.001); });
  const own = partsOf(pieces.filter((face) => !twisted.includes(face))), parts = [...own, ...beyond.filter((face) => !twisted.includes(face)).flatMap((face) => partsOf([face]))], frame = kit.trim || kit.bend || !own.length ? undefined : tileFrame(own);
  if (!frame) { for (const part of [...parts, ...twisted]) kit.fan([...part], UP); return; }
  const whole = leaning(frame, WHOLE), half = leaning(frame, HALF);
  for (const part of parts) {
    const k = part.findIndex((p) => near(p, frame.origin)), begins = k < 0 ? beginning(part, frame.origin, whole, 0) : undefined, at = begins ?? (k < 0 ? beginning(part, frame.origin, whole, 0.5) : undefined);
    kit.bend = () => at && !begins ? half : whole;
    if (at) for (const [i, p] of part.entries()) kit.tri(at, p, part[(i + 1) % part.length], UP);
    else kit.fan([...part.slice(Math.max(0, k)), ...part.slice(0, Math.max(0, k))], UP);
  }
  kit.bend = () => whole;
  for (const face of twisted) kit.fan([...face], UP);
  kit.bend = null;
}
