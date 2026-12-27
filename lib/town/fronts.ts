import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import type { Detail, MeshKit } from './build.ts';
import type { Ground, House, HouseFront, P } from './city.ts';
import { PAINTED } from './frontColours.ts';
import type { Hole, Look, Side } from './houses.ts';
import { liftOf, pavingOf } from './paving.ts';

// Fronts that are known, laid over what the rule of a house's time would have given it (houses.ts):
// 1. the main street under the wall, Rua Ferreira Borges and Rua Visconde da Luz: shops all along, with their windows, boards and awnings
//    (photographs of about 1900, 1935 and 1950, docs/coimbra-timeline/images; the street today, looked at in 2026 on panoramas of 2014-2017);
// 2. single houses of Rua Ferreira Borges, bay by bay, off the same pictures. Which house of ours is which on them goes by their order and their
//    breadth. How far back a front reaches is known only by its look: it is taken to be as old as the iron balconies, and its paint as of 1900;
// 3. houses that were looked at in the street in 2026 (docs/coimbra-timeline/data-in/seen-2026.json, `front` of a house): the face taken to be as old as the
//    iron balconies or as the house, tiles as of 1900, paint for today only;
// 4. the few houses whose colour the map gives (frontColours.ts), for today only.
// Everything goes by the place a front stands at, never by a seed: a shop does not move next door when the town is built anew.

const dice = (at: P, n: number) => { let h = Math.imul(Math.round(at[0] * 2) * 7919 ^ Math.round(at[1] * 2) ^ Math.imul(n + 1, 0x9e3779b1), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const pick = (list: readonly string[], t: number) => list[Math.min(list.length - 1, Math.floor(t * list.length))];

/** The street's line since 1858 and 1883 (data/streets.json). */
const STREET: readonly P[] = [[-290.4, -187.2], [-284.4, -37.6], [-281, -31], [-285, 0], [-285.8, 33.5], [-300.8, 155.8], [-306, 200]];
/** The nearest place on the middle of the main street. */
function onLine([x, z]: P): P {
  let best: P = STREET[0], least = Infinity;
  for (let k = 1; k < STREET.length; k++) { const [p, q] = [STREET[k - 1], STREET[k]], dx = q[0] - p[0], dz = q[1] - p[1], t = clamp(((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz), 0, 1), at: P = [p[0] + dx * t, p[1] + dz * t], d = Math.hypot(at[0] - x, at[1] - z); if (d < least) { least = d; best = at; } }
  return best;
}
/** Whether a wall looks on the main street: the middle of its foot, which way it looks, how squarely, how far off the street's middle at most. */
function looksOn([ax, az]: P, [nx, nz]: P, square: number, most: number): boolean {
  for (let k = 1; k < STREET.length; k++) {
    const [p, q] = [STREET[k - 1], STREET[k]], dx = q[0] - p[0], dz = q[1] - p[1], t = clamp(((ax - p[0]) * dx + (az - p[1]) * dz) / (dx * dx + dz * dz), 0, 1), x = p[0] + dx * t - ax, z = p[1] + dz * t - az, d = Math.hypot(x, z);
    if (d < most && d > 0.5 && (nx * x + nz * z) / d > square) return true;
  }
  return false;
}
/** Whether a house stands on the main street with its face to it. */
export const onCalcada = (h: Pick<House, 'at' | 'turn'>): boolean => looksOn(h.at, [Math.sin(h.turn * Math.PI / 180), -Math.cos(h.turn * Math.PI / 180)], 0.6, 9);

type Front = HouseFront & { at: P; to?: number; /** its paint is known from then on only */ paint?: number };
const FRONTS: readonly Front[] = [
  // the east side, from the gate of Almedina southwards
  { at: [-277.1, -23], from: 1905, bays: 5, up: 'wlww', wall: 'plaster', rise: 0.28, pane: 'casement' },
  { at: [-279, -12.4], from: 1955, bays: 1, up: 'r', wall: 'red', bare: true },
  { at: [-279.8, -6.5], from: 1955, bays: 2, up: 'w', wall: 'concrete', pane: 'plain', bare: true },
  { at: [-280.4, -2], bays: 2, up: 'w', wall: 'pink', rise: 0.16, arches: true },
  { at: [-280.4, 1.9], bays: 2, up: 'sw', wall: 'rose' },
  { at: [-281.2, 28.8], bays: 3, up: 'sw', wall: 'yellow', arches: true },
  { at: [-281.4, 37.2], from: 1955, bays: 3, up: 's', wall: 'plaster', pane: 'plain', bare: true },
  { at: [-284.2, 57], bays: 3, up: 'lw', wall: 'plaster' },
  { at: [-284.9, 62.5], bays: 2, up: 'lw', wall: 'azulejo' },
  { at: [-285.6, 69.1], bays: 4, up: 'sw', wall: 'green', arches: true, rails: 'timber' },
  { at: [-286.8, 76.8], bays: 2, up: 'llw', wall: 'concrete' },
  { at: [-287.9, 82.1], bays: 2, up: 'lw', wall: 'azulejo' },
  { at: [-289.2, 89.4], bays: 4, up: 'w', wall: 'wall' },
  { at: [-290.1, 96.7], bays: 3, up: 'wlw', wall: 'plaster', rise: 0.3, arches: true, shop: 'oxblood', panels: true }, // Pharmacia Nazareth
  { at: [-290.6, 101.3], bays: 2, up: 'wlw', wall: 'white', rise: 0.25 },
  { at: [-293.6, 125.4], bays: 3, up: 'w', wall: 'plaster', pane: 'casement' },
  { at: [-294.7, 134.5], bays: 4, up: 'ssw', wall: 'white', pane: 'casement' },
  { at: [-297.2, 154.6], bays: 3, up: 'llw', wall: 'white', pane: 'casement', shop: 'timber' },
  { at: [-297.4, 159.8], bays: 2, up: 'llw', wall: 'plaster', pane: 'casement', shop: 'timber' },
  { at: [-297.9, 164.8], bays: 2, up: 'lw', wall: 'wall', pane: 'casement' },
  // the west side
  { at: [-289.6, 20.9], bays: 2, up: 'slwl', wall: 'rose', rise: 0.14 },
  { at: [-290.3, 31.4], bays: 3, up: 'wsl', wall: 'pink', rise: 0.2 },
  { at: [-294, 38.3], bays: 4, up: 'pw', wall: 'blue' },
  { at: [-293.1, 62.7], bays: 2, up: 'sw', wall: 'white' },
  { at: [-293.8, 67], bays: 2, up: 'lw', wall: 'azulejo', pane: 'casement' },
  { at: [-294.4, 71.6], bays: 2, up: 'w', wall: 'plaster' },
  { at: [-295.6, 77.3], bays: 3, up: 'lw', wall: 'concrete', shop: 'iron' },
  { at: [-297.2, 89.6], bays: 2, up: 'wlw', wall: 'oxblood', shop: 'timber' },
  { at: [-297.6, 94.4], bays: 2, up: 'wlw', wall: 'white' },
  { at: [-298.6, 100.3], bays: 1, up: 'lw', wall: 'white', shop: 'timber' },
];
/**
 * The houses between the market square and the main street have two faces: they are entered from the square, and with the other they stand on the
 * street, a storey or so higher. These are the second ones, by the same place of the house as in data (the middle of its front on the square).
 * Seen on panoramas of 2014, each bound of a plot within half a metre of ours; that the older of them were there before 1900 is only likely.
 */
const BACKS: readonly Front[] = [
  { at: [-306.4, -14.3], from: 1955, bays: 5, up: 'r', wall: 'concrete', bare: true },
  { at: [-303.9, -4.8], bays: 4, up: 'lw', wall: 'plaster', arches: true },
  { at: [-302.9, 2.8], bays: 5, up: 'lww', wall: 'wall', rise: 0.16, pane: 'casement' },
  { at: [-302.9, 9.2], bays: 3, up: 'lw', wall: 'white', rise: 0.26 },
  { at: [-303.1, 15.1], bays: 4, up: 'wlw', wall: 'white', rise: 0.14 },
  { at: [-303.6, 25.5], bays: 3, up: 'wlww', wall: 'blue', rise: 0.2, hoods: [2, 3] },
  { at: [-274.9, 18], from: 1955, bays: 6, up: 'w', wall: 'concrete', pane: 'plain', bare: true }, // (this one is entered from the lane under the gate)
];
const isAt = (a: P, b: P, by: number) => Math.abs(a[0] - b[0]) < by && Math.abs(a[1] - b[1]) < by && Math.hypot(a[0] - b[0], a[1] - b[1]) < by;
/** From when on the front of a year is one we know: the rest of the time it is one of the rule. */
const SINCE = 1860;
const seenOf = (h: Pick<House, 'at' | 'front'>, year: number): Front | undefined => h.front && year >= (h.front.from ?? SINCE) ? { at: h.at, ...h.front, paint: h.front.whole || h.front.wall === 'azulejo' ? 1900 : 2000 } : undefined;
export const frontOf = (h: Pick<House, 'at' | 'front'>, year: number): Front | undefined => year < SINCE ? undefined : FRONTS.find((f) => isAt(f.at, h.at, 1.6) && year >= (f.from ?? SINCE) && year < (f.to ?? Infinity)) ?? seenOf(h, year);

const backOf = (h: Pick<House, 'at'>, year: number): Front | undefined => year < SINCE ? undefined : BACKS.find((f) => isAt(f.at, h.at, 1.6) && year >= (f.from ?? SINCE) && year < (f.to ?? Infinity));

const LEAVES = { old: ['door', 'doorGreen', 'timber', 'door', 'oxblood'], mid: ['oxblood', 'timber', 'doorGreen', 'door', 'iron', 'timber'], now: ['iron', 'timber', 'iron', 'white', 'oxblood', 'iron'] };
const BOARDS = { old: ['timber', 'dark', 'doorGreen'], mid: ['dark', 'oxblood', 'doorGreen', 'white', 'dark', 'timberDark'], now: ['white', 'dark', 'red', 'concrete', 'white', 'iron'] };

const ageOf = (year: number) => year < 1890 ? 'old' : year < 1960 ? 'mid' : 'now';
/** A surveyed ground floor, with empty intervals kept in the rhythm. The same
 * centres set the height of the doorway in plots.mjs and its position here. */
export function entryAt(front: HouseFront | undefined, year: number, length: number) {
  if (!front?.ground || year < (front.from ?? SINCE)) return;
  const k = front.ground.search(/[dg]/);
  if (k >= 0) return ((k + 0.5) / front.ground.length - 0.5) * (length - 0.4);
}

function groundRow(f: HouseFront, length: number, wide: number): Hole[] {
  const row = f.ground!, weights = f.groundWeights;
  const weighted = weights?.length === row.length && weights.every(w => w > 0 && Number.isFinite(w));
  const unit = (length - 0.4) / (weighted ? weights.reduce((sum,w) => sum + w, 0) : row.length);
  let left = -(length - 0.4) / 2;
  const holes: Hole[] = [];
  for (const [k, item] of [...row].entries()) {
    const step = weighted ? unit * weights[k] : unit;
    const u = weighted ? left + step / 2 : (k + 0.5 - row.length / 2) * step;
    left += step;
    if (item === '-') continue;
    if (item === 'X' || item === 'y') {
      const half = Math.min(f.entryHalf ?? 1.3, 1.3, step / 2 - wide - .05);
      const rise = f.entryHeads?.[k] === 'a' ? Math.min(.32, half * .42) : 0;
      if (half >= .23) holes.push({ u, half, pane: 'shutter', colour: f.infill ?? 'brick', blind: true, y0: item === 'y' ? .85 : .05, y1: 2.26 - rise, rise });
      continue;
    }
    if (item === 'x') {
      const half = Math.min(1.05, step / 2 - wide - .08);
      if (half >= .35) holes.push({ u, half, pane: 'shutter', colour: 'brick', y0: .94, y1: 1.28, rise: Math.min(.72,half) });
      continue;
    }
    if (item === 'v' || item === 'h') {
      const half = Math.min(0.65, step / 2 - wide - 0.08);
      if (half >= 0.2) holes.push({ u, half, pane: item === 'h' ? 'plain' : 'lattice', y0: 1.26, y1: 1.84, colour: f.shop ?? 'iron' });
      continue;
    }
    const half = Math.min(f.entryHalf ?? Infinity, step / 2 - wide - 0.05, (item === 'w' && !f.highEntry) || item === 'd' ? 0.56 : item === 'g' ? 1.65 : 2.4);
    if (half < 0.23) continue;
    const pane = item === 's' ? 'shop' : item === 'p' ? 'plain' : item === 'w' ? f.pane ?? 'sash' : 'door';
    const high = f.highEntry;
    const head = f.entryHeads?.[k];
    const rise = head === 'o' ? Math.min(1.1, half) : (head ? head === 'a' : f.arches) ? Math.min(high ? 1.15 : 0.32, half * 0.42) : 0;
    const depth = f.shopRecess?.[k];
    holes.push({ u, half, pane, rise, ...(pane === 'shop' && depth && depth > 0 ? { recess: Math.min(depth,2.4) } : {}),
      y0: item === 'p' ? 0.65 : item === 'w' ? 0.85 : 0, y1: (high ? item === 'w' ? 4.3 : 5.2 : pane === 'shop' ? 2.65 : 2.35) - rise,
      colour: f.entryColours?.[k+1] ?? f.shop ?? (pane === 'shop' ? 'iron' : 'door'), sill: item === 'w', blind: item === 'g' });
  }
  return holes;
}

/** The openings of a face on the main street: those of a front we know over its ground floor, and its shops. `at`: where the face stands. */
function facing(at0: P, year: number, known: Front | undefined, wide: number, door: number) {
  const age = ageOf(year), r = (n: number) => dice(at0, n);
  const upper = (s: Side, i: number, l: number, bays = known?.bays): Hole[] => {
    const f = known!, all = f.up || 'w', code = all[Math.min(i - 1, all.length - 1)];
    const row = s.first ? f.rows?.[i - 1] : undefined;
    if (row !== undefined || (code === 'r' && f.bare && f.from === 2026)) {
      const count = row?.length ?? bays ?? 1, step = (l - 0.4) / count;
      const holes: Hole[] = [];
      for (let k = 0; k < count; k++) {
        const opening = row?.[k];
        if (opening === '-') continue;
        if (opening === 'u') {
          // Keep the slab and the pier between two unfinished bays. No window trim.
          const half = step / 2 - 0.13;
          if (half >= 0.35) holes.push({ u: (k + 0.5 - count / 2) * step, half, pane: 'dark',
            y0: 0.04, y1: 2.85, own: true, recess: Math.min(1.25, step * 0.6) });
          continue;
        }
        if (row && (opening === 'q' || opening === 'Q')) {
          const first = k;
          while (opening === 'q' && row[k + 1] === 'q') k++;
          const half = (k + 1 - first) * step / 2 - wide - 0.1;
          if (half >= 0.5) holes.push({ u: (first + k + 1 - count) * step / 2, half, pane: 'loggia', y0: 0.04, y1: 2.85, colour: f.wall });
          continue;
        }
        const shared = opening === 'l', covered = opening === 'c', bow = opening === 'b', juliet = opening === 'j';
        const balcony = opening === 's' || juliet || bow || shared || covered, arch = opening === 'a', short = opening === 'n';
        const apron = opening === 'w' || opening === 'r' ? f.spandrels?.[opening] : undefined;
        const half = Math.min(step / 2 - wide - 0.035, arch || opening === 'r' ? 1.46 : short ? 0.54 : apron ? 0.96 : row ? f.tall ? 0.84 : 0.56 : 1.1);
        if (half < 0.21) continue;
        const rise = arch ? Math.min(half,1.3) : f.rowRise?.[i-1] ?? f.rise ?? 0;
        const infilled = opening === 'X' || opening === 'Y';
        let rail: Hole['rail'];
        if (row && shared && row[k - 1] !== 'l') {
          let last = k;
          while (row[last + 1] === 'l') last++;
          rail = [(k - count/2) * step + 0.08, (last + 1 - count/2) * step - 0.08];
        }
        holes.push({ u: (k + 0.5 - count / 2) * step, half, rise,
          y0: balcony || opening === 'Y' ? 0.05 : arch ? 0.34 : opening === 'r' ? 1.12 : 0.85,
          y1: (short ? 1.94 : f.tall && i === 1 ? 3.18 : 2.3) - rise,
          pane: balcony ? 'casement' : opening === 't' || infilled ? 'shutter' : f.pane ?? 'sash',
          ...(infilled ? { colour: f.infill ?? 'brick', blind: true } : {}),
          ...(opening === 't' ? { colour: f.frame ?? 'timber' } : {}),
          ...(covered ? { canopy: Math.min(1.7, step/2 - 0.08) } : {}),
          balcony: bow ? 'bow' : (covered || opening === 's' || juliet || rail) ? f.rails ?? 'iron' : undefined, rail,
          ...(juliet ? { flush: true } : {}),
          sill: !!row && !balcony, hood: f.hoods?.includes(i), apron });
      }
      return holes;
    }
    if (code === 'r') return l > 2 ? [{ u: 0, half: l / 2 - 0.45, y0: 0.9, y1: 2.3, pane: 'plain' }] : [];
    const n = clamp(bays ?? 1, 1, Math.max(1, Math.floor((l - 0.4) / (0.8 + 2 * wide)))), step = (l - 0.5) / n, half = clamp(step / 2 - wide - 0.1, 0.33, f.highEntry && f.tall ? 1.08 : f.bare ? 0.8 : 0.56), rise = f.rise ?? 0, mid = (n - 1) >> 1;
    return Array.from({ length: n }, (_, k): Hole => {
      const u = ((k + 0.5) / n - 0.5) * (l - 0.5), out = code === 'l' || code === 's' || (code === 'p' && (k === mid || k === mid + 1)) || (code === 'm' && k === mid) || (code === 'e' && k === 0), rail: Hole['rail'] = code === 'l' ? (k ? undefined : [-l / 2 + 0.25, l / 2 - 0.25]) : code === 'p' ? (k === mid ? [u - half - 0.35, u + step + half + 0.35] : undefined) : undefined;
      return { u, half, y0: out ? 0.05 : 0.85, y1: (f.tall && i === 1 ? 2.85 : 2.3) - rise, rise, pane: out ? 'casement' : f.pane ?? 'sash', balcony: out && (code === 's' || code === 'm' || code === 'e' || rail) ? f.rails ?? 'iron' : undefined, rail, sill: !out, hood: f.hoods?.includes(i), apron: f.panels && (i === 1 || f.piers) ? 'white' : undefined };
    });
  };
  /** The ground floor: the door of the house, and shop beside shop from it to both ends. */
  const shops = (l: number): Hole[] => {
    const leaf = known?.shop ?? pick(LEAVES[age], r(3)), board = r(4) < { old: 0.3, mid: 0.8, now: 0.85 }[age] ? pick(BOARDS[age], r(5)) : undefined, cloth = r(6) < { old: 0.15, mid: 0.6, now: 0.3 }[age] ? pick(age === 'now' ? ['white', 'white', 'blue', 'red'] : ['white', 'white', 'white', 'plaster', 'red'], r(7)) : undefined;
    const high = age === 'now' ? 2.8 : 2.65, rise = known?.arches ? 0.3 : 0, edge = l / 2 - 0.55 - wide - 0.06, out: Hole[] = [];
    // (in a narrow front the door goes to one side, so that there is room for a shop on the other)
    const at = l < 5.6 ? (door < 0 || (door === 0 && r(9) < 0.5) ? -edge : edge) : clamp(door, -edge, edge);
    const run = (a: number, b: number) => {
      const w = b - a; if (w < 1 + 2 * wide) return;
      const n = Math.max(1, Math.round(w / (rise ? 1.9 : 3))), half = w / n / 2 - wide - 0.05; if (half < 0.35) return;
      for (let k = 0; k < n; k++) out.push({ u: a + (k + 0.5) * w / n, half, y0: 0, y1: high - rise, rise, pane: age === 'old' && r(10 + k) < 0.45 ? 'door' : 'shop', colour: leaf, awning: cloth, board: board && !k ? [board, a + 0.05, b - 0.05] : undefined });
    };
    run(-l / 2 + 0.12, at - 0.5 - wide - 0.04); out.push({ u: at, half: 0.5, y0: 0, y1: high - rise, rise, pane: 'door', colour: age === 'now' ? 'door' : leaf }); run(at + 0.5 + wide + 0.04, l / 2 - 0.12);
    return out;
  };
  return { upper, shops };
}
/** A look with what is known of its front laid over it; `door`: where along the front the house is entered, m from the middle. */
export function dressed(look: Look, h: House, year: number, door: number): Look {
  if (year < SINCE) return look;
  const known = frontOf(h, year), street = onCalcada(h), map = year >= 2000 && !known ? PAINTED.find((p) => isAt([p[0], p[1]], h.at, 0.8)) : undefined;
  if (map) look = { ...look, wall: map[2] };
  if (!known && !street) return look;
  const age = ageOf(year), r = (n: number) => dice(h.at, n), first = street ? Math.max(look.floors[0], 3.95) : look.floors[0], wide = known?.bare ? 0.06 : look.wide || (street && age !== 'now' ? 0.12 : 0.06), { upper, shops } = facing(h.at, year, known, wide, door);
  const surveyed = known?.from === 2026 || !!known?.whole;
  const roof = known?.roof;
  const profile = surveyed ? known?.profile : undefined;
  const gallery = surveyed && known?.eavesGallery ? 2.26 : 0;
  const heights = look.floors.map((height, i) => !i ? Math.max(first, known?.highEntry ? 5.95 : known?.ground?.includes('s') ? 3.25 : 2.8)
    : known?.doubleBase && i === 1 ? 2.45 : known?.tall && i === 1 ? 4.1 : known?.setback && i === h.floors - 1 ? 2.65 : height);
  if (profile) {
    // Measured eaves take precedence over a guess about domestic floor spacing.
    // Leave a clear lintel on each floor, even beneath a low tiled roof.
    // Narrow town houses sometimes have less than 2.45 m between floors.
    // fit() also caps each opening at the actual lintel clearance.
    const available = profile.eaves - h.floor - gallery;
    const min = clamp(available / heights.length, 2.3, 2.45);
    const free = Math.max(0, available - min * heights.length);
    const extra = heights.map(v => Math.max(0.1, v - min)), sum = extra.reduce((a,b) => a+b, 0);
    for (const [i,v] of extra.entries()) heights[i] = min + free * v / sum;
    heights[heights.length-1] += gallery;
  }
  return {
    ...look, wide, floors: [first, ...look.floors.slice(1)], ...(known ? { jetty: 0, posts: undefined, wall: known.wall && year >= (known.paint ?? 1900) ? known.wall : look.wall, dormer: known.dormer ?? look.dormer } : {}), ...(street ? { base: ['stoneOld', 0.5] as const, low: known?.arches || age === 'old' ? look.low : r(8) < (age === 'now' ? 0.5 : 0.35) ? 'stone' : look.low } : {}),
    ...(surveyed ? {
      // Use the same finer arch for the reveal, frame, glazing and mullions of an observed opening.
      archSegments: known.arches || known.entryHeads || known.rise || known.rowRise?.some(Boolean) || known.rows?.some(r=>r.includes('a')) || Object.values(known.sides ?? {}).some(s=>s.arches || s.entryHeads || s.rows.some(r=>r.includes('a'))) ? 12 : undefined,
      doubleBase: known.doubleBase, roofBalustrade: known.roofBalustrade,
      balconyBase: known.balconyBase, topProjection: known.topProjection, wallSection: known.wallSection,
      observedGable: roof === 'gable' || !!known.shapedEnd || known.sideGable, stairScreen: known.stairScreen,
      railFinish: known.railFinish, mansard: known.mansard,
      shapedEnd: known.shapedEnd, eavesGallery: known.eavesGallery,
      balconyPlants: known.balconyPlants, ...(known.plinth ? { base: [known.plinth, .48] as const } : {}),
      entryLights: known.entryLights, roundLights: known.roundLights, boxDormers: known.boxDormers, dormerFinish: known.dormerFinish,
      band: known.band ?? (known.bare ? 'limeAsh' : 'stone'), frame: known.frame ?? 'white',
      cornice: known.bare ? undefined : 'stone', low: known.low, topWall: known.topWall, corners: known.corners, belts: known.belts,
      parapet: false, grand: false, dormer: known.dormer ?? false, chimneys: 0, seam: undefined,
      floors: heights,
      flush: known.flush, piers: known.piers, terrace: known.terrace, setback: known.setback, end: known.end,
      slotted: known.rows?.some(r => /[qQ]/.test(r)), oculi: known.oculi, stairOculi: known.stairOculi, balustrade: known.balustrade, retained: known.retained,
      roof: roof === 'flat' ? { form: roof, pitch: 0, over: known.terrace ? 0 : 0.4, tile: 'gravel' }
        : roof ? { form: roof, pitch: known.shallowRoof ? 0.18 : 0.42, over: 0.34, tile: 'tile', under: known.soffit ?? 'white',
          rise: profile && !known.mansard ? Math.max(0, profile.ridge-profile.eaves) : undefined } : look.roof,
    } : {}),
    holes(s, i, l) {
      const observed = !s.first && s.edge !== undefined ? known?.sides?.[s.edge] : undefined;
      if (known && observed) {
        const side = { ...known, groundWeights: undefined, shopRecess: undefined, entryHeads: undefined, entryColours: undefined, ...observed };
        // A party wall may leave only a narrow, exposed strip at the corner.
        const [start,end] = s.free ?? [-l/2,l/2], span = end - start, offset = (start + end)/2;
        const openings = i ? facing(h.at, year, side, wide, 0).upper({ ...s, first: true }, i, span) : groundRow(side, span, wide);
        if (!offset) return openings;
        return openings.map(o => ({ ...o, u: o.u + offset,
          rail: o.rail ? [o.rail[0]+offset, o.rail[1]+offset] as const : undefined }));
      }
      if (!s.first && known?.blindSides) return [];
      if (!s.first && known?.end === s.face) {
        return i === h.floors - 1 ? [{ u: 0, half: 0.4, y0: 0.85, y1: 2.25, pane: 'casement' }] : [];
      }
      if (s.open && !s.first && i > 0 && l > 2.6 && known?.bays) return upper(s, i, l, Math.max(1, Math.round(known.bays * l / h.w)));
      if (!s.first || l < 2.2) return look.holes(s, i, l);
      if (i > 0) return known?.bays || known?.rows?.[i - 1] ? upper(s, i, l) : look.holes(s, i, l);
      if (known?.ground) return groundRow(known, l, wide);
      return street ? shops(l) : look.holes(s, i, l);
    },
  };
}
/** From when on the paved street under the wall is there; the half of it north of the market was another, crooked lane until 1858. */
const CALCADA_FROM = 1392, WHOLE_FROM = 1858, NORTH = -31;
/**
 * A house whose face is to another street, but which stands on the main street with a second wall: that wall is a face too, never a bare back. Its shops open at
 * the height of the main street, so the storeys under it are made to end there. `over`: how far the land stands over the ground floor beside a wall, m.
 */
export function twoFaced(look: Look, h: House, year: number, ring: readonly P[], over: (x: number, z: number) => number): Look {
  // Two street elevations need not share window rows. Span the same volume up to
  // the eaves, starting at the higher pavement, without shortening the lower side.
  const primary = frontOf(h, year), reverse = primary?.reverse;
  if (primary?.blindSides) return look;
  if (reverse) {
    const second = (s: Side) => !s.party && (reverse.edge == null ? s.face === 'back' : s.edge === reverse.edge);
    const wide = reverse.bare ? 0.045 : 0.12;
    const face = facing(h.at, year, { ...reverse, at: h.at, from: 2026 }, wide, 0);
    return { ...look, second, opposite(s) {
      const p = s.f.at(0, 0, 0.5), offset = over(p.x, p.z) + 0.09;
      const available = look.floors.reduce((a, b) => a + b, 0) - offset;
      const floors = Array<number>(reverse.floors).fill(available / reverse.floors);
      return { offset, look: { ...look, floors, wide, low: reverse.low, wall: reverse.wall ?? look.wall,
        frame: reverse.frame ?? 'white', band: reverse.band ?? 'stone', land: (x, z) => over(x, z) - offset,
        holes: (side, i, l) => i ? face.upper(reverse.rows ? { ...side, first: true } : side, i, l) : reverse.ground ? groundRow(reverse, l, wide) : face.shops(l) } };
    } };
  }
  if (year < CALCADA_FROM || onCalcada(h) || (h.kind !== 'house' && h.kind !== 'shop')) return look;
  const faces = (at: P, out: P, l: number) => l >= 2.2 && (year >= WHOLE_FROM || at[1] > NORTH) && looksOn(at, out, 0.8, 8.6);
  let wall: { at: P; l: number; land: number } | null = null;
  ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), at: P = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], out: P = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; if (i && faces(at, out, l) && !(wall && wall.l > l)) wall = { at, l, land: over(at[0] + out[0] * 0.5, at[1] + out[1] * 0.5) }; });
  if (!wall) return look;
  const { at, land } = wall as { at: P; l: number; land: number }, n = look.floors.length, below = land > 1.4 ? Math.min(n - 1, Math.max(1, Math.round(land / 3.4))) : 0; if (land > 1.4 && !below) return look;
  const known = backOf(h, year), age = ageOf(year), wide = known?.bare ? 0.06 : look.wide || (age !== 'now' ? 0.12 : 0.06), { upper, shops } = facing(at, year, known, wide, (dice(at, 9) - 0.5) * 6), floors = look.floors.slice(), up = below ? 0 : clamp(land, 0, 1.4);
  for (let i = 0; i < below; i++) floors[i] = (land + 0.12) / below;
  if (year >= SINCE && land > -1.2) floors[below] = Math.max(floors[below], 3.95 + up);
  const second = (s: Side) => { if (s.first || s.party) return false; const p = s.f.at(0, 0, 0); return faces([p.x, p.z], [s.f.out.x, s.f.out.z], s.l); }, asFront = (s: Side): Side => ({ ...s, face: 'front', first: true });
  const ground = (s: Side, l: number) => (year < SINCE ? look.holes(asFront(s), 0, l) : shops(l)), lifted = (list: Hole[], by: number) => (by > 0.05 ? list.map((o) => ({ ...o, y0: o.y0 + by, y1: o.y1 + by })) : list);
  const streetWindows = (s: Side, i: number, l: number) => {
    if (known) return upper(s, i, l);
    const windows = look.holes(asFront(s), i, l);
    // On a medieval shop with one bay on this street it is the room's only
    // street window. Give it the width of a full shuttered window.
    if (year >= 1560 || h.kind !== 'shop' || windows.length !== 1) return windows;
    const window = windows[0];
    return [{ ...window, half: Math.max(0.4, window.half), y1: Math.max(window.y0 + 0.9, window.y1) }];
  };
  return {
    ...look, wide, floors, second, wall: known?.wall && year >= 1900 && !((primary?.from === 2026 || primary?.whole) && primary.wall) ? known.wall : look.wall,
    holes: (s, i, l) => !second(s) ? look.holes(s, i, l) : i < below ? [] : i === below && land > -1.2 ? lifted(ground(s, l), up) : streetWindows(s, Math.max(1, i - below), l),
    // where the street lies under the ground floor, the shops are in the storeys below it
    cellar: (s, k, l) => { const step = -2.7 * k - land; return Math.abs(step) < 0.45 ? ground(s, l).map((o) => ({ ...o, y1: Math.min(o.y1, 2.4) })) : step > 0 ? look.holes(asFront(s), 1, l) : []; },
  };
}
/** Since the street was widened (about 1883) it is paved from wall to wall; its line in data is of one width, so each house lays what is left between its wall and that. */
const WIDENED = 1883, MAIN = { id: 'rua-ferreira-borges', kind: 'street' as const, width: 8.5, line: [] as P[] };
export function pavedToWall(kit: MeshKit, h: House, year: number, ring: readonly P[], ground: Ground, detail: Detail) {
  if (year < WIDENED || detail > 1 || Math.min(...STREET.map((p) => Math.hypot(p[0] - h.at[0], p[1] - h.at[1]))) > 90) return;
  const paving = pavingOf(MAIN, year), up = liftOf({ ...MAIN, from: 0, trust: 'known', source: '' }, detail) + (paving.high ?? 0.13) - 0.004, edge = MAIN.width / 2 - 0.3;
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, out: P = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; if (l < 1.2 || !looksOn([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], out, 0.6, 9)) return;
    const n = Math.max(1, Math.ceil(l / 1.6)), rows = Array.from({ length: n + 1 }, (_, k) => {
      const x = p[0] + (q[0] - p[0]) * k / n, z = p[1] + (q[1] - p[1]) * k / n, m = onLine([x, z]), d = Math.hypot(m[0] - x, m[1] - z), t = clamp(1 - edge / (d || 1), 0, 1);
      return [0, 0.5, 1].map((s) => { const a = x + (m[0] - x) * t * s, b = z + (m[1] - z) * t * s; return v3(a, ground(a + out[0] * 0.05, b + out[1] * 0.05) + up, b); });
    });
    kit.material = paving.walk ?? paving.way;
    for (let k = 0; k < n; k++) for (const s of [0, 1]) kit.quad(rows[k][s], rows[k + 1][s], rows[k + 1][s + 1], rows[k][s + 1], v3(0, 1, 0));
  });
}
