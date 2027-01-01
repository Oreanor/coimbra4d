// Levels and bays of the bishops' palace and its loggia, for the builder and for who walks there.
/** The court and the lower walk of the loggia, the upper floor, over the forum's own. */
export const COURT = 1.1, UPPER = 5.65;
/** The loggia's nine arches; the two by the northern block were walled up by the 1880s and opened again after 1971. */
export const LOGGIA_BAYS = 9, LOGGIA_X = [1.1, 26.3] as const, LOGGIA_Z = [4.7, 9.5] as const, LOGGIA_MID = 13.7;
/** Behind the first two stands the end of the palace's northern range: they never opened to the court. */
export const LOGGIA_BACKED = 2;
export const loggiaShut = (year: number) => (year >= 1850 && year < 1976 ? 2 : 0);
