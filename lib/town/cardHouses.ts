/**
 * Houses that stand in the rows like any other, but have a card (data/cards) and a model of their own, accepted in the ticket that is named.
 * The mark of a card looks for its model among the monuments only; of these it must not say that a reconstruction is missing.
 * A house that was merely measured on a walk down its street does not belong here. tests/marks.test.ts holds the list against the code and the slices.
 */
export const CARD_HOUSES: Readonly<Record<string, { seed: number; /** the first year the model is good for */ from: number; ticket: number }>> = {
  'paco-episcopal-de-bastos-pina': { seed: 173541035, from: 1934, ticket: 353 },
  'casas-de-raul-lino': { seed: 2125290965, from: 1934, ticket: 358 },
  'fabrica-miranda': { seed: 472683829, from: 1901, ticket: 367 },
  'fabrica-ideal': { seed: 2056740802, from: 1917, ticket: 368 },
  'coimbra-editora': { seed: 530867875, from: 2026, ticket: 542 },
  'palacete-bandeira-de-neiva': { seed: 189511165, from: 1860, ticket: 374 },
  'manutencao-militar': { seed: 1562149520, from: 1899, ticket: 375 },
  'casa-dos-limas': { seed: 1507925176, from: 1916, ticket: 376 },
  'palacio-costa-lobo': { seed: 1584936231, from: 1777, ticket: 377 },
  'casa-da-nau': { seed: 533677696, from: 1530, ticket: 379 },
  'palacio-dos-correios-mores': { seed: 1509237757, from: 1701, ticket: 380 },
  'vila-marini': { seed: 667148572, from: 1900, ticket: 381 },
};
/** Bridges are drawn with the streets (data/streets.json), woods with the greens (data/greens.json) and the town wall and the quays with the walls (data/walls.json), not among the monuments: the card and what is drawn of it, one after another. */
export const CARD_LAND: Readonly<Record<string, readonly string[]>> = {
  'ponte-velha': ['ponte-afonsina', 'ponte-manuelina'],
  'ponte-de-ferro': ['ponte-de-ferro'],
  'ponte-de-santa-clara': ['ponte-de-santa-clara'],
  'ponte-pedro-e-ines': ['ponte-pedro-e-ines'],
  'town-wall': ['circuit-late', 'wall-south', 'wall-trindade-early', 'wall-trindade', 'wall-couraca'],
  'torre-de-almedina': ['almedina'],
  'cais-das-ameias': ['quay-ameias-1840'],
  'mata-do-choupal': ['choupal-1791-1', 'choupal-1866-1', 'choupal-1900-1', 'choupal-1'],
};
/** Whether the house, the bridge, the wall or the wood a card tells of is modelled as it was in that year. */
export const houseModelled = (card: string, year: number) => Object.hasOwn(CARD_LAND, card) || (Object.hasOwn(CARD_HOUSES, card) && year >= CARD_HOUSES[card].from);
