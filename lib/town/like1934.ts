/** What is known of a house in 1934 holds in 1960 too, as long as it was not rebuilt in between: the slice of 1960 has few photographs of its own fronts.
 *  Dossier: sites/coimbra-timeline/dossiers/year-1960.md */
export const like1934 = (year: number, built = 0) => year === 1934 || (year === 1960 && built <= 1934);
