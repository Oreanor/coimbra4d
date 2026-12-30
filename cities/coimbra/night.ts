/** Older snapshots keep fewer rooms lit: tallow and oil were dear. */
export function candleShare(year: number, rich: boolean) {
  if (year >= 2020) return rich ? 0.2 : 0.11;
  if (year >= 1900) return rich ? 0.16 : 0.08;
  const spare = year >= 1870 ? 1 : year >= 1770 ? 0.7 : year >= 1660 ? 0.48 : year >= 1500 ? 0.34 : year >= 1185 ? 0.24 : year >= 1000 ? 0.18 : 0.14;
  return (rich ? 0.09 : 0.032) * spare;
}

export const electricIn = (year: number) => year >= 1900;
export const glowIn = (year: number) => year < 1900 ? 0 : year < 2000 ? 2 : 13;
