import type { P } from '../../lib/town/city.ts';

/** Short remnant visible west of the loggia in alta-60. */
export function survivingCrest(id: string, year: number): P | undefined {
  return id === 'wall-militares' && year >= 1873 ? [163, 235.4] : undefined;
}

export const steppedCoping = (id: string) => id === 'wall-militares' || id === 'wall-estrela';
