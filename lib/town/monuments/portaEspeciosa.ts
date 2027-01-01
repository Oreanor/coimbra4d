import { DOWN, UP, facade, v3 } from './medievalKit.ts';
import { under, type P2 } from './medievalParts.ts';
import { within } from './medievalVolumes.ts';
import { along } from './seVelhaParts.ts';
import { band, block, cutout, disc, moved, niche, plain, plate, pole, rings, side, slant, tray, type Frame } from './especiosaKit.ts';
import { especiosaUpper } from './especiosaUpper.ts';
import type { Builder } from '../build.ts';

/**
 * The Porta Especiosa: three storeys of white stone from Ançã before the third bay of the north side, of the 1530s, given to João de Ruão. A deep
 * round door between slanting flanks, an open loggia behind balusters, a storey of niches whose cornice tops the church's own merlons.
 * MEASURED: the three cameras of the photographs of 2026 and 2019 solved together with the city's laser scan and the survey of 2024, within 0.04,
 * see dossiers/se-velha-brief.md, section 5. Here are the walls, mouldings, niches and columns; the carving near at hand is especiosaCarving.ts, the figures
 * especiosaFigures.ts; of these only masses for the middle distance.
 * GUESSED: the western flank above the door, which no photograph here shows square, is its fellow's mirror; the turrets on top while it was whole.
 * Its own frame: u along the church's wall, to the west; y over the sill of the west door; d out of that wall. Lines of a plan are written for the left half.
 */
export const both = (half: readonly P2[]): P2[] => [...half, ...half.map(([u, d]): P2 => [-u, d]).reverse()];
/** The flanks, the front of the corner pilasters, the wall between them. */
export const FLANK: readonly [P2, P2] = [[-4.32, 0.08], [-3.17, 1.28]], PILASTER = 1.5, WALL = 1.33;
/** The bay of the saint between the two posts of a flank: its middle along the flank, how far its wall lies back. */
export const BAY = { u: 0.85, sunk: 0.13 };
export const LONG = Math.hypot(FLANK[1][0] - FLANK[0][0], FLANK[1][1] - FLANK[0][1]);
/** The left flank counted from the church's wall, the right one likewise. */
export const flank = (f: Frame, s: number) => slant(side(f, s), [-FLANK[0][0], FLANK[0][1]], [-FLANK[1][0], FLANK[1][1]]);
/** The right jamb from the leaf of the door outwards: a post, the bay with a saint, a fluted pilaster, the bay that lost its saint, the corner. */
export const JAMB: readonly P2[] = [[0.9, -0.34], [0.9, 0.02], [1.27, 0.04], [1.33, 0.1], [1.9, 0.2], [1.9, 0.24], [2.08, 0.46], [2.1, 0.46], [2.22, 1.08], [2.48, 1.12], [2.48, WALL]];
/** The rings of the arch about a middle 3.27 up: [radius, out, height where the crown is pressed]. */
export const SPRING = 3.27, SOFFIT: readonly [P2, P2] = [[2.07, 1.03], [1.98, 0.62]];
const RINGS: readonly (readonly [number, number, number?])[] = [[2.48, WALL, 2.38], [2.48, 1.45, 2.38], [2.43, 1.485, 2.345], [2.38, 1.45, 2.31], [2.31, 1.45, 2.26], [2.27, 1.48, 2.23], [2.22, 1.42, 2.2], [2.215, 1.31], [2.17, 1.29], [2.16, 1.15], [2.12, 1.1], SOFFIT[0]];
/** How deep the squares of the soffit are sunk; their ribs come with the carving. */
export const SUNK = 0.045;
const INNER: readonly P2[] = [SOFFIT[1], [1.95, 0.6], [1.93, 0.57], [1.86, 0.57], [1.84, 0.52], [1.76, 0.33], [1.74, 0.3], [1.37, 0.25], [1.35, 0.285], [1.31, 0.26], [1.28, 0.21], [1.22, 0.2], [1.2, 0.04], [0.98, 0.01], [0.965, 0.045], [0.93, 0.035], [0.91, -0.12]];

/** The colours off the photograph of 2026: the top grey until it was cleaned, the stone under the arch golden where no rain comes, the back of the loggia browner. */
export const especiosaStone = (year: number) => ({ high: year < 1800 ? 'stoneAnca' : year < 1990 ? 'stoneAncaOld' : 'carvedAncaPale', shade: year < 1800 ? 'stoneAncaOld' : 'stoneSeMid', warm: year < 1800 ? 'stoneAnca' : 'stoneBuff', deep: year < 1800 ? 'stoneAnca' : 'stoneSe' });

export const portaEspeciosa: Builder = (own, it, land, detail, year) => {
  const { kit, ground } = within('portaEspeciosa', own, it, land), f = facade(kit, -9.95, -16.05, -1, 0), P = (line: readonly P2[]): P2[] => line.map(([u, d]) => { const p = f.at(u, 0, d); return [p.x, p.z]; });
  const terrace = year < 1933, foot = under(ground, [-15, -21, -9.9, -11]), W = year >= 1800 && year < 1900 ? 'stoneAncaOld' : 'stoneAnca', { high, shade, warm, deep } = especiosaStone(year);
  const lid = (line: readonly P2[], y: number) => kit.fan(P(line).map(([x, z]) => v3(x, y, z)), UP);
  const run = (half: readonly P2[], prof: readonly P2[]) => along(kit, P(both(half)), detail ? plain(prof, detail === 1 ? 0.05 : 0.3) : prof, false);
  /** The top of a cornice from its edge inwards, of lead on the photographs of 2019 and 2026. */
  const cap = (half: readonly P2[], [out, y]: P2, inner: readonly P2[]) => { const keep = kit.material; if (year >= 1990) kit.material = 'lead'; along(kit, P(both(half)), [[out, y], [out + 0.012, y], [out + 0.012, y + 0.018], [-0.3, y + 0.03]], false); lid(both(inner), y + 0.029); kit.material = keep; };
  const walls: P2[] = [[-4.32, 0], ...FLANK, [-3.17, PILASTER], [-2.6, PILASTER]];
  kit.material = W;
  if (detail === 2) {
    const n = 4; run([...walls.slice(0, 2), walls[3]], [[0, foot], [0, SPRING]]); run([...walls.slice(0, 2), walls[3]], [[0, SPRING], [0, 6.75]]); run([...walls.slice(0, 2), walls[3]], [[0, 6.75], [0.6, 6.95], [0.6, 7.1]]); lid(both([[-4.9, 0], [-4.9, 0.3], [-3.5, 2], [-2, 2]]), 7.1);
    kit.material = 'stoneDark'; plate(f, -2.1, 2.1, foot, SPRING, PILASTER + 0.03); disc(f, 0, SPRING, 2.1, PILASTER + 0.03, n * 2, 0, Math.PI); kit.material = 'dark'; plate(f, -0.9, 0.9, 0.1, 3.3, PILASTER + 0.06);
    kit.material = 'stoneSeHigh'; block(f, -2.3, 2.3, foot, -0.5, 0.9, 1.6, 'lrb'); block(f, -3.5, 3.5, foot, terrace ? -1 : -1.5, 0, terrace ? 1.9 : 3.4, 'b');
    especiosaUpper(f, run, detail, year, { W, high, shade, deep, cap }); return;
  }
  const rich = detail === 0, N = rich ? 20 : 7;
  // the pedestals: a plinth, a die, a cap; on them the foot of the walls
  const ped: P2[] = [[-4.36, 0], [-4.36, 0.22], [-3.32, 1.56], [-3.27, 1.8], [-2.45, 1.8], [-2.27, 1.62], [-2.27, 1.1]];
  for (const s of [-1, 1]) {
    const line = P(s < 0 ? ped : ped.map(([u, d]): P2 => [-u, d]).reverse()), prof: P2[] = [[0.24, foot], [0.24, -1.14], [0.1, -1.12], [0.1, -0.99], [0.04, -0.93], [0.04, -0.87], [0, -0.84], [0, -0.01], [0.04, 0.01], [0.08, 0.06], [0.08, 0.13], [0, 0.17]];
    kit.material = deep; along(kit, line, rich ? prof : plain(prof), false); kit.fan(line.map(([x, z]) => v3(x, 0.165, z)), UP);
    const q = flank(f, s); if (rich) { const g = slant(side(f, s), [4.36, 0.22], [3.32, 1.56]); for (const [a, b] of [[0.08, 0.34], [0.46, 1.26], [1.38, 1.62]] as const) tray(g, a, b, -0.78, -0.07, [[0, 0], [0.02, 0.022], [0.05, 0.022], [0.07, 0.004]], false); }
    // the flank: a panelled foot, a shelf, a shell niche between two turned posts, a beam
    kit.material = W; const H = { u: BAY.u, half: 0.4, foot: 3.25, spring: 5.02, deep: 0.33, ribs: 11 }, back = moved(q, 0, 0, -BAY.sunk), [l, m] = [0.24, 1.43];
    plate(q, 0, LONG, 0.4, 3.25, 0); plate(q, 0, LONG, 5.68, 6.53, 0);
    if (rich) { niche(back, l, m, 3.25, 5.68, H, 14, W); tray(q, 0.44, 1.26, 0.44, 2.78, [[0, 0], [0.01, 0.03], [0.045, 0.03], [0.06, 0.005]]); plate(q, 0, l, 3.25, 5.68, 0); plate(q, m, LONG, 3.25, 5.68, 0); for (const [u, e] of [[l, 1], [m, -1]]) kit.quad(q.at(u, 3.25, -BAY.sunk), q.at(u, 3.25, 0), q.at(u, 5.68, 0), q.at(u, 5.68, -BAY.sunk), q.at(e, 0, 0).sub(q.at(0, 0, 0))); for (const [y, e] of [[3.25, UP], [5.68, DOWN]] as const) kit.quad(q.at(l, y, -BAY.sunk), q.at(m, y, -BAY.sunk), q.at(m, y, 0), q.at(l, y, 0), e); }
    else { plate(q, 0, LONG, 3.25, 5.68, 0); kit.material = 'stoneDark'; plate(q, 0.47, 1.23, 3.27, 5, 0.03); disc(q, BAY.u, 5, 0.38, 0.03, 5, 0, Math.PI); }
    kit.material = W; const shelf: P2[] = [[0, 2.86], [0.03, 2.88], [0.03, 2.93], [0.005, 2.95], [0.005, 3.07], [0.04, 3.11], [0.09, 3.17], [0.09, 3.22], [0, 3.25]], beam: P2[] = [[0.05, 5.68], [0.05, 5.77], [0.065, 5.775], [0.065, 5.87], [0.09, 5.91], [0.1, 5.95], [0, 5.98]];
    band(q, 0, LONG, rich ? shelf : plain(shelf), 0, ''); band(q, 0, LONG, rich ? beam : plain(beam), 0, '');
    for (const a of [0.12, 1.56]) {
      if (rich) { block(q, a - 0.07, a + 0.07, 0.4, 2.86, 0, 0.05, 'tb'); band(q, a - 0.07, a + 0.07, shelf, 0.05); band(q, a - 0.07, a + 0.07, [[0, 5.67], ...beam], 0.05); block(q, a - 0.06, a + 0.06, 5.98, 6.53, 0, 0.05, 'tb'); pole(q, a, 0.07, [[0.06, 3.19], [0.045, 3.36], [0.045, 4.18], [0.065, 4.2], [0.065, 4.26]], 4); pole(q, a, 0.07, [[0.045, 4.25], [0.065, 4.42], [0.045, 4.82], [0.065, 4.88], [0.035, 4.95], [0.055, 5.12], [0.035, 5.46], [0.055, 5.52], [0.075, 5.68]], 6, { smooth: true }); }
      else block(q, a - 0.05, a + 0.05, 3.25, 5.68, 0, 0.1, 'tb');
    }
    if (!rich) { kit.material = high; pole(q, BAY.u, 0.02, [[0.2, 3.25], [0.24, 4.3], [0.26, 4.72], [0.09, 4.8], [0.11, 4.96], [0, 5.06]], 6, { smooth: false }); }
    // the corner pilaster: its capital, a smooth block and a carved one over it
    kit.material = W; const g = side(f, s), [a, b] = [2.6, 3.17]; plate(g, a, b, 0.4, 6.53, PILASTER);
    if (rich) band(g, a, b, [[0, 5.5], [0.07, 5.66], [0.07, 5.74], [0.04, 5.78], [0.04, 5.94], [0.08, 5.98], [0.08, 6.03], [0, 6.05]], PILASTER);
    for (const [u, d, e] of [[a, WALL, -1], [b, FLANK[1][1], 1]]) kit.quad(g.at(u, 0.4, d), g.at(u, 0.4, PILASTER), g.at(u, 6.53, PILASTER), g.at(u, 6.53, d), g.at(e, 0, 0).sub(g.at(0, 0, 0)));
  }
  const base: P2[] = [[0.1, 0.16], [0.1, 0.24], [0.06, 0.27], [0.07, 0.3], [0.07, 0.34], [0.02, 0.38], [0, 0.41]];
  for (const s of [-1, 1]) { const half: P2[] = [[-4.32, 0], ...FLANK, [-3.17, PILASTER], [-2.6, PILASTER], [-2.6, WALL], [-2.48, WALL]]; along(kit, P(s < 0 ? half : half.map(([u, d]): P2 => [-u, d]).reverse()), rich ? base : plain(base), false); along(kit, P(s < 0 ? half.slice(0, 2) : [[4.32, 0.08], [4.32, 0]]), [[0, 0.4], [0, 6.53]], false); }
  // the middle: spandrels round the arch, two rings for the busts, a beam and the field of the frieze
  const crown = (i: number): P2 => { const a = Math.PI * (1 - i / N); return [Math.cos(a) * 2.48, SPRING + Math.sin(a) * 2.38]; };
  for (let i = 0; i < N; i++) { const [a, b] = [crown(i), crown(i + 1)]; kit.quad(f.at(...a, WALL), f.at(...b, WALL), f.at(b[0], 5.7, WALL), f.at(a[0], 5.7, WALL), f.out); } for (const s of [-1, 1]) plate(side(f, s), 2.48, 2.6, 0.4, 5.7, WALL);
  plate(f, -2.6, 2.6, 5.7, 6.53, WALL); const lintel: P2[] = [[0.015, 5.68], [0.015, 5.77], [0.03, 5.775], [0.03, 5.87], [0.045, 5.875], [0.05, 5.92], [0.08, 5.96], [0.08, 6], [0, 6.02]]; band(f, -2.6, 2.6, rich ? lintel : plain(lintel), WALL, '');
  for (const s of [-1, 1]) { const g = side(f, s); rings(g, 2.1, 5.28, rich ? [[0.42, WALL], [0.42, WALL + 0.035], [0.39, WALL + 0.055], [0.36, WALL + 0.035], [0.33, WALL + 0.04], [0.33, WALL - 0.03]] : [[0.42, WALL], [0.42, WALL + 0.05], [0.33, WALL + 0.05]], rich ? 16 : 8, 0, Math.PI * 2); if (!rich) { kit.material = 'stoneDark'; disc(g, 2.1, 5.28, 0.33, WALL + 0.01, 8); kit.material = high; pole(g, 2.1, WALL, [[0.22, 5], [0.2, 5.25], [0.07, 5.3], [0.12, 5.45], [0, 5.56]], 6, { smooth: false }); kit.material = W; } }
  if (rich) cutout(f, [[-0.09, 5.5], [0.09, 5.5], [0.11, 5.72], [-0.11, 5.72]], WALL, 1.52, [0, 5.6]);
  // the first cornice breaks forward over the pilasters
  const shelf: P2[] = [[0, 6.5], [0.03, 6.52], [0.05, 6.56], [0.05, 6.6], [0.13, 6.66], [0.17, 6.71], [0.19, 6.72], [0.4, 6.73], [0.4, 6.82], [0.43, 6.84], [0.43, 6.87], [0.49, 6.92], [0.57, 6.99], [0.61, 7.05], [0.61, 7.1]];
  const edge: P2[] = [[-4.34, 0], [-4.34, 0.1], [-3.1, 1.37], [-3.1, PILASTER], [-2.6, PILASTER], [-2.6, WALL + 0.02]]; kit.material = W; run(edge, shelf); cap(edge, [0.61, 7.095], [[-4.3, 0], [-4.3, 0.1], [-3.05, 1.3]]);
  // the jambs: a foot, the walls, a beam that carries the arch
  for (const s of [-1, 1]) {
    const line = P(s > 0 ? JAMB : JAMB.map(([u, d]): P2 => [-u, d]).reverse()), low: P2[] = [[0.08, -1.3], [0.08, 0], [0.05, 0.03], [0.05, 0.22], [0.07, 0.25], [0.07, 0.31], [0.03, 0.35], [0, 0.39]], beam: P2[] = [[0, 2.89], [0.03, 2.92], [0.04, 2.96], [0.01, 2.98], [0.01, 3.13], [0.03, 3.15], [0.09, 3.21], [0.1, 3.26], [-0.1, SPRING]];
    kit.material = warm; along(kit, line, rich ? low : plain(low), false); along(kit, line, rich ? beam : plain(beam, 0.03), false);
    const g = side(f, s), A = slant(g, JAMB[3], JAMB[4]), B = slant(g, JAMB[7], JAMB[8]);
    for (let i = 0; i + 1 < JAMB.length; i++) { const q = slant(g, JAMB[i], JAMB[i + 1]), bay = rich && (i === 3 || i === 7); plate(q, 0, q.long, 0.39, bay ? 1.86 : i === JAMB.length - 2 ? SPRING : 2.89, 0); if (bay) { const m = q.long / 2; niche(q, 0, q.long, 1.86, 2.89, { u: m, half: 0.19, foot: 1.86, spring: 2.64, deep: 0.16, ribs: i === 3 ? 7 : 0 }, 8, warm); } }
    if (!rich) { kit.material = 'stoneDark'; for (const q of [A, B]) plate(q, q.long / 2 - 0.2, q.long / 2 + 0.2, 1.85, 2.85, 0.03); kit.material = high; for (const q of [A]) pole(q, q.long / 2, 0.06, [[0.12, 1.85], [0.13, 2.5], [0.05, 2.56], [0, 2.75]], 5, { smooth: false }); pole(g, 2.37, 1.24, [[0.11, 0.3], [0.1, 3]], 5, { smooth: false }); continue; }
    for (const q of [A, B]) { const m = q.long / 2; kit.material = warm; band(q, m - 0.27, m + 0.27, [[0, 1.55], [0.05, 1.58], [0.03, 1.61], [0.03, 1.71], [0.1, 1.76], [0.1, 1.82], [0, 1.84]]); }
    kit.material = W; pole(g, 2.37, 1.24, [[0.15, 0.16], [0.15, 0.24], [0.13, 0.27], [0.145, 0.33], [0.11, 0.4], [0.097, 2.84], [0.115, 2.88], [0.1, 2.92], [0.15, 3.15]], 10); pole(g, 2.37, 1.24, [[0.1, 3.14], [0.16, 3.16], [0.16, SPRING]], 4);
  }
  // the arch; the coffers of its soffit; the plate over the door with its two brackets
  kit.material = W; const thin = <T extends readonly (number | undefined)[]>(cut: readonly T[], keep: readonly number[]) => rich ? cut : keep.map((i) => cut[i]);
  rings(f, 0, SPRING, thin(RINGS, [0, 1, 6, 11]), N); kit.material = warm; rings(f, 0, SPRING, thin(INNER, [0, 4, 6, 7, 11, 12, 13, 16]), N);
  // the undersides of the rings where they stand out over the jambs
  for (const s of [-1, 1]) { const low = [SOFFIT[0], ...[0, 3, 5, 7, 11, 12, 13, 16].map((i) => INNER[i])]; for (let i = 0; i + 1 < low.length; i++) { const [[a, d], [b, e]] = [low[i], low[i + 1]]; kit.quad(f.at(s * a, SPRING, d), f.at(s * b, SPRING, e), f.at(s * b, SPRING, -0.3), f.at(s * a, SPRING, -0.3), DOWN); } const g = side(f, s); kit.fan(([[2.49, 0.5], [1.96, 0.5], ...[11, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((i) => [RINGS[i][0], RINGS[i][1]]), [2.49, WALL]] as P2[]).map(([u, d]) => g.at(u, SPRING, d)), DOWN); }
  const sunk = SOFFIT.map(([r, d]): P2 => [r + (rich ? SUNK : 0), d]); rings(f, 0, SPRING, [SOFFIT[0], ...sunk, SOFFIT[1]], N);
  const sill: readonly P2[] = [[-0.91, 3.14], [-0.88, 3.16], [-0.82, 3.25], [-0.74, 3.325], [-0.68, 3.34], [0.68, 3.34], [0.74, 3.325], [0.82, 3.25], [0.88, 3.16], [0.91, 3.14]];
  for (let i = 0; i + 1 < sill.length; i++) { const [a, b] = [sill[i], sill[i + 1]], t = 3.42; kit.quad(f.at(...a, -0.12), f.at(...b, -0.12), f.at(b[0], t, -0.12), f.at(a[0], t, -0.12), f.out); kit.quad(f.at(...a, -0.12), f.at(...b, -0.12), f.at(...b, -0.36), f.at(...a, -0.36), f.at(a[1] - b[1] === 0 ? 0 : b[1] - a[1], -(b[0] - a[0]), 0).sub(f.at(0, 0, 0))); }
  const a0 = Math.asin(0.15 / 0.91); disc(f, 0, SPRING, 0.91, -0.12, rich ? 18 : 7, a0, Math.PI - a0); if (!rich) { kit.material = high; disc(f, 0, 3.79, 0.38, -0.08, 8); }
  // the door: two leaves of five panels, three flat ones and two cut to a ridge
  kit.material = 'timberDark'; plate(f, -0.92, 0.92, 0.05, 3.36, -0.34);
  if (rich) { for (const s of [-1, 1]) { const g = side(f, s); for (const [y0, y1, flat] of [[0.28, 0.84, 1], [0.97, 1.32, 0], [1.47, 1.98, 1], [2.15, 2.5, 0], [2.64, 3.16, 1]] as const) tray(g, 0.16, 0.77, y0, y1, (flat ? [[0, 0], [0.01, 0.03], [0.035, 0.03], [0.05, 0.005], [0.1, 0.015], [0.115, 0.045]] : [[0, 0], [0.01, 0.03], [0.035, 0.03], [0.05, 0.005], [0.16, 0.055]]).map(([i, d]): P2 => [i, d - 0.34])); } block(f, -0.03, 0.03, 0.1, 3.34, -0.34, -0.31, 'tb'); }
  // since 1934 four steps inside the arch, a landing and four long ones that die into the rising street; before that five down to the terrace
  const list: [number, number, number, number][] = terrace ? [[-1.83, 1.83, 0.42, -0.15], [-2.05, 2.05, 0.82, -0.35], [-2.14, 2.14, 1.22, -0.55], [-2.25, 2.25, 1.62, -0.75], [-2.25, 2.25, 2.05, -0.95]] : [[-1.83, 1.83, 0.42, -0.15], [-2.05, 2.05, 0.82, -0.4], [-2.14, 2.14, 1.22, -0.66], [-2.25, 2.25, 1.62, -0.91], [-3.58, 3.5, 2.9, -1.17], [-3.64, 3.52, 3.27, -1.37], [-3.7, 3.54, 3.64, -1.57], [-3.76, 3.56, 4, -1.78], [-3.82, 3.58, 4.37, -1.98]];
  kit.material = W; block(f, -0.92, 0.92, -0.2, 0.09, -0.36, 0.03, 'lrb');
  kit.material = 'stoneSeHigh'; (rich ? list : list.filter((_, i) => i % 2 === 0)).forEach(([a, b, d, y], i, all) => { const y0 = all[i + 1] ? all[i + 1][3] - 0.03 : foot; if (rich) { block(f, a, b, y0, y, -0.4, d - 0.04, 'b'); band(f, a + 0.03, b - 0.03, [[-0.01, y - 0.1], [0.035, y - 0.085], [0.035, y - 0.012], [0, y + 0.002]], d - 0.04); } else block(f, a, b, y0, y, -0.4, d, 'b'); });
  // the glazed cases the two saints of the flanks stood in on the photographs of 1869-90
  if (year >= 1840 && year < 1900 && rich) for (const s of [-1, 1]) { const q = flank(f, s); kit.material = 'timber'; block(q, 0.38, 1.38, 2.95, 3.25, 0, 0.42); for (const u of [0.38, 1.3]) block(q, u, u + 0.08, 3.25, 5.5, 0, 0.42, 'tb'); block(q, 0.36, 1.4, 5.5, 5.62, 0, 0.46); kit.material = 'glassClear'; plate(q, 0.46, 1.3, 3.25, 5.5, 0.38); }
  // the ovals beside it, seen on the same photographs only
  if (year >= 1850 && year < 1900) for (const u of [-5.3, 5.3]) { const n = rich ? 14 : 8, oval = (a: number, b: number, d: number) => Array.from({ length: n }, (_, k) => f.at(u + Math.cos(k / n * Math.PI * 2) * a, 5.6 + Math.sin(k / n * Math.PI * 2) * b, d)); kit.material = 'stoneAncaOld'; kit.fan(oval(0.85, 0.6, 0.05), f.out); kit.material = 'glass'; kit.fan(oval(0.65, 0.4, 0.08), f.out); }
  especiosaUpper(f, run, detail, year, { W, high, shade, deep, cap });
};
