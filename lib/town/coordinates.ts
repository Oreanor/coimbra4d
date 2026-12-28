import type { LngLat } from '../../src/world3d/mercator.ts';
import { lngFrom01, latFrom01, mercatorX01, mercatorY01 } from '../../src/world3d/map/camera.ts';
import { FORUM } from '../coimbra.ts';

// Use the very same Mercator scale as the stored geometry, in both directions.
export const HOME01 = [mercatorX01(FORUM[0]), mercatorY01(FORUM[1])] as const;
export const TOWN_SPAN = 40_075_016.7 * Math.cos(FORUM[1] * Math.PI / 180);
export const toLngLat = (x: number, z: number): LngLat =>
  [lngFrom01(HOME01[0] + x / TOWN_SPAN), latFrom01(HOME01[1] + z / TOWN_SPAN)];
export const townAt = (at: LngLat): [number, number] =>
  [(mercatorX01(at[0]) - HOME01[0]) * TOWN_SPAN, (mercatorY01(at[1]) - HOME01[1]) * TOWN_SPAN];
