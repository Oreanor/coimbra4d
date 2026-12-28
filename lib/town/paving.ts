import type { Detail } from './build.ts';
import type { P, Street, Town } from './city.ts';
import { clamp, pathOf, type Path } from './walls.ts';

// What ways are paved with in each age, how high over the land each kind lies, and the course a way takes along its line.
// Shared by the ways themselves (ways.ts) and the places where they meet (junctions.ts).

export const seedOf = (id: string) => { let h = 7; for (const c of id) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; return Math.abs(h % 9973); };
export type Paving = { /** the roadway */ way: string; /** big slabs, one by one */ slabs?: readonly string[]; /** a strip down the middle: a gutter, or what wheels and feet have worn */ middle?: string; /** its share of the width */ worn?: number;
  /** pavements: their width, m, what of, their kerbs */ side?: number; walk?: string; kerb?: string; /** upright stones along both edges of a Roman way */ rims?: boolean; lines?: boolean; /** all on one level, for walkers: how high the pavements lie over the roadway, m, where it is not a kerb's height */ high?: number; /** a pattern of other stones in the setts, from place to place along it */ pattern?: (z: number) => Pattern | null };
/** Rhombs from wall to wall: of what, how broad their lines are, how long a rhomb is along the street, m; how many lie side by side in the roadway and in each pavement (0: one goes over the whole width). */
export type Pattern = { of: string; line: number; long: number; across: number; beside: number };
/** The main street under the wall: paved with stone long before the others (hence its old name, the Calçada), and since the end of the 20th century for walkers. */
const CALCADA = /^rua-(ferreira-borges|visconde-da-luz)(-\d+)?$/;
const RHOMBS: Pattern = { of: 'settsDark', line: 0.17, long: 1.9, across: 2, beside: 2 }, BANDS: Pattern = { of: 'paving', line: 0.5, long: 7, across: 1, beside: 0 };
/**
 * What is laid in the pale setts of the main street of today, by metres south of the forum (looked at in 2026 on panoramas of 2014 and 2018): small dark rhombs in Rua
 * Visconde da Luz and in the south of Rua Ferreira Borges, broad grey bands by the stairs of São Tiago and before the gate of Almedina, and between those two plain slabs.
 */
const inSetts = (z: number): Pattern | null => (z < -46 || z > 52 ? RHOMBS : z > -20 && z < 9 ? null : BANDS);
/** Local section before joining it to its neighbours. Width governs the
 * kerbs. For undocumented surfaces, age and traffic class are proxies. */
export function pavingOf({ kind, width, id = '', from }: Pick<Street, 'kind' | 'width'> & Partial<Pick<Street, 'id' | 'from'>>, year: number): Paving {
  const main = kind === 'street' || kind === 'road' || kind === 'bridge', side = clamp(width * 0.19, 1.1, 3.4);
  // The slabs vary a little in tone, but share one paving texture and
  // scale. Keep wall ashlar and gravel off individual stones.
  if (id === 'couraca-water-path') return { way: 'earth', middle: 'gravel', worn: 0.4 };
  if (year < 500) return kind === 'square' ? { way: 'paving' } : main || width >= 4 ? { way: 'paving', slabs: ['paving', 'slabPale', 'paving', 'slabWorn'], rims: width >= 4 } : { way: 'gravel' };
  // Some of the earlier paving might still have been usable. Its extent in the 7th century is unknown.
  if (year === 650 && (id.startsWith('decumanus-') || id === 'cardo-maximus' || kind === 'bridge'))
    return { way: 'paving', slabs: ['slabWorn', 'paving', 'slabWorn', 'slabPale'] };
  // Campos 2021, p. 613 n. 62: the new paved road to Portagem in 1392.
  // The size of the stones is unknown. Do not extend it to Rua de Coruche.
  if (year === 1395 && id === 'rua-ferreira-borges-1392') return { way: 'cobbles', middle: 'paving', worn: 0.5 / width };
  if (year < 1400) return kind === 'square' ? { way: 'earth' } : main ? { way: 'earth', middle: 'gravel', worn: 0.45 } : { way: 'earth' };
  if (year < 1850) return kind === 'square' ? { way: year < 1700 ? 'gravel' : 'cobbles' } : kind === 'road' ? { way: 'earth', middle: 'gravel', worn: 0.55 } : kind === 'lane' && year < 1550 ? { way: 'earth' } : { way: 'cobbles', middle: 'paving', worn: 0.5 / width };
  // the railway to Lousã, and the red lanes of the Metrobus on its bed: no pavements
  if (/^linha-/.test(id)) return { way: 'gravel' };
  if (id.startsWith('metrobus-')) return { way: 'busAsphalt', lines: width >= 6 };
  if (id === 'praca-da-republica-hoje') return { way: 'setts' };
  // The climb to the Arco do Castelo (alta-102, 144, 280), and the walk from
  // Porta Férrea towards D. Dinis (Rua Larga panorama, June 2026).
  if ((year === 1934 && id === 'rua-de-sao-bento') || (year >= 1960 && id === 'rua-larga'))
    return { way: 'cobbles', side, walk: 'setts', kerb: 'stone' };
  if (id === 'largo-dom-dinis') return { way: 'setts' };
  // setts, never asphalt (data/cards/rua-ferreira-borges.json); today pale ones with a pattern
  if (CALCADA.test(id)) { if (year >= 1990) return { way: 'setts', side, walk: 'setts', kerb: 'settsDark', high: 0.02, pattern: inSetts }; if (year < 1920) return { way: 'cobbles', side, walk: 'paving', kerb: 'stone' }; }
  if (year < 1920) return kind === 'square' ? { way: 'gravel' } : main && width >= 6 ? { way: 'gravel', side, walk: 'paving', kerb: 'stone' } : kind === 'road' ? { way: 'gravel' } : { way: 'cobbles', middle: 'paving', worn: 0.5 / width };
  if (year < 1960) return kind === 'square' ? { way: 'cobbles' } : main && width >= 6 ? { way: kind === 'road' ? 'asphalt' : 'cobbles', side, walk: 'marble', kerb: 'stone' } : { way: 'cobbles' };
  if (kind === 'square') return { way: 'marble' };
  if (main && width >= 5.5) return { way: 'asphalt', side, walk: 'marble', kerb: 'stone', lines: width >= 8 };
  return kind === 'road' || (kind === 'street' && (from ?? 0) >= 1945) ? { way: 'asphalt' } : { way: 'cobbles' };
}

export type Pavings = ReadonlyMap<Street, Paving>;
const plans = new WeakMap<readonly Street[], { year: number; quarters: Town['quarters']; map: Pavings }>();
const pedestrian = /^(passeio|escadas|cemiterio)-/;
const reserved = /^(linha-|metrobus-|rua-larga$|rua-de-sao-bento$)/;

function inside([x, z]: P, ring: readonly P[]) {
  let odd = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i], [c, d] = ring[j];
    if ((b > z) !== (d > z) && x < (c - a) * (z - b) / (d - b) + a) odd = !odd;
  }
  return odd;
}

/** One decision per continuous carriageway for the junction mesh, the
 * separate ribbons at all distances, and the verge on the ground chart.
 * A street may cross a district boundary. Never repaint it at that line. */
export function pavingsOf(streets: readonly Street[], year: number, quarters?: Town['quarters']): Pavings {
  const cached = plans.get(streets);
  if (cached?.year === year && cached.quarters === quarters) return cached.map;
  const map = new Map(streets.map(w => [w, pavingOf(w, year)]));
  const core = (quarters ?? []).filter(q => q.kind === 'town' && q.id !== 'bairro-de-santa-cruz');
  const roads = streets.filter(w => w.line.length > 1 && (w.kind === 'street' || w.kind === 'road' || w.kind === 'lane')
    && !pedestrian.test(w.id) && !(w.id.startsWith('beco-') && w.width < 5.5)
    && !reserved.test(w.id) && !CALCADA.test(w.id)
    && !(year === 650 && map.get(w)!.slabs));

  // Follow the best continuation at either end, never a branch just
  // because it touches. Numbered pieces may turn a corner, but unrelated
  // streets elsewhere in Coimbra can bear exactly the same name.
  type End = { w: Street; name: string; p: P; dx: number; dz: number; match?: End; score: number };
  const grid = new Map<string, End[]>(), ends: End[] = [];
  const links = new Map(roads.map(w => [w, [] as Street[]]));
  const prefer = (a: End, b: End, score: number) => {
    if (score > a.score || (score === a.score && b.w.id < a.match!.w.id)) { a.score = score; a.match = b; }
  };
  for (const w of roads) {
    const path = courseOf(w);
    if (path.loop || path.length < 0.1) continue;
    for (const reverse of [false, true]) {
      const p = path.points[reverse ? path.points.length - 1 : 0], look = Math.min(7, path.length);
      const v = path.spot(reverse ? path.length - look : look), d = Math.hypot(v.x - p[0], v.z - p[1]);
      if (d < 0.1) continue;
      const a: End = { w, p, name: w.id.replace(/-\d{1,2}$/, ''), dx: (v.x - p[0]) / d, dz: (v.z - p[1]) / d, score: -Infinity };
      const i = Math.floor(p[0] / 5), j = Math.floor(p[1] / 5);
      for (let x = i - 1; x <= i + 1; x++) for (let z = j - 1; z <= j + 1; z++) for (const b of grid.get(x + '/' + z) ?? []) {
        if (b.w === w) continue;
        const same = a.name === b.name, away = Math.hypot(p[0] - b.p[0], p[1] - b.p[1]);
        const straight = -a.dx * b.dx - a.dz * b.dz, ratio = Math.min(w.width, b.w.width) / Math.max(w.width, b.w.width);
        // Two routes can share their first stretch before forking, as
        // on Calçada de Santa Isabel in 1934. Check beyond the first bend.
        if (away < 0.75 && straight < -0.97 && w.kind === b.w.kind && w.kind === 'road' && path.length >= 20) {
          const other = courseOf(b.w);
          if (other.length >= 20 && [10, 20].every(s => {
            const q = path.spot(reverse ? path.length - s : s);
            const r = other.spot(b.p === other.points[0] ? s : other.length - s);
            return Math.hypot(q.x - r.x, q.z - r.z) < 1;
          })) {
            links.get(w)!.push(b.w); links.get(b.w)!.push(w);
          }
        }
        // A broad avenue can narrow substantially when it leaves town.
        // At a shared endpoint allow a gentler bend than across a gap.
        const neck = year >= 1920 && Math.min(w.width, b.w.width) >= 5 ||
          year >= 1400 && year < 1550 && (w.kind === 'street' || b.w.kind === 'street');
        if (same ? away > 4 || straight < -0.15 : away > 1.6 || straight < (away < 0.6 ? 0.84 : 0.93) || ratio < (neck ? 0.46 : 0.58)) continue;
        // A country road can run straight up to the paved town gate.
        // Its greater length says nothing about the street inside.
        if (!same && year >= 1400 && year < 1920 && (w.kind === 'road') !== (b.w.kind === 'road')) continue;
        const score = (same ? 3 : 0) + straight + ratio * 0.2 - away * 0.12 - ((w.kind === 'lane') !== (b.w.kind === 'lane') ? 0.12 : 0);
        prefer(a, b, score); prefer(b, a, score);
      }
      const key = i + '/' + j;
      if (!grid.has(key)) grid.set(key, []);
      grid.get(key)!.push(a); ends.push(a);
    }
  }
  for (const a of ends) if (a.match?.match === a) links.get(a.w)!.push(a.match.w);
  const seen = new Set<Street>();
  for (const first of roads) {
    if (seen.has(first)) continue;
    const run = [first]; seen.add(first);
    for (const w of run) for (const next of links.get(w)!) if (!seen.has(next)) { seen.add(next); run.push(next); }
    // Sample by length, not by the number of vertices in a bend. Old
    // residential streets usually keep stone. New districts and through
    // traffic favour asphalt, including a short narrow neck without kerbs.
    const votes = new Map<string, number>();
    for (const w of run) {
      const path = courseOf(w), length = path.length;
      let surface = map.get(w)!.way;
      if (year >= 1960 && w.kind !== 'road') {
        const samples = Math.max(1, Math.ceil(length / 24));
        let old = 0;
        for (let k = 0; k < samples; k++) {
          const { x, z } = path.spot((k + 0.5) * length / samples);
          if (core.some(q => inside([x, z], q.outline))) old++;
        }
        const historic = core.length ? old * 2 >= samples : w.from < 1900;
        if (historic && w.width < 10) surface = 'cobbles';
        else if (!historic && (w.kind === 'street' || (w.width >= 3.5 && w.from >= 1900))) surface = 'asphalt';
      }
      votes.set(surface, (votes.get(surface) ?? 0) + length * (w.kind === 'lane' ? 1 : 2));
    }
    const busy = year >= 1920 && run.some(w => w.kind === 'road' && map.get(w)!.way === 'asphalt');
    const pavedStreet = year >= 1400 && year < 1550 && run.some(w => w.kind === 'street');
    const surface = busy ? 'asphalt' : pavedStreet ? 'cobbles' : [...votes].sort(([a, x], [b, y]) => y - x || (a < b ? -1 : 1))[0][0];
    // Keep wear and drainage continuous too. A gutter has a fixed
    // width, wheel wear a share of the carriageway. Kerbs stay local.
    const worn = surface === 'earth' && run.some(w => map.get(w)!.middle === 'gravel') ? (year < 1400 ? 0.45 : 0.55) : 0;
    const gutter = surface === 'cobbles' && year < 1920 && !run.some(w => map.get(w)!.side);
    for (const w of run) {
      const p = map.get(w)!;
      if (worn) map.set(w, { way: surface, middle: 'gravel', worn });
      else if (gutter) map.set(w, { way: surface, middle: 'paving', worn: 0.5 / w.width });
      else if (surface === p.way && !p.middle) continue;
      else if (p.side) map.set(w, { ...p, way: surface, lines: surface === 'asphalt' && w.width >= 8 });
      else if (year < 500 && surface === 'paving') map.set(w, { ...pavingOf({ kind: 'street', width: w.width }, year), rims: false });
      else map.set(w, { way: surface });
    }
  }
  plans.set(streets, { year, quarters, map });
  return map;
}

export const RANK = { lane: 0, steps: 0, street: 1, road: 2, square: 3, bridge: 4 } as const;
// In a shared surface, the reserved lane continues across the wider carriageway.
export const pavingRank = (w: Street) => w.id.startsWith('metrobus-') ? 290 : RANK[w.kind] * 100 + w.width;
export const liftOf = (way: Street, detail: Detail) => (0.06 + RANK[way.kind] * 0.018 + seedOf(way.id) % 7 * 0.002) * [1, 2.5, 6][detail];

/** A map's line often ends in a little hook that only says which street it joins: within the street's own half width it is no part of it. */
export function unhooked(line: readonly P[], width: number): P[] {
  const hook = (p: P[]) => { while (p.length > 2) { const [a, b, c] = p, u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]], l = Math.hypot(u[0], u[1]); if (l > width / 2 || u[0] * v[0] + u[1] * v[1] > 0.6 * l * Math.hypot(v[0], v[1])) break; p.shift(); } return p.reverse(); };
  return hook(hook([...line]));
}
/** A line with its corners eased, so that a wide way does not fold on the inner side of a bend. */
export function eased(line: readonly P[], by: number, sweep = false): P[] {
  const out: P[] = [line[0]];
  for (let i = 1; i + 1 < line.length; i++) {
    const [a, b, c] = [line[i - 1], line[i], line[i + 1]], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), turn = Math.abs(Math.atan2((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])));
    if (turn < (sweep ? 0.02 : 0.12) || la < 0.3 || lc < 0.3) { out.push(b); continue; }
    // On the long, shallow bends at the aqueduct a fillet of one metre
    // leaves a visible kink. Use the same tangent length along both kerbs.
    const k = Math.min(sweep ? 8 : by * Math.min(1.6, turn), la * 0.46, lc * 0.46), p: P = [b[0] + (a[0] - b[0]) * k / la, b[1] + (a[1] - b[1]) * k / la], q: P = [b[0] + (c[0] - b[0]) * k / lc, b[1] + (c[1] - b[1]) * k / lc], n = Math.max(sweep ? 8 : 2, Math.ceil(turn / 0.35));
    for (let j = 0; j <= n; j++) { const t = j / n, e = 1 - t; out.push([p[0] * e * e + 2 * b[0] * e * t + q[0] * t * t, p[1] * e * e + 2 * b[1] * e * t + q[1] * t * t]); }
  }
  out.push(line.at(-1)!);
  return out;
}

const COURSES = new WeakMap<Street, Path>();
/** The middle of a street as it is drawn: without its hooks, its corners eased. */
export function courseOf(way: Street): Path {
  let path = COURSES.get(way);
  if (!path) {
    const line = unhooked(way.line, way.width);
    if (way.id.startsWith('rua-martins-de-carvalho')) {
      // The short spur to Travessa is traversed twice, in opposite
      // directions. A normal offset there folds both kerbs back over the road.
      const i = line.findIndex(([x, z]) => Math.hypot(x + 174.5, z + 203.2) < .15);
      if (i > 0 && i < line.length - 1) {
        const [x, z] = line[i], [a, b] = line[i - 1], [c, d] = line[i + 1];
        if (Math.hypot(x - a, z - b) < way.width / 2 && (a - x) * (c - x) + (b - z) * (d - z) > 0) {
          // Leave enough length either side for a 5 m ribbon to turn.
          const back = (p: P, q: P): P => {
            const dx = q[0] - p[0], dz = q[1] - p[1], k = Math.min(.35, way.width / Math.hypot(dx, dz));
            return [p[0] + dx * k, p[1] + dz * k];
          };
          if (i >= 2 && i + 2 < line.length)
            line.splice(i - 1, 3, back(line[i - 1], line[i - 2]), back(line[i + 1], line[i + 2]));
          else line.splice(i, 1);
        }
      }
    }
    COURSES.set(way, path = pathOf(eased(line, Math.max(2, way.width * 0.75), way.id === 'calcada-martim-de-freitas')));
  }
  return path;
}
/** What there is of a way at a place along it: the middle of it, m to the side of its line, and what share of its width; none where it is as wide all along. */
export function roomOf(way: Pick<Street, 'room' | 'width'> & Partial<Street>): ((s: number) => { mid: number; share: number }) | null {
  const { room, width } = way;
  if (!room || room.length < 6) return null;
  // Existing tiles measure their width stations along the old, longer
  // centreline. Absorb the difference within the full-width junction.
  if (way.id?.startsWith('rua-martins-de-carvalho') && way.line) {
    const path = courseOf(way as Street);
    const delta = room[room.length - 3] - path.length;
    if (delta > 1 && delta < 12) {
      const read = roomOf({ room, width })!;
      const centre = path.nearest([-174, -199]).s;
      return s => read(s + delta * Math.max(0, Math.min(1, (s - centre + 7) / 14)));
    }
  }
  return (s) => { let i = 0; while (i + 6 < room.length && s > room[i + 3]) i += 3; const t = clamp((s - room[i]) / (room[i + 3] - room[i] || 1), 0, 1), a = room[i + 1] + (room[i + 4] - room[i + 1]) * t, b = room[i + 2] + (room[i + 5] - room[i + 2]) * t; return { mid: (a + b) / 2, share: (b - a) / width }; };
}
