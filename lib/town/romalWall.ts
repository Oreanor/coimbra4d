import type { House } from './city.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import { block } from './quoins.ts';

// The blind wall of house 660808366 on Largo do Romal. Measured on the photo of
// 25 August 2025 (Threeohsix, Commons, CC BY-SA 4.0) from the surveyed eaves and
// the surveyed length of the wall. The lens is 13 mm (35 mm equivalent). Good to about 0.3 m. Metres above the paving.
const FOOT = 1.9, LIGHTS = [[3.3, 5], [6.3, 8.1]] as const;

export function romalWall(kit: MeshKit, h: House, ground: ((x: number, z: number) => number) | undefined, detail: number) {
  if (h.seed !== 660808366 || !h.outline || detail > 1) return;
  const [[x, z], [u, v]] = h.outline, l = Math.hypot(u - x, v - z), saved = kit.material;
  const wall = facade(kit, x, z, (z - v) / l, (u - x) / l), land = h.floor;
  const stone = (a: number, b: number, y0: number, y1: number, proud = 0.035) => block(kit, wall.at, wall.out, a, b, land + y0, land + y1, proud, 0.015);
  // Two walled-up windows keep their stone frames, a little taller than wide.
  kit.material = 'stone';
  for (const [y0, y1] of LIGHTS) {
    const a = l - 3.3, b = l - 2.15, t = 0.17;
    stone(a, b, y1 - t, y1); stone(a, b, y0, y0 + t);
    stone(a, a + t, y0 + t, y1 - t); stone(b - t, b, y0 + t, y1 - t);
  }
  // The painted foot of the wall is as high as the corner pier.
  kit.material = 'limeSand';
  stone(0, l - 0.6, 0, FOOT, 0.04);
  // Large corner stones, long and short by turns, over a plain pier.
  const top = (h.front?.profile?.eaves ?? land + 9.15) - land - 0.12, n = Math.round((top - FOOT) / 0.43), step = (top - FOOT) / n;
  for (let i = 0; i < n; i++) {
    kit.material = i % 3 === 1 ? 'stoneOld' : 'stone';
    stone(l - (i % 2 ? 0.6 : 0.87), l, FOOT + i * step, FOOT + (i + 1) * step - 0.012, 0.05);
  }
  kit.material = 'stoneOld';
  stone(l - 0.6, l, 0, FOOT, 0.05);
  // A tapering stump of rubble stands corner-on before the wall. Its plate stays blank.
  const c = l - 4.82, r = 1.03, out = 0.93;
  const ring = (k: number, y: (p: { x: number; z: number }) => number) =>
    ([[0, r], [r, 0], [0, -r], [-r, 0]] as const).map(([s, d]) => { const p = wall.at(c + s * k, 0, out + d * k); p.y = y(p); return p; });
  const low = ring(1, p => (ground?.(p.x, p.z) ?? h.floor) - 0.1), high = ring(0.8, () => land + 2.5);
  kit.material = 'rough';
  kit.loft(low, high, [true, true]);
  // The plate is on the face turned to the south-west.
  const face = facade(kit, (low[3].x + low[0].x) / 2, (low[3].z + low[0].z) / 2, wall.out.x * Math.SQRT1_2 - (u - x) / l * Math.SQRT1_2, wall.out.z * Math.SQRT1_2 - (v - z) / l * Math.SQRT1_2);
  const lean = (y: number) => 0.03 - r * 0.2 * Math.SQRT1_2 * (y / 2.5);
  kit.material = 'iron';
  kit.quad(face.at(-0.2, land + 1.85, lean(1.85)), face.at(0.4, land + 1.85, lean(1.85)), face.at(0.4, land + 2.15, lean(2.15)), face.at(-0.2, land + 2.15, lean(2.15)), face.out);
  kit.material = saved;
}
