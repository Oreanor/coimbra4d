import { facade, turned, UP, v3 } from './cruzKit.ts';
import { run } from './novaUpper.ts';
import type { MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../../../src/world3d/landmarks/parts.ts';

// The two bell towers behind the shoulders of the front of the New Cathedral as they stand since the front was finished: an arch in each face, an entablature, a ball
// on every corner, an eight-sided stone roof and a small lantern on it. Measured on Conway's makers-365 (the left tower whole), the photograph Casa Comum 05524.000.153
// and makers-364 through their cameras, and on the laser survey of 2024: to about 10 cm (dossiers/se-nova-church.md). The foot of the arch is hidden: its height is assumed.
type P2 = readonly [number, number];
export const TOWER = { u: 11.1, z: -9.25, half: 3.2, top: 29.17 } as const;
const SILL = 24.1, SPRING = 27.09, WIDE = 0.84;
const ENTABLATURE: readonly P2[] = [[0, 28.02], [0.05, 28.06], [0.05, 28.22], [0.15, 28.28], [0.15, 28.38], [0.03, 28.41], [0.03, 28.7], [0.1, 28.77], [0.2, 28.84], [0.3, 28.97], [0.36, 29], [0.36, 29.17]];
const ROUGH: readonly P2[] = [[0, 28.3], [0.36, 29.17]];
const TURN = Math.PI / 8, OCT = 1 / Math.cos(TURN);

/** Near at hand the front holds only the core of a tower; its faces, roof and balls are carved in a mesh of their own (`fine`, novaArms.ts). */
export function novaTower(kit: MeshKit, s: number, detail: Detail, fine = false) {
  const x = s * TOWER.u, { z, half: h, top } = TOWER, square = (r: number): P2[] => [[x - r, z + r], [x + r, z + r], [x + r, z - r], [x - r, z - r]];
  const arch = { u: 0, half: WIDE, y0: SILL, spring: SPRING, rise: WIDE }, oct = (line: readonly P2[], n = 8) => turned(kit, x, z, line.map(([r, y]) => [r * (n === 8 ? OCT : Math.SQRT2), y]), n, n === 8 ? TURN : Math.PI / 4);
  if (!detail && !fine) { kit.material = 'stone'; kit.box(x, z, 12, 29, 2.4, 2.4, [false, false]); oct([[3, 29.4], [0.3, 33.6], [0.3, 35]], 8); return; }
  for (const [nx, nz] of [[0, 1], [1, 0], [0, -1], [-1, 0]] as const) {
    const f = facade(kit, x + nx * h, z + nz * h, nx, nz); kit.material = 'stone';
    if (detail) { f.panel(-h, h, 12, top, 0); kit.material = 'dark'; if (nx === -s) continue; if (detail === 1) f.fill(arch, 0.05, 3); else if (nz > 0) f.panel(-WIDE, WIDE, SILL, SPRING + 0.6, 0.05); continue; }
    f.panel(-h, h, 12, SILL - 0.3, 0); f.wall(-h, h, SILL - 0.3, 28.1, [arch], 10, { depth: 0.7, reveal: 'stone', back: 'dark' });
    for (const q of [-1, 1]) { // the corner pilasters with a strip beside each, the piers and imposts of the arch
      const b = (a: number, c: number, y0: number, y1: number, d: number) => f.block(Math.min(q * a, q * c), Math.max(q * a, q * c), y0, y1, 0, d);
      b(h - 0.6, h, 20, 28.05, 0.12); b(h - 1.02, h - 0.6, 20, 28.05, 0.06); b(WIDE, WIDE + 0.3, SILL, 26.8, 0.08); b(WIDE - 0.04, WIDE + 0.42, 26.8, 26.92, 0.13); b(WIDE - 0.04, WIDE + 0.5, 26.92, SPRING, 0.2);
    }
    f.surround({ ...arch, y0: SPRING }, 0.34, 0.09, 12);
  }
  if (detail === 2) { kit.material = 'stone'; oct([[h + 0.3, top], [0, 35.2]], 4); return; }
  if (detail === 1) {
    kit.material = 'stone'; const d = h + 0.36, line = square(h); run(kit, line, ROUGH, true); kit.quad(v3(x - d, top, z - d), v3(x + d, top, z - d), v3(x + d, top, z + d), v3(x - d, top, z + d), UP);
    oct([[3.1, top], [0.5, 33.6]]); oct([[0.34, 33.4], [0.34, 34.5], [0.66, 34.8], [0.26, 35.5], [0, 36]], 4);
    for (const a of [-1, 1]) turned(kit, x + a * 2.84, z + 2.84, [[0.34, top], [0.12, 29.95], [0.27, 30.42], [0, 30.69]], 4, Math.PI / 4);
    return;
  }
  kit.material = 'iron'; turned(kit, x, z + h - 1, [[0.62, 25.2], [0.42, 25.75], [0.3, 26.25], [0, 26.35]], 10); // the bell
  kit.material = 'stone';
  run(kit, square(h), ENTABLATURE, true); { const d = h + 0.36; kit.quad(v3(x - d, top, z - d), v3(x + d, top, z - d), v3(x + d, top, z + d), v3(x - d, top, z + d), UP); }
  run(kit, square(3.1), [[0, top], [0, 29.5]], true); kit.quad(v3(x - 3.1, 29.5, z - 3.1), v3(x + 3.1, 29.5, z - 3.1), v3(x + 3.1, 29.5, z + 3.1), v3(x - 3.1, 29.5, z + 3.1), UP);
  // the roof of eight sides, rounded at its top, the lantern, its cap and ball
  oct([[3.08, 29.5], [0.68, 33.35], [0.56, 33.58], [0.42, 33.72], [0.4, 33.76]]);
  oct([[0.36, 33.76], [0.36, 34.56]]);
  kit.material = 'dark'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, g = facade(kit, x + Math.sin(a) * 0.36, z + Math.cos(a) * 0.36, Math.sin(a), Math.cos(a)); g.panel(-0.07, 0.07, 33.92, 34.44, 0.01); } kit.material = 'stone';
  oct([[0.36, 34.5], [0.44, 34.54], [0.5, 34.62], [0.64, 34.68], [0.66, 34.72], [0.66, 34.92], [0.3, 35.05], [0.14, 35.12]]);
  const ball = (u: number, w: number, y: number, r: number, from: number) => turned(kit, u, w, [[r * 0.62, from], [r * 0.4, from + (y - r - from) * 0.45], [r * 0.4, y - r * 0.96], ...[-0.7, -0.35, 0, 0.35, 0.7].map((q) => [r * Math.sqrt(1 - q * q), y + q * r] as [number, number]), [0, y + r]], 12);
  ball(x, z, 35.69, 0.3, 35.1);
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) {
    const u = x + a * 2.84, w = z + b * 2.84, block = (r: number, prof: readonly P2[]) => { const line: P2[] = [[u - r, w + r], [u + r, w + r], [u + r, w - r], [u - r, w - r]]; run(kit, line, prof, true); const [d, y] = prof[prof.length - 1], e = r + d; kit.quad(v3(u - e, y, w - e), v3(u + e, y, w - e), v3(u + e, y, w + e), v3(u - e, y, w + e), UP); };
    block(0.37, [[0, top], [0, 29.44]]); block(0.27, [[0, 29.44], [-0.03, 29.9]]); ball(u, w, 30.42, 0.27, 29.9);
  }
}
