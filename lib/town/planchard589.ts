import type { CompoundRoof, House, P, RoofPanel, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import { turned as spun } from '../../src/world3d/landmarks/parts.ts';
import { dress, wallOf, type Front } from './castro479.ts';
import { w } from './flores483.ts';
import { door, long, made } from './melo616.ts';
import { bush } from './guarda571.ts';
import { rise, turned } from './surveyKit.ts';
import { BATHS, COURT, GARDEN, SLOPE, WING } from './planchardYard.ts';

// Rua Émile Planchard, 2026 (ticket 589): the buildings round the hotel in the Quinta das Lágrimas; its palace is a monument of its own.
// Laser of 2024 (DGT), orthophoto of 2025; photographs of the pool, of both courts and from the air, 2013 to about 2024. No street view reaches them. What was seen from where: sites/coimbra-timeline/dossiers/today/rua-emile-planchard/README.md
// Heights are over the sea.

const BATH = 228877289, ROOMS = 1364397668, BARN = 252228893, EAST = 1493267714, ELBOW = 220043677, LINK = 1711996853, HALL = 1809683122, BAR = 349220086;
/** First corner and number of corners: the plots these notes were taken on. */
const PLOTS: Record<number, readonly [number, number, number]> = { [BATH]: [-642.4, 1319.1, 12], [ROOMS]: [-716.8, 1234.8, 10], [BARN]: [-641.5, 1242.1, 4], [EAST]: [-674.4, 1271.3, 6], [ELBOW]: [-670.7, 1281.3, 6], [LINK]: [-683.5, 1274.9, 4], [HALL]: [-682.6, 1288.6, 4], [BAR]: [-708.1, 1274.4, 4] };
export const planchard589Seeds = Object.keys(PLOTS).map(Number);

/** Open balconies lie before the walls: the plan of the wing ends behind them. */
const DEEP = 1.5, WEST = 28, SOUTH = -8.3, NORTH = 34.8;
const WALLS: P[] = ([[0, DEEP], [30.7, DEEP], [30.7, 11.5], [37.3, 11.5], [37.3, 16.6], [NORTH, 16.6], [NORTH, WEST], [SOUTH, WEST], [SOUTH, 17], [7.3, 17], [7.3, 12.2], [0, 12.2]] as const).map(([u, v]) => { const [x, z] = WING(u, v); return [Math.round(x * 100) / 100, Math.round(z * 100) / 100]; });
const near = (r: P[] | undefined, x: number, z: number, n: number) => r?.length === n && Math.hypot(r[0][0] - x, r[0][1] - z) < 1;
const known = (h: House) => { const p = PLOTS[h.seed]; return !!p && near(h.outline, ...p); };
const done = (h: House) => h.seed === BATH ? h.outline?.length === 12 && Math.hypot(h.outline[0][0] - WALLS[0][0], h.outline[0][1] - WALLS[0][1]) < .01 : known(h);

/** Roofs of the wing and the dark box between its two halves. */
const DECK = 31.15, BOX = 33.75, LOW = 27.7, FLOOR = 23.6, UP = v3(0, 1, 0);
/** Courts of the garden wing, in its own measure: glass line of the long one, walls of the short one. */
const LONG = { u0: 2.2, u1: 27, v0: 7.1, v1: 13.8 }, RED = { u0: 34, u1: 47.3, v0: 7.7, v1: 13.6 };
type Rect = { u0: number; u1: number; v0: number; v1: number };
type Frame = (u: number, v: number) => P;
const corners = (at: Frame, { u0, u1, v0, v1 }: Rect): P[] => turned([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]);

export function planchardPlot(h: House): House {
  if (!known(h) || h.front || done(h) && h.seed === BATH) return h;
  const r = h.seed === BATH ? WALLS : h.outline!, o = r[0], flat = (y: number): RoofPlane => [0, 0, y], from = (a: P, b: P, inside: P, y: number, by: number) => rise(o, [a, b], inside, y, by);
  const roof = (eaves: number, ridge: number, sets: RoofPlane[][], more: Partial<CompoundRoof> = {}): House['lidar'] => { let n = 0; return { eaves, ridge, compound: { slopes: sets.flat(), groups: sets.map(s => s.map(() => n++)), ...more } }; };
  const own: House = { ...h, outline: r, eaves: undefined, beside: undefined };
  if (h.seed === BATH) {
    const cells = (u0: number, u1: number, list: readonly number[]): RoofPanel[] => list.flatMap(v => { const a = WING(u0, v), b = WING(u1, v), c = WING(u0, v + 1.05); return [{ kind: 'solar' as const, corner: a, across: [b[0] - a[0], b[1] - a[1]] as P, up: [c[0] - a[0], c[1] - a[1]] as P, count: Math.round(u1 - u0) }]; });
    const cap = (u0: number, u1: number, v0: number, v1: number, panels?: RoofPanel[]) => ({ ring: corners(WING, { u0, u1, v0, v1 }), plane: flat(BOX), finish: 'gravel' as const, ...(panels && { panels }) });
    const five = [1.9, 3.2, 4.5, 5.8], eight = [19.1, 20.35, 21.6, 22.85, 24.1, 25.35, 26.6];
    return { ...own, land: undefined, joined: undefined, open: undefined, lidar: roof(DECK, BOX, [[flat(DECK)]], { finish: 'limeSmoke', panels: [...cells(1, 14.6, five), ...cells(15.4, 29.5, five), ...cells(-7, 12.4, eight), ...cells(13.2, 33.5, eight)],
      // The southern third of the box is a yard for machines behind the same walls
      caps: [cap(16.5, NORTH, 11.6, 18.4, cells(18, 34, [12.5, 13.8, 15.1, 16.4])), cap(NORTH, 37.2, 11.6, 16.5), cap(7.3, 16.5, 11.6, 12.4), cap(7.3, 16.5, 17.3, 18.4), cap(7.3, 8.2, 12.4, 17.3)] }) };
  }
  if (h.seed === ROOMS) {
    const g = GARDEN, along = (v: number): [P, P] => [g(0, v), g(50, v)], over = (u: number): [P, P] => [g(u, 0), g(u, 20)], mid = g(30, 10.5), far = (u: number, v: number) => g(u, v);
    const wall = (v: number, y: number, by: number, to: number) => from(...along(v), far(30, to), y, by), end = (u: number, y: number, by: number, to: number) => from(...over(u), far(to, 10), y, by);
    const north = wall(0, 27.15, .36, 10), south = wall(20.35, 27, .38, 10), toNorth = wall(7.9, 26.5, .25, 0), toSouth = wall(13, 26.5, .29, 20);
    const n2 = wall(0, 27.45, .36, 10), s2 = wall(21.3, 27.5, .3, 10), w2 = end(55.4, 27.6, .28, 30), step = end(27.6, 26, 40, 50);
    const i2 = wall(RED.v0, 26.95, .22, 0), j2 = wall(RED.v1, 27, .29, 20), k2 = end(RED.u1, 27.05, .25, 55), e1 = end(27, 26.55, .42, 50), e2 = end(RED.u0, 26.9, .25, 20);
    void mid;
    return { ...own, courts: undefined, lidar: roof(27.1, 28.4, [[north, toNorth], [south, toSouth], [end(LONG.u0, 25.75, .22, -10)], [n2, i2, w2, step], [s2, j2, w2, step], [k2, w2, n2, s2], [e1, e2, n2, s2]],
      { caps: [LONG, RED].map(c => ({ ring: corners(g, c), plane: flat(22.4), sunken: true })) }) };
  }
  const centre = (...p: P[]): P => [p.reduce((s, a) => s + a[0], 0) / p.length, p.reduce((s, a) => s + a[1], 0) / p.length];
  if (h.seed === ELBOW) { const a = centre(r[0], r[1], r[2], r[3]), b = centre(r[2], r[3], r[4], r[5]), k = .32; return { ...own, lidar: roof(25.45, 26.35, [[from(r[0], r[1], a, 25.45, k), from(r[2], r[3], a, 25.45, k)], [from(r[3], r[4], b, 25.45, k), from(r[5], r[0], b, 25.45, k)]]) }; }
  if (h.seed === EAST) { const a = centre(...r); return { ...own, lidar: roof(25.35, 26.3, [[from(r[0], r[1], a, 25.35, .36), from(r[4], r[5], a, 25.4, .33)]]) }; }
  if (h.seed === LINK) { const a = centre(...r); return { ...own, lidar: roof(25.45, 26.4, [[from(r[0], r[1], a, 25.45, .44), from(r[2], r[3], a, 25.45, .44)]]) }; }
  if (h.seed === BAR) { const p = centre(r[0], r[3], r[0], r[3], r[1]); return { ...own, lidar: roof(26.2, 26.2, [[flat(26.2)]], { finish: 'gravel', caps: [{ ring: turned([[p[0] - .7, p[1] - .35], [p[0] + .7, p[1] - .35], [p[0] + .7, p[1] + .35], [p[0] - .7, p[1] + .35]]), plane: flat(27.3), chimney: true }] }) }; }
  if (h.seed === HALL) return { ...own, lidar: roof(26.5, 26.5, [[flat(26.5)]], { finish: 'limeSmoke' }) };
  return own;
}

/** A solid of four upright sides in the measure of a building. */
const solid = (kit: MeshKit, at: Frame) => (u0: number, u1: number, v0: number, v1: number, y0: number, y1: number) => { const q = wallOf(kit, [at(u0, v1), at(u1, v1), at((u0 + u1) / 2, v0 - 1)], 0); q.slab(0, q.l, y0, y1, v0 - v1, 0); };
const sheet = (kit: MeshKit, at: Frame, p: readonly (readonly [number, number, number])[]) => kit.fan(p.map(([u, v, y]) => { const [x, z] = at(u, v); return v3(x, y, z); }), UP);
const bare = (r: readonly P[]) => Object.fromEntries(r.map((_, i) => [i, [] as Hole[]]).slice(1));

/** Half-round steps at the northern end of the big pool, 2 m out from its edge: orthophoto of 2025, photograph of the pool with its handrails. */
const STEPS = { u: 55.5, v: 42.7, half: 3.1, deep: 2 };
function poolSteps(kit: MeshKit, T: number, detail: number) {
  const { u, v, half, deep } = STEPS, N = detail === 2 ? 8 : 18, arc = (k: number) => Array.from({ length: N + 1 }, (_, i) => { const a = Math.PI * i / N; return [u + deep * k * Math.sin(a), v - half * k * Math.cos(a)] as const; }), rim = arc(1), at = (p: readonly [number, number], y: number) => { const [x, z] = WING(...p); return v3(x, y, z); };
  // The terrace comes up to the curve, a pale kerb runs along it
  const out = (i: number) => [u + deep, rim[i][1]] as const, kerb = arc(.94), flat = (m: string, a: readonly (readonly [number, number])[], y: number) => { kit.material = m; kit.fan(a.map(p => at(p, y)), UP); };
  for (let i = 0; i < N; i++) { if (out(i)[0] - rim[i][0] + out(i + 1)[0] - rim[i + 1][0] > .01) flat('slabPale', [rim[i], rim[i + 1], out(i + 1), out(i)], T); flat('limeCream', [rim[i], rim[i + 1], kerb[i + 1], kerb[i]], T + .02); }
  // Three steps seen through the water, the lowest one darkest
  for (const [k, m, y] of [[.95, 'limeIce', -.055], [.68, 'azulejoSky', -.05], [.4, 'limeLagoon', -.045]] as const) flat(m, arc(k), T + y);
  if (detail < 2) { kit.material = 'ironWhite'; for (const s of [-.45, .45]) { const q = wallOf(kit, [WING(u - .5, v + s), WING(u + 1.9, v + s), WING(u, v + 9)], 0); for (const [a, b, c, d] of [[1.85, 1.9, T - .1, T + .85], [.3, .35, T - .1, T + .7], [.3, 1.9, T + .8, T + .85]] as const) q.slab(a, b, c, d, 0, .05); } }
}

/** Hotel wing by Gonçalo Byrne: two slabs of raw concrete whose long sides are white frames with open balconies, a windowless box of rusted steel between them, a low glazed room towards the pool. */
function baths(h: House): Front {
  const r = h.outline!;
  return made({ length: long(r), floor: h.floor, tops: [27.5, DECK], holes: [], more: bare(r), look: { wall: 'concrete', band: 'concrete', wide: .02 }, draw: ({ kit, detail }) => {
    const bar = solid(kit, WING), on = (m: string) => { kit.material = m; };
    // The box: its skin goes to the ground where it stands free, and round the yard on its roof
    on('terracottaBrown'); for (const [u0, u1, v0, v1, y] of [[30.7, 37.38, 11.42, 11.5, 22], [37.3, 37.38, 11.42, 16.68, 22], [NORTH, 37.38, 16.6, 16.68, 22], [7.22, 7.3, 12.2, 17, 22], [7.22, 30.7, 11.54, 11.62, DECK], [7.22, NORTH, 18.38, 18.46, DECK], [7.22, 7.3, 11.54, 18.46, DECK], [NORTH, NORTH + .08, 16.5, 18.46, DECK]] as const) bar(u0, u1, v0, v1, y, BOX + .06);
    if (detail < 2) for (const [u0, u1, v0, v1] of [[8.2, 16.5, 12.4, 12.46], [8.2, 16.5, 17.24, 17.3], [8.2, 8.26, 12.4, 17.3], [16.44, 16.5, 12.4, 17.3]] as const) bar(u0, u1, v0, v1, DECK, BOX + .04);
    on('graniteDark'); bar(9.5, 12.5, 13.3, 14.9, DECK, 32.3); bar(13.4, 15.4, 13.6, 16.3, DECK, 32);
    // Way in under the box, at the end of the path of slabs
    on('glass'); bar(32.2, 35.6, 11.36, 11.42, 23.55, 26.2); on('graniteDark'); for (const u of [32.2, 33.3, 34.45, 35.52]) bar(u, u + .08, 11.32, 11.42, 23.55, 26.2); bar(32.1, 35.7, 11.2, 11.42, 26.2, 26.35);
    on('limeAsh'); for (let v = 9.6, i = 0; v > -25; v -= 1.55, i++) { const y = v > 4 ? 23.5 : 23.5 - (4 - v) * .058; bar(31.5, 36.5, v - 1.3, v, y - .9, y); }
    /** Seven bays towards the car park, ten towards the pool: slabs, cross walls, glass before the balconies, windows at their back. */
    const frame = (u0: number, u1: number, n: number, out: number, back: number, floors: readonly (readonly [number, number])[]) => {
      const s = Math.sign(back - out), v = (d: number) => out + s * d, deep = Math.abs(back - out), put = (a: number, b: number, d0: number, d1: number, y0: number, y1: number) => bar(a, b, Math.min(v(d0), v(d1)), Math.max(v(d0), v(d1)), y0, y1), b = (u1 - u0) / n;
      on('white'); put(u0, u1, 0, deep, 30.85, DECK + .1); for (const [y] of floors) put(u0, u1, 0, deep, y - (floors.length > 1 && y > 25 ? .4 : .3), y);
      for (let i = 0; i <= n; i++) { const m = u0 + b * i, t = i && i < n ? .1 : .16; put(Math.max(u0, m - t), Math.min(u1, m + t), 0, deep, floors[0][0], 30.9); }
      for (const [y, top] of floors) {
        on('glassFrost'); for (let i = 0; i < n; i++) put(u0 + b * i + .16, u0 + b * (i + 1) - .16, .08, .12, y + .06, y + 1);
        // Half a wall, half a window to the floor
        for (let i = 0; i < n; i++) { const m = u0 + b * i, a = m + .25, c = m + b * .64; on('white'); put(m + .1, m + b - .1, deep - .05, deep, y, top); on('hotelGlass'); put(a, c, deep - .08, deep - .05, y + .05, y + 2.7); if (detail < 2) { on('ironWhite'); for (const u of [a, a + (c - a) * .62, c - .07]) put(u, u + .07, deep - .12, deep - .05, y, y + 2.75); put(a, c, deep - .12, deep - .05, y + 2.7, y + 2.8); } }
      }
    };
    frame(0, 30.7, 7, 0, DEEP, [[FLOOR, 27.2], [27.6, 30.9]]);
    frame(SOUTH, NORTH, 10, 29.6, WEST, [[LOW, 30.9]]);
    // Low room by the pool: glass between two walls of concrete, its roof the terrace of the balconies
    on('concrete'); bar(NORTH - .5, NORTH, WEST, 33.35, 22.6, LOW); bar(SOUTH, SOUTH + .4, WEST, 33.35, 22.6, LOW); on('limeAsh'); bar(SOUTH, NORTH, WEST, 33.35, 27.3, LOW);
    on('glass'); bar(SOUTH + .4, NORTH - .5, 32.35, 32.42, FLOOR, 27.3); on('graniteDark'); bar(SOUTH + .4, NORTH - .5, 32.3, 32.48, 26.1, 26.2); const posts = 20; for (let i = 0; i <= posts; i++) { const u = SOUTH + .4 + (NORTH - .9 - SOUTH - .08) * i / posts; bar(u, u + .08, 32.3, 32.48, FLOOR, 27.3); }
    on('brickRed'); bar(31.3, 34.2, 32.5, 32.75, FLOOR, FLOOR + 1.15); on('ironWhite'); if (detail < 2) for (const u of [26.1, 27.2, 28.3]) bar(u, u + .1, 32.42, 32.54, FLOOR, 26.1);
    // The two hollows that light the baths
    for (const [c, skin, v] of [[COURT, 'paving', [COURT.v0, COURT.v0 + .25]], [SLOPE, 'lawn', [SLOPE.v1 - .05, SLOPE.v1 + .15]]] as const) {
      on('concrete'); for (const [a, b] of [[c.u0 - .25, c.u0], [c.u1, c.u1 + .25]]) bar(a, b, c.v0, c.v1, BATHS - .2, 23.68); bar(c.u0 - .25, c.u1 + .25, v[0], v[1], BATHS - .2, c === COURT ? 23.5 : SLOPE.top);
      kit.material = skin; const low = c === SLOPE ? SLOPE.top : BATHS; sheet(kit, WING, [[c.u0, c.v0, BATHS], [c.u1, c.v0, BATHS], [c.u1, c.v1, low], [c.u0, c.v1, low]]);
    }
    on('glass'); bar(COURT.u0, COURT.u1, DEEP - .12, DEEP - .04, BATHS, 23.3); bar(SLOPE.u0, SLOPE.u1, 33.2, 33.36, BATHS, 23.3); on('concrete'); bar(SLOPE.u0, SLOPE.u1, 32.4, 33.42, 23.3, FLOOR);
    on('graniteDark'); for (const [c, v] of [[COURT, DEEP - .2], [SLOPE, 33.3]] as const) for (let i = 0; i <= 5; i++) { const u = c.u0 + (c.u1 - c.u0 - .1) * i / 5; bar(u, u + .1, v, v + .16, BATHS, 23.3); }
    if (detail < 2) for (const [u0, u1, v0, v1] of [[SLOPE.u0 - .15, SLOPE.u0 - .1, 33.4, 46], [SLOPE.u1 + .1, SLOPE.u1 + .15, 33.4, 46], [COURT.u0 - .15, COURT.u0 - .1, COURT.v0, -.1], [COURT.u1 + .1, COURT.u1 + .15, COURT.v0, -.1], [COURT.u0, COURT.u1, COURT.v0 + .1, COURT.v0 + .15]] as const) { on('graniteDark'); bar(u0, u1, v0, v1, 24.6, 24.66); const q = Math.max(u1 - u0, v1 - v0), n = Math.round(q / 1.5); for (let i = 0; i <= n; i++) { const t = i / n, u = u1 - u0 > 1 ? u0 + (u1 - u0 - .05) * t : u0, v = v1 - v0 > 1 ? v0 + (v1 - v0 - .05) * t : v0; bar(u, u + .05, v, v + .05, 23.4, 24.6); } }
    // Terrace, pool, the small pool and the deck of boards
    const T = 23.52; on('slabPale'); for (const [u0, u1, v0, v1] of [[39.4, 55.5, 33.9, 37.6], [39.4, 55.5, 47.9, 52.6], [STEPS.u + STEPS.deep, 68.3, 33.9, 48.5], [STEPS.u, STEPS.u + STEPS.deep, 33.9, STEPS.v - STEPS.half], [STEPS.u, STEPS.u + STEPS.deep, STEPS.v + STEPS.half, 48.5], [55.5, 58.4, 48.5, 52.6], [63.6, 68.3, 48.5, 52.6], [29.8, 39.4, 33.35, 52.6]] as const) bar(u0, u1, v0, v1, 22.6, T); bar(SOUTH, SLOPE.u0 - .25, 33.35, 35.6, 22.6, FLOOR); bar(SLOPE.u1 + .25, 29.8, 33.35, 35, 22.6, FLOOR);
    on('signCyan'); for (const [u0, u1, v0, v1] of [[39.4, 55.5, 37.6, 47.9], [58.4, 63.6, 48.5, 52.6]] as const) bar(u0, u1, v0, v1, 22.6, T - .06);
    on('limeCream'); for (const [u0, u1, v0, v1] of [[39.4, 55.5, 37.6, 37.9], [39.4, 55.5, 47.6, 47.9], [39.4, 39.7, 37.6, 47.9], [55.2, 55.5, 37.6, STEPS.v - STEPS.half], [55.2, 55.5, STEPS.v + STEPS.half, 47.9]] as const) bar(u0, u1, v0, v1, T - .1, T + .02);
    poolSteps(kit, T, detail);
    on('timberDark'); bar(SLOPE.u1 + .4, 29.6, 35.4, 51.7, 22.6, FLOOR + .02);
    if (detail < 2) for (let i = 0; i < 14; i++) { const [x, z] = WING(-7 + i * .95, 34.6 + [0, .35, .1, .45][i % 4]); bush(kit, x, z, FLOOR - .1, .62, [3.4, 2.9, 3.7, 3.1][(i * 3) % 4], 6); }
  } });
}

/** Garden wing of rooms: one storey under tiles round two courts, one with a pond between columns, one with red walls round gravel and stones. */
function rooms(h: House): Front {
  const r = h.outline!, e = (i: number) => long(r, i), leaf = { frame: 'plywood', grid: [2, 3] as const };
  /** Rooms in a row, each with two French windows; towards the palace, where the ground falls, windows with a sill. */
  const row = (l: number, skip: (u: number) => boolean) => { const n = Math.round(l / 4.1); return Array.from({ length: n }, (_, i) => l * (i + .5) / n).flatMap(u => [-.85, .85].map(d => w(u + d, .5, skip(u) ? 24.9 : 24.3, 26.4, leaf))); };
  return made({ length: e(0), floor: h.floor, tops: [27], holes: row(e(0), u => u < 14), more: { ...bare(r), 1: [3.4, 9.2, 15].map(u => w(u, .55, 24.5, 26.5, leaf)).concat(door(18.6, .6, 24.35, 26.5, 'plywood')), 2: row(e(2), () => false), 4: row(e(4), u => u > 16) }, look: { wall: 'white', band: 'white', wide: .05, frame: 'plywood' },
    draw: ({ kit, detail }) => {
      const bar = solid(kit, GARDEN), on = (m: string) => { kit.material = m; }, tiles = (a: readonly [number, number, number], b: readonly [number, number, number], c: readonly [number, number, number], d: readonly [number, number, number]) => { on('tile'); sheet(kit, GARDEN, [a, b, c, d]); };
      const { u0, u1, v0, v1 } = LONG, S = 23.95, B = 26.15, N = 16;
      // Court of columns: plinth, columns, beam, the eave over them, glass behind
      on('setts'); sheet(kit, GARDEN, [[u0, v0, 23.2], [8.6, v0, 23.2], [8.6, v1, 23.2], [u0, v1, 23.2]]); on('paving'); bar(8.6, u1, v0, v1, 22.5, 23.62);
      for (const [a, b, at] of [[v0, v0 + .65, v0 + .42], [v1 - .65, v1, v1 - .42]] as const) {
        on('stone'); bar(u0, u1, a, b, 22.5, S); on('white'); bar(u0, u1, at - .16, at + .16, B, B + .32); const g = at < 10 ? v0 : v1 - .05; on('glass'); bar(u0, u1, g, g + .05, S, B + .3);
        on('limeAsh'); if (detail < 2) for (let i = 0; i <= 10; i++) { const u = u0 + (u1 - u0 - .05) * i / 10; bar(u, u + .05, g, g + .08, S, B); }
        on('limeAsh'); for (let i = 0; i < N; i++) { const [x, z] = GARDEN(u0 + .5 + (u1 - u0 - 1) * i / (N - 1), at); if (detail === 2) { bar(u0 + .35 + (u1 - u0 - 1) * i / (N - 1), u0 + .65 + (u1 - u0 - 1) * i / (N - 1), at - .15, at + .15, S, B); continue; } spun(kit, x, z, [[.25, S], [.25, S + .08], [.2, S + .14], [.19, S + .8], [.16, B - .24], [.19, B - .2], [.23, B - .1], [.23, B]], detail ? 6 : 10); }
        const s = at < 10 ? 1 : -1, wall = at < 10 ? v0 : v1; tiles([u0, wall, 26.74], [u1, wall, 26.74], [u1, wall + s * .85, 26.5], [u0, wall + s * .85, 26.5]); on('white'); bar(u0, u1, Math.min(wall, wall + s * .8), Math.max(wall, wall + s * .8), 26.42, 26.48);
      }
      // Its ends: a low porch towards the dovecote, and the passage to the other court
      for (const [u, list, s] of [[u0, [.12, .37, .63, .88], 1], [u1, [.2, .6, .78], -1]] as const) { const p = (d: number) => u + s * d, put = (a: number, b: number, c: number, d: number, y0: number, y1: number) => bar(Math.min(p(a), p(b)), Math.max(p(a), p(b)), c, d, y0, y1), low = s > 0 ? 25.5 : B; on('glass'); put(.02, .07, v0 + .65, v1 - .65, S, low); on('stone'); put(0, .5, v0 + .65, v1 - .65, 22.5, S); on('white'); put(.1, .42, v0 + .65, v1 - .65, low, low + .3);
        on('limeAsh'); for (const t of list) { const [x, z] = GARDEN(p(.26), v0 + (v1 - v0) * t); spun(kit, x, z, [[.23, S], [.19, S + .14], [.16, low - .22], [.22, low - .1], [.22, low]], detail ? 6 : 10); } tiles([u, v0, low + .6], [u, v1, low + .6], [p(.8), v1, low + .36], [p(.8), v0, low + .36]); }
      // Pond with a round head
      const P0 = 8.9, P1 = 25.4, A = 8.5, C = 12.4, m = (A + C) / 2, R = 1.55, W = 23.72, T = 23.84; on('limeAsh'); bar(P0, P1, A, A + .35, 22.6, T); bar(P0, P1, C - .35, C, 22.6, T); bar(P1 - .35, P1, A, C, 22.6, T); bar(P0, P0 + .35, A, m - R + .2, 22.6, T); bar(P0, P0 + .35, m + R - .2, C, 22.6, T);
      const arc = (q: number) => Array.from({ length: 9 }, (_, i) => { const a = Math.PI * i / 8; return [P0 + .2 - q * Math.sin(a), m + q * Math.cos(a)] as const; }), out = arc(R), inn = arc(R - .35), xyz = ([u, v]: readonly [number, number], y: number) => { const [x, z] = GARDEN(u, v); return v3(x, y, z); };
      for (let i = 0; i < 8; i++) { on('limeAsh'); const [a, b, c, d] = [out[i], out[i + 1], inn[i + 1], inn[i]], away = xyz([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], 0).sub(xyz([P0 + .2, m], 0)); kit.quad(xyz(a, 22.9), xyz(b, 22.9), xyz(b, T), xyz(a, T), away); kit.quad(xyz(a, T), xyz(b, T), xyz(c, T), xyz(d, T), UP); }
      on('water'); sheet(kit, GARDEN, [[P0 + .1, A + .3, W], [P1 - .3, A + .3, W], [P1 - .3, C - .3, W], [P0 + .1, C - .3, W]]); sheet(kit, GARDEN, inn.map(([u, v]) => [u, v, W] as const));
      for (const [u, v] of [[10, 9.2], [10, 11.7], [24.6, 9.2], [24.6, 11.7]]) { const [x, z] = GARDEN(u, v); bush(kit, x, z, W - .02, .42, .95, 6); }
      // Red court: walls, pipes, gravel, stones, moss, a porch of boards
      const q = RED, E = 24.1; on('limeCrimson'); bar(q.u0, q.u1, q.v0, q.v0 + .04, 22.5, 26.95); bar(q.u0, q.u1, q.v1 - .04, q.v1, 22.5, 27); bar(q.u1 - .04, q.u1, q.v0, q.v1, 22.5, 27);
      on('slateDark'); bar(q.u0, q.u1, q.v0 + .04, q.v0 + .09, E, E + .25); bar(q.u0, q.u1, q.v1 - .09, q.v1 - .04, E, E + .25); bar(q.u1 - .09, q.u1 - .04, q.v0, q.v1, E, E + .25);
      on('dark'); for (const u of [37.2, 40.6, 44]) for (const v of [q.v0 + .05, q.v1 - .15]) bar(u, u + .1, v, v + .1, E, 26.8);
      on('limeAsh'); sheet(kit, GARDEN, [[q.u0, q.v0, E], [q.u1, q.v0, E], [q.u1, q.v1, E], [q.u0, q.v1, E]]);
      for (const [a, b] of [[q.v0, q.v0 + .45], [q.v1, q.v1 - .45]]) tiles([q.u0, a, 26.98], [q.u1, a, 26.98], [q.u1, b, 26.86], [q.u0, b, 26.86]); tiles([q.u1, q.v0, 27.06], [q.u1, q.v1, 27.06], [q.u1 - .45, q.v1, 26.94], [q.u1 - .45, q.v0, 26.94]);
      on('ironWhite'); bar(q.u1 - .1, q.u1 - .04, 9.4, 10.9, 24.9, 26.3); on('glass'); bar(q.u1 - .12, q.u1 - .06, 9.5, 10.1, 25, 26.2); bar(q.u1 - .12, q.u1 - .06, 10.2, 10.8, 25, 26.2); on('limeSand'); bar(q.u1 - .12, q.u1 - .04, 11, 12.9, 24.9, 26.4);
      on('timberDark'); bar(q.u0, 36.1, q.v0 + .05, q.v1 - .05, E, E + .28); for (const v of [q.v0 + .1, 9.75, 11.45, q.v1 - .22]) bar(35.9, 36.02, v, v + .12, E, 26.35); bar(35.88, 36.04, q.v0, q.v1, 26.3, 26.42); bar(q.u0, q.u0 + .05, q.v0, q.v1, E, 26.9); tiles([q.u0, q.v0, 26.92], [q.u0, q.v1, 26.92], [36.35, q.v1, 26.42], [36.35, q.v0, 26.42]);
      on('glass'); bar(q.u0 + .05, q.u0 + .09, 9.9, 11.4, E + .28, 26.5); on('limeSand'); for (const v of [8.2, 8.95, 11.75, 12.5]) bar(q.u0 + .05, q.u0 + .1, v, v + .55, 24.9, 26.4);
      if (detail === 2) return;
      on('rough'); for (const [u, v, s, y] of [[39, 10.2, .5, .75], [39.2, 11.1, .45, .8], [38.3, 9.6, .3, .35], [40.3, 10.9, .45, .45], [37, 8.6, .3, .4], [42.6, 8.7, .6, .9], [44.8, 9.3, .45, .6], [37.1, 10.9, .35, .4], [43.6, 11.9, .5, .7]]) { const [x, z] = GARDEN(u, v); spun(kit, x, z, [[s, E - .05], [s * .95, E + y * .45], [s * .6, E + y * .85], [s * .3, E + y]], 6, u); }
      for (const [u, v, s, y] of [[41.2, 12.3, 1.2, .45], [44.6, 12.2, 1.3, .55], [46, 10.4, 1, .4]]) { const [x, z] = GARDEN(u, v); bush(kit, x, z, E - .1, s, y, 10); }
    } });
}

/** Shed by the car park: no view of its walls, one gate and two windows are assumed. */
const barn = (h: House): Front => { const r = h.outline!; return made({ length: long(r), floor: h.floor, tops: [24.4], holes: [w(2.6, .5, 22.9, 23.9, { frame: 'white', grid: [2, 2] }), door(7.4, 1.3, 21.95, 24.1, 'timber'), w(12.2, .5, 22.9, 23.9, { frame: 'white', grid: [2, 2] })], more: bare(r), look: { wall: 'white', band: 'white', wide: .05, frame: 'white' }, draw: () => {} }); };
/** Cottages between the palace and the wing: seen from the air only, doors and windows are assumed. */
const cottage = (holes: (l: (i: number) => number) => Record<number, Hole[]>, top: number) => (h: House): Front => { const r = h.outline!, { 0: front = [], ...more } = holes(i => long(r, i)); return made({ length: long(r), floor: h.floor, tops: [top], holes: front, more: { ...bare(r), ...more }, look: { wall: 'limeCream', band: 'limeCream', wide: .05, frame: 'white' },
  // The step before the door goes down to the ground
  draw: ({ kit, f, side }) => { for (const [e, list] of [[0, front], ...Object.entries(more).map(([i, l]) => [Number(i), l] as const)] as const) for (const o of list) if (o.pane === 'door') { kit.material = 'limeAsh'; (e ? side(e) : f).slab(o.u - .7, o.u + .7, 21.5, o.y0 - .02, 0, .5); } } }); };
const small = (u: number): Hole => w(u, .5, 23.5, 24.8, { frame: 'white', grid: [2, 2] });

/** Red pavilion at the head of the pool: a counter under an awning on a thin frame, a brick chimney. */
function bar(h: House): Front {
  const r = h.outline!, L = long(r), centre: Hole = { u: L * .52, half: 2.6, y0: 24.3, y1: 25.7, pane: 'dark', own: true };
  return made({ length: L, floor: h.floor, tops: [26.2], holes: [centre, door(L * .82, .55, 23.32, 25.5, 'red')], more: bare(r), look: { wall: 'red', band: 'red', wide: .02 }, draw: ({ kit, f, detail }) => {
    kit.material = 'limeAsh'; f.slab(L * .52 - 2.7, L * .52 + 2.7, 24.22, 24.32, -.05, .45); kit.material = 'red'; for (const d of [.05, 3]) f.slab(.3, L - .3, 25.95, 26.1, d, d + .12); for (let i = 0; i <= 4; i++) { const u = .3 + (L - .72) * i / 4; f.slab(u, u + .12, 25.95, 26.1, .05, 3.12); f.slab(u, u + .12, 22.8, 25.95, 3, 3.12); }
    kit.material = 'limeSmoke'; if (detail < 2) f.slab(1, L * .62, 25.84, 25.9, .1, 2.9);
  } });
}

/** Plans of the two roofs between the covered way and the back of the palace, by laser and orthophoto. */
const HEAD: readonly (readonly P[])[] = [[[-706.4, 1240.3], [-704.9, 1236.4], [-701.8, 1236.2], [-700.1, 1239.2], [-700.4, 1241.4], [-703.5, 1243.1]], [[-701.8, 1236.2], [-697.8, 1234], [-696.1, 1236.5], [-700.1, 1239.2]]];
/** Flat hall before the wing with the covered way to the palace: a grey roof, its garden side closed by a wall of rusted steel. */
function way(h: House): Front {
  const r = h.outline!; return made({ length: long(r), floor: h.floor, tops: [26.5], holes: [], more: bare(r), look: { wall: 'white', band: 'white', wide: .02 }, draw: ({ kit, detail }) => {
    const line: P[] = [[-703.6, 1237.6], [-701.9, 1242], [-698.6, 1249], [-696.3, 1256], [-694.4, 1262], [-692.7, 1268], [-690.6, 1273], [-688.6, 1277.5], [-687, 1283], [-685.6, 1288], [-683.3, 1294.6]];
    // Both sides of a bend share its corner
    const side = (d: number) => line.map((p, i): P => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] + (b[1] - a[1]) / l * d, p[1] - (b[0] - a[0]) / l * d]; });
    const east = side(1.65), west = side(-1.65), band = (a: P[], b: P[], y0: number, y1: number) => { for (let i = 0; i < a.length - 1; i++) { const q = [a[i], a[i + 1], b[i + 1], b[i]], p = (k: number, y: number) => v3(q[k][0], y, q[k][1]), c = v3((q[0][0] + q[2][0]) / 2, 0, (q[0][1] + q[2][1]) / 2); kit.quad(p(0, y1), p(1, y1), p(2, y1), p(3, y1), UP); kit.quad(p(0, y0), p(1, y0), p(2, y0), p(3, y0), v3(0, -1, 0)); for (const [j, k] of [[0, 1], [2, 3], ...(i ? [] : [[3, 0]]), ...(i < a.length - 2 ? [] : [[1, 2]])]) kit.quad(p(j, y0), p(k, y0), p(k, y1), p(j, y1), v3((q[j][0] + q[k][0]) / 2, 0, (q[j][1] + q[k][1]) / 2).sub(c)); } };
    kit.material = 'limeSmoke'; band(east, west, 26.1, 26.42); kit.material = 'terracottaBrown'; band(side(1.62), side(1.5), 21.9, 26.1); kit.material = 'slabPale'; band(side(1.5), side(-1.6), 22.3, 23.42);
    kit.material = 'graniteDark'; const rim = side(-1.5), n = detail === 2 ? 1 : 2; for (let i = 0; i < rim.length - 1; i++) for (let k = 0; k < n; k++) { const x = rim[i][0] + (rim[i + 1][0] - rim[i][0]) * k / n, z = rim[i][1] + (rim[i + 1][1] - rim[i][1]) * k / n; spun(kit, x, z, [[.06, 22.8], [.06, 26.1]], 6); }
    // By the dovecote it widens to a flat roof, and a last length climbs to the wall of the palace (laser: 26.4, then 26.7 to 28.0). What stands under them is not seen: posts and glass are assumed
    const prism = (q: readonly P[], lo: readonly number[], hi: readonly number[]) => { const c = v3(q.reduce((s, p) => s + p[0], 0) / q.length, 0, q.reduce((s, p) => s + p[1], 0) / q.length), p = (i: number, y: number) => v3(q[i][0], y, q[i][1]); kit.fan(q.map((_, i) => p(i, hi[i])), UP); kit.fan(q.map((_, i) => p(i, lo[i])), v3(0, -1, 0)); q.forEach((a, i) => { const j = (i + 1) % q.length, b = q[j]; kit.quad(p(i, lo[i]), p(j, lo[j]), p(j, hi[j]), p(i, hi[i]), v3((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2).sub(c)); }); };
    const all = (q: readonly P[], lo: number, hi: number) => prism(q, q.map(() => lo), q.map(() => hi)), [A, B] = HEAD, rise = [26.44, 28.02, 28.02, 26.44];
    kit.material = 'limeSmoke'; all(A, 26.12, 26.44); prism(B, rise.map(y => y - .32), rise); kit.material = 'slabPale'; all(A, 21.9, 23.4); all(B, 21.6, 23.4);
    kit.material = 'graniteDark'; for (const [x, z] of [[-706.1, 1240.2], [-704.7, 1236.8], [-703.6, 1242.7], [-701.75, 1236.55], [-700.3, 1239]] as const) spun(kit, x, z, [[.06, 22.8], [.06, 26.15]], 6);
    for (const [a, b] of [[B[0], B[1]], [B[3], B[2]]] as const) { const q = wallOf(kit, [a, b, [(A[0][0] + A[2][0]) / 2, 1237.5]], 0), L = q.l, o0 = q.point(0), back = Math.hypot(o0[0] - a[0], o0[1] - a[1]) > 1, top = (u: number) => 26.12 + 1.58 * (back ? L - u : u) / L, s = (u: number, d: number) => q.point(u, d), pane = (u0: number, u1: number, m: string, y0: number) => { kit.material = m; for (const d of [-.1, -.16]) { const [p, r] = [s(u0, d), s(u1, d)], o = s(u0, d > -.13 ? 1 : -1); kit.quad(v3(p[0], y0, p[1]), v3(r[0], y0, r[1]), v3(r[0], top(u1), r[1]), v3(p[0], top(u0), p[1]), v3(o[0] - p[0], 0, o[1] - p[1])); } }; pane(.1, L, 'glass', 23.4); if (detail < 2) for (let i = 0; i <= 3; i++) { const u = .1 + (L - .2) * i / 3; kit.material = 'graniteDark'; q.slab(u, u + .08, 23.4, top(u), -.18, -.06); } }
  } });
}

const make: Record<number, (h: House) => Front> = { [BATH]: baths, [ROOMS]: rooms, [BARN]: barn, [BAR]: bar, [HALL]: way,
  [EAST]: cottage(l => ({ 0: [small(l(0) * .22), door(l(0) * .55, .5, 22.55, 24.65, 'timber'), small(l(0) * .82)], 4: [small(l(4) * .3), small(l(4) * .7)] }), 25.35),
  [ELBOW]: cottage(l => ({ 0: [small(l(0) * .3), door(l(0) * .75, .5, 22.6, 24.7, 'timber')], 2: [small(l(2) * .2), small(l(2) * .5), small(l(2) * .8)], 3: [small(l(3) * .5)] }), 25.45),
  [LINK]: cottage(l => ({ 2: [small(l(2) * .5)] }), 25.45) };

export function planchard589(h: House, look: Look): Look {
  const front = make[h.seed];
  if (!front || !done(h) || h.front) return look;
  const own = { ...dress(h, look, front(h)), seam: undefined, parapet: undefined };
  return h.seed === ROOMS || h.seed === BARN ? { ...own, roof: { ...own.roof, over: .5, under: 'white' } } : own;
}
