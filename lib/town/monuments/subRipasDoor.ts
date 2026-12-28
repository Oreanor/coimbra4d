import type { Facade } from './medievalKit.ts';
import type { Detail } from '../build.ts';
import { carver, type P2 } from './carving.ts';

/**
 * The great door of Sub-Ripas and the niche over it, about 1514. Its parts and their places off the photographs of 1872, 1899, about 1930 and 1955
 * (sites/coimbra-timeline/images: portugal/1872-door-of-the-house-of-sub-ripas, makers/1930-novais-porta-principal…, makers/1955-conway-hurlimann…), to about 0.1 m:
 * a door of panels between thin beaded columns; a lintel hung like a cloth from two scrolls with roses; round it a chain of rings;
 * outside that two bundles of stems with knots, bent inwards over the door, with an oval shield under a mask where they meet; a niche on two
 * corbels within a band of openwork, in it an upright cross of lopped boughs on a mound, and a waving stem round it; on the top a knob of leaves.
 * The carving is worn on every photograph: how sharp it was before is guessed.
 */
export const DOOR = { half: 0.65, top: 2.45 };

export function greatDoor(f: Facade, u: number, detail: Detail, year: number) {
  if (detail === 2) return;
  const { kit } = f, near = detail === 0, { at, rod, bough, knob, walk, chain, leaf, curl, flower, cone, arc, band, tube } = carver(f, u, near);

  // the leaves of the door: three raised panels each (1872, 1899); by 1955 plain boards in place of the lowest
  if (near) {
    kit.material = 'door';
    for (const s of [-1, 1]) for (const y of year < 1900 ? [0.24, 0.98, 1.72] : [0.98, 1.72]) {
      const [a, b] = [s * 0.32 - 0.22, s * 0.32 + 0.22], m = at([s * 0.32, y + 0.3], -0.2), c = [at([a, y], -0.3), at([b, y], -0.3), at([b, y + 0.6], -0.3), at([a, y + 0.6], -0.3)];
      for (let i = 0; i < 4; i++) { const [p, q] = [c[i], c[(i + 1) % 4]]; kit.tri(p, q, m, f.out.clone().multiplyScalar(0.6).add(p.clone().add(q).multiplyScalar(0.5).sub(m))); }
      f.block(u + a - 0.04, u + b + 0.04, y - 0.05, y, -0.36, -0.28); f.block(u + a - 0.04, u + b + 0.04, y + 0.6, y + 0.65, -0.36, -0.28);
    }
  }
  kit.material = 'stone';
  // what the columns and the chain stand on: it goes down as far as the lane may lie under the sill
  for (const s of [-1, 1]) { const [p, q] = [s * 0.68, s * 1.48]; f.block(u + Math.min(p, q), u + Math.max(p, q), -1.1, 0.03, 0, 0.2); }
  // the thin columns beside it, corded
  for (const s of [-1, 1]) knob(s * 0.79, 0.07, [[0.11, 0], [0.11, 0.12], [0.07, 0.22], [0.06, 1.95], [0.12, 2.02], [0.12, 2.16], [0.07, 2.2], [0.07, 2.5]]);
  if (near) for (const s of [-1, 1]) for (let y = 0.27; y < 1.9; y += 0.11) leaf([s * 0.79 - 0.065, y], [s * 0.79 + 0.065, y + 0.1], 0.07, 0.115, 0.035);
  // the hanging lintel: a cloth in three folds, one under another, and its scrolls with roses
  const fold = (k: number): P2[] => [-1, -0.8, -0.58, -0.4, -0.2, 0, 0.2, 0.4, 0.58, 0.8, 1].map((x) => { const a = Math.abs(x); return [x * 0.72, 2.56 + k * 0.12 + (a > 0.9 ? -0.04 : a > 0.7 ? 0 : a > 0.5 ? 0.1 : a > 0.3 ? 0.17 : a > 0.1 ? 0.15 : 0.21) * (1 - k * 0.25)]; });
  const cloth = fold(0), top = fold(0).map(([a]): P2 => [a, 3.02]);
  band(cloth, top, 0.06, 0.1);
  rod(cloth, 0.075, 0.1);
  if (near) { rod(fold(1), 0.06, 0.12, 5); rod(fold(2).slice(2, -2), 0.05, 0.13, 5); }
  f.block(u - 0.92, u + 0.92, 3, 3.07, 0, 0.17);
  for (const s of [-1, 1]) {
    // a disc cut straight at its top
    const n = near ? 10 : 5, c: P2 = [s * 0.66, 2.8], edge: P2[] = [[c[0] + 0.23, 3], ...arc(c[0], c[1], 0.23, 0, -180, n), [c[0] - 0.23, 3]];
    edge.forEach((p, i) => { const q = edge[(i + 1) % edge.length]; kit.tri(at(p, 0.2), at(q, 0.2), at([c[0], 2.86], 0.17), f.out); if (i < edge.length - 1) kit.quad(at(p, 0.05), at(q, 0.05), at(q, 0.2), at(p, 0.2), at([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], 0).sub(at([c[0], 2.88], 0))); });
    if (near) { rod(edge, 0.045, 0.2, 4); flower([c[0], 2.83], 0.14, 7, 0.18, 0.045); }
  }
  // the chain round the door
  const frame: P2[] = [[-1.03, 0.1], [-1.03, 2.86], ...arc(-0.74, 2.93, 0.29, 172, 90, near ? 4 : 2), ...arc(0.74, 2.93, 0.29, 90, 8, near ? 4 : 2), [1.03, 2.86], [1.03, 0.1]];
  if (near) chain(frame, 0.103, 0.066, 0.17, 0.1); else rod(frame, 0.2, 0.08);
  // two bundles of stems, knotted twice, bent over the door; they pass behind the shield
  for (const s of [-1, 1]) {
    const line = (o: number): P2[] => [[s * (1.3 + o), 0], [s * (1.3 + o), 2.72], [s * (1.24 + o * 0.9), 2.98], [s * (1.08 + o * 0.6), 3.2 + o * 0.6], [s * 0.86, 3.32 + o], [0, 3.36 + o]];
    if (near) for (const [o, d] of [[-0.055, 0.09], [0.055, 0.09], [0, 0.14]]) rod(line(o), 0.095, d, 4); else rod(line(0), 0.17, 0.1);
    knob(s * 1.3, 0.1, [[0.12, 0], [0.18, 0.05], [0.18, 0.18], [0.11, 0.26]]);
    for (const y of [0.98, 2.02]) { knob(s * 1.3, 0.1, [[0.1, y - 0.03], [0.18, y + 0.04], [0.2, y + 0.13], [0.18, y + 0.22], [0.1, y + 0.29]]); if (near) for (const h of [0.02, 0.1, 0.18]) tube([-1, -0.4, 0.4, 1].map((q) => at([s * 1.3 + Math.sin(q * 1.3) * 0.19, y + h + q * 0.04], 0.1 + Math.cos(q * 1.3) * 0.19)), 0.034, 4); }
    // the thick bough under the corbel, bent outwards and ending in curled leaves
    bough([[s * 0.86, 3.74, 0.09], [s * 0.86, 3.6, 0.1], [s * 0.9, 3.5, 0.085], [s * 1, 3.42, 0.11], [s * 1.12, 3.34, 0.09], [s * 1.22, 3.24, 0.12], [s * 1.28, 3.14, 0.05]], 0.17);
    if (near) for (const [a, y, b, z] of [[1, 3.4, 1.14, 3.54], [1.12, 3.32, 1.34, 3.36], [1.16, 3.24, 1.36, 3.12]] as const) curl([s * a, y], [s * b, z], 0.17, 0.22, 0.05, 0.19);
    // the stem and the corbel that carry the niche
    knob(s * 0.86, 0.13, [[0.09, 3.56], [0.13, 3.61], [0.09, 3.67], [0.13, 3.73], [0.1, 3.79], [0.13, 3.83], [0.22, 3.98], [0.22, 4.01], [0.28, 4.04], [0.28, 4.09], [0.25, 4.1], [0.27, 4.14], [0, 4.15]]);
    if (near) for (const q of [-0.7, 0, 0.7]) curl([s * 0.86 + Math.sin(q) * 0.13, 3.82], [s * 0.86 + Math.sin(q) * 0.24, 4.01], 0.15, 0.13 + Math.cos(q) * 0.14, 0.03, 0.13 + Math.cos(q) * 0.25);
  }
  // the shield: an oval, a mask with leaves over it
  const oval: P2[] = [[-0.17, 3.52], ...arc(0, 3.3, 0.2, 180, 360, near ? 10 : 5).map(([a, y]): P2 => [a, 3.3 + (y - 3.3) * 1.35]), [0.17, 3.52]];
  oval.forEach((p, i) => { const q = oval[(i + 1) % oval.length], c: P2 = [0, 3.32], s = (v: P2): P2 => [v[0] * 0.8, c[1] + (v[1] - c[1]) * 0.8]; kit.quad(at(p, 0.1), at(q, 0.1), at(q, 0.25), at(p, 0.25), at([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], 0).sub(at(c, 0))); kit.quad(at(p, 0.25), at(q, 0.25), at(s(q), 0.28), at(s(p), 0.28), f.out); kit.tri(at(s(p), 0.28), at(s(q), 0.28), at(c, 0.3), f.out); });
  knob(0, 0.2, [[0.04, 3.46], [0.13, 3.52], [0.14, 3.6], [0.08, 3.7], [0, 3.73]]);
  if (near) { for (const [a, b, z] of [[-0.06, -0.26, 3.7], [0.06, 0.26, 3.7], [-0.05, -0.22, 3.52], [0.05, 0.22, 3.52], [-0.03, -0.1, 3.78], [0.03, 0.1, 3.78]]) curl([a, 3.6], [b * 0.85, z], 0.12, 0.29, 0.03, 0.22); leaf([0, 3.66], [0, 3.46], 0.09, 0.32, 0.05); }

  // the niche: its back, the bracket with hanging leaves, the mound
  const spring = 4.95, n = near ? 12 : 6, foot = 4.14, round = (r: number): P2[] => [[-r, foot], ...arc(0, spring, r, 180, 0, n), [r, foot]];
  kit.material = 'stoneDark'; f.fill({ u, half: 0.56, y0: 3.95, spring, rise: 0.56 }, 0.02, n);
  kit.material = 'stone';
  f.block(u - 0.57, u + 0.57, 4, 4.09, 0, 0.27); f.block(u - 0.5, u + 0.5, 3.8, 4, 0, 0.17);
  if (near) for (let i = -3; i <= 3; i++) if (i) curl([i * 0.15, 4], [i * 0.15, 3.78], 0.15, 0.17, 0.04, 0.17);
  bough([[-0.47, 4.09, 0.05], [-0.38, 4.12, 0.13], [-0.2, 4.15, 0.165], [0, 4.17, 0.15], [0.2, 4.15, 0.165], [0.38, 4.12, 0.13], [0.47, 4.09, 0.05]], 0.13);
  // the cross: upright and level, two lopped boughs with the stumps of their branches in pairs
  bough([[0, 4.2, 0.1], [0, 4.38, 0.08], [0, 4.5, 0.1], [0, 4.62, 0.082], [0, 4.88, 0.1], [0, 5.08, 0.082], [0, 5.2, 0.1], [0, 5.3, 0.085]], 0.14);
  bough([[-0.45, 4.88, 0.095], [-0.32, 4.88, 0.105], [-0.19, 4.88, 0.082], [0, 4.88, 0.095], [0.19, 4.88, 0.082], [0.32, 4.88, 0.105], [0.45, 4.88, 0.095]], 0.14);
  if (near) for (const s of [-1, 1]) for (const [a, y, b, z] of [[0.05, 4.47, 0.17, 4.53], [0.05, 5.17, 0.15, 5.23], [0.33, 4.84, 0.37, 4.74], [0.33, 4.93, 0.37, 5.03]] as const) bough([[s * a, y, 0.06], [s * b, z, 0.05]], 0.15, 6);
  // the hollow with its waving stem, then the band of openwork: petals crossed in squares
  const back = round(0.58), inner = round(0.74), outer = round(1.03);
  band(back, inner, 0.02, 0.1); kit.material = 'stoneDark'; band(inner, outer, 0.05);
  kit.material = 'stone'; rod(back, 0.04, 0.05, 4); rod(inner, 0.075, 0.12, near ? 5 : 4); rod(outer, 0.1, 0.12, near ? 5 : 4);
  if (near) {
    const wave = walk(round(0.66), 0.04);
    tube(wave.map(({ p, t }, i) => { const o = [0, 0.045, 0, -0.045][i % 4]; return at([p[0] - t[1] * o, p[1] + t[0] * o], 0.1); }), 0.022, 3);
    const w = 0.125, cell = 0.243;
    for (const { p, t } of walk(round(0.885), cell).slice(0, -1)) {
      const c: P2 = [p[0] + t[0] * cell / 2, p[1] + t[1] * cell / 2], q = Math.hypot(c[0], c[1] - spring), g = c[1] > spring ? 0.885 / q : 1, m: P2 = [c[0] * g, c[1] > spring ? spring + (c[1] - spring) * g : c[1]];
      for (const i of [-1, 1]) for (const j of [-1, 1]) leaf(m, [m[0] + t[0] * i * cell / 2 - t[1] * j * w, m[1] + t[1] * i * cell / 2 + t[0] * j * w], 0.085, 0.09, 0.07);
      const e: P2 = [m[0] - t[1] * w * 0.95, m[1] + t[0] * w * 0.95]; leaf([e[0] - t[0] * 0.05, e[1] - t[1] * 0.05], [e[0] + t[0] * 0.05, e[1] + t[1] * 0.05], 0.06, 0.1, 0.06);
    }
    // tufts of leaves on its back
    for (const a of [30, 52, 128, 150]) { const p = arc(0, spring, 1.11, a, a, 1)[0]; for (const k of [-55, 0, 55]) { const q = (a + k) * Math.PI / 180; curl([p[0] - Math.cos(q) * 0.05, p[1] - Math.sin(q) * 0.05], [p[0] + Math.cos(q) * 0.15, p[1] + Math.sin(q) * 0.15], 0.15, 0.17, 0.04, 0.12); } knob(p[0], 0.08, [[0, p[1] - 0.1], [0.1, p[1] - 0.04], [0.1, p[1] + 0.05], [0, p[1] + 0.1]], 6); }
  }
  // its curling peak and the knob of leaves
  for (const s of [-1, 1]) rod([[s * 0.52, spring + 0.92], [s * 0.3, spring + 1.05], [s * 0.13, spring + 1.18], [s * 0.05, spring + 1.36], [s * 0.04, spring + 1.62]], 0.1, 0.13);
  cone(0, spring + 1.78, 0.95, 0.14);
}
