import type { Town } from '../city.ts';

type Place = { cast: string; /** where the feet are: from the middle of the front, over the sill, out of the towers' wall */ feet: [number, number, number]; /** back to back with the other face */ back?: true };
/** The figures of the front of Santa Cruz, each a mesh of its own, near at hand only; the host draws their masses for the distance. The places are
 * read through the cameras of the photographs of 2017 and 2026, see dossiers/santa-cruz-sculpture.md. */
export const cruzGroups: Record<string, { host: 'santa-cruz' | 'santa-cruz-arch'; stand: Place[]; /** what was there until that year */ until?: Record<string, number> }> = {
  'santa-cruz-david': { host: 'santa-cruz', stand: [{ cast: 'david', feet: [-1.385, 9.195, .6] }] },
  // Her hands are gone on the photographs of 1920-50 and later. That they were joined in prayer is a guess, and so is the year of the loss.
  'santa-cruz-virgin': { host: 'santa-cruz', stand: [{ cast: 'virgin', feet: [0, 9.195, .6] }], until: { 'virgin-hands': 1800 } },
  'santa-cruz-prophet': { host: 'santa-cruz', stand: [{ cast: 'prophet', feet: [1.375, 9.195, .6] }] },
  'santa-cruz-gregory': { host: 'santa-cruz', stand: [{ cast: 'gregory', feet: [-4.045, 10.53, .58] }] }, 'santa-cruz-ambrose': { host: 'santa-cruz', stand: [{ cast: 'ambrose', feet: [-3.085, 10.53, .58] }] },
  'santa-cruz-jerome': { host: 'santa-cruz', stand: [{ cast: 'jerome', feet: [3.03, 10.53, .58] }] }, 'santa-cruz-augustine': { host: 'santa-cruz', stand: [{ cast: 'augustine', feet: [4.04, 10.53, .58] }] },
  'santa-cruz-peter': { host: 'santa-cruz', stand: [{ cast: 'peter', feet: [-5.62, 10.6, .74] }] }, 'santa-cruz-james': { host: 'santa-cruz', stand: [{ cast: 'james', feet: [5.65, 10.58, .74] }] },
  'santa-cruz-lower': { host: 'santa-cruz', stand: [{ cast: 'inner', feet: [4.44, 2.75, .6] }, { cast: 'outer', feet: [6.07, 2.81, .58] }] },
  // Both faces of the gate carry the same pair (photograph of 2015 from the side).
  'santa-cruz-angels': { host: 'santa-cruz-arch', stand: [{ cast: 'angel-left', feet: [-1.28, 6.7, 3.2] }, { cast: 'angel-right', feet: [1.28, 6.7, 3.2] }] },
  'santa-cruz-angels-back': { host: 'santa-cruz-arch', stand: [{ cast: 'angel-left', feet: [1.28, 6.7, 2.48], back: true }, { cast: 'angel-right', feet: [-1.28, 6.7, 2.48], back: true }] },
};

/** The stone of a figure. Of today's by the photograph of 2026, in its lit parts against the wall beside it: the three of the niches nearly as pale, the doctors
 * greyer, the apostles of the piers and the angels of the gate darkest. Before the cleaning of the 1990s all were grey; that they were pale in the first centuries is a guess. */
export const cruzStone = (id: string, year: number) => {
  const dark = /peter|james|lower|angels/.test(id), doctor = /gregory|ambrose|jerome|augustine/.test(id);
  return year < 1800 ? 'carvedAncaPale' : dark ? 'carvedAncaDark' : doctor || year < 1990 ? 'carvedAncaGrey' : 'carvedAncaPale';
};

export function cruzSites(town: Town) {
  const gate = town.monuments.find(it => it.id === 'santa-cruz-arch');
  if (gate) town.monuments.push({
    id: 'santa-cruz-arms', kind: 'cruzGateArms', site: gate.site, from: gate.from, to: gate.to, model: 'fine', trust: 'restored', floor: gate.floor, floorFrom: gate.id,
    at: [...gate.at], turn: gate.turn, size: [...gate.size], look: { pad: false, open: true },
    source: 'Carved after the photographs of 2012, 2017 and 2018, see dossiers/santa-cruz-sculpture.md',
  });
  for (const [id, { host }] of Object.entries(cruzGroups)) {
    const m = town.monuments.find(it => it.id === host);
    if (!m) continue;
    town.monuments.push({
      id, kind: 'cruzFigures', site: m.site, from: m.from, to: m.to, model: 'fine', trust: 'restored', floor: m.floor, floorFrom: m.id,
      at: [...m.at], turn: m.turn, size: [...m.size], look: { pad: false, open: true },
      source: 'Carved after the photographs of 1869, of 1920-50, of 2015, 2017 and 2026, see dossiers/santa-cruz-sculpture.md',
    });
  }
}
