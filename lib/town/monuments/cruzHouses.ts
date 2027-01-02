import { groundFrom, type Builder } from '../build.ts';
import { rangeLevel } from './montarroioStepsPlan.ts';
import { facade, ledge, shaped, v3, type Detail, type Facade, type Ground, type MeshKit } from './modernParts.ts';

// Two houses of the monastery of Santa Cruz that stand today: the canons' barn, later the gaol, and the wing between the two cloisters.
// Heights and outlines off the laser survey of 2024, each in the frame of its own record; openings by the sheets and photographs named below
// (sites/coimbra-timeline/dossiers/today/santa-cruz-houses/README.md).

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
type P = readonly [number, number, number];
const quad = (kit: MeshKit, a: P, b: P, c: P, d: P, out = UP) => kit.quad(v3(...a), v3(...b), v3(...c), v3(...d), out);
const tri = (kit: MeshKit, a: P, b: P, c: P, out = UP) => kit.tri(v3(...a), v3(...b), v3(...c), out);

/** An opening where it stands: its middle, half its width, sill, spring, rise of the head. */
type Light = { u: number; w: number; y: number; t: number; rise?: number; back?: string; frame?: number; bars?: readonly [number, number]; iron?: boolean; rail?: boolean };

/** A wall with openings at places of their own; `rows` from the bottom up. */
function holed(f: Facade, u0: number, u1: number, y0: number, y1: number, rows: readonly (readonly Light[])[], wall: readonly string[], detail: Detail, trim = 'stone') {
  const { kit } = f, arc = detail ? 4 : 8, kept = rows.filter((r) => r.length), top = (o: Light) => o.t + (o.rise ?? 0);
  const hole = (o: Light, more = 0) => ({ u: o.u, half: o.w + more, y0: o.y - more, spring: o.rise ? o.t : o.t + more, rise: o.rise ? o.rise + more : 0 });
  let y = y0;
  for (const [k, row] of kept.entries()) {
    const high = Math.max(...row.map(top)), next = kept[k + 1], end = next ? (high + Math.min(...next.map((o) => o.y))) / 2 : y1;
    kit.material = wall[Math.min(k, wall.length - 1)];
    if (detail) f.panel(u0, u1, y, end, 0);
    else {
      // each between its neighbours, so that every one keeps its own back
      const cut = [u0, ...row.slice(1).map((o, i) => (o.u - o.w + row[i].u + row[i].w) / 2), u1];
      row.forEach((o, i) => { kit.material = wall[Math.min(k, wall.length - 1)]; f.wall(cut[i], cut[i + 1], y, end, [hole(o)], arc, { depth: 0.26, reveal: trim, back: o.back ?? 'glass' }); });
    }
    y = end;
    if (detail === 2) {
      for (let i = 0; i < row.length; i += 4) { const g = row.slice(i, i + 4), o = g[g.length >> 1]; kit.material = o.back ?? 'glass'; if (o.back !== wall[Math.min(k, wall.length - 1)]) f.panel(o.u - o.w * 1.6, o.u + o.w * 1.6, o.y + 0.2, o.t, 0.1); }
      continue;
    }
    for (const o of row) {
      const w = o.frame ?? 0.24, d = detail ? 0.12 : -0.26;
      kit.material = trim;
      if (detail) { if (w) f.fill(hole(o, w), 0.06, arc); kit.material = o.back ?? 'glass'; f.fill(hole(o), d, arc); continue; }
      if (w) {
        if (o.rise) f.surround(hole(o), w, 0.06, arc);
        else { f.panel(o.u - o.w - w, o.u - o.w, o.y, o.t, 0.05); f.panel(o.u + o.w, o.u + o.w + w, o.y, o.t, 0.05); f.panel(o.u - o.w - w, o.u + o.w + w, o.t, o.t + w, 0.05); }
        f.block(o.u - o.w - w - 0.04, o.u + o.w + w + 0.04, o.y - w * 0.7, o.y, 0, 0.09);
      }
      if (o.back && !o.iron) continue;
      const [across, up] = o.bars ?? [2, 3], b = o.iron ? 0.018 : 0.03;
      kit.material = o.iron ? 'iron' : 'white';
      for (let i = 1; i < across; i++) { const a = o.u - o.w + 2 * o.w * i / across, x = (a - o.u) / o.w; f.panel(a - b, a + b, o.y, o.t + (o.rise ?? 0) * Math.sqrt(1 - x * x) - 0.02, d + 0.03); }
      for (let i = 1; i <= up; i++) { const h = o.y + (o.t - o.y) * i / up; if (i < up || o.rise) f.panel(o.u - o.w, o.u + o.w, h - b, h + b, d + 0.03); }
      if (o.rail) {
        kit.material = trim; f.block(o.u - o.w - w, o.u + o.w + w, o.y - 0.18, o.y, 0, 0.32);
        kit.material = 'iron'; f.block(o.u - o.w - 0.15, o.u + o.w + 0.15, o.y + 0.9, o.y + 0.95, 0.24, 0.29);
        for (let i = 0, n = Math.round(o.w * 2 / 0.16); i <= n; i++) { const a = o.u - o.w - 0.1 + (2 * o.w + 0.2) * i / n; f.panel(a - 0.012, a + 0.012, o.y, o.y + 0.9, 0.27); }
      }
    }
  }
  if (!kept.length) { kit.material = wall[wall.length - 1]; f.panel(u0, u1, y0, y1, 0); }
}
const lowest = (ground: Ground, points: readonly (readonly [number, number])[]) => Math.min(...points.map((p) => ground(p[0], p[1]))) - 0.5;
/** The underside of the eaves, over the whole house: what shows of it is the edge. */
const under = (kit: MeshKit, line: readonly (readonly [number, number])[], y: number, material: string) => { kit.material = material; kit.fan(line.map(([x, z]) => v3(x, y, z)), DOWN); };

/**
 * The barn. Three storeys, eighteen bays; its west end is cut askew by the lane. The front by the state's sheet of about 1935 (SIPA DES.00049322) and by the street in 2026;
 * the inventory of 2013 names every opening. The bell tower stood against its east end until it fell on 3 January 1935 and took a piece of the barn
 * along; the hipped end, its plain wall and the tall chimney are of the repair. Bars at the windows while it was the gaol, 1856-1936. Before that the same front is taken for granted.
 * x runs to the south, the street; −z to the east.
 */
export const barn: Builder = (kit, it, hill, detail, year) => {
  // since 1986 the pavement before it lies as the laser has it, and the doors open on it (montarroioStepsPlan.ts, ticket 1315)
  const paved = groundFrom(it.at, it.turn, it.floor ?? 24.3, (x, z) => rangeLevel(x, z) ?? NaN), ground: Ground = (x, z) => { const y = year >= 1986 ? paved(x, z) : NaN; return Number.isNaN(y) ? hill(x, z) : y; };
  const S = 5.9, N = -7.6, W = 4.2, w = -0.3, E = year < 1935 ? -57.8 : -55, RIDGE = 15.4, EAVES = 11.35, axis = -0.95, wall = ['white'];
  const bars = year >= 1856 && year < 1936, late = year >= 1936, L = W - E, over = 0.5;
  const pane = bars ? { bars: [4, 5] as const, iron: true, back: 'dark' } : {};
  const step = (x: number, z: number) => Math.max(year >= 1986 ? -1.6 : -1.2, ground(x, z)) + 0.04;
  // the street
  {
    const f = facade(kit, S, (W + E) / 2, 1, 0), at = (s: number) => s - L / 2, foot = lowest(ground, [[S, W], [S, -12], [S, -25], [S, -40], [S, E]]), sill = (s: number) => step(S + 0.5, W - s);
    const bays = [6.5, 9.3, 12.5, 15.4, 18.7, 21.9, 24.8, 27.9, 30.8, 34.7, 37.6, 40.4, 43.2, 45.9, 48.8, 51.3, 53.9, 56.4];
    const pair = { w: 0.52 }, door = (s: number, half: number, t: number, rise: number, more: Partial<Light> = {}): Light => ({ u: at(s), w: half, y: sill(s), t, rise, back: 'door', ...more });
    const low = (s: number, half = 0.52, more: Partial<Light> = {}): Light => ({ u: at(s), w: half, y: Math.max(-0.2, sill(s) + 0.1), t: 1.7, bars: [2, 3], ...more }), grille = { iron: true, back: 'dark', bars: [5, 8] as const };
    const street: Light[] = [low(3.75), door(6.5, 0.72, 1.5, 0.45), late ? door(9.3, 0.72, 1.5, 0.45) : low(9.3, 0.8), door(12.5, 0.72, 1.5, 0.45), low(15.4), door(18.7, 0.75, 1.5, 0.45), low(21.9), door(24.8, 0.75, 1.5, 0.45), low(27.9), low(30.8), door(34.7, 1.15, 1.35, 0.6),
      ...(late
        ? [low(37.6, 0.62, grille), { ...door(40.4, 0.72, 0.95, 0), back: 'white' }, door(43, 1.2, 1.4, 0.6), { ...door(45.9, 0.65, 1.85, 0), ...grille }, door(48.8, 1.2, 1.5, 0.6), { ...door(51.3, 0.7, 1.9, 0), ...grille }, { ...door(53.9, 0.7, 1.9, 0), ...grille }]
        : [low(37.6), low(43.2), low(45.9, 0.65, { t: 1.45, rise: 0.4 }), low(48.8), low(51.6, 0.7, { t: 1.45, rise: 0.4 })])];
    const middle = bays.map((s, i): Light => i === 9 ? { u: at(s), w: 0.58, y: 2.75, t: 4.95, rise: 0.25, rail: true, bars: [2, 4] } : { u: at(s), ...pair, y: 3.3, t: 5.1, ...pane, ...(late && i === 11 ? { back: 'white', iron: false } : {}) });
    const top = bays.map((s, i): Light => i === 9 ? { u: at(s), w: 0.58, y: 7.3, t: 9.45, rise: 0.25, rail: true, bars: [2, 4] } : { u: at(s), ...pair, y: 7.9, t: 9.65, ...pane, ...(late && i === 10 ? { back: 'white', iron: false } : {}) });
    holed(f, -L / 2, L / 2, foot, EAVES, [street, middle, top], wall, detail);
    if (detail < 2) {
      // a low plinth between the doors; the small round light over the blind window; the corners
      kit.material = 'stone';
      let from = -L / 2; for (const o of [...street.filter((o) => o.y < -0.25), null]) { const to = o ? o.u - o.w - 0.24 : L / 2; if (to > from) f.block(from, to, foot, -0.45, 0, 0.07); if (o) from = o.u + o.w + 0.24; }
      if (late) for (const [m, r, d] of [['stone', 0.34, 0.05], ['dark', 0.2, 0.08]] as const) { kit.material = m; kit.fan(Array.from({ length: detail ? 8 : 14 }, (_, i, n = detail ? 8 : 14) => { const t = i / n * 2 * Math.PI; return f.at(at(40.4) + Math.cos(t) * r * 1.25, 6.4 + Math.sin(t) * r, d); }), f.out); }
      kit.material = 'stone'; f.block(-L / 2, -L / 2 + 1.25, foot, 10.6, 0, 0.12); f.block(-L / 2, -L / 2 + 1.35, foot, 1.9, 0.12, 0.3); if (late) f.block(L / 2 - 1.3, L / 2, foot, 10.6, 0, 0.1);
    }
  }
  // the lane behind: two rows, those below blind or barred; the lane climbs over the lower ones. Their number is a guess, their kind by the street view of 2026.
  {
    const f = facade(kit, N, (w + E) / 2, -1, 0), half = (w - E) / 2, mid = (w + E) / 2, foot = lowest(ground, [[N, w], [N, -15], [N, -30], [N, -45], [N, E]]), us = Array.from({ length: 17 }, (_, i) => (i - 8) * (2 * half - 3) / 17);
    holed(f, -half, half, foot, EAVES, [us.filter((u) => ground(N - 0.8, mid + u) < 4.7).map((u, i): Light => ({ u, w: 0.5, y: 5.2, t: 6.5, ...(i % 3 === 1 ? { back: 'dark', iron: true, bars: [5, 5] as const } : { back: 'white' }) })), us.map((u): Light => ({ u, w: 0.5, y: 8.3, t: 9.7, ...pane }))], wall, detail);
  }
  // the end askew: a door, a shuttered window by the corner, small barred windows over them
  {
    const len = Math.hypot(S - N, W - w), f = facade(kit, (S + N) / 2, (W + w) / 2, -(W - w) / len, (S - N) / len), at = (t: number) => len / 2 - t, foot = lowest(ground, [[N, w], [S, W], [-1, 2]]), small = { bars: [4, 4] as const, iron: true, back: 'dark' };
    const p = f.at(at(5.8), 0, 0.5), y = ground(p.x, p.z) + 0.04;
    holed(f, -len / 2, len / 2, foot, EAVES, [[{ u: at(5.8), w: 0.58, y, t: Math.max(2.3, y + 2), back: 'door' }, { u: at(2.9), w: 0.6, y: 0.35, t: 1.9, back: 'door' }], [8.6, 5.2].map((t) => ({ u: at(t), w: 0.45, y: 4.5, t: 5.6, ...small })), [8.6, 5.2].map((t) => ({ u: at(t), w: 0.45, y: 8.2, t: 9.5, ...small }))], wall, detail);
    if (detail < 2) { kit.material = 'stone'; f.block(len / 2 - 0.9, len / 2, foot, 10.6, 0, 0.12); f.block(len / 2 - 1, len / 2, foot, 1.9, 0.12, 0.3); ledge(f, -len / 2, len / 2 + 0.35, 10.6, 11.3, 0.35, detail); }
  }
  const e = facade(kit, (S + N) / 2, E, 0, -1), h = (S - N) / 2;
  holed(e, -h, h, lowest(ground, [[N, E], [S, E], [-1, E]]), EAVES, [], wall, detail);
  if (detail < 2) {
    kit.material = 'stone'; ledge(facade(kit, S, (W + E) / 2, 1, 0), -L / 2 - 0.35, L / 2, 10.6, 11.3, 0.35, detail); ledge(facade(kit, N, (w + E) / 2, -1, 0), -(w - E) / 2, (w - E) / 2, 10.7, 11.3, 0.35, detail);
    if (late) { kit.material = 'stone'; e.block(-h, -h + 1.3, lowest(ground, [[S, E]]), 10.6, 0, 0.1); }
  }
  // the roof: the ridge at both ends as the laser has it, before 1935 against the tower
  const hip = year >= 1935, a: P = [S + over, EAVES, W + 0.69], b: P = [N - over, EAVES, w + 0.36], end = hip ? E - over : E - 0.15, c: P = [N - over, EAVES, end], d: P = [S + over, EAVES, end], p: P = [axis, RIDGE, -4.6], q: P = [axis, RIDGE, hip ? -48.4 : end];
  kit.material = 'tile';
  quad(kit, a, d, q, p, v3(1, 1, 0)); quad(kit, b, c, q, p, v3(-1, 1, 0)); tri(kit, a, b, p, v3(0, 1, 1));
  if (hip) tri(kit, c, d, q, v3(0, 1, -1));
  else { kit.material = 'white'; tri(kit, d, c, q, v3(0, 0, -1)); }
  if (detail < 2) under(kit, [[a[0], a[2]], [b[0], b[2]], [c[0], c[2]], [d[0], d[2]]], EAVES - 0.02, 'stone');
  if (!detail) { kit.material = 'tile'; for (const [m, n] of [[p, q], [a, p], [b, p], ...(hip ? [[c, q], [d, q]] : [])]) kit.beam(v3(...m), v3(...n), 0.3, 0.2, UP, [true, true]); }
  if (hip) { kit.material = 'white'; kit.box(-1.6, -53.9, 11.5, 18.4, 0.42, 0.42); if (detail < 2) { kit.material = 'stone'; kit.box(-1.6, -53.9, 18.4, 18.62, 0.52, 0.52); } kit.material = 'white'; kit.box(4, -36, 12, 15.4, 0.3, 0.3); }
};

/**
 * The wing between the Cloister of Silence and the garden of the Manga: once the monks' ranges, later the Public Works. The end on the street, cut across the corner, can only
 * be younger than that street (1888); it stands already on the photograph after the fire of 1917. All else by the street view of 2025-26: a ground floor of ashlar, twelve bays with
 * round-headed windows under square ones, then a pavilion that comes forward. The rows of the pavilion and of the wall over the cloister are partly a guess.
 * x runs to the south, −z to the east, the garden; z = 0 is the wall over the cloister.
 */
export const publicWorks: Builder = (kit, _it, ground, detail) => {
  const N = -35.8, W = 0, G = -12.2, P0 = 19.2, S = 36, PG = -15.4, A = -8.1, RIDGE = -6.2, B = -31.6, BASE = 3.93, STRING = 7.5, EAVES = 17.25, RISE = 0.537;
  const walls = ['stone', 'white'], pair = { w: 0.62, bars: [2, 4] as const };
  const lower = (u: number): Light => ({ u, w: 0.66, y: 4.95, t: 6.9, bars: [2, 3] }), arched = (u: number): Light => ({ u, ...pair, y: 8.6, t: 10.45, rise: 0.62 }), upper = (u: number): Light => ({ u, ...pair, y: 12.6, t: 14.2, rise: 0.12 }), door = (u: number): Light => ({ u, w: 0.8, y: BASE, t: 7, back: 'door' });
  /** the mouldings that run round, and a pier at a corner */
  const dress = (f: Facade, half: number, foot: number, doors: readonly Light[] = []) => {
    if (detail === 2) return;
    kit.material = 'stone';
    let from = -half; for (const o of [...doors, null]) { const to = o ? o.u - o.w - 0.24 : half; if (to > from) f.block(from, to, foot, BASE + 0.5, 0, 0.12); if (o) from = o.u + o.w + 0.24; }
    ledge(f, -half, half, STRING, STRING + 0.6, 0.18, detail); ledge(f, -half, half, 15.65, 15.9, 0.1, detail); ledge(f, -half, half, 16.4, EAVES - 0.03, 0.5, detail);
  };
  const pier = (f: Facade, u: number, w: number, d: number, foot: number) => {
    if (detail === 2) return;
    kit.material = 'stone'; f.block(u - w - 0.12, u + w + 0.12, foot, STRING, 0, d + 0.14); f.block(u - w - 0.2, u + w + 0.2, STRING, STRING + 0.62, 0, d + 0.24);
    f.block(u - w, u + w, STRING + 0.62, 15, 0, d); if (!detail) { f.block(u - w - 0.08, u + w + 0.08, 8.12, 8.5, 0, d + 0.07); f.block(u - w - 0.06, u + w + 0.06, 14.72, 14.82, 0, d + 0.06); }
    f.block(u - w - 0.1, u + w + 0.1, 15, 15.3, 0, d + 0.12); f.block(u - w, u + w, 15.3, 16.4, 0, d); f.block(u - w - 0.16, u + w + 0.16, 16.4, EAVES - 0.03, 0, d + 0.42);
  };
  // the garden: twelve bays, a door in the first and in the last
  {
    const f = facade(kit, (B + P0) / 2, G, 0, -1), half = (P0 - B) / 2, foot = lowest(ground, [[B, G], [-15, G], [0, G], [P0, G]]), us = Array.from({ length: 12 }, (_, k) => -half + 2 + k * 4.27), row = us.map((u, i) => i % 11 ? lower(u) : door(u));
    holed(f, -half, half, foot, EAVES, [row, us.map(arched), us.map(upper)], walls, detail);
    dress(f, half, foot, [row[0], row[11]]); pier(f, half - 0.5, 0.4, 0.16, foot);
  }
  // the pavilion: five bays, below them only those the terrace leaves free
  {
    const f = facade(kit, (P0 + S) / 2, PG, 0, -1), half = (S - P0) / 2, foot = lowest(ground, [[P0, PG], [28, PG], [S, PG]]), us = Array.from({ length: 5 }, (_, k) => (k - 2) * 3.3), free = (o: Light) => { const p = f.at(o.u, 0, 0.6); return Math.max(ground(p.x, p.z), p.x > 24 ? 8.2 : 0) < o.y - 0.1; };
    const rows = [us.map(lower).filter(free), us.map(arched).filter(free), us.map(upper).filter(free)];
    holed(f, -half, half, foot, EAVES, rows, rows[0].length ? walls : ['white'], detail); dress(f, half, foot); for (const s of [-1, 1]) pier(f, s * (half - 0.6), 0.45, 0.16, foot);
    const side = facade(kit, P0, (PG + G) / 2, -1, 0), deep = (G - PG) / 2; kit.material = 'stone'; side.panel(-deep, deep, foot, STRING, 0); kit.material = 'white'; side.panel(-deep, deep, STRING, EAVES, 0); dress(side, deep, foot); pier(side, -deep + 0.6, 0.45, 0.16, foot);
    const south = facade(kit, S, (PG + W) / 2, 1, 0), long = (W - PG) / 2, low = lowest(ground, [[S, PG], [S, -8], [S, W]]); kit.material = 'white'; south.panel(-long, long, low, EAVES, 0); dress(south, long, low);
  }
  // over the walks of the cloister, between the refectory and the hall of the relics
  {
    const f = facade(kit, (N + S) / 2, W, 0, 1), half = (S - N) / 2;
    holed(f, -half, half, -1, EAVES, [Array.from({ length: 7 }, (_, k) => upper(-16 + k * 4.27 - (N + S) / 2))], ['white'], detail);
    if (detail < 2) { ledge(f, -half, half + 0.5, 16.4, EAVES - 0.03, 0.4, detail); ledge(f, half, half + 0.18, STRING, STRING + 0.6, 0.02, detail); }
  }
  // the street: two bays beside the corner
  {
    const f = facade(kit, N, (W + A) / 2, -1, 0), half = (W - A) / 2, foot = lowest(ground, [[N, W], [N, A]]), us = [-1.7, 1.9];
    holed(f, -half, half, foot, EAVES, [us.map((u): Light => ({ ...lower(u), w: 0.6, y: 4.6, iron: true, back: 'dark', bars: [5, 8] })), us.map(arched), us.map(upper)], walls, detail);
    dress(f, half, foot); pier(f, -half + 0.45, 0.4, 0.16, foot); pier(f, half - 0.52, 0.3, 0.16, foot);
  }
  // the corner cut across: the door, the window with its balcony, one more, between two piers under a low gable; the round shield in the frieze
  {
    const len = Math.hypot(B - N, G - A), f = facade(kit, (N + B) / 2, (A + G) / 2, (G - A) / len, (N - B) / len), half = len / 2, foot = lowest(ground, [[N, A], [B, G]]), gate: Light = { u: 0, w: 1.12, y: BASE, t: 7.05, back: 'door' };
    holed(f, -half, half, foot, EAVES, [[gate], [{ u: 0, w: 1, y: 8.45, t: 10.6, rise: 1, rail: true, bars: [4, 4] }], [{ u: 0, w: 0.95, y: 12.4, t: 14.1, rise: 0.22, bars: [4, 4] }]], walls, detail);
    dress(f, half, foot, [gate]); for (const s of [-1, 1]) pier(f, s * (half - 0.72), 0.5, 0.34, foot);
    kit.material = 'stone'; shaped(f, 0, [[half + 0.5, EAVES - 0.03], [0, EAVES + 1.25]], -2.6, 0.52);
    if (detail < 2) {
      const n = detail ? 10 : 20, disc = (m: string, r: number, d: number) => { kit.material = m; kit.fan(Array.from({ length: n }, (_, i) => { const t = i / n * 2 * Math.PI; return f.at(Math.cos(t) * r, 15.62 + Math.sin(t) * r, d); }), f.out); };
      f.block(-0.72, 0.72, 14.98, 16.3, 0, 0.12);
      disc('stone', 0.66, 0.2); disc('stoneOld', 0.52, 0.22);
      if (!detail) { kit.material = 'stone'; kit.fan([[-0.3, 0.32], [-0.3, -0.08], [-0.18, -0.3], [0, -0.42], [0.18, -0.3], [0.3, -0.08], [0.3, 0.32]].map(([u, y]) => f.at(u, 15.64 + y, 0.28)), f.out); }
    }
  }
  // the roof of the wing runs into that of the pavilion along its hip
  const o = 0.6, w: number = W + o, g = G - o, top = EAVES + RISE * (w - RIDGE), T: P = [-29, top, RIDGE], nw: P = [N - o, EAVES, w], ac: P = [N - o, EAVES, A - 0.25], bc: P = [B + 0.25, EAVES, g], x0 = P0 - o, x1 = S + o, pg = PG - o, mid = (w + pg) / 2, high = EAVES + RISE * (w - mid), in0 = x0 + 5, in1 = x1 - 8.3;
  const meet: P = [x0 + 5 * (w - RIDGE) / (w - mid), top, RIDGE], X: P = [in0, high, mid], Y: P = [in1, high, mid];
  kit.material = 'tile';
  quad(kit, nw, [x0, EAVES, w], meet, T, v3(0, 1, 1)); quad(kit, bc, [x0, EAVES, g], meet, T, v3(0, 1, -1)); tri(kit, nw, ac, T, v3(-1, 1, 0)); tri(kit, ac, bc, T, v3(-1, 1, -1));
  const q: P[] = [[x0, EAVES, w], [x1, EAVES, w], [x1, EAVES, pg], [x0, EAVES, pg]];
  quad(kit, q[0], q[1], Y, X, v3(0, 1, 1)); quad(kit, q[3], q[2], Y, X, v3(0, 1, -1)); tri(kit, q[1], q[2], Y, v3(1, 1, 0)); tri(kit, q[0], q[3], X, v3(-1, 1, 0));
  if (detail < 2) { under(kit, [[nw[0], w], [ac[0], ac[2]], [bc[0], g], [x0, g], [x0, w]], EAVES - 0.02, 'stone'); under(kit, [[x0, w], [x0, pg], [x1, pg], [x1, w]], EAVES - 0.02, 'stone'); }
  if (!detail) for (const [m, n] of [[T, meet], [nw, T], [ac, T], [bc, T], [X, Y], [q[1], Y], [q[2], Y], [q[3], X]]) kit.beam(v3(...m), v3(...n), 0.3, 0.2, UP, [true, true]);
};

/** Where the walls stand, in each record's own frame: what a walker cannot pass. */
export const barnOutline = (year: number): [number, number][] => { const e = year < 1935 ? -57.8 : -55; return [[5.9, 4.2], [-7.6, -0.3], [-7.6, e], [5.9, e]]; };
export const worksOutline: [number, number][] = [[-35.8, 0], [36, 0], [36, -15.4], [19.2, -15.4], [19.2, -12.2], [-31.6, -12.2], [-35.8, -8.1]];

export const CRUZ_HOUSES = { santaCruzWorks: publicWorks } satisfies Record<string, Builder>;
