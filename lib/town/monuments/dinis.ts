import { v3, type MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Detail } from '../build.ts';
import type { Ground, Street } from '../city.ts';
import { pathOf } from '../walls.ts';

const UP = v3(0, 1, 0);

// Escadas Monumentais, looking down from Largo de D. Dinis. The five
// flights of 25 are recorded by the UC. The widths, landings and stone
// balls follow alta-72, 73, 74 and the view from Calçada Martim de Freitas.
export function monumentalSteps(kit: MeshKit, way: Street, ground: Ground, detail: Detail) {
  const path = pathOf([way.line[0], way.line.at(-1)!]);
  const start = 10.8, end = path.length - 1.65, run = (end - start) / 5;
  const { x, z, tx, tz, nx, nz } = path.spot(0);
  const at = (s: number, u: number, h: number) => v3(x + s * tx + u * nx, h, z + s * tz + u * nz);
  const land = (s: number, u: number) => ground(x + s * tx + u * nx, z + s * tz + u * nz);
  const width = (i: number) => way.width / 2 - (4 - i) * 0.62;
  // Each landing clears the uphill edge of the survey. Keep the 25 risers
  // between two of them equal even where the DEM is locally uneven.
  const level = Array.from({ length: 6 }, (_, i) => {
    const s = start + i * run, w = width(Math.min(4, i));
    return Math.max(...[-w, -w / 2, 0, w / 2, w].map((u) => land(s, u))) + 0.13;
  });
  const side = (a: number, b: number, u: number, h0: number, h1: number, k: number) => {
    kit.quad(at(a, u, land(a, u) - 0.8), at(b, u, land(b, u) - 0.8),
      at(b, u, h1), at(a, u, h0), v3(nx * k, 0, nz * k));
  };
  const top = (a: number, b: number, left: number, right: number, y: number, h = y) =>
    kit.quad(at(a, left, y), at(a, right, y), at(b, right, h), at(b, left, h), UP);
  const down = v3(tx, 0, tz);
  // Short stone apron at the upper end.
  for (let j = 0; j < 5; j++) {
    const u = (j - 2.5) * 4;
    kit.material = 'setts';
    kit.quad(at(0, u, land(0, u) + 0.18), at(0, u + 4, land(0, u + 4) + 0.18),
      at(start, u + 4, level[0]), at(start, u, level[0]), UP);
  }
  for (let i = 0; i < 5; i++) {
    const a = start + run * i, b = a + run, first = a + 2.2, w = width(i);
    const high = level[i], low = level[i + 1], n = detail ? 5 : 25;
    const dy = (high - low) / n, ds = (b - first) / n;
    kit.material = 'setts';
    top(a, first, -w, w, high);
    for (let j = 0; j < n; j++) {
      const s = first + j * ds, y = high - j * dy;
      kit.material = 'marble';
      top(s, s + ds, -w, w, y);
      kit.material = 'stoneOld';
      const edge = detail ? y : y - 0.028;
      kit.quad(at(s + ds, -w, edge), at(s + ds, w, edge), at(s + ds, w, y - dy), at(s + ds, -w, y - dy), down);
      if (!detail) {
        kit.material = 'setts';
        kit.quad(at(s + ds, -w, y), at(s + ds, w, y), at(s + ds, w, edge), at(s + ds, -w, edge), down);
      }
    }
    for (const k of [-1, 1]) {
      const u = k * w, v = u + k * 0.64;
      for (const [s, e, y, h] of [[a, first, high, high], [first, b, high, low]]) {
        kit.material = 'stone';
        side(s, e, v, y + 0.63, h + 0.63, k);
        side(s, e, u, y + 0.63, h + 0.63, -k);
        kit.material = 'setts';
        top(s, e, u, v, y + 0.63, h + 0.63);
      }
      const p = at(a + 0.78, (u + v) / 2, high), half = i ? 0.5 : 0.84, cap = high + (i ? 0.84 : 1.5);
      kit.material = 'stone';
      kit.box(p.x, p.z, high - 0.64, cap, half, half);
      kit.material = 'marble';
      kit.box(p.x, p.z, cap - 0.18, cap + 0.05, half + 0.12, half + 0.12);
      if (!i) {
        const profile = Array.from({ length: 9 }, (_, j): [number, number] => {
          const t = Math.PI * (j / 8 - 0.5);
          return [0.97 * Math.cos(t), cap + 0.94 + 0.97 * Math.sin(t)];
        });
        turned(kit, p.x, p.z, profile, detail ? 7 : 12);
      }
    }
  }
  kit.material = 'setts';
  top(end, path.length, -width(4), width(4), level[5], land(path.length, 0) + 0.12);
}

/** Dark curved courses of calçada around the pedestal, on the square's slope.
 * The two radii are estimated from the east and west street views. */
export function dinisPaving(kit: MeshKit, bed: Ground) {
  const p = (i: number, r: number) => {
    const t = i * Math.PI / 48, x = 212.9 + r * Math.cos(t), z = 119.2 + r * Math.sin(t);
    return v3(x, bed(x, z) + 0.042, z);
  };
  kit.material = 'settsDark';
  for (const r of [12.4, 13.25]) for (let i = 0; i < 96; i++)
    kit.quad(p(i, r), p(i + 1, r), p(i + 1, r + 0.25), p(i, r + 0.25), UP);
}
