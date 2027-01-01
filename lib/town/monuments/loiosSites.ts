import type { Town } from '../city.ts';

/** The carving on the gable of the Lóios college, 1638-1944: Saint John with his iron glory, the arms of the congregation and the eagle. Saint John (after
 * 1945 in the Bairro de Celas) and the arms stand today in the Largo de São João; carved after them and the old photographs of the front.
 * at: across the front (+ to the Rua dos Lóios), over the gable's cornice, out of its wall, m. See dossiers/loios-brief.md. */
export const loiosPieces: readonly { cast: string; matter: string; at: readonly [number, number, number]; size: number; /** drawn a second time as in a mirror */ twin?: boolean }[] = [
  { cast: 'john', matter: 'carvedAncaPale', at: [0, 2.25, -.2], size: 1.86 },
  { cast: 'halo', matter: 'iron', at: [0, 2.25, -.2], size: 1.86 },
  { cast: 'eagle', matter: 'carvedAncaPale', at: [-.92, 2.03, -.16], size: 1 },
  { cast: 'arms', matter: 'carvedAncaPale', at: [0, 0, 0], size: 1 },
  { cast: 'armsSide', matter: 'carvedAncaPale', at: [0, 0, 0], size: 1, twin: true },
];

export function loiosSites(town: Town) {
  const host = town.monuments.find(it => it.kind === 'loios' && it.look?.part === 'feira');
  if (host) town.monuments.push({
    id: 'loios-saint-john', kind: 'loiosFigures', site: host.site, from: host.from, to: host.to, model: 'fine', trust: 'restored', floor: host.floor, floorFrom: host.id,
    at: [...host.at], turn: host.turn, size: [...host.size], look: { pad: false, open: true },
    source: 'Carved after the statue and the arms in the Largo de São João, Bairro de Celas (thesis of 2018, library bairro-de-celas-2018, PDF page 106; Google Street View of 2009 and 2026) and the photographs of the front before 1943 (alta-53, alta-113, alta-115). The foot of the arms, now broken off, and what the saint held in his right hand are a guess, see dossiers/loios-brief.md',
  });
}
