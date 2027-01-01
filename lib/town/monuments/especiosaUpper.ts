import { DOWN, UP } from './medievalKit.ts';
import type { P2 } from './medievalParts.ts';
import { along } from './seVelhaParts.ts';
import { band, block, cutout, disc, flutes, moved, niche, plain, plate, pole, rings, side, slant, tray, type Frame } from './especiosaKit.ts';

// The loggia, the storey of niches over it and the round turrets of Porta Especiosa, in the frame of portaEspeciosa.ts: [along the wall, up, out].

type Run = (half: readonly P2[], prof: readonly P2[]) => void;
type Stones = { /** the lower two storeys */ W: string; /** the third, grey with age */ high: string; /** the back of the loggia */ deep: string; shade: string; /** the top of a cornice: its plan, its edge [out, up], what lies behind it */ cap: (half: readonly P2[], edge: P2, inner: readonly P2[]) => void };
/** The front of the loggia's beam, the top storey's wall, the floor its niches have in common, the front of what stands before it. */
export const BEAM = 1.47, TOP = 1.2, LEDGE = 13.1, STAGE = 1.5;
/** The middles of the balusters. */
export const BALUSTERS = [-0.475, -0.17, 0.135, 0.44, 1.215, 1.525, 1.83, 2.11, -1.225, -1.545, -1.845, -2.11] as const;

export function especiosaUpper(f: Frame, run: Run, detail: 0 | 1 | 2, year: number, m: Stones) {
  const { kit } = f, { W, high, deep, cap } = m, rich = detail === 0, x = f.at(1, 0, 0).sub(f.at(0, 0, 0)), flat = (u0: number, u1: number, d0: number, d1: number, y: number, up = UP) => kit.quad(f.at(u0, y, d0), f.at(u1, y, d0), f.at(u1, y, d1), f.at(u0, y, d1), up);
  const cornice: P2[] = [[0, 11.22], [0, 11.34], [0.015, 11.345], [0.015, 11.44], [0.03, 11.445], [0.035, 11.52], [0.07, 11.56], [0.07, 11.6], [0, 11.62], [0, 12.03], [0.04, 12.05], [0.05, 12.1], [0.13, 12.16], [0.15, 12.2], [0.34, 12.21], [0.34, 12.29], [0.37, 12.31], [0.43, 12.35], [0.5, 12.41], [0.52, 12.45], [0.52, 12.48]];
  const crown: P2[] = [[-0.02, 17.04], [0.03, 17.08], [0.03, 17.15], [0.06, 17.18], [0.06, 17.22], [0.01, 17.23], [0.01, 17.4], [0.05, 17.42], [0.38, 17.43], [0.38, 17.5], [0.41, 17.52], [0.47, 17.58], [0.48, 17.62]];
  if (detail === 2) {
    kit.material = W; run([[-3.05, 0], [-3.05, BEAM]], [[0, 7.1], [0, 12.2]]); run([[-3.05, 0], [-3.05, BEAM]], [[0, 12.2], [0.5, 12.35], [0.5, 12.5]]); flat(-3.55, 3.55, 0, BEAM + 0.5, 12.5); kit.material = 'stoneDark'; plate(f, -2.3, 2.3, 8.5, 11.2, BEAM + 0.05);
    kit.material = high; run([[-3.02, 0], [-3.02, 1.5]], [[0, 12.5], [0, LEDGE]]); flat(-3, 3, 0, 1.5, LEDGE); run([[-2.93, -0.5], [-2.93, TOP]], [[0, LEDGE], [0, 17.3]]); run([[-2.93, -0.5], [-2.93, TOP]], [[0, 17.3], [0.45, 17.45], [0.45, 17.62]]); flat(-3.38, 3.38, -0.5, TOP + 0.45, 17.62); kit.quad(f.at(-2.93, 13, -0.5), f.at(2.93, 13, -0.5), f.at(2.93, 17.62, -0.5), f.at(-2.93, 17.62, -0.5), f.out.clone().negate());
    block(f, -1, 1, LEDGE, 15.9, TOP, STAGE, 'b'); kit.material = 'stoneDark'; plate(f, -0.5, 0.5, 13.2, 15.3, STAGE + 0.05); kit.material = 'stoneSeFoot'; for (const s of [-1, 1]) pole(side(f, s), 3.34, 0.24, [[0.5, 7.1], [0.45, 10.1], [0, 11.2]], 4); return;
  }
  // the sides of what is let into the wall of the church: the doorway, the loggia
  for (const s of [-1, 1]) kit.quad(f.at(s * 2.93, -1, -0.5), f.at(s * 2.93, 13.07, -0.5), f.at(s * 2.93, 13.07, 0), f.at(s * 2.93, -1, 0), x.clone().multiplyScalar(s));
  const cut = (p: readonly P2[]) => rich ? p : plain(p), line = run;
  // the footing of the loggia breaks forward under the pilasters and the two columns; its floor lies behind the balusters
  kit.material = W; line([[-3.05, 0], [-3.05, 1.46], [-2.58, 1.46], [-2.58, 1.37], [-1.04, 1.37], [-1.04, 1.41], [-0.66, 1.41], [-0.66, 1.37]], [[0, 7.1], [0, 7.46], [0.03, 7.48], [0.06, 7.55], [0.12, 7.59], [0.12, 7.64], [0, 7.66]]); flat(-3.05, 3.05, -0.05, 1.36, 7.655);
  // what the loggia looks at: two slanting cheeks, a small door under an arch between medallions, a beam below the ceiling
  const BACK = -0.05, E = 1.88, CEIL = 11.95; kit.material = deep; for (const s of [-1, 1]) { plate(side(f, s), 0.5, E, 7.65, CEIL, BACK); } plate(f, -0.5, 0.5, 9.87, CEIL, BACK); flat(-2.6, 2.6, BACK, 1.01, CEIL, DOWN); kit.material = W; flat(-2.6, 2.6, 1.01, BEAM, 11.22, DOWN); kit.quad(f.at(-2.6, 11.22, 1.01), f.at(2.6, 11.22, 1.01), f.at(2.6, CEIL, 1.01), f.at(-2.6, CEIL, 1.01), f.out.clone().negate());
  const inner: P2[] = [[0, 10.79], [0.02, 10.8], [0.035, 10.83], [0.035, 10.86], [0.01, 10.88], [0.01, 11.06], [0.07, 11.14], [0.07, 11.18], [0, 11.19]], rear: P2[] = [[0, 11.27], [0.03, 11.28], [0.05, 11.31], [0, 11.33], [0, 11.58], [0.05, 11.62], [0.12, 11.68], [0.12, 11.74], [0, 11.76]];
  for (const s of [-1, 1]) {
    const g = side(f, s), cheek = slant(g, [2.25, 1.25], [E, 0.92]), within = slant(g, [E, 0.92], [E, BACK]), q = (c: Frame & { long: number }): Frame => { const o = c.at(0, 0, 1).sub(c.at(0, 0, 0)), e = o.dot(x) * s > 0 ? -1 : 1; return { kit, out: o.multiplyScalar(e), at: (a, y, d) => c.at(a, y, e * d) }; };
    kit.material = W; for (const c of [cheek, within]) { plate(q(c), 0, c.long, 7.65, CEIL, 0); }
    if (rich) { const l: P2[] = [[E, BACK], [E, 0.92], [2.25, 1.25], [2.6, 1.25]]; along(kit, (s > 0 ? l : l.map(([u, d]): P2 => [-u, d]).reverse()).map(([u, d]): P2 => { const p = f.at(u, 0, d); return [p.x, p.z]; }), inner, false); }
    // the pilaster, the half column beside it, the column with its pedestal
    plate(g, 2.6, 3.05, 7.65, 11.25, 1.46); if (rich) { band(g, 2.6, 3.05, [[0.04, 7.64], [0.04, 7.72], [0.02, 7.76], [0, 7.77]], 1.46); flutes(g, 2.63, 3.02, 7.8, 10.7, 1.49, 4, 0.035); for (const u of [2.63, 3.02]) kit.quad(f.at(s * u, 7.8, 1.46), f.at(s * u, 7.8, 1.49), f.at(s * u, 10.7, 1.49), f.at(s * u, 10.7, 1.46), x.clone().multiplyScalar(s * (u > 3 ? 1 : -1))); band(g, 2.62, 3.03, [[0.03, 10.69], [0.05, 10.71], [0.05, 10.75], [0.02, 10.77], [0.03, 10.95], [0.07, 11.14], [0.08, 11.17], [0.08, 11.25]], 1.46); }
    kit.quad(f.at(s * 3.05, 7.65, 0), f.at(s * 3.05, 7.65, 1.46), f.at(s * 3.05, 11.25, 1.46), f.at(s * 3.05, 11.25, 0), x.clone().multiplyScalar(s)); kit.quad(f.at(s * 2.6, 7.65, 1.25), f.at(s * 2.6, 7.65, 1.46), f.at(s * 2.6, 11.25, 1.46), f.at(s * 2.6, 11.25, 1.25), x.clone().multiplyScalar(-s)); plate(g, 2.25, 2.6, 7.65, 11.25, 1.25);
    for (const [u, a, b] of [[2.48, 2.33, 2.6], [0.85, 0.67, 1.03]] as const) {
      const d0 = u > 2 ? 1.2 : 1.04, d1 = u > 2 ? 1.41 : 1.4; block(g, a, b, 7.65, 8.49, d0, d1, 'tb'); if (rich) band({ ...g, at: g.at }, a, b, [[0.04, 7.65], [0.04, 7.72], [0, 7.76]], d1); flat(s * (a - 0.03), s * (b + 0.03), d0, d1 + 0.03, 8.57); block(g, a - 0.03, b + 0.03, 8.49, 8.57, d0, d1 + 0.03, 't');
      if (rich) tray(g, a + 0.04, b - 0.04, 7.8, 8.43, [[0, d1], [0.008, d1 + 0.015], [0.025, d1 + 0.015], [0.035, d1 + 0.003]]);
      pole(g, u, 1.24, rich ? [[0.17, 8.56], [0.17, 8.6]] : [[0.12, 8.55], [0.11, 10.85], [0.18, 11.22]], rich ? 4 : 5, { smooth: false }); if (rich) { pole(g, u, 1.24, [[0.16, 8.59], [0.16, 8.62], [0.14, 8.645], [0.13, 8.7], [0.13, 9.4], [0.108, 10.82], [0.125, 10.85], [0.108, 10.89], [0.12, 11.02], [0.155, 11.16]], 12); pole(g, u, 1.24, [[0.12, 11.15], [0.14, 11.225]], 4); }
    }
  }
  // the balustrade: small tapering pillars with square heads
  for (const [a, b] of [[-2.33, -1.03], [-0.67, 0.67], [1.03, 2.33]] as const) {
    kit.material = W; if (!rich) { block(f, a, b, 8.39, 8.57, 1.12, 1.35, 'lr'); plate(f, a, b, 7.65, 8.39, 1.24); continue; }
    block(f, a, b, 7.65, 7.77, 1.1, 1.36, 'lrb'); flat(a, b, 1.11, 1.32, 8.39, DOWN); band(f, a, b, [[-0.02, 8.39], [-0.02, 8.49], [0, 8.5], [0.02, 8.53], [0.02, 8.56], [0, 8.57]], 1.34, ''); flat(a, b, 1.11, 1.34, 8.57); kit.quad(f.at(a, 8.39, 1.11), f.at(b, 8.39, 1.11), f.at(b, 8.57, 1.11), f.at(a, 8.57, 1.11), f.out.clone().negate());
  }
  if (rich) for (const u of BALUSTERS) pole(f, u, 1.23, [[0.095, 7.77], [0.095, 7.87], [0.05, 7.94], [0.097, 8.205], [0.072, 8.225], [0.076, 8.27], [0.097, 8.3], [0.097, 8.39]], 4, { flat: 0.9 });
  // the small door at the back of it
  kit.material = 'timberDark'; plate(f, -0.5, 0.5, 7.65, 9.88, -0.6); kit.material = W; for (const s of [-1, 1]) kit.quad(f.at(s * 0.5, 7.65, -0.6), f.at(s * 0.5, 7.65, BACK), f.at(s * 0.5, 9.87, BACK), f.at(s * 0.5, 9.87, -0.6), x.clone().multiplyScalar(-s)); flat(-0.5, 0.5, -0.6, BACK, 9.87, DOWN); flat(-0.5, 0.5, -0.6, BACK, 7.655); kit.material = 'glass'; disc(f, 0, 10.27, 0.52, BACK + 0.01, rich ? 14 : 6, 0, Math.PI);
  if (rich) {
    kit.material = deep; band(f, -E, E, rear, BACK, '');
  }
  // the beam, its frieze, the second cornice, which breaks forward once more at the wall over the turret
  kit.material = W; const eaves: P2[] = [[-3.38, 0], [-3.38, 0.27], [-3.05, 0.27], [-3.05, BEAM + 0.04], [-2.56, BEAM + 0.04], [-2.56, BEAM]]; line(eaves, cornice); cap(eaves, [0.52, 12.478], [[-3.3, 0], [-3.3, 0.2], [-3, 0.2], [-3, 1.4]]); flat(-3.38, -3.05, 0, 0.27, 11.25, DOWN); flat(3.05, 3.38, 0, 0.27, 11.25, DOWN);
  // the ledge the third storey stands on, its wall; the corner pilasters, a fluted pilaster on each return
  kit.material = high; const R = 2.93; line([[-3.04, 0], [-3.04, 1.52], [-1, 1.52], [-1, 1.63], [-0.7, 1.63], [-0.7, 1.52]], [[0, 12.47], [0, 12.86], [0.02, 12.88], [0.06, 12.95], [0.09, 13.01], [0.09, 13.06], [0, 13.08]]); flat(-3.1, 3.1, -0.2, 1.53, 13.078); for (const s of [-1, 1]) flat(s * 0.68, s * 1.02, 1.52, 1.64, 13.078);
  for (const s of [-1, 1]) kit.quad(f.at(s * R, 13.07, -0.5), f.at(s * R, 13.07, TOP), f.at(s * R, 17.1, TOP), f.at(s * R, 17.1, -0.5), x.clone().multiplyScalar(s)); kit.fan([[-R, 13], [R, 13], [R, 17.6], [2.8, 17.65], [-2.8, 17.65], [-R, 17.6]].map(([u, y]) => f.at(u, y, -0.5)), f.out.clone().negate()); // the top of it stood clear above the lower church roof of 1873 and before
  for (const s of [-1, 1]) {
    const g = side(f, s), up = { u: 1.915, half: 0.37, foot: 15.6, spring: 16.37, deep: 0.42 };
    kit.material = high; if (rich) niche(moved(g, 0, 0, TOP), 1.26, R, 13.07, 17.06, up, 12, m.shade); else { plate(g, 1.26, R, 13.07, 17.06, TOP); kit.material = m.shade === 'stoneSeMid' ? 'stoneDark' : m.shade; plate(g, 1.55, 2.28, 15.56, 16.4, TOP + 0.03); disc(g, 1.915, 16.38, 0.36, TOP + 0.03, 6, 0, Math.PI); }
    kit.material = high;
    if (rich) {
      const t = moved(g, 0, 0, TOP); band(t, 1.4, 2.43, [[0, 15.5], [0.035, 15.53], [0.035, 15.59], [0, 15.6]]);
      // the corner pilaster, its two carved fields, its capital; the strip beside the middle
      block(t, 2.58, R + 0.02, 13.07, 16.86, 0, 0.05, 'tb'); band(t, 2.58, R + 0.02, [[0.05, 16.84], [0.09, 16.86], [0.09, 16.92], [0.05, 16.94], [0.05, 17.06]]);
      block(t, 0.92, 1.26, 15.8, 16.72, 0, 0.03, 'tb'); band(t, 0.92, 1.26, [[0.03, 16.7], [0.05, 16.72], [0.05, 16.77], [0.03, 16.79], [0.03, 16.95], [0.08, 17.0], [0.08, 17.06]]);
      const w = slant(g, [R, TOP], [R, -0.1]); block(w, 0, 0.32, 13.07, 16.9, 0, 0.03, 'tb'); flutes(w, 0.4, 1.28, 13.4, 16.6, 0.03, 5, 0.025, 2); band(w, 0.38, 1.3, [[0.03, 16.6], [0.05, 16.63], [0.05, 16.68], [0.03, 16.7], [0.06, 16.86], [0.06, 16.9]]); kit.quad(w.at(0.4, 13.4, 0), w.at(1.28, 13.4, 0), w.at(1.28, 13.4, 0.03), w.at(0.4, 13.4, 0.03), DOWN);
    }
  }
  plate(f, -1.26, 1.26, 15.4, 17.06, TOP); for (const s of [-1, 1]) plate(side(f, s), 0.6, 1.27, 14.4, 15.42, TOP); aedicule(f, detail, year, m);
  // the crowning cornice on eleven brackets, three more on each return
  kit.material = high; const top: P2[] = [[-R + 0.07, -0.5], [-R + 0.07, TOP + 0.01]]; line(top, crown); cap(top, [0.48, 17.618], [[-2.8, -0.5], [-2.8, 1.1]]); for (const s of [-1, 1]) kit.fan([f.at(s * 2.8, 17.62, -0.5), ...(rich ? crown : plain(crown)).map(([o, y]) => f.at(s * (R - 0.07 + o), y, -0.5))], f.out.clone().negate());
  for (let k = -5; k <= 5; k++) bracket(moved(f, 0, 0, TOP), k * 0.516, rich); if (rich) for (const s of [-1, 1]) { const w = slant(side(f, s), [R - 0.06, TOP], [R - 0.06, -0.1]); for (const a of [0.34, 0.74, 1.16]) bracket(w, a, true); }
  // four round turrets with caps while it was whole, later their stumps, the two at the back seen from above the street in the 1980s and askew in 2026
  const whole = year < 1800; for (const s of [-1, 1]) for (const d of [1.34, -0.28]) pole(side(f, s), d > 0 ? 2.91 : 2.82, d, whole ? [[0.21, 17.63], [0.21, 18.12], [0.26, 18.2], [0.16, 18.47], [0, 18.67]] : [[0.2, 17.63], [0.2, 18.44], [0, 18.56]], rich ? 8 : 4, { smooth: false });
  for (const s of [-1, 1]) turret(f, s, rich, year < 1990 ? high : 'stoneSeMid', high);
}

/** The middle of the third storey: three niches in one piece of building before the wall, with four pairs of pillars, a small pediment over the middle one. */
function aedicule(f: Frame, detail: 0 | 1 | 2, year: number, { high, shade }: Stones) {
  const { kit } = f, rich = detail === 0, Y = LEDGE - 0.02, D = STAGE, N = rich ? 14 : 6, whole = year < 1905, roof = year < 1990; kit.material = high;
  // the shallow middle niche: a wall with a blind arch in it, over that a lunette
  const q = moved(f, 0, 0, D), spring = 14.86, r = 0.58, back = 1.12, x = f.at(1, 0, 0).sub(f.at(0, 0, 0)), arc = (i: number, s = r): P2 => { const a = Math.PI * (1 - i / N); return [Math.cos(a) * s, spring + Math.sin(a) * s]; };
  for (let i = 0; i < N; i++) { const [a, b] = [arc(i), arc(i + 1)]; kit.quad(q.at(...a, -0.08), q.at(...b, -0.08), q.at(b[0], 15.5, -0.08), q.at(a[0], 15.5, -0.08), f.out); kit.quad(f.at(...a, D - 0.08), f.at(...b, D - 0.08), f.at(...b, back), f.at(...a, back), f.at(0, spring, 0).sub(f.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0))); }
  for (const s of [-1, 1]) { plate(side(f, s), r, 0.65, Y, spring - 0.2, D - 0.02); kit.quad(f.at(s * r, Y, D - 0.02), f.at(s * r, spring, D - 0.02), f.at(s * r, spring, back), f.at(s * r, Y, back), x.clone().multiplyScalar(-s)); plate(side(f, s), r, 0.97, spring - 0.2, 15.5, D - 0.08); }
  kit.material = shade; plate(f, -r, r, Y, spring, back); disc(f, 0, spring, r, back, N, 0, Math.PI); kit.material = high;
  rings(f, 0, spring, rich ? [[0.77, D - 0.08], [0.77, D - 0.03], [0.73, D], [0.68, D - 0.02], [0.62, D - 0.01], [r, D - 0.08]] : [[0.77, D - 0.08], [0.72, D], [r, D - 0.08]], N);
  if (rich) { const b = moved(f, 0, 0, back); rings(b, 0, 14.6, [[0.45, 0], [0.45, 0.03], [0.4, 0.03], [0.39, -0.02]], 12); for (const s of [-1, 1]) { block(side(b, s), 0.39, 0.45, Y, 14.6, 0, 0.03, 'tb'); band(side(b, s), 0.45, r, [[0, 14.28], [0.03, 14.3], [0.03, 14.38], [0.05, 14.41], [0.05, 14.44], [0, 14.46]]); } }
  for (const s of [-1, 1]) {
    const g = side(f, s), t = moved(g, 0, 0, D - 0.06), u = 1.47;
    // one of the two lesser niches, the pillars beside it, its beam
    kit.material = high; if (rich) niche(t, 1.07, 1.86, Y, 14.44, { u, half: 0.29, foot: 13.18, spring: 13.98, deep: 0.24, ribs: 9 }, 10, high); else { plate(t, 1.07, 1.86, Y, 14.44, 0); kit.material = shade === 'stoneSeMid' ? 'stoneDark' : shade; plate(t, 1.19, 1.75, 13.18, 14.15, 0.03); kit.material = high; }
    for (const [a, b] of [[0.64, 0.76], [0.94, 1.07], [1.86, 1.99]] as const) block(g, a, b, Y, 14.44, TOP - 0.1, D, 'tb'); block(g, 0.76, 0.94, Y, 14.44, TOP, D - 0.06, 'tb');
    pole(g, 0.85, 1.61, rich ? [[0.1, Y], [0.1, 13.12], [0.09, 13.17], [0.066, 13.22], [0.066, 13.6], [0.055, 14.28], [0.085, 14.42]] : [[0.07, Y], [0.07, 14.44]], rich ? 9 : 4); if (rich) pole(g, 0.85, 1.61, [[0.085, 14.41], [0.095, 14.45]], 4);
    const beam: P2[] = [[0, 14.43], [0.01, 14.44], [0.01, 14.5], [0.025, 14.505], [0.025, 14.56], [0.04, 14.58], [0.1, 14.62], [0.12, 14.66], [0.12, 14.7], [0, 14.72]], b = (p: readonly P2[]) => rich ? p : plain(p, 0.04);
    band(g, 0.64, 2, b(beam), D); kit.quad(f.at(s * 0.58, 14.43, TOP), f.at(s * 2, 14.43, TOP), f.at(s * 2, 14.43, D), f.at(s * 0.58, 14.43, D), DOWN); kit.quad(f.at(s * 0.58, 14.72, back), f.at(s * 2, 14.72, back), f.at(s * 2, 14.72, D), f.at(s * 0.58, 14.72, D), UP); kit.quad(f.at(s * 2, 14.43, TOP), f.at(s * 2, 14.43, D), f.at(s * 2, 14.72, D), f.at(s * 2, 14.72, TOP), x.clone().multiplyScalar(s));
    if (rich) { band(g, 0.75, 0.95, beam, D + 0.17); for (const e of [0.75, 0.95]) kit.quad(f.at(s * e, 14.43, D), f.at(s * e, 14.43, D + 0.17), f.at(s * e, 14.72, D + 0.17), f.at(s * e, 14.72, D), x.clone().multiplyScalar(s * (e > 0.8 ? 1 : -1))); kit.quad(f.at(s * 0.75, 14.43, D), f.at(s * 0.95, 14.43, D), f.at(s * 0.95, 14.43, D + 0.17), f.at(s * 0.75, 14.43, D + 0.17), DOWN); kit.quad(f.at(s * 0.75, 14.72, D), f.at(s * 0.95, 14.72, D), f.at(s * 0.95, 14.72, D + 0.17), f.at(s * 0.75, 14.72, D + 0.17), UP); }
    // the round pediment of it, whole until about 1900, then three stubs (outline off the photograph of 2026)
    const bow = (c: number): P2 => { const a = (c - 1.47) / 0.62; return [c, 14.72 + 0.3 * Math.sqrt(Math.max(0, 1 - a * a * 0.86)) - 0.08]; }, stub: P2[][] = whole ? [[[1, 14.71], [1, 14.78], ...[1.1, 1.25, 1.47, 1.69, 1.84].map(bow), [1.94, 14.78], [1.94, 14.71]]] : [[[1.93, 14.71], [1.96, 14.8], [1.84, 14.86], [1.66, 14.8], [1.6, 14.71]], s < 0 ? [[1.64, 14.71], [1.6, 14.78], [1.34, 15], [1.3, 14.71]] : [[1.58, 14.71], [1.55, 14.95], [1.45, 15.08], [1.36, 14.92], [1.34, 14.71]], [[1.14, 14.71], [1.12, 14.8], [1, 14.86], [0.98, 14.71]]];
    if (rich || whole) for (const l of stub) cutout(g, l, TOP, D - 0.02, [l.reduce((e, p) => e + p[0], 0) / l.length, 14.75]);
    // the upper pillar beside the arch, its field with a small round
    block(g, 0.85, 0.97, 14.72, 15.5, TOP, D + 0.04, 'tb'); if (rich) { band(g, 0.85, 0.97, [[0.02, 14.72], [0.02, 14.8], [0, 14.82]], D + 0.04); band(g, 0.85, 0.97, [[0, 15.34], [0.015, 15.35], [0.015, 15.38], [0, 15.4], [0.03, 15.47], [0.03, 15.5]], D + 0.04); rings(g, 0.71, 15.35, [[0.1, D - 0.08], [0.1, D - 0.05], [0.075, D - 0.05], [0.07, D - 0.08]], 10, 0, Math.PI * 2); }
    // the scroll that leans on it from the corner, a pedestal with a vase at its foot
    cutout(g, [[1.99, Y], [2.76, Y], [2.76, 13.42], [2.7, 13.66], [2.6, 13.76], [2.5, 13.72], [2.42, 13.74], [2.28, 13.84], [2.17, 13.98], [2.15, 14.16], [2.1, 14.28], [1.99, 14.34]], TOP, TOP + 0.12, [2.1, 13.3]);
    block(g, 2.77, 3.13, Y, 13.48, TOP - 0.3, 1.57, 'tb'); block(g, 2.73, 3.17, 13.48, 13.6, TOP - 0.3, 1.61);
    pole(g, 2.97, 1.37, rich ? [[0.1, 13.6], [0.055, 13.66], [0.055, 13.82], [0.13, 13.95], [0.165, 14.14], [0.14, 14.27], [0.055, 14.33], [0.085, 14.46], [0.05, 14.52], [0.06, 14.6], [0, 14.76]] : [[0.05, 13.6], [0.14, 14.15], [0.06, 14.4], [0, 14.7]], rich ? 9 : 5);
  }
  // the beam over the arch, a strip of carving, the pediment: whole on Biel's plate of about 1900 and still on the slide of 1982-90 (PT/CPF/NC/002/0040/000100), later a ragged ridge; the year between is a guess
  kit.material = high; const beam: P2[] = [[0, 15.49], [0.01, 15.5], [0.02, 15.54], [0, 15.56], [0, 15.82], [0.03, 15.84], [0.045, 15.87], [0.12, 15.875], [0.12, 15.91], [0.15, 15.94]];
  band(f, -0.97, 0.97, rich ? beam : plain(beam), D + 0.04); const ends = rich ? beam : plain(beam); for (const s of [-1, 1]) for (let i = 0; i + 1 < ends.length; i++) { const [[a, y], [b, z]] = [ends[i], ends[i + 1]], U = s * 0.97; kit.quad(f.at(U + s * a, y, TOP), f.at(U + s * a, y, D + 0.04), f.at(U + s * b, z, D + 0.04), f.at(U + s * b, z, TOP), x.clone().multiplyScalar(s * (z - y)).add(UP.clone().multiplyScalar(a - b))); }
  kit.quad(f.at(-0.97, 15.49, TOP), f.at(0.97, 15.49, TOP), f.at(0.97, 15.49, D + 0.04), f.at(-0.97, 15.49, D + 0.04), DOWN); kit.quad(f.at(-1.12, 15.94, TOP), f.at(1.12, 15.94, TOP), f.at(1.12, 15.94, D + 0.19), f.at(-1.12, 15.94, D + 0.19), UP);
  cutout(f, [[-1.05, 15.93], [1.05, 15.93], [0, 16.34]], TOP, D + 0.04, [0, 16.02]);
  if (roof || !rich) for (const s of [-1, 1]) { // the two slopes of its moulding, each a bar along the edge; what is left of them on the photographs comes with the carving
    const g = side(f, s), a: P2 = [1.11, 15.94], b: P2 = [0, 16.38], l = Math.hypot(1.11, 0.44), n: P2 = [0.44 / l, 1.11 / l], p = (t: number, o: number, d: number) => g.at(a[0] + (b[0] - a[0]) * t + n[0] * o, a[1] + (b[1] - a[1]) * t + n[1] * o, d), M: P2[] = [[-0.06, D + 0.04], [-0.03, D + 0.1], [0, D + 0.2], [0.05, D + 0.24], [0.07, D + 0.24], [0.07, TOP]];
    for (let i = 0; i + 1 < M.length; i++) { const [[o, d], [v, e]] = [M[i], M[i + 1]]; kit.quad(p(0, o, d), p(1, o, d), p(1, v, e), p(0, v, e), p(0, d - e, v - o).sub(p(0, 0, 0))); } kit.fan(M.map(([o, d]) => p(0, o, d)), x.clone().multiplyScalar(s));
  }
}

/** A round turret on a flank: a balustraded foot along the slant, a drum with a doorway, a lesser one with small arches, a cap and a lantern. */
/** A bracket of the crowning cornice: a roll against the wall, a hollow, a box under the slab. */
export function bracket(t: Frame, u: number, rich: boolean) {
  const w = 0.095, cut: P2[] = [[0, 17.17], [0.1, 17.17], [0.155, 17.21], [0.14, 17.28], [0.18, 17.33], [0.31, 17.345], [0.34, 17.38], [0.34, 17.43]]; if (!rich) { block(t, u - w, u + w, 17.25, 17.43, 0, 0.3, 't'); return; }
  for (let i = 0; i + 1 < cut.length; i++) { const [[a, y], [b, z]] = [cut[i], cut[i + 1]]; t.kit.quad(t.at(u - w, y, a), t.at(u + w, y, a), t.at(u + w, z, b), t.at(u - w, z, b), t.out.clone().multiplyScalar(z - y).add(UP.clone().multiplyScalar(a - b - 1e-4))); for (const e of [-1, 1]) t.kit.tri(t.at(u + e * w, 17.43, 0), t.at(u + e * w, y, a), t.at(u + e * w, z, b), t.at(e, 0, 0).sub(t.at(0, 0, 0))); }
}
/** The line of the rail before a turret, out of the wall to the flank of the loggia, and the way its door looks. */
export const RAIL: readonly [P2, P2] = [[4.24, 0.06], [3.07, 1.14]], DOOR = 0.86;
function turret(f: Frame, s: number, rich: boolean, stone: string, high: string) {
  const { kit } = f, g = side(f, s), U = 3.34, D = 0.24, [a, b] = RAIL, q = slant(g, a, b), L = q.long; kit.material = stone;
  const lid = (y: number, o: number, n: typeof UP) => kit.fan([g.at(3, y, 0), g.at(a[0], y, 0), q.at(0, y, o), q.at(L, y, o), g.at(3, y, b[1])], n);
  // its balcony: a footing, a rail on two posts, the drum seen between them
  band(q, 0, L, rich ? [[0.02, 7.1], [0.02, 7.42], [0.06, 7.46], [0.12, 7.54], [0.12, 7.6], [0.02, 7.66]] : [[0.02, 7.1], [0.02, 7.45], [0.1, 7.6], [0.02, 7.66]], 0); band(q, 0, L, [[0, 8.4], [0.03, 8.44], [0.1, 8.48], [0.1, 8.55], [0, 8.58]], 0); lid(8.575, 0.03, UP); lid(8.4, 0, DOWN); lid(7.655, 0.03, UP);
  for (const [y, z] of [[7.1, 7.66], [8.4, 8.58]] as const) kit.quad(g.at(a[0], y, -0.02), g.at(a[0], y, a[1]), g.at(a[0], z, a[1]), g.at(a[0], z, -0.02), g.at(1, 0, 0).sub(g.at(0, 0, 0)));
  for (const [u, v] of [[0, 0.34], [L - 0.3, L]] as const) { block(q, u, v, 7.65, 8.41, -0.2, 0, 'tb'); if (rich) block(q, u + 0.03, v - 0.03, 8.57, 8.92, -0.2, -0.02, 'b'); }
  pole(g, U, D, rich ? [[0.47, 7.65], [0.47, 8.88], [0.5, 8.91], [0.49, 8.96], [0.435, 8.98], [0.435, 9.81], [0.46, 9.84], [0.44, 9.89], [0.53, 9.95], [0.53, 10.04], [0.31, 10.1], [0.3, 10.66], [0.345, 10.71], [0.345, 10.8], [0.3, 10.84], [0.26, 10.95], [0.17, 11.05], [0.07, 11.09], [0.07, 11.25], [0, 11.31]] : [[0.47, 7.65], [0.44, 9.9], [0.53, 10], [0.3, 10.1], [0.33, 10.7], [0, 11.2]], rich ? 12 : 6);
  if (!rich) return;
  // the doorway of the drum looks out square to the flank; above, slits in pairs
  const look = (e: number, r: number): Frame => { const n: P2 = [Math.cos(e), Math.sin(e)], o = g.at(n[0], 0, n[1]).sub(g.at(0, 0, 0)); return { kit, out: o, at: (v, y, d) => g.at(U + n[0] * (r + d) - n[1] * v, y, D + n[1] * (r + d) + n[0] * v) }; };
  kit.material = 'dark'; plate(look(DOOR, 0.435), -0.1, 0.1, 8.97, 9.42, 0.006); for (const e of [-0.02, 1.02, 2.06]) for (const o of [-0.12, 0.12]) { const w = look(e + o, 0.3); plate(w, -0.026, 0.026, 10.42, 10.53, 0.006); disc(w, 0, 10.53, 0.026, 0.006, 4, 0, Math.PI); }
  // over the second cornice, where it breaks forward at the wall, a tall pedestal with a slender vase, measured on the slide of 1982-90 and the photograph of 2026
  kit.material = high; block(g, 3.1, 3.37, 12.48, 13.62, -0.1, 0.27, 'tb'); block(g, 3.06, 3.41, 13.62, 13.7, -0.1, 0.31);
  pole(g, 3.235, 0.13, [[0.12, 13.7], [0.05, 13.8], [0.12, 13.92], [0.07, 14.12], [0.075, 14.3], [0, 14.6]], 7);
}
