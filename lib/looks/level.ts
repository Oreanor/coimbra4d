/** How rich the picture is. 'medium' is what an ordinary laptop with a built-in graphics chip draws at 30 frames a second while the scene turns. */
export type Level = 'low' | 'medium' | 'high';
export const LEVELS: readonly Level[] = ['low', 'medium', 'high'];
export const levelOf = (word: string | null): Level => LEVELS.find((it) => it === word) ?? 'medium';
/** one of three by the level */
export const by = <T>(level: Level, low: T, medium: T, high: T): T => level === 'low' ? low : level === 'high' ? high : medium;
