import type { MeshKit, V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Builder, Detail } from '../build.ts';
import { pathOf } from '../walls.ts';
import { UP, v3 } from './medievalKit.ts';
import { MAIAS_TRACK, tramRails } from './tram.ts';
import { tramWires } from './tramWires.ts';

// The bridge of Água de Maias: the road to Porto over the brook of Coselhas and its wet meadow, from about 1300 to the 1940s (ticket 1124).
//   TOLD: from the foot of the slope of the gallows to the Painted Arch, with two bends before the arch, a dam between the two sides of the valley (Seco 1880, p. 675);
//   almost all of it bridge, a parapet on either side, several arches for the water (Botelho 1732). Later made longer in a straight line from the first bend to the
//   station, wider and higher (Seco, the same page).
//   MEASURED: the brook (laser survey of 2024, map of the brooks), the straight part as the Rua da Figueira da Foz goes on, the first bend and the lane to the Painted Arch
//   (plans of 1934 and 1960).
//   GUESSED: how many arches, their spans and places; the breadth and the height; the cutwaters; the year of the widening, put at the opening of the station.
//   The stone: rubble with a dressed ring round the arch, as in the old bridge dug up by the same road 500 m farther north in 2024. That one is another bridge, the Ponte do Padrão.
// The plain has risen by some 5 m from 1395 to 1873 with the river's mud: the roadway goes by the ground at its two ends, and the arches are ever lower.
// Everything: sites/coimbra-timeline/dossiers/ponte-de-agua-de-maias.md

/** `turn` 180: x runs east and z south, as on the map. */
export const MAIAS = { at: [-1077, -1132], turn: 180, floor: 17.3 } as const;
/** From this year the road is wide, high and straight: a guess, the first train. */
export const WIDENED = 1864;

type P = readonly [x: number, z: number];
/** Line 2 of the tram went over it to the old station. */
export const TRAM = 1911;
/** From the town outwards. */
export const OLD_LINE: readonly P[] = [[-1016, -1023], [-1056, -1095], [-1090, -1156], [-1092.5, -1166], [-1089.5, -1178], [-1081, -1190], [-1070, -1201], [-1060, -1210], [-1052, -1217]];
export const ROAD_LINE: readonly P[] = [[-1016, -1023], [-1056, -1095], [-1096, -1167], [-1101.5, -1182]];
/** Where the middle of each arch is, m from the town's end, and its span. The widest stands in the brook. */
const OLD_ARCHES: readonly P[] = [[30, 3], [46, 3.2], [62, 3.2], [78, 3.2], [94, 3.4], [117.2, 4.4], [124.9, 6.2], [132.6, 4.4], [149, 3.4], [176, 3.2], [196, 3]];
const ROAD_ARCHES: readonly P[] = [[78, 3.2], [124.9, 6.2], [149, 3.4]];

interface Shape { line: readonly P[]; arches: readonly P[]; half: number; rise: number; hump: number; wall: string; way: string }
const OLD: Shape = { line: OLD_LINE, arches: OLD_ARCHES, half: 2.7, rise: 1.5, hump: 0.5, wall: 'rubbleGrey', way: 'cobbles' };
const ROAD: Shape = { line: ROAD_LINE, arches: ROAD_ARCHES, half: 4.4, rise: 0.6, hump: 0, wall: 'rubbleGrey', way: 'gravel' };
export const shapeIn = (year: number) => year < WIDENED ? OLD : ROAD;

/** Over the top of an arch to the roadway; the dressed ring; the parapet's height and thickness, m. */
const CROWN = 0.85, RING = 0.42, GUARD = 0.85, THICK = 0.4;
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** A line with places along it: `s` from its start, `d` to the right of who goes along it. */
export function course(line: readonly P[]) {
  const at = [0]; for (let i = 1; i < line.length; i++) at.push(at[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const unit = (a: P, b: P) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] as const; };
  const leg = (i: number) => unit(line[i], line[i + 1]), last = line.length - 1;
  // across the corner at a point, as long as both sides need to keep their width
  const across = (i: number) => { const p = leg(Math.max(0, i - 1)), q = leg(Math.min(last - 1, i)), x = -(p[1] + q[1]), z = p[0] + q[0], k = 2 / (x * x + z * z); return [x * k, z * k] as const; };
  const spot = (s: number, d = 0): P => {
    let i = 0; while (i < last - 1 && s > at[i + 1]) i++;
    const t = (s - at[i]) / (at[i + 1] - at[i]), a = line[i], b = line[i + 1], p = across(i), q = across(i + 1);
    return [a[0] + (b[0] - a[0]) * t + (p[0] + (q[0] - p[0]) * t) * d, a[1] + (b[1] - a[1]) * t + (p[1] + (q[1] - p[1]) * t) * d];
  };
  return { length: at[last], at, spot };
}

/** The roadway's height over the model's floor: level with the ground at both ends, higher between them, highest over the brook. */
export function deckOf(shape: Shape, ground: (x: number, z: number) => number) {
  const { length, spot } = course(shape.line), here = (s: number) => { const [x, z] = spot(s); return ground(x - MAIAS.at[0], z - MAIAS.at[1]); }, a = here(0) + 0.1, b = here(length) + 0.1;
  return (s: number) => a + (b - a) * s / length + shape.rise * smooth(0, 42, s) * smooth(0, 42, length - s) + shape.hump * (1 - smooth(4, 22, Math.abs(s - 124.9)));
}

const maiasBridge: Builder = (kit: MeshKit, _it, ground, detail: Detail, year) => {
  const shape = shapeIn(year), { half, wall, way } = shape, road = course(shape.line), L = road.length, deck = deckOf(shape, ground);
  const put = (s: number, d: number, y: number): V3 => { const [x, z] = road.spot(s, d); return v3(x - MAIAS.at[0], y, z - MAIAS.at[1]); };
  const out = (s: number, d: number): V3 => { const p = road.spot(s, 0), q = road.spot(s, d); return v3(q[0] - p[0], 0, q[1] - p[1]); };
  const on = (s: number): V3 => { const p = road.spot(Math.max(0, s - 0.1)), q = road.spot(Math.min(L, s + 0.1)); return v3(q[0] - p[0], 0, q[1] - p[1]); };
  const back = (s: number) => on(s).multiplyScalar(-1);
  const foot = (s: number, d: number) => { const p = put(s, d, 0); return Math.min(ground(p.x, p.z), deck(s)) - 0.5; };
  const arches = detail === 2 ? shape.arches.filter(([, w]) => w > 4) : shape.arches, parts = [12, 6, 4][detail];
  /** the line of the wall, cut at the bends and every few metres, without the arches */
  const pieces = (from: number, to: number, pace: number) => {
    const cuts = [from, ...road.at.filter((s) => s > from + 0.05 && s < to - 0.05), to], all: number[] = [];
    cuts.slice(1).forEach((b, i) => { const a = cuts[i], n = Math.max(1, Math.ceil((b - a) / pace)); for (let k = 0; k < n; k++) all.push(a + (b - a) * k / n); });
    return [...all, to];
  };
  const pace = [5, 8, 14][detail], sides = [-1, 1] as const;

  kit.material = wall;
  let from = 0;
  for (const [mid, span] of [...arches, [L, 0] as const]) {
    const a = mid - span / 2, b = mid + span / 2, run = pieces(from, a, pace);
    kit.material = wall;
    for (const e of sides) run.slice(1).forEach((t, i) => { const s = run[i], d = e * half; kit.quad(put(s, d, foot(s, d)), put(t, d, foot(t, d)), put(t, d, deck(t)), put(s, d, deck(s)), out((s + t) / 2, e)); });
    if (!span) break;
    const r = span / 2, spring = deck(mid) - CROWN - r, bend = (i: number, more = 0) => { const c = Math.PI * i / parts; return [mid - (r + more) * Math.cos(c), spring + (r + more) * Math.sin(c)] as const; };
    for (let i = 0; i < parts; i++) {
      const [s, y] = bend(i), [t, z] = bend(i + 1), m = (s + t) / 2, turn = Math.PI * (i + 0.5) / parts, down = on(m).normalize().multiplyScalar(Math.cos(turn)).add(v3(0, -Math.sin(turn), 0));
      kit.material = wall;
      for (const e of sides) { const d = e * half; kit.quad(put(s, d, y), put(t, d, z), put(t, d, deck(t)), put(s, d, deck(s)), out(m, e)); }
      kit.quad(put(s, -half, y), put(t, -half, z), put(t, half, z), put(s, half, y), down);
      if (detail) continue;
      // the dressed stones round the arch, a little before the wall
      kit.material = 'stoneOld';
      const [s2, y2] = bend(i, RING), [t2, z2] = bend(i + 1, RING);
      for (const e of sides) { const d = e * (half + 0.05); kit.quad(put(s, d, y), put(t, d, z), put(t2, d, z2), put(s2, d, y2), out(m, e)); kit.quad(put(s2, d, y2), put(t2, d, z2), put(t2, e * half, z2), put(s2, e * half, y2), UP); }
    }
    // the piers under the springing, and the jambs of the ring on them
    for (const [s, face, side] of [[a, on(a), -1], [b, back(b), 1]] as const) {
      kit.material = wall;
      if (foot(s, 0) < spring) kit.quad(put(s, -half, foot(s, -half)), put(s, half, foot(s, half)), put(s, half, spring), put(s, -half, spring), face);
      if (!detail && foot(s, half) < spring) { kit.material = 'stoneOld'; for (const e of sides) { const d = e * (half + 0.05), t = s + side * RING; kit.quad(put(s, d, foot(s, d)), put(t, d, foot(t, d)), put(t, d, spring), put(s, d, spring), out(s, e)); } }
    }
    from = b;
  }

  // the cutwaters of the two piers in the brook, towards the stream: on the right of who comes from the town
  if (detail < 2) for (const n of shape === OLD ? [5, 6] : []) {
    const [m, w] = OLD_ARCHES[n], [k, q] = OLD_ARCHES[n + 1], a = m + w / 2, b = k - q / 2, c = (a + b) / 2, top = deck(c) - CROWN - 1.1, low = foot(c, half);
    kit.material = 'stoneOld';
    const A = (y: number) => put(a, half, y), B = (y: number) => put(b, half, y), C = (y: number) => put(c, half + 1.5, y), side = out(c, 1);
    kit.quad(A(low), C(low), C(top), A(top), side.clone().add(back(c).normalize())); kit.quad(C(low), B(low), B(top), C(top), side.clone().add(on(c).normalize()));
    kit.tri(A(top), C(top), put(a, half, top + 0.7), v3(0, 1, 0)); kit.tri(C(top), B(top), put(b, half, top + 0.7), v3(0, 1, 0)); kit.tri(C(top), put(a, half, top + 0.7), put(b, half, top + 0.7), v3(0, 1, 0));
  }

  // the roadway, and a wall on either side of it
  const all = pieces(0, L, pace), inner = half - THICK;
  all.slice(1).forEach((t, i) => {
    const s = all[i], m = (s + t) / 2;
    kit.material = way; kit.quad(put(s, -half, deck(s)), put(t, -half, deck(t)), put(t, half, deck(t)), put(s, half, deck(s)), UP);
    if (detail === 2) return;
    for (const e of sides) {
      const o = e * half, n = e * inner, hs = deck(s) + GUARD, ht = deck(t) + GUARD;
      kit.material = wall;
      kit.quad(put(s, o, deck(s)), put(t, o, deck(t)), put(t, o, ht), put(s, o, hs), out(m, e));
      kit.quad(put(s, n, deck(s)), put(t, n, deck(t)), put(t, n, ht), put(s, n, hs), out(m, -e));
      kit.material = 'stoneOld';
      const lip = detail ? 0 : 0.05;
      kit.quad(put(s, o + e * lip, hs + lip), put(t, o + e * lip, ht + lip), put(t, n - e * lip, ht + lip), put(s, n - e * lip, hs + lip), UP);
      if (lip) for (const [d, f] of [[o + e * lip, e], [n - e * lip, -e]]) kit.quad(put(s, d, hs - 0.1), put(t, d, ht - 0.1), put(t, d, ht + lip), put(s, d, hs + lip), out(m, f));
    }
  });
  if (shape === ROAD && year >= TRAM && detail < 2) {
    const path = pathOf(shape.line.map(([x, z]): [number, number] => [x - MAIAS.at[0], z - MAIAS.at[1]])), surface = (x: number, z: number) => deck(path.nearest([x, z]).s), section = { line: MAIAS_TRACK.map(([x, z]): [number, number] => [x - MAIAS.at[0], z - MAIAS.at[1]]) };
    tramRails(kit, section, () => -99, surface, detail);
    tramWires(kit, section, surface, { path, kerb: inner - 0.8, half }, detail);
  }
  if (detail < 2) for (const [s, face] of [[0, back(0)], [L, on(L)]] as const) for (const e of sides) {
    kit.material = wall; kit.quad(put(s, e * half, foot(s, e * half)), put(s, e * inner, foot(s, e * inner)), put(s, e * inner, deck(s) + GUARD), put(s, e * half, deck(s) + GUARD), face);
  }
};

export const MAIAS_KINDS: Record<string, Builder> = { maiasBridge };
