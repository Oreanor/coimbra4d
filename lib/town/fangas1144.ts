import type { House } from './city.ts';

/**
 * Rua das Fangas (Rua Fernandes Tomás), even side, ticket 1144: the stone that two houses on the town's wall keep from the first half of the
 * 16th century, drawn in the slices before the front known from photographs begins. Alarcão dates doors and apron windows of this street so
 * (Coimbra 2022, p. 165), the city's cards of 2008 give both houses to the 16th century by their look. The iron balconies, the painted
 * surrounds, the arms and the barred lights are of no known date and stay out. Places of the openings as in fernandes176.ts.
 */
const FROM = 1530, TO = 1860;
const fronts: Record<number, NonNullable<House['front']>> = {
  1056776283: { bays: 6, ground: 'dwdwddd', groundWeights: [2.6, 1.2, 2.6, 1.6, 4.8, 5, 3.2], rows: ['wwwwww', 'wwwwww'],
    bayDetails: { 1: { 3: { cusped: true } }, 2: { 1: { cusped: true }, 2: { cusped: true }, 4: { cusped: true } } } }, // 1598, nos 44-52
  1460446257: { bays: 3, ground: 'wdd-dw', groundWeights: [1.5, 1.5, 2.7, 1.9, 2, 2.4], rows: ['www', 'www'],
    bayDetails: { 1: { 3: { cusped: true } } } }, // 4182, nos 30-38
};
export const fangasFront = (h: House, year: number): House =>
  year >= FROM && year < TO && !h.front && h.floors >= 3 && fronts[h.seed] ? { ...h, front: fronts[h.seed] } : h;
/** Houses whose apron windows are drawn in those years too (avental.ts): 1598, 4182, 7439. */
export const earlyAprons = (seed: number, year: number) => year >= FROM && year < TO && (seed in fronts || seed === 883950853);
