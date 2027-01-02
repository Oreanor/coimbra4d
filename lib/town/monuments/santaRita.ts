// Santa Rita, the college of the barefoot Augustinians, called dos Grilos (from 1755). A U round a yard that lies a storey over the street
// and is open to the rock in the east. Outline and heights of the laser survey of July 2024; plans of the 18th and 20th centuries and of
// 2008, the south front, the street front, the north end and the kitchen chimney in the University's "Planos directores" (2012), pp. 156-164;
// photographs of before 1938 (alta-308, alta-309) and of about 1960 (alta-40). Dossier: dossiers/santa-rita.md.
// Heights are over 77.20 m, z outward to the street in the west, x to the right as one faces that front, which is south.
import type { Builder, Detail } from '../build.ts';
import type { Ground } from '../city.ts';
import { facade, UP, v3, type Facade, type MeshKit } from './medievalKit.ts';
import { hole, pierced, tiled, under, type Box, type Hole, type Rows } from './medievalParts.ts';
import { within } from './modernParts.ts';
import { BACK, chapel, END, FRONT, NORTH, REAR, REBUILT, SET, SOUTH, TERRACE, terraceEdge, TURN, YARD } from './santaRitaPlan.ts';

const EAVES = 9, HIGH = 13.2, BELT = 4.4;
type Pt = readonly [number, number];
const glass = { back: 'glass', trim: 'stone', w: 0.17, depth: 0.24 };
const at = (us: readonly number[], w: number, y0: number, y1: number, rise = 0): Hole[] => us.map((u) => hole(u, w, y0, y1, rise));

/** Two leaves and a light over them. */
export function sash(f: Facade, o: Hole) {
  const d = -0.2, top = o.spring + o.rise * 0.6, bar = Math.max(o.y0 + 0.9, top - 0.45);
  f.kit.material = 'lead';
  f.block(o.u - 0.035, o.u + 0.035, o.y0, o.spring + o.rise, d, d + 0.05, false, false); f.block(o.u - o.half, o.u + o.half, bar - 0.035, bar + 0.035, d, d + 0.05, false, false);
  const y = (o.y0 + bar) / 2; f.block(o.u - o.half, o.u + o.half, y - 0.02, y + 0.02, d, d + 0.04, false, false);
}
/** An iron balcony on two brackets before a window that goes down to its floor. */
export function balcony(f: Facade, o: Hole, detail: Detail) {
  if (detail === 2) return;
  const h = o.half + 0.42, y = o.y0;
  f.kit.material = 'stone'; f.block(o.u - h, o.u + h, y - 0.16, y, 0, 0.62);
  if (detail) { f.kit.material = 'iron'; f.block(o.u - h + 0.04, o.u + h - 0.04, y + 0.9, y + 0.95, 0.52, 0.57); return; }
  for (const s of [-1, 1]) f.block(o.u + s * (h - 0.28) - 0.09, o.u + s * (h - 0.28) + 0.09, y - 0.42, y - 0.16, 0, 0.4);
  f.kit.material = 'iron';
  for (const q of [0.08, 0.93]) { f.block(o.u - h + 0.04, o.u + h - 0.04, y + q - 0.02, y + q + 0.02, 0.53, 0.57); for (const s of [-1, 1]) f.block(o.u + s * (h - 0.06) - 0.02, o.u + s * (h - 0.06) + 0.02, y + q - 0.02, y + q + 0.02, 0, 0.55); }
  const n = Math.round(h * 2 / 0.17);
  for (let i = 0; i <= n; i++) { const u = o.u - h + 0.06 + i * (h * 2 - 0.12) / n; f.block(u - 0.011, u + 0.011, y + 0.08, y + 0.93, 0.54, 0.56, false, false); }
}
/** One wall with its windows, those named in `doors` with a balcony. */
export function wall(f: Facade, u0: number, u1: number, y0: number, y1: number, rows: Rows, detail: Detail, doors: readonly Hole[] = [], cornice = true) {
  f.kit.material = 'white'; pierced(f, u0, u1, y0, y1, detail === 2 ? [] : rows, detail, glass);
  for (const o of doors) balcony(f, o, detail);
  if (detail === 2) return;
  if (cornice) { f.kit.material = 'stone'; f.block(u0, u1, y1 - 0.68, y1 - 0.54, 0, 0.12); f.block(u0, u1, y1 - 0.54, y1 - 0.42, 0, 0.26); }
  if (!detail) for (const r of rows) for (const o of r) if (o.half < 0.8) sash(f, o);
}
/** A corner pier on its pedestal. */
function pier(f: Facade, u: number, low: number, top: number, detail: Detail) {
  if (detail === 2) return;
  f.kit.material = 'stone'; f.block(u - 0.45, u + 0.45, low, top, 0, 0.12);
  if (!detail) { f.block(u - 0.52, u + 0.52, low, 0.25, 0, 0.22); f.block(u - 0.56, u + 0.56, 0.25, 0.42, 0, 0.27); }
}
/** The curved cap over a door or a window: level at both ends, rising to a round middle. */
function cap(f: Facade, u: number, y: number, half: number, rise: number, thick: number, d: number, n: number) {
  const curve = Array.from({ length: n + 1 }, (_, i): Pt => { const t = i / n * 2 - 1; return [u + t * half, y + rise * (0.5 + 0.5 * Math.cos(Math.PI * Math.max(-1, Math.min(1, t * 1.12))))]; });
  for (let i = 0; i < n; i++) {
    const [a, b] = [curve[i], curve[i + 1]], lift = (p: Pt, q: number, e: number) => f.at(p[0], p[1] + q, e);
    f.kit.quad(lift(a, 0, d), lift(b, 0, d), lift(b, thick, d), lift(a, thick, d), f.out);
    f.kit.quad(lift(a, thick, 0), lift(b, thick, 0), lift(b, thick, d), lift(a, thick, d), UP); f.kit.quad(lift(a, 0, 0), lift(b, 0, 0), lift(b, 0, d), lift(a, 0, d), v3(0, -1, 0));
  }
  for (const [p, s] of [[curve[0], -1], [curve[n], 1]] as const) f.kit.quad(f.at(p[0], p[1], 0), f.at(p[0], p[1], d), f.at(p[0], p[1] + thick, d), f.at(p[0], p[1] + thick, 0), f.at(s, 0, 0).sub(f.at(0, 0, 0)));
}

/** The eared lintel with a small swell in its middle, over the balcony windows of the north end. */
function eared(f: Facade, o: Hole, detail: Detail) {
  if (detail) return;
  const top = o.spring + o.rise, h = o.half;
  f.kit.material = 'stone';
  for (const s of [-1, 1]) f.block(o.u + s * (h + 0.21) - 0.06, o.u + s * (h + 0.21) + 0.06, top - 0.5, top + 0.17, 0, 0.08);
  f.block(o.u - h - 0.15, o.u + h + 0.15, top, top + 0.17, 0, 0.08);
  // the stone between the lintel and the swell of its cap
  const w = h + 0.27, y = (t: number) => top + 0.17 + 0.2 * (0.5 + 0.5 * Math.cos(Math.PI * Math.max(-1, Math.min(1, t * 1.12))));
  for (let k = 0; k < 8; k++) { const a = k / 4 - 1, b = a + 0.25; f.kit.quad(f.at(o.u + a * w, top + 0.15, 0.08), f.at(o.u + b * w, top + 0.15, 0.08), f.at(o.u + b * w, y(b), 0.08), f.at(o.u + a * w, y(a), 0.08), f.out); }
  cap(f, o.u, top + 0.15, h + 0.27, 0.2, 0.08, 0.16, 8);
}

/** The great door in the south end: iron gates under a flat arch, eared jambs and a curved cap. */
function portal(f: Facade, u: number, sill: number, detail: Detail) {
  const { kit } = f, o = hole(u, 1.8, sill, 1.55, 0.3);
  kit.material = 'dark'; f.fill(o, 0.03, detail ? 3 : 8);
  if (detail === 2) return;
  kit.material = 'stone';
  for (const s of [-1, 1]) { f.block(u + s * 1.14 - 0.24, u + s * 1.14 + 0.24, sill, 1.25, 0, 0.2); f.block(u + s * 1.3 - 0.2, u + s * 1.3 + 0.2, 0.75, 1.75, 0, 0.19); f.block(u + s * 1.16 - 0.3, u + s * 1.16 + 0.3, sill, sill + 0.55, 0, 0.26); }
  // over the arch the stone goes up in a slow curve to the cap
  const n = detail ? 3 : 8, head = (s: number): Pt[] => Array.from({ length: n + 1 }, (_, i): Pt => { const t = i / n; return [u + s * (1.5 - 0.72 * t), 1.75 + 0.95 * Math.pow(t, 1.8)]; });
  const arch = Array.from({ length: n + 1 }, (_, i): Pt => { const t = i / n * 2 - 1; return [u - t * 0.9, 1.25 + 0.3 * (1 - t * t)]; });
  const left = head(-1), right = head(1).reverse(), swell = (x: number) => 2.63 + 0.42 * (0.5 + 0.5 * Math.cos(Math.PI * x / 1.18 * 1.12)), top: Pt[] = [...left, ...[-0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6].map((x): Pt => [u + x, swell(x)]), ...right];
  for (let i = 0; i < top.length - 1; i++) {
    const low = (q: Pt): Pt => { const x = Math.max(-0.9, Math.min(0.9, q[0] - u)); return [u + x, 1.25 + 0.3 * (1 - (x / 0.9) ** 2)]; }, a = low(top[i]), b = low(top[i + 1]);
    f.kit.quad(f.at(...a, 0.2), f.at(...b, 0.2), f.at(...top[i + 1], 0.2), f.at(...top[i], 0.2), f.out);
    f.kit.quad(f.at(...top[i], 0), f.at(...top[i + 1], 0), f.at(...top[i + 1], 0.2), f.at(...top[i], 0.2), UP);
  }
  for (const q of [-1, 1]) f.kit.tri(f.at(u + q * 1.5, 1.75, 0.2), f.at(u + q * 1.5, 1.24, 0.2), f.at(u + q * 0.9, 1.25, 0.2), f.out); // down to the jambs
  if (!detail) for (let i = 0; i < n; i++) f.kit.quad(f.at(...arch[i], 0), f.at(...arch[i + 1], 0), f.at(...arch[i + 1], 0.2), f.at(...arch[i], 0.2), v3(0, -1, 0));
  cap(f, u, 2.62, 1.18, 0.42, 0.23, 0.46, detail ? 4 : 14);
  if (detail) return;
  // a plain keystone where the shell is: its carving is the sculptor's
  const foot: Pt[] = [[u - 0.17, 1.56], [u - 0.31, 2.5], [u + 0.31, 2.5], [u + 0.17, 1.56]], face: Pt[] = [[u - 0.08, 1.62], [u - 0.17, 2.42], [u + 0.17, 2.42], [u + 0.08, 1.62]];
  kit.quad(f.at(...face[0], 0.29), f.at(...face[1], 0.29), f.at(...face[2], 0.29), f.at(...face[3], 0.29), f.out);
  foot.forEach((a, i) => { const j = (i + 1) % 4; kit.quad(f.at(...a, 0.2), f.at(...foot[j], 0.2), f.at(...face[j], 0.29), f.at(...face[i], 0.29), f.out); });
  kit.material = 'iron';
  f.block(u - 0.9, u + 0.9, 0.36, 0.44, 0.04, 0.1); f.block(u - 0.03, u + 0.03, sill, 0.4, 0.04, 0.11, false, false);
  for (const y of [sill + 0.08, sill + 0.62, 0.02]) f.block(u - 0.88, u + 0.88, y - 0.02, y + 0.02, 0.05, 0.09, false, false);
  for (let i = -7; i <= 7; i++) if (i) f.block(u + i * 0.115 - 0.013, u + i * 0.115 + 0.013, sill, 0.36, 0.05, 0.08, false, false);
}

/** The street range: chapel and vaults below, the cells above; its south end is the show front. */
function street(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  const before = year < REBUILT, b: Box = [NORTH, REAR, SOUTH, FRONT], low = under(ground, b), mid = (NORTH + SOUTH) / 2, half = (SOUTH - NORTH) / 2;
  const f = facade(kit, mid, FRONT, 0, 1), us = Array.from({ length: 14 }, (_, i) => NORTH + 2.5 + i * 3.4 - mid), out = [0, 6, 13];
  const upper = us.map((u, i) => hole(u, 1, out.includes(i) ? 4.75 : 5.45, 7.35, 0));
  const lower = [hole(us[0], 1.15, 1.1, 3.1, 0), hole(us[1], 0.85, 0.9, 2.7, 0), ...at([us[3], us[4], us[6], us[7], us[9], us[10], us[12]], 0.85, 0.9, 2.5)];
  const door = hole(us[2] - 0.2, 1.5, -1.5, 2.1, 0.75), first = before ? [...lower, door] : [...lower, hole(us[2], 0.85, 0.9, 2.5, 0)];
  wall(f, -half, half, low, EAVES, [first.filter((o) => o !== door || detail === 0), upper], detail, out.map((i) => upper[i]));
  if (detail < 2) {
    kit.material = 'stone'; f.block(-half, half, BELT - 0.12, BELT + 0.08, 0, 0.1);
    if (before) { kit.material = 'timberDark'; f.fill(door, detail ? 0.06 : -0.2, detail ? 3 : 8); }
    if (!detail) { kit.material = 'iron'; const o = lower[0]; for (let i = -2; i <= 2; i++) f.block(o.u + i * 0.22 - 0.015, o.u + i * 0.22 + 0.015, o.y0, o.spring, -0.1, -0.06, false, false); for (const y of [1.6, 2.1, 2.6]) f.block(o.u - o.half, o.u + o.half, y - 0.015, y + 0.015, -0.1, -0.06, false, false); }
  }
  pier(f, -half + 0.45, low, EAVES - 0.68, detail); pier(f, half - 0.45, low, EAVES - 0.68, detail);

  // the south end, ten metres wide up to the high wing
  const s = facade(kit, SOUTH, 0, 1, 0), east = 8.75, foot = Math.min(ground(SOUTH + 0.4, -3.44), -1.9), win = at([1.05, 5.95], 0.95, 5.4, 7.3);
  wall(s, -FRONT, 7.4, low, EAVES, [win], detail); portal(s, 3.44, foot, detail);
  pier(s, -FRONT + 0.45, low, EAVES - 0.68, detail); pier(s, east - 0.5, low, EAVES - 0.68, detail);
  if (detail < 2) {
    kit.material = 'stone'; s.block(-FRONT, east, BELT - 0.12, BELT + 0.08, 0, 0.1);
    for (const o of win) { s.block(o.u - 0.7, o.u + 0.7, 5.05, 5.22, 0, 0.12); if (!detail) { s.block(o.u - 0.5, o.u + 0.5, 7.47, 8.0, 0, 0.12); cap(s, o.u, 7.98, 0.74, 0.24, 0.1, 0.3, 8); } }
  }
  if (detail === 2) { kit.material = 'glass'; for (const o of upper) f.panel(o.u - o.half, o.u + o.half, o.y0, o.spring, 0.05); }

  // the yard side, which stands on the rock a storey up
  const y = facade(kit, (-7.7 + 16.9) / 2, REAR, 0, -1), n = [-10.4, -7.8, -5.2, -2.6, 0, 2.6, 5.2, 7.8, 10.4];
  wall(y, -12.3, 12.3, under(ground, [-7.7, REAR - 0.5, 16.9, REAR]), EAVES + 0.15, [n.map((u) => u === 0 ? hole(u, 1.1, YARD + 0.05, 7.1, 0) : hole(u, 1, 5.5, 7.2, 0))], detail);
  tiled(kit, [before ? NORTH : END, REAR, 16.9, FRONT], EAVES, 12, 'x', detail, { ends: ['hip', 'open'], over: 0.5 });
  // its south hip runs against the high wing and stops at the corner pier
  const run = (FRONT - REAR) / 2, z = (FRONT + REAR) / 2, eave = EAVES - 0.5 * 3 / run, X = SOUTH + 0.5, Z = FRONT + 0.5, back = -9, tip = v3(SOUTH - run, 12, z);
  kit.material = 'tile'; kit.quad(v3(16.9, eave, Z), v3(X, eave, Z), tip, v3(16.9, 12, z), UP); kit.tri(v3(X, eave, Z), v3(X, eave, back), tip, UP);
  { const h = 12 - 3 * (z + 7.4) / run, t = (z + 7.4) / (z - back), q = v3(tip.x + (X - tip.x) * t, 12 + (eave - 12) * t, -7.4); kit.quad(v3(16.9, 12, z), tip, v3(tip.x, h, -7.4), v3(16.9, h, -7.4), UP); kit.tri(tip, q, v3(tip.x, h, -7.4), UP); } // behind the ridge, up to the high wing
  if (detail < 2) {
    kit.quad(v3(16.9, eave, Z), v3(X, eave, Z), v3(X, eave - 0.14, Z), v3(16.9, eave - 0.14, Z), v3(0, 0, 1)); kit.quad(v3(X, eave, Z), v3(X, eave, back), v3(X, eave - 0.14, back), v3(X, eave - 0.14, Z), v3(1, 0, 0));
    kit.tri(v3(X, eave - 0.14, back), v3(X, eave, back), v3(SOUTH, eave + 0.22, back), v3(0, 0, -1)); kit.tri(v3(X, eave - 0.14, back), v3(SOUTH, eave + 0.22, back), v3(SOUTH, eave - 0.14, back), v3(0, 0, -1));
    kit.material = 'timber'; kit.quad(v3(16.9, eave - 0.14, Z), v3(X, eave - 0.14, Z), v3(X, eave - 0.14, FRONT), v3(16.9, eave - 0.14, FRONT), v3(0, -1, 0)); kit.quad(v3(X, eave - 0.14, Z), v3(X, eave - 0.14, back), v3(SOUTH, eave - 0.14, back), v3(SOUTH, eave - 0.14, Z), v3(0, -1, 0));
  }
  if (year > 2000 && detail < 2) {
    // roof lights of the offices made under the tiles: eight to the yard, one to the south (air photographs of 2021-25)
    const light = (p: (a: number, b: number) => ReturnType<typeof v3>, up: ReturnType<typeof v3>) => { for (const [m, h, l] of [['lead', 0.5, 0.05], ['glass', 0.4, 0.08]] as const) { kit.material = m; const q = (a: number, b: number) => p(a * h, b * h * 1.25).add(v3(0, l, 0)); kit.quad(q(-1, -1), q(1, -1), q(1, 1), q(-1, 1), up); } };
    for (let i = 0; i < 8; i++) { const x = -6.4 + i * 3.1; light((a, b) => v3(x + a, 12 - 3 * (3.4 - b) / run, z - 3.4 + b), v3(0, 1, -0.4)); }
    light((a, b) => v3(SOUTH - 2.6 + b, 9 + 3 * (2.6 - b) / run, z + 2.2 + a), v3(0.4, 1, 0));
  }
  // the short returns at both ends of the north wing, where the lines of the walls do not meet
  kit.material = 'white'; facade(kit, NORTH, (SET + FRONT) / 2, -1, 0).panel(-(FRONT - SET) / 2, (FRONT - SET) / 2, low, EAVES, 0);
  for (const [x, s] of [[NORTH, -1], [-7.7, 1]]) facade(kit, x, (REAR - 13.5) / 2, s, 0).panel(-(REAR + 13.5) / 2, (REAR + 13.5) / 2, low, EAVES, 0);
  // where the north wing meets it, a ridge of its own runs back into that wing
  kit.material = 'tile'; const a = v3(-14.4, 11.6, -13.6), c = v3(-14.4, 11.6, -7);
  kit.quad(v3(-9.6, 9.05, -13.6), v3(-9.6, 9.05, -11.9), c, a, v3(1, 1, 0)); kit.quad(v3(NORTH, 8.9, -13.6), v3(NORTH, 8.9, -11.9), c, a, v3(-1, 1, 0));
}

/** The north end: since the works of 1944-49 square, with a street door under a balcony; before them a low block with a slanting wall. */
function northEnd(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  if (year < REBUILT) {
    const line = chapel, low = under(ground, [END, -16, NORTH, 0]), top = 7.9;
    kit.material = 'white';
    line.forEach((a, i) => { if (i === 1) return; const c = line[(i + 1) % 4]; kit.quad(v3(a[0], low, a[1]), v3(c[0], low, c[1]), v3(c[0], top, c[1]), v3(a[0], top, a[1]), v3(-(c[1] - a[1]), 0, c[0] - a[0])); });
    kit.material = 'tile'; const r = [v3(-26.8, top - 0.1, -0.1), v3(NORTH, top - 0.1, -0.4), v3(NORTH, 9, -7.5), v3(NORTH, top - 0.1, -14.8), v3(-20.8, top - 0.1, -15.8)];
    kit.tri(r[0], r[1], r[2], v3(0, 1, 0.3)); kit.tri(r[0], r[2], r[4], v3(-0.3, 1, 0)); kit.tri(r[4], r[2], r[3], v3(0, 1, -0.3));
    if (detail < 2) { const f = facade(kit, -23, -0.62, 0, 1), o = hole(0, 1, 5.3, 7, 0); kit.material = 'glass'; f.fill(o, 0.08, 1); kit.material = 'stone'; f.surround(o, 0.16, 0.12, 1); }
    return;
  }
  const b: Box = [END, REAR, NORTH, SET], low = under(ground, b), mid = (END + NORTH) / 2, half = (NORTH - END) / 2, f = facade(kit, mid, SET, 0, 1), up = hole(0, 1.05, 4.75, 7.35, 0), sill = Math.min(-0.95, ground(mid, SET + 0.4) + 0.5), door = hole(0, 1.35, sill, 2.1, 0.67);
  wall(f, -half, half, low, EAVES, detail ? [[up]] : [[door], [up]], detail, [up]); eared(f, up, detail);
  if (detail < 2) {
    kit.material = 'stone'; f.block(-half, half, BELT - 0.12, BELT + 0.08, 0, 0.1); if (detail === 0) for (const [k, y] of [[1.05, sill], [1.35, sill - 0.17], [1.65, sill - 0.34]]) f.block(-k, k, y - 0.5, y, 0, k - 0.45);
    kit.material = 'timberDark'; f.fill(door, detail ? 0.06 : -0.2, detail ? 3 : 8);
  }
  pier(f, -half + 0.45, low, EAVES - 0.68, detail);
  const n = facade(kit, END, (REAR + SET) / 2, -1, 0), h = (SET - REAR) / 2, two = at([-2.6, 2.4], 1.05, 4.75, 7.35);
  wall(n, -h, h, low, EAVES, [two], detail, two); for (const o of two) eared(n, o, detail); pier(n, h - 0.45, low, EAVES - 0.68, detail);
  const e = facade(kit, mid, REAR, 0, -1); wall(e, -half, half, low, EAVES, [], detail);
  // the slender chimney on the north slope
  if (detail < 2) { kit.material = 'white'; kit.box(-24.9, -3.4, 9.2, 12.4, 0.38, 0.3); kit.material = 'stone'; kit.box(-24.9, -3.4, 12.4, 12.54, 0.48, 0.4); }
}

/** The two high wings on either side of the yard. */
function wings(kit: MeshKit, ground: Ground, detail: Detail) {
  const s: Box = [16.9, -34.6, SOUTH, -7.4], n: Box = [NORTH, -37, -7.7, -13.5];
  // the south wing: the terrace before it lies a storey over the street
  let low = under(ground, s); const f = facade(kit, SOUTH, 0, 1, 0), v = [9.5, 12.65, 17.1, 20.1, 23.2, 27, 31.1], tall = [3, 6];
  const high = v.map((u, i) => hole(u, 1, tall.includes(i) ? 9.3 : 10.2, tall.includes(i) ? 12 : 11.8, 0)), lower = [hole(9.5, 1, 5.35, 6.95, 0), hole(20.7, 1, 4.95, 6.5, 0), hole(27.2, 1.2, 3.85, 6.5, 0)];
  wall(f, 7.4, 34.6, low, HIGH, [detail ? lower.slice(0, 2) : lower.slice(0, 2), high], detail, tall.map((i) => high[i]));
  if (detail < 2) {
    const d = lower[2]; kit.material = 'doorGreen'; f.panel(d.u - d.half, d.u + d.half, d.y0, d.spring, 0.03);
    kit.material = 'stone'; for (const q of [-1, 1]) f.block(d.u + q * 0.7 - 0.1, d.u + q * 0.7 + 0.1, d.y0, d.spring + 0.18, 0, 0.1); f.block(d.u - 0.6, d.u + 0.6, d.spring, d.spring + 0.18, 0, 0.1); f.block(d.u - 0.9, d.u + 0.9, d.spring + 0.18, d.spring + 0.27, 0, 0.2);
    f.block(8.75, 34.6, 8.62, 8.8, 0, 0.1);
  } else { kit.material = 'glass'; for (const o of high) f.panel(o.u - o.half, o.u + o.half, o.y0, o.spring, 0.05); }
  const yard = (g: Facade, us: readonly number[], a: number, c: number, foot: number) => { const top = at(us, 1.05, 9.35, 11.9); wall(g, a, c, foot, HIGH, [at(us, 1, 5.3, 6.9), top], detail, top.filter((_, i) => i % 2 === 0)); };
  yard(facade(kit, s[0], 0, -1, 0), [-31, -27, -23, -19, -15], -34.6, -7.4, low);
  wall(facade(kit, (s[0] + s[2]) / 2, s[3], 0, 1), -6.25, 6.25, EAVES - 1, HIGH, [], detail); wall(facade(kit, (s[0] + s[2]) / 2, s[1], 0, -1), -6.25, 6.25, low, HIGH, [at([-3, 2.6], 1, 10.2, 11.8)], detail);
  tiled(kit, s, HIGH, 16.6, 'z', detail, { ends: ['hip', 'hip'], over: 0.5 });

  low = under(ground, n);
  yard(facade(kit, n[2], 0, 1, 0), [16, 20, 24, 28, 32], 13.5, 37, low);
  wall(facade(kit, n[0], 0, -1, 0), -37, -13.5, low, HIGH, [at([-19.2, -16], 1, 10.2, 11.8)], detail);
  wall(facade(kit, (n[0] + n[2]) / 2, n[3], 0, 1), -6, 6, EAVES - 1.2, HIGH, [], detail); wall(facade(kit, (n[0] + n[2]) / 2, n[1], 0, -1), -6, 6, low, HIGH, [], detail);
  tiled(kit, n, HIGH, 15.95, 'z', detail, { ends: ['hip', 'hip'], over: 0.45 });
}

/** The refectory and the kitchen, askew behind the north wing, with the great chimney. */
function refectory(own: MeshKit, land: Ground, detail: Detail, year: number) {
  const a = 15.5 * Math.PI / 180;
  within(own, { u: 0, v: 0, nx: Math.sin(a), nz: Math.cos(a), size: [0, 0, 0] }, land, (kit, ground) => {
    // from here x runs along the block, z is its own front
    const c = Math.cos(a), s = Math.sin(a), ox = -19.7 * c - 21.4 * s, oz = 19.7 * s - 21.4 * c, W = ox - 13.6, K = ox - 11.9, E = ox - 1.3, M = oz - 7.1, B = oz - 17.8, low = Math.min(under(ground, [W, B, E, M]), under(ground, [K, M, E, oz]));
    const west = facade(kit, W, (B + M) / 2, -1, 0), half = (M - B) / 2, front = facade(kit, (W + E) / 2, M, 0, 1);
    // (the yard of the old bell tower lies against this end, 12.2 up: in 2026 its two lower windows are under it)
    wall(west, -half, half, low, 12.6, year >= 2026 ? [] : [at([-2.4, 2.4], 1.1, 9.4, 11.4)], detail, [], false); wall(front, (W - E) / 2, (E - W) / 2, low, 14.15, [], detail, [], false);
    // both slopes by the laser of 2024: 1 in 2.35, the ridge at 93.7 m, the eaves at 91.7 and 91.5 m (the one over the kitchen had come down to 89.7)
    const ridge = oz - 12.75, y = 16.5, back = 14.5, fore = 14.2, p = (x: number, h: number, z: number) => v3(x, h, z);
    kit.material = 'white'; kit.fan([p(W, 12.5, M), p(W, 12.5, B), p(W, back, B), p(W, y - 0.05, ridge), p(W, fore, M)], v3(-1, 0, 0)); kit.quad(p(W, low, B), p(E, low, B), p(E, back, B), p(W, back, B), v3(0, 0, -1));
    kit.material = 'tile'; kit.quad(p(W - 0.2, fore - 0.15, M + 0.35), p(E, fore - 0.15, M + 0.35), p(E, y, ridge), p(W - 0.2, y, ridge), v3(0, 1, 0.5)); kit.quad(p(W - 0.2, back - 0.1, B - 0.3), p(E, back - 0.1, B - 0.3), p(E, y, ridge), p(W - 0.2, y, ridge), v3(0, 1, -0.4));
    // its end over the roof of the north wing
    kit.material = 'white'; kit.quad(p(E, low, M), p(E, low, B), p(E, 12.5, B), p(E, 12.5, M), v3(1, 0, 0)); kit.fan([p(E, 12.5, M), p(E, 12.5, B), p(E, back, B), p(E, y - 0.05, ridge), p(E, fore, M)], v3(1, 0, 0));
    if (year >= 2026) yardGable(kit, W, B, M, ridge, [back, y - 0.05, fore], detail);
    // the kitchen, lower, in front of it
    const k = facade(kit, K, oz - 3.55, -1, 0), g = facade(kit, (K + E + 1.8) / 2, oz, 0, 1), w = (E + 1.8 - K) / 2;
    wall(k, -3.55, 3.55, low, 12.2, [], detail, [], false); wall(g, -w, w, low, 12.2, [at([-1.6, 1.4], 0.9, 8, 9.2)], detail);
    tiled(kit, [K, M, E + 1.8, oz], 12.2, 13.5, 'x', detail, { ends: ['gable', 'gable'], over: 0.35 }); kit.material = 'white'; facade(kit, E + 1.8, (M + oz) / 2, 1, 0).panel(-3.55, 3.55, low, 12.2, 0);
    // the chimney: a slab as wide as the hearth, drawn in once, with a plain cap
    kit.material = 'limeAsh'; const x = K + 2.25;
    const slab = (y0: number, y1: number, hw: number, z0: number, z1: number) => kit.box(x, (z0 + z1) / 2, y0, y1, hw, (z1 - z0) / 2);
    slab(low, 15.1, 2.35, oz - 4.2, oz - 1.5); slab(15.1, 18.35, 2.2, oz - 2.95, oz - 1.6);
    if (detail < 2) { kit.material = 'stone'; slab(18.35, 18.5, 2.32, oz - 3.07, oz - 1.48); slab(18.5, 18.7, 2.2, oz - 2.95, oz - 1.6); }
  });
}

/** The end of the refectory on the yard of the old bell tower: an oval window with bars, a green door in a low porch under a slab, a stone band under the verge.
 * Street View, June 2020, _E6bDVetYokuC559f_beLg, from two headings, which agree to 0.1 m; scaled to the height of the gable in the laser survey (ticket 1428). */
function yardGable(kit: MeshKit, x: number, B: number, M: number, ridge: number, [back, top, fore]: readonly number[], detail: Detail) {
  const p = (d: number, h: number, u: number) => v3(x - d, h, B + u), OUT = v3(-1, 0, 0), yard = 12.15, c = 5.5, h = 14;
  if (detail === 2) { // from afar the two dark places
    kit.material = 'glass'; kit.quad(p(.04, h - .36, c - .5), p(.04, h - .36, c + .5), p(.04, h + .36, c + .5), p(.04, h + .36, c - .5), OUT);
    kit.material = 'doorGreen'; kit.quad(p(.04, yard, 8.1), p(.04, yard, 9.25), p(.04, yard + 1.8, 9.25), p(.04, yard + 1.8, 8.1), OUT); return;
  }
  kit.material = 'stone';
  for (const [u0, h0, u1, h1] of [[0, back, ridge - B, top], [ridge - B, top, M - B, fore]]) { kit.quad(p(.09, h0 - .26, u0), p(.09, h1 - .26, u1), p(.09, h1, u1), p(.09, h0, u0), OUT); kit.quad(p(0, h0 - .26, u0), p(0, h1 - .26, u1), p(.09, h1 - .26, u1), p(.09, h0 - .26, u0), v3(0, -1, 0)); }
  // the porch: two cheeks and a head about the door
  const [d0, d1, a, b, out] = [8.1, 9.25, 7.55, 9.85, .35], block = (u0: number, u1: number, y0: number, y1: number, d: number) => kit.box(x - d / 2, B + (u0 + u1) / 2, y0, y1, d / 2, (u1 - u0) / 2);
  kit.material = 'white'; block(a, d0, yard - .5, yard + 2.04, out); block(d1, b, yard - .5, yard + 2.04, out); block(d0, d1, yard + 1.8, yard + 2.04, out);
  kit.material = 'stoneOld'; block(a - .2, b + .05, yard + 2.04, yard + 2.15, out + .15); block(d0, d1, yard - .5, yard + .04, out - .02);
  kit.material = 'doorGreen'; kit.quad(p(.06, yard + .04, d0), p(.06, yard + .04, d1), p(.06, yard + 1.8, d1), p(.06, yard + 1.8, d0), OUT);
  const n = detail ? 12 : 20, ring = (d: number, w: number, r: number) => Array.from({ length: n }, (_, i) => p(d, h + r * Math.sin(i / n * 2 * Math.PI), c + w * Math.cos(i / n * 2 * Math.PI)));
  kit.material = 'stone'; const [wide, inner, deep] = [ring(.07, .9, .63), ring(.07, .66, .41), ring(.01, .66, .41)];
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; kit.quad(wide[i], wide[j], inner[j], inner[i], OUT); kit.quad(inner[i], inner[j], deep[j], deep[i], p(.01, h, c).sub(inner[i])); }
  kit.loft(ring(0, .9, .63), wide); kit.material = 'glass'; kit.fan(ring(.012, .66, .41), OUT);
  kit.material = 'doorGreen'; block((d0 + d1) / 2 - .02, (d0 + d1) / 2 + .02, yard + .04, yard + 1.8, .09);
  kit.material = 'iron'; const bar = (u0: number, u1: number, y0: number, y1: number) => kit.quad(p(.04, y0, u0), p(.04, y0, u1), p(.04, y1, u1), p(.04, y1, u0), OUT);
  for (const k of [-.44, -.22, 0, .22, .44]) { const r = .41 * Math.sqrt(1 - (k / .66) ** 2); bar(c + k - .012, c + k + .012, h - r, h + r); }
  for (const k of [-.2, 0, .2]) { const w = .66 * Math.sqrt(1 - (k / .41) ** 2); bar(c - w, c + w, h + k - .012, h + k + .012); }
}

/** The bank behind the yard, measured on the laser ground of 2024 in the axes of the college: x along it, then a depth or a height over its floor. */
type Line = readonly Pt[];
const on = (line: Line, x: number) => { let i = 1; while (i < line.length - 1 && x > line[i][0]) i++; const [[a, h], [b, k]] = [line[i - 1], line[i]]; return h + (k - h) * Math.min(1, Math.max(0, (x - a) / (b - a))); };
const BANK = {
  /** the wall of the yard; a narrow step 6.95 up lies on it, a wedge that ends where the two walls meet at x 10 */
  front: [[-7.7, -30.7], [10, -31.15], [16.9, -32.3]] as Line, step: 6.95,
  /** the upper wall, with the way behind it, 11.3 down to 7.1 */
  wall: [[-16.2, -36.4], [-7.7, -36], [10, -31.2], [16.9, -32.35], [17.5, -34.4], [29.4, -34.4]] as Line, way: [[-16.2, 11.35], [29.4, 7.05]] as Line,
  /** where the way ends and the lawn begins to rise, and the edge of what the relief of the scene (cells of 15 m) cannot hold */
  verge: [[-16.2, -42], [-10, -41], [-2, -39.6], [10, -38.3], [18, -38.7], [29.4, -40]] as Line,
  end: [[-16.2, -45], [10, -45], [14, -42], [29.4, -42]] as Line, hill: [[-16.2, 11.7], [-8, 11.85], [2, 11.6], [10, 11.1], [14, 9.55], [18, 9], [29.4, 7.8]] as Line,
};

/** The yard on its rock, a storey over the street, and the bank behind it. The ground of the scene is level with the street under a building. */
function yard(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  const x0 = -7.7, x1 = 16.9, deep = -1, rim = 0.3, { front, step, wall, way, verge, end, hill } = BANK;
  // (the drive behind the college came with the works of the 1940s; what lay there before nobody tells)
  const drive = year >= REBUILT;
  const far = detail === 2, xs = far ? [-16.2, x0, 10, x1, 29.4] : [-16.2, x0, -2, 4, 10, 14, x1, 17.5, 22, 29.4], S = v3(0, 0, 1), N = v3(0, 0, -1);
  for (let i = 1; i < xs.length; i++) {
    const [p, q] = [xs[i - 1], xs[i]], at = (line: Line, h: Line | number, x: number) => v3(x, typeof h === 'number' ? h : on(h, x), on(line, x));
    const strip = (a: Line, h: Line | number, b: Line, k: Line | number) => kit.quad(at(a, h, p), at(a, h, q), at(b, k, q), at(b, k, p), UP);
    const inYard = p >= x0 && q <= x1, over = (x: number) => on(way, x) + (inYard && !far ? rim : 0);
    if (inYard) {
      kit.material = 'gravel'; kit.quad(v3(p, YARD, REAR), v3(q, YARD, REAR), at(front, YARD, q), at(front, YARD, p), UP);
      kit.material = 'plaster';
      if (p < 10) kit.quad(at(front, deep, p), at(front, deep, q), at(front, step, q), at(front, step, p), S);
      if (!far) kit.quad(v3(p, on(way, p), on(wall, p)), v3(q, on(way, q), on(wall, q)), v3(q, over(q), on(wall, q)), v3(p, over(p), on(wall, p)), N);
    }
    kit.material = 'plaster'; const foot = inYard && p < 10 ? step : deep;
    kit.quad(v3(p, foot, on(wall, p)), v3(q, foot, on(wall, q)), v3(q, over(q), on(wall, q)), v3(p, over(p), on(wall, p)), S);
    kit.quad(at(end, deep, p), at(end, deep, q), at(end, hill, q), at(end, hill, p), N);
    kit.material = 'lawn'; if (inYard && p < 10) strip(front, step, wall, step);
    if (far && !drive) strip(wall, way, end, hill); else { strip(verge, way, end, hill); if (drive) kit.material = 'asphalt'; strip(wall, way, verge, way); }
  }
  kit.material = 'plaster';
  for (const [x, s] of [[xs[0], -1], [29.4, 1]]) {
    const w = on(wall, x), v = on(verge, x), e = on(end, x), h = on(way, x);
    kit.quad(v3(x, deep, v), v3(x, deep, w), v3(x, h, w), v3(x, h, v), v3(s, 0, 0)); kit.quad(v3(x, deep, e), v3(x, deep, v), v3(x, h, v), v3(x, on(hill, x), e), v3(s, 0, 0));
  }
  // the end of the step by the wing
  kit.quad(v3(x0, deep, -36), v3(x0, deep, -30.7), v3(x0, step, -30.7), v3(x0, step, -36), v3(-1, 0, 0));
  if (detail) return;
  kit.material = 'stone'; for (let i = 1; i < 5; i++) { const [p, q] = [xs[i], xs[i + 1]].map((x) => Math.min(x, 9)); if (q > p) kit.box((p + q) / 2, (on(front, p) + on(front, q)) / 2, step, step + 0.15, (q - p) / 2, 0.2); }
}

/** The ground before the south wing, held up by a wall: a pointed kitchen garden behind a high wall until the works of 1944-49, since then a paved terrace with a curved edge. */
function terrace(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  const old = year < REBUILT, top = TERRACE, back = BACK, edge: readonly Pt[] = terraceEdge(year, detail ? 5 : 12);
  const level = (x: number) => top - (x - SOUTH) * 0.012, foot = (x: number, z: number) => Math.min(ground(x, z), ground(x + 1, z + 1)) - 0.6, rim = old ? 1.9 : 0.28;
  kit.material = old ? 'earth' : 'paving';
  for (let i = 0; i < edge.length - 1; i++) { const a = edge[i], b = edge[i + 1]; kit.tri(v3(SOUTH, level(SOUTH), back), v3(a[0], level(a[0]), a[1]), v3(b[0], level(b[0]), b[1]), UP); }
  for (let i = 0; i < edge.length - 1; i++) {
    const a = edge[i], b = edge[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, out = v3(nx, 0, nz), y = (q: Pt) => level(q[0]) + rim, inner = (q: Pt, h: number) => v3(q[0] - nx * 0.45, h, q[1] - nz * 0.45);
    kit.material = 'plaster'; kit.quad(v3(a[0], foot(...a), a[1]), v3(b[0], foot(...b), b[1]), v3(b[0], y(b), b[1]), v3(a[0], y(a), a[1]), out);
    kit.quad(inner(a, y(a) - rim - 0.1), inner(b, y(b) - rim - 0.1), inner(b, y(b)), inner(a, y(a)), v3(-nx, 0, -nz));
    kit.material = 'stone'; kit.quad(v3(a[0], y(a), a[1]), v3(b[0], y(b), b[1]), inner(b, y(b)), inner(a, y(a)), UP);
  }
  if (old || detail) return;
  // the railing: tall posts with bands of iron hung between them over a low rail
  kit.material = 'iron';
  const post = edge.filter((_, i) => i > 0), on = (q: Pt, h: number) => v3(q[0] - 0.2, level(q[0]) + rim + h, q[1] - 0.2);
  post.forEach((a, i) => {
    kit.beam(on(a, 0), on(a, 1.55), 0.05, 0.05, v3(1, 0, 0)); const b = post[i + 1]; if (!b) return;
    const m = (t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], sag = (t: number) => 0.6 + 0.8 * (2 * t - 1) ** 2;
    kit.beam(on(a, 0.58), on(b, 0.58), 0.03, 0.03, UP);
    for (let k = 0; k < 6; k++) kit.beam(on(m(k / 6), sag(k / 6)), on(m((k + 1) / 6), sag((k + 1) / 6)), 0.025, 0.05, UP);
    for (let k = 1; k < 5; k++) kit.beam(on(m(k / 5), 0), on(m(k / 5), 0.58), 0.02, 0.02, v3(1, 0, 0));
  });
}

export const santaRita: Builder = (own, _it, land, detail, year) => within(own, { u: 0, v: 0, nx: -Math.sin(TURN), nz: Math.cos(TURN), size: [0, 0, 0] }, land, (kit, ground) => {
  street(kit, ground, detail, year); northEnd(kit, ground, detail, year); wings(kit, ground, detail); refectory(kit, ground, detail, year); yard(kit, ground, detail, year); terrace(kit, ground, detail, year);
});
