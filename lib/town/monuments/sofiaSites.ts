import type { Town } from '../city.ts';

/** The saints on the fronts of the churches of Carmo, the Terceiros and Graça in Rua da Sofia. Read through the street panoramas of 2026 by their
 * cameras, those of Graça from two sides; the gable of Carmo off the photograph in Alta e Sofia, Planos Directores (2012). The friar and the apostle are
 * named by their looks only. Feet in the frame of each front: from its middle, over its floor, out of its wall, m. See dossiers/sofia-sculpture.md. */
const GRACA = { u: .3, y: 6.3 };
export const sofiaGroups: Record<string, { host: string; cast: string; feet: [number, number, number]; /** the cast is carved at 1 : size */ size: number }> = {
  'carmo-mary': { host: 'carmo-church', cast: 'carmo', feet: [0, 18.78, -.05], size: 1 / 1.65 },
  'terceiros-friar': { host: 'terceiros-church', cast: 'friar', feet: [5.32, 6.32, -.16], size: 1.14 / 1.7 },
  'terceiros-apostle': { host: 'terceiros-church', cast: 'peter', feet: [-5.3, 6.32, -.16], size: 1.14 / 1.7 },
  'graca-mary': { host: 'graca-church', cast: 'mary', feet: [GRACA.u, GRACA.y + .036, 0], size: 1.24 / 1.7 },
  'graca-angel-left': { host: 'graca-church', cast: 'angel-left', feet: [GRACA.u - .57, GRACA.y - .06, .1], size: .52 },
  'graca-angel-right': { host: 'graca-church', cast: 'angel-right', feet: [GRACA.u + .58, GRACA.y - .06, .1], size: .57 },
  'graca-flyer-left': { host: 'graca-church', cast: 'flyer-left', feet: [GRACA.u - .27, GRACA.y + 1.2, .02], size: .5 },
  'graca-flyer-right': { host: 'graca-church', cast: 'flyer-right', feet: [GRACA.u + .27, GRACA.y + 1.2, .02], size: .5 },
};

export function sofiaSites(town: Town) {
  for (const [id, { host: of }] of Object.entries(sofiaGroups)) {
    const host = town.monuments.find(it => it.id === of && it.kind === 'sofiaChurch');
    if (host) town.monuments.push({
      id, kind: 'sofiaFigures', site: host.site, from: host.from, to: host.to, model: 'fine', trust: 'restored', floor: host.floor, floorFrom: host.id,
      at: [...host.at], turn: host.turn, size: [...host.size], look: { pad: false, open: true },
      source: 'Carved after the street panoramas of 2026 (Google Street View) and Alta e Sofia, Planos Directores (2012), pp. 143, 158, 173; the group of Graça as M. L. Craveiro (2002) describes it, see dossiers/sofia-sculpture.md',
    });
  }
}
