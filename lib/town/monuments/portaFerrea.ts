import { turned } from '../../../src/world3d/landmarks/parts.ts';
import { facade, ledge, pilaster, round, shaped, v3, type MeshKit, type Detail, type Facade } from './modernParts.ts';
import { carving, curl, leaf, oval } from './carvingTools.ts';
import { atticBend, bent, columnBend, entablatureBend, face, lightBend, LINTEL, nicheBend, obelisk, OPEN, PASSAGE, pilasterBend } from './portaFerreaFrame.ts';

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
 * The lower pairs and the finials differ from the central royal figures.
 * Sizes: portaFerreaFrame.ts. */
export function ironGate(kit: MeshKit, x: number, z: number, nx: number, street: boolean, detail: Detail) {
  const f = facade(kit, x, z, nx, 0), { half, drawn, cols, tip } = face(street), edge = cols[1] + .36;
  kit.material = 'stone';
  // The jambs and the head are as thick as the wall before the passage, which is wider.
  for (const s of [-1, 1]) f.block(Math.min(s * OPEN, s * edge), Math.max(s * OPEN, s * edge), -1, LINTEL + .6, -.65, .36);
  f.block(-OPEN, OPEN, LINTEL, LINTEL + .6, -.65, .36);
  // Their backs are seen from within the passage.
  for (const [a, b, y] of [[-PASSAGE - .1, -OPEN, -1], [OPEN, PASSAGE + .1, -1], [-OPEN, OPEN, LINTEL]])
    kit.quad(f.at(a, y, -.65), f.at(b, y, -.65), f.at(b, LINTEL + .6, -.65), f.at(a, LINTEL + .6, -.65), f.out.clone().negate());
  if (detail === 2) { shaped(f, 0, [[tip - .3, LINTEL + .6], [tip - .3, 7.12], [3.5, 9.1], [1.7, 9.9], [1.7, 11.2], [0, 11.86]], 0, .6, true); return; }
  // Three plain bands frame the opening on both sides and over it.
  for (const [w, d] of [[.52, .4], [.36, .44], [.18, .47]]) {
    for (const s of [-1, 1]) f.block(Math.min(s * OPEN, s * (OPEN + w)), Math.max(s * OPEN, s * (OPEN + w)), .3, LINTEL, .36, d);
    f.block(-OPEN - w, OPEN + w, LINTEL, LINTEL + w * .9, .36, d);
  }
  for (const s of [-1, 1]) {
    const a = Math.min(s * (cols[0] - .37), s * edge), b = Math.max(s * (cols[0] - .37), s * edge);
    f.block(a - .05, b + .05, -.4, .58, .36, .98);
    f.block(a, b, .58, 1.76, .36, .67);
    f.block(a - .03, b + .03, 1.74, 1.86, .36, .76);
    // The brackets of the two sides stand at one height: the two photographs, each on its own measure, agree to 2 cm.
    bent(f, nicheBend(street, s), (g) => {
      const own = g.kit, up = street ? .071 : .351, u = s * (half + 1.91) / 2, niche = { u, half: .461, y0: 2.98 + up, spring: 4.93, rise: .48 };
      own.material = 'stoneDark'; g.fill(niche, .375, 9);
      own.material = 'stone'; g.surround(niche, .113, .43, 9);
      turned(own, u, .486, [[.089, 2.16 + up], [.154, 2.34 + up], [.364, 2.59 + up], [.447, 2.91 + up], [.49, 2.98 + up]], detail ? 5 : 10);
      if (!detail) {
        g.block(u - .496, u + .496, 2.922 + up, 3.029 + up, .36, .99);
        if (street) tablet(g, u, s === -1);
        else g.block(u - .41, u + .41, 5.58, 5.853, .36, .51);
        const bowl = carving(g, u, 0, .486);
        for (let i = -5; i <= 5; i++) {
          const a = i * .285, r = Math.sin(a), d = Math.cos(a);
          leaf(bowl, [[.14 * r, 2.305 + up, .14 * d, .009], [.363 * r, 2.572 + up, .363 * d, .039],
            [.433 * r, 2.786 + up, .433 * d, .049], [.448 * r, 2.88 + up, .448 * d, .025]], .043);
        }
      }
      if (detail) silhouette(g, u, 3.029 + up, .633, street ? 1.93 : 1.7);
    });
    for (const i of [0, 1]) {
      bent(f, columnBend(street, i, s), (g) => column(g, s * drawn[i], detail));
      obelisk(f, s * cols[i], detail);
    }
  }
  kit.material = 'stone';
  bent(f, entablatureBend(street), (g) => {
    g.kit.material = 'stone';
    g.block(-half, half, 6.71, 8, 0, .9);
    g.block(-half - .14, half + .14, 8, 8.29, 0, 1.22);
    if (detail) return;
    ledge(g, -half, half, 6.94, 7.08, 1.01, detail);
    ledge(g, -half, half, 7.79, 7.98, 1.15, detail);
    g.kit.material = 'stoneOld'; g.block(-1.75, 1.75, 7.14, 7.71, .9, .955);
  });
  kit.material = 'stone';
  // The sweeping sides of the upper storey, highest at their outer ends and again at the curl by the pilaster.
  const out = cols[1] + .2, cheek = [[out, 7.12], [out - .02, 7.9], [out - .1, 8.6], [out - .2, 9.12], [out - .36, 9.3], [out - .6, 9.12], [out - .9, 9.07], [out - 1.2, 9.2],
    [2.2, 9.42], [2.02, 9.68], [1.93, 9.98], [1.66, 10.2]] as const;
  shaped(f, 0, [...cheek, [1.6, 11], [1.84, 11.06], [1.84, 11.2]], 0, .55, true);
  // The curved pediment is broken for the figure, plastered wall shows between its two arms (portugal-441, world-308).
  kit.material = 'white'; shaped(f, 0, round(1.74, 11.19, .6, 8), 0, .43, true); kit.material = 'stone';
  bent(f, atticBend(street), (g) => {
    const own = g.kit, niche = { u: 0, half: .517, y0: 8.767, spring: 10.71, rise: .516 };
    own.material = 'stoneDark'; g.fill(niche, .571, 9);
    own.material = 'stone'; g.surround(niche, .105, .687, 9);
    g.block(-.5, .5, 8.65, 8.79, .55, 1.16); g.block(-.4, .4, 8.5, 8.65, .55, 1.02);
    if (!detail) ledge(g, -1.99, 1.99, 11.81, 12.076, .805, detail);
  });
  shaped(f, 0, [[.34, 11.19], [.31, 11.25], [.21, 11.33], [.2, 11.38], [.32, 11.48]], .5, .98);
  if (!detail) { ledge(f, -.7, .7, 10.02, 10.12, .8, detail); f.block(-.62, .62, 9.94, 10.02, .55, .7); }
  if (detail) { silhouette(f, 0, 7.9, .847, 1.9); silhouette(f, 0, 11.48, .756, 1.62); }
  for (const s of [-1, 1]) {
    bent(f, lightBend, (g) => {
      const own = g.kit, u = s * 1.035;
      own.material = 'stone'; g.block(u - .314, u + .314, 8.78, 11.078, .55, .641);
      own.material = 'glass'; g.panel(u - .226, u + .226, 8.896, 10.981, .653);
      if (detail) return;
      own.material = 'white'; g.panel(u - .025, u + .025, 8.896, 10.981, .668);
      for (let j = 1; j < 6; j++) g.panel(u - .226, u + .226, 8.876 + j * .347, 8.916 + j * .347, .667);
    });
    if (detail) continue;
    // The king's niche has its own imposts and a small cornice.
    kit.material = 'stone';
    f.block(Math.min(s * .36, s * .58), Math.max(s * .36, s * .58), 9.44, 9.58, .55, .74);
    f.block(Math.min(s * .4, s * .54), Math.max(s * .4, s * .54), 7.9, 9.44, .55, .69);
    bent(f, pilasterBend, (g) => { g.kit.material = 'stone'; pilaster(g, s * 1.546, .163, 8.498, 11.732, .752, detail); });
    kit.material = 'stone';
    for (let i = 3; i < cheek.length; i++) {
      const pt = (k: number) => f.at(s * cheek[k][0], cheek[k][1], .572);
      kit.beam(pt(i - 1), pt(i), .14, .18, f.out);
    }
    volute(f, s * 1.93, 10, .634, .21, s);
    // The great scrolls lie on the cornice between the obelisks.
    const mid = s * (cols[0] + cols[1]) / 2;
    f.block(mid - .3, mid + .3, 7.12, 7.9, .5, .6);
    volute(f, mid, 7.52, .6, .34, s);
    const arc = round(1.84, 11.19, .67, 10);
    for (let i = 1; i < arc.length - 2; i++) {
      const pt = (k: number) => f.at(s * arc[k][0], arc[k][1], .702);
      kit.beam(pt(i - 1), pt(i), .136, .2, f.out);
    }
  }
  if (street) {
    const w = OPEN - .02;
    kit.material = 'iron'; f.block(-w, w, 4.08, 4.2, .02, .16);
    if (detail) kit.quad(f.at(-w, 4.08, .02), f.at(w, 4.08, .02), f.at(w, 4.2, .02), f.at(-w, 4.2, .02), f.out.clone().negate());
    for (const u of [-w + .03, w - .03]) f.block(u - .03, u + .03, 4.2, LINTEL, .025, .154);
    f.block(-w, w, LINTEL - .06, LINTEL, .02, .16);
    const high = LINTEL - .04 - 4.2;
    if (!detail) for (const s of [-1, 1]) for (let i = -10; i <= 9; i++) {
      const u = i * .26 - .13, a = Math.max(-w, u), b = Math.min(w, u + high);
      if (b - a > .05) kit.beam(f.at(s * a, 4.2 + a - u, .09), f.at(s * b, 4.2 + b - u, .09), .03, .03, f.out);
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
