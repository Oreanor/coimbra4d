import { RIVER } from '../../cities/environment.ts';
export { YEARS } from '../../cities/active.ts';

export { RIVER };
function riverAt(year: number, column: 1 | 2) {
  const k = RIVER.findIndex(([y]) => y >= year);
  if (k < 1) return (k < 0 ? RIVER.at(-1)! : RIVER[0])[column];
  const a = RIVER[k - 1], b = RIVER[k];
  return a[column] + (b[column] - a[column]) * (year - a[0]) / (b[0] - a[0]);
}
export const waterIn = (year: number) => riverAt(year, 1);
export const plainIn = (year: number) => riverAt(year, 2);
export { waterIn as riverIn };
