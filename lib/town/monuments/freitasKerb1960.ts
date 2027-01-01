import type { Builder } from '../build.ts';
import type { Ground, P } from '../city.ts';
import { bedOf, drape, drapedTop } from '../draped.ts';
import { sapling, shrub } from './youngPlants.ts';

// The edges of the Calçada Martim de Freitas about 1960, from the crossing by the arches up: beside the pale edge of the asphalt a strip of earth with little shrubs, cut by ways across, white street lamps in it, a pale
// walk behind. From portugal-866 (after 1959): the lamps stand where their bearings cross the lines of the kerbs. How far back the camera stood the picture leaves open
// by some 25 m along its line of sight (476, 272 to 505, 288); the bearings differ by less than a degree between the two, and the posts come out 5.9 m high from the one and 6.8 from the other. Up the slope every 26 to 28 m. Ticket 1201, dossier: sites/coimbra-timeline/dossiers/year-1960/arcos-do-jardim.md.

/** Foot of a lamp, and the way its arm points over the road. Four on the garden's side; on the other two that are seen and two opposite the upper ones, behind the houses on the picture: those are guesses. */
export const LAMPS: readonly { at: P; to: P; guess?: true }[] = [
  { at: [407.7, 252.2], to: [0.42, -0.91] }, { at: [384, 240], to: [0.57, -0.82] }, { at: [360.9, 224.2], to: [0.57, -0.82] }, { at: [339.5, 206], to: [0.65, -0.76] },
  { at: [405.7, 239.1], to: [-0.42, 0.91] }, { at: [389.1, 229.7], to: [-0.57, 0.82] }, { at: [367.3, 214.9], to: [-0.57, 0.82], guess: true }, { at: [346.7, 197.5], to: [-0.65, 0.76], guess: true },
];
/** The middle of the street as data/streets.json has it, from the crossing up; the strip lies this far from it on the garden's side, the walk behind it. */
const AXIS: readonly P[] = [[451.22, 259.05], [440.96, 258.13], [418.55, 249.8], [392.98, 237.96], [355.01, 211.91], [319.86, 182.17]];
export const STRIP = [6.25, 7.25] as const, WALK = [7.25, 10] as const;
/** Where the strip is cut, metres from the lower end: a way across before each lamp's stretch. */
export const STRETCHES: readonly (readonly [number, number])[] = [[1, 17.5], [19.5, 45.2], [48, 72.4], [75.2, 100.4], [103.2, 128.2]];

const length = (line: readonly P[]) => line.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - line[i][0], p[1] - line[i][1]), 0);
/** The street's line moved to the garden's side; its corners stay corners. */
export function aside(by: number): P[] {
  const unit = (a: P, b: P): P => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  return AXIS.map((p, i) => { const a = i ? unit(AXIS[i - 1], p) : unit(p, AXIS[1]), b = i + 1 < AXIS.length ? unit(p, AXIS[i + 1]) : a, t: P = [a[0] + b[0], a[1] + b[1]], l = Math.hypot(...t), k = by / ((a[0] * t[0] + a[1] * t[1]) / l); return [p[0] + t[1] / l * k, p[1] - t[0] / l * k]; });
}
/** A piece of a line between two shares of its length. */
function piece(line: readonly P[], from: number, to: number): P[] {
  const all = length(line), out: P[] = []; let s = 0;
  const spot = (i: number, k: number): P => [line[i][0] + (line[i + 1][0] - line[i][0]) * k, line[i][1] + (line[i + 1][1] - line[i][1]) * k];
  for (let i = 0; i + 1 < line.length; i++) { const l = Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]), a = (from * all - s) / l, b = (to * all - s) / l; if (b > 0 && a < 1) { if (!out.length) out.push(spot(i, Math.max(0, a))); out.push(spot(i, Math.min(1, b))); } s += l; }
  return out;
}
const rnd = (k: number) => { const v = Math.sin(k * 127.1 + 31.7) * 43758.5453; return v - Math.floor(v); };

export const freitasKerb: Builder = (kit, it, ground, detail) => {
  const [x0, z0] = it.at, c = [2, 4, 12][detail], own = ([x, z]: P): P => [x - x0, z - z0], land: Ground = (x, z) => ground(x, z), lay = (up: number) => drapedTop(bedOf(land, up, c), c);
  const whole = length(aside(STRIP[0])), cover = (from: number, to: number, band: readonly [number, number], up: number) => { const near = piece(aside(band[0]), from / whole, to / whole), far = piece(aside(band[1]), from / whole, to / whole); for (let i = 0; i + 1 < Math.min(near.length, far.length); i++) drape(kit, [near[i], near[i + 1], far[i + 1], far[i]].map(own), lay(up), c, x0, z0); };
  const end = STRETCHES.at(-1)![1] + 1; kit.material = 'sand'; cover(0, end, WALK, 0.13);
  for (const [i, [a, b]] of STRETCHES.entries()) {
    kit.material = 'sand'; cover(i ? STRETCHES[i - 1][1] : 0, a, STRIP, 0.13); kit.material = 'earth'; cover(a, b, STRIP, 0.15); if (detail > 1) continue;
    const middle = aside((STRIP[0] + STRIP[1]) / 2); for (let s = a + 1.2, k = i * 40; s < b - 1; s += 2.3 + 1.6 * rnd(k), k++) { if (rnd(k + 7) > 0.8) continue; const [[px, pz]] = piece(middle, s / whole, (s + 0.5) / whole), [x, z] = own([px, pz]); shrub(kit, x, land(x, z) + 0.15, z, 0.35 + 0.4 * rnd(k + 3), 0.22 + 0.2 * rnd(k + 5), detail); }
  }
  // a young tree on the pavement across the road, by its bearing between the second lamp and the house
  const [x, z] = own([383, 224.4]); sapling(kit, x, land(x, z) + 0.15, z, 2.6, 0.9, 0.8, detail);
};
