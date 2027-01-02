import { edges, merlonRow } from '../../src/world3d/landmarks/fortParts.ts';
import { v3, type MeshKit, type V3 } from '../../src/world3d/landmarks/meshKit.ts';
import { facade, ngon, swept, turned, type Facade, type Plan, type Profile } from '../../src/world3d/landmarks/parts.ts';
import { chance, clamp, pathOf, type Path, type Spot } from './wallPath.ts';
import { apexOf, archHole, pierced, reveal, voussoirs } from './archOpenings.ts';
export { chance, clamp, mix, pathOf, type Path, type Spot } from './wallPath.ts';
export { archHole, pierced, reveal, voussoirs } from './archOpenings.ts';
import { aqueduct } from './aqueduct.ts';
import { almedinaEast, almedinaLanding } from './almedinaEast.ts';
import { almedinaTop, BELT } from './almedinaTop.ts';
import { almedinaRelief, olderStones, RELIEF } from './almedinaRelief.ts';
import { squareGround } from './almedinaSquare.ts';
import { survivingCrest } from '../../cities/coimbra/walls.ts';
import type { Detail } from './build.ts';
import type { Gate, Ground, P, Tower, Wall } from './city.ts';
import { block, teeth as teethOf } from './quoins.ts';
import { MANUELINE_GATE } from './monuments/mondego.ts';
import { waterIn } from './years.ts';
import { dressedGate, dressedWall } from './wallDress.ts';
import { watchPost } from './watchPosts.ts';

// Walls of every kind along a line on the hill: the town's, with a walk behind its teeth, towers and gates one can walk through;
// quays, garden walls, aqueducts. A long wall is cut into level lengths that step down with the ground, as such walls are built;
// the lengths come out the same at every detail but the farthest, so that a near part and a far one meet.
// What the arches and lines here share with the bridges and streets is used by ways.ts too.

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);

/** Which hand of a line is the outside: away from what it goes round, for a length of the town's wall away from the forum, else down the hill. 1: the right one. */
function outside(path: Path, ground: Ground, town: boolean) {
  const p = path.points;
  let area = 0, turn = 0;
  for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; area += a[0] * b[1] - b[0] * a[1]; }
  for (let i = 1; i + 1 < p.length; i++) { const a = p[i - 1], b = p[i], c = p[i + 1]; turn += Math.atan2((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])); }
  // (z runs south: a positive area goes round clockwise, its outside is on the left)
  if (path.loop || Math.abs(turn) > 3.6) return area > 0 ? -1 : 1;
  if (town) { let away = 0, n = 0; for (let s = 1; s < path.length; s += 4, n++) { const q = path.spot(s); away += (q.nx * q.x + q.nz * q.z) / Math.hypot(q.x, q.z); } if (Math.abs(away) > n * 0.3) return away > 0 ? 1 : -1; }
  let fall = 0;
  for (let s = 4; s < path.length; s += 9) { const q = path.spot(s); fall += ground(q.x - q.nx * 9, q.z - q.nz * 9) - ground(q.x + q.nx * 9, q.z + q.nz * 9); }
  return fall >= 0 ? 1 : -1;
}

function drawVoussoirs(f: Facade, hole: Plan, w: number, d: number, tones: readonly string[], legs = false) {
  voussoirs(f, hole, w, d, tones, legs, STONE.laid);
}

/** Posts and rails along a line of points, standing on them. */
export function railing(kit: MeshKit, line: readonly V3[], h: number, detail: Detail, o: { rails?: number[]; gap?: number; thick?: number } = {}) {
  if (detail === 2) return;
  const { rails = [0.5, 1], gap = 2.4, thick = 0.05 } = o;
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], n = Math.max(1, Math.round(a.distanceTo(b) / gap)), up = (p: V3, y: number) => v3(p.x, p.y + y, p.z);
    for (const r of detail ? rails.slice(-1) : rails) kit.beam(up(a, h * r), up(b, h * r), thick, thick, UP);
    if (detail === 0) for (let k = i ? 1 : 0; k <= n; k++) { const p = a.clone().lerp(b, k / n); kit.beam(up(p, -0.05), up(p, h), thick, thick, v3(b.x - a.x, 0, b.z - a.z)); }
  }
}

// ── the town's wall ────────────────────────────────────────────────────────────────────────────────────────────────────────

/** Its stone: the face in rubble, bigger stones at its foot, dressed ones at the corners and round the openings. */
const PLAIN = { face: 'rough', low: 'foot', dressed: 'stone', /** an opening's sides, a pier: many stones */ side: 'stone', crest: 'stoneOld', walk: 'paving', odd: ['stoneOld', 'stoneDark'] as const, /** its stones are drawn one by one (lib/looks/masonry.ts) */ laid: false, /** its courses run on round the corner: no corner stones of their own */ turns: false };
/** The town's own wall, and its towers from the 12th century on (sites/coimbra-timeline/dossiers/walls-masonry.md). */
const LAID = { ...PLAIN, face: 'wallRough', low: 'wallFoot', dressed: 'wallQuoin', side: 'wallDressed', crest: 'wallCrest', laid: true }, SQUARED = { ...LAID, face: 'wallDressed', crest: 'wallDressed', turns: true };
/** what is being drawn now is of this */
let STONE = PLAIN;
/** Draws a tower of the wall in the stone of its time. */
function asTower(year: number, draw: () => void, id?: string) {
  const keep = STONE;
  // Gonçalves, Colaboração I, p. 307: the pentagon at Belcouce had dressed
  // corners and rubble faces. Keep the adjoining square tower independent.
  if (STONE.laid && year >= 1100) STONE = id === 'belcouce' || id === 'anto' ? LAID : SQUARED;
  try { draw(); } finally { STONE = keep; }
}
/** the parapet: its thickness, the breast of it, the teeth over that, their width and spacing */
const PARAPET = 0.55, BREAST = 0.6;
const ordinary = { breast: BREAST, thick: PARAPET, height: 0.95, width: 0.95, pitch: 1.7, inner: 0 };
// Elsden VII, read by Anjinho III pp. 1016–17. The south wall joins the keep at its door.
// Continue this profile on the return to the inner gate by analogy (survey.json 7–9).
const southWalk = { breast: 1.44, thick: 0.35, height: 0.63, width: 0.63, pitch: 1.17, inner: 0.72 };
const crossWalk = { ...southWalk, thick: 0.45, inner: 0 };
const profileOf = (wall: Wall) => wall.id === 'castle-yard-south' ? southWalk : wall.id === 'castle-yard-west' ? crossWalk : ordinary;
const crestHeight = (profile: typeof ordinary, detail: Detail) =>
  detail < 2 ? profile.breast : profile === ordinary ? 1.25 : profile.breast + 0.6 * profile.height;
type Level = { a: number; b: number; y: number; /** a gate's place: drawn by gateBlock */ gate?: Gate; /** a house stands on it */ under?: boolean };
type Course = { wall: Wall; path: Path; side: number; off: (s: number, d: number) => P; land: (s: number, d: number) => number; levels: Level[]; top: (s: number) => number; out: (s: number) => V3; /** its top is a line of its own, not cut into level lengths */ even: boolean };
/** The share of a wall's teeth that are broken: those of the castle once nobody held it any more. */
const wornOf = (wall: Wall, year: number) => wall.worn ?? (wall.kind === 'castle' && year >= 1600 ? 0.3 : 0);
/** Merlons along an edge at the height `crest`; `worn`: the share of them broken off, half or whole, always the same ones. */
function battlements(kit: MeshKit, p: P, q: P, out: V3, crest: number, detail: Detail, year: number, worn: number, profile = ordinary) {
  const { thick, width, height, pitch: step } = profile;
  if (STONE.laid) return teethOf(kit, [...p], [...q], out, crest, thick, detail, year, worn);
  // Keep the narrow merlons readable at middle distance on these two short walls.
  const round = year < 1100 && detail === 0, coarse = detail && profile === ordinary;
  const w = coarse ? width * 1.7 : width, pitch = coarse ? step * 2 : step;
  // The surveyed parapet is level. Sinking the teeth into its face causes coplanar stripes.
  const overlap = profile === ordinary ? undefined : 0;
  if (!worn) return merlonRow(kit, [...p], [...q], out, () => crest, height, w, pitch, thick, null, round, overlap);
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(len / pitch)), at = (k: number): [number, number] => [p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n];
  for (let k = 0; k < n; k++) { const [a, b] = [at(k), at(k + 1)], lost = chance(Math.round(a[0] * 10), Math.round(a[1] * 10)); if (lost > worn * 0.65) merlonRow(kit, a, b, out, () => crest, lost < worn ? height * 0.45 : height, w, pitch, thick, null, round, overlap); }
}

const isAlmedina = (g: Gate, year: number) => /almedina/i.test(g.id) && year >= 1370;
/** The tower of Almedina on today's map (OpenStreetMap, 12.5 by 12.8 m; the plan of 1943 with its scale has 12.5): its middle, where its front looks. The wall's line, good to 8 m, does not decide where a thing stands that still stands. */
const TOWER = { x: -258.3, z: 27.85, wide: 12.5, deep: 12.8, out: v3(-0.39, 0, -0.921) }, stands = (x: number, z: number) => Math.hypot(x - TOWER.x, z - TOWER.z) < 12;
/** half a gate's block, m; the wall on either side runs a little way into it */
const reach = (g: Gate, year: number) => isAlmedina(g, year) ? 6.2 : g.gatehouse ? 2.9 : g.width / 2 + 1.3;

/** The wall as it lies on the land: its line, its outer side, its level lengths. `d`: out of its outer face (the line runs in the middle of it). */
function courseOf(wall: Wall, ground: Ground, detail: Detail, year: number): Course {
  let line = wall.line;
  const first = pathOf(line, wall.closed);
  if (first.loop) {
    // a ring is begun at the corner farthest from its gates and towers
    const ring = first.points.slice(0, -1), busy = [...wall.gates, ...wall.towers].map((g) => first.nearest(g.at).s), L = first.length;
    const free = (i: number) => Math.min(L, ...busy.map((s) => { const d = Math.abs(s - first.at[i]); return Math.min(d, L - d); })), k = ring.reduce((m, _, i) => free(i) > free(m) ? i : m, 0);
    line = [...ring.slice(k), ...ring.slice(0, k)];
  }
  // a length of the town's wall that ends at its neighbour's beginning runs a little into it, so that no wedge stays open at a bend
  else if (wall.kind === 'town' || wall.kind === 'castle') { const on = (a: P, b: P): P => { const l = Math.hypot(a[0] - b[0], a[1] - b[1]) / 0.6; return [a[0] + (a[0] - b[0]) / l, a[1] + (a[1] - b[1]) / l]; }, p = first.points; line = [on(p[0], p[1]), ...p.slice(1, -1), on(p.at(-1)!, p.at(-2)!)]; }
  const path = pathOf(line, first.loop), side = wall.side ?? outside(path, ground, wall.kind === 'town'), t = wall.thick, quay = wall.kind === 'quay';
  // The inner face, outer face and coping use the same cross-sections.
  let last = NaN, previous = NaN, here: Spot, before: Spot;
  const off = (s: number, d: number): P => {
    if (s !== last) {
      const next = s === previous ? before : path.spot(s);
      previous = last; before = here; last = s; here = next;
    }
    const k = side * (d + t / 2);
    return [here.x + here.nx * k, here.z + here.nz * k];
  };
  const land = (s: number, d: number) => ground(...off(s, d)), out = (s: number) => { const p = path.spot(s), l = Math.hypot(p.nx, p.nz) / side; return v3(p.nx / l, 0, p.nz / l); };
  // the walk where the entry has it over the sea
  const { level } = wall, given = level === undefined ? null : typeof level === 'number' ? () => level : (s: number) => { let i = 0; while (i < path.at.length - 2 && s > path.at[i + 1]) i++; const [a, b] = [i, i + 1].map((k) => level[Math.min(k, level.length - 1)]); return a + (b - a) * clamp((s - path.at[i]) / (path.at[i + 1] - path.at[i]), 0, 1); };
  const L = path.length, n = Math.max(2, Math.ceil(L / 1.5)), even = !!given && !wall.teeth, raw = Array.from({ length: n + 1 }, (_, i) => { const s = L * i / n; if (given) return given(s); const o = land(s, 0), b = land(s, -t); return quay ? Math.max(o + 0.3, b + 0.3, waterIn(year) + wall.height) : Math.max((o + b) / 2 + wall.height, land(s, -t - 1.5) + 1); });
  const tops = given ? raw : raw.map((_, i) => { let sum = 0, w = 0; for (let k = -2; k <= 2; k++) { const j = path.loop ? (i + k + n) % n : clamp(i + k, 0, n); sum += raw[j]; w++; } return sum / w; });
  const top = (s0: number) => { const s = clamp((path.loop ? ((s0 % L) + L) % L : clamp(s0, 0, L)) / L * n, 0, n), i = Math.min(n - 1, Math.floor(s)); return tops[i] + (tops[i + 1] - tops[i]) * (s - i); };
  const zones = wall.kind === 'quay' ? [] : wall.gates.map((g) => {
    if (!isAlmedina(g, year) || !stands(...g.at)) return { g, s: path.nearest(g.at).s, r: reach(g, year) - 0.45 };
    // what of the line runs under the tower
    const { x, z, out: o } = TOWER, under = path.cuts(0, L, 0.3).filter((s) => { const p = path.spot(s), a = p.x - x, b = p.z - z; return Math.abs(a * o.x + b * o.z) < TOWER.deep / 2 - 0.1 && Math.abs(a * o.z - b * o.x) < TOWER.wide / 2 - 0.1; }), [a, b] = under.length ? [under[0] < 1 ? -0.3 : under[0], under.at(-1)! > L - 1 ? L + 0.3 : under.at(-1)!] : [0, 1];
    return { g, s: (a + b) / 2, r: (b - a) / 2 - 0.3 };
  }).sort((a, b) => a.s - b.s);
  const under = (wall.under ?? []).map(([a, b]) => [a, b].map((s) => s + (L - first.length) / 2)), marks = [0, L, ...under.flat(), ...zones.flatMap(({ s, r }) => [s - r, s + r]), ...(quay ? [] : wall.towers.map((it) => path.nearest(it.at)).filter((it) => it.away < t + 4).map((it) => it.s).filter((s) => !zones.some((z) => Math.abs(z.s - s) < z.r + 0.5)))].filter((s) => s >= 0 && s <= L).sort((a, b) => a - b);
  const levels: Level[] = [], step = even ? Infinity : quay ? 1.4 : detail === 2 ? 2.6 : 1.1, least = quay ? 26 : 2.4;
  for (let i = 0; i + 1 < marks.length; i++) {
    const [A, B] = [marks[i], marks[i + 1]], zone = zones.find((z) => Math.abs((A + B) / 2 - z.s) < z.r - 0.01);
    if (B - A < 0.05) continue;
    const mean = (a: number, b: number) => { let sum = 0, high = -Infinity; const m = Math.max(2, Math.ceil((b - a) / 1.5)); for (let k = 0; k <= m; k++) { const y = top(a + (b - a) * k / m); sum += y / (m + 1); high = Math.max(high, y); } return quay ? high : sum; };
    if (zone) { levels.push({ a: A, b: B, y: mean(A, B), gate: zone.g }); continue; }
    let a = A, lo = top(A), hi = lo;
    const housed = under.some(([a, b]) => A > a - 0.01 && B < b + 0.01) || undefined, add = (b: number) => { levels.push({ a, b, y: mean(a, b), ...(housed && { under: true }) }); a = b; lo = hi = top(b); };
    for (let s = A + 0.75; s < B; s += 0.75) { const y = top(s); lo = Math.min(lo, y); hi = Math.max(hi, y); if ((hi - lo > step || s - a > 45) && s - a >= least && B - s >= least * 0.6) add(s); }
    add(B);
  }
  return { wall, path, side, off, land, levels, top, out, even };
}

/** Odd stones on a face, a little proud of it, so that a long wall is no board. */
function oddStones(kit: MeshKit, at: (u: number, y: number, d: number) => V3, len: number, y0: number, y1: number, out: V3, seed: number, share = 0.05) {
  if (STONE.laid) return;
  const n = Math.min(60, Math.round(len * (y1 - y0) * share));
  for (let i = 0; i < n; i++) {
    const w = 0.45 + chance(seed + i, 3) * 0.7, h = 0.26 + chance(seed + i, 4) * 0.26, u = chance(seed + i, 1) * (len - w), y = y0 + chance(seed + i, 2) * (y1 - y0 - h);
    if (u < 0 || y1 - y0 < h) continue;
    kit.material = STONE.odd[chance(seed + i, 5) < 0.6 ? 0 : 1];
    kit.quad(at(u, y, 0.035), at(u + w, y, 0.035), at(u + w, y + h, 0.035), at(u, y + h, 0.035), out);
  }
}
/** Dressed stones up a corner, long and short in turn; `at(u, y)`: u along either side of it. */
function quoins(kit: MeshKit, sides: { at: (u: number, y: number) => V3; out: V3 }[], y0: number, y1: number, high = 0.52) {
  if (STONE.turns) return;
  const n = Math.floor((y1 - y0) / high);
  kit.material = STONE.dressed;
  for (let i = 0; i < n; i++) for (const [k, { at, out }] of sides.entries()) {
    const w = (i + k) % 2 ? 0.46 : 0.86, a = y0 + i * high + 0.02, b = a + high - 0.05;
    if (STONE.laid) block(kit, (u, y, d) => at(u, y).addScaledVector(out, d - 0.03), out, 0, w, a, b + 0.02, 0.06);
    else kit.quad(at(0, a), at(w, a), at(w, b), at(0, b), out);
  }
}

// Elsden, Ms. 3377-41, castle/survey.json. The snapshot keeps the survey
// order (from the east on the south wall, from the south on the west).
function splays(c: Course) {
  const { wall, path, land } = c, west = wall.id === 'castle-court-west';
  const widths = west ? [1.2, 1.4] : [1.4, 1.35, 1.25, 1.2];
  return (wall.loops ?? []).map((p, i) => {
    const { s } = path.nearest(p), y = Math.max(land(s, 0), land(s, -wall.thick)) + 1.15;
    return { s, y, inner: (widths[i] ?? 1.3) / 2, outer: west ? .225 : .275 };
  });
}

/** One level length of the town's wall; `prev`, `next`: the levels beside it (none: the wall ends there). */
function stretch(kit: MeshKit, c: Course, it: Level, prev: number, next: number, detail: Detail, year: number) {
  const { wall, off, land, path, out, even } = c, t = wall.thick, y = it.y, teeth = wall.teeth && !it.under, ruin = !wall.teeth && !even && wall.kind === 'town', Y = (s: number) => even ? c.top(s) : y, at = (s: number, h: number, d: number) => { const [x, z] = off(s, d); return v3(x, h, z); };
  const profile = profileOf(wall), { thick } = profile;
  const crest = teeth ? y + crestHeight(profile, detail) : y, ss = path.cuts(it.a, it.b, ruin && detail < 2 ? 2.6 : [7, 14, 60][detail]);
  // Split the two skins independently. A loophole can straddle a bend
  // or a mesh subdivision. Keep the original cuts for the battlements.
  const loops = !detail && wall.loops?.length ? splays(c).sort((a, b) => a.s - b.s) : [];
  // a ruin's top crumbles, the same at every detail
  const worn = (s: number) => ruin && detail < 2 ? (chance(Math.round(s / 4), 7) + chance(Math.round(s), 9)) * 0.7 : 0;
  for (let i = 0; i + 1 < ss.length; i++) {
    const [a, b] = [ss[i], ss[i + 1]], m = (a + b) / 2, o = out(m), back = o.clone().negate(), foot = (s: number, d: number) => Math.min(land(s, d), land(s, d + Math.sign(d + t / 2) * 1.5), y - 0.5) - 1, low = (s: number) => Math.min(land(s, 0) + 0.9, y - 0.6);
    const [fa, fb, la, lb, ya, yb] = [foot(a, 0), foot(b, 0), low(a), low(b), Y(a) + crest - y - worn(a), Y(b) + crest - y - worn(b)];
    const openings = loops.length ? loops.filter(l => l.s + l.inner > a && l.s - l.inner < b) : loops;
    const skin = (d: number, l: number, r: number, u: number, v: number) => {
      if (!openings.length) return kit.quad(at(a, l, d), at(b, r, d), at(b, v, d), at(a, u, d), d ? back : o);
      const strip = (p: number, q: number, bottom?: number, top?: number) => {
        if (q <= p) return;
        const along = (s: number, y0: number, y1: number) => y0 + (y1 - y0) * (s - a) / (b - a);
        kit.quad(at(p, bottom ?? along(p, l, r), d), at(q, bottom ?? along(q, l, r), d),
          at(q, top ?? along(q, u, v), d), at(p, top ?? along(p, u, v), d), d ? back : o);
      };
      let end = a;
      for (const { s, y, inner, outer } of openings) {
        const w = d ? inner : outer, p = Math.max(a, s - w), q = Math.min(b, s + w);
        if (q <= p) continue;
        strip(end, p); strip(p, q, undefined, y); strip(p, q, y + (d ? 1.9 : 1.35));
        end = q;
      }
      strip(end, b);
    };
    if (detail === 2) { kit.material = STONE.face; kit.quad(at(a, fa, 0), at(b, fb, 0), at(b, yb, 0), at(a, ya, 0), o); }
    else {
      kit.material = STONE.low; kit.quad(at(a, fa, 0.16), at(b, fb, 0.16), at(b, lb, 0.16), at(a, la, 0.16), o); kit.quad(at(a, la, 0.16), at(b, lb, 0.16), at(b, lb + 0.16, 0), at(a, la + 0.16, 0), UP);
      kit.material = STONE.face; skin(0, la, lb, ya, yb);
    }
    kit.material = STONE.face; skin(-t, foot(a, -t), foot(b, -t), Y(a) - worn(a), Y(b) - worn(b));
    if (teeth) {
      kit.material = STONE.walk; kit.quad(at(a, y, -t), at(b, y, -t), at(b, y, -thick), at(a, y, -thick), UP);
      kit.material = STONE.crest; kit.quad(at(a, y, -thick), at(b, y, -thick), at(b, crest, -thick), at(a, crest, -thick), back);
      kit.quad(at(a, crest, -thick), at(b, crest, -thick), at(b, crest, 0), at(a, crest, 0), UP);
      if (detail < 2) battlements(kit, off(a, 0), off(b, 0), o, crest, detail, year, wornOf(wall, year), profile);
      if (profile.inner && detail < 2) {
        // Low parapet on the yard side. Its thickness is inferred. Leave the corner by the door open.
        const start = Math.max(a, 1.8), end = Math.min(b, path.length - 1.8);
        if (end > start) {
          const inside = -t + 0.22, h = y + profile.inner;
          kit.quad(at(start, y, -t), at(end, y, -t), at(end, h, -t), at(start, h, -t), back);
          kit.quad(at(start, y, inside), at(end, y, inside), at(end, h, inside), at(start, h, inside), o);
          kit.quad(at(start, h, -t), at(end, h, -t), at(end, h, inside), at(start, h, inside), UP);
          for (const [s, sign] of [[start, -1], [end, 1]]) {
            if (s !== 1.8 && s !== path.length - 1.8) continue;
            const p = path.spot(s);
            kit.quad(at(s, y, -t), at(s, y, inside), at(s, h, inside), at(s, h, -t), v3(sign*p.tx, 0, sign*p.tz));
          }
        }
      }
    } else { kit.material = ruin ? STONE.low : even ? STONE.crest : STONE.dressed; kit.quad(at(a, Y(a) - worn(a), -t), at(b, Y(b) - worn(b), -t), at(b, yb, 0), at(a, ya, 0), UP); }
    if (detail === 0 && !openings.length) {
      const len = b - a, face = (u: number, h: number, d: number) => at(a + u, h, d);
      oddStones(kit, face, len, Math.max(la, lb) + 0.25, Math.min(ya, yb) - 0.2, o, Math.round(a * 7) + wall.line.length * 131);
      oddStones(kit, (u, h, d) => at(a + u, h, -t - d), len, Math.max(land(a, -t), land(b, -t)) + 0.2, y - worn(a) - worn(b) - 0.2, back, Math.round(a * 7) + 911, 0.03);
    }
  }
  // where it steps down, or ends, the end of it is seen; on the lower side a few steps lead up its walk
  for (const [s, beside, way] of [[it.a, prev, -1], [it.b, next, 1]] as const) {
    if (even ? beside !== -Infinity : beside >= y - 0.01) continue;
    const p = path.spot(clamp(s, 0.03, path.length - 0.03)), o = v3(p.tx * way, 0, p.tz * way), low = beside === -Infinity ? Math.min(land(s, 0), land(s, -t)) - 1 : beside;
    kit.material = STONE.face; kit.quad(at(s, low, -t), at(s, low, 0), at(s, Y(s) - worn(s), 0), at(s, Y(s) - worn(s), -t), o);
    if (!teeth) continue;
    kit.material = STONE.crest; kit.quad(at(s, y, -thick), at(s, y, 0), at(s, crest, 0), at(s, crest, -thick), o);
    const rise = y - low, n = Math.ceil(rise / 0.27) - 1;
    if (detail || beside === -Infinity || rise > 3.2) continue;
    kit.material = STONE.walk;
    for (let k = 0; k < n; k++) { const h = low + rise * (n - k) / (n + 1), s0 = s + way * k * 0.29, s1 = s + way * (k + 1) * 0.29, e = -thick; kit.quad(at(s0, h, -t), at(s1, h, -t), at(s1, h, e), at(s0, h, e), UP); kit.quad(at(s1, h - rise / (n + 1), -t), at(s1, h - rise / (n + 1), e), at(s1, h, e), at(s1, h, -t), o); kit.quad(at(s0, low, -t), at(s1, low, -t), at(s1, h, -t), at(s0, h, -t), out(s).negate()); }
  }
  if (detail === 0) for (const v of path.at) {
    if (v < it.a - 0.01 || v >= it.b - 0.01 || (v === 0 && !path.loop) || v > path.length - 0.01) continue;
    const [p, q] = [path.spot(v - 0.3), path.spot(v + 0.3)], bend = p.tx * q.tz - p.tz * q.tx;
    // only where the corner stands out
    if (Math.abs(bend) < 0.55 || bend * c.side > 0) continue;
    quoins(kit, [-1, 1].map((w) => ({ at: (u: number, h: number) => at(v + w * u, h, 0.03), out: out(v + w * 0.4) })), land(v, 0) + 1.1, crest);
  }
}

/** The plan of a tower: u along the wall, d out of its middle. */
function towerPlan(t: Tower, thick: number, onWall: boolean, detail: Detail): Plan {
  const h = t.size / 2;
  if (t.shape === 'round') return ngon(0, 0, h, [18, 12, 8][detail]);
  if (t.shape === 'half') { const n = [9, 7, 5][detail]; return [[h, -thick / 2 + 0.32], ...Array.from({ length: n + 1 }, (_, i): [number, number] => { const a = Math.PI * i / n; return [Math.cos(a) * h, thick / 2 + Math.sin(a) * h]; }), [-h, -thick / 2 + 0.32]]; }
  // standing on the wall it comes out of its outer face; its back stays within the wall, plinth and all
  const move = onWall ? h - thick / 2 + 0.32 : 0;
  if (t.shape === 'five') return [[-h, move - h], [h, move - h], [h, move + h * 0.45], [0, move + h * 1.25], [-h, move + h * 0.45]];
  return [[-h, move - h], [h, move - h], [h, move + h], [-h, move + h]];
}
/** A tower from its foot to its teeth, round any convex plan on the land; `top`: its platform. */
export function standTower(kit: MeshKit, plan: Plan, top: number, ground: Ground, detail: Detail, year: number, o: { anto?: boolean; finish?: Tower['finish']; front?: V3; teeth?: boolean; door?: number; round?: boolean; walk?: string; worn?: number; profile?: typeof ordinary } = {}) {
  const { front, teeth = true, door, round = false, profile = ordinary } = o, land = plan.map(([x, z]) => ground(x, z)), low = Math.min(...land), high = Math.max(...land), crest = top + (teeth ? crestHeight(profile, detail) : 0.25), spread = detail === 2 || o.finish || o.anto ? 0 : 0.28;
  const knee = Math.min(Math.max(low + 1, Math.min(high + 0.5, low + 2.6)), top - 1);
  if (spread) { kit.material = STONE.low; swept(kit, plan, [[spread, low - 1.6], [spread, knee], [0, knee + 0.4]], false); }
  // Anto has reused blocks at its foot and pale quoins above them (Temudo & Silva, figs. 6, 9).
  if (o.anto) { kit.material = STONE.low; swept(kit, plan, [[0, low - 1.6], [0, knee]], false); }
  kit.material = STONE.face; swept(kit, plan, [[0, spread || o.anto ? knee : low - 1.6], [0, crest]], false);
  // The two visible tops at the laboratory have different silhouettes. Only the rim is measured.
  const deck = o.finish === 'open' ? crest - 1.3 : top;
  if (o.finish === 'cap') {
    kit.material = STONE.crest; swept(kit, plan, [[0, crest]] as Profile);
  } else {
    kit.material = STONE.crest; swept(kit, plan, [[0, crest], [-profile.thick, crest], [-profile.thick, deck]], false);
    kit.material = o.walk ?? STONE.walk; swept(kit, plan, [[-profile.thick, deck]] as Profile);
  }
  if (detail === 2) return;
  edges(plan, (p, q, out, i) => {
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / len, uz = (q[1] - p[1]) / len, at = (u: number, y: number, d: number) => v3(p[0] + ux * u + out.x * d, y, p[1] + uz * u + out.z * d);
    if (teeth) { kit.material = STONE.crest; battlements(kit, p, q, out, crest, detail, year, o.worn ?? 0, profile); }
    if (detail) return;
    oddStones(kit, at, len, knee + 0.6, crest - 0.2, out, i * 37 + Math.round(p[0] * 3 + p[1] * 5));
    const f = facade(kit, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, out.x, out.z), facing = front ? out.dot(front) : 1;
    if (o.finish) return;
    if (o.anto) {
      // The positions of the two tiers are approximate. The broad upper windows belong to the house.
      const west = out.x < -0.8;
      if (west || Math.abs(out.z) > 0.8) {
        for (const [y, h] of [[top - 5.2, 1.25], [top - 2.45, 0.82]]) {
          if (y < high + 0.25) continue;
          for (const u of west ? [-1.12, 1.12] : [0]) {
            kit.material = STONE.dressed; f.panel(u - 0.26, u + 0.26, y - 0.18, y + h + 0.18, 0.025);
            kit.material = 'dark'; f.panel(u - 0.065, u + 0.065, y, y + h, 0.045);
          }
        }
      }
      if (year >= 1450 && out.x > 0.8) {
        // The prior was living here before the 1514 deed. Keep the nineteenth-century pair for later.
        const window = { u: 0, half: 0.43, y0: top - 3.6, spring: top - 2.4, rise: 0.63 };
        kit.material = STONE.dressed; f.surround(window, 0.18, 0.09, 8);
        kit.material = 'dark'; f.fill(window, 0.025, 8);
      }
      return;
    }
    // slits to the field and along the wall; the door on to the walk
    if (top - high > 5 && facing > (round ? 0.94 : -0.1)) for (const k of round || len < 7 ? [0] : [-0.22, 0.22]) { const y = high + (top - high) * (facing > 0.9 ? 0.55 : 0.7); kit.material = STONE.dressed; f.panel(k * len - 0.3, k * len + 0.3, y - 0.25, y + 1.35, 0.03); kit.material = 'dark'; f.panel(k * len - 0.07, k * len + 0.07, y, y + 1.1, 0.05); }
    if (!round && door !== undefined && Math.abs(facing) < 0.3 && top - door > 2.4) { kit.material = STONE.dressed; const u = f.at(1, 0, 0).sub(f.at(0, 0, 0)).dot(front!) * -(len / 2 - 1.3); f.panel(u - 0.62, u + 0.62, door, door + 2.2, 0.05); kit.material = 'door'; f.panel(u - 0.42, u + 0.42, door, door + 1.95, 0.08); }
  });
  if (detail === 0 && !round) plan.forEach((p, i) => {
    const q = plan[(i + 1) % plan.length], r = plan[(i + plan.length - 1) % plan.length], mid = plan.reduce((m, e) => [m[0] + e[0] / plan.length, m[1] + e[1] / plan.length], [0, 0]);
    quoins(kit, [q, r].map((e) => { const l = Math.hypot(e[0] - p[0], e[1] - p[1]), ux = (e[0] - p[0]) / l, uz = (e[1] - p[1]) / l, s = Math.sign((mid[0] - p[0]) * -uz + (mid[1] - p[1]) * ux), out = v3(uz * s, 0, -ux * s); return { out, at: (u: number, y: number) => v3(p[0] + ux * u + out.x * 0.045, y, p[1] + uz * u + out.z * 0.045) }; }), knee + 0.5, crest);
  });
}
function towerOn(kit: MeshKit, c: Course, t: Tower, ground: Ground, detail: Detail, year: number) {
  const { s, away } = c.path.nearest(t.at), o = c.out(s), onWall = away < c.wall.thick + 1, q = c.path.spot(s);
  const [x, z] = onWall && t.shape !== 'round' ? [q.x, q.z] : t.at, plan = t.outline?.map(([a, b]): [number, number] => [a, b]) ?? towerPlan(t, c.wall.thick, onWall, detail).map(([u, d]): [number, number] => [x + o.z * u + o.x * d, z - o.x * u + o.z * d]);
  const wall = c.top(s), top = t.level ?? Math.max(wall + t.up, Math.max(...plan.map((p) => ground(...p))) + 3), teeth = t.teeth ?? (c.wall.teeth && !t.roof);
  asTower(year, () => standTower(kit, plan, top, ground, detail, year, { anto: t.id === 'anto', finish: t.id === 'mirante' && t.roof ? 'solid' : t.finish, front: o, teeth, door: away < c.wall.thick + 4 && !c.levels.find((l) => s <= l.b)?.under ? c.levels.find((l) => s <= l.b)?.y ?? wall : undefined, round: t.shape === 'round' || t.shape === 'half', profile: profileOf(c.wall), worn: wornOf(c.wall, year) }), t.id);
  if (t.id === 'mirante' && t.roof) {
    // Municipal trail no. 3 and the DGT roof cluster. The lookout has a small tiled cap.
    if (!detail) edges(plan, (p, q, normal) => {
      const f = facade(kit, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, normal.x, normal.z);
      // Couraça de Lisboa, August 2025, photo 09. Only the street
      // face shows the tall square-headed light and projecting grille.
      if (year===2026 && normal.z<-.9) {
        const sill=top-2.37, head=top-.18;
        kit.material='white';
        f.block(-.96,.96,sill-.12,head+.13,0,.065);
        kit.material='stoneAnca';
        f.block(-1.02,1.02,head+.09,head+.17,.06,.14);
        f.block(-.98,.98,sill-.11,sill,.06,.16);
        kit.material='dark';
        f.panel(-.78,.78,sill,head,.075);
        kit.material='iron';
        for(let i=-2;i<=2;i++) f.block(.32*i-.018,.32*i+.018,sill,head,.12,.16);
        for(const y of [sill+.09,sill+.75,head-.62,head-.09])
          f.block(-.81,.81,y-.018,y+.018,.10,.14);
        return;
      }
      const light = { u: 0, half: 0.37, y0: top - 2.22, spring: top - 1.05, rise: 0.4 };
      kit.material = 'stone'; f.surround(light, 0.14, 0.11, 8);
      kit.material = 'dark'; f.fill(light, 0.03, 8);
      kit.material = 'iron';
      for (const u of [-0.22, 0, 0.22]) f.block(u - 0.022, u + 0.022, light.y0, light.spring + 0.27, 0.045, 0.085);
    });
    kit.material = 'tileOld';
    swept(kit, plan, [[0, top + 0.22], [0.16, top + 0.22], [0.16, top + 0.34], [0, top + 0.39]], false);
    const apex = v3(t.at[0], top + 1.78, t.at[1]);
    edges(plan, (p, q) => kit.tri(v3(p[0], top + 0.39, p[1]), v3(q[0], top + 0.39, q[1]), apex, UP));
    return;
  }
  if (t.roof) { kit.material = 'tileOld'; const r = t.size / 2, y = top + 0.25; swept(kit, plan, [[0, y - 0.05], [0.35, y - 0.05], [0.35, y + 0.06], [-r * 0.94, y + r * 0.5]]); }
}

/** Where a gate stands and looks: a line's small jog at it turns neither. */
function gateSpot(c: Course, it: Level) {
  const s = (it.a + it.b) / 2, r = (it.b - it.a) / 2, [a, b, p, q] = [s - r - 2.5, s + r + 2.5, s - r, s + r].map((v) => c.path.spot(v)), l = Math.hypot(b.x - a.x, b.z - a.z);
  return { o: v3(-(b.z - a.z) / l * c.side, 0, (b.x - a.x) / l * c.side), x: (p.x + q.x) / 2, z: (p.z + q.z) / 2 };
}
function almedinaFace(c: Course, it: Level) {
  const spot = gateSpot(c, it), t = c.wall.thick, out = 7.4, real = stands(...it.gate!.at), T = real ? TOWER.deep : out + Math.max(t, 2.4), o = real ? TOWER.out : spot.o, x = real ? TOWER.x + o.x * T / 2 - o.z * 0.85 : spot.x + o.x * (t / 2 + out), z = real ? TOWER.z + o.z * T / 2 + o.x * 0.85 : spot.z + o.z * (t / 2 + out);
  return { o, x, z, T };
}
function gateFace(c: Course, it: Level) {
  const { o, ...mid } = gateSpot(c, it), t = c.wall.thick, garden = c.wall.kind === 'garden', out = it.gate?.gatehouse ? 1 : c.wall.crown ? 0.02 : garden ? 0.12 : c.even ? 0.03 : 0.35, T = it.gate?.gatehouse || c.wall.crown ? t + 2 * out : garden ? t + 0.24 : c.even ? t + 0.06 : Math.max(t, 2.2) + out + 0.15, x = mid.x + o.x * (t / 2 + out), z = mid.z + o.z * (t / 2 + out);
  return { o, x, z, T, out, t, garden };
}

/** The outside jamb, using the same wall course and the same offset as the drawn arch. */
export function gateJambs(wall: Wall, ground: Ground, year: number) {
  const c = courseOf(wall, ground, 0, year);
  return c.levels.flatMap((it) => {
    const g = it.gate;
    if (!g || g.arch === 'open') return [];
    const tower = isAlmedina(g, year), { o, x, z } = tower ? almedinaFace(c, it) : gateFace(c, it);
    const u = tower ? 2.45 : g.width / 2 + (g.towers ? 0.32 : 0.85);
    return [{ id: g.id, x: x + o.z * u, z: z - o.x * u, nx: o.x, nz: o.z }];
  });
}

/** A gate in its wall: a stout block with a real way through it, its arch dressed, leaves of wood standing open. */
function gateBlock(kit: MeshKit, c: Course, it: Level, ground: Ground, detail: Detail, year: number) {
  const g = it.gate!, { o, x, z, T, out, t, garden } = gateFace(c, it), front = facade(kit, x, z, o.x, o.z), back = facade(kit, x - o.x * T, z - o.z * T, -o.x, -o.z);
  if (g.arch === 'open') {
    // the wall's two ends, each closed by a stone pier a little higher than it
    for (const k of [-1, 1]) {
      const a = k * g.width / 2, b = k * (reach(g, year) + 0.1), p = front.at(b, 0, -T / 2), y = c.top(c.path.nearest([p.x, p.z]).s) + 0.2, low = Math.min(...[[a, 0], [b, 0], [a, -T], [b, -T]].map(([u, d]) => { const q = front.at(u, 0, d); return ground(q.x, q.z); })) - 1;
      kit.material = STONE.side; front.block(Math.min(a, b), Math.max(a, b), low, y, -T, 0); back.panel(-Math.max(a, b), -Math.min(a, b), low, y, 0);
    }
    return;
  }
  const horta = g.id === 'horta-velha-norte' || g.id.startsWith('horta-ribela-');
  const W = reach(g, year), face = horta ? 'wallDressed' : c.wall.crown && c.wall.face ? c.wall.face : garden && year >= 1500 ? 'white' : STONE.face, n = [14, 8, 4][detail], here = (u: number, d: number) => { const p = front.at(u, 0, d); return ground(p.x, p.z); }, lands = [0, -T / 2, -T].flatMap((d) => [-g.width / 2, 0, g.width / 2].map((u) => here(u, d)));
  const profile = profileOf(c.wall);
  const floor = Math.max(...lands), foot = Math.min(...lands, here(-W, 0), here(W, 0)) - 1.5, top = Math.max(it.y + (g.gatehouse ? 2.7 : garden || c.wall.level !== undefined ? 0 : 0.6), floor + g.height + (garden ? 0.55 : c.even ? 0.4 : 1.5)), crest = top + (c.wall.teeth ? crestHeight(profile, detail) : 0);
  // the top of a wall with a line of its own runs on over its gate
  const over = [-W, W].map((u) => { if (c.wall.crown) { const p = front.at(u, 0, -T / 2); return c.top(c.path.nearest([p.x, p.z]).s) - roundRise(c.wall.thick); } if (!c.even || garden) return top; const p = front.at(u, 0, -T / 2); return Math.max(floor + g.height * 0.6, c.top(c.path.nearest([p.x, p.z]).s)); });
  const hole = archHole(g.arch, g.width / 2, g.height, floor, foot, n, 0, g.rise), rear = hole.map(([u, y]): [number, number] => [-u, y]).reverse();
  kit.material = face; pierced(front, -W, W, over[0] + crest - top, over[1] + crest - top, hole); pierced(back, -W, W, over[1], over[0], rear);
  kit.material = STONE.side; reveal(front, hole, 0, -T);
  kit.material = face;
  for (const k of [-1, 1]) { const w = v3(o.z * k, 0, -o.x * k); const h = over[k < 0 ? 0 : 1]; kit.quad(front.at(k * W, foot, 0), front.at(k * W, foot, -T), front.at(k * W, h, -T), front.at(k * W, h, 0), w); if (crest > top) kit.quad(front.at(k * W, top, 0), front.at(k * W, top, -profile.thick), front.at(k * W, crest, -profile.thick), front.at(k * W, crest, 0), w); }
  const flat = (y: number, d0: number, d1: number) => kit.quad(front.at(-W, y, d0), front.at(W, y, d0), front.at(W, y, d1), front.at(-W, y, d1), UP);
  kit.material = garden ? STONE.dressed : c.even ? STONE.crest : STONE.walk; if (c.wall.crown) { const m = c.path.nearest(g.at).s; roundTop(kit, c, face, c.top, m - W, m + W, detail, true); } else if (c.even) kit.quad(front.at(-W, over[0], -T), front.at(W, over[1], -T), front.at(W, over[1], 0), front.at(-W, over[0], 0), UP); else flat(top, -T, crest > top ? -profile.thick : 0);
  if (crest > top) {
    kit.material = STONE.crest; flat(crest, -profile.thick, 0); kit.quad(front.at(-W, top, -profile.thick), front.at(W, top, -profile.thick), front.at(W, crest, -profile.thick), front.at(-W, crest, -profile.thick), o.clone().negate());
    const [p, q] = [front.at(-W, 0, 0), front.at(W, 0, 0)];
    if (detail < 2) battlements(kit, [p.x, p.z], [q.x, q.z], o, crest, detail, year, wornOf(c.wall, year), profile);
  }
  if (detail < 2) {
    const postern = g.id === 'porta-da-traicao';
    if (horta) {
      kit.material = 'wallCrest';
      front.block(-W - .08, W + .08, top, top + .14, -T - .07, .07);
    }
    const tones = horta ? ['wallQuoin','stoneOld'] : g.arch === 'horseshoe' && !postern ? [STONE.dressed, 'stoneDark'] : [STONE.dressed];
    for (const [f, h] of [[front, hole], [back, rear]] as const) drawVoussoirs(f, h, postern ? 0.27 : garden ? 0.3 : 0.55, 0.07, tones, postern || horta);
    if (postern && year >= 1625) {
      // Magne, reproduced by Alarcão 2021 fig. 3. A single light in the plain head of the postern.
      const window = { u: 0, half: 0.205, y0: floor + 3.95, spring: floor + 4.57, rise: 0.24 };
      for (const f of [front, back]) {
        kit.material = STONE.dressed; f.surround(window, 0.12, 0.085, 8);
        kit.material = 'dark'; f.fill(window, 0.025, 8);
      }
    }
    if (detail === 0 && !postern && g.arch === 'horseshoe') { const a = g.width / 2 + 0.95, y = floor + g.height + 0.8; kit.material = STONE.dressed; front.block(-a, a, y, y + 0.2, 0, 0.1); for (const k of [-1, 1]) front.block(Math.min(k * a, k * (a - 0.2)), Math.max(k * a, k * (a - 0.2)), floor + g.height * 0.55, y, 0, 0.1); }
  }
  if (g.gatehouse) {
    // Belcouce, lease of 1520. Return the parapet around the elevated platform.
    // The width, depth and two slits are conjectural. Keep the whole vault open.
    const corners = [[-W, 0], [-W, -T], [W, -T], [W, 0]];
    for (let i = 1; i < corners.length; i++) {
      const [a, b] = [corners[i - 1], corners[i]].map(([u, d]) => front.at(u, 0, d));
      const normal = i === 2 ? back.out : v3(o.z * (i - 2), 0, -o.x * (i - 2));
      const edge = facade(kit, (a.x + b.x) / 2, (a.z + b.z) / 2, normal.x, normal.z);
      const half = a.distanceTo(b) / 2 - (i === 2 ? 0 : profile.thick);
      kit.material = STONE.crest; edge.block(-half, half, top, crest, -profile.thick, 0);
      if (detail < 2) battlements(kit, [a.x, a.z], [b.x, b.z], normal, crest, detail, year, 0);
    }
    if (!detail) for (const f of [front, back]) {
      for (const u of [-1.22, 1.22]) {
        kit.material = STONE.dressed; f.panel(u - 0.25, u + 0.25, top - 2.5, top - 1.03, 0.03);
        kit.material = 'dark'; f.panel(u - 0.07, u + 0.07, top - 2.35, top - 1.18, 0.05);
      }
      for (const sign of [-1, 1]) quoins(kit, [{ at: (u, y) => f.at(sign * (W - u), y, 0.05), out: f.out }], floor - 1, top);
    }
  }
  if (detail === 0 && !garden && g.leaves !== false) {
    kit.material = 'door';
    const w = g.width / 2 - 0.04, high = floor + g.height * (g.arch === 'flat' as string ? 0.98 : 0.62);
    for (const k of [-1, 1]) {
      const d0 = -T * .42, d1 = Math.max(d0 - g.width / 2, -T + .1), u = k * (w - .12);
      // The northern approaches fall away sharply within the reveals.
      // Keep the leaves against the jambs down to the actual ground.
      const bottom = g.id === 'porta-nova' || g.id === 'porta-dos-cruzios'
        ? Math.min(floor - .4, here(u,d0) - .04, here(u,d1) - .04) : floor - .4;
      kit.quad(front.at(u,bottom,d0),front.at(u,bottom,d1),front.at(u,high,d1),front.at(u,high,d0),v3(-o.z*k,0,o.x*k));
      kit.quad(front.at(u,bottom,d0),front.at(k*w,bottom,d0),front.at(k*w,high,d0),front.at(u,high,d0),o);
    }
  }
  if (g.towers) for (const k of [-1, 1]) {
    const round = g.arch === 'horseshoe' || year < 1150, u = k * (g.width / 2 + g.towers / 2 + 0.55), p = front.at(u, 0, -out - t / 2), plan = towerPlan({ at: [0, 0], shape: round ? 'half' : 'square', size: g.towers, up: 0 }, t, true, detail).map(([a, d]): [number, number] => [p.x + o.z * a + o.x * d, p.z - o.x * a + o.z * d]);
    asTower(year, () => standTower(kit, plan, top + (g.up ?? 1.4), ground, detail, year, { front: o, teeth: c.wall.teeth, round, worn: wornOf(c.wall, year) }));
  }
}

/**
 * The Almedina gate from about 1370 on: a tower 12.5 by 12.8 m set before the old gate, a tall pointed vault leading in under it and the lower
 * arch at its back, askew. Where it stands, how it is turned and how its way runs: today's map (OpenStreetMap: the tower's outline and the covered way). Sizes: the plan and the
 * north side of 1943 with their scale (gaps1-129, 131) and the city's elevations of 2011: the vault 3.8 m wide, its point 11.6 m up. Heights by the laser survey of 2024: the eaves
 * at 52.4, the roof's top at 57.2. (Almeida 2017, figs. 2 and 6, had been read as ten metres wide.) The windowed storey under a roof is of 1541; before it, teeth: a guess.
 * The wall with the relief stands 6.9 m in, 0.7 m to the left of the front's axis, over a flat arch as wide as the way, 5.2 m high: two cameras solved on the photographs of 2017
 * and 2025 and the survey of the end wall (Almeida 2017, fig. 5) agree within 0.1 m. Behind it the way turns to the old gate (ticket 221).
 */
function almedina(kit: MeshKit, c: Course, it: Level, ground: Ground, detail: Detail, year: number) {
  ground = squareGround(ground, year); // it stands on the paving of the square, not on the relief of the app (ticket 1426)
  const { o, x, z, T } = almedinaFace(c, it), front = facade(kit, x, z, o.x, o.z), back = facade(kit, x - o.x * T, z - o.z * T, -o.x, -o.z), W0 = 0.85 - TOWER.wide / 2, W1 = 0.85 + TOWER.wide / 2, n = [14, 8, 4][detail], askew = -2.2 / 8.3 * (T - 1.5);
  const here = (u: number, d: number) => { const p = front.at(u, 0, d); return ground(p.x, p.z); }, lands = [0, -T / 2, -T].flatMap((d) => [-1.5, 0, 1.5].map((u) => here(u - askew * d / T, d))), F = Math.min(...lands.slice(0, 3)), inner = Math.max(...lands.slice(6)), foot = Math.min(...lands, here(W0, 0), here(W1, 0)) - 1.5, house = year >= 1541, eaves = house && stands(...it.gate!.at) ? 52.4 : F + (house ? 21.4 : 18.6);
  const real = stands(...it.gate!.at), vault = archHole('pointed', 1.88, Math.max(11.6, inner - F + 6.5), F, foot, n), gate = archHole(year < 1850 ? 'horseshoe' : 'round', year < 1850 ? 1.27 : 1.42, 4.1 + (inner - F), F, foot, n), rear = gate.map(([u, y]): [number, number] => [-u - askew, y]).reverse(), door = real ? -6.9 : -T + 1.5, lean = real ? -0.7 : askew;
  const low: Plan = real ? [[-1.88, foot], ...Array.from({ length: n + 1 }, (_, i): [number, number] => { const a = (i / n - 0.5) * 2 * 1.215; return [Math.sin(a) * 1.88 / Math.sin(1.215), F + 5.24 - (1 - Math.cos(a)) * 1.28 / (1 - Math.cos(1.215))]; }), [1.88, foot]] : gate;
  const wallTop = house ? eaves - BELT : eaves;
  kit.material = STONE.face; pierced(front, W0, W1, wallTop, wallTop, vault); pierced(back, -W1, -W0, wallTop, wallTop, rear);
  for (const [u, k] of [[W0, -1], [W1, 1]]) kit.quad(front.at(u, foot, 0), front.at(u, foot, -T), front.at(u, wallTop, -T), front.at(u, wallTop, 0), v3(o.z * k, 0, -o.x * k));
  kit.material = STONE.side;
  for (let i = 0; i + 1 < vault.length; i++) { const [a, b] = [vault[i], vault[i + 1]]; kit.quad(front.at(...a, 0), front.at(...b, 0), front.at(b[0] + lean, b[1], door), front.at(a[0] + lean, a[1], door), front.at(b[1] - a[1], a[0] - b[0], 0).sub(front.at(0, 0, 0))); }
  // the wall across the vault's end, with the old door in it
  const cross = facade(kit, x + o.x * door + o.z * lean, z + o.z * door - o.x * lean, o.x, o.z), m = apexOf(vault), clip: Plan = vault.map(([u, y]) => [u, y]);
  kit.material = 'plaster';
  for (const [edge, line, k] of [[clip.slice(0, m + 1), low.slice(0, apexOf(low) + 1), 0], [clip.slice(m).reverse(), low.slice(apexOf(low)).reverse(), 1]] as [Plan, Plan, number][]) {
    // between the vault's edge and the door's, up to the door's top; over it the rest of the vault
    const side = (y: number) => { let u = edge[0][0]; for (let i = 0; i + 1 < edge.length; i++) if (y >= edge[i][1] && y <= edge[i + 1][1]) { const f = edge[i + 1][1] - edge[i][1]; u = f < 1e-6 ? edge[i][0] : edge[i][0] + (edge[i + 1][0] - edge[i][0]) * (y - edge[i][1]) / f; } return u; };
    for (let i = 0; i + 1 < line.length; i++) kit.quad(cross.at(side(line[i][1]), line[i][1], 0), cross.at(...line[i], 0), cross.at(...line[i + 1], 0), cross.at(side(line[i + 1][1]), line[i + 1][1], 0), o);
    const y0 = line.at(-1)![1], um = line.at(-1)![0], up = edge.filter((p) => p[1] > y0 + 0.01), ring: Plan = [[side(y0), y0], ...up];
    for (let i = 0; i + 1 < ring.length; i++) kit.tri(cross.at(um, y0, 0), cross.at(...ring[i], 0), cross.at(...ring[i + 1], 0), o);
  }
  kit.material = STONE.side;
  if (real) {
    // from the arch under the relief the way goes on, narrower and higher, to the old gate at the back
    const even = (p: Plan): Plan => { const q = p.slice(1, -1), at = [0]; for (let i = 1; i < q.length; i++) at.push(at[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); return [p[0], ...Array.from({ length: n + 1 }, (_, k): [number, number] => { const s = at[at.length - 1] * k / n; let i = 0; while (i < q.length - 2 && s > at[i + 1]) i++; const t = (s - at[i]) / (at[i + 1] - at[i]); return [q[i][0] + (q[i + 1][0] - q[i][0]) * t, q[i][1] + (q[i + 1][1] - q[i][1]) * t]; }), p[p.length - 1]]; };
    const p = even(low), q = even(gate), o0 = front.at(0, 0, 0);
    const steps = [5, 2, 1][detail], on = (i: number, k: number) => { const t = k / steps; return front.at(p[i][0] + lean + (q[i][0] + askew - p[i][0] - lean) * t, p[i][1] + (q[i][1] - p[i][1]) * t, door + (-T - door) * t); };
    for (let k = 0; k < steps; k++) for (let i = 0; i + 1 < p.length; i++) kit.quad(on(i, k), on(i + 1, k), on(i + 1, k + 1), on(i, k + 1), front.at(p[i + 1][1] - p[i][1], p[i][0] - p[i + 1][0], 0).sub(o0));
    if (year >= 1450) almedinaRelief(cross, -RELIEF.wide / 2, F + RELIEF.foot, detail, year);
    if (year < 1850 || year >= 1950) olderStones(cross, -RELIEF.wide / 2, F, detail);
    // the string where the vault springs, along both walls
    if (detail < 2) { kit.material = STONE.dressed; const line = (u: number, d: number) => front.at(u + lean * d / door, F + 8.94, d); for (const s of [-1, 1]) kit.beam(line(s * 1.84, 0.02), line(s * 1.84, door), 0.2, 0.16, UP, [true, true]); }
  } else reveal(cross, low, 0, -1.5);
  if (detail < 2) { drawVoussoirs(front, vault, 0.5, 0.07, [STONE.dressed]); drawVoussoirs(cross, low, 0.4, 0.05, year < 1850 ? [STONE.dressed, 'stoneOld'] : [STONE.dressed]); drawVoussoirs(back, rear, 0.45, 0.06, [STONE.dressed]); }
  if (detail === 0) {
    for (const [u, k] of [[W0, 1], [W1, -1]]) for (const f of [front, back]) { const a = f === front ? u : -u, w = f === front ? k : -k; quoins(kit, [{ at: (e, y) => f.at(a + w * e, y, 0.04), out: f.out }], F + 0.3, house ? wallTop - 0.9 : eaves - 0.4); }
    oddStones(kit, (u, y, d) => front.at(1.9 + u, y, d), W1 - 2.1, F + 1, eaves - 3.4, o, 5); oddStones(kit, (u, y, d) => front.at(W0 + 0.9 + u, y, d), 2, F + 1, eaves - 3.4, o, 77);
    kit.material = 'dark'; front.panel(2.43, 2.57, F + 12.3, F + 13.1, 0.04); // the one loophole, right of the vault: the elevation of 2011 and the plate of the 1930s
  }
  const plan = [[W0, 0], [W1, 0], [W1, -T], [W0, -T]].map(([u, d]): [number, number] => { const p = front.at(u, 0, d); return [p.x, p.z]; });
  if (!house) {
    const crest = eaves + (detail === 2 ? 1.25 : BREAST);
    kit.material = STONE.crest; swept(kit, plan, [[0, eaves], [0, crest], [-PARAPET, crest], [-PARAPET, eaves]], false); kit.material = STONE.walk; swept(kit, plan, [[-PARAPET, eaves]] as Profile);
    kit.material = STONE.crest; if (detail < 2) edges(plan, (p, q, w) => battlements(kit, p, q, w, crest, detail, year, 0));
    return;
  }
  // Open bays before 1870 are a guess, after what the front still showed in the 1930s; when the back was walled up is not known.
  almedinaTop(kit, front, back, W0, W1, T, eaves, detail, year >= 1950 ? 'now' : year >= 1870 ? 'plates' : 'old');
  // the stairs outside are of the first years of the 17th century (the city's leaflet of 2008, cmc-2008-torre-almedina); the house at the side is on the plate of the 1930s, before that a guess
  if (stands(...it.gate!.at) && year >= 1605) almedinaLanding(kit, back, rear, detail, year >= 1870, (f) => drawVoussoirs(f, rear, 0.42, 0.05, ['stoneAnca']));
  if (stands(...it.gate!.at) && year >= 1870) almedinaEast(kit, detail);
}

/** A plain wall that goes with the ground, with a coping: gardens, yards, closes; `street`: what is left of the town's wall under a street, breast-high over it. */
function gardenWall(kit: MeshKit, c: Course, detail: Detail, year: number, from: number, to: number, street = false) {
  const { wall, path, off, land, out } = c, t = wall.thick, at = (s: number, y: number, d: number) => { const [x, z] = off(s, d); return v3(x, y, z); }, face = wall.face ?? (street || wall.holds || wall.thick >= 0.8 ? STONE.face : year < 1500 ? 'rough' : 'white');
  const zones = wall.gates.map((g) => { const s = path.nearest(g.at).s; return [s - reach(g, year), s + reach(g, year)]; }), ss = path.cuts(0, path.length, [4, 8, 24][detail]), marks = [...new Set([...ss.filter((s) => !zones.some(([a, b]) => s > a - 0.4 && s < b + 0.4)), ...zones.flat().filter((s) => s >= 0 && s <= path.length)])].sort((a, b) => a - b);
  const heights = new Map<number, number>();
  const high = (s: number) => {
    const known = heights.get(s);
    if (known !== undefined) return known;
    const y = wall.level !== undefined ? Math.max(c.top(s), land(s, 0) + 0.3) : street ? Math.max(land(s, 0) + wall.height, land(s, -t) + 1) : Math.max(land(s, 0), land(s, -t)) + wall.height;
    heights.set(s, y);
    return y;
  };
  for (let i = 0; i + 1 < marks.length; i++) {
    const [a, b] = [marks[i], marks[i + 1]], m = (a + b) / 2, o = out(m);
    if (m < from || m >= to || zones.some(([p, q]) => m > p && m < q)) continue;
    const wing = (d: number, w: V3) => { kit.material = face; kit.quad(at(a, land(a, d) - 0.8, d), at(b, land(b, d) - 0.8, d), at(b, high(b), d), at(a, high(a), d), w); };
    if (wall.crown) { roundTop(kit, c, face, high, a, b, detail); continue; }
    wing(0, o); wing(-t, o.clone().negate());
    kit.material = STONE.dressed;
    const e = detail < 2 ? 0.07 : 0, h = detail < 2 ? 0.12 : 0;
    kit.quad(at(a, high(a) + h, e), at(b, high(b) + h, e), at(b, high(b) + h, -t - e), at(a, high(a) + h, -t - e), UP);
    if (e) for (const [d, w] of [[e, o], [-t - e, o.clone().negate()]] as [number, V3][]) kit.quad(at(a, high(a) - 0.02, d), at(b, high(b) - 0.02, d), at(b, high(b) + h, d), at(a, high(a) + h, d), w);
    // its underside: from below one saw the sky between the coping and the wall
    if (e) for (const [p, q] of [[e, 0], [-t, -t - e]]) kit.quad(at(a, high(a) - 0.02, p), at(b, high(b) - 0.02, p), at(b, high(b) - 0.02, q), at(a, high(a) - 0.02, q), DOWN);
    for (const [s, k] of [[a, -1], [b, 1]]) if (!path.loop && (s < 0.05 || s > path.length - 0.05)) { const p = path.spot(m); kit.material = face; const w = v3(p.tx * k, 0, p.tz * k), y = high(s) - (e ? 0.02 : 0); kit.quad(at(s, land(s, 0) - 0.8, 0), at(s, land(s, -t) - 0.8, -t), at(s, y, -t), at(s, y, 0), w); if (e) { kit.material = STONE.dressed; kit.quad(at(s, y, e), at(s, y, -t - e), at(s, high(s) + h, -t - e), at(s, high(s) + h, e), w); } }
  }
}

/** What is left of the walls of a fallen house: highest at its corners, here and there nearly down to the ground. */
function brokenWall(kit: MeshKit, c: Course, detail: Detail, from: number, to: number) {
  const { wall, path, off, land, out } = c, t = wall.thick, ss = path.cuts(0, path.length, [0.9, 1.8, 6][detail]), corners = wall.line.map((p) => path.nearest(p).s).slice(1, -1), seed = wall.line[0][0] * 7 + wall.line[0][1];
  const at = (s: number, y: number, d: number) => { const [x, z] = off(s, d); return v3(x, y, z); }, base = (s: number) => Math.max(land(s, 0), land(s, -t));
  const high = (s: number) => { const near = Math.max(0, 1 - Math.min(...corners.map((k) => Math.abs(k - s))) / 3.2), rough = chance(Math.round(s / 0.9), Math.round(seed)); return base(s) + wall.height * Math.min(1, 0.14 + 0.5 * near + 0.36 * rough); };
  for (let i = 0; i + 1 < ss.length; i++) {
    const [a, b] = [ss[i], ss[i + 1]], m = (a + b) / 2, o = out(m), back = o.clone().negate(); if (m < from || m >= to) continue;
    kit.material = wall.face ?? STONE.face;
    for (const [d, w] of [[0, o], [-t, back]] as [number, V3][]) kit.quad(at(a, land(a, d) - 0.6, d), at(b, land(b, d) - 0.6, d), at(b, high(b), d), at(a, high(a), d), w);
    for (const [s, k] of [[a, -1], [b, 1]]) if (s < 0.05 || s > path.length - 0.05) { const p = path.spot(m); kit.quad(at(s, base(s) - 0.6, 0), at(s, base(s) - 0.6, -t), at(s, high(s), -t), at(s, high(s), 0), v3(p.tx * k, 0, p.tz * k)); }
    kit.material = STONE.low; kit.quad(at(a, high(a), 0), at(b, high(b), 0), at(b, high(b), -t), at(a, high(a), -t), UP);
  }
}

const roundRise = (thick: number) => thick * 0.17;
/** A length of rubble wall, plastered like its faces, its top a flat curve: the old water line of Santa Clara (the cut end by Rua Rui Braga Carrington da Costa, photograph of 2025). */
function roundTop(kit: MeshKit, c: Course, face: string, high: (s: number) => number, a: number, b: number, detail: Detail, over = false) {
  const { path, off, land } = c, t = c.wall.thick, rise = roundRise(t), n = detail === 2 ? 2 : 6, low = Math.min(...[a, b].flatMap((s) => [land(s, 0), land(s, -t)])) - 0.8;
  const ring = (s: number) => { const at = (d: number, y: number) => { const [x, z] = off(s, d); return v3(x, y, z); }; return [at(0, low), ...Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return at(-t * u, high(s) - rise * (2 * u - 1) ** 2); }), at(-t, low)]; };
  const p = ring(a), q = ring(b), m = c.out((a + b) / 2), k = path.spot((a + b) / 2), way = v3(k.tx, 0, k.tz);
  kit.material = face;
  for (let i = over ? 1 : 0; i + 1 < p.length - (over ? 1 : 0); i++) kit.quad(p[i], q[i], q[i + 1], p[i + 1], i === 0 ? m : i === p.length - 2 ? m.clone().negate() : v3(m.x * (1 - (2 * i - 1) / n), 1.5, m.z * (1 - (2 * i - 1) / n)).normalize());
  // the little iron door in the end the street cut (the same photograph)
  if (detail < 2 && c.wall.id === 'aqueduto-de-santa-clara-norte' && b > path.length - 0.05) for (const [key, x, y0, y1, d] of [['rust', 0.36, 1.58, 0.29, 0.02], ['doorRed', 0.31, 1.53, 0.34, 0.035], ['white', 0.31, 0.62, 0.5, 0.045], ['white', 0.31, 1.49, 1.38, 0.045]] as const) {
    const g = (u: number, y: number) => { const [X, Z] = off(b, -t / 2 + u); return v3(X + k.tx * d, high(b) - y, Z + k.tz * d); };
    kit.material = key; kit.quad(g(-x, y0), g(x, y0), g(x, y1), g(-x, y1), way);
  }
  kit.material = face;
  for (const [r, s, w] of [[p, a, -1], [q, b, 1]] as const) if (s < 0.05 || s > path.length - 0.05) for (let i = 1; i + 1 < r.length; i++) kit.tri(r[0], r[i], r[i + 1], way.clone().multiplyScalar(w));
}

/**
 * The made ground behind a wall that holds it up: level with its top, then down to the land; where the land is higher it stays level under it (on the land it would come through
 * the drawn one in patches). With a way behind the wall's parapet it is only the strip between the two, and goes down under the way.
 */
function bank(kit: MeshKit, c: Course, detail: Detail, from: number, to: number) {
  const { path, off, land } = c, t = c.wall.thick, ss = path.cuts(0, path.length, [4, 8, 24][detail]), at = (s: number, y: number, d: number) => { const [x, z] = off(s, d); return v3(x, y, z); };
  const { parapet } = c.wall, flat: [number, number][] = parapet === undefined ? [[1.5, 0], [5, 0]] : [[1.6, 0], [3, 0.35]], end = parapet === undefined ? 9 : 5.5;
  // (towards the wall's ends it runs out into the land)
  const row = (s: number) => { const y = c.top(s) - 0.2 - (parapet ?? 0), k = Math.min(1, s / 6, (path.length - s) / 6), up = (d: number) => { const l = land(s, -t - d); return l < y ? l + (y - l) * k : y; }; return [at(s, up(0), -t + 0.05), ...flat.map(([d, low]) => at(s, up(d) - low, -t - d)), at(s, Math.min(y - (parapet === undefined ? 0 : 1.5), land(s, -t - end)) - 0.3, -t - end)]; };
  kit.material = 'earth';
  for (let i = 0; i + 1 < ss.length; i++) { if ((ss[i] + ss[i + 1]) / 2 < from || (ss[i] + ss[i + 1]) / 2 >= to) continue; const [a, b] = [row(ss[i]), row(ss[i + 1])]; for (let k = 0; k < 3; k++) kit.quad(a[k], b[k], b[k + 1], a[k + 1], UP); }
}
/** Half-round buttresses up a wall's outer face, each under a sloping cap a little below the wall's top. */
function buttresses(kit: MeshKit, c: Course, ground: Ground, detail: Detail, from: number, to: number) {
  for (const p of c.wall.buttresses ?? []) {
    const { s } = c.path.nearest(p); if (s < from || s >= to) continue;
    const r = 0.85, o = c.out(s), [x, z] = c.off(s, 0.1), y = c.top(s) - (c.wall.parapet ?? 0) - 0.5, n = [9, 5, 3][detail], turn = Math.atan2(o.z, o.x), ring: Plan = Array.from({ length: n + 1 }, (_, i) => { const a = turn + Math.PI / 2 - Math.PI * i / n; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; }), foot = Math.min(...ring.map(([a, b]) => ground(a, b))) - 0.8;
    if (y - foot < 1.8) continue;
    ring.push([x - o.x * 0.5 + o.z * r, z - o.z * 0.5 - o.x * r]); ring.unshift([x - o.x * 0.5 - o.z * r, z - o.z * 0.5 + o.x * r]);
    kit.material = STONE.face; swept(kit, ring, [[0.12, foot], [0, y - 0.5], [-0.3, y + 0.1]]);
  }
}
/** Loopholes: narrow slits outside, wide splays inside, breast-high over the ground behind the wall. */
function loopholes(kit: MeshKit, c: Course, detail: Detail, from: number, to: number) {
  if (detail === 2) return;
  for (const { s, y, outer, inner } of splays(c)) {
    const t = c.wall.thick; if (s < from || s >= to) continue;
    const o = c.out(s);
    if (!detail) {
      const point = (side: number, d: number, high: boolean) => {
        const [x, z] = c.off(s + side * (d ? inner : outer), d);
        return v3(x, y + (high ? (d ? 1.9 : 1.35) : 0), z);
      };
      kit.material = STONE.side;
      for (const side of [-1, 1]) {
        const a = point(side, 0, false), b = point(side, -t, false);
        kit.quad(a, b, point(side, -t, true), point(side, 0, true), point(-side, 0, false).sub(a));
      }
      for (const top of [true, false]) kit.quad(point(-1, 0, top), point(1, 0, top),
        point(1, -t, top), point(-1, -t, top), top ? DOWN : UP);
      continue;
    }
    for (const [d, w, h, way] of [[0, outer, 1.35, 1], [-t, inner, 1.9, -1]] as const) {
      const [x, z] = c.off(s, d), f = facade(kit, x, z, o.x * way, o.z * way);
      kit.material = 'dark'; f.panel(-w, w, y, y + h, .09);
    }
  }
}

/** A quay, its height over the river of its year and never under the ground behind it: a dressed face down into the water, a coping, stairs down it (at its `gates`, else every ninety metres), from the 1880s an iron rail. */
function quay(kit: MeshKit, c: Course, detail: Detail, year: number, from: number, to: number) {
  const { wall, path, off, land, out } = c;
  // In 1777 the maximum bank height over a whole run puts the coping
  // across the roadway. Step down *inside* the two parapets, keeping
  // the retaining face underneath the archway at every distance.
  let levels = c.levels;
  if (wall.id === 'quay-portagem') {
    const { x, z, deck, width, wall: parapet } = MANUELINE_GATE;
    const crossing = path.nearest([x, z]);
    if (crossing.away < wall.thick) {
      const r = (width - parapet) / 2, l = crossing.s - r, h = crossing.s + r;
      levels = levels.flatMap(it => {
        if (it.b <= l || it.a >= h || it.y <= deck) return [it];
        return [
          { ...it, b: l },
          { a: Math.max(l, it.a), b: Math.min(h, it.b), y: deck },
          { ...it, a: h },
        ].filter(v => v.b > v.a);
      });
    }
  }
  const t = Math.max(0.8, wall.thick), at = (s: number, y: number, d: number) => { const [x, z] = off(s, d); return v3(x, y, z); };
  const stairs = wall.parapet ? [] : wall.gates.length ? wall.gates.map((g) => path.nearest(g.at).s) : Array.from({ length: Math.floor(path.length / 90) }, (_, i) => 45 + i * 90);
  for (const [k, it] of levels.entries()) {
    const y = it.y;
    for (const ss = path.cuts(it.a, it.b, [10, 20, 60][detail]), n = { i: 0 }; n.i + 1 < ss.length; n.i++) {
      const [a, b] = [ss[n.i], ss[n.i + 1]], o = out((a + b) / 2), foot = (s: number) => Math.min(land(s, 0), land(s, 4)) - 2.5;
      if (a < from || a >= to) continue;
      kit.material = STONE.dressed; kit.quad(at(a, foot(a), 0.25), at(b, foot(b), 0.25), at(b, y - 0.32, 0), at(a, y - 0.32, 0), o);
      kit.material = STONE.face; kit.quad(at(a, land(a, -t) - 1, -t), at(b, land(b, -t) - 1, -t), at(b, y, -t), at(a, y, -t), o.clone().negate());
      kit.material = 'base'; kit.quad(at(a, y - 0.32, 0.14), at(b, y - 0.32, 0.14), at(b, y, 0.14), at(a, y, 0.14), o); kit.quad(at(a, y, 0.14), at(b, y, 0.14), at(b, y, -t), at(a, y, -t), UP); if (detail < 2) kit.quad(at(a, y - 0.32, 0.14), at(b, y - 0.32, 0.14), at(b, y - 0.32, 0), at(a, y - 0.32, 0), DOWN);
      if (wall.parapet) {
        // a solid parapet at the outer edge, with a flat stone on top
        const h = y + wall.parapet, side = (d: number, y0: number, y1: number, n: V3) => kit.quad(at(a, y0, d), at(b, y0, d), at(b, y1, d), at(a, y1, d), n), back = o.clone().negate(), top = detail < 2 ? h - 0.12 : h;
        kit.material = STONE.dressed; side(0.02, y, top, o); side(-0.38, y, top, back);
        if (detail < 2) { kit.material = 'base'; side(0.07, top, h, o); side(-0.43, top, h, back); kit.quad(at(a, top, 0.07), at(b, top, 0.07), at(b, top, 0.02), at(a, top, 0.02), DOWN); kit.quad(at(a, top, -0.38), at(b, top, -0.38), at(b, top, -0.43), at(a, top, -0.43), DOWN); }
        kit.quad(at(a, h, 0.07), at(b, h, 0.07), at(b, h, -0.43), at(a, h, -0.43), UP);
        for (const [s, way] of [[it.a, -1], [it.b, 1]] as const) if (Math.abs(s - (way < 0 ? a : b)) < 0.01) { const q = path.spot(clamp(s, 0.03, path.length - 0.03)); kit.material = STONE.dressed; kit.quad(at(s, y, 0.02), at(s, y, -0.38), at(s, h, -0.38), at(s, h, 0.02), v3(q.tx * way, 0, q.tz * way)); }
      }
      // (no railing where a bridge lies close over it)
      else if (year >= 1880 && detail < 2) for (const [c, e] of (wall.under ?? []).reduce<[number, number][]>((free, [p, q]) => free.flatMap(([c, e]): [number, number][] => [[c, Math.min(e, p)], [Math.max(c, q), e]]), [[a, b]])) if (e - c > 0.3) { kit.material = 'iron'; railing(kit, [at(c, y, -0.25), at(e, y, -0.25)], wall.rail ?? 0.95, detail); }
    }
    for (const [s, beside, way] of [[it.a, k ? levels[k - 1].y : -Infinity, -1], [it.b, k + 1 < levels.length ? levels[k + 1].y : -Infinity, 1]] as const) if (beside < y - 0.01 && s >= from && s <= to) { const p = path.spot(clamp(s, 0.03, path.length - 0.03)); kit.material = STONE.dressed; const low = beside === -Infinity ? Math.min(land(s, 0), land(s, 4)) - 2.5 : beside - 0.4; kit.quad(at(s, low, -t), at(s, low, 0.14), at(s, y, 0.14), at(s, y, -t), v3(p.tx * way, 0, p.tz * way)); }
  }
  for (const s of stairs) {
    const it = levels.find((l) => s >= l.a && s < l.b);
    if (!it || s < from || s >= to) continue;
    // along the face, down to the water's edge
    const low = Math.max(land(s, 1.2), Math.min(land(s, 1.2), it.y - 1)) + 0.1, rise = it.y - low, n = Math.max(1, Math.round(rise / (detail ? 0.6 : 0.2))), tread = 0.32 * rise / n / 0.2, wide = 1.7, o = out(s), p = path.spot(s), along = v3(p.tx, 0, p.tz), foot = low - 2.5;
    if (rise < 0.8 || detail === 2) continue;
    kit.material = STONE.dressed;
    for (let i = 0; i < n; i++) { const y = it.y - rise * (i + 1) / n, a = s + i * tread, b = a + tread; kit.quad(at(a, y, 0), at(b, y, 0), at(b, y, wide), at(a, y, wide), UP); kit.quad(at(a, y, 0), at(a, y, wide), at(a, y + rise / n, wide), at(a, y + rise / n, 0), along); kit.quad(at(a, foot, wide), at(b, foot, wide), at(b, y, wide), at(a, y, wide), o); }
    kit.quad(at(s - 1.6, it.y, 0), at(s, it.y, 0), at(s, it.y, wide), at(s - 1.6, it.y, wide), UP); kit.quad(at(s - 1.6, foot, wide), at(s, foot, wide), at(s, it.y, wide), at(s - 1.6, it.y, wide), o); kit.quad(at(s - 1.6, foot, 0), at(s - 1.6, foot, wide), at(s - 1.6, it.y, wide), at(s - 1.6, it.y, 0), along.clone().negate());
  }
}

/** A long wall cut into parts about `long` metres each, for buildWall's `part`: the near ones then can be drawn finer than the far. */
export function wallParts(wall: Wall, long = 160): [number, number][] {
  const { length } = pathOf(wall.line, wall.closed), n = Math.max(1, Math.round(length / long));
  return Array.from({ length: n }, (_, i) => [i ? length * i / n : -Infinity, i + 1 < n ? length * (i + 1) / n : Infinity]);
}
/** The highest top of a wall between two places on its line, m from its start, as buildWall draws it. */
export function wallTops(wall: Wall, ground: Ground, year: number) {
  const { levels, path } = courseOf(wall, ground, 0, year), more = (path.length - pathOf(wall.line, wall.closed).length) / 2;
  return (a: number, b: number) => Math.max(...levels.filter((l) => l.b > a + more + 0.05 && l.a < b + more - 0.05).map((l) => l.y));
}
/**
 * A wall with its towers and gates, in metres from the forum; heights over the sea. Its line runs in the middle of its thickness, its outer face looks
 * away from what it goes round, else down the hill. A town's wall without teeth is a ruin. `part`: only this much of its length (wallParts).
 */
export function buildWall(kit: MeshKit, wall: Wall, ground: Ground, detail: Detail, year: number, part: readonly [number, number] = [-Infinity, Infinity]) {
  // the town's own; the castle, its gates and all other walls stay as they were
  STONE = wall.kind === 'town' && wall.site !== 'castle' ? LAID : PLAIN;
  try { drawWall(kit, wall, ground, detail, year, part); } finally { STONE = PLAIN; }
}
function drawWall(kit: MeshKit, wall: Wall, ground: Ground, detail: Detail, year: number, part: readonly [number, number]) {
  if (wall.line.length < 2) return;
  const c = courseOf(wall, ground, detail, year), [from, to] = part, within = (s: number) => s >= from && s < to;
  if (wall.kind === 'aqueduct') return aqueduct(kit, wall, ground, detail, year, from, to);
  if (wall.kind === 'quay') return quay(kit, c, detail, year, from, to);
  if (wall.holds) bank(kit, c, detail, from, to);
  if (wall.id.startsWith('local/')) return gardenWall(kit, c, detail, year, from, to);
  const remnant = survivingCrest(wall.id, year);
  if (remnant && detail < 2) {
    const s = c.path.nearest(remnant).s;
    if (within(s)) {
      const a = s - 3.25, b = s + 3.25;
      kit.material = STONE.crest;
      battlements(kit, c.off(a, 0), c.off(b, 0), c.out(s), Math.min(c.top(a), c.top(b)) - 0.04, detail, year, 0);
    }
  }
  loopholes(kit, c, detail, from, to);
  buttresses(kit, c, ground, detail, from, to);
  if (wall.dress) dressedWall(kit, c, detail, from, to);
  else if (wall.broken) brokenWall(kit, c, detail, from, to);
  else if (wall.kind === 'garden') gardenWall(kit, c, detail, year, from, to);
  else if (wall.kind === 'town' && !wall.teeth && wall.height < 3.5) gardenWall(kit, c, detail, year, from, to, true);
  else for (const [i, it] of c.levels.entries()) {
    if (it.gate || !within((it.a + it.b) / 2)) continue;
    const n = c.levels.length, beside = (k: number) => c.path.loop ? c.levels[(k + n) % n].y : c.levels[k]?.y ?? -Infinity;
    stretch(kit, c, it, beside(i - 1), beside(i + 1), detail, year);
  }
  for (const it of c.levels) if (it.gate && within((it.a + it.b) / 2)) if (isAlmedina(it.gate, year)) asTower(year, () => almedina(kit, c, it, ground, detail, year)); else if (wall.dress) dressedGate(kit, c, it.gate, detail); else gateBlock(kit, c, it, ground, detail, year);
  for (const t of wall.towers) if (within(c.path.nearest(t.at).s)) { if (t.post) watchPost(kit, c, t, ground, detail, year); else towerOn(kit, c, t, ground, detail, year); }
}
