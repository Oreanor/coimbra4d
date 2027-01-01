import { v3, type MeshKit, type V3 } from '../../src/world3d/landmarks/meshKit.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import { archHole, pierced, reveal, voussoirs } from './archOpenings.ts';
import type { Detail } from './build.ts';
import type { Gate, P, Wall } from './city.ts';
import type { Path } from './wallPath.ts';

// The dress of a garden wall that is more than a plain one with a coping: small teeth along its outer edge, or a low wall of ashlar with
// plastered panels. Made for the prison (sites/coimbra-timeline/dossiers/prison.md, ticket 468).

type Teeth = { wide: number; pitch: number; high: number; deep: number; /** the wall behind them, below their tops */ back: number; slope: number; /** the foot of the band under them, below their tops, and how high it is */ moulding: number; band: number };
export type Dressed = { /** its teeth, where they are not the common ones */ teeth?: Teeth; wall: Pick<Wall, 'line' | 'height' | 'heights' | 'thick' | 'dress' | 'post' | 'face' | 'gates'>; path: Path; off: (s: number, d: number) => P; land: (s: number, d: number) => number; out: (s: number) => V3 };

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
/**
 * The teeth are cut into the outer edge only; behind them the wall goes on almost to their tops, which lean outward. Under them a low band, a finger proud.
 * Measured on Street View of June and September 2026, ±0.15 m; the same teeth on the photographs of about 2010 (Martins 2011, figs. 82, 85, 86).
 */
export const GREAT: Teeth = { wide: 0.62, pitch: 1, high: 0.45, deep: 0.3, back: 0.14, slope: 0.07, moulding: 1.4, band: 0.3 };
/** The same on the lower wall beside the office, by a card of about 1910: the band close under them. */
const SMALL: Teeth = { ...GREAT, wide: 0.42, pitch: 0.85, high: 0.42, deep: 0.24, moulding: 0.62, band: 0.1 };
/** The low wall: how high its ashlar foot is, how broad its posts and how far apart (Street View of September 2026, ±0.15 m); each length from post to post is level. */
const PANEL = { foot: 1.45, post: 1.8, pitch: 9.65, coping: 0.13 };

/** A garden wall's height over the ground at a place along it. */
function riseOf(wall: Dressed['wall'], path: Path): (s: number) => number {
  const h = wall.heights;
  if (!h) return () => wall.height;
  return (s) => {
    let i = 0;
    while (i < path.at.length - 2 && s > path.at[i + 1]) i++;
    const f = Math.min(1, Math.max(0, (s - path.at[i]) / (path.at[i + 1] - path.at[i])));
    return h[i] + (h[i + 1] - h[i]) * f;
  };
}
/** How far to each side of its middle a gate takes the place of such a wall. */
const dressReach = (g: Gate) => g.width / 2 + (g.piers?.wide ?? 0.7);

const zonesOf = (c: Dressed) => c.wall.gates.map((g) => { const { s } = c.path.nearest(g.at), r = dressReach(g); return { g, a: s - r, b: s + r }; });
/** The straight lengths between bends and gates. */
function runsOf(c: Dressed, more: readonly number[] = []) {
  const zones = zonesOf(c), marks = [...c.path.at.filter((s) => !zones.some((z) => s > z.a && s < z.b)), ...zones.flatMap((z) => [z.a, z.b]), ...more.filter((s) => !zones.some((z) => s > z.a - 0.3 && s < z.b + 0.3))].filter((s) => s >= 0 && s <= c.path.length).sort((a, b) => a - b);
  return marks.slice(1).flatMap((b, i) => { const a = marks[i], m = (a + b) / 2; return b - a < 0.02 ? [] : [{ a, b, gate: zones.find((z) => m > z.a && m < z.b)?.g }]; });
}
const placer = ({ off }: Dressed) => (s: number, y: number, d: number) => { const [x, z] = off(s, d); return v3(x, y, z); };

/** A garden wall in its dress; `from`, `to`: the part of its length that is asked for. Its gates: dressedGate. */
export function dressedWall(kit: MeshKit, c: Dressed, detail: Detail, from: number, to: number) {
  if (c.wall.dress === 'panels') return panelled(kit, c, detail, from, to);
  if (c.wall.dress === 'brick') return bricked(kit, c, detail, from, to);
  const high = topOf(c), T = teethOf(c), pitch = detail === 1 ? T.pitch * 2 : T.pitch, L = c.path.length;
  for (const { a, b, gate } of runsOf(c)) {
    if (gate) continue;
    const n = Math.max(1, Math.round((b - a) / pitch)), group = [4, 6, 24][detail];
    for (let i = 0; i < n; i += group) {
      const k = Math.min(n, i + group), p = a + (b - a) * i / n, q = a + (b - a) * k / n, m = (p + q) / 2;
      if (m >= from && m < to) toothed(kit, c, high, p, q, k - i, detail, null, [!c.path.loop && p < 0.05, !c.path.loop && q > L - 0.05]);
    }
  }
}

const teethOf = (c: Dressed) => c.teeth ?? (c.wall.height < 4.5 ? SMALL : GREAT);
/** The tops of the teeth: they go with the street, not with each hump of the ground; at an end just as high as what goes on from there. */
export function topOf(c: Dressed) {
  const rise = riseOf(c.wall, c.path), known = new Map<number, number>(), L = c.path.length;
  return (s: number) => {
    let y = known.get(s);
    if (y === undefined) {
      const r = Math.min(3, s / 2, (L - s) / 2), at = [-2, -1, 0, 1, 2].map((k) => s + k * r);
      known.set(s, y = Math.max(at.reduce((sum, q) => sum + c.land(q, 0), 0) / at.length + rise(s), c.land(s, -c.wall.thick) + 0.8));
    }
    return y;
  };
}

/** `n` teeth and the wall under them from `a` to `b`, straight. `low`: only what is above that height, over a gate. `ends`: which of its ends is seen. */
function toothed(kit: MeshKit, c: Dressed, high: (s: number) => number, a: number, b: number, n: number, detail: Detail, low: number | null, ends: readonly [boolean, boolean]) {
  const { path, land, wall } = c, T = teethOf(c), t = wall.thick, at = placer(c), ha = high(a), hb = high(b), h = (s: number) => ha + (hb - ha) * (s - a) / (b - a);
  const face = wall.face ?? 'plaster', out = c.out((a + b) / 2), away = out.clone().negate(), way = path.spot((a + b) / 2), foot = (s: number, d: number) => low ?? land(s, d) - 0.8;
  const strip = (m: string, d: number, y0: (s: number) => number, y1: (s: number) => number, w: V3) => { kit.material = m; kit.quad(at(a, y0(a), d), at(b, y0(b), d), at(b, y1(b), d), at(a, y1(a), d), w); };
  const flat = (m: string, y: (s: number) => number, d0: number, d1: number, w = UP) => { kit.material = m; kit.quad(at(a, y(a), d0), at(b, y(b), d0), at(b, y(b), d1), at(a, y(a), d1), w); };
  const caps = (y: (s: number) => number, d0: number, d1: number) => { for (const [seen, s, k] of [[ends[0], a, -1], [ends[1], b, 1]] as const) if (seen) { const g = Math.min(foot(s, 0), foot(s, -t)); kit.material = face; kit.quad(at(s, g, d0), at(s, g, d1), at(s, y(s), d1), at(s, y(s), d0), v3(way.tx * k, 0, way.tz * k)); } };
  if (detail === 2) {
    const top = (s: number) => h(s) - 0.2;
    strip(face, 0, (s) => foot(s, 0), top, out); strip(face, -t, (s) => foot(s, -t), top, away); flat(face, top, 0, -t); caps(top, 0, -t);
    return;
  }
  const sill = (s: number) => h(s) - T.high, back = (s: number) => h(s) - T.back, belt = (s: number) => h(s) - T.moulding + T.band, inner = -T.deep;
  strip(face, 0, (s) => foot(s, 0), sill, out); strip(face, -t, (s) => foot(s, -t), back, away);
  flat(face, sill, 0, inner); strip(face, inner, sill, back, out); flat(face, back, inner, -t); caps(sill, 0, inner); caps(back, inner, -t);
  const under = (s: number) => h(s) - T.moulding, e = 0.05;
  strip(face, e, under, belt, out); flat(face, belt, e, 0); flat(face, under, e, 0, DOWN);
  kit.material = face;
  for (const [seen, s, k] of [[ends[0], a, -1], [ends[1], b, 1]] as const) if (seen) kit.quad(at(s, under(s), 0), at(s, under(s), e), at(s, belt(s), e), at(s, belt(s), 0), v3(way.tx * k, 0, way.tz * k));
  // each tooth is level; its back stands a finger behind the face of the wall that goes on
  const step = (b - a) / n, wide = step * T.wide / T.pitch / 2, rear = inner - 0.02;
  for (let i = 0; i < n; i++) {
    const m = a + (i + 0.5) * step, l = m - wide, r = m + wide, y = h(m), front = y - T.slope;
    kit.quad(at(l, sill(l), 0), at(r, sill(r), 0), at(r, front, 0), at(l, front, 0), out);
    kit.quad(at(l, front, 0), at(r, front, 0), at(r, y, rear), at(l, y, rear), v3(out.x * 0.2, 1, out.z * 0.2));
    kit.quad(at(l, Math.min(back(l), y) - 0.05, rear), at(r, Math.min(back(r), y) - 0.05, rear), at(r, y, rear), at(l, y, rear), away);
    for (const [s, k] of [[l, -1], [r, 1]] as const) kit.quad(at(s, sill(s), 0), at(s, sill(s), rear), at(s, y, rear), at(s, front, 0), v3(way.tx * k, 0, way.tz * k));
  }
}

/** How high the plastered foot of a brick wall is (Rua Carlos Alberto Pinto de Abreu, Street View of June 2026, ±0.1 m), and how far it stands before the brick. */
const FOOT = { high: 0.78, out: 0.03 };
/** Brick on a plastered foot, its top bare: it follows the heights given along the line. */
function bricked(kit: MeshKit, c: Dressed, detail: Detail, from: number, to: number) {
  const { path, land, wall } = c, L = path.length, t = wall.thick, at = placer(c), high = topOf(c), e = detail < 2 ? FOOT.out : 0;
  const low = (s: number) => Math.min(high(s) - 0.02, land(s, 0) + FOOT.high), ground = (s: number, d: number) => land(s, d) - 0.8;
  for (const { a, b, gate } of runsOf(c, path.cuts(0, L, [2, 4, 12][detail]))) {
    const m = (a + b) / 2;
    if (gate || m < from || m >= to) continue;
    const o = c.out(m), w = path.spot(m);
    for (const [d, k, n] of [[0, 1, o], [-t, -1, o.clone().negate()]] as const) {
      const f = d + k * e;
      kit.material = wall.face ?? 'limeOld'; kit.quad(at(a, ground(a, d), f), at(b, ground(b, d), f), at(b, low(b), f), at(a, low(a), f), n);
      if (e) kit.quad(at(a, low(a), f), at(b, low(b), f), at(b, low(b), d), at(a, low(a), d), UP);
      kit.material = 'brick'; kit.quad(at(a, low(a), d), at(b, low(b), d), at(b, high(b), d), at(a, high(a), d), n);
    }
    kit.quad(at(a, high(a), 0), at(b, high(b), 0), at(b, high(b), -t), at(a, high(a), -t), UP);
    for (const [s, k] of [[a, -1], [b, 1]] as const) if (!path.loop && (s < 0.05 || s > L - 0.05)) {
      const n = v3(w.tx * k, 0, w.tz * k), g = Math.min(ground(s, 0), ground(s, -t));
      kit.material = wall.face ?? 'limeOld'; kit.quad(at(s, g, e), at(s, g, -t - e), at(s, low(s), -t - e), at(s, low(s), e), n);
      kit.material = 'brick'; kit.quad(at(s, low(s), 0), at(s, low(s), -t), at(s, high(s), -t), at(s, high(s), 0), n);
    }
  }
}

/** The low wall in level lengths, each beginning with a post of ashlar. */
function panelled(kit: MeshKit, c: Dressed, detail: Detail, from: number, to: number) {
  const { path, land, wall } = c, t = wall.thick, L = path.length, at = placer(c), rise = riseOf(wall, path), { post, pitch, coping, foot } = PANEL, start = (k: number) => (wall.post ?? 0) - post / 2 + k * pitch, bay = (s: number) => Math.floor((s - start(0)) / pitch);
  // a gate parts a length in two; each of them is level for itself
  const zones = zonesOf(c), tops = new Map<string, number>(), top = (s: number) => {
    const k = bay(s), a = Math.max(0, start(k), ...zones.filter((z) => z.b <= s + 0.01).map((z) => z.b)), b = Math.min(L, start(k + 1), ...zones.filter((z) => z.a >= s - 0.01).map((z) => z.a)), key = `${a},${b}`;
    let y = tops.get(key);
    if (y === undefined) tops.set(key, y = [0, 1, 2, 3, 4].reduce((sum, i) => { const q = a + (b - a) * i / 4; return sum + land(q, 0) + rise(q); }, 0) / 5);
    return y;
  };
  const cuts = Array.from({ length: bay(L) - bay(0) + 2 }, (_, i) => start(bay(0) + i)), face = wall.face ?? 'white';
  for (const { a, b, gate } of runsOf(c, cuts)) {
    const m = (a + b) / 2;
    if (gate || m < from || m >= to) continue;
    const y = top(m), o = c.out(m), away = o.clone().negate(), e = detail < 2 ? 0.07 : 0, under = y - coping, w = path.spot(m), beside = (s: number) => s < 0.05 || s > L - 0.05 ? -Infinity : zones.some((z) => Math.abs(z.a - s) < 0.02 || Math.abs(z.b - s) < 0.02) ? Infinity : top(s < m ? s - 0.05 : s + 0.05);
    kit.material = 'wallDressed'; kit.quad(at(a, land(a, 0) - 0.8, 0), at(b, land(b, 0) - 0.8, 0), at(b, under, 0), at(a, under, 0), o);
    kit.material = face; kit.quad(at(a, land(a, -t) - 0.8, -t), at(b, land(b, -t) - 0.8, -t), at(b, under, -t), at(a, under, -t), away);
    // the plaster between the posts, a finger proud
    const p = Math.max(a, start(bay(m)) + post), low = (s: number) => Math.min(under - 0.4, land(s, 0) + foot);
    if (b - p > 0.6) {
      kit.quad(at(p, low(p), 0.02), at(b, low(b), 0.02), at(b, under, 0.02), at(p, under, 0.02), o);
      // three small cut stones in the middle of each panel, once loopholes
      if (!detail && b - p > 4) for (const k of [-1, 0, 1]) { const u = (p + b) / 2 + k * 0.37, [x, z] = c.off(u, 0), f = facade(kit, x, z, o.x, o.z); kit.material = 'stoneOld'; f.block(-0.09, 0.09, under - 0.72, under - 0.34, 0.02, 0.07); }
    }
    kit.material = 'stoneOld';
    kit.quad(at(a, y, e), at(b, y, e), at(b, y, -t - e), at(a, y, -t - e), UP);
    for (const [d, n] of [[e, o], [-t - e, away]] as const) kit.quad(at(a, under, d), at(b, under, d), at(b, y, d), at(a, y, d), n);
    if (e) for (const [d0, d1] of [[e, 0], [-t, -t - e]]) kit.quad(at(a, under, d0), at(b, under, d0), at(b, under, d1), at(a, under, d1), DOWN);
    for (const [s, k] of [[a, -1], [b, 1]] as const) if (beside(s) < y - 0.005) {
      const n = v3(w.tx * k, 0, w.tz * k), g = Math.min(land(s, 0), land(s, -t)) - 0.8;
      kit.material = 'wallDressed'; kit.quad(at(s, g, 0), at(s, g, -t), at(s, under, -t), at(s, under, 0), n);
      kit.material = 'stoneOld'; kit.quad(at(s, under, e), at(s, under, -t - e), at(s, y, -t - e), at(s, y, e), n);
    }
  }
}

/** A gate in such a wall: an arch in dressed stone under the teeth, or a way between two piers with iron leaves standing open under a half-round grille. */
export function dressedGate(kit: MeshKit, c: Dressed, g: Gate, detail: Detail) {
  const { path, land, wall } = c, { s } = path.nearest(g.at), t = wall.thick, R = dressReach(g), o = c.out(s), [x, z] = c.off(s, 0), [bx, bz] = c.off(s, -t), front = facade(kit, x, z, o.x, o.z), back = facade(kit, bx, bz, -o.x, -o.z), half = g.width / 2;
  const lands = [-R, -half, 0, half, R].flatMap((u) => [land(s + u, 0), land(s + u, -t)]), floor = Math.max(...lands.slice(2, 8)), foot = Math.min(...lands) - 0.8;
  if (g.piers) {
    const high = floor + g.height, d = 0.14;
    for (const k of [-1, 1]) {
      const [u0, u1] = [Math.min(k * half, k * R), Math.max(k * half, k * R)];
      for (const [m, y0, y1, e] of [['wallDressed', foot, high - 0.25, 0], ['stoneOld', high - 0.25, high, 0.06]] as const) {
        kit.material = m; front.block(u0 - e, u1 + e, y0, y1, -t - d - e, d + e); back.panel(-u1 - e, -u0 + e, y0, y1, d + e);
        if (e && detail < 2) kit.quad(front.at(u0 - e, y0, d + e), front.at(u1 + e, y0, d + e), front.at(u1 + e, y0, -t - d - e), front.at(u0 - e, y0, -t - d - e), DOWN);
      }
    }
    if (detail === 2) return;
    // the iron: a beam from pier to pier, the grille over it, the leaves turned in
    const mid = -t / 2, beam = floor + g.height - 0.85, r = half - 0.06, p = (u: number, y: number, e = mid) => front.at(u, y, e), bar = (a: V3, b: V3, w = 0.035, up = o) => kit.beam(a, b, w, w, up), arc = (q: number, i: number, n: number) => p(Math.cos(Math.PI * i / n) * q, beam + 0.24 + Math.sin(Math.PI * i / n) * q);
    kit.material = 'ironGreen';
    for (const y of [beam, beam + 0.24]) bar(p(-half, y), p(half, y), 0.06, UP);
    const n = detail ? 6 : 12;
    for (const q of detail ? [r] : [r, r * 0.62, r * 0.2]) for (let i = 0; i < n; i++) bar(arc(q, i, n), arc(q, i + 1, n));
    if (!detail) for (let i = 1; i < n; i++) bar(arc(r * 0.2, i, n), arc(r, i, n), 0.022);
    const y0 = floor + 0.06, y1 = beam - 0.06, plate = floor + 0.85;
    for (const k of [-1, 1]) {
      const u = k * (half - 0.05), a = mid, b = mid - half + 0.05;
      for (const w of [1, -1]) kit.quad(p(u + w * 0.015, y0, a), p(u + w * 0.015, y0, b), p(u + w * 0.015, plate, b), p(u + w * 0.015, plate, a), v3(o.z * w, 0, -o.x * w));
      for (const y of detail ? [y1] : [y1, plate, y1 - 0.5]) bar(p(u, y, a), p(u, y, b), 0.045, UP);
      const m = detail ? 2 : 10;
      for (let i = 0; i <= m; i++) { const e = a + (b - a) * i / m; bar(p(u, i % m ? plate : y0, e), p(u, y1, e), i % m ? 0.02 : 0.05); }
    }
    return;
  }
  const high = topOf(c), T = teethOf(c), low = Math.max(floor + g.height + 0.2, Math.min(high(s - R), high(s + R)) - T.moulding - 0.35), n = [12, 6, 4][detail], hole = archHole(g.arch, half, g.height, floor, foot, n, 0, g.rise), rear = hole.map(([u, y]): [number, number] => [-u, y]).reverse(), face = wall.face ?? 'plaster';
  kit.material = face; pierced(front, -R, R, low, low, hole); pierced(back, -R, R, low, low, rear);
  kit.material = 'wallDressed'; reveal(front, hole, 0, -t);
  toothed(kit, c, high, s - R, s + R, Math.max(1, Math.round(2 * R / (detail === 1 ? T.pitch * 2 : T.pitch))), detail, low, [false, false]);
  const boards = g.shut === 'boards', rise = g.rise ?? half, spring = floor + g.height - rise, stone = g.stone ?? 'wallDressed';
  if (detail < 2) {
    voussoirs(front, hole, 0.36, 0.07, [stone], true); voussoirs(back, rear, 0.3, 0.07, ['wallDressed'], true);
    // every other stone of the jambs reaches farther into the wall, and the keystone higher
    if (boards) {
      kit.material = stone; front.block(-0.4, 0.4, floor + g.height + 0.02, floor + g.height + 0.56, 0, 0.09);
      if (!detail) for (let y = floor + 0.4; y < spring + 0.2; y += 0.8) for (const k of [-1, 1]) front.block(Math.min(k * (half + 0.34), k * (half + 0.56)), Math.max(k * (half + 0.34), k * (half + 0.56)), y, y + 0.4, 0, 0.07);
    }
  }
  if (!g.shut) return;
  const leaf = { u: 0, half, y0: foot, spring, rise }, d = Math.min(0.3, t / 2 - 0.03);
  if (boards || detail === 2) {
    kit.material = 'ironGreen'; front.fill(leaf, -d, n); back.fill(leaf, -d, n);
    // two leaves as high as the spring of the arch, their frames, and in one of them a door for people
    if (!detail) { for (const [u0, u1, y0, y1] of [[-half, half, spring - 0.06, spring + 0.06], [-half, half, floor + 2.3, floor + 2.36], [0.02, 0.07, floor, floor + 2.3], [0.95, 1, floor, floor + 2.3]]) front.block(u0, u1, y0, y1, -d, -d + 0.05); kit.material = 'dark'; front.panel(-0.012, 0.012, floor, spring - 0.06, -d + 0.012); }
    return;
  }
  const p = (u: number, y: number) => front.at(u, floor + y, -d), H = g.height - rise, m = detail ? 4 : 14;
  kit.material = 'iron';
  for (let i = 0; i <= m; i++) { const u = -half + 0.03 + (g.width - 0.06) * i / m; kit.beam(p(u, 0.03), p(u, H), i % (m / 2) ? 0.022 : 0.05, i % (m / 2) ? 0.022 : 0.05, o); }
  for (const y of detail ? [H] : [0.06, 0.85, H - 0.55, H]) kit.beam(p(-half, y), p(half, y), 0.045, 0.045, UP);
}
