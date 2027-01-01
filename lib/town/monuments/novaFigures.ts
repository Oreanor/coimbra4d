import type { Builder } from '../build.ts';
import type { V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import { mould } from './bronze.ts';
import { v3 } from './medievalKit.ts';
import { novaCast } from './novaCast.ts';
import { novaGroups } from './novaSites.ts';

const moulds: Record<string, ReturnType<typeof mould>> = {};
/** The iron behind their heads, from the feet, m: a ring for the apostles, a hoop on two stays down to `foot` for the saints on the right. */
export const HALOS: Record<string, { at: [number, number, number]; r: number; foot?: number }> = {
  peter: { at: [-.12, 3.99, -.124], r: .35 }, paul: { at: [.19, 3.89, -.124], r: .34 }, xavier: { at: [.075, 2.51, -.07], r: .158, foot: 2.1 }, borgia: { at: [.057, 1.772, -.07], r: .136, foot: 1.44 },
};
/** A round iron rod bent along a line in the plane of the front. */
function rod(kit: Parameters<Builder>[0], line: readonly (readonly [number, number])[], z: number, t: number, closed: boolean) {
  const m = 6, n = line.length, p: V3[] = [], q: number[] = [];
  line.forEach(([x, y], i) => {
    const a = line[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = line[closed ? (i + 1) % n : Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), [nx, ny] = [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
    for (let j = 0; j < m; j++) { const c = Math.cos(j / m * Math.PI * 2) * t; p.push(v3(x + nx * c, y + ny * c, z + Math.sin(j / m * Math.PI * 2) * t)); }
  });
  for (let i = 0; i < (closed ? n : n - 1); i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = (i + 1) % n * m + j, c = (i + 1) % n * m + (j + 1) % m, d = i * m + (j + 1) % m; q.push(a, b, c, a, c, d); }
  kit.smoothSurface(p, new Uint16Array(q));
}

/** novaFigures: one statue of the front of the New Cathedral, in the frame of seNova; at hand only, the host draws its mass for the distance. */
export const novaFigures: Builder = (kit, it, _land, detail) => {
  if (detail) return;
  const { cast, feet: [x, y, z], size } = novaGroups[it.id], { vertices, indices } = moulds[cast] ??= mould(novaCast[cast]);
  kit.material = 'carvedNova'; kit.smoothSurface(vertices.map(v => v3(x + v.x * size, y + v.y * size, z + v.z * size)), indices);
  const halo = HALOS[cast]; if (!halo) return;
  const { at: [hx, hy, hz], r, foot } = halo, at = (a: number) => [x + hx + Math.cos(a) * r, y + hy + Math.sin(a) * r] as const;
  kit.material = 'iron';
  if (foot !== undefined) { rod(kit, [[x + hx + r, y + foot], ...Array.from({ length: 15 }, (_, i) => at(i / 14 * Math.PI)), [x + hx - r, y + foot]], z + hz, .007, false); return; }
  rod(kit, Array.from({ length: 28 }, (_, i) => at(i / 28 * Math.PI * 2)), z + hz, .014, true);
  // the stay that holds the ring to the back of the head
  const stay = [[-.014, 0], [.014, 0]].map(([u]) => [v3(x + hx + u, y + hy - r, z + hz), v3(x + hx + u, y + hy - r - .02, z + hz + .12)]);
  for (const back of [-1, 1]) kit.quad(stay[0][0], stay[1][0], stay[1][1], stay[0][1], v3(0, back, 0));
};
