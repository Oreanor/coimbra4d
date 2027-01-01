import { turned } from '../../../src/world3d/landmarks/parts.ts';
import { facade, finial, footOf, ledge, shaped, steps, v3, window, wing, type Box, type Detail, type Facade, type Ground, type MeshKit } from './modernParts.ts';
import { steepRoof } from '../../../src/world3d/landmarks/gothic.ts';

// In the frame of the Paço. The frontal elevation (SIPA DES.00041357), Bobone's
// view from below and Novais's close-up of 1952 are in the Joanina dossier.
const body: Box = [-65.7, -34.4, -30, -16.2];
const opening = { u: 0, half: 1.55, y0: 0.85, spring: 6.42, rise: 1.55 };

function oval(f: Facade, u: number, y: number, w: number, h: number, d: number, matter: string, n = 12) {
  f.kit.material = matter;
  f.kit.fan(Array.from({ length: n }, (_, i) => {
    const a = i * Math.PI * 2 / n;
    return f.at(u + w * Math.cos(a), y + h * Math.sin(a), d);
  }), f.out);
}

/** Two leaves, four raised panels per leaf, and a carved roundel in the tympanum. */
function doors(f: Facade, detail: Detail) {
  const { kit } = f;
  kit.material = 'doorRed';
  f.fill(opening, -0.34, 14);
  kit.material = 'timberDark';
  f.panel(-0.035, 0.035, 0.85, 6.42, -0.23);
  f.block(-1.55, 1.55, 6.14, 6.42, -0.36, -0.15);
  for (const s of [-1, 1]) {
    const u = s * 0.78;
    for (let i = 0; i < 4; i++) {
      const y = 1.53 + i * 1.31;
      kit.material = 'timberDark';
      f.panel(u - 0.57, u + 0.57, y - 0.56, y + 0.56, -0.32);
      if (detail) continue;
      kit.material = 'oxblood';
      f.block(u - 0.52, u + 0.52, y - 0.5, y + 0.5, -0.34, -0.26);
      kit.material = 'timberWorn';
      f.panel(u - 0.43, u + 0.43, y - 0.41, y + 0.41, -0.25);
      kit.material = 'doorRed';
      f.block(u - 0.33, u + 0.33, y - 0.31, y + 0.31, -0.26, -0.19);
      oval(f, u, y, 0.12, 0.12, -0.18, 'rust', 8);
    }
    if (!detail) {
      oval(f, s * 0.18, 2.4, 0.068, 0.095, -0.17, 'iron', 8);
      kit.material = 'timberPale';
      f.block(s * 0.09 - 0.035, s * 0.09 + 0.035, 0.85, 6.15, -0.35, -0.23);
    }
  }
  oval(f, 0, 7.07, 0.63, 0.64, -0.29, 'timberDark');
  oval(f, 0, 7.07, 0.49, 0.53, -0.21, 'rust');
  oval(f, 0, 7.07, 0.37, 0.42, -0.18, 'timberWorn');
  if (!detail) {
    for (const s of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const t = i * Math.PI / 12;
        oval(f, s * 1.38 * Math.cos(t), 6.42 + 1.38 * Math.sin(t), 0.066, 0.074, -0.26, 'timberPale', 7);
      }
      for (const y of [2.2, 3.5, 4.81]) for (let i = 0; i < 6; i++)
        oval(f, s * (0.32 + i * 0.18), y, 0.033, 0.033, -0.19, 'timberDark', 6);
    }
    // The pair of consoles just inside the jambs under the arch.
    for (const u of [-1.52, 1.52]) {
      kit.material = 'stone';
      shaped(f, u, [[0.065, 4.27], [0.18, 4.62], [0.1, 5.2], [0.25, 5.82], [0.23, 6.16]], -0.26, 0.17);
      for (const [y, r] of [[4.64, 0.16], [5.77, 0.24]]) {
        oval(f, u, y, r, r, 0.21, 'stoneOld');
        oval(f, u, y, r * 0.61, r * 0.61, 0.22, 'marble');
      }
    }
  }
}

/** The columns stand free of the four pilasters. The abacus projects over the volutes. */
function column(f: Facade, u: number, detail: Detail) {
  const { kit } = f, p = f.at(u, 0, 1.03);
  kit.material = 'stoneOld';
  f.block(u - 0.47, u + 0.47, 1.28, 8.53, 0, 0.26);
  kit.material = 'marble';
  turned(kit, p.x, p.z, detail ? [[0.43, 1.28], [0.35, 8.38]] : [
    [0.56, 1.28], [0.56, 1.4], [0.44, 1.47], [0.52, 1.55], [0.48, 1.63],
    [0.43, 1.66], [0.43, 3.2], [0.36, 7.89], [0.43, 7.94], [0.4, 8.04], [0.53, 8.29],
  ], detail ? 7 : 12);
  kit.material = 'stone';
  f.block(u - 0.58, u + 0.58, 8.28, 8.55, 0.3, 1.66);
  if (detail) return;
  for (const s of [-1, 1]) {
    const c = u + s * 0.4;
    oval(f, c, 8.14, 0.216, 0.226, 1.61, 'stoneDark');
    oval(f, c, 8.14, 0.179, 0.188, 1.63, 'marble');
    oval(f, c, 8.14, 0.113, 0.118, 1.65, 'stoneOld');
    oval(f, c, 8.14, 0.057, 0.06, 1.67, 'marble', 8);
  }
  kit.material = 'marble';
  f.block(u - 0.62, u + 0.62, 8.44, 8.56, 0.26, 1.7);
}

/** Stone arms of João V. Retain the silhouette, the five quinas, scrolls and open crown at walking distance. */
function arms(f: Facade, detail: Detail) {
  const { kit } = f;
  kit.material = 'stone';
  shaped(f, 0, [[0.36, 9.85], [1.32, 10.36], [1.65, 10.78], [1.52, 11.46],
    [1.71, 12.36], [1.34, 12.9], [0.73, 13.16]], 0, 1.35, true);
  oval(f, 0, 11.68, 1.25, 1.51, 1.41, 'stoneDark', 18);
  oval(f, 0, 11.68, 1.1, 1.4, 1.48, 'stone', 18);
  oval(f, 0, 11.68, 0.83, 1.09, 1.51, 'stoneOld', 16);
  oval(f, 0, 11.68, 0.71, 0.95, 1.54, 'marble', 16);
  for (const [u, y] of [[0, 11.68], [0, 12.23], [0, 11.13], [-0.4, 11.68], [0.4, 11.68]]) {
    kit.material = 'stoneOld';
    shaped(f, u, [[0.045, y - 0.23], [0.15, y - 0.1], [0.15, y + 0.19]], 1.55, 1.64);
    if (!detail) for (const [x, h] of [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]])
      oval(f, u + x * 0.08, y + h * 0.094, 0.034, 0.034, 1.66, 'marble', 6);
  }
  if (!detail) for (let i = 0; i < 7; i++) {
    const t = i * Math.PI * 2 / 7, u = 0.96 * Math.sin(t), y = 11.68 + 1.24 * Math.cos(t);
    kit.material = 'stoneOld';
    f.block(u - 0.111, u + 0.111, y - 0.101, y + 0.064, 1.47, 1.565);
    kit.material = 'marble';
    for (const dx of [-0.088, 0, 0.088]) f.panel(u + dx - 0.034, u + dx + 0.034, y, y + (dx ? 0.103 : 0.148), 1.58);
    oval(f, u, y - 0.049, 0.033, 0.049, 1.58, 'stoneDark', 6);
  }
  kit.material = 'stone';
  shaped(f, 0, [[0.77, 12.96], [0.81, 13.33], [1.14, 13.73]], 0.32, 1.48, true);
  f.block(-0.95, 0.95, 13.14, 13.3, 0.2, 1.54);
  for (const s of [-1, 1]) {
    for (const k of (detail ? [1] : [1, 0.47])) {
      const points = [[1.03, 13.65], [1.15, 13.97], [0.92, 14.19], [0.54, 14.21], [0, 14.33]];
      for (let i = 1; i < points.length; i++) {
        const [u, y] = points[i - 1], [v, h] = points[i];
        kit.beam(f.at(k * s * u, y, 1.24), f.at(k * s * v, h, 1.24), 0.14, 0.34, f.out);
      }
    }
    if (detail) continue;
    // Raised S-curves, with a round return at each end.
    const vine = [[0.44, 10.25], [0.86, 10.04], [1.21, 10.22], [1.57, 10.78],
      [1.82, 11.22], [1.65, 11.93], [1.73, 12.43], [1.48, 12.88], [1.2, 12.69]];
    for (let i = 1; i < vine.length; i++) {
      const [x, y] = vine[i - 1], [u, h] = vine[i];
      kit.beam(f.at(s * x, y, 1.53), f.at(s * u, h, 1.53), 0.2, 0.38, f.out);
    }
    for (const [u, y] of [[0.66, 10.26], [1.6, 11.16], [1.41, 12.6]]) {
      oval(f, u * s, y, 0.32, 0.32, 1.74, 'stone');
      oval(f, u * s, y, 0.21, 0.21, 1.77, 'stoneDark');
      oval(f, u * s, y, 0.13, 0.13, 1.79, 'marble', 8);
    }
    // Fluted leaves stand clear of the plain limestone backing.
    for (const [u, y, dx, dy] of [[1.63, 11.3, 0.58, 0.82], [1.5, 11.42, 0.38, 1.18],
      [1.3, 10.15, 0.83, 0.36], [0.67, 10.21, 0.43, -0.48], [0.25, 10.19, 0.18, -0.48],
      [1.05, 12.69, 0.43, 0.61], [0.92, 12.67, 0.13, 0.53]]) {
      const base = f.at(s * u, y, 1.46), tip = f.at(s * (u + dx), y + dy, 1.52);
      const ridge = f.at(s * (u + dx * 0.5), y + dy * 0.5, 1.85);
      for (const k of [-1, 1]) {
        const side = f.at(s * (u + dx * 0.54 + k * 0.2 * dy), y + dy * 0.54 - k * 0.2 * dx, 1.52);
        kit.material = k > 0 ? 'stone' : 'marble';
        kit.tri(base, side, ridge, f.out);
        kit.tri(side, tip, ridge, f.out);
      }
    }
    for (let i = 0; i < 4; i++) oval(f, s * (0.17 + i * 0.29), 13.64, 0.12, 0.13, 1.57, 'marble', 8);
    kit.material = 'stone';
  }
  f.block(-0.07, 0.07, 14.38, 15.1, 0.98, 1.4);
  f.block(-0.24, 0.24, 14.77, 14.9, 0.98, 1.4);
  oval(f, 0, 14.45, 0.23, 0.22, 1.47, 'marble');
}

function entrance(f: Facade, low: number, detail: Detail) {
  const { kit } = f;
  kit.material = 'white';
  if (detail === 2) {
    f.panel(-9.1, 9.1, low, 12.6, 0);
    kit.material = 'stone';
    f.panel(-4.65, 4.65, 0, 10.6, 0.6);
    shaped(f, 0, [[1.7, 10.6], [1.32, 13.6], [0.26, 14.6]], 0, 1, true);
    kit.material = 'doorRed'; f.fill(opening, 0.7, 6);
    return;
  }
  f.wall(-9.1, 9.1, low, 12.6, [opening], 14, { depth: 0.38, reveal: 'stoneOld', back: 'timberDark' });
  doors(f, detail);
  kit.material = 'stone';
  f.surround(opening, 0.47, 0.18, 14);
  kit.material = 'marble';
  f.surround(opening, 0.18, 0.32, 14);
  steps(f, 0, 6.65, opening.y0, () => 0.05, detail, { landing: 2.45, run: 0.37 });
  for (const [y, h, out] of [[11.18, 0.21, 0.16], [11.96, 0.41, 0.48], [12.4, 0.24, 0.32]]) {
    ledge(f, -9.1, 9.1, y, y + h, out, detail);
  }
  for (const s of [-1, 1]) {
    const c = 3.25 * s, e = s * 8.44;
    kit.material = 'stone';
    f.block(e - 0.66, e + 0.66, low, 11.18, 0, 0.1);
    f.block(c - 1.28, c + 1.28, 0.85, 1.28, 0, 1.72);
    f.block(s * 1.76 - 0.37, s * 1.76 + 0.37, 6.16, 6.43, -0.02, 0.47);
    if (!detail) {
      for (let i = 0; i < 15; i++) {
        kit.material = i % 3 ? 'stone' : 'wallQuoin';
        const joint = e + (i % 2 ? 0.29 : -0.29);
        f.panel(e - 0.65, joint - 0.012, i * 0.74, (i + 1) * 0.74 - 0.018, 0.115);
        kit.material = i % 2 ? 'wallQuoin' : 'stone';
        f.panel(joint + 0.012, e + 0.65, i * 0.74, (i + 1) * 0.74 - 0.018, 0.115);
      }
    }
    for (const u of [2.62 * s, 3.88 * s]) {
      column(f, u, detail);
      kit.material = 'stone';
      f.block(u - 0.42, u + 0.42, 10.52, 12.85, 0, 1.41);
      f.block(u - 0.5, u + 0.5, 12.1, 12.35, 0, 1.55);
      const p = f.at(u, 0, 0.88);
      if (detail) finial(kit, p.x, p.z, 12.85, 1.47, detail, true);
      else {
        kit.material = 'marble';
        turned(kit, p.x, p.z, [[0.23, 12.85], [0.23, 12.98], [0.12, 13.04], [0.16, 13.18],
          [0.25, 13.32], [0.3, 13.59], [0.27, 13.78], [0.14, 13.98], [0.11, 14.13], [0, 14.24]], 9);
      }
    }
  }
  // The cornice steps forward over each pair of shafts, leaving the central frieze recessed.
  for (const [u, w, d] of [[0, 2.01, 0.86], [-3.25, 1.29, 1.54], [3.25, 1.29, 1.54]]) {
    kit.material = 'stone';
    f.block(u - w, u + w, 8.55, 10.34, 0, d);
    for (const [y, h, out] of [[8.84, 0.17, 0.12], [9.7, 0.14, 0.17], [10.11, 0.23, 0.29], [10.44, 0.16, 0.41]]) {
      f.block(u - w - out / 2, u + w + out / 2, y, y + h, 0, d + out);
    }
    if (detail) continue;
    kit.material = 'marble';
    for (let a = u - w + 0.09; a < u + w; a += 0.215) f.block(a - 0.065, a + 0.065, 9.88, 10.12, d, d + 0.18);
  }
  arms(f, detail);
}

export function library(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  const foot = footOf(ground, body);
  const light = window(3.08, 6.12, 1.22, { rise: 1.22, frame: 0.24, bars: [4, 7] });
  const rows = [window(-3.16, 1.62, 0.64, { bars: [3, 3] }), window(1.05, 1.24, 0.8, { bars: [4, 3] }), light];
  wing(kit, {
    box: body, eaves: 12.6, rise: 0, roof: 'none', foot, over: 0.16, quoins: 1.28, hide: 'r', step: 5.95, cellar: false,
    faces: { f: rows, b: rows, l: [{ ...light, back: 'plaster', bars: [1, 1] }] },
    bands: [[0.35, 0.26, 0.16], [11.18, 0.21, 0.16], [11.96, 0.41, 0.48]],
  }, ground, detail);
  // The slopes start behind a broad gutter on all four sides (laser of 2024: 10.8 m over the palace's floor for 1.7 m, the ridge at 15.5 m).
  kit.material = 'stone'; kit.quad(v3(body[0], 12.5, body[1]), v3(body[2], 12.5, body[1]), v3(body[2], 12.5, body[3]), v3(body[0], 12.5, body[3]), v3(0, 1, 0));
  // Glazed by the letter of 1773; clay tiles of Pampilhosa since 1933 (dossiers/joanina.md).
  kit.material = year < 1933 ? 'tileSheen' : 'tile'; steepRoof(kit, body[0] + 1.7, body[1] + 1.6, body[2] - 1.7, body[3] - 0.7, 12.5, 17.1, 'x', [7, 7]);
  entrance(facade(kit, -30, -25.3, 1, 0), foot, detail);
  // Narrow link to São Miguel behind its turret.
  wing(kit, { box: [-41, -38.6, -30.4, -34.4], eaves: 9.55, rise: 1.25, over: 0.05,
    hide: 'fb', step: 4.2, faces: { r: [window(1.75, .8, 0.38, { bars: [2, 2] }), window(4.75, 1.65, 0.42, { bars: [2, 4] })] }, cellar: false }, ground, detail);
  if (detail === 2) return;
  for (const z of [-33.82, -16.78]) {
    for (let i = 0; i <= 6; i++) {
      const x = -65.1 + i * 5.75;
      if (!detail) {
        kit.material = 'stone';
        for (const dx of [-0.23, 0.23]) kit.box(x + dx, z < -25 ? -34.48 : -16.12, 11.45, 11.97, 0.145, 0.23);
      }
      finial(kit, x, z, 12.6, 1.48, detail, true);
    }
  }
}
