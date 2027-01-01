import { ShapeUtils, Vector2 } from 'three';
import { v3, type MeshKit, type V3 } from '../../src/world3d/landmarks/meshKit.ts';
import { facade, turned } from '../../src/world3d/landmarks/parts.ts';
import type { Detail } from './build.ts';
import type { Ground, House, P } from './city.ts';
import { drawRoofCaps, roofSeams } from './roofCaps.ts';
import { layTiles } from './roofTiles.ts';

/**
 * Garden walls, gates and fences between the houses of streets already surveyed, 2026 (ticket 1149).
 * Off the Street View of June and September 2026, only looked at; levels held to the laser of 2024, whose ground also gives the gardens behind the walls.
 * Each is drawn with the nearest house. Plan in metres of the project, heights over the sea. Points run left to right as seen from the street; the line is the street face.
 * Dossiers: the file of each street in dossiers/today (545, 548, 568, 532).
 */
type Line = (u: number) => number;
/** An opening in a wall, from `a` to `b` along its length. `foot` over the sea, without it the ground; `head` its top, `rise` of its arch. */
type Gate = { a: number; b: number; head: number; foot?: number; rise?: number; leaf?: string; /** `grille` is open to the ground, `bars` have a sheet of iron below */ kind?: 'boards' | 'bars' | 'grille' | 'folding'; frame?: string; wide?: number; /** a window: its frame ends at the sill */ window?: boolean; slats?: string };
/** A low opening filled with turned balusters. */
type Row = { a: number; b: number; y0: number; y1: number };
type Stretch = {
  from: P; to: P; top: readonly [number, number]; thick?: number; wall: string; cope?: string; gates?: readonly Gate[]; rows?: readonly Row[];
  /** spears or plain bars on the wall: height, finish, step between the bars */
  rail?: { h: number; finish: string; a?: number; b?: number; step?: number };
  /** wire netting on posts */
  net?: { h: number; a?: number; b?: number };
  more?: (s: Seen) => void;
};
type Garden = { runs: readonly Stretch[]; /** the line of what `more` draws where no wall runs */ line?: readonly [P, P]; decks?: readonly { ring: readonly (readonly [number, number, number])[]; finish: string; /** how far its sides go down where no wall hides them */ deep?: number }[]; more?: (s: Omit<Seen, 'l' | 'land'> & { ground: Ground }) => void };

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0), flat = (y: number): Line => () => y;
const rnd = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

/** What is drawn along one stretch: `u` from its left end, `d` out to the street. */
function along(kit: MeshKit, a: P, b: P, ground: Ground, detail: Detail) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, f = facade(kit, a[0], a[1], nx, nz), { at, out } = f;
  const left = v3(-nz, 0, nx), right = left.clone().negate(), back = out.clone().negate();
  const land = (u: number, d = 0) => ground(a[0] + nz * u + nx * d, a[1] - nx * u + nz * d);
  /** A closed body whose foot and head may slope. */
  const body = (finish: string, u0: number, u1: number, y0: Line | number, y1: Line | number, d0: number, d1: number) => {
    const lo = typeof y0 === 'number' ? flat(y0) : y0, hi = typeof y1 === 'number' ? flat(y1) : y1; kit.material = finish;
    const p = [at(u0, lo(u0), d1), at(u1, lo(u1), d1), at(u1, hi(u1), d1), at(u0, hi(u0), d1)], q = [at(u0, lo(u0), d0), at(u1, lo(u1), d0), at(u1, hi(u1), d0), at(u0, hi(u0), d0)];
    kit.quad(p[0], p[1], p[2], p[3], out); kit.quad(q[0], q[1], q[2], q[3], back); kit.quad(q[0], p[0], p[3], q[3], left); kit.quad(q[1], p[1], p[2], q[2], right); kit.quad(q[3], q[2], p[2], p[3], UP); kit.quad(q[0], q[1], p[1], p[0], DOWN);
  };
  /** Upright bars between two rails; every post is stouter. */
  const rails = (finish: string, u0: number, u1: number, y: Line, h: number, d: number, step = .15, spear = .1) => {
    for (const k of [.08, h - .14]) body(finish, u0, u1, u => y(u) + k, u => y(u) + k + .045, d - .02, d + .02);
    const posts = Math.max(1, Math.round((u1 - u0) / 2.4)); for (let i = 0; i <= posts; i++) { const u = Math.min(Math.max(u0 + (u1 - u0) * i / posts, u0 + .03), u1 - .03); body(finish, u - .03, u + .03, y, v => y(v) + h, d - .03, d + .03); }
    if (detail > 1) return; const n = Math.max(1, Math.round((u1 - u0) / (detail ? step * 2 : step)));
    for (let i = 1; i < n; i++) { const u = u0 + (u1 - u0) * i / n; body(finish, u - .011, u + .011, v => y(v) + .08, v => y(v) + h + (i % 2 ? spear : 0), d - .011, d + .011); }
  };
  /** Netting: posts, three rails, and thin wires near by. */
  const net = (u0: number, u1: number, y: Line, h: number, d: number) => {
    const n = Math.max(1, Math.round((u1 - u0) / 2.9)); for (let i = 0; i <= n; i++) { const u = u0 + .03 + (u1 - u0 - .06) * i / n; body('iron', u - .024, u + .024, v => y(v) - .2, v => y(v) + h, d - .024, d + .024); }
    for (const k of [.05, h * .55, h - .05]) body('iron', u0, u1, u => y(u) + k - .011, u => y(u) + k + .011, d - .011, d + .011);
    if (detail) return; for (let k = .3; k < h - .1; k += .3) body('iron', u0, u1, u => y(u) + k, u => y(u) + k + .008, d - .004, d + .004); for (let u = u0 + .3; u < u1; u += .3) body('iron', u - .004, u + .004, v => y(v) + .05, v => y(v) + h - .05, d - .004, d + .004);
  };
  /** A square pier with a flat cap, and on it, if wanted, an urn, a ball or a point. */
  const pier = (finish: string, u: number, half: number, top: number, d: number, urn: boolean | 'ball' | 'point' = false, cap = finish) => {
    body(finish, u - half, u + half, land(u, d) - .5, top, d - half, d + half); body(cap, u - half - .06, u + half + .06, top, top + .1, d - half - .06, d + half + .06);
    if (!urn || detail > 1) return; kit.material = cap; const { x, z } = at(u, 0, d);
    if (urn === 'point') { const k = half * .82, y = top + .1, tip = at(u, y + .42, d), c = [[-k, k], [k, k], [k, -k], [-k, -k]].map(([a, b]) => at(u + a, y, d + b)), ways = [out, right, back, left]; c.forEach((q, i) => kit.tri(q, c[(i + 1) % 4], tip, ways[i].clone().setY(.5))); return; }
    if (urn === 'ball') { turned(kit, x, z, [[.1, top + .1], [.06, top + .15], [.13, top + .22], [.15, top + .3], [.12, top + .38], [0, top + .43]], detail ? 6 : 10); return; }
    turned(kit, x, z, [[.16, top + .1], [.07, top + .2], [.1, top + .26], [.23, top + .48], [.25, top + .58], [.17, top + .62], [0, top + .66]], detail ? 6 : 10);
  };
  /** A climber over the face and the head of a wall: an uneven coat of leaves, its lower edge ragged. */
  const ivy = (u0: number, u1: number, y0: Line, y1: Line, thick: number, deep = .2) => {
    const nu = Math.max(2, Math.round((u1 - u0) / (detail ? 1 : .42))), h = y1((u0 + u1) / 2) - y0((u0 + u1) / 2), nv = Math.max(2, Math.round(h / (detail ? .9 : .4)));
    const spot = (i: number, j: number): V3 => {
      const u = u0 + (u1 - u0) * i / nu + (i && i < nu ? (rnd(i, j) - .5) * .2 : 0), lo = y0(u) + (rnd(i, 91) - .35) * Math.min(.7, h * .3), hi = y1(u) + (rnd(i, 17) - .3) * .14, end = i === 0 || i === nu;
      if (j > nv) return at(u, j === nv + 1 ? hi - .02 : hi - .55 - rnd(i, 5) * .3, j === nv + 1 ? -thick - .1 : -thick - .03);
      return at(u, lo + (hi - lo) * j / nv + (j && j < nv ? (rnd(j, i) - .5) * .16 : 0), end || j === 0 ? .01 : deep * (.45 + .55 * rnd(i + 3, j + 7)));
    };
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv + 2; j++) { const way = j < nv ? out : j === nv ? UP : back; kit.material = rnd(i * 3 + j, j + 40) < .3 ? 'leaf' : 'hedge'; const [a0, b0, b1, a1] = [spot(i, j), spot(i + 1, j), spot(i + 1, j + 1), spot(i, j + 1)]; kit.tri(a0, b0, b1, way); kit.tri(a0, b1, a1, way); }
  };
  return { f, l, land, body, rails, net, pier, ivy };
}
type Seen = ReturnType<typeof along> & { kit: MeshKit; detail: Detail };

/** Turned balusters under a flat rail, standing on a low wall. */
function balusters({ kit, detail, f, body }: Seen, finish: string, rail: string, a: number, b: number, y0: number, y1: number, d = -.15) {
  body(rail, a, b, y1 - .07, y1, d - .09, d + .09); if (detail > 1) return body(finish, a, b, y0, y1 - .07, d - .04, d + .04);
  const n = Math.max(2, Math.round((b - a) / (detail ? .5 : .25))), h = y1 - .07 - y0; kit.material = finish;
  for (let i = 0; i < n; i++) { const { x, z } = f.at(a + (b - a) * (i + .5) / n, 0, d); turned(kit, x, z, [[.07, y0 - .01], [.07, y0 + h * .1], [.035, y0 + h * .2], [.075, y0 + h * .42], [.035, y0 + h * .8], [.065, y0 + h * .92], [.065, y1 - .06]], detail ? 5 : 8); }
}
/** One straight stretch: the wall cut by its gates, its coping, what stands on it. */
function stretch(kit: MeshKit, r: Stretch, ground: Ground, detail: Detail) {
  const s = along(kit, r.from, r.to, ground, detail), { l, land, body } = s, t = r.thick ?? .3, [p, q] = r.top, top: Line = u => p + (q - p) * u / l, foot: Line = u => Math.min(land(u, .25), land(u, -t - .25)) - .4;
  const cuts = [...(r.gates ?? []), ...(r.rows ?? [])].sort((x, y) => x.a - y.a);
  const solid = (a: number, b: number) => { const n = Math.max(1, Math.ceil((b - a) / (detail ? 8 : 4))); for (let i = 0; i < n; i++) { const u = a + (b - a) * i / n, v = a + (b - a) * (i + 1) / n; body(r.wall, u, v, foot, top, -t, 0); } };
  let u = 0; for (const c of cuts) { if (c.a > u + .01) solid(u, c.a); u = c.b; } if (u < l - .01) solid(u, l);
  const cope = (a: number, b: number) => r.cope && body(r.cope, a, b, v => top(v) - .01, v => top(v) + .09, -t - .05, .05);
  u = 0; for (const g of (r.gates ?? []).filter(g => g.head > Math.max(top(g.a), top(g.b)) - .05)) { cope(u, g.a); u = g.b; } cope(u, l);
  for (const g of r.gates ?? []) {
    const low = g.foot ?? Math.max(land(g.a), land(g.b)) + .06, rise = g.rise ?? 0, half = (g.b - g.a) / 2, m = g.a + half, spring = g.head - rise;
    // the sill, the wall over the opening and the frame
    body(g.window ? r.wall : g.frame ?? r.cope ?? r.wall, g.a, g.b, foot, low, -t, g.window ? 0 : .04);
    const n = rise ? (detail ? 4 : 8) : 1, arc = (v: number) => rise ? spring + rise * Math.sqrt(Math.max(0, 1 - ((v - m) / half) ** 2)) : g.head;
    if (g.head < Math.min(top(g.a), top(g.b)) - .05) for (let i = 0; i < n; i++) { const v0 = g.a + 2 * half * i / n, v1 = g.a + 2 * half * (i + 1) / n, y0 = arc(v0), y1 = arc(v1); body(r.wall, v0, v1, v => y0 + (y1 - y0) * (v - v0) / (v1 - v0), top, -t, 0); }
    if (g.frame && detail < 2) { const w = g.wide ?? .15; for (const e of [g.a - w, g.b]) body(g.frame, e, e + w, v => g.window ? low - .14 : land(v) - .2, spring, -.02, .05);
      for (let i = 0; i < n; i++) { const v0 = g.a - w + (2 * half + 2 * w) * i / n, v1 = g.a - w + (2 * half + 2 * w) * (i + 1) / n, c = (v: number) => m + (v - m) * half / (half + w), y0 = arc(c(v0)), y1 = arc(c(v1)); body(g.frame, v0, v1, v => y0 + (y1 - y0) * (v - v0) / (v1 - v0), v => y0 + (y1 - y0) * (v - v0) / (v1 - v0) + w, -.02, .05); } }
    const leaf = g.leaf ?? 'iron', high = g.slats ? low + (g.head - low) * .65 : spring, d = -Math.min(.2, t * .6);
    if (g.kind === 'bars' || g.kind === 'grille') { s.rails(leaf, g.a + .02, g.b - .02, flat(low), g.head - low, d, .13, rise ? 0 : .08); if (g.kind === 'bars') body(leaf, g.a + .03, g.b - .03, low + .1, low + (g.head - low) * .36, d - .012, d + .012); body(leaf, m - .03, m + .03, low, g.head, d - .03, d + .03); continue; }
    body(leaf, g.a, g.b, low, high, d - .05, d);
    if (rise && !g.slats) for (let i = 0; i < n; i++) { const v0 = g.a + 2 * half * i / n, v1 = g.a + 2 * half * (i + 1) / n, y0 = arc(v0), y1 = arc(v1); body(leaf, v0, v1, high, v => y0 + (y1 - y0) * (v - v0) / (v1 - v0), d - .05, d); }
    if (g.slats) { body('iron', g.a, g.b, high, high + .07, d - .06, d + .02); const k = Math.round(2 * half / .2); for (let i = 0; i < k; i++) { const v = g.a + 2 * half * (i + .5) / k; body(g.slats, v - .075, v + .075, high + .07, v2 => arc(v2), d - .04, d - .01); } body('dark', g.a, g.b, high + .07, arc(g.a + .04), d - .07, d - .05); }
    if (detail) continue;
    const step = g.kind === 'folding' ? 2 * half / 4 : .16; for (let v = g.a + step; v < g.b - .03; v += step) body('iron', v - (g.kind ? .018 : .006), v + (g.kind ? .018 : .006), low, high, d, d + .004);
    if (g.kind === 'folding') for (let i = 0; i < 4; i++) body('glass', g.a + step * (i + .2), g.a + step * (i + .8), high - .5, high - .14, d, d + .006);
  }
  for (const w of r.rows ?? []) {
    body(r.wall, w.a, w.b, foot, w.y0, -t, 0); body(r.wall, w.a, w.b, w.y1, top, -t, 0);
    const n = Math.max(2, Math.round((w.b - w.a) / (detail ? .5 : .25))), h = w.y1 - w.y0; if (detail > 1) { body(r.wall, w.a, w.b, w.y0, w.y1, -t * .6, -t * .4); continue; }
    kit.material = r.wall; for (let i = 0; i < n; i++) { const { x, z } = s.f.at(w.a + (w.b - w.a) * (i + .5) / n, 0, -t / 2); turned(kit, x, z, [[.075, w.y0 - .01], [.075, w.y0 + h * .1], [.04, w.y0 + h * .18], [.085, w.y0 + h * .4], [.04, w.y0 + h * .78], [.075, w.y0 + h * .9], [.075, w.y1 + .01]], detail ? 5 : 8); }
  }
  const over: Line = v => top(v) + (r.cope ? .09 : 0);
  if (r.rail) s.rails(r.rail.finish, r.rail.a ?? 0, r.rail.b ?? l, over, r.rail.h, -t / 2, r.rail.step);
  if (r.net) s.net(r.net.a ?? 0, r.net.b ?? l, over, r.net.h, -t / 2);
  r.more?.({ ...s, kit, detail });
}

/** A narrow roof of tiles over a gate: two slopes along the wall. */
function hood(s: Seen, a: number, b: number, eave: number, ridge: number, d0: number, d1: number) {
  const { at } = s.f, m = (d0 + d1) / 2, slopes = [[at(a, eave, d1), at(b, eave, d1), at(b, ridge, m), at(a, ridge, m)], [at(b, eave, d0), at(a, eave, d0), at(a, ridge, m), at(b, ridge, m)]];
  s.kit.material = 'tile'; for (const face of slopes) if (s.detail) s.kit.fan(face, UP); else layTiles(s.kit, [face]);
  s.kit.material = 'limeFaint'; for (const [u, way] of [[a, -1], [b, 1]] as const) s.kit.tri(at(u, eave, d0), at(u, eave, d1), at(u, ridge, m), s.f.at(way, 0, 0).sub(s.f.at(0, 0, 0)));
  s.kit.quad(at(a, eave, d0), at(b, eave, d0), at(b, eave, d1), at(a, eave, d1), DOWN);
  if (!s.detail) drawRoofCaps(s.kit, roofSeams(slopes, () => false));
}
/** Lengths of a polyline, each with the heights of its ends. */
const bent = (points: readonly (readonly [number, number, number])[], rest: Omit<Stretch, 'from' | 'to' | 'top'>): Stretch[] => points.slice(1).map(([x, z, y], i) => ({ from: [points[i][0], points[i][1]], to: [x, z], top: [points[i][2], y], ...rest }));

/** The level of a garden that its walls hold up. */
function deck(kit: MeshKit, ring: readonly (readonly [number, number, number])[], finish: string, deep = 0) {
  kit.material = finish; const p = ring.map(([x, z, y]) => v3(x, y, z)); for (const t of ShapeUtils.triangulateShape(ring.map(([x, z]) => new Vector2(x, z)), [])) kit.tri(p[t[0]], p[t[1]], p[t[2]], UP);
  if (!deep) return; const turn = ring.reduce((a, [x, z], i) => { const [u, v] = ring[(i + 1) % ring.length]; return a + x * v - u * z; }, 0) > 0 ? 1 : -1; kit.material = 'foot';
  p.forEach((a, i) => { const b = p[(i + 1) % p.length], low = (q: V3) => v3(q.x, q.y - deep, q.z); kit.quad(low(a), low(b), b, a, v3((b.z - a.z) * turn, 0, (a.x - b.x) * turn)); });
}

const OLD = 'limeWarm';
/** A fence of ribbed sheet on a frame. */
const sheets = (s: Seen, top: number) => { s.body('ironGreen', 0, s.l, u => s.land(u) + .04, top, -.1, -.07); s.body('doorGreen', 0, s.l, top - .42, top, -.07, -.045); if (!s.detail) for (let u = .18; u < s.l; u += .18) s.body('doorGreen', u - .012, u + .012, v => s.land(v) + .06, top - .44, -.07, -.055); };
/** A band of rusty ribbed sheet, from one height to another. */
const hoarding = (s: Seen, low: number, top: number) => { s.body('plasterOrange', 0, s.l, low, top, -.14, -.09); if (!s.detail) for (let u = .2; u < s.l; u += .2) s.body('terracotta', u - .012, u + .012, low + .03, top - .03, -.09, -.078); };
/** The low swelling over an arched gate. */
const crown = (s: Seen, y: number) => { const m = s.l / 2; s.body('stoneAnca', .5, m, y - .01, u => y + .16 * (u - .5) / (m - .5), -.33, .04); s.body('stoneAnca', m, s.l - .5, y - .01, u => y + .16 * (s.l - .5 - u) / (m - .5), -.33, .04); };
/** The white plinth of the red wall. */
const red = (s: Seen) => s.body('limeFaint', 0, s.l, u => s.land(u, .2) - .3, u => s.land(u, .2) + .16, 0, .03);
const gardens = new Map<number, Garden>([
  // Rua Venâncio Rodrigues. The old garden at the corner of Rua Alexandre Herculano, five metres over the street: worn plaster over rubble, a door under a flat arch, netting on top.
  // The length north of it is in the record of 1667 and stays there.
  [1513218098, { runs: [
    { from: [515.12, 89.1], to: [515.12, 104.2], top: [80.1, 80.1], wall: OLD, cope: 'stoneOld', thick: .34, net: { h: 2.05 }, more: ({ body, l, land }) => { body('foot', 0, l, u => land(u, .3) - .3, u => 74.6 + (75.4 - 74.6) * u / l, 0, .03); body(OLD, 0, l, 78.75, 78.87, 0, .07); body('limeGrey', l - .55, l + .05, u => land(u, .3) - .3, 80.05, 0, .06); } },
    { from: [515.12, 104.2], to: [525.2, 104.3], top: [80.1, 80.3], wall: OLD, cope: 'stoneOld', thick: .34, net: { h: 2.05 }, more: ({ body, l, land }) => { body('foot', 0, l, u => land(u, .3) - .3, u => 75.4 + (77.5 - 75.4) * u / l, 0, .03); body('limeGrey', -.05, .55, u => land(u, .3) - .3, 80.05, 0, .06); body(OLD, .6, l, 78.75, 78.87, 0, .07); } },
    { from: [525.2, 104.3], to: [532.3, 104.35], top: [80.3, 80.5], wall: OLD, cope: 'stoneOld', thick: .34, net: { h: 2.05 }, gates: [{ a: 3.2, b: 4.85, head: 79.2, rise: .24, leaf: 'doorGreen', slats: 'limeGrey', frame: 'stone' }],
      more: ({ body, land }) => { for (const u of [1.75, 5.5]) body('limeGrey', u, u + .75, v => land(v, .3) - .3, 80.28, 0, .06); for (const [a, b] of [[0, 1.75], [2.5, 3.05], [5, 5.5], [6.25, 7.1]] as const) { body('rubbleWarm', a, b, v => land(v, .3) - .3, v => 77.6 + .9 * Math.max(0, 1 - Math.abs(v - 4) / 3.2), 0, .035); body(OLD, a, b, 79.12, 79.24, 0, .07); } } },
    { from: [532.3, 104.35], to: [539.3, 104.4], top: [80.45, 80.5], wall: 'rubbleWarm', thick: .34, net: { h: 2.05, a: 0, b: 7 } },
  ], decks: [{ finish: 'lawn', ring: [[515.3, 73.9, 79.2], [520.4, 73.9, 79.4], [520.4, 79.7, 79.4], [529.5, 80.5, 80.2], [529.1, 89.3, 80.3], [539.2, 89.3, 80.4], [539.2, 104.3, 80.35], [530, 104.2, 80.05], [515.3, 104.1, 79.5]] }] }],

  // 367 to Rua Alexandre Herculano: from the corner of 2899 a pink stub, the iron gates of the yard between stone piers, then white walls with green spears stepping down to the corner.
  [1681006807, { runs: [
    { from: [491.1, 144.75], to: [491.15, 143.6], top: [77.24, 77.24], wall: 'limeBlush', cope: 'stoneOld', rail: { h: .9, finish: 'iron' } },
    { from: [491.15, 143.6], to: [491.2, 140.1], top: [76.2, 76.15], wall: 'stoneOld', gates: [{ a: .32, b: 2.74, head: 78, kind: 'grille' }], more: ({ pier }) => { pier('stoneOld', .15, .17, 78.15, -.15); pier('stoneOld', 2.93, .19, 78.15, -.15); pier('stoneOld', 3.32, .17, 77.2, -.15); } },
    { from: [491.2, 140.1], to: [491.25, 135.35], top: [76.4, 76.25], wall: 'white', cope: 'stoneOld', rail: { h: .95, finish: 'doorGreen', b: 4.55 }, more: ({ pier, l }) => pier('stoneOld', l, .19, 77.15, -.15) },
    { from: [491.25, 135.35], to: [491.3, 130.2], top: [75.9, 75.6], wall: 'white', cope: 'stoneOld', rail: { h: .9, finish: 'doorGreen', a: .2, b: 4.95 }, more: ({ pier, l }) => pier('stoneOld', l, .19, 76.55, -.15) },
    { from: [491.3, 130.2], to: [491.45, 128.3], top: [75.4, 75.4], wall: 'stoneOld', gates: [{ a: .2, b: 1.7, head: 76.5, kind: 'bars', leaf: 'doorGreen' }], more: ({ pier, l }) => pier('stoneOld', l, .19, 76.5, -.15) },
    { from: [491.45, 128.3], to: [491.9, 123.9], top: [75.65, 75.65], wall: 'white', cope: 'stoneOld', rail: { h: 1, finish: 'doorGreen', a: .2, b: 4.2 }, more: ({ pier, l }) => pier('stoneOld', l, .19, 76.8, -.15) },
    { from: [491.9, 123.9], to: [491.7, 119.2], top: [74.9, 74.75], wall: 'white', cope: 'stoneOld', rail: { h: .95, finish: 'doorGreen', a: .2, b: 4.5 }, more: ({ pier, l }) => pier('stoneOld', l, .19, 75.75, -.15) },
    { from: [491.7, 119.2], to: [488.2, 118.3], top: [74.8, 74.85], wall: 'white', cope: 'stoneOld', rail: { h: .95, finish: 'doorGreen', a: .2 } },
  ] }],

  // East of 850: the end of its railing, the gate to the drive between piers with urns, the folding doors under the terrace, a red panel, an iron gate.
  [1040733274, { runs: [
    { from: [572.95, 105.25], to: [578.75, 105.4], top: [84.63, 84.63], wall: 'rough', cope: 'stoneOld', thick: .26, rail: { h: 1.15, finish: 'iron', a: .1, b: 5.5, step: .19 } },
    { from: [582.75, 105.45], to: [595.9, 105.6], top: [86.62, 86.72], wall: 'limeAsh', cope: 'stoneOld', gates: [{ a: 1.55, b: 3.95, head: 85.3, leaf: 'limeOlive', kind: 'folding' }], more: ({ body }) => body('limeMadder', 4.6, 12.55, 85, 86.6, 0, .03) },
    { from: [595.9, 105.6], to: [600, 105.75], top: [86.35, 86.35], wall: 'limeDark', cope: 'stoneOld', gates: [{ a: .35, b: 1.5, head: 86.75, leaf: 'iron', kind: 'bars' }], rail: { h: 1, finish: 'iron', a: 2.2, b: 4.05 }, more: ({ pier, body, land }) => { pier('limeAsh', .12, .2, 86.8, -.15); pier('limeAsh', 1.85, .33, 86.8, -.15); body('iron', .35, 1.5, land(1, 0) + .06, 86.7, -.26, -.24); } },
    { from: [582.75, 96.2], to: [582.75, 105.3], top: [86.3, 86.5], wall: 'limeAsh', thick: .25 },
  ], decks: [{ finish: 'lawn', ring: [[582.75, 105.3, 86.1], [582.75, 93.6, 86.1], [585.3, 93.6, 86.1], [585.3, 96.1, 86.1], [597.6, 96.1, 86.1], [597.6, 90.2, 86.1], [599.3, 90.2, 86.1], [599.3, 105.6, 86.1]] }],
  more: ({ kit, detail, ground }) => { const s = along(kit, [578.75, 105.4], [582.75, 105.45], ground, detail); s.pier('rough', .42, .36, 86.1, -.15, true, 'stoneOld'); s.pier('limeAsh', 3.72, .3, 86.5, -.15, true, 'stoneOld'); const y = Math.max(s.land(.8), s.land(3.4)) + .08; s.rails('ironGreen', .8, 3.4, flat(y), 2.75, -.15, .14, .12); s.body('ironGreen', .84, 3.36, y + .1, y + 1, -.165, -.135); s.body('ironGreen', 2.07, 2.13, y, y + 2.75, -.18, -.12); } }],

  // 2773: the sheet gate at the west end of its railing, the garden gate between piers and the shutter under a flat slab at the east end.
  [166198332, { runs: [], line: [[599.35, 106.1], [615.75, 106.55]], more: ({ kit, detail, ground }) => {
    const s = along(kit, [599.35, 106.1], [615.75, 106.55], ground, detail), { land } = s;
    s.body('slate', .8, 3.4, Math.max(land(.8), land(3.4)) + .05, 86.5, .02, .07); s.body('iron', 2.07, 2.13, Math.max(land(.8), land(3.4)) + .05, 86.5, .07, .09);
    for (const u of [11.75, 13.15]) s.pier('limeDark', u, .2, 87.9, 0, false, 'stoneOld'); const y = land(12.5) + .06; s.rails('iron', 11.95, 12.95, flat(y), 1.5, 0, .12, .08);
    // the slab and its jambs stand two metres deep
    s.body('limeAsh', 13.35, 13.65, land(13.4) - .4, 88.3, -2, -.1); s.body('limeAsh', 16.15, 16.38, land(16.2) - .4, 88.3, -2, -.1); s.body('stoneOld', 13.3, 16.4, 88.3, 88.68, -2.05, 0); s.body('ironGreen', 13.65, 16.15, Math.max(land(13.7), land(16.1)) + .03, 88.3, -.35, -.28);
    if (!detail) for (let h = 86.6; h < 88.2; h += .14) s.body('slate', 13.65, 16.15, h, h + .012, -.28, -.274);
  } }],

  // The corner of Rua de Tomar: a white wall bent round the garden, three openings with turned balusters, a climber at the bend.
  [2027846957, { runs: [
    ...([[[622.4, 135.6], [625.5, 132.5], 91, 91.15], [[625.5, 132.5], [627.1, 130.2], 91.15, 91.25, .45, 2.35], [[627.1, 130.2], [627.9, 128.6], 91.25, 91.35], [[627.9, 128.6], [628.2, 126.6], 91.35, 91.35, .15, 1.85], [[628.2, 126.6], [627.7, 125.2], 91.35, 91.35], [[627.7, 125.2], [626.4, 124.3], 91.35, 91.3], [[626.4, 124.3], [624.2, 123.5], 91.3, 91.2, .25, 2.1], [[624.2, 123.5], [621.8, 122.9], 91.2, 91.05], [[621.8, 122.9], [618.65, 121.65], 90, 90]] as [P, P, number, number, number?, number?][])
      .map(([from, to, p, q, a, b]): Stretch => ({ from, to, top: [p, q], wall: 'limeOld', cope: 'limeFaint', thick: .28, rows: a === undefined ? [] : [{ a, b: b!, y0: 90.4, y1: 91.02 }],
        more: from[0] === 627.7 ? s => s.ivy(-.1, s.l + .1, u => s.land(u) + .2, flat(91.45), .3, .32) : from[0] === 626.4 ? s => s.ivy(.05, 1.5, flat(89.2), flat(90.5), 0, .26) : undefined })),
  ], decks: [{ finish: 'lawn', ring: [[618.7, 121.8, 89.4], [621.8, 123, 89.4], [624.2, 123.6, 89.4], [626.4, 124.4, 89.4], [627.6, 125.3, 89.4], [628.1, 126.6, 89.4], [627.8, 128.6, 89.4], [627, 130.1, 89.4], [625.4, 132.4, 89.4], [622.4, 135.4, 89.35], [619.1, 135.1, 89.35], [612.7, 129.4, 89.4], [618.7, 129.2, 89.4]] }] }],

  // East of 2529: a door in a white wall, then the garden wall under a climber as far as 2242.
  [1537582162, { runs: [
    { from: [469.05, 101.6], to: [470.5, 101.68], top: [77.3, 77.3], wall: 'limeOld', cope: 'limeFaint', gates: [{ a: .28, b: 1.12, head: 76.15, leaf: 'doorGreen', frame: 'stone' }] },
    { from: [470.5, 101.68], to: [482.7, 102.35], top: [76.1, 76], wall: 'limeOld', thick: .28, more: s => s.ivy(.02, s.l - .05, u => s.land(u) + .42, flat(76.22), .28, .24) },
  ] }],

  // West of 1844: the garden before its blind side: low stone walls, iron bars, four piers, two narrow gates.
  [1700290840, { runs: [
    { from: [396.2, 115.95], to: [395.05, 115.93], top: [77.8, 77.8], wall: 'stoneDark', cope: 'stoneOld' },
    { from: [395.05, 115.93], to: [391.85, 115.85], top: [76.98, 77], wall: 'stoneDark', cope: 'stoneOld', rail: { h: .85, finish: 'iron' } },
    { from: [391.85, 115.85], to: [389.05, 115.78], top: [77.05, 77.05], wall: 'stoneDark', gates: [{ a: .35, b: 1.3, head: 77.9, leaf: 'iron', kind: 'bars' }, { a: 1.6, b: 2.5, head: 77.8, leaf: 'doorGreen' }], more: ({ pier }) => { for (const u of [.15, 1.45, 2.65]) pier('stoneDark', u, .17, 78.15, -.15, false, 'stoneOld'); } },
    { from: [389.05, 115.78], to: [384.15, 115.65], top: [77.05, 77.15], wall: 'stoneDark', cope: 'stoneOld', rail: { h: .85, finish: 'iron' }, more: ({ pier, l }) => pier('stoneDark', l - .2, .2, 78.2, -.15, false, 'stoneOld') },
  ] }],

  // Estrada da Beira (548). 1609, the yellow mansion: sheet gates and a bent wall to the north, then along the street two arched gates in panels, stone piers with points, spears between them.
  [847133899, { runs: [
    { from: [118.6, 623.3], to: [121.3, 627.7], top: [21.75, 21.85], wall: 'foot', gates: [{ a: .08, b: 5.08, head: 23.6, leaf: 'dark' }] },
    { from: [121.3, 627.7], to: [124.5, 631.6], top: [23.72, 23.76], wall: 'yellow', more: ({ body, l, land }) => body('limeFaint', l - .3, l + .05, land(l) - .4, 23.86, -.34, .04) },
    { from: [124.5, 631.6], to: [125.95, 633.4], top: [23.76, 23.76], wall: 'limeFaint', gates: [{ a: .42, b: 2, head: 23.76, leaf: 'dark' }] },
    ...bent([[125.95, 633.4, 23.76], [124.9, 634.9, 23.76], [124.15, 636.6, 23.76], [124.2, 638.6, 23.76], [125.35, 641.05, 23.76]], { wall: 'yellow' }),
    { from: [125.35, 641.05], to: [127.45, 643.2], top: [24.72, 24.72], wall: 'yellow', cope: 'stoneAnca', gates: [{ a: .95, b: 1.95, head: 24.42, rise: .42, kind: 'grille', frame: 'stoneOld', wide: .24 }], more: s => { s.pier('stoneOld', .05, .22, 23.85, -.08, 'point'); s.pier('stoneOld', s.l, .22, 23.85, -.08, 'point'); crown(s, 24.81); } },
    { from: [127.45, 643.2], to: [133.55, 649.55], top: [22.42, 22.45], wall: 'yellow', cope: 'stoneAnca', rail: { h: 1.15, finish: 'iron', a: .25, b: 8.55 }, more: s => { for (const u of [2.75, 5.75, s.l]) s.pier('stoneOld', u, .22, 23.85, -.15, 'point'); } },
    { from: [133.55, 649.55], to: [135.05, 651.05], top: [24.72, 24.72], wall: 'yellow', cope: 'stoneAnca', gates: [{ a: .62, b: 1.62, head: 24.42, rise: .42, kind: 'grille', frame: 'stoneOld', wide: .24 }], more: s => crown(s, 24.81) },
  ] }],

  // 4604: the yard wall before the decayed house, rust below; east of it the old wall of the quinta, broken by one entry.
  [1815754984, { runs: [
    { from: [145.25, 662.45], to: [148.35, 666.4], top: [23.88, 23.93], wall: 'limeGrey', cope: 'stoneDark', thick: .25, more: ({ body, l, land }) => body('limeMadder', 0, l, u => land(u, .2) - .3, u => land(u, .2) + .68, 0, .025) },
    ...bent([[156.75, 675.9, 24.4], [165.1, 687.4, 24.85], [172.85, 697.9, 25.42], [173.8, 699.2, 25.68]], { wall: 'rubbleDark', cope: 'stoneDark', thick: .45 }),
    ...bent([[177.4, 703, 26.15], [179.3, 705.1, 25.62], [181.6, 707.7, 25.88], [184.6, 711.1, 26.1], [190.5, 723, 26.7], [196.2, 735.2, 27.25], [201.3, 742.2, 27.75], [206.5, 750.4, 28.1]], { wall: 'rubbleDark', cope: 'stoneDark', thick: .45 }),
  ] }],

  // 3031: a rose wall with piers of blocks, a wicket and a pair of gates of iron lattice; on the side of the yard to the south a plain high wall.
  [1938053350, { runs: [
    { from: [161.4, 702.6], to: [153.1, 687.5], top: [24.2, 23.74], wall: 'limeBlush', cope: 'stoneOld', gates: [{ a: 9.74, b: 10.89, head: 24.78, kind: 'grille' }, { a: 12.08, b: 14.25, head: 24.86, kind: 'grille' }], more: s => {
      const { body, land, rails } = s, y: Line = u => 24.29 - .46 * u / s.l; body('stoneOld', 0, 9.74, u => land(u, .2) - .3, u => land(u, .2) + .22, 0, .03); body('stoneOld', 15.4, s.l, u => land(u, .2) - .3, u => land(u, .2) + .3, 0, .03);
      for (const [a, b] of [[.1, 6.2], [6.8, 9.1], [15.4, 16.6]] as const) rails('iron', a, b, y, .5, -.15, .12, 0);
      for (const [a, b, top] of [[6.2, 6.8, 24.8], [9.1, 9.74, 24.72], [10.89, 12.08, 24.75], [14.25, 15.4, 24.65], [16.6, s.l, 24.5]] as const) { body('stoneOld', a, b, u => land(u) - .5, top, -.42, .07); if (!s.detail) for (let k = 1; k < 5; k++) body('stoneDark', a, b, land(a) + .32 * k, land(a) + .32 * k + .02, .07, .074); }
    } },
    { from: [143, 713.3], to: [158.8, 704.3], top: [24.7, 25.05], wall: 'limeRose', cope: 'stoneOld', thick: .2 },
    { from: [158.8, 704.3], to: [161.4, 702.6], top: [24.2, 24.2], wall: 'limeBlush', cope: 'stoneOld', rail: { h: .5, finish: 'iron', step: .12 } },
  ] }],

  // 2817: the same between the stone garage and the red house.
  [2119177309, { runs: [
    { from: [149.95, 684.3], to: [143.5, 677.4], top: [23.16, 22.84], wall: 'limeBlush', cope: 'stoneOld', gates: [{ a: 3.2, b: 4.15, head: 23.95, kind: 'grille' }], more: s => {
      const { body, land, rails } = s, y: Line = u => 23.25 - .32 * u / s.l; body('stoneOld', 0, 2.65, u => land(u, .2) - .3, u => land(u, .2) + .2, 0, .03); body('stoneOld', 4.65, s.l, u => land(u, .2) - .3, u => land(u, .2) + .2, 0, .03);
      rails('iron', .05, 2.65, y, .62, -.15, .1, 0); rails('iron', 4.65, s.l - .3, y, .62, -.15, .1, 0); s.pier('stoneOld', 2.92, .27, 23.92, -.15); s.pier('stoneOld', 4.4, .25, 23.9, -.15);
    } },
  ] }],

  // 2692, the red house: white bands, a door with lattice lights under a little roof of tiles, a green gate left open on the drive.
  [352992560, { runs: [
    { from: [143.5, 677.4], to: [141.11, 674.06], top: [22.92, 22.8], wall: 'mosaicRed', cope: 'limeFaint', rail: { h: .69, finish: 'doorGreen', a: .5, step: .14 }, more: s => { red(s); s.pier('mosaicRed', .22, .24, 23.92, -.15, false, 'limeFaint'); } },
    { from: [141.11, 674.06], to: [139.92, 672.4], top: [24.56, 24.56], thick: .4, wall: 'mosaicRed', gates: [{ a: .48, b: 1.56, head: 24.1, leaf: 'doorGreen', frame: 'limeFaint', wide: .3 }], more: s => {
      s.body('limeFaint', .18, 1.86, 24.38, 24.56, -.02, .06); hood(s, -.25, s.l + .25, 24.56, 24.86, -.75, .36); if (s.detail) return;
      for (const a of [.58, 1.1]) { s.body('dark', a, a + .36, 22.95, 23.95, -.2, -.192); for (let k = 1; k < 4; k++) s.body('doorGreen', a + .09 * k - .012, a + .09 * k + .012, 22.95, 23.95, -.192, -.18); for (let k = 1; k < 10; k++) s.body('doorGreen', a, a + .36, 22.95 + .1 * k - .012, 22.95 + .1 * k + .012, -.192, -.18); } } },
    { from: [139.92, 672.4], to: [137.7, 669.3], top: [22.78, 22.64], wall: 'mosaicRed', cope: 'limeFaint', rail: { h: .69, finish: 'doorGreen', step: .14 }, more: s => { red(s); s.body('doorGreen', s.l + .02, s.l + .07, s.land(s.l) + .06, 23.55, -1.35, -.05); } },
    { from: [135.3, 667.5], to: [134.6, 666.7], top: [22.7, 22.7], wall: 'mosaicRed', cope: 'limeFaint', more: s => { red(s); s.pier('mosaicRed', .22, .22, 23.6, -.15, false, 'limeFaint'); } },
  ] }],

  // 2337: a low wall, stone piers with balls, green bars; the gate to the drive at the north end between two urns.
  [789254678, { runs: [
    { from: [134.5, 666.6], to: [123.6, 654.15], top: [22.26, 22.3], wall: 'limeTan', cope: 'stoneOld', gates: [{ a: 4.25, b: 5.3, head: 23.35, leaf: 'doorGreen', kind: 'grille' }], more: s => {
      for (const [a, b] of [[.35, 3.78], [5.8, 9.3], [9.8, 12.8], [13.3, 16.25]] as const) s.rails('doorGreen', a, b, flat(22.37), 1, -.15, .15, .08);
      for (const u of [.12, 4.02, 5.55, 9.55, 13.05]) s.pier('stoneOld', u, .23, 23.48, -.15, 'ball'); s.pier('stoneOld', s.l, .25, 23.5, -.15, true); } },
    { from: [123.6, 654.15], to: [121.6, 651.55], top: [22.2, 22.2], wall: 'limeTan', gates: [{ a: .27, b: 3, head: 23.2, leaf: 'doorGreen', kind: 'bars' }], more: s => s.pier('stoneOld', s.l, .25, 23.5, -.15, true) },
  ], decks: [{ finish: 'lawn', ring: [[134, 666.6, 21.97], [123.35, 654.4, 21.97], [121.3, 656.2, 21.97], [118.75, 657, 21.97], [123.1, 661.95, 21.97], [124.6, 660.6, 21.97], [128.3, 664.7, 21.97], [131, 669, 21.97]] }] }],

  // 3235: madder as far as the wicket, then rose with a white top and spears, bent round the corner to the drive in the west.
  [752955158, { runs: [
    { from: [121.4, 651.3], to: [117.2, 647.1], top: [22.42, 22.38], wall: 'limeMadder', cope: 'white', rail: { h: .55, finish: 'iron', a: .2, b: 5.7 } },
    { from: [117.2, 647.1], to: [115.6, 645.45], top: [22.4, 22.4], wall: 'limeBlush', gates: [{ a: .42, b: 1.5, head: 23.1, kind: 'bars' }], more: s => { for (const u of [.2, 1.72]) s.pier('limeBlush', u, .21, 23.1, -.15, 'point', 'stoneOld'); } },
    ...bent([[115.6, 645.45, 22.42], [113.1, 643.3, 22.42], [108.85, 640.55, 22.38], [102.7, 637.5, 22.28], [98.5, 636.6, 22.22]], { wall: 'limeBlush', cope: 'white', rail: { h: .55, finish: 'iron', a: .2, step: .16 }, more: s => { if (s.l > 4 && s.l < 4.6) return; s.body('limeBlush', s.l - .22, s.l + .22, s.land(s.l) - .4, 22.85, -.34, .03); s.body('white', s.l - .24, s.l + .24, 22.85, 22.92, -.36, .05); } }),
  ], more: ({ kit, detail, ground }) => along(kit, [98.5, 636.6], [97.5, 636.4], ground, detail).pier('limeBlush', .05, .3, 22.75, -.15, 'point', 'stoneOld') }],

  // Rua do Milagre das Rosas, upper part (568), the west row from the south. 7245: low rubble of rose stone, white balusters, a narrow iron gate between piers with balls.
  [216189858, { runs: [
    { from: [-1122.2, 1163], to: [-1121.65, 1156.75], top: [105.85, 105.78], wall: 'limeRose', gates: [{ a: 4.47, b: 5.07, head: 106.1, kind: 'bars', leaf: 'doorGreen' }], more: s => {
      balusters(s, 'white', 'white', .05, 4.25, 105.82, 106.24); balusters(s, 'white', 'white', 5.3, 6.2, 105.8, 106.2); for (const u of [4.36, 5.18]) s.pier('white', u, .11, 106.2, -.15, 'ball'); } },
  ], decks: [{ finish: 'concrete', deep: .8, ring: [[-1122.5, 1163, 105.12], [-1121.95, 1156.75, 105.12], [-1123.1, 1156.75, 105.12], [-1123.6, 1162.7, 105.12]] }] }],
  // 7026: a white wall, a gate of green sheet beside a block, the wall returned to the house at the north end.
  [379852418, { runs: [
    { from: [-1121.65, 1156.75], to: [-1121.05, 1148.9], top: [105.75, 105.58], wall: 'limeOld', gates: [{ a: 1.65, b: 2.4, head: 105.92, leaf: 'doorGreen' }], more: s => s.body('limeOld', 2.4, 2.78, s.land(2.6) - .4, 105.94, -.32, .03) },
    { from: [-1121.05, 1148.9], to: [-1122.7, 1149.1], top: [105.58, 106.05], wall: 'limeOld', thick: .2 },
  ], decks: [{ finish: 'concrete', deep: .8, ring: [[-1121.95, 1156.75, 105.12], [-1121.3, 1149.15, 105.12], [-1122.7, 1149.3, 105.12], [-1123.1, 1156.75, 105.12]] }] }],
  // 4394: white, green bars along the top, a sheet gate with a few bars over it.
  [121342907, { runs: [
    { from: [-1121.65, 1146.6], to: [-1120.6, 1146.7], top: [104.58, 104.58], wall: 'limeOld', thick: .25 },
    { from: [-1120.6, 1146.7], to: [-1119.65, 1138], top: [104.58, 104.5], wall: 'limeOld', gates: [{ a: 5.25, b: 6.1, head: 104.55, leaf: 'doorGreen' }], more: s => { s.rails('doorGreen', .05, s.l - .25, flat(104.56), .38, -.12, .16, 0); s.rails('doorGreen', 5.25, 6.1, flat(104.55), .47, -.12, .14, 0); } },
  ], decks: [{ finish: 'concrete', deep: .8, ring: [[-1120.85, 1146.55, 103.9], [-1119.95, 1138.1, 103.9], [-1121.3, 1138.1, 103.9], [-1121.7, 1146.3, 103.9]] }] }],
  // 5289: a plain white wall between two higher blocks and its sheet gate; then the way to the back: a tall gate, a pier, a pair of low leaves.
  [1565549876, { runs: [
    { from: [-1119.65, 1138], to: [-1118.85, 1129.95], top: [104.4, 104.4], wall: 'limeOld', gates: [{ a: .22, b: 1.02, head: 104.58, leaf: 'doorGreen' }], more: s => { for (const [a, b, top] of [[-.02, .22, 104.88], [1.02, 1.8, 104.6], [7.1, s.l, 104.7]] as const) s.body('limeOld', a, b, s.land(a + .1) - .4, top, -.32, .02); } },
    { from: [-1118.85, 1129.95], to: [-1118, 1125.4], top: [102.4, 102.3], wall: 'foot', gates: [{ a: .04, b: 1.45, head: 104.35, leaf: 'doorGreen' }, { a: 2.08, b: 4.55, head: 103.42, leaf: 'slate' }], more: s => { s.pier('limeOld', 1.77, .28, 104.35, -.15); s.body('iron', 3.29, 3.34, s.land(3.3), 103.42, -.19, -.1); } },
  ], decks: [{ finish: 'concrete', deep: .9, ring: [[-1119.95, 1138.1, 103.9], [-1119.15, 1130, 103.9], [-1120.4, 1129.4, 103.9], [-1121.3, 1138.1, 103.9]] }] }],
  // 6447 and its other half: one low white wall with a slot of grey sheet and a small iron gate.
  [983196416, { runs: [
    { from: [-1118, 1125.4], to: [-1116.2, 1109.4], top: [103.16, 102.92], wall: 'limeOld', gates: [{ a: 4.3, b: 5.02, head: 103.2, leaf: 'slate' }, { a: 9.3, b: 9.95, head: 103.15, leaf: 'doorGreen', kind: 'bars' }], more: s => s.body('limeOld', s.l - .4, s.l + .02, s.land(s.l) - .4, 103.12, -.32, .02) },
  ] }],

  // 5223: cream, four piers, short green bars, a pair of gates. 4854: rubble and cement with white balusters under a green rail, an iron gate between piers.
  [927170625, { runs: [
    { from: [-1081.84, 1099.64], to: [-1080.78, 1094.79], top: [100.68, 100.5], wall: 'limeCream', more: s => { const y: Line = u => 100.68 - .18 * u / s.l; s.rails('doorGreen', .05, 1.85, y, .32, -.15, .13, 0); s.rails('doorGreen', 2.25, 4.6, y, .32, -.15, .13, 0); s.pier('limeCream', 2.04, .16, 101.05, -.15); s.pier('limeCream', 4.79, .15, 100.88, -.15); } },
    { from: [-1080.78, 1094.79], to: [-1079.97, 1091.1], top: [100.28, 100.28], wall: 'limeCream', gates: [{ a: .03, b: 1.64, head: 100.72, leaf: 'doorGreen', kind: 'grille' }], more: s => { s.rails('doorGreen', 2, 3.4, flat(100.27), .32, -.15, .13, 0); s.pier('limeCream', 1.82, .16, 100.72, -.15); s.pier('limeCream', s.l - .1, .16, 100.72, -.15); } },
  ] }],
  [246540805, { runs: [
    { from: [-1079.97, 1091.1], to: [-1077.8, 1081.2], top: [99.98, 99.8], wall: 'rough', gates: [{ a: 1.84, b: 3.26, head: 100.38, kind: 'grille' }], more: s => { const { l } = s;
      balusters(s, 'white', 'ironGreen', .08, 1.62, 99.93, 100.33); balusters(s, 'white', 'ironGreen', 3.5, l - .25, 99.79, 100.24); for (const u of [1.73, 3.37, l - .12]) s.pier('limeGrey', u, .11, u > 9 ? 100.3 : 100.4, -.15); } },
  ] }],

  // East side. 6956 and 6939: worn cement with piers and a rusty gate, then the white wall with green bars that goes round the garden of 5639 to a fence of green sheet at the lane.
  [1091470258, { runs: [
    { from: [-1101.5, 1131], to: [-1101.9, 1129.7], top: [103.15, 103.18], wall: 'rubbleDark', thick: .2 },
    { from: [-1101.9, 1129.7], to: [-1106.15, 1133.95], top: [103.18, 103.15], wall: 'rubbleDark', gates: [{ a: 4.65, b: 5.35, head: 103.4, leaf: 'doorMaroon', kind: 'bars' }], more: s => { for (const u of [.12, 2.12, 4.52, 5.48]) s.pier('rubbleDark', u, .12, 103.48, -.13); s.body('iron', .2, 4.4, 103.36, 103.385, -.15, -.13); } },
    { from: [-1106.15, 1133.95], to: [-1110.75, 1138.45], top: [103.5, 103.78], wall: 'limeOld', gates: [{ a: 1.62, b: 2.44, head: 103.95, leaf: 'doorGreen', kind: 'bars' }], rail: { h: .38, finish: 'doorGreen', a: 2.75, b: 6.25 }, more: s => { s.body('limeOld', 0, 1.3, s.land(.5) - .4, 103.95, -.32, .02); for (const [u, y] of [[1.46, 104.1], [2.6, 104.1], [s.l - .12, 104.06]] as const) s.pier('limeOld', u, .15, y, -.15); } },
    ...bent([[-1110.75, 1138.45, 103.5], [-1112.2, 1140.2, 103.66], [-1112.85, 1141.3, 103.75]], { wall: 'limeOld', rail: { h: .42, finish: 'doorGreen', step: .5 } }),
    ...bent([[-1112.85, 1141.3, 104.65], [-1113.3, 1142.6, 104.72], [-1113.5, 1144.5, 104.82], [-1113.6, 1148, 104.98], [-1113.9, 1151.2, 105.35]], { wall: 'limeOld', cope: 'limeGrey', thick: .25 }),
    { from: [-1113.95, 1151.55], to: [-1113.3, 1154.3], top: [104, 104.2], wall: 'foot', more: s => { s.pier('limeOld', -.15, .16, 105.68, -.12); sheets(s, 106.4); } },
    { from: [-1113.3, 1154.3], to: [-1108.8, 1154.5], top: [104.1, 104.1], wall: 'foot', more: s => sheets(s, 106.3) },
  ] }],
  // 6502, on the corner of the lane: low cement with short bars to the lane, higher and stepped up the street, square piers.
  [1743796533, { runs: [
    { from: [-1104.2, 1157.1], to: [-1114.3, 1158.05], top: [105.2, 105.28], wall: 'rough', gates: [{ a: 2.5, b: 3.3, head: 105.75, kind: 'bars' }], more: s => { for (const [a, b] of [[.05, 2.2], [3.6, 6.55], [6.9, 9.75]] as const) s.rails('iron', a, b, u => 105.2 + .008 * u, .33, -.15, .14, .06); for (const [u, y] of [[2.35, 105.7], [3.45, 105.7], [6.72, 105.52], [9.9, 105.5]] as const) s.pier('rough', u, .15, y, -.15); } },
    ...bent([[-1114.45, 1158.2, 106.33], [-1115.4, 1160.9, 106.56], [-1115.7, 1164.6, 106.85]], { wall: 'rough', rail: { h: .36, finish: 'iron', a: .2 }, more: s => { s.pier('rough', .1, .16, s.l < 3 ? 106.66 : 106.98, -.15); } }),
    { from: [-1115.7, 1164.6], to: [-1115.95, 1167.2], top: [107, 107.1], wall: 'rough', gates: [{ a: .3, b: 1.1, head: 107.25, leaf: 'doorGreen' }], more: s => { s.pier('rough', .12, .16, 107.28, -.15); s.pier('rough', 1.26, .15, 107.28, -.15); } },
  ] }],
  // 5387: grey, slate-blue bars, a gate before the door.
  [1011228473, { runs: [
    { from: [-1095.4, 1156.75], to: [-1104, 1157.05], top: [105.15, 105.2], wall: 'limeGrey', gates: [{ a: 5.8, b: 6.7, head: 105.75, leaf: 'slate', kind: 'bars' }], more: s => { s.rails('slate', .05, 5.5, u => 105.15 + .006 * u, .52, -.15, .14, 0); s.rails('slate', 7, s.l - .3, u => 105.15 + .006 * u, .52, -.15, .14, 0); for (const u of [5.65, 6.85, s.l - .14]) s.pier('limeGrey', u, .14, 105.8, -.15); } },
  ] }],

  // 494, at the corner of the avenue and Rua do Arnado (532): the low shop under tiles against its wall, then the garden wall of cement with a rusty sheet over it
  // and the white hoarding of the empty plot as far as 390.
  [1955683508, { runs: [
    { from: [-707.4, -483.1], to: [-700.84, -486.78], top: [25.6, 25.6], wall: 'limeFaint', gates: [{ a: .81, b: 1.74, head: 24.35, leaf: 'timberDark', frame: 'stoneAnca', wide: .24 }, { a: 2.45, b: 4.82, foot: 23.25, head: 24.6, rise: .36, leaf: 'dark', frame: 'stoneAnca', wide: .24 }, { a: 5.5, b: 6.5, foot: 22.5, head: 24.35, leaf: 'timberWorn', frame: 'stoneAnca', wide: .18, window: true }],
      more: ({ body, land, l, detail }) => { body('limeFaint', -.05, l + .14, 25.3, 25.58, 0, .14); for (const [a, b] of [[0, .55], [2, 2.2], [5.08, 7.5]] as const) body('rubbleGrey', a, b, u => land(u, .2) - .3, 21.9, 0, .025); body('limeGrey', 2.45, 4.82, u => land(u, .2) - .3, 23.05, .005, .02); body('dark', .87, 1.68, 23.62, 24.28, -.18, -.14); body('timberDark', 2.45, 4.82, 23.25, 23.42, -.18, -.08); body('timberDark', 3.6, 3.67, 23.4, 24.58, -.18, -.1);
        if (detail < 2) { for (const [a, b, c, d] of [[5.5, 6.5, 23.38, 23.5], [5.5, 5.58, 22.5, 24.35], [6.42, 6.5, 22.5, 24.35], [5.5, 6.5, 22.5, 22.6], [5.5, 6.5, 24.27, 24.35]] as const) body('timberDark', a, b, c, d, -.18, -.12); body('stoneAnca', 3.5, 3.76, 24.56, 24.86, 0, .09); } } },
    { from: [-700.84, -486.78], to: [-705.9, -491.7], top: [25.6, 25.6], wall: 'limeFaint', gates: [{ a: 3.34, b: 4.79, foot: 22.1, head: 24.15, leaf: 'limeOld', window: true }], more: ({ body, land, l }) => { body('limeFaint', -.14, l + .1, 25.3, 25.58, 0, .14); body('rubbleWarm', 0, l, u => land(u, .2) - .3, u => 22.1 + .5 * u / l, 0, .025); } },
    { from: [-705.9, -491.7], to: [-710.6, -488.95], top: [25.6, 25.6], wall: 'limeFaint' },
    { from: [-706.1, -492.1], to: [-718.2, -506.2], top: [22.4, 22.4], wall: 'rough', more: s => hoarding(s, 22.3, 24.2) },
    { from: [-718.2, -506.2], to: [-729.3, -523.95], top: [21.3, 21.3], wall: 'foot', thick: .12, more: s => { hoarding(s, 23.75, 24.9); s.body('limeOld', 0, s.l, u => s.land(u) + .02, 23.75, -.12, -.04); if (!s.detail) for (let u = .25; u < s.l; u += .25) s.body('limeAsh', u - .012, u + .012, v => s.land(v) + .05, 23.72, -.04, -.028); } },
  ], more: ({ kit, detail }) => {
    // three slopes: to Rua do Arnado, to the avenue, to the garden; the ridge runs into the wall of the house
    const p = (x: number, z: number, y: number) => v3(x, y, z), e = p(-707.25, -482.84, 25.52), c = p(-700.43, -486.68, 25.52), j = p(-705.86, -492.0, 25.52), k = p(-710.75, -489.15, 25.52), m = p(-706.64, -489.13, 27.05), o = p(-709.84, -487.29, 27.05);
    const slopes = [[e, c, m, o], [c, j, m], [j, k, o, m]]; for (const face of slopes) { kit.material = 'tile'; if (detail) kit.fan(face, UP); else layTiles(kit, [face]); kit.material = 'timberWorn'; kit.fan(face.map(q => q.clone().setY(q.y - .07)).reverse(), DOWN); }
    for (const [a, b] of [[e, c], [c, j], [j, k]]) { kit.material = 'tile'; const t = (q: V3) => q.clone().setY(q.y - .07); kit.quad(t(a), t(b), b, a, v3(a.z - b.z, 0, b.x - a.x)); }
    if (!detail) drawRoofCaps(kit, roofSeams(slopes, () => false));
  } }],
]);

/** Houses that carry a garden wall, a gate or a fence of this file. */
export const gardenSeeds = [...gardens.keys()];
/** The corners of the ground they take: the ends of the walls and the rims of the raised gardens. */
export const gardenCorners = (seed: number): P[] => { const g = gardens.get(seed); return g ? [...g.runs.flatMap(r => [r.from, r.to]), ...(g.line ?? []), ...(g.decks ?? []).flatMap(d => d.ring.map(([x, z]): P => [x, z]))] : []; };
export function gardenWalls(kit: MeshKit, h: House, detail: Detail, ground?: Ground) {
  const g = gardens.get(h.seed); if (!g || !h.outline) return;
  const land: Ground = ground ?? (() => h.floor - 1), saved = kit.material;
  for (const r of g.runs) stretch(kit, r, land, detail);
  for (const d of g.decks ?? []) deck(kit, d.ring, d.finish, d.deep);
  g.more?.({ kit, detail, ground: land } as never);
  kit.material = saved;
}
