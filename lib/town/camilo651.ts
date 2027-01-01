import { Vector3 } from 'three';
import { chimneys } from './camposContente559.ts';
import { dress, type Front } from './castro479.ts';
import type { CompoundRoof, House, P } from './city.ts';
import { d, w } from './flores483.ts';
import type { Hole, Look } from './houses.ts';
import { axes, landAlong, prism, quoins, upright } from './machado613.ts';
import { planes } from './manuel512.ts';
import { garden } from './milagreLane552.ts';
import { onFloor } from './sameFloor.ts';

// Rua Camilo Castelo Branco, 2026 (ticket 651): the south side of the barracks of Santa Ana with its walls and the watch house at the corner, the pink low buildings across the street, the garages and the white house at the top.
// Fronts off the Street View of June and September 2026, scaled by the plots; roofs off the laser of 2024 and the orthophotograph of 2025.
// See dossiers/today/rua-camilo-castelo-branco/651.md. Metres along a wall from its left end, heights over the floor of the storey.
type Arg = Parameters<NonNullable<Front['draw']>>[0];
type Wall = ReturnType<Arg['side']>;
type Kit = Arg['kit'];
type Plane = readonly [number, number, number];
const none: Hole[][] = [[]];
const BROWN: Partial<Hole> = { frame: 'panelBrown', pane: 'casement', grid: [2, 1] };
const GREY: Partial<Hole> = { frame: 'ironWhite', pane: 'casement', grid: [2, 1] };
/** A door of sheet or boards down to the pavement, which climbs along it: no step before it. */
const gate = (u: number, half: number, top: number, colour: string, low = 0): Hole => w(u, half, low, top, { pane: 'shutter', colour, frame: 'limeAsh' });

/** A moulding along a wall: a band under a wider slab. */
export const cornice = (kit: Kit, f: Wall, y: number, out: number, colour: string, a = -out, b = f.l + out) => {
  kit.material = colour; f.slab(a + out * .4, b - out * .4, y - .34, y - .17, -.1, out * .6); f.slab(a, b, y - .17, y, -.1, out);
};
/** The parapet over the cornice of the low pink buildings, a row of tiles along its top. */
const parapet = (kit: Kit, f: Wall, y: number, top: number, colour: string, a = 0, b = f.l) => {
  cornice(kit, f, y, .32, 'stoneOld', a - .32, b + .32); kit.material = colour; f.slab(a, b, y - .02, top, -.28, -.02); kit.material = 'tileOld'; f.slab(a - .05, b + .05, top, top + .07, -.34, .05);
};

// ---- 5025, the watch house on the corner, with the wall of the barracks along both streets ----
const WATCH: P[] = [[527.3, 554.8], [537.4, 551.6], [536.5, 547], [524.1, 548], [525.1, 553], [525.55, 553.95], [526.35, 554.65]];
const WATCH_ROOF: readonly Plane[] = [[0, .45, 97.55], [0, -.36, 99.75], [.5, 0, 97.95]];
/** A white box on brackets with a slit in each side: the sentry stood in it. */
const turret = (kit: Kit, f: Wall, u: number, low: number, top: number) => {
  kit.material = 'limeOld'; f.slab(u - .5, u + .5, low, top, -.1, .8); f.slab(u - .6, u + .6, top, top + .12, -.1, .9); f.slab(u - .56, u + .56, low - .12, low, -.1, .86);
  for (const s of [-.3, .3]) { f.slab(u + s - .09, u + s + .09, low - .34, low - .12, -.1, .6); f.slab(u + s - .09, u + s + .09, low - .55, low - .34, -.1, .3); }
  kit.material = 'slateDark'; f.panel(u - .14, u + .14, top - .62, top - .48, .81);
};
/** The high wall up the street: every bay level along its top, a pier where it steps up. */
const barrackWall = (kit: Kit, detail: number) => {
  const a: P = [537.4, 551.6], b: P = [610.8, 527.4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = 17, at = (s: number, v = 0): P => { const e = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return [a[0] + e[0] * s - e[1] * v, a[1] + e[1] * s + e[0] * v]; };
  const ring = (s0: number, s1: number, v0: number, v1: number) => [at(s0, v0), at(s1, v0), at(s1, v1), at(s0, v1)];
  for (let i = 0; i < n; i++) {
    const s0 = l * i / n, s1 = l * (i + 1) / n, top = 97.3 + 5.7 * i / (n - 1), foot = 90.2 + 7.2 * i / n;
    prism(kit, ring(s0, s1, -.45, 0), foot, top, 'ochre', 'stoneOld');
    prism(kit, ring(s1 - .42, s1, -.5, .12), foot, top + .5, 'ochre', 'stoneOld');
    if (detail < 2) { kit.material = 'iron'; const p = at(s1 - .2, -.25), q = at(s0 + .2, -.25); for (const [x, z] of [p]) kit.beam(new Vector3(x, top, z), new Vector3(x, top + 1.5, z), .05, .05, new Vector3(1, 0, 0)); upright(kit, q, p, top + .5, top + 1.3, 'iron', 1); }
  }
};

// ---- 710, the white house at the top: metres along its south side and inwards from it ----
const S710 = axes([709.8, 542.9], [722.1, 537.9], [712, 520]);
const at710 = (list: readonly (readonly [number, number])[]): P[] => list.map(([u, v]) => S710(u, v));
const ARC: readonly (readonly [number, number])[] = [[9.9, 1.1], [11.4, 1.53], [12.55, 2.56], [13.13, 3.9], [13.2, 5.2], [12.9, 6.6]];
const WHITE: P[] = at710([[13.6, 30.5], [5.91, 30.7], [5.28, 18], [9.2, 17.84], [8.45, 11.24], [-.8, 11.55], [-1.42, 1.55], [0, .35], [3.9, .35], [3.9, -.25], [9.9, -.25], ...ARC, [16.3, 7], [17.2, 24.4], [16.3, 24.5], [16.4, 26.9]]);
/** Planes told in the frame of the south side → the frame of the first wall of the ring. */
const from710 = (list: readonly Plane[]): Plane[] => {
  const o = WHITE[0], l = Math.hypot(WHITE[1][0] - o[0], WHITE[1][1] - o[1]), e = [(WHITE[1][0] - o[0]) / l, (WHITE[1][1] - o[1]) / l]; let n = [e[1], -e[0]]; if ((714 - o[0]) * n[0] + (528 - o[1]) * n[1] < 0) n = [-n[0], -n[1]];
  const z = S710(0, 0), x = S710(1, 0), y = S710(0, 1), U = [x[0] - z[0], x[1] - z[1]], V = [y[0] - z[0], y[1] - z[1]];
  return list.map(([a, b, h]) => { const g = [a * U[0] + b * V[0], a * U[1] + b * V[1]]; return [g[0] * e[0] + g[1] * e[1], g[0] * n[0] + g[1] * n[1], h + g[0] * (o[0] - z[0]) + g[1] * (o[1] - z[1])]; });
};
const LOGGIA: readonly (readonly [number, number])[] = [[9.95, -.2], [13, -.15], [15.1, 1.2], [16.35, 3.2], [16.4, 6.95]];
const PORCH: readonly (readonly [number, number])[] = [[13.7, 31.7], [15.9, 31.4], [17.5, 29.8], [17.8, 27.2], [16.5, 26.8]];
/** Steps down a line on the ground, solid under them, with a wall on the outer side whose top goes down with them. */
export const flight = (kit: Kit, a: P, b: P, half: number, top: number, low: number, foot: number, n: number, outer: 1 | -1, colour: string, detail: number) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], at = (s: number, v: number): P => [a[0] + e[0] * s - e[1] * v, a[1] + e[1] * s + e[0] * v], N = detail ? Math.ceil(n / 2) : n;
  for (let i = 0; i < N; i++) prism(kit, [at(l * i / N, -half), at(l * (i + 1) / N, -half), at(l * (i + 1) / N, half), at(l * i / N, half)], foot, top - (top - low) * (i + 1) / N, colour, 'stone');
  const [p, q] = [at(0, outer * half), at(l, outer * half)]; garden(kit, [[p[0], p[1], top + .85, foot], [q[0], q[1], low + .8, foot]], .1, colour);
};
/** A garden wall along points [x, z, top, foot] with piers and a light iron rail between them. */
const fence = (kit: Kit, line: readonly (readonly [number, number, number, number])[], iron: string, detail: number, step = 3.2) => {
  garden(kit, line, .15, 'limeAsh');
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / step)), at = (t: number): [number, number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    for (let k = i > 1 ? 1 : 0; k <= n; k++) { const [x, z, y] = at(k / n), c = .17; prism(kit, [[x - c, z - c], [x + c, z - c], [x + c, z + c], [x - c, z + c]], y - .05, y + 1.05, 'stoneOld', 'stoneOld'); prism(kit, [[x - c - .07, z - c - .07], [x + c + .07, z - c - .07], [x + c + .07, z + c + .07], [x - c - .07, z + c + .07]], y + 1.05, y + 1.17, 'stoneOld', 'stoneOld', 'stoneOld'); }
    if (detail < 2) for (let k = 0; k < n; k++) { const p = at((k + .2 / l * n) / n), q = at((k + 1 - .2 / l * n) / n); for (const y of [.12, .32, .8]) { kit.material = iron; kit.beam(new Vector3(p[0], p[2] + y, p[1]), new Vector3(q[0], q[2] + y, q[1]), .03, .03, new Vector3(0, 1, 0)); } upright(kit, [p[0], p[1]], [q[0], q[1]], Math.max(p[2], q[2]) + .12, Math.min(p[2], q[2]) + .9, iron, detail); }
  }
};
/** A balcony with a round front and its little roof over the window. */
const roundBalcony = (kit: Kit, f: Wall, u: number, half: number, y: number, head: number, detail: number) => {
  const n = detail ? 4 : 9, ring = (r: number, out: number): P[] => Array.from({ length: n + 1 }, (_, i) => { const t = Math.PI * i / n; return f.point(u - Math.cos(t) * r, Math.sin(t) * out); });
  prism(kit, ring(half, .85), y - .2, y + .62, 'limeIce', 'limeIce', 'limeIce'); prism(kit, ring(half * .7, .55), y - .38, y - .2, 'limeIce', 'limeIce', 'limeIce');
  if (detail < 2) { const r = ring(half - .05, .8); for (let i = 1; i < r.length; i++) upright(kit, r[i - 1], r[i], y + .66, y + .95, 'iron', 1); }
  kit.material = 'limeIce'; f.slab(u - half * .85, u + half * .85, head, head + .14, -.05, .75); f.slab(u - half * .7, u + half * .7, head + .14, head + .34, -.05, .5);
};
/** A column of windows set in one shallow frame, a panel between storey and storey. */
const ribbon = (kit: Kit, f: Wall, u: number, half: number, low: number, high: number, gaps: readonly (readonly [number, number])[]) => {
  kit.material = 'limeFaint'; for (const s of [-1, 1]) f.block(u + s * (half + .07) - .07, u + s * (half + .07) + .07, low, high, 0, .07); kit.material = 'limeBlush'; for (const [a, b] of gaps) f.panel(u - half, u + half, a, b, .03);
};
const AXES710: readonly number[] = [2.4, 6.4, 10.4, 14.4];

const fronts = new Map<number, Front>([
  // 1608 and 282. The stores of the barracks behind a blank white wall, a plain cornice along it; not a window to the street. What their north sides are like is not seen.
  [846457813, { floors: [3.75], rows: { 0: none, 1: none, 2: none, 3: none }, look: { wall: 'limeOld', band: 'limeOld', wide: 0 },
    draw: ({ kit, side }) => { const f = side(0); cornice(kit, f, 109.95, .14, 'limeSmoke', 0, f.l); kit.material = 'limeOld'; f.slab(0, f.l, 109.1, 109.62, -.1, .05); for (const u of [.3, 11.4, 22.5]) flute(kit, f, u, 103.9, 109.1); } }],
  [1411454216, { floors: [7.1], rows: { 0: none, 1: none, 2: none, 3: none }, look: { wall: 'limeOld', band: 'limeOld', wide: 0 },
    draw: ({ kit, side }) => {
      const f = side(0);
      for (const [a, b, y] of [[0, 40.5, 106.6], [40.5, f.l, 107.2]] as const) { cornice(kit, f, y, .14, 'limeSmoke', a, b); kit.material = 'limeOld'; f.slab(a, b, y - .85, y - .33, -.1, .05); for (let u = a + .3; u < b; u += 13.2) flute(kit, f, u, 98.5, y - .85); }
    } }],
  // 6168. The end of the row: a flat grey box behind the wall.
  [27023937, { floors: [6.9], rows: { 0: none, 1: none, 2: none, 3: none }, look: { wall: 'limeAsh', band: 'limeAsh', wide: 0 }, draw: ({ kit, side }) => { kit.material = 'limeSmoke'; for (const k of [0, 3]) side(k).slab(0, side(k).l, 105.85, 106.15, -.2, .06); } }],
  // 5025. The watch house: a round corner, loopholes under the eaves, a white box for the sentry on each street.
  [147014805, { floors: [5.5], rows: Object.fromEntries(WATCH.map((_, k) => [k, none])), look: { wall: 'ochre', band: 'ochre', wide: 0 },
    draw: ({ kit, side, detail }) => {
      const f = side(0), g = side(3);
      turret(kit, f, 1.3, 95.4, 97.15); turret(kit, g, 3.9, 95.4, 97.15); kit.material = 'slateDark'; for (const u of [4.3, 6.6, 8.6]) f.panel(u - .16, u + .16, 96.6, 96.84, .012); side(5).panel(side(5).l / 2 - .16, side(5).l / 2 + .16, 96.6, 96.84, .012); g.panel(1.3, 1.62, 96.6, 96.84, .012);
      const over = planes(WATCH, WATCH_ROOF), roof = ([x, z]: P) => Math.min(...over.map(([a, b, h]) => h + a * (x - WATCH[0][0]) + b * (z - WATCH[0][1])));
      for (const k of [0, 3, 4, 5, 6]) for (const half of [0, 1]) {
        const s = side(k), [u0, u1] = half ? [s.l / 2, s.l + .07] : [-.07, s.l / 2], at = (u: number, v: number, t: number) => { const [x, z] = s.point(u, v); return new Vector3(x, roof(s.point(u, 0)) + t, z); };
        kit.material = 'tile'; kit.quad(at(u0, .22, -.05), at(u1, .22, -.05), at(u1, -.05, .07), at(u0, -.05, .07), new Vector3(0, 1, 0)); kit.quad(at(u0, .22, -.1), at(u1, .22, -.1), at(u1, 0, -.02), at(u0, 0, -.02), new Vector3(0, -1, 0)); kit.quad(at(u0, .22, -.1), at(u1, .22, -.1), at(u1, .22, -.05), at(u0, .22, -.05), new Vector3(s.n[0], 0, s.n[1]));
      }
      barrackWall(kit, detail); garden(kit, [[524.35, 548.1, 96.7, 89], [517.4, 513, 96.6, 89.5], [510.75, 478.9, 96.5, 88.8]], .25, 'ochreOlive');
    } }],
  // 226. The long shed over the wall on the Alameda: a strip of its cream side shows above it.
  [802729206, { floors: [7.9], rows: { 0: none, 1: none, 2: none, 3: none }, look: { wall: 'limeCream', band: 'limeCream', wide: 0 },
    draw: ({ kit, side }) => { const f = side(0); kit.material = 'ochreOlive'; f.slab(0, f.l, 88.2, 96.5, -.05, .35); kit.material = 'stoneOld'; f.slab(0, f.l, 96.5, 96.66, -.05, .42); kit.material = 'tileOld'; f.slab(-.05, f.l + .05, 98.1, 98.2, -.1, .2); } }],
  // 1629 and 3690, 5566. Inside the barracks, seen only from the air: their openings are a guess. 5566 has lost its roof.
  [987459692, { floors: [4.1], rows: { 0: [[w(3, .6, 1.2, 2.5, GREY), w(6.4, .6, 1.2, 2.5, GREY), d(9.6, .6, 2.4, { blind: true, colour: 'timberWorn' }), w(12.8, .6, 1.2, 2.5, GREY)]], 1: [[w(3, .6, 1.2, 2.5, GREY), w(7, .6, 1.2, 2.5, GREY)]], 2: none, 3: none, 4: none, 5: none, 6: none }, look: { wall: 'limeFaint', band: 'limeFaint', wide: 0 } }],
  [406314336, { floors: [3.9, 3.7], rows: { 0: [2.2, 5.8, 9.4, 13].reduce<Hole[][]>((r, u, i) => { r[0].push(i === 1 ? d(u, .6, 2.4, { blind: true, colour: 'timberWorn' }) : w(u, .5, 1, 2.3, GREY)); r[1].push(w(u, .5, 1, 2.3, GREY)); return r; }, [[], []]), 1: [[], []], 2: [[], []], 3: [[], []] }, look: { wall: 'limeFaint', band: 'limeFaint', wide: 0 } }],
  [698659331, { floors: [2.2], rows: { 0: [[d(7, .5, 2, { blind: true, colour: 'timberWorn' })]], 1: none, 2: none, 3: none }, look: { wall: 'limeSmoke', band: 'limeSmoke', wide: 0 } }],
  // 1246. The pink low building at the gate: five small windows up the street, two on the yard, two with white blinds and a round flue on the lane.
  [1168682811, { floors: [3.3], rows: { 0: [[1.3, 3.5, 5.45, 7.6, 10.3].map(u => w(u, .34, 1, 1.8, BROWN))], 1: [[w(1.5, .6, .9, 2.3, { pane: 'shutter', colour: 'white', frame: 'white' }), w(4.7, .6, .9, 2.3, { pane: 'shutter', colour: 'white', frame: 'white' })]], 2: none, 3: none, 4: none, 5: [[3, 7, 11, 15, 18.4, 20.8].map(u => w(u, .5, .9, 2.1, GREY))] }, look: { wall: 'limeSalmon', band: 'limeSalmon', wide: 0 },
    draw: ({ kit, side, detail }) => {
      for (const k of [0, 1, 2, 3, 4, 5]) parapet(kit, side(k), 101.5, 102.05, 'limeSalmon');
      if (!detail) { const [f, g, e] = [side(0), side(1), side(5)]; quoins(kit, f, 'left', 97.6, 100.9, 'limeSalmon'); quoins(kit, f, 'right', 96.4, 100.9, 'limeSalmon'); quoins(kit, g, 'left', 96.4, 100.9, 'limeSalmon'); quoins(kit, e, 'right', 97.6, 100.9, 'limeSalmon'); kit.material = 'limeSalmon'; f.block(0, f.l, 96, 97.9, 0, .03); }
      for (const [r, y0, y1] of [[.26, 99.2, 102.9], [.38, 102.9, 103.35]] as const) { const [x, z] = side(1).point(3.1, .32), n = 10; prism(kit, Array.from({ length: n }, (_, i): P => [x + Math.cos(i / n * 2 * Math.PI) * r, z + Math.sin(i / n * 2 * Math.PI) * r]), y0, y1, 'limeSalmon', 'limeSalmon', 'limeSalmon'); }
    } }],
  // 539. Seven arched windows down the street behind the mesh fence, a small link to the building above; a court within.
  [173007327, { floors: [4.35], rows: { 0: [ARCHES().map(u => w(u, .44, .45, 1.72, GREY))], 1: none, 2: [[w(2.6, .5, .7, 2, GREY)]], 3: [[3, 7, 11].map(u => w(u, .5, .7, 1.9, GREY))], 4: [[2.5, 6, 9.5, 13, 16.5, 20].map(u => w(u, .5, .7, 1.9, GREY))], 5: none, 6: [[w(1.5, .42, 1.15, 2.3, GREY), w(3.6, .42, 1.15, 2.3, GREY)]], 7: none }, look: { wall: 'limeSalmon', band: 'limeSalmon', wide: 0 },
    draw: ({ kit, side, y, detail }) => {
      const f = side(0);
      for (const k of [0, 1, 7]) parapet(kit, side(k), 100.3, 100.95, 'limeSalmon'); kit.material = 'limeSalmon'; f.block(0, f.l, 99.55, 99.66, 0, .04);
      for (const u of ARCHES()) {
        // the head of each opening is walled up: a white half round in a stone hood with a keystone
        const c = y + 1.72, n = detail ? 6 : 12, p = (t: number, r: number, o: number) => { const [x, z] = f.point(u - Math.cos(t) * r, o); return new Vector3(x, c + Math.sin(t) * r, z); }, out = p(0, 1, 1).sub(p(0, 1, 0));
        for (let i = 0; i < n; i++) { const [a, b] = [Math.PI * i / n, Math.PI * (i + 1) / n]; kit.material = 'limeFaint'; kit.tri(p(a, .0001, .03), p(a, .46, .03), p(b, .46, .03), out); kit.material = 'stone'; kit.quad(p(a, .44, .07), p(a, .62, .07), p(b, .62, .07), p(b, .44, .07), out); if (!detail) { const up = p((a + b) / 2, 1, 0).sub(p(0, 0, 0)); kit.quad(p(a, .62, 0), p(b, .62, 0), p(b, .62, .07), p(a, .62, .07), up); kit.quad(p(a, .44, 0), p(b, .44, 0), p(b, .44, .07), p(a, .44, .07), up.clone().negate()); } }
        kit.material = 'stone'; f.block(u - .62, u - .44, y + .45, c, 0, .07); f.block(u + .44, u + .62, y + .45, c, 0, .07); f.block(u - .75, u + .75, y + .22, y + .45, 0, .12); f.block(u - .1, u + .1, c + .42, c + .74, 0, .11);
      }
      if (!detail) for (const at of ['left', 'right'] as const) quoins(kit, f, at, 95, 99.5, 'limeSalmon');
      // the mesh fence on a low wall, a metre and a half before the front
      const base = [[.5, 97.05], [7.5, 96.35], [15, 95.75], [22.3, 95.3]] as const; garden(kit, base.map(([u, t]) => { const [x, z] = f.point(u, 1.6); return [x, z, t, t - .9] as const; }), .1, 'stoneDark');
      if (detail < 2) for (let i = 1; i < base.length; i++) for (let k = 0; k < 3; k++) { const m = (t: number) => base[i - 1].map((v, j) => v + (base[i][j] - v) * t) as [number, number], [a, b] = [m(k / 3), m((k + 1) / 3)], [p, q] = [f.point(a[0], 1.6), f.point(b[0], 1.6)]; kit.material = 'ironGreen'; kit.beam(new Vector3(p[0], a[1], p[1]), new Vector3(p[0], a[1] + 1.75, p[1]), .05, .05, new Vector3(1, 0, 0)); for (const h of [.15, 1.7]) kit.beam(new Vector3(p[0], a[1] + h, p[1]), new Vector3(q[0], b[1] + h, q[1]), .03, .03, new Vector3(0, 1, 0)); }
      // the court: its floor and its four walls
      const F = axes([598.9, 546.1], [577.1, 550.7], [590, 560]), court = [F(4.15, 7.45), F(13.05, 7.45), F(13.05, 10.95), F(4.15, 10.95)], mid = F(8.6, 9.2);
      kit.material = 'concrete'; kit.fan(court.map(([x, z]) => new Vector3(x, 96.02, z)), new Vector3(0, 1, 0));
      kit.material = 'limeSalmon'; court.forEach((p, i) => { const q = court[(i + 1) % 4], top = i ? 98.2 : 100.45, n = new Vector3(mid[0] - (p[0] + q[0]) / 2, 0, mid[1] - (p[1] + q[1]) / 2); kit.quad(new Vector3(p[0], 96, p[1]), new Vector3(q[0], 96, q[1]), new Vector3(q[0], top, q[1]), new Vector3(p[0], top, p[1]), n); });
    } }],
  // 6007. The lowest of the pink row: a blank front.
  [1912069495, { floors: [2.5], rows: { 0: none, 1: none, 2: [[w(3.2, .5, .7, 1.8, GREY)]], 3: none }, look: { wall: 'limeSalmon', band: 'limeSalmon', wide: 0 },
    draw: ({ kit, side, detail }) => { parapet(kit, side(0), 98, 98.55, 'limeSalmon'); parapet(kit, side(1), 98, 98.55, 'limeSalmon'); if (!detail) { const f = side(0); quoins(kit, f, 'left', 95, 97.6, 'limeSalmon'); quoins(kit, f, 'right', 94.8, 97.6, 'limeSalmon'); kit.material = 'limeSalmon'; f.block(0, f.l, 94.2, 95.3, 0, .03); } } }],
  // 5318. The flat shed of the car park; its doors, on the far side, are a guess.
  [1444075850, { floors: [3.65], rows: { 0: none, 1: none, 2: [[gate(3, 1.1, 2.2, 'panelBrown'), gate(7.5, 1.1, 2.2, 'panelBrown')]], 3: none }, look: { wall: 'limeSalmon', band: 'limeSalmon', wide: 0 }, draw: ({ kit, side }) => { kit.material = 'slateDark'; for (const k of [0, 1, 2, 3]) side(k).slab(-.25, side(k).l + .25, 103.05, 103.24, -.1, .25); } }],
  // 2127. Bricks between posts of rough concrete under a grey roof: four pairs of slits, one tall panel with a window, the door of the garage at the upper end.
  [389152183, { floors: [3.9], rows: { 0: [[gate(2.3, 1.4, 2.95, 'limeCream'), w(13.68, .68, 1.45, 2.45, { pane: 'shutter', colour: 'white', frame: 'ironWhite' })]], 1: none, 2: [[3, 7.5, 12, 16.5].map(u => w(u, .8, .9, 2.2, GREY))], 3: none }, look: { wall: 'limeOld', band: 'limeOld', wide: 0 },
    draw: ({ kit, side, y, detail }) => {
      const f = side(0), low = 105.55, high = 108.25;
      kit.material = 'brickOrange'; for (const [a, b] of [[4.5, 12.95], [14.42, 19.9]]) f.block(a, b, low, high, 0, .05);
      kit.material = 'concrete'; f.block(0, f.l, high, 108.95, 0, .14); f.block(0, .9, y - 1, high, 0, .09); f.block(3.7, 4.5, y - 1, high, 0, .09); f.block(19.9, f.l, y - 1.8, high, 0, .09); f.block(.9, 3.7, 107.9, high, 0, .09); kit.material = 'stoneOld'; f.block(4.5, 19.9, y - 1.8, low, 0, .1);
      kit.material = 'stoneOld'; f.block(12.95, 13, low, high, 0, .09); f.block(14.36, 14.42, low, high, 0, .09); f.block(13, 14.36, low, y + 1.4, 0, .04); f.block(13, 14.36, y + 2.5, high, 0, .04);
      for (const u of [5.25, 7, 8.7, 10.4]) { kit.material = 'stoneOld'; f.block(u - .55, u + .55, y + 1.85, y + 1.94, 0, .09); for (const i of [-1.5, -.5, .5, 1.5]) { kit.material = 'slateDark'; f.panel(u + i * .26 - .075, u + i * .26 + .075, y + 1.95, y + 2.75, .062); } }
      // the gutter and its pipes, the roof out over the pavement and over the yard
      for (const k of [0, 2]) { const s = side(k), e = (u: number, v: number, t: number) => { const [x, z] = s.point(u, v); return new Vector3(x, t, z); }; kit.material = 'slate'; kit.quad(e(-.15, 1.15, 108.8), e(s.l + .15, 1.15, 108.8), e(s.l + .15, -.05, 109.15), e(-.15, -.05, 109.15), new Vector3(0, 1, 0)); kit.material = 'limeAsh'; kit.quad(e(-.15, 1.1, 108.7), e(s.l + .15, 1.1, 108.7), e(s.l + .15, 0, 108.95), e(-.15, 0, 108.95), new Vector3(0, -1, 0)); for (const u of [-.15, s.l + .15]) for (const way of [1, -1]) { const q = [s.point(0), s.point(1)], n = new Vector3((q[1][0] - q[0][0]) * way, 0, (q[1][1] - q[0][1]) * way); kit.quad(e(u, 1.12, 108.68), e(u, -.08, 108.9), e(u, -.08, 109.16), e(u, 1.15, 108.82), n); } s.slab(-.15, s.l + .15, 108.62, 108.82, 1.05, 1.2); }
      kit.material = 'limeAsh'; for (const [u, b] of [[.35, 105], [12.2, 104], [20.6, 103]]) { f.slab(u - .05, u + .05, b, 108.2, .1, .2); f.slab(u - .05, u + .05, 108.2, 108.66, .1, 1.1); }
      if (!detail) { kit.material = 'limeAsh'; for (const t of [.55, 1.1, 1.65, 2.2]) f.panel(.95, 3.65, y + t + .5, y + t + .515, .012); }
      const [x, z] = side(0).point(19.6, -4.1); chimneys(kit, [[x, z, .45, .3, 111.25]]); kit.material = 'brickOrange'; prism(kit, [[x - .48, z - .33], [x + .48, z - .33], [x + .48, z + .33], [x - .48, z + .33]], 109.5, 110.95, 'brickOrange', 'brickOrange');
      // the long white garden wall down the street, blocks of stone at its foot
      const p = side(0).point(f.l, -.1); garden(kit, [[p[0], p[1], 106.55, 102.5], [655, 524.6, 105.6, 101.3], [633.5, 531.6, 104.3, 99.2]], .14, 'white'); garden(kit, [[p[0], p[1], 104.75, 102.4], [655, 524.6, 103.15, 101.2], [633.5, 531.6, 101.1, 99.1]], .18, 'stone');
    } }],
  // 6530. Two garages in grey render, piers up through the parapet.
  [270701018, { floors: [2.9], rows: { 0: [[gate(1.75, 1.22, 2.4, 'white', .55), gate(5.55, 1.28, 2.4, 'ironWhite')]], 1: none, 2: none, 3: none }, look: { wall: 'concrete', band: 'concrete', wide: 0 },
    draw: ({ kit, side, y, detail }) => {
      const f = side(0); kit.material = 'concrete'; for (const [a, b] of [[0, .5], [3, 4.25], [6.88, f.l]]) f.slab(a, b, y - 1, 109, -.25, .12); kit.material = 'stoneDark'; for (const [a, b] of [[0, .5], [3, 4.25], [6.88, f.l]]) f.slab(a - .05, b + .05, 109, 109.08, -.3, .17); f.slab(0, f.l, 108.66, 108.76, -.3, .08); kit.material = 'concrete'; f.block(.5, 3, y + 2.42, y + 2.55, 0, .07); f.block(4.25, 6.88, y + 2.42, y + 2.55, 0, .07);
      if (!detail) { kit.material = 'limeAsh'; f.slab(.3, .4, y - .3, 108.3, .12, .2); f.slab(7.1, 7.2, y - .5, 108.3, .12, .2); }
    } }],
  // 710. The white house of three storeys: a round corner over a loggia, balconies with round fronts, a stair up each end, two slits of glass and iron on the street.
  [2029943855, { floors: [3.95, 3.6, 5.05], rows: {
      0: [[], [w(3.58, .4, .1, 2.05, { pane: 'plain', grille: 'grid', frame: 'ironWhite' }), w(6.45, .4, 1.5, 2.95, BROWN)], [w(3.58, .4, .1, 1.95, { pane: 'plain', grille: 'grid', frame: 'ironWhite' }), w(6.45, .4, 1.55, 3.05, BROWN)]],
      1: [[w(4.4, .45, 1, 2.1, BROWN)], [w(1.35, .42, 1.5, 2.95, BROWN), w(4.5, .42, 1.2, 2.7, BROWN), w(9.6, .45, .9, 2.5, BROWN)], [w(1.35, .42, 1.55, 3.05, BROWN), w(4.5, .42, 1.3, 2.9, BROWN), w(9.6, .45, 1, 2.7, BROWN)]],
      2: [[], [], []], 3: [[], [d(3.3, .6, 2.3, { glazed: true, colour: 'panelBrown' })], [w(3.3, .5, .9, 2.6, BROWN)]], 4: [[], [w(4.6, .5, .9, 2.5, BROWN)], [w(4.6, .5, .9, 2.6, BROWN)]],
      5: [[w(4.5, .45, 1, 2.1, BROWN)], [w(3, .45, .9, 2.5, BROWN), w(7.4, .45, .9, 2.5, BROWN)], [w(3, .45, .9, 2.6, BROWN), w(7.4, .45, .9, 2.6, BROWN)]],
      6: [[w(.93, .42, 1, 2.2, BROWN)], [w(.93, .42, .9, 2.75, BROWN)], [d(.93, .42, 2.45, { glazed: true, colour: 'panelBrown' })]],
      7: [[w(2, .48, 1, 2.2, BROWN)], [w(2, .48, .9, 2.75, BROWN)], [w(2, .48, .9, 2.75, BROWN)]], 8: [[], [], []],
      9: [[w(3, .5, 1, 2.35, BROWN)], [w(3, .52, .8, 2.85, BROWN)], [d(3, .5, 2.45, { glazed: true, colour: 'panelBrown' })]],
      10: [[], [w(.72, .2, .5, 2.5, BROWN)], [w(.72, .2, .5, 2.5, BROWN)]], 11: [[], [], []], 12: [[], [d(.77, .45, 2.25, { glazed: true, colour: 'panelBrown' })], [d(.77, .45, 2.25, { glazed: true, colour: 'panelBrown' })]], 13: [[], [], []], 14: [[], [], []], 15: [[], [], []],
      16: [[], [w(1.9, .5, .8, 2, BROWN)], [d(1.9, .5, 2.25, { glazed: true, colour: 'panelBrown' })]],
      17: [AXES710.map(u => w(u, .45, 1, 2.1, BROWN)), AXES710.map(u => w(u, .5, .9, 2.6, BROWN)), AXES710.map(u => w(u, .5, .9, 2.6, BROWN))], 18: [[], [], []], 19: [[], [], []],
      20: [[], [d(2.2, .5, 2.25, { glazed: true, colour: 'panelBrown' })], [d(2.2, .5, 2.25, { glazed: true, colour: 'panelBrown' })]] },
    look: { wall: 'limeIce', band: 'limeFaint', wide: 0, frame: 'panelBrown' },
    draw: ({ kit, side, levels, detail }) => {
      const [g, one, two] = levels, eaves = 119.9, n = WHITE.length, white = 'limeIce';
      for (let k = 0; k < n; k++) { const f = side(k), high = k >= 8 && k <= 15 ? 121.85 : eaves, inner = k === 2 || k === 3 || k === 4; if (k === 18) continue; cornice(kit, f, high, inner ? .25 : .55, 'limeOld', k === 8 ? 0 : -.2, f.l + .2); }
      // the head of the south front and of the round corner stands over the eaves
      const head = at710([[3.8, -.37], [10.02, -.37], [10.02, 1], [11.46, 1.42], [12.65, 2.49], [13.25, 3.87], [13.33, 5.22], [13, 6.4], [11.3, 5.6], [3.8, 3.6]]); prism(kit, head, eaves - .5, 121.55, white, 'limeSmoke');
      // the sills and the little roofs that go round the corner by the garages
      const s0 = side(0), s1 = side(1); kit.material = 'limeOld'; for (const y of [one + 1.38, two + 1.42]) { s0.slab(5.75, s0.l + .22, y - .13, y, -.05, .22); s1.slab(-.22, 2.1, y - .13, y, -.05, .22); } s0.slab(5.55, s0.l + .6, one + 3.05, one + 3.22, -.05, .6); s1.slab(-.6, 2.3, one + 3.05, one + 3.22, -.05, .6);
      // the strip with the slits of the stair
      kit.material = 'limeOld'; s0.block(3.14, 3.18, one, 118.3, 0, .03); s0.block(3.98, 4.02, one, 118.3, 0, .03); for (const [a, b] of [[one + 2.1, two + .06], [two + 2, 118.3]]) s0.panel(3.18, 3.98, a, b, .015);
      for (const [k, u, half] of [[6, .93, .42], [7, 2, .48], [9, 3, .52]] as const) ribbon(kit, side(k), u, half, g + .9, two + 2.7, [[g + 2.45, one + .7], [one + 2.95, two - .25]]);
      roundBalcony(kit, side(9), 3, 1, two, two + 2.75, detail); roundBalcony(kit, side(6), .93, .85, two, two + 2.75, detail);
      kit.material = 'limeBlush'; for (const k of [5, 6, 7, 9, 17]) side(k).block(0, side(k).l, 106.4, g + .75, 0, .05);
      // the corner to the avenue: a solid landing, two columns, the slab of the terrace over them
      const back: [number, number][] = [[12.9, 6.55], [13.2, 5.2], [13.13, 3.9], [12.55, 2.56], [11.4, 1.53], [9.92, 1.08]], loggia = at710([...LOGGIA, ...back]);
      prism(kit, loggia, 105.9, one, white, 'stone'); prism(kit, at710([[9.92, -.35], [13.1, -.4], [15.35, 1], [16.65, 3.1], [16.7, 7], ...back]), two - .28, two - .02, 'limeOld', 'limeSmoke', 'limeOld');
      const column = (p: P, y0: number, y1: number) => { const r = .17, m = detail ? 6 : 10; prism(kit, Array.from({ length: m }, (_, i): P => [p[0] + Math.cos(i / m * 2 * Math.PI) * r, p[1] + Math.sin(i / m * 2 * Math.PI) * r]), y0, y1, 'stone', 'stone'); };
      column(S710(12.2, .05), one, two - .28); column(S710(15.1, 1.5), one, two - .28); column(S710(16.2, 4.2), one, two - .28);
      const low = at710([[13, 0], [15, 1.3], [16.25, 3.25], [16.3, 6.9]]); garden(kit, low.map(([x, z]) => [x, z, one + .9, one - .1] as const), .1, white);
      if (detail < 2) { for (const list of [at710([[9.95, -.25], [13.05, -.3], [15.25, 1.05], [16.55, 3.1], [16.6, 6.95]]), at710([[13.65, 31.75], [15.95, 31.5], [17.6, 29.85], [17.9, 27.15]])]) for (let i = 1; i < list.length; i++) upright(kit, list[i - 1], list[i], two + .1, two + .95, 'iron', detail); }
      flight(kit, S710(11, -.85), S710(17.7, 1.1), .55, one, 108.35, 106, 17, 1, white, detail); prism(kit, at710([[9.95, -1.4], [11.15, -1.3], [11, -.2], [9.95, -.2]]), 106, one, white, 'stone'); garden(kit, [...at710([[9.9, -.2], [9.9, -1.42], [11.1, -1.38]])].map(([x, z]) => [x, z, one + .88, 106] as const), .1, white);
      // the porch at the other end and its stair down along the street front
      const inner: [number, number][] = [[16.35, 26.95], [13.65, 30.45]], porch = at710([...PORCH, ...inner]); prism(kit, porch, 106, one, white, 'stone'); prism(kit, at710([[13.65, 31.9], [16, 31.6], [17.75, 29.9], [18.05, 27.1], [16.5, 26.7], ...inner]), two - .28, two - .02, 'limeOld', 'limeSmoke', 'limeOld');
      column(S710(15.9, 31.05), one, two - .28); column(S710(17.3, 29.6), one, two - .28);
      const edge = at710([[13.7, 31.65], [15.85, 31.35], [17.42, 29.75], [17.7, 27.2]]); garden(kit, edge.map(([x, z]) => [x, z, one + .9, one - .1] as const), .1, white);
      flight(kit, S710(13.7, 31.2), S710(8.5, 31.34), .55, one, 107.25, 105.9, 20, 1, white, detail);
      { const p = S710(12.9, 31.84), q = S710(12, 31.86), o = S710(12.45, 33), c = new Vector3(o[0] - p[0], 0, o[1] - p[1]); kit.material = 'panelBrown'; kit.quad(new Vector3(p[0], 107.1, p[1]), new Vector3(q[0], 107.1, q[1]), new Vector3(q[0], 109.1, q[1]), new Vector3(p[0], 109.1, p[1]), c); }
      // the walls of the garden, piers and a light rail on them
      fence(kit, [[704.6, 509.2, 108.25, 105.8], [709.6, 507.6, 108.25, 106.2]], 'ironWhite', detail); fence(kit, [[709.6, 507.6, 108.9, 106.2], [716.5, 505.4, 109.1, 106.6], [722.3, 506.4, 109.2, 107], [728, 513.2, 109.3, 107.2], [733.6, 532.5, 109.4, 107.2], [728, 538.3, 109.45, 106.6], [720, 545.4, 109.4, 105.9]], 'iron', detail); fence(kit, [[720, 545.4, 108.8, 105.9], [713.4, 548.7, 108.75, 105.2]], 'iron', detail);
    } }],
]);
function ARCHES(): readonly number[] { return [2.9, 6.1, 9.4, 12.9, 15.6, 18, 20.5]; }
/** A flat pilaster with three grooves. */
function flute(kit: Kit, f: Wall, u: number, low: number, top: number) { kit.material = 'limeOld'; for (const t of [-.24, -.08, .08, .24]) f.block(Math.max(0, u + t - .055), Math.min(f.l, u + t + .055), low, top, 0, .06); }

type Roof = { was: number; floor?: number; floors?: number; eaves: number; ridge: number; slopes: readonly Plane[]; groups: number[][]; finish?: CompoundRoof['finish']; ring?: P[] };
/** A plane that drops away past a line: it ends a roof at a wall inside the house. */
const CUT = 60;
const roofs = new Map<number, Roof>([
  [846457813, { was: 106.07, eaves: 109.85, ridge: 112.35, slopes: [[0, .53, 109.75], [0, -.53, 115.2], [-CUT, 0, 110 + CUT * 20.6], [0, 0, 111.05], [CUT, 0, 110 - CUT * 20.5]], groups: [[0, 1, 2], [3, 4]] }],
  [1411454216, { was: 102.56, floor: 99.35, eaves: 106.4, ridge: 109.6, slopes: [[0, .55, 106.45], [0, -.52, 111.45], [0, .55, 107.15], [0, -.53, 112.3], [CUT, 0, 106.5 - CUT * 40.4]], groups: [[0, 1], [2, 3, 4]] }],
  [27023937, { was: 99.14, eaves: 106.05, ridge: 106.05, finish: 'gravel', slopes: [[0, 0, 106.05]], groups: [[0]] }],
  [147014805, { was: 92.07, eaves: 97.5, ridge: 98.8, slopes: WATCH_ROOF, groups: [[0, 1, 2]], ring: WATCH }],
  [802729206, { was: 90.22, eaves: 98.1, ridge: 100.5, finish: 'limeSmoke', slopes: [[0, .3, 98.15], [0, -.265, 102.5]], groups: [[0, 1]] }],
  [987459692, { was: 97.93, eaves: 102.1, ridge: 104.05, slopes: [[0, .44, 102.2], [0, -.43, 105.85], [0, -CUT, 102 + CUT * 9.4], [.25, 0, 97.8]], groups: [[0, 1, 2], [3]] }],
  [406314336, { was: 98.5, floors: 2, eaves: 106.3, ridge: 107.5, slopes: [[0, .16, 106.35]], groups: [[0]] }],
  [698659331, { was: 98.57, floor: 96.75, eaves: 98.95, ridge: 98.95, finish: 'gravel', slopes: [[0, 0, 98.95]], groups: [[0]] }],
  [1168682811, { was: 98.29, eaves: 101.5, ridge: 103.4, slopes: [[.375, 0, 101.15], [-.36, 0, 105.2], [0, .375, 101.45], [0, -.375, 110.45], [0, .42, 101.35], [0, -.42, 105.6], [-.5, 0, 108.3], [0, .33, 96.75], [-.45, 0, 108.3], [0, 0, 101.2]], groups: [[0, 1, 2, 3], [4, 5, 6, 0], [7, 3, 8, 0], [9]] }],
  [173007327, { was: 95.87, eaves: 100.3, ridge: 102, slopes: [[0, .42, 100.55], [0, -.33, 103.15], [CUT, 0, 100.5], [-.35, 0, 108.5], [0, -CUT, 100.7 + CUT * 7.4], [.45, 0, 100.55], /* the link */ [0, .05, 98.5], /* the back: south range, the two wings */ [0, .45, 93.41], [0, -.5, 108.8], [.33, 0, 100.3], [-.5, 0, 107.05], [0, CUT, 98.1 - CUT * 10.4], [-.4, 0, 100.94], [0, .6, 94.3], [-CUT, 0, 98.8 + CUT * 5.3], [.45, 0, 93], [CUT, 0, 98.5 - CUT * 12.3], /* the court */ [0, 0, 95.95], [-CUT, 0, 98.7]], groups: [[0, 1, 2, 3, 4, 5], [6, 4, 18], [7, 8, 9, 10, 11], [9, 12, 13, 8, 14], [15, 10, 13, 8, 16], [17]] }],
  [1912069495, { was: 95.49, eaves: 97.95, ridge: 99.3, slopes: [[0, .29, 97.95], [0, -.3, 100.2], [-.24, 0, 99.85]], groups: [[0, 1, 2]] }],
  [1444075850, { was: 100.85, floor: 99.55, eaves: 103.2, ridge: 103.2, finish: 'gravel', slopes: [[0, 0, 103.2]], groups: [[0]] }],
  [389152183, { was: 104.94, eaves: 109.1, ridge: 110.3, finish: 'slate', slopes: [[0, .28, 109.1], [0, -.28, 111.5]], groups: [[0, 1]] }],
  [270701018, { was: 106.1, floor: 105.8, eaves: 108.68, ridge: 108.68, finish: 'gravel', slopes: [[0, 0, 108.68]], groups: [[0]] }],
  [2029943855, { was: 107.24, floors: 3, eaves: 119.8, ridge: 122.4, ring: WHITE, slopes: from710([[0, .55, 119.5], [0, -.55, 125.2], [.55, 0, 120.6], [-.5, 0, 127.9], [.55, 0, 114.75], [-.55, 0, 127.65], [.55, 0, 116], [0, -.55, 135.75], [0, .55, 110], [0, 0, 119.8]]), groups: [[0, 1, 2, 3], [4, 5, 7], [6, 5, 7, 8], [9]] }],
]);

export const camilo651Seeds = [...fronts.keys()];
export const camilo651House = (h: House): House => {
  const r = roofs.get(h.seed);
  if (!r || !h.outline || h.front || !onFloor(h, r.was)) return h;
  const ring = r.ring ?? [...h.outline], floor = r.floor ?? h.floor, moved = ring.length !== h.outline.length || ring.some((p, i) => p[0] !== h.outline![i][0] || p[1] !== h.outline![i][1]);
  return { ...h, streetWalls: undefined, courts: undefined, outline: ring, floors: r.floors ?? 1, floor, ...(moved && { open: undefined }), ...(h.seed === 1168682811 && { joined: [false, false] as [boolean, boolean] }), ...(h.land && (moved || floor !== h.floor) && { land: landAlong(h, ring, h.floor - floor) }), lidar: { eaves: r.eaves, ridge: r.ridge, compound: { slopes: planes(ring, r.slopes), groups: r.groups, finish: r.finish } } };
};
export const camilo651 = (h: House, look: Look): Look => {
  const f = fronts.get(h.seed), r = roofs.get(h.seed);
  if (!r || !f || !h.outline || !(onFloor(h, r.was) || r.floor !== undefined && onFloor(h, r.floor))) return look;
  return dress(r.ring ? { ...h, outline: r.ring } : h, look, { ...f, look: { ...f.look, measuredStoreys: true }, follow: true });
};
