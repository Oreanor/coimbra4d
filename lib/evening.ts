import * as THREE from 'three';
import type { Lighting } from '../src/world3d/map/lighting.ts';

// The engine's sunset is hot and pink all over, the river with it. Here the evening is a clear summer one: the sky goes
// golden along the horizon and stays blue overhead, and the sun is gold rather than red.

/** The sun's height, degrees → the horizon and the haze (sRGB), the sky's light (linear). */
const EVENING: { h: number; sky: string; ambient: [number, number, number] }[] = [
  { h: -12, sky: '#181d34', ambient: [0.13, 0.14, 0.25] },
  { h: -5, sky: '#6b6c92', ambient: [0.29, 0.29, 0.43] },
  { h: 0, sky: '#dcab93', ambient: [0.42, 0.39, 0.48] },
  { h: 3, sky: '#ecc6a4', ambient: [0.49, 0.45, 0.51] },
  { h: 8, sky: '#ead5bd', ambient: [0.53, 0.51, 0.56] },
  { h: 18, sky: '#d6dae0', ambient: [0.56, 0.57, 0.61] },
];
const ZENITH = new THREE.Color().setRGB(0.1, 0.19, 0.42), from = new THREE.Color(), to = new THREE.Color();

/** How much of an evening it is: 1 with a low sun in the west, 0 by day, at night and in the morning. */
export function eveningOf(light: Lighting) {
  const h = light.sunPos.altitude * 180 / Math.PI, { smoothstep } = THREE.MathUtils;
  return smoothstep(-light.sunDir.x, 0, 0.35) * smoothstep(h, -12, -5) * (1 - smoothstep(h, 12, 24));
}

/** The engine's light, its evening made calmer; the very same by day, at night and in the morning. */
export function calmEvening(light: Lighting): Lighting {
  const share = eveningOf(light);
  if (!share) return light;
  const h = light.sunPos.altitude * 180 / Math.PI;
  let i = 0;
  while (i < EVENING.length - 2 && h > EVENING[i + 1].h) i++;
  const a = EVENING[i], b = EVENING[i + 1], t = THREE.MathUtils.clamp((h - a.h) / (b.h - a.h), 0, 1);
  // (the engine keeps this colour in sRGB)
  light.sky.lerp(from.setStyle(a.sky, THREE.NoColorSpace).lerp(to.setStyle(b.sky, THREE.NoColorSpace), t), share);
  light.ambient.lerp(from.setRGB(...a.ambient).lerp(to.setRGB(...b.ambient), t), share);
  // the same strength of sunlight, less red: green and blue come up towards the red
  if (h > -4) for (const sun of [light.sun, light.sunAbove]) { sun.g += (sun.r * 0.72 - sun.g) * 0.7 * share; sun.b += (sun.r * 0.5 - sun.b) * 0.7 * share; }
  light.warm *= 1 - 0.6 * share;
  return light;
}

/** The sky overhead on such an evening (the engine makes it out of the horizon's colour). */
export function blueOverhead(zenith: THREE.Color, light: Lighting) {
  const h = light.sunPos.altitude * 180 / Math.PI;
  return zenith.lerp(ZENITH, 0.8 * eveningOf(light) * THREE.MathUtils.smoothstep(h, -9, 2));
}
