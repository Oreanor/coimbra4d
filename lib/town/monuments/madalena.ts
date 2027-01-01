import type { Builder } from '../build.ts';
import type { House } from '../city.ts';
import { jet } from '../flow.ts';
import { body, boss, course, disc, drum, knob, mould, roll, type P2 } from './cruzCarving.ts';
import { archCurve, facade, turned, UP, v3, type Detail, type Facade } from './medievalKit.ts';
import { footOf, shaped, walling } from './modernParts.ts';

// Fonte da Madalena, 1729, one of the fountains of the farm of Santa Cruz.
//   KNOWN: its form and its place today, off two street panoramas (August 2025, June 2026) and the photograph in the book of the parish
//   (Freguesia de Santa Cruz, p. 256): a round-headed porch of the 17th century, in it the fountain of 1729. The measures: the eaves of the
//   turret over it and the pavement before it, by the laser of 2024 (38.5 and 31.9 m), good to about 5 cm in 1 m.
//   KNOWN: it was given to the public in 1839, and when the runa was pulled down it went to the wall of the hospice's ground (same book).
//   RESTORED: that it stood at this wall by 1856 (Calmeiro's plan of the monastery's uses, no. 5), the turret over it came later: it is not on the survey of 1873-74.
//   GUESSED: the bowl, of which only "a shell, now under the pavement" is told; where it stood before 1839, good to some 30 m.
// Everything: sites/coimbra-timeline/dossiers/fonte-da-madalena.md

/** When the turret was set on the wall over it: between the survey of 1873-74 and the plan of 1934; the year of the house is the model's guess. */
export const TURRET = 1886;
/** How much more of it was seen while its bowl stood over the ground, m. */
const SUNK = 0.55;

const HALF = 1.5, INNER = 0.915, SPRING = 1.95, BEAM = 3.3, TOP = 3.82;

/** Stone about a round-headed hole: from `l` to `r`, up to `top`, its face at `d`, its jambs back to `back`. */
function pierced(f: Facade, half: number, hole: number, spring: number, foot: number, top: number, d: number, back: number, n: number) {
  const { kit, at, panel } = f, line = archCurve(hole, hole, n).map(([u, y]): P2 => [u, spring + y]), mid = at(0, spring, 0);
  for (const s of [-1, 1]) {
    panel(Math.min(s * half, s * hole), Math.max(s * half, s * hole), foot, top, d);
    kit.quad(at(s * hole, foot, back), at(s * hole, spring, back), at(s * hole, spring, d), at(s * hole, foot, d), at(-s, 0, 0).sub(at(0, 0, 0)));
  }
  for (let i = 0; i < n; i++) {
    const [a, b] = [line[i], line[i + 1]];
    kit.quad(at(...a, d), at(...b, d), at(b[0], top, d), at(a[0], top, d), f.out);
    kit.quad(at(...a, back), at(...b, back), at(...b, d), at(...a, d), mid.clone().sub(at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0)));
  }
}
/** A scroll: from its eye outwards, `turns` round, ending at the angle `end`. */
const curl = (u: number, y: number, r: number, end: number, turns: number, s: number, n: number): P2[] =>
  Array.from({ length: n + 1 }, (_, i): P2 => { const t = i / n, a = end - s * (1 - t) * turns * Math.PI * 2, q = r * (0.28 + 0.72 * t); return [u + Math.cos(a) * q, y + Math.sin(a) * q]; });

function porch(f: Facade, L: number, detail: Detail) {
  const { kit, at, panel, block } = f, n = [14, 8, 6][detail];
  // the plastered back of the niche, the stone about the arch
  kit.material = 'limeOld'; panel(-INNER, INNER, 0, SPRING + INNER + L, 0.02);
  kit.material = 'stoneOld'; pierced(f, 1.12, INNER, SPRING + L, 0, BEAM + L, 0.12, 0.02, n);
  kit.material = 'stone';
  for (const s of [-1, 1]) {
    const [a, b] = [Math.min(s * 1.12, s * HALF), Math.max(s * 1.12, s * HALF)];
    block(a, b, 0, BEAM + L, 0, 0.22);
    if (detail === 2) continue;
    block(a - 0.04, b + 0.04, 0, 0.3 + L, 0, 0.27); block(a - 0.03, b + 0.03, 3.02 + L, 3.07 + L, 0, 0.26); block(a - 0.05, b + 0.05, 3.18 + L, BEAM + L, 0, 0.3);
    // where the arch springs
    block(s < 0 ? -1.12 : INNER - 0.04, s < 0 ? -INNER + 0.04 : 1.12, SPRING + L - 0.11, SPRING + L + 0.02, 0.02, 0.19);
  }
  if (detail < 2) mould(f, { u: 0, half: INNER + 0.2, y0: 0, spring: SPRING + L, rise: INNER + 0.2 }, detail ? [[0, 0.12], [0.02, 0.17], [0.2, 0.17]] : [[0, 0.12], [0, 0.18], [0.05, 0.18], [0.07, 0.155], [0.18, 0.155], [0.2, 0.12]], n, 1, false);
  // the beam and its cornice, stepping out over the piers
  const y = BEAM + L; kit.material = 'stoneOld'; block(-HALF, HALF, y, y + 0.3, 0, 0.2);
  kit.material = 'stone';
  course(f, -HALF - 0.1, HALF + 0.1, y + 0.3, detail === 2 ? [[0.2, 0], [0.36, 0.1], [0.36, 0.22], [0, 0.22]] : [[0.2, 0], [0.24, 0.04], [0.24, 0.08], [0.33, 0.13], [0.36, 0.13], [0.38, 0.2], [0.36, 0.22], [0, 0.22]]);
  if (detail < 2) for (const s of [-1, 1]) block(s * 1.31 - 0.2, s * 1.31 + 0.2, y, y + 0.3, 0.2, 0.245);
  // a ball on each pier, a cross between them
  const over = TOP + L; kit.material = 'stoneOld';
  for (const s of [-1, 1]) {
    const p = at(s * 1.28, 0, 0.2), k = [10, 6, 4][detail];
    kit.box(p.x, p.z, over, over + 0.34, 0.16, 0.16); if (!detail) kit.box(p.x, p.z, over + 0.34, over + 0.4, 0.2, 0.19);
    turned(kit, p.x, p.z, detail ? [[0.07, over + 0.34], [0.19, over + 0.66], [0, over + 0.86]] : [[0.12, over + 0.4], [0.07, over + 0.46], [0.13, over + 0.51], [0.185, over + 0.61], [0.19, over + 0.69], [0.14, over + 0.81], [0, over + 0.87]], k);
  }
  const c = at(0, 0, 0.15); kit.box(c.x, c.z, over, over + 0.28, 0.2, 0.14); kit.box(c.x, c.z, over + 0.28, over + 0.5, 0.12, 0.1);
  if (!detail) { kit.box(c.x, c.z, over + 0.24, over + 0.3, 0.23, 0.145); kit.box(c.x, c.z, over + 0.5, over + 0.55, 0.15, 0.12); }
  kit.material = 'stone'; kit.box(c.x, c.z, over + 0.5, over + 1.76, 0.065, 0.06);
  for (const d of [0.09, 0.21]) panel(-0.35, 0.35, over + 1.28, over + 1.41, d);
  kit.box(c.x, c.z, over + 1.28, over + 1.41, 0.35, 0.06);
}

/** The label with its scrolls and garlands. */
function label(f: Facade, L: number, detail: Detail) {
  const { kit } = f, y = 2.08 + L, n = [9, 5, 3][detail];
  kit.material = 'stoneOld';
  shaped(f, 0, detail === 2 ? [[0.34, y], [0.34, y + 0.7], [0.1, y + 0.95]] : [[0.27, y], [0.36, y + 0.16], [0.3, y + 0.34], [0.36, y + 0.58], [0.3, y + 0.76], [0.14, y + 0.86], [0.06, y + 0.95]], 0.02, 0.12);
  if (detail === 2) return;
  kit.material = 'stone';
  // the swelling oval that bears the words (left blank)
  const p = f.at(0, 0, 0.11); body(kit, p.x, p.z, y + 0.47, [[-0.25, 0.01, 0.01], [-0.21, 0.1, 0.05], [-0.1, 0.17, 0.085], [0.06, 0.19, 0.09], [0.17, 0.15, 0.075], [0.23, 0.01, 0.01]], [12, 6, 4][detail]);
  // two great Cs on each side, back to back, a curl at every end
  for (const s of [-1, 1]) {
    const C = (u: number, v: number, r: number, from: number, to: number): P2[] => Array.from({ length: n + 1 }, (_, i): P2 => { const a = from + (to - from) * i / n; return [s * (u + Math.cos(a) * r), v + Math.sin(a) * r * 1.15]; });
    roll(f, C(0.2, y + 0.66, 0.15, -1.3, 2.3), 0.085, 0.1, 0.23); roll(f, C(0.18, y + 0.22, 0.17, -2.2, 1.35), 0.09, 0.1, 0.24);
    for (const [u, v, r] of [[0.21, 0.5, 0.06], [0.1, 0.79, 0.055], [0.1, 0.09, 0.06], [0.2, 0.4, 0.055]] as const) disc(f, s * u, y + v, r, 0.1, 0.24, detail ? 5 : 9);
    // leaves, flowers and fruit hanging down
    if (!detail) for (let i = 0; i < 6; i++) { const q = f.at(s * (0.385 + 0.02 * Math.sin(i * 1.7)), 0, 0.13); knob(kit, q.x, y + 0.72 - i * 0.1, q.z, 0.055 - Math.abs(i - 2) * 0.006, 0.062); }
  }
  // a shell for a crown, a drop below
  for (let i = 0, k = detail ? 3 : 5; i < k; i++) { const a = Math.PI * (0.16 + 0.68 * i / (k - 1)), l = 0.19 + 0.05 * Math.sin(a); roll(f, [[Math.cos(a) * 0.05, y + 0.83], [Math.cos(a) * l, y + 0.83 + Math.sin(a) * l]], 0.085, 0.1, 0.22); }
  boss(f, 0, y + 0.12, 0.08, 0.12, 0.24);
}

/** The fountain of 1729 itself. `old`: its bowl stands over the ground. */
function spring(f: Facade, L: number, detail: Detail, wet: boolean) {
  const { kit, at, block } = f, n = [12, 7, 5][detail];
  label(f, L, detail);
  // the ledge under the label
  kit.material = 'stone';
  course(f, -0.43, 0.43, 1.86 + L, detail === 2 ? [[0.1, 0], [0.3, 0.12], [0.3, 0.22], [0, 0.22]] : [[0.1, 0], [0.17, 0.03], [0.2, 0.08], [0.28, 0.12], [0.3, 0.13], [0.3, 0.2], [0.27, 0.22], [0, 0.22]]);
  // between its two sweeping sides
  const sweep: P2[] = Array.from({ length: n + 1 }, (_, i): P2 => { const t = i / n; return [0.27 + 0.42 * (1 - Math.sin(t * Math.PI / 2)), 0.98 + 0.88 * (1 - Math.cos(t * Math.PI / 2)) * 0.45 + 0.88 * 0.55 * t]; });
  kit.material = 'limeGrey'; shaped(f, 0, sweep.map(([u, y]): P2 => [u, y + L]), 0.02, 0.07);
  kit.material = 'stone';
  for (const s of [-1, 1]) {
    roll(f, sweep.map(([u, y]): P2 => [s * u, y + L]), 0.17, 0.06, 0.2);
    if (detail === 2) continue;
    if (!detail) roll(f, sweep.map(([u, y]): P2 => [s * (u - 0.13), y + L]), 0.05, 0.06, 0.12);
    roll(f, curl(s * 0.68, 0.87 + L, 0.15, s > 0 ? 1.9 : Math.PI - 1.9, 1.35, s, detail ? 7 : 16), 0.075, 0.2, 0.34);
    disc(f, s * 0.68, 0.87 + L, 0.05, 0.2, 0.34, detail ? 5 : 8);
    disc(f, s * 0.34, 1.8 + L, 0.065, 0.06, 0.24, detail ? 5 : 9);
  }
  // the block the scrolls lie on, hollowed as a shell
  const hole = 0.45, rise = 0.3 + L, low = Math.max(0, L - 0.12);
  kit.material = 'stoneOld'; pierced(f, 0.82, hole, rise, low, 0.8 + L, 0.22, 0.05, [12, 6, 4][detail]);
  for (const s of [-1, 1]) kit.quad(at(s * 0.82, low, 0), at(s * 0.82, low, 0.22), at(s * 0.82, 0.8 + L, 0.22), at(s * 0.82, 0.8 + L, 0), at(s, 0, 0).sub(at(0, 0, 0)));
  kit.quad(at(-0.82, 0.8 + L, 0), at(0.82, 0.8 + L, 0), at(0.82, 0.8 + L, 0.22), at(-0.82, 0.8 + L, 0.22), UP);
  if (low) kit.quad(at(-0.82, low, 0), at(0.82, low, 0), at(0.82, low, 0.22), at(-0.82, low, 0.22), v3(0, -1, 0));
  kit.material = 'stoneDark'; f.panel(-hole, hole, low, rise, 0.05);
  const ribs = [18, 9, 5][detail], rim = (k: number) => { const a = Math.PI * k / ribs; return at(Math.cos(a) * hole, rise + Math.sin(a) * hole, k % 2 ? 0.06 : 0.14); };
  for (let k = 0; k < ribs; k++) kit.tri(at(0, rise - 0.02, 0.07), rim(k), rim(k + 1), f.out);
  // a mask that spouts
  if (detail < 2) {
    const p = at(0, 0, 0.1), y = rise + 0.06; kit.material = 'stoneOld';
    body(kit, p.x, p.z, y, [[-0.14, 0.03, 0.03], [-0.1, 0.07, 0.07], [0.02, 0.105, 0.1], [0.11, 0.1, 0.085], [0.16, 0.02, 0.02]], detail ? 5 : 10);
    if (!detail) {
      boss(f, 0, y + 0.02, 0.028, 0.19, 0.245); for (const s of [-1, 1]) { boss(f, s * 0.045, y + 0.065, 0.026, 0.175, 0.215); roll(f, curl(s * 0.12, y + 0.06, 0.055, s > 0 ? 2.4 : Math.PI - 2.4, 1, s, 7), 0.035, 0.08, 0.14); }
      kit.material = 'iron'; kit.beam(at(0, y - 0.055, 0.14), at(0, y - 0.07, 0.27), 0.035, 0.035, UP);
    }
    if (wet) { kit.material = 'water'; if (detail) kit.beam(at(0, y - 0.07, 0.27), at(0, SUNK - 0.05, 0.4), 0.03, 0.03, f.out); else jet(kit, at(0, y - 0.07, 0.27), at(0, SUNK - 0.05, 0.4), 0.16); }
  }
  // the bowl: a shell on a foot, or only its rim in the pavement
  const o = at(0, 0, 0.16), k = [16, 9, 6][detail];
  if (L) {
    kit.material = 'stoneOld'; drum(kit, o.x, o.z, detail === 2 ? [[0.3, 0], [0.66, SUNK], [0.58, SUNK]] : [[0.36, 0], [0.36, 0.08], [0.22, 0.14], [0.26, 0.2], [0.5, 0.33], [0.66, 0.48], [0.68, SUNK], [0.6, SUNK], [0.56, SUNK - 0.09]], k, 0, Math.PI, false);
    if (!detail) for (let i = 1; i < 10; i++) { const a = Math.PI * i / 10, q = (r: number, y: number) => v3(o.x + Math.cos(a) * r, y, o.z + Math.sin(a) * r); kit.beam(q(0.27, 0.2), q(0.51, 0.335), 0.035, 0.03, UP); kit.beam(q(0.51, 0.335), q(0.675, 0.49), 0.04, 0.03, UP); }
    kit.material = 'water'; kit.fan([v3(o.x, SUNK - 0.07, o.z), ...Array.from({ length: k + 1 }, (_, i) => v3(o.x + Math.cos(Math.PI * i / k) * 0.57, SUNK - 0.07, o.z + Math.sin(Math.PI * i / k) * 0.57))], UP);
  } else {
    kit.material = 'stoneOld'; drum(kit, o.x, o.z, [[0.6, 0], [0.6, 0.07], [0.5, 0.07], [0.5, 0.02]], k, 0, Math.PI, false);
    kit.material = 'stoneDark'; kit.fan([v3(o.x, 0.025, o.z), ...Array.from({ length: k + 1 }, (_, i) => v3(o.x + Math.cos(Math.PI * i / k) * 0.51, 0.025, o.z + Math.sin(Math.PI * i / k) * 0.51))], UP);
  }
  if (!L && detail < 2) grille(f, detail);
}

/** Wrought iron about the sunk bowl, bowed to the street. */
function grille(f: Facade, detail: Detail) {
  const { kit } = f, n = detail ? 6 : 12, high = 0.84, p = (i: number, y: number) => { const a = Math.PI * i / n; return f.at(-Math.cos(a) * 0.86, y, 0.2 + Math.sin(a) ** 0.8 * 0.5); };
  kit.material = 'iron';
  for (let i = 0; i < n; i++) for (const y of [0.12, 0.7]) kit.beam(p(i, y), p(i + 1, y), 0.028, 0.02, UP);
  for (let i = 0; i <= n; i++) {
    kit.beam(p(i, 0), p(i, high), 0.024, 0.024, f.out); if (detail) continue;
    const e = p(i, high); knob(kit, e.x, e.y + 0.045, e.z, 0.028, 0.055);
  }
}

/** madalena. size: across, how deep the wall behind it is its own (`look.back` m high, if it has one), up to the top of the cross. Its front is on the line of `at`. */
const madalena: Builder = (kit, it, ground, detail, year) => {
  const L = year < TURRET ? SUNK : 0, f = facade(kit, 0, 0, 0, 1), foot = footOf(ground, [-1.6, -0.3, 1.6, 0.8]), back = Number(it.look?.back ?? 0);
  kit.material = 'stoneOld';
  if (foot < -0.02) { f.block(-1.54, 1.54, foot, 0, -0.02, 0.3); drum(kit, 0, 0.16, [[0.62, foot], [0.62, 0]], [12, 8, 5][detail], 0, Math.PI); }
  porch(f, L, detail); spring(f, L, detail, L > 0);
  // the wall it stands against, where that is lower than it
  if (back) { kit.material = 'wallRough'; kit.box(0, -it.size[1] / 2, foot, back, 1.62, it.size[1] / 2); kit.material = 'stoneOld'; kit.box(0, -it.size[1] / 2, back, back + 0.1, 1.7, it.size[1] / 2 + 0.03); }
};

/** hospicioWall. The wall of the hospice's terrace along the street: what its line and its top are, by the laser of 2024 (over the floor, along the wall from the turret's middle). */
const LEFT: readonly P2[] = [[-27.5, 3.9], [-2.1, 4.25]], RIGHT: readonly P2[] = [[2.1, 4.85], [38, 5.4]];
/** The pavement before it: 31.3 m in the west, 33.5 in the east. */
const PAVED = (u: number) => 0.04 * u;
const hospicioWall: Builder = (kit, _it, ground, detail, year) => {
  const thick = 0.5, z = -thick / 2, runs = year < TURRET ? [[LEFT[0], LEFT[1]], [LEFT[1], RIGHT[0]], [RIGHT[0], RIGHT[1]]] : [LEFT, RIGHT];
  for (const [a, b] of runs) walling(kit, [a[0], z], [b[0], z], thick, ground, 'limeOld', detail, { top: [a[1], b[1]], cope: 'limeGrey' });
  if (year < TURRET) return;
  // the pavement, where the coarse land is kept under it
  kit.material = 'paving'; const step = detail === 2 ? 8 : 4;
  for (let u = -12; u < 12; u += step) kit.quad(v3(u, PAVED(u), 0), v3(u + step, PAVED(u + step), 0), v3(u + step, PAVED(u + step), 2), v3(u, PAVED(u), 2), UP);
};

/** The turret over the fountain (house 1077492577): its street side is a bare wall, a room only over the terrace. What is seen of its other sides has no window. */
export function madalenaTurret(h: House, year: number): House {
  if (h.seed !== 1077492577 || year < TURRET) return h;
  const blind = { ground: '-', rows: ['-'] };
  return { ...h, front: { wall: 'white', ...h.front, plinth: h.front?.wall ?? 'white', bare: true, ...blind, sides: { 1: blind, 2: { ground: '-', rows: ['w'] }, 3: blind } } };
}

/** Its wall is white on every photograph, before our day too, where the survey of 2026 does not say it. */
export const madalenaWall = <L extends { wall: string }>(h: House, look: L, year: number): L => (h.seed === 1077492577 && year >= TURRET && year < 2026 ? { ...look, wall: 'white' } : look);

export const MADALENA_KINDS: Record<string, Builder> = { madalena, hospicioWall };
