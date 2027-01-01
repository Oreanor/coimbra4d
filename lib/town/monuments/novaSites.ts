import type { Town } from '../city.ts';

/** The sculpture of the front of the New Cathedral: four Jesuit saints in the niches, Peter and Paul on the corners of the first cornice. They stood there
 * by 1640 (A. Craveiro, A Sé Nova de Coimbra (2011), which names all six). Carved after a visitor's panorama of 2019 (M. David, Google Maps) and
 * Conway's photographs of 1885-1912 and 1955-70; the feet are read through the cameras of these views: from the middle of the front, over the floor its drawing counts from, out of its wall, m. See dossiers/se-nova-sculpture.md. */
export const novaGroups: Record<string, { cast: string; feet: [number, number, number]; /** the cast is carved at 1 : size */ size: number }> = {
  'se-nova-ignatius': { cast: 'ignatius', feet: [-9.98, 11.56, .13], size: 1 }, 'se-nova-xavier': { cast: 'xavier', feet: [9.98, 11.56, .13], size: 1 },
  'se-nova-gonzaga': { cast: 'gonzaga', feet: [-9.95, 7.38, .13], size: 1 }, 'se-nova-borgia': { cast: 'borgia', feet: [9.95, 7.38, .13], size: 1 },
  'se-nova-peter': { cast: 'peter', feet: [-14.2, 20.48, -.47], size: 2 }, 'se-nova-paul': { cast: 'paul', feet: [14.3, 20.48, -.47], size: 2 },
};

export function novaSites(town: Town) {
  const host = town.monuments.find(it => it.kind === 'seNova');
  if (!host) return;
  // two meshes near at hand: the frames of the niches, and the arms, capitals and masks of the upper part of 1700-24
  const own = { site: host.site, from: host.from, to: host.to, model: 'fine', trust: 'restored', floor: host.floor, floorFrom: host.id, turn: host.turn, look: { pad: false, open: true } } as const;
  town.monuments.push({ ...own, id: 'se-nova-niches', kind: 'novaFrames', at: [...host.at], size: [...host.size], source: 'The niches of the front of 1640 after Conway’s photographs (makers-363, 366) and a visitor’s panorama of 2019, see dossiers/se-nova-sculpture.md' });
  if (host.look?.state !== 'nave') town.monuments.push({ ...own, id: 'se-nova-arms', kind: 'novaArms', at: [...host.at], size: [...host.size], source: 'Measured and drawn on Conway’s photograph of 1945-70 (makers-365), set upright through its camera, and the slide 24944; see dossiers/se-nova-church.md' });
  for (const id of Object.keys(novaGroups)) town.monuments.push({
    id, kind: 'novaFigures', site: host.site, from: host.from, to: host.to, model: 'fine', trust: 'restored', floor: host.floor, floorFrom: host.id,
    at: [...host.at], turn: host.turn, size: [...host.size], look: { pad: false, open: true },
    source: 'Carved after a visitor’s panorama of 2019 (Google Maps) and Conway’s photographs of 1885-1912 and 1955-70; named and dated by A. Craveiro (2011), see dossiers/se-nova-sculpture.md',
  });
}
