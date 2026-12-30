import { MeshKit, v3, type V3 } from '../../src/world3d/landmarks/meshKit.ts';
import { cornice, domeProfile, facade, rect, swept, turned, type Facade, type Plan } from '../../src/world3d/landmarks/parts.ts';
import type { Builder, Detail } from './build.ts';
import type { Ground, P, Wall } from './city.ts';
import { chance, clamp, pathOf, type Path } from './wallPath.ts';
import { archHole, pierced, reveal, voussoirs } from './archOpenings.ts';

// The aqueduct of Sao Sebastiao, the Arcos do Jardim. Its line and its openings are its own: every one was measured, none is a step of a pattern.
// Where they are: the light that falls through the arches on the DGT's air photographs of 2007, 2018, 2021, 2023 and 2025 (five suns, one row of arches),
// the line of OpenStreetMap, the DGT's laser heights of the ground; how high: photographs on Wikimedia Commons, that of 1941, Haupt's drawing of 1886.
// A pier is drawn from the middle of one arch to the middle of the next, in rows from the foot up: every ledge steps back, on the faces and in the openings.

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0), TAU = Math.PI * 2;

/** The middle of the wall from its broken end by Sao Bento to the back of the museum's garden, metres from the forum. */
export const AXIS: readonly P[] = [[288, 167.4], [330.7, 229.4], [471.3, 279.3], [502.1, 290.3], [509.4, 293], [535.8, 314.8], [564.8, 334.4]];
/** Where the arch of honour stands on it: along it, m. */
export const HONOUR = [245.6, 254.1] as const;
/** The street goes under it slantwise, due north: each metre towards the town its sides, and those of the little temple on it, stand so much farther west (five photographs solved together). */
export const SLANT = 0.45;
/** An opening: from where to where along the line, and how far under the top of the wall its crown and the feet of its curve are, m. */
export type Span = { a: number; b: number; crown: number; foot: number; slant?: number };
const span = (a: number, b: number, crown: number, foot = 5.6): Span => ({ a, b, crown, foot });
/** Nineteen of the twenty ordinary arches: five on the way down from Sao Bento, wide and low, then fourteen on tall piers. (The twentieth went in 1958; with the arch of honour they were twenty-one.) */
export const SPANS: readonly Span[] = [
  span(2.1, 13, 2.4, 6.7), span(18.3, 28.2, 2.4, 6.6), span(33.3, 42.4, 2.4, 6.2), span(48.3, 57, 2.4, 6.1), span(62.6, 71.8, 2.3),
  span(80.3, 88.3, 2.1), span(94.3, 101, 2.3), span(106, 112.6, 2.4), span(118, 124.6, 2.4), span(130, 136.7, 2.4), span(141.8, 148.6, 1.9), span(153.2, 160.2, 1.9),
  span(164.2, 171.3, 1.9), span(176.1, 183, 2), span(188.1, 194.1, 2.2), span(198.9, 206, 2.1), span(210.9, 216.5, 2.6), span(221.5, 227.1, 2.75), span(232.5, 239, 2.6),
];
/** Before 1570 no arch of honour: a guess, that the older row went on as it came. */
const BEFORE: readonly Span[] = [...SPANS.slice(0, -1), span(234.4, 243.1, 2.5), span(247.4, 254, 2.5)];
/** The last arch, over the lane to the Arco da Traicao: pulled down in 1958. As wide as its neighbour and a pier of some 4 m from it (photographs of about 1935, 1950 and 1955, a watercolour of about 1930). */
const LAST = { at: [286.45, 161.4] as P, half: 4.3, crown: 2.3, foot: 6.4 };

/** the ledges, m under the top: the wall grows stouter below each. The second bears the arches: by Sao Bento, where they are wider, it lies lower */
const LEDGES = [3.8, 5.6, 7.5, 9, 10.7, 12.6], STEP = 0.1;
/** the plastered band of the channel */
const BAND = 1.45;
/** east of this the wall is bare to the top, with grass on it, m along the line */
const BARE = 263;

/** where the channel's lid stands up, m along the line */
const LID = [225, 226.3];

const NEW = 1570, axis = pathOf(AXIS);
/** The openings of a wall that is a piece of this line, along it; null for any other aqueduct. */
export function spansOf(wall: Pick<Wall, 'line' | 'to'>, path: Path = pathOf(wall.line)): (Span & { honour?: true })[] | null {
  const out: (Span & { honour?: true })[] = [], put = (s: Span & { honour?: true }, at: P, half: number) => { const n = path.nearest(at); if (n.away < 1 && n.s - half > -0.5 && n.s + half < path.length + 0.5) out.push({ ...s, a: n.s - half, b: n.s + half }); };
  const old = wall.to !== undefined && wall.to <= NEW;
  for (const s of old ? BEFORE : SPANS) { const p = axis.spot((s.a + s.b) / 2); put(s, [p.x, p.z], (s.b - s.a) / 2); }
  if (!old) { const p = axis.spot((HONOUR[0] + HONOUR[1]) / 2); put({ a: 0, b: 0, crown: -CROWN, foot: 8.8, slant: SLANT, honour: true }, [p.x, p.z], (HONOUR[1] - HONOUR[0]) / 2); }
  put({ a: 0, b: 0, crown: LAST.crown, foot: LAST.foot }, LAST.at, LAST.half);
  return out.length ? out.sort((a, b) => a.a - b.a) : null;
}

type Look = { high: string; low: string; north: string; ledge: string; soffit: string; band: string; ring: string };
const TODAY: Look = { high: 'rubbleGrey', low: 'rubbleWarm', north: 'rubbleDark', ledge: 'lichen', soffit: 'soffit', band: 'limeTan', ring: 'stoneOld' };
const OLDER: Look = { high: 'rubbleWarm', low: 'rubbleWarm', north: 'rubbleGrey', ledge: 'stoneOld', soffit: 'rubbleWarm', band: 'rubbleGrey', ring: 'stoneOld' };
const ROMAN: Look = { high: 'stoneOld', low: 'stoneOld', north: 'stoneOld', ledge: 'stone', soffit: 'stoneOld', band: 'stone', ring: 'stone' };

/** One end of a piece: the arch it comes to, a bend of the wall (the tangent of half the turn; a slant end is one too), or nothing. */
type End = { s: number; arch?: Span & { honour?: true }; bend?: number; free?: true };

/**
 * An aqueduct along a wall's line, `from` … `to` of its length. `level`: the top of its channel over the sea; without one the wall's height over the highest of its ground.
 */
export function aqueduct(kit: MeshKit, wall: Wall, ground: Ground, detail: Detail, year: number, from: number, to: number) {
  const path = pathOf(wall.line), t = wall.thick / 2, land = (s: number) => { const p = path.spot(s); return (ground(p.x + p.nx * t, p.z + p.nz * t) + ground(p.x - p.nx * t, p.z - p.nz * t)) / 2; };
  const known = spansOf(wall, path), top = typeof wall.level === 'number' ? wall.level : Math.max(...path.cuts(0, path.length, 3).map(land)) + wall.height, look = year < 1000 ? ROMAN : year < NEW ? OLDER : TODAY;
  const every: (Span & { honour?: true })[] = known ?? evenly(path, land, top), spans = every.filter((o) => o.b - o.a > 0.8 && top - o.crown - land((o.a + o.b) / 2) > 1.4), honour = spans.find((o) => o.honour);
  const mine = (s: number) => s >= from && s < to;
  // where the wall is cut: at the openings, at the bends, and long closed lengths every dozen metres
  const ends: [End, End][] = [], run = (a: End, b: End) => {
    const bends = path.at.slice(1, -1).filter((s) => s > a.s + 0.05 && s < b.s - 0.05), stops: End[] = [a, ...bends.map((s) => ({ s, bend: bendAt(path, s) })), b];
    for (let i = 0; i + 1 < stops.length; i++) {
      const [p, q] = [stops[i], stops[i + 1]], n = Math.max(1, Math.round((q.s - p.s) / 14)), cut = (k: number): End => k === 0 ? p : k === n ? q : { s: p.s + (q.s - p.s) * k / n };
      for (let k = 0; k < n; k++) ends.push([cut(k), cut(k + 1)]);
    }
  };
  let last: End = { s: 0, free: true };
  for (const o of spans) { if (o.honour) { run(last, { s: o.a - SHOULDER, bend: -SLANT }); last = { s: o.b + SHOULDER, bend: SLANT }; } else { run(last, { s: o.a, arch: o }); last = { s: o.b, arch: o }; } }
  run(last, { s: path.length, free: true });
  for (const [a, b] of ends) if (mine((a.s + b.s) / 2)) piece(kit, path, a, b, t, land, top, look, detail, known ? year : null);
  if (honour && mine((honour.a + honour.b) / 2)) {
    // the wall goes on behind its gable; the arch itself has its name, and so is a building of its own (honourArch)
    piece(kit, path, { s: honour.a - SHOULDER, bend: SLANT }, { s: honour.b + SHOULDER, bend: -SLANT }, t, land, top, look, detail, year, top + RIDGE - 0.1);
  }
}
/** Openings by the wall's height, for an aqueduct nobody measured. */
function evenly(path: Path, land: (s: number) => number, top: number): Span[] {
  const low = Math.min(...path.cuts(0, path.length, 3).map(land)), pitch = clamp((top - low) * 0.62, 3.4, 8.3), out: Span[] = [];
  for (let i = 0; i + 1 < path.at.length; i++) {
    const [a, b] = [path.at[i], path.at[i + 1]], n = Math.max(1, Math.round((b - a) / pitch)), w = (b - a) / n;
    if (w < 2.6) continue;
    for (let k = 0; k < n; k++) { const m = a + w * (k + 0.5), H = top - land(m), half = Math.min(w * 0.315, H * 0.5), crown = clamp(H * 0.24, 0.8, 2.3); if (H > 2.5) out.push(span(m - half, m + half, crown, crown + half)); }
  }
  return out;
}
/** The tangent of half the turn the line makes at `s`: how much farther a face `d` out of the middle runs to its corner. */
function bendAt(path: Path, s: number) {
  const a = path.spot(s - 0.1), b = path.spot(s + 0.1);
  return Math.tan(Math.atan2(a.tx * b.tz - a.tz * b.tx, a.tx * b.tx + a.tz * b.tz) / 2);
}
const noise = (s: number) => chance(Math.round(s * 4), 7) - 0.5;

function piece(kit: MeshKit, path: Path, A: End, B: End, t: number, land: (s: number) => number, top: number, look: Look, detail: Detail, year: number | null, from = -Infinity) {
  const mid = (A.s + B.s) / 2, o = path.spot(mid), at = (s: number, y: number, d: number) => v3(o.x + o.tx * (s - mid) - o.tz * d, y, o.z + o.tz * (s - mid) + o.tx * d), way = (s: number, y: number, d: number) => at(s, y, d).sub(at(0, 0, 0));
  const lands = [A.s, mid, B.s].map(land), foot = Math.max(from, Math.min(...lands) - 1.5);
  const feet = [A, B].flatMap((e) => e.arch ? [e.arch.foot] : []), impost = feet.length ? feet.reduce((n, f) => n + f, 0) / feet.length : LEDGES[1];
  // (what is under the ground needs no ledge)
  const ledges = detail === 2 || year === null && top - foot < 7 ? [] : (year !== null && year < NEW ? [impost, 9.5] : [LEDGES[0], impost, impost > 5.9 ? impost + 1.3 : LEDGES[2], ...LEDGES.slice(3)]).map((d) => top - d).filter((y) => y > Math.max(foot, Math.min(...lands) + 0.4)), lip = detail === 0 && look !== OLDER;
  const steps = (y: number) => ledges.reduce((n, l) => n + (y < l ? 1 : 0), 0), lipped = (y: number) => lip && ledges.some((l) => y < l && y > l - 0.15) ? 0.07 : 0;
  const deep = (y: number) => t + steps(y) * STEP + lipped(y);
  // how far the piece reaches at a height: up the jamb, round the arch, to its crown
  const quarter = [6, 4, 2][detail];
  const edge = (e: End, sign: 1 | -1) => (y: number, d: number, row = y) => { // (`row`: the middle of the row the height belongs to, which side of a ledge it is on)
    if (!e.arch) return e.s + (e.bend ? sign * e.bend * d : 0);
    const { a, b, crown, foot: f } = e.arch, half = (b - a) / 2, m = (a + b) / 2, yc = top - crown, rise = Math.min(half, f - crown), y0 = yc - rise;
    if (y >= yc - 1e-6) return m;
    if (row > top - impost) return m + sign * half * Math.sqrt(Math.max(0, 1 - (Math.max(0, y - y0) / rise) ** 2));
    return m + sign * (half - (ledges.length ? 0.06 + ledges.filter((l) => l < top - impost - 0.1 && row < l).length * 0.1 : 0) - lipped(row));
  };
  const L = edge(A, 1), R = edge(B, -1), high = top - (year !== null ? BAND : 0.3);
  const marks = [foot, high, ...ledges.flatMap((l) => lip ? [l - 0.15, l] : [l])];
  for (const e of [A, B]) if (e.arch) { const { a, b, crown, foot: f } = e.arch, rise = Math.min((b - a) / 2, f - crown); marks.push(top - impost);
    if (detail < 2) marks.push(top - crown + .36);
    for (let k = 0; k <= quarter; k++) marks.push(top - crown - rise + rise * Math.sin(k / quarter * Math.PI / 2)); }
  const ys = marks.filter((y) => y >= foot && y <= high).sort((a, b) => a - b).filter((y, i, all) => !i || y - all[i - 1] > 0.012), warm = [impost, A.arch && B.arch && chance(Math.round(mid), 4) < 0.5 ? LEDGES[2] : impost].map((d) => top - d - (year === null ? 9 : 0));
  // Lay the band in the masonry. Use the actual opening edge of each row,
  // including changes in pier depth. An independent arc misses the soffit
  // at the ledges and leaves daylight behind a thin projecting ring.
  const band = (end: End, sign: number, y: number, row: number, inner: number) => {
    if (!end.arch || detail === 2 || row <= top-impost) return inner;
    const { a,b,crown,foot } = end.arch, half=(b-a)/2, rise=Math.min(half,foot-crown);
    const h = Math.max(0, y-(top-crown-rise));
    const dx = (half+.36) * Math.sqrt(Math.max(0,1-(h/(rise+.36))**2));
    return (a+b)/2 + sign*dx;
  };
  const face = (y: number, south: boolean) => y < warm[south ? 0 : 1] ? look.low : south ? look.high : look.north;
  for (let i = 0; i + 1 < ys.length; i++) {
    const [y0, y1] = [ys[i], ys[i + 1]], r = (y0 + y1) / 2, D = deep(r), edgy = lipped(r) > 0;
    for (const s of [1,-1]) {
      const row = (y: number) => {
        const left=L(y,s*D,r), right=R(y,s*D,r);
        return [left,band(A,1,y,r,left),band(B,-1,y,r,right),right];
      };
      const a=row(y0), b=row(y1);
      for (let k=0;k<3;k++) {
        if (a[k]===a[k+1] && b[k]===b[k+1]) continue;
        kit.material = edgy ? look.ledge : k===1 ? face(r,s>0) : look.ring;
        kit.quad(at(a[k],y0,s*D),at(a[k+1],y0,s*D),at(b[k+1],y1,s*D),at(b[k],y1,s*D),way(0,0,s));
      }
    }
    for (const [e, f, s] of [[A, L, -1], [B, R, 1]] as const) if (e.arch || e.free) {
      kit.material = edgy ? look.ledge : e.arch && r > top - impost ? look.soffit : look.low;
      const [p, q] = [f(y0, 0, r), f(y1, 0, r)]; kit.quad(at(p, y0, D), at(p, y0, -D), at(q, y1, -D), at(q, y1, D), way(s * (y1 - y0), -s * (q - p), 0));
    }
    // a ledge, up or down, where the row above is slimmer or stouter
    if (i + 2 < ys.length) {
      const Y = y1, r2 = (Y + ys[i + 2]) / 2, E = deep(r2), n = D > E ? UP : DOWN;
      if (Math.abs(D - E) > 0.01) { kit.material = look.ledge; for (const s of [1, -1]) kit.quad(at(L(Y, s * D, r), Y, s * D), at(R(Y, s * D, r), Y, s * D), at(R(Y, s * E, r2), Y, s * E), at(L(Y, s * E, r2), Y, s * E), n); }
      for (const [e, f] of [[A, L], [B, R]] as const) if (e.arch && Math.abs(f(Y, 0, r) - f(Y, 0, r2)) > 0.02) { kit.material = look.ledge; kit.quad(at(f(Y, 0, r), Y, D), at(f(Y, 0, r), Y, -D), at(f(Y, 0, r2), Y, -E), at(f(Y, 0, r2), Y, E), n); }
    }
  }
  // the channel: a band of plaster with a rounded back, no two metres of it quite level
  const bare = mid > BARE && year !== null, a0 = L(top, 0), b0 = R(top, 0), n = detail || year === null ? 1 : Math.max(1, Math.round((b0 - a0) / 2.4)), soft = year === null || detail === 2 ? 0 : bare ? 0.36 : 0.16, crest = (s: number) => top + noise(s) * soft;
  const broad = t + (bare || year === null || year < NEW ? 0 : 0.035), slope = broad * 0.62;
  for (let k = 0; k < n; k++) {
    const p = (j: number, d: number) => j === 0 ? L(top, d) : j === n ? R(top, d) : a0 + (b0 - a0) * j / n, [c0, c1] = [crest(p(k, 0)), crest(p(k + 1, 0))];
    for (const s of [1, -1]) {
      kit.material = bare ? face(top, s > 0) : look.band;
      kit.quad(at(p(k, s * broad), high, s * broad), at(p(k + 1, s * broad), high, s * broad), at(p(k + 1, s * broad), c1 - 0.24, s * broad), at(p(k, s * broad), c0 - 0.24, s * broad), way(0, 0, s));
      if (broad > t) kit.quad(at(p(k, s * broad), high, s * broad), at(p(k + 1, s * broad), high, s * broad), at(p(k + 1, s * t), high, s * (t - 0.02)), at(p(k, s * t), high, s * (t - 0.02)), DOWN);
      if (bare) kit.material = 'lawn';
      kit.quad(at(p(k, s * broad), c0 - 0.24, s * broad), at(p(k + 1, s * broad), c1 - 0.24, s * broad), at(p(k + 1, s * slope), c1, s * slope), at(p(k, s * slope), c0, s * slope), way(0, 1, s));
    }
    kit.quad(at(p(k, slope), c0, slope), at(p(k + 1, slope), c1, slope), at(p(k + 1, -slope), c1, -slope), at(p(k, -slope), c0, -slope), UP);
  }
  for (const [e, s] of [[A, -1], [B, 1]] as const) if (e.free) { kit.material = look.band; const y = crest(e.s); kit.fan([at(e.s, high, broad), at(e.s, y - 0.24, broad), at(e.s, y, slope), at(e.s, y, -slope), at(e.s, y - 0.24, -broad), at(e.s, high, -broad)], way(s, 0, 0)); }
  if (detail || year === null || year < NEW) return;
  // what is left of the plaster on the stones, stains on the band, a plant here and there
  const R4 = (k: number, j: number) => chance(Math.round(mid * 3) + k * 13, j);
  for (let k = 0; k < Math.round((B.s - A.s) * 2.6); k++) for (const s of [1, -1]) {
    const band = k % 4 === 0 && !bare, y = band ? top - 0.7 - R4(k, s) * 0.5 : top - BAND - 0.5 - R4(k, 2 + s) ** 1.5 * Math.max(0.5, high - Math.max(...lands) - 1), l = Math.max(L(y, 0), L(y + 0.5, 0), L(y - 0.5, 0)) + 0.6, r = Math.min(R(y, 0), R(y + 0.5, 0), R(y - 0.5, 0)) - 0.6;
    if (r - l < 0.3 || y < foot || ledges.some((e) => Math.abs(e - y) < 0.62)) continue;
    const u = l + (r - l) * R4(k, 5 + s), D = (band ? broad : deep(y)) + 0.018, w = 0.14 + R4(k, 9) * 0.36, h = 0.08 + R4(k, 11) * 0.22;
    kit.material = band ? (R4(k, 13) < 0.5 ? 'limeSmoke' : 'limeSand') : s > 0 ? (R4(k, 13) < 0.6 ? 'limeTan' : 'rubbleDark') : R4(k, 13) < 0.45 ? 'limeSmoke' : 'lichen';
    kit.fan(Array.from({ length: 6 }, (_, j) => { const g = j / 6 * TAU, q = 0.65 + 0.35 * R4(k + j, 17); return at(u + Math.cos(g) * w * q, y + Math.sin(g) * h * q, s * D); }), way(0, 0, s));
  }
  // the block over the channel's little door, seen on every photograph of the last arches
  if (a0 < LID[0] && b0 > LID[1]) { kit.material = look.band; const [l, r] = LID, w = broad + 0.02, y0 = top - 0.5, y1 = top + 0.34; for (const s of [1, -1]) kit.quad(at(l, y0, s * w), at(r, y0, s * w), at(r, y1, s * w), at(l, y1, s * w), way(0, 0, s)); for (const [u, s] of [[l, -1], [r, 1]] as const) kit.quad(at(u, y0, w), at(u, y0, -w), at(u, y1, -w), at(u, y1, w), way(s, 0, 0)); kit.quad(at(l, y1, w), at(r, y1, w), at(r, y1, -w), at(l, y1, -w), UP); }
  kit.material = 'leaf';
  for (let k = 0; k < 2; k++) if (R4(k, 23) < 0.55) { const u = a0 + (b0 - a0) * (0.2 + 0.6 * R4(k, 24)), y = crest(u) - 0.1, h = 0.25 + R4(k, 25) * 0.3, p = at(u, 0, (R4(k, 26) - 0.5) * t); turned(kit, p.x, p.z, [[0.08, y], [h * 0.5, y + h * 0.55], [0, y + h]], 5); }
}

// ── the arch of honour ─────────────────────────────────────────────────────────────────────────────────────────────────────

/** Its measures, m from the top of the wall (99.85 over the sea): the span off the air photographs, the rest in proportion to it off a photograph taken from straight before it. */
const TOP = 99.85, SHOULDER = 1.15, HALF_DEEP = 1.5, CROWN = -4.55, UNDER = -4.08, RIDGE = -3.72;
/** Heights are told from its floor, as every building's are; its front looks south. */
const honourArch: Builder = (kit, m, land, detail, year) => archOfHonour(slanted(kit), TOP - (m.floor ?? 0), (HONOUR[1] - HONOUR[0]) / 2, land, detail, year);
export const HONOUR_KINDS: Record<string, Builder> = { honourArch };

/** The same kit, but what is drawn with it is pushed aside the farther back it lies: right of the middle before, left of it behind. */
function slanted(kit: MeshKit): MeshKit {
  const aside = (p: V3) => v3(p.x + SLANT * (p.z + HALF_DEEP), p.y, p.z), own = Object.create(kit) as MeshKit;
  own.tri = (a, b, c, out) => { const back = out && b.clone().sub(a).cross(c.clone().sub(a)).dot(out) < 0; MeshKit.prototype.tri.call(own, aside(a), aside(back ? c : b), aside(back ? b : c)); };
  return own;
}

function archOfHonour(kit: MeshKit, top: number, half: number, ground: Ground, detail: Detail, year: number) {
  const m = { x: 0, z: -HALF_DEEP, tx: 1, tz: 0 }, w = half + SHOULDER, D = HALF_DEEP, nx = -m.tz, nz = m.tx, crown = top + CROWN, under = top + UNDER, ridge = top + RIDGE, spring = crown - half, n = [16, 10, 6][detail];
  const south = facade(kit, m.x + nx * D, m.z + nz * D, nx, nz), north = facade(kit, m.x - nx * D, m.z - nz * D, -nx, -nz), at = (u: number, y: number, d: number) => v3(m.x + m.tx * u + nx * d, y, m.z + m.tz * u + nz * d), way = (u: number, y: number, d: number) => at(u, y, d).sub(at(0, 0, 0));
  const plan = (u0: number, d0: number, u1: number, d1: number): Plan => rect(u0, d0, u1, d1).map(([u, d]) => { const p = at(u, 0, d); return [p.x, p.z]; });
  const lands = [-w, w].flatMap((u) => [-D, D].map((d) => { const p = at(u, 0, d); return ground(p.x, p.z); })), foot = Math.min(...lands) - 1.5, hole = archHole('round', half, crown - foot, foot, foot, n);
  kit.material = 'dressed';
  for (const f of [south, north]) { pierced(f, -w, w, under, under, hole); if (detail < 2) voussoirs(f, hole, 0.62, 0.04, ['dressedPale']); }
  kit.material = 'dressed'; reveal(south, hole, 0, -2 * D);
  for (const k of [-1, 1]) kit.quad(at(k * w, foot, D), at(k * w, foot, -D), at(k * w, ridge, -D), at(k * w, ridge, D), way(k, 0, 0));
  // the imposts go right round the piers; the plinth
  for (const k of [-1, 1]) { const p = plan(Math.min(k * half, k * w), -D, Math.max(k * half, k * w), D); if (detail < 2) { swept(kit, p, cornice(0.17, spring - 0.32, spring, detail), false); if (detail === 0) { swept(kit, p, [[0, spring - 0.62], [0.05, spring - 0.62], [0.05, spring - 0.5], [0, spring - 0.5]], false); } kit.material = 'dressed'; for (const s of [1, -1]) ledge(kit, p, 0.17, spring, s); } }
  // the entablature
  swept(kit, plan(-w, -D, w, D), detail === 2 ? [[0.12, under], [0.12, ridge]] : [[0, under], [0.05, under], [0.05, under + 0.12], [0.14, under + 0.2], [0.26, ridge - 0.1], [0.26, ridge]]);
  // the gable with its hollow sides
  const G = D - 0.12, base = 3.5, neck = 1.1, wide = 1.42, up = top - 0.5, shoulder = top - 0.85, g = [9, 6, 3][detail], line = Array.from({ length: g + 1 }, (_, i): [number, number] => { const a = i / g * Math.PI / 2; return [wide + (base - wide) * (1 - Math.sin(a)), ridge + (shoulder - ridge) * (1 - Math.cos(a))]; });
  line.push([neck, shoulder], [neck, up]);
  for (let i = 0; i + 1 < line.length; i++) {
    const [[u0, y0], [u1, y1]] = [line[i], line[i + 1]];
    for (const s of [1, -1]) { kit.quad(at(-u0, y0, s * G), at(u0, y0, s * G), at(u1, y1, s * G), at(-u1, y1, s * G), way(0, 0, s)); kit.quad(at(s * u0, y0, G), at(s * u0, y0, -G), at(s * u1, y1, -G), at(s * u1, y1, G), way(s * (y1 - y0), u0 - u1, 0)); }
  }
  kit.material = 'stoneOld';
  swept(kit, plan(-neck, -G, neck, G), detail === 2 ? [[0.1, up], [0.1, top]] : [[0, up], [0.06, up + 0.1], [0.2, up + 0.28], [0.2, top]]);
  if (detail < 2) for (const f of [south, north]) { arms(f, G - D, ridge, f === south, detail); for (const k of [-1, 1]) tablet(f, k * (w - 0.7), ridge - 1.78, detail); }
  temple(kit, at, plan, top, detail);
  // the rough heap against its foot on the town's side, seen since the road was lowered
  if (detail < 2 && year >= 1900) { kit.material = 'lichen'; const [a, b] = [-w - 4.6, -w - 0.05], y = foot + 4.3; for (const [u0, u1, d0, d1, y1] of [[a, b, -D - 0.75, -D + 0.1, y], [a + 0.3, b - 0.3, -D - 0.4, -D + 0.1, y + 0.5]]) { const p = plan(u0, d0, u1, d1); swept(kit, p, [[0, foot], [-0.1, y1 - 0.35], [-0.3, y1]]); } }
}
/** The flat top of a moulding, `out` round a pier's plan. */
function ledge(kit: MeshKit, plan: Plan, out: number, y: number, _s: number) {
  const mx = (plan[0][0] + plan[2][0]) / 2, mz = (plan[0][1] + plan[2][1]) / 2, far = plan.map(([x, z]): [number, number] => { const l = Math.hypot(x - mx, z - mz); return [x + (x - mx) / l * out * 1.38, z + (z - mz) / l * out * 1.38]; });
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; kit.quad(v3(plan[i][0], y, plan[i][1]), v3(plan[j][0], y, plan[j][1]), v3(far[j][0], y, far[j][1]), v3(far[i][0], y, far[i][1]), UP); }
}
/** A frame of stone on the gable: to the south the arms of Portugal, to the town a cross on a sphere. */
function arms(f: Facade, d: number, ridge: number, royal: boolean, detail: Detail) {
  const { kit, at, out } = f, y0 = ridge + 0.32, y1 = y0 + 1.85, w = 0.68, poly = (pts: Plan, e: number) => { const l = pts.map(([u, y]) => at(u, y, d + e)); for (let i = 1; i + 1 < l.length; i++) kit.tri(l[0], l[i], l[i + 1], out); };
  kit.material = 'limeGrey';
  f.block(-w - 0.12, w + 0.12, y0 - 0.16, y0, d, d + 0.26);
  for (const k of [-1, 1]) { f.block(k * (w - 0.1) - 0.1, k * (w - 0.1) + 0.1, y0, y1, d, d + 0.16); f.block(k * (w - 0.1) - 0.1, k * (w - 0.1) + 0.1, y0 - 0.32, y0 - 0.16, d, d + 0.18); }
  f.block(-w - 0.06, w + 0.06, y1, y1 + 0.12, d, d + 0.2); f.block(-w - 0.16, w + 0.16, y1 + 0.12, y1 + 0.26, d, d + 0.32);
  kit.material = 'limeDark'; f.panel(-w + 0.2, w - 0.2, y0, y1, d + 0.03);
  if (detail) { kit.material = 'limeGrey'; f.block(-0.38, 0.38, y0 + 0.3, y1 - 0.3, d, d + 0.12); return; }
  kit.material = 'limeGrey';
  // the cartouche over it, between two scrolls
  f.block(-0.24, 0.24, y1 + 0.26, y1 + 0.58, d, d + 0.16); f.block(-0.3, 0.3, y1 + 0.58, y1 + 0.66, d, d + 0.2);
  for (const k of [-1, 1]) poly(Array.from({ length: 9 }, (_, i): [number, number] => { const a = i / 8 * TAU; return [k * 0.44 + Math.cos(a) * 0.15, y1 + 0.41 + Math.sin(a) * 0.15]; }), 0.1);
  const c = (y0 + y1) / 2;
  if (royal) {
    const shield = (u: number, y: number, w: number, h: number, e: number) => poly([[u - w, y + h], [u - w, y - h * 0.2], ...Array.from({ length: 7 }, (_, i): [number, number] => { const a = Math.PI + i / 6 * Math.PI; return [u + Math.cos(a) * w, y - h * 0.2 + Math.sin(a) * h * 0.8]; }), [u + w, y + h]], e);
    shield(0, c, 0.46, 0.68, 0.08); kit.material = 'stoneDark'; shield(0, c, 0.37, 0.58, 0.1); kit.material = 'stone';
    for (const [u, y] of [[0, 0.3], [-0.2, 0.05], [0, 0.05], [0.2, 0.05], [0, -0.2]]) shield(u, c + y, 0.08, 0.11, 0.13);
  } else {
    const disc = (r: number, e: number) => poly(Array.from({ length: 14 }, (_, i): [number, number] => { const a = i / 14 * TAU; return [Math.cos(a) * r, c - 0.3 + Math.sin(a) * r]; }), e);
    kit.material = 'stone'; disc(0.4, 0.07); kit.material = 'stoneDark'; disc(0.32, 0.09); kit.material = 'stone';
    const bar = (a: number) => { const [x, y] = [Math.cos(a), Math.sin(a)]; poly([[-x * 0.36 - y * 0.035, c - 0.3 - y * 0.36 + x * 0.035], [x * 0.36 - y * 0.035, c - 0.3 + y * 0.36 + x * 0.035], [x * 0.36 + y * 0.035, c - 0.3 + y * 0.36 - x * 0.035], [-x * 0.36 + y * 0.035, c - 0.3 - y * 0.36 - x * 0.035]], 0.12); };
    bar(0.5); bar(-0.35); bar(1.57);
    f.block(-0.05, 0.05, c + 0.1, c + 0.78, d, d + 0.14); f.block(-0.2, 0.2, c + 0.42, c + 0.52, d, d + 0.14);
  }
}
/** A tablet of pale stone with its Latin lines between two carved strips, a cornice and a shell over it. */
function tablet(f: Facade, u: number, y0: number, detail: Detail) {
  const { kit, at, out } = f, w = 0.6, y1 = y0 + 1.5;
  kit.material = 'limeGrey';
  f.block(u - w, u + w, y0 - 0.14, y0, 0, 0.24); f.panel(u - w + 0.14, u + w - 0.14, y0, y1, 0.08);
  for (const k of [-1, 1]) { f.block(u + k * (w - 0.1) - 0.09, u + k * (w - 0.1) + 0.09, y0, y1, 0, 0.17); if (detail === 0) f.block(u + k * (w - 0.1) - 0.1, u + k * (w - 0.1) + 0.1, y0 - 0.34, y0 - 0.14, 0, 0.19); }
  f.block(u - w - 0.12, u + w + 0.12, y1 + 0.12, y1 + 0.3, 0, 0.36); f.block(u - w - 0.02, u + w + 0.02, y1, y1 + 0.12, 0, 0.24);
  if (detail) return;
  const y = y1 + 0.3, r = 0.4, n = 8, rim = Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI; return [u + Math.cos(a) * r * 1.15, y + Math.sin(a) * r] as [number, number]; });
  for (let i = 0; i < n; i++) { kit.material = i % 2 ? 'limeGrey' : 'limeSmoke'; kit.tri(at(u, y, 0.26), at(...rim[i], 0.2), at(...rim[i + 1], 0.2), out); kit.quad(at(...rim[i], 0.2), at(...rim[i + 1], 0.2), at(...rim[i + 1], -0.1), at(...rim[i], -0.1), UP); }
  kit.material = 'stoneOld';
  for (let k = 0; k < 7; k++) { const z = y1 - 0.22 - k * 0.19, l = 0.34 - (k * 7 % 4) * 0.04; f.panel(u - l, u + l, z, z + 0.055, 0.1); }
}
/** The little temple: four columns, a cell with a saint to either side, a wide cornice, a dome with its lantern, a ball and a cross. */
function temple(kit: MeshKit, at: (u: number, y: number, d: number) => V3, plan: (u0: number, d0: number, u1: number, d1: number) => Plan, y: number, detail: Detail) {
  const head = y + 2.2, eaves = head + 0.6, U = 0.86, V = 1.12, box = (u: number, d: number) => plan(-u, -d, u, d), sides = [10, 6, 4][detail];
  kit.material = 'stoneOld';
  for (const u of [-U, U]) for (const d of [-V, V]) {
    if (detail < 2) swept(kit, plan(u - 0.21, d - 0.21, u + 0.21, d + 0.21), [[0.03, y], [0.03, y + 0.08], [0, y + 0.1], [0, y + 0.34], [0.04, y + 0.36], [0.04, y + 0.44]]);
    const p = at(u, 0, d);
    kit.material = 'stone';
    turned(kit, p.x, p.z, detail === 2 ? [[0.15, y], [0.13, head]] : detail ? [[0.15, y + 0.44], [0.125, head]] : [[0.2, y + 0.44], [0.2, y + 0.5], [0.15, y + 0.56], [0.15, y + 1.2], [0.125, head - 0.2], [0.16, head - 0.17], [0.125, head - 0.13], [0.19, head - 0.06], [0.19, head]], sides);
    kit.material = 'stoneOld';
  }
  // the cell: limewashed, courses drawn on its sides, a niche to either end
  const a = 0.5, b = 0.72, top = head - 0.12;
  kit.material = 'limeCream';
  if (detail) swept(kit, box(a, b), [[0, y], [0, head]]);
  else {
    for (const s of [1, -1]) { kit.material = 'limeCream'; kit.quad(at(s * a, y, b), at(s * a, y, -b), at(s * a, head, -b), at(s * a, head, b), at(s, 0, 0).sub(at(0, 0, 0))); kit.material = 'limeTan'; for (let k = 1; k < 8; k++) kit.quad(at(s * (a + 0.012), y + k * 0.3, b), at(s * (a + 0.012), y + k * 0.3, -b), at(s * (a + 0.012), y + k * 0.3 + 0.025, -b), at(s * (a + 0.012), y + k * 0.3 + 0.025, b), at(s, 0, 0).sub(at(0, 0, 0))); }
    for (const s of [1, -1]) {
      const c = at(0, 0, s * b), o = at(0, 0, s).sub(at(0, 0, 0)), f = facade(kit, c.x, c.z, o.x, o.z), niche = { u: 0, half: 0.36, y0: y + 0.12, spring: top - 0.55, rise: 0.36 };
      kit.material = 'stone'; f.wall(-a, a, y, head, [niche], 8, { depth: 0.4, reveal: 'stoneOld', back: 'stoneOld' });
      kit.material = 'stone'; f.surround(niche, 0.07, 0.05, 8); f.block(-a - 0.02, a + 0.02, top, top + 0.1, 0, 0.08); f.block(-0.36, 0.36, y, y + 0.12, -0.35, 0.1);
      saint(kit, (u, h, d) => f.at(u, y + 0.12 + h, d - 0.1), s > 0);
    }
  }
  if (detail) { kit.material = 'stoneOld'; if (detail === 1) for (const s of [1, -1]) { const p = at(0, 0, s * (b + 0.12)); turned(kit, p.x, p.z, [[0.2, y], [0.16, y + 0.9], [0.22, y + 1.25], [0.08, y + 1.42], [0.1, y + 1.6], [0, y + 1.72]], 6); } }
  kit.material = 'stone';
  const under = plan(-U - 0.16, -V - 0.16, U + 0.16, V + 0.16);
  kit.fan(under.map(([x, z]) => v3(x, head, z)), DOWN);
  swept(kit, under, detail === 2 ? [[0, head], [0.15, eaves]] : [[0, head], [0, head + 0.14], [0.03, head + 0.14], [0.03, head + 0.28], [0, head + 0.3], [0, head + 0.42], [0.1, head + 0.47], [0.26, head + 0.52], [0.26, eaves]]);
  kit.material = 'stoneOld';
  const mid = at(0, 0, 0);
  turned(kit, mid.x, mid.z, [[0.9, eaves], [0.9, eaves + 0.08], ...domeProfile(0.84, eaves + 0.08, eaves + 0.84, 0.22, [6, 4, 2][detail])], [16, 10, 6][detail]);
  const l = eaves + 0.84;
  turned(kit, mid.x, mid.z, detail === 2 ? [[0.2, l], [0.1, l + 0.9], [0, l + 1.1]] : [[0.25, l], [0.25, l + 0.08], [0.17, l + 0.09], [0.17, l + 0.34], [0.26, l + 0.37], [0.26, l + 0.43], [0.1, l + 0.52], [0.09, l + 0.62], [0.16, l + 0.72], [0.17, l + 0.8], [0.06, l + 0.95], [0.05, l + 1]], detail ? 6 : 10);
  if (detail === 2) return;
  if (detail === 0) for (const u of [-1, 1]) for (const d of [-1, 1]) { const p = at(u * (U + 0.26), 0, d * (V + 0.26)); turned(kit, p.x, p.z, [[0.1, eaves], [0.05, eaves + 0.09], [0.11, eaves + 0.18], [0.09, eaves + 0.28], [0, eaves + 0.38]], 7); }
  turned(kit, mid.x, mid.z, [[0.03, l + 0.98], [0.1, l + 1.06], [0.1, l + 1.14], [0, l + 1.22]], detail ? 5 : 8);
  kit.material = 'iron';
  kit.beam(at(0, l + 1.18, 0), at(0, l + 1.86, 0), 0.045, 0.045, at(0, 0, 1).sub(mid), [false, true]);
  kit.beam(at(-0.2, l + 1.62, 0), at(0.2, l + 1.62, 0), 0.045, 0.045, UP, [true, true]);
}
/** A saint of stone some 1.6 m tall. To the south Sebastian, bound to his tree; to the town Roch, in a pilgrim's cape, with staff, child and dog. `p`: right, up and out of the niche. */
function saint(kit: MeshKit, p: (u: number, y: number, d: number) => V3, sebastian: boolean) {
  const X = p(1, 0, 0).sub(p(0, 0, 0)), Z = p(0, 0, 1).sub(p(0, 0, 0)), N = 8;
  const ring = (u: number, y: number, d: number, ru: number, rd: number) => Array.from({ length: N }, (_, k) => { const a = k / N * TAU; return p(u, y, d).addScaledVector(X, Math.cos(a) * ru).addScaledVector(Z, Math.sin(a) * rd); });
  const body = (rows: [number, number, number, number, number][]) => { for (let i = 0; i + 1 < rows.length; i++) kit.loft(ring(...rows[i]), ring(...rows[i + 1]), [i === 0, i + 2 === rows.length]); };
  const limb = (a: [number, number, number], b: [number, number, number], w: number, v = w) => { const A = p(...a), B = p(...b), n = B.clone().sub(A).normalize(), s = Math.abs(n.y) > 0.8 ? X : UP, q = n.clone().cross(s).normalize(), r = q.clone().cross(n), of = (c: V3, e: number) => Array.from({ length: 6 }, (_, k) => { const g = k / 6 * TAU; return c.clone().addScaledVector(q, Math.cos(g) * e).addScaledVector(r, Math.sin(g) * e); }); kit.loft(of(A, w), of(B, v), [true, true]); };
  kit.material = 'stone';
  if (sebastian) {
    limb([0.05, 0, 0.02], [0.08, 0.42, 0.05], 0.05, 0.065); limb([0.08, 0.42, 0.05], [0.07, 0.82, 0.02], 0.065, 0.085);
    limb([-0.1, 0, 0.09], [-0.05, 0.42, 0.12], 0.05, 0.065); limb([-0.05, 0.42, 0.12], [-0.05, 0.82, 0.03], 0.065, 0.085);
    body([[0, 0.72, 0.02, 0.15, 0.11], [0.01, 0.84, 0.02, 0.17, 0.12], [0.02, 0.92, 0.02, 0.135, 0.1], [0.01, 1.05, 0.03, 0.14, 0.1], [0, 1.22, 0.03, 0.18, 0.115], [0, 1.31, 0.02, 0.13, 0.08], [0.01, 1.35, 0.03, 0.05, 0.05], [0.02, 1.4, 0.04, 0.05, 0.05]]);
    body([[0.03, 1.38, 0.05, 0.05, 0.06], [0.03, 1.46, 0.05, 0.08, 0.09], [0.03, 1.54, 0.04, 0.085, 0.095], [0.03, 1.61, 0.03, 0.04, 0.05]]);
    // one arm bound up to the tree, one behind him; the cloth at his hips
    limb([0.17, 1.24, 0.02], [0.31, 1.32, -0.02], 0.05, 0.045); limb([0.31, 1.32, -0.02], [0.27, 1.56, -0.06], 0.045, 0.035);
    limb([-0.17, 1.24, 0.02], [-0.25, 1, -0.06], 0.05, 0.045); limb([-0.25, 1, -0.06], [-0.1, 0.86, -0.12], 0.045, 0.035);
    kit.material = 'stoneOld'; body([[0.01, 0.68, 0.03, 0.17, 0.13], [0.01, 0.88, 0.03, 0.185, 0.135]]); limb([0.15, 0.86, 0.08], [0.2, 0.55, 0.06], 0.05, 0.03);
    limb([0.18, 0, -0.16], [0.24, 1.72, -0.16], 0.09, 0.06);
  } else {
    body([[0, 0, 0, 0.2, 0.15], [0, 0.5, 0, 0.16, 0.13], [0, 0.88, 0.02, 0.15, 0.115], [0, 1.2, 0.02, 0.2, 0.13], [0, 1.31, 0.02, 0.12, 0.08], [0, 1.36, 0.03, 0.05, 0.05]]);
    body([[0, 1.35, 0.03, 0.05, 0.06], [0, 1.44, 0.05, 0.08, 0.09], [0, 1.53, 0.04, 0.085, 0.09]]);
    kit.material = 'stoneOld'; body([[0, 1.51, 0.03, 0.17, 0.17], [0, 1.54, 0.03, 0.17, 0.17], [0, 1.56, 0.03, 0.09, 0.09], [0, 1.64, 0.02, 0.06, 0.06]]);
    limb([-0.27, 0, 0.12], [-0.25, 1.6, 0.06], 0.022); limb([-0.17, 1.22, 0.02], [-0.25, 1.02, 0.1], 0.055, 0.04);
    limb([0.18, 1.22, 0.02], [0.2, 0.98, 0.1], 0.055, 0.045); limb([0.2, 0.98, 0.1], [0.08, 0.8, 0.16], 0.045, 0.035);
    // his leg bared of the cape, the dog with its loaf
    kit.material = 'stone'; limb([0.09, 0.02, 0.15], [0.07, 0.6, 0.14], 0.05, 0.07);
    limb([0.26, 0.2, 0.12], [0.24, 0.24, -0.1], 0.07, 0.08); limb([0.26, 0.24, 0.12], [0.24, 0.36, 0.2], 0.05, 0.05); for (const d of [0.1, -0.08]) limb([0.26, 0, d], [0.26, 0.2, d], 0.025);
  }
}
