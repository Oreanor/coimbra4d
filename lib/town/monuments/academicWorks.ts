import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import type { P } from '../city.ts';
import { bedOf, drape } from '../draped.ts';
import { v3, type Detail, type Ground, type MeshKit } from './modernParts.ts';

// The building site of the Instalações Académicas in 1960. By S. da Silva (2018, pp. 275–293, PDF 277–295): the canteen wing and the students' wing were begun in December 1957, the theatre with
// its rehearsal rooms was let in the autumn of 1958 and opened on 9 September 1961; its tile panels went up on 29 May 1961.
// Fig. 5.34 (13 May 1960) shows the canteen glazed and railed, before it a court of bare rubble with a walk of planks and a stack of timber. Fig. 5.14 (1958–59) has the students' wing in its
// wooden scaffold, a shed of planks in the court, and no fence towards the avenue.
// The same plate has sky and a house of Rua Oliveira Matos to the left of the wing's end, 1.25 m from which the back of the theatre stands now: nothing of the theatre rose above the gallery, 4.3 m over its floor.
// GUESSED: what stood below that line: here the walls of the first lift, 1.5 or 3 m high, the columns of the foyer and of the rehearsal rooms with their bars, forms of boards and one low scaffold.
// Dossier: sites/coimbra-timeline/dossiers/year-1960/instalacoes-academicas.md.
const UP = v3(0, 1, 0);

/** A scaffold of poles along a wall from `a` to `b`, outwards to the left of that way: two rows of uprights, bars on every lift, planks on every other one, braces on the outer side. */
export function scaffold(kit: MeshKit, ground: Ground, [x0, z0]: P, [x1, z1]: P, top: number, detail: Detail, from = 0.35) {
  if (detail === 2) return;
  const l = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / l, uz = (z1 - z0) / l, n = Math.round(l / 2.3), rows = [from, from + 1.05], at = (u: number, d: number, y: number) => v3(x0 + ux * u + uz * d, y, z0 + uz * u - ux * d);
  const low = Math.min(...[0, 0.5, 1].map((t) => { const p = at(l * t, rows[1], 0); return ground(p.x, p.z); })), lifts: number[] = []; for (let y = low + 1.9; y < top; y += 1.85) lifts.push(y);
  kit.material = 'timber';
  for (const d of detail ? [rows[1]] : rows) {
    for (let k = 0; k <= n; k++) { const p = at(l * k / n, d, 0); kit.beam(at(l * k / n, d, ground(p.x, p.z) - 0.2), at(l * k / n, d, top + 0.5 + 0.35 * (k * 7 % 3)), 0.1, 0.1, v3(ux, 0, uz), [false, true]); }
    for (const y of lifts) kit.beam(at(-0.3, d, y), at(l + 0.3, d, y), 0.08, 0.08, UP, [true, true]);
  }
  for (const [i, y] of lifts.entries()) {
    if (i % 2) { kit.material = 'timberPale'; kit.beam(at(0, (rows[0] + rows[1]) / 2, y + 0.08), at(l, (rows[0] + rows[1]) / 2, y + 0.08), 0.8, 0.05, UP, [true, true]); kit.material = 'timber'; }
    if (!detail) for (let k = 0; k <= n; k++) kit.beam(at(l * k / n, rows[0] - 0.3, y - 0.07), at(l * k / n, rows[1] + 0.25, y - 0.07), 0.07, 0.07, UP, [true, true]);
  }
  for (let k = 0; k + 3 <= n; k += 6) { const p = at(l * k / n, rows[1] + 0.09, 0); kit.beam(at(l * k / n, rows[1] + 0.09, ground(p.x, p.z)), at(l * (k + 3) / n, rows[1] + 0.09, Math.min(top, low + 7.4)), 0.08, 0.08, UP, [true, true]); }
}

/** One upright bar, three faces. */
function rod(kit: MeshKit, x: number, z: number, y: number, top: number) {
  const r = 0.018, c: P[] = [0, 1, 2].map((k) => [x + r * Math.cos(k * 2.0944), z + r * Math.sin(k * 2.0944)]);
  for (let k = 0; k < 3; k++) { const [a, b] = [c[k], c[(k + 1) % 3]]; kit.quad(v3(a[0], y, a[1]), v3(b[0], y, b[1]), v3(b[0], top, b[1]), v3(a[0], top, a[1]), v3((a[0] + b[0]) / 2 - x, 0, (a[1] + b[1]) / 2 - z)); }
}
/** A wall of the first lift from `a` to `b` on the plan, up to `top`: bare concrete, bars out of its head, and boards still on the face to the left of that way. */
function lift(kit: MeshKit, [x0, z0]: P, [x1, z1]: P, foot: number, top: number, detail: Detail, forms = false) {
  const l = Math.hypot(x1 - x0, z1 - z0), nx = (z1 - z0) / l, nz = -(x1 - x0) / l, m = (foot + top) / 2;
  kit.material = 'concrete'; kit.beam(v3(x0, m, z0), v3(x1, m, z1), 0.3, top - foot, UP, [true, true]);
  if (detail) return;
  kit.material = 'iron'; for (let k = 0, n = Math.round(l / 1.5); k < n; k++) { const t = (k + 0.5) / n; rod(kit, x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, top, top + 0.7); }
  if (!forms) return;
  kit.material = 'timberPale'; kit.beam(v3(x0 + nx * 0.2, top - 0.72, z0 + nz * 0.2), v3(x1 + nx * 0.2, top - 0.72, z1 + nz * 0.2), 0.05, 1.5, UP, [true, true]);
  kit.material = 'timber';
  for (let k = 0, n = Math.max(2, Math.round(l / 1.4)); k <= n; k++) { const t = k / n, x = x0 + (x1 - x0) * t + nx * 0.28, z = z0 + (z1 - z0) * t + nz * 0.28; kit.box(x, z, top - 1.6, top + 0.12, 0.05, 0.05); if (k % 2) kit.beam(v3(x, top - 0.5, z), v3(x + nx * 1.3, foot + 0.2, z + nz * 1.3), 0.07, 0.07, UP, [true, true]); }
}
/** A poured column with the bars for the next one. */
function post(kit: MeshKit, x: number, z: number, foot: number, top: number, detail: Detail) {
  if (detail === 2) return;
  kit.material = 'concrete'; kit.box(x, z, foot, top, 0.2, 0.2);
  if (!detail) { kit.material = 'iron'; for (const a of [-0.13, 0.13]) for (const b of [-0.13, 0.13]) rod(kit, x + a, z + b, top, top + 0.95); }
}
/** The theatre in May 1960, in the frame of `gilVicente`: the fan, the walls of the stage, the foyer's columns. */
export function theatreStart(kit: MeshKit, ground: Ground, foot: number, detail: Detail) {
  const at = (s: number, t: number): P => [s * (14.4 - 6.72 * t), -3.1 - 36.9 * t], n = 9;
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const top = i < 3 ? 1.5 : 3, [a, b] = s < 0 ? [at(s, i / n), at(s, (i + 1) / n)] : [at(s, (i + 1) / n), at(s, i / n)]; lift(kit, a, b, foot, top, detail, i === 3 || i === 4 || i === 1); }
  for (const [a, b, top] of [[[-9.2, -43.6], [9.2, -43.6], 3], [[-9.2, -29.8], [-9.2, -43.6], 3], [[9.2, -43.6], [9.2, -29.8], 3], [[-9.2, -29.8], [-5.6, -29.8], 3], [[5.6, -29.8], [9.2, -29.8], 3], [[14.4, -3.1], [-14.4, -3.1], 0.35]] as [P, P, number][]) lift(kit, a, b, foot, top, detail);
  for (let i = 0; i < 9; i++) post(kit, -12.8 + 3.2 * i, -3.1, foot, 2.6, detail);
  for (const d of [-9, -15]) for (const x of [-5.5, 0, 5.5]) post(kit, x, d, foot, 2.2, detail);
  scaffold(kit, ground, at(-1, 0.34), at(-1, 0.78), 4, detail);
}
/** The seven bays of the rehearsal rooms: two rows of columns on a low wall, nothing over them yet. */
export function rehearsalStart(kit: MeshKit, half: number, foot: number, detail: Detail) {
  lift(kit, [half, -0.15], [-half, -0.15], foot, 1, detail, true); lift(kit, [-half, -11.95], [half, -11.95], foot, 1, detail); lift(kit, [-half, 0], [-half, -12.1], foot, 1, detail); lift(kit, [half, -12.1], [half, 0], foot, 2.4, detail);
  for (let i = 0; i <= 7; i++) for (const z of [-0.15, -11.95]) post(kit, half * (2 * i / 7 - 1), z, foot, i > 3 ? 4.6 : 2.6, detail);
}

/** The court, in the town's axes: the whole plot up to the pavements of its three streets, the walk of planks from the canteen wing to the students' wing, stacks (middle, half length, half width, height, turn), heaps (place, radius, height), the shed. */
export const COURT: P[] = [[448.6, -8], [371, 63.7], [359.8, 74.4], [352.5, 74.3], [349.8, 66.4], [346.9, 30.6], [347.5, 24.8], [357.5, -38.9], [358.3, -43], [365.1, -46.8], [368, -48.9], [392.2, -82], [457.1, -33.4], [466.4, -27], [464.8, -21.8], [452.6, -11.7]];
export const WALK: P[] = [[415.8, 1.9], [407, -3], [398, -7.5], [388, -16], [378, -28]];
export const STACKS: [P, number, number, number, number][] = [[[360, 24.6], 2.2, 0.7, 0.55, 0.12], [[357.5, 21.5], 1.9, 0.6, 0.35, 0.5], [[418.2, -2], 1.5, 0.7, 0.55, -0.835]];
export const HEAPS: [P, number, number][] = [[[409.5, 4.5], 2.6, 0.5], [[384, 20], 3.1, 0.9], [[362, 12], 2.8, 0.6], [[392, -22], 2.4, 1.1], [[406, -24], 2.2, 0.8]];
export const SHED = { at: [389, -36] as P, turn: 0.644, half: [6, 2.1] as const, high: [2.3, 2.9] as const };

export const academicWorks: Builder = (kit, it, ground, detail) => {
  const [x0, z0] = it.at, own = ([x, z]: P): P => [x - x0, z - z0], c = [4, 8, 20][detail], floor = it.floor ?? 0;
  const town: Ground = (x, z) => ground(x - x0, z - z0) + floor, bed = bedOf(town, [0.05, 0.1, 0.24][detail], c), soil: Ground = (x, z) => bed(x + x0, z + z0) - floor;
  kit.material = 'earth'; drape(kit, COURT.map(own), soil, c, x0, z0);
  // an edge down into the ground all round, so that no light comes under the sheet
  const edge = COURT.map(own);
  for (let i = 0; i < edge.length; i++) {
    const a = edge[i], b = edge[(i + 1) % edge.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / c), at = (k: number): P => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n];
    for (let k = 0; k < n; k++) { const p = at(k), q = at(k + 1), y = soil(...p), w = soil(...q); for (const s of [1, -1]) kit.quad(v3(p[0], y - 0.7, p[1]), v3(q[0], w - 0.7, q[1]), v3(q[0], w, q[1]), v3(p[0], y, p[1]), v3(s * (b[1] - a[1]) / l, 0, -s * (b[0] - a[0]) / l)); }
  }
  if (detail === 2) return;
  for (const [p, r, h] of HEAPS) {
    const [x, z] = own(p), y = soil(x, z); kit.material = h > 1 ? 'sand' : 'rubbleGrey';
    turned(kit, x, z, [[r, y - 0.35], [r * 0.72, y + h * 0.42], [r * 0.3, y + h * 0.9], [0, y + h]], detail ? 6 : 11);
  }
  const boards = (a: P, b: P, width: number, n: number, lift: number) => {
    const [p, q] = [own(a), own(b)], l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / l, nz = (q[0] - p[0]) / l;
    for (let k = 0; k < n; k++) { const d = (k - (n - 1) / 2) * width * 1.12, s = 0.25 * ((k * 5 + Math.round(p[0])) % 3), e = (t: number): P => [p[0] + (q[0] - p[0]) * t + nx * d, p[1] + (q[1] - p[1]) * t + nz * d], [f, g] = [e(-s / l), e(1 + (0.3 - s) / l)]; kit.beam(v3(f[0], soil(...f) + lift, f[1]), v3(g[0], soil(...g) + lift, g[1]), width, 0.05, UP, [true, true]); }
  };
  kit.material = 'timberPale';
  for (let i = 1; i < WALK.length; i++) { const [a, b] = [WALK[i - 1], WALK[i]], m = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4); for (let k = 0; k < m; k++) { const at = (t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; boards(at(k / m), at((k + 1) / m), 0.24, detail ? 2 : 7, 0.07 + 0.02 * (k % 2)); } }
  for (const [p, half, wide, h, turn] of STACKS) {
    const [x, z] = own(p), y = soil(x, z), e = [Math.cos(turn), Math.sin(turn)], rows = detail ? 1 : Math.max(2, Math.round(h / 0.16));
    for (let k = 0; k < rows; k++) { const t = h / rows, o = detail ? 0 : 0.14 * ((k * 2) % 3 - 1), w = half - 0.1 * (k % 2); kit.material = k % 2 ? 'timber' : 'timberPale'; kit.beam(v3(x - e[0] * (w + o), y + t * (k + 0.5), z - e[1] * (w + o)), v3(x + e[0] * (w - o), y + t * (k + 0.5), z + e[1] * (w - o)), wide * 2, t * 0.8, UP, [true, true]); }
  }
  // the shed: upright planks, a roof of boards that falls to the back, a doorway, an open lean-to at one end
  const { at, turn, half: [hx, hz], high: [back, front] } = SHED, [sx, sz] = own(at), C = Math.cos(turn), S = Math.sin(turn), q = (u: number, d: number, y: number) => v3(sx + u * C - d * S, y, sz + u * S + d * C);
  const on = Math.max(...[[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]].map(([u, d]) => { const p = q(u, d, 0); return soil(p.x, p.z); })), foot = on - 1;
  kit.material = 'timberWorn';
  kit.quad(q(-hx, hz, foot), q(hx, hz, foot), q(hx, hz, on + front), q(-hx, hz, on + front), v3(-S, 0, C)); kit.quad(q(-hx, -hz, foot), q(hx, -hz, foot), q(hx, -hz, on + back), q(-hx, -hz, on + back), v3(S, 0, -C));
  for (const s of [-1, 1]) kit.quad(q(s * hx, -hz, foot), q(s * hx, hz, foot), q(s * hx, hz, on + front), q(s * hx, -hz, on + back), v3(s * C, 0, s * S));
  kit.material = 'timberDark'; const roof = (u: number, d: number, dy = 0) => q(u, d, on + back + (front - back) * (d + hz) / (2 * hz) + 0.05 + dy);
  kit.loft([roof(-hx - 3.2, -hz - 0.3), roof(hx + 0.3, -hz - 0.3), roof(hx + 0.3, hz + 0.35), roof(-hx - 3.2, hz + 0.35)], [roof(-hx - 3.2, -hz - 0.3, 0.07), roof(hx + 0.3, -hz - 0.3, 0.07), roof(hx + 0.3, hz + 0.35, 0.07), roof(-hx - 3.2, hz + 0.35, 0.07)], [true, true]);
  kit.material = 'timberPale'; for (const d of [-hz, hz]) { const p = q(-hx - 3, d, 0); kit.beam(q(-hx - 3, d, soil(p.x, p.z) - 0.3), roof(-hx - 3, d), 0.12, 0.12, v3(C, 0, S), [false, false]); }
  kit.material = 'dark'; kit.quad(q(1.2, hz + 0.02, on + 0.02), q(2.2, hz + 0.02, on + 0.02), q(2.2, hz + 0.02, on + 2), q(1.2, hz + 0.02, on + 2), v3(-S, 0, C));
  if (!detail) { kit.material = 'timberDark'; for (let u = -hx + 0.5; u < hx; u += 0.5) if (u < 1.1 || u > 2.3) kit.quad(q(u - 0.012, hz + 0.012, foot), q(u + 0.012, hz + 0.012, foot), q(u + 0.012, hz + 0.012, on + front), q(u - 0.012, hz + 0.012, on + front), v3(-S, 0, C)); }
};
