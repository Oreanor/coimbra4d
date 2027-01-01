import * as THREE from 'three';
import type { Builder } from '../build.ts';
import { facade, v3 } from './modernParts.ts';
import { band, bar, glazed, mass, sheet, sideOf, UP, wound, type P2 } from './eastParts.ts';

// The town's stadium of 1949 in Calhabé as it stood about 1960, before the one of 2003 (stadiumCity.ts).
//   KNOWN: pitch, kerbs, front walls, the five bays of the east stand and the piece round its north corner, the covered west stand, entrance and pool: measured on
//     two air photographs of the 1960s-70s whose cameras were worked out (to about 1-2 m). On the plan of 1960 the west stand, the three small buildings and the entrance are drawn.
//   KNOWN to be later and left out: seats on the south and north curves, towers of lights, the sports hall, the two smaller pools.
//   GUESS: that the west stand had its roof in 1960 (it is not there about 1956, and there in 1963-64); its back; the cabin on the east stand, last seen about 1956.
// Dossier: sites/coimbra-timeline/dossiers/year-1960/stadium.md.

const AT = [1528, 545] as const, own = (x: number, z: number): P2 => [AT[0] - x, AT[1] - z];
/** The front wall round the track: straight sides A from the middle line, between ZN and ZS; the ends are half ellipses, B deep. Everything else lies `o` metres outside it. */
const CX = 1528, A = 47.7, B = 28.4, ZN = 592.3, ZS = 703;
type Stop = { side: 1 | -1; z: number } | { end: 'n' | 's'; a: number };
const east = (z: number): Stop => ({ side: 1, z }), west = (z: number): Stop => ({ side: -1, z });
/** An end, its angle from the east round to the west. */
const bend = (end: 'n' | 's', a0: number, a1: number, n: number): Stop[] => Array.from({ length: n + 1 }, (_, i) => ({ end, a: a0 + (a1 - a0) * i / n }));
const spot = (s: Stop, o: number): P2 => 'side' in s ? own(CX + s.side * (A + o), s.z) : own(CX + Math.cos(s.a * Math.PI / 180) * (A + o), s.end === 'n' ? ZN - Math.sin(s.a * Math.PI / 180) * (B + o) : ZS + Math.sin(s.a * Math.PI / 180) * (B + o));

/** How far a place of the map lies outside the front wall (less than 0: inside it). */
export function outside(x: number, z: number) {
  const dx = Math.abs(x - CX), dz = z < ZN ? ZN - z : z > ZS ? z - ZS : 0; if (!dz) return dx - A;
  let lo = -B + 0.01, hi = 400; for (let i = 0; i < 40; i++) { const o = (lo + hi) / 2; if ((dx / (A + o)) ** 2 + (dz / (B + o)) ** 2 > 1) lo = o; else hi = o; }
  return lo;
}
/** The land of the field: cut level into the slope in 1946-49, from its edge it runs out to what was there before. */
export const landOf1949 = (x: number, z: number, before: number) => { const t = Math.min(1, Math.max(0, outside(x, z) / 14.5)); return 42.1 + (before - 42.1) * t; };

const ROW = 0.78, RISE = 0.26, FIRST = 1.5, LOW = 0.7;
const E_ROWS = 17, W_ROWS = 26, W0 = 594, W1 = 700, BACK = FIRST + W_ROWS * 0.79, REAR = 30;
const ROOF = { tip: 11.4, high: 15.3, back: 30.7, low: 10.8 }, roofAt = (o: number) => ROOF.high - (o - ROOF.tip) * (ROOF.high - ROOF.low) / (ROOF.back - ROOF.tip);
/** the stairs between the bays (on the map, z) */
const E_STAIRS = [594.1, 615, 635.9, 656.5, 677.9, 697.1], W_STAIRS = [W0 + 0.7, 617, 640.5, 652.5, 677, W1 - 0.7];
/** the way the players come out, between the two middle stairs of the west stand, and how many rows it takes */
const WAY = [641.3, 651.7] as const, WAY_ROWS = 8;
/** the gap in the south bank, over against the roundabout */
const GAP = [77, 94] as const;

type Height = number | ((p: P2) => number);
const high = (y: Height, p: P2) => typeof y === 'number' ? y : y(p);

export const oldStadium: Builder = (kit, _it, ground, detail) => {
  const near = detail === 0, far = detail === 2, fine = [3, 2, 1][detail];
  const at = (s: Stop, o: number, y: Height) => { const p = spot(s, o); return v3(p[0], high(y, p), p[1]); };
  const land = (drop: number) => (p: P2) => ground(...p) + drop;
  /** a strip of the ring from one distance to another, seen from above, from the field or from without */
  const strip = (line: readonly Stop[], o0: number, y0: Height, o1: number, y1: Height, matter: string, face: 'up' | 'in' | 'out' | 'down') => {
    kit.material = matter;
    for (let i = 0; i + 1 < line.length; i++) {
      const [s, t] = [line[i], line[i + 1]], inward = at(s, 0, 0).add(at(t, 0, 0)).sub(at(s, 1, 0)).sub(at(t, 1, 0));
      kit.quad(at(s, o0, y0), at(t, o0, y0), at(t, o1, y1), at(s, o1, y1), face === 'up' ? UP : face === 'down' ? v3(0, -1, 0) : face === 'in' ? inward : inward.negate());
    }
  };
  /** what shows where a stand or a bank is cut off: its outline at one place of the ring */
  const cut = (s: Stop, line: readonly P2[], matter: string, out: THREE.Vector3) => { kit.material = matter; for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(line.map(([o, y]) => new THREE.Vector2(o, y)), [])) kit.tri(at(s, ...line[a]), at(s, ...line[b]), at(s, ...line[c]), out); };
  /** the height of row k of `all` where the rows are drawn as one slope */
  const slope = (k: number, all: number) => LOW + k * RISE * (all - 1) / all;
  const tiers = (line: readonly Stop[], from: number, to: number, run: number, all: number) => {
    const o = (k: number) => FIRST + k * run, y = (k: number) => LOW + (k - 1) * RISE;
    if (!near) { const m = far ? 1 : Math.max(1, Math.round((to - from) / 4)); for (let i = 0; i < m; i++) { const a = from + (to - from) * i / m, b = from + (to - from) * (i + 1) / m; strip(line, o(a), slope(a, all), o(b), slope(b, all), i % 2 ? 'limeAsh' : 'concrete', 'up'); } if (!from) strip(line, FIRST, 0, FIRST, LOW, 'limeSmoke', 'in'); return; }
    for (let k = from; k < to; k++) { strip(line, o(k), k ? y(k) : 0.05, o(k), y(k + 1), 'limeSmoke', 'in'); strip(line, o(k), y(k + 1), o(k + 1), y(k + 1), 'concrete', 'up'); }
  };
  /** the outline of a stand from its foot up over its rows */
  const rows = (n: number, run: number, all: number): P2[] => near ? Array.from({ length: n }, (_, k): P2[] => [[FIRST + k * run, LOW + k * RISE], [FIRST + (k + 1) * run, LOW + k * RISE]]).flat() : [[FIRST, LOW], [FIRST + n * run, slope(n, all)]];
  const stair = (side: 1 | -1, z: number, n: number, run: number, from = 0) => { // a step between every two rows, a little lighter than they
    if (far) return; kit.material = 'limeOld';
    if (!near) { const q = (dz: number, k: number) => at({ side, z: z + dz }, FIRST + k * run, LOW + k * RISE + 0.1); kit.quad(q(-0.6, from), q(0.6, from), q(0.6, n), q(-0.6, n), UP); return; }
    const step = (o: number, y0: number, y1: number, half: number) => { const p = spot({ side, z }, o); kit.box(p[0], p[1], y0, y1, half, 0.6, [false, true]); };
    step(FIRST - 0.15, 0.05, 0.4, 0.15); for (let k = from; k + 1 < n; k++) step(FIRST + (k + 0.75) * run, LOW + k * RISE - 0.02, LOW + (k + 0.5) * RISE, run / 4);
  };

  // ── the field: bare earth, the running track, the grass between ──────────────────────
  const bendN = (a0: number, a1: number) => bend('n', a0, a1, Math.max(1, Math.round(Math.abs(a1 - a0) / 10 * fine / 3 * 1.5))), bendS = (a0: number, a1: number) => bend('s', a0, a1, Math.max(1, Math.round(Math.abs(a1 - a0) / 10 * fine / 3 * 1.5)));
  const round = (o: number): P2[] => wound([...bendN(0, 180), ...bendS(180, 0)].map((s) => spot(s, o)));
  kit.material = 'earth'; sheet(kit, round(0), 0.02); // (its colours off the slide portugal-371)
  kit.material = 'pathSand'; sheet(kit, round(-7.6), 0.05);
  const plate = (x0: number, z0: number, x1: number, z1: number, y: number, matter: string) => { kit.material = matter; const [a, b] = [own(x0, z0), own(x1, z1)], [l, r, n, s] = [Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1])]; kit.quad(v3(l, y, n), v3(r, y, n), v3(r, y, s), v3(l, y, s), UP); };
  const [GX, PN, PS] = [1531.5, 596.4, 699.1]; plate(1495.4, 590.7, 1567.6, 707.4, 0.09, 'leaf');
  if (near) { kit.material = 'kerb'; const a = round(-7.6), b = round(-7.75); for (let i = 0; i < a.length; i++) { const j = (i + 1) % a.length, p = (q: P2, y: number) => v3(q[0], y, q[1]); kit.quad(p(a[i], 0.1), p(a[j], 0.1), p(b[j], 0.1), p(b[i], 0.1), UP); } }
  if (!far) {
    const t = 0.07, line = (x0: number, z0: number, x1: number, z1: number) => plate(Math.min(x0, x1) - t, Math.min(z0, z1) - t, Math.max(x0, x1) + t, Math.max(z0, z1) + t, 0.12, 'white'), X = 33, c = (PN + PS) / 2;
    const box = (z: number, s: 1 | -1, half: number, deep: number) => { line(GX - half, z, GX - half, z + s * deep); line(GX + half, z, GX + half, z + s * deep); line(GX - half, z + s * deep, GX + half, z + s * deep); };
    line(GX - X, PN, GX + X, PN); line(GX - X, PS, GX + X, PS); line(GX - X, PN, GX - X, PS); line(GX + X, PN, GX + X, PS); line(GX - X, c, GX + X, c); box(PN, 1, 20.15, 16.5); box(PS, -1, 20.15, 16.5);
    if (near) {
      box(PN, 1, 9.15, 5.5); box(PS, -1, 9.15, 5.5); kit.material = 'white'; const [mx, mz] = own(GX, c), p = (k: number, r: number) => v3(mx + Math.cos(k / 24 * Math.PI * 2) * r, 0.12, mz + Math.sin(k / 24 * Math.PI * 2) * r); for (let i = 0; i < 24; i++) kit.quad(p(i, 9.08), p(i + 1, 9.08), p(i + 1, 9.22), p(i, 9.22), UP);
      for (const z of [PN, PS]) { const g = (dx: number, y: number) => { const q = own(GX + dx, z); return v3(q[0], y, q[1]); }; bar(kit, g(-3.66, 0), g(-3.66, 2.44), 0.06, 5); bar(kit, g(3.66, 0), g(3.66, 2.44), 0.06, 5); bar(kit, g(-3.72, 2.44), g(3.72, 2.44), 0.06, 5); }
    }
  }

  // ── the low wall round the track with its white railing ─────────────────────────────
  const southE: Stop[] = [east(E_STAIRS[5] + 0.6), ...bendS(0, GAP[0])], southW: Stop[] = [...bendS(GAP[1], 180), west(W1)], northern: Stop[] = [...bendN(30, 180), west(W0)];
  const eastern: Stop[] = [east(E_STAIRS[5] + 0.6), ...bendN(0, 30)], western: Stop[] = [west(W0), west(W1)], lines = [eastern, northern, western, southE, southW];
  for (const line of lines) {
    strip(line, 0, -0.5, 0, 0.5, 'white', 'in'); strip(line, 0, 0.5, 0.25, 0.5, 'white', 'up'); strip(line, 0.25, 0.1, 0.25, 0.5, 'white', 'out'); strip(line, 0.25, 0.1, FIRST, 0.1, 'concrete', 'up');
    if (!near) continue;
    kit.material = 'ironWhite';
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = [at(line[i], 0.12, 0), at(line[i + 1], 0.12, 0)], up = (p: THREE.Vector3, y: number) => p.clone().setY(y), n = Math.max(1, Math.round(a.distanceTo(b) / 1.5));
      for (const y of [0.85, 1.25]) bar(kit, up(a, y), up(b, y), 0.03, 4); for (let k = 0; k < n; k++) { const p = a.clone().lerp(b, k / n); bar(kit, up(p, 0.5), up(p, 1.25), 0.03, 4); }
    }
  }

  // ── the open stand to the east and round its north corner ─────────────────────────────
  const E_TOP = LOW + (E_ROWS - 1) * RISE, E_BACK = FIRST + E_ROWS * ROW;
  tiers(eastern, 0, E_ROWS, ROW, E_ROWS); for (const z of E_STAIRS) stair(1, z, E_ROWS, ROW);
  strip(eastern, E_BACK, E_TOP, E_BACK + 1, E_TOP, 'concrete', 'up'); strip(eastern, E_BACK + 1, E_TOP - 1.3, E_BACK + 1, E_TOP, 'limeDark', 'out');
  strip(eastern, E_BACK + 1, E_TOP - 1.2, E_BACK + 2.4, E_TOP - 1.3, 'earth', 'up'); strip(eastern, E_BACK + 2.4, E_TOP - 1.3, 22.5, land(-0.3), 'lawn', 'up');
  const low = (s: Stop, o: number) => ground(...spot(s, o)) - 0.8;
  for (const [s, out] of [[eastern[0], own(0, 1)], [eastern[eastern.length - 1], own(-0.6, -1)]] as const) {
    const o = own(0, 0), v = v3(out[0] - o[0], 0, out[1] - o[1]), y = Math.min(-0.5, low(s, 8), low(s, E_BACK)); cut(s, [[FIRST, y], ...rows(E_ROWS, ROW, E_ROWS), [E_BACK + 1, E_TOP], [E_BACK + 1, y]], 'limeSmoke', v);
    cut(s, [[E_BACK + 1, y], [E_BACK + 1, E_TOP - 1.2], [E_BACK + 2.4, E_TOP - 1.3], [22.5, ground(...spot(s, 22.5)) - 0.3], [22.5, Math.min(y, ground(...spot(s, 22.5)) - 0.8)]], 'lawn', v);
  }
  { // the little covered box on the edge of its middle bay, seen about 1956
    const [x0, z0] = own(CX + A + E_BACK + 1.4, 652.2), [x1, z1] = own(CX + A + E_BACK - 1.5, 640.2), y = E_TOP - RISE * 2, top = E_TOP + 2.3, m = (x0 + x1) / 2, h = (x1 - x0) / 2, c = (z0 + z1) / 2, d = Math.abs(z1 - z0) / 2;
    kit.material = 'timberPale'; kit.box(x0 + 0.06, c, y, top, 0.06, d, [false, true]); for (const s of [-1, 1]) kit.box(m, c + s * (d - 0.06), y, top, h, 0.06, [false, true]);
    kit.material = 'limeAsh'; kit.quad(v3(x0 - 0.3, top, c - d - 0.3), v3(x0 - 0.3, top, c + d + 0.3), v3(x1 + 0.5, top + 0.35, c + d + 0.3), v3(x1 + 0.5, top + 0.35, c - d - 0.3), UP); kit.quad(v3(x0 - 0.3, top - 0.1, c - d - 0.3), v3(x0 - 0.3, top - 0.1, c + d + 0.3), v3(x1 + 0.5, top + 0.25, c + d + 0.3), v3(x1 + 0.5, top + 0.25, c - d - 0.3), v3(0, -1, 0));
    kit.quad(v3(x1 + 0.5, top + 0.2, c - d - 0.3), v3(x1 + 0.5, top + 0.2, c + d + 0.3), v3(x1 + 0.5, top + 0.35, c + d + 0.3), v3(x1 + 0.5, top + 0.35, c - d - 0.3), v3(1, 0, 0)); kit.quad(v3(x0 - 0.3, top - 0.1, c - d - 0.3), v3(x0 - 0.3, top - 0.1, c + d + 0.3), v3(x0 - 0.3, top, c + d + 0.3), v3(x0 - 0.3, top, c - d - 0.3), v3(-1, 0, 0));
    if (!far) { kit.material = 'timberPale'; kit.box(x1 - 0.05, c, y, y + 1, 0.05, d, [false, true]); for (let i = 0; i < 4; i++) kit.box(x1 - 0.06, c - d + 0.08 + (2 * d - 0.16) * i / 3, y, top + 0.2, 0.06, 0.06, [false, true]); }
  }

  // ── the banks of earth: north, where the field is cut into the slope, and south, where the crowd stood on the grass ───────
  if (far) strip(northern, FIRST, 0.1, 3.3, 0.8, 'concrete', 'up'); else { strip(northern, FIRST, 0.1, FIRST, 0.45, 'limeSmoke', 'in'); strip(northern, FIRST, 0.45, 2.4, 0.45, 'concrete', 'up'); strip(northern, 2.4, 0.45, 2.4, 0.8, 'limeSmoke', 'in'); strip(northern, 2.4, 0.8, 3.3, 0.8, 'concrete', 'up'); }
  strip(northern, 3.3, 0.8, 14.8, land(0.06), 'lawn', 'up'); strip(northern, 14.8, land(-0.6), 14.8, land(0.06), 'lawn', 'out');
  const CREST = 4, TOE = 24;
  for (const line of [southE, southW]) {
    strip(line, FIRST, 0.1, FIRST, 0.45, 'limeSmoke', 'in'); strip(line, FIRST, 0.45, 2.6, 0.5, 'earth', 'up'); strip(line, 2.6, 0.5, 8.6, 2.15, 'lawn', 'up'); strip(line, 8.6, 2.15, 14.8, CREST, 'lawn', 'up'); strip(line, 14.8, CREST, 16.4, CREST, 'earth', 'up'); strip(line, 16.4, CREST, TOE, land(-0.3), 'lawn', 'up');
  }
  const profile = (s: Stop): P2[] => { const g = ground(...spot(s, TOE)) - 0.3, y = Math.min(-0.5, g) - 0.6; return [[0, y], [0, 0.5], [FIRST, 0.5], [2.6, 0.5], [8.6, 2.15], [14.8, CREST], [16.4, CREST], [TOE, g], [TOE, y]]; };
  // the gap: a wall on either side, following the bank, and a way down to the gate
  const sides = [{ end: 's', a: GAP[0] } as Stop, { end: 's', a: GAP[1] } as Stop] as const, way: Stop[] = bend('s', GAP[0], GAP[1], far ? 1 : 3);
  for (const [i, s] of sides.entries()) {
    const dir = i ? 1 : -1, line = profile(s), over = line.map(([o, y], k): P2 => k === 0 || k === line.length - 1 ? [o, y] : [o, y + (far ? 0 : 0.35)]); // (own x grows to the west)
    cut(s, over, 'limeAsh', v3(-dir, 0, 0)); if (!far) { const t: Stop = { end: 's', a: GAP[i] + dir * 0.35 }; cut(t, over, 'limeAsh', v3(dir, 0, 0)); kit.material = 'limeAsh'; for (let k = 1; k + 2 < over.length; k++) kit.quad(at(s, ...over[k]), at(s, ...over[k + 1]), at(t, ...over[k + 1]), at(t, ...over[k]), UP); }
  }
  strip(way, 0, 0.03, 6, 0.03, 'earth', 'up'); strip(way, 6, 0.03, TOE, land(0.06), 'earth', 'up'); strip(way, 0, 0.03, 0, -0.5, 'white', 'in');
  if (!far) {
    const g = [at(sides[0], TOE - 1, 0), at(sides[1], TOE - 1, 0)], y = Math.max(ground(g[0].x, g[0].z), ground(g[1].x, g[1].z)), c = g[0].clone().add(g[1]).multiplyScalar(0.5), half = g[0].distanceTo(g[1]) / 2;
    kit.material = 'limeAsh'; for (const s of [-1, 1]) for (const u of [1, 0.34]) kit.box(c.x + s * half * u, c.z, y - 1.2, y + 2.7, 0.35, 0.35, [false, false]);
    kit.material = 'iron'; for (const [u0, u1] of [[-1, -0.34], [-0.34, 0.34], [0.34, 1]]) { const [a, b] = [c.x + half * u0 + 0.35, c.x + half * u1 - 0.35]; for (const h of [0.15, 2.2]) kit.box((a + b) / 2, c.z, y + h, y + h + 0.06, (b - a) / 2, 0.03); if (near) { const n = Math.round((b - a) / 0.3); for (let k = 0; k <= n; k++) kit.box(a + (b - a) * k / n, c.z, y + 0.15, y + 2.25, 0.015, 0.015, [false, false]); } }
  }

  // ── the covered stand to the west ─────────────────────────────────────────
  const W_TOP = LOW + (W_ROWS - 1) * RISE, run = 0.79, wayEnd = FIRST + WAY_ROWS * run, wayTop = near ? LOW + (WAY_ROWS - 1) * RISE : slope(WAY_ROWS, W_ROWS);
  tiers([west(W0), west(WAY[0])], 0, WAY_ROWS, run, W_ROWS); tiers([west(WAY[1]), west(W1)], 0, WAY_ROWS, run, W_ROWS); tiers(western, WAY_ROWS, W_ROWS, run, W_ROWS); for (const z of W_STAIRS) stair(-1, z, W_ROWS, run);
  const mouth = [west(WAY[0]), west(WAY[1])]; strip(mouth, FIRST, 0.1, wayEnd, 0.1, 'concrete', 'up'); strip(mouth, wayEnd, 0.1, wayEnd, wayTop, 'dark', 'in'); strip(mouth, wayEnd - 0.05, wayTop - 0.5, wayEnd - 0.05, wayTop + 0.02, 'limeAsh', 'in'); strip(mouth, wayEnd - 0.05, wayTop + 0.02, wayEnd + 0.02, wayTop + 0.02, 'limeAsh', 'up');
  for (const [i, s] of mouth.entries()) cut(s, [[FIRST, 0.1], ...rows(WAY_ROWS, run, W_ROWS), [wayEnd, 0.1]], 'limeAsh', v3(0, 0, i ? 1 : -1)); // (own z grows to the north)
  // the gallery under the roof: a parapet before it, its back wall
  const street = Math.min(...[W0, 620, 647, 674, W1].map((z) => ground(...spot(west(z), REAR))), -0.4) - 1;
  strip(western, BACK, W_TOP, REAR, W_TOP, 'concrete', 'up'); strip(western, BACK, W_TOP, BACK, W_TOP + 1, 'limeAsh', 'in'); if (far) { strip(western, BACK, W_TOP, BACK, W_TOP + 1, 'limeAsh', 'out'); strip(western, REAR, W_TOP, REAR, W_TOP + 1.1, 'limeAsh', 'in'); } else { strip(western, BACK, W_TOP + 1, BACK + 0.15, W_TOP + 1, 'limeAsh', 'up'); strip(western, BACK + 0.15, W_TOP, BACK + 0.15, W_TOP + 1, 'limeAsh', 'out'); strip(western, REAR - 0.2, W_TOP, REAR - 0.2, W_TOP + 1.1, 'limeAsh', 'in'); strip(western, REAR - 0.2, W_TOP + 1.1, REAR, W_TOP + 1.1, 'limeAsh', 'up'); }
  const BAYS = 20, rib = (i: number) => W0 + 0.35 + (W1 - W0 - 0.7) * i / BAYS;
  { const { f, half } = sideOf(kit, spot(west(W0), REAR), spot(west(W1), REAR)), out = f.out.x > 0 ? f : sideOf(kit, spot(west(W1), REAR), spot(west(W0), REAR)).f; kit.material = 'plaster'; out.panel(-half, half, street, W_TOP + 1.1, 0);
    if (!far) { kit.material = 'limeAsh'; for (let i = 0; i <= BAYS; i++) { const u = -half + 0.35 + (2 * half - 0.7) * i / BAYS; out.block(u - 0.3, u + 0.3, street, W_TOP + 1.1, 0, 0.3); } out.block(-half, half, W_TOP - 0.15, W_TOP + 0.1, 0, 0.12); for (const k of [4.5, 9.5, 15.5]) { const u = -half + 0.35 + (2 * half - 0.7) * k / BAYS, o = out.at(u, 0, 1), y = ground(o.x, o.z); kit.material = 'door'; out.panel(u - 1.3, u + 1.3, y - 0.3, y + 2.6, 0.04); } } }
  for (const [z, dir] of [[W0, 1], [W1, -1]] as const) { const s = west(z), y = Math.min(street, low(s, 12)); cut(s, [[0.25, y], [0.25, 0.1], [FIRST, 0.1], ...rows(W_ROWS, run, W_ROWS), [BACK, W_TOP + 1], [BACK + 1.9, W_TOP + 1], [BACK + 1.9, roofAt(BACK + 1.9) - 0.1], [REAR, roofAt(REAR) - 0.1], [REAR, y]], 'plaster', v3(0, 0, dir)); cut(west(z + (far ? 0 : dir * 0.2)), [[BACK, W_TOP], [BACK, W_TOP + 1], [BACK + 1.9, W_TOP + 1], [BACK + 1.9, roofAt(BACK + 1.9) - 0.1], [REAR, roofAt(REAR) - 0.1], [REAR, W_TOP]], 'plaster', v3(0, 0, -dir)); const o = BACK + 1.9, w = far ? 0 : 0.2, edge = [s, west(z + dir * w)]; if (w) { strip(edge, BACK, W_TOP + 1, o, W_TOP + 1, 'plaster', 'up'); strip(edge, o, W_TOP + 1, o, roofAt(o) - 0.1, 'plaster', 'in'); strip(edge, REAR, W_TOP, REAR, roofAt(REAR) - 0.1, 'plaster', 'out'); } }
  // its roof rises towards the field on ribs of concrete that grow out of posts behind the gallery's parapet and bend over (photograph of 1963-64)
  const span = [west(W0 - 0.4), west(W1 + 0.4)], T = 0.2; strip(span, ROOF.tip, ROOF.high, ROOF.back, ROOF.low, 'limeAsh', 'up'); strip(span, ROOF.tip, ROOF.high - T, ROOF.back, ROOF.low - T, 'limeSmoke', 'down'); strip(span, ROOF.tip, ROOF.high - T - 0.15, ROOF.tip, ROOF.high, 'white', 'in'); strip(span, ROOF.back, ROOF.low - T, ROOF.back, ROOF.low, 'white', 'out');
  for (const [s, dir] of [[span[0], 1], [span[1], -1]] as const) cut(s, [[ROOF.tip, ROOF.high - T], [ROOF.tip, ROOF.high], [ROOF.back, ROOF.low], [ROOF.back, ROOF.low - T]], 'white', v3(0, 0, dir));
  if (!far) {
    const c0 = BACK + 0.5, c1 = BACK + 1.9, inner: P2[] = near ? [[c0, W_TOP], [c0 - 0.1, 8.9], [c0 - 0.9, 10.6], [c0 - 2.5, 12], [c0 - 5, 13.15], [c0 - 8, 14.1], [ROOF.tip + 0.3, ROOF.high - T - 0.3]] : [[c0, W_TOP], [c0 - 0.9, 10.6], [c0 - 5, 13.15], [ROOF.tip + 0.3, ROOF.high - T - 0.3]], line: P2[] = [...inner, [ROOF.tip + 0.3, ROOF.high - T], [c1, roofAt(c1) - T], [c1, W_TOP]];
    for (let i = 0; i <= BAYS; i++) {
      const z = rib(i), h = 0.17, [s, t] = [west(z - h), west(z + h)]; cut(s, line, 'limeGrey', v3(0, 0, 1)); cut(t, line, 'limeGrey', v3(0, 0, -1)); kit.material = 'limeGrey'; for (let k = 0; k + 1 < inner.length; k++) { const [p, q] = [inner[k], inner[k + 1]]; kit.quad(at(s, ...p), at(t, ...p), at(t, ...q), at(s, ...q), v3(1, k ? -1 : 0, 0).multiply(v3(at(west(z), 0, 0).x > at(west(z), 1, 0).x ? 1 : -1, 1, 1))); }
      kit.quad(at(s, c1, W_TOP), at(t, c1, W_TOP), at(t, c1, roofAt(c1) - T), at(s, c1, roofAt(c1) - T), v3(at(west(z), 1, 0).x - at(west(z), 0, 0).x, 0, 0));
    }
  }
  { // the long box for the press before the middle ribs
    const [z0, z1, o0, o1, y0, y1] = [635, 658.5, BACK - 2.2, BACK + 0.3, W_TOP - 0.7, W_TOP + 2.2], line = [west(z0), west(z1)], { f, half } = sideOf(kit, spot(west(z1), o0), spot(west(z0), o0)), g = f.out.x < 0 === (spot(west(z0), 0)[0] < spot(west(z0), 1)[0]) ? f : sideOf(kit, spot(west(z0), o0), spot(west(z1), o0)).f;
    kit.material = 'limeAsh'; g.panel(-half, half, y0, y1, 0); if (!far) glazed(g, -half + 0.3, half - 0.3, y0 + 1.5, y1 - 0.35, { pane: [2.3, 1.1], frame: 'limeAsh' }, detail);
    for (const [s, dir] of [[line[0], 1], [line[1], -1]] as const) cut(s, [[o0, y0 - 0.6], [o0, y1], [o1, y1], [o1, y0 - 0.6]], 'limeAsh', v3(0, 0, dir)); strip(line, o1, y0, o1, y1, 'limeAsh', 'out');
    strip([west(z0 - 0.4), west(z1 + 0.4)], o0 - 0.9, y1 + 0.22, o1, y1 + 0.12, 'white', 'up'); strip([west(z0 - 0.4), west(z1 + 0.4)], o0 - 0.9, y1, o0 - 0.9, y1 + 0.22, 'white', 'in'); if (!far) strip([west(z0 - 0.4), west(z1 + 0.4)], o0 - 0.9, y1, o1, y1, 'limeSmoke', 'down');
  }
};

// ── What lies to the north of the field: the entrance, the pool, two small houses, and the wall round all of it ────────────────────
const GATE = [1529.3, 474] as const, mine = (x: number, z: number): P2 => [GATE[0] - x, GATE[1] - z];
const ring = (r: readonly P2[]) => wound(r.map(([x, z]) => mine(x, z)));

export const oldStadiumGate: Builder = (kit, _it, ground, detail) => {
  const near = detail === 0, far = detail === 2, g = (x: number, z: number) => ground(...mine(x, z)), box = (x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, matter: string, open: [boolean, boolean] = [false, true]) => { const [a, b] = [mine(x0, z0), mine(x1, z1)]; kit.material = matter; kit.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, y0, y1, Math.abs(a[0] - b[0]) / 2, Math.abs(a[1] - b[1]) / 2, open); };
  // ── the entrance: a flat roof on six pairs of piers, iron gates between them ──────────────
  const piers = [1521.4, 1525.5, 1529.6, 1533.7, 1537.8, 1541.9], foot = Math.min(...[1519, 1531, 1543].flatMap((x) => [g(x, 487), g(x, 494)])) - 0.6, roof = 4.6;
  for (const x of piers) box(x - 0.28, 488.4, x + 0.28, 489.3, foot, roof, 'limeAsh', [false, false]); if (!far) for (const x of piers) box(x - 0.2, 491.8, x + 0.2, 492.3, foot, roof, 'limeAsh', [false, false]);
  box(1518.8, 487.5, 1542.9, 493, roof, roof + 0.45, 'limeGrey', [true, true]);
  if (!far) for (let i = 0; i + 1 < piers.length; i++) {
    const [a, b] = [piers[i] + 0.28, piers[i + 1] - 0.28], y = Math.max(g(a, 489), g(b, 489)); for (const h of [0.15, 1.2, 2.5]) box(a, 488.8, b, 488.86, y + h, y + h + 0.06, 'iron', [true, true]);
    if (near) for (let k = 0; k <= 12; k++) { const x = a + (b - a) * k / 12, w = k % 6 ? 0.014 : 0.035; box(x - w, 488.8, x + w, 488.86, y + 0.1, y + 2.55, 'iron', [false, false]); }
  }
  // ── the ticket offices: two bent low buildings that close the forecourt on either side ───────────
  for (const s of [1, -1]) {
    const r: P2[] = [[12.4, 486.6], [15, 478.4], [21.3, 475.6], [22.2, 480.2], [17.4, 482.4], [16, 488]].map(([d, z]): P2 => [1531.5 + s * d, z]), low = Math.min(...r.map(([x, z]) => g(x, z))) - 0.5, top = Math.max(...r.map(([x, z]) => g(x, z))) + 2.9;
    mass(kit, { ring: r.map(([x, z]) => mine(x, z)), foot: low, top, wall: 'white', roof: 'tilePale', trim: 'limeAsh', parapet: 0, side: (f, half, y) => {
      const o = f.at(0, 0, 0.5), m = [GATE[0] - o.x, GATE[1] - o.z]; if (far || m[1] > 478.3 || Math.abs(m[0] - 1531.5) < 14.5) return; // the side to the street has the windows
      kit.material = 'white'; f.panel(-half, half, y, top, 0); const n = 3, level = ground(f.at(0, 0, 0.5).x, f.at(0, 0, 0.5).z);
      for (let i = 0; i < n; i++) { const u = -half + 2 * half * (i + 0.5) / n; kit.material = 'limeAsh'; f.block(u - 0.5, u + 0.5, level + 0.9, level + 1, 0, 0.1); kit.material = 'glass'; f.panel(u - 0.42, u + 0.42, level + 1, level + 2.1, 0.02); }
      return true; } }, detail);
  }

  // ── the pool: a walled terrace in the corner, the tank, a little stand with a wall at either end ─────────
  const P = { x0: 1461.5, x1: 1514.4, z0: 477, z1: 508.5 }, T = { x0: 1468, x1: 1501.6, z0: 486.2, z1: 504 }, deck = Math.max(...[P.x0, 1480, 1500, P.x1].flatMap((x) => [P.z0, 492, P.z1].map((z) => g(x, z)))) + 0.42, under = Math.min(...[P.x0, 1488, P.x1].flatMap((x) => [g(x, P.z0), g(x, P.z1)])) - 0.8;
  kit.material = 'paving'; sheet(kit, ring([[P.x0, P.z0], [P.x1, P.z0], [P.x1, P.z1], [P.x0, P.z1]]), deck, UP, [ring([[T.x0, T.z0], [T.x1, T.z0], [T.x1, T.z1], [T.x0, T.z1]])]);
  kit.material = 'limeAsh'; band(kit, ring([[P.x0, P.z0], [P.x1, P.z0], [P.x1, P.z1], [P.x0, P.z1]]), under, deck, false, true);
  { const tank = ring([[T.x0, T.z0], [T.x1, T.z0], [T.x1, T.z1], [T.x0, T.z1]]), y = deck - 0.35; kit.material = 'limeMint'; band(kit, tank, y - 0.02, deck, true, true); kit.material = 'water'; sheet(kit, tank, y); if (!far) for (const [x0, z0, x1, z1] of [[T.x0 - 0.5, T.z0 - 0.5, T.x1 + 0.5, T.z0], [T.x0 - 0.5, T.z1, T.x1 + 0.5, T.z1 + 0.5], [T.x0 - 0.5, T.z0, T.x0, T.z1], [T.x1, T.z0, T.x1 + 0.5, T.z1]]) box(x0, z0, x1, z1, deck, deck + 0.08, 'limeOld'); }
  { const n = 8, x = (k: number) => 1507 + 0.8 * k, y = (k: number) => deck + 0.38 * k, z0 = 487.5, z1 = 508; if (near) for (let k = 0; k < n; k++) box(x(k), z0, x(n), z1, y(k), y(k + 1), 'concrete'); else { const q = (k: number, z: number) => { const p = mine(x(k), z); return v3(p[0], y(k), p[1]); }; kit.material = 'concrete'; kit.quad(q(0, z0), q(0, z1), q(n, z1), q(n, z0), UP); }
    for (const z of [z0 - 0.3, z1]) { const a = (k: number, dy: number, dz: number) => { const p = mine(x(k), z + dz); return v3(p[0], y(k) + dy, p[1]); }; kit.material = 'white'; for (const dz of [0, 0.3]) kit.quad(a(0, -0.5, dz), a(n, -3.6, dz), a(n, 0.75, dz), a(0, 0.75, dz), v3(0, 0, dz ? -1 : 1)); kit.quad(a(0, 0.75, 0), a(0, 0.75, 0.3), a(n, 0.75, 0.3), a(n, 0.75, 0), UP); kit.quad(a(0, -0.5, 0), a(0, -0.5, 0.3), a(0, 0.75, 0.3), a(0, 0.75, 0), v3(1, 0, 0)); }
    box(x(n), z0 - 0.3, x(n) + 0.3, z1 + 0.3, under, y(n) + 0.75, 'white'); }
  if (!far) for (const [x0, z0, x1, z1] of [[P.x0, P.z1 - 0.1, 1507, P.z1], [P.x0, P.z0, P.x0 + 0.1, P.z1]]) { box(x0, z0, x1, z1, deck + 0.95, deck + 1, 'ironWhite', [true, true]); const n = near ? Math.round(Math.hypot(x1 - x0, z1 - z0) / 2) : 4; for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0 - 0.06) * k / n, z = z0 + (z1 - z0 - 0.06) * k / n; box(x, z, x + 0.06, z + 0.06, deck, deck + 0.95, 'ironWhite', [false, false]); } }

  // ── the changing rooms by the pool and the keeper's house by the east wall: one storey under tiles ─────────
  for (const [x0, z0, x1, z1, n] of [[1454, 517.6, 1467, 535.8, 5], [1610, 517, 1616, 535.5, 3]]) {
    const low = Math.min(g(x0, z0), g(x1, z0), g(x0, z1), g(x1, z1)) - 0.5, floor = Math.max(g(x0, z0), g(x1, z0), g(x0, z1), g(x1, z1)), top = floor + 2.7, [a, b] = [mine(x1, z1), mine(x0, z0)], [w, d] = [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2], [cx, cz] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], e = 0.4, rise = Math.min(w, d) * 0.5;
    for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const f = facade(kit, cx + nx * w, cz + nz * d, nx, nz), half = nx ? d : w; kit.material = 'white'; f.panel(-half, half, low, top, 0); if (far || nz) continue;
      for (let i = 0; i < n; i++) { const u = -half + 2 * half * (i + 0.5) / n, door = i === 1 && nx < 0; kit.material = door ? 'doorGreen' : 'glass'; f.panel(u - 0.45, u + 0.45, floor + (door ? 0 : 1.2), floor + 2.1, 0.02); if (near && !door) { kit.material = 'limeAsh'; f.block(u - 0.55, u + 0.55, floor + 1.08, floor + 1.2, 0, 0.1); } }
    }
    const p = (x: number, y: number, z: number) => v3(cx + x, y, cz + z), W = w + e, D = d + e, r = Math.max(0, D - W); kit.material = 'tile'; // a hipped roof along its length
    for (const s of [-1, 1]) { kit.quad(p(s * W, top, -D), p(s * W, top, D), p(0, top + rise, r), p(0, top + rise, -r), v3(s, 1, 0)); kit.tri(p(-W, top, s * D), p(W, top, s * D), p(0, top + rise, s * r), v3(0, 1, s)); }
    kit.material = 'limeAsh'; kit.quad(p(-W, top, -D), p(W, top, -D), p(W, top, D), p(-W, top, D), v3(0, -1, 0));
  }

  // ── the wall round the ground ─────────────────────────────────────────
  const curve = (a0: number, a1: number, n: number): P2[] => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [1522.8 + Math.cos(a) * 81.8, 703 + Math.sin(a) * 54]; });
  const wall = (line: readonly P2[], tall: number) => {
    for (let i = 0; i + 1 < line.length; i++) {
      const [p, q] = [line[i], line[i + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(l / [6, 12, 30][detail]));
      for (let k = 0; k < n; k++) {
        const e = (t: number): P2 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], [a, b] = [e(k / n), e((k + 1) / n)], [u, v] = [mine(...a), mine(...b)], [ya, yb] = [g(...a), g(...b)], nx = -(v[1] - u[1]) / l * n * 0.14, nz = (v[0] - u[0]) / l * n * 0.14, at = (c: P2, s: number, y: number) => v3(c[0] + nx * s, y, c[1] + nz * s);
        for (const s of [-1, 1]) { kit.material = 'limeAsh'; kit.quad(at(u, s, ya - 0.7), at(v, s, yb - 0.7), at(v, s, yb + tall), at(u, s, ya + tall), v3(nx * s, 0, nz * s)); }
        kit.material = 'white'; kit.quad(at(u, -1, ya + tall), at(v, -1, yb + tall), at(v, 1, yb + tall), at(u, 1, ya + tall), UP);
        if (k === 0 || k === n - 1) { const [c, y, o] = k === 0 ? [u, ya, -1] : [v, yb, 1]; kit.material = 'limeAsh'; kit.quad(at(c, -1, y - 0.7), at(c, 1, y - 0.7), at(c, 1, y + tall), at(c, -1, y + tall), v3((v[0] - u[0]) * o, 0, (v[1] - u[1]) * o)); }
      }
    }
  }, m = [10, 6, 3][detail];
  // from the western office round the pool, down the west side and round the south to the gap; from there up the east side to the eastern office
  wall([[1509.6, 476], [1443.9, 475.6], [1438, 484], [1437, 588], [1441, 590.5], [1441, 703], ...curve(180, 89.5, m).slice(1)], 1.7);
  wall([...curve(75, 0, m), [1604.6, 541], [1621.5, 541], [1621.5, 474], [1553.4, 476]], 1.7);
  if (!far) { // the gate of the west side, near the street of the church
    const y = g(1441, 690); for (const z of [686, 690, 694]) box(1440.6, z - 0.3, 1441.4, z + 0.3, y - 0.6, y + 2.4, 'limeAsh', [false, false]); for (const z of [688, 692]) box(1440.7, z - 1.7, 1441.3, z + 1.7, y, y + 2.1, 'doorGreen');
  }
};

/** What the map's land has to be clear of: the ring of the stands and banks, and the ground to the north of it. */
export const outlineOf1949 = (o = 24): P2[] => { const r = (s: Stop): P2 => { const p = spot(s, 'side' in s && s.side < 0 ? 31 : o); return [Math.round((AT[0] - p[0]) * 10) / 10, Math.round((AT[1] - p[1]) * 10) / 10]; }; return [...bend('n', 0, 180, 12).map(r), r(west(W0)), r(west(W1)), ...bend('s', 180, 0, 12).map(r)]; };

export const OLD_STADIUM_KINDS: Record<string, Builder> = { oldStadium, oldStadiumGate };
