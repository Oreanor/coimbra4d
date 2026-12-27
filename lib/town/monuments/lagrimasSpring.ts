import { facade, turned, UP, v3, type Facade, type MeshKit } from './medievalKit.ts';
import { flat, hole, type Hole } from './medievalParts.ts';
import { paved, type Detail, type Ground } from './modernParts.ts';
import { jet, ripple } from '../flow.ts';
import { boss, slab } from './lagrimasParts.ts';
import type { Builder } from '../build.ts';

// The two springs of the Quinta das Lágrimas, the tank, the queen's channel, the gate and the round pool of the restored garden.
//   KNOWN: where the tank, the terrace before the ruins, the channel's wall and the gate stand, and their heights: the laser survey of 2024 (DGT) and today's map (© OpenStreetMap contributors), good to 0.5 m.
//   KNOWN: the rock, the hollow the water comes from, the slabs, the spout, the rubble inside of the tank, the slab with the verses: photographs of about 1900-1950 (images/portugal, images/francisco),
//     a painting of 1866 and pictures of 2006-2023 (Wikimedia Commons).
//   KNOWN: the pointed door and the twin window of about 1890: stereo pairs of the 1910s with people beside them, measured by their height (1.65 m taken), good to 0.2 m.
//   TOLD: the channel of 1326 to the convent of Santa Clara and its mine; its last 400 m are lost.
//   KNOWN: the gate with the year 1886 in its iron: a photograph of 27 July 2025 (Threeohsix, Wikimedia Commons), measured, good to 0.2 m.
//   GUESSED: how deep the tank is, the look of both springs before the first pictures (the bare rock and an open channel), the breadth of the channel on its way.

type P2 = readonly [number, number];
/**
 * A face of rock in its beds, as the photographs show it: thick level layers, each broken into blocks that lie a little farther in or out and a little askew, the same every time. `top` tells how high it stands at u.
 */
function rock(f: Facade, half: number, foot: number, top: (u: number) => number, detail: Detail, seed: number, deep = 0.5, bed = 0.85) {
  const { kit, at } = f, chance = (a: number, b: number) => { const q = Math.sin(a * 127.1 + b * 311.7 + seed * 74.7) * 43758.5453; return q - Math.floor(q); }, mean = kit.material, high = Math.max(...Array.from({ length: 9 }, (_, i) => top(-half + i * half / 4))), beds = detail === 2 ? 1 : Math.max(1, Math.round((high - foot) / bed));
  for (let j = 0; j < beds; j++) {
    const y0 = foot + (high - foot) * j / beds, y1 = foot + (high - foot) * (j + 1) / beds; let u = -half, k = 0;
    while (u < half - 0.05) {
      const w = (detail === 2 ? 5 : detail ? 3 : 1.1) + chance(j, k) * (detail ? 2 : 1.9), v = half - u - w < 0.7 ? half : u + w, c = (u + v) / 2, h = Math.min(y1, top(c) + (chance(k, j + 9) - 0.5) * 0.3), n = detail ? 1 : 3; k++;
      if (h > y0 + 0.12) {
        const d = deep * (0.35 + chance(j * 3 + 1, k) * 0.65 - j / beds * 0.5), g = detail === 2 ? 0 : 0.05, q = (a: number, b: number, o = 0) => { const x = Math.min(1, Math.max(0, a / n)), y = Math.min(1, Math.max(0, b / n)), rim = !detail && (a === 0 || a === n || b === 0 || b === n) ? 0.09 : 0; return at(u + g + (v - u - 2 * g) * x, y0 + (h - y0) * y + (b === n && !detail ? (chance(a + k, j) - 0.5) * 0.14 : 0), d - rim - o + (detail ? 0 : (chance(a + k * 5, b + j * 7) - 0.5) * 0.17)); };
        kit.material = chance(k, j) > 0.72 ? 'stoneDark' : mean;
        for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) kit.quad(q(a, b), q(a + 1, b), q(a + 1, b + 1), q(a, b + 1), f.out);
        const inn = (p: ReturnType<typeof v3>) => p.clone().addScaledVector(f.out, -1.1), way = at(1, 0, 0).sub(at(0, 0, 0));
        for (let a = 0; a < n; a++) { kit.quad(q(a, n), q(a + 1, n), inn(q(a + 1, n)), inn(q(a, n)), UP); if (j === 0 || detail < 2) kit.quad(q(a, 0), q(a + 1, 0), inn(q(a + 1, 0)), inn(q(a, 0)), v3(0, -1, 0)); kit.quad(q(0, a), q(0, a + 1), inn(q(0, a + 1)), inn(q(0, a)), way.clone().negate()); kit.quad(q(n, a), q(n, a + 1), inn(q(n, a + 1)), inn(q(n, a)), way); }
      }
      u = v;
    }
  }
  // the dark behind the joints
  kit.material = 'stoneDark'; const m = 6; for (let i = 0; i < m; i++) { const [a, b] = [-half + 2 * half * i / m, -half + 2 * half * (i + 1) / m]; kit.quad(at(a, foot, -0.3), at(b, foot, -0.3), at(b, Math.max(foot, top(b) - 0.35), -0.3), at(a, Math.max(foot, top(a) - 0.35), -0.3), f.out); } kit.material = mean;
}
/** The wooded bank from the head of a rock back to the hill: the land of the app cannot rise so steeply. */
function bank(f: Facade, a: number, b: number, top: (u: number) => number, deep: number, ground: Ground, detail: Detail) {
  const { kit, at } = f, n = detail === 2 ? 2 : detail ? 4 : Math.round((b - a) / 1.6), m = detail ? 1 : 3; kit.material = 'bedEarth'; // (the brown floor of a wood, as the land round it is drawn)
  const p = (i: number, j: number) => { const u = a + (b - a) * i / n, t = j / m, q = at(u, 0, -0.75 - deep * t), far = at(u, 0, -0.75 - deep), h = top(u) - 0.15, g = ground(far.x, far.z) + 0.15; return at(u, h + (g - h) * t + (detail || !j || j === m ? 0 : 0.35 * Math.sin(i * 2.3 + j * 1.9)), -0.75 - deep * t).setX(q.x).setZ(q.z); };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) kit.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), UP);
  for (const [i, s] of [[0, -1], [n, 1]]) { const way = at(s, 0, 0).sub(at(0, 0, 0)), foot = (j: number) => { const q = p(i, j); return q.setY(Math.min(q.y, ground(q.x, q.z)) - 0.6); }; for (let j = 0; j < m; j++) kit.quad(p(i, j), p(i, j + 1), foot(j + 1), foot(j), way); }
}
/** Slabs laid along a line, each a little askew. */
function slabs(kit: MeshKit, x0: number, x1: number, z0: number, z1: number, y: number, thick: number, along: 'x' | 'z', step: number, detail: Detail) {
  const len = along === 'x' ? x1 - x0 : z1 - z0, n = detail ? 1 : Math.max(1, Math.round(len / step));
  for (let k = 0; k < n; k++) { const a = k / n * len, b = (k + 1) / n * len - (detail ? 0 : 0.03), h = y + (detail ? 0 : ((k * 37) % 5 - 2) * 0.008), e = detail ? 0 : ((k * 53) % 7) * 0.012; if (along === 'x') kit.box((x0 * 2 + a + b) / 2, (z0 + z1 - e) / 2, y - thick, h, (b - a) / 2, (z1 - z0 - e) / 2); else kit.box((x0 + x1 - e) / 2, (z0 * 2 + a + b) / 2, y - thick, h, (x1 - x0 - e) / 2, (b - a) / 2); }
}
/** An upright slab with letters cut in it, drawn as rows of short dark strokes. */
function tablet(f: Facade, u: number, half: number, y0: number, y1: number, d: number, rows: number, detail: Detail, back = 0) {
  const { kit } = f; kit.material = 'stone'; slab(f, u - half, u + half, y0, y1, back, d); if (detail) return;
  kit.material = 'stoneDark'; const gap = (y1 - y0) * 0.86 / rows;
  for (let r = 0; r < rows; r++) { const y = y1 - (y1 - y0) * 0.09 - r * gap; let a = u - half * 0.84, k = r * 7; while (a < u + half * 0.8) { const w = half * (0.1 + (k * 29 % 11) * 0.018); f.panel(a, Math.min(a + w, u + half * 0.84), y - gap * 0.55, y, d + 0.004); a += w + half * 0.055; k++; } }
}

/**
 * springTears: the Spring of Tears under its rock and the great tank before it. `at` is the mouth of the spring, the front looks over the tank. size: twice the longer reach of the tank along the rock,
 * the rock's own depth, its height. The rock and the bare hollow at all times; the tank and the slabs with the 17th century; the stone with the verses from about 1810; the studded wall and its date plate from about 1890.
 */
const springTears: Builder = (kit, it, ground, detail, year) => {
  const f = facade(kit, 0, 0, 0, 1), { at } = f, tank = year >= 1650, L = -27.2, R = 0.15, N = 5.7, S = 25.65;
  // the land of the app has no hole for a tank: its water lies a hand above the highest ground in it, and the coping stands as far over the grass as it lies over the water in truth
  const high = Math.max(0, ...[0.1, 0.35, 0.6, 0.85].flatMap((a) => [0.1, 0.5, 0.9].map((b) => ground(L + (R - L) * a, N + (S - N) * b)))), pond = tank ? high + 0.07 : 0, Y = tank ? pond + 0.26 : 0.16, W = tank ? pond + 0.13 : 0.05;
  // the rock: it overhangs a low dark hollow, out of which the water comes
  const top = (u: number) => 4.1 + 0.5 * Math.sin(u * 0.35 + 1) + 0.3 * Math.sin(u * 0.9);
  kit.material = 'rough'; rock(f, 9.5, 1.05, top, detail, 3, 0.85); bank(f, -9.4, 9.4, top, 13, ground, detail); bank(f, -14.4, -9.4, () => 2.1, 13, ground, detail);
  for (const [a, b, s] of [[-9.5, -2.5, 1], [1.4, 9.5, 2]] as const) { const g = facade(kit, (a + b) / 2, 0.1, 0, 1); kit.material = 'rough'; rock(g, (b - a) / 2, -0.5, () => 1.1, detail, s, 0.5, 0.8); }
  kit.material = 'dark'; f.panel(-2.6, 1.5, -0.3, 1.2, -1.1);
  if (detail < 2) {
        // fallen stones on the lip of the hollow, reddish with the weed that legend calls blood
    kit.material = 'stoneOld'; for (const [x, z, r] of [[-1.7, 0.35, 0.34], [-0.75, 0.5, 0.24], [0.9, 0.3, 0.3]]) turned(kit, x, z, [[r, -0.3], [r * 1.05, W + 0.1], [r * 0.5, W + 0.3]], detail ? 4 : 7, x);
    kit.material = 'brick'; if (!detail) for (const [x, z] of [[-0.25, 0.75], [0.18, 1.1], [-0.1, 1.7]]) kit.box(x, z, W - 0.1, W + 0.03, 0.14, 0.09);
  }
  const end = tank ? N : 7, half = 0.3;
  // the straight channel between long slabs
  kit.material = 'water'; flat(kit, [-half, -0.9, half, end + 0.05], W + 0.02); flat(kit, [-2.5, -1.05, 1.4, 0.7], W + 0.01); if (!detail) ripple(kit, v3(0, W + 0.03, 2.2), 0.3);
  if (detail < 2) { kit.material = tank ? 'stoneOld' : 'stoneDark'; const wide = tank ? 1.25 : 0.4; slabs(kit, -half - wide, -half, 0.7, end, Y, Y + 0.5, 'z', 1.6, detail); slabs(kit, half, half + wide, 0.7, end, Y, Y + 0.5, 'z', 1.9, detail); }
  if (tank) {
    // the tank: rubble walls inside, a coping of long slabs, a spout of one hollowed stone that stands out from the coping
    const w = 0.62; kit.material = 'water'; flat(kit, [L + 0.3, N + 0.3, R - 0.3, S - 0.3], pond);
    for (const [x, z, nx, nz, h] of [[(L + R) / 2, N + w, 0, 1, (R - L) / 2 - w], [(L + R) / 2, S - w, 0, -1, (R - L) / 2 - w], [L + w, (N + S) / 2, 1, 0, (S - N) / 2 - w], [R - w, (N + S) / 2, -1, 0, (S - N) / 2 - w]]) { kit.material = 'rough'; facade(kit, x, z, nx, nz).panel(-h, h, pond - 0.4, Y - 0.12, -0.03); }
    kit.material = 'stoneOld'; const low = (x: number, z: number) => Math.min(0, ground(x, z)) - 0.5, deep = Y - Math.min(low(L, N), low(R, N), low(L, S), low(R, S));
    slabs(kit, L, -half, N, N + w, Y, deep, 'x', 1.7, detail); slabs(kit, half, R + 0.35, N, N + w, Y, deep, 'x', 1, detail); slabs(kit, L, R + 0.35, S - w, S, Y, deep, 'x', 1.6, detail); slabs(kit, L, L + w, N + w, S - w, Y, deep, 'z', 1.8, detail); slabs(kit, R - w + 0.35, R + 0.35, N + w, S - w, Y, deep, 'z', 1.5, detail);
    if (detail < 2) {
      kit.material = 'stone'; kit.box(0, N + 0.75, pond - 0.1, W - 0.03, 0.5, 0.75); for (const s of [-1, 1]) kit.box(s * 0.42, N + 0.75, W - 0.03, Y + 0.03, 0.09, 0.75); kit.material = 'water'; flat(kit, [-0.33, N, 0.33, N + 1.48], W + 0.03);
      if (!detail) { jet(kit, v3(0, W + 0.02, N + 1.48), v3(0, pond + 0.01, N + 1.68), 0.26, 0.02, 0.05); ripple(kit, v3(0, pond + 0.02, N + 2.1), 0.9); }
    }
  }
  if (year >= 1810 && detail < 2) { const g = facade(kit, -6.4, 1.5, 0.25, 1); tablet(g, 0, 0.52, -0.3, 1.45, 0.16, 11, detail); if (!detail) { kit.material = 'stone'; slab(g, -0.6, 0.6, -0.3, 0.06, -0.08, 0.26); } }
  if (year >= 1890) {
    // to the left the rock is faced with a low wall set with round pebbles, with the plate of the date
    const g = facade(kit, -11.6, 0.5, 0, 1), h = 2.4; kit.material = 'rough'; slab(g, -2.6, 2.6, -0.4, h, -0.6, 0); if (detail === 2) return; kit.material = 'stoneOld'; slab(g, -2.7, 2.7, h, h + 0.14, -0.66, 0.06);
    if (!detail) { kit.material = 'stone'; for (let i = 0; i < 13; i++) for (let j = 0; j < 6; j++) { const u = -2.4 + i * 0.4 + (j % 2) * 0.18, y = 0.1 + j * 0.38; if (u < 2.5 && (Math.abs(u) > 0.85 || y < 0.9 || y > 1.75)) boss(g, u, y, 0.09 + ((i * 7 + j * 3) % 4) * 0.012, 0.05, 6); } tablet(g, 0, 0.72, 1, 1.62, 0.06, 3, detail); }
    kit.material = 'limeAsh'; for (const x of [-16.6, 5.2]) { const b = facade(kit, x, 3.6, 0, 1); slab(b, -0.85, 0.85, 0.38, 0.46, -0.42, 0); slab(b, -0.85, 0.85, 0.62, 0.92, -0.46, -0.41); for (const s of [-1, 1]) { slab(b, s * 0.66 - 0.05, s * 0.66 + 0.05, -0.2, 0.38, -0.4, 0); slab(b, s * 0.66 - 0.04, s * 0.66 + 0.04, 0.38, 0.9, -0.5, -0.45); } }
  }
};

/** A pointed frame with little shafts: a door or a window of the garden ruin. */
function pointed(f: Facade, o: Hole, shafts: number, detail: Detail) {
  const { kit } = f; kit.material = 'stone'; if (detail) { f.surround(o, 0.26, 0.08, 3); return; }
  for (let k = 0; k < shafts; k++) { const e = 0.07 + k * 0.15, r = 0.055; for (const s of [-1, 1]) { const p = f.at(o.u + s * (o.half + e), 0, 0.05 - k * 0.02); kit.material = 'stone'; turned(kit, p.x, p.z, [[0.1, o.y0], [0.1, o.y0 + 0.16], [r * 1.5, o.y0 + 0.22], [r, o.y0 + 0.3], [r, o.spring - 0.26], [r * 1.3, o.spring - 0.23], [r * 2, o.spring - 0.04], [r * 2, o.spring]], 7); } kit.material = k % 2 ? 'stoneOld' : 'stone'; f.surround({ ...o, half: o.half + e - 0.07, rise: o.rise + (e - 0.07) * 1.3, y0: o.spring }, 0.13, 0.12 - k * 0.03, 14); }
}
/**
 * springLoves: the Spring of Loves. `at` is the middle of the terrace before the ruin, the front looks east. size: along the wall with the mine, its depth, its height. From 1326 the mouth of the queen's mine with its
 * rock shelf and channel; from about 1890 the wall with the gothic door and twin window that Miguel Osório Cabral de Castro had built out of old pieces.
 */
const springLoves: Builder = (kit, _, ground, detail, year) => {
  const z0 = -1.6, f = facade(kit, 0, z0, 0, 1), { at } = f;
  // the mine: a low pointed mouth in the rock at the right hand, the water runs from it over a shelf in a carved groove
  const m = facade(kit, 3.6, z0 + 0.5, 0, 1), mouth = hole(0, 0.8, -0.05, 1.35, 0.6);
  kit.material = 'rough'; rock(facade(kit, 6.3, z0 - 0.2, 0, 1), 3.4, -1.3, (u) => 2.7 - u * 0.12 + 0.3 * Math.sin(u * 1.3), detail, 7, 0.7); bank(facade(kit, 6.3, z0 - 0.2, 0, 1), -3.6, 3.4, (u) => 2.5 - u * 0.12, 11, ground, detail);
  if (year < 1890) { const g = facade(kit, -2.3, z0 - 0.6, 0, 1); kit.material = 'rough'; rock(g, 5.2, -1.2, (u) => 2 + u * 0.08 + 0.4 * Math.sin(u + 2), detail, 5, 0.7); bank(g, -5.1, 5.1, (u) => 1.9 + u * 0.08, 10, ground, detail); }
  kit.material = 'rough'; slab(m, -0.95, 0.95, -0.9, 1.8, -0.6, 0.2); if (!detail) { kit.material = 'stoneDark'; slab(m, -0.75, 0.6, 1.8, 2.15, -0.6, 0.1); kit.material = 'stoneOld'; slab(m, -0.3, 0.9, 2.12, 2.4, -0.6, -0.05); } kit.material = 'dark'; m.fill(mouth, 0.215, detail ? 3 : 10);
  if (!detail) { kit.material = 'stone'; m.surround(mouth, 0.14, 0.27, 10); kit.material = 'iron'; for (let k = -2; k <= 2; k++) { const u = k * 0.14, y = 1.35 - Math.abs(k) * 0.14 - 0.03; m.panel(u - 0.012, u + 0.012, -0.05, y, 0.235); } for (const y of [0.3, 0.75]) m.panel(-0.38, 0.38, y - 0.012, y + 0.012, 0.235); }
  const edge = 4.4, low = Math.min(ground(3.6, 5.5), -0.2);
  kit.material = 'stoneOld'; if (detail < 2) { kit.box(2.45, 1.7, low - 0.9, 0.06, 0.85, 2.7); kit.box(4.75, 1.7, low - 0.9, 0.1, 0.85, 2.7); kit.box(3.6, 1.7, low - 0.9, -0.12, 0.32, 2.7); } else kit.box(3.6, 1.7, low - 0.9, 0.06, 2, 2.7);
  kit.material = 'water'; if (detail < 2) { flat(kit, [3.3, -1.05, 3.9, edge], -0.03); }
  if (!detail) { jet(kit, v3(3.6, -0.03, edge), v3(3.6, low + 0.08, edge + 0.3), 0.3, 0.03, 0.05); ripple(kit, v3(3.6, low + 0.09, edge + 0.5), 0.3); }
  if (year < 1890) return;
  // the ruin: rubble and old plaster under ivy, 0.5 m thick; one sees through the door and the window
  const a = -7.4, b = 2.6, H = 4.3, door = hole(1.05, 1.15, 0.32, 3.35, 1.15), twin = hole(-2.75, 1.42, 1.02, 4.1, 1.35), g = facade(kit, 0, z0 - 0.5, 0, -1), line: P2[] = [[a, 4.4], [-6.4, 4.55], [-5.7, 4.95], [-4.4, 5.05], [-3.7, 5.3], [-2.2, 5.2], [-1.5, 4.9], [-0.4, 4.95], [0.5, 4.7], [1.5, 4.75], [b, 4.4]], n = detail ? 3 : 10;
  kit.material = 'limeAsh'; f.wall(a, b, -1.2, H, [twin, door], n, { depth: 0.5, reveal: 'stoneOld' }); kit.material = 'rough'; g.wall(-b, -a, -1.2, H, [{ ...door, u: -door.u }, { ...twin, u: -twin.u }], n, {});
  for (let i = 0; i + 1 < line.length; i++) { const [p, q] = [line[i], line[i + 1]]; kit.material = i % 3 ? 'limeAsh' : 'rough'; kit.quad(at(p[0], H, 0), at(q[0], H, 0), at(q[0], q[1], 0), at(p[0], p[1], 0), f.out); kit.material = 'rough'; kit.quad(at(p[0], H, -0.5), at(q[0], H, -0.5), at(q[0], q[1], -0.5), at(p[0], p[1], -0.5), g.out); kit.quad(at(p[0], p[1], 0), at(q[0], q[1], 0), at(q[0], q[1], -0.5), at(p[0], p[1], -0.5), UP); }
  for (const [u, s] of [[a, -1], [b, 1]]) kit.quad(at(u, -1.2, 0), at(u, 4.4, 0), at(u, 4.4, -0.5), at(u, -1.2, -0.5), v3(s, 0, 0));
  // where the plaster has fallen the rubble shows
  if (!detail) for (const [u, y, r] of [[-0.9, 0.5, 0.55], [-4.9, 1.2, 0.6], [-1.3, 3.7, 0.4], [-5.8, 2.7, 0.5]]) { kit.material = 'rough'; kit.fan(Array.from({ length: 9 }, (_, k) => { const t = k / 9 * Math.PI * 2, q = r * (1 + 0.25 * Math.sin(k * 2.3 + u)); return at(u + Math.cos(t) * q, y + Math.sin(t) * q * 0.7, 0.008); }), f.out); }
  if (detail === 2) return;
  pointed(f, door, 2, detail); pointed(f, twin, 2, detail); kit.material = 'stoneOld'; f.block(door.u - 1, door.u + 1, -0.3, 0.16, -0.5, 0.75); f.block(door.u - 0.8, door.u + 0.8, 0.16, 0.32, -0.5, 0.4); f.block(twin.u - 1, twin.u + 1, 0.88, 1.02, -0.52, 0.16);
  // the twin window: a thin column, two lancets, a four-leaved eye over them
  const d = -0.2, s0 = 3.02; kit.material = 'stone'; { const p = at(twin.u, 0, d); turned(kit, p.x, p.z, [[0.09, 1.02], [0.09, 1.14], [0.045, 1.22], [0.045, s0 - 0.24], [0.1, s0 - 0.04], [0.1, s0]], detail ? 4 : 7); }
  if (!detail) {
    for (const s of [-1, 1]) { const c = twin.u + s * twin.half / 2, r = twin.half / 2; for (let k = 0; k < 7; k++) for (const e of [-1, 1]) { const q = (t: number) => at(c + e * (r - 0.03) * (1 - t * t * 0.55 - t * 0.45), s0 + 0.62 * Math.sin(t * Math.PI / 2) ** 0.92, d); kit.beam(q(k / 7), q((k + 1) / 7), 0.09, 0.12, f.out); } }
    for (let k = 0; k < 16; k++) { const q = (i: number) => { const t = i / 16 * Math.PI * 2, r = 0.2 + 0.055 * Math.cos(4 * t); return at(twin.u + Math.cos(t) * r, 3.62 + Math.sin(t) * r, d); }; kit.beam(q(k), q(k + 1), 0.07, 0.12, f.out); }
    // the iron leaf of the door stands open inwards; the plate with the name
    kit.material = 'iron'; const h = facade(kit, door.u - door.half + 0.03, z0 - 1.06, 1, 0); for (let k = 0; k <= 6; k++) h.panel(-0.54 + k * 0.17, -0.515 + k * 0.17, 0.34, 2.3, 0); for (const y of [0.42, 1.25, 2.2]) h.panel(-0.54, 0.52, y, y + 0.05, 0.005);
    tablet(f, -0.75, 0.42, 1.45, 1.95, 0.05, 3, detail);
  }
  // ivy: tufts over the head of the wall and down its left end
  const ivy: P2[] = [[-7.1, 0.3], [-6.9, 1], [-7.1, 1.7], [-6.6, 2.2], [-7, 2.8], [-6.5, 3.3], [-6.9, 3.9], [-6.1, 3.8], [-6.3, 4.4], [-5.5, 4.4], [-5.8, 4.9], [-4.9, 4.7], [-4.7, 5.1], [-4.1, 4.9], [-3.9, 5.3], [-2.1, 5.1], [-1.6, 4.8], [-1.1, 4.95], [-0.5, 4.7], [-0.3, 4.95], [0.2, 4.6], [0.6, 4.8], [1.9, 4.6], [2.3, 4.2], [2.5, 3.6], [2.2, 3.2], [2.5, 4.5], [-5.9, 0.1], [-5.2, 0], [-6.3, 0.6], [-0.6, -0.05], [-1.5, 0]];
  for (const [i, [u, y]] of ivy.entries()) for (let c = 0; c < (detail ? 1 : 4); c++) { const t0 = i * 1.9 + c * 1.6, r = (detail ? 0.55 : 0.27) + (i * 7 + c * 5) % 4 * 0.04, cu = u + (detail ? 0 : Math.cos(t0) * 0.28), cy = y + (detail ? 0 : Math.sin(t0) * 0.24), e = Array.from({ length: 6 }, (_, j) => { const t = j / 3 * Math.PI, q = r * (j % 2 ? 0.62 : 1.05); return at(cu + Math.cos(t + t0) * q, cy + Math.sin(t + t0) * q, 0.03); }), tip = at(cu, cy - 0.05, 0.12 + c * 0.03); kit.material = (i + c) % 3 ? 'leaf' : 'hedge'; for (let j = 0; j < 6; j++) kit.tri(e[j], e[(j + 1) % 6], tip, f.out); }
};

/** A strip of water between two lips of stone, laid over the ground along a line of world points taken from `at`. */
function runnel(kit: MeshKit, line: readonly P2[], wide: number, lip: number, high: number, level: (x: number, z: number) => number, detail: Detail) {
  // (it lies on the highest ground near by, or the grass would come through its floor on a slope)
  const lie = (x: number, z: number) => Math.max(level(x, z), ...[[0.4, 0], [-0.4, 0], [0, 0.4], [0, -0.4]].map(([a, b]) => level(x + a, z + b)));
  for (let i = 0; i + 1 < line.length; i++) {
    const [p, q] = [line[i], line[i + 1]], len = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(len / [2.4, 6, 30][detail])), sx = -(q[1] - p[1]) / len, sz = (q[0] - p[0]) / len, h = wide / 2, o = h + lip;
    for (let k = 0; k < n; k++) {
      const at = (t: number, e: number, y: number) => { const x = p[0] + (q[0] - p[0]) * t, z = p[1] + (q[1] - p[1]) * t; return v3(x + sx * e, lie(x, z) + y, z + sz * e); }, a = k / n, b = (k + 1) / n, side = v3(sx, 0, sz);
      kit.material = 'water'; kit.quad(at(a, -h, high - 0.12), at(b, -h, high - 0.12), at(b, h, high - 0.12), at(a, h, high - 0.12), UP); if (detail === 2) continue;
      kit.material = 'stoneOld'; for (const s of [-1, 1]) { kit.quad(at(a, s * h, high), at(b, s * h, high), at(b, s * o, high), at(a, s * o, high), UP); kit.quad(at(a, s * o, -0.4), at(b, s * o, -0.4), at(b, s * o, high), at(a, s * o, high), side.clone().multiplyScalar(s)); if (!detail) kit.quad(at(a, s * h, high - 0.2), at(b, s * h, high - 0.2), at(b, s * h, high), at(a, s * h, high), side.clone().multiplyScalar(-s)); }
    }
  }
}
/**
 * queensChannel: the pipe of the queen as it runs open from the two springs through the farm and along the terrace wall towards the convent. `at` is the point where both waters meet, turn 180, so its frame is the
 * world's with x east and z south. From about 1900 square pillars stand along the terrace wall (a postcard); before, the bare wall.
 */
const queensChannel: Builder = (kit, _, ground, detail, year) => {
  // from the tank and the mine to the meeting, on past the field, then along the edge of the terrace, whose wall is two to three metres high
  const field: P2[] = [...(year < 1650 ? [[-19.4, 20.1], [-10, 18]] as P2[] : []), [-2.8, 14.2], [-0.9, 5.8], [0, 0], [1.6, -14], [4, -48], [19, -65], [31.5, -79]], branch: P2[] = [[-17.2, -5.6], [-6, -3.4], [0, 0]], edge: P2[] = [[31.5, -79], [34.5, -100], [36, -122], [35.3, -146], [34.3, -170], [33, -196], [31.3, -218]];
  runnel(kit, field, 0.45, 0.22, 0.2, ground, detail); runnel(kit, branch, 0.45, 0.22, 0.2, ground, detail);
  const back = (x: number, z: number) => ground(x - 2.4, z); runnel(kit, edge, 0.4, 0.28, 0.2, back, detail);
  for (let i = 0; i + 1 < edge.length; i++) for (let k = 0, n = detail === 2 ? 1 : 4; k < n; k++) { const p = (t: number): P2 => [edge[i][0] + (edge[i + 1][0] - edge[i][0]) * t + 0.48, edge[i][1] + (edge[i + 1][1] - edge[i][1]) * t], [a, b] = [p(k / n), p((k + 1) / n)]; kit.material = 'rough'; kit.quad(v3(a[0], ground(a[0] + 1.8, a[1]) - 0.5, a[1]), v3(b[0], ground(b[0] + 1.8, b[1]) - 0.5, b[1]), v3(b[0], back(b[0], b[1]) + 0.2, b[1]), v3(a[0], back(a[0], a[1]) + 0.2, a[1]), v3(1, 0, 0)); }
  if (year < 1900 || year >= 1990 || detail === 2) return;
  for (let k = 0; k < 13; k++) { const z = -86 - k * 8.4, i = edge.findIndex((_, j) => j + 1 < edge.length && z <= edge[j][1] && z >= edge[j + 1][1]), [p, q] = [edge[i], edge[i + 1]], x = p[0] + (q[0] - p[0]) * (z - p[1]) / (q[1] - p[1]) - 0.75, y = back(x + 0.75, z); kit.material = 'limeCream'; kit.box(x, z, y - 0.3, y + 2.1, 0.24, 0.24); if (!detail) { kit.material = 'stoneOld'; kit.box(x, z, y + 2.1, y + 2.2, 0.31, 0.31); } }
};

/** A gatepost of the stone gate: a plain body, before it on the inner side a pilaster in courses, a heavy cap and an urn with ribs, a broad rim and a lid. `f` is its face, `e` the side of the opening. */
function gatepost(f: Facade, e: number, foot: number, detail: Detail) {
  const { kit } = f, b = (a: number, c: number, y0: number, y1: number, d0: number, d1: number) => slab(f, Math.min(a * e, c * e), Math.max(a * e, c * e), y0, y1, d0, d1);
  kit.material = 'limeCream'; b(-0.46, 0.46, foot, 3.75, -0.5, 0); kit.material = 'stone'; b(-0.02, 0.44, 0.95, 3.75, -0.02, 0.17);
  if (detail === 2) { kit.material = 'stoneOld'; b(-0.55, 0.6, 3.75, 4.1, -0.6, 0.36); turned(kit, f.at(0.15 * e, 0, -0.12).x, f.at(0.15 * e, 0, -0.12).z, [[0.17, 4.1], [0.3, 4.95], [0, 5.3]], 5); return; }
  b(-0.08, 0.5, foot, 0.95, 0, 0.24); b(-0.05, 0.47, 0.95, 1.03, 0, 0.2); b(-0.5, -0.08, foot, 0.72, 0, 0.06);
  b(-0.05, 0.47, 3.16, 3.21, 0, 0.2); b(-0.09, 0.51, 3.3, 3.4, 0, 0.25); b(-0.06, 0.48, 3.24, 3.3, 0, 0.21); b(-0.05, 0.47, 3.54, 3.58, 0, 0.2);
  b(-0.2, 0.54, 3.68, 3.76, -0.56, 0.27); kit.material = 'limeCream'; b(-0.52, 0.58, 3.76, 3.87, -0.6, 0.33); kit.material = 'stoneOld'; b(-0.55, 0.62, 3.87, 3.97, -0.64, 0.38); b(-0.6, 0.67, 3.97, 4.1, -0.69, 0.43);
  if (!detail) { kit.material = 'stoneDark'; for (let y = 1.31; y < 3.1; y += 0.265) b(-0.022, 0.442, y, y + 0.012, 0.1, 0.173); }
  urn(kit, f.at(0.15 * e, 0, -0.12), 4.1, 1, detail);
}
/** The urn on a pier: a square foot, a ribbed bowl, a flaring neck with a broad rim, a lid like a bell with a knob. `k` its size, 1 for 1.2 m. */
function urn(kit: MeshKit, at: { x: number; z: number }, y: number, k: number, detail: Detail) {
  const { x, z } = at, n = detail ? 6 : 14, ring = (all: P2[]) => turned(kit, x, z, all.map(([r, h]) => [r * k, y + h * k]), n);
  kit.material = 'stoneOld'; kit.box(x, z, y, y + 0.24 * k, 0.19 * k, 0.19 * k); kit.material = 'stone'; ring([[0.13, 0.24], [0.07, 0.31], [0.08, 0.36], [0.17, 0.42], [0.21, 0.52], [0.17, 0.61], [0.12, 0.64]]);
  if (!detail) for (let i = 0; i < 10; i++) { const t = i / 10 * Math.PI * 2; turned(kit, x + Math.cos(t) * 0.155 * k, z + Math.sin(t) * 0.155 * k, [[0.02 * k, y + 0.37 * k], [0.06 * k, y + 0.47 * k], [0.062 * k, y + 0.56 * k], [0.02 * k, y + 0.63 * k]], 5); }
  kit.material = 'stoneOld'; ring([[0.12, 0.64], [0.15, 0.72], [0.28, 0.84], [0.31, 0.88], [0.3, 0.92], [0.17, 0.95], [0.15, 1.04], [0.09, 1.1], [0.04, 1.12], [0.075, 1.17], [0.06, 1.24], [0, 1.27]]);
}
/** A coil of iron: from the point (u, y) outwards, `turns` times round, its mouth at the angle `from`. */
function coil(f: Facade, u: number, y: number, r: number, from: number, turns: number, t = 0.022, n = 14) {
  const q = (i: number) => { const a = from + i / n * turns * Math.PI * 2, R = r * (1 - 0.82 * i / n); return f.at(u + Math.cos(a) * R, y + Math.sin(a) * R, 0); };
  for (let i = 0; i < n; i++) f.kit.beam(q(i), q(i + 1), t, t, f.out);
}
/** A leaf of the gate of 1886, 1.35 m broad: below the lock rail thick with scrolls, above it upright bars and a band of scrolls. u runs from its hinge, `s` which way. */
function leaf(f: Facade, s: number, detail: Detail) {
  const { kit } = f, W = 1.35, bar = (a: number, b: number, y0: number, y1: number, d = 0.02) => slab(f, Math.min(a * s, b * s), Math.max(a * s, b * s), y0, y1, -d, d); kit.material = 'iron';
  for (const u of [0, W - 0.06]) bar(u, u + 0.06, 0.1, 3.88, 0.025); for (const y of [0.1, 1.8, 1.94, 2.86, 3.12, 3.82]) bar(0, W, y, y + 0.05);
  for (let k = 1; k < 8; k++) if (!detail || k % 2) bar(k * W / 8 - 0.012, k * W / 8 + 0.012, detail ? 0.1 : 1.94, 3.82, 0.012);
  if (detail) return;
  for (let k = 0; k < 7; k++) coil(f, s * (0.16 + k * 0.17), 3.02, 0.075, k % 2 ? 0 : Math.PI, k % 2 ? 1 : -1, 0.016, 7);
  for (let y = 0.36, k = 0; y < 1.8; y += 0.37, k++) for (const [u, d] of [[0.34, 1], [1, -1]]) { coil(f, s * u, y, 0.19, k % 2 ? 0.6 : -0.6, d * 1.5, 0.02, 11); coil(f, s * (u + d * 0.2), y + 0.17, 0.09, Math.PI, -d, 0.016, 7); }
  for (let k = 1; k < 8; k++) for (const e of [-1, 1]) { const y = k % 2 ? 2.35 : 2.6, u = s * (k * W / 8); kit.beam(f.at(u, y - 0.1, 0), f.at(u + e * 0.05, y, 0), 0.018, 0.018, f.out); kit.beam(f.at(u + e * 0.05, y, 0), f.at(u + e * 0.035, y + 0.13, 0), 0.024, 0.024, f.out); }
}
/** The crest of iron over the opening: a beam from cap to cap, on it a hoop of scrolls with the year 1886, above it the arms under a crown. */
function crest(kit: MeshKit, detail: Detail) {
  const f = facade(kit, 0, -0.1, 0, 1), line = (all: P2[], t = 0.03) => { for (let i = 1; i < all.length; i++) kit.beam(f.at(...all[i - 1], 0), f.at(...all[i], 0), t, t, f.out); }; kit.material = 'iron';
  slab(f, -1.45, 1.45, 4, 4.07, -0.05, 0.05); slab(f, -1.45, 1.45, 4.07, 4.1, -0.07, 0.07);
  const hoop = (s: number): P2[] => [[1.22, 4.12], [1.02, 4.22], [0.88, 4.42], [0.74, 4.66], [0.56, 4.8], [0.38, 4.85], [0.24, 4.93], [0, 4.97]].map(([u, y]) => [u * s, y] as const);
  for (const s of [-1, 1]) { line(hoop(s), 0.035); line([[0.6 * s, 4.8], [0.9 * s, 4.6], [1.6 * s, 4.16]], 0.025); }
  slab(f, -0.15, 0.15, 5.02, 5.34, -0.03, 0.03);
  if (detail) return;
  for (const s of [-1, 1]) {
    coil(f, 1.1 * s, 4.24, 0.13, Math.PI / 2, s * 2, 0.026, 18); coil(f, 0.62 * s, 4.26, 0.14, 0, s * 1.6); coil(f, 0.16 * s, 4.78, 0.11, Math.PI / 2, -s * 1.6); coil(f, 0.44 * s, 4.68, 0.1, Math.PI / 2, s * 1.4); coil(f, 0.4 * s, 4.44, 0.12, 0, -s * 1.5); coil(f, 0.13 * s, 4.48, 0.09, 0, s * 1.4); coil(f, 0.12 * s, 4.3, 0.07, 0, -s * 1.3, 0.018, 10); coil(f, 0.36 * s, 4.2, 0.05, 0, s, 0.018, 8);
    line([[0.86 * s, 4.14], [0.76 * s, 4.34], [0.7 * s, 4.58], [0.58 * s, 4.74]], 0.018); line([[0.52 * s, 4.12], [0.44 * s, 4.3], [0.26 * s, 4.38], [0.28 * s, 4.6], [0.04 * s, 4.74]], 0.02); line([[0.02 * s, 4.95], [0.02 * s, 4.62], [0.06 * s, 4.45], [0, 4.3]], 0.016);
    coil(f, 0.22 * s, 5.2, 0.07, 0, s * 1.3, 0.024, 8); coil(f, 0.24 * s, 5.06, 0.06, 0, -s * 1.2, 0.024, 8); line([[0.16 * s, 5.3], [0.22 * s, 5.34], [0.18 * s, 5.4]], 0.024);
  }
  boss(f, 0, 5.02, 0.15, 0.03, 8, -0.03); kit.material = 'stoneDark'; slab(f, -0.008, 0.008, 5.18, 5.34, 0.03, 0.036); slab(f, -0.15, 0.15, 5.17, 5.185, 0.03, 0.036); for (let k = 0; k < 9; k++) { const u = (k % 3 - 1) * 0.08, y = 4.98 + Math.floor(k / 3) * 0.06; slab(f, u - 0.015, u + 0.015, y, y + 0.03, 0.03, 0.036); } kit.material = 'iron';
  slab(f, -0.13, 0.13, 5.4, 5.45, -0.04, 0.04); for (const u of [-0.18, -0.09, 0, 0.09, 0.18]) { kit.beam(f.at(u * 0.65, 5.45, 0), f.at(u, 5.57, 0), 0.022, 0.022, f.out); slab(f, u - 0.018, u + 0.018, 5.56, 5.6, -0.02, 0.02); }
  // the year, in a flat ring over the beam
  line([[-0.26, 4.13], [-0.3, 4.18], [-0.26, 4.24], [0.26, 4.24], [0.3, 4.18], [0.26, 4.13]], 0.014);
  const P: P2[] = [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]], eight = [[0, 1], [1, 3], [3, 5], [5, 4], [4, 2], [2, 0], [2, 3]], six = [[0, 1], [1, 3], [3, 2], [2, 0], [2, 4], [4, 5]];
  ([[[1, 5], [4, 5]], eight, eight, six] as number[][][]).forEach((all, k) => { for (const [a, b] of all) { const q = (i: number) => f.at(-0.215 + k * 0.125 + P[i][0] * 0.05, 4.145 + P[i][1] * 0.038, 0.01); kit.beam(q(a), q(b), 0.014, 0.014, f.out, [true, true]); } });
}
/** Pointed bars on two rails, from a to b. */
function railing(kit: MeshKit, a: P2, b: P2, y0: number, tall: (t: number) => number, detail: Detail, gap = 0.15) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(len / (detail ? 0.6 : gap))), p = (t: number, h: number) => v3(a[0] + (b[0] - a[0]) * t, y0 + h, a[1] + (b[1] - a[1]) * t), o = v3(b[1] - a[1], 0, a[0] - b[0]).normalize(); kit.material = 'iron';
  for (const h of [0.08, 1]) for (let k = 0, m = h < 1 || detail ? 1 : 6; k < m; k++) kit.beam(p(k / m, h < 1 ? h : tall(k / m) - 0.14), p((k + 1) / m, h < 1 ? h : tall((k + 1) / m) - 0.14), 0.04, 0.02, o);
  for (let k = 0; k <= n; k++) { const t = k / n; kit.beam(p(t, 0.02), p(t, tall(t)), 0.022, 0.022, o); if (!detail) kit.beam(p(t, tall(t) - 0.02), p(t, tall(t) + 0.08), 0.034, 0.034, o); }
}
/**
 * tearsGate: the gate on the road, with the year 1886 in its iron, and the straight drive from it to the house between clipped hedges. `at` is its middle, the front looks to the road. size: across the walls, the length of the drive, up to the crown.
 *   KNOWN: a photograph of 27 July 2025 (Threeohsix, Wikimedia Commons), its camera found by the drive and the eye's height; the urns come out as high as in the laser survey: good to 0.2 m.
 *   GUESSED: the walls beyond the two outer piers; that the low walls of the drive are as old as the gate; since when the railings and the low inner gate stand (drawn from the hotel of 1995 on).
 */
const tearsGate: Builder = (kit, it, ground, detail, year) => {
  const long = it.size[1], now = year >= 1995; paved(kit, [-2.13, -long, 2.13, 2.6], ground, now ? 'setts' : 'gravel', detail, { over: 0.12, step: 2.2 });
  if (detail < 2) for (const s of [-1, 1]) for (let z = -10; z > 26 - long; z -= 6) { const y = [ground(s * 2.8, z), ground(s * 2.8, z - 6)]; kit.material = 'hedge'; const p = (e: number, k: number, h: number) => v3(s * (2.8 + e), y[k] + h, z - 6 * k), H = now ? 1 : 1.7; for (const [e, w] of [[-0.45, -s], [0.45, s]]) kit.quad(p(e, 0, -0.4), p(e, 1, -0.4), p(e * 0.85, 1, H), p(e * 0.85, 0, H), v3(w, 0, 0)); kit.quad(p(-0.38, 0, H), p(0.38, 0, H), p(0.38, 1, H), p(-0.38, 1, H), UP); if (z === -10) kit.quad(p(-0.45, 0, -0.4), p(0.45, 0, -0.4), p(0.38, 0, H), p(-0.38, 0, H), v3(0, 0, 1)); }
  const foot = Math.min(ground(-8, 3), ground(8, 3), ground(0, 0), ground(8, -1), ground(-8, -1), 0) - 0.5, turn = 0.2;
  for (const s of [-1, 1]) {
    const f = facade(kit, s * 1.8, 0, -s * Math.sin(turn), Math.cos(turn)); gatepost(f, -s, foot, detail);
    // the wing: a short wall, hollow towards the road, that comes forward to the outer pier and falls from 3.4 to 2.45 m
    const n = detail === 2 ? 1 : detail ? 3 : 8, a0 = f.at(s * 0.46, 0, -0.03), at: { x: number; z: number; a: number }[] = [{ x: a0.x, z: a0.z, a: 0.45 }]; for (let k = 0; k < n; k++) { const a = 0.45 + 0.85 * (k + 0.5) / n, l = 1.15 / n, q = at[k]; at.push({ x: q.x + s * Math.cos(a) * l, z: q.z + Math.sin(a) * l, a: 0.45 + 0.85 * (k + 1) / n }); }
    const high = (k: number) => 2.45 + 0.95 * (1 - k / n) ** 2, q = (k: number, y: number, d: number) => { const c = at[k]; return v3(c.x - s * Math.sin(c.a) * d, y, c.z + Math.cos(c.a) * d); }, face = (k: number, y0: number, y1: number, y2: number, d: number) => kit.quad(q(k, y0, d), q(k + 1, y0, d), q(k + 1, y1, d), q(k, y2, d), v3(-s * Math.sin(at[k].a), 0, Math.cos(at[k].a)));
    for (let k = 0; k < n; k++) {
      kit.material = 'limeCream'; face(k, foot, high(k + 1), high(k), 0); kit.quad(q(k, foot, -0.36), q(k + 1, foot, -0.36), q(k + 1, high(k + 1), -0.36), q(k, high(k), -0.36), v3(s * Math.sin(at[k].a), 0, -Math.cos(at[k].a)));
      kit.material = 'stoneOld'; kit.quad(q(k, high(k), 0), q(k + 1, high(k + 1), 0), q(k + 1, high(k + 1), -0.36), q(k, high(k), -0.36), UP);
      if (detail === 2) continue; kit.material = 'stone'; face(k, foot, 0.72, 0.72, 0.06); kit.quad(q(k, 0.72, 0.06), q(k + 1, 0.72, 0.06), q(k + 1, 0.72, 0), q(k, 0.72, 0), UP);
      // the moulded edge of its panel, with corners cut in
      if (!detail && k && k < n - 1) for (const e of [0, 0.05]) { const lo = (i: number) => (i === 1 || i === n - 1 ? 1.05 : 0.93) + e, hi = (i: number) => high(i) - (i === 1 || i === n - 1 ? 0.42 : 0.28) - e; kit.beam(q(k, lo(k), 0.008), q(k + 1, lo(k + 1), 0.008), 0.03, 0.016, q(k, 0, 1).sub(q(k, 0, 0))); kit.beam(q(k, hi(k), 0.008), q(k + 1, hi(k + 1), 0.008), 0.03, 0.016, q(k, 0, 1).sub(q(k, 0, 0))); if (k === 1) kit.beam(q(1, lo(1), 0.008), q(1, hi(1), 0.008), 0.03, 0.016, q(1, 0, 1).sub(q(1, 0, 0))); if (k === n - 2) kit.beam(q(k + 1, lo(k + 1), 0.008), q(k + 1, hi(k + 1), 0.008), 0.03, 0.016, q(k, 0, 1).sub(q(k, 0, 0))); }
    }
    if (!detail) { const c = q(4, 0, 0.03), w = facade(kit, c.x, c.z, -s * Math.sin(at[4].a), Math.cos(at[4].a)); if (s < 0) { kit.material = 'azulejo'; w.block(-0.28, 0.28, 1.72, 2.04, -0.03, 0.02); kit.material = 'white'; w.panel(-0.24, 0.24, 1.76, 2, 0.024); kit.material = 'azulejo'; for (const [y, b] of [[1.93, 0.13], [1.87, 0.06], [1.8, 0.19]]) w.panel(-b, b, y - 0.014, y + 0.014, 0.027); } else if (now) { kit.material = 'dark'; w.block(-0.27, 0.27, 1.62, 2, -0.03, 0.02); kit.material = 'white'; for (const e of [-1, 1]) w.panel(e * 0.035 - 0.008, e * 0.035 + 0.008, 1.84, 1.93, 0.024); w.panel(-0.17, 0.17, 1.76, 1.775, 0.024); } }
    // the outer pier with a smaller urn, and beyond it the wall of the estate
    const e = q(n, 0, 0), o = facade(kit, e.x + s * 0.13, e.z + 0.2, -s * Math.sin(0.8), Math.cos(0.8)); kit.material = 'stone'; slab(o, -0.26, 0.26, foot, 2.45, -0.46, 0.06);
    if (detail < 2) { slab(o, -0.31, 0.31, foot, 0.72, -0.5, 0.11); slab(o, -0.3, 0.3, 2.16, 2.24, -0.5, 0.1); kit.material = 'stoneOld'; slab(o, -0.34, 0.34, 2.45, 2.58, -0.54, 0.15); if (!detail) { kit.material = 'stoneDark'; for (let y = 0.98; y < 2.1; y += 0.225) slab(o, -0.262, 0.262, y, y + 0.012, 0, 0.063); } } const c = o.at(0, 0, -0.2); urn(kit, c, 2.58, 0.88, detail === 2 ? 1 : detail);
    const a = o.at(s * 0.2, 0, -0.2), b = v3(s * 8.6, 0, 3.6), g = v3(-(b.z - a.z) * s, 0, Math.abs(b.x - a.x)).normalize().multiplyScalar(0.18), at2 = (p: typeof a, y: number, d: number) => p.clone().addScaledVector(g, d).setY(y); kit.material = 'limeCream'; for (const d of [1, -1]) kit.quad(at2(a, foot, d), at2(b, foot, d), at2(b, 2.15, d), at2(a, 2.15, d), g.clone().multiplyScalar(d)); kit.quad(at2(b, foot, 1), at2(b, foot, -1), at2(b, 2.15, -1), at2(b, 2.15, 1), v3(s, 0, 0)); kit.material = 'stoneOld'; kit.beam(at2(a, 2.2, 0), at2(b, 2.2, 0), 0.48, 0.12, UP, [true, true]);
    if (detail < 2) leaf(facade(kit, s * 1.86, -0.55, -s, 0), -s, detail);
    // the low wall along the drive
    const z1 = -9.2, w0 = -0.5; kit.material = 'white'; const lw = facade(kit, s * 2.13, (w0 + z1) / 2, -s, 0), hw = (w0 - z1) / 2; lw.block(-hw, hw, foot, 0.56, -0.34, 0); kit.material = 'stoneOld'; lw.block(-hw, hw, 0.56, 0.68, -0.4, 0.05);
    if (now && detail < 2) { railing(kit, [s * 2.3, w0 - 0.2], [s * 2.3, z1 + 0.3], 0.68, () => 1.15, detail); kit.material = 'white'; kit.box(s * 2.24, z1, foot, 2.02, 0.2, 0.2); }
  }
  if (detail === 2) return;
  crest(kit, detail); if (now) for (const s of [-1, 1]) railing(kit, [s * 2.02, -9.2], [s * 0.03, -9.2], 0.1, (t) => 1.75 + 0.35 * t * t, detail, 0.13);
};

/** roundPool: the pool of the garden restored in 2006-2008 to the design of Cristina Castel-Branco. size: across, across, the rim. Round it stand bent benches of stone. */
const roundPool: Builder = (kit, it, ground, detail) => {
  const R = it.size[0] / 2, n = detail === 2 ? 12 : detail ? 24 : 56, p = (k: number, r: number, y: number) => { const t = k / n * Math.PI * 2; return v3(Math.cos(t) * r, y, Math.sin(t) * r); };
  kit.material = 'water'; kit.fan(Array.from({ length: n }, (_, k) => p(k, R - 0.7, 0.22)), UP);
  kit.material = 'stone'; for (let k = 0; k < n; k++) { const o = p(k + 0.5, 1, 0); kit.quad(p(k, R - 0.7, 0.42), p(k + 1, R - 0.7, 0.42), p(k + 1, R, 0.42), p(k, R, 0.42), UP); kit.quad(p(k, R, -0.8), p(k + 1, R, -0.8), p(k + 1, R, 0.42), p(k, R, 0.42), o); if (detail < 2) kit.quad(p(k, R - 0.7, 0), p(k + 1, R - 0.7, 0), p(k + 1, R - 0.7, 0.42), p(k, R - 0.7, 0.42), o.clone().negate()); }
  if (detail === 2) return;
  for (const c of [0.2, 0.7]) { const m = detail ? 3 : 8, r = R + 4.6; for (let k = 0; k < m; k++) { const q = (i: number, e: number, y: number) => { const t = (c + (i / m - 0.5) * 0.2) * Math.PI * 2, x = Math.cos(t) * (r + e), z = Math.sin(t) * (r + e); return v3(x, y, z); }, g = ground(q(k + 0.5, 0, 0).x, q(k + 0.5, 0, 0).z), o = q(k + 0.5, 0, 0).normalize(); kit.quad(q(k, 0, g + 0.45), q(k + 1, 0, g + 0.45), q(k + 1, 0.55, g + 0.45), q(k, 0.55, g + 0.45), UP); kit.quad(q(k, 0, g - 0.4), q(k + 1, 0, g - 0.4), q(k + 1, 0, g + 0.45), q(k, 0, g + 0.45), o.clone().negate()); kit.quad(q(k, 0.55, g - 0.4), q(k + 1, 0.55, g - 0.4), q(k + 1, 0.55, g + 0.45), q(k, 0.55, g + 0.45), o); } }
};

export const LAGRIMAS_SPRING: Record<string, Builder> = { springTears, springLoves, queensChannel, tearsGate, roundPool };
