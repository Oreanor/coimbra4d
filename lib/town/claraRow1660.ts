import type { Ground } from './city.ts';
import type { Detail, MeshKit } from './build.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';

// The low row between the mouth of the bridge and the church of Santa Clara, and the gate of the convent, as P. M. Baldi drew them in 1669 (castle-1). KNOWN from him: a long house with six
// small windows above and a door between two below, a lower house, a narrow one, a broad hipped roof behind them, a yard wall with a door, then the convent's wall with a gate under a
// pediment and a small tower of two windows. Widths are his bearings at an assumed distance of 470 m. He draws upright things about half as high again as they can be (his doors come out at
// 3 m), so heights are taken at two thirds, as for the house by the cross. An ASSUMPTION: depths, the backs, colours. Dossier: clara-1660/README.md, no. 1333.
type P = readonly [number, number];
type Move = (p: P) => readonly [number, number];
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);

/** The left front corner of the row, and the way it runs: square to Baldi's line of sight. */
export const ROW: P = [-655, 637], ALONG = 50.6;
type Home = { u0: number; u1: number; v0: number; v1: number; eaves: number; top: number; windows: readonly (readonly [number, number])[]; door?: number; chimney?: number };
/** By metres along the row and back from its front; a window by its middle and the height of its middle. */
export const HOMES: readonly Home[] = [
  { u0: 0, u1: 25.8, v0: 0, v1: 7, eaves: 4.5, top: 6.5, windows: [[6, 3.6], [8, 3.6], [10.2, 3.6], [14, 3.6], [18, 3.6], [23, 3.6], [18, 1.7], [22.8, 1.7]], door: 19.9, chimney: 8 },
  { u0: 25.8, u1: 34.7, v0: 0, v1: 6.5, eaves: 3.6, top: 5.2, windows: [[27.5, 2.75], [31.4, 2.75], [29.2, 1.5]] },
  { u0: 34.7, u1: 41.4, v0: 0, v1: 7, eaves: 4.9, top: 6.6, windows: [[36.5, 3.8], [39.4, 2.7]] },
  { u0: 28.5, u1: 41.4, v0: 8.5, v1: 16.5, eaves: 5.8, top: 8.2, windows: [] },
];
const C = Math.cos(ALONG * Math.PI / 180), S = Math.sin(ALONG * Math.PI / 180);
export const spotOf = (u: number, v: number): P => [ROW[0] + C * u + S * v, ROW[1] + S * u - C * v];
/** The gate in the convent's wall: its middle, and the wall's own run there. The tower stands at the right end, within. */
export const GATE: P = [-692, 733], GATE_WALL: readonly [P, P] = [[-693.5, 726.5], [-688.5, 748]];
export const YARD_WALL: readonly [P, P, P] = [[-628.7, 669.2], [-696, 711], [-693.5, 726.5]];

type Frame = { at: (u: number, v: number, y: number) => ReturnType<typeof v3>; to: (u: number, v: number, y: number) => ReturnType<typeof v3> };
/** A frame on the ground: `u` along a wall from `a` to `b`, `v` back from its front. */
function frame(a: readonly [number, number], b: readonly [number, number], floor: number): Frame {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), c = (b[0] - a[0]) / l, s = (b[1] - a[1]) / l;
  return { at: (u, v, y) => v3(a[0] + c * u + s * v, floor + y, a[1] + s * u - c * v), to: (u, v, y) => v3(c * u + s * v, y, s * u - c * v).normalize() };
}
function walls(kit: MeshKit, f: Frame, u0: number, u1: number, v0: number, v1: number, y0: number, y1: number) {
  const { at, to } = f;
  kit.quad(at(u0, v0, y0), at(u1, v0, y0), at(u1, v0, y1), at(u0, v0, y1), to(0, -1, 0)); kit.quad(at(u1, v1, y0), at(u0, v1, y0), at(u0, v1, y1), at(u1, v1, y1), to(0, 1, 0));
  kit.quad(at(u1, v0, y0), at(u1, v1, y0), at(u1, v1, y1), at(u1, v0, y1), to(1, 0, 0)); kit.quad(at(u0, v1, y0), at(u0, v0, y0), at(u0, v0, y1), at(u0, v1, y1), to(-1, 0, 0));
}
/** A hipped roof with its eaves over the walls. */
function hipped(kit: MeshKit, f: Frame, [u0, u1, v0, v1]: readonly number[], eaves: number, top: number, o = 0.3) {
  const { at, to } = f, r = (v1 - v0) / 2, m = (v0 + v1) / 2, long = u1 - u0 > v1 - v0, a = long ? u0 + r : (u0 + u1) / 2, b = long ? u1 - r : a;
  const p = at(u0 - o, v0 - o, eaves), q = at(u1 + o, v0 - o, eaves), s = at(u1 + o, v1 + o, eaves), t = at(u0 - o, v1 + o, eaves), x = at(a, m, top), y = at(b, m, top);
  kit.material = 'tileOld'; if (long) { kit.quad(p, q, y, x, to(0, -1, 1.6)); kit.quad(s, t, x, y, to(0, 1, 1.6)); } else { kit.tri(p, q, x, to(0, -1, 1.6)); kit.tri(s, t, x, to(0, 1, 1.6)); }
  kit.tri(q, s, y, to(1, 0, 1.6)); kit.tri(t, p, x, to(-1, 0, 1.6)); kit.material = 'timberWorn'; kit.quad(p, q, s, t, DOWN);
}
/** A leaf or a shutter, in a frame of stone. */
function opening(kit: MeshKit, f: Frame, u: number, v: number, half: number, y0: number, y1: number, stone: number, detail: Detail) {
  const { at, to } = f, out = to(0, -1, 0), d = v - 0.03; kit.material = 'timber'; kit.quad(at(u - half, d, y0), at(u + half, d, y0), at(u + half, d, y1), at(u - half, d, y1), out); if (detail) return;
  kit.material = 'stoneOld'; for (const s of [-1, 1]) kit.beam(at(u + s * (half + stone / 2), v, y0 - 0.05), at(u + s * (half + stone / 2), v, y1), stone, 0.16, out, [true, true]);
  for (const y of [y0 - stone / 2, y1 + stone / 2]) kit.beam(at(u - half - stone, v, y), at(u + half + stone, v, y), stone, y > y0 ? 0.18 : 0.24, UP, [true, true]);
}
export function claraRow(kit: MeshKit, ground: Ground, move: Move, detail: Detail) {
  const pts = HOMES.flatMap((h) => [[h.u0, h.v0], [h.u1, h.v0], [h.u1, h.v1], [h.u0, h.v1]].map(([u, v]) => ground(...move(spotOf(u, v))))), floor = Math.max(...pts) + 0.05, foot = Math.min(...pts) - floor - 0.6;
  const f = frame(move(ROW), move(spotOf(10, 0)), floor);
  for (const h of HOMES) {
    kit.material = 'limeOld'; walls(kit, f, h.u0, h.u1, h.v0, h.v1, foot, h.eaves); hipped(kit, f, [h.u0, h.u1, h.v0, h.v1], h.eaves, h.top);
    if (detail > 1) continue;
    for (const [u, y] of h.windows) opening(kit, f, u, h.v0, 0.36, y - 0.38, y + 0.38, 0.11, detail);
    if (h.door) opening(kit, f, h.door, h.v0, 0.58, 0.02, 1.95, 0.17, detail);
    if (h.chimney) { const m = (h.v0 + h.v1) / 2 + 1; kit.material = 'limeOld'; walls(kit, f, h.chimney - 0.45, h.chimney + 0.45, m - 0.35, m + 0.35, h.eaves, h.top + 0.9); kit.quad(f.at(h.chimney - 0.45, m - 0.35, h.top + 0.9), f.at(h.chimney + 0.45, m - 0.35, h.top + 0.9), f.at(h.chimney + 0.45, m + 0.35, h.top + 0.9), f.at(h.chimney - 0.45, m + 0.35, h.top + 0.9), UP); }
  }
}
/** The gate and the tower; the wall itself is in data/walls.json. */
export function claraGate(kit: MeshKit, ground: Ground, move: Move, detail: Detail) {
  const [a, b] = GATE_WALL.map(move), m = move(GATE), l = Math.hypot(b[0] - a[0], b[1] - a[1]), f = frame(a, b, ground(...m) + 0.05), u = ((m[0] - a[0]) * (b[0] - a[0]) + (m[1] - a[1]) * (b[1] - a[1])) / l, v = -0.45;
  if (detail < 2) {
    opening(kit, f, u, v, 0.95, 0.02, 2.75, 0.28, 0); kit.material = 'stoneOld';
    const y = 3.2, w = 1.75, peak = f.at(u, v - 0.12, y + 0.75), back = f.at(u, v + 0.3, y + 0.75), p = f.at(u - w, v - 0.12, y), q = f.at(u + w, v - 0.12, y), r = f.at(u + w, v + 0.3, y), s = f.at(u - w, v + 0.3, y);
    kit.tri(p, q, peak, f.to(0, -1, 0)); kit.quad(q, r, back, peak, f.to(0.75, 0, w)); kit.quad(s, p, peak, back, f.to(-0.75, 0, w)); kit.quad(p, q, r, s, DOWN);
  }
  const box = [l - 4.6, l, 0.35, 5], low = Math.min(ground(...b), ground(...m)) - ground(...m) - 0.6; kit.material = 'limeOld'; walls(kit, f, box[0], box[1], box[2], box[3], low, 7.2); hipped(kit, f, box, 7.2, 9);
  if (detail < 2) for (const x of [l - 3.3, l - 1.3]) opening(kit, f, x, 0.35, 0.42, 5.75, 6.65, 0.12, detail);
}
/** The door of the yard between the row and the convent, in the stretch of its wall that faces him. */
export function claraYardDoor(kit: MeshKit, ground: Ground, move: Move, detail: Detail) {
  const [, a, b] = YARD_WALL.map(move); opening(kit, frame(a, b, ground(...a) + 0.05), 10.9, -0.34, 0.6, 0.02, 1.95, 0.18, detail);
}
