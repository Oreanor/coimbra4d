import type { MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../build.ts';
import type { Ground, P } from '../city.ts';
import rows from '../../../data/mains-1960.json' with { type: 'json' };
import { v3 } from './modernParts.ts';

// The poles of the electric mains and the telephone out of the old town about 1960: round ones of grey wood with white insulators, and a lattice mast on the way to Tovim. The iron masts of the tram
// carried the mains as well (`mains` in tram1960.ts, mainsOn below).
// Seen: the corner of Dias da Silva and Santa Teresa (commons-145, 1963; the camera from two houses there, the poles good to 2 m), Rua Abílio Roque (delcampe-1307604158, 25 November 1956), the lattice
// mast at Tovim (commons-140, 1968, and one of the same kind on commons-128, 1959; its place good to 30 m). A guess: the two lattice masts beside that one, and the rows along the country roads (ROWS),
// which stand for the wooden poles seen about the town on commons-137, commons-143 and gaps2-83. Dossier: sites/coimbra-timeline/dossiers/year-1960/poles.md.

/** `arms`: two short cross-arms with four insulators each; `side`: three insulators one over another; `pairs`: insulators on both sides, four rows; `bare`: none. `along`: the way the wires run. */
export type Pole = { at: P; high: number; kind: 'arms' | 'side' | 'pairs' | 'bare'; along: P; thick?: number };
/** Poles seen on photographs, by the street they stand in, and which of them a wire joins. */
export const SEEN: Record<string, { poles: Pole[]; wires: [number, number][] }> = {
  'avenida-dias-da-silva': {
    poles: [
      { at: [953.7, 250.6], high: 8.8, kind: 'arms', along: [-0.98, 0.17] },
      { at: [955.3, 248.6], high: 10.5, kind: 'bare', along: [1, 0], thick: 0.14 },
      { at: [947.9, 251.6], high: 8, kind: 'side', along: [-0.98, 0.17] },
    ],
    wires: [[0, 2]],
  },
  'rua-padre-antonio-vieira-1960': { poles: [{ at: [250.7, -138], high: 6.6, kind: 'bare', along: [1, 0], thick: 0.1 }], wires: [] },
};
/** Country roads with a row of wooden poles on one side, each run of them joined by wires: a guess, set out clear of the houses by scripts/town/mains-rows.mjs. */
export const ROWS = rows.rows as unknown as Record<string, readonly (readonly P[])[]>;
/** The lattice masts by the road to Tovim: the middle one is on the photograph. */
export const LATTICE: readonly P[] = [[2310, -838], [2430, -818], [2545, -796]];
export const LATTICE_ROAD = 'rua-brigadeiro-correia-cardoso-2';
const HIGH = 9, SINK = 0.5, THIN = 0.022, LATTICE_HIGH = 12;
const UP = v3(0, 1, 0);
type V = ReturnType<typeof v3>;

/** Where the wires are held: across the way they run and over the foot, m. */
const HOLDS: Record<Pole['kind'], [number, number][]> = {
  arms: [-0.42, -0.2, 0.2, 0.42].flatMap((u): [number, number][] => [[u, -1.2], [u, -0.95]]),
  side: [[0.16, -0.25], [0.16, -0.5], [0.16, -1]],
  pairs: [0, 1, 2, 3].map((i): [number, number] => [i % 2 ? 0.2 : -0.2, -0.3 - 0.38 * i]),
  bare: [],
};
export const holdsOf = ({ at: [x, z], along: [a, b], high, kind }: Pole, foot: number) => HOLDS[kind].map(([u, h]) => v3(x - b * u, foot + high + h + 0.12, z + a * u));

function wood(kit: MeshKit, pole: Pole, foot: number, detail: Detail) {
  const { at: [x, z], along: [a, b], high, kind, thick = 0.115 } = pole, n = detail ? 3 : 7, top = thick * 0.68;
  const ring = (y: number, r: number) => Array.from({ length: n }, (_, i) => { const t = i * 2 * Math.PI / n; return v3(x + Math.cos(t) * r, foot + y, z + Math.sin(t) * r); });
  kit.material = 'timberPole'; kit.loft(ring(-SINK, thick), ring(high, top), [false, true]);
  if (detail) return;
  const on = (u: number, h: number) => v3(x - b * u, foot + high + h, z + a * u);
  kit.material = 'iron';
  if (kind === 'arms') for (const h of [-1.2, -0.95]) kit.beam(on(-0.5, h), on(0.5, h), 0.05, 0.06, UP, [true, true]);
  else for (const [u, h] of HOLDS[kind]) kit.beam(on(0, h), on(u, h), 0.025, 0.025, UP, [false, true]);
  insulators(kit, holdsOf(pole, foot));
}
/** White porcelain under each wire. */
function insulators(kit: MeshKit, holds: readonly V[]) { kit.material = 'ironWhite'; for (const { x, y, z } of holds) kit.box(x, z, y - 0.12, y, 0.035, 0.035); }
/** Wires from hold to hold, sagging a little. */
function strung(kit: MeshKit, from: readonly V[], to: readonly V[], sag: number) {
  kit.material = 'iron';
  from.forEach((a, i) => { const b = to[i % to.length], mid = a.clone().add(b).multiplyScalar(0.5); mid.y -= sag; kit.beam(a, mid, THIN, THIN, UP); kit.beam(mid, b, THIN, THIN, UP); });
}

function lattice(kit: MeshKit, [x, z]: P, foot: number, detail: Detail, [a, b]: P) {
  // measured on commons-140 against its height: the foot 0.15 of it, the long cross-arm at 0.78, 0.17 long
  const H = LATTICE_HIGH, wide = (h: number) => h < 9.4 ? 0.9 - h * 0.056 : 0.374 - (h - 9.4) * 0.105, on = (u: number, w: number, h: number) => v3(x - b * u + a * w, foot + h, z + a * u + b * w);
  const corners: P[] = [[1, 1], [1, -1], [-1, -1], [-1, 1]], at = (i: number, h: number) => { const [u, w] = corners[i % 4], r = wide(Math.max(0, h)); return on(u * r, w * r, h); };
  kit.material = 'ironPale';
  const levels = detail ? [-0.4, 9.4, H] : [-0.4, 1.7, 3.3, 4.8, 6.1, 7.3, 8.4, 9.4, 10.3, 11.1, H];
  for (let i = 0; i < 4; i++) for (let j = 1; j < levels.length; j++) {
    const [lo, hi] = [levels[j - 1], levels[j]]; kit.beam(at(i, lo), at(i, hi), 0.08, 0.08, v3(0, 0, 1), [false, j === levels.length - 1]);
    if (!detail) { const t = j % 2; kit.beam(at(i + t, lo), at(i + 1 - t, hi), 0.045, 0.045, UP); if (j > 1) kit.beam(at(i, lo), at(i + 1, lo), 0.04, 0.04, UP); }
  }
  for (const w of [-0.3, 0.3]) kit.beam(on(-1.05, w, 9.4), on(1.05, w, 9.4), 0.07, 0.07, UP, [true, true]);
  if (!detail) kit.beam(on(-0.5, 0, 11.5), on(0.5, 0, 11.5), 0.06, 0.06, UP, [true, true]);
  const holds = [on(-0.95, 0, 9.66), on(0.95, 0, 9.66), on(0, 0, H + 0.3)];
  if (!detail) { for (const u of [-0.95, 0.95]) kit.beam(on(u, -0.3, 9.4), on(u, 0.3, 9.4), 0.05, 0.05, UP); kit.material = 'iron'; for (const { x: q, y, z: w } of holds) kit.box(q, w, y - 0.27, y, 0.05, 0.05); }
  return holds;
}

/** The mains on a mast of the tram `foot` high on the ground, `to`: towards the roadway. `rows`: insulators on both sides under the top (delcampe-441037247, commons-140); `arms`: three cross-arms over the
 * roadway with four each (delcampe-1307604158). Gives the places of the wires. */
export function mainsOn(kit: MeshKit, [x, z]: P, foot: number, to: P, kind: 'rows' | 'arms'): V[] {
  const on = (u: number, h: number) => v3(x + to[0] * u, foot + h, z + to[1] * u), holds: V[] = [];
  kit.material = 'iron';
  if (kind === 'arms') for (const h of [5.55, 6.2, 6.8]) { kit.beam(on(0, h), on(2.35, h), 0.05, 0.06, UP, [false, true]); for (let i = 0; i < 4; i++) holds.push(on(0.12 + i * 0.73, h + 0.15)); }
  else for (const h of [6.95, 7.27, 7.6]) for (const u of [-0.17, 0.17]) { kit.beam(on(0, h), on(u, h), 0.025, 0.025, UP, [false, true]); holds.push(on(u, h + 0.12)); }
  insulators(kit, holds); return holds;
}
export const stringMains = (kit: MeshKit, from: readonly V[], to: readonly V[]) => strung(kit, from, to, 0.25);

/** The poles of a row, each with the way its wires run. */
export const rowOf = (run: readonly P[]): Pole[] => run.map((at, i) => { const [a, b] = [run[Math.max(0, i - 1)], run[Math.min(run.length - 1, i + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { at, high: HIGH, kind: 'pairs', along: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }; });

/** All that stands by a street. `surface`: the street as it is paved; `land`: the ground beside it. */
export function mains1960(kit: MeshKit, id: string, surface: Ground, land: Ground, detail: Detail) {
  if (detail === 2) return;
  const seen = SEEN[id];
  if (seen) {
    const feet = seen.poles.map(({ at }) => surface(...at)); seen.poles.forEach((p, i) => wood(kit, p, feet[i], detail));
    if (!detail) for (const [i, j] of seen.wires) { const [a, b] = [i, j].map((k) => holdsOf(seen.poles[k], feet[k])); strung(kit, a.slice(0, 4), b, 0.05); }
  }
  for (const run of ROWS[id] ?? []) {
    let last: V[] | null = null;
    for (const pole of rowOf(run)) { const foot = land(...pole.at), holds = holdsOf(pole, foot); wood(kit, pole, foot, detail); if (!detail && last) strung(kit, last, holds, 0.5); last = holds; }
  }
  if (id === LATTICE_ROAD) {
    const [p, , q] = LATTICE, l = Math.hypot(q[0] - p[0], q[1] - p[1]), along: P = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; let last: V[] | null = null;
    for (const at of LATTICE) { const holds = lattice(kit, at, land(...at), detail, along); if (!detail && last) strung(kit, last, holds, 1.6); last = holds; }
  }
}
