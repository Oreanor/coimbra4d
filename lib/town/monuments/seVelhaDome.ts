import { UP, facade, rect, swept, turned, v3, type MeshKit } from './medievalKit.ts';
import { flat, hole, pyramid, type P2 } from './medievalParts.ts';
import { along, archivolt, beads, face, shaft, stones } from './seVelhaParts.ts';
import type { Detail } from '../build.ts';

// The tower over the old cathedral's crossing and what stood on it.
// MEASURED: dossiers/se-velha-brief.md, section 8 (sheets of 1962, photographs of 2026). LIKELY: the tower is of the 13th century.
// GUESSED: the roof over the crossing before it; the needle's height and its steps (Baldi's view of 1669 only); the year of the small bell arch.

export const CROSS = 4.65, AXIS = -32.7, SPIRE = 1275, NECK = 23.28;
const EAST: P2[] = [[-4.65, -37.3], [-4.2, -37.95], [-3.1, -37.95], [-2.55, -37.3]];

export function crossing(kit: MeshKit, detail: Detail, year: number) {
  const m = stones(year), r = CROSS, z = AXIS;
  if (year < 1230) { kit.material = 'tileOld'; pyramid(kit, [-r, z - r, r, z + r], 17.7, 20, 0, detail === 0 ? 1 : detail); return; }
  // seen from outside, left to right: west, south, east, north
  const sides: [P2, P2][] = [[[-r, z + r], [r, z + r]], [[r, z + r], [r, z - r]], [[r, z - r], [-r, z - r]], [[-r, z - r], [-r, z + r]]], walled = year >= 1800 && year < 1950, ring = 1.08;
  for (const [a, b] of sides) {
    const { f, half } = face(kit, a, b), pair = [-1.13, 1.13].map((u) => ({ ...hole(u, ring * 2, 18.4, 0), spring: 20.815, rise: ring }));
    kit.material = m.wall;
    if (detail === 2) { f.panel(-half, half, 16.9, NECK, 0); kit.material = walled ? 'stoneDark' : 'glass'; f.panel(-1.7, 1.7, 18.5, 21.1, 0.05); continue; }
    if (detail === 1) { f.panel(-half, half, 16.9, NECK, 0); kit.material = 'stoneDark'; for (const q of pair) f.fill({ ...q, half: 0.95, rise: 0.95 }, 0.03, 5); kit.material = walled ? 'rough' : 'glass'; for (const q of pair) f.fill({ ...q, half: 0.485, rise: 0.485 }, 0.07, 4); }
    else {
      // each window: a jamb with a shaft, three rolls, a hood with balls; a flat arch over the two
      f.wall(-half, half, 16.9, 18.4, [], 2); f.wall(-half, half, 18.4, NECK, pair, 10);
      for (const q of pair) {
        kit.material = m.trim; const g = facade(kit, f.at(q.u, 0, 0).x, f.at(q.u, 0, 0).z, f.out.x, f.out.z), P = (u: number, d: number): P2 => { const p = g.at(u, 0, d); return [p.x, p.z]; };
        for (const path of [[P(-ring, 0), P(-ring, -0.3), P(-0.485, -0.3), P(-0.485, -0.5)], [P(0.485, -0.5), P(0.485, -0.3), P(ring, -0.3), P(ring, 0)]]) { along(kit, path, [[0, 18.4], [0, 20.82]], false); along(kit, path, [[0, 20.5], [0.12, 20.6], [0.12, 20.72], [0, 20.75]], false); }
        archivolt(g, 0, 20.815, [[ring, 0], [ring, 0.05], [0.97, 0.06], [0.94, -0.02], [0.92, -0.1], [0.84, -0.03], [0.76, -0.12], [0.74, -0.2], [0.67, -0.14], [0.59, -0.22], [0.57, -0.3], [0.485, -0.32], [0.485, -0.5]], 8); beads(g, 0, 20.815, 1.02, 0.055, 0.05, 0.4);
        for (const s of [-1, 1]) { const p = g.at(s * 0.82, 0, -0.14); shaft(kit, p.x, p.z, 0.085, 18.4, 18.65, 20.05, 20.5); }
        const c = (u: number, d: number) => g.at(u, 18.41, d); kit.quad(c(-ring, 0), c(ring, 0), c(ring, -0.5), c(-ring, -0.5), UP);
        kit.material = walled ? 'rough' : 'glass'; g.fill({ u: 0, half: 0.485, y0: 18.4, spring: 20.815, rise: 0.485 }, -0.48, 8); if (!walled) { kit.material = 'iron'; for (const y of [19, 19.6, 20.2, 20.8]) g.panel(-0.48, 0.48, y, y + 0.03, -0.45); g.panel(-0.015, 0.015, 18.4, 21.29, -0.45); }
      }
      kit.material = m.trim; archivolt(f, 0, 20.72, [[2.45, 0], [2.45, 0.05], [2.27, 0.05], [2.25, 0]], 12);
      // spouts under the cornice, at the corners and in the middle
      kit.material = m.high; for (const u of [-half + 0.35, 0, half - 0.35]) kit.beam(f.at(u, 22.62, 0), f.at(u, 22.72, 0.55), 0.17, 0.2, UP, [false, true]);
    }
    kit.material = m.trim; for (const [u0, u1] of [[-half, -2.24], [2.24, half]]) along(kit, [f.at(u0, 0, 0), f.at(u1, 0, 0)].map((p): P2 => [p.x, p.z]), [[0, 20.44], [0.1, 20.5], [0.12, 20.6], [0, 20.66]], false);

  }
  // the two eastern corners stand forward as half octagons, for the stairs
  if (detail < 2) for (const s of [-1, 1]) {
    const path = (s > 0 ? EAST.map(([x, w]): P2 => [-x, w]) : [...EAST].reverse()), high = [16.9, 20.44, 20.66, NECK]; kit.material = m.wall; along(kit, path, [[0, high[0]], [0, NECK]], false); kit.material = m.trim; along(kit, path, [[0, 20.44], [0.12, 20.5], [0.12, 20.6], [0, 20.66]], false);
    kit.material = 'dark'; const f = facade(kit, s * 3.65, -37.95, 0, -1); f.panel(-0.06, 0.06, 19.9, 20.4, 0.03); kit.material = m.wall; kit.fan(path.map(([x, w]) => v3(x, NECK, w)), UP);
    kit.material = 'stoneAnca'; along(kit, path, [[0, 22.95], [0.06, 23], [0.2, 23.1], [0.25, 23.13], [0.25, NECK]], false); kit.quad(v3(path[0][0], NECK, path[0][1]), v3(path[3][0], NECK, path[3][1]), v3(path[2][0], NECK, path[2][1] - 0.25), v3(path[1][0], NECK, path[1][1] - 0.25), UP);
  }
  const plan = rect(-r, z - r, r, z + r); kit.material = m.trim;
  if (detail < 2) { swept(kit, plan, [[0, 17.95], [0.16, 18], [0.12, 18.1], [0, 18.15]], false); kit.material = 'stoneAnca'; swept(kit, plan, [[0, 22.95], [0.06, 23], [0.2, 23.1], [0.25, 23.13], [0.25, NECK]]); } else flat(kit, [-r, z - r, r, z + r], NECK);
  if (year < SPIRE) { kit.material = 'tileOld'; pyramid(kit, [-r, z - r, r, z + r], NECK, NECK + 2.4, 0.3, detail); return; }
  if (year >= 1711) dome(kit, detail);
}

/** The dome of about 1711: rows of scale tiles, white and dark blue by turns, eight green ribs; on it a blind lantern of white stone with an iron angel. Its shape by the photographs of 2026, its height by the raw points of 2024: 50 on the tiles, within 0.1 m, and the lantern’s cornice at 31.6. */
function dome(kit: MeshKit, detail: Detail) {
  const z = AXIS, n = [24, 12, 6][detail], turn = Math.PI / n, line: P2[] = [[3.32, 23.95], [3.3, 24.65], [3.22, 25.35], [3, 25.9], [2.73, 26.45], [2.27, 26.95], [1.5, 27.45]];
  if (detail === 2) { kit.material = 'azulejo'; turned(kit, 0, z, [[3.4, NECK], [3.2, 25.35], [2.4, 26.85], [1.3, 27.55]], n, turn); kit.material = 'stoneAnca'; turned(kit, 0, z, [[1.1, 27.45], [1.1, 31.65], [0, 32.95]], 5); return; }
  kit.material = 'stoneAncaOld'; turned(kit, 0, z, [[4, NECK - 0.02], [4, 23.5], [3.75, 23.52], [3.75, 23.72], [3.5, 23.74], [3.5, 23.93], [3.3, 23.95]], n, turn);
  if (detail === 1) { kit.material = 'azulejo'; turned(kit, 0, z, line, n, turn); }
  else {
    // 26 rows, evenly along the curve
    const len = line.slice(1).map((p, i) => Math.hypot(p[0] - line[i][0], p[1] - line[i][1])), all = len.reduce((a, b) => a + b, 0), on = (t: number): P2 => { let s = t * all, i = 0; while (i < len.length - 1 && s > len[i]) s -= len[i++]; const k = Math.min(1, s / len[i]); return [line[i][0] + (line[i + 1][0] - line[i][0]) * k, line[i][1] + (line[i + 1][1] - line[i][1]) * k]; }, ROWS = 26;
    for (let k = 0; k < ROWS; k++) { const [a, b] = [on(k / ROWS), on((k + 1) / ROWS)]; kit.material = k % 2 ? 'azulejoWhite' : 'azulejoBlue'; turned(kit, 0, z, [a, b], n, turn); }
    kit.material = 'azulejoRib'; for (let k = 0; k < 8; k++) { const e = k * Math.PI / 4, c = Math.cos(e), s = Math.sin(e); for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], p = (q: P2, w: number, o: number) => v3(c * (q[0] + o) - s * w, q[1] + (o > 0.05 ? 0.03 : 0), z + s * (q[0] + o) + c * w), out = v3(c, 0.5, s); for (const w of [-1, 1]) kit.quad(p(a, w * 0.08, -0.02), p(a, 0, 0.09), p(b, 0, 0.09), p(b, w * 0.08, -0.02), out.clone().add(v3(-s * w, 0, c * w))); } }
  }
  // the blind lantern
  const L = detail ? 8 : 16; kit.material = 'stoneAnca';
  turned(kit, 0, z, detail ? [[1.45, 27.4], [1.45, 28], [1.05, 28.05], [1.05, 30.65], [1.25, 31.35], [1.25, 31.6], [1.02, 31.65]] : [[1.45, 27.4], [1.5, 27.55], [1.42, 27.65], [1.42, 27.95], [1.15, 28.05], [1.05, 28.17], [1.05, 30.5], [1.12, 30.65], [1.12, 30.8], [1.08, 30.85], [1.08, 31.15], [1.16, 31.25], [1.25, 31.4], [1.25, 31.6], [1.02, 31.67]], L);
  kit.material = 'stoneAncaOld'; turned(kit, 0, z, [[1.02, 31.65], [0.97, 32.05], [0.78, 32.5], [0.5, 32.8], [0.15, 32.95], [0.12, 33.2], [0.2, 33.35], [0.12, 33.53], [0, 33.57]], detail ? 8 : 12);
  kit.material = 'stoneAnca';
  // on the cornice: obelisks at the corners, balls between
  for (const x of [-1, 1]) for (const w of [-1, 1]) { turned(kit, x * 4.22, z + w * 4.22, detail ? [[0.44, NECK], [0.44, 25.15], [0.28, 25.2], [0, 27.1]] : [[0.44, NECK], [0.44, 24.9], [0.52, 25], [0.52, 25.12], [0.4, 25.17], [0.24, 25.3], [0.29, 25.4], [0.05, 27]], 4, Math.PI / 4); if (!detail) ball(kit, x * 4.22, z + w * 4.22, 27.05, 0.12); }
  for (let k = 0; k < 4; k++) for (const u of [-1.43, 1.43]) { const e = k * Math.PI / 2, x = Math.cos(e) * 4.22 - Math.sin(e) * u, w = Math.sin(e) * 4.22 + Math.cos(e) * u; turned(kit, x, z + w, detail ? [[0.42, NECK], [0.42, 25]] : [[0.42, NECK], [0.42, 24.75], [0.49, 24.82], [0.49, 24.95], [0.2, 25.02], [0.1, 25.1]], 4, Math.PI / 4); ball(kit, x, z + w, 25.28, 0.23); }
  bellArch(kit, detail);
  if (detail) { kit.material = 'iron'; kit.beam(v3(0, 33.45, z), v3(0, 35.25, z), 0.2, 0.2, UP); return; }
  // eight scrolls round its foot, eight blind panels between pilasters
  for (let k = 0; k < 8; k++) {
    const e = (k + 0.5) * Math.PI / 4, c = facade(kit, Math.cos(e) * 1.02, z + Math.sin(e) * 1.02, Math.cos(e), Math.sin(e)), g = facade(kit, Math.cos(e - Math.PI / 8) * 1.02, z + Math.sin(e - Math.PI / 8) * 1.02, Math.cos(e - Math.PI / 8), Math.sin(e - Math.PI / 8));
    kit.material = 'stoneAnca'; g.block(-0.1, 0.1, 28.15, 30.5, 0, 0.12); c.surround(hole(0, 0.42, 28.45, 30.2), 0.07, 0.07, 5); kit.material = 'stoneAncaOld'; c.fill(hole(0, 0.42, 28.45, 30.2), 0.035, 5);
    const prof: P2[] = [[0.42, 28.03], [0.42, 28.25], [0.32, 28.37], [0.22, 28.45], [0.16, 28.7], [0.02, 28.77]]; kit.material = 'stoneAnca'; for (let i = 0; i + 1 < prof.length; i++) { const [a, b] = [prof[i], prof[i + 1]]; kit.quad(g.at(-0.08, a[1], a[0]), g.at(0.08, a[1], a[0]), g.at(0.08, b[1], b[0]), g.at(-0.08, b[1], b[0]), g.out.clone().add(v3(0, 0.6, 0))); for (const s of [-1, 1]) kit.quad(g.at(s * 0.08, a[1], 0), g.at(s * 0.08, a[1], a[0]), g.at(s * 0.08, b[1], b[0]), g.at(s * 0.08, b[1], 0), g.at(s, 0, 0).sub(g.at(0, 0, 0))); }
  }
  // the thin rail between them
  kit.material = 'iron'; for (let k = 0; k < 4; k++) { const e = k * Math.PI / 2, f = facade(kit, Math.cos(e) * 4.22, z + Math.sin(e) * 4.22, Math.cos(e), Math.sin(e)); for (const [a, b] of [[-3.9, -1.75], [-1.1, 1.1], [1.75, 3.9]]) { if (k === 1 && a === -1.1) continue; for (const y of [23.7, 24.15]) kit.beam(f.at(a, y, 0), f.at(b, y, 0), 0.035, 0.035, UP); for (let i = 1; i < 6; i++) { const u = a + (b - a) * i / 6; kit.beam(f.at(u, NECK, 0), f.at(u, 24.15, 0), 0.03, 0.03, f.out); } } }
  // the angel with his cross, a flat vane
  const c = facade(kit, 0, z, 0, 1), flatOf = (pts: P2[]) => { for (const [d, o] of [[0.03, 1], [-0.03, -1]] as const) for (let i = 1; i + 1 < pts.length; i++) kit.tri(c.at(...pts[0], d), c.at(...pts[i], d), c.at(...pts[i + 1], d), v3(0, 0, o)); };
  kit.beam(v3(0, 33.5, z), v3(0, 34.05, z), 0.06, 0.06, UP); flatOf([[-0.12, 33.85], [0.2, 33.9], [0.16, 34.5], [0.12, 34.8], [-0.12, 34.8], [-0.18, 34.45]]); flatOf([[0.1, 34.45], [0.5, 34.65], [0.42, 34.9], [0.1, 34.8]]); flatOf([[-0.1, 34.7], [-0.42, 34.87], [-0.42, 34.95], [-0.08, 34.81]]); flatOf([[-0.09, 34.8], [0.09, 34.8], [0.1, 34.95], [0, 35.05], [-0.1, 34.95]]); kit.beam(v3(-0.42, 34.55, z), v3(-0.42, 35.45, z), 0.04, 0.05, v3(0, 0, 1), [true, true]); kit.beam(v3(-0.58, 35.25, z), v3(-0.26, 35.25, z), 0.04, 0.05, v3(0, 0, 1), [true, true]);
}
const ball = (kit: MeshKit, x: number, z: number, y: number, r: number) => turned(kit, x, z, [[0, y - r], [r * 0.8, y - r * 0.6], [r, y], [r * 0.8, y + r * 0.6], [0, y + r]], 6);

/** A small bell arch on the west cornice, taken for one of the dome's own time. */
function bellArch(kit: MeshKit, detail: Detail) {
  const f = facade(kit, 0, AXIS + 4.36, 0, 1), g = facade(kit, 0, AXIS + 4.0, 0, -1), q = hole(0, 0.9, NECK, 26.1); kit.material = 'stoneAnca';
  if (detail) { for (const e of [f, g]) { for (const s of [-1, 1]) e.block(s * 0.6 - 0.15, s * 0.6 + 0.15, NECK, 26, -0.36, 0); e.block(-0.75, 0.75, 25.9, 26.4, -0.36, 0); } return; }
  for (const e of [f, g]) { e.wall(-0.75, 0.75, NECK, 26.3, [q], 6, e === f ? { depth: 0.36, reveal: 'stoneAnca' } : {}); kit.tri(e.at(-0.5, 26.3, 0), e.at(0.5, 26.3, 0), e.at(0, 26.75, 0), e.out); }
  for (const s of [-1, 1]) { facade(kit, s * 0.75, AXIS + 4.18, s, 0).panel(-0.18, 0.18, NECK, 26.3, 0); kit.quad(f.at(s * 0.5, 26.3, 0), f.at(s * 0.5, 26.3, -0.36), f.at(0, 26.75, -0.36), f.at(0, 26.75, 0), v3(s, 1, 0)); }
  f.block(-0.85, 0.85, 26.22, 26.32, -0.4, 0.04); turned(kit, 0, AXIS + 4.18, [[0.06, 26.7], [0.13, 26.85], [0, 27.05]], 5);
  kit.material = 'iron'; turned(kit, 0, AXIS + 4.18, [[0.3, 24.9], [0.22, 25.1], [0.17, 25.45], [0, 25.55]], 8); kit.material = 'timber'; kit.beam(v3(-0.45, 25.6, AXIS + 4.18), v3(0.45, 25.6, AXIS + 4.18), 0.12, 0.14, UP);
}

/**
 * The needle on the crossing, eight-sided, not one smooth cone but three storeys with ledges, four pinnacles round the lowest; clad in blue and white tiles in
 * 1635-43, taken down by bishop António de Vasconcelos e Sousa (1706-17), who put up today's dome (Craveiro 2011). It is dated to the second half
 * of the 13th century (Nogueira Gonçalves, after Alarcão, Coimbra 2022, pp. 49-50); Hoefnagel's view of 1566-67 leaves it out. Its ball was of copper.
 * GUESSED: its height of 44 m, between 36 and 52, and its steps, off Baldi's view of 1669; its eight sides; how the tiles were laid: in rows of the two colours.
 */
export function spire(kit: MeshKit, detail: Detail, year: number) {
  const z = AXIS, tiled = year >= 1635, n = 8, turn = Math.PI / 8, Y = NECK, stone = tiled ? 'stoneAnca' : 'stoneOld', main = tiled ? 'azulejo' : 'stoneDark';
  if (detail === 2) { kit.material = main; turned(kit, 0, z, [[4.1, Y - 0.1], [3.4, Y + 7], [1.7, Y + 22], [0, Y + 44]], 4, Math.PI / 4); return; }
  const STAGES: P2[][] = [[[4, 0], [3.6, 7]], [[2.9, 7.2], [1.8, 22]], [[1.6, 22.2], [0.8, 33]], [[0.7, 33.2], [0.1, 43.5]]];
  STAGES.forEach(([a, b], i) => {
    const rows = detail || !tiled ? 1 : Math.round((b[1] - a[1]) / 0.4), p = (t: number): P2 => [a[0] + (b[0] - a[0]) * t, Y + a[1] + (b[1] - a[1]) * t];
    for (let k = 0; k < rows; k++) { kit.material = rows === 1 ? main : k % 2 ? 'azulejoWhite' : 'azulejoBlue'; turned(kit, 0, z, [p(k / rows), p((k + 1) / rows)], n, turn); }
    if (i < 3) { const next = STAGES[i + 1][0], y = Y + b[1]; kit.material = stone; turned(kit, 0, z, [[b[0], y - 0.35], [b[0] + 0.28, y - 0.12], [b[0] + 0.28, y + 0.08], [next[0], Y + next[1] + 0.02]], n, turn); }
  });
  kit.material = stone; for (const x of [-1, 1]) for (const w of [-1, 1]) turned(kit, x * 3.75, z + w * 3.75, detail ? [[0.6, Y], [0.6, Y + 2.2], [0, Y + 5]] : [[0.6, Y - 0.05], [0.6, Y + 2], [0.75, Y + 2.15], [0.75, Y + 2.3], [0.5, Y + 2.45], [0.07, Y + 4.6], [0.14, Y + 4.75], [0, Y + 5]], 4, Math.PI / 4);
  if (detail === 0) for (let k = 0; k < 4; k++) for (const [r, y, h] of [[3.86, 2.6, 1.6], [2.52, 12.4, 1.3]] as const) { const e = k * Math.PI / 2, q = r * Math.cos(turn), f = facade(kit, Math.cos(e) * q, z + Math.sin(e) * q, Math.cos(e), Math.sin(e)); kit.material = stone; f.surround(hole(0, 0.6, Y + y, Y + y + h), 0.12, 0.14, 5); kit.material = 'dark'; f.fill(hole(0, 0.6, Y + y, Y + y + h), 0.08, 5); }
  kit.material = 'rust'; turned(kit, 0, z, [[0.1, Y + 43.4], [0.24, Y + 43.5], [0.3, Y + 43.75], [0.24, Y + 44], [0.04, Y + 44.1]], 7); kit.material = 'iron'; turned(kit, 0, z, [[0.04, Y + 44], [0.04, Y + 45.2]], 4); kit.beam(v3(-0.05, Y + 44.85, z), v3(0.75, Y + 44.85, z), 0.32, 0.03, v3(0, 0, 1), [true, true]);
}
