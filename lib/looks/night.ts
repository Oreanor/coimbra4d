import type * as THREE from 'three';
import type { Lighting } from '../../src/world3d/map/lighting.ts';
import { project } from '../../cities/project.ts';
import { glowIn as localGlow } from '../../cities/coimbra/night.ts';

// The engine's night is that of the action films: a steel-blue moon, black shadows, all of the picture dyed blue. Over an old
// valley we keep the sky light enough to see the way even at new moon.

/** the moon's light and the sky's, linear, as they fall at full night */
const MOON = { r: 0.155, g: 0.215, b: 0.36 }, SKY = { r: 0.062, g: 0.08, b: 0.12 };
/** so much brighter than the engine's is the moon */
const BRIGHTER = 1.3;
/** Illustrative city light in units of dark-sky brightness. Only the snapshot counts. */
export function glowIn(year: number) {
  if (!project) return localGlow(year);
  const period = project.settings.timeline.find(p => p.year === year);
  return period ? project.periods[period.id].glow ?? 0 : 0;
}
/** how much of the engine's night grade (blue shadows, contrast, grain) is laid over the picture */
export const FILM = 0.45;

const bright = (c: { r: number; g: number; b: number }) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
const toward = (c: THREE.Color, to: { r: number; g: number; b: number }, k: number, share: number) => { c.r += (to.r * k - c.r) * share; c.g += (to.g * k - c.g) * share; c.b += (to.b * k - c.b) * share; };

/** The engine's light with a gentler moon; the very same as long as the sun is up. */
export function calmNight(light: Lighting, glow = 0): Lighting {
  if (!light.night) return light;
  // (the sun's light is the moon's from four degrees under the horizon on)
  if (light.sunPos.altitude * 180 / Math.PI < -4) for (const moon of [light.sun, light.sunAbove]) toward(moon, MOON, bright(moon) / bright(MOON) * BRIGHTER, light.night);
  toward(light.ambient, SKY, 1, light.night);
  // The horizon is also the colour of the distant haze. Keep moonlight in every epoch.
  const lit = Math.sqrt(glow / 13);
  const sky = light.sky, night = light.night ** 2;
  sky.multiplyScalar(1 - 0.27 * night);
  sky.r += 0.16 * lit * night;
  sky.g += 0.125 * lit * night;
  sky.b += 0.085 * lit * night;
  return light;
}
