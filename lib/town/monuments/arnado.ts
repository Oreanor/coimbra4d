import type { Builder } from '../build.ts';
import { boxFaces, domeProfile, facade, latin, turned, v3, type Detail, type Facade, type MeshKit } from './medievalKit.ts';
import { shaped } from './modernParts.ts';
import { hole, leanTo, pierced, tiled, under, wing, type Box } from './medievalParts.ts';

/** The cross of the Arnado and the chapel put up round it: sites/coimbra-timeline/dossiers/capela-do-arnado/README.md. Every frame looks south-east, down the road to the town. */

/** The stone cross with its Christ on a Corinthian column; it stands in the cloister of the Old Cathedral now. */
function crucifix(kit: MeshKit, z: number, y: number, tall: number, detail: Detail) {
  if (detail === 2) return;
  const top = y + tall, n = detail ? 6 : 12;
  kit.material = 'stoneOld'; kit.box(0, z, y, y + 0.22, 0.27, 0.27);
  turned(kit, 0, z, [[0.24, y + 0.22], [0.24, y + 0.28], [0.18, y + 0.34], [0.165, top - 0.4], [0.2, top - 0.38], [0.165, top - 0.34], [0.19, top - 0.18], [0.27, top - 0.07]], n);
  kit.box(0, z, top - 0.07, top, 0.25, 0.25); turned(kit, 0, z, [[0.2, top], [0.17, top + 0.1], [0, top + 0.18]], n);
  latin(kit, 0, z, top + 0.1, 1.15, 1);
  if (detail) return;
  // the arms of the king in front, of the friars at the side
  for (const f of [facade(kit, 0, z + 0.16, 0, 1), facade(kit, -0.16, z, -1, 0)]) shaped(f, 0, [[0.02, top - 0.86], [0.09, top - 0.76], [0.1, top - 0.55]], 0, 0.05);
  // the Christ: a bowed head, arms along the beam, knees together to one side
  const Y = top + 0.1, d = z + 0.09, bone = (a: readonly [number, number, number], b: readonly [number, number, number], w: number) => kit.beam(v3(a[0], Y + a[1], d + a[2]), v3(b[0], Y + b[1], d + b[2]), w, w, v3(0.1, 0.1, 1), [true, true]);
  kit.material = 'limeSand';
  for (const s of [-1, 1]) { bone([s * 0.07, 0.7, 0.02], [s * 0.29, 0.79, 0], 0.045); bone([s * 0.035, 0.42, 0.02], [0.03, 0.26, 0.07], 0.06); bone([0.03, 0.27, 0.07], [0, 0.06, 0.01], 0.045); }
  const oval = (rx: number, rz: number, h: number, u = 0) => Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2; return v3(u + Math.cos(a) * rx, Y + h, d + 0.02 + Math.sin(a) * rz); });
  kit.loft(oval(0.07, 0.045, 0.4), oval(0.06, 0.045, 0.53, 0.01)); kit.loft(oval(0.06, 0.045, 0.53, 0.01), oval(0.095, 0.055, 0.7), [false, true]);
  turned(kit, 0.025, d + 0.05, [[0, Y + 0.7], [0.045, Y + 0.74], [0.05, Y + 0.79], [0, Y + 0.85]], 7);
  kit.material = 'white'; kit.loft(oval(0.09, 0.07, 0.33, 0.01), oval(0.08, 0.055, 0.45), [true, true]);
}

/**
 * arnadoCross. look.state: 'plain' (a crucifix on steps is named in 1482 and 1504, its look is not known); 'open' (1540: under a small dome on four columns);
 * 'shut' (1652: raised, three sides walled up, a grille in the fourth). Sizes are guesses by the like of it.
 */
export const arnadoCross: Builder = (kit, it, ground, detail) => {
  const [w, , h] = it.size, R = w / 2, z = -R, state = it.look?.state, foot = under(ground, [-R, -w, R, 0]), T = detail === 2, S = 0.17;
  kit.material = 'stoneOld';
  const steps = state === 'plain' ? 3 : 2; for (let k = 0; k < steps; k++) kit.box(0, z, foot, S * (k + 1), R - k * 0.32, R - k * 0.32, [false, true]);
  const y = steps * S;
  if (state === 'plain') { if (T) return; kit.box(0, z, y, y + 0.35, 0.3, 0.3); turned(kit, 0, z, [[0.15, y + 0.35], [0.12, h - 1]], 8); latin(kit, 0, z, h - 1.05, 1.05, detail); return; }
  const shut = state === 'shut', c = R - 0.62, head = y + 2.6, eaves = head + 0.5;
  if (!T) for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * c, q = z + sz * c; kit.material = 'stoneOld'; kit.box(x, q, y, y + 0.2, 0.22, 0.22); kit.box(x, q, head - 0.1, head, 0.23, 0.23);
    turned(kit, x, q, detail ? [[0.16, y + 0.2], [0.14, head - 0.1]] : [[0.21, y + 0.2], [0.21, y + 0.26], [0.16, y + 0.32], [0.16, y + 1], [0.14, head - 0.3], [0.17, head - 0.27], [0.14, head - 0.23], [0.21, head - 0.1]], detail ? 6 : 12);
  }
  kit.material = 'stoneOld'; kit.box(0, z, head, eaves - 0.14, c + 0.2, c + 0.2); kit.box(0, z, eaves - 0.14, eaves, c + 0.36, c + 0.36);
  kit.material = 'limeOld'; turned(kit, 0, z, domeProfile(c + 0.16, eaves, h - 0.45, 0.1, [8, 4, 2][detail]), [20, 10, 6][detail]);
  if (!T) { kit.material = 'stoneOld'; turned(kit, 0, z, [[0.11, h - 0.5], [0.07, h - 0.38], [0.14, h - 0.24], [0.1, h - 0.08], [0, h]], detail ? 5 : 9); }
  if (shut) {
    kit.material = 'limeOld'; kit.box(0, z - c, y, head, c, 0.13); for (const s of [-1, 1]) kit.box(s * c, z, y, head, 0.13, c);
    if (!T) { const g = facade(kit, 0, z + c, 0, 1), n = detail ? 5 : 11; kit.material = 'iron'; for (let i = 1; i < n; i++) { const u = -c + 0.16 + (2 * c - 0.32) * i / n; g.block(u - 0.018, u + 0.018, y, head, -0.018, 0.018); } for (const q of [y + 0.25, y + 1.3, head - 0.35]) g.block(-c + 0.15, c - 0.15, q, q + 0.04, -0.02, 0.02); }
  }
  crucifix(kit, z, y + (shut ? 0.3 : 0), shut ? 0.98 : 1.28, detail); if (shut && !T) { kit.material = 'stoneOld'; kit.box(0, z, y, y + 0.3, 0.5, 0.5); }
};

/** A curl of stone: a raised ring round a boss. */
function curl(f: Facade, u: number, y: number, r: number, d: number) {
  const n = 10, q = (i: number, a: number, e: number) => { const t = i / n * Math.PI * 2; return f.at(u + Math.cos(t) * a, y + Math.sin(t) * a, d + e); }, all = (a: number, e: number) => Array.from({ length: n }, (_, i) => q(i, a, e));
  for (const [a, da, b, db] of [[r, 0, r * 0.8, 0.09], [r * 0.8, 0.09, r * 0.5, 0.02], [r * 0.5, 0.02, r * 0.24, 0.11]] as const) for (let i = 0; i < n; i++) f.kit.quad(q(i, a, da), q(i + 1, a, da), q(i + 1, b, db), q(i, b, db), f.out);
  f.kit.fan(all(r * 0.24, 0.11), f.out);
}
/** The royal arms over the door: a crowned shield in a heap of scrolls. */
function royalArms(f: Facade, y: number, detail: Detail) {
  if (detail === 2) return;
  const { kit } = f; kit.material = 'stoneOld';
  shaped(f, 0, [[1.06, y], [1.06, y + 0.42], [0.7, y + 0.5], [0.66, y + 0.95], [0.42, y + 1.12], [0.36, y + 1.5], [0.24, y + 1.56]], 0, 0.1);
  const field = (u: number, c: number, w: number, h: number, a: number, b: number) => shaped(f, u, [[0.01, c - h], [w * 0.62, c - h * 0.78], [w, c - h * 0.3], [w, c + h]], a, b);
  field(0, y + 0.92, 0.3, 0.42, 0.1, 0.2);
  // the crown: a band, bent bars, a ball
  f.block(-0.28, 0.28, y + 1.5, y + 1.6, 0, 0.26); shaped(f, 0, [[0.3, y + 1.6], [0.36, y + 1.78], [0.3, y + 1.93], [0.1, y + 1.99]], 0, 0.16);
  if (detail) return;
  for (const u of [-0.27, -0.14, 0, 0.14, 0.27]) f.block(u - 0.03, u + 0.03, y + 1.6, y + 1.9 - Math.abs(u) * 0.3, 0.16, 0.24); curl(f, 0, y + 2.04, 0.08, 0.1);
  for (const s of [-1, 1]) for (const [u, c, r] of [[0.9, 0.2, 0.18], [0.52, 0.2, 0.19], [0.17, 0.16, 0.15], [0.9, 0.54, 0.13], [0.54, 0.62, 0.17], [0.52, 0.98, 0.15], [0.36, 1.28, 0.12]] as const) curl(f, s * u, y + c, r, 0.1);
  kit.material = 'stoneDark'; field(0, y + 0.93, 0.22, 0.33, 0.2, 0.205); kit.material = 'stoneOld';
  for (const [u, c] of [[0, 0.17], [-0.12, 0], [0, 0], [0.12, 0], [0, -0.17]]) field(u, y + 0.95 + c, 0.045, 0.065, 0.205, 0.235);
}
/** A pinnacle on a corner: block, cap, waisted foot, needle and ball. */
function pinnacle(kit: MeshKit, x: number, z: number, y: number, k: number, detail: Detail) {
  kit.material = 'stoneOld'; const Q = Math.PI / 4, r = Math.SQRT2 * k;
  if (detail === 2) { turned(kit, x, z, [[0.4 * r, y], [0.4 * r, y + k], [0, y + 2.6 * k]], 4, Q); return; }
  kit.box(x, z, y, y + 0.95 * k, 0.37 * k, 0.37 * k); kit.box(x, z, y + 0.95 * k, y + 1.06 * k, 0.46 * k, 0.46 * k); kit.box(x, z, y + 1.06 * k, y + 1.14 * k, 0.54 * k, 0.54 * k);
  turned(kit, x, z, [[0.42 * r, y + 1.14 * k], [0.2 * r, y + 1.34 * k], [0.24 * r, y + 1.52 * k], [0.4 * r, y + 1.66 * k], [0.4 * r, y + 1.72 * k], [0.24 * r, y + 1.78 * k], [0.05 * r, y + 2.6 * k]], 4, Q);
  if (!detail) turned(kit, x, z, [[0, y + 2.58 * k], [0.1 * k, y + 2.65 * k], [0.1 * k, y + 2.73 * k], [0, y + 2.82 * k]], 8);
}

/** The bell's little house on the gable, after the photograph: two piers, an arch between the halves of a broken pediment, scrolls at the foot, a ball and a cross. */
function bellCote(f: Facade, y: number, detail: Detail) {
  const { kit } = f, D = -0.56; kit.material = 'stoneOld';
  if (detail === 2) { kit.box(0, D / 2, y, y + 1.1, 0.52, -D / 2); return; }
  const c = y + 0.76, a0 = 0.2, a1 = 0.38, n = detail ? 4 : 8;
  for (const s of [-1, 1]) {
    const bar = (a: number, b: number, y0: number, y1: number, d0: number, d1: number) => kit.box(s * (a + b) / 2, (d0 + d1) / 2, y0, y1, (b - a) / 2, (d1 - d0) / 2);
    bar(a0, 0.52, y, y + 0.7, D, 0); bar(a0 - 0.02, 0.6, y + 0.68, y + 0.77, D - 0.05, 0.06); bar(0.37, 0.56, y + 0.77, y + 0.98, D + 0.08, -0.06);
    if (detail) continue;
    bar(0.29, 0.43, y + 0.06, y + 0.66, 0, 0.035); shaped(f, s * 0.61, [[0.11, y], [0.11, y + 0.24], [0.04, y + 0.42], [0.03, y + 0.56]], D + 0.14, -0.12, true); curl(f, s * 0.61, y + 0.15, 0.1, -0.12);
  }
  for (let i = 0; i < n; i++) {
    const p = (k: number, r: number, d: number) => { const t = k / n * Math.PI; return f.at(Math.cos(t) * r, c + Math.sin(t) * r, d); }, m = (i + 0.5) / n * Math.PI, o = f.at(Math.cos(m), Math.sin(m), 0).sub(f.at(0, 0, 0));
    kit.quad(p(i, a0, 0), p(i, a1, 0), p(i + 1, a1, 0), p(i + 1, a0, 0), f.out); kit.quad(p(i, a0, D), p(i, a1, D), p(i + 1, a1, D), p(i + 1, a0, D), f.out.clone().negate());
    kit.quad(p(i, a1, 0), p(i, a1, D), p(i + 1, a1, D), p(i + 1, a1, 0), o); kit.quad(p(i, a0, 0), p(i, a0, D), p(i + 1, a0, D), p(i + 1, a0, 0), o.clone().negate());
  }
  const b = f.at(0, 0, D / 2); turned(kit, b.x, b.z, [[0.07, c + a1 - 0.03], [0.13, c + a1 + 0.08], [0.12, c + a1 + 0.17], [0, c + a1 + 0.24]], detail ? 5 : 9); latin(kit, b.x, b.z, c + a1 + 0.2, 0.62, detail);
  if (!detail) { kit.material = 'iron'; turned(kit, b.x, b.z, [[0.17, y + 0.36], [0.12, y + 0.5], [0.1, y + 0.7], [0, y + 0.76]], 8); f.block(-a0, a0, y + 0.74, y + 0.78, D / 2 - 0.03, D / 2 + 0.03); }
}

/**
 * arnadoChapel: 1723-29, pulled down in 1936. The front and the river side by the photograph in the parish history of Santa Cruz (photo 15), length and width by Costa's
 * plan of 1893. How the chancel rose over the low rooms round it, and the back, are guesses. y = 0 is the platform before the door.
 */
const NAVE = -14, EAVES = 6.65, TOP = 8.35;
export const arnadoChapel: Builder = (kit, it, ground, detail) => {
  const [w, d] = it.size, W = w / 2, T = detail === 2, near = detail === 0, foot = under(ground, [-W - 1.2, -d, W + 1.2, 4]), f = facade(kit, 0, 0, 0, 1), P = 1.15, wall = 'white';
  // the front
  const door = hole(0, 1.7, 0, 3.85, 0), side = [-2.15, 2.15].map((u) => hole(u, 0.85, 0.7, 1.85, 0));
  kit.material = wall; pierced(f, -W, W, foot, EAVES, [[side[0], door, side[1]]], detail, { back: 'glass', trim: 'stone', w: 0.2, depth: 0.3 });
  kit.material = wall; shaped(f, 0, [[W - 0.5, EAVES], [0.75, TOP]], -0.5, 0, true);
  if (!T) {
    kit.material = 'limeGrey'; f.fill(door, -0.16, 4); // pale leaves with darker panels on the photograph
    if (near) {
      kit.material = 'limeDark'; f.block(-0.035, 0.035, 0, 3.85, -0.16, -0.1); f.block(-0.85, 0.85, 2.6, 2.7, -0.16, -0.11);
      for (const s of [-1, 1]) { for (const u of [0.25, 0.6]) for (const [a, b] of [[0.3, 1.1], [1.3, 2.4]]) f.block(s * u - 0.08, s * u + 0.08, a, b, -0.16, -0.125); f.block(s * 0.43 - 0.27, s * 0.43 + 0.27, 3.45, 3.65, -0.16, -0.125); }
      kit.material = 'iron'; for (const o of side) { for (let i = 1; i < 5; i++) f.block(o.u - o.half + i * 0.17 - 0.014, o.u - o.half + i * 0.17 + 0.014, 0.7, 1.85, -0.1, -0.07); for (let i = 1; i < 6; i++) f.block(o.u - o.half, o.u + o.half, 0.7 + i * 0.19 - 0.014, 0.7 + i * 0.19 + 0.014, -0.1, -0.07); }
      kit.material = 'stone'; for (const o of side) f.block(o.u - 0.68, o.u + 0.68, 0.38, 0.52, 0, 0.1);
      for (const s of [-1, 1]) { kit.material = 'stoneOld'; f.block(s * 2.45 - 0.55, s * 2.45 + 0.55, 4.5, 5.05, 0, 0.06); kit.material = 'stoneDark'; f.panel(s * 2.45 - 0.46, s * 2.45 + 0.46, 4.58, 4.97, 0.065); }
    }
    kit.material = 'stoneOld'; for (const [r, y0, y1, e] of [[1.3, 4.42, 4.55, 0.16], [1.42, 4.55, 4.68, 0.3], [1.55, 4.68, 4.8, 0.44]]) f.block(-r, r, y0, y1, 0, e); kit.material = 'stone'; f.block(-1.06, 1.06, 4.8, 5, 0, 0.12);
    royalArms(f, 5, detail);
    // the slopes' coping
    kit.material = 'stoneOld'; for (const s of [-1, 1]) { const a = f.at(s * (W - 0.5), EAVES + 0.03, -0.2), b = f.at(s * 0.72, TOP + 0.03, -0.2); kit.beam(a, b, 0.36, 0.09, v3(s * 0.5, 1, 0), [true, true]); } f.block(-0.85, 0.85, TOP - 0.04, TOP + 0.14, -0.6, 0.18);
  }
  kit.material = 'stoneOld'; bellCote(f, TOP + 0.12, detail);
  // four piers at the corners of the nave
  for (const s of [-1, 1]) for (const z of [-P / 2 + 0.2, NAVE + P / 2]) {
    const x = s * (W - P / 2 + 0.12), q = P / 2, k = z > -5 ? 1 : 0.92; kit.material = 'stone';
    kit.box(x, z, foot, EAVES - 0.1, q, q, [false, true]); if (!T) { kit.box(x, z, foot, 0.85, q + 0.13, q + 0.13, [false, true]); kit.material = 'stoneOld'; kit.box(x, z, EAVES - 0.12, EAVES + 0.03, q + 0.08, q + 0.08); kit.box(x, z, EAVES + 0.03, EAVES + 0.2, q + 0.18, q + 0.18); }
    kit.material = 'stoneOld'; kit.box(x, z, EAVES - 0.1, EAVES + 0.45, q * 0.88, q * 0.88); pinnacle(kit, x, z, EAVES + 0.45, k, detail);
  }
  // the nave's sides, one tall window in each
  for (const s of [-1, 1]) {
    const g = facade(kit, s * W, NAVE / 2, s, 0), half = -NAVE / 2; kit.material = wall;
    pierced(g, -half, half, foot, EAVES - 0.2, [[hole(-s * (half - 4.2), 1, 2.7, 5.4, 0)]], detail, { back: 'glass', depth: 0.35 });
    if (!T) { kit.material = 'stoneOld'; g.block(-half, half, foot, 0.1, 0, 0.07); }
  }
  kit.material = wall; facade(kit, 0, NAVE, 0, -1).panel(-W, W, foot, EAVES - 0.2, 0);
  tiled(kit, [-W, NAVE, W, -0.5], EAVES - 0.2, TOP - 0.25, 'z', detail, { ends: ['gable', 'open'], wall, tile: 'tileOld' });
  // the chancel, and the vestry and store rooms along it
  const C = 2.75, V = W - 0.25, back = -d; wing(kit, [-C, back, C, NAVE + 0.1], 5, 6.4, ground, detail, { wall, tile: 'tileOld', long: 'z', ends: ['hip', 'open'], faces: 'rbl', windows: '', foot });
  for (const s of [-1, 1]) {
    const b: Box = s > 0 ? [C, back + 0.3, V, NAVE + 0.1] : [-V, back + 0.3, -C, NAVE + 0.1];
    for (const [i, { f: g, half }] of boxFaces(kit, ...b).entries()) if (i === 2 || i === (s > 0 ? 1 : 3)) { kit.material = wall; pierced(g, -half, half, foot, 2.75, [i === 2 ? [] : [hole(-half + 2.6, 0.55, 1, 1.75, 0), hole(half - 3, 0.55, 1, 1.75, 0)]], detail, { back: 'glass', trim: 'stone', w: 0.12, depth: 0.25 }); }
    leanTo(kit, b, s > 0 ? 'r' : 'l', 2.75, 3.75, detail, { wall, tile: 'tileOld' });
    if (!T) { kit.material = 'stoneOld'; kit.box(s * (V - 0.24), back + 0.54, foot, 2.95, 0.3, 0.3, [false, true]); } pinnacle(kit, s * (V - 0.24), back + 0.54, 2.8, 0.62, detail);
  }
  // the platform and its stair, wider with every step
  const X = W + 1.15, Z = 1.9, low = Math.min(-0.2, ground(0, Z + 2.2)), n = Math.max(1, Math.round(-low / 0.165));
  kit.material = 'plaster'; for (const [hx, z0, z1] of [[X, -0.6, Z]]) kit.box(0, (z0 + z1) / 2, foot, -0.13, hx, (z1 - z0) / 2, [false, true]);
  kit.material = 'stoneOld'; kit.box(0, (Z - 0.6) / 2, -0.13, 0, X + 0.08, (Z + 0.6) / 2 + 0.06);
  if (T) { kit.box(0, Z + 0.9, foot, low / 2, 2.4, 0.9, [false, true]); return; }
  for (let i = 1; i < n; i++) kit.box(0, Z + i * 0.17 + 0.03, foot, low * i / n, 1.45 + i * 0.26, i * 0.17 + 0.03, [false, true]);
};
export const ARNADO_KINDS: Record<string, Builder> = { arnadoCross, arnadoChapel };
