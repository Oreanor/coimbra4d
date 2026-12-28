import { turned } from '../../../src/world3d/landmarks/parts.ts';
import { facade, ledge, pilaster, round, shaped, v3, type MeshKit, type Detail, type Facade } from './modernParts.ts';
import { carving, curl, leaf, oval } from './carvingTools.ts';

function silhouette(f: Facade, x: number, y: number, depth: number, h: number) {
  const p = f.at(x, y, depth);
  f.kit.material = 'stone';
  turned(f.kit, p.x, p.z, [[.15 * h, y], [.12 * h, y + .76 * h], [.065 * h, y + .82 * h], [.065 * h, y + .98 * h]], 5);
}
/** Tapered carved strip curling out of the flat cheek of a scroll. */
function volute(f: Facade, x: number, y: number, d: number, r: number, hand: number, n = 15) {
  const { kit, out } = f;
  const point = (i: number, edge: number) => {
    const t = i / n, a = t * 2.45 * Math.PI, l = r * (1 - .86 * t + edge * .105);
    return f.at(x + hand * l * Math.cos(a), y + l * Math.sin(a), d + (edge ? 0 : .075));
  };
  for (let i = 0; i < n; i++) for (const edge of [-1, 1])
    kit.quad(point(i, edge), point(i + 1, edge), point(i + 1, 0), point(i, 0), out);
}

/** Portunhos limestone. Projecting bases, lower carved drums,
 * fluted shafts and a return in the entablature above each capital. */
function column(f: Facade, x: number, detail: Detail) {
  const { kit } = f, p = f.at(x, 0, .59);
  kit.material = 'stone';
  f.block(x - .42, x + .42, .18, 1.65, .35, 1);
  if (detail) {
    f.block(x - .28, x + .28, 1.65, 6.74, .36, .86);
    return;
  }
  f.block(x - .46, x + .46, .22, .45, .34, 1.064);
  f.block(x - .46, x + .46, 1.51, 1.66, .34, 1.09);
  turned(kit, p.x, p.z, [[.405, 1.66], [.405, 1.77], [.325, 1.85], [.317, 3.11],
    [.338, 3.163], [.304, 3.21], [.244, 6.09], [.291, 6.16], [.291, 6.28], [.405, 6.61]], 10);
  // Narrow facets on the exposed half of the shaft.
  const flute = (a: number, y: number, r: number) => f.at(x + Math.sin(a) * r, y, .59 + Math.cos(a) * r);
  for (let j = -4; j <= 4; j++) {
    const a = j * .349;
    for (const sign of [-1, 1]) {
      const t = a + sign * .106;
      kit.quad(flute(a, 3.21, .332), flute(t, 3.21, .303), flute(t, 6.09, .244), flute(a, 6.09, .273), f.out);
    }
  }
  for (const s of [-1, 1]) {
    volute(f, x + s * .227, 6.49, .936, .128, s, 9);
    kit.beam(f.at(x + s * .09, 6.18, .86), f.at(x + s * .29, 6.55, .946), .085, .08, f.out);
  }
  f.block(x - .424, x + .424, 6.59, 6.72, .39, 1.013);
  f.block(x - .452, x + .452, 6.72, 7.98, .87, 1.122);
  f.block(x - .494, x + .494, 6.91, 7.06, .94, 1.184);
  f.block(x - .487, x + .487, 7.77, 8.12, .94, 1.19);
}

/** Only strokes legible on the Rua Larga photograph. The last digit on
 * the worn right tablet is intentionally left out. */
function tablet(f: Facade, x: number, left: boolean) {
  const c = carving(f, x, 5.745, .517);
  f.kit.material = 'stoneOld';
  f.block(x - .367, x + .367, 5.601, 5.889, .36, .51);
  f.kit.material = 'stone';
  for (const s of [-1, 1]) {
    const h = 5.745 + .134 * s;
    f.block(x - .394, x + .394, h - .014, h + .014, .5, .539);
    curl(c, s * .408, 0, -.015, .099, s, -.227, 9);
    for (const k of [-1, 1]) curl(c, s * .161, k * .164, -.018, .073, s, 0, 7);
  }
  const stroke = (...points: number[][]) => leaf(c, points.map(([u, v]) => [u, v, -.007, .01]), .018);
  if (left) {
    stroke([-.336, -.095], [-.265, .099], [-.192, -.095]);
    stroke([-.303, -.019], [-.224, -.019]);
    for (const u of [-.161, .009]) stroke([u, -.096], [u, .093], [u + .129, -.093], [u + .129, .096]);
    oval(c, .251, 0, -.007, .082, .098, .011);
  } else {
    stroke([-.309, .071], [-.275, .096], [-.275, -.089]);
    stroke([-.311, -.09], [-.24, -.09]);
    stroke([-.066, .098], [-.129, .066], [-.17, .013], [-.17, -.051]);
    oval(c, -.108, -.037, -.007, .061, .055, .011, 10);
    stroke([.012, .094], [.129, .094], [.058, .014], [.105, .011], [.139, -.037],
      [.115, -.076], [.074, -.096], [.028, -.091], [.007, -.07]);
  }
}

/** Two readings of the same portal (Craveiro & Trindade, 2019, pp. 14–17).
 * The lower pairs and the finials differ from the central royal figures. */
export function ironGate(kit: MeshKit, x: number, z: number, nx: number, half: number, detail: Detail) {
  const f = facade(kit, x, z, nx, 0), street = nx > 0;
  kit.material = 'stone';
  if (detail === 2) { shaped(f, 0, [[half * .7, 6.8], [half * .55, 11.6], [0, 13.2]], 0, .6, true); return; }
  for (const s of [-1, 1]) {
    const a = Math.min(s * 1.91, s * half), b = Math.max(s * 1.91, s * half);
    f.block(a, b, -1, 6.72, 0, .36);
    f.block(a - .08, b + .08, -.4, .26, .36, 1.09);
    f.block(a, b, .26, 1.56, .36, .698);
    const u = s * (half + 1.91) / 2, niche = { u, half: .461, y0: 2.98, spring: 4.93, rise: .48 };
    kit.material = 'stoneDark'; f.fill(niche, .375, 9);
    kit.material = 'stone'; f.surround(niche, .113, .43, 9);
    const p = f.at(u, 0, .486);
    turned(kit, p.x, p.z, [[.089, 2.16], [.154, 2.34], [.364, 2.59], [.447, 2.91], [.49, 2.98]], detail ? 5 : 10);
    if (!detail) {
      f.block(u - .496, u + .496, 2.922, 3.029, .36, .956);
      if (street) tablet(f, u, s === -1);
      else f.block(u - .41, u + .41, 5.58, 5.853, .36, .51);
      const bowl = carving(f, u, 0, .486);
      for (let i = -5; i <= 5; i++) {
        const a = i * .285, r = Math.sin(a), d = Math.cos(a);
        leaf(bowl, [[.14 * r, 2.305, .14 * d, .009], [.363 * r, 2.572, .363 * d, .039],
          [.433 * r, 2.786, .433 * d, .049], [.448 * r, 2.88, .448 * d, .025]], .043);
      }
    }
    if (detail) silhouette(f, u, 3.03, .578, 1.878);
    for (const q of [2.28, half - .36]) column(f, s * q, detail);
  }
  kit.material = 'stone';
  f.block(-half, half, 6.71, 8, 0, .9);
  f.block(-half - .14, half + .14, 8, 8.29, 0, 1.22);
  f.block(-2.01, 2.01, 6.2, 6.73, -.2, .55);
  if (!detail) {
    ledge(f, -2.04, 2.04, 6.37, 6.53, .673, detail);
    ledge(f, -half, half, 6.94, 7.08, 1.01, detail);
    ledge(f, -half, half, 7.79, 7.98, 1.15, detail);
    kit.material = 'stoneOld'; f.block(-1.91, 1.91, 7.14, 7.71, .9, .955);
    kit.material = 'stone';
  }
  // Broad shoulders behind the two coils. The inner square lights
  // start above the curve (world-308).
  const cheek = [[half - .127, 8.29], [half - .194, 9.25], [half - .41, 9.53],
    [half - .643, 9.61], [2.615, 9.673], [2.265, 9.816], [2.08, 10.062],
    [2.02, 10.43], [1.736, 10.59]] as const;
  shaped(f, 0, [...cheek, [1.736, 11.86], [1.96, 11.92], [1.96, 12.06]], 0, .55, true);
  shaped(f, 0, round(1.96, 12.039, .856, 8), 0, .64, true);
  const niche = { u: 0, half: .517, y0: 8.767, spring: 10.71, rise: .516 };
  kit.material = 'stoneDark'; f.fill(niche, .571, 9);
  kit.material = 'stone'; f.surround(niche, .105, .687, 9);
  f.block(-.59, .59, 8.457, 8.79, .55, 1.04);
  if (detail) silhouette(f, 0, 8.795, .803, 2.06);
  for (const s of [-1, 1]) {
    const u = s * 1.035;
    kit.material = 'stone'; f.block(u - .314, u + .314, 8.78, 11.078, .55, .641);
    kit.material = 'glass'; f.panel(u - .226, u + .226, 8.896, 10.981, .653);
    if (detail) continue;
    kit.material = 'white'; f.panel(u - .025, u + .025, 8.896, 10.981, .668);
    for (let j = 1; j < 6; j++) f.panel(u - .226, u + .226, 8.876 + j * .347, 8.916 + j * .347, .667);
    kit.material = 'stone';
    pilaster(f, s * 1.546, .163, 8.498, 11.732, .752, detail);
    for (let i = 1; i < cheek.length; i++) {
      const pt = (k: number) => f.at(s * cheek[k][0], cheek[k][1], .572);
      kit.beam(pt(i - 1), pt(i), .151, .183, f.out);
    }
    volute(f, s * 1.975, 10.412, .634, .223, s);
    volute(f, s * (half - .689), 8.94, .583, .387, s);
    const arc = round(1.96, 12.039, .856, 8);
    for (let i = 1; i < arc.length; i++) {
      const pt = (k: number) => f.at(s * arc[k][0], arc[k][1], .702);
      kit.beam(pt(i - 1), pt(i), .136, .214, f.out);
    }
  }
  kit.material = 'stone';
  ledge(f, -1.99, 1.99, 11.81, 12.076, .805, detail);
  f.block(-.368, .368, 12.422, 12.859, .568, 1);
  if (detail) silhouette(f, 0, 12.86, .756, 1.447);
  if (street) {
    kit.material = 'iron'; f.block(-1.9, 1.9, 4.1, 4.23, .02, .16);
    for (const u of [-1.88, 1.88]) f.block(u - .042, u + .042, 4.21, 6.2, .025, .154);
    f.block(-1.9, 1.9, 6.134, 6.2, .02, .16);
    if (!detail) for (const s of [-1, 1]) for (let i = -10; i <= 5; i++) {
      const u = i * .35, a = Math.max(-1.9, u), b = Math.min(1.9, u + 2.01);
      kit.beam(f.at(s * a, 4.2 + a - u, .09), f.at(s * b, 4.2 + b - u, .09), .036, .036, f.out);
    }
  }
}

/** The barrel vault sits behind both square lintels. 42 coffers are
 * documented. The subdivision across the span is an estimate. */
export function gateVault(kit: MeshKit, detail: Detail) {
  const p = (t: number, x: number, inset = 0) => {
    const a = Math.PI * (t - .5);
    return v3(x, 6.2 + (1.9 - inset) * Math.cos(a), -82.5 + (1.9 - inset) * Math.sin(a));
  };
  const n = detail ? 6 : 18;
  kit.material = 'plaster';
  for (let i = 0; i < n; i++) {
    const a = i / n, b = (i + 1) / n;
    kit.quad(p(a, 32.4), p(a, 45.4), p(b, 45.4), p(b, 32.4), v3(0, -1, 0));
    for (const x of [32.4, 45.4])
      kit.tri(v3(x, 6.2, -82.5), p(a, x), p(b, x), v3(x < 39 ? 1 : -1, 0, 0));
  }
  if (detail === 2) return;
  for (const s of [-1, 1]) {
    const f = facade(kit, 38.9, -82.5 + s * 1.9, 0, -s);
    kit.material = 'stone'; ledge(f, -6.5, 6.5, 5.85, 6.19, .22, detail);
    f.block(-6.5, 6.5, 0, .46, 0, .112);
    for (let i = -3; i <= 3; i++) pilaster(f, i * 2.034, .174, .46, 5.87, .14, detail);
    if (!detail) for (let i = 0; i < 6; i++) {
      const u = (i - 2.5) * 2.034;
      kit.material = 'stoneOld'; f.block(u - .611, u + .611, 1.19, 2.417, 0, .05);
      kit.material = 'stoneDark'; f.panel(u - .51, u + .51, 1.3, 2.31, .06);
    }
  }
  if (detail) return;
  kit.material = 'stone';
  for (let j = 0; j <= 7; j++) for (let i = 0; i < n; i++) {
    const x = 32.5 + j * 12.8 / 7;
    kit.beam(p(i / n, x, .065), p((i + 1) / n, x, .065), .16, .15, v3(1, 0, 0));
  }
  for (let i = 1; i < 6; i++) kit.beam(p(i / 6, 32.5, .065), p(i / 6, 45.3, .065), .14, .15, v3(0, 1, 0));
  // Porta Férrea.jpg: each field is divided into four rectangles.
  for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) {
    const x = 32.5 + j * 12.8 / 7, mid = x + 6.4 / 7;
    kit.beam(p((i + .5) / 6, x, .026), p((i + .5) / 6, x + 12.8 / 7, .026), .059, .046, v3(0, 1, 0));
    kit.beam(p(i / 6, mid, .029), p((i + 1) / 6, mid, .029), .059, .046, v3(1, 0, 0));
  }
  for (let i = 1; i < 6; i++) for (let j = 1; j < 7; j++) {
    const x = 32.5 + j * 12.8 / 7, t = i / 6, r = (i + j) % 2 ? .137 : .231;
    const at = (a: number) => p(t + r * Math.cos(a) / 6, x + r * Math.sin(a), .15);
    const out = p(t, x, .18).sub(p(t, x));
    for (let k = 0; k < 8; k++) kit.tri(p(t, x, .25), at(k * Math.PI / 4), at((k + 1) * Math.PI / 4), out);
  }
}
