import { DOWN, UP, facade, turned, v3, type Facade, type MeshKit } from './medievalKit.ts';
import { hole, under, type Hole, type P2 } from './medievalParts.ts';
import { within } from './medievalVolumes.ts';
import { along, archivolt, bead, face, hoop, shaft } from './seVelhaParts.ts';
import type { Builder } from '../build.ts';

/**
 * The Porta Especiosa: three storeys of white stone from Ançã before the third bay of the north side, of the 1530s, given to João de Ruão. A deep
 * round door between slanting flanks, an open loggia behind balusters, a storey of niches whose cornice tops the church's own merlons.
 * MEASURED: dossiers/se-velha-brief.md, section 5 (the sheet of 1962, the survey of 2024, a photograph of 2026: they differ by 0.3 in the heights).
 * GUESSED: how deep the loggia is; the four little turrets on top while it was whole; how the cases of the two prophets looked in 1873.
 * The figures near at hand are meshes of their own, see especiosaFigures.ts; here are only their masses for the middle distance.
 * Its own frame: u along the church's wall, to the west; d out of that wall.
 */
export const portaEspeciosa: Builder = (own, it, land, detail, year) => {
  const { kit, ground } = within('portaEspeciosa', own, it, land), f = facade(kit, -9.95, -16.05, -1, 0), P = (line: readonly P2[]): P2[] => line.map(([u, d]) => { const p = f.at(u, 0, d); return [p.x, p.z]; }), both = (half: readonly P2[]): P2[] => [...half, ...half.map(([u, d]): P2 => [-u, d]).reverse()];
  const terrace = year < 1933, foot = under(ground, [-15, -21, -9.9, -11]), W = year >= 1800 && year < 1900 ? 'stoneAncaOld' : 'stoneAnca', high = year < 1800 ? 'stoneAnca' : 'stoneAncaOld';
  const lid = (line: readonly P2[], y: number) => kit.fan(P(line).map(([x, z]) => v3(x, y, z)), UP), OUT = 1.55, body = both([[-4.4, 0], [-4.4, 0.15], [-3.4, OUT]]), loggia = both([[-3.15, 0], [-3.15, 1.4]]), top = both([[-2.9, -0.5], [-2.9, 1.1]]);
  const arch: Hole = { u: 0, half: 2.5, y0: 3.24, spring: 3.25, rise: 2.5 };
  if (detail === 2) {
    kit.material = W; along(kit, P(body), [[0, foot], [0, 6.8], [0.5, 7.2], [0.5, 7.4], [0, 7.42]], false); lid(body, 7.42); along(kit, P(loggia), [[0, 7.4], [0, 12.85]], false); lid(loggia, 12.85); kit.material = high; along(kit, P(top), [[0, 12.8], [0, 17.5], [0.3, 17.8], [0.3, 17.9], [0, 17.9]], false); lid(top, 17.9); f.panel(-2.9, 2.9, 17, 17.9, 1.1); facade(kit, -9.45, -16.05, 1, 0).panel(-2.9, 2.9, 17, 17.9, 0);
    kit.material = 'stoneDark'; f.panel(-1.9, 1.9, 0, 5, OUT + 0.04); kit.material = 'dark'; f.panel(-0.9, 0.9, 0, 3.2, OUT + 0.08); f.panel(-2.4, 2.4, 8.9, 11.5, 1.45); return;
  }
  const rich = detail === 0;
  // the outer sides of the door's recess, inside the church's wall
  kit.material = W; for (const s of [-1, 1]) { const o = f.at(s, 0, 0).sub(f.at(0, 0, 0)), q = (y: number, d: number) => f.at(s * 0.96, y, d); kit.quad(q(foot, 0), q(foot, -0.56), q(4.2, -0.56), q(4.2, 0), o); }
  // the pedestals, one block with its mouldings on each side of the steps
  for (const s of [-1, 1]) {
    const half: P2[] = [[-4.45, 0], [-4.45, 0.95], [-3.7, 1.8], [-3.45, 2.05], [-2.1, 2.05], [-2.1, 0.7]], line = s < 0 ? half : half.map(([u, d]): P2 => [-u, d]).reverse(); kit.material = W;
    along(kit, P(line), rich ? [[0.1, foot], [0.1, -1.13], [0.05, -1.08], [0, -1.05], [0, 0.05], [0.07, 0.1], [0.12, 0.22], [0.12, 0.33], [0, 0.36]] : [[0, foot], [0, 0.05], [0.12, 0.2], [0, 0.36]], false); lid(line, 0.36);
  }
  // the first storey: its flat middle with the great arch, two flanks, a frieze and a cornice that break forward over the corner pilasters
  const front = facade(kit, -9.95 - OUT, -16.05, -1, 0); kit.material = W;
  for (const s of [-1, 1]) front.panel(Math.min(s * 2.1, s * 3.4), Math.max(s * 2.1, s * 3.4), 0.3, 3.25, 0);
  if (rich) front.wall(-3.4, 3.4, 3.25, 6.1, [{ ...arch, y0: 3.25 }], 12); else front.wall(-3.4, 3.4, 3.25, 6.1, [{ ...arch, y0: 3.25 }], 6);
  const broken = both([[-4.4, 0], [-4.4, 0.15], [-3.42, 1.64], [-2.6, 1.64], [-2.6, OUT]]); kit.material = W;
  along(kit, P(broken), rich ? [[0, 5.98], [0.06, 6.02], [0.06, 6.12], [0, 6.16], [0, 6.74], [0.05, 6.8], [0.14, 6.95], [0.24, 7], [0.38, 7.12], [0.5, 7.18], [0.5, 7.35], [0, 7.42]] : [[0, 6], [0, 6.8], [0.5, 7.18], [0.5, 7.35], [0, 7.42]], false); lid(broken, 7.42);
  for (const s of [-1, 1]) {
    // the corner pilaster with its panel, and the flank with a prophet in his niche
    kit.material = W; const [a, b] = [Math.min(s * 2.62, s * 3.38), Math.max(s * 2.62, s * 3.38)]; f.block(a, b, 0.36, 5.98, OUT, OUT + 0.09); if (rich) { f.block(a - 0.03, b + 0.03, 0.36, 0.6, OUT, OUT + 0.14); for (const [y0, y1, d] of [[5.15, 5.25, 0.13], [5.25, 5.75, 0.11], [5.75, 5.98, 0.17]]) f.block(a - 0.02, b + 0.02, y0, y1, OUT, OUT + d); f.surround({ u: s * 3, half: 0.24, y0: 0.85, spring: 4.95, rise: 0 }, 0.05, OUT + 0.115, 2, false); kit.material = high; f.panel(s * 3 - 0.24, s * 3 + 0.24, 0.85, 4.95, OUT + 0.11); kit.material = W; for (let k = 0; k < 9; k++) bead(f, s * 3, 1.1 + k * 0.45, OUT + 0.11, k % 2 ? 0.07 : 0.11, 4); }
    const line = P(s < 0 ? [[-4.4, 0.15], [-3.4, OUT]] : [[3.4, OUT], [4.4, 0.15]]), { f: g, half } = face(kit, line[0], line[1]), niche = hole(0, 0.86, 3.35, 5.75);
    kit.material = W; if (rich) g.wall(-half, half, 0.3, 6.05, [niche], 8, { depth: 0.36, reveal: high, back: high }); else { g.panel(-half, half, 0.3, 6.05, 0); kit.material = 'stoneDark'; g.fill(niche, 0.03, 4); }
    kit.material = W; const wallEnd = P(s < 0 ? [[-4.4, 0], [-4.4, 0.15]] : [[4.4, 0.15], [4.4, 0]]); along(kit, wallEnd, [[0, 0.3], [0, 6.05]], false);
    if (!rich) { saint(g, 0, 3.35, 1.95, 0.12, high); kit.material = W; hoop(f, s * 2.25, 5.55, 0.36, 0.08, OUT + 0.06, 8, OUT); bead(f, s * 2.25, 5.5, OUT + 0.01, 0.2, 5); continue; }
    archivolt(g, 0, niche.spring, [[0.56, 0], [0.56, 0.05], [0.47, 0.09], [0.43, 0.04], [0.43, 0]], 8, 3.35); g.block(-0.6, 0.6, 3.1, 3.33, 0, 0.16); g.surround({ u: 0, half: 0.4, y0: 1, spring: 2.7, rise: 0 }, 0.08, 0.05, 2); bead(g, 0, 1.85, 0, 0.2, 6);
    shell(g, 0, niche.spring, 0.42, -0.3);
    if (year >= 1840 && year < 1900) { kit.material = 'timber'; g.block(-0.5, 0.5, 3.0, 3.35, 0, 0.42); for (const u of [-0.5, 0.42]) g.block(u, u + 0.08, 3.35, 5.5, 0, 0.42); g.block(-0.52, 0.52, 5.5, 5.62, 0, 0.46); kit.material = 'glassClear'; g.panel(-0.42, 0.42, 3.35, 5.5, 0.38); }
    kit.material = W; hoop(f, s * 2.25, 5.555, 0.37, 0.07, OUT + 0.07, 20, OUT);
  }
  // the arch: a moulded ring, a wide soffit with two rows of coffers, a band of reliefs, a plain ring; jambs that slant in to the door
  const jamb: P2[] = [[-2.1, OUT], [-1.92, 0.78], [-1.36, 0.56], [-0.9, 0.16], [-0.9, -0.55]]; kit.material = W;
  for (const s of [-1, 1]) { const line = P(s < 0 ? jamb : jamb.map(([u, d]): P2 => [-u, d]).reverse()); along(kit, line, rich ? [[0, -1.3], [0, 3.02], [0.06, 3.08], [0.08, 3.2], [0, 3.26]] : [[0, -1.3], [0, 3.26]], false); if (rich) for (let i = 0; i < 4; i++) jambPart(kit, line, s < 0 ? i : 3 - i, i, W, high, s); }
  archivolt(f, 0, 3.25, rich ? [[2.5, OUT], [2.5, OUT + 0.1], [2.42, OUT + 0.13], [2.36, OUT + 0.07], [2.28, OUT + 0.07], [2.2, OUT + 0.12], [2.12, OUT + 0.06], [2.08, OUT - 0.06], [1.94, 0.82], [1.9, 0.76], [1.4, 0.58], [1.36, 0.6], [1.3, 0.5], [0.96, 0.2], [0.9, 0.18], [0.9, -0.3]] : [[2.5, OUT], [2.08, OUT + 0.05], [1.9, 0.76], [1.36, 0.56], [0.9, 0.16], [0.9, -0.3]], rich ? 16 : 6);
  if (rich) { for (let row = 0; row < 2; row++) for (let k = 0; k < 15; k++) coffer(f, 3.25, Math.PI * (k + 0.12) / 15, Math.PI * (k + 0.88) / 15, [2.055 - row * 0.065, 1.38 - row * 0.33], [2.0 - row * 0.065, 1.1 - row * 0.3], high); kit.material = high; for (let k = 0; k < 11; k++) { const a = Math.PI * (k + 0.5) / 11; bead(f, Math.cos(a) * 1.64, 3.25 + Math.sin(a) * 1.64, 0.64, 0.12, 5); } }
  kit.material = W; f.fill({ u: 0, half: 0.92, y0: 3.24, spring: 3.25, rise: 0.92 }, -0.28, rich ? 10 : 5); f.block(-0.95, 0.95, 3.18, 3.34, -0.5, -0.2);
  kit.material = 'timberDark'; f.panel(-0.9, 0.9, 0, 3.25, -0.52);
  if (rich) { for (const s of [-1, 1]) for (let k = 0; k < 4; k++) f.block(s * 0.45 - 0.34, s * 0.45 + 0.34, 0.12 + k * 0.78, 0.76 + k * 0.78, -0.52, -0.47); kit.material = 'dark'; f.panel(-0.012, 0.012, 0, 3.2, -0.46); }
  // the loggia: its floor, two columns between piers, three times four balusters; behind them a small arched door and two medallions
  kit.material = W; const wide = both([[-3.4, 0], [-3.4, 1.46]]); along(kit, P(wide), rich ? [[0, 7.4], [0, 7.86], [0.07, 7.9], [0.07, 8]] : [[0, 7.4], [0, 8]], false); lid(wide, 8);
  const H = 11.5, D = 1.4, deep = 0.1, X = 2.5; for (const s of [-1, 1]) { f.block(Math.min(s * X, s * 3.15), Math.max(s * X, s * 3.15), 8, H, 0, D); kit.material = W; if (rich) { const [a, b] = [Math.min(s * 2.56, s * 3.1), Math.max(s * 2.56, s * 3.1)]; f.block(a, b, 8, 8.9, D, D + 0.08); f.block(a + 0.04, b - 0.04, 8.9, 11.05, D, D + 0.05); f.block(a, b, 11.05, H, D, D + 0.1); kit.material = high; for (let k = 0; k < 4; k++) { const u = a + 0.12 + k * 0.1; f.panel(u - 0.018, u + 0.018, 9.05, 10.95, D + 0.065); } kit.material = W; } }
  kit.material = high; f.panel(-X, X, 8, H, deep); kit.quad(f.at(-X, H, deep), f.at(X, H, deep), f.at(X, H, D), f.at(-X, H, D), DOWN); kit.material = 'dark'; f.fill(hole(0, 0.96, 8, 10.6), deep + 0.03, 8);
  kit.material = W; if (rich) { archivolt(f, 0, 10.12, [[0.66, deep], [0.66, deep + 0.09], [0.5, deep + 0.07], [0.48, deep]], 8, 8); f.block(-0.5, 0.5, 9.95, 10.07, deep, deep + 0.08); for (const s of [-1, 1]) { hoop(f, s * 1.6, 9.9, 0.25, 0.06, deep + 0.07, 10, deep); bead(f, s * 1.6, 9.88, deep, 0.15, 6); } }
  for (const s of [-1, 1]) { const p = f.at(s * 0.87, 0, D - 0.17); kit.material = W; f.block(s * 0.87 - 0.2, s * 0.87 + 0.2, 8, 8.9, D - 0.37, D + 0.03); if (rich) shaft(kit, p.x, p.z, 0.15, 8.9, 9.1, 11, H, { sides: 9 }); else turned(kit, p.x, p.z, [[0.15, 8.9], [0.15, H]], 5); if (rich) { const q = f.at(s * (X - 0.04), 0, D - 0.17); shaft(kit, q.x, q.z, 0.13, 8.9, 9.1, 11, H); f.block(s > 0 ? X - 0.2 : -X, s > 0 ? X : 0.2 - X, 8, 8.9, D - 0.34, D); } }
  for (const [a, b] of [[-2.3, -1.07], [-0.67, 0.67], [1.07, 2.3]]) { kit.material = W; f.block(a, b, 8.78, 8.9, D - 0.27, D - 0.05); if (!rich) { f.panel(a, b, 8, 8.78, D - 0.16); continue; } f.block(a, b, 8, 8.1, D - 0.27, D - 0.05); for (let k = 0; k < 4; k++) { const p = f.at(a + (k + 0.5) * (b - a) / 4, 0, D - 0.16); turned(kit, p.x, p.z, [[0.07, 8.1], [0.05, 8.16], [0.105, 8.3], [0.09, 8.42], [0.045, 8.6], [0.075, 8.7], [0.075, 8.78]], 7); } }
  kit.material = W; along(kit, P(loggia), rich ? [[0, H - 0.01], [0.09, H], [0.09, 11.66], [0.12, 11.7], [0.12, 11.88], [0.05, 11.92], [0.05, 12.46], [0.1, 12.5], [0.18, 12.6], [0.32, 12.68], [0.45, 12.72], [0.45, 12.82], [0, 12.88]] : [[0, H], [0.05, 12.46], [0.45, 12.72], [0.45, 12.82], [0, 12.88]], false); lid(loggia, 12.88);
  // a little round tower on each slanting flank
  for (const s of [-1, 1]) { const p = f.at(s * 3.64, 0, 0.5), r = 0.43; kit.material = year < 1800 ? high : 'stoneSeStep'; turned(kit, p.x, p.z, rich ? [[r + 0.05, 7.4], [r + 0.05, 8], [r, 8.05], [r, 9.2], [r + 0.07, 9.27], [r + 0.07, 9.37], [r - 0.03, 9.42], [r - 0.03, 10.4], [r + 0.05, 10.47], [r + 0.05, 10.56], [r * 0.85, 10.75], [r * 0.45, 10.95], [0.06, 11.05], [0, 11.3]] : [[r, 7.4], [r, 10.5], [0, 11.2]], rich ? 10 : 6); if (rich) { kit.material = 'dark'; for (const e of [0, -s]) for (const y of [8.45, 9.65]) { const g = facade(kit, p.x - (e ? 0 : 1) * r, p.z + e * -r, e ? 0 : -1, e ? -e : 0); g.panel(-0.05, 0.05, y, y + 0.5, 0.03); } } }
  thirdStorey(kit, f, P, lid, top, high, year, rich);
  // since 1934 four steps inside the arch, a landing and four long ones that die into the rising street; before that five down to the terrace
  const list: [number, number, number, number][] = terrace ? [[-1.95, 1.95, 0.2, 0], [-1.95, 1.95, 0.65, -0.22], [-1.95, 1.95, 1.1, -0.44], [-1.95, 1.95, 1.55, -0.66], [-2.08, 2.08, 2.1, -0.88]] : [[-1.95, 1.95, 0.35, 0], [-1.95, 1.95, 0.8, -0.33], [-1.95, 1.95, 1.25, -0.66], [-1.95, 1.95, 1.7, -0.95], [-3.5, 3.45, 3.05, -1.25], [-3.5, 3.45, 3.45, -1.45], [-3.5, 3.45, 3.8, -1.65], [-3.5, 3.45, 4.2, -1.85], [-3.5, 3.45, 4.55, -2.05]];
  kit.material = 'stoneSeStep'; (rich ? list : list.filter((_, i) => i % 2 === 0)).forEach(([a, b, d, y], i, all) => f.block(a, b, all[i + 1] ? all[i + 1][3] - 0.03 : foot, y, -0.55, d));
  // the ovals beside it, seen on the photographs of 1869-90 only
  if (year >= 1850 && year < 1900) for (const u of [-5.3, 5.3]) { const oval = (a: number, b: number, d: number) => Array.from({ length: rich ? 14 : 8 }, (_, k, n = rich ? 14 : 8) => f.at(u + Math.cos(k / n * Math.PI * 2) * a, 5.6 + Math.sin(k / n * Math.PI * 2) * b, d)); kit.material = 'stoneAncaOld'; kit.fan(oval(0.85, 0.6, 0.05), f.out); kit.material = 'glass'; kit.fan(oval(0.65, 0.4, 0.08), f.out); }
};

/** A standing figure in a robe, worn or whole: a mass, not a portrait. */
function saint(f: Facade, u: number, y: number, h: number, d: number, m: string) { const p = f.at(u, 0, d); f.kit.material = m; turned(f.kit, p.x, p.z, [[h * 0.14, y], [h * 0.11, y + h * 0.3], [h * 0.14, y + h * 0.55], [h * 0.15, y + h * 0.75], [h * 0.05, y + h * 0.83], [h * 0.075, y + h * 0.9], [0, y + h]], 6); }
/** A shell in the head of a niche. */
function shell(f: Facade, u: number, y: number, r: number, d: number) { const n = 7, p = (a: number, q: number, e: number) => f.at(u + Math.cos(a) * q, y + Math.sin(a) * q, e), c = f.at(u, y, d + 0.02); for (let k = 0; k < n; k++) { const [a, b] = [Math.PI * k / n, Math.PI * (k + 1) / n], m = (a + b) / 2; f.kit.tri(c, p(a, r, d + 0.03), p(m, r, d + 0.14), f.out); f.kit.tri(c, p(m, r, d + 0.14), p(b, r, d + 0.03), f.out); } }
/** A sunk square in the soffit of the arch, drawn as a darker plate a little before it: [radius, depth] at its outer and inner edge. */
function coffer(f: Facade, yc: number, a0: number, a1: number, [r0, d0]: number[], [r1, d1]: number[], m: string) { const p = (a: number, r: number, d: number) => f.at(Math.cos(a) * r, yc + Math.sin(a) * r, d), mid = (a0 + a1) / 2; f.kit.material = m === 'stoneAnca' ? 'stoneAncaOld' : 'stoneSeMid'; f.kit.quad(p(a0, r0, d0), p(a1, r0, d0), p(a1, r1, d1), p(a0, r1, d1), f.at(-Math.cos(mid), -Math.sin(mid), 0.4).sub(f.at(0, 0, 0))); }
/** What stands before each part of the slanting jamb: a fluted pilaster, two small niches one over the other, a plain post. */
function jambPart(kit: MeshKit, line: readonly P2[], at: number, i: number, W: string, high: string, s: number) {
  const { f, half } = face(kit, line[at], line[at + 1]); kit.material = W;
  if (i === 0) { f.block(-0.3, 0.3, 0.05, 0.3, 0, 0.1); f.block(-0.26, 0.26, 0.3, 2.65, 0, 0.05); f.block(-0.3, 0.3, 2.65, 3.02, 0, 0.09); kit.material = high === 'stoneAnca' ? 'stoneAncaOld' : high; for (const u of [-0.16, -0.05, 0.06, 0.17]) f.panel(u - 0.02, u + 0.02, 0.4, 2.55, 0.07); const p = f.at(s * -0.36, 0, 0.06); kit.material = W; turned(kit, p.x, p.z, [[0.08, 0], [0.055, 0.15], [0.055, 2.75], [0.09, 3.02]], 6); }
  else if (i === 1) { for (const [y0, y1] of [[0.25, 1.4], [1.65, 2.85]]) { kit.material = 'stoneAncaOld'; f.fill(hole(0, 0.36, y0, y1), 0.025, 6); kit.material = W; f.surround(hole(0, 0.36, y0, y1), 0.06, 0.07, 6); f.block(-0.24, 0.24, y0 - 0.1, y0, 0, 0.1); } for (let k = 0; k < 4; k++) bead(f, 0, 0.45 + k * 0.22, 0.03, 0.07, 4); }
  else if (i === 2) { f.block(-half * 0.6, half * 0.6, 0.05, 3.0, 0, 0.05); }
}

/** The top storey: a niche between two smaller ones with shells, half shells falling to the corners, two half figures high up, a cornice on eleven brackets. */
function thirdStorey(kit: MeshKit, f: Facade, P: (l: readonly P2[]) => P2[], lid: (l: readonly P2[], y: number) => void, top: readonly P2[], high: string, year: number, rich: boolean) {
  const E = 1.1, g = facade(kit, f.at(0, 0, E).x, f.at(0, 0, E).z, f.out.x, f.out.z), hollow = high === 'stoneAnca' ? 'stoneAncaOld' : 'stoneSeMid', b = f.at(0, 0, -0.5); kit.material = high;
  along(kit, P([[-3, 0], [-3, E + 0.1], [3, E + 0.1], [3, 0]]), [[0, 12.85], [0, 13.3], [-0.1, 13.4]], false);
  for (const s of [-1, 1]) along(kit, P(s < 0 ? [[-2.9, -0.5], [-2.9, E]] : [[2.9, E], [2.9, -0.5]]), [[0, 13.3], [0, 17.5]], false);
  const mid = hole(0, 1.16, 13.8, 15.85), low = hole(1.42, 0.6, 13.7, 14.9), up = hole(1.9, 0.7, 15.7, 16.82);
  if (rich) { g.wall(-0.7, 0.7, 13.35, 16.95, [mid], 8, { depth: 0.4, reveal: hollow, back: hollow }); for (const s of [-1, 1]) { const [u0, u1] = [Math.min(s * 0.7, s * 2.9), Math.max(s * 0.7, s * 2.9)]; kit.material = high; g.wall(u0, u1, 13.35, 15.3, [{ ...low, u: s * low.u }], 6, { depth: 0.25, reveal: hollow, back: hollow }); kit.material = high; g.wall(u0, u1, 15.3, 16.95, [{ ...up, u: s * up.u }], 6, { depth: 0.3, reveal: hollow, back: hollow }); } }
  else { g.panel(-2.9, 2.9, 13.35, 16.95, 0); kit.material = 'stoneDark'; for (const q of [mid, low, { ...low, u: -low.u }, up, { ...up, u: -up.u }]) g.fill(q, 0.03, 4); }
  kit.material = high; along(kit, P(top), rich ? [[0, 16.93], [0.06, 16.96], [0.06, 17.1], [0, 17.13], [0, 17.5], [0.1, 17.55], [0.22, 17.68], [0.3, 17.72], [0.3, 17.9]] : [[0, 16.93], [0, 17.5], [0.3, 17.72], [0.3, 17.9]], false);
  const edge: P2[] = [[-3.2, -0.5], [-3.2, E + 0.3], [3.2, E + 0.3], [3.2, -0.5]]; if (year >= 1990) kit.material = 'lead'; lid(edge, 17.9); kit.material = high; facade(kit, b.x, b.z, -f.out.x, -f.out.z).panel(-3.2, 3.2, 17, 17.9, 0);
  // four round turrets with caps while it was whole, later the stumps of two
  const whole = year < 1800; for (const s of [-1, 1]) for (const d of whole ? [E, -0.2] : [E]) { const p = f.at(s * 2.86, 0, d); turned(kit, p.x, p.z, whole ? [[0.25, 17.9], [0.25, 18.4], [0.3, 18.45], [0.3, 18.52], [0.2, 18.75], [0, 18.95]] : [[0.24, 17.9], [0.22, 18.35], [0.17, 18.6]], rich ? 8 : 5); }
  if (!rich) { saint(g, 0.24, 13.8, 1.05, 0.08, high); for (const s of [-1, 1]) { saint(g, s * low.u, 13.7, 0.9, 0.06, high); saint(g, s * up.u, 15.7, 0.6, 0.06, high); } return; }
  for (let k = 0; k < 11; k++) { const u = -2.7 + k * 0.54; g.block(u - 0.09, u + 0.09, 17.16, 17.55, 0, 0.14); }
  for (const s of [-1, 1]) {
    for (const x of [0.76, 1.02, 1.82, 2.04]) { const p = g.at(s * x, 0, 0.12); kit.material = high; turned(kit, p.x, p.z, [[0.09, 13.42], [0.09, 13.6], [0.055, 13.66], [0.05, 14.95], [0.09, 15.1]], 6); }
    kit.material = high; const [a, c] = [Math.min(s * 0.66, s * 2.14), Math.max(s * 0.66, s * 2.14)]; g.block(a, c, 15.1, 15.2, 0, 0.2); g.block(a - 0.04, c + 0.04, 15.2, 15.3, 0, 0.27); shell(g, s * low.u, low.spring, 0.29, -0.22);
    // the fan that falls to the corner, an urn at its end
    const o = g.at(s * 2.12, 13.42, 0.03); for (let k = 0; k < 5; k++) { const p = (i: number, e: number) => { const q = i / 5 * Math.PI / 2; return g.at(s * (2.12 + Math.cos(q) * 0.68), 13.42 + Math.sin(q) * 1.05, e); }; kit.tri(o, p(k, 0.03), p(k + 0.5, 0.12), g.out); kit.tri(o, p(k + 0.5, 0.12), p(k + 1, 0.03), g.out); } const p = g.at(s * 2.76, 0, 0.1); turned(kit, p.x, p.z, [[0.07, 13.38], [0.05, 13.48], [0.13, 13.7], [0.06, 13.86], [0, 13.98]], 6);
  }
  archivolt(g, 0, mid.spring, [[0.74, 0], [0.74, 0.1], [0.64, 0.12], [0.58, 0.05], [0.58, 0]], 9, 13.8); kit.material = high; g.block(-1, 1, 15.98, 16.4, 0, 0.2); g.block(-1.12, 1.12, 16.4, 16.52, 0, 0.32);
  // the small pediment on it, still whole on Biel's plate of about 1900, later a ragged ridge of what is left (outline off the photograph of 2026)
  const broke = 1905, R: P2[] = year < broke ? [[-1.12, 16.52], [0, 17.12], [1.12, 16.52]] : [[-1.12, 16.52], [-1.08, 16.86], [-0.92, 16.9], [-0.8, 16.64], [-0.45, 16.82], [-0.3, 16.98], [-0.12, 16.9], [0.04, 17.08], [0.2, 16.92], [0.5, 16.84], [0.75, 16.66], [1.12, 16.52]], C = g.at(0, 16.52, 0.27);
  for (let k = 0; k + 1 < R.length; k++) { const [a, b] = [R[k], R[k + 1]], e = year < broke ? 0 : k % 2 * 0.06; kit.tri(C, g.at(...a, 0.24 - e), g.at(...b, 0.24 - e), g.out); kit.quad(g.at(...a, 0.24 - e), g.at(...a, 0), g.at(...b, 0), g.at(...b, 0.24 - e), g.at(a[1] - b[1], b[0] - a[0], 0).sub(g.at(0, 0, 0))); }
}
