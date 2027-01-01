import type { V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import { facade, MeshKit, v3, type Facade } from './modernParts.ts';

// The two faces of the Porta Férrea were first drawn off photographs a tenth too wide, with an opening of 3.8 m. The sizes here are measured:
// the survey elevations SIPA DES.00041358 and 40843, whose scale the laser survey of 2024 confirms over 85 m of front, and the frontal
// photographs of Bramão (portugal-441) and Bonney (world-308), each solved as a camera with the eaves at the height the survey gives
// (dossiers/porta-ferrea-size.md). Each part is drawn as before and then laid on its measured lines, so the carving keeps its forms.
type Line = readonly (readonly [number, number])[];
type Turn = (v: number) => number;
const along = (line: Line): Turn => (v) => {
  let i = 1; while (i < line.length - 1 && v > line[i][0]) i++;
  const [[a, p], [b, q]] = [line[i - 1], line[i]];
  return p + (q - p) * (v - a) / (b - a);
};
const both = (line: Line): Turn => { const t = along(line); return (v) => v < 0 ? -t(-v) : t(v); };
const about = (from: number, to: number, k: number): Turn => (v) => to + (v - from) * k;
export type Bend = { u: Turn; y: Turn; d?: Turn };

/** Half of the opening, its head, half of the passage behind it, m. */
export const OPEN = 1.28, LINTEL = 5.7, PASSAGE = 1.9;
/** Where the two columns of a side stand, and the tip of the cornice: as first drawn, and as measured. */
export const face = (street: boolean) => street
  ? { half: 4.4, drawn: [2.28, 4.04], cols: [2.14, 3.52], tip: 4.12, niche: 2.83 }
  : { half: 4, drawn: [2.28, 3.64], cols: [2, 3.27], tip: 3.82, niche: 2.635 };

/** One column with its pedestal, or what is carved on it. */
export const columnBend = (street: boolean, i: number, s: number): Bend => {
  const { drawn, cols } = face(street);
  return { u: about(s * drawn[i], s * cols[i], 0.8), d: about(0.59, 0.61, 0.85),
    y: along([[0, 0], [0.45, 0.58], [1.66, 1.86], [3.163, 3.36], [6.16, 5.72], [6.72, 6.2], [7.08, 6.49], [7.76, 6.87], [8.12, 7.08]]) };
};
/** A niche of the lower storey with its bracket and tablet. */
export const nicheBend = (street: boolean, s: number): Bend => {
  const { half, niche } = face(street), up = street ? 0 : 0.28;
  return { u: about(s * (half + 1.91) / 2, s * niche, 0.8), d: about(0.36, 0.36, 0.9),
    y: along([[2.231 + up, 2.44], [3.1 + up, 3.31], [3.272 + (up && 0.24), 3.48], [4.93, 4.82], [5.41, 5.2], [5.6, 5.4], [5.89, 5.78], [6.72, 6.2]]) };
};
/** The entablature from side to side. */
export const entablatureBend = (street: boolean): Bend => {
  const { half, drawn: [a, b], cols: [p, q], tip } = face(street);
  return { u: both([[0, 0], [a - 0.49, p - 0.4], [a + 0.49, p + 0.4], [b - 0.49, q - 0.4], [b + 0.36, q + 0.34], [half + 0.14, tip]]),
    y: along([[6.71, 6.2], [7.08, 6.49], [7.76, 6.87], [8, 6.98], [8.29, 7.12]]) };
};
/** The upper storey: its two lights, the king's niche and the curved pediment. The king towards the court stands on the taller drum. */
export const atticBend = (street: boolean): Bend => ({
  u: both([[0, 0], [0.517, 0.32], [0.622, 0.5], [0.721, 0.6], [0.809, 0.65], [1.261, 1.11], [1.349, 1.2], [1.709, 1.61], [1.96, 1.84]]),
  y: along([[8.29, 7.12], [8.457, street ? 7.66 : 7.4], [8.79, street ? 7.9 : 7.62], [street ? 9.092 : 9.272, street ? 8.2 : 8.08], [10.71, 9.65], [10.981, 9.93], [11.226, 9.97],
    [11.307, 10.1], [11.389, 10.26], [11.47, 10.6], [11.739, 10.97], [11.81, 11], [12.076, 11.2], [12.9, 11.86]]) });
/** The lights go down lower than the king's feet and keep their own height. */
export const lightBend: Bend = { u: atticBend(true).u, y: along([[8.78, 8.24], [8.896, 8.33], [10.981, 9.93], [11.078, 10.03]]) };
export const pilasterBend: Bend = { u: atticBend(true).u, y: along([[8.498, 7.3], [11.732, 10.62]]) };
/** The carved band under the pediment. */
export const friezeBend: Bend = { u: (v) => v * 1.3, y: about(11.587, 10.8, 0.75) };
/** The block under the figure at the top. */
export const crestBend: Bend = { u: (v) => v * 0.88, y: along([[12.422, 11.15], [12.742, 11.48], [12.862, 11.6]]) };

/** Lays what is drawn in it on other lines at once. Casts and carving stay smooth: they are bent before their normals are found. */
class Bending extends MeshKit {
  private to: MeshKit;
  private lay: (p: V3) => V3;
  constructor(to: MeshKit, lay: (p: V3) => V3) { super(); this.to = to; this.lay = lay; }
  smoothSurface(points: V3[], indices: Uint16Array) { this.to.material = this.material; this.to.smoothSurface(points.map(this.lay), indices); }
  protected emitTriangle(a: V3, b: V3, c: V3) { this.to.material = this.material; this.to.tri(this.lay(a), this.lay(b), this.lay(c)); }
}
/** Draws in the frame of the first drawing and lays it on the measured lines. */
export function bent(f: Facade, bend: Bend, draw: (f: Facade) => void) {
  const d = bend.d ?? ((v: number) => v);
  draw(facade(new Bending(f.kit, (p) => f.at(bend.u(p.x), bend.y(p.y), d(p.z))), 0, 0, 0, 1));
}

/** The four obelisks with balls on the cornice over the columns: on both photographs and on every elevation. */
export function obelisk(f: Facade, u: number, detail: number) {
  const { kit } = f, y = 7.12, d = 0.86, four = (r: number, h: number) => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([a, b]) => f.at(u + a, h, d + b));
  kit.material = 'stone';
  f.block(u - 0.18, u + 0.18, y, y + 0.09, d - 0.18, d + 0.18);
  f.block(u - 0.13, u + 0.13, y + 0.09, y + 0.24, d - 0.13, d + 0.13);
  f.block(u - 0.175, u + 0.175, y + 0.24, y + 0.3, d - 0.175, d + 0.175);
  const a = four(0.15, y + 0.3), b = four(0.045, y + 1.26);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4, m = a[i].clone().add(a[j]).multiplyScalar(0.5).sub(f.at(u, y + 0.3, d));
    kit.quad(a[i], a[j], b[j], b[i], m);
  }
  if (detail) { kit.quad(b[0], b[1], b[2], b[3], v3(0, 1, 0)); return; }
  const c = f.at(u, y + 1.33, d), n = 8, r = 0.085, at = (i: number, j: number) => {
    const t = Math.PI * j / 6, q = 2 * Math.PI * i / n;
    return v3(c.x + r * Math.sin(t) * Math.cos(q), c.y - r * Math.cos(t), c.z + r * Math.sin(t) * Math.sin(q));
  };
  for (let j = 0; j < 6; j++) for (let i = 0; i < n; i++) {
    const out = at(i, j).add(at(i + 1, j + 1)).multiplyScalar(0.5).sub(c);
    if (j) kit.tri(at(i, j), at(i + 1, j), at(i + 1, j + 1), out);
    if (j < 5) kit.tri(at(i, j), at(i + 1, j + 1), at(i, j + 1), out);
  }
}
