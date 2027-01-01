import type { Builder } from '../build.ts';
import { v3, type Detail, type MeshKit } from './modernParts.ts';
import { nogueira, obelisk, pool } from './sereiaNogueira.ts';
import { BACK, BACK_U, BANK_D, BANKS } from './sereiaStairBanks.ts';

/**
 * The canons' stair of the Sereia garden: from the head of the cascade's right-hand flight up to the Fonte da Nogueira (ticket 195, dossiers/triton.md).
 *   KNOWN: where every flight, terrace and place is and how high, and the land beside them: the LiDAR of 2024, 5-10 cm. The wall at the top: sereiaNogueira.ts.
 *   RESTORED: the round places by a card of about 1900-30 that shows one of this garden: a seat with a back of tiles round it, an obelisk on each side of a way
 *   in, a low pool of many lobes in the middle. Which of them it is, the land does not tell; the others are drawn after it.
 *   The lowest landing is drawn 0.2 m over the laser, to lie on the bank sereiaCascade.ts draws behind its flight.
 *   GUESSED: the number of steps, 15-17 cm each; that the walls beside the way, seen on the cards to 20 m from the spring, go the whole length; the picture on the tiles, left out.
 * The entry stands in the middle of the top court, 4 m before its wall: w, metres from that wall down the stair, is z + 4; heights are over the court.
 */
const COURT = 4, UP = v3(0, 1, 0), WAY = 1.8, WALL = 2.65, RING = 5.25, MOUTH = Math.sqrt(RING ** 2 - WALL ** 2);
/** from, to, height there: flights and level stretches in turn, down from the court */
const LINE: readonly (readonly [w: number, y: number])[] = [[8.6, 0], [12, -0.09], [37, -0.39], [42, -2.39], [53, -2.39], [57.5, -4.34], [81, -4.29], [86, -6.89], [95, -6.89], [98.5, -9.44], [116, -9.64], [120.7, -12.24], [128, -12.24], [133, -14.6], [141.2, -14.6]];
/** middle, upper and lower end, height */
const PLACES = [[47.5, 42, 53, -2.39], [90.5, 86, 95, -6.89], [124.35, 120.7, 128, -12.24]] as const;
/** the walls beside the way, between the places */
const RUNS = [[7.98, 47.5 - MOUTH], [47.5 + MOUTH, 90.5 - MOUTH], [95, 120.7], [128, 141.2]] as const;
const height = (w: number) => { const i = Math.max(1, LINE.findIndex(([a]) => a >= w)), [a, h] = LINE[i - 1], [b, k] = LINE[i]; return h + (k - h) * (w - a) / (b - a); };

export const sereiaStair: Builder = (kit, _it, ground, detail, year) => {
  const near = detail === 0, far = detail === 2, at = (u: number, w: number, y: number) => v3(u, y, w - COURT);
  nogueira(kit, 0, 0, -COURT, -1.2, detail, year);
  // the way: gravel where it is level, steps of stone
  for (let i = 1; i < LINE.length; i++) {
    const [a, h] = LINE[i - 1], [b, k] = LINE[i], drop = h - k; if (PLACES.some(([, p]) => p === a)) continue;
    const n = drop < 1 ? 0 : far ? 1 : Math.round(drop / 0.16 / (near ? 1 : 3)); kit.material = n ? 'stone' : 'gravel';
    if (!n || far) { kit.quad(at(-WAY, a, h), at(WAY, a, h), at(WAY, b, k), at(-WAY, b, k), UP); continue; }
    for (let j = 0; j < n; j++) { const w = a + (b - a) * j / n, e = a + (b - a) * (j + 1) / n, t = h - drop * j / n, y = h - drop * (j + 1) / n; kit.quad(at(-WAY, w, t), at(WAY, w, t), at(WAY, w, y), at(-WAY, w, y), v3(0, 0, 1)); kit.quad(at(-WAY, w, y), at(WAY, w, y), at(WAY, e, y), at(-WAY, e, y), UP); }
  }
  for (const s of [-1, 1]) for (const [from, to] of RUNS) parapet(kit, s, [from, ...LINE.map(([w]) => w).filter((w) => w > from && w < to), to], near, at);
  for (const p of PLACES) place(kit, p, detail, at);
  banks(kit, ground, detail);
};

/** A low wall beside the way under a flat coping; it goes up and down with it. Two cards of about 1905 show its head in the court: 0.46 m high, 1.8 m from the axis, 0.85 m broad or more. */
function parapet(kit: MeshKit, s: number, stops: readonly number[], near: boolean, at: (u: number, w: number, y: number) => ReturnType<typeof v3>) {
  const side = (u: number, w0: number, w1: number, b: number, t: number, out: number) => kit.quad(at(u, w0, height(w0) + b), at(u, w1, height(w1) + b), at(u, w1, height(w1) + t), at(u, w0, height(w0) + t), v3(out, 0, 0)), o = near ? 0.03 : 0, rim = near ? 0.37 : 0.46;
  for (let i = 1; i < stops.length; i++) {
    const [a, b] = [stops[i - 1], stops[i]]; kit.material = 'limeSand'; side(s * WAY, a, b, -0.3, rim, -s); side(s * WALL, a, b, -2.8, rim, s);
    kit.material = 'stone'; kit.quad(at(s * (WAY - o), a, height(a) + 0.46), at(s * (WALL + o), a, height(a) + 0.46), at(s * (WALL + o), b, height(b) + 0.46), at(s * (WAY - o), b, height(b) + 0.46), UP);
    if (near) { side(s * (WAY - o), a, b, 0.37, 0.46, -s); side(s * (WALL + o), a, b, 0.37, 0.46, s); for (const [p, q] of [[WAY - o, WAY], [WALL, WALL + o]]) kit.quad(at(s * p, a, height(a) + 0.37), at(s * q, a, height(a) + 0.37), at(s * q, b, height(b) + 0.37), at(s * p, b, height(b) + 0.37), v3(0, -1, 0)); }
  }
  for (const [w, d] of [[stops[0], -1], [stops[stops.length - 1], 1]]) { const y = height(w); kit.material = 'limeSand'; kit.quad(at(s * WAY, w, y - 2.8), at(s * WALL, w, y - 2.8), at(s * WALL, w, y + rim), at(s * WAY, w, y + rim), v3(0, 0, d)); if (near) { kit.material = 'stone'; kit.quad(at(s * (WAY - o), w, y + 0.37), at(s * (WALL + o), w, y + 0.37), at(s * (WALL + o), w, y + 0.46), at(s * (WAY - o), w, y + 0.46), v3(0, 0, d)); } }
}

/** A round place: its floor, the seat with its back of tiles on both sides, four obelisks, the pool. */
function place(kit: MeshKit, [mid, upper, lower, y]: (typeof PLACES)[number], detail: Detail, at: (u: number, w: number, y: number) => ReturnType<typeof v3>) {
  const near = detail === 0, far = detail === 2, n = [12, 6, 3][detail], open = Math.asin(WALL / RING), p = (s: number, t: number, r: number, h: number) => { const a = open + (Math.PI - 2 * open) * t; return at(s * r * Math.sin(a), mid - r * Math.cos(a), y + h); };
  const rim = [at(-WALL, upper, y), at(WALL, upper, y), ...Array.from({ length: n + 1 }, (_, i) => p(1, i / n, RING, 0)), at(WALL, lower, y), at(-WALL, lower, y), ...Array.from({ length: n + 1 }, (_, i) => p(-1, 1 - i / n, RING, 0))], middle = at(0, mid, y);
  kit.material = 'gravel'; rim.forEach((a, i) => kit.tri(middle, a, rim[(i + 1) % rim.length], UP));
  for (const s of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      const [a, b] = [i / n, (i + 1) / n], m = open + (Math.PI - 2 * open) * (a + b) / 2, out = v3(s * Math.sin(m), 0, -Math.cos(m)), inn = out.clone().negate(), wall = (r: number, h0: number, h1: number, way: typeof out) => kit.quad(p(s, a, r, h0), p(s, b, r, h0), p(s, b, r, h1), p(s, a, r, h1), way), flat = (r0: number, r1: number, h: number, up = UP) => kit.quad(p(s, a, r0, h), p(s, b, r0, h), p(s, b, r1, h), p(s, a, r1, h), up);
      kit.material = 'limeSand'; wall(RING, -2.8, 0.9, out); kit.material = 'stone'; if (far) { wall(RING - 0.3, 0, 0.95, inn); flat(RING - 0.3, RING, 0.95); continue; }
      wall(RING - 0.72, 0, 0.36, inn); flat(RING - 0.76, RING - 0.28, 0.43); wall(RING - 0.76, 0.36, 0.43, inn); flat(RING - 0.76, RING - 0.72, 0.36, v3(0, -1, 0));
      kit.material = 'azulejoStraw'; wall(RING - 0.28, 0.43, 0.88, inn); kit.material = 'stone'; wall(RING - 0.32, 0.88, 0.95, inn); wall(RING + 0.03, 0.88, 0.95, out); flat(RING - 0.32, RING + 0.03, 0.95); flat(RING - 0.32, RING - 0.28, 0.88, v3(0, -1, 0)); flat(RING, RING + 0.03, 0.88, v3(0, -1, 0));
    }
    // an obelisk on each side of both ways in, standing at the ends of the seat
    for (const t of [0, 1]) { const q = p(s, t, RING - 0.3, 0), e = t ? 1 : -1; obelisk(kit, q.x, q.z + e * 0.02, 0.27, y - 1, y + 1.0, 0.34, 1.5, detail); if (!far) { kit.material = 'stone'; const [a, b, c, d] = [RING - 0.76, RING, 0, 0.43]; kit.quad(p(s, t, a, c), p(s, t, b, c), p(s, t, b, d), p(s, t, a, d), v3(-s * Math.cos(open), 0, e * Math.sin(open))); } }
  }
  if (!far) pool(kit, 0, y, mid - COURT, detail, near);
}

/**
 * The banks beside the stair and the slope behind the wall of the spring, up to where the land of the town takes over: along a line even with the axis, on the
 * land as it is drawn, so that no corner of the one shows through the other (ticket 196).
 */
function banks(kit: MeshKit, ground: (x: number, z: number) => number, detail: Detail) {
  const step = [1, 2, 4][detail], keep = [-0.74, 8.5, 8.55, 140], rows = BANKS.filter(([w], i) => i % step === 0 || keep.includes(w)), cols = detail === 2 ? [0, 2, 4, 6] : detail ? [0, 1, 3, 4, 6] : [0, 1, 2, 3, 4, 5, 6], far = BANK_D[6] + 4.07; kit.material = 'litter';
  for (const s of [-1, 1]) {
    const line = ([w, inner, ...h]: readonly number[], first: boolean) => cols.flatMap((c, k) => {
      const at = (d: number) => inner + (far - inner) * BANK_D[d] / BANK_D[6], y = (d: number) => h[d + (s < 0 ? 0 : BANK_D.length)], put = (u: number, high: number, edge: boolean) => { const g = ground(s * u, w - COURT); return v3(s * u, edge ? g - 0.02 : Math.max(high, g + 0.06), w - COURT); };
      if (!k) return [first ? put(inner, 0, true) : v3(s * inner, y(0), w - COURT)];
      const p = cols[k - 1], parts = !detail && c > 5 ? 2 : 1; return Array.from({ length: parts }, (_, i) => { const t = (i + 1) / parts; return put(at(p) + (at(c) - at(p)) * t, y(p) + (y(c) - y(p)) * t, first || c === 6 && t === 1); });
    });
    const lines = rows.flatMap((r, i) => { if (!i || detail) return [line(r, !i)]; const q = rows[i - 1], n = q[1] === r[1] ? Math.max(1, Math.ceil((r[0] - q[0]) / 4.5 - 0.01)) : 1; return Array.from({ length: n }, (_, k) => line(r.map((v, j) => q[j] + (v - q[j]) * (k + 1) / n), false)); });
    for (let i = 1; i < lines.length; i++) for (let j = 1; j < lines[i].length; j++) { const [a, b, c, d] = [lines[i - 1][j - 1], lines[i][j - 1], lines[i][j], lines[i - 1][j]]; kit.tri(a, b, c, UP); kit.tri(a, c, d, UP); }
  }
  const back = BACK.map(([w, ...h], i) => h.map((y, j) => { const g = ground(BACK_U[j], w - COURT) + (i ? 0.05 : -0.15); return v3(BACK_U[j], i ? i === BACK.length - 1 ? y : Math.max(y, g) : g, w - COURT); }));
  for (let i = 1; i < back.length; i++) for (let j = 1; j < BACK_U.length; j++) { const [a, b, c, d] = [back[i - 1][j - 1], back[i][j - 1], back[i][j], back[i - 1][j]]; kit.tri(a, b, c, UP); kit.tri(a, c, d, UP); }
}
