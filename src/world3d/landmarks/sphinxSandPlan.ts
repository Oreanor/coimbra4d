import type { LandmarkSolid } from './registry.ts';
import { gizaGround, ringOf, type Box } from './gizaPastPlan.ts';

// The sand at the Sphinx, as plain data in the Sphinx's own frame: +z where it looks (east), +x north, metres over the
// ground at its middle. One rule makes the sand of every year: a few levels say how high it lies, and it falls away
// from there to the ground by itself. The looks of single years and the show of all of them (rendering/SphinxShow) use it.
//
// Known (M. Lehner, Archaeology of an Image, 1991, unless another is named): buried to the neck before the New Kingdom;
// about 1400 BC Thutmose IV's brick walls with bastions round the pit, kept the sand out; his stela, 3.60 m of red granite,
// at the chest between the paws, with an open chapel; a king's statue of some 6.8 m over it and a plaited beard; the
// temple before the paws lay under 4 to 5 m of sand, a floor of mud on top, steps 2 m wide down from it; all was painted,
// the face red. Roman: steps more than 12 m wide, narrowing in 30 steps to a platform 19 m from the paws, a podium of four
// steps on it, a pavement below, a granite altar 1.17 m high; the walls mended in AD 166. Sand to the neck again in 1798;
// Caviglia's trench of 1817, Mariette's of 1853-58, Maspero's of 1885-86, each filled up again; in 1925 it reached from the
// top of the rump down to the right front shoulder; cleared for good in 1925-36, the sand taken off by a narrow railway.
// Disputed: the nose. Al-Maqrizi tells of 1378; Lehner puts it between the 3rd and the 10th centuries; it was gone by 1737.
// Guessed: the sand in the years between, how far it spread, the walls' height, when the beard and the statue fell.

/** The Sphinx in the frame of old Giza (gizaPastPlan), and its turn. */
export const SPHINX_AT = { x: 394, z: 78.9, turn: 88 * Math.PI / 180 } as const;
const C = Math.cos(SPHINX_AT.turn), S = Math.sin(SPHINX_AT.turn), LEVEL = gizaGround(SPHINX_AT.x, SPHINX_AT.z);
export const toGiza = (x: number, z: number): [number, number] => [SPHINX_AT.x + x * C + z * S, SPHINX_AT.z - x * S + z * C];
export const fromGiza = (x: number, z: number): [number, number] => { const e = x - SPHINX_AT.x, s = z - SPHINX_AT.z; return [e * C - s * S, e * S + s * C]; };
/** The ground over the ground at the Sphinx. */
export const sphinxGround = (x: number, z: number) => gizaGround(...toGiza(x, z)) - LEVEL;

/** How the sand lies. A level far under the ground: none of it there; a cut far over it: not dug. */
export type Sand = {
  /** round the body, on the temples before it */
  body: number; east: number;
  /** a bank beyond the Roman platform */
  far: number;
  /** the pit inside the walls, the platform cut into it, a trench dug before the chest: their floors */
  pit: number; slab: number; cut: number;
};
export const NONE = -18, WHOLE = 24;
/** Inside the walls; on the platform; the trench. */
export const PIT: Box = [-15, -45, 15, 56], SLAB: Box = [-5.4, 56, 5.4, 73], TRENCH: Box = [-6, 23, 6, 41];
const BODY: Box = [-17, -40, 17, 44], EAST: Box = [-76, 46, 32, 86], FAR: Box = [-22, 78, 22, 88];
/** The field the sand is worked out on. */
export const FIELD = { x0: -140, z0: -110, x1: 110, z1: 160 } as const;

const away = (x: number, z: number, [x0, z0, x1, z1]: Box) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
/** A heap: level over its box, then ever steeper down to the slope sand lies at. */
const heap = (d: number, level: number) => level - d * d / (d + 26) * 0.31;
const smax = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; };
/** Long low waves the wind leaves, across the north-westerly. */
const waves = (x: number, z: number) => Math.sin(x * 0.115 + z * 0.075 + Math.sin(z * 0.05) * 1.3) * 0.32 + Math.sin(x * 0.27 - z * 0.19 + Math.sin(x * 0.07) * 2) * 0.13;

/** What the sand's height at a place hangs on; worked out once for a place, it serves every year. */
export type Place = { body: number; east: number; far: number; wave: number; cut: number; slab: number; pit: number };
export const placeAt = (x: number, z: number): Place => ({
  body: away(x, z, BODY), east: away(x, z, EAST), far: away(x, z, FAR), wave: waves(x, z), cut: away(x, z, TRENCH) * 0.62, pit: away(x, z, PIT) * 14,
  // (the platform's far end slopes up as a car can drive, its sides are steep)
  slab: (Math.max(0, SLAB[1] - z) + Math.max(0, Math.abs(x) - SLAB[2])) * 1.1 + Math.max(0, z - SLAB[3]) * 0.34,
});
/** The sand's surface there (over the ground at the Sphinx); under the ground where there is none. */
export function sandOver(s: Sand, p: Place) {
  let y = smax(heap(p.body, s.body), heap(p.east, s.east), 3);
  if (s.far > NONE) y = smax(y, heap(p.far, s.far), 2);
  y += p.wave;
  if (s.cut < WHOLE) y = Math.min(y, s.cut + p.cut);
  if (s.slab < WHOLE) y = Math.min(y, s.slab + p.slab);
  if (s.pit < WHOLE) y = Math.min(y, s.pit + p.pit);
  return y;
}
export const sandAt = (s: Sand, x: number, z: number) => sandOver(s, placeAt(x, z));

/** The sand of the years one can visit. */
export const SANDS = {
  '-1400': { body: 6.4, east: 4.8, far: NONE, pit: NONE, slab: 4.8, cut: WHOLE },
  '200': { body: 7.8, east: 6.2, far: 8.2, pit: NONE, slab: 6, cut: WHOLE },
  '1400': { body: 12, east: 8.4, far: NONE, pit: WHOLE, slab: WHOLE, cut: WHOLE },
  '1900': { body: 10, east: 8.2, far: NONE, pit: WHOLE, slab: WHOLE, cut: 3.4 },
} as const satisfies Record<string, Sand>;
export type SandYear = keyof typeof SANDS;

// ---- the walls round the pit -------------------------------------------------------------------------------------------
/** How thick; how far over the sand behind it; a bastion every so many metres. */
export const WALL = { thick: 2.6, over: 0.9, bay: 14 } as const;
/** Its top follows the sand behind it. */
export const wallTop = (s: Sand, x: number, z: number) => Math.max(sandAt({ ...s, pit: WHOLE, slab: WHOLE }, x, z), sphinxGround(x, z) + 1.6) + WALL.over;
export type WallPiece = { a: [number, number]; b: [number, number]; top: [number, number] };
/** Round the pit in pieces, along the wall's middle; `door`: left open that far to either side on the eastern side. */
export function wallPieces(s: Sand, door: number): WallPiece[] {
  const [x0, z0, x1, z1] = PIT, t = WALL.thick / 2, l = x0 - t, r = x1 + t, n = z0 - t, e = z1 + t, out: WallPiece[] = [];
  const run = (a: [number, number], b: [number, number]) => {
    const k = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 7)), at = (i: number): [number, number] => [a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k];
    for (let i = 0; i < k; i++) out.push({ a: at(i), b: at(i + 1), top: [wallTop(s, ...at(i)), wallTop(s, ...at(i + 1))] });
  };
  run([l, n - t], [l, e + t]); run([r, n - t], [r, e + t]); run([l + t, n], [r - t, n]);
  run([l + t, e], [-door, e]); run([door, e], [r - t, e]);
  return out;
}

// ---- steps down into it ------------------------------------------------------------------------------------------------
/** Half the width at the foot and at the top, where they are, from what height to what, how many. (Longer and wider than
 *  they were, Thutmose's above all: 2 m wide, too narrow for a car.) */
export type Steps = { foot: number; head: number; z0: number; z1: number; low: number; top: number; n: number };
const FLOOR = -2.3;
export const STEPS: Record<'-1400' | '200', Steps[]> = {
  '-1400': [{ foot: 1.8, head: 1.8, z0: 42.4, z1: 57.6, low: FLOOR, top: 4.9, n: 24 }],
  '200': [{ foot: 6.6, head: 4.7, z0: 39, z1: 57, low: FLOOR, top: 6.1, n: 30 }, { foot: 5.2, head: 5.2, z0: 73, z1: 79, low: 6.1, top: 8.2, n: 11 }],
};
/** The box and top of step i, from the foot. */
export function stepAt(t: Steps, i: number) {
  const u = i / t.n;
  return { half: t.foot + (t.head - t.foot) * u, z: t.z0 + (t.z1 - t.z0) * u, top: t.low + (t.top - t.low) * (i + 1) / t.n };
}
/** The podium at the head of the Roman steps, the second one beyond the platform. */
export const PODIUM = { z: 60.4, half: 1.5, h: 1.05 } as const;
/** The pavement: before the Roman steps, between the paws. */
export const PAVED: readonly Box[] = [[-9, 36.6, 9, 42], [-3.3, 24.4, 3.3, 36.6]];
/** The stela; the king over it; the altar; the chapel's low walls between the paws. */
export const STELA = { z: 24.3, half: 1.09, h: 3.6, deep: 0.35 } as const;
export const KING = { z: 22.9, foot: 3.3, h: 6.8 } as const;
export const ALTAR = { z: 35.4, half: 0.43, h: 1.17 } as const;

// ---- what stops a car --------------------------------------------------------------------------------------------------
const solid = (box: Box, top: number, base = -10): LandmarkSolid => ({ rings: [ringOf(box)], base: 0.7, top: top - (base - 0.7), lift: base - 0.7 });
/** Solids for a surface: rows of boxes, each as high as the surface is at its lowest there; the drawn faces give the rest (landmarks/skin). */
export function heapSolids(at: (x: number, z: number) => number, ground: (x: number, z: number) => number, f: { x0: number; z0: number; x1: number; z1: number }, cuts: { x: readonly number[]; z: readonly number[] }, cell = 4, each = 0.8): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], e = 0.02;
  // lines every `cell` metres, and one along each edge where the surface drops
  const lines = (a: number, b: number, more: readonly number[]) => [...Array.from({ length: Math.ceil((b - a) / cell) + 1 }, (_, i) => Math.min(b, a + i * cell)).filter((v) => more.every((m) => Math.abs(m - v) > 0.8)), ...more].sort((p, q) => p - q);
  const xs = lines(f.x0, f.x1, cuts.x), zs = lines(f.z0, f.z1, cuts.z);
  for (let j = 0; j + 1 < zs.length; j++) {
    const z = zs[j], z1 = zs[j + 1];
    let from = 0, low = 0, high = 0, open = false;
    const close = (x: number) => { if (open) out.push(solid([from, z, x, z1], low, low - 12)); open = false; };
    for (let i = 0; i + 1 < xs.length; i++) {
      const x = xs[i], x1 = xs[i + 1], spots = [[x + e, z + e], [x1 - e, z + e], [x + e, z1 - e], [x1 - e, z1 - e], [(x + x1) / 2, (z + z1) / 2]], ys = spots.map(([a, b]) => at(a, b));
      if (ys.every((y, k) => y < ground(spots[k][0], spots[k][1]) + 0.05)) { close(x); continue; }
      const a = Math.min(...ys), b = Math.max(...ys);
      if (open && Math.max(high, b) - Math.min(low, a) > each) close(x);
      if (!open) { from = x; low = a; high = b; open = true; } else { low = Math.min(low, a); high = Math.max(high, b); }
    }
    close(f.x1);
  }
  return out;
}
/** (the sand stands up straight behind the pit's walls: this far from the pit's edge it is at its full height) */
const EDGE = 1.65, CUTS = { x: [PIT[0] - EDGE, SLAB[0], SLAB[2], PIT[2] + EDGE], z: [PIT[1] - EDGE, PIT[3] + EDGE, SLAB[3]] };
export const sandSolids = (s: Sand) => heapSolids((x, z) => sandAt(s, x, z), sphinxGround, FIELD, CUTS);
export function wallSolids(s: Sand, door: number): LandmarkSolid[] {
  const t = WALL.thick / 2;
  return wallPieces(s, door).map(({ a, b, top }) => {
    const along = a[0] === b[0], box: Box = along ? [a[0] - t, a[1], a[0] + t, b[1]] : [a[0], a[1] - t, b[0], a[1] + t];
    return solid(box, Math.min(...top));
  });
}
export const stepSolids = (t: Steps): LandmarkSolid[] => Array.from({ length: t.n }, (_, i) => { const p = stepAt(t, i), q = stepAt(t, i + 1); return solid([-p.half, p.z, p.half, i === t.n - 1 ? t.z1 : q.z], p.top); });
export { solid as standing };

/** The stela, the chapel's walls, the altar; the podiums with their pillars. */
export const CHAPEL: readonly Box[] = [[-2.1, 23.9, -1.6, 30.6], [1.6, 23.9, 2.1, 30.6]];
export const BEARD = { from: [13.9, 16.3], to: [10.9, 19.5] } as const;
export const DOOR = { '-1400': 1.95, '200': 5 } as const;
export function furnitureSolids(year: '-1400' | '200'): LandmarkSolid[] {
  const s = SANDS[year], g = (z: number) => sphinxGround(0, z), box = (b: Box, h: number): LandmarkSolid => ({ rings: [ringOf(b)], base: -8, top: h, lift: g((b[1] + b[3]) / 2) });
  const out = [...wallSolids(s, DOOR[year]), ...STEPS[year].flatMap(stepSolids), box([-STELA.half, STELA.z - STELA.deep, STELA.half, STELA.z + STELA.deep], STELA.h), ...CHAPEL.map((b) => box(b, 2.2))];
  if (year === '200') out.push(solid([-5.4, 56.8, 5.4, 73.6], SANDS['200'].slab + 0.1), box([-ALTAR.half, ALTAR.z - ALTAR.half, ALTAR.half, ALTAR.z + ALTAR.half], ALTAR.h),
    solid([-PODIUM.half, PODIUM.z - PODIUM.half, PODIUM.half, PODIUM.z + PODIUM.half], SANDS['200'].slab + 0.1 + PODIUM.h));
  return out;
}
