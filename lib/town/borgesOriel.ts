import { Vector3 } from 'three';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { strip } from '../../src/world3d/landmarks/parts.ts';
import { balusters } from './bandeira540.ts';
import { dress, type Front, type wallOf } from './castro479.ts';
import type { House } from './city.ts';
import { d, w } from './flores483.ts';
import type { Hole, Look } from './houses.ts';

// №1674, Rua Ferreira Borges 8: a round oriel from the doorway to the attic between two halves with three lights, a long iron balcony and a row of small ones, the attic behind a balustrade.
// Measured on Street View of April 2014 (6MLgEouFM_Q0ftU-Rk-y_Q), the width from the plan, the eaves of the attic from the laser (47.63 m). Seen about 1950 on delcampe-391121157 and in the 1970s
// on portugal-974. Its date is not known; the style is of 1905–1925, so it stands in 1934 too. Dossier: year-1960/rua-ferreira-borges-houses.md. The carving is left to the sculptor.
export const ROUND_ORIEL = 598432944;
type Wall = ReturnType<typeof wallOf>;
type Pt = readonly [u: number, out: number];

const FLOORS = [5.2, 4.6, 4, 3.5, 2.12], MID = 7.31, HALF = 1.45, FLAT = 0.74, REACH = 0.85;
/** Both halves alike about the oriel. */
const both = (us: readonly number[]) => [...us, ...us.map((u) => 2 * MID - u).reverse()];
const lights = (us: readonly number[], half: number, y0: number, y1: number, more: Partial<Hole> = {}) => both(us).map((u) => w(u, half, y0, y1, more));

/** The line of the oriel in plan: a flat face with a light, quarter rounds to the wall. `by` carries it outwards. */
const bow = (by: number, n: number): Pt[] => {
  const turn = Array.from({ length: n + 1 }, (_, k) => { const a = k / n * Math.PI / 2; return [(HALF - FLAT + by) * Math.cos(a) + FLAT, (REACH + by) * Math.sin(a)] as const; });
  return [...turn.map(([x, o]) => [MID - x, o] as const), ...[...turn].reverse().map(([x, o]) => [MID + x, o] as const)];
};
/** A course along the whole front that goes round the oriel. */
const course = (l: number, by: number, n: number, a = 0, b = l): Pt[] => [[a, by], ...bow(by, n).filter(([, o]) => o > by + 0.01), [b, by]];

const front: Front = {
  floors: FLOORS,
  look: { wall: 'limeCream', band: 'stoneOld', wide: 0.16, frame: 'white' },
  rows: { 0: [
    [w(3.45, 2.4, 0.1, 3.8, { pane: 'shop', colour: 'timberDark' }), d(MID, 0.8, 3.25, { colour: 'timberDark', rise: 0.8, fanlight: true }), w(2 * MID - 3.45, 2.4, 0.1, 3.8, { pane: 'shop', colour: 'timberDark' })],
    lights([1.7, 3.35, 5], 0.52, 0.12, 3, { grid: [2, 3], sill: false }),
    lights([1.95, 4.65], 0.74, 0.05, 2.1, { rise: 0.45, grid: [2, 3], sill: false }),
    lights([2, 4.65], 0.56, 0.1, 1.95, { grid: [2, 2], sill: false, balcony: 'iron' }),
    lights([2.1, 4.6], 0.62, 0.95, 1.65, { grid: [2, 1], sill: false }),
  ] },
  draw: ({ kit, side, levels, detail }) => {
    if (levels.length < 5) return;
    const f = side(0), n = detail === 2 ? 2 : detail ? 4 : 8, [y0, y1, y2, y3, y4] = levels, l = f.l;
    const plan = (line: readonly Pt[]) => line.map(([u, o]) => { const [x, z] = f.point(u, o); return [x, z] as [number, number]; });
    const wall: Pt[] = [[0, -0.02], [l, -0.02]], inner = (line: readonly Pt[]) => plan(line.map(([u], k) => [wall[0][0] + (wall[1][0] - wall[0][0]) * (k ? k === line.length - 1 ? 1 : u / l : 0), -0.02]));
    const round = (paint: string, by: number, low: number, high: number) => { const line = course(l, by, n); kit.material = paint; strip(kit, inner(line), plan(line), low, high); };
    // the oriel, a closed body against the wall
    const body = bow(0, n); kit.material = 'limeCream';
    strip(kit, plan(body.map(([u]) => [u, -0.02])), plan(body), y1 - 0.1, y4);
    // its foot over the doorway draws in to two brackets
    for (let k = 0; k < (detail ? 1 : 3); k++) { const s = detail ? 0.55 : 0.8 - k * 0.24, line = bow(0, n).map(([u, o]) => [MID + (u - MID) * (0.75 + s * 0.25), o * s] as const); kit.material = 'stoneOld'; const t = y1 - 0.1 - k * 0.2; strip(kit, plan(line.map(([u]) => [u, -0.02])), plan(line), t - (detail ? 0.5 : 0.2), t); }
    if (detail < 2) for (const u of [MID - 1.02, MID + 1.02]) { f.block(u - 0.14, u + 0.14, y1 - 1.25, y1 - 0.5, 0, 0.3); }
    round('stoneOld', 0.14, y1 - 0.14, y1 + 0.02); round('stoneOld', 0.34, y4 - 0.2, y4 + 0.02);
    if (detail < 2) round('stoneOld', 0.14, y4 - 0.42, y4 - 0.2);
    // balustrades before the lights of the first floor and before the attic
    for (const [y, by, tall] of [[y1 + 0.02, 0.12, 0.8], [y4 + 0.02, 0.18, 1.05]] as const) {
      const line = bow(by - 0.06, n), deep = (o: number) => line.map(([u, v]) => { const k = Math.max(0, (Math.abs(u - MID) - FLAT) / (HALF - FLAT)); return [u - Math.sign(u - MID) * o * Math.min(1, k), v - o * (1 - Math.min(1, k) * 0.5)] as const; });
      kit.material = 'limeCream';
      for (const [a, b] of [[0.3, MID - HALF - 0.1], [MID + HALF + 0.1, l - 0.3]]) balusters(f, a, b, y, by - 0.02, detail, tall, 0.26);
      if (detail === 2) { strip(kit, plan(deep(0.1)), plan(line), y, y + tall); continue; }
      strip(kit, plan(deep(0.14)), plan(line), y, y + 0.12); strip(kit, plan(deep(0.16)), plan(bow(by, n)), y + tall - 0.12, y + tall);
      const at = (k: number) => { const s = k * (line.length - 1), i = Math.min(line.length - 2, Math.floor(s)), t = s - i; return [line[i][0] + (line[i + 1][0] - line[i][0]) * t, line[i][1] + (line[i + 1][1] - line[i][1]) * t - 0.07] as const; };
      const posts = detail ? 8 : 17;
      for (let k = 0; k <= posts; k++) { const [u, o] = at(k / posts); if (o > 0.12) f.slab(u - 0.05, u + 0.05, y + 0.12, y + tall - 0.12, o - 0.05, o + 0.05); }
      for (const u of [0.16, l - 0.16]) f.slab(u - 0.16, u + 0.16, y, y + tall + 0.06, by - 0.2, by + 0.16);
    }
    kit.material = 'stoneOld'; // a small spire on the oriel
    { const [x, z] = f.point(MID, REACH - 0.02), top = y4 + 1.07; kit.beam(new Vector3(x, top, z), new Vector3(x, top + 0.75, z), 0.1, 0.1, new Vector3(f.n[0], 0, f.n[1])); f.slab(MID - 0.16, MID + 0.16, top, top + 0.16, REACH - 0.18, REACH + 0.14); }
    lightsOfOriel(kit, f, [y1, y2, y3], detail);
    // the long balcony of the second floor and the small one of the oriel above it
    const long = [[0.35, 0.78] as const, ...bow(0.42, n).filter(([, o]) => o > 0.79), [l - 0.35, 0.78] as const], short = bow(0.3, n).filter(([u]) => Math.abs(u - MID) < 1.25);
    iron(kit, f, long, y2, detail, (u) => u > MID - HALF && u < MID + HALF ? 0.4 : -0.02); if (detail < 2) iron(kit, f, short, y3, detail, () => 0.3);
    if (detail > 1) return;
    kit.material = 'stoneOld'; // columns between the three lights, rusticated strips at both ends, a frame round each shop
    for (const u of both([2.525, 4.175])) { f.block(u - 0.13, u + 0.13, y1 + 0.75, y1 + 2.95, 0, 0.2); f.block(u - 0.19, u + 0.19, y1 + 2.95, y1 + 3.15, 0, 0.26); }
    for (const [a, b] of [[1, 5.7], [l - 5.7, l - 1]]) f.block(a, b, y1 + 3.15, y1 + 3.35, 0, 0.18);
    for (const a of [0, l - 0.5]) for (let y = y0; y < y1 - 0.4; y += 0.5) f.block(a, a + 0.5, y + 0.03, y + 0.47, 0, 0.08);
    for (const a of [0.08, l - 0.5]) f.block(a, a + 0.42, y1 + 0.02, y4 - 0.42, 0, 0.07);
    if (!detail) for (const u of both([1.1, 3.3, 5.4])) f.block(u - 0.1, u + 0.1, y2 - 0.5, y2 - 0.16, 0, 0.5);
  },
};

/** The slab and the rail of a balcony along a line before the wall. */
function iron(kit: MeshKit, f: Wall, line: readonly Pt[], y: number, detail: number, back: (u: number) => number) {
  const at = ([u, o]: Pt, h: number, by = 0) => { const [x, z] = f.point(u, o - by); return new Vector3(x, h, z); }, up = new Vector3(0, 1, 0), flat = (q: readonly Pt[]) => q.map((p) => f.point(...p) as unknown as [number, number]);
  kit.material = 'stoneOld'; strip(kit, flat(line.map(([u, o], k) => [u, k && k < line.length - 1 ? Math.min(back(u), o - 0.1) : -0.02])), flat(line), y - 0.16, y);
  kit.material = 'iron';
  for (let k = 0; k + 1 < line.length; k++) {
    const [a, b] = [line[k], line[k + 1]], long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (const [h, t] of detail > 1 ? [[0.95, 0.06]] : [[0.95, 0.05], [0.78, 0.025], [0.1, 0.03]]) kit.beam(at(a, y + h, 0.05), at(b, y + h, 0.05), t, t, up);
    if (detail > 1) continue;
    const n = Math.max(1, Math.round(long / (detail ? 0.6 : 0.15))), p = (t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], n3 = new Vector3(f.n[0], 0, f.n[1]);
    for (let j = 0; j < n; j++) kit.beam(at(p(j / n), y, 0.05), at(p(j / n), y + 0.95, 0.05), 0.022, 0.022, n3);
    if (!detail) for (let j = 0; j + 1 < n; j += 2) { kit.beam(at(p(j / n), y + 0.12, 0.05), at(p((j + 2 > n ? n : j + 2) / n), y + 0.76, 0.05), 0.02, 0.02, n3); kit.beam(at(p(j / n), y + 0.76, 0.05), at(p((j + 2 > n ? n : j + 2) / n), y + 0.12, 0.05), 0.02, 0.02, n3); }
  }
  for (const end of [line[0], line.at(-1)!]) for (const h of detail > 1 ? [0.95] : [0.95, 0.1]) kit.beam(at([end[0], 0], y + h), at(end, y + h, 0.05), 0.04, 0.04, up);
}

/** One light on each floor in the flat face of the oriel: two with round heads, a straight one on top. */
function lightsOfOriel(kit: MeshKit, f: Wall, [y1, y2, y3]: readonly number[], detail: number) {
  const out = new Vector3(f.n[0], 0, f.n[1]), put = (u: number, y: number, o: number) => { const [x, z] = f.point(MID + u, REACH + o); return new Vector3(x, y, z); };
  for (const [low, spring, round] of [[y1 + 0.12, y1 + 2.9, true], [y2 + 0.05, y2 + 2.45, true], [y3 + 0.05, y3 + 2, false]] as const) {
    const sheet = (paint: string, half: number, by: number, o: number) => {
      kit.material = paint; kit.quad(put(-half, low, o), put(half, low, o), put(half, spring + (round ? 0 : by), o), put(-half, spring + (round ? 0 : by), o), out);
      if (round) { const m = detail ? 5 : 10; for (let j = 0; j < m; j++) { const [p, q] = [j, j + 1].map((v) => v / m * Math.PI); kit.tri(put(0, spring, o), put(half * Math.cos(p), spring + half * Math.sin(p), o), put(half * Math.cos(q), spring + half * Math.sin(q), o), out); } }
    };
    sheet('stoneOld', 0.7, 0.14, 0.012); sheet('white', 0.56, 0, 0.022); 
    kit.material = 'glass'; for (const s of [-1, 1]) { const [a, b] = [0.04, 0.49].map((v) => v * s).sort((p, q) => p - q); kit.quad(put(a, low + 0.1, 0.032), put(b, low + 0.1, 0.032), put(b, spring - 0.06, 0.032), put(a, spring - 0.06, 0.032), out); }
    if (round) { const m = detail ? 5 : 10; for (let j = 0; j < m; j++) { const [p, q] = [j, j + 1].map((v) => v / m * Math.PI); kit.tri(put(0, spring + 0.03, 0.032), put(0.48 * Math.cos(p), spring + 0.03 + 0.46 * Math.sin(p), 0.032), put(0.48 * Math.cos(q), spring + 0.03 + 0.46 * Math.sin(q), 0.032), out); } }
  }
}

export const borgesOriel = (h: House, look: Look, year: number): Look => h.seed === ROUND_ORIEL && year >= 1905 && h.outline?.length === 12 ? dress(h, { ...look, roof: { ...look.roof, over: 0.12 } }, front) : look;
