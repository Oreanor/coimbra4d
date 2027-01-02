import { ShapeUtils, Vector2, Vector3 } from 'three';
import { chimneys, hedge, lip } from './camposContente559.ts';
import { dress, type Front } from './castro479.ts';
import type { CompoundRoof, House, P } from './city.ts';
import { d, roll, w } from './flores483.ts';
import type { Hole, Look } from './houses.ts';
import { bars, planes } from './manuel512.ts';
import { arc, band, curve, level, raised } from './evenBand.ts';
import { garden, sheet } from './milagreLane552.ts';
import { onFloor } from './sameFloor.ts';

// Rua Machado de Castro, 2026 (ticket 613): the villas of the 1950s to 1970s on both sides of the street.
// Fronts off the Street View of June and September 2026, scaled by the walls and the storeys; walls, roofs and eaves off the laser of 2024, which finds the houses up to three metres from the plotted lines.
// See dossiers/today/rua-machado-de-castro/613.md. Metres along a wall from its left end, heights over the floor of the storey.
type Arg = Parameters<NonNullable<Front['draw']>>[0];
type Wall = ReturnType<Arg['side']>;
type Kit = Arg['kit'];
const WHITE = { frame: 'white' } as const;
const BROWN: Partial<Hole> = { frame: 'panelBrown', pane: 'casement', grid: [2, 1] };
/** How far the blind of a window is let down: the days of the pictures, no two alike. */
const drop = (i: number, j: number) => [1, .55, .3, .85, 1, .45, .7][(i * 3 + j * 2) % 7];
const gate = (u: number, half: number, top: number, colour: string): Hole => d(u, half, top, { blind: true, colour, surveyedEntry: true });
/** A French window of `n` leaves. */
const french = (u: number, half: number, n = 2, y1 = 2.2): Hole => w(u, half, .05, y1, { grid: [n, 1], ...WHITE });
/** Small windows along a side wall that only shows in passing: `us` on each storey from `from` on. */
const along = (us: readonly number[], floors: number, half = .5, more: Partial<Hole> = WHITE): Hole[][] => Array.from({ length: floors }, (_, i) => us.map((u, j) => i ? roll(u, half, .95, 2.1, drop(i, j), more) : w(u, half, 1.3, 2.1, { pane: 'plain', ...more })));

// --- roofs: a hip over the walls, its four slopes off the laser, run out past them over a pale soffit ---
type Hip = { ring: P[]; /** height of the roof over the line of the outermost walls */ E: number; /** fall a metre to the front, the back, the left and the right */ s: readonly [number, number, number, number]; out?: number; /** the soffit */ soffit?: string; /** walls whose eaves are drawn with the front */ skip?: readonly number[]; /** no gutter: the ends of the tiles show along the edge */ tiled?: boolean };
const local = (ring: readonly P[]) => {
  const l = Math.hypot(ring[1][0] - ring[0][0], ring[1][1] - ring[0][1]), e = [(ring[1][0] - ring[0][0]) / l, (ring[1][1] - ring[0][1]) / l], c = [0, 1].map(k => ring.reduce((s, p) => s + p[k], 0) / ring.length);
  let n = [e[1], -e[0]]; if ((c[0] - ring[0][0]) * n[0] + (c[1] - ring[0][1]) * n[1] < 0) n = [-n[0], -n[1]];
  const at = ring.map(p => [(p[0] - ring[0][0]) * e[0] + (p[1] - ring[0][1]) * e[1], (p[0] - ring[0][0]) * n[0] + (p[1] - ring[0][1]) * n[1]]);
  return { at, u0: Math.min(...at.map(p => p[0])), u1: Math.max(...at.map(p => p[0])), v0: Math.min(...at.map(p => p[1])), v1: Math.max(...at.map(p => p[1])) };
};
const hipSlopes = ({ ring, E, s }: Hip): [number, number, number][] => { const { u0, u1, v0, v1 } = local(ring); return [[0, s[0], E - s[0] * v0], [0, -s[1], E + s[1] * v1], [s[2], 0, E - s[2] * u0], [-s[3], 0, E + s[3] * u1]]; };
/** The edge of a roof without a gutter: a narrow moulding, over it the round ends of the tiles, a shadow between each two. */
const tileEdge = (kit: Kit, f: Wall, a: number, b: number, low: number, far: number, soffit: string, detail: number) => {
  kit.material = soffit; f.slab(a, b, low - .17, low - .08, far - .16, far - .06); kit.material = 'terracottaBrown'; f.slab(a, b, low - .08, low + .01, far - .1, far - .03);
  kit.material = 'tile'; if (detail) f.slab(a, b, low - .05, low + .05, far - .03, far); else for (let u = a; u < b - .05; u += .24) f.slab(u, Math.min(b, u + .15), low - .07, low + .07, far - .05, far + .03);
};
/** The roof past the walls: each outer wall, and over a wall that stands up to two metres back of the others all the way out to their line. */
const skirt = (kit: Kit, side: (k: number) => Wall, hip: Hip, detail: number) => {
  const { at, u0, u1, v0, v1 } = local(hip.ring), { s, out = .6, soffit = 'limeAsh', E } = hip, n = at.length;
  const walls = at.map((p, k) => {
    const q = at[(k + 1) % n], du = q[0] - p[0], dv = q[1] - p[1], flat = Math.abs(du) > Math.abs(dv), fall = flat ? (du > 0 ? s[0] : s[1]) : dv > 0 ? s[3] : s[2], back = flat ? (du > 0 ? p[1] - v0 : v1 - p[1]) : dv > 0 ? u1 - p[0] : p[0] - u0;
    return { du, dv, flat, fall, back, under: back > .4 && back < 2.3 };
  });
  // (does the wall turn outwards at point k: along the ring the town goes round to the right, du × dv > 0)
  const outer = (k: number) => { const a = walls[(k + n - 1) % n], b = walls[k]; return a.du * b.dv - a.dv * b.du > 0; };
  walls.forEach((w, k) => {
    // (a deep step of the plan cuts across the slopes: the roof ends there at the wall)
    if (!w.flat && w.back > .4 || w.back >= 2.3 || hip.skip?.includes(k)) return;
    const f = side(k), far = (w.under ? w.back : 0) + out, top = E + w.back * w.fall, low = top - far * w.fall;
    const end = (corner: number, other: (typeof walls)[number]) => !outer(corner) ? 0 : other.under && !other.flat ? 0 : (other.under ? other.back : 0) + out, a = end(k, walls[(k + n - 1) % n]), b = end((k + 1) % n, walls[(k + 1) % n]);
    // (over a recess the slope of the side wall comes round the corner: the two meet along the hip)
    const cut = (corner: number, other: (typeof walls)[number]) => w.under && outer(corner) && !other.under ? Math.min(f.l / 2, w.back * w.fall / other.fall) : 0, da = cut(k, walls[(k + n - 1) % n]), db = cut((k + 1) % n, walls[(k + 1) % n]);
    // (beside a recess the eave starts at the line of the walls in front of it, not at the corner)
    const past = (corner: number, other: (typeof walls)[number]) => !w.under && outer(corner) && other.under && other.flat ? other.back : 0, pa = past(k, walls[(k + n - 1) % n]), pb = past((k + 1) % n, walls[(k + 1) % n]);
    lip(kit, f, [[da - pa, -.05, top + .05], [f.l - db + pb, -.05, top + .05], [f.l + b, far, low + .04], [-a, far, low + .04]], detail);
    for (const [u, d] of [[0, da], [f.l, -db]]) if (d) { const q = ([x, v, h]: readonly [number, number, number]) => { const [px, pz] = f.point(x, v); return new Vector3(px, h, pz); }; kit.material = 'tile'; kit.tri(q([u + d, 0, top + .05]), q([u, 0, E + .05]), q([u, w.back, E + .05]), new Vector3(0, 1, 0)); }
    kit.material = soffit; if (hip.tiled) tileEdge(kit, f, -a, f.l + b, low, far, soffit, detail); else f.slab(-a, f.l + b, low - .16, low + .02, far - .07, far);
    sheet(kit, f, [[-pa, 0, low - .05], [f.l + pb, 0, low - .05], [f.l + b, far - .03, low - .1], [-a, far - .03, low - .1]], soffit);
  });
};
/** A flat concrete eave round the front of a house, `deep` past the forward wall, with the ribs of its underside over the part that stands back. */
const slabEave = (kit: Kit, f: Wall, a: number, b: number, from: number, deep: number, y: number, ribs?: readonly [number, number]) => {
  kit.material = 'limeAsh'; f.slab(a, b, y - .2, y, from, deep); if (ribs) for (let u = ribs[0]; u < ribs[1]; u += .75) f.slab(u, u + .12, y - .34, y - .2, from, deep - .15);
};

// --- balconies and garden walls ---
/** A slab with a rail of bars; `blind` is the height of a closed breast under the rail. */
const balcony = (kit: Kit, f: Wall, a: number, b: number, y: number, out: number, rail: string, detail: number, { blind = 0, wall = 'limeAsh', thick = .16, step = .13, from = 0, top = .95, ends = [true, true] as readonly [boolean, boolean] } = {}) => {
  kit.material = wall; f.slab(a, b, y - thick, y, from, out); if (blind) { f.slab(a, b, y + .06, y + .06 + blind, out - .1, out); ends.forEach((on, i) => { if (on) f.slab(i ? b - .1 : a, i ? b : a + .1, y + .06, y + .06 + blind, from, out - .1); }); }
  kit.material = rail; bars(kit, f, a + .03, b - .03, y + blind + .1, y + top, out - .03, step, detail);
  if (!detail && !blind) ends.forEach((on, i) => { if (on) for (let o = from + step; o < out - .05; o += step) f.slab(i ? b - .05 : a + .03, i ? b - .03 : a + .05, y + .1, y + top, o, o + .025); });
};
/** Curls of wrought iron between the bars, seen as rings. */
const curls = (kit: Kit, f: Wall, a: number, b: number, y: number, out: number, rail: string, step: number, r: number, detail: number) => {
  if (detail) return; kit.material = rail; const n = Math.max(1, Math.round((b - a) / step));
  for (let i = 0; i < n; i++) { const c = a + (b - a) * (i + .5) / n; for (let k = 0; k < 8; k++) { const [p, q] = [k, k + 1].map(t => { const [x, z] = f.point(c + Math.cos(t * Math.PI / 4) * r, out); return new Vector3(x, y + Math.sin(t * Math.PI / 4) * r, z); }), [o, i2] = [f.point(0, 0), f.point(0, 1)]; kit.beam(p, q, .022, .022, new Vector3(i2[0] - o[0], 0, i2[1] - o[1])); } }
};
/** A garden wall `out` metres before a wall of the house, from `a` to `b` along it, and an iron fence on it. */
const front = (kit: Kit, f: Wall, a: number, b: number, out: number, foot: number, top: number, colour: string, cap = 'stoneOld', rail?: { top: number; colour: string; step?: number; curl?: number }, detail = 0) => {
  kit.material = colour; f.slab(a, b, foot, top - .1, out - .22, out); kit.material = cap; f.slab(a - .03, b + .03, top - .1, top, out - .26, out + .04);
  if (!rail) return; kit.material = rail.colour; f.slab(a, b, rail.top - .05, rail.top, out - .14, out - .09); f.slab(a, b, top + .08, top + .12, out - .14, out - .09);
  if (!detail) for (let u = a + .05; u < b; u += rail.step ?? .15) f.slab(u, u + .025, top, rail.top, out - .125, out - .1);
  if (rail.curl) curls(kit, f, a, b, (top + rail.top) / 2, out - .11, rail.colour, rail.curl, Math.min(rail.curl / 2, (rail.top - top) / 2) - .04, detail);
};
const pier = (kit: Kit, f: Wall, u: number, out: number, foot: number, top: number, colour: string, half = .22) => { kit.material = colour; f.slab(u - half, u + half, foot, top, out - half * 2, out); };
const green = (kit: Kit, f: Wall, a: number, b: number, v0: number, v1: number, foot: number, top: number) => { kit.material = 'hedge'; f.slab(a, b, foot, top, v0, v1); };
const rail = (kit: Kit, line: readonly P[], y0: number, y1: number, colour: string, detail: number) => { for (let i = 1; i < line.length; i++) upright(kit, line[i - 1], line[i], y0, y1, colour, detail); };
/** Upright bars between two points under a handrail. */
export const upright = (kit: Kit, a: P, b: P, y0: number, y1: number, colour: string, detail: number) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), across = new Vector3(-(b[1] - a[1]) / l, 0, (b[0] - a[0]) / l), at = (t: number, y: number) => new Vector3(a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t); kit.material = colour;
  kit.beam(at(0, y1), at(1, y1), .05, .05, across); kit.beam(at(0, y0), at(1, y0), .035, .035, across); if (!detail) for (let s = .1; s < l; s += .15) kit.beam(at(s / l, y0), at(s / l, y1), .022, .022, across);
};
/** A handrail on thin bars down a flight, from one point of a wall to another, `out` metres before it. */
const upright3 = (kit: Kit, f: Wall, a: readonly [number, number], b: readonly [number, number], out: number, tall: number, colour: string, detail: number) => {
  const at = (t: number, up: number) => { const [x, z] = f.point(a[0] + (b[0] - a[0]) * t, out); return new Vector3(x, a[1] + (b[1] - a[1]) * t + up, z); }, [o, q] = [f.point(0, 0), f.point(0, 1)], across = new Vector3(q[0] - o[0], 0, q[1] - o[1]), l = Math.hypot(b[0] - a[0], b[1] - a[1]); kit.material = colour;
  for (const v of [tall, tall - .22, .1]) kit.beam(at(0, v), at(1, v), v === tall ? .05 : .025, v === tall ? .05 : .025, across); if (!detail) for (let s = .08; s < l; s += .17) kit.beam(at(s / l, .02), at(s / l, tall), .022, .022, across);
};
/** A paved lane laid on the drawn land: `rows` are metres out from the wall and the land at the left and the right edge, over `y`. It lies 7 cm proud, or the land comes through it. */
const lane = (kit: Kit, f: Wall, u0: number, u1: number, y: number, rows: readonly (readonly [number, number, number])[], colour: string) => rows.slice(1).forEach(([o, a, b], i) => { const [q, c, e] = rows[i]; sheet(kit, f, [[u0, q, y + c + .07], [u1, q, y + e + .07], [u1, o, y + b + .07], [u0, o, y + a + .07]], colour); });
/** A wall that goes up a lane at `u`, through points [metres out, top]. */
const beside = (kit: Kit, f: Wall, u: number, line: readonly (readonly [number, number])[], deep: number, half: number, colour: string) => garden(kit, line.map(([o, top]): [number, number, number, number] => [...f.point(u, o), top, top - deep]), half, colour);
/** An open leaf of a wrought-iron gate between two points: sheet below, bars and rings over it. */
const leaf = (kit: Kit, a: P, b: P, y: number, top: number, colour: string, low: string, detail: number) => {
  garden(kit, [[...a, y + .38, y], [...b, y + .38, y]], .015, low); upright(kit, a, b, y + .4, top, colour, detail); if (detail) return;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], across = new Vector3(-e[1], 0, e[0]), m = (y + .4 + top) / 2, q = (top - y - .4) / 2 - .05; kit.material = colour;
  for (let c = q; c < l - q / 2; c += 2 * q) for (let k = 0; k < 8; k++) { const [v, w] = [k, k + 1].map(i => { const s = c + Math.cos(i * Math.PI / 4) * q; return new Vector3(a[0] + e[0] * s, m + Math.sin(i * Math.PI / 4) * q, a[1] + e[1] * s); }); kit.beam(v, w, .022, .022, across); }
};
/** One of a row of thujas grown together: broad below, a loose point on top. */
const thuja = (kit: Kit, x: number, z: number, r: number, foot: number, top: number, turn: number, detail: number) => {
  const n = detail ? 5 : 9, rings = ([[0, .9], [.2, 1], [.42, .93], [.62, .68], [.8, .36], [.93, .13], [1, .02]] as const).map(([t, q], j) => Array.from({ length: n }, (_, i) => { const a = (i + turn + j * .37) * 2 * Math.PI / n, s = r * q * (1 + .13 * Math.sin(i * 2.4 + j * 1.9 + turn * 5)); return new Vector3(x + Math.cos(a) * s + Math.sin(turn * 7) * .25 * t, foot + (top - foot) * t, z + Math.sin(a) * s + Math.cos(turn * 9) * .25 * t); }));
  kit.material = 'hedge'; for (let j = 1; j < rings.length; j++) kit.loft(rings[j - 1], rings[j], [j === 1, j === rings.length - 1]);
};
/** A bush or the clipped head of a tree, eight-sided. */
const crown = (kit: Kit, f: Wall, u: number, v: number, r: number, foot: number, top: number, stem?: number) => { const [x, z] = f.point(u, v); tree(kit, x, z, r, foot, top, stem); };
/** The same at a point of the town. */
const tree = (kit: Kit, x: number, z: number, r: number, foot: number, top: number, stem?: number, colour = 'hedge') => {
  const ring = (q: number, t: number) => Array.from({ length: 8 }, (_, i) => new Vector3(x + Math.cos((i + .5) * Math.PI / 4) * q, foot + (top - foot) * t, z + Math.sin((i + .5) * Math.PI / 4) * q)), a = ring(r * .6, 0), b = ring(r, .35), c = ring(r * .88, .7), e = ring(r * .45, 1);
  kit.material = colour; kit.loft(a, b, [true, false]); kit.loft(b, c); kit.loft(c, e, [false, true]); if (stem !== undefined) garden(kit, [[x - .09, z, foot + .1, stem], [x + .09, z, foot + .1, stem]], .09, 'timber');
};
/** A layer of stone or paint on wall `k` of a house, `deep` thick, that goes round its openings. */
const clad = (kit: Kit, f: Wall, seed: number, k: number, levels: readonly number[], foot: number, top: number, deep: number, colour: string, margin = .1) => {
  const holes = (fronts.get(seed)?.rows[k] ?? []).flatMap((row, i) => (row ?? []).map(o => [o.u - o.half - margin, o.u + o.half + margin, levels[i] + (o.y0 ?? 0) - margin, levels[i] + o.y1 + margin] as const)).filter(q => q[3] > foot && q[2] < top);
  const ys = [...new Set([foot, top, ...holes.flatMap(q => [q[2], q[3]]).filter(v => v > foot && v < top)])].sort((a, b) => a - b); kit.material = colour;
  ys.slice(1).forEach((y1, i) => {
    const y0 = ys[i], mid = (y0 + y1) / 2; let from = 0;
    for (const [a, b] of [...holes.filter(q => q[2] < mid && q[3] > mid).sort((p, q) => p[0] - q[0]), [f.l, f.l] as const]) { if (a - from > .02) f.block(from, a, y0, y1, 0, deep); from = Math.max(from, b); }
  });
};
/** Long and short blocks up a corner of a wall. */
export const quoins = (kit: Kit, f: Wall, at: 'left' | 'right', from: number, to: number, colour = 'stone', wide = .55) => {
  kit.material = colour; for (let y = from, i = 0; y < to - .05; y += .42, i++) { const q = i % 2 ? wide : wide * .65; f.block(at === 'left' ? 0 : f.l - q, at === 'left' ? q : f.l, y, Math.min(to, y + .4), 0, .045); }
};
/** A stone or plaster frame round an opening that stands a little proud. */
export const framed = (kit: Kit, f: Wall, a: number, b: number, y0: number, y1: number, colour: string, t = .12) => {
  kit.material = colour; f.block(a - t, b + t, y1, y1 + t, 0, .06); f.block(a - t, b + t, y0 - t, y0, 0, .1); f.block(a - t, a, y0, y1, 0, .06); f.block(b, b + t, y0, y1, 0, .06);
};
/** A box of flowers on two consoles under a window. */
const flowers = (kit: Kit, f: Wall, u: number, half: number, y: number, colour: string, planted = false) => { kit.material = colour; f.block(u - half, u + half, y - .18, y, 0, .32); for (const s of [-1, 1]) f.block(u + s * (half - .2) - .08, u + s * (half - .2) + .08, y - .34, y - .18, 0, .22); if (planted) { kit.material = 'hedge'; f.block(u - half + .06, u + half - .06, y, y + .14, .05, .28); } };
/** A plain block over the roof or behind the house, in metres along the first wall and inwards from it. */
const body = (kit: Kit, f: Wall, u0: number, u1: number, v0: number, v1: number, y0: number, y1: number, colour: string, cap?: string) => { kit.material = colour; f.slab(u0, u1, y0, y1, -v1, -v0); if (cap) { kit.material = cap; f.slab(u0 - .08, u1 + .08, y1, y1 + .1, -v1 - .08, -v0 + .08); } };

/** Metres along the first side of a plot and inwards from it → a point of the town. */
export const axes = (p: P, q: P, inside: P) => {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]), e = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; let n = [e[1], -e[0]]; if ((inside[0] - p[0]) * n[0] + (inside[1] - p[1]) * n[1] < 0) n = [-n[0], -n[1]];
  return (u: number, v: number): P => [+(p[0] + e[0] * u + n[0] * v).toFixed(2), +(p[1] + e[1] * u + n[1] * v).toFixed(2)];
};
/** A solid of any plan between two heights: walls of one colour, a flat top of another, a soffit under it. */
export const prism = (kit: Kit, ring: readonly P[], y0: number, y1: number, wall: string, top: string, under?: string) => {
  const area = ring.reduce((s, p, i) => { const q = ring[(i + 1) % ring.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0), turn = area > 0 ? 1 : -1;
  kit.material = wall; ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; kit.quad(new Vector3(p[0], y0, p[1]), new Vector3(q[0], y0, q[1]), new Vector3(q[0], y1, q[1]), new Vector3(p[0], y1, p[1]), new Vector3((q[1] - p[1]) * turn, 0, -(q[0] - p[0]) * turn)); });
  for (const t of ShapeUtils.triangulateShape(ring.map(p => new Vector2(p[0], p[1])), [])) for (const [y, way, colour] of [[y1, 1, top], [y0, -1, under]] as const) if (colour) { kit.material = colour; const [a, b, c] = t.map(i => new Vector3(ring[i][0], y, ring[i][1])); kit.tri(a, b, c, new Vector3(0, way, 0)); }
};
/** A gable with a swept outline, flared at the foot and round at the head, and the roof that runs back from it. */
const sweptGable = (kit: Kit, f: Wall, a: number, b: number, out: number, foot: number, spring: number, top: number, back: number, colour: string, detail: number, down = .5) => {
  const N = detail ? 8 : 20, at = (u: number, o: number, y: number) => { const [x, z] = f.point(u, o); return new Vector3(x, y, z); }, o0 = at(0, 0, 0), ahead = at(0, 1, 0).sub(o0), along = at(1, 0, 0).sub(o0);
  const line = Array.from({ length: N + 1 }, (_, i) => { const t = Math.abs(2 * i / N - 1); return [a + (b - a) * i / N, spring + (top - spring) * (1 - t * t) ** 2 + .3 * t ** 5] as const; });
  for (let i = 0; i < N; i++) {
    const [[u0, y0], [u1, y1]] = [line[i], line[i + 1]]; kit.material = colour; kit.quad(at(u0, out, foot), at(u1, out, foot), at(u1, out, y1), at(u0, out, y0), ahead);
    // (its own back, and the end of the little roof where it comes out over the slopes behind)
    for (const [o, d] of [[out - .03, 0], [-back, down]]) kit.quad(at(u0, o, foot), at(u1, o, foot), at(u1, o, y1 + .045 - d), at(u0, o, y0 + .045 - d), ahead.clone().negate());
    lip(kit, f, [[u0, -back, y0 + .05 - down], [u1, -back, y1 + .05 - down], [u1, out + .3, y1 + .05], [u0, out + .3, y0 + .05]], 1);
    kit.material = 'tile'; for (const way of [1, -1]) kit.quad(at(u0, out + .3, y0 - .12), at(u1, out + .3, y1 - .12), at(u1, out + .3, y1 + .05), at(u0, out + .3, y0 + .05), ahead.clone().multiplyScalar(way));
  }
  kit.material = colour; for (const [u, s] of [[a, -1], [b, 1]] as const) for (const way of [s, -s]) kit.quad(at(u, -back, foot), at(u, out, foot), at(u, out, spring + .345), at(u, -back, spring + .345 - down), along.clone().multiplyScalar(way));
};
/** A window drawn on a wall that has no openings of its own: the blind or the panes in a raised frame. */
const shown = (kit: Kit, f: Wall, u: number, half: number, y0: number, y1: number, out: number, blind = true, frame = 'limeAsh') => {
  kit.material = frame; f.slab(u - half - .14, u + half + .14, y0 - .1, y1 + .14, out - .02, out + .03); for (const s of [-1, 1]) f.slab(u + s * (half + .07) - .07, u + s * (half + .07) + .07, y0, y1 + .14, out + .03, out + .09); f.slab(u - half - .14, u + half + .14, y1, y1 + .14, out + .03, out + .09); f.slab(u - half - .2, u + half + .2, y0 - .12, y0, out, out + .14);
  kit.material = blind ? 'limeSmoke' : 'glass'; f.panel(u - half, u + half, y0, y1, out + .035); if (blind) { kit.material = 'ironWhite'; for (let v = y0; v < y1 - .02; v += .11) f.panel(u - half, u + half, v, Math.min(y1, v + .085), out + .045); } if (!blind) { kit.material = 'white'; f.slab(u - .03, u + .03, y0, y1, out + .05, out + .08); }
};
// 806, 731 and 999: the plans of the walls, of the balconies and of the top storey, in metres along the street side of the plot and inwards
const A806 = axes([627.6, -557.2], [637.2, -570.9], [622, -572]), A731 = axes([665.5, -578.9], [654.6, -564.8], [668, -570]), A999 = axes([602.1, -521.9], [608.1, -528.8], [594, -529]);
const on = (at: (u: number, v: number) => P, list: readonly (readonly [number, number])[]) => list.map(([u, v]) => at(u, v));
const W806 = on(A806, [[-1.2, 1.3], [14, 1.3], [16.9, 6.9], [20.4, 12.1], [13.1, 23.8], [5.1, 19.6], [7.8, 14.7], [6.2, 11.9], [-1.2, 11.9]]);
const W731 = on(A731, [[0, .6], [12.7, .6], [12.7, -.5], [17.9, -.5], [17.2, 11.1], [11.2, 11.1], [11.3, 12.8], [4.2, 12.4], [.6, 17.8], [-1.2, 16.4], [-4.3, 20.6], [-11.9, 14.5], [-4.2, 4.1]]);

/** 1162: the corner of the two streets is a bow of 4.3 metres, cut into chords: three short, a window, two short, the door in the middle, and the same again. */
const CHORDS = [.5, .5, .5, 1.14, .55, .55, 1.32, .55, .55, 1.14, .5, .5, .5], BOW = CHORDS.length;
const W1162 = (() => {
  const a: P = [549.68, -421.54], c: P = [537.76, -405.65], d: P = [560.18, -399.54], way = (p: P, q: P) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; }, e = way(a, c), g = way(c, d), turn = Math.acos(e[0] * g[0] + e[1] * g[1]);
  // (the radius that makes the chords turn just as far as the streets do)
  let r = 4.3; for (let i = 0; i < 40; i++) r *= CHORDS.reduce((s, v) => s + 2 * Math.asin(v / 2 / r), 0) / turn;
  const back = r * Math.tan(turn / 2), from: P = [c[0] - e[0] * back, c[1] - e[1] * back], line: P[] = [from]; let at = Math.atan2(e[1], e[0]); const sign = Math.sign(e[0] * g[1] - e[1] * g[0]);
  for (const v of CHORDS) { const half = Math.asin(v / 2 / r), p = line[line.length - 1]; at += sign * half; line.push([p[0] + Math.cos(at) * v, p[1] + Math.sin(at) * v]); at += sign * half; }
  return [a, ...line.map(([x, z]): P => [+x.toFixed(3), +z.toFixed(3)]), d, [562.56, -408.38], [554.36, -410.78], [557.76, -415.48]] as P[];
})();
const RINGS = new Map<number, P[]>([
  [1785890500, W806],
  [2054912673, W731],
  [188407939, [[541.10, -473.33], [570.85, -482.04], [567.45, -493.65], [537.70, -484.94]]], // 519
  [1931162255, [[596.49, -514.99], [605.34, -525.17], [595.69, -533.57], [598.77, -537.12], [593.94, -541.32], [582.00, -527.59]]], // 999
  [1492648807, W1162], // 1162
  [166270771, [[569.76, -449.20], [563.93, -440.35], [584.80, -426.59], [590.63, -435.44]]], // 1268
  [1994814959, [[538.85, -436.72], [546.18, -446.97], [542.94, -454.46], [531.55, -457.44], [528.31, -448.45], [530.99, -447.39], [531.84, -445.31], [529.81, -441.96], [533.39, -438.54], [534.22, -440.04]]], // 1376
  [2096914299, [[597.52, -487.18], [593.83, -481.95], [595.14, -481.03], [592.84, -477.76], [603.64, -470.16], [609.62, -478.67]]], // 1956
  [796967699, [[614.00, -544.12], [617.12, -548.40], [618.25, -547.57], [622.56, -553.47], [609.59, -563.18], [602.22, -553.09]]], // 1967
  [309620486, [[615.86, -511.65], [613.21, -508.07], [614.17, -507.36], [609.92, -501.61], [621.98, -492.69], [625.78, -497.84], [628.20, -496.05], [631.29, -500.23]]], // 2069
  [1272063883, [[588.64, -474.99], [584.75, -469.29], [586.07, -468.39], [583.64, -464.84], [596.60, -455.98], [602.92, -465.23]]], // 2163
  [174064903, [[626.40, -525.11], [621.21, -518.00], [620.00, -518.88], [618.05, -516.22], [628.55, -508.55], [637.51, -520.83], [631.46, -525.25], [629.63, -522.75]]], // 2321
  [694365940, [[605.99, -498.63], [602.66, -494.00], [603.96, -493.06], [601.56, -489.74], [615.44, -479.75], [618.72, -484.29], [615.87, -486.34], [618.33, -489.75]]], // 2599
  [512841242, [[579.12, -495.03], [583.20, -500.35], [582.01, -501.26], [584.68, -504.75], [573.17, -513.57], [566.42, -504.76]]], // 2918
  [1386792122, [[579.26, -462.00], [576.14, -457.23], [577.48, -456.35], [574.96, -452.50], [584.58, -446.21], [590.22, -454.82]]], // 3273
  [870257312, [[560.17, -434.85], [557.26, -430.73], [557.67, -430.44], [555.16, -426.88], [566.20, -419.10], [571.61, -426.78]]], // 3291
]);
const hip = (seed: number, E: number, s: Hip['s'], more: Partial<Hip> = {}): Hip => ({ ring: RINGS.get(seed)!, E, s, ...more });
const HIPS = new Map<number, Hip>([
  [870257312, hip(870257312, 129.7, [.4, .36, .37, .39], { soffit: 'limeCream' })],
  [166270771, hip(166270771, 127.3, [.5, .5, .5, .58], { soffit: 'stone', tiled: true })],
  [1386792122, hip(1386792122, 127.4, [.34, .54, .49, .5], { soffit: 'limeCream', skip: [0, 1, 2] })],
  [1272063883, hip(1272063883, 128.1, [.41, .52, .49, .54], { soffit: 'limeLichen', tiled: true })],
  [694365940, hip(694365940, 127.25, [.36, .6, .54, .6], { out: .7 })],
  [309620486, hip(309620486, 129.3, [.36, .42, .41, .48], { soffit: 'limeBlush', tiled: true })],
  [174064903, hip(174064903, 128.4, [.38, .5, .4, .5], { soffit: 'limeAsh' })],
  [796967699, hip(796967699, 126.75, [.58, .46, .51, .56], { out: 1, soffit: 'white' })],
  [512841242, hip(512841242, 126.15, [.6, .49, .6, .56], { soffit: 'white', tiled: true })],
  [188407939, hip(188407939, 132.9, [.53, .52, .56, .53], { soffit: 'white' })],
]);

const fronts = new Map<number, Front>([
  // 3291, nº 4. Pink over a stone foot, pilasters of stone; a balcony on two brackets in the left bay, boxes under the windows of the right one.
  [870257312, { floors: [5.2, 2.95, 3.39],
    rows: { 0: [[roll(2.7, .55, 3.25, 4.65, .97, WHITE)], [roll(2.7, .55, .05, 2.15, .95, WHITE)], [roll(2.7, .55, .05, 2.2, .7, WHITE)]], 1: [[], [], []],
      2: [[gate(1.6, .55, 4.55, 'white')].map(o => ({ ...o, y0: 3.1, raisedEntry: true })), [roll(1.65, .53, .8, 2.15, .97, WHITE)], [roll(1.65, .53, .8, 2.15, .75, WHITE)]],
      3: along([2.2, 5, 8.4, 11.6], 3, .42), 4: along([1.8, 4.7, 7.6], 3, .5), 5: along([2.4, 5.6, 8.8, 11.8], 3, .42) },
    look: { wall: 'limeBlush', band: 'limeBlush', wide: .05, frame: 'stone' },
    draw: ({ kit, side, y, levels, detail }) => {
      const a = side(0), b = side(2), s = side(3), l = side(5);
      for (const k of [0, 2]) clad(kit, side(k), 870257312, k, levels, y - .4, y + 3, .07, 'stoneBuff'); for (const k of [3, 5]) clad(kit, side(k), 870257312, k, levels, y - .4, y + 2.2, .05, 'stoneBuff');
      for (const [f, u0, u1] of [[a, 0, .65], [a, a.l - .62, a.l], [b, b.l - .5, b.l], [s, 0, .5], [l, l.l - .5, l.l]] as const) { kit.material = 'stone'; f.block(u0, u1, y + 2.2, 129.4, 0, .07); }
      const [one, two] = [levels[1], levels[2]];
      balcony(kit, a, 1.15, 4.3, two, 1, 'iron', detail, { thick: .2, wall: 'limeCream', blind: .3 }); curls(kit, a, 1.25, 4.2, two + .66, .98, 'iron', .55, .2, detail);
      kit.material = 'limeCream'; for (const u of [1.55, 3.6]) { a.block(u, u + .3, two - .5, two - .2, 0, .75); a.block(u, u + .3, two - .85, two - .5, 0, .4); }
      flowers(kit, b, 1.65, .85, two + .72, 'limeCream', true);
      // the lower balcony goes round the corner
      balcony(kit, b, .1, b.l + .9, one, .95, 'iron', detail, { thick: .55, wall: 'limeBlush', ends: [true, false] }); balcony(kit, s, -.95, 2.8, one, .9, 'iron', detail, { thick: .55, wall: 'limeBlush', ends: [false, true] }); curls(kit, b, .2, b.l + .8, one + .5, .92, 'iron', .6, .2, detail);
      // over the eaves a low parapet of the same pink, with its own white cornice
      for (const [f, u0, u1, v] of [[a, -.1, a.l, .1], [b, 0, b.l + .1, .1]] as const) { kit.material = 'limeBlush'; f.slab(u0, u1, 129.6, 130.35, -.25, v); kit.material = 'limeCream'; f.slab(u0 - .1, u1 + .1, 130.35, 130.5, -.35, v + .25); }
      // the bed behind its stone wall, two clipped trees in it
      front(kit, a, -2.4, 11.3, 4.5, y - 1, y + 1.3, 'stoneBuff'); pier(kit, a, -2.55, 4.55, y - 1, y + 1.5, 'stoneBuff', .25); green(kit, a, -2.1, 9.5, 3.6, 4.25, y, y + 1.55);
      for (const u of [2.7, 8.3]) crown(kit, a, u, 2.6, 1.6, y + 1.7, y + 3.7, y);
      // the white gates of the drive beside nº 6, two leaves of plain sheet; on the other side the small gate of nº 4 and its path of flags
      kit.material = 'white'; for (const [u0, u1] of [[-5.75, -4.3], [-4.27, -2.82]]) a.slab(u0, u1, y - .2, y + 1.4, 4.3, 4.35);
      for (const u of [11.45, 13]) pier(kit, a, u, 4.55, y - 1, y + 1.5, 'stoneBuff', .17); garden(kit, [[...a.point(12.76, 4.1), y + 1.2, y + .1], [...a.point(12.76, 3), y + 1.2, y + .1]], .02, 'ironWhite');
      front(kit, a, 13.2, 14.6, 4.5, y - 1, y + 1.05, 'stoneBuff'); kit.material = 'slabPale'; a.slab(11.6, 12.85, y - .6, y, 4.2, 4.55); a.slab(11.6, 12.85, y - .6, y + .01, 3.1, 4.2); a.slab(11.6, 12.85, y - .6, y + .16, 2.8, 3.1);
      lane(kit, a, 11.6, 12.85, y, [[2.8, .08, .08], [1, .1, .1], [-1, .16, .16], [-3, .27, .27], [-5, .4, .4], [-7, .62, .6], [-9, .9, .86]], 'slabPale'); beside(kit, a, 12.95, [[4.1, y + 1], [2.4, y + 1.1], [-1, y + 1.25], [-5, y + 1.5], [-9.4, y + 1.95]], 2.2, .1, 'limeCream'); beside(kit, a, 12.95, [[4.1, y + 1.07], [2.4, y + 1.17], [-1, y + 1.32], [-5, y + 1.57], [-9.4, y + 2.02]], .08, .14, 'stoneOld');
      // the drive beside nº 6: old setts up to the yard behind
      lane(kit, a, -5.6, -1.3, y, [[4.25, -.07, -.16], [2.5, .04, -.04], [.5, .18, .09], [-1.5, .32, .23], [-3.5, .55, .55], [-5.5, .92, .91], [-7.5, 1.28, 1.28], [-9.5, 1.64, 1.64], [-11.5, 2.04, 2.01], [-13.5, 2.39, 2.34], [-15.5, 2.64, 2.55]], 'cobbles');
    } }],
  // 1268, nº 6. White between pilasters of stone: rusticated foot, an arched porch, two iron balconies.
  [166270771, { floors: [3.05, 2.95, 3.06],
    rows: { 0: [[w(2.8, .7, 1.95, 2.65, { grille: 'diamond', ...WHITE }), { u: 7.9, half: 1.7, y0: .05, y1: 2.75, rise: 1.2, pane: 'plain', recess: 1.3, own: true, surveyedEntry: true } as Hole], [w(2.8, .7, .9, 2, { grid: [3, 1], ...WHITE }), roll(7.05, .65, .05, 2.05, .6, WHITE)], [w(2.8, .7, .95, 1.95, { grid: [3, 1], ...WHITE }), french(7.05, .65)]],
      1: [[w(6, .55, 1, 2, { grille: 'diamond', frame: 'timberHoney' }), w(9.5, .55, 1, 2, { grille: 'diamond', frame: 'timberHoney' })], ...[0, 1].map(i => [3.2, 7.2, 10.8, 14.6, 18.6, 22].map((u, j) => roll(u, .48, .95, 1.95, drop(i, j), WHITE)))],
      2: along([2, 5.2, 8.4], 3, .55), 3: [[], ...[0, 1].map(i => [3, 6.6, 12, 15.4, 19, 22.4].map((u, j) => roll(u, .42, 1, 1.95, drop(i, j + 1), WHITE)))] },
    look: { wall: 'white', band: 'stone', wide: .12, frame: 'stone' },
    draw: ({ kit, side, y, levels, detail }) => {
      const f = side(0), [one, two] = [levels[1], levels[2]];
      const foot = (top: number, deep: number, colour: string, from = y - .5) => clad(kit, f, 166270771, 0, levels, from, top, deep, colour, .12);
      foot(y + 2.95, .1, 'stoneBuff'); kit.material = 'stoneBuff'; f.block(0, f.l, y + 2.85, y + 3, 0, .16); if (!detail) for (let t = y + .45; t < y + 2.8; t += .48) foot(t + .03, .112, 'stone', t);
      framed(kit, f, 2.1, 3.5, y + 1.95, y + 2.65, 'stone', .1);
      for (const [a, b] of [[0, .8], [4.85, 5.6], [f.l - .55, f.l]]) { kit.material = 'stone'; f.block(a, b, y + 3, 127.1, 0, .09); }
      for (const k of [1, 3]) { const g = side(k); clad(kit, g, 166270771, k, levels, y - .5, y + 2.9, .06, 'stoneBuff', .12); quoins(kit, g, k === 1 ? 'left' : 'right', y + 1, 127.1, 'stone', .8); }
      kit.material = 'stone'; for (const v of [one + .76, two + .8]) f.block(1.85, 3.75, v - .14, v, 0, .3);
      balcony(kit, f, 5.5, 10.8, two, 1, 'iron', detail, { wall: 'stone', thick: .25 }); curls(kit, f, 5.6, 10.7, two + .5, .97, 'iron', .52, .22, detail);
      balcony(kit, f, 5.5, f.l + .5, one, 1.15, 'iron', detail, { wall: 'stone', thick: .2 }); curls(kit, f, 5.6, f.l + .4, one + .5, 1.12, 'iron', .6, .25, detail);
      // the door back in the porch
      // (dark brown, four leaves with two frosted panes each, between two strips of blue and white tiles)
      kit.material = 'timberDark'; f.slab(6.62, 9.18, y + .05, y + 2.3, -1.24, -1.18); if (detail < 2) for (let i = 0; i < 4; i++) for (const [v0, v1] of [[.95, 1.45], [1.6, 2.1]]) { kit.material = 'glassFrost'; f.panel(6.76 + i * .64, 7.12 + i * .64, y + v0, y + v1, -1.17); }
      kit.material = 'azulejoSky'; for (const u of [6.24, 9.2]) f.slab(u, u + .36, y + .05, y + 1.75, -1.24, -1.17); if (!detail) { kit.material = 'limeUltra'; for (const u of [6.24, 9.2]) for (let v = .15; v < 1.7; v += .26) f.panel(u + .1, u + .26, y + v, y + v + .15, -1.165); }
      // stone over the arch, its wedges a little proud
      { const c = 7.9, n = detail ? 6 : 14, line = (q: number) => Array.from({ length: n + 1 }, (_, k): [number, number] => { const t = Math.PI * (1 - k / n); return [c + Math.cos(t) * (1.7 + q), y + 1.55 + Math.sin(t) * (1.2 + q)]; }); kit.material = 'stoneBuff'; for (const s of [-1, 1]) f.block(c + s * 1.77 - .07, c + s * 1.77 + .07, y - .3, y + 1.55, 0, .1);
        const a = line(.02); band(kit, f, [[c - 1.84, y + 1.55], ...a, [c + 1.84, y + 1.55]], [[c - 1.84, y + 2.86], ...a.map(([u]): [number, number] => [u, y + 2.86]), [c + 1.84, y + 2.86]], 0, .1); kit.material = 'stone'; band(kit, f, line(.02), line(.28).map(([u, v]): [number, number] => [u, Math.min(v, y + 2.84)]), .1, .14); }
      // the garden wall stops at two stout piers before the arch; the leaves of the gate stand open on a court of setts
      const iron = { top: y + 1.5, colour: 'ironWhite', step: .9, curl: .42 }; front(kit, f, -.3, 5.7, 5.1, y - 1, y + 1.05, 'stoneBuff', 'stoneOld', iron, detail); front(kit, f, 10.1, 11, 5.1, y - 1, y + 1.05, 'stoneBuff', 'stoneOld', iron, detail);
      for (const [u, q] of [[-.3, .22], [5.95, .32], [9.85, .32], [11.1, .22]]) pier(kit, f, u, 5.05 + q / 2, y - 1, y + 1.55, 'stoneBuff', q); for (const u of [6.36, 9.44]) leaf(kit, f.point(u, 4.5), f.point(u, 3), y - .08, y + 1.25, 'ironWhite', 'limeCelery', detail);
      lane(kit, f, 6.22, 9.58, y, [[5.1, -.2, -.22], [4.1, -.1, -.13], [3.1, -.04, -.08], [2.1, .03, -.02], [1.1, .1, .04], [0, .18, .12], [-1.17, .25, .2]], 'cobbles');
      green(kit, f, .6, 5.6, .5, 1.4, y, y + .8);
      // a low cream wall goes up the drive on this side with the ground
      { const g = side(1), at = (u: number, top: number): [number, number, number, number] => { const [x, z] = g.point(u, 1); return [x, z, top, top - 1.9]; }, [x0, z0] = f.point(11.3, 4.9); garden(kit, [[x0, z0, y + 1.25, y - .6], at(-1, y + 1.3), at(3, y + 1.95), at(9.8, y + 2.95), at(17, y + 3.6)], .1, 'limeCream'); }
    } }],
  // 3273, nº 8. Cream, a flat white eave; a picture of tiles between two windows; on the right two balconies over the garage.
  [1386792122, { floors: [3.05, 2.85, 3.2],
    rows: { 0: [[w(2, .5, 2.4, 2.78, { pane: 'plain', ...WHITE }), w(3.3, .5, 2.4, 2.78, { pane: 'plain', ...WHITE }), w(4.6, .5, 2.4, 2.78, { pane: 'plain', ...WHITE })], [w(3.25, 1.65, .95, 2.05, { grid: [4, 1], ...WHITE })], [w(2, .5, .95, 2.05, { grid: [2, 1], ...WHITE }), w(4.35, .5, .95, 2.05, { grid: [2, 1], ...WHITE })]], 1: [[], [], []],
      2: [[gate(1.8, 1.25, 2.3, 'limeCream')], [w(1.8, 1.15, .05, 2.15, { grid: [4, 1], ...WHITE })], [roll(1.8, 1.1, .05, 2.15, .55, { ...WHITE, pane: 'casement', grid: [3, 1] })]],
      3: along([2, 5.4, 9], 3, .45), 4: along([2, 5, 8], 3, .55), 5: along([2.2, 5.6, 9], 3, .42) },
    look: { wall: 'limeCream', band: 'limeCream', wide: .1, frame: 'limeCream' },
    draw: ({ kit, side, y, levels, detail }) => {
      const a = side(0), b = side(2), [one, two] = [levels[1], levels[2]];
      clad(kit, a, 1386792122, 0, levels, y - .4, y + 2.5, .05, 'stoneBuff', .06);
      kit.material = 'limeOld'; a.block(1.35, 5, two + .78, two + .92, 0, .05); a.block(1.35, 5, two + 2.08, two + 2.2, 0, .05); kit.material = 'azulejoStraw'; a.block(2.8, 3.55, two + .98, two + 2.02, 0, .04); kit.material = 'timberHoney'; a.block(3.05, 3.3, two + 1.2, two + 1.8, .04, .05);
      for (const v of [one, two]) { balcony(kit, b, 0, b.l + .1, v, 1.5, 'iron', detail, { wall: 'limeCream', thick: .3 }); curls(kit, b, .1, b.l, v + .62, 1.47, 'iron', .42, .17, detail); }
      kit.material = 'limeAsh'; a.slab(-.6, a.l + .4, 127.5, 127.72, -.15, .6); a.slab(-.15, a.l + .05, 127.26, 127.5, -.1, .14); a.slab(-.6, a.l + .05, 127.7, 127.95, -.3, -.1); b.slab(0, b.l + .6, 126.85, 127.05, 0, 2.15); b.slab(-.1, b.l + .1, 127.95, 128.1, -.25, .12); side(1).slab(-.1, side(1).l, 127.3, 128.05, -.1, .1);
      kit.material = 'ironWhite'; a.block(5.35, 5.44, y, 127.1, .02, .11);
      // gates of dark sheet between piers of granite blocks, and the same sheet on the wall
      front(kit, a, 1.2, 10.3, 5.1, y - 1, y + 1.55, 'stoneBuff'); kit.material = 'graniteDark'; a.slab(1.2, 10.3, y + 1.6, y + 2.15, 4.95, 5.0); a.slab(-2.4, .7, y - .2, y + 2.05, 4.9, 4.96); a.slab(10.9, 13.2, y - .2, y + 2.05, 4.9, 4.96);
      for (const u of [-2.7, .95, 10.6]) pier(kit, a, u, 5.15, y - 1, y + 2.25, 'limeOld', .3);
    } }],
  // 2163, nº 10. Pale green: two loggias behind green lozenges, a window in the middle, two balconies on the right.
  [1272063883, { floors: [4.1, 2.9, 2.92],
    rows: { 0: [[roll(1.9, .7, 2.1, 3.25, .97, WHITE), roll(5.1, .75, 2.1, 3.25, .97, WHITE)], [w(1.9, 1.4, .45, 2.35, { pane: 'loggia', own: true }), w(5.1, .78, 1, 2.1, { pane: 'plain', ...WHITE })], [w(1.9, 1.4, .45, 2.35, { pane: 'loggia', own: true }), w(5.1, .78, 1, 2.1, { grid: [2, 1], ...WHITE })]], 1: [[], [], []],
      2: [[roll(1.9, .7, 2.1, 3.2, .8, WHITE)], [french(1.9, .68)], [french(1.9, .68)]],
      3: along([2.6, 6, 9.2, 12.6], 3, .5), 4: along([2.2, 5.4, 8.6], 3, .55), 5: along([2.6, 6.2, 9.8, 13.6], 3, .45) },
    look: { wall: 'limeLichen', band: 'limeLichen', wide: .1, frame: 'limeAsh' },
    draw: ({ kit, side, y, levels, detail }) => {
      const a = side(0), b = side(2), r = side(3);
      for (const v of levels.slice(1)) {
        // the tiles on the walls of the loggia, the door in it, flowers on its sill
        kit.material = 'limeAqua'; a.panel(.55, 1.65, v + .5, v + 2.3, -.9); kit.material = 'white'; a.panel(1.75, 2.9, v + .45, v + 2.2, -.88); kit.material = 'glass'; for (const u of [1.85, 2.38]) a.panel(u, u + .42, v + .55, v + 2.1, -.87);
        kit.material = 'ironWhite'; bars(kit, a, .5, 3.3, v + .5, v + .95, .1, .12, detail); kit.material = 'hedge'; a.block(.6, 3.2, v + .46, v + .68, .02, .22);
        balcony(kit, b, -.35, b.l + .9, v, 1.15, 'ironWhite', detail, { wall: 'limeAsh', thick: .2, ends: [true, false] }); balcony(kit, r, -1.15, 1.6, v, .9, 'ironWhite', detail, { wall: 'limeAsh', thick: .2, ends: [false, true] });
      }
      front(kit, a, -.4, 11.6, 5.6, y - 1, y + .75, 'limeOld', 'limeAsh'); green(kit, a, -.3, 11.5, 4.3, 5.3, y - .3, y + 1.95); pier(kit, a, 12.1, 5.7, y - 1, y + 2.1, 'limeOld', .3);
    } }],
  // 1956, nº 12. Yellow under a flat slab, a parapet with four openings over it; two balconies behind, a garage, a foot of rubble.
  [2096914299, { floors: [3, 2.9, 3.08],
    rows: { 0: [[w(1.75, 1.1, 2.32, 2.7, { grid: [3, 1], ...WHITE }), w(4.5, 1.1, 2.32, 2.7, { grid: [3, 1], ...WHITE })], [w(3.15, 1.9, .9, 2.05, { grid: [3, 1], ...WHITE })], [w(1.75, .5, .85, 2.05, { grid: [1, 1], ...WHITE }), w(4.55, .5, .85, 2.05, { grid: [1, 1], ...WHITE })]], 1: [[], [], []],
      2: [[gate(1.65, 1.25, 2.4, 'limeCream')], [w(1.6, 1.35, .05, 2.1, { grid: [4, 1], ...WHITE })], [w(1.6, 1.35, .05, 2.1, { grid: [4, 1], ...WHITE })]],
      3: along([1.8, 5.6, 9.6], 3, .5), 4: along([2, 5.2, 8.4], 3, .55), 5: along([2.4, 6, 10.4], 3, .45) },
    look: { wall: 'limeButter', band: 'limeButter', wide: .12, frame: 'limeAsh' },
    draw: ({ kit, side, y, levels, detail }) => {
      const a = side(0), b = side(2), top = 127.3, [one, two] = [levels[1], levels[2]];
      clad(kit, a, 2096914299, 0, levels, y - .5, y + 2.45, .06, 'rubbleGrey', .06);
      // two sliding shutters over the middle of the upper window
      kit.material = 'white'; a.block(2.27, 4.03, two + .82, two + 2.08, 0, .06);
      for (const v of [one, two]) balcony(kit, b, -.35, b.l + .9, v, 1.9, 'iron', detail, { wall: 'limeAsh', thick: .2 });
      slabEave(kit, a, -.7, 11.1, -14.9, .7, top, [6.7, 10.9]);
      kit.material = 'limeButter'; a.slab(-.1, 6.35, top, top + .1, -.15, .05); a.slab(-.1, 6.35, top + .62, top + .78, -.15, .05); for (const [u, v] of [[-.1, .15], [1.5, 1.68], [2.95, 3.5], [4.68, 4.86], [6.15, 6.35]]) a.slab(u, v, top + .1, top + .62, -.15, .05);
      kit.material = 'limeAsh'; for (const [u, v] of [[.15, 1.5], [1.68, 2.95], [3.5, 4.68], [4.86, 6.15]]) { a.slab(u, v, top + .1, top + .14, -.17, .08); a.slab(u, v, top + .58, top + .62, -.17, .08); }
      // the loft under a sloping sheet and the low rooms behind
      body(kit, a, 1, 10, 4.1, 11, top, 129.35, 'limeAsh'); sheet(kit, a, [[.8, -4, 130.1], [10.2, -4, 130.1], [10.2, -11.2, 129.4], [.8, -11.2, 129.4]], 'limeSmoke'); kit.material = 'limeAsh'; a.slab(1, 10, 129.3, 130.05, -4.3, -4.1);
      for (const u of [1, 9.9]) { const q = (v: number, t: number) => { const [x, z] = a.point(u, -v); return new Vector3(x, t, z); }; const [p0, p1] = [a.point(0, 0), a.point(1, 0)]; for (const s of [1, -1]) kit.quad(q(4.1, 129.3), q(11, 129.3), q(11, 129.4), q(4.1, 130.08), new Vector3((p1[0] - p0[0]) * s, 0, (p1[1] - p0[1]) * s)); }
      body(kit, a, 2, 9.9, 14.8, 19, y + 1.6, 124, 'limeButter', 'limeAsh');
      front(kit, a, -.9, 5.7, 4.1, y - 1, y + 1.3, 'rubbleDark', 'rubbleGrey', { top: y + 1.7, colour: 'limeSmoke' }, detail);
      // it ends in a pier; the way to the garage lies open between that and the next, a low wall with plants beyond it
      for (const u of [5.95, 9.6]) pier(kit, a, u, 4.15, y - 1, y + 1.72, 'rubbleDark', .28); lane(kit, a, 6.23, 9.3, y, [[4.1, -.08, -.14], [2, .02, -.05], [0, .09, .03], [-1.55, .17, .1]], 'slabPale'); beside(kit, a, 9.4, [[3.5, y + .45], [1, y + .6], [-1.5, y + .8]], 1.4, .1, 'limeCream'); green(kit, a, -1.4, 1, 1, 3.4, y, y + 1.9);
    } }],
  // 2599, nº 14. Its pair in peach: white balusters, tiles over the ribbed slab, a tall brown chimney.
  [694365940, { floors: [3, 2.9, 2.81],
    rows: { 0: [[w(1.8, .75, 2.4, 2.72, { pane: 'plain', ...WHITE }), w(3.8, .7, 2.4, 2.72, { pane: 'plain', ...WHITE })], [w(2.8, 1.75, .85, 1.95, { grid: [3, 1], ...WHITE })], [w(1.05, .5, .8, 1.9, { grid: [1, 1], ...WHITE }), w(3.85, .68, .8, 1.9, { grid: [2, 1], ...WHITE })]], 1: [[], [], []],
      2: [[gate(1.9, 1.35, 2.4, 'limeCream')], [w(1.75, 1.3, .05, 2.05, { grid: [4, 1], ...WHITE })], [w(1.75, 1.3, .05, 2.05, { grid: [4, 1], ...WHITE })]],
      3: along([1.8, 5.6, 9.6, 14], 3, .5), 4: along([1.6, 3.8], 3, .5), 6: along([2], 3, .5), 7: along([2.4, 6, 10.4], 3, .45) },
    look: { wall: 'limeFaint', band: 'limeFaint', wide: .12, frame: 'limeAsh' },
    draw: ({ kit, side, y, levels, detail }) => {
      const a = side(0), b = side(2), top = 127.05;
      kit.material = 'white'; a.block(1.57, 3.15, levels[2] + .77, levels[2] + 1.93, 0, .06);
      for (const v of levels.slice(1)) balcony(kit, b, -.35, b.l + .8, v, 1.8, 'white', detail, { wall: 'limeAsh', thick: .22, step: .17 });
      slabEave(kit, a, -.75, 10.55, -2, .75, top, [6.1, 10.4]);
      const r = side(3); kit.material = 'mosaicUmber'; r.slab(7.2, 8.3, y, 128.6, 0, .75); kit.material = 'limeSmoke'; r.slab(7.1, 8.4, 128.6, 128.72, -.05, .82);
      front(kit, a, -1.4, 3, 4.2, y - 1, y + 1.4, 'stoneBuff', 'rubbleGrey'); front(kit, a, 3, 6.5, 4.2, y - 1, y + 1.4, 'stoneBuff', 'rubbleGrey', { top: y + 2.1, colour: 'ironWhite', step: .45, curl: .9 }, detail); pier(kit, a, 6.9, 4.3, y - 1, y + 1.7, 'stoneBuff', .4); pier(kit, a, 10.4, 4.3, y - 1, y + 1.7, 'stoneBuff', .3); front(kit, a, 10.6, 11.7, 4.2, y - 1, y + 1.45, 'stoneBuff', 'rubbleGrey');
      // the white gate of the steps beside the house, its head a low arch
      kit.material = 'ironWhite'; a.slab(11.76, 12.56, y - .1, y + 1.15, 4, 4.04); for (const u of [11.76, 12.51]) a.slab(u, u + .05, y - .1, y + 1.95, 3.98, 4.05); bars(kit, a, 11.8, 12.54, y + 1.15, y + 1.95, 4.02, .11, detail);
      { const foot = curve(11.76, 12.56, 8, u => y + 1.95 + .32 * Math.sin((u - 11.76) / .8 * Math.PI)); band(kit, a, foot, raised(foot, .05), 3.98, 4.05); } pier(kit, a, 12.85, 4.3, y - 1, y + 1.7, 'stoneBuff', .25);
      green(kit, a, 4.6, 6.4, .3, 1.5, y, y + 3.2); green(kit, a, -1, 1, 1.2, 3.8, y, y + 2.2);
    } }],
  // 2069, nº 16. Pink between quoins of granite, the ground storey in ashlar; two long balconies of wrought iron on brackets.
  [309620486, { floors: [5, 2.95, 2.87],
    rows: { 0: [[roll(2.25, .72, 2.75, 4.05, .97, WHITE)], [roll(2.25, .72, .9, 2.2, .97, WHITE)], [roll(2.25, .68, .95, 2.15, .6, WHITE)]], 1: [[], [], []],
      2: [[roll(2.2, .58, 2.75, 4.1, .97, WHITE), roll(5.2, .62, 2.75, 4.1, .97, WHITE)], [roll(2.2, .58, .05, 2.2, .95, WHITE), roll(5.2, .62, .05, 2.2, .97, WHITE)], [w(2.2, .58, .05, 2.15, { grid: [2, 1], ...WHITE }), roll(5.2, .62, .05, 2.15, .6, WHITE)]],
      3: [[], ...[0, 1].map(i => [2, 5.2, 8.6, 12.4].map((u, j) => roll(u, .42, 1, 2, drop(i, j), WHITE)))], 4: along([1.8, 4.6], 3, .5), 6: along([2.4], 3, .5), 7: [[], ...[0, 1].map(i => [2.4, 6, 10, 14.4].map((u, j) => roll(u, .42, 1, 2, drop(i, j), WHITE)))] },
    look: { wall: 'rose', band: 'rose', wide: .1, frame: 'limeCream' },
    draw: ({ kit, side, y, levels, detail }) => {
      const a = side(0), b = side(2), r = side(3), l = side(7), c = side(1), [one, two] = [levels[1], levels[2]];
      for (const [k, f] of [[0, a], [2, b], [1, c], [3, r], [7, l]] as const) { const foot = (from: number, top: number, deep: number, colour: string) => clad(kit, f, 309620486, k, levels, from, top, deep, colour, .1); foot(y - .5, one - .2, .06, 'stoneBuff'); kit.material = 'stone'; f.block(0, f.l, one - .2, one - .06, 0, .12); if (!detail) for (let t = y + .5; t < one - .3; t += .48) foot(t, t + .025, .066, 'stoneOld'); }
      for (const [f, u, half, v0, v1] of [[a, 2.25, .72, 2.75, 4.05], [b, 2.2, .58, 2.75, 4.1], [b, 5.2, .62, 2.75, 4.1]] as const) framed(kit, f, u - half, u + half, y + v0, y + v1, 'limeCream', .1);
      quoins(kit, a, 'left', one, 129, 'stoneOld'); quoins(kit, a, 'right', one, 129, 'stoneOld'); quoins(kit, b, 'right', one, 129, 'stoneOld'); quoins(kit, r, 'left', one, 129, 'stoneOld'); quoins(kit, l, 'right', one, 129, 'stoneOld');
      for (const v of [one + .86, two + .9]) flowers(kit, a, 2.25, .95, v, 'limeCream', v > two);
      for (const v of [one, two]) {
        balcony(kit, b, -1, b.l + .9, v, 2, 'iron', detail, { wall: 'limeBlush', thick: .18, ends: [true, false] }); balcony(kit, r, -2, 1.2, v, .9, 'iron', detail, { wall: 'limeBlush', thick: .18, ends: [false, true] }); curls(kit, b, -.9, b.l + .8, v + .5, 1.97, 'iron', .46, .2, detail);
        kit.material = 'limeCream'; for (const u of [1.1, 2.9, 4.1, 5.5]) { b.block(u, u + .22, v - .42, v - .18, 0, 1.4); b.block(u, u + .22, v - .7, v - .42, 0, .6); }
      }
      kit.material = 'doorGreen'; b.block(1, 7, 129.05, 129.25, .1, .3);
      front(kit, a, .3, 8, 4.2, y - 1, y + 1.3, 'rose', 'stoneOld'); green(kit, a, .4, 8.9, 2.8, 3.9, y - .2, y + 2.05); pier(kit, a, 8.3, 4.3, y - 1, y + 1.5, 'stoneBuff', .28);
      kit.material = 'iron'; if (!detail) for (let u = 8.7; u < 9.8; u += .12) a.slab(u, u + .03, y, y + 1.45, 4.05, 4.1); a.slab(8.6, 9.85, y + 1.42, y + 1.48, 4.03, 4.1); pier(kit, a, 10.1, 4.3, y - 1, y + 1.5, 'stoneBuff', .28);
      // beside nº 18: a pink pier, a small iron gate, steps up between two sloping walls
      pier(kit, a, -1.9, 4.3, y - 1, y + 1.05, 'rose', .5); upright(kit, a.point(-1.35, 4) as P, a.point(.2, 4) as P, y - .2, y + 1, 'iron', detail);
      for (let i = 0; i < 9; i++) { kit.material = 'stoneBuff'; a.slab(-1.4, -.06, y - .6, y - .3 + .17 * (i + 1), 1.2 - .42 * i, 1.62 - .42 * i); }
      for (const u of [-1.52, .05]) { const at = (o: number, top: number): [number, number, number, number] => { const [x, z] = a.point(u, o); return [x, z, top, top - 1.6]; }; garden(kit, u < 0 ? [at(3.3, y + .75), at(1.7, y + .8), at(-2.6, y + 1.95), at(-5, y + 2)] : [at(3.9, y + .75), at(1.7, y + .8), at(.1, y + 1.22)], .09, 'limeGrey'); }
    } }],
  // 2321, nº 18. Cream-white: two long balconies with closed breasts on the left, blinds on the right.
  [174064903, { floors: [4.7, 2.85, 2.96],
    rows: { 0: [[roll(3.8, .9, 2.55, 3.95, .97, WHITE), roll(7.2, .9, 2.55, 3.95, .97, WHITE)], [roll(3.8, .9, .05, 2.1, .9, WHITE), w(7.2, .9, .05, 2.1, { grid: [3, 1], ...WHITE })], [roll(3.8, .9, .05, 2.1, .97, WHITE), roll(7.2, .9, .05, 2.1, .97, WHITE)]], 1: [[], [], []],
      2: [[roll(1.7, .85, 2.55, 3.95, .97, WHITE)], [roll(1.7, .85, .95, 2, .65, WHITE)], [roll(1.7, .85, .85, 1.9, .97, WHITE)]],
      3: along([2.4, 6.2, 10], 3, .5), 4: along([2.4, 6.4, 10.6, 13.4], 3, .5), 5: along([2, 5.4], 3, .5), 6: [[], [], []], 7: along([2], 3, .4) },
    look: { wall: 'limeOld', band: 'limeOld', wide: .09, frame: 'limeAsh' },
    draw: ({ kit, side, y, levels, detail }) => {
      const a = side(0), b = side(2);
      for (const v of levels.slice(1)) { kit.material = 'limeAsh'; a.slab(1, a.l + .15, v - .18, v, 0, 1.75); kit.material = 'limeOld'; a.slab(1, a.l + .15, v + .1, v + .62, 1.63, 1.75); a.slab(1, 1.12, v + .1, v + .62, 0, 1.63); kit.material = 'limeSmoke'; for (let u = 1.2; u < a.l; u += 1.2) a.slab(u, u + .08, v, v + .1, 1.66, 1.72); a.slab(1, a.l + .15, v + .88, v + .92, 1.67, 1.71); for (let u = 1.05; u < a.l; u += 1.7) a.slab(u, u + .04, v + .62, v + .88, 1.67, 1.71); }
      kit.material = 'ironWhite'; b.block(2.95, 3.05, y, 128, .02, .1);
      // a loft stands out of the back slopes, L-shaped, as the laser has it
      body(kit, a, -.5, 3.4, 3.5, 10.3, 128.6, 130.95, 'limeOld', 'tile'); body(kit, a, 3.4, 7, 7.9, 10.3, 128.6, 130.95, 'limeOld', 'tile');
      front(kit, a, -1.4, 11.1, 4.7, y - 1, y + 1.2, 'limeOld', 'limeAsh', { top: y + 1.95, colour: 'ironWhite', step: .17 }, detail); green(kit, a, -1.2, 11.2, 3.2, 4.3, y, y + 2.25);
      // the white iron gate of the drive, the wall that goes up along it to the yard
      // (the fence and its hedge run on to a thin post; past it the drive, one leaf open against the far wall)
      pier(kit, a, 11.35, 4.8, y - 1, y + 1.45, 'limeOld', .25); pier(kit, a, 11.52, 4.78, y - 1, y + 2, 'limeAsh', .09); pier(kit, a, 14.5, 4.78, y - 1, y + 1.95, 'limeAsh', .09); { const [p, q] = [a.point(14.32, 4.5) as P, a.point(14.32, 1.9) as P]; garden(kit, [[...p, y + .55, y + .2], [...q, y + .75, y + .4]], .015, 'ironWhite'); upright(kit, p, q, y + .6, y + 1.9, 'ironWhite', detail); }
      lane(kit, a, 11.62, 14.4, y, [[4.75, .04, .11], [3, .08, .16], [1, .3, .34], [-1, .52, .56], [-3, .74, .79], [-5, .96, 1.01], [-7, 1.19, 1.25], [-9, 1.48, 1.54], [-11, 1.77, 1.83], [-13.5, 2.14, 2.2]], 'asphalt');
      beside(kit, a, 14.5, [[4.5, y + 1.5], [1, y + 1.75], [-3, y + 2.1]], 2.4, .1, 'limeOld'); beside(kit, a, 14.5, [[-3, y + 2.55], [-7, y + 2.75], [-13.5, y + 3.5]], 2.4, .1, 'limeOld');
      for (const [u, t] of [[1.5, 3.6], [5.5, 3], [10, 3.3]]) crown(kit, a, u, 2.4, 1.1, y + .2, y + t + .3);
    } }],

  // ---- the other side ----
  // 1967, nº 15. Sand between white bands under a wide white eave: two loggias on the left, a long light of the stairs over the door.
  [796967699, { floors: [4.5, 2.95, 2.99],
    rows: { 0: [[roll(1.15, .9, 2.8, 3.75, .97, WHITE), roll(3.55, .62, 2.8, 3.75, .97, WHITE)], [roll(1.15, .9, .05, 2.15, .6, WHITE), roll(3.55, .62, .05, 2.15, .97, WHITE)], [roll(1.15, .9, .05, 2.15, .97, WHITE), roll(3.55, .62, .05, 2.15, .97, WHITE)]], 1: [[], [], []],
      2: [[roll(2.3, .95, 2.75, 3.85, .6, WHITE), d(5.5, .45, 2.95, { glazed: true, colour: 'white', y0: 1.5, raisedEntry: true }), w(5.5, .5, 3.35, 3.85, { pane: 'plain', ...WHITE })], [roll(2.3, .95, 1, 2.1, .5, WHITE), w(5.5, .4, 1.1, 2.75, { grid: [2, 4], ...WHITE })], [roll(2.3, .95, 1.05, 2.05, .9, WHITE), w(5.5, .4, .1, 2.15, { grid: [2, 5], ...WHITE })]],
      3: along([2.2, 6, 9.8, 13.6], 3, .5), 4: along([2.4, 6, 9.6], 3, .6), 5: along([2.6, 6.4, 10.6, 13.6], 3, .5) },
    look: { wall: 'limeApricot', band: 'limeButter', wide: .07, frame: 'limeAsh' },
    draw: ({ kit, side, y, levels, detail }) => {
      const a = side(0), b = side(2), c = side(1), [one, two] = [levels[1], levels[2]];
      for (const v of [one, two]) { kit.material = 'limeAsh'; a.slab(0, a.l, v - .2, v, 0, 1.45); kit.material = 'limeApricot'; a.slab(.14, a.l - .1, v + .1, v + .66, 1.33, 1.43); kit.material = 'ironWhite'; a.slab(.1, a.l, v + .86, v + .91, 1.34, 1.4); for (let u = .3; u < a.l; u += .55) a.slab(u, u + .04, v, v + .88, 1.3, 1.34); }
      // the white fins that frame the loggias and the corner of the house
      kit.material = 'white'; a.slab(-.02, .14, one - .2, 126.55, 0, 1.5); a.slab(a.l - .14, a.l + .02, one - .2, 126.55, 1.34, 1.5); b.block(b.l - .16, b.l, y, 126.5, 0, .1); b.block(0, b.l, one - .28, one - .12, 0, .1); for (const k of [3, 4, 5]) { const f = side(k); f.block(0, f.l, one - .28, one - .12, 0, .06); } void c;
      kit.material = 'limeAsh'; b.block(4.5, 7.2, y + 3.05, y + 3.18, 0, 1); kit.material = 'ironWhite'; if (!detail) { for (let u = 5.1; u < 5.95; u += .14) b.block(u, u + .02, y + 1.6, y + 2.9, .03, .05); for (let t = y + 1.7; t < y + 2.9; t += .2) b.block(5.07, 5.93, t, t + .02, .03, .05); }
      kit.material = 'stone'; for (let i = 0; i < 4; i++) b.block(4.8, 6.2, y - .4, y + 1.45 - i * .36, 0, .8 + i * .3);
      // the plastered wall steps down the street, iron zigzags on it
      const o = 5.6; for (const [u0, u1, t] of [[-2.8, .2, 1.85], [.2, 6.5, 1.5], [6.5, 12.9, 1.1]]) { front(kit, a, u0, u1, o, y - 2.6, y + t, 'limeTan', 'limeTan'); kit.material = 'iron'; if (!detail) for (let u = u0; u < u1 - .5; u += 1.1) { const q = (s: number, h: number) => { const [x, z] = a.point(u + s, o - .11); return new Vector3(x, y + t + h, z); }; for (const [s0, h0, s1, h1] of [[0, .05, .3, .5], [.3, .5, .6, .5], [.6, .5, .85, .05], [.85, .05, 1.1, .05]]) kit.beam(q(s0, h0), q(s1, h1), .03, .03, new Vector3(0, 1, 0)); } }
      for (const [u, t] of [[1.6, 2.5], [3.9, 2.4], [5.9, 2.3], [8.4, 1.6], [10.8, 1.5]]) crown(kit, a, u, 4.3, .85, y - .3, y + t);
    } }],
  // 2918, the white villa behind its stone wall: pairs of framed windows on the left, two iron balconies back under the roof on the right.
  [512841242, { floors: [2.1, 3, 2.88],
    rows: { 0: [[w(2.28, 1.02, 1.05, 1.8, { grid: [4, 1], grille: 'bars', ...WHITE }), w(4.72, 1.02, 1.05, 1.8, { grid: [4, 1], grille: 'bars', ...WHITE })], [roll(2.28, 1.02, .95, 2.15, .6, { ...WHITE, pane: 'casement', grid: [4, 1] }), roll(4.72, 1.02, .95, 2.15, .6, { ...WHITE, pane: 'casement', grid: [4, 1] })], [w(2.28, 1.02, 1, 2.25, { grid: [4, 1], ...WHITE }), w(4.72, 1.02, 1, 2.25, { grid: [4, 1], ...WHITE })]], 1: [[], [], []],
      2: [[gate(2, .5, 1.95, 'timber')], [french(1.5, .8, 3), roll(3.4, .5, .05, 2.2, .7, WHITE)], [french(1.5, .8, 3), roll(3.4, .5, .05, 2.2, .7, WHITE)]],
      3: along([2.4, 6, 10, 13], 3, .5), 4: along([2, 5, 8.4], 3, .5), 5: along([2.6, 6.4, 10.4, 13.6], 3, .5) },
    look: { wall: 'white', band: 'white', wide: .1, frame: 'stone' },
    draw: ({ kit, side, y, levels, detail }) => {
      const a = side(0), b = side(2), [one, two] = [levels[1], levels[2]];
      for (const [v0, v1] of [[y + .95, y + 1.9], [one + .85, one + 2.25], [two + .9, two + 2.35]]) framed(kit, a, 1.2, 5.8, v0, v1, 'stone', .12);
      clad(kit, b, 512841242, 2, levels, y + .1, 125.9, .012, 'limeButter', .1);
      for (const v of [one + .2, two]) { balcony(kit, b, -.15, b.l + .5, v, 1.9, 'iron', detail, { wall: 'white', thick: .3 }); }
      // a scalloped board hangs under the eaves
      kit.material = 'white'; if (!detail) for (let u = 0; u < a.l; u += .24) a.block(u, u + .17, 125.5, 125.66, .4, .43); a.block(0, a.l, 125.66, 125.8, .4, .43);
      front(kit, a, -3, 13.4, 5, y - 1.2, y + 1.3, 'limeCream', 'limeGrey'); kit.material = 'stoneOld'; a.slab(-3, 13.4, y - 1.2, y + .5, 4.74, 5.05); if (!detail) { kit.material = 'rubbleDark'; for (let u = -2.5; u < 13.3; u += .62) a.slab(u, u + .025, y - .4, y + .5, 5.05, 5.056); }
      for (const u of [-2.6, 5.6, 13.1]) { kit.material = 'stoneOld'; a.slab(u - .42, u + .42, y + .95, y + 1.42, 4.7, 5.09); a.slab(u - .25, u + .25, y - .6, y + .95, 4.72, 5.07); }
      // a low rail of points along the top of it
      kit.material = 'rust'; for (const [u0, u1] of [[-2.1, 5.1], [6.1, 12.6]]) { a.slab(u0, u1, y + 1.42, y + 1.45, 4.86, 4.89); if (!detail) for (let u = u0 + .1; u < u1; u += .3) a.slab(u, u + .03, y + 1.3, y + 1.56, 4.86, 4.89); }
      // the low wall between this garden and the next
      garden(kit, [[...a.point(-3.3, 4.8), y + 1.1, y - 1], [...a.point(-3.6, -6), y + .9, y - 1]].map(q => q as [number, number, number, number]), .1, 'limeGrey');
      green(kit, a, -1.4, 4.6, 3.6, 4.4, y - .3, y + 1.1); crown(kit, a, -1.3, 2.4, 1.3, y + .9, y + 3.4, y - .5); crown(kit, a, 3.9, 2.6, 1, y + .7, y + 3.3, y - .5); crown(kit, a, 9.2, 2.6, 1.7, y + 1.2, y + 5.8, y - .5); crown(kit, a, 11.8, 2.8, 2, y + 1.4, y + 7, y - .5);
    } }],
  // 519, the long grey block: a strip of stairs in the middle, two French windows to a balcony on either side of it, red pipes between them.
  [188407939, { floors: [2.5, 3.1, 3.1, 3.1, 3.33],
    rows: { 0: [[3.9, 5.8, 9.3, 11.2, 19.8, 21.7, 25.2, 27.1].map(u => w(u, .55, 1.15, 1.6, { grid: [2, 1], ...WHITE })), ...[0, 1, 2, 3].map(i => [...[3.9, 5.8, 9.3, 11.2].map(u => i ? french(u, .58) : w(u, .58, .55, 2.15, { grid: [2, 1], ...WHITE })), ...(i ? [roll(15.5, .75, .95, 2.15, i === 2 ? .97 : .2, { ...WHITE, pane: 'casement', grid: [2, 1] })] : [gate(15.5, .9, 2.2, 'dark')]), ...[19.8, 21.7, 25.2, 27.1].map(u => i ? french(u, .58) : w(u, .58, .55, 2.15, { grid: [2, 1], ...WHITE }))])],
      1: [[w(6.1, .6, 1.2, 1.7, { grid: [2, 1], ...WHITE })], ...[0, 1, 2, 3].map(() => [w(6.1, .6, 1.1, 1.8, { grid: [2, 1], ...WHITE })])],
      2: [[3, 6.6, 10.2, 20.8, 24.4, 28].map(u => w(u, .6, 1.1, 1.7, { pane: 'plain', ...WHITE })), ...[0, 1, 2, 3].map(i => [3, 6.6, 10.2, 20.8, 24.4, 28].map((u, j) => roll(u, .7, .95, 2.15, drop(i, j), WHITE)))],
      3: [[], ...[0, 1, 2, 3].map(() => [w(6, .6, 1.1, 1.8, { grid: [2, 1], ...WHITE })])] },
    // (no storeys by the common rule under the ground floor: the foot is clad all round, and behind it stand the wings)
    look: { wall: 'limeSmoke', band: 'limeSmoke', wide: .16, frame: 'white', lowerStoreys: 0 },
    draw: ({ kit, side, y, levels, detail }) => {
      const f = side(0), r = side(1), b = side(2), l = side(3);
      kit.material = 'limeOld'; for (const k of [0, 1, 2, 3]) clad(kit, side(k), 188407939, k, levels, y - 2, y + 2.3, .05, 'limeOld', .16);
      kit.material = 'limeOld'; for (const [a, c] of [[13.6, 13.9], [17.1, 17.4]]) f.block(a, c, levels[1], 132.6, 0, .25);
      for (const v of levels.slice(2)) for (const [a, c] of [[2.4, 7.3], [7.8, 12.7], [18.3, 23.2], [23.7, 28.6]]) { kit.material = 'white'; f.slab(a, c, v - .3, v + .12, 0, 1.1); kit.material = 'ironWhite'; bars(kit, f, a + .05, c - .05, v + .18, v + .95, 1.06, .14, detail); }
      kit.material = 'brickOrange'; for (const u of [7.55, 23.45, .25, f.l - .25]) f.block(u - .06, u + .06, y + 2.2, 132.6, .02, .14); f.block(18, 29.5, y + .1, y + .22, 3, 3.15);
      // the tower of the stairs and the wings on the yard side (the porch is a plot of its own, 7390, with Rua Diogo Castilho)
      body(kit, f, 13.6, 18.6, 6.1, 12.1, 134, 138.4, 'limeSmoke', 'white'); body(kit, f, 14.1, 19.9, 11.9, 17.6, y - 3, 135.9, 'limeSmoke', 'white'); body(kit, f, 8.7, 14.1, 11.9, 16.8, y - 3, 126.1, 'limeSmoke', 'white'); body(kit, f, 19.9, 21.3, 11.9, 17, y - 3, 125.75, 'limeSmoke', 'white');
      body(kit, f, 21.3, 31, 12, 15.3, y - 3, 119.6, 'limeSmoke', 'limeAsh'); body(kit, f, 9, 16.3, 17.2, 23, y - 3, 119.6, 'limeSmoke', 'limeAsh');
      // the garden round the corner of the street: a low white wall, a handrail on red posts, a clipped hedge of yellow green, two limes and a round bush
      const turn: [number, number][] = [[560.1, -465.6], [562.5, -466.6], [563.9, -467.4], [566.3, -469], [567.9, -470.3], [569.1, -471.9], [569.6, -473.4]], past: [number, number][] = [[572.9, -478.9], [576.5, -483.5], [581.1, -489.3]], g = y + .25;
      const inside = (line: readonly [number, number][], by: number) => line.map(([x, z], i): [number, number] => { const [p, q] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [x + (q[1] - p[1]) / l * by, z - (q[0] - p[0]) / l * by]; });
      garden(kit, turn.map(([x, z]) => [x, z, g + .72, g - .8]), .11, 'white'); garden(kit, turn.map(([x, z]) => [x, z, g + .8, g + .72]), .15, 'limeAsh'); garden(kit, turn.map(([x, z]) => [x, z, g + 1.33, g + 1.28]), .025, 'limeSmoke'); garden(kit, turn.map(([x, z]) => [x, z, g + 1.05, g + 1.02]), .015, 'brickOrange');
      turn.slice(1).forEach((q, i) => { const p = turn[i], n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / .8)); for (let k = 0; k < n; k++) { const x = p[0] + (q[0] - p[0]) * k / n, z = p[1] + (q[1] - p[1]) * k / n; garden(kit, [[x - .02, z, g + 1.28, g + .8], [x + .02, z, g + 1.28, g + .8]], .02, 'brickOrange'); } });
      garden(kit, inside(turn, .6).map(([x, z]) => [x, z, g + 1.4, g - .6]), .38, 'leafLime'); tree(kit, 563.2, -472.3, 2.3, g + 1.7, g + 5.2, g - .6); tree(kit, 558.6, -469.8, 1.8, g + 1.5, g + 4.4, g - .6); tree(kit, 565.9, -474.2, 1.5, g, g + 2.7);
      // past the drive a post of stone, the same wall and a tall screen of thuja up to the next garden
      for (const [x, z] of [turn[6], past[0]]) garden(kit, [[x - .28, z, g + 1.1, g - .8], [x + .28, z, g + 1.1, g - .8]], .28, 'stoneOld'); garden(kit, past.map(([x, z]) => [x, z, g + .62, g - .8]), .11, 'white'); garden(kit, past.map(([x, z]) => [x, z, g + .7, g + .62]), .15, 'limeAsh');
      { const line = inside(past, 1.35), long = line.slice(1).map((q, i) => Math.hypot(q[0] - line[i][0], q[1] - line[i][1])), at = (s: number): P => { const i = s < long[0] ? 0 : 1, k = (s - (i ? long[0] : 0)) / long[i]; return [line[i][0] + (line[i + 1][0] - line[i][0]) * k, line[i][1] + (line[i + 1][1] - line[i][1]) * k]; };
        // six thujas with points of their own; the last metres before the stone post are free, with a mesh on red posts
        [5.1, 5.7, 5.2, 6.1, 6.3, 4.7].forEach((top, i) => { const [x, z] = at(.9 + i * 1.62); thuja(kit, x, z, i === 5 ? 1.3 : 1.52, g + .75, g + top, i * .7 + .3, detail); });
        // (below they are one green wall, as uneven on top)
        const low = [.1, 1.5, 3, 4.6, 6.2, 7.8, 9.4].map((s, i): [number, number, number, number] => [...at(s), g + [2.2, 3.1, 2.7, 3.3, 3, 3.4, 2.1][i], g - .5]); hedge(kit, low, 1.05);
        const end = past[2], from = past[1], l = Math.hypot(end[0] - from[0], end[1] - from[1]), on = (s: number): P => [end[0] + (from[0] - end[0]) * s / l, end[1] + (from[1] - end[1]) * s / l]; upright(kit, on(.35), on(3.4), g + 1, g + 2.05, 'limeSmoke', detail); if (!detail) for (const v of [1.2, 1.38, 1.56, 1.74, 1.92]) garden(kit, [[...on(.35), g + v + .012, g + v - .012], [...on(3.4), g + v + .012, g + v - .012]], .01, 'limeSmoke'); garden(kit, [[...on(.3), g + .98, g + .94], [...on(3.6), g + .98, g + .94]], .03, 'limeAsh'); if (!detail) for (const s of [.5, 1.3, 2.1, 2.9]) { const [x, z] = on(s); garden(kit, [[x - .02, z, g + .95, g + .68], [x + .02, z, g + .95, g + .68]], .02, 'brickOrange'); }
        garden(kit, [[end[0] - .26, end[1], g + 1, g - .8], [end[0] + .26, end[1], g + 1, g - .8]], .26, 'stoneOld'); }
      // panels for the sun on the slope to the street
      for (const [u0, u1, v0, v1] of [[7, 28, 4.3, 5.4], [16, 21.5, 2.2, 3.6], [23.5, 25.8, 2.2, 3.6]]) { const t = (v: number) => 132.9 + .53 * v + .16; sheet(kit, f, [[u0, -v0, t(v0)], [u1, -v0, t(v0)], [u1, -v1, t(v1)], [u0, -v1, t(v1)]], 'slate'); }
    } }],
  // 1376, the yellow block in the fork: white boxes for balconies at its corners, a long eave stained by the rain.
  [1994814959, { floors: [4.4, 2.9, 3.17],
    rows: { 0: [[2.6, 6.3, 10].map((u, j) => roll(u, 1, 2.65, 3.75, j ? .97 : .4, WHITE)), [2.6, 6.3, 10].map(u => roll(u, 1, 1, 2.1, .97, WHITE)), [2.6, 6.3, 10].map(u => roll(u, 1, 1, 2.1, .97, WHITE))],
      1: [[roll(2.2, .8, 2.65, 3.75, .97, WHITE), roll(6, .8, 2.65, 3.75, .97, WHITE)], ...[0, 1].map(i => [french(2.2, .8, 3), roll(6, .8, 1, 2.1, drop(i, 1), WHITE)])],
      2: [[3, 8.6].map(u => roll(u, .8, 2.65, 3.75, .97, WHITE)), ...[0, 1].map(i => [3, 8.6].map((u, j) => roll(u, .8, 1, 2.1, drop(i, j), WHITE)))],
      3: along([2.5, 6.8], 3, .7), 4: [[], [], []], 5: [[], [], []], 6: along([2], 3, .5), 7: along([2.4], 3, .6), 8: [[], [], []], 9: [[], [french(2.4, .7)], [french(2.4, .7)]] },
    look: { wall: 'limeHoney', band: 'limeHoney', wide: .07, frame: 'limeAsh' },
    draw: ({ kit, side, y, levels, detail }) => {
      const f = side(0), s = side(1), n = side(9);
      const boxed = (g: Wall, a: number, b: number, v: number, out: number) => { kit.material = 'white'; g.slab(a, b, v - .2, v, 0, out); g.slab(a, b, v + .08, v + .95, out - .1, out); for (const u of [a, b - .1]) g.slab(u, u + .1, v + .08, v + .95, 0, out - .1); };
      for (const v of levels.slice(1)) { boxed(n, .2, n.l - .05, v, 1.4); boxed(s, .6, 4, v, 1.3); }
      kit.material = 'brickRose'; for (const g of [f, s]) g.block(0, g.l, y - .3, y + 1.3, 0, .05);
      for (const k of [0, 1, 2, 3, 9]) { const g = side(k); kit.material = 'limeTan'; g.slab(k === 9 ? 0 : -.55, g.l + .55, 128.12, 128.42, 0, .75); }
      // the white wall bends round the corner under a red coping; cedars behind it
      const wall: [number, number][] = [[540.6, -436.9], [541.3, -436.4], [546.5, -445.8], [550.4, -450.4], [551.9, -454.4], [550.5, -458.3], [546.9, -460.3], [541.5, -460.9], [534, -459.9]];
      garden(kit, wall.map(([x, z]) => [x, z, y + 1.15, y - .8]), .12, 'white'); garden(kit, wall.map(([x, z]) => [x, z, y + 1.25, y + 1.15]), .17, 'brickPale'); hedge(kit, [[543, -443.4, y + 4.8, y], [547.3, -449, y + 6.2, y]], 1); hedge(kit, [[547.9, -450.5, y + 6.8, y], [548.9, -455, y + 5.4, y]], 1);
      // the drive between it and the workshop, a mesh gate at the back of it; posts of stone before the workshop, a low wall with shrubs beyond
      upright(kit, [535, -436.2], [534.1, -438.6], y + .1, y + 1.95, 'limeSmoke', detail); if (!detail) { kit.material = 'limeSmoke'; for (let v = y + .35; v < y + 1.9; v += .25) garden(kit, [[535, -436.2, v + .015, v], [534.1, -438.6, v + .015, v]], .008, 'limeSmoke'); }
      for (const [x, z] of [[540.3, -434.3], [537.3, -430.7], [533.2, -425.3]]) garden(kit, [[x - .2, z, y + 1.1, y - .6], [x + .2, z, y + 1.1, y - .6]], .2, 'stoneOld'); garden(kit, [[537.1, -430.4, y + .7, y - .6], [533.4, -425.6, y + .7, y - .6]], .1, 'limeCream'); hedge(kit, [[536.1, -430.4, y + 1.35, y], [533.7, -427.3, y + 1.35, y]], .45);
    } }],
  // 1162, nº 2. Cream with brown casements; strips of stone blocks either side of a bow at the corner, round balconies on it, small iron ones on the walls.
  [1492648807, { floors: [3.8, 3.05, 3.65],
    rows: { 0: [[2.2, 5.6, 8.8, 11.7].map(u => w(u, .5, 1.25, 2.7, BROWN)), [w(2.2, .5, .05, 2.15, BROWN), w(5.6, .5, .8, 2.1, BROWN), w(8.8, .5, .8, 2.1, BROWN), w(11.7, .5, .05, 2.15, BROWN)], [2.2, 5.6, 8.8, 11.7].map(u => w(u, .5, .75, 2.05, BROWN))],
      ...Object.fromEntries(CHORDS.map((l, k) => [k + 1, l < 1 ? [[], [], []] : l > 1.2 ? [[d(l / 2, .52, 2.55, { y0: .35, raisedEntry: true, blind: true, colour: 'timber', surveyedEntry: true })], [w(l / 2, .5, .05, 2.3, BROWN)], [w(l / 2, .5, .05, 2.3, BROWN)]] : [[w(l / 2, .42, 1.3, 2.6, { ...BROWN, grille: 'bars' })], [w(l / 2, .42, .75, 2.2, BROWN)], [w(l / 2, .42, .75, 2.15, BROWN)]]])),
      [BOW + 1]: [[2, 6.1, 9.3, 12.4, 15.2].map(u => w(u, .48, 1.25, 2.7, { frame: 'white', pane: 'casement', grid: [2, 1] })), ...[0, 1].map(() => [w(2, .48, .75, 2.1, BROWN), w(6.1, .48, .05, 2.15, BROWN), w(9.3, .48, .75, 2.1, BROWN), w(12.4, .48, .05, 2.15, BROWN), w(15.2, .48, .75, 2.1, BROWN)])], [BOW + 2]: along([2.4, 6.4], 3, .5, BROWN), [BOW + 3]: along([2, 5.6], 3, .5, BROWN), [BOW + 4]: along([2.8], 3, .5, BROWN),
      [BOW + 5]: [[w(2.2, .4, 1.25, 2.7, BROWN), w(5.2, .28, 1.25, 2.7, { ...BROWN, grid: [1, 1] }), w(8.3, .5, 1.25, 2.7, BROWN)], ...[0, 1].map(() => [w(2.2, .4, .8, 2.1, BROWN), w(5.2, .28, .8, 2.1, { ...BROWN, grid: [1, 1] }), w(8.3, .5, .8, 2.1, BROWN)])] },
    look: { wall: 'limeButter', band: 'stoneOld', wide: .1, frame: 'stoneOld' },
    draw: ({ kit, side, y, levels, detail }) => {
      const r = roofs.get(1492648807)!, ring = r.ring!, { at } = local(ring), n = ring.length, f = side(0), s = side(BOW + 1), l = side(n - 1);
      // (how far a strip `out` metres wide runs past each corner to meet the next one)
      const past = (k: number, out: number) => { const [p, q, v] = [ring[(k + n - 1) % n], ring[k % n], ring[(k + 1) % n]], a = Math.atan2(q[1] - p[1], q[0] - p[0]), b = Math.atan2(v[1] - q[1], v[0] - q[0]); let t = b - a; while (t > Math.PI) t -= 2 * Math.PI; while (t < -Math.PI) t += 2 * Math.PI; return out * Math.tan(Math.min(1.3, Math.abs(t)) / 2) * (t < 0 ? 1 : -1); };
      const sign = past(4, 1) > 0 ? 1 : -1, course = (y0: number, y1: number, out: number, colour: string) => { kit.material = colour; for (let k = 0; k < n; k++) side(k).slab(-sign * past(k, out), side(k).l + sign * past(k + 1, out), y0, y1, 0, out); };
      kit.material = 'stoneOld'; for (let k = 0; k < n; k++) if (k !== 7) side(k).block(0, side(k).l, y - .6, y + .35, 0, .05);
      course(levels[2] - .12, levels[2] - .05, .035, 'limeCream'); course(127.95, 128.15, .45, 'limeCream');
      quoins(kit, f, 'left', y + .35, 128, 'stoneBuff', .95); quoins(kit, l, 'right', y + .35, 128, 'stoneBuff', .95);
      for (const [g, a, b] of [[f, f.l - .9, f.l], [s, 0, .9]] as const) { kit.material = 'stoneBuff'; g.block(a, b, y + .35, 127.95, 0, .05); if (!detail) { kit.material = 'stoneOld'; for (let v = y + .9; v < 127.8; v += .55) g.block(a, b, v, v + .025, .05, .056); } }
      kit.material = 'limeAsh'; f.block(f.l - 1.12, f.l - 1.02, y, 127.95, .02, .12); s.block(1.02, 1.12, y, 127.95, .02, .12);
      for (const [g, a, b] of [[f, 1.25, 3.3], [f, 10.6, 12.35], [s, 5.05, 7.15], [s, 11.35, 13.45]] as const) for (const v of g === f ? [levels[1]] : levels.slice(1)) { balcony(kit, g, a, b, v, .75, 'iron', detail, { wall: 'stoneBuff', thick: .18 }); kit.material = 'stoneBuff'; for (const u of [a + .25, b - .45]) g.block(u, u + .2, v - .42, v - .18, 0, .5); }
      // the round balconies go with the bow from strip to strip
      const O = (() => { const [p, q] = [side(7).point(side(7).l / 2, 0), side(7).point(side(7).l / 2, 1)], R = Math.hypot(ring[1][0] - ring[14][0], ring[1][1] - ring[14][1]) / 2 / Math.sin(CHORDS.reduce((t, v) => t + Math.asin(v / 2 / 4.3), 0)); return { c: [p[0] - (q[0] - p[0]) * R, p[1] - (q[1] - p[1]) * R] as P, out: Math.atan2(q[1] - p[1], q[0] - p[0]), R }; })();
      const round = (out: number, half: number, count: number) => Array.from({ length: count + 1 }, (_, i): P => { const t = O.out + half * (2 * i / count - 1); return [O.c[0] + Math.cos(t) * (O.R + out), O.c[1] + Math.sin(t) * (O.R + out)]; }), m = detail ? 8 : 18;
      for (const v of levels.slice(1)) {
        prism(kit, [...round(1.05, .95, m), ...round(-.1, .95, 4).reverse()], v - .22, v, 'stoneBuff', 'stoneBuff', 'stoneBuff'); rail(kit, [round(0, .94, 1)[0], ...round(1, .94, m), round(0, .94, 1)[1]], v + .12, v + .95, 'iron', detail);
        kit.material = 'stoneBuff'; for (const k of [3, 11]) { const g = side(k); g.slab(g.l / 2 - .12, g.l / 2 + .12, v - .55, v - .22, 0, .6); }
      }
      // the iron cage of the lower window on the left
      for (const k of [4, 10]) { const g = side(k), [a, b] = [g.l / 2 - .5, g.l / 2 + .5]; kit.material = 'iron'; for (const v of [y + 1.15, y + 1.9, y + 2.7]) { g.slab(a, b, v, v + .03, .2, .23); for (const u of [a, b - .03]) g.slab(u, u + .03, v, v + .03, 0, .2); } if (!detail) for (let u = a; u < b; u += .14) g.slab(u, u + .022, y + 1.15, y + 2.73, .2, .222); }
      // (where the wall bends the slopes come down to it at a height of their own)
      const high = (i: number) => { const [u, v] = at[i % n]; return Math.max(128.37, ...r.groups.map(q => Math.min(...q.map(j => r.slopes[j][0] * u + r.slopes[j][1] * v + r.slopes[j][2])))) + .06; };
      for (let k = 0; k < n; k++) { const g = side(k); lip(kit, g, [[0, -.05, high(k)], [g.l, -.05, high(k + 1)], [g.l + sign * past(k + 1, .55), .55, 128.22], [-sign * past(k, .55), .55, 128.22]], detail); }
      // two chimneys at the back where the laser has them, the flue of sheet over the front
      chimneys(kit, [[556.7, -415.6, .5, .5, 131.45], [561.5, -408.5, .5, .5, 131.45]].map(([x, z, a, b, top]) => { const c = [0, 1].map(j => ring.reduce((q, v) => q + v[j], 0) / n), t = .9 / Math.hypot(c[0] - x, c[1] - z); return [x + (c[0] - x) * t, z + (c[1] - z) * t, a, b, top] as const; })); kit.material = 'limeSmoke'; f.slab(12.9, 13.1, 128.4, 131.2, -2.4, -2.2);
      // a cream wall with iron on it along the pavement and round the corner, an iron gate between blocks of stone, another before the door of the bow with steps up to it
      const o = 3.7, rails = { top: y + 1.2, colour: 'iron', step: .3, curl: .6 }; front(kit, f, 5.2, f.l, o, y - 1, y + .7, 'limeButter', 'stoneOld', rails, detail); front(kit, f, -.6, 1.7, o, y - 1, y + .7, 'limeButter', 'stoneOld', rails, detail); front(kit, s, 0, 13.5, o, y - 1, y + .7, 'limeButter', 'stoneOld', rails, detail);
      const ringAt = (out: number, a: number, b: number, count: number) => Array.from({ length: count + 1 }, (_, i): P => { const t = O.out + a + (b - a) * i / count; return [O.c[0] + Math.cos(t) * (O.R + out), O.c[1] + Math.sin(t) * (O.R + out)]; }), half = CHORDS.reduce((t, v) => t + Math.asin(v / 2 / 4.3), 0);
      for (const way of [-1, 1]) { const line = ringAt(o - .11, way * .14, way * half, detail ? 4 : 8); garden(kit, line.map(([x, z]) => [x, z, y + .6, y - 1]), .11, 'limeButter'); garden(kit, line.map(([x, z]) => [x, z, y + .7, y + .6]), .15, 'stoneOld'); rail(kit, line, y + .8, y + 1.2, 'iron', detail); const [x, z] = ringAt(o - .11, way * .115, 1, 1)[0]; garden(kit, [[x - .25, z, y + 1.35, y - 1], [x + .25, z, y + 1.35, y - 1]], .25, 'stoneBuff'); }
      { const [a, b] = ringAt(o - .15, -.085, .085, 1); upright(kit, a, b, y - .2, y + 1.15, 'iron', detail); const g = side(7), c = g.l / 2; kit.material = 'stoneOld'; for (let i = 0; i < 4; i++) g.slab(c - .7, c + .7, y - .6, y + .35 - .13 * i, .3 * i, .3 * i + .32); g.slab(c - .6, c + .6, y - .6, y - .12, 1.2, o - .3); const [x, z] = g.point(c + 2.3, 1.9); tree(kit, x, z, 1.5, y, y + 2.3); }
      for (const u of [-.9, 2, 4.9]) pier(kit, f, u, o + .06, y - 1, y + 1.3, 'stoneBuff', .3); upright(kit, f.point(2.3, o - .15) as P, f.point(4.6, o - .15) as P, y + .05, y + 1.25, 'iron', detail); crown(kit, f, 5.9, 1.9, .9, y - .1, y + 1.5); crown(kit, f, .9, 1.4, .7, y - .1, y + 1.7);
    } }],
  // 999, nº 17. The white villa of the corner: swept gables with a tiled edge on its sides, pilasters, a terrace with scrolls of iron over the rooms beside it.
  [1931162255, { floors: [2.95, 4.5],
    rows: { 0: [[w(2.6, .5, .9, 2.1, { grid: [2, 1], ...WHITE }), w(8.6, .45, .9, 2.1, { grid: [2, 1], ...WHITE }), w(11.3, .5, .9, 2.1, { grid: [2, 1], ...WHITE })], [roll(2.6, .45, 1.15, 2.6, .97, WHITE), roll(11.3, .45, 1.15, 2.6, .97, WHITE)]],
      1: [[], [roll(3, .5, .1, 2.4, .97, WHITE), roll(8, .5, .1, 2.4, .6, WHITE)]], 2: along([2.3], 2, .5), 3: along([3.2], 2, .5), 4: along([3, 6.6, 10.4, 14.6], 2, .5), 5: along([3.4, 9.6, 15.4], 2, .5) },
    look: { wall: 'white', band: 'white', wide: .1, frame: 'limeFaint' },
    draw: ({ kit, side, y, levels, detail }) => {
      const f = side(0), ne = side(1), back = side(4), sw = side(5), one = levels[1];
      for (const k of [0, 1, 2, 3, 4, 5]) clad(kit, side(k), 1931162255, k, levels, y + .2, 124.5, .006, 'limeFaint', .1);
      kit.material = 'white'; for (const k of [0, 1, 2, 3, 4, 5]) { const g = side(k); g.block(0, .45, y, 124.6, 0, .07); g.block(g.l - .45, g.l, y, 124.6, 0, .07); g.block(0, g.l, 124.55, 125.3, 0, .1); g.slab(-.3, g.l + .3, 125.2, 125.4, 0, .5); }
      // the gables, low and wide with their ends turned up: to the street, to the yard, to either side
      sweptGable(kit, f, 3.4, 9.35, .9, one - .1, 128.55, 129.6, 6, 'white', detail); sweptGable(kit, back, 7.6, 14.8, .15, 125.3, 128.55, 129.6, 6, 'white', detail);
      sweptGable(kit, ne, 6, 12.7, .1, 125.3, 128.6, 129.6, 6, 'white', detail); sweptGable(kit, sw, 4.9, 12.4, .1, 125.3, 128.6, 129.5, 6, 'white', detail);
      for (const [g, u, o] of [[f, 5.35, .9], [f, 7.25, .9], [ne, 8.35, .1], [ne, 10.35, .1], [sw, 7.65, .1], [sw, 9.65, .1], [back, 10.2, .15], [back, 12.2, .15]] as const) { shown(kit, g, u, .45, 126.05, 127.15, o); kit.material = 'white'; g.slab(u - .72, u + .72, 127.42, 127.5, o, o + .14); }
      kit.material = 'white'; f.slab(3.4, 9.35, one - .3, one - .1, 0, 1);
      // the porch: a landing on two piers, its front bowed, under a wavy canopy with tiles on it; flights go down to either side over a quarter arch
      const mid = 6.37, OUT = 1.85, bow = (u: number) => OUT + .3 * (1 - ((u - mid) / 1.25) ** 2), lift = (u: number) => .28 * Math.cos((u - mid) / 1.55 * Math.PI / 2) ** 2, fine = detail ? 6 : 14;
      const landing = curve(mid - 1.25, mid + 1.25, fine, bow).map(([u, o]) => f.point(u, o) as P), step = curve(mid - 1.16, mid + 1.16, fine, u => bow(u) - .08).map(([u, o]) => f.point(u, o) as P);
      prism(kit, [...landing, f.point(mid + 1.25, .85) as P, f.point(mid - 1.25, .85) as P], one - .1, one + .12, 'limeAsh', 'limeAsh', 'white');
      for (const s of [-1, 1]) { kit.material = 'white'; const u = mid + s * 1.25; f.slab(u - .26, u + .26, y - .6, one - .1, 1.3, OUT); f.slab(u - .34, u + .34, one - .42, one - .1, 1.2, OUT + .06); f.slab(u - .09, u + .09, one + .12, 124.5, OUT - .3, OUT - .12); }
      kit.material = 'limeFaint'; f.slab(mid - 1, mid + 1, y - .6, one - .1, .9, 1.35); kit.material = 'white'; f.slab(mid - .72, mid + .72, one - .5, one - .44, 1.35, 1.4); kit.material = 'dark'; f.panel(mid - .5, mid + .5, one - 1.05, one - .68, 1.36); kit.material = 'limeSmoke'; for (let v = one - 1.02; v < one - .7; v += .09) f.slab(mid - .5, mid + .5, v, v + .035, 1.35, 1.38); f.slab(mid - .6, mid + .6, y - .4, one - 1.2, 1.35, 1.38);
      rail(kit, [f.point(mid - 1.16, 1.15) as P, ...step, f.point(mid + 1.16, 1.15) as P], one + .2, one + 1.05, 'limeSmoke', detail); if (!detail) curls(kit, f, mid - 1, mid + 1, one + .34, OUT + .14, 'limeSmoke', .3, .1, detail);
      // the door to it, white with panels
      kit.material = 'limeAsh'; f.slab(mid - .66, mid + .66, one, one + 2.45, .88, .95); kit.material = 'white'; f.slab(mid - .55, mid + .55, one + .12, one + 2.32, .9, .97); kit.material = 'limeAsh'; for (const s of [-1, 1]) for (const [v0, v1] of [[.3, .95], [1.1, 2.15]]) f.slab(mid + s * .27 - .17, mid + s * .27 + .17, one + v0, one + v1, .97, .98);
      const under = curve(mid - 1.5, mid + 1.5, fine, u => 124.42 + lift(u)); kit.material = 'white'; band(kit, f, under, raised(under, .36), OUT - .12, OUT + .05); for (const s of [-1, 1]) f.slab(mid + s * 1.5 - .05, mid + s * 1.5 + .05, 124.42, 124.78, .85, OUT);
      for (let i = 0; i < fine; i++) { const [[u0, v0], [u1, v1]] = [under[i], under[i + 1]]; sheet(kit, f, [[u0, .88, v0 + .02], [u1, .88, v1 + .02], [u1, OUT, v1 + .02], [u0, OUT, v0 + .02]], 'white'); const e = (u: number) => mid + (u - mid) * 1.07; lip(kit, f, [[e(u0), .88, v0 + .62], [e(u1), .88, v1 + .62], [e(u1), OUT + .25, v1 + .4], [e(u0), OUT + .25, v0 + .4]], 1); }
      { const edge = curve(mid - 1.605, mid + 1.605, fine, u => 124.74 + lift(mid + (u - mid) / 1.07)); kit.material = 'tile'; band(kit, f, edge, raised(edge, .1), OUT + .19, OUT + .27); }
      for (const s of [-1, 1]) {
        const N = 14, run = 3.3, from = mid + s * 1.51, h = one + .12 - (y - .1); kit.material = 'limeGrey';
        for (let i = 0; i < N; i++) { const [a, b] = [from + s * run * i / N, from + s * run * (i + 1) / N].sort((p, q) => p - q), top = one + .12 - h * (i + 1) / (N + 1); f.slab(a, b, top - .32, top, .95, OUT); }
        const ends = s > 0 ? [from, from + run] as const : [from - run, from] as const, way = (u: number) => Math.abs(u - from) / run, top = curve(ends[0], ends[1], fine, u => one + .05 - h * way(u)), vault = curve(ends[0], ends[1], fine, u => Math.max(y - .5, Math.min(one - .25 - h * way(u), y - .5 + (h - .2) * Math.sqrt(Math.max(0, 1 - (way(u) / .85) ** 2)))));
        kit.material = 'limeFaint'; f.slab(ends[0], ends[1], y - .6, y - .5, .9, OUT - .25); band(kit, f, level(top, y - .6), top.map(([u, v]) => [u, v - .35] as const), .9, 1.05); kit.material = 'white'; band(kit, f, vault, top, OUT - .12, OUT + .02);
        upright3(kit, f, [from, one + .15], [from + s * run, one + .15 - h], OUT - .05, .85, 'limeSmoke', detail);
      }
      // the creeper on both flights and up the posts
      for (const s of [-1, 1]) for (const [d, o, r, v0, v1] of [[4.1, 1.25, .7, .2, 2.1], [3.3, 1.4, .68, .9, 2.7], [2.6, 1.6, .6, 1.75, 3.3], [2, 1.8, .55, 2.5, 4], [1.65, 2, .42, 3.5, 4.8], [1.55, 1.95, .36, 4.4, 5.6], [1.9, 1.7, .4, 5.2, 6.1]]) tree(kit, ...(f.point(mid + s * d + (s > 0 ? .12 : 0), o) as P), r, y + v0, y + v1, undefined, 'leaf');
      // a raised frame about the windows of the upper floor
      for (const u of [2.6, 11.3]) { framed(kit, f, u - .5, u + .5, one + 1, one + 2.75, 'white', .16); f.block(u - .8, u + .8, one + 2.95, one + 3.07, 0, .18); }
      // the rooms beside the house, the terrace over them
      prism(kit, on(A999, [[4.6, -.1], [8.7, -.1], [8.7, 12.5], [4.6, 12.5]]), y - 1.4, 121.05, 'limeFaint', 'limeTerra'); const t = on(A999, [[4.7, 0], [8.6, 0], [8.6, 12.4]]);
      garden(kit, t.map(([x, z]) => [x, z, 121.12, 120.85]), .14, 'white');
      kit.material = 'limeSmoke'; bars(kit, f, 13.55, 17.55, 121.2, 122, -.28, .14, detail); curls(kit, f, 13.6, 17.5, 121.3, -.28, 'limeSmoke', .32, .1, detail); curls(kit, f, 13.6, 17.5, 121.88, -.28, 'limeSmoke', .32, .1, detail);
      upright(kit, t[1], t[2], 121.15, 122, 'limeSmoke', detail);
      body(kit, f, 17, 18, 17, 18.5, 125.4, 130, 'white', 'terracottaBrown');
      // the tiles past the walls, over the white cornice
      for (const [k, a, b] of [[0, .55, .55], [1, .55, 0], [2, 0, .55], [3, .55, .55], [4, .55, .55], [5, .55, .55]] as const) { const g = side(k); lip(kit, g, [[0, -.05, 125.72], [g.l, -.05, 125.72], [g.l + b, .6, 125.4], [-a, .6, 125.4]], detail); }
      // the concrete wall on the pavement with scrolls on it, panelled gates between square piers
      front(kit, f, -.5, 14.4, 2.4, y - 1.2, y + 1.6, 'limeGrey', 'stoneOld', { top: y + 2.15, colour: 'graniteDark', step: .55, curl: .5 }, detail);
      for (const u of [14.6, 18.2]) pier(kit, f, u, 2.5, y - 1.2, y + 1.9, 'stoneBuff', .26); kit.material = 'limeSmoke'; f.slab(14.9, 17.9, y - .9, y + 1.5, 2.15, 2.22);
    } }],
  // 806, nº 19. Cream-white, three storeys behind long closed balconies between pierced screens, a front that curves in over round columns, the top storey set back.
  [1785890500, { floors: [2.95, 2.75, 2.75],
    rows: { 0: [[1.6, 3.2].map(u => roll(u, .5, .9, 1.9, .97, WHITE)).concat([roll(5.6, .8, .9, 1.9, .97, WHITE), roll(8.6, .6, .9, 1.9, .97, WHITE)]), ...[0, 1].map(() => [roll(1.7, .8, .9, 2, .97, WHITE), roll(3.2, .38, .9, 2, .97, WHITE), roll(5.4, .8, .05, 2, .97, WHITE), w(7.15, .4, .05, 2, { grid: [1, 1], ...WHITE }), roll(8.8, .8, .9, 2, .97, WHITE), roll(14.2, .7, .9, 2, .97, WHITE)])],
      1: [[w(1.9, 1.3, .35, 2.4, { pane: 'shop', own: true, colour: 'limeAsh' }), w(4.7, 1.1, .35, 2.4, { pane: 'shop', own: true, colour: 'limeAsh' })], ...[0, 1].map(() => [roll(1.8, .9, .05, 2, .97, WHITE), roll(4.6, .8, .05, 2, .6, WHITE)])],
      2: [[w(1.6, 1.1, .35, 2.4, { pane: 'shop', own: true, colour: 'limeAsh' }), d(4.4, .8, 2.35, { glazed: true, colour: 'white' })], ...[0, 1].map(() => [roll(1.8, .9, .05, 2, .6, WHITE), roll(4.5, .8, .05, 2, .97, WHITE)])],
      3: [0, 1, 2].map(i => [2.2, 5, 7.9, 11].map((u, j) => roll(u, .85, i ? .05 : .9, 2, drop(i, j), WHITE))), 4: along([2.4, 6.2], 3, .5), 5: along([3], 3, .5), 6: [[], [], []], 7: along([2.6, 5.4], 3, .5), 8: along([5.2], 3, .6) },
    look: { wall: 'limeFaint', band: 'limeFaint', wide: .08, frame: 'limeOld' },
    draw: ({ kit, side, y, levels, detail }) => {
      const f = side(0), edge = (from: number): (readonly [number, number])[] => from < 5 ? [[-1.3, -.3], [7.9, -.3]] : [[11.5, -.3], [14.6, -.3], [15.9, 2.9], [17.9, 6.2], [20.1, 9.4], [22.6, 12.2], [14.1, 25.2]], inner = (from: number): (readonly [number, number])[] => from < 5 ? [[7.9, 1.25], [-1.3, 1.25]] : [[13.1, 23.75], [20.35, 12.1], [16.85, 6.9], [13.95, 1.25], [11.5, 1.25]];
      const top = y + 8.45;
      for (const from of [0, 11]) { const e = edge(from);
        for (const v of [levels[1], levels[2], top]) { prism(kit, on(A806, [...e, ...inner(from)]), v - .22, v, 'limeOld', 'limeAsh', 'limeFaint'); if (v < top) { garden(kit, on(A806, e).map(([x, z]) => [x, z, v + .98, v + .24]), .06, 'limeFaint'); garden(kit, on(A806, e).map(([x, z]) => [x, z, v + 1.06, v + .98]), .09, 'limeOld'); } } }
      garden(kit, on(A806, [[-1.3, -.2], [7.9, -.2]]).map(([x, z]) => [x, z, top + .85, top - .05]), .07, 'limeOld'); f.slab(9.1, 12.75, top - .1, top + 1, -.12, .04); garden(kit, on(A806, [[11.5, -.2], [14.6, -.2], [15.9, 3], [17.9, 6.3], [20.1, 9.5], [22.5, 12.2], [14.1, 25.1]]).map(([x, z]) => [x, z, top + .85, top - .05]), .07, 'limeOld');
      // screens of pierced blocks close the ends of the long balconies
      for (const u of [-1.3, 7.9]) for (const v of [levels[1], levels[2]]) { const a = A806(u, -.3), b = A806(u, 1.25); garden(kit, [[...a, v + 2.55, v], [...b, v + 2.55, v]], .05, 'limeOld'); if (!detail) for (let k = 0; k < 7; k++) for (let j = 0; j < 9; j++) { const p = A806(u, -.2 + k * .2), q = A806(u, -.08 + k * .2); garden(kit, [[...p, v + .22 + j * .27, v + .08 + j * .27], [...q, v + .22 + j * .27, v + .08 + j * .27]], .055, 'dark'); } }
      // the top storey stands back behind its terrace; a stack at the stairs
      const attic = on(A806, [[-1.2, 3.4], [14.3, 3.4], [16.2, 7.3], [18.3, 11.9], [11.6, 22.7], [5.3, 19.5], [8, 14.7], [6.4, 11.8], [-1.2, 11.8]]);
      prism(kit, attic, top - .1, 126, 'white', 'limeAsh'); prism(kit, on(A806, [[-1.3, 3], [14.5, 3], [16.6, 7.1], [18.8, 11.9], [11.9, 23.2], [5.2, 19.6], [7.9, 14.7], [6.3, 11.9], [-1.3, 11.9]]), 125.95, 126.15, 'white', 'limeAsh', 'limeAsh');
      for (const u of [2, 5.4, 8.8, 14.1]) shown(kit, f, u, .8, top + .2, top + 2.2, -2.08, u < 9); kit.material = 'limeAsh'; f.slab(10.94, 11.1, top - .5, top + 1.9, .04, .2); kit.material = 'graniteDark'; f.slab(10.85, 11.19, top + 1.9, top + 2.1, -.04, .28);
      // round columns under the edge that curves in
      for (const [u, v] of [[14.3, 0], [15.6, 2.9], [17.5, 6.2], [19.7, 9.4], [22, 12.2], [19.4, 16.4], [16.8, 20.6]] as const) { const [x, z] = A806(u, v); kit.material = 'limeFaint'; const n = detail ? 6 : 12, ring = (t: number) => Array.from({ length: n }, (_, i) => new Vector3(x + Math.cos(i / n * Math.PI * 2) * .14, t, z + Math.sin(i / n * Math.PI * 2) * .14)); kit.loft(ring(y - .9), ring(levels[1] - .2)); }
      // the old wall on the pavement, a taller pier every two metres, stepping down the street
      for (let i = 0; i < 10; i++) { const u = -3.5 + i * 2.2, t = y + 1.3 - (i > 3 ? .3 : 0) - (i > 7 ? .35 : 0); kit.material = 'rubbleDark'; f.slab(u, u + 2.2, y - 1.6, t, 5.1, 5.35); pier(kit, f, u, 5.45, y - 1.6, t + .32, 'rubbleGrey', .22); }
      crown(kit, f, 7, 3.4, 1.5, y - .4, y + 2); crown(kit, f, 12.4, 3.2, 1.1, y - .6, y + .8); crown(kit, f, -.4, 3.6, 1.7, y + .8, y + 4.3, y - .6);
    } }],
  // 731, the cream block across the junction: a flat bay at the lower end, long balconies with pinkish copings, the top storey curving back behind its terrace.
  [2054912673, { floors: [2.4, 2.75, 2.85, 2.75],
    rows: { 0: [[], [1.8, 4.6, 7.8, 10.6].map((u, j) => roll(u, .85, .95, 2.1, drop(1, j), WHITE)), ...[2, 3].map(i => [roll(1.8, .45, .05, 2.15, .97, WHITE), roll(4.6, .9, .9, 2.15, .55, WHITE), roll(7.8, .45, .05, 2.15, .97, WHITE), roll(10.6, .95, .9, 2.15, i === 2 ? .8 : .5, WHITE)])], 1: [[], [], [], []],
      2: [[], [roll(2.75, .85, .95, 2.1, .97, WHITE)], [roll(2.75, .85, .95, 2.15, .35, { ...WHITE, pane: 'casement', grid: [3, 1] })], [roll(2.75, .85, .95, 2.15, .45, WHITE)]],
      3: [[], ...[1, 2, 3].map(i => [roll(7.5, .4, 1, 2, drop(i, 1), WHITE)])], 4: along([1.6, 4.4], 4, .5), 5: [[], [], [], []], 6: along([2, 5], 4, .55), 7: along([3.4], 4, .55), 8: [[], [], [], []], 9: along([2.6], 4, .5), 10: along([2.4, 7], 4, .6),
      11: [[], ...[1, 2, 3].map(i => [2, 5, 8, 11].map((u, j) => roll(u, j % 2 ? .45 : .85, i > 1 && j % 2 ? .05 : .9, 2.15, drop(i, j), WHITE)))], 12: [[], ...[1, 2, 3].map(i => [roll(2.6, .85, .9, 2.15, drop(i, 2), WHITE)])] },
    look: { wall: 'limeOld', band: 'limeOld', wide: .07, frame: 'limeTan' },
    draw: ({ kit, side, y, levels, detail }) => {
      const bay = side(2), gable = side(3), front0 = side(0), top = y + 10.75;
      for (let k = 0; k < 13; k++) clad(kit, side(k), 2054912673, k, levels, y - 1, y + 2.3, .03, 'limeRose'); kit.material = 'limeTan'; for (const f of [bay, gable]) { f.block(0, f.l, levels[2] - .14, levels[2], 0, .06); f.block(0, f.l, top - .3, top - .16, 0, .04); }
      const edge: (readonly [number, number])[] = [[12.65, -.9], [-.2, -.9], [-2.6, .3], [-5, 2.6], [-13.1, 13.2]], inner: (readonly [number, number])[] = [[-11.85, 14.45], [-4.15, 4.05], [0, .65], [12.65, .65]];
      for (const v of [levels[2], levels[3], top]) { prism(kit, on(A731, [...edge, ...inner]), v - .2, v, 'limeTan', 'limeAsh', 'limeAsh'); if (v < top) { garden(kit, on(A731, edge).map(([x, z]) => [x, z, v + .52, v]), .06, 'limeRose'); rail(kit, on(A731, edge), v + .55, v + .98, 'iron', detail); } }
      garden(kit, on(A731, [[17.8, 10.9], [17.8, -.4], [12.7, -.4], [12.65, -.85], [-.2, -.85], [-2.6, .35], [-5, 2.65], [-13, 13.2]]).map(([x, z]) => [x, z, top + .8, top - .1]), .07, 'limeRose');
      const attic: (readonly [number, number])[] = [[.4, 2.1], [12.9, 2.1], [12.9, .9], [17.3, .9], [16.7, 10.7], [11, 10.7], [11, 12.4], [4.1, 12], [.5, 17.2], [-1.3, 16], [-4.4, 20.1], [-10.9, 14.4], [-4.4, 5.9], [-2.9, 4], [-1.3, 2.7]];
      prism(kit, on(A731, attic), top - .1, 126, 'white', 'limeAsh'); prism(kit, on(A731, [[.4, 1.7], [12.6, 1.7], [12.6, .3], [17.7, .3], [17.1, 11], [11.2, 11], [11.2, 12.7], [4.2, 12.3], [.6, 17.6], [-1.2, 16.4], [-4.4, 20.6], [-11.4, 14.5], [-4.8, 5.8], [-3.2, 3.7], [-1.5, 2.3]]), 125.95, 126.2, 'limeFaint', 'limeAsh', 'limeAsh');
      for (const u of [2, 5, 8, 11]) shown(kit, front0, u, .8, top + .15, top + 2.3, -1.48, u !== 5);
      for (const [u, v] of [[8, 8], [1, 14]] as const) chimneys(kit, [[...A731(u, v), .35, .5, 127.4]]);
      // the garden wall steps down to the corner under a hedge; a rusty gate, the wall of the lane that climbs beside the house
      for (let i = 0; i < 4; i++) { const u = 1 + i * 2.9, t = y + .25 + i * .22; front(kit, front0, u, u + 2.85, 6.6, y - 2, t, 'limeGrey', 'stoneOld'); green(kit, front0, u + .05, u + 2.8, 5.7, 6.3, y - 1, t + .5); }
      kit.material = 'timberHoney'; if (!detail) for (let u = 12.9; u < 14; u += .12) front0.slab(u, u + .03, y, y + 1.6, 6.45, 6.5); front0.slab(12.8, 14.05, y + 1.55, y + 1.62, 6.44, 6.51);
      garden(kit, [[...A731(19, -5.5), y + 1.3, y - 1], [...A731(18.9, 2), y + 2.1, y - .4], [...A731(18.4, 11), y + 3.4, y + .4]], .1, 'limeAsh'); pier(kit, front0, 16.4, 6.7, y - 1, y + 1.5, 'limeGrey', .45);
      for (const [u, v, t] of [[3.6, 2.9, 3.6], [8.5, 2.7, 3.8], [11.6, 2.2, 3.1]] as const) crown(kit, front0, u, v, .95, y - .3, y + t - .9);
    } }],

  // ---- what stands low behind and between them ----
  // 3601. The long shed: a blank white end to the street, windows along its side.
  [787594085, { floors: [3.45], rows: { 0: [[]], 1: [[3, 8, 13, 18].map(u => w(u, 1, 1.5, 2.3, { grid: [3, 1] }))], 2: [[]], 3: [[]] }, look: { wall: 'white', band: 'white', wide: .05, frame: 'limeAsh' } }],
  [1725958809, { floors: [2.2], rows: { 0: [[]], 1: [[]], 2: [[]], 3: [[]] }, look: { wall: 'limeAsh', band: 'limeAsh', wide: 0 } }],
  [1034445150, { floors: [2.35], rows: { 0: [[]], 1: [[]], 2: [[]], 3: [[]] }, look: { wall: 'limeAsh', band: 'limeAsh', wide: 0 } }],
  // 6906. The workshop beside it: the whole end is a grey door with panes in its upper half, under a corrugated roof.
  [1989759481, { floors: [3.1], rows: { 0: [[gate(1.66, 1.45, 2.6, 'limeSmoke')]], 1: [[]], 2: [[]], 3: [[]] }, look: { wall: 'limeSmoke', band: 'limeSmoke', wide: .04 },
    draw: ({ kit, side, y }) => { const f = side(0); for (let i = 0; i < 8; i++) { kit.material = 'glass'; f.slab(.3 + i * .345, .57 + i * .345, y + 1.25, y + 2.45, -.02, .05); } kit.material = 'limeAsh'; f.slab(.15, f.l - .15, y + 2.55, y + 2.7, 0, .09); f.slab(f.l / 2 - .03, f.l / 2 + .03, y, y + 2.5, 0, .08); kit.material = 'slate'; f.slab(-.1, f.l + .1, 121.25, 121.4, -.1, .45); } }],
  [955477294, { floors: [3.85], rows: { 0: [[gate(2.4, 1.2, 2.3, 'limeSmoke'), gate(5.4, 1.2, 2.3, 'limeSmoke')]], 1: [[]], 2: [[]], 3: [[]] }, look: { wall: 'limeAsh', band: 'limeAsh', wide: .04 } }],
  [1202423486, { floors: [2.25], rows: { 0: [[]], 1: [[]], 2: [[]], 3: [[]] }, look: { wall: 'limeAsh', band: 'limeAsh', wide: 0 } }],
  [42249840, { floors: [3.5], rows: { 0: [[gate(2.2, 1.2, 2.3, 'limeSmoke'), gate(5.1, 1.2, 2.3, 'limeSmoke')]], 1: [[]], 2: [[]], 3: [[]] }, look: { wall: 'limeAsh', band: 'limeAsh', wide: .04 } }],
  [633797619, { floors: [2.3], rows: { 0: [[]], 1: [[]], 2: [[]], 3: [[]] }, look: { wall: 'limeAsh', band: 'limeAsh', wide: 0 } }],
]);

/** The low buildings and the flat ones: what stands on the plot, a roof, a few openings. */
type Roof = { was: number; floors: number; floor?: number; eaves: number; ridge: number; slopes: readonly (readonly [number, number, number])[]; groups: number[][]; finish?: CompoundRoof['finish']; ring?: P[] };
const roofs = new Map<number, Roof>([
  ...[...HIPS].map(([seed, h]): [number, Roof] => { const { u0, u1, v0, v1 } = local(h.ring), s = hipSlopes(h); return [seed, { was: 0, floors: fronts.get(seed)!.floors.length, eaves: h.E, ridge: +Math.min(h.E + h.s[2] * h.s[3] / (h.s[2] + h.s[3]) * (u1 - u0), h.E + h.s[0] * h.s[1] / (h.s[0] + h.s[1]) * (v1 - v0)).toFixed(2), slopes: s, groups: [[0, 1, 2, 3]], ring: h.ring }]; }),
  // (two hips one behind the other, the valley between them comes down to the eaves)
  [166270771, { was: 118.24, floors: 3, eaves: 127.3, ridge: 130.2, slopes: [[0, .5, 127.3], [0, -.55, 136.05], [0, .55, 118.56], [0, -.5, 139.8], [.54, 0, 127.3], [-.54, 0, 133.02]], groups: [[0, 1, 4, 5], [2, 3, 4, 5]], ring: RINGS.get(166270771)! }],
  [2096914299, { was: 118.32, floors: 3, eaves: 127.3, ridge: 127.3, finish: 'gravel', slopes: [[0, 0, 127.3]], groups: [[0]], ring: RINGS.get(2096914299)! }],
  [1994814959, { was: 118.03, floors: 3, eaves: 128.5, ridge: 131.2, slopes: [[0, .475, 128.4], [0, -.248, 132.72], [.388, 0, 129.1], [-.283, 0, 133.14]], groups: [[0, 1, 2, 3]], ring: RINGS.get(1994814959)! }],
  [1931162255, { was: 118.19, floors: 2, eaves: 125.65, ridge: 129.4, slopes: [[0, .6, 125.65], [0, -.6, 137.17], [.56, 0, 125.65], [-.56, 0, 133.21], [0, .55, 118.61], [-.55, 0, 135.66], [0, -.55, 136.21]], groups: [[0, 1, 2, 3], [4, 5, 6]], ring: RINGS.get(1931162255)! }],
  [1785890500, { was: 114.35, floors: 3, eaves: 122.8, ridge: 122.8, finish: 'gravel', slopes: [[0, 0, 122.8]], groups: [[0]], ring: W806 }],
  [2054912673, { was: 112.28, floors: 4, eaves: 123.03, ridge: 123.03, finish: 'gravel', slopes: [[0, 0, 123.03]], groups: [[0]], ring: W731 }],
  [787594085, { was: 118.04, floors: 1, eaves: 121.5, ridge: 121.55, finish: 'slate', slopes: [[.01, 0, 121.45]], groups: [[0]] }],
  [1725958809, { was: 118.1, floors: 1, eaves: 120.3, ridge: 120.3, finish: 'slate', slopes: [[0, 0, 120.3]], groups: [[0]] }],
  [1034445150, { was: 117.92, floors: 1, eaves: 120.3, ridge: 120.3, finish: 'slate', slopes: [[0, 0, 120.3]], groups: [[0]] }],
  [1989759481, { was: 118.07, floors: 1, eaves: 121.2, ridge: 122.7, finish: 'slate', slopes: [[0, .135, 121.2]], groups: [[0]] }],
  [955477294, { was: 115.57, floors: 1, eaves: 119.4, ridge: 119.85, finish: 'slate', slopes: [[0, -.14, 119.85], [0, .14, 118.95]], groups: [[0], [1]] }],
  [1202423486, { was: 113.03, floors: 1, eaves: 115.3, ridge: 115.3, finish: 'slate', slopes: [[0, 0, 115.3]], groups: [[0]] }],
  [42249840, { was: 115.68, floors: 1, eaves: 119.3, ridge: 119.5, finish: 'slate', slopes: [[0, .05, 119.15]], groups: [[0]] }],
  // (the garage is sunk in the yard: the laser has its roof at 116)
  [633797619, { was: 115.61, floor: 113.7, floors: 1, eaves: 116, ridge: 116, finish: 'slate', slopes: [[0, 0, 116]], groups: [[0]] }],
  // 738, the tall block back from the street, seen over the trees alone: seven storeys by its height, the front by the common rule
  [1068557810, { was: 118.09, floors: 7, eaves: 138.1, ridge: 140.5, slopes: [[0, .28, 137.75], [0, -.26, 142.95], [.4, 0, 138.6], [-.4, 0, 147.2]], groups: [[0, 1, 2, 3]] }],
  [1492648807, { was: 117.87, floors: 3, eaves: 128.37, ridge: 130.95, slopes: [[0, .5, 128.35], [0, -.62, 134.2], [.5, 0, 128.3], [.6, 0, 124.76], [-.6, 0, 138.54], [0, -.5, 138.8]], groups: [[0, 1, 2, 4], [0, 3, 4, 5]], ring: RINGS.get(1492648807)! }],
]);
const was: Record<number, number> = { 870257312: 118.16, 166270771: 118.24, 1386792122: 118.3, 1272063883: 118.18, 694365940: 118.54, 309620486: 118.48, 174064903: 117.89, 796967699: 116.31, 512841242: 118.17, 188407939: 117.77 };
for (const [seed, r] of roofs) if (!r.was) r.was = was[seed];

/** The heights of the land beside a house, read off its old walls and laid along the new ones, every three metres or so. */
export const landAlong = (h: House, ring: readonly P[], by: number): House['land'] => {
  const old = h.outline!, all = h.land!.map(v => typeof v === 'number' ? [v] : v), sides = all.map((v, i) => [...v, all[(i + 1) % all.length][0]]);
  const at = (x: number, z: number) => {
    let best = Infinity, over = 0;
    old.forEach((p, i) => { const q = old[(i + 1) % old.length], dx = q[0] - p[0], dz = q[1] - p[1], t = Math.min(1, Math.max(0, ((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz || 1))), away = Math.hypot(x - p[0] - dx * t, z - p[1] - dz * t); if (away < best) { best = away; const s = sides[i], k = Math.min(s.length - 2, Math.floor(t * (s.length - 1))); over = s[k] + (s[k + 1] - s[k]) * (t * (s.length - 1) - k); } });
    return +(over + by).toFixed(1);
  };
  return ring.map((p, i) => { const q = ring[(i + 1) % ring.length], n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 3)), v = Array.from({ length: n }, (_, k) => at(p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n)); return n > 1 ? v : v[0]; });
};

export const machado613Seeds = [...fronts.keys()];
export const machado613House = (h: House): House => {
  const r = roofs.get(h.seed);
  if (!r || !h.outline || h.front || !onFloor(h, r.was)) return h;
  const ring = r.ring ?? [...h.outline], floor = r.floor ?? h.floor, moved = ring.length !== h.outline.length || ring.some((p, i) => p[0] !== h.outline![i][0] || p[1] !== h.outline![i][1]);
  // (2069 and 2321 had their fronts in data/reviewed-facades.json by pattern; the measured ones stand in their place)
  return { ...h, streetWalls: undefined, outline: ring, floors: r.floors, floor, ...(h.land && (moved || floor !== h.floor) && { land: landAlong(h, ring, h.floor - floor) }), lidar: { eaves: r.eaves, ridge: r.ridge, compound: { slopes: planes(ring, r.slopes), groups: r.groups, finish: r.finish } } };
};
export const machado613 = (h: House, look: Look): Look => {
  const f = fronts.get(h.seed), r = roofs.get(h.seed), hipped = HIPS.get(h.seed);
  // The front goes with the walls and the roof: where the floor has left the one written down, all three keep the common rule.
  if (!r || !f || !h.outline || !(onFloor(h, r.was) || r.floor !== undefined && onFloor(h, r.floor))) return look;
  const draw: Front['draw'] = hipped ? x => { f.draw?.(x); skirt(x.kit, x.side, hipped, x.detail); } : f.draw;
  return dress(r.ring ? { ...h, outline: r.ring } : h, look, { ...f, draw, look: { ...f.look, measuredStoreys: true }, follow: true });
};
