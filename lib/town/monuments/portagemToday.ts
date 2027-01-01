import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder, Detail } from '../build.ts';
import type { Ground, P } from '../city.ts';
import { bedOf, drape, drapedTop } from '../draped.ts';
import { liftOf } from '../paving.ts';
import { within } from './maioSquare.ts';
import { v3, type MeshKit } from './modernParts.ts';
import { lawn } from './portagemGarden.ts';

// The garden of the Largo da Portagem as it is today: three lawns round Aguiar, each with a band of marigolds a step behind its kerb, clumps of strelitzia, round clipped hedges with white roses in them,
// and before the houses of the north side five small trees in square clipped hedges. Outlines and places: © OpenStreetMap contributors, ODbL (saved on 25 December 2026); they fit the photograph of 2025
// (DGT) to its half metre. Looks: the street panorama of September 2026 from the roundabout, whose camera was checked by the bearings of the statue and of a lamp, good to half a degree. The lawns have
// this shape on the photographs from 2018 on; till 2007 at least there were three round beds at the corners. The circle round the statue is drawn with it (aguiar.ts), the lamps in
// cities/coimbra/lamps.ts, the trees are in data/greens.json. Screens stand empty. Dossier: sites/coimbra-timeline/dossiers/era-details-2026.md. In the town's metres, clockwise on the map.
export const LAWNS: P[][] = ([
  [[-331.2, 203.02], [-331.82, 202.31], [-332.38, 201.48], [-332.84, 200.59], [-333.18, 199.64], [-333.4, 198.65], [-333.48, 197.65], [-333.46, 196.65], [-333.3, 195.66], [-333.01, 194.69], [-332.61, 193.76], [-332.1, 192.89], [-331.65, 192.32], [-331.19, 191.56], [-331.32, 190.88], [-331.85, 190.02], [-332.54, 189.86], [-340.75, 194.98], [-340.76, 195.58], [-339.53, 197.24], [-339.1, 199.27], [-339.59, 201.35], [-340.93, 203.04], [-340.94, 203.64], [-334.79, 208.02], [-334.09, 207.9], [-331.28, 203.96]],
  [[-327.21, 189.59], [-326.22, 189.43], [-325.2, 189.4], [-324.2, 189.5], [-323.22, 189.72], [-322.27, 190.07], [-321.38, 190.52], [-320.55, 191.09], [-319.8, 191.76], [-319.13, 192.52], [-318.56, 193.35], [-318.11, 194.24], [-317.77, 195.19], [-317.59, 196.03], [-317.35, 196.42], [-316.76, 196.58], [-313.08, 196.76], [-312.7, 196.66], [-312.55, 196.29], [-312.02, 185.57], [-312.38, 185.37], [-314.31, 185.48], [-316.13, 184.86], [-317.68, 183.47], [-318.53, 181.57], [-318.87, 181.34], [-329.04, 187.67], [-329.2, 188.36], [-328.65, 189.25], [-328.09, 189.66]],
  [[-327.18, 205.23], [-328.24, 205.72], [-331.24, 209.93], [-331.12, 210.63], [-320.85, 217.93], [-320.32, 217.7], [-319.11, 216.07], [-317.39, 215.01], [-315.7, 214.66], [-313.97, 214.86], [-313.46, 214.64], [-313.14, 208.1], [-312.76, 200.41], [-312.87, 200.03], [-313.23, 199.89], [-317.03, 199.7], [-317.64, 199.79], [-317.94, 200.14], [-318.33, 201.07], [-318.85, 201.93], [-319.47, 202.72], [-320.18, 203.44], [-320.98, 204.06], [-321.85, 204.56], [-322.77, 204.96], [-323.74, 205.24], [-324.74, 205.4], [-325.74, 205.43], [-326.74, 205.33]],
] as P[][]).map((ring) => ring.reduce((s, [x, z], i) => { const [u, w] = ring[(i + 1) % ring.length]; return s + x * w - u * z; }, 0) > 0 ? ring : [...ring].reverse());
/** Clumps of strelitzia, about 2.2 m wide and 1.4 m high: on the panorama. */
export const STRELITZIAS: P[] = [[-336.71, 196.18], [-315.64, 192.47], [-317.87, 210.43]];
/** Round hedges with white roses. The first two are on the panorama; that the other bushes of the map are the same is a guess. */
export const ROSES: P[] = [[-335.82, 203.21], [-322.82, 211.43], [-320, 186.65], [-316.1, 203.36], [-326.53, 209.48]];
/** The trees of the north side, from the west; each stands in a clipped hedge of 1.7 m, the third and the fifth with a ball of box on it. */
export const TREES: P[] = [[-337.06, 183.99], [-332.75, 181.31], [-328.44, 178.61], [-324.13, 175.93], [-319.83, 173.25]];
const ROW: P = [0.849, -0.529], BALLS = [2, 4];
/** Steel posts at the western corner, 1.6 m apart on the panorama, and dark ones round the eastern one: the lines of the map. */
export const POSTS: readonly { line: P[]; of: string }[] = [
  { line: [[-352.89, 185.22], [-351.48, 187.37], [-346.14, 195.49]], of: 'ironPale' },
  { line: [[-318, 221.31], [-313.73, 224.11], [-312.02, 220.4], [-310.21, 216.72], [-310.01, 208.2]], of: 'iron' },
];
/** Lines of dark stones in the pale paving, off the photograph of 2025 to half a metre. */
const LINES: readonly P[][] = [[[-326, 171.6], [-348.7, 186.4], [-343.7, 193.5], [-314.6, 176.2]], [[-309.2, 178], [-310.1, 215.3], [-304.2, 218.5]]];
/** The strip of bare earth and weeds between the pavement and the roundabout. */
const STRIP: P[] = [[-348.7, 204.8], [-322.1, 223.9], [-323.5, 226], [-349.9, 206.6]];
/** Free-standing screens: the middle, the way along, half the width, half the depth, height. The dark one off the panorama, by its bearing and foot; the map has it 3 m nearer the road. */
const SCREENS: readonly [P, P, number, number, number][] = [[[-347.6, 200.8], [0.81, 0.586], 0.62, 0.22, 2.1], [[-330.6, 179.96], ROW, 0.65, 0.12, 2.5]];
const SQUARE = { id: 'largo-da-portagem-2025', kind: 'square', width: 0, line: [], from: 2025, trust: 'known', source: '' } as Parameters<typeof liftOf>[0];
const UP = v3(0, 1, 0);

/** Points along a line, `step` apart. */
const along = (line: readonly P[], step: number, closed = false): P[] => {
  const pts = closed ? [...line, line[0]] : line, out: P[] = []; let left = step / 2;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [[a, b], [c, d]] = [pts[i], pts[i + 1]], l = Math.hypot(c - a, d - b); let t = left;
    for (; t < l; t += step) out.push([a + (c - a) * t / l, b + (d - b) * t / l]);
    left = t - l;
  }
  return out;
};
/** Marigolds, knee-high: near by every plant, farther off a hedge with an orange top. */
function marigolds(kit: MeshKit, ring: readonly P[], y: Ground, detail: Detail) {
  const mid = within(ring, 0.95, 1, true);
  if (!detail) {
    for (const [i, [x, z]] of along(mid, 0.42, true).entries()) {
      const h = y(x, z), k = 0.85 + (i * 7 % 5) * 0.075, turn = i * 1.7;
      kit.material = 'leaf'; turned(kit, x, z, [[0.2, h + 0.05], [0.29 * k, h + 0.24 * k], [0.2, h + 0.33 * k]], 4, turn);
      kit.material = i % 4 ? 'plasterOrange' : 'yellow'; turned(kit, x, z, [[0.27 * k, h + 0.25 * k], [0.19, h + 0.37 * k], [0, h + 0.42 * k]], 4, turn + 0.6);
    }
    return;
  }
  const a = within(ring, 0.7, 1, true), b = within(ring, 1.2, 1, true), v = ([x, z]: P, e: number) => v3(x, y(x, z) + e, z);
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length, out = v3(ring[j][1] - ring[i][1], 0.2, ring[i][0] - ring[j][0]);
    kit.material = 'plasterOrange'; kit.quad(v(a[i], 0.36), v(a[j], 0.36), v(b[j], 0.36), v(b[i], 0.36), UP);
    if (detail === 1) { kit.material = 'leaf'; kit.quad(v(a[i], 0), v(a[j], 0), v(a[j], 0.36), v(a[i], 0.36), out); kit.quad(v(b[i], 0), v(b[j], 0), v(b[j], 0.36), v(b[i], 0.36), v3(-out.x, 0.2, -out.z)); }
  }
}
/** Long stiff leaves that rise from one root and lean out. */
function strelitzia(kit: MeshKit, [x, z]: P, h: number, detail: Detail) {
  kit.material = 'hedge';
  turned(kit, x, z, detail ? [[0.7, h], [1.05, h + 0.7], [0, h + 1.3]] : [[0.75, h], [0.95, h + 0.42], [0.6, h + 0.85], [0, h + 1.05]], detail ? 5 : 8, x);
  if (detail) return;
  for (let i = 0; i < 80; i++) {
    const a = i * 2.39996, t = (i + 0.5) / 80, lean = 0.12 + 1.05 * t, tall = 1.5 - 0.95 * t * t, [c, s] = [Math.cos(a), Math.sin(a)], at = (r: number, e: number) => v3(x + c * r, h + e, z + s * r), face = v3(-c * 0.5, 1, -s * 0.5);
    kit.material = i % 3 ? 'hedge' : 'leaf'; kit.beam(at(0.1, 0.1), at(lean * 0.55, tall * 0.68), 0.05, 0.02, face); kit.beam(at(lean * 0.55, tall * 0.68), at(lean, tall), 0.15, 0.015, face);
  }
}
/** A round clipped hedge, 2.3 m across, and a bush of white roses over it. */
function roses(kit: MeshKit, [x, z]: P, h: number, detail: Detail) {
  const n = [12, 8, 5][detail];
  kit.material = 'hedge'; turned(kit, x, z, [[1.15, h - 0.1], [1.15, h + 0.44], [0.7, h + 0.44]], n);
  kit.material = 'leaf'; turned(kit, x, z, [[0.85, h + 0.4], [0.62, h + 0.7], [0, h + 0.84]], n, 0.3);
  if (detail) return;
  kit.material = 'white'; for (let i = 0; i < 22; i++) { const a = i * 2.39996, r = 0.86 * Math.sqrt((i + 0.5) / 22), e = h + 0.86 - r * r * 0.5, [u, w] = [x + Math.cos(a) * r, z + Math.sin(a) * r]; kit.box(u, w, e - 0.05, e + 0.045, 0.055, 0.055); }
}

const gardenPortagemToday: Builder = (kit, it, ground, detail) => {
  const [x0, z0] = it.at, floor = it.floor ?? 24.9, c = [4, 8, 20][detail], town: Ground = (x, z) => ground(x - x0, z - z0) + floor, bed = drapedTop(bedOf(town, liftOf(SQUARE, detail), c), c);
  const y: Ground = (x, z) => bed(x + x0, z + z0) - floor, own = ([x, z]: P): P => [x - x0, z - z0], edge: Ground = (x, z) => y(x, z) - 0.05, grass: Ground = (x, z) => y(x, z) + 0.03;
  for (const ring of LAWNS) { const line = ring.map(own); lawn(kit, line, edge, detail, x0, z0); marigolds(kit, line, grass, detail); }
  for (const p of STRELITZIAS) { const q = own(p); strelitzia(kit, q, grass(...q), detail); }
  for (const p of ROSES) { const q = own(p); roses(kit, q, grass(...q), detail); }
  const turn = (p: P, [ax, az]: P, a: number, b: number): P => own([p[0] + ax * a - az * b, p[1] + az * a + ax * b]);
  const block = (p: P, way: P, a: number, b: number, low: number, high: number) => {
    const q = ([[-a, -b], [a, -b], [a, b], [-a, b]] as P[]).map(([s, t]) => turn(p, way, s, t)), v = ([x, z]: P, e: number) => v3(x, e, z);
    for (let i = 0; i < 4; i++) { const [m, n] = [q[i], q[(i + 1) % 4]]; kit.quad(v(m, low), v(n, low), v(n, high), v(m, high), v3(n[1] - m[1], 0, m[0] - n[0])); }
    kit.quad(v(q[0], high), v(q[1], high), v(q[2], high), v(q[3], high), UP);
  };
  for (const [i, p] of TREES.entries()) {
    const q = own(p), h = y(...q); kit.material = 'hedge'; block(p, ROW, 0.85, 0.85, h - 0.15, h + 0.52);
    if (BALLS.includes(i) && detail < 2) { const [u, w] = turn(p, ROW, 0.3, -0.45); turned(kit, u, w, [[0.2, h + 0.48], [0.46, h + 0.72], [0.44, h + 0.98], [0.22, h + 1.18], [0, h + 1.22]], detail ? 5 : 9); }
  }
  // level with the paving on one side, on the other as high as the kerb of the road
  const [inner, , , outer] = STRIP.map(own), far = Math.hypot(outer[0] - inner[0], outer[1] - inner[1]), rise: Ground = (x, z) => y(x, z) + 0.07 + 0.1 * Math.max(0, Math.min(1, ((x - inner[0]) * (outer[0] - inner[0]) + (z - inner[1]) * (outer[1] - inner[1])) / far ** 2));
  kit.material = 'bedEarth'; drape(kit, STRIP.map(own), rise, c, x0, z0);
  kit.material = 'kerb'; { const line = along([STRIP[3], STRIP[2]], 1).map(own), back = within(line, 0.2, 1, false), v = ([x, z]: P, e: number) => v3(x, rise(x, z) + e, z); for (let i = 0; i + 1 < line.length; i++) for (const [p, q, r, s, n] of [[v(line[i], 0.012), v(line[i + 1], 0.012), v(back[i + 1], 0.012), v(back[i], 0.012), UP], [v(back[i], -0.4), v(back[i + 1], -0.4), v(back[i + 1], 0.012), v(back[i], 0.012), v3(back[i][0] - line[i][0], 0, back[i][1] - line[i][1])]] as const) kit.quad(p, q, r, s, n); }
  if (detail === 2) return;
  for (const { line, of } of POSTS) for (const p of along(line, 1.6)) { const [u, w] = own(p), h = y(u, w); kit.material = of; turned(kit, u, w, [[0.05, h - 0.1], [0.05, h + 0.88], [0, h + 0.9]], detail ? 4 : 8); }
  for (const [p, way, a, b, high] of SCREENS) { const h = y(...own(p)); kit.material = 'dark'; block(p, way, a, b, h - 0.1, h + high); kit.material = 'glass'; block(p, way, a - 0.12, b + 0.01, h + 0.55, h + high - 0.15); }
  kit.material = 'settsDark';
  for (const line of LINES) for (let i = 0; i + 1 < line.length; i++) {
    const [p, q] = [line[i], line[i + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), d: P = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    drape(kit, [turn(p, d, -0.13, 0.13), turn(p, d, -0.13, -0.13), turn(q, d, 0.13, -0.13), turn(q, d, 0.13, 0.13)], (x, z) => y(x, z) + 0.012, c, x0, z0);
  }
};
export const PORTAGEM_TODAY_KINDS: Record<string, Builder> = { gardenPortagemToday };
