import { v3, type MeshKit, type V3 } from '../../src/world3d/landmarks/meshKit.ts';
import type { House, P, RoofPart } from './city.ts';
import type { Look } from './houses.ts';

// Rua das Parreiras 56, 58 and 60 (houses 1065, 1264 and 1319), built about 2006: white blocks on a stone ground storey. Every front
// carries one shallow bow of balconies between dark slabs and fins, of glass in the middle and of level bars at the ends; the yard has
// straight ones, every other of them in a dark frame. After Street View of June and September 2026 and the CMC orthophoto of 2024.

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
type Kind = 'glass' | 'bars' | 'wall';
/** Lengths from the first corner of the edge, m. `depth`: at the start, the pull of the middle, at the end. */
type Bow = { edge: number; from: number; to: number; depth: readonly [number, number, number]; ends: readonly [Kind, Kind]; fins?: readonly number[];
  /** Rails between the fins, one more than those. */
  rails: readonly Kind[];
  /** A dark sheet in front of all storeys, along the bow. */
  sheet?: readonly [number, number];
  /** One uncovered balcony at this height instead of a stack, absolute. */
  own?: number };
/** Windows as [middle, half width, sill, head]; the entrance has its sill at 0. */
type Row = readonly (readonly [number, number, number, number])[];
type Block = { eaves: number; bows: readonly Bow[]; walls: Record<number, { ground: Row; upper: Row }>;
  /** Garage doors and stone boxes at the foot of a wall: [start, end] along the edge, heights absolute. */
  yard?: { edge: number; foot: number; doors: readonly (readonly [number, number])[]; lintel: number; boxes: readonly (readonly [number, number])[]; deep: number; top: number } };

const wide = (e: number, half: number) => [e, half, 1.05, 2.2] as const, tall = (e: number, half: number) => [e, half, 0.3, 2.35] as const;
const french = (e: number, half: number) => [e, half, 0.05, 2.3] as const, entry = (e: number) => [e, 0.75, 0, 2.3] as const;
const straight = (edge: number, from: number, to: number, framed = false): Bow =>
  ({ edge, from, to, depth: [1.4, 1.4, 1.4], ends: framed ? ['wall', 'wall'] : ['glass', 'glass'], rails: [framed ? 'bars' : 'glass'] });
const pair = (from: number, to: number) => [french(from + (to - from) * 0.27, 0.8), french(from + (to - from) * 0.73, 0.8)] as const;

const blocks: Record<number, Block> = {
  1390262461: { eaves: 35.7, // 1065, No. 56
    bows: [
      { edge: 0, from: 3.5, to: 14.2, depth: [0.45, 1.3, 1.5], ends: ['bars', 'wall'], fins: [7.6], rails: ['bars', 'glass'] },
      { edge: 1, from: 0.15, to: 5.35, depth: [0.9, 2.1, 0.9], ends: ['wall', 'wall'], rails: ['glass'] },
      { edge: 2, from: 0.2, to: 9.6, depth: [1.5, 1.3, 0.45], ends: ['wall', 'bars'], fins: [5.9], rails: ['glass', 'bars'] },
      straight(5, 0.4, 5),
    ],
    walls: {
      0: { ground: [wide(1.6, 0.8), wide(5.2, 0.95), tall(9, 0.95), tall(12.4, 0.85)], upper: [wide(1.6, 0.8), french(5.6, 0.85), french(9.4, 0.9), french(12.3, 0.8)] },
      1: { ground: [entry(2.75)], upper: [french(2.75, 1.4)] },
      2: { ground: [tall(1.1, 0.35), tall(3, 0.9), tall(5.9, 0.9), wide(8.6, 0.5), wide(11.2, 0.75)], upper: [french(2, 0.75), french(4.4, 0.75), french(7.6, 0.6), wide(11.2, 0.75)] },
      3: { ground: [], upper: [wide(10, 0.75), wide(13, 0.75)] },
      5: { ground: [...pair(0.4, 5)], upper: [...pair(0.4, 5)] },
    } },
  1928830450: { eaves: 32.86, // 1264, No. 58
    bows: [
      { edge: 0, from: 0.9, to: 17.5, depth: [0.6, 2.6, 0.6], ends: ['bars', 'bars'], fins: [4.9, 9.7, 13.9], rails: ['bars', 'glass', 'glass', 'bars'] },
      straight(2, 0.6, 5.4), straight(2, 6.2, 11.2, true), straight(2, 12, 17.2),
    ],
    walls: {
      0: { ground: [tall(2.3, 1), wide(6, 1), entry(9.5), wide(12.8, 0.85), tall(16, 0.95)],
        upper: [french(2.8, 1), wide(6.1, 0.55), french(7.9, 0.5), wide(10.9, 0.5), french(12.2, 0.4), french(13.3, 0.35), french(15.6, 0.85)] },
      2: { ground: [...pair(0.6, 5.4), ...pair(6.2, 11.2), ...pair(12, 17.2)], upper: [...pair(0.6, 5.4), ...pair(6.2, 11.2), ...pair(12, 17.2)] },
    } },
  179131619: { eaves: 33.38, // 1319, No. 60
    bows: [
      { edge: 0, from: 4, to: 13.6, depth: [1.15, 2.1, 0.45], ends: ['bars', 'bars'], rails: ['bars'], sheet: [4, 6.7] },
      { edge: 1, from: 1, to: 17.9, depth: [0.6, 2.6, 0.6], ends: ['bars', 'bars'], fins: [5.3, 9.6, 14], rails: ['bars', 'glass', 'glass', 'bars'] },
      straight(3, 0.5, 5), straight(3, 5.6, 10.2, true), straight(3, 11, 16.3),
    ],
    walls: {
      0: { ground: [wide(5.6, 0.5), wide(9.6, 0.95)], upper: [wide(5, 0.35), french(9.4, 0.95)] },
      1: { ground: [tall(2.6, 1), wide(5.9, 0.95), entry(8.8), wide(12.3, 0.9), tall(16.2, 0.9)],
        upper: [french(2.8, 0.95), wide(4.75, 0.3), french(6.6, 0.5), french(10.9, 0.45), french(12.6, 0.45), french(16, 0.85)] },
      3: { ground: [...pair(0.5, 5), ...pair(5.6, 10.2), ...pair(11, 16.3)], upper: [...pair(0.5, 5), ...pair(5.6, 10.2), ...pair(11, 16.3)] },
    } },
  736473140: { eaves: 37.4, // Rua Helena Carrington 28, by the same hand: Street View of June 2026 on both sides
    bows: [
      { edge: 0, from: 3.4, to: 19.8, depth: [0.8, 2.8, 0.8], ends: ['bars', 'bars'], fins: [7, 11.6, 16.2], rails: ['bars', 'glass', 'glass', 'bars'] },
      straight(2, 0.2, 5.5), { ...straight(2, 6.4, 16.2, true), fins: [11.3], rails: ['bars', 'bars'] }, straight(2, 17.1, 22.4),
      { ...straight(2, 0.2, 22.4), own: 22.1 },
    ],
    walls: {
      0: { ground: [[1.65, 0.7, 1.5, 2.45], [6.5, 1.9, 1.5, 2.45], entry(11.5), [16.6, 1.9, 1.5, 2.45], [21.35, 0.7, 1.5, 2.45]],
        upper: [wide(1.65, 0.75), french(5.3, 0.75), french(8.1, 0.45), french(15.05, 0.45), french(17.85, 0.75), wide(21.35, 0.75)] },
      2: { ground: [1.9, 4.6, 9.6, 12.95, 18.1, 20.85].map((e) => [e, 0.8, 0.75, 3] as const),
        upper: [french(1.9, 0.85), french(4.5, 0.75), french(9.2, 0.75), french(13.4, 0.75), french(18.05, 0.8), french(20.9, 0.85)] },
    },
    yard: { edge: 2, foot: 19.6, doors: [[4.9, 8.2], [14.4, 17.9]], lintel: 21.75, boxes: [[0.3, 4.5], [8.6, 14], [18.3, 22.3]], deep: 1.3, top: 21.6 } },
};

const known = (h: House) => { const b = blocks[h.seed]; return b && h.front?.profile?.eaves === b.eaves ? b : undefined; };

export function parreirasLook(h: House, look: Look): Look {
  const block = known(h);
  if (!block) return look;
  return { ...look, low: 'base', base: undefined, frame: 'iron', holes: (s, i, l) => {
    const wall = s.edge == null ? undefined : block.walls[s.edge], row = wall && (i ? wall.upper : wall.ground);
    return (row ?? []).map(([e, half, y0, y1]) => ({ u: e - l / 2, half, y0, y1, pane: y0 === 0 ? 'shop' as const : 'plain' as const, colour: 'iron' }));
  } };
}

/** Rua Helena Carrington 28: a flat roof at 37.4 m by the laser survey of 2024, flues and the roof light after CMC 2024. */
function carrington(h: House): House {
  if (h.outline?.[0][0] !== -518.8 || h.front?.profile) return h;
  const flue = (x: number, z: number, a: number, b: number, y: number) => {
    const turn = (e: number, d: number): P => [x + 0.358 * e + 0.934 * d, z + 0.934 * e - 0.358 * d];
    return { chimney: true, ring: [turn(-a, -b), turn(a, -b), turn(a, b), turn(-a, b)], plane: [0, 0, y] as [number, number, number] };
  };
  const { lidar: _, ...house } = h;
  return { ...house, front: { ...h.front, from: 2026, wall: 'white', storeyWeights: [3.53, 3.05, 3.05, 3.05, 3.32], profile: { eaves: 37.4, ridge: 37.4, fullDepth: true, measured: { outline: h.outline,
    roof: { slopes: [[0, 0, 37.4]], groups: [[0]], finish: 'gravel',
      panels: [{ kind: 'skylight', corner: [-510.3, 949.1], across: [3, -1.05], up: [1.75, 4.7], count: 5 }],
      caps: [flue(-512.2, 950.7, 0.8, 0.9, 38.3), flue(-510.8, 953.7, 1, 1, 38.3), ...([[-514.6, 941.8], [-510.3, 946.7], [-505.9, 950.1], [-505.2, 955], [-507, 958.4]] as const).map(([x, z]) => flue(x, z, 0.45, 0.55, 38.7))] } } } } };
}

/** 8058: a flat roof behind the row, with a lower strip at the west corner (laser of 2024, CMC 2024, DGT 2025). */
export function parreirasPlot(h: House): House {
  if (h.seed === 736473140) return carrington(h);
  const measured = h.front?.profile?.measured;
  if (h.seed !== 1514028818 || !measured || h.outline?.[0][0] !== -577.7) return h;
  const [a, b, c, d] = h.outline, on = (p: P, q: P, t: number): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const front = on(a, b, 0.78), rear = on(d, c, 0.78), inner = on(front, rear, 0.5), west = on(b, c, 0.5);
  const part = (ring: P[], edges: number[], y: number): RoofPart => ({ ring, edges, eaves: y, ridge: y, planes: [[0, 0, y]], groups: [[0]], finish: 'gravel' });
  const { measured: _, ...rest } = h.front!.profile!;
  return { ...h, adjoining: [measured.adjoining ?? []].flat(), front: { ...h.front!, profile: { ...rest, eaves: 26.5, ridge: 26.5,
    parts: [part([a, front, rear, d], [0, -1, 2, 3], 26.5), part([inner, west, c, rear], [-1, 1, 2, -1], 26.3), part([front, b, west, inner], [0, 1, -1, -1], 24.2)] } } };
}

const THICK = 0.3, FIN = 0.24, RAIL = 0.95;
export function parreirasBows(kit: MeshKit, h: House, detail: 0 | 1 | 2) {
  const block = known(h);
  if (!block) return;
  const weights = h.front?.storeyWeights ?? Array<number>(h.floors).fill(1), sum = weights.reduce((a, b) => a + b, 0), rise = (block.eaves - h.floor) / sum;
  const stack = weights.reduce<number[]>((at, w) => [...at, at.at(-1)! + w * rise], [h.floor]).slice(1);
  const turn = Math.sign(h.outline!.reduce((a, r, i, ring) => { const n = ring[(i + 1) % ring.length]; return a + r[0] * n[1] - n[0] * r[1]; }, 0));
  for (const { edge, from, to, depth, ends, fins = [], rails, sheet, own } of block.bows) {
    const levels = own == null ? stack : [own];
    const p = h.outline![edge], q = h.outline![(edge + 1) % h.outline!.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const along: P = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], normal: P = [along[1] * turn, -along[0] * turn];
    const at = (e: number, d: number, y: number) => v3(p[0] + along[0] * e + normal[0] * d, y, p[1] + along[1] * e + normal[1] * d);
    const deep = (e: number) => { const t = (e - from) / (to - from); return depth[0] * (1 - t) ** 2 + 2 * depth[1] * t * (1 - t) + depth[2] * t * t; };
    const flat = depth[0] === depth[1] && depth[1] === depth[2], steps = flat ? 1 : detail === 0 ? 16 : detail === 1 ? 8 : 4;
    const face = v3(normal[0], 0, normal[1]), left = v3(-along[0], 0, -along[1]), right = v3(along[0], 0, along[1]);
    const between = (a: number, b: number) => { const n = Math.max(1, Math.ceil(steps * (b - a) / (to - from))); return Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n); };
    /** A body over a stretch of the bow, from the wall or from a line inside its edge. */
    const body = (a: number, b: number, y0: number, y1: number, inner?: number) => {
      const line = between(a, b), back = (e: number) => inner == null ? 0 : deep(e) - inner;
      for (let i = 1; i < line.length; i++) {
        const [e, g] = [line[i - 1], line[i]];
        kit.quad(at(e, deep(e), y0), at(g, deep(g), y0), at(g, deep(g), y1), at(e, deep(e), y1), face);
        kit.quad(at(e, back(e), y1), at(g, back(g), y1), at(g, deep(g), y1), at(e, deep(e), y1), UP);
        kit.quad(at(e, back(e), y0), at(g, back(g), y0), at(g, deep(g), y0), at(e, deep(e), y0), DOWN);
        if (inner != null) kit.quad(at(e, back(e), y0), at(g, back(g), y0), at(g, back(g), y1), at(e, back(e), y1), face.clone().negate());
      }
      for (const [e, dir] of [[a, left], [b, right]] as const) kit.quad(at(e, back(e), y0), at(e, deep(e), y0), at(e, deep(e), y1), at(e, back(e), y1), dir);
    };
    const both = (a: V3, b: V3, y: number, high: number, dir: V3) => {
      const c = b.clone().setY(y + high), d = a.clone().setY(y + high);
      kit.quad(a.clone().setY(y), b.clone().setY(y), c, d, dir); kit.quad(a.clone().setY(y), b.clone().setY(y), c, d, dir.clone().negate());
    };
    const guard = (line: V3[], y: number, kind: Kind, dir: V3) => {
      for (let i = 1; i < line.length; i++) {
        const a = line[i - 1], b = line[i];
        if (kind === 'glass') { kit.material = 'glassClear'; both(a, b, y + 0.04, RAIL - 0.08, dir); kit.material = 'lead'; both(a, b, y + RAIL - 0.04, 0.05, dir); continue; }
        kit.material = 'lead';
        if (detail === 2) { both(a, b, y + RAIL - 0.08, 0.08, dir); continue; }
        for (let k = 1; k <= 6; k++) both(a, b, y + RAIL * k / 6 - 0.04, k === 6 ? 0.05 : 0.028, dir);
      }
      if (kind === 'bars' && detail === 0) {
        kit.material = 'lead';
        for (const [i, a] of line.entries()) { const b = line[i ? i - 1 : 1], s = b.clone().sub(a).setY(0).setLength(0.045); both(a, a.clone().add(s), y, RAIL, dir); }
      }
    };
    kit.material = 'plasterDark';
    for (const y of levels) body(from, to, y - THICK, y);
    const low = levels[0] - THICK, high = levels.at(-1)!;
    // Fins and end walls run through from the first slab to the cover, storey by storey between the slabs.
    const upright = [...fins.map((e) => e - FIN / 2), ...(ends[0] === 'wall' ? [from] : []), ...(ends[1] === 'wall' ? [to - FIN] : [])];
    for (const e of upright) for (let i = 1; i < levels.length; i++) body(e, e + FIN, levels[i - 1], levels[i] - THICK);
    if (sheet) {
      const line = between(...sheet), gap = (e: number) => deep(e) + 0.01, outer = (e: number) => deep(e) + 0.16;
      for (let i = 1; i < line.length; i++) for (const [d, dir] of [[outer, face], [gap, face.clone().negate()]] as const)
        kit.quad(at(line[i - 1], d(line[i - 1]), low - 0.1), at(line[i], d(line[i]), low - 0.1), at(line[i], d(line[i]), high + 0.25), at(line[i - 1], d(line[i - 1]), high + 0.25), dir);
      for (let i = 1; i < line.length; i++) for (const [y, dir] of [[high + 0.25, UP], [low - 0.1, DOWN]] as const)
        kit.quad(at(line[i - 1], gap(line[i - 1]), y), at(line[i], gap(line[i]), y), at(line[i], outer(line[i]), y), at(line[i - 1], outer(line[i - 1]), y), dir);
      for (const [e, dir] of [[sheet[0], left], [sheet[1], right]] as const) kit.quad(at(e, gap(e), low - 0.1), at(e, outer(e), low - 0.1), at(e, outer(e), high + 0.25), at(e, gap(e), high + 0.25), dir);
    }
    const stops = [from, ...fins, to];
    for (const y of own == null ? levels.slice(0, -1) : levels) {
      for (const [i, kind] of rails.entries()) {
        const a = stops[i] + (i || ends[0] === 'wall' ? FIN / 2 : 0.05), b = stops[i + 1] - (i < rails.length - 1 || ends[1] === 'wall' ? FIN / 2 : 0.05);
        guard(between(a, b).map((e) => at(e, deep(e) - 0.06, y)), y, kind, face);
      }
      for (const [kind, e, dir] of [[ends[0], from + 0.05, left], [ends[1], to - 0.05, right]] as const) if (kind !== 'wall') guard([at(e, 0.02, y), at(e, deep(e) - 0.06, y)], y, kind, dir);
    }
  }
  if (block.yard) yard(kit, h, block.yard, turn);
}

/** Garage doors flat in the foot of the wall and the stone boxes between them. */
function yard(kit: MeshKit, h: House, { edge, foot, doors, lintel, boxes, deep, top }: NonNullable<Block['yard']>, turn: number) {
  const p = h.outline![edge], q = h.outline![(edge + 1) % h.outline!.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), x = (q[0] - p[0]) / l, z = (q[1] - p[1]) / l;
  const at = (e: number, d: number, y: number) => v3(p[0] + x * e + z * turn * d, y, p[1] + z * e - x * turn * d), face = v3(z * turn, 0, -x * turn), along = v3(x, 0, z);
  const sheet = (a: number, b: number, y0: number, y1: number, d: number) => kit.quad(at(a, d, y0), at(b, d, y0), at(b, d, y1), at(a, d, y1), face);
  for (const [a, b] of doors) {
    kit.material = 'plasterDark'; sheet(a - 0.06, b + 0.06, foot, lintel + 0.06, 0.05);
    kit.material = 'white'; for (let i = 0; i < 4; i++) sheet(a, b, i ? lintel - (4 - i) * 0.45 + 0.02 : foot, lintel - (3 - i) * 0.45, 0.06);
  }
  kit.material = 'base';
  for (const [a, b] of boxes) {
    sheet(a, b, foot, top, deep);
    kit.quad(at(a, 0, top), at(b, 0, top), at(b, deep, top), at(a, deep, top), UP);
    for (const [e, dir] of [[a, along.clone().negate()], [b, along]] as const) kit.quad(at(e, 0, foot), at(e, deep, foot), at(e, deep, top), at(e, 0, top), dir);
  }
}
