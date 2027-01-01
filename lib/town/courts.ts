import { ShapeUtils, Vector2 } from 'three';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import type { Detail, MeshKit } from './build.ts';
import type { House, P } from './city.ts';
import type { Look } from './houses.ts';
import { coverOf, drawRoofCaps, joined, roofSeams, seen } from './roofCaps.ts';

type Courts = NonNullable<House['courts']>;
const UP = v3(0, 1, 0);

/** The inner walls have the same storeys as the street. The openings and
 * overall heights can be measured. Windows and slopes are estimates. */
export function coverCourts(kit: MeshKit, ring: P[], courts: Courts, look: Look, foot: number, levels: number[], top: number, detail: Detail) {
  courtLining(kit,courts,look,foot,levels,top,detail);
  coverSurface(kit, ring, courts.rings, top, courts.roof === 'tile', look.roof.rise, look.roofCaps && detail === 0);
}

export function courtLining(kit: MeshKit, courts: Courts, look: Look, foot: number, levels: number[], top: number | number[], detail: Detail) {
  for (const hole of courts.rings) hole.forEach(([x, z], i) => {
    const height=typeof top==='number' ? top : top[i];
    const [u, v] = hole[(i + 1) % hole.length], l = Math.hypot(u - x, v - z);
    const f = facade(kit, (u + x) / 2, (v + z) / 2, (z - v) / l, (u - x) / l);
    kit.material = look.wall;
    f.panel(-l / 2, l / 2, foot - 1, height, 0);
    if (detail === 2 || l < 2.8) return;
    const n = Math.max(1, Math.round(l / 3.6));
    for (const y of levels) for (let k = 0; k < n; k++) {
      if (Array.isArray(top) && y+2.24>height) continue;
      const a = l * ((k + 0.5) / n - 0.5);
      kit.material = look.band;
      f.panel(a - 0.58, a + 0.58, y + 0.87, y + 2.24, 0.03);
      kit.material = 'glass';
      f.panel(a - 0.48, a + 0.48, y + 0.97, y + 2.14, 0.05);
    }
  });

  if (courts.deck != null) {
    kit.material = 'stone';
    const height = courts.deck;
    for (const hole of courts.rings) {
      const vertices = hole.map(([x, z]) => v3(x, height, z));
      for (const [a, b, c] of ShapeUtils.triangulateShape(flat(hole), [])) kit.tri(vertices[a], vertices[b], vertices[c], UP);
    }
  }
}

const flat = (r: P[]) => r.map(p => new Vector2(...p));

/** Clip to the actual walls. A shared edge between volumes has no overhang. */
export function coverSurface(kit: MeshKit, ring: P[], holes: P[][], top: number, tiled: boolean, height?: number, caps = false) {
  const points = [...ring, ...holes.flat()];
  const faces = ShapeUtils.triangulateShape(flat(ring), holes.map(flat));
  let pieces: Piece[] = faces.map(face => ({ outline: face.map(i => points[i]), rise: () => tiled ? 6 : 0 }));
  if (tiled) for (const r of [ring, ...holes]) {
    r.forEach((p, i) => { pieces = pitchFrom(pieces, p, r[(i + 1) % r.length]); });
  }
  kit.material = tiled ? 'tile' : 'gravel';
  let peak = 0;
  if (height) for (const { outline, rise } of pieces) {
    for (const p of outline) peak = Math.max(peak, rise(...p));
  }
  const pitch = height && peak ? Math.min(0.42, height / peak) : 0.42;
  const slopes = pieces.map(({ outline, rise }) => outline.map(([x, z]) => v3(x, top + pitch * rise(x, z), z)));
  for (const slope of slopes) kit.fan(slope, UP);
  // every wall has a level eave here, so there is no sloping edge to close
  if (caps && tiled) { const over = slopes.map(coverOf); drawRoofCaps(kit, joined(roofSeams(slopes, () => false).flatMap((s) => seen(s, over)))); };
}

type Plane = (x: number, z: number) => number;
type Piece = { outline: P[]; rise: Plane };

// Clip a convex patch along the line where two planes meet.
function below(r: P[], a: Plane, b: Plane): P[] {
  const out: P[] = [];
  for (let i = 0; i < r.length; i++) {
    const p = r[i], q = r[(i + 1) % r.length], u = a(...p) - b(...p), v = a(...q) - b(...q);
    if (u <= 0) out.push(p);
    if (u * v < 0) {
      const t = u / (u - v);
      out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
    }
  }
  return out.length >= 3 ? out : [];
}

// Distance to one finite eave, with a square end at each corner. Keep
// the lower of this roof and the previous one. Clipping creates straight
// ridges independent of how the polygon with holes was triangulated.
function pitchFrom(pieces: Piece[], [x, z]: P, [u, v]: P) {
  const length = Math.hypot(u - x, v - z);
  if (!length) return pieces;
  const dx = (u - x) / length, dz = (v - z) / length;
  const across: Plane = (a, b) => dx * (b - z) - dz * (a - x);
  const planes: Plane[] = [across, (a, b) => -across(a, b),
    (a, b) => dx * (x - a) + dz * (z - b), (a, b) => dx * (a - u) + dz * (b - v)];
  const result: Piece[] = [];
  for (const piece of pieces) {
    const { outline, rise } = piece;
    if (planes.some(f => outline.every(p => f(...p) >= rise(...p) - 1e-8))) {
      result.push(piece);
      continue;
    }
    const outside: Piece[] = [];
    let inner = outline;
    for (const f of planes) {
      const part = below(inner, rise, f);
      if (part.length) outside.push({ outline: part, rise });
      inner = below(inner, f, rise);
      if (!inner.length) break;
    }
    if (!inner.length) { result.push(piece); continue; }
    result.push(...outside);
    for (const f of planes) {
      let part = inner;
      for (const g of planes) if (f !== g) part = below(part, g, f);
      if (part.length) result.push({ outline: part, rise: f });
    }
  }
  return result;
}
