import { UP, v3 } from './medievalKit.ts';
import { flat, under } from './medievalParts.ts';
import type { Builder, Detail, MeshKit } from '../build.ts';

/**
 * Colleges on the hill in the years of their building, about 1570: that the works were under way is told, how far they had come is not. Only the part
 * that the papers put first is drawn: walls of rubble racked back in steps to their unfinished end, the jambs of dressed stone set before the wall round them, a lintel
 * where it is high enough, one doorway where the ground is level with the floor (sites/coimbra-timeline/dossiers/colleges-1570/README.md).
 * Each: walls [x0, z0, x1, z1, height at the first end, piers only] in the frame of the entry, its front at z = 0, the rest behind; the floors within; where a scaffold stands; sheer-legs with a block on the rope; the masons' shelter.
 * The last two are the dormitory of Santa Clara-a-Nova in 1660 (sites/coimbra-timeline/dossiers/santa-clara-nova-1660.md).
 */
type Wall = readonly [x0: number, z0: number, x1: number, z1: number, high: number, piers?: boolean];
type Site = { walls: readonly Wall[]; floors: readonly (readonly [number, number, number, number])[]; scaffold: readonly (readonly [number, number, number, number])[]; heaps: readonly (readonly [number, number])[]; crane?: readonly [number, number]; shelter?: readonly [number, number] };
const SITES: Record<string, Site> = {
  // the northern range with its two great halls, taught in from 1572; the eastern one is the further on
  artes: { walls: [[-2, 0, -38, 0, 3.2], [38, 0, -2, 0, 5], [-2, -14, -38, -14, 3.6], [38, -14, -2, -14, 5.4], [-38, -14, -38, 0, 2.7], [38, -14, 38, 0, 5.4], [-6, -14, -6, 0, 2.3], [2, -14, 2, 0, 3.6]], floors: [[-37, -13, 37, -1]], scaffold: [[4, 1.4, 30, 5], [6, -15.4, 32, 5]], heaps: [[-20, 5], [-9, 6.5], [14, 7]], crane: [20, -7], shelter: [-22, -7.5] },
  // the cloister that Diogo de Castilho began in 1565: its outer walls, the piers round the court
  cloister: { walls: [[12, 0, -12, 0, 2.6], [12, -16, -12, -16, 3], [-12, -16, -12, 0, 1.9], [12, -16, 12, 0, 3], [-7, -3, 7, -3, 1.5, true], [-7, -13, 7, -13, 1.9, true], [-7, -13, -7, -3, 1.1, true], [7, -13, 7, -3, 1.9, true]], floors: [[-11, -15, 11, -1]], scaffold: [[-10, 1.4, 4, 2.6]], heaps: [[-1, -5.4], [4, -6]], shelter: [-2.6, -9.6] },
  // the ground floor of the range on the town wall, beside the cloister: the oldest part that stands
  range: { walls: [[20, 0, -20, 0, 3.2], [20, -12.4, -20, -12.4, 4], [-20, -12.4, -20, 0, 1.7], [20, -12.4, 20, 0, 4], [-6, -12.4, -6, 0, 2.3], [9, -12.4, 9, 0, 3.2]], floors: [[-19, -11.4, 19, -1]], scaffold: [[4, -11, 18, 4]], heaps: [[-13, -6]], crane: [14.5, -6.2] },
  // the end by the lane; the houses round it were still being bought, the dormitory was yet to come in 1574
  trindade: { walls: [[-12, 0, 12, 0, 2.3], [12, -16, 12, 0, 1.9], [-12, -16, -12, 0, 1.3], [-12, -16, 12, -16, 2.7], [-6, -11.5, 6, -11.5, 0.8, true], [-6, -4.5, 6, -4.5, 0.8, true]], floors: [[-11, -15, 11, -1]], scaffold: [[-8, 1.4, 8, 2.3]], heaps: [[-7, -8], [-2, -7.4]], shelter: [6.5, -8] },
  // the front range: the friars moved into every part as it was finished
  tomar: { walls: [[-30, 0, 4, 0, 4.2], [4, 0, 30, 0, 1.4], [-30, -11, 4, -11, 4.2], [4, -11, 30, -11, 1], [-30, -11, -30, 0, 4.2], [4, -11, 4, 0, 3.2], [30, -11, 30, 0, 1], [-30, -30, -30, -11, 1.4], [-20, -30, -20, -11, 0.9]], floors: [[-29, -10, 29, -1]], scaffold: [[-26, 1.4, -4, 4.2]], heaps: [[10, 4], [16, -18], [-8, -17]], crane: [-14, -5.5], shelter: [-6, -21] },
  // the end of the dormitory on firm ground
  claraHigh: { walls: [[45, 0, -45, 0, 4.6], [45, -17, -45, -17, 5], [45, -17, 45, 0, 5], [31, -17, 31, 0, 4.6], [9, -17, 9, 0, 3.6], [-13, -17, -13, 0, 2.6], [-45, -17, -45, 0, 1]], floors: [[-44, -16, 44, -1]], scaffold: [[14, 1.4, 41, 4.6], [16, -18.4, 43, 5]], heaps: [[-20, -8], [-2, 5], [4, 6.5]] },
  // the rest, where the hill falls away: the foot of the terrace that was to carry it
  claraLow: { walls: [[39, 0, -39, 0, 3], [39, -17, -39, -17, 2.2], [-39, -17, -39, 0, 0.8], [13, -17, 13, 0, 1.8], [-13, -17, -13, 0, 1.2]], floors: [[-38, -16, 39.5, -1]], scaffold: [[12, 1.4, 36, 3]], heaps: [[-24, 4], [26, -8]] },
};
type P2 = readonly [number, number];
/** The length one opening or solid piece takes. */
const BAY = 3.4;
const bays = ([x0, z0, x1, z1]: Wall) => Math.max(2, Math.round(Math.abs(x1 - x0 + z1 - z0) / BAY));
/** One wall: up to its height at the first end, or the feet of a court's piers on a low wall. `door`: the bay left open to the floor; `met`: where another wall leans on it, no opening there; `corner`: it starts at a corner of the building. */
function wall(kit: MeshKit, line: Wall, foot: number, detail: Detail, door = -1, met: readonly number[] = [], corner = true) {
  const [x0, z0, x1, z1, high, piers] = line, along = Math.abs(x1 - x0) > Math.abs(z1 - z0), D = along ? x1 - x0 : z1 - z0, L = Math.abs(D), t = piers ? 0.4 : 0.5;
  const box = (a: number, b: number, y1: number, y0 = foot, half = t) => {
    if (y1 <= y0 || b <= a) return; const m = Math.sign(D) * (a + b) / 2, h = (b - a) / 2; if (along) kit.box(x0 + m, z0, y0, y1, h, half); else kit.box(x0, z0 + m, y0, y1, half, h);
  };
  kit.material = 'rough';
  if (detail === 2) { box(-t, L + t, piers ? high * 0.6 : high * 0.9); return; }
  if (piers) { box(-t, L + t, 0.4); kit.material = 'stone'; for (let k = 0, n = Math.round(L / 2.6); k <= n; k++) { const m = L * k / n; box(m - 0.35, m + 0.35, Math.max(0.6, high - 0.3 * (k * 2 % 3)), 0.4, 0.35); } return; }
  // the wall falls away to its unfinished end by two bays at a time, each step racked back so that the next length can be bonded in
  const n = bays(line), s = L / n, at = (k: number) => { const q = k - k % 2; return Math.max(0.55, high - 0.45 * Math.round(q * q * high * 1.3 / (n * n))); };
  for (let k = 0; k < n; k++) {
    const y = at(k), next = k < n - 1 ? at(k + 1) : y, a = k ? k * s : -t, b = k < n - 1 ? k * s + s : L + t, m = k * s + s / 2, w = k === door ? 0.8 : 0.6, sill = k === door ? 0.06 : 0.95, head = k === door ? 2.5 : 2.6;
    let end = b;
    if (next < y - 0.1) for (let q = 1, steps = Math.round((y - next) / 0.45); q <= steps && detail === 0; q++) { box(b - 0.45 * (steps - q + 1), b - 0.45 * (steps - q), y - 0.45 * q + 0.22); end = b - 0.45 * steps; }
    const open = k === door || (k % 2 === 1 && y > 1.7 && m + w + 0.3 < end && met.every((q) => Math.abs(q - m) > w + 0.75));
    if (!open) { box(a, end, y); continue; }
    box(a, m - w, y); box(m - w, m + w, Math.min(sill, y)); box(m + w, end, y);
    const lintel = y > head + 0.5, up = lintel ? head : Math.min(head, y + 0.5);
    if (lintel) box(m - w, m + w, y, head + 0.28);
    kit.material = 'stone';
    if (detail === 0) for (const e of [-1, 1]) { const c = m + e * (w + 0.09); box(c - 0.14, c + 0.14, up, sill, t + 0.04); }
    if (detail === 0 && k !== door) box(m - w - 0.23, m + w + 0.23, sill + 0.02, sill - 0.16, t + 0.045);
    if (lintel) box(m - w - 0.25, m + w + 0.25, head + 0.28, head, t + 0.045);
    kit.material = 'rough';
  }
  // the corner it starts from, in squared stone
  if (detail === 0 && corner && high > 2) { kit.material = 'stone'; box(-t - 0.03, 0.42, high + 0.02, foot, t + 0.03); }
}
export const collegeSite: Builder = (kit, it, ground, detail) => {
  const site = SITES[String(it.look?.part)], [w, d] = it.size, foot = under(ground, [-w / 2, -d, w / 2, 0]) - 0.3;
  kit.material = 'earth'; for (const b of site.floors) flat(kit, [...b], 0.05);
  // where the other walls lean on one, along it from its first end
  const met = ([x0, z0, x1, z1]: Wall) => site.walls.filter((o) => !o[5]).flatMap((o) => z0 === z1 ? o[0] === o[2] && [o[1], o[3]].includes(z0) ? [Math.abs(o[0] - x0)] : [] : o[1] === o[3] && [o[0], o[2]].includes(x0) ? [Math.abs(o[1] - z0)] : []);
  // the way in: where the ground outside is nearest to the floor
  let way: [wall: Wall | undefined, bay: number, under: number] = [undefined, -1, -Infinity];
  for (const one of site.walls) if (!one[5] && one[4] > 1.2) {
    const [x0, z0, x1, z1] = one, outer = [x0, x1].every((x) => Math.abs(x) > w / 2 - 1.2) && x0 === x1 || z0 === z1 && (z0 === 0 || z0 < -d + 1.5); if (!outer) continue;
    const n = bays(one), taken = met(one), L = Math.abs(x1 - x0 + z1 - z0); for (let k = 1; k < n - 1; k++) { if (taken.some((q) => Math.abs(q - L * (k + 0.5) / n) < 1.6)) continue; const x = x0 + (x1 - x0) * (k + 0.5) / n, z = z0 + (z1 - z0) * (k + 0.5) / n, out: P2 = z0 === z1 ? [0, z0 === 0 ? 1.4 : -1.4] : [Math.sign(x) * 1.4, 0], y = ground(x + out[0], z + out[1]) - (k % 2 ? 0 : 0.05); if (y > way[2]) way = [one, k, y]; }
  }
  for (const one of site.walls) wall(kit, one, foot, detail, one === way[0] ? way[1] : -1, met(one), Math.abs(one[0]) > w / 2 - 1.2);
  if (detail === 2) return;
  // a scaffold: one row of poles, bars from them into the wall, two runs of planks, a rail
  for (const [a, z, b, high] of site.scaffold) {
    kit.material = 'timber'; const n = Math.round((b - a) / 3), out = Math.sign(z - (z > -d / 2 ? 0 : -d)) || 1, runs = high > 2.8 ? [high * 0.42, high * 0.42 + 1.9] : [high * 0.55];
    for (let k = 0; k <= n; k++) { const x = a + (b - a) * k / n; kit.box(x, z, ground(x, z) - 0.2, Math.max(high, runs[runs.length - 1]) + 1.1, 0.07, 0.07); if (detail === 0) for (const y of runs) kit.beam(v3(x, y, z + out * 0.2), v3(x, y, z - out * 1), 0.09, 0.09, UP, [true, true]); }
    for (const y of runs) { kit.box((a + b) / 2, z - out * 0.45, y + 0.05, y + 0.12, (b - a) / 2, 0.42); kit.beam(v3(a - 0.2, y + 1, z), v3(b + 0.2, y + 1, z), 0.08, 0.08, UP, [true, true]); }
    if (detail) continue;
    // a brace, and a ladder up the outer side
    kit.beam(v3(a, ground(a, z), z + out * 0.09), v3(a + 6, runs[runs.length - 1] + 1, z + out * 0.09), 0.08, 0.08, UP, [true, true]);
    const x = b - 4.2, g = ground(x, z + out * 1), top = runs[0] + 0.9;
    for (const e of [-0.22, 0.22]) kit.beam(v3(x + e, g, z + out * 1.1), v3(x + e, top, z + out * 0.12), 0.06, 0.06, UP, [true, true]);
    for (let q = 1, m = Math.floor((top - g) / 0.4); q < m; q++) { const y = g + (top - g) * q / m, k = q / m; kit.box(x, z + out * (1.1 - 0.98 * k), y - 0.025, y + 0.025, 0.2, 0.03); }
  }
  // squared stone ready for the wall
  kit.material = 'stone'; for (const [k, [x, z]] of site.heaps.entries()) { const y = Math.max(ground(x, z), Math.abs(x) < w / 2 && z < -1 && site.floors.some(([a, c, b, e]) => x > a && x < b && z > c && z < e) ? 0.05 : -Infinity); kit.box(x, z, y - 0.3, y + 0.5, 0.95, 0.42); kit.box(x + 1.7, z + 0.4 - k * 0.2, y - 0.3, y + 0.4, 0.5, 0.6); if (detail === 0) { kit.box(x - 0.35, z + 0.04, y + 0.5, y + 0.9, 0.5, 0.38); kit.box(x - 0.2, z + 1.1, y - 0.3, y + 0.42, 0.75, 0.36); } }
  const floor = (x: number, z: number) => site.floors.some(([a, c, b, e]) => x > a && x < b && z > c && z < e) ? 0.05 : ground(x, z);
  // three poles over the wall, a block on the rope
  if (site.crane) {
    const [x, z] = site.crane, y = floor(x, z), top = v3(x, y + 6.6, z); kit.material = 'timber';
    for (const [a, c] of [[-1.7, 1.2], [1.7, 1.2], [0, -2.4]]) kit.beam(v3(x + a, y - 0.2, z + c), top.clone().add(v3(-a * 0.05, 0.25, -c * 0.05)), 0.15, 0.15, UP, [true, true]);
    kit.beam(v3(x - 1.45, y + 0.9, z + 1.02), v3(x + 1.45, y + 0.9, z + 1.02), 0.2, 0.2, UP, [true, true]);
    if (detail === 0) { kit.box(x, z, y + 1.75, y + 6.5, 0.025, 0.025); kit.beam(v3(x, y + 6.4, z), v3(x, y + 0.98, z + 1.02), 0.04, 0.04, UP, [true, true]); }
    kit.material = 'stone'; kit.box(x, z, y + 1.25, y + 1.75, 0.45, 0.3);
  }
  // a roof on four posts, stones on the bench under it
  if (site.shelter) {
    const [x, z] = site.shelter, y = floor(x, z), roof = (dx: number, dz: number, up = 0) => v3(x + dx, y + 2.35 - dz * 0.22 + up, z + dz); kit.material = 'timber';
    for (const a of [-2.1, 2.1]) for (const c of [-1.2, 1.2]) kit.box(x + a, z + c, y - 0.2, y + 2.3 - c * 0.22, 0.07, 0.07);
    kit.material = 'thatch'; const low = [roof(-2.5, 1.7), roof(2.5, 1.7), roof(2.5, -1.7), roof(-2.5, -1.7)], up = [roof(-2.5, 1.7, 0.16), roof(2.5, 1.7, 0.16), roof(2.5, -1.7, 0.16), roof(-2.5, -1.7, 0.16)];
    kit.quad(up[0], up[1], up[2], up[3], UP); kit.quad(low[0], low[1], low[2], low[3], v3(0, -1, 0));
    for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; kit.quad(low[k], low[n], up[n], up[k], v3((low[k].x + low[n].x) / 2 - x, 0, (low[k].z + low[n].z) / 2 - z)); }
    kit.material = 'stone'; for (const a of [-1.1, 0.7]) kit.box(x + a, z - 0.1, y, y + 0.62, 0.45, 0.32);
  }
};
