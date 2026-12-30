import type { GraphicsLook } from '../../src/game/graphicsQuality.ts';

/** How rich the picture is. 'medium' is what an ordinary laptop with a built-in graphics chip draws at 30 frames a second while the scene turns. */
export type Level = 'low' | 'medium' | 'high';
export const LEVELS: readonly Level[] = ['low', 'medium', 'high'];
export const levelOf = (word: string | null): Level => LEVELS.find((it) => it === word) ?? 'medium';
/**
 * How far off houses and plants keep their finer shapes, to the middle level's. The land's own grid is the same on every level (TownMap):
 * the prepared maps are made for one, and a slow computer would build another for minutes.
 */
export const SIGHT: Record<Level, number> = { low: 0.6, medium: 1, high: 1.7 };
/** one of three by the level */
export const by = <T>(level: Level, low: T, medium: T, high: T): T => level === 'low' ? low : level === 'high' ? high : medium;

/** Keep the choice in the URL only if storage could not retain it. */
export function setLevelParam(params: URLSearchParams, level: Level, stored: string | null) {
  if (stored === level) params.delete('level');
  else params.set('level', level);
}

/** The picture has about as many points as this however big the window is, by level: what the graphics chip has time for. */
const POINTS = { low: 1366 * 768, medium: 1920 * 1080, high: Infinity } as const;
/** … and no more than this many to a point of the page, nor fewer than the other */
const FINEST = 1.5, COARSEST = 0.6;

/**
 * What of the engine's richest look each level has. The shadows of what stands still are drawn by StillShade, so the engine draws
 * none. On the middle level the edges are smoothed in the last pass: four samples a point were a quarter of the laptop's whole frame.
 * The engine's lawns and what it hangs on its houses are not wanted at all: hidden behind the meadow, the lawns were still drawn from above
 * for every few metres the eye went.
 */
export function lookOf(level: Level, most: GraphicsLook, width: number, height: number): GraphicsLook {
  const ratio = Math.min(level === 'high' ? most.pixelRatio : FINEST, Math.max(COARSEST, Math.sqrt(POINTS[level] / Math.max(1, width * height))));
  const rich = { ...most.rich, groundCover: { radius: 0, density: 0 }, trim: { reach: 0, parts: 0 } }, medium = level === 'medium';
  const look: GraphicsLook = { ...most, pixelRatio: ratio, shadows: 'off', multisample: level === 'high', rich };
  if (level === 'high') return look;
  return { ...look, anisotropy: medium ? 8 : 4, bloomDivisor: medium ? 2 : 4, rich: { ...rich,
    mirrorSteps: medium ? 12 : 0, occlusion: medium ? 8 : 0, shafts: medium, glowLevels: medium ? 5 : 0 } };
}
