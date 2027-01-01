import type { Builder } from '../build.ts';
import { band, drawnIn, sheet, wound, type P2 } from './eastParts.ts';
import { boxFaces, facade, footOf, front, v3, window, type Skin } from './modernParts.ts';
import { pequenitosCoimbra } from './pequenitosCoimbra.ts';
import { pequenitosPatio } from './pequenitosPatio.ts';
import { pequenitosEast } from './pequenitosEast.ts';
import { pequenitosEstremadura } from './pequenitosEstremadura.ts';
import { group, slit, STONE, thick, UP, WHITE } from './pequenitosParts.ts';

/*
 * Portugal dos Pequenitos, the park of small houses opened in 1940: the four groups that the map of plots lacks (ticket 359). Everything is drawn in one frame of
 * the park, u along the ponds to the east, v to the south, metres from (-740, 756), heights over its paths at 21.6 m. Plans and heights: single returns of the laser of 2024, 3 to 4 to the
 * square metre. Names: the plan of the Metropolitan Section by Cassiano Branco, 1944 (gaps1-657), which lies on the laser survey within a metre. Openings without a photograph are GUESSED
 * (dossiers/today/portugal-dos-pequenitos).
 */
/** Douro and Trás-os-Montes along the west side: the tall tower with a clock (by its place and outline the Clérigos of Porto), two lower towers, the hall with a hollow keep. The flat roofs are later covers. */
const pequenitosDouro: Builder = (kit, it, ground, detail) => {
  const g = group(kit, detail, footOf(ground, [-it.size[0] / 2, -it.size[1], it.size[0] / 2, 0]), -18.4, 57.6), low = slit(0.5, 1.1, 0.3), high = slit(3.3, 0.9), roof = 'gravel';
  g.block([-27.2, 13.8, -20, 26.2], 5.4, WHITE, { e: [low, high].map(q => ({ ...q, only: (i: number, n: number) => i > 0 && i < n - 1 })) }, roof, 2.5); g.merlons([-27.2, 13.8, -20, 26.2], 5.4, 0.45, 'en'); // between its two towers; the laser finds its edge 0.5-1 m over the flat roof
  g.block([-27.4, 26.2, -22.3, 28], 5.4, WHITE, {}, roof); g.block([-27.8, 28, -22.6, 34.2], 3.85, WHITE, { e: [{ ...low, only: (i: number, n: number) => i < n - 1 }] }, roof, 1.6);
  // the tall tower: a plain foot, a broad cornice, the bells, the clocks, a small dome; its outline by the laser survey, no photograph
  const [u, v, half] = [-22.5, 19.8, 1.05]; g.block([u - half, v - half, u + half, v + half], 7.9, WHITE, Object.fromEntries(['s', 'e', 'n', 'w'].map(s => [s, [5.75, 6.45, 7.15].map(y => window(y, 0.36, 0.14, { frame: 0.06, bars: [2, 2] }))])), null, 3);
  g.block([u - half - 0.22, v - half - 0.22, u + half + 0.22, v + half + 0.22], 8.2, { ...WHITE, wall: 'stone' }, {}, 'stone', 2, 7.9);
  g.block([u - 0.9, v - 0.9, u + 0.9, v + 0.9], 10.3, WHITE, Object.fromEntries(['s', 'e', 'n', 'w'].map(s => [s, [window(8.6, 1.05, 0.27, { rise: 0.27, frame: 0.08, back: 'dark' })]])), null, 2, 8.2);
  g.block([u - 1.18, v - 1.18, u + 1.18, v + 1.18], 10.6, { ...WHITE, wall: 'stone' }, {}, 'stone', 2, 10.3); g.block([u - 0.8, v - 0.8, u + 0.8, v + 0.8], 12.3, WHITE, {}, 'white', 2, 10.6);
  if (detail < 2) for (const { f } of boxFaces(kit, ...g.to([u - 0.8, v - 0.8, u + 0.8, v + 0.8]))) { kit.material = 'stone'; f.fill({ u: 0, half: 0.52, y0: 11.45, spring: 11.45, rise: 0.52 }, 0.05, 12); f.fill({ u: 0, half: 0.4, y0: 11.45, spring: 11.45, rise: 0.4 }, 0.08, 12); }
  g.round(u, v, [[0.8, 12.3], [0.8, 12.7], [0.74, 13.4], [0.5, 14.1], [0.12, 14.5], [0.08, 15.2], [0, 15.4]], 'stone');
  // the lower towers of the front
  for (const [a, b, h, t] of [[-20.55, 15.2, 1.35, 7.6], [-20.2, 24.2, 1.2, 7.4]] as const) {
    g.block([a - h, b - h, a + h, b + h], t, STONE, { e: [slit(1, 1), slit(5.6, 0.8, 0.3, { back: 'dark' })], n: [slit(5.6, 0.8, 0.3, { back: 'dark' })], s: [slit(5.6, 0.8, 0.3, { back: 'dark' })] }, 'stone', 1.3); g.merlons([a - h, b - h, a + h, b + h], t, 0.35);
    if (b < 20) continue;
    g.block([a - 0.65, b - 0.65, a + 0.65, b + 0.65], t + 0.9, STONE, { e: [slit(t + 0.3, 0.35, 0.16, { back: 'dark' })] }, 'stone', 1.3, t);
    g.round(a, b, [[0.6, t + 0.9], [0.5, t + 1.3], [0.1, t + 1.7], [0, t + 2.1]], 'stone');
  }
  g.round(-24.5, 25.8, [[1.35, 5.3], [1.35, 7.2], [1.45, 7.4], [0.9, 7.45], [0.9, 8.5], [0.6, 9.1], [0.1, 9.4], [0, 9.9]], 'stone');
  // the hollow keep, set at 45 degrees like the front before it: four walls to 10.6 m round a floor at 5.4 m
  { const [a, b] = [-20.45 + 18.4, 39.1 - 57.6], h = 1.33, t = 0.35, q = Math.SQRT1_2;
    for (const [nx, nz] of [[q, q], [q, -q], [-q, -q], [-q, q]]) {
      const f = facade(kit, a + nx * h, b + nz * h, nx, nz), i = h - t, back = f.out.clone().negate();
      front(f, -h, h, 5.3, 10.6, [slit(7.4, 1.1, 0.26, { back: 'dark' })], STONE, detail, { n: 1, cellar: false, far: 0, inset: 0.14 });
      kit.material = 'stoneOld'; kit.quad(f.at(-i, 5.3, -t), f.at(i, 5.3, -t), f.at(i, 10.6, -t), f.at(-i, 10.6, -t), back); kit.quad(f.at(-h, 10.6, 0), f.at(h, 10.6, 0), f.at(i, 10.6, -t), f.at(-i, 10.6, -t), UP);
      if (detail < 2) { kit.material = 'stone'; for (const m of [-1.1, -0.37, 0.37, 1.1]) thick(f, m - 0.18, m + 0.18, 10.58, 11.2, -0.22, 0); }
    } }
  // the high front of the hall and the parapet that leaves it to the north-west
  for (const [p0, p1, deep, top] of [[[-15.5, 40.3], [-21.4, 34.2], 1.2, 7.4], [[-22.2, 35.7], [-28.2, 39.4], 0.35, 6.2]] as const) {
    const [ax, az, bx, bz] = [p0[0] + 18.4, p0[1] - 57.6, p1[0] + 18.4, p1[1] - 57.6], l = Math.hypot(bx - ax, bz - az), f = facade(kit, (ax + bx) / 2, (az + bz) / 2, -(bz - az) / l, (bx - ax) / l), high = deep > 1;
    kit.material = 'stoneOld'; thick(f, -l / 2, l / 2, 5.3, top, -deep, 0);
    if (high && detail < 2) { kit.material = 'stone'; for (let i = 0; i < 9; i++) for (const d of [0, -deep + 0.24]) { const m = -l / 2 + 0.25 + (l - 0.5) * i / 8; thick(f, m - 0.2, m + 0.2, top - 0.02, top + (i % 4 ? 0.6 : 1.2), d - 0.24, d); } }
  }
  // the hall behind it: a skew front to the north-east; the lower ranges to the south
  { const P = ([[-28.3, 34.2], [-28.3, 44.4], [-15, 44.4], [-15, 38], [-19.6, 34], [-22, 33]] as const).map(([a, b]) => [a + 18.4, b - 57.6] as const), top = 5.4;
    P.forEach((p, i) => { const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / l, nz = (q[0] - p[0]) / l, f = facade(kit, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, nx, nz);
      front(f, -l / 2, l / 2, -1.2, top, i === 0 || i === 4 ? [] : [low, high], WHITE, detail, { step: 2.4, cellar: false, far: 2, inset: 0.14 }); });
    kit.material = roof; const c = v3(-24 + 18.4, top, 40 - 57.6); P.forEach((p, i) => { const q = P[(i + 1) % P.length]; kit.tri(c, v3(p[0], top, p[1]), v3(q[0], top, q[1]), UP); }); }
  g.block([-15, 39.4, -12.2, 44.4], 4.1, WHITE, { s: [low] }, roof); g.lean([-12.2, 40.3, -6.8, 44.5], 2.7, 6.4, 'n', WHITE, [window(0.6, 1, 0.3, { frame: 0.08 })]);
  g.block([-30.4, 44.4, -26.2, 57.6], 5, WHITE, { e: [low, high] }, roof, 2.6);
};

/** Two halls under one slope each at the north-west, by the trees. */
const pequenitosHalls: Builder = (kit, it, ground, detail) => {
  const g = group(kit, detail, footOf(ground, [-it.size[0] / 2, -it.size[1], it.size[0] / 2, 0]), -18, -40.2), skin: Skin = { wall: 'white', trim: 'white', roof: 'lead' }, rows = [window(0.8, 1.6, 0.45, { frame: 0 })];
  g.lean([-22.6, -50, -13.4, -45.1], 6.35, 7.65, 'e', skin, rows); g.lean([-21.2, -45.1, -14.9, -40.2], 4.85, 5.75, 'e', skin, rows);
};

/**
 * The two ponds round the island pavilions, blue on the air photograph of 2025 and without a return on the laser survey. Their floors lie under the paths; the land of the town is not cut
 * for them, so the water stands a hand over it behind a low kerb.
 */
const PONDS: Record<string, { at: P2; ring: P2[] }> = {
  west: { at: [-12, -10.6], ring: [[-6.5, -20.8], [-2.9, -21.2], [-3.4, -23.6], [-6, -26.5], [-17, -26.5], [-20.8, -24.4], [-21.9, -21.5], [-21.8, -16.7], [-20, -14.5], [-17, -10.6], [-5.5, -10.7], [-2.2, -12.3], [-2.6, -16], [-6.2, -16], [-6.4, -13.6], [-17.3, -13.6], [-19.2, -16], [-19.4, -20.5], [-16.5, -23], [-7.6, -23.2]] },
  east: { at: [14.8, -10.5], ring: [[5.7, -21.6], [6.2, -23.5], [9, -25.2], [8.5, -27.6], [15, -28.4], [24, -28], [24, -10.5], [20, -10.8], [18.3, -12.4], [9, -12], [7.4, -11.6], [5.6, -13.5], [7.3, -15.7], [8.5, -15.5], [9, -13.6], [21.5, -13.8], [21.9, -25.4], [10.5, -25.5], [8.3, -21.4]] },
};
const pequenitosPond: Builder = (kit, it, ground) => {
  const { at, ring } = PONDS[it.look?.part === 'east' ? 'east' : 'west'], r = wound(ring.map(([u, v]): P2 => [u - at[0], v - at[1]])), inner = drawnIn(r, 0.22), foot = footOf(ground, [-it.size[0] / 2, -it.size[1], it.size[0] / 2, 0]);
  kit.material = 'stone'; band(kit, r, foot, 0.26, false, true); band(kit, inner, 0.1, 0.26, true, true);
  r.forEach((p, i) => { const j = (i + 1) % r.length, q = r[j], a = inner[i], b = inner[j]; kit.quad(v3(p[0], 0.26, p[1]), v3(q[0], 0.26, q[1]), v3(b[0], 0.26, b[1]), v3(a[0], 0.26, a[1]), UP); });
  kit.material = 'water'; sheet(kit, inner, 0.14);
};

export const PEQUENITOS_KINDS: Record<string, Builder> = { pequenitosEstremadura, pequenitosDouro, pequenitosHalls, pequenitosCoimbra, pequenitosPatio, pequenitosEast, pequenitosPond };
