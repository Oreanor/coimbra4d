// Santa Teresa, the convent of the barefoot Carmelite nuns (1740-44). Outline and heights of the laser survey of July 2024 (LO-175360,
// LO-176360); the street front of Inventário Artístico, Est. CXXXV, and its two doors of 1741-43; the garden side and the cloister of a
// postcard (delcampe-2123399268); the double stair and the wings of the site plan of 1912. Dossier: dossiers/santa-teresa.md.
// Heights are over 116.50 m, z outward to the street in the north, x to the right as one faces the front, which is west.
import type { Builder, Detail } from '../build.ts';
import type { Ground } from '../city.ts';
import { facade, latin, swept, turned, UP, v3, type Facade, type MeshKit } from './medievalKit.ts';
import { hole, leanTo, pierced, tiled, under, type Box, type Hole, type Rows } from './medievalParts.ts';

const FRONT = -0.8, WEST = 20.3, EAST = -19.3, EAVES = 13.25, BELT = 5.8, COURT = 0.8;
const DOORS = [2.7, 10.6], CROSS: readonly [number, number] = [-7.1, -7.4];
type Pt = [number, number];
type Sides = Partial<Record<'n' | 's' | 'e' | 'w', Rows>>;

/** Windows evenly along a wall `half` to each side of its middle. */
const row = (half: number, n: number, y0: number, y1: number, w = 1): Hole[] => Array.from({ length: n }, (_, i) => hole(-half + (i + 0.5) * half * 2 / n, w, y0, y1, 0));
const glass = { back: 'glass', trim: 'stone', w: 0.16, depth: 0.26 };

/** The outer walls of a box, each from its ground to the eaves, with the rows of windows given for it. */
function walls(kit: MeshKit, ground: Ground, b: Box, eaves: number, sides: Sides, detail: Detail) {
  const low = under(ground, b), mx = (b[0] + b[2]) / 2, mz = (b[1] + b[3]) / 2, hx = (b[2] - b[0]) / 2, hz = (b[3] - b[1]) / 2;
  const four: [keyof Sides, Facade, number][] = [['n', facade(kit, mx, b[3], 0, 1), hx], ['s', facade(kit, mx, b[1], 0, -1), hx], ['w', facade(kit, b[2], mz, 1, 0), hz], ['e', facade(kit, b[0], mz, -1, 0), hz]];
  for (const [k, f, half] of four) {
    if (!sides[k]) continue;
    const rows = detail === 2 ? [] : sides[k]!;
    kit.material = 'white'; pierced(f, -half, half, low, eaves, rows, detail, glass);
    if (detail) continue;
    kit.material = 'stone'; f.block(-half, half, eaves - 0.34, eaves - 0.1, 0, 0.2);
    for (const r of rows) for (const o of r) bars(f, o);
  }
}
function bars(f: Facade, o: Hole, fine = false) {
  const d = -0.25, top = o.spring + o.rise;
  f.kit.material = 'lead';
  for (const u of fine ? [o.u - o.half + 0.04, o.u, o.u + o.half - 0.04] : [o.u]) f.block(u - 0.03, u + 0.03, o.y0, top, d, d + 0.05, false, false);
  const n = fine ? 4 : 3;
  for (let i = 1; i < n; i++) { const y = o.y0 + (top - o.y0) * i / n; f.block(o.u - o.half, o.u + o.half, y - 0.025, y + 0.025, d, d + 0.04, false, false); }
}
/** A flat shape on a wall, seen from outside clockwise from its lower left, with its edge. */
function plate(f: Facade, line: readonly Pt[], d: number, middle: Pt) {
  line.forEach((a, i) => {
    const b = line[(i + 1) % line.length];
    f.kit.tri(f.at(...middle, d), f.at(...a, d), f.at(...b, d), f.out);
    f.kit.quad(f.at(...a, 0), f.at(...b, 0), f.at(...b, d), f.at(...a, d), f.at(a[1] - b[1], b[0] - a[0], 0).sub(f.at(0, 0, 0)));
  });
}

/** The window of four lobes over the altar. */
function quatrefoil(f: Facade, u: number, y: number, detail: Detail) {
  if (detail === 2) return;
  const n = detail ? 4 : 8, line = (r: number): Pt[] => [0, 1, 2, 3].flatMap((k) => Array.from({ length: n }, (_, i): Pt => {
    const a = Math.PI / 2 - k * Math.PI / 2, t = a + Math.PI * 0.62 - i / (n - 1) * Math.PI * 1.24;
    return [u + (Math.cos(a) * 0.62 + Math.cos(t) * r) * 0.94, y + Math.sin(a) * 0.62 + Math.sin(t) * r];
  }));
  const inner = line(0.56), outer = line(0.78), m = inner.length;
  f.kit.material = 'glass';
  for (let i = 0; i < m; i++) f.kit.tri(f.at(u, y, 0.02), f.at(...inner[i], 0.02), f.at(...inner[(i + 1) % m], 0.02), f.out);
  f.kit.material = 'stone';
  for (let i = 0; i < m; i++) {
    const a = inner[i], b = inner[(i + 1) % m], c = outer[(i + 1) % m], d = outer[i];
    f.kit.quad(f.at(...a, 0.14), f.at(...b, 0.14), f.at(...c, 0.14), f.at(...d, 0.14), f.out);
    if (!detail) f.kit.quad(f.at(...a, 0.02), f.at(...b, 0.02), f.at(...b, 0.14), f.at(...a, 0.14), f.at(u - (a[0] + b[0]) / 2, y - (a[1] + b[1]) / 2, 0).sub(f.at(0, 0, 0)));
  }
  if (detail) return;
  f.kit.material = 'iron';
  for (const s of [-0.5, 0, 0.5]) { const l = s ? 1 : 1.16; f.block(u + s - 0.025, u + s + 0.025, y - l, y + l, 0.03, 0.07, false, false); f.block(u - l * 0.94, u + l * 0.94, y + s - 0.025, y + s + 0.025, 0.03, 0.07); }
}

/** One of the two doors: scrolls beside it, a frieze of blocks, and a niche between sweeping shoulders with a vase at each end. */
function portal(f: Facade, u: number, detail: Detail) {
  const { kit } = f, sill = COURT, head = 4.1;
  kit.material = 'timberDark'; f.panel(u - 0.88, u + 0.88, sill, head, detail ? 0.05 : -0.25);
  if (detail === 2) return;
  if (!detail) { kit.material = 'timber'; for (const s of [-0.44, 0.44]) for (let i = 0; i < 4; i++) f.block(u + s - 0.32, u + s + 0.32, sill + 0.15 + i * 0.8, sill + 0.78 + i * 0.8, -0.25, -0.2); }
  kit.material = 'stone';
  for (const s of [-1, 1]) f.block(u + s * 1.03 - 0.17, u + s * 1.03 + 0.17, sill, head + 0.2, 0, 0.24);
  f.block(u - 0.88, u + 0.88, head, head + 0.2, 0, 0.24); f.block(u - 1.3, u + 1.3, head + 0.2, 5.1, 0, 0.3);
  if (!detail) for (const x of [-1.1, -0.55, 0, 0.55, 1.1]) f.block(u + x - 0.13, u + x + 0.13, head + 0.32, 5, 0.3, 0.37);
  f.block(u - 1.5, u + 1.5, 5.1, 5.28, 0, 0.45); f.block(u - 1.65, u + 1.65, 5.28, 5.42, 0, 0.58);
  const n = detail ? 3 : 7;
  for (const s of [-1, 1]) {
    // the shoulder sweeps up from the cornice to the side of the niche
    const curve = Array.from({ length: n + 1 }, (_, i): Pt => { const t = i / n; return [u + s * (1.5 - 0.98 * Math.sin(t * Math.PI / 2)), 5.42 + 1.45 * (1 - Math.cos(t * Math.PI / 2))]; });
    const line: Pt[] = s > 0 ? [[u + 0.5, 5.42], ...[...curve].reverse()] : [...curve, [u - 0.5, 5.42]];
    plate(f, line, 0.32, [u + s * 0.56, 5.5]);
    if (!detail) {
      const p = f.at(u + s * 1.42, 0, 0.2), side: Pt[] = [[1.2, 0.8], [1.2, 3.85], [1.42, 3.9], [1.6, 3.7], [1.62, 3.4], [1.5, 3.15], [1.68, 2.95], [1.75, 2.6], [1.62, 2.3], [1.76, 2.05], [1.85, 1.6], [1.8, 1.1], [1.65, 0.8]];
      f.block(u + s * 1.42 - 0.17, u + s * 1.42 + 0.17, 5.42, 6.15, 0, 0.36);
      turned(kit, p.x, p.z, [[0.1, 6.15], [0.08, 6.25], [0.18, 6.45], [0.13, 6.7], [0.06, 6.86], [0.12, 6.96], [0, 7.12]], 8);
      const scroll = side.map(([x, y]): Pt => [u + s * x, y]);
      plate(f, s > 0 ? scroll : scroll.reverse(), 0.13, [u + s * 1.4, 2.4]);
    }
  }
  f.block(u - 0.62, u + 0.62, 5.42, 5.6, 0, 0.4);
  const o = hole(u, 0.84, 5.6, 6.95);
  kit.material = 'stoneDark'; f.fill(o, 0.06, detail ? 3 : 8);
  kit.material = 'stone';
  if (detail) { for (const s of [-1, 1]) f.block(u + s * 0.52 - 0.1, u + s * 0.52 + 0.1, 5.6, 6.9, 0, 0.36); f.block(u - 0.62, u + 0.62, 6.95, 7.3, 0, 0.4); return; }
  f.surround(o, 0.2, 0.36, 8);
  f.block(u - 0.34, u + 0.34, 7.12, 7.52, 0, 0.3); f.block(u - 0.46, u + 0.46, 7.52, 7.62, 0, 0.4);
  for (const s of [-1, 1]) { const p = f.at(u + s * 0.46, 7.3, 0), q = f.at(u + s * 0.46, 7.3, 0.34); kit.beam(p, q, 0.3, 0.3, UP, [true, true]); }
}

/** The church along the street: a nave under one roof, a square over the crossing, an octagon and a lantern on it. */
function church(kit: MeshKit, ground: Ground, detail: Detail) {
  const b: Box = [EAST, -12.8, WEST, FRONT], mx = (EAST + WEST) / 2, f = facade(kit, 0, FRONT, 0, 1), low = under(ground, b);
  const lower = [hole(-13.9, 1, 2.6, 5, 0), hole(-6.3, 1, 2.6, 5, 0), ...DOORS.map((u) => hole(u, 1.76, COURT, 4.1, 0)), hole(16.1, 0.9, 2.4, 3.6, 0)];
  const upper = [hole(-6.9, 1.35, 9.4, 12.2, 0.22), hole(2.6, 1.15, 8.35, 10, 0), hole(10.1, 1.1, 7.7, 9.8, 0), hole(16.1, 1, 7.2, 9.8, 0)];
  const seen = detail ? lower.filter((o) => o.half < 0.8) : lower;
  kit.material = 'white'; pierced(f, EAST, WEST, low, EAVES, detail === 2 ? [] : [seen, upper], detail, glass);
  if (detail === 2) { kit.material = 'glass'; for (const o of [...seen, ...upper]) f.panel(o.u - o.half, o.u + o.half, o.y0, o.spring, 0.05); f.panel(-15.2, -13.2, 9.6, 11.6, 0.05); }
  if (!detail) for (const o of [...lower.filter((q) => q.half < 0.8), ...upper]) bars(f, o, true);
  quatrefoil(f, -14.2, 10.6, detail);
  for (const u of DOORS) portal(f, u, detail);
  if (detail < 2) {
    kit.material = 'stone';
    for (const u of [EAST + 0.36, -10.9, -0.1, WEST - 0.36]) f.block(u - 0.36, u + 0.36, low, EAVES - 0.45, 0, 0.13);
    f.block(EAST, WEST, BELT - 0.14, BELT + 0.08, 0, 0.16); f.block(EAST, WEST, EAVES - 0.6, EAVES - 0.46, 0, 0.16); f.block(EAST, WEST, EAVES - 0.46, EAVES - 0.32, 0, 0.28);
    f.block(-7.75, -6.05, 12.3, 12.46, 0, 0.26);
    // the arms between the doors, their carving left to the sculptor
    const u = 6.4; f.block(u - 0.78, u + 0.78, 5.95, 6.2, 0, 0.26);
    plate(f, [[u - 0.5, 6.2], [u - 0.75, 6.9], [u - 0.7, 7.7], [u - 0.5, 8.3], [u, 8.6], [u + 0.5, 8.3], [u + 0.7, 7.7], [u + 0.75, 6.9], [u + 0.5, 6.2]], 0.16, [u, 7.3]);
    if (!detail) plate(f, [[u, 6.45], [u - 0.36, 6.75], [u - 0.4, 7.4], [u, 7.5], [u + 0.4, 7.4], [u + 0.36, 6.75]], 0.28, [u, 7]);
  }
  walls(kit, ground, b, EAVES, { s: [], e: [], w: [] }, detail);
  tiled(kit, b, EAVES, 16, 'x', detail, { ends: ['gable', 'hip'], over: 0.36 });

  const [cx, cz] = CROSS, h = 5.05, top = 16.1, square: Pt[] = [[cx - h, cz - 5.4], [cx + h, cz - 5.4], [cx + h, cz + 5.4], [cx - h, cz + 5.4]];
  kit.material = 'white'; swept(kit, square, [[0, 13.2], [0, top - 0.2]], false);
  if (detail < 2) { kit.material = 'stone'; swept(kit, square, [[0, top - 0.42], [0.2, top - 0.24], [0.2, top - 0.1]], false); }
  kit.material = 'tile'; swept(kit, square, [[0.36, top - 0.1], [-1.6, top + 0.72]], true);
  const eight = (r: number): Pt[] => Array.from({ length: 8 }, (_, k) => { const a = Math.PI / 8 + k * Math.PI / 4; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; }), wide = eight(4.45);
  kit.material = 'white'; swept(kit, wide, [[0, top], [0, 17.5]], false);
  if (detail < 2) { kit.material = 'stone'; swept(kit, wide, [[0, 17.3], [0.18, 17.42], [0.18, 17.54]], false); }
  kit.material = 'tile'; swept(kit, wide, [[0.34, 17.5], [-3.1, 18.85]], true);
  // the lantern: eight sides, four of them open, a little dome
  const l = eight(1.22);
  kit.material = 'white'; swept(kit, l, [[0, 18.5], [0, 20.75]], false);
  if (detail < 2) {
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2, g = facade(kit, cx + Math.cos(a) * 1.127, cz + Math.sin(a) * 1.127, Math.round(Math.cos(a)), Math.round(Math.sin(a))), o = hole(0, 0.52, 19.25, 20.4);
      kit.material = 'glass'; g.fill(o, 0.03, detail ? 3 : 6); if (!detail) { kit.material = 'stone'; g.surround(o, 0.09, 0.07, 6); }
    }
    kit.material = 'stone'; swept(kit, l, [[0, 20.6], [0.16, 20.72], [0.16, 20.84]], true);
  }
  kit.material = 'limeAsh'; turned(kit, cx, cz, detail === 2 ? [[1.25, 20.75], [0, 21.9]] : [[1.2, 20.84], [1.13, 21.15], [0.9, 21.5], [0.52, 21.76], [0.12, 21.88]], detail === 0 ? 16 : 8, Math.PI / 8);
  if (detail < 2) { kit.material = 'stone'; turned(kit, cx, cz, [[0.12, 21.86], [0.17, 22], [0, 22.16]], 6); kit.material = 'iron'; latin(kit, cx, cz, 22.1, 0.9, detail); }
}

/** The raised walk before the doors behind its parapet, with a flight at each end (plan of 1912). */
function doorstep(kit: MeshKit, ground: Ground, detail: Detail) {
  const x0 = -5, x1 = 15, z = 1.8, low = under(ground, [x0, FRONT, 21, z + 0.4]);
  kit.material = 'limeAsh'; swept(kit, [[x0, FRONT], [x1, FRONT], [x1, z], [x0, z]], [[0, low], [0, COURT]], false);
  kit.material = 'stone'; kit.quad(v3(x0, COURT, FRONT), v3(x1, COURT, FRONT), v3(x1, COURT, z), v3(x0, COURT, z), UP);
  kit.material = 'limeAsh'; swept(kit, [[x0, z], [x1, z], [x1, z + 0.35], [x0, z + 0.35]], [[0, low], [0, 1.68]], true);
  if (detail === 2) return;
  kit.material = 'stone'; swept(kit, [[x0, z], [x1, z], [x1, z + 0.35], [x0, z + 0.35]], [[0, 1.68], [0.06, 1.68], [0.06, 1.8]], true);
  const k = detail ? 3 : 1;
  for (const [x, s] of [[x0, -1], [x1, 1]] as const) for (let i = 0; i < 24; i += k) {
    const y = COURT - 0.17 * (i + k), a = x + s * 0.3 * i, b = x + s * 0.3 * (i + k), g = ground(b, 0.5);
    if (y < g - 0.05) break;
    kit.material = 'stone'; swept(kit, [[Math.min(a, b), FRONT], [Math.max(a, b), FRONT], [Math.max(a, b), z], [Math.min(a, b), z]], [[0, low], [0, y]], true);
    kit.material = 'limeAsh'; swept(kit, [[Math.min(a, b), z], [Math.max(a, b), z], [Math.max(a, b), z + 0.35], [Math.min(a, b), z + 0.35]], [[0, low], [0, y + 0.85]], true);
  }
}

/** Five arches a side on square piers, a low roof over the walk behind them, the well in the middle. */
function cloister(kit: MeshKit, detail: Detail) {
  const [x0, z0, x1, z1]: Box = [-6.2, -34.6, 4.3, -23.2], outer: Box = [-9.7, -37.2, 8, -20.8], floor = 0.9, eaves = 6.2;
  kit.material = 'paving'; kit.quad(v3(x0, floor, z0), v3(x1, floor, z0), v3(x1, floor, z1), v3(x0, floor, z1), UP);
  const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
  // the four faces look into the court
  const four: [Facade, number][] = [[facade(kit, mx, z0, 0, 1), (x1 - x0) / 2], [facade(kit, mx, z1, 0, -1), (x1 - x0) / 2], [facade(kit, x0, mz, 1, 0), (z1 - z0) / 2], [facade(kit, x1, mz, -1, 0), (z1 - z0) / 2]];
  for (const [f, half] of four) {
    const bay = half * 2 / 5, arches = [-2, -1, 0, 1, 2].map((i) => hole(i * bay, bay - 0.55, floor, 3.75));
    kit.material = 'white'; pierced(f, -half, half, floor - 1.6, eaves, detail === 2 ? [] : [arches], detail, { depth: 0.6, back: 'dark', reveal: 'stone' });
    if (detail) continue;
    kit.material = 'stone';
    for (const o of arches) f.surround({ ...o, y0: o.spring }, 0.2, 0.06, 8);
    for (let i = -2; i <= 3; i++) { const u = (i - 0.5) * bay, a = Math.max(-half, u - 0.34), b = Math.min(half, u + 0.34); f.block(a, b, arches[0].spring - 0.16, arches[0].spring, 0, 0.12); f.block(a, b, floor, floor + 0.2, 0, 0.1); }
    f.block(-half, half, 4.85, 4.97, 0, 0.12); f.block(-half, half, 5.06, 5.2, 0, 0.18); f.block(-half, half, eaves - 0.22, eaves - 0.04, 0, 0.14);
  }
  kit.material = 'tile';
  const [a0, b0, a1, b1] = outer, o = 0.3, y = eaves - 0.04, t = 6.85;
  kit.quad(v3(x0 + o, y, z0 + o), v3(x1 - o, y, z0 + o), v3(a1, t, b0), v3(a0, t, b0), v3(0, 1, 0.2)); kit.quad(v3(x0 + o, y, z1 - o), v3(x1 - o, y, z1 - o), v3(a1, t, b1), v3(a0, t, b1), v3(0, 1, -0.2));
  kit.quad(v3(x0 + o, y, z0 + o), v3(x0 + o, y, z1 - o), v3(a0, t, b1), v3(a0, t, b0), v3(0.2, 1, 0)); kit.quad(v3(x1 - o, y, z0 + o), v3(x1 - o, y, z1 - o), v3(a1, t, b1), v3(a1, t, b0), v3(-0.2, 1, 0));
  if (detail < 2) { kit.material = 'stone'; turned(kit, mx, mz, [[1.05, floor], [0.95, floor + 0.12], [0.95, floor + 0.85], [1.08, floor + 0.9], [1.08, floor + 1.02]], detail ? 8 : 16); }
}

/** The little tower in the corner of the cloister and the gable for two bells on it. */
function bells(kit: MeshKit, ground: Ground, detail: Detail) {
  const b: Box = [8, -19.9, 12.5, -13.6], z = -18.4, x = 11.1, low = 12.5;
  walls(kit, ground, b, 12.3, { n: [], s: detail ? [] : [[hole(-1.2, 0.6, 10.9, 11.5, 0)]], e: detail ? [] : [[hole(1.6, 0.6, 10.9, 11.5, 0)]], w: [] }, detail);
  tiled(kit, b, 12.3, 13.05, 'z', detail, { ends: ['hip', 'hip'], over: 0.3 });
  const half = 1.5, top = 16.35, arches = [hole(-0.68, 0.82, 13.95, 15.85), hole(0.68, 0.82, 13.95, 15.85)];
  for (const s of [-1, 1]) {
    const f = facade(kit, x, z + s * 0.38, 0, s);
    kit.material = 'limeAsh'; pierced(f, -half, half, low, top, [arches], detail, { depth: 0.36, back: 'dark', reveal: 'limeAsh' });
    if (detail === 2) continue;
    kit.material = 'stone'; f.block(-half - 0.12, half + 0.12, 13.6, 13.78, 0, 0.14); f.block(-half - 0.16, half + 0.16, top, top + 0.2, 0, 0.16);
    if (detail) continue;
    f.surround(arches[0], 0.1, 0.05, 8); f.surround(arches[1], 0.1, 0.05, 8);
    for (const o of arches) { const p = f.at(o.u, 0, -0.16); kit.material = 'bronze'; turned(kit, p.x, p.z, [[0.27, 14.5], [0.21, 14.64], [0.16, 15], [0.06, 15.12]], 8); }
  }
  kit.material = 'limeAsh';
  for (const s of [-1, 1]) facade(kit, x + s * half, z, s, 0).panel(-0.38, 0.38, low, top, 0);
  const y = top + (detail === 2 ? 0 : 0.2), rise = 0.75;
  for (const s of [-1, 1]) {
    facade(kit, x, z + s * 0.38, 0, s); kit.tri(v3(x - 1.05, y, z + s * 0.38), v3(x + 1.05, y, z + s * 0.38), v3(x, y + rise, z + s * 0.38), v3(0, 0, s));
    kit.quad(v3(x + s * 1.05, y, z - 0.38), v3(x + s * 1.05, y, z + 0.38), v3(x, y + rise, z + 0.38), v3(x, y + rise, z - 0.38), v3(s, 1, 0));
  }
  kit.quad(v3(x - half, y, z - 0.38), v3(x + half, y, z - 0.38), v3(x + half, y, z + 0.38), v3(x - half, y, z + 0.38), UP);
  if (detail === 2) return;
  kit.material = 'stone'; for (const s of [-1, 1]) turned(kit, x + s * 1.3, z, [[0.13, y], [0.09, y + 0.12], [0.2, y + 0.34], [0.09, y + 0.56], [0, y + 0.72]], detail ? 5 : 8);
  latin(kit, x, z, y + rise - 0.06, 0.95, detail);
}

export const santaTeresa: Builder = (kit, _it, ground, detail, year) => {
  church(kit, ground, detail); doorstep(kit, ground, detail); cloister(kit, detail);
  const range = (b: Box, eaves: number, ridge: number, long: 'x' | 'z', ends: readonly ['gable' | 'hip' | 'open', 'gable' | 'hip' | 'open'], sides: Sides) => {
    walls(kit, ground, b, eaves, sides, detail); tiled(kit, b, eaves, ridge, long, detail, { ends, over: 0.34 });
  };
  const two = (half: number, n: number): Rows => [row(half, n, 2.4, 4.2), row(half, n, 6.7, 8.5)];
  // north of the cloister a lean-to against the church, round the other sides the cells
  walls(kit, ground, [-9.7, -20.8, 8, -12.8], 9.2, { s: [] }, detail); leanTo(kit, [-9.7, -20.8, 8, -12.8], 'b', 9.2, 12.5, detail, { over: 0.3 });
  range([EAST, -44.6, -9.7, -12.8], 9.5, 11.5, 'z', ['open', 'open'], { e: [row(15.9, 8, 6.7, 8.5)], w: [] });
  range([EAST, -49.8, 8, -37.2], 9.6, 12.7, 'x', ['open', 'open'], { s: two(13.65, 8), n: [] });
  // The adjoining roofs are lower. Close the exposed end flush with the junction, without extending the tiles.
  kit.material = 'white';
  facade(kit, EAST, -43.5, -1, 0).panel(-6.3, 6.3, 9.5, 9.6, 0);
  kit.tri(v3(EAST, 9.6, -49.8), v3(EAST, 9.6, -37.2), v3(EAST, 12.7, -43.5), v3(-1, 0, 0));
  range([8, -40.3, WEST, -12.8], 9.5, 13.1, 'z', ['open', 'open'], { w: two(13.75, 8), e: [] });
  range([-26, -54.8, -13, -43.8], 9.5, 12.2, 'x', ['hip', 'hip'], { n: [], s: two(6.5, 4), e: two(5.5, 3), w: [] });
  const three = (half: number, n: number): Rows => [row(half, n, 2.4, 4.2), row(half, n, 6.7, 8.5, 1.1), row(half, n, 10.2, 12, 1.1)];
  range([8, -50.6, 20.5, -40], 13.4, 15.4, 'x', ['hip', 'hip'], { w: three(5.3, 2), s: three(6.25, 3), n: [], e: [] });
  bells(kit, ground, detail);
  if (detail < 2) {
    kit.material = 'white'; swept(kit, [[17.2, -42.2], [18.7, -42.2], [18.7, -41.3], [17.2, -41.3]], [[0, 13.4], [0, 16.2], [0.1, 16.2], [0.1, 16.35]], true);
    // two dormers on the garden slope
    for (const z of [-19, -34.6]) {
      const x = 18.4, f = facade(kit, x, z, 1, 0);
      kit.material = 'white'; pierced(f, -0.75, 0.75, 10, 11.9, [[hole(0, 0.8, 10.75, 11.7, 0)]], detail, glass);
      for (const s of [-1, 1]) kit.tri(v3(x, 10, z + s * 0.75), v3(x, 11.9, z + s * 0.75), v3(x - 2.5, 11.9, z + s * 0.75), v3(0, 0, s));
      kit.material = 'tile'; for (const s of [-1, 1]) kit.quad(v3(x + 0.25, 11.85, z + s * 0.95), v3(x - 3.2, 11.85, z + s * 0.95), v3(x - 3.2, 12.35, z), v3(x + 0.25, 12.35, z), v3(0, 1, s * 0.5));
      kit.material = 'white'; kit.tri(v3(x, 11.88, z - 0.75), v3(x, 11.88, z + 0.75), v3(x, 12.3, z), v3(1, 0, 0));
    }
  }

  // two service houses against the east end
  const a: Box = [-26.5, -14.6, EAST, -1], y = 9.5, o = 0.34, apex = v3(EAST, 12.3, -7.8), drop = y - 0.12;
  walls(kit, ground, a, y, { n: [[hole(-1.9, 0.8, 3.6, 4.6, 0), hole(1.2, 1.1, 3.2, 4.6, 0)], [hole(0.2, 1.1, 6.3, 8.8, 0)]], s: [[hole(0, 1, 6.6, 8.4, 0)]], e: [] }, detail);
  if (detail < 2) { const f = facade(kit, (a[0] + a[2]) / 2, a[3], 0, 1); kit.material = 'stone'; f.block(-3.65, 3.65, BELT - 0.12, BELT + 0.06, 0, 0.13); }
  kit.material = 'tile';
  kit.tri(v3(a[0] - o, drop, a[3] + o), v3(a[2], drop, a[3] + o), apex, v3(0, 1, 0.5)); kit.tri(v3(a[0] - o, drop, a[1] - o), v3(a[2], drop, a[1] - o), apex, v3(0, 1, -0.5)); kit.tri(v3(a[0] - o, drop, a[1] - o), v3(a[0] - o, drop, a[3] + o), apex, v3(-0.5, 1, 0));
  const b: Box = [-32.5, -20, -26.5, -1.2];
  walls(kit, ground, b, 7.4, { n: [[hole(-1.5, 1, 2.3, 3.9, 0), hole(1.7, 1.1, 1.2, 3.7, 0)], [hole(-1.5, 1, 5.3, 6.7, 0), hole(1.7, 1, 5.3, 6.7, 0)]], e: [row(9.4, 5, 2.4, 3.9), row(9.4, 5, 5.3, 6.7)], s: [], w: [] }, detail);
  {
    const low = 7.28, high = 9.2, back = b[3] - 5; // one slope to the lane in the east, turned round the corner to the street
    kit.material = 'tile';
    kit.quad(v3(b[0] - 0.3, low, b[1]), v3(b[0] - 0.3, low, b[3] + 0.3), v3(b[2], high, back), v3(b[2], high, b[1]), v3(-0.4, 1, 0)); kit.tri(v3(b[0] - 0.3, low, b[3] + 0.3), v3(b[2], low, b[3] + 0.3), v3(b[2], high, back), v3(0, 1, 0.4));
    kit.material = 'white'; kit.tri(v3(b[0], 7.36, b[1]), v3(b[2], 7.36, b[1]), v3(b[2], high - 0.02, b[1]), v3(0, 0, -1));
    kit.tri(v3(b[2], 7.36, b[3]), v3(b[2], 7.36, back), v3(b[2], high - 0.02, back), v3(1, 0, 0)); kit.quad(v3(b[2], 7.36, b[1]), v3(b[2], 7.36, back), v3(b[2], high - 0.02, back), v3(b[2], high - 0.02, b[1]), v3(1, 0, 0));
  }
  if (year >= 1910) { const c: Box = [-26.5, -27, EAST, -14.6]; walls(kit, ground, c, 4.5, { e: [], s: [] }, detail); kit.material = 'limeGrey'; kit.quad(v3(c[0], 4.5, c[1]), v3(c[2], 4.5, c[1]), v3(c[2], 4.5, c[3]), v3(c[0], 4.5, c[3]), UP); }
  // the wing in the south-west is on none of the older views
  if (year > 1980) range([11.6, -63.6, 20.4, -50.4], 9.7, 11.1, 'z', ['hip', 'open'], { w: [row(6.6, 4, 2.6, 4.3), row(6.6, 4, 6.8, 8.6)], e: [row(6.6, 4, 6.8, 8.6)], s: [row(4.4, 2, 6.8, 8.6)] });
};
