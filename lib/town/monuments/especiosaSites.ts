import type { Town } from '../city.ts';

/** The figures of João de Ruão at Porta Especiosa, each group a mesh of its own, near at hand only. They share the frame of the portal, see
 * dossiers/especiosa-sculpture.md. The host draws their masses for the distance. */
export const especiosaGroups: Record<string, { casts: string[]; /** what was there until that year, whatever became of it */ until?: Record<string, number> }> = {
  'especiosa-john': { casts: ['john'] }, 'especiosa-prophet': { casts: ['prophet'] },
  // The head of the eastern apostle is gone on Biel's plate of about 1900. That he once had one like his fellow's is a guess.
  'especiosa-lower': { casts: ['lower'], until: { 'lower-head': 1850 } },
  'especiosa-tympanum': { casts: ['tympanum'] },
  // The girl's head and her basket are there about 1900 and lost on the photographs of 2019 and 2026; the year between is a guess.
  'especiosa-upper': { casts: ['upper'], until: { lost: 1990 } }, 'especiosa-high': { casts: ['high'] },
};

/** Its carving near at hand: the door with its arch and flanks, the loggia, the storey of niches. */
export const especiosaCarved = ['especiosa-door', 'especiosa-loggia', 'especiosa-crown'] as const;

export function especiosaSites(town: Town) {
  const m = town.monuments.find(it => it.id === 'porta-especiosa');
  if (!m) return;
  for (const id of Object.keys(especiosaGroups)) town.monuments.push({
    id, kind: 'especiosaFigures', site: m.site, from: m.from, to: m.to, model: 'fine', trust: 'restored', floor: m.floor, floorFrom: m.id,
    at: [...m.at], turn: m.turn, size: [...m.size], look: { pad: false, open: true },
    source: 'Carved after the photographs of 2019 and 2026 and the plate of Biel of about 1900, see dossiers/especiosa-sculpture.md',
  });
  for (const id of especiosaCarved) town.monuments.push({
    id, kind: 'especiosaCarving', site: m.site, from: m.from, to: m.to, model: 'fine', trust: 'restored', floor: m.floor, floorFrom: m.id,
    at: [...m.at], turn: m.turn, size: [...m.size], look: { pad: false, open: true },
    source: 'Measured on the photographs of 2019 and 2026 through their cameras and on the laser scan, see dossiers/se-velha-brief.md, section 5',
  });
}
