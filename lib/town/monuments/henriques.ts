import { turned } from '../../../src/world3d/landmarks/parts.ts';
import { v3, type MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../build.ts';
import { mould } from './bronze.ts';
import { henriques } from './henriquesCast.ts';
import { inscription, type Place } from './stoneRelief.ts';

// The monument to Júlio Henriques by Barata Feyo, 1951, in metres from the paving of its round platform. Pedestal and letters off a photograph
// taken square to the front, heights by the laser survey of 2024. See dossiers/brotero-henriques.md.
/** The plate he stands on, the radius of the platform, the top of his head. */
export const HENRIQUES = { top: 1.93, round: 3.9, tall: 4.19 } as const;
const MIDDLE = 'carvedAncaGrey', DARK = 'carvedLioz';
/** Half the width of the square pedestal at each height, with its two level joints. */
const SHAFT: [number, number][] = [[0.64, -0.05], [0.64, 0.2], [0.585, 0.206], [0.581, 0.627], [0.575, 0.63], [0.581, 0.633], [0.575, 1.155], [0.569, 1.158], [0.575, 1.161], [0.57, 1.673], [0.535, 1.675]];
const PLATE: [number, number][] = [[0.53, 1.673], [0.505, 1.773], [0.5, 1.776], [0.505, 1.779], [0.478, HENRIQUES.top], [0, HENRIQUES.top]];
/** Joints of the paving: rings at these radii, the slabs of each ring as wide as a part of the round. */
const RINGS = [0.85, 1.6, 2.4, 3.35, HENRIQUES.round], SLABS = 18;

const near = Object.entries(henriques).filter(([name]) => name !== 'far' && name !== 'mass').map(([, part]) => part);
const made: Partial<Record<Detail, ReturnType<typeof mould>[]>> = {};
const square = (kit: MeshKit, z: number, line: [number, number][]) => turned(kit, 0, z, line.map(([r, y]) => [r * Math.SQRT2, y]), 4, Math.PI / 4);

/** A round platform of slabs: joints run out from the pedestal and round it. */
function platform(kit: MeshKit, z: number, detail: Detail) {
  const R = HENRIQUES.round, n = detail ? 16 : SLABS * 2, up = v3(0, 1, 0), on = (a: number, r: number, y: number) => v3(Math.cos(a) * r, y, z + Math.sin(a) * r);
  kit.material = detail ? 'stoneOld' : 'stoneDark';
  kit.fan(Array.from({ length: n }, (_, k) => on(k / n * 2 * Math.PI, R - 0.02, detail ? 0 : -0.022)), up);
  kit.material = 'stoneOld';
  for (let k = 0; k < n; k++) {
    const a = k / n * 2 * Math.PI, b = (k + 1) / n * 2 * Math.PI, m = (a + b) / 2;
    kit.quad(on(a, R, -0.7), on(b, R, -0.7), on(b, R, 0), on(a, R, 0), v3(Math.cos(m), 0, Math.sin(m)));
  }
  if (detail) return;
  const gap = 0.007;
  RINGS.forEach((outer, ring) => {
    const inner = ring ? RINGS[ring - 1] : 0.5, r0 = inner + gap, r1 = outer - (ring < RINGS.length - 1 ? gap : 0), count = ring ? SLABS : SLABS / 2;
    for (let k = 0; k < count; k++) {
      const a = (k + 0.5) / count * 2 * Math.PI, b = a + 2 * Math.PI / count, m = (a + b) / 2, at = (t: number, r: number, side: number) => on(t + side * gap / r, r, 0);
      kit.quad(at(a, r0, 1), at(a, r1, 1), on(m, r1, 0), on(m, r0, 0), up); kit.quad(on(m, r0, 0), on(m, r1, 0), at(b, r1, -1), at(b, r0, -1), up);
    }
  });
}

export function henriquesMonument(kit: MeshKit, z: number, detail: Detail) {
  if (detail < 2) platform(kit, z, detail);
  kit.material = MIDDLE;
  square(kit, z, detail ? [[0.64, -0.05], [0.64, 0.2], [0.585, 0.206], [0.57, 1.673]] : SHAFT);
  kit.material = DARK;
  square(kit, z, detail ? [[0.57, 1.673], [0.53, 1.674], [0.478, HENRIQUES.top], [0, HENRIQUES.top]] : PLATE);
  for (const { vertices, indices } of made[detail] ??= (detail === 0 ? near : [detail === 1 ? henriques.far : henriques.mass]).map(mould)) kit.smoothSurface(vertices.map((v) => v3(v.x, HENRIQUES.top + v.y, z + v.z)), indices);
  if (detail) return;
  const face: Place = (u, h, d) => v3(u, h, z + 0.575 - 0.005 * (h - 1.161) / 0.512 + d);
  kit.material = 'iron';
  for (const [line, top, wide] of [['A', 1.613, 0.0104], ['JULIO HENRIQUES', 1.442, 0.01025], ['1838-1928', 1.267, 0.0104]] as const) inscription(kit, face, line, top, 0.006, wide, 0.0129, 0.0072);
}
