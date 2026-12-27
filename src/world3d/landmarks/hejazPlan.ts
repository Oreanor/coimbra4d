import type { LandmarkSolid } from './registry.ts';
import { lot, type P } from './oldPlan.ts';

// The old towns round the two great mosques of the Hejaz: tall flat-roofed stone houses with timber
// bays, standing close, narrow streets between them. Plain numbers; the picture is in hejazParts.ts.

export type TownHouse = { x: number; z: number; turn: number; w: number; d: number; h: number; tone: number; seed: number };
/** Houses on a grid within a ring, a little out of line, where `free` lets them stand. */
export function town(ring: readonly P[], turn: number, step: number, floors: readonly [number, number], free: (x: number, z: number, reach: number) => boolean, inside: (x: number, z: number, r: readonly P[]) => boolean): TownHouse[] {
  const out: TownHouse[] = [], xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]), c = Math.cos(turn), s = Math.sin(turn), reach = Math.max(...xs.map(Math.abs), ...zs.map(Math.abs)) * 1.5, n = Math.ceil(reach / step);
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
    const k = i * 131 + j * 17, u = i * step + (lot(k) - 0.5) * 2.4, v = j * step + (lot(k + 0.4) - 0.5) * 2.4, x = u * c - v * s, z = u * s + v * c, w = step - 7.5 + lot(k + 1.7) * 3, d = step - 7.5 + lot(k + 2.6) * 3;
    if (!inside(x, z, ring) || !free(x, z, Math.max(w, d) / 2)) continue;
    const many = floors[0] + Math.floor(lot(k + 5.3) * (floors[1] - floors[0] + 1));
    out.push({ x, z, turn: turn + (lot(k + 7.7) - 0.5) * 0.09, w, d, h: many * 3.5 + 0.8, tone: Math.floor(lot(k + 9.1) * 3), seed: k });
  }
  return out;
}
export const townRing = (h: TownHouse): P[] => { const c = Math.cos(h.turn), s = Math.sin(h.turn); return ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([a, b]): P => [h.x + a * h.w / 2 * c - b * h.d / 2 * s, h.z + a * h.w / 2 * s + b * h.d / 2 * c]); };
export const townSolids = (list: readonly TownHouse[]): LandmarkSolid[] => list.map((h) => ({ rings: [townRing(h)], base: -3, top: h.h }));
