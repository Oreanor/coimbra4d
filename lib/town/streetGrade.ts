import type { Ground, Street } from './city.ts';
import { courseOf } from './paving.ts';
import { clamp, mix } from './walls.ts';

// DGT ground returns through the trees on Calçada Martim de Freitas. Metres
// above sea level every 10 m along the centre, interpolating the gaps from
// the opposite kerb. The last station is on the approach to the roundabout.
const FREITAS = [97.69, 97.19, 96.46, 95.64, 94.78, 93.79, 92.86, 91.94, 91.06, 90.26, 89.27, 88.37, 87.57, 86.58, 85.79, 85.08, 84.68, 84.48, 84.4, 84.39, 84.38, 84.34, 84.33, 84.46, 84.57];
export function surveyedGrade(s: number) {
  const u = clamp(s / 10, 0, FREITAS.length - 1), i = Math.min(FREITAS.length - 2, Math.floor(u)), t = u - i;
  // Reflect the penultimate station at the junction so the last metre
  // meets the level roundabout with zero grade.
  const a = FREITAS[Math.max(0, i - 1)], b = FREITAS[i], c = FREITAS[i + 1], d = FREITAS[i + 2] ?? b;
  // Uniform cubic B-spline. No overshoot at the foot of the descent.
  return (a * (1 - t) ** 3 + b * (4 - 6*t*t + 3*t**3) + c * (1 + 3*t + 3*t*t - 3*t**3) + d*t**3) / 6;
}

/** Grade of the road before the small rendering offset. Sample in metres,
 * independent of the spacing of the map vertices and the rendering detail. */
export function streetGrade(way: Street, ground: Ground, halfRoad: number) {
  const path = courseOf(way), L = path.length;
  if (way.id === 'calcada-martim-de-freitas') return surveyedGrade;
  const n = Math.max(1, Math.ceil(L / 2)), step = L / n;
  const sample = Array.from({ length: n + 1 }, (_, i) => {
    const p = path.spot(i * step), at = (u: number) => ground(p.x + u * p.nx, p.z + u * p.nz);
    const left = at(-halfRoad), right = at(halfRoad);
    // A cross slope of up to 3%. Leave a high bank outside the kerb.
    const fall = clamp((right - left) / (2 * halfRoad), -0.03, 0.03);
    return { h: Math.max(at(0), left + fall * halfRoad, right - fall * halfRoad), fall };
  });
  // Spread a crest along the street instead of lifting a single corner.
  // Extend the end gradients so a straight climb stays straight.
  const smooth = sample.map(({ h }, i) => {
    let mid = 0, fall = 0;
    for (let k = -4; k <= 4; k++) {
      const j = clamp(i + k, 0, n), weight = (5 - Math.abs(k)) / 25;
      const v = sample[j], delta = i + k - j;
      const slope = delta ? (v.h - sample[j - Math.sign(delta)].h) * Math.sign(delta) : 0;
      mid += (v.h + delta * slope) * weight;
      fall += v.fall * weight;
    }
    return { h: Math.max(h - 0.035, mid), fall };
  });
  return (s: number, u: number) => {
    const q = clamp(s / step, 0, n), i = Math.min(n - 1, Math.floor(q));
    const a = smooth[i], b = smooth[i + 1];
    return mix(a.h + u * a.fall, b.h + u * b.fall, q - i);
  };
}
