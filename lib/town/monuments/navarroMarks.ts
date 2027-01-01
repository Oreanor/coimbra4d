import type { Detail } from '../build.ts';
import type { P } from '../city.ts';
import { v3, type MeshKit } from './modernParts.ts';

// What is painted and laid on Avenida Navarro by the river about 1960: short dashes down the middle of the carriageway, slanting bays of the car park in two rows, a dark gutter and a pale
// edging by the rails, and large dark rhombs on the pavement before the hotels, with a dark band between them and the kerb. Measured off the postcard Hilda 241 (delcampe-1265799188), its camera worked out from the masts of the tram:
// good to 0.2 m along the avenue. Across it the kerb of the car park stands 1 m nearer to the tram on the card than on the town plan of 1960, which the model follows; the bays keep to the kerb.
// A guess: the bays hidden by cars or outside the card, which follow the same step. Dossier: sites/coimbra-timeline/dossiers/year-1960/roads.md.

/** Along the kerb of the car park, from its northern end, and across it towards the river, m. */
const A: P = [-485.2, 118.9], T: P = [0.77974, 0.62611];
export const onAvenue = (s: number, v: number): P => [A[0] + T[0] * s - T[1] * v, A[1] + T[1] * s + T[0] * v];

type Line = { a: P; b: P; wide: number };
const STEP = 3.75, line = (s: number, v: number, t: number, w: number, wide: number): Line => ({ a: [s, v], b: [t, w], wide });
const every = (from: number, to: number, step: number) => Array.from({ length: Math.floor((to - from) / step + 1e-6) + 1 }, (_, i) => from + i * step);
/** All lines in metres along the avenue and across it. */
export const MARKS = {
  dashes: every(-4, 100, 1.9).map((s) => line(s, -10.25, s + 0.72, -10.25, 0.12)),
  // by the tramway: each side of a bay is a stroke at the kerb and a stroke at its other end, and its front a thin line across
  kerb: every(5.75, 97, STEP).flatMap((s) => { const at = (v: number) => s + 0.59 * (v - 0.7); return [line(at(0.7), 0.7, at(2.6), 2.6, 0.12), line(at(4.9), 4.9, at(6.8), 6.8, 0.12)]; }),
  kerbFronts: every(5.75 + STEP, 97, STEP).map((s) => line(s, 0.7, s - 1.69 * 1.64, 2.34, 0.06)),
  // by the trees: whole lines; none at the cabin
  trees: every(9.3, 91, STEP).filter((s) => s < 45 || s > 64).map((s) => line(s, 9.2, s + 1.06 * 5.5, 14.7, 0.12)),
  treeFronts: every(9.3 + STEP, 91, STEP).filter((s) => s < 45 || s > 64 + STEP).map((s) => line(s, 9.2, s - 0.943 * 1.87, 11.07, 0.06)),
};
/** The rhombs, 1.4 m across and 2.3 m along, off the card laid flat: where they begin and end, a place where a tip touches the band at the kerb, and how broad their lines are. */
export const RHOMBS = { from: -14, to: 107, tip: 32.8, kerb: -16.66, back: -22.6, along: 2.3, across: 1.4, wide: 0.15 };
/** A dark band along them, 0.4 m from the edge of the kerb, without a break as far as the card shows it (130 m). */
export const BAND = line(-17, -16.49, 118, -16.49, 0.22);
export function rhombLines(): Line[] {
  const { from, to, tip, kerb, back, along, across, wide } = RHOMBS, run = (kerb - back) / across * along, out: Line[] = [];
  // from every tip at the kerb one line goes forward and one back; what lies before the pavement's beginning or past its end is cut off
  for (let i = Math.floor((from - run - tip) / along); tip + i * along < to + run; i++) for (const k of [run, -run]) {
    const s = tip + i * along, u = (from - s) / k, w = (to - s) / k, a = Math.max(0, Math.min(u, w)), b = Math.min(1, Math.max(u, w));
    if (b - a > 0.02) out.push(line(s + k * a, kerb + (back - kerb) * a, s + k * b, kerb + (back - kerb) * b, wide));
  }
  return out;
}

/** `y`: the height of the asphalt in the kit's frame, `own`: into that frame, `high`: how far the pavement stands over the asphalt. */
export function navarroMarks(kit: MeshKit, own: (p: P) => P, y: (x: number, z: number) => number, high: number, detail: Detail) {
  if (detail === 2) return;
  const UP = v3(0, 1, 0), lay = ({ a, b, wide }: Line, up: number, step = 1.2) => {
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(long / step)), d = [-(b[1] - a[1]) / long * wide / 2, (b[0] - a[0]) / long * wide / 2];
    const on = (t: number, k: number) => { const [x, z] = own(onAvenue(a[0] + (b[0] - a[0]) * t + d[0] * k, a[1] + (b[1] - a[1]) * t + d[1] * k)); return v3(x, y(x, z) + up, z); };
    for (let i = 0; i < n; i++) kit.quad(on(i / n, -1), on((i + 1) / n, -1), on((i + 1) / n, 1), on(i / n, 1), UP);
  };
  const paint = 0.016 * (detail + 1);
  kit.material = 'white';
  for (const l of [...MARKS.dashes, ...MARKS.kerb, ...MARKS.trees]) lay(l, paint, detail ? 4 : 1.2);
  // the dark gutter between the railway and the kerb, and the edging between the railway and the tram
  kit.material = 'settsDark'; lay(line(0.5, -0.5, 103, -0.5, 0.84), paint * 0.6, detail ? 4 : 2);
  if (detail) return;
  kit.material = 'kerb'; lay(line(5, -4.35, 100, -4.35, 0.14), paint * 0.6, 2);
  kit.material = 'white'; for (const l of [...MARKS.kerbFronts, ...MARKS.treeFronts]) lay(l, paint);
  kit.material = 'settsDark'; for (const l of [...rhombLines(), BAND]) lay(l, high + 0.02, 1);
}
